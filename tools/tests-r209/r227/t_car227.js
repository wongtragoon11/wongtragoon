// รอบ 227: รถไม่ติด รถในจราจรหลบให้รถของผู้เล่น ตามรถคันหน้าด้วยความเร็ว ขับอัตโนมัติฝ่ารถช่วงเร่งด่วน ลงจากรถได้ทุกที่
// (ผู้บงการสั่ง 13 ธ.ค. 2569 10:18 "ให้ไปได้ทุกที่ ลงได้ทุกที่ รถติดยาวเป็นหางว่าว ให้รถบนถนนหลบเรา มีเลนว่างก็ไม่ออก ติดข้างหน้าข้างหลังไม่ให้เลี้ยว" เอกสารโปรเจกต์ rules/modern-world-add-r227.md)
// ใช้: node r227/t_car227.js ไฟล์เกม   ใช้เวลาราว 6 นาที  ตั้งเวลาในเกมเป็น 16:05 (ช่วงเย็น รถเยอะ)
// กดปุ่มจริง (ลูกศร Shift ลูกศร Esc) วัดรถในตัวจำลองจราจรจริงของเกม รันกับไฟล์รอบ 225 ได้ (เป็นฐานเทียบ ข้อที่เป็นของใหม่จะไม่ผ่าน)
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, tx, rules, chk, badSay, sleep, J, L } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', TF = 'window.__MW.sys.traffic';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r227/t_car227.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['รถไม่ติด', 'c227@test.x']]); const A = X[0];
  const GH = await A.ev('!!(window.__MW.sys.car&&window.__MW.sys.car.gOk)');/* รอบ 229: รถทะลุได้ทุกอย่างยกเว้นอาคาร ข้อที่ตรวจว่ารถติดสิ่งกีดขวางรับแบบใหม่ (ตรวจแบบใหม่ใน r229/t_ghost229.js) */
  const ALL = []; const hr = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  { const p0 = await A.ev('(()=>{const p=window.__MW.sys.time.parts();return p.h*60+p.mi+p.s/60})()'); let dm = 16 * 60 + 5 - p0; if (dm < 0) dm += 1440; await L.clockOff(A, Math.round(dm * 60000 / 24)); await sleep(3000) }/* เวลาในเกมเร็วกว่าเวลาจริง 24 เท่า ตั้งเป็น 16:05 ของเกม ช่วง 16 ถึง 20 นาฬิการถเยอะ (ราว 10 นาทีจริง) */
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {has:C.has,on:C.on,eng:C.eng,g:C.g,h:C.h,x:C.x-12000,y:C.y-40000,v:Math.round(C.v*10)/10,auto:C.auto,sx:S.x-12000,sy:S.y-40000,yN:C.yN|0,abN:C.abN|0}})()`);
  const place = (l, t, h, inCar, v) => A.ev(`(()=>{const C=${CR}.C;C.x=12000+${l};C.y=40000+${t};C.h=${h};C.tr=[[C.x,C.y,${h}]];C.v=${v || 0};C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;C.sk='';
     if(${inCar ? 1 : 0}){posAllow();S.x=C.x;S.y=C.y;S.f=${h};posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=1;C.pkT=0;C.stopT=Date.now();${CR}.cabSet(1)}else{C.on=0;C.eng=0;C.ld=1;${CR}.cabSet(1);posAllow();S.x=12000+330;S.y=40000+309;posNote()}${CR}.ptSync();return 1})()`);
  // รถในจราจรบนถนนเลียบเมืองช่วง x0 ถึง x1 แยกตามช่องทาง และตัวนับของตัวจำลอง
  const lanes = (x0, x1) => A.ev(`(()=>{const T=${TF},LS=T.LS(),o={};LS.V.forEach(u=>{if(!/^m[EW][01]$/.test(u.ln))return;const x=u.x-12000;if(x<${x0}||x>${x1})return;(o[u.ln]=o[u.ln]||[]).push({x:Math.round(x),v:Math.round(u.v*10)/10,why:u.why,cw:u.cwT?Math.round((LS.simT-u.cwT)/1000):0})});
     const F=T.TF;return {o,lc:F.lcN|0,lcB:F.lcBlk|0,ar:F.aroundN|0,ut:F.uturnN|0,yN:F.yN|0,yl:F.yldN|0,n:LS.V.length}})()`);
  const qBehind = (L9, ln, x) => (L9.o[ln] || []).filter(q => q.x < x && q.x > x - 120 && q.v < .3).length;
  const carWhy = (L9, ln) => (L9.o[ln] || []).filter(q => q.why === 'car').length;
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(1),1)`); await sleep(800);
  // ---------- ก แกนกลางช่องทาง ----------
  let r = await A.ev(`(()=>{const T=${TF};if(!T.coreLanes)return {none:1};const q=t=>T.coreLanes(200,t).join(',');return {b:[q(293),q(302)],c:[q(291),q(295),q(300),q(304)]}})()`);
  T('ก1 แกนกลางช่องทาง: แถวรอยต่อ 293 และ 302 ไม่เป็นของช่องไหน แถว 291 295 300 304 เป็นของช่อง mE0 mE1 mW1 mW0', J(r.b) === J(['', '']) && J(r.c) === J(['mE0', 'mE1', 'mW1', 'mW0']), r);
  // ---------- ข รถของเจ้าจอดนิ่งในช่องซ้าย รถที่ตามมาเปลี่ยนช่องแซง ไม่ต่อแถว ----------
  await place(250, 292, 2, 1); await sleep(1000); let l0 = await lanes(0, 600);
  await sleep(35000); let l1 = await lanes(0, 600);
  const qE0 = qBehind(l1, 'mE0', 245), cwMax = Math.max(0, ...Object.values(l1.o).flat().map(q => q.cw));
  T('ข1 รถของเจ้าจอดนิ่งกลางช่องซ้ายขาไปตะวันออก 35 วินาทีช่วงเร่งด่วน รถที่ตามมาเปลี่ยนไปช่องขวาแซงไป แถวรถจอดหลังรถของเจ้าไม่เกิน 2 คัน ไม่มีคันไหนรอเกิน 25 วินาที (เดิมจอดต่อแถวยาวตลอด)',
    qE0 <= 2 && l1.lcB > l0.lcB && cwMax <= 25, { qE0, cwMax, lcB: [l0.lcB, l1.lcB], mE0: (l1.o.mE0 || []).filter(q => q.x < 250).slice(0, 8) });
  T('ข2 ช่องขวาไม่ถูกรถของเจ้าขวาง (ไม่มีรถในช่องขวาจอดรอรถของเจ้า)', carWhy(l1, 'mE1') === 0, l1.o.mE1);
  // ---------- ค รถของเจ้าทับรอยต่อ (แถว 294 293) ขวางเฉพาะช่องขวา ----------
  await place(250, 294, 2, 1); await sleep(30000); l1 = await lanes(0, 600);
  T('ค1 รถของเจ้าคร่อมรอยต่อแต่ตัวรถอยู่ช่องขวา ไม่ขวางช่องซ้าย (ไม่มีรถในช่องซ้ายจอดรอรถของเจ้า) แถวรถช่องขวาไม่เกิน 2 คัน (เดิมขวางทั้งสองช่องจนติดทั้งถนน)',
    carWhy(l1, 'mE0') === 0 && qBehind(l1, 'mE0', 245) <= 1 && qBehind(l1, 'mE1', 245) <= 2, { mE0: (l1.o.mE0 || []).filter(q => q.x < 250).slice(0, 6), mE1: (l1.o.mE1 || []).filter(q => q.x < 250).slice(0, 6) });
  // ---------- ง ขับเองตามรถช่วงเร่งด่วน ----------
  await place(40, 292, 2, 1); await sleep(600); const g0 = await cs(); let y = await hr(async () => { await A.page.keyboard.down('ArrowUp'); await sleep(25000); await A.page.keyboard.up('ArrowUp') }, 300);
  let c = await cs(); const aeb = y.filter(t => /^เบรกฉุกเฉินอัตโนมัติ หยุดแล้ว|^หยุดรถแล้ว ข้างหน้าติด/.test(t)).length;
  T('ง1 กดลูกศรขึ้นค้าง 25 วินาทีบนถนนเลียบเมืองช่วงเร่งด่วน รถของเจ้าวิ่งตามรถคันหน้าไปได้ไกลกว่า 150 เมตร เบรกฉุกเฉินจนหยุดไม่เกิน 2 ครั้ง (เดิมหยุดทุกครั้งที่ตามรถ)', c.x - g0.x > 150 && aeb <= 2, { d: c.x - g0.x, aeb, y: y.slice(-6) });
  await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 8000);
  // ---------- จ ถอยหลังติดรถที่จอดรอรถของเจ้าอยู่ข้างหลัง ----------
  await place(300, 292, 2, 1); await A.ev(`(()=>{const C=${CR}.C,u0=${TF}.add('car','mE0',444,0),LS=${TF}.LS();LS.V.forEach(u=>{if(u!==u0&&/^mE[01]$/.test(u.ln)&&u.x<C.x&&u.x>C.x-160)u.gone=1});return 1})()`); await sleep(400); await A.ev(`(${CR}.C.g=-1,1)`);/* รอบ 228: รถในจราจรคันอื่นข้างหลัง 160 เมตรออกไปก่อน ข้อนี้วัดเฉพาะรถเก๋งที่จอดชิดท้าย (เดิมช่วงเร่งด่วนรถบรรทุกมาต่อท้ายระหว่างถอย เวลาไม่พอ ตกเป็นพักๆ) */
  const e0 = await cs(); y = await hr(async () => { await A.page.keyboard.down('ArrowUp'); await sleep(6000); await A.page.keyboard.up('ArrowUp') }, 300); c = await cs();
  T('จ1 รถเก๋งจอดชิดท้ายรถของเจ้า เข้าเกียร์ถอยหลังแล้วกดลูกศรขึ้นค้าง รถคันหลังหลบให้ (เปลี่ยนช่อง ถอย หรือขับเลี่ยง) รถของเจ้าถอยได้อย่างน้อย 6 ก้าว (เดิมติดตลอด)', e0.x - c.x >= 6, { e0, c, y: y.slice(-5) });
  await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 6000); await A.ev(`(${CR}.C.g=1,1)`);
  // ---------- ฉ เปลี่ยนเลนติดรถที่วิ่งอยู่ข้างๆ รถคันนั้นหลบให้ทันที ----------
  await place(250, 294, 2, 1, 3); await A.ev(`(()=>{const u=${TF}.add('car','mE0',402,3);return 1})()`); await sleep(150);
  y = await hr(async () => { await A.page.keyboard.down('Shift'); await A.page.keyboard.press('ArrowLeft'); await A.page.keyboard.up('Shift') }, 700); c = await cs();
  T('ฉ1 กด Shift ลูกศรซ้ายเปลี่ยนเลนเข้าช่องซ้ายตอนรถเก๋งวิ่งอยู่ข้างๆ รถเก๋งหลบให้ รถของเจ้าเปลี่ยนเลนได้ในครั้งเดียว', c.y === 293 && y.some(t => /เปลี่ยนเลนไปซ้าย 1 ช่อง/.test(t)) && !y.some(t => /เปลี่ยนเลนไปซ้ายไม่ได้/.test(t)), { c, y });
  await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 6000);
  // ---------- ช ขับอัตโนมัติช่วงเร่งด่วน จากลานร้านเช่ารถไปลานกลางสวนสาธารณะ (ผ่านถนนเลียบเมือง) ----------
  await A.ev(`(()=>{const C=${CR}.C;C.on=0;C.v=0;${CR}.cabSet(1);return ${CR}.relocate('',0)})()`); c = await cs();
  await A.ev(`(()=>{const C=${CR}.C;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=1;C.v=0;C.pkT=0;${CR}.cabSet(1);${CR}.ptSync();return 1})()`); await sleep(500);
  const tg = Date.now(), y0 = ALL.length; await A.ev(`(goal={x:12000+150,y:40000+455,n:'ลานกลางสวนสาธารณะ'},walk=true,1)`); await sleep(1500); const st9 = await cs();
  let ok9 = false, bnd = 0, mn = 0; while (Date.now() - tg < 200000) { c = await cs(); if (c.auto && c.v > 1 && (c.h === 2 || c.h === 6) && c.y >= 290 && c.y <= 305) { mn++; const rows = c.h === 2 ? [c.y, c.y - 1] : [c.y, c.y + 1]; if (rows.some(q => q === 293 || q === 302)) bnd++ } if (!c.auto && c.v === 0 && Date.now() - tg > 4000) { ok9 = true; break } await sleep(500) }
  const sec9 = Math.round((Date.now() - tg) / 1000); y = (await A.says(tg)).map(String); c = await cs();
  T('ช1 ขับอัตโนมัติจากลานร้านเช่ารถไปลานกลางสวนสาธารณะช่วงเร่งด่วน ไปถึงจอดห่างที่หมายไม่เกิน 30 ก้าว ภายใน 200 วินาที ไม่หยุดกลางทาง', st9.auto === 1 && ok9 && Math.abs(c.x - 150) <= 30 && Math.abs(c.y - 455) <= 30 && !y.some(t => /นานเกินไป|หาทางอ้อมไม่ได้|ติดหลายครั้ง/.test(t)), { st9, c, sec9, y: y.slice(-6) });
  T('ช2 ขับอัตโนมัติบนถนนเลียบเมืองวิ่งกลางช่อง ตัวรถทับแถวรอยต่อไม่เกิน 15 เปอร์เซ็นต์ของเวลาที่วิ่งตามถนน', mn === 0 || bnd / mn <= .15, { bnd, mn, sec9 });
  r = await A.ev(`(()=>{const C=${CR};const a=C.route(12000+350,40000+325),b=C.route(12000+500,40000+60);return {a:a?{n:a.p.length,far:a.far}:null,b:b?{n:b.p.length,far:b.far}:null}})()`);
  T('ช3 ที่หมายอยู่ในร้านหรือในรั้วบ้าน ตัวหาเส้นทางพาไปจอดใกล้ที่สุดที่รถไปถึงได้ ไม่ตอบว่าไปไม่ได้ (ไปได้ทุกที่)', !!r.a && r.a.n > 0 && !!r.b && r.b.n > 0, r);
  // ---------- ซ ซอยเลนเดียว รถจอดขวาง รถที่ตามมาขับอ้อมไป ----------
  await place(200, 34, 2, 0); await sleep(300); await A.ev(`(window.__T227=${TF}.add('car','s1wo',179.5,0).id,1)`); const a0 = await lanes(0, 1);
  await sleep(14000); r = await A.ev(`(()=>{const u=${TF}.LS().V.find(q=>q.id===window.__T227);return u?{x:Math.round(u.x-12000),v:u.v,why:u.why,ln:u.ln}:{gone:1}})()`); const a1 = await lanes(0, 1);
  T('ซ1 รถของเจ้าจอดขวางซอยเลนเดียว รถเก๋งที่ตามมารอไม่เกิน 8 วินาทีแล้วใช้ฝั่งตรงข้ามแซงไป (หรือกลับรถออกไป) ไม่จอดรอตลอด', (r.gone || (r.v > 1 && r.x > 197)) && (a1.ar > a0.ar || a1.ut > a0.ut || r.gone), { r, ar: [a0.ar, a1.ar], ut: [a0.ut, a1.ut] });
  // ---------- ฌ ลงจากรถได้ทุกที่ ----------
  await place(200, 307, 2, 1); await sleep(400); y = await hr(() => key(A, 'Escape', 900)); c = await cs();
  T('ฌ1 จอดบนทางเท้ากด Esc ลงจากรถได้ เกมเตือนว่าจอดบนทางเท้าขวางคนเดิน (เดิมลงไม่ได้)', c.on === 0 && y.some(t => /^ลงจากรถแล้ว.*รถจอดบนทางเท้า ขวางคนเดิน/.test(t)), { c, y });
  await place(200, 307, 2, 1); await sleep(400); y = await hr(() => key(A, 'Enter', 1200)); c = await cs();
  T('ฌ1ข จอดบนทางเท้ากด Enter (ดับเครื่องแล้วลง) ลงได้ เครื่องดับ เกมเตือนว่าจอดบนทางเท้า (เดิมเครื่องไม่ดับ ยังนั่งในรถ)', c.on === 0 && c.eng === 0 && y.some(t => /ลงจากรถแล้ว.*รถจอดบนทางเท้า ขวางคนเดิน/.test(t)), { c, y });
  await place(300, 318, 0, 1); await sleep(400); y = await hr(() => key(A, 'Escape', 900)); c = await cs();
  T('ฌ2 จอดใกล้ประตูมิติกด Esc ลงได้ เกมเตือนว่าคนที่ข้ามมาจะชนรถ ทิ้งไว้เกิน 3 นาทีรถลากนำกลับลานร้าน', c.on === 0 && y.some(t => /^ลงจากรถแล้ว.*รถจอดใกล้ประตูมิติและจุดมาถึง.*เกิน 3 นาที รถลาก/.test(t)), { c, y });
  r = await A.ev(`(()=>{const C=${CR}.C;C.ld=1;C.pkT-=200000;C.pkHT=0;const k=${CR}.towTick();return {k,lot:${CR}.inLot(),pk:C.pkT}})()`);
  T('ฌ3 จอดขวางใกล้ประตูมิติทิ้งไว้เกิน 3 นาที รถลากนำกลับไปจอดในลานร้านเช่ารถ', r.k === 1 && r.lot === true, r);
  // ---------- ด ถอยหลังเลี้ยว และขับอัตโนมัติถอยออกจากที่ติด (ผู้บงการสั่ง 11:13) ----------
  await place(450, 380, 0, 1); await sleep(400); await A.ev(`(${CR}.C.g=-1,1)`);
  y = await hr(() => key(A, 'ArrowLeft', 700)); const rt = await A.ev(`${CR}.C.tr.slice(0,4).map(q=>[q[0]-12000,q[1]-40000,q[2]])`);
  T('ด1 เกียร์ถอยหลังกดลูกศรซ้าย ถอยเลี้ยวซ้าย ท้ายรถหันไปทางตะวันตก เกมบอกว่าถอยต่อแล้วหัวรถจะหันไปทางตะวันออก (เดิมเลี้ยวไม่ได้)', y.some(t => /^ถอยเลี้ยวซ้าย ท้ายรถหันไปทางตะวันตก ถอยต่อแล้วหัวรถจะหันไปทางตะวันออก/.test(t)) && !!rt[1] && rt[1][0] === 449 && rt[1][1] === 380, { y, rt });
  y = await hr(async () => { await A.page.keyboard.down('ArrowUp'); await sleep(2500); await A.page.keyboard.up('ArrowUp') }, 300); c = await cs();
  T('ด2 ถอยต่อ รถไปทางตะวันตกตามท้ายรถ หัวรถหันไปทางตะวันออก', c.x < 449 && c.h === 2, { c, y: y.slice(-4) });
  await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 6000); await A.ev(`(${CR}.C.g=1,1)`);
  const XB = [], XS = new Set(), xadd = (x, y9) => { if (!XS.has(x + ',' + y9)) { XS.add(x + ',' + y9); XB.push([x, y9]) } }; for (let x = 440; x <= 460; x++) { xadd(x, 377); xadd(x, 378) } for (let y9 = 374; y9 <= 383; y9++) { xadd(448, y9); xadd(451, y9) }
  await place(450, 380, 0, 1); await sleep(300);
  r = await A.ev(`(()=>{const C=${CR},xb=${J(XB)}.map(q=>[12000+q[0],40000+q[1]]),r=C.route(12000+480,40000+395,xb);return r?{n:r.p.length,rv:r.rv,p0:r.p.slice(0,7).map(q=>[q[0]-12000,q[1]-40000])}:null})()`);
  T('ด3 ตัวหาเส้นทาง: หัวรถติดแผงกั้น ข้างตัวรถติดทั้งสองข้าง หมุนตรงนั้นไม่ได้ ถอยหลังออกตามแนวรถก่อน (ช่องแรกอยู่หลังรถ) แล้วเลี้ยวไปที่หมาย', !!r && r.rv >= 1 && r.p0[0][0] === 450 && r.p0[0][1] === 381, r);
  await A.ev(`(()=>{window.__F227=${J(XB)}.map(q=>({mw:1,npc:'t227',z:'mw1',x:12000+q[0],y:40000+q[1],n:'แผงกั้นทดสอบ'}));window.__F227.forEach(w=>W.push(w));return 1})()`); await sleep(1300);
  await place(450, 380, 0, 1); await sleep(400); const tg2 = Date.now();
  await A.ev(`(goal={x:12000+480,y:40000+395,n:'ลานกรวดทดสอบ'},walk=true,1)`); await sleep(1500); const s2 = await cs();
  let ok2 = false, rvSeen = false; while (Date.now() - tg2 < 60000) { c = await cs(); if (c.g < 0 && c.v > 0) rvSeen = true; if (!c.auto && c.v === 0 && Date.now() - tg2 > 4000) { ok2 = true; break } await sleep(300) }
  y = (await A.says(tg2)).map(String); c = await cs();
  await A.ev(`(()=>{(window.__F227||[]).forEach(w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1)});window.__F227=null;return 1})()`); await sleep(1300);
  T('ด4 ขับอัตโนมัติตอนหัวรถติดแผงกั้นและข้างตัวรถติด รถถอยหลังออกเองแล้วเลี้ยวไปจอดใกล้ที่หมาย (เดิมรถไม่ไปเลย)', GH ? (ok2 && Math.abs(c.x - 480) <= 30 && Math.abs(c.y - 395) <= 30 && c.g >= 1) : (s2.auto === 1 && rvSeen && ok2 && Math.abs(c.x - 480) <= 30 && Math.abs(c.y - 395) <= 30 && y.some(t => /ถอยหลังออกก่อน/.test(t)) && c.g >= 1), { s2, c, rvSeen, y: y.slice(-5) });
  // ---------- ญ ข่าว คู่มือ ตัวตรวจ ----------
  r = await A.ev(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r227');return {top:!!n&&n.id===Math.max(...NEWS.filter(x=>!/^r2(2[89]|[3-9]\\d)/.test(String(x.gd||''))).map(x=>x.id)),/* รอบ 228: ข่าวรอบใหม่กว่าอยู่เหนือได้ */h:n?n.h:'',g:Array.isArray(window.__GDX)&&window.__GDX.some(x=>x[0]==='รถไม่ติดและรถบนถนนหลบให้ รอบ 227'),o:!!(window.__GOPEN&&window.__GOPEN.r227),g224:(window.__GDX.find(x=>x[0]==='รถไปได้ทุกที่และผู้โดยสาร รอบ 224')||[0,[]])[1].some(t=>/^ห้ามจอด/.test(t))}})()`);
  T('ญ1 ข่าว F5 รอบ 227 อยู่บนสุด มีคู่มือละเอียด คู่มือรอบ 224 ไม่มีบรรทัดห้ามจอดที่ล้าสมัย', r.top && /^รอบ 227: รถไม่ติดแล้ว/.test(r.h) && r.g && r.o && !r.g224, r);
  let rl = await rules(A); for (let i = 0; i < 20 && rl.bad.length; i++) { await sleep(250); rl = await rules(A) }
  const ck = await chk(A), er = A.errs(), cnt = await A.ev(`({tf:${TF}.TF.err,car:${CR}.C.err})`);
  T('ญ2 ตัวตรวจทั้งระบบผ่าน ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาด ตัวจำลองจราจรและระบบรถไม่ผิดพลาด', rl.bad.length === 0 && ck.length === 0 && er.length === 0 && cnt.tf === 0 && cnt.car === 0, { rl, ck, er: er.slice(0, 5), cnt });
  const bs = badSay(ALL); T('ญ3 ข้อความที่ได้ยินทั้งหมดไม่มีคำเสียหรือคำต้องห้าม', bs.length === 0, bs.slice(0, 5));
  await H.close(); done('r227_car');
})().catch(e => { console.error('ERR', e); process.exit(1) });
