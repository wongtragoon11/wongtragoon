#!/usr/bin/env python3
# รอบ 228 (13 ธ.ค. 2569): สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 227 รถไม่ติด คอมมิต 014c766)
# ผู้บงการสั่ง 12:03 "ให้มีเสียงไฟถอยถ้ามีเสียงแต่ทั้งสองอย่างนี้" "แล้วก็เสียงเบรคทั้ง 3 อย่างนี้ให้คนอื่นได้ยินด้วย"
# แทนบล็อกโลกปัจจุบันทั้งก้อน (src/modern ไฟล์ที่แก้ carSystem audioSystem bikeSystem phoneSystem ดู patch_src228.py)
# เสียงใหม่ 1 ไฟล์ r_mwrevb_1 (เสียงเตือนถอยหลัง บันทึกจริง Freesound 196567 CC0) ใส่ชุดเสียงหลัก ที่มา KNBY จำนวน KN_TOTAL ไม่ลบเสียงเดิม ไม่แก้นอกบล็อก
# ใช้: python3 build228.py ไฟล์รอบ227 ไฟล์ออก เลขรุ่น บล็อก.js   ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, re, os, json, base64
src, dst, build, bundf = sys.argv[1:5]
D = os.path.dirname(os.path.abspath(__file__))
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 227 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 227) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 227')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
# ---------- เสียงใหม่: ชุดเสียงหลัก ที่มา จำนวน ----------
NEW = 'r_mwrevb_1'
mp3 = open(os.path.join(D, NEW + '.mp3'), 'rb').read()
if not (4000 < len(mp3) < 20000) or mp3[:3] not in (b'ID3',) and mp3[0] != 0xFF: raise SystemExit('หยุด: ไฟล์เสียงใหม่ผิดรูป')
CRED = ('Freesound เลขเสียง 196567 ชื่อ truck backup beeps ผู้บันทึก tambascot ใบอนุญาต CC0 สาธารณสมบัติ เสียงบันทึกจริง ดึงจากชุดข้อมูล FSD50K '
        '(Fonseca และคณะ Music Technology Group มหาวิทยาลัย Pompeu Fabra) ที่ huggingface.co/datasets/Fhrozen/FSD50k รุ่น ccf1acaff12f ไฟล์ clips/dev/196567.wav '
        'เสียงเตือนถอยหลังของรถบรรทุกดังติ๊ดหนึ่งครั้ง ใช้เป็นเสียงเตือนถอยหลัง (ไฟถอยมีเสียง) ของรถเช่าทุกคัน ตัดช่วงวินาที 1.10 ถึง 1.72 ค่อยๆ เข้าและออก ปรับระดับ -3.0 dB รอบ 228')
if out.count('const KNBY={') != 1 or ('"%s":' % NEW) in out: raise SystemExit('หยุด: ที่มาเสียงไม่ใช่รุ่นที่คาด')
out = out.replace('const KNBY={', 'const KNBY={' + json.dumps(NEW, ensure_ascii=False) + ':' + json.dumps(CRED, ensure_ascii=False) + ',')
mt = re.findall(r'const KN_TOTAL=(\d+),', out)
if len(mt) != 1: raise SystemExit('หยุด: ไม่พบ KN_TOTAL หนึ่งที่')
tot0 = int(mt[0]); tot1 = tot0 + 1
out = out.replace('const KN_TOTAL=%d,' % tot0, 'const KN_TOTAL=%d,/* รอบ 228: เสียงเตือนถอยหลัง r_mwrevb_1 (เพิ่ม 1) */' % tot1)
tag = '<script type="application/json" id="sfxpack">'
if out.count(tag) != 1: raise SystemExit('หยุด: ไม่พบชุดเสียงหลัก')
i = out.index(tag) + len(tag); j = out.index('</script>', i); P0 = json.loads(out[i:j])
if json.dumps(P0) != out[i:j]: raise SystemExit('หยุด: ชุดเสียงหลักเขียนกลับไม่ตรงรูปเดิม')
if NEW in P0 or len(P0) != tot0: raise SystemExit('หยุด: ชุดเสียงหลักไม่ใช่รุ่นที่คาด %d' % len(P0))
b64 = base64.b64encode(mp3).decode('ascii')
if any(isinstance(v, dict) and v.get('b') == b64 for v in P0.values()): raise SystemExit('หยุด: ไฟล์เสียงใหม่ซ้ำกับเสียงที่ฝังอยู่แล้ว')
P0[NEW] = {'b': b64, 'd': 0.62}
out = out[:i] + json.dumps(P0) + out[j:]
# ชื่อเกมอื่น: ไม่มีในไฟล์เกม (กฎถาวร rules/standing-orders-r224.md ข้อ 1)
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der|ca', r'fe\s*ty', 'coon']), re.I)
if NX.search(out): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์ %r' % NX.search(out).group(0))
need = [("(รอบ 228) ===== */", 1), ("R('rc_snd228'", 1), ("R('rc_news228'", 1), ("R('rc_guide228'", 1), ("gd:'r228'", 1), ("gd:'r227'", 1), ("gd:'r226'", 1),
        ("const revBeep=now=>", 1), ("const brkAir=(now,v0,T)=>", 1), ("const newsUp=()=>", 1), ("if(nb9)newsUp();", 1), ("mwrcrv:[[['r_mwrevb_1']", 1), ("mwthorn:[[['r_mwthorn_1']", 1),
        ("mwrcbk:90", 1), ("hp:'mwbkhn1'", 1), ("hp:'mwbkhn2'", 1), ("mp(TY().hp||'mwthorn')", 1), ("act(T.hp||'mwthorn')", 1), ("'r_mwrevb_1','r_mwtbrk_1','r_mwair_1']", 1),
        ("c9.on&&walk===true&&z.mw", 1), ("const yieldTo=(u,cs)=>", 1), ("window.__BAGU={", 1), ("gd:'r225'", 1), ("MW.reg('car'", 1), ("MW.reg('audio'", 1), ("MW.reg('bike'", 1),
        ("function npcPick(z){", 1), ('"%s": {"b": "' % NEW, 1), ('"%s":"Freesound เลขเสียง 196567' % NEW, 1), ("const KN_TOTAL=%d," % tot1, 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 227)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'เสียงใหม่ 1 จำนวนไฟล์เสียง', tot0, '->', tot1, 'ขนาด', len(out.encode('utf8')))
