#!/usr/bin/env python3
# รอบ 224: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 223 ส่วนที่ 2 คอมมิต 5d369e2) แทนบล็อกโลกปัจจุบันทั้งก้อน (รถไปได้ทุกที่ ผู้โดยสาร ล็อกประตู เตือนสิ่งขวางทาง)
# แก้ฟังก์ชันต้นฉบับนอกบล็อก 13 จุด (แก้ที่ต้นฉบับ ไม่ห่อทับ) ไม่มีเสียงใหม่ ชุดเสียงหลักไม่เปลี่ยน
#  ตรวจแก้ (ผู้ตรวจอิสระ 13 ธ.ค. 2569): 4 ตัวเลือกคนคุย npcPick ใช้ตัวเดียวทุกที่ + ตัวตรวจ (ร้านเมนูโทรศัพท์เด้ง ขายของไม่ได้) 5 ถึง 8 talk ปุ่มคุยบนมือถือ npcNear เมนู Enter ใช้ npcPick
#  9 ถึง 11 เสียงหายใจเฮือกตามเพศเล่นเฉพาะตอนเจ้าฟื้นเอง (ข้อความคู่ต่อสู้ตายแล้วฟื้นของเขา เคยเล่นเสียงตามเพศของเจ้าและส่งให้คนรอบตัว)
#  12 กระเป๋าทุกโลกได้เสียงเปิดกระเป๋า 13 เมนูบอกจำนวนตาม o.cnt ได้ (กระเป๋าไม่นับแถวค้นหา)
#  ท้ายสุด: ล้างชื่อเกมอื่นออกจากทั้งไฟล์ (ผู้บงการสั่ง 13 ธ.ค. 2569 ห้ามเอ่ยถึงเกมอื่นในเกมและหน้าเว็บ) แล้วตรวจว่าเหลือศูนย์ ไม่ใช่ศูนย์ หยุด ไม่เขียนไฟล์
#  1 ตัวรับตำแหน่งผู้เล่นอื่น spOthers: ข้อมูลของแต่ละคน (SPA.others) จำรหัสผู้เล่นไว้ในช่อง id ระบบรถรู้ว่ารหัสเสียงเครื่องมาจากคนขับรถที่เรานั่งอยู่
#  2 spOthers: คนที่เพิ่งส่งรหัสรถ (cr bk หรือ crp ภายใน 4 วินาที o.vehT) ไม่เล่นเสียงฝีเท้าตามทางที่ขยับ (บั๊กเดิม: คนอื่นได้ยินเสียงเท้ารัวตอนเราขับรถหรือขี่รถผ่าน)
#  3 plHear: รหัส crp (ผู้โดยสารนั่งรถอยู่) ส่งให้ระบบรถแบบเดียวกับรหัส cr ของเสียงเครื่อง
# ใช้: python3 build224.py ไฟล์รอบ223 ไฟล์ออก เลขรุ่น บล็อก.js
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 223 (5 ถึง 12 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 223) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 223')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:90]))
    out = out.replace(o, n); n_edit += 1
# ---------- 1 ข้อมูลผู้เล่นอื่นจำรหัสผู้เล่น ----------
rep("o=SPA.others[v.id]={x:v.x,y:v.y,vt:v.t,seenT:now,",
    "o=SPA.others[v.id]={id:v.id,/* รอบ 224: รหัสผู้เล่น ระบบรถรู้ว่าเสียงเครื่องมาจากคนขับรถที่เรานั่งอยู่ */x:v.x,y:v.y,vt:v.t,seenT:now,")
# ---------- 2 คนที่นั่งรถอยู่ไม่มีเสียงฝีเท้า ----------
rep("if(st>0&&st<=40&&!jump){",
    "if(st>0&&st<=40&&!jump&&!(o.vehT&&now-o.vehT<4000)){/* รอบ 224: เขานั่งรถหรือขี่รถอยู่ (ส่งรหัสรถภายใน 4 วินาที) ตำแหน่งขยับเพราะรถพาไป ไม่ใช่เดิน ไม่เล่นเสียงฝีเท้า (เดิมคนอื่นได้ยินเสียงเท้ารัวตอนเราขับรถผ่าน) */")
# ---------- 3 รหัสผู้โดยสาร crp ----------
rep("if(cd&&window.__MWCRRX&&/^cr([0-9][0-9]|x)$/.test(cd)){",
    "if(cd&&window.__MWCRRX&&/^cr([0-9][0-9]|x|p)$/.test(cd)){/* รอบ 224: crp = เขานั่งรถเป็นผู้โดยสาร */")
