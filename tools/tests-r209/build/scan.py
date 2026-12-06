#!/usr/bin/env python3
# รอบ 205: วัดไฟล์เสียงผู้สมัคร (ไม่แก้ไฟล์) ใช้: python3 scan.py โฟลเดอร์ฐาน รูปแบบชื่อ...
import sys,os,glob,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from au import *
def feat(x):
    if len(x)<SR*0.02: return None
    e=env5(x); mx=e.max()
    if mx<=0: return None
    on=int(np.argmax(e>mx*0.08))*5; last=(len(e)-1-int(np.argmax(e[::-1]>mx*0.05)))*5
    y=x[int(on*SR/1000):int((last+5)*SR/1000)]
    if len(y)<256: y=x
    X=np.abs(np.fft.rfft(y*np.hanning(len(y))))**2; f=np.fft.rfftfreq(len(y),1/SR)
    cen=float((X*f).sum()/max(X.sum(),1e-12))
    # ความเป็นเสียงมีระดับเสียง: สัดส่วนพลังงานของยอดสเปกตรัม 5 ยอด
    Xs=X.copy(); tot=Xs.sum(); pk=0; fpk=[]
    bw=max(3,int(30/(f[1]-f[0])))
    for _ in range(5):
        i=int(np.argmax(Xs)); lo=max(0,i-bw); hi=min(len(Xs),i+bw+1); pk+=Xs[lo:hi].sum(); fpk.append(int(f[i])); Xs[lo:hi]=0
    ton=float(pk/max(tot,1e-12))
    hi=e>mx*0.3; b=0; gap=999
    for v in hi:
        if v:
            if gap>=12: b+=1
            gap=0
        else: gap+=1
    # เวลาที่พลังงานสะสมถึงร้อยละ 90 (หางเสียง)
    en=np.cumsum(y.astype(np.float64)**2); t90=float(np.argmax(en>=en[-1]*0.9))/SR
    lo=float(X[f<300].sum()/max(tot,1e-12)); hf=float(X[f>4000].sum()/max(tot,1e-12))
    return dict(len=len(x)/SR,act=(last-on+5)/1000,on=on/1000,pk=float(np.abs(x).max()),db=20*np.log10(max(loud(x),1e-9)),cen=cen,ton=ton,f1=fpk[0],f2=fpk[1],b=b,t90=t90,lo=lo,hf=hf)
base=sys.argv[1]
for pat in sys.argv[2:]:
    fs=sorted(glob.glob(os.path.join(base,pat)))
    print('##',pat,len(fs))
    for p in fs:
        x=dec(p); m=feat(x)
        n=os.path.relpath(p,base)
        if not m: print('  %-46s (ว่าง)'%n[:46]); continue
        print('  %-46s len %5.2f act %5.2f on %4.2f pk %.2f db %5.1f cen %5d ton %.2f f %5d %5d b %2d t90 %4.2f lo %.2f hf %.2f'%(n[:46],m['len'],m['act'],m['on'],m['pk'],m['db'],m['cen'],m['ton'],m['f1'],m['f2'],m['b'],m['t90'],m['lo'],m['hf']))
