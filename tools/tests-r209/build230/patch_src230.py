#!/usr/bin/env python3
# รอบ 230 (13 ธ.ค. 2569) แก้ไฟล์ต้นฉบับโลกปัจจุบัน (src/modern) ตามคำสั่งผู้บงการ
#  15:13 "ปุ่มเรียกรถมาไว้ข้างกาย ไม่ว่าจะอยู่โลกไหน ขับได้หมด" (สั่งซ้ำ 16:51 "ทำเลยส่วนที่ยังไม่ทำ")
#  16:55 "ให้มันวิ่งไม่จำกัดความเร็ว"
#  16:56 "เวลาจอด ลงจากรถแล้วยืนที่ที่รถจอดทับอยู่ กดแล้วมีตัวเลือกให้ต้องกด Enter"
# ใช้: python3 -I patch_src230.py โฟลเดอร์src/modern   ทุกจุดต้องพบตามจำนวนที่กำหนดพอดี ไม่พบหยุดทันที ไม่เขียนไฟล์
import sys, os, re
ROOT = sys.argv[1]
def load(rel): return open(os.path.join(ROOT, rel), encoding='utf8').read()
def save(rel, s): open(os.path.join(ROOT, rel), 'w', encoding='utf8').write(s)
class P:
    def __init__(s, rel): s.rel = rel; s.s = load(rel); s.n = 0
    def rep(s, o, n, c=1):
        k = s.s.count(o)
        if k != c: raise SystemExit('หยุด %s: พบ %d ที่ (ต้อง %d): %r' % (s.rel, k, c, o[:90]))
        s.s = s.s.replace(o, n); s.n += 1
    def repx(s, pat, n):
        r, k = re.subn(pat, lambda m: n, s.s, flags=re.S)
        if k != 1: raise SystemExit('หยุด %s: รูปแบบพบ %d ที่: %r' % (s.rel, k, pat[:90]))
        s.s = r; s.n += 1
car = P('systems/carSystem.js')
# ---------- 1 ตัวช่วยโลก (ขับได้ทุกโลก) วางต่อจาก Wl ----------
car.rep("const Wl=(x,y)=>{try{const W0=Wd();return W0?W0.loc(x,y):null}catch(e){return null}};",
 "const Wl=(x,y)=>{try{const W0=Wd();return W0?W0.loc(x,y):null}catch(e){return null}};\n"
 " /* รอบ 230: ขับได้ทุกโลก (ผู้บงการสั่ง 13 ธ.ค. 2569 15:13 \"ปุ่มเรียกรถมาไว้ข้างกาย ไม่ว่าจะอยู่โลกไหน ขับได้หมด\")\n"
 "    นอกโลกปัจจุบัน (โลกผู้ฝึกตน ดาวเหรินเจียน) ใช้แผนที่ของเกมหลัก รถเข้าได้ทุกช่องที่มีเขต ยกเว้น ห้อง (เขต inn) ตัวอาคาร (SOLID) เขตโลกปัจจุบัน และเขตที่ขั้นพลังยังไม่ถึง\n"
 "    ทะลุได้ทุกอย่างนอกจากนี้ (ต้นไม้ รั้ว น้ำ อสูร คน) แบบเดียวกับรอบ 229 ข้ามเขตที่ติดกันได้ (ไม่ต้องกด Enter ที่ทางเข้า) รถข้ามระหว่างโลกปัจจุบันกับโลกอื่นด้วยการขับไม่ได้ ใช้ปุ่ม J เรียกรถ */\n"
 " const OWQ=(x,y)=>{try{if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||typeof zoneAt!=='function')return null;const z=zoneAt(x,y);return z&&!z.mw&&!z.inn?z:null}catch(e){return null}};\n"
 " const owSol=(x,y)=>{try{return typeof solidAt==='function'?solidAt(x,y)||null:null}catch(e){return null}};\n"
 " const owWhy=(x,y)=>{const z=OWQ(x,y);if(!z){let z2=null;try{z2=zoneAt(x,y)}catch(e){}return !z2?'สุดขอบแผนที่':z2.inn?'ผนัง'+z2.n:'ทางเข้าโลกปัจจุบัน'}const b=owSol(x,y);if(b)return 'ผนัง'+(b.n||'อาคาร');\n"
 "   if(z.min>S.step&&!(typeof godOn==='function'&&godOn()))return 'ทางเข้า'+z.n+' ขั้นพลังยังไม่ถึง';return ''};\n"
 " const owCar=()=>!!C.has&&!Wl(C.x,C.y)&&!!OWQ(C.x,C.y);/* รถของเจ้าอยู่นอกโลกปัจจุบัน */\n"
 " const owHere=()=>!MW.inMw&&!!OWQ(S.x,S.y);/* เจ้ายืนกลางแจ้งนอกโลกปัจจุบัน */\n"
 " const inDrv=()=>MW.inMw||owHere();\n"
 " const inAny=()=>{if(MW.inMw)return true;try{return !!zoneAt(S.x,S.y)}catch(e){return false}};/* อยู่ในเกม (ทุกโลก) ตัวรับเสียงรถคนอื่นทำงาน */\n"
 " const wid=(x,y)=>Wl(x,y)?'mw':OWQ(x,y)?'ow':'';\n"
 " const owDir=(dx,dy)=>{try{const i=((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;return typeof DN!=='undefined'&&DN[i]?'ทาง'+DN[i]:''}catch(e){return ''}};\n"
 " const ptAt=(x,y)=>{try{return Array.isArray(W)&&W.some(o=>o&&!o.crv&&!o.fo&&(o.npc||o.go)&&o.x===x&&o.y===y)}catch(e){return false}};/* จุดอื่นที่กด Enter ได้ในช่องนั้น (ร้าน ประตู คน สิ่งของ) */\n"
 " const owBusy=()=>{try{if(S.fl)return 'ลงจากกระบี่มายืนบนพื้นก่อน';if(S.alt>0)return 'ปีนลงจากเขามายืนบนพื้นก่อน';if(S.shp)return 'อยู่บนเรือ ลงจากเรือก่อน';if(typeof TB!=='undefined'&&TB.on)return 'ทัณฑ์สายฟ้ากำลังจะฟาด ขยับไม่ได้';\n"
 "   if(S.med)return 'นั่งสมาธิอยู่ กด Z ลุกก่อน';if(typeof PT!=='undefined'&&PT&&PT.ride)return 'ขี่สัตว์อสูรอยู่ ลงจากสัตว์อสูรก่อน กด Shift E';if(!(S.hp>0))return 'เจ้ายังไม่ฟื้น';return ''}catch(e){return ''}};")
# ---------- 2 ช่องที่รถเข้าได้ ----------
car.rep("const cellWhy=(x,y,dyn)=>{LU=null;if(gOk(x,y))return '';",
        "const cellWhy=(x,y,dyn)=>{LU=null;if(owCar())return Wl(x,y)?'ทางเข้าโลกปัจจุบัน':owWhy(x,y);/* รอบ 230 */if(gOk(x,y))return '';")
