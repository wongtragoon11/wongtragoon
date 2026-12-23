'use strict';
// ตัวลบประกาศเตือนย้ายเซิร์ฟเวอร์ออกจากไฟล์ฐานข้อมูลใหม่ (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง) ไม่ถูกโหลดโดยตัวเกมและโปรแกรมเซิร์ฟเวอร์
// ประกาศเตือนก่อนย้าย (server/deploy/fb-announce.js แถวในช่อง giftall ที่มีป้าย an:1 และ mig:1) มีไว้ให้คนที่ออนไลน์ตอนนั้นฟัง ถ้าย้ายตามไปด้วย เกมจะอ่านให้ทุกคนที่เข้าเกมภายใน 7 วันฟังซ้ำ
// ว่าอีกกี่นาทีเกมจะรีเซ็ต ซึ่งเป็นเรื่องที่ผ่านไปแล้ว (กฎเหล็กข้อ 15 ห้ามพูดเรื่องเก่าที่ผ่านไปแล้ว) ลบเฉพาะแถวที่มีทั้งสองป้าย ประกาศอื่นและของขวัญทุกแถวอยู่ครบ
// พิมพ์แต่ตัวเลข   ใช้: node --no-warnings server/src/drop-notices.js ไฟล์ฐานข้อมูลใหม่
const fs = require('fs');
const { SqlStore } = require('./store');
function dropNotices(file) {
  if (!fs.existsSync(file)) throw new Error('nofile');
  const N = new SqlStore(file); let n = 0;
  try {
    const g = N.get(['giftall']) || {}, ops = [];
    for (const k of Object.keys(g)) { const v = g[k]; if (v && typeof v === 'object' && v.an === 1 && v.mig === 1) ops.push({ p: ['giftall', k], v: null }); }
    if (ops.length) N.apply(ops); n = ops.length;
    N.db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  } finally { N.close(); }
  return n;
}
module.exports = { dropNotices };
if (require.main === module) { try { console.log('ลบประกาศเตือนย้ายเซิร์ฟเวอร์ออกจากฐานข้อมูลใหม่ ' + dropNotices(process.argv[2]) + ' แถว (ไม่ให้เกมอ่านซ้ำหลังย้าย)'); } catch (e) { console.log('::error::ลบประกาศเตือนไม่สำเร็จ รหัส ' + String(e && e.message || 'x').replace(/[^a-z0-9-]/gi, '').slice(0, 30)); process.exit(1); } }
