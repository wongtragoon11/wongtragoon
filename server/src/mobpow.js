'use strict';
// ผู้ตัดสินการล้มอสูรตามกำลังจริง (รอบ 321 ผู้บงการสั่ง 25 ธ.ค. 2569 17:23 "ให้ server ตัดสิน ให้ server คิดคำนวณ ให้ server ทำทุกอย่าง เอาขึ้นต่อ" ขั้นแรกของการย้ายการสู้กับอสูรขึ้นเซิร์ฟเวอร์)
// เดิมเซิร์ฟเวอร์ดูแค่ว่าล้มอสูรไม่เกินจำนวนต่อครึ่งชั่วโมง (mobs ใน money.js) ไม่ได้ดูว่าบัญชีนั้นล้มอสูรตัวนั้นได้จริงไหม   ตัวนี้คิดเองจากสิ่งที่เซิร์ฟเวอร์รู้:
//   อสูร: เลือดตอนเกิด ป้องกัน ขั้น จากตารางของเกมจริง (rules/mob-tables.json สร้างด้วย tools/fight-tables.js)   บัญชี: ขั้นพลังจากสมุดขั้นพลังกับเซฟ และเพดานความเสียหายต่อครั้งของขั้นนั้นที่เกมใช้ตรวจตัวเอง (rules/fight-tables.json ช่อง cap กับ lim)
//   แรงสูงสุดต่อวินาทีที่บัญชีขั้น s ใส่อสูร k ได้ = (ผู้เล่นตีเอง + ศิษย์กับผู้อาวุโส) x ส่วนที่ป้องกันกันไม่อยู่ x ตัวกดตามขั้น (สูตรเดียวกับ gapMulAt ในเกม) x ส่วนเผื่อ + สัตว์อสูรที่ปล่อยเดิน (ทางนี้เกมไม่กดตามขั้น)
//   เวลาที่ต้องใช้ต่อหนึ่งตัว = เลือด x ส่วนที่ต้องตีเองอย่างน้อย (อสูรร่วมต้องตีถึง 1 ใน 10) หารแรงสูงสุด   ทุกค่าเลือกข้างที่เป็นคุณกับผู้เล่น คนเล่นปกติใช้ไม่ถึงเศษวินาทีต่อตัว
//   ในครึ่งชั่วโมง เวลาที่ต้องใช้รวมกันเกินครึ่งชั่วโมง = ล้มเร็วกว่าที่กำลังของบัญชีทำได้
// โหมด 1 คิดคู่ไปเงียบๆ นับอย่างเดียว ไม่บอกสมุด   โหมด 2 บอกสมุดว่าส่วนที่เกินคือเหตุ rate (เหตุเดิมของเพดานจำนวน สมุดกับผู้แก้ยอดและสมุดหลักฐานทำต่อตามสวิตช์เดิม ไม่มีทางเดินใหม่)   โหมด 0 ปิด
// ขึ้นโหมด 2 เองเมื่อครบเวลาและจำนวนโดยไม่มีคนเล่นปกติถูกนับว่าเกิน (stage.js)   เกินถึงพันเท่า = ผิดแน่   เกินไม่ถึง = ไม่แน่ เริ่มนับหลักฐานใหม่   สั่งเองด้วย TH_MOBPOW หรือช่อง mobpow ใน judge.json
// คนช่วยตีในโลกใบเล็ก (รอบ 321 พบก่อนใช้จริง B321-05): อสูรร่วมในโลกใบเล็ก ตีโดนครั้งเดียวก็ได้รางวัลเมื่อคนอื่นล้ม บัญชีขั้นต่ำที่ไปช่วยเพื่อนขั้นสูงจึงล้มอสูรที่กำลังของตัวเองล้มไม่ได้ โดยถูกกติกา
//   เซิร์ฟเวอร์จึงจำจากตำแหน่งที่เกมส่งอยู่แล้ว ว่าบัญชีไหนอยู่ในโลกใบเล็กของใครช่วงไหน (seen)   รายการที่เกินกำลังของตัวเองผ่านได้เมื่อ ช่วงที่เซฟนี้ครอบคลุม บัญชีนั้นอยู่ในโลกใบเล็กที่อสูรชนิดนั้นเกิดได้ และมีอีกบัญชีหนึ่งที่ล้มอสูรนั้นได้ทันทีอยู่ในโลกเดียวกันช่วงเดียวกัน (helped)
//   ช่วงที่เซฟครอบคลุม = ตั้งแต่เซฟที่มาถึงก่อนหน้าสามครั้ง (เซฟที่ค้างในเครื่องที่หลับมาถึงช้าได้) ยังเห็นเซฟไม่ครบสามครั้งหลังเริ่มบริการ หรือที่จำไว้ของช่วงนั้นถูกล้างแล้ว = ไม่รู้ ไม่ตัดสิน (cold)
//   บัญชีที่อยู่ในโลกใบเล็กแต่ไม่พบคนช่วย = ไม่แน่ ไม่มีวันเป็นผิดแน่ ผู้ตัดสินจึงไม่ขึ้นขั้นเองจนกว่าจะมีคนดูว่าเพราะอะไร
// บอสส่งต่อให้ผู้ถือเลือดบอส (bosshp.js รอบ 329) ราชันโลกใบเล็กอยู่ที่ bossjade.js ผู้ดูแลไม่ถูกตรวจ ไม่รู้ขั้นหรือไม่รู้จักอสูร = ไม่ตัดสิน   พังเองเมื่อไร ปล่อยผ่านตามเดิม   หน้าสถานะมีแต่จำนวน
const fs = require('fs'), path = require('path'), { Stage } = require('./stage'), POWER = require('./power');
const FILE = path.join(__dirname, '..', 'rules', 'mob-tables.json'), FT = path.join(__dirname, '..', 'rules', 'fight-tables.json'), KEEP = 'nmreg';
const WIN = 1800 /* วินาทีต่อช่วงนับ เท่าช่วงของเพดานจำนวน */, SHARE = .1 /* อสูรร่วมได้รางวัลเมื่อตีเองถึง 1 ใน 10 */, SLACK = 100 /* ส่วนเผื่อของทางที่เกมกดตามขั้น: ธาตุข่ม เกราะแตก ผลของอาวุธ เลือดไหล และเพื่อนร่วมตี */, PSL = 3 /* ส่วนเผื่อของสัตว์อสูรที่ปล่อยเดิน */, SURE = 1000, FREE = .01 /* ต่อตัวไม่ถึงเสี้ยวนี้ของวินาที = ล้มได้ทันที ไม่กินงบเวลาและไม่มีวันถูกนับว่าเกิน (อสูรที่ขั้นใหญ่เท่ากันหรือต่ำกว่าหนึ่งขั้นใหญ่อยู่ต่ำกว่านี้ทุกตัว ชุดทดสอบล็อก) */, DAY = 86400000;
const SL = 120000 /* ส่วนเผื่อเวลาของตำแหน่งกับเซฟที่มาไม่พร้อมกัน */, VKEEP = 26 * 3600000 /* จำว่าใครอยู่โลกใบเล็กของใครไว้นานเท่านี้ เครื่องที่หลับข้ามคืนแล้วเซฟมาถึงยังตรวจได้ */, VMAX = 20000, VN = 6 /* โลกใบเล็กที่จำต่อบัญชี */, GONE = 5000 /* แถวตำแหน่งหายไม่ถึงเท่านี้ = ย้ายช่อง ไม่ใช่ออก */, SVN = 5, HMAX = 300 /* บัญชีในโลกเดียวกันที่ไล่ดูว่าใครช่วยได้ */, PWZ = /^bd_hmw/ /* เขตของโลกใบเล็ก (world-system.js PWF) */, UX = /^[A-Za-z0-9_-]{6,40}$/, str = v => (typeof v === 'string' ? v : '');
const fin = v => typeof v === 'number' && Number.isFinite(v), KX = /^[A-Za-z0-9_]{1,40}$/, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); // รหัสอสูรมาจากเครื่องผู้เล่น ชื่อที่ตรงกับของในตัวภาษา (constructor __proto__) ต้องไม่ถูกมองเป็นอสูร
// ตารางอสูรรูปถูกหรือไม่ (ไฟล์เสียหรือถูกตัด = ปิดตัวเอง ไม่ตัดสินด้วยตารางครึ่งเดียว)
const okM = M => !!M && typeof M === 'object' && fin(M.near) && M.near >= 0 && !!M.mob && typeof M.mob === 'object' && !Array.isArray(M.mob) && Object.keys(M.mob).length > 0 && Object.keys(M.mob).every(k => KX.test(k) && Array.isArray(M.mob[k]) && M.mob[k].length === 4 && M.mob[k].every(fin) && M.mob[k][0] > 0 && M.mob[k][1] >= 0 && M.mob[k][2] >= -1 && (M.mob[k][3] === 0 || M.mob[k][3] === 1)) && !!M.pw && typeof M.pw === 'object' && !Array.isArray(M.pw) && Object.keys(M.pw).every(k => own(M.mob, k) && fin(M.pw[k]) && M.pw[k] >= 0) && Array.isArray(M.gap) && M.gap.every(r => Array.isArray(r) && r.length === 3 && typeof r[0] === 'string' && fin(r[1]) && fin(r[2]) && r[2] > 0 && r[2] <= 1);
const okF = T => !!T && Array.isArray(T.cap) && T.cap.length > 1 && T.cap.every(r => Array.isArray(r) && r.length === 3 && r.every(v => fin(v) && v > 0)) && !!T.lim && ['p', 'u'].every(k => Array.isArray(T.lim[k]) && fin(T.lim[k][0]) && T.lim[k][0] > 0);
class MobPow {
  // o: { now, log, want (0 1 2 หรือ null = ขึ้นเองตามหลักฐาน), file (judge.json), every, day, need, tables, fight, power }
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ now: Date.now, log: () => { }, want: null, file: '', every: 60000, day: 3 * DAY, need: 20000 }, o || {}); this.err = 0; this.lastE = ''; this.off = 0; this.cnt = { n: 0, over: 0, sure: 0, cut: 0, nost: 0, unk: 0, non: 0, boss: 0, help: 0, cold: 0, vis: 0 }; this.at = this.o.now(); this.load(); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตัดสินการล้มอสูรผิดพลาด', this.lastE); }
  load() {
    let M = this.o.tables, F = this.o.fight; if (!M) try { M = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { M = null; } if (!F) try { F = JSON.parse(fs.readFileSync(FT, 'utf8')); } catch (e) { F = null; }
    let P = null; try { P = POWER.load(this.o.power); } catch (e) { P = null; } this.M = okM(M) ? M : null; this.F = okF(F) ? F : null; this.P = P && typeof P.thr === 'function' ? P : null; this.ok = !!(this.M && this.F && this.P); this.C = new Map(); if (!this.V || this.V.size > VMAX || this.sv.size > VMAX) { this.V = new Map(); this.sv = new Map(); this.hz = this.o.now(); } /* ก่อนเวลา hz ไม่รู้ว่าใครอยู่โลกใบเล็กของใคร (เพิ่งเริ่ม หรือที่จำไว้โตเกินจนต้องล้าง) โหลดตารางใหม่เฉยๆ ไม่ล้าง */
    if (!this.ok) this.o.log('ผู้ตัดสินการล้มอสูรปิดตัวเอง ตารางอสูร ตารางเพดาน หรือสูตรกลางเสีย'); if (!this.S) this.stage(); return this.ok;
  }
  stage() { const st = this.srv && this.srv.store, E = this.srv && this.srv.engine; this.S = new Stage({ now: this.o.now, log: this.o.log, nm: 'ผู้ตัดสินการล้มอสูร', key: 'mobpow', file: this.o.file, want: this.o.want, day: this.o.day, need: this.o.need, get: () => { let v = null; try { v = st && typeof st.get === 'function' ? st.get([KEEP, '_mobpow']) : null; } catch (e) { } return v && typeof v === 'object' && v.t0 ? v : this.mem || null; }, put: v => { this.mem = v; if (E && typeof E.write === 'function') E.write(null, [{ p: [KEEP, '_mobpow'], v }], { admin: true }); } }); }
  // ตัวกดตามขั้น สูตรเดียวกับ gapMulAt ในเกม (combat-system.js ส่วน 000380) ชุด t_mobpow321 เทียบกับค่าตัวอย่างจากเกมจริงทุกแถว
  gap(k, ps) { const m = own(this.M.mob, k) ? this.M.mob[k] : null; if (!m || m[2] < 0) return 1; ps = Math.max(0, Number(ps) || 0); const mr = m[2], mg = Math.floor(mr / 10) - Math.floor(ps / 10); if (mg > 0) return Math.pow(.01, mg); const g = mr - ps; return g <= this.M.near ? 1 : Math.max(.02, Math.pow(.6, g - this.M.near)); }
  // แรงสูงสุดต่อวินาทีที่บัญชีขั้น s ใส่อสูร k ได้ ทุกทางรวมกัน
  dps(k, s) { const m = this.M.mob[k], T = this.F, i = Math.max(0, Math.min(T.cap.length - 1, Math.floor(s))), c = T.cap[i], main = (c[0] * T.lim.p[0] + c[1] * T.lim.u[0]) * this.P.thr(m[1], i) * this.gap(k, i) * SLACK, pet = c[2] * T.lim.u[0] * PSL; return main + pet; }
  // วินาทีที่ต้องใช้อย่างน้อยต่อหนึ่งตัว   0 = ไม่ตัดสิน (ไม่รู้จักอสูร หรือเป็นบอส)
  cost(k, s) { if (!this.ok || !fin(s) || s < 0) return 0; const m = own(this.M.mob, k) ? this.M.mob[k] : null; if (!m || m[3]) return 0; const key = k + ':' + Math.floor(s); let v = this.C.get(key); if (v === undefined) { const d = this.dps(k, s); v = d > 0 && fin(d) ? m[0] * SHARE / d : 0; if (this.C.size > 20000) this.C.clear(); this.C.set(key, v); } return v; }
  // ขั้นพลังจริงของบัญชี = ขั้นในสมุดขั้นพลังของเซิร์ฟเวอร์ ลบขั้นที่สมุดนั้นตัดสินแล้วว่าได้มาผิดกติกาและยังรอแก้ (ผู้แก้ยอด settle.js)   ไม่เชื่อขั้นที่เซฟอ้าง และช่องขั้นของสมุดเล่มอื่นยังไม่ถูกตั้งตอนเห็นบัญชีครั้งแรก จึงไม่ใช้
  // สมุดขั้นพลังปิดอยู่ ยังไม่รู้จักบัญชีนี้ หรืออ่านไม่ได้ = NaN ไม่ตัดสิน (ห้ามเดาเป็นขั้นศูนย์ คนขั้นสูงจะถูกนับว่าเกินทันที)   สมุดขั้นพลังลงช้ากว่าเซฟได้หนึ่งถึงสองเซฟ ขั้นที่ได้จึงต่ำกว่าจริงได้เล็กน้อย ชุดทดสอบข้อ ข5 ล็อกว่าไม่ทำให้คนเล่นปกติถูกนับ
  stepOf(M, uid, S) { const R = this.srv && this.srv.S && this.srv.S.realm; if (!R || !R.on) return NaN; let r = null; try { r = R === M ? S : R.get(uid); } catch (e) { return NaN; } return this.net(R, uid, r && Array.isArray(r.b) && fin(r.b[0]) ? r.b[0] : NaN); }
  // ขั้นของบัญชีอื่น (เจ้าของโลกใบเล็ก คนช่วยตี): อ่านอย่างเดียว ไม่แตะที่จำของสมุด
  raw(uid) { const R = this.srv && this.srv.S && this.srv.S.realm; if (!R || !R.on || typeof uid !== 'string') return NaN; let b = NaN; try { const s = R.st && R.st.get(uid); if (s && Array.isArray(s.b)) b = s.b[0]; else { const r = R.q && R.q.bal ? R.q.bal.get(uid) : null, a = r ? JSON.parse(r.b) : null; if (Array.isArray(a)) b = a[0]; } } catch (e) { return NaN; } return this.net(R, uid, b); }
  net(R, uid, b) { if (!fin(b)) return NaN; let owe = 0; try { const w = R.fx && R.fx.Q ? R.fx.Q.get(uid) : null; if (w) { for (const k of Object.keys(w.p || {})) { const d = w.p[k] && w.p[k].d; if (d && d[0] > 0) owe += d[0]; } if (w.s && w.s.d && w.s.d[0] < 0) owe -= w.s.d[0]; } } catch (e) { } return Math.max(0, b - owe); }
  // จำจากสิ่งที่เกมส่งอยู่แล้ว: เซฟของบัญชีนี้มาถึงเมื่อไร และบัญชีนี้อยู่ในโลกใบเล็กของใครตั้งแต่เมื่อไรถึงเมื่อไร   ไม่จำบัญชีที่ไม่เคยเข้าโลกใบเล็ก
  seen(ops, auth) {
    if (!auth || typeof auth.uid !== 'string') return; const uid = auth.uid, now = this.o.now();
    for (const op of ops) {
      const p = op.p; if (p[0] === 'saves') { if (p[1] !== uid || op.v === null) continue; let a = this.sv.get(uid); if (!a) { if (this.sv.size >= VMAX) this.sv.clear(); this.sv.set(uid, a = []); } if (!a.length || now - a[0] > 2000) { a.unshift(now); if (a.length > SVN) a.length = SVN; } continue; }
      if (p[0] !== 'presence' || p[2] !== uid) continue; const n = p.length, k = n === 4 ? p[3] : ''; if (n !== 3 && k !== 'z' && k !== 'pg') continue; /* ก้าวเดินส่งแค่ x y มากที่สุด ออกตรงนี้ก่อนค้นอะไร */ const v = this.V.get(uid);
      if (n === 3) { if (op.v === null || typeof op.v !== 'object') { if (v && v.w && !v.g) { v.g = now; v.n = now; } continue; } this.put(uid, v, str(op.v.z), str(op.v.pg), now); }
      else if (k === 'z') this.put(uid, v, str(op.v), v ? v.pg : '', now); else this.put(uid, v, v ? v.z : '', str(op.v), now);
    }
  }
  put(uid, v, z, pg, now) {
    const w = PWZ.test(z) ? (UX.test(pg) ? pg : uid) : ''; if (!v) { if (!w) return; if (this.V.size >= VMAX) { this.V.clear(); this.hz = now; } this.V.set(uid, v = { z: '', pg: '', w: '', a: 0, g: 0, L: [], drop: 0, n: now }); }
    v.z = z.slice(0, 20); v.pg = pg.slice(0, 40); v.n = now; if (w === v.w) { v.g = 0; return; }
    if (v.w) { v.L.unshift([v.w, v.a, v.g && now - v.g > GONE ? v.g : now]); if (v.L.length > VN) v.drop = Math.max(v.drop, v.L.pop()[2]); } v.w = w; v.a = now; v.g = 0;
  }
  was(v, w, lo, hi, now) { if (v.w === w && v.a <= hi && (v.g && now - v.g > GONE ? v.g : now) >= lo) return true; for (const y of v.L) if (y[0] === w && y[1] <= hi && y[2] >= lo) return true; return false; } // บัญชีนี้อยู่ในโลกใบเล็ก w ช่วง lo ถึง hi หรือไม่ (ไม่สร้างของใหม่ ถูกเรียกกับทุกบัญชีที่จำไว้)
  vis(v, now) { return v.w ? [[v.w, v.a, v.g && now - v.g > GONE ? v.g : now]].concat(v.L) : v.L; }
  // 0 ไม่มีคนช่วย   1 มีคนช่วยได้จริง   2 ไม่รู้ (ยังเห็นเซฟไม่พอ หรือที่จำของช่วงนั้นไม่ครบ)   3 อยู่ในโลกใบเล็กแต่ไม่พบคนช่วย
  helped(uid, mk, now) {
    const a = this.sv.get(uid), old = a ? a.filter(t => t < now - 2000) : [], v = this.V.get(uid); if (old.length < 3) return 2; const lb = old[2] - SL; if (lb <= Math.max(this.hz, v ? v.drop : 0)) return 2; if (!v) return 0;
    const pm = own(this.M.pw, mk) ? this.M.pw[mk] : -1; let in0 = 0;
    for (const [w, a0, b0] of this.vis(v, now)) {
      if (b0 < lb) continue; in0 = 1; if (pm < 0) continue; const os = this.raw(w); if (fin(os) && pm > os + 3) continue; /* อสูรชนิดนี้เกิดในโลกของเจ้าของขั้นนี้ไม่ได้ */ let n = 0;
      for (const [h, vh] of this.V) { if (h === uid) continue; if (!this.was(vh, w, a0 - SL, b0 + SL, now)) continue; if (++n > HMAX) break; const sh = this.raw(h), c = fin(sh) ? this.cost(mk, sh) : 0; if (c > 0 && c < FREE) return 1; }
    }
    return in0 ? 3 : 0;
  }
  // สมุดเรียกทุกรายการที่มีเพดานอสูรและยังไม่เกินเพดานจำนวน: mk รหัสอสูร n จำนวนตัว u ช่วงนับของบัญชีนี้ในสมุดเล่มนั้น e รายการ   คืนข้อความว่าง หรือ rate เมื่อโหมด 2 และเกิน
  see(M, uid, mk, n, S, u, e) {
    const mode = this.off ? 0 : this.S.mode; if (!mode || !this.ok || !(n > 0)) return '';
    try {
      const m = own(this.M.mob, mk) ? this.M.mob[mk] : null; if (!m) { if (!mk || /^(\d+$|pwboss_)/.test(mk)) this.cnt.non++; else this.cnt.unk++; return ''; } /* non = เกมตั้งใจไม่บอกชนิด ไม่ใช่ตารางไม่ครบ (รอบ 329) */ if (m[3]) { this.cnt.boss++; const B = this.srv && this.srv.S && this.srv.S.bosshp; return B ? B.paid(M, uid, mk, n, e) : ''; }
      const st = this.stepOf(M, uid, S); if (!fin(st)) { this.cnt.nost++; return ''; } if (M.isGm(uid)) return '';
      const c1 = this.cost(mk, st), q = c1 * n; if (!(q > 0) || !fin(q)) return ''; if (!this.S.t0) { this.S.t0 = this.S.since = this.o.now(); this.S.c = 0; } /* เริ่มนับหลักฐานตอนได้ตัดสินครั้งแรก ตัวเดินนาทีละครั้งเป็นคนเขียนลงดิสก์ ไม่เขียนระหว่างที่สมุดลงรายการ */ this.cnt.n++; const used = u.pw || 0; if (c1 < FREE || used + q <= WIN + 1e-6) { if (c1 >= FREE) u.pw = used + q; this.S.hit(uid); return ''; }
      // เกินงบเวลา: นับให้เท่าที่งบเหลือ (สัดส่วน lim) แล้วงบของช่วงนี้หมด รายการที่ล้มได้ทันทีหลังจากนี้ยังผ่านตามปกติ คนโกงจึงได้เท่าคนซื่อสัตย์ที่ล้มจำนวนเท่าที่ทำได้จริง
      const h = this.helped(uid, mk, this.o.now()); if (h === 1) { this.cnt.help++; this.S.hit(uid); return ''; } if (h === 2) { this.cnt.cold++; return ''; } if (h === 3) this.cnt.vis++;
      u.pw = WIN; this.cnt.over++; const sure = h === 0 && c1 > WIN * SURE; if (sure) this.cnt.sure++; this.S.bad(uid, sure); if (mode !== 2) return ''; this.cnt.cut++; e.lim = Math.max(0, Math.min(1, (WIN - used) / q)); return 'rate';
    } catch (err) { this.oops(err); return ''; }
  }
  tick() { this.at = this.o.now(); for (const [k, v] of this.V) if ((!v.w || v.g) && this.at - v.n > VKEEP) { this.hz = Math.max(this.hz, v.n); this.V.delete(k); } for (const [k, a] of this.sv) if (this.at - a[0] > VKEEP) this.sv.delete(k); if (this.S.t0) this.S.tick(); else this.S.pick(); /* ไม่เขียนอะไรจนกว่าจะได้ตัดสินครั้งแรก (แบบเดียวกับ B316-08) */ }
  arm() { clearInterval(this.iv); this.at = this.o.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  stop() { clearInterval(this.iv); }
  // ลองคิดกับคู่ที่รู้คำตอบ: อสูรขั้นต่ำสุดกับบัญชีขั้นสูงสุดต้องแทบไม่ใช้เวลา และอสูรที่สูงกว่าบัญชีหลายขั้นใหญ่ต้องใช้เวลามากกว่า
  test() { if (!this.ok) return 'ตารางเสีย'; const K = Object.keys(this.M.mob).filter(k => !this.M.mob[k][3] && this.M.mob[k][2] >= 0), top = this.F.cap.length - 1; if (!K.length) return 'ไม่มีอสูรให้ตัดสิน'; const lo = K.reduce((a, k) => (this.M.mob[k][2] < this.M.mob[a][2] ? k : a)), hi = K.reduce((a, k) => (this.M.mob[k][2] > this.M.mob[a][2] ? k : a)), a = this.cost(lo, top), b = this.cost(hi, 0), c = this.cost(hi, top); return a > 0 && a < 1 && c > 0 && b >= c && fin(b) ? '' : 'คิดผิด'; }
  status() { return Object.assign({ on: this.off || !this.ok ? 0 : this.S.mode, clean: this.S.hours(), day: this.S.days(), back: this.S.back, err: this.err, mob: this.ok ? Object.keys(this.M.mob).length : 0 }, this.cnt); }
  warn() { const W = []; if (!this.ok) W.push('ผู้ตัดสินการล้มอสูรปิดอยู่ ตารางเสีย'); if (this.err > 20) W.push('ผู้ตัดสินการล้มอสูรผิดพลาด ' + this.err + ' ครั้ง'); return W; }
  guards(G) {
    G.reg({ id: 'mobpow_on', sys: 'ผู้ตัดสินการล้มอสูร', n: 'ตัวเดินนาทีละครั้งยังเดินอยู่', chk: () => (this.o.now() - this.at > 5 * this.o.every + 5000 ? 'ตัวเดินหยุด' : ''), fix: () => { this.arm(); this.tick(); } });
    let e0 = this.err; G.reg({ id: 'mobpow_tab', sys: 'ผู้ตัดสินการล้มอสูร', n: 'ตารางอสูรกับตารางเพดานยังครบ คิดถูก และไม่ผิดพลาดซ้ำ', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.V.size > VMAX || this.sv.size > VMAX || this.C.size > 20001 ? 'ที่จำไว้โตเกิน' : this.test()), fix: () => { e0 = this.err; this.load(); }, off: () => { this.off = 1; }, on: () => { e0 = this.err; this.off = 0; this.load(); } });
  }
}
function start(srv, o) { const E = srv.engine, w0 = E.onWrite, P = new MobPow(srv, Object.assign({ now: srv.o.now }, o || {})); E.onWrite = (ops, auth) => { try { P.seen(ops, auth); } catch (e) { P.oops(e); } if (w0) w0(ops, auth); }; P.arm(); srv.S.mobpow = P; return P; }
module.exports = { MobPow, start, okM, WIN, SHARE, SLACK, PSL, SURE, FREE, FILE, SL, VKEEP, VN };
