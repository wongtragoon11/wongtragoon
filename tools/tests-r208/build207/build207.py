#!/usr/bin/env python3
# รอบ 207: สคริปต์แก้ index.html ของรอบ 206 เป็นรอบ 207 (ร่างคนธรรมดาในโลกมนุษย์ รถวิ่งบนถนน บรรยากาศดังขึ้น เสียงกรวดก้าวเดี่ยว เสียงเท้าแยกพื้น เอาโต๊ะแลกเงินออก)
# ใช้: python3 build207.py ไฟล์รอบ206 ไฟล์ออก เลขรุ่น out/bundle207.js out/entries207.json out/credit207.json out/foot207.json
# ทุกจุดแทนข้อความที่ต้องพบตามจำนวนที่ระบุพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ (แบบเดียวกับ build206.py)
# จุดแก้ของตัวเกมเดิมทำเฉพาะส่วนก่อนบล็อกโลกปัจจุบัน (บล็อกรอบ 206 ถูกแทนด้วยบล็อกใหม่ทั้งก้อน ข้อความในบล็อกเก่าจึงไม่นับ)
import sys, json, re
src, dst, build, bundf, entf, credf, footf = sys.argv[1:8]
s = open(src, encoding='utf8').read()
ENT = json.load(open(entf, encoding='utf8'))
CRED = json.load(open(credf, encoding='utf8'))
FOOT = json.load(open(footf, encoding='utf8'))
BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower():
    raise SystemExit('หยุด: บล็อกโลกปัจจุบันมีข้อความปิดแท็ก script')
n_edit = 0

# ---------- แยกส่วน: ตัวเกมก่อนบล็อกโลกปัจจุบัน / บล็อกรอบ 206 / ส่วนท้าย ----------
gtag = '<script type="text/plain" id="game">'
if s.count(gtag) != 1:
    raise SystemExit('หยุด: ไม่พบตัวเกม')
B0 = '/* ===== รอบ 206 (5 ถึง 6 ธ.ค. 2569 ผู้บงการสั่ง "ทำโลกใบต่อไปคือโลกปัจจุบัน'
B1 = '/* ===== จบรอบ 206 โลกปัจจุบัน ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1:
    raise SystemExit('หยุด: ไม่พบหัวหรือท้ายบล็อกโลกปัจจุบันรอบ 206')
bi = s.index(B0); bj = s.index(B1) + len(B1)
gi = s.index(gtag) + len(gtag); gj = s.index('</script>', gi)
if not (gi < bi < bj <= gj):
    raise SystemExit('หยุด: บล็อกโลกปัจจุบันไม่อยู่ในตัวเกม')
head, old, tail = s[:bi], s[bi:bj], s[bj:]

def rep(old_, new_, n=1, where='head'):
    global head, tail, n_edit
    t = head if where == 'head' else tail
    c = t.count(old_)
    if c != n:
        raise SystemExit('หยุด: พบ %d ที่ ต้องการ %d ที่ (%s): %r' % (c, n, where, old_[:120]))
    t = t.replace(old_, new_)
    if where == 'head': head = t
    else: tail = t
    n_edit += 1

HW = "window.__MW&&window.__MW.hw&&window.__MW.hw()"
HK = "window.__MW&&window.__MW.hwKey&&window.__MW.hwKey"

# ---------- 1) เลขรุ่น ----------
rep('<meta name="ipo-build" content="1796506746981">', '<meta name="ipo-build" content="%s">' % build)

# ---------- 2) ตัวรับปุ่ม handle: ถามระบบร่างคนธรรมดาก่อนทำคำสั่ง (คีย์บอร์ด แผงปุ่มสัมผัส เมนูโทรศัพท์ ผ่านทางนี้ทางเดียว) ----------
rep("if(dg!=null){const i=dg==='0'?9:+dg-1;try{if(window.__SLOTKEY&&window.__SLOTKEY(i))return}catch(e){}lastSlot=i;warned=0;useSlot(i);rl=null;return}",
    "if(dg!=null){if(" + HK + "('slot'))return;/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่มีวิชา */const i=dg==='0'?9:+dg-1;try{if(window.__SLOTKEY&&window.__SLOTKEY(i))return}catch(e){}lastSlot=i;warned=0;useSlot(i);rl=null;return}")
