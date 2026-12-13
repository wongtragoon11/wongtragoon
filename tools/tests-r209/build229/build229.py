#!/usr/bin/env python3
# รอบ 229 (13 ธ.ค. 2569): สร้าง index.html จากรุ่นรอบ 228 (คอมมิต 2a5258c) แทนบล็อกโลกปัจจุบัน รถทะลุได้ทุกอย่างยกเว้นอาคาร ไม่มีเสียงใหม่ ไม่แก้นอกบล็อก
# ผู้บงการสั่ง 15:13 "กดหาสถานที่ ข้างหน้ามีกำแพงไม่ไปไหน ถอยก็ไม่ได้" 15:18 "รถผู้เล่นทะลุได้ทุกอย่าง ยกเว้นห้อง อาคาร รีบทำเลย"
# ใช้: python3 build229.py ไฟล์รอบ228 ไฟล์ออก เลขรุ่น บล็อก.js
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 228 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 228) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 228')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
if out.count('c9.on&&walk===true&&z.mw') != 1: raise SystemExit('หยุด: ตัวรอของตัวเดินรอบ 227 หาย')
# ชื่อเกมอื่น: ไม่มีในไฟล์เกม (กฎถาวร rules/standing-orders-r224.md ข้อ 1)
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der']), re.I)
if NX.search(out): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์ %r' % NX.search(out).group(0))
need = [("(รอบ 229) ===== */", 1), ("R('rc_g229'", 1), ("R('rc_news229'", 1), ("gd:'r229'", 1), ("gd:'r228'", 1), ("const gOk=(x,y)=>", 1), ("const gL=(l,t)=>", 1), ("R('rc_snd228'", 1), ("const revBeep=now=>", 1),
        ("c9.on&&walk===true&&z.mw", 1), ("MW.reg('car'", 1), ("window.__BAGU={", 1), ("function npcPick(z){", 1), ('"r_mwrevb_1": {"b": "', 1), ("if(n)return 'ผู้เล่นอีกคน'", 1), ("const occWhy=(x,y)=>", 1), ("const nearC=cs=>", 1), ("rxPos(r||{x,y,T},o)", 1), ("if(!inC&&dist()>2){if(EV.sent)", 0), ("!cellWhy(c[0],c[1],1)&&!occWhy(c[0],c[1])", 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 228)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'ขนาด', len(out.encode('utf8')))
