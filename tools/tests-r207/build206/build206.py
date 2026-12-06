#!/usr/bin/env python3
# รอบ 206: สคริปต์แก้ index.html ของรอบ 205 เป็นรอบ 206 (โลกปัจจุบัน เฟส 1)
# ใช้: python3 build206.py ไฟล์รอบ205 ไฟล์ออก เลขรุ่น bundle206.js out/entries206.json out/credit206.json out/bed206.json
# ทุกจุดแทนข้อความที่ต้องพบตามจำนวนที่ระบุพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ (แบบเดียวกับ edit205.py)
import sys, json, re
src, dst, build, bundf, entf, credf, bedf = sys.argv[1:8]
s = open(src, encoding='utf8').read()
ENT = json.load(open(entf, encoding='utf8'))
CRED = json.load(open(credf, encoding='utf8'))
BED = json.load(open(bedf, encoding='utf8'))
BUND = open(bundf, encoding='utf8').read()
n_edit = 0

def rep(old, new, n=1):
    global s, n_edit
    c = s.count(old)
    if c != n:
        raise SystemExit('หยุด: พบ %d ที่ ต้องการ %d ที่: %r' % (c, n, old[:120]))
    s = s.replace(old, new)
    n_edit += 1

GRP = {'mwconc': 8, 'mwgrass': 8, 'mwgravel': 8, 'mwwall': 1, 'mwfence': 1, 'mwgate': 2, 'mwcar': 3, 'mwmoto': 1, 'mwcdoor': 3, 'mwlock': 2, 'mwscro': 2, 'mwscrc': 2, 'mwamb': 1}
NEWN = ['r_%s_%d' % (k, i) for k in GRP for i in range(1, GRP[k] + 1)]
if len(NEWN) != 42 or sorted(NEWN) != sorted(ENT.keys()) or sorted(NEWN) != sorted(CRED.keys()):
    raise SystemExit('หยุด: รายชื่อไฟล์เสียงใหม่ไม่ตรงกับไฟล์ที่สร้าง')
for x in NEWN + [BED['name']]:
    if ('"%s"' % x) in s or ("'%s'" % x) in s:
        raise SystemExit('หยุด: ชื่อ %s มีอยู่แล้วในไฟล์' % x)
for x in NEWN:
    d = float(ENT[x]['d'])
    if not (0.1 <= d <= 12.0):
        raise SystemExit('หยุด: %s ยาว %s วินาที' % (x, d))
    if not CRED[x].endswith('รอบ 206'):
        raise SystemExit('หยุด: ที่มาของ %s ไม่ได้ลงท้ายด้วยรอบ 206' % x)
if ENT['r_mwamb_1'].get('l') != [0.1, 10.1]:
    raise SystemExit('หยุด: ลูปสำรองไม่มีจุดวน')
if not (BED['name'] == 'r_q9bmw1_1' and BED['loop'] == 24.0 and BED['pad'] == 0.1 and BED['len'] == 194186 and BED['h'] == 'c30048f3'):
    raise SystemExit('หยุด: ข้อมูลลูปประจำเขตไม่ตรงที่คาด')
if '</script' in BUND.lower():
    raise SystemExit('หยุด: บล็อกโลกปัจจุบันมีข้อความปิดแท็ก script')

# ---------- 0) เลขรุ่น ----------
rep('<meta name="ipo-build" content="1796482469344">', '<meta name="ipo-build" content="%s">' % build)

# ---------- 1) จำนวนเสียงในชุดหลัก และที่มาของไฟล์ใหม่ ----------
rep("const KN_TOTAL=931,", "const KN_TOTAL=973,/* รอบ 206: เสียงโลกปัจจุบัน 42 ไฟล์ */")
rep('const KNBY={"r_s5kettle_1":', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN) + '"r_s5kettle_1":')

# ---------- 2) ตัวกันในฟังก์ชันต้นฉบับ: เหาะ ใช้วิชา นั่งสมาธิ เขตปลอดภัย ----------
rep("const canFly=()=>!(window.__RJ200&&window.__RJ200.at())&&", "const canFly=()=>!(window.__RJ200&&window.__RJ200.at())&&!(window.__MW&&window.__MW.here())&&/* รอบ 206: โลกปัจจุบันไม่มีปราณ เหาะไม่ได้ */")
rep(" if(window.__RJ200&&window.__RJ200.at())return say('ปราณบนดาวเหรินเจียนเบาบางเกินไป เหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 200 */",
    " if(window.__RJ200&&window.__RJ200.at())return say('ปราณบนดาวเหรินเจียนเบาบางเกินไป เหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 200 */if(window.__MW&&window.__MW.here())return say('โลกปัจจุบันไม่มีปราณ เหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 206 */")
