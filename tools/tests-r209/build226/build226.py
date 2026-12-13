#!/usr/bin/env python3
# รอบ 226: สร้าง index.html จากรุ่นที่ลงเว็บอยู่ แทนบล็อกโลกปัจจุบันทั้งก้อน (bundle226.py หลัง patch_src226.py) ฝังเสียงใหม่ 113 ไฟล์ เอาเสียงเดิม 37 ไฟล์ออก
# ผู้บงการเลือก 13 ธ.ค. 2569 (หน้าเลือกเสียงชุดที่ 11 เสียงเดิน 30 พื้นที่ และชุดที่ 12 เสียงชน 44 สิ่งในย่านรื่นรมย์) ทุกพื้นที่และทุกสิ่งได้เสียงใหม่ ไฟล์เดิมไม่มีที่ใช้จึงออกจากเกม
# แก้ฟังก์ชันและตารางต้นฉบับนอกบล็อก (แก้ที่ต้นฉบับ ไม่ห่อทับ):
#  1 ตารางชุดเสียงเท้า FT 2 ตารางพื้น FSURF 3 ชื่อพื้น SURFN 4 ตัวตรวจความดังเสียงเท้ารอบ 204 (HARD) 5 move(): เสียงชนตามสิ่งที่ชน (MW.bumpK)
#  6 ป้ายเสียงชนของ WB192 ใช้ชื่อสิ่งที่ชน (wb192.n) 7 ข้อมูล sfx189: wb192.p ของย่านรื่นรมย์ 45 รหัส ชื่อ wb192.n ลบที่มาเสียงชนเดิมใน src192
#  8 ชุดเสียงหลัก sfxpack ที่มา KNBY จำนวน KN_TOTAL 9 ล้างชื่อเกมอื่น 10 ตัวตรวจเสียงชนรอบ 192 ไม่นับรหัสตามสิ่งที่ชนของโลกปัจจุบันเป็นสถานที่ (ที่มาของไฟล์เสียงชนใหม่อยู่ใน src192)
# ใช้: python3 -I build226.py ไฟล์ที่ลงเว็บอยู่ ไฟล์ออก เลขรุ่น บล็อก.js โฟลเดอร์เสียงรอบ226 (prep226.py)
# ทุกจุดแก้ต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์ (สร้างบนรุ่นใหม่ของงานอื่นได้ ถ้าจุดยึดเปลี่ยนจะหยุดบอก)
import sys, re, json, os
src, dst, build, bundf, AUD = sys.argv[1:6]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
b0 = list(re.finditer(r'/\* ===== รอบ 206 ถึง (\d+) \([^)]*\) บล็อกโลกปัจจุบันและโลกมนุษย์', s)); b1 = list(re.finditer(r'/\* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ \(รอบ (\d+)\) ===== \*/\n', s))
if len(b0) != 1 or len(b1) != 1 or b0[0].start() >= b1[0].start(): raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกโลกปัจจุบันหนึ่งชุด')
print('บล็อกเดิม รอบ', b0[0].group(1), b1[0].group(1))
out = s[:b0[0].start()] + BUND + s[b1[0].end():]
D = json.load(open(os.path.join(AUD, 'data226.json'), encoding='utf8')); ENT = json.load(open(os.path.join(AUD, 'entries226.json'), encoding='utf8')); CRED = json.load(open(os.path.join(AUD, 'credit226.json'), encoding='utf8'))
WT, BT, FS, BK, FSETS, SN, BTT = D['WT'], D['BT'], D['FS'], D['BK'], D['FSETS'], D['SN'], D['BTT']
NEWN = sorted(ENT); OLDN = ['r_mw%s_%d' % (g, i) for g, n in (('conc', 8), ('grass', 8), ('gravel', 8), ('stone', 3), ('tile', 8), ('wall', 1), ('fence', 1)) for i in range(1, n + 1)]
if len(NEWN) != 113 or set(NEWN) != set(CRED) or len(OLDN) != 37: raise SystemExit('หยุด: จำนวนไฟล์เสียงผิด')
for x in NEWN:
    if not re.fullmatch(r'r_m5[a-z0-9]+_\d', x) or not CRED[x].endswith(' รอบ 226') or not CRED[x].startswith('ชุดเสียงที่ผู้บงการส่งมา ไฟล์ ') or re.search(r'undefined|NaN|null|บัตร|"', CRED[x]): raise SystemExit('หยุด: ชื่อหรือที่มาของเสียงผิด ' + x)
