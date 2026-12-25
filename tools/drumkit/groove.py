# จำลองจังหวะร็อกของแต่ละชุด วัดความดังรวม ให้ทั้งสามชุดดังเท่ากันเวลาเทียบ และทำไฟล์ฟังรวมไว้ตรวจ
import json, numpy as np, soundfile as sf, kits, pyloudnorm as pyln
SR=44100; F=json.load(open('fin.json')); AL={'b':{'tom3':'tom2','splash1':'stack','china2':'china1'},'v':{'tom2':'tom1','tom3':'tom1','tom4':'tom5','splash1':'flat','china2':'crash2'},'y':{}}
def rock():
    L=[]
    def g(o,first,n):
        for i in range(n*2):
            if not(first and i==0): L.append((o+i/2,'hhclosed',.65 if i%2 else 1))
        if first: L.append((o,first,1))
        for b,p in ((0,'kick'),(1,'snare'),(2,'kick'),(2.5,'kick'),(3,'snare')):
            if b<n: L.append((o+b,p,1))
    g(0,'crash1',4); g(4,None,4); g(8,None,2)
    for i,p in enumerate(['snare','snare','tom1','tom2','tom3','tom4','tom5','tom5']): L.append((10+i/4,p,.85 if i%2 else 1))
    L.extend([(12,'crash2',1),(12,'kick',1),(13,'splash1',1),(14,'china2',1),(14,'kick',1)]); return L
T={(k,r[0]):r for k,Q in (('y',kits.Y),('b',kits.B),('v',kits.V)) for r in Q}
for k in 'ybv':
    o=np.zeros((int(SR*(14*60/104+4)),2))
    for b,p,v in rock():
        p=p if (k,p) in T else AL[k].get(p,p); y,_=sf.read('fin/%s_%s.wav'%(k,p)); g=T[(k,p)][5]/.94*v**1.2; s=int(b*60/104*SR); n=min(len(y),len(o)-s); o[s:s+n]+=y[:n]*g
    m=pyln.Meter(SR); print(k,'LUFS %.1f'%m.integrated_loudness(o),'ยอด %.2f'%np.abs(o).max()); sf.write('groove_%s.wav'%k,(o*.6).clip(-1,1).astype('f4'),SR)
