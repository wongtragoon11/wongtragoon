// รอบ 246: รถยนต์ขับได้ทุกย่าน ร้านเช่ารถและปั๊มน้ำมันทุกย่าน งานขับรถทุกย่าน (ย่านแสงตะวัน ย่านสถานีรถไฟอยุธยา เกาะเมืองอยุธยา)
// ใช้: node tools/tests-r209/r246/t_car246.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กดปุ่มจริง Enter 3 1 ลูกศร Esc Backspace C M เลือกรายการในเมนู
// โครงคัดลอกจาก r245/t_dv245.js และ r244/t_br244.js ข้อที่ตั้งค่าในหน่วยความจำแทนการรอจริง: น้ำมันเหลือน้อย (แทนขับจนน้ำมันหมด) และงานเด้งทันที (DV.next=0) รอบ 368: งานข้ามเมืองได้แล้ว ชุดนี้ล็อกให้งานอยู่ในเมืองเดียว (DV.far=0) งานข้ามเมืองทดสอบใน r368/t_town368.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, setv, tx, spy, rules, chk, badSay, sleep } = require('../r218/lib218');
const DS = 'window.__MW.sys.dist', CR = 'window.__MW.sys.car', PH = 'window.__MW.sys.phone';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r246/t_car246.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรอบสองสี่หก', 'r246a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const hw = async (cond, ms) => { let ok = false; await hearA(async () => { ok = await wait(A, cond, ms) }, 300); return ok };
  const at = (x, y) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const face = (dx, dy) => A.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`);
  const hold = async (k, ms) => { await A.page.keyboard.down(k); await sleep(ms); await A.page.keyboard.up(k); await sleep(250) };
  const car = () => A.ev(`(()=>{const C=${CR}.C,b=${CR}.body(),Z=(x,y)=>(window.__MW.zone(x,y)||{}).id||'',z=Z(C.x,C.y);return {has:!!C.has,on:!!C.on,eng:!!C.eng,x:C.x,y:C.y,h:C.h,v:C.v,f:C.f,auto:!!C.auto,z,lot:${CR}.lotHas(b),one:b.length>0&&b.every(c=>Z(c[0],c[1])===z),zid:window.__MW.zid,cash:window.__MW.sys.state.ST.get('cash'),mode,t:mn?mn.t:'',items:mn&&mn.items?mn.items.map(x=>x&&x.t):[]}})()`);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.car|0)+(window.__MW.E.dist|0)+(window.__MW.E.phone|0)+(window.__MW.E.world|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad, c, e } };
  const counter = async b => { await at(b.ox + RC.desk[0], b.oy + RC.desk[1]); await sleep(400); await playMode(A); await hearA(() => key(A, 'Enter', 700), 300); return car() };
  const board = async () => { const dc = await A.ev(`${CR}.doorCell()`); await at(dc[0], dc[1]); await sleep(400); await hearA(() => key(A, 'Enter', 1500), 300); if (!(await car()).eng) await hearA(() => key(A, '3', 1200), 300); return car() };
  const back = async b => { let r = await counter(b); const y = await hearA(() => pick(A, /^คืนรถ/), 900); await playMode(A); r = await car(); return { r, y } };
  await spy(A); await setv(A, 'cash', 60000); await tx(A, 'd.hun=900;d.thi=900;d.ene=900');
  const RB = await A.ev(`${DS}.RCB.filter(b=>!/^mw[cw]\\d/.test(b.zid)).map(b=>({z:b.zid,n:b.n,ox:b.ox,oy:b.oy}))`);/* รอบ 380: ร้านเช่ารถที่ผังเมืองหลวงคัดลอกไปริมทางหลวงเข้าทะเบียนเมื่อผืนนั้นตื่น (ผืนติดย่านรื่นรมย์ถูกเตรียมล่วงหน้า) ชุดนี้ตรวจสามสาขาเดิม สาขาของเมืองหลวงตรวจที่ชุดผังเมือง */
  const RC = await A.ev(`(()=>{const R=window.__MW.sys.world.RC,W=window.__MW.sys.world;return {desk:R.desk,pump:R.pump,bay:R.bay,ox:W.X0,oy:W.Y0,n:R.n}})()`);
  const M1 = { z: 'mw1', n: RC.n, ox: RC.ox, oy: RC.oy }, B2 = RB.find(b => b.z === 'mw2'), B3 = RB.find(b => b.z === 'mw3'), B4 = RB.find(b => b.z === 'mw4');
  // ---------- ก ผังและตัวกัน ----------
  let r = await A.ev(`(()=>{const D=${DS},Cs=${CR};return {rc:D.rcT(),ds:D.selfT(),cs:Cs.selfT(),pts:D.RCB.map(b=>b.p),cz:Object.keys(D.CARZ)}})()`);
  T('ก1 ร้านเช่ารถและปั๊มน้ำมันครบ 3 สาขา (แสงตะวัน ซอยท่าเรือ ถนนโรจนะ) ผังตรงต้นฉบับ จุดครบ ข้อทดสอบตัวเองของตัวสร้างเมืองและระบบรถผ่าน', RB.length === 3 && !!B2 && !!B3 && !!B4 && r.rc.length === 0 && r.ds.length === 0 && r.cs.length === 0 && r.pts.every(n => n === 4) && r.cz.slice(0, 3).join() === 'mw2,mw3,mw4'/* รอบ 380: ผืนของเมืองหลวงต่อท้าย */, { RB, r });
  // ---------- ข ร้านเช่ารถรื่นรมย์เดิมยังเช่าและคืนได้ ----------
  r = await counter(M1); let y = [];
  T('ข1 ร้านเช่ารถรื่นรมย์เดิม กด Enter ที่เคาน์เตอร์ เมนูชื่อเดิม', r.mode === 'menu' && /^เคาน์เตอร์ร้านเช่ารถรื่นรมย์$/.test(r.t), r);
  y = await hearA(() => (async () => { await pick(A, /^รถเก๋งเล็ก/); await sleep(300); return pick(A, /^เช่า 1 วัน/) })(), 1200); r = await car();
  T('ข2 เช่ารถเก๋งเล็กที่ย่านรื่นรมย์ รถจอดในลานของร้านรื่นรมย์', r.has && r.z === 'mw1' && r.lot && r.one, { r, y });
  let q = await back(M1);
  T('ข3 คืนรถที่ร้านรื่นรมย์ได้ตามเดิม', !q.r.has && q.y.some(t => /^คืนรถเก๋งเล็ก/.test(t)), q);
  // ---------- ค ย่านแสงตะวัน เช่า ขึ้นรถ งานขับรถ นำทางอัตโนมัติ ----------
  r = await counter(B2);
  T('ค1 ร้านเช่ารถแสงตะวัน กด Enter ที่เคาน์เตอร์ เมนูเช่ารถเปิด ชื่อสาขาถูก', r.mode === 'menu' && /^เคาน์เตอร์ร้านเช่ารถแสงตะวัน$/.test(r.t) && r.items.some(t => /^รถเก๋งเล็ก/.test(t)) && r.zid === 'mw2', r);
  const c0 = r.cash; y = await hearA(() => (async () => { await pick(A, /^รถเก๋งเล็ก/); await sleep(300); return pick(A, /^เช่า 1 วัน/) })(), 1200); r = await car();
  T('ค2 เลือกรถเก๋งเล็ก จ่ายเงินสด รถมาจอดที่ช่องรับรถในลานของสาขาแสงตะวัน', r.has && r.z === 'mw2' && r.lot && r.one && r.cash < c0 && y.some(t => /^เช่ารถเก๋งเล็ก/.test(t)), { r, y });
  await playMode(A); y = await hearA(() => key(A, 'm', 600), 300); r = await car();
  T('ค3 กด M ในย่านแสงตะวัน มีหมวดรถยนต์ในย่าน', r.mode === 'menu' && r.items.some(t => /^รถยนต์ในย่าน 1 คัน$/.test(t)), r);
  await playMode(A); r = await board();
  T('ค4 เดินไปที่ประตูรถ กด Enter ขึ้นรถ กด 3 สตาร์ทเครื่องในย่านแสงตะวัน', r.on && r.eng && r.zid === 'mw2', r);
  await playMode(A); await key(A, 'c', 450); await pick(A, /^แอปงานขับรถ/); y = await hearA(() => pick(A, /^เปิดรับงาน/), 500);
  r = await A.ev(`({on:${PH}.DV.on,z:${PH}.DV.z})`);
  T('ค5 เปิดรับงานขับรถในย่านแสงตะวันได้ (เดิมรับได้เฉพาะย่านรื่นรมย์)', r.on === 1 && r.z === 'mw2' && y.some(t => /^เปิดรับงานขับรถแล้ว/.test(t)), { r, y });
  await playMode(A); await A.ev(`(${PH}.DV.far=0,${PH}.DV.next=0,1)`); let ok = await wait(A, `!!${PH}.DV.off`, 40000);
  const off = await A.ev(`${PH}.DV.off?${PH}.DV.off.j:null`);
  T('ค6 งานเด้งในย่านแสงตะวัน จุดรับและที่หมายอยู่ในย่านแสงตะวัน มีระยะทางและค่าโดยสาร', ok && !!off && off.fare > 0 && off.m > 0 && [off.p, off.d].every(p => p.x >= 12601 && p.x <= 13201 && p.y >= 40000 && p.y <= 40600), { off });
  await playMode(A); await key(A, 'c', 450); y = await hearA(() => pick(A, /^มีงานขับรถรอกดรับ/), 500);
  await playMode(A); await key(A, 'c', 450); y = await hearA(() => pick(A, /^นำทางไปจุดรับผู้โดยสารที่/), 800);
  ok = await hw(`${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`, 240000); await sleep(1200); r = await car();
  T('ค7 เลือกนำทาง รถขับเองในย่านแสงตะวันไปถึงจุดรับ ผู้โดยสารขึ้นรถ', ok && r.z === 'mw2' && r.one && r.on, { r, y: y.slice(-3) });
  const cash1 = r.cash, fare = off.fare; await playMode(A); await key(A, 'c', 450); await hearA(() => pick(A, /^นำทางไปส่งผู้โดยสารที่/), 800);
  ok = await hw(`!${PH}.DV.acc&&${PH}.DV.n>=1`, 240000); await sleep(1200); r = await car();
  T('ค8 ไปส่งถึงที่หมายในย่านแสงตะวัน ได้ค่าโดยสารเงินสดเท่าที่แจ้ง', ok && r.cash === cash1 + fare && r.z === 'mw2', { r, fare, cash1 });
  await playMode(A); await key(A, 'c', 450); await pick(A, /^แอปงานขับรถ/); await hearA(() => pick(A, /^ปิดรับงาน/), 500); await playMode(A);
  r = await A.ev(`({on:${PH}.DV.on,off:!!${PH}.DV.off,acc:!!${PH}.DV.acc})`);
  T('ค9 ปิดรับงานในแอปได้', !r.on && !r.off && !r.acc, r);
  // ---------- ง ขับเองจากย่านแสงตะวันข้ามไปย่านรื่นรมย์ ----------
  await hearA(() => key(A, 'Escape', 1200), 300);
  // รอบ 364 (B364-01): รอยต่อย่านไม่มีกำแพง เดินบนทางเท้าข้ามไปได้เลย ไม่ชน ไม่ถามให้กด Enter และถนนเต็มทุกช่องทั้งสองฝั่ง
  await at(12603, 40288); await face(-1, 0); await sleep(300); const wy = await hearA(async () => { for (let i = 0; i < 6; i++) await key(A, 'ArrowUp', 260) }, 500), wk = await A.ev(`[S.x,(zoneAt(S.x,S.y)||{}).id,(()=>{const D=window.__MW.sys.dist;let n=0;for(let y=40286;y<=40309;y++)for(let x=12596;x<=12605;x++){const V=${CR}.C&&(x<=12600?window.__MW.sys.world:D.cv(x,y)),p=V&&V.loc(x,y),q=p&&V.tileL(p[0],p[1]);if(q===V.T.BARR||q===V.T.WALL)n++}return n})()]`);
  await at(12601 + 20, 40303); await face(-1, 0); await sleep(300);
  y = await hearA(() => key(A, 'Backspace', 1500), 300); r = await car();
  T('ง1 ยืนบนถนนเลียบเมืองย่านแสงตะวัน กด Backspace เรียกรถมาข้างตัว รถมาจอดในย่านแสงตะวัน', r.has && !r.on && r.z === 'mw2' && r.one && y.some(t => /มาแล้ว อยู่/.test(t)), { r, y });
  r = await board(); let tl = 0; while (r.h !== 6 && tl++ < 4) { await hearA(() => key(A, 'ArrowLeft', 700), 200); r = await car() } const x0 = r.x; await hearA(() => key(A, '1', 500), 200);
  y = await hearA(async () => { await hold('ArrowUp', 16000); await hold('ArrowDown', 2500) }, 300); r = await car();
  // รอบ 362 (ผู้บงการสั่ง 27 ธ.ค. 2569 15:27 ย่านอื่นต้องขับรถไปถึงกันได้): ปลายถนนที่ต่อกันขับข้ามได้และไม่เตือนว่าสุดเขต ปลายที่ไม่ต่อกับอะไรยังหยุดเหมือนเดิม
  const ed = await A.ev(`(()=>{const X=${CR},C=X.C,K=[C.x,C.y,C.h,C.tr],o=[];try{for(const q of [[12620,40302,6],[13189,40292,2]]/* รอบ 380: ฝั่งตะวันตกของย่านรื่นรมย์ต่อกับทางหลวงแล้ว ปลายที่ยังไม่ต่อกับอะไรคือฝั่งตะวันออกของย่านแสงตะวัน */){C.x=q[0];C.y=q[1];C.h=q[2];C.tr=[q.slice()];o.push(X.freeAhead(60)[1])}}finally{[C.x,C.y,C.h,C.tr]=K}return o})()`);
  T('ง2 เลี้ยวซ้ายหันไปทางตะวันตก เข้าเกียร์ 1 เหยียบคันเร่ง รถวิ่งข้ามไปย่านรื่นรมย์ ได้ยินว่าเข้าย่านใหม่ ไม่ถูกเตือนว่าข้างหน้าสุดเขต ปลายถนนที่ไม่ต่อกับอะไรรถยังไปต่อไม่ได้ เดินเท้าข้ามได้เลยไม่มีกำแพง', wk[0] < 12601 && wk[1] === 'mw1' && wk[2] === 0 && !wy.some(t => /กด Enter|ชน/.test(t)) && r.h === 6 && r.x < 12600 && r.z === 'mw1' && r.one && y.some(t => /เข้าสู่/.test(t) && /ย่านรื่นรมย์/.test(t)) && !y.some(t => /สุดเขตย่าน|ชน/.test(t)) && ed[0] === '' && !!ed[1], { wk, wy, x0, r, ed, y: y.filter(t => /สุด|ชน|ขอบ|เข้าสู่/.test(t)).slice(-4) });
  // ---------- จ เติมน้ำมันที่ปั๊มของสาขาแสงตะวัน คืนรถที่สาขาแสงตะวัน ----------
  await A.ev(`(${CR}.C.f=5,1)`); const pg = { x: B2.ox + RC.pump[0][0], y: B2.oy + RC.pump[0][1], n: 'ตู้จ่ายน้ำมันหมายเลข 1' };
  // รอบ 308 (B308-03): คิดทางไปตู้ทั้งสองจากจุดเริ่มหลายแบบก่อนขับจริง จอดแล้วต้องเติมน้ำมันได้ทุกแบบ (เดิมเริ่มจากเลนล่างที่สุดเขตย่าน รถจบห่างตู้ 4 ช่อง ข้อนี้จึงตกบางครั้งตามเลนที่รถมาจอด)
  const far = await A.ev(`(()=>{const X=${CR},C=X.C,K=[C.x,C.y,C.h,C.tr],DX8=[0,1,1,1,0,-1,-1,-1],DY8=[-1,-1,0,1,1,1,0,-1],dir=(a,b)=>DX8.findIndex((v,i)=>v===a[0]-b[0]&&DY8[i]===a[1]-b[1]),bad=[];try{for(const p of ${JSON.stringify(RC.pump)})for(const q of [[12601,40306,6],[12601,40303,6],[12606,40300,6],[12760,40300,2],[12760,40303,6],[12760,40305,6],[12820,40303,6]]){C.x=q[0];C.y=q[1];C.h=q[2];C.tr=[q.slice()];const r=X.route(${B2.ox}+p[0],${B2.oy}+p[1]);if(!r||r.p.length<2){bad.push(q.concat('ไม่มีทาง'));continue}const L=r.p,n=L.length-1;C.x=L[n][0];C.y=L[n][1];C.h=dir(L[n],L[n-1]);C.tr=[];for(let i=n;i>0&&C.tr.length<8;i--)C.tr.push([L[i][0],L[i][1],dir(L[i],L[i-1])]);if(!X.pumpNear())bad.push(q.concat(p,'จบที่',L[n]))}}finally{[C.x,C.y,C.h,C.tr]=K}return bad})()`);
  ok = await A.ev(`${CR}.autoGo(${JSON.stringify(pg)})`); const ok2 = await hw(`!${CR}.C.auto&&${CR}.C.v===0`, 180000); await sleep(800);
  r = await A.ev(`({near:${CR}.pumpNear(),lot:${CR}.inLot()})`);
  T('จ1 สั่งรถขับเองไปตู้จ่ายน้ำมันของสาขาแสงตะวัน รถจอดติดตู้จ่าย อยู่ในลานของร้าน', !!ok && ok2 && r.near && r.lot && Array.isArray(far) && !far.length, { ok, ok2, r, far });
  await hearA(() => key(A, '3', 900), 200); await hearA(() => key(A, 'Escape', 1200), 300); await at(pg.x, pg.y); await sleep(300); await playMode(A); await hearA(() => key(A, 'Enter', 700), 300); const f0 = (await car()).f, c1 = (await car()).cash;
  y = await hearA(() => pick(A, /^เติม 100 บาท/), 900); r = await car();
  T('จ2 ดับเครื่อง ลงจากรถ ยืนที่ตู้จ่ายน้ำมันของสาขาแสงตะวัน กด Enter เลือกเติม 100 บาท น้ำมันเพิ่ม เงินลด', r.f > f0 && r.cash < c1, { f0, c1, r, y });
  q = await back(B2);
  T('จ3 คืนรถที่เคาน์เตอร์ร้านเช่ารถแสงตะวัน (รถจอดในลานของสาขา)', !q.r.has && q.y.some(t => /^คืนรถเก๋งเล็ก/.test(t)), q);
  // ---------- ฉ ย่านสถานีรถไฟอยุธยา และเกาะเมืองอยุธยา เช่า ขับในลาน คืน ----------
  for (const [B, L] of [[B3, 'ฉ1 ซอยท่าเรือ'], [B4, 'ฉ2 ถนนโรจนะ']]) {
    r = await counter(B); const t0 = r.t; await hearA(() => (async () => { await pick(A, /^รถเก๋งเล็ก/); await sleep(300); return pick(A, /^เช่า 1 วัน/) })(), 1200); const r1 = await car(); const r2 = await board();
    await hearA(() => key(A, '1', 500), 200); await hearA(async () => { await hold('ArrowUp', 3000); await hold('ArrowDown', 2500) }, 300); const r3 = await car();
    const dk = { x: B.ox + RC.desk[0], y: B.oy + RC.desk[1] + 4, n: 'ลานหน้าเคาน์เตอร์' }; const ag = await A.ev(`${CR}.autoGo(${JSON.stringify(dk)})`); await hw(`!${CR}.C.auto&&${CR}.C.v===0`, 120000); await sleep(600); const r4 = await car();
    await hearA(() => key(A, '3', 900), 200); await hearA(() => key(A, 'Escape', 1200), 300); q = await back(B);
    T(L + ' เมนูชื่อสาขาถูก เช่าแล้วรถจอดในลานของสาขา ขึ้นรถ สตาร์ท ขับไปข้างหน้าได้ ยังอยู่ในย่านเดิม สั่งขับเองกลับเข้าลาน และคืนรถได้', new RegExp('^เคาน์เตอร์' + B.n + '( |$)').test(t0) && r1.has && r1.z === B.z && r1.lot && r2.on && r2.eng && r3.y < r1.y && r3.z === B.z && r3.one && !!ag && r4.lot && r4.z === B.z && !q.r.has, { t0, r1, r2, r3, ag, r4, q: q.y.slice(-2) });
  }
  // ---------- ช เรียกรถข้ามย่าน เซฟเก่า และเดินชนรถที่จอด ----------
  r = await counter(B4); await hearA(() => (async () => { await pick(A, /^รถเก๋งเล็ก/); await sleep(300); return pick(A, /^เช่า 1 วัน/) })(), 1200); await playMode(A);
  await at(12601 + 300, 40303); await face(1, 0); await sleep(300); y = await hearA(() => key(A, 'Backspace', 1500), 300); r = await car();
  T('ช1 เช่ารถที่เกาะเมืองแล้วไปย่านแสงตะวัน กด Backspace รถตามมาจอดข้างตัวในย่านแสงตะวัน', r.has && r.z === 'mw2' && r.one && y.some(t => /มาแล้ว อยู่/.test(t)), { r, y });
  const sv = await A.ev(`(()=>{const C=${CR}.C;${CR}.svPut(1);const a=[C.x,C.y];C.has=0;${CR}.svLoad();return {a,b:[C.x,C.y],has:!!C.has}})()`);
  T('ช2 อ่านเซฟรถอีกครั้ง (เหมือนออกจากเกมแล้วกลับมา) รถยังจอดที่เดิมในย่านแสงตะวัน ไม่ถูกย้ายไปย่านรื่นรมย์', sv.has && sv.a[0] === sv.b[0] && sv.a[1] === sv.b[1], sv);
  const cell = await A.ev(`(()=>{const b=${CR}.body(),s=new Set(b.map(c=>c[0]+','+c[1]));for(const c of b)for(const d of [[0,1],[0,-1],[1,0],[-1,0]]){const x=c[0]+d[0],y=c[1]+d[1];if(!s.has(x+','+y)&&window.__MW.sys.dist.walkAt(x,y))return [x,y,-d[0],-d[1]]}return null})()`);
  if (cell) { await at(cell[0], cell[1]); await face(cell[2], cell[3]); await sleep(300) }
  y = await hearA(() => key(A, 'ArrowUp', 500), 300); r = await A.ev(`({x:S.x,y:S.y})`);
  T('ช3 เดินชนรถที่จอดอยู่ในย่านแสงตะวัน เดินทะลุไม่ได้ เกมบอกว่าชนรถ', !!cell && r.x === cell[0] && r.y === cell[1] && y.some(t => /ชนรถเช่าของคุณ/.test(t)), { cell, r, y });
  // ---------- ซ ตัวกันทั้งหมด ข้อความ ----------
  await playMode(A); await sleep(4500); const hz = await health(); const bs = badSay(ALL);
  T('ซ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบรถ ตัวสร้างเมือง โทรศัพท์ และแผนที่', hz.ok, hz);
  T('ซ2 ข้อความที่เกมพูดทั้งชุดไม่มีคำเสียหรือค่าว่าง', bs.length === 0, bs.slice(0, 5));
  await H.close(); done();
})().catch(e => { console.error('CRASH', e); process.exit(1) });
