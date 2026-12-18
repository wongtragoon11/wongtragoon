import sys,subprocess,numpy as np
from scipy.signal import butter,sosfilt,find_peaks
SR=44100
def dec(p):
    d=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(d,dtype=np.float32).astype(np.float64)
sos=butter(4,[300,5000],btype='band',fs=SR,output='sos')
for p in sys.argv[1:]:
    x=dec(p); y=sosfilt(sos,x); w=int(.004*SR); n=len(y)//w
    e=np.sqrt(np.mean(y[:n*w].reshape(n,w)**2,axis=1))+1e-9
    # transient = envelope over slow median
    k=int(.25/.004); med=np.array([np.median(e[max(0,i-k):i+k]) for i in range(n)])
    r=20*np.log10(e/med)
    pk,pr=find_peaks(r,height=7,distance=int(.05/.004))
    t=pk*.004
    ioi=np.diff(t)
    print('%s dur %.1f peaks %d'%(p.split('/')[-1],len(x)/SR,len(pk)))
    if len(pk)>2:
        print('  times:',' '.join('%.2f'%v for v in t[:60]))
        print('  crest dB: med %.1f max %.1f  ioi med %.2f'%(np.median(pr['peak_heights']),pr['peak_heights'].max(),np.median(ioi)))
