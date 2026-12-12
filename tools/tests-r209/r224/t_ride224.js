// รอบ 224 ส่วนที่ 1: คนอื่นขึ้นรถได้ตามจำนวนเบาะจริงของรถ แบบเกม Life in Nature (ผู้บงการสั่ง 13 ธ.ค. 2569 00:42 "คนขึ้นได้ตามจำนวนเบาะนั่งของรถ")
// ใช้: node r224/t_ride224.js ไฟล์เกม   ใช้เวลาราว 8 นาที
// สามเครื่องจริงผ่านฐานข้อมูลจำลอง: A เช่ารถบรรทุกหกล้อ (3 ที่นั่งรวมคนขับ = ผู้โดยสาร 2 คน) B และ C ขึ้นเป็นผู้โดยสาร กดปุ่มจริง (Enter Esc ตัวเลข ลูกศร) ฟังสิ่งที่เกมพูด
// ผู้โดยสารปลอมใส่แถว mapchat/mwride ในฐานข้อมูลจำลองโดยตรง พร้อมตำแหน่งออนไลน์ปลอม (window.__XLIVE ของเกม) ใช้ทดสอบรถเต็มและคนที่ขึ้นทีหลังพร้อมกัน
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, face, step, pos, g, tx, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', MX = 12000, MY = 40000;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r224/t_ride224.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรถบรรทุก', 'c224d@test.x'], ['ผู้โดยสารหนึ่ง', 'c224e@test.x'], ['ผู้โดยสารสอง', 'c224f@test.x']]); const [A, B, C] = X;
  const ALL = []; const hr = async (P, f, ms) => { const y = await hear(P, f, ms); y.forEach(t => ALL.push(t)); return y };
  const said = async (P, t0) => { const y = (await P.says(t0)).map(String); y.forEach(t => ALL.push(t)); return y };
  const uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid');
  const ua = await uid(A), ub = await uid(B), uc = await uid(C);
  const until = async (P, code, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { if (await P.ev(code)) return true; await sleep(200) } return false };
  const carRow = () => H.hub.getAt('mapchat/mwcar/' + ua), rideRow = u => H.hub.getAt('mapchat/mwride/' + u);
  const cs = P => P.ev(`(()=>{const C=${CR}.C;return {has:C.has,on:C.on,eng:C.eng,g:C.g,v:C.v,t:C.t,x:C.x-${MX},y:C.y-${MY},h:C.h,lk:C.lk,ej:C.ej,sx:S.x-${MX},sy:S.y-${MY}}})()`);
  const rd = P => P.ev(`(()=>{const R=${CR}.RD;return {on:R.on,o:R.o,seat:R.seat,t:R.t,ej:R.ej,moving:R.moving,x:S.x-${MX},y:S.y-${MY},boardN:R.boardN,endN:R.endN,rejN:R.rejN,restN:R.restN,cutN:R.cutN,err:R.err,win:R.win}})()`);
  const remA = P => P.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return o?{s:o.s,lk:o.lk,ej:o.ej,x:o.x-${MX},y:o.y-${MY},n:o.cells.length}:null})()`);
  // ยืนข้างรถของ A ฝั่งซ้าย (ฝั่งผู้โดยสาร) ช่องที่ระบบเลือกให้ลงจากรถ แล้วกด Enter เปิดเมนูรถ
  const side = async P => { const p = await P.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});const q=o&&${CR}.exitCell(o);return q?[q[0]-${MX},q[1]-${MY}]:null})()`); if (p) await tp(P, p[0], p[1]); await sleep(250); return p };
  const openCar = async P => { await playMode(P); await side(P); await key(P, 'Enter', 600); return P.st() };
  const boardIt = async P => { const m = await openCar(P); const y = await hr(P, () => pick(P, /^ขึ้นรถ/), 900); return { m, y } };
  // ผู้เล่นปลอมยืนข้างรถ: เขียนตำแหน่งออนไลน์ลงช่อง presence ของฐานข้อมูลจำลองโดยตรง (ทุกเครื่องฟังช่องนี้อยู่แล้ว) ลบเมื่อเลิกใช้
  let XL = null; const xlive = async (id, nm, on) => { if (XL) { H.hub.write([[XL, null]], null); XL = null } if (!on) return; const c = await cs(A), x = MX + c.x - 1, y = MY + c.y; XL = 'presence/' + Math.floor(x / 40) + '_' + Math.floor(y / 40) + '/' + id; H.hub.write([[XL, { n: nm, x, y, z: '', t: await srv() }]], null) };
  const fake = (id, nm, seat, t) => { const m = /^c1\|3\|[012]\|(\d+)\|/.exec((carRow() || {}).m || ''); const ej = (/^r1\|[01]\|(\d+)$/.exec((carRow() || {}).tt || '') || [0, '0'])[1]; H.hub.write([['mapchat/mwride/' + id, { n: nm, m: 'p1|' + ua + '|' + seat + '|3|' + (m ? m[1] : '0') + '|' + ej, t }]], null) };
  const srv = () => A.ev('HOOK.vc().srvNow()');
  // ---------- ก A เช่ารถบรรทุก ขึ้นนั่งที่คนขับ ----------
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(3),1)`); await sleep(800); let c = await cs(A);
  const door = await A.ev(`(()=>{const w=W.find(o=>o&&o.npc==='mwrcv');return w?[w.x-${MX},w.y-${MY}]:null})()`);
  await tp(A, door[0], door[1]); await playMode(A); let y = await hr(A, () => key(A, 'Enter', 1500)); c = await cs(A);
  const s1 = await until(A, `(()=>{const r=window.__MW.sys.car.RN.mine;return typeof r==='string'&&/^c1\\|3\\|1\\|/.test(r)})()`, 6000); await sleep(1500);
  T('ก1 A เช่ารถบรรทุกหกล้อ ยืนที่ประตูคนขับกด Enter ขึ้นนั่งที่คนขับ แถวรถส่งสถานะ "เจ้าของนั่งในรถ" ทันที (ไม่ต้องรอจอดนิ่ง 10 วินาทีแบบเดิม ผู้โดยสารขึ้นได้เลย)', c.on === 1 && c.t === 3 && s1 && /^c1\|3\|1\|/.test((carRow() || {}).m || '') && (carRow() || {}).tt === 'r1|0|0', { c, row: carRow(), y });
  await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 8000); await until(C, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 8000);
  // ---------- ข B ขึ้นรถ ----------
  let t0 = await A.mark(); let r = await boardIt(B); let b = await rd(B); c = await cs(A);
  T('ข1 B ยืนข้างรถฝั่งผู้โดยสารกด Enter เมนูรถบอกชื่อรถ เจ้าของ และที่ว่าง 2 จาก 2 ที่ เลือกขึ้นรถ ได้เบาะหน้าข้างคนขับ ตำแหน่งย้ายเข้าไปในรถ เกมบอกปุ่มของผู้โดยสาร',
    /^รถบรรทุกหกล้อ.* ของ คนขับรถบรรทุก/.test(r.m.t || '') && /^ขึ้นรถเป็นผู้โดยสาร ผู้โดยสาร 0 คน ที่ว่าง 2 จาก 2 ที่$/.test((r.m.items || [])[0] || '') && b.on === 1 && b.o === ua && b.seat === 1 && b.x === c.x && b.y === c.y && r.y.some(t => /^ขึ้นรถแล้ว นั่งเบาะหน้าข้างคนขับ ในรถบรรทุกหกล้อ.* ของ คนขับรถบรรทุก รถพาเจ้าไปเอง กด Esc หรือ Enter ลงจากรถตอนรถจอด/.test(t)), { m: r.m, b, c, y: r.y });
  const rb1 = await until(A, `${CR}.PAX.L.length===1`, 8000); await sleep(400); y = await said(A, t0); const row1 = rideRow(ub);
  T('ข2 แถวผู้โดยสารของ B ลงช่อง mapchat/mwride (รหัสเจ้าของ เบาะ ชนิดรถ หมดสัญญา ไม่เกิน 130 ตัว) A ได้ยินว่า B ขึ้นรถ นั่งเบาะไหน ที่ว่างเหลือเท่าไร',
    rb1 && !!row1 && new RegExp('^p1\\|' + ua + '\\|1\\|3\\|\\d{10}\\|0$').test(row1.m) && row1.m.length <= 130 && row1.n === 'ผู้โดยสารหนึ่ง' && y.some(t => /^ผู้โดยสารหนึ่ง ขึ้นรถ นั่งเบาะหน้าข้างคนขับ ผู้โดยสาร 1 คน ที่ว่าง 1 ที่ กด 8 ดูผู้โดยสาร กด 7 ล็อกประตู/.test(t)), { row1, y });
  // ---------- ค รถเต็ม ----------
  await xlive('zzfake1', 'ผู้โดยสารปลอม', 1); fake('zzfake1', 'ผู้โดยสารปลอม', 2, (await srv()) - 30000);
  await playMode(C); await side(C); const full = await until(C, `${CR}.seatsOf(${CR}.RN.cars.get(${J(ua)}),${CR}.RW.rows,${CR}.keepOf(${CR}.RN.cars.get(${J(ua)}))).length===2`, 8000);/* นับผู้โดยสารเฉพาะคนที่เครื่องนี้เห็นตำแหน่งออนไลน์ (ช่องรอบตัว) จึงยืนข้างรถก่อน */
  await key(C, 'Enter', 600); r = { m: await C.st() }; r.y = await hr(C, () => pick(C, /^ขึ้นรถ/), 900); let cc = await rd(C);
  T('ค1 มีผู้โดยสาร 2 คนแล้ว (รถบรรทุก 3 ที่นั่งรวมคนขับ) C กด Enter เมนูบอกว่าขึ้นไม่ได้ รถเต็ม เลือกแล้วเกมบอกเหตุผล C ไม่ได้ขึ้นรถ',
    full && /^ขึ้นรถไม่ได้ รถเต็มแล้ว รถคันนี้มี 3 ที่นั่งรวมคนขับ$/.test((r.m.items || [])[0] || '') && cc.on === 0 && r.y.some(t => /^ขึ้นรถไม่ได้ รถเต็มแล้ว รถคันนี้มี 3 ที่นั่งรวมคนขับ/.test(t)), { m: r.m, cc, y: r.y });
  H.hub.write([['mapchat/mwride/zzfake1', null]], null); await xlive('', '', 0); await until(C, `${CR}.seatsOf(${CR}.RN.cars.get(${J(ua)}),${CR}.RW.rows,${CR}.keepOf(${CR}.RN.cars.get(${J(ua)}))).length===1`, 6000);
  r = await boardIt(C); cc = await rd(C); await until(A, `${CR}.PAX.L.length===2`, 8000); await sleep(300);
  T('ค2 ผู้โดยสารปลอมลงแล้ว C ขึ้นรถได้ ได้เบาะที่ว่าง (เบาะหน้าริมประตูซ้าย) A เห็นผู้โดยสาร 2 คน', cc.on === 1 && cc.seat === 2 && r.y.some(t => /^ขึ้นรถแล้ว นั่งเบาะหน้าริมประตูซ้าย ในรถบรรทุกหกล้อ/.test(t)) && (await A.ev(`${CR}.PAX.L.map(r=>r.n+':'+r.seat).join(',')`)) === 'ผู้โดยสารหนึ่ง:1,ผู้โดยสารสอง:2', { cc, y: r.y });
  // ---------- ง ปุ่มของผู้โดยสาร ----------
  await playMode(B); const p0 = await pos(B);
  const yb6 = await hr(B, () => key(B, 'Digit6', 500)), yb8 = await hr(B, () => key(B, 'Digit8', 500)), yb5 = await hr(B, () => key(B, 'Digit5', 500)), ybu = await hr(B, () => key(B, 'ArrowUp', 600)); const p1 = await pos(B); b = await rd(B);
  T('ง1 B กด 6 ฟังว่านั่งเบาะไหน รถของใคร จอดอยู่ที่ไหน 8 ฟังว่าในรถมีใคร 5 เปิดกระจกฝั่งตัวเอง ลูกศรเดินไม่ได้ เกมบอกว่านั่งเป็นผู้โดยสาร ตำแหน่งไม่เปลี่ยน',
    yb6.some(t => /^นั่งเบาะหน้าข้างคนขับ ในรถบรรทุกหกล้อ.* ของ คนขับรถบรรทุก รถจอดอยู่ หันไปทาง/.test(t)) && yb8.some(t => /^ในรถมีคนขับ คนขับรถบรรทุก ผู้โดยสาร 2 คน เจ้า เบาะหน้าข้างคนขับ ผู้โดยสารสอง เบาะหน้าริมประตูซ้าย/.test(t)) && yb5.some(t => /^เปิดกระจกฝั่งที่นั่งของเจ้า/.test(t)) && b.win === 1 && ybu.some(t => /^เจ้านั่งเป็นผู้โดยสาร คนขับเป็นคนพาไป/.test(t)) && p0.l === p1.l && p0.t === p1.t && b.on === 1,
    { yb6, yb8, yb5, ybu, p0, p1 });
  await playMode(A); await key(A, 'Digit8', 600); let ma = await A.st(); await playMode(A);
  T('ง2 A กด 8 เมนูผู้โดยสาร บอกจำนวน ชื่อและเบาะของทุกคน มีปุ่มล็อกประตูและเชิญทุกคนลง', ma.mode === 'menu' && J(ma.items) === J(['ผู้โดยสาร 2 คน จาก 2 ที่นั่ง ประตูไม่ได้ล็อก', 'ผู้โดยสารหนึ่ง นั่งเบาะหน้าข้างคนขับ', 'ผู้โดยสารสอง นั่งเบาะหน้าริมประตูซ้าย', 'ล็อกประตู ไม่ให้คนอื่นขึ้นรถ (ปุ่ม 7)', 'เชิญผู้โดยสารทุกคนลงจากรถ (ต้องจอดรถก่อน)', 'กลับ']), ma);
  const mobB = await B.ev(`(()=>{const o=[];${CR}.ctx((t,f,id)=>o.push(id+' '+t));return o})()`), mobA = await A.ev(`(()=>{const o=[];${CR}.ctx((t,f,id)=>o.push(id));return o})()`);
  T('ง3 ปุ่มตามสถานการณ์สำหรับมือถือ: ผู้โดยสารมีลงจากรถ ฟังที่อยู่ กระจก ในรถมีใคร คนขับมีล็อกประตูและผู้โดยสาร', ['mwrc18', 'mwrc19', 'mwrc20', 'mwrc21'].every(k => mobB.some(t => t.startsWith(k + ' '))) && mobB.length === 4 && mobA.includes('mwrc16') && mobA.includes('mwrc17'), { mobB, mobA });
  // ---------- จ ลงจากรถ ล็อกประตู ----------
  t0 = await A.mark(); await playMode(C); y = await hr(C, () => key(C, 'Escape', 1200)); cc = await rd(C); c = await cs(A);
  const outC = await C.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&!o.cells.some(q=>q[0]===S.x&&q[1]===S.y)&&o.cells.some(q=>Math.max(Math.abs(q[0]-S.x),Math.abs(q[1]-S.y))===1)})()`);
  await until(A, `${CR}.PAX.L.length===1`, 8000); await sleep(300); let ya = await said(A, t0);
  T('จ1 C กด Esc ตอนรถจอด ลงจากรถ ยืนชิดรถ (ไม่ทับตัวรถ) เกมบอกว่าลงแล้วอยู่ที่ไหน แถวผู้โดยสารถูกลบ A ได้ยินว่า C ลงแล้ว', cc.on === 0 && outC && y.some(t => /^ลงจากรถแล้ว/.test(t)) && !rideRow(uc) && ya.some(t => /^ผู้โดยสารสอง ลงจากรถแล้ว ผู้โดยสารเหลือ 1 คน/.test(t)), { cc, outC, y, ya, row: rideRow(uc) });
  await playMode(A); y = await hr(A, () => key(A, 'Digit7', 600)); await until(C, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.lk===1})()`, 8000);
  r = await boardIt(C); cc = await rd(C);
  T('จ2 A กด 7 ล็อกประตู ช่อง tt ของแถวรถเป็น r1|1|0 C กด Enter ข้างรถ ขึ้นไม่ได้ เกมบอกให้เจ้าของปลดล็อก', y.some(t => /^ล็อกประตูแล้ว คนอื่นขึ้นรถไม่ได้/.test(t)) && (carRow() || {}).tt === 'r1|1|0' && cc.on === 0 && /^ขึ้นรถไม่ได้ เจ้าของรถล็อกประตูไว้ บอกเจ้าของให้กด 7 ปลดล็อก$/.test((r.m.items || [])[0] || ''), { y, tt: (carRow() || {}).tt, m: r.m, cc });
  await sleep(1600); await playMode(A); y = await hr(A, () => key(A, 'Digit7', 600)); await until(C, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.lk===0})()`, 8000);
  T('จ3 A กด 7 อีกครั้งปลดล็อก', y.some(t => /^ปลดล็อกประตูแล้ว คนอื่นขึ้นรถได้ ที่ว่าง 1 ที่/.test(t)) && (carRow() || {}).tt === 'r1|0|0', { y, tt: (carRow() || {}).tt });
  // ---------- ฉ ขึ้นพร้อมกันเบาะไม่พอ: คนที่ขึ้นก่อน (เวลาเซิร์ฟเวอร์) ได้เบาะ คนที่มาทีหลังลง ----------
  await playMode(C); await side(C); const pc0 = await pos(C); await key(C, 'Enter', 600); r = { m: await C.st() }; r.y = await hr(C, () => pick(C, /^ขึ้นรถ/), 900); t0 = await C.mark(); await xlive('zzfake2', 'คนขึ้นก่อน', 1); fake('zzfake2', 'คนขึ้นก่อน', 2, (await srv()) - 20000);
  const rej = await until(C, `${CR}.RD.on===0`, 12000); await sleep(400); y = await said(C, t0); cc = await rd(C); const pc1 = await pos(C);
  T('ฉ1 C ขึ้นรถพร้อมกับอีกคนที่ขึ้นก่อนตามเวลาเซิร์ฟเวอร์ เบาะเหลือ 1 ที่ ทุกเครื่องแบ่งเบาะแบบเดียวกัน C ต้องลง เกมบอกว่ารถเต็ม มีคนขึ้นก่อน กลับไปยืนที่เดิมก่อนขึ้น แถวของ C ถูกลบ',
    r.y.some(t => /^ขึ้นรถแล้ว/.test(t)) && rej && y.some(t => /^รถเต็มแล้ว มีคนขึ้นก่อนเจ้า เบาะไม่พอ/.test(t)) && pc1.l === pc0.l && pc1.t === pc0.t && (await until(C, `!${CR}.RW.rows.has(${J(uc)})`, 6000)) && (await rd(B)).on === 1, { y, cc, pc0, pc1, ry: r.y });
  H.hub.write([['mapchat/mwride/zzfake2', null]], null); await xlive('', '', 0);
  // ---------- ช ขับรถพาผู้โดยสาร: ตามรถ ลงไม่ได้ตอนวิ่ง ไม่มีเสียงเท้า ไม่นับก้าว ----------
  const obs = await C.ev(`(()=>{const W0=window.__MW.sys.world,cx=${MX}+${c.x},cy=${MY}+${c.y};for(let d=4;d<=10;d++)for(let dy=-2;dy<=3;dy++){const x=cx+d,y=cy+dy,p=W0.loc(x,y);if(p&&W0.WK[W0.tileL(p[0],p[1])]&&W0.CARK[W0.tileL(p[0],p[1])]===1&&!${CR}.RN.cell.has(x+','+y))return [x-${MX},y-${MY}]}return null})()`);
  await tp(C, obs[0], obs[1]); await playMode(C);
  await C.ev(`(()=>{window.__STQ={};if(window.__STQI)clearInterval(window.__STQI);window.__STQI=setInterval(()=>{try{(window.__SPAS.q||[]).forEach(s=>{const k=String(s.id).split('~')[0];const m=window.__STQ[k]=window.__STQ[k]||{};m[s.at+'|'+s.x+'|'+s.y]=1})}catch(e){}},30);return 1})()`);
  // ตัววัดเสียงเท้า: B เดินจริงใกล้ C ก่อน (ต้องได้ยิน) แล้วจึงขึ้นรถ
  const stB0 = await g(B, 'steps');
  await playMode(B); await hr(B, () => key(B, 'Escape', 1200)); await sleep(800); await playMode(B);
  await step(B, -1, 0, 4);
  await sleep(2500); const qWalk = await C.ev(`Object.keys(window.__STQ[${J(ub)}]||{}).length`);
  T('ช1 ตัววัดใช้ได้: B ลงจากรถแล้วเดินจริง 4 ก้าวใกล้ C เครื่องของ C ได้ยินเสียงเท้าของ B', qWalk >= 2, { qWalk });
  r = await boardIt(B); b = await rd(B); await until(A, `${CR}.PAX.L.length===1`, 8000); await sleep(2000);/* เสียงเท้าตอนเดินไปขึ้นรถเล่นหมดคิวก่อน */
  await C.ev('(window.__STQ={},1)'); const stB1 = await g(B, 'steps'), sa0 = await A.ev(`${CR}.C.steps|0`);
  await playMode(A); await key(A, 'Digit3', 400); await sleep(4800); await key(A, 'Digit1', 400); t0 = await B.mark(); const tc0 = await C.mark();
  await A.page.keyboard.down('ArrowUp'); let mvB = false, esc = [], maxGap = 0;
  for (let i = 0; i < 24; i++) { await sleep(250); const q = await rd(B), a = await cs(A); maxGap = Math.max(maxGap, Math.max(Math.abs(q.x - a.sx), Math.abs(q.y - a.sy))); if (q.moving && !mvB) { mvB = true; esc = await hr(B, () => key(B, 'Escape', 500)) } }
  await A.page.keyboard.up('ArrowUp'); await key(A, 'ArrowDown', 300); await until(A, `${CR}.C.v===0`, 10000); const cA = await cs(A); b = await rd(B);
  await sleep(4200); y = await said(B, t0); const b2 = await rd(B), cr2 = await remA(C);
  const qDrive = await C.ev(`({a:Object.keys(window.__STQ[${J(ua)}]||{}).length,b:Object.keys(window.__STQ[${J(ub)}]||{}).length})`); const stB2 = await g(B, 'steps');
  T('ช2 A ขับรถออก B ได้ยินว่ารถออกตัว ตำแหน่งของ B ตามรถไปตลอดทาง (ห่างคนขับไม่เกิน 8 ช่องทุกครั้งที่วัด ตำแหน่งออนไลน์ส่งทุกครึ่งวินาที) กด Esc ตอนรถวิ่งลงไม่ได้ เกมบอกให้รอรถจอด',
    mvB && Math.abs(cA.sy - c.y) + Math.abs(cA.sx - c.x) >= 4 && maxGap <= 8 && y.some(t => /^รถออกตัว$/.test(t)) && esc.some(t => /^รถยังวิ่งอยู่ ลงไม่ได้ รอให้รถจอดก่อน$/.test(t)) && b.on === 1, { mvB, cA, c, maxGap, esc, y: y.slice(-8) });
  T('ช3 รถจอดแล้ว B ได้ยินว่ารถจอดแล้ว ลงได้ ตำแหน่งของ B อยู่ที่รถ', b2.on === 1 && b2.moving === 0 && y.some(t => /^รถจอดแล้ว ลงได้ กด Esc$/.test(t)) && Math.max(Math.abs(b2.x - cA.sx), Math.abs(b2.y - cA.sy)) <= 2, { b2, cA, y: y.slice(-6), cr2 });
  T('ช4 ระหว่างรถวิ่ง เครื่องของ C (คนยืนดู) ไม่ได้ยินเสียงเท้าของคนขับและผู้โดยสาร และจำนวนก้าวเดินของ B ไม่เพิ่มเพราะนั่งรถ (เดินเองก่อนหน้านับปกติ)', qDrive.a === 0 && qDrive.b === 0 && stB2 === stB1 && stB1 > stB0, { qDrive, stB0, stB1, stB2 });
  // ---------- ซ เชิญทุกคนลง ----------
  t0 = await B.mark(); await playMode(A); await key(A, 'Digit8', 600); r = await pick(A, /^เชิญผู้โดยสารทุกคนลงจากรถ/); await sleep(400); ya = await said(A, Date.now() - 1500);
  const ej = await until(B, `${CR}.RD.on===0`, 9000); await sleep(400); y = await said(B, t0);
  T('ซ1 A กด 8 เลือกเชิญผู้โดยสารทุกคนลง ช่อง tt เป็น r1|0|1 B ลงจากรถเอง เกมบอกเหตุผล แถวของ B ถูกลบ', !r.err && ej && (carRow() || {}).tt === 'r1|0|1' && y.some(t => /^เจ้าของรถเชิญผู้โดยสารทุกคนลงจากรถ ลงจากรถแล้ว/.test(t)) && (await until(B, `!${CR}.RW.rows.has(${J(ub)})`, 6000)), { r, y, tt: (carRow() || {}).tt, ya });
  // ---------- ฌ คืนรถไม่ได้ตอนมีผู้โดยสาร คนขับลงแล้วผู้โดยสารยังนั่งได้ ----------
  r = await boardIt(B); b = await rd(B); await until(A, `${CR}.PAX.L.length===1`, 8000);
  const pw = await A.ev(`${CR}.parkWhy()`); if (pw) { await A.ev(`(()=>{const C=${CR}.C;posAllow();C.x=${MX}+${c.x};C.y=${MY}+${c.y};C.h=${c.h};C.tr=[[C.x,C.y,C.h]];S.x=C.x;S.y=C.y;S.f=C.h;posNote();return 1})()`); await sleep(3000) }/* รถหยุดตรงที่ห้ามจอด ย้ายกลับช่องรับรถก่อนลง (กฎที่จอดทดสอบใน t_car224) */
  await playMode(A); y = await hr(A, () => key(A, 'Escape', 1300)); c = await cs(A);
  const gb = await hr(A, async () => { await A.ev(`(${CR}.giveBack(),1)`) }, 300);
  await sleep(2500); const yb = await hr(B, () => key(B, 'Digit6', 500)); b = await rd(B);
  T('ฌ1 B ขึ้นรถใหม่ได้หลังถูกเชิญลง (นับครั้งเชิญลงตามแถวรถ) A ลงจากรถ คืนรถไม่ได้เพราะยังมีผู้โดยสาร B ยังนั่งอยู่ กด 6 รู้ว่าคนขับลงแล้ว',
    r.y.some(t => /^ขึ้นรถแล้ว/.test(t)) && c.on === 0 && c.has === 1 && gb.some(t => /^ยังมีผู้โดยสารนั่งอยู่ในรถ 1 คน/.test(t)) && b.on === 1 && b.ej === 1 && yb.some(t => /คนขับลงจากรถแล้ว รถจอดอยู่/.test(t)), { ry: r.y, c, gb, yb, b, y });
  // ---------- ญ ผู้โดยสารปิดเปิดเกมใหม่ กลับที่นั่งเดิม ----------
  const bp = await pos(B); await B.reload(); await B.ev('(window.__NEWACC=false,1)'); if (!(await until(B, 'window.__MW&&window.__MW.inMw===true', 6000))) await B.ev('(window.__MW.sys.act.go(),1)');
  await until(B, 'window.__MW.inMw===true', 10000); t0 = Date.now() - 2000; const rs = await until(B, `${CR}.RD.on===1`, 20000); await sleep(600); y = await said(B, t0); b = await rd(B);
  T('ญ1 B ปิดเปิดเกมใหม่ตอนนั่งรถ กลับมาภายใน 30 นาที รถยังอยู่ ได้นั่งเบาะเดิมที่เดิม เกมบอก', rs && b.restN === 1 && b.seat === 1 && b.x === bp.l && b.y === bp.t && y.some(t => /^กลับขึ้นนั่งเบาะหน้าข้างคนขับในรถบรรทุกหกล้อ.* ของ คนขับรถบรรทุก ที่เดิมแล้ว/.test(t)), { rs, b, bp, y: y.slice(-6) });
  // ---------- ฎ รถหายไป (หมดสัญญา) ผู้โดยสารลงเอง ----------
  t0 = await B.mark(); await A.ev(`(${CR}.expire(),1)`); const gone = await until(B, `${CR}.RD.on===0`, 16000); await sleep(400); y = await said(B, t0); b = await rd(B);
  const onRoad = await B.ev(`(()=>{const W0=window.__MW.sys.world,p=W0.loc(S.x,S.y);return p?W0.tileL(p[0],p[1]):-1})()`);
  T('ฎ1 สัญญาเช่าของ A หมด บริษัทรับรถคืน แถวรถหาย B รอ 8 วินาทีแล้วลงจากรถเอง เกมบอกเหตุผล ยืนอยู่ที่เดินได้', gone && y.some(t => /^รถของ คนขับรถบรรทุก ไม่อยู่ในย่านแล้ว/.test(t)) && !carRow() && onRoad >= 0 && (await B.ev(`window.__MW.sys.world.WK[${onRoad}]`)), { gone, y, b, onRoad });
  // ---------- ฏ ตัวตรวจ ข้อความ ----------
  for (const P of [A, B, C]) { await until(P, `window.__MW.run('all').length===0`, 6000); const rl = await rules(P), ck = await chk(P), er = P.errs(); T('ฏ1 ตัวตรวจทั้งระบบของ ' + P.name + ' ผ่าน ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', rl.bad.length === 0 && rl.err === 0 && ck.length === 0 && er.length === 0, { rl, ck, er: er.slice(0, 5) }) }
  T('ฏ2 ข้อความทั้งหมดที่เกมพูดระหว่างทดสอบไม่มีคำเสียหรือคำต้องห้าม', badSay(ALL).length === 0, badSay(ALL).slice(0, 5));
  await H.close(); done('r224 ride');
})().catch(e => { console.error('ERR', e); process.exit(1) });
