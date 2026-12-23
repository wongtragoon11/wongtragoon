// รอบ 267 ขั้นที่ 3 ส่วนที่ 2ง: ตัววัดข้อ จ5 ของ t_car249.js (เครื่องมือวัด ไม่อยู่ในด่าน ไม่ถูกโหลดโดยตัวเกม B267-21)
// ใช้: node tools/tests-r209/r249/m_car249.js index.html   ตั้ง M249=race เพื่อ โหมด race = อ่านค่าตั้งต้นช้า 1.5 วินาทีหลังสั่งให้ถึงที่หมาย (จำลองจังหวะที่เกมจ่ายเงินก่อนชุดทดสอบอ่านค่าตั้งต้น) โหมด base = ชุดทดสอบตามไฟล์ พิมพ์จำนวนเที่ยวและเงินก่อนสั่ง หลังสั่ง และเวลาที่เกมจ่าย
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const SRC = path.join(__dirname, 't_car249.js');
let s = fs.readFileSync(SRC, 'utf8');
const A1 = "ok = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 30000);";
if (s.indexOf(A1) < 0) { console.error('หาจุดเริ่มเที่ยวไม่เจอ'); process.exit(2) }
s = s.replace(A1, A1 + " const m0 = await cs(); await A.ev(`(window.M249=[],setInterval(()=>{try{const D=${PH}.DV,L=window.M249,k=D.n+'/'+D.got+'/'+(D.acc?D.acc.ph:'-');if(!L.length||L[L.length-1][1]!==k)L.push([Date.now(),k])}catch(e){}},20),window.M249T=Date.now(),1)`);");
const A2 = "const b3 = await cs(), c3 = b3.cash, n3 = b3.n;";
if (s.indexOf(A2) < 0) { console.error('หาจุดอ่านค่าตั้งต้นไม่เจอ'); process.exit(2) }
if (process.env.M249 === 'race') s = s.replace(A2, "await sleep(1500); " + A2);
const A3 = "T('จ5 ";
s = s.replace(A3, "console.log('ตัววัด จ5: ก่อนสั่งให้ถึงที่หมาย เที่ยว ' + m0.n + ' เงินรวม ' + m0.got + ' เงินสด ' + m0.cash + ' ค่าตั้งต้นที่ชุดทดสอบอ่านได้ เที่ยว ' + n3 + ' เงินสด ' + c3 + ' หลังรอ เที่ยว ' + c.n + ' เงินรวม ' + c.got + ' เงินสด ' + c.cash + ' ค่าโดยสาร ' + offU.fare + ' ลำดับ (มิลลิวินาทีหลังเริ่มจด เที่ยว/เงิน/สถานะ) ' + JSON.stringify(await A.ev('window.M249.map(x=>[x[0]-window.M249T,x[1]])')));\n  " + A3);
const mod = new Module(SRC, module); mod.filename = SRC; mod.paths = Module._nodeModulePaths(path.dirname(SRC)); mod._compile(s, SRC);
