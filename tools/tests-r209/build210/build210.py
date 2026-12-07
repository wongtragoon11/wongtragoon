#!/usr/bin/env python3
# รอบ 210 ส่วนที่ 1 ก: สคริปต์แก้ index.html ของรอบ 209 เป็นรอบ 210 (เมืองใหญ่ กรุงเทพมหานคร เปลี่ยนชื่อ และเสียงรถดังขึ้น)
# ใช้: python3 build210.py ไฟล์รอบ209 ไฟล์ออก เลขรุ่น out/bundle210.js
# แก้ 3 จุด ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ ส่วนอื่นของไฟล์เท่ารอบ 209 ทุกไบต์:
#  1) เลขรุ่น  2) บล็อกโลกปัจจุบันและโลกมนุษย์ (แทนบล็อกรอบ 209 ทั้งก้อน)
#  3) ชื่อเขต mw1 ในตารางเขตของตัวเกม (จุดที่ build206 ใส่ไว้): หมู่บ้านรื่นรมย์ โลกปัจจุบัน เป็น ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน
#     ตรงกับ ZN ใน src/modern/systems/worldSystem.js (ผู้บงการสั่ง 6 ธ.ค. 2569: ที่นี่ไม่ใช่หมู่บ้านแล้ว เป็นเมืองใหญ่ กรุงเทพมหานคร)
#  ชื่อทำนองดนตรีของย่าน (MSTY mwres) คงชื่อเดิม เป็นชื่อทำนอง ไม่ใช่ชื่อสถานที่
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read()
BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower():
    raise SystemExit('หยุด: บล็อกมีข้อความปิดแท็ก script')
if not re.fullmatch(r'\d{13}', build):
    raise SystemExit('หยุด: เลขรุ่นต้องเป็นตัวเลข 13 หลัก')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1:
    raise SystemExit('หยุด: ไม่พบเลขรุ่นเดิมหนึ่งที่')
if int(build) <= int(m[0]):
    raise SystemExit('หยุด: เลขรุ่นใหม่ต้องมากกว่าเลขรุ่นเดิม ' + m[0])
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
gtag = '<script type="text/plain" id="game">'
B0 = '/* ===== รอบ 206 ถึง 209 (5 ถึง 6 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 209) ===== */\n'
if s.count(gtag) != 1 or s.count(B0) != 1 or s.count(B1) != 1:
    raise SystemExit('หยุด: ไม่พบตัวเกม หรือหัวท้ายบล็อกรอบ 209')
bi = s.index(B0); bj = s.index(B1) + len(B1)
gi = s.index(gtag) + len(gtag); gj = s.index('</script>', gi)
if not (gi < bi < bj <= gj):
    raise SystemExit('หยุด: บล็อกไม่อยู่ในตัวเกม')
head, tail = s[:bi], s[bj:]
n_edit = 0
def rep(old_, new_):
    global head, n_edit
    if head.count(old_) != 1:
        raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (head.count(old_), old_[:90]))
    head = head.replace(old_, new_)
    n_edit += 1
# ---------- 3) ชื่อเขต mw1 ----------
rep("Z.push({id:'mw1',n:'หมู่บ้านรื่นรมย์ โลกปัจจุบัน',", "Z.push({id:'mw1',n:'ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน',")
out = head + BUND + tail
if out.count('window.__MW={v:') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 209)' in out or out.count('จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 210)') != 1:
    raise SystemExit('หยุด: บล็อกซ้อนกันหรือบล็อกเก่ายังอยู่')
if n_edit != 1 or "window.__MW={v:210," not in out or out.count("n:'ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน'") != 1:
    raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น %s -> %s แก้ %d จุดนอกบล็อก บล็อกเดิม %d ตัวอักษร บล็อกใหม่ %d ตัวอักษร เขียน %s ขนาด %d ไบต์' % (m[0], build, n_edit, bj - bi, len(BUND), dst, len(out.encode('utf8'))))
