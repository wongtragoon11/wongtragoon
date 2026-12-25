import sys; sys.path.insert(0,'/home/claude/work')
import os, re, json, numpy as np, soundfile as sf, sfz, gitget; from plan import pick, K; import kits
OUT='/home/claude/work/raw'; os.makedirs(OUT,exist_ok=True); SR=44100
def onset(y):
    a=np.abs(y).max(1); pk=a.max(); i=int(np.argmax(a>.06*pk)); return max(0,i-int(.001*SR))
def tail(y,mx):
    n=int(mx*SR); y=y[:n].copy() if len(y)>n else y.copy(); e=np.sqrt(np.convolve((y**2).mean(1),np.ones(882)/882,'same')); q=np.nonzero(e>e.max()*10**(-54/20))[0]; m=min(len(y),q[-1]+int(.05*SR)); y=y[:m]; f=min(int((.35 if mx>2 else .12)*SR),m//3); y[-f:]*=(np.linspace(1,0,f)**1.6)[:,None]; y[:44]*=np.linspace(0,1,44)[:,None]; return y
J=[]; need={}
def add(kid,k,row,R):
    c,th,pos,gr,how,pk,mx=row
    for rr in ((1,2) if c in ('kick','snare','hhclosed','hhtight','hhped') else (1,)):
        if kid=='y': r=([d for d in kh.find(46,120,rr) if 'Half' in d.get('group_label','')] if how=='half' else [d for d in k.find(how,120,rr) if 'silence' not in d['sample'] and 'Choke' not in d.get('group_label','')])
        else: r=pick(k,how,120,rr)
        s=set(); r=[d for d in r if not (k.path(d) in s or s.add(k.path(d))) and k.gain(d)[0]>.001]
        if not r: print('ไม่เจอ',kid,c,how); continue
        J.append((kid,c,rr,k,r,pk,mx)); need.setdefault(R,set()).update(os.path.relpath(k.path(d),R) for d in r)
Ry=K+'naked'; ky=sfz.Kit(Ry,'Wilkinson Audio/Naked Drums/Stereo/Naked Drums.sfz'); kh=sfz.Kit(Ry,'Wilkinson Audio/Naked Drums/Stereo/Naked Drums.sfz',cc={4:.35})
kb=sfz.Kit(K+'rusty','Programs/01-full.sfz'); kv=sfz.Kit(K+'virt','Programs/02-full-kit.sfz'); ku=sfz.Kit(K+'unruly','Programs/11-clicks.sfz')
[add('y',ky,r,Ry) for r in kits.Y]; [add('b',kb,r,K+'rusty') for r in kits.B]; [add('v',kv,r,K+'virt') for r in kits.V]; [add('n',ku,r,K+'unruly') for r in kits.N]; [add('p',kv,r,K+'virt') for r in kits.P]
for R,s in need.items(): print(os.path.basename(R),'ไฟล์',len(s),'ดึง',gitget.get(R,sorted(s)))
I={}
for kid,c,rr,k,r,pk,mx in J:
    y=sfz.mix(k,r); y=y[onset(y):]; y=tail(y,mx); p=np.abs(y).max(); y=y/p*.95; n='%s_%s%s'%(kid,c,'' if rr==1 else '.%d'%rr)
    sf.write('%s/%s.wav'%(OUT,n),y.astype('f4'),SR)
    w=y[:int(.25*SR)]; L,Rr=np.sqrt((w**2).mean(0)); F=np.abs(np.fft.rfft(w.mean(1),65536))**2; f=np.fft.rfftfreq(65536,1/SR); b=lambda a,z:10*np.log10(F[(f>=a)&(f<z)].sum()/F.sum()+1e-9)
    I[n]=dict(pk=pk,mics=len(r),sec=round(len(y)/SR,2),lr=round(20*np.log10((Rr+1e-9)/(L+1e-9)),1),src=[os.path.basename(k.path(d)) for d in r],raw=round(float(p),3),low=round(b(20,150),1),lomid=round(b(150,600),1),mid=round(b(600,2500),1),hi=round(b(2500,8000),1),air=round(b(8000,20000),1))
json.dump(I,open('/home/claude/work/raw.json','w'),ensure_ascii=False,indent=0)
for n,i in I.items():
    if 0: print('%-10s ไมค์%2d %5.2fs ซ้ายขวา%+5.1f | ต่ำ%6.1f กลางต่ำ%6.1f กลาง%6.1f แหลม%6.1f ใส%6.1f'%(n,i['mics'],i['sec'],i['lr'],i['low'],i['lomid'],i['mid'],i['hi'],i['air']))
