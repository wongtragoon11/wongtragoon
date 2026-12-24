'use strict';
// กล่องที่เปิดส่วนตรวจส่วนตัวของเซิร์ฟเวอร์ (รอบ 283) เป็นโปรแกรมแยกจากเกม เซิร์ฟเวอร์เป็นคนเปิดและปิด (side.js) ห้ามรันเอง
// ตัวตรวจข้างในไม่อยู่ในคลัง แต่ทุกอย่างที่มันได้ใช้อยู่ในไฟล์นี้ให้ตรวจได้:
//   game   อ่านฐานข้อมูลเกม เปิดแบบอ่านอย่างเดียว สั่งเขียนแล้วฐานข้อมูลปฏิเสธเอง
//   book   สมุดของตัวตรวจเอง และ write ไฟล์ผลตรวจ อยู่ในโฟลเดอร์ out เท่านั้น
//   say    ข้อความสั้นที่ผู้บงการอ่านได้คนเดียวในเมนูตรวจบั๊กรายเครื่อง
// ไม่มีช่องไหนแก้เซฟ ปฏิเสธคำขอ หรือส่งถึงผู้เล่น โปรแกรมนี้เริ่มด้วยสิทธิ์อ่านเขียนไฟล์ที่จำกัด (ค่า --permission ใน side.js) เปิดโปรแกรมอื่นไม่ได้
const fs = require('fs'), path = require('path'), vm = require('vm'), { DatabaseSync } = require('node:sqlite'), { SqlStore } = require('./store');
const W = JSON.parse(process.argv[2]), send = m => { try { if (process.connected) process.send(m); } catch (e) { } };
class ReadOnly extends SqlStore {
  open() {
    this.db = new DatabaseSync(this.file, { readOnly: true }); this.lc = new Map(); this.db.exec('PRAGMA busy_timeout=2000'); const P = s => this.db.prepare(s);
    this.q = { one: P('SELECT v FROM kv WHERE k=?'), any: P('SELECT 1 AS x FROM kv WHERE k>? AND k<? LIMIT 1'), anyAll: P('SELECT 1 AS x FROM kv LIMIT 1'), range: P('SELECT k,v FROM kv WHERE k>? AND k<? ORDER BY k'), all: P('SELECT k,v FROM kv ORDER BY k'), nextGt: P('SELECT k FROM kv WHERE k>? AND k<? ORDER BY k LIMIT 1'), nextGe: P('SELECT k FROM kv WHERE k>=? AND k<? ORDER BY k LIMIT 1'), count: P('SELECT COUNT(*) AS n FROM kv') };
  }
}
const nm = n => { if (!/^[a-z0-9][a-z0-9._-]{0,60}$/i.test(String(n))) throw new Error('ชื่อไฟล์ใช้ไม่ได้'); return String(n); }, cache = new Map();
const load = n => { n = nm(n); if (cache.has(n)) return cache.get(n).exports; const f = path.join(W.app, n), t = fs.readFileSync(f, 'utf8'); if (/\.json$/.test(n)) { const m = { exports: JSON.parse(t) }; cache.set(n, m); return m.exports; } const m = { exports: {} }; cache.set(n, m); vm.runInThisContext('(function(module,exports,require){' + t + '\n})', { filename: f })(m, m.exports, r => { if (/^\.\//.test(r)) return load(r.slice(2)); if (r === 'crypto') return require('crypto'); throw new Error('ใช้ได้เฉพาะไฟล์ในชุดเดียวกัน'); }); return m.exports; };
let H = null, bad = 0, row = 0;
const quit = c => { try { if (H && H.stop) H.stop(); } catch (e) { } process.exit(c || 0); };
process.on('disconnect', () => quit(0)); process.on('SIGTERM', () => quit(0)); process.on('uncaughtException', e => { console.error(e && e.stack || e); quit(4); });
const api = {
  ver: W.ver, now: Date.now, game: new ReadOnly(W.db), rules: fs.readFileSync(W.rules, 'utf8'), load,
  book: n => new DatabaseSync(path.join(W.out, nm(n))),
  write: (n, s) => { const f = path.join(W.out, nm(n)); fs.writeFileSync(f + '.tmp', String(s), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); },
  say: L => send({ say: L }), beat: () => send({ hb: 1 }),
};
H = load('main.js')(api); if (!H || typeof H.on !== 'function') throw new Error('ตัวตรวจไม่มี on');
process.on('message', m => {
  if (!m || !Array.isArray(m.e)) return; let b = 0;
  for (const e of m.e) { try { H.on(e); row = 0; } catch (x) { b++; row++; if (++bad <= 3) console.error(x && x.stack || x); if (row > 200) quit(5); } }
  send({ ack: m.n, bad: b });
});
setInterval(() => send({ hb: 1 }), 5000); send({ want: { tops: H.tops || [], deny: H.deny ? 1 : 0 } });
