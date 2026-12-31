'use strict';
// ผู้ถือเลือดของบอสและอสูรร่วม (รอบ 329 ผู้บงการสั่ง 26 ธ.ค. 2569 02:30 ให้เอาระบบที่ค้างบนกระดานขึ้นเซิร์ฟเวอร์ ขั้นที่ 2 ของแผนใน docs/rules/all-ways-r321.md)
// เดิมเครื่องผู้เล่นบอกแรงสะสมของตัวเองกับบอกว่าบอสตายแล้ว ทุกเครื่องเชื่อตามนั้น   ตัวนี้ให้เซิร์ฟเวอร์ถือเลือดของทุกตัวเอง จากช่องที่เกมส่งอยู่แล้ว (bossdmg และช่อง bd ในตำแหน่ง) เกมไม่ต้องส่งอะไรเพิ่ม:
//   hp  แรงที่เพิ่มแต่ละครั้งต้องไม่เกินที่ขั้นพลังจริงของบัญชีทำได้ในเวลาที่ผ่านไป และบอกว่าตายได้เมื่อเลือดที่เหลือหมดได้จริงตามกำลังของคนที่กำลังตี   ขั้นตัดสินจริง: แรงที่เกินถูกลดเหลือเท่าที่ทำได้ คำบอกว่าตายที่เป็นไปไม่ได้ไม่มีผลกับใคร
//   end เลือดหมดแล้วสิบวินาทียังไม่มีเครื่องไหนบอกว่าตาย   ขั้นตัดสินจริง: เซิร์ฟเวอร์ประกาศเองว่าบอสตาย ทุกเครื่องเห็นพร้อมกัน คนที่ตีถึงเกณฑ์ได้รางวัล
//   get เงิน ของ และแต้มจากบอสในสมุดทุกเล่ม ต้องตรงกับการตายที่เซิร์ฟเวอร์จดไว้ และบัญชีนั้นมีส่วนตีถึง 1 ใน 50   ขั้นตัดสินจริง: ส่วนที่ไม่ตรงเป็นเหตุ rate เดิมของสมุด ผู้แก้ยอดทำต่อตามสวิตช์เดิม
// หน่วยของแรงคือส่วนในร้อยล้านของเลือดเต็ม (1e8 = หนึ่งหลอด) เหมือนที่เกมส่ง   9e8 = บอกว่าตาย   ทุกค่าเลือกข้างที่เป็นคุณกับผู้เล่น
// แต่ละเรื่องเริ่มที่คิดคู่เงียบๆ แล้วขึ้นขั้นเองเมื่อหลักฐานครบ (stage.js) แยกกันคนละขั้น เรื่องหนึ่งไม่แน่ไม่ถ่วงอีกสองเรื่อง   สั่งเองด้วย TH_BOSSHP หรือช่อง bosshp bossend bossget ใน judge.json (0 ปิด 1 เงียบ 2 ตัดสินจริง)
// ไม่ตัดสินเมื่อ: ไม่รู้ขั้นของบัญชี ไม่รู้จักอสูร ราชันโลกใบเล็ก (bossjade.js ดูอยู่) หรือช่วงที่เซฟครอบคลุมมีสายหลุดหรือเซิร์ฟเวอร์เพิ่งเริ่ม   พังเองเมื่อไร ปล่อยผ่านตามเดิม   หน้าสถานะมีแต่จำนวน
const { Stage } = require('./stage'), { PSL, SL } = require('./mobpow');
const KEEP = 'nmreg', DAY = 86400000, FULL = 1e8, KILL = 8e8, TOP = 4e8, SH = 2e6 /* ส่วนที่ต้องตีเองจึงได้รางวัลบอส 1 ใน 50 */, SURE = 100, SLACK = 20 /* ส่วนเผื่อของธาตุข่ม เกราะแตก ผลอาวุธ และเลือดไหล ต่อเพดานแรงต่อครั้งของขั้น ช่อง use ในหน้าสถานะบอกว่าคนจริงใช้ไปกี่ในพันของที่ยอม */, LEAD = 60000 /* ตีมาก่อนเซิร์ฟเวอร์เห็นครั้งแรกได้นานเท่านี้ */, LAG = 5000, SAME = 25000 /* บอกว่าตายห่างกันไม่เกินนี้คือครั้งเดียวกัน */, REB = 5000, QUIET = 10000, WAIT = 60000, FLOOR = 30 * 60000 /* ของตกจากบอสที่ล้มก่อนเซิร์ฟเวอร์เริ่ม อาจยังวางอยู่บนพื้นรอเก็บ */, FRESH = 120000, IDLE = 10 * 60000, DKEEP = 26 * 3600000, HOLE = 15 * 60000, FMAX = 5000, DMAX = 3000, TMAX = 20000;
const ONE = /^m~([a-z0-9_]{1,12})~[a-z0-9]{6}~[a-z0-9]{1,12}$/, LONG = new Set(['king', 'bsnake', 'pboar']) /* เกิดใหม่ครึ่งชั่วโมง ตัวอื่นหนึ่งนาที (respMs ในเกม ชุดทดสอบเทียบให้) */, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), fin = v => typeof v === 'number' && Number.isFinite(v);
// รอบ 367 (B367-01): ชื่อช่องของส่วนแบ่งหนึ่งอย่าง บอสตัวเดียวให้หินได้หลายชนิด (bd,บอส,sm กับ bd,บอส,sh) แต่ละชนิดคือส่วนแบ่งคนละอย่าง เดิมตัดเหลือ bd ทั้งคู่ จึงนับเป็นรับสองครั้งจากการตายครั้งเดียว
const payKey = w => { const L = String(w).split(','); return L[0] === 'bd' && L.length > 2 ? 'bd.' + L.slice(2).join('.') : L[0]; };
class BossHp {
  // o: { now, log, want, file (judge.json), every, beat, day, need: [hp, end, get], pow (ผู้ตัดสินการล้มอสูร ใช้ตารางกับขั้นของบัญชีจากที่นั่น) }
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { }, want: null, file: '', every: 60000, beat: 5000, day: 3 * DAY, need: [20000, 100, 500], pow: null }, o || {}); this.err = 0; this.lastE = ''; this.off = 0; this.cnt = { n: 0, over: 0, kill: 0, both: 0, early: 0, short: 0, again: 0, old: 0, nost: 0, unk: 0, fix: 0, quiet: 0, call: 0, use: 0, gok: 0, gno: 0, gcold: 0, gkind: 0, gcut: 0 }; this.at = this.at2 = this.t0 = this.o.now(); this.load(); this.stages(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ถือเลือดบอสผิดพลาด', this.lastE); }
  pow() { const P = this.o.pow || (this.srv.S && this.srv.S.mobpow); return P && P.ok ? P : null; }
  load() { this.t1 = this.o.now(); /* ก่อนเวลานี้ไม่รู้ว่าใครล้มอะไร */ this.F = new Map(); this.D = []; this.T = new Map(); this.KC = new Map(); this.RC = new Map(); this.seenK = new Set(); this.W = new Map(); this.X = new Map(); }
  stages() {
    const st = this.srv.store, E = this.srv.engine, mk = (key, nm, need) => { const p = [KEEP, '_' + key]; let mem = null; return new Stage({ now: this.o.now, log: this.o.log, nm, key, file: this.o.file, want: this.o.want, day: this.o.day, need, get: () => { let v = null; try { v = st && typeof st.get === 'function' ? st.get(p) : null; } catch (e) { } return v && typeof v === 'object' && v.t0 ? v : mem; }, put: v => { mem = v; if (E && typeof E.write === 'function') E.write(null, [{ p, v }], { admin: true }); } }); }, n = this.o.need;
    this.H = mk('bosshp', 'ผู้ถือเลือดบอส', n[0]); this.N = mk('bossend', 'ผู้ประกาศบอสตาย', n[1]); this.G = mk('bossget', 'ผู้ตัดสินส่วนแบ่งบอส', n[2]);
  }
  go(S) { if (!S.t0) { S.t0 = S.since = this.o.now(); S.c = 0; } return S; } // เริ่มนับหลักฐานตอนได้ตัดสินครั้งแรก ตัวเดินนาทีละครั้งเป็นคนเขียนลงดิสก์
  // รหัสบนฐานข้อมูลเป็นอสูรตัวไหน: อสูรร่วม m~ชนิด~เครื่อง~เลข ใช้ครั้งเดียว   บอสคือ แผนที่_ชนิด   อย่างอื่น (ราชัน อสูรในโลกใบเล็ก แผงขายของ) = ไม่ตัดสิน
  kind(bid) {
    let r = this.KC.get(bid); if (r !== undefined) return r; r = null; const P = this.pow(), M = P && P.M.mob; if (!M || typeof bid !== 'string' || bid.length > 40) return null; const x = ONE.exec(bid);
    if (x) { if (own(M, x[1]) && !M[x[1]][3]) r = { k: x[1], one: 1 }; } else if (bid.length < 40 && !/^(wb|rj|pw)/.test(bid)) for (let i = bid.indexOf('_'); i > 0; i = bid.indexOf('_', i + 1)) { const k = bid.slice(i + 1); if (own(M, k) && M[k][3]) { r = { k, one: 0, w: LONG.has(k) ? 1800000 : 60000 }; break; } }
    if (this.KC.size > TMAX) this.KC.clear(); this.KC.set(bid, r); return r;
  }
  // ขั้นจริงของบัญชีจากสมุดขั้นพลัง จำไว้ 20 วินาที   NaN = ไม่รู้
  step(uid, now) { let r = this.RC.get(uid); if (r && now - r[1] < 20000) return r[0]; const s = this.pow().raw(uid); if (this.RC.size > TMAX) this.RC.clear(); this.RC.set(uid, [s, now]); return s; }
  // แรงสูงสุดต่อวินาที หน่วยส่วนในร้อยล้านของเลือดเต็ม   เกมไม่กดพลังข้ามขั้นกับบอส อสูรทั่วไปกดตามขั้น
  rate(K, s) {
    if (!fin(s)) return Infinity; const P = this.pow(), m = P.M.mob[K.k]; if (K.one) return P.dps(K.k, s) / m[0] * FULL; /* อสูรทั่วไปใช้ส่วนเผื่อของ mobpow.js */ const T = P.F, i = Math.max(0, Math.min(T.cap.length - 1, Math.floor(s))), c = T.cap[i];
    return ((c[0] * T.lim.p[0] + c[1] * T.lim.u[0]) * P.P.thr(m[1], i) * SLACK + c[2] * T.lim.u[0] * PSL) / m[0] * FULL;
  }
  gm(uid) { const M = this.srv.S && this.srv.S.money; try { return !!(M && M.isGm(uid)); } catch (e) { return false; } }
  // หนึ่งคำบอกจากเครื่อง: บัญชี uid ตีตัว bid สะสม d  kt เวลาที่บอกว่าตาย (0 = ยังไม่ตาย)   คืนแรงที่เซิร์ฟเวอร์รับ หรือ -1 = รับตามที่บอก
  take(uid, bid, d, kt, now) {
    const K = this.kind(bid); if (!K) { this.cnt.unk++; return -1; } const kill = kt > 0; if (kill) d = 0;
    let f = this.F.get(bid); if (f && f.dead && !K.one && now - f.dead >= K.w - REB) { this.F.delete(bid); f = null; } if (!f) { if (this.F.size >= FMAX) this.prune(now, 1); this.F.set(bid, f = { K, U: new Map(), dead: 0, r: null, full: 0, t: now }); } f.t = now; if (!K.one) { this.trace(uid, K.k, now); }
    const s = this.step(uid, now), free = !fin(s) || this.gm(uid); if (!fin(s)) this.cnt.nost++; let u = f.U.get(uid); if (!u) f.U.set(uid, u = { d: 0, a: 0, t: now - LEAD }); const lim = free ? Infinity : this.rate(K, s) * (now - u.t + LAG) / 1000; this.go(this.H);
    if (!kill) {
      if (d < u.d) { u.d = 0; u.a = 0; } // อสูรคืนถิ่นแล้วเริ่มสู้ใหม่ เครื่องเริ่มนับแรงใหม่
      const inc = d - u.d; if (inc <= 0) { u.t = now; return f.dead ? -1 : Math.round(u.a); } const over = inc > lim * (1 + 1e-9) + 1; u.a += Math.min(inc, lim); u.d = d; u.t = now; this.cnt.n++; if (!over && lim < Infinity && !K.one) { const x = Math.ceil(inc / (lim + 1) * 1000); if (x > this.cnt.use) this.cnt.use = x; } if (over) { this.cnt.over++; this.H.bad(uid, inc > lim * SURE); } else this.H.hit(uid);
      if (f.dead) { if (now - f.dead < SAME && f.r && u.a >= SH) this.give(f.r, uid); return -1; } if (!f.full && !K.one && this.sum(f, now, FRESH) >= FULL * 1.02) f.full = now; return Math.round(Math.min(TOP, u.a));
    }
    kt = Math.min(kt, now); if (now - kt > SAME) { // บอกซ้ำของการตายครั้งก่อน เกมบอกซ้ำทุกครั้งที่ส่งตำแหน่งจนบอสเกิดใหม่
      if (f.dead || now - kt >= (K.w || SAME)) { this.cnt.old++; return -1; } if (now - this.t0 < K.w + 60000) { this.cnt.old++; this.die(f, uid, kt, now); return -1; } // เซิร์ฟเวอร์เพิ่งเริ่มใหม่ ไม่เห็นการสู้ เชื่อตามที่บอก   เปิดมานานแล้ว = สายหลุดตอนล้ม คิดเหมือนการล้มปกติ
    }
    if (f.dead) { if (Math.abs(kt - f.dead) > SAME) { this.cnt.again++; return 0; } if (f.r && !f.r.s.has(uid)) { if (u.a >= SH || lim >= SH) { this.cnt.both++; this.give(f.r, uid); } } return -1; }
    let left = FULL - this.sum(f, now, Infinity), can = lim; for (const [h, v] of f.U) if (h !== uid && now - v.t < FRESH) { const hs = this.step(h, now); can += fin(hs) ? this.rate(K, hs) * (now - v.t + LAG) / 1000 : Infinity; } // แรงที่ตีไปแล้วแต่ยังไม่ได้บอก
    this.cnt.kill++; if (left > can * (1 + 1e-9) + 1) { this.cnt.short++; this.H.bad(uid, left > can * SURE); if (this.mode(this.H) === 2) return Math.round(Math.min(TOP, u.a)); } else { this.H.hit(uid); if (!K.one) this.go(this.N).hit(uid); } if (left > FULL * .5) this.cnt.early++; this.die(f, uid, kt, now); return -1;
  }
  sum(f, now, w) { let s = 0; for (const v of f.U.values()) if (now - v.t < w) s += v.a; return s; }
  rec(k, now) { const r = { k, t: now, s: new Map() }; this.D.push(r); if (this.D.length > DMAX) { this.t1 = Math.max(this.t1, this.D.shift().t); } this.seenK.add(k); return r; }
  give(r, uid) {
    if (r.s.has(uid)) return; const c = {}, x = uid + '|' + r.k, w = this.W.get(x); r.s.set(uid, c); if (!w) return; // เซฟมาถึงก่อนคำบอกว่าตาย: ตัดยอดที่รออยู่
    for (const key of Object.keys(w.n)) { const y = Math.min(1, w.n[key]); c[key] = y; w.n[key] -= y; if (w.n[key] <= 1e-6) { delete w.n[key]; this.cnt.gok++; this.go(this.G).hit(uid); } } if (!Object.keys(w.n).length) this.W.delete(x);
  }
  // รอครบหนึ่งนาทีแล้วยังไม่มีการตายมารองรับ = ไม่ตรงจริง   บัญชีนี้หมดสิทธิ์รอไปหกชั่วโมง ครั้งต่อไปถูกตัดสินทันที
  owe(now) { for (const [x, w] of this.W) { if (now - w.t < WAIT) continue; this.W.delete(x); const uid = x.slice(0, x.indexOf('|')), tr = this.T.get(x); this.cnt.gno++; this.X.set(x, now); this.go(this.G).bad(uid, !tr || tr < w.lo); } for (const [x, t] of this.X) if (now - t > 6 * 3600000) this.X.delete(x); }
  die(f, by, t, now) { f.dead = t; f.full = 0; if (f.K.one) return; f.r = this.rec(f.K.k, now); if (by) this.give(f.r, by); for (const [h, v] of f.U) if (v.a >= SH) this.give(f.r, h); }
  trace(uid, k, now) { const x = uid + '|' + k; if (this.T.size > TMAX) { this.T.clear(); this.t1 = now; } this.T.set(x, now); }
  mode(S) { return this.off || !this.pow() ? 0 : S.mode; }
  // ก่อนฐานข้อมูลรับ: คิดทุกคำบอกของเรื่องเลือด   โหมด 2 แก้ค่าที่เกินให้เท่าที่ทำได้ (คัดลอกก่อนแก้ ไม่แตะของเดิม)   โหมด 1 ไม่แก้อะไร
  pre(ops, auth) {
    if (!auth || typeof auth.uid !== 'string') return ops; let out = null;
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i], p = op.p, v = op.v; if (v === null || v === undefined) continue; let kd = 0, b = null;
      if (p[0] === 'bossdmg') { if (p[2] !== auth.uid) continue; if (p.length === 3 && typeof v === 'object' && v.v === 2 && fin(v.d) && v.d >= 0) { kd = 1; b = [p[1], v.d, v.d >= KILL ? (fin(v.t) ? v.t : 1) : 0]; } else if (p.length === 4 && p[3] === 'd' && fin(v) && v >= 0) { kd = 2; b = [p[1], v, v >= KILL ? this.o.now() : 0]; } else continue; }
      else if (p[0] === 'presence' && p[2] === auth.uid) { const a = p.length === 3 && typeof v === 'object' ? v.bd : p.length === 4 && p[3] === 'bd' ? v : null; if (!a || typeof a !== 'object' || typeof a[0] !== 'string' || a[3] !== 2) continue; kd = 3; b = [a[0], fin(a[1]) && a[1] > 0 ? Math.min(TOP, a[1]) : 0, fin(a[2]) && a[2] > 0 ? a[2] : 0]; if (!b[1] && !b[2]) continue; }
      else continue; if (this.off || !this.pow()) return ops;
      try {
        const r = this.take(auth.uid, b[0], b[1], b[2], this.o.now()); if (r < 0 || this.mode(this.H) !== 2) continue; if (!b[2] && r >= b[1] - 1) continue; this.cnt.fix++; if (!out) out = ops.slice();
        if (kd === 1) out[i] = Object.assign({}, op, { v: Object.assign({}, v, { d: r, t: b[2] ? this.o.now() : v.t }) }); else if (kd === 2) out[i] = Object.assign({}, op, { v: r }); else { const src = p.length === 3 ? v.bd : v, nb = Array.isArray(src) ? src.slice() : Object.assign({}, src); nb[1] = r; nb[2] = 0; out[i] = Object.assign({}, op, { v: p.length === 3 ? Object.assign({}, v, { bd: nb }) : nb }); }
      } catch (e) { this.oops(e); }
    }
    return out || ops;
  }
  // สมุดเรียกผ่าน mobpow.see ทุกรายการที่ได้จากบอส: q จำนวนตัว e รายการ   คืนข้อความว่าง หรือ rate เมื่อขั้นตัดสินจริงและไม่ตรงกับการตายที่จดไว้
  paid(M, uid, k, q, e) {
    const mode = this.mode(this.G); if (!mode || !(q > 0)) return '';
    try {
      const now = this.o.now(), S9 = this.srv.S, key = (M === S9.items ? 'i.' : M === S9.realm ? 'r.' : 'm.') + payKey(e.w); if (this.gm(uid)) return ''; let need = q; for (const r of this.D) { if (r.k !== k || now - r.t > DKEEP) continue; const c = r.s.get(uid); if (!c) continue; const x = Math.min(need, 1 - (c[key] || 0)); if (x > 0) { c[key] = (c[key] || 0) + x; need -= x; } if (need <= 1e-6) break; }
      if (need <= 1e-6) { this.cnt.gok++; this.go(this.G).hit(uid); return ''; }
      // ช่วงที่เซฟนี้ครอบคลุมนับย้อนสามเซฟ เห็นไม่ครบ มีช่วงที่เครื่องหายไป หรือเซิร์ฟเวอร์เพิ่งเริ่ม = ไม่รู้ ไม่ตัดสิน
      const a = this.pow().sv.get(uid), old = a ? a.filter(t => t < now - 2000) : []; if (old.length < 3 || old[2] - SL <= this.t1 + FLOOR || now - old[0] > HOLE || old[0] - old[1] > HOLE || old[1] - old[2] > HOLE) { this.cnt.gcold++; return ''; } if (!this.seenK.has(k)) { this.cnt.gkind++; return ''; } // ยังไม่เคยเห็นบอสชนิดนี้ตายผ่านเซิร์ฟเวอร์เลย ไม่รู้ว่าเกมส่งมาไหม
      const x = uid + '|' + k, lo = old[2] - SL; if (!this.X.has(x) || mode !== 2) { let w = this.W.get(x); if (!w) { if (this.W.size > TMAX) this.W.clear(); this.W.set(x, w = { t: now, lo, n: {} }); } w.n[key] = (w.n[key] || 0) + need; return ''; } // เซฟกับคำบอกว่าตายมาคนละทาง เซฟมาก่อนได้ รอหนึ่งนาที
      this.cnt.gno++; this.go(this.G).bad(uid, !this.T.has(x) || this.T.get(x) < lo); this.cnt.gcut++; e.lim = Math.max(0, Math.min(1, (q - need) / q)); return 'rate';
    } catch (err) { this.oops(err); return ''; }
  }
  // ทุกห้าวินาที: เลือดหมดแล้วแต่ไม่มีเครื่องไหนบอกว่าตาย (เครื่องที่ตีครั้งสุดท้ายหลุดไปพอดี)
  beat() {
    const now = this.at2 = this.o.now(); if (this.off || !this.pow()) return; for (const [bid, f] of this.F) {
      if (!f.full || f.dead || now - f.full < QUIET) continue; if (this.sum(f, now, FRESH) < FULL * 1.02) { f.full = 0; continue; } this.cnt.quiet++; const m = this.mode(this.N); this.go(this.N).bad('', false); f.full = 0; if (m !== 2) { f.full = Infinity; continue; }
      let top = '', b = -1; for (const [h, v] of f.U) if (v.a > b) { b = v.a; top = h; } try { this.srv.engine.write(null, [{ p: ['bossdmg', bid, top], v: { d: 9e8, t: now, v: 2 } }], { admin: true }); this.cnt.call++; this.die(f, top, now, now); } catch (e) { this.oops(e); }
    }
  }
  prune(now, hard) { for (const [k, f] of this.F) if (now - f.t > (f.dead && !f.K.one ? f.K.w + 60000 : f.dead ? 60000 : IDLE)) this.F.delete(k); if (hard && this.F.size >= FMAX) { let n = FMAX >> 2; for (const k of this.F.keys()) { this.F.delete(k); if (--n <= 0) break; } } while (this.D.length && now - this.D[0].t > DKEEP) this.D.shift(); for (const [k, t] of this.T) if (now - t > DKEEP) this.T.delete(k); }
  tick() { this.at = this.o.now(); this.prune(this.at); this.owe(this.at); for (const S of [this.H, this.N, this.G]) if (S.t0) S.tick(); else S.pick(); } /* ไม่เขียนอะไรจนกว่าจะได้ตัดสินครั้งแรก (แบบเดียวกับ B316-08) */
  arm() { clearInterval(this.iv); clearInterval(this.iv2); this.at = this.at2 = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv2 = setInterval(() => { try { this.beat(); } catch (e) { this.oops(e); } }, this.o.beat); this.iv.unref(); this.iv2.unref(); }
  stop() { clearInterval(this.iv); clearInterval(this.iv2); }
  // ลองคิดกับคู่ที่รู้คำตอบ: บอสตัวเดียวกัน ขั้นสูงสุดต้องแรงกว่าขั้นต่ำสุด และทุกค่าเป็นตัวเลขที่ใช้ได้
  test() { const P = this.pow(); if (!P) return ''; /* ตารางเสีย mobpow_tab ดูอยู่ ตัวนี้หยุดตัดสินเอง */ const k = Object.keys(P.M.mob).find(x => P.M.mob[x][3]); if (!k) return 'ไม่มีบอสในตาราง'; const K = { k, one: 0 }, a = this.rate(K, 0), b = this.rate(K, P.F.cap.length - 1); return a > 0 && b > a && fin(b) && this.kind('z1_' + k) && this.kind('z1_' + k).k === k ? '' : 'คิดผิด'; }
  status() { const o = S => (this.off || !this.pow() ? 0 : S.mode); return Object.assign({ on: o(this.H), end: o(this.N), get: o(this.G), clean: [this.H.hours(), this.N.hours(), this.G.hours()], day: this.H.days(), back: this.H.back + this.N.back + this.G.back, err: this.err, live: this.F.size, dead: this.D.length }, this.cnt); }
  warn() { return this.err > 20 ? ['ผู้ถือเลือดบอสผิดพลาด ' + this.err + ' ครั้ง'] : []; }
  guards(G) {
    G.reg({ id: 'bosshp_on', sys: 'ผู้ถือเลือดบอส', n: 'ตัวเดินของการนับหลักฐานและการประกาศบอสตายยังเดินอยู่ และยังต่ออยู่กับทางเข้าฐานข้อมูล', chk: () => { const t = this.o.now(); return t - this.at > 5 * this.o.every + 5000 || t - this.at2 > 12 * this.o.beat + 5000 ? 'ตัวเดินหยุด' : this.live && !this.live() ? 'หลุดจากทางเข้าฐานข้อมูล' : ''; }, fix: () => { this.arm(); this.tick(); if (this.link) this.link(); } });
    let e0 = this.err; G.reg({ id: 'bosshp_mem', sys: 'ผู้ถือเลือดบอส', n: 'คิดถูก ไม่ผิดพลาดซ้ำ และที่จำไว้ไม่โตเกิน', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.F.size > FMAX + 1 || this.D.length > DMAX + 1 || this.T.size > TMAX + 1 || this.W.size > TMAX + 1 ? 'ที่จำไว้โตเกิน' : this.test()), fix: () => { e0 = this.err; this.load(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); } });
  }
}
function start(srv, o) {
  const E = srv.engine, B = new BossHp(srv, Object.assign({ now: srv.o.now }, o || {})); let p0 = null, ping = 0; const hook = (ops, auth) => { ping++; if (p0) ops = p0(ops, auth); return ops.length ? B.pre(ops, auth) : ops; };
  B.live = () => { const n = ping; try { if (E.pre) E.pre([], null); } catch (e) { return false; } return ping > n; }; B.link = () => { if (!B.live()) { p0 = E.pre || null; E.pre = hook; } }; B.link(); B.arm(); srv.S.bosshp = B; return B;
}
module.exports = { BossHp, start, FULL, SH, SURE, LONG, SAME, QUIET, WAIT };