rep("if(act){if(!['left','right','radar'].includes(act))rl=null;A[act]();render()}}\ndocument.addEventListener('keydown',e=>{if(mode==='input')return;",
    "if(act){if(!['left','right','radar'].includes(act))rl=null;if(" + HK + "(act)){render();return}/* รอบ 207: คำสั่งของโลกผู้ฝึกตนปิดในโลกมนุษย์ กระเป๋า ร่างกาย ข้อมูลตัวละครใช้ของร่างคนธรรมดาแทน */A[act]();render()}}\nHOOK.handle0=handle;/* รอบ 207: ตัวรับปุ่มต้นฉบับ (ก่อนตัวห่อรหัสผู้ดูแลของรอบ 193) ให้ตัวตรวจของระบบร่างคนธรรมดาอ่านได้ */\ndocument.addEventListener('keydown',e=>{if(mode==='input')return;")
rep("try{A[act]();render()}catch(e){say('ปิดเมนู')}return}",
    "try{if(!(" + HK + "(act)))A[act]();render()}catch(e){say('ปิดเมนู')}return}")
rep("else if(act==='info'||act==='hp'||act==='pos'){try{A[act]()}catch(e){bugLog('ปุ่มในเมนู',act+' '+(e&&e.message))}return}",
    "else if(act==='info'||act==='hp'||act==='pos'){try{if(!(" + HK + "(act)))A[act]()}catch(e){bugLog('ปุ่มในเมนู',act+' '+(e&&e.message))}return}")

# ---------- 3) ร่างคนธรรมดา: ความเร็วเดิน เสียงเกราะ ----------
rep("const spdMul=()=>(S.boat&&S.fl&&I[S.boat]&&I[S.boat].spd)?",
    "const spdMul=()=>(" + HW + ")?1:/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่มีลมปราณหนุนเท้า ไม่มียันต์ เดินความเร็วปกติ */(S.boat&&S.fl&&I[S.boat]&&I[S.boat].spd)?")
rep("const heavyArmor=()=>{const a=S.arm&&I[S.arm];return !!(a&&/เหล็ก|หยก|เกล็ด|ศิลา/.test(a.n))};",
    "const heavyArmor=()=>{if(" + HW + ")return false;/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่ได้สวมเกราะของโลกผู้ฝึกตน */const a=S.arm&&I[S.arm];return !!(a&&/เหล็ก|หยก|เกล็ด|ศิลา/.test(a.n))};HOOK.hvArm=heavyArmor;")

# ---------- 4) นั่งสมาธิ เหาะ ใช้วิชา (ข้อความใหม่ตามกฎร่างคนธรรมดา ดาวเหรินเจียนนั่งสมาธิไม่ได้แล้ว) ----------
rep("med(){if(window.__MW&&window.__MW.here()){S.med=false;return say('โลกปัจจุบันไม่มีปราณให้โคจร นั่งสมาธิไม่ได้')}/* รอบ 206 */",
    "med(){if(" + HW + "){S.med=false;return say(window.__MW.hwTxt('med'))}/* รอบ 206 207: ร่างคนธรรมดาในโลกมนุษย์ทั้งสองใบไม่มีลมปราณ นั่งสมาธิไม่ได้ */")
rep("if(window.__RJ200&&window.__RJ200.at())return say('ปราณบนดาวเหรินเจียนเบาบางเกินไป เหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 200 */if(window.__MW&&window.__MW.here())return say('โลกปัจจุบันไม่มีปราณ เหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 206 */",
    "if(window.__RJ200&&window.__RJ200.at())return say('ร่างคนธรรมดาบนดาวเหรินเจียนเหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 200 207 */if(window.__MW&&window.__MW.here())return say('ร่างคนธรรมดาในโลกปัจจุบันเหาะไม่ได้ ขี่กระบี่ไม่ได้ ต้องเดินเท้า');/* รอบ 206 207 */")
rep("if(window.__RJ200&&window.__RJ200.at()){if(!quiet)say('ปราณบนดาวเหรินเจียนเบาบางเกินไป ใช้วิชาไม่ได้');return 0}/* รอบ 200 */if(window.__MW&&window.__MW.here()){if(!quiet)say('โลกปัจจุบันไม่มีปราณ ใช้วิชาไม่ได้');return 0}/* รอบ 206 */",
    "if(window.__RJ200&&window.__RJ200.at()){if(!quiet)say('ร่างคนธรรมดาบนดาวเหรินเจียนไม่มีวิชา');return 0}/* รอบ 200 207 */if(window.__MW&&window.__MW.here()){if(!quiet)say('ร่างคนธรรมดาในโลกปัจจุบันไม่มีวิชา');return 0}/* รอบ 206 207 */")

