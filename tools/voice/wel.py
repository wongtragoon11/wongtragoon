# เสียงเด็กหญิงต้อนรับ: python wel.py จำนวนต่อแบบ  -> $VOICE_DIR/g1/wel.pt
import sys,time,os,gc,ctypes,types; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import vb,torch,pack; from base import W
L={'m':'พี่ชายมาแล้ว ยินดีต้อนรับนะคะ หนูดีใจจังเลย','f':'พี่สาวมาแล้ว ยินดีต้อนรับนะคะ หนูดีใจจังเลย'}
D=[('A cute ten-year-old girl, bright cheerful child voice, smiling, greeting happily','สดใส ร่าเริง'),
('An eleven-year-old girl, sweet clear childish voice, warm and friendly','หวานใส อบอุ่น'),
('A twelve-year-old girl, soft gentle young voice, polite and lovely','นุ่มนวล เรียบร้อย'),
('A playful ten-year-old girl, lively bouncy kid voice, excited','ซน ขี้เล่น'),
('A shy eleven-year-old girl, small soft innocent child voice','ขี้อาย เสียงเบาหวาน'),
('A thirteen-year-old girl, clear youthful voice, energetic and cheerful','โตหน่อย กระฉับกระเฉง'),
('A ten-year-old girl, high-pitched adorable child voice, giggly and delighted','ดีใจ เสียงเล็กน่าเอ็นดู'),
('A shy ten-year-old child, small sweet high-pitched kid voice, timid but happy','ขี้อาย เสียงเล็กหวาน'),
('A polite eleven-year-old schoolgirl, clear cute high child voice, well-mannered','เรียบร้อย มารยาทดี'),
('A twelve-year-old child, bright clear kid voice, confident and friendly girl','โตหน่อย มั่นใจ เป็นมิตร')]
def load():
    m=vb.load(); ld=m.audio_vae.latent_dim; del m.audio_vae; m.audio_vae=types.SimpleNamespace(latent_dim=ld)
    pack.pack(m.feat_decoder,2*20*11); pack.pack(m.feat_encoder,20*5)
    for q in (m.base_lm,m.residual_lm,m.fusion_concat_proj,m.stop_proj,m.fsq_layer,m.enc_to_lm_proj,m.lm_to_dit_proj,m.res_to_dit_proj,m.stop_head,m.feat_encoder,m.feat_decoder):
        for p in q.parameters(): p.data=p.data.clone()
    gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0); return m
if __name__=='__main__':
    n=int(sys.argv[1]); G=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(D)); it=[(d,s) for d in G for s in range(n)]; m=load(); t=time.time(); O={}; os.makedirs(W+'/g1',exist_ok=True)
    for a in range(0,len(it),21):
        B=it[a:a+21]; X,ok=vb.gen(m,['('+D[d][0]+')'+L['m'] for d,s in B],[337000+d*20+s for d,s in B],max_len=62)
        for (d,s),x,o in zip(B,X,ok):
            if o: O['wel_%d%s'%(d,'abcdefgh'[s])]=x
        torch.save(O,W+'/g1/'+(sys.argv[3] if len(sys.argv)>3 else 'wel')+'.pt'); print(len(O),round(time.time()-t),'s',flush=True)