rep(" if(window.__RJ200&&window.__RJ200.at()){if(!quiet)say('ปราณบนดาวเหรินเจียนเบาบางเกินไป ใช้วิชาไม่ได้');return 0}/* รอบ 200 */",
    " if(window.__RJ200&&window.__RJ200.at()){if(!quiet)say('ปราณบนดาวเหรินเจียนเบาบางเกินไป ใช้วิชาไม่ได้');return 0}/* รอบ 200 */if(window.__MW&&window.__MW.here()){if(!quiet)say('โลกปัจจุบันไม่มีปราณ ใช้วิชาไม่ได้');return 0}/* รอบ 206 */")
rep("function safeAt9(x,y){const z=zoneAt(x,y);if(!z)return false;if(z.rj)return true;", "function safeAt9(x,y){const z=zoneAt(x,y);if(!z)return false;if(z.rj||z.mw)return true;/* รอบ 206: ทั้งโลกปัจจุบันเป็นเขตปลอดภัย */")
rep("med(){if(TB.on&&TB.ph!=='prep')", "med(){if(window.__MW&&window.__MW.here()){S.med=false;return say('โลกปัจจุบันไม่มีปราณให้โคจร นั่งสมาธิไม่ได้')}/* รอบ 206 */if(TB.on&&TB.ph!=='prep')")

# ---------- 3) การชนแบบตรวจช่องข้างหน้า และการเดินอัตโนมัติในโลกปัจจุบัน ----------
rep("{const sb=solidAt(nx,ny);if(sb&&!solidAt(S.x,S.y)){walk=false;moveBlocked=true;wbHit(sb.id,'solid',z.id);blockSay('ชนผนัง'+sb.n+' เดินอ้อมไปตามผนัง ประตูอยู่ทาง'+solidDoorHint(sb));return}}",
    "{const sb=solidAt(nx,ny);if(sb&&!solidAt(S.x,S.y)){walk=false;moveBlocked=true;wbHit(sb.id,'solid',z.id);blockSay('ชนผนัง'+sb.n+' เดินอ้อมไปตามผนัง ประตูอยู่ทาง'+solidDoorHint(sb));return}}"
    "{const mb=window.__MW?window.__MW.blk(nx,ny,S.x,S.y):'';if(mb){walk=false;moveBlocked=true;wbHit(z.id,'solid',z.id);blockSay(mb);return}}/* รอบ 206: โลกปัจจุบันตรวจกริดของเขตก่อนย้าย (ถนน ทางเท้า รั้ว กำแพง อาคาร เกาะกลางถนน) */")
rep("const free=(ax,ay)=>{const q=zoneAt(S.x+ax,S.y+ay);return !!q&&!npcBlk(S.x+ax,S.y+ay,q)&&(!SOLID.length||!!solidAt(S.x,S.y)||!solidAt(S.x+ax,S.y+ay))};",
    "const free=(ax,ay)=>{const q=zoneAt(S.x+ax,S.y+ay);return !!q&&!npcBlk(S.x+ax,S.y+ay,q)&&(!SOLID.length||!!solidAt(S.x,S.y)||!solidAt(S.x+ax,S.y+ay))&&!(window.__MW&&window.__MW.blk(S.x+ax,S.y+ay,S.x,S.y))};")