# ---------- 5) ผู้ติดตาม สัตว์อสูร: รออยู่ในโลกผู้ฝึกตนทั้งสองโลกมนุษย์ ----------
rep("if(airM()||(window.__MW&&window.__MW.here()))return;/* รอบ 206: ผู้ติดตามรออยู่โลกผู้ฝึกตน ไม่ข้ามประตูมิติ */",
    "if(airM()||(" + HW + "))return;/* รอบ 206 207: ผู้ติดตามรออยู่โลกผู้ฝึกตน ไม่ตามเข้าโลกมนุษย์ (โลกปัจจุบันและดาวเหรินเจียน) */")
rep("else if(!airM()&&!(window.__MW&&window.__MW.here()))foAdd(n,p)})}",
    "else if(!airM()&&!(" + HW + "))foAdd(n,p)})}")
rep("function summon(p){if(window.__MW&&window.__MW.here())return say('สัตว์อสูรออกจากแหวนในโลกปัจจุบันไม่ได้ ปราณที่นี่เหือดแห้ง');/* รอบ 206 */",
    "function summon(p){if(" + HW + ")return say(window.__MW.hwTxt('sum'));/* รอบ 206 207: ร่างคนธรรมดาในโลกมนุษย์เรียกสัตว์อสูรไม่ได้ */")
rep("if(PT.ride){o.hid=1;o.x=S.x;o.y=S.y;o.z=zid();idleLife(p,o,now,S.x,S.y,1);",
    "if(" + HW + "){if(PT.ride)dismount(1);o.hid=1;o.mt=now+1000;return}/* รอบ 207: เจ้าอยู่ในร่างคนธรรมดาของโลกมนุษย์ สัตว์อสูรรอในโลกผู้ฝึกตน ไม่ตามมา ไม่ส่งเสียง กลับไปแล้วออกมาข้างตัวเหมือนเดิม */if(PT.ride){o.hid=1;o.x=S.x;o.y=S.y;o.z=zid();idleLife(p,o,now,S.x,S.y,1);")
rep("put:()=>{if(S.petOut)unsummon(1)},",
    "put:()=>{if(S.petOut)unsummon(1)},down:()=>{if(PT.ride)dismount(1)},riding:()=>!!PT.ride,vis:()=>!!(S.petOut&&PT.o&&!PT.o.hid),hide:()=>{if(PT.ride)dismount(1);if(PT.o)PT.o.hid=1},/* รอบ 207: ให้ระบบร่างคนธรรมดาลงจากหลังและซ่อนสัตว์อสูรได้โดยไม่เก็บเข้าแหวน */")

# ---------- 6) เรดาร์ผู้เล่น P: คนที่อยู่ในร่างคนธรรมดาไม่มีฉายาของโลกผู้ฝึกตน ----------
rep("const who=v=>(v.npc?v.n:(()=>{try{return HOOK.ttlN?HOOK.ttlN(v.id,v.n):v.n}catch(e){return v.n}})())",
    "const who=v=>(v.npc?v.n:(()=>{try{return HOOK.ttlN&&!(window.__MW&&window.__MW.hwAt&&window.__MW.hwAt(v.x,v.y))?HOOK.ttlN(v.id,v.n):v.n}catch(e){return v.n}})())/* รอบ 207: คนที่อยู่ในร่างคนธรรมดาของโลกมนุษย์ไม่มีฉายาของโลกผู้ฝึกตน */")

# ---------- 7) ที่แลกเงิน: ตัวตรวจรอบ 100 ไม่นับเขตของโลกมนุษย์ / เอาโต๊ะแลกเงินบนดาวเหรินเจียนออก ----------
rep("const EXT100=z=>!!(z&&z.safe&&!z.inn&&!/^(bd_|ps_)/.test(z.id||'')&&",
    "const EXT100=z=>!!(z&&z.safe&&!z.inn&&!z.rj&&!z.mw&&/* รอบ 207: โลกมนุษย์ไม่มีที่แลกเงินของโลกผู้ฝึกตน (ผู้บงการสั่ง 6 ธ.ค. 2569) */!/^(bd_|ps_)/.test(z.id||'')&&")
