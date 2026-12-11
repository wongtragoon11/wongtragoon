#!/usr/bin/env python3
# รอบ 218: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 217) แทนบล็อกโลกปัจจุบันทั้งก้อน แก้ฟังก์ชันต้นฉบับ 3 จุด (ไม่ห่อทับ) ฝังเสียงบันทึกจริงชุดใหม่ 72 ไฟล์ และเปลี่ยนข่าวล่าสุดในประกาศประจำวัน F4
# ใช้: python3 build218.py ไฟล์รอบ217 ไฟล์ออก เลขรุ่น บล็อก.js
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ ส่วนอื่นของไฟล์เท่ารอบ 217 ทุกไบต์
import sys, re, json, os
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 217 (5 ถึง 11 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 217) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 217 (ไฟล์ฐานต้องเป็นรอบ 217 ที่ลงเว็บอยู่)')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(n) == cnt and out.count(o) == 0: n_edit += 1; return
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:80]))
    out = out.replace(o, n); n_edit += 1
# 1 เมนูแผนที่ M (บั๊ก B218-01 ผู้บงการแจ้ง 11 ธ.ค. 2569 11:02 "ตัว M ในร้านสะดวกซื้อยังเห็นภายนอกอยู่เลย"): ในโลกปัจจุบันถามระบบแผนที่ (MW.mapOk)
#   อยู่ในอาคารเห็นเฉพาะจุดของฝั่งที่ยืนอยู่ (ในร้าน = จุดในร้านกับประตูทางออก / ในคอนโด = ของในโซนที่ยืน) อยู่ข้างนอกเห็นเฉพาะข้างนอก (ร้านเหลือประตูทางเข้า) โลกอื่นเหมือนเดิม (ไม่รวมของในคอนโด)
rep("function mapPlaces(z){if(!z)return[];const op=!!z.open;return W.filter(w=>!w.ci&&/* รอบ 217 */(!w.lm||window.__MPLM(w))&&",
    "function mapPlaces(z){if(!z)return[];const op=!!z.open;return W.filter(w=>(z.mw&&window.__MW&&window.__MW.mapOk?window.__MW.mapOk(w):!w.ci)&&/* รอบ 218: ในโลกปัจจุบันแยกข้างในกับข้างนอกอาคาร (รอบ 217 ไม่รวมของในคอนโด) */(!w.lm||window.__MPLM(w))&&")
# 2 หัวเมนูแผนที่: อยู่ในอาคารบอกชื่ออาคาร (ผู้เล่นรู้ว่ารายการนี้เป็นของข้างใน)
rep("menu('แผนที่และจุดเชื่อมโยง '+z.n,L.map(w=>", "menu('แผนที่และจุดเชื่อมโยง '+((z.mw&&window.__MW&&window.__MW.mapName&&window.__MW.mapName())||z.n),L.map(w=>")
# 3 สมุดจารึกของโลกผู้ฝึกตน (บั๊ก B218-04 พบตอนทดสอบรอบ 218 มีมาตั้งแต่รอบ 206): เดินสะสมในโลกมนุษย์ครบ 500 ก้าวแล้วเกมประกาศ สมุดจารึก ปลดล็อก พร้อมเสียงเลื่อนขั้นของโลกผู้ฝึกตน กลางโลกมนุษย์
#   (กฎหมวด 34 โลกมนุษย์ไม่มีของจากโลกผู้ฝึกตน) แก้ที่ตัวจับเวลาต้นฉบับ: อยู่ในโลกมนุษย์ทั้งสองใบยังไม่ประกาศ รายการค้างในคิว กลับถึงโลกผู้ฝึกตนแล้วประกาศตามปกติ รางวัลได้ตามเดิม ไม่หาย
rep("if(D14.annQ.length&&nowt-D14.annT>4000&&mode==='play'){D14.annT=nowt;achAnnounce()}",
    "if(D14.annQ.length&&nowt-D14.annT>4000&&mode==='play'&&!(window.__MW&&window.__MW.hw&&window.__MW.hw())){D14.annT=nowt;achAnnounce()}/* รอบ 218: อยู่ในโลกมนุษย์ยังไม่ประกาศ กลับโลกผู้ฝึกตนแล้วค่อยประกาศ */")
