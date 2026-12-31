'use strict';
// เครื่องมือของรอบ 376 (ไม่อยู่ในด่าน): เปิดเกมจริงแล้วพิมพ์ค่าของนิพจน์ที่ส่งมา ใช้ดูตารางจริงก่อนเขียนบทพูด  node tools/tests-r209/r376/peek376.js index.html "นิพจน์" ...
process.env.IPO_PRIV = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { boot } = require('../r218/lib218');
(async () => {
  const { X } = await boot(process.argv[2], [['คนดูสามเจ็ดหก', 'r376p@test.x']]), A = X[0];
  for (const q of process.argv.slice(3)) { try { const v = await A.ev(q); console.log('>>', q.slice(0, 80)); console.log(typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { console.log('ERR', q.slice(0, 80), String(e).slice(0, 300)); } }
  process.exit(0);
})();