rep(" /* โต๊ะแลกเงินตราของโลกผู้ฝึกตน (กฎรอบ 100: ทุกเมืองต้องมีที่แลกเงิน) ใช้เมนูแลกเงินเดิม ไม่เกี่ยวกับอีแปะ */\n try{const xw={z:ZC,n:'โต๊ะแลกเงินตราโลกผู้ฝึกตน เฒ่าเฉียนแห่งสมาคมการค้าข้ามโลก',x:X0+296,y:Y0+306,npc:'exch',rj200:1};W.push(xw);PT.push(xw)}catch(e){er('โต๊ะแลกเงิน',e)}\n",
    " /* รอบ 207: เอาโต๊ะแลกเงินตราโลกผู้ฝึกตนออก (ผู้บงการสั่ง 6 ธ.ค. 2569 โลกมนุษย์ไม่มีของที่เกี่ยวกับเทพเซียน ไม่มีตู้หรือโต๊ะแลกเงินไม่ว่าอยู่โลกไหน) */\n")

# ---------- 8) ดาวเหรินเจียน: กระเป๋าและแรงกายของร่างคนธรรมดา ข้อความตามกฎใหม่ ----------
rep("const earn=(o,n)=>{o.cash=Math.min(1e9,o.cash+Math.max(0,Math.floor(n)))};",
    "const earn=(o,n)=>{o.cash=Math.min(1e9,o.cash+Math.max(0,Math.floor(n)))};\n"
    " /* รอบ 207: กระเป๋าและแรงกายของร่างคนธรรมดาบนดาวนี้ ระบบร่างคนธรรมดาอ่านไปบอกตอนกด I และ H (อ่านอย่างเดียว ไม่แก้ของ) */\n"
    " Q.bag=()=>{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))return [];const L=['เงิน '+NF(o.cash)+' '+CUR];GK.forEach(k=>{const n=o.g&&o.g[k];if(n>0&&GN[k])L.push(GN[k][0]+' '+NF(n)+' '+GN[k][1])});STK.forEach(k=>{const n=o.stock&&o.stock[k];if(n>0&&SN[k])L.push(SN[k]+' เหลือ '+NF(n))});if(o.robe)L.push('สวมชุดผ้าไหมปักลายอยู่');return L};\n"
    " Q.body=()=>{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))return '';return 'แรงกาย '+NF(stUp(o))+' จาก 100'};")
rep("const LORE='ดาวเหรินเจียนคือดาวของปุถุชน ปราณเบาบางจนผู้ฝึกตนใช้พลังไม่ได้ ผู้คนที่นั่นอยู่ด้วยฝีมือและการค้า บนดาวนั้นเหาะไม่ได้ ใช้วิชาไม่ได้ นั่งสมาธิได้แค่อัตราพื้นฐานเหมือนหมู่บ้าน หินวิญญาณซื้อของไม่ได้ ต้องหาเงิน'+CUR+'ด้วยอาชีพ';",
    "const LORE='ดาวเหรินเจียนคือดาวของปุถุชน ผู้คนที่นั่นอยู่ด้วยฝีมือและการค้า ใครก้าวผ่านค่ายกลไป วิญญาณจะเข้าไปอยู่ในร่างคนธรรมดาของดาวนั้น ไม่มีวิชา ไม่มีลมปราณ เหาะไม่ได้ นั่งสมาธิไม่ได้ ของ เงิน และสัตว์อสูรของโลกผู้ฝึกตนติดตัวไปไม่ได้ ต้องหาเงิน'+CUR+'ด้วยอาชีพ กลับมาแล้วทุกอย่างของเจ้าคืนครบเหมือนเดิม';/* รอบ 207 */")
rep("' ปราณรอบตัวเบาบางจนใช้วิชาไม่ได้ กดขีดกลางเปิดสมุดอาชีพ')",
    "' วิญญาณของเจ้าอยู่ในร่างคนธรรมดาของดาวนี้ ไม่มีวิชา ของของโลกผู้ฝึกตนรออยู่ครบ กด I ดูกระเป๋าของร่างนี้ กดขีดกลางเปิดสมุดอาชีพ')")
rep("'แสงค่ายกลกลืนร่างเจ้า เจ้ากลับมายืนข้างแท่นค่ายกลในหมู่บ้านลำธารใส ปราณกลับมาไหลเวียนตามเดิม'",
    "'แสงค่ายกลกลืนร่างเจ้า เจ้ากลับมายืนข้างแท่นค่ายกลในหมู่บ้านลำธารใส วิญญาณกลับเข้าร่างผู้ฝึกตน ปราณ วิชา และของทุกอย่างกลับมาครบเหมือนเดิม'")
