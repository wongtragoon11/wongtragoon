#!/usr/bin/env node
/* สร้างตารางของกติกาเงิน server/rules/money-tables.json และของกติกาของในกระเป๋า server/rules/item-tables.json จากเกมจริง (รอบ 278 และ 284) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node --no-warnings tools/money-tables.js           เปิดเกมหนึ่งเครื่อง อ่านตารางของจริง แล้วเขียนไฟล์
        node --no-warnings tools/money-tables.js --check   เทียบอย่างเดียว ไม่ตรง = เปลี่ยนราคาหรือเพิ่มของแล้วลืมสร้างตารางใหม่ เซิร์ฟเวอร์จะคิดเงินผิด (อยู่ในด่าน)
   ตารางที่อยู่ในบล็อกชั้นในของเกม (เรียกจากข้างนอกไม่ได้) อ่านจากโค้ดต้นฉบับตรงๆ ด้วยตัวอ่านโค้ด acorn */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = path.join(R, 'server/rules/money-tables.json'), OUT2 = path.join(R, 'server/rules/item-tables.json');
const acorn = (() => { try { return require('./tests-r209/r236/node_modules/acorn'); } catch (e) { return require('/opt/npm-tools/node_modules/acorn'); } })();
const src = f => fs.readFileSync(path.join(R, f), 'utf8');
// อ่านค่าคงที่จากโค้ด: ชื่อ=ค่า ctx = ของที่ค่านั้นอ้างถึง head = ข้อความที่ค่าต้องขึ้นต้น (ชื่อเดียวกันมีหลายตัวในไฟล์ได้) พบไม่เท่ากับหนึ่งตัว = หยุด ไม่เดา
function lit(f, name, ctx, head) {
  const s = src(f), L = [...s.matchAll(new RegExp('(?:const |let |,)' + name + '=(?=[\\[{\\d])', 'g'))].filter(q => !head || s.startsWith(head, q.index + q[0].length)); if (L.length !== 1) throw new Error('พบ ' + name + ' ใน ' + f + ' ' + L.length + ' ตัว ต้องพบตัวเดียว'); const m = L[0];
  let e = acorn.parseExpressionAt(s, m.index + m[0].length, { ecmaVersion: 2024 }); if (e.type === 'SequenceExpression') e = e.expressions[0]; const k = Object.keys(ctx || {}); return Function(...k, 'return (' + s.slice(e.start, e.end) + ')')(...k.map(q => ctx[q]));
}
const sort = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
/* ตัวเลขที่ใช้คิดเพดานต่อวันของกติกา (รอบ 298) อ่านจากโค้ดเกม เปลี่ยนในเกมเมื่อไร ขั้น --check ของด่านตก สร้างตารางใหม่แล้วเพดานขยับตามเอง ใช้ทั้งกติกาเงิน ของ และแต้ม
   ENC วินาทีระหว่างเหตุการณ์ระหว่างทาง  FO ผู้ติดตามที่ส่งไปล่าได้มากสุด  HK วินาทีต่ออสูรหนึ่งตัวตอนไม่อยู่  VEIN TREE [จำนวนสายแร่ ต้นผลวิญญาณ, วินาทีที่ต้องรอ]  MIS [คนที่ออกภารกิจพร้อมกัน, วินาทีต่อเที่ยว]  FISH วินาทีต่อการตกปลาหนึ่งครั้ง  BOSS วินาทีที่บอสเกิดใหม่
   NLN [แผนที่ดินแดนใจกลาง, จุดสมบัติทั้งหมด] และ CSN จำนวนสำนักใหญ่ อ่านจากเกมที่เปิดอยู่ */
