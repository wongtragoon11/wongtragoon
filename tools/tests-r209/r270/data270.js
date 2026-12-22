// รอบ 270: คิดปริมาณข้อมูลของเล่นวนทุกเพลง (กฎเหล็กข้อ 13 และเช็คลิสต์ข้อ 25) วิธีเดียวกับ r269/data269.js: สร้างข้อมูลจริง นับไบต์ด้วย JSON.stringify แล้ว Buffer.byteLength
// ใช้: node tools/tests-r209/r270/data270.js
'use strict';
const fs = require('fs'), path = require('path');
const RS = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'src/modern/systems/radioSystem.js'), 'utf8');
const num = n => { const m = new RegExp('[ ,]' + n + '=([0-9.e*]+)[,;]').exec(RS); if (!m) throw new Error('ไม่พบค่าคงที่ ' + n); return Function('return ' + m[1])() };
const HMAX = num('HMAX'), BUD = num('BUD'), ADVGAP = num('ADVGAP');
const sz = o => Buffer.byteLength(JSON.stringify(o), 'utf8'), kb = b => (b / 1024).toFixed(1) + ' กิโลไบต์';
const row = tt => ({ n: 'ชื่อผู้เล่นตัวอย่าง', m: 'y1|AAAAAAAAAAA|1797950000000|240000|0|1797990000|950000', tt, t: 1797950000000 });
const typ = sz(row('ชื่อเพลงตัวอย่าง ศิลปินตัวอย่าง')), max = sz(Object.assign(row('ก'.repeat(90)), { n: 'ก'.repeat(24) }));
const hTyp = sz({ v: 'AAAAAAAAAAA', t: 'ชื่อเพลงตัวอย่าง ศิลปินตัวอย่าง', d: 240000 }), hMax = sz({ v: 'AAAAAAAAAAA', t: 'ก'.repeat(90), d: 43200000 });
console.log('ค่าคงที่จากโค้ด: รายการจำ ' + HMAX + ' เพลง เว้นหลังเพลงจบ ' + ADVGAP + ' มิลลิวินาที เขียนแถวได้ไม่เกิน ' + BUD + ' ครั้งต่อ 10 นาที (เพดานเดิมของรอบ 268)');
console.log('1 เล่นวนทุกเพลง 4 ชั่วโมง เพลงละ 4 นาที: เจ้าของรถเขียนแถวเพลงละ 1 ครั้ง รวม ' + 60 + ' ครั้ง ' + kb(60 * typ) + ' ผู้ฟังแต่ละเครื่องรับเท่ากัน (เท่ากับคนขับเลือกเพลงเองทุกเพลง)');
console.log('2 ตลอด 24 ชั่วโมง เพลงละ 4 นาที: ' + 360 + ' ครั้ง ' + kb(360 * typ));
console.log('3 เพดานแย่สุดที่โค้ดยอม (เพลงสั้นมากต่อกัน ' + BUD + ' ครั้งต่อ 10 นาที แถวใหญ่สุด) 4 ชั่วโมง: ' + BUD * 6 * 4 + ' ครั้ง ' + kb(BUD * 6 * 4 * max));
console.log('4 รายการเพลงเก็บในเครื่องของผู้เล่นเอง ไม่ส่งขึ้นฐานข้อมูล: เพลงละราว ' + hTyp + ' ไบต์ สูงสุด ' + hMax + ' ไบต์ เต็ม ' + HMAX + ' เพลงสูงสุด ' + kb(HMAX * hMax));
console.log('5 ผู้ฟังไม่เขียนข้อมูลอะไร (ข้อทดสอบ ฉ3)');
