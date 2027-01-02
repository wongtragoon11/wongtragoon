'use strict';
// แจกหยกครั้งเดียวต่อบัญชี (รอบ 310 ผู้บงการสั่ง 25 ธ.ค. 2569 08:40 08:42 08:48 และ 08:54): คนละ 150 หยก ให้คนที่ออนไลน์อยู่และคนที่เข้าเกมภายในวันนั้น เซิร์ฟเวอร์เป็นคนให้คนเดียว เครื่องผู้เล่นขอไม่ได้
// บัญชีที่ได้คือบัญชีที่มีเซฟอยู่แล้วตอนเริ่มแจก (จดรายชื่อครั้งแรกลงไฟล์) กันสมัครหลายบัญชีมารับ  ให้ซ้ำไม่ได้เพราะรหัสรายการในบันทึกหยกเป็นค่าเดียวต่อการแจก เขียนยอด บันทึก และสิทธิ์พร้อมกันครั้งเดียว
// คนที่ยังไม่เคยมีกระเป๋าหยก ได้ป้าย premgift/{uid}/a = 1 = ยังมีสิทธิ์เติมครั้งแรกสองเท่า กฎฐานข้อมูลบังคับให้ป้ายเป็น 0 พร้อมการเติมครั้งแรก
const fs = require('fs');
const NOW = { k: 'g2512gift150a', amt: 150, end: Date.parse('2026-12-25T17:00:00Z'), n: 'ของขวัญ' }; // จบเที่ยงคืนเวลาไทย
class JadeGift {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ every: 3000, file: null, gift: NOW, now: Date.now, log: () => { } }, o); this.n = 0; this.err = 0; this.done = new Set(); this.at = this.o.now(); this.who = this.list(); }
  list() {
    if (this.o.now() >= this.o.gift.end) return new Set(); const f = this.o.file; let j = null; if (f && fs.existsSync(f)) { j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.k !== this.o.gift.k) j = null; } // ไฟล์เสียให้ล้มที่นี่ ไม่จดรายชื่อใหม่ทับ
    if (!j) { j = { k: this.o.gift.k, at: this.o.now(), u: this.srv.store.keys(['saves']) }; if (f) { fs.writeFileSync(f + '.tmp', JSON.stringify(j), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); } } return new Set(j.u);
  }
  give(u) {
    const G = this.o.gift, S = this.srv.store; if (this.done.has(u) || this.o.now() >= G.end || !this.who.has(u)) return 0; if (S.leaf(['ban', u]) !== null) return 0;
    if (S.leaf(['premlog', u, G.k]) !== null) { this.done.add(u); return 0; }
    const w = S.get(['premwal', u]), b = w && Number.isInteger(w.b) ? w.b : 0, q = w && Number.isInteger(w.q) ? w.q : 0; if (w && !(Number.isInteger(w.b) && Number.isInteger(w.q))) { this.err++; return 0; } // ยอดเดิมผิดรูป ไม่แตะ
    const ops = [{ p: 'premwal/' + u, v: { b: b + G.amt, q: q + 1, k: G.k } }, { p: 'premlog/' + u + '/' + G.k, v: { d: G.amt, t: this.o.now(), n: G.n } }]; if (!w) ops.push({ p: 'premgift/' + u, v: { a: 1 } });
    this.srv.engine.write(null, ops, { admin: true }); this.done.add(u); this.n++; return 1;
  }
  on() { return this.o.now() < this.o.gift.end; }
  tick() { this.at = this.o.now(); if (!this.on()) return; for (const c of this.srv.S.conns) if (c.auth && !c.bot) try { this.give(c.auth.uid); } catch (e) { this.err++; if (this.err < 4) this.o.log('แจกหยก error', String(e && e.message || e)); } }
  arm() { clearInterval(this.iv); this.tick(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.err++; this.o.log('ตัวแจกหยกผิดพลาด', String(e && e.message || e)); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  status() { return { on: this.on() ? 1 : 0, n: this.n, err: this.err, who: this.who.size }; }
  guards(G) { G.reg({ id: 'jade_on', sys: 'แจกหยก', n: 'ตัวแจกหยกยังเดินอยู่จนหมดเวลา', chk: () => (this.on() && this.o.now() - this.at > this.o.every * 3 + 5000 ? 'ตัวแจกหยกหยุดเดิน' : ''), fix: () => this.arm() }); }
}
function start(srv, o) { const J = new JadeGift(srv, o); srv.S.jade = J; J.arm(); return J; }
module.exports = { JadeGift, start, NOW };
