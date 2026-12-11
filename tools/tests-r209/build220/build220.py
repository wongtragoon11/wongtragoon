#!/usr/bin/env python3
# รอบ 220: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 219) แทนบล็อกโลกปัจจุบันทั้งก้อน ฝังเสียงชุดใหม่ 12 ไฟล์ (เสียงบันทึกจริง ใบอนุญาต CC0) และเปลี่ยนข่าวล่าสุดในประกาศประจำวัน F4
# ใช้: python3 build220.py ไฟล์รอบ219 ไฟล์ออก เลขรุ่น บล็อก.js
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ ส่วนอื่นของไฟล์เท่ารอบ 219 ทุกไบต์
# รอบนี้ไม่แก้ฟังก์ชันต้นฉบับนอกบล็อก
import sys, re, json, os
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 219 (5 ถึง 11 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 219) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 219 (ไฟล์ฐานต้องเป็นรอบ 219 ที่ลงเว็บอยู่)')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(n) == cnt and out.count(o) == 0: n_edit += 1; return
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:80]))
    out = out.replace(o, n); n_edit += 1
# 1 ถึง 3 เสียงชุดใหม่ของรอบ 220 จำนวน 12 ไฟล์ (build_audio220.py) ฝังในชุดเสียงหลักแบบรอบ 209 ถึง 219
HERE = os.path.dirname(os.path.abspath(__file__))
ENT = json.load(open(os.path.join(HERE, 'out', 'entries220.json'), encoding='utf8'))
CRED = json.load(open(os.path.join(HERE, 'out', 'credit220.json'), encoding='utf8'))
NEWN = sorted(ENT)
if len(NEWN) != 25: raise SystemExit('หยุด: ไฟล์เสียงรอบ 220 ต้องมี 25 ไฟล์ พบ %d' % len(NEWN))
for x in NEWN:
    if x not in CRED or not re.fullmatch(r'r_mw[a-z]+_[1-9]', x) or not CRED[x].endswith(' รอบ 220') or not re.search(r'ผู้บันทึก .* ใบอนุญาต (CC0|CC BY 3\.0) ', CRED[x]) or re.search(r'undefined|NaN|null|บัตร', CRED[x]):
        raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
