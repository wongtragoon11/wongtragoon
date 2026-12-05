#!/usr/bin/env python3
# ไฟล์ตัวอย่างให้ผู้บงการฟัง: เสียงเดินเดิม (รอบ 203) เทียบกับเสียงใหม่ (รอบ 204) ใช้ไฟล์เดียวกับที่เกมเล่นจริง ความดังตามค่าของพื้นในเกม ไม่ได้อยู่ในตัวเกม
import sys,os,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from au import *
AN='/home/claude/work/an/'; OUT='/home/claude/work/r204/out/'
def onset(x):
    e=env5(x); mx=e.max(); on=int(np.argmax(e>mx*0.06))*5
    return x[int(max(0,on-3)*SR/1000):]
def L(paths,fmt=None): return [onset(dec(p,fmt)) for p in paths]
def steps(samples,gains,gap,cut=True):
    """วางก้าวห่างกัน gap วินาที ก้าวใหม่ตัดหางก้าวเก่า (จางออก 70 มิลลิวินาที) เหมือนในเกม"""
    n=len(gains); tot=int((gap*(n-1)+1.0)*SR); y=np.zeros(tot,dtype=np.float32)
    for i in range(n):
        s=samples[i%len(samples)].copy()*gains[i]; a=int(i*gap*SR)
        if cut and i<n-1:
            m=int(gap*SR); f=int(0.07*SR)
            if len(s)>m:
                s=s[:m+f]; k=min(f,len(s)-m); 
                if k>0: s[m:m+k]*=np.linspace(1,0,k)
        s=s[:tot-a]; y[a:a+len(s)]+=s
    last=np.nonzero(np.abs(y)>1e-4)[0]
    return y[:(last[-1] if len(last) else 0)+int(0.05*SR)]
sil=lambda t: np.zeros(int(t*SR),dtype=np.float32)
bell=dec(AN+'aud/r_bellnote_1.mp3'); bell=onset(bell)[:int(0.3*SR)].copy(); bell[-int(0.12*SR):]*=np.linspace(1,0,int(0.12*SR)); bell*=0.35/max(1e-6,float(np.abs(bell).max()))
def mark(n): return np.concatenate([np.concatenate([bell,sil(0.08)]) for _ in range(n)]+[sil(0.55)])
c188=lambda names:[AN+'cur188/%s.bin'%n for n in names]
new=lambda k,n:[OUT+'r_st_%s_%d.mp3'%(k,201+i) for i in range(n)]
SEC=[
 ('ดิน',      L(c188(['r_st_dirt_10','r_st_dirt_12','r_st_dirt_14','r_st_dirt_25','r_st_dirt_31','r_st_dirt_33']),'mp3'), L(new('dirt',6)), .55,.55),
 ('ใบไม้แห้ง', L(c188(['r_st_leaves_19','r_st_leaves_29','r_st_leaves_41','r_st_leaves_42','r_st_leaves_43','r_st_leaves_49']),'mp3'), L(new('leaves',6)), .6,.6),
 ('พื้นป่า',   L(c188(['r_st_woods_18','r_st_woods_21','r_st_woods_29','r_st_woods_32','r_st_woods_35','r_st_woods_43']),'mp3'), L(new('woods',6)), .6,.6),
 ('น้ำตื้น',   L(c188(['r_st_water_18','r_st_water_30','r_st_water_33','r_st_water_35','r_st_water_52','r_st_water_53']),'mp3'), L([OUT+'r_st_water_%d.mp3'%i for i in (201,202,203,204,205,201)]), .72,.72),
 ('พื้นไม้โรงน้ำชา', L([AN+'aud/footstep_wood_00%d.mp3'%i for i in (0,1,2,3,4,0)]), L([AN+'old/r_st_wood_%d.mp3'%i for i in (1,2,3,4,5,6)]), .56,.56),
]
parts=[sil(0.3)]
for i,(nm,old,nw,go,gn) in enumerate(SEC):
    parts+=[mark(i+1), steps(old,[go*.92]*6,0.45), sil(0.9), steps(nw,[gn*.92]*6,0.45), sil(1.1)]
# ช่วงที่ 6: กดค้างเดินบนโทรศัพท์บนพื้นดิน จังหวะ 0.17 วินาที เดิมความดังสลับ 0.92 กับ 1.15 ใหม่เท่ากันทุกก้าว
old=SEC[0][1]; nw=L(new('dirt',8))
parts+=[mark(6), steps(old,[.55*(1.15 if k%2 else .92) for k in range(14)],0.17), sil(0.9), steps(nw,[.55*.92]*14,0.17), sil(0.6)]
y=np.concatenate(parts); pk=float(np.abs(y).max()); g=min(1.6,0.95/pk); y=y*g
print('ยาว %.1f วินาที ยอดคลื่น %.2f ตัวคูณรวม %.2f'%(len(y)/SR,pk,g))
dst=sys.argv[1]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','128k',dst],input=y.astype('<f4').tobytes(),check=True)
t=0.3; 
for i,(nm,old_,nw_,_,_) in enumerate(SEC): print('ช่วง %d %s'%(i+1,nm))