# 3ข ตัวเตรียมเสียงการกระทำของผู้เล่นอื่น (บั๊ก B218-06 หน่วยความจำเสียงตอนข้ามโลก เป็นมาก่อนรอบ 218): ตอนมีคนอยู่ใกล้ เกมถอดรหัสเสียงการกระทำของโลกผู้ฝึกตนเตรียมไว้ทั้งชุด (ราว 330 วินาทีของเสียง)
#   ในโลกมนุษย์ไม่มีใครใช้วิชา ชุดนี้จึงไม่ต้องเตรียม เสียงที่มาถึงจริงเกมถอดตอนได้ยินแล้วเล่นตามหลังไม่เกิน 1.4 วินาทีอยู่แล้ว (plAct) แก้ที่ฟังก์ชันต้นฉบับ ไม่ห่อทับ
rep("if(Object.keys(SPA.others).length)Object.keys(PLA).forEach(k=>{if(/^q9i|^w[bc][a-z0-9]{6}$/.test(k))return;PLA[k].forEach(a=>knWant(rs(a[0])))})",
    "if(Object.keys(SPA.others).length&&!(window.__MW&&window.__MW.hw&&window.__MW.hw()))/* รอบ 218: ในโลกมนุษย์ไม่เตรียมเสียงวิชาของโลกผู้ฝึกตน */Object.keys(PLA).forEach(k=>{if(/^q9i|^w[bc][a-z0-9]{6}$/.test(k))return;PLA[k].forEach(a=>knWant(rs(a[0])))})")
# 4 ถึง 6 เสียงบันทึกจริงชุดใหม่ของสินค้าและอาชีพ 72 ไฟล์ (build_audio218.py) ฝังในชุดเสียงหลักแบบรอบ 209 ถึง 212
HERE = os.path.dirname(os.path.abspath(__file__))
ENT = json.load(open(os.path.join(HERE, 'out', 'entries218.json'), encoding='utf8'))
CRED = json.load(open(os.path.join(HERE, 'out', 'credit218.json'), encoding='utf8'))
NEWN = sorted(ENT)
if len(NEWN) != 72: raise SystemExit('หยุด: ไฟล์เสียงรอบ 218 ต้องมี 72 ไฟล์ พบ %d' % len(NEWN))
for x in NEWN:
    if x not in CRED or not re.fullmatch(r'r_mw[a-z]+_[1-9]', x) or not CRED[x].endswith(' รอบ 218') or re.search(r'undefined|NaN|null|บัตร', CRED[x]):
        raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
