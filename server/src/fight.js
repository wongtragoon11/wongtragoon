'use strict';
// ผู้ตัดสินการต่อสู้ระหว่างผู้เล่น (รอบ 287 ผู้บงการสั่ง 24 ธ.ค. 2569 16:46 ให้เซิร์ฟเวอร์ตัดสินได้ทุกอย่าง เป็นตัวกลาง)
// ใช้กติกาชุดเดียวกัน ตัวเลขเดียวกัน กับตัวตรวจรอบ 184 ใน combat-system.js มาคิดที่เซิร์ฟเวอร์ (กฎเหล็กข้อ 21):
//   แรงเกินที่ขั้นนั้นทำได้ = นับเท่าเพดานของขั้น   ถี่เกิน = ครั้งที่เกินไม่โดน และบอกคนตี   อ้างขั้นสูงกว่าเซฟ = คิดด้วยขั้นจริง   อยู่ไกลเกินระยะ = ไม่โดน
// โหมด 1 คิดคู่ไปเงียบๆ นับอย่างเดียว ไม่แตะค่าใด   โหมด 2 ตัดสินจริง   โหมด 0 ปิด (ตั้งที่ TH_FIGHT ไม่ตั้ง = เริ่มที่ 1 แล้วเลื่อนเป็น 2 เองเมื่อหลักฐานครบ tally.js รอบ 317)
// ตารางเพดานมาจากสูตรของเกมจริง server/rules/fight-tables.json สร้างด้วย tools/fight-tables.js (--check อยู่ในด่าน) ตัวเลขพวกนี้อยู่ในตัวเกมที่ทุกคนเปิดอ่านได้อยู่แล้ว ไม่ใช่เกณฑ์ลับของตัวตรวจ
// พังเองเมื่อไร ปล่อยการตีผ่านตามเดิม ไม่ทำให้การเขียนล้ม
const fs = require('fs'), path = require('path'), POWER = require('./power');
const FILE = path.join(__dirname, '..', 'rules', 'fight-tables.json');
const UX = /^([pfP])\|[^|]{0,24}\|(p|f\d{1,2}|)\|[^|]{0,24}$/, DMAX = 1e7, FRESH = 20000, SAVE = 5000, IDLE = 60000, SAY = 5000, LATE = 3000;
const fin = v => typeof v === 'number' && Number.isFinite(v), num = v => (fin(v) ? v : 0);
const okT = T => !!T && Array.isArray(T.cap) && T.cap.length > 1 && T.cap.every(r => Array.isArray(r) && r.length === 3 && r.every(v => fin(v) && v > 0)) && T.cap.every((r, i) => !i || r[0] >= T.cap[i - 1][0]) && !!T.lim && ['p', 'u', 'v'].every(k => Array.isArray(T.lim[k]) && T.lim[k].every(v => fin(v) && v > 0)) && fin(T.far) && T.far > 0 && (T.card === undefined || (Array.isArray(T.card) && T.card.length === T.cap.length && T.card.every(r => Array.isArray(r) && r.length === 5 && r.every(v => fin(v) && v > 0))));
// ความเสียหายจริงกับรูปที่ส่ง (d คูณสิบกำลัง e) สูตรเดียวกับ encDmg และ decDmg ของเกม
const real = v => num(v.d) * Math.pow(10, Number.isInteger(v.e) && v.e >= 0 && v.e <= 9 ? v.e : 0);
const enc = x => { let m = x, e = 0; while (m > DMAX && e < 9) { m /= 10; e++; } m = Math.max(1, Math.floor(m)); return e ? { d: m, e } : { d: m }; };
class Fight {
  // o: { store, now?, mode?, tables?, log?, say?(from,to) }
  constructor(o) { this.o = Object.assign({ now: Date.now, log: () => { } }, o); this.T = null; this.mode = 0; this.want = o.mode === undefined ? 1 : o.mode; this.err = 0; this.lastE = ''; this.reset(); this.load(o.tables); }
  reset() { this.pos = new Map(); this.sv = new Map(); this.tk = new Map(); this.sayT = new Map(); this.aw = new Map(); this.awU = new Map(); this.sweepT = this.o.now(); }
  load(t) { let T = t; if (!T) try { T = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { T = null; } if (!this.cnt) this.cnt = { hit: 0, msg: 0, cap: 0, lv: 0, fast: 0, far: 0, late: 0, gone: 0, pw: 0 }; try { this.P = POWER.load(this.o.power); } catch (e) { this.P = null; } this.T = okT(T) ? T : null; this.mode = this.T ? this.want : 0; return !!this.T; }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตัดสินการต่อสู้ผิดพลาด', this.lastE); }
  tune(m) { this.want = m; if (this.mode) this.mode = m; } // รอบ 317: เลื่อนหรือถอยโหมดระหว่างทำงาน (tally.js) ปิดอยู่เพราะตารางเสียไม่เปิดให้
  // ตำแหน่งล่าสุดของแต่ละคนจากช่องตำแหน่งที่เกมส่งทุกก้าวอยู่แล้ว
  seen(ops) {
    const now = this.o.now(); for (const op of ops) {
      const p = op.p; if (p[0] !== 'presence' || p.length < 3) continue; const u = p[2]; let a = this.pos.get(u);
      if (p.length === 3) { const v = op.v; if (v === null || typeof v !== 'object') { if (a && a.c === p[1]) this.pos.delete(u); continue; } this.pos.set(u, { c: p[1], x: num(v.x), y: num(v.y), z: typeof v.z === 'string' ? v.z : '', t: now }); if (this.awU.size) this.met(u); continue; }
      if (!a) continue; if (p[1] !== a.c) continue; if (p[3] === 'x' && fin(op.v)) a.x = op.v; else if (p[3] === 'y' && fin(op.v)) a.y = op.v; else if (p[3] === 'z' && typeof op.v === 'string') a.z = op.v; a.t = now; if (this.awU.size) this.met(u);
    }
  }
  step(u, now) { let a = this.sv.get(u); if (a && now - a.t < SAVE) return a.s; const s = this.o.store.leaf(['saves', u, 'st']); a = { s: Number.isInteger(s) && s >= 0 ? s : -1, t: now }; this.sv.set(u, a); return a.s; }
  take(key, L, now) { let q = this.tk.get(key); if (!q) this.tk.set(key, q = { n: L[1], t: now }); else { q.n = Math.min(L[1], q.n + Math.max(0, now - q.t) * L[0] / 1000); q.t = now; } if (q.n < 1) return false; q.n--; return true; }
  // รอบ 291 (B291-14): การตีครั้งแรกหลังวาร์ปมาเจอกันถึงเซิร์ฟเวอร์ก่อนตำแหน่งใหม่ของคนตีได้ (เครื่องส่งตำแหน่งทีละครั้ง รอคำตอบครั้งก่อนอยู่ เน็ตช้าวัดได้เกือบ 2 วินาที) คนเล่นปกติจึงเคยถูกนับว่าไกล
  // นับว่าไกลเมื่อยังไกลต่อเนื่องเกิน LATE ตำแหน่งใหม่มาถึงแล้วเห็นว่าใกล้กันจริงเมื่อไร ลืมเรื่องเดิมทันที (met) เผื่อให้ไม่เกิน 3 ช่วงจนกว่าจะเห็นว่าเคยใกล้จริง ระหว่างนั้นเครื่องของคนถูกตียังตรวจระยะเองตามเดิม
  near(f, o) { const A = this.pos.get(f), B = this.pos.get(o); return !!A && !!B && !!this.T && Math.max(Math.abs(A.x - B.x), Math.abs(A.y - B.y)) <= this.T.far + 15; }
  drop(q) { this.aw.delete(q.k); for (const u of [q.f, q.o]) { const s = this.awU.get(u); if (s) { s.delete(q); if (!s.size) this.awU.delete(u); } } }
  met(u) { const s = this.awU.get(u); if (s) for (const q of [...s]) if (this.near(q.f, q.o)) this.drop(q); }
  away(f, o, now) {
    const k = f + '|' + o; let q = this.aw.get(k); if (!q) { this.aw.set(k, q = { k, f, o, t: now, l: now, n: 1, b: 0 }); for (const u of [f, o]) { let s = this.awU.get(u); if (!s) this.awU.set(u, s = new Set()); s.add(q); } }
    else if (!q.b && now - q.l > LATE) { q.t = now; if (++q.n > 3) q.b = 1; } q.l = now; if (now - q.t > LATE) q.b = 1; return q.b === 1;
  }
  // หนึ่งการตี คืน '' = ถูกกติกา หรือเหตุที่ไม่ถูก  w.d = ค่าที่ควรเป็นเมื่อแรงเกิน
  judge(from, to, v, now, w) {
    const x = typeof v.x === 'string' ? v.x : '', m = x ? UX.exec(x) : null; if (v.d === undefined || v.k === 1 || (x && !m)) { this.cnt.msg++; return ''; } // ข้อความตอบกัน (ผลการตี รักษา ประลอง) ไม่ใช่การตี
    this.cnt.hit++; const T = this.T, src = m ? m[1] : '', tg = m ? m[2] : '', mx = T.cap.length - 1, sv = this.step(from, now); let st = Math.max(0, Math.min(mx, Math.floor(num(v.s)))), why = '';
    if (sv >= 0 && st > sv + 1) { this.cnt.lv++; why = 'lv'; st = Math.min(mx, sv + 1); } // เผื่อ 1 ขั้น เพิ่งทะลวงขั้นแล้วเซฟยังไม่ขึ้น
    const A = this.pos.get(from), B = this.pos.get(to); if (!A || !B || now - A.t > FRESH || now - B.t > FRESH) this.cnt.gone++; else if (!tg && !this.near(from, to)) { if (this.away(from, to, now)) { this.cnt.far++; return 'far'; } this.cnt.late++; } // ตีผู้ติดตามที่ไปรบแทนเจ้าของ เจ้าของอยู่ไกลได้ ไม่ดูระยะ
    if (!tg && this.walk && this.walk(from)) return 'run'; // รอบ 332: คนตีเพิ่งไปมาเร็วกว่าที่คนทำได้ เซิร์ฟเวอร์ยังไม่เชื่อตำแหน่งนั้น (walk.js เป็นจริงเฉพาะเมื่อตัดสินจริงแล้ว)
    if (!this.take((tg ? 'v' : src ? 'u' : 'p') + '|' + from + '|' + to + '|' + tg, T.lim[tg ? 'v' : src ? 'u' : 'p'], now)) { this.cnt.fast++; return 'fast'; }
    const c = T.cap[st][src === 'p' ? 2 : src === 'f' ? 1 : 0], d = real(v); if (!x && this.P && d > this.P.cap(st) * 1.000001 + 1) this.cnt.pw++; // รอบ 304 คิดคู่ไปเงียบๆ: ผู้เล่นตีผู้เล่นส่งเกินที่สูตรใหม่ให้ส่งได้ (เกมรุ่นเก่ายังส่งค่าไม่บีบ) นับอย่างเดียว เครื่องผู้ถูกตีตัดให้อยู่แล้ว
    if (d > c * 1.000001 + 1) { this.cnt.cap++; w.d = c; return 'cap'; } return why;
  }
  // เรียกหลังกฎฐานข้อมูลรับแล้ว ก่อนเขียนจริง คืนคำสั่งที่เหลือ (โหมด 2 เท่านั้นที่เปลี่ยนอะไร)
  pre(ops, auth) {
    if (!this.mode) return ops; try {
      const now = this.o.now(); let out = ops; for (const op of ops) {
        const p = op.p; if (p[0] !== 'pvp' || p.length !== 4 || op.v === null || typeof op.v !== 'object' || !auth || auth.uid !== p[2]) continue;
        const w = {}, n0 = this.cnt.hit, why = this.judge(p[2], p[1], op.v, now, w); if (this.tap && this.cnt.hit > n0 && why !== 'run') this.tap(why ? 1 : 0, p[2], why || 'hit'); /* รอบ 317 สมุดนับผลเทียบ */ if (!why || this.mode !== 2) continue;
        if (why === 'cap') { const n = enc(w.d); op.v = Object.assign({}, op.v, n); if (n.e === undefined) delete op.v.e; } else if (why === 'fast' || why === 'far' || why === 'run') { if (out === ops) out = ops.slice(); out.splice(out.indexOf(op), 1); if (why === 'fast' && this.o.say && now - (this.sayT.get(p[2]) || 0) >= SAY) { this.sayT.set(p[2], now); setImmediate(() => { try { this.o.say(p[2], p[1]); } catch (e) { this.oops(e); } }); } }
      }
      if (now - this.sweepT > IDLE) this.sweep(now); return out;
    } catch (e) { this.oops(e); return ops; }
  }
  sweep(now) { this.sweepT = now; for (const [M, ms] of [[this.pos, 10 * IDLE], [this.sv, IDLE], [this.tk, IDLE]]) for (const [k, a] of M) if (now - a.t > ms) M.delete(k); for (const q of [...this.aw.values()]) if (now - q.l > 10 * IDLE) this.drop(q); for (const [k, t] of this.sayT) if (now - t > IDLE) this.sayT.delete(k); }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี
  status() { return Object.assign({ on: this.mode, err: this.err, pl: this.pos.size }, this.cnt); }
  guards(G) {
    G.reg({ id: 'fight_tab', sys: 'ผู้ตัดสินการต่อสู้', n: 'ตารางเพดานจากเกมยังอยู่ครบและอยู่ในโหมดที่ตั้งไว้', chk: () => (!okT(this.T) ? 'ตารางเพดานเสีย' : this.mode !== this.want ? 'โหมดไม่ตรงกับที่ตั้งไว้' : ''), fix: () => { this.load(this.o.tables); }, off: () => { this.mode = 0; }, on: () => { this.load(this.o.tables); } });
    let e0 = this.err; G.reg({ id: 'fight_mem', sys: 'ผู้ตัดสินการต่อสู้', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => { const n = this.err - e0; if (this.pos.size > 20000 || this.tk.size > 200000 || this.aw.size > 20000 || this.sv.size > 20000) return 'ที่จำไว้โตเกิน'; return n > 20 ? 'ผิดพลาด ' + n + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.reset(); }, off: () => { this.mode = 0; }, on: () => { e0 = this.err; this.reset(); this.load(this.o.tables); } });
  }
}
function start(srv, o) {
  const E = srv.engine, F = new Fight(Object.assign({ store: srv.store, now: srv.o.now }, o || {})), w0 = E.onWrite;
  F.o.say = (from, to) => { const n = srv.o.now(); E.write(null, [{ p: 'pvp/' + from + '/' + to + '/q' + n.toString(36), v: { n: 'เซิร์ฟเวอร์', s: 0, k: 1, x: 'q|r', t: n } }], { admin: true }); }; // ข้อความเดิมของเกม: การโจมตีบางครั้งไม่เข้า เพราะส่งถี่เกินกำหนด
  E.pre = (ops, auth) => F.pre(ops, auth); E.onWrite = (ops, auth) => { try { F.seen(ops); } catch (e) { F.oops(e); } if (w0) w0(ops, auth); }; srv.S.fight = F; return F;
}
module.exports = { Fight, start, okT, enc, real, FILE };
