# ฟังทุกไฟล์ทีละคน: พูดครบคำไหม เพศวัยตรงไหม เสียงเป็นธรรมชาติไหม แตก ซ่า เบา เงียบคาไหม และลายเสียงของแต่ละคน
import sys,os,json,re,glob,time,warnings,logging; warnings.filterwarnings('ignore'); logging.disable(logging.WARNING)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import W; sys.path.append(W+'/m/ear')
import numpy as np, soundfile as sf, torch, parselmouth, onnxruntime as ort, librosa
from scipy.signal import resample_poly
torch.set_num_threads(2); torch.set_grad_enabled(False)
from roles import R
import thaiear as _z  # ตัวถอดเสียงไทยสองตัว
LINE={k:l for k,t,l,c,D in R}
E=W+'/m/ear/'
def norm(s): return re.sub(r'[\s\.\,\!\?\"\'\-–…]','',s.replace('ํา','ำ')).lower()
def exp(s): # ๆ อ่านซ้ำคำหน้า
    return re.sub(r'(\S+?)\s*ๆ',lambda m:m.group(1)+'ๆ',s)
def lev(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        c=[i]
        for j,y in enumerate(b,1): c.append(min(p[j]+1,c[-1]+1,p[j-1]+(x!=y)))
        p=c
    return p[-1]
_so=sys.stdout; sys.stdout=open(os.devnull,'w')
_ld=torch.load; torch.load=lambda *a,**k:_ld(*a,**dict(k,weights_only=False))
from panns_inference import AudioTagging, labels
AT=AudioTagging(checkpoint_path=E+'Cnn14.pth',device='cpu'); torch.load=_ld
sys.stdout=_so
LI={n:list(labels).index(n) for n in ('Speech','Child speech, kid speaking','Female speech, woman speaking','Male speech, man speaking','Music','Babbling','Baby cry, infant cry')}
UT=None
if not os.environ.get('NOUT'):
    from speechmos.utmos22.strong.model import UTMOS22Strong
    UT=UTMOS22Strong(); UT.load_state_dict(_ld(E+'utmos.pt',map_location='cpu',weights_only=True)); UT.eval()
DN=ort.InferenceSession(E+'dnsmos.onnx',providers=['CPUExecutionProvider'])
SP=ort.InferenceSession(E+'spk.onnx',providers=['CPUExecutionProvider'])
import torchaudio.compliance.kaldi as K
def spk(y16):
    f=K.fbank(torch.from_numpy(y16*32768)[None],num_mel_bins=80,frame_length=25,frame_shift=10,sample_frequency=16000,window_type='hamming').numpy(); f=f-f.mean(0); e=SP.run(None,{SP.get_inputs()[0].name:f[None].astype('float32')})[0][0]; return e/np.linalg.norm(e)
def dns(y16):
    n=int(9.01*16000); y=y16
    while len(y)<n: y=np.concatenate([y,y16])
    o=DN.run(None,{'input_1':y[:n][None].astype('float32')})[0][0]; s,b,v=o
    return (float(np.poly1d([-0.08397278,1.22083953,0.0052439])(s)),float(np.poly1d([-0.13166888,1.60915514,-0.39604546])(b)),float(np.poly1d([-0.06766283,1.11546468,0.04602535])(v)))
def one(f):
    y,sr=sf.read(f,dtype='float32'); pk=float(np.abs(y).max()); k=os.path.basename(f)[:-4]; role=k.rsplit('_',1)[0]; role=re.sub(r'(_r\d+)$','',role)
    w=int(sr*.02); e=np.sqrt(np.convolve(y*y,np.ones(w)/w,'same'))+1e-9; th=e.max()*10**(-42/20); a=np.nonzero(e>th)[0]; z=y[max(0,a[0]-int(.02*sr)):a[-1]+int(.05*sr)]; ez=e[a[0]:a[-1]]
    q=ez<=e.max()*10**(-38/20); g=0;c=0
    for v in q[::48]:
        c=c+1 if v else 0; g=max(g,c)
    y16=resample_poly(z,1,3).astype('float32'); p=parselmouth.Sound(z.astype('float64'),sr).to_pitch_ac(time_step=.01,pitch_floor=70,pitch_ceiling=750,very_accurate=False).selected_array['frequency']; v=p[p>0]
    H=[_z.hear(r,z,sr) for r in (_z.Z,_z.Y)]; T=norm(LINE[role]); T2=norm(re.sub(r'(\S*?)([ก-๙]{2,6}?)\s?ๆ',lambda m:m.group(1)+m.group(2)*2,LINE[role]))
    cer=[min(lev(T.replace('ๆ',''),norm(h).replace('ๆ','')),lev(T,norm(h)),lev(T2,norm(h)))/len(T) for h in H]
    y32=librosa.resample(z,orig_sr=sr,target_sr=32000,res_type='polyphase'); y32=y32/np.abs(y32).max()*.9; pr=AT.inference(np.pad(y32,(0,max(0,32000*4-len(y32))))[None])[0][0]
    u=float(UT(torch.from_numpy(z)[None]*(.7/max(pk,1e-6)),sr)[0]) if UT else 0; s,b,o=dns(y16/np.abs(y16).max()*.7)
    F=np.abs(np.fft.rfft(z))**2; fr=np.fft.rfftfreq(len(z),1/sr); hf=float(10*np.log10((F[(fr>8000)&(fr<16000)].sum()+1e-9)/(F[(fr>300)&(fr<4000)].sum()+1e-9)))
    return dict(k=k,role=role,sec=round(len(z)/sr,2),raw=round(len(y)/sr,2),pk=round(pk,3),clip=round(float((np.abs(y)>=.999).mean()*100),3),gap=round(g*48/sr,2),f0=round(float(np.median(v))) if len(v) else 0,f0lo=round(float(np.percentile(v,10))) if len(v) else 0,f0hi=round(float(np.percentile(v,90))) if len(v) else 0,cer=[round(c,3) for c in cer],asr=H,child=round(float(pr[LI['Child speech, kid speaking']]),3),fem=round(float(pr[LI['Female speech, woman speaking']]),3),male=round(float(pr[LI['Male speech, man speaking']]),3),mus=round(float(pr[LI['Music']]),3),utmos=round(u,2),sig=round(s,2),bak=round(b,2),ovr=round(o,2),hf=round(hf,1),spk=[round(float(x),4) for x in spk(y16)])
if __name__=='__main__':
    out=sys.argv[1]; done=set()
    if os.path.exists(out): done={json.loads(l)['k'] for l in open(out,encoding='utf-8')}
    fs=[f for f in sorted(sum([glob.glob(a) for a in sys.argv[2:]],[])) if os.path.basename(f)[:-4] not in done]; t=time.time()
    with open(out,'a',encoding='utf-8') as o:
        for i,f in enumerate(fs):
            try: r=one(f); o.write(json.dumps(r,ensure_ascii=False)+'\n'); o.flush()
            except Exception as e: print('ERR',f,repr(e)[:200],flush=True)
    print('heard',len(fs),'in',round(time.time()-t,1),'s',flush=True)
