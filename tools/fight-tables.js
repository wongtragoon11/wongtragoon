#!/usr/bin/env node
/* สร้างตารางเพดานการต่อสู้ server/rules/fight-tables.json จากเกมจริง (รอบ 287) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node --no-warnings tools/fight-tables.js           เปิดเกมหนึ่งเครื่อง อ่านเพดานของทุกขั้นจากสูตรในเกม (รอบ 184 combat-system.js) แล้วเขียนไฟล์
        node --no-warnings tools/fight-tables.js --check   เทียบอย่างเดียว ไม่ตรง = เปลี่ยนอาวุธ วิชา หรือสูตรแล้วลืมสร้างตารางใหม่ เซิร์ฟเวอร์จะตัดการตีของคนที่แรงจริง (อยู่ในด่าน)
   card[ขั้น] = เพดานบนบัตรผู้เล่น [โจมตี ป้องกัน เลือดสูงสุดก่อนคูณ hpU พลังรวม เลือดพื้นฐานของขั้น] (รอบ 317 ใช้ใน server/src/card.js)
   cap[ขั้น] = [ผู้เล่นตีเอง ศิษย์ตี สัตว์อสูรตี] ต่อครั้ง   lim = [ครั้งต่อวินาที สะสม] ของ p ผู้เล่นตีผู้เล่น u หน่วยรบตีผู้เล่น v ตีหน่วยรบ   far = ระยะที่การตีมีผล */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'server/rules/fight-tables.json'), { okT } = require('../server/src/fight');