rep('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 220: เสียงโทรศัพท์สั่น แบงก์ รถเมล์ รถบรรทุก รถพ่วง ตุ๊กตุ๊ก สองแถว มอเตอร์ไซค์ท่อดัง ประตูรถเมล์ เบรกลม แผ่นเหล็กบนถนน ตุ๊กแก ตู้แช่ นก และจิ้งหรีด %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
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
# รอบ 220 ส่วนที่ 2: แทนเสียงเท้าคอนกรีต r_mwconc_1 ถึง 8 (ชื่อเดิม เนื้อเสียงใหม่) ในชุดเสียงหลัก และที่มาของเสียงใน KNBY จำนวนไฟล์เสียงของเกมเท่าเดิม
REP = json.load(open(os.path.join(HERE, 'out', 'rep220.json'), encoding='utf8')); REPCR = json.load(open(os.path.join(HERE, 'out', 'repcredit220.json'), encoding='utf8'))
if sorted(REP) != ['r_mwconc_%d' % k for k in range(1, 9)] or sorted(REPCR) != sorted(REP) or any(not REPCR[x].endswith(' รอบ 220') or 'ใบอนุญาต CC0 ' not in REPCR[x] for x in REP): raise SystemExit('หยุด: ชุดแทนเสียงเท้าคอนกรีตผิด')
i = out.index(tag) + len(tag); j = out.index('</script>', i); body = out[i:j]; P0 = json.loads(body)
for x in sorted(REP):
    mm = re.findall(json.dumps(x) + r': \{"b": "[A-Za-z0-9+/=]+", "d": [0-9.]+\}', body)
    if len(mm) != 1: raise SystemExit('หยุด: หาเสียงเดิมในชุดเสียงหลักไม่พบหนึ่งที่ ' + x)
    body = body.replace(mm[0], json.dumps(x) + ': ' + json.dumps({'b': REP[x]['b'], 'd': float(REP[x]['d'])}))
P1 = json.loads(body)
if set(P1) != set(P0) or any(P1[x]['b'] != REP[x]['b'] for x in REP) or any(P1[x] != P0[x] for x in P0 if x not in REP): raise SystemExit('หยุด: ชุดเสียงหลักหลังแทนเสียงเท้าไม่ตรง')
out = out[:i] + body + out[j:]
for x in sorted(REP):
    mm = re.findall(json.dumps(x, ensure_ascii=False) + r':"[^"]*"', out)
    if len(mm) != 1: raise SystemExit('หยุด: หาที่มาของเสียงเดิมไม่พบหนึ่งที่ ' + x)
    out = out.replace(mm[0], json.dumps(x, ensure_ascii=False) + ':' + json.dumps(REPCR[x], ensure_ascii=False))
n_edit += 1
# ประกาศประจำวัน F4: เปลี่ยนข่าวล่าสุดเป็นรอบ 220 คงคำทักทายและจดหมายเดิม ข่าวเก่าอยู่ใน F5 ครบ
A0 = "const DAILY_ANN='ประกาศจากผู้พัฒนามรรคาเซียนออนไลน์ ข้าพเจ้าขอคารวะสหายทุกท่าน ข่าวล่าสุด "
A1 = " ข้าพเจ้ายังเป็นมือใหม่บนเส้นทางการสร้างเกม"
if out.count(A0) != 1: raise SystemExit('หยุด: ไม่พบต้นประกาศประจำวัน')
i = out.index(A0) + len(A0); j = out.index(A1, i)
if j - i > 3000 or "'" in out[i:j]: raise SystemExit('หยุด: ช่วงข่าวในประกาศประจำวันผิดรูป')
NEWS = ('12 ธันวาคม 2569 รอบ 220 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร ไปได้ทางประตูมิติในหมู่บ้านลำธารใส กดเอ็ม เลือก ประตูมิติสู่โลกปัจจุบัน เดินไปแล้วกดเอนเทอร์ '
 'ของใหม่รอบนี้เป็นเรื่องเสียง ทุกเสียงเป็นเสียงบันทึกจริง '
 'หนึ่ง โทรศัพท์มือถือมีโหมดสั่น กดซี เลือกรายการ เสียงเรียกเข้า กดเอนเทอร์วนไปจนถึงโหมดสั่น ออเดอร์เข้าแล้วโทรศัพท์จะสั่นแทนเสียง '
 'สอง จ่ายเงินสดได้ยินเสียงแบงก์และเสียงเหรียญตามจำนวนเงินจริง ทั้งในร้านสะดวกซื้อ ค่าโดยสารวิน ค่าเช่าห้อง และค่าใช้สระ '
 'สาม ถนนเลียบเมืองมีรถใหญ่วิ่งเยอะขึ้น รถเมล์ รถบรรทุกหกล้อ รถพ่วงสิบแปดล้อ และมีตุ๊กตุ๊ก รถสองแถว มอเตอร์ไซค์ท่อดัง แต่ละชนิดมีเสียงของตัวเอง รถใหญ่เสียงดังและได้ยินจากไกล รถใหญ่จอดสนิทแล้วได้ยินเบรกลม กดที ฟังรถได้เหมือนเดิม '
 'สี่ ถนนเลียบเมืองมีป้ายรถเมล์ 2 ป้าย รถเมล์และรถสองแถวจอดที่ป้าย ได้ยินเสียงประตูเปิด จอดรอรับผู้โดยสาร แล้วได้ยินเสียงออกตัว '
 'ห้า บนถนนเลียบเมืองมีแผ่นเหล็กปิดงานท่อ อยู่ทางตะวันตกของประตูหมู่บ้าน รถยนต์วิ่งทับแล้วดังกึงกัง เป็นเสียงที่บันทึกจากถนนในกรุงเทพฯ ใช้เป็นจุดสังเกตได้ '
 'หก ในร้านสะดวกซื้อได้ยินเสียงตู้แช่ ในสวนสาธารณะและที่ดินว่างกลางวันได้ยินนกร้อง กลางคืนได้ยินจิ้งหรีด ตอนกลางคืนได้ยินตุ๊กแกร้องจากบ้านในหมู่บ้าน '
 'เจ็ด วินมอเตอร์ไซค์ส่งถึงที่หมายกลางแจ้งทุกที่แล้ว รวมในสวนและที่ดินว่าง ไม่ปล่อยลงที่ปากทางเหมือนเดิม '
 'แปด เสียงเดินบนพื้นคอนกรีต ถนน และทางม้าลาย เปลี่ยนเป็นเสียงคนเดินบนพื้นคอนกรีตจริง ก้าวละเสียง '
 'รอบก่อนหน้า โทรศัพท์มือถือ กดซี เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์ และรับงานส่งของผ่านแอปไรเดอร์ สินค้าใหม่ 338 อย่าง อาชีพใหม่ 17 อาชีพ '
 'กำลังทำต่อ ขึ้นรถเมล์และรถสองแถว น้ำมันรถ รถยนต์ และการต่อยตีกัน '
 'ทุกเรื่องมีในคู่มือ กดยู เลือก คู่มือละเอียดทีละเรื่อง')
if re.search(r"['\\\n]|undefined|NaN|นิยาย|ผู้ดูแลเกม|ผู้พัฒนา|เสก|บัตร", NEWS): raise SystemExit('หยุด: ข้อความข่าวมีอักขระต้องห้าม')
out = out[:i] + NEWS + out[j:]
rep("const DAILY_REQ=['รอบ 219 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร','เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์','ข้าพเจ้ายังเป็นมือใหม่'];",
    "const DAILY_REQ=['รอบ 220 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร','โทรศัพท์มือถือมีโหมดสั่น','ข้าพเจ้ายังเป็นมือใหม่'];")
k = out.index("const DAILY_ANN='"); e = out.index("';", k)
if e - k > 9000 or out[k:e].count("'") != 1: raise SystemExit('หยุด: ประกาศยาวเกินหรือผิดรูป')
if n_edit != 5: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
if out.count('window.__MW={v:220,') != 1 or out.count('(รอบ 220) ===== */') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 219)' in out or out.count("R('au_files20'") != 1 or out.count("MW.reg('phone'") != 1 or out.count("MW.reg('career'") != 1 or out.count("MW.reg('goods'") != 1: raise SystemExit('หยุด: บล็อกใหม่ไม่ถูกต้อง')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก เสียงใหม่', len(NEWN), 'ไฟล์ จำนวนไฟล์เสียง', tot0, '->', tot0 + len(NEWN), 'ขนาด', len(out.encode('utf8')))
