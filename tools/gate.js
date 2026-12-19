#!/usr/bin/env node
/* ด่านตรวจก่อนลงเว็บ (เริ่มรอบ 239 ผู้บงการสั่ง 18 ธ.ค. 2569 "ของใหม่เข้ามา ระบบเก่าห้ามพัง" และ "ล็อกไว้") ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node tools/gate.js            รันทุกด่านตามลำดับกับ index.html ของคลัง ราว 10 นาที
   ต้องขึ้นบรรทัดสุดท้ายว่า "ผ่านทุกด่าน" ก่อนส่งเข้าสาขา main ทุกครั้ง ถ้าด่านไหนไม่ผ่าน ห้ามลงเว็บ
   ทุกด่านที่เปิดเกม เปิดแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) เพราะบั๊ก B239-01 หลุดไปได้จากการทดสอบแบบเข้ากันได้อย่างเดียว
   เพิ่มระบบเก่าเข้าด่าน: เขียนชุดทดสอบที่ตั้ง process.env.IPO_PRIV='1' เอง แล้วเพิ่มบรรทัดในรายการ STEPS ข้างล่าง */
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const REPO = path.join(__dirname, '..'), LOG = path.join(os.tmpdir(), 'ipo-gate');
fs.mkdirSync(LOG, { recursive: true });
/* [ชื่อด่าน, คำสั่ง, เงื่อนไขผ่านจากข้อความที่พิมพ์, เวลาสูงสุดเป็นวินาที, ค่าตั้งเพิ่มของด่าน (ไม่ใส่ก็ได้)] */
const STEPS = [
  ['ตัวประกอบร่างตรวจไฟล์ (build.js --check)', ['build.js', '--check'], o => /ตรวจผ่านทั้งหมด/.test(o), 180],
  ['ไวยากรณ์ของไฟล์เกม (chk.js)', ['tools/tests-r209/chk.js', 'index.html'], () => true, 180],
  ['ตัวตรวจโค้ดทั้งเกม (lint236.js)', ['tools/tests-r209/r236/lint236.js'], o => /ผ่าน: ไม่พบชื่อที่มองไม่เห็น/.test(o), 240],
  ['ตัวส่องคอนโซลแบบผู้เล่นจริง (p197.js)', ['tools/tests-r209/p197.js', 'index.html', 'real', 'login'], o => /EXTERNAL/.test(o) && !/pageerror|console\.error|CRASH/.test(o), 300],
  ['ช่องส่วนตัวแบบผู้เล่นจริง 15 ข้อ (t_priv237.js)', ['tools/tests-r209/r237/t_priv237.js', 'index.html'], o => /ผ่าน 15 ข้อ ไม่ผ่าน 0 ข้อ/.test(o), 480],
  ['เรือเหาะทั้งเส้นทางแบบผู้เล่นจริง 23 ข้อ (t_ship239.js)', ['tools/tests-r209/r239/t_ship239.js', 'index.html'], o => /ผ่าน 23 ข้อ ไม่ผ่าน 0 ข้อ/.test(o), 480],
  ['รถไฟฟ้าแบบผู้เล่นจริง 26 ข้อ ปุ่ม Tab เมนูแผนที่ เสียงวิ่งผ่าน ในตู้และในอาคาร (t_rail240.js เพิ่มรอบ 240)', ['tools/tests-r209/r240/t_rail240.js', 'index.html'], o => /ผ่าน 26 ไม่ผ่าน 0/.test(o) && !/CRASH/.test(o), 900],
  ['รถไฟทางไกลแบบผู้เล่นจริง 26 ข้อ (รอบ 242 เพิ่มเดินในตู้ หวูดลากยาว เครื่องไต่ระดับ) สถานีรถไฟกลาง ตั๋ว นายตรวจ อยุธยา ทางข้ามราง ระฆังสถานี และเสียงล้อกระทบรางทีละตู้ (t_rail241.js เพิ่มรอบ 241)', ['tools/tests-r209/r241/t_rail241.js', 'index.html'], o => /ผ่าน 26 ไม่ผ่าน 0/.test(o) && !/CRASH/.test(o), 900],
  ['เสียงบรรยากาศประจำเขตของโลกปัจจุบันไม่ดังกลบเสียงอื่น วัดความดังจริงเทียบย่านรื่นรมย์ (t_amb242.js เพิ่มรอบ 242 บั๊ก B242-01)', ['tools/tests-r209/r242/t_amb242.js'], o => /ผล: ผ่าน \d+ ไม่ผ่าน 0/.test(o) && !/^ตก /m.test(o), 180],
  ['เกาะเมืองอยุธยาแบบผู้เล่นจริง 30 ข้อ เรือข้ามฟาก ตั๋วเข้าชม ปุ่ม Tab ในโบราณสถาน ไหว้พระ เวลาปิด วิหาร รถตุ๊กตุ๊ก สะพาน สมุดสะสมในโทรศัพท์ (t_isle242.js เพิ่มรอบ 242)', ['tools/tests-r209/r242/t_isle242.js', 'index.html'], o => /ผ่าน 30 ไม่ผ่าน 0/.test(o) && !/CRASH/.test(o), 900],
  ['แผงขายของกินในตลาดเจ้าพรหมแบบผู้เล่นจริง 17 ข้อ เวลาเปิดปิด ซื้อ ทอนเงิน เดินห่างแล้วเมนูปิด เงินไม่พอ ปุ่ม Tab ข่าว และประกาศฟ้ามืดไม่เอ่ยชื่อย่านรื่นรมย์ (t_cps243.js เพิ่มรอบ 243)', ['tools/tests-r209/r243/t_cps243.js', 'index.html'], o => /ผ่าน 17 ไม่ผ่าน 0/.test(o) && !/CRASH/.test(o), 900],
  ['สาขาร้านสะดวกซื้อและร้านกาแฟในทุกย่านแบบผู้เล่นจริง 24 ข้อ เดินเข้าออก ปุ่ม Tab ในร้าน ซื้อของ จ่ายเงิน สั่งกาแฟ ชน พื้น และร้านเดิมที่ย่านรื่นรมย์ (t_br244.js เพิ่มรอบ 244)', ['tools/tests-r209/r244/t_br244.js', 'index.html'], o => /ผ่าน 24 ไม่ผ่าน 0/.test(o) && !/CRASH/.test(o), 900],
  ['งานขับรถตามชนิดรถแบบผู้เล่นจริง 17 ข้อ เช่ารถ ขึ้นรถ เปิดรับงาน งานเด้ง กดรับ นำทางขับอัตโนมัติ รับส่งผู้โดยสาร ขนของ ส่งพัสดุ ไม่กดรับ 3 งาน ทิ้งผู้โดยสาร และสมรรถภาพไม่ลด (t_dv245.js เพิ่มรอบ 245)', ['tools/tests-r209/r245/t_dv245.js', 'index.html'], o => /ผ่าน 17 ไม่ผ่าน 0/.test(o) && !/CRASH/.test(o), 900],
  ['กวาดทุกปุ่มและทุกเมนูแบบผู้เล่นจริง (t_keysweep.js)', ['tools/tests-r209/t_keysweep.js', 'index.html'], o => { const m = /keys (\d+) menus (\d+)/.exec(o); return !!m && +m[1] >= 102 && +m[2] >= 33 && /BAD 0 \[\]/.test(o) && /CHK \[\]/.test(o) && /ERRORS 0 \[\]/.test(o); }, 480, { IPO_PRIV: '1' }],
];
let bad = 0;
STEPS.forEach((s, i) => {
  const t0 = Date.now();
  const r = cp.spawnSync(process.execPath, s[1], { cwd: REPO, encoding: 'utf8', timeout: s[3] * 1000, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, { IPO_DIR: REPO }, s[4] || {}) });
  const out = (r.stdout || '') + (r.stderr || ''), file = path.join(LOG, 'gate-' + (i + 1) + '.log');
  fs.writeFileSync(file, out);
  let ok = false; try { ok = r.status === 0 && !r.error && s[2](out) === true; } catch (e) { ok = false; }
  if (!ok) bad++;
  console.log((ok ? 'ผ่าน    ' : 'ไม่ผ่าน ') + 'ด่าน ' + (i + 1) + ' ' + s[0] + ' ใช้เวลา ' + Math.round((Date.now() - t0) / 1000) + ' วินาที' + (ok ? '' : ' (รหัสออก ' + r.status + (r.error ? ' ' + r.error.message : '') + ') ดูผลที่ ' + file));
  if (!ok) console.log(out.split('\n').filter(l => /ไม่ผ่าน|ตก |ผิด|error|Error|CRASH/.test(l)).slice(0, 12).map(l => '     ' + l.slice(0, 300)).join('\n'));
});
console.log(bad ? '\nไม่ผ่าน ' + bad + ' ด่าน ห้ามลงเว็บ' : '\nผ่านทุกด่าน (' + STEPS.length + ' ด่าน) ลงเว็บได้เมื่อผู้บงการสั่ง');
process.exit(bad ? 1 : 0);
