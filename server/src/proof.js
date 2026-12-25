'use strict';
// สมุดหลักฐาน (รอบ 315 ก่อนให้เซิร์ฟเวอร์ตัดสินจริง ผู้บงการสั่ง 25 ธ.ค. 2569 11:36) กันคนเล่นปกติถูกแก้ยอดเพราะกติกาบนเซิร์ฟเวอร์ผิดเอง หรือไม่ตรงกับเกมรุ่นที่เครื่องนั้นเปิดอยู่
//   รายการที่ผิดกติกา ส่งให้ผู้แก้ยอด (settle.js) ได้เมื่อพิสูจน์แล้วว่ากติกาของเรื่องนั้นตรงกับเกม คือเรื่องเดียวกันผ่านกติกาชุดที่ใช้อยู่มาแล้วอย่างน้อย need บัญชี และเคยผ่านในเกมรุ่นเดียวกับเครื่องที่ผิด
//     เรื่องเดียวกัน = รหัสเหตุกับชื่อของหรืออสูร ตัวเลข วันที่ และรหัสสุ่มไม่นับ (จำนวนไม่ตรงหรือค่าใช้คิดไม่ได้ ขึ้นกับตารางของของชิ้นนั้น)  เหตุแบบอื่น เช่น เกินครั้ง ไม่มีของที่ต้องเสียคู่กัน ดูแค่รหัสเหตุ
//     ไม่ต้องพิสูจน์: เหตุใน FREE (ยอดเปลี่ยนโดยไม่บอกที่มา อ้างเป็นผู้พัฒนา) และรหัสใน PLAIN (ตัวซ่อมของเกม ซึ่งไม่มีวันทำให้ยอดเพิ่ม) เพราะไม่ใช้ตาราง
//   ยังไม่พิสูจน์ = เข้าห้องรอ (ตาราง wt) ไม่แตะผู้เล่น พิสูจน์ได้เมื่อไรจึงส่งต่อ ไม่ได้เลยก็รอคนตรวจ ไม่หายเงียบ   เปลี่ยนไฟล์กติกาเมื่อไร หลักฐานเริ่มสะสมใหม่ เรื่องที่รออยู่ตัดสินด้วยกติกาเก่าจึงไม่ส่งต่อเอง
//   เรื่องเดียวกัน เหตุเดียวกัน ในเกมรุ่นเดียวกัน ผิดหลายบัญชีภายในหนึ่งวัน = กติกาหรือเกมผิด ไม่ใช่คนโกง หยุดแก้เรื่องนั้นแล้วเตือน (ผู้แก้ยอดมีตัวจับช่วงสั้นของตัวเองอยู่แล้ว)
//   อ้างรุ่นที่ไม่ใช่รุ่นที่คนใช้กัน: ยกให้ได้ไม่กี่รอบเปิดเกมต่อเดือน (หน้าเก่าที่ค้างอยู่จริงอัปเดตเองในสองนาที) เกินนั้นตัดสินด้วยหลักฐานของรุ่นที่คนใช้กัน
// ไฟล์เดียวกับสมุดเล่มนั้น ลงพร้อมกันในธุรกรรมเดียว  ตัวเลขในไฟล์นี้เป็นค่าตั้งต้นของชุดทดสอบ ค่าจริงอยู่ในไฟล์บนเครื่อง ห้ามเขียนชื่อหรือรหัสผู้เล่นออกหน้าสถานะ
const crypto = require('crypto'), fs = require('fs'), path = require('path'), { held } = require('./money-sum');
const DAY = 86400000, DEF = { need: 3, sys: 3, sysX: 6, oldMs: 6 * 3600000, gen: 30, genMs: 3600000, odd: 2, every: 60000, keepMs: 30 * DAY, perDay: 200 };
const FREE = new Set(['ext', 'gm']), PLAIN = new Set(['zf', 'fix', 'mwfx', 'mw0', 'back']), NAMED = new Set(['amt', 'par']), BLD = /^\d{13}$/, NUM = /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i, DATE = /^\d{4}-\d\d-\d\d$/;
const one = x => (x === '' || NUM.test(x) || DATE.test(x) ? '#' : x.length >= 18 ? '*' : x.replace(/^([a-z])\d+(?:\.[a-z]\d+)+$/, '$1#'));
// เหตุที่มีของหลายอย่างในรายการเดียว (ชื่อ-จำนวน คั่นด้วยจุด) แยกเป็นเรื่องละอย่าง
const keysOf = w => { const p = w.split(','), a = p.slice(1), i = a.findIndex(x => /-\d+(\.|$)/.test(x) && !DATE.test(x)), mk = L => [p[0], ...L.map(one)].join(',').slice(0, 90); return i < 0 ? [mk(a)] : [...new Set(a[i].split('.').map(y => mk(a.map((x, j) => (j === i ? y.replace(/-\d+$/, '') : x)))))]; };
// ลายนิ้วของไฟล์กติกา เปลี่ยนแม้ตัวอักษรเดียวหลักฐานเดิมใช้ไม่ได้
const rulesHash = (dir, L) => { const h = crypto.createHash('sha1'); for (const f of L) { h.update(f + '\n'); try { h.update(fs.readFileSync(path.join(dir, f))); } catch (e) { h.update('ไม่มี'); } } return h.digest('hex').slice(0, 12); };
const okP = p => !!p && typeof p === 'object' && typeof p.h === 'string' && [p.u, p.b, p.f].every(Array.isArray), okV = v => !!v && typeof v === 'object' && v.t > 0 && Array.isArray(v.u) && v.n >= 0;
class Proof {
  constructor(M, o) { this.M = M; this.on = o !== 0; this.o0 = o || {}; this.o = Object.assign({}, DEF, this.o0); this.tn = 'null'; this.m = new Map(); this.v = new Map(); this.kc = new Map(); this.top = ''; this.at = 0; this.cur = 0; this.w = 0; this.sick = 0; this.err = 0; }
  // ค่าจริงของเครื่องมากับสวิตช์ judge.json (judge.js) ไม่อยู่ในคลัง
  tune(p) { const n = JSON.stringify(p || null); if (n === this.tn) return; this.tn = n; this.o = Object.assign({}, DEF, this.o0, p || {}); if (this.q) this.best(); }
  // ---------- ที่เก็บ ----------
  setup(db) {
    db.exec(`CREATE TABLE IF NOT EXISTS prf(k TEXT PRIMARY KEY, j TEXT NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS wt(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, uid TEXT NOT NULL, ep TEXT NOT NULL, b TEXT NOT NULL, h TEXT NOT NULL, w TEXT NOT NULL, k TEXT NOT NULL, d TEXT NOT NULL, y TEXT NOT NULL, st TEXT NOT NULL); CREATE INDEX IF NOT EXISTS wt_st ON wt(st,id); CREATE INDEX IF NOT EXISTS wt_uid ON wt(uid,t);`);
    const P = x => db.prepare(x); this.q = { all: P('SELECT k,j FROM prf'), n: P('SELECT COUNT(*) AS n FROM prf'), put: P('INSERT OR REPLACE INTO prf(k,j) VALUES(?,?)'), del: P('DELETE FROM prf WHERE k=?'), add: P("INSERT INTO wt(t,uid,ep,b,h,w,k,d,y,st) VALUES(?,?,?,?,?,?,?,?,?,'w')"), wait: P("SELECT * FROM wt WHERE st='w' AND id>? ORDER BY id LIMIT 100"), st: P('UPDATE wt SET st=? WHERE id=?'), nw: P("SELECT COUNT(*) AS n, MIN(t) AS t FROM wt WHERE st='w'"), odd: P("SELECT COUNT(DISTINCT ep) AS n FROM wt WHERE uid=? AND y='old' AND t>?"), mine: P('SELECT COUNT(*) AS n FROM wt WHERE uid=? AND t>?'), end: P('DELETE FROM wt WHERE t<?') }; this.load();
  }
  load() { const m = new Map(), v = new Map(), bad = []; for (const r of this.q.all.all()) { let j = null; try { j = JSON.parse(r.j); } catch (e) { } const isV = r.k[0] === '~'; if (!(isV ? okV(j) : okP(j))) bad.push(r.k); else if (isV) v.set(r.k.slice(1), j); else m.set(r.k, j); } for (const k of bad) this.q.del.run(k); this.m = m; this.v = v; const w = this.q.nw.get(); this.w = w.n; this.wT = w.t || 0; this.best(); }
  reload() { try { this.load(); this.dirty = 0; } catch (e) { this.dirty = 1; } } // ลงสมุดล้มทั้งชุด ของในหน่วยความจำต้องกลับไปเท่าในไฟล์
  save(k, p) { this.q.put.run(k, JSON.stringify(p)); }
  best() { let t = ''; for (const [b, v] of this.v) if (v.u.length >= this.o.need && b > t) t = b; this.top = t; } // รุ่นใหม่สุดที่มีคนใช้จริงหลายบัญชี
  keys(w) { let k = this.kc.get(w); if (!k) { k = keysOf(w).concat(w.split(',')[0] + ',*'); if (this.kc.size > 4000) this.kc.clear(); this.kc.set(w, k); } return k; } // ตัวท้ายคือกุญแจของรหัสเหตุทั้งรหัส
  pick(w, r) { const K = this.keys(w); return NAMED.has(r) ? K.slice(0, -1) : K.slice(-1); } // กุญแจที่ใช้ตัดสินเหตุ r
  seen(uid, b, now) { if (!BLD.test(b)) return; let v = this.v.get(b); if (v && (v.u.length >= this.o.need || v.u.includes(uid))) return; if (!v) { if (this.v.size >= 60) { const old = [...this.v.keys()].sort()[0]; this.v.delete(old); this.q.del.run('~' + old); } this.v.set(b, v = { t: now, u: [], n: 0 }); } v.u.push(uid); this.save('~' + b, v); this.best(); }
  // ---------- รายการที่ผ่านกติกา ----------
  ok(uid, b, w, now) {
    if (!this.on) return; this.seen(uid, b, now); const h = this.M.rh, N = this.o.need;
    for (const k of this.keys(w)) {
      let p = this.m.get(k); if (p && p.h === h && (p.u.length >= N || p.u.includes(uid)) && p.b.includes(b)) continue; if (!p) p = { h, u: [], b: [], f: [] }; else if (p.h !== h) Object.assign(p, { h, u: [], b: [] });
      if (p.u.length < N && !p.u.includes(uid)) p.u.push(uid); if (!p.b.includes(b)) { p.b.push(b); if (p.b.length > 8) p.b.shift(); const v = this.v.get(b); if (v) { v.n++; this.save('~' + b, v); } } this.m.set(k, p); this.save(k, p);
    }
  }
  // ---------- รายการที่ผิดกติกา คืนข้อความว่างเมื่อแก้ยอดได้ ----------
  sure(uid, b, w, r, now, first) {
    if (!this.on) return ''; this.seen(uid, b, now); const K = this.pick(w, r); if (now - (first || now) > this.o.oldMs) for (const k of K) { const p = this.m.get(k) || { h: this.M.rh, u: [], b: [], f: [] }, x = p.f.find(z => z[0] === r && z[1] === b && z[2] === uid); if (x && now - x[3] < 3600000) continue; if (x) x[3] = now; else p.f.push([r, b, uid, now]); if (p.f.length > 24) p.f.shift(); this.m.set(k, p); this.save(k, p); } // บัญชีที่เพิ่งโผล่ไม่นับ กันคนโกงใช้บัญชีใหม่หลายบัญชีทำให้เซิร์ฟเวอร์หยุดแก้
    return this.why(uid, b, K, r, now);
  }
  sys(k, r, b, now) { const p = this.m.get(k); return !!p && new Set(p.f.filter(z => z[0] === r && z[1] === b && now - z[3] < DAY).map(z => z[2])).size >= (FREE.has(r) ? this.o.sysX : this.o.sys); }
  // new ยังไม่มีหลักฐาน   old อ้างรุ่นที่ไม่ใช่รุ่นที่คนใช้กัน   sys หลายบัญชีผิดเหมือนกัน   off ตัวหลักฐานเสียอยู่
  why(uid, b, K, r, now) {
    if (K.some(k => this.sys(k, r, b, now))) return 'sys'; if (FREE.has(r) || PLAIN.has(K[0].split(',')[0])) return ''; if (this.sick) return 'off'; const top = this.top, odd = () => this.q.odd.get(uid, now - this.o.keepMs).n > this.o.odd; if (!top) return 'new';
    if (r === 'unk') { const v = this.v.get(top); return !v || v.n < this.o.gen || now - v.t < this.o.genMs ? 'new' : b === top || odd() ? '' : 'old'; } // ไม่มีรหัสนี้ในกติกา: รุ่นที่คนใช้กันต้องพิสูจน์แล้วทั่วๆ ไปและไม่ใช่รุ่นที่เพิ่งขึ้น
    for (const k of K) { const p = this.m.get(k); if (!p || p.h !== this.M.rh || p.u.length < this.o.need) return 'new'; if (p.b.includes(b)) continue; if (b === top) return 'new'; if (!odd()) return 'old'; if (!p.b.includes(top)) return 'new'; } return '';
  }
  hold(uid, ep, b, w, key, d, y, now) { this.M.fx.count('w'); if (this.q.mine.get(uid, now - DAY).n >= this.o.perDay) return; this.q.add.run(now, uid, ep, b, this.M.rh, w.slice(0, 230), key, JSON.stringify(d), y); if (!this.w) this.wT = now; this.w++; }
  // ---------- ห้องรอ ----------
  tick(now) {
    if (!this.on || (now - this.at < this.o.every && now >= this.at)) return; this.at = now; if (this.dirty) this.reload(); if (this.dirty || (!this.w && !this.cur)) return; const db = this.M.db, L = this.q.wait.all(this.cur), out = []; this.cur = L.length < 100 ? 0 : L[L.length - 1].id;
    for (const r of L) { const re = r.k.split(':').pop(); if (r.h !== this.M.rh) out.push([r, 'stale']); else if (!this.why(r.uid, r.b, this.pick(r.w, re), re, now)) out.push([r, 'go']); } if (!out.length) return; let tx = 0;
    try { db.exec('BEGIN IMMEDIATE'); tx = 1; for (const [r, st] of out) { this.q.st.run(st, r.id); if (st === 'go') this.M.fx.owe(r.uid, r.k, JSON.parse(r.d), now); } this.q.end.run(now - this.o.keepMs); db.exec('COMMIT'); const w = this.q.nw.get(); this.w = w.n; this.wT = w.t || 0; } catch (e) { if (tx) try { db.exec('ROLLBACK'); } catch (x) { } this.M.fx.reload(); this.reload(); if (!held(e)) this.err++; }
  }
  // ---------- ตัวกันและตัวซ่อม ----------
  check() { const now = this.M.o.now(); if (!this.on) return ''; if (!this.q) return 'ยังไม่ได้เปิด'; if (now - this.at > 5 * this.o.every + 5000) return 'ตัวเดินห้องรอหยุดเดิน'; for (const p of this.m.values()) if (!okP(p)) return 'หลักฐานรูปเสีย'; for (const v of this.v.values()) if (!okV(v)) return 'เลขรุ่นรูปเสีย'; if (this.q.n.get().n !== this.m.size + this.v.size) return 'หลักฐานในไฟล์ไม่เท่าในหน่วยความจำ'; const t = this.top; this.best(); return t === this.top ? '' : 'รุ่นที่คนใช้กันไม่ตรง'; }
  heal() { this.sick = 0; this.cur = 0; this.load(); this.at = 0; this.tick(this.M.o.now()); }
  warn() { const W = [], now = this.M.o.now(), S = new Set(); if (!this.on) return W; for (const [k, p] of this.m) for (const z of p.f) if (now - z[3] < DAY && this.sys(k, z[0], z[1], now)) S.add(k.split(',')[0] + ':' + z[0]); for (const x of [...S].slice(0, 5)) W.push(this.M.nm + ' ผิดเหมือนกันหลายบัญชี ไม่แก้ยอด ' + x); if (this.w && now - this.wT > DAY) W.push(this.M.nm + ' มีเรื่องรอคนตรวจ ' + this.w); return W; }
  status() { let n = 0; for (const p of this.m.values()) if (p.h === this.M.rh && p.u.length >= this.o.need) n++; return { on: this.on ? 1 : 0, h: this.M.rh, k: this.m.size, ok: n, v: this.v.size, w: this.w, err: this.err }; }
}
module.exports = { Proof, keysOf, rulesHash, DEF, FREE };