# ---------- 3 ประตูรถ: นอกโลกปัจจุบันใช้ช่องที่ยืนได้ของเกมหลัก และเลือกช่องที่ไม่มีจุดอื่นก่อน (ผู้บงการแจ้ง 16:56) ----------
car.rep("  for(const c of L){if(bs.has(key9(c[0],c[1])))continue;let mb='x';try{const W0=Wd(),p=W0&&W0.loc(c[0],c[1]);mb=p&&W0.WK[W0.tileL(p[0],p[1])]?'':'x'}catch(e){}if(!mb)return c}return null};",
        "  const ok=c=>{if(bs.has(key9(c[0],c[1])))return false;try{if(Wl(X,Y)){const W0=Wd(),p=W0&&W0.loc(c[0],c[1]);return !!(p&&W0.WK[W0.tileL(p[0],p[1])])}return !!OWQ(X,Y)&&!owWhy(c[0],c[1])}catch(e){return false}};\n"
        "  for(const c of L)if(ok(c)&&!ptAt(c[0],c[1]))return c;for(const c of L)if(ok(c))return c;return null};/* รอบ 230: ช่องลงจากรถเลือกช่องที่ไม่มีร้าน ประตู หรือสิ่งของอื่นก่อน ลงแล้วกด Enter ขึ้นรถได้เลย */")
# ---------- 4 ทิศ ----------
car.rep("return d<1?'ตรงนี้':((W0&&W0.dirTo?W0.dirTo(x-S.x,y-S.y):'')+' ห่าง '+d+' ก้าว')",
        "return d<1?'ตรงนี้':((!Wl(x,y)||!MW.inMw?owDir(x-S.x,y-S.y):W0&&W0.dirTo?W0.dirTo(x-S.x,y-S.y):'')+' ห่าง '+d+' ก้าว')")
# ---------- 5 ในอาคาร: นอกโลกปัจจุบันคือเขตห้อง ----------
car.rep("const indoor=()=>{try{const w=Wd();return !!(w&&w.indoorNow&&w.indoorNow())}catch(e){return false}};",
        "const indoor=()=>{try{if(!MW.inMw){const z=typeof zoneAt==='function'?zoneAt(S.x,S.y):null;return !!(z&&z.inn)}/* รอบ 230 */const w=Wd();return !!(w&&w.indoorNow&&w.indoorNow())}catch(e){return false}};")
# ---------- 6 ปุ่ม Enter ข้างรถ (16:56) และปุ่มในรถนอกโลกปัจจุบัน ----------
car.rep("const key=a=>{try{if(!MW.inMw)return false;", "const key=a=>{try{if(!inDrv())return false;")
car.rep("let pt=false;try{pt=Array.isArray(W)&&W.some(o=>o&&o.mw&&!o.crv&&o.x===S.x&&o.y===S.y)}catch(e){}",
        "let pt=false;try{pt=(typeof PEND!=='undefined'&&!!PEND)||(!MW.inMw&&Array.isArray(S.ground)&&S.ground.some(g=>g&&g.x===S.x&&g.y===S.y))||(Array.isArray(W)&&W.some(o=>o&&!o.crv&&!o.fo&&(MW.inMw?o.mw:(o.npc||o.go))&&o.x===S.x&&o.y===S.y))}catch(e){}\n"
        "     if(pt&&C.has&&!(typeof PEND!=='undefined'&&PEND)){const dc=doorCell();if((dc&&dc[0]===S.x&&dc[1]===S.y)||body().some(c=>c[0]===S.x&&c[1]===S.y))pt=false}/* รอบ 230 (ผู้บงการแจ้ง 16:56): ยืนตรงประตูรถหรือในที่ที่รถจอดทับ กด Enter ขึ้นรถเลย ไม่มีเมนูให้เลือก */")
car.rep("if(a==='tl'||a==='tr'||a==='snap'){tell('อยู่ในรถ ใช้ลูกศรซ้ายขวาเลี้ยว',1);return true}",
        "if(a==='tl'||a==='tr'||a==='snap'){tell('อยู่ในรถ ใช้ลูกศรซ้ายขวาเลี้ยว',1);return true}\n"
        "    if(!MW.inMw&&['brk','fly','med','climbUp','climbDn','auto','slot','give','pride','pet','pcap'].indexOf(a)>=0){tell('อยู่ในรถ ลงจากรถก่อน กด Esc',1);return true}/* รอบ 230: นอกโลกปัจจุบัน นั่งในรถเหาะ ทะลวงขั้น ปีนเขา ออโต้ ใช้วิชา ไม่ได้ */")
car.rep("if(!C.on||!MW.inMw||e.ctrlKey||e.altKey||e.metaKey)return;", "if(!C.on||!inDrv()||e.ctrlKey||e.altKey||e.metaKey)return;")
car.rep("const padClk=e=>{try{if(!MW.inMw||(typeof mode!=='undefined'&&mode!=='play'))return;", "const padClk=e=>{try{if(!inDrv()||(typeof mode!=='undefined'&&mode!=='play'))return;")
car.rep("const ctx=add=>{try{if(!MW.inMw||indoor())return;", "const ctx=add=>{try{if(!inDrv()||indoor())return;")
car.rep("  else if(dist()<=2)add('ขึ้นรถ'+TY().n+' (Enter)',()=>mount(),'mwrc13',0);",
        "  else if(dist()<=2)add('ขึ้นรถ'+TY().n+' (Enter)',()=>mount(),'mwrc13',0);else add('เรียกรถมาข้างตัว (J)',()=>call(),'mwrc30',0);/* รอบ 230 */")
# ---------- 7 ลูปขับ ----------
car.rep("if(C.on&&(!MW.inMw||indoor())){C.v=0;getOff(1);if(C.on){C.on=0;cabSet(1);pkSet();ptSync()}}",
        "if(C.on&&(!inDrv()||indoor())){C.v=0;getOff(1);if(C.on){C.on=0;cabSet(1);pkSet();ptSync()}}\n"
        "   if(C.on&&owCar()&&(S.x!==C.x||S.y!==C.y||!!owBusy())){C.v=0;C.on=0;C.th=0;C.auto=0;C.path=null;cabSet(1);pkSet();ptSync();svPut(1)}/* รอบ 230: นอกโลกปัจจุบัน เจ้าถูกพาออกจากที่นั่ง (ตาย เคลื่อนย้าย เหาะ ทัณฑ์) รถจอดอยู่ที่เดิม ไม่ดึงเจ้ากลับมาที่รถ */")
car.rep("if(C.on&&MW.inMw)tell('น้ำมันหมด", "if(C.on)tell('น้ำมันหมด")
# ไม่จำกัดความเร็ว (16:55)
car.repx(r"if\(C\.on\)\{const cap=capNow\(\);C\.cap=cap;.*?\}else C\.cap=0;/\* รอบ 224: ความเร็วจำกัดตามพื้น[^*]*\*/",
         "C.cap=0;/* รอบ 230 (ผู้บงการสั่ง 16:55 \"ให้มันวิ่งไม่จำกัดความเร็ว\"): ไม่จำกัดความเร็วตามพื้นแล้ว เร็วสุดตามเกียร์และกำลังเครื่องของรถคันนั้น */")
