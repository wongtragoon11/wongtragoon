# เทียบว่าประโยคใหม่ยังเป็นเสียงคนเดิมไหม: python s/cons.py บท.json โฟลเดอร์ประโยคใหม่
import os,sys,json,glob; os.environ['NOUT']='1'; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from base import W; import hear as H, numpy as np, soundfile as sf, pick
IT=json.load(open(sys.argv[1],encoding='utf-8')); NEW=sys.argv[2]
def load(f): y,sr=sf.read(f,dtype='float32'); return y,sr
def emb(y,sr): return H.spk(H.resample_poly(y,1,3).astype('float32'))
def first(k): # เสียงแรกของคนนั้น ไม่มีไฟล์ก็ถอดจาก ref319.npz
    f=W+'/w1/%s.wav'%k
    if not os.path.exists(f):
        import dec,torch; os.makedirs(W+'/w1',exist_ok=True); Z=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ref319.npz')); sf.write(f,dec.dec(dec.vae(),torch.from_numpy(Z[k].astype('float32'))),48000,subtype='PCM_16')
    return load(f)
K=sorted({i['key'] for i in IT}); E={k:emb(*first(k)) for k in K}; bad=0
for i in IT:
    y,sr=load('%s/%s.wav'%(NEW,i['id'])); e=emb(y,sr); s=float(e@E[i['key']]); o=max([(float(e@E[k]),k) for k in K if k!=i['key']],default=(0.,'-')); h=[H._z.hear(r,y,sr) for r in (H._z.Z,H._z.Y)]; T=pick._n(i['text']); c=[round(pick._lev(T,pick._n(x))/len(T),2) for x in h]
    p=H.parselmouth.Sound(y.astype('float64'),sr).to_pitch_ac(time_step=.01,pitch_floor=70,pitch_ceiling=750).selected_array['frequency']; p=p[p>0]; ok=s>o[0] and s>.45 and min(c)<=.1; bad+=not ok
    print('ผ่าน' if ok else 'ไม่ผ่าน',i['id'],'เหมือนคนเดิม %.2f'%s,'เหมือนคนอื่นสุด %.2f %s'%o,'สูงต่ำ %d'%np.median(p),'%.1f วิ'%(len(y)/sr),c,'|',i['text'],'|',h[1])
print('รวม',len(IT),'ไม่ผ่าน',bad)