rep(" if(SOLID.length)ch=swNext(goal);", " if(window.__MW&&window.__MW.here())ch=window.__MW.next(goal);else if(SOLID.length)ch=swNext(goal);/* รอบ 206: โลกปัจจุบันใช้ตัวหาเส้นทางบนกริดของเขต */")
# ตัวตรวจเบื้องหลังเดิม "ผู้เล่นยืนทับ ผู้คน" ใช้กฎเดียวกับการชน (npcBlk): ยืนบนคนหรือสิ่งที่เดินผ่านได้ (fo fk) ไม่ใช่ความผิด
# บั๊ก B206-08: ประตูมิติกลับ ป้าย และโต๊ะแลกเงินบนลานประตูมิติเป็นจุดที่เดินผ่านได้ ตัวตรวจเดิมฟ้องเมื่อผู้เล่นเดินผ่านหรือยืนบนจุดนั้น
rep("if(z&&W.some(w=>w.npc&&w.z===z.id&&w.x===S.x&&w.y===S.y))o.push('ผู้เล่นยืนทับ ผู้คน '+S.x+','+S.y);",
    "if(z&&W.some(w=>w.npc&&!w.fo&&!w.fk&&w.z===z.id&&w.x===S.x&&w.y===S.y))o.push('ผู้เล่นยืนทับ ผู้คน '+S.x+','+S.y);/* รอบ 206: ยืนบนคนหรือสิ่งที่เดินผ่านได้ (fo fk ตามกฎการชน npcBlk) ไม่ใช่ความผิด เช่น ประตูมิติกลับ ป้าย และโต๊ะแลกเงินบนลานประตูมิติของโลกปัจจุบัน */")
# ประโยคชนและประโยคเดินอัตโนมัติถึง สำหรับสิ่งของและสถานที่ (ผู้บงการสั่ง 6 ธ.ค. 2569 04:31 "ให้เปลี่ยนประโยคเวลาชน")
# เดิมทุกจุดที่มี npc ได้ประโยคของคน "ชน X ตรงนี้ กด Enter คุยได้" และ "ถึงตัว X แล้ว ... กด Enter คุยได้" ทั้งที่เป็นประตูมิติ ป้าย กระดาน บ่อน้ำ
# objPt = สิ่งของหรือสถานที่ (ป้ายบอกเขต จุดชมเมือง กระดานภารกิจ ประตูดินแดนลับ ค่ายกลข้ามโลก จุดเก็บของในเมืองหลินเจียง ศิลาผนึก แท่นบูชา ฯลฯ และจุดที่ตั้ง obj:1 เช่น ของในโลกปัจจุบัน)
# ร้านค้าและจุดที่มีชื่อคนดูแลยังเป็นคน
rep("const npcBlk=(x,y,z)=>W.find(w=>w.npc&&!w.fo&&!w.fk&&w.z===z.id&&w.x===x&&w.y===y);",
    "const npcBlk=(x,y,z)=>W.find(w=>w.npc&&!w.fo&&!w.fk&&w.z===z.id&&w.x===x&&w.y===y); const OBJRX=/^(poi_|zb_|csseal)|^(nlquest|sr82|cstask|csshop|csmed|cslib|paltreas|paltrib|hlaltar|sgdoor|rjgv|rjgc|rjwell|rjleaf|rjwood|rjfish|rjclay|rjpeach|rjbloom|rjcocoon|rjherb|rjmkt|rjtea)$/; const objPt=w=>!!w&&(w.obj===1||OBJRX.test(String(w.npc||''))); const objHint=w=>/\\(กด Enter/.test(String(w.n||''))?'':' กด Enter เพื่อดูหรือใช้งาน'; window.__OBJPT={objPt,objHint,OBJRX};/* รอบ 206: สิ่งของหรือสถานที่ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ ไม่ใช่ของคน (ผู้บงการสั่ง) */")
rep("blockSay('ชน '+nb.n+' ตรงนี้ กด Enter คุยได้');",
    "blockSay('ชน '+nb.n+' ตรงนี้'+(objPt(nb)?objHint(nb):' กด Enter คุยได้'));")
rep("say('ถึงตัว '+goal.n+' แล้ว อยู่ห่างประมาณ '+Math.max(1,Math.round(dd))+' ก้าว กด Enter คุยได้');",
    "say((objPt(goal)?'ถึง ':'ถึงตัว ')+goal.n+' แล้ว อยู่ห่างประมาณ '+Math.max(1,Math.round(dd))+' ก้าว'+(objPt(goal)?objHint(goal):' กด Enter คุยได้'));")

# ---------- 4) พื้น ที่อยู่ เสียงประจำจุด ----------
rep("const surfAt=(x,y)=>{const ws=waterSurf(x,y);if(ws)return ws;const z=zoneAt(x,y),id=z?z.id:'';",
    "const surfAt=(x,y)=>{const ws=waterSurf(x,y);if(ws)return ws;const z=zoneAt(x,y),id=z?z.id:'';if(z&&z.mw&&window.__MW){const k=window.__MW.surf(x,y);if(k&&FSURF[k])return k}/* รอบ 206: พื้นของโลกปัจจุบันตามช่อง */")