n_edit = 0
def rep(o, n, cnt=1):
    global out, n_edit
    if out.count(o) != cnt: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (out.count(o), cnt, o[:100]))
    out = out.replace(o, n); n_edit += 1
# ---------- 1 ตารางชุดเสียงเท้า ----------
rep("const FT={mwconc:rsN('mwconc'),mwgrass:rsN('mwgrass'),mwgravel:rsN('mwgravel'),mwstone:rsN('mwstone'),mwtile:rsN('mwtile'),/* รอบ 207: ชุดเสียงเท้าใหม่ของโลกปัจจุบัน แยกพื้นละชุด */",
    "const FT={" + ''.join("%s:rsN('%s')," % (g, g) for g in FSETS) + "/* รอบ 226: ชุดเสียงเท้าของโลกปัจจุบัน %d ชุดตามที่ผู้บงการเลือก (แทน 5 ชุดเดิม) */" % len(FSETS))
# ---------- 2 ตารางพื้น ----------
rep("mwr:{set:'mwconc',r:1,g:.58},mws:{set:'mwstone',r:1,g:.58},mwx:{set:'mwconc',r:1,g:.58},mwp:{set:'mwconc',r:1,g:.58},mwq:{set:'mwtile',r:1,g:.58},mwg:{set:'mwgrass',r:1,g:.6},mwv:{set:'mwgravel',r:1,g:.56}",
    ','.join("m5%s:{set:'%s',r:1,g:.58}" % (t, FS[t]) for t in WT) + "/* รอบ 226: พื้นโลกปัจจุบัน 30 พื้นที่ (ผู้บงการเลือกเสียงเดิน หน้าเลือกเสียงชุดที่ 11) ความดังเท่ากันทุกพื้น */")
# ---------- 3 ชื่อพื้น ----------
rep("mwr:'ถนนคอนกรีต',mws:'ทางเท้าปูแผ่นหิน',mwx:'ทางม้าลาย',mwp:'ทางเดินคอนกรีตในสวน',mwq:'ลานปูกระเบื้อง',mwg:'สนามหญ้า',mwv:'ลานกรวด'",
    ','.join("m5%s:'%s'" % (t, SN[t]) for t in WT) + "/* รอบ 226: ชื่อตรงกับวัสดุของเสียงเท้าที่เลือก */")
# ---------- 4 ตัวตรวจความดังเสียงเท้า (รอบ 204): ชุดก้าวเดี่ยวสั้นตามธรรมชาติ ----------
rep("HARD={street77:1,carpet77:1,mwconc:1,mwtile:1,mwgravel:1,mwstone:1,};/* รอบ 207: mwtile mwgravel mwstone = ก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์ ยาว 0.15 ถึง 0.25 วินาทีตามธรรมชาติ ไม่ใช่เศษที่ตัดจากไฟล์ยาว *//* รอบ 206: mwconc = รองเท้าบนคอนกรีตของโลกปัจจุบัน ก้าวเต็มยาว 0.12 ถึง 0.13 วินาที */",
    "HARD={street77:1,carpet77:1," + ''.join('%s:1,' % g for g in FSETS) + "};/* รอบ 226: ชุดเสียงเท้าของโลกปัจจุบัน %d ชุด = ก้าวเดี่ยวที่บันทึกมาเป็นก้าวละไฟล์ (ชุดเสียงที่ผู้บงการส่งมา) ตัดเฉพาะช่วงเงียบหัวท้าย ยาวสั้นตามธรรมชาติ ไม่ใช่เศษที่ตัดจากไฟล์ยาว */" % len(FSETS))
# ---------- 5 move(): เสียงชนตามสิ่งที่ชน ----------
rep("if(mb){walk=false;moveBlocked=true;wbHit(z.id,'solid',z.id);blockSay(mb);return}",
    "if(mb){walk=false;moveBlocked=true;wbHit((window.__MW.bumpK&&window.__MW.bumpK(nx,ny))||z.id,'solid',z.id);blockSay(mb);return/* รอบ 226: เสียงชนตามสิ่งที่ชนในย่านรื่นรมย์ 44 แบบ (ผู้บงการเลือก) ไม่รู้สิ่งที่ชนใช้เสียงชนของเขต */}")
