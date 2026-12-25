'use strict';
// ผู้บังคับคำตัดสินของสมุด (รอบ 330 กฎสูงสุดข้อหก แผนขั้น 5 ผู้บงการสั่ง 26 ธ.ค. 2569 02:31 ให้เซิร์ฟเวอร์ตัดสินทุกอย่าง): ผลของคำตัดสินต้องไม่ขึ้นกับว่าเครื่องผู้เล่นทำตามหรือไม่
//   สมุดเงิน ของ และขั้นพลังสั่งแก้ยอดด้วยเลขที่ใช้ครั้งเดียว (settle.js) เกมทำแล้วจดเลขนั้นในสมุดของเซฟ ตัวนี้ดูเซฟที่เข้ามาระหว่างที่คำสั่งยังค้าง
//   นับว่าไม่ทำตามเมื่อครบทุกข้อ: คำสั่งเป็นการหัก  ส่งซ้ำแล้วอย่างน้อย SENT ครั้ง  เครื่องยังส่งเซฟใหม่เข้ามาโดยไม่มีเลขนั้นอย่างน้อย SAVES ครั้ง  นานเกิน WAIT ของสมุดนั้น  เครื่องที่หยุดไว้หรือจอดับไม่ส่งเซฟ จึงไม่ถูกนับ
//   โหมด 1 คิดคู่ไปเงียบๆ นับอย่างเดียว   โหมด 2 ไม่รับเซฟของบัญชีนั้นจนกว่าเซฟจะมีเลขคำสั่ง แล้วส่งคำสั่งเดิมไปให้ทันที ทำตามเมื่อไรรับเซฟต่อทันที ไม่แบน ไม่ลบอะไร เซฟที่เก็บไว้ไม่ถูกแตะ   โหมด 0 ปิด
//   ขึ้นโหมด 2 เองเมื่อหลักฐานครบ (stage.js) สั่งเองได้ด้วย TH_OBEY หรือช่อง obey ในไฟล์ judge.json
//   ไม่ทำตามพร้อมกันตั้งแต่ MANY บัญชี และตั้งแต่ PART ของบัญชีที่ออนไลน์ = เกมกับเซิร์ฟเวอร์ไม่ตรงกันเอง ไม่ใช่คนโกงพร้อมกัน ปล่อยทุกคนหนึ่งชั่วโมงและเตือนที่หน้าสถานะ (คนโกงสามคนจับมือกันจึงปิดตัวนี้ไม่ได้)   ผู้พัฒนาไม่ถูกตรวจ   ของใช้ร้านหยก (เงินจริง) ไม่อยู่ในตัวนี้
//   สมุดของเล่มนั้นในเซฟไม่เดินเลยตั้งแต่เริ่มดู (ตัวกันในเกมปิดสมุดไว้) = ยังไม่แน่ใจ รอถึง DARK ก่อน เกมที่เปิดใหม่ทำตามได้เองตามปกติ
//   ที่จำไว้อยู่ในหน่วยความจำ เริ่มบริการใหม่แล้วเริ่มนับใหม่จากศูนย์ ไม่มีใครถูกตัดสินจากของที่จำไม่ครบ   พังเองเมื่อไร เซฟผ่านตามเดิม
const { BadReq } = require('./core'), { Stage } = require('./stage');
const BOOK = { mon: 'money', itm: 'items', rlm: 'realm' }, MIN = 60000, REG = ['nmreg', '_obey'];
const DEF = { every: 10000, sent: 6, saves: 5, wait: { mon: 15 * MIN, itm: 15 * MIN, rlm: 90 * MIN }, many: 3, part: .3, rest: 60 * MIN, dark: 360 * MIN }; // ขั้นพลังรอนานกว่า เพราะเกมรอให้รับทัณฑ์จบก่อนจึงทำตาม
const takes = d => Object.values(d || {}).some(v => v < 0);
class Obey {
  // o: { want?, file?, owner?, now?, log?, และค่าใน DEF }
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ want: null, file: '', owner: '', now: Date.now, log: () => { } }, DEF, o || {}); this.cnt = { seen: 0, obey: 0, stop: 0, many: 0 }; this.err = 0; this.lastE = ''; this.off = 0; this.free = 0; this.at = this.o.now(); this.W = new Map(); this.H = new Map(); this.done = -1; this.load();
  }
  load() { const st = this.srv.store; this.S = new Stage({ key: 'obey', nm: 'ผู้บังคับคำตัดสินของสมุด', file: this.o.file, want: this.o.want, now: this.o.now, log: this.o.log, day: 86400000, need: 3, get: () => st.get(REG), put: v => { try { st.apply([{ p: REG, v }]); } catch (e) { this.oops(e); } } }); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้บังคับคำตัดสินผิดพลาด', this.lastE); }
  // คำสั่งหักที่ส่งถึงเกมแล้วและยังไม่มีคำตอบของบัญชีนี้ [[สมุด, คำสั่ง], ...]
  open(u) { const L = []; for (const k of Object.keys(BOOK)) { const M = this.srv.S[BOOK[k]], X = M && M.on && M.fx; if (!X || X.mode !== 2 || X.trip) continue; const w = X.Q.get(u); if (w && w.s && w.s.n >= this.o.sent && takes(w.s.d)) L.push([k, w.s, X]); } return L; }
  // เซฟหนึ่งก้อนของบัญชี u  คืนรายการคำสั่งที่เซฟนี้ไม่มีเลข และเกินเวลาแล้ว
  look(u, js) {
    const now = this.o.now(), L = this.open(u); if (!L.length) { if (this.W.size) this.W.delete(u); if (this.H.size) this.H.delete(u); return null; } this.cnt.seen++;
    let a = this.W.get(u); if (!a) this.W.set(u, a = {}); const out = [], ids = new Set(L.map(x => x[1].id)); for (const id of Object.keys(a)) if (!ids.has(id)) delete a[id];
    for (const [k, s, X] of L) {
      const c = this.cut(k, js), h = this.head(k, c), r = a[s.id] || (a[s.id] = { t: now, n: 0, h, m: 0, f: 0 }); r.n++; if (h !== r.h) r.m = 1;
      if (c.includes('srv,' + s.id) && ++r.f < this.o.saves) continue; // เกมบอกว่าทำแล้ว สมุดเป็นคนตรวจว่าตรงกับที่สั่งจริง ตรงเมื่อไรคำสั่งหายจากรายการเอง บอกแล้วหลายเซฟแต่คำสั่งยังค้าง = ไม่ได้ทำตามที่สั่ง
      if (r.n >= this.o.saves && now - r.t >= (r.m ? this.o.wait[k] : Math.max(this.o.dark, this.o.wait[k]))) out.push([k, s, X]);
    }
    if (out.length) return out; this.H.delete(u); return null;
  }
  cut(k, js) { const c = this.srv.S[BOOK[k]].cut(js); return typeof c === 'string' ? c : ''; } // ข้อความของสมุดเล่ม k ในเซฟ
  head(k, c) { const P = c && c !== '!' ? this.srv.S[BOOK[k]].head(c) : null; return P ? P.ep + ':' + P.n : ''; } // [รอบเปิดเกม:เลขแถวล่าสุด]
  pre(ops, auth) {
    const mode = this.off ? 0 : this.S.mode; if (!mode || !auth || auth.uid === this.o.owner) return ops; let bad = null; const u = auth.uid;
    try {
      const op = ops.find(x => x.p[0] === 'saves' && x.p[1] === u && x.v !== null && (x.p.length === 2 || (x.p.length === 3 && x.p[2] === 'js'))); if (!op) return ops; const js = op.p.length === 2 ? op.v.js : op.v; if (typeof js !== 'string') return ops;
      bad = this.look(u, js); if (!bad) return ops; const now = this.o.now(); if (!this.H.has(u)) { this.H.set(u, now); if (now >= this.free && this.H.size >= this.o.many && this.H.size >= this.o.part * this.live()) { this.free = now + this.o.rest; this.cnt.many++; this.o.log('ผู้บังคับคำตัดสิน หลายบัญชีไม่ทำตามพร้อมกัน กติกาไม่ตรงกับเกม ปล่อยทุกคน'); } this.S.bad(u, true); }
      if (this.S.mode !== 2 || now < this.free) return ops; this.cnt.stop++; for (const [, s, X] of bad) X.send(u, s); // เกมที่เพิ่งเปิดใหม่ได้คำสั่งทันที ไม่ต้องรอรอบส่งซ้ำ
    } catch (e) { this.oops(e); return ops; }
    throw new BadReq('permission_denied', 'มีคำสั่งแก้ยอดจากเซิร์ฟเวอร์ที่ยังไม่ได้ทำ');
  }
  live() { const L = new Set(); for (const c of this.srv.S.conns || []) if (c.auth && c.auth.uid) L.add(c.auth.uid); return L.size; } // บัญชีที่ออนไลน์อยู่
  // จำนวนคำสั่งที่เกมทำตามแล้วทั้งหมด ใช้เป็นหลักฐานว่าเกมจริงทำตามได้
  sum() { let n = 0; for (const k of Object.keys(BOOK)) { const M = this.srv.S[BOOK[k]]; if (M && M.fx && M.by) n += (M.by.get(M.fx.cx + 'ok') || 0) + (M.by.get(M.fx.cx + 'part') || 0); } return n; }
  tick() {
    this.at = this.o.now(); if (!this.S.t0) this.S.first(); const n = this.sum(); if (this.done >= 0) for (let i = this.done; i < n && i < this.done + 50; i++) { this.cnt.obey++; this.S.hit(''); } this.done = n;
    for (const u of [...this.W.keys()]) if (!this.open(u).length) { this.W.delete(u); this.H.delete(u); } if (this.free && this.at >= this.free) { this.free = 0; this.H.clear(); this.W.clear(); } this.S.tick();
  }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่จำนวน  wait กำลังรอดู  hold ไม่ทำตามอยู่ตอนนี้  stop เซฟที่ไม่รับ  obey ทำตามแล้วกี่คำสั่ง  many หลายบัญชีพร้อมกันจนต้องปล่อยกี่ครั้ง
  status() { return Object.assign({ on: this.off ? 0 : this.S.mode, clean: this.S.hours(), day: this.S.days(), back: this.S.back, err: this.err, wait: this.W.size, hold: this.H.size }, this.cnt); }
  warn() { return this.free > this.o.now() ? ['หลายเครื่องไม่ทำตามคำสั่งแก้ยอดพร้อมกัน เซิร์ฟเวอร์ปล่อยผ่านไว้ก่อน'] : []; }
  guards(G) {
    G.reg({ id: 'obey_on', sys: 'ผู้บังคับคำตัดสิน', n: 'ตัวเดินยังเดินอยู่ และไม่กันเซฟของใครที่ไม่มีคำสั่งค้าง', chk: () => (this.o.now() - this.at > 5 * this.o.every + 5000 ? 'ตัวเดินหยุด' : [...this.H.keys()].some(u => !this.open(u).length) && this.o.now() - this.at > 2 * this.o.every ? 'กันเซฟทั้งที่ไม่มีคำสั่งค้าง' : ''), fix: () => { this.arm(); this.tick(); } });
    let e0 = this.err; G.reg({ id: 'obey_mem', sys: 'ผู้บังคับคำตัดสิน', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.W.size > 5000 ? 'ที่จำไว้โตเกิน' : ''), fix: () => { e0 = this.err; this.W.clear(); this.H.clear(); this.load(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); } });
  }
}
// ต้องเปิดหลังสมุดทุกเล่ม  ดูเซฟก่อนผู้ตัดสินตัวอื่นไม่ได้เปลี่ยนอะไรในช่อง saves จึงต่อท้ายได้
function start(srv, o) { const E = srv.engine, p0 = E.pre, B = new Obey(srv, Object.assign({ now: srv.o.now }, o || {})); E.pre = (ops, auth) => { if (p0) ops = p0(ops, auth); return ops.length ? B.pre(ops, auth) : ops; }; B.arm(); srv.S.obey = B; return B; }
module.exports = { Obey, start, DEF };
