#!/usr/bin/env python3
# รอบ 208: สคริปต์แก้ index.html ของรอบ 207 เป็นรอบ 208 (เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก)
# ใช้: python3 build208.py ไฟล์รอบ207 ไฟล์ออก เลขรุ่น out/bundle208.js
# แก้ 2 จุดเท่านั้น: เลขรุ่น และบล็อกโลกปัจจุบันกับโลกมนุษย์ (แทนบล็อกรอบ 207 ทั้งก้อน) ตัวเกมส่วนอื่นและชุดเสียงเหมือนรอบ 207 ทุกไบต์
# ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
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
B0 = '/* ===== รอบ 206 ถึง 207 (5 ถึง 6 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 207) ===== */\n'
if s.count(gtag) != 1 or s.count(B0) != 1 or s.count(B1) != 1:
    raise SystemExit('หยุด: ไม่พบตัวเกม หรือหัวท้ายบล็อกรอบ 207')
bi = s.index(B0); bj = s.index(B1) + len(B1)
gi = s.index(gtag) + len(gtag); gj = s.index('</script>', gi)
if not (gi < bi < bj <= gj):
    raise SystemExit('หยุด: บล็อกไม่อยู่ในตัวเกม')
out = s[:bi] + BUND + s[bj:]
if out.count('window.__MW={v:') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 207)' in out:
    raise SystemExit('หยุด: บล็อกซ้อนกันหรือบล็อกเก่ายังอยู่')
if out[:bi] != s[:bi] or out[bi + len(BUND):] != s[bj:]:
    raise SystemExit('หยุด: ส่วนนอกบล็อกเปลี่ยน')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น %s -> %s บล็อกเดิม %d ตัวอักษร บล็อกใหม่ %d ตัวอักษร เขียน %s ขนาด %d ไบต์' % (m[0], build, bj - bi, len(BUND), dst, len(out.encode('utf8'))))
