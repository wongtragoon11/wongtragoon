// รอบ 233: ตลาดนัดรื่นรมย์ อาหารริมทางของกรุงเทพฯ 14 แผง 77 อย่าง (ผู้บงการสั่ง 18 ธ.ค. 2569 03:15 ทำกรุงเทพฯ ให้สมบูรณ์แบบ มีที่ไปเยอะ มีอะไรทำเยอะ ห้ามมั่ว ห้ามมีบั๊ก)
// ใช้: node r233/t_market233.js ไฟล์เกม   ใช้เวลาราว 4 นาที ต้องได้ 33 ข้อ
// บทเรียนของชุดนี้: ตั้งกระเป๋าในข้อทดสอบต้องคงของติดตัวตั้งต้น (โทรศัพท์ กระเป๋าสตางค์ จาก ST.BAG0) ไม่อย่างนั้นตัวกัน ph_have ของระบบโทรศัพท์ฟ้องและเติมโทรศัพท์คืนกลางข้อทดสอบ ผลจะขึ้นกับจังหวะ
// ทดสอบแบบผู้เล่นจริงเท่าที่ทำได้: กด M Enter V Esc จริง เลือกรายการจากข้อความที่ตัวอ่านหน้าจออ่าน ฟังข้อความและเสียงที่เกมเล่นจริง ตั้งนาฬิกาของโลกปัจจุบัน (1 ชั่วโมงจริง = 1 วันในเกม) ด้วยการเลื่อนเวลาเซิร์ฟเวอร์จำลอง (ตัวช่วย clockOff ของรอบ 210)
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, pos, g, setv, tx, sl, rules, chk, badSay, walkM, sleep, J, L } = require('../r218/lib218');
const MK = 'window.__MW.sys.market', W0 = 'window.__MW.sys.world', LF = 'window.__MW.sys.life', STQ = 'window.__MW.sys.state.ST';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r233/t_market233.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ลูกค้าตลาดนัด', 'm233a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const unlock = () => wait(A, `!${MK}.MK.lock||${MK}.MK.lock<=Date.now()`, 6000);
  const at = async k => { const a = await A.ev(`${MK}.stRow(${J(k)})`); await tp(A, a[1], a[2]); await sleep(350) };
  const bag = async id => ((await g(A, 'bag')) || {})[id] | 0;
  const TMQ = 'window.__MW.sys.time', near = (v, x) => Math.abs(v - x) <= 4;
  // ตั้งนาฬิกาของโลกปัจจุบันเป็น ชั่วโมง:นาที ถัดไป (เลื่อนไปข้างหน้าเสมอ ไม่เกิน 1 ชั่วโมงจริงต่อครั้ง) นาฬิกาเดินต่อ 24 เท่าของเวลาจริง ข้อทดสอบจึงเทียบเฉพาะชั่วโมง
  const gclock = async (h, mi) => { const q = await A.ev(`(()=>{const T=${TMQ};return {p:T.parts(),r:T.RATE}})()`); const d = (((h * 3600 + mi * 60) - (q.p.h * 3600 + q.p.mi * 60 + q.p.s)) % 86400 + 86400) % 86400; await L.clockOff(A, Math.round(d * 1000 / q.r) + 50); await sleep(500); return A.ev(`${TMQ}.parts()`) };
  // ---------- ก แผนที่ ----------
  let r = await A.ev(`(()=>{const W=${W0},M=W.MKT,rc=W.reach();return {n:M.st.length,gr:M.st.every(a=>W.tileL(a[1],a[2])===W.T.GRAVEL),pts:M.st.every(a=>!!W.PT.find(w=>w.npc===a[0]&&w.x===W.X0+a[1]&&w.y===W.Y0+a[2])),ent:!!W.PT.find(w=>/^ทางเข้าตลาดนัดรื่นรมย์/.test(w.n)&&!w.npc),pocket:rc.pocket,no:rc.no,sum:W.SUM,walk:W.WALKN,sumOk:W.W9.sumOk,gap:window.__MW.run('all').filter(q=>/^w_/.test(q.id)).map(q=>q.id)}})()`);
  T('ก1 แผง 14 แผงเป็นจุดบนลานกรวดของที่ดินว่าง มีทางเข้าตลาดเป็นที่หมาย ทุกที่หมายเดินไปถึงได้ ไม่มีช่องถูกตัดขาด ตัวกันของแผนที่ผ่านทุกข้อ (รวมระยะห่างของจุดที่กด Enter ได้)', r.n === 14 && r.gr && r.pts && r.ent && r.pocket === 0 && r.no.length === 0 && r.gap.length === 0, r);
  T('ก2 กริดของย่านไม่เปลี่ยนจากรอบ 231 (ผลรวมตรวจกริดและจำนวนช่องที่เดินได้เท่าเดิม ตลาดไม่เพิ่มสิ่งกีดขวาง)', r.sum === 4220480241 && r.walk === 205576, { sum: r.sum, walk: r.walk });
  await tp(A, 300, 326); await sleep(500);
  let w = await walkM(A, /^ทางเข้าตลาดนัดรื่นรมย์/, 90000); let p = await pos(A);
  T('ก3 กด M เห็นทางเข้าตลาดนัดรื่นรมย์ เลือกแล้วเดินอัตโนมัติจากลานประตูมิติไปถึงทางเข้า', !w.err && p.l === 449 && p.t === 312, { w: w.err, p });
  await playMode(A); await key(A, 'm', 500); let m = await A.st();
  const stalls = (m.items || []).filter(t => /ตลาดนัดรื่นรมย์ \(กด Enter ซื้อ\)/.test(t));
  T('ก4 เมนูแผนที่ M ข้างนอกอาคารมีแผงของตลาดครบ 14 แผง', stalls.length === 14, { n: stalls.length, m: (m.items || []).length }); await playMode(A);
  let ck0 = await gclock(7, 2);
  let y = await hearA(async () => { for (let i = 0; i < 3; i++) { await A.ev('(S.f=DX.findIndex((v,i)=>v===0&&DY[i]===1),1)'); await key(A, 'ArrowUp', 300) } }, 900);
  T('ก5 เดินลงใต้เข้าตลาดด้วยปุ่มลูกศร เกมบอกว่าเดินเข้ามาในตลาดนัดรื่นรมย์และจำนวนแผงที่เปิดอยู่ (7 นาฬิกา เปิด 5 แผง)', ck0.h === 7 && y.some(t => /^เจ้าเดินเข้ามาในตลาดนัดรื่นรมย์/.test(t) && /ตอนนี้เปิดอยู่ 5 แผง/.test(t)) && badSay(y).length === 0, y);
  // ---------- ข ซื้อ กิน ดื่ม ----------
  await setv(A, 'cash', 500); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=300;d.thi=300;d.ene=500'); await at('mwmka'); await sl(A);
  m = await menuAt(A);
  T('ข1 ยืนที่แผงหมูปิ้ง กด Enter ได้เมนูของแผง หัวเมนูมีคำทักของแม่ค้า รายการบอกราคาและผลต่อร่างกาย', m.mode === 'menu' && /^แผงหมูปิ้งและข้าวเหนียว แม่ค้าถามว่า รับอะไรดีค่ะ/.test(m.t || '') && (m.items || []).some(t => t === 'หมูปิ้ง ไม้ละ 10 บาท อิ่มขึ้น 7') && (m.items || []).some(t => /^ข้าวเหนียว ห่อละ 10 บาท อิ่มขึ้น 15/.test(t)) && (m.items || []).length === 9, m);
  y = await hearA(async () => { r = await pick(A, /^หมูปิ้ง ไม้ละ/) }, 700); let s = await sl(A); m = await A.st();
  T('ข2 เลือกหมูปิ้ง จ่ายเงินสด 10 บาท ได้ของเข้ากระเป๋า ได้ยินเสียงเหรียญ เมนูยังเปิดอยู่', !r.err && await g(A, 'cash') === 490 && await bag('kamp') === 1 && y.some(t => /^เจ้าซื้อหมูปิ้ง 1 ไม้ จ่ายเงินสด 10 บาท แม่ค้าใส่ถุงยื่นให้ กล่าวว่า ขอบคุณค่ะ ในกระเป๋ามี 1 ไม้ เงินสดตอนนี้ 490 บาท/.test(t)) && s.includes('g:mwcoin') && m.mode === 'menu', { y, s, r: r.err });
  await A.ev(`(${MK}.MK.lock=Date.now()+1500,1)`);
  y = await hearA(async () => { await key(A, 'Enter', 250) }, 400);
  T('ข3 กด Enter ซ้ำทันทีระหว่างทอนเงิน ไม่ถูกหักเงิน เกมบอกให้รอ (กดรัวไม่ซื้อซ้อน เสียงไม่ทับกัน)', await g(A, 'cash') === 490 && await bag('kamp') === 1 && y.some(t => /กำลังทอนเงินและหยิบของให้อยู่/.test(t)), y);
  await unlock(); await sleep(200); await key(A, 'Enter', 400); await unlock(); await sleep(200); r = await pick(A, /^ข้าวเหนียว ห่อละ/); await sleep(300);
  T('ข4 รอทอนเงินเสร็จแล้วกด Enter ซื้อหมูปิ้งเพิ่มได้ และซื้อข้าวเหนียวได้ในเมนูเดิม', await bag('kamp') === 2 && await bag('kakn') === 1 && await g(A, 'cash') === 470, { c: await g(A, 'cash'), b: await g(A, 'bag') });
  await unlock(); await key(A, 'Escape', 400); m = await A.st(); await sl(A);
  y = await hearA(async () => { await key(A, 'v', 500); r = await pick(A, /^หมูปิ้ง 2 ไม้/) }, 3800); s = await sl(A);
  T('ข5 กด Esc ปิดเมนู กด V เลือกหมูปิ้ง กินได้ อิ่มขึ้น 7 คะแนน ได้ยินเสียงแกะห่อ เสียงเคี้ยว และเสียงกลืน', m.mode !== 'menu' && !r.err && await bag('kamp') === 1 && near(await g(A, 'hun'), 370) && y.some(t => /^เจ้ากินหมูปิ้ง อิ่มขึ้น 7/.test(t)) && s.includes('g:mwwrap') && s.some(n => /^r_eat_[12]$/.test(n)) && s.includes('g:mwgulp'), { y, s, r: r.err, h: await g(A, 'hun') });
  await playMode(A); await gclock(12, 2); await at('mwmka');
  y = await hearA(async () => { m = await menuAt(A) }, 500);
  T('ข6 เที่ยงวัน แผงหมูปิ้งปิดแล้ว กด Enter ไม่มีเมนู เกมบอกเวลาเปิด เวลาตอนนี้ อีกกี่นาทีจริงจะเปิด และแผงที่เปิดอยู่พร้อมทิศ', m.mode !== 'menu' && y.some(t => /^แผงหมูปิ้งและข้าวเหนียวยังไม่เปิด เปิดตั้งแต่ 5 นาฬิกา ถึง 10 นาฬิกา ตอนนี้เวลา 12 นาฬิกา \d+ นาที ตามนาฬิกาของโลกปัจจุบัน จะเปิดในอีกประมาณ 4[23] นาทีตามเวลาจริง แผงที่เปิดอยู่ตอนนี้ 9 แผง/.test(t) && /ร้านข้าวแกง ทางทิศใต้ ห่างประมาณ 10 ก้าว/.test(t)) && badSay(y).length === 0, y);
  await at('mwmki'); await sl(A); m = await menuAt(A); y = await hearA(async () => { r = await pick(A, /^ชาไทยโบราณเย็น แก้วละ 25 บาท/) }, 900); s = await sl(A);
  const need = await A.ev(`${MK}.sndNeed()`);
  T('ข7 แผงน้ำชง ซื้อชาไทยโบราณเย็น 25 บาท ได้ยินเสียงแบงก์และเหรียญ ระบบเสียงได้รับคำขอถอดรหัสเสียงแก้วน้ำแข็งและเสียงเงิน', !r.err && await bag('kict') === 1 && await g(A, 'cash') === 445 && s.some(n => /^i:mwbill#/.test(n)) && s.includes('g:mwcoin') && ['mwice', 'mwstraw', 'mwslurp', 'mwbill', 'mwcoin'].every(q => need.includes(q)), { y, s, need, m: m.t });
  await unlock(); await key(A, 'Escape', 400); await sleep(2500); await sl(A);
  y = await hearA(async () => { await key(A, 'v', 500); r = await pick(A, /^ชาไทยโบราณเย็น 1 แก้ว/) }, 5600); s = await sl(A);
  T('ข8 ดื่มชาไทยโบราณเย็นด้วยปุ่ม V ดับกระหาย 17 คะแนน ได้ยินน้ำแข็งกระทบแก้ว เสียบหลอด ดูด และดูดก้นแก้ว', !r.err && await bag('kict') === 0 && near(await g(A, 'thi'), 470) && near(await g(A, 'hun'), 450) && y.some(t => /^เจ้าดื่มชาไทยโบราณเย็น/.test(t)) && ['g:mwice', 'g:mwstraw', 'g:mwsip', 'g:mwslurp'].every(q => s.includes(q)), { y, s, t: await g(A, 'thi'), h: await g(A, 'hun') });
  await playMode(A); await gclock(4, 2); await at('mwmkn');
  y = await hearA(async () => { m = await menuAt(A) }, 500);
  T('ข9 ตี 4 ปิดทุกแผง ร้านข้าวต้มโต้รุ่งบอกว่ายังไม่เปิด และบอกว่าแผงแรกเปิด 5 นาฬิกาในอีกกี่นาทีจริง', m.mode !== 'menu' && y.some(t => /^ร้านข้าวต้มโต้รุ่งยังไม่เปิด เปิดตั้งแต่ 18 นาฬิกา ถึง 4 นาฬิกาของวันถัดไป ตอนนี้เวลา 4 นาฬิกา \d+ นาที ตามนาฬิกาของโลกปัจจุบัน จะเปิดในอีกประมาณ 3[45] นาทีตามเวลาจริง ตอนนี้ปิดทุกแผง แผงแรกของเช้าวันใหม่เปิด 5 นาฬิกา จะเปิดในอีกประมาณ [23] นาทีตามเวลาจริง$/.test(t)), y);
  await gclock(23, 2); await tx(A, 'd.hun=200;d.thi=200'); await sl(A);
  m = await menuAt(A); y = await hearA(async () => { r = await pick(A, /^ข้าวต้มหมู ถ้วยละ 45 บาท/) }, 900);
  T('ข10 5 ทุ่ม ร้านข้าวต้มโต้รุ่งเปิด (เวลาเปิดข้ามเที่ยงคืน) ซื้อข้าวต้มหมู 45 บาทได้', m.mode === 'menu' && /^ร้านข้าวต้มโต้รุ่ง แม่ค้าถามว่า รับอะไรดีค่ะ/.test(m.t || '') && !r.err && await bag('knkm') === 1 && await g(A, 'cash') === 400, { y, t: m.t });
  await unlock(); await key(A, 'Escape', 400); await sleep(1800); await sl(A);
  y = await hearA(async () => { await key(A, 'v', 500); r = await pick(A, /^ข้าวต้มหมู 1 ถ้วย/) }, 4200); s = await sl(A);
  T('ข11 กินข้าวต้มหมู อิ่มขึ้น 30 ดับกระหาย 8 ได้ยินเสียงเปิดกล่องและเสียงช้อน', !r.err && near(await g(A, 'hun'), 500) && near(await g(A, 'thi'), 280) && s.includes('g:mwbox') && s.includes('g:mwspoon') && y.some(t => /^เจ้ากินข้าวต้มหมู อิ่มขึ้น 30 ดับกระหาย 8/.test(t)), { y, s });
  // ---------- ค ข้อกันพลาด ----------
  await playMode(A); await setv(A, 'cash', 30); m = await menuAt(A); y = await hearA(async () => { r = await pick(A, /^ข้าวต้มปลา ถ้วยละ 60 บาท/) }, 500);
  T('ค1 เงินสดไม่พอ ไม่ได้ของ ไม่ถูกหักเงิน เกมบอกว่าขาดอีกเท่าไร', await g(A, 'cash') === 30 && await bag('knkp') === 0 && y.some(t => /^เงินสดไม่พอ ข้าวต้มปลา ราคา 60 บาท เจ้ามีเงินสด 30 บาท ขาดอีก 30 บาท/.test(t)), y);
  await playMode(A); await gclock(12, 2); await setv(A, 'cash', 500); await tx(A, 'd.bag=Object.assign(window.__MW.sys.state.ST.BAG0(),{kict:5})'); await at('mwmki'); m = await menuAt(A);
  y = await hearA(async () => { r = await pick(A, /^ชาไทยโบราณเย็น แก้วละ/) }, 500);
  T('ค2 ถือชาไทยโบราณเย็นครบ 5 แก้วแล้ว ซื้อเพิ่มไม่ได้ ไม่ถูกหักเงิน', await g(A, 'cash') === 500 && await bag('kict') === 5 && y.some(t => /^เจ้าถือชาไทยโบราณเย็นได้ไม่เกิน 5 แก้ว ในกระเป๋ามีอยู่แล้ว 5 แก้ว ดื่มก่อนแล้วค่อยซื้อเพิ่ม กด V/.test(t)), y);
  await tx(A, `const b=${STQ}.BAG0();Object.keys(${STQ}.MWI).filter(k=>!/^k[a-n]/.test(k)).forEach(k=>{if(Object.keys(b).length<60&&!(k in b))b[k]=1});d.bag=b`);
  y = await hearA(async () => { r = await pick(A, /^โอเลี้ยง แก้วละ/) }, 500);
  T('ค3 กระเป๋ามีของครบ 60 ชนิด ซื้อของชนิดใหม่ไม่ได้ ไม่ถูกหักเงิน', Object.keys(await g(A, 'bag')).length === 60 && await g(A, 'cash') === 500 && y.some(t => /^กระเป๋าของเจ้าใส่ของได้ไม่เกิน 60 ชนิด/.test(t)), y);
  await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0()'); await gclock(22, 2);
  y = await hearA(async () => { r = await pick(A, /^โอเลี้ยง แก้วละ/) }, 600); m = await A.st();
  T('ค4 เปิดเมนูค้างไว้จนแผงเก็บร้าน (22 นาฬิกา) กดซื้อไม่ได้ ไม่ถูกหักเงิน เมนูปิดและเกมบอกว่าปิดเมนู', await g(A, 'cash') === 500 && await bag('kiol') === 0 && m.mode !== 'menu' && y.some(t => /^แผงน้ำชงและน้ำผลไม้ปั่นเก็บร้านแล้ว เปิดตั้งแต่ 6 นาฬิกา ถึง 22 นาฬิกา ตอนนี้เวลา 22 นาฬิกา \d+ นาที ตามนาฬิกาของโลกปัจจุบัน ปิดเมนู/.test(t)), { y, mode: m.mode });
  await gclock(12, 2); await tp(A, 449, 330); await sleep(300);
  y = await hearA(async () => { r = await A.ev(`${MK}.buy('mwmki','kiol')`) }, 400);
  T('ค5 ยืนห่างแผงเกิน 2.6 ก้าว สั่งซื้อไม่ได้ (กันเมนูค้างแล้วเดินหนี หรือสั่งจากที่ไกล)', r === false && await g(A, 'cash') === 500 && y.some(t => /^ต้องยืนที่แผงน้ำชงและน้ำผลไม้ปั่นก่อนจึงซื้อได้ แผงอยู่ทางตะวันออกเฉียงเหนือ ห่างประมาณ 11 ก้าว/.test(t)), y);
  r = await A.ev(`[${MK}.buy('mwmki','kamp'),${MK}.buy('mwmkz','kamp'),${MK}.buy('mwmka','rice'),${MK}.buy('mwmka',null)]`);
  T('ค6 สั่งซื้อของที่แผงนั้นไม่ได้ขาย แผงที่ไม่มี หรือของที่ไม่มีในตลาด ถูกปฏิเสธเงียบๆ ไม่ผิดพลาด', r.every(v => v === false) && await g(A, 'cash') === 500 && Object.keys((await g(A, 'bag')) || {}).filter(k => /^k[a-n]/.test(k)).length === 0, { r, cash: await g(A, 'cash'), bag: await g(A, 'bag') });
  // ---------- ง ของทั้ง 77 อย่าง และตารางของระบบอื่น ----------
  r = await A.ev(`(()=>{const M=${MK},L9=${LF},ST=${STQ},bad=[];let n=0;M.IT.forEach(q=>{const c=M.ITM[q[0]];ST.tx(d=>{d.bag=ST.BAG0();d.bag[c.id]=1;d.hun=100;d.thi=200;d.ene=100},true);const ok=L9.eat(c.id);const h=ST.get('hun'),t=ST.get('thi'),e=ST.get('ene'),b=ST.get('bag')||{};
    if(ok!==true||h!==100+c.h||t!==200+c.t||e!==100+c.e||(b[c.id]|0)!==0)bad.push(c.id+' '+ok+' '+h+' '+t+' '+e);else n++});ST.tx(d=>{d.bag=ST.BAG0();d.hun=500;d.thi=500;d.ene=500},true);return {n,bad}})()`);
  T('ง1 ของทั้ง 77 อย่างกินหรือดื่มได้จริงผ่านระบบชีวิตประจำวันเดิม ค่าอิ่ม น้ำ และความสดชื่นเปลี่ยนตรงตามตาราง ของหมดจากกระเป๋า', r.n === 77 && r.bad.length === 0, r);
  await sleep(600); await playMode(A);
  r = await A.ev(`(()=>{const M=${MK},S9=window.__MW.sys.shop,G9=window.__MW.sys.goods,ST=${STQ};return {st:M.SL.length,it:M.IT.length,per:M.SL.map(s=>s.it.length).join(','),noShop:M.IT.every(q=>!S9.PROD[q[0]]&&!G9.CAT[q[0]]),merged:G9.merged().length,gself:G9.selfT().length,ord:G9.ORD.length,sself:S9.selfT?S9.selfT().length:0,aud:ST.audit(false),reg:M.regOk()}})()`);
  T('ง2 ตลาดมี 14 แผง 136 อย่าง (รอบ 253 เพิ่ม 59 อย่าง) ของของตลาดไม่ปนเข้าร้านสะดวกซื้อและตารางสินค้ากลาง (447 อย่างตามรอบ 253 ตัวตรวจของตารางสินค้ากลางและร้านสะดวกซื้อผ่าน)', r.st === 14 && r.it === 136 && r.per === '7,8,10,7,10,12,7,12,12,12,12,11,8,9' && r.noShop && r.merged === 0 && r.gself === 0 && r.ord === 447 && r.sself === 0 && r.reg, r);
  r = await A.ev(`(()=>{const M=${MK},ST=${STQ},L9=${LF};delete ST.MWI.kamp;delete L9.FOOD.kict;delete L9.EATQ.knkm;const a=M.regOk();const f=window.__MW.G.find(q=>q.id==='mk_reg');f.fix();return {a,b:M.regOk(),n:ST.MWI.kamp&&ST.MWI.kamp.n,cup:L9.FOOD.kict&&L9.FOOD.kict.cup,q:L9.EATQ.knkm&&L9.EATQ.knkm.sp}})()`);
  T('ง3 ตัวกัน mk_reg: ของของตลาดหายจากตารางกระเป๋าหรือตารางของกิน ตัวกันจับได้และตัวซ่อมลงทะเบียนคืนครบ', r.a === false && r.b === true && r.n === 'หมูปิ้ง' && r.cup === 1 && r.q === 1, r);
  r = await A.ev(`(()=>{const M=${MK};const o={};for(let h=0;h<24;h++)o[h]=M.SL.filter(s=>M.openAt(s,h)).length;return o})()`);
  T('ง4 จำนวนแผงที่เปิดในแต่ละชั่วโมงตรงตามตารางเวลา (ตี 4 ไม่มีแผงเปิด ชั่วโมงอื่นเปิดอย่างน้อย 1 แผง สูงสุด 10 แผง)', J(Object.values(r)) === J([1, 1, 1, 1, 0, 2, 5, 5, 5, 6, 8, 9, 9, 9, 8, 8, 9, 9, 10, 10, 8, 6, 1, 1]), r);
  // เซฟและเข้าเกมใหม่: ของของตลาดในกระเป๋าต้องอยู่ครบ (ไม่มีช่องเซฟใหม่)
  await tx(A, 'd.bag=Object.assign(window.__MW.sys.state.ST.BAG0(),{kamp:3,kict:2,knkm:1});d.cash=321');
  r = await A.ev(`(()=>{const ST=${STQ};const v={bag:{kamp:3,kict:2,knkm:1,kzzz:4}};return {ok:ST.audit(false),fix:JSON.stringify(ST.bagFix?ST.bagFix(v.bag):null)}})()`);
  T('ง5 ของของตลาดในกระเป๋าผ่านตัวตรวจข้อมูลก่อนบันทึก (ไม่มีช่องเซฟใหม่ เซฟเก่าใช้ได้)', r.ok === 0, r);
  // ---------- จ ข่าว คู่มือ และจบ ----------
  await wait(A, `${MK}.newsOk233()`, 12000);
  r = await A.ev(`(()=>{const M=${MK};const n=NEWS.find(x=>x&&x.gd==='r233'),o=NEWS.find(x=>x&&x.gd==='r230');const top=NEWS.slice().sort((a,b)=>b.id-a.id).filter(n=>{const m9=/^r(\\d{3})/.exec(String(n&&n.gd||''));return !m9||+m9[1]<=234})[0];/* รอบ 238: ไม่นับข่าวของรอบหลังรอบ 234 (เกมถูก ข้อทดสอบเดิมผูกกับว่ารอบ 234 เป็นรอบล่าสุด) */return {has:!!n,above:!!n&&!!o&&n.id>o.id,top:top&&top.gd,b:n?n.b.length:0,g:Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===M.TT233&&x[1].length===6),go:typeof window.__GOPEN.r233}})()`);
  T('จ1 ข่าว F5 ของรอบ 233 อยู่เหนือข่าวรอบ 230 (ข่าวบนสุดคือรอบ 234 เสียงของตลาด) มี 7 บรรทัด คู่มือ U มีหัวข้อตลาดนัดรื่นรมย์ 6 เรื่อง', r.has && r.above && r.top === 'r234' && r.b === 7 && r.g && r.go === 'function', r);
  y = await hearA(async () => { await A.ev('(window.__GOPEN.r233(),1)'); await sleep(400) }, 300); m = await A.st();
  T('จ2 เปิดคู่มือตลาดนัดรื่นรมย์ได้ มี 6 เรื่องกับปุ่มกลับคู่มือเกม', m.mode === 'menu' && /^คู่มือ ตลาดนัดรื่นรมย์ รอบ 233/.test(m.t || '') && (m.items || []).length === 7, m); await playMode(A);
  // ออกจากโลกปัจจุบันตอนเมนูแผงเปิดอยู่: เมนูต้องปิด
  await gclock(12, 2); await at('mwmki'); m = await menuAt(A); const before = m.mode;
  y = await hearA(async () => { await A.ev(`(posAllow(),S.x=${W0}.X0+300,S.y=${W0}.Y0+326,posNote(),1)`); await sleep(1500) }, 300); m = await A.st();
  T('จ3 เมนูของแผงเปิดอยู่แล้วตัวละครถูกพาออกนอกตลาด เมนูปิดเองและเกมบอกว่าปิดเมนูของแผง (ไม่มีเมนูซื้อของค้างนอกตลาด)', before === 'menu' && m.mode !== 'menu' && y.some(t => /^เจ้าอยู่ห่างจากแผงแล้ว ปิดเมนูของแผง/.test(t)), { before, after: m.mode, y });
  r = await A.ev(`({self:${MK}.selfT(),err:${MK}.MK.err,deny:${MK}.MK.deny,buy:${MK}.MK.buy,spent:${MK}.MK.spent,need:window.__MW.NEED.length,sys:Object.keys(window.__MW.sys).length})`);
  T('จ4 ข้อทดสอบตัวเองของตลาดนัดผ่าน ระบบตลาดไม่ผิดพลาด ระบบของโลกปัจจุบันลงทะเบียนครบ 25 ระบบ', r.self.length === 0 && r.err === 0 && r.need === r.sys && r.need >= 25 && r.buy === 5 && r.spent === 100, r);
  T('จ5 ข้อความที่เกมพูดตลอดการทดสอบไม่มีค่าเสียและคำต้องห้าม', badSay(ALL).length === 0, badSay(ALL));
  await L.clockReal(A); await sleep(800);
  r = await rules(A); const ck = await chk(A);
  T('จ6 จบการทดสอบ: ตัวกันทุกข้อของโลกปัจจุบันผ่าน ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดของระบบ', r.bad.length === 0 && r.err === 0 && ck.length === 0, { r, ck });
  await H.close(); process.exit(done('รอบ 233 ตลาดนัดรื่นรมย์ 33 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
