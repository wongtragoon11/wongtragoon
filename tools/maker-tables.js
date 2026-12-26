#!/usr/bin/env node
/* สร้างตารางของเครื่องมือสร้างของในเกม server/rules/maker-tables.json จากเกมจริง (รอบ 353) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node --no-warnings tools/maker-tables.js   เปิดเกมหนึ่งเครื่องแล้วอ่าน window.__MK350.tabs()   การเทียบว่าตรงกับเกมอยู่ในชุด tools/tests-r209/r350/t_maker350.js ข้อ ก0
   z[รหัสแผนที่] = [x1,y1,x2,y2,โลก x ผู้ฝึกตน r ดาวเหรินเจียน m ปัจจุบัน] เรียงตามลำดับของเกม แผนที่ซ้อนกันได้ ตัวแรกที่ครอบช่องนั้นคือเจ้าของช่อง (zoneAt)  fx fm พื้นที่เลือกได้ของแต่ละโลก  ax am เสียงบรรยากาศที่เลือกได้  tz แผนที่ต้นแบบ  ie ต้นแบบของไอเทม */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'server/rules/maker-tables.json');
const text = T => '{\n"z":{\n' + Object.keys(T.z).map(k => JSON.stringify(k) + ':' + JSON.stringify(T.z[k])).join(',\n') + '\n},\n' + ['fx', 'fm', 'vo', 'ax', 'am', 'tz', 'ie'].map(k => JSON.stringify(k) + ':' + JSON.stringify([...T[k]].sort())).join(',\n') + '\n}\n';
const okT = T => !!T && !T.__err && Object.keys(T.z).length > 200 && Object.values(T.z).every(r => r.length === 5 && r.slice(0, 4).every(v => Number.isInteger(v) && v >= 0)) && T.fx.length >= 20 && T.fm.length >= 10 && T.tz.length >= 80 && T.ax.length >= T.tz.length && T.am.length >= 3 && T.ie.length >= 5;
module.exports = { text, okT, OUT };
if (require.main === module) (async () => {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางสร้างของ', 'p353t@test.x', {})); let T = null;
  for (let i = 0; i < 60 && !okT(T); i++) { await LIB.sleep(1000); T = await A.ev('window.__MK350.tabs()').catch(e => ({ __err: String(e) })); }
  try { await H.browser.close(); } catch (e) { } if (!okT(T)) { console.error('ตก อ่านตารางจากเกมไม่ได้ ' + JSON.stringify(T).slice(0, 300)); process.exit(1); }
  fs.writeFileSync(OUT, text(T)); console.log('เขียนแล้ว แผนที่ ' + Object.keys(T.z).length + ' แห่ง พื้น ' + T.fx.length + ' กับ ' + T.fm.length + ' แบบ เสียง ' + T.ax.length + ' กับ ' + T.am.length + ' แห่ง ต้นแบบ ' + T.tz.length + ' แห่ง'); process.exit(0);
})().catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
