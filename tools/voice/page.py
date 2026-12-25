# สร้างหน้าฟังเลือกจากรายชื่อที่คัดแล้ว: python s/page.py เลขชุด ไฟล์คัด.json โฟลเดอร์ออก
import sys,os,json,html,subprocess,re; import numpy as np, soundfile as sf, pyloudnorm as pyln
def cut(f):
    y,sr=sf.read(f,dtype='float32'); w=int(sr*.02); e=np.sqrt(np.convolve(y*y,np.ones(w)/w,'same'))+1e-9; a=np.nonzero(e>e.max()*10**(-42/20))[0]
    s,t=max(0,a[0]-int(.03*sr)),min(len(y),a[-1]+int(.14*sr)); z=y[s:t].copy(); n=int(.008*sr); z[:n]*=np.linspace(0,1,n); n=min(int(.09*sr),len(z)//4); z[-n:]*=np.linspace(1,0,n)**1.5; return z,sr
def enc(f,out,lufs=-17.5,peak=.93):
    z,sr=cut(f); m=pyln.Meter(sr); x=z if len(z)>.45*sr else np.pad(z,(0,int(.45*sr))); z=z*10**((lufs-m.integrated_loudness(x))/20)
    if np.abs(z).max()>peak: # กดเฉพาะยอดแหลมที่พุ่งเกิน ให้ทุกคนดังเท่ากันโดยไม่แตก
        from scipy.ndimage import maximum_filter1d,uniform_filter1d
        n=int(.004*sr); v=np.minimum(1,peak/np.maximum(maximum_filter1d(np.abs(z),2*n+1),1e-9)); k=np.exp(-1/(.05*sr)); o=np.empty_like(v); c=1.
        for i,q in enumerate(v): c=q if q<c else 1-(1-c)*k if 1-(1-c)*k<q else q; o[i]=c
        z=np.clip(z*uniform_filter1d(o,n),-peak,peak)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','44100','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',out],input=z.astype('<f4').tobytes(),check=True)
    return round(float(m.integrated_loudness(np.pad(z,(0,int(.45*sr))) if len(z)<=.45*sr else z)),1),round(float(np.abs(z).max()),2),round(len(z)/sr,2)
CSS=re.search(r'<style>(.*?)</style>','<style>'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'page.css'),encoding='utf-8').read()+'</style>',re.S).group(1)
JS=r'''{const LS="ipo_choose_snd_b@N@",DOC="choices/b@N@",FS=[...document.querySelectorAll("fieldset[data-k]")],A=new Audio();let tm=0,C={},doc=null,busy=false,again=false;
const $=i=>document.getElementById(i),stop=()=>{clearTimeout(tm);try{A.pause()}catch(e){}},st=t=>{$("save").textContent=t};
/* เริ่มเล่นช้ากว่าการกดครึ่งวินาทีเศษ ไม่ให้เสียงคนทับเสียงของตัวอ่านหน้าจอ */
const play=u=>{stop();A.src=u;try{const p=A.play();A.pause();if(p&&p.catch)p.catch(()=>{})}catch(e){}tm=setTimeout(()=>{try{A.currentTime=0}catch(e){}const p=A.play();if(p&&p.catch)p.catch(()=>st("เล่นเสียงไม่ได้ ลองกดอีกครั้ง"))},650)};
const lab=(f,v)=>{const i=f.querySelector('input[value="'+v+'"]');return i&&i.parentElement?i.parentElement.textContent.trim():"คนที่ "+v};
const sumText=()=>FS.map(f=>f.dataset.t+": "+(C[f.dataset.k]!=null?lab(f,C[f.dataset.k]):"ยังไม่ได้เลือก")).join(" / ");
const render=()=>{let n=0;FS.forEach(f=>{const k=f.dataset.k,v=C[k],s=document.querySelector('.st[data-k="'+k+'"]');if(v!=null)n++;if(s)s.textContent=v!=null?"(เลือกแล้ว "+lab(f,v)+")":"(ยังไม่ได้เลือก)"});$("sum").textContent="เลือกแล้ว "+n+" จาก "+FS.length+" หัวข้อ: "+sumText()};
const apply=()=>FS.forEach(f=>{const v=C[f.dataset.k];f.querySelectorAll("input").forEach(i=>{i.checked=v!=null&&+i.value===v})});
const ok=(k,v)=>typeof v==="number"&&FS.some(f=>f.dataset.k===k&&f.querySelector('input[value="'+v+'"]'));
const dbSave=async()=>{if(!doc)return;if(busy){again=true;return}busy=true;try{await doc.set(Object.assign({},C,{t:Date.now()}));st("บันทึกคำตอบไว้ให้ผมอ่านแล้ว")}catch(e){st("บันทึกให้ผมอ่านไม่สำเร็จ หน้านี้ยังจำไว้ในเครื่องนี้ กดคัดลอกสรุปแล้ววางส่งให้ผมแทนได้")}busy=false;if(again){again=false;dbSave()}};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(C))}catch(e){}dbSave()};
$("stop").addEventListener("click",stop);document.addEventListener("keydown",e=>{if(e.key==="Escape")stop()});
document.querySelectorAll("input[type=radio]").forEach(r=>r.addEventListener("click",()=>{if(r.dataset.a)play(r.dataset.a);else stop();const v=+r.value;if(C[r.name]!==v){C[r.name]=v;render();save()}}));
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(sumText());st("คัดลอกสรุปแล้ว")}catch(e){st("คัดลอกไม่ได้ อ่านสรุปจากหัวข้อนี้แทนได้")}});
try{const x=JSON.parse(localStorage.getItem(LS)||"{}");if(x&&typeof x==="object")Object.keys(x).forEach(k=>{if(ok(k,x[k]))C[k]=x[k]})}catch(e){}apply();render();
(async()=>{try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use("db");if(!db)return;const d0=db.doc(DOC);let done=false;const t=setTimeout(()=>{if(!done)st("ยังเชื่อมที่เก็บคำตอบไม่ได้ หน้านี้จำไว้ในเครื่องนี้ไปก่อน")},10000);const s=await d0.get();done=true;clearTimeout(t);doc=d0;if(s.exists){const d=s.data();FS.forEach(f=>{const k=f.dataset.k;if(C[k]==null&&ok(k,d[k]))C[k]=d[k]});apply();render()}if(Object.keys(C).length)dbSave()}catch(e){}})()}'''
def build(n,sel,out,title,desc,intro):
    os.makedirs(out+'/a',exist_ok=True); E=html.escape; S=[]; info={}
    for i,t in enumerate(sel,1):
        h='หัวข้อที่ %d %s'%(i,t['title']); L=[]
        for j,o in enumerate(t['opts'],1):
            info[o['k']]=enc(o['wav'],'%s/a/%s.mp3'%(out,o['k'])); L.append('<label><input type="radio" name="%s" value="%d" data-f="%s" data-a="a/%s.mp3">คนที่ %d %s</label>'%(t['id'],j,o['k'],o['k'],j,E(o['label'])))
        L.append('<label><input type="radio" name="%s" value="99">ไม่เอาสักคน ให้หาใหม่</label>'%t['id'])
        S.append('<section><h2>%s <span class="st" data-k="%s">(ยังไม่ได้เลือก)</span></h2><fieldset data-k="%s" data-t="%s"><legend class="sr">%s</legend>\n%s\n</fieldset></section>'%(E(h),t['id'],t['id'],E(h),E(h),'\n'.join(L)))
    P='<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title><meta name="claude:search" content="%s"><style>%s</style></head><body><h1>%s</h1>\n%s\n<p><button id="stop" type="button">หยุดเสียง</button></p>\n%s\n<section><h2>สรุปที่เลือกไว้</h2><p id="sum"></p><p><button id="copy" type="button">คัดลอกสรุปที่เลือก</button></p><p id="save"></p></section>\n<script>%s</script></body></html>'%(E(title),E(desc),CSS.replace('#warn{color:var(--acc);font-weight:600}',''),E(title),'\n'.join('<p>'+E(p)+'</p>' for p in intro),'\n'.join(S),JS.replace('@N@',str(n)))
    open(out+'/index.html','w',encoding='utf-8').write(P); return info
