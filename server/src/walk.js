'use strict';
// ตำแหน่งที่เซิร์ฟเวอร์เชื่อได้ (รอบ 332 ผู้บงการสั่ง 26 ธ.ค. 2569 02:33 ให้ทุกระบบขึ้นเซิร์ฟเวอร์ ขั้นที่หกของแผนใน docs/rules/all-ways-r321.md และเป็นฐานของขั้นที่สาม)
// เครื่องผู้เล่นบอกว่าอยู่ตรงไหน ตัวนี้คิดเองจากทุกก้าวที่ส่งมาว่าไปถึงตรงนั้นทันจริงไหม ด้วยถังระยะทางสองถัง (เติมตามเวลาของเซิร์ฟเวอร์ ใช้ตามระยะที่ขยับ):
//   ถังเท้า V ช่องต่อวินาที: เร็วสุดของคนที่ใช้วิชาได้ (กดค้าง 14.3 เรือบิน 18 ในเกมจริง เผื่อกดรัว) ติดลบ = เพิ่งไปมาเร็วกว่าที่คนทำได้   คนนั่งรถก็ติดลบได้โดยไม่ผิด เพราะรถเร็วกว่าเท้า แต่ในรถใช้วิชาไม่ได้
//   ถังรถ C ช่องต่อวินาที: เร็วสุดของรถที่เร็วที่สุด (250 กิโลเมตรต่อชั่วโมงคูณ 1.25 = 87) ติดลบ = เร็วเกินทุกอย่างในเกม
// จึงตัดสินเฉพาะตอนที่มีผลได้เสีย: ตีคนอื่นขณะถังเท้าติดลบ (run) ครั้งนั้นไม่โดน   การย้ายที่ไกลในครั้งเดียว (วาร์ป) นับไว้ก่อนว่ามีที่มาไหม (เปลี่ยนเขต รหัสวาร์ปที่เกมส่ง เพิ่งเข้าเกม) ยังไม่ตัดสิน
// โหมด 1 คิดคู่ไปเงียบๆ   โหมด 2 ตัดสินจริง ขึ้นเองเมื่อครบ 24 ชั่วโมงและตรวจครบ 2,000 ครั้งโดยไม่มีคนเล่นปกติผิด (stage.js) สั่งเองด้วย TH_WALK หรือช่อง walk ใน judge.json   ไม่รู้หรือพังเอง = เชื่อเครื่องผู้เล่นตามเดิม
// ระบบอื่นใช้ srv.S.walk.at(รหัสบัญชี) = { c x y z t ok } ok เป็นเท็จเมื่อตำแหน่งนั้นยังเชื่อไม่ได้ (null = ไม่รู้)
const { Stage } = require('./stage'), KEEP = 'nmreg', V = 24, C = 100, SEC = 1000, BURST = 3, STALL = 30, LUMP = 700, JUMP = 60, WAIT = 3000, IDLE = 600000, MAX = 20000, WARP = /^(tp[aoi]?|die)$/;
const fin = v => typeof v === 'number' && Number.isFinite(v);
// รหัสการกระทำที่เพิ่มมาใหม่จากข้อความช่อง a (รูป G รหัส.รหัส:เลขลำดับฐาน 36) รหัสเก่าค้างอยู่ในข้อความ จึงนับจากเลขลำดับ
const acts = a => { const m = /^[A-Z]([a-z0-9.]*):([0-9a-z]{1,4})$/.exec(a); return m ? [m[1] ? m[1].split('.') : [], parseInt(m[2], 36)] : null; };
class Walk {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { }, want: null, file: '', every: 60000, day: 86400000, need: 2000, skip: () => false }, o || {}); this.err = 0; this.lastE = ''; this.off = 0; this.cnt = { mv: 0, hit: 0, run: 0, over: 0, jump: 0, leap: 0, no: 0 }; this.by = new Map(); this.load(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตัดสินตำแหน่งผิดพลาด', this.lastE); }
  load() { this.U = new Map(); this.at0 = this.o.now(); const st = this.srv.store; this.S = new Stage({ now: this.o.now, log: this.o.log, nm: 'ผู้ตัดสินตำแหน่ง', key: 'walk', file: this.o.file, want: this.o.want, day: this.o.day, need: this.o.need, get: () => st.get([KEEP, '_walk']), put: v => this.srv.engine.write(null, [{ p: [KEEP, '_walk'], v }], { admin: true }) }); }
  // หนึ่งคำสั่งเขียนของเจ้าของแถว: รวมทุกช่องที่มาด้วยกันก่อน แล้วคิดครั้งเดียว
  seen(ops, auth) {
    if (this.off || !auth || ops[0].p[0] !== 'presence' && !ops.some(q => q.p[0] === 'presence')) return; const u = auth.uid, now = this.o.now(); let c = '', x, y, z, s, n = 0;
    for (const { p, v } of ops) {
      if (p[0] !== 'presence' || p[2] !== u) continue;
      if (p.length === 3) { if (v === null || typeof v !== 'object') { const a = this.U.get(u); if (a && a.c === p[1]) a.gone = now; continue; } c = p[1]; x = v.x; y = v.y; z = v.z; s = v.a; n = 1; }
      else if (p.length === 4) { const k = p[3]; if (k === 'x') x = v; else if (k === 'y') y = v; else if (k === 'z') z = v; else if (k === 'a') s = v; else continue; c = p[1]; n = 1; }
    }
    if (n) this.move(u, c, x, y, z, s, now);
  }
  move(u, c, x, y, z, s, now) {
    let a = this.U.get(u); const A = typeof s === 'string' ? acts(s) : null; if (!a) { if (!fin(x) || !fin(y) || this.o.skip(u)) return; if (this.U.size >= MAX) this.sweep(now, 1); this.U.set(u, a = { c, x, y, z: typeof z === 'string' ? z : '', t: now, f: V * BURST, r: C * BURST, sq: A ? A[1] : -1, kp: 0, wt: 0, pd: 0, pz: '', gone: 0, st: 0, sn: 0, ov: 0, j: 0, jt: now, lp: 0 }); return; }
    if (A) { if (a.sq >= 0 && A[1] !== a.sq) { const k = (A[1] - a.sq + 1679616) % 1679616; if (A[0].slice(-Math.min(6, k)).some(q => WARP.test(q))) { a.wt = now; a.pd = 0; } } a.sq = A[1]; }
    const nx = fin(x) ? x : a.x, ny = fin(y) ? y : a.y, nz = typeof z === 'string' ? z : a.z, d = Math.max(Math.abs(nx - a.x), Math.abs(ny - a.y)), dt = Math.max(0, now - a.t) / SEC; this.pend(a, now);
    // เติมถัง: ปกติไม่เกิน BURST วินาที เน็ตหยุดนานกว่านั้นให้ตามจริงไม่เกิน STALL และคงไว้ LUMP มิลลิวินาที เพราะก้าวที่ค้างมาเป็นชุดเดียว (ยืนนิ่งนานแล้วเร่งจึงได้เปรียบไม่ถึงวินาที)
    if (dt > BURST) a.kp = now + LUMP; const q = now <= a.kp ? STALL : BURST; a.f = Math.min(V * q, a.f + V * dt); a.r = Math.min(C * q, a.r + C * dt);
    if (d) {
      this.cnt.mv++; if (d > a.r + JUMP) { this.cnt.jump++; const new9 = a.gone && now - a.gone > 2 * SEC; if (nz === a.z && !new9 && now - a.wt > WAIT) { a.pd = now; a.pz = nz; } a.f = Math.max(a.f, 0); a.r = Math.min(a.r, C); }
      else { a.f = Math.max(-V * 2, a.f - d); a.r -= d; if (a.r < 0) { a.r = 0; if (now - a.ov > 10 * SEC) { this.cnt.over++; this.note('over', nz); } a.ov = now; } }
    }
    a.c = c || a.c; a.x = nx; a.y = ny; a.z = nz; a.t = now; a.gone = 0;
  }
  // วาร์ปที่ยังไม่รู้ที่มา รอรหัสวาร์ปที่ตามมาทีหลังได้ WAIT มิลลิวินาที ไม่มาแล้วจึงนับ
  pend(a, now) { if (!a.pd || now - a.pd <= WAIT) return; a.pd = 0; if (now - a.jt > IDLE) { a.jt = now; a.j = 0; } a.j++; a.lp = now; this.cnt.leap++; this.note('leap', a.pz); }
  note(k, z) { const q = k + ':' + (/^[a-z0-9_]{1,20}$/i.test(z) ? z : '-'); if (this.by.has(q) || this.by.size < 300) this.by.set(q, (this.by.get(q) || 0) + 1); }
  at(u) { const a = this.off ? null : this.U.get(u); if (!a) return null; const now = this.o.now(), dt = (now - a.t) / SEC; return { c: a.c, x: a.x, y: a.y, z: a.z, t: a.t, ok: a.f + V * dt >= 0 }; }
  // ผู้ตัดสินการต่อสู้ถามก่อนนับว่าตีโดน: จริง = ครั้งนี้ไม่โดน (โหมด 2 เท่านั้น)
  hit(u) {
    const mode = this.off ? 0 : this.S.mode; if (!mode) return false; try {
      const a = this.U.get(u), p = this.at(u); if (!p) return false; const now = this.o.now(); if (!this.S.t0) this.S.first(); this.cnt.hit++;
      if (p.ok) { a.sn = 0; this.S.hit(u); return false; } this.S.c++; if (!a.sn || now - a.st > 30 * SEC) { a.st = now; a.sn = 0; } a.sn++; this.cnt.run++; this.note('run', a.z);
      this.S.bad(u, a.sn >= 3 && now - a.st >= 5 * SEC); /* ตีหลายครั้งติดกันนานเกิน 5 วินาทีโดยไม่เคยช้าลงถึงความเร็วคนเลย เน็ตกระตุกทำแบบนี้ไม่ได้ */ if (this.S.mode !== 2) return false; this.cnt.no++; return true;
    } catch (e) { this.oops(e); return false; }
  }
  sweep(now, hard) { for (const [k, a] of this.U) if (now - a.t > (hard ? 60000 : IDLE)) this.U.delete(k); if (hard && this.U.size >= MAX) this.U.clear(); }
  tick() { this.at0 = this.o.now(); if (!this.S.t0) this.S.first(); this.S.tick(); for (const a of this.U.values()) this.pend(a, this.at0); this.sweep(this.at0); }
  arm() { clearInterval(this.iv); this.at0 = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  // มีแต่จำนวนกับชื่อเขต ไม่มีชื่อผู้เล่น   far = บัญชีที่วาร์ปไม่รู้ที่มาเกิน 30 ครั้งใน 10 นาที
  status() { let far = 0; const t9 = this.o.now() - 2 * IDLE; for (const a of this.U.values()) if (a.j > 30 && a.jt > t9 && this.o.now() - a.lp < IDLE) far++; return Object.assign({ on: this.off ? 0 : this.S.mode, clean: this.S.hours(), day: this.S.days(), back: this.S.back, err: this.err, pl: this.U.size, far }, this.cnt, { by: [...this.by].sort((p, q) => q[1] - p[1]).slice(0, 12) }); }
  guards(G) {
    G.reg({ id: 'walk_on', sys: 'ผู้ตัดสินตำแหน่ง', n: 'ตัวเดินนาทีละครั้งยังเดินอยู่', chk: () => (this.o.now() - this.at0 > 5 * this.o.every + 5000 ? 'ตัวเดินหยุด' : ''), fix: () => { this.arm(); this.tick(); } });
    let e0 = this.err; G.reg({ id: 'walk_mem', sys: 'ผู้ตัดสินตำแหน่ง', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.U.size > MAX ? 'ที่จำไว้โตเกิน' : ''), fix: () => { e0 = this.err; this.load(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); } });
  }
}
function start(srv, o) {
  const E = srv.engine, w0 = E.onWrite, W = new Walk(srv, Object.assign({ now: srv.o.now }, o || {})); E.onWrite = (ops, auth) => { try { W.seen(ops, auth); } catch (e) { W.oops(e); } if (w0) w0(ops, auth); };
  if (srv.S.fight) srv.S.fight.walk = u => W.hit(u); W.arm(); srv.S.walk = W; return W;
}
module.exports = { Walk, start, acts, V, C };
