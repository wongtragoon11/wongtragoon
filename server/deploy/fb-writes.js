'use strict';
// ตัวปิดและเปิดการเขียนที่กฎของ Realtime Database บน Firebase (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง วันย้ายจริง) รันใน GitHub Actions เท่านั้น ไม่ถูกโหลดโดยตัวเกมและโปรแกรมเซิร์ฟเวอร์
// ผู้บงการอนุญาต 23 ธ.ค. 2569 10:20 และ 21:06: ปิดการเขียนที่ Firebase ได้เฉพาะหลังย้ายข้อมูลเสร็จในวันย้ายจริงเท่านั้น ห้ามเรียก close จากที่อื่นนอกจาก migrate-live.sh โหมด live
// ทำที่กฎบน Firebase เท่านั้น ไม่แก้ไฟล์ firebase.rules ของคลัง (เซิร์ฟเวอร์ไทยอ่านไฟล์นั้นเป็นกฎของตัวเอง เช็คลิสต์ข้อ 45)
// ปิด = อ่านกฎที่ใช้อยู่ เก็บต้นฉบับลงไฟล์ แล้วเปลี่ยนทุกบรรทัด .write เป็น false (กฎอ่านและกฎตรวจรูปคงเดิม) ผู้ดูแลที่ใช้รหัสลับฐานข้อมูลยังอ่านและสำรองได้ตามเดิม
// เปิดคืน = ส่งไฟล์ต้นฉบับที่เก็บไว้กลับขึ้นไปทั้งก้อน
// ใช้: node server/deploy/fb-writes.js status | isopen | close ไฟล์เก็บกฎเดิม | open ไฟล์กฎเดิม   ต้องมี FIREBASE_DB_SECRET  พิมพ์แต่ตัวเลข ไม่พิมพ์กฎและไม่พิมพ์ที่อยู่ที่มีรหัสลับ
const fs = require('fs');
const DB_URL = (process.env.DB_URL || 'https://wongtragoon-6123-default-rtdb.firebaseio.com').replace(/\/+$/, '');

// นับและปิดกฎเขียน: คืนกฎชุดใหม่ (ไม่แก้ของเดิม) กับจำนวนกฎเขียนที่ยังเปิดอยู่ก่อนปิด
function closeWrites(rules) {
  if (!rules || typeof rules !== 'object' || Array.isArray(rules) || !rules.rules || typeof rules.rules !== 'object') throw new Error('shape');
  let open = 0, total = 0;
  const walk = n => { const o = {}; for (const k of Object.keys(n)) { const v = n[k];
    if (k === '.write') { total++; if (v !== false) open++; o[k] = false; }
    else if (v && typeof v === 'object' && !Array.isArray(v)) o[k] = walk(v); else o[k] = v; } return o; };
  const out = { rules: walk(rules.rules) };
  if (!Object.prototype.hasOwnProperty.call(out.rules, '.write')) { out.rules['.write'] = false; }
  return { rules: out, open, total };
}
function countOpen(rules) { return closeWrites(rules).open; }

async function call(method, body) {
  const sec = process.env.FIREBASE_DB_SECRET; if (!sec) throw new Error('nosecret');
  let lastErr = 'net';
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(DB_URL + '/.settings/rules.json?auth=' + encodeURIComponent(sec), { method, body, headers: body ? { 'Content-Type': 'application/json' } : undefined, signal: AbortSignal.timeout(60000) });
      const t = await r.text(); if (r.ok) return t; lastErr = 'http' + r.status; if (r.status >= 400 && r.status < 500) break;
    } catch (e) { lastErr = 'net'; }
    await new Promise(r => setTimeout(r, 3000));
  }
  throw new Error(lastErr);
}
// เทียบกฎสองชุดโดยไม่สนลำดับของชื่อช่อง (ฐานข้อมูลอาจคืนกฎมาเรียงไม่เหมือนที่ส่งไป) รายการ เช่น .indexOn คงลำดับเดิม
const canon = v => (v && typeof v === 'object' && !Array.isArray(v)) ? Object.keys(v).sort().reduce((o, k) => { o[k] = canon(v[k]); return o; }, {}) : v;
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

async function main(argv) {
  const act = argv[0], file = argv[1];
  if (act === 'status') { const cur = JSON.parse(await call('GET')); const c = closeWrites(cur); console.log('กฎเขียนบน Firebase ทั้งหมด ' + c.total + ' จุด เปิดอยู่ ' + c.open + ' จุด'); return 0; }
  // isopen: รหัสออก 0 = ยังมีกฎเขียนเปิดอยู่ (ยังไม่ได้ย้าย) รหัสออก 3 = กฎเขียนปิดหมดแล้ว (ย้ายไปแล้ว) ใช้เป็นตัวกันไม่ให้ตัวย้ายรันซ้ำทับข้อมูลของเซิร์ฟเวอร์ไทย
  if (act === 'isopen') { const c = closeWrites(JSON.parse(await call('GET'))); console.log('กฎเขียนบน Firebase ทั้งหมด ' + c.total + ' จุด เปิดอยู่ ' + c.open + ' จุด'); return c.open > 0 ? 0 : 3; }
  if (act === 'close') {
    if (!file) throw new Error('usage');
    const txt = await call('GET'), cur = JSON.parse(txt), c = closeWrites(cur);
    if (c.open === 0) { if (!fs.existsSync(file)) throw new Error('already-closed-no-original'); console.log('กฎเขียนปิดอยู่แล้วทั้ง ' + c.total + ' จุด ไม่เขียนทับไฟล์กฎเดิม'); return 0; }
    if (fs.existsSync(file)) throw new Error('original-exists');
    fs.writeFileSync(file, txt, { mode: 0o600 });
    if (!same(JSON.parse(fs.readFileSync(file, 'utf8')), cur)) throw new Error('save-original');
    await call('PUT', JSON.stringify(c.rules));
    const now = JSON.parse(await call('GET')), left = countOpen(now);
    if (left !== 0 || !same(now, c.rules)) throw new Error('verify-close');
    console.log('ปิดการเขียนที่ Firebase แล้ว ' + c.open + ' จุด จากกฎเขียนทั้งหมด ' + c.total + ' จุด อ่านกลับมาตรวจแล้วตรง เก็บกฎเดิมไว้แล้ว'); return 0;
  }
  if (act === 'open') {
    if (!file || !fs.existsSync(file)) throw new Error('no-original');
    const orig = JSON.parse(fs.readFileSync(file, 'utf8')); if (countOpen(orig) === 0) throw new Error('original-is-closed');
    await call('PUT', JSON.stringify(orig));
    const now = JSON.parse(await call('GET')); if (!same(now, orig)) throw new Error('verify-open');
    console.log('เปิดการเขียนที่ Firebase คืนแล้ว กฎตรงกับกฎเดิมที่เก็บไว้ กฎเขียนเปิดอยู่ ' + countOpen(now) + ' จุด'); return 0;
  }
  throw new Error('usage');
}
module.exports = { closeWrites, countOpen, same, main };
if (require.main === module) main(process.argv.slice(2)).then(c => process.exit(c), e => { console.log('::error::ตัวปิดเปิดการเขียนที่ Firebase ไม่สำเร็จ รหัส ' + String(e && e.message || 'x').replace(/[^a-z0-9-]/gi, '').slice(0, 40)); process.exit(1); });
