#!/usr/bin/env python3
# รอบ 227 (13 ธ.ค. 2569): สร้าง index.html จากรุ่นที่ลงเว็บอยู่ (รอบ 226 เสียงเดินและเสียงชน คอมมิต 6660fc0 ของแชทอื่น)
# ผู้บงการสั่ง 10:18 "แก้ไขเรื่องรถ ให้ไปได้ทุกที่ ลงได้ทุกที่ รถติดยาวเป็นหางว่าว ให้รถบนถนนหลบเรา ทั้งอัตโนมัติ ทั้งขับเอง ตรวจให้ละเอียด แล้วเอาลงเว็บ"
# แทนบล็อกโลกปัจจุบันทั้งก้อน (src/modern ไฟล์ที่แก้ systems/trafficSystem.js systems/carSystem.js) แก้นอกบล็อก 1 จุด (ตัวเดิน move) ไม่มีเสียงใหม่ ชุดเสียงหลักไม่เปลี่ยน
# ใช้: python3 build227.py ไฟล์รอบ226 ไฟล์ออก เลขรุ่น บล็อก.js   ทุกจุดต้องพบตามจำนวนพอดี ไม่พบหรือพบเกิน หยุดทันที ไม่เขียนไฟล์
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 226 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'
B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 226) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 226')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
# แก้นอกบล็อก 1 จุด (แก้ที่ต้นฉบับ ไม่ห่อทับ): ตัวเดินของเกม move() นั่งในรถในโลกปัจจุบันขณะเดินอัตโนมัติ (เลือกที่หมายจากเมนู M) ไม่ชนคนหรือสิ่งของข้างรถ
# รอให้ระบบรถเปลี่ยนเป็นขับอัตโนมัติ (เดิมตัวชนคนตรวจก่อนตัวรอของโลกปัจจุบัน มีป้ายหรือคนข้างรถ เลือกที่หมายแล้ว "ชน ... ตรงนี้" รถไม่ไป)
O1 = "const nb=npcBlk(nx,ny,z);if(nb){walk=false;moveBlocked=true;sfx('pbump');"
if out.count(O1) != 1: raise SystemExit('หยุด: ไม่พบตัวชนคนในตัวเดิน')
out = out.replace(O1, "{const c9=window.__MW&&window.__MW.sys&&window.__MW.sys.car?window.__MW.sys.car.C:null;if(c9&&c9.on&&walk===true&&z.mw){window.__MWWAIT=Date.now();return}}/* รอบ 227: นั่งในรถในโลกปัจจุบัน เดินอัตโนมัติไม่ชนคนหรือสิ่งของข้างรถ รอระบบรถเปลี่ยนเป็นขับอัตโนมัติ */" + O1)
# ชื่อเกมอื่น: ไม่มีในไฟล์เกม (กฎถาวร rules/standing-orders-r224.md ข้อ 1)
NX = re.compile(''.join(['li', r'fe\s*in\s*na', 'ture|aud', r'io\s*wan', 'der']), re.I)
if NX.search(out): raise SystemExit('หยุด: มีชื่อเกมอื่นในไฟล์ %r' % NX.search(out).group(0))
need = [("(รอบ 227) ===== */", 1), ("R('tf_car'", 1), ("R('tf_core'", 1), ("R('rc_y227'", 1), ("R('rc_news227'", 1), ("R('rc_guide227'", 1), ("gd:'r227'", 1), ("gd:'r226'", 1), ("const WTOP=", 1), ("const H226='รอบ 226: เสียงเดิน", 1),
        ("const yieldTo=(u,cs)=>", 1), ("const inCore=(L,l,t)=>", 1), ("const tryLC=(st,u,L,peds)=>", 1), ("const tryLC=(st,u,L)=>", 0), ("const leadV=(u,rev)=>", 1),
        ("C.pkNo++;tell(pw,1);return false", 0), ("c9.on&&walk===true&&z.mw", 1), ("const rvTurn=d=>", 1), ("const rotOK=(l,t,h)=>", 1), ("window.__BAGU={", 1), ("gd:'r225'", 1), ("MW.reg('car'", 1), ("MW.reg('traffic'", 1), ("function npcPick(z){", 1)]
for a, c in need:
    if out.count(a) != c: raise SystemExit('หยุด: ตรวจผลไม่ผ่าน %r พบ %d' % (a, out.count(a)))
if 'จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 226)' in out: raise SystemExit('หยุด: บล็อกเก่ายังอยู่')
open(dst, 'w', encoding='utf8').write(out)
print('เลขรุ่น', m[0], '->', build, 'แก้นอกบล็อก 1 จุด ขนาด', len(out.encode('utf8')))
