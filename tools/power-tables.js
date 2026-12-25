#!/usr/bin/env node
/* สร้างตารางสูตรพลังต่อสู้ (รอบ 304) จากสูตรจริงของเกม เขียนลงสองที่ให้ตรงกัน: ตาราง PWT304 ใน src/game/combat-system.js (ส่วน 003020) กับ server/rules/power-tables.json ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node --no-warnings tools/power-tables.js           เปิดเกมหนึ่งเครื่อง อ่านค่าผู้เล่นอัปครบ (รอบ 168) และเต็มเพดาน (รอบ 184) ของทุกขั้น แล้วเขียนตาราง (ต้องรัน node build.js ต่อ)
        node --no-warnings tools/power-tables.js --check   เทียบอย่างเดียว ไม่ตรง = เปลี่ยนอาวุธ เกราะ วิชา หรือตารางขั้นแล้วลืมสร้างตารางใหม่ (อยู่ในด่าน)
        node tools/power-tables.js --same                  ไม่เปิดเกม ดูแค่ว่าตารางในเกมกับของเซิร์ฟเวอร์เป็นชุดเดียวกัน (อยู่ในตัวเช็คเร็ว)
   แถวของแต่ละขั้น [ตัวหารเลือด ป้องกันอัปครบ ป้องกันเต็มเพดาน โจมตีเต็มเพดาน ตัวคูณวิชาแรงสุด] ทุกช่องไม่ลดเมื่อขั้นสูงขึ้น
   ตัวหารเลือด = 33.3 x โจมตีอัปครบ x 0.6 / เลือดอัปครบ (คนอัปครบพลังเท่ากันตีธรรมดาราว 33 ครั้ง)
   รอบ 320: เขียนตาราง DFT320 ใน combat-system.js ด้วย = โจมตีอัปครบ หาร ป้องกันอัปครบ ของทุกขั้น (ไม่ลดเมื่อขั้นสูงขึ้น) เป็นตัวคูณของเลขป้องกันที่ผู้เล่นได้ยินเท่านั้น ไม่ใช้ตัดสินแพ้ชนะ จึงไม่อยู่ในตารางของเซิร์ฟเวอร์ (หลักฐานของผู้ตัดสินไม่ต้องเริ่มนับใหม่) */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), SRC = path.join(R, 'src/game/combat-system.js'), OUT = path.join(R, 'server/rules/power-tables.json');
