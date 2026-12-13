#!/usr/bin/env python3
# รอบ 230 ส่วนที่ 2: ปุ่มเรียกรถย้ายจาก J เป็น End (ทดสอบพบว่า J เป็นปุ่มเช็กอินรายวันอยู่แล้ว ตัวอักษรทุกตัวและ Shift กับตัวอักษรถูกใช้หมด ปุ่มที่ว่างคือ Home End Insert
# Insert เป็นปุ่มคำสั่งของ NVDA ห้ามใช้ Home มีระบบอื่นดักอยู่ จึงใช้ End) ใช้หลัง patch_src230.py เท่านั้น
import sys, os
p = os.path.join(sys.argv[1], 'systems/carSystem.js'); s = open(p, encoding='utf8').read()
R = [("if(typeof KEYS!=='undefined'&&!KEYS.j){KEYS.j='carcall';f++}", "if(typeof KEYS!=='undefined'&&!KEYS.End){KEYS.End='carcall';f++}", 1),
     ("MAIN.some(m=>m&&m[1]==='KeyJ')){MAIN.push(['เรียกรถมาข้างตัว (J)','KeyJ']);f++}", "MAIN.some(m=>m&&m[1]==='End')){MAIN.push(['เรียกรถมาข้างตัว (End)','End']);f++}", 1),
     ("pd.querySelector('[data-code=\"KeyJ\"]')){const b=", "pd.querySelector('[data-code=\"End\"]')){const b=", 1),
     ("b.setAttribute('aria-label','ปุ่ม เรียกรถมาข้างตัว J');b.setAttribute('data-code','KeyJ');", "b.setAttribute('aria-label','ปุ่ม เรียกรถมาข้างตัว End');b.setAttribute('data-code','End');", 1),
     ("handle({code:'KeyJ',shiftKey:false})", "handle({code:'End',shiftKey:false})", 1),
     ("KEYS.j==='carcall'&&A.carcall===callA&&MAIN.some(m=>m&&m[1]==='KeyJ')&&(!pd||!!pd.querySelector('[data-code=\"KeyJ\"]'))", "KEYS.End==='carcall'&&A.carcall===callA&&MAIN.some(m=>m&&m[1]==='End')&&(!pd||!!pd.querySelector('[data-code=\"End\"]'))", 1),
     ("R('rc_call','ปุ่ม J เรียกรถ", "R('rc_call','ปุ่ม End เรียกรถ", 1),
     ("ปุ่ม J เรียกรถมาข้างตัว ใช้ได้ทุกโลก", "ปุ่ม End เรียกรถมาข้างตัว ใช้ได้ทุกโลก", 1),
     ("'เรียกรถมาข้างตัว (J)'", "'เรียกรถมาข้างตัว (End)'", 1),
     ("กด J ", "กด End ", 5),
     ("'ปุ่ม: J เรียกรถมาข้างตัว", "'ปุ่ม: End เรียกรถมาข้างตัว", 1),
     ("ใช้ปุ่ม J เรียกรถ */", "ใช้ปุ่ม End เรียกรถ */", 1)]
for o, n, c in R:
    k = s.count(o)
    if k != c: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (k, c, o[:70]))
    s = s.replace(o, n)
for bad in ("KeyJ", "(J)", "กด J", "ปุ่ม J"):
    if bad in s: raise SystemExit('หยุด: ยังเหลือ %r' % bad)
open(p, 'w', encoding='utf8').write(s); print('carSystem.js ปุ่มเรียกรถเป็น End แก้', len(R), 'รายการ')
