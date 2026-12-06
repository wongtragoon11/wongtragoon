import subprocess,numpy as np
SR=44100
def dec(p,fmt=None):
    cmd=['ffmpeg','-v','error']+(['-f',fmt] if fmt else [])+['-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,dtype=np.float32).copy()
def env5(x):
    w=int(SR*0.005); n=len(x)//w
    return np.sqrt(np.mean(x[:n*w].reshape(n,w)**2,axis=1)) if n>0 else np.zeros(1)
def trim(x,on_thr=0.08,end_thr=0.03,pre_ms=8,post_ms=40,cap=0.62,fi_ms=4,fo_ms=45):
    e=env5(x); mx=e.max()
    if mx<=0: return x
    on=int(np.argmax(e>mx*on_thr)); last=len(e)-1-int(np.argmax(e[::-1]>mx*end_thr))
    a=max(0,on*5-pre_ms); b=min(len(x)/SR*1000,(last+1)*5+post_ms)
    y=x[int(a*SR/1000):int(b*SR/1000)].copy()
    if len(y)>int(cap*SR): y=y[:int(cap*SR)]
    fi=int(fi_ms*SR/1000); fo=min(len(y)//2,int(fo_ms*SR/1000))
    y[:fi]*=np.linspace(0,1,fi); y[-fo:]*=np.linspace(1,0,fo)
    return y
def loud(x,win_ms=50):
    w=int(SR*win_ms/1000)
    if len(x)<w: return float(np.sqrt(np.mean(x**2))) if len(x) else 0.0
    c=np.cumsum(np.concatenate([[0],x.astype(np.float64)**2])); m=(c[w:]-c[:-w])/w
    return float(np.sqrt(m.max()))
def metrics(y):
    e=env5(y); L=len(y)/SR*1000; pk=float(np.abs(y).max()); tpk=int(np.argmax(e))*5
    en=np.cumsum(y.astype(np.float64)**2); tot=en[-1] if len(en) else 1
    f170=float(en[min(len(en)-1,int(.170*SR))]/tot) if tot>0 else 0
    X=np.abs(np.fft.rfft(y*np.hanning(len(y)))); f=np.fft.rfftfreq(len(y),1/SR); cen=float((X*f).sum()/max(X.sum(),1e-9))
    hi=e>e.max()*0.3; b=0; gap=999
    for v in hi:
        if v:
            if gap>=12: b+=1
            gap=0
        else: gap+=1
    return dict(L=int(L),pk=round(pk,3),tpk=tpk,f170=round(f170,2),cen=int(cen),loud=round(20*np.log10(max(loud(y),1e-9)),1),b=b)
