#!/usr/bin/env python3
# รอบ 217 (คัดจาก bundle216.py): รวมไฟล์แยกส่วนของโลกปัจจุบันและโลกมนุษย์ 18 ไฟล์ (ลำดับเดียวกับรอบ 211) (src/modern) เป็นบล็อกเดียว (แทนบล็อกรอบ 209 ทั้งก้อน)
# ใช้: python3 bundle210.py โฟลเดอร์src/modern ไฟล์ออก
# ลำดับไฟล์ตายตัว ตรงกับ NEED ใน core/engine.js และสัญญาแกนกลางรอบ 210 ข้อ 3 ห้ามสลับ ชุดทดสอบตรวจว่าเนื้อไฟล์ทุกตัวอักษรอยู่ในไฟล์เกม
import sys, os
src, dst = sys.argv[1:3]
ORDER = ['core/engine.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/citySystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js',
         'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js',
         'systems/bodySystem.js', 'systems/lifeSystem.js', 'systems/shopSystem.js', 'systems/jobSystem.js', 'systems/trafficSystem.js', 'systems/citizenSystem.js', 'systems/homeSystem.js', 'systems/bikeSystem.js']
HEAD = ('/* ===== รอบ 206 ถึง 217 (5 ถึง 11 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์ โค้ดต้นฉบับอยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมด้วย tools/tests-r209/build210/bundle210.py)\n'
        '   รอบ 206: โลกปัจจุบัน เฟส 1 (กฎหมวด 31 เอกสารโปรเจกต์ rules/modern-world.md) โครงสร้างไฟล์แยกส่วน ลูปเกม เวลาไทยจริง ย่านที่อยู่อาศัย ประตูมิติ ทะเบียนตัวกัน\n'
        '   รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ทั้งสองใบ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md ไฟล์ systems/bodySystem.js) เสียงรถบนช่องจราจร เสียงเท้าแยกตามพื้น เงินสดและกระเป๋าของร่าง\n'
        '   รอบ 208: เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก เปิดโลกปัจจุบันให้ผู้เล่นทุกคน\n'
        '   รอบ 209: ชีวิตในเมือง (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r209.md) ร้านสะดวกซื้อเดินเข้าได้จริง ค่าของร่างกาย การกินดื่ม งาน 3 อาชีพ การออกกำลังกาย ปุ่มของโลกผู้ฝึกตนเงียบในโลกมนุษย์\n'
        '   รอบ 210: เมืองใหญ่ กรุงเทพมหานคร (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r210.md) ผังเมืองหลายย่าน จราจรจริง ชาวเมือง\n'
        '   รอบ 211: คอนโดรื่นรมย์ เรสซิเดนซ์ เปิดให้เช่า ห้องของเจ้า สระว่ายน้ำ ห้องฟิตเนส (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r211.md ไฟล์ systems/homeSystem.js)\n'
        '   รอบ 212: ข้างในกับข้างนอกอาคารแยกกัน ประตูเลื่อนปิด เสียงกินเคี้ยวหลายคำ กาแฟกระป๋อง เดินอัตโนมัติรอรถผ่าน (rules/modern-world-add-r212.md)\n'
        '   รอบ 213: เงินตั้งต้น 15,000 บาท (rules/modern-world-add-r212.md)\n'
        '   รอบ 214: รถมอเตอร์ไซค์ เสียงเครื่องเสียงเดียวไต่ระดับตามรอบเครื่อง ยกเลิกงานแล้วคืนรถทันที ปุ่มรถบนมือถือครบ (เอกสารโปรเจกต์ rules/modern-world-add-r214.md)\n'
        '   รอบ 215: คนอื่นได้ยินเสียงเครื่องรถ ลงจากรถด้วย Esc เป๊ปซี่ ขวดดื่มได้หลายครั้ง ของกินเพิ่ม (เอกสารโปรเจกต์ rules/modern-world-add-r215.md)\n'
        '   รอบ 216: ข้างในข้างนอกอาคารแยกกันทุกปุ่มค้นหา (A Tab P) ปุ่ม Tab เลือกสิ่งรอบตัวในโลกปัจจุบัน (เอกสารโปรเจกต์ rules/modern-world-add-r216.md)\n'
        '   รอบ 217: คอนโดเป็นห้องจริงเดินเองได้ทุกโซน ของในคอนโดเป็นจุดในโลก ปุ่ม Tab ใช้ข้างในได้ (เอกสารโปรเจกต์ rules/modern-world-add-r217.md)\n'
        '     ไฟล์ใหม่ systems/citySystem.js trafficSystem.js citizenSystem.js ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ) อยู่ในสคริปต์ build206.py build207.py build209.py build210.py build211.py build212.py และ build213.py ===== */\n')
TAIL = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 217) ===== */\n'
out = [HEAD]
for f in ORDER:
    t = open(os.path.join(src, f), encoding='utf8').read()
    if '</script' in t.lower():
        raise SystemExit('หยุด: ไฟล์ ' + f + ' มีข้อความปิดแท็ก script')
    if not t.endswith('\n'):
        t += '\n'
    out.append('/* ---- src/modern/' + f + ' ---- */\n' + t)
out.append(TAIL)
open(dst, 'w', encoding='utf8').write(''.join(out))
print('รวม', len(ORDER), 'ไฟล์', sum(len(x) for x in out), 'ตัวอักษร ->', dst)
