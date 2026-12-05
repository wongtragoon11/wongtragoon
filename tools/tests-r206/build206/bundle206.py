#!/usr/bin/env python3
# รอบ 206: รวมไฟล์แยกส่วนของโลกปัจจุบัน 10 ไฟล์ (src/modern) เป็นบล็อกเดียวต่อท้ายตัวเกม
# ใช้: python3 bundle206.py โฟลเดอร์src/modern ไฟล์ออก
# ลำดับไฟล์ตายตัว แกนกลางก่อน ระบบตามลำดับการลงทะเบียน ห้ามสลับ ชุดทดสอบตรวจว่าเนื้อไฟล์ทุกตัวอักษรอยู่ใน index.html ตามลำดับนี้
import sys, os
src, dst = sys.argv[1:3]
ORDER = ['core/engine.js', 'core/stateManager.js', 'systems/worldSystem.js', 'systems/timeWeatherSystem.js', 'systems/characterSystem.js',
         'systems/housingSystem.js', 'systems/economySystem.js', 'systems/interactionSystem.js', 'systems/audioSystem.js', 'systems/databaseSystem.js']
HEAD = ('/* ===== รอบ 206 (5 ถึง 6 ธ.ค. 2569 ผู้บงการสั่ง "ทำโลกใบต่อไปคือโลกปัจจุบัน เอาตามที่บอก" ส่งพิมพ์เขียวและรายการองค์ประกอบ และสั่ง "หาเสียงใหม่ทั้งหมด" "ห้ามมีบัคใดๆ ทำให้รอบคอบเปรียบเสมือนตัวเองเป็นผู้เล่น")\n'
        '   โลกปัจจุบัน เฟส 1 จาก 6 (กฎหมวด 31 ในเอกสารโปรเจกต์ rules/modern-world.md): โครงสร้างไฟล์แยกส่วน 10 ไฟล์ ลูปเกม เวลาไทยจริง แผนที่กริดพิกัดบวก การเดิน การชนกำแพง ตัวหาเส้นทาง\n'
        '   ย่านที่อยู่อาศัยแรก หมู่บ้านรื่นรมย์ (เขต mw1 กว้างยาว 601 ช่อง พิกัด 12000,40000) เสียงใหม่ทั้งหมด 42 ไฟล์และลูปประจำเขต 1 ไฟล์ (ชุดเสียง sfx206a.bin) เปิดเฉพาะบัญชีที่ได้รับอนุญาต\n'
        '   โค้ดต้นฉบับของบล็อกนี้อยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมใหม่ด้วย tools/tests-r206/build/bundle206.py ห้ามแก้ในไฟล์นี้ตรงๆ ชุดทดสอบเทียบทุกตัวอักษร)\n'
        '   ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ): canFly A.fly useSlot A.med safeAt9 move ตัวเดินอัตโนมัติ (free และทางอ้อม) surfAt whereTxt save ตัวเล่นเสียงประจำจุดของผู้คน\n'
        '     ตัวรับเสียงการกระทำของคนรอบตัว (รหัส mwtp mwtpin) foTick foSync (ผู้ติดตาม) summon (สัตว์อสูร) bedOfZ (ลูปสำรองระหว่างรอชุดเสียง) musWant\n'
        '   ตารางต้นฉบับที่เพิ่มรายการ: FT FSURF SURFN SCNX SCN ZBED ROLE KNB MSTY MSTYTH ACTRX KNBY KN_TOTAL HARD (รอบ 204) เขตประกาศล่วงหน้า (ก่อนตัวจัดเสียงชนผนัง) รายการ sfx189 และชุดเสียงหลัก\n'
        '   ไม่มีช่องใหม่ในฐานข้อมูลออนไลน์ ค่าใหม่ในเซฟ S.mw (สร้างตอนมาถึงครั้งแรกเท่านั้น) ปุ่มใหม่ Shift เท่ากับ (นาฬิกา) ===== */\n')
TAIL = '/* ===== จบรอบ 206 โลกปัจจุบัน ===== */\n'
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
