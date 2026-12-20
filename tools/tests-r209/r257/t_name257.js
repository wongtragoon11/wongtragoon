// รอบ 257: ด่านห้ามเอ่ยชื่อเกมอื่นในคลัง (ผู้บงการสั่ง 20 ธ.ค. 2569 17:11 ย้ำสองครั้ง ขยายจากกฎรอบ 224 ให้ครอบคลุมโค้ด รายงาน กฎ เครื่องมือ และชื่อไฟล์)
// ใช้: node tools/tests-r209/r257/t_name257.js   อ่านทุกไฟล์ที่อยู่ในคลัง (รวมไฟล์ใหม่ที่ยังไม่คอมมิต) ทั้งชื่อไฟล์และเนื้อไฟล์ เจอชื่อเกมที่เคยศึกษาหรือรับของมาแม้จุดเดียว ไม่ผ่าน
// ชื่อในด่านนี้ประกอบจากชิ้นส่วน ไม่เขียนชื่อตรงๆ (แบบเดียวกับ BADX รอบ 224) ชื่อที่ตรวจ: เกมต้นแบบรอบ 222 ถึง 224 เกมต้นแบบรอบ 235 (ชื่ออังกฤษ ชื่อไทย ทีม ชุมชน) เกมร้านกาแฟ (ที่อยู่เว็บ) และผู้รวบรวมเสียงชุดแรก
// ยกเว้นชั่วคราวเพียงโฟลเดอร์ research/ (เอกสารค้นคว้ารอบ 216 ถึง 221 อ้างชื่อเกมต่างประเทศพร้อมลิงก์แหล่งข้อมูล รอผู้บงการตัดสินว่าจะล้างหรือไม่ docs/rules/standing-orders-r257.md ข้อ 4)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const ROOT = path.resolve(__dirname, '../../..');
const W = '[\\s_.-]*';
const NAMES = [
  ['li' + 'fe', 'in', 'na' + 'ture'], ['da' + 'rk', 'hor' + 'izon'], ['bli' + 'nd', 'ody' + 'ssey'], ['au' + 'dio', 'wan' + 'der'],
  ['ขอบ' + 'ฟ้า' + 'รัต' + 'ติกาล'], ['14' + '14', 'pl' + 'us'], ['tab' + 'group'], ['games' + '4' + 'all'], ['wong' + 'sagron'], ['hoff' + 'spot']
].map(a => new RegExp(a.join(W), 'i'));
const SKIP = /\.(bin|mp3|ogg|wav|flac|png|jpe?g|gif|webp|zip|gz|7z|woff2?|ttf|otf|ico|pdf|pt|npy|onnx)$/i;
const PEND = /^research\//;
const files = cp.execSync('git ls-files -co --exclude-standard', { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').filter(Boolean);
const hits = [], pathHits = [], pend = [];
for (const f of files) {
  if (NAMES.some(rx => rx.test(f))) pathHits.push(f);
  if (SKIP.test(f)) continue;
  let s; try { s = fs.readFileSync(path.join(ROOT, f), 'utf8') } catch (e) { continue }
  for (const rx of NAMES) { const m = rx.exec(s); if (m) { const ln = s.slice(0, m.index).split('\n').length; (PEND.test(f) ? pend : hits).push(f + ':' + ln); break } }
}
const sample = NAMES.map(rx => rx.source.replace(/\[\\s_\.-\]\*/g, ' '));
T('ก1 ไม่มีชื่อเกมอื่นในเนื้อไฟล์ใดของคลัง (โค้ด ไฟล์เกม รายงาน กฎ เครื่องมือ ชุดทดสอบ) ' + files.length + ' ไฟล์', hits.length === 0, hits.slice(0, 20));
T('ก2 ไม่มีชื่อเกมอื่นในชื่อไฟล์และชื่อโฟลเดอร์', pathHits.length === 0, pathHits.slice(0, 20));
T('ก3 ตัวตรวจจับชื่อได้จริง ทั้งเว้นวรรค ขีดกลาง ขีดล่าง และตัวพิมพ์ใหญ่เล็ก', NAMES.every((rx, i) => rx.test(sample[i]) && rx.test(sample[i].toUpperCase().replace(/ /g, '-')) && rx.test(sample[i].replace(/ /g, '_'))) && NAMES.length === 10, sample.length);
T('ก4 รายงานรอบ 235 เปลี่ยนชื่อไฟล์แล้ว ไฟล์ใหม่ไม่มีชื่อเกม และสารบัญชี้ไฟล์ใหม่', files.includes('docs/reports/round235-study.md') && fs.readFileSync(path.join(ROOT, 'FILE_MAP.md'), 'utf8').includes('round235-study.md') && fs.readFileSync(path.join(ROOT, 'docs/README.md'), 'utf8').includes('round235-study.md'));
console.log('ชื่อในรายการที่พบใน research/ (ไม่นับเป็นตก โฟลเดอร์นี้รอผู้บงการตัดสิน): ' + pend.length + ' จุด');
process.exit(done('รอบ 257 ห้ามเอ่ยชื่อเกมอื่นในคลัง 4 ข้อ') ? 1 : 0);
