// ตัวช่วยของชุดทดสอบรอบ 267 (ทดสอบเท่านั้น): ปิดและเปิดเซิร์ฟเวอร์ไทยของชุดทดสอบใหม่ที่พอร์ตเดิม เพื่อจำลองเซิร์ฟเวอร์ล่มและกลับมา
'use strict';
const path = require('path');
const REPO = path.join(__dirname, '..', '..', '..');
const { createServer } = require(path.join(REPO, 'server', 'src', 'server.js'));
async function down(H) { const p = H.th.port; await H.th.close(); H.th.down = true; H.th.port = p; return p; }
async function up(H) { const old = H.th, th = createServer({ port: old.port, testAuth: true, dataFile: old.o.dataFile || null }); th.port = await th.listen(); th.denials = []; th.engine.onDeny = (auth, what, at, why) => th.denials.push({ uid: auth && auth.uid, what, at, why }); H.th = th; return th; }
module.exports = { down, up };
