#!/usr/bin/env python3
# รอบ 212: สคริปต์แก้ index.html ของรอบ 211 เป็นรอบ 212 (ข้างในกับข้างนอกอาคารแยกกัน ประตูเลื่อนปิด เสียงกิน เดินอัตโนมัติรอรถผ่าน)
# จุดแก้ฟังก์ชันต้นฉบับนอกบล็อก (ไม่ห่อทับ): spOf ไม่เล่นเสียงที่อยู่คนละฝั่งผนัง / การแจ้งผู้เล่นเข้ามาใกล้ไม่นับคนละฝั่ง / bedSet ลูปบรรยากาศข้างนอกเบาในอาคาร / move รอรถผ่าน / ตัวกันเดินค้างไม่หยุดตอนรอรถ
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
B0 = '/* ===== รอบ 206 ถึง 211 (5 ถึง 7 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 211) ===== */\n'
if s.count(gtag) != 1 or s.count(B0) != 1 or s.count(B1) != 1:
    raise SystemExit('หยุด: ไม่พบตัวเกม หรือหัวท้ายบล็อกรอบ 211')
bi = s.index(B0); bj = s.index(B1) + len(B1)
gi = s.index(gtag) + len(gtag); gj = s.index('</script>', gi)
if not (gi < bi < bj <= gj):
    raise SystemExit('หยุด: บล็อกไม่อยู่ในตัวเกม')
head, tail = s[:bi], s[bj:]
n_edit = 0
def rep(old_, new_):
    # รอบ 212: จุดแก้อยู่ได้ทั้งก่อนและหลังบล็อก รวมกันต้องพบหนึ่งที่พอดี
    global head, tail, n_edit
    c1, c2 = head.count(old_), tail.count(old_)
    if c1 + c2 != 1:
        raise SystemExit('หยุด: พบ %d ที่ (ต้อง 1): %r' % (c1 + c2, old_[:90]))
    if c1: head = head.replace(old_, new_)
    else: tail = tail.replace(old_, new_)
    n_edit += 1
# ---------- จุดแก้นอกบล็อกของรอบ 210 ----------
HERE = os.path.dirname(os.path.abspath(__file__))
ENT = json.load(open(os.path.join(HERE, 'out', 'entries212.json'), encoding='utf8'))
CRED = json.load(open(os.path.join(HERE, 'out', 'credit212.json'), encoding='utf8'))
NEWN = sorted(ENT)
if len(NEWN) != 7: raise SystemExit('หยุด: ไฟล์เสียงกินต้องมี 7 ไฟล์ พบ %d' % len(NEWN))
for x in NEWN:
    if x not in CRED or not re.fullmatch(r'r_mw[a-z]+_[1-9]', x) or not CRED[x].endswith(' รอบ 212') or re.search(r'undefined|NaN|null|บัตร', CRED[x]):
        raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
# 3) ที่มาของไฟล์เสียง
if head.count('const KNBY={') != 1: raise SystemExit('หยุด: ไม่พบ KNBY หนึ่งที่')
rep('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
# 4) จำนวนไฟล์เสียง
mt = re.findall(r'const KN_TOTAL=(\d+),', head)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0])
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 212: เสียงกิน %d ไฟล์ */' % (tot0 + len(NEWN), len(NEWN)))
# 5) ชุดเสียงหลัก sfxpack (ฝังแบบรอบ 209 และ 210 ที่ทดสอบแล้ว)
tag = '<script type="application/json" id="sfxpack">'
if s.count(tag) != 1 or tail.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลักหลังตัวเกม')
i = tail.index(tag) + len(tag); j = tail.index('</script>', i)
body = tail[i:j]; P0 = json.loads(body)
if any(x in P0 for x in NEWN): raise SystemExit('หยุด: ชื่อไฟล์เสียงใหม่ซ้ำกับของเดิม')
def ent(x):
    e = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
    if 'l' in ENT[x]: e['l'] = ENT[x]['l']
    return e