rep("if(/^bd_sh/.test(z.id))return 'อยู่บน'+z.n;if(z.id==='ps_in'||z.inn||/^bd_/.test(z.id))return 'อยู่ใน'+z.n;return 'อยู่ที่ '+z.n}catch(e){return ''}}",
    "if(/^bd_sh/.test(z.id))return 'อยู่บน'+z.n;if(z.id==='ps_in'||z.inn||/^bd_/.test(z.id))return 'อยู่ใน'+z.n;if(z.mw&&window.__MW){const t=window.__MW.where(S.x,S.y);if(t)return t}/* รอบ 206: ที่อยู่ในโลกปัจจุบัน ซอย ทางเท้า หน้าบ้านเลขที่ */return 'อยู่ที่ '+z.n}catch(e){return ''}}")
rep("setInterval(()=>{const z=zoneAt(S.x,S.y);if(!z||!ambOn)return;W.forEach(w=>{if(!w.npc||w.z!==z.id)return;",
    "setInterval(()=>{const z=zoneAt(S.x,S.y);if(!z||!ambOn||z.mw)return;/* รอบ 206: โลกปัจจุบันเล่นเสียงประจำจุดเอง (เสียงใหม่ทั้งหมด) */W.forEach(w=>{if(!w.npc||w.z!==z.id)return;")

# ---------- 5) เสียงข้ามประตูมิติของคนรอบตัว: ออกจากที่เดิม (mwtp) และมาถึงที่ใหม่ (mwtpin) แบบเดียวกับรหัสเคลื่อนย้าย tp ----------
rep("if(cd==='tp'||cd==='tpo'||cd==='die'||cd==='fdie'||cd==='rev')o.jmp=now;SPA.first++;plHear(o,cd==='tp'?'tpin':cd,v.x,v.y,0,now)",
    "if(cd==='tp'||cd==='tpo'||cd==='die'||cd==='fdie'||cd==='rev'||cd==='mwtp')o.jmp=now;SPA.first++;plHear(o,cd==='tp'?'tpin':cd==='mwtp'?'mwtpin':cd,v.x,v.y,0,now)")
rep("if(C.some(c=>c==='die'||c==='fdie'||c==='tp'||c==='tpo'||c==='rev')){jump=true;o.jmp=now}",
    "if(C.some(c=>c==='die'||c==='fdie'||c==='tp'||c==='tpo'||c==='rev'||c==='mwtp')){jump=true;o.jmp=now}")
rep("atOld=far&&(cd==='die'||cd==='fdie'||cd==='tp')", "atOld=far&&(cd==='die'||cd==='fdie'||cd==='tp'||cd==='mwtp')")
rep("if(cd==='tp')plHear(o,'tpin',v.x,v.y,dl+.45,now);", "if(cd==='tp'||cd==='mwtp')plHear(o,cd==='tp'?'tpin':'mwtpin',v.x,v.y,dl+.45,now);/* รอบ 206: ข้ามประตูมิติ เสียงมาถึงเป็นเสียงประตูมิติ */")
rep(" const ACTRX=['tpin'];", " const ACTRX=['tpin','mwtpin'];/* รอบ 206: mwtpin = ผู้เล่นมาถึงทางประตูมิติ ฝั่งรับสร้างเองจาก mwtp */")

# ---------- 6) ผู้ติดตามจากสำนักไม่ข้ามไปโลกปัจจุบัน สัตว์อสูรออกจากแหวนไม่ได้ ตรวจข้อมูลก่อนบันทึก ----------
rep("  if(airM())return;const fx=S.x+DX[S.f],fy=S.y+DY[S.f];", "  if(airM()||(window.__MW&&window.__MW.here()))return;/* รอบ 206: ผู้ติดตามรออยู่โลกผู้ฝึกตน ไม่ข้ามประตูมิติ */const fx=S.x+DX[S.f],fy=S.y+DY[S.f];")
rep("else if(!airM())foAdd(n,p)})}", "else if(!airM()&&!(window.__MW&&window.__MW.here()))foAdd(n,p)})}")
rep(" function summon(p){if(!hasRing())return say(", " function summon(p){if(window.__MW&&window.__MW.here())return say('สัตว์อสูรออกจากแหวนในโลกปัจจุบันไม่ได้ ปราณที่นี่เหือดแห้ง');/* รอบ 206 */if(!hasRing())return say(")
rep("S.t=Date.now();if(typeof window.__SESS==='string'&&window.__SESS)S.ows=window.__SESS;", "try{if(window.__MW)window.__MW.preSave()}catch(e){}/* รอบ 206: ตรวจข้อมูลโลกปัจจุบัน (S.mw) ก่อนบันทึกทุกครั้ง ไม่ขวางการบันทึก */S.t=Date.now();if(typeof window.__SESS==='string'&&window.__SESS)S.ows=window.__SESS;")

