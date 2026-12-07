#!/usr/bin/env python3
# รอบ 213 ส่วนที่ 2: แก้ index.html รอบ 213 ที่ขึ้นเว็บแล้ว 3 จุด: เลขรุ่น บล็อกโลกปัจจุบันทั้งก้อน (มีรถมอเตอร์ไซค์ไรเดอร์ วันในเกม) และ move ไม่เล่นเสียงเท้าตอนขี่รถ (window.__MWRIDE)
# ใช้: python3 build213.py ไฟล์ปัจจุบัน ไฟล์ออก เลขรุ่น บล็อก.js
import sys, re
src, dst, build, bundf = sys.argv[1:5]
s = open(src, encoding='utf8').read(); BUND = open(bundf, encoding='utf8').read()
if '</script' in BUND.lower() or not re.fullmatch(r'\d{13}', build): raise SystemExit('หยุด: บล็อกหรือเลขรุ่นผิด')
m = re.findall(r'<meta name="ipo-build" content="(\d+)">', s)
if len(m) != 1 or int(build) <= int(m[0]): raise SystemExit('หยุด: เลขรุ่นเดิมหรือใหม่ผิด')
s = s.replace('<meta name="ipo-build" content="%s">' % m[0], '<meta name="ipo-build" content="%s">' % build)
B0 = '/* ===== รอบ 206 ถึง 213 (5 ถึง 7 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์'; B1 = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 213) ===== */\n'
if s.count(B0) != 1 or s.count(B1) != 1: raise SystemExit('หยุด: ไม่พบหัวท้ายบล็อกรอบ 213')
i = s.index(B0); j = s.index(B1) + len(B1); out = s[:i] + BUND + s[j:]
P0 = "S.x=nx;S.y=ny;posNote();sfx('step');climbNote("; P1 = "S.x=nx;S.y=ny;posNote();if(!(window.__MWRIDE&&window.__MWRIDE()))sfx('step');climbNote("
if out.count(P1) == 0:
    if out.count(P0) != 1: raise SystemExit('หยุด: ไม่พบจุดเสียงเท้าใน move')
    out = out.replace(P0, P1)
if out.count('window.__MW={v:213,') != 1 or out.count('(รอบ 213) ===== */') != 1 or 'CASH0=15000' not in out or "MW.reg('bike'" not in out or out.count(P1) != 1: raise SystemExit('หยุด: บล็อกใหม่ไม่ถูกต้อง')
open(dst, 'w', encoding='utf8').write(out); print('เลขรุ่น', m[0], '->', build, 'ขนาด', len(out.encode('utf8')))