rep("'บนดาวนี้ปราณเบาบาง เหาะไม่ได้ ใช้วิชาไม่ได้ นั่งสมาธิได้แค่อัตราพื้นฐานเหมือนหมู่บ้าน ไม่มีอสูร ทั้งดาวเป็นเขตปลอดภัย ใช้เงิน'",
    "'บนดาวนี้เจ้าอยู่ในร่างคนธรรมดา ไม่มีวิชา เหาะไม่ได้ นั่งสมาธิไม่ได้ ของ สัตว์อสูร และผู้ติดตามของโลกผู้ฝึกตนรออยู่ครบ กด I ดูกระเป๋าของร่างนี้ ไม่มีอสูร ทั้งดาวเป็นเขตปลอดภัย ใช้เงิน'")
# คู่มือ U ของดาวเหรินเจียนเคยบอกว่ามีโต๊ะแลกเงินข้างลานค่ายกล (เอาออกแล้ว ต้องไม่บอกสิ่งที่ไม่มีจริง บั๊ก B207-09)
rep("'ข้างลานค่ายกลมีโต๊ะแลกเงินตราของโลกผู้ฝึกตน แลกเหรียญและหินวิญญาณกันเองได้เหมือนเมืองอื่น แต่ไม่รับแลกเป็น'+CUR",
    "'บนดาวนี้ไม่มีที่แลกเงินตราของโลกผู้ฝึกตน เงิน'+CUR+'ใช้ได้บนดาวนี้เท่านั้น เหรียญทองและหินวิญญาณของเจ้ารออยู่ในโลกผู้ฝึกตน'")
# ตัวเพิ่มแต้มจากสมาธิ (ทุกทางของแต้มสมาธิเข้าฟังก์ชันนี้ตั้งแต่รอบ 183): ในโลกมนุษย์ไม่เพิ่มแต้ม แม้สถานะนั่งสมาธิจะโผล่มาจากทางไหนก็ตาม (บั๊ก B207-10)
rep("function medAdd183(g,k){g=+g;if(!Number.isFinite(g)||g===0)return;S.exp+=g;",
    "function medAdd183(g,k){g=+g;if(!Number.isFinite(g)||g===0)return;try{if(window.__MW&&window.__MW.hw&&window.__MW.hw()){MED183.hwBlk=(MED183.hwBlk||0)+1;return}}catch(e){}/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่ได้แต้มฝึกฝนจากสมาธิ ของของโลกผู้ฝึกตนต้องเท่าเดิมตลอดเวลาที่อยู่ในโลกมนุษย์ (กฎหมวด 34) */S.exp+=g;")

# ---------- 9) เสียง: ตัวเล่นเสียงเคลื่อนที่ (รถ) ชั้นลูป ตัวเล่นเสียงชีวิตของโลกปัจจุบัน ลูปสำรองดังขึ้น ----------
rep("/* รอบที่ 5: ไม่เปลี่ยนความเร็วลูปเสียง */",
    "/* รอบที่ 5: ไม่เปลี่ยนความเร็วลูปเสียง */HOOK.bedSet=bedSet;/* รอบ 207: ชั้นลูปเสียงจราจรของโลกปัจจุบันใช้ตัวจัดชั้นลูปเดียวกับน้ำและบรรยากาศ */")