# ---------- 7) ตารางเสียง: ชุดเสียงเท้า พื้น ชื่อพื้น เสียงชีวิต ลูปสำรอง เสียงประตูมิติในหมู่บ้าน ดนตรี ----------
rep("const FT={grass:ftN('grass',rsN('st_grass'))", "const FT={mwconc:rsN('mwconc'),mwgrass:rsN('mwgrass'),mwgravel:rsN('mwgravel'),/* รอบ 206: โลกปัจจุบัน คอนกรีต หญ้า กรวด ชุดละ 8 ก้าว */grass:ftN('grass',rsN('st_grass'))")
rep("shm:{set:'sand',r:1,g:.45}};", "shm:{set:'sand',r:1,g:.45},/* รอบ 206: พื้นโลกปัจจุบัน ถนน ทางเท้า ทางม้าลาย ทางเดินในสวน ลาน หญ้า กรวด */mwr:{set:'mwconc',r:1,g:.58},mws:{set:'mwconc',r:1,g:.58},mwx:{set:'mwconc',r:1,g:.58},mwp:{set:'mwconc',r:1,g:.58},mwq:{set:'mwconc',r:1,g:.58},mwg:{set:'mwgrass',r:1,g:.6},mwv:{set:'mwgravel',r:1,g:.56}};")
rep("bridge:'สะพานไม้'};", "bridge:'สะพานไม้',mwr:'ถนนคอนกรีต',mws:'ทางเท้าปูนซีเมนต์',mwx:'ทางม้าลาย',mwp:'ทางเดินปูนในสวน',mwq:'ลานคอนกรีต',mwg:'สนามหญ้า',mwv:'ลานกรวด'};/* รอบ 206: ชื่อพื้นโลกปัจจุบัน */")
rep("window.__SURF={at:surfAt,now:()=>{const sf=surfOf();return(S.fl?'ลอยอยู่เหนือ':'')+surfName(sf,S.x,S.y)}};", "window.__SURF={at:surfAt,now:()=>{const sf=surfOf();return(S.fl?'ลอยอยู่เหนือ':'')+surfName(sf,S.x,S.y)},SURFN};/* รอบ 206: ส่งตารางชื่อพื้นให้ตัวตรวจของโลกปัจจุบัน */")
rep(" const SCNX={tbell:['tbell',.34,90],", " const SCNX={/* รอบ 206: เสียงชีวิตในหมู่บ้านรื่นรมย์ โลกปัจจุบัน */mwcar:['mwcar',.3,60],mwmoto:['mwmoto',.26,90],mwcdoor:['mwcdoor',.3,35],mwlock:['mwlock',.26,35],mwscro:['mwscro',.25,30],mwscrc:['mwscrc',.25,30],tbell:['tbell',.34,90],")
rep("scnPlay,SCN,skPlay3", "scnPlay,SCN,SCNX,skPlay3")
rep("const SCN={c:[['anvil',.22]", "const SCN={mw1:[['mwcar',.35],['mwmoto',.12],['mwcdoor',.15],['mwlock',.1],['mwscro',.14],['mwscrc',.14]],/* รอบ 206: น้ำหนักตั้งต้น ระบบเสียงของโลกปัจจุบันปรับตามเวลาและที่ยืน */c:[['anvil',.22]")
rep("const ZBED={v:['r_lp_breeze_1',.1,0],", "const ZBED={mw1:['r_mwamb_1',.1,0],/* รอบ 206: ลูปสำรองของหมู่บ้านรื่นรมย์ เล่นระหว่างรอลูปประจำเขตในชุด sfx206a.bin */v:['r_lp_breeze_1',.1,0],")
rep("{const q9=window.__Q9BED&&window.__Q9BED(z);if(q9)return q9}", "{const q9=window.__Q9BED&&window.__Q9BED(z);if(q9&&!(z.mw&&!KN.url[q9[0]]))return q9}/* รอบ 206: โลกปัจจุบันเล่นลูปสำรองระหว่างรอชุดเสียงของลูปประจำเขต */")
rep(' n_gen:{bus:\'sfx\',mode:\'long\',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/metal_clink_pocket.ogg"]},',
    ' n_gen:{bus:\'sfx\',mode:\'long\',vol:0.7,urls:["https://actions.google.com/sounds/v1/foley/metal_clink_pocket.ogg"]},\n n_mwgv:{bus:\'sfx\',mode:\'long\',vol:0.6,urls:[]},/* รอบ 206: ประตูมิติสู่โลกปัจจุบันในหมู่บ้านลำธารใส ดังเป็นระยะ (ไฟล์ใหม่ r_mwgate_2) */')
