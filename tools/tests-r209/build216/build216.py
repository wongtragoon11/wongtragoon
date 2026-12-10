#!/usr/bin/env python3
# รอบ 216: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 215) แทนบล็อกโลกปัจจุบัน และแก้ฟังก์ชันต้นฉบับ 5 จุด (ไม่ห่อทับ) เสียงใหม่ 1 ไฟล์
# ใช้: python3 build216.py ไฟล์ปัจจุบัน ไฟล์ออก เลขรุ่น บล็อก.js
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 215 (5 ถึง 11 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 215) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 215 (ไฟล์ฐานต้องเป็นรอบ 215 ที่ลงเว็บอยู่)')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
OCC = "!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(%s)>0))"
PATCH = [
 # 1 ปุ่ม A หมวดผู้คนและร้านค้า: เฉพาะฝั่งเดียวกับผู้เล่น (เดิมตัวกรองรอบ 212 ไปอยู่ในฟังก์ชัน radar ตัวเก่าที่ไม่ได้ใช้แล้ว)
 ("if(c[0]==='npc')W.forEach(w=>{if(!w||!w.npc||w.z!==z.id||!Number.isFinite(w.x)||!Number.isFinite(w.y))return;const d=dist(S,w);if(!(d<=R0))return;",
  "if(c[0]==='npc')W.forEach(w=>{if(!w||!w.npc||w.z!==z.id||!Number.isFinite(w.x)||!Number.isFinite(w.y))return;const d=dist(S,w);if(!(d<=R0))return;if(!" + (OCC % "w.x,w.y") + ")return;/* รอบ 216 */"),
 # 2 ปุ่ม A หมวดสัตว์อสูรของผู้เล่นอื่น
 ("const d=Math.hypot(t[2]-S.x,t[3]-S.y);if(!(d<=R0))return;L.push([d,String(t[1])+' สัตว์อสูรของ '",
  "const d=Math.hypot(t[2]-S.x,t[3]-S.y);if(!(d<=R0))return;if(!" + (OCC % "+t[2],+t[3]") + ")return;/* รอบ 216 */L.push([d,String(t[1])+' สัตว์อสูรของ '"),
 # 3 ปุ่ม Tab หมวดผู้เล่น ศิษย์ สัตว์อสูร (รายชื่อคนรอบตัวของระบบเลือกเป้า) เฉพาะฝั่งเดียวกัน
 ("const list=cat=>{const z=zoneAt(S.x,S.y);if(!z||!on())return [];const u=me();let L=[];try{L=(HOOK.liveAll&&HOOK.liveAll())||[]}catch(e){L=[]}",
  "const list=cat=>{const z=zoneAt(S.x,S.y);if(!z||!on())return [];const u=me();let L=[];try{L=(HOOK.liveAll&&HOOK.liveAll())||[]}catch(e){L=[]}try{L=L.filter(v=>!v||!Number.isFinite(+v.x)||!Number.isFinite(+v.y)||" + (OCC % "+v.x,+v.y") + ")}catch(e){}/* รอบ 216 */"),
 # 4 ปุ่ม P ผู้เล่นรอบตัว
 ("const L=raw.filter(v=>v.id!==u.uid&&Math.abs(v.x-S.x)<=39&&Math.abs(v.y-S.y)<=39);",
  "const L=raw.filter(v=>v.id!==u.uid&&Math.abs(v.x-S.x)<=39&&Math.abs(v.y-S.y)<=39&&" + (OCC % "v.x,v.y") + ");/* รอบ 216 */"),
 # 5 ตัวเดินอัตโนมัติ: ช่วงที่กำลังรอรถผ่าน (โลกปัจจุบัน รอบ 212) ไม่นับเป็นเดินวนที่เดิม
 #   เดิมยืนช่องเดิมครบ 3 จังหวะ (ราวครึ่งวินาที) ตัวกันเดินวนสั่งหยุดทันที การรอรถได้ถึง 20 วินาทีของรอบ 212 จึงไม่เคยทำงานจริงตอนรถเยอะ (พบ 11 ธ.ค. 2569 จากชุดทดสอบงานส่งของที่ผ่านบ้างตกบ้าง)
 ("{const key=S.x+','+S.y;if(awHist.filter(k=>k===key).length>=3){walk=false;awHist.length=0;return say('หยุด: เดินวนที่เดิม ไปต่อไม่ได้')}awHist.push(key);if(awHist.length>12)awHist.shift()}",
  "{const key=S.x+','+S.y,wt=!!(window.__MWWAIT&&Date.now()-window.__MWWAIT<600);window.__MWWG=1;if(!wt){if(awHist.filter(k=>k===key).length>=3){walk=false;awHist.length=0;return say('หยุด: เดินวนที่เดิม ไปต่อไม่ได้')}awHist.push(key);if(awHist.length>12)awHist.shift()}}/* รอบ 216: กำลังรอรถผ่านไม่ใช่เดินวนที่เดิม */"),
]
for o, n in PATCH:
    if out.count(n) == 1 and out.count(o) == 0: continue
    if out.count(o) != 1: raise SystemExit('หยุด: ไม่พบฟังก์ชันต้นฉบับหนึ่งที่: ' + o[:70])
    out = out.replace(o, n)
# เสียงใหม่ 1 ไฟล์ (ร่างล้มลงพื้น) ใส่ที่มาใน KNBY นับจำนวนใน KN_TOTAL และฝังในชุดเสียงหลัก (แบบเดียวกับรอบ 214 และ 215)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ENT = json.load(open(os.path.join(HERE, 'out', 'entries216.json'), encoding='utf8')); CRED = json.load(open(os.path.join(HERE, 'out', 'credit216.json'), encoding='utf8'))
NEWN = sorted(ENT)
if NEWN != ['r_mwfall_1'] or any(not CRED[x].endswith(' รอบ 216') or re.search(r'undefined|NaN|null|บัตร', CRED[x]) for x in NEWN): raise SystemExit('หยุด: เสียงรอบ 216 ผิด')
if any(('"%s":' % x) in out for x in NEWN): raise SystemExit('หยุด: ชื่อเสียงซ้ำของเดิม')
if out.count('const KNBY={') != 1: raise SystemExit('หยุด: ไม่พบ KNBY หนึ่งที่')
out = out.replace('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
out = out.replace('const KN_TOTAL=%s,' % mt[0], 'const KN_TOTAL=%d,/* รอบ 216: เสียงร่างล้ม %d ไฟล์ */' % (int(mt[0]) + len(NEWN), len(NEWN)))
tag = '<script type="application/json" id="sfxpack">'
if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i2 = out.index(tag) + len(tag); j2 = out.index('</script>', i2); body = out[i2:j2]; P0 = json.loads(body)
if any(x in P0 for x in NEWN): raise SystemExit('หยุด: ชื่อเสียงซ้ำของเดิม')
k2 = body.rstrip().rfind('}'); body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps({'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}) for x in NEWN) + body[k2:]
Q1 = json.loads(body)
if len(Q1) != len(P0) + len(NEWN) or any(Q1[x] != P0[x] for x in P0): raise SystemExit('หยุด: ชุดเสียงหลักเปลี่ยนเกินที่ตั้งใจ')
out = out[:i2] + body + out[j2:]
if out.count('window.__MW={v:216,') != 1 or out.count('(รอบ 216) ===== */') != 1 or out.count('window.__MWTAB') < 2: raise SystemExit('หยุด: บล็อกใหม่ไม่ถูกต้อง')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'ขนาด', len(out.encode('utf8')))
