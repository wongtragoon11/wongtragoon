// รอบ 251 (ผู้บงการสั่ง 20 ธ.ค. 2569 00:32 "แก้อันไหนแล้วก็ต้องบันทึกไว้ แล้วห้ามเกิดขึ้นอีก ข้อห้ามของทุกอันที่แก้ไปแล้ว"): ด่านตรวจทะเบียนบั๊ก docs/rules/bug-registry.md (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: node tools/tests-r209/r251/t_reg251.js [ไฟล์ทะเบียน]
// ผ่านเมื่อ: ทุกแถวมีเลขรูปแบบ B รอบ-ลำดับ ไม่ซ้ำ มีครบ 6 ช่องและทุกช่องมีค่า เลขรอบตรงกับช่องรอบ
//   และแถวตั้งแต่รอบ 251 ต้องมีข้อห้ามที่ขึ้นต้นด้วย ห้าม กับตัวกันที่มีอยู่จริง: ไฟล์ชุดทดสอบที่มีอยู่และอยู่ในด่าน tools/gate.js หรือรหัสตัวตรวจ CHK หรือขั้นตรวจในสาขา bots
'use strict';
const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..', '..');
const REG = process.argv[2] || path.join(REPO, 'docs/rules/bug-registry.md');
const GATE = fs.readFileSync(path.join(REPO, 'tools/gate.js'), 'utf8');
const bad = [], seen = new Set(); let n = 0;
const rows = fs.readFileSync(REG, 'utf8').split('\n').filter(l => /^\|\s*B\d/.test(l));
for (const l of rows) {
  const c = l.split('|').slice(1, -1).map(x => x.trim()), id = c[0] || '';
  if (!/^B\d{3}-\d{2}$/.test(id)) { bad.push('เลขผิดรูป ' + id); continue }
  if (seen.has(id)) bad.push('เลขซ้ำ ' + id); seen.add(id); n++;
  if (c.length !== 6 || c.some(x => !x)) { bad.push(id + ' ต้องมี 6 ช่องและทุกช่องมีค่า (มี ' + c.length + ' ช่อง)'); continue }
  const r = +id.slice(1, 4); if (String(r) !== c[1]) bad.push(id + ' เลขรอบไม่ตรงกับช่องรอบ ' + c[1]);
  if (r < 251) continue; // แถวก่อนรอบ 251 คัดจากรายงานเก่า บางแถวยังไม่มีตัวกันในด่าน (บอกไว้ในช่องตัวกัน)
  if (!/^ห้าม/.test(c[4])) bad.push(id + ' ข้อห้ามต้องขึ้นต้นด้วยคำว่า ห้าม');
  const F = c[5].match(/(?:tools|server\/test)\/[A-Za-z0-9_./-]+\.js/g) || []; // รอบ 274: ชุดทดสอบเซิร์ฟเวอร์ (server/test) ที่อยู่ในด่านก็เป็นตัวกันจริง และถูกตรวจว่ามีไฟล์และอยู่ในด่านเหมือนกัน
  const miss = F.filter(f => !fs.existsSync(path.join(REPO, f)) || !GATE.includes(f));
  if (miss.length) bad.push(id + ' ตัวกันไม่มีไฟล์หรือไม่อยู่ในด่าน: ' + miss.join(' '));
  // กฎเหล็กข้อ 31 (ผู้บงการสั่ง 24 ธ.ค. 2569 18:06): ต้องเห็นต้นเหตุจริงก่อนแก้ และรุ่นก่อนแก้ต้องตกด้วยข้อความเดิม
  if (r >= 289 && !/วัดได้|เห็นเอง|พบจากการอ่านโค้ด/.test(c[3])) bad.push(id + ' ช่องต้นเหตุต้องบอกหลักฐาน: วัดได้ อะไรเท่าไร หรือ เห็นเอง ตอนไหน หรือ พบจากการอ่านโค้ด บรรทัดไหน (กฎเหล็กข้อ 31)');
  if (r >= 289 && !/รุ่นก่อนแก้ตก|ไม่มีผลกับเกม/.test(c[5])) bad.push(id + ' ช่องตัวกันต้องบอกว่า รุ่นก่อนแก้ตก ข้อไหน (กฎเหล็กข้อ 31)');
  if (!(F.length > miss.length) && !/\bCHK\b/.test(c[5]) && !/สาขา bots:/.test(c[5])) bad.push(id + ' ไม่มีตัวกันจริง (ชุดทดสอบในด่าน หรือ CHK หรือขั้นตรวจในสาขา bots)');
}
if (!n) bad.push('ไม่พบแถวในทะเบียน ' + REG);
if (bad.length) { console.log('ไม่ผ่าน ' + bad.length + ' ข้อ'); bad.forEach(b => console.log('  ไม่ผ่าน ' + b)); process.exit(1) }
console.log('ผ่านทะเบียนบั๊ก ' + n + ' แถว');
process.exit(0);
