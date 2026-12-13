#!/usr/bin/env python3
# รอบ 230 ส่วนที่ 4: ปุ่มเรียกรถเป็น Backspace (ทดสอบพบว่า Shift End เป็นปุ่มลดเสียงประกอบ sfxDn อยู่แล้ว ตรวจตารางปุ่มจริงในเกมแล้ว Backspace ว่าง) ใช้หลัง patch_src230c.py
import sys, os
p = os.path.join(sys.argv[1], 'systems/carSystem.js'); s = open(p, encoding='utf8').read()
R = [("!KEYS['S+End']){KEYS['S+End']='carcall'", "!KEYS.Backspace){KEYS.Backspace='carcall'", 1), ("KEYS['S+End']==='carcall'", "KEYS.Backspace==='carcall'", 1), ("'S+End'", "'Backspace'", 4),
     ("[data-code=\"S+End\"]", "[data-code=\"Backspace\"]", 2), ("handle({code:'End',shiftKey:true})", "handle({code:'Backspace',shiftKey:false})", 1),
     ("(Shift+End)", "(Backspace)", 1), ("(Shift End)", "(Backspace)", 1), ("Shift End", "Backspace", 10)]
for o, n, c in R:
    k = s.count(o)
    if k != c: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (k, c, o[:70]))
    s = s.replace(o, n)
for bad in ('S+End', 'Shift End', 'Shift+End'):
    if bad in s: raise SystemExit('หยุด: ยังเหลือ %r' % bad)
open(p, 'w', encoding='utf8').write(s); print('carSystem.js ปุ่มเรียกรถเป็น Backspace')
