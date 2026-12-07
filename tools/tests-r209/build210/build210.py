#!/usr/bin/env python3
# รอบ 210 ส่วนที่ 1 ก: สคริปต์แก้ index.html ของรอบ 209 เป็นรอบ 210 (เมืองใหญ่ กรุงเทพมหานคร เปลี่ยนชื่อ และเสียงรถดังขึ้น)
# ใช้: python3 build210.py ไฟล์รอบ209 ไฟล์ออก เลขรุ่น out/bundle210.js
# แก้ 3 จุด ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ ส่วนอื่นของไฟล์เท่ารอบ 209 ทุกไบต์:
#  1) เลขรุ่น  2) บล็อกโลกปัจจุบันและโลกมนุษย์ (แทนบล็อกรอบ 209 ทั้งก้อน)
# จุดแก้นอกบล็อกของรอบ 210 ส่วนที่ 1 (จราจรบนถนนเดิม): 3) ที่มาของไฟล์เสียง KNBY  4) จำนวนไฟล์เสียง KN_TOTAL  5) ชุดเสียงหลัก sfxpack เพิ่มเสียงรถ 5 ไฟล์
#   ไฟล์เสียงอ่านจาก out/entries210.json และ out/credit210.json ของฝ่ายเสียง (ใบสั่งงาน S210-3) ใช้เฉพาะรายการ USE (ไฟล์ที่ยังไม่ใช้อยู่ใน out รอผู้บงการฟัง)

#  3) ชื่อเขต mw1 ในตารางเขตของตัวเกม (จุดที่ build206 ใส่ไว้): หมู่บ้านรื่นรมย์ โลกปัจจุบัน เป็น ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน
#     ตรงกับ ZN ใน src/modern/systems/worldSystem.js (ผู้บงการสั่ง 6 ธ.ค. 2569: ที่นี่ไม่ใช่หมู่บ้านแล้ว เป็นเมืองใหญ่ กรุงเทพมหานคร)
#  ชื่อทำนองดนตรีของย่าน (MSTY mwres) คงชื่อเดิม เป็นชื่อทำนอง ไม่ใช่ชื่อสถานที่
import sys, re, json, os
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
# ---------- จุดแก้นอกบล็อกของรอบ 210 ----------
HERE = os.path.dirname(os.path.abspath(__file__))
USE = ['r_mwtidle_1', 'r_mwthorn_1', 'r_mwtbrk_1', 'r_mwtmid_1', 'r_mwtmop_1']
ENT = json.load(open(os.path.join(HERE, 'out', 'entries210.json'), encoding='utf8'))
CRED = json.load(open(os.path.join(HERE, 'out', 'credit210.json'), encoding='utf8'))
for x in USE:
    if x not in ENT or x not in CRED:
        raise SystemExit('หยุด: ไม่มีไฟล์เสียง ' + x)
    if not re.fullmatch(r'r_mw[a-z]+_[1-9]', x) or not CRED[x].endswith(' รอบ 210') or re.search(r'undefined|NaN|null', CRED[x]):
        raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
NEWN = sorted(USE)
# 3) ที่มาของไฟล์เสียง
rep('const KNBY={"r_mwac_1":', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN) + '"r_mwac_1":')
# 4) จำนวนไฟล์เสียง
mt = re.findall(r'const KN_TOTAL=(\d+),', head)
if len(mt) != 1:
    raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 210: เสียงรถ %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
# 5) ชุดเสียงหลัก (เสียงรถชุดเล็ก 5 ไฟล์ราว 270 กิโลไบต์ ฝังแบบรอบ 209 ที่ทดสอบแล้ว แพ็กแยกที่โหลดเมื่อเข้าโลกปัจจุบันทำในส่วนที่ 2)
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1 or tail.count(tag) != 1:
    raise SystemExit('หยุด: ไม่พบชุดเสียงหลักหลังตัวเกม')
i = tail.index(tag) + len(tag); j = tail.index('</script>', i)
body = tail[i:j]
P0 = json.loads(body)
if any(x in P0 for x in NEWN):
    raise SystemExit('หยุด: ชื่อไฟล์เสียงใหม่ซ้ำกับของเดิม')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(NEWN) or any(P1[x]['b'] != ENT[x]['b'] for x in NEWN) or any(P1[x] != P0[x] for x in P0):
    raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
tail = tail[:i] + body + tail[j:]
n_edit += 1

# ---------- 3) ชื่อเขต mw1 ----------
rep("Z.push({id:'mw1',n:'หมู่บ้านรื่นรมย์ โลกปัจจุบัน',", "Z.push({id:'mw1',n:'ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน',")
NEED_EDIT = 4
out = head + BUND + tail
if out.count('window.__MW={v:') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 209)' in out or out.count('จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 210)') != 1:
    raise SystemExit('หยุด: บล็อกซ้อนกันหรือบล็อกเก่ายังอยู่')
if n_edit != NEED_EDIT or "window.__MW={v:210," not in out or out.count("n:'ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน'") != 1:
    raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น %s -> %s แก้ %d จุดนอกบล็อก บล็อกเดิม %d ตัวอักษร บล็อกใหม่ %d ตัวอักษร เสียงใหม่ %d ไฟล์ จำนวนไฟล์เสียง %d -> %d เขียน %s ขนาด %d ไบต์' % (m[0], build, n_edit, bj - bi, len(BUND), len(NEWN), tot0, tot0 + len(NEWN), dst, len(out.encode('utf8'))))