function lims() {
  const W = 'src/game/world-system.js', C = 'src/game/sect-npc-system.js', w = src(W), c = src(C), one = (s, rx, n) => { const L = [...s.matchAll(rx)]; if (L.length !== 1) throw new Error('พบ ' + n + ' ' + L.length + ' จุด ต้องพบจุดเดียว'); return +L[0][1]; }, P = { PCX: 0, PCY: 0 };
  return { ENC: lit(W, 'CDMS') / 1000, FO: one(c, /FOLCAP=lv=>(\d+)/g, 'FOLCAP'), HK: lit(C, 'KILLS') / .5, VEIN: [lit(W, 'AVEIN', P).length, one(w, /ck='pwore'\+w\.ai,l=cdLeft\(ck,(\d+)\)/g, 'เวลารอของสายแร่') / 1000], TREE: [lit(W, 'ATREE', P).length, one(w, /ck='pwfru'\+w\.ai,l=cdLeft\(ck,(\d+)\)/g, 'เวลารอของต้นผลวิญญาณ') / 1000],
    MIS: [lit(C, 'PL', {}, '[null,').length - 1, lit(C, 'MIS_MS') / 1000], FISH: one(w, /ได้ปลา '\+f\.n\+' เข้ากระเป๋า'\)\},rnd\((\d+),/g, 'เวลาตกปลา') / 1000, BOSS: lit('src/game/combat-system.js', 'BOSS_MS') / 1000 };
}
const text = T => '{\n' + Object.keys(T).map(k => JSON.stringify(k) + ':' + JSON.stringify(T[k])).join(',\n') + '\n}\n';
// ---------- ตารางของกติกาของในกระเป๋า (รอบ 284 server/rules/item-rules.js) ----------
/* อ่านจากเกมที่เปิดอยู่: SL ช่องสวมของอุปกรณ์  DR ของที่บอสทำตกต่อการสุ่มหนึ่งครั้ง DN จำนวนครั้งที่สุ่ม  IT ของที่อสูรทำตกบนพื้น  MR ขั้นของอสูร BO บอส  RC สูตรสร้างของ  NP สมุนไพรในสวนเรือเหาะ
   ZN แผนที่ดินแดนใจกลาง [ระดับแก่นอสูร สมุนไพรประจำถิ่น ขั้นต่ำ]  CC PC2 ของในคลังสำนักและหอสมบัติราชวงศ์  PRM ของร้านหยกที่เป็นของถาวร  โลกปัจจุบัน MI ของทุกชนิด BG กระเป๋าตั้งต้น YL ผลผลิตผักต่ำสุดสูงสุด FA จำนวนที่ได้ต่อการซื้อของทำสวนหนึ่งครั้ง TK ตั๋วและเหรียญโดยสาร */
const itemsLive = A => A.ev(`(()=>{const f=(o,g)=>{const r={};Object.keys(o).sort().forEach(k=>{const v=g(o[k],k);if(v!==undefined)r[k]=v});return r},M=window.__MW.sys,NL=window.__NL77,CS=window.__CS100,uq=L=>[...new Set(L)].sort(),pw=k=>/^pwboss_/.test(k);
  const RC={};Object.keys(RECIPES).forEach(n=>(RECIPES[n]||[]).forEach(r=>{const m=JSON.stringify(r.m);(RC[r.o]=RC[r.o]||[]).includes(m)||RC[r.o].push(m)}));
  return {SL:f(I,(a,id)=>a.u==='eq'||a.u==='arm'||a.u==='acc'?(a.u==='eq'?'wpn':a.u==='arm'?'arm':a.slot):undefined),HOME:uq(Object.keys(I).filter(id=>I[id].u==='home')),
   DR:f(BOSS_DROP,(L,k)=>{if(pw(k))return undefined;const o={};(L||[]).forEach(r=>{if(!r||!r.id||!I[r.id])return;const q=Array.isArray(r.q)?r.q:[r.q||1,r.q||1],p=o[r.id];o[r.id]=p?[Math.min(p[0],q[0]),p[1]+q[1]]:[q[0],q[1]]});return Object.keys(o).length?o:undefined}),DN:DROP_ROLLS,
   DD:f(MD,(a,k)=>pw(k)?undefined:[a.sh||0,Array.isArray(a.lo)?a.lo:a.lo?[a.lo,a.lo]:0,COIN[k]||0,a.it||[],(BOSS_DROP[k]||[]).filter(r=>r&&(r.cur||I[r.id])).map(r=>{const q=Array.isArray(r.q)?r.q:[r.q||1,r.q||1];return [r.cur?'$'+r.cur:r.id,r.p,q[0],q[1]]}),(BOSSES.includes(k)?1:0)|(BOSSREQ[k]?2:0)]),
   IT:f(MD,(a,k)=>pw(k)||!Array.isArray(a.it)||!a.it.length?undefined:uq(a.it)),MR:f(MD,(a,k)=>pw(k)?undefined:Math.max(0,Math.min(4,Math.floor((MRM[k]||0)/10)))),BO:uq(BOSSES.filter(k=>!pw(k))),
   RC:f(RC,L=>L.sort().map(s=>JSON.parse(s))),NP:uq([].concat(NP.g||NP.m||[])),ND:uq([].concat(...Object.keys(NP).map(k=>NP[k])).concat(ND.map(n=>n.id))),ZN:Object.fromEntries((NL.P||[]).filter(p=>p&&!p.city).map(p=>[p.id,[Math.max(1,p.g||1),p.uh||'',+p.min||0]])),
   CC:uq([].concat(...CS.CS.map(c=>{const C=CS.stock(c.id);return [].concat(...Object.keys(C).map(k=>C[k].map(a=>a[0])))}))),PC2:uq([].concat(...Object.values(CS.pstock()).map(L=>L.map(a=>a[0])))),PRM:uq(Object.keys(I).filter(id=>/^prm[23]?_/.test(id)).concat(['hm_6','pw_1'])),
   /* รอบ 407 ตลาดประมูล: SHG ของถาวรของร้านหยกที่ได้จากรหัสสินค้าแต่ละตัว (ชุดเกราะ กระบี่ ของแต่ง เครื่องดนตรี) TTL ฉายาของรหัสสินค้า */SHG:f(window.__PRM126.SHI,s=>{const g=(s.g||[]).filter(id=>/^prm[23]?_|^jp_/.test(id));return g.length?g:undefined}),TTL:f(window.__PRM126.SHI,s=>s.tt||undefined),
   ESK:ESK.slice(),ACSK:ACSK.slice(),MI:uq(Object.keys(M.state.ST.MWI)),BG:M.state.ST.BAG0(),YL:Object.fromEntries(M.farm.CR.map((c,i)=>[c.o,[1,Math.round(c.y*(1+M.farm.FZ.reduce((a,z)=>a+z.pc/100,0)))]])),FA:Object.fromEntries(M.farm.CR.map(c=>[c.s,0]).concat(M.farm.FZ.map(z=>[z.id,z.u]),[[M.farm.CAN.id,1]])),TK:[M.train.TOK,...Object.values(M.rail.TY).map(y=>y.tk)]}})()`);
function itemsSrc(X, T) {
  const W = 'src/game/world-system.js', C = 'src/game/sect-npc-system.js', E = 'src/game/item-economy-system.js', P = 'src/game/topup-system.js', c = { I: T.I }, one = a => [a.id, a.r.i];
  { const PKT = lit('src/modern/systems/farmSystem.js', 'PKT'); for (const k of Object.keys(X.FA)) X.FA[k] = X.FA[k] || PKT; }
  X.SEED = Object.fromEntries(lit(E, 'SEEDS').map(a => [a.id, a.y])); X.ACH = Object.fromEntries(lit(W, 'ACH').filter(a => a.r && a.r.i).map(one)); X.MS7 = Object.fromEntries(lit(W, 'MS7').map(a => [a.id, [a.i, a.q]]));
  X.HERBT = lit(W, 'HERBT', c, '[null,'); X.RCP = lit(W, 'RCP', c); X.TRW = lit(W, 'TRW'); X.OREY = lit(W, 'OREY'); X.OREQ = lit(W, 'OREQ'); X.TRIB = lit(W, 'TRIB'); X.MJ = lit(W, 'MJ', {}, '[null,').map(a => a && [a.u[0], a.loot.map(l => l[0])]);
  X.SM = { seal: lit(C, 'SEAL').m, up: lit(C, 'PL', {}, '[null,').map(a => (a && a.m) || {}) }; X.FLP = lit(C, 'FL', {}, '[null,').map(a => (a ? a.p : 0)); X.HERBC = lit(C, 'HERBC'); X.HERBR = lit(C, 'HERBR'); X.MATS = lit(C, 'MATS', {}, "['hide'"); X.MATS4 = lit(C, 'MATS4'); X.PETM = lit(C, 'MATS', {}, '[[');
  X.SLSH = lit(E, 'SLSH'); X.SLDS = lit(E, 'SLDS'); X.SLEX = lit(E, 'SLEX');
  const CON = lit(P, 'CON'), CI = Object.fromEntries(CON.map(a => [a.i, a.it || a.i])); X.CON = CON.filter(a => !a.it).map(a => a.i).sort(); X.SHI = {}; CON.forEach(a => { X.SHI[a.i] = { [CI[a.i]]: 1 }; }); lit(P, 'PKS').forEach(s => { const o = {}; s.cb.forEach(([i, q]) => { o[CI[i]] = (o[CI[i]] || 0) + q; }); (X.PKC = X.PKC || {})[s.i] = o; const b = 'bx' + s.i.slice(2); X.SHI[s.i] = { [b]: 1 }; X.CON.push(b); }); X.CON.sort(); { const SWR = lit(P, 'SWR'); lit(P, 'SWP', { SWR }).forEach(v => { X.SHI[v.i] = { swpt: v.pt }; }); }
  return X;
}
async function build() {
  const LIB = require('./tests-r209/r201/lib'), H = await LIB.mk(path.join(R, 'index.html'), {}), A = LIB.wrap(await H.client('ตารางราคา', 'p278t@test.x', {}));
  for (let i = 0; i < 40 && !(await A.ev("typeof ML==='object'&&ML.on&&!!(window.__MW&&window.__MW.sys.farm&&window.__MW.sys.radio)")); i++) await LIB.sleep(500);
  const T = await A.ev(`(()=>{const f=(o,g)=>{const r={};Object.keys(o).forEach(k=>{const v=g(o[k],k);if(v!==undefined)r[k]=v});return r},n=v=>typeof v==='number'&&Number.isFinite(v)?v:undefined,M=window.__MW.sys;
    return {NLN:(P=>[P.filter(p=>!p.city).length,P.reduce((a,p)=>a+p.tr.length,0)])(window.__NL77.P),CSN:window.__CS100.CS.length,I:f(I,a=>{const o={};['p','cp','sp','burn'].forEach(k=>{if(n(a[k])!==undefined)o[k]=a[k]});return Object.keys(o).length?o:{}}),LV:f(LV,n),PT:(()=>{/* รอบ 298 ชุดของร้านหยก ระดับของชิ้นเปลี่ยนตามขั้นพลังผู้สวม (recompute ใน topup-system.js) ตัวเลขหนึ่งตัวต่อหนึ่งขั้นพลัง = ระดับวัตถุดิบหลอมและจารึก */const o={},G=Object.keys(I).filter(x=>I[x]&&!I[x].prm&&(I[x].atk||I[x].def));Object.keys(I).forEach(id=>{const c=I[id];if(!c||!c.prm||!('atk' in c||'def' in c))return;let s='';for(let st=0;st<R.length;st++){let lv=0;['atk','def'].forEach(k=>{if(!(k in c))return;let b=0,bl=0;G.forEach(x=>{const a=I[x],L=LV[x]||0;if(a.u!==c.u||(c.slot&&a.slot!==c.slot)||L>st)return;const v=+a[k]||0;if(v>b){b=v;bl=L}});if(bl>lv)lv=bl});s+=Math.max(0,Math.min(4,Math.floor(Math.min(st,lv)/10)))}o[id]=s});return o})(),SELLP:f(SELLP,n),COIN:f(COIN,(a,k)=>/^pwboss_/.test(k)?undefined:a),
     MD:f(MD,(a,k)=>{if(/^pwboss_/.test(k))return undefined;/* ราชันโลกใบเล็กสร้างตามขั้นของผู้เล่นทดสอบ กติกาคิดจากบอสต้นแบบเอง */const o={};if(a.lo!==undefined)o.lo=a.lo;if(a.sh)o.sh=a.sh;if(BOSSES.includes(k))o.wb=1;return o}),BD:f(BOSS_DROP,(L,k)=>{if(/^pwboss_/.test(k))return undefined;const o=(L||[]).filter(r=>r&&r.cur).map(r=>[r.cur,Array.isArray(r.q)?r.q[0]:(r.q||1),Array.isArray(r.q)?r.q[1]:(r.q||1)]);return o.length?o:undefined}),
     SKT:f(SKT,a=>n(a.pr)),MWP:Object.assign(f(M.shop.PROD,a=>n(a.p)),f(M.market.ITM,a=>n(a.p))),CAFE:f(M.cafe.MI,a=>n(a.p)),CSV:f(M.cplace.PRICE,n),GOLD:f(M.cplace.GOLD,a=>[a[2],a[3]]),PLAN:Object.fromEntries(M.home.PLAN.map(a=>[a.id,a.p])),CAR:M.car.CT.map(a=>a.p),FUEL:f(M.car.FUEL,a=>a[1]),
     FARM:Object.fromEntries(M.farm.FZ.map(a=>[a.id,a.p]).concat([[M.farm.CAN.id,M.farm.CAN.p]])),SEEDS:M.farm.CR.map(a=>a.s),CROP:Object.fromEntries(M.farm.CR.map(a=>[a.o,a.p]))}})()`);
  const X = await itemsLive(A); for (const Y of [T, X]) if (!Y || Y.__err) throw new Error('อ่านตารางจากเกมไม่ได้ ' + (Y && Y.__err)); try { await H.browser.close(); } catch (e) { }
  const W = 'src/game/world-system.js', E = 'src/game/audio-engine.js', sp = lit('src/modern/systems/farmSystem.js', 'SEEDP'); T.SEEDS.forEach(s => { T.FARM[s] = sp; }); delete T.SEEDS;
  T.PASS = lit('src/modern/systems/homeSystem.js', 'PASS'); T.CASH0 = lit('src/modern/core/stateManager.js', 'CASH0'); T.MS7 = Object.fromEntries(lit(W, 'MS7').map(a => [a.id, a.k])); T.HOUSE = lit(W, 'HT', {}, '[null,').map(a => (a && a.p) || 0); { const C = 'src/game/sect-npc-system.js'; T.SECT = { seal: lit(C, 'SEAL').fee, mv: lit(C, 'MVFEE'), up: lit(C, 'PL', {}, '[null,').map(a => (a && a.fee) || 0) }; } { const K = lit(W, 'K', {}, '{near:'); T.VT = Object.fromEntries(Object.keys(K).map(k => [k, K[k].sh])); }
  { const Q = 'src/game/festival-system.js'; T.FEST = { RW: lit(Q, 'FRW'), SHOP: Object.fromEntries(lit(Q, 'FSHOP').map(a => [a[0], a.slice(1)])), DAY: lit(Q, 'FDAY'), JO: lit(Q, 'FJO'), JL: lit(Q, 'FJL') }; } // รอบ 290 เทศกาล รอบ 294 ของร้านหยกในกล่อง
  T.LIM = lims(); T.ACH = Object.fromEntries(lit(W, 'ACH').map(a => [a.id, [(a.r && a.r.c) || 0, (a.r && a.r.g) || 0]])); // รอบ 298 เพดานต่อวัน และรางวัลเงินของความสำเร็จแต่ละเรื่อง
  T.TGM = Object.fromEntries(lit(W, 'TGG').map(a => [a[0], a[2]])); T.TGR = lit(W, 'TGR').map(a => a[3]);
  const GN = lit(E, 'GN', {}, '{leaf:'), RC = lit(E, 'REC', {}, '{lj:'); T.RJ = { GN: Object.fromEntries(Object.keys(GN).map(k => [k, GN[k][2]])), PACK: lit(E, 'PACK', {}, '{lj:'), REC: Object.fromEntries(Object.keys(RC).map(k => [k, [RC[k].p, RC[k].c]])), UPG: lit(E, 'UPG').map(a => a[0]), COLM: lit(E, 'COLM', { COLK: { length: 0 } }).map(a => a[1]) };
  ['I', 'LV', 'PT', 'SELLP', 'COIN', 'MD', 'BD', 'SKT', 'MWP', 'CAFE', 'CSV', 'GOLD', 'FARM', 'CROP'].forEach(k => { T[k] = sort(T[k]); }); return [T, itemsSrc(X, T)];
}
if (require.main === module) build().then(L => {
  const F = [OUT, OUT2], ts = L.map(text), olds = F.map(f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''));
  if (!process.argv.includes('--check')) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); F.forEach((f, i) => fs.writeFileSync(f, ts[i])); console.log('เขียนแล้ว ' + ts.map(t => t.length).join(' และ ') + ' ตัวอักษร ของ ' + Object.keys(L[0].I).length + ' ชนิด อสูร ' + Object.keys(L[0].MD).length + ' ชนิด'); process.exit(0); }
  if (ts.every((t, i) => t === olds[i])) { console.log('ผ่าน ตารางของกติกาเงินและกติกาของตรงกับเกมจริง ' + L.reduce((a, T) => a + Object.keys(T).length, 0) + ' ตาราง'); process.exit(0); }
  L.forEach((T, i) => { let o = {}; try { o = JSON.parse(olds[i]); } catch (e) { } Object.keys(T).forEach(k => { if (JSON.stringify(T[k]) !== JSON.stringify(o[k])) console.log('ตก ตาราง ' + k + ' ไม่ตรงกับเกมจริง'); }); }); console.log('ตก สร้างใหม่ด้วย node --no-warnings tools/money-tables.js'); process.exit(1);
}).catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
module.exports = { lit, lims };
