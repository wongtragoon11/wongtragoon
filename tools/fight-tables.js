#!/usr/bin/env node
/* สร้างตารางเพดานการต่อสู้ server/rules/fight-tables.json จากเกมจริง (รอบ 287) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node --no-warnings tools/fight-tables.js           เปิดเกมหนึ่งเครื่อง อ่านเพดานของทุกขั้นจากสูตรในเกม (รอบ 184 combat-system.js) แล้วเขียนไฟล์
        node --no-warnings tools/fight-tables.js --check   เทียบอย่างเดียว ไม่ตรง = เปลี่ยนอาวุธ วิชา หรือสูตรแล้วลืมสร้างตารางใหม่ เซิร์ฟเวอร์จะตัดการตีของคนที่แรงจริง (อยู่ในด่าน)
   cap[ขั้น] = [ผู้เล่นตีเอง ศิษย์ตี สัตว์อสูรตี] ต่อครั้ง   lim = [ครั้งต่อวินาที สะสม] ของ p ผู้เล่นตีผู้เล่น u หน่วยรบตีผู้เล่น v ตีหน่วยรบ   far = ระยะที่การตีมีผล */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'server/rules/fight-tables.json'), { okT } = require('../server/src/fight');
async function build() {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางต่อสู้', 'p287t@test.x', {})); let T = null;
  for (let i = 0; i < 60 && !T; i++) { await LIB.sleep(500); try { T = await A.ev("(()=>{const X=window.__PV184;if(!X||typeof X.calc!=='function'||!window.__SWUP||!window.__PRM126)return null;return{cap:R.map((_,s)=>{const c=X.calc(s);return[c.capD,c.capF,c.capP].map(Math.ceil)}),lim:{p:X.LIM.p,u:X.LIM.u,v:X.LIM.v}}})()"); } catch (e) { T = null; } }
  try { await H.browser.close(); } catch (e) { } if (!T) throw new Error('อ่านเพดานจากเกมไม่ได้');
  const m = [...fs.readFileSync(path.join(R, 'src/game/security-guard.js'), 'utf8').matchAll(/PVP_ACC_R=(\d+)[;,]/g)]; if (m.length !== 1) throw new Error('พบระยะตี PVP_ACC_R ' + m.length + ' ที่ ต้องพบที่เดียว'); T.far = +m[0][1]; if (!okT(T)) throw new Error('ตารางที่อ่านได้ผิดรูป'); return T;
}
const text = T => '{\n"cap":[\n' + T.cap.map(r => JSON.stringify(r)).join(',\n') + '\n],\n"lim":' + JSON.stringify(T.lim) + ',\n"far":' + T.far + '\n}\n';
build().then(T => {
  const t = text(T), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (!process.argv.includes('--check')) { fs.writeFileSync(OUT, t); console.log('เขียนแล้ว ' + T.cap.length + ' ขั้น ' + t.length + ' ตัวอักษร'); process.exit(0); }
  if (t === old) { console.log('ผ่าน ตารางเพดานการต่อสู้ตรงกับเกมจริง ' + T.cap.length + ' ขั้น'); process.exit(0); }
  console.log('ตก ตารางเพดานการต่อสู้ไม่ตรงกับเกมจริง สร้างใหม่ด้วย node --no-warnings tools/fight-tables.js'); process.exit(1);
}).catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
