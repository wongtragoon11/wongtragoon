#!/usr/bin/env node
/* กฎสูงสุดข้อสอง เซิร์ฟเวอร์ต้องตัดสินทุกอย่าง (ผู้บงการสั่ง 25 ธ.ค. 2569 03:23 ให้ขึ้นแกนหลัก ทุกแชตต้องทำตาม): ตัวล็อกของตารางผู้ตัดสิน docs/rules/judge-map.tsv
   ทุกช่องข้อมูลที่เครื่องผู้เล่นเขียนได้ (ช่องระดับบนสุดของ firebase.rules) ต้องมีแถวในตาราง บอกว่าตอนนี้ใครตัดสินผล และห้ามถอยขั้น
   ขั้น 0 ยังไม่ได้สำรวจ  1 กฎฐานข้อมูลตรวจรูปและสิทธิ์ ผลคิดที่เครื่องผู้เล่น  2 เซิร์ฟเวอร์คิดคู่และนับ ยังไม่ตัดสิน  3 เซิร์ฟเวอร์ตัดสินจริง  9 เครื่องผู้เล่นเขียนไม่ได้ (เซิร์ฟเวอร์หรือผู้ดูแลเขียนเท่านั้น)
   ใช้: node tools/judgemap.js --check   (precheck.js เรียก)   node tools/judgemap.js --list   ดูช่องที่ยังไม่ถึงขั้น 3   ไม่ถูกโหลดโดยตัวเกม */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const R = path.resolve(arg('dir') || path.join(__dirname, '..')), FILE = 'docs/rules/judge-map.tsv', COLS = ['ช่อง', 'ขั้น', 'ตอนนี้ใครตัดสินผล', 'หลักฐาน', 'รอบที่ดูแล'];
const parse = t => { const L = String(t || '').split('\n').filter(x => x.trim() && !x.startsWith('#')), bad = [], M = new Map(); if (L.shift() !== COLS.join('\t')) bad.push('หัวตารางผิดรูป'); for (const l of L) { const c = l.split('\t'); if (c.length !== COLS.length || !/^[a-z0-9_]{2,20}$/.test(c[0]) || !/^[01239]$/.test(c[1]) || c[2].length < 6) { bad.push('แถวผิดรูป ' + l.slice(0, 50)); continue; } if (M.has(c[0])) bad.push('ช่องซ้ำ ' + c[0]); M.set(c[0], c); } return { M, bad }; };
function check() {
  if (!fs.existsSync(path.join(R, FILE))) return ['ไม่มีตารางผู้ตัดสิน ' + FILE];
  const { M, bad } = parse(fs.readFileSync(path.join(R, FILE), 'utf8')), K = Object.keys(JSON.parse(fs.readFileSync(path.join(R, 'firebase.rules'), 'utf8')).rules).filter(k => !k.startsWith('.'));
  const miss = K.filter(k => !M.has(k)), gone = [...M.keys()].filter(k => !K.includes(k));
  if (miss.length) bad.push('ช่องข้อมูลที่ยังไม่บอกว่าใครตัดสิน ' + miss.length + ' ช่อง: ' + miss.join(' ') + ' (เพิ่มแถวใน ' + FILE + ' ระบบออนไลน์ใหม่ต้องเริ่มที่ขั้น 2 ขึ้นไป)');
  if (gone.length) bad.push('ตารางมีช่องที่ไม่มีในกฎฐานข้อมูลแล้ว: ' + gone.join(' '));
  for (const [k, c] of M) { if ((c[1] === '2' || c[1] === '3') && !/server\/(src|rules|test)\/[\w.-]+\.js/.test(c[3])) bad.push('ช่อง ' + k + ' บอกว่าเซิร์ฟเวอร์คิดแล้ว ต้องอ้างไฟล์ใน server/ เป็นหลักฐาน'); else { const f = /server\/(?:src|rules|test)\/[\w.-]+\.js/g.exec(c[3]); if (f && !fs.existsSync(path.join(R, f[0]))) bad.push('ช่อง ' + k + ' อ้างไฟล์ที่ไม่มี ' + f[0]); } }
  // ห้ามถอยขั้น เทียบกับรุ่นบน main (ไม่มีบน main หรืออ่านไม่ได้ก็ข้าม เครื่องของ GitHub ไม่มี origin/main)
  if (!arg('dir')) { const g = cp.spawnSync('git', ['show', 'origin/main:' + FILE], { cwd: R, encoding: 'utf8' }); if (g.status === 0) { const O = parse(g.stdout).M; for (const [k, c] of O) { const n = M.get(k); if (n && c[1] !== '9' && n[1] !== '9' && +n[1] < +c[1]) bad.push('ช่อง ' + k + ' ถอยจากขั้น ' + c[1] + ' เหลือ ' + n[1] + ' ห้ามถอย เว้นแต่ผู้บงการสั่งเจาะจง'); } } }
  if (!bad.length) { const n = s => [...M.values()].filter(c => c[1] === s).length; console.log('ผ่าน ตารางผู้ตัดสินครบ ' + M.size + ' ช่อง เซิร์ฟเวอร์ตัดสินจริง ' + n('3') + ' คิดคู่และนับ ' + n('2') + ' เครื่องผู้เล่นคิดผล ' + n('1') + ' ยังไม่ได้สำรวจ ' + n('0') + ' เครื่องผู้เล่นเขียนไม่ได้ ' + n('9')); }
  return bad;
}
if (require.main === module) {
  if (has('list')) { const { M } = parse(fs.readFileSync(path.join(R, FILE), 'utf8')); for (const c of [...M.values()].filter(c => c[1] !== '3' && c[1] !== '9').sort((a, b) => a[1] - b[1])) console.log('ขั้น ' + c[1] + ' ' + c[0] + ' : ' + c[2] + (c[4] ? ' (รอบ ' + c[4] + ')' : ' (รอคนหยิบ)')); process.exit(0); }
  const b = check(); if (b.length) { console.log('ไม่ผ่าน ตารางผู้ตัดสิน\n' + b.map(x => '  ' + x).join('\n')); process.exit(1); }
}
module.exports = { check, parse, COLS, FILE };
