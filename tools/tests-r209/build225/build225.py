#!/usr/bin/env python3
# รอบ 225 (13 ธ.ค. 2569): สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 224 คอมมิต e91df95) กระเป๋าแบบเดียวกันทุกโลก
# ผู้บงการสั่ง "ทำกระเป๋าทุกโลกก่อน ต้องประหยัดโทเคนให้ได้มากที่สุด" ต่อจากคำสั่ง 02:21 (กระเป๋าแบบเกมต้นแบบ จัดหมวด ใช้เมนูเดียวกันทุกโลก ไม่ใช้ปุ่มเต็มไปหมด)
# แทนบล็อกโลกปัจจุบันทั้งก้อน (src/modern ไฟล์ที่แก้ systems/bodySystem.js) และแก้ฟังก์ชันต้นฉบับนอกบล็อก 10 จุด (แก้ที่ต้นฉบับ ไม่ห่อทับ)
#  1 invMenu ใช้กระเป๋ากลาง (window.__BAGU) กระเป๋ารายการเดียวแบบเดิมเหลือเป็นกระเป๋าสำรองตอนกระเป๋ากลางพัง
#  2 useAsk ของที่เปิดเมนูของตัวเองดูจากธง mn.bag (หน้ากระเป๋าทุกหน้า) ไม่ใช่ชื่อหัว กระเป๋า ตรงตัว
#  3 4 ตัวรับปุ่มเมนู: Space ส่งของ และเสียงเลื่อนในกระเป๋า ใช้ธงของหน้ากระเป๋า
#  5 PATCH 40 กระโดดหาด้วยตัวอักษรใช้ได้ทุกหน้าของกระเป๋าทุกโลก
#  6 บัตรเปลี่ยนชื่อรีเฟรชกระเป๋าทุกหน้า
#  7 กระเป๋าแบ่งหมวดเดิม (ห่อ invItems invEnt invDel invMenu ทับ ปุ่ม Tab แยก window.__BAGC) ถูกแทนด้วยกระเป๋ากลางที่ตำแหน่งเดิม
#  8 เมนูวิญญาณอุปกรณ์ ตัวเลือกดูในกระเป๋า เปิดกระเป๋ากลางหมวดวิญญาณอุปกรณ์
#  9 คู่มือละเอียด หัวข้อกระเป๋า
#  10 ดาวเหรินเจียนส่งข้อมูลกระเป๋าแบบมีรหัสและหมวด (Q.bagL) ข้อความเดิม Q.bag ยังอยู่
#  ไม่มีเสียงใหม่ ชุดเสียงหลักไม่เปลี่ยน
# ใช้: python3 build225.py ไฟล์รอบ224 ไฟล์ออก เลขรุ่น บล็อก.js
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 224 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 224) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 224')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:90]))
    out = out.replace(o, n); n_edit += 1

# ---------- 1 invMenu ----------
rep("function invMenu(keep){const it=invItems();QTY.open=false;QTY.buf='';\n if(!keep)return menu('กระเป๋า',it,",
    "function invMenu(keep){QTY.open=false;QTY.buf='';{const U=window.__BAGU;if(U&&typeof U.x==='function'){try{return U.x(keep)}catch(e){try{bugLog('กระเป๋า','กระเป๋ากลางพัง ใช้กระเป๋าสำรอง '+(e&&e.message))}catch(x){}}}}"
    "/* รอบ 225: กระเป๋าแบบเดียวกันทุกโลก (กระเป๋ากลาง window.__BAGU) ข้างล่างเป็นกระเป๋าสำรองแบบรายการเดียว ใช้เฉพาะตอนกระเป๋ากลางพัง */const it=invItems();\n if(!keep)return menu('กระเป๋า',it,")
# ---------- 2 useAsk ----------
rep("useItem(id);if((mode==='menu'&&mn&&mn.t!=='กระเป๋า')||mode==='input'||mode==='confirm')return;return invMenu(id)}",
    "useItem(id);if((mode==='menu'&&mn&&!mn.bag&&mn.t!=='กระเป๋า')||mode==='input'||mode==='confirm')return;return invMenu(id)}/* รอบ 225: หน้ากระเป๋าทุกหน้ามีธง mn.bag */")
