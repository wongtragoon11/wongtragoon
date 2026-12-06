#!/usr/bin/env python3
# รอบ 209: รวมไฟล์แยกส่วนของโลกปัจจุบันและโลกมนุษย์ 14 ไฟล์ (src/modern) เป็นบล็อกเดียว (แทนบล็อกรอบ 208 ทั้งก้อน)
# ใช้: python3 bundle209.py โฟลเดอร์src/modern ไฟล์ออก
# ลำดับไฟล์ตายตัว แกนกลางก่อน ระบบตามลำดับการลงทะเบียน ห้ามสลับ ชุดทดสอบตรวจว่าเนื้อไฟล์ทุกตัวอักษรอยู่ในไฟล์เกม
import sys, os
src, dst = sys.argv[1:3]
ORDER = ['core/engine.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js',
         'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js',
         'systems/bodySystem.js', 'systems/lifeSystem.js', 'systems/shopSystem.js', 'systems/jobSystem.js']
HEAD = ('/* ===== รอบ 206 ถึง 209 (5 ถึง 6 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์ โค้ดต้นฉบับอยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมด้วย tools/tests-r209/build209/bundle209.py)\n'
        '   รอบ 206: โลกปัจจุบัน เฟส 1 (กฎหมวด 31 เอกสารโปรเจกต์ rules/modern-world.md) โครงสร้างไฟล์แยกส่วน ลูปเกม เวลาไทยจริง ย่านที่อยู่อาศัย ประตูมิติ ทะเบียนตัวกัน\n'
        '   รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ทั้งสองใบ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md ไฟล์ systems/bodySystem.js) เสียงรถบนช่องจราจร เสียงเท้าแยกตามพื้น เงินสดและกระเป๋าของร่าง\n'
        '   รอบ 208: เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก เปิดโลกปัจจุบันให้ผู้เล่นทุกคน\n'
        '   รอบ 209: ชีวิตในเมือง (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r209.md) ร้านสะดวกซื้อเดินเข้าได้จริง ค่าของร่างกาย การกินดื่ม งาน 3 อาชีพ การออกกำลังกาย ปุ่มของโลกผู้ฝึกตนเงียบในโลกมนุษย์\n'
        '     ไฟล์ใหม่ systems/lifeSystem.js shopSystem.js jobSystem.js ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ) อยู่ในสคริปต์ build206.py build207.py และ build209.py ===== */\n')
TAIL = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 209) ===== */\n'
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
