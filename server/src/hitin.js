'use strict';
// ผู้คิดความเสียหายฝั่งคนโดนตอนผู้เล่นตีกัน (รอบ 306 กฎสูงสุดข้อสอง เซิร์ฟเวอร์ต้องตัดสินทุกอย่าง ผู้บงการสั่ง 25 ธ.ค. 2569 03:23)
// ขั้นที่ 1 ของสามขั้น: คิดคู่ไปเงียบๆ เซิร์ฟเวอร์คิดความเสียหายและเกราะปราณเองจากสูตรเดียวกับเกม (server/rules/pvp-in.js) แล้วเทียบกับที่เครื่องของคนโดนรายงานกลับ
// นับอย่างเดียว ไม่แตะค่าใด ไม่ปฏิเสธการเขียนใด ไม่ส่งอะไรถึงผู้เล่น ปิดได้ด้วย TH_HITIN=0   ต่อจากผู้ตัดสินฝั่งคนตีของรอบ 287 (fight.js) ไม่ทับกัน
// ของที่เซิร์ฟเวอร์ใช้คิด: การตี pvp/คนโดน/คนตี (d e s)   ผลที่คนโดนรายงาน pvp/คนตี/คนโดน x = r|ความเสียหาย|เลือดที่เหลือ   ค่าพลังของคนโดนจากบัตร pcard (df mh pw at st)
//   ขั้นของคนโดนจากเซฟ   พลังรวมและขั้นของคนตีจากช่องตำแหน่ง (ค่าเดียวกับที่เครื่องคนโดนเห็น)   เกราะปราณจากรหัสการกระทำ kbuff กับ talw ในช่องตำแหน่ง
// ผล: eq ตรงกับที่เซิร์ฟเวอร์คิด   sh ตรงแบบมีเกราะปราณ แยกเป็น shok เซิร์ฟเวอร์เห็นว่ากางจริง  shu ยังไม่รู้ (เซิร์ฟเวอร์เพิ่งเริ่ม หรือรหัสตกหล่น)  shx เซิร์ฟเวอร์ไม่เห็นว่ากาง (รอบ 320 B320-09: ผลที่โดนมาถึงก่อนรหัสกางเกราะได้ 0.6 วินาที จึงพักไว้จนตำแหน่งใบใหม่ของคนโดนมาถึงก่อนนับ)
//   low รายงานน้อยกว่าที่ควรโดน   high มากกว่า   mid อยู่ระหว่างแบบมีกับไม่มีเกราะ   ผลที่ไม่ตรงพักไว้รอบัตรใบถัดไปก่อนนับ (บัตรช้ากว่าค่าจริงได้ราว 4 วินาที เช็คลิสต์ข้อ 80)
//   old ตรงแบบเลขก่อนรอบ 317 (เล็กกว่าตัวคูณเลือดของขั้นเท่า) = เกมรุ่นเก่าที่ยังไม่รีเซ็ต นับแยก หลักฐานเริ่มนับใหม่จนกว่าจะหมด (tally.js)   hpx เลือดที่เหลือหลังโดนมากกว่าที่เป็นไปได้ (เลือดเต็มลบความเสียหายครั้งนั้น)
//   ขึ้นต้นด้วย u = ศิษย์ ผู้อาวุโส และสัตว์อสูรของผู้เล่นอื่นตีตัวผู้เล่น (รอบ 317 เครื่องคนโดนรายงานหนึ่งในสี่ครั้ง x = q|u|ชนิด|ความเสียหาย|เลือดที่เหลือ)
//   ขึ้นต้นด้วย v = ศิษย์ ผู้อาวุโส และสัตว์อสูรที่โดนตี (รอบ 320 เครื่องเจ้าของรายงานหนึ่งในสี่ครั้ง x = q|v|ชนิดผู้ตี|รหัสหน่วยรบ|ความเสียหาย|เลือดที่เหลือ) ขั้นกับป้องกันของศิษย์จากบัตรเจ้าของ (eq รายการ fo:) ของสัตว์อสูรจากช่องตำแหน่ง (pt)
//     vbad ไม่ตรงที่เซิร์ฟเวอร์คิด   vhpx เลือดที่เหลือมากกว่าที่เป็นไปได้   vnon ยังไม่มีข้อมูลของหน่วยรบนั้น ไม่ตัดสิน
//   dup ผลเดิมมาซ้ำใน 15 วินาที (ส่งซ้ำ หรือสองเครื่องของบัญชีเดียวโดนครั้งเดียวกัน) ไม่นับเป็นผลใหม่ (รอบ 320 ทางพัง W03 W05)
// โหมด 2 (รอบ 317 กฎสูงสุดข้อสองขั้นที่ 3): เซิร์ฟเวอร์คิดความเสียหายแล้วแนบไปกับการตีที่ช่อง r เครื่องคนโดนใช้เลขนี้แทนการคิดเอง (pw304See ใน combat-system.js) กฎฐานข้อมูลไม่ให้เครื่องผู้เล่นเขียนช่อง r
//   แนบเฉพาะเมื่อแน่ใจ: มีบัตร ขั้นในบัตรตรงกับเซฟ และแน่ใจว่าไม่ได้กางเกราะปราณ (st แนบแล้ว ns ไม่แนบ) ที่เหลือเครื่องคนโดนคิดเองแล้วเซิร์ฟเวอร์เทียบตามเดิม เกมรุ่นเก่าไม่อ่านช่อง r จึงคิดเองเหมือนเดิม
//   ไม่ตั้ง TH_HITIN = เริ่มที่โหมด 1 แล้วเลื่อนเป็น 2 เองเมื่อหลักฐานบนเครื่องจริงครบ (tally.js) ผู้เล่นตี (mode) ศิษย์และสัตว์อสูรตี (um) กับศิษย์และสัตว์อสูรโดนตี (vm) เลื่อนแยกกัน   ตั้ง 1 = เงียบเสมอ 2 = ตัดสินจริงทันที
// พังเองเมื่อไร นับ err แล้วปล่อยทุกอย่างผ่านตามเดิม
const fs = require('fs'), path = require('path'), P = require('../rules/pvp-in'), { real, okT, FILE } = require('./fight');
const VFILE = path.join(__dirname, '..', 'rules', 'pvp-in-vectors.json');
const REPX = /^r\|([0-9a-z]{1,12})\|(\d{1,3})$/, REPU = /^q\|u\|([pf])\|([0-9a-z]{1,12})\|(\d{1,3})$/, UHX = /^([pf])\|[^|]{0,24}\|\|[^|]{0,24}$/, UNX = /^([Ppf])\|[^|]{0,24}\|(p|f\d{1,2})\|([^|]{0,24})$/, REPV = /^q\|v\|([Ppf])\|(p|f\d{1,2})\|([0-9a-z]{1,12})\|(\d{1,3})$/, ACTX = /^[A-Z]([a-z0-9.]*):([0-9a-z]{1,4})$/, SHC = /^x?(kbuff|talw)$/, SEQ = 1679616;
const HT = 15000, HOLD = 6000, TOL = .02, SLACK = 3000, IDLE = 60000, PMAX = 16, KEYS = 5000, HMAX = 2000, LAST = 6;
const fin = v => typeof v === 'number' && Number.isFinite(v), int = v => (Number.isInteger(v) && v >= 0 ? v : -1);
// ป้องกันสูงสุดของศิษย์ขั้นหนึ่ง = พื้นฐาน x แต้มสงครามสำนักเต็ม 5 เท่า x ชุดร้านหยกเต็ม 1.6 เท่า (sect-npc-system.js fDef) ป้องกันของสัตว์อสูรคิดจากขั้นและความแข็งแกร่ง (pDef)
const FDMX = st => Math.ceil((20 + 12 * st) * 8), PTD = (rm, st) => Math.round((20 + 12 * rm) * (1 + .08 * st)), ptOf = t => { const rm = t && fin(t[4]) ? Math.floor(t[4]) : -1, st = t && fin(t[9]) ? Math.floor(t[9]) : -1, m = t && fin(t[12]) ? t[12] : 0; return rm >= 0 && rm < 60 && st >= 0 && st <= 20 ? [rm, st, m] : null; }, nkOf = k => (k.endsWith('|u') ? 'unorep' : /\|v(p|f\d{1,2})$/.test(k) ? 'vnorep' : 'norep');
const okV = V => !!V && !!V.sh && fin(V.sh.kbuff) && V.sh.kbuff > 0 && fin(V.sh.talw) && V.sh.talw > 0 && Array.isArray(V.vec) && V.vec.length >= 100 && V.vec.every(r => Array.isArray(r) && r.length === 12 && r.every(fin));
// สูตรของเซิร์ฟเวอร์ตรงกับค่าที่อ่านจากเกมจริงทุกแถวหรือไม่ (ไม่ตรง = ห้ามใช้คิด)
const same = V => V.vec.every(q => { const me = { step: q[3], def: q[4], mhp: q[5], pw: q[6], atk: q[7], bf: q[8] }; return P.dmgIn(q[0], q[1], { pw: q[2] }, me, .9) === q[9] && P.dmgIn(q[0], q[1], { pw: q[2] }, me, 1) === q[10] && P.dmgIn(q[0], q[1], { pw: q[2] }, me, 1.1) === q[11]; });
const ZERO = () => ({ hit: 0, rep: 0, eq: 0, sh: 0, shok: 0, shu: 0, shx: 0, low: 0, high: 0, mid: 0, late: 0, orph: 0, norep: 0, nocard: 0, nopw: 0, drop: 0, old: 0, hpx: 0, uhit: 0, urep: 0, ueq: 0, ush: 0, ubad: 0, uorph: 0, unorep: 0, vhit: 0, vrep: 0, veq: 0, vbad: 0, vhpx: 0, vnon: 0, vorph: 0, vnorep: 0, dup: 0, st: 0, ns: 0 });
class HitIn {
  // o: { store, now?, mode?, tables?, vectors?, log? }
  constructor(o) { this.o = Object.assign({ now: Date.now, log: () => { } }, o); this.want = o.mode === undefined ? 1 : o.mode; this.um = this.want === 2 ? 2 : 1; this.vm = this.um; this.mode = 0; this.err = 0; this.lastE = ''; this.ns = 0n; this.cnt = ZERO(); this.reset(); this.load(); }
  reset() { this.pl = new Map(); this.sh = new Map(); this.pend = new Map(); this.last = new Map(); this.hold = []; this.sweepT = this.o.now(); this.t0 = this.o.now(); }
  load() {
    let T = this.o.tables, V = this.o.vectors; if (!T) try { T = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { T = null; } if (!V) try { V = JSON.parse(fs.readFileSync(VFILE, 'utf8')); } catch (e) { V = null; }
    this.T = okT(T) ? T : null; this.V = okV(V) && same(V) ? V : null; this.mode = this.T && this.V ? this.want : 0;
    if (!this.T || !this.V) this.o.log('ผู้คิดความเสียหายฝั่งคนโดนปิดตัวเอง ตารางหรือสูตรไม่ตรงกับเกม');
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้คิดความเสียหายฝั่งคนโดนผิดพลาด', this.lastE); }
  tune(m) { this.want = m; if (this.mode) this.mode = m; } tuneU(m) { this.um = m; } tuneV(m) { this.vm = m; } // รอบ 317: เลื่อนหรือถอยโหมดระหว่างทำงาน
  note(id, bad, u, k) { this.cnt[k]++; if (this.tap) this.tap(id, bad, u, k); } // นับหนึ่งผล แล้วบอกสมุดนับผลเทียบ (tally.js)
  // ผลที่จับคู่ได้ของคู่นี้ใน HT ไม่เกิน LAST รายการ [ผล, เวลา, การตีที่ถูกจับคู่, 1 = ไม่มีเกราะ]   ใช้เฉพาะผลที่เข้ากับการตีที่ค้างไม่ได้ จึงไม่ทำให้การตีจริงถูกข้าม
  // เท่ากับผลก่อนหน้า = ผลเดิมมาซ้ำ   เข้ากับการตีที่ถูกจับคู่ไปแล้ว = ผลซ้ำของครั้งก่อนมาแย่งจับคู่ไป เพราะแรงใกล้กันพอดี ตัวจริงจึงมาทีหลัง (B320-10)
  got(k, dm, now, h, bf) { let a = this.last.get(k); if (!a) { if (this.last.size >= KEYS) return; this.last.set(k, a = []); } a.push([dm, now, h, bf]); if (a.length > LAST) a.shift(); }
  dupe(k, dm, now, fits) { const a = this.last.get(k); if (!a || !a.some(q => now - q[1] <= HT && (Math.abs(dm - q[0]) <= q[0] * TOL + 1 || fits([q[2]])))) return false; this.cnt.dup++; return true; }
  // ผลที่เข้ากับการตีที่ค้างได้เฉพาะแบบมีเกราะ ทั้งที่ไม่เห็นว่ากาง และเท่ากับผลแบบไม่มีเกราะที่เพิ่งจับคู่ = ผลเดิมมาซ้ำตอนมีการตีแรงสองเท่าค้างอยู่ ไม่ใช่เกราะปลอม
  dupe1(k, dm, now) { const a = this.last.get(k); if (!a || !a.some(q => q[3] === 1 && now - q[1] <= HT && Math.abs(dm - q[0]) <= q[0] * TOL + 1)) return false; this.cnt.dup++; return true; }
  who(u, now) { let a = this.pl.get(u); if (!a) this.pl.set(u, a = { pw: -1, pw0: -1, lv: -1, seq: -1, unk: 0, t: now }); a.t = now; return a; }
  // รหัสการกระทำในช่องตำแหน่งเก็บ 6 รหัสล่าสุดและส่งซ้ำทุกครั้ง นับเฉพาะรหัสใหม่ตามเลขลำดับ รหัสตกหล่น = ยังไม่รู้ว่ากางเกราะอยู่หรือไม่
  act(u, s, now) {
    const m = typeof s === 'string' ? ACTX.exec(s) : null; if (!m) return; const a = this.who(u, now), q = m[1] ? m[1].split('.') : [], seq = parseInt(m[2], 36); if (!fin(seq) || seq === a.seq) return;
    const n = a.seq < 0 ? -1 : (seq - a.seq + SEQ) % SEQ; a.seq = seq; if (n < 0) return; if (n > q.length) a.unk = now; // เห็นครั้งแรก = เพิ่งเข้าเกม เกราะปราณเริ่มที่ศูนย์ (ช่วงแรกหลังเซิร์ฟเวอร์เริ่มนับว่ายังไม่รู้ด้วย t0)
    for (const c of q.slice(-Math.min(n, q.length))) { const k = SHC.exec(c); if (k) this.sh.set(u, Math.max(this.sh.get(u) || 0, now + this.V.sh[k[1]] * 1000 + SLACK)); }
  }
  row(u, v, now) { const a = this.who(u, now); if (fin(v.pw) && v.pw >= 0 && v.pw !== a.pw) { a.pw0 = a.pw; a.pw = v.pw; } if (fin(v.lv)) a.lv = v.lv; if (v.pt !== undefined) { const q = ptOf(v.pt); if (!a.pt || !q || q.some((x, i) => x !== a.pt[i])) { a.pt0 = a.pt; a.pt = q; } } if (v.a !== undefined) this.act(u, v.a, now); }
  seen(ops, auth) {
    if (!this.mode) return; const now = this.o.now(); let t0 = 0n;
    for (const op of ops) {
      const p = op.p, v = op.v;
      if (p[0] === 'presence') { if (p.length === 3 && v !== null && typeof v === 'object') this.row(p[2], v, now); else if (p.length === 4 && (p[3] === 'pw' || p[3] === 'lv' || p[3] === 'a' || p[3] === 'pt')) this.row(p[2], { [p[3]]: v }, now); else if (p.length === 4 && p[3] === 't' && v !== null) { const A = this.pl.get(p[2]); if (A) A.t = now; } if (this.hold.length && this.hold.some(q => (q.v === 'p' || q.sh) && q.target === p[2])) this.again(p[2], now); continue; }
      if (p[0] === 'pcard') { if (p.length >= 2 && this.hold.length) this.again(p[1], now); continue; }
      if (p[0] !== 'pvp' || p.length !== 4 || v === null || typeof v !== 'object' || !auth || auth.uid !== p[2]) continue;
      if (!t0) t0 = process.hrtime.bigint();
      const um = v.d !== undefined && v.k !== 1 && typeof v.x === 'string' ? UHX.exec(v.x) : null; // รอบ 317 ศิษย์และสัตว์อสูรตีตัวผู้เล่น (ใช้สูตรเดียวกันตั้งแต่รอบ 304)
      const un = v.d !== undefined && v.k !== 1 && !um && typeof v.x === 'string' ? UNX.exec(v.x) : null; // รอบ 320 ศิษย์และสัตว์อสูรของ p[1] โดนตี
      if (un) { const d = real(v); if (!(d > 0)) continue; this.cnt.vhit++; const k = p[1] + '|' + p[2] + '|v' + un[2]; let L = this.pend.get(k); if (!L) { if (this.pend.size >= KEYS) { this.cnt.drop++; continue; } this.pend.set(k, L = []); }
        const A = this.pl.get(p[2]); L.push({ d, s: Math.max(0, Math.floor(+v.s) || 0), t: now, lv: A ? A.lv : -1, u: un[1], nm: un[3] }); if (L.length > PMAX) { L.shift(); this.cnt.vnorep++; } continue; }
      if (v.d !== undefined && v.k !== 1 && (!v.x || um)) {
        const d = real(v); if (!(d > 0)) continue; this.cnt[um ? 'uhit' : 'hit']++; const k = p[1] + '|' + p[2] + (um ? '|u' : ''); let L = this.pend.get(k); if (!L) { if (this.pend.size >= KEYS) { this.cnt.drop++; continue; } this.pend.set(k, L = []); }
        const A = this.pl.get(p[2]); L.push({ d, s: Math.max(0, Math.floor(+v.s) || 0), t: now, lv: A ? A.lv : -1, u: um ? um[1] : '' }); if (L.length > PMAX) { L.shift(); this.cnt[um ? 'unorep' : 'norep']++; }
      } else if (v.k === 1 && typeof v.x === 'string') { const m = REPX.exec(v.x), q = m ? null : REPU.exec(v.x), w = m || q ? null : REPV.exec(v.x); if (w) { const x = parseInt(w[3], 36); if (x > 0 && fin(x)) { this.cnt.vrep++; this.replyV(p[2], p[1], w[2], x, now, +w[4]); } continue; } if (!m && !q) continue; const dm = parseInt(m ? m[1] : q[2], 36); if (!(dm > 0) || !fin(dm)) continue; if (m) { this.cnt.rep++; this.reply(p[2], p[1], dm, now, +m[2]); } else { this.cnt.urep++; this.replyU(p[2], p[1], q[1], dm, now); } }
    }
    if (t0) this.ns += process.hrtime.bigint() - t0; if (now - this.sweepT > 1000) this.sweep(now);
  }
  card(u) { const S = this.o.store, g = k => { const v = S.leaf(['pcard', u, k]); return fin(v) ? v : NaN; }, c = { df: g('df'), mh: g('mh'), pw: g('pw'), at: g('at'), st: int(S.leaf(['pcard', u, 'st'])), sv: int(S.leaf(['saves', u, 'st'])) }; return c.mh > 0 && c.df >= 0 && c.pw >= 0 && c.at >= 0 ? c : null; }
  // ลองทุกการตีที่ค้างกับค่าที่เป็นไปได้ทุกชุด คืน { i, bf } ของอันแรกที่ตรง หรือ null พร้อมขอบของการตีล่าสุด  ไม่ตรงเลยจึงลองแบบเลขก่อนรอบ 317 (old)
  fit(L, dm, c, A, w) { const f = this.fit1(L, dm, c, A, w, 0); if (f) return f; const g = this.fit1(L, dm, c, A, {}, 1); if (g) g.old = 1; return g; }
  fit1(L, dm, c, A, w, old) {
    const mx = this.T.cap.length - 1, steps = [...new Set([c.sv, c.st].filter(s => s >= 0))], pws = [...new Set([A.pw, A.pw0].filter(x => x >= 0))]; if (!steps.length) steps.push(0);
    for (let i = 0; i < L.length; i++) {
      const h = L[i], ses = [...new Set([Math.min(mx, h.s), ...[h.lv, A.lv].filter(x => x >= 0).map(x => Math.min(mx, h.s, Math.floor(x) + 1))])];
      // ลองแบบไม่มีเกราะปราณให้ครบทุกชุดก่อน แล้วจึงลองแบบมีเกราะ ผลที่เข้าได้ทั้งสองแบบนับว่าไม่มีเกราะ
      for (const bf of [1, .5]) for (const se of ses) { const d = Math.min(h.d, this.T.cap[se][h.u === 'p' ? 2 : h.u ? 1 : 0]); for (const st of steps) for (const pw of pws) {
        const r = P.range(d, se, { pw }, { step: st, def: c.df, mhp: c.mh, pw: c.pw, atk: c.at, bf }, h.u ? 0 : 1); if (old) { const k = P.unit(st); r[0] /= k; r[1] /= k; } if (dm >= r[0] * (1 - TOL) - 1 && dm <= r[1] * (1 + TOL) + 1) return { i, bf, t: h.t };
        if (i === L.length - 1) { if (bf === 1) w.hi = Math.max(w.hi || 0, r[1]); else w.lo = Math.min(w.lo === undefined ? Infinity : w.lo, r[0]); }
      } }
    }
    return null;
  }
  count(target, f, now, late) {
    if (late) this.cnt.late++; if (f.old) return this.note('hitin', 1, target, 'old'); if (f.bf === 1) return this.note('hitin', 0, target, 'eq'); this.cnt.sh++;
    const r = this.shAt(target, f.t); if (r >= 0) return this.shNote(target, r); if (this.hold.length >= HMAX) { this.cnt.drop++; return; } this.hold.push({ target, t: now, sh: f.t }); // ยังไม่เห็นว่ากาง รอตำแหน่งใบถัดไปก่อนนับ
  }
  // เกราะปราณของ u ตอนเวลา t  1 เห็นว่ากาง  0 ยังไม่รู้ (ไม่ใช่หลักฐานทั้งสองทาง)  -1 ไม่เห็นว่ากาง
  shAt(u, t) { if ((this.sh.get(u) || 0) >= t - SLACK) return 1; const A = this.pl.get(u), dur = Math.max(this.V.sh.kbuff, this.V.sh.talw) * 1000 + SLACK; return !A || t - A.unk < dur || t - this.t0 < dur ? 0 : -1; }
  shNote(u, r) { if (r > 0) this.note('hitin', 0, u, 'shok'); else if (r < 0) this.note('hitin', 1, u, 'shx'); else this.cnt.shu++; }
  // เลือดที่เหลือหลังโดน ต้องไม่เกินเลือดเต็มลบความเสียหายครั้งนั้น (เผื่อปัดเศษและบัตรช้า 2 ส่วนร้อย) เกิน = เลือดไม่ลดตามที่บอกว่าโดน เลือดบนบัตรเป็นหน่วยก่อนคูณ เพิ่งเปลี่ยนขั้นใช้ตัวคูณที่มากกว่า
  hpSee(target, c, dm, pct) { if (!(pct >= 0)) return; const m = c.mh * Math.max(P.unit(c.st), P.unit(c.sv)); if (pct > Math.max(0, 1 - dm / m) * 100 + 2) this.note('hitin', 1, target, 'hpx'); }
  // ศิษย์และสัตว์อสูรตีตัวผู้เล่น: เทียบแบบเดียวกัน ส่งแค่หนึ่งในสี่ครั้ง ไม่ตรงก็พักรอบัตรใบถัดไปเหมือนกัน มีแต่เกมตั้งแต่รอบ 317 ที่ส่ง จึงไม่ลองเลขแบบเก่า
  replyU(target, attacker, src, dm, now) {
    const k = target + '|' + attacker + '|u', L0 = this.pend.get(k) || []; while (L0.length && now - L0[0].t > HT) { L0.shift(); this.cnt.unorep++; }
    if (!L0.length) { this.pend.delete(k); this.cnt.uorph++; return; } const c = this.card(target), A = this.pl.get(attacker) || { pw: 0, pw0: -1, lv: -1 }; if (!c) { this.cnt.nocard++; return; }
    const f = this.fit1(L0, dm, c, A.pw >= 0 ? A : Object.assign({}, A, { pw: 0 }), {}, 0); if (f) { this.got(k, dm, now, L0[f.i]); this.cnt.unorep += f.i; L0.splice(0, f.i + 1); if (!L0.length) this.pend.delete(k); this.countU(target, f); return; } if (this.dupe(k, dm, now, h => this.fit1(h, dm, c, A.pw >= 0 ? A : Object.assign({}, A, { pw: 0 }), {}, 0))) return;
    if (this.hold.length >= HMAX) { this.cnt.drop++; return; } this.hold.push({ target, attacker, dm, L: L0.slice(), t: now, w: {}, u: src });
  }
  // รอบ 320 ศิษย์และสัตว์อสูรโดนตี: ค่าของหน่วยรบที่เป็นไปได้ [{ step def mh }] ใหม่สุดอยู่หน้า   ป้องกันบนบัตรที่เกินเพดานของขั้นคิดเท่าเพดาน
  unitOf(target, code, nm) {
    const out = [], A = this.pl.get(target); if (code === 'p') { for (const q of A ? [A.pt, A.pt0] : []) if (q) out.push({ step: q[0], def: PTD(q[0], q[1]), mh: q[2] < 1e12 ? q[2] : 0 }); return out; }
    const eq = this.o.store.leaf(['pcard', target, 'eq']); if (typeof eq !== 'string') return out;
    for (const e of eq.split('|')) { if (!e.startsWith('fo:')) continue; const a = e.split(':'); if (a.length !== 8 || a[1] !== nm) continue; const st = parseInt(a[2], 36), mh = parseInt(a[4], 36), df = parseInt(a[6], 36); if (st >= 0 && st < this.T.cap.length && df >= 0 && mh > 0) out.push({ step: st, def: Math.min(df, FDMX(st)), mh }); } return out;
  }
  // ความเสียหายที่หน่วยรบ q โดนจากการตี h เมื่อผู้ตีขั้น se: ผู้เล่นตีศิษย์ตัดที่เพดานเดียวกับตีผู้เล่น ตีสัตว์อสูรส่งตัวคูณวิชาเต็มเหมือนตีอสูร (pw304Unit ในเกม)
  dmgV(d, se, src, code, q) { return P.dmgIn(Math.min(d, this.T.cap[se][src === 'p' ? 2 : src === 'f' ? 1 : 0]), se, null, { step: q.step, def: q.def, bf: 1 }, src === 'P' && code !== 'p' ? 1 : 0); }
  fitV(L, dm, U, attacker, code) {
    const A = this.pl.get(attacker), mx = this.T.cap.length - 1;
    for (let i = 0; i < L.length; i++) { const h = L[i]; for (const se of new Set([Math.min(mx, h.s), ...[h.lv, A ? A.lv : -1].filter(x => x >= 0).map(x => Math.min(mx, h.s, Math.floor(x) + 1))])) for (const q of U) { const r = this.dmgV(h.d, se, h.u, code, q); if (Math.abs(dm - r) <= r * TOL + 1) return { i, q }; } } return null;
  }
  countV(target, f, dm, pct) { const m = f.q.mh * P.unit(f.q.step); if (m > 0 && pct > Math.max(0, 1 - dm / m) * 100 + 2) this.note('vict', 1, target, 'vhpx'); else this.note('vict', 0, target, 'veq'); }
  replyV(target, attacker, code, dm, now, pct) {
    const k = target + '|' + attacker + '|v' + code, L = this.pend.get(k) || []; while (L.length && now - L[0].t > HT) { L.shift(); this.cnt.vnorep++; }
    if (!L.length) { this.pend.delete(k); this.cnt.vorph++; return; } const U = this.unitOf(target, code, L[L.length - 1].nm); if (!U.length) { this.cnt.vnon++; return; }
    const f = this.fitV(L, dm, U, attacker, code); if (f) { this.got(k, dm, now, L[f.i]); this.cnt.vnorep += f.i; L.splice(0, f.i + 1); if (!L.length) this.pend.delete(k); this.countV(target, f, dm, pct); return; } if (this.dupe(k, dm, now, h => this.fitV(h, dm, U, attacker, code))) return;
    if (this.hold.length >= HMAX) { this.cnt.drop++; return; } this.hold.push({ target, attacker, dm, L: L.slice(), t: now, w: {}, v: code, pct }); // ไม่ตรง รอบัตรหรือช่องตำแหน่งใบถัดไปก่อนนับ
  }
  countU(target, f) { this.note('unit', 0, target, f.bf === 1 ? 'ueq' : 'ush'); }
  reply(target, attacker, dm, now, pct) {
    const k = target + '|' + attacker, L0 = this.pend.get(k) || []; while (L0.length && now - L0[0].t > HT) { L0.shift(); this.cnt.norep++; }
    if (!L0.length) { this.pend.delete(k); this.cnt.orph++; return; } const c = this.card(target), A = this.pl.get(attacker);
    if (!c) { this.cnt.nocard++; L0.shift(); return; } if (!A || A.pw < 0) { this.cnt.nopw++; L0.shift(); return; }
    const w = {}, f = this.fit(L0, dm, c, A, w); if (f && !f.old && f.bf !== 1 && this.shAt(target, f.t) < 0 && this.dupe1(k, dm, now)) return; if (f) { this.got(k, dm, now, L0[f.i], f.bf); if (!f.old) this.hpSee(target, c, dm, pct); this.cnt.norep += f.i; L0.splice(0, f.i + 1); if (!L0.length) this.pend.delete(k); this.count(target, f, now, 0); return; } if (this.dupe(k, dm, now, h => this.fit1(h, dm, c, A, {}, 0))) return;
    if (this.hold.length >= HMAX) { this.cnt.drop++; L0.shift(); return; } this.hold.push({ target, attacker, dm, L: L0.slice(), t: now, w }); L0.shift(); if (!L0.length) this.pend.delete(k); // ไม่ตรง ยังไม่นับ รอบัตรใบถัดไป
  }
  // บัตรใบใหม่ของคนโดนมาถึง คิดผลที่พักไว้ซ้ำด้วยค่าใหม่
  again(target, now) {
    for (let i = this.hold.length - 1; i >= 0; i--) { const q = this.hold[i]; if (q.target !== target) continue; if (q.sh) { if (this.shAt(target, q.sh) > 0) { this.hold.splice(i, 1); this.shNote(target, 1); } continue; } if (q.v) { const f = this.fitV(q.L, q.dm, this.unitOf(target, q.v, q.L[q.L.length - 1].nm), q.attacker, q.v); if (f) { this.hold.splice(i, 1); this.countV(target, f, q.dm, q.pct); } continue; } const c = this.card(target), A = this.pl.get(q.attacker); if (!c || (!A && !q.u)) continue; const f = this[q.u ? 'fit1' : 'fit'](q.L, q.dm, c, A && A.pw >= 0 ? A : { pw: 0, pw0: -1, lv: A ? A.lv : -1 }, q.w, 0); if (f) { this.hold.splice(i, 1); if (q.u) this.countU(target, f); else this.count(target, f, now, 1); } }
  }
  sweep(now) {
    this.sweepT = now; for (let i = this.hold.length - 1; i >= 0; i--) { const q = this.hold[i]; if (now - q.t < HOLD) continue; if (q.sh) { const A = this.pl.get(q.target), nw = !!A && A.t > q.t, r = this.shAt(q.target, q.sh); if (r < 0 && !nw && now - q.t < 4 * HOLD) continue; this.hold.splice(i, 1); this.shNote(q.target, r < 0 && !nw ? 0 : r); continue; } /* ยังไม่มีตำแหน่งใบใหม่จากคนโดนเลย = เน็ตเขาขาด ยังไม่รู้ */ this.hold.splice(i, 1); if (q.v) { this.note('vict', 1, q.target, 'vbad'); continue; } if (q.u) { this.note('unit', 1, q.target, 'ubad'); continue; } this.note('hitin', 1, q.target, q.w.lo !== undefined && q.dm < q.w.lo * (1 - TOL) - 1 ? 'low' : q.w.hi !== undefined && q.dm > q.w.hi * (1 + TOL) + 1 ? 'high' : 'mid'); }
    for (const [k, L] of this.pend) { while (L.length && now - L[0].t > HT) { L.shift(); this.cnt[nkOf(k)]++; } if (!L.length) this.pend.delete(k); } for (const [k, a] of this.last) if (now - a[a.length - 1][1] > HT) this.last.delete(k);
    if (now - (this.idleT || 0) > IDLE) { this.idleT = now; for (const [u, a] of this.pl) if (now - a.t > 10 * IDLE) { this.pl.delete(u); this.sh.delete(u); } for (const [u, t] of this.sh) if (t < now) this.sh.delete(u); }
  }
  // โหมด 2: คืนความเสียหายที่เซิร์ฟเวอร์ตัดสิน 0 = ไม่แน่ใจ ให้เครื่องคนโดนคิดเอง  ป้องกันบนบัตรที่เกินเพดานของขั้นคิดเท่าเพดาน
  rule(target, attacker, v, now) {
    const m = v.x === undefined ? null : typeof v.x === 'string' ? UHX.exec(v.x) : false; if (m === false || (v.x !== undefined && !m)) return 0; const c = this.card(target); if (!c || c.sv < 0 || c.sv !== c.st) return 0;
    const B = this.pl.get(target), dur = Math.max(this.V.sh.kbuff, this.V.sh.talw) * 1000 + SLACK; if (!B || now - B.unk < dur || now - this.t0 < dur || (this.sh.get(target) || 0) >= now) return 0;
    const A = this.pl.get(attacker), mx = this.T.cap.length - 1, s = Math.max(0, Math.floor(+v.s) || 0), se = Math.min(mx, s, A && A.lv >= 0 ? Math.floor(A.lv) + 1 : mx), d = Math.min(real(v), this.T.cap[se][m ? (m[1] === 'p' ? 2 : 1) : 0]);
    const K = this.T.card && this.T.card[Math.min(mx, c.st)], r = P.dmgIn(d, se, null, { step: c.st, def: K ? Math.min(c.df, K[1]) : c.df, bf: 1 }, m ? 0 : 1); return r >= 1 && fin(r) ? r : 0;
  }
  ruleV(target, attacker, m, v) {
    const U = this.unitOf(target, m[2], m[3]), A = this.pl.get(attacker); if (!U.length || !A || A.lv < 0) return 0; /* ยังไม่รู้จักหน่วยรบหรือคนตี (เพิ่งเริ่มบริการ) = ไม่ตัดสิน */ const mx = this.T.cap.length - 1, se = Math.min(mx, Math.max(0, Math.floor(+v.s) || 0), Math.floor(A.lv) + 1), r = this.dmgV(real(v), se, m[1], m[2], U[0]); return r >= 1 && fin(r) ? r : 0;
  }
  pre(ops, auth) {
    if (!this.mode || (this.mode !== 2 && this.um !== 2 && this.vm !== 2)) return ops; try {
      const now = this.o.now(); for (const op of ops) { const p = op.p, v = op.v; if (p[0] !== 'pvp' || p.length !== 4 || v === null || typeof v !== 'object' || v.k === 1 || v.d === undefined || !auth || auth.uid !== p[2]) continue; const un = typeof v.x === 'string' ? UNX.exec(v.x) : null; if ((typeof v.x === 'string' && !un && !UHX.test(v.x)) || (un ? this.vm : v.x === undefined ? this.mode : this.um) !== 2) continue; const r = un ? this.ruleV(p[1], p[2], un, v) : this.rule(p[1], p[2], v, now); if (r) { op.v = Object.assign({}, v, { r }); this.cnt.st++; } else this.cnt.ns++; }
    } catch (e) { this.oops(e); } return ops;
  }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี   us = เวลาที่ใช้ต่อการตีหรือผลหนึ่งครั้ง (ไมโครวินาที)
  status() { const n = this.cnt.hit + this.cnt.rep + this.cnt.uhit + this.cnt.urep + this.cnt.vhit + this.cnt.vrep; return Object.assign({ on: this.mode, un: this.mode ? this.um : 0, vn: this.mode ? this.vm : 0, err: this.err, wait: this.hold.length, us: n ? Math.round(Number(this.ns / 1000n) / n) : 0 }, this.cnt); }
  guards(G) {
    G.reg({ id: 'hitin_tab', sys: 'ผู้คิดความเสียหายฝั่งคนโดน', n: 'ตารางเพดานและสูตรตรงกับเกมและอยู่ในโหมดที่ตั้งไว้', chk: () => (!this.T || !okT(this.T) ? 'ตารางเพดานเสีย' : !this.V || !okV(this.V) ? 'ค่าตัวอย่างสูตรเสีย' : this.mode !== this.want ? 'โหมดไม่ตรงกับที่ตั้งไว้' : ''), fix: () => { this.load(); }, off: () => { this.mode = 0; }, on: () => { this.load(); } });
    let e0 = this.err; G.reg({ id: 'hitin_mem', sys: 'ผู้คิดความเสียหายฝั่งคนโดน', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => { const n = this.err - e0; if (this.pl.size > 20000 || this.pend.size > KEYS || this.last.size > KEYS || this.hold.length > HMAX || this.sh.size > 20000) return 'ที่จำไว้โตเกิน'; return n > 20 ? 'ผิดพลาด ' + n + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.reset(); }, off: () => { this.mode = 0; }, on: () => { e0 = this.err; this.load(); } });
  }
}
function start(srv, o) {
  const E = srv.engine, H = new HitIn(Object.assign({ store: srv.store, now: srv.o.now }, o || {})), w0 = E.onWrite;
  E.onWrite = (ops, auth) => { try { H.seen(ops, auth); } catch (e) { H.oops(e); } if (w0) w0(ops, auth); }; const p0 = E.pre; E.pre = (ops, auth) => H.pre(p0 ? p0(ops, auth) : ops, auth); srv.S.hitin = H; return H;
}
module.exports = { HitIn, start, okV, same, VFILE };
