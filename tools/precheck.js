#!/usr/bin/env node
// ตัวเช็คเร็วก่อนส่งงาน (รอบ 261 ผู้บงการสั่ง 21 ธ.ค. 2569 17:28 "ต้องเช็คตลอดเวลา ต้องทำให้มันสำเร็จในรอบเดียว ไม่เคยจดจำ ไม่เคยเขียนไว้")
// ใช้: node tools/precheck.js          รันหลังแก้ทุกครั้ง และก่อนรัน node tools/gate.js ทุกครั้ง ราว 20 วินาที ไม่เปิดเกม
//      node tools/precheck.js --only-new   รันเฉพาะข้อตรวจจากความผิดพลาดซ้ำ (ด่านใน tools/gate.js ใช้แบบนี้ ไม่รันด่านเร็วซ้ำ)
// ต้องขึ้นบรรทัดสุดท้ายว่า "ผ่านทุกข้อ" ถ้าไม่ผ่าน แก้ก่อน ห้ามรันด่านเต็ม
// กฎ: ความผิดพลาดที่เกิดซ้ำทุกเรื่อง ต้องเพิ่มเป็นข้อตรวจอัตโนมัติในไฟล์นี้ในคอมมิตเดียวกับที่แก้ (CLAUDE.md กฎเหล็กข้อ 14)
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs');
const REPO = path.join(__dirname, '..');
const ONLY = process.argv.includes('--only-new');
const bad = [];
const ok = (name, c, info) => { console.log((c ? 'ผ่าน    ' : 'ไม่ผ่าน ') + name); if (!c) bad.push(name + (info ? ' :: ' + info : '')) };
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const walk = d => fs.readdirSync(path.join(REPO, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
// 1 ด่านเร็วของ tools/gate.js (ตัวเดียวกัน เงื่อนไขเดียวกัน)
if (!ONLY) {
  const FAST = [
    ['ตัวประกอบร่างตรวจไฟล์ (build.js --check)', ['build.js', '--check'], o => /ตรวจผ่านทั้งหมด/.test(o)],
    ['ไวยากรณ์ของไฟล์เกม (chk.js)', ['tools/tests-r209/chk.js', 'index.html'], () => true],
    ['ตัวตรวจโค้ดทั้งเกม (lint236.js)', ['tools/tests-r209/r236/lint236.js'], o => /ผ่าน: ไม่พบชื่อ/.test(o)],
    ['ไม่มีชื่อเกมอื่นในคลัง (t_name257.js)', ['tools/tests-r209/r257/t_name257.js'], o => /ผ่าน 4 ไม่ผ่าน 0/.test(o)],
    ['ทะเบียนบั๊ก (t_reg251.js)', ['tools/tests-r209/r251/t_reg251.js'], o => /^ผ่านทะเบียนบั๊ก/m.test(o)],
  ];
  for (const [n, a, f] of FAST) {
    const r = cp.spawnSync(process.execPath, a, { cwd: REPO, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    const o = (r.stdout || '') + (r.stderr || ''); let c = false; try { c = r.status === 0 && f(o) === true } catch (e) { }
    ok(n, c, c ? '' : o.split('\n').filter(l => /ไม่ผ่าน|ผิด|error|Error/.test(l)).slice(0, 3).join(' / ').slice(0, 300));
  }
}
// 2 ข้อตรวจจากความผิดพลาดซ้ำ (ดูทะเบียน docs/rules/bug-registry.md)
const SRC = walk('src').filter(f => !/security-guard\.js$/.test(f)).map(rd).join('\n');
// 2.1 บั๊ก B259-01 และ B261-10 (เกิดซ้ำ): ข่าวที่มีรหัส gd ต้องลงคู่มือละเอียดตามรหัสนั้น
{
  const def = new Set([...SRC.matchAll(/gd\s*:\s*'(r\d{3})'/g), ...SRC.matchAll(/gd\s*=\s*'(r\d{3})'/g)].map(m => m[1]));
  const reg = new Set([...SRC.matchAll(/\.(r\d{3})\s*=(?!=)/g), ...SRC.matchAll(/\[\s*'(r\d{3})'\s*\]\s*=(?!=)/g)].map(m => m[1]));
  const miss = [...def].filter(c => !reg.has(c));
  ok('ข่าวทุกรหัส gd มีคู่มือละเอียดลงใน window.__GOPEN (B259-01 B261-10)', def.size > 0 && miss.length === 0, 'ไม่มีคู่มือ: ' + miss.join(' '));
}
// 2.2 บั๊ก B261-11: เพิ่มข้อในชุดทดสอบแล้วลืมแก้ตัวเลขข้อในเงื่อนไขผ่านของ tools/gate.js
{
  const wrong = [];
  for (const l of rd('tools/gate.js').split('\n')) {
    const m = l.match(/\['(tools\/[^']+\.js)'/), p = l.match(/ผ่าน (\d+) ไม่ผ่าน 0/); if (!m || !p) continue;
    if (!fs.existsSync(path.join(REPO, m[1]))) { wrong.push(m[1] + ' ไม่มีไฟล์'); continue }
    const n = (rd(m[1]).match(/(^|[^\w.])T\(\s*['`]/gm) || []).length;
    if (n > +p[1]) wrong.push(m[1] + ' มี ' + n + ' ข้อ แต่ด่านรอ ' + p[1]);
  }
  ok('จำนวนข้อในเงื่อนไขผ่านของด่านไม่น้อยกว่าจำนวนข้อในชุดทดสอบ (B261-11)', wrong.length === 0, wrong.join(' / '));
}
console.log(bad.length ? '\nไม่ผ่าน ' + bad.length + ' ข้อ ห้ามรันด่านเต็มและห้ามลงเว็บ\n' + bad.map(b => '  ' + b).join('\n') : '\nผ่านทุกข้อ');
process.exit(bad.length ? 1 : 0);
