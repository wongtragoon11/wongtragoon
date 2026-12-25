# แต่งเสียงแบบงานผสมเสียงกลองทั่วไป: ตัดย่านอู้ เติมย่านหัวไม้ให้ลำโพงโทรศัพท์ได้ยิน วางซ้ายขวาตามที่นั่งจริง
import sys; sys.path.insert(0,'/home/claude/work')
import os, json, numpy as np, soundfile as sf, pos, kits; from scipy.signal import lfilter
SR=44100; W='/home/claude/work/'; I=json.load(open(W+'raw.json')); os.makedirs(W+'fin',exist_ok=True)
def bq(t,f,g,q):
    A=10**(g/40); w=2*np.pi*f/SR; c=np.cos(w); a=np.sin(w)/(2*q); s=2*np.sqrt(A)*a
    if t=='p': b=[1+a*A,-2*c,1-a*A]; d=[1+a/A,-2*c,1-a/A]
    elif t=='h': b=[A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)]; d=[(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s]
    elif t=='l': b=[A*((A+1)-(A-1)*c+s),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-s)]; d=[(A+1)+(A-1)*c+s,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-s]
    else: b=[(1+c)/2,-(1+c),(1+c)/2]; d=[1+a,-2*c,1-a]
    return np.array(b)/d[0],np.array(d)/d[0]
def eq(y,L):
    for t,f,g,q in L: b,a=bq(t,f,g,q); y=lfilter(b,a,y,axis=0)
    return y
CY=[('c',190,0,.71)]
E={'y':{'kick':[('p',380,-6,1.),('p',3600,10,.7),('h',8000,3,.7)],'snare':[('p',210,2,1.),('p',700,-3,1.),('h',4800,5,.7)],'snare2':[('p',700,-3,1.),('h',4800,5,.7)],'side':[('h',3500,3,.7)],'tom':[('p',450,-5,1.),('p',4000,9,.7),('h',8000,2,.7)],'cy':CY},
 'b':{'kick':[('p',330,-3,1.),('p',3200,10,.6)],'snare':[('p',480,-2,1.),('h',4200,6,.7)],'rim':[('h',4200,4,.7)],'side':[('h',3500,2,.7)],'tom':[('p',400,-4,1.),('p',3500,12,.6)],'cy':[('c',240,0,.71),('p',420,-4,1.)]},
 'v':{'kick':[('p',350,-3,1.),('p',2800,9,.6)],'snare':[('h',4200,6,.7)],'rim':[('h',4200,4,.7)],'flam':[('h',4200,6,.7)],'roll':[('h',4200,5,.7)],'side':[],'tom':[('p',3500,10,.6)],'cy':[('c',170,0,.71)]}}
def bal(y,want):
    w=y[:int(.3*SR)]; L,R=np.sqrt((w**2).mean(0))+1e-9; d=want-20*np.log10(R/L)
    if d>0: y=y*[10**(-d/20),1]
    else: y=y*[1,10**(d/20)]
    return y

def go():
    T={(k,r[0]):r for k,L in (('y',kits.Y),('b',kits.B),('v',kits.V),('n',kits.N),('p',kits.P)) for r in L}; R={}
    for n in I:
        k,c=n.split('_',1); c0=c.split('.')[0]; row=T[(k,c0)]; y,_=sf.read(W+'raw/'+n+'.wav',dtype='float64',always_2d=True)
        if k in E:
            fam=c0 if c0 in E[k] else 'tom' if c0.startswith('tom') else 'cy' if row[3]=='ฉาบ' or c0 in ('hhped','hhspl') else None
            y=eq(y,E[k].get(fam,[]))
        if k in ('y','b','v','p'): y=bal(y,pos.at(k,c0)[0])
        if row[3] in ('เท้า','กลอง','ฉาบ') and c0!='flam' or c0=='tamb': # หัวเสียงต้องมาทันทีที่ตี ไม่เกิน 2 มิลลิวินาที
            a=np.abs(y).max(1); o=int(np.argmax(a>.3*a.max()))
            if o>int(.003*SR): y=y[o-int(.002*SR):]
        pk=np.abs(y).max(); y=y/pk*.94; y[:30]*=np.linspace(0,1,30)[:,None]
        sf.write(W+'fin/'+n+'.wav',y.astype('f4'),SR); m=y.mean(1); F=np.abs(np.fft.rfft(m[:int(.25*SR)],65536))**2; f=np.fft.rfftfreq(65536,1/SR); b=lambda a,z:10*np.log10(F[(f>=a)&(f<z)].sum()/F.sum()+1e-9)
        a=np.abs(y).max(1); on=int(np.argmax(a>.3*a.max())); L,Rr=np.sqrt((y[:int(.3*SR)]**2).mean(0))
        R[n]=dict(k=k,c=c0,th=row[1],gr=row[3],pos=pos.at(k,c0)[1],lvl=row[5],sec=round(len(y)/SR,2),on=round(on/SR*1000,1),lr=round(20*np.log10(Rr/L),1),b=[round(b(*q),1) for q in ((20,150),(150,600),(600,2500),(2500,8000),(8000,20000))],src=I[n]['src'],mics=I[n]['mics'])
    # เคาะไม้
    y,q=sf.read(W+'fs/110549.ogg',dtype='float64',always_2d=True); import librosa; y=librosa.resample(y.T,orig_sr=q,target_sr=SR).T if q!=SR else y; a=np.abs(y).max(1); o=max(0,int(np.argmax(a>.06*a.max()))-44); y=y[o:o+int(.35*SR)]; y=np.repeat(y[:,:1],2,1) if y.shape[1]==1 else y; f=int(.08*SR); y[-f:]*=np.linspace(1,0,f)[:,None]; y=y/np.abs(y).max()*.94; sf.write(W+'fin/p_stk.wav',y.astype('f4'),SR)
    R['p_stk']=dict(k='p',c='stk',th='เคาะไม้กลองให้สัญญาณ',gr='เสริม',pos='ในมือ',lvl=.5,sec=round(len(y)/SR,2),on=1.0,lr=0,b=[],src=['110549 Noisehag CC0'],mics=1)
    json.dump(R,open(W+'fin.json','w'),ensure_ascii=False,indent=0); return R
if __name__=='__main__':
    R=go()
    for n,i in R.items():
        if '.2' not in n: print('%-11s %5.2fs เริ่ม%5.1fms ซ้ายขวา%+6.1f'%(n,i['sec'],i['on'],i['lr']),i['b'])
