'use strict';
// ผู้คิดความเสียหายฝั่งคนโดนตอนผู้เล่นตีกัน (รอบ 306 กฎสูงสุดข้อสอง เซิร์ฟเวอร์ต้องตัดสินทุกอย่าง ผู้บงการสั่ง 25 ธ.ค. 2569 03:23)
// ขั้นที่ 1 ของสามขั้น: คิดคู่ไปเงียบๆ เซิร์ฟเวอร์คิดความเสียหายและเกราะปราณเองจากสูตรเดียวกับเกม (server/rules/pvp-in.js) แล้วเทียบกับที่เครื่องของคนโดนรายงานกลับ
// นับอย่างเดียว ไม่แตะค่าใด ไม่ปฏิเสธการเขียนใด ไม่ส่งอะไรถึงผู้เล่น ปิดได้ด้วย TH_HITIN=0   ต่อจากผู้ตัดสินฝั่งคนตีของรอบ 287 (fight.js) ไม่ทับกัน
// ของที่เซิร์ฟเวอร์ใช้คิด: การตี pvp/คนโดน/คนตี (d e s)   ผลที่คนโดนรายงาน pvp/คนตี/คนโดน x = r|ความเสียหาย|เลือดที่เหลือ   ค่าพลังของคนโดนจากบัตร pcard (df mh pw at st)
//   ขั้นของคนโดนจากเซฟ   พลังรวมและขั้นของคนตีจากช่องตำแหน่ง (ค่าเดียวกับที่เครื่องคนโดนเห็น)   เกราะปราณจากรหัสการกระทำ kbuff กับ talw ในช่องตำแหน่ง
// ผล: eq ตรงกับที่เซิร์ฟเวอร์คิด   sh ตรงแบบมีเกราะปราณ แยกเป็น shok เซิร์ฟเวอร์เห็นว่ากางจริง  shu ยังไม่รู้ (เซิร์ฟเวอร์เพิ่งเริ่ม หรือรหัสตกหล่น)  shx เซิร์ฟเวอร์ไม่เห็นว่ากาง
//   low รายงานน้อยกว่าที่ควรโดน   high มากกว่า   mid อยู่ระหว่างแบบมีกับไม่มีเกราะ   ผลที่ไม่ตรงพักไว้รอบัตรใบถัดไปก่อนนับ (บัตรช้ากว่าค่าจริงได้ราว 4 วินาที เช็คลิสต์ข้อ 80)
// พังเองเมื่อไร นับ err แล้วปล่อยทุกอย่างผ่านตามเดิม
const fs = require('fs'), path = require('path'), P = require('../rules/pvp-in'), { real, okT, FILE } = require('./fight');
const VFILE = path.join(__dirname, '..', 'rules', 'pvp-in-vectors.json');
const REPX = /^r\|([0-9a-z]{1,12})\|(\d{1,3})$/, ACTX = /^[A-Z]([a-z0-9.]*):([0-9a-z]{1,4})$/, SHC = /^x?(kbuff|talw)$/, SEQ = 1679616;
const HT = 15000, HOLD = 6000, TOL = .02, SLACK = 3000, IDLE = 60000, PMAX = 16, KEYS = 5000, HMAX = 2000;
const fin = v => typeof v === 'number' && Number.isFinite(v), int = v => (Number.isInteger(v) && v >= 0 ? v : -1);
const okV = V => !!V && !!V.sh && fin(V.sh.kbuff) && V.sh.kbuff > 0 && fin(V.sh.talw) && V.sh.talw > 0 && Array.isArray(V.vec) && V.vec.length >= 100 && V.vec.every(r => Array.isArray(r) && r.length === 12 && r.every(fin));
// สูตรของเซิร์ฟเวอร์ตรงกับค่าที่อ่านจากเกมจริงทุกแถวหรือไม่ (ไม่ตรง = ห้ามใช้คิด)
const same = V => V.vec.every(q => { const me = { step: q[3], def: q[4], mhp: q[5], pw: q[6], atk: q[7], bf: q[8] }; return P.dmgIn(q[0], q[1], { pw: q[2] }, me, .9) === q[9] && P.dmgIn(q[0], q[1], { pw: q[2] }, me, 1) === q[10] && P.dmgIn(q[0], q[1], { pw: q[2] }, me, 1.1) === q[11]; });
const ZERO = () => ({ hit: 0, rep: 0, eq: 0, sh: 0, shok: 0, shu: 0, shx: 0, low: 0, high: 0, mid: 0, late: 0, orph: 0, norep: 0, nocard: 0, nopw: 0, drop: 0 });
class HitIn {
  // o: { store, now?, mode?, tables?, vectors?, log? }
  constructor(o) { this.o = Object.assign({ now: Date.now, log: () => { } }, o); this.want = o.mode === undefined ? 1 : o.mode; this.mode = 0; this.err = 0; this.lastE = ''; this.ns = 0n; this.cnt = ZERO(); this.reset(); this.load(); }
  reset() { this.pl = new Map(); this.sh = new Map(); this.pend = new Map(); this.hold = []; this.sweepT = this.o.now(); this.t0 = this.o.now(); }
  load() {
    let T = this.o.tables, V = this.o.vectors; if (!T) try { T = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { T = null; } if (!V) try { V = JSON.parse(fs.readFileSync(VFILE, 'utf8')); } catch (e) { V = null; }
    this.T = okT(T) ? T : null; this.V = okV(V) && same(V) ? V : null; this.mode = this.T && this.V ? this.want : 0;
    if (!this.T || !this.V) this.o.log('ผู้คิดความเสียหายฝั่งคนโดนปิดตัวเอง ตารางหรือสูตรไม่ตรงกับเกม');
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้คิดความเสียหายฝั่งคนโดนผิดพลาด', this.lastE); }
  who(u, now) { let a = this.pl.get(u); if (!a) this.pl.set(u, a = { pw: -1, pw0: -1, lv: -1, seq: -1, unk: 0, t: now }); a.t = now; return a; }
  // รหัสการกระทำในช่องตำแหน่งเก็บ 6 รหัสล่าสุดและส่งซ้ำทุกครั้ง นับเฉพาะรหัสใหม่ตามเลขลำดับ รหัสตกหล่น = ยังไม่รู้ว่ากางเกราะอยู่หรือไม่
  act(u, s, now) {
    const m = typeof s === 'string' ? ACTX.exec(s) : null; if (!m) return; const a = this.who(u, now), q = m[1] ? m[1].split('.') : [], seq = parseInt(m[2], 36); if (!fin(seq) || seq === a.seq) return;
    const n = a.seq < 0 ? -1 : (seq - a.seq + SEQ) % SEQ; a.seq = seq; if (n < 0) return; if (n > q.length) a.unk = now; // เห็นครั้งแรก = เพิ่งเข้าเกม เกราะปราณเริ่มที่ศูนย์ (ช่วงแรกหลังเซิร์ฟเวอร์เริ่มนับว่ายังไม่รู้ด้วย t0)
    for (const c of q.slice(-Math.min(n, q.length))) { const k = SHC.exec(c); if (k) this.sh.set(u, Math.max(this.sh.get(u) || 0, now + this.V.sh[k[1]] * 1000 + SLACK)); }
  }
  row(u, v, now) { const a = this.who(u, now); if (fin(v.pw) && v.pw >= 0 && v.pw !== a.pw) { a.pw0 = a.pw; a.pw = v.pw; } if (fin(v.lv)) a.lv = v.lv; if (v.a !== undefined) this.act(u, v.a, now); }
  seen(ops, auth) {
    if (!this.mode) return; const now = this.o.now(); let t0 = 0n;
    for (const op of ops) {
      const p = op.p, v = op.v;
      if (p[0] === 'presence') { if (p.length === 3 && v !== null && typeof v === 'object') this.row(p[2], v, now); else if (p.length === 4 && (p[3] === 'pw' || p[3] === 'lv' || p[3] === 'a')) this.row(p[2], { [p[3]]: v }, now); continue; }
      if (p[0] === 'pcard') { if (p.length >= 2 && this.hold.length) this.again(p[1], now); continue; }
      if (p[0] !== 'pvp' || p.length !== 4 || v === null || typeof v !== 'object' || !auth || auth.uid !== p[2]) continue;
      if (!t0) t0 = process.hrtime.bigint();
      if (v.d !== undefined && v.k !== 1 && !v.x) { // ผู้เล่นตีเอง (ศิษย์และสัตว์อสูรตีใช้สูตรอื่น ยังไม่อยู่ในรอบนี้)
        const d = real(v); if (!(d > 0)) continue; this.cnt.hit++; const k = p[1] + '|' + p[2]; let L = this.pend.get(k); if (!L) { if (this.pend.size >= KEYS) { this.cnt.drop++; continue; } this.pend.set(k, L = []); }
        const A = this.pl.get(p[2]); L.push({ d, s: Math.max(0, Math.floor(+v.s) || 0), t: now, lv: A ? A.lv : -1 }); if (L.length > PMAX) { L.shift(); this.cnt.norep++; }
      } else if (v.k === 1 && typeof v.x === 'string') { const m = REPX.exec(v.x); if (!m) continue; const dm = parseInt(m[1], 36); if (!(dm > 0) || !fin(dm)) continue; this.cnt.rep++; this.reply(p[2], p[1], dm, now); }
    }
    if (t0) this.ns += process.hrtime.bigint() - t0; if (now - this.sweepT > 1000) this.sweep(now);
  }
  card(u) { const S = this.o.store, g = k => { const v = S.leaf(['pcard', u, k]); return fin(v) ? v : NaN; }, c = { df: g('df'), mh: g('mh'), pw: g('pw'), at: g('at'), st: int(S.leaf(['pcard', u, 'st'])), sv: int(S.leaf(['saves', u, 'st'])) }; return c.mh > 0 && c.df >= 0 && c.pw >= 0 && c.at >= 0 ? c : null; }
  // ลองทุกการตีที่ค้างกับค่าที่เป็นไปได้ทุกชุด คืน { i, bf } ของอันแรกที่ตรง หรือ null พร้อมขอบของการตีล่าสุด
  fit(L, dm, c, A, w) {
    const mx = this.T.cap.length - 1, steps = [...new Set([c.sv, c.st].filter(s => s >= 0))], pws = [...new Set([A.pw, A.pw0].filter(x => x >= 0))]; if (!steps.length) steps.push(0);
    for (let i = 0; i < L.length; i++) {
      const h = L[i], ses = [...new Set([Math.min(mx, h.s), ...[h.lv, A.lv].filter(x => x >= 0).map(x => Math.min(mx, h.s, Math.floor(x) + 1))])];
      // ลองแบบไม่มีเกราะปราณให้ครบทุกชุดก่อน แล้วจึงลองแบบมีเกราะ ผลที่เข้าได้ทั้งสองแบบนับว่าไม่มีเกราะ
      for (const bf of [1, .5]) for (const se of ses) { const d = Math.min(h.d, this.T.cap[se][0]); for (const st of steps) for (const pw of pws) {
        const r = P.range(d, se, { pw }, { step: st, def: c.df, mhp: c.mh, pw: c.pw, atk: c.at, bf }); if (dm >= r[0] * (1 - TOL) - 1 && dm <= r[1] * (1 + TOL) + 1) return { i, bf, t: h.t };
        if (i === L.length - 1) { if (bf === 1) w.hi = Math.max(w.hi || 0, r[1]); else w.lo = Math.min(w.lo === undefined ? Infinity : w.lo, r[0]); }
      } }
    }
    return null;
  }
  count(target, f, now, late) {
    if (late) this.cnt.late++; if (f.bf === 1) { this.cnt.eq++; return; } this.cnt.sh++;
    const A = this.pl.get(target), dur = Math.max(this.V.sh.kbuff, this.V.sh.talw) * 1000 + SLACK;
    if ((this.sh.get(target) || 0) >= f.t - SLACK) this.cnt.shok++; else if (!A || f.t - A.unk < dur || f.t - this.t0 < dur) this.cnt.shu++; else this.cnt.shx++;
  }
  reply(target, attacker, dm, now) {
    const k = target + '|' + attacker, L0 = this.pend.get(k) || []; while (L0.length && now - L0[0].t > HT) { L0.shift(); this.cnt.norep++; }
    if (!L0.length) { this.pend.delete(k); this.cnt.orph++; return; } const c = this.card(target), A = this.pl.get(attacker);
    if (!c) { this.cnt.nocard++; L0.shift(); return; } if (!A || A.pw < 0) { this.cnt.nopw++; L0.shift(); return; }
    const w = {}, f = this.fit(L0, dm, c, A, w); if (f) { this.cnt.norep += f.i; L0.splice(0, f.i + 1); if (!L0.length) this.pend.delete(k); this.count(target, f, now, 0); return; }
    if (this.hold.length >= HMAX) { this.cnt.drop++; L0.shift(); return; } this.hold.push({ target, attacker, dm, L: L0.slice(), t: now, w }); L0.shift(); if (!L0.length) this.pend.delete(k); // ไม่ตรง ยังไม่นับ รอบัตรใบถัดไป
  }
  // บัตรใบใหม่ของคนโดนมาถึง คิดผลที่พักไว้ซ้ำด้วยค่าใหม่
  again(target, now) {
    for (let i = this.hold.length - 1; i >= 0; i--) { const q = this.hold[i]; if (q.target !== target) continue; const c = this.card(target), A = this.pl.get(q.attacker); if (!c || !A) continue; const f = this.fit(q.L, q.dm, c, A, q.w); if (f) { this.hold.splice(i, 1); this.count(target, f, now, 1); } }
  }
  sweep(now) {
    this.sweepT = now; for (let i = this.hold.length - 1; i >= 0; i--) { const q = this.hold[i]; if (now - q.t < HOLD) continue; this.hold.splice(i, 1); this.cnt[q.w.lo !== undefined && q.dm < q.w.lo * (1 - TOL) - 1 ? 'low' : q.w.hi !== undefined && q.dm > q.w.hi * (1 + TOL) + 1 ? 'high' : 'mid']++; }
    for (const [k, L] of this.pend) { while (L.length && now - L[0].t > HT) { L.shift(); this.cnt.norep++; } if (!L.length) this.pend.delete(k); }
    if (now - (this.idleT || 0) > IDLE) { this.idleT = now; for (const [u, a] of this.pl) if (now - a.t > 10 * IDLE) { this.pl.delete(u); this.sh.delete(u); } for (const [u, t] of this.sh) if (t < now) this.sh.delete(u); }
  }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี   us = เวลาที่ใช้ต่อการตีหรือผลหนึ่งครั้ง (ไมโครวินาที)
  status() { const n = this.cnt.hit + this.cnt.rep; return Object.assign({ on: this.mode, err: this.err, wait: this.hold.length, us: n ? Math.round(Number(this.ns / 1000n) / n) : 0 }, this.cnt); }
  guards(G) {
    G.reg({ id: 'hitin_tab', sys: 'ผู้คิดความเสียหายฝั่งคนโดน', n: 'ตารางเพดานและสูตรตรงกับเกมและอยู่ในโหมดที่ตั้งไว้', chk: () => (!this.T || !okT(this.T) ? 'ตารางเพดานเสีย' : !this.V || !okV(this.V) ? 'ค่าตัวอย่างสูตรเสีย' : this.mode !== this.want ? 'โหมดไม่ตรงกับที่ตั้งไว้' : ''), fix: () => { this.load(); }, off: () => { this.mode = 0; }, on: () => { this.load(); } });
    let e0 = this.err; G.reg({ id: 'hitin_mem', sys: 'ผู้คิดความเสียหายฝั่งคนโดน', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => { const n = this.err - e0; if (this.pl.size > 20000 || this.pend.size > KEYS || this.hold.length > HMAX || this.sh.size > 20000) return 'ที่จำไว้โตเกิน'; return n > 20 ? 'ผิดพลาด ' + n + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.reset(); }, off: () => { this.mode = 0; }, on: () => { e0 = this.err; this.load(); } });
  }
}
function start(srv, o) {
  const E = srv.engine, H = new HitIn(Object.assign({ store: srv.store, now: srv.o.now }, o || {})), w0 = E.onWrite;
  E.onWrite = (ops, auth) => { try { H.seen(ops, auth); } catch (e) { H.oops(e); } if (w0) w0(ops, auth); }; srv.S.hitin = H; return H;
}
module.exports = { HitIn, start, okV, same, VFILE };
