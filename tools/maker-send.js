#!/usr/bin/env node
/* ผู้ช่วยส่งของเข้าเครื่องมือสร้างของในเกมแทนผู้บงการ เมื่อเขาสั่งในแชต (รอบ 353 กฎเหล็กข้อ 49) ได้ฉบับร่างเท่านั้น เขาฟังแล้วกดเผยแพร่เองใน F6
   ใช้: node --no-warnings tools/maker-send.js ไฟล์.json          ตรวจในเครื่องนี้ก่อน แล้วส่งผ่านงาน GitHub (deploy-thai.yml mode=make) รอผลทีละชิ้น
        node --no-warnings tools/maker-send.js ไฟล์.json --dry    ตรวจอย่างเดียว
   ไฟล์คือรายการไม่เกิน 20 ชิ้น รูปแบบของแต่ละชนิดอยู่ที่ docs/rules/maker-r350.md หัวข้อ ผู้ช่วยส่งแทน  บันทึกงานของ GitHub เปิดสาธารณะ ห้ามใส่ความลับหรือข้อมูลผู้เล่น */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), { Maker, KIND, MAX } = require('../server/src/maker');
const WHY = { bad: 'รูปแบบผิดหรือชนิดไม่มี', at: 'ที่วางผิด', out: 'อยู่นอกแผนที่หรือล้ำเข้าแผนที่อื่น', world: 'ชนิดนี้วางในโลกนั้นไม่ได้', side: 'กว้างยาวต้อง 1 ถึง ' + MAX.side, floor: 'พื้นไม่อยู่ในตาราง', amb: 'เสียงบรรยากาศไม่อยู่ในตาราง', base: 'ต้นแบบไม่อยู่ในตาราง', lap: 'กรอบทับกัน', over: 'ใกล้กันเกินไป', name: 'ชื่อซ้ำ', name0: 'ชื่อ 2 ถึง 40 ตัวอักษร', desc: 'คำบรรยาย 1 ถึง 120 ตัวอักษร', line: 'ประโยค 1 ถึง 5 ประโยค ประโยคละไม่เกิน 100', walk: 'ระยะเดิน 0 ถึง ' + MAX.walk, hi: 'คำทักไม่เกิน 100', voice: 'เสียงประจำตัวไม่อยู่ในตาราง (ช่อง vo)', cost: 'ราคาผิด', size: 'ขนาดแผนที่ผิด', goods: 'ร้านไม่มีของ' };
const later = q => q && (q.id !== undefined || q.near !== undefined || q.k === 's' || q.k === 'l' || /^mk[zm]/.test(String(q.z)) || q.b && /^mk/.test(String(q.b.z))); // ต้องดูของที่มีอยู่จริงหรือตารางราคา ตรวจได้ที่เซิร์ฟเวอร์เท่านั้น
function check(L) { const M = new Maker({ store: { get: () => null, leaf: () => null }, engine: { write() { } }, S: { conns: new Set() } }, {}); if (!Array.isArray(L) || !L.length || L.length > MAX.help) return ['ต้องเป็นรายการ 1 ถึง ' + MAX.help + ' ชิ้น']; const o = []; L.forEach((q, i) => { if (later(q)) return; const r = M.help([q])[0]; if (r.w) o.push('ชิ้นที่ ' + (i + 1) + ' ' + (WHY[r.w] || r.w)); }); return o; }
module.exports = { check, KIND };
if (require.main === module) {
  const f = process.argv[2]; if (!f || !fs.existsSync(f)) { console.log('ใช้: node --no-warnings tools/maker-send.js ไฟล์.json [--dry]'); process.exit(2); }
  let L = null; try { L = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log('อ่านไฟล์ไม่ได้ ' + e.message); process.exit(1); } const bad = check(L); if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('ตรวจในเครื่องนี้ผ่าน ' + L.length + ' ชิ้น'); if (process.argv.includes('--dry')) process.exit(0);
  const gh = a => cp.execFileSync('gh', a, { encoding: 'utf8', cwd: path.join(__dirname, '..'), maxBuffer: 1 << 26 }), t0 = Date.now() - 5000, zz = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  gh(['workflow', 'run', 'deploy-thai.yml', '--ref', 'main', '-f', 'mode=make', '-f', 'text=' + JSON.stringify(L)]); let r = null;
  for (let i = 0; i < 100; i++) { zz(6000); const q = JSON.parse(gh(['run', 'list', '--workflow', 'deploy-thai.yml', '--event', 'workflow_dispatch', '--limit', '5', '--json', 'databaseId,createdAt,status,conclusion'])).filter(x => Date.parse(x.createdAt) >= t0).pop(); if (q && q.status === 'completed') { r = q; break; } }
  if (!r) { console.log('รอผลเกิน 10 นาที ดูที่งาน ติดตั้งเซิร์ฟเวอร์ไทย'); process.exit(1); } console.log(gh(['run', 'view', String(r.databaseId), '--log']).split('\n').map(l => l.replace(/^.*?Z /, '')).filter(l => /^ชิ้นที่|^เซิร์ฟเวอร์|^ไม่ใช่/.test(l)).join('\n') || 'งานจบแบบ ' + r.conclusion); process.exit(r.conclusion === 'success' ? 0 : 1);
}
