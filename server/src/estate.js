'use strict';
// บ้าน 7 ระดับของเมืองหลวง (รอบ 383 งาน ง ผู้บงการสั่ง 1 ม.ค. 2570 14:57) เซิร์ฟเวอร์ตัดสินทุกอย่าง เครื่องผู้เล่นส่งแค่สิ่งที่อยากทำ ผ่านโต๊ะกลาง city.js ชื่อระบบ estate
// ขั้นตอนซื้อ: จอง (bk) ทำสัญญา (ct) จ่ายส่วนที่เหลือ สด ผ่อนกับโครงการ หรือธนาคารให้กู้  ตรวจรับ  โอน (ow) รับกุญแจ   เงินทุกบาทผ่านใบของ cap.js กับสมุดบัญชีเงิน
// ที่เก็บ est/u/{รหัสหลัง} = ข้อความ JSON  ไม่มีแถว = ยังว่าง ขายโดยโครงการ   est/c ค่าที่ผู้บงการตั้ง   est/r ทะเบียนหลังที่ผู้บงการขึ้นเอง {รหัสหลัง: ระดับ}   est/v รุ่นของรายการ
//   หนึ่งหลัง {s ขั้น, o เจ้าของ, t ระดับ, pr ราคาตกลง, pd จ่ายแล้ว, x เส้นตายของขั้น, ins ตรวจรับแล้ว, pl {n งวดที่เหลือ, e งวดละ, nx ครบกำหนดถัดไป}, ln {k ผู้ให้กู้ (bank), a เงินกู้}, nm ชื่อบ้าน, op เปิดให้ทุกคนเข้า, g คนที่อนุญาต, dc ของแต่ง, sl ราคาขายต่อ, rt ค่าเช่าต่อวัน, tn {u ผู้เช่า, x หมดสัญญา, g}, bf เงินจอง, ot วันที่โอน}
// หลังไหนมีจริงบ้าง: ตาราง server/rules/estate-units.json ที่สร้างจากเกมจริง (tools/estate-units.js) กับทะเบียน est/r กับชุดอาคารที่ผู้บงการวางใน F6 (maker.js)
// หน้าสถานะมีแต่จำนวน
const fs = require('fs'), path = require('path'), E = require('../rules/estate-rules'), { UID } = require('./cap');
const KID = /^[A-Za-z][A-Za-z0-9_-]{1,39}$/, OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, rd = Math.round;
const J = s => { try { const v = JSON.parse(s); return OBJ(v) ? v : null; } catch (e) { return null; } };
const text = (v, a, b) => { if (typeof v !== 'string') return null; const s = v.replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2063\ufeff]/g, ' ').replace(/\s+/g, ' ').trim(); return s.length >= a && s.length <= b && !/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแล/.test(s) ? s : null; };
class Estate {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ owner: '', every: 5000, log: () => { }, units: path.join(__dirname, '..', 'rules', 'estate-units.json') }, o || {}); this.C = srv.S.cap; this.err = 0; this.lastE = ''; this.at = Date.now(); this.now = () => srv.o.now(); this.H = new Map(); this.HG = new Map(); this.cnt = { book: 0, sign: 0, own: 0, sale: 0, rent: 0, free: 0, late: 0, seize: 0, no: 0 }; this.load(); }
  load() {
    const g = p => this.srv.store.get(['est', p]); this.D = new Map(); this.bad = 0; const u = g('u'); if (OBJ(u)) for (const k of Object.keys(u)) { const d = J(u[k]); if (d && UID.test(d.o || '') && ['bk', 'ct', 'ow'].includes(d.s)) this.D.set(k, d); else this.bad++; }
    this.v = +this.srv.store.leaf(['est', 'v']) || 0; this.c = J(this.srv.store.leaf(['est', 'c'])) || {}; this.R = J(this.srv.store.leaf(['est', 'r'])) || {}; this.T = {}; try { this.T = JSON.parse(fs.readFileSync(this.o.units, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') this.o.log('อ่านทะเบียนบ้านไม่ได้', String(e.message)); }
  }
  tier(h) { if (typeof h !== 'string' || !KID.test(h)) return 0; if (Object.prototype.hasOwnProperty.call(this.T, h)) return this.T[h]; if (Object.prototype.hasOwnProperty.call(this.R, h)) return this.R[h]; const M = this.srv.S.maker, d = M && M.D && M.D.get(h); return d && d.on && d.k === 'k' ? E.kit(d.e) : 0; }
  own(u) { const C = this.srv.S.city; return C && C.isOwner ? C.isOwner(u) : !!this.o.owner && u === this.o.owner; }
  get cfg() { const c = this.c; return { on: c.on === 0 ? 0 : 1, it: int(c.it, 0, 100) ? c.it : E.IT, mx: int(c.mx, 1, 50) ? c.mx : E.MX }; }
  price(t) { const p = this.c.pr && this.c.pr[t]; return int(p, 1000, 1e9) ? p : E.PR[t] || 0; }
  book(pr) { return Math.max(100, rd(pr * E.BOOK / 100) * 100); }
  // ค้างค่างวดเกินเวลาผ่อนผัน
  od(d) { return !!(d && (d.hd || d.pl && this.now() > d.pl.nx + E.GRACE)); } tn(d) { return d && d.tn && d.tn.x > this.now() ? d.tn : null; }
  debt(d) { return d.pl ? d.pl.n * d.pl.e : 0; }
  mine(u) { return [...this.D].filter(a => a[1].o === u); }
  // คนนี้เข้าบ้านหลังนี้ได้ไหม  มีผู้เช่าอยู่ = เฉพาะผู้เช่ากับคนที่ผู้เช่าอนุญาต
  can(u, h) { const d = this.D.get(h); if (!d) return !!this.tier(h); const t = this.tn(d); if (t) return t.u === u || !!(t.g && t.g[u]); if (d.s !== 'ow') return d.o === u; if (this.od(d)) return false; return d.o === u || d.op === 1 || !!(d.g && d.g[u]); }
  // ---------- สิ่งที่ทุกคนเห็น กับสิ่งที่เจ้าของเห็น ----------
  pub(h) { const d = this.D.get(h); if (!d) return [h, 0]; const t = this.tn(d); return [h, d.s === 'ow' ? 2 : 1, d.nw || '', d.nm || '', d.sl || 0, d.rt || 0, t ? t.x : 0, d.dc || null, d.op === 1 && !t && !this.od(d) ? 1 : 0]; }
  me(u) { const L = []; for (const [h, d] of this.D) { const t = this.tn(d); if (d.o === u) L.push(Object.assign({ h, r: 'o', s: d.s, t: d.t, pr: d.pr, pd: d.pd, x: d.x || 0, ins: d.ins || 0, bf: d.bf || 0, pl: d.pl || null, ln: d.ln || null, od: this.od(d) ? 1 : 0, op: d.op || 0, g: this.names(d.g) }, t ? { tn: [this.C.name(t.u), t.x] } : {})); else if (t && t.u === u) L.push({ h, r: 't', s: d.s, t: d.t, x: t.x, g: this.names(t.g) }); } return L; }
  names(g) { return OBJ(g) ? Object.keys(g).map(u => [u, this.C.name(u)]) : []; }
  ok2(u) { const L = []; for (const [h, d] of this.D) { const t = this.tn(d); if (t ? t.u !== u && t.g && t.g[u] : d.s === 'ow' && d.o !== u && d.g && d.g[u] && !this.od(d)) L.push(h); } return L; }
  list(u, v) { const o = { ok: 1, v: this.v, own: this.own(u) ? 1 : 0, rdy: this.C.ready() ? 1 : 0, cfg: this.cfg, me: this.me(u), in: this.ok2(u) }; if (v === this.v) { o.same = 1; return o; } o.pr = {}; for (let t = 1; t <= 7; t++) o.pr[t] = this.price(t); o.R = Object.keys(this.R).length ? this.R : undefined; o.L = [...this.D.keys()].map(h => this.pub(h)); return o; }
  // เขียนหนึ่งหลังแล้วบอกทุกเครื่อง คนที่เกี่ยวข้องขอของตัวเองใหม่
  save(h, d, who) {
    const was = this.D.get(h); if (d) { d.nw = this.C.name(d.o); this.D.set(h, d); } else this.D.delete(h); this.v++; this.srv.engine.write(null, [{ p: ['est', 'u', h], v: d ? JSON.stringify(d) : null }, { p: ['est', 'v'], v: this.v }], { admin: true });
    this.C.all('estate', { v: this.v, h: this.pub(h) }); const S = new Set(who || []); for (const q of [was, d]) if (q) { S.add(q.o); if (q.tn) { S.add(q.tn.u); Object.keys(q.tn.g || {}).forEach(x => S.add(x)); } Object.keys(q.g || {}).forEach(x => S.add(x)); } for (const u of S) this.C.push(u, 'estate', { me: 1 });
  }
  tell(u, e, h, m) { const d = this.D.get(h); this.C.push(u, 'estate', Object.assign({ e, h, nm: (d && d.nm) || '' }, m || {})); }
  no(w, m) { this.cnt.no++; return Object.assign({ w }, m || {}); }
  bill(u, amt, d) { const r = this.C.bill(u, 'est', amt, d); return r.ok ? { ok: 1, bill: [r.id, r.a] } : this.no(r.w); }
  // กันหลังนี้ไว้ระหว่างรอเงินของคนที่กดก่อน คนละหนึ่งหลัง 2 นาที ปล่อยหลุดโดยไม่จ่ายแล้วขอซ้ำ ยังได้ใบแต่ไม่ได้กันคนอื่นอีก 15 นาที (คนกวนกันบ้านไว้ไม่ให้ใครซื้อไม่ได้) ใครเงินถึงก่อนได้ อีกคนได้เงินคืน
  grab(h, u) { const t = this.now(), k = u + ' ' + h, q = this.H.get(h); for (const [o, w] of this.H) if (w.u === u && o !== h) this.H.delete(o); if (q && q.u === u && q.x > t || t < (this.HG.get(k) || 0)) return; if (this.H.size > 2000) this.H.clear(); if (this.HG.size > 5000) this.HG.clear(); this.H.set(h, { u, x: t + 120000 }); this.HG.set(k, t + 900000); }
  held(h, u) { const q = this.H.get(h); return !!q && q.x > this.now() && q.u !== u; }
  // ---------- เงินมาถึงแล้ว (cap.js เรียกครั้งเดียวต่อใบ) คืน true = รับไว้ คืนข้อความ = ไม่รับ ผู้จ่ายได้เงินคืนพร้อมเหตุ ----------
  paid(u, q, amt) {
    if (!OBJ(q)) return 'ไม่พบรายการบ้าน'; const h = q.h, w = this.H.get(h); if (w && w.u === u) this.H.delete(h); const d = this.D.get(h), t = this.now(), mine = d && d.o === u ? Object.assign({}, d) : null, tr = this.tier(h);
    if (q.a === 'bk') { if (d) return 'บ้านหลังนี้มีคนจองก่อนแล้ว'; if (!tr) return 'บ้านหลังนี้ไม่มีแล้ว'; if (this.mine(u).length >= this.cfg.mx) return 'คุณมีบ้านครบจำนวนแล้ว'; this.cnt.book++; this.save(h, { s: 'bk', o: u, t: tr, pr: q.pr, pd: amt, bf: amt, x: t + E.BOOKD }); return true; }
    if (q.a === 'b2') { // ซื้อต่อจากผู้เล่น หนี้กับโครงการหักจากเงินที่ผู้ขายได้
      if (!d || d.s !== 'ow' || d.sl !== q.p || d.o !== q.o || d.o === u) return 'บ้านหลังนี้ไม่ได้ขายแล้ว'; if (d.ln) return 'บ้านหลังนี้ติดหนี้ธนาคาร'; if (this.mine(u).length >= this.cfg.mx) return 'คุณมีบ้านครบจำนวนแล้ว'; const owe = this.debt(d), get = amt - owe; if (!(get > 0)) return 'ราคาขายไม่พอจ่ายหนี้ของบ้าน';
      const n = { s: 'ow', o: u, t: d.t, pr: amt, pd: amt, bf: 0, ins: 1, ot: t, dc: d.dc, nm: '' }; if (this.tn(d)) n.tn = d.tn; this.cnt.sale++; this.save(h, n, [d.o]); this.C.pay(d.o, 'est', get, 'ขายบ้าน' + (d.nm ? ' ' + d.nm : '')); this.tell(d.o, 'sold', h, { a: get, n: this.C.name(u), nm: d.nm || '' }); return true; }
    if (q.a === 'ls') { if (!d || d.s !== 'ow' || d.o === u || d.o !== q.o || d.rt !== q.p || this.od(d)) return 'บ้านหลังนี้ไม่ได้เปิดให้เช่าแล้ว'; const c = this.tn(d); if (c && c.u !== u) return 'มีคนเช่าก่อนแล้ว'; const n = Object.assign({}, d); n.tn = { u, x: Math.max(t, c ? c.x : 0) + q.n * E.DAY, g: (c && c.g) || {} }; this.cnt.rent++; this.save(h, n); this.C.pay(d.o, 'est', amt, 'ค่าเช่าบ้าน' + (d.nm ? ' ' + d.nm : '')); this.tell(d.o, 'rent', h, { a: amt, n: this.C.name(u), d: q.n }); return true; }
    if (!mine) return 'คุณไม่ได้ซื้อบ้านหลังนี้แล้ว';
    if (q.a === 'ct' && mine.s === 'bk') { mine.s = 'ct'; mine.pd += amt; mine.x = t + E.SIGND; this.cnt.sign++; this.save(h, mine); return true; }
    if (q.a === 'all' && mine.s === 'ct' && !mine.pl && amt === mine.pr - mine.pd) { mine.pd += amt; this.save(h, mine); return true; }
    if (q.a === 'dn' && mine.s === 'ct' && !mine.pl && !mine.ln && mine.pd < mine.pr) { mine.pd += amt; mine.pl = this.plan(mine, q.n); this.save(h, mine); return true; }
    if (q.a === 'pl' && mine.pl && q.n <= mine.pl.n && amt === q.n * mine.pl.e) { const p = mine.pl = Object.assign({}, mine.pl), late = t > p.nx + E.GRACE; p.n -= q.n; p.nx = Math.max(p.nx, late ? t - E.DAY : 0) + q.n * E.DAY; mine.pd += amt; if (!p.n) { mine.pl = null; if (mine.s === 'ow') mine.pd = Math.max(mine.pd, mine.pr); } this.save(h, mine); return true; }
    return 'รายการของบ้านเปลี่ยนไปแล้ว';
  }
  plan(d, n) { const left = d.pr - d.pd, all = rd(left * (1 + this.cfg.it / 100 * n / 30)); return { n, e: Math.max(1, Math.ceil(all / n)), nx: this.now() + E.DAY }; }
  // ---------- ธนาคาร (bank.js homes) เรียก: คนนี้มีสัญญาไหนรอเงินกู้  ธนาคารจ่ายส่วนกู้ให้แล้ว  ปิดหนี้หมด  ยึดเมื่อค้างสามงวด ----------
  wants(u) { return this.mine(u).filter(a => a[1].s === 'ct' && !a[1].pl && !a[1].ln && a[1].pd < a[1].pr).map(a => ({ h: a[0], t: a[1].t, pr: a[1].pr, left: a[1].pr - a[1].pd })); }
  get homes() {
    return {
      deal: u => { const w = this.wants(u)[0]; return w ? { ref: w.h, n: E.NM[w.t], price: w.pr, left: w.left } : null; },
      funded: (u, h, amt) => { const d = this.D.get(h); if (!d || d.o !== u || d.s !== 'ct' || d.pl || d.ln || !(d.pd < d.pr)) return 'สัญญาซื้อบ้านเปลี่ยนไปแล้ว'; if (!int(amt, 1, 1e10) || amt > d.pr - d.pd) return 'เงินกู้เกินส่วนที่เหลือของบ้าน'; const n = Object.assign({}, d, { pd: d.pd + amt, ln: { k: 'bank', a: amt }, x: Math.max(d.x || 0, this.now() + E.SIGND) }); this.save(h, n); return true; },
      clear: (u, h) => { const d = this.D.get(h); if (!d || d.o !== u || !d.ln) return false; const n = Object.assign({}, d, { ln: null }); delete n.hd; this.save(h, n); return true; },
      seize: (u, h) => { const d = this.D.get(h); if (!d || d.o !== u || !d.ln || this.tn(d)) return false; /* มีผู้เช่าอยู่ รอหมดสัญญาเช่าก่อน */ this.cnt.seize++; this.save(h, null, [u]); return true; },
    };
  }
  // ธนาคารสั่งพักการใช้บ้านเมื่อค้างหนี้ และคืนเมื่อจ่ายแล้ว (bank.js) พักแล้วเข้าไม่ได้ ขายไม่ได้ ให้เช่าไม่ได้ ไม่ยึด
  hold(h, by, v) { const d = this.D.get(h); if (!d || !d.ln || d.ln.k !== by) return false; if (!!d.hd === !!v) return true; const n = Object.assign({}, d); if (v) n.hd = by; else delete n.hd; this.save(h, n); return true; }
  // ---------- คำสั่งจากเกม ----------
  op(c, m, u) {
    const a = m.a; if (a === 'list') return this.list(u, m.v); if (a === 'adm') return this.own(u) ? this.adm(m) : this.no('no'); const h = m.h, tr = this.tier(h), d = this.D.get(h), t = this.now(), F = this.cfg; if (!tr && !d) return this.no('gone');
    if (a === 'bell') { const q = this.tn(d) ? d.tn.u : d && d.o; if (!q || q === u) return { ok: 1, n: 0 }; const k = u + h; this.bt = this.bt || new Map(); if (t - (this.bt.get(k) || 0) < 8000) return this.no('slow'); if (this.bt.size > 2000) this.bt.clear(); this.bt.set(k, t); this.tell(q, 'bell', h, { n: this.C.name(u) }); return { ok: 1, n: this.C.conns(q).length ? 1 : 0 }; }
    if (!F.on && ['bk', 'b2', 'ls'].includes(a)) return this.no('shut');
    if (a === 'bk') { if (d) return this.no('taken'); if (this.held(h, u)) return this.no('hold'); if (this.mine(u).length >= F.mx) return this.no('max', { n: F.mx }); const pr = this.price(tr), r = this.bill(u, this.book(pr), { a, h, pr }); if (r.ok) this.grab(h, u); return r; }
    if (a === 'b2') { if (!d || !d.sl || d.s !== 'ow') return this.no('nosale'); if (d.o === u) return this.no('self'); if (this.mine(u).length >= F.mx) return this.no('max', { n: F.mx }); if (this.held(h, u)) return this.no('hold'); const r = this.bill(u, d.sl, { a, h, p: d.sl, o: d.o }); if (r.ok) this.grab(h, u); return r; }
    if (a === 'ls') { const q = this.tn(d); if (!d || !d.rt || d.s !== 'ow' || this.od(d)) return this.no('norent'); if (d.o === u) return this.no('self'); if (q && q.u !== u) return this.no('rented'); if (!int(m.n, 1, E.RENTD) || (q ? q.x - t : 0) + m.n * E.DAY > 60 * E.DAY) return this.no('days'); return this.bill(u, d.rt * m.n, { a, h, p: d.rt, n: m.n, o: d.o }); }
    const q = this.tn(d); if (a === 'gu' && q && q.u === u) return this.guest(h, d, m, 1); if (!d || d.o !== u) return this.no('own'); const n = Object.assign({}, d), put = x => { this.save(h, n); return Object.assign({ ok: 1 }, x || {}); };
    switch (a) {
      case 'ct': { if (d.s !== 'bk') return this.no('step'); return this.bill(u, rd(d.pr * E.SIGN) - d.pd, { a, h }); }
      case 'all': { if (d.s !== 'ct' || d.pl || d.pd >= d.pr) return this.no('step'); return this.bill(u, d.pr - d.pd, { a, h }); }
      case 'dn': { if (d.s !== 'ct' || d.pl || d.ln || d.pd >= d.pr) return this.no('step'); if (!E.PLAN.includes(m.n)) return this.no('bad'); return this.bill(u, rd(d.pr * E.DOWN) - d.pd, { a, h, n: m.n }); }
      case 'pl': { if (!d.pl) return this.no('step'); if (!int(m.n, 1, d.pl.n)) return this.no('bad'); return this.bill(u, m.n * d.pl.e, { a, h, n: m.n }); }
      case 'in': { if (d.s !== 'ct') return this.no('step'); n.ins = 1; return put(); }
      case 'ow': { if (d.s !== 'ct') return this.no('step'); if (!d.ins) return this.no('insp'); if (d.pd < d.pr && !d.pl) return this.no('pay'); n.s = 'ow'; n.ot = t; delete n.x; this.cnt.own++; return put(); }
      case 'cx': { if (d.s === 'ow') return this.no('step'); if (d.ln) return this.no('lien'); const back = d.pd - (d.bf || 0); this.cnt.free++; this.save(h, null, [u]); if (back > 0) this.C.pay(u, 'est', back, 'ยกเลิกซื้อบ้าน'); return { ok: 1, back }; }
      case 'nm': { const s = text(m.n, 2, 30); if (!s) return this.no('name'); if (d.s !== 'ow') return this.no('step'); n.nm = s; return put(); }
      case 'dc': { if (d.s !== 'ow') return this.no('step'); const o = Object.assign({}, d.dc); if (!OBJ(m.d)) return this.no('bad'); for (const k of Object.keys(m.d)) { if (!Object.prototype.hasOwnProperty.call(E.DECO, k) || !int(m.d[k], 0, E.DECO[k])) return this.no('bad'); o[k] = m.d[k]; } n.dc = o; return put(); }
      case 'op': { if (d.s !== 'ow') return this.no('step'); n.op = m.v === 1 ? 1 : 0; return put(); }
      case 'gu': return d.s !== 'ow' ? this.no('step') : q ? this.no('rented') : this.guest(h, d, m, 0);
      case 'sl': { if (d.s !== 'ow') return this.no('step'); if (m.p === 0) { delete n.sl; return put(); } if (d.ln) return this.no('lien'); if (this.od(d)) return this.no('od'); if (!int(m.p, E.SALE[0], E.SALE[1])) return this.no('cost'); if (m.p <= this.debt(d)) return this.no('low', { n: this.debt(d) }); n.sl = m.p; return put(); }
      case 'rt': { if (d.s !== 'ow') return this.no('step'); if (m.p === 0) { delete n.rt; return put(); } if (this.od(d)) return this.no('od'); if (!int(m.p, E.RENT[0], E.RENT[1])) return this.no('cost'); n.rt = m.p; return put(); }
      default: return this.no('bad');
    }
  }
  guest(h, d, m, tn) { const to = m.u, n = Object.assign({}, d), g = Object.assign({}, tn ? d.tn.g : d.g); if (typeof to !== 'string' || !UID.test(to) || to === d.o && !tn) return this.no('who'); if (m.v === 1) { if (this.srv.store.leaf(['saves', to, 'st']) === null) return this.no('who'); if (!g[to] && Object.keys(g).length >= E.GUEST) return this.no('full'); g[to] = this.now(); } else delete g[to]; if (tn) n.tn = Object.assign({}, d.tn, { g }); else n.g = g; this.save(h, n, [to]); if (m.v === 1) this.tell(to, 'let', h, { n: this.C.name(tn ? d.tn.u : d.o) }); return { ok: 1, g: this.names(g) }; }
  // ---------- ปุ่มของผู้บงการ: ราคา ดอกเบี้ย จำนวนต่อคน เปิดปิดการขาย ขึ้นทะเบียนหลัง ยกเลิกสัญญาพร้อมคืนเงินเต็ม ----------
  adm(m) {
    const c = Object.assign({}, this.c), L = []; if (m.b === 'pr') { if (!int(m.t, 1, 7) || !int(m.p, 1000, 1e9)) return this.no('cost'); c.pr = Object.assign({}, c.pr, { [m.t]: m.p }); } else if (m.b === 'it') { if (!int(m.n, 0, 100)) return this.no('bad'); c.it = m.n; } else if (m.b === 'mx') { if (!int(m.n, 1, 50)) return this.no('bad'); c.mx = m.n; } else if (m.b === 'on') c.on = m.v === 1 ? 1 : 0;
    else if (m.b === 'reg') { if (!OBJ(m.R) || Object.keys(m.R).length > 5000) return this.no('bad'); const R = {}; for (const k of Object.keys(m.R)) { if (!KID.test(k) || !int(m.R[k], 1, 7)) return this.no('bad'); if (this.T[k] !== m.R[k] && !/^mkk/.test(k)) R[k] = m.R[k]; /* บ้านที่วางเองจาก F6 (mkk) ระดับมาจากเครื่องมือสร้าง ไม่ต้องขึ้นทะเบียน */ } for (const k of this.D.keys()) if (this.R[k] && !R[k] && !this.T[k]) R[k] = this.R[k]; /* หลังที่มีเจ้าของไม่หลุดจากทะเบียน */ this.R = R; L.push({ p: ['est', 'r'], v: JSON.stringify(R) }); }
    else if (m.b === 'cx') { const d = this.D.get(m.h); if (!d) return this.no('gone'); if (d.ln) return this.no('lien'); if (this.tn(d)) return this.no('rented'); this.cnt.free++; this.save(m.h, null, [d.o]); if (d.pd > 0) this.C.pay(d.o, 'est', d.pd, 'โครงการคืนเงินค่าบ้าน'); return { ok: 1, back: d.pd }; } else return this.no('bad');
    if (m.b !== 'reg') { this.c = c; L.push({ p: ['est', 'c'], v: JSON.stringify(c) }); } this.v++; L.push({ p: ['est', 'v'], v: this.v }); this.srv.engine.write(null, L, { admin: true }); this.C.all('estate', { v: this.v, all: 1 }); return { ok: 1, cfg: this.cfg, n: Object.keys(this.R).length + Object.keys(this.T).length };
  }
  // จองหรือทำสัญญาแล้วเลยกำหนด: หลังกลับมาว่าง ได้เงินคืนยกเว้นเงินจอง   ผู้เช่าหมดสัญญา: ล้างแถวผู้เช่า บอกทั้งสองฝ่าย
  tick() {
    this.at = Date.now(); const t = this.now();
    for (const [h, q] of this.H) if (q.x <= t) this.H.delete(h);
    for (const [h, d] of [...this.D]) { if (d.s !== 'ow' && d.x && t > d.x + this.C.o.late && !d.ln && !d.pl && d.pd < d.pr) { const back = d.pd - (d.bf || 0); this.cnt.late++; this.save(h, null, [d.o]); if (back > 0) this.C.pay(d.o, 'est', back, 'เลยกำหนดซื้อบ้าน'); this.C.push(d.o, 'estate', { e: 'late', h, nm: '' }); } else if (d.tn && d.tn.x <= t) { const n = Object.assign({}, d); delete n.tn; this.save(h, n, [d.tn.u]); this.tell(d.tn.u, 'out', h); this.tell(d.o, 'back', h); } }
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ระบบบ้านผิดพลาด', this.lastE); }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); } stop() { clearInterval(this.iv); this.iv = null; }
  status() { let o = 0, s = 0, r = 0; for (const d of this.D.values()) { if (d.s === 'ow') o++; else s++; if (this.tn(d)) r++; } return Object.assign({ unit: Object.keys(this.T).length + Object.keys(this.R).length, own: o, deal: s, tn: r, bad: this.bad, err: this.err }, this.cnt, { own: o }); }
  torn() { for (const [h, d] of this.D) { if (!UID.test(d.o) || !(d.pr > 0) || !(d.pd >= 0) || (d.pl && !(d.pl.n > 0 && d.pl.e > 0 && d.pl.nx > 0))) return h; if (this.srv.store.leaf(['est', 'u', h]) === null) return h; } return ''; }
  guards(G) {
    G.reg({ id: 'est_tick', sys: 'บ้านเมืองหลวง', n: 'ตัวเดินของสัญญาบ้านยังทำงาน', chk: () => (Date.now() - this.at > this.o.every * 5 + 5000 ? 'ตัวเดินของสัญญาบ้านหยุด' : ''), fix: () => this.arm() });
    G.reg({ id: 'est_mem', sys: 'บ้านเมืองหลวง', n: 'ทะเบียนเจ้าของบ้านในหน่วยความจำตรงกับที่เก็บ', chk: () => (this.torn() ? 'ทะเบียนบ้านไม่ตรงกับที่เก็บ' : ''), fix: () => this.load() });
  }
}
function start(srv, o) { if (!srv.S.cap) throw new Error('ไม่มีใบเงินกลาง (cap.js)'); const X = new Estate(srv, o); srv.S.cap.reg('est', X); if (o && o.city) o.city.join('estate', X); srv.S.estate = X; if (srv.S.bank) srv.S.bank.homes = X.homes; X.arm(); return X; }
module.exports = { Estate, start };
