#!/usr/bin/env node
/* กฎสูงสุดข้อสี่ ทุกอย่างต้องเป็นมาตรฐานเกมระดับโลกหรือเหนือกว่า (ผู้บงการสั่ง 25 ธ.ค. 2569 05:20 ให้เขียนลงแกนกลาง ทุกแชตต้องปฏิบัติ): ตัวล็อกของตาราง docs/rules/world-class.tsv
   คัดลอกโครงจาก tools/judgemap.js (กฎเหล็กข้อ 10) ต่างกันที่สถานะลดได้เมื่อพบว่าสูงเกินจริง แต่แถวลบไม่ได้ และสถานะ 2 ขึ้นไปต้องอ้างไฟล์ที่มีอยู่จริง
   สถานะ 0 ยังไม่ได้สำรวจ  1 รู้ว่ายังขาด  2 ทำแล้วบางส่วน  3 ทำครบและมีตัวล็อกที่รันก่อนขึ้นเว็บ  4 เหนือกว่ามาตรฐาน มีตัวล็อก
   ใช้: node tools/worldclass.js --check   (precheck.js เรียก)   node tools/worldclass.js --list   ดูแถวที่ยังไม่ถึงสถานะ 3   ไม่ถูกโหลดโดยตัวเกม
   รอบ 316 กฎสูงสุดข้อห้า ต้องสมบูรณ์แบบเท่านั้นและเหนือกว่าเกมอื่นทุกเรื่อง (ผู้บงการสั่ง 25 ธ.ค. 2569 11:59): ทุกแถวมีเป้าที่วัดได้ใน docs/rules/superior.tsv   --next = แถวที่ยังห่างเป้าพร้อมวิธีวัด */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const R = path.resolve(arg('dir') || path.join(__dirname, '..')), FILE = 'docs/rules/world-class.tsv', COLS = ['รหัส', 'หมวด', 'มาตรฐาน', 'สถานะ', 'หลักฐานหรือสิ่งที่ยังขาด', 'รอบที่ดูแล'], AREAS = 'ABCDEFGHIJK';
