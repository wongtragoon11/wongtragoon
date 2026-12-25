# คัดคนที่ผ่านการฟัง แล้วเลือกให้หลากหลาย ไม่ซ้ำเสียงกัน: python s/pick.py ออก.json หัวข้อ,หัวข้อ ผลฟัง.jsonl...
import sys,json,re,os; import numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from base import W; from roles import R,R2,desc
RO={k:(t,l,c,D) for k,t,l,c,D in R}; KID={'girl','boy','tot'}; F={'sev_f','bar_f','off_f','stu_f','mkt_f','juris','aunt','gran','station','nurse','mom'}
N={'sev_f':10,'sev_m':8,'girl':9,'boy':7,'tot':8,'bar_f':7,'bar_m':8,'off_m':7}
# ช่วงเสียงที่ต้องเป็นตามเพศและวัย (เฮิรตซ์ ค่ากลาง)
FR={'girl':(250,520),'boy':(235,520),'tot':(260,560)}
def fr(k): return FR.get(k) or ((165,340) if k in F else (75,215))
VAR=[('๑๒๐','ร้อยยี่สิบ'),('หนึ่งร้อย','ร้อย'),('วัย','ไว'),('โอ้โห','โห'),('แน่ะ','แน่'),('ตามมา','ตามา'),('สดๆ','สดสด'),('ใหม่ๆ','ใหม่ใหม่'),('เบาๆ','เบาเบา'),('เข้มๆ','เข้มเข้ม'),('บัก','บั๊ก'),('แปบ','แป๊บ')]
def _n(s):
    s=re.sub(r"[\s\.\,\!\?\"\'\-–…]",'',s.replace('ํา','ำ')).lower()
    for a,b in VAR: s=s.replace(a,b)
    return s
def _lev(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        c=[i]
        for j,y in enumerate(b,1): c.append(min(p[j]+1,c[-1]+1,p[j-1]+(x!=y)))
        p=c
    return p[-1]
def recer(r): T=_n(RO[r['role']][1]); r['cer']=[round(min(o,_lev(T,_n(h))/len(T)),3) for o,h in zip(r['cer'],r['asr'])]; return r
import soundfile as sf
def edge(k):
    y,sr=sf.read(W+'/w1/%s.wav'%k); w=int(sr*.01); n=len(y)//w; e=np.sqrt((y[:n*w].reshape(n,w)**2).mean(1))+1e-9; d=20*np.log10(e/np.percentile(e,97)); on=d>-32; m=[]; i=0
    while i<n:
        if on[i]:
            j=i
            while j<n and on[j]: j+=1
            if m and i-m[-1][1]<9: m[-1][1]=j
            else: m.append([i,j])
            i=j
        else: i+=1
    o=[]
    if d[0:2].max()>-12: o.append('เริ่มห้วน')
    if d[-2:].max()>-12: o.append('จบห้วน')
    if len(m)>1 and m[-1][1]-m[-1][0]<24 and d[m[-1][0]:m[-1][1]].max()>-26: o.append('เสียงเกินท้าย')
    if len(m)>1 and m[0][1]-m[0][0]<18 and d[m[0][0]:m[0][1]].max()>-26: o.append('เสียงเกินหัว')
    return o
def pitch(k,f):
    if k in KID: return 'เสียงแหลมเล็ก' if f>=330 else 'เสียงเล็ก' if f>=275 else 'เสียงโตหน่อย'
    if k in F: return 'เสียงสูง' if f>=250 else 'เสียงกลาง' if f>=205 else 'เสียงทุ้ม'
    return 'เสียงสูง' if f>=165 else 'เสียงกลาง' if f>=125 else 'เสียงทุ้ม'
def lab(k,r):
    t,p=desc(r['k'])[1],pitch(k,r['f0'])
    if p=='เสียงทุ้ม': t=' '.join(w for w in t.split(' ') if w not in ('ใส','สดใส','วัยรุ่น','หวานใส')) or 'เรียบๆ'
    return t+' '+p
def why(r):
    k=r['role']; a,b=fr(k); o=[]
    if min(r['cer'])>.05 or max(r['cer'])>.17: o.append('พูดไม่ชัดหรือไม่ครบ')
    if not a<=r['f0']<=b: o.append('เสียงไม่ตรงเพศวัย %d'%r['f0'])
    if k in KID and r['child']<.02 and r['f0']<300: o.append('ฟังไม่เป็นเด็ก')
    if k in F and k not in KID and r['male']>max(.12,r['fem']): o.append('ฟังเป็นผู้ชาย')
    if k not in F and k not in KID and r['fem']>max(.12,r['male']): o.append('ฟังเป็นผู้หญิง')
    if r['bak']<2.9: o.append('มีเสียงซ่า'); 
    if r['ovr']<2.35: o.append('คุณภาพต่ำ')
    if r['gap']>(1.3 if k in ('uncle','gran','gramp') else .95): o.append('เงียบกลางประโยค')
    if r['clip']>.05: o.append('เสียงแตก')
    if not 1.8<=r['sec']<=10: o.append('สั้นหรือยาวไป')
    return o+r.get('edge',[])
def score(r): return r['ovr']+.18*r['bak']+.16*(r['utmos'] or 2.2)-5*max(r['cer'])-.5*max(0,r['gap']-.5)+(.006*(min(r['f0'],290)-200) if r['role'] in ('sev_f','bar_f','stu_f','nurse') else 0)+(1.1*min(r['child'],.6)+.002*min(r['f0'],360) if r['role'] in KID else 0)
if __name__=='__main__':
    X=[json.loads(l) for f in sys.argv[3:] for l in open(f,encoding='utf-8')]; S=[]; used=[]; T=set(sys.argv[2].split(','))
    X=[recer(r) for r in X if r['role'] in T]
    for r in X: r['edge']=edge(r['k'])
    for k in sys.argv[2].split(','):
        A=[r for r in X if r['role']==k]; G=[r for r in A if not why(r)]; rej={}
        for r in A:
            for w in why(r): rej[w.split(' ')[0]]=rej.get(w.split(' ')[0],0)+1
        G.sort(key=lambda r:-score(r)); ch=[]; cnt={}
        for lim,per in ((.52,1),(.7,1),(.62,2),(.72,3)):
            for r in G:
                if len(ch)>=N.get(k,6): break
                d=r['k'][:-1]; e=np.array(r['spk'])
                if r in ch or cnt.get(d,0)>=per: continue
                if any(float(e@np.array(o['spk']))>lim for o in ch) or any(float(e@np.array(o['spk']))>.72 for o in used): continue
                ch.append(r); cnt[d]=cnt.get(d,0)+1
        ch.sort(key=lambda r:(int(re.search(r'_(\d+)[a-h]$',r['k']).group(1)),-score(r))); used+=ch; L=[]; seen={}
        for r in ch:
            t=lab(k,r); seen[t]=seen.get(t,0)+1; L.append(dict(k=r['k'],wav=W+'/w1/%s.wav'%r['k'],label=t+(' แบบ %d'%seen[t] if seen[t]>1 else ''),f0=r['f0']))
        S.append(dict(id=k,title=RO[k][0],line=RO[k][1],opts=L)); mx=max([float(np.array(a['spk'])@np.array(b['spk'])) for i,a in enumerate(ch) for b in ch[:i]] or [0]); print(k,'ฟัง',len(A),'ผ่าน',len(G),'เลือก',len(L),'เหมือนกันสุด %.2f'%mx,'ตัดเพราะ',rej); [print('   ',o['k'],o['f0'],o['label']) for o in L]
    json.dump(S,open(sys.argv[1],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
