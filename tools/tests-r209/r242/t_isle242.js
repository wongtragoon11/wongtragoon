// รอบ 242: เกาะเมืองอยุธยา เรือข้ามฟาก โบราณสถาน ไหว้พระ สมุดสะสมตราประทับ รถตุ๊กตุ๊ก และสะพานปรีดี-ธำรง (ผู้บงการสั่ง 19 ธ.ค. 2569 01:55 ทำแล้วลงเว็บ)
// ใช้: node tools/tests-r209/r242/t_isle242.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กด Enter Tab และเลือกเมนูจริง ฟังข้อความที่ตัวอ่านหน้าจออ่าน เลื่อนเวลาเซิร์ฟเวอร์และนาฬิกาของเกม
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp, setv, tx, spy, rules, chk, badSay, sleep, L } = require('../r218/lib218');
const IS = 'window.__MW.sys.isle', DS = 'window.__MW.sys.dist';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r242/t_isle242.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['นักเที่ยวรอบสองสี่สอง', 'r242a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const Z = await A.ev(`(()=>{const M=${DS}.ZM,g=k=>[M[k].X0,M[k].Y0];return {Y:g('mw3'),I:g('mw4'),P:g('mwy1'),F:g('mwf1'),K:g('mwk1')}})()`);
  const tpa = (o, l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${o[0] + l},S.y=${o[1] + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const at = () => A.ev(`(()=>{const z=${DS}.here();return {z:z?z.id:'',l:z?S.x-z.X0:-1,t:z?S.y-z.Y0:-1}})()`);
  const st = () => A.ev(`(()=>{const I=${IS}.IL,ST=window.__MW.sys.state.ST,g=k=>ST.get(k);return {on:I.on,md:I.md,err:I.err,cash:g('cash'),ist:g('ist'),ifee:g('ifee'),idon:g('idon'),iwor:g('iwor'),ify:g('ify'),ifsp:g('ifsp'),itk:g('itk'),kl:${IS}.kLeft(),gf:I.gf,kick:I.kick,amb:window.__MW.ambF(),mw:mn?mn.mw:'',mode}})()`);
  const CY = await A.ev(`${IS}.FC`);
  const setU = async u => { const cur = await A.ev(`(((${IS}.srv()/1000)%${CY})+${CY})%${CY}`); const d = ((u - cur) % CY + CY) % CY; await L.clockOff(A, Math.round(d * 1000)); await sleep(400) };
  const setGT = async m => { const cur = await A.ev(`${IS}.mins()`); const d = ((m - cur) % 1440 + 1440) % 1440; await L.clockOff(A, Math.round(d * 2500)); await sleep(400) };/* 1 นาทีของเกม = 2.5 วินาทีจริง */
  const unlock = () => wait(A, `${IS}.IL.lock<=Date.now()`, 8000);
  const enter = async (o, l, t, ms) => { await tpa(o, l, t); await sleep(300); await unlock(); const y = await hearA(() => key(A, 'Enter', 400), ms || 900); await unlock(); return y };
  const menuP = async (o, l, t, re, ms) => { await tpa(o, l, t); await sleep(300); await unlock(); await menuAt(A); const y = await hearA(async () => { await pick(A, re) }, ms || 900); await unlock(); return y };
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.isle|0)+(window.__MW.E.dist|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 4), c: c.slice(0, 4), e } };
  await spy(A);
  // ---------- ก ตัวกัน ----------
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 1000); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=800;d.thi=800;d.ene=900');
  let r = await A.ev(`(()=>{const I=${IS},D=${DS},G=window.__MW.G;return {is:I.selfT(),ds:D.selfT(),ids:G.filter(q=>q.sys==='isle').map(q=>q.id),dup:G.length-new Set(G.map(q=>q.id)).size,zs:['mw4','mwy1','mwf1','mwk1'].map(k=>!!Z.find(z=>z.id===k))}})()`);
  T('ก1 ข้อทดสอบตัวเองของเกาะเมืองและตัวสร้างเมืองผ่าน ตัวกัน 9 ข้อ (รอบ 243 เพิ่ม is_news243 is_cpmenu) รหัสไม่ซ้ำ เขตใหม่ 4 เขตอยู่ในตารางเขต', r.is.length === 0 && r.ds.length === 0 && r.ids.length === 9 && r.dup === 0 && r.zs.every(Boolean), r);
  await setGT(600);
  // ---------- ข เรือข้ามฟาก ----------
  await setU(15); let y = await enter(Z.Y, 110, 300); let s = await st();
  T('ข1 เรืออยู่อีกฝั่ง กด Enter ที่ท่าเรือฝั่งสถานี เกมบอกว่าอีกนานเท่าไรเรือมา ไม่หักเงิน', s.on === 0 && s.cash === 1000 && y.some(t => /จะมาเทียบท่าฝั่งสถานีรถไฟอยุธยาในอีก/.test(t)), { y, s });
  await setU(1); y = await enter(Z.Y, 110, 300); s = await st(); let p = await at();
  T('ข2 เรือจอดอยู่ กด Enter จ่ายค่าเรือ 5 บาท ลงเรือ นั่งบนเรือ เกมบอกว่าเรือออกเมื่อไร', s.on === 1 && s.md === 'f' && s.cash === 995 && s.ifsp === 5 && p.z === 'mwf1' && y.some(t => /^เจ้าจ่ายค่าเรือ 5 บาท/.test(t)), { y, s, p });
  await playMode(A); await key(A, 'ArrowUp', 300); await key(A, 'ArrowRight', 300); p = await at(); s = await st();
  T('ข3 บนเรือเดินบนพื้นเรือได้ ยังอยู่บนเรือ', s.on === 1 && p.z === 'mwf1', { p, s });
  y = await hearA(async () => { await setU(11) ; await sleep(800) }, 300);
  T('ข4 เรือออกจากท่า เกมบอกว่าข้ามแม่น้ำป่าสัก', y.some(t => /^เรือออกจากท่าแล้ว/.test(t)), y);
  y = await hearA(async () => { await setU(20.5); await sleep(1200) }, 300); s = await st(); p = await at();
  T('ข5 ถึงฝั่งเกาะเมือง ขึ้นจากเรือมายืนริมแม่น้ำ นับเที่ยวเรือ', s.on === 0 && s.ify === 1 && p.z === 'mw4' && y.some(t => /^เรือเทียบท่าฝั่งเกาะเมืองอยุธยา/.test(t)), { y, s, p });
  await tpa(Z.I, 565, 300); await setU(25); await sleep(1500); const g1 = (await st()).gf; await tpa(Z.I, 300, 296); await sleep(1500); const g2 = (await st()).gf;
  T('ข6 ยืนที่ท่าเรือได้ยินเครื่องเรือที่จอดอยู่ เดินห่างออกไปเสียงหาย', g1 > .01 && g2 === 0, { g1, g2 });
  // ---------- ค ป้าย ตลาด สมุดสะสม ----------
  y = await enter(Z.I, 553, 296, 700); s = await st();
  T('ค1 ป้ายแผนที่เกาะเมือง กด Enter เปิดรายการผังของเกาะ', s.mode === 'menu' && s.mw === 'iysign', s);
  await tx(A, 'd.bag.phone=0'); y = await enter(Z.I, 500, 288); s = await st();
  T('ค2 ไม่มีโทรศัพท์ สแกนป้ายสะสมตราประทับไม่ได้ เกมบอกตรงๆ', s.ist === 0 && y.some(t => /ต้องใช้โทรศัพท์มือถือสแกน/.test(t)), { y, s });
  await tx(A, 'd.bag.phone=1'); y = await enter(Z.I, 500, 288); s = await st();
  T('ค3 มีโทรศัพท์ สแกนป้ายตลาดเจ้าพรหม ได้ตราประทับลงสมุดสะสม', s.ist === 64 && y.some(t => /ได้ตราประทับตลาดเจ้าพรหม/.test(t)), { y, s });
  // ---------- ง โบราณสถาน ----------
  y = await menuP(Z.I, 366, 290, /^ซื้อตั๋วเข้าชม 10 บาท/); s = await st(); p = await at();
  T('ง1 ช่องขายตั๋ววัดมหาธาตุ ซื้อตั๋ว 10 บาท เดินเข้าวัด อยู่ในเขตวัดมหาธาตุ', s.cash === 985 && s.ifee === 10 && p.z === 'mwy1' && p.l >= 5 && p.l < 155 && y.some(t => /^เจ้าจ่ายค่าเข้าชม 10 บาท/.test(t)), { y, s, p });
  await playMode(A); const tb = []; for (let i = 0; i < 7; i++) { const q = await hearA(() => key(A, 'Tab', 250), 400); q.forEach(t => tb.push(t)) }
  T('ง2 กด Tab ในวัดมหาธาตุเจอเฉพาะของในวัดนี้ ไม่เจอของวัดอื่น', tb.some(t => /วัดมหาธาตุ|พระเศียร/.test(t)) && !tb.some(t => /ราชบูรณะ|วัดพระราม|ศรีสรรเพชญ์|มงคลบพิตร/.test(t)), tb);
  y = await enter(Z.P, 80, 60, 700); s = await st();
  T('ง3 จุดฐานพระปรางค์ กด Enter เปิดประวัติจริง', s.mode === 'menu' && s.mw === 'iyhis', s);
  y = await menuP(Z.P, 125, 100, /^นั่งลงพนมมือไหว้พระเศียร/); s = await st();
  T('ง4 พระเศียรในรากต้นโพธิ์ นั่งลงไหว้ ศีรษะต่ำกว่าพระเศียร นับการไหว้', s.iwor === 1 && y.some(t => /ศีรษะต่ำกว่าพระเศียร/.test(t)), { y, s });
  y = await menuP(Z.P, 125, 100, /^ทำบุญใส่ตู้บริจาค 20 บาท/); s = await st();
  T('ง5 ทำบุญใส่ตู้ 20 บาท เงินหักถูก นับยอดทำบุญ', s.cash === 965 && s.idon === 20 && y.some(t => /หย่อนเงิน 20 บาท/.test(t)), { y, s });
  y = await enter(Z.P, 97, 146); s = await st();
  T('ง6 สแกนป้ายในวัดมหาธาตุ ได้ตราประทับเพิ่ม', s.ist === 65, { y, s });
  y = await enter(Z.P, 80, 152); s = await st(); p = await at();
  T('ง7 ทางออก กด Enter ออกมายืนบนทางเท้าหน้าทางเข้าวัด', p.z === 'mw4' && p.l === 366 && p.t === 291, { y, p });
  // ---------- จ เวลาปิด ----------
  await setGT(16 * 60 + 50); y = await menuP(Z.I, 245, 290, /^ซื้อตั๋วเข้าชม 10 บาท/); p = await at();
  y = await hearA(async () => { await setGT(18 * 60 + 5); await sleep(1500) }, 300);
  const y2 = await hearA(async () => { await sleep(21500) }, 300); p = await at(); s = await st();
  T('จ1 อยู่ในวัดราชบูรณะตอนปิด 18 นาฬิกา เจ้าหน้าที่เชิญออก แล้วพาออกมาส่งที่ทางออก', y.concat(y2).some(t => /^ถึงเวลาปิดแล้ว/.test(t)) && p.z === 'mw4' && p.l === 245 && s.kick === 1, { y, y2, p, s });
  y = await menuP(Z.I, 366, 290, /^ซื้อตั๋วเข้าชม 10 บาท/); s = await st();
  T('จ2 หลัง 17 นาฬิกาช่องขายตั๋วปิด ไม่หักเงิน', s.ifee === 20 && y.some(t => /^ช่องขายตั๋วปิดแล้ว/.test(t)), { y, s });
  await setGT(600);
  // ---------- ฉ วิหาร ----------
  y = await enter(Z.I, 151, 262); s = await st(); p = await at();
  T('ฉ1 ประตูวิหารพระมงคลบพิตร เข้าฟรี อยู่ในวิหาร เสียงข้างนอกเบาลงแบบในอาคาร', p.z === 'mwy1' && p.l >= 625 && s.cash === 955 && s.amb === .15 && y.some(t => /มงคลบพิตร/.test(t)), { y, s, p });
  y = await menuP(Z.P, 625 + 75, 74, /^กราบพระมงคลบพิตร 3 ครั้ง/); s = await st();
  T('ฉ2 กราบพระมงคลบพิตร นับการไหว้', s.iwor === 2, { y, s });
  await enter(Z.P, 625 + 75, 152);
  // ---------- ช รถตุ๊กตุ๊ก ----------
  y = await menuP(Z.I, 553, 306, /^เหมารถตุ๊กตุ๊ก 1 ชั่วโมง 200 บาท/); s = await st();
  T('ช1 เหมารถตุ๊กตุ๊ก 1 ชั่วโมง 200 บาท', s.cash === 755 && s.itk === 1 && s.kl > 140000 && y.some(t => /^เจ้าจ่าย 200 บาท เหมารถตุ๊กตุ๊ก/.test(t)), { y, s });
  y = await menuP(Z.I, 553, 306, /^ไปวัดพระราม/); s = await st(); p = await at();
  T('ช2 เลือกที่หมาย ขึ้นนั่งรถตุ๊กตุ๊ก', s.on === 1 && s.md === 'k' && p.z === 'mwk1' && y.some(t => /^เจ้าขึ้นนั่งเบาะหลังรถตุ๊กตุ๊ก/.test(t)), { y, s, p });
  y = await hearA(async () => { await L.clockOff(A, 26000); await sleep(1200) }, 300); s = await st(); p = await at();
  T('ช3 ถึงจุดจอดหน้าวัดพระราม ลงจากรถ คนขับจอดรอ', s.on === 0 && p.z === 'mw4' && p.l === 160 && p.t === 386 && y.some(t => /^รถตุ๊กตุ๊กจอดที่จุดจอดหน้าวัดพระราม/.test(t)), { y, s, p });
  y = await menuP(Z.I, 160, 386, /^ไปสถานีรถไฟอยุธยา/); await L.clockOff(A, 31000); await sleep(1200); p = await at();
  T('ช4 นั่งรถตุ๊กตุ๊กข้ามสะพานไปลานหน้าสถานีรถไฟ', p.z === 'mw3' && p.l === 375 && p.t === 320, { p, y });
  y = await hearA(async () => { await L.clockOff(A, 160000); await sleep(1500) }, 300); s = await st();
  T('ช5 ครบเวลาเหมา คนขับขอตัว', s.kl === 0 && y.some(t => /^ครบเวลาเหมารถตุ๊กตุ๊กแล้ว/.test(t)), { y, s });
  // ---------- ซ สะพาน และโทรศัพท์ ----------
  await setGT(23 * 60); y = await enter(Z.Y, 110, 300); s = await st();
  T('ซ1 กลางคืนเรือหยุด เกมบอกให้ไปทางสะพานหรือรถตุ๊กตุ๊ก ไม่หักเงิน', s.on === 0 && s.ifsp === 5 && y.some(t => /^เรือข้ามฟากหยุดให้บริการแล้ว/.test(t)), { y, s });
  y = await enter(Z.Y, 357, 552); p = await at();
  T('ซ2 เดินข้ามสะพานปรีดี-ธำรงไปเกาะเมืองได้ตอนกลางคืน ไม่เสียเงิน', p.z === 'mw4' && p.l === 536 && p.t === 471, { y, p });
  await playMode(A); await key(A, 'c', 600); s = await st(); y = await hearA(async () => { await pick(A, /^สมุดสะสมตราประทับสถานที่/) }, 900); const s2 = await st();
  T('ซ3 เมนูโทรศัพท์มีสมุดสะสมตราประทับ เปิดแล้วฟังสถิติของตัวเอง', s.mw === 'phone' && s2.mw === 'iybook' && y.some(t => /สะสมแล้ว 2 จาก 7 แห่ง/.test(t)), { s, s2, y });
  // ---------- จบ ----------
  await playMode(A); const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบใหม่ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN|null/.test(t)), { hl, bs });
  await H.close(); process.exit(done('รอบ 242 เกาะเมืองอยุธยา 30 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
