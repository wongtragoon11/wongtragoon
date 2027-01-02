#!/usr/bin/env python3
# รอบ 402: เสียงรถใหม่ 8 รุ่น (ผู้บงการสั่ง 2 ม.ค. 2570 13:51 และ 14:29) ตัดเสียงเครื่องเป็นชั้นตามรอบเครื่องจริง แทนการบีบเสียงเดินเบาไฟล์เดียว
# ใช้: python3 -I build_audio402.py โฟลเดอร์ต้นทาง   ->  เขียน snd/ ข้างไฟล์นี้ (mp3 44.1 kHz โมโน 64 kbps) พร้อม meta.json
#   ต้นทาง fs_เลข.wav จาก huggingface.co/datasets/Fhrozen/FSD50k (clips/dev หรือ clips/eval) และ ia_ชื่อ.flac จาก archive.org/details/SSE_Library_VEHICLES
# วิธี: track หารอบเครื่องจากเส้นฮาร์มอนิกของเสียงจริง / flat ทำให้รอบนิ่ง / weave เรียงจังหวะเครื่องเต็มรอบของเสียงเดียวกันให้ยาวพอไม่ซ้ำหู / loop ต่อหัวท้ายตรงจังหวะ / match ให้สีเสียงของแต่ละชั้นใกล้กัน
import sys,numpy as np,subprocess,glob,json,os
from scipy.signal import resample_poly,butter,sosfiltfilt,firwin2,fftconvolve
H=os.path.join(sys.argv[1],'') if len(sys.argv)>1 else ''; SR=32000
def load(s,sr=SR):
    p=glob.glob(H+glob.escape(s)+'*')[0]
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def hp(x,f): return sosfiltfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def lp(x,f,n=2): return sosfiltfilt(butter(n,f,'low',fs=SR,output='sos'),x)
def awrms(x):
    X=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/SR); f2=f**2
    A=(12194**2*f2**2)/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2)+1e-9)
    return 10*np.log10((X*(.35*A+.65*np.sqrt(A))**2).sum()*2/len(x)**2+1e-12)
def track(x,a,b,g,win,span=.14):
    """g=[(t,f),...] line; returns hop times and refined f by harmonic comb"""
    sr=8000; y=resample_poly(x,1,4); hop=.02; T=np.arange(a,b+hop,hop); gf=np.interp(T,[q[0] for q in g],[q[1] for q in g]); n=int(win*sr); w=np.hanning(n); N=1<<16; S=[]
    R=np.linspace(1-span,1+span,113)
    for t,f in zip(T,gf):
        i=int(t*sr)-n//2; s=np.zeros(n); i0=max(0,i); i1=min(len(y),i+n); s[i0-i:i1-i]=y[i0:i1]
        M=np.log(np.abs(np.fft.rfft(s*w,N))+1e-7); fr=f*R; K=int(min(24,900/f)); sc=np.zeros(len(R))
        for k in range(1,K+1): sc+=np.interp(k*fr,np.arange(len(M))*sr/N,M)*(1/np.sqrt(k))
        S.append(sc)
    S=np.array(S); S-=S.mean(1,keepdims=True); S/=S.std()+1e-9
    # viterbi
    C=S[0].copy(); P=[]; idx=np.arange(len(R)); pen=(idx[:,None]-idx[None,:])**2*.02
    for s in S[1:]:
        Q=C[None,:]-pen; j=Q.argmax(1); P.append(j); C=Q[idx,j]+s
    k=int(C.argmax()); path=[k]
    for j in P[::-1]: k=j[k]; path.append(k)
    f=gf*R[np.array(path[::-1])]; z=np.ones(9)/9; f=np.convolve(np.pad(f,4,'edge'),z,'valid'); return T,f
