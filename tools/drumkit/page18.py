# หน้าฟังเลือกเสียงชุดที่ 18 กลองชุด: อ่าน fin.json กับไฟล์ใน fin/ แล้วสร้าง p18/index.html และ p18/a/*.mp3
import sys; sys.path.insert(0,'/home/claude/work')
import json, os, subprocess, html, pos, kits
W='/home/claude/work/'; O=W+'p18/'; F=json.load(open(W+'fin.json')); E=html.escape
KT=[('y',kits.Y,'ชุดที่ 1 ยามาฮ่า Recording Custom',['กลองสตูดิโอของยามาฮ่า สแนร์สองใบเป็นของ Ayotte กับ Pearl ฉาบเป็นของ Sabian กับ Zildjian เสียงคมชัด เหมาะกับป๊อป ร็อก และลูกทุ่ง'],'กลอง 8 ใบ ฉาบ 8 ชิ้น กระเดื่อง 2 อัน'),
('b',kits.B,'ชุดที่ 2 กลองวินเทจ Szpaderski จากโปแลนด์',['กลองใบใหญ่รุ่นเก่า ฉาบ Sabian เสียงทุ้มลึก เหมาะกับร็อกหนักและเพลงช้า'],'กลอง 6 ใบ ฉาบ 7 ชิ้น กระเดื่อง 2 อัน'),
('v',kits.V,'ชุดที่ 3 กลองแจ๊สจากร้านดนตรีในบอสตัน',['ชุดประจำร้าน Virtuosity Musical Instruments ในสหรัฐอเมริกา ร้านไม่ได้บอกยี่ห้อ เสียงนุ่ม เหมาะกับแจ๊สและเพลงเบา'],'กลอง 4 ใบ ฉาบ 5 แบบ กระเดื่อง 2 อัน')]
STK=('stk','เคาะไม้กลองให้สัญญาณ','','เสริม',None,.5,.35)
import shutil, base64
shutil.rmtree(O,ignore_errors=True); os.makedirs(O+'s'); os.makedirs(W+'mp3',exist_ok=True); PK={}; KG={'y':1.11,'b':1.,'v':.9,'n':1.,'p':1.} # KG ให้สามชุดดังเท่ากัน (groove.py)
def enc(n):
    f=W+'mp3/'+n+'.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-i',W+'fin/'+n+'.wav','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','160k','-map_metadata','-1',f],check=True)
    PK.setdefault('x' if n[0] in 'np' else n[0],[]).append([n.replace('.2',''),2 if '.2' in n else 1,base64.b64encode(open(f,'rb').read()).decode()])
D={}; no=0; H=[]
def btn(k,r):
    global no; no+=1; n='%s_%s'%(k,r[0]); i=F[n]; enc(n); two=(n+'.2') in F
    if two: enc(n+'.2')
    D[n]=[round(r[5]/.94*KG[k],3),2 if two else 1]; p=i['pos']
    return '<li><button type="button" data-s="%s"><b>%d</b> %s%s</button></li>'%(n,no,E(r[1]),' <span>'+E(p)+'</span>' if p else '')
def lst(k,L): return '<ul role="list" class="k">\n%s\n</ul>'%'\n'.join(btn(k,r) for r in L)
G=(('เท้า','เหยียบด้วยเท้า'),('กลอง','กลอง'),('ฉาบ','ฉาบ'))
for k,L,t,ps,cn in KT:
    H.append('<section><h2>%s</h2>\n%s\n<p>%s รวม %d เสียง</p>\n<p><button type="button" data-r="%s:rock">ฟังทั้งชุด จังหวะร็อก</button> <button type="button" data-r="%s:cha">ฟังทั้งชุด จังหวะสามช่า</button>%s <button type="button" class="stop">หยุดเสียง</button></p>'%(E(t),'\n'.join('<p>'+E(p)+'</p>' for p in ps),E(cn),len(L),k,k,' <button type="button" data-r="v:swing">ฟังทั้งชุด จังหวะแจ๊ส</button>' if k=='v' else ''))
    for g,gt in G:
        q=[r for r in L if r[3]==g]; H.append('<h3>%s %d เสียง</h3>\n%s'%(gt,len(q),lst(k,q)))
    H.append('</section>')
