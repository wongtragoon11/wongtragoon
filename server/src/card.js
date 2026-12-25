'use strict';
// ผู้ตรวจค่าพลังบนบัตรผู้เล่น pcard (รอบ 317 กฎสูงสุดข้อสอง ผู้บงการสั่ง 25 ธ.ค. 2569 12:06 เลือดและความเสียหายเซิร์ฟเวอร์ต้องตัดสินด้วย)
// เครื่องผู้เล่นเขียนบัตรของตัวเอง (โจมตี at ป้องกัน df เลือดสูงสุด mh เลือดตอนนี้ hp พลังรวม pw ขั้น st) ผู้คิดความเสียหายฝั่งคนโดน (hitin.js) ใช้บัตรนี้ บัตรจึงต้องไม่เกินที่ขั้นของเซฟทำได้จริง
// เพดานของทุกขั้นมาจากสูตรในเกมจริง (ช่อง card ของ server/rules/fight-tables.json) ตัวเดียวกับที่เครื่องผู้เล่นตรวจตัวเอง (รอบ 184) ตัวเลขพวกนี้อยู่ในตัวเกมที่ทุกคนเปิดอ่านได้อยู่แล้ว ไม่ใช่เกณฑ์ลับ
// เลือดบนบัตรเป็นหน่วยก่อนคูณตัวคูณเลือดของขั้น (hpU รอบ 317) เหมือนกันทุกรุ่นของเกม เพดานจึงเทียบตรงๆ
// โหมด 1 นับอย่างเดียว ไม่แตะค่าใด (ค่าเริ่มต้น)   โหมด 2 ค่าที่เกินเขียนเท่าเพดาน ขึ้นเองเมื่อหลักฐานครบ (รอบ 330 tally.js) ถอยด้วยช่อง card ในไฟล์ judge.json   โหมด 0 ปิด (TH_CARD)   พังเองเมื่อไร ปล่อยการเขียนผ่านตามเดิม   ผู้ดูแลไม่ถูกตรวจ
const fs = require('fs'), { okT, FILE } = require('./fight');
const fin = v => typeof v === 'number' && Number.isFinite(v), E = 1.000001, BIG = 3;
const ZERO = () => ({ n: 0, lv: 0, at: 0, df: 0, mh: 0, pw: 0, hp: 0, low: 0, cut: 0 });
class Card {
  // o: { store, mode?, tables?, owner?, log? }
  constructor(o) { this.o = Object.assign({ log: () => { } }, o); this.want = o.mode === undefined ? 1 : o.mode; this.mode = 0; this.err = 0; this.lastE = ''; this.cnt = ZERO(); this.hpx = new Set(); this.load(); }
  load() { let T = this.o.tables; if (!T) try { T = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { T = null; } this.K = okT(T) && Array.isArray(T.card) ? T.card : null; this.mode = this.K ? this.want : 0; if (!this.mode && this.want) this.o.log('ผู้ตรวจบัตรผู้เล่นปิดตัวเอง ตารางเพดานเสีย'); }
  oops(e) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); this.o.log('ผู้ตรวจบัตรผู้เล่นผิดพลาด', this.lastE); }
  tune(m) { this.want = m; if (this.mode) this.mode = m; } // รอบ 330: เลื่อนหรือถอยโหมดระหว่างทำงาน (tally.js) ปิดอยู่เพราะตารางเสียไม่เปิดให้
  // หนึ่งบัตร คืนค่าที่ต้องแก้ { ช่อง: ค่า } หรือ null = ถูกกติกาทุกช่อง
  judge(u, v) {
    const c = this.cnt, mx = this.K.length - 1, sv = this.o.store.leaf(['saves', u, 'st']), s0 = Number.isInteger(v.st) && v.st >= 0 ? v.st : 0; let st = Math.min(mx, s0), fx = null; const cut = (k, x) => { (fx || (fx = {}))[k] = x; }; let why = ''; const no = (k, x) => { c[k]++; why = x > BIG ? 'chx' : why || 'c' + k; };
    c.n++; if (Number.isInteger(sv) && sv >= 0 && s0 > sv + 1) { no('lv'); st = Math.min(mx, sv + 1); cut('st', st); } // เผื่อ 1 ขั้น เพิ่งทะลวงขั้นแล้วเซฟยังไม่ขึ้น
    const K = this.K[st];
    if (fin(v.at) && v.at > K[0] * E + 1) { no('at', v.at / K[0]); cut('at', K[0]); } if (fin(v.df) && v.df > K[1] * E + 1) { no('df', v.df / K[1]); cut('df', K[1]); } if (fin(v.pw) && v.pw > K[3] * E + 1) { no('pw', v.pw / K[3]); cut('pw', K[3]); }
    if (fin(v.mh) && v.mh > K[2] * E + 2) { no('mh', v.mh / K[2]); cut('mh', K[2]); } if (fin(v.mh) && v.mh < K[4] * .999 - 1) no('low'); // ต่ำกว่าเลือดพื้นฐานของขั้น เกมทุกรุ่นทำไม่ได้
    const m = fx && fx.mh !== undefined ? fx.mh : v.mh; if (fin(v.hp) && fin(m) && v.hp > m * E + 2) { if (this.hpx.has(u)) { no('hp'); cut('hp', m); } else this.hpx.add(u); } else this.hpx.delete(u); // เพิ่งถอดของที่เพิ่มเลือด เลือดเกินได้ไม่ถึงวินาที นับเมื่อเกินสองบัตรติดกัน
    if (this.hpx.size > 5000) this.hpx.clear(); if (this.tap) this.tap(why ? 1 : 0, u, why || 'card'); return fx; // รอบ 317 สมุดนับผลเทียบ (tally.js) รอบ 330 บอกเหตุทีละแบบ chx = เกินเพดานเกิน BIG เท่า เกมทุกรุ่นทำไม่ได้
  }
  pre(ops, auth) {
    if (!this.mode) return ops; try {
      for (const op of ops) { const p = op.p, v = op.v; if (p[0] !== 'pcard' || p.length !== 2 || v === null || typeof v !== 'object' || !auth || auth.uid !== p[1] || p[1] === this.o.owner) continue; const fx = this.judge(p[1], v); if (fx && this.mode === 2) { op.v = Object.assign({}, v, fx); this.cnt.cut++; } }
    } catch (e) { this.oops(e); } return ops;
  }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี
  status() { return Object.assign({ on: this.mode, err: this.err }, this.cnt); }
  guards(G) {
    let e0 = this.err; G.reg({ id: 'card_tab', sys: 'ผู้ตรวจบัตรผู้เล่น', n: 'ตารางเพดานจากเกมยังอยู่ครบ อยู่ในโหมดที่ตั้งไว้ และไม่ผิดพลาดซ้ำ', chk: () => (!this.K ? 'ตารางเพดานเสีย' : this.mode !== this.want ? 'โหมดไม่ตรงกับที่ตั้งไว้' : this.err - e0 > 20 ? 'ผิดพลาด ' + (this.err - e0) + ' ครั้ง ' + this.lastE : ''), fix: () => { e0 = this.err; this.hpx.clear(); this.load(); }, off: () => { this.mode = 0; }, on: () => { e0 = this.err; this.load(); } });
  }
}
function start(srv, o) { const E0 = srv.engine, C = new Card(Object.assign({ store: srv.store }, o || {})), p0 = E0.pre; E0.pre = (ops, auth) => C.pre(p0 ? p0(ops, auth) : ops, auth); srv.S.card = C; return C; }
module.exports = { Card, start };
