// รอบ 259: สวนผักชุมชนครบทุกย่าน (ผู้บงการสั่ง 20 ธ.ค. 2569 19:59 "ทำไมไม่ให้มันทำได้ทุกเมือง")
// ใช้: node tools/tests-r209/r259/t_farm259.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กด Enter และ Tab จริง
// คัดลอกตัวช่วยและลำดับขั้นจาก r257/t_farm257.js (สวนบนเกาะเมือง) แล้วเดินครบทั้งสามสวนใหม่: รื่นรมย์ แสงตะวัน สถานีรถไฟอยุธยา
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, rules, chk, badSay, sleep, L, sl } = require('../r218/lib218');
const FM = 'window.__MW.sys.farm', DS = 'window.__MW.sys.dist', IS = 'window.__MW.sys.isle', W1 = 'window.__MW.sys.world';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r259/t_farm259.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ชาวสวนรอบสองห้าเก้า', 'r259a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const G = await A.ev(`${FM}.GDN.map(d=>({g:d.g,z:d.z,n:d.n,X0:d.X0,Y0:d.Y0,G:d.F.G,P:d.F.P,TAP:d.F.TAP,SIGN:d.F.SIGN,AG:d.F.AG,BY:d.F.BY,ok:d.F.ok,bad:d.F.bad}))`);
  const gd = z => G.find(d => d.z === z), G1 = gd('mw1'), G2 = gd('mw2'), G3 = gd('mw3');
  const tpa = (d, p, dy) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${d.X0 + p[0]},S.y=${d.Y0 + p[1] + (dy || 0)},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const step = (d, p, dy) => A.ev(`(posAllow(),S.x=${d.X0 + p[0]},S.y=${d.Y0 + p[1] + (dy || 0)},posNote(),1)`);/* ย้ายตัวโดยไม่ปิดเมนู เหมือนเดินออกไปขณะเมนูเปิดอยู่ */
  const st = async () => { const m = await A.st(); const v = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,g=k=>ST.get(k),o={b:Object.assign({},g('bag')||{}),err:${FM}.FL.err,mw:mn?mn.mw:''};['cash','fcn','fod','fom','fhv','fkg','fen'].forEach(k=>o[k]=g(k));for(let k=0;k<40;k++){o['fp'+k]=g('fp'+k);o['ft'+k]=g('ft'+k);o['fw'+k]=g('fw'+k)}return o})()`); return Object.assign(v, { mode: m.mode, items: m.items || [], t: m.t || '' }) };
  const setGT = async m => { const cur = await A.ev(`${IS}.mins()`); const d = ((m - cur) % 1440 + 1440) % 1440; await L.clockOff(A, Math.round(d * 2500)); await sleep(400) };/* 1 นาทีของเกม = 2.5 วินาทีจริง */
  const unlock = () => wait(A, `${FM}.FL.lk<=Date.now()`, 8000);
  const enter = async (d, p, ms) => { await tpa(d, p); await sleep(300); await unlock(); return hearA(() => key(A, 'Enter', 450), ms || 900) };
  const pk = async (re, ms) => { await unlock(); return hearA(async () => { await pick(A, re) }, ms || 900) };
  const srv = () => A.ev('window.__MW.sys.time.sNow()');
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.farm|0)+(window.__MW.E.world|0)+(window.__MW.E.dist|0)+(window.__MW.E.state|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 4), c: c.slice(0, 4), e } };
  const allZero = (s, a, b) => { for (let k = a; k <= b; k++)if (s['fp' + k] !== 0 || s['ft' + k] !== 0 || s['fw' + k] !== 0) return false; return true };
  // ---------- ก ผัง ตัวตรวจ ช่องเซฟ ทางเดินถึง ----------
  await tpa(G1, G1.SIGN, -2); await sleep(500);
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.bag=window.__MW.sys.state.ST.BAG0();d.cash=3000;d.hun=800;d.thi=800;d.ene=900},true),1)`);
  let r = await A.ev(`(()=>{const F=${FM},D=${DS},W=${W1};const P=F.FPT.filter(w=>w.npc==='mwfpl');return {fm:F.selfT(),ds:D.selfT(),ng:F.NG,ns:F.NS,fpt:F.FPT.length,
    per:F.GDN.map(d=>{const Q=P.filter(w=>w.z===d.z);return Q.length===10&&Q.every(w=>w.sk>=d.g*10&&w.sk<d.g*10+10)&&['mwftp','mwfsg','mwfag','mwfby'].every(n=>F.FPT.filter(w=>w.npc===n&&w.z===d.z).length===1)}),walk:F.FPT.every(w=>F.walkAny(w))}})()`);
  T('ก1 สวนผักครบ 4 แห่ง ผังลงได้ทุกแห่ง ตัวตรวจของสวนผักและตัวสร้างเมืองผ่าน แต่ละแห่งมีแปลง 10 แปลงของช่องเซฟตัวเอง ก๊อกน้ำ ป้าย และแผงอย่างละจุด ทุกจุดอยู่บนช่องที่เดินได้',
    G.length === 4 && G.every(d => d.ok === 1 && !d.bad) && r.fm.length === 0 && r.ds.length === 0 && r.ng === 4 && r.ns === 40 && r.fpt === 56 && r.per.every(x => x) && r.walk, { G: G.map(d => [d.z, d.ok, d.bad]), r });
  r = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,ks=[];for(let k=0;k<40;k++)ks.push('fp'+k,'ft'+k,'fw'+k);return {sch:ks.every(k=>!!ST.SCH[k]),zero:ks.every(k=>ST.get(k)===0)}})()`);
  T('ก2 ช่องเซฟของแปลงทั้ง 40 แปลงอยู่ในทะเบียนสถานะ ผู้เล่นใหม่ทุกแปลงว่าง', r.sch && r.zero, r);
  r = await A.ev(`(()=>{const F=${FM},D=${DS},W=${W1},o={};const R=W.reach();o.w1=F.FPT.filter(w=>w.z==='mw1').every(w=>!R.no.includes(w.n));
    ['mw2','mw3'].forEach(id=>{const z=D.ZM[id],NW=z.NW,seen=new Uint8Array(NW*z.NH),q=[z.arr[1]*NW+z.arr[0]];seen[q[0]]=1;
     while(q.length){const i=q.pop(),x=i%NW,y=(i/NW)|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(a=>{const u=x+a[0],v=y+a[1];if(u<0||v<0||u>=NW||v>=z.NH)return;const j=v*NW+u;if(!seen[j]&&W.WK[z.G[j]]){seen[j]=1;q.push(j)}})}
     o[id]=F.FPT.filter(w=>w.z===id).every(w=>seen[(w.y-z.Y0)*NW+(w.x-z.X0)]===1)});return o})()`);
  T('ก3 เดินจากจุดมาถึงของแต่ละย่านไปถึงทุกจุดของสวนผักใหม่ได้ (รื่นรมย์ แสงตะวัน สถานีรถไฟอยุธยา)', r.w1 && r.mw2 && r.mw3, r);
  r = await A.ev(`(()=>{const W=${W1},D=${DS},g=${JSON.stringify([G1, G2, G3].map(d => [d.X0 + d.P[0][0], d.Y0 + d.P[0][1] + 3]))};return [W.where(g[0][0],g[0][1]),D.where(g[1][0],g[1][1]),D.where(g[2][0],g[2][1])]})()`);
  T('ก4 เดินในสวนใหม่ เกมบอกที่อยู่ว่าอยู่ในสวนผักชุมชนนั้น', /^อยู่ที่สวนผักชุมชนรื่นรมย์ บนที่ดินว่างรอขาย ทางเดินกรวดระหว่างแปลงผักยกพื้น/.test(r[0]) && /สวนผักชุมชนแสงตะวัน ทางเดินหญ้าระหว่างแปลงผัก/.test(r[1]) && /สวนผักชุมชนสถานีรถไฟอยุธยา ทางเดินหญ้าระหว่างแปลงผัก/.test(r[2]), r);
  // ---------- ข สวนผักชุมชนรื่นรมย์ ครบรอบตั้งแต่ซื้อจนขาย ----------
  await playMode(A); await setGT(420);
  let y = await enter(G1, G1.SIGN); let s = await st();
  T('ข1 กด Enter ที่ป้ายสวนรื่นรมย์ ได้เมนูป้ายที่บอกชื่อและที่ตั้งของสวนนี้ และที่ตั้งของสวนทั้ง 4 แห่ง', s.mw === 'fgsg' && y.some(t => /^ป้ายสวนผักชุมชนรื่นรมย์ บนที่ดินว่างรอขาย ทางใต้ของตลาดนัดรื่นรมย์/.test(t)) && ['เกาะเมือง', 'รื่นรมย์', 'แสงตะวัน', 'สถานีรถไฟอยุธยา'].every(n => s.items.some(t => t.startsWith('สวนผักชุมชน' + n + ' อยู่'))), { y, it: s.items.slice(0, 6) });
  await playMode(A); y = await enter(G1, G1.AG); s = await st();
  T('ข2 7 โมงเช้า กด Enter ที่แผงเมล็ดพันธุ์ข้างทางเข้าสวนรื่นรมย์ เปิดเมนู แม่ค้าถามว่ารับอะไรดี', s.mw === 'fgag' && y.some(t => /^แผงเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำ แม่ค้าถามว่า รับอะไรดีค่ะ/.test(t)), y);
  y = await pk(/^บัวรดน้ำพลาสติก 8 ลิตร ใบละ 95 บาท/); y = y.concat(await pk(/^เมล็ดพันธุ์ผักกาดหอม ซองละ 35 บาท/)); s = await st();
  T('ข3 ซื้อบัวรดน้ำ 95 บาท และเมล็ดผักกาดหอม 35 บาท ที่แผงของสวนรื่นรมย์ เงินลดถูกต้อง', s.cash === 2870 && s.b.zgcan === 1 && s.b.zgslt === 3 && y.some(t => /^คุณซื้อบัวรดน้ำพลาสติก 8 ลิตร 1 ใบ/.test(t)) && y.some(t => /^คุณซื้อเมล็ดพันธุ์ผักกาดหอม 1 ซอง/.test(t)), { cash: s.cash, b: s.b, y });
  await playMode(A); y = await enter(G1, G1.P[0]); s = await st();
  T('ข4 กด Enter ที่แปลงที่ 1 ของสวนรื่นรมย์ ได้เมนูแปลงว่าง', s.mw === 'fgpl' && y.some(t => /^แปลงผักแปลงที่ 1 ว่างอยู่ เลือกเมล็ดที่จะหยอด/.test(t)), y);
  await sl(A); y = await pk(/^หยอดเมล็ดผักกาดหอม/); s = await st(); let sd = await sl(A);
  T('ข5 หยอดเมล็ดผักกาดหอมลงแปลงที่ 1 ของสวนรื่นรมย์ จดในช่องเซฟที่ 10 สวนอื่นไม่เปลี่ยน มีเสียงฉีกซองเมล็ด ไม่มีเสียงรดน้ำ', s.fp10 === 3 && s.ft10 > 1e12 && s.b.zgslt === 2 && allZero(s, 0, 9) && allZero(s, 11, 39) && sd.includes('g:mwbag') && !sd.includes('g:mwwater') && y.some(t => /^คุณฉีกซองแบ่งเมล็ดผักกาดหอมหยอดลงแปลงที่ 1 แล้วกลบดิน/.test(t)), { fp10: s.fp10, sd, y });
  await sl(A); y = await enter(G1, G1.TAP); s = await st(); sd = await sl(A);
  T('ข6 กด Enter ที่ก๊อกน้ำของสวนรื่นรมย์ เติมน้ำเต็มบัว มีเสียงเปิดก๊อกเติมบัว', s.fcn === 2 && sd.includes('g:mwtapf') && y.some(t => /^คุณเปิดก๊อกเติมน้ำจนเต็มบัว/.test(t)), { fcn: s.fcn, sd, y });
  y = await enter(G1, G1.P[0]); await sl(A); y = y.concat(await pk(/^รดน้ำ น้ำในบัวพอรดอีก 2 แปลง/)); s = await st(); sd = await sl(A);
  T('ข7 รดน้ำแปลงที่ 1 ของสวนรื่นรมย์ นับครั้งที่ 1 มีเสียงรดน้ำ', s.fp10 === 67 && s.fcn === 1 && s.fw10 > 1e12 && sd.includes('g:mwwater') && y.some(t => /^คุณรดน้ำผักกาดหอมในแปลงที่ 1 จนดินชุ่ม/.test(t)), { fp10: s.fp10, sd, y });
  y = await enter(G1, G1.P[0]); y = y.concat(await pk(/^ฟังสถานะทุกแปลงของคุณ/)); const y8 = await hearA(async () => { await step(G1, G1.P[0], 16); await sleep(1500) }, 300); s = await st();
  T('ข8 ฟังสถานะในสวนรื่นรมย์ บอกแปลงของสวนนี้และบอกว่าสวนอื่นยังไม่มีผัก เดินห่างขณะเมนูเปิด เมนูปิดเอง', y.some(t => /^แปลงผักของคุณในสวนผักชุมชนรื่นรมย์ แปลงที่ 1 ผักกาดหอม อายุ 0 วัน .* \/ สวนแห่งอื่นยังไม่มีผักของคุณ$/.test(t)) && s.mode !== 'menu' && y8.some(t => /^คุณเดินห่างออกมาแล้ว ปิดเมนู/.test(t)), { y, y8 });
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.ft10-=31*3600000;d.fw10-=31*3600000},true),1)`);
  y = await enter(G1, G1.P[0]); await sl(A); y = y.concat(await pk(/^เก็บผลผลิตผักกาดหอม ได้ 1 กิโลกรัม/)); s = await st(); sd = await sl(A);
  T('ข9 ผ่านไป 31 วัน เก็บผักกาดหอมในสวนรื่นรมย์ได้ 1 กิโลกรัม (รดน้ำครั้งเดียว) แปลงว่าง มีเสียงตัดผักและเสียงใส่ถุง', s.fp10 === 0 && s.ft10 === 0 && s.b.zgplt === 1 && sd.includes('g:mwmkcut') && sd.includes('g:mwbag') && y.some(t => /^คุณตัดผักกาดหอมในแปลงที่ 1 ได้ 1 กิโลกรัม/.test(t)), { b: s.b, sd, y });
  y = await enter(G1, G1.BY); s = await st(); const c9 = s.cash;
  T('ข10 กด Enter ที่แผงรับซื้อผักข้างทางเข้าสวนรื่นรมย์ ได้เมนูใบสั่งซื้อ 3 ใบและรายการขาย', s.mw === 'fgby' && s.items.filter(t => /^ใบที่ [123] /.test(t)).length === 3 && s.items.some(t => /^ขายผักกาดหอมทั้งหมด 1 กิโลกรัม กิโลกรัมละ 45 บาท/.test(t)), { y, it: s.items });
  y = await pk(/^ขายผักกาดหอมทั้งหมด 1 กิโลกรัม/); s = await st();
  T('ข11 ขายผักกาดหอม 1 กิโลกรัม ได้ 45 บาท ผักออกจากกระเป๋า', s.cash === c9 + 45 && !s.b.zgplt && y.some(t => /ได้เงิน 45 บาท/.test(t)), { cash: [c9, s.cash], y });
  // ---------- ค สวนผักชุมชนแสงตะวัน (ทางเข้าด้านใต้ ผังกลับเหนือใต้) ----------
  await playMode(A);
  T('ค1 สวนแสงตะวันทางเข้าอยู่ด้านใต้ แปลง 1 ถึง 5 อยู่แถวใกล้ทางเข้า ป้ายและแผงอยู่ริมทางเข้า', G2.P[0][1] === G2.G[3] - 12 && G2.P[5][1] === G2.G[3] - 32 && G2.SIGN[1] === G2.G[3] - 3 && G2.AG[1] === G2.G[3] - 3 && G2.TAP[1] === G2.G[3] - 4, { P: G2.P, G: G2.G });
  y = await enter(G2, G2.AG); y = y.concat(await pk(/^เมล็ดพันธุ์แตงกวา ซองละ 35 บาท/)); s = await st();
  T('ค2 ซื้อเมล็ดแตงกวาที่แผงข้างทางเข้าสวนแสงตะวัน', s.b.zgscu === 3 && y.some(t => /^คุณซื้อเมล็ดพันธุ์แตงกวา 1 ซอง/.test(t)), y);
  await playMode(A); y = await enter(G2, G2.P[0]); y = y.concat(await pk(/^หยอดเมล็ดแตงกวา/)); s = await st();
  T('ค3 หยอดเมล็ดแตงกวาลงแปลงที่ 1 ของสวนแสงตะวัน จดในช่องเซฟที่ 20 แปลงที่ 1 ของสวนรื่นรมย์ยังว่าง', s.fp20 === 7 && s.fp10 === 0 && s.fp0 === 0 && y.some(t => /^คุณฉีกซองแบ่งเมล็ดแตงกวาหยอดลงแปลงที่ 1 แล้วกลบดิน/.test(t)), { fp20: s.fp20, y });
  await sl(A); y = await enter(G2, G2.P[0]); y = y.concat(await pk(/^รดน้ำ น้ำในบัวพอรดอีก 1 แปลง/)); s = await st(); sd = await sl(A);
  T('ค4 รดน้ำแตงกวาในสวนแสงตะวันด้วยน้ำที่เหลือในบัว มีเสียงรดน้ำ', s.fp20 === 71 && s.fcn === 0 && sd.includes('g:mwwater'), { fp20: s.fp20, fcn: s.fcn, sd, y });
  await tpa(G2, G2.P[2], 3); await sleep(300); const tb = []; for (let i = 0; i < 8; i++) { const q = await hearA(() => key(A, 'Tab', 250), 400); q.forEach(t => tb.push(t)) }
  T('ค5 กด Tab ในสวนแสงตะวันเจอแปลงผักของสวนนี้', tb.some(t => /แปลงผักแปลงที่ \d+ สวนผักชุมชนแสงตะวัน/.test(t)), tb.slice(0, 8));
  r = await A.ev(`(()=>{const F=${FM},x0=S.x,y0=S.y,o={};o.a=F.sndNeed();S.y=${G2.Y0 + G2.G[1] - 80};o.b=F.sndNeed();S.x=x0;S.y=y0;return o})()`);
  T('ค6 ในสวนแสงตะวันเตรียมเสียงรดน้ำ เติมน้ำ และตัดผัก ห่างสวนไม่เตรียม', ['mwwater', 'mwtapf', 'mwmkcut', 'mwbill'].every(k => r.a.includes(k)) && r.b.length === 0, r);
  // ---------- ง สวนผักชุมชนสถานีรถไฟอยุธยา ----------
  await playMode(A); y = await enter(G3, G3.SIGN); s = await st();
  T('ง1 กด Enter ที่ป้ายสวนสถานีรถไฟอยุธยา ได้ชื่อและที่ตั้งของสวนนี้', s.mw === 'fgsg' && y.some(t => /^ป้ายสวนผักชุมชนสถานีรถไฟอยุธยา หัวมุมซอยสถานีรถไฟ 1 กับถนนหน้าสถานีรถไฟ/.test(t)), y);
  await playMode(A); y = await enter(G3, G3.AG); y = y.concat(await pk(/^เมล็ดพันธุ์ผักบุ้งจีน ซองละ 35 บาท/)); await playMode(A);
  y = await enter(G3, G3.P[9]); y = y.concat(await pk(/^หยอดเมล็ดผักบุ้งจีน/)); s = await st();
  T('ง2 ซื้อเมล็ดผักบุ้งจีนที่แผงของสวนสถานีรถไฟ หยอดลงแปลงที่ 10 จดในช่องเซฟที่ 39', s.fp39 === 1 && s.b.zgsmg === 2 && y.some(t => /^คุณฉีกซองแบ่งเมล็ดผักบุ้งจีนหยอดลงแปลงที่ 10 แล้วกลบดิน/.test(t)), { fp39: s.fp39, y });
  y = await enter(G3, G3.P[9]); y = y.concat(await pk(/^ฟังสถานะทุกแปลงของคุณ/)); await playMode(A);
  T('ง3 ฟังสถานะในสวนสถานีรถไฟ บอกแปลงที่ 10 ของสวนนี้ และสรุปว่าสวนแสงตะวันปลูกอยู่ 1 แปลง', y.some(t => /^แปลงผักของคุณในสวนผักชุมชนสถานีรถไฟอยุธยา .*แปลงที่ 10 ผักบุ้งจีน .* \/ สวนแห่งอื่น สวนผักชุมชนแสงตะวัน ปลูกอยู่ 1 แปลง$/.test(t)), y);
  await setGT(780); y = await enter(G3, G3.BY); s = await st();
  T('ง4 บ่ายโมงแผงรับซื้อผักของสวนสถานีรถไฟปิดแล้ว กด Enter เกมบอกเวลาเปิด ไม่เปิดเมนู', s.mode !== 'menu' && y.some(t => /^แผงรับซื้อผักจากสวนยังไม่เปิด/.test(t)), y);
  await setGT(480); const O = await A.ev(`(()=>{const d=${FM}.dayKey();return {d,L:${FM}.orders(d).map(o=>({n:o.n,o:o.c.o,q:o.q,pp:o.pp}))}})()`); const o0 = O.L[0];
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.bag[${JSON.stringify(o0.o)}]=Math.max(d.bag[${JSON.stringify(o0.o)}]|0,${o0.q})},true),1)`); s = await st(); const c5 = s.cash;
  y = await enter(G3, G3.BY); y = y.concat(await pk(/^ใบที่ 1 /)); s = await st();
  T('ง5 8 โมงเช้า ส่งผักตามใบสั่งที่ 1 ที่แผงรับซื้อของสวนสถานีรถไฟ ได้เงินตามใบสั่ง', s.cash === c5 + o0.q * o0.pp && s.fod === O.d && (s.fom & 1) === 1, { cash: [c5, s.cash], fom: s.fom, y });
  await playMode(A); y = await enter(G1, G1.BY); s = await st();
  T('ง6 ใบสั่งซื้อใช้ร่วมกันทุกสวน ไปที่แผงรับซื้อของสวนรื่นรมย์ ใบที่ 1 ขึ้นว่าส่งแล้ว', s.mw === 'fgby' && s.items.some(t => /^ใบที่ 1 .* ส่งแล้ว$/.test(t)), s.items);
  // ---------- จ ตัวกัน ตัวซ่อม เซฟเก่า ข่าว ----------
  await playMode(A); await tpa(G2, G2.SIGN, -2); await unlock();
  y = await hearA(async () => { r = await A.ev(`[${FM}.plant(0,0),${FM}.plant(30,0)]`) }, 500); s = await st();
  T('จ1 ยืนในสวนแสงตะวันแล้วสั่งหยอดเมล็ดในแปลงของสวนอื่น ทำไม่ได้ เกมบอกให้ไปที่สวนนั้น เมล็ดไม่ลด', r[0] === false && r[1] === false && s.fp0 === 0 && s.fp30 === 0 && s.b.zgsmg === 2 && y.some(t => /^ต้องยืนที่แปลงที่ 1 ของสวนผักชุมชนเกาะเมืองก่อน/.test(t)), { r, y });
  await tpa(G1, G1.SIGN); await unlock(); y = await hearA(async () => { r = await A.ev(`${FM}.buy('zgsmg')`) }, 400); s = await st();
  T('จ2 ยืนที่ป้ายสวนรื่นรมย์ (ไม่ได้ยืนที่แผง) สั่งซื้อเมล็ด ซื้อไม่ได้ เงินไม่ลด', r === false && s.b.zgsmg === 2 && y.some(t => /^ต้องยืนที่แผงเมล็ดพันธุ์/.test(t)), { r, y });
  const n1 = await srv();
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.fp25=15;d.ft25=${n1};d.fp33=2;d.ft33=${n1}+86400000;d.fw33=0},true),1)`);
  const before = await A.ev(`${FM}.plotsOk()`); await A.ev(`(window.__MW.run('fix'),1)`); await sleep(300); s = await st(); const after = await A.ev(`${FM}.plotsOk()`);
  T('จ3 ข้อมูลแปลงของสวนใหม่เสีย ตัวกันจับได้และซ่อม ชนิดผักเสียล้างแปลง เวลาล้ำอนาคตเริ่มนับใหม่โดยผักยังอยู่', before === false && after === true && s.fp25 === 0 && s.ft25 === 0 && s.fp33 === 2 && s.ft33 <= (await srv()) && s.ft33 > 1e12, { before, after, fp25: s.fp25, fp33: s.fp33, ft33: s.ft33 });
  r = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST;ST.tx(d=>{d.fp0=1;d.ft0=window.__MW.sys.time.sNow()},true);for(let k=10;k<40;k++){delete S.mw['fp'+k];delete S.mw['ft'+k];delete S.mw['fw'+k]}ST.audit(true);const o={fp0:S.mw.fp0,z:true};for(let k=10;k<40;k++)if(S.mw['fp'+k]!==0||S.mw['ft'+k]!==0||S.mw['fw'+k]!==0)o.z=false;return o})()`);
  T('จ4 เซฟของรอบ 257 ที่ยังไม่มีช่องของสวนใหม่ เปิดเกมแล้วได้ค่าเริ่มต้นศูนย์ ผักในสวนเกาะเมืองยังอยู่', r.fp0 === 1 && r.z, r);
  r = await A.ev(`(()=>{const N=typeof NEWS!=='undefined'&&Array.isArray(NEWS)?NEWS:[],a=N.find(n=>n&&n.gd==='r259'),b=N.find(n=>n&&n.gd==='r257');return {a:!!a,b:!!b,ord:!!a&&!!b&&a.id>b.id,ok:${FM}.newsOk(),len:a?a.b.length:0,want:${FM}.NB259.length,go:!!window.__GOPEN&&typeof window.__GOPEN.r259==='function'&&window.__GOPEN.r259===window.__GOPEN.r257}})()`);
  T('จ5 ข่าวรอบ 259 อยู่ในบันทึกการอัพเดท อยู่เหนือข่าวรอบ 257 และมีคู่มือละเอียดของรอบ 259 (B259-01)', r.a && r.b && r.ord && r.ok && r.go && r.len === r.want && r.len >= 6, r);
  await playMode(A); const hl = await health(), bs = badSay(ALL);
  const dg = await A.ev("(()=>{const is=[];(window.__R5DGH||[]).forEach((f,i)=>{try{f(is)}catch(e){is.push('ตัวตรวจตอนเริ่ม '+i+' พัง '+e.message)}});return is})()");/* รอบ 259: ตัวตรวจตอนเริ่มทุกตัว (จับ B259-01 ได้) คัดลอกจาก r237/t_priv237.js ข้อ ง2 */
  T('จบ1 ตัวกันทุกข้อผ่าน ตัวตรวจตอนเริ่มทุกตัวไม่ฟ้อง ไม่มีข้อผิดพลาดของระบบสวนผัก ตัวสร้างเมือง และย่านรื่นรมย์ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && Array.isArray(dg) && dg.length === 0 && bs.length === 0 && (await A.ev(`${FM}.FL.err`)) === 0, { hl, dg: dg.slice(0, 5), bs: bs.slice(0, 5) });
  await H.close(); process.exit(done('รอบ 259 สวนผักชุมชนทุกย่าน 33 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
