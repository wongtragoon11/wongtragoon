# สร้างเสียงหลายคนพร้อมกันในรอบเดียว (อ่านน้ำหนักโมเดลครั้งเดียวต่อก้าว จึงเร็วกว่าทำทีละคนมาก)
import os, sys, time, math
os.environ.setdefault('TOKENIZERS_PARALLELISM','false')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import torch, numpy as np, torch.nn.functional as F
import vx
from voxcpm.modules.minicpm4 import model as MM
ARP=MM.apply_rotary_pos_emb
BF=torch.bfloat16
def load():
    m=vx.load()
    for q in (m.base_lm,m.residual_lm): q.kv_cache=None
    return m
def _attn(a,h,pe,mask,store=None,pos=None):
    b,n,_=h.shape
    q=a.q_proj(h).view(b,n,a.num_heads,a.head_dim).transpose(1,2); k=a.k_proj(h).view(b,n,a.num_key_value_heads,a.head_dim).transpose(1,2); v=a.v_proj(h).view(b,n,a.num_key_value_heads,a.head_dim).transpose(1,2)
    if pe is not None: q,k=ARP(q,k,*pe)
    if store is not None:
        K,V=store; K[:,:,pos:pos+n]=k; V[:,:,pos:pos+n]=v; k=K[:,:,:pos+n]; v=V[:,:,:pos+n]
    o=F.scaled_dot_product_attention(q.contiguous(),k.contiguous(),v.contiguous(),attn_mask=mask,enable_gqa=True)
    return a.o_proj(o.transpose(1,2).reshape(b,n,a.num_heads*a.head_dim))
def lm(M,x,mask,cache,pos):
    n=x.shape[1]; pe=M.rope_emb(torch.arange(pos,pos+n)) if M.rope_emb is not None else None
    for i,l in enumerate(M.layers):
        sc=(l.scale_depth/math.sqrt(l.num_hidden_layers)) if l.use_mup else 1.0
        x=x+_attn(l.self_attn,l.input_layernorm(x),pe,mask,cache[i],pos)*sc
        x=x+l.mlp(l.post_attention_layernorm(x))*sc
    return M.norm(x)
def newcache(M,b,n):
    c=M.config; kv=c.num_key_value_heads; d=c.hidden_size//c.num_attention_heads if c.kv_channels is None else c.kv_channels
    return [(torch.zeros(b,kv,n,d,dtype=BF),torch.zeros(b,kv,n,d,dtype=BF)) for _ in range(c.num_hidden_layers)]
def cfm(dec,mu,cond,z,steps,cfg):
    b=mu.shape[0]; ts=torch.linspace(1,0,steps+1,dtype=mu.dtype); ts=ts+1.0*(torch.cos(torch.pi/2*ts)-1+ts); x=z; t,dt=ts[0],ts[0]-ts[1]; zi=max(1,int(len(ts)*0.04))
    muin=torch.cat([mu,torch.zeros_like(mu)]); cin=torch.cat([cond,cond]); z0=torch.zeros(2*b,dtype=mu.dtype)
    for s in range(1,len(ts)):
        if s<=zi: d=torch.zeros_like(x)
        else:
            o=dec.estimator(torch.cat([x,x]),muin,t.expand(2*b).contiguous(),cin,z0); p,q=o[:b],o[b:]
            pf,nf=p.reshape(b,-1),q.reshape(b,-1); st=((pf*nf).sum(1,keepdim=True)/((nf**2).sum(1,keepdim=True)+1e-8)).view(b,1,1)
            d=q*st+cfg*(p-q*st)
        x=x-dt*d; t=t-dt
        if s<len(ts)-1: dt=t-ts[s+1]
    return x
