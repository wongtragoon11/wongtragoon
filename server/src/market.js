'use strict';
// ตลาดประมูลของผู้เล่น (รอบ 407 ผู้บงการสั่ง 2 ม.ค. 2570 21:16 "เซิร์ฟเวอร์เป็นคนตัดสิน ลงไปในแกนกลาง") คำสั่งจากเกมมาทางโต๊ะกลาง city.js ชื่อระบบ market เครื่องผู้เล่นส่งแค่สิ่งที่อยากทำ
// ของที่ลงขายอยู่กับเซิร์ฟเวอร์ตั้งแต่นาทีที่ลง ผู้ขายใช้หรือขายซ้ำไม่ได้  ราคาที่ให้ไว้จ่ายเข้ามาเต็มจำนวนก่อนจึงนับ ผู้ชนะจึงมีเงินจริงเสมอ  ถูกแซงเมื่อไรได้คืนเต็มทันที
// ทางของ ของสามพวก
//   ของในกระเป๋า: เกมหักของด้วยเหตุ mkp,เลขรายการ,รหัส,จำนวน -> เซฟมาถึง สมุดของเรียก led -> ขึ้นขาย   รับของด้วยเหตุ mkg,เลขใบ,รหัส,จำนวน ใบหนึ่งใช้ครั้งเดียว ไม่มีใบ = src ผู้แก้ยอดเดิมหักคืน
//   ของถาวรของร้านหยก: ความเป็นเจ้าของอยู่ในบันทึกหยก เซิร์ฟเวอร์โอนเองด้วยแถว y (rules/prem-own.js) กระเป๋าของเกมตามเอง
// ทางเงิน: หินวิญญาณและบาทผ่านใบของ cap.js กับสมุดเงิน  หยกเซิร์ฟเวอร์หักและเติมกระเป๋าหยกเองในคำสั่งเดียวกับการให้ราคา
// ที่เก็บ mkt/l/{เลข} หนึ่งรายการ (JSON)  g/{บัญชี}/{ใบ} ของรอรับ  x/{บัญชี}/{เลข} ใบที่ใช้แล้ว (เวลา|รอบเปิดเกม:เลขรายการ) จำ 60 วัน  z/{เลข} รายการที่จบแล้ว จำ 60 วัน  o/{บัญชี} หยกที่ยังเติมไม่ได้  h/{บัญชี} ประวัติ  c ค่าที่ผู้บงการตั้ง  b เวลาที่เซิร์ฟเวอร์ยังอยู่ล่าสุด   ช่อง mkt ไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นอ่านและเขียนตรงๆ ไม่ได้
//   หนึ่งรายการ {w โลก x m, u ผู้ขาย, it ของ, q จำนวนที่เหลือ, q0 จำนวนตอนลง, k f ราคาเดียว a ประมูล, c เงิน, p ราคาต่อชิ้นหรือราคาเริ่ม, bo ราคาซื้อทันที, s w รอของ o ขายอยู่, t เริ่ม, e จบ, len ความยาว, top {u, a}, nb จำนวนครั้ง, bh ราคาล่าสุด [ชื่อ, ราคา, เวลา], bs คนที่เคยให้ราคา, ex คนที่ใช้สิทธิ์ต่อเวลารอเงินแล้ว, n นับถึงครั้งที่}
// หน้าสถานะมีแต่จำนวน
const crypto = require('crypto'), R = require('../rules/market-rules'), { premOwn, last, goods } = require('../rules/prem-own'), { UID } = require('./cap');
const ID = /^[lg][a-z0-9]{11}$/, IT = /^[A-Za-z0-9_.]{1,60}$/, OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const J = s => { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }, KEEP = 60 * R.DAY, BEAT = 30000;
const DEF = { owner: '', every: 1000, log: () => { }, healAt: 45000 };
class Market {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({}, DEF, o || {}); this.C = srv.S.cap; this.X = require('../rules/item-tables.json'); this.T = require('../rules/money-tables.json'); this.PG = goods(this.X); this.MI = new Set(this.X.MI); this.now = () => srv.o.now(); this.err = 0; this.lastE = ''; this.at = Date.now(); this.V = new Map(); this.v = 1; this.cnt = { put: 0, sold: 0, bid: 0, win: 0, none: 0, off: 0, back: 0, got: 0, deny: 0, heal: 0, no: 0 }; this.load(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ตลาดประมูลผิดพลาด', this.lastE); }
  put(L) { this.srv.engine.write(null, L.map(a => ({ p: ['mkt', ...a[0]], v: a[1] })), { admin: true }); } leaf(...p) { return this.srv.store.leaf(['mkt', ...p]); } get(...p) { return this.srv.store.get(['mkt', ...p]); }
  good(d) { return OBJ(d) && UID.test(d.u || '') && ['w', 'o'].includes(d.s) && ['x', 'm'].includes(d.w) && ['f', 'a'].includes(d.k) && own(R.CN, d.c) && IT.test(d.it || '') && int(d.q, 1, R.QTY) && d.p > 0 && d.e > 0 && (!d.top || (UID.test(d.top.u || '') && d.top.a > 0)); }
  load() {
    this.D = new Map(); this.bad = 0; const L = this.get('l'); if (OBJ(L)) for (const id of Object.keys(L)) { const d = J(L[id]); if (this.leaf('z', id) !== null) continue; /* จบไปแล้ว แถวนี้กลับมาจากไฟล์สำรอง (heal.js) */ if (ID.test(id) && this.good(d)) this.D.set(id, d); else this.bad++; } this.c = J(this.leaf('c')) || {}; this.v++;
  }
  // เซิร์ฟเวอร์ดับไปนาน เวลาประมูลหยุดรอ ไม่มีใครเสียโอกาสเพราะเครื่องดับ  ทำตอนตัวเดินเดินครั้งแรก ไม่เขียนตอนเปิดโปรแกรม (B316-08)
  wake(t) { this.beat = t; if (!this.D.size) return 0; /* ไม่มีรายการ ไม่มีอะไรต้องรอ ไม่เขียน (B342-03) */ const b = +this.leaf('b') || 0, gap = b ? t - b : 0; if (gap > 2 * BEAT) for (const [id, d] of [...this.D]) this.save(id, Object.assign({}, d, { e: d.e + gap })); this.put([[['b'], t]]); return gap; }
  nid(c) { let s = c; for (const x of crypto.randomBytes(11)) s += '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36]; return s; }
  isOwn(u) { const C = this.srv.S.city; return C && C.isOwner ? C.isOwner(u) : !!this.o.owner && u === this.o.owner; }
  get cfg() { const c = this.c, f = k => (int(c['f' + k], 0, 50) ? c['f' + k] : R.FEE); return { on: c.on === 0 ? 0 : 1, an: c.an === 0 ? 0 : 1, mx: int(c.mx, 1, R.MXT) ? c.mx : R.MX, fs: f('s'), fj: f('j'), fb: f('b') }; }
  no(w, m) { this.cnt.no++; return Object.assign({ w }, m || {}); }
  // ---------- ของ ----------  p ของถาวรของร้านหยก  m โลกปัจจุบัน  i ผู้ฝึกตน  ว่าง = ลงไม่ได้
  kind(it) { if (typeof it !== 'string' || !IT.test(it) || R.NORX.test(it) || own(R.NO, it)) return ''; if (this.PG.has(it)) return 'p'; if (it.startsWith('m.')) return this.MI.has(it.slice(2)) ? 'm' : ''; return own(this.T.I, it) ? 'i' : ''; }
  jade(it) { return this.PG.has(it) || this.X.CON.includes(it); } // ของร้านหยกตามไปทุกโลก (กฎเหล็กข้อ 42)
  log(u) { return this.srv.store.get(['premlog', u]); } hasP(u, it) { return premOwn(this.X, this.log(u)).has(it); }
  move(u, it, o, id) { const t = Math.max(this.now(), last(this.log(u)) + 1); this.srv.engine.write(null, [{ p: ['premlog', u, 'y' + id.slice(1) + (o ? '1' : '0') + this.nid('').slice(0, 3)], v: { d: 0, i: it, o, t } }], { admin: true }); }
  // ---------- หยก ----------  ยอดเดิมผิดรูป หรือไม่พอ = ไม่แตะ คืน false
  wal(u) { const w = this.srv.store.get(['premwal', u]); return w === null ? { b: 0, q: 0, no: 1 } : OBJ(w) && Number.isInteger(w.b) && Number.isInteger(w.q) ? w : null; }
  pay(u, d, n) {
    if (!Number.isInteger(d) || d === 0) return d === 0; const w = this.wal(u); if (!w || w.b + d < 0) return false; const k = this.nid('m'), L = [{ p: ['premwal', u], v: { b: w.b + d, q: w.q + 1, k } }, { p: ['premlog', u, k], v: { d, t: Math.max(this.now(), last(this.log(u)) + 1), n: String(n).slice(0, 40) } }];
    if (w.no) L.push({ p: ['premgift', u], v: { a: 1 } }); /* ยังไม่เคยเติม สิทธิ์เติมครั้งแรกสองเท่ายังอยู่ (แบบเดียวกับ jade-gift.js) */ this.srv.engine.write(null, L, { admin: true }); return true;
  }
  // จ่ายให้ผู้เล่น: หยกเข้ากระเป๋าหยกทันที หินกับบาทเป็นใบรับเงิน
  give$(u, c, a, n) { if (!(a > 0)) return; if (c === 'j') { if (!this.pay(u, a, n)) { this.put([[['o', u, this.nid('m')], a + '|' + n]]); this.err++; this.lastE = 'เติมหยกไม่ได้ จดไว้จ่ายซ้ำ'; } } else this.C.pay(u, 'market', a, n, c === 's' ? 's' : ''); }
  // หยกที่ยังเติมไม่ได้ (กระเป๋าหยกผิดรูป) จดไว้แล้วลองใหม่ทุกครึ่งนาที ไม่หายเงียบ
  owe() { const A = this.get('o'); if (!OBJ(A)) return 0; let n = 0; for (const u of Object.keys(A)) for (const k of Object.keys(A[u] || {})) { const [a, w] = String(A[u][k]).split('|'); if (int(+a, 1, R.TOP.j * 2) && this.pay(u, +a, w || 'ตลาดประมูล')) { this.put([[['o', u, k], null]]); n++; } } return n; }
  // ส่งของให้: ของถาวรโอนเจ้าของ ของอื่นเป็นใบรับของ
  giveI(u, it, q, n, id) { if (this.PG.has(it)) { this.move(u, it, 1, id || this.nid('l')); return ''; } const g = this.nid('g'); this.put([[['g', u, g], [it, q, n, this.now()].join('|')]]); this.push(u, { g: [[g, it, q, n]] }); return g; }
  tix(u) { const v = this.get('g', u), L = []; if (OBJ(v)) for (const g of Object.keys(v)) { const a = String(v[g]).split('|'); if (ID.test(g) && IT.test(a[0]) && int(+a[1], 1, R.QTY) && this.leaf('x', u, g) === null) L.push([g, a[0], +a[1], a[2] || '']); } return L.slice(0, 200); }
  his(u, r) { const L = J(this.leaf('h', u)), N = [[this.now(), ...r]].concat(Array.isArray(L) ? L : []).slice(0, R.HIS); this.put([[['h', u], JSON.stringify(N)]]); }
  // ใบรับของใบนี้ใช้ได้ไหม (ไม่เปลี่ยนอะไร) สมุดของใช้ร้านหยกถามก่อนนับว่ามีที่มา  ใช้แล้วตอบว่าได้เฉพาะรายการเดิม
  peek(u, p, tag) { if (!UID.test(u) || !ID.test(p[0] || '') || p[0][0] !== 'g') return false; const x = this.leaf('x', u, p[0]); if (typeof x === 'string') return x.slice(x.indexOf('|') + 1) === tag; const q = String(this.leaf('g', u, p[0]) || '').split('|'); return q[0] === p[1] && +q[1] === +p[2]; }
  /* สมุดของเจอรายการของตลาด (money.js block) คืนเหตุผิด ว่าง = ถูก   r เหตุที่สมุดตัดสินมาก่อน  ep รอบเปิดเกม n เลขรายการ
     ลงขาย: ของออกจากกระเป๋าแล้วจริง จึงต้องขึ้นขายหรือได้คืน ไม่มีทางหายเงียบๆ   สมุดลงซ้ำหลังล้มกลางทาง (รายการเดิมเลขเดิม) ไม่ทำซ้ำ */
  led(u, w, r, ep, n) {
    const p = w.split(','), k = p.shift(), tag = ep + ':' + n; if (!UID.test(u)) return r || 'par'; if (k === 'mkg') { if (r && r !== 'gap') return r; if (!this.peek(u, p, tag)) { this.cnt.deny++; return 'src'; } if (typeof this.leaf('x', u, p[0]) !== 'string') { const z = this.seen(u, w); if (z && z !== tag) { this.used(u, p[0], z); this.cnt.deny++; return 'src'; } this.used(u, p[0], tag); this.cnt.got++; } return ''; }
    const [id, it, qs] = p, q = +qs; if (!ID.test(id || '') || id[0] !== 'l') return r || 'par'; const x = this.leaf('x', u, id); if (typeof x === 'string') return x.slice(x.indexOf('|') + 1) === tag ? (r === 'gap' ? '' : r) : r || 'src';
    const d = this.D.get(id); if (r && r !== 'gap') { if (d && d.u === u && d.s === 'w') { this.drop(id); this.push(u, { e: 'bad', it }); } return r; } this.put([[['x', u, id], this.now() + '|' + tag]]);
    if (d && d.u === u && d.s === 'w' && d.it === it && d.q === q) this.open(id, d); else if (this.kind(it) && this.kind(it) !== 'p') { this.cnt.back++; this.giveI(u, it, q, 'ลงขายไม่ทันเวลา คืนของ'); } return '';
  }
  // รายการนี้ลงสมุดของแล้วหรือยัง คืน รอบ:เลข  ที่เก็บไม่ทันจำเพราะเซิร์ฟเวอร์ล้มกลางทาง ยังรู้จากสมุด
  seen(u, w) { const M = this.srv.S.items; if (!M || !M.on) return ''; try { const x = M.db.prepare("SELECT ep,n FROM led WHERE uid=? AND w=? AND r='' LIMIT 1").get(u, w); return x ? x.ep + ':' + x.n : ''; } catch (e) { this.oops(e); return ''; } }
  used(u, g, tag) { this.put([[['g', u, g], null], [['x', u, g], this.now() + '|' + tag]]); }
  heal(t) { const A = this.get('g'); let n = 0; if (!OBJ(A)) return 0; for (const u of Object.keys(A)) for (const g of Object.keys(A[u] || {})) { if (n >= 40) return n; const a = String(A[u][g]).split('|'); if (!(t - a[3] > this.o.healAt)) continue; n++; const z = this.seen(u, 'mkg,' + g + ',' + a[0] + ',' + a[1]); if (z) { this.used(u, g, z); this.cnt.heal++; } } return n; }
  // ---------- รายการ ----------
  drop(id) { this.D.delete(id); this.put([[['l', id], null], [['z', id], this.now()]]); this.say(id, null); } save(id, d) { this.D.set(id, d); this.put([[['l', id], JSON.stringify(d)]]); this.say(id, d); }
  open(id, d) { const t = this.now(), n = Object.assign({}, d, { s: 'o', t, e: t + d.len }); this.cnt.put++; this.save(id, n); this.push(n.u, { e: 'up', id, r: this.row(id, n) }); if (this.cfg.an) this.C.all('market', { e: 'new', r: this.row(id, n) }); }
  row(id, d) { return [id, d.w, d.it, d.q, d.k, d.c, d.p, d.bo || 0, d.e, d.un || 'ผู้เล่น', d.nb || 0, d.top ? d.top.a : 0, d.top ? d.top.n || 'ผู้เล่น' : '']; }
  say(id, d) { this.v++; if (d && d.s !== 'o') return; this.C.all('market', d ? { v: this.v, r: this.row(id, d) } : { v: this.v, rm: id }); }
  push(u, m) { return this.C.push(u, 'market', m); } who(id, d) { const S = new Set([d.u, ...Object.keys(d.bs || {})]), t = this.now(); for (const [u, a] of this.V) if (a.id === id && t - a.t < 90000) S.add(u); return S; } tell(id, d, m, skip) { for (const u of this.who(id, d)) if (u !== skip) this.push(u, Object.assign({ id, it: d.it }, m)); }
  mine(u) { let n = 0; for (const d of this.D.values()) if (d.u === u) n++; return n; }
  me(u) { const L = [], T = [], B = []; for (const [id, d] of this.D) { if (d.u === u) L.push([id, d.s, d.q0]); else if (d.top && d.top.u === u) T.push(id); else if (d.bs && d.bs[u]) B.push(id); } const sv = this.C.rows('v', u), h = J(this.leaf('h', u)); return { L, T, B, g: this.tix(u), h: Array.isArray(h) ? h : [], sv: Object.keys(sv).filter(i => sv[i].c === 's').map(i => [i, sv[i].a, sv[i].k, sv[i].w]), j: (this.wal(u) || { b: 0 }).b }; }
  list(u, v) { const o = { ok: 1, v: this.v, t: this.now(), own: this.isOwn(u) ? 1 : 0, rdy: this.C.ready() ? 1 : 0, cfg: this.cfg, me: this.me(u) }; if (v === this.v) { o.same = 1; return o; } o.D = R.DUR; o.CW = R.CW; o.no = Object.keys(R.NO); o.L = [...this.D].filter(a => a[1].s === 'o').map(a => this.row(a[0], a[1])); return o; }
  bill(u, c, amt, d) { const r = this.C.bill(u, 'market', amt, d, 5 * R.MIN, c === 's' ? 's' : ''); return r.ok ? { ok: 1, bill: [r.id, r.a, c] } : this.no(r.w); }
  // ให้ราคาได้ไหม: คืนเหตุ หรือว่าง
  may(u, d, a) { if (!d || d.s !== 'o' || d.k !== 'a' || this.now() >= d.e) return 'over'; if (d.u === u) return 'self'; if (this.PG.has(d.it) && this.hasP(u, d.it)) return 'have'; if (!int(a, 1, R.TOP[d.c])) return 'bad'; return a < this.min(d) ? 'low' : ''; }
  min(d) { const top = d.top ? d.top.a : 0, n = R.next(top, d.p); return d.bo && d.bo > top ? Math.min(n, d.bo) : n; }
  // ราคานี้จ่ายครบแล้ว นับเป็นราคาสูงสุด คนเดิมได้คืนเต็ม
  lead(u, id, d, a) {
    const t = this.now(), was = d.top, n = Object.assign({}, d, { top: { u, a, n: this.C.name(u) }, nb: (d.nb || 0) + 1, n: 0, bs: Object.assign({}, d.bs, { [u]: 1 }), bh: [[this.C.name(u), a, t]].concat(d.bh || []).slice(0, 10) }); if (n.e - t < R.SNIPE) n.e = t + R.SNIPE; this.cnt.bid++;
    if (d.bo && a >= d.bo) { this.save(id, n); if (was && was.u !== u) this.give$(was.u, d.c, was.a, 'คืนราคาประมูล'); this.close(id, n); return n; }
    this.save(id, n); if (was && was.u !== u) { this.give$(was.u, d.c, was.a, 'คืนราคาประมูล'); this.push(was.u, { e: 'out', id, it: d.it, a, c: d.c, n: this.C.name(u) }); } const nm = this.C.name(u); for (const o of this.who(id, n)) if (o === u || !was || o !== was.u) this.push(o, Object.assign({ e: 'bid', id, it: d.it, a, c: d.c, n: nm, end: n.e }, o === u ? { me: 1 } : {})); return n;
  }
  fee(c, a) { return Math.floor(a * this.cfg['f' + c] / 100); }
  // ขายหนึ่งครั้ง: ของให้ผู้ซื้อ เงินให้ผู้ขาย จดทั้งสองฝั่ง
  deal(id, d, u, q, a) { const f = this.fee(d.c, a), nb = this.C.name(u), ns = this.C.name(d.u); this.giveI(u, d.it, q, 'ซื้อจากตลาด', id); this.give$(d.u, d.c, a - f, 'ขายของในตลาดประมูล'); this.his(u, ['b', d.it, q, d.c, a, ns]); this.his(d.u, ['s', d.it, q, d.c, a - f, nb]); this.cnt.sold++; return a - f; }
  close(id, d) {
    if (d.top) { const a = d.top.a, u = d.top.u, W = this.who(id, d); this.drop(id); const g = this.deal(id, d, u, d.q, a); this.cnt.win++; this.push(u, { e: 'win', id, it: d.it, q: d.q, a, c: d.c }); this.push(d.u, { e: 'sold', id, it: d.it, q: d.q, a: g, c: d.c, n: this.C.name(u), k: 'a' }); for (const o of W) if (o !== u && o !== d.u) this.push(o, { e: 'end', id, it: d.it, a, c: d.c, n: this.C.name(u) }); return; }
    const W = this.who(id, d); this.drop(id); this.cnt.none++; this.giveI(d.u, d.it, d.q, d.k === 'a' ? 'ไม่มีผู้ประมูล คืนของ' : 'หมดเวลาขาย คืนของ', id); this.his(d.u, ['n', d.it, d.q, d.c, 0, '']); this.push(d.u, { e: d.k === 'a' ? 'none' : 'exp', id, it: d.it, q: d.q }); for (const o of W) if (o !== d.u) this.push(o, { e: 'none2', id, it: d.it });
  }
  // ---------- เงินตามใบมาถึงแล้ว (cap.js เรียกครั้งเดียวต่อใบ) คืน true = รับไว้ คืนข้อความ = ไม่รับ ผู้จ่ายได้คืนเต็มพร้อมเหตุ ----------
  paid(u, q, amt) {
    if (!OBJ(q)) return 'ไม่พบรายการในตลาด'; const d = this.D.get(q.id); if (!d || d.s !== 'o') return 'ของชิ้นนี้ขายไปแล้ว คืนเงิน';
    if (q.a === 'buy') { const w = this.sale(u, q.id, d, q.n, q.p); return w === '' ? true : w === 'less' ? 'ของเหลือไม่พอ คืนเงิน' : 'ราคาหรือของเปลี่ยนไปแล้ว คืนเงิน'; }
    if (q.a === 'bid') { const base = d.top && d.top.u === u ? d.top.a : 0; if (base !== (q.b || 0) || amt !== q.v - base) return 'ราคาเปลี่ยนไปแล้ว คืนเงิน'; const w = this.may(u, d, q.v); if (w) return w === 'over' ? 'หมดเวลาประมูลแล้ว คืนเงิน' : 'มีคนให้ราคาสูงกว่าแล้ว คืนเงิน'; this.lead(u, q.id, d, q.v); return true; } return 'ไม่พบรายการในตลาด';
  }
  sale(u, id, d, n, p) {
    if (d.k !== 'f' || d.p !== p || d.u === u || this.now() >= d.e) return 'over'; if (!int(n, 1, d.q)) return 'less'; if (this.PG.has(d.it) && this.hasP(u, d.it)) return 'have'; const left = d.q - n; if (left > 0) this.save(id, Object.assign({}, d, { q: left })); else this.drop(id);
    const a = this.deal(id, d, u, n, p * n); this.push(u, { e: 'got', id, it: d.it, q: n, a: p * n, c: d.c }); this.push(d.u, { e: 'sold', id, it: d.it, q: n, a, c: d.c, n: this.C.name(u), k: 'f', left }); return '';
  }
  // ---------- คำสั่งจากเกม ----------
  op(c, m, u) {
    const a = m.a; if (a === 'list') return this.list(u, m.v); if (a === 'adm') return this.isOwn(u) ? this.adm(m) : this.no('no'); const t = this.now(), F = this.cfg; if (a === 'view') return this.view(u, m.id);
    if (a === 'off') return this.off(u, m.id); if (!F.on) return this.no('shut'); if (this.srv.store.leaf(['ban', u]) !== null || this.srv.store.get(['ban', u]) !== null) return this.no('ban');
    if (a === 'sell') {
      const k = this.kind(m.it), q = m.q, dur = m.k === 'f' ? R.FIX : m.d, w = m.w; if (!k) return this.no('item'); if (!own(R.CW, w) || !R.CW[w].includes(m.c) || (k === 'm' && w !== 'm') || (k !== 'm' && w === 'm' && !this.jade(m.it)) || !['f', 'a'].includes(m.k)) return this.no('bad'); if (m.k === 'a' && !R.DUR.includes(dur)) return this.no('bad');
      if (!int(q, 1, k === 'p' ? 1 : R.QTY)) return this.no('qty'); if (!int(m.p, 1, R.TOP[m.c]) || (m.k === 'f' && m.p * q > R.TOP[m.c])) return this.no('cost', { n: R.TOP[m.c] }); const bo = m.bo || 0; if (bo && (m.k !== 'a' || !int(bo, m.p + 1, R.TOP[m.c]))) return this.no('bo');
      if (this.mine(u) >= F.mx) return this.no('max', { n: F.mx }); if (this.D.size >= R.ALL) return this.no('many'); if (!this.C.ready()) return this.no('off'); const id = this.nid('l'), d = { w, u, un: this.C.name(u), it: m.it, q, q0: q, k: m.k, c: m.c, p: m.p, s: 'w', t, e: t + R.WAIT, len: dur }; if (bo) d.bo = bo;
      if (k === 'p') { if (!this.hasP(u, m.it)) return this.no('nohave'); this.move(u, m.it, 0, id); this.open(id, d); this.put([[['b'], t]]); return { ok: 1, id, up: 1 }; } this.save(id, d); this.put([[['b'], t]]); return { ok: 1, id, dep: [id, m.it, q] };
    }
    const d = this.D.get(m.id); if (!d || d.s !== 'o') return this.no('over');
    if (a === 'buy') return this.buy(u, m, d); if (a === 'bid') return this.bid(u, m, d, t);
    return this.no('bad');
  }
  // ซื้อของราคาเดียว และให้ราคาประมูล (รอบ 408 แยกจาก op ตามกฎเหล็กข้อ 67 หนึ่งฟังก์ชันหนึ่งหน้าที่)
  buy(u, m, d) {
    if (d.k !== 'f') return this.no('bad'); if (d.u === u) return this.no('self'); if (!int(m.n, 1, d.q)) return this.no('less', { n: d.q }); if (m.p !== d.p) return this.no('moved', { p: d.p }); if (this.PG.has(d.it) && this.hasP(u, d.it)) return this.no('have'); const all = d.p * m.n; if (d.c !== 'j') return this.bill(u, d.c, all, { a: 'buy', id: m.id, n: m.n, p: d.p });
      const b = (this.wal(u) || { b: 0 }).b; if (b < all) return this.no('poor', { n: b }); if (!this.pay(u, -all, 'ซื้อของในตลาดประมูล')) return this.no('poor', { n: b }); const w = this.sale(u, m.id, d, m.n, d.p); if (w) { this.pay(u, all, 'คืนหยกตลาดประมูล'); return this.no(w); } return { ok: 1, done: 1 };
  }
  bid(u, m, d, t) {
    const w = this.may(u, d, m.v); if (w) return this.no(w, { n: this.min(d) }); const v = d.bo && m.v > d.bo ? d.bo : m.v, base = d.top && d.top.u === u ? d.top.a : 0, more = v - base; if (!(more > 0)) return this.no('low', { n: this.min(d) });
      if (d.c === 'j') { const b = (this.wal(u) || { b: 0 }).b; if (b < more || !this.pay(u, -more, 'ให้ราคาประมูล')) return this.no('poor', { n: b }); this.lead(u, m.id, d, v); return { ok: 1, done: 1, v }; }
      const r = this.bill(u, d.c, more, { a: 'bid', id: m.id, v, b: base }); if (r.ok && d.e - t < 45000 && !(d.ex && d.ex[u])) this.save(m.id, Object.assign({}, d, { e: t + 45000, n: 0, ex: Object.assign({}, d.ex, { [u]: 1 }) })); /* เงินกำลังเดินทาง รอให้คนละหนึ่งครั้งต่อรายการ */ if (r.ok) r.v = v; return r;
  }
  view(u, id) { const d = this.D.get(id); if (!d || d.s !== 'o') { this.V.delete(u); return this.no('over'); } if (this.V.size > 5000) this.V.clear(); this.V.set(u, { id, t: this.now() }); return { ok: 1, t: this.now(), r: this.row(id, d), min: d.k === 'a' ? this.min(d) : 0, bh: d.bh || [], q0: d.q0, me: d.u === u ? 's' : d.top && d.top.u === u ? 't' : d.bs && d.bs[u] ? 'b' : '' }; }
  // ถอนของตัวเอง: ราคาเดียวถอนได้เสมอ ประมูลถอนได้ตราบที่ยังไม่มีใครให้ราคา
  off(u, id, why) { const d = this.D.get(id); if (!d || (d.u !== u && !why)) return this.no('over'); if (d.top && !why) return this.no('hasbid'); this.drop(id); this.cnt.off++; if (d.top) { this.give$(d.top.u, d.c, d.top.a, 'ยกเลิกรายการประมูล คืนเงิน'); this.push(d.top.u, { e: 'void', id, it: d.it }); } if (d.s === 'o') this.giveI(d.u, d.it, d.q, why || 'ถอนของจากตลาด', id); if (why) this.push(d.u, { e: 'void', id, it: d.it }); return { ok: 1, back: d.s === 'o' ? 1 : 0 }; }
  // ---------- ปุ่มของผู้บงการ: เปิดปิดตลาด ประกาศของใหม่ ค่าธรรมเนียมแยกเงิน จำนวนต่อคน ยกเลิกรายการพร้อมคืนทุกฝ่าย ----------
  adm(m) { if (m.b === 'cx') return this.D.has(m.id) ? this.off('', m.id, 'ตลาดยกเลิกรายการ คืนของ') : this.no('over'); const c = Object.assign({}, this.c); if (m.b === 'on' || m.b === 'an') c[m.b] = m.v === 1 ? 1 : 0; else if (m.b === 'mx') { if (!int(m.n, 1, R.MXT)) return this.no('bad'); c.mx = m.n; } else if (['fs', 'fj', 'fb'].includes(m.b)) { if (!int(m.n, 0, 50)) return this.no('bad'); c[m.b] = m.n; } else return this.no('bad'); this.c = c; this.put([[['c'], JSON.stringify(c)]]); this.v++; this.C.all('market', { v: this.v, cfg: this.cfg }); return { ok: 1, cfg: this.cfg }; }
  // ---------- ตัวเดิน: นับครั้งที่หนึ่งสองสาม ปิดเมื่อครบเวลา ทิ้งรายการที่ของไม่มา ----------
  tick() {
    this.at = Date.now(); const t = this.now(); if (!this.beat) this.wake(t); else if (t - this.beat > BEAT) { this.beat = t; if (this.D.size) this.put([[['b'], t]]); if (t - (this.hlT || 0) > 300000) { this.hlT = t; this.heal(t); } this.owe(); } for (const [id, d] of [...this.D]) try {
      if (d.s === 'w') { if (t > d.e) this.late(id, d, t); continue; } if (t >= d.e) { this.close(id, d); continue; } if (d.k !== 'a' || !d.top) continue; const left = d.e - t; let n = 0; R.CALL.forEach((x, i) => { if (left <= x) n = i + 1; }); if (n > (d.n || 0)) { d.n = n; this.tell(id, d, { e: 'n', n }); }
    } catch (e) { this.oops(e); } if (t - (this.swT || 0) > R.HR) { this.swT = t; this.sweep(t); }
  }
  // รอของเกินเวลา: สมุดของลงแล้วแต่ที่เก็บไม่ทันจำ (เซิร์ฟเวอร์ล้มกลางทาง) ทำต่อให้ ไม่มีในสมุด = ของยังอยู่ในกระเป๋าเขา ทิ้งรายการ ของมาทีหลังก็คืนเอง (led)
  late(id, d, t) { const w = 'mkp,' + id + ',' + d.it + ',' + d.q, x = this.seen(d.u, w).split(':'); if (x[1]) { this.cnt.heal++; this.led(d.u, w, '', x[0], x[1]); return; } this.drop(id); this.push(d.u, { e: 'bad', it: d.it }); }
  sweep(t) { const A = this.get('x'), L = []; if (OBJ(A)) for (const u of Object.keys(A)) for (const id of Object.keys(A[u] || {})) if (L.length < 500 && !(t - parseInt(A[u][id], 10) < KEEP)) L.push([['x', u, id], null]); const Z = this.get('z'); if (OBJ(Z)) for (const id of Object.keys(Z)) if (L.length < 900 && !(t - Z[id] < KEEP)) L.push([['z', id], null]); if (L.length) this.put(L); for (const [u, a] of this.V) if (t - a.t > 600000) this.V.delete(u); return L.length; }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); } stop() { clearInterval(this.iv); this.iv = null; try { if (this.D.size) this.put([[['b'], this.now()]]); } catch (e) { this.oops(e); } }
  status() { let o = 0, a = 0, b = 0; for (const d of this.D.values()) { if (d.s === 'o') o++; if (d.k === 'a') a++; if (d.top) b++; } return Object.assign({ on: this.cfg.on, open: o, auc: a, top: b, bad: this.bad, err: this.err }, this.cnt); }
  warn() { return (this.err > 20 ? ['ตลาดประมูลผิดพลาด ' + this.err + ' ครั้ง'] : []).concat(this.bad ? ['รายการในตลาดประมูลอ่านไม่ได้ ' + this.bad + ' รายการ'] : []); }
  torn() { for (const [id, d] of this.D) if (!this.good(d) || this.leaf('l', id) === null) return id; return ''; }
  guards(G) {
    const S = 'ตลาดประมูล'; G.reg({ id: 'mkt_tick', sys: S, n: 'ตัวปิดการประมูลยังเดินอยู่', chk: () => (Date.now() - this.at > this.o.every * 5 + 5000 ? 'ตัวเดินของตลาดประมูลหยุด' : ''), fix: () => this.arm() });
    G.reg({ id: 'mkt_mem', sys: S, n: 'รายการในหน่วยความจำตรงกับที่เก็บ', chk: () => (this.torn() ? 'รายการในตลาดไม่ตรงกับที่เก็บ' : ''), fix: () => this.load() });
    G.reg({ id: 'mkt_due', sys: S, n: 'ไม่มีรายการหมดเวลาแล้วยังไม่ปิด', chk: () => { const t = this.now(); for (const d of this.D.values()) if (t - d.e > 60000) return 'มีรายการค้างหลังหมดเวลา'; return ''; }, fix: () => { this.arm(); this.tick(); } });
    let e0 = this.err; G.reg({ id: 'mkt_err', sys: S, n: 'ตลาดไม่ผิดพลาดซ้ำ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''), fix: () => { e0 = this.err; this.load(); } });
  }
}
function start(srv, o) { if (!srv.S.cap) throw new Error('ไม่มีใบเงินกลาง (cap.js)'); const X = new Market(srv, o); srv.S.cap.reg('market', X); if (o && o.city) o.city.join('market', X); srv.S.market = X; X.arm(); return X; }
module.exports = { Market, start };
