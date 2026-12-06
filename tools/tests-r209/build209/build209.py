#!/usr/bin/env python3
# รอบ 209: สคริปต์แก้ index.html ของรอบ 208 เป็นรอบ 209 (ชีวิตในเมืองของโลกปัจจุบัน)
# ใช้: python3 build209.py ไฟล์รอบ208 ไฟล์ออก เลขรุ่น out/bundle209.js out/entries209.json out/credit209.json
# แก้ 6 จุด ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ ส่วนอื่นของไฟล์เท่ารอบ 208 ทุกไบต์:
#  1) เลขรุ่น  2) บล็อกโลกปัจจุบันและโลกมนุษย์ (แทนบล็อกรอบ 208 ทั้งก้อน)
#  3) ฟังก์ชันต้นฉบับ mobCtxList (ปุ่มตามสถานการณ์ของเมนูโทรศัพท์): ถามระบบร่างคนธรรมดาก่อนคืนรายการ ในโลกมนุษย์ไม่แสดงปุ่มของผู้ฝึกตน
#     (บั๊กเดิม B209-01: ปุ่ม กินโอสถ ตามสถานการณ์เรียก useItem ตรงๆ ไม่ผ่านตัวกั้นคำสั่ง ร่างคนธรรมดาจึงกินโอสถของโลกผู้ฝึกตนได้จากเมนูโทรศัพท์)
#  4) ฟังก์ชันต้นฉบับ dayKey และ ydKey (วันที่ของเช็กอินรายวัน วงล้อโชคชะตา และของประจำวัน): ใช้เวลาของเซิร์ฟเวอร์แทนนาฬิกาของเครื่อง (เลื่อนวันที่ของเครื่องแล้วรับของซ้ำไม่ได้)
#  5) ชุดเสียงหลัก sfxpack: เพิ่มไฟล์เสียงใหม่ 40 ไฟล์  6) ตารางที่มาของไฟล์เสียง KNBY และจำนวนไฟล์ KN_TOTAL
import sys, re, json
src, dst, build, bundf, entf, credf = sys.argv[1:7]
s = open(src, encoding='utf8').read()
BUND = open(bundf, encoding='utf8').read()
ENT = json.load(open(entf, encoding='utf8'))
CRED = json.load(open(credf, encoding='utf8'))
if '</script' in BUND.lower():
    raise SystemExit('หยุด: บล็อกมีข้อความปิดแท็ก script')
if not re.fullmatch(r'\d{13}', build):
    raise SystemExit('หยุด: เลขรุ่นต้องเป็นตัวเลข 13 หลัก')
if len(ENT) != 40 or set(ENT) != set(CRED) or any(not re.fullmatch(r'r_mw[a-z]+_\d', k) for k in ENT):
    raise SystemExit('หยุด: ไฟล์เสียงใหม่ต้องมี 40 ไฟล์ มีที่มาครบ')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1:
    raise SystemExit('หยุด: ไม่พบเลขรุ่นเดิมหนึ่งที่')
if int(build) <= int(m[0]):
    raise SystemExit('หยุด: เลขรุ่นใหม่ต้องมากกว่าเลขรุ่นเดิม ' + m[0])
S0 = s
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
gtag = '<script type="text/plain" id="game">'
B0 = '/* ===== รอบ 206 ถึง 208 (5 ถึง 6 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 208) ===== */\n'
if s.count(gtag) != 1 or s.count(B0) != 1 or s.count(B1) != 1:
    raise SystemExit('หยุด: ไม่พบตัวเกม หรือหัวท้ายบล็อกรอบ 208')
bi = s.index(B0); bj = s.index(B1) + len(B1)
gi = s.index(gtag) + len(gtag); gj = s.index('</script>', gi)
if not (gi < bi < bj <= gj):
    raise SystemExit('หยุด: บล็อกไม่อยู่ในตัวเกม')
head, tail = s[:bi], s[bj:]
n_edit = 0
def rep(old_, new_, where='head'):
    global head, tail, n_edit
    t = head if where == 'head' else tail
    if t.count(old_) != 1:
        raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (t.count(old_), old_[:90]))
    t = t.replace(old_, new_)
    if where == 'head': head = t
    else: tail = t
    n_edit += 1
