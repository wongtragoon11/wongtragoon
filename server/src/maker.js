'use strict';
// เครื่องมือสร้างของในเกมของผู้บงการ (รอบ 350 กฎเหล็กข้อ 49 ผู้บงการสั่ง 26 ธ.ค. 2569 23:58 และ 27 ธ.ค. 2569 00:04)
// ของที่สร้างเป็นข้อมูล ไม่ใช่โค้ด: สถานที่ p  คน n  ร้าน s  ทางเชื่อม g  ไอเทม i  แผนที่ z  เซิร์ฟเวอร์เก็บและตรวจทุกช่อง สั่งได้เฉพาะบัญชีผู้บงการ คนอื่นได้แค่รายการที่เผยแพร่แล้ว
// ที่เก็บ mk/d/{รหัส} = ข้อความ JSON ของหนึ่งชิ้น  mk/n เลขล่าสุดของรหัส (ไม่ใช้ซ้ำ)  mk/v รุ่นของรายการที่เผยแพร่  mk/h ประวัติ 30 ครั้งล่าสุดไว้ย้อนกลับ
// ช่อง mk ไม่มีในกฎฐานข้อมูล เครื่องผู้เล่นอ่านและเขียนตรงๆ ไม่ได้ มีทางเดียวคือคำสั่ง mk ในไฟล์นี้
// ไอเทมที่เผยแพร่แล้วลบไม่ได้ ถอนได้อย่างเดียว เพราะผู้เล่นอาจถืออยู่ ราคาและตัวตนของมันต้องอยู่ในตารางของสมุดเงินกับสมุดของเสมอ (tab) ไม่อย่างนั้นคนซื้อปกติถูกนับว่าได้ของที่ไม่มีจริง
// รอบ 353: สถานที่เป็นกรอบ (w กว้าง h ยาว ก้าว จุดที่วางคือกลางกรอบ) ไม่ทับกันและไม่ล้นแผนที่  sf พื้น  a แผนที่ที่ยืมเสียงบรรยากาศ  คนเดินไปมาในระยะ R และทักด้วย hi  รหัสทุกตัวต้องอยู่ในตาราง server/rules/maker-tables.json ซึ่งสร้างจากเกมจริงด้วย tools/maker-tables.js
// ทางของผู้ช่วย (help): งาน GitHub วางไฟล์ inbox/maker.json ได้ฉบับร่างอย่างเดียว เผยแพร่ ลบ หรือแก้ของที่เคยเผยแพร่ไม่ได้ ผ่านตัวตรวจ put ตัวเดียวกับเมนู
const fs = require('fs'), path = require('path'), TB = require('../rules/maker-tables.json');
const MOVE = ['n', 's', 'c', 'p'] /* ชนิดที่ผู้ช่วยย้ายที่ได้ (รอบ 371): คน แผงขายของ ชุดประกอบ สถานที่ ชนิดอื่นย้ายแล้วมีคนอยู่ข้างในหรือมีถนนต่ออยู่ ผู้บงการย้ายเองในเมนู */, MAX = { all: 400, z: 20, hist: 30, shop: 30, line: 5, side: 200, walk: 20, help: 20 }, X0 = 2000, Y0 = 70000, STEP = 1200; // แผนที่ใหม่อยู่ช่องละ 1200 จาก y 70000 ซึ่งพ้นแผนที่เดิมทุกแห่ง (ไกลสุด 64019) และไม่เกิน 100000 ที่เกมส่งตำแหน่งให้กันได้
const LIM = { rd: [1, 20], wr: [4, 40] }, ZID = /^[a-z][a-z0-9_]{0,23}$/i, IID = /^[a-z][a-z0-9_]{1,39}$/i, SIZE = [400, 500, 700, 1000];
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const text = (v, a, b) => { if (typeof v !== 'string') return null; const s = v.replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2063\ufeff]/g, ' ').replace(/\s+/g, ' ').trim(); return s.length >= a && s.length <= b && !/undefined|NaN|\[object|\bnull\b|นิยาย/.test(s) ? s : null; };
const spot = d => (int(d.x, 0, 99999) && int(d.y, 0, 99999) && typeof d.z === 'string' && ZID.test(d.z) ? { z: d.z, x: d.x, y: d.y } : null);
const own = (o, k) => !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const box = d => { const w = d.w || 1, h = d.h || 1, x = d.x - ((w - 1) >> 1), y = d.y - ((h - 1) >> 1); return [x, y, x + w - 1, y + h - 1]; }, within = (r, z) => r[0] >= z[0] && r[1] >= z[1] && r[2] <= z[2] && r[3] <= z[3], lap = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
const look = (d, w, amb) => { const o = {}; if (d.sf) { if (!(w === 'm' ? TB.fm : TB.fx).includes(d.sf)) return 'floor'; o.sf = d.sf; } if (d.a) { if (!amb.includes(d.a)) return 'amb'; o.a = d.a; } return o; };
// หนึ่งชนิดหนึ่งแถว: th ชื่อ  mk(ข้อมูลที่ส่งมา, ตัวเดิมถ้าแก้, ระบบ) คืนของที่ตรวจแล้ว หรือข้อความเหตุที่ไม่รับ
const KIND = {
  p: { th: 'สถานที่', mk: (d, o, M) => {
    const a = spot(d), t = text(d.d, 1, 120), w = d.w === undefined ? (o && o.w) || 1 : d.w, h = d.h === undefined ? (o && o.h) || 1 : d.h; if (!a) return 'at'; if (!t) return 'desc'; if (!int(w, 1, MAX.side) || !int(h, 1, MAX.side)) return 'side';
    const z = M.zone(a.z); if (!z) return 'at'; if (!M.fits({ z: a.z, x: a.x, y: a.y, w, h })) return 'out'; const s = look(d, z[4], z[4] === 'm' ? TB.am : TB.ax); return typeof s === 'string' ? s : Object.assign(a, { d: t, w, h }, s);
  } },
  n: { th: 'คน', mk: d => { const a = spot(d), L = Array.isArray(d.L) ? d.L.map(x => text(x, 1, 100)) : []; const R = d.R === undefined ? 0 : d.R, hi = d.hi === undefined || d.hi === '' ? d.hi : text(d.hi, 1, 100); return !a ? 'at' : !L.length || L.length > MAX.line || L.includes(null) ? 'line' : !int(R, 0, MAX.walk) ? 'walk' : hi === null ? 'hi' : d.vo !== undefined && !TB.vo.includes(d.vo) ? 'voice' : Object.assign(a, { L }, R ? { R } : {}, hi === undefined ? {} : { hi }, d.vo === undefined ? {} : { vo: d.vo }); } },
  s: { th: 'ร้าน', mk: (d, o, M) => { const a = spot(d), L = Array.isArray(d.L) ? [...new Set(d.L)] : []; if (!a) return 'at'; if (!L.length || L.length > MAX.shop) return 'goods'; const w = d.w === 1 ? 1 : 0; return L.every(x => typeof x === 'string' && IID.test(x) && M.sold(x, w)) ? Object.assign(a, { L, w }) : 'price'; } },
  g: { th: 'ทางเชื่อม', mk: d => { const a = spot(d), b = d.b && typeof d.b === 'object' ? spot(d.b) : null; return !a || !b ? 'at' : a.z === b.z && Math.abs(a.x - b.x) <= 3 && Math.abs(a.y - b.y) <= 3 ? 'near' : Object.assign(a, { b }); } },
  i: { th: 'ไอเทม', mk: (d, o) => { const t = text(d.d, 1, 120), e = o ? o.e : d.e; return !t ? 'desc' : !int(d.p, 1, 1e9) ? 'cost' : o && o.pb && o.p !== d.p ? 'cost9' : !(o || TB.ie.includes(e)) ? 'base' : { d: t, p: d.p, e }; } }, // e = ของในเกมที่คัดผลและเสียงมา เปลี่ยนทีหลังไม่ได้ เพราะคนที่ซื้อไปแล้วจะได้ของคนละอย่าง  ราคาเปลี่ยนไม่ได้หลังเผยแพร่ครั้งแรก เพราะรายการซื้อที่ยังมาไม่ถึงสมุดเงินจะไม่ตรงกับตาราง แล้วคนซื้อปกติถูกแก้ยอด
  z: { th: 'แผนที่', mk: (d, o, M) => { const a = spot(d), e = o ? o.e : d.e, w = o ? o.w : d.w, k = o ? o.k9 : M.slot(), s = look(d, 'x', TB.tz); return !a ? 'at' : !(o || TB.tz.includes(e)) ? 'base' : typeof s === 'string' ? s : !SIZE.includes(w) ? 'size' : k < 0 ? 'full' : Object.assign(a, { e, w, k9: k, m: d.m === 1 ? 1 : 0, r: [X0, Y0 + k * STEP, X0 + w, Y0 + k * STEP + w] }, s); } }, // ขนาดและช่องของแผนที่เปลี่ยนไม่ได้หลังสร้าง ของที่วางไว้ข้างในจะตกขอบ
};

