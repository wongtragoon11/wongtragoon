#!/usr/bin/env python3
# รอบ 230 ส่วนที่ 5 (ชุดทดสอบ r224 ญ1 และ r224_fix ฉ1 จับได้): เปิดเกมใหม่ตอนเซฟนั่งในรถ ไม่ได้กลับขึ้นนั่งที่คนขับ
# ต้นเหตุ: ตัวโหลดรถนอกโลกปัจจุบัน (รอบ 230) อ่านเซฟรถก่อนตำแหน่งผู้เล่นโหลดเสร็จ (ผู้เล่นยังอยู่จุดเกิดหมู่บ้าน) จึงตัดสินว่าอยู่ไกลรถ ไม่จองที่นั่ง แล้วตอนเข้าโลกปัจจุบันตัวโหลดคืนค่าเร็วเพราะมีรถแล้ว
# แก้: นอกโลกปัจจุบันโหลดรถเฉพาะหลังเกมเริ่มแล้วและยืนกลางแจ้งนอกโลกปัจจุบันจริง และตัวโหลดตรวจการจองที่นั่งทุกครั้งแม้มีรถแล้ว ใช้หลัง patch_src230d.py
import sys, os
p = os.path.join(sys.argv[1], 'systems/carSystem.js'); s = open(p, encoding='utf8').read()
R = [("if(C.has&&C.t===t-1)return true;", "if(C.has&&C.t===t-1){if(!C.on&&!C.seatBk&&(ST.get('crS')|0)===1&&Math.max(Math.abs(S.x-C.x),Math.abs(S.y-C.y))<=SEATR)C.seatBk=Date.now();return true}/* รอบ 230: ตรวจการจองที่นั่งทุกครั้ง */", 1),
     ("if(inAny()){if(!C.has)svLoad();ptSync();subOn();if(RN.u)remBuild()}else if(RN.u)subOff()}", "if(inAny()){if(!C.has&&MW.started&&owHere())svLoad();ptSync();subOn();if(RN.u)remBuild()}else if(RN.u)subOff()}", 1)]
for o, n, c in R:
    k = s.count(o)
    if k != c: raise SystemExit('หยุด: พบ %d ที่ (ต้อง %d): %r' % (k, c, o[:70]))
    s = s.replace(o, n)
open(p, 'w', encoding='utf8').write(s); print('carSystem.js แก้การโหลดรถตอนเปิดเกม')
