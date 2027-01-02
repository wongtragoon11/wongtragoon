// รอบ 258: กันบั๊ก B258-03 ส่งงานขึ้นสาขา main ทับงานของแชตอื่นที่ขึ้นไปก่อน
// ผู้บงการสั่ง 20 ธ.ค. 2569 19:57 "เช็คก่อนลงเว็บด้วยว่าเป็นเวอร์ชั่นล่าสุดหรือไม่"
// ใช้: node tools/tests-r209/r258/t_base258.js  (ด่านสุดท้ายของ tools/gate.js)
// ดึงรุ่นล่าสุดของ main จาก GitHub แล้วตรวจว่าฐานของงานนี้มีรุ่นล่าสุดนั้นอยู่แล้ว ถ้า main เดินหน้าไประหว่างทำงาน ต้องย้ายงานไปต่อบนของล่าสุดแล้วรันด่านใหม่ทั้งหมด
'use strict';
const { execSync } = require('child_process');
const path = require('path');
const REPO = path.resolve(__dirname, '../../..');
const run = c => execSync(c, { cwd: REPO, stdio: 'pipe', timeout: 120000 }).toString().trim();
try { run('git fetch -q origin main') } catch (e) { console.log('ตก ดึงรุ่นล่าสุดของ main จาก GitHub ไม่ได้ ' + String(e.message || e).split('\n')[0].slice(0, 160)); process.exit(1) }
const ok = require('../../main-base').based(REPO); // รอบ 403: main ที่มีแต่ next/ ของบอทชิม ถือว่ายังไม่เดินหน้า
const head = run('git rev-parse --short HEAD'), main = run('git rev-parse --short origin/main');
if (ok) console.log('ผ่าน ฐานของงาน ' + head + ' มีรุ่นล่าสุดของ main ' + main + ' อยู่แล้ว');
else console.log('ตก main เดินหน้าไปที่ ' + main + ' แล้ว ฐานของงาน ' + head + ' ยังไม่มี ต้องย้ายงานไปต่อบนของล่าสุดแล้วรันด่านใหม่ทั้งหมด');
process.exit(ok ? 0 : 1);
