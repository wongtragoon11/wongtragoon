'use strict';
// ผู้สุ่มของเซิร์ฟเวอร์ (รอบ 342 งาน 23 กฎสูงสุดข้อหก ขั้น 4 ผู้บงการสั่ง 26 ธ.ค. 2569 13:50): ของตกจากอสูร การหลอม และการจารึก
// เกมบอกแค่ว่าล้มอสูรชนิดไหน หรือหลอมชิ้นไหนชั้นไหน เซิร์ฟเวอร์สุ่มเองด้วยตัวสุ่มของระบบ ตอบผล แล้วจดสิทธิ์ไว้:
//   w  ของและเงินที่ให้ไปแล้วแต่สมุดยังไม่เห็น   สมุดเงินกับสมุดของลงรายการของตกเมื่อไร หักจากนี่ (see)  ไม่มีสิทธิ์ = เครื่องบอกเองว่าได้ = เหตุ rate เดิม ผู้แก้ยอดทำต่อตามสวิตช์เดิม
//   k  อสูรที่ขอสุ่มไปแล้วแต่สมุดขั้นพลังยังไม่เห็นว่าล้ม   ค้างนานผิดปกติ = ขอสุ่มโดยไม่ได้ล้มจริง   การล้มที่เป็นไปไม่ได้มี mobpow.js ดูอยู่
//   ok ใบสำเร็จของการหลอมและจารึก [โอกาส, ใช้หินหลอมไหม] แยกตามชิ้นและชั้น  สมุดค่าพลัง (power-book.js) ต้องเจอใบสำเร็จคู่กับรายการจ่าย ชั้นนั้นจึงเป็นของจริง
//      ใบใช้ได้เมื่อจำนวนครั้งที่ขอไม่เกินจำนวนครั้งที่จ่ายค่าหลอม (att กับ pay) ขอสุ่มซ้ำจนกว่าจะสำเร็จโดยจ่ายครั้งเดียวจึงไม่ได้อะไร
// ส่งซ้ำด้วยเลขเดิมได้คำตอบเดิม (จำสิบนาที)   สองเรื่องแยกขั้นกัน dice ของตก  anvil หลอมกับจารึก: เริ่มคิดคู่เงียบๆ แล้วขึ้นขั้นเอง (stage.js) สั่งเองด้วย TH_DICE หรือช่อง dice กับ anvil ใน judge.json
// บัญชีที่ยังไม่เคยทักด้วยเกมรุ่นที่รู้จักตัวนี้ ไม่ถูกตัดสินในขั้นเงียบ   เซิร์ฟเวอร์ล้มโดยไม่ได้ปิดปกติ หรือตัวนี้เคยถูกปิด = ช่วงหนึ่งชั่วโมงหลังจากนั้นไม่รู้ ไม่ตัดสิน
// ราชันโลกใบเล็ก (pwboss) สุ่มที่เครื่องตามเดิม มี bossjade.js ดูอยู่   ผู้ดูแลไม่ถูกตรวจ   พังเองเมื่อไรตอบว่าปิด เกมเก็บเรื่องไว้ขอใหม่ ไม่มีใครเสียของ   หน้าสถานะมีแต่จำนวน
const crypto = require('crypto'), { BadReq } = require('./core'), { Stage } = require('./stage'), roll = require('../rules/dice-roll');
const MIN = 60000, HR = 60 * MIN, DAY = 24 * HR, REG = 'nmreg', KEEP = '_dice', EPS = 1e-6, CUR = ['$C', '$G', '$sm', '$sh', '$sx'], RID = /^[a-z0-9]{8,24}$/, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v);
const ITEM = new Set(['drop', 'pick', 'kmon', 'kbos', 'kbx', 'mjk', 'mjkb', 'nose', 'pwki']), COIN = new Set(['bd', 'pkc', 'pkg', 'pwkc', 'pwkg']), FG = { prm: 10, prm2: 15, prm3: 20 };
const DEF = { every: 5000, day: 2 * DAY, need: [20000, 100], stall: 7 * DAY, grace: HR, max: 60 /* อสูรต่อคำขอ */, rate: 6, burst: 40 /* คำขอต่อวินาทีต่อบัญชี */, idle: DAY, luck: 3 * MIN };
let buf = null, at = 0; const F = () => { if (!buf || at + 4 > buf.length) { buf = crypto.randomBytes(4096); at = 0; } const v = buf.readUInt32LE(at) / 4294967296; at += 4; return v; };
const KV = 3; // รุ่นของที่จำต่อบัญชี (รอบ 367 ล้างยอดขอสุ่มเก่า  รอบ 377 สิทธิ์รับของมีอายุ)
const WK = 7 * 24 * 3600000, LOC = 20 * 60000; // WK อายุของสิทธิ์รับของหนึ่งรุ่น  LOC ช่วงที่ยังถือว่าเครื่องนั้นสุ่มในเครื่องหลังสายที่ถูกบอกว่าไม่ได้เปิดปิดไป
class Dice {
  // o: { want?, file?, now?, log?, และค่าใน DEF }
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ want: null, file: '', now: Date.now, log: () => { }, F }, DEF, o || {}); this.cnt = { ask: 0, kill: 0, forge: 0, win: 0, again: 0, ok: 0, no: 0, cold: 0, old: 0, ghost: 0, bare: 0, deny: 0, stale: 0, undo: 0, kept: 0, wipe: 0, aged: 0, loc: 0 }; this.SV = new Map(); this.tw = null; this.err = 0; this.lastE = ''; this.off = 0; this.at = this.o.now(); this.A = new Map(); this.load(); }
  load() {
    const st = this.srv.store, adm = L => { try { this.srv.engine.write(null, L, { admin: true }); } catch (e) { this.oops(e); } }, mk = (key, nm, need) => { const p = [REG, '_' + key]; return new Stage({ key, nm, file: this.o.file, want: this.o.want, now: this.o.now, log: this.o.log, day: this.o.day, need, get: () => st.get(p), put: v => adm([{ p, v }]) }); };
    this.X = require('./items').loadRules().X; this.S = { d: mk('dice', 'ผู้สุ่มของตก', this.o.need[0]), a: mk('anvil', 'ผู้สุ่มการหลอม', this.o.need[1]) }; const c = st.leaf([REG, KEEP + 'c']); this.since = c === 1 || c === null ? 0 : this.o.now(); /* 1 = ปิดปกติครั้งก่อน */ this.mark = 0;
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้สุ่มผิดพลาด', this.lastE); }
  mode(k) { return this.off ? 0 : this.S[k].mode; }
  gray() { return this.since > 0 && this.o.now() - this.since < this.o.grace; } // ช่วงที่ไม่รู้ว่าจำครบไหม
  // ที่จำของหนึ่งบัญชี เก็บเป็นข้อความก้อนเดียว
  acct(u) {
    let a = this.A.get(u); if (a) return a; const t = this.srv.store.leaf([REG, KEEP + '_' + u]); if (typeof t === 'string') try { const j = JSON.parse(t); if (OBJ(j) && ['w', 'k', 'ok', 'att', 'pay'].every(f => OBJ(j[f]))) a = j; } catch (e) { } if (!a) a = { kv: KV, h: 0, wo: {}, wr: Math.floor(this.o.now() / WK), lo: 0, w: {}, k: {}, ok: {}, att: {}, pay: {}, sa: 0, su: 0 }; if (!(a.kv >= 2)) { if (Object.keys(a.k).length) { this.cnt.wipe++; a.d = 1; } a.k = {}; } if (a.kv !== KV) { /* รอบ 377: สิทธิ์ที่ค้างมาก่อนมีอายุ ย้ายเป็นรุ่นเก่า หมดเองเมื่อครบรอบ ไม่ลบทันทีเพราะบางชิ้นอาจกำลังรอสมุดลง */ a.wo = OBJ(a.w) ? a.w : {}; a.w = {}; a.wr = Math.floor(this.o.now() / WK); a.kv = KV; a.d = 1; } if (!OBJ(a.wo)) a.wo = {}; if (!Number.isInteger(a.wr)) a.wr = Math.floor(this.o.now() / WK); if (!(a.lo > 0)) a.lo = 0; // ยอดขอสุ่มที่จำไว้ก่อนรอบ 367 รวมคำขอจากหน้าเกมที่หยุดแล้ว ซึ่งไม่ใช่การขอโดยไม่ล้ม ล้างครั้งเดียวต่อบัญชี สิทธิ์รับของและเรื่องหลอมไม่แตะ
    a.r = new Map(); a.t = this.o.now(); a.b = this.o.burst; a.bt = a.t; a.kr = {}; a.kt = {}; a.lt = 0; a.ko = {}; this.A.set(u, a); return a;
  }
  text(a) { return JSON.stringify({ kv: KV, h: a.h, wo: a.wo, wr: a.wr, lo: a.lo, w: a.w, k: a.k, ok: a.ok, att: a.att, pay: a.pay, sa: a.sa, su: a.su }); }
  touch(a) { a.d = 1; a.t = this.o.now(); }
  give(a, id, n) { if (n > 0) { a.w[id] = (a.w[id] || 0) + n; if (this.tw) this.tw[id] = (this.tw[id] || 0) + n; } }
  // ---------- รอบ 367 (B367-03): หน้าเกมที่หยุดไว้แล้วแต่ยังต่อสายอยู่ (บัญชีไปเล่นที่เครื่องอื่น) ----------
  // เกมรุ่นก่อนรอบ 367 หน้าที่หยุดแล้วยังให้ผู้ติดตามล้มอสูรและขอสุ่มต่อ การล้มพวกนั้นไม่มีวันลงเซฟ เดิมจึงถูกนับเป็นขอสุ่มโดยไม่ล้ม (ghost) ทั้งที่ไม่มีใครได้ของ และทำให้หลักฐานของขั้นถูกล้างซ้ำๆ
  // สายที่ถูกแทน = มีสายอื่นของบัญชีเดียวกันเขียนเซฟสำเร็จ หลังเซฟล่าสุดของสายนี้และหลังสายนี้ต่อเข้ามา  หน้าที่ยังเล่นอยู่จริงมีได้หน้าเดียว (เกมหยุดหน้าที่เหลือเอง) จึงไม่มีคนเล่นปกติเข้าเงื่อนไขนี้
  // server.js เรียก saved เมื่อสายเขียนเซฟของบัญชีตัวเองสำเร็จ   ที่จำ SV หายตอนเริ่มบริการใหม่ = ไม่รู้ ถือว่าไม่ถูกแทน นับตามเดิม
  // รอบ 377 (B377-01): สิทธิ์รับของมีสองรุ่น w รุ่นนี้ wo รุ่นก่อน ครบ WK แล้วรุ่นก่อนหมดอายุ รุ่นนี้กลายเป็นรุ่นก่อน สิทธิ์จึงอยู่ได้ 7 ถึง 14 วัน เดิมไม่มีวันหมด ค้างสะสมได้ไม่จำกัด
  has(a, id) { return (a.wo[id] || 0) + (a.w[id] || 0); }
  take(a, id, n, fresh) { for (const W of fresh ? [a.w, a.wo] : [a.wo, a.w]) { const x = Math.min(n, W[id] || 0); if (x > 0) { W[id] -= x; n -= x; } if (!(W[id] >= EPS)) delete W[id]; if (!(n > 0)) break; } }
  // รอบ 377 (B377-02): เครื่องที่ถูกบอกว่าผู้สุ่มไม่ได้เปิด (ปิดด้วยสวิตช์ ตัวกันปิด หรือเป็นสายที่ถูกแทน) สุ่มในเครื่องต่อจนกว่าจะต่อสายใหม่ ของพวกนั้นไม่มีสิทธิ์บนเซิร์ฟเวอร์โดยชอบ
  // จำที่สาย (c.sdL) สายยังอยู่ = ยังสุ่มในเครื่อง สายปิดแล้วเผื่ออีก LOC ให้เซฟสุดท้ายลงสมุด  เซิร์ฟเวอร์เริ่มใหม่ทุกสายต่อใหม่และทักใหม่เอง
  told(c, a) { c.sdL = 1; if (a) { a.lo = this.o.now(); this.touch(a); } }
  bye(c) { try { const u = c.sdL && c.auth && c.auth.uid; if (u) this.told(c, this.acct(u)); } catch (e) { this.oops(e); } }
  local(u, a) { const now = this.o.now(); for (const c of this.srv.S.conns || []) if (c.sdL && c.auth && c.auth.uid === u) { a.lo = now; return true; } return now - a.lo < LOC; }
  saved(c) { try { const u = c.auth && c.auth.uid; if (!u) return; const t = this.o.now(); c.svT = t; c.sdS = 0; c.sdk = c.sdw = null; if (this.SV.size > 5000) this.SV.clear(); this.SV.set(u, [t, c.id]); } catch (e) { this.oops(e); } }
  stale(c, u) { if (c.sdS) return true; const e = this.SV.get(u); if (!e || e[1] === c.id || !(e[0] > Math.max(c.svT || 0, c.t0 || 0))) return false; c.sdS = 1; return true; }
  // สายที่ถูกแทนและไม่เคยเซฟเลย: คำขอทุกใบของสายนั้นไม่มีวันลงเซฟ ถอนสิทธิ์รับของกับยอดขอสุ่มของมันออก ถอนได้เมื่อสิทธิ์ทุกชิ้นยังไม่ถูกใช้เท่านั้น ถูกใช้ไปแล้วไม่ถอนอะไรเลย ปล่อยให้ตัวจับขอโดยไม่ล้มทำงานตามเดิม
  undo(c, a) { const K = c.sdk, W = c.sdw || {}; c.sdk = c.sdw = null; if (!K) return; for (const id of Object.keys(W)) if (!(this.has(a, id) >= W[id] - 1e-6)) { this.cnt.kept++; return; } for (const id of Object.keys(W)) this.take(a, id, W[id], 1); for (const k of Object.keys(K)) { a.k[k] = Math.max(-200, (a.k[k] || 0) - K[k]); if (!a.k[k]) delete a.k[k]; } this.cnt.undo++; this.touch(a); }
  // ---------- คำขอจากเกม ----------
  //   {h:1} ทัก   {r:เลข, k:[[อสูร, ธง, จำนวน], ...]} ล้มแล้วขอของตก   {r:เลข, f:[ชนิด, ชิ้น, ชั้น, แปะยันต์, หินหลอม]} หลอมหรือจารึก   ตอบ {ok:1,...} หรือ {w:เหตุ}
  op(c, m) {
    const u = c.auth && c.auth.uid; if (!u) throw new BadReq('permission_denied', 'ยังไม่ได้เข้าสู่ระบบ'); if (this.off || !this.S.d.mode) { try { this.told(c, this.acct(u)); } catch (e) { this.oops(e); } return { w: 'off' }; }
    try {
      this.tw = null; const a = this.acct(u), now = this.o.now(); if (m.h === 1) { if (!a.h) a.h = now; if (c.sdL) { c.sdL = 0; a.lo = now; } this.touch(a); return { ok: 1, on: 1 }; } if (this.stale(c, u)) { this.cnt.stale++; this.undo(c, a); this.told(c, a); return { w: 'off' }; } if (typeof m.r !== 'string' || !RID.test(m.r)) return { w: 'bad' };
      const old = a.r.get(m.r); if (old && now - old[0] < 10 * MIN) { this.cnt.again++; return old[1]; } a.b = Math.min(this.o.burst, a.b + (now - a.bt) / 1000 * this.o.rate); a.bt = now; if (a.b < 1) return { w: 'busy' }; a.b--; if (!a.h) a.h = now;
      const v = Array.isArray(m.k) ? this.kills(u, a, m.k, now, c.svT > 0 ? null : c) : Array.isArray(m.f) ? this.forge(a, m.f) : { w: 'bad' }; if (v.ok) { v.r = m.r; for (const [r, x] of a.r) { if (a.r.size < 64 && now - x[0] < 10 * MIN) break; a.r.delete(r); } a.r.set(m.r, [now, v]); this.cnt.ask++; this.touch(a); } return v;
    } catch (e) { this.tw = null; this.oops(e); return { w: 'err' }; }
  }
  kills(u, a, L, now, T) { // T = สายที่ยังไม่เคยเซฟ จดยอดของสายนั้นแยกไว้ด้วย (undo ใช้)
    const X = this.X, out = []; let n = 0; if (!L.length || L.length > this.o.max) return { w: 'bad' }; for (const x of L) { if (!Array.isArray(x) || typeof x[0] !== 'string' || typeof x[1] !== 'string' || !/^l?(m[1-5])?w?n?$/.test(x[1]) || !Number.isInteger(x[2]) || x[2] < 1) return { w: 'bad' }; n += x[2]; if (!own(X.DD, x[0])) return { w: 'mob', u: x[0].slice(0, 20) }; } if (n > this.o.max) return { w: 'bad' }; // ไม่รู้จักอสูรตัวนี้ (เกมใหม่กว่าเซิร์ฟเวอร์) เกมเก็บไว้ขอใหม่
    for (const [k, f, q] of L) {
      const fl = { l: f.includes('l') && this.lucky(u, a, now), z: +(/m(\d)/.exec(f) || [0, 0])[1], w: f.includes('w'), n: f.includes('n') }, dead = a.ko[k] && this.S.d.mode === 2; a.k[k] = (a.k[k] || 0) + q; if (!a.k[k]) delete a.k[k]; /* สมุดเห็นการล้มก่อนคำขอมาถึงได้ */ if (T) { const K = T.sdk || (T.sdk = {}); K[k] = (K[k] || 0) + q; this.tw = T.sdw || (T.sdw = {}); } const w = Math.floor(now / (3 * MIN)), z = a.kr[k] || (a.kr[k] = [w, 0, 0]); if (z[0] !== w) { z[2] = z[0] === w - 1 ? z[1] : 0; z[0] = w; z[1] = 0; } z[1] += q;
      for (let i = 0; i < q; i++) { this.cnt.kill++; const r = dead ? {} : roll(X, k, fl, this.o.F); if (dead) this.cnt.deny++; this.book(a, r); out.push([k, f, r]); }
    } this.tw = null; return { ok: 1, l: out };
  }
  book(a, r) { if (r.g) this.give(a, '$G', r.g); if (r.c) this.give(a, '$C', r.c); for (const f of ['p', 'd', 's', 'j']) if (r[f]) for (const id of Object.keys(r[f])) this.give(a, id, r[f][id]); for (const [c, n] of r.b || []) this.give(a, '$' + c, n); if (r.x) this.give(a, 'xfer22', 1); if (r.n) this.give(a, r.n, 1); if (r.w) { this.give(a, '$G', r.w.g); this.give(a, '$C', r.w.c); for (const id of r.w.i || []) this.give(a, id, 1); } }
  // ธูปดาวโชคลาภต้องเคยจุดจริงตามสมุดของ รายการเพิ่งจุดอาจยังลงสมุดไม่ถึง จึงยอมก่อนไม่เกิน luck
  lucky(u, a, now) {
    if (!a.lq || now - a.lq > 20000) { a.lq = now; let e = 0; try { for (const r of this.srv.S.items.db.prepare("SELECT t,w FROM led WHERE uid=? AND t>? AND w IN ('puse,cluck1','puse,cluck3') ORDER BY id").all(u, now - DAY)) e = Math.max(e, r.t) + (r.w === 'puse,cluck3' ? 3 * HR : HR); } catch (x) { e = now + MIN; } a.le = e; }
    if (now < a.le + MIN) { a.ln = 0; return true; } if (!a.ln) a.ln = now; if (now - a.ln < this.o.luck) return true; this.cnt.bare++; return false;
  }
  // โอกาสคิดที่นี่ทั้งหมด สูตรเดียวกับหน้าหลอมในเกม
  chance(k, id, L, lk, ps) { if (k === 'i') return Math.max(30, 100 - (L - 1) * 9); if (ps === 'cfgsure') return 100; return Math.min(100, Math.min(100, (L <= 3 ? 100 : Math.max(3, Math.round(100 * Math.pow(.86, L - 3)))) + (FG[/^(prm\d?)_/.test(id) ? id.split('_')[0] : ''] || 0)) + (lk ? 15 : 0) + (ps === 'cfg15' ? 15 : 0)); }
  forge(a, f) {
    const [k, id, L, lk, ps] = f; if (!['e', 'i'].includes(k) || !own(this.X.SL, id) || !Number.isInteger(L) || L < 1 || L > (k === 'e' ? 60 : 9) || ![0, 1].includes(lk) || !['', 'cfgsure', 'cfg15', 'cfgsafe'].includes(ps)) return { w: 'bad' };
    const t = k + '.' + id + '.' + L, ch = this.chance(k, id, L, lk, ps), v = this.o.F() * 100 < ch ? 1 : 0; a.att[t] = (a.att[t] || 0) + 1; if (ps) a.sa++; if (v) (a.ok[t] || (a.ok[t] = [])).push([ch / 100, ps ? 1 : 0]); if (a.ok[t] && a.ok[t].length > 40) a.ok[t].shift(); this.cnt.forge++; this.cnt.win += v; return { ok: 1, v, ch };
  }
  // ---------- สมุดลงรายการ ----------
  // money.js เรียกทุกรายการที่ผ่านกติกาอื่นแล้ว  คืนข้อความว่าง หรือ rate พร้อม e.lim สัดส่วนที่มีสิทธิ์จริง
  see(M, u, k, e) {
    if (this.off || !this.S.d.mode) return ''; try {
      const S9 = this.srv.S, p = e.w.split(','); if (M === S9.realm) { if (k === 'kill' && own(this.X.DD, p[1])) { const a = this.acct(u); a.lt = this.o.now(); if (a.h) { a.k[p[1]] = Math.max(-200, (a.k[p[1]] || 0) - e.c); if (!a.k[p[1]]) delete a.k[p[1]]; this.touch(a); } } return ''; }
      if (M === S9.money && (k === 'forge' || k === 'ins') && p[2]) { const a = this.acct(u), t = (k === 'ins' ? 'i.' : 'e.') + p[1] + '.' + p[2]; a.pay[t] = (a.pay[t] || 0) + e.c; this.touch(a); return ''; } if (M === S9.items && k === 'puse' && /^cfg/.test(p[1])) { const a = this.acct(u); a.su += e.c; this.touch(a); return ''; }
      const it = M === S9.items && ITEM.has(k), mo = M === S9.money && COIN.has(k); if (!(it || mo) || !own(this.X.DD, p[1]) || M.isGm(u)) return '';
      const a = this.acct(u), S = this.S.d; if (!a.h && S.mode !== 2) { this.cnt.old++; return ''; } let lim = 1; const bal = mo && (M.get(u) || {}).b, tol = id => (bal ? Math.abs(+bal[CUR.indexOf(id)] || 0) * 5e-16 : 0) + EPS /* เงินระดับหมื่นล้านล้าน เลขทศนิยมของเครื่องปัดเศษ ส่วนต่างคลาดได้หนึ่งสองหน่วย ไม่ใช่โกง */, L = mo ? e.d.map((v, i) => [CUR[i], v]) : Object.keys(e.d).map(id => [id, e.d[id]]);
      for (const [id, v] of L) { if (!(v > 0) || !id) continue; const have = this.has(a, id), use = Math.min(have, v); if (use) this.take(a, id, use); if (v > have + tol(id)) lim = Math.min(lim, have / v); } this.touch(a); if (!S.t0) { S.t0 = S.since = this.o.now(); S.c = 0; }
      if (lim === 1) { this.cnt.ok++; S.hit(u); return ''; } if (this.gray() || (a.h && this.o.now() - a.h < 10 * MIN)) { this.cnt.cold++; return ''; } if (this.local(u, a)) { this.cnt.loc++; return ''; } /* เครื่องนั้นถูกบอกว่าผู้สุ่มไม่ได้เปิด จึงสุ่มในเครื่องตามกติกา ไม่ใช่ของที่ไม่มีสิทธิ์ (B377-02) */ this.cnt.no++; S.bad(u, S.on > 0 || this.o.now() - S.t0 >= this.o.stall); if (S.mode !== 2) return ''; e.lim = lim; return 'rate';
    } catch (e9) { this.oops(e9); return ''; }
  }
  // ---------- สมุดค่าพลังถาม ----------  t เช่น e.sw_iron.7
  hard(u) { return this.mode('a') === 2 && !this.gray(); }
  ripe(a, t) { return (a.att[t] || 0) <= (a.pay[t] || 0) ? (a.ok[t] || []).filter(x => !x[1] || a.sa <= a.su) : []; }
  count(u, t) { try { return this.ripe(this.acct(u), t).length; } catch (e) { this.oops(e); return 99; } }
  // ชั้นที่ขึ้นหนึ่งชั้นใช้ใบสำเร็จหนึ่งใบ  p โอกาสสูงสุดตามวัตถุดิบที่เสียจริง ใบที่อ้างโอกาสสูงกว่านั้นใช้ไม่ได้
  eat(u, t, p) {
    try {
      const a = this.acct(u), S = this.S.a; if (!S.mode || this.off) return; if (!a.h && S.mode !== 2) { this.cnt.old++; return; } const L = this.ripe(a, t).filter(x => x[0] <= p + (x[1] ? 1 : 0) + 1e-9).sort((x, y) => y[0] - x[0]); if (!S.t0) { S.t0 = S.since = this.o.now(); S.c = 0; }
      if (L.length) { a.ok[t].splice(a.ok[t].indexOf(L[0]), 1); if (!a.ok[t].length) delete a.ok[t]; this.touch(a); this.cnt.ok++; S.hit(u); return; } if (this.gray() || this.o.now() - a.h < 20 * MIN || (a.att[t] || 0) > (a.pay[t] || 0)) { this.cnt.cold++; return; } this.cnt.no++; S.bad(u, S.on > 0 || this.o.now() - S.t0 >= this.o.stall);
    } catch (e) { this.oops(e); }
  }
  even(u) { const a = this.A.get(u); if (a) { a.att = {}; a.pay = {}; a.sa = a.su = 0; this.touch(a); } } // สมุดของคนนี้ขาดช่วง นับครั้งที่จ่ายไม่ครบแล้ว เริ่มนับใหม่
  // ---------- ตัวเดิน ----------
  tick() {
    const now = this.at = this.o.now(), L = [], dayN = Math.floor(now / DAY); if (!this.mark && this.A.size) { this.mark = 1; /* เขียนเมื่อมีคนใช้งานจริงแล้วเท่านั้น เครื่องมือย้ายเซิร์ฟเวอร์เปิดโปรแกรมลองแล้วไฟล์ฐานข้อมูลต้องไม่เปลี่ยน (B316-08 เกิดซ้ำเป็น B342-03) */ L.push({ p: [REG, KEEP + 'c'], v: 2 }); }
    for (const [u, a] of this.A) {
      for (const k of Object.keys(a.k)) { const z = a.kr[k] || [0, 0, 0], w = Math.floor(now / (3 * MIN)), near = (z[0] === w ? z[1] + z[2] : z[0] === w - 1 ? z[1] : 0); if (a.k[k] <= 60 + near || !this.shows(u, k)) { delete a.kt[k]; delete a.ko[k]; continue; } const t = a.kt[k] || (a.kt[k] = [now, a.lt]); if (!a.ko[k] && now - t[0] > 15 * MIN && a.lt > t[0] + MIN) { a.ko[k] = 1; this.cnt.ghost++; if (!this.gray()) this.S.d.bad(u, this.S.d.on > 0 || now - this.S.d.t0 >= this.o.stall); } }
      const wk = Math.floor(now / WK); if (a.wr !== wk) { const far = !(wk - a.wr === 1); /* ข้ามเกินหนึ่งรอบ หรือนาฬิกาถอย ทั้งสองรุ่นเก่าเกินแล้ว */ if (Object.keys(a.wo).length || (far && Object.keys(a.w).length)) this.cnt.aged++; a.wo = far ? {} : a.w; a.w = {}; a.wr = wk; a.d = 1; }
      if (a.dn !== dayN) { if (a.dn) for (const k of Object.keys(a.k)) { a.k[k] = Math.trunc(a.k[k] / 2); if (!a.k[k]) delete a.k[k]; } a.dn = dayN; for (const t of Object.keys(a.pay)) if (!a.ok[t] && (a.att[t] || 0) <= a.pay[t]) { delete a.pay[t]; delete a.att[t]; } }
      if (a.d) { a.d = 0; const v = this.text(a); if (v !== a.v) { a.v = v; L.push({ p: [REG, KEEP + '_' + u], v }); } } else if (now - a.t > this.o.idle) this.A.delete(u);
    }
    if (L.length) this.srv.engine.write(null, L, { admin: true }); for (const k of ['d', 'a']) if (this.S[k].t0) this.S[k].tick(); else this.S[k].pick();
  }
  // แต้มของอสูรตัวนั้นเล็กจนหายไปในแต้มที่สะสมไว้มหาศาล (หรือเต็มขั้น) สมุดขั้นพลังไม่มีแถวให้ดู ห้ามนับว่าไม่ได้ล้ม
  shows(u, k) { const M = this.srv.S.realm, s = M && M.get(u), x = M && M.T && M.T.XP && M.T.XP[k]; const b = s && s.b && Math.max(0, ...Object.values(s.b).map(Number).filter(Number.isFinite)); return !!x && b >= 0 && x > b * 1e-14; }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); try { this.tick(); if (this.mark) this.srv.engine.write(null, [{ p: [REG, KEEP + 'c'], v: 1 }], { admin: true }); } catch (e) { this.oops(e); } }
  // หน้าสถานะ มีแต่จำนวน: d a ขั้นของสองเรื่อง c หลักฐานที่ตรง  ask คำขอ kill อสูร forge win หลอมกับสำเร็จ again ส่งซ้ำ ok ตรงสิทธิ์ no ไม่มีสิทธิ์ cold ไม่รู้ old เกมรุ่นเก่า ghost ขอโดยไม่ล้ม bare อ้างธูป deny ไม่ให้
  status() { return Object.assign({ d: this.mode('d'), a: this.mode('a'), clean: [this.S.d.hours(), this.S.a.hours()], c: [this.S.d.c, this.S.a.c], back: this.S.d.back + this.S.a.back, acc: this.A.size, gray: this.gray() ? 1 : 0, err: this.err }, this.cnt); }
  warn() { return this.err > 20 ? ['ผู้สุ่มผิดพลาด ' + this.err + ' ครั้ง'] : []; }
  test() { const X = this.X; if (!X || !OBJ(X.DD) || Object.keys(X.DD).length < 100) return 'ตารางของตกไม่ครบ'; let i = 0; const g = () => [0, .5, .25, .9][i++ % 4], bad = Object.keys(X.DD).slice(0, 12).find(k => JSON.stringify(roll(X, k, { l: 1, z: 2, w: 1, n: 1 }, g)).includes('null')); return bad ? 'สุ่มของ ' + bad + ' ผิดรูป' : this.chance('e', 'x', 1, 0, '') === 100 && this.chance('e', 'x', 10, 0, '') === 35 && this.chance('i', 'x', 9, 0, '') === 30 ? '' : 'คิดโอกาสผิด'; }
  guards(G) {
    G.reg({ id: 'dice_on', sys: 'ผู้สุ่มของเซิร์ฟเวอร์', n: 'ตัวเดินยังเดินอยู่ ตารางครบ และคิดโอกาสถูก', chk: () => (this.o.now() - this.at > 5 * this.o.every + 10000 ? 'ตัวเดินหยุด' : this.test()), fix: () => { this.X = require('./items').loadRules().X; this.arm(); this.tick(); }, off: () => { this.off = 1; }, on: () => { this.off = 0; this.since = this.o.now(); } });
    let e0 = this.err; G.reg({ id: 'dice_mem', sys: 'ผู้สุ่มของเซิร์ฟเวอร์', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่เสียไม่โต', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : !(this.A instanceof Map) || this.A.size > 5000 ? 'ที่จำไว้เสียหรือโตเกิน' : ''), fix: () => { e0 = this.err; this.A = new Map(); this.since = this.o.now(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.since = this.o.now(); } });
  }
}
function start(srv, o) { const D = new Dice(srv, o); srv.S.dice = D; D.arm(); return D; }
module.exports = { Dice, start, DEF, F };
