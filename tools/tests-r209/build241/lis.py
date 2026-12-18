# ฟังด้วยโมเดล PANNs Cnn14: ทั้งไฟล์ และทีละช่วง 2 วินาที เลื่อนทีละ 1 วินาที เก็บผลลง json
import sys,os,json,subprocess,numpy as np,torch
torch.set_num_threads(2)
_ld=torch.load
torch.load=lambda *a,**k:_ld(*a,**dict(k,weights_only=False))
from panns_inference import AudioTagging, labels
at=AudioTagging(checkpoint_path=sys.argv[1],device='cpu'); SR=32000
def run(x):
    if x.size<SR: x=np.pad(x,(0,SR-x.size))
    with torch.no_grad(): cw,_=at.inference(x[None,:].astype(np.float32))
    return cw[0]
OUT=sys.argv[2]; R=json.load(open(OUT)) if os.path.exists(OUT) else {}
for p in sys.argv[3:]:
    k=os.path.basename(p)
    if k in R: continue
    d=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    x=np.frombuffer(d,dtype=np.float32).copy(); pk=float(np.abs(x).max()) or 1.0; x=x/max(1.0,pk)
    o=run(x); top=np.argsort(-o)[:6]; e={'dur':x.size/SR,'all':[[labels[i],round(float(o[i]),2)] for i in top],'win':[]}
    t=0
    while x.size>2.5*SR and t+2*SR<=x.size+SR//2:
        s=run(x[t:t+2*SR]); tp=np.argsort(-s)[:4]; e['win'].append([t//SR,[[labels[i],round(float(s[i]),2)] for i in tp]]); t+=SR
    R[k]=e; json.dump(R,open(OUT,'w'),ensure_ascii=False)
print('LISDONE',len(R))