car.repx(r"const capOf=cs=>\{.*?return v\};\n const capNow=\(\)=>\{.*?catch\(e\)\{return 0\}\};\n", "")
car.rep("const SURF={road:['ถนน',0],yard:['ลานคอนกรีต',20],side:['ทางเท้า',15],path:['ทางเดินในสวน',15],grass:['สนามหญ้า',30],gravel:['ลานกรวด',30]};",
        "const SURF={road:['ถนน'],yard:['ลานคอนกรีต'],side:['ทางเท้า'],path:['ทางเดินในสวน'],grass:['สนามหญ้า'],gravel:['ลานกรวด']};/* รอบ 230: บอกพื้นอย่างเดียว ไม่จำกัดความเร็ว */")
car.rep("tell(k==='road'?'รถลงถนนแล้ว':'รถขึ้น'+q[0]+' ความเร็วจำกัด '+q[1]+' กิโลเมตรต่อชั่วโมง'+(k==='side'",
        "tell(k==='road'?'รถลงถนนแล้ว':'รถขึ้น'+q[0]+(k==='side'")
car.rep("T(capOf([])===0&&SURF.side[1]===15&&SURF.grass[1]===30&&SURF.yard[1]===20,'ความเร็วตามพื้นผิด');",
        "T(SURF.side[0]==='ทางเท้า'&&SURF.side.length===1&&SURF.grass[0]==='สนามหญ้า'&&!(C.cap>0),'บอกพื้นผิด หรือยังจำกัดความเร็วตามพื้น');")
car.repx(r"const warnTick=now=>\{try\{const W0=Wd\(\),p=W0\.loc\(C\.x,C\.y\);if\(!p\)return;const RD=W0\.RD,main=p\[1\]>=RD\.sn0&&p\[1\]<=RD\.ss1,lim=main\?80:30,k=kmh\(C\.v\);\n   if\(k>lim\+3&&now-C\.limT>15000\)\{[^\n]*\}\n",
         "const warnTick=now=>{try{const W0=Wd(),p=W0.loc(C.x,C.y);if(!p)return;const RD=W0.RD;/* รอบ 230: ไม่เตือนความเร็วตามกฎหมายแล้ว (ไม่จำกัดความเร็ว) เหลือเตือนขับย้อนศร */\n")
car.repx(r"const left=P\.length-C\.pi,W0=Wd\(\),p=W0\.loc\(C\.x,C\.y\),main=p&&p\[1\]>=W0\.RD\.w0&&p\[1\]<=W0\.RD\.e1;\n  let vT=Math\.min\(T\.V\[3\]/KMH,\(main\?50:30\)/KMH\);",
         "const left=P.length-C.pi;\n  let vT=T.V[3]/KMH;/* รอบ 230: ขับอัตโนมัติไม่จำกัดความเร็ว ชะลอก่อนเลี้ยวและก่อนถึงตามแรงเบรกจริง */")
# ขับอัตโนมัติ: ตัวหาเส้นทางตามโลกของรถ
car.rep("const r=route(g.x,g.y);", "const r=rte(g.x,g.y);")
car.rep("const r=route(C.goal.x,C.goal.y);", "const r=rte(C.goal.x,C.goal.y);")
car.rep("const r=route(C.goal.x,C.goal.y,cs);", "const r=rte(C.goal.x,C.goal.y,cs);")
# ---------- 8 เซฟ จุดในแผนที่ รถคนอื่น ----------
car.rep("if(!Wl(x,y)){const b=freeBay(", "if(!Wl(x,y)&&(!OWQ(x,y)||owSol(x,y))){const b=freeBay(")
car.rep("const ptSync=()=>{let f=0;try{const want9=C.has&&!C.on&&MW.inMw;", "const ptSync=()=>{let f=0;try{const want9=ptWant();")
car.rep("crv:1};const w=C.ptw;", "crv:1};const w=C.ptw;{const zz=MW.inMw?'mw1':((OWQ(dc[0],dc[1])||OWQ(C.x,C.y)||{}).id||''),m9=MW.inMw?1:0;if(w.z!==zz){w.z=zz;f++}if(w.mw!==m9){w.mw=m9;f++}}/* รอบ 230: นอกโลกปัจจุบัน จุดรถอยู่ในเขตของเกมหลัก กด Enter M Tab เจอรถ */")
car.rep("if(!(C.has&&!C.on&&MW.inMw))return i<0;return i>=0}", "if(!ptWant())return i<0;return i>=0}")
car.rep("const lapTick=first=>{try{if(!C.has||C.on||!MW.inMw||!RN.u)return false;", "const lapTick=first=>{try{if(!C.has||C.on||!MW.inMw||!RN.u||owCar())return false;")
car.rep("const parkWhy=()=>{PKH=0;try{if(!C.has)return '';", "const parkWhy=()=>{PKH=0;try{if(!C.has||owCar())return '';/* รอบ 230: นอกโลกปัจจุบันไม่มีกฎที่จอด */")
car.rep("const towTick=()=>{try{if(!C.has||C.on||!C.ld||PAX.L.length)return 0;", "const towTick=()=>{try{if(!C.has||C.on||!C.ld||PAX.L.length)return 0;if(owCar()){if(!(C.pkT>0)){C.pkT=Math.round(sNow());svPut(1)}return 0}/* รอบ 230: รถจอดนอกโลกปัจจุบัน รถลากไปไม่ถึง ไม่ลาก */")
car.rep("if(!Wl(x,y))return null;\n   const tr=[[x,y,h]]", "const ow9=!Wl(x,y);if(ow9&&!OWQ(x,y))return null;/* รอบ 230: รถของคนอื่นที่จอดนอกโลกปัจจุบัน */\n   const tr=[[x,y,h]]")
car.rep("if(!cs.length||!cs.every(c=>carOk(c[0],c[1])))return null;", "if(!cs.length||!cs.every(c=>ow9?!!OWQ(c[0],c[1])&&!owSol(c[0],c[1]):gOk(c[0],c[1])))return null;/* รอบ 230: ใช้กฎช่องเดียวกับเจ้าของรถ (รอบ 229 รถจอดบนรั้ว กำแพง หญ้าได้ เดิมตรวจทางรถ ผู้เล่นอื่นจึงไม่เห็นรถที่จอดนอกทางรถ) */")
car.rep("if(MW.inMw)RN.cars.forEach((o,u)=>{const p=o.s===2?[o.x,o.y]:(o.door||[o.x,o.y]),nm=remName(o);let w=RN.pts.get(u);",
        "if(MW.inMw)RN.cars.forEach((o,u)=>{const p=o.s===2?[o.x,o.y]:(o.door||[o.x,o.y]),nm=remName(o);if((p[0]||p[1])&&!Wl(p[0],p[1]))return;/* รอบ 230: รถที่อยู่โลกอื่นไม่มีจุดในโลกปัจจุบัน */let w=RN.pts.get(u);")
