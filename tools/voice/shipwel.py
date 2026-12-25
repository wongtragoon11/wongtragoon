# ฝังเสียงน้องสาวต้อนรับ 6 ประโยคลงแท็ก sfxpack ของ index.html: python shipwel.py โฟลเดอร์ไฟล์_wav คลังเกม (รันซ้ำได้ แล้วรัน node build.js)
import sys,os,re,json,base64; D,ROOT=sys.argv[1:3]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ship319.py'),encoding='utf8').read(); a=src.index('import numpy as np'); b=src.index('def fnv'); import subprocess; KB='64k'; exec(src[a:b])
p=ROOT+'/index.html'; h=open(p,encoding='utf8').read(); t='<script type="application/json" id="sfxpack">'; assert h.count(t)==1; i=h.index(t)+len(t); j=h.index('</script>',i); P=json.loads(h[i:j]); assert json.dumps(P,ensure_ascii=False)==h[i:j]
for n in ('r_welm_1','r_welm_2','r_welf_1','r_welf_2','r_weln_1','r_weln_2'):
    m,d=enc(D+'/'+n+'.wav'); P[n]={'b':base64.b64encode(m).decode(),'d':'%.3f'%d}; open(D+'/'+n+'.mp3','wb').write(m); print(n,len(m),d)
open(p,'w',encoding='utf8').write(h[:i]+json.dumps(P,ensure_ascii=False)+h[j:]); print('รวม',len(P))
