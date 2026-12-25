# ฝังเสียงน้องสาวต้อนรับ 6 ประโยค (tools/voice/wel/*.mp3) ลงแท็ก sfxpack ของ index.html: python3 tools/voice/shipwel.py แล้วรัน node build.js
# รันซ้ำได้ รวม main แล้วเสียงหายให้รันซ้ำ เปลี่ยนประโยคใหม่: python3 tools/voice/shipwel.py โฟลเดอร์ไฟล์_wav (แปลงเป็น mp3 ทับใน wel ก่อน แล้วต้องฟังด้วย soundear.py ใหม่)
import sys,os,json,base64,subprocess; H=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(H,'..','..'); N=['r_welm_1','r_welm_2','r_welf_1','r_welf_2','r_weln_1','r_weln_2']; DUR={'r_welm_1':2.72,'r_welm_2':3.458,'r_welf_1':2.56,'r_welf_2':3.665,'r_weln_1':2.72,'r_weln_2':3.457}
if len(sys.argv)>1:
    src=open(H+'/ship319.py',encoding='utf8').read(); KB='64k'; exec(src[src.index('import numpy as np'):src.index('def fnv')])
    for n in N: m,DUR[n]=enc(sys.argv[1]+'/'+n+'.wav'); open(H+'/wel/'+n+'.mp3','wb').write(m)
    print('แก้ค่า DUR ในไฟล์นี้เป็น',DUR)
p=ROOT+'/index.html'; h=open(p,encoding='utf8').read(); t='<script type="application/json" id="sfxpack">'; assert h.count(t)==1; i=h.index(t)+len(t); j=h.index('</script>',i); P=json.loads(h[i:j]); assert json.dumps(P,ensure_ascii=False)==h[i:j]
for n in N: P[n]={'b':base64.b64encode(open(H+'/wel/'+n+'.mp3','rb').read()).decode(),'d':'%.3f'%DUR[n]}
open(p,'w',encoding='utf8').write(h[:i]+json.dumps(P,ensure_ascii=False)+h[j:]); print('เสียงในชุดรวม',len(P))