rep("n_gen:['rustle'],", "n_gen:['rustle'],n_mwgv:['r_mwgate_2'],")
rep("   cst:{bpm:84,tr:0,ctr:0,", "   /* รอบ 206: หมู่บ้านรื่นรมย์ โลกปัจจุบัน ทำนองของตัวเอง (หยางฉินสดใส ขลุ่ยเซียว คีย์สูงกว่าทุกที่ กลางวลีที่ขั้นที่สาม) ยังเป็นเครื่องดนตรีจีนโบราณตามกฎหมวด 7 ข้อ 10 */\n"
    "   mwres:{bpm:76,tr:5,ctr:2,arp:'yq',al:7,ah:13,mel:'xiao',ml:8,mh:14,bass:'zheng',perc:'muyu',pp:[.22,0,0,.16,0,.2,0,0],pe:1,bell:0,dens:.5,gl:.1,vol:.8},\n"
    "   cst:{bpm:84,tr:0,ctr:0,")
rep("rjcity:'เมืองหลินเจียง ดาวเหรินเจียน'};", "rjcity:'เมืองหลินเจียง ดาวเหรินเจียน',mwres:'หมู่บ้านรื่นรมย์ โลกปัจจุบัน'};")
rep("if(z&&z.rj)return id==='zrj_tea'?'rjtea':'rjcity';", "if(z&&z.rj)return id==='zrj_tea'?'rjtea':'rjcity';if(z&&z.mw)return 'mwres';/* รอบ 206: โลกปัจจุบันมีทำนองของตัวเอง */")

# ---------- 8) ตัวตรวจเสียงเท้ารอบ 204: เสียงเท้าบนคอนกรีตเป็นเสียงกระทบสั้นตามธรรมชาติของไฟล์ (ก้าวเต็ม 0.12 ถึง 0.13 วินาที ไม่ใช่เศษ) ----------
rep("const LV={},HARD={street77:1,carpet77:1};", "const LV={},HARD={street77:1,carpet77:1,mwconc:1};/* รอบ 206: mwconc = รองเท้าบนคอนกรีตของโลกปัจจุบัน ก้าวเต็มยาว 0.12 ถึง 0.13 วินาที */")

# ---------- 9) เขตของโลกปัจจุบันประกาศล่วงหน้า (ก่อนตัวจัดเสียงชนผนัง ป้ายในคลังเสียงจึงมีชื่อเขต และเซฟที่ออกเกมในโลกปัจจุบันกลับที่เดิมได้เร็ว) ----------
rep("}catch(e){console.error('R200Z',e)}", "}catch(e){console.error('R200Z',e)}\n"
    "try{if(!Z.some(z=>z.id==='mw1'))Z.push({id:'mw1',n:'หมู่บ้านรื่นรมย์ โลกปัจจุบัน',r:[12000,40000,12600,40600],b:0,safe:1,min:0,mw:1})}catch(e){console.error('R206Z',e)}/* รอบ 206: เขตของโลกปัจจุบัน ระบบของโลกอยู่ในบล็อกรอบ 206 ท้ายไฟล์ (src/modern) */")

# ---------- 10) รายการชุดเสียง sfx189: ชุด sfx206a.bin ลูปประจำเขต เสียงชนผนัง ที่มา ----------
tagm = '<script type="application/json" id="sfx189">'
if s.count(tagm) != 1:
    raise SystemExit('หยุด: ไม่พบรายการ sfx189')
mi = s.index(tagm) + len(tagm); mj = s.index('</script>', mi); man = s[mi:mj]; M0 = json.loads(man)
def mrep(old, new):
    global man
    if man.count(old) != 1:
        raise SystemExit('หยุด: รายการ sfx189 พบ %d ที่: %r' % (man.count(old), old[:80]))
    man = man.replace(old, new)
