'use strict';
// โต๊ะกลางของระบบเมืองหลวง (รอบ 381): คำสั่งเดียวจากเกม {o:'mw', s:ชื่อระบบ, a:เรื่อง, ...} ส่งต่อให้ระบบเจ้าของเรื่อง ตอบ {ok:1,...} หรือ {w:เหตุ} เสมอ
// เพิ่มระบบใหม่ของเมือง: สร้างไฟล์ server/src/ชื่อ.js ที่มี start(srv,{log,city}) แล้วเรียก city.join('ชื่อ', ตัวระบบ) ไม่ต้องแก้ server.js อีก ตัวระบบต้องมี op(c,m,u) และมี guards(G) stop() status() warn() ได้ถ้าต้องการ
//   ปิดทีละระบบด้วย TH_ชื่อ=0 ไฟล์ที่ยังไม่มีข้ามเฉยๆ (แชตอื่นกำลังทำ)  ระบบไหนเปิดไม่ได้หรือพัง ระบบอื่นและเซิร์ฟเวอร์ทำงานต่อ
//   เรื่องที่เกิดเอง บอกผู้เล่นด้วย city.push(บัญชี, {s:ชื่อ, ...}) ถึงทุกสายของบัญชีนั้นที่เคยส่งคำสั่ง mw มาแล้วเท่านั้น (เกมรุ่นเก่าไม่รู้จัก จึงไม่ถูกส่ง)
//   เจ้าของเกมสั่งได้คนเดียว: city.isOwner(บัญชี)  กันกดรัวที่เดียว city.take
// ไฟล์นี้ไม่จำอะไรของผู้เล่นนอกจากตัวนับกันกดรัว หน้าสถานะมีแต่จำนวน
const fs = require('fs'), path = require('path');
const LIST = ['cap', 'queue', 'bank', 'estate', 'biz', 'tower', 'market'], NAME = /^[a-z]{1,12}$/, UID = /^[A-Za-z0-9_-]{6,40}$/, RATE = [6, 24]; // [คำสั่งต่อวินาที, สะสมได้]
class City {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ owner: '', log: () => { } }, o); this.X = {}; this.tk = new Map(); this.err = 0; this.lastE = ''; this.n = 0; this.slow = 0; this.off = {}; }
  now() { return this.srv.o.now(); }
  oops(s, e) { this.err++; this.lastE = s + ' ' + String(e && e.message || e).slice(0, 120); this.o.log('ระบบเมืองหลวงผิดพลาด', this.lastE); }
  join(s, x) { if (!NAME.test(s) || !x || typeof x.op !== 'function') throw new Error('ระบบเมืองผิดรูป ' + s); this.X[s] = x; this.srv.S[s] = x; return x; }
  isOwner(u) { return !!this.o.owner && u === this.o.owner; }
  take(u) { const t = Date.now(); let q = this.tk.get(u); if (!q) { if (this.tk.size > 20000) this.tk.clear(); this.tk.set(u, q = { n: RATE[1], t }); } q.n = Math.min(RATE[1], q.n + Math.max(0, t - q.t) * RATE[0] / 1000); q.t = t; if (q.n < 1) { this.slow++; return false; } q.n--; return true; }
  name(u) { for (const p of [['online', u, 'n'], ['pcard', u, 'n']]) { const v = this.srv.store.leaf(p); if (typeof v === 'string' && v.trim()) return v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'ผู้เล่น'; } return 'ผู้เล่น'; }
  conns(u) { const L = []; for (const c of this.srv.S.conns) if (c.mw && c.auth && c.auth.uid === u && !c.cut && !c.bot) L.push(c); return L; }
  push(u, m) { if (m.i !== undefined) throw new Error('ข้อความที่ส่งเองห้ามมีช่อง i'); const s = JSON.stringify(Object.assign({ x: 'mw' }, m)); let n = 0; for (const c of this.conns(u)) try { c.push(s, true); n++; } catch (e) { this.oops('push', e); } return n; }
  op(c, m) {
    const u = c.auth && c.auth.uid; if (!u || !UID.test(u)) return { w: 'auth' }; c.mw = 1; if (!this.take(u)) return { w: 'slow' }; const s = m.s, x = typeof s === 'string' && Object.prototype.hasOwnProperty.call(this.X, s) ? this.X[s] : null; if (!x || this.off[s]) return { w: 'none' };
    this.n++; try { const r = x.op(c, m, u); return r && typeof r === 'object' ? r : { w: 'bad' }; } catch (e) { this.oops(s, e); return { w: 'err' }; }
  }
  guards(G) { for (const s of Object.keys(this.X)) try { if (this.X[s].guards) this.X[s].guards(G); } catch (e) { this.oops('guards ' + s, e); } let e0 = this.err; G.reg({ id: 'city_op', sys: 'เมืองหลวง', n: 'โต๊ะกลางของเมืองหลวงไม่ผิดพลาดซ้ำและที่จำไว้ไม่โต', chk: () => (this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : this.tk.size > 20000 ? 'ที่จำไว้โตเกิน' : ''), fix: () => { e0 = this.err; if (this.tk.size > 20000) this.tk.clear(); } }); }
  stop() { for (const s of Object.keys(this.X)) try { if (this.X[s].stop) this.X[s].stop(); } catch (e) { this.oops('stop ' + s, e); } }
  status() { const o = { on: Object.keys(this.X).filter(s => !this.off[s]).join(' '), n: this.n, slow: this.slow, err: this.err }; for (const s of Object.keys(this.X)) try { if (this.X[s].status) o[s] = this.X[s].status(); } catch (e) { o[s] = { err: 1 }; } return o; }
  warn() { const W = []; for (const s of Object.keys(this.X)) try { if (this.X[s].warn) W.push(...this.X[s].warn()); } catch (e) { W.push('ระบบ ' + s + ' ของเมืองหลวงอ่านสถานะไม่ได้'); } return W; }
}
function start(srv, o) {
  const C = new City(srv, o), E = (o && o.env) || process.env; srv.S.city = C;
  for (const s of (o && o.only) || LIST) { if (E['TH_' + s.toUpperCase()] === '0' || !fs.existsSync(path.join(__dirname, s + '.js'))) continue; try { require('./' + s).start(srv, Object.assign({}, o, { city: C })); if (!C.X[s] && srv.S[s] && typeof srv.S[s].op === 'function') C.join(s, srv.S[s]); } catch (e) { C.oops('เปิดระบบ ' + s, e); } }
  return C;
}
module.exports = { City, start, LIST, UID };
