'use strict';
// ผู้ตัดสินรางวัลราชันอสูรของโลกใบเล็ก (รอบ 316 ผู้บงการสั่ง 25 ธ.ค. 2569 11:59 ให้เซิร์ฟเวอร์ตัดสินทุกอย่าง)
// กฎฐานข้อมูลดูแล้วว่าวันละครั้ง จำนวนตรง และยอดหยกบวกถูก   ตัวนี้ดูต่อว่าคนที่ขอได้สู้จริง จากสิ่งที่เซิร์ฟเวอร์เห็นเองระหว่างการสู้ ไม่ใช่จากคำบอกตอนขอ:
//   world โลกนั้นมีจริง ราชันเป็นตัวของวันนี้ และระดับตรงกับเจ้าของโลก   zone ผู้ขออยู่ในโลกใบเล็กของเจ้าของโลกคนนั้นช่วงที่ผ่านมา
//   hit ตำแหน่งที่เครื่องส่งระหว่างสู้บอกว่าตีราชันตัวนี้โดน   sum แรงของทุกคนที่ร่วมตีรวมกันมากพอให้ราชันล้ม
// โหมด 1 คิดคู่ไปเงียบๆ นับอย่างเดียว   โหมด 2 ไม่ครบไม่จ่าย ผู้เล่นขอใหม่ได้   ขึ้นโหมด 2 เองเมื่อครบ 72 ชั่วโมงและตรวจครบ 20 ครั้งโดยไม่มีคนเล่นปกติไม่ครบเลย (stage.js) ไม่มีร่องรอยว่าได้สู้เลย = ผิดแน่ มีร่องรอยบ้างแต่ไม่ครบ = ไม่แน่ สั่งเองด้วย TH_BOSSJ หรือช่อง bossj ใน judge.json
// พังเองเมื่อไร ปล่อยผ่านตามกฎเดิม   หน้าสถานะมีแต่จำนวน
const { Stage } = require('./stage'), { BadReq } = require('./core'), KEEP = 'nmreg', FOREST = 'bd_hmwf', NEAR = 15 * 60000, DAY = 86400000, ENOUGH = 0.5e8, NONE = 0.1e8 /* แรงรวมต่ำกว่าหนึ่งในสิบ คนที่ล้มราชันจริงไม่มีทางเหลือร่องรอยแค่นี้ */, TH = 7 * 3600000;
const BID = /^wb([0-9a-f]{8})_(\d{5})_(\d{1,3})$/, num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
class BossJade {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { }, want: null, file: '', every: 60000, day: 3 * DAY, need: 20 }, o || {}); this.err = 0; this.lastE = ''; this.off = 0; this.cnt = { ask: 0, ok: 0, world: 0, zone: 0, hit: 0, sum: 0, no: 0 }; this.load(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตัดสินรางวัลราชันผิดพลาด', this.lastE); }
  load() { this.t0 = this.o.now(); this.U = new Map(); this.F = new Map(); const st = this.srv.store; this.S = new Stage({ now: this.o.now, log: this.o.log, nm: 'ผู้ตัดสินรางวัลราชัน', key: 'bossj', file: this.o.file, want: this.o.want, day: this.o.day, need: this.o.need, last: 6, most: 5, get: () => st.get([KEEP, '_boss']), put: v => this.srv.engine.write(null, [{ p: [KEEP, '_boss'], v }], { admin: true }) }); }
  // จำจากตำแหน่งที่เกมส่งอยู่แล้ว: อยู่ในป่าของโลกใบเล็กของใครครั้งล่าสุดเมื่อไร และแรงสะสมต่อราชันแต่ละตัว (1e8 = เลือดเต็มหนึ่งหลอด)
  seen(ops, auth) {
    if (!auth) return; const now = this.o.now(); for (const op of ops) {
      const p = op.p; if (p[0] === 'presence' && p[2] === auth.uid && op.v !== null) {
        const w = p.length === 3 && typeof op.v === 'object', k = p.length === 4 ? p[3] : ''; if (!w && k !== 'z' && k !== 'pg' && k !== 'bd') continue; let a = this.U.get(auth.uid); if (!a) this.U.set(auth.uid, a = { z: '', pg: '', t: 0, w: '', n: 0 }); a.n = now;
        if (w) { a.z = typeof op.v.z === 'string' ? op.v.z : ''; a.pg = typeof op.v.pg === 'string' ? op.v.pg : ''; } else if (k === 'z') a.z = String(op.v); else if (k === 'pg') a.pg = String(op.v);
        if (a.z === FOREST) { a.t = now; a.w = a.pg || auth.uid; } const b = w ? op.v.bd : k === 'bd' ? op.v : null; if (b && typeof b === 'object' && typeof b[0] === 'string' && BID.test(b[0])) this.dmg(b[0], auth.uid, num(b[1]), now);
      } else if (p[0] === 'presence' && p[2] === auth.uid && p.length === 4 && p[3] === 'pg') { const a = this.U.get(auth.uid); if (a) a.pg = ''; }
      else if (p[0] === 'bossdmg' && p.length === 3 && p[2] === auth.uid && op.v && typeof op.v === 'object' && BID.test(p[1]) && num(op.v.d) < 8e8) this.dmg(p[1], auth.uid, num(op.v.d), now);
    }
  }
  dmg(bid, u, d, now) { let f = this.F.get(bid); if (!f) this.F.set(bid, f = { t: now, d: new Map() }); f.t = now; if (d > (f.d.get(u) || 0)) f.d.set(u, d); }
  // ไม่มีร่องรอยว่าได้สู้เลย: โลกนั้นไม่มีจริง หรือไม่เคยตีราชันตัวนี้โดนเลย หรือแรงของทุกคนรวมกันแทบไม่มี
  sure(u, w) { const m = BID.exec(w), f = this.F.get(w); if (!m || !this.srv.store.keys(['pwpass']).some(k => k.slice(0, 8) === m[1])) return true; if (!f || !(f.d.get(u) > 0)) return true; let s = 0; for (const x of f.d.values()) s += x; return s < NONE; }
  // คืนข้อความว่าง = ครบ หรือชื่อข้อแรกที่ไม่ครบ
  why(u, w, now) {
    const m = BID.exec(w), st = this.srv.store; if (!m) return 'world'; const today = Math.floor((now + TH) / DAY), d = +m[2]; if (d !== today && !(d === today - 1 && (now + TH) % DAY < NEAR)) return 'world';
    const h = st.keys(['pwpass']).find(k => k.slice(0, 8) === m[1]), r = h ? st.get(['pwpass', h]) : null; if (!r || typeof r.u !== 'string' || Math.abs(num(r.s) - +m[3]) > 3) return 'world'; // เจ้าของเลื่อนขั้นระหว่างสู้ได้
    const a = this.U.get(u); if (!a || now - a.t > NEAR || a.w !== r.u) return 'zone'; const f = this.F.get(w); if (!f || !(f.d.get(u) > 0)) return 'hit';
    let s = 0; for (const x of f.d.values()) s += x; return s < ENOUGH ? 'sum' : '';
  }
  pre(ops, auth) {
    const mode = this.off ? 0 : this.S.mode; if (!mode || !auth) return ops; let why = '', op = null; try { op = ops.find(x => x.p[0] === 'premlog' && x.p.length === 3 && x.p[1] === auth.uid && x.p[2][0] === 'b' && x.v && typeof x.v.w === 'string'); if (!op) return ops; if (!this.S.t0) this.S.first(); this.cnt.ask++; if (this.o.now() - this.t0 < NEAR) return ops; this.S.hit(auth.uid); /* เพิ่งเริ่มบริการใหม่ ที่จำไว้หายหมด ยังตัดสินไม่ได้ */ why = this.why(auth.uid, op.v.w, this.o.now()); } catch (e) { this.oops(e); return ops; }
    if (!why) { this.cnt.ok++; return ops; } this.cnt[why]++; this.S.bad(auth.uid, this.sure(auth.uid, op.v.w)); if (mode !== 2) return ops; this.cnt.no++; throw new BadReq('permission_denied', 'ยังไม่พบว่าได้สู้กับราชันตัวนี้');
  }
  tick() { this.at = this.o.now(); if (!this.S.t0) this.S.first(); /* ไม่เขียนตอนเปิดโปรแกรม (B316-08) */ this.S.tick(); for (const [k, a] of this.U) if (this.at - a.n > 2 * NEAR) this.U.delete(k); for (const [k, f] of this.F) if (this.at - f.t > DAY) this.F.delete(k); }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  status() { return Object.assign({ on: this.off ? 0 : this.S.mode, clean: this.S.hours(), day: this.S.days(), back: this.S.back, err: this.err }, this.cnt); }
  guards(G) {
    G.reg({ id: 'bossj_on', sys: 'ผู้ตัดสินรางวัลราชัน', n: 'ตัวเดินนาทีละครั้งยังเดินอยู่', chk: () => (this.o.now() - this.at > 5 * this.o.every + 5000 ? 'ตัวเดินหยุด' : ''), fix: () => { this.arm(); this.tick(); } });
    let e0 = this.err; G.reg({ id: 'bossj_mem', sys: 'ผู้ตัดสินรางวัลราชัน', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.U.size > 20000 || this.F.size > 20000 ? 'ที่จำไว้โตเกิน' : ''), fix: () => { e0 = this.err; this.load(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); } });
  }
}
function start(srv, o) {
  const E = srv.engine, p0 = E.pre, w0 = E.onWrite, B = new BossJade(srv, Object.assign({ now: srv.o.now }, o || {})); E.pre = (ops, auth) => { if (p0) ops = p0(ops, auth); return ops.length ? B.pre(ops, auth) : ops; }; E.onWrite = (ops, auth) => { try { B.seen(ops, auth); } catch (e) { B.oops(e); } if (w0) w0(ops, auth); }; B.arm(); srv.S.bossj = B; return B;
}
module.exports = { BossJade, start, BID };