rep("const scnPlay=(ev,zid)=>{const c=waCtx();",
    "/* รอบ 207: ต้นเสียงเคลื่อนที่ตามทางที่ผู้เรียกกำหนด (รถวิ่งตามช่องจราจรในโลกปัจจุบัน) วิธีเดียวกับม้าวิ่งผ่าน: คิดความดัง ซ้ายขวา และความทึบทุก 0.1 วินาทีจากตำแหน่งจริง\n"
    "   pos(t) คืนพิกัด [x,y] ของวินาทีที่ t ในไฟล์ หรือ null (ยังไม่เข้าแผนที่หรือออกไปแล้ว = เงียบ) คืนความยาวที่เล่น หรือ 0 ถ้าไม่ได้เล่น (ไม่ได้ยินตลอดทาง เสียงเต็ม ยังถอดรหัสไม่เสร็จ) */\n"
    "  const MVE={n:0,err:0,far:0};HOOK.MVE=MVE;\n"
    "  HOOK.mvEmit=(n,pos,o)=>{try{o=o||{};const c=waCtx();if(!c||!n||typeof pos!=='function')return 0;if(!KN.buf[n]){knWant([n],1);return 0}vmCount(c);if(VM.amb>=2||VM.n>=18){VM.drop++;return 0}\n"
    "   const B=KN.buf[n],off=KN.off[n]||0,TT=Math.max(.3,B.duration-off),R=o.R>0?o.R:60,G=(o.g>0?o.g:.5)*medCur,bn=o.bus||'amb';let on=0;const pts=[];\n"
    "   for(let i=0;i<=Math.ceil(TT*10);i++){const t=Math.min(TT,i/10),q=pos(t),sp9=q&&Number.isFinite(q[0])&&Number.isFinite(q[1])?spOf(q[0],q[1],R):null,g=sp9?Math.min(1.2,G*sp9.g):0;if(g>.003)on++;pts.push([t,g,sp9?sp9.pan:null,sp9&&sp9.lp?sp9.lp:20000])}\n"
    "   if(!on){MVE.far++;return 0}const s=c.createBufferSource(),gg=c.createGain(),f=c.createBiquadFilter(),pn=c.createStereoPanner?c.createStereoPanner():null,T0=c.currentTime+.03;s.buffer=B;f.type='lowpass';\n"
    "   pts.forEach((p,i)=>{const tt=T0+p[0];if(i===0){gg.gain.setValueAtTime(p[1],tt);if(pn)pn.pan.setValueAtTime(p[2]==null?0:p[2],tt);f.frequency.setValueAtTime(p[3],tt)}else{gg.gain.linearRampToValueAtTime(p[1],tt);if(pn&&p[2]!=null)pn.pan.linearRampToValueAtTime(p[2],tt);f.frequency.linearRampToValueAtTime(p[3],tt)}});\n"
    "   gg.gain.linearRampToValueAtTime(0,T0+TT+.05);s.connect(gg);gg.connect(f);let last=f;if(pn){f.connect(pn);last=pn}last.connect(busIn(c,bn));\n"
    "   const rec={s,g:gg,end:T0+TT+.1,amb:true,bus:bn,grp:MAPC.g,val:0};s.onended=()=>{VM.live.delete(rec);[s,gg,f,pn].forEach(x=>{try{if(x)x.disconnect()}catch(e){}})};\n"
    "   try{s.start(T0,off);s.stop(T0+TT+.1)}catch(e){MVE.err++;return 0}VM.live.add(rec);KN.use[n]=Date.now();MVE.n++;return TT}catch(e){MVE.err++;return 0}};\n"
    "  CHK.push(()=>{const o=[];if(MVE.err>3)o.push('เสียงเคลื่อนที่: เริ่มเสียงไม่สำเร็จ '+MVE.err+' ครั้ง');return o});(window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(MVE.err>3){MVE.err=0;fx.push(['mve207','ล้างตัวนับเสียงเคลื่อนที่เริ่มไม่สำเร็จ'])}});\n"
    "  const scnPlay=(ev,zid)=>{const c=waCtx();")
rep("if(SCNX[ev]){const a9=SCNX[ev];ok=scnOne(a9[0],a9[1],a9[2])}",
    "if(/^mw/.test(ev)&&window.__MW&&typeof window.__MW.scnPlay==='function'){ok=!!window.__MW.scnPlay(ev)}/* รอบ 207: เสียงชีวิตของโลกปัจจุบันเกิดที่บ้านจริง เสียงรถอยู่ตัวจัดตารางรถ ไม่สุ่มลอยรอบตัว */else if(SCNX[ev]){const a9=SCNX[ev];ok=scnOne(a9[0],a9[1],a9[2])}")
rep("const ZBED={mw1:['r_mwamb_1',.1,0],/* รอบ 206: ลูปสำรองของหมู่บ้านรื่นรมย์ เล่นระหว่างรอลูปประจำเขตในชุด sfx206a.bin */",
    "const ZBED={mw1:['r_mwamb_1',.3,0],/* รอบ 206: ลูปสำรองของหมู่บ้านรื่นรมย์ เล่นระหว่างรอลูปประจำเขตในชุด sfx206a.bin (รอบ 207 ดังขึ้น 10 เดซิเบล ผู้บงการ: บรรยากาศเบาเกินไป) */")

