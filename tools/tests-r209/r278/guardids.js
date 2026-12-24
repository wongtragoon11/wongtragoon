'use strict';
// รายชื่อตัวกันฝั่งเกมทุกตัว อ่านจากโค้ดเกมเอง (grd({id:'...') ใช้ใน t_led278.js กับ t_itm284.js แทนรายชื่อคำนำหน้าที่เคยเขียนตายตัว
// เพิ่มระบบใหม่จึงไม่ต้องแก้สองชุดนี้อีก (B293-07) ตัวกันใหม่ทุกตัวต้องมีข้อที่แกล้งทำพังจริงในด่าน tools/precheck.js ตรวจให้
const fs = require('fs'), path = require('path'), SRC = path.join(__dirname, '..', '..', '..', 'src');
function known() { const o = new Set(), walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.js$/.test(f.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/\bgrd\(\{id:'([a-z_0-9]+)'/g)) o.add(m[1]); } }; walk(SRC); if (o.size < 20) throw new Error('อ่านรายชื่อตัวกันจากโค้ดเกมไม่ได้'); return o; }
module.exports = { known };