car.rep("if(C.has&&!C.on&&MW.inMw)body().forEach(c=>ks.push(key9(c[0],c[1])));if(MW.inMw)RN.cell.forEach((o,k)=>ks.push(k));",
        "if(C.has&&!C.on&&MW.inMw&&!owCar())body().forEach(c=>ks.push(key9(c[0],c[1])));if(MW.inMw)RN.cell.forEach((o,k)=>{const a=k.split(',');if(Wl(+a[0],+a[1]))ks.push(k)});/* รอบ 230: เฉพาะช่องในโลกปัจจุบัน */")
car.rep("let n=MW.inMw?RN.cell.size:0;if(C.has&&!C.on&&MW.inMw){", "let n=0;if(MW.inMw)RN.cell.forEach((o,k)=>{const a=k.split(',');if(Wl(+a[0],+a[1]))n++});if(C.has&&!C.on&&MW.inMw&&!owCar()){")
car.rep("const subOn=()=>{try{if(RN.u||!MW.inMw||Date.now()<RN.subOff)return false;", "const subOn=()=>{try{if(RN.u||!inAny()||Date.now()<RN.subOff)return false;")
car.rep("const rxEng=(o,cd,x,y)=>{try{if(!o||typeof o!=='object'||!MW.inMw)return false;", "const rxEng=(o,cd,x,y)=>{try{if(!o||typeof o!=='object'||!inAny())return false;")
car.rep("const rxTick=now=>{if(!RV.size)return;if(!MW.inMw||indoor())return rxAll();", "const rxTick=now=>{if(!RV.size)return;if(!inAny()||indoor())return rxAll();")
car.rep("(RV.size===0||(MW.inMw&&!indoor())),()=>{window.__MWCRRX=rxEng;if(!MW.inMw||indoor()||RV.size>RXMAX)rxAll()}", "(RV.size===0||(inAny()&&!indoor())),()=>{window.__MWCRRX=rxEng;if(!inAny()||indoor()||RV.size>RXMAX)rxAll()}")
car.rep("()=>(MW.inMw||(!RN.u&&!RN.pts.size))&&(!RN.u||typeof RN.u==='function')&&(!!RN.u===!!RN.tk),()=>{if(!MW.inMw||!!RN.u!==!!RN.tk)subOff()}",
        "()=>(inAny()||(!RN.u&&!RN.pts.size))&&(!RN.u||typeof RN.u==='function')&&(!!RN.u===!!RN.tk),()=>{if(!inAny()||!!RN.u!==!!RN.tk)subOff()}")
car.rep("R('rc_mw','ขับรถได้เฉพาะในโลกปัจจุบันนอกอาคาร',()=>!C.on||(MW.inMw&&!indoor()),", "R('rc_mw','ขับรถได้ทุกโลกเฉพาะกลางแจ้ง นอกอาคารและห้อง',()=>!C.on||(inDrv()&&!indoor()),")
# M และ ขึ้นรถ: รถอยู่อีกโลก
car.rep("else{const dc=doorCell()||[C.x,C.y];L.push({t:'รถเช่าของเจ้า '+TY().n+' จอดอยู่'+dirTxt(dc[0],dc[1]),",
        "else if(owCar())L.push({t:'รถเช่าของเจ้า '+TY().n+' จอดอยู่อีกโลก กด J เรียกมาข้างตัว'});else{const dc=doorCell()||[C.x,C.y];L.push({t:'รถเช่าของเจ้า '+TY().n+' จอดอยู่'+dirTxt(dc[0],dc[1]),")
car.rep("tell('รถของเจ้าอยู่'+dirTxt(dc[0],dc[1])+' เดินไปให้ถึงข้างรถก่อน หรือกด M เลือก หมวดรถยนต์ในย่าน แล้วเลือก รถเช่าของเจ้า',1);return false}",
        "tell(wid(C.x,C.y)!==wid(S.x,S.y)?'รถของเจ้าจอดอยู่อีกโลก กด J เรียกรถมาข้างตัว':'รถของเจ้าอยู่'+dirTxt(dc[0],dc[1])+' เดินไปให้ถึงข้างรถก่อน'+(MW.inMw?' หรือกด M เลือก หมวดรถยนต์ในย่าน แล้วเลือก รถเช่าของเจ้า':'')+' หรือกด J เรียกรถมาข้างตัว',1);return false}")
car.rep("const mount=()=>{try{if(!C.has){tell('เจ้ายังไม่ได้เช่ารถ ไปที่เคาน์เตอร์ร้านเช่ารถรื่นรมย์ กด M เลือกเคาน์เตอร์ร้านเช่ารถ',1);return false}if(C.on||busy())return false;",
        "const mount=()=>{try{if(!C.has){tell('เจ้ายังไม่ได้เช่ารถ ไปที่เคาน์เตอร์ร้านเช่ารถรื่นรมย์ กด M เลือกเคาน์เตอร์ร้านเช่ารถ',1);return false}if(C.on||busy())return false;if(!MW.inMw){const b9=owBusy();if(b9){tell(b9,1);return false}}/* รอบ 230 */")
# ---------- 9 เสียงท่อไอเสียที่ท้ายรถ (ผู้บงการสั่ง 16:07) ----------
car.rep("const vClose=q=>{const v=EV.v;EV.v=null;if(!v)return;", "const vClose=q=>{if(EV.x){xStop(EV.x,q);EV.x=null}const v=EV.v;EV.v=null;if(!v)return;")
car.rep("if(!C.has||!C.eng||now<C.stU){if(EV.v&&(!C.eng||!C.has))vClose();", "if(!C.has||!C.eng||now<C.stU){if(EV.v&&(!C.eng||!C.has))vClose();if(EV.x&&(!C.eng||!C.has)){xStop(EV.x);EV.x=null}")
car.rep("v.g.gain.setTargetAtTime(Math.min(1,gg),t,.1);if(v.pn)v.pn.pan.setTargetAtTime(pp,t,.1)}",
        "v.g.gain.setTargetAtTime(Math.min(1,gg),t,.1);if(v.pn)v.pn.pan.setTargetAtTime(pp,t,.1)}\n"
        "   {const X9=XOF(T);if(v&&X9&&!inC&&!indoor()){const H=H2(),c=H&&H.c();if(c&&(!EV.x||EV.x.n!==X9[0])){xStop(EV.x,1);EV.x=xOpen(c,H,X9[0],'amb')}if(EV.x){const rq=rearOf(T,C.tr),p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(rq[0],rq[1],T.rx):null,t9=EV.x.c.currentTime;\n"
        "    EV.x.s.playbackRate.setTargetAtTime(rateT(T,C.rpm)*X9[2],t9,.05);EV.x.g.gain.setTargetAtTime(p?Math.min(1,X9[1]*p.g):0,t9,.1);if(EV.x.pn)EV.x.pn.pan.setTargetAtTime(p?Math.max(-.9,Math.min(.9,p.pan||0)):0,t9,.1)}}else if(EV.x){xStop(EV.x,1);EV.x=null}}/* รอบ 230: เสียงท่อไอเสียที่ช่องท้ายรถ ได้ยินตอนอยู่นอกรถ */")
