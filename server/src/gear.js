'use strict';
const fs = require('fs'), { premOwn } = require('../rules/prem-own'), { SHG, TTL: TTL9 } = require('../rules/item-tables.json');
// ผู้ตัดสินของแต่งจากร้านหยก (รอบ 312 กฎสูงสุดข้อสอง ระบบออนไลน์ใหม่เซิร์ฟเวอร์ต้องตัดสินตั้งแต่วันแรก)
// เสียงเรียกเข้า แตร ท่าพิเศษ เสียงก้าว เสียงเหาะ เครื่องดนตรี และป้ายทะเบียน: เครื่องผู้เล่นบอกได้แค่ว่าอยากให้คนรอบตัวได้ยินอะไร
// เซิร์ฟเวอร์ดูบันทึกการซื้อ (premlog) เอง รหัสของชิ้นที่บัญชีนั้นไม่ได้ซื้อถูกแทนด้วย zz (ไม่มีเสียง) ก่อนเก็บและก่อนส่งให้คนอื่น ตำแหน่งและการกระทำอื่นของเขาผ่านตามปกติ
// กลองชุด (รอบ 326): ทุกโน้ตดูทีละชิ้นว่าบัญชีนั้นซื้อชิ้นนั้นแล้วจริง (ซื้อแยก ซื้อรวมกลองหรือฉาบ ซื้อทั้งชุด หรือซื้อครบทุกชุด ได้เหมือนกัน) ตารางของอยู่ที่ server/rules/drum-kits.json ต้องตรงกับ DKT ใน src/game/topup-system.js
// ป้ายทะเบียนตรวจตัวอักษรชุดเดียวกับเกม (src/game/jade-gear.js plC plOk) โน้ตเพลงและกลองส่งได้ไม่เกิน 8 ชุดต่อวินาที (เกมส่งเร็วสุดราว 7 ชุดตอนรัวกลอง)
// โหมด 2 ตัดจริง (ค่าเริ่มต้น เกมรุ่นเก่าไม่มีรหัสพวกนี้ จึงไม่มีใครโดนผิด) โหมด 1 นับอย่างเดียว ปิดได้ด้วย TH_GEAR=0   พังเองเมื่อไรปล่อยผ่าน ไม่ทำให้การเดินของใครหยุด
const TTL = 60000, IDLE = 600000, WIN = 40 * 60000, RATE = 8, BURST = 16, NONE = 'zz', KITS = require('../rules/drum-kits.json');
const AX = /^([GFMC])([a-z0-9.]{0,80}):([0-9a-z]{1,8})$/, TX = /^(r1\|[01]\|\d{1,2})\|(.*)$/, NX = /^j([fz])[0-9a-z]{2}(?:[0-9a-z]{2}){0,3}$/, DX = /^j([abc])([0-9a-z]{2})(?:([0-9a-z])|([0-9a-z]{2})([0-9a-z]{2})|([0-9a-z]{3})([0-9a-z]{3}))$/, NOTE = c => NX.test(c) || DX.test(c);
const PLX = /[^0-9A-Za-z\u0e01-\u0e3a\u0e40-\u0e4e\u0e50-\u0e59 .-]/g, plC = v => String(v == null ? '' : v).replace(PLX, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim();
const plOk = v => typeof v === 'string' && v.length >= 2 && v.length <= 12 && v === plC(v) && /[0-9A-Za-z\u0e01-\u0e2e]/.test(v);
// กลองชุด: VO[ชุด][เลขเสียง] = รายการขายที่ให้เสียงนั้น มีรายการใดรายการหนึ่งก็พอ เลข 24 = เคาะไม้ (มีกลองชิ้นไหนก็ได้) 25 ขึ้นไป = เครื่องเคาะเสริม ใช้คู่กับทุกชุด
const XB = 24, itemsOf = (k, a) => ['dk' + k + a[0], ...(a[3] === 'x' ? [] : ['dk' + k + 'g' + a[3]]), 'dk' + k + 'all', 'dkall'], anyOf = k => [...new Set(KITS.k[k].i.flatMap(a => itemsOf(k, a)))], ANY = [...new Set(Object.keys(KITS.k).flatMap(anyOf))], VO = {}, KANY = { 1: anyOf('1'), 2: anyOf('2'), 3: anyOf('3'), 4: anyOf('4') };
for (const k of ['1', '2', '3']) { const L = KITS.k[k].i.flatMap(a => a[4].map(() => itemsOf(k, a))), X = KITS.k['4'].i.flatMap(a => a[4].map(() => itemsOf('4', a))); while (L.length < XB) L.push(null); VO[KITS.k[k].c] = L.concat([ANY], X); }
// รหัสเสียงหนึ่งรหัสต้องเป็นเจ้าของชิ้นไหนบ้าง คืน null = ไม่ใช่ของแต่งที่ต้องซื้อ ช่องที่เป็นรายการ = มีชิ้นใดชิ้นหนึ่งในนั้นก็พอ
const need = c => {
  let m; if ((m = /^jg([rh])([1-3])$/.exec(c))) return [(m[1] === 'r' ? 'jrg' : 'jhn') + m[2]]; if (/^jge[1-5]$/.test(c)) return ['jemo']; if ((m = /^jgu([12])$/.exec(c))) return ['jsw' + m[1]];
  if ((m = /^jgs([0-3])([0-2])$/.exec(c))) return [m[1] !== '0' ? 'jft' + m[1] : '', m[2] !== '0' ? 'jsw' + m[2] : ''].filter(Boolean); if ((m = NX.exec(c))) return [m[1] === 'f' ? 'jflu' : 'jzit'];
  if ((m = /^jgk([0-49])$/.exec(c))) return [KANY[m[1]] || ANY]; if ((m = DX.exec(c))) return [...(m[3] || m[4] || m[6])].map(x => VO[m[1]][parseInt(x, 36)] || ['-']); return null;
};
class Gear {
  // o: { store, mode?, now?, log? }
  constructor(o) { this.o = Object.assign({ now: Date.now, log: () => { } }, o); this.want = o.mode === undefined ? 2 : o.mode; this.mode = this.want; this.want0 = this.want; this.own = new Map(); this.bk = new Map(); this.who = new Map(); this.err = 0; this.lastE = ''; this.sweepT = this.o.now(); this.cnt = { chk: 0, cut: 0, plate: 0, fast: 0 }; }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตัดสินของแต่งผิดพลาด', this.lastE); }
  // ของที่บัญชีนี้ซื้อแล้ว จำไว้ 1 นาที ซื้อใหม่เมื่อไรลืมทันที (seen)
  has(u, i, now) { let a = this.own.get(u); if (!a || now - a.t > TTL || (!a.s.has(i) && now - a.t > 1000)) { const v = this.o.store.get(['premlog', u]), s = new Set(); if (v !== null && typeof v === 'object') { for (const k of Object.keys(v)) if (k[0] === 's' && v[k] !== null && typeof v[k] === 'object' && typeof v[k].i === 'string' && !SHG[v[k].i]) s.add(v[k].i); const P = premOwn({ SHG, TTL: TTL9 }, v); for (const i of Object.keys(SHG)) if (SHG[i].every(g => P.has(g))) s.add(i); } /* รอบ 407 ของที่ขายหรือซื้อในตลาดประมูล เจ้าของเปลี่ยนตามบันทึก */ this.own.set(u, a = { t: now, s }); } return a.s.has(i); }
  seen(ops) { for (const op of ops) if (op.p[0] === 'premlog' && op.p.length >= 2) this.own.delete(op.p[1]); }
  take(u, now) { let q = this.bk.get(u); if (!q) this.bk.set(u, q = { n: BURST, t: now, c: '' }); else { q.n = Math.min(BURST, q.n + Math.max(0, now - q.t) * RATE / 1000); q.t = now; } if (q.n < 1) return false; q.n--; return true; }
  // ช่องการกระทำ (a) เช่น Gpick.jgh1:1a คืนข้อความใหม่ รหัสเก่าที่ยังค้างในข้อความถูกส่งซ้ำทุกครั้ง จึงนับความถี่ของโน้ตเฉพาะรหัสที่ยังไม่เห็นในข้อความก่อน
  act(u, a, now) {
    if (a.indexOf('j') < 0) return a; const m = AX.exec(a); if (!m || !m[2]) return a; const L = m[2].split('.'), old = this.bk.get(u), pv = old ? old.c.split('.') : []; let hit = 0;
    for (let i = 0; i < L.length; i++) { const c = L[i], w = need(c); if (!w) continue; this.cnt.chk++; if (!w.every(x => Array.isArray(x) ? x.some(y => this.has(u, y, now)) : this.has(u, x, now))) { L[i] = NONE; hit = 1; this.cnt.cut++; continue; } if (NOTE(c) && !pv.includes(c) && !this.take(u, now)) { L[i] = NONE; hit = 1; this.cnt.fast++; } }
    let q = this.bk.get(u); if (!q) this.bk.set(u, q = { n: BURST, t: now, c: '' }); q.c = m[2]; if (hit) this.mark(u, now); return hit ? m[1] + L.join('.') + ':' + m[3] : a;
  }
  mark(u, now) { this.who.delete(u); this.who.set(u, now); if (this.who.size > 2000) this.who.delete(this.who.keys().next().value); }
  // ช่องท้ายของแถวรถ (tt) r1|ล็อก|ครั้งที่เชิญลง|ป้ายทะเบียน
  tt(u, t, now) { const m = TX.exec(t); if (!m) return t; this.cnt.chk++; if (plOk(m[2]) && this.has(u, 'jplt', now)) return t; this.cnt.plate++; this.mark(u, now); return m[1]; }
  // สวิตช์ใน judge.json ของเครื่อง (ช่อง gear รอบ 326) มีผลใน 1 นาทีโดยไม่ต้องเริ่มบริการใหม่: 0 ปิด 1 นับอย่างเดียว 2 หรือไม่ใส่ = ตามที่ตั้งตอนเริ่มบริการ
  sw() { if (!this.o.file) return; let v = null; try { const j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); if (j && [0, 1, 2].includes(j.gear)) v = j.gear; } catch (e) { } const w = v === null ? this.want0 : v; if (w !== this.want) { this.want = this.mode = w; this.o.log('ผู้ตัดสินของแต่งเปลี่ยนตามสวิตช์', w); } }
  // เรียกหลังกฎฐานข้อมูลรับแล้ว ก่อนเขียนจริง
  pre(ops, auth) {
    if (!auth) return ops; try {
      const now = this.o.now(), u = auth.uid; if (now - this.sweepT > TTL) this.sweep(now); if (!this.mode) return ops; for (const op of ops) {
        const p = op.p, v = op.v; if (v === null) continue; const put = (k, a, b) => { if (a !== b && this.mode === 2) op.v = k ? Object.assign({}, op.v, { [k]: b }) : b; };
        if (p[0] === 'presence' && p[2] === u) { if (p.length === 3 && typeof v === 'object' && typeof v.a === 'string') put('a', v.a, this.act(u, v.a, now)); else if (p.length === 4 && p[3] === 'a' && typeof v === 'string') put('', v, this.act(u, v, now)); }
        else if (p[0] === 'mapchat' && p[1] === 'mwcar' && p[2] === u) { if (p.length === 3 && typeof v === 'object' && typeof v.tt === 'string') put('tt', v.tt, this.tt(u, v.tt, now)); else if (p.length === 4 && p[3] === 'tt' && typeof v === 'string') put('', v, this.tt(u, v, now)); }
      }
    } catch (e) { this.oops(e); } return ops;
  }
  sweep(now) { this.sweepT = now; this.sw(); for (const M of [this.own, this.bk]) for (const [k, a] of M) if (now - a.t > IDLE) M.delete(k); for (const [k, t] of this.who) if (now - t > WIN) this.who.delete(k); }
  many() { const n = this.o.now(); let k = 0; for (const t of this.who.values()) if (n - t <= WIN) k++; return k; }
  // เกมปกติไม่ส่งรหัสของที่ไม่ได้ซื้อ เจอหลายคนพร้อมกันแปลว่าเกมหรือบันทึกการซื้อผิด ไม่ใช่คนโกง
  warn() { const k = this.many(); return k >= 3 ? ['ตัดเสียงของที่ไม่ได้ซื้อจากร้านหยก ' + k + ' คนใน 40 นาที'] : []; }
  status() { return Object.assign({ on: this.mode, err: this.err, u: this.many() }, this.cnt); }
  guards(G) {
    G.reg({ id: 'gear_on', sys: 'ผู้ตัดสินของแต่งจากร้านหยก', n: 'ต่ออยู่กับทางเขียนและอยู่ในโหมดที่ตั้งไว้', chk: () => (this.mode !== this.want ? 'โหมดไม่ตรงกับที่ตั้งไว้' : this.live && !this.live() ? 'ไม่ได้ต่อกับทางเขียน' : ''), fix: () => { this.mode = this.want; if (this.link) this.link(); } });
    let e0 = this.err; G.reg({ id: 'gear_mem', sys: 'ผู้ตัดสินของแต่งจากร้านหยก', n: 'ไม่ผิดพลาดซ้ำและที่จำไว้ไม่โตเรื่อยๆ', chk: () => { const n = this.err - e0; if (this.own.size > 20000 || this.bk.size > 20000 || this.who.size > 5000) return 'ที่จำไว้โตเกิน'; return n > 20 ? 'ผิดพลาด ' + n + ' ครั้ง ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.own.clear(); this.bk.clear(); this.who.clear(); } });
  }
}
// ต้องเปิดหลังผู้ตัดสินการต่อสู้ (fight.js) ซึ่งตั้ง engine.pre เป็นของตัวเอง ที่นี่ต่อท้ายตัวเดิมเสมอ
function start(srv, o) {
  const E = srv.engine, X = new Gear(Object.assign({ store: srv.store, now: srv.o.now }, o || {})), w0 = E.onWrite; let p0 = null, ping = 0; const hook = (ops, auth) => { ping++; if (p0) ops = p0(ops, auth); return ops.length ? X.pre(ops, auth) : ops; };
  // ดูจากการเรียกผ่านจริงด้วยรายการว่าง ไม่ใช่ดูว่าเป็นตัวเดียวกันไหม ตัวอื่นที่มาครอบทีหลังแล้วส่งต่อให้เราถือว่ายังต่ออยู่ ไม่อย่างนั้นตัวซ่อมต่อซ้ำเป็นวงกลมแล้วเรียกตัวเองไม่จบ
  X.live = () => { const n = ping; try { if (E.pre) E.pre([], null); } catch (e) { return false; } return ping > n; }; X.link = () => { if (!X.live()) { p0 = E.pre || null; E.pre = hook; } }; X.link();
  E.onWrite = (ops, auth) => { try { X.seen(ops); } catch (e) { X.oops(e); } if (w0) w0(ops, auth); }; srv.S.gear = X; return X;
}
module.exports = { Gear, start, need, plOk, plC, KITS, VO, ANY };
