// รอบ 249: รถเช่าใหม่ 3 คัน (รถบัสเล็ก รถกระบะ รถอเนกประสงค์) เช่า ขึ้นรถ สตาร์ท รับงานในแอปงานขับรถ ส่งงานได้เงิน และคนรอบตัวได้ยิน
// ใช้: node tools/tests-r209/r249/t_car249.js index.html   ผู้เล่น 2 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กดปุ่มจริง Enter 3 C Esc เลือกรายการจากข้อความที่ตัวอ่านหน้าจอได้ยิน
// โครงคัดลอกจาก r245/t_dv245.js และ r223/t_car223.js รถบัสเล็กรับงานจริงทั้งเส้นทาง (ขับอัตโนมัติไปจุดรับและไปส่ง) รถกระบะและรถอเนกประสงค์รับงานจริงแล้วย้ายจุดรับและที่หมายมาที่รถจอด (แบบข้อ ญ ของ t_dv245)
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp, tx, sl, ac, rules, chk, badSay, sleep } = require('../r218/lib218');
const PH = 'window.__MW.sys.phone', CR = 'window.__MW.sys.car';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r249/t_car249.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรถบัสเล็ก', 'r249a@test.x'], ['คนยืนข้างลานรถ', 'r249b@test.x']]); const A = X[0], B = X[1];
  const ALL = [], SND = [], ACT = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const grab = async () => { (await sl(A)).forEach(x => SND.push(x)); (await ac(A)).forEach(x => ACT.push(x)) };
  const hw = async (cond, ms) => { let ok = false; await hearA(async () => { ok = await wait(A, cond, ms) }, 300); return ok };
  const app = async () => { await playMode(A); await key(A, 'c', 450); return pick(A, /^แอปงานขับรถ/) };
  const cs = () => A.ev(`(()=>{const C=${CR}.C,D=${PH}.DV;return {has:!!C.has,t:C.t,on:!!C.on,eng:!!C.eng,ev:${CR}.EV.v?[${CR}.EV.v.n,${CR}.EV.v.bus]:null,cash:window.__MW.sys.state.ST.get('cash'),don:D.on,ph:D.acc?D.acc.ph:'',n:D.n,got:D.got}})()`);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.phone|0)+(window.__MW.E.car|0)+(window.__MW.E.audio|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, r, c, e } };
  await A.ev("(()=>{if(window.__SP249)return 1;window.__SP249=1;const o=HOOK.sndAt;HOOK.sndAt=function(f){try{if(window.__SL)window.__SL.push('p:'+f)}catch(e){}return o.apply(this,arguments)};return 1})()");/* เสียงที่เล่นตามตำแหน่งตัวรถ (ประตูตอนยืนนอกรถ) ตัวสอดแนมของ lib218 ไม่ได้จด จดเพิ่มเฉพาะชุดนี้ */
  const CTX = await A.ev(`${CR}.CT.map(t=>({k:t.k,n:t.n,p:t.p,dr:t.dr,f:t.f,seat:t.seat}))`);
  const board = async () => { await sleep(3000);/* เดินจากเคาน์เตอร์ไปที่รถราว 3 วินาที (ไฟล์เสียงของรถถอดรหัสเสร็จตั้งแต่ตอนเช่า) */ const dc = await A.ev(`${CR}.doorCell()`); await A.ev(`(walk=false,posAllow(),S.x=${dc[0]},S.y=${dc[1]},posNote(),mode='play',mn=null,1)`); await sleep(400); await grab(); SND.length = 0; ACT.length = 0; await hearA(() => key(A, 'Enter', 1800), 300); await grab() };
  const start = async () => { await grab(); SND.length = 0; ACT.length = 0; await hearA(() => key(A, '3', 1200), 300); await grab() };
  await tp(A, 519, 321); await tp(B, 484, 333); await sleep(800); await tx(A, 'd.cash=60000;d.hun=900;d.thi=900;d.ene=900;d.crT=0;d.crE=0');
  // ---------- ก เมนูร้านเช่ารถ ----------
  let m = await menuAt(A); const prices = (m.items || []).map(t => (/วันละ ([\d,]+) บาท/.exec(t || '') || [])[1]).filter(Boolean).map(s => +s.replace(/,/g, ''));
  T('ก1 กด Enter ที่เคาน์เตอร์ เมนูมีรถ 17 คัน (รอบ 402 เพิ่ม 8 คัน) เรียงจากถูกไปแพง มีรถกระบะ 280 รถอเนกประสงค์ 640 รถบัสเล็ก 1,000 บาท', JSON.stringify(prices) === JSON.stringify([250, 280, 420, 500, 560, 600, 640, 700, 900, 1000, 1200, 1350, 1500, 1800, 2000, 2200, 2600]) && ['รถกระบะ', 'รถอเนกประสงค์', 'รถบัสเล็ก'].every(n => (m.items || []).some(t => t.startsWith(n))), { prices, m });
  await pick(A, /^รถบัสเล็ก/); let y = await hearA(() => pick(A, /^รายละเอียดรถ/), 400); const inf = (await A.st()).items || []; await pick(A, /^กลับ$/);/* รอบ 266: รายละเอียดรถเป็นรายการสั้นๆ เลื่อนฟังทีละเรื่อง */
  T('ก2 เลือกรถบัสเล็ก รายละเอียดเป็นรายการสั้นๆ บอกขนาด 30 ที่นั่ง ความเร็ว และถังน้ำมัน', ['รถบัสเล็ก 30 ที่นั่ง', 'ยาว 7 เมตร กว้าง 2 เมตร', 'เร็วสุด', 'ถัง 95 ลิตร ดีเซล', 'กินน้ำมัน'].every(q => inf.some(t => String(t).indexOf(q) >= 0)) && inf.every(t => String(t).length <= 80), { inf, y });
  // ---------- ข รถบัสเล็ก: เช่า ขึ้นรถ สตาร์ท ----------
  let c0 = (await cs()).cash; y = await hearA(() => pick(A, /^เช่า 1 วัน/), 600); let c = await cs();
  T('ข1 เช่ารถบัสเล็ก 1 วัน จ่ายเงินสด 1,000 บาท รถมาจอดที่ช่องรับรถ', c.has && c.t === 6 && c.cash === c0 - 1000, { c, y });
  await board(); c = await cs(); const BD = CTX[6].dr;
  T('ข2 เดินไปที่ประตูรถบัส กด Enter ขึ้นนั่งที่คนขับ ได้ยินประตูพับเปิดที่ตัวรถ แล้วปิดประตูในรถ คนรอบตัวได้ยินด้วย', c.on && SND.includes('p:' + BD[0]) && SND.includes(BD[1]) && ACT.includes(BD[2]) && ACT.includes(BD[3]), { c, SND, ACT });
  await start(); await sleep(6200); c = await cs(); const rvB = await B.ev(`${CR}.RV.size`);
  T('ข3 กด 3 สตาร์ทเครื่อง ได้ยินเสียงสตาร์ทรถบัส แล้วเสียงเครื่องในรถ คนที่ยืนข้างลานได้ยินเสียงสตาร์ทและเสียงเครื่อง', c.eng && SND.includes('r_mwcbss_1') && ACT.includes('mwrcs6') && !!c.ev && c.ev[0] === 'r_mwcbsi_1' && c.ev[1] === 'skill' && rvB >= 1, { c, SND, ACT, rvB });
  // ---------- ค รถบัสเล็กรับงานจริงทั้งเส้นทาง ----------
  await app(); y = await hearA(() => pick(A, /^เปิดรับงาน/), 500); c = await cs();
  T('ค1 เปิดรับงานในแอปงานขับรถ รถบัสเล็กได้งานรับส่งผู้โดยสารเป็นกลุ่ม', c.don === 1 && y.some(t => /ได้งานรับส่งผู้โดยสารเป็นกลุ่ม/.test(t)), { c, y });
  await playMode(A); await A.ev(`(${PH}.DV.far=0,${PH}.DV.next=0,1)`); let ok = await wait(A, `!!${PH}.DV.off`, 30000); const off = await A.ev(`${PH}.DV.off?${PH}.DV.off.j:null`);
  T('ค2 งานเด้ง เป็นกลุ่มผู้โดยสาร 8 ถึง 29 คน ค่าโดยสารต่อคันตั้งแต่ 150 บาท', ok && !!off && off.kd === 'grp' && off.np >= 8 && off.np <= 29 && off.fare >= 150 && /กับเพื่อนอีก \d+ คน/.test(off.pn), off);
  await playMode(A); await key(A, 'c', 450); y = await hearA(() => pick(A, /^มีงานขับรถรอกดรับ/), 500); c = await cs();
  T('ค3 กด C เลือกงานที่รอกดรับ รับงานแล้ว', c.ph === 'pick' && y.some(t => /^รับงานแล้ว/.test(t)), { c, y });
  await grab(); SND.length = 0; ACT.length = 0; await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^นำทางไปจุดรับผู้โดยสารที่/), 800);
  ok = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 240000); await sleep(1800); await grab(); c = await cs();
  T('ค4 นำทางไปจุดรับ รถบัสขับไปเอง จอดใกล้จุดรับ ผู้โดยสารทั้งกลุ่มขึ้นรถ ได้ยินประตูพับเปิดปิด', ok && c.ph === 'ride' && SND.includes(BD[0]) && SND.includes(BD[1]), { ok, c, SND: SND.slice(-20) });
  const fare = off.fare, c1 = c.cash; await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^นำทางไปส่งผู้โดยสารที่/), 800);
  ok = await hw(`!${PH}.DV.acc&&${PH}.DV.n===1`, 240000); await sleep(1500); await grab(); c = await cs();
  T('ค5 ไปส่งถึงที่หมาย ผู้โดยสารจ่ายเงินสดเท่าค่าโดยสารที่แจ้ง', ok && c.cash === c1 + fare && c.got === fare, { ok, c, fare });
  T('ค6 รถบัสจอดสนิทหลังวิ่งมาได้ยินเสียงเบรกลม และคนรอบตัวได้ยินด้วย', SND.includes('r_mwair_1') && ACT.includes('mwrcab'), { s: SND.filter(x => /air/.test(x)), a: ACT.filter(x => /cab/.test(x)) });
  await A.ev(`(${PH}.dvOff('ทดสอบ'),1)`); await playMode(A); await grab(); SND.length = 0; ACT.length = 0;
  await hearA(() => key(A, '3', 1200), 300); await grab(); c = await cs();
  T('ค7 กด 3 ดับเครื่องรถบัส ได้ยินเสียงดับเครื่อง คนรอบตัวได้ยินด้วย', !c.eng && SND.includes(CTX[6].f[4]) && ACT.includes('mwrcp6'), { c, SND, ACT });
  // ---------- ง รถกระบะ: คืนรถบัส เช่ารถกระบะ งานขนของ ----------
  await hearA(() => key(A, 'Escape', 1500), 300); await A.ev(`(${CR}.expire(),1)`); await sleep(800); await tp(A, 519, 321); await sleep(600);
  await menuAt(A); await pick(A, /^รถกระบะ/); c0 = (await cs()).cash; await hearA(() => pick(A, /^เช่า 1 วัน/), 600); c = await cs();
  T('ง1 คืนรถบัสแล้ว เช่ารถกระบะ 1 วัน จ่าย 280 บาท', c.has && c.t === 7 && c.cash === c0 - 280, c);
  await board(); c = await cs(); const PD = CTX[7].dr;
  T('ง2 ขึ้นรถกระบะ ได้ยินประตูเปิดและปิดของรถกระบะ', c.on && SND.includes('p:' + PD[0]) && SND.includes(PD[1]) && ACT.includes(PD[2]) && ACT.includes(PD[3]), { c, SND, ACT });
  await start(); await sleep(2600); c = await cs();
  T('ง3 กด 3 สตาร์ทรถกระบะ ได้ยินเสียงสตาร์ทและเสียงเครื่องดีเซลในรถ', c.eng && SND.includes('r_mwcpks_1') && ACT.includes('mwrcs7') && !!c.ev && c.ev[0] === 'r_mwcpki_1', { c, SND, ACT });
  await app(); y = await hearA(() => pick(A, /^เปิดรับงาน/), 500); await playMode(A); await A.ev(`(${PH}.DV.far=0,${PH}.DV.next=0,1)`); ok = await wait(A, `!!${PH}.DV.off`, 30000); const offP = await A.ev(`${PH}.DV.off?${PH}.DV.off.j:null`);
  T('ง4 รถกระบะเปิดรับงาน ได้งานขนของชิ้นใหญ่ของรถกระบะ ค่าขนส่งตั้งแต่ 150 บาท', y.some(t => /ได้งานขนของ/.test(t)) && ok && !!offP && offP.kd === 'cargo' && /^(ตู้เย็น|ที่นอน|ต้นไม้กระถางใหญ่|โต๊ะกับเก้าอี้|น้ำแข็ง|ลังผัก)/.test(offP.g) && offP.fare >= 150, { y, offP });
  await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^มีงานขับรถรอกดรับ/), 500);
  await A.ev(`(()=>{const a=${PH}.DV.acc;if(a){a.j.p.x=S.x;a.j.p.y=S.y;a.j.d.x=S.x;a.j.d.y=S.y}return 1})()`);/* จุดรับและที่หมายอยู่ตรงที่รถจอด */
  const c2 = (await cs()).cash, n2 = (await cs()).n; await grab(); SND.length = 0; ok = await hw(`!${PH}.DV.acc&&${PH}.DV.n===${n2 + 1}`, 60000); await sleep(1200); await grab(); c = await cs();
  T('ง5 รับงานขนของ คนงานยกของขึ้นลง ได้ยินวางกล่อง ส่งเสร็จได้ค่าขนส่งเงินสดครบ', ok && c.cash === c2 + offP.fare && SND.some(x => /^r_mwcbx[ab]_1$/.test(x)), { ok, c, SND: SND.slice(-12) });
  await A.ev(`(${PH}.dvOff('ทดสอบ'),1)`); await playMode(A);
  // ---------- จ รถอเนกประสงค์: เช่า ขึ้นรถ สตาร์ท งานรับส่งผู้โดยสาร ----------
  await hearA(() => key(A, '3', 1200), 300); await hearA(() => key(A, 'Escape', 1500), 300); await A.ev(`(${CR}.expire(),1)`); await sleep(800); await tp(A, 519, 321); await sleep(600);
  await menuAt(A); await pick(A, /^รถอเนกประสงค์/); c0 = (await cs()).cash; await hearA(() => pick(A, /^เช่า 1 วัน/), 600); c = await cs();
  T('จ1 เช่ารถอเนกประสงค์ 1 วัน จ่าย 640 บาท', c.has && c.t === 8 && c.cash === c0 - 640, c);
  await board(); c = await cs(); const UD = CTX[8].dr;
  T('จ2 ขึ้นรถอเนกประสงค์ ได้ยินประตูเปิดและปิดของรถคันนี้', c.on && SND.includes('p:' + UD[0]) && SND.includes(UD[1]) && ACT.includes(UD[2]) && ACT.includes(UD[3]), { c, SND, ACT });
  await start(); await sleep(1500); c = await cs();
  T('จ3 กด 3 สตาร์ทรถอเนกประสงค์ ได้ยินเสียงสตาร์ทและเสียงเครื่อง', c.eng && SND.includes('r_mwcsus_1') && ACT.includes('mwrcs8') && !!c.ev && c.ev[0] === 'r_mwcsue_1', { c, SND, ACT });
  await app(); y = await hearA(() => pick(A, /^เปิดรับงาน/), 500); await playMode(A); await A.ev(`(${PH}.DV.far=0,${PH}.DV.next=0,1)`); ok = await wait(A, `!!${PH}.DV.off`, 30000); const offU = await A.ev(`${PH}.DV.off?${PH}.DV.off.j:null`);
  T('จ4 รถอเนกประสงค์ได้งานรับส่งผู้โดยสาร ค่าโดยสารต่อคันตั้งแต่ 100 บาท', y.some(t => /ได้งานรับส่งผู้โดยสาร/.test(t)) && ok && !!offU && offU.kd === 'pax' && offU.fare >= 100, { y, offU });
  await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^มีงานขับรถรอกดรับ/), 500);
  await A.ev(`(()=>{const a=${PH}.DV.acc;if(a){a.j.p.x=S.x;a.j.p.y=S.y;if(Math.max(Math.abs(a.j.d.x-S.x),Math.abs(a.j.d.y-S.y))<60){a.j.d.x=S.x+200}/* รอบ 368: ที่หมายที่สุ่มได้อาจอยู่ใกล้รถ งานจบก่อนอ่านค่าตั้งต้น (วัดได้ 1 ใน 10 เครื่อง จ5) เลื่อนออกก่อน */}return 1})()`);/* ผู้โดยสารรอตรงที่รถจอด */
  ok = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 30000);
  // B267-21: อ่านค่าตั้งต้น (เงินสดและจำนวนเที่ยว) ก่อนสั่งให้ถึงที่หมาย ห้ามอ่านหลังสั่ง เกมจ่ายค่าโดยสารภายในราว 0.1 วินาทีหลังถึงที่หมาย (วัดได้ 84 มิลลิวินาที) เครื่องทดสอบงานหนักจะอ่านได้ค่าหลังจ่าย
  const b3 = await cs(), c3 = b3.cash, n3 = b3.n; await A.ev(`(()=>{const a=${PH}.DV.acc;if(a){a.j.d.x=S.x;a.j.d.y=S.y}return 1})()`);
  const ok2 = await hw(`!${PH}.DV.acc&&${PH}.DV.n===${n3 + 1}`, 60000); await sleep(1000); c = await cs();
  T('จ5 ผู้โดยสารขึ้นรถ ส่งถึงที่หมาย ได้ค่าโดยสารเงินสดครบ', ok && ok2 && c.cash === c3 + offU.fare, { ok, ok2, c, fare: offU.fare });
  await A.ev(`(${PH}.dvOff('ทดสอบ'),1)`); await playMode(A);
  // ---------- ฉ ตัวตรวจ ข่าว คู่มือ เบาะ ----------
  let r = await A.ev(`(()=>{const c=${CR},p=${PH},N=typeof NEWS!=='undefined'?NEWS.find(n=>n&&n.gd==='r249'):null;return {self:c.selfT(),pself:p.selfT(),n:!!N,b:N?N.b.length:0,ok:c.newsOk249(),g:!!(window.__GDX||[]).find(x=>x&&x[0]===c.TT249),seat:[c.seatName(6,2),c.seatName(6,29),c.seatName(8,6)],crT:window.__MW.sys.state.ST.get('crT')}})()`);
  T('ฉ1 ข้อทดสอบตัวเองของรถและโทรศัพท์ผ่าน ข่าวรอบ 249 อยู่บนสุด มีคู่มือ ชื่อเบาะรถบัสและรถอเนกประสงค์ถูก เซฟเก็บรถคันที่ 9 ได้', r.self.length === 0 && r.pself.length === 0 && r.n && r.b === 5 && r.ok && r.g && r.seat[0] === 'เบาะแถว 2 ริมหน้าต่างซ้าย' && r.seat[1] === 'เบาะแถว 8 ริมหน้าต่างขวา' && r.seat[2] === 'เบาะแถวสามขวา' && r.crT === 9, r);
  await sleep(2500); const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของรถ โทรศัพท์ และเสียง ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN/.test(t)), { hl, bs });
  await H.close(); process.exit(done('รอบ 249 รถเช่าใหม่ 3 คัน 24 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