rep('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 218: เสียงสินค้าและอาชีพ %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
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
# ประกาศประจำวัน F4: เปลี่ยนข่าวล่าสุดเป็นรอบ 218 คงคำทักทายและจดหมายของผู้พัฒนา ข่าวเก่าอยู่ใน F5 ครบ
A0 = "const DAILY_ANN='ประกาศจากผู้พัฒนามรรคาเซียนออนไลน์ ข้าพเจ้าขอคารวะสหายทุกท่าน ข่าวล่าสุด "
A1 = " ข้าพเจ้ายังเป็นมือใหม่บนเส้นทางการสร้างเกม"
if out.count(A0) != 1: raise SystemExit('หยุด: ไม่พบต้นประกาศประจำวัน')
i = out.index(A0) + len(A0); j = out.index(A1, i)
if j - i > 3000 or "'" in out[i:j]: raise SystemExit('หยุด: ช่วงข่าวในประกาศประจำวันผิดรูป')
NGOODS = len(re.findall(r"\n  \['[a-z][a-z0-9]{1,7}','[^']+','[^']+',\d+,", BUND[BUND.index('---- src/modern/systems/goodsSystem.js ----'):BUND.index('---- src/modern/core/stateManager.js ----')]))
if NGOODS != 338: raise SystemExit('หยุด: จำนวนสินค้าในตารางกลางไม่ใช่ 338 พบ %d (แก้ข้อความข่าวและหัวบล็อกให้ตรงก่อน)' % NGOODS)
NEWS = ('11 ธันวาคม 2569 รอบ 218 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร ไปได้ทางประตูมิติในหมู่บ้านลำธารใส กดเอ็ม เลือก ประตูมิติสู่โลกปัจจุบัน เดินไปแล้วกดเอนเทอร์ '
 'ของใหม่รอบนี้ '
 'หนึ่ง ปุ่มแผนที่ กดเอ็ม ในร้านสะดวกซื้อเห็นเฉพาะจุดในร้านกับประตูทางออก ออกมาข้างนอกเห็นเฉพาะข้างนอก ร้านเหลือจุดเดียวคือประตูทางเข้า ในคอนโดกดเอ็มได้แล้ว เห็นเฉพาะของในชั้นที่ยืนอยู่ '
 'สอง ร้านสะดวกซื้อมีสินค้าใหม่ 338 อย่าง มีตู้ผลไม้สด ตู้ของว่าง ตู้ไอศกรีม มุมกาแฟสด ตู้อาหารร้อน ชั้นเบเกอรี่ ชั้นขนม และชั้นของใช้ ตู้แช่เดิมมีหมวดย่อยให้เลือก '
 'สาม ของใช้ที่ไม่ใช่ของกิน ผ้าเย็น ทิชชู่เปียก สเปรย์น้ำแร่ หนังสือพิมพ์ นิตยสาร และอาหารแมว กดไอเปิดกระเป๋า เลือกของแล้วกดเอนเทอร์เพื่อใช้ ในสวนมีแมวจรให้เอาอาหารไปให้ '
 'สี่ อาชีพใหม่ 17 อาชีพ งานของหมู่บ้านรับที่บอร์ดข้างป้อมยาม งานในร้านรับที่ป้ายรับสมัครงานในร้าน งานในสวนรับที่ป้ายหน้าทางเข้าสวน กดจีตอนไม่ได้ทำงาน เลือก ดูอาชีพอื่น แล้วเกมพาเดินไปจุดรับสมัคร '
 'ห้า งานแคชเชียร์ได้เงินตามจำนวนลูกค้าที่คิดเงินให้ คนละ 10 บาท '
 'หก ปุ่มนาฬิกา กดชิฟต์เท่ากับ ในหมู่บ้านบอกเวลาประเทศไทยจริง ในโลกปัจจุบันบอกเวลาของที่นั่น หนึ่งชั่วโมงจริงเท่ากับหนึ่งวันของโลกปัจจุบัน และเกมใช้หน่วยความจำของเครื่องน้อยลงตอนอยู่ในโลกปัจจุบัน '
 'รอบก่อนหน้า คอนโดรื่นรมย์ เรสซิเดนซ์ เดินเองได้ทุกที่ ปุ่มแท็บเลือกสิ่งรอบตัว รถมอเตอร์ไซค์ส่งของ '
 'กำลังทำต่อ โทรศัพท์เรียกรถและรับงาน น้ำมันรถ และรถยนต์ '
 'ทุกเรื่องมีในคู่มือ กดยู เลือก คู่มือละเอียดทีละเรื่อง')
if re.search(r"['\\\n]|undefined|NaN|นิยาย|ผู้ดูแลเกม|ผู้พัฒนา|เสก|บัตร", NEWS): raise SystemExit('หยุด: ข้อความข่าวมีอักขระต้องห้าม')
out = out[:i] + NEWS + out[j:]
rep("const DAILY_REQ=['รอบ 217 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร','คอนโดรื่นรมย์ เรสซิเดนซ์ เดินเองได้ทุกที่แล้ว','ข้าพเจ้ายังเป็นมือใหม่'];",
    "const DAILY_REQ=['รอบ 218 เรื่องโลกปัจจุบัน ย่านรื่นรมย์ กรุงเทพมหานคร','อาชีพใหม่ 17 อาชีพ','ข้าพเจ้ายังเป็นมือใหม่'];")
k = out.index("const DAILY_ANN='"); e = out.index("';", k)
if e - k > 9000 or out[k:e].count("'") != 1: raise SystemExit('หยุด: ประกาศยาวเกินหรือผิดรูป')
if n_edit != 8: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
if out.count('window.__MW={v:218,') != 1 or out.count('(รอบ 218) ===== */') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 217)' in out or out.count("MW.reg('career'") != 1 or out.count("MW.reg('goods'") != 1: raise SystemExit('หยุด: บล็อกใหม่ไม่ถูกต้อง')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุดนอกบล็อก เสียงใหม่', len(NEWN), 'ไฟล์ จำนวนไฟล์เสียง', tot0, '->', tot0 + len(NEWN), 'ขนาด', len(out.encode('utf8')))
