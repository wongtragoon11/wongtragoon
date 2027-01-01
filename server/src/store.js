'use strict';
// ที่เก็บข้อมูลของเซิร์ฟเวอร์ไทย สองชั้น
// 1) MemStore อยู่ในหน่วยความจำ สำหรับช่องที่หายได้เมื่อเซิร์ฟเวอร์เริ่มใหม่ (ตำแหน่งผู้เล่น คนออนไลน์ เสียงดังไกล ฯลฯ) เร็วมาก
// 2) SqlStore เก็บลงดิสก์ด้วย SQLite ทีละค่าปลายทาง (หนึ่งแถวต่อหนึ่งค่า) สำหรับช่องที่ต้องอยู่ถาวร (เซฟ ของขวัญ แบน ระบบเติมเกม ฯลฯ) ไฟดับข้อมูลไม่หาย
// ทั้งสองใช้คำสั่งชุดเดียวกัน: leaf(path) get(path) keys(path) apply(ops)
const { OBJ } = require('./rules');

const mk = () => Object.create(null);
// ทุกแถวบนดิสก์เป็น JSON ที่โปรแกรมเขียนเอง อ่านแล้วไม่ใช่ JSON เท่ากับไฟล์เสีย บอกด้วยรหัส 11 แบบเดียวกับ SQLite ให้ผู้เฝ้าเครื่องกู้ (รอบ 309)
const rowV = s => { try { return JSON.parse(s); } catch (e) { e.errcode = 11; throw e; } };
const isEmpty = o => { for (const _ in o) return false; return true; };

class MemStore {
  constructor() { this.root = mk(); }
  node(path) { let n = this.root; for (let i = 0; i < path.length; i++) { if (n === null || typeof n !== 'object') return null; n = n[path[i]]; if (n === undefined) return null; } return n; }
  leaf(path) { const n = this.node(path); return n === null ? null : (typeof n === 'object' ? (path.length || !isEmpty(n) ? OBJ : null) : n); }
  get(path) { const n = this.node(path); return (n !== null && typeof n === 'object' && !path.length && isEmpty(n)) ? null : n; }
  keys(path) { const n = this.node(path); return n !== null && typeof n === 'object' ? Object.keys(n) : []; }
  page(path, from, n) { const v = this.node(path); if (v === null || typeof v !== 'object') return []; return Object.keys(v).filter(k => k > from).sort().slice(0, n).map(k => [k, v[k]]); }
  set(path, v) {
    const L = path.length;
    if (!L) { this.root = (v !== null && typeof v === 'object') ? v : mk(); return; }
    if (v === null) {
      const chain = []; let n = this.root;
      for (let i = 0; i < L - 1; i++) { const c = n[path[i]]; if (c === undefined || c === null || typeof c !== 'object') return; chain.push(n); n = c; }
      delete n[path[L - 1]];
      for (let i = L - 2; i >= 0; i--) { if (isEmpty(chain[i][path[i]])) delete chain[i][path[i]]; else break; }
      return;
    }
    let n = this.root;
    for (let i = 0; i < L - 1; i++) { let c = n[path[i]]; if (c === undefined || c === null || typeof c !== 'object') { c = mk(); n[path[i]] = c; } n = c; }
    n[path[L - 1]] = v;
  }
  apply(ops) { for (const op of ops) this.set(op.p, op.v); }
  close() { }
}

