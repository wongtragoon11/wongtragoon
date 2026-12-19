#!/usr/bin/env python3
# รอบ 248: ฝังเสียงประตูรถเช่า ประตูสไลด์รถตู้ ประตูท้ายรถบรรทุก และวางกล่อง (โฟลเดอร์ snd ข้างไฟล์นี้) ใช้ตัวฝังของรอบ 241 (build241/inject241.py) ทั้งไฟล์
# ต่างจากรอบ 241 เฉพาะ: ชื่อไฟล์ขึ้นต้น r_mwc / ที่มาลงท้ายว่า รอบ 248 / ไม่มีลูปบรรยากาศประจำเขต (ZB ว่าง) / เลือกฝังเฉพาะบางชื่อได้
# ใช้: python3 -I tools/tests-r209/build248/inject248.py โฟลเดอร์คลัง [ชื่อเสียง ...]   แล้วรัน node build.js
import os, sys
SEL = set(sys.argv[2:]); sys.argv = sys.argv[:2]
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(D0, '..', 'build241', 'inject241.py'), encoding='utf8').read()
for x, y in (("NAMES = sorted(META)", "NAMES = sorted(k for k in META if not SEL or k in SEL)"), ("set(NAMES) != set(CRED)", "not set(NAMES) <= set(CRED)"),
             ("r'r_mwl[a-z]+_1'", "r'r_mwc[a-z]+_1'"), ("' รอบ 241'", "' รอบ 248'"), ("รอบ 241: เสียงรถไฟทางไกล", "รอบ 248: เสียงประตูรถ ฝาท้าย และกล่อง"),
             ("ZB = {'mws1'", "ZB = {}; _ZB241 = {'mws1'")):
    if src.count(x) != 1: raise SystemExit('หยุด: หาข้อความในตัวฝังรอบ 241 ไม่พบหนึ่งที่ ' + x)
    src = src.replace(x, y)
exec(compile(src, os.path.join(D0, 'inject248.py'), 'exec'))
