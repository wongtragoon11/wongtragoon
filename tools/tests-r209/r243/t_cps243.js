// รอบ 243: แผงขายของกินในตลาดเจ้าพรหม 7 แผง บนเกาะเมืองอยุธยา และบั๊ก B243-01 ประกาศฟ้ามืดเอ่ยชื่อย่านรื่นรมย์ (ผู้บงการสั่ง 19 ธ.ค. 2569 05:10 ทำต่อ ประหยัดให้ได้มากที่สุด)
// ใช้: node tools/tests-r209/r243/t_cps243.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กด Enter Tab และเลือกเมนูจริง ฟังข้อความที่ถูกอ่านออกไป
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, tp, setv, tx, spy, rules, chk, badSay, sleep, L } = require('../r218/lib218');
const IS = 'window.__MW.sys.isle', DS = 'window.__MW.sys.dist';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r243/t_cps243.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['นักชิมรอบสองสี่สาม', 'r243a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const I = await A.ev(`(()=>{const z=${DS}.ZM.mw4;return [z.X0,z.Y0]})()`);
  const tpa = (l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${I[0] + l},S.y=${I[1] + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const step = (l, t) => A.ev(`(posAllow(),S.x=${I[0] + l},S.y=${I[1] + t},posNote(),1)`);/* ย้ายตัวโดยไม่ปิดเมนู เหมือนเดินออกไปขณะเมนูเปิดอยู่ */
  const st = () => A.ev(`(()=>{const C=${IS}.IL,ST=window.__MW.sys.state.ST,b=ST.get('bag')||{};return {cash:ST.get('cash'),kamp:b.kamp|0,kakn:b.kakn|0,kens:b.kens|0,err:C.err,cpb:C.cpb,mw:mn?mn.mw:'',mode,items:mn&&Array.isArray(mn.items)?mn.items.map(x=>x&&x.t):[]}})()`);
  const setGT = async m => { const cur = await A.ev(`${IS}.mins()`); const d = ((m - cur) % 1440 + 1440) % 1440; await L.clockOff(A, Math.round(d * 2500)); await sleep(400) };/* 1 นาทีของเกม = 2.5 วินาทีจริง */
  const unlock = () => wait(A, `${IS}.IL.cpl<=Date.now()&&${IS}.IL.lock<=Date.now()`, 8000);
  const enter = async (l, t, ms) => { await tpa(l, t); await sleep(300); await unlock(); return hearA(() => key(A, 'Enter', 400), ms || 900) };
  const buy = async re => { await unlock(); return hearA(async () => { await pick(A, re) }, 900) };
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.isle|0)+(window.__MW.E.dist|0)+(window.__MW.E.market|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 4), c: c.slice(0, 4), e } };
  const PT = [[470, 246], [510, 246], [470, 256], [510, 256], [490, 266], [516, 286], [528, 286]];
  await spy(A);
  // ---------- ก ตัวกันและป้าย ----------
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 1000); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=800;d.thi=800;d.ene=900');
  let r = await A.ev(`(()=>{const D=${DS},Z=D.ZM.mw4,P=D.PTL.filter(w=>w.npc==='mwics');return {is:${IS}.selfT(),ds:D.selfT(),n:P.length,pos:P.map(w=>[w.sk,w.x-Z.X0,w.y-Z.Y0]),walk:P.every(w=>D.walkAt(w.x,w.y)),cps:${IS}.CPS.length,reg:${IS}.CPS.every(s=>s.it.every(id=>!!window.__MW.sys.state.ST.MWI[id]&&!!window.__MW.sys.life.FOOD[id]))}})()`);
  T('ก1 ข้อทดสอบตัวเองของเกาะเมืองและตัวสร้างเมืองผ่าน มีแผง 7 แผงอยู่บนช่องที่เดินได้ ของทุกชิ้นลงทะเบียนในกระเป๋าและตารางของกินแล้ว', r.is.length === 0 && r.ds.length === 0 && r.n === 7 && r.cps === 7 && r.walk && r.reg && PT.every((p, k) => r.pos.some(q => q[0] === k && q[1] === p[0] && q[2] === p[1])), r);
  await setGT(240); let y = await enter(450, 288, 700); let s = await st();
  T('ก2 ป้ายตลาดเจ้าพรหมบอกว่าแผงเปิดขายแล้ว และบอกเวลาเปิดของทุกแผง ไม่มีข้อความว่ายังไม่เปิดขาย', s.mw === 'iymkt' && s.items.some(t => /^เวลาเปิดของแผงในตลาดเจ้าพรหม แผงโจ๊ก/.test(t || '')) && s.items.some(t => /แผงขายของกิน 7 แผง/.test(t || '')) && !s.items.some(t => /ยังไม่เปิดขาย/.test(t || '')), s.items);
  // ---------- ข ซื้อของ ----------
  y = await enter(528, 286); s = await st();
  T('ข1 ตี 4 แผงหมูปิ้งยังไม่เปิด กด Enter เกมบอกเวลาเปิดและอีกนานเท่าไร ไม่เปิดเมนู ไม่หักเงิน', s.mode !== 'menu' && s.cash === 1000 && y.some(t => /^แผงหมูปิ้งและข้าวเหนียวยังไม่เปิด เปิดตั้งแต่ 5 นาฬิกา/.test(t)), { y, s });
  await setGT(420); y = await enter(528, 286); s = await st();
  T('ข2 7 โมงเช้า กด Enter ที่แผงหมูปิ้ง เปิดเมนูของแผง พ่อค้าถามว่ารับอะไรดี', s.mode === 'menu' && s.mw === 'iycs' && y.some(t => /แผงหมูปิ้งและข้าวเหนียว พ่อค้าถามว่า รับอะไรดีครับ/.test(t)) && s.items.some(t => /^หมูปิ้ง ไม้ละ 10 บาท/.test(t || '')), { y, s });
  y = await buy(/^หมูปิ้ง ไม้ละ 10 บาท/); s = await st();
  T('ข3 เลือกหมูปิ้ง จ่าย 10 บาท ของเข้ากระเป๋า เมนูยังเปิดอยู่ให้ซื้อเพิ่ม', s.cash === 990 && s.kamp === 1 && s.mw === 'iycs' && y.some(t => /^เจ้าซื้อหมูปิ้ง 1 ไม้ จ่ายเงินสด 10 บาท พ่อค้าใส่ถุงยื่นให้/.test(t)), { y, s });
  await unlock(); y = await hearA(async () => { r = await A.ev(`[${IS}.cpBuy(6,'kamp'),${IS}.cpBuy(6,'kamp')]`) }, 600); s = await st();
  T('ข4 กดซื้อซ้ำติดกันระหว่างคนขายทอนเงิน ได้ของครั้งเดียว หักเงินครั้งเดียว', r[0] === true && r[1] === false && s.cash === 980 && s.kamp === 2 && y.some(t => /กำลังทอนเงินและหยิบของให้อยู่/.test(t)), { y, s, r });
  y = await buy(/^ข้าวเหนียว ห่อละ 10 บาท/); s = await st();
  T('ข5 รอคนขายเสร็จแล้วซื้อข้าวเหนียวต่อได้ เงินหักถูก', s.cash === 970 && s.kakn === 1 && y.some(t => /^เจ้าซื้อข้าวเหนียว 1 ห่อ/.test(t)), { y, s });
  y = await hearA(async () => { await step(528, 276); await sleep(1200) }, 300); s = await st();
  T('ข6 เดินห่างจากแผงขณะเมนูเปิด เมนูปิดเอง เกมบอก', s.mode !== 'menu' && y.some(t => /^เจ้าอยู่ห่างจากแผงแล้ว ปิดเมนูของแผง/.test(t)), { y, s });
  await unlock(); y = await hearA(async () => { r = await A.ev(`${IS}.cpBuy(6,'kamp')`) }, 400); s = await st();
  T('ข7 อยู่ห่างแผงซื้อไม่ได้ ไม่หักเงิน', r === false && s.cash === 970 && s.kamp === 2 && y.some(t => /^ต้องยืนที่แผงหมูปิ้งและข้าวเหนียวก่อนจึงซื้อได้/.test(t)), { y, s, r });
  await setv(A, 'cash', 5); y = await enter(528, 286); y = await buy(/^ข้าวเหนียว ห่อละ 10 บาท/); s = await st();
  T('ข8 เงินสดไม่พอ เกมบอกราคาและที่ขาด ไม่ได้ของ', s.cash === 5 && s.kakn === 1 && y.some(t => /^เงินสดไม่พอ ข้าวเหนียว ราคา 10 บาท/.test(t)), { y, s });
  await setv(A, 'cash', 1000); await setGT(658); y = await enter(528, 286); const s0 = await st();
  y = await hearA(async () => { await L.clockOff(A, 7500); await sleep(500); await pick(A, /^หมูปิ้ง ไม้ละ 10 บาท/) }, 700); s = await st();
  T('ข9 เปิดเมนูก่อน 11 โมง พอเลย 11 โมงแผงเก็บร้าน ซื้อไม่ได้ เมนูปิด ไม่หักเงิน', s0.mw === 'iycs' && s.mode !== 'menu' && s.cash === 1000 && s.kamp === 2 && y.some(t => /^แผงหมูปิ้งและข้าวเหนียวเก็บร้านแล้ว/.test(t)), { y, s, s0 });
  // ---------- ค ทุกแผง ปุ่ม Tab ข่าว ----------
  await setGT(540); const nm = await A.ev(`${IS}.CPS.map(s=>s.n)`), ok = [];
  for (let k = 0; k < 7; k++) { y = await enter(PT[k][0], PT[k][1]); s = await st(); ok.push(s.mw === 'iycs' && y.some(t => t.indexOf(nm[k] + ' ') === 0) ? 1 : 0); await playMode(A) }
  T('ค1 9 โมงเช้าทั้ง 7 แผงเปิด กด Enter ที่แต่ละแผงได้เมนูของแผงนั้นถูกแผง', ok.every(v => v === 1), { ok, nm });
  y = await enter(470, 256); y = await buy(/^ก๋วยเตี๋ยวหมูน้ำใส ถ้วยละ 50 บาท/); s = await st();
  T('ค2 แผงก๋วยเตี๋ยว ซื้อก๋วยเตี๋ยวหมูน้ำใส 50 บาท ของเข้ากระเป๋า', s.kens === 1 && s.cash === 950 && y.some(t => /^เจ้าซื้อก๋วยเตี๋ยวหมูน้ำใส 1 ถ้วย/.test(t)), { y, s });
  await tpa(490, 268); await sleep(300); const tb = []; for (let i = 0; i < 6; i++) { const q = await hearA(() => key(A, 'Tab', 250), 400); q.forEach(t => tb.push(t)) }
  T('ค3 กด Tab ในตลาดเจอแผงขายของ', tb.some(t => /แผง.{2,40} ในตลาดเจ้าพรหม/.test(t)), tb.slice(0, 8));
  r = await A.ev(`(()=>{const N=typeof NEWS!=='undefined'&&Array.isArray(NEWS)?NEWS.find(n=>n&&n.gd==='r243'):null;return {n:!!N,ok:${IS}.newsOk243(),b:N?N.b.length:0}})()`);
  T('ค4 ข่าวรอบ 243 อยู่ในบันทึกการอัพเดทและเรียงถูกลำดับ', r.n && r.ok && r.b === 6, r);
  // ---------- ง บั๊ก B243-01 ประกาศฟ้ามืดไม่เอ่ยชื่อย่านรื่นรมย์ ----------
  await tpa(553, 296); await sleep(300); y = await hearA(async () => { await setGT(1079); await sleep(1500) }, 300);
  const y2 = await hearA(async () => { await L.clockOff(A, 5000); await sleep(1800) }, 300), tw = await A.ev(`window.__MW.sys.time.selfT()`);
  T('ง1 อยู่บนเกาะเมืองตอนฟ้ามืด เกมบอกแค่ ฟ้าเริ่มมืดแล้ว ไม่เอ่ยชื่อย่านรื่นรมย์หรือถนนเลียบเมือง', tw.length === 0 && y.concat(y2).some(t => t === 'ฟ้าเริ่มมืดแล้ว') && !y.concat(y2).some(t => /รื่นรมย์|เลียบเมือง/.test(t)), { y, y2, tw });
  // ---------- จบ ----------
  await playMode(A); const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบใหม่ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN|null/.test(t)), { hl, bs });
  await H.close(); process.exit(done('รอบ 243 แผงในตลาดเจ้าพรหม 17 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
