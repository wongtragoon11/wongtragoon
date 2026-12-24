'use strict';
// เทียบที่เก็บบนดิสก์ (SQLite) กับที่เก็บในหน่วยความจำ ด้วยคำสั่งสุ่มจำนวนมาก ผลต้องเหมือนกันทุกครั้ง (รอบ 267)
// รัน: node server/test/t_store267.js   ต้องขึ้นว่า ผ่าน N ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path');
const { MemStore, SqlStore, Store } = require('../src/store');
const { OBJ } = require('../src/rules');
let seed = 267; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; const pick = a => a[Math.floor(rnd() * a.length)];
const KEYS = ['a', 'ab', 'ab-c', 'ab0', 'ab ', 'b', '0', '1', '10', '2', 'ก', 'ขข', 'z_1', 'A', 'a!', 'a~', 'constructor', 'x'.repeat(40)];
const leafV = () => pick([0, 1, -5, 1.5, true, false, '', 'x', 'ไทย', '{"a":1}', 'a/b', "it's", 1e15, 'null']);
const val = d => { if (d > 3 || rnd() < 0.45) return leafV(); const o = Object.create(null); const n = 1 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) o[pick(KEYS)] = val(d + 1); return o; };
const pathR = () => { const n = 1 + Math.floor(rnd() * 4), p = []; for (let i = 0; i < n; i++) p.push(pick(KEYS)); return p; };
const canon = v => v === null || typeof v !== 'object' ? JSON.stringify(v) : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
const lf = v => v === OBJ ? 'OBJ' : JSON.stringify(v);
const cp = v => { if (v === null || typeof v !== 'object') return v; const o = Object.create(null); for (const k of Object.keys(v)) o[k] = cp(v[k]); return o; }; // สำเนาแบบไม่มีต้นแบบวัตถุ เหมือนค่าที่ผ่านตัวแปลงของเซิร์ฟเวอร์
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'st267-')); const M = new MemStore(), Q = new SqlStore(path.join(dir, 't.db'));
let pass = 0, fail = 0; const bad = (n, x) => { fail++; if (fail < 6) console.log('  FAIL ' + n + ' :: ' + JSON.stringify(x).slice(0, 400)); };
const N = +(process.argv[2] || 6000);
for (let i = 0; i < N; i++) {
  const p = pathR(), v = rnd() < 0.25 ? null : val(0);
  M.apply([{ p, v: cp(v) }]); Q.apply([{ p, v: cp(v) }]);
  const q = rnd() < 0.5 ? p.slice(0, Math.floor(rnd() * (p.length + 1))) : pathR();
  const a = canon(M.get(q)), b = canon(Q.get(q)); if (a === b) pass++; else bad('get ' + q.join('/'), [a.slice(0, 150), b.slice(0, 150)]);
  const la = lf(M.leaf(q)), lb = lf(Q.leaf(q)); if (la === lb) pass++; else bad('leaf ' + q.join('/'), [la, lb]);
  const ka = M.keys(q).sort().join('\u0001'), kb = Q.keys(q).sort().join('\u0001'); if (ka === kb) pass++; else bad('keys ' + q.join('/'), [ka, kb]);
  if (i % 500 === 499) { const ra = canon(M.get([])), rb = canon(Q.get([])); if (ra === rb) pass++; else bad('ทั้งราก', i); }
}
// ปิดแล้วเปิดใหม่: ข้อมูลบนดิสก์ต้องตรงกับในหน่วยความจำ
const before = canon(M.get([])); Q.close(); const Q2 = new SqlStore(path.join(dir, 't.db')); if (canon(Q2.get([])) === before) pass++; else bad('เปิดใหม่', 0);
// สำรองเป็นไฟล์ แล้วเปิดไฟล์สำรอง
Q2.backup(path.join(dir, 'b.db')); const Q3 = new SqlStore(path.join(dir, 'b.db')); if (canon(Q3.get([])) === before && Q3.count() === Q2.count()) pass++; else bad('สำรอง', 0);
// คำสั่งหลายช่องล้มกลางทาง ต้องไม่เหลือครึ่งเดียว
const c0 = canon(Q2.get([])); let threw = false; try { Q2.apply([{ p: ['tx1'], v: 1 }, { p: ['tx2'], v: { toJSON() { throw new Error('boom'); } } }]); } catch (e) { threw = true; }
if (threw && canon(Q2.get([])) === c0) pass++; else bad('ย้อนกลับเมื่อผิดพลาด', [threw]);
Q2.close(); Q3.close(); fs.rmSync(dir, { recursive: true, force: true });
// รอบ 271: ช่องที่มีสำเนาในหน่วยความจำ (hotTops) ต้องตอบเหมือนอ่านจากดิสก์ทุกครั้ง ทั้งตอนเริ่มอ่านก่อนและหลังมีข้อมูล และบนดิสก์ต้องตรงกันหลังปิดเปิดใหม่
{ const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'st271-')), T = ['a', 'ab', 'ก', '1', 'constructor'], H = new Store({ file: path.join(d2, 'h.db'), memTops: ['b'], hotTops: T.concat('b') }), P = new Store({ file: path.join(d2, 'p.db'), memTops: ['b'] }); let f0 = fail;
  for (let i = 0; i < 3000; i++) { const n = 1 + Math.floor(rnd() * 3), used = new Set(), ops = []; for (let k = 0; k < n; k++) { const p = pathR(); if (used.has(p[0])) continue; used.add(p[0]); ops.push({ p, v: rnd() < 0.25 ? null : val(0) }); }
    const C = () => ops.map(o => ({ p: o.p, v: cp(o.v) })); if (i === 700) H.hl.clear(), H.h.set([], null); H.apply(C()); P.apply(C()); const q = rnd() < 0.6 ? ops[0].p.slice(0, Math.floor(rnd() * (ops[0].p.length + 1))) : pathR();
    if (canon(H.get(q)) !== canon(P.get(q)) || lf(H.leaf(q)) !== lf(P.leaf(q)) || H.keys(q).sort().join('\u0001') !== P.keys(q).sort().join('\u0001')) bad('สำเนา ' + q.join('/'), [canon(H.get(q)).slice(0, 150), canon(P.get(q)).slice(0, 150)]); }
  if (fail === f0) pass++; const all = canon(H.get([])), disk = {}; for (const t of T) disk[t] = canon(H.get([t])); if (H.hl.size >= 5 && !H.hl.has('b') && all === canon(P.get([]))) pass++; else bad('สำเนาทั้งราก', [...H.hl]);
  let th = false; const g0 = canon(H.get(['a'])); try { H.apply([{ p: ['a', 'zz'], v: 1 }, { p: ['ab', 'zz'], v: { toJSON() { throw new Error('boom'); } } }]); } catch (e) { th = true; } if (th && canon(H.get(['a'])) === g0) pass++; else bad('ดิสก์ผิดพลาด สำเนาต้องไม่เปลี่ยน', th);
  H.close(); P.close(); const R = new SqlStore(path.join(d2, 'h.db')); if (T.every(t => canon(R.get([t])) === disk[t])) pass++; else bad('สำเนากับดิสก์หลังเปิดใหม่', 0); R.close(); fs.rmSync(d2, { recursive: true, force: true }); }
console.log('ผ่าน ' + pass + ' ไม่ผ่าน ' + fail); process.exit(fail ? 1 : 0);