car.rep("r={s,g,pn,c,T,n:T.f[1],x,y,t:0};RV.set(o,r);RX.open++}", "r={s,g,pn,c,T,n:T.f[1],x,y,t:0,X9:XOF(T),x9:null};RV.set(o,r);RX.open++}")
car.rep("r.t=Date.now();r.b=+m[2];r.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*r.b/9),r.c.currentTime,.25);rxSet(r,o,.25);return true}",
        "r.t=Date.now();r.b=+m[2];r.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*r.b/9),r.c.currentTime,.25);\n"
        "   if(r.X9&&!r.x9){const H=H2();if(H)r.x9=xOpen(r.c,H,r.X9[0],'pl')}if(r.x9)r.x9.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*r.b/9)*r.X9[2],r.c.currentTime,.25);/* รอบ 230: เสียงท่อไอเสียของรถคนอื่น */rxSet(r,o,.25);return true}")
car.rep("if(r.pn)r.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,p.pan||0)),t,.2);return true};",
        "if(r.pn)r.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,p.pan||0)),t,.2);\n"
        "  if(r.x9){const q=rxRear(r,o);r.x9.g.gain.setTargetAtTime(q?Math.min(1,r.X9[1]*q.g*.9):0,t,tc||.2);if(r.x9.pn&&q)r.x9.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,q.pan||0)),t,.2)}return true};")
car.rep("const rxStop=(o,q)=>{const r=RV.get(o);if(!r)return;RV.delete(o);RX.stop++;try{const t=r.c.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,q?.04:.15);r.s.stop(t+.8)}catch(e){}};",
        "const rxStop=(o,q)=>{const r=RV.get(o);if(!r)return;RV.delete(o);RX.stop++;xStop(r.x9,q);try{const t=r.c.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,q?.04:.15);r.s.stop(t+.8)}catch(e){}};")
