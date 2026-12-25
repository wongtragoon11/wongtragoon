'use strict';
// ขั้นของผู้ตัดสินใหม่ (รอบ 316 กฎสูงสุดข้อสอง ข้อ 3 ห้ามข้ามขั้น): โหมด 1 คิดคู่ไปเงียบๆ แล้วขึ้นโหมด 2 ตัดสินจริงเองเมื่อหลักฐานครบ
//   ครบคือ เดินมานาน day มิลลิวินาที และตรวจครบ need ครั้ง โดยไม่มีใครถูกนับว่าผิดเลยแม้คนเดียว   มีคนผิดเมื่อไรเริ่มนับใหม่ ไม่ขึ้นเอง
//   สั่งเองได้: want (มาจากตัวแปร TH_...) หรือช่องชื่อ key ในไฟล์ judge.json ของโฟลเดอร์ข้อมูล ค่า 0 ปิด 1 เงียบ 2 ตัดสินจริง เปลี่ยนแล้วมีผลใน 1 นาทีโดยไม่เริ่มบริการใหม่ ถอยกลับใส่ 1
//   ที่จำไว้ข้ามการเริ่มบริการใหม่: { t0 เปิดครั้งแรก, since เริ่มนับรอบนี้, c ตรวจไปแล้วกี่ครั้งในรอบนี้, on เวลาที่ขึ้นโหมด 2 }
const fs = require('fs');
class Stage {
  constructor(o) { this.o = Object.assign({ now: Date.now, log: () => { }, nm: '', key: '', file: '', want: null, day: 86400000, need: 2000, get: () => null, put: () => { } }, o); const m = this.o.get() || {}, n = x => (Number.isFinite(x) && x > 0 ? x : 0); this.t0 = n(m.t0); this.since = n(m.since) || this.o.now(); this.c = n(m.c); this.on = n(m.on); this.mode = 1; this.last = ''; this.pick(); }
  save() { const v = { t0: this.t0 || 1, since: this.since, c: this.c, on: this.on }, s = JSON.stringify(v); if (s !== this.last) { this.last = s; this.o.put(v); } }
  first() { this.t0 = this.since = this.o.now(); this.c = 0; this.save(); }
  hit() { this.c++; }
  bad() { if (!this.on) { this.since = this.o.now(); this.c = 0; } }
  pick() { let w = this.o.want; if (w === null && this.o.file) try { const j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); if ([0, 1, 2].includes(j[this.o.key])) w = j[this.o.key]; } catch (e) { } this.mode = w === null || w === undefined ? (this.on ? 2 : 1) : w; return this.mode; }
  tick() { const now = this.o.now(); if (!this.on && this.t0 && now - this.since >= this.o.day && this.c >= this.o.need) { this.on = now; this.o.log(this.o.nm + ' หลักฐานครบแล้ว ตัดสินจริงตั้งแต่ตอนนี้'); } this.pick(); this.save(); }
  hours() { return this.on ? -1 : Math.floor((this.o.now() - this.since) / 3600000); } // ชั่วโมงที่ไม่มีใครผิด หน้าสถานะ  -1 = ขึ้นโหมด 2 แล้ว
}
module.exports = { Stage };
