'use strict';
// แก้สวิตช์ตัดสินจริง (judge.json) จากแผงปุ่ม (รอบ 349) เรียกโดย panel-do.sh ด้วย root   ใช้: node panel-judge.js ไฟล์ judge.js set ชื่อ 1|auto   หรือ off  on  back ชั่วโมง
// แก้เฉพาะช่องที่สั่ง ช่องอื่นในไฟล์อยู่ครบ (รายการเหตุที่เปิดไว้ สวิตช์คลังเพลง)   ตั้งให้ตัดสินจริงข้ามขั้นไม่ได้ มีแค่พักกับกลับเป็นปกติ   ไฟล์ผิดรูปไม่แตะ
const fs = require('fs'), path = require('path'), [, , F, JS, act, a, b] = process.argv, no = m => { console.log('ไม่ผ่าน: ' + m); process.exit(1); };
const KEYS = ['fight', 'hitin', 'card', 'pfix', 'sfix', 'dice', 'anvil', 'mobpow', 'bosshp', 'bossend', 'bossget', 'bossj', 'walk', 'obey', 'names', 'gear'], id = 'p' + Date.now().toString(36);
let j = null, had = true; try { j = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) { if (e.code === 'ENOENT') { had = false; j = { id, on: 0 }; } else no('อ่านสวิตช์เดิมไม่ได้ ไม่แตะอะไร'); } if (!j || typeof j !== 'object' || Array.isArray(j)) no('สวิตช์เดิมผิดรูป ไม่แตะอะไร');
if (act === 'set') { if (!KEYS.includes(a)) no('ไม่รู้จักเรื่องนี้'); if (b === 'auto') delete j[a]; else if (b === '1') j[a] = 1; else no('ตั้งแบบนี้ไม่ได้'); }
else if (act === 'off') { if (!had || !j.on) { console.log('ปิดอยู่แล้ว จดอย่างเดียว'); process.exit(0); } if (!j.back) j.was = j.was || j.id; j.on = 0; j.id = id; delete j.back; }
else if (act === 'on') { if (!j.real || !Object.values(j.real).some(L => Array.isArray(L) && L.length)) no('ไม่มีรายการเดิมให้เปิดกลับ ต้องให้ผู้ช่วยตั้งให้'); if (j.on && !j.back) { console.log('เปิดอยู่แล้ว'); process.exit(0); } j.on = 1; delete j.back; j.id = j.was || id; delete j.was; }
else if (act === 'back') { const h = Number(a); if (!Number.isInteger(h) || h < 1 || h > 72) no('ชั่วโมงผิด'); if (!had) no('ยังไม่เคยเปิดให้แก้ ไม่มีอะไรให้ถอนคืน'); j.was = j.was || j.id; j.on = 1; j.back = h; j.id = id; }
else no('คำสั่งผิด');
if (act !== 'set') j.at = act === 'on' && j.at ? j.at : Date.now(); const e = require(path.resolve(JS)).check(j); if (e) no('สวิตช์ใหม่ใช้ไม่ได้ ' + e + ' ของเดิมไม่ถูกแตะ');
const st = had ? fs.statSync(F) : fs.statSync(path.dirname(F)); fs.writeFileSync(F + '.tmp', JSON.stringify(j), { mode: 0o640 }); try { fs.chownSync(F + '.tmp', had ? st.uid : 0, st.gid); } catch (x) { } fs.chmodSync(F + '.tmp', 0o640); fs.renameSync(F + '.tmp', F); console.log('ID ' + j.id);
