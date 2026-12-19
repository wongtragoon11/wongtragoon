#!/usr/bin/env python3
# รอบ 249: ฝังเสียงรถเช่าใหม่ 3 คัน รถบัสเล็ก รถกระบะ รถอเนกประสงค์ 13 ไฟล์ (โฟลเดอร์ snd ข้างไฟล์นี้ ผลโมเดลฟังอยู่ที่ snd/lis249.json) ใช้ตัวฝังของรอบ 241 (build241/inject241.py) ทั้งไฟล์
# ต่างจากรอบ 241 เฉพาะ: ชื่อไฟล์ขึ้นต้น r_mwc / ที่มาลงท้ายว่า รอบ 249 / ไม่มีลูปบรรยากาศประจำเขต (ZB ว่าง) / เลือกฝังเฉพาะบางชื่อได้
# ใช้: python3 -I tools/tests-r209/build249/inject249.py โฟลเดอร์คลัง [ชื่อเสียง ...]   แล้วรัน node build.js
import os, sys
SEL = set(sys.argv[2:]); sys.argv = sys.argv[:2]
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(D0, '..', 'build241', 'inject241.py'), encoding='utf8').read()
for x, y in (("NAMES = sorted(META)", "NAMES = sorted(k for k in META if not SEL or k in SEL)"), ("set(NAMES) != set(CRED)", "not set(NAMES) <= set(CRED)"),
             ("r'r_mwl[a-z]+_1'", "r'r_mwc[a-z]+_1'"), ("' รอบ 241'", "' รอบ 249'"), ("รอบ 241: เสียงรถไฟทางไกล", "รอบ 249: เสียงรถเช่าใหม่ 3 คัน"),
             ("ZB = {'mws1'", "ZB = {}; _ZB241 = {'mws1'")):
    if src.count(x) != 1: raise SystemExit('หยุด: หาข้อความในตัวฝังรอบ 241 ไม่พบหนึ่งที่ ' + x)
    src = src.replace(x, y)
exec(compile(src, os.path.join(D0, 'inject249.py'), 'exec'))