# ---------- 3 4 ตัวรับปุ่มเมนู ----------
rep("else if(act==='auto'&&mn.t==='กระเป๋า'&&window.__XFG){",
    "else if(act==='auto'&&(mn.bagX||mn.t==='กระเป๋า')&&window.__XFG){/* รอบ 225: Space ส่งของให้ผู้เล่นที่ยืนใกล้ ได้ทุกหน้าของกระเป๋าโลกผู้ฝึกตน */")
rep("say(mn.items[mn.i].t,1);if(mn.t==='กระเป๋า')sfx('bagmove');else beep(400,.03);return}",
    "say(mn.items[mn.i].t,1);if(mn.bag||mn.t==='กระเป๋า')sfx('bagmove');else beep(400,.03);return}")
# ---------- 5 PATCH 40 ----------
rep("const bjOn=()=>mode==='menu'&&!!mn&&mn.t==='กระเป๋า'&&Array.isArray(mn.items)&&mn.items.length>0;",
    "const bjOn=()=>mode==='menu'&&!!mn&&(mn.bag||mn.t==='กระเป๋า')&&Array.isArray(mn.items)&&mn.items.length>0;/* รอบ 225: ทุกหน้าของกระเป๋าทุกโลก */")
# ---------- 6 บัตรเปลี่ยนชื่อ ----------
rep("try{if(mode==='menu'&&mn&&mn.t==='กระเป๋า')invMenu(true)}catch(x){}",
    "try{if(mode==='menu'&&mn&&(mn.bag||mn.t==='กระเป๋า'))invMenu(true)}catch(x){}")
# ---------- 7 กระเป๋าแบ่งหมวดเดิม -> กระเป๋ากลาง ----------
OLD7a = " /* ---------- กระเป๋าแบ่งหมวด กด Tab หรือ Shift+Tab เปลี่ยนหมวด ---------- */\n"
OLD7b = "bagCat(e.shiftKey?-1:1)}catch(x){err('Tab กระเป๋า',x)}},true);\n"
if out.count(OLD7a) != 1 or out.count(OLD7b) != 1: raise SystemExit('หยุด: ไม่พบกระเป๋าแบ่งหมวดเดิม')
a7 = out.index(OLD7a); b7 = out.index(OLD7b) + len(OLD7b)
if not (0 < b7 - a7 < 4000) or 'window.__BAGC' not in out[a7:b7]: raise SystemExit('หยุด: ขอบเขตกระเป๋าแบ่งหมวดเดิมผิด')
ENG = open(__file__.replace('build225.py', 'bag225.js'), encoding='utf8').read()
if '</script' in ENG.lower() or not ENG.endswith('\n'): raise SystemExit('หยุด: ไฟล์กระเป๋ากลางผิดรูปแบบ')
out = out[:a7] + ENG + out[b7:]; n_edit += 1
# ---------- 8 เมนูวิญญาณอุปกรณ์ ----------
rep("if(x.a==='bag'){const BC=window.__BAGC;if(BC&&BC.BG)BC.BG.c=8;const L=invItems();mode='menu';mn={t:'กระเป๋า',items:L,i:L.length>1?1:0,ent:invEnt,del:invDel,lr:slBagLR,lrOk:slBagOk};try{sfx('bagopen')}catch(e){}return say('กระเป๋า หมวดวิญญาณอุปกรณ์ '+(L.length-1)+' รายการ '+(L[1]?L[1].t:''),1)}",
    "if(x.a==='bag'){const U=window.__BAGU;if(U&&typeof U.xCat==='function')return U.xCat(8);return invMenu()}/* รอบ 225: เปิดกระเป๋ากลางที่หมวดวิญญาณอุปกรณ์ */")
