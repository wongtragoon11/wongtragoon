#!/usr/bin/env python3
# รอบ 242: ฝังเสียงใหม่ของรอบ 242 (โฟลเดอร์ snd ข้างไฟล์นี้) ใช้ตัวฝังของรอบ 241 (build241/inject241.py) ทั้งไฟล์ กฎและการตรวจเดิมทุกข้อ
# ต่างจากรอบ 241 เฉพาะ: ชื่อไฟล์ขึ้นต้น r_mwl r_mwf r_mwk ได้ / ที่มาลงท้ายว่า รอบ 242 / เลือกฝังเฉพาะบางไฟล์ได้ / ลูปและเสียงชนผนังประจำเขตใหม่อยู่ในตาราง ZB242 (ส่วนที่ 3 เกาะเมือง)
# ใช้: python3 -I tools/tests-r209/build242/inject242.py โฟลเดอร์คลัง [ชื่อเสียง ...]   แล้วรัน node build.js   (ไม่ใส่ชื่อ = ทุกไฟล์ใน snd)
import os, sys
SEL = set(sys.argv[2:]); sys.argv = sys.argv[:2]
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(D0, '..', 'build241', 'inject241.py'), encoding='utf8').read()
ZB242 = {'mw4': ('r_mwlisl_1', 0.0343, 'mw1_gate_house'), 'mwy1': ('r_mwlhpk_1', 0.0403, 'mw1_barrier'), 'mwf1': ('r_mwfeng_1', 0.102, 'mw1_tree'), 'mwk1': ('r_mwkeng_1', 0.0891, 'mw1_car_parked')}  # ลูปและเสียงชนผนังประจำเขตใหม่ของส่วนที่ 3 (ค่าความดังวัด LUFS เทียบย่านรื่นรมย์ กฎ 242.1)
for x, y in (("NAMES = sorted(META)", "NAMES = sorted(k for k in META if not SEL or k in SEL)"), ("set(NAMES) != set(CRED)", "not set(NAMES) <= set(CRED)"),
             ("r'r_mwl[a-z]+_1'", "r'r_mw[lfk][a-z]+_1'"), ("' รอบ 241'", "' รอบ 242'"), ("รอบ 241: เสียงรถไฟทางไกล", "รอบ 242: เสียง"),
             ("ZB = {'mws1'", "ZB = ZB242; _ZB241 = {'mws1'")):
    if src.count(x) != 1: raise SystemExit('หยุด: หาข้อความในตัวฝังรอบ 241 ไม่พบหนึ่งที่ ' + x)
    src = src.replace(x, y)
exec(compile(src, os.path.join(D0, 'inject242.py'), 'exec'))