k2 = body.rstrip().rfind('}')
body = body[:k2] + ''.join(', ' + json.dumps(x) + ': ' + json.dumps(ent(x)) for x in NEWN) + body[k2:]
P1 = json.loads(body)
if len(P1) != len(P0) + len(NEWN) or any(P1[x]['b'] != ENT[x]['b'] for x in NEWN) or any(P1[x] != P0[x] for x in P0): raise SystemExit('หยุด: ชุดเสียงหลักหลังแก้ไม่ตรง')
tail = tail[:i] + body + tail[j:]
n_edit += 1
# จุดแก้ฟังก์ชันต้นฉบับของรอบ 212
OCC = "if(!window.__SPRAW&&window.__MW&&window.__MW.occ&&!(window.__MW.occ(x,y)>0))return null;/* รอบ 212: ต้นเสียงอยู่คนละฝั่งของผนังอาคารในโลกปัจจุบัน (ร้านสะดวกซื้อ คอนโด) ไม่ได้ยิน */"
rep("const spOf=(x,y,R)=>{const dx=x-S.x,dy=y-S.y,d=Math.hypot(dx,dy);if(!(R>0)||!(d<=R))return null;", "const spOf=(x,y,R)=>{const dx=x-S.x,dy=y-S.y,d=Math.hypot(dx,dy);if(!(R>0)||!(d<=R))return null;" + OCC)
rep("if(d<=NEAR_IN||(JN.known[v.id]&&d<=NEAR_OUT))cur[v.id]={v,d}", "if((d<=NEAR_IN||(JN.known[v.id]&&d<=NEAR_OUT))&&!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(v.x,v.y)>0)))cur[v.id]={v,d}/* รอบ 212: คนละฝั่งของผนังอาคารไม่นับว่าอยู่ใกล้ */")
rep("const bedSet=(id,name,g,pan,lp,rate,tc)=>{try{const c=waCtx();let L=BED.L[id];", "const bedSet=(id,name,g,pan,lp,rate,tc)=>{try{if((id==='zone'||id==='ins')&&name&&window.__MW&&window.__MW.ambF){const f9=window.__MW.ambF();if(f9<1){g=g*f9;lp=Math.min(lp>0?lp:20000,1500)}}/* รอบ 212: ในอาคารของโลกปัจจุบัน ลูปบรรยากาศข้างนอกเบาและทึบ */const c=waCtx();let L=BED.L[id];")
rep("{const mb=window.__MW?window.__MW.blk(nx,ny,S.x,S.y):'';if(mb){walk=false;", "{const mb=window.__MW?window.__MW.blk(nx,ny,S.x,S.y):'';if(mb==='\\u0001')return;/* รอบ 212: เดินอัตโนมัติรอรถผ่าน ไม่หยุดเดิน */if(mb){walk=false;")
rep("if(walk&&S.x===px&&S.y===py){walk=false;say('หยุด: ก้าวต่อไปไม่ได้')}", "if(walk&&S.x===px&&S.y===py&&!(window.__MWWAIT&&Date.now()-window.__MWWAIT<600)){walk=false;say('หยุด: ก้าวต่อไปไม่ได้')}/* รอบ 212: กำลังรอรถผ่านไม่ใช่ก้าวไม่ได้ */")
rep("const t=spOf(S.x+30,S.y,100);if(!t||Math.abs(t.g-(10/30))>.05&&!t.back)o.push('เสียงเชิงพื้นที่: โมเดลระยะ inverse ผิด');", "window.__SPRAW=1;let t=null;try{t=spOf(S.x+30,S.y,100)}finally{window.__SPRAW=0}/* รอบ 212: ตัวตรวจโมเดลระยะวัดแบบไม่นับผนังอาคาร */if(!t||Math.abs(t.g-(10/30))>.05&&!t.back)o.push('เสียงเชิงพื้นที่: โมเดลระยะ inverse ผิด');")
rep("const n=W.filter(w=>w.npc&&w.z===z.id&&dist(S,w)<=r);const nd=ND.filter(a=>!a.dead&&a.z===z.id&&dist(S,a)<=r);", "const OC9=(x,y)=>!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(x,y)>0));/* รอบ 212: ปุ่ม A รอบตัว ในอาคารของโลกปัจจุบันหาเฉพาะสิ่งที่อยู่ข้างใน อยู่ข้างนอกไม่หาสิ่งที่อยู่ข้างใน */const n=W.filter(w=>w.npc&&w.z===z.id&&dist(S,w)<=r&&OC9(w.x,w.y));const nd=ND.filter(a=>!a.dead&&a.z===z.id&&dist(S,a)<=r&&OC9(a.x,a.y));")
rep("const t=spOf(S.x+3,S.y,10);if(!t||!(t.g>0&&t.g<=1)||!Number.isFinite(t.pan))o.push('เสียงเชิงพื้นที่: ตัวคำนวณตำแหน่งเสียงผิดปกติ');", "window.__SPRAW=1;let t=null;try{t=spOf(S.x+3,S.y,10)}finally{window.__SPRAW=0}/* รอบ 212: ตัวตรวจวัดแบบไม่นับผนังอาคาร */if(!t||!(t.g>0&&t.g<=1)||!Number.isFinite(t.pan))o.push('เสียงเชิงพื้นที่: ตัวคำนวณตำแหน่งเสียงผิดปกติ');")
NEED_EDIT = 11
out = head + BUND + tail
if out.count('window.__MW={v:') != 1 or 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 211)' in out or out.count('จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 212)') != 1:
    raise SystemExit('หยุด: บล็อกซ้อนกันหรือบล็อกเก่ายังอยู่')
if n_edit != NEED_EDIT or "window.__MW={v:212," not in out: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น %s -> %s แก้ %d จุดนอกบล็อก บล็อกเดิม %d ตัวอักษร บล็อกใหม่ %d ตัวอักษร เสียงใหม่ %d ไฟล์ จำนวนไฟล์เสียง %d -> %d เขียน %s ขนาด %d ไบต์' % (m[0], build, n_edit, bj - bi, len(BUND), len(NEWN), tot0, tot0 + len(NEWN), dst, len(out.encode('utf8'))))
