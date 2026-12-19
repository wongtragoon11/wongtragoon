import os,sys,json,subprocess,numpy as np,torch
import functools
torch.load=functools.partial(torch.load,weights_only=False)  # md5 541141fa... ตรงกับ zenodo 3987831
from panns_inference import AudioTagging, labels
d=sys.argv[1]; meta=json.load(open(sys.argv[2]))
at=AudioTagging(checkpoint_path=os.path.expanduser('~/panns_data/Cnn14_mAP=0.431.pth'),device='cpu')
def load(fn,sr):
    p=subprocess.run(['ffmpeg','-v','quiet','-i',fn,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True)
    return np.frombuffer(p.stdout,dtype=np.float32)
def db(x): return 20*np.log10(max(float(x),1e-9))
files={}
for f in os.listdir(d):
    i=f.split('.')[0]; p=os.path.join(d,f)
    if os.path.getsize(p)>0 and (i not in files or os.path.getsize(p)>os.path.getsize(files[i])): files[i]=p
res={}
only=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None
for i,p in files.items():
    if only and i not in only: continue
    pr=subprocess.run(['ffprobe','-v','quiet','-show_entries','stream=sample_rate,channels','-of','csv=p=0',p],capture_output=True,text=True).stdout.strip()
    x=load(p,44100)
    if len(x)<2048: res[i]={'err':'short'};continue
    w=2205; n=len(x)//w; fr=np.sqrt(np.mean(x[:n*w].reshape(n,w)**2,axis=1)); fdb=20*np.log10(fr+1e-9)
    act=fr[fdb>-50]; floor=np.percentile(fdb,10); actdb=db(np.sqrt(np.mean(act**2))) if len(act) else -120
    # onsets
    cnt,last=0,-99
    for k in range(1,len(fdb)-1):
        if fdb[k]>=fdb[k-1] and fdb[k]>fdb[k+1] and fdb[k]>-40 and fdb[k]-fdb[max(0,k-6):k].min()>=8 and k-last>=2: cnt+=1;last=k
    # bandwidth: 99% energy freq on loudest frames
    S=np.abs(np.fft.rfft(x[:len(x)//4096*4096].reshape(-1,4096)*np.hanning(4096),axis=1))**2
    e=S.sum(1); top=S[e>=np.percentile(e,70)].sum(0); c=np.cumsum(top)/top.sum(); bw=np.fft.rfftfreq(4096,1/44100)[np.searchsorted(c,0.99)]
    y=load(p,32000); y=np.pad(y,(0,max(0,32000-len(y))))[None,:]
    with torch.no_grad(): cl,_=at.inference(y)
    o=np.argsort(cl[0])[::-1][:3]
    res[i]=dict(fmt=pr,dur=round(len(x)/44100,2),peak=round(db(np.abs(x).max()),1),clip=int((np.abs(x)>=0.999).sum()),lvl=round(actdb,1),snr=round(actdb-floor,1),bw=round(bw/1000,1),ons=cnt,top=[(labels[k],round(float(cl[0][k]),2)) for k in o])
json.dump(res,open(sys.argv[3],'w'),ensure_ascii=False)
for i in sorted(res,key=lambda k:(meta.get(k,{}).get('slot',''),k)):
    r=res[i]; m=meta.get(i,{})
    if 'err' in r: print(i,'ERR',r['err']);continue
    print(m.get('slot'),i,r['fmt'],r['dur'],'pk',r['peak'],'clip',r['clip'],'snr',r['snr'],'bw',r['bw'],'on',r['ons'],'|',', '.join('%s %.2f'%(a[:22],b) for a,b in r['top']))
