#!/usr/bin/env python3
# รอบ 208: สคริปต์แก้ index.html ของรอบ 207 เป็นรอบ 208 (เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก)
# ใช้: python3 build208.py ไฟล์รอบ207 ไฟล์ออก เลขรุ่น out/bundle208.js
# แก้ 3 จุด: เลขรุ่น ฟังก์ชันต้นฉบับ A.checkin (บั๊ก B208-03) และบล็อกโลกปัจจุบันกับโลกมนุษย์ (แทนบล็อกรอบ 207 ทั้งก้อน) ตัวเกมส่วนอื่นและชุดเสียงเหมือนรอบ 207 ทุกไบต์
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
head = s[:bi]
# รอบ 208 แก้บั๊ก B208-03 ที่ฟังก์ชันต้นฉบับ (ไม่ห่อทับ): สถานะเช็กอินรายวันเดิมเก็บที่ S.ck ชนกับช่องรหัสตรวจเซฟ ck (save ลบ ck แล้วใส่รหัสตรวจแทน โหลดกลับมา S.ck เป็นข้อความ)
# ผล: หลังเปิดเกมใหม่ กด J ได้ของทุกครั้งไม่จำกัด และจำนวนวันต่อเนื่องไม่เคยถูกบันทึก ย้ายไปช่อง S.ckin (เซฟเก่าไม่มีช่องนี้ เริ่มนับใหม่)
CK0 = "A.checkin=function(){const t=dayKey(),c=S.ck||(S.ck={d:'',s:0});"
CK1 = "A.checkin=function(){const t=dayKey();/* รอบ 208 แก้บั๊ก B208-03: เดิมเก็บที่ช่อง ck ของเซฟ ซึ่งชนกับช่องรหัสตรวจเซฟ ถูกลบทุกครั้งที่บันทึก เช็กอินซ้ำได้ไม่จำกัดหลังเปิดเกมใหม่ ย้ายมาเก็บที่ S.ckin */if(!S.ckin||typeof S.ckin!=='object'||Array.isArray(S.ckin)||typeof S.ckin.d!=='string'||!Number.isInteger(S.ckin.s)||S.ckin.s<0)S.ckin={d:'',s:0};const c=S.ckin;"
if head.count(CK0) != 1:
    raise SystemExit('หยุด: ไม่พบฟังก์ชันเช็กอินเดิมหนึ่งที่')
head = head.replace(CK0, CK1)
# อีกสองที่ที่อ่านสถานะเช็กอิน: ตัวนับวันเช็กอินต่อเนื่องของความสำเร็จ และเครื่องมือข้ามเวลาของบัญชีทดสอบ (ช่องเดิมเป็นข้อความหลังโหลด จึงไม่เคยนับได้)
for a_, b_ in [("cks=()=>S.ck&&Number.isFinite(S.ck.s)?S.ck.s:0;", "cks=()=>S.ckin&&Number.isFinite(S.ckin.s)?S.ckin.s:0;/* รอบ 208: อ่านจากช่องใหม่ */"),
               ("if(S.ck&&HOOK.ydKey){S.ck.d=HOOK.ydKey()}", "if(S.ckin&&typeof S.ckin==='object'&&HOOK.ydKey){S.ckin.d=HOOK.ydKey()}"),
               ("if(!S.ck||S.ck.d!==today)", "if(!S.ckin||S.ckin.d!==today)")]:
    if head.count(a_) != 1:
        raise SystemExit('หยุด: ไม่พบที่อ่านสถานะเช็กอินเดิมหนึ่งที่: ' + a_[:40])
    head = head.replace(a_, b_)
left = [head[max(0, m.start() - 60):m.start() + 60] for m in re.finditer(r'(?<![A-Za-z0-9_$.])S\.ck(?![A-Za-z0-9_$])', head + BUND + s[bj:])]
if left:
    raise SystemExit('หยุด: ยังมีที่อ้าง S.ck: ' + repr(left[:5]))
s = head + s[bi:]; bj += len(head) - bi; bi = len(head)
out = s[:bi] + BUND + s[bj:]
if out.count('window.__MW={v:') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 207)' in out:
    raise SystemExit('หยุด: บล็อกซ้อนกันหรือบล็อกเก่ายังอยู่')
if out[:bi] != s[:bi] or out[bi + len(BUND):] != s[bj:] or out.count('S.ckin={d:') != 2 or out.count('S.ckin') < 8:
    raise SystemExit('หยุด: ส่วนนอกบล็อกเปลี่ยน')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น %s -> %s บล็อกเดิม %d ตัวอักษร บล็อกใหม่ %d ตัวอักษร เขียน %s ขนาด %d ไบต์' % (m[0], build, bj - bi, len(BUND), dst, len(out.encode('utf8'))))
