'use strict';
// หอทดสอบของโลกผู้ฝึกตน (รอบ 404 ผู้บงการสั่ง 2 ม.ค. 2570 16:00 ขึ้นไปเรื่อยๆ ไม่มีสุด ตายแล้วเกิดที่หมู่บ้านไม่เสียอะไร จัดอันดับและประกาศมีเสียง  16:01 มีรางวัลทุกชั้น วันละครั้งเดียว)
// เซิร์ฟเวอร์เป็นคนนับว่าวันนี้ขึ้นไปแล้วหรือยัง ผ่านถึงชั้นไหน ใครอันดับเท่าไร และรางวัลชั้นไหนเบิกได้  เครื่องผู้เล่นส่งแค่ ขอขึ้น (go) ผ่านชั้นนี้แล้ว (up) กลับมาต่อ (back) จบ (fin)  เข้าทางโต๊ะกลาง city.js ชื่อระบบ tower
// ที่เก็บ tower/p/{บัญชี} = ข้อความ JSON  n ชื่อ  b ชั้นสูงสุดที่เคยผ่าน bt เมื่อไร  d วันที่ขึ้นล่าสุด (เลขวันไทย) s ชั้นที่เริ่ม f ผ่านถึง st 1 กำลังขึ้น 2 จบแล้ว t0 เริ่ม tf ผ่านชั้นล่าสุด r กลับมาต่อแล้วกี่ครั้ง  yd ys yf ของวันก่อนหน้า (เซฟที่มาถึงข้ามวันยังเบิกได้)
//   tower/c ค่าที่เจ้าของเกมตั้ง {on, g}   ไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นจึงอ่านเขียนตรงๆ ไม่ได้
// ผ่านชั้นเร็วกว่าที่ขั้นพลังของบัญชีทำได้ = ไม่รับ (least)  ข้ามชั้นหรือส่งซ้ำ = ไม่รับ  รางวัลในสมุดเงิน ของ และแต้มที่ไม่ตรงกับที่ผ่านจริง = src (gave ถูกเรียกจาก limit ใน money.js)
// เน็ตหลุดหรือเกมโหลดใหม่กลางทาง กลับมาต่อชั้นเดิมได้ภายใน WAIT และไม่เกิน BACK ครั้งต่อวัน เกินนั้นนับเท่าที่ผ่าน  ผู้ดูแลเกมขึ้นได้แต่ไม่อยู่ในอันดับ
const { TWT404, tw404Core } = require('../rules/tower-lib'), { UID } = require('./city');
const DAY = 86400000, TZ = 25200000, WAIT = 600000, BACK = 3, LONG = 6 * 3600000, LV = 4, TOP = 20, SLACK = 3, LEAST = 1.5, fin = v => typeof v === 'number' && Number.isFinite(v), OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
class Tower {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ every: 5000, log: () => { },  }, o || {}); this.city = this.o.city; this.err = 0; this.lastE = ''; this.at = Date.now(); this.cnt = { go: 0, up: 0, fin: 0, back: 0, fast: 0, seq: 0, src: 0, ann: 0, gone: 0 };
    const N = require('../rules/realm-tables.json').N, F = require('../rules/fight-tables.json'); this.K = tw404Core(N, TWT404); this.F = F; this.P = require('./power').load(); this.load();
  }
  now() { return this.srv.o.now(); } day(t) { return Math.floor(((t === undefined ? this.now() : t) + TZ) / DAY); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('หอทดสอบผิดพลาด', this.lastE); }
  put(L) { this.srv.engine.write(null, L.map(a => ({ p: ['tower', ...a[0]], v: a[1] })), { admin: true }); }
  okRow(r) { return OBJ(r) && int(r.b, 0, 99999) && int(r.d, 0, 1e6) && int(r.s, 0, 99999) && int(r.f, 0, 99999) && [0, 1, 2].includes(r.st) && [r.bt, r.t0, r.tf, r.r, r.yd, r.ys, r.yf].every(fin) && (r.st === 0 || r.f >= r.s - 1); }
  // แถวเสียบางช่อง (B404-03): สถิติสูงสุดกับวันที่ขึ้นแล้วยังอ่านได้ต้องไม่หาย รอบที่ค้างอยู่ปิด ช่องที่เสียกลับเป็นค่าตั้งต้น ไม่เปิดให้ขึ้นซ้ำในวันเดียวกัน
  mendRow(r) { const o = this.blank(); if (!OBJ(r)) return o; if (typeof r.n === 'string') o.n = r.n.slice(0, 20); if (int(r.b, 0, 99999)) o.b = r.b; if (fin(r.bt)) o.bt = r.bt; if (int(r.d, 0, 1e6) && int(r.s, 1, 99999) && int(r.f, r.s - 1, 99999)) Object.assign(o, { d: r.d, s: r.s, f: r.f, st: 2 }); else if (int(r.d, 0, 1e6)) Object.assign(o, { d: r.d, s: 1, f: 0, st: 2 }); if (fin(r.t0) && fin(r.tf)) { o.t0 = r.t0; o.tf = r.tf; } return o; }
  blank() { return { n: '', b: 0, bt: 0, d: 0, s: 0, f: 0, st: 0, t0: 0, tf: 0, r: 0, yd: 0, ys: 0, yf: 0 }; }
  load() {
    this.D = new Map(); this.R = new Map(); this.bad = 0; const g = this.srv.store.get(['tower', 'p']), c = this.srv.store.get(['tower', 'c']); this.c = { on: OBJ(c) && c.on === 0 ? 0 : 1, g: OBJ(c) && int(c.g, 2, 20) ? c.g : 6 };
    if (OBJ(g)) for (const u of Object.keys(g)) { let r = null; try { r = JSON.parse(g[u]); } catch (e) { } if (!UID.test(u)) { this.bad++; continue; } if (!this.okRow(r)) { this.bad++; r = this.mendRow(r); } this.D.set(u, r = Object.assign(this.blank(), r)); if (r.st === 1) this.R.set(u, this.now()); } // เริ่มบริการใหม่ คนที่กำลังขึ้นได้เวลากลับมาเต็ม WAIT
  }
  row(u) { let r = this.D.get(u); if (!r) this.D.set(u, r = this.blank()); return r; }
  save(u) { const r = this.D.get(u), n = this.city.name(u); if (n && n !== 'ผู้เล่น') r.n = n; this.put([[['p', u], JSON.stringify(r)]]); }
  own(u) { return this.city.isOwner(u); }
  gm(u) { if (this.own(u)) return true; try { return this.srv.store.leaf(['admins', u]) !== null; } catch (e) { return false; } }
  hid(u) { return this.srv.store.leaf(['ban', u]) !== null; } // B404-15 เจ้าของเกมและผู้ดูแลติดอันดับและมีประกาศเหมือนผู้เล่นทุกคน (ผู้บงการแจ้ง 2 ม.ค. 2570 20:59) ตัดออกเฉพาะบัญชีที่ถูกระงับ
  // ขั้นพลังที่เซิร์ฟเวอร์รู้เอง จากสมุดขั้นพลัง กับช่องออนไลน์ที่กฎเทียบกับเซฟแล้ว ใช้ค่าที่สูงกว่า (สมุดลงช้ากว่าเซฟหนึ่งถึงสองครั้ง คนเพิ่งเลื่อนขั้นต้องเข้าได้เลย)  ไม่รู้ทั้งสองทาง = NaN
  step(u) { const M = this.srv.S.mobpow; let s = NaN; try { if (M) s = M.raw(u); } catch (e) { this.oops(e); } const l = this.srv.store.leaf(['online', u, 'lv']); return fin(l) && l >= 0 ? (fin(s) ? Math.max(s, l) : l) : s; }
  // วินาทีที่เร็วที่สุดที่บัญชีขั้นนี้ผ่านชั้น f ได้ เพดานความเสียหายต่อครั้งกับจำนวนครั้งต่อวินาทีของขั้น เผื่อ SLACK เท่า ไม่รู้ขั้น = คิดเป็นขั้นสูงสุด
  least(u, f) { const C = this.F.cap, s = this.step(u), i = fin(s) ? Math.max(0, Math.min(C.length - 1, Math.floor(s))) : C.length - 1, gap = Math.floor(this.K.st(f) / 10) - Math.floor(i / 10), d = C[i][0] * this.F.lim.p[0] * this.P.thr(this.K.def(f), i) * SLACK * (gap > 0 ? Math.pow(.01, gap) : 1); return Math.max(LEAST, this.K.hpAll(f, this.c.g) / d); }
  // ---------- อันดับ ----------
  sort(k) { const t = this.day(), L = []; for (const [u, r] of this.D) { if (k === 'd' ? !(r.d === t && r.f > 0 && r.f >= r.s) : !(r.b > 0)) continue; if (this.hid(u)) continue; L.push(k === 'd' ? [u, r.n, r.f, r.tf - r.t0] : [u, r.n, r.b, r.bt]); } return L.sort((a, b) => b[2] - a[2] || a[3] - b[3]); }
  rank(u, k) { return this.sort(k).findIndex(a => a[0] === u) + 1; }
  top(u, k) { const L = this.sort(k); return { ok: 1, k, n: L.length, me: L.findIndex(a => a[0] === u) + 1, L: L.slice(0, TOP).map(a => [a[1] || 'ผู้ฝึกตน', a[2], a[3], a[0] === u ? 1 : 0]) }; }
  // ---------- หนึ่งรอบ ----------
  view(u) { const r = this.row(u), t = this.day(), td = r.d === t; return { ok: 1, on: this.c.on, g: this.c.g, d: t, b: r.b, td: td ? 1 : 0, s: r.s, f: r.f, st: r.st, rd: r.d, left: r.st === 1 ? Math.max(0, BACK - r.r) : 0, sk: this.K.skip(r.b), rk: r.b > 0 ? this.rank(u, 'a') : 0, own: this.own(u) ? 1 : 0, lv: LV }; }
  go(u, m) {
    const r = this.row(u), t = this.now(), d = this.day(t), s = this.step(u); if (!this.c.on) return { w: 'shut' }; if (r.st === 1) return { w: 'run', f: r.f }; if (r.d === d) return { w: 'done', f: r.f, b: r.b }; if (fin(s) && s < LV) return { w: 'lv' };
    const a = m.k === 'sk' ? this.K.skip(r.b) : 1; if (r.d) { r.yd = r.d; r.ys = r.s; r.yf = r.f; } Object.assign(r, { d, s: a, f: a - 1, st: 1, t0: t, tf: t, r: 0 }); this.R.set(u, t); this.cnt.go++; this.save(u); return { ok: 1, s: a, f: a - 1, d, g: this.c.g };
  }
  up(u, m) {
    const r = this.row(u), t = this.now(); if (r.st !== 1) return { w: 'no', f: r.f }; if (m.f === r.f && r.f >= r.s) return { ok: 1, f: r.f, b: r.b, nb: 0, again: 1 }; if (m.f !== r.f + 1) { this.cnt.seq++; return { w: 'seq', f: r.f }; }
    const w = this.least(u, m.f) - (t - r.tf) / 1000; if (w > 0) { this.cnt.fast++; return { w: 'fast', s: Math.ceil(w) }; }
    const nb = m.f > r.b ? 1 : 0; r.f = m.f; r.tf = t; if (nb) { r.b = m.f; r.bt = t; } this.R.set(u, t); this.cnt.up++; this.save(u); if (m.f % 10 === 0 && !this.hid(u)) this.all({ e: 'ann', n: r.n || 'ผู้ฝึกตน', f: m.f, dr: r.d === this.day() ? this.rank(u, 'd') : 0, rk: this.rank(u, 'a'), rec: nb, me: u }); /* ประกาศทุกคนเฉพาะตอนผ่านชั้นลงท้าย 0 ไม่ประกาศตอนจบรอบ (ผู้บงการสั่ง 2 ม.ค. 2570 21:14) */ return { ok: 1, f: r.f, b: r.b, nb };
  }
  back(u) { const r = this.row(u); if (r.st !== 1) return { w: 'no', f: r.f }; if (r.r >= BACK) return Object.assign(this.end(u, 'gone'), { w: 'many' }); r.r++; this.R.set(u, this.now()); this.cnt.back++; this.save(u); return { ok: 1, s: r.s, f: r.f, d: r.d, g: this.c.g, left: BACK - r.r }; }
  // จบรอบของวัน ทุกทางผ่านที่นี่ที่เดียว บอกชั้นและอันดับเฉพาะเจ้าตัว
  end(u, why) {
    const r = this.row(u); if (r.st !== 1) return { ok: 1, f: r.f, b: r.b, rk: 0, dr: 0, was: 1 }; r.st = 2; this.R.delete(u); this.cnt.fin++; if (why === 'gone') this.cnt.gone++; this.save(u); const any = r.f >= r.s, h = this.hid(u), dr = any && !h && r.d === this.day() ? this.rank(u, 'd') : 0, rk = r.b > 0 && !h ? this.rank(u, 'a') : 0, rec = any && r.b === r.f && r.bt === r.tf ? 1 : 0;
    if (why === 'gone') this.city.push(u, { s: 'tower', e: 'end', f: r.f, b: r.b, dr, rk }); return { ok: 1, f: r.f, b: r.b, rk, dr, rec, any: any ? 1 : 0 };
  }
  all(m) { const s = JSON.stringify(Object.assign({ x: 'mw', s: 'tower' }, m, { me: undefined })), o = m.me ? JSON.stringify(Object.assign({ x: 'mw', s: 'tower' }, m, { me: 1 })) : s; this.cnt.ann++; for (const c of this.srv.S.conns) if (c.mw && !c.cut && !c.bot && c.auth) try { c.push(m.me && c.auth.uid === m.me ? o : s, true); } catch (e) { this.oops(e); } }
  // ---------- รางวัลเบิกได้จริงไหม (สมุดเงิน ของ และแต้มถาม) a ชั้น  คืนข้อความว่าง = ถูก ----------
  gave(u, kind, p) {
    const r = this.D.get(u), no = () => { this.cnt.src++; return 'src'; }; if (!r) return no(); if (kind === 2) return r.b >= +p[0] && +p[0] % 10 === 0 ? '' : no();
    const d = Math.floor(+p[1]), R = d === r.d ? [r.s, r.f] : d === r.yd ? [r.ys, r.yf] : null; if (!R) return no(); const f = Math.floor(+p[0]); return kind === 3 ? (R[0] === f + 1 && R[0] > 1 ? '' : no()) : f >= R[0] && f <= R[1] ? '' : no();
  }
  // ---------- เจ้าของเกม ----------
  boss(u, m) {
    if (!this.own(u)) return { w: 'bad' }; if (m.k === 'on' && (m.v === 0 || m.v === 1)) { this.c.on = m.v; this.put([[['c'], this.c]]); return { ok: 1, on: m.v }; } if (m.k === 'g' && int(m.v, 2, 20)) { this.c.g = m.v; this.put([[['c'], this.c]]); return { ok: 1, g: m.v }; }
    if (m.k === 'who') { const q = typeof m.v === 'string' ? m.v.trim() : ''; return { ok: 1, L: [...this.D].filter(a => a[1].d === this.day() && a[1].st === 2 && (!q || a[1].n.includes(q))).slice(0, 30).map(a => [a[0], a[1].n, a[1].f]) }; }
    if (m.k === 'again' && typeof m.v === 'string' && UID.test(m.v)) { const r = this.D.get(m.v); if (!r || r.st !== 2 || r.d !== this.day()) return { w: 'no' }; const t = this.now(); r.t0 = t - Math.max(0, r.tf - r.t0); r.tf = t; r.st = 1; r.r = 0; this.R.set(m.v, t); /* B404-01 เวลาผ่านชั้นล่าสุดต้องเริ่มนับใหม่ ไม่อย่างนั้นคนที่จบไปเกิน LONG ถูกปิดรอบทันทีที่ได้สิทธิ์คืน เวลาที่ใช้ไปแล้วคงเดิมเพื่อใช้ตัดสินอันดับ */ this.save(m.v); this.city.push(m.v, { s: 'tower', e: 'again', f: r.f }); return { ok: 1, n: r.n, f: r.f }; } // ให้ขึ้นต่อจากชั้นที่ไปถึง ไม่ใช่เริ่มรอบใหม่ รางวัลจึงไม่ซ้ำ
    return { w: 'bad' };
  }
  op(c, m, u) { const a = m.a; if (a === 'hi') return this.view(u); if (a === 'top') return this.top(u, m.k === 'd' ? 'd' : 'a'); if (this.srv.store.leaf(['ban', u]) !== null) return { w: 'ban' }; return a === 'go' ? this.go(u, m) : a === 'up' ? (int(m.f, 1, 99999) ? this.up(u, m) : { w: 'bad' }) : a === 'back' ? this.back(u) : a === 'fin' ? this.end(u, 'fin') : a === 'own' ? this.boss(u, m) : { w: 'bad' }; }
  tick() { this.at = Date.now(); const t = this.now(); for (const [u, l] of [...this.R]) { const r = this.D.get(u); if (!r || r.st !== 1) { this.R.delete(u); continue; } if (this.srv.S.conns && this.city.conns(u).length) this.R.set(u, t); else if (t - l > WAIT) { this.end(u, 'gone'); continue; } if (t - r.tf > LONG) this.end(u, 'gone'); } }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); if (this.iv.unref) this.iv.unref(); }
  stop() { clearInterval(this.iv); this.iv = 0; }
  status() { return Object.assign({ on: this.c.on, g: this.c.g, n: this.D.size, now: this.R.size, bad: this.bad, err: this.err }, this.cnt); } // ไม่มีชื่อหรือบัญชี
  warn() { return this.err > 20 ? ['หอทดสอบผิดพลาด ' + this.err + ' ครั้ง'] : []; }
  sick() { for (const [u, r] of this.D) { if (!this.okRow(r)) return 'แถวของผู้เล่นเสีย'; if (r.st === 1 && !this.R.has(u)) return 'มีคนกำลังขึ้นหอแต่ไม่มีใครเฝ้า'; } return ''; }
  guards(G) {
    G.reg({ id: 'tower_tick', sys: 'หอทดสอบ', n: 'ตัวเฝ้าคนที่หลุดกลางหอยังเดินอยู่', chk: () => (Date.now() - this.at > this.o.every * 5 + 5000 ? 'ตัวเฝ้าหยุดเดิน' : ''), fix: () => this.arm() });
    let e0 = this.err; G.reg({ id: 'tower_row', sys: 'หอทดสอบ', n: 'สถิติและรอบของวันนี้ถูกรูป และไม่ผิดพลาดซ้ำ', chk: () => { const m = this.sick(); return m || (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''); }, fix: () => { e0 = this.err; this.load(); } });
  }
}
function start(srv, o) { const T = new Tower(srv, o); srv.S.tower = T; T.arm(); return T; }
module.exports = { Tower, start, WAIT, BACK, LV, LEAST };