const OUT2 = path.join(R, 'server/rules/pvp-in-vectors.json');
// ค่าป้อนของชุดตัวอย่าง สุ่มแบบซ้ำได้: [ความเสียหายดิบ ขั้นคนตี พลังรวมคนตี ขั้นคนโดน ป้องกัน เลือดสูงสุด พลังรวมคนโดน โจมตีคนโดน เกราะปราณ]
function inputs(mx) {
  let s = 306306; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, lg = (a, b) => Math.round(Math.exp(Math.log(a) + r() * (Math.log(b) - Math.log(a)))), I = [];
  for (let i = 0; i < 240; i++) { const as = Math.floor(r() * (mx + 1)), g = i % 3 === 0 ? 0 : Math.round((r() - .5) * (i % 3 === 1 ? 8 : 50)), st = Math.max(0, Math.min(mx, as + g)), pw = i % 11 === 0 ? 0 : lg(10, 1e12);
    I.push([lg(1, 1e11), as, i % 13 === 0 ? 0 : (i % 2 ? lg(10, 1e12) : Math.max(1, Math.round(pw * (.2 + r() * 3)))), st, lg(1, 1e6), lg(100, 1e13), pw, i % 17 === 0 ? 0 : lg(1, 1e11), i % 4 === 0 ? .5 : 1]); }
  return I;
}
const text2 = V => '{\n"sh":' + JSON.stringify(V.sh) + ',\n"vec":[\n' + V.vec.map(r => JSON.stringify(r)).join(',\n') + '\n]\n}\n';
async function build() {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางต่อสู้', 'p287t@test.x', {})); let T = null;
  for (let i = 0; i < 60 && !T; i++) { await LIB.sleep(500); try { T = await A.ev("(()=>{const X=window.__PV184;if(!X||typeof X.calc!=='function'||!window.__SWUP||!window.__PRM126)return null;return{cap:R.map((_,s)=>{const c=X.calc(s);return[c.capD,c.capF,c.capP].map(Math.ceil)}),card:R.map((r,s)=>{const c=X.calc(s);return[c.atk,c.def,c.hp,c.pw,r[1]].map(Math.ceil)}),lim:{p:X.LIM.p,u:X.LIM.u,v:X.LIM.v}}})()"); } catch (e) { T = null; } }
  // รอบ 306: ค่าตัวอย่างของสูตรความเสียหายฝั่งคนโดน (pvpDmgIn ตัวจริงในเกม) และระยะเวลาสูงสุดของเกราะปราณต่อรหัสการกระทำ ให้เซิร์ฟเวอร์เทียบสูตรของตัวเอง (server/rules/pvp-in.js)
  let V = null; if (T) { const IN = inputs(T.cap.length - 1); try { V = await A.ev("(()=>{const P=window.__PVP161;if(!P||typeof P.pvpDmgIn!=='function')return null;const I=" + JSON.stringify(IN) + ",r0=Math.random,vec=[];try{for(const q of I){const f=u=>{Math.random=()=>u;return P.pvpDmgIn(q[0],{s:q[1]},{pw:q[2]},{step:q[3],def:q[4],mhp:q[5],pw:q[6],atk:q[7],bf:q[8]})};vec.push(q.concat([f(0),f(.5),f(1)]))}}finally{Math.random=r0}const sk=Object.keys(SK).filter(id=>SK[id]&&(SK[id].buff||SK[id].sp==='domain')).map(id=>+SK[id].dur||10);return{kb:Math.max(90,...sk),n:sk.length,vec}})()"); } catch (e) { V = null; } }
  try { await H.browser.close(); } catch (e) { } if (!T) throw new Error('อ่านเพดานจากเกมไม่ได้');
  if (!V || V.__err || !Array.isArray(V.vec) || V.vec.length !== 240 || !(V.n >= 5) || !V.vec.every(r => r.length === 12 && r.every(Number.isFinite) && r[9] >= 1 && r[9] <= r[10] && r[10] <= r[11])) throw new Error('อ่านสูตรฝั่งคนโดนจากเกมไม่ได้ ' + JSON.stringify(V && (V.__err || V.n)));
  const tw = [...fs.readFileSync(path.join(R, 'src/game/game-data.js'), 'utf8').matchAll(/ward\('tl_ward\d+','[^']*',(\d+)/g)].map(x => +x[1]); if (tw.length < 5) throw new Error('พบยันต์โล่ปราณ ' + tw.length + ' ชนิด ต้องไม่ต่ำกว่า 5');
  T.V = { sh: { kbuff: V.kb, talw: Math.max(...tw) }, vec: V.vec };
  const m = [...fs.readFileSync(path.join(R, 'src/game/security-guard.js'), 'utf8').matchAll(/PVP_ACC_R=(\d+)[;,]/g)]; if (m.length !== 1) throw new Error('พบระยะตี PVP_ACC_R ' + m.length + ' ที่ ต้องพบที่เดียว'); T.far = +m[0][1]; if (!okT(T)) throw new Error('ตารางที่อ่านได้ผิดรูป'); return T;
}
const text = T => '{\n"cap":[\n' + T.cap.map(r => JSON.stringify(r)).join(',\n') + '\n],\n"card":[\n' + T.card.map(r => JSON.stringify(r)).join(',\n') + '\n],\n"lim":' + JSON.stringify(T.lim) + ',\n"far":' + T.far + '\n}\n';
build().then(T => {
  const t = text(T), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '', t2 = text2(T.V), old2 = fs.existsSync(OUT2) ? fs.readFileSync(OUT2, 'utf8') : '';
  if (!process.argv.includes('--check')) { fs.writeFileSync(OUT, t); fs.writeFileSync(OUT2, t2); console.log('เขียนแล้ว ' + T.cap.length + ' ขั้น ' + t.length + ' ตัวอักษร และค่าตัวอย่างสูตรฝั่งคนโดน ' + T.V.vec.length + ' แถว'); process.exit(0); }
  if (t2 !== old2) { console.log('ตก ค่าตัวอย่างสูตรความเสียหายฝั่งคนโดนไม่ตรงกับเกมจริง (สูตร วิชาเกราะ หรือยันต์โล่เปลี่ยน) สร้างใหม่ด้วย node --no-warnings tools/fight-tables.js แล้วแก้ server/rules/pvp-in.js จน server/test/t_hitin306.js ผ่าน'); process.exit(1); }
  if (t === old) { console.log('ผ่าน ตารางเพดานการต่อสู้ตรงกับเกมจริง ' + T.cap.length + ' ขั้น'); process.exit(0); }
  console.log('ตก ตารางเพดานการต่อสู้ไม่ตรงกับเกมจริง สร้างใหม่ด้วย node --no-warnings tools/fight-tables.js'); process.exit(1);
}).catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