car.rep("R('rc_snd','เสียงเครื่องรถเช่ามีตัวเดียว ดังเฉพาะตอนเครื่องติด',()=>!C.eng?!EV.v:true,", "R('rc_snd','เสียงเครื่องและเสียงท่อไอเสียของรถเช่ามีอย่างละตัวเดียว ดังเฉพาะตอนเครื่องติด',()=>!C.eng?(!EV.v&&!EV.x):true,")
car.rep("const fileList=()=>{const o=new Set();CT.forEach(t=>{t.f.forEach(f=>o.add(f));o.add(t.hn)});", "const fileList=()=>{const o=new Set();CT.forEach(t=>{t.f.forEach(f=>o.add(f));o.add(t.hn);if(XF[t.k])o.add(XF[t.k][0])});")
car.rep("const wantAll=t=>{const T=CT[t]||TY();T.f.concat([T.hn],SHARED).forEach(want)};", "const wantAll=t=>{const T=CT[t]||TY();T.f.concat([T.hn],SHARED,XF[T.k]?[XF[T.k][0]]:[]).forEach(want)};")
# ---------- 10 ฟังก์ชันใหม่ (วางก่อน MW.reg ของรถ) ----------
NEWF = r"""/* ---------- รอบ 230: ช่วยของระบบรถนอกโลกปัจจุบัน เรียกรถ เสียงท่อไอเสีย ---------- */
 const ptWant=()=>C.has&&!C.on&&(MW.inMw?!owCar():owHere()&&owCar());/* จุดรถในแผนที่ มีเมื่อรถกับเจ้าอยู่โลกเดียวกัน */
 const owKey=a=>{try{if(MW.inMw||!owHere())return false;return key(a)}catch(e){bad('ปุ่มรถนอกโลกปัจจุบัน',e);return false}};
 const owCtx=L=>{try{if(MW.inMw||!owHere()||!C.has)return null;const o=C.on?[]:L.slice();ctx((t,f,k,cue)=>o.push([t,f,k,!!cue]));return o}catch(e){bad('ปุ่มตามสถานการณ์ของรถนอกโลกปัจจุบัน',e);return null}};
 const owBlk=(nx,ny,fx,fy)=>MW.inMw?'':blkAt(nx,ny,fx,fy);/* นอกโลกปัจจุบัน รถที่จอดอยู่กินที่ตามขนาดจริง เดินทะลุไม่ได้ */
 /* ขับอัตโนมัตินอกโลกปัจจุบัน: A* บนสถานะ ช่อง x ทิศ 4 ทิศ ก้าวตรง 1 เลี้ยวกับที่ TURN ตัวรถทั้งความกว้างต้องผ่านได้ จบเมื่อห่างที่หมายไม่เกิน 1 ก้าว
    ที่หมายอยู่ในอาคารหรือห้อง ไปจอดช่องที่ใกล้ที่สุดที่ไปถึงในระยะ 30 ก้าว ค้นไม่เกิน OWRMAX สถานะ (กันค้าง) */
 const OWRMAX=160000;
 const owRoute=(gx,gy)=>{try{if(!Number.isFinite(gx)||!Number.isFinite(gy))return null;const T=TY(),rr=T.W-1;
   const okC=(x,y,h)=>{if(owWhy(x,y))return false;for(let k=1;k<=rr;k++)if(owWhy(x-RX9(h)*k,y-RY9(h)*k))return false;return true};
   const K=(x,y,h)=>(y*65536+x)*8+h,XY=k=>{const h=k%8,r=(k-h)/8,x=r%65536;return [x,(r-x)/65536,h]},hz=(x,y)=>Math.abs(x-gx)+Math.abs(y-gy);
   const g=new Map(),par=new Map(),H=[];
   const push=(f,k)=>{H.push([f,k]);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;const t=H[p];H[p]=H[i];H[i]=t;i=p}};
   const pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;const q=H[m];H[m]=H[i];H[i]=q;i=m}}return t};
   const s0=K(C.x,C.y,C.h);g.set(s0,0);push(hz(C.x,C.y),s0);let best=s0,bd=hz(C.x,C.y),n=0,end=-1;
   while(H.length&&n<OWRMAX){const e=pop(),k=e[1],q=XY(k),x=q[0],y=q[1],h=q[2],c=g.get(k);if(e[0]>c+hz(x,y)+1e-9)continue;n++;
    if(Math.max(Math.abs(x-gx),Math.abs(y-gy))<=1){end=k;break}const dd=hz(x,y);if(dd<bd){bd=dd;best=k}
    const nx=x+DXF[h],ny=y+DYF[h];if(okC(nx,ny,h)){const k2=K(nx,ny,h),c2=c+1;if(!(g.get(k2)<=c2)){g.set(k2,c2);par.set(k2,k);push(c2+hz(nx,ny),k2)}}
    for(const t of [2,6]){const h2=(h+t)%8;if(!okC(x,y,h2))continue;const k2=K(x,y,h2),c2=c+TURN;if(!(g.get(k2)<=c2)){g.set(k2,c2);par.set(k2,k);push(c2+hz(x,y),k2)}}}
   let k=end;if(k<0){const q=XY(best);if(best===s0||Math.max(Math.abs(q[0]-gx),Math.abs(q[1]-gy))>30)return null;k=best}
   const qe=XY(k),far=Math.max(Math.abs(qe[0]-gx),Math.abs(qe[1]-gy)),p=[];
   while(k!==s0&&k!==undefined){const q=XY(k);if(!p.length||p[0][0]!==q[0]||p[0][1]!==q[1])p.unshift([q[0],q[1]]);k=par.get(k)}
   if(p.length&&p[0][0]===C.x&&p[0][1]===C.y)p.shift();C.owrN=n;return {p,rv:0,far,pk:1,n}}catch(e){bad('หาทางนอกโลกปัจจุบัน',e);return null}};
 const rte=(x,y,xb)=>owCar()?owRoute(x,y):route(x,y,xb);
 /* ปุ่ม J เรียกรถมาข้างตัว ใช้ได้ทุกโลก (ผู้บงการสั่ง 13 ธ.ค. 2569 15:13) รถมาจอดในระยะ 1 ถึง 6 ก้าว หันทางเดียวกับเจ้าก่อน ประตูรถห่างเจ้าไม่เกิน 2 ก้าว
    ไม่จอดทับอาคาร ห้อง รถคันอื่น คน และจุดที่กด Enter ได้ เสียงปิดประตูรถดังที่ตัวรถ (คนรอบตัวได้ยิน) รถเครื่องติดอยู่ที่โลกอื่นดับเครื่องก่อนมา */
 const CALLR=6;
 const callWhy=()=>{if(!C.has)return 'เจ้ายังไม่มีรถ เช่ารถได้ที่ร้านเช่ารถรื่นรมย์ในโลกปัจจุบัน';if(C.on)return 'เจ้านั่งอยู่ในรถแล้ว';if(RD.on)return 'เจ้านั่งรถของคนอื่นอยู่ ลงจากรถก่อน กด Esc';
   if(PAX.L.length)return 'ยังมีผู้โดยสารนั่งอยู่ในรถ '+PAX.L.length+' คน เรียกรถมาไม่ได้';const ob=otherOn();if(ob)return ob;if(indoor())return 'อยู่ในอาคาร ออกไปข้างนอกก่อน';
   if(!inDrv())return 'ตรงนี้รถเข้าไม่ได้ ออกไปที่โล่งกลางแจ้งก่อน';if(!MW.inMw){const b=owBusy();if(b)return b}if(Date.now()<(C.callU||0))return 'รถกำลังมา รอสักครู่';return ''};
 const callSpot=()=>{const T=TY(),mw=MW.inMw,hs=[S.f,0,2,4,6].filter((h,i,a)=>[0,2,4,6].indexOf(h)>=0&&a.indexOf(h)===i);
   const okC=(x,y)=>mw?(!!Wl(x,y)&&gOk(x,y)&&!occWhy(x,y)):(!owWhy(x,y)&&!RN.cell.has(key9(x,y))&&!ptAt(x,y));
   for(let r=1;r<=CALLR;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=S.x+dx,y=S.y+dy;
    for(const h of hs){const cs=bodyOf(x,y,h,[[x,y,h]],T);if(cs.some(c=>c[0]===S.x&&c[1]===S.y)||!cs.every(c=>okC(c[0],c[1])))continue;const dc=doorOf(x,y,h,T,cs);if(!dc||Math.max(Math.abs(dc[0]-S.x),Math.abs(dc[1]-S.y))>2)continue;return [x,y,h]}}return null};
 const call=()=>{try{const w=callWhy();if(w){tell(w,1);return false}const T=TY(),sp=callSpot();if(!sp){tell('รอบตัวไม่มีที่ว่างพอให้'+T.n+'จอด ขยับไปที่โล่งกว่านี้แล้วกด J อีกครั้ง',1);return false}
   if(C.eng&&wid(C.x,C.y)!==wid(S.x,S.y)){C.eng=0;C.th=0;C.rpm=0;vClose(1);if(EV.sent){EV.sent=0;mp('crx')}}
   C.callU=Date.now()+2500;C.x=sp[0];C.y=sp[1];C.h=sp[2];C.tr=[[sp[0],sp[1],sp[2]]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;C.pkT=0;C.callN=(C.callN|0)+1;
   pkSet();ptSync();maskSync();svPut(1);wantAll(C.t);pl('r_lncdc_1',.6);mp('mwrcdc');const dc=doorCell()||[C.x,C.y];
   tell(T.n+'ของเจ้ามาจอดข้างตัวแล้ว ประตูรถอยู่'+dirTxt(dc[0],dc[1])+' เดินไปที่ประตูแล้วกด Enter ขึ้นรถ',1);return true}catch(e){bad('เรียกรถ',e);return false}};
 const callA=()=>{call()};
 const bindCall=()=>{let f=0;try{if(typeof KEYS!=='undefined'&&!KEYS.j){KEYS.j='carcall';f++}if(typeof A!=='undefined'&&A.carcall!==callA){A.carcall=callA;f++}
   if(typeof MAIN!=='undefined'&&Array.isArray(MAIN)&&!MAIN.some(m=>m&&m[1]==='KeyJ')){MAIN.push(['เรียกรถมาข้างตัว (J)','KeyJ']);f++}
   const pd=typeof document!=='undefined'?document.getElementById('pad'):null;if(pd&&!pd.querySelector('[data-code="KeyJ"]')){const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=ev=>ev.preventDefault();b.textContent='เรียกรถ';
    b.setAttribute('aria-label','ปุ่ม เรียกรถมาข้างตัว J');b.setAttribute('data-code','KeyJ');b.onclick=()=>{try{if(typeof mode!=='undefined'&&mode==='input')return;handle({code:'KeyJ',shiftKey:false});if(typeof render==='function')render()}catch(e){bad('ปุ่มเรียกรถบนแผงปุ่ม',e)}};pd.appendChild(b);f++}}catch(e){bad('ผูกปุ่มเรียกรถ',e)}return f};
 /* เสียงท่อไอเสียที่ท้ายรถ (ผู้บงการสั่ง 16:07 "เสียงด้านท้าย เป็นรถใหญ่ก็ต้องเสียงทึ่มๆ เสียงท่อดังๆ") ไฟล์บันทึกจากท่อไอเสียของรถจริง เล่นวนที่ช่องท้ายรถ
    ได้ยินตอนอยู่นอกรถ (ในห้องโดยสารเสียงในรถมีเสียงท่ออยู่แล้ว) [ไฟล์ ความดัง อัตราเล่นฐาน] รถตู้และรถบรรทุกใช้เสียงท่อเครื่องใหญ่ รถบรรทุกเล่นช้าลงให้ทุ้มลึกกว่า */
 const XF={eco:['r_mwexs_1',.32,1],mid:['r_mwexs_1',.34,.94],lux:['r_mwexs_1',.24,.9],spt:['r_mwexp_1',.6,1],van:['r_mwexb_1',.6,1],trk:['r_mwexb_1',.85,.84]};
 const XOF=T=>T&&XF[T.k]||null;
 const rearOf=(T,tr)=>{const q=trail(T,tr||[]);return q[q.length-1]};
 const xOpen=(c,H,f,bus)=>{try{const b=H.buf(f);if(!b){H.want(f);return null}const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(f);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
   g.gain.value=0;s.connect(g);let pn=null,nd=g;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,bus));s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);
   s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};EV.xo=(EV.xo|0)+1;return {s,g,pn,c,n:f}}catch(e){bad('เปิดเสียงท่อไอเสีย',e);return null}};
 const xStop=(x,q)=>{if(!x)return;try{const t=x.c.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,q?.03:.1);x.s.stop(t+(q?.2:.6))}catch(e){}};
 const rxRear=(r,o)=>{let x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;try{const ou=o&&typeof o.id==='string'?o.id.split('~')[0]:'',c=ou?RN.cars.get(ou):null;
   if(c&&c.s!==2&&Array.isArray(c.tr)&&c.tr.length&&CT[c.t]){const q=rearOf(CT[c.t],c.tr);x=q[0];y=q[1]}}catch(e){}const p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(x,y,r.T?r.T.rx:45):null;return p&&p.g>.02?p:null};
 /* รถกับเจ้าอยู่คนละโลก ดับเครื่องให้ (ไม่มีใครอยู่ฟัง เสียงเครื่องไม่ค้าง น้ำมันไม่หมดเปล่า) / ขับข้ามเขตนอกโลกปัจจุบัน บอกชื่อเขต */
 const owTick=()=>{try{if(C.has&&C.eng&&!C.on&&C.ld){const a=wid(C.x,C.y),b=wid(S.x,S.y);if(a&&b&&a!==b){C.eng=0;C.th=0;C.auto=0;C.rpm=0;vClose(1);if(EV.sent){EV.sent=0;mp('crx')}C.xoffN=(C.xoffN|0)+1}}
   if(C.on&&owCar()){const z=OWQ(C.x,C.y);if(z&&z.id!==C.owz){if(C.owz)tell('รถเข้าสู่ '+z.n+(z.safe?' เขตเมือง':''),1);C.owz=z.id}}else C.owz=''}catch(e){bad('รถนอกโลกปัจจุบัน',e)}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 230 ---------- */
 const H230='รอบ 230: เรียกรถมาข้างตัวและขับได้ทุกโลก รถวิ่งไม่จำกัดความเร็ว';
 const NB230=['กด J เรียกรถเช่าของเจ้ามาจอดข้างตัวได้ทุกโลก ทั้งโลกปัจจุบัน โลกผู้ฝึกตน และดาวเหรินเจียน บนโทรศัพท์มีปุ่มเรียกรถในแผงปุ่มสัมผัสและในเมนู',
  'ขับรถได้ทุกโลก ปุ่มเหมือนเดิม นอกโลกปัจจุบันรถทะลุต้นไม้ รั้ว น้ำ อสูร และผู้คนได้ เข้าไม่ได้เฉพาะตัวอาคาร ห้อง และเขตที่ขั้นพลังยังไม่ถึง ขับข้ามเขตที่ติดกันได้เลย',
  'รถวิ่งไม่จำกัดความเร็วแล้ว ขึ้นหญ้า ทางเท้า หรือลานกรวด เกมบอกพื้นแต่ไม่บังคับให้ช้า เร็วสุดตามเกียร์และกำลังเครื่องของรถคันนั้น ขับอัตโนมัติก็ไม่จำกัดความเร็ว',
  'ลงจากรถแล้วกด Enter ขึ้นรถได้เลย ไม่มีเมนูให้เลือกแล้ว แม้รถจอดทับร้าน ประตู หรือสิ่งของอยู่ ช่องลงจากรถเลือกที่ว่างที่ไม่มีของอื่นก่อน',
  'ยืนข้างท้ายรถที่เครื่องติดอยู่ ได้ยินเสียงท่อไอเสียจากท้ายรถ รถตู้และรถบรรทุกเสียงท่อทุ้มและดังกว่ารถเก๋ง',
  'ผู้อาวุโสและศิษย์ในสำนักมีเพศแล้ว ตั้งชื่อแล้วเลือกเพศ คนที่มีชื่ออยู่แล้วเลือกได้ที่เมนูเจ้าสำนัก หัวข้อ เพศของผู้อาวุโสและศิษย์ ตอนต่อสู้ร้องเจ็บและร้องตอนตายตามเพศ',
  'ประกาศโดย รักษ์ขนม'];
 const TT230='เรียกรถและขับได้ทุกโลก รอบ 230',GD230=NB230.slice(0,NB230.length-1).concat(['ปุ่ม: J เรียกรถมาข้างตัว Enter ขึ้นรถ 3 สตาร์ท 1 และ 2 เปลี่ยนเกียร์ ลูกศรขึ้นเร่ง ลูกศรลงเบรก ซ้ายขวาเลี้ยว Esc ลงจากรถ M เลือกที่หมายแล้ว Shift N รถขับไปเอง']);
 const old230=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<230};
 const nPut230=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r229'))return 0;const o=NEWS.find(n=>n&&n.gd==='r230'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old230(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r230',h:H230,b:NB230.slice()});return 1}catch(e){bad('ข่าวรอบ 230',e)}return 0};
 const newsOk230=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r230');return !!n&&!NEWS.some(x=>x&&x!==n&&(old230(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen230=()=>{try{menu('คู่มือ '+TT230,GD230.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide230',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 230',e)}};
 const gPut230=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r230!==gOpen230){G0.r230=gOpen230;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT230);if(!e){G.push([TT230,GD230.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD230.length||e[1].some((t,i)=>t!==GD230[i])){e[1]=GD230.slice();f++}}}catch(e){}return f};
 """
