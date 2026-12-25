'use strict';
// เพื่อนและส่องกล้อง (รอบ 318 ผู้บงการสั่ง 25 ธ.ค. 2569 12:13): เป็นเพื่อนกันต้องส่งคำขอแล้วอีกฝ่ายรับ เป็นเพื่อนกันแล้วจึงส่องกล้องดูกันได้
// เซิร์ฟเวอร์ตัดสินทั้งหมด (กฎสูงสุดข้อสอง) เครื่องผู้เล่นส่งได้แค่สิ่งที่อยากทำ: ขอ รับ ไม่รับ ถอนคำขอ เลิกเป็นเพื่อน ตั้งค่า เริ่มและหยุดส่อง
// ที่เก็บ fr/{บัญชี}: f เพื่อน  i คำขอที่ได้รับ  o คำขอที่ส่งไป  n คนที่เพิ่งไม่รับ  b คนที่กันไว้ (แต่ละช่องคือ บัญชีของอีกฝ่าย = เวลา)  s/c ให้เพื่อนส่องได้  s/q รับคำขอ (0 = ปิด ไม่มีช่อง = เปิด)
// ช่อง fr ไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นจึงอ่านและเขียนตรงๆ ไม่ได้ มีทางเดียวคือคำสั่ง fr กับ cam ในไฟล์นี้  สองฝั่งเขียนพร้อมกันครั้งเดียวเสมอ ไม่มีทางเป็นเพื่อนข้างเดียว
// ส่องกล้อง: จำในหน่วยความจำอย่างเดียว ผูกกับสายที่สั่ง สายหลุด เลิกเป็นเพื่อน ปิดไม่ให้ส่อง เข้าที่ส่วนตัว หรือออกจากเกม = จบทันทีทั้งสองฝั่ง เพื่อนย้ายที่เมื่อไรบอกช่องใหม่ให้คนที่ส่องอยู่
const UID = /^[A-Za-z0-9_-]{6,40}$/, DAY = 86400000, PRIV = /^(ps_in$|bd_sh|bd_h[mr])/; // PRIV สำนักส่วนตัว เรือ และบ้าน ที่คนนอกมองไม่เห็นอยู่แล้ว (ตัวกรอง privF ของเกม)
const MAX = { f: 50, p: 30, b: 100, w: 10 }, HOLD = DAY, OLD = 30 * DAY; // f เพื่อน p คำขอค้างแต่ละทาง b คนที่กันไว้ w คนส่องคนเดียวพร้อมกัน / HOLD ถูกปฏิเสธแล้วขอซ้ำได้เมื่อไร / OLD คำขอที่ไม่มีใครตอบหมดอายุ
const LIM = { fr: [2, 30], ask: [10 / 60, 10], pair: [1 / 600, 2], cam: [15 / 60, 8] }; // [ต่อวินาที, สะสมได้] pair = ขอแล้วถอนกับคนเดิมซ้ำๆ เพื่อกวน
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0), fin = v => typeof v === 'number' && Number.isFinite(v);

