# รอบ 260: ให้โมเดลฟังเสียง PANNs Cnn14 (md5 541141fa2ee191a88f24a3219fff024e ตรงกับผู้เผยแพร่ zenodo 3987831) ฟังทั้งไฟล์ บอกป้ายที่สนใจของเสียงคน หัวเราะ หาว ไอ จาม ถอนหายใจ ปรบมือ คัดลอกวิธีจาก build238/listen.py
# ใช้: python3 listen260.py ไฟล์โมเดล รายการ(ช่อง เลขเสียง) โฟลเดอร์ไฟล์
import sys,os,subprocess,numpy as np,torch
torch.set_num_threads(2)
_ld=torch.load
torch.load=lambda *a,**k:_ld(*a,**dict(k,weights_only=False))
from panns_inference import AudioTagging, labels
at=AudioTagging(checkpoint_path=sys.argv[1],device='cpu'); SR=32000
IX={l:i for i,l in enumerate(labels)}
KEY=['Laughter','Giggle','Chuckle, chortle','Belly laugh','Snicker','Baby laughter','Male speech, man speaking','Female speech, woman speaking','Child speech, kid speaking','Breathing','Sigh','Gasp','Yawn','Cough','Sneeze','Throat clearing','Clapping','Applause','Finger snapping','Whistling','Music','Speech']
KI=[(k,IX[k]) for k in KEY if k in IX]
def run(x):
    if x.size<SR: x=np.pad(x,(0,SR-x.size))
    with torch.no_grad(): cw,_=at.inference(x[None,:].astype(np.float32))
    return cw[0]
for line in open(sys.argv[2]):
    slot,p=line.split(); f=os.path.join(sys.argv[3],p.replace('/','_')+'.wav')
    d=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    x=np.frombuffer(d,dtype=np.float32).copy(); pk=float(np.abs(x).max()) or 1.0; x=x/max(1.0,pk)
    o=run(x); top=np.argsort(-o)[:6]
    print('%-8s %-12s ทั้งไฟล์: %s'%(slot,p,' | '.join('%s %.2f'%(labels[k],o[k]) for k in top)))
    print('   ป้ายที่สนใจ: '+' '.join('%s=%.2f'%(k.split(',')[0][:10],o[i]) for k,i in KI if o[i]>=0.05))
