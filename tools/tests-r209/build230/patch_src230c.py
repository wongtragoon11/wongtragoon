#!/usr/bin/env python3
# รอบ 230 ส่วนที่ 3: ปุ่มเรียกรถเป็น Shift End (ทดสอบพบว่า End และ Home เป็นปุ่มปรับเสียงรอบข้างอยู่แล้ว ตัวรับปุ่มนั้นไม่รับเมื่อกด Shift) ใช้หลัง patch_src230b.py
import sys, os
p = os.path.join(sys.argv[1], 'systems/carSystem.js'); s = open(p, encoding='utf8').read()
R = [("if(typeof KEYS!=='undefined'&&!KEYS.End){KEYS.End='carcall';f++}", "if(typeof KEYS!=='undefined'&&!KEYS['S+End']){KEYS['S+End']='carcall';f++}", 1),
     ("MAIN.some(m=>m&&m[1]==='End')){MAIN.push(['เรียกรถมาข้างตัว (End)','End']);f++}", "MAIN.some(m=>m&&m[1]==='S+End')){MAIN.push(['เรียกรถมาข้างตัว (Shift+End)','S+End']);f++}", 1),
     ("[data-code=\"End\"]", "[data-code=\"S+End\"]", 2),
     ("b.setAttribute('aria-label','ปุ่ม เรียกรถมาข้างตัว End');b.setAttribute('data-code','End');", "b.setAttribute('aria-label','ปุ่ม เรียกรถมาข้างตัว Shift End');b.setAttribute('data-code','S+End');", 1),
     ("handle({code:'End',shiftKey:false})", "handle({code:'End',shiftKey:true})", 1),
     ("KEYS.End==='carcall'&&A.carcall===callA&&MAIN.some(m=>m&&m[1]==='End')", "KEYS['S+End']==='carcall'&&A.carcall===callA&&MAIN.some(m=>m&&m[1]==='S+End')", 1),
     ("'เรียกรถมาข้างตัว (End)'", "'เรียกรถมาข้างตัว (Shift End)'", 1),
     ("กด End ", "กด Shift End ", 5), ("ปุ่ม End ", "ปุ่ม Shift End ", 3), ("'ปุ่ม: End เรียกรถ", "'ปุ่ม: Shift End เรียกรถ", 1)]
for o, n, c in R:
    k = s.count(o)
    if k != c: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (k, c, o[:70]))
    s = s.replace(o, n)
open(p, 'w', encoding='utf8').write(s); print('carSystem.js ปุ่มเรียกรถเป็น Shift End')
