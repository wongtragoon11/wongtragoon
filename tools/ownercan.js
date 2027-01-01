#!/usr/bin/env node
/* กฎเหล็กข้อ 54 ผู้บงการติดตั้งเองได้ทุกอย่าง ไม่เว้นแม้แต่อันเดียว (ผู้บงการสั่ง 1 ม.ค. 2570 01:46): ตัวล็อกของตาราง docs/rules/owner-can.tsv
   ทุกไฟล์ระบบของเกมและเซิร์ฟเวอร์ต้องอยู่ในแถวใดแถวหนึ่ง แต่ละแถวบอกว่าผู้บงการทำเองได้ตรงไหน อ้างปุ่มที่มีจริงเท่านั้น
   ขั้น 3 ทำเองได้ครบ  2 ได้บางส่วน  1 ยังไม่ได้  9 เป็นเครื่องยนต์ของเกม ไม่มีของให้ติดตั้ง (ต้องบอกเหตุ)
   แถวใหม่ต้องเป็นขั้น 3 หรือ 9 เท่านั้น ของค้างมีได้เฉพาะใน OLD ด้านล่าง ซึ่งลดได้อย่างเดียว ห้ามเพิ่ม ขั้นห้ามถอย แถวห้ามหาย
   ปุ่มที่อ้างได้: F6:ชนิด = เครื่องมือสร้างของ (KIND ของ server/src/maker.js) หรือหมวดใน F6 ที่ระบบลงเอง (HOOK.setCat)  F8:รหัส = เมนู F8 (a:'รหัส' ใน src/game)  แผง:รหัส = แผงจัดการเซิร์ฟเวอร์ (server/panel/ops.js)
   ใช้: node tools/ownercan.js --check (precheck.js เรียก)   --list ดูที่ยังค้าง ของสำเร็จรูปมาก่อน   ไม่ถูกโหลดโดยตัวเกม */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = path.join(__dirname, '..'), FILE = 'docs/rules/owner-can.tsv', COLS = ['รหัส', 'ของอะไร', 'ไฟล์', 'ขั้น', 'ทำเองตรงไหน', 'สำเร็จรูปที่ยังติดตั้งเองไม่ได้', 'ยังขาดอะไรและครบเมื่อไร'];