# ---------- 6 ป้ายเสียงชน ----------
rep("Object.keys(PL).forEach(id=>PL[id].forEach(e=>lab(e[0],'เสียงชนผนังของ '+((Z.find(z=>z.id===id)||{}).n||id))));",
    "Object.keys(PL).forEach(id=>PL[id].forEach(e=>lab(e[0],(D.n&&D.n[id])?String(D.n[id]):'เสียงชนผนังของ '+((Z.find(z=>z.id===id)||{}).n||id))));/* รอบ 226: D.n = ป้ายของรหัสเสียงชนที่ไม่ใช่เขต */")
# ---------- 6.1 ตัวตรวจเสียงชนรอบ 192: ชุดเสียงไม่ซ้ำกันเฉพาะสถานที่ รหัสตามสิ่งที่ชนในโลกปัจจุบันใช้ไฟล์ร่วมกันได้ ----------
rep("const sg={};let dup=0;Object.keys(PL).forEach(id=>{const s=PL[id].map(e=>e[0]).sort().join('|');if(sg[s])dup++;sg[s]=1});",
    "const sg={};let dup=0;Object.keys(PL).forEach(id=>{if(/^mw\\d+_/.test(id))return;const s=PL[id].map(e=>e[0]).sort().join('|');if(sg[s])dup++;sg[s]=1});/* รอบ 226: รหัสเสียงชนตามสิ่งที่ชนในโลกปัจจุบัน (mw1_สิ่งที่ชน) ไม่ใช่สถานที่ สิ่งที่เป็นวัสดุเดียวกันใช้เสียงเดียวกันได้ตามที่ผู้บงการเลือก ตัวตรวจ au_bump26 ของโลกปัจจุบันตรวจแทน */")
# ---------- 7 ข้อมูล sfx189 ----------
tg = '<script type="application/json" id="sfx189">'
if out.count(tg) != 1: raise SystemExit('หยุด: ไม่พบข้อมูล sfx189')
i = out.index(tg) + len(tg); j = out.index('</script>', i); body = out[i:j]; O = json.loads(body)
if json.dumps(O, ensure_ascii=False, separators=(',', ':')) != body: raise SystemExit('หยุด: ข้อมูล sfx189 เขียนกลับไม่ตรงรูปเดิม')
X = O.get('man') if isinstance(O.get('man'), dict) else O
W = X.get('wb192'); S2 = X.get('src192')
if not isinstance(W, dict) or not isinstance(S2, dict) or W.get('p', {}).get('mw1') != [['r_mwwall_1', 0.85, 0], ['r_mwfence_1', 0.4, 0]] or 'n' in W: raise SystemExit('หยุด: ข้อมูลเสียงชนของย่านรื่นรมย์ไม่ใช่รุ่นที่คาด')
if any(('mw1_' + t) in W['p'] for t in BT): raise SystemExit('หยุด: มีรหัสเสียงชนรอบ 226 อยู่แล้ว')
W['p']['mw1'] = [['r_m5kcon_1', 0.8, 0]]
NM = {t: 'เสียงชน' + BTT[t] for t in BT}; NM['car_moving'] = 'เสียงแตรรถที่กำลังวิ่งผ่านตรงหน้า ตอนจะก้าวลงไปในย่านรื่นรมย์'; NM['median'] = 'เสียงสะดุดขอบเกาะกลางถนนเลียบเมือง'
for t in BT: W['p']['mw1_' + t] = [['r_%s_1' % BK[t], 0.8, 0]]
W['n'] = {'mw1_' + t: NM[t] for t in BT}
for x in ('r_mwwall_1', 'r_mwfence_1'):
    if x not in S2: raise SystemExit('หยุด: ไม่พบที่มา ' + x)
    del S2[x]
for g in sorted(set(BK.values())):
    x = 'r_%s_1' % g
    if x in S2 or x not in CRED: raise SystemExit('หยุด: ที่มาเสียงชน ' + x)
    S2[x] = ['ชนผนัง', CRED[x]]