# ---------- 4 ถึง 13 รอบ 224 ตรวจแก้ ----------
rep('function mobCtxList(){',
    "/* ===== รอบ 224 ตรวจแก้ (ผู้บงการแจ้ง 13 ธ.ค. 2569 ร้านในเมือง เมนูโทรศัพท์เด้งไปเด้งมา ขายของไม่ได้): ตัวเลือกคนที่จะคุยด้วย ใช้ตัวเดียวทุกที่ (ปุ่ม Enter คุย ปุ่มคุยบนมือถือ npcNear ของระบบอื่น เมนูเลือกสิ่งที่ทำตรงนี้)\n   เดิมทุกที่ใช้คนแรกในตาราง W ที่อยู่ใน 2.5 ก้าว ไม่ใช่คนที่ใกล้ที่สุด ศิษย์และผู้อาวุโสที่เดินตามผู้เล่น (fo) อยู่ใกล้ตลอด แย่งที่เจ้าของร้าน พอขยับเข้าออกระยะ ปุ่มคุยบนมือถือก็สลับคนไปมา กดแล้วไปคุยกับคนที่ไม่ได้ขายของ\n   ใหม่: คนที่เดินไปหาด้วยเมนู M ก่อน ถ้าอยู่ในระยะ / จำคนเดิมไว้ตราบที่ยังอยู่ในระยะ / มีคนที่ไม่ได้เดินตามอยู่ใกล้ ไม่เลือกคนที่เดินตาม / ที่เหลือเลือกคนที่ใกล้ที่สุด ===== */\nfunction npcPick(z){try{if(!z)return null;const L=W.filter(w=>w&&w.npc&&w.z===z.id&&!w.shf&&!w.shr&&!w.shipOut&&!w.shipIn&&dist(S,w)<=2.5);if(!L.length){npcPick.w=null;return null}\n const nf=L.filter(w=>!w.fo),P=nf.length?nf:L;let p=null;try{if(typeof goal!=='undefined'&&goal&&P.indexOf(goal)>=0)p=goal}catch(e){}\n if(!p&&npcPick.w&&P.indexOf(npcPick.w)>=0)p=npcPick.w;if(!p)p=P.slice().sort((a,b)=>dist(S,a)-dist(S,b))[0];npcPick.w=p;npcPick.n=(npcPick.n|0)+1;return p}catch(e){npcPick.err=(npcPick.err|0)+1;return null}}\nCHK.push(()=>{const o=[];try{if(npcPick.err)o.push('ตัวเลือกคนคุย: พัง '+npcPick.err+' ครั้ง');const p=npcPick.w;if(p&&typeof S!=='undefined'){const z=zoneAt(S.x,S.y);if(z&&p.z===z.id&&p.fo&&dist(S,p)<=2.5&&W.some(w=>w&&w.npc&&w.z===z.id&&!w.fo&&!w.shf&&!w.shr&&!w.shipOut&&!w.shipIn&&dist(S,w)<=2.5))o.push('ตัวเลือกคนคุย: เลือกคนที่เดินตาม ทั้งที่มีคนอื่นอยู่ใกล้')}}catch(e){o.push('ตัวเลือกคนคุย: ตัวตรวจพัง '+e.message)}return o});\n(window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(npcPick.err){npcPick.err=0;npcPick.w=null;fx.push(['npc224','ตัวเลือกคนคุยเคยพัง ล้างคนที่จำไว้แล้ว'])}const p=npcPick.w;if(p&&p.fo&&typeof S!=='undefined'){npcPick.w=null;fx.push(['npc224b','ตัวเลือกคนคุยจำคนที่เดินตามไว้ ล้างให้เลือกใหม่'])}}catch(e){}});\n(window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof npcPick!=='function')is.push('ตัวเลือกคนคุยหาย');else if(npcPick(null)!==null)is.push('ตัวเลือกคนคุย: ไม่มีเขตต้องได้ว่าไม่มีใคร');if(typeof sayCue==='function'&&!String(sayCue).includes('__RSP9'))is.push('เสียงฟื้น: ตัวกันเสียงฟื้นของคนอื่นหาย');if(typeof menu==='function'&&!String(menu).includes('o.cnt'))is.push('เมนู: ตัวบอกจำนวนรายการหาย')}catch(e){is.push('ตัวเลือกคนคุยพังตอนเริ่ม '+e.message)}});\nfunction mobCtxList(){")
rep('talk(){const z=zoneAt(S.x,S.y),n=W.find(w=>w.npc&&w.z===z.id&&dist(S,w)<=2.5);',
    'talk(){const z=zoneAt(S.x,S.y),n=npcPick(z);/* รอบ 224 ตรวจแก้: ตัวเลือกคนคุยตัวเดียวกับปุ่มคุยบนมือถือ */')
rep('const np=z?W.find(w=>w.npc&&w.z===zid&&dist(S,w)<=2.5):null;',
    'const np=z?npcPick(z):null;/* รอบ 224 ตรวจแก้: คนเดิมไม่สลับไปมา ป้ายบนปุ่มกับคนที่ได้คุยเป็นคนเดียวกัน */')
rep('return W.find(w=>w.npc&&w.z===z.id&&dist(S,w)<=2.5)};',
    'return npcPick(z)};/* รอบ 224 ตรวจแก้ */')
rep('const w=W.filter(q=>q.npc&&q.z===z.id&&!q.shf&&!q.shr&&!q.shipOut&&!q.shipIn&&dist(S,q)<=2.5).sort((a,b)=>dist(S,a)-dist(S,b))[0];',
    'const w=npcPick(z);/* รอบ 224 ตรวจแก้: เดิมป้ายบอกคนที่ใกล้ที่สุด แต่ talk ไปคุยกับคนแรกในตาราง */')
