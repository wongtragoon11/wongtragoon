# ไฟล์ฟังตัวอย่างรอบ 209 สำหรับผู้บงการ (ใช้: python3 audition209.py โฟลเดอร์ out ไฟล์ออก.mp3)
# ต่อไฟล์เสียงจริง 40 ไฟล์ของรอบ 209 ตามลำดับที่ได้ยินในเกม เว้นเงียบ 1 วินาทีระหว่างไฟล์ ไม่แต่งเสียง ไม่ดัดความเร็ว ไม่มีเสียงพูดสังเคราะห์ พิมพ์สารบัญเวลาออกมา
import sys,os,json,subprocess
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','build207'))
from au import SR,dec
import numpy as np
D=sys.argv[1]; use=json.load(open(os.path.join(D,'use209.json'),encoding='utf8'))
ORDER=['mwsdoor','mwchime','mwac','mwpickp','mwpickb','mwput','mwbeep','mwmicro','mwrcpt','mwbag','mwpour','mwdrink','mwgulp','mwsip','mwwrap','mwbox','mwchips','mwknock','mwrustle','mwlitter','mwcloth','mwgetup']
names=[]
for g in ORDER:
    L=sorted(n for n in use if n.startswith('r_'+g+'_')); assert L,g; names+=L
assert len(names)==40 and len(set(names))==40,(len(names))
out=[]; t=0.0; idx=[]
for n in names:
    y=dec(os.path.join(D,n+'.mp3'))
    if n=='r_mwac_1': y=y[:6*SR]
    idx.append((int(t//60),round(t%60,1),n,use[n],round(len(y)/SR,1))); out.append(y); out.append(np.zeros(SR,dtype=np.float32)); t+=len(y)/SR+1.0
y=np.concatenate(out); pk=float(np.abs(y).max()); assert pk<0.99,pk
raw=sys.argv[2]+'.f32'; y.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i',raw,'-c:a','libmp3lame','-b:a','96k',sys.argv[2]],check=True); os.remove(raw)
print('ยาว',round(t,1),'วินาที ยอดสูงสุด',round(pk,3),'ไฟล์',len(names))
for m,s,n,u,d in idx: print('%d:%04.1f %s %s (%.1f วินาที)'%(m,s,n,u,d))
