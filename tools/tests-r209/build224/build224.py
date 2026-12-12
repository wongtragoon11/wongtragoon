#!/usr/bin/env python3
# รอบ 224: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 223 ส่วนที่ 2 คอมมิต 5d369e2) แทนบล็อกโลกปัจจุบันทั้งก้อน (รถไปได้ทุกที่ ผู้โดยสาร ล็อกประตู เตือนสิ่งขวางทาง)
# แก้ฟังก์ชันต้นฉบับนอกบล็อก 3 จุด (แก้ที่ต้นฉบับ ไม่ห่อทับ) ไม่มีเสียงใหม่ ชุดเสียงหลักไม่เปลี่ยน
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
if n_edit != 3: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
need = [("MW.reg('car'", 1), ("MW.reg('cafe'", 1), ("(รอบ 224) ===== */", 1), ('HOOK.cabin=(on,lp,g,tc)', 1), ('window.__MWCRRX&&/^cr([0-9][0-9]|x|p)$/', 1), ("R('rc_self'", 1), ("R('rc_ride'", 1), ("const seatsOf=", 1), ('o=SPA.others[v.id]={id:v.id,', 1), ('!(o.vehT&&now-o.vehT<4000)', 1), ("crS:{t:'int'", 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 223)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก ขนาด', len(out.encode('utf8')))