# ---------- 10) ชุดเสียงเท้า พื้น ชื่อพื้น (ตามไฟล์ foot207.json: ชุดใหม่ และพื้นที่เปลี่ยนชุด) ----------
SETS = FOOT.get('sets', {})          # ชุดใหม่ {ชื่อชุด: จำนวนไฟล์}
SURF = FOOT.get('surf', {})          # {รหัสพื้น: [ชุด, ความดัง, ก้อง]}
SNAME = FOOT.get('name', {})         # {รหัสพื้น: ชื่อพื้นใหม่}
HARDS = FOOT.get('hard', [])         # ชุดที่ไฟล์สั้นตามธรรมชาติ (ก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์)
if SETS:
    rep("const FT={mwconc:rsN('mwconc'),mwgrass:rsN('mwgrass'),mwgravel:rsN('mwgravel'),",
        "const FT={mwconc:rsN('mwconc'),mwgrass:rsN('mwgrass'),mwgravel:rsN('mwgravel')," + ''.join("%s:rsN('%s')," % (k, k) for k in SETS) + "/* รอบ 207: ชุดเสียงเท้าใหม่ของโลกปัจจุบัน แยกพื้นละชุด */")
OLDS = "mwr:{set:'mwconc',r:1,g:.58},mws:{set:'mwconc',r:1,g:.58},mwx:{set:'mwconc',r:1,g:.58},mwp:{set:'mwconc',r:1,g:.58},mwq:{set:'mwconc',r:1,g:.58},mwg:{set:'mwgrass',r:1,g:.6},mwv:{set:'mwgravel',r:1,g:.56}};"
DEFS = {'mwr': ['mwconc', .58, 0], 'mws': ['mwconc', .58, 0], 'mwx': ['mwconc', .58, 0], 'mwp': ['mwconc', .58, 0], 'mwq': ['mwconc', .58, 0], 'mwg': ['mwgrass', .6, 0], 'mwv': ['mwgravel', .56, 0]}
for k, v in SURF.items():
    if k not in DEFS: raise SystemExit('หยุด: ไม่รู้จักพื้น ' + k)
    DEFS[k] = v
def fs(k):
    v = DEFS[k]; t = "%s:{set:'%s',r:1,g:%s" % (k, v[0], ('%g' % v[1]).lstrip('0') if v[1] < 1 else '%g' % v[1])
    if v[2]: t += ",rv:%s" % (('%g' % v[2]).lstrip('0'))
    return t + '}'
NEWS_ = ','.join(fs(k) for k in ['mwr', 'mws', 'mwx', 'mwp', 'mwq', 'mwg', 'mwv']) + '};'
if NEWS_ != OLDS:
    rep(OLDS, NEWS_ + '/* รอบ 207: พื้นละชุดเสียงเท้า (ผู้บงการ: คอนกรีต หญ้า ปูน เสียงต้องไม่เหมือนกัน) */')
if SNAME:
    OLDN = "mwr:'ถนนคอนกรีต',mws:'ทางเท้าปูนซีเมนต์',mwx:'ทางม้าลาย',mwp:'ทางเดินปูนในสวน',mwq:'ลานคอนกรีต',mwg:'สนามหญ้า',mwv:'ลานกรวด'};"
    N0 = {'mwr': 'ถนนคอนกรีต', 'mws': 'ทางเท้าปูนซีเมนต์', 'mwx': 'ทางม้าลาย', 'mwp': 'ทางเดินปูนในสวน', 'mwq': 'ลานคอนกรีต', 'mwg': 'สนามหญ้า', 'mwv': 'ลานกรวด'}
    N0.update(SNAME)
    rep(OLDN, ','.join("%s:'%s'" % (k, N0[k]) for k in ['mwr', 'mws', 'mwx', 'mwp', 'mwq', 'mwg', 'mwv']) + '};/* รอบ 207 */')
if HARDS:
    rep("const LV={},HARD={street77:1,carpet77:1,mwconc:1};",
        "const LV={},HARD={street77:1,carpet77:1,mwconc:1," + ''.join('%s:1,' % k for k in HARDS) + "};/* รอบ 207: " + ' '.join(HARDS) + " = ก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์ ยาว 0.15 ถึง 0.25 วินาทีตามธรรมชาติ ไม่ใช่เศษที่ตัดจากไฟล์ยาว */")

# ---------- 11) ไฟล์เสียง: ไฟล์ที่ตัดใหม่แทนชื่อเดิม และไฟล์ใหม่ ----------
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1:
    raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
pi = tail.find(tag)
if pi < 0:
    raise SystemExit('หยุด: ชุดเสียงหลักไม่อยู่หลังตัวเกม')
