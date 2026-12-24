#!/usr/bin/env node
/* สร้างตารางราคาของกติกาเงิน server/rules/money-tables.json จากเกมจริง (รอบ 278) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node --no-warnings tools/money-tables.js           เปิดเกมหนึ่งเครื่อง อ่านตารางของจริง แล้วเขียนไฟล์
        node --no-warnings tools/money-tables.js --check   เทียบอย่างเดียว ไม่ตรง = เปลี่ยนราคาหรือเพิ่มของแล้วลืมสร้างตารางใหม่ เซิร์ฟเวอร์จะคิดเงินผิด (อยู่ในด่าน)
   ตารางที่อยู่ในบล็อกชั้นในของเกม (เรียกจากข้างนอกไม่ได้) อ่านจากโค้ดต้นฉบับตรงๆ ด้วยตัวอ่านโค้ด acorn */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'server/rules/money-tables.json');
const acorn = (() => { try { return require('./tests-r209/r236/node_modules/acorn'); } catch (e) { return require('/opt/npm-tools/node_modules/acorn'); } })();
const src = f => fs.readFileSync(path.join(R, f), 'utf8');
// อ่านค่าคงที่จากโค้ด: ชื่อ=ค่า ctx = ของที่ค่านั้นอ้างถึง head = ข้อความที่ค่าต้องขึ้นต้น (ชื่อเดียวกันมีหลายตัวในไฟล์ได้) พบไม่เท่ากับหนึ่งตัว = หยุด ไม่เดา
function lit(f, name, ctx, head) {
  const s = src(f), L = [...s.matchAll(new RegExp('(?:const |let |,)' + name + '=(?=[\\[{\\d])', 'g'))].filter(q => !head || s.startsWith(head, q.index + q[0].length)); if (L.length !== 1) throw new Error('พบ ' + name + ' ใน ' + f + ' ' + L.length + ' ตัว ต้องพบตัวเดียว'); const m = L[0];
  let e = acorn.parseExpressionAt(s, m.index + m[0].length, { ecmaVersion: 2024 }); if (e.type === 'SequenceExpression') e = e.expressions[0]; const k = Object.keys(ctx || {}); return Function(...k, 'return (' + s.slice(e.start, e.end) + ')')(...k.map(q => ctx[q]));
}
const sort = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
const text = T => '{\n' + Object.keys(T).map(k => JSON.stringify(k) + ':' + JSON.stringify(T[k])).join(',\n') + '\n}\n';
async function build() {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางราคา', 'p278t@test.x', {}));
  for (let i = 0; i < 40 && !(await A.ev("typeof ML==='object'&&ML.on&&!!(window.__MW&&window.__MW.sys.farm&&window.__MW.sys.radio)")); i++) await LIB.sleep(500);
  const T = await A.ev(`(()=>{const f=(o,g)=>{const r={};Object.keys(o).forEach(k=>{const v=g(o[k],k);if(v!==undefined)r[k]=v});return r},n=v=>typeof v==='number'&&Number.isFinite(v)?v:undefined,M=window.__MW.sys;
    return {I:f(I,a=>{const o={};['p','cp','sp','burn'].forEach(k=>{if(n(a[k])!==undefined)o[k]=a[k]});return Object.keys(o).length?o:{}}),LV:f(LV,n),SELLP:f(SELLP,n),COIN:f(COIN,(a,k)=>/^pwboss_/.test(k)?undefined:a),
     MD:f(MD,(a,k)=>{if(/^pwboss_/.test(k))return undefined;/* ราชันโลกใบเล็กสร้างตามขั้นของผู้เล่นทดสอบ กติกาคิดจากบอสต้นแบบเอง */const o={};if(a.lo!==undefined)o.lo=a.lo;if(a.sh)o.sh=a.sh;if(BOSSES.includes(k))o.wb=1;return o}),BD:f(BOSS_DROP,(L,k)=>{if(/^pwboss_/.test(k))return undefined;const o=(L||[]).filter(r=>r&&r.cur).map(r=>[r.cur,Array.isArray(r.q)?r.q[0]:(r.q||1),Array.isArray(r.q)?r.q[1]:(r.q||1)]);return o.length?o:undefined}),
     SKT:f(SKT,a=>n(a.pr)),MWP:Object.assign(f(M.shop.PROD,a=>n(a.p)),f(M.market.ITM,a=>n(a.p))),CAFE:f(M.cafe.MI,a=>n(a.p)),PLAN:Object.fromEntries(M.home.PLAN.map(a=>[a.id,a.p])),CAR:M.car.CT.map(a=>a.p),FUEL:f(M.car.FUEL,a=>a[1]),
     FARM:Object.fromEntries(M.farm.FZ.map(a=>[a.id,a.p]).concat([[M.farm.CAN.id,M.farm.CAN.p]])),SEEDS:M.farm.CR.map(a=>a.s),CROP:Object.fromEntries(M.farm.CR.map(a=>[a.o,a.p]))}})()`);
  try { await H.browser.close(); } catch (e) { }
  const W = 'src/game/world-system.js', E = 'src/game/audio-engine.js', sp = lit('src/modern/systems/farmSystem.js', 'SEEDP'); T.SEEDS.forEach(s => { T.FARM[s] = sp; }); delete T.SEEDS;
  T.PASS = lit('src/modern/systems/homeSystem.js', 'PASS'); T.MS7 = Object.fromEntries(lit(W, 'MS7').map(a => [a.id, a.k])); T.HOUSE = lit(W, 'HT', {}, '[null,').map(a => (a && a.p) || 0); { const C = 'src/game/sect-npc-system.js'; T.SECT = { seal: lit(C, 'SEAL').fee, mv: lit(C, 'MVFEE'), up: lit(C, 'PL', {}, '[null,').map(a => (a && a.fee) || 0) }; } { const K = lit(W, 'K', {}, '{near:'); T.VT = Object.fromEntries(Object.keys(K).map(k => [k, K[k].sh])); }
  T.TGM = Object.fromEntries(lit(W, 'TGG').map(a => [a[0], a[2]])); T.TGR = lit(W, 'TGR').map(a => a[3]);
  const GN = lit(E, 'GN', {}, '{leaf:'), RC = lit(E, 'REC', {}, '{lj:'); T.RJ = { GN: Object.fromEntries(Object.keys(GN).map(k => [k, GN[k][2]])), PACK: lit(E, 'PACK', {}, '{lj:'), REC: Object.fromEntries(Object.keys(RC).map(k => [k, [RC[k].p, RC[k].c]])), UPG: lit(E, 'UPG').map(a => a[0]), COLM: lit(E, 'COLM', { COLK: { length: 0 } }).map(a => a[1]) };
  ['I', 'LV', 'SELLP', 'COIN', 'MD', 'BD', 'SKT', 'MWP', 'CAFE', 'FARM', 'CROP'].forEach(k => { T[k] = sort(T[k]); }); return T;
}
if (require.main === module) build().then(T => {
  const t = text(T), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (!process.argv.includes('--check')) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, t); console.log('เขียนแล้ว ' + t.length + ' ตัวอักษร ของ ' + Object.keys(T.I).length + ' ชนิด อสูร ' + Object.keys(T.MD).length + ' ชนิด'); process.exit(0); }
  if (t === old) { console.log('ผ่าน ตารางราคาของกติกาเงินตรงกับเกมจริง ' + Object.keys(T).length + ' ตาราง'); process.exit(0); }
  let o = {}; try { o = JSON.parse(old); } catch (e) { } Object.keys(T).forEach(k => { if (JSON.stringify(T[k]) !== JSON.stringify(o[k])) console.log('ตก ตาราง ' + k + ' ไม่ตรงกับเกมจริง'); }); console.log('ตก สร้างใหม่ด้วย node --no-warnings tools/money-tables.js'); process.exit(1);
}).catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
module.exports = { lit };
