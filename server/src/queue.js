'use strict';
// ระบบคิวกลางของเมืองหลวง (รอบ 381): ตู้กดคิว เรียกหมายเลขกับช่อง ไม่มาถูกข้าม ใช้ตัวเดียวทุกที่ (ธนาคาร โรงพยาบาล เขต ที่ดิน ขนส่ง ไปรษณีย์ ร้านอาหาร)
// เซิร์ฟเวอร์เดินคิวเอง ทุกคนในอาคารหลังเดียวกันจึงเห็นแถวเดียวกันและได้ยินเรียกหมายเลขเดียวกันพร้อมกัน เครื่องผู้เล่นบอกแค่ว่า เข้ามา กดคิว ถึงช่องแล้ว เสร็จแล้ว ออกไป
// คนในแถวที่ไม่ใช่ผู้เล่นคือคนในเมือง ส่งเป็นเลข h ทุกเครื่องแปลงเป็นชื่อคนเดียวกัน (queueSystem.js)   ช่องบริการของแต่ละที่อยู่ที่ server/rules/queue-kinds.json
// เดินเฉพาะหลังที่มีผู้เล่นอยู่ ไม่มีคนเกิน IDLE ลืมทั้งหลัง จึงไม่โตตามจำนวนหลังในเมือง   คนหนึ่งถือคิวได้ทีละหนึ่งที่
// เรื่องที่ส่งเองห้ามมีช่องชื่อ i (ตัวเชื่อมใช้ i เป็นเลขคำถาม ข้อความจะถูกกลืน B381-01)
// คิวอยู่ในหน่วยความจำอย่างเดียว เซิร์ฟเวอร์เริ่มใหม่ เกมถือหมายเลขเดิมมาบอก (re) ได้หมายเลขใหม่ตรงตำแหน่งเดิม เฉพาะสามนาทีแรกหลังเริ่ม
const KINDS = require('../rules/queue-kinds.json');
const KID = /^[A-Za-z0-9_:.-]{1,40}$/, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const DEF = { every: 500, NO: 200, MAXB: 300, MAXT: 60, IDLE: 60000, GONE: 45000, KEEP: 90000, CALL: 20000, CALLS: 3, WALK: 5000, GAP: 1500, BUSY: 300000, RE: 180000 };
class Queue {
  constructor(srv, o) { this.srv = srv; this.city = o.city; this.o = Object.assign({ log: () => { } }, DEF, o); this.B = new Map(); this.U = new Map(); this.cnt = { take: 0, call: 0, skip: 0, serve: 0, npc: 0 }; this.err = 0; this.lastE = ''; this.at = Date.now(); this.t0 = Date.now(); this.r = 0; this.F = this.o.F || Math.random; }
  now() { return this.o.clk ? this.o.clk() : Date.now(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ระบบคิวผิดพลาด', this.lastE); }
  rnd(a, b) { return a + this.F() * (b - a); }
  // ชั่วโมงของนาฬิกาเมือง (1 ชั่วโมงจริง = 1 วัน ต้นชั่วโมงคือเที่ยงคืน) กลางวันคนเยอะ กลางคืนคนน้อย
  load() { const h = (this.city.now() % 3600000) / 150000; return h >= 7 && h < 18 ? 1 : h >= 18 && h < 22 ? .6 : .3; }
  npc() { this.cnt.npc++; return Math.floor(this.F() * 1e6); }
  next(b) { b.no = b.no % this.o.NO + 1; while (b.T.some(t => t.no === b.no) || b.W.some(w => w.cur && w.cur.no === b.no)) b.no = b.no % this.o.NO + 1; return b.no; }
  make(kid, kind) {
    const K = KINDS[kind], now = this.now(), b = { kid, kind, K, no: Math.floor(this.city.now() / 24000) % this.o.NO, T: [], W: [], M: new Map(), t: now, arr: {} }; let n = 0; for (const s of Object.keys(K.sv)) n = Math.max(n, ...K.sv[s].w);
    for (let i = 1; i <= n; i++) b.W.push({ i, sv: Object.keys(K.sv).filter(s => K.sv[s].w.includes(i)), cur: null, st: '', end: now }); const L = this.load();
    for (const s of Object.keys(K.sv)) { const q = K.sv[s]; for (const i of q.w) if (this.F() < .25 + L * .75) { const w = b.W[i - 1]; w.cur = { no: this.next(b), sv: s, u: null, h: this.npc(), t: now - 60000 }; w.st = 'serve'; w.end = now + this.rnd(3, q.s) * 1000; } }
    for (const s of Object.keys(K.sv)) { const n = Math.round(this.rnd(1.6, 3.6) * L * K.sv[s].w.length / 2 + .2); for (let k = 0; k < n; k++) b.T.push({ no: this.next(b), sv: s, u: null, h: this.npc(), t: now - 50000 + b.T.length }); b.arr[s] = now + this.rnd(8, 25) * 1000; }
    return b;
  }
  get(kid, kind) { let b = this.B.get(kid); if (!b) { if (this.B.size >= this.o.MAXB) { let old = null; for (const x of this.B.values()) if (!x.M.size && (!old || x.t < old.t)) old = x; if (!old) return null; this.drop(old); } this.B.set(kid, b = this.make(kid, kind)); } return b.kind === kind ? b : null; }
  drop(b) { for (const t of b.T) if (t.u) this.U.delete(t.u); for (const w of b.W) if (w.cur && w.cur.u) this.U.delete(w.cur.u); this.B.delete(b.kid); }
  tell(b, m, only) { const s = Object.assign({ s: 'queue', k: b.kid }, m); if (only) return this.city.push(only, s); for (const u of b.M.keys()) this.city.push(u, s); return 0; }
  ahead(b, t) { const W = b.K.sv[t.sv].w; return b.T.filter(x => x !== t && x.t < t.t && b.K.sv[x.sv].w.some(i => W.includes(i))).length; }
  // ของคนนี้: {no, sv, n คนข้างหน้า} หรือ {no, sv, w ช่องที่เรียก, st}
  mine(u) { const k = this.U.get(u), b = k && this.B.get(k); if (!b) return null; const t = b.T.find(x => x.u === u); if (t) return { k, no: t.no, sv: t.sv, n: this.ahead(b, t) }; const w = b.W.find(x => x.cur && x.cur.u === u); return w ? { k, no: w.cur.no, sv: w.cur.sv, w: w.i, st: w.st } : null; }
  view(b) { const who = t => (t.u ? { n: this.city.name(t.u) } : { h: t.h }); return { T: b.T.slice().sort((x, y) => x.t - y.t).slice(0, 30).map(t => Object.assign({ no: t.no, sv: t.sv }, who(t))), W: b.W.map(w => (w.cur ? Object.assign({ i: w.i, no: w.cur.no, st: w.st }, who(w.cur)) : { i: w.i })) }; }
  stamp(b) { return (b.lt = Math.max(this.now(), (b.lt || 0) + .01)); } // กดพร้อมกันในมิลลิวินาทีเดียวก็มีลำดับ
  take(b, u, sv, t) { const k = { no: this.next(b), sv, u, h: 0, t: t || this.stamp(b), p: -1 }; b.T.push(k); this.U.set(u, b.kid); this.cnt.take++; return k; }
  quit(u) { const k = this.U.get(u), b = k && this.B.get(k); this.U.delete(u); if (!b) return false; const n = b.T.length; b.T = b.T.filter(t => t.u !== u); let hit = b.T.length !== n; for (const w of b.W) if (w.cur && w.cur.u === u) { this.free(w); hit = true; } return hit; }
  free(w) { if (w.cur && w.cur.u) this.U.delete(w.cur.u); w.cur = null; w.st = ''; w.end = this.now() + this.o.GAP; }
  op(c, m, u) {
    const a = m.a, now = this.now(); if (a === 'quit') return { ok: 1, was: this.quit(u) ? 1 : 0 }; if (a === 'me') return { ok: 1, me: this.mine(u) }; { const K = this.srv.S.bank; if (K && K.C && K.C.q === 0) return { w: 'none' }; } // เจ้าของเกมปิดคิวทั้งเมืองจาก F6
    if (typeof m.k !== 'string' || !KID.test(m.k)) return { w: 'bad' }; if (a === 'out') { const b = this.B.get(m.k); if (b) { b.M.delete(u); const t = b.T.find(x => x.u === u); if (t) t.out = now; for (const w of b.W) if (w.cur && w.cur.u === u && w.st === 'serve') this.free(w); } return { ok: 1 }; }
    if (!own(KINDS, m.q)) return { w: 'kind' }; const b = this.get(m.k, m.q); if (!b) return { w: 'full' };
    b.M.set(u, now); b.t = now; for (const t of b.T) if (t.u === u) t.out = 0;
    if (a === 'in') { const r = m.re; if (!this.U.has(u) && r && typeof r === 'object' && own(b.K.sv, r.sv) && Number.isInteger(r.n) && r.n >= 0 && now - this.t0 < this.o.RE && b.T.length < this.o.MAXT) { const W = b.K.sv[r.sv].w, L = b.T.filter(x => b.K.sv[x.sv].w.some(i => W.includes(i))).sort((x, y) => x.t - y.t); this.take(b, u, r.sv, L.length > r.n ? L[r.n].t - .5 : now); } return Object.assign({ ok: 1, me: this.mine(u) }, this.view(b)); }
    if (a === 'see') return Object.assign({ ok: 1, me: this.mine(u) }, this.view(b));
    if (a === 'take') { if (!own(b.K.sv, m.sv)) return { w: 'sv' }; const q = this.mine(u); if (q) return { w: 'have', me: q }; this.U.delete(u); if (b.T.length >= this.o.MAXT) return { w: 'full' }; this.take(b, u, m.sv); return { ok: 1, me: this.mine(u) }; }
    if (a === 'at') { const w = b.W[m.w - 1], me = this.mine(u); if (!w) return { w: 'bad' }; if (!me || me.k !== b.kid) return { w: 'noq' }; if (!w.cur || w.cur.u !== u) return { w: me.w ? 'other' : 'wait', me }; if (w.st === 'call') { w.st = 'serve'; this.cnt.serve++; this.tell(b, { e: 'srv', w: w.i, no: w.cur.no }); } w.end = now + this.o.BUSY; return { ok: 1, me: this.mine(u) }; }
    if (a === 'act') { if (typeof m.f !== 'string' || !/^[a-z]{2,4}$/.test(m.f) || !Number.isFinite(m.x) || !Number.isFinite(m.y)) return { w: 'bad' }; const o = { s: 'queue', k: b.kid, e: 'act', f: m.f, x: m.x, y: m.y }; for (const v of b.M.keys()) if (v !== u) this.city.push(v, o); return { ok: 1 }; } // เสียงของสิ่งที่ผู้เล่นทำ ถึงทุกคนในหลังเดียวกัน
    if (a === 'end') { for (const w of b.W) if (w.cur && w.cur.u === u) this.free(w); return { ok: 1 }; } return { w: 'bad' };
  }
  call(b, w, t) { w.cur = t; w.st = 'call'; w.n = 1; w.ct = this.now(); w.end = t.u ? Infinity : this.now() + this.o.WALK; this.cnt.call++; this.say(b, w); }
  say(b, w) { const t = w.cur; this.tell(b, t.u ? { e: 'call', no: t.no, w: w.i, sv: t.sv, n: this.city.name(t.u), c: w.n } : { e: 'call', no: t.no, w: w.i, sv: t.sv, h: t.h, c: w.n }); if (t.u) { this.tell(b, { e: 'me', no: t.no, w: w.i, sv: t.sv, c: w.n }, t.u); } }
  step(b, now) {
    for (const [u, t] of b.M) if (now - t > this.o.GONE) { b.M.delete(u); const k = b.T.find(x => x.u === u); if (k) k.out = now; }
    for (const t of b.T.slice()) if (t.u && ((t.out && now - t.out > this.o.KEEP) || (!b.M.has(t.u) && !t.out && !(t.out = now)))) this.quit(t.u);
    for (const w of b.W) {
      if (w.cur && w.st === 'call') { if (w.cur.u) { if (now - w.ct >= this.o.CALL) { if (w.n >= this.o.CALLS) { const u = w.cur.u, no = w.cur.no; this.free(w); this.cnt.skip++; this.tell(b, { e: 'skip', no }, u); } else { w.n++; w.ct = now; this.say(b, w); } } } else if (now >= w.end) { w.st = 'serve'; w.end = now + b.K.sv[w.cur.sv].s * this.rnd(.6, 1.4) * 1000; } }
      else if (w.cur && now >= w.end) { const u = w.cur.u; this.free(w); if (u) this.tell(b, { e: 'over' }, u); }
      if (!w.cur && now >= w.end) { let t = null; for (const x of b.T) if (w.sv.includes(x.sv) && !x.out && (!t || x.t < t.t)) t = x; if (t) { b.T.splice(b.T.indexOf(t), 1); this.call(b, w, t); } }
    }
    const L = this.load(); for (const s of Object.keys(b.K.sv)) if (now >= b.arr[s]) { const q = b.K.sv[s]; b.arr[s] = now + this.rnd(.5, 1.5) * q.s * 1000 / q.w.length / L; if (b.T.filter(t => !t.u && t.sv === s).length < 1 + Math.round(q.w.length * L)) b.T.push({ no: this.next(b), sv: s, u: null, h: this.npc(), t: this.stamp(b) }); }
    for (const t of b.T) if (t.u) { const n = this.ahead(b, t); if (n !== t.p) { t.p = n; this.tell(b, { e: 'pos', no: t.no, n }, t.u); } }
  }
  tick() { const now = this.at = this.now(); for (const b of [...this.B.values()]) { if (b.M.size) b.t = now; if (now - b.t > this.o.IDLE + this.o.KEEP) { this.drop(b); continue; } try { this.step(b, now); } catch (e) { this.oops(e); this.drop(b); } } }
  arm() { clearInterval(this.iv); this.at = this.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  torn() { let n = 0; for (const [u, k] of this.U) { const b = this.B.get(k); if (!b || !(b.T.some(t => t.u === u) || b.W.some(w => w.cur && w.cur.u === u))) n++; } return n; }
  mend() { for (const [u, k] of [...this.U]) { const b = this.B.get(k); if (!b || !(b.T.some(t => t.u === u) || b.W.some(w => w.cur && w.cur.u === u))) this.U.delete(u); } }
  status() { return Object.assign({ on: this.iv ? 1 : 0, b: this.B.size, u: this.U.size, err: this.err }, this.cnt); }
  guards(G) {
    G.reg({ id: 'q_tick', sys: 'คิว', n: 'ตัวเดินคิวยังเดินอยู่', chk: () => (Math.abs(this.now() - this.at) > this.o.every * 10 + 5000 ? 'ตัวเดินคิวหยุด' : ''), fix: () => this.arm() });
    let e0 = this.err; G.reg({ id: 'q_mem', sys: 'คิว', n: 'รายชื่อคนถือคิวตรงกับแถวจริง และไม่ผิดพลาดซ้ำ', chk: () => (this.torn() ? 'รายชื่อคนถือคิวไม่ตรงกับแถว ' + this.torn() : this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.B.size > this.o.MAXB ? 'จำหลังเกินเพดาน' : ''), fix: () => { e0 = this.err; this.mend(); } });
  }
}
function start(srv, o) { const Q = new Queue(srv, o); o.city.join('queue', Q); Q.arm(); return Q; }
module.exports = { Queue, start, KINDS, DEF };