class Friends {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ every: 1000, goneMs: 8000, log: () => { } }, o); this.now = () => srv.o.now();
    this.cam = new Map(); this.tg = new Map(); this.tk = new Map(); this.cnt = { ask: 0, yes: 0, no: 0, cut: 0, cam: 0, end: 0, slow: 0 }; this.err = 0; this.lastE = ''; this.at = Date.now(); this.sweepT = Date.now();
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ระบบเพื่อนผิดพลาด', this.lastE); }
  leaf(...p) { return this.srv.store.leaf(p); }
  // ข้อมูลของหนึ่งคน อ่านทั้งก้อนครั้งเดียว ช่องที่ผิดรูปทิ้ง คำขอที่เก่าเกินอายุไม่นับ
  row(u) {
    const v = this.srv.store.get(['fr', u]), t = this.now(), o = { f: {}, i: {}, o: {}, n: {}, b: {}, c: 1, q: 1 }; if (!v || typeof v !== 'object') return o;
    for (const k of ['f', 'i', 'o', 'n', 'b']) if (v[k] && typeof v[k] === 'object') for (const x of Object.keys(v[k])) { const a = v[k][x]; if (UID.test(x) && x !== u && fin(a) && !((k === 'i' || k === 'o') && t - a > OLD) && !(k === 'n' && t - a > HOLD)) o[k][x] = a; }
    if (v.s && v.s.c === 0) o.c = 0; if (v.s && v.s.q === 0) o.q = 0; return o;
  }
  size(x) { return Object.keys(x).length; }
  name(u) { for (const p of [['online', u, 'n'], ['pcard', u, 'n']]) { const v = this.leaf(...p); if (typeof v === 'string' && v.trim()) return v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'ผู้เล่น'; } return 'ผู้เล่น'; }
  conns(u) { const L = []; for (const c of this.srv.S.conns) if (c.auth && c.auth.uid === u && !c.cut && !c.bot) L.push(c); return L; }
  on(u) { return this.leaf('online', u, 't') !== null && this.conns(u).length > 0; }
  push(u, m, not) { const s = JSON.stringify(m); let n = 0; for (const c of this.conns(u)) if (c.fr && c !== not) { c.push(s, true); n++; } return n; }
  put(ops) { this.srv.engine.write(null, ops, { admin: true }); }
  take(k, u) { const L = LIM[k], id = k + '|' + u, now = Date.now(); let q = this.tk.get(id); if (!q) this.tk.set(id, q = { n: L[1], t: now }); q.n = Math.min(L[1], q.n + Math.max(0, now - q.t) * L[0] / 1000); q.t = now; if (q.n < 1) { this.cnt.slow++; return false; } q.n--; return true; }

  // ---------- เพื่อน ----------
  who(u, L) { return Object.keys(L).map(x => { const s = this.leaf('pcard', x, 't'), lv = this.leaf('online', x, 'lv'); return [x, this.name(x), L[x], num(s), this.on(x) ? 1 : 0, fin(lv) ? lv : -1]; }); }
  list(u) { const r = this.row(u), w = this.tg.get(u); return { ok: 1, f: this.who(u, r.f), i: this.who(u, r.i), o: this.who(u, r.o), b: Object.keys(r.b).map(x => [x, this.name(x)]), c: r.c, q: r.q, w: w ? [...w.w].map(x => [x, this.name(x)]) : [], max: MAX.f }; }
  link(u, to) { const t = this.now(), ops = []; for (const [a, b] of [[u, to], [to, u]]) { ops.push({ p: ['fr', a, 'f', b], v: t }); for (const k of ['i', 'o', 'n', 'b']) ops.push({ p: ['fr', a, k, b], v: null }); } this.put(ops); this.cnt.yes++; }
  ask(u, to, c) {
    if (this.leaf('ban', to) !== null) return { w: 'ban' }; if (this.leaf('saves', to, 'st') === null) return { w: 'who' };
    const a = this.row(u), b = this.row(to); if (a.f[to]) return { w: 'is' }; if (a.i[to]) return this.yes(u, to, c); // เขาขอไว้ก่อนแล้ว ต่างคนต่างอยากเป็นเพื่อน
    if (a.o[to]) return { w: 'dup' }; if (this.size(a.f) >= MAX.f) return { w: 'full' }; if (this.size(b.f) >= MAX.f) return { w: 'full2' };
    if (!b.q || b.b[u]) return { w: 'shut' }; if (b.n[u]) return { w: 'wait' }; if (this.size(a.o) >= MAX.p) return { w: 'many' }; if (this.size(b.i) >= MAX.p) return { w: 'many2' };
    if (!this.take('ask', u)) return { w: 'slow' }; if (!this.take('pair', u + '|' + to)) return { w: 'slow2' }; const t = this.now(); this.put([{ p: ['fr', u, 'o', to], v: t }, { p: ['fr', to, 'i', u], v: t }, { p: ['fr', u, 'b', to], v: null }]); this.cnt.ask++;
    this.push(to, { x: 'fr', k: 'ask', u, n: this.name(u) }); this.push(u, { x: 'fr', k: 'chg' }, c); return { ok: 1, r: 'sent' };
  }
  yes(u, to, c) {
    const a = this.row(u), b = this.row(to); if (a.f[to]) return { w: 'is' }; if (!a.i[to]) return { w: 'no' }; if (this.leaf('ban', to) !== null) return { w: 'ban' }; if (this.size(a.f) >= MAX.f) return { w: 'full' }; if (this.size(b.f) >= MAX.f) return { w: 'full2' };
    this.link(u, to); this.push(to, { x: 'fr', k: 'yes', u, n: this.name(u) }); this.push(u, { x: 'fr', k: 'chg' }, c); return { ok: 1, r: 'yes' };
  }
  no(u, to, blk, c) {
    const a = this.row(u); if (!a.i[to]) return { w: 'no' }; if (blk && !a.b[to] && this.size(a.b) >= MAX.b) return { w: 'bfull' }; const t = this.now(), ops = [{ p: ['fr', u, 'i', to], v: null }, { p: ['fr', to, 'o', u], v: null }, { p: ['fr', u, 'n', to], v: t }]; if (blk) ops.push({ p: ['fr', u, 'b', to], v: t });
    this.put(ops); this.cnt.no++; this.push(to, { x: 'fr', k: 'no', u, n: this.name(u) }); this.push(u, { x: 'fr', k: 'chg' }, c); return { ok: 1 };
  }
  undo(u, to, c) { if (!this.row(u).o[to]) return { w: 'no' }; this.put([{ p: ['fr', u, 'o', to], v: null }, { p: ['fr', to, 'i', u], v: null }]); this.push(to, { x: 'fr', k: 'chg' }); this.push(u, { x: 'fr', k: 'chg' }, c); return { ok: 1 }; }
  cut(u, to, c) {
    if (!this.row(u).f[to]) return { w: 'no' }; this.put([{ p: ['fr', u, 'f', to], v: null }, { p: ['fr', to, 'f', u], v: null }]); this.cnt.cut++; for (const [a, b] of [[u, to], [to, u]]) { const w = this.cam.get(a); if (w && w.to === b) this.end(a, 'cut'); }
    this.push(to, { x: 'fr', k: 'chg' }); this.push(u, { x: 'fr', k: 'chg' }, c); return { ok: 1 };
  }
  free(u, to, c) { if (!this.row(u).b[to]) return { w: 'no' }; this.put([{ p: ['fr', u, 'b', to], v: null }, { p: ['fr', u, 'n', to], v: null }]); this.push(u, { x: 'fr', k: 'chg' }, c); return { ok: 1 }; }
  set(u, m, c) {
    const ops = []; for (const k of ['c', 'q']) if (m[k] === 0 || m[k] === 1) ops.push({ p: ['fr', u, 's', k], v: m[k] ? null : 0 }); if (!ops.length) return { w: 'bad' }; this.put(ops);
    if (m.c === 0) { const t = this.tg.get(u); if (t) for (const w of [...t.w]) this.end(w, 'perm'); } this.push(u, { x: 'fr', k: 'chg' }, c); const r = this.row(u); return { ok: 1, c: r.c, q: r.q };
  }

  // ---------- ส่องกล้อง ----------
  // เพื่อนอยู่ไหนตอนนี้ จากช่องตำแหน่งที่เกมส่งทุกก้าวอยู่แล้ว ใช้ที่ผู้ตัดสินการต่อสู้จำไว้ก่อน ไม่ตรงกับที่เก็บจริงจึงไล่หา
  pos(u) {
    const at = c => { const v = this.srv.store.get(['presence', c, u]); return v && fin(v.x) && fin(v.y) ? { c, x: v.x, y: v.y, z: typeof v.z === 'string' ? v.z : '' } : null; }, F = this.srv.S.fight, a = F && F.pos ? F.pos.get(u) : null; if (a) { const p = at(a.c); if (p) return p; }
    let best = null, bt = -1; for (const c of this.srv.store.keys(['presence'])) { const t = this.leaf('presence', c, u, 't'); if (fin(t) && t > bt) { const p = at(c); if (p) { best = p; bt = t; } } } return best;
  }
  // ส่องหรือดูที่อยู่ได้ไหม ข้อห้ามเดียวกันทั้งสองอย่าง
  can(u, to) { const a = this.row(u); if (!a.f[to]) return { w: 'fr' }; if (!this.row(to).c) return { w: 'perm' }; if (!this.on(to)) return { w: 'gone' }; const p = this.pos(to); if (!p) return { w: 'gone' }; if (PRIV.test(p.z)) return { w: 'priv' }; return { p }; }
  camOn(u, to, c) {
    if (!this.take('cam', u)) return { w: 'slow' }; const q = this.can(u, to); if (q.w) return q; let t = this.tg.get(to); if (t && !t.w.has(u) && t.w.size >= MAX.w) return { w: 'busy' };
    this.end(u, '', true); t = this.tg.get(to); if (!t) this.tg.set(to, t = { c: q.p.c, z: q.p.z, w: new Set(), g: 0 }); t.c = q.p.c; t.z = q.p.z; t.g = 0; t.w.add(u); this.cam.set(u, { to, c, t: Date.now() }); this.cnt.cam++;
    this.push(to, { x: 'cam', k: 'on', u, n: this.name(u) }); return Object.assign({ ok: 1, n: this.name(to) }, q.p);
  }
  // จบการส่อง why ว่าง = คนส่องหยุดเอง  quiet = ไม่ต้องบอกคนส่อง (เขาสั่งเองหรือสายหลุดไปแล้ว)
  end(u, why, quiet) {
    const w = this.cam.get(u); if (!w) return false; this.cam.delete(u); this.cnt.end++; const t = this.tg.get(w.to); if (t) { t.w.delete(u); if (!t.w.size) this.tg.delete(w.to); }
    if (!quiet && w.c.auth && w.c.auth.uid === u) w.c.push(JSON.stringify({ x: 'cam', k: 'end', w: why || 'off', u: w.to }), true); this.push(w.to, { x: 'cam', k: 'off', u, n: this.name(u) }); return true;
  }
  // เรียกหลังการเขียนทุกครั้ง ดูเฉพาะแถวตำแหน่งของคนที่ถูกส่องอยู่
  seen(ops) {
    for (const op of ops) {
      const p = op.p; if (p[0] !== 'presence' || p.length < 3) continue; const t = this.tg.get(p[2]); if (!t) continue; let z = t.z, c = t.c, x, y;
      if (p.length === 3) { const v = op.v; if (v === null || typeof v !== 'object') { if (p[1] === t.c) t.g = Date.now(); continue; } c = p[1]; x = v.x; y = v.y; z = typeof v.z === 'string' ? v.z : ''; t.g = 0; } else if (p[1] === t.c && p[3] === 'z') z = typeof op.v === 'string' ? op.v : ''; else continue;
      if (z !== t.z) { t.z = z; if (PRIV.test(z)) { for (const w of [...t.w]) this.end(w, 'priv'); continue; } } if (c !== t.c) { t.c = c; const s = JSON.stringify({ x: 'cam', k: 'at', u: p[2], c, X: num(x), Y: num(y) }); for (const w of t.w) { const q = this.cam.get(w); if (q) q.c.push(s, true); } }
    }
  }
  tick() {
    this.at = Date.now(); for (const [u, w] of [...this.cam]) { const c = w.c; if (!this.srv.S.conns.has(c) || c.cut || !c.auth || c.auth.uid !== u) this.end(u, '', true); }
    for (const [u, t] of [...this.tg]) { const n = this.conns(u).length; if (n && !t.g) { t.d = 0; continue; } if (!t.d) t.d = this.at; if (this.at - t.d < this.o.goneMs) continue; if (n && this.pos(u)) { t.g = 0; t.d = 0; continue; } for (const w of [...t.w]) this.end(w, 'gone'); } // เน็ตสะดุดหรือเพิ่งย้ายช่องยังไม่นับว่าออกจากเกม
    if (this.at - this.sweepT > 600000) { this.sweepT = this.at; for (const [k, q] of this.tk) if (this.at - q.t > 600000) this.tk.delete(k); }
  }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }

  // คำสั่งเดียวจากเครื่องผู้เล่น คืนผลเสมอ {ok:1,...} หรือ {w:เหตุ}
  op(c, m) {
    const u = c.auth && c.auth.uid; if (!u || !UID.test(u)) return { w: 'auth' }; c.fr = 1; if (!this.take('fr', u)) return { w: 'slow' }; const a = m.a, to = m.u; if (m.o === 'fr' && a === 'list') return this.list(u);
    if (m.o === 'fr' && a === 'set') return this.set(u, m, c); if (m.o === 'cam' && a === 'off') return { ok: 1, was: this.end(u, '', true) ? 1 : 0 }; if (typeof to !== 'string' || !UID.test(to)) return { w: 'who' }; if (to === u) return { w: 'self' }; if (this.leaf('ban', u) !== null) return { w: 'ban' };
    if (m.o === 'cam') return a === 'on' ? this.camOn(u, to, c) : a === 'where' ? (q => (q.w ? q : Object.assign({ ok: 1, n: this.name(to) }, q.p)))(this.can(u, to)) : { w: 'bad' };
    return a === 'ask' ? this.ask(u, to, c) : a === 'yes' ? this.yes(u, to, c) : a === 'no' ? this.no(u, to, m.b === 1, c) : a === 'undo' ? this.undo(u, to, c) : a === 'cut' ? this.cut(u, to, c) : a === 'free' ? this.free(u, to, c) : { w: 'bad' };
  }
  // หน้าสถานะเปิดได้ทุกคน มีแต่จำนวน ไม่มีชื่อหรือบัญชี
  status() { return Object.assign({ on: this.iv ? 1 : 0, now: this.cam.size, err: this.err }, this.cnt); }
  torn() { let n = 0; for (const [u, w] of this.cam) { const t = this.tg.get(w.to); if (!t || !t.w.has(u)) n++; } for (const [u, t] of this.tg) { if (!t.w.size) n++; for (const w of t.w) { const q = this.cam.get(w); if (!q || q.to !== u) n++; } } return n; }
  mend() { for (const [u, w] of [...this.cam]) { const t = this.tg.get(w.to); if (!t || !t.w.has(u)) this.cam.delete(u); } for (const [u, t] of [...this.tg]) { for (const w of [...t.w]) { const q = this.cam.get(w); if (!q || q.to !== u) t.w.delete(w); } if (!t.w.size) this.tg.delete(u); } }
  guards(G) {
    G.reg({ id: 'fr_tick', sys: 'เพื่อน', n: 'ตัวเฝ้าการส่องกล้องยังเดินอยู่', chk: () => (Date.now() - this.at > this.o.every * 5 + 5000 ? 'ตัวเฝ้าการส่องกล้องหยุดเดิน' : ''), fix: () => this.arm() });
    let e0 = this.err; G.reg({ id: 'fr_mem', sys: 'เพื่อน', n: 'รายการส่องกล้องสองฝั่งตรงกัน และไม่ผิดพลาดซ้ำ', chk: () => { const n = this.torn(); if (n) return 'รายการส่องกล้องไม่ตรงกัน ' + n; if (this.tk.size > 50000) return 'ที่จำไว้โตเกิน'; return this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.mend(); if (this.tk.size > 50000) this.tk.clear(); } });
  }
}
function start(srv, o) {
  const F = new Friends(srv, o), E = srv.engine, w0 = E.onWrite; E.onWrite = (ops, auth) => { if (F.tg.size) try { F.seen(ops); } catch (e) { F.oops(e); } if (w0) w0(ops, auth); }; srv.S.friends = F; F.arm(); return F;
}
module.exports = { Friends, start, MAX, HOLD, OLD, PRIV };