car.rep(" MW.reg('car',{eject,C,CT,", " " + NEWF + "MW.reg('car',{eject,C,CT,")
car.rep("SURF,surfK,capOf,capNow,surfTick,", "SURF,surfK,surfTick,")
car.repx(r"gPut229,\s*init:\(\)=>\{put\(\);gPut23\(\);gPut224\(\);gPut227\(\);gPut228\(\);gPut229\(\);",
         "gPut229,OWQ,owSol,owWhy,owCar,owHere,inDrv,inAny,wid,owDir,ptAt,owBusy,ptWant,owKey,owCtx,owBlk,OWRMAX,owRoute,rte,CALLR,callWhy,callSpot,call,callA,bindCall,XF,XOF,rearOf,xOpen,xStop,rxRear,owTick,H230,NB230,TT230,GD230,nPut230,newsOk230,gOpen230,gPut230,\n  init:()=>{put();gPut23();gPut224();gPut227();gPut228();gPut229();gPut230();bindCall();")
car.rep("start:()=>{put();gPut23();gPut224();gPut227();gPut228();gPut229();setTimeout(()=>{gPut23();gPut224();gPut227();gPut228();gPut229()},4000)},",
        "start:()=>{put();gPut23();gPut224();gPut227();gPut228();gPut229();gPut230();bindCall();setTimeout(()=>{gPut23();gPut224();gPut227();gPut228();gPut229();gPut230();bindCall()},4000)},")
