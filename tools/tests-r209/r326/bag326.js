'use strict';
// ตัวช่วยทดสอบรอบ 326 (กฎเหล็กข้อ 42): ของร้านหยกใช้จากกระเป๋า เปิดด้วยปุ่มจริงแบบผู้เล่น กด I แล้วกด Tab จนถึงหมวดของร้านหยก ใช้ได้ทุกโลก
const sleep = ms => new Promise(r => setTimeout(r, ms)), T9 = 'กระเป๋า ' + 'ของร้านหยก';
// เปิดหมวดของร้านหยก คืนสภาพเมนู (t = ชื่อหน้า items = ทุกแถว) ไม่มีหมวดนี้คืนหน้าที่ค้างอยู่
async function open(P) { await P.play(); await P.focus(); await P.page.keyboard.press('KeyI'); await sleep(350); let m = null; for (let i = 0; i < 14; i++) { m = await P.st(); if (m.t === T9) return m; await P.page.keyboard.press('Tab'); await sleep(170); } return m; }
// เลือกแถวแรกที่ตรงกับ re แล้วกด Enter คืนข้อความของแถว ไม่พบคืนค่าว่าง
async function pick(P, re, ms) { const t = await P.ev(`(()=>{const i=mn?mn.items.findIndex(x=>${re}.test(x.t)):-1;if(i<0)return '';mn.i=i;return mn.items[i].t})()`); if (!t) return ''; await P.page.keyboard.press('Enter'); await sleep(ms == null ? 250 : ms); return t; }
// เปิดกระเป๋า เลือกแถว คืน [ข้อความของแถว, สภาพหลังกด Enter]
async function row(P, re, ms) { await open(P); const t = await pick(P, re, ms); return [t, await P.st()]; }
module.exports = { open, pick, row, T9 };