pi = len(M0['packs'])
if pi != 5:
    raise SystemExit('หยุด: ชุดเสียงเดิมไม่ใช่ 5 ชุด')
mrep('{"f":"sfx200a.bin","n":219256,"h":"ad7e8357"}]', '{"f":"sfx200a.bin","n":219256,"h":"ad7e8357"},{"f":"sfx206a.bin","n":%d,"h":"%s"}]' % (BED['len'], BED['h']))
mrep('"beds":{', '"beds":{"mw1":["%s",%d,0,%d,%s,%s,0.0944],' % (BED['name'], pi, BED['len'], repr(BED['loop']), repr(BED['pad'])))
mrep('"by":{', '"by":{"%s":%s,' % (BED['name'], json.dumps(BED['cred'], ensure_ascii=False)))
mrep('"wb192":{"p":{', '"wb192":{"p":{"mw1":[["r_mwwall_1",0.85,0],["r_mwfence_1",0.4,0]],')
mrep('"src192":{', '"src192":{"r_mwwall_1":["ชนผนัง","Kenney Impact Sounds (kenney.nl ใบอนุญาต CC0) Audio/impactWood_heavy_001.ogg รอบ 206"],"r_mwfence_1":["ชนผนัง","Kenney Impact Sounds (kenney.nl ใบอนุญาต CC0) Audio/impactTin_medium_002.ogg รอบ 206"],')
mrep('"v200":{"beds":2,"walls":2}}', '"v200":{"beds":2,"walls":2},"v206":{"beds":1,"walls":1,"files":42}}')
M1 = json.loads(man)
if len(M1['packs']) != 6 or M1['packs'][5]['f'] != 'sfx206a.bin' or M1['beds']['mw1'][1] != 5 or M1['beds']['mw1'][0] != BED['name'] or len(M1['beds']) != len(M0['beds']) + 1 or M1['wb192']['p']['mw1'][0][0] != 'r_mwwall_1' or M1['e'] != M0['e'] or M1['al'] != M0['al']:
    raise SystemExit('หยุด: รายการ sfx189 หลังแก้ไม่ตรงที่คาด')
sig = {}
for k, L in M1['wb192']['p'].items():
    q = '|'.join(sorted(e[0] for e in L))
    if q in sig:
        raise SystemExit('หยุด: ชุดเสียงชนผนังของ mw1 ซ้ำกับ ' + sig[q])
    sig[q] = k
s = s[:mi] + man + s[mj:]
n_edit += 1

# ---------- 11) ไฟล์เสียงใหม่ 42 ไฟล์ ต่อท้ายชุดเสียงหลัก (sfxpack) ลูปสำรองมีจุดวน (l) ----------
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1:
    raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = s.index(tag) + len(tag)
j = s.index('</script>', i)
body = s[i:j]
if not body.rstrip().endswith('}}'):
    raise SystemExit('หยุด: ท้ายชุดเสียงหลักไม่ใช่รูปแบบที่คาด')
k = body.rstrip().rfind('}')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
add = ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN)
body2 = body[:k] + add + body[k:]
P = json.loads(body2)
if len(P) != 973 or any(x not in P for x in NEWN) or P['r_mwamb_1'].get('l') != [0.1, 10.1] or not all(isinstance(P[x]['d'], float) for x in NEWN):
    raise SystemExit('หยุด: ชุดเสียงหลักหลังเพิ่มมี %d เสียง ต้องเป็น 973' % len(P))
s = s[:i] + body2 + s[j:]
n_edit += 1

# ---------- 12) บล็อกโลกปัจจุบัน (รวม 10 ไฟล์จาก src/modern) ต่อท้ายตัวเกม ----------
gtag = '<script type="text/plain" id="game">'
if s.count(gtag) != 1:
    raise SystemExit('หยุด: ไม่พบตัวเกม')
gi = s.index(gtag) + len(gtag); gj = s.index('</script>', gi)
gend = "})()}catch(e){console.error('R204',e);try{bugLog('รอบ 204','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}\n"
if not s[gi:gj].endswith(gend):
    raise SystemExit('หยุด: ท้ายตัวเกมไม่ใช่บล็อกรอบ 204 ตามที่คาด')
s = s[:gj] + BUND + s[gj:]
n_edit += 1

open(dst, 'w', encoding='utf8').write(s)
print('แก้ %d จุด เขียน %s ขนาด %d ไบต์' % (n_edit, dst, len(s.encode('utf8'))))
