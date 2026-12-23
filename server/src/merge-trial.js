'use strict';
// ตัวรวมเซฟของผู้เล่นที่ลองเซิร์ฟเวอร์ไทยก่อนวันย้าย (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง) ไม่ถูกโหลดโดยตัวเกมและโปรแกรมเซิร์ฟเวอร์
// ไฟล์ฐานข้อมูลใหม่มาจาก Firebase ทั้งก้อน ผู้เล่นที่ลองเซิร์ฟเวอร์ไทยไปก่อนมีเซฟชุดใหม่กว่าอยู่ในฐานข้อมูลช่วงทดลองของเซิร์ฟเวอร์ไทย
// กติกา: ดูเฉพาะช่อง saves ทีละบัญชี เซฟช่วงทดลองชนะเมื่อเลขรุ่นเซฟ sv มากกว่าของ Firebase เท่านั้น (เท่ากันหรือน้อยกว่า ใช้ของ Firebase) บัญชีที่ Firebase ไม่มีเซฟ ใช้ของช่วงทดลอง
// ช่องอื่นของช่วงทดลอง (ตลาด สำนัก แชท ฯลฯ) ไม่รวม เป็นข้อมูลทดลอง ไฟล์ช่วงทดลองเปิดแบบอ่านอย่างเดียว ไม่ถูกแก้ และถูกเก็บไว้บนเครื่องเซิร์ฟเวอร์ตอนสลับ
// พิมพ์แต่ตัวเลข ห้ามพิมพ์รหัสบัญชีหรือค่า   ใช้: node --no-warnings server/src/merge-trial.js ไฟล์ช่วงทดลอง ไฟล์ฐานข้อมูลใหม่
const fs = require('fs');
const { SqlStore } = require('./store');
const { deepEq } = require('./core');
const svOf = v => { const n = v && typeof v === 'object' ? +v.sv : NaN; return Number.isFinite(n) ? Math.floor(n) : -1; };
const okSave = v => !!v && typeof v === 'object' && typeof v.js === 'string' && v.js.length > 2;
function mergeTrial(oldFile, newFile) {
  if (!fs.existsSync(oldFile) || !fs.existsSync(newFile)) throw new Error('nofile');
  const { DatabaseSync } = require('node:sqlite');
  const ro = new DatabaseSync(oldFile, { readOnly: true }); let olds = {};
  try { const rows = ro.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name='kv'").get(); if (!rows || !rows.n) return { trial: 0, taken: 0, kept: 0, bad: 0 }; } finally { ro.close(); }
  const O = new SqlStore(oldFile); try { olds = O.get(['saves']) || {}; } finally { O.close(); }
  const N = new SqlStore(newFile); let taken = 0, kept = 0, bad = 0; const ids = Object.keys(olds);
  try {
    for (const u of ids) { const a = olds[u], b = N.get(['saves', u]);
      if (!okSave(a)) { bad++; continue; }
      if (!okSave(b) || svOf(a) > svOf(b)) { N.apply([{ p: ['saves', u], v: a }]); if (!deepEq(N.get(['saves', u]), a)) throw new Error('verify'); taken++; } else kept++; }
    N.db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  } finally { N.close(); }
  return { trial: ids.length, taken, kept, bad };
}
module.exports = { mergeTrial };
if (require.main === module) { try { const r = mergeTrial(process.argv[2], process.argv[3]); console.log('เซฟช่วงทดลองของเซิร์ฟเวอร์ไทย ' + r.trial + ' บัญชี ใช้ของช่วงทดลอง (ใหม่กว่า) ' + r.taken + ' ใช้ของ Firebase ' + r.kept + ' เซฟเสียข้าม ' + r.bad); } catch (e) { console.log('::error::รวมเซฟช่วงทดลองไม่สำเร็จ รหัส ' + String(e && e.message || 'x').replace(/[^a-z0-9-]/gi, '').slice(0, 30)); process.exit(1); } }
