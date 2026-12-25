# ให้คนที่เลือกแล้วพูดประโยคใหม่ ด้วยเสียงคนเดิม: python s/say.py บท.json ออก.pt
# ลายเสียงของคนที่เลือกได้อยู่ใน ref319.npz
# บท.json = [{"id":"ชื่อไฟล์","key":"รหัสคนที่เลือก","text":"ประโยค","seed":1}]
import sys,time,os,gc,ctypes,types,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import vb,torch,pack,numpy as np; from base import W
IT=json.load(open(sys.argv[1],encoding='utf-8')); OUT=sys.argv[2]
Z=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ref319.npz'))
def ref(k): return torch.from_numpy(Z[k].astype('float32'))
R=[ref(i['key']) for i in IT]; print('อ้างอิง',R[0].shape,flush=True)
m=vb.load(); ld=m.audio_vae.latent_dim; del m.audio_vae; m.audio_vae=types.SimpleNamespace(latent_dim=ld)
pack.pack(m.feat_decoder,2*20*11); pack.pack(m.feat_encoder,20*5)
for q in (m.base_lm,m.residual_lm,m.fusion_concat_proj,m.stop_proj,m.fsq_layer,m.enc_to_lm_proj,m.lm_to_dit_proj,m.res_to_dit_proj,m.stop_head,m.feat_encoder,m.feat_decoder):
    for p in q.parameters(): p.data=p.data.clone()
gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0); D={}; t0=time.time()
for a in range(0,len(IT),20):
    B=IT[a:a+20]; L,ok=vb.gen(m,[b['text'] for b in B],[b['seed'] for b in B],refs=R[a:a+20],max_len=62)
    for b,x,o in zip(B,L,ok):
        if o: D[b['id']]=x
    torch.save(D,OUT); print(len(D),'จาก',len(IT),round(time.time()-t0),'s',flush=True)
print('DONE',flush=True)
