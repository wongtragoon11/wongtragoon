# python tools/voice/gen.py หัวข้อ:จำนวนคนต่อแบบ,หัวข้อ:จำนวน เช่น sev_f:3,girl:4 (หัวข้อและบทอยู่ใน roles.py)
# ทำเฉพาะหัวข้อที่ระบุ แล้วจบ (คืนหน่วยความจำให้ขั้นถอดเสียงและขั้นฟัง)
import sys,time,os,gc,ctypes,types; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import vb,torch,pack; from base import W; from roles import R,R2
OUT=W+'/g1'; os.makedirs(OUT,exist_ok=True); RO={k:(i,l,D) for i,(k,t,l,c,D) in enumerate(R)}; Q=[]
for a in sys.argv[1].split(','):
    k,c=a.split(':'); 
    if os.path.exists(OUT+'/'+k+'.pt'): continue
    i,l,D=RO[k.split('_r')[0] if k in R2 else k]; Q.append((k,i+(50 if k in R2 else 0),l,R2.get(k,D),int(c)))
m=vb.load(); ld=m.audio_vae.latent_dim; del m.audio_vae; m.audio_vae=types.SimpleNamespace(latent_dim=ld)
pack.pack(m.feat_decoder,2*20*11); pack.pack(m.feat_encoder,20*5)
for q in (m.base_lm,m.residual_lm,m.fusion_concat_proj,m.stop_proj,m.fsq_layer,m.enc_to_lm_proj,m.lm_to_dit_proj,m.res_to_dit_proj,m.stop_head,m.feat_encoder,m.feat_decoder):
    for p in q.parameters(): p.data=p.data.clone()
gc.collect(); trim=ctypes.CDLL('libc.so.6').malloc_trim; trim(0); t0=time.time(); print('พร้อม',flush=True)
while Q:
    g=[Q.pop(0)]
    while Q and sum(len(q[3])*q[4] for q in g)+len(Q[0][3])*Q[0][4]<=26: g.append(Q.pop(0))
    it=[(k,di,si,'('+D[di][0]+')'+l,ti*1000+di*10+si+1) for k,ti,l,D,c in g for di in range(len(D)) for si in range(c)]; t=time.time()
    L,ok=vb.gen(m,[x[3] for x in it],[x[4] for x in it],max_len=62)
    for k in [q[0] for q in g]:
        d={'%s_%d%s'%(k,x[1],'abcdefgh'[x[2]]):y for x,y,o in zip(it,L,ok) if o and x[0]==k}; p=OUT+'/'+k+'.pt'; torch.save(d,p+'.tmp'); os.replace(p+'.tmp',p)
    gc.collect(); trim(0); print('+'.join(q[0] for q in g),len(it),'ได้',sum(ok),round(time.time()-t,1),'s รวม',round(time.time()-t0),'s',flush=True)
print('DONE',flush=True)