const DIR = { g: 'src/game', c: 'src/modern/core', m: 'src/modern/systems', s: 'server/src' };
// ขั้นตอนเริ่มกฎ (รอบ 372) ของแถวที่ยังไม่ครบ ลบออกได้เมื่อแถวนั้นขึ้นขั้น 3 แล้ว ห้ามเพิ่ม
const OLD = { bld: 2, item: 2, road: 2, gear: 2, skill: 2, mob: 2, pet: 2, event: 2, jade: 2, sect: 2, sound: 2, car: 2, clip: 2, home: 1, chest: 1, quest: 1, rail: 1, phone: 1, weather: 1, price: 1, news: 1, askbot: 1, crowd: 1 }, OLDN = 23;
const KEEP = ['place', 'npc', 'shop', 'gate', 'map', 'parts', 'say', 'panel', 'gift', 'admin', 'judge', 'work', 'farm', 'herb', 'sit'].concat(Object.keys(OLD)); // แถวที่ห้ามหาย
const parse = t => { const L = String(t || '').split('\n').filter(x => x.trim() && x[0] !== '#'), bad = [], M = new Map(); if (L.shift() !== COLS.join('\t')) bad.push('หัวตารางผิดรูป'); for (const l of L) { const c = l.split('\t'); if (c.length !== COLS.length || !/^[a-z0-9_]{2,16}$/.test(c[0]) || !/^[1239]$/.test(c[3]) || c.some(x => !x.trim())) { bad.push('แถวผิดรูป ' + l.slice(0, 60)); continue; } if (M.has(c[0])) bad.push('รหัสซ้ำ ' + c[0]); M.set(c[0], c); } return { M, bad }; };
// ของจริงในคลัง: ไฟล์ระบบทั้งหมด ชนิดที่สร้างเองได้ รหัสเมนู F8 และปุ่มของแผง
function real() {
  const files = new Set(); for (const k in DIR) for (const f of fs.readdirSync(path.join(R, DIR[k]))) if (/\.js$/.test(f)) files.add(k + '/' + f);
  const f8 = new Set(); for (const f of files) if (f[0] === 'g') for (const m of fs.readFileSync(path.join(R, DIR.g, f.slice(2)), 'utf8').matchAll(/\ba:'(\w+)'/g)) f8.add(m[1]);
  // รอบ 384: หมวดของระบบที่ลงในเมนูตั้งค่า F6 เอง (HOOK.setCat) อ้างเป็น F6:รหัสหมวด ได้เหมือนชนิดของเครื่องมือสร้างของ
  const cat = new Set(); for (const f of files) if (f[0] === 'm' || f[0] === 'g') for (const l of fs.readFileSync(path.join(R, DIR[f[0]], f.slice(2)), 'utf8').split('\n')) if (l.includes('HOOK.setCat')) for (const m of l.matchAll(/\bC\('(\w{2,12})',/g)) cat.add(m[1]);
  return { files, cat, f6: new Set(Object.keys(require('../server/src/maker').KIND)), f8, pan: new Set(require('../server/panel/ops').CATS.flatMap(c => c.L.map(x => x.do))) };
}
function judge(text, W, before) {
  const { M, bad } = parse(text), seen = new Set(), used = new Set();
  for (const [id, c] of M) {
    const [, , fl, st, where, pre, lack] = c, n = +st, T = where.match(/(?:F6|F8|แผง):\w+/g) || [];
    if (fl !== '-') for (const f of fl.split(' ')) { if (W.files.has(f)) seen.add(f); else bad.push('แถว ' + id + ' อ้างไฟล์ที่ไม่มี ' + f); }
    for (const t of T) { const [a, b] = t.split(':'), S = a === 'F6' ? W.f6 : a === 'F8' ? W.f8 : W.pan; if (!S.has(b) && !(a === 'F6' && W.cat && W.cat.has(b))) bad.push('แถว ' + id + ' อ้างปุ่มที่ไม่มีจริง ' + t); if (a === 'F6') used.add(b); }
    if ((n === 2 || n === 3) && !T.length) bad.push('แถว ' + id + ' บอกว่าทำเองได้ แต่ไม่บอกว่ากดตรงไหน');
    if (n === 9 && lack.length < 20) bad.push('แถว ' + id + ' บอกว่าไม่มีของให้ติดตั้ง ต้องบอกเหตุ');
    if (n < 3 && !/ครบเมื่อ .{8,}/.test(lack)) bad.push('แถว ' + id + ' ยังไม่ครบ ต้องบอกว่า ครบเมื่อ อะไร');
    if ((n === 3 || n === 9) && pre !== '-') bad.push('แถว ' + id + ' ยังมีของสำเร็จรูปที่ติดตั้งเองไม่ได้ จึงยังไม่ใช่ขั้น ' + n);
    if (n < 3 && !(id in OLD)) bad.push('ของใหม่ ' + id + ' (' + c[1] + ') ผู้บงการยังติดตั้งเองไม่ได้ครบ ขึ้นเว็บไม่ได้ ต้องมีปุ่มในรอบเดียวกัน');
    if (n < (OLD[id] || 0)) bad.push('แถว ' + id + ' ถอยจากขั้น ' + OLD[id] + ' เหลือ ' + n);
    const b = before && before.get(id); if (b && b[3] !== '9' && (n === 9 || n < +b[3])) bad.push('แถว ' + id + ' ถอยจากขั้น ' + b[3] + ' เหลือ ' + n + ' ห้ามถอย เว้นแต่ผู้บงการสั่งเจาะจง');
    if (n === 9 && KEEP.includes(id)) bad.push('แถว ' + id + ' เป็นของที่ต้องติดตั้งได้ ใส่ขั้น 9 ไม่ได้');
  }
  const gone = KEEP.concat(before ? [...before.keys()] : []).filter((k, i, a) => !M.has(k) && a.indexOf(k) === i), miss = [...W.files].filter(f => !seen.has(f)), idle = [...W.f6].filter(k => !used.has(k));
  if (gone.length) bad.push('แถวหายไป ' + gone.join(' '));
  if (miss.length) bad.push('ไฟล์ระบบที่ยังไม่บอกว่าผู้บงการทำเองได้ตรงไหน: ' + miss.map(f => DIR[f[0]] + f.slice(1)).join(' ') + ' (เพิ่มแถวใน ' + FILE + ')');
  if (idle.length) bad.push('ชนิดของเครื่องมือสร้างที่ไม่มีแถวไหนอ้าง ' + idle.join(' '));
  if (Object.keys(OLD).length > OLDN) bad.push('รายการของค้าง OLD โตขึ้น ลดได้อย่างเดียว');
  return { M, bad };
}
const table = () => fs.readFileSync(path.join(R, FILE), 'utf8');
function check() { const g = cp.spawnSync('git', ['show', 'origin/main:' + FILE], { cwd: R, encoding: 'utf8' }); return judge(table(), real(), g.status === 0 ? parse(g.stdout).M : null); } // ไม่มีบน main หรือเครื่องของ GitHub ไม่มี origin/main ก็ใช้ OLD กับ KEEP
// แกล้งทำผิดทุกแบบ ตัวล็อกต้องจับได้ทุกแบบ คืนแบบที่จับไม่ได้
function self() {
  const t = table(), W = real(), M0 = parse(t).M, ed = (id, f) => t.split('\n').map(l => { const c = l.split('\t'); return c[0] === id ? f(c) : l; }).filter(l => l !== null).join('\n'), set = (id, i, v) => ed(id, c => (c[i] = v, c.join('\t')));
  const add = (st, where, lack) => t.trimEnd() + '\n' + ['zz_new', 'ของทดสอบ', '-', st, where, '-', lack].join('\t') + '\n';
  const C = [['ระบบใหม่ไม่มีแถว', t, Object.assign({}, W, { files: new Set([...W.files, 'g/zz-new.js']) }), /src\/game\/zz-new\.js/], ['ของใหม่ยังติดตั้งเองไม่ได้', add('1', 'ยังไม่มี', 'ครบเมื่อ มีคนเขียนให้ภายหลัง'), W, /ของใหม่ zz_new/], ['ของใหม่ได้แค่บางส่วน', add('2', 'F6:p', 'ครบเมื่อ มีคนเขียนให้ภายหลัง'), W, /ของใหม่ zz_new/], ['อ้างปุ่มที่ไม่มี', add('3', 'F6:zz', '-'), W, /ปุ่มที่ไม่มีจริง/], ['บอกว่าได้แต่ไม่บอกปุ่ม', add('3', 'กดเอง', '-'), W, /ไม่บอกว่ากดตรงไหน/], ['ขั้น 9 ไม่บอกเหตุ', add('9', '-', '-'), W, /ต้องบอกเหตุ/], ['แถวหาย', ed('farm', () => null), W, /แถวหายไป farm/], ['ขั้นถอย', set('item', 3, '1'), W, /แถว item ถอย/], ['ถอยเทียบกับ main', set('place', 3, '2'), W, /แถว place ถอย/], ['หลบด้วยขั้น 9', set('quest', 3, '9'), W, /ใส่ขั้น 9 ไม่ได้/], ['ยังมีของสำเร็จรูปค้าง', set(([...M0.values()].find(c => c[5] !== '-') || ['zz'])[0], 3, '3'), W, /ยังมีของสำเร็จรูป/], ['แผงเปลี่ยนชื่อปุ่ม', t, Object.assign({}, W, { pan: new Set() }), /ปุ่มที่ไม่มีจริง แผง:/]];
  return C.filter(([, x, w, re]) => !judge(x, w, M0).bad.some(b => re.test(b))).map(c => c[0]);
}
module.exports = { check, self, judge, real, parse, FILE };
if (require.main === module) {
  const { M, bad } = check(), n = s => [...M.values()].filter(c => c[3] === s).length;
  if (process.argv.includes('--list')) { const L = [...M.values()].filter(c => +c[3] < 3).sort((a, b) => (a[5] === '-') - (b[5] === '-') || a[3] - b[3]); for (const c of L) console.log((c[5] === '-' ? '' : 'สำเร็จรูปรออยู่ ') + (c[3] === '1' ? 'ยังไม่ได้ ' : 'ได้บางส่วน ') + c[1] + ': ' + c[6]); console.log('ค้าง ' + L.length + ' อย่าง ในนี้มีของสำเร็จรูปรออยู่ ' + L.filter(c => c[5] !== '-').length); process.exit(0); }
  const s = bad.length ? [] : self(), b = bad.concat(s.map(x => 'ตัวล็อกจับไม่ได้เมื่อ ' + x)); console.log(b.length ? 'ไม่ผ่าน ' + b.length + ' ข้อ\n  ' + b.join('\n  ') : 'ผ่าน ผู้บงการทำเองได้ครบ ' + n('3') + ' อย่าง ได้บางส่วน ' + n('2') + ' ยังไม่ได้ ' + n('1') + ' เครื่องยนต์ของเกม ' + n('9') + ' แถว ไฟล์ระบบมีแถวครบทุกไฟล์'); process.exit(b.length ? 1 : 0);
}