# ---------- 9 คู่มือละเอียด หัวข้อกระเป๋า ----------
rep("['กระเป๋า',['กด I เปิดกระเป๋า กด Tab เปลี่ยนหมวด Shift Tab ย้อนหมวด หมวดมี เงิน อาวุธ ชุดเกราะและเครื่องประดับ โอสถ วัตถุดิบ คัมภีร์ และของอื่นๆ','กดตัวอักษรตัวแรกของชื่อของเพื่อกระโดดไปหา','Enter ใช้ Delete ทิ้ง Space ส่งให้ผู้เล่นที่ยืนใกล้']]",
    "['กระเป๋า',['กด I เปิดกระเป๋า ทุกโลกใช้กระเป๋าแบบเดียวกัน ทั้งโลกผู้ฝึกตน โลกปัจจุบัน และดาวเหรินเจียน ใช้แค่ลูกศรขึ้นลง Enter และ Esc',"
    "'หน้าแรกของกระเป๋า มี เงิน ของที่ใช้บ่อย ของทั้งหมด หมวดที่มีของพร้อมจำนวน และค้นหาของในกระเป๋า (เมื่อมีของตั้งแต่ 5 อย่าง) กด Enter ที่หมวดเพื่อฟังของในหมวด',"
    "'กด Enter ที่ของ เปิดเมนูของชิ้นนั้น เช่น ใช้ กิน ดื่ม สวม ฟังรายละเอียด ส่งให้ผู้เล่นที่ยืนใกล้ ทิ้ง ของที่ทำได้อย่างเดียว กด Enter แล้วทำเลย ทำเสร็จกลับมาที่ของชิ้นเดิม',"
    "'กด Esc ย้อนกลับทีละหน้า หน้าแรกกด Esc หรือ I ปิดกระเป๋า บนโทรศัพท์มีปุ่มกลับ',"
    "'ปุ่มลัดที่ใช้ได้ด้วย: Tab และ Shift Tab ไปหมวดถัดไปหรือก่อนหน้า กดตัวอักษรตัวแรกของชื่อเพื่อกระโดดไปหา โลกผู้ฝึกตน Delete ทิ้ง Space ส่งให้ผู้เล่นที่ยืนใกล้']]")
# ---------- 10 ดาวเหรินเจียน ข้อมูลกระเป๋าแบบมีรหัสและหมวด ----------
rep("if(o.robe)L.push('สวมชุดผ้าไหมปักลายอยู่');return L};\n",
    "if(o.robe)L.push('สวมชุดผ้าไหมปักลายอยู่');return L};\n"
    " /* รอบ 225: ข้อมูลกระเป๋าแบบมีรหัสและหมวด ให้กระเป๋ากลางใช้แบบเดียวกับทุกโลก (Q.bag แบบข้อความยังอยู่ ระบบอื่นอ่าน) */\n"
    " Q.bagL=()=>{const o=S.rj200;if(!o||typeof o!=='object'||Array.isArray(o))return null;const RAW=['leaf','wood','fish','water','clay','peach','bloom','cocoon','herb'],L=[];"
    "GK.forEach(k=>{const n=o.g&&o.g[k];if(n>0&&GN[k])L.push({id:'g'+k,n:GN[k][0],t:GN[k][0]+' '+NF(n)+' '+GN[k][1],c:RAW.indexOf(k)>=0?'raw':'made'})});"
    "STK.forEach(k=>{const n=o.stock&&o.stock[k];if(n>0&&SN[k])L.push({id:'s'+k,n:SN[k],t:SN[k]+' เหลือ '+NF(n),c:'shop'})});"
    "if(o.robe)L.push({id:'robe',n:'ชุดผ้าไหมปักลาย',t:'สวมชุดผ้าไหมปักลายอยู่',c:'wear'});return {cash:'เงิน '+NF(o.cash)+' '+CUR,L}};\n")
if n_edit != 10: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
# ---------- ชื่อเกมอื่น: ไม่มีในไฟล์เกม (กฎถาวร rules/standing-orders-r224.md ข้อ 1) ----------
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der']), re.I)
if NX.search(out): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์ %r' % NX.search(out).group(0))
need = [("window.__BAGU={", 1), ("U.x(keep)", 1), ("!mn.bag&&mn.t!=='กระเป๋า'", 1), ("(mn.bagX||mn.t==='กระเป๋า')", 1), ("if(mn.bag||mn.t==='กระเป๋า')sfx('bagmove')", 1),
        ("(mn.bag||mn.t==='กระเป๋า')&&Array.isArray(mn.items)", 1), ("U.xCat(8)", 1), ("Q.bagL=()=>", 1), ("window.__BAGC={", 0), ("BC.BG.c=8", 0), ("bagCat(", 0),
        ("R('b_bag225'", 1), ("R('b_bagq'", 0), ("const PVM={w:'mw'", 1), ("const PVR={w:'rj'", 1), ("gd:'r225'", 1), ("MW.reg('car'", 1), ("MW.reg('body'", 1), ("(รอบ 225) ===== */", 1),
        ("function npcPick(z){", 1), ("R('b_bagq'", 0)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 224)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก ขนาด', len(out.encode('utf8')))