const PATHS = /(?:docs|tools|server|src)\/[\w./-]+\.(?:json|js|md|tsv|sh|txt)\b|CLAUDE\.md|FILE_MAP\.md/g;
const GOAL = 'docs/rules/superior.tsv', GCOLS = ['รหัส', 'เหนือกว่าตรงไหน', 'วัดอย่างไร'], MEAS = /\d|ลดลง|เพิ่มขึ้น|ทุกครั้ง|ทุกวัน|ทุกแบบ|อย่างเดียว/;
const goals = t => { const L = String(t || '').split('\n').filter(x => x.trim() && !x.startsWith('#')), bad = [], M = new Map(); if (L.shift() !== GCOLS.join('\t')) bad.push('หัวตารางเป้าผิดรูป'); for (const l of L) { const c = l.split('\t'); if (c.length !== 3 || !/^[A-Z]\d{1,2}$/.test(c[0]) || c[1].length < 12 || c[2].length < 8 || !MEAS.test(c[2])) { bad.push('เป้าผิดรูปหรือวัดไม่ได้ ' + l.slice(0, 50)); continue; } if (M.has(c[0])) bad.push('เป้ารหัสซ้ำ ' + c[0]); M.set(c[0], c); } return { M, bad }; };
const parse = t => { const L = String(t || '').split('\n').filter(x => x.trim() && !x.startsWith('#')), bad = [], M = new Map(); if (L.shift() !== COLS.join('\t')) bad.push('หัวตารางผิดรูป'); for (const l of L) { const c = l.split('\t'); if (c.length !== COLS.length || !/^[A-Z]\d{1,2}$/.test(c[0]) || !/^[0-4]$/.test(c[3]) || c[2].length < 12 || c[4].length < 6 || !c[5]) { bad.push('แถวผิดรูป ' + l.slice(0, 50)); continue; } if (M.has(c[0])) bad.push('รหัสซ้ำ ' + c[0]); M.set(c[0], c); } return { M, bad };
};
function check() {
  if (!fs.existsSync(path.join(R, FILE))) return ['ไม่มีตารางมาตรฐานระดับโลก ' + FILE];
  const { M, bad } = parse(fs.readFileSync(path.join(R, FILE), 'utf8'));
  for (const a of AREAS) if (![...M.keys()].some(k => k[0] === a)) bad.push('หมวด ' + a + ' ไม่มีแถวเลย');
  for (const [k, c] of M) { const P = c[4].match(PATHS) || []; if (+c[3] >= 2 && !P.length) bad.push('แถว ' + k + ' สถานะ ' + c[3] + ' ต้องอ้างไฟล์ในคลังเป็นหลักฐาน'); for (const f of P) if (!fs.existsSync(path.join(R, f))) bad.push('แถว ' + k + ' อ้างไฟล์ที่ไม่มี ' + f); if (+c[3] >= 3 && !P.some(f => /^(tools|server\/test)\//.test(f) || /precheck|gate/.test(f))) bad.push('แถว ' + k + ' สถานะ ' + c[3] + ' ต้องอ้างตัวล็อก (ไฟล์ใน tools/ หรือ server/test/)'); }
  // กฎสูงสุดข้อห้า: ทุกแถวมีเป้าที่วัดได้ และสถานะ 4 ต้องมีผลที่วัดแล้ว
  const G = goals(fs.existsSync(path.join(R, GOAL)) ? fs.readFileSync(path.join(R, GOAL), 'utf8') : ''); bad.push(...G.bad); for (const k of M.keys()) if (!G.M.has(k)) bad.push('แถว ' + k + ' ยังไม่มีเป้าที่จะเหนือกว่าใน ' + GOAL + ' (กฎสูงสุดข้อห้า)'); for (const k of G.M.keys()) if (!M.has(k)) bad.push('เป้า ' + k + ' ไม่มีมาตรฐานคู่กัน'); for (const [k, c] of M) if (c[3] === '4' && !/วัดได้/.test(c[4])) bad.push('แถว ' + k + ' สถานะ 4 ต้องบอกผลที่วัดได้');
  // แถวเพิ่มได้อย่างเดียว เทียบกับรุ่นบน main (ไม่มีบน main หรืออ่านไม่ได้ก็ข้าม เครื่องของ GitHub ไม่มี origin/main)
  if (!arg('dir')) { const g = cp.spawnSync('git', ['show', 'origin/main:' + FILE], { cwd: R, encoding: 'utf8' }); if (g.status === 0) for (const [k, o] of parse(g.stdout).M) if (!M.has(k)) bad.push('แถว ' + k + ' หายไป ห้ามลบแถว เว้นแต่ผู้บงการสั่งเจาะจง'); else if (+M.get(k)[3] < +o[3] && !/ลดเพราะ/.test(M.get(k)[4])) bad.push('แถว ' + k + ' สถานะลดจาก ' + o[3] + ' เป็น ' + M.get(k)[3] + ' โดยไม่บอกว่า ลดเพราะ อะไร');
    const g2 = cp.spawnSync('git', ['show', 'origin/main:' + GOAL], { cwd: R, encoding: 'utf8' }); if (g2.status === 0) for (const k of goals(g2.stdout).M.keys()) if (!G.M.has(k)) bad.push('เป้า ' + k + ' หายไป ห้ามลบเป้า'); }
  if (!bad.length) { const n = s => [...M.values()].filter(c => c[3] === s).length; console.log('ผ่าน ตารางมาตรฐานระดับโลก ' + M.size + ' แถว เหนือกว่า ' + n('4') + ' ครบและมีตัวล็อก ' + n('3') + ' บางส่วน ' + n('2') + ' ยังขาด ' + n('1') + ' ยังไม่ได้สำรวจ ' + n('0') + ' มีเป้าที่วัดได้ ' + G.M.size + ' แถว'); }
  return bad;
}
if (require.main === module) {
  if (has('list')) { const { M } = parse(fs.readFileSync(path.join(R, FILE), 'utf8')); for (const c of [...M.values()].filter(c => +c[3] < 3).sort((a, b) => a[3] - b[3])) console.log('สถานะ ' + c[3] + ' ' + c[0] + ' ' + c[1] + ' : ' + c[2] + ' (' + c[5] + ')'); process.exit(0); }
  if (has('next')) { const { M } = parse(fs.readFileSync(path.join(R, FILE), 'utf8')), G = goals(fs.readFileSync(path.join(R, GOAL), 'utf8')).M; for (const c of [...M.values()].filter(c => c[3] !== '4').sort((a, b) => a[3] - b[3])) console.log(c[0] + ' สถานะ ' + c[3] + ' เป้า: ' + (G.get(c[0]) || ['', 'ไม่มีเป้า'])[1] + ' / วัด: ' + (G.get(c[0]) || ['', '', '-'])[2]); process.exit(0); }
  const b = check(); if (b.length) { console.log('ไม่ผ่าน ตารางมาตรฐานระดับโลก\n' + b.map(x => '  ' + x).join('\n')); process.exit(1); }
}
module.exports = { check, parse, goals, COLS, FILE, GOAL };