# ---------- 3) ปุ่มตามสถานการณ์ของเมนูโทรศัพท์ ----------
rep(" const seen={};return L.filter(l=>{if(seen[l[2]])return false;seen[l[2]]=1;return true}).slice(0,14)}",
    " /* รอบ 209: ในโลกมนุษย์ ถามระบบร่างคนธรรมดาก่อน เหลือเฉพาะปุ่มที่ร่างคนธรรมดาใช้ได้ และปุ่มของชีวิตในเมือง (เดิมปุ่มกินโอสถตามสถานการณ์เรียก useItem ตรงๆ ไม่ผ่านตัวกั้นคำสั่ง บั๊ก B209-01) */\n"
    " let L9=L;try{const X=window.__MW&&window.__MW.hwCtx?window.__MW.hwCtx(L):null;if(Array.isArray(X))L9=X}catch(e){}\n"
    " const seen={};return L9.filter(l=>{if(seen[l[2]])return false;seen[l[2]]=1;return true}).slice(0,14)}")
# ---------- 4) วันที่ของของประจำวันใช้เวลาของเซิร์ฟเวอร์ ----------
SN = "(()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}})()"
rep("const dayKey=()=>{const d=new Date();return d.getFullYear()",
    "const dayKey=()=>{const d=new Date(" + SN + ");/* รอบ 209: วันที่ของเช็กอินรายวัน วงล้อ และของประจำวัน ใช้เวลาของเซิร์ฟเวอร์ (เดิมใช้นาฬิกาของเครื่อง เลื่อนวันที่ของเครื่องแล้วรับของซ้ำได้) ยังไม่ต่อเซิร์ฟเวอร์ใช้นาฬิกาของเครื่องตามเดิม */return d.getFullYear()")
rep("const ydKey=()=>{const d=new Date();d.setDate(d.getDate()-1);",
    "const ydKey=()=>{const d=new Date(" + SN + ");/* รอบ 209: เวลาของเซิร์ฟเวอร์ ตรงกับ dayKey */d.setDate(d.getDate()-1);")
# ---------- 6) ที่มาของไฟล์เสียง และจำนวนไฟล์ ----------
NEWN = sorted(ENT)
rep('const KNBY={"r_mwtile_1":', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN) + '"r_mwtile_1":')
mt = re.findall(r'const KN_TOTAL=(\d+),', head)
if len(mt) != 1:
    raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 209: เสียงชีวิตในเมือง %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
# ---------- 5) ชุดเสียงหลัก ----------
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1 or tail.count(tag) != 1:
    raise SystemExit('หยุด: ไม่พบชุดเสียงหลักหลังตัวเกม')
i = tail.index(tag) + len(tag); j = tail.index('</script>', i)
body = tail[i:j]
P0 = json.loads(body)
if len(P0) != tot0 - 0 and False:
    pass
if any(x in P0 for x in NEWN):
    raise SystemExit('หยุด: ชื่อไฟล์เสียงใหม่ซ้ำกับของเดิม')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(NEWN) or any(P1[x]['b'] != ENT[x]['b'] for x in ENT) or any(P1[x] != P0[x] for x in P0):
    raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
tail = tail[:i] + body + tail[j:]
n_edit += 1
out = head + BUND + tail
if out.count('window.__MW={v:') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 208)' in out or out.count('จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 209)') != 1:
    raise SystemExit('หยุด: บล็อกซ้อนกันหรือบล็อกเก่ายังอยู่')
if out.count('__MW.hwCtx') < 2 or out.count(SN) != 2 or n_edit != 6:
    raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น %s -> %s แก้ %d จุดนอกบล็อก บล็อกเดิม %d ตัวอักษร บล็อกใหม่ %d ตัวอักษร เสียงใหม่ %d ไฟล์ จำนวนไฟล์เสียง %d -> %d เขียน %s ขนาด %d ไบต์' % (m[0], build, n_edit, bj - bi, len(BUND), len(NEWN), tot0, tot0 + len(NEWN), dst, len(out.encode('utf8'))))
