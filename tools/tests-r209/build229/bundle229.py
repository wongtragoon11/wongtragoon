#!/usr/bin/env python3
# รอบ 229 (คัดจาก build228/bundle228.py) (คัดจาก build227/bundle227.py) (คัดจาก build226/bundle226.py) (คัดจาก bundle225.py): รวมไฟล์แยกส่วนของโลกปัจจุบันและโลกมนุษย์ 24 ไฟล์ (src/modern) เป็นบล็อกเดียว แทนบล็อกรอบ 223 ทั้งก้อน
# รอบนี้แก้ไฟล์เดิม: core/stateManager.js (ช่อง crS) systems/worldSystem.js (carL roadL) systems/carSystem.js (รถไปได้ทุกที่ ผู้โดยสาร) systems/characterSystem.js (นั่งรถไม่นับก้าว) systems/bikeSystem.js (รหัสนั่งรถ)
# ใช้: python3 bundle225.py โฟลเดอร์src/modern ไฟล์ออก
# ลำดับไฟล์ตายตัว ตรงกับ NEED ใน core/engine.js ห้ามสลับ ชุดทดสอบตรวจว่าเนื้อไฟล์ทุกตัวอักษรอยู่ในไฟล์เกม
import sys, os
src, dst = sys.argv[1:3]
ORDER = ['core/engine.js', 'systems/goodsSystem.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/citySystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js',
         'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js',
         'systems/bodySystem.js', 'systems/lifeSystem.js', 'systems/shopSystem.js', 'systems/jobSystem.js', 'systems/careerSystem.js', 'systems/trafficSystem.js', 'systems/citizenSystem.js', 'systems/homeSystem.js', 'systems/bikeSystem.js', 'systems/phoneSystem.js', 'systems/cafeSystem.js', 'systems/carSystem.js']
HEAD = ('/* ===== รอบ 206 ถึง 229 (5 ถึง 13 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์ โค้ดต้นฉบับอยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมด้วย tools/tests-r209/build224/bundle224.py)\n'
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
        '   รอบ 218: เมนูแผนที่ M แยกข้างในกับข้างนอกอาคาร ตารางสินค้ากลาง 338 อย่าง ของใช้ที่ไม่ใช่ของกิน แมวจร อาชีพใหม่ 17 อาชีพ แคชเชียร์ได้เงินตามจำนวนลูกค้า (เอกสารโปรเจกต์ rules/modern-world-add-r218.md)\n'
        '     ไฟล์ใหม่ systems/goodsSystem.js careerSystem.js\n'
        '   รอบ 219: โทรศัพท์มือถือ ปุ่ม C เรียกวินมอเตอร์ไซค์ แอปไรเดอร์รับงานส่งของ และแอปอื่น (เอกสารโปรเจกต์ rules/modern-world-add-r219.md ไฟล์ใหม่ systems/phoneSystem.js)\n'
        '   รอบ 220: เสียงบันทึกจริงชุดใหม่จากแหล่งที่เปิดสิทธิ์เว็บแล้ว โหมดสั่นของโทรศัพท์ เสียงแบงก์ตามจำนวนเงินจริง รถเมล์และรถบรรทุกหกล้อบนถนนเลียบเมือง เบรกลม แผ่นเหล็กบนถนน ตุ๊กแกกลางคืน (เอกสารโปรเจกต์ rules/modern-world-add-r220.md)\n'
        '   รอบ 221: ร้านกาแฟรื่นรมย์ อาคารจริงเดินเข้าได้ สั่งเครื่องดื่ม 20 เมนู และงานบาริสต้าแบบเกมร้านกาแฟต้นแบบ เสียงร้านกาแฟบันทึกจริง 14 ไฟล์ (เอกสารโปรเจกต์ rules/modern-world-add-r221.md ไฟล์ใหม่ systems/cafeSystem.js)\n'
        '   รอบ 223: ร้านเช่ารถรื่นรมย์และปั๊มน้ำมัน รถยนต์ 6 คันขับเองได้ เกียร์ 1 ถึง 4 ห้องโดยสารเงียบ เปิดปิดกระจก ระบบเบรกฉุกเฉิน (เอกสารโปรเจกต์ rules/modern-world-add-r223.md ไฟล์ใหม่ systems/carSystem.js)\n'
        '   รอบ 224: รถไปได้ทุกที่นอกอาคาร ผู้โดยสารขึ้นได้ตามจำนวนเบาะ ล็อกประตู เตือนสิ่งขวางทาง 100 ก้าว แบบเกมต้นแบบ (เอกสารโปรเจกต์ rules/modern-world-add-r224.md)\n'
        '   รอบ 225: กระเป๋าแบบเดียวกันทุกโลก โลกปัจจุบันและดาวเหรินเจียนส่งข้อมูลให้กระเป๋ากลางในไฟล์เกมหลัก (systems/bodySystem.js PVM PVR)\n'
        '   รอบ 226: เสียงเดินแยก 30 พื้นที่ และเสียงชนแยก 44 สิ่งในย่านรื่นรมย์ ตามที่ผู้บงการเลือก (หน้าเลือกเสียงชุดที่ 11 และ 12) เสียงเท้าและเสียงชนชุดเดิมออกจากเกม\n'
        '   รอบ 227: รถไม่ติด รถในจราจรหลบให้รถของผู้เล่น ลงจากรถได้ทุกที่ ถอยหลังเลี้ยวได้ ขับอัตโนมัติถอยออกจากที่ติด (systems/trafficSystem.js carSystem.js กฎ rules/modern-world-add-r227.md)\n'
        '   รอบ 228: เสียงเตือนถอยหลัง (ไฟถอยมีเสียง) เสียงยางลากตอนเบรกแรง ลมเบรกรถบรรทุก คนรอบตัวได้ยิน แตรรถเก๋งและมอเตอร์ไซค์คนรอบตัวได้ยิน ข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน (13 ธ.ค. 2569)\n'
        '   รอบ 229: รถของผู้เล่นขับทะลุได้ทุกอย่าง (กำแพง รั้ว ต้นไม้ รถในจราจร คน สิ่งของ) ยกเว้นอาคารและห้อง ขับอัตโนมัติไม่ติดกำแพงอีก (13 ธ.ค. 2569)\n'
        '     ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ) อยู่ในสคริปต์ build206.py build207.py build209.py build210.py build211.py build212.py build213.py build217.py build218.py และ build219.py ===== */\n')
TAIL = '/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 229) ===== */\n'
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
print('รวม', len(ORDER), 'ไฟล์', sum(len(x) for x in out), 'ตัวอักษร', sum(x.count('\n') for x in out), 'บรรทัด ->', dst)