out = out[:i] + json.dumps(O, ensure_ascii=False, separators=(',', ':')) + out[j:]; n_edit += 1
# ---------- 8 ชุดเสียงหลัก ที่มา และจำนวน ----------
for x in OLDN:
    rx = re.compile(r'"%s":"(?:[^"\\]|\\.)*",' % re.escape(x))
    if len(rx.findall(out)) != 1: raise SystemExit('หยุด: ที่มาของ %s พบ %d ที่' % (x, len(rx.findall(out))))
    out = rx.sub('', out, count=1)
rep('const KNBY={', 'const KNBY={' + ''.join(json.dumps(x, ensure_ascii=False) + ':' + json.dumps(CRED[x], ensure_ascii=False) + ',' for x in NEWN))
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0]); tot1 = tot0 - len(OLDN) + len(NEWN)
rep('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 226: เสียงเท้า 18 ชุด 82 ไฟล์ และเสียงชน 31 ไฟล์ของย่านรื่นรมย์ตามที่ผู้บงการเลือก (เพิ่ม 113) เสียงเท้า 5 ชุดเดิมและเสียงชน 2 ไฟล์เดิมออก (ลบ 37) */' % tot1)
tag = '<script type="application/json" id="sfxpack">'
if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = out.index(tag) + len(tag); j = out.index('</script>', i); P0 = json.loads(out[i:j])
if any(x not in P0 for x in OLDN) or any(x in P0 for x in NEWN): raise SystemExit('หยุด: ชุดเสียงหลักไม่ใช่รุ่นที่คาด')
if any(ENT[x]['b'] == P0[y].get('b') for x in NEWN for y in P0 if isinstance(P0[y], dict)): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว')
if json.dumps(P0) != out[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
P1 = {k: v for k, v in P0.items() if k not in OLDN}
for x in NEWN: P1[x] = {'b': ENT[x]['b'], 'd': float(ENT[x]['d'])}
out = out[:i] + json.dumps(P1) + out[j:]; n_edit += 1
if len(P1) != len(P0) - len(OLDN) + len(NEWN): raise SystemExit('หยุด: จำนวนในชุดเสียงหลักผิด')
# ---------- 9 ชื่อเกมอื่น ----------
n_cafe = out.count('CafeTycoon') + len(re.findall(r'life\s*in\s*nature|audio\s*wander', out, re.I))
out = out.replace('ชุดเสียง Life In Nature ที่', 'ชุดเสียงที่').replace('Life In Nature/', 'ชุดเสียงต้นแบบ/')
out = re.sub(r'(แบบ|ตาม)เกม\s*Life\s*[iI]n\s*Nature', r'\1เกมต้นแบบ', out); out = re.sub(r'Life\s*[iI]n\s*Nature', 'เกมต้นแบบ', out)
out = re.sub(r'เกม(ร้านกาแฟ)?\s*CafeTycoon', lambda m: 'เกม' + (m.group(1) or '') + 'ต้นแบบ', out).replace('CafeTycoon', 'เกมต้นแบบ')
if re.search(r'life\s*in\s*nature|audio\s*wander|cafe\s*tycoon', out, re.I): raise SystemExit('หยุด: ยังมีชื่อเกมอื่นในไฟล์')
# ---------- ตรวจผล ----------
if n_edit != 11: raise SystemExit('หยุด: จำนวนจุดที่แก้ไม่ตรง %d' % n_edit)
left = re.findall(r'r_mw(?:conc|stone|tile|grass|gravel|wall|fence)_\d|[\'"]mw(?:conc|stone|tile|grass|gravel)[\'"]|\bmw[rsxpqgvfcw]:\{set', out)
if left: raise SystemExit('หยุด: ยังมีการอ้างเสียงหรือพื้นเดิม %r' % left[:5])
need = [("MW.rule('w_wtop'", 1), ("MW.rule('w_btop'", 1), ("R('au_bump26'", 1), ("R('au_files26'", 1), ('window.__MW.bumpK(nx,ny))||z.id', 1), ("m5road_main:{set:'", 1), ("m5road_main:'", 1), ('(รอบ 226) ===== */', 1), ('const stepNow=g=>', 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้', n_edit, 'จุด เสียงใหม่', len(NEWN), 'เสียงเดิมออก', len(OLDN), 'จำนวนไฟล์เสียง', tot0, '->', tot1, 'ล้างชื่อเกมอื่น', n_cafe, 'จุด ขนาด', len(out.encode('utf8')))