@torch.inference_mode()
def gen(m,texts,seeds,refs=None,cfg=2.0,steps=10,max_len=110,min_len=2,log=None):
    """texts ข้อความ (มีคำบรรยายเสียงในวงเล็บได้) seeds เลขสุ่มต่อคน refs แฟ้มลายเสียงอ้างอิงที่ถอดแล้ว (หรือ None) คืนลายเสียงของแต่ละคน"""
    B=len(texts); P,D=m.patch_size,m.audio_vae.latent_dim; it=[]
    for i,t in enumerate(texts):
        k=torch.tensor(list(m.text_tokenizer(t))+[m.audio_start_token]); n=len(k); f=torch.zeros(n,P,D); a=torch.zeros(n)
        r=refs[i] if refs else None
        if r is not None:
            rt,rf,rtm,ram=m._make_ref_prefix(r.float(),'cpu'); k=torch.cat([rt.long(),k]); f=torch.cat([rf,f]); a=torch.cat([ram.float(),a])
        it.append((k,f,a))
    L=max(len(k) for k,_,_ in it); tok=torch.zeros(B,L,dtype=torch.long); feat=torch.zeros(B,L,P,D); am=torch.zeros(B,L); va=torch.zeros(B,L,dtype=torch.bool)
    for i,(k,f,a) in enumerate(it): n=len(k); tok[i,L-n:]=k; feat[i,L-n:]=f; am[i,L-n:]=a; va[i,L-n:]=True
    H=m.config.lm_config.hidden_size; fe=torch.zeros(B,L,H,dtype=BF); idx=am>0
    if idx.any(): fe[idx]=m.enc_to_lm_proj(m.feat_encoder(feat[idx].unsqueeze(0).to(BF)))[0]
    sc=m.config.lm_config.scale_emb if m.config.lm_config.use_mup else 1.0
    tm=((~idx)&va).unsqueeze(-1).to(BF); aM=am.unsqueeze(-1).to(BF); x=tm*(m.base_lm.embed_tokens(tok)*sc)+aM*fe
    mask=(torch.ones(L,L,dtype=torch.bool).tril()[None]&va[:,None,:])|torch.eye(L,dtype=torch.bool)[None]; mask=mask[:,None]
    N=L+max_len+2; c1=newcache(m.base_lm,B,N); c2=newcache(m.residual_lm,B,N)
    h=lm(m.base_lm,x,mask,c1,0); h=m.fsq_layer(h)*aM+h*tm; lh=h[:,-1]
    rh=lm(m.residual_lm,m.fusion_concat_proj(torch.cat((h,aM*fe),-1)),mask,c2,0)[:,-1]
    vm=torch.cat([va,torch.ones(B,max_len+2,dtype=torch.bool)],1); gs=[torch.Generator().manual_seed(int(s)) for s in seeds]
    cond=feat[:,-1].to(BF); act=list(range(B)); out=[[] for _ in range(B)]; done=set(); pos=L
    for i in range(max_len):
        z=torch.stack([torch.randn((D,P),generator=gs[j]) for j in act]).to(BF)
        pr=cfm(m.feat_decoder,torch.cat((m.lm_to_dit_proj(lh),m.res_to_dit_proj(rh)),-1),cond.transpose(1,2).contiguous(),z,steps,cfg).transpose(1,2)
        for r,j in enumerate(act):
            if j not in done: out[j].append(pr[r].float().clone())
        cond=pr; ce=m.enc_to_lm_proj(m.feat_encoder(pr.unsqueeze(1).contiguous()))
        if i>min_len:
            st=m.stop_head(m.stop_actn(m.stop_proj(lh))).argmax(-1).tolist()
            for r,j in enumerate(act):
                if st[r]==1: done.add(j)
        if len(done)==B: break
        keep=[r for r,j in enumerate(act) if j not in done]
        if len(keep)<=0.75*len(act):
            K=torch.tensor(keep); act=[act[r] for r in keep]; ce=ce[K]; cond=cond[K]; vm=vm[K]
            c1=[(a[K],b[K]) for a,b in c1]; c2=[(a[K],b[K]) for a,b in c2]
        mk=vm[:,None,None,:pos+1]
        lh=m.fsq_layer(lm(m.base_lm,ce,mk,c1,pos)[:,0]); rh=lm(m.residual_lm,m.fusion_concat_proj(torch.cat((lh,ce[:,0]),-1)).unsqueeze(1),mk,c2,pos)[:,0]; pos+=1
        if log and i%10==9: print('  ก้าว',i+1,'เหลือ',B-len(done),round(time.time()-log,1),'s',flush=True)
    return [torch.stack(o) for o in out],[j in done for j in range(B)]
@torch.inference_mode()
def decode(m,lat):
    z=lat.permute(2,0,1).reshape(1,lat.shape[2],-1).float()
    return m.audio_vae.decode(z).squeeze().cpu().numpy()
