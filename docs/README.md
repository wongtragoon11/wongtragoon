# เอกสารของเกมมรรคาเซียนออนไลน์

ตั้งแต่รอบ 232 (18 ธันวาคม 2569) งาน รายงาน และกฎใหม่ทั้งหมดเก็บที่นี่ ไม่เขียนลง Project Knowledge ของ Claude อีก (คำสั่งผู้บงการ)

- docs/rules/ กฎเหล็กและคู่มือ
- docs/reports/ รายงานประจำรอบ (roundN.md)

## สถานะการย้ายเอกสารจาก Project Knowledge (249 ฉบับ)

ย้ายแล้ว
- rules/master-rules.md อยู่ที่ docs/rules/master-rules.md
- reports/rtdb-rules-r175-full.json อยู่ที่ firebase.rules (หน้าแรกของคลัง โซนหวงห้าม)
- reports/firestore-rules-r119.txt อยู่ที่ firestore.rules (หน้าแรกของคลัง โซนหวงห้าม)

ยังไม่ได้ย้าย 246 ฉบับ ยังอยู่ใน Project Knowledge ครบ ห้ามลบออกจากโปรเจกต์จนกว่าจะย้ายและตรวจครบ
- โฟลเดอร์ rules: กฎทุกฉบับที่เหลือ (developer-guide stable-systems human-logic-and-guards standing-orders-r224 modern-world และส่วนเพิ่มทุกรอบ sound-add company human-worlds section-10 ถึง 15 world-lore-and-npc และอื่นๆ)
- โฟลเดอร์ reports: รายงานรอบ 7 ถึง 231 ทะเบียนบั๊ก (bug-registry และส่วนเพิ่ม) รายงานชุดทดสอบ กฎฐานข้อมูลรุ่นเก่า
- โฟลเดอร์ tools และเอกสารหน้าแรก (sound-credits.md คำสั่งและกดเพิ่ม และเอกสารแนะนำ 2 ฉบับ)

เหตุที่ยังไม่ย้ายทั้งหมด: เครื่องมือของ Claude อ่านเอกสารโปรเจกต์ได้ทีละฉบับ และต้องพิมพ์เนื้อหาซ้ำเองทุกตัวอักษรเพื่อเขียนลงไฟล์ ไม่มีทางคัดลอกทั้งชุดในครั้งเดียว เอกสารทั้งชุดมีขนาดราว 1.9 ล้านหน่วย การย้ายแบบนี้ใช้โควตาสูงมาก จึงรอผู้บงการเลือกวิธี (ดูรายงาน docs/reports/round232.md หัวข้อ สิ่งที่รอผู้บงการตัดสินใจ)
