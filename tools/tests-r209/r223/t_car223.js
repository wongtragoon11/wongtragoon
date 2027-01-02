// รอบ 223: ร้านเช่ารถรื่นรมย์ ปั๊มน้ำมัน และรถยนต์ที่ผู้เล่นขับเอง (ผู้บงการสั่ง 12 ธ.ค. 2569 17:31)
// ใช้: node r223/t_car223.js ไฟล์เกม   ใช้เวลาราว 8 นาที
// ทดสอบแบบผู้เล่นจริงเท่าที่ทำได้: เดินด้วยเมนู M กด Enter ตัวเลข ลูกศร Esc จริง เลือกรายการจากข้อความที่ตัวอ่านหน้าจออ่าน ฟังข้อความและเสียงที่เกมเล่น
// สองเครื่อง: ผู้เล่น B ยืนใกล้รถของ A ตรวจว่าได้ยินเสียงเครื่องรถยนต์ของ A
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, pos, g, tx, sl, ac, rules, chk, badSay, walkM, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', W0 = 'window.__MW.sys.world', TF = 'window.__MW.sys.traffic';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r223/t_car223.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนเช่ารถ', 'c223a@test.x'], ['คนยืนข้างถนน', 'c223b@test.x']]); const A = X[0], B = X[1];
  const GH = await A.ev('!!(window.__MW.sys.car&&window.__MW.sys.car.gOk)');/* รอบ 229: รถทะลุได้ทุกอย่างยกเว้นอาคาร ข้อที่ตรวจว่ารถติดสิ่งกีดขวางรับแบบใหม่ (ตรวจแบบใหม่ใน r229/t_ghost229.js) */
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {has:C.has,on:C.on,eng:C.eng,g:C.g,h:C.h,x:C.x-12000,y:C.y-40000,v:C.v,rpm:C.rpm,f:C.f,win:C.win,wp:C.wp,auto:C.auto,t:C.t,e:C.e,sx:S.x-12000,sy:S.y-40000,ev:${CR}.EV.v?[${CR}.EV.v.n,${CR}.EV.v.bus]:null,cab:HOOK.cabinState()}})()`);
  const sNow = () => A.ev('window.__MW.sys.time.sNow()');
  const tick = ms => sleep(ms || 300);
  // รอบ 223 ส่วนที่ 2: รถทุกคันอยู่ในหมวดรถยนต์ของเมนู M (กด M เลือกหมวด แล้วเลือกรถ)
  const walkCar = async (P, re, ms) => { await playMode(P); await key(P, 'm', 500); const r0 = await pick(P, /^หมวดรถยนต์ในย่าน/); if (r0.err) return r0; await sleep(300); const r = await pick(P, re); if (r.err) return r; await wait(P, '!walk', ms || 60000); await sleep(500); r.p = await pos(P); return r };
  // ---------- ก ผัง แผนที่ และป้ายที่ดิน ----------
  let r = await A.ev(`(()=>{const W=${W0},T=W.T,t=(l,y)=>W.tileL(l,y);const rc=W.reach();return {fence:t(462,330)===T.FENCE&&t(537,330)===T.FENCE&&t(500,349)===T.FENCE&&t(480,310)===T.FENCE,open:t(470,310)===T.PLAZA&&t(528,311)===T.PLAZA,plaza:t(472,338)===T.PLAZA,isl:t(484,320)===T.FIXT&&t(501,323)===T.FIXT,
    off:t(519,316)===T.BLDG&&t(519,320)===T.COUNTER&&t(519,321)===T.PLAZA,side:t(470,307)===T.SIDE,
    car:[W.carL(472,338),W.carL(470,307),W.carL(300,288),W.carL(470,300),W.carL(300,240),W.carL(470,288),W.carL(470,297),W.carL(401,312),W.carL(150,400),W.carL(484,320)],road:[W.roadL(472,338),W.roadL(470,307),W.roadL(300,288),W.roadL(470,300),W.roadL(300,240),W.roadL(470,288),W.roadL(470,297),W.roadL(401,312),W.roadL(150,400),W.roadL(484,320)],pocket:rc.pocket,no:rc.no,lot:window.__MW.sys.econ.lotSign()}})()`);
  T('ก1 ร้านเช่ารถเป็นลานในรั้วจริง ช่องเปิดรั้วทางรถ 2 ทาง เกาะตู้จ่ายน้ำมัน สำนักงานและเคาน์เตอร์ ทุกช่องที่เดินได้ไปถึงจากจุดมาถึง', r.fence && r.open && r.plaza && r.isl && r.off && r.side && r.pocket === 0 && r.no.length === 0, r);
  // รอบ 224 (ผู้บงการสั่ง 13 ธ.ค. 2569 "ไปได้ทุกที่"): carL = ทุกพื้นกลางแจ้ง ทางเท้า ลานร้านกาแฟ และสวนจึงเป็นจริง ความหมายเดิม (ทางรถหลัก) ย้ายไปเป็น roadL ตรวจทั้งสองแบบ
  T('ก2 รถขับได้ทุกพื้นกลางแจ้ง (รอบ 224) ยกเว้นเกาะกลางและเกาะตู้น้ำมัน ทางรถหลัก (roadL) ยังเป็นเฉพาะถนน ทางม้าลาย ลานร้าน และทางรถข้ามทางเท้า', J(r.car) === J([true, true, true, true, true, true, false, true, true, false]) && J(r.road) === J([true, true, true, true, true, false, false, false, false, false]), { car: r.car, road: r.road });
  T('ก3 ป้ายขายที่ดินหักแปลงร้านเช่ารถแล้ว เหลือ 47 ไร่ 1 งาน 64 ตารางวา', /47 ไร่ 1 งาน 64 ตารางวา/.test(r.lot), r.lot);
  await tp(A, 470, 300); await tp(B, 300, 326); await sleep(800);
  let w = await walkM(A, /^เคาน์เตอร์ร้านเช่ารถรื่นรมย์/, 60000); let p = await pos(A);
  T('ก4 กด M เห็นเคาน์เตอร์ร้านเช่ารถ เลือกแล้วเดินอัตโนมัติไปถึงหน้าเคาน์เตอร์ (ข้ามถนนที่ทางม้าลาย หยุดห่างไม่เกิน 2 ก้าวแบบจุดที่กด Enter)', !w.err && Math.max(Math.abs(p.l - 519), Math.abs(p.t - 321)) <= 2 && p.t >= 321, { w: w.err, p });
  // ---------- ข เช่ารถ ----------
  await tx(A, 'd.cash=100;d.crT=0;d.crE=0;d.crN=0;d.crB=0;d.crQ=0');
  let m = await menuAt(A);
  const prices = (m.items || []).map(t => (/วันละ ([\d,]+) บาท/.exec(t || '') || [])[1]).filter(Boolean).map(s => +s.replace(/,/g, ''));
  T('ข1 กด Enter ที่เคาน์เตอร์ เมนูมีรถ 17 คัน (รอบ 402 เพิ่ม 8 คัน รอบ 249 เพิ่มรถกระบะ รถอเนกประสงค์ รถบัสเล็ก) ราคาเรียงจากถูกไปแพง บอกความหรูและความเร็วสูงสุด มีเงื่อนไข วิธีขับ ที่มาของราคา', /^เคาน์เตอร์ร้านเช่ารถรื่นรมย์/.test(m.t || '') && J(prices) === J([250, 280, 420, 500, 560, 600, 640, 700, 900, 1000, 1200, 1350, 1500, 1800, 2000, 2200, 2600]) && m.items.some(t => /^ฟังเงื่อนไขการเช่า/.test(t)) && m.items.some(t => /^ฟังที่มาของราคา/.test(t)) && m.items.every(t => !/วันละ/.test(t) || /ความหรู \d ดาว เร็วสุด \d+ กิโลเมตรต่อชั่วโมง/.test(t)), m);
  let y = await hearA(() => pick(A, /^ฟังที่มาของราคา/), 300);
  T('ข2 ที่มาของราคาบอกราคาเช่าจริงในกรุงเทพฯ และราคาน้ำมันจริง', y.some(t => /Yaris วันละ 1,200 บาท/.test(t) && /38\.19/.test(t) && /39\.34/.test(t)), y);
  await pick(A, /^รถเก๋งเล็ก/); y = await hearA(() => pick(A, /^ฟังรายละเอียดรถ/), 300);
  T('ข3 รายละเอียดรถบอกความเร็วสูงสุดของเกียร์ 1 ถึง 4 ขนาด น้ำหนัก ที่นั่ง อัตราเร่ง ถังน้ำมัน และที่มาของเสียง', y.some(t => /เกียร์ 1 เร็วสุด 40 เกียร์ 2 เร็วสุด 70 เกียร์ 3 เร็วสุด 105 เกียร์ 4 เร็วสุด 150/.test(t) && /ยาว 4 เมตร กว้าง 2 เมตร/.test(t) && /ราว 12\.5 วินาที/.test(t) && /Doğan SLX/.test(t)), y);
  y = await hearA(() => pick(A, /^เช่า 1 วัน/), 400); let c = await cs();
  T('ข4 เงินสดไม่พอ เช่าไม่ได้ เกมบอกว่าขาดอีกเท่าไร เงินไม่ถูกหัก', !c.has && (await g(A, 'cash')) === 100 && y.some(t => /^เงินสดไม่พอ .*ขาดอีก 150 บาท/.test(t)), { c, y });
  await tx(A, 'd.cash=5000'); await menuAt(A); await pick(A, /^รถเก๋งเล็ก/); await sl(A); await ac(A);
  const t0 = await sNow(); y = await hearA(() => pick(A, /^เช่า 1 วัน/), 600); c = await cs();
  r = await A.ev(`({cash:window.__MW.sys.state.ST.get('cash'),crT:window.__MW.sys.state.ST.get('crT'),crE:window.__MW.sys.state.ST.get('crE'),crN:window.__MW.sys.state.ST.get('crN'),crB:window.__MW.sys.state.ST.get('crB'),crF:window.__MW.sys.state.ST.get('crF'),pt:W.filter(w=>w.crv).map(w=>w.n)})`);
  T('ข5 เช่ารถเก๋งเล็ก จ่าย 250 บาท ได้รถที่จุดรับรถ เวลาเช่า 24 ชั่วโมงจริงตามเวลาเซิร์ฟเวอร์ น้ำมันเต็มถัง ลงเซฟ มีจุดรถเช่าของเจ้าในแผนที่', c.has && r.cash === 4750 && r.crT === 1 && Math.abs(r.crE - t0 - 86400000) < 60000 && r.crN === 1 && r.crB === 250 && r.crF === 500 && c.x === 472 && c.y === 338 && r.pt.length === 1 && y.some(t => /^เช่ารถเก๋งเล็ก.* 1 วัน จ่ายเงินสด 250 บาท/.test(t)), { c, r, y });
  await menuAt(A); await pick(A, /^รถหรู/); y = await hearA(() => pick(A, /^เช่า 1 วัน/), 300);
  T('ข6 เช่าได้ครั้งละคันเดียว เช่าคันที่สองไม่ได้ เงินไม่ถูกหัก', (await g(A, 'cash')) === 4750 && y.some(t => /เช่าได้ครั้งละ 1 คัน/.test(t)), y);
  // ---------- ค ขึ้นรถ สตาร์ท เกียร์ ขับ ----------
  await playMode(A); w = await walkCar(A, /^รถเช่าของเจ้า/, 40000); await sl(A); await ac(A);
  y = await hearA(() => key(A, 'Enter', 1200), 200); c = await cs(); let L = await A.ev('window.__AC.slice()'); let S9 = await A.ev('window.__SL.slice()');
  T('ค1 กด M เลือกหมวดรถยนต์ แล้วเลือกรถเช่าของเจ้า เดินไปถึงข้างรถ กด Enter เปิดประตูขึ้นนั่งที่คนขับ ปิดประตู คนรอบตัวได้ยินประตู ห้องโดยสารเปิดตัวกรองเสียงข้างนอก', !w.err && c.on && c.sx === 472 && c.sy === 338 && c.cab.on === 1 && Math.abs(c.cab.g - .32) < .02 && c.cab.lp === 1100 && L.includes('mwrcdo') && L.includes('mwrcdc') && S9.includes('r_lncdc_1') && y.some(t => /^นั่งในที่นั่งคนขับ รถเก๋งเล็ก/.test(t)), { w: w.err, c, L, S9, y });
  T('ค2 เกมบอกวิธีขับครั้งแรก และจุดรถเช่าในแผนที่หายไปตอนนั่งในรถ', y.some(t => /กด 3 สตาร์ทเครื่อง/.test(t)) && (await A.ev('W.filter(w=>w.crv).length')) === 0, y);
  await sl(A); await ac(A); y = await hearA(() => key(A, 'Digit3', 300)); await sleep(4300); c = await cs(); L = await A.ev('window.__AC.slice()'); S9 = await A.ev('window.__SL.slice()');
  T('ค3 กด 3 สตาร์ทเครื่อง ได้ยินเสียงสตาร์ทในรถของคันนี้ คนรอบตัวได้ยินเสียงสตาร์ทนอกรถ แล้วเสียงเครื่องเดินเบาในห้องโดยสารดังต่อ ส่งเสียงเครื่องให้คนรอบตัว', c.eng && S9.includes('r_lnc0s_1') && L.includes('mwrcs0') && c.ev && c.ev[0] === 'r_lnc0i_1' && c.ev[1] === 'skill' && L.some(x => /^cr0\d$/.test(x)) && y.some(t => /^สตาร์ทเครื่อง เกียร์ว่าง/.test(t)), { c, L, S9, y });
  const r0 = c.rpm; await A.page.keyboard.down('ArrowUp'); await sleep(450); c = await cs(); await A.page.keyboard.up('ArrowUp');
  await sleep(1800); const c0 = await cs();
  T('ค4 เกียร์ว่างกดค้างลูกศรขึ้น รอบเครื่องไต่ขึ้น รถไม่วิ่ง ปล่อยปุ่มแล้วรอบค่อยๆ ลงหาเดินเบา', c.rpm > r0 + 400 && c.v === 0 && c.sy === 338 && c0.rpm < c.rpm - 300, { r0, c, c0 });
  await sleep(1500); y = await hearA(() => key(A, 'Digit1', 300));
  T('ค5 กด 1 เข้าเกียร์ 1 เกมบอกความเร็วสูงสุดของเกียร์นี้', y.some(t => /^เกียร์ 1 เร็วสุด 40 กิโลเมตรต่อชั่วโมง/.test(t)), y);
  await key(A, 'ArrowUp', 200); let mx = 0; const t1 = Date.now(); let stopped = false;
  while (Date.now() - t1 < 25000) { c = await cs(); mx = Math.max(mx, c.v * 3.6); if (Date.now() - t1 > 2500 && c.v === 0) { stopped = true; break } await sleep(150) }
  y = ALL.slice(-12); c = await cs();
  // รอบ 224: ในลานจำกัด 20 ทางรถข้ามทางเท้าจำกัด 15 กิโลเมตรต่อชั่วโมง (ความเร็วตามพื้น) ช่วงถนนก่อนเกาะกลางสั้น รถจึงเร็วสุดราว 20 (เดิมเกิน 20)
  T('ค6 เหยียบคันเร่งเกียร์ 1 รถออกจากลาน ผ่านช่องเปิดรั้วและทางรถข้ามทางเท้าลงถนน ไม่เกิน 40 กิโลเมตรต่อชั่วโมง (รอบ 224 ในลานไม่เกิน 20) ระบบเบรกฉุกเฉินหยุดรถก่อนเกาะกลางถนนหรือก่อนรถคันอื่น', GH ? (c.sy < 338 && c.sx === 472) : (stopped && mx >= 15 && mx <= 41 && c.sy < 338 && c.sy >= 300 && c.sx === 472), { mx, c });
  r = await A.ev(`(()=>{const C=${CR},W=${W0};return C.body().every(q=>{const p=W.loc(q[0],q[1]);return p&&W.carL(p[0],p[1])})})()`);
  T('ค7 ทุกช่องของตัวรถอยู่บนช่องที่รถขับได้ตลอด', r === true || GH, r);
  // ตรวจรถคันอื่นไม่ทับตัวรถของเรา 6 วินาที
  let over = 0; for (let i = 0; i < 12; i++) { over += await A.ev(`${CR}.body().filter(q=>!!${TF}.occ(q[0],q[1],1)).length`); await sleep(500) }
  T('ค8 รถจอดอยู่บนถนน รถคันอื่นของจราจรไม่วิ่งทับตัวรถของเรา (หยุดก่อนถึงเหมือนหยุดให้คน)', over === 0, over);
  // ---------- ทดสอบเกียร์บนถนนซอยยาว 580 เมตร (เลือกซอยที่มีรถน้อยที่สุดตอนนี้) ย้ายรถไปต้นซอยฝั่งตะวันออก หันไปตะวันตก ----------
  const row9 = await A.ev(`(()=>{const T=${TF},rows=[35,105,175,245];let best=rows[0],bn=1e9;rows.forEach(r=>{const n=T.V.filter(u=>Math.abs(u.y-40000-r)<=4&&u.x-12000>=250).length;if(n<bn){bn=n;best=r}});return best})()`);
  await A.ev(`(()=>{const C=${CR}.C;C.x=12000+588;C.y=40000+${row9};C.h=6;C.tr=[[C.x,C.y,6]];C.v=0;C.th=0;C.br=0;C.g=1;posAllow();S.x=C.x;S.y=C.y;S.f=6;posNote();return 1})()`);
  await key(A, 'ArrowUp', 200); let tg = Date.now(); while (Date.now() - tg < 9000 && (await cs()).v * 3.6 < 38) await sleep(150);
  c = await cs(); const rpm1 = c.rpm, v1 = c.v * 3.6; y = await hearA(() => key(A, 'Digit1', 250)); await sleep(250); const c2 = await cs();
  T('ค9 เกียร์ 1 วิ่งได้เกือบ 40 กิโลเมตรต่อชั่วโมง เข้าเกียร์ 2 แล้วรอบเครื่องตกตามอัตราทด แล้วเร่งต่อ', v1 >= 36 && v1 <= 41 && c2.g === 2 && c2.rpm < rpm1 - 600 && y.some(t => /^เกียร์ 2 เร็วสุด 70/.test(t)), { v1, rpm1, c2, y });
  tg = Date.now(); while (Date.now() - tg < 9000 && (await cs()).v * 3.6 < 60) await sleep(150);
  await key(A, 'Digit1', 300); tg = Date.now(); while (Date.now() - tg < 9000 && (await cs()).v * 3.6 < 72) await sleep(150); c = await cs();
  y = await hearA(() => key(A, 'Digit2', 300)); const c3 = await cs();
  T('ค10 วิ่งเร็วกว่าเกียร์ 2 รับได้ (เกิน 70) กด 2 ลดเกียร์ไม่ได้ เกมบอกให้ชะลอก่อน', c.v * 3.6 > 71 && c3.g === 3 && y.some(t => /เร็วเกินกว่าเกียร์ 2จะรับได้/.test(t)), { v: c.v * 3.6, c3, y });
  y = await hearA(() => key(A, 'ArrowRight', 300)); const c4 = await cs();
  T('ค11 วิ่งเร็วเกินความเร็วเลี้ยว ลูกศรขวาคือเปลี่ยนเลนทีละ 1 ช่อง ไม่หักเลี้ยว 90 องศา', c4.h === 6 && (c4.sy === c3.sy - 1 || y.some(t => /เปลี่ยนเลนไปขวาไม่ได้/.test(t))) && y.some(t => /เปลี่ยนเลนไปขวา/.test(t)), { c3, c4, y });
  y = await hearA(() => key(A, 'ArrowDown', 300)); tg = Date.now(); while (Date.now() - tg < 9000 && (await cs()).v > 0) await sleep(150); c = await cs();
  T('ค12 ลูกศรลงเบรกจนหยุด (ไม่หยุดทันที รถไหลไปตามระยะเบรก)', c.v === 0 && y.some(t => /^เบรก/.test(t)), { c, y });
  await key(A, 'Digit2', 250); await key(A, 'Digit2', 250); y = await hearA(() => key(A, 'ArrowLeft', 300)); c = await cs();
  T('ค13 ความเร็วต่ำ ลูกศรซ้ายเลี้ยว 90 องศา มีเสียงไฟเลี้ยว หัวรถหันไปทิศใต้ (เลี้ยวซ้ายจากทิศตะวันตก)', c.h === 4 && y.some(t => /^เลี้ยวซ้าย หันไปทางใต้/.test(t)) || y.some(t => /^เลี้ยวซ้ายไม่ได้ ติด/.test(t)), { c, y });
  // ---------- กระจก หน้าปัด แตร ----------
  await sl(A); await ac(A); y = await hearA(() => key(A, 'Digit5', 300)); await sleep(4600); c = await cs(); L = await A.ev('window.__AC.slice()'); S9 = await A.ev('window.__SL.slice()');
  T('ค14 กด 5 เปิดกระจก ได้ยินกระจกไฟฟ้าเลื่อนลง เสียงข้างนอกกลับมาเกือบเท่าข้างนอกรถ ไม่ตัดเสียงแหลม คนรอบตัวได้ยิน', c.win === 1 && c.wp === 1 && c.cab.on === 1 && c.cab.lp === 0 && c.cab.g > .9 && S9.includes('r_lncwd_1') && L.includes('mwrcwd') && y.some(t => /^เปิดกระจก/.test(t)), { c, L, S9, y });
  y = await hearA(() => key(A, 'Digit5', 300)); await sleep(4800); c = await cs();
  T('ค15 กด 5 อีกครั้งปิดกระจก ในรถเงียบลงเหมือนเดิม', c.win === 0 && c.wp === 0 && Math.abs(c.cab.g - .32) < .02 && c.cab.lp === 1100 && y.some(t => /^ปิดกระจก/.test(t)), { c, y });
  y = await hearA(() => key(A, 'Digit6', 300));
  T('ค16 กด 6 ฟังหน้าปัด ความเร็ว รอบเครื่อง น้ำมัน ระยะที่วิ่งได้ กระจก และเวลาเช่าที่เหลือ', y.some(t => /ความเร็ว 0 กิโลเมตรต่อชั่วโมง รอบเครื่อง .* น้ำมันแก๊สโซฮอล์ 95 \d+ เปอร์เซ็นต์ .*กระจกปิด .*เวลาเช่าเหลือ 23 ชั่วโมง/.test(t)), y);
  await sl(A); await ac(A); await key(A, 'Digit4', 400); L = await A.ev('window.__AC.slice()'); S9 = await A.ev('window.__SL.slice()');
  T('ค17 กด 4 บีบแตร ได้ยินแตรรถเก๋ง คนรอบตัวได้ยิน', S9.includes('r_mwthorn_1') && L.includes('mwthorn'), { L, S9 });
  // ---------- ง ลงรถ ขึ้นรถ เสียงเครื่องจากข้างนอก คนอื่นได้ยิน ----------
  await A.ev(`(()=>{const C=${CR}.C;C.x=12000+480;C.y=40000+330;C.h=0;C.tr=[[C.x,C.y,0]];C.v=0;posAllow();S.x=C.x;S.y=C.y;S.f=0;posNote();${CR}.ptSync();return 1})()`);
  await tp(B, 484, 333); await sleep(2500); const rvB = await B.ev(`${CR}.RV.size`);
  T('ง1 ผู้เล่นอีกคนยืนใกล้รถที่ติดเครื่อง ได้ยินเสียงเครื่องรถยนต์ของเราตามระยะ', rvB >= 1, rvB);
  await ac(A); y = await hearA(() => key(A, 'Escape', 1300)); c = await cs(); L = await A.ev('window.__AC.slice()');
  T('ง2 กด Esc ลงจากรถ เครื่องยังติด เสียงเครื่องเปลี่ยนเป็นเสียงนอกรถที่ตำแหน่งรถ ตัวกรองห้องโดยสารปิด ยืนข้างประตูคนขับ มีจุดรถในแผนที่', !c.on && c.eng && c.ev && c.ev[0] === 'r_lnc0e_1' && c.ev[1] === 'amb' && c.cab.on === 0 && c.sx === 481 && c.sy === 330 && L.includes('mwrcdo') && (await A.ev('W.filter(w=>w.crv).length')) === 1 && y.some(t => /^ลงจากรถแล้ว เครื่องยังติดอยู่/.test(t)), { c, L, y });
  await playMode(A); await A.ev('(S.f=6,1)'); y = await hearA(() => key(A, 'ArrowUp', 400)); p = await pos(A);
  T('ง3 เดินชนตัวรถเช่าของตัวเอง ทะลุไม่ได้ เกมบอกว่าชนรถเช่าของเจ้า', p.l === 481 && y.some(t => /^ชนรถเช่าของเจ้า/.test(t)), { p, y });
  y = await hearA(() => key(A, 'Enter', 1200)); c = await cs();
  T('ง4 ยืนข้างรถกด Enter ขึ้นรถอีกครั้ง เครื่องยังติดอยู่', c.on && c.eng && y.some(t => /เครื่องติดอยู่/.test(t)), { c, y });
  await ac(A); y = await hearA(() => key(A, 'Enter', 1400)); c = await cs(); L = await A.ev('window.__AC.slice()');
  T('ง5 ในรถกด Enter ดับเครื่องแล้วลงจากรถ เสียงดับเครื่องให้คนรอบตัว เสียงเครื่องเงียบ', !c.on && !c.eng && !c.ev && L.includes('mwrcp0') && L.includes('crx') && y.some(t => /^ดับเครื่องแล้ว ลงจากรถแล้ว/.test(t)), { c, L, y });
  // ---------- จ น้ำมัน หมดเวลา เซฟ ----------
  await A.ev(`(()=>{const C=${CR}.C;C.x=12000+488;C.y=40000+322;C.h=0;C.tr=[[C.x,C.y,0]];C.f=10;C.eng=0;${CR}.ptSync();return 1})()`);
  await tx(A, 'd.cash=5000'); await tp(A, 486, 320); m = await menuAt(A);
  T('จ1 ยืนที่ตู้จ่ายน้ำมัน กด Enter เมนูบอกชนิดน้ำมันของรถ ราคาลิตรละ 38.19 บาท และเติมเต็มถังกี่ลิตรกี่บาท', /^ตู้จ่ายน้ำมัน แก๊สโซฮอล์ 95 ลิตรละ 38\.19 บาท/.test(m.t || '') && m.items[0] === 'เติมเต็มถัง อีก 40.0 ลิตร ราว 1,528 บาท', m);
  await ac(A); y = await hearA(() => pick(A, /^เติมเต็มถัง/), 400); c = await cs(); L = await A.ev('window.__AC.slice()');
  T('จ2 เติมเต็มถัง จ่าย 1,528 บาท น้ำมันเต็ม ลงยอดค่าน้ำมัน คนรอบตัวได้ยินเสียงเติม', (await g(A, 'cash')) === 3472 && Math.abs(c.f - 50) < .01 && (await g(A, 'crQ')) === 1528 && L.includes('mwrcfu') && y.some(t => /เติมแก๊สโซฮอล์ 95 40\.0 ลิตร .*รวม 1,528 บาท/.test(t)), { c, L, y });
  await tp(A, 489, 323); await playMode(A); await key(A, 'Enter', 1300); await key(A, 'Digit3', 400); await sleep(4300);
  await sl(A); y = await hearA(async () => { await A.ev(`(${CR}.C.f=4,${CR}.C.lowT=0,1)`); await sleep(600) }); S9 = await A.ev('window.__SL.slice()');
  T('จ3 น้ำมันเหลือไม่ถึง 10 เปอร์เซ็นต์ ได้ยินเสียงเตือนและเกมบอก', S9.includes('r_lnclf_1') && y.some(t => /^น้ำมันใกล้หมด เหลือ 8 เปอร์เซ็นต์/.test(t)), { S9, y });
  y = await hearA(async () => { await A.ev(`(${CR}.C.f=.0001,1)`); await sleep(600) }); c = await cs();
  T('จ4 น้ำมันหมด เครื่องดับเอง สตาร์ทไม่ติด', !c.eng && y.some(t => /^น้ำมันหมด เครื่องดับ/.test(t)), { c, y });
  y = await hearA(() => key(A, 'Digit3', 400)); c = await cs();
  T('จ5 น้ำมันหมดกด 3 สตาร์ทไม่ติด', !c.eng && y.some(t => /^น้ำมันหมด สตาร์ทไม่ติด/.test(t)), { c, y });
  await A.ev(`(${CR}.C.f=30,1)`); await key(A, 'Escape', 1300);
  r = await A.ev(`(()=>{const C=${CR};C.svPut(1,1);const s={x:C.C.x,y:C.C.y,h:C.C.h,f:Math.round(C.C.f*10),t:C.C.t,e:C.C.e};C.C.has=0;C.ptSync();const ok=C.svLoad();return {ok,s,n:{x:C.C.x,y:C.C.y,h:C.C.h,f:Math.round(C.C.f*10),t:C.C.t,e:C.C.e,has:C.C.has}}})()`);
  T('จ6 ข้อมูลรถในเซฟ อ่านกลับได้ครบ ชนิดรถ ตำแหน่ง ทิศ น้ำมัน เวลาหมดสัญญา', r.ok && r.n.has === 1 && r.n.x === r.s.x && r.n.y === r.s.y && r.n.h === r.s.h && r.n.f === r.s.f && r.n.t === r.s.t && r.n.e === r.s.e, r);
  y = await hearA(async () => { await A.ev(`(${CR}.C.e=window.__MW.sys.time.sNow()+50000,${CR}.C.warn=0,1)`); await sleep(1200) });
  T('จ7 ใกล้หมดสัญญา เตือนครั้งเดียวว่าอีก 1 นาที ไม่พูดซ้อน 1 ชั่วโมงและ 10 นาที', y.filter(t => /^สัญญาเช่า/.test(t)).length === 1 && y.some(t => /จะหมดในอีก 1 นาที/.test(t)), y);
  y = await hearA(async () => { await A.ev(`(${CR}.C.e=window.__MW.sys.time.sNow()-10,1)`); await sleep(1200) }); c = await cs();
  T('จ8 หมดสัญญา บริษัทรับรถคืนเอง รถหายไป เซฟล้างข้อมูลรถ จุดรถในแผนที่หายไป', !c.has && (await g(A, 'crT')) === 0 && (await A.ev('W.filter(w=>w.crv).length')) === 0 && y.some(t => /^หมดเวลาเช่ารถเก๋งเล็ก.*แล้ว บริษัทรับรถคืนเรียบร้อย/.test(t)), { c, y });
  // ---------- ฉ คืนรถ และรถบรรทุกขับอัตโนมัติ ----------
  await tx(A, 'd.cash=20000'); await tp(A, 519, 321); await menuAt(A); await pick(A, /^รถเก๋งขนาดกลาง/); await pick(A, /^เช่า 1 วัน/); await sleep(300);
  await menuAt(A); y = await hearA(() => pick(A, /^คืนรถ/), 300); c = await cs();
  T('ฉ1 คืนรถที่เคาน์เตอร์ (รถจอดในลาน) รถหายไป ไม่คืนเงินค่าเช่า', !c.has && (await g(A, 'cash')) === 19580 && y.some(t => /^คืนรถเก๋งขนาดกลาง.*แล้ว/.test(t)), { c, y });
  await menuAt(A); await pick(A, /^รถบรรทุกหกล้อ/); await pick(A, /^เช่า 1 วัน/); await sleep(300);
  r = await A.ev(`(()=>{const C=${CR},W=${W0};const b=C.body();return {n:b.length,ok:b.every(q=>{const p=W.loc(q[0],q[1]);return p&&W.carL(p[0],p[1])}),xs:[Math.min(...b.map(q=>q[0]))-12000,Math.max(...b.map(q=>q[0]))-12000],ys:[Math.min(...b.map(q=>q[1]))-40000,Math.max(...b.map(q=>q[1]))-40000]}})()`);
  T('ฉ2 รถบรรทุกหกล้อกินที่ 8 คูณ 3 ช่อง (ยาว 8 เมตร กว้าง 3 เมตร) จอดในลานได้ทั้งคัน', r.n === 24 && r.ok && r.xs[1] - r.xs[0] === 2 && r.ys[1] - r.ys[0] === 7, r);
  await walkCar(A, /^รถเช่าของเจ้า/, 40000); await key(A, 'Enter', 1300); await key(A, 'Digit3', 300); await sleep(4300);
  const goalCafe = await A.ev(`(()=>{const w=W.find(o=>o.mw&&/^ประตูทางเข้าร้านกาแฟรื่นรมย์/.test(o.n));goal=w;walk=true;return !!w})()`);
  let ok9 = false, bad9 = 0; tg = Date.now(); await sleep(600); const st9 = await cs();
  while (Date.now() - tg < 120000) { c = await cs(); bad9 += await A.ev(`(()=>{const C=${CR},W=${W0};return C.body().some(q=>{const p=W.loc(q[0],q[1]);return !p||!W.carL(p[0],p[1])})?1:0})()`); if (!c.auto && c.v === 0 && Date.now() - tg > 3000) { ok9 = true; break } await sleep(400) }
  y = ALL.slice(-6); c = await cs();
  const wk9 = ALL.filter(t => /เจ้าเดินลงถนน|จอดให้เจ้าข้าม|จอดรอให้เจ้า/.test(t));
  T('ฉ4 ระหว่างนั่งในรถ ระบบจราจรไม่พูดคำเตือนของคนเดินถนน', wk9.length === 0, wk9);
  const pw9 = await A.ev(`${CR}.parkWhy()`);
  // รอบ 224: รถไปได้ทุกที่ ตัวหาเส้นทางจบที่ที่จอดที่ลงจากรถได้ใกล้ประตูร้านกาแฟ (อาจเป็นริมถนนหรือลานหน้าร้าน ไม่ใช่ถนนเสมอแบบรอบ 223) ตรวจว่าลงจากรถได้แทนตำแหน่งบนถนน
  T('ฉ3 รถบรรทุกขับอัตโนมัติไปหน้าร้านกาแฟ (Shift N) ออกจากลาน ไปถึงแล้วจอดใกล้ที่หมาย ตัวรถอยู่บนพื้นที่รถขับได้ตลอด จอดตรงที่ลงจากรถได้ (รอบ 224)', goalCafe && st9.auto === 1 && ok9 && bad9 === 0 && Math.abs(c.sx - 401) <= 30 && Math.abs(c.sy - 312) <= 30 && pw9 === '', { st9, c, bad9, pw9, y });
  // ---------- ช ข่าว คู่มือ ตัวตรวจ ข้อความ ----------
  r = await A.ev(`(()=>{const n=NEWS.find(x=>x.gd==='r223'),q=NEWS.find(x=>x.gd==='r223b');const nw=x=>/^r(22[4-9]|2[3-9]\\d)/.test(String(x.gd||'')),O=NEWS.filter(x=>!nw(x));/* รอบ 224: ข่าวรอบใหม่กว่าอยู่บน ตรวจเฉพาะข่าวรอบ 223 ลงไป และข่าวรอบใหม่ต้องอยู่เหนือ */return {top:!!n&&!!q&&q.id===Math.max(...O.map(x=>x.id))&&n.id===Math.max(...O.filter(x=>x!==q).map(x=>x.id))&&NEWS.filter(nw).every(x=>x.id>q.id),h:n?n.h:'',gd:Array.isArray(window.__GDX)&&window.__GDX.some(x=>x[0]==='ร้านเช่ารถและรถยนต์ รอบ 223'),go:typeof window.__GOPEN.r223,self:window.__MW.sys.car.selfT()}})()`);
  T('ช1 ข่าว F5 รอบ 223 อยู่บนสุด (ใต้ส่วนที่ 2 ของรอบเดียวกัน) มีคู่มือละเอียดในคู่มือของใหม่ ข้อทดสอบตัวเองผ่าน', r.top && /^รอบ 223: ร้านเช่ารถรื่นรมย์/.test(r.h) && r.gd && r.go === 'function' && r.self.length === 0, r);
  const rl = await rules(A), ck = await chk(A), er = A.errs();
  T('ช2 ตัวตรวจทั้งระบบผ่าน ไม่มีข้อผิดพลาดในคอนโซล', rl.bad.length === 0 && rl.err === 0 && ck.length === 0 && er.length === 0, { rl, ck, er: er.slice(0, 5) });
  T('ช3 ข้อความทั้งหมดที่เกมพูดระหว่างทดสอบไม่มีคำต้องห้าม', badSay(ALL).length === 0, badSay(ALL));
  await H.close(); done();
})().catch(e => { console.error('ERR', e); process.exit(1) });
