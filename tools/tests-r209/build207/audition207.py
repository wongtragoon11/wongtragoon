# ไฟล์ฟังตัวอย่างรอบ 207 สำหรับผู้บงการ (ใช้: python3 audition207.py ไฟล์เกม ไฟล์ออก.mp3): ใช้ไฟล์เสียงจริงที่ฝังอยู่ในไฟล์เกมรอบ 207 (ถอดจาก sfxpack) ไม่แต่งเสียง ไม่ดัดความเร็ว
import sys,os,json,re,base64,subprocess,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from au import SR,dec,loud
import numpy as np
html=open(sys.argv[1],encoding='utf8').read()
i=html.find('<script type="application/json" id="sfxpack">'); j=html.find('</script>',i)
pack=json.loads(html[i+len('<script type="application/json" id="sfxpack">'):j])
OUTD=os.path.dirname(os.path.abspath(sys.argv[2])); T=os.path.join(OUTD,'tmp'); os.makedirs(T,exist_ok=True)
def get(n):
    p=os.path.join(T,n+'.mp3'); open(p,'wb').write(base64.b64decode(pack[n]['b'])); return dec(p)
random.seed(207)
def steps(setn,cnt,g,n=10,iv=.42):
    L=[get('r_%s_%d'%(setn,k+1)) for k in range(cnt)]; out=np.zeros(int((n*iv+.6)*SR),dtype=np.float32); last=-1
    for s in range(n):
        k=random.randrange(cnt)
        if cnt>1 and k==last: k=(k+1)%cnt   # เหมือนในเกม: ไม่เล่นไฟล์เดิมซ้ำสองก้าวติดกัน
        last=k; a=int(s*iv*SR); y=L[k]*g*.85*.92; out[a:a+len(y)]+=y[:len(out)-a]
    return out
gap=lambda t:np.zeros(int(t*SR),dtype=np.float32)
SEC=[('ถนนคอนกรีต',steps('mwconc',8,.58)),('ทางเท้าปูแผ่นหิน',steps('mwstone',3,.58)),('ลานปูกระเบื้อง',steps('mwtile',8,.58)),('สนามหญ้า',steps('mwgrass',8,.6)),('ทางกรวด ก้าวเดี่ยว',steps('mwgravel',8,.56))]
car1=get('r_mwcar_1')*.6*.95; car2=get('r_mwcar_4')*.6*.95
SEC.append(('รถผ่าน คันที่ 1',car1)); SEC.append(('รถผ่าน คันที่ 2',car2))
road=get('r_mwroad_1'); SEC.append(('ลูปเสียงจราจรไกลๆ 8 วินาที',road[:8*SR]*.3*.95))
amb=get('r_mwamb_1'); n8=min(len(amb),8*SR)
SEC.append(('บรรยากาศ ความดังเดิมของรอบ 206',amb[:n8]*.0944*.95)); SEC.append(('บรรยากาศ ความดังใหม่ของรอบ 207',amb[:n8]*.2985*.95))
# ฉากรวม: ยืนริมถนนใหญ่ บรรยากาศ ลูปจราจร รถผ่านหนึ่งคัน แล้วเดินบนทางเท้า 10 ก้าว
n=int(12*SR); mix=np.zeros(n,dtype=np.float32)
def loop(x,n): 
    r=np.tile(x,int(np.ceil(n/len(x)))); return r[:n]
mix+=loop(amb,n)*.2985*.95; mix+=loop(road,n)*.3*.95
a=int(1.0*SR); mix[a:a+len(car1)]+=car1[:n-a]
st=steps('mwstone',3,.58); a=int(6.5*SR); mix[a:a+len(st)]+=st[:n-a]
SEC.append(('ฉากรวม ยืนริมถนนใหญ่',mix))
out=[]; t=0; idx=[]
for nm,y in SEC:
    idx.append((round(t,1),nm,round(len(y)/SR,1),round(20*np.log10(max(loud(y),1e-9)),1))); out.append(y); out.append(gap(1.5)); t+=len(y)/SR+1.5
y=np.concatenate(out)*2.4; pk=float(np.abs(y).max())  # ขยายทั้งไฟล์เท่ากัน 2.4 เท่า (สัดส่วนความดังระหว่างเสียงคงเดิม) ให้ฟังสบายบนโทรศัพท์
print('ยอดสูงสุด',round(pk,3)); 
for r in idx: print(r)
raw=np.clip(y,-1,1).astype('<f4').tobytes()
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','128k',sys.argv[2]],input=raw,check=True)
json.dump([[a,b,c,float(d)] for a,b,c,d in idx],open(os.path.join(OUTD,'index.json'),'w'),ensure_ascii=False)
