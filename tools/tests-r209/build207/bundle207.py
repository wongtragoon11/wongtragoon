#!/usr/bin/env python3
# รอบ 207: รวมไฟล์แยกส่วนของโลกปัจจุบัน 11 ไฟล์ (src/modern) เป็นบล็อกเดียวต่อท้ายตัวเกม (แทนบล็อกรอบ 206 ทั้งก้อน)
# ใช้: python3 bundle207.py โฟลเดอร์src/modern ไฟล์ออก
# ลำดับไฟล์ตายตัว แกนกลางก่อน ระบบตามลำดับการลงทะเบียน ห้ามสลับ ชุดทดสอบตรวจว่าเนื้อไฟล์ทุกตัวอักษรอยู่ในบล็อกตามลำดับนี้
import sys, os
src, dst = sys.argv[1:3]
ORDER = ['core/engine.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js',
         'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js',
         'systems/bodySystem.js']
HEAD = ('/* ===== รอบ 206 ถึง 207 (5 ถึง 6 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์ โค้ดต้นฉบับอยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมใหม่ด้วย tools/tests-r207/build207/bundle207.py ห้ามแก้ในไฟล์นี้)\n'
        '   รอบ 206: โลกปัจจุบัน เฟส 1 (กฎหมวด 31 เอกสารโปรเจกต์ rules/modern-world.md) โครงสร้างไฟล์แยกส่วน ลูปเกม เวลาไทยจริง ย่านที่อยู่อาศัยหมู่บ้านรื่นรมย์ (เขต mw1 601 x 601 ช่อง พิกัด 12000,40000)\n'
        '   รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ทั้งสองใบ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md ไฟล์ systems/bodySystem.js) เอาโต๊ะแลกเงินออก รถวิ่งบนช่องจราจร ลูปเสียงจราจร เสียงบ้านเกิดที่บ้านจริง\n'
        '     บรรยากาศดังขึ้น 10 เดซิเบล เสียงกรวดก้าวเดี่ยว เสียงเท้าแยกตามพื้น เงินสดและกระเป๋าของร่างในโลกปัจจุบัน (S.mw.cash S.mw.bag) ช่องจราจรขับชิดซ้ายแบบประเทศไทย\n'
        '   ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ) อยู่ในสคริปต์ build206.py และ build207.py ===== */\n')
TAIL = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 207) ===== */\n'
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
