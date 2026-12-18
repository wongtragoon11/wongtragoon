# ให้โมเดลฟังเสียง PANNs Cnn14 ฟังทีละช่วง 2 วินาที เลื่อนทีละ 1 วินาที และฟังทั้งไฟล์ บอกคะแนนของป้ายที่เกี่ยวกับรถไฟ ประตู และเสียงรบกวน
import sys,os,json,subprocess,numpy as np,torch
torch.set_num_threads(2)
_ld=torch.load
torch.load=lambda *a,**k:_ld(*a,**dict(k,weights_only=False))  # ไฟล์โมเดลรุ่นเก่า ตรวจ md5 กับผู้เผยแพร่แล้ว
from panns_inference import AudioTagging, labels
CK=sys.argv[1]; at=AudioTagging(checkpoint_path=CK,device='cpu'); SR=32000
WANT=['Train','Rail transport','Railroad car, train wagon','Subway, metro, underground','Train wheels squealing','Clickety-clack','Train whistle','Train horn','Steam whistle','Steam','Engine','Vehicle','Car','Bus','Truck','Aircraft','Hiss','Squeal','Air brake','Door','Sliding door','Slam','Thunk','Beep, bleep','Ding','Coin (dropping)','Cash register','Mechanisms','Ratchet, pawl','Speech','Music','Wind','Static','White noise','Noise','Rain','Thunder','Whoosh, swoosh, swish','Clang','Crack','Typewriter','Keys jangling','Wood']
IX={l:i for i,l in enumerate(labels)}; WI=[IX[w] for w in WANT if w in IX]
def run(x):
    if x.size<SR: x=np.pad(x,(0,SR-x.size))
    with torch.no_grad(): cw,_=at.inference(x[None,:].astype(np.float32))
    return cw[0]
for p in sys.argv[2:]:
    d=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    x=np.frombuffer(d,dtype=np.float32).copy(); pk=float(np.abs(x).max()) or 1.0; x=x/max(1.0,pk)
    o=run(x); top=np.argsort(-o)[:8]
    print('\n== %s (%.2f s)'%(os.path.basename(p),x.size/SR)); print('  ทั้งไฟล์:',' | '.join('%s %.2f'%(labels[k],o[k]) for k in top))
    if x.size>2.5*SR:
        t=0
        while t+2*SR<=x.size+SR//2:
            s=run(x[t:t+2*SR]); tp=np.argsort(-s)[:4]
            print('  วินาที %2d-%2d:'%(t//SR,t//SR+2),' | '.join('%s %.2f'%(labels[k],s[k]) for k in tp),'  [sub %.2f horn %.2f whis %.2f steam %.2f click %.2f squeal %.2f]'%(s[IX['Subway, metro, underground']],s[IX['Train horn']],s[IX['Train whistle']],s[IX['Steam']],s[IX['Clickety-clack']],s[IX['Train wheels squealing']]))
            t+=SR
