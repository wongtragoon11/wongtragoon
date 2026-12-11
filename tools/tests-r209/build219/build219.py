#!/usr/bin/env python3
# รอบ 219: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 218) แทนบล็อกโลกปัจจุบันทั้งก้อน (เพิ่มระบบโทรศัพท์มือถือ) ฝังเสียงชุดใหม่ 14 ไฟล์ และเปลี่ยนข่าวล่าสุดในประกาศประจำวัน F4
# ใช้: python3 build219.py ไฟล์รอบ218 ไฟล์ออก เลขรุ่น บล็อก.js
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ ส่วนอื่นของไฟล์เท่ารอบ 218 ทุกไบต์
# รอบนี้ไม่แก้ฟังก์ชันต้นฉบับนอกบล็อก: ปุ่ม C (คำสั่ง equip) ผ่านตัวกั้นคำสั่งของร่างคนธรรมดาที่ฟังก์ชัน handle ถามอยู่แล้วตั้งแต่รอบ 207
import sys, re, json, os
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 218 (5 ถึง 11 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 218) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 218 (ไฟล์ฐานต้องเป็นรอบ 218 ที่ลงเว็บอยู่)')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(n) == cnt and out.count(o) == 0: n_edit += 1; return
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:80]))
    out = out.replace(o, n); n_edit += 1
# 1 ถึง 3 เสียงชุดใหม่ของโทรศัพท์มือถือและวินมอเตอร์ไซค์ 14 ไฟล์ (build_audio219.py) ฝังในชุดเสียงหลักแบบรอบ 209 ถึง 218
HERE = os.path.dirname(os.path.abspath(__file__))
ENT = json.load(open(os.path.join(HERE, 'out', 'entries219.json'), encoding='utf8'))
CRED = json.load(open(os.path.join(HERE, 'out', 'credit219.json'), encoding='utf8'))
NEWN = sorted(ENT)
if len(NEWN) != 14: raise SystemExit('หยุด: ไฟล์เสียงรอบ 219 ต้องมี 14 ไฟล์ พบ %d' % len(NEWN))
for x in NEWN:
    if x not in CRED or not re.fullmatch(r'r_mw[a-z]+_[1-9]', x) or not CRED[x].endswith(' รอบ 219') or re.search(r'undefined|NaN|null|บัตร', CRED[x]):
        raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
rep('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 219: เสียงโทรศัพท์มือถือและวินมอเตอร์ไซค์ %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
tag = '<script type="application/json" id="sfxpack">'
if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = out.index(tag) + len(tag); j = out.index('</script>', i)
body = out[i:j]; P0 = json.loads(body)
if any(x in P0 for x in NEWN): raise SystemExit('หยุด: ชื่อไฟล์เสียงใหม่ซ้ำกับของเดิม')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(NEWN) or any(P1[x]['b'] != ENT[x]['b'] for x in NEWN) or any(P1[x] != P0[x] for x in P0): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
out = out[:i] + body + out[j:]; n_edit += 1
# ประกาศประจำวัน F4: เปลี่ยนข่าวล่าสุดเป็นรอบ 219 คงคำทักทายและจดหมายเดิม ข่าวเก่าอยู่ใน F5 ครบ
A0 = "const DAILY_ANN='ประกาศจากผู้พัฒนามรรคาเซียนออนไลน์ ข้าพเจ้าขอคารวะสหายทุกท่าน ข่าวล่าสุด "
A1 = " ข้าพเจ้ายังเป็นมือใหม่บนเส้นทางการสร้างเกม"
if out.count(A0) != 1: raise SystemExit('หยุด: ไม่พบต้นประกาศประจำวัน')
i = out.index(A0) + len(A0); j = out.index(A1, i)
if j - i > 3000 or "'" in out[i:j]: raise SystemExit('หยุด: ช่วงข่าวในประกาศประจำวันผิดรูป')
NEWS = ('11 ธันวาคม 2569 รอบ 219 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร ไปได้ทางประตูมิติในหมู่บ้านลำธารใส กดเอ็ม เลือก ประตูมิติสู่โลกปัจจุบัน เดินไปแล้วกดเอนเทอร์ '
 'ของใหม่รอบนี้ '
 'หนึ่ง โทรศัพท์มือถือ กดซี ในโลกปัจจุบันเพื่อหยิบโทรศัพท์ขึ้นมาใช้ บนมือถือปุ่มชื่อ โทรศัพท์มือถือ อยู่ในหมวดตัวละครและกระเป๋า '
 'สอง เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์ ยืนริมถนนหรือทางเท้า เลือกที่หมาย ฟังค่าโดยสาร แล้วยืนยัน ได้ยินเสียงรถเข้ามาใกล้ วินมาถึงแล้วกดเอนเทอร์ขึ้นซ้อนท้าย รถพาไปเอง ค่าโดยสาร 10 ถึง 25 บาท จ่ายเงินสดเมื่อถึง '
 'สาม งานส่งของเปลี่ยนมารับผ่านแอปไรเดอร์ในโทรศัพท์ เปิดรับงานแล้วบริษัทให้ยืมรถมอเตอร์ไซค์ โทรศัพท์ดังเมื่อมีออเดอร์ กดรับแล้วไปรับถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อ ป้ายในร้านไม่แจกงานส่งของเองแล้ว '
 'สี่ โทรศัพท์ใช้ฟังเงินและรายได้ สุขภาพ เวลา แผนที่ ห้องเช่า หางานอื่น และเลือกเสียงเรียกเข้าได้ 3 แบบ เสียงของโทรศัพท์เป็นเสียงของเครื่องจริง '
 'รอบก่อนหน้า สินค้าใหม่ 338 อย่าง อาชีพใหม่ 17 อาชีพ และคอนโดเดินเองได้ทุกที่ '
 'กำลังทำต่อ น้ำมันรถ รถยนต์ และการต่อยตีกัน '
 'ทุกเรื่องมีในคู่มือ กดยู เลือก คู่มือละเอียดทีละเรื่อง')
if re.search(r"['\\\n]|undefined|NaN|นิยาย|ผู้ดูแลเกม|ผู้พัฒนา|เสก|บัตร", NEWS): raise SystemExit('หยุด: ข้อความข่าวมีอักขระต้องห้าม')
out = out[:i] + NEWS + out[j:]
rep("const DAILY_REQ=['รอบ 218 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร','อาชีพใหม่ 17 อาชีพ','ข้าพเจ้ายังเป็นมือใหม่'];",
    "const DAILY_REQ=['รอบ 219 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร','เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์','ข้าพเจ้ายังเป็นมือใหม่'];")
k = out.index("const DAILY_ANN='"); e = out.index("';", k)
if e - k > 9000 or out[k:e].count("'") != 1: raise SystemExit('หยุด: ประกาศยาวเกินหรือผิดรูป')
if n_edit != 4: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
if out.count('window.__MW={v:219,') != 1 or out.count('(รอบ 219) ===== */') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 218)' in out or out.count("MW.reg('phone'") != 1 or out.count("MW.reg('career'") != 1 or out.count("MW.reg('goods'") != 1: raise SystemExit('หยุด: บล็อกใหม่ไม่ถูกต้อง')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก เสียงใหม่', len(NEWN), 'ไฟล์ จำนวนไฟล์เสียง', tot0, '->', tot0 + len(NEWN), 'ขนาด', len(out.encode('utf8')))
