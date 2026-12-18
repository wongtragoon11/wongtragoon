import sys,subprocess,json,numpy as np
SR=44100
def dec(p):
    d=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(d,dtype=np.float32).astype(np.float64)
def probe(p):
    j=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-of','json',p],capture_output=True).stdout)['streams'][0]
    return j.get('sample_rate'),j.get('channels'),j.get('bit_rate')
def rms(x): return float(np.sqrt(np.mean(x**2))+1e-12)
for p in sys.argv[1:]:
    x=dec(p); n=len(x); pk=float(np.abs(x).max())
    over=float(np.mean(np.abs(x)>1.0))*100
    # flat-top runs: consecutive samples within 0.2% of each other and above 0.9*pk
    a=np.abs(x); hi=a>0.9*pk; d=np.abs(np.diff(a))<0.002*pk; run=0;mx=0;cnt=0
    for i in range(n-1):
        if hi[i] and hi[i+1] and d[i]:
            run+=1
            if run==2: cnt+=1
            mx=max(mx,run)
        else: run=0
    w=int(.02*SR); m=n//w; r=20*np.log10(np.sqrt(np.mean(x[:m*w].reshape(m,w)**2,axis=1))+1e-12)
    X=np.abs(np.fft.rfft(x*np.hanning(n)))**2; f=np.fft.rfftfreq(n,1/SR); c=np.cumsum(X)/X.sum()
    f95=float(f[np.searchsorted(c,.95)]); f99=float(f[np.searchsorted(c,.99)]); hf=float(X[f>8000].sum()/X.sum())*100
    e0=20*np.log10(rms(x[:int(.005*SR)])/rms(x)); e1=20*np.log10(rms(x[-int(.005*SR):])/rms(x))
    sr,ch,br=probe(p)
    print('%-18s d=%5.2f sr=%s ch=%s pk=%.2f over1=%.2f%% flatRuns=%d maxRun=%d floor=%.0fdB p50=%.0fdB p95=%.0fdB f95=%dHz f99=%dHz >8k=%.1f%% startEdge=%+.0fdB endEdge=%+.0fdB dc=%.4f'%(p.rsplit('/',1)[-1],n/SR,sr,ch,pk,over,cnt,mx,np.percentile(r,5),np.percentile(r,50),np.percentile(r,95),f95,f99,hf,e0,e1,float(x.mean())))
