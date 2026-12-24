#!/usr/bin/env node
/* สร้างตารางของกติกาขั้นพลังและแต้มฝึกฝน server/rules/realm-tables.json จากเกมจริง (รอบ 286) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม วิธีเดียวกับ tools/money-tables.js ของรอบ 278 (ใช้ตัวอ่านค่าคงที่ lit ตัวเดียวกัน)
   ใช้: node --no-warnings tools/realm-tables.js           เปิดเกมหนึ่งเครื่อง อ่านตารางของจริง แล้วเขียนไฟล์
        node --no-warnings tools/realm-tables.js --check   เทียบอย่างเดียว ไม่ตรง = เปลี่ยนแต้มหรือเพิ่มอสูรแล้วลืมสร้างตารางใหม่ เซิร์ฟเวอร์จะคิดผิด (อยู่ในด่าน) */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'server/rules/realm-tables.json'), { lit, lims } = require('./money-tables');
const sort = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])), text = T => '{\n' + Object.keys(T).map(k => JSON.stringify(k) + ':' + JSON.stringify(T[k])).join(',\n') + '\n}\n', uniq = L => [...new Set(L)].sort((a, b) => a - b);
async function build() {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางแต้ม', 'p286t@test.x', {}));
  for (let i = 0; i < 40 && !(await A.ev("typeof RL==='object'&&RL.on&&!!(window.__NL77&&window.__NL77.P)")); i++) await LIB.sleep(500);
  const T = await A.ev(`(()=>{const f=(o,g)=>{const r={};Object.keys(o).forEach(k=>{const v=g(o[k],k);if(v!==undefined)r[k]=v});return r},n=v=>typeof v==='number'&&Number.isFinite(v)?v:undefined;
    return {N:R.map(r=>+r[3]||0),MEDH:MED_HOURS,CAP:PCAP,TR:f(TRIB,t=>n(t.b)),XP:f(MD,(a,k)=>/^pwboss_/.test(k)?undefined:/* ราชันโลกใบเล็กสร้างตามขั้นของผู้เล่นทดสอบ กติกาคิดจากบอสต้นแบบเอง */(n(+a.xp)||0)),WB:BOSSES.slice().sort(),ZB:Math.max(...Z.map(z=>+z.b||0)),SHG:window.__SHMEDB,
     EAT:f(I,a=>a.u==='xp'?n(+a.v):undefined),PMIN:Object.fromEntries(window.__NL77.P.map(p=>[p.id,+p.min||0])),PREP:TR_PREP,CLOUD:TR_CLOUD,GAP:TR_GAP}})()`);
  try { await H.browser.close(); } catch (e) { }
  const W = 'src/game/world-system.js', w = fs.readFileSync(path.join(R, W), 'utf8'), mx = o => Math.max(...o.med, ...o.gath), hm = lit(W, 'MEDB', {}, '{med:[0,.5'), sh = lit(W, 'MEDB', {}, '{med:[0,0'), pw = 13, r3 = v => Math.round(v * 1e4) / 1e4;
  if (mx(sh) !== mx(T.SHG)) throw new Error('โบนัสห้องบนเรือในเกมไม่ตรงกับในโค้ด'); delete T.SHG;
  // ตัวคูณสูงสุดของสมาธิแต่ละที่ (medReg183) รหัสต้องครบทุกที่ที่ลงทะเบียนในเกม
  T.MED = { z: r3(1 + T.ZB), hall: 1, ps: 1, eye: 1.2, shg: mx(sh), ship: mx(sh), hg: mx(hm) * .5, pw, soak: r3(pw * .25), hwg: mx(hm) * .5, home: mx(hm), vein: r3(2 * T.ZB) }; delete T.ZB;
  const reg = uniq([].concat(...fs.readdirSync(path.join(R, 'src/game')).filter(f => f.endsWith('.js')).map(f => [...fs.readFileSync(path.join(R, 'src/game', f), 'utf8').matchAll(/[^\w.]medReg183\('(\w+)'/g)].map(m => m[1])))), miss = reg.filter(k => !(k in T.MED)); if (miss.length) throw new Error('ที่นั่งสมาธิใหม่ยังไม่มีตัวคูณสูงสุดในตาราง ' + miss.join(' '));
  T.STN = Object.assign({ gold: 4 }, Object.fromEntries(lit('src/game/ui-manager.js', 'STN23').map(a => [a[2], a[4]]))); T.FISH = Object.fromEntries(lit(W, 'FISH').map(f => [f.id, f.sell])); T.SPAR = lit('src/game/sect-npc-system.js', 'SPAR_MAX');
  T.MS7 = Object.fromEntries(lit(W, 'MS7').map(a => [a.id, a.k])); T.ENC = uniq([...w.matchAll(/gXp\((\.\d+)\)/g)].map(m => Math.round(+m[1] * 1000))); T.ACH = uniq(lit(W, 'ACH').map(a => a.r && a.r.x).filter(Boolean).map(x => Math.round(x * 1000)));
  T.LIM = lims(); T.ACHR = Object.fromEntries(lit(W, 'ACH').filter(a => a.r && a.r.x).map(a => [a.id, Math.round(a.r.x * 1000)])); // รอบ 298 เพดานต่อวัน (ตัวอ่านเดียวกับกติกาเงิน) และรางวัลแต้มของความสำเร็จแต่ละเรื่อง
  T.QR = lit(W, 'QR').map(a => a[0]).concat([.5]); { const K = lit(W, 'K', {}, '{near:'); T.VT = Object.fromEntries(Object.keys(K).map(k => [k, K[k].xp])); }
  ['XP', 'EAT', 'PMIN'].forEach(k => { T[k] = sort(T[k]); }); return T;
}
if (require.main === module) build().then(T => {
  const t = text(T), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (!process.argv.includes('--check')) { fs.writeFileSync(OUT, t); console.log('เขียนแล้ว ' + t.length + ' ตัวอักษร ขั้นพลัง ' + T.N.length + ' ขั้น อสูร ' + Object.keys(T.XP).length + ' ชนิด'); process.exit(0); }
  if (t === old) { console.log('ผ่าน ตารางขั้นพลังและแต้มฝึกฝนตรงกับเกมจริง ' + Object.keys(T).length + ' ตาราง'); process.exit(0); }
  let o = {}; try { o = JSON.parse(old); } catch (e) { } Object.keys(T).forEach(k => { if (JSON.stringify(T[k]) !== JSON.stringify(o[k])) console.log('ตก ตาราง ' + k + ' ไม่ตรงกับเกมจริง'); }); console.log('ตก สร้างใหม่ด้วย node --no-warnings tools/realm-tables.js'); process.exit(1);
}).catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