H.append('<section><h2>เก้าอี้กลองและเสียงเหยียบกระเดื่อง</h2>\n<p>มากับทุกชุด รวม %d เสียง</p>\n%s</section>'%(len(kits.N),lst('n',kits.N)))
X=[STK]+kits.P; H.append('<section><h2>ของเสริม ติดเพิ่มได้ทุกชุด</h2>\n<p>รวม %d เสียง</p>\n%s</section>'%(len(X),lst('p',X)))
KEYS=[('Space','เว้นวรรค','kick'),('KeyZ','Z','hhped'),('KeyA','A','hhclosed'),('KeyS','S','hhhalf'),('KeyD','D','hhopen'),('KeyF','F','snare'),('KeyG','G','side'),('KeyQ','Q','tom1'),('KeyW','W','tom2'),('KeyE','E','tom3'),('KeyR','R','tom4'),('KeyT','T','tom5'),('Digit1','1','china1'),('Digit2','2','crash1'),('Digit3','3','splash1'),('Digit4','4','splash2'),('Digit5','5','crash2'),('Digit6','6','ride'),('Digit7','7','bell'),('Digit8','8','china2'),('KeyC','C','cow')]
KN={'kick':'กลองใหญ่','hhped':'เหยียบไฮแฮท','hhclosed':'ไฮแฮทปิด','hhhalf':'ไฮแฮทเปิดครึ่ง','hhopen':'ไฮแฮทเปิด','snare':'สแนร์','side':'เคาะขอบสแนร์','tom1':'ทอมใบเล็กสุด','tom2':'ทอมใบถัดไป','tom3':'ทอมใบถัดไป','tom4':'ฟลอร์ทอม','tom5':'ฟลอร์ทอมใบใหญ่สุด','china1':'ฉาบจีนซ้าย','crash1':'ฉาบแครชซ้าย','splash1':'ฉาบสแปลชเสียงสั้น','splash2':'ฉาบสแปลชเสียงยาว','crash2':'ฉาบแครชขวา','ride':'ฉาบไรด์','bell':'กระเปาะฉาบไรด์','china2':'ฉาบจีนขวา','cow':'คาวเบลล์'}
rows=(('แถวล่าง ใช้แทนเท้า',KEYS[0:2]),('แถว A จากซ้ายไปขวา',KEYS[2:7]),('แถว Q ทอม จากซ้ายไปขวา',KEYS[7:12]),('แถวตัวเลข ฉาบ จากซ้ายไปขวา',KEYS[12:20]),('ของเสริม',KEYS[20:]))
H.append('<section><h2>ลองตีด้วยคีย์บอร์ด</h2>\n<p>สำหรับคอมพิวเตอร์ ใช้ลองว่าเสียงมาทันมือไหม กดเปิดโหมดตี แล้วกดปุ่มด้านล่างได้เลย กด Escape เพื่อออก</p>\n<ul>%s</ul>\n<p>%s</p>\n<div id="pad" role="application" tabindex="-1" aria-label="โหมดตีเปิดอยู่ กด Escape เพื่อออก" hidden>โหมดตีเปิดอยู่ กด Escape เพื่อออก</div>\n<p id="lat"></p></section>'%('\n'.join('<li>%s: %s</li>'%(E(t),E(', '.join('%s %s'%(a,KN[c]) for _,a,c in q))) for t,q in rows),' '.join('<button type="button" data-m="%s">เปิดโหมดตี ชุดที่ %d</button>'%(k[0],i+1) for i,k in enumerate(KT))))
CH=[(1,KT[0][2]),(2,KT[1][2]),(3,KT[2][2]),(4,'เอาทั้งสามชุด'),(99,'ไม่เอาสักชุด ให้หาใหม่')]
H.append('<section><h2>ชอบชุดไหน <span class="st" id="st">(ยังไม่ได้เลือก)</span></h2><fieldset><legend class="sr">ชอบชุดไหน</legend>\n%s\n</fieldset><p id="save"></p></section>'%'\n'.join('<label><input type="radio" name="kit" value="%d">%s</label>'%(v,E(t)) for v,t in CH))
CSS=open('/home/claude/wongtragoon/tools/voice/page.css',encoding='utf-8').read().replace('<style>','').replace('</style>','').replace('#warn{color:var(--acc);font-weight:600}','')+'''
h3{font-size:17px;margin:1.2em 0 .4em}ul.k{list-style:none;margin:0;padding:0;display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))}ul.k button{width:100%;height:100%;margin:0;text-align:start;border-color:var(--line);touch-action:manipulation}ul.k b{color:var(--acc);margin-inline-end:.25em}ul.k span{display:block;font-size:14px;opacity:.75}#pad{padding:1.2em;border:3px solid var(--acc);border-radius:10px;font-weight:600}button:active{border-color:var(--acc)}'''
JS=open(W+'page18.js',encoding='utf-8').read().replace('@D@',json.dumps(D,separators=(',',':'))).replace('@K@',json.dumps({a:c for a,_,c in KEYS},separators=(',',':')))
T='เลือกเสียงชุดที่ 18 กลองชุด'; N=len(D)
INTRO=['มีกลองชุดจริง 3 ชุด กับเก้าอี้และของเสริม รวม %d เสียง ทุกเสียงอัดจากของจริง กดปุ่มไหนได้ยินเสียงนั้นทันที'%N,'แต่ละชิ้นอยู่ซ้ายหรือขวาตามที่คนตีกลองจริงตั้งกัน เหมือนคุณนั่งตีเอง ใส่หูฟังจะชัดที่สุด','เลือกชุดที่ชอบไว้ท้ายหน้า เสียงไหนไม่ชอบ บอกผมเป็นเลขหน้าชื่อเสียงได้เลย']
P='<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>%s</title><meta name="claude:search" content="หน้าฟังและเลือกเสียงกลองชุดสำหรับเกม มีกลองชุดจริง 3 ชุด แยกเป็นปุ่มทีละชิ้น ทั้งกลองใหญ่ สแนร์ ทอม ไฮแฮท ฉาบ กระเดื่อง เก้าอี้กลอง และของเสริม มีจังหวะตัวอย่างและโหมดลองตีด้วยคีย์บอร์ด"><meta name="viewport" content="width=device-width, initial-scale=1"><style>%s</style></head><body><h1>%s</h1>\n%s\n<p id="load" role="status"></p>\n%s\n<script>%s</script></body></html>'%(E(T),CSS,E(T),'\n'.join('<p>'+E(p)+'</p>' for p in INTRO),'\n'.join(H),JS)
for k,a in PK.items(): open(O+'s/%s.json'%k,'w').write('['+',\n'.join(json.dumps(x) for x in a)+']')
open(O+'index.html','w',encoding='utf-8').write(P); print('เสียง',N,'ไฟล์',{f:round(os.path.getsize(O+'s/'+f)/1e6,2) for f in sorted(os.listdir(O+'s'))},'หน้า %d KB'%(len(P.encode())//1024),{k[0]:len(k[1]) for k in KT})
