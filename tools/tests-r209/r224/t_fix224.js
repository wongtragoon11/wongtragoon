// รอบ 224 ตรวจแก้ (ผู้ตรวจอิสระของกิ่ง dev224 13 ธ.ค. 2569): ทดสอบตัวแก้ทุกข้อ ด้วยเหตุการณ์ปุ่มของเบราว์เซอร์จริง แตะแผงปุ่มสัมผัสจริง เปิดเกมใหม่จริง
// ก ชื่อเกมอื่น / ข ปุ่มในรถกดค้าง / ค ลูกศรขึ้นกดค้างตอนเครื่องยังไม่ติด / ง แผงปุ่มสัมผัสในรถ / จ เตือนน้ำมันตอนไม่อยู่ในรถ
// ฉ หลุดตอนขับเร็วกลับที่นั่ง / ช เซฟรอบ 223 สัญญาหมดตอนออฟไลน์ / ซ ค้นของในกระเป๋า เสียงเปิดกระเป๋า จำนวนรายการ / ฌ ออกกำลังกายไม่จำกัด
// ญ ตัวเลือกคนคุย (ร้านเมนูโทรศัพท์เด้ง ขายของไม่ได้) / ฎ เสียงฟื้นตามเพศ / ฏ ตัวตรวจทั้งระบบ
// ใช้: node r224/t_fix224.js ไฟล์เกม   ใช้เวลาราว 5 นาที
const fs = require('fs');
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, tp, g, tx, sl, ac, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', LF = 'window.__MW.sys.life';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r224/t_fix224.js ไฟล์เกม'); process.exit(2) }
  // ---------- ก ชื่อเกมอื่นไม่มีในไฟล์เกม (อ่านจากไฟล์ตรงๆ ไม่พึ่งตัวสร้าง) ----------
  const src = fs.readFileSync(file, 'utf8');
  const NAMEX = new RegExp(['li', 'fe\\s*in\\s*na', 'ture|aud', 'io\\s*wan', 'der'].join(''), 'i');
  T('ก1 ไฟล์เกมทั้งไฟล์ไม่มีชื่อเกมอื่น (ข้อความ ข่าว ข้อมูลที่มาของเสียง และคำอธิบายในโค้ด)', !NAMEX.test(src), (NAMEX.exec(src) || [''])[0]);
  T('ก2 บันทึกที่มาของเสียงชุดที่ผู้บงการส่งมายังอยู่ครบ ใช้คำว่า ชุดเสียงที่ผู้บงการส่งมา', (src.match(/ชุดเสียงที่ผู้บงการส่งมา/g) || []).length >= 200, (src.match(/ชุดเสียงที่ผู้บงการส่งมา/g) || []).length);

  const { H, X } = await boot(file, [['ผู้ตรวจแก้รอบ224', 'f224@test.x']]); const A = X[0];
  const ALL = []; const hr = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {has:C.has,on:C.on,eng:C.eng,g:C.g,h:C.h,v:C.v,f:C.f,fw:C.fw,hornN:C.hornN,rpN:C.rpN,padN:C.padN,pdk:C.pdk,rsN:C.rsN,x:C.x-12000,y:C.y-40000,sx:S.x-12000,sy:S.y-40000}})()`);
  const place = (l, t, h, inCar) => A.ev(`(()=>{const C=${CR}.C;C.x=12000+${l};C.y=40000+${t};C.h=${h};C.tr=[[C.x,C.y,${h}]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;C.sk='';
     if(${inCar ? 1 : 0}){posAllow();S.x=C.x;S.y=C.y;S.f=${h};posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=1;C.pkT=0;C.stopT=Date.now();${CR}.cabSet(1)}${CR}.ptSync();return ${CR}.body().every(q=>${CR}.carOk(q[0],q[1]))})()`);
  const kdn = (code, rep) => A.ev(`(window.dispatchEvent(new KeyboardEvent('keydown',{code:${J(code)},key:${J(code === 'Escape' ? 'Escape' : code.replace('Digit', ''))},repeat:${rep ? 'true' : 'false'},bubbles:true,cancelable:true})),1)`);
  const padClick = code => A.ev(`(()=>{const b=document.querySelector('#pad [data-code="${code}"]');if(!b)return 'ไม่มีปุ่ม ${code}';b.click();return 1})()`);

  // ---------- ข ปุ่มในรถกดค้าง (เหตุการณ์กดซ้ำของคีย์บอร์ด) ----------
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(0),1)`); await sleep(900); let c = await cs();
  T('ข0 เช่ารถเก๋งเล็กได้', c.has === 1, c);
  let ok = await place(450, 380, 4, 1); await sleep(500); await playMode(A); c = await cs();
  const g0 = c.g, n0 = c.hornN, r0 = c.rpN;
  for (let i = 0; i < 10; i++) { await kdn('Digit4', true); await sleep(25) }
  for (let i = 0; i < 10; i++) { await kdn('Digit1', true); await sleep(25) }
  await kdn('Escape', true); await sleep(300); c = await cs();
  T('ข1 กดปุ่มในรถค้าง (กดซ้ำ 4 แตร 1 เกียร์ Esc ลงจากรถ) ไม่ทำซ้ำ: แตรไม่ดัง เกียร์ไม่ขึ้น ยังนั่งอยู่ ตัวนับปุ่มกดค้างเพิ่ม 21', ok && c.hornN === n0 && c.g === g0 && c.on === 1 && c.rpN === r0 + 21, { c, n0, r0, g0 });
  await kdn('Digit4', false); await sleep(400); c = await cs();
  T('ข2 กดครั้งเดียว (ไม่ใช่กดซ้ำ) แตรดังหนึ่งครั้งตามปกติ', c.hornN === n0 + 1, c);

  // ---------- ค ลูกศรขึ้นกดค้างตอนเครื่องยังไม่ติดหรือกำลังติด พูดครั้งเดียว ----------
  await A.ev(`(${CR}.C.eng=0,${CR}.C.neS=0,${CR}.C.nsS=0,1)`);
  const burst = () => A.ev("(()=>{for(let i=0;i<25;i++)document.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp',key:'ArrowUp',repeat:i>0,bubbles:true,cancelable:true}));return 1})()");
  let y = await hr(burst, 500);
  T('ค1 เครื่องยังไม่ติด กดลูกศรขึ้นค้าง (25 จังหวะ) เกมบอกว่าเครื่องยังไม่ติดครั้งเดียว', y.filter(t => /^เครื่องยังไม่ติด/.test(t)).length === 1, y.slice(0, 6));
  await A.ev(`(${CR}.C.eng=1,${CR}.C.stU=Date.now()+5000,1)`); y = await hr(burst, 500);
  T('ค2 เครื่องกำลังติด กดลูกศรขึ้นค้าง เกมบอกว่ากำลังติดครั้งเดียว (นาฬิกาแยกจากข้อความเครื่องยังไม่ติด)', y.filter(t => /^เครื่องกำลังติด/.test(t)).length === 1 && !y.some(t => /^เครื่องยังไม่ติด/.test(t)), y.slice(0, 6));
  await A.ev(`(${CR}.C.stU=0,${CR}.C.th=0,${CR}.C.v=0,${CR}.C.g=1,1)`); await sleep(300);

  // ---------- ง แผงปุ่มสัมผัสในรถ ----------
  c = await cs(); T('ง0 ระบบรถผูกแผงปุ่มสัมผัสแล้ว', c.pdk === 1, c);
  let p0 = c.padN; y = await hr(() => padClick('Digit6'), 700); c = await cs();
  T('ง1 แตะปุ่ม 6 บนแผงปุ่มสัมผัสตอนนั่งในรถ ได้ยินหน้าปัดของรถ', c.padN === p0 + 1 && y.some(t => /กิโลเมตรต่อชั่วโมง|น้ำมัน/.test(t)), { y, c });
  const hn = c.hornN; await padClick('Digit4'); await sleep(450); c = await cs();
  T('ง2 แตะปุ่ม 4 บนแผงปุ่มสัมผัส แตรดัง', c.hornN === hn + 1, c);
  const gg = c.g; await padClick('Digit2'); await sleep(450); c = await cs();
  T('ง3 แตะปุ่ม 2 บนแผงปุ่มสัมผัส เกียร์ลดลง', c.g === gg - 1, { gg, c });
  await A.ev(`(${CR}.C.v=0,${CR}.C.th=0,1)`); y = await hr(() => padClick('Escape'), 1300); c = await cs();
  T('ง4 แตะปุ่ม Esc บนแผงปุ่มสัมผัส ลงจากรถ (จอดบนลานกรวด ลงได้ตามกฎที่จอด)', c.on === 0 && y.some(t => /^ลงจากรถแล้ว/.test(t)), { y, c });
  p0 = (await cs()).padN; const y5 = await hr(() => padClick('Digit6'), 400); c = await cs();
  T('ง5 ลงจากรถแล้ว ปุ่มบนแผงไม่ถูกดักเข้ารถ ทำงานแบบเดิมของเกม', c.padN === p0, { c, y5 });
  const toDoor = () => A.ev(`(()=>{walk=false;try{goal=null}catch(e){}mode='play';mn=null;const dc=${CR}.doorCell();if(!dc)return 0;posAllow();S.x=dc[0];S.y=dc[1];posNote();return 1})()`);
  await toDoor(); await sleep(300);

  // ---------- จ เตือนน้ำมันตอนไม่ได้นั่งในรถ ----------
  await A.ev(`(${CR}.C.eng=1,${CR}.C.stU=0,${CR}.C.f=4,${CR}.C.fw=0,1)`); y = await hr(() => sleep(1500));
  T('จ1 ลงจากรถทิ้งเครื่องติดไว้ น้ำมันต่ำกว่าระดับเตือน ไม่มีเตือนน้ำมันตอนเจ้าไม่ได้นั่งในรถ', !y.some(t => /น้ำมัน/.test(t)), y);
  await toDoor(); y = await hr(async () => { await A.ev(`(${CR}.mount(),1)`); await sleep(2800) }); c = await cs();
  T('จ2 กลับขึ้นนั่งรถ เกมเตือนน้ำมันครั้งเดียว บอกลิตรและระยะทาง', c.on === 1 && y.filter(t => /^น้ำมัน.*เหลือ .* วิ่งได้อีกราว \d+ กิโลเมตร/.test(t)).length === 1, { y, c });
  await A.ev(`(${CR}.C.v=0,${CR}.C.th=0,${CR}.getOff(1,''),1)`); await sleep(700);
  y = await hr(async () => { await A.ev(`(${CR}.C.eng=1,${CR}.C.stU=0,${CR}.C.f=0.00001,1)`); await sleep(1500) }); c = await cs();
  T('จ3 น้ำมันหมดตอนเจ้าอยู่นอกรถ เครื่องดับเงียบๆ ไม่พูด', c.eng === 0 && c.on === 0 && !y.some(t => /น้ำมันหมด/.test(t)), { y, c });
  await toDoor(); await A.ev(`(${CR}.mount(),1)`); await sleep(2800); y = await hr(() => key(A, 'Digit3', 700));
  T('จ4 กลับขึ้นรถแล้วกด 3 เกมบอกว่าน้ำมันหมด สตาร์ทไม่ติด', y.some(t => /^น้ำมันหมด สตาร์ทไม่ติด/.test(t)), y);
  await A.ev(`(${CR}.C.f=30,${CR}.C.fw=0,1)`);

  // ---------- ฉ หลุดตอนขับเร็ว (ตัวผู้เล่นในเซฟห่างตัวรถ 100 ก้าว) กลับที่นั่งคนขับ ----------
  ok = await place(450, 380, 4, 1); await sleep(400);
  const far = await A.ev(`(()=>{const W0=window.__MW.sys.world;for(const t of [280,284,276,288,272,292,268]){for(const l of [450,446,454,440,460]){const p=W0.loc(12000+l,40000+t);if(p&&W0.WK[W0.tileL(p[0],p[1])])return [l,t]}}return null})()`);
  /* จำลองหลุดตอนขับ: ยังนั่งอยู่ เซฟรถไว้ที่จุดเดิม แล้วเซฟตำแหน่งตัวผู้เล่นที่ห่างไปในจังหวะเดียวกัน (เซฟรถทุก 2 วินาที เซฟตัวผู้เล่นตามจังหวะของเกม) แล้วหน้าเว็บปิดทันที */
  const sv = far ? await A.ev(`(()=>{${CR}.svPut(1,1);const crS=window.__MW.sys.state.ST.get('crS');posAllow();S.x=12000+${far[0]};S.y=40000+${far[1]};posNote();walk=false;window.__SAVEFN&&window.__SAVEFN();return {crS,sx:S.x-12000,sy:S.y-40000}})()`) : {};
  await sleep(400); const crS1 = sv.crS, before = { sx: sv.sx, sy: sv.sy };
  await A.reload(); await A.ev('(window.__NEWACC=false,1)'); for (let i = 0; i < 24; i++) { if (await A.ev('!!(window.__MW&&window.__MW.inMw)')) break; await sleep(500) }
  await sleep(3500); y = (await A.says(0)).map(String); y.forEach(t => ALL.push(t)); c = await cs();
  T('ฉ1 ปิดเกมตอนนั่งในรถ ตัวผู้เล่นในเซฟห่างตัวรถ 90 ก้าวขึ้นไป (เหมือนหลุดตอนขับเร็ว) เปิดใหม่ได้กลับนั่งที่คนขับคันเดิม เกมบอก', ok && !!far && crS1 === 1 && Math.abs(before.sy - 380) >= 88 && c.on === 1 && c.sx === c.x && c.sy === c.y && y.some(t => /^กลับขึ้นนั่งที่นั่งคนขับ/.test(t)), { far, crS1, before, c, y: y.filter(t => /รถ/.test(t)).slice(-6) });

  { const L2 = require('../r218/lib218'); await A.ev('1'); await (L2.spy ? L2.spy(A) : 0) }
  // ---------- ช เซฟแบบรอบ 223 (ยังไม่มีช่อง crS) สัญญาหมดตอนออฟไลน์ ----------
  await A.ev(`(${CR}.C.v=0,${CR}.C.th=0,${CR}.getOff(1,''),1)`); await sleep(500);
  const e0 = await A.ev('window.__MW.err');
  await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,C=${CR}.C;ST.tx(d=>{d.crT=1;d.crE=Date.now()-60000;d.crX=12000+450;d.crY=40000+380;d.crD=4;d.crF=300;d.crK=0;d.crP=0;d.crS=0},true);delete S.mw.crS;C.has=0;C.on=0;C.eng=0;C.ld=0;return 1})()`);
  await A.ev(`(${CR}.svLoad(),1)`); await sleep(500);
  const r9 = await A.ev(`({err:window.__MW.err,crT:window.__MW.sys.state.ST.get('crT'),crS:window.__MW.sys.state.ST.get('crS'),has:${CR}.C.has,E:JSON.stringify(window.__MW.E||'').slice(-400)})`);
  T('ช1 เซฟแบบรอบ 223 ไม่มีช่อง crS สัญญาหมดตอนออฟไลน์ เปิดเกมแล้วคืนรถเรียบร้อย ไม่มีข้อผิดพลาด ธุรกรรมถูกยกเลิก', r9.err === e0 && r9.crT === 0 && r9.crS === 0 && r9.has === 0 && !/ธุรกรรมถูกยกเลิก/.test(r9.E), r9);

  // ---------- ซ ค้นของในกระเป๋า เสียงเปิดกระเป๋า จำนวนรายการ ----------
  await A.ev("(()=>{if(!window.__SFX){window.__SFX=[];const o=sfx;sfx=function(n){window.__SFX.push(String(n));return o.apply(this,arguments)}}window.__SFX.length=0;return 1})()");
  const keys = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST,M=ST.MWI;const wet=['water','ojuice'].filter(k=>!!M[k]),dry=Object.keys(M).filter(k=>!/น้ำ/.test(M[k].n)&&!/กด/.test(M[k].n)&&k!=='phone'&&k!=='wallet').slice(0,4);return {wet,dry,n:wet.map(k=>M[k].n)}})()`);
  await tx(A, `d.bag=Object.assign({},d.bag);${keys.wet.concat(keys.dry).map(k => `d.bag[${J(k)}]=2;`).join('')}`); await playMode(A);
  y = await hr(() => key(A, 'i', 500)); let m = await A.st(); const sfx1 = await A.ev('window.__SFX.slice()');
  const said = y.find(t => /^กระเป๋าของ/.test(t)) || '', nSaid = +((/ (\d+) รายการ /.exec(said) || [])[1]);
  T('ซ1 กระเป๋ามีของ 5 อย่างขึ้นไป รายการสุดท้ายคือ ค้นหาของในกระเป๋า ลำดับของเดิมไม่เลื่อน', keys.wet.length === 2 && m.mode === 'menu' && /^กระเป๋าของ/.test(m.t) && m.items[m.items.length - 1] === 'ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน', { m, keys });
  T('ซ2 เปิดกระเป๋าในโลกปัจจุบันได้ยินเสียงเปิดกระเป๋า (แบบเดียวกับโลกผู้ฝึกตน) รอบ 225 หน้าแรกบอกจำนวนบรรทัด และบรรทัดของทั้งหมดบอกจำนวนของ', sfx1.includes('bagopen') && !sfx1.includes('open') && nSaid === m.items.length && m.items.some(t => /^ของทั้งหมด \d+ อย่าง$/.test(t)), { sfx1, said, items: m.items.length });
  y = await hr(() => pick(A, /^ค้นหาของในกระเป๋า/), 300); m = await A.st(); const okL = await A.ev('askO&&askO.ok');
  T('ซ3 เลือกค้นหา เกมถามให้พิมพ์ชื่อ ช่องพิมพ์เปิด ปุ่มยืนยันบนมือถือชื่อ ค้นหา', m.mode === 'input' && y.some(t => /^พิมพ์ชื่อของที่จะหาในกระเป๋า/.test(t)) && okL === 'ค้นหา', { m, y, okL });
  y = await hr(() => A.type('น้ำ'), 300); m = await A.st();
  T('ซ4 พิมพ์ น้ำ ได้เมนูผลค้นหา มีน้ำดื่มและน้ำส้ม ทุกรายการมีคำว่าน้ำในชื่อ', m.mode === 'menu' && /^กระเป๋า ผลค้นหา น้ำ$/.test(m.t) && keys.n.every(n => m.items.some(t => t.startsWith(n))) && m.items.every(t => /น้ำ/.test(t)), { m, keys });
  y = await hr(() => pick(A, /^น้ำดื่ม 600 มิลลิลิตร/), 400); await key(A, 'Escape', 400); m = await A.st();
  T('ซ5 เลือกของจากผลค้นหาทำงานเหมือนในกระเป๋า (รอบ 225 เปิดเมนูของชิ้นนั้น Esc กลับหน้าผลค้นหา)', y.some(t => /^น้ำดื่ม 600 มิลลิลิตร 2 /.test(t)) && m.mode === 'menu' && /^กระเป๋า ผลค้นหา น้ำ/.test(m.t), { m, y });
  await playMode(A); await key(A, 'i', 500); await pick(A, /^ค้นหาของในกระเป๋า/); y = await hr(() => A.type('กด'), 300); m = await A.st();
  T('ซ6 ค้นจับเฉพาะชื่อของ: พิมพ์ กด (มีในคำแนะนำ กด Enter แต่ไม่มีในชื่อของ) เกมบอกว่าไม่พบ (รอบ 225 กลับหน้าแรกของกระเป๋า)', m.mode === 'menu' && y.some(t => /^ไม่พบ กด ในกระเป๋า/.test(t)), { m, y });
  await pick(A, /^ค้นหาของในกระเป๋า/); y = await hr(() => A.type(''), 300); m = await A.st();
  T('ซ7 ไม่พิมพ์อะไรแล้วกด Enter ยกเลิกการค้นหา (รอบ 225 กลับหน้าแรกของกระเป๋า)', m.mode === 'menu' && y.some(t => /^ยกเลิกการค้นหา/.test(t)), { m, y });
  await tx(A, `d.bag={phone:1,wallet:1,${J(keys.dry[0])}:1}`); await playMode(A); await key(A, 'i', 500); m = await A.st(); await playMode(A);
  T('ซ8 กระเป๋ามีของไม่ถึง 5 อย่าง ไม่มีรายการค้นหา (ไม่รก)', m.mode === 'menu' && !m.items.some(t => /^ค้นหาของ/.test(t || '')), m);

  // ---------- ฌ ออกกำลังกายไม่จำกัดรายวัน ----------
  const fit = await A.ev(`(()=>{const L=${LF},ST=window.__MW.sys.state.ST,d=L.dayNo();ST.set('fitD',d);ST.set('fitG',14);ST.set('fit',400);const a=L.gain(2),f1=S.mw.fit,b=L.gain(30),f2=S.mw.fit;ST.set('fit',999);const c=L.gain(5),f3=S.mw.fit,e=L.gain(3),t=L.gainTxt(e);ST.set('fitD',d-10);ST.set('fit',500);const dn=L.fitNow();ST.set('fit',350);ST.set('fitD',0);ST.set('fitG',0);return {a,f1,b,f2,c,f3,e,t,dn}})()`);
  T('ฌ1 ออกกำลังกายไม่จำกัดรายวัน: เกินยอดเดิมแล้วยังเพิ่ม (2 แล้ว 30) ไม่เกินเต็ม 100 เต็มแล้วเกมบอกว่าเต็มที่แล้ว การลดลงเมื่อไม่ออกกำลังกายเหมือนเดิม', fit.a === 2 && fit.f1 === 402 && fit.b === 30 && fit.f2 === 432 && fit.c === 1 && fit.f3 === 1000 && fit.e === 0 && /^สมรรถภาพร่างกายเต็มที่แล้ว ระดับนักกีฬา ตอนนี้ 100 จาก 100$/.test(fit.t) && fit.dn === 465, fit);
  await playMode(A); await A.ev(`(${LF}.statMenu(),1)`); await sleep(400); m = await A.st(); await playMode(A);
  T('ฌ2 เมนูทักษะชีวิตและสมรรถภาพบอกว่าออกกำลังกายได้ไม่จำกัด ไม่มีคำว่าวันละไม่เกิน', m.mode === 'menu' && m.items.some(t => /^ออกกำลังกายได้ไม่จำกัดจำนวนครั้ง/.test(t)) && !m.items.some(t => /วันละไม่เกิน/.test(t)), m.items);

  // ---------- ญ ตัวเลือกคนคุย (โลกผู้ฝึกตน) ----------
  await A.ev("(window.__MW.sys.act.back('ทดสอบ'),1)"); await wait(A, 'window.__MW.inMw===false', 8000); await sleep(1500); await playMode(A);
  const np = await A.ev(`(()=>{const z=zoneAt(S.x,S.y);if(!z)return {err:'ไม่มีเขต'};const L=W.filter(w=>w&&w.npc&&w.z===z.id&&!w.fo&&!w.go);let n=null;
     for(const w of L){for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const x=w.x+d[0],y=w.y+d[1];if(!W.some(q=>q&&q.npc&&q!==w&&q.z===z.id&&Math.hypot(q.x-x,q.y-y)<=3.2)&&!W.some(q=>q&&q.go&&q.z===z.id&&Math.hypot(q.x-x,q.y-y)<=1.6)){n={w,x,y};break}}if(n)break}
     if(!n)return {err:'ไม่พบคนประจำจุด',z:z.id,n:L.length};posAllow();S.x=n.x;S.y=n.y;posNote();walk=false;mode='play';mn=null;
     const fol={z:z.id,n:'ศิษย์ติดตามทดสอบ',x:S.x,y:S.y,npc:'psfol',fo:1};W.unshift(fol);window.__FOL9=fol;window.__NPC9=n.w;npcPick.w=null;const p1=npcPick(z);let lab='';
     try{const L2=mobCtxList();const b=L2.find(l=>l[2]==='npc');lab=b?b[0]:''}catch(e){lab='ERR '+e.message}return {z:z.id,own:n.w.n,p1:p1&&p1.n,lab}})()`);
  T('ญ1 ยืนข้างคนประจำจุด มีศิษย์ที่เดินตามอยู่ติดตัวและอยู่ต้นตาราง ตัวเลือกคนคุยเลือกคนประจำจุด ไม่เลือกศิษย์ ปุ่มคุยบนมือถือเป็นคนเดียวกัน', !np.err && np.p1 === np.own && np.lab === 'คุยกับ ' + np.own, np);
  const st = await A.ev(`(()=>{const z=zoneAt(S.x,S.y),o=window.__NPC9;const nn={z:z.id,n:'ลูกค้าเดินผ่านทดสอบ',x:S.x,y:S.y,npc:'tst9'};W.unshift(nn);const p2=npcPick(z);
     const ox=o.x;o.x=S.x+9;const p3=npcPick(z);o.x=ox;W.splice(W.indexOf(nn),1);npcPick.w=null;const p4=npcPick(z);W.splice(W.indexOf(window.__FOL9),1);const p5=npcPick(z);npcPick.w=null;
     return {own:o.n,p2:p2&&p2.n,p3:p3&&p3.n,p4:p4&&p4.n,p5:p5&&p5.n,left:W.filter(w=>w&&(w.npc==='tst9'||w===window.__FOL9)).length}})()`);
  T('ญ2 จำคนเดิมไว้: มีคนใหม่เข้ามาใกล้กว่า ยังเลือกคนเดิม คนเดิมออกนอกระยะ เปลี่ยนเป็นคนที่ใกล้ที่สุด ไม่มีศิษย์ก็ยังเลือกคนประจำจุดได้', st.p2 === st.own && st.p3 === 'ลูกค้าเดินผ่านทดสอบ' && st.p4 === st.own && st.p5 === st.own && st.left === 0, st);
  const fol2 = await A.ev(`(()=>{const z=zoneAt(S.x,S.y);const fol={z:z.id,n:'ศิษย์ติดตามทดสอบ',x:S.x,y:S.y,npc:'psfol',fo:1};W.unshift(fol);window.__FOL9=fol;npcPick.w=null;return 1})()`);
  y = await hr(() => key(A, 'Enter', 900)); m = await A.st(); const pk = await A.ev('({same:npcPick.w===window.__NPC9,n:npcPick.w&&npcPick.w.n})');
  await A.ev("(()=>{const i=W.indexOf(window.__FOL9);if(i>=0)W.splice(i,1);npcPick.w=null;mode='play';mn=null;return 1})()");
  T('ญ3 กด Enter ตอนมีศิษย์เดินตามติดตัว ได้คุยกับคนประจำจุด ไม่ใช่ศิษย์ (ปุ่ม Enter ใช้ตัวเลือกคนคุยตัวเดียวกับปุ่มบนมือถือ)', fol2 === 1 && pk.same && (y.length > 0 || m.mode === 'menu') && !y.some(t => /ศิษย์ติดตามทดสอบ/.test(t)), { pk, own: np.own, y: y.slice(0, 3), m: { mode: m.mode, t: m.t } });

  // ---------- ฎ เสียงฟื้นตามเพศ เล่นเฉพาะตอนเจ้าฟื้นเอง ----------
  await ac(A); await A.ev("(S.sex='m',1)");
  await A.ev("(say('ต่อสู้ผู้เล่น: ผู้ทดสอบ ตายแล้ว ถูกอสูรหรือสิ่งอื่นฆ่า ไม่ใช่ฝีมือเจ้า ฟื้นที่ลานเกิดของเขา'),1)"); await sleep(3300);
  let a1 = await A.ev('window.__AC.slice()');
  T('ฎ1 คู่ต่อสู้ตายแล้วฟื้นที่ลานเกิดของเขา: ไม่เล่นเสียงฟื้นตามเพศของเจ้า ไม่ส่งรหัสเสียงฟื้นให้คนรอบตัว', !a1.some(c => /^f?rsp$/.test(c)), a1);
  await ac(A); await A.ev("(window.__RSP9=Date.now(),say('เจ้าถูกผู้ทดสอบสังหาร ฟื้นที่ลานเกิดหมู่บ้านลำธารใส'),1)"); await sleep(3300);
  a1 = await A.ev('window.__AC.slice()');
  T('ฎ2 เจ้าฟื้นเอง ตัวละครชาย: ส่งรหัสเสียงฟื้นของผู้ชาย (rsp) ให้คนรอบตัว', a1.includes('rsp') && !a1.includes('frsp'), a1);
  await sleep(1200); await ac(A); await A.ev("(S.sex='f',window.__RSP9=Date.now(),say('เจ้าถูกผู้ทดสอบสังหาร ฟื้นที่ลานเกิดหมู่บ้านลำธารใส'),1)"); await sleep(3300);
  a1 = await A.ev('window.__AC.slice()');
  T('ฎ3 เจ้าฟื้นเอง ตัวละครหญิง: ส่งรหัสเสียงฟื้นของผู้หญิง (frsp)', a1.includes('frsp') && !a1.includes('rsp'), a1);
  await ac(A); await A.ev("(window.__RSP9=0,say('ฟื้นที่ลานเกิด มีเสียงหายใจเฮือกตามเพศของตัวละคร'),1)"); await sleep(3300);
  a1 = await A.ev('window.__AC.slice()');
  T('ฎ4 อ่านข่าวหรือคู่มือที่มีคำว่าฟื้นที่ลานเกิด ไม่เล่นเสียงฟื้นและไม่ส่งให้คนรอบตัว', !a1.some(c => /^f?rsp$/.test(c)), a1);
  await A.ev("(S.sex='m',1)");

  // ---------- ฏ ตัวตรวจทั้งระบบ ----------
  await sleep(4500); const ck = await chk(A), dg = await A.dgh(), self = await A.ev(`${CR}.selfT()`), errs = A.errs();
  T('ฏ1 ตัวตรวจเบื้องหลังว่าง ตัวตรวจตอนเริ่มว่าง ข้อทดสอบตัวเองของระบบรถผ่าน ไม่มีข้อผิดพลาดในคอนโซล', ck.length === 0 && dg.length === 0 && self.length === 0 && errs.length === 0, { ck, dg, self, errs: errs.slice(0, 5) });
  await A.ev("(window.__MW.sys.act.go(),1)"); await wait(A, 'window.__MW.inMw===true', 8000); await sleep(4000);
  const rl = await rules(A);
  T('ฏ2 ตัวตรวจของโลกปัจจุบันทุกตัวผ่าน (รวม rc_pad และ b_bag225 ที่แทน b_bagq ในรอบ 225) ไม่มีข้อผิดพลาดของระบบ', rl.bad.length === 0 && rl.err === 0, rl);
  const ALL2 = ALL.filter(t => !/^ข้อความประจำวัน/.test(t));/* ข้อความประจำวันของเซิร์ฟเวอร์ (ปุ่ม F4) บอกว่าประกาศจากผู้พัฒนาตามปกติ ชุดทดสอบเดิมก็ยกเว้น */
  T('ฏ3 ทุกข้อความที่ได้ยินไม่มีค่าเสีย คำต้องห้าม หรือชื่อเกมอื่น', badSay(ALL2).length === 0 && !ALL.some(t => NAMEX.test(t)), badSay(ALL2).slice(0, 5));
  await H.close(); done('r224 ตรวจแก้');
})().catch(e => { console.error('CRASH', e); process.exit(2) });