const BD = require('./maker-build'); Object.assign(KIND, BD.kinds(spot, MAX)); // ร้านและอาคารสำเร็จรูป b h (รอบ 354)
const PT = require('./maker-parts'); Object.assign(KIND, PT.kinds(spot, text)); // ชุดประกอบ c (รอบ 355)
const RO = require('./maker-road'); Object.assign(KIND, RO.kinds(spot, look, TB.am)); // แผนที่ใหม่ ถนน และจุดต่อถนนของโลกปัจจุบัน m r l (รอบ 356)
const YI = require('./maker-yield'); Object.assign(KIND, YI.kinds(spot)); // ที่นั่งสมาธิ q และจุดเก็บสมุนไพร e (รอบ 373)
const KT = require('./maker-kit'); Object.assign(KIND, KT.kinds(spot)); // ชุดอาคารของเมืองหลวง k (รอบ 380)
const GL = d => (d.k === 'c' ? PT.goods(d) : SL(d) ? d.L : []); // ของขายของชิ้นนั้น
const SL = d => d.k === 's' || d.k === 'h', ROOM = d => d.k === 'z' || d.k === 'h' || d.k === 'm', RZ = /^mk[zhm]/;

class Maker {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ owner: '', log: () => { } }, o); this.err = 0; this.lastE = ''; this.cnt = { put: 0, no: 0, deny: 0, list: 0, help: 0, see: 0, move: 0 }; this.tk = new Map(); this.load();
  }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('เครื่องมือสร้างของผิดพลาด', this.lastE); }
  leaf(...p) { return this.srv.store.leaf(['mk', ...p]); }
  load() {
    this.D = new Map(); this.bad = 0; const all = this.srv.store.get(['mk', 'd']); if (all && typeof all === 'object') for (const id of Object.keys(all)) { let d = null; try { d = JSON.parse(all[id]); } catch (e) { } if (d && d.id === id && KIND[d.k]) this.D.set(id, d); else this.bad++; }
    this.n = +this.leaf('n') || 0; this.v = +this.leaf('v') || 0; let h = null; try { h = JSON.parse(this.leaf('h') || '[]'); } catch (e) { } this.H = Array.isArray(h) ? h : []; for (const d of this.D.values()) this.grow(d); this.tab();
  }
  // กรอบของแผนที่ [x1,y1,x2,y2,โลก] ทั้งแผนที่เดิมของเกมและที่สร้างเอง
  zone(id) { const d = this.D.get(id); return d ? (ROOM(d) ? d.r.concat(d.k === 'm' ? 'm' : 'x') : null) : own(TB.z, id) ? TB.z[id] : null; }
  zat(x, y) { if (y >= Y0) for (const d of this.D.values()) if (ROOM(d) && within([x, y, x, y], d.r)) return d.id; for (const k in TB.z) if (within([x, y, x, y], TB.z[k])) return k; return ''; }
  fits(d) { const r = box(d); return !!this.zone(d.z) && [r[0], (r[0] + r[2]) >> 1, r[2]].every(x => [r[1], (r[1] + r[3]) >> 1, r[3]].every(y => this.zat(x, y) === d.z)); } // เก้าจุดชุดเดียวกับ boxBad ในเกม
  // สถานที่ที่สร้างก่อนรอบ 353 ไม่มีกว้างยาว: ให้กรอบ 5 ก้าว ไม่พอที่ลดเหลือ 3 หรือ 1 คิดใหม่ทุกครั้งที่เปิดจนกว่าเจ้าของจะแก้ ไม่เขียนลงที่เก็บเอง
  grow(d) { if (!d || d.k !== 'p' || d.w !== undefined) return d; for (const s of [5, 3, 1]) { d.w = d.h = s; const r = box(d); if (s === 1 || (this.fits(d) && ![...this.D.values()].some(q => q.k === 'p' && q.id !== d.id && q.z === d.z && lap(r, box(q))))) break; } return d; }
  tables() { const S = this.srv.S; return [S.money, S.items].map(a => a && a.T).filter(T => T && T.I); }
  // ราคาของไอเทมที่สร้างเองต้องอยู่ในตารางเดียวกับของของเกม เรียกซ้ำได้ คืนจำนวนที่ต้องใส่
  tab() { let n = 0; for (const T of this.tables()) for (const d of this.D.values()) if (d.k === 'i' && !(T.I[d.id] && T.I[d.id].p === d.p)) { T.I[d.id] = { p: d.p }; n++; } return n; }
  sold(id, w) { const d = this.D.get(id); if (d) return d.k === 'i' && !w; const T = this.tables()[0]; if (!T) return false; return w ? own(T.MWP, id) && T.MWP[id] > 0 : own(T.I, id) && T.I[id].p > 0; }
  slot() { const u = new Set(); for (const d of this.D.values()) if (d.k === 'z') u.add(d.k9); for (const h of this.H) if (h.p && h.p.k === 'z') u.add(h.p.k9); for (let i = 0; i < MAX.z; i++) if (!u.has(i)) return i; return -1; }
  take(k, u) { const L = LIM[k], id = k + u, now = Date.now(); let q = this.tk.get(id); if (!q) { if (this.tk.size > 5000) this.tk.clear(); this.tk.set(id, q = { n: L[1], t: now }); } q.n = Math.min(L[1], q.n + (now - q.t) * L[0] / 1000); q.t = now; if (q.n < 1) return false; q.n--; return true; }
  list(me, v) { this.cnt.list++; const o = { ok: 1, v: this.v, me: me ? 1 : 0 }; if (!me && v === this.v) { o.same = 1; return o; } o.L = [...this.D.values()].filter(d => me || d.on || (d.k === 'i' && d.pb)); if (me) o.h = this.H.length; return o; }
  // ของอยู่ในแผนที่ที่สร้างเองหรือไม่ และใครอยู่ในแผนที่นี้บ้าง
  inside(id) { let n = 0; for (const d of this.D.values()) if (d.id !== id && (d.z === id || (d.b && d.b.z === id))) n++; return n; }
  used(id) { let n = 0; for (const d of this.D.values()) if (GL(d).includes(id)) n++; return n; }
  clash(d) { // ที่ซ้อนกันระหว่างของที่สร้างเอง ของเดิมของเกมเครื่องผู้บงการตรวจก่อนส่ง
    const P = x => (x.k === 'i' || x.k === 'p' || x.k === 'c' || x.k === 'r' || x.k === 'l' || x.k === 'k' ? [] : x.k === 'g' ? [x, x.b] : [x]), A = P(d); for (const q of this.D.values()) { if (q.id === d.id) continue; if (d.n === q.n && d.k === q.k) return 'name'; if (d.k === 'p' && q.k === 'p' && d.z === q.z && lap(box(d), box(q))) return 'lap'; for (const a of A) for (const b of P(q)) if (a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) < 2) return 'over'; } return PT.clash(d, this.D) || BD.clash(d, this.D) || RO.clash(d, this.D, PT.solids) || YI.clash(d, this.D) || KT.clash(d, this.D);
  }
  save(id, d, why) { // เขียนของหนึ่งชิ้น (null = ลบ) พร้อมประวัติ ในครั้งเดียว แล้วบอกทุกเครื่อง
    const was = this.D.get(id) || null, pub = !!((was && was.on) || (d && d.on)); if (d) this.D.set(id, d); else this.D.delete(id); if (pub) this.v++;
    if (why !== 'undo') { this.H.push({ i: id, p: was }); while (this.H.length > MAX.hist) this.H.shift(); }
    this.srv.engine.write(null, [{ p: ['mk', 'd', id], v: d ? JSON.stringify(d) : null }, { p: ['mk', 'n'], v: this.n }, { p: ['mk', 'v'], v: this.v }, { p: ['mk', 'h'], v: JSON.stringify(this.H) }], { admin: true }); this.tab(); this.cnt.put++;
    if (pub) this.push(d && d.on ? { x: 'mk', v: this.v, d } : { x: 'mk', v: this.v, rm: id, k: (d || was).k, d: (d || was).k === 'i' ? d || was : undefined });
  }
  push(m) { const s = JSON.stringify(m); for (const c of this.srv.S.conns) if (c.mk && !c.cut) c.push(s, true); }
  put(m, by) {
    const d0 = m.d; if (!d0 || typeof d0 !== 'object') return { w: 'bad' }; const old = m.id === undefined ? null : this.D.get(m.id); if (m.id !== undefined && !old) return { w: 'gone' }; const k = old ? old.k : d0.k, K = Object.prototype.hasOwnProperty.call(KIND, k) ? KIND[k] : null; if (!K) return { w: 'bad' };
    if (!old && this.D.size >= MAX.all) return { w: 'full' }; const n = text(d0.n, 2, 40); if (!n) return { w: 'name0' }; const r = K.mk(d0, old, this); if (typeof r === 'string') return { w: r };
    const id = old ? old.id : 'mk' + k + (this.n + 1).toString(36), d = Object.assign({ id, k, n, on: old ? old.on : 0 }, r); if (old && old.pb) d.pb = 1; if (by) d.by = 1; if (d.z && RZ.test(d.z) && !this.D.has(d.z)) return { w: 'at' }; const c = this.clash(d); if (c) return { w: c };
    if (!old) this.n++; this.save(id, d); return { ok: 1, d };
  }
  on(m) {
    const d = this.D.get(m.id); if (!d) return { w: 'gone' }; const on = m.on === 1 ? 1 : 0; if (d.on === on) return { ok: 1, d }; if (on && d.k === 'c' && PT.ready(d)) return { w: PT.ready(d) }; if (on && d.k === 'l' && [d.a, d.b].some(s => !this.D.has(s[0]) || !this.D.get(s[0]).on)) return { w: 'roadoff' }; if (!on && d.k === 'r' && RO.joins(d.id, this.D).length) return { w: 'joined' }; if (on && GL(d).some(x => this.D.has(x) && !this.D.get(x).on)) return { w: 'draft' }; if (on) for (const q of [d.z, d.b && d.b.z]) if (q && this.D.has(q) && !this.D.get(q).on) return { w: 'zone' };
    if (!on && d.k === 'i' && [...this.D.values()].some(s => s.on && GL(s).includes(d.id))) return { w: 'used' }; const e = Object.assign({}, d, { on }); delete e.by; if (on) e.pb = 1; this.save(d.id, e); return { ok: 1, d: e };
  }
  del(m) { const d = this.D.get(m.id); if (!d) return { w: 'gone' }; if (d.k === 'i' && d.pb) return { w: 'held' }; if (d.k === 'i' && this.used(d.id)) return { w: 'used' }; if (ROOM(d) && this.inside(d.id)) return { w: 'inside' }; if (d.k === 'r' && RO.joins(d.id, this.D).length) return { w: 'joined' }; this.save(d.id, null); return { ok: 1 }; }
  undo() {
    const h = this.H[this.H.length - 1]; if (!h) return { w: 'none' }; const cur = this.D.get(h.i) || null; let p = this.grow(h.p); if (!p && !cur) { this.H.pop(); return this.undo(); }
    if (!p && ROOM(cur) && this.inside(h.i)) return { w: 'inside' }; if (cur && cur.k === 'r' && RO.joins(h.i, this.D).length) return { w: 'joined' }; if (p && p.k === 'l' && [p.a, p.b].some(s => !this.D.has(s[0]))) return { w: 'zone' }; if (!p && cur.k === 'i' && this.used(h.i)) return { w: 'used' }; if (cur && cur.pb && cur.k === 'i') p = Object.assign({}, p || cur, { pb: 1, p: cur.p }, p ? {} : { on: 0 }); if (p && p.z && RZ.test(p.z) && !this.D.has(p.z)) return { w: 'zone' }; const c9 = p ? this.clash(p) : ''; if (c9) return { w: c9 === 'gfull' ? c9 : 'over' };
    this.H.pop(); this.save(h.i, p, 'undo'); return { ok: 1, n: (p || cur).n, gone: p ? 0 : 1 };
  }
  op(c, m) {
    const u = c.auth && c.auth.uid; if (!u) return { w: 'auth' }; const me = !!this.o.owner && u === this.o.owner; if (m.a === 'list') { if (!this.take('rd', u)) return { w: 'slow' }; c.mk = 1; return this.list(me, m.v); }
    if (!me) { this.cnt.deny++; return { w: 'no' }; } if (!this.take('wr', u)) return { w: 'slow' };
    const r = KT.sold(this, m) ? { w: 'sold' } : m.a === 'put' ? this.put(m) : m.a === 'on' ? this.on(m) : m.a === 'del' ? this.del(m) : m.a === 'undo' ? this.undo() : { w: 'bad' }; if (r.w) this.cnt.no++; else r.h = this.H.length; return r;
  }
  // ผู้ช่วยส่งของแทนเจ้าของ: ได้ฉบับร่างเท่านั้น  near = วางเทียบกับของที่สร้างไว้ชิ้นนั้น (ชื่อหรือรหัส) ห่างไป dx dy ก้าว  id = แก้ฉบับร่างที่ยังไม่เคยเผยแพร่  คืนผลทีละชิ้นตามลำดับ
  help(L) {
    if (!Array.isArray(L) || !L.length || L.length > MAX.help) return [{ w: 'bad' }];
    const out = L.map(q => { let r; try { r = this.help1(q); } catch (e) { this.oops(e); r = { w: 'err' }; } if (r.w) this.cnt.no++; else if (r.see) this.cnt.see++; else if (r.mv) this.cnt.move++; else this.cnt.help++; return r.w ? { w: r.w } : r.see ? { ok: 1, see: r.see } : r.mv ? { ok: 1, id: r.d.id, mv: [r.d.z, r.d.x, r.d.y] } : { ok: 1, id: r.d.id }; }); const s = JSON.stringify({ x: 'mk', v: this.v }); for (const c of this.srv.S.conns) if (c.mk && !c.cut && c.auth && this.o.owner && c.auth.uid === this.o.owner) c.push(s, true); return out; // เครื่องของเจ้าของขอรายการใหม่เอง คนอื่นไม่ได้รับอะไร
  }
  help1(q) {
    if (!q || typeof q !== 'object') return { w: 'bad' };
    // รอบ 371 (ผู้บงการสั่ง 1 ม.ค. 2570 03:50 "ทำเลยแล้วฉันอยากให้คุณย้ายให้ถูกต้องให้ได้ด้วย"): see = อ่านรายการอย่างเดียว ได้แค่รหัส ชนิด ชื่อ ที่วาง และเผยแพร่หรือยัง ไม่มีเนื้อหา  move = ย้ายที่ของชิ้นที่มีอยู่ เปลี่ยนได้แค่ z x y ผ่านตัวตรวจเดียวกับที่ผู้บงการย้ายเอง ย้อนกลับได้จากเมนู
    if (q.see === 1) return { see: [...this.D.values()].filter(d => d.k !== 'i' && (q.z === undefined || d.z === q.z)).slice(0, MAX.all).map(d => [d.id, d.k, d.n, d.z || '', d.x | 0, d.y | 0, d.on ? 1 : 0]) };
    if (q.move === 1) { const o = this.D.get(q.id); if (!o) return { w: 'gone' }; if (!MOVE.includes(o.k)) return { w: 'kind' }; let z = o.z, x = q.x, y = q.y; if (q.near !== undefined) { const n = this.D.get(q.near) || [...this.D.values()].find(v => v.n === q.near && v.k !== 'i'); if (!n || n.k === 'i' || !int(q.dx || 0, -500, 500) || !int(q.dy || 0, -500, 500)) return { w: 'near9' }; z = n.z; x = n.x + (q.dx || 0); y = n.y + (q.dy || 0); } else if (q.z !== undefined) z = q.z;
      if (!int(x, 0, 1e7) || !int(y, 0, 1e7) || typeof z !== 'string') return { w: 'at' }; const Q = this.zone(z), Q0 = this.zone(o.z); if (!Q || this.zat(x, y) !== z) return { w: 'out' }; if (!Q0 || Q[4] !== Q0[4]) return { w: 'world' }; if (z === o.z && x === o.x && y === o.y) return { mv: 1, d: o };
      const r = this.put({ id: o.id, d: Object.assign({}, o, { z, x, y }) }, o.by ? 1 : 0); return r.w ? r : { mv: 1, d: r.d }; }
    const d = Object.assign({}, q), old = d.id === undefined ? null : this.D.get(d.id); if (d.id !== undefined && !old) return { w: 'gone' }; if (old && (old.on || old.pb)) return { w: 'pub' };
    if (d.near !== undefined) { const n = this.D.get(d.near) || [...this.D.values()].find(x => x.n === d.near && x.k !== 'i'); if (!n || n.k === 'i' || !int(d.dx || 0, -500, 500) || !int(d.dy || 0, -500, 500)) return { w: 'near9' }; d.z = n.z; d.x = n.x + (d.dx || 0); d.y = n.y + (d.dy || 0); }
    const e = old ? Object.assign({}, old, d) : d, k = old ? old.k : d.k; if (k !== 'i') { const A = [e].concat(k === 'g' ? [e.b || {}] : []), Q = A.map(a => this.zone(a.z)); if (Q.some((z, i) => !z || this.zat(A[i].x, A[i].y) !== A[i].z)) return { w: 'out' }; if ((k === 'g' && Q[0][4] !== Q[1][4]) || ('zhqe'.includes(k) && Q[0][4] !== 'x') || ((k === 'b' || k === 'k') && Q[0][4] !== 'm') || (k === 's' && (Q[0][4] === 'r' || (Q[0][4] === 'm') !== (e.w === 1)))) return { w: 'world' }; }
    return this.put({ id: d.id, d: e }, 1);
  }
  // ช่องรับไฟล์ของผู้ช่วย แบบเดียวกับช่องประกาศ (inbox.js): อ่านแล้วลบก่อนทำ ไฟล์เก่าเกิน 2 นาทีทิ้ง ผลอยู่ที่ maker.out ไม่มีเนื้อหาของชิ้นใด
  mail(dir, every) {
    const F = path.join(dir, 'maker.json'), OUT = path.join(dir, 'maker.out'); fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); const seen = new Set();
    const tick = () => { let raw; try { raw = fs.readFileSync(F, 'utf8'); } catch (e) { return; } try { fs.unlinkSync(F); } catch (e) { return; } let j = null; try { j = JSON.parse(raw); } catch (e) { } const id = j && typeof j.id === 'string' ? j.id.slice(0, 40) : '', bad = !/^[A-Za-z0-9_-]{4,40}$/.test(id) ? 'badid' : seen.has(id) ? 'dup' : !(Math.abs(Date.now() - j.at) <= 120000) ? 'old' : ''; if (!bad) seen.add(id); const L = bad ? [{ w: bad }] : this.help(j.L); try { fs.writeFileSync(OUT + '.tmp', JSON.stringify({ id, L }), { mode: 0o600 }); fs.renameSync(OUT + '.tmp', OUT); } catch (e) { } this.o.log('ฉบับร่างจากผู้ช่วย', L.filter(r => r.ok).length + ' จาก ' + L.length); };
    this.arm = () => { clearInterval(this.iv); this.mt = Date.now(); this.iv = setInterval(() => { this.mt = Date.now(); try { tick(); } catch (e) { this.oops(e); } }, every || 1000); this.iv.unref(); }; this.arm();
  }
  status() { return Object.assign({ n: this.D.size, v: this.v, bad: this.bad, err: this.err }, this.cnt); }
  guards(G) {
    if (this.arm) G.reg({ id: 'mk_box', sys: 'เครื่องมือสร้างของ', n: 'ช่องรับฉบับร่างจากผู้ช่วยยังเดินอยู่', chk: () => (Date.now() - this.mt > 15000 ? 'ช่องรับฉบับร่างหยุดเดิน' : ''), fix: () => this.arm() });
    G.reg({ id: 'mk_tab', sys: 'เครื่องมือสร้างของ', n: 'ไอเทมที่สร้างเองมีราคาในตารางของสมุดเงินและสมุดของครบ', chk: () => { let n = 0; for (const T of this.tables()) for (const d of this.D.values()) if (d.k === 'i' && !(T.I[d.id] && T.I[d.id].p === d.p)) n++; return n ? 'ไอเทมที่สร้างเองหายจากตาราง ' + n : ''; }, fix: () => this.tab() });
    let e0 = this.err; G.reg({ id: 'mk_mem', sys: 'เครื่องมือสร้างของ', n: 'รายการในหน่วยความจำตรงกับที่เก็บ และไม่ผิดพลาดซ้ำ', chk: () => { const a = this.srv.store.get(['mk', 'd']) || {}, k = Object.keys(a).length; return k !== this.D.size + this.bad ? 'รายการไม่ตรงกับที่เก็บ ' + this.D.size + ' กับ ' + k : (+this.leaf('v') || 0) !== this.v ? 'เลขรุ่นไม่ตรงกับที่เก็บ' : this.err - e0 > 20 ? 'ผิดพลาดซ้ำ ' + this.lastE : ''; }, fix: () => { e0 = this.err; this.load(); this.push({ x: 'mk', v: -1 }); } });
  }
}
function start(srv, o) { const M = new Maker(srv, o); srv.S.maker = M; if (M.o.dir) try { M.mail(M.o.dir); } catch (e) { M.oops(e); } return M; }
module.exports = { Maker, start, KIND, MAX, X0, Y0, STEP, SIZE, TB, box };
