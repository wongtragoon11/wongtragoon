'use strict';
// ตัวดูผู้เฝ้าเครื่อง (รอบ 309 ผู้บงการสั่ง 25 ธ.ค. 2569 06:25 เซิร์ฟเวอร์ล่มต้องไม่ตาย)
// ผู้เฝ้าเครื่อง (server/deploy/keeper.sh) เป็นโปรแกรมแยกที่ดูว่าเซิร์ฟเวอร์เกมกับทางเข้าเว็บยังตอบอยู่ไหม แล้วกู้เอง ตัวนี้ดูกลับอีกทาง: อ่านไฟล์ชีพจรของมันทุก 5 วินาที เอาขึ้นหน้าสถานะ เตือนเมื่อมันเงียบ และปลุกมัน
// ปลุกด้วยการวางไฟล์ wake-keeper ในโฟลเดอร์ inbox ระบบของเครื่อง (ipo-keeper-wake.path) เห็นแล้วเริ่มผู้เฝ้าเครื่องใหม่ เซิร์ฟเวอร์เกมจึงไม่ต้องมีสิทธิ์สูงกว่าเดิม
// หน้าสถานะเปิดได้ทุกคน: มีแต่ตัวเลขกับรหัสเหตุที่กำหนดไว้ ค่าที่อ่านจากไฟล์ผ่านตัวกรองทุกค่า
const fs = require('fs'), MIN = 60000, WIN = 65 * MIN;
// รหัสเหตุที่ผู้เฝ้าเครื่องจดหลังกู้สำเร็จ: crash โปรแกรมปิดตัว hang โปรแกรมค้าง door ทางเข้าเว็บดับ db ฐานข้อมูลเสีย code รุ่นใหม่พังถอยกลับ ground พื้นที่หรือสิทธิ์ไฟล์ boot เครื่องเปิดใหม่ off บริการถูกหยุดทิ้งไว้ net เครื่องหลุดจากอินเทอร์เน็ต
const WHAT = { crash: 'โปรแกรมปิดตัว', hang: 'โปรแกรมค้าง', door: 'ทางเข้าเว็บดับ', db: 'ฐานข้อมูลเสีย', code: 'รุ่นใหม่เปิดไม่ขึ้น ถอยกลับรุ่นเดิม', ground: 'ดิสก์เต็มหรือสิทธิ์ไฟล์ผิด', boot: 'เครื่องเปิดใหม่', off: 'บริการถูกหยุดทิ้งไว้', net: 'เครื่องหลุดจากอินเทอร์เน็ต' };
const num = (v, d) => (Number.isFinite(v) ? v : d);
class Kept {
  constructor(srv, o) { this.srv = srv; this.o = Object.assign({ every: 5000, late: 45000, file: '', wake: '', log: () => { }, now: Date.now }, o || {}); this.v = null; this.err = 0; this.at = this.o.now(); this.t0 = this.o.now(); this.wakes = 0; this.iv = null; }
  read() { this.at = this.o.now(); return fs.promises.readFile(this.o.file, 'utf8').then(t => { const j = JSON.parse(t); if (j && Number.isFinite(j.at)) this.v = j; }).catch(() => { this.err++; }); }
  age() { return this.v ? Math.max(0, this.o.now() - this.v.at) : this.o.now() - this.t0; }
  ev() { return (this.v && Array.isArray(this.v.ev) ? this.v.ev : []).filter(e => Array.isArray(e) && Object.prototype.hasOwnProperty.call(WHAT, e[1]) && Number.isFinite(e[0])).map(e => [e[0], e[1], Math.max(0, Math.round(num(e[2], 0)))]); }
  sick() { return this.age() > this.o.late ? 'ผู้เฝ้าเครื่องเงียบ ' + Math.round(this.age() / 1000) + ' วินาที' : ''; }
  wake() { this.wakes++; const f = this.o.wake; if (f) try { fs.writeFileSync(f, String(this.o.now())); } catch (e) { this.err++; } }
  warn() {
    const W = [], now = this.o.now(), v = this.v || {}; if (this.age() > 3 * MIN) W.push('ผู้เฝ้าเครื่องหยุดเดิน ' + Math.round(this.age() / MIN) + ' นาที'); if (!this.v) return W;
    const E = this.ev().filter(e => now - e[0] <= WIN), n = E.length, l = E[n - 1]; if (n) W.push('เซิร์ฟเวอร์ล่มแล้วกู้เองสำเร็จ ' + n + ' ครั้ง ล่าสุด ' + WHAT[l[1]] + (l[2] ? ' ใช้ ' + l[2] + ' วินาที' : ''));
    if (num(v.bad, 0) >= 3) W.push('ผู้เฝ้าเครื่องกู้ไม่สำเร็จ ' + v.bad + ' รอบ'); if (v.cw === 1) W.push('ใบรับรองของทางเข้าเว็บเหลือ ' + v.cert + ' วัน'); if (v.dns === 0) W.push('ชื่อเว็บของเซิร์ฟเวอร์หาที่อยู่ไม่เจอ'); if (v.net === 0) W.push('เครื่องเซิร์ฟเวอร์ไม่มีทางออกอินเทอร์เน็ต'); if (v.old === 1) W.push('กำลังใช้รุ่นก่อนหน้า เพราะรุ่นที่ติดตั้งล่าสุดเปิดไม่ขึ้น'); if (v.on === 0) W.push('บริการของเซิร์ฟเวอร์ไม่ได้ตั้งให้เปิดเองเมื่อเครื่องเปิดใหม่'); for (const k of ['adm', 'pat']) if (num(v[k], 0) >= 3) W.push('ผู้เฝ้าเครื่องตั้งค่าของเครื่องคืนไม่ครบ รหัส ' + k + ' ' + v[k]); return W;
  }
  status() { const v = this.v || {}; return { on: this.v && !this.sick() ? 1 : 0, age: Math.round(this.age() / 1000), up: num(v.up, -1), box: num(v.box, -1), door: num(v.door, -1), cert: num(v.cert, -1), dns: num(v.dns, -1), net: num(v.net, -1), good: num(v.good, -1), old: num(v.old, 0), bad: num(v.bad, 0), hold: num(v.hold, 0), adm: num(v.adm, -1), pat: num(v.pat, -1), n: this.ev().length, ev: this.ev().slice(-5), wakes: this.wakes }; }
  arm() { clearInterval(this.iv); this.read(); this.iv = setInterval(() => { try { this.read(); } catch (e) { this.err++; this.o.log('ตัวอ่านชีพจรผิดพลาด', String(e && e.message || e)); } }, this.o.every); this.iv.unref(); }
  guards(G) { G.reg({ id: 'keep_on', sys: 'ผู้เฝ้าเครื่อง', n: 'ผู้เฝ้าเครื่องยังเดินอยู่ เงียบเมื่อไรปลุกใหม่', chk: () => (this.o.now() - this.at > 4 * this.o.every + 5000 ? 'ตัวอ่านชีพจรหยุดเดิน' : this.sick()), fix: () => { if (this.o.now() - this.at > 4 * this.o.every + 5000) this.arm(); else this.wake(); } }); }
}
function start(srv, o) { const K = new Kept(srv, o); srv.S.kept = K; K.arm(); return K; }
module.exports = { Kept, start, WHAT };
