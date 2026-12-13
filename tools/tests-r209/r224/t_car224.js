// รอบ 224 ส่วนที่ 1: รถไปได้ทุกที่นอกอาคาร ความเร็วตามพื้น กฎที่จอด สิ่งของขวางรถ เตือนสิ่งขวางทาง 100 ก้าว เตือนน้ำมัน 20 10 5 ลิตร นั่งรถไม่นับก้าว กลับที่นั่งคนขับหลังเปิดเกมใหม่
// (ผู้บงการสั่ง 13 ธ.ค. 2569 00:42 "ทำเหมือนเขา ไปได้ทุกที่" ตามเกม Life in Nature เอกสารโปรเจกต์ rules/modern-world-add-r224.md)
// ใช้: node r224/t_car224.js ไฟล์เกม   ใช้เวลาราว 6 นาที
// กดปุ่มจริง (Enter ตัวเลข ลูกศร Esc) ฟังสิ่งที่เกมพูด ย้ายรถไปตั้งต้นด้วยค่าในระบบรถเพื่อไม่ต้องขับไกล (ทางขับไกลทดสอบด้วยตัวหาเส้นทาง)
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, pos, g, tx, sl, ac, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', W0 = 'window.__MW.sys.world';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r224/t_car224.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับไปทุกที่', 'c224a@test.x']]); const A = X[0];
  const GH = await A.ev('!!(window.__MW.sys.car&&window.__MW.sys.car.gOk)');/* รอบ 229: รถทะลุได้ทุกอย่างยกเว้นอาคาร ข้อที่ตรวจว่ารถติดสิ่งกีดขวางรับแบบใหม่ (ตรวจแบบใหม่ใน r229/t_ghost229.js) */
  const ALL = []; const hr = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {has:C.has,on:C.on,eng:C.eng,g:C.g,h:C.h,x:C.x-12000,y:C.y-40000,v:C.v,kmh:Math.round(C.v*3.6*10)/10,f:C.f,cap:C.cap,sk:C.sk,auto:C.auto,sx:S.x-12000,sy:S.y-40000,pk:C.pkT,fw:C.fw}})()`);
  // วางรถที่ช่อง l t หันทิศ h (0 เหนือ 2 ตะวันออก 4 ใต้ 6 ตะวันตก) ในรถ = นั่งที่คนขับ เครื่องติด เกียร์ 1
  const place = (l, t, h, inCar) => A.ev(`(()=>{const C=${CR}.C;C.x=12000+${l};C.y=40000+${t};C.h=${h};C.tr=[[C.x,C.y,${h}]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;C.sk='';
     if(${inCar ? 1 : 0}){posAllow();S.x=C.x;S.y=C.y;S.f=${h};posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=1;C.pkT=0;C.stopT=Date.now();${CR}.cabSet(1)}${CR}.ptSync();return ${CR}.body().every(q=>${CR}.carOk(q[0],q[1]))})()`);
  const hold = async (ms) => { await A.page.keyboard.down('ArrowUp'); await sleep(ms); await A.page.keyboard.up('ArrowUp') };
  // ---------- ก ช่องที่รถขับได้ ----------
  let r = await A.ev(`(()=>{const W=${W0};const q=[[470,288],[150,400],[400,450],[148,330],[300,320],[401,312],[490,95],[470,300],[472,338],[470,297],[484,320],[330,320],[350,325],[60,330],[462,330],[500,60],[489,88],[20,40]];return {car:q.map(p=>W.carL(p[0],p[1])),road:[W.roadL(470,288),W.roadL(472,338),W.roadL(150,400)]}})()`);
  T('ก1 รถขับได้ทุกพื้นกลางแจ้ง: ทางเท้า สนามหญ้า ลานกรวด ทางเดินในสวน ลานประตูมิติ ลานหน้าร้าน ลานคอนโด ถนน ลานร้านเช่ารถ / ผ่านไม่ได้: เกาะกลางถนน เกาะตู้น้ำมัน ผนังร้าน พื้นในร้าน ต้นไม้ รั้ว อาคารคอนโด ประตูคอนโด ที่ดินในรั้วบ้าน',
    J(r.car) === J([true, true, true, true, true, true, true, true, true, false, false, false, false, false, false, false, false, false]) && J(r.road) === J([false, true, false]), r);
  // ---------- ข เช่ารถ ขึ้นรถด้วยปุ่มจริง ----------
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(0),1)`); await sleep(800); let c = await cs();
  T('ข1 เช่ารถเก๋งเล็กได้ จอดที่ช่องรับรถ', c.has === 1 && c.x === 472 && c.y === 338, c);
  // ---------- ค ทางเท้า: ความเร็วจำกัด 15 บอกพื้น ห้ามจอด ----------
  await place(200, 307, 2, 1); await sleep(400);
  let y = await hr(async () => { await A.ev(`(${CR}.C.sk='road',${CR}.C.skT=0,1)`); await hold(4500) }, 600);/* ตั้งพื้นเดิมหลังเริ่มฟัง ไม่ให้คำบอกพื้นหลุดก่อนเริ่มฟัง */ c = await cs(); let mx = c.kmh;
  for (let i = 0; i < 6; i++) { await sleep(150); const q = await cs(); mx = Math.max(mx, q.kmh) }
  T('ค1 ขับบนทางเท้าฝั่งใต้ของถนนเลียบเมือง เกมบอกว่ารถขึ้นทางเท้า ความเร็วจำกัด 15 และรถวิ่งไม่เกิน 15 กิโลเมตรต่อชั่วโมง', y.some(t => /^รถขึ้นทางเท้า ความเร็วจำกัด 15 กิโลเมตรต่อชั่วโมง เป็นทางของคนเดิน ระวังคน/.test(t)) && c.x > 203 && c.cap === 15 && mx <= 15.6 && mx >= 10, { y, c, mx });
  await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 6000); await sl(A);
  y = await hr(() => key(A, 'Escape', 900)); c = await cs();
  // รอบ 226 (ผู้บงการสั่ง 13 ธ.ค. 2569 ลงได้ทุกที่): ลงจากรถได้ทุกที่ เกมเตือนแทนการห้าม รับได้ทั้งแบบรอบ 224 (ห้ามลง) และรอบ 226 (ลงได้และเตือน)
  const n226 = c.on === 0 && y.some(t => /^ลงจากรถแล้ว.*รถจอดบนทางเท้า ขวางคนเดิน/.test(t));
  T('ค2 จอดบนทางเท้าแล้วกด Esc รอบ 226 ลงได้ เกมเตือนว่าจอดบนทางเท้า (รอบ 224 ลงไม่ได้ บอกเหตุผล)', (c.on === 1 && c.eng === 1 && y.some(t => /^จอดบนทางเท้าไม่ได้ ผิดกฎหมายจราจร/.test(t))) || n226, { c, y });
  if (c.on === 0) await A.ev(`(()=>{const C=${CR}.C;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=1;C.v=0;${CR}.cabSet(1);${CR}.ptSync();return 1})()`);
  y = await hr(() => key(A, 'Enter', 900)); c = await cs();
  T('ค3 กด Enter (ดับเครื่องแล้วลง) บนทางเท้า รอบ 226 ลงได้ เครื่องดับ เกมเตือนว่าจอดบนทางเท้า (รอบ 224 เครื่องไม่ดับ ยังนั่งในรถ)', (c.on === 1 && c.eng === 1 && y.some(t => /^จอดบนทางเท้าไม่ได้/.test(t))) || (n226 && c.on === 0 && c.eng === 0 && y.some(t => /ลงจากรถแล้ว.*รถจอดบนทางเท้า/.test(t))), { c, y });
  // ---------- ง ลานกรวดในที่ดินว่าง: ความเร็ว 30 จอดได้ รถลากนับเวลา ----------
  await place(450, 380, 4, 1); await sleep(400);
  y = await hr(async () => { await A.ev(`(${CR}.C.sk='road',${CR}.C.skT=0,1)`); await hold(6500) }, 300); mx = (await cs()).kmh; for (let i = 0; i < 6; i++) { await sleep(150); mx = Math.max(mx, (await cs()).kmh) }
  T('ง1 ขับบนลานกรวด เกมบอกว่ารถขึ้นลานกรวด ความเร็วจำกัด 30 พื้นขรุขระ วิ่งไม่เกิน 30 (เกียร์ 1 ได้ถึง 30)', y.some(t => /^รถขึ้นลานกรวด ความเร็วจำกัด 30 กิโลเมตรต่อชั่วโมง พื้นขรุขระ/.test(t)) && mx <= 30.6 && mx >= 20, { y, mx });
  await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 8000); await sl(A); await ac(A);
  y = await hr(() => key(A, 'Escape', 1200)); c = await cs();
  T('ง2 จอดบนลานกรวดกด Esc ลงจากรถได้ เครื่องยังติด เริ่มนับเวลารถลาก (จอดนอกลานร้าน)', c.on === 0 && c.eng === 1 && c.pk > 0 && y.some(t => /^ลงจากรถแล้ว เครื่องยังติดอยู่/.test(t)), { c, y });
  // ---------- จ ใกล้ประตูมิติ หน้าประตูร้าน ขวางทางเดิน ----------
  await place(300, 318, 0, 1); await sleep(300); y = await hr(() => key(A, 'Escape', 900)); c = await cs();
  T('จ1 จอดในลานประตูมิติห่างประตูมิติไม่เกิน 4 ก้าว เกมบอกว่าคนที่ข้ามมาจะชนรถ (รอบ 224 ลงไม่ได้ รอบ 226 ลงได้ เตือนว่ารถลากนำกลับใน 3 นาที)', (c.on === 1 && y.some(t => /^จอดใกล้ประตูมิติและจุดมาถึงไม่ได้/.test(t))) || (c.on === 0 && y.some(t => /รถจอดใกล้ประตูมิติและจุดมาถึง คนที่ข้ามมาจะชนรถ.*เกิน 3 นาที/.test(t))), { c, y });
  await place(351, 312, 2, 1); await sleep(300); y = await hr(() => key(A, 'Escape', 900)); c = await cs();
  T('จ2 จอดบนลานหน้าร้านสะดวกซื้อติดประตูกระจก เกมบอกว่าขวางประตู (รอบ 224 ลงไม่ได้ รอบ 226 ลงได้ เตือน)', (c.on === 1 && y.some(t => /^จอดขวางประตูไม่ได้/.test(t))) || (c.on === 0 && y.some(t => /รถจอดขวางประตู.*เกิน 3 นาที/.test(t))), { c, y });
  r = await A.ev(`(()=>{const C=${CR},b=(x0,y0,x1,y1)=>{const o=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)o.push([12000+x,40000+y]);return o};return {gate:C.cutsPath(b(286,320,287,327)),half:C.cutsPath(b(286,320,287,323)),open:C.cutsPath(b(450,400,451,403))}})()`);
  T('จ3 ตัวตรวจขวางทางเดิน: ตัวรถปิดประตูสวนฝั่งตะวันออกทั้งช่อง = ขวาง ปิดครึ่งเดียว = ไม่ขวาง ลานโล่ง = ไม่ขวาง', r.gate === true && r.half === false && r.open === false, r);
  // ---------- ฉ สิ่งของขวางรถ และเตือนสิ่งขวางทาง 100 ก้าว ----------
  await place(306, 312, 4, 1); await sleep(400); await sl(A);
  y = await hr(async () => { await A.page.keyboard.down('ArrowUp'); await sleep(600); }, 0);
  let t0 = Date.now(), stop = false; while (Date.now() - t0 < 12000) { c = await cs(); if (Date.now() - t0 > 1500 && c.v === 0) { stop = true; break } await sleep(150) }
  await A.page.keyboard.up('ArrowUp'); await sleep(400); y = ALL.concat(await A.says(t0 - 200)).slice(-30).map(String);
  r = await A.ev(`(()=>{const C=${CR};return {ah:C.AH.n,front:C.body().some(q=>q[0]===12306&&q[1]===40327)}})()`);
  T('ฉ1 ขับในลานประตูมิติไปทางป้ายแผนที่ย่าน เกมเตือนล่วงหน้าว่าข้างหน้ามีป้าย ห่างกี่ก้าว แล้วระบบเบรกฉุกเฉินหยุดรถก่อนชนป้าย (ป้ายเป็นสิ่งของที่รถขับทับไม่ได้)', GH || stop && c.y < 327 && !r.front && y.some(t => /^ข้างหน้ามีป้ายแผนที่ย่านรื่นรมย์ ห่าง \d+ ก้าว$/.test(t)), { c, r, y: y.slice(-12) });
  await place(470, 330, 0, 1); await A.ev(`(${CR}.C.g=1,${CR}.AH.k='',${CR}.AH.bk=9,1)`); t0 = Date.now();
  await A.page.keyboard.down('ArrowUp'); let stop2 = false; while (Date.now() - t0 < 15000) { c = await cs(); if (Date.now() - t0 > 2000 && c.v === 0) { stop2 = true; break } await sleep(150) } await A.page.keyboard.up('ArrowUp');
  y = (await A.says(t0)).map(String);
  T('ฉ2 ขับขึ้นเหนือจากลานร้านเช่ารถ ข้างหน้าเป็นเกาะกลางถนน เกมเตือนล่วงหน้าพร้อมระยะ แล้วนับถอยหลังเมื่อเหลือไม่เกิน 20 ก้าว', GH || stop2 && y.some(t => /^ข้างหน้ามีขอบเกาะกลางถนน ห่าง \d+ ก้าว$/.test(t)) && y.some(t => /^เหลือ \d+ ก้าว$/.test(t)), y);
  // รถหยุดหน้าเกาะกลางแล้ว กดคันเร่งค้างต่อ 3 วินาที รถไม่ขยับ ไม่พูดเหยียบคันเร่งซ้ำรัว บอกว่าข้างหน้าติด (บั๊กรอบ 223: รถคืบไปมา เบรกฉุกเฉินซ้ำทุก 2.5 วินาที)
  if (stop2) { t0 = Date.now(); await A.page.keyboard.down('ArrowUp'); let vmax = 0; while (Date.now() - t0 < 3000) { vmax = Math.max(vmax, (await cs()).v); await sleep(100) } await A.page.keyboard.up('ArrowUp'); y = (await A.says(t0)).map(String); y.forEach(t => ALL.push(t));
    T('ฉ3 รถหยุดหน้าเกาะกลางถนนแล้วกดคันเร่งค้าง รถไม่ขยับเลย เกมบอกว่าข้างหน้าติด ไปต่อไม่ได้ ให้เลี้ยวหรือถอย ไม่พูดเหยียบคันเร่งซ้ำ ไม่เบรกฉุกเฉินซ้ำ', GH || vmax === 0 && y.filter(t => /^ข้างหน้าติดขอบเกาะกลางถนน ไปต่อไม่ได้ เลี้ยว หรือกด 2 จนเป็นเกียร์ถอยหลังแล้วถอยออก$/.test(t)).length >= 1 && !y.some(t => /^เหยียบคันเร่ง|^เบรกฉุกเฉิน/.test(t)), { vmax, y }) }
  else T('ฉ3 รถหยุดหน้าเกาะกลางถนนแล้วกดคันเร่งค้าง (ข้ามเพราะ ฉ2 รถไม่หยุด)', false, {});
  // ---------- ช ตัวหาเส้นทางขับอัตโนมัติ: ถนนเป็นทางหลัก ลงพื้นอื่นเฉพาะใกล้ต้นทางและปลายทาง ----------
  await place(472, 338, 0, 1);
  r = await A.ev(`(()=>{const C=${CR},W=${W0},rt=C.route(12000+150,40000+455);if(!rt)return {none:1};const p=rt.p,last=p[p.length-1],T9=W.T;
    /* แบ่งเส้นทางเป็นช่วงบนถนนและนอกถนน: ช่วงนอกถนนที่ไม่ใช่ช่วงแรก (ออกจากลานร้าน) หรือช่วงสุดท้าย (เข้าสวนไปที่หมาย) ต้องสั้น คือแค่ข้ามทางเท้าหรือทางรถเข้า ไม่ตัดลัดผ่านลานหรือสวนกลางทาง และไม่ขับยาวไปตามทางเท้า */
    const off=p.map(q=>{const l=W.loc(q[0],q[1]);return !W.roadL(l[0],l[1])}),seg=[];let st=-1;off.forEach((o,i)=>{if(o&&st<0)st=i;if(!o&&st>=0){seg.push([st,i-1]);st=-1}});if(st>=0)seg.push([st,off.length-1]);
    const mid=seg.filter(z=>z[0]>0&&z[1]<p.length-1),midMax=Math.max(0,...mid.map(z=>z[1]-z[0]+1));let side=0,sideMax=0;p.forEach(q=>{const l=W.loc(q[0],q[1]);if(W.tileL(l[0],l[1])===T9.SIDE){side++;sideMax=Math.max(sideMax,side)}else side=0});
    return {n:p.length,ms:C.RQ.ms,nodes:C.RQ.nodes,pk:rt.pk,end:[last[0]-12000,last[1]-40000],far:rt.far,offN:off.filter(Boolean).length,seg:seg.map(z=>z[1]-z[0]+1),midMax,sideMax,ok:p.every(q=>{const l=W.loc(q[0],q[1]);return !!l&&W.carL(l[0],l[1])})}})()`);
  T('ช1 ขับอัตโนมัติจากร้านเช่ารถไปลานกลางสวนสาธารณะ หาทางได้ ไปตามถนนเป็นหลัก ลงจากถนนเฉพาะตอนเข้าสวนช่วงสุดท้าย (กลางทางข้ามทางเท้าได้ไม่เกิน 4 ช่อง ไม่ขับยาวบนทางเท้า) จอดใกล้ที่หมายไม่เกิน 12 ก้าวตรงที่ลงจากรถได้ ทุกช่องรถขับได้ คิดเร็วไม่เกิน 3 วินาที', !r.none && r.ok && r.pk === 1 && r.midMax <= 4 && r.sideMax <= 4 && Math.max(Math.abs(r.end[0] - 150), Math.abs(r.end[1] - 455)) <= 12 && r.ms < 3000, r);
  // ---------- ซ น้ำมัน 20 10 5 ลิตร ----------
  await place(450, 400, 0, 1); await A.ev(`(${CR}.C.f=20.5,${CR}.C.fw=0,${CR}.C.g=0,1)`); await sleep(300); await sl(A);
  y = await hr(async () => { await A.ev(`(${CR}.C.f=19.8,1)`); await sleep(500) }); let S9 = await A.ev('window.__SL.slice()');
  T('ซ1 น้ำมันลงถึง 20 ลิตร เตือนพร้อมเสียงเตือนน้ำมัน บอกเปอร์เซ็นต์ ลิตร และวิ่งได้อีกกี่กิโลเมตร (ยังไม่ใช่ใกล้หมด)', S9.includes('r_lnclf_1') && y.some(t => /^น้ำมันเหลือ 40 เปอร์เซ็นต์ ราว 20 ลิตร วิ่งได้อีกราว 264 กิโลเมตร/.test(t)), { S9, y });
  y = await hr(async () => { await A.ev(`(${CR}.C.f=9.6,1)`); await sleep(500); await A.ev(`(${CR}.C.f=4.6,1)`); await sleep(500) });
  T('ซ2 ลงถึง 10 และ 5 ลิตร เตือนใกล้หมดทีละระดับ ไม่ซ้ำ', y.filter(t => /^น้ำมันใกล้หมด เหลือ 19 เปอร์เซ็นต์ ราว 10 ลิตร/.test(t)).length === 1 && y.filter(t => /^น้ำมันใกล้หมด เหลือ 9 เปอร์เซ็นต์ ราว 5 ลิตร/.test(t)).length === 1, y);
  y = await hr(async () => { await A.ev(`(${CR}.C.f=50,1)`); await sleep(400); await A.ev(`(${CR}.C.f=19.3,1)`); await sleep(500) });
  T('ซ3 เติมเต็มถังแล้วใช้จนเหลือต่ำกว่า 20 ลิตรอีกครั้ง เตือนใหม่ได้ (บอกลิตรที่เหลือจริง)', y.some(t => /^น้ำมันเหลือ 39 เปอร์เซ็นต์ ราว 19 ลิตร/.test(t)), y);
  await A.ev(`(${CR}.C.f=40,1)`);
  // ---------- ฌ นั่งรถไม่นับก้าวเดิน ----------
  const st0 = await g(A, 'steps'); await place(450, 360, 4, 1); await A.ev(`(${CR}.C.g=1,1)`); await hold(5000); await key(A, 'ArrowDown', 200); await wait(A, `${CR}.C.v===0`, 6000); c = await cs(); const st1 = await g(A, 'steps');
  T('ฌ1 ขับรถไปหลายสิบเมตร จำนวนก้าวเดินในสมรรถภาพไม่เพิ่ม (ตำแหน่งเปลี่ยนเพราะรถพาไป)', c.y > 370 && st1 === st0, { st0, st1, c });
  // ---------- ญ เปิดเกมใหม่ตอนนั่งที่คนขับ กลับที่นั่งเดิม ----------
  await A.ev(`(${CR}.svPut(1,1),1)`); await sleep(400); const crS = await g(A, 'crS'); c = await cs();
  await A.reload(); await A.ev('(window.__NEWACC=false,1)'); for (let i = 0; i < 20; i++) { if (await A.ev('!!(window.__MW&&window.__MW.inMw)')) break; await sleep(500) }
  if (!(await A.ev('!!(window.__MW&&window.__MW.inMw)'))) await A.ev('(window.__MW.sys.act.go(),1)');
  await wait(A, 'window.__MW.inMw===true', 10000); t0 = Date.now(); await wait(A, `${CR}.C.on===1`, 12000); const c2 = await cs(); y = (await A.says(t0 - 8000)).map(String);
  T('ญ1 ตอนเซฟนั่งที่คนขับ (ช่องเซฟ crS เป็น 1) ปิดเปิดเกมใหม่ กลับขึ้นนั่งที่คนขับที่เดิม เครื่องดับไว้ เกมบอก', crS === 1 && c2.on === 1 && c2.eng === 0 && c2.x === c.x && c2.y === c.y && c2.sx === c2.x && c2.sy === c2.y && y.some(t => /^กลับขึ้นนั่งที่นั่งคนขับรถเก๋งเล็ก.*เครื่องดับอยู่ กด 3 สตาร์ท/.test(t)), { crS, c, c2, y: y.slice(-6) });
  // ---------- ฎ ข่าว คู่มือ ตัวตรวจ ข้อความ ----------
  r = await A.ev(`(()=>{const n=NEWS.find(x=>x.gd==='r224');return {top:!!n&&n.id===Math.max(...NEWS.filter(x=>!/^r(22[5-9]|2[3-9]\d)/.test(String(x.gd||''))).map(x=>x.id)),/* รอบ 225: ข่าวรอบใหม่กว่าอยู่เหนือได้ */h:n?n.h:'',g:(window.__GDX.find(x=>x[0]==='รถไปได้ทุกที่และผู้โดยสาร รอบ 224')||[0,[]])[1].length,go:typeof window.__GOPEN.r224,g23:(window.__GDX.find(x=>x[0]==='ร้านเช่ารถและรถยนต์ รอบ 223')||[0,[]])[1].join(' '),self:${CR}.selfT()}})()`);
  T('ฎ1 ข่าว F5 รอบ 224 อยู่บนสุด มีคู่มือละเอียด คู่มือรอบ 223 ไม่บอกกฎเก่าที่เปลี่ยนแล้ว ข้อทดสอบตัวเองผ่าน', r.top && /^รอบ 224: รถไปได้ทุกที่นอกอาคาร/.test(r.h) && r.g >= 10 && r.go === 'function' && !/ขับได้บนถนนเท่านั้น/.test(r.g23) && /ตั้งแต่รอบ 224 ขับได้ทุกพื้นกลางแจ้ง/.test(r.g23) && r.self.length === 0, r);
  // หลังเปิดเกมใหม่ ข่าวของแต่ละรอบใส่ทีละระบบ ตัวตรวจข่าวมีเวลาผ่อนผัน 2.5 วินาที และตัวซ่อมทำงานทุก 2 วินาที: จดสถานะครั้งแรกไว้ดู แล้วรอให้ระบบซ่อมตัวเองไม่เกิน 6 วินาที
  let rl = await rules(A), rl0 = rl, nw0 = rl.bad.length ? await A.ev(`NEWS.filter(x=>x&&/^r2\\d\\d/.test(String(x.gd||''))).map(x=>x.gd+':'+x.id).slice(-8).join(' ')`) : '';
  for (let i = 0; i < 30 && rl.bad.length; i++) { await sleep(200); rl = await rules(A) }
  if (rl0.bad.length) console.log('  INFO ฎ2 ครั้งแรกหลังเปิดเกมใหม่ตัวตรวจฟ้อง', JSON.stringify(rl0.bad), nw0, 'แล้วระบบซ่อมเองภายในเวลาผ่อนผัน:', rl.bad.length === 0);
  const ck = await chk(A), er = A.errs();
  T('ฎ2 ตัวตรวจทั้งระบบผ่าน ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาด', rl.bad.length === 0 && ck.length === 0 && er.length === 0, { rl, ck, er: er.slice(0, 5) });
  const bs = badSay(ALL); T('ฎ3 ข้อความที่ได้ยินทั้งหมดไม่มีคำเสียหรือคำต้องห้าม', bs.length === 0, bs.slice(0, 5));
  await H.close(); done();
})().catch(e => { console.error('ERR', e); process.exit(1) });