const RX = /\/\*PW304-TABLE-BEGIN\*\/const PWT304=\[([\s\S]*?)\];\/\*PW304-TABLE-END\*\//;
const RXD = /\/\*DF320-TABLE-BEGIN\*\/const DFT320=\[([\s\S]*?)\];\/\*DF320-TABLE-END\*\//;
const rowsTxt = T => T.map(r => JSON.stringify(r)).join(',\n'), dTxt = D => D.map((v, i) => v + (i === D.length - 1 ? '' : i % 10 === 9 ? ',\n' : ',')).join('');
const inGameD = () => { const m = RXD.exec(fs.readFileSync(SRC, 'utf8')); if (!m) throw new Error('ไม่พบตาราง DFT320 ใน combat-system.js'); return JSON.parse('[' + m[1] + ']'); };
const okD = D => Array.isArray(D) && D.length === inGame().length && D.every((v, i) => typeof v === 'number' && Number.isFinite(v) && v >= 1 && v < 1e9 && (!i || v >= D[i - 1]));
const inGame = () => { const s = fs.readFileSync(SRC, 'utf8'), m = RX.exec(s); if (!m) throw new Error('ไม่พบตาราง PWT304 ใน combat-system.js'); return JSON.parse('[' + m[1] + ']'); };
const inSrv = () => JSON.parse(fs.readFileSync(OUT, 'utf8')).T;
const okT = T => Array.isArray(T) && T.length > 1 && T.every((r, i) => Array.isArray(r) && r.length === 5 && r.every(v => typeof v === 'number' && Number.isFinite(v) && v > 0) && r[1] > 5 && r[2] > r[1] && r[4] >= 2 && (!i || r.every((v, j) => v >= T[i - 1][j])));
async function build() {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางพลัง', 'p304t@test.x', {})); let raw = null;
  for (let i = 0; i < 60 && !raw; i++) { await LIB.sleep(500); try { raw = await A.ev("(()=>{const X=window.__PV184,C=window.__BC125;if(!X||typeof X.calc!=='function'||!C||typeof C.ref!=='function'||!window.__SWUP||!window.__PRM126)return null;return R.map((_,s)=>{const f=C.ref(s),m=X.calc(s);return[f.atk,f.def,f.hp,m.atk,m.def,m.sk]})})()"); } catch (e) { raw = null; } }
  try { await H.browser.close(); } catch (e) { } if (!raw) throw new Error('อ่านค่าจากเกมไม่ได้');
  let k = 0, df = 6, dm = 12, am = 1, bm = 2, du = 1; const D = [], T = raw.map(r => { k = Math.max(k, 33.3 * r[0] * .6 / r[2]); df = Math.max(df, r[1]); dm = Math.max(dm, r[4], df * 2); am = Math.max(am, r[3]); bm = Math.max(bm, r[5]); D.push(du = Math.max(du, +(r[0] / Math.ceil(df)).toPrecision(4))); return [+k.toPrecision(5), Math.ceil(df), Math.ceil(dm), Math.ceil(am), +bm.toPrecision(5)]; });
  if (!okT(T) || D.length !== T.length || !D.every(v => Number.isFinite(v) && v >= 1)) throw new Error('ตารางที่อ่านได้ผิดรูป'); return { T, D };
}
const same = () => { const a = rowsTxt(inGame()), b = rowsTxt(inSrv()); return a === b; };
if (process.argv.includes('--same')) { try { if (!okT(inGame())) throw new Error('ตารางในเกมผิดรูป'); if (!okD(inGameD())) throw new Error('ตารางตัวคูณเลขป้องกัน DFT320 ผิดรูป'); if (!same()) throw new Error('ตารางในเกมกับของเซิร์ฟเวอร์ไม่ตรงกัน สร้างใหม่ด้วย node --no-warnings tools/power-tables.js'); console.log('ผ่าน ตารางสูตรพลังต่อสู้ในเกมกับของเซิร์ฟเวอร์เป็นชุดเดียวกัน ' + inGame().length + ' ขั้น'); process.exit(0); } catch (e) { console.log('ตก ' + e.message); process.exit(1); } }
else build().then(({ T, D }) => {
  const t = rowsTxt(T), d = dTxt(D);
  if (!process.argv.includes('--check')) { const s = fs.readFileSync(SRC, 'utf8'); if (!RX.test(s) || !RXD.test(s)) throw new Error('ไม่พบตาราง PWT304 หรือ DFT320'); fs.writeFileSync(SRC, s.replace(RX, () => '/*PW304-TABLE-BEGIN*/const PWT304=[\n' + t + '];/*PW304-TABLE-END*/').replace(RXD, () => '/*DF320-TABLE-BEGIN*/const DFT320=[' + d + '];/*DF320-TABLE-END*/')); fs.writeFileSync(OUT, '{\n"T":[\n' + t + '\n]\n}\n'); console.log('เขียนแล้ว ' + T.length + ' ขั้น รัน node build.js ต่อ'); process.exit(0); }
  if (t === rowsTxt(inGame()) && d === dTxt(inGameD()) && same()) { console.log('ผ่าน ตารางสูตรพลังต่อสู้ตรงกับเกมจริง ' + T.length + ' ขั้น'); process.exit(0); }
  console.log('ตก ตารางสูตรพลังต่อสู้ไม่ตรงกับเกมจริง สร้างใหม่ด้วย node --no-warnings tools/power-tables.js แล้ว node build.js'); process.exit(1);
}).catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
