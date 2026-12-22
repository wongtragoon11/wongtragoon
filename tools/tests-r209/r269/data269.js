// รอบ 269: คิดปริมาณข้อมูลต่อเครื่องต่อวันของเพลงจากรถรอบตัว (กฎเหล็กข้อ 13 และเช็คลิสต์ข้อ 25 ตัวเลขในรายงานต้องนับด้วยโปรแกรมและเก็บวิธีนับไว้)
// วิธีคิดเดียวกับรอบ 268: สร้างแถวข้อมูลจริงแบบที่ระบบเขียน นับไบต์ด้วย JSON.stringify แล้ว Buffer.byteLength คูณจำนวนครั้งที่เครื่องได้รับ
// ค่าคงที่อ่านจาก src/modern/systems/radioSystem.js ตรงๆ ตัวเลขจึงเปลี่ยนตามโค้ดเสมอ ไม่รวมหัวข้อความของช่องทาง (ไม่ได้วัด)
// ใช้: node tools/tests-r209/r269/data269.js
'use strict';
const fs = require('fs'), path = require('path');
const RS = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'src/modern/systems/radioSystem.js'), 'utf8');
const num = n => { const m = new RegExp('[ ,]' + n + '=([0-9.e*]+)[,;]').exec(RS); if (!m) throw new Error('ไม่พบค่าคงที่ ' + n); return Function('return ' + m[1])() };
const NSMAX = num('NSMAX'), NSBUD = num('NSBUD'), NLBUD = num('NLBUD'), HB = num('HB'), BUD = num('BUD'), ANCMAX = num('ANCMAX'), ROUT = num('ROUT'), RHOLD = num('RHOLD');
const row = tt => ({ n: 'ชื่อผู้เล่นตัวอย่าง', m: 'y1|AAAAAAAAAAA|1797950000000|240000|1|1797990000|950000', tt, t: 1797950000000 });
const sz = o => Buffer.byteLength(JSON.stringify(o), 'utf8');
const typ = sz(row('ชื่อเพลงตัวอย่าง ศิลปินตัวอย่าง')), max = sz(Object.assign(row('ก'.repeat(90)), { n: 'ก'.repeat(24) }));
const kb = b => (b / 1024).toFixed(1) + ' กิโลไบต์', H = 4;
const songs = H * 60 / 4, beats = Math.floor(H * 3600000 / HB);
console.log('ค่าคงที่จากโค้ด: ระยะได้ยิน ' + ROUT + ' ก้าว ขอบ ' + RHOLD + ' ก้าว ฟังข้อมูลพร้อมกันไม่เกิน ' + NSMAX + ' คัน เริ่มฟังไม่เกิน ' + NSBUD + ' ครั้งต่อนาที โหลดเพลงจากรถรอบตัวไม่เกิน ' + NLBUD + ' ครั้งต่อนาที');
console.log('แถวเพลงหนึ่งแถว: ทั่วไป ' + typ + ' ไบต์ สูงสุด ' + max + ' ไบต์');
console.log('1 คนเดินเท้าเขียนข้อมูล: 0 ไบต์ (ไม่เขียนอะไรเลย ข้อทดสอบ ฌ4)');
console.log('2 เดินผ่านรถ 300 คันต่อวัน (เริ่มฟังคันละครั้ง รับแถวคันละ 1 แถว): รับ ' + kb(300 * typ));
console.log('3 ยืนใกล้รถ ' + NSMAX + ' คันที่เปิดเพลงตลอด ' + H + ' ชั่วโมง เพลงละ 4 นาที: รับ ' + NSMAX * (1 + songs + beats) + ' แถว ' + kb(NSMAX * (1 + songs + beats) * typ));
console.log('4 เพดานแย่สุดที่โค้ดยอม (เริ่มฟัง ' + NSBUD + ' ครั้งต่อนาที แถวใหญ่สุด ตลอด ' + H + ' ชั่วโมง): ' + NSBUD * 60 * H + ' แถว ' + kb(NSBUD * 60 * H * max) + ' และตลอด 24 ชั่วโมง ' + kb(NSBUD * 60 * 24 * max));
console.log('5 เจ้าของรถเขียนเพิ่มตอนตั้งนาฬิกาเพลงใหม่หลังโฆษณา ไม่เกิน ' + ANCMAX + ' ครั้งต่อเพลง: ' + H + ' ชั่วโมง ' + songs + ' เพลง ไม่เกิน ' + songs * ANCMAX + ' ครั้ง ' + kb(songs * ANCMAX * typ) + ' (อยู่ในเพดานเดิมของรอบ 268 เขียนไม่เกิน ' + BUD + ' ครั้งต่อ 10 นาที)');
console.log('6 เสียงและภาพของเพลงมาจาก YouTube ตรงถึงเครื่องผู้ฟัง ไม่ผ่านฐานข้อมูลของเกม ใช้อินเทอร์เน็ตของผู้ฟังเหมือนเปิด YouTube เอง ปิดได้ที่ ปิดเพลงจากรถรอบตัว');
