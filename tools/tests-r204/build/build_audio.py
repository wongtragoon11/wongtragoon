#!/usr/bin/env python3
# รอบ 204: สร้างไฟล์เสียงเท้าก้าวเต็ม จากไฟล์ต้นฉบับ FilmCow Recorded (คลัง GitHub mcdoolz/filmcow-recorded-sounds) และเสียงเดินในน้ำของ Nox_Sound ที่ฝังอยู่ในเกมเดิม
# ตัดเฉพาะความเงียบหน้าและหาง ปรับความดังให้เท่ากันทั้งชุด ไม่สังเคราะห์ ไม่ผสมเสียงอื่น
import sys,os,json,base64,subprocess,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from au import *
FC=sys.argv[1]; OLD=sys.argv[2]; OUT=sys.argv[3]
os.makedirs(OUT,exist_ok=True)
TARGET_DB=-22.5   # ระดับเดียวกับชุดเสียงเท้าเดิมของพื้นอื่น (หิน ไม้ กรวด ราว -22 ถึง -23)
SETS={
 'dirt':   ('F/footstep dirt %d.wav',[1,2,8,9,14,17,18,28]),
 'grass':  ('F/footstep grass %d.wav',[3,12,16,17,24,27,28,32]),
 'leaves': ('F/footstep leaves %d.wav',[6,8,15,16,17,32,41,42]),
 'dryleaf':('F/footstep leaves %d.wav',[9,18,26,31,33,35,40,43]),
 'woods':  ('F/footstep grass and leaves %d.wav',[1,4,5,7,10,11,13,19]),
}
def enc(y,path):
    raw=(np.clip(y,-1,1)).astype('<f4').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-ar',str(SR),'-ac','1','-map_metadata','-1',path],input=raw,check=True)
def norm(y):
    g=10**((TARGET_DB-20*np.log10(max(loud(y),1e-9)))/20)
    pk=float(np.abs(y).max())
    if pk*g>0.95: g=0.95/pk
    return y*g,g
def encnorm(y,path):
    """ปรับความดังแล้วเข้ารหัส วัดซ้ำหลังเข้ารหัส (mp3 ลดยอดคลื่นแหลม) ปรับเพิ่มได้อีกไม่เกิน 2 รอบ ยอดคลื่นหลังเข้ารหัสไม่เกิน 0.95"""
    y,g=norm(y); gt=g
    for _ in range(3):
        enc(y,path); z=dec(path); lz=20*np.log10(max(loud(z),1e-9)); pz=float(np.abs(z).max())
        d=TARGET_DB-lz
        if abs(d)<=0.4: break
        g2=10**(d/20)
        if pz*g2>0.95: g2=0.95/pz
        if abs(20*np.log10(g2))<0.2: break
        y=y*g2; gt*=g2
    return y,gt
entries={}; credit={}; rep=[]
for key,(pat,nums) in SETS.items():
    for i,n in enumerate(nums):
        srcf=pat%n; x=dec(os.path.join(FC,srcf)); assert len(x)>0,srcf
        y=trim(x)
        name='r_st_%s_%d'%(key,201+i); p=os.path.join(OUT,name+'.mp3'); y,g=encnorm(y,p)
        z=dec(p); m=metrics(trim(z,pre_ms=0)); b=open(p,'rb').read()
        entries[name]={'b':base64.b64encode(b).decode(),'d':round(len(z)/SR,3)}
        credit[name]='FilmCow Royalty Free SFX ชุด Recorded (Jason Steele) %s ก้าวเต็มทั้งก้าว รอบ 204'%srcf
        rep.append((name,srcf,round(len(z)/SR,3),len(b),round(20*np.log10(g),1),m))
# เดินในน้ำ: เสียงเท้าในน้ำตื้นของ Nox_Sound (ชุดเดิม r_st_water_1 ถึง 5) ตัดช่วงก่อนน้ำกระเซ็นให้เหลือไม่เกิน 0.11 วินาที เพื่อให้เดินเร็วแล้วยังได้ยินน้ำกระเซ็น
for i in range(1,6):
    x=dec(os.path.join(OLD,'r_st_water_%d.mp3'%i)); e=env5(x); pk=int(np.argmax(e))*5; mx=e.max(); on=int(np.argmax(e>mx*0.08))*5
    a=max(on-8,pk-110,0); y=x[int(a*SR/1000):].copy(); y=trim(y,pre_ms=0,cap=0.62,fi_ms=6)
    name='r_st_water_%d'%(200+i); p=os.path.join(OUT,name+'.mp3'); y,g=encnorm(y,p); z=dec(p); m=metrics(trim(z,pre_ms=0)); b=open(p,'rb').read()
    entries[name]={'b':base64.b64encode(b).decode(),'d':round(len(z)/SR,3)}
    credit[name]='Nox_Sound (freesound CC0) เสียงเท้าเดินในน้ำตื้นชุดเดิม r_st_water_%d ตัดช่วงก่อนน้ำกระเซ็นให้สั้นลง รอบ 204'%i
    rep.append((name,'old r_st_water_%d (cut %d ms)'%(i,a),round(len(z)/SR,3),len(b),round(20*np.log10(g),1),m))
json.dump(entries,open(os.path.join(OUT,'entries.json'),'w')); json.dump(credit,open(os.path.join(OUT,'credit.json'),'w'),ensure_ascii=False)
tot=0
for r in rep:
    tot+=r[3]; m=r[5]; print('%-20s %-40s dur %.3f %5dB gain %+5.1f | L=%3d tpk=%3d f170=%.2f loud=%.1f pk=%.2f cen=%d'%(r[0],r[1],r[2],r[3],r[4],m['L'],m['tpk'],m['f170'],m['loud'],m['pk'],m['cen']))
print('files',len(rep),'bytes',tot,'base64',sum(len(v['b']) for v in entries.values()),'seconds',round(sum(v['d'] for v in entries.values()),1))
