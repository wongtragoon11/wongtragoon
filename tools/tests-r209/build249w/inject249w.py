#!/usr/bin/env python3
# รอบ 249 ส่วนที่ 2: ฝังเสียงรถยก ประตูโกดังสินค้า และลูปบรรยากาศในโกดัง 6 ไฟล์ (โฟลเดอร์ snd ข้างไฟล์นี้ ผลโมเดลฟังอยู่ที่ snd/lis249w.json) ใช้ตัวฝังของรอบ 241 (build241/inject241.py) ทั้งไฟล์
# ต่างจากรอบ 241 เฉพาะ: ชื่อไฟล์ขึ้นต้น r_mwc / ที่มาลงท้ายว่า รอบ 249 / ลูปบรรยากาศประจำเขตมีเขตเดียวคือโกดังสินค้า mwh1 ใช้ชุดเสียงชนผนังของชั้นวางสินค้า mw1_shelf (ชุดที่ยังไม่ซ้ำกับเขตใดในเกม) ความดัง .03 (ต่างจากย่านรื่นรมย์ -0.3 dB)
# ใช้: python3 -I tools/tests-r209/build249w/inject249w.py โฟลเดอร์คลัง   แล้วรัน node build.js
import os, sys
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(D0, '..', 'build241', 'inject241.py'), encoding='utf8').read()
for x, y in (("r'r_mwl[a-z]+_1'", "r'r_mwc[a-z]+_1'"), ("' รอบ 241'", "' รอบ 249'"), ("รอบ 241: เสียงรถไฟทางไกล", "รอบ 249: เสียงรถยกและโกดังสินค้า"),
             ("ZB = {'mws1'", "ZB = {'mwh1': ('r_mwcwha_1', 0.03, 'mw1_shelf')}; _ZB241 = {'mws1'")):
    if src.count(x) != 1: raise SystemExit('หยุด: หาข้อความในตัวฝังรอบ 241 ไม่พบหนึ่งที่ ' + x)
    src = src.replace(x, y)
exec(compile(src, os.path.join(D0, 'inject249w.py'), 'exec'))