car.rep("if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r229')&&NEWS.some(n=>n&&n.gd==='r228'))nPut229();/* รอบ 229 */",
        "if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r229')&&NEWS.some(n=>n&&n.gd==='r228'))nPut229();/* รอบ 229 */if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r230')&&NEWS.some(n=>n&&n.gd==='r229'))nPut230();/* รอบ 230 */")
car.rep("gPut229();if(MW.started&&!newsOk229())nPut229();", "gPut229();if(MW.started&&!newsOk229())nPut229();gPut230();if(MW.started&&!newsOk230())nPut230();")
car.rep("}else if(RN.u||RN.pts.size||RW.u){subOff();rSubOff()}\n   towTick();",
        "}else{if(RW.u)rSubOff();if(RN.pts.size)ptsSync();if(inAny()){if(!C.has)svLoad();ptSync();subOn();if(RN.u)remBuild()}else if(RN.u)subOff()}/* รอบ 230: นอกโลกปัจจุบันยังฟังรถของคนอื่น (เสียงรถ) โหลดรถของเจ้าได้ ผู้โดยสารมีเฉพาะในโลกปัจจุบัน */\n   towTick();owTick();")
# ตัวตรวจใหม่
car.rep(" R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);",
        " R('rc_news230','ข่าว F5 ของรอบ 230 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r229')||newsOk230(),()=>{nPut230()},{g:2500});\n"
        " R('rc_guide230','คู่มือละเอียดของรอบ 230',()=>!!window.__GOPEN&&window.__GOPEN.r230===gOpen230&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT230&&Array.isArray(x[1])&&x[1].length===GD230.length),()=>{gPut230()},{g:2500});\n"
        " R('rc_call','ปุ่ม J เรียกรถมาข้างตัว ผูกครบ คีย์บอร์ด เมนูโทรศัพท์ และแผงปุ่มสัมผัส',()=>{try{const pd=document.getElementById('pad');return KEYS.j==='carcall'&&A.carcall===callA&&MAIN.some(m=>m&&m[1]==='KeyJ')&&(!pd||!!pd.querySelector('[data-code=\"KeyJ\"]'))}catch(e){return false}},()=>{bindCall()},{g:3000});\n"
        " R('rc_x','เสียงท่อไอเสียของรถเช่าดังเฉพาะตอนเครื่องติดและเจ้าอยู่นอกรถ',()=>!EV.x||(C.has&&C.eng&&!C.on),()=>{xStop(EV.x,1);EV.x=null},{g:3000});\n"
        " R('rc_ow','รถนอกโลกปัจจุบันจอดในช่องที่รถเข้าได้ (ไม่ทับอาคารหรือห้อง)',()=>!owCar()||C.on||body().every(c=>!owSol(c[0],c[1])&&!!OWQ(c[0],c[1])),()=>{const sp=owHere()?callSpot():null;if(sp){C.x=sp[0];C.y=sp[1];C.h=sp[2];C.tr=[[sp[0],sp[1],sp[2]]];ptSync();svPut(1)}},{g:5000});\n"
        " R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);")
car.rep("T(SURF.side[0]==='ทางเท้า'&&SURF.side.length===1&&SURF.grass[0]==='สนามหญ้า'&&!(C.cap>0),'บอกพื้นผิด หรือยังจำกัดความเร็วตามพื้น');",
        "T(SURF.side[0]==='ทางเท้า'&&SURF.side.length===1&&SURF.grass[0]==='สนามหญ้า'&&!(C.cap>0),'บอกพื้นผิด หรือยังจำกัดความเร็วตามพื้น');\n"
        "   T(XF.van[0]==='r_mwexb_1'&&XF.trk[1]>XF.van[1]&&XF.trk[2]<1&&CT.every(t=>!!XF[t.k]),'เสียงท่อไอเสียของรถไม่ครบหรือรถใหญ่ไม่ทุ้มกว่า');\n"
        "   T(!OWQ(-1,5)&&wid(-3,-3)===''&&!owWhy(-1,-1)===false&&CALLR>=3,'ตัวตรวจโลกนอกโลกปัจจุบันรับพิกัดติดลบ');")
save(car.rel, car.s)
print('carSystem.js แก้', car.n, 'จุด')

# ---------- 11 ระบบร่างคนธรรมดา: ปุ่มและปุ่มตามสถานการณ์ของรถนอกโลกปัจจุบัน ----------
bd = P('systems/bodySystem.js')
bd.rep("kput('ok','fwd back left right tl tr snap", "kput('ok','carcall fwd back left right tl tr snap")
bd.rep("const hwKey=a=>{let w='';try{w=hw();if(!w)return false;",
       "const hwKey=a=>{let w='';try{w=hw();{const CR9=MW.sys.car;if(w!=='mw'&&CR9&&CR9.owKey&&CR9.owKey(a))return true}/* รอบ 230: นอกโลกปัจจุบัน ปุ่มในรถและ Enter ข้างรถเป็นของระบบรถ */if(!w)return false;")
bd.rep("const hwCtx=L=>{try{const w=hw();if(!w||!Array.isArray(L))return null;",
       "const hwCtx=L=>{try{const w=hw();if(!Array.isArray(L))return null;if(!w){const CR9=MW.sys.car;return CR9&&CR9.owCtx?CR9.owCtx(L):null}/* รอบ 230: โลกผู้ฝึกตน ปุ่มของรถต่อท้าย นั่งในรถเหลือเฉพาะปุ่มรถ */")
bd.rep("if(w==='mw')mwCtx(o);", "if(w==='mw')mwCtx(o);else{const CR9=MW.sys.car;if(CR9&&CR9.owCtx){const o2=CR9.owCtx(o);if(Array.isArray(o2)){o.length=0;o2.forEach(a=>o.push(a))}}}/* รอบ 230: ดาวเหรินเจียน ปุ่มของรถ */")
save(bd.rel, bd.s); print('bodySystem.js แก้', bd.n, 'จุด')
# ---------- 12 ระบบโลก: นอกโลกปัจจุบัน รถที่จอดอยู่เดินทะลุไม่ได้ ----------
wd = P('systems/worldSystem.js')
wd.rep("const blk=(nx,ny,fx,fy)=>{try{const p=loc(nx,ny);if(!p)return '';",
       "const blk=(nx,ny,fx,fy)=>{try{if(!MW.inMw){const CR9=MW.sys.car;return CR9&&CR9.owBlk?CR9.owBlk(nx,ny,fx,fy):''}/* รอบ 230: นอกโลกปัจจุบัน รถที่จอดอยู่กินที่ เดินทะลุไม่ได้ */const p=loc(nx,ny);if(!p)return '';")
save(wd.rel, wd.s); print('worldSystem.js แก้', wd.n, 'จุด')
