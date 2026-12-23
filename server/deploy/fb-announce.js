'use strict';
// ตัวส่งประกาศจากผู้พัฒนาถึงผู้เล่นที่ออนไลน์อยู่บน Firebase ก่อนย้ายเซิร์ฟเวอร์ (รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง ผู้บงการสั่ง 24 ธ.ค. 2569 00:18 "ต้องแจ้งผู้เล่นด้วย เพราะมีคนออนอยู่ในเกม")
// ตัวส่งรันใน GitHub Actions เท่านั้น ไม่ถูกโหลดโดยตัวเกม (โปรแกรมเซิร์ฟเวอร์ใช้เฉพาะตัวอ่านรหัสผู้พัฒนาและตัวทำความสะอาดข้อความ ผ่าน src/inbox.js) ใช้ช่องประกาศเดิมของเกม (รอบที่ 71): แถวใหม่ในช่อง giftall รูป {an:1,msg,f,by,t}
// เกมทุกเครื่องที่ออนไลน์เล่นเสียงประกาศแล้วอ่านว่า ประกาศจากผู้พัฒนา ตามด้วยข้อความ คนที่ออฟไลน์ได้ยินตอนเข้าเกมครั้งถัดไป (ภายใน 7 วัน)
// แถวมีป้าย mig:1 เพิ่มจากรูปของเกม (เกมไม่ใช้ช่องนี้) ตัวย้ายใช้ป้ายนี้ลบประกาศเตือนชุดนี้ออกจากฐานข้อมูลใหม่ (server/src/drop-notices.js) เพื่อไม่ให้เกมอ่านเรื่องที่ผ่านไปแล้วให้คนที่เข้าเกมทีหลัง (กฎเหล็กข้อ 15)
// ข้อความยาวไม่เกิน 300 ตัวอักษร (เพดานเดียวกับเมนูประกาศของผู้พัฒนาในเกม) ห้ามมีเครื่องหมายมากกว่าน้อยกว่า ยาวเกินหรือว่างไม่ส่ง ไม่ตัดเอง
// ใช้: node server/deploy/fb-announce.js "ข้อความ"   ต้องมี FIREBASE_DB_SECRET  ไม่พิมพ์ที่อยู่ที่มีรหัสลับ
const fs = require('fs'), path = require('path');
const DB_URL = (process.env.DB_URL || 'https://wongtragoon-6123-default-rtdb.firebaseio.com').replace(/\/+$/, '');
const clean = m => String(m == null ? '' : m).replace(/\s+/g, ' ').trim();
// รหัสบัญชีผู้พัฒนาอ่านจากกฎของช่อง giftall ในไฟล์กฎของคลัง (ค่าเดียวกับที่กฎใช้ตัดสินว่าใครเขียนประกาศได้ ไม่ใช่ความลับ)
function ownerUid(rulesFile) {
  const r = JSON.parse(fs.readFileSync(rulesFile, 'utf8')); const w = r && r.rules && r.rules.giftall && r.rules.giftall.$gid && r.rules.giftall.$gid['.write'];
  const m = /auth\.uid === '([A-Za-z0-9]{20,40})'/.exec(String(w || '')); if (!m) throw new Error('owner'); return m[1];
}
function build(text, uid) {
  const msg = clean(text); if (!msg) throw new Error('empty'); if ([...msg].length > 300 || msg.length > 300) throw new Error('toolong'); if (/[<>]/.test(msg)) throw new Error('badchar');
  return { an: 1, msg, f: 'ผู้พัฒนา', by: uid, t: { '.sv': 'timestamp' }, mig: 1 };
}
async function req(method, p, body) {
  const sec = process.env.FIREBASE_DB_SECRET; if (!sec) throw new Error('nosecret');
  let last = 'net';
  for (let i = 0; i < 3; i++) { // เครือข่ายสะดุดหรือฐานข้อมูลตอบ 5xx ลองใหม่ได้ 2 ครั้ง (คำตอบ 4xx ไม่ลองใหม่)
    let r = null; try { r = await fetch(DB_URL + '/' + p + '.json?auth=' + encodeURIComponent(sec), { method, body: body ? JSON.stringify(body) : undefined, headers: body ? { 'Content-Type': 'application/json' } : undefined, signal: AbortSignal.timeout(30000) }); } catch (e) { last = 'net'; }
    if (r && r.ok) return r.json(); if (r) { last = 'http' + r.status; if (r.status < 500) break; }
    await new Promise(z => setTimeout(z, 3000));
  }
  throw new Error(last);
}
async function main(argv) {
  const rec = build(argv[0], ownerUid(process.env.TH_RULES || path.join(__dirname, '..', '..', 'firebase.rules')));
  const made = await req('POST', 'giftall', rec); const name = made && made.name; if (typeof name !== 'string' || !/^[A-Za-z0-9_-]{6,40}$/.test(name)) throw new Error('noname');
  const back = await req('GET', 'giftall/' + name);
  if (!back || back.an !== 1 || back.mig !== 1 || back.msg !== rec.msg || back.by !== rec.by || typeof back.t !== 'number') throw new Error('verify');
  console.log('ส่งประกาศจากผู้พัฒนาถึงผู้เล่นแล้ว ยาว ' + rec.msg.length + ' ตัวอักษร อ่านกลับมาตรวจแล้วตรง'); return 0;
}
module.exports = { build, ownerUid, clean, main };
if (require.main === module) main(process.argv.slice(2)).then(c => process.exit(c), e => { console.log('::error::ส่งประกาศไม่สำเร็จ รหัส ' + String(e && e.message || 'x').replace(/[^a-z0-9-]/gi, '').slice(0, 30)); process.exit(1); });