i = pi + len(tag); j = tail.index('</script>', i)
body = tail[i:j]
P0 = json.loads(body)
REPL = [x for x in ENT if x in P0]
NEWN = [x for x in ENT if x not in P0]
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
for x in REPL:
    k = '"%s": ' % x
    if body.count(k) != 1:
        raise SystemExit('หยุด: ชื่อ %s ในชุดเสียงหลักพบ %d ที่' % (x, body.count(k)))
    a = body.index(k) + len(k); b = body.index('}', a) + 1
    body = body[:a] + json.dumps(ent(x)) + body[b:]
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(NEWN) or any(P1[x]['b'] != ENT[x]['b'] for x in ENT):
    raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
tail = tail[:i] + body + tail[j:]
n_edit += 1
# ที่มาของไฟล์ (KNBY): ไฟล์ที่ตัดใหม่เปลี่ยนที่มา ไฟล์ใหม่เพิ่มต่อหัวตาราง
for x in REPL:
    m = re.search(r'"%s":"[^"]*"' % re.escape(x), head)
    if not m or len(re.findall(r'"%s":"[^"]*"' % re.escape(x), head)) != 1:
        raise SystemExit('หยุด: ที่มาของ %s ใน KNBY ไม่ใช่หนึ่งที่' % x)
    head = head[:m.start()] + json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + head[m.end():]
    n_edit += 1
rep('const KNBY={"r_mwconc_1":', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN) + '"r_mwconc_1":')
m = re.search(r'const KN_TOTAL=(\d+),', head)
if not m or len(re.findall(r'const KN_TOTAL=(\d+),', head)) != 1:
    raise SystemExit('หยุด: ไม่พบ KN_TOTAL')
tot0 = int(m.group(1))
if tot0 != 973:
    raise SystemExit('หยุด: KN_TOTAL เดิมไม่ใช่ 973')
rep('const KN_TOTAL=973,', 'const KN_TOTAL=%d,/* รอบ 207: เสียงใหม่ %d ไฟล์ ตัดใหม่แทนชื่อเดิม %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN), len(REPL)))

# ---------- 12) รายการชุดเสียง sfx189: ลูปประจำเขตของหมู่บ้านรื่นรมย์ดังขึ้น 10 เดซิเบล ----------
tagm = '<script type="application/json" id="sfx189">'
mi = tail.find(tagm)
if mi < 0:
    raise SystemExit('หยุด: ไม่พบรายการ sfx189 หลังตัวเกม')
mi += len(tagm); mj = tail.index('</script>', mi); man = tail[mi:mj]; M0 = json.loads(man)
def mrep(a, b):
    global man
    if man.count(a) != 1:
        raise SystemExit('หยุด: รายการ sfx189 พบ %d ที่: %r' % (man.count(a), a[:80]))
    man = man.replace(a, b)
mrep('"mw1":["r_q9bmw1_1",5,0,194186,24.0,0.1,0.0944]', '"mw1":["r_q9bmw1_1",5,0,194186,24.0,0.1,0.2985]')
mrep('"v206":{"beds":1,"walls":1,"files":42}}', '"v206":{"beds":1,"walls":1,"files":42},"v207":{"bedGain":{"mw1":0.2985},"files":%d,"recut":%d}}' % (len(NEWN), len(REPL)))
M1 = json.loads(man)
if M1['beds']['mw1'][6] != 0.2985 or M1['e'] != M0['e'] or M1['packs'] != M0['packs'] or len(M1['beds']) != len(M0['beds']):
    raise SystemExit('หยุด: รายการ sfx189 หลังแก้ไม่ตรงที่คาด')
tail = tail[:mi] + man + tail[mj:]
n_edit += 1

# ---------- 13) บล็อกโลกปัจจุบันและโลกมนุษย์ (รวม 11 ไฟล์จาก src/modern) แทนบล็อกรอบ 206 ทั้งก้อน ----------
out = head + BUND + tail
n_edit += 1
for bad in ["npc:'exch',rj200:1", "294,326,'exch'", 'ปราณบนดาวเหรินเจียนเบาบางเกินไป', 'นั่งสมาธิได้แค่อัตราพื้นฐาน']:
    if bad in out:
        raise SystemExit('หยุด: ยังเหลือข้อความเก่า ' + bad)
open(dst, 'w', encoding='utf8').write(out)
print('แก้ %d จุด ไฟล์เสียงใหม่ %d ตัดใหม่ %d เขียน %s ขนาด %d ไบต์' % (n_edit, len(NEWN), len(REPL), dst, len(out.encode('utf8'))))
