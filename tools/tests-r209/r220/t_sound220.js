// รอบ 220: เสียงบันทึกจริงชุดใหม่ (โหมดสั่นของโทรศัพท์ เสียงเงินสดตามจำนวนจริง รถเมล์และรถบรรทุกหกล้อ เบรกลม แผ่นเหล็กบนถนน ตุ๊กแกกลางคืน)
// ส่วนที่ 3 (ผู้บงการสั่ง 12 ธ.ค. 2569 02:03): รถพ่วงสิบแปดล้อ ตุ๊กตุ๊ก รถสองแถว มอเตอร์ไซค์ท่อดัง ป้ายรถเมล์ (จอด เปิดประตู ออกตัว) เสียงตู้แช่ในร้านสะดวกซื้อ เสียงนกและจิ้งหรีดในสวน
// ใช้: node r220/t_sound220.js ไฟล์เกม   ใช้เวลาราว 4 นาที
// ทดสอบแบบผู้เล่นจริงเท่าที่ทำได้: กดปุ่มจริง เลือกรายการจากข้อความที่ตัวอ่านหน้าจออ่าน ฟังข้อความและเสียงที่เกมสั่งเล่น มีผู้เล่น 2 คน
// เสียงที่เล่นที่ตำแหน่งในโลก (เบรกลม แผ่นเหล็ก ตุ๊กแก) ดูจากตัวนับของระบบเสียง เพราะรถจริงบนถนนสุ่มตามเวลา ข้อที่ต้องแน่นอนจึงป้อนรายการรถเข้าตัวตรวจจับโดยตรง แล้วมีข้อที่ใช้รถจริงของตัวจำลองประกบ
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, tp, g, setv, sl, ac, rules, chk, badSay, sleep, J, L } = require('../r218/lib218');
const PH = 'window.__MW.sys.phone', A9 = 'window.__MW.sys.audio', T9 = 'window.__MW.sys.traffic', W0 = 'window.__MW.sys.world', SH = 'window.__MW.sys.shop', JB = 'window.__MW.sys.job';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r220/t_sound220.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ทดสอบเสียง', 'p220a@test.x'], ['คนยืนฟัง', 'p220b@test.x']]); const A = X[0], B = X[1];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const phone = async re => { await playMode(A); await key(A, 'c', 600); return re ? pick(A, re) : A.st() };
  // ตั้งเวลาของเกม (1 ชั่วโมงจริง = 1 วันของเกม) ให้ถึงชั่วโมงที่ต้องการ โดยเลื่อนเวลาเซิร์ฟเวอร์ไปข้างหน้า
  const gameHour = async (hh) => { for (const Q of [A, B]) { const p = await Q.ev('(()=>{const p=window.__MW.sys.time.parts();return p.h*60+p.mi+p.s/60})()'); let d = hh * 60 + 5 - p; if (d < 0) d += 1440; await L.clockOff(Q, Math.round(d * 60000 / 24)) } await sleep(900); return A.ev('window.__MW.sys.time.parts().h') };
  // ---------- ก โหมดสั่นของโทรศัพท์ ----------
  await tp(A, 300, 326); await tp(B, 303, 328); await sleep(1200); await sl(A); await ac(A);
  await phone(); let m = await A.st();
  T('ก1 เมนูโทรศัพท์มี 12 รายการ (รอบ 322 เพิ่ม TikTok) รายการเสียงเรียกเข้าเริ่มที่แบบที่ 1 จาก 3 แบบ', m.mode === 'menu' && m.t === 'โทรศัพท์มือถือ' && m.items.length === 12 && m.items.some(t => /^เสียงเรียกเข้า ตอนนี้แบบที่ 1 จาก 3 แบบ เลือกเพื่อเปลี่ยนและฟัง$/.test(t)), m.items);
  await pick(A, /^เสียงเรียกเข้า ตอนนี้แบบที่ 1 จาก 3 แบบ/); await pick(A, /^เสียงเรียกเข้า ตอนนี้แบบที่ 2 จาก 3 แบบ/); m = await A.st();
  T('ก2 เสียงเรียกเข้าแบบที่ 3 บอกว่าถัดไปเป็นโหมดสั่น', m.items.some(t => /^เสียงเรียกเข้า ตอนนี้แบบที่ 3 จาก 3 แบบ เลือกเพื่อเปลี่ยนและฟัง ถัดไปเป็นโหมดสั่น$/.test(t)), m.items);
  await sl(A); let y = await hearA(() => pick(A, /^เสียงเรียกเข้า ตอนนี้แบบที่ 3 จาก 3 แบบ/), 500); let s = await sl(A); let p = await g(A, 'phR'); m = await A.st();
  T('ก3 เลือกต่อจากแบบที่ 3 เป็นโหมดสั่น เกมบอก เล่นเสียงโทรศัพท์สั่นในมือให้ฟัง ค่าลงเซฟเป็น 3 รายการอัปเดตทันที เมนูยังเปิด', p === 3 && s.includes('i:mwphvib#1') && !s.some(x => /mwphring/.test(x)) && y.some(t => /^เปลี่ยนเป็นโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอป โทรศัพท์จะสั่นแทนเสียง$/.test(t)) && m.mode === 'menu' && m.items.some(t => /^เสียงเรียกเข้า ตอนนี้โหมดสั่น โทรศัพท์สั่นแทนเสียง เลือกเพื่อกลับไปเสียงเรียกเข้าแบบที่ 1$/.test(t)), [p, s, y, m.items]);
  const nd = await A.ev(`${PH}.sndNeed()`);
  T('ก4 โหมดสั่น: ระบบโทรศัพท์ขอถอดรหัสชุดเสียงสั่น', nd.includes('mwphvib'), nd);
  // ออเดอร์เข้าในโหมดสั่น โทรศัพท์อยู่ในกระเป๋า (เมนูปิด)
  await playMode(A); await sleep(500);
  const offer = async () => { await A.ev(`(()=>{const P=${PH},J=${JB};mode='play';mn=null;if(!P.O.on)P.online();P.O.next=0;J.J.nextOrd=0;return 1})()`); for (let i = 0; i < 40; i++) { if (await A.ev(`!!${PH}.O.off`)) return true; await A.ev(`(${PH}.O.next=0,${JB}.J.nextOrd=0,1)`); await sleep(200) } return false };
  await A.ev(`(()=>{const P=${PH};if(!P.O.on)P.online();return 1})()`); await sleep(400); await sl(A); await ac(A);
  y = await hearA(async () => { await offer() }, 600); s = await sl(A); let c = await ac(A);
  T('ก5 โหมดสั่น ออเดอร์เข้าตอนโทรศัพท์อยู่ในกระเป๋า: เล่นเสียงสั่นในกระเป๋า (ไฟล์ที่ 2) ไม่มีเสียงเรียกเข้า ส่งรหัส mwphvib ให้คนรอบตัว เกมอ่านออเดอร์ตามปกติ', s.includes('i:mwphvib#2') && !s.some(x => /mwphring/.test(x)) && c.includes('mwphvib') && !c.includes('mwphring') && y.some(t => /ออเดอร์/.test(t)), [s, c, y]);
  const reg = await B.ev(`(()=>{const U=window.__AUDIO;return {reg:U.ACTREG.includes('mwphvib'),r:U.PLR.mwphvib,n:(U.PLA.mwphvib||[]).length,f:(U.PLA.mwphvib||[[[]]])[0][0]}})()`);
  T('ก6 เครื่องของคนที่ยืนฟังรู้จักรหัสโทรศัพท์สั่น ระยะได้ยิน 5 ก้าว ใช้ไฟล์สั่น 2 ไฟล์', reg.reg && reg.r === 5 && reg.n === 1 && J(reg.f) === J(['r_mwphvib_1', 'r_mwphvib_2']), reg);
  // ถือโทรศัพท์อยู่ (หน้าจอเปิด) ออเดอร์ไม่เด้งตอนเปิดเมนู (กฎรอบ 219) จึงเรียกตัวสั่นตรงๆ: หน้าจอเปิดใช้ไฟล์ในมือ หน้าจอปิดใช้ไฟล์ในกระเป๋า
  await A.ev(`(()=>{const P=${PH};try{P.decline()}catch(e){}return 1})()`); await sleep(300); await phone(); await sleep(300); await sl(A);
  const scr = await A.ev(`(${PH}.vib(),${PH}.P.scr)`); await sleep(200); s = await sl(A); await playMode(A); await sleep(500); await sl(A); const scr2 = await A.ev(`(${PH}.vib(),${PH}.P.scr)`); await sleep(200); const s7 = await sl(A);
  T('ก7 โทรศัพท์สั่นตอนถืออยู่ (หน้าจอเปิด) ใช้ไฟล์สั่นในมือ (ไฟล์ที่ 1) เก็บโทรศัพท์แล้วใช้ไฟล์สั่นในกระเป๋า (ไฟล์ที่ 2)', scr === 1 && s.includes('i:mwphvib#1') && scr2 === 0 && s7.includes('i:mwphvib#2'), [scr, s, scr2, s7]);
  await A.ev(`(()=>{const P=${PH};try{P.decline()}catch(e){}try{P.offline('')}catch(e){}return 1})()`); await sleep(500);
  // กลับไปเสียงเรียกเข้าแบบที่ 1
  await phone(); await sl(A); y = await hearA(() => pick(A, /^เสียงเรียกเข้า ตอนนี้โหมดสั่น/), 500); s = await sl(A); p = await g(A, 'phR');
  T('ก8 เลือกต่อจากโหมดสั่น กลับเป็นเสียงเรียกเข้าแบบที่ 1 ค่าลงเซฟเป็น 0', p === 0 && s.includes('i:mwphring#1') && y.some(t => /^เปลี่ยนเสียงเรียกเข้าเป็นแบบที่ 1$/.test(t)), [p, s, y]);
  await playMode(A);
  // เซฟเสีย: ค่าเกินช่วง
  const fix = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST;let r0=null;try{r0=ST.tx(d=>{d.phR=9},true)}catch(e){r0='err'}window.__MW.run('all');window.__MW.run('all');const v=ST.get('phR');return {r0,v,vib:${PH}.vibOn(),m:${PH}.ringM()}})()`);
  T('ก9 ช่องเสียงเรียกเข้าในเซฟเกินช่วง (9): ตัวกันไม่ให้ค้าง ค่ากลับเข้าช่วง 0 ถึง 3 โหมดสั่นไม่เปิดเอง', Number.isInteger(fix.v) && fix.v >= 0 && fix.v <= 3 && fix.vib === (fix.v === 3) && fix.m === fix.v, fix);
  await setv(A, 'phR', 0); const e9 = await A.ev('window.__MW.err'); // การฉีดค่าเกินช่วงทำให้ตัวจัดการเซฟจดข้อผิดพลาดได้ (ตั้งใจ) ข้อถัดไปเทียบกับค่านี้
  // ---------- ข เสียงเงินสดตามจำนวนจริง ----------
  const cp = await A.ev(`[10,15,20,25,39,50,100,120,1500,4500,0,-3].map(a=>{const p=${A9}.cashParts(a);return [a,p.n,p.c]})`);
  T('ข1 ตัวแบ่งแบงก์กับเหรียญ: 10 และ 15 บาทเป็นเหรียญ 20 บาทแบงก์ 1 ใบ 25 บาทแบงก์ 1 ใบกับเหรียญ 5 บาท 120 บาทแบงก์ 2 ใบ 4,500 บาทแบงก์ 5 ใบ ศูนย์และค่าติดลบไม่มีเสียง', J(cp) === J([[10, 0, 10], [15, 0, 15], [20, 1, 0], [25, 1, 5], [39, 1, 19], [50, 1, 0], [100, 1, 0], [120, 2, 0], [1500, 2, 0], [4500, 5, 0], [0, 0, 0], [-3, 0, 0]]), cp);
  await sl(A); const d1 = await A.ev(`[${A9}.cash(10,0),${A9}.cash(20,0),${A9}.cash(25,0),${A9}.cash(4500,0),${A9}.cash(0,0),${A9}.cash('x',0)]`); s = await sl(A);
  T('ข2 ตัวเล่นเสียงเงินสด: 10 บาทเสียงเหรียญ 20 บาทเสียงแบงก์ใบเดียว 25 บาทแบงก์ใบเดียวแล้วเหรียญ 4,500 บาทเสียงนับแบงก์หลายใบ ศูนย์และค่าผิดรูปเงียบ คืนเวลาที่เสียงใช้', J(s) === J(['g:mwcoin', 'i:mwbill#1', 'i:mwbill#1', 'g:mwcoin', 'i:mwbill#2']) && J(d1) === J([0.4, 0.5, 0.9, 1.5, 0, 0]), [s, d1]);
  // จ่ายค่าโดยสารวิน (ตัวจบเที่ยวของระบบโทรศัพท์)
  const c0 = await g(A, 'cash'); await sl(A); await ac(A); y = await hearA(() => A.ev(`(${PH}.finish(25,'ถึงที่หมายแล้ว',0),1)`), 600); s = await sl(A); c = await ac(A); const c1 = await g(A, 'cash');
  T('ข3 จ่ายค่าโดยสารวิน 25 บาท: กระเป๋าสตางค์ แบงก์ใบเดียว แล้วเหรียญ เงินสดลด 25 บาทครั้งเดียว คนรอบตัวได้รหัสจ่ายเงิน', c0 - c1 === 25 && J(s.filter(x => /wallet|bill|coin/.test(x))) === J(['g:mwwallet', 'i:mwbill#1', 'g:mwcoin']) && c.includes('mwrdpay') && y.some(t => /จ่ายค่าโดยสาร 25 บาท/.test(t)), [c0, c1, s, c, y]);
  await sl(A); await A.ev(`(${PH}.finish(10,'ถึงที่หมายแล้ว',0),1)`); await sleep(300); s = await sl(A);
  T('ข4 จ่ายค่าโดยสารวิน 10 บาท: เสียงเหรียญอย่างเดียว ไม่มีเสียงแบงก์ (เหมือนรอบ 219)', J(s.filter(x => /wallet|bill|coin/.test(x))) === J(['g:mwwallet', 'g:mwcoin']), s);
  // จ่ายของในร้านสะดวกซื้อ (ตัวจ่ายเงินจริงของร้าน)
  const st = await A.ev(`(()=>{const W=${W0},b=W.STO.b;return [Math.floor((b[0]+b[2])/2),Math.floor((b[1]+b[3])/2)]})()`); await tp(A, st[0], st[1]); await sleep(900);
  const buy = await A.ev(`(()=>{const P=${SH};if(!P.inStore())return {err:'ไม่ได้อยู่ในร้าน'};P.clear();const ids=Object.keys(P.PROD).filter(k=>P.PROD[k].p>0&&!P.PROD[k].heat).sort((a,b)=>P.PROD[a].p-P.PROD[b].p);const id=ids.find(k=>P.PROD[k].p%20!==0&&P.PROD[k].p>=20)||ids[0];const ok=P.pickOne(id);P.total();return {id,ok:!!ok,sum:P.B.sum,parts:${A9}.cashParts(P.B.sum)}})()`);
  await sleep(300); await sl(A); await ac(A); const c2 = await g(A, 'cash'); y = await hearA(() => A.ev(`(${SH}.pay(),1)`), 700); s = await sl(A); c = await ac(A); const c3 = await g(A, 'cash');
  const want = []; if (buy.parts && buy.parts.n > 0) want.push('i:mwbill#' + (buy.parts.n > 1 ? 2 : 1)); if (buy.parts && buy.parts.c > 0) want.push('g:mwcoin'); want.push('g:mwrcpt');
  T('ข5 จ่ายของในร้านสะดวกซื้อ: เสียงแบงก์และเหรียญตามยอดจริง ก่อนเสียงรับใบเสร็จ เงินสดลดเท่ายอด คนรอบตัวได้รหัสจ่ายเงินเดิม', !buy.err && buy.sum > 0 && c2 - c3 === buy.sum && J(s.filter(x => /bill|coin|rcpt/.test(x))) === J(want) && c.includes('mwpay') && y.some(t => /เจ้าจ่ายเงินสด/.test(t)), [buy, c2, c3, s, c, y]);
  const ctx = await A.ev(`(()=>{const A=${A9};return {store:A.CTX9.store.includes('mwbill')&&A.CTX9.store.includes('mwcoin'),condo:A.CTX9.condo.includes('mwbill'),files:A.ctxFiles().filter(n=>/mwbill|mwcoin/.test(n))}})()`);
  T('ข6 อยู่ในร้าน: ชุดเสียงแบงก์และเหรียญอยู่ในกลุ่มที่ถอดรหัสไว้ (ไม่เงียบตอนจ่าย)', ctx.store && ctx.condo && ['r_mwbill_1', 'r_mwbill_2', 'r_mwcoin_1'].every(n => ctx.files.includes(n)), ctx);
  // ---------- ค รถเมล์และรถบรรทุกหกล้อ ----------
  const vt = await A.ev(`(()=>{const V=${T9}.VT,o={};['bus','truck','semi','tuk','song','loud'].forEach(k=>{const P=V[k];o[k]=P?[P.th,P.len,P.wid,P.a,P.b,P.bmax,P.snd,P.big,P.w.main,P.w.vil,P.yieldP,Math.round((P.vmax||0)*3.6),P.stop?1:0]:null});o.keys=Object.keys(V);o.sum=o.keys.reduce((a,k)=>a+V[k].w.main,0);return o})()`);
  T('ค1 ชนิดรถใหม่ 6 ชนิดบนถนนเลียบเมือง ไม่เข้าหมู่บ้าน (รถเมล์ยาว 12 เมตร น้ำหนักเกิด 6 รถบรรทุกหกล้อ 7.5 เมตร 5 รถพ่วงสิบแปดล้อ 16 เมตร เร่งช้า 2 ตุ๊กตุ๊ก 3 รถสองแถว 3 มอเตอร์ไซค์ท่อดัง 3 จากรวม 122) รถใหญ่จำกัดความเร็ว รถเมล์และสองแถวจอดรับผู้โดยสาร ชนิดเดิม 5 ชนิดยังอยู่', J(vt.bus) === J(['รถเมล์', 12, 2.5, 1, 2, 9, 'car', 'bus', 6, 0, 0.2, 50, 1]) && J(vt.truck) === J(['รถบรรทุกหกล้อ', 7.5, 2.5, 1, 2, 9, 'car', 'truck', 5, 0, 0.14, 50, 0]) && J(vt.semi) === J(['รถพ่วงสิบแปดล้อ', 16, 2.5, 0.6, 1.5, 9, 'car', 'semi', 2, 0, 0.1, 40, 0]) && J(vt.tuk) === J(['ตุ๊กตุ๊ก', 3, 1.5, 1.5, 2.5, 9, 'car', 'tuk', 3, 0, 0.1, 45, 0]) && J(vt.song) === J(['รถสองแถว', 5.5, 2, 1.5, 2.5, 9, 'car', 'song', 3, 0, 0.14, 0, 1]) && J(vt.loud) === J(['มอเตอร์ไซค์ท่อดัง', 2.2, 0.9, 2.5, 2, 10, 'car', 'loud', 3, 0, 0.05, 0, 0]) && vt.sum === 122 && ['car', 'taxi', 'moto', 'win', 'rider'].every(k => vt.keys.includes(k)), vt);
  const kf = await A.ev(`(()=>{const A=${A9},o={};o.bus=[A.bigF({big:'bus'},'pass',0),A.bigF({big:'bus'},'pass',1),A.bigF({big:'bus'},'idle')];o.truck=[A.bigF({big:'truck'},'pass',5),A.bigF({big:'truck'},'idle')];o.car=[A.bigF({big:''},'pass',1),A.bigF(null,'idle')];o.files=A.FILES20.every(n=>!!window.__AUDIO.KN.url[n]);o.used=A.used20();return o})()`);
  T('ค2 รถใหญ่ใช้ไฟล์เสียงของตัวเอง (รถเมล์ขับผ่าน 2 ไฟล์ เดินเบา 1 รถบรรทุกขับผ่าน 1 เดินเบา 1) รถเล็กไม่ใช้ ไฟล์ครบและมีที่ใช้ทุกไฟล์', J(kf.bus) === J(['r_mwbus_1', 'r_mwbus_2', 'r_mwbusid_1']) && J(kf.truck) === J(['r_mwtruck_1', 'r_mwtruckid_1']) && J(kf.car) === J(['', '']) && kf.files && kf.used.length === 0, kf);
  // รถเมล์จริงวิ่งมาหาผู้เล่นที่ยืนบนทางม้าลายฝั่งตะวันออก ช่องซ้ายขาไปตะวันออก: ต้องจอดก่อนถึงตัว เบรกลมดัง เดินเบาด้วยไฟล์รถเมล์
  await gameHour(2); await tp(A, 449, 291); await sleep(1500);
  const a0 = await A.ev(`${A9}.AIRS.n`);
  const bid = await A.ev(`(()=>{const T=${T9},RG=window.__MW.sys.city.RG,L=RG.lane.mE0,W=${W0};for(const dx of [70,80,60,90]){const u=T.add('bus','mE0',RG.sAt(L,449-dx,291),10,{id:'tb220'+dx});if(u){u.bs={bE:2,bW:2};return u.id}}return null})()`); // ส่วนที่ 3: คันนี้ทดสอบการจอดให้คนข้าม จึงให้ผ่านป้ายรถเมล์ไปแล้ว
  let seen = { stop: 0, idle: 0, minGap: 999, say: 0, pass: 0 }; const t0 = await A.mark();
  for (let i = 0; i < 80; i++) { const q = await A.ev(`(()=>{const T=${T9},u=T.V.find(v=>v.id===${J(bid)}),vo=${A9}.veh().find(v=>v.id===${J(bid)});return u?{x:u.x-12000,v:u.v,st:u.st,f:vo?vo.f:'',k:vo?vo.k:''}:null})()`); if (!q) break; if (q.f && /^r_mwbus_[12]$/.test(q.f)) seen.pass = 1; if (q.v < 0.3) { seen.stop++; seen.minGap = Math.min(seen.minGap, 447 - q.x); if (q.f === 'r_mwbusid_1' && q.k === 'idle') seen.idle = 1 } if (seen.stop >= 8 && seen.idle) break; await sleep(250) }
  const a1 = await A.ev(`${A9}.AIRS.n`); y = (await A.says(t0)).map(String); y.forEach(t => ALL.push(t)); const yt = await hearA(() => key(A, 't', 900), 300); const hit = await A.ev(`window.__MW.run('all').map(r=>r.id).filter(x=>/^tf_ped|^tf_gap|^tf_nan/.test(x))`);
  T('ค3 รถเมล์วิ่งเข้าหาผู้เล่นที่ยืนบนทางม้าลาย: จอดสนิทก่อนถึงทางม้าลาย ไม่ทับตัวผู้เล่น กด T ฟังรถ เกมบอกว่าเป็นรถเมล์', !!bid && seen.stop >= 4 && seen.minGap > -0.6 && hit.length === 0 && yt.some(t => /รถเมล์/.test(t)), [bid, seen, hit, yt, y.filter(t => /รถ/.test(t))]);
  T('ค4 รถเมล์จอดสนิทใกล้ตัว: เบรกลมปล่อยลมหนึ่งครั้ง แล้วเป็นลูปเดินเบาของรถเมล์', a1 - a0 === 1 && seen.idle === 1, [a0, a1, seen]);
  // ผู้เล่นขึ้นทางเท้า รถเมล์ออกตัวต่อ
  await tp(A, 449, 288); await sleep(600); const go = await wait(A, `(()=>{const u=${T9}.V.find(v=>v.id===${J(bid)});return !u||u.v>2})()`, 15000);
  T('ค5 ผู้เล่นพ้นถนนแล้ว รถเมล์ออกตัวไปต่อ ไม่จอดค้าง', go);
  // รถบรรทุกจริงขับผ่านผู้เล่นที่ยืนบนทางเท้าฝั่งใต้
  await tp(A, 400, 307); await sleep(800);
  const tid = await A.ev(`(()=>{const T=${T9},RG=window.__MW.sys.city.RG,L=RG.lane.mW0;for(const dx of [75,85,65,95]){const u=T.add('truck','mW0',RG.sAt(L,400+dx,304),11,{id:'tt220'+dx});if(u)return u.id}return null})()`);
  let tf = ''; for (let i = 0; i < 48; i++) { const q = await A.ev(`(()=>{const vo=${A9}.veh().find(v=>v.id===${J(tid)});return vo?vo.f+' '+vo.k:''})()`); if (/^r_mwtruck_1 pass$/.test(q)) { tf = q; break } await sleep(250) }
  T('ค6 รถบรรทุกหกล้อขับผ่านหน้าผู้เล่น: เล่นไฟล์ขับผ่านของรถบรรทุก', !!tid && tf === 'r_mwtruck_1 pass', [tid, tf]);
  await key(A, 't', 900); // ปุ่มฟังรถยังใช้ได้กับรถชนิดใหม่ (ไม่มีข้อผิดพลาด)
  // ตัวตรวจจับเบรกลม (ป้อนรายการรถตรงๆ ให้ผลแน่นอน)
  await wait(A, "!!window.__AUDIO.KN.buf['r_mwair_1']", 8000);
  const air = await A.ev(`(()=>{const A=${A9},W=${W0},x=S.x+8,y=S.y,n0=A.AIRS.n,r=[];const q=(id,v,d,big)=>({id,snd:'car',big:big===undefined?'bus':big,ln:'mE0',x,y,v,d:d===undefined?8:d});A.AIRS.pv.clear();
    A.bigTick([q('z1',0)]);r.push(A.AIRS.n-n0);A.bigTick([q('z1',6)]);A.bigTick([q('z1',1)]);r.push(A.AIRS.n-n0);A.bigTick([q('z1',0)]);r.push(A.AIRS.n-n0);A.bigTick([q('z1',0)]);r.push(A.AIRS.n-n0);
    A.bigTick([q('z2',6,200)]);A.bigTick([q('z2',0,200)]);r.push(A.AIRS.n-n0);A.bigTick([q('z3',6,8,'')]);A.bigTick([q('z3',0,8,'')]);r.push(A.AIRS.n-n0);A.bigTick([]);r.push(A.AIRS.pv.size);return r})()`);
  T('ค7 เบรกลม: รถใหญ่ที่เห็นครั้งแรกตอนจอดอยู่แล้วเงียบ วิ่งแล้วจอดสนิทดัง 1 ครั้ง จอดต่อไม่ดังซ้ำ ไกลเกิน 70 ก้าวเงียบ รถเล็กเงียบ รถหายแล้วล้างตัวจำ', J(air) === J([0, 0, 1, 1, 1, 1, 0]), air);
  const hn = await A.ev(`(()=>{const A=${A9},b0=A.VV.evBig,e0=A.VV.ev+A.VV.evFar;const r1=A.evPlay({kind:'horn',type:'bus',x:S.x+5,y:S.y}),r2=A.evPlay({kind:'horn',type:'truck',x:S.x+5,y:S.y});A.evPlay({kind:'horn',type:'car',x:S.x+5,y:S.y});return {r1,r2,big:A.VV.evBig-b0,car:A.VV.ev+A.VV.evFar-e0}})()`);
  T('ค8 ยังไม่มีเสียงแตรจริงของรถใหญ่: รถเมล์และรถบรรทุกไม่บีบแตรด้วยไฟล์แตรรถยนต์ (เงียบ นับไว้) รถเก๋งยังบีบแตรได้เหมือนเดิม', hn.r1 === false && hn.r2 === false && hn.big === 2 && hn.car === 1, hn);
  // ---------- ง ล้อรถทับแผ่นเหล็กบนถนนเลียบเมือง ----------
  await tp(A, 226, 288); await sleep(900); const dec = await wait(A, "!!window.__AUDIO.KN.buf['r_mwplate_1']", 12000); // ยืนใกล้แผ่นเหล็ก ระบบเสียงต้องถอดรหัสไฟล์ล่วงหน้าเอง
  T('ง0 เดินเข้าใกล้แผ่นเหล็ก: ไฟล์เสียงแผ่นเหล็กถูกถอดรหัสล่วงหน้าเองภายใน 12 วินาที (รถคันแรกไม่เงียบ)', dec, dec);
  const pl = await A.ev(`(()=>{const A=${A9},W=${W0},px=W.X0+A.PLT.x,y=W.Y0+291,n0=A.PLT.n,r=[];const q=(id,x,v,o)=>Object.assign({id,snd:'car',big:'',ln:'mE0',x,y,v,d:5},o||{});A.PLT.pv.clear();
    A.bigTick([q('c1',px-3,10)]);A.bigTick([q('c1',px+1,10)]);r.push(A.PLT.n-n0);A.bigTick([q('c1',px+4,10)]);r.push(A.PLT.n-n0);
    A.bigTick([q('m1',px-3,10,{snd:'moto'})]);A.bigTick([q('m1',px+1,10,{snd:'moto'})]);r.push(A.PLT.n-n0);
    A.bigTick([q('c2',px-1,1)]);A.bigTick([q('c2',px+1,1)]);r.push(A.PLT.n-n0);
    A.bigTick([q('c3',px-30,10)]);A.bigTick([q('c3',px+30,10)]);r.push(A.PLT.n-n0);
    A.bigTick([q('c4',px-3,10,{ln:'s1wo'})]);A.bigTick([q('c4',px+1,10,{ln:'s1wo'})]);r.push(A.PLT.n-n0);
    A.bigTick([q('c5',px+2,10,{ln:'mW0',y:W.Y0+304})]);A.bigTick([q('c5',px-2,10,{ln:'mW0',y:W.Y0+304})]);r.push(A.PLT.n-n0);A.bigTick([]);r.push(A.PLT.pv.size);r.push(A.plNear());return r})()`);
  T('ง1 แผ่นเหล็ก: รถยนต์ข้ามคอลัมน์ของแผ่นเหล็กดัง 1 ครั้ง ไม่ดังซ้ำ จักรยานยนต์เงียบ รถที่คลานช้าเงียบ ตำแหน่งกระโดดไกลเงียบ รถในซอยเงียบ ฝั่งขาไปตะวันตกดังเช่นกัน', J(pl) === J([1, 1, 1, 1, 1, 1, 2, 0, true]), pl);
  const n1 = await A.ev(`${A9}.PLT.n`); const cid = await A.ev(`(()=>{const T=${T9},RG=window.__MW.sys.city.RG,L=RG.lane.mE0;for(const dx of [40,50,34,58]){const u=T.add('car','mE0',RG.sAt(L,226-dx,291),10,{id:'tc220'+dx});if(u)return u.id}return null})()`);
  const crossed = await wait(A, `(()=>{const u=${T9}.V.find(v=>v.id===${J(cid)});return !u||u.x-12000>232})()`, 15000); await sleep(400); const n2 = await A.ev(`${A9}.PLT.n`);
  T('ง2 รถเก๋งจริงของตัวจำลองวิ่งข้ามแผ่นเหล็กตอนผู้เล่นยืนอยู่ข้างถนน: เสียงล้อทับแผ่นเหล็กดัง', !!cid && crossed && n2 > n1, [cid, crossed, n1, n2]);
  await tp(A, 420, 288); await sleep(600); const far = await A.ev(`${A9}.plNear()`);
  T('ง3 ยืนห่างแผ่นเหล็กเกินระยะ ไม่ขอถอดรหัสไฟล์แผ่นเหล็ก', far === false, far);
  // ---------- ช วินส่งถึงที่หมาย (ผู้บงการแจ้ง 12 ธ.ค. 00:38 วินปล่อยลงก่อนถึง) ----------
  await gameHour(3); await playMode(A); await tp(A, 400, 308); await sleep(700); await phone(/^เรียกวินมอเตอร์ไซค์/); await pick(A, /^ลานกลางสวนสาธารณะรื่นรมย์/); await sleep(500); m = await A.st();
  const cf = m.items ? m.items[0] : ''; const gl = await A.ev(`(()=>{const q=${PH}.ride();return 1})()`); await pick(A, /^ยืนยัน/); const tW = await A.mark();
  const came = await wait(A, `${PH}.ride().ph==='wait'`, 60000); await sleep(400); await key(A, 'Enter', 600); const rode = await wait(A, `${PH}.ride().ph==='ride'`, 5000); const rs = await A.ev(`(()=>{const r=${PH}.ride();return {rest:r.rest,n:r.path?r.path.length:0,end:r.w?[r.w.x-12000,r.w.y-40000]:null}})()`);
  const fin = await wait(A, `${PH}.ride().ph!=='ride'`, 150000); await sleep(600); y = (await A.says(tW)).map(String); y.forEach(t => ALL.push(t)); const pe = await A.ev(`(()=>{const W=${W0};return {x:S.x-12000,y:S.y-40000,tile:W.tileAt(S.x,S.y),T:[W.T.PATH,W.T.GRASS,W.T.GRAVEL,W.T.PLAZA]}})()`);
  T('ช1 นั่งวินไปลานกลางสวนสาธารณะ: เกมไม่บอกว่าต้องเดินต่อ รถพาไปถึงที่หมายในสวน เกมบอกว่าถึงลานกลางสวนแล้ว ไม่ปล่อยลงกลางทาง', !/รถส่งได้ถึง/.test(cf) && came && rode && rs.rest === 0 && fin && y.some(t => /^ถึงลานกลางสวนสาธารณะรื่นรมย์.*แล้ว เจ้าลงจากรถ/.test(t)) && !y.some(t => /คนขับขอส่งเจ้าตรงนี้/.test(t)) && rs.end && Math.abs(pe.x - rs.end[0]) + Math.abs(pe.y - rs.end[1]) <= 2, [cf, came, rode, rs, fin, pe, y.slice(-3)]);
  await sleep(7000);
  // ---------- จ ตุ๊กแกกลางคืน ----------
  let hh = await gameHour(22); let spot = null; for (const q of [[298, 250], [298, 200], [250, 150], [200, 200], [298, 120]]) { await tp(A, q[0], q[1]); await sleep(300); if (await A.ev(`!!${A9}.houseAt('mwscro')`)) { spot = q; break } }
  const k0 = await A.ev(`(()=>{const A=${A9};A.NT.next=1;return {n:A.NT.n,on:A.ntOn()}})()`); await wait(A, `${A9}.NT.n>${k0.n}`, 6000); const k1 = await A.ev(`(()=>{const A=${A9},L=A.NT.last;return {n:A.NT.n,d:L?Math.round(Math.hypot(L[0]-S.x,L[1]-S.y)):-1,next:A.NT.next-Date.now(),need:A.vNeed().includes('r_mwtokay_1')}})()`);
  T('จ1 กลางคืน (22 นาฬิกาของเกม) ยืนในหมู่บ้าน: ตุ๊กแกร้องจากหน้าตัวบ้านจริง (บ้านที่ประตูรั้วห่าง 10 ถึง 40 ก้าว) แล้วตั้งเวลาครั้งถัดไปห่าง 70 ถึง 160 วินาที', hh === 22 && !!spot && k0.on && k1.n === k0.n + 1 && k1.d >= 8 && k1.d <= 46 && k1.next > 60000 && k1.next <= 161000 && k1.need, [hh, spot, k0, k1]);
  await tp(A, st[0], st[1]); await sleep(900); const k2 = await A.ev(`(()=>{const A=${A9};A.NT.next=1;return {n:A.NT.n,on:A.ntOn()}})()`); await sleep(1200); const k3 = await A.ev(`(()=>{const A=${A9};return {n:A.NT.n,next:A.NT.next}})()`);
  T('จ2 กลางคืนแต่อยู่ในร้านสะดวกซื้อ: ไม่ได้ยินตุ๊กแก ตัวตั้งเวลาถูกล้าง', k2.on === false && k3.n === k2.n && k3.next === 0, [k2, k3]);
  hh = await gameHour(12); if (spot) await tp(A, spot[0], spot[1]); await sleep(600); const k4 = await A.ev(`(()=>{const A=${A9};A.NT.next=1;return {n:A.NT.n,on:A.ntOn()}})()`); await sleep(1200); const k5 = await A.ev(`(()=>{const A=${A9};return {n:A.NT.n,next:A.NT.next}})()`);
  T('จ3 กลางวัน (12 นาฬิกาของเกม): ตุ๊กแกไม่ร้อง ตัวตั้งเวลาถูกล้าง', hh === 12 && k4.on === false && k5.n === k4.n && k5.next === 0, [hh, k4, k5]);
  // ---------- ซ รอบ 220 ส่วนที่ 3: รถชนิดใหม่ ป้ายรถเมล์ ตู้แช่ในร้าน เสียงในสวน ----------
  hh = await gameHour(2);
  const zk6 = await A.ev(`(()=>{const A=${A9},o={};['semi','tuk','song','loud'].forEach(b=>{const q={big:b};o[b]=[A.bigF(q,'pass',0),A.bigF(q,'pass',1),A.bigF(q,'idle'),A.bigF(q,'run'),A.bigG(q)]});o.bus=A.bigG({big:'bus'});o.car=[A.bigG({big:''}),A.bigG(null),A.bigOn({big:'car'})];o.used=A.used20();o.n=A.FILES20.length;o.f20=A.F20().length;o.all=A.F20().every(n=>!!window.__AUDIO.KN.url[n]);return o})()`);
  T('ซ1 รถชนิดใหม่ใช้ไฟล์ของตัวเองเท่านั้น (รถพ่วงขับผ่านและเดินเบา ตุ๊กตุ๊กลูปเครื่องทั้งตอนวิ่งและจอด สองแถวขับผ่านและเดินเบา มอเตอร์ไซค์ท่อดังขับผ่าน 2 ไฟล์ ไม่มีเสียงเดินเบา) รถใหญ่ดังกว่ารถเก๋ง ไฟล์ใหม่ 25 ไฟล์ฝังครบ (เสียงรถและเสียงในโลก 21 ไฟล์ เสียงของผู้เล่น 4 ไฟล์) และมีที่ใช้ทุกไฟล์',
    J(zk6.semi) === J(['r_mwsemi_1', 'r_mwsemi_1', 'r_mwsemiid_1', '', 1.7]) && J(zk6.tuk) === J(['', '', 'r_mwtuk_1', 'r_mwtuk_1', 1.3]) && J(zk6.song) === J(['r_mwsong_1', 'r_mwsong_1', 'r_mwsongid_1', '', 1.2]) && J(zk6.loud) === J(['r_mwloud_1', 'r_mwloud_2', '', '', 1.6]) && zk6.bus === 1.5 && J(zk6.car) === J([1, 1, false]) && zk6.used.length === 0 && zk6.n === 21 && zk6.f20 === 25 && zk6.all, zk6);
  const zkd = await A.ev(`(()=>{const A=${A9},q=(big,v,dx)=>({id:'k'+big+v+dx,snd:'car',big,ln:'mE0',x:S.x-dx,y:S.y,hx:1,hy:0,v,st:'cruise',d:Math.abs(dx)}),K=(x,vo)=>A.kindOf(x,vo||null);
    return {tukRun:K(q('tuk',8,20)),tukIdle:K(q('tuk',1,20)),tukSw:K(q('tuk',4,20),{k:'idle'}),tukHold:K(q('tuk',8,100),{k:'run'}),tukFar:K(q('tuk',8,130),{k:'run'}),loudSlow:K(q('loud',1,10)),loudPass:K(q('loud',10,20)),semiIdle:K(q('semi',1,20)),semiPass:K(q('semi',10,20)),songPass:K(q('song',10,20)),carIdle:K(q('',1,20))}})()`);
  T('ซ2 ตัวเลือกเสียงของรถชนิดใหม่: ตุ๊กตุ๊กวิ่งเป็นลูปเครื่องตามตัวรถ จอดเป็นเดินเบา ถือลูปไว้ถึง 125 ก้าว มอเตอร์ไซค์ท่อดังจอดแล้วเงียบ (ไม่ใช้เสียงรถเก๋งแทน) ขับผ่านเริ่มให้ยอดเสียงตรงจังหวะผ่านหน้า รถพ่วงและสองแถวเหมือนรถยนต์ รถเก๋งยังเหมือนเดิม',
    J(zkd.tukRun) === J(['run', 0]) && J(zkd.tukIdle) === J(['idle', 0]) && J(zkd.tukSw) === J(['', 0]) && J(zkd.tukHold) === J(['run', 0]) && J(zkd.tukFar) === J(['', 0]) && J(zkd.loudSlow) === J(['', 0]) && J(zkd.loudPass) === J(['pass', 1]) && J(zkd.semiIdle) === J(['idle', 0]) && J(zkd.semiPass) === J(['pass', 1]) && J(zkd.songPass) === J(['pass', 1]) && J(zkd.carIdle) === J(['', 0])/* รอบ 265: เสียงเครื่องรถเก๋งอยู่ชั้น EO ไม่ใช้ช่องนี้ */, zkd);
  const zmx = await A.ev(`(()=>{const T=${T9},TM=window.__MW.sys.time,at=h=>{let ms=Date.now();for(let i=0;i<70;i++){if(TM.parts(TM.gOf(ms)).h===h)return ms;ms+=60000}return 0},D=at(12),N=at(3),c=ms=>{const o={};for(let i=0;i<1220;i++){const k=T.pickT('main',(i+.5)/1220,ms);o[k]=(o[k]|0)+1}return o};return {d:c(D),n:c(N),z:c(0),hD:D?TM.parts(TM.gOf(D)).h:-1,hN:N?TM.parts(TM.gOf(N)).h:-1}})()`); // ชั่วโมงของจราจรเป็นนาฬิกาของเกม (1 ชั่วโมงจริง = 1 วันของเกม) หาเวลาเซิร์ฟเวอร์ที่ตรง 12 นาฬิกาและตี 3 ของเกม
  T('ซ8 ชนิดรถตามเวลา: กลางวันมีรถเมล์ ตุ๊กตุ๊ก สองแถวตามน้ำหนักเกิด กลางดึก (ตี 3 ของเกม) รถสองแถวไม่วิ่ง รถเมล์เหลือราวหนึ่งในสี่ ตุ๊กตุ๊กราวครึ่งหนึ่ง รถอื่นยังเกิดตามปกติ ตัวเลือกชนิดรถไม่มีเวลาใช้ตารางกลางวัน',
    zmx.hD === 12 && zmx.hN === 3 && zmx.d.bus >= 55 && zmx.d.bus <= 65 && zmx.d.song >= 27 && zmx.d.tuk >= 27 && !zmx.n.song && zmx.n.bus >= 12 && zmx.n.bus <= 20 && zmx.n.tuk >= 13 && zmx.n.tuk <= 19 && zmx.n.car > zmx.d.car && zmx.n.semi >= 18 && J(zmx.z) === J(zmx.d), zmx);
  // รถจริงของตัวจำลองวิ่งผ่านผู้เล่นที่ยืนบนทางเท้า (ป้อนรถทีละคัน ฟังว่าระบบเสียงเล่นไฟล์ของชนิดนั้น)
  const zvRun = async (t, ln, x0, yy, v, re, tag) => { const id = await A.ev(`(()=>{const FR=(T,ln,s,len)=>T.LS().V.every(w=>w.ln!==ln||Math.abs(w.s-s)>len+w.P.len+8);const T=${T9},RG=window.__MW.sys.city.RG,L=RG.lane.${ln};for(const dx of [70,80,60,90,100,110]){const s=RG.sAt(L,${x0}+(${ln === 'mE0' ? -1 : 1})*dx,${yy});if(!FR(T,'${ln}',s,T.VT['${t}'].len))continue;const u=T.add('${t}','${ln}',s,${v},{id:'${tag}'+dx});if(u){u.bs={bE:2,bW:2};return u.id}}return null})()`); let got = ''; for (let i = 0; i < 56 && id; i++) { const f = await A.ev(`(()=>{const vo=${A9}.veh().find(v=>v.id===${J(id)});return vo?vo.f+' '+vo.k:''})()`); if (re.test(f)) { got = f; break } await sleep(250) } return [id, got] };
  await tp(A, 400, 307); await sleep(700);
  const zrTuk = await zvRun('tuk', 'mW0', 400, 304, 11, /^r_mwtuk_1 run$/, 'tk220');
  const zrSemi = await zvRun('semi', 'mW0', 400, 304, 10, /^r_mwsemi_1 pass$/, 'ts220');
  await tp(A, 400, 288); await sleep(700);
  const zrLoud = await zvRun('loud', 'mE0', 400, 291, 12, /^r_mwloud_[12] pass$/, 'tl220');
  const zrSong = await zvRun('song', 'mE0', 400, 291, 11, /^r_mwsong_1 pass$/, 'tg220');
  T('ซ3 รถจริงวิ่งผ่านหน้าผู้เล่น: ตุ๊กตุ๊กเล่นลูปเครื่องของตุ๊กตุ๊ก รถพ่วงเล่นไฟล์ขับผ่านของรถพ่วง มอเตอร์ไซค์ท่อดังเล่นไฟล์ของตัวเอง รถสองแถวเล่นไฟล์ขับผ่านของสองแถว', !!zrTuk[1] && !!zrSemi[1] && !!zrLoud[1] && !!zrSong[1], [zrTuk, zrSemi, zrLoud, zrSong]);
  await hearA(() => key(A, 't', 900), 300); // ปุ่มฟังรถใช้ได้กับรถชนิดใหม่ (ไม่มีข้อผิดพลาด ข้อความตรวจในข้อ ฉ7)
  // ป้ายรถเมล์ขาไปตะวันออก: รถเมล์จริงจอดที่ป้าย เปิดประตู รอ แล้วออกตัว ผู้เล่นยืนบนทางเท้าข้างป้าย
  await tp(A, 382, 288); await sleep(800);
  const ze0 = await A.ev(`(()=>{const A=${A9},T=${T9};return {bdo:A.VV.evK.bdo|0,bgo:A.VV.evK.bgo|0,bsN:T.TF.bsN|0,air:A.AIRS.n}})()`);
  const zbsId = await A.ev(`(()=>{const FR=(T,ln,s,len)=>T.LS().V.every(w=>w.ln!==ln||Math.abs(w.s-s)>len+w.P.len+8);const T=${T9},RG=window.__MW.sys.city.RG,L=RG.lane.mE0;for(const dx of [60,70,50,80,45,85]){const s=RG.sAt(L,380-dx,291);if(!FR(T,'mE0',s,12))continue;const u=T.add('bus','mE0',s,10,{id:'tbs220'+dx});if(u){u.bs={bE:1};return u.id}}return null})()`);
  const zbsS = { arr: 0, gap: 99, idle: 0, door: 0, dwell: 0, left: 0, t0: 0, t1: 0 };
  for (let i = 0; i < 300 && zbsId; i++) {
    const q = await A.ev(`(()=>{const T=${T9},A=${A9},u=T.LS().V.find(v=>v.id===${J(zbsId)}),B=T.bsOf('mE0'),vo=A.veh().find(v=>v.id===${J(zbsId)});return u?{v:u.v,bsT:u.bsT||0,bdo:u.bdo||0,st:(u.bs||{}).bE,gap:Math.abs(B.s-u.s),f:vo?vo.f+' '+vo.k:'',bd:A.VV.evK.bdo|0,bg:A.VV.evK.bgo|0}:null})()`);
    if (!q) break; if (q.bsT && !zbsS.arr) { zbsS.arr = 1; zbsS.gap = q.gap; zbsS.t0 = Date.now() } if (q.bsT && q.f === 'r_mwbusid_1 idle') zbsS.idle = 1; if (q.bd > ze0.bdo) zbsS.door = 1;
    if (zbsS.arr && q.st === 2 && !zbsS.t1) { zbsS.t1 = Date.now(); zbsS.dwell = Math.round((zbsS.t1 - zbsS.t0) / 100) / 10 } if (q.st === 2 && q.v > 2) { zbsS.left = 1; break } await sleep(250) }
  const ze1 = await A.ev(`(()=>{const A=${A9},T=${T9};return {bdo:A.VV.evK.bdo|0,bgo:A.VV.evK.bgo|0,bsN:T.TF.bsN|0,air:A.AIRS.n,bad:window.__MW.run('all').map(r=>r.id).filter(x=>/^tf_|^au_/.test(x))}})()`);
  T('ซ4 รถเมล์จริงจอดที่ป้ายรถเมล์ (หน้ารถตรงป้ายไม่เกิน 2.5 เมตร) เบรกลมดังตอนจอดสนิท ระหว่างจอดเป็นเสียงเดินเบาของรถเมล์ ได้ยินเสียงประตูเปิด 1 ครั้ง จอดรอ 12 ถึง 30 วินาที แล้วได้ยินเสียงออกตัว 1 ครั้ง รถเมล์ออกจากป้ายไปต่อ ไม่มีกฎของจราจรหรือเสียงไม่ผ่าน',
    !!zbsId && zbsS.arr && zbsS.gap < 2.5 && zbsS.idle && zbsS.door && ze1.bdo - ze0.bdo === 1 && ze1.bgo - ze0.bgo === 1 && zbsS.dwell >= 11 && zbsS.dwell <= 32 && zbsS.left && ze1.bsN - ze0.bsN >= 1 && ze1.air - ze0.air >= 1 && ze1.bad.length === 0, [zbsId, zbsS, ze0, ze1]);
  // ตู้แช่ในร้านสะดวกซื้อ
  await tp(A, 371, 327); await sleep(600); const zc1 = await wait(A, `${A9}.COOL.on===1`, 9000); const zcg1 = await A.ev(`${A9}.COOL.g`);
  await tp(A, 331, 321); await sleep(1200); const zc2 = await A.ev(`(()=>{const A=${A9};return {on:A.COOL.on,g:A.COOL.g}})()`);
  await tp(A, 400, 288); await sleep(1000); const zc3 = await A.ev(`(()=>{const A=${A9};return {on:A.COOL.on,n:A.COOL.n,err:A.COOL.err}})()`);
  T('ซ5 ในร้านสะดวกซื้อยืนข้างแถวตู้แช่ ได้ยินลูปตู้แช่ เดินไปฝั่งเคาน์เตอร์ (ห่างตู้แช่เกิน 9 ก้าว) เสียงตู้แช่หยุด ออกจากร้านแล้วไม่มีเสียงตู้แช่', zc1 && zcg1 > 0.15 && zc2.on === 0 && zc2.g === 0 && zc3.on === 0 && zc3.n > 0 && zc3.err === 0, [zc1, zcg1, zc2, zc3]);
  // เสียงในสวนสาธารณะ: กลางวันนก กลางคืนจิ้งหรีด ดังตามระยะที่เข้าไปในสวน
  hh = await gameHour(10); await tp(A, 150, 460); await sleep(600); const zp1 = await wait(A, `${A9}.PKB.on==='r_mwbird_1'`, 9000); const zpg1 = await A.ev(`${A9}.PKB.g`);
  await tp(A, 150, 308); await sleep(1200); const zp2 = await A.ev(`(()=>{const A=${A9};return {on:A.PKB.on,g:A.PKB.g,dep:A.pkDep()}})()`);
  await tp(A, 460, 400); await sleep(1500); const zp6 = await A.ev(`(()=>{const A=${A9};return {on:A.PKB.on,g:A.PKB.g,dep:A.pkDep()}})()`); // กลางที่ดินว่างลานกรวด
  await tp(A, 298, 250); await sleep(1200); const zp3 = await A.ev(`(()=>{const A=${A9};return {on:A.PKB.on,g:A.PKB.g}})()`);
  const zhh2 = await gameHour(22); await tp(A, 150, 460); await sleep(600); const zp4 = await wait(A, `${A9}.PKB.on==='r_mwcrick_1'`, 9000);
  await tp(A, st[0], st[1]); await sleep(1200); const zp5 = await A.ev(`(()=>{const A=${A9};return {on:A.PKB.on,err:A.PKB.err}})()`);
  T('ซ6 สวนสาธารณะและที่ดินว่าง: กลางวัน (10 นาฬิกาของเกม) กลางสวนได้ยินนกร้องดังเต็มที่ กลางที่ดินว่างได้ยินนกเบากว่าในสวนเล็กน้อย ยืนบนทางเท้าหน้ารั้วสวนได้ยินเบาลง ห่างสวนมากไม่ได้ยิน กลางคืน (22 นาฬิกา) กลางสวนเป็นเสียงจิ้งหรีด อยู่ในร้านไม่ได้ยิน',
    hh === 10 && zp1 && zpg1 > 0.2 && zp6.on === 'r_mwbird_1' && zp6.dep > 50 && zp6.g > zpg1 * 0.7 && zp6.g < zpg1 * 0.9 && zp2.on === 'r_mwbird_1' && zp2.g > 0 && zp2.g < zpg1 * 0.6 && zp2.dep < 0 && zp3.on === '' && zp3.g === 0 && zhh2 === 22 && zp4 && zp5.on === '' && zp5.err === 0, [hh, zp1, zpg1, zp6, zp2, zp3, zhh2, zp4, zp5]);
  // ฉีดความผิดพลาด: ตัวกันของส่วนที่ 3 จับได้และซ่อมได้
  await tp(A, 298, 250); await sleep(900); // ยืนบนถนนในหมู่บ้าน นอกร้านและไกลจากสวน ค่าที่ฉีดจึงผิดจริง
  const zij = await A.ev(`(()=>{const A=${A9},T=${T9},M=window.__MW,RG=window.__MW.sys.city.RG,o={};
    A.COOL.on=1;A.PKB.on='r_mwbird_1';let u=null;const FR=(T,ln,s,len)=>T.LS().V.every(w=>w.ln!==ln||Math.abs(w.s-s)>len+w.P.len+8);for(const x of [150,120,180,90,210,60]){const s=RG.sAt(RG.lane.mW0,x,304);if(!FR(T,'mW0',s,12))continue;u=T.add('bus','mW0',s,8,{id:'tij220'+x});if(u)break}
    if(u){u.bs={bW:1};u.bsT=T.LS().simT-50000;u.bsD=1e9;u.bdo=1}o.b1=M.run('all').map(r=>r.id).filter(k=>/^au_cool$|^au_park$|^tf_bstop$/.test(k)).sort();
    ['au_cool','au_park','tf_bstop'].forEach(k=>{const r=M.G.find(g=>g.id===k);if(r&&r.fix)r.fix()});o.u=u?[u.bsT,u.bs.bW]:null;o.c=[A.COOL.on,A.PKB.on];o.b2=M.run('all').map(r=>r.id).filter(k=>/^au_cool$|^au_park$|^tf_bstop$/.test(k));return o})()`);
  T('ซ7 ฉีดความผิดพลาด: เสียงตู้แช่ค้างนอกร้าน เสียงสวนค้างนอกสวน รถเมล์จอดค้างที่ป้ายนานเกิน 40 วินาที กฎ au_cool au_park tf_bstop จับได้ทั้ง 3 ข้อ ตัวซ่อมปิดเสียงที่ค้างและปล่อยรถออกจากป้าย แล้วกฎผ่าน',
    J(zij.b1) === J(['au_cool', 'au_park', 'tf_bstop']) && J(zij.c) === J([0, '']) && !!zij.u && zij.u[0] === 0 && zij.u[1] === 2 && zij.b2.length === 0, zij);
  hh = await gameHour(12); await sleep(600); // ข้อ ฉ2 ฉีดตัวตั้งเวลาตุ๊กแกตอนกลางวัน กลับมาเป็นกลางวันก่อน
  // ---------- ฉ ตัวกัน ไฟล์เสียง ข่าว คู่มือ ----------
  const ru = await A.ev(`(()=>{const G=window.__MW.G,ids=G.map(r=>r.id);return {n:ids.length,has:['au_files20','au_used20','au_big','au_night','au_cash','au_cool','au_park','tf_bstop','tf_nw','ph_vib','ph_news20','ph_guide20'].filter(k=>!ids.includes(k)),sv:ids.includes('sv_phR')}})()`); const rr = await rules(A);
  T('ฉ1 กฎตรวจและซ่อมใหม่ของรอบ 220 ครบ 12 ข้อ กฎทั้งหมดผ่าน ไม่มีข้อผิดพลาดของโลกปัจจุบัน', ru.has.length === 0 && ru.sv && ru.n >= 258 && rr.bad.length === 0 && rr.err === e9, [ru, rr, e9]);
  const inj = await A.ev(`(()=>{const A=${A9},M=window.__MW,o={};A.NT.next=12345;o.b1=M.run('all').map(r=>r.id).filter(k=>/^au_night$/.test(k));return o})()`); await sleep(500); Object.assign(inj, await A.ev(`(()=>{const A=${A9},M=window.__MW;return {next:A.NT.next,b2:M.run('all').map(r=>r.id)}})()`));
  T('ฉ2 ฉีดความผิดพลาด: ตัวตั้งเวลาตุ๊กแกค้างตอนกลางวัน กฎ au_night จับได้ทันที ลูปเสียงล้างค่าเองในรอบถัดไป (ค่ากลับเป็น 0) แล้วกฎผ่าน', inj.b1.length === 1 && inj.next === 0 && inj.b2.length === 0, inj);
  const fl = await A.ev(`(()=>{const A=${A9},U=window.__AUDIO,L=A.F20();return {n:L.length,cr:L.filter(k=>!/^Freesound เลขเสียง \\d+ .*ผู้บันทึก .* ใบอนุญาต (CC0|CC BY 3\\.0) .* รอบ 220$/.test(String(U.KNBY[k]||''))),dur:Math.round(L.reduce((a,k)=>a+(+U.KN.dur[k]||0),0)*10)/10,f19:A.F19().length,f9r:A.F9R().length,lab:L.filter(k=>!A.LAB[k]),own:A.own(),tot:typeof KN_TOTAL==='number'?KN_TOTAL:-1}})()`);
  T('ฉ3 เสียงใหม่ 25 ไฟล์ฝังครบ มีที่มาจาก Freesound ชื่อผู้บันทึก ใบอนุญาต CC0 หรือ CC BY 3.0 และป้ายรอบ 220 ทุกไฟล์ ยาวรวมไม่เกิน 130 วินาที ไฟล์ของรอบ 219 ยังนับได้ 14 ไฟล์ ทุกไฟล์มีป้ายหน้าที่และเจ้าของเดียว', fl.n === 25 && fl.cr.length === 0 && fl.dur > 80 && fl.dur <= 130 && fl.f19 === 14 && fl.lab.length === 0 && fl.own.length === 0 && (fl.tot === -1 || fl.tot >= 1188), fl);
  const nw = await A.ev(`(()=>{const a=NEWS.find(n=>n&&n.gd==='r220'),b=NEWS.find(n=>n&&n.gd==='r219');return {a:a?[a.id,a.h,a.b.length]:null,b:b?b.id:null,top:NEWS.slice().sort((x,y)=>y.id-x.id)[0].gd,ann:(DAILY_ANN.includes('รอบ 220')&&DAILY_ANN.includes('โหมดสั่น')||/รอบ 22[1-9]/.test(DAILY_ANN))&&!/บัตร|นิยาย/.test(DAILY_ANN)}})()`);/* รอบ 221: ประกาศ F4 เป็นของรอบที่ใหม่กว่าได้ (ข่าวเดิมของรอบ 220 อยู่ใน F5 ครบ) */
  T('ฉ4 ข่าว F5 ของรอบ 220 อยู่เหนือข่าวรอบ 219 และเป็นข่าวล่าสุด (หรือมีข่าวของรอบที่ใหม่กว่าอยู่บนสุด) ประกาศประจำวัน F4 เป็นของรอบ 220 หรือรอบที่ใหม่กว่า', !!nw.a && nw.a[0] > nw.b && nw.a[2] === 8 && /^รอบ 220: /.test(nw.a[1]) && /^r2[2-9][0-9][a-z]?$/.test(nw.top)/* รอบ 233: ข่าวบนสุดเป็นของรอบ 230 ขึ้นไปได้ (เดิมรับเฉพาะ r22x ตกตั้งแต่รอบ 230) */ && nw.ann, nw);/* รอบ 222: ข่าวรอบใหม่แบ่งเป็นตอน เช่น r222b r222c จึงรับตัวอักษรท้ายด้วย */
  await playMode(A); y = await hearA(() => A.ev('(window.__GOPEN.r220(),1)'), 500); m = await A.st();
  T('ฉ5 คู่มือละเอียดของรอบ 220 เปิดได้ มี 7 เรื่องกับรายการกลับ อ่านเรื่องโหมดสั่นได้', m.mode === 'menu' && /^คู่มือ โหมดสั่น เสียงแบงก์ รถใหญ่ ตุ๊กตุ๊ก สองแถว และเสียงเมือง รอบ 220$/.test(String(m.t)) && m.items.length === 8 && /^โทรศัพท์มือถือมีโหมดสั่นแล้ว/.test(m.items[0]) && m.items[7] === 'กลับคู่มือเกม', [m.t, m.items && m.items.length]);
  await playMode(A);
  const mob = await A.ev(`(()=>{const a=MAIN.find(x=>x[1]==='KeyC'),p=document.querySelector('#pad [data-code="KeyC"]');return {main:a?a[0]:'',pad:p?p.textContent:'',al:p?p.getAttribute('aria-label'):''}})()`);
  T('ฉ6 ปุ่มโทรศัพท์บนมือถือยังครบ (เมนูและแผงปุ่มสัมผัส มีป้ายให้ตัวอ่านหน้าจอ) โหมดสั่นเข้าได้จากรายการเดิม ไม่มีปุ่มใหม่ที่ต้องผูก', mob.main === 'โทรศัพท์มือถือ (C)' && mob.pad === 'โทรศัพท์' && mob.al === 'ปุ่ม โทรศัพท์', mob);
  await sleep(4500); const ck = await chk(A), ckB = await chk(B), dg = await A.dgh(), eA = A.errs(), eB = B.errs(), bs = badSay(ALL), mwE = await A.ev('window.__MW.err');
  T('ฉ7 ตัวตรวจเบื้องหลังของเกมว่างทั้งสองเครื่อง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล ข้อความที่พูดไม่มีคำต้องห้ามหรือค่าเสีย', ck.length === 0 && ckB.length === 0 && dg.length === 0 && eA.length === 0 && eB.length === 0 && bs.length === 0 && mwE === e9, [ck, ckB, dg, eA, eB, bs, mwE, e9]);
  await H.close(); process.exit(done('รอบ 220 เสียงบันทึกจริงชุดใหม่') ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(3) });
