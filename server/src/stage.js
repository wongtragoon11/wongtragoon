'use strict';
// ขั้นของผู้ตัดสินใหม่ (รอบ 316 กฎสูงสุดข้อสอง ข้อ 3 ห้ามข้ามขั้น): โหมด 1 คิดคู่ไปเงียบๆ แล้วขึ้นโหมด 2 ตัดสินจริงเองเมื่อหลักฐานครบ
//   ครบคือ เดินมานาน day มิลลิวินาที และตรวจครบ need ครั้ง โดยไม่มีคนเล่นปกติถูกนับว่าผิดเลยแม้คนเดียว
//   ผิดแน่ (sure คนเล่นปกติทำแบบนั้นไม่ได้) ไม่เกิน tol บัญชีในรอบเดียวกัน ถือว่าเป็นคนทำผิดจริง ไม่เริ่มนับใหม่ ไม่อย่างนั้นคนโกงคนเดียวทำผิดวันละครั้งก็ถ่วงให้ผู้ตัดสินค้างขั้นเงียบได้ตลอดไป (B316-07)
//   ผิดแบบไม่แน่ หรือผิดแน่เกิน tol บัญชี แปลว่าตัวตัดสินเองอาจพลาดกับคนเล่นปกติ เริ่มนับใหม่ ไม่ขึ้นเอง
//   ขึ้นโหมด 2 แล้ว ในบัญชีล่าสุด last บัญชีถูกนับว่าผิดถึง most บัญชี แปลว่ากติกาไม่ตรงกับเกมแล้ว (เช่น เกมรุ่นใหม่เปลี่ยนรูปข้อมูล) ไม่ใช่คนโกงพร้อมกัน ถอยกลับไปคิดคู่เองทันที แล้วเก็บหลักฐานใหม่ คนที่สั่งโหมดเองไว้ ตัวนี้ไม่ถอยให้
//   สั่งเองได้: want (มาจากตัวแปร TH_...) หรือช่องชื่อ key ในไฟล์ judge.json ของโฟลเดอร์ข้อมูล ค่า 0 ปิด 1 เงียบ 2 ตัดสินจริง เปลี่ยนแล้วมีผลใน 1 นาทีโดยไม่เริ่มบริการใหม่ ถอยกลับใส่ 1
//   ที่จำไว้ข้ามการเริ่มบริการใหม่: { t0 เปิดครั้งแรก, since เริ่มนับรอบนี้, c ตรวจไปแล้วกี่ครั้งในรอบนี้, on เวลาที่ขึ้นโหมด 2, b บัญชีที่ผิดแน่ในรอบนี้, r ถอยเองมากี่ครั้ง }
const fs = require('fs');
class Stage {
  constructor(o) { this.o = Object.assign({ now: Date.now, log: () => { }, nm: '', key: '', file: '', want: null, day: 86400000, need: 2000, tol: 2, last: 12, most: 9, get: () => null, put: () => { } }, o); const m = this.o.get() || {}, n = x => (Number.isFinite(x) && x > 0 ? x : 0); this.B = new Set(typeof m.b === 'string' && m.b ? m.b.split(',').slice(0, 20) : []); this.t0 = n(m.t0); this.since = n(m.since) || this.o.now(); this.c = n(m.c); this.on = n(m.on); this.back = n(m.r); this.W = new Map(); this.mode = 1; this.last = ''; this.pick(); }
  save() { const v = { t0: this.t0 || 1, since: this.since, c: this.c, on: this.on, b: [...this.B].join(','), r: this.back }, s = JSON.stringify(v); if (s !== this.last) { this.last = s; this.o.put(v); } }
  first() { this.t0 = this.since = this.o.now(); this.c = 0; this.B.clear(); this.save(); }
  hit(u) { this.c++; this.mark(u, 0); }
  // บัญชีล่าสุดที่ถูกตรวจ และผลครั้งล่าสุดของแต่ละบัญชี
  mark(u, b) { if (!u) return; this.W.delete(u); this.W.set(u, b); if (this.W.size > this.o.last) this.W.delete(this.W.keys().next().value); if (b && this.on && this.o.want === null && [...this.W.values()].reduce((a, x) => a + x, 0) >= this.o.most) this.drop(); }
  drop() { this.on = 0; this.back++; this.since = this.o.now(); this.c = 0; this.B.clear(); this.W.clear(); this.o.log(this.o.nm + ' คนส่วนใหญ่ถูกนับว่าผิดพร้อมกัน กติกาไม่ตรงกับเกมแล้ว ถอยกลับไปคิดคู่'); this.pick(); this.save(); }
  bad(u, sure) { if (this.on) return this.mark(u, 1); this.mark(u, 1); if (sure && u) { this.B.add(String(u)); if (this.B.size <= this.o.tol) return; } this.since = this.o.now(); this.c = 0; this.B.clear(); }
  pick() { let w = this.o.want; if (w === null && this.o.file) try { const j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); if ([0, 1, 2].includes(j[this.o.key])) w = j[this.o.key]; } catch (e) { } this.mode = w === null || w === undefined ? (this.on ? 2 : 1) : w; return this.mode; }
  tick() { const now = this.o.now(); if (!this.on && this.t0 && now - this.since >= this.o.day && this.c >= this.o.need) { this.on = now; this.o.log(this.o.nm + ' หลักฐานครบแล้ว ตัดสินจริงตั้งแต่ตอนนี้'); } this.pick(); this.save(); }
  days() { return this.on || !this.t0 ? -1 : Math.floor((this.o.now() - this.t0) / 86400000); } // วันที่อยู่ขั้นเงียบมาแล้ว  -1 = ขึ้นโหมด 2 แล้ว
  hours() { return this.on ? -1 : Math.floor((this.o.now() - this.since) / 3600000); } // ชั่วโมงที่ไม่มีใครผิด หน้าสถานะ  -1 = ขึ้นโหมด 2 แล้ว
}
module.exports = { Stage };