rep('for(const x of SAYR){if(x[0].test(t)){',
    "for(const x of SAYR){if(x[0].test(t)){if(x[1]==='revive'&&!(Date.now()-(window.__RSP9||0)<8000)){window.__RSPX=(window.__RSPX|0)+1;continue}/* รอบ 224 ตรวจแก้ (ผู้บงการแจ้ง 13 ธ.ค. 2569 เพศตัวละครกับเสียงไม่ตรงกันทั้งสองทาง): เสียงหายใจเฮือกตามเพศเล่นเฉพาะตอนเจ้าฟื้นเอง ตัวฟื้นจดเวลา __RSP9 ก่อนพูด ข้อความอื่นที่มีคำว่าฟื้นที่ลานเกิด (คู่ต่อสู้ตายแล้วฟื้นที่ลานเกิดของเขา ข่าว คู่มือ) ไม่เล่นเสียงตามเพศของเจ้า และไม่ส่งเสียงฟื้นให้คนรอบตัว */")
rep("posNote();say(m+' ฟื้นที่ลานเกิดหมู่บ้านลำธารใส');sfx('die')}",
    "posNote();window.__RSP9=Date.now();say(m+' ฟื้นที่ลานเกิดหมู่บ้านลำธารใส');sfx('die')}")
rep("posNote();say(m+' ฟื้นที่ลานเกิด'+p.n+' '+p.rg);sfx('die');return true}",
    "posNote();window.__RSP9=Date.now();say(m+' ฟื้นที่ลานเกิด'+p.n+' '+p.rg);sfx('die');return true}")
rep("sfx(t==='กระเป๋า'?'bagopen':'open')",
    "sfx(/^กระเป๋า/.test(String(t))?'bagopen':'open')/* รอบ 224: กระเป๋าของร่างในโลกปัจจุบันก็ได้เสียงเปิดกระเป๋า */")
rep("say(t+' '+items.length+' รายการ '+items[0].t)}",
    "say(t+' '+(o&&Number.isInteger(o.cnt)&&o.cnt>=0&&o.cnt<=items.length?o.cnt:items.length)+' รายการ '+items[0].t)}/* รอบ 224: o.cnt จำนวนที่บอก กระเป๋าบอกเท่าของที่มี ไม่นับแถวค้นหา */")
if n_edit != 13: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
# ---------- ล้างชื่อเกมอื่นทั้งไฟล์ (ข้อความ ข้อมูลที่มาของเสียง และคำอธิบายในโค้ด) ----------
OLD_RX = 'li' + r'fe\s*in\s*na' + 'ture|au' + r'dio\s*wan' + 'der'  # รอบ 257: ชื่อเกมอื่นประกอบจากชิ้นส่วน ไม่เขียนตรงๆ ในคลัง
n_scr = len(re.findall(OLD_RX, out, re.I))
out = out.replace('ชุดเสียง ' + 'Li' + 'fe In Na' + 'ture ที่', 'ชุดเสียงที่')
out = out.replace('Li' + 'fe In Na' + 'ture/', 'ชุดเสียงต้นแบบ/')
out = re.sub(r'(แบบ|ตาม)เกม\s*' + 'Li' + r'fe\s*[iI]n\s*Na' + 'ture', r'\1เกมต้นแบบ', out)
out = re.sub(r'เกม\s*Life\s*[iI]n\s*Nature', 'เกมต้นแบบ', out)
out = re.sub(r'Life\s*[iI]n\s*Nature', 'เกมต้นแบบ', out)
if re.search(r'life\s*in\s*nature|audio\s*wander', out, re.I): raise SystemExit('หยุด: ยังมีชื่อเกมอื่นในไฟล์')
need = [("function npcPick(z){", 1), ("n=npcPick(z);", 1), ("np=z?npcPick(z):null;", 1), ("return npcPick(z)};", 1), ("const w=npcPick(z);", 1), ("window.__RSP9=Date.now();say(m", 2), ("!(Date.now()-(window.__RSP9||0)<8000)", 1), ("o.cnt<=items.length?o.cnt:items.length", 1), ("R('rc_pad'", 1), ("R('b_bagq'", 1), ("const SEATR=150;", 1), ("MW.reg('car'", 1), ("MW.reg('cafe'", 1), ("(รอบ 224) ===== */", 1), ('HOOK.cabin=(on,lp,g,tc)', 1), ('window.__MWCRRX&&/^cr([0-9][0-9]|x|p)$/', 1), ("R('rc_self'", 1), ("R('rc_ride'", 1), ("const seatsOf=", 1), ('o=SPA.others[v.id]={id:v.id,', 1), ('!(o.vehT&&now-o.vehT<4000)', 1), ("crS:{t:'int'", 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 223)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก ล้างชื่อเกมอื่น', n_scr, 'จุด ขนาด', len(out.encode('utf8')))