def flat(x,a,b,g,win=.25,ft=None,span=.14):
    T,f=track(x,a,b,g,win,span); ft=ft or float(np.median(f)); up=4; X=resample_poly(x[int(a*SR):int(b*SR)+SR//10],up,1); n=int((b-a)*SR); t=np.arange(n)/SR
    fi=np.interp(a+t,T,f)/ft; ph=np.concatenate([[0],np.cumsum(fi)[:-1]])/SR; u=np.arange(0,ph[-1],1/SR); ts=np.interp(u,ph,t); return np.interp(ts*SR*up,np.arange(len(X)),X),ft,(float(f.min()),float(f.max()))
def level(y,w=.3,lim=3):
    n=int(w*SR); e=np.sqrt(fftconvolve(np.pad(y**2,n,'reflect'),np.hanning(n)/np.hanning(n).sum(),'same')[n:-n]+1e-10); g=np.median(e)/e; return y*np.clip(g,1/lim,lim)
def loop(y,per,cf=.12,want=None):
    """loop length = whole cycles (per seconds each), best match, crossfade"""
    c=int(cf*SR); best=None; N=len(y); want=want or N/SR
    for s in range(0,max(1,min(N//3,int(.5*SR))),int(.01*SR)):
        kmax=int((N-c-s)/SR/per)
        for k in range(max(1,int(kmax*.7)),kmax+1):
            for d in np.arange(-.12,.121,.02):
                L=int((k+d)*per*SR)
                if s+L+c>N or L<c*2: continue
                u=y[s:s+c];v=y[s+L:s+L+c]; r=float(u@v/np.sqrt((u@u)*(v@v)+1e-12)); q=r+.15*min(1,L/SR/want)
                if best is None or q>best[0]: best=(q,s,L,r)
    _,s,L,r=best; z=y[s:s+L].copy(); w=np.linspace(0,1,c); r0=max(0,r); 
    fi=np.sin(w*np.pi/2)**2; fo=1-fi; n=np.sqrt(fi**2+fo**2+2*r0*fi*fo); z[:c]=(y[s:s+c]*fi+y[s+L:s+L+c]*fo)/n
    return z,r
def env(x):
    X=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/SR); fc=np.geomspace(50,12000,26); return fc,np.array([10*np.log10(X[(f>q/1.22)&(f<q*1.22)].mean()+1e-9) for q in fc])
def match(x,ref,amt=.5,lim=8):
    fc,a=env(np.tile(x,3)); _,b=env(np.tile(ref,3)); d=b-a; d-=np.median(d); d=np.convolve(np.pad(d,2,'edge'),np.ones(5)/5,'valid')*amt; d=np.clip(d,-lim,lim)
    h=firwin2(2049,np.concatenate([[0],fc,[SR/2]]),10**(np.concatenate([[d[0]],d,[d[-1]]])/20),fs=SR); y=fftconvolve(np.tile(x,3),h,'same'); return y[len(x):2*len(x)]
def norm(x,db,pk=.93):
    y=x*10**((db-awrms(x))/20); m=np.abs(y).max()
    if m>pk: # soft limit
        y=np.tanh(y/pk*1.0)*pk if m<pk*1.9 else y*pk/m
    return y
def clip(x,a,b,fi=.01,fo=.15):
    y=x[int(a*SR):int(b*SR)].copy(); n=int(fi*SR); m=int(fo*SR); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m)**1.5; return y

def weave(y,per,T=3.6,seed=7):
    """lengthen a short steady take: re-order whole engine cycles of the same recording, phase-matched joins"""
    rng=np.random.default_rng(seed); P=per*SR; cf=int(max(.03,min(.07,2*per))*SR); N=len(y)
    g=int(min(max(.16*SR,3*P),N*.6)); out=y[:g].copy(); last=0; rs=[]
    def pick(tail,lo,hi,avoid):
        c=np.correlate(y[lo:hi+cf],tail,'valid'); e=np.sqrt(np.convolve(y[lo:hi+cf]**2,np.ones(cf),'valid')*(tail@tail)+1e-9); q=c/e
        q=q+rng.random(len(q))*.12-.5*(np.abs(np.arange(lo,lo+len(q))-avoid)<.08*SR); i=int(q.argmax()); return lo+i,float(c[i]/e[i])
    w=np.linspace(0,1,cf); fi=np.sin(w*np.pi/2)**2; fo=1-fi
    while len(out)<T*SR:
        tail=out[-cf:]; hi=N-g; i,r=pick(tail,0,max(1,hi),last+g-cf); r0=max(0,r); rs.append(r); n=np.sqrt(fi**2+fo**2+2*r0*fi*fo)
        z=y[i:i+g].copy(); m=(tail*fo+z[:cf]*fi)/n; out=np.concatenate([out[:-cf],m,z[cf:]]); last=i
    z,r=loop(out,per,cf/SR); rs.append(r); return z,float(np.median(rs))
FS={"110692": ["20101205.07.morning.trucks.02.wav", "dobroide", "CC BY 3.0", "dev"], "113188": ["Ferarri 360 Exhaust.aif", "victormalloy", "CC0 สาธารณสมบัติ", "dev"], "113215": ["Porsche fire ignition.aif", "victormalloy", "CC0 สาธารณสมบัติ", "dev"], "113216": ["Porsche idle.aif", "victormalloy", "CC0 สาธารณสมบัติ", "dev"], "113217": ["Porsche off growl.aif", "victormalloy", "CC0 สาธารณสมบัติ", "dev"], "134898": ["Truck Driving", "jberkuta14", "CC0 สาธารณสมบัติ", "dev"], "162499": ["Acceleration Sweep - 4062.wav", "Chippy569", "CC0 สาธารณสมบัติ", "dev"], "162515": ["21_500_D6.wav", "Chippy569", "CC0 สาธารณสมบัติ", "dev"], "162518": ["21_2500_D6.wav", "Chippy569", "CC0 สาธารณสมบัติ", "dev"], "162521": ["21_6500_D6.wav", "Chippy569", "CC0 สาธารณสมบัติ", "dev"], "162525": ["23_StartBig_D6.wav", "Chippy569", "CC0 สาธารณสมบัติ", "dev"], "162540": ["63HornNTG2.wav", "Chippy569", "CC0 สาธารณสมบัติ", "dev"], "165167": ["tractor connecting to trailer with air brk.WAV", "goose278", "CC0 สาธารณสมบัติ", "dev"], "174618": ["Truck Starting 001.wav", "yottasounds", "CC BY 3.0", "eval"], "182785": ["AUTO_50sCorvette_StartUpRev_01.wav", "wellalbee1", "CC0 สาธารณสมบัติ", "eval"], "205505": ["mustang 6.wav", "music.boy", "CC0 สาธารณสมบัติ", "dev"], "205507": ["mustang 4.wav", "music.boy", "CC0 สาธารณสมบัติ", "dev"], "205510": ["mustang 7.wav", "music.boy", "CC0 สาธารณสมบัติ", "dev"], "208765": ["20131120_LKW_ZoomH1XY.wav", "Soundscape_Leuphana", "CC0 สาธารณสมบัติ", "eval"], "22882": ["idle truck.flac", "Corsica_S", "CC BY 3.0", "dev"], "26814": ["t_start1.mp3", "roscoetoon", "CC BY 3.0", "eval"], "320096": ["Auston Martin Rapide Start Engine, Engine Revs & Stut Off.wav", "Paul368", "CC0 สาธารณสมบัติ", "eval"], "331336": ["accelerating.wav", "razogrev", "CC0 สาธารณสมบัติ", "eval"], "339703": ["Audi V8 Acceleration Sound", "FFKoenigsegg20012017", "CC0 สาธารณสมบัติ", "dev"], "343369": ["M3 accelerate", "ccdff2", "CC BY 3.0", "dev"], "370277": ["Acceleration 2.wav", "biholao", "CC0 สาธารณสมบัติ", "dev"], "406194": ["dump truck engine work loud close pull away.wav", "kyles", "CC0 สาธารณสมบัติ", "dev"], "90404": ["Porsche.MP3", "mmplisskin", "CC0 สาธารณสมบัติ", "dev"]}
BR={'mus':{0:11},'v8p':{0:4,1:13,2:4},'ast':{0:6},'dmp':{1:5,2:4}}
L={
'rig':[('fs_165167',4.7,7.3,[(0,31),(9,31)],20,24,.4),('fs_22882',9.7,11.7,[(9.5,60.5),(10.2,64),(11.2,67),(11.8,63.5)],20,28,.3),('fs_406194',9.3,14.9,[(9,93.5),(15,93.5)],20,40,.3)],
'dmp':[('fs_208765',6.0,13.0,None,690,30,0),('fs_134898',4.9,6.4,[(4.5,74.5),(5.5,74),(6,71),(6.6,65)],15,30,.25),('fs_331336',8.75,10.9,[(8.7,141),(9.3,143),(10,139),(10.9,134)],15,40,.2)],
'v8p':[('fs_26814',3.4,7.0,[(3,55.5),(5,55),(6,53),(7,54.5)],15,35,.3),('fs_205507',25.4,27.3,[(25,81),(25.6,81),(26.5,80),(27.3,78)],24,40,.25),('fs_370277',6.0,6.95,[(6,43.5),(6.5,49),(6.95,52)],120,60,.2)],
'mus':[('fs_205510',7.25,8.9,[(7.2,66),(7.5,64.5),(8,66),(8.9,67)],15,40,.25),('fs_205505',1.28,1.74,[(1.2,41),(1.74,41)],60,40,.15),('fs_370277',15.3,17.3,[(15.3,39),(16,41),(17.3,43.5)],120,60,.25)],
'sup':[('fs_113188',18.8,19.95,[(18.7,79),(19.3,77.5),(20,77)],15,40,.2),('fs_113188',16.1,17.05,[(16,136),(16.5,147),(17,138),(17.1,135)],15,40,.15),('fs_339703',4.0,5.9,[(4,64.5),(5,72),(5.9,77)],60,70,.2),('fs_339703',.45,1.0,[(.4,92),(.7,101),(1.0,107)],60,70,.12)],
'por':[('fs_113216',8.6,14.6,[(8,60.5),(11,59),(14.6,58)],20,28,.3),('fs_90404',5.05,6.0,[(5,120),(5.5,131),(6,138)],20,35,.15),('ia_VEHRace_1972 Porsche in',6.15,7.25,[(6.1,121),(6.3,123),(6.8,113.5),(7.25,120)],60,85,.12)],
'ast':[('fs_320096',19.1,21.7,[(19,98.5),(20.5,97.5),(21.7,93)],10,35,.25),('fs_320096',7.85,8.5,[(7.8,235),(8.1,270),(8.5,235)],10,45,.1),('fs_343369',17.5,19.3,[(17.4,449),(18,452),(19.3,452)],10,60,.15)],
'tun':[('fs_162515',.1,8.0,[(0,34),(8,34)],30,26,.35),('fs_162518',.1,3.9,[(0,82),(4,82)],30,30,.25),('fs_162499',2.75,3.3,[(2.7,38),(3,44),(3.3,49)],120,40,.15),('fs_162521',.05,1.85,[(0,104.5),(2,104.5)],60,40,.15)]}
O={ # name:(src,a,b,hp,db,fade in,fade out,rate)
'rig_s':('fs_174618',.3,4.2,28,-17,.01,.5,.84),'rig_h':('fs_110692',8.28,10.45,120,-13,.01,.12,1),
'v8p_s':('fs_26814',.45,3.3,35,-17,.01,.4,1),'mus_s':('fs_182785',.45,2.6,35,-17,.02,.5,1),
'sup_s':('fs_113188',.35,2.9,35,-16,.01,.5,1),'por_s':('fs_113215',.05,3.5,28,-16,.01,.6,1),'ast_s':('fs_320096',.4,3.1,35,-16,.01,.5,1),
'tun_s':('fs_162525',.35,3.3,28,-17,.02,.5,1),'por_p':('fs_113217',.0,2.3,28,-19,.03,.4,1),
}
CAR='rig dmp v8p mus sup por ast tun'.split(); NM={'rig':'รถพ่วง 18 ล้อ','dmp':'รถสิบล้อดัมพ์','v8p':'รถกระบะ V8 ท่อคู่','mus':'รถซิ่ง V8','sup':'ซูเปอร์คาร์ V8','por':'รถสปอร์ตหกสูบนอน','ast':'รถสปอร์ตหรู V12','tun':'รถเก๋งแต่งท่อ'}
LT=dict(zip(CAR,'abcdefgh')); PAD=.1; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'snd')
def enc(y,p):
    z=resample_poly(y,441,320); subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ar','44100','-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-map_metadata','-1',p],input=np.clip(z,-1,1).astype('<f8').tobytes(),check=True); return len(z)/44100
def cred(src,a,b,use):
    if src.startswith('fs_'): i=src[3:]; t,u,l,_=FS[i]; return 'Freesound เลขเสียง %s ชื่อ %s ผู้บันทึก %s ใบอนุญาต %s เสียงบันทึกจริง (https://freesound.org/s/%s/) ใช้เป็น%s ตัดวินาทีที่ %.2f ถึง %.2f รอบ 402'%(i,t,u,l,i,use,a,b)
    return 'คลังเสียงสตูดิโอ USC ชุด SSE Library VEHICLES ชื่อ 1972 Porsche in fast; idle; stop ผู้เผยแพร่ Craig Smith ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง (https://archive.org/details/SSE_Library_VEHICLES) ใช้เป็น%s ตัดวินาทีที่ %.2f ถึง %.2f รอบ 402'%(use,a,b)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); META={}; CRED={}; RPM={}; S={}
    def put(n,y,l,c):
        p=os.path.join(OUT,n+'.mp3'); d=enc(y,p); META[n]={'d':round(d,3),'l':l,'bytes':os.path.getsize(p)}; CRED[n]=c; print(n,round(d,2),META[n]['bytes'],'aw %.1f'%awrms(y))
    for k in CAR:
        out=[]
        for i,(s,a,b,g,c,h,w) in enumerate(L[k]):
            x=S.setdefault(s,load(s)); x=hp(x,h)
            if g is None: y=x[int(a*SR):int(b*SR)].copy(); rpm=c
            else: y,ft,_=flat(x,a,b,g,w); rpm=ft*c
            y=level(y); z,r=weave(y,120/rpm) if i or len(y)<2.2*SR else loop(y,120/rpm); out.append(dict(z=z,rpm=rpm,s=s,a=a,b=b))
        ref=out[len(out)//2]['z']
        for q in out: q['y']=q['z'] if q['z'] is ref else match(q['z'],ref,.8 if k in('mus','v8p') else .5,12)
        for i,d in BR.get(k,{}).items():
            y=out[i]['y']; h=firwin2(1025,[0,350,800,6000,SR/2],10**(np.array([0,0,d,d,0])/20),fs=SR); out[i]['y']=fftconvolve(np.tile(y,3),h,'same')[len(y):2*len(y)]
        RPM[k]=[]
        for i,q in enumerate(out):
            y=norm(q['y'],-19+1.2*i); n='r_mwcq'+LT[k]+'abcd'[i]+'_1'; p=int(PAD*SR); put(n,np.concatenate([y[-p:],y,y[:p]]),[PAD,round(PAD+len(y)/SR,5)],cred(q['s'],q['a'],q['b'],'เสียงเครื่อง'+NM[k]+' ที่ %d รอบต่อนาที'%round(q['rpm']))); RPM[k].append([n,int(round(q['rpm']))])
    for n,(s,a,b,h,db,fi,fo,r) in O.items():
        k,w=n.split('_'); x=hp(S.setdefault(s,load(s)),h); y=clip(x,a,b,fi,fo)
        if r!=1: m=int(len(y)/r); y=np.interp(np.arange(m)*r,np.arange(len(y)),y)
        put('r_mwcq'+LT[k]+w+'_1',norm(y,db),None,cred(s,a,b,{'s':'เสียงสตาร์ท','p':'เสียงดับเครื่อง','h':'แตรลม'}[w]+NM[k]))
    json.dump({'meta':META,'cred':CRED,'rpm':RPM},open(os.path.join(OUT,'meta.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1); print('รวม',len(META),'ไฟล์',sum(m['bytes'] for m in META.values()),'ไบต์'); print(json.dumps(RPM))
