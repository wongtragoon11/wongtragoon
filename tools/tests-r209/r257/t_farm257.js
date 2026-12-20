// รอบ 257: สวนผักชุมชนบนเกาะเมืองอยุธยา (ผู้บงการสั่ง 20 ธ.ค. 2569 17:18 ถึง 17:23 เอาของที่จับต้องได้จากเกมต้นแบบมาเยอะๆ)
// ใช้: node tools/tests-r209/r257/t_farm257.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กด Enter Tab และเลือกเมนูจริง ฟังข้อความที่ถูกอ่านออกไป
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, rules, chk, badSay, sleep, L, sl } = require('../r218/lib218');
const FM = 'window.__MW.sys.farm', DS = 'window.__MW.sys.dist', IS = 'window.__MW.sys.isle';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r257/t_farm257.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ชาวสวนรอบสองห้าเจ็ด', 'r257a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const I = await A.ev(`(()=>{const z=${DS}.ZM.mw4;return [z.X0,z.Y0]})()`);
  const F = await A.ev(`(()=>{const f=${DS}.ISLE.FARM;return {P:f.P,TAP:f.TAP,SIGN:f.SIGN,AG:f.AG,BY:f.BY,ok:f.ok,bad:f.bad}})()`);
  const tpa = (l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${I[0] + l},S.y=${I[1] + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const step = (l, t) => A.ev(`(posAllow(),S.x=${I[0] + l},S.y=${I[1] + t},posNote(),1)`);/* ย้ายตัวโดยไม่ปิดเมนู เหมือนเดินออกไปขณะเมนูเปิดอยู่ */
  const st = async () => { const m = await A.st(); const v = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,g=k=>ST.get(k),o={b:Object.assign({},g('bag')||{}),err:${FM}.FL.err,mw:mn?mn.mw:''};['cash','fcn','fod','fom','fhv','fkg','fen'].forEach(k=>o[k]=g(k));for(let k=0;k<10;k++){o['fp'+k]=g('fp'+k);o['ft'+k]=g('ft'+k);o['fw'+k]=g('fw'+k)}return o})()`); return Object.assign(v, { mode: m.mode, items: m.items || [], t: m.t || '' }) };
  const setGT = async m => { const cur = await A.ev(`${IS}.mins()`); const d = ((m - cur) % 1440 + 1440) % 1440; await L.clockOff(A, Math.round(d * 2500)); await sleep(400) };/* 1 นาทีของเกม = 2.5 วินาทีจริง */
  const unlock = () => wait(A, `${FM}.FL.lk<=Date.now()`, 8000);
  const enter = async (p, ms) => { await tpa(p[0], p[1]); await sleep(300); await unlock(); return hearA(() => key(A, 'Enter', 450), ms || 900) };
  const pk = async (re, ms) => { await unlock(); return hearA(async () => { await pick(A, re) }, ms || 900) };
  const srv = () => A.ev('window.__MW.sys.time.sNow()');
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.farm|0)+(window.__MW.E.isle|0)+(window.__MW.E.dist|0)+(window.__MW.E.state|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 4), c: c.slice(0, 4), e } };
  // ---------- ก ผัง ตัวตรวจ ของในกระเป๋า ช่องเซฟ ----------
  await tpa(F.SIGN[0], F.SIGN[1] - 2); await sleep(500);
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.bag=window.__MW.sys.state.ST.BAG0();d.cash=2000;d.hun=800;d.thi=800;d.ene=900},true),1)`);
  let r = await A.ev(`(()=>{const D=${DS},P=D.PTL.filter(w=>w.npc==='mwfpl'&&w.z==='mw4');return {fm:${FM}.selfT(),is:${IS}.selfT(),ds:D.selfT(),n:P.length,walk:P.every(w=>D.walkAt(w.x,w.y)),one:['mwftp','mwfsg','mwfag','mwfby'].map(n=>D.PTL.filter(w=>w.npc===n&&w.z==='mw4').length)}})()`);/* รอบ 259: สวนผักมีทุกย่านแล้ว ข้อนี้นับเฉพาะจุดบนเกาะเมือง (สวนอื่นตรวจใน r259/t_farm259.js) */
  T('ก1 ผังสวนผักลงได้ ข้อทดสอบตัวเองของสวนผัก เกาะเมือง และตัวสร้างเมืองผ่าน แปลงผัก 10 แปลงอยู่บนช่องที่เดินได้ ก๊อกน้ำ ป้าย และแผงมีอย่างละจุด', F.ok === 1 && !F.bad && r.fm.length === 0 && r.is.length === 0 && r.ds.length === 0 && r.n === 10 && r.walk && r.one.every(n => n === 1), { F, r });
  r = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,M=${FM}.MINE,O=${FM}.ITEMS();return {n:M.length,reg:M.every(k=>ST.MWI[k]&&ST.MWI[k].n===O[k].n),sch:['fcn','fod','fom','fhv','fkg','fen','fp9','ft9','fw9'].every(k=>!!ST.SCH[k]),zero:[0,1,2,3,4,5,6,7,8,9].every(k=>ST.get('fp'+k)===0&&ST.get('ft'+k)===0&&ST.get('fw'+k)===0)&&ST.get('fcn')===0}})()`);
  T('ก2 ของของสวนผัก 21 ชนิดลงทะเบียนในกระเป๋า ช่องเซฟใหม่อยู่ในทะเบียนสถานะ ผู้เล่นใหม่ทุกแปลงว่าง บัวยังไม่มีน้ำ', r.n === 21 && r.reg && r.sch && r.zero, r);
  r = await A.ev(`(()=>{const z=${DS}.ZM.mw4,f=${DS}.ISLE.FARM,at=(l,t)=>{S.x=z.X0+l;S.y=z.Y0+t;return ${FM}.sndNeed()};const x0=S.x,y0=S.y,a=at(f.P[0][0],f.P[0][1]),b=at(f.BY[0],f.BY[1]),c=at(f.SIGN[0],f.SIGN[1]-60);S.x=x0;S.y=y0;return {a,b,c}})()`);
  T('ก4 ยืนในสวนผักระบบเสียงถอดรหัสเสียงรดน้ำ ก๊อก ปุ๋ย ตัดผัก ไว้ก่อน ยืนที่แผงในตลาดถอดเสียงเงินและถุง เดินห่างไม่ขอเสียงเหล่านี้', ['mwwater','mwtapf','mwsack','mwbag','mwmkcut'].every(g => r.a.includes(g)) && ['mwbill','mwcoin','mwbag'].every(g => r.b.includes(g)) && r.c.length === 0, r);
  let y = await enter(F.SIGN); let s = await st();
  T('ก3 กด Enter ที่ป้ายสวนผัก ได้เมนูป้ายที่บอกวิธีปลูกและผักทุกชนิด', s.mw === 'fgsg' && s.items.some(t => /^สวนผักชุมชนมี 4 แห่ง ทุกคนได้แปลงผักของตัวเองแห่งละ 10 แปลง/.test(t)) && s.items.some(t => /^สวนผักชุมชนเกาะเมือง อยู่ฝั่งใต้ของถนนโรจนะ/.test(t)) && s.items.some(t => /^ผักที่ปลูกได้ ผักบุ้งจีน 25 วัน/.test(t)), { s: s.items.slice(0, 3), y });
  // ---------- ข แผงเมล็ดพันธุ์ ----------
  await playMode(A); await setGT(420); y = await enter(F.AG); s = await st();
  T('ข1 7 โมงเช้า กด Enter ที่แผงเมล็ดพันธุ์ เปิดเมนู แม่ค้าถามว่ารับอะไรดี', s.mw === 'fgag' && y.some(t => /^แผงเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำ แม่ค้าถามว่า รับอะไรดีค่ะ/.test(t)), { y, it: s.items.slice(0, 3) });
  y = await pk(/^เมล็ดพันธุ์ผักบุ้งจีน ซองละ 35 บาท/); s = await st();
  T('ข2 ซื้อเมล็ดพันธุ์ผักบุ้งจีน 1 ซอง 35 บาท ได้เมล็ดพอหยอด 3 แปลง เมนูยังเปิดให้ซื้อต่อ', s.cash === 1965 && s.b.zgsmg === 3 && s.mw === 'fgag' && y.some(t => /^คุณซื้อเมล็ดพันธุ์ผักบุ้งจีน 1 ซอง จ่ายเงินสด 35 บาท/.test(t)), { y, s: [s.cash, s.b] });
  await unlock(); y = await hearA(async () => { r = await A.ev(`[${FM}.buy('zgsmg'),${FM}.buy('zgsmg')]`) }, 500); s = await st();
  T('ข3 กดซื้อซ้ำติดกันระหว่างแม่ค้าทอนเงิน ได้ของครั้งเดียว หักเงินครั้งเดียว', r[0] === true && r[1] === false && s.cash === 1930 && s.b.zgsmg === 6 && y.some(t => /กำลังทอนเงินและหยิบของให้อยู่/.test(t)), { r, y, s: [s.cash, s.b] });
  y = await pk(/^บัวรดน้ำพลาสติก 8 ลิตร ใบละ 95 บาท/); await unlock(); const y2 = await hearA(async () => { r = await A.ev(`${FM}.buy('zgcan')`) }, 500); s = await st();
  T('ข4 ซื้อบัวรดน้ำ 95 บาท ได้ 1 ใบ ซื้อซ้ำไม่ได้ ไม่หักเงิน', s.cash === 1835 && s.b.zgcan === 1 && r === false && y.some(t => /^คุณซื้อบัวรดน้ำพลาสติก 8 ลิตร 1 ใบ/.test(t)) && y2.some(t => /^คุณมีบัวรดน้ำพลาสติก 8 ลิตรอยู่แล้ว/.test(t)), { y, y2, s: [s.cash, s.b] });
  y = await pk(/^ปุ๋ยเคมีสูตร 16-16-16 ถุงละ 1 กิโลกรัม 109 บาท/); const y3 = await pk(/^ปุ๋ยมูลไส้เดือน ถุงละ 1 กิโลกรัม 59 บาท/); s = await st();
  T('ข5 ซื้อปุ๋ยเคมี 109 บาท ได้ 10 ส่วน ซื้อปุ๋ยมูลไส้เดือน 59 บาท ได้ 4 ส่วน', s.cash === 1667 && s.b.zgfc === 10 && s.b.zgfw === 4 && y.some(t => /^คุณซื้อปุ๋ยเคมีสูตร 16-16-16 1 ถุง/.test(t)) && y3.some(t => /^คุณซื้อปุ๋ยมูลไส้เดือน 1 ถุง/.test(t)), { y, y3, s: [s.cash, s.b] });
  y = await hearA(async () => { await step(F.AG[0], F.AG[1] - 12); await sleep(1500) }, 300); s = await st();
  T('ข6 เดินห่างจากแผงขณะเมนูเปิด เมนูปิดเอง เกมบอก', s.mode !== 'menu' && y.some(t => /^คุณเดินห่างออกมาแล้ว ปิดเมนู/.test(t)), y);
  // ---------- ค แปลงผัก ----------
  y = await enter(F.P[0]); s = await st();
  T('ค1 กด Enter ที่แปลงที่ 1 ได้เมนูแปลงว่าง มีรายการหยอดเมล็ดผักบุ้งจีนบอกจำนวนเมล็ด', s.mw === 'fgpl' && y.some(t => /^แปลงผักแปลงที่ 1 ว่างอยู่ เลือกเมล็ดที่จะหยอด/.test(t)) && s.items.some(t => /^หยอดเมล็ดผักบุ้งจีน มีเมล็ดพอหยอด 6 แปลง เก็บผลผลิตได้เมื่ออายุ 25 วัน/.test(t)), { y, it: s.items });
  await sl(A); y = await pk(/^หยอดเมล็ดผักบุ้งจีน/); s = await st(); let sd = await sl(A);
  T('ค2 หยอดเมล็ดผักบุ้งจีน แปลงที่ 1 มีผัก เมล็ดลดลง 1 เมนูปิดแล้วบอกผล เสียงฉีกซองเมล็ด ไม่มีเสียงรดน้ำ (บั๊ก B257-04)', sd.includes('g:mwbag') && !sd.includes('g:mwwater') && s.fp0 === 1 && s.ft0 > 1e12 && s.fw0 === 0 && s.b.zgsmg === 5 && s.mode !== 'menu' && y.some(t => /^คุณฉีกซองแบ่งเมล็ดผักบุ้งจีนหยอดลงแปลงที่ 1 แล้วกลบดิน เก็บผลผลิตได้เมื่ออายุ 25 วัน หรือราว 25 ชั่วโมงตามเวลาจริง/.test(t)), { y, sd, s: [s.fp0, s.ft0, s.b] });
  y = await enter(F.P[0]); y = y.concat(await pk(/^รดน้ำ/)); s = await st();
  T('ค3 รดน้ำตอนบัวยังว่าง เกมบอกให้ไปเติมน้ำที่ก๊อก ไม่รด', s.fp0 === 1 && s.fcn === 0 && y.some(t => /^บัวรดน้ำว่างแล้ว เดินไปเติมน้ำที่ก๊อกน้ำในสวน/.test(t)), { y, s: [s.fp0, s.fcn] });
  await sl(A); y = await enter(F.TAP); s = await st(); sd = await sl(A);
  T('ค4 กด Enter ที่ก๊อกน้ำ เติมน้ำเต็มบัว รดได้ 2 แปลง มีเสียงเปิดก๊อกเติมบัว', sd.includes('g:mwtapf') && s.fcn === 2 && y.some(t => /^คุณเปิดก๊อกเติมน้ำจนเต็มบัว รดได้ 2 แปลง/.test(t)), { y, sd, fcn: s.fcn });
  y = await enter(F.P[0]); await sl(A); y = y.concat(await pk(/^รดน้ำ น้ำในบัวพอรดอีก 2 แปลง/)); s = await st(); sd = await sl(A);
  T('ค5 รดน้ำแปลงที่ 1 นับครั้งที่ 1 น้ำในบัวเหลือรดได้ 1 แปลง มีเสียงรดน้ำ', sd.includes('g:mwwater') && s.fp0 === 65 && s.fcn === 1 && s.fw0 > 1e12 && y.some(t => /^คุณรดน้ำผักบุ้งจีนในแปลงที่ 1 จนดินชุ่ม รดแล้ว 1 จาก 9 ครั้ง/.test(t)), { y, sd, s: [s.fp0, s.fcn, s.fw0] });
  y = await enter(F.P[0]); s = await st(); y = y.concat(await pk(/^ดินยังชุ่มอยู่/)); const s1 = await st();
  T('ค6 รดซ้ำตอนดินยังชุ่ม เกมบอกเวลาที่รดได้อีก น้ำในบัวไม่ลด', s.items.some(t => /^ดินยังชุ่มอยู่ รดน้ำครั้งต่อไปได้ในอีก 2 วัน 2\d ชั่วโมง/.test(t)) && s1.fcn === 1 && s1.fp0 === 65 && y.some(t => /ยังชุ่มอยู่ รดน้ำครั้งต่อไปได้ในอีก/.test(t)), { it: s.items, y, fcn: s1.fcn });
  y = await enter(F.P[0]); await sl(A); y = y.concat(await pk(/^ใส่ปุ๋ยเคมีสูตร 16-16-16 มีพอใส่ 10 แปลง/)); s = await st(); sd = await sl(A);
  T('ค7 ใส่ปุ๋ยเคมี ปุ๋ยลดลง 1 ส่วน แปลงจดว่าใส่แล้ว มีเสียงถุงปุ๋ย', sd.includes('g:mwsack') && s.fp0 === 97 && s.b.zgfc === 9 && y.some(t => /^คุณโรยปุ๋ยเคมีสูตร 16-16-16รอบโคนผักบุ้งจีนในแปลงที่ 1 ผลผลิตเพิ่มร้อยละ 25/.test(t)), { y, sd, s: [s.fp0, s.b] });
  await playMode(A); await unlock(); y = await hearA(async () => { r = await A.ev(`${FM}.harvest(0)`) }, 400); s = await st();
  T('ค8 ผักยังไม่โต เก็บผลผลิตไม่ได้ เกมบอกเวลาที่เหลือ', r === false && s.fp0 === 97 && y.some(t => /^ผักบุ้งจีนยังไม่โตเต็มที่ อีก 2\d วัน/.test(t)), { r, y });
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.ft0-=26*3600000;d.fw0-=26*3600000},true),1)`);
  y = await enter(F.P[0]); s = await st(); await sl(A); y = y.concat(await pk(/^เก็บผลผลิตผักบุ้งจีน ได้ 2 กิโลกรัม/)); const s2 = await st(); sd = await sl(A);
  T('ค9 ผ่านไป 26 วัน ผักโตเต็มที่ รดน้ำครั้งเดียวใส่ปุ๋ยเคมี ได้ 2 กิโลกรัม ผักเข้ากระเป๋า แปลงว่าง มีเสียงตัดผักและใส่ถุง', sd.includes('g:mwmkcut') && sd.includes('g:mwbag') && s.items.some(t => /^เก็บผลผลิตผักบุ้งจีน ได้ 2 กิโลกรัม/.test(t)) && s2.b.zgpmg === 2 && s2.fp0 === 0 && s2.ft0 === 0 && s2.fhv === 1 && s2.fkg === 2 && y.some(t => /^คุณตัดผักบุ้งจีนในแปลงที่ 1 ได้ 2 กิโลกรัม ใส่ถุงเข้ากระเป๋าแล้ว/.test(t)), { it: s.items, y, sd, s2: [s2.b, s2.fp0, s2.fhv, s2.fkg] });
  const n0 = await srv(); await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.fp1=1+48+64*9;d.ft1=${n0}-26*3600000;d.fw1=${n0}-3600000},true),1)`);
  y = await enter(F.P[1]); y = y.concat(await pk(/^เก็บผลผลิตผักบุ้งจีน ได้ 4 กิโลกรัม/)); s = await st();
  T('ค10 รดน้ำครบ 9 ครั้งและใส่ปุ๋ยสองชนิด ได้ผลผลิตเพิ่มร้อยละ 40 คือ 4 กิโลกรัม', s.b.zgpmg === 6 && s.fp1 === 0 && s.fkg === 6 && y.some(t => /^คุณตัดผักบุ้งจีนในแปลงที่ 2 ได้ 4 กิโลกรัม/.test(t)), { y, s: [s.b, s.fp1, s.fkg] });
  y = await enter(F.P[2]); y = y.concat(await pk(/^หยอดเมล็ดผักบุ้งจีน/)); s = await st(); const fp2a = s.fp2;
  y = await enter(F.P[2]); y = y.concat(await pk(/^ถอนผักบุ้งจีนทิ้งเพื่อปลูกใหม่/)); const s3 = await st(); y = y.concat(await pk(/^ยืนยัน ถอนทิ้ง/)); s = await st();
  T('ค11 ถอนผักทิ้งต้องยืนยันก่อน ยืนยันแล้วแปลงว่าง', fp2a === 1 && s3.mw === 'fgcl' && s.fp2 === 0 && s.ft2 === 0 && s.b.zgsmg === 4 && y.some(t => /^คุณถอนผักบุ้งจีนในแปลงที่ 3 ทิ้งแล้ว/.test(t)), { y, fp2a, mw: s3.mw, s: [s.fp2, s.b] });
  y = await enter(F.P[0]); y = y.concat(await pk(/^ฟังสถานะทุกแปลงของคุณ/)); const y4 = await hearA(async () => { await step(F.P[0][0], F.P[0][1] - 14); await sleep(1500) }, 300); s = await st();
  T('ค12 ฟังสถานะทุกแปลงได้ เดินห่างจากแปลงขณะเมนูเปิด เมนูปิดเอง', y.some(t => /^แปลงผักของคุณในสวนผักชุมชนเกาะเมือง แปลงที่ 1 ว่าง \/ แปลงที่ 2 ว่าง/.test(t)) && s.mode !== 'menu' && y4.some(t => /^คุณเดินห่างออกมาแล้ว ปิดเมนู/.test(t)), { y, y4 });
  // ---------- ง แผงรับซื้อผักและใบสั่งซื้อประจำวัน ----------
  const O = await A.ev(`(()=>{const d=${FM}.dayKey();return {d,L:${FM}.orders(d).map(o=>({n:o.n,o:o.c.o,cn:o.c.n,q:o.q,pp:o.pp}))}})()`);
  const o0 = O.L[0]; await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.bag[${JSON.stringify(o0.o)}]=Math.max(d.bag[${JSON.stringify(o0.o)}]|0,${o0.q})},true),1)`);
  s = await st(); const c0 = s.cash, h0 = s.b[o0.o]; y = await enter(F.BY); s = await st();
  T('ง1 กด Enter ที่แผงรับซื้อผัก ได้เมนูที่มีใบสั่งซื้อ 3 ใบ บอกจำนวนที่ต้องการและที่มี', s.mw === 'fgby' && y.some(t => /^แผงรับซื้อผักจากสวน พ่อค้าบอกว่า วันนี้มีใบสั่งซื้อจากร้านอาหาร 3 ใบ/.test(t)) && s.items.filter(t => /^ใบที่ [123] /.test(t)).length === 3 && s.items.some(t => t.indexOf('ใบที่ 1 ') === 0 && t.indexOf(o0.cn + ' ' + o0.q + ' กิโลกรัม') > 0), { O, it: s.items, y });
  y = await pk(/^ใบที่ 1 /); s = await st();
  T('ง2 ส่งผักตามใบที่ 1 ได้เงินตามราคาใบสั่ง ผักออกจากกระเป๋า จดว่าส่งแล้ววันนี้', s.cash === c0 + o0.q * o0.pp && (s.b[o0.o] | 0) === h0 - o0.q && s.fom === 1 && s.fod === O.d && y.some(t => /^คุณส่ง/.test(t)), { y, o0, c0, s: [s.cash, s.b, s.fom, s.fod] });
  await unlock(); await tpa(F.BY[0], F.BY[1]); y = await hearA(async () => { r = await A.ev(`${FM}.deliver(0)`) }, 400); s = await st();
  T('ง3 ส่งใบเดิมซ้ำในวันเดียวกันไม่ได้ เงินไม่เพิ่ม', r === false && s.cash === c0 + o0.q * o0.pp && y.some(t => /^ใบที่ 1 ส่งไปแล้ววันนี้/.test(t)), { r, y });
  s = await st();
  const price = await A.ev(`(()=>{const o={};${FM}.CR.forEach(c=>o[c.o]=c.p);return o})()`); const want = Object.keys(s.b).filter(k => /^zgp/.test(k)).reduce((a, k) => a + s.b[k] * price[k], 0), c1 = s.cash, fen1 = s.fen;
  y = await enter(F.BY); y = y.concat(await pk(/^ขาย(ผักทุกชนิดในกระเป๋า|.{2,20}ทั้งหมด \d+ กิโลกรัม)/)); s = await st();
  T('ง4 ขายผักจากสวน ได้เงินตามน้ำหนักคูณราคารับซื้อ ผักออกจากกระเป๋า', want > 0 && s.cash === c1 + want && Object.keys(s.b).filter(k => /^zgp/.test(k)).length === 0 && s.fen === fen1 + want && y.some(t => /ให้พ่อค้าชั่งน้ำหนัก รวม \d+ กิโลกรัม ได้เงิน \d+ บาท/.test(t)), { y, want, c1, s: [s.cash, s.b, s.fen] });
  await playMode(A); await setGT(780); y = await enter(F.BY); s = await st();
  T('ง5 บ่ายโมงแผงรับซื้อผักปิดแล้ว กด Enter เกมบอกเวลาเปิด ไม่เปิดเมนู', s.mode !== 'menu' && y.some(t => /^แผงรับซื้อผักจากสวนยังไม่เปิด เปิดตั้งแต่ /.test(t)), y);
  await setGT(240); y = await enter(F.AG); s = await st();
  T('ง6 ตี 4 แผงเมล็ดพันธุ์ยังไม่เปิด กด Enter เกมบอกเวลาเปิด ไม่เปิดเมนู', s.mode !== 'menu' && y.some(t => /^แผงเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำยังไม่เปิด เปิดตั้งแต่ /.test(t)), y);
  // ---------- จ ตัวกัน ตัวซ่อม เซฟเก่า ข่าว ปุ่ม Tab ----------
  const n1 = await srv();
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.fp5=15;d.ft5=${n1};d.fp6=1;d.ft6=${n1}+86400000;delete d.bag.zgcan;d.fcn=2},true),1)`);
  const before = await A.ev(`${FM}.plotsOk()`); await A.ev(`(window.__MW.run('fix'),1)`); await sleep(300);/* ตัวซ่อมเบื้องหลังเรียก run('fix') ทุกรอบตรวจ */ s = await st(); const after = await A.ev(`${FM}.plotsOk()`);
  T('จ1 ข้อมูลแปลงเสีย ตัวกันจับได้และซ่อม ชนิดผักเสียล้างแปลง เวลาล้ำอนาคตเริ่มนับใหม่โดยผักยังอยู่ ไม่มีบัวแต่มีน้ำ ปรับน้ำเป็นศูนย์', before === false && after === true && s.fp5 === 0 && s.ft5 === 0 && s.fp6 === 1 && s.ft6 <= n1 + 120000 && s.ft6 > 1e12 && s.fcn === 0, { before, after, s: [s.fp5, s.ft5, s.fp6, s.ft6 - n1, s.fcn] });
  r = await A.ev(`(()=>{delete S.mw.fp3;delete S.mw.fcn;delete S.mw.fod;window.__MW.sys.state.ST.audit(true);return [S.mw.fp3,S.mw.fcn,S.mw.fod]})()`);
  T('จ2 เซฟเก่าที่ยังไม่มีช่องของสวนผัก เปิดเกมแล้วได้ค่าเริ่มต้นศูนย์ ไม่เสีย', r[0] === 0 && r[1] === 0 && r[2] === 0, r);
  r = await A.ev(`(()=>{const N=typeof NEWS!=='undefined'&&Array.isArray(NEWS)?NEWS.find(n=>n&&n.gd==='r257'):null;return {n:!!N,ok:${FM}.newsOk(),b:N?N.b.length:0,g:!!(window.__GOPEN&&window.__GOPEN.r257)}})()`);
  T('จ3 ข่าวรอบ 257 อยู่ในบันทึกการอัพเดท เรียงถูกลำดับ คู่มือมีหัวข้อสวนผัก', r.n && r.ok && r.b === 7 && r.g, r);
  await tpa(F.P[0][0] + 2, F.P[0][1] + 3); await sleep(300); const tb = []; for (let i = 0; i < 6; i++) { const q = await hearA(() => key(A, 'Tab', 250), 400); q.forEach(t => tb.push(t)) }
  T('จ4 กด Tab ในสวนผักเจอแปลงผัก', tb.some(t => /แปลงผักแปลงที่ \d+ สวนผักชุมชน/.test(t)), tb.slice(0, 8));
  await playMode(A); const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบใหม่ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && (await A.ev(`${FM}.FL.err`)) === 0, { hl, bs: bs.slice(0, 5) });
  await H.close(); process.exit(done('รอบ 257 สวนผักชุมชน 33 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