class SqlStore {
  constructor(file) { this.file = file; this.open(); }
  // เปิดใหม่เมื่อฐานข้อมูลใช้ไม่ได้ (ตัวซ่อม db_open รอบ 278) ข้อมูลบนดิสก์ไม่ถูกแตะ
  reopen() { try { this.db.close(); } catch (e) { } this.open(); if (this.ckW) this.db.exec('PRAGMA wal_autocheckpoint=0'); }
  // รอบ 309 (B309-12): เธรดแยก store-ck.js เป็นคนรอดิสก์ เธรดหลักเลิกย้ายไฟล์พักเองเมื่อเธรดแยกทำสำเร็จครั้งแรกแล้วเท่านั้น เธรดแยกหยุดเมื่อไรกลับไปทำเองแบบเดิมทันที ไฟล์พักจึงไม่มีทางบวมไม่จบ
  ckOn(every) {
    this.ckOff(); const W = require('worker_threads').Worker; this.ckEv = every || this.ckEv || 10000; this.ckT = Date.now(); this.ckMs = 0;
    try { const w = new W(require('path').join(__dirname, 'store-ck.js'), { workerData: { f: this.file, every: this.ckEv }, resourceLimits: { maxOldGenerationSizeMb: 32 } }), gone = () => { if (this.ckW === w) this.ckOff(); }; w.on('message', m => { if (this.ckW !== w || m.err) return; this.ckT = Date.now(); this.ckMs = Math.max(this.ckMs, m.ms); if (!this.ckOk) { this.ckOk = 1; try { this.db.exec('PRAGMA wal_autocheckpoint=0'); } catch (e) { } } }); w.on('error', gone); w.on('exit', gone); w.unref(); this.ckW = w; } catch (e) { }
  }
  ckOff() { const w = this.ckW; this.ckW = null; this.ckOk = 0; try { this.db.exec('PRAGMA wal_autocheckpoint=1000'); } catch (e) { } if (w) try { w.terminate(); } catch (e) { } }
  open() {
    const { DatabaseSync } = require('node:sqlite'), file = this.file;
    this.db = new DatabaseSync(file); this.lc = new Map(['ban', 'admins', 'saves'].map(t => [t, new Map()]));
    this.db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID;');
    const P = s => this.db.prepare(s);
    this.q = {
      one: P('SELECT v FROM kv WHERE k=?'),
      any: P('SELECT 1 AS x FROM kv WHERE k>? AND k<? LIMIT 1'),
      anyAll: P('SELECT 1 AS x FROM kv LIMIT 1'),
      range: P('SELECT k,v FROM kv WHERE k>? AND k<? ORDER BY k'),
      all: P('SELECT k,v FROM kv ORDER BY k'),
      nextGt: P('SELECT k FROM kv WHERE k>? AND k<? ORDER BY k LIMIT 1'),
      nextGe: P('SELECT k FROM kv WHERE k>=? AND k<? ORDER BY k LIMIT 1'),
      del: P('DELETE FROM kv WHERE k=?'),
      delRange: P('DELETE FROM kv WHERE k>? AND k<?'),
      delAll: P('DELETE FROM kv'),
      put: P('INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)'),
      count: P('SELECT COUNT(*) AS n FROM kv'),
      page: P('SELECT k,v FROM kv WHERE k>? AND k<? ORDER BY k LIMIT ?'),
    };
  }
  // ลูกหลานของ k คือคีย์ที่ขึ้นต้นด้วย k+'/' ซึ่งอยู่ระหว่าง k+'/' กับ k+'0' พอดี (อักขระ 0 อยู่ถัดจาก / ในตาราง) ชื่อช่องห้ามมี / อยู่แล้ว
  // คำถามที่กฎฐานข้อมูลถามซ้ำทุกก้าวของทุกคน (ถูกแบนไหม เป็นผู้ดูแลไหม ขั้นพลังในเซฟเท่าไร) จำคำตอบไว้ในหน่วยความจำ ช่องของคนนั้นถูกเขียนเมื่อไรลืมของคนนั้นทันที (รอบ 276 วัดจริง: ถามดิสก์ราว 5 ครั้งต่อหนึ่งก้าว)
  leaf(path) {
    const u = path.length > 1 && path.length < 4 ? this.lc.get(path[0]) : undefined; if (!u) return this.leafQ(path);
    let m = u.get(path[1]); if (!m) { if (u.size > 5000) u.clear(); u.set(path[1], m = new Map()); }
    const r = path.length > 2 ? path[2] : ''; let v = m.get(r); if (v === undefined) { v = this.leafQ(path); if (typeof v !== 'string' || v.length < 200) { if (m.size > 40) m.clear(); m.set(r, v); } } return v;
  }
  forget(ops) { for (const op of ops) { if (!op.p.length) { for (const u of this.lc.values()) u.clear(); return; } const u = this.lc.get(op.p[0]); if (u) { if (op.p.length < 2) u.clear(); else u.delete(op.p[1]); } } }
  leafQ(path) {
    if (!path.length) return this.q.anyAll.get() ? OBJ : null;
    const k = path.join('/'), r = this.q.one.get(k);
    if (r) return rowV(r.v);
    return this.q.any.get(k + '/', k + '0') ? OBJ : null;
  }
  get(path) {
    let rows, cut;
    if (!path.length) { rows = this.q.all.all(); cut = 0; }
    else { const k = path.join('/'), r = this.q.one.get(k); if (r) return rowV(r.v); rows = this.q.range.all(k + '/', k + '0'); cut = k.length + 1; }
    if (!rows.length) return null;
    const out = mk();
    for (const r of rows) { const ks = r.k.slice(cut).split('/'); let n = out; for (let i = 0; i < ks.length - 1; i++) n = n[ks[i]] || (n[ks[i]] = mk()); n[ks[ks.length - 1]] = rowV(r.v); }
    return out;
  }
  keys(path) {
    const base = path.length ? path.join('/') + '/' : '', hi = path.length ? path.join('/') + '0' : '\u{10FFFF}\u{10FFFF}', out = [];
    let r = this.q.nextGt.get(base, hi);
    while (r) {
      const rest = r.k.slice(base.length), i = rest.indexOf('/'), seg = i < 0 ? rest : rest.slice(0, i); out.push(seg);
      r = i < 0 ? this.q.nextGt.get(r.k, hi) : this.q.nextGe.get(base + seg + '0', hi);
    }
    return out;
  }
  // อ่านลูกชั้นแรกของช่องใหญ่ทีละไม่เกิน n แถว (รอบ 327 คลังเพลงหลายหมื่นแถว อ่านทีเดียวแล้วผู้เล่นทุกคนหยุดรอ) คืน [[ชื่อ, ค่า]...] ต่อจากชื่อ from  เฉพาะลูกที่เป็นค่าเดียว
  page(path, from, n) { const base = path.join('/') + '/'; return this.q.page.all(base + from, path.join('/') + '0', n).map(r => [r.k.slice(base.length), rowV(r.v)]); }
  put(k, v) { if (v !== null && typeof v === 'object') { const pre = k === '' ? '' : k + '/'; for (const c of Object.keys(v)) this.put(pre + c, v[c]); } else this.q.put.run(k, JSON.stringify(v)); }
  apply(ops) {
    if (!ops.length) return;
    this.db.exec('BEGIN IMMEDIATE'); this.forget(ops);
    try {
      for (const op of ops) {
        if (!op.p.length) { this.q.delAll.run(); if (op.v !== null && typeof op.v === 'object') this.put('', op.v); continue; }
        const k = op.p.join('/');
        this.q.del.run(k); this.q.delRange.run(k + '/', k + '0');
        if (op.v !== null) { for (let i = 1; i < op.p.length; i++) this.q.del.run(op.p.slice(0, i).join('/')); this.put(k, op.v); }
      }
      const t = performance.now(); this.db.exec('COMMIT'); const ms = performance.now() - t; if (ms > 50 && this.onSlow) this.onSlow(ms); // ลงดิสก์นาน บอกตัวตรวจ (รอบ 271)
    } catch (e) { try { this.db.exec('ROLLBACK'); } catch (x) { } throw e; }
    if (this.onDisk) this.onDisk(ops); // ลงดิสก์แล้วเท่านั้น บอกผู้จดสำเนาเซฟว่าช่องไหนเปลี่ยน (รอบ 386 copy.js)
  }
  count() { return this.q.count.get().n; }
  backup(file) { this.db.exec("VACUUM INTO '" + String(file).replace(/'/g, "''") + "'"); }
  close() { if (this.ckW) this.ckOff(); try { this.db.close(); } catch (e) { } }
}

// อายุของช่องย่อยที่เก็บข้ามการเริ่มใหม่ (วัน) เก่ากว่านี้ไม่มีใครใช้แล้ว ลบตอนเปิดบริการ: ราชันอสูรของวัน 3 วัน ผลค้นเพลงที่ใช้ร่วมกัน 30 วัน (ค่าเดียวกับ STTL ในเกม) ช่องอื่นเช่นยอดขายของร้านไม่ลบ
const LIFE = [['bossdmg', /^wb/, 3], ['mapchat', /^ys1_/, 30]];
// ตัวแบ่งทาง: ช่องชั้นบนสุดที่อยู่ในรายการ memTops ใช้หน่วยความจำ นอกนั้นลงดิสก์ (ถ้าไม่มีดิสก์ ทุกอย่างอยู่ในหน่วยความจำ ใช้กับการทดสอบ)
class Store {
  // hotTops (รอบ 271): ช่องที่ทุกคนอ่านทั้งช่องบ่อยแต่เขียนนานๆ ครั้ง เก็บลงดิสก์ทุกครั้งเหมือนเดิม และมีสำเนาในหน่วยความจำไว้อ่าน อ่านจากดิสก์ครั้งเดียวตอนมีคนขอครั้งแรก
  constructor(o) { o = o || {}; this.m = new MemStore(); this.q = o.file ? new SqlStore(o.file) : null; this.memTops = new Set(o.memTops || []); this.hotTops = new Set(this.q ? (o.hotTops || []).filter(t => !this.memTops.has(t)) : []); this.h = new MemStore(); this.hl = new Set(); this.ver = 0; this.kp = {}; if (this.q && o.keep) this.keepOn(o.keep, (o.now || Date.now)()); }
  // keep (รอบ 276 B276-06): ช่องย่อยของช่องในหน่วยความจำที่ต้องอยู่ข้ามการเริ่มบริการใหม่ {ช่องชั้นบน: รูปชื่อช่องย่อย} เขียนลงดิสก์คู่กันในคำสั่งเดียว อ่านจากหน่วยความจำเหมือนเดิม เปิดบริการแล้วอ่านกลับจากดิสก์ก่อนรับผู้เล่น
  keepOn(keep, now) {
    const old = [];
    for (const t of Object.keys(keep)) {
      if (!this.memTops.has(t)) continue; this.kp[t] = keep[t]; const v = this.q.get([t]); if (v === null || typeof v !== 'object') continue;
      for (const k of Object.keys(v)) {
        if (!keep[t].test(k)) continue;
        const life = LIFE.find(x => x[0] === t && x[1].test(k)); if (life) { let n = 0; for (const u of Object.keys(v[k])) { const x = v[k][u]; n = Math.max(n, x && typeof x.t === 'number' ? x.t : 0); } if (n < now - life[2] * 86400000) { old.push({ p: [t, k], v: null }); continue; } }
        this.m.set([t, k], v[k]);
      }
    }
    if (old.length) this.q.apply(old);
  }
  // คำสั่งในหน่วยความจำข้อไหนต้องลงดิสก์ด้วย (เขียนทั้งช่องชั้นบนสุด เก็บเฉพาะช่องย่อยที่ต้องอยู่ต่อ)
  kept(ops) {
    const out = [];
    for (const op of ops) {
      const re = this.kp[op.p[0]]; if (!re) continue; if (op.p.length > 1) { if (re.test(op.p[1])) out.push(op); continue; }
      let v = null; if (op.v !== null && typeof op.v === 'object') for (const k of Object.keys(op.v)) if (re.test(k)) { if (v === null) v = mk(); v[k] = op.v[k]; } out.push({ p: op.p, v });
    } return out;
  }
  keptCount() { const o = {}; for (const t of Object.keys(this.kp)) o[t] = this.m.keys([t]).filter(k => this.kp[t].test(k)).reduce((n, k) => n + this.m.keys([t, k]).length, 0); return o; }
  pick(path) {
    const t = path[0]; if (!this.q || this.memTops.has(t)) return this.m; if (!this.hotTops.has(t)) return this.q;
    if (!this.hl.has(t)) { const v = this.q.get([t]); if (v !== null) this.h.set([t], v); this.hl.add(t); } return this.h;
  }
  leaf(path) { if (!path.length) return (this.m.leaf([]) !== null || (this.q && this.q.leaf([]) !== null)) ? OBJ : null; return this.pick(path).leaf(path); }
  get(path) {
    if (path.length) return this.pick(path).get(path);
    const a = this.m.get([]), b = this.q ? this.q.get([]) : null; if (a === null && b === null) return null;
    const out = mk(); if (b) for (const k of Object.keys(b)) if (!this.memTops.has(k)) out[k] = b[k]; if (a) for (const k of Object.keys(a)) if (!this.q || this.memTops.has(k)) out[k] = a[k]; return out;
  }
  page(path, from, n) { return this.pick(path).page(path, from, n); }
  keys(path) { if (path.length) return this.pick(path).keys(path); const s = new Set(this.m.keys([]).filter(k => !this.q || this.memTops.has(k))); if (this.q) for (const k of this.q.keys([])) if (!this.memTops.has(k)) s.add(k); return [...s]; }
  apply(ops) {
    if (!this.q) return this.m.apply(ops);
    const A = [], B = [];
    for (const op of ops) {
      if (op.p.length) { (this.memTops.has(op.p[0]) ? A : B).push(op); continue; }
      // เขียนทั้งราก (ใช้ตอนนำเข้าข้อมูลเท่านั้น): แยกลูกชั้นบนสุดไปแต่ละที่
      const v = op.v !== null && typeof op.v === 'object' ? op.v : mk();
      for (const k of this.keys([])) if (!(k in v)) (this.memTops.has(k) ? A : B).push({ p: [k], v: null });
      for (const k of Object.keys(v)) (this.memTops.has(k) ? A : B).push({ p: [k], v: v[k] });
    }
    for (const op of A) if (this.kp[op.p[0]]) { B.push(...this.kept(A)); break; } // ช่องย่อยที่ต้องอยู่ข้ามการเริ่มใหม่ ลงดิสก์ในคำสั่งเดียวกัน (รอบ 276)
    this.q.apply(B); this.m.apply(A); if (this.hl.size) for (const op of B) if (this.hl.has(op.p[0])) { this.h.set(op.p, op.v); this.ver++; } // ลงดิสก์สำเร็จก่อน สำเนาจึงตาม
  }
  close() { if (this.q) this.q.close(); }
}

module.exports = { MemStore, SqlStore, Store, mk, isEmpty };
