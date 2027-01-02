'use strict';
// ธนาคาร ทะเบียน และไปรษณีย์ของเมืองหลวง (รอบ 381): บัญชีออมทรัพย์ ฝากประจำ โอนให้ผู้เล่น กู้บ้าน กู้ธุรกิจ ผ่อน ทะเบียนราษฎร ใบขับขี่ จดหมาย และธนาณัติ
// เงินในบัญชีและหนี้อยู่ที่นี่ที่เดียว เครื่องผู้เล่นส่งแค่สิ่งที่อยากทำ   เงินสดเข้าออกผ่านใบของ cap.js เท่านั้น: ฝาก = ใบแจ้งจ่าย เงินเข้าบัญชีเมื่อสมุดเงินเห็นการหักจริง  ถอน = ตัดบัญชีก่อนแล้วออกใบรับเงิน
// ที่เก็บ (ไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นอ่านเขียนตรงๆ ไม่ได้) bank/a/{บัญชี} ก้อนเดียวเป็นข้อความ  bank/n/{เลขบัญชี} = เจ้าของ  bank/m/{ผู้รับ}/{รหัส} จดหมายและธนาณัติ  bank/cfg ค่าที่เจ้าของเกมตั้ง
// เวลาใช้นาฬิกาของเมือง 1 ชั่วโมงจริง = 1 วัน  1 เดือน (งวด) = 30 วัน = 30 ชั่วโมงจริง  1 ปี = 365 ชั่วโมงจริง
// หนี้หยุดเดินช่วงที่เจ้าของไม่ได้เข้าเกมเกิน AWAY (งวดเลื่อนออกไปเท่าช่วงที่หาย) ค้างครบ LATE งวดทั้งที่เล่นอยู่ บ้านถูกพักการใช้จนกว่าจะจ่ายส่วนที่ค้าง ไม่ยึด (กติกาเดียวกับผ่อนกับโครงการใน estate.js)
// บ้านเป็นของ estate.js (รอบ 383): wants สัญญาที่รอเงิน homes.funded ธนาคารจ่ายแทนส่วนที่เหลือทั้งหมด homes.clear ปลดจำนองเมื่อหนี้หมด hold พักหรือคืนการใช้บ้าน   ไม่มี = กู้บ้านยังไม่ได้   ชุดทดสอบใส่ตัวแทนที่ this.H9
// อัตราตั้งต้นอ้างอิงประกาศจริง: ออมทรัพย์ 0.125 ถึง 2 ฝากประจำ 3 เดือน 0.6 ถึง 1.2 หกเดือน 0.8 ถึง 1.45 สิบสองเดือน 0.9 ถึง 1.8 (ธปท. พ.ย. 2568)  MRR 6.575 (มี.ค. 2569)  ภาระหนี้ไม่เกิน 40% ของรายได้  กู้ได้ 90% ของราคาบ้าน
const crypto = require('crypto'), { UID } = require('./city'); let NM = {}; try { NM = require('../rules/estate-rules').NM || {}; } catch (e) { }
const H = 3600000, MO = 30 * H, YEAR = 365 * H, HALF = YEAR / 2, DAY = 24 * H, MAXB = 1e12, fin = Number.isFinite, int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v);
const CFG = { sav: [.25, 0, 5], f3: [.7, 0, 8], f6: [.9, 0, 8], f12: [1.1, 0, 8], home: [4, 0, 20], biz: [6.58, 0, 30], ltv: [90, 10, 100], dsr: [40, 10, 80], max: [500000, 0, 1e8], lim: [1, 0, 1], open: [1, 0, 1], tr: [1, 0, 1], fd: [1, 0, 1], lh: [1, 0, 1], lz: [1, 0, 1], post: [1, 0, 1], ill: [1, 0, 1], q: [1, 0, 1], bk: [1, 0, 1] }; // q ปิดคิวทั้งเมือง bk ปิดรับเงินเข้าและกู้ใหม่ทั้งธนาคาร ถอนและจ่ายหนี้ได้เสมอ // ill เปิดให้ป่วยได้ (hospitalSystem.js)
// ค่าธรรมเนียมที่จ่ายด้วยเงินสดหน้าช่อง (บาท)
const FEE = { car: 100, moto: 50, car5: 500, moto5: 250, let: 5, ems: 35, mo: 10 }; // ใบขับขี่ชั่วคราว 2 ปีและ 5 ปี กับจดหมายและ EMS ตามอัตราจริงปี 2569  mo ค่าธรรมเนียมธนาณัติต่อ 5,000 บาท ประมาณเอง
const LIC = { car: ['car', 2], moto: ['moto', 2], car5: ['car', 5], moto5: ['moto', 5] }; // ชนิดใบ กับอายุกี่ปี
const DEF = { every: 5000, AWAY: 2 * H, LATE: 3, DUN: 50, MINOPEN: 500, MINFD: 1000, FDN: 10, ROWS: 60, EMS: 5 * 60000, LET: H, MAIL: 30, MOMAX: 50000, TRMAX: 200000, MOKEEP: 30 * DAY, LETKEEP: 60 * DAY };
const JOB = new Set(['mdel', 'mcsh', 'mchk', 'mprk', 'mfk', 'mdrv', 'mcar', 'mvend', 'mwkb', 'mbar', 'mfo', 'mfs']);
const TERM = { home: [12, 60, 120, 180, 240, 360], biz: [6, 12, 24, 36, 60] };
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); // B408-01 ชื่อที่ตรงกับของในตัวภาษา (constructor) ต้องไม่ถูกมองเป็นรายการจริง
const lnOk = L => OBJ(L) && [L.b, L.o, L.p, L.d, L.r].every(v => fin(v) && v >= 0) && L.p >= 1; // B408-01 หนี้ที่ไม่มียอดหรือไม่มีงวด = แถวเสีย
const clean = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
class Bank {
  constructor(srv, o) { this.srv = srv; this.city = o.city; this.o = Object.assign({ log: () => { } }, DEF, o); this.H9 = null; this.homes = null; /* estate.js ตั้งไว้ */ this.cnt = { open: 0, dep: 0, wd: 0, tr: 0, fd: 0, loan: 0, pay: 0, late: 0, hold: 0, let: 0, mo: 0 }; this.err = 0; this.lastE = ''; this.at = Date.now(); this.IC = new Map(); this.LN = new Set(); this.W = new Map(); this.load(); }
  now() { return this.srv.o.now(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ธนาคารผิดพลาด', this.lastE); }
  get cap() { return this.srv.S.cap; }
  get HX() { if (this.H9) return this.H9; const E = this.srv.S.estate, X = E && E.homes; if (!X || typeof E.wants !== 'function') return null; return { deal: u => E.wants(u).map(x => ({ ref: x.h, n: NM[x.t] || 'บ้าน', price: x.pr, left: x.left })), funded: X.funded, owe: (u, h, n) => (n === 0 ? X.clear(u, h) : true), hold: (u, h, v) => (typeof E.hold === 'function' ? E.hold(h, 'bank', v) : false) }; }
  put(L) { this.srv.engine.write(null, L.map(a => ({ p: ['bank', ...a[0]], v: a[1] })), { admin: true }); }
  load() {
    this.C = {}; let c = this.srv.store.get(['bank', 'cfg']); if (!OBJ(c)) c = {}; for (const k of Object.keys(CFG)) { const [d, a, b] = CFG[k]; this.C[k] = fin(c[k]) && c[k] >= a && c[k] <= b ? c[k] : d; }
    this.LN.clear(); for (const u of this.srv.store.keys(['bank', 'a']) || []) { const A = this.acc(u); if (A && Object.keys(A.ln).length) this.LN.add(u); }
    this.W.clear(); const m = this.srv.store.get(['bank', 'm']); if (OBJ(m)) for (const u of Object.keys(m)) for (const id of Object.keys(m[u] || {})) { const r = this.mail(u, id); if (r && !r.s) this.W.set(id, [u, r.v]); }
  }
  // ---------- บัญชี ----------
  blank() { return { v: 1, no: '', t: 0, b: 0, it: 0, ip: 0, ia: 0, fx: [], ln: {}, L: [], seen: 0, frz: 0, sn: [], rg: 0, lc: {} }; }
  acc(u) { const s = this.srv.store.leaf(['bank', 'a', u]); if (typeof s !== 'string') return null; try { const j = JSON.parse(s); if (!OBJ(j)) return null; const A = Object.assign(this.blank(), j); if (!int(A.b, 0, MAXB)) A.b = Math.max(0, Math.min(MAXB, Math.floor(+A.b) || 0)); for (const k of ['fx', 'L', 'sn']) if (!Array.isArray(A[k])) A[k] = []; for (const k of ['ln', 'lc']) if (!OBJ(A[k])) A[k] = {}; for (const k of Object.keys(A.ln)) if (!lnOk(A.ln[k])) delete A.ln[k]; if (!fin(A.ia)) A.ia = 0; return A; } catch (e) { return null; } }
  row(u, A) { return [['a', u], JSON.stringify(A)]; }
  save(u, A) { if (Object.keys(A.ln).length) this.LN.add(u); else this.LN.delete(u); this.put([this.row(u, A)]); }
  has(A) { return !!A && !!A.no; }
  line(A, k, d, x) { A.L.push([this.now(), k, d, A.b, x ? clean(x, 40) : '']); if (A.L.length > this.o.ROWS) A.L.splice(0, A.L.length - this.o.ROWS); }
  add(A, d, k, x) { const n = A.b + d; if (!Number.isInteger(d) || n < 0 || n > MAXB) return false; this.accrue(A); A.b = n; this.line(A, k, d, x); return true; }
  nid() { return this.now().toString(36) + crypto.randomBytes(4).toString('hex'); }
  newNo() { for (let i = 0; i < 50; i++) { const n = '3' + String(crypto.randomInt(1e9)).padStart(9, '0'); if (this.srv.store.leaf(['bank', 'n', n]) === null) return n; } throw new Error('ออกเลขบัญชีไม่ได้'); }
  open1(u, A) { const t = this.now(); A.no = this.newNo(); A.t = A.it = A.ip = A.seen = t; this.cnt.open++; this.put([[['n', A.no], u]]); return A; }
  // ดอกเบี้ยออมทรัพย์คิดทุกวัน เข้าบัญชีปีละสองครั้ง  ฝากประจำครบกำหนดย้ายเข้าออมทรัพย์เอง
  accrue(A) { const t = this.now(); if (!A.it || A.it > t) A.it = t; A.ia += A.b * this.C.sav / 100 * (t - A.it) / YEAR; A.it = t; }
  ripe(A) {
    let ch = false; const t = this.now(); if (!this.has(A)) return false; this.accrue(A); if (t - A.ip >= HALF) { const n = Math.floor(A.ia + 1e-9); A.ip = t; ch = true; if (n > 0) { A.ia -= n; A.b = Math.min(MAXB, A.b + n); this.line(A, 'int', n); } }
    for (const f of A.fx.slice()) if (t >= f.t + f.m * MO) { const i = Math.floor(f.n * f.r / 100 * f.m / 12); A.fx.splice(A.fx.indexOf(f), 1); A.b = Math.min(MAXB, A.b + f.n + i); this.line(A, 'fdm', f.n + i, f.m + ' เดือน ดอกเบี้ย ' + i); ch = true; } return ch;
  }
  // ---------- หนี้ ----------
  due(u, A, on) { // on = เจ้าของอยู่ในเกมตอนนี้
    const t = this.now(), K = Object.keys(A.ln); let ch = false; if (on) { const gap = t - (A.seen || t); if (gap > this.o.AWAY) for (const k of K) A.ln[k].d += gap; if (gap > 60000 || !A.seen) { A.seen = t; ch = true; } } else if (t - (A.seen || t) > this.o.AWAY) return ch;
    for (const k of K) {
      const was = A.ln[k] ? A.ln[k].b + A.ln[k].o : 0;
      const L = A.ln[k]; let g = 0; while (L && A.ln[k] && t >= L.d && g++ < 24) { const i = Math.round(L.b * L.r / 1200), p = Math.min(L.p, L.b + i); L.o += p; L.b -= p - i; L.ip += i; L.d += MO; ch = true; if (A.b < L.o) { L.late++; L.o += this.o.DUN; this.cnt.late++; this.city.push(u, { s: 'bank', e: 'late', k, n: L.late, o: L.o }); } this.coll(u, A, k); }
      if (A.ln[k] && L.o > 0 && A.b > 0) ch = this.coll(u, A, k) || ch; if (A.ln[k] && L.late >= this.o.LATE && k === 'home' && !L.hd) { ch = true; this.hold(u, L, 1); } if (k === 'home' && A.ln[k] && L.b + L.o !== was) this.owe(u, L);
    } return ch;
  }
  coll(u, A, k) { const L = A.ln[k], n = Math.min(A.b, L.o); if (!(n > 0)) return false; A.b -= n; L.o -= n; this.cnt.pay++; this.line(A, k === 'home' ? 'ph' : 'pz', -n); if (!L.o) this.fine(u, L); this.shut(u, A, k); return true; }
  fine(u, L) { L.late = 0; if (L.hd) this.hold(u, L, 0); }
  shut(u, A, k) { const L = A.ln[k]; if (L.b > 0 || L.o > 0) return false; delete A.ln[k]; this.city.push(u, { s: 'bank', e: 'free', k }); if (k === 'home') this.owe(u, L, 0); return true; }
  owe(u, L, n) { if (this.HX) try { this.HX.owe(u, L.ref, n === undefined ? L.b + L.o : n); } catch (e) { this.oops(e); } }
  hold(u, L, v) { L.hd = v; if (v) this.cnt.hold++; if (this.HX) try { this.HX.hold(u, L.ref, v); } catch (e) { this.oops(e); } this.city.push(u, { s: 'bank', e: 'hold', v, n: L.n }); }
  inst(n, r, m) { const i = r / 1200; return Math.ceil(i > 0 ? n * i / (1 - Math.pow(1 + i, -m)) : n / m); }
  // รายได้จากการทำงานต่อเดือนของเมือง เฉลี่ยจากสมุดเงิน 7 วันจริง  และยอด 30 วันจริงไว้คิดเพดานโอน
  income(u) {
    const t = this.now(), c = this.IC.get(u); if (c && t - c.t < 30000) return c; const o = { t, m: 0, d30: 0 }, M = this.srv.S.money; try { if (M && M.on) for (const r of M.db.prepare("SELECT t,w,d FROM led WHERE uid=? AND t>? AND r='' AND w LIKE 'm%' ORDER BY id DESC LIMIT 40000").all(u, t - 30 * DAY)) { const k = r.w.split(',')[0], R = M.R[k]; if (!JOB.has(k) && !(R && R[2] && R[2].job)) continue; const d = M.K.zero(); M.K.read(d, r.d); const v = +d[6] || 0; if (!(v > 0)) continue; o.d30 += v; if (t - r.t < 7 * DAY) o.m += v; } } catch (e) { this.oops(e); } o.m = Math.floor(o.m / (7 * DAY / MO)); if (this.IC.size > 2000) this.IC.clear(); this.IC.set(u, o); return o;
  }
  debt(A) { let n = 0; for (const k of Object.keys(A.ln)) n += A.ln[k].p; return n; }
  quote(u, A, k, n, m, h) {
    const C = this.C; if (!C[k === 'home' ? 'lh' : 'lz']) return { w: 'shut' }; if (!own(TERM, k)) return { w: 'term' }; if (m === undefined && n === undefined) m = TERM[k][TERM[k].length - 1]; if (!TERM[k].includes(m)) return { w: 'term' }; if (!this.has(A)) return { w: 'acc' }; if (A.ln[k]) return { w: 'had' }; if (Object.values(A.ln).some(x => x.o > 0)) return { w: 'late' };
    const inc = this.income(u).m, room = Math.max(0, Math.floor(inc * C.dsr / 100) - this.debt(A)), r = C[k], f = this.inst(1e6, r, m) / 1e6; let max = Math.floor(room / f / 1000) * 1000, D = null; if (k === 'home') { if (!A.rg) return { w: 'reg' }; const Ds = this.HX ? this.HX.deal(u) : []; D = Ds.find(x => x.ref === h) || (h === undefined ? Ds[0] : null); if (!D) return { w: 'deal' }; max = Math.min(max, Math.floor(D.price * C.ltv / 100)); if (n === undefined) return { ok: 1, max, r, inc, D, Ds, n: D.left, p: this.inst(D.left, r, m), can: D.left <= max ? 1 : 0 }; if (n !== D.left) return { w: 'left', n: D.left }; } else { if (this.srv.S.biz && this.srv.S.biz.has && !this.srv.S.biz.has(u)) return { w: 'biz' }; max = Math.min(max, C.max, inc * 5); }
    max = Math.max(0, Math.floor(max)); if (n === undefined) return { ok: 1, max, r, inc, D }; if (!int(n, 5000, MAXB)) return { w: 'min' }; if (n > max) return { w: 'over', max, inc }; return { ok: 1, max, r, inc, D, n, m, p: this.inst(n, r, m) };
  }
  lend(u, A, k, n, m, h) {
    if (!int(n, 5000, MAXB)) return { w: 'min' }; /* B408-01 ไม่บอกจำนวน = ถามวงเงิน ไม่ใช่กู้ เดิมได้หนี้ที่ไม่มียอด แล้วเพดานรายได้ของการกู้ครั้งต่อไปไม่ทำงาน */ const q = this.quote(u, A, k, n, m, h); if (!q.ok) return q; const t = this.now(), L = { n: q.D ? clean(q.D.n, 40) : 'ธุรกิจ', ref: q.D ? q.D.ref : '', a: n, b: n, r: q.r, m, p: q.p, d: t + MO, o: 0, late: 0, ip: 0, t };
    if (k === 'home') { const v = this.HX.funded(u, L.ref, n); if (v !== true) return { w: typeof v === 'string' ? v : 'deal' }; const B = this.acc(u) || A; B.ln.home = L; this.line(B, 'lh', 0, L.n); this.save(u, B); } else { A.ln.biz = L; this.add(A, n, 'lz'); this.save(u, A); } this.cnt.loan++; return { ok: 1, p: L.p, m };
  }
  // ---------- ระบบอื่นเรียก (บ้าน ธุรกิจ) คืนจริงเมื่อสำเร็จ  ตัดหรือเติมบัญชีในเซิร์ฟเวอร์เอง ไม่ผ่านเงินสด ----------
  bal(u) { const A = this.acc(u); return this.has(A) ? A.b : -1; }
  take(u, n, why) { const A = this.acc(u); if (!this.has(A) || A.frz || !int(n, 1, MAXB) || A.b < n || !this.add(A, -n, 'out', why)) return false; this.save(u, A); this.chg(u); return true; }
  give(u, n, why) { const A = this.acc(u); if (!this.has(A) || !int(n, 1, MAXB) || !this.add(A, n, 'in', why)) return false; this.due(u, A, false); this.save(u, A); this.chg(u); return true; }
  chg(u) { const A = this.acc(u); this.city.push(u, { s: 'bank', e: 'chg', b: A ? A.b : 0 }); }
  // ---------- ใบแจ้งจ่ายที่จ่ายแล้ว (cap.js เรียกครั้งเดียวต่อใบ)  คืนอย่างอื่นที่ไม่ใช่จริง = คืนเงินเต็มจำนวน ----------
  paid(u, d, amt, id) {
    if (!OBJ(d)) return 'รายการฝากไม่ถูกต้อง'; const A = this.acc(u) || this.blank();
    if (d.t === 'dep') { if (!this.has(A)) this.open1(u, A); if (!this.add(A, amt, 'dep')) return 'บัญชีรับเงินเพิ่มไม่ได้'; this.due(u, A, true); this.save(u, A); this.cnt.dep++; this.city.push(u, { s: 'bank', e: 'dep', n: amt, b: A.b, no: A.no }); return true; }
    if (d.t === 'lic') { const q = LIC[d.k]; if (!q) return 'ใบขับขี่ไม่ถูกต้อง'; const t = this.now(), from = d.k.endsWith('5') ? Math.max(t, A.lc[q[0]] || 0) : t; A.lc[q[0]] = from + q[1] * YEAR; this.save(u, A); this.city.push(u, { s: 'bank', e: 'lic', k: q[0], t: A.lc[q[0]] }); return true; }
    if (d.t === 'let') { if (!this.post(d.to, { k: 'let', f: u, n: this.city.name(u), x: clean(d.x, 300), v: this.now() + (d.m ? this.o.EMS : this.o.LET) })) return 'ตู้จดหมายของผู้รับเต็ม'; this.cnt.let++; this.city.push(u, { s: 'bank', e: 'let' }); return true; }
    if (d.t === 'mo') { const n = amt - this.moFee(d.n); if (this.C.lim && n > this.room(u, A)) return 'ส่งธนาณัติเกินเพดาน'; if (n !== d.n || !this.post(d.to, { k: 'mo', f: u, n: this.city.name(u), a: d.n, v: this.now() + this.o.EMS })) return 'ส่งธนาณัติไม่สำเร็จ'; this.sent(A, n); this.save(u, A); this.cnt.mo++; this.city.push(u, { s: 'bank', e: 'mo', n: d.n }); return true; } return 'รายการไม่ถูกต้อง';
  }
  moFee(n) { return FEE.mo * Math.max(1, Math.ceil(n / 5000)); }
  // ---------- ไปรษณีย์ ----------
  mail(u, id) { const s = this.srv.store.leaf(['bank', 'm', u, id]); if (typeof s !== 'string') return null; try { const r = JSON.parse(s); return OBJ(r) && r.v > 0 ? r : null; } catch (e) { return null; } }
  mails(u) { const L = []; for (const id of this.srv.store.keys(['bank', 'm', u]) || []) { const r = this.mail(u, id); if (r) L.push([id, r]); } return L.sort((a, b) => b[1].v - a[1].v); }
  post(to, r) { if (!UID.test(to || '') || this.mails(to).length >= this.o.MAIL * (r.k === 'let' ? 1 : 2)) return false; const id = this.nid(); this.put([[['m', to, id], JSON.stringify(r)]]); this.W.set(id, [to, r.v]); return true; }
  pal(u, to) { const F = this.srv.S.friends; if (!F) return 'off'; if (typeof to !== 'string' || !UID.test(to) || to === u) return 'who'; return F.row(u).f[to] && F.row(to).f[u] ? '' : 'pal'; }
  // ---------- คำสั่งจากเกม ----------
  me(u, A) { const t = this.now(), has = this.has(A), C = this.C; return { ok: 1, no: has ? A.no : '', b: has ? A.b : 0, ia: has ? Math.floor(A.ia) : 0, fx: A.fx.map(f => [f.id, f.n, f.m, f.r, f.t + f.m * MO]), ln: Object.keys(A.ln).map(k => { const L = A.ln[k]; return [k, L.n, L.b, L.p, L.d, L.o, L.late, L.m, L.r]; }), frz: A.frz ? 1 : 0, rg: A.rg, lc: A.lc, C, own: this.city.isOwner(u) ? 1 : 0, t, ml: this.mails(u).filter(x => x[1].v <= t).length, h: this.HX ? 1 : 0 }; }
  op(c, m, u) {
    const a = m.a, C = this.C, t = this.now(); if (this.srv.store.leaf(['ban', u]) !== null) return { w: 'ban' }; const A = this.acc(u) || this.blank(), has = this.has(A); let ch = this.ripe(A); ch = this.due(u, A, true) || ch; if (ch && (has || A.rg)) this.save(u, A);
    if (!C.bk && (a === 'dep' || a === 'fd' || a === 'send' || a === 'quote' || a === 'loan')) return { w: 'shut' };
    if (a === 'me') return this.me(u, A); if (a === 'book') return has ? { ok: 1, b: A.b, L: A.L.slice(-30).reverse() } : { w: 'acc' };
    if (a === 'dep') { if (!int(m.n, 1, 1e9)) return { w: 'bad' }; if (!has && !C.open) return { w: 'shut' }; if (!has && m.n < this.o.MINOPEN) return { w: 'min', n: this.o.MINOPEN }; if (!this.cap) return { w: 'off' }; if (A.b + m.n > MAXB) return { w: 'bad' }; const r = this.cap.bill(u, 'bank', m.n, { t: 'dep' }); return r.ok ? { ok: 1, id: r.id, n: m.n } : r; }
    if (a === 'reg') { if (A.rg) return { ok: 1, rg: A.rg, was: 1 }; A.rg = t; this.save(u, A); return { ok: 1, rg: t }; }
    if (a === 'lic') { const q = own(LIC, m.k) ? LIC[m.k] : null; if (!q) return { w: 'bad' }; const e = A.lc[q[0]] || 0; if (m.k.endsWith('5') ? !e : e > t) return { w: m.k.endsWith('5') ? 'nol' : 'hasl', t: e }; if (!m.k.endsWith('5') && !(m.sc >= 45 && m.sc <= 50)) return { w: 'fail' }; const r = this.cap ? this.cap.bill(u, 'bank', FEE[m.k], { t: 'lic', k: m.k }) : { w: 'off' }; return r.ok ? { ok: 1, id: r.id, n: FEE[m.k] } : r; }
    if (a === 'let') { if (!C.post) return { w: 'shut' }; const w = this.pal(u, m.to), x = clean(m.x, 300); if (w) return { w }; if (!x) return { w: 'bad' }; if (this.mails(m.to).length >= this.o.MAIL) return { w: 'box' }; const n = m.m ? FEE.ems : FEE.let, r = this.cap ? this.cap.bill(u, 'bank', n, { t: 'let', to: m.to, x, m: m.m ? 1 : 0 }) : { w: 'off' }; return r.ok ? { ok: 1, id: r.id, n } : r; }
    if (a === 'mo') { if (!C.post) return { w: 'shut' }; const w = this.pal(u, m.to); if (w) return { w }; if (!int(m.n, 1, this.o.MOMAX)) return { w: 'bad' }; const q = this.room(u, A); if (C.lim && m.n > q) return { w: 'lim', n: q }; const n = m.n + this.moFee(m.n), r = this.cap ? this.cap.bill(u, 'bank', n, { t: 'mo', to: m.to, n: m.n }) : { w: 'off' }; return r.ok ? { ok: 1, id: r.id, n } : r; }
    if (a === 'mail') { const L = this.mails(u); return { ok: 1, L: L.filter(x => x[1].v <= t).map(([id, r]) => [id, r.k, r.n, r.k === 'mo' ? r.a : r.x, r.v, r.s ? 1 : 0]), way: L.filter(x => x[1].v > t).length }; }
    if (a === 'mgot') { const r = typeof m.id === 'string' && /^[a-z0-9]{8,40}$/.test(m.id) ? this.mail(u, m.id) : null; if (!r || r.v > t) return { w: 'who' }; if (r.k === 'let') { if (m.del) this.put([[['m', u, m.id], null]]); else if (!r.s) { r.s = 1; this.put([[['m', u, m.id], JSON.stringify(r)]]); } return { ok: 1 }; } if (!this.cap || !this.cap.ready()) return { w: 'off' }; this.put([[['m', u, m.id], null]]); this.W.delete(m.id); this.cap.pay(u, 'bank', r.a, 'ธนาณัติจาก ' + r.n); return { ok: 1, n: r.a }; }
    if (a === 'cfg' || a === 'sum' || a === 'frz') return this.city.isOwner(u) ? this.boss(a, m) : { w: 'no' };
    if (!has) return { w: 'acc' }; if (A.frz && !['pay', 'quote', 'who'].includes(a)) return { w: 'frz' };
    if (a === 'wd') { if (!int(m.n, 1, 1e9)) return { w: 'bad' }; if (m.n > A.b) return { w: 'low', b: A.b }; if (!this.cap || !this.cap.ready()) return { w: 'off' }; this.add(A, -m.n, 'wd'); this.save(u, A); this.cap.pay(u, 'bank', m.n, 'ถอนเงินจากธนาคาร'); this.cnt.wd++; return { ok: 1, b: A.b, n: m.n }; }
    if (a === 'who') { const to = typeof m.no === 'string' && /^\d{10}$/.test(m.no) ? this.srv.store.leaf(['bank', 'n', m.no]) : m.to, B = typeof to === 'string' && UID.test(to) ? this.acc(to) : null; return !this.has(B) ? { w: 'noacc' } : to === u ? { w: 'self' } : { ok: 1, to, n: this.city.name(to), no: B.no }; }
    if (a === 'send') { if (!C.tr) return { w: 'shut' }; if (!int(m.n, 1, 1e9)) return { w: 'bad' }; if (m.to === u) return { w: 'self' }; const B = typeof m.to === 'string' && UID.test(m.to) ? this.acc(m.to) : null; if (!this.has(B) || B.frz) return { w: 'noacc' }; if (m.n > A.b) return { w: 'low', b: A.b }; const q = this.room(u, A); if (C.lim && m.n > q) return { w: 'lim', n: q }; const nm = this.city.name(u); if (!this.add(B, m.n, 'tin', nm)) return { w: 'bad' }; this.add(A, -m.n, 'tout', this.city.name(m.to)); this.sent(A, m.n); this.due(m.to, B, false); this.put([this.row(u, A), this.row(m.to, B)]); this.cnt.tr++; this.city.push(m.to, { s: 'bank', e: 'tin', n: m.n, f: nm, b: B.b }); return { ok: 1, b: A.b }; }
    if (a === 'fd') { if (!C.fd) return { w: 'shut' }; if (![3, 6, 12].includes(m.m)) return { w: 'term' }; if (!int(m.n, this.o.MINFD, 1e9)) return { w: 'min', n: this.o.MINFD }; if (m.n > A.b) return { w: 'low', b: A.b }; if (A.fx.length >= this.o.FDN) return { w: 'full' }; const r = C['f' + m.m]; this.add(A, -m.n, 'fd', m.m + ' เดือน'); A.fx.push({ id: this.nid(), n: m.n, m: m.m, r, t }); this.save(u, A); this.cnt.fd++; return { ok: 1, b: A.b, r, i: Math.floor(m.n * r / 100 * m.m / 12) }; }
    if (a === 'fdx') { const f = A.fx.find(x => x.id === m.id); if (!f) return { w: 'who' }; A.fx.splice(A.fx.indexOf(f), 1); this.add(A, f.n, 'fdx'); this.save(u, A); return { ok: 1, b: A.b }; }
    if (a === 'quote') return this.quote(u, A, m.k, m.n, m.m, m.h); if (a === 'loan') return this.lend(u, A, m.k, m.n, m.m, m.h);
    if (a === 'pay') { const L = own(A.ln, m.k) ? A.ln[m.k] : null; if (!L) return { w: 'who' }; const all = L.b + L.o; if (!int(m.n, 1, 1e10)) return { w: 'bad' }; const n = Math.min(m.n, all); if (n > A.b) return { w: 'low', b: A.b }; A.b -= n; const o = Math.min(n, L.o); L.o -= o; L.b -= n - o; if (!L.o) this.fine(u, L); this.line(A, m.k === 'home' ? 'ph' : 'pz', -n); this.cnt.pay++; const z = this.shut(u, A, m.k); if (!z && m.k === 'home') this.owe(u, L); this.save(u, A); return { ok: 1, b: A.b, n, left: z ? 0 : L.b + L.o }; } return { w: 'bad' };
  }
  // โอนได้อีกเท่าไร: ไม่เกินรายได้จากการทำงานและเงินโอนที่ได้รับใน 30 วันจริง และไม่เกินเพดานต่อวัน กันบัญชีใหม่ส่งเงินตั้งต้นมารวมกัน
  room(u, A) { const t = this.now(); A.sn = A.sn.filter(x => Array.isArray(x) && t - x[0] < 30 * DAY).slice(-300); let s = 0, d = 0, g = 0; for (const x of A.sn) { s += x[1]; if (t - x[0] < DAY) d += x[1]; } for (const x of A.L) if (x[1] === 'tin' && t - x[0] < 30 * DAY) g += x[2]; return Math.max(0, Math.floor(Math.min(this.o.TRMAX - d, this.income(u).d30 + g - s))); }
  sent(A, n) { A.sn.push([this.now(), n]); }
  boss(a, m) {
    if (a === 'cfg') { const S = {}; for (const k of Object.keys(CFG)) if (m[k] !== undefined) { const [, x, y] = CFG[k]; if (!fin(m[k]) || m[k] < x || m[k] > y) return { w: 'range', k, x, y }; S[k] = Math.round(m[k] * 1000) / 1000; } if (!Object.keys(S).length) return { w: 'bad' }; Object.assign(this.C, S); this.put(Object.keys(S).map(k => [['cfg', k], S[k]])); return { ok: 1, C: this.C }; }
    if (a === 'frz') { const u = this.srv.store.leaf(['bank', 'n', typeof m.no === 'string' ? m.no : '-']), A = typeof u === 'string' ? this.acc(u) : null; if (!A) return { w: 'noacc' }; A.frz = m.v ? 1 : 0; this.save(u, A); return { ok: 1, n: this.city.name(u), v: A.frz }; }
    const o = { ok: 1, n: 0, b: 0, fd: 0, nh: 0, lh: 0, nz: 0, lz: 0, late: 0 }; for (const u of this.srv.store.keys(['bank', 'a']) || []) { const A = this.acc(u); if (!this.has(A)) continue; o.n++; o.b += A.b; for (const f of A.fx) o.fd += f.n; if (A.ln.home) { o.nh++; o.lh += A.ln.home.b + A.ln.home.o; } if (A.ln.biz) { o.nz++; o.lz += A.ln.biz.b + A.ln.biz.o; } if (Object.values(A.ln).some(x => x.o > 0)) o.late++; } return o;
  }
  // ---------- ตัวเดิน: งวดของคนที่อยู่ในเกม จดหมายถึงแล้ว ของหมดอายุ ----------
  tick() {
    const t = this.now(); this.at = Date.now(); if (this.LN.size && this.at - (this.lnT || 0) > 30000) { this.lnT = this.at; const on = new Set(); for (const c of this.srv.S.conns) if (c.auth && !c.cut && !c.bot && this.LN.has(c.auth.uid)) on.add(c.auth.uid); for (const u of on) { const A = this.acc(u); if (A) { const a = this.ripe(A), b = this.due(u, A, true); if (a || b) this.save(u, A); } } }
    for (const [id, [u, v]] of this.W) if (v <= t) { this.W.delete(id); const r = this.mail(u, id); if (r) this.city.push(u, { s: 'bank', e: 'mail', k: r.k, n: r.n }); }
    if (this.at - (this.swT || 0) > H) { this.swT = this.at; const L = []; for (const u of this.srv.store.keys(['bank', 'm']) || []) for (const [id, r] of this.mails(u)) { if (r.k === 'mo' && !r.rt && t - r.v > this.o.MOKEEP) { if (this.post(r.f, { k: 'mo', f: u, n: 'ธนาณัติที่ไม่มีคนรับ', a: r.a, v: t, rt: 1 })) L.push([['m', u, id], null]); } else if (r.k === 'let' && t - r.v > this.o.LETKEEP) L.push([['m', u, id], null]); if (L.length > 300) break; } if (L.length) this.put(L); }
  }
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); } stop() { clearInterval(this.iv); }
  status() { return Object.assign({ on: this.iv ? 1 : 0, ln: this.LN.size, way: this.W.size, err: this.err }, this.cnt); } warn() { return this.err > 20 ? ['ธนาคารผิดพลาด ' + this.err + ' ครั้ง'] : []; }
  guards(G) {
    G.reg({ id: 'bk_tick', sys: 'ธนาคาร', n: 'ตัวเดินของธนาคารยังเดินอยู่', chk: () => (Date.now() - this.at > this.o.every * 5 + 5000 ? 'ตัวเดินของธนาคารหยุด' : ''), fix: () => this.arm() });
    let e0 = this.err; G.reg({ id: 'bk_cfg', sys: 'ธนาคาร', n: 'อัตราดอกเบี้ยและสวิตช์อยู่ในช่วง และไม่ผิดพลาดซ้ำ', chk: () => { for (const k of Object.keys(CFG)) if (!fin(this.C[k]) || this.C[k] < CFG[k][1] || this.C[k] > CFG[k][2]) return 'ค่าของธนาคารเสีย ' + k; return this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.load(); } });
  }
}
function start(srv, o) { const B = new Bank(srv, o); o.city.join('bank', B); if (srv.S.cap) srv.S.cap.reg('bank', { op: (c, m, u) => B.op(c, m, u), paid: (u, d, amt, id) => B.paid(u, d, amt, id) }); B.arm(); return B; }
module.exports = { Bank, start, CFG, FEE, LIC, TERM, DEF, MO, YEAR };
