# กลองใหญ่ของชุดที่ 2 และ 3: ไมค์ใกล้ตัวเดียวทุ้มล้วนและสั้น ผสมไมค์เหนือหัว ไมค์สแนร์ และไมค์ห้องของการตีครั้งเดียวกัน
import numpy as np, soundfile as sf, json; from build0 import onset, tail
def mk(L):
    o=np.zeros((0,2))
    for f,g in L:
        y,_=sf.read(f,dtype='float64',always_2d=True); y=(np.repeat(y,2,1) if y.shape[1]==1 else y[:,:2])*g; n=max(len(o),len(y)); z=np.zeros((n,2)); z[:len(o)]+=o; z[:len(y)]+=y; o=z
    return o
R='/home/claude/kits/rusty/Samples/kick_24_nodamp/kick/%s/k_nodamp_vl5_rr%d.flac'; V='/home/claude/kits/virt/Samples/%s/kick/%s_kick_snon_vl4_rr1.flac'; I=json.load(open('/home/claude/work/raw.json'))
def put(n,L):
    y=mk(L); y=y[onset(y):]; y=tail(y,1.6); y=y/np.abs(y).max()*.95; sf.write('/home/claude/work/raw/%s.wav'%n,y.astype('f4'),44100); I[n]['mics']=len(L); I[n]['src']=[f.split('/Samples/')[-1] for f,_ in L]; I[n]['sec']=round(len(y)/44100,2)
for rr,n in ((1,'b_kick'),(2,'b_kick.2')): put(n,[(R%('kick',rr),1.),(R%('oh',rr),1.),(R%('sn',rr),.3)])
put('v_kick',[(V%('kickmic','kickmic'),1.),(V%('oh','oh'),2.4),(V%('snaremic','snaremic'),4.),(V%('room','room'),.8),(V%('lofi','lofi'),1.4)])
I.pop('v_kick.2',None); json.dump(I,open('/home/claude/work/raw.json','w'),ensure_ascii=False,indent=0)
