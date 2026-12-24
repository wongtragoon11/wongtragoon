'use strict';
/* ตัวช่วยคิดเพดานของทุกเหตุที่ได้เงิน ของ และแต้มฝึกฝน (รอบ 298) มีที่เดียว ใช้ร่วมกันใน money-rules.js item-rules.js realm-rules.js
   หลักที่ใช้: เพดานคือมากสุดที่คนเล่นไม่หยุดทั้งวันทำได้ตามเวลารอในเกมจริง (ตาราง LIM อ่านจากโค้ดเกมด้วย tools/money-tables.js) คนเล่นปกติจึงไม่มีวันชน คนที่เสกรายการซ้ำชนทันที
   อสูร: วัดจากเครื่องจริง 24 ธ.ค. 2569 จำนวนที่ล้มมากสุดต่อคนต่อครึ่งชั่วโมง 3,250 ตัว (รวมที่ศิษย์และสัตว์อสูรล้มให้) อสูรเกิดใหม่เร็วสุดทุกหนึ่งนาที */
const fs = require('fs'), crypto = require('crypto'), DAY = 86400;
// จำนวนครั้งต่อวันเมื่อทำไม่หยุด ครั้งละไม่ต่ำกว่า s วินาที เผื่อ 5 เปอร์เซ็นต์
const perDay = s => Math.ceil(DAY * 1.05 / s) + 2;
// เพดานที่ตั้งเอง ไม่ได้มาจากเวลารอในเกม: ตัวเลขในคลังคือค่าต่ำสุดที่คนเล่นจริงไม่มีวันถึง (ชุดทดสอบใช้ค่านี้ คือเข้มที่สุด) เครื่องจริงคูณด้วยเลขของเครื่องเอง สุ่มครั้งแรกที่เปิดแล้วเก็บไว้ข้างฐานข้อมูล
// ตัวเลขที่ใช้จับจริงจึงไม่มีในคลัง ในบันทึก และในหน้าสถานะ (กฎเหล็กข้อ 23)
const MIN = 1.05, MAX = 1.7, V = { f: 1 }, hid = n => () => Math.ceil(n * V.f);
function mine(file, log) {
  const ok = x => typeof x === 'number' && x >= MIN && x <= MAX; let f = 0; try { f = JSON.parse(fs.readFileSync(file, 'utf8')).f; } catch (e) { }
  if (!ok(f)) { f = MIN + (MAX - MIN) * crypto.randomInt(0, 1e6) / 1e6; try { fs.writeFileSync(file + '.new', JSON.stringify({ f }), { mode: 0o600 }); fs.renameSync(file + '.new', file); } catch (e) { if (log) log('เก็บเลขเพดานของเครื่องไม่ได้ ใช้ค่าสุ่มเฉพาะรอบเปิดนี้', String((e && e.code) || e)); } }
  V.f = f; return f;
}
const ALL = 12000; // อสูรทั่วไปทุกชนิดรวมกันต่อคนต่อครึ่งชั่วโมง
const BOSS = 3;    // บอสชนิดเดียวกันต่อครึ่งชั่วโมง (เกิดใหม่ทุกครึ่งชั่วโมง ล้มคร่อมต้นและปลายช่วงได้สองครั้ง เผื่ออีกหนึ่ง)
const KING = 12;   // ราชันโลกใบเล็กต่อครึ่งชั่วโมง วันละตัวต่อโลก คนเดียวไปได้หลายโลก
const WORLDS = 40; // โลกใบเล็กที่คนหนึ่งคนไปปราบราชันได้ต่อวัน
// boss(ชนิด) บอกว่าเป็นบอสไหม  คืนฟังก์ชัน (ชนิดอสูร, รายการต่ออสูรหนึ่งตัว, เรื่องย่อย) => [รายการต่อตัว, ชื่อที่แยกนับ, เพดาน] สำหรับช่อง mob ของกติกา
const mobOf = boss => (k, n, sub) => { const w = /^pwboss_/.test(k || ''), b = !w && boss(k); return [n > 0 ? n : 1, (w || b ? k : '') + (sub ? '.' + sub : ''), b ? BOSS : hid(w ? KING : ALL)()]; };
// ระดับวัตถุดิบ (0 ถึง 4) ที่ชิ้นนี้ใช้หลอมและจารึกได้: ของทั่วไปมีระดับเดียวตามตาราง LV  ชุดของร้านหยกเปลี่ยนตามขั้นพลังผู้สวม (ตาราง PT) เผื่อเพิ่งทะลวงขั้นหลังหลอมไม่เกินสามขั้น ไม่รู้ขั้น = ทุกระดับที่เป็นไปได้ (B298-03)
const tiers = (T, id, st) => { const s = T.PT && Object.prototype.hasOwnProperty.call(T.PT, id) ? T.PT[id] : ''; if (!s) return [Math.max(0, Math.min(4, Math.floor((T.LV[id] || 0) / 10)))]; const b = Number.isFinite(st) ? Math.max(0, Math.min(s.length - 1, st)) : s.length - 1; return [...new Set(s.slice(Number.isFinite(st) ? Math.max(0, b - 3) : 0, b + 1))].map(Number); };
module.exports = { tiers, perDay, mobOf, hid, mine, V, MIN, MAX, ALL, BOSS, KING, WORLDS };
