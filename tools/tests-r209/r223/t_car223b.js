// รอบ 223 ส่วนที่ 2: เห็นรถของผู้เล่นคนอื่น ปุ่ม Tab หารถเจอ เมนู M มีหมวดรถยนต์ รถที่จอดอยู่เดินชนได้ (ผู้บงการสั่ง 12 ธ.ค. 2569 21:49)
// ใช้: node r223/t_car223b.js ไฟล์เกม   ใช้เวลาราว 6 นาที
// สองเครื่องจริงผ่านฐานข้อมูลจำลอง: ผู้เล่น A และ B เช่ารถคนละคัน กดปุ่มจริง (M Tab Enter ลูกศร ตัวเลข Esc) ฟังสิ่งที่เกมพูด
// ตรวจช่อง mapchat/mwcar ในฐานข้อมูลจำลองโดยตรง (ข้อความ เวลา จำนวนครั้งที่เขียน) และจำลองข้อมูลเก่า ข้อมูลเสีย ถูกปฏิเสธสิทธิ์
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, face, pos, tx, sl, ac, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', W0 = 'window.__MW.sys.world';
const MX = 12000, MY = 40000;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r223/t_car223b.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนเช่ารถหนึ่ง', 'c223e@test.x'], ['คนเช่ารถสอง', 'c223f@test.x']]); const A = X[0], B = X[1];
  const ALL = []; const hr = async (P, f, ms) => { const y = await hear(P, f, ms); y.forEach(t => ALL.push(t)); return y };
  const uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid');
  const ua = await uid(A), ub = await uid(B);
  const row = u => H.hub.getAt('mapchat/mwcar/' + u);
  const until = async (P, code, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { if (await P.ev(code)) return true; await sleep(250) } return false };
  const rn = P => P.ev(`(()=>{const R=${CR}.RN;return {u:!!R.u,cars:Array.from(R.cars.values()).map(o=>({u:o.u,n:o.n,t:o.t,s:o.s,x:o.x-${MX},y:o.y-${MY},c:o.cells.length})),cell:R.cell.size,pts:Array.from(R.pts.values()).map(w=>({n:w.n,x:w.x-${MX},y:w.y-${MY},in:W.indexOf(w)>=0})),mine:R.mine,pub:{n:R.pub.n,ok:R.pub.ok,err:R.pub.err,off:R.pub.off>Date.now(),h:R.pub.h.slice(),full:R.pub.full},mask:${W0}.carMaskN()}})()`);
  const cs = P => P.ev(`(()=>{const C=${CR}.C;return {has:C.has,on:C.on,eng:C.eng,v:C.v,t:C.t,x:C.x-${MX},y:C.y-${MY},h:C.h,pk:C.pkT,sx:S.x-${MX},sy:S.y-${MY}}})()`);
  // ผู้เล่นอีกคนยืนที่เคาน์เตอร์ด้วย เกมถามว่าจะคุยกับเคาน์เตอร์หรือดูข้อมูลผู้เล่น เลือกเคาน์เตอร์แบบผู้เล่นจริง
  const rent = async (P, re) => { await tx(P, 'd.cash=30000'); await tp(P, 519, 321); const m = await menuAt(P); if (/^ตรงนี้มีหลายอย่าง/.test(m.t || '')) { await pick(P, /^คุยกับ เคาน์เตอร์ร้านเช่ารถ/); await sleep(300) } await pick(P, re); return hr(P, () => pick(P, /^เช่า 1 วัน/), 500) };
  const walkCar = async (P, re, ms) => { await playMode(P); await key(P, 'm', 500); const m = await P.st(); const r0 = await pick(P, /^หมวดรถยนต์ในย่าน/); if (r0.err) return { err: 'ไม่มีหมวดรถ', m }; await sleep(300); const m2 = await P.st(); const r = await pick(P, re); if (r.err) return { err: 'ไม่พบรถ', m2 }; await wait(P, '!walk', ms || 40000); await sleep(500); return { m, m2, p: await pos(P) } };
  const sNow = () => A.ev('window.__MW.sys.time.sNow()');
  // ---------- ก A เช่ารถ ส่งตำแหน่งรถ B เห็นรถ ชนรถ หารถด้วย Tab และเมนู M ----------
  await tp(B, 500, 326); let y = await rent(A, /^รถเก๋งเล็ก/); let c = await cs(A);
  await until(A, `${CR}.RN.pub.ok>=1`, 8000); let r0 = row(ua);
  T('ก1 A เช่ารถเก๋งเล็ก พนักงานจอดที่ช่องรับรถช่องแรก ส่งข้อความรถลงช่อง mapchat/mwcar ของตัวเอง (ชื่อ ชนิด สถานะจอด หมดสัญญา ตำแหน่ง ทิศ ไม่เกิน 130 ตัว)',
    c.has && c.x === 472 && c.y === 338 && !!r0 && r0.n === 'คนเช่ารถหนึ่ง' && typeof r0.t === 'number' && /^c1\|0\|0\|\d{10}\|12472\|40338\|0\|\d*$/.test(r0.m) && r0.m.length <= 130 && y.some(t => /ช่องรับรถในลาน/.test(t)), { c, r0, y });
  await until(B, `${CR}.RN.cars.size===1`, 8000); let rb = await rn(B);
  T('ก2 B เห็นรถของ A: รายการรถ 1 คัน กินที่ 8 ช่อง จุดในแผนที่ชื่อ "รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่" อยู่ที่ประตูคนขับ ตัวหาเส้นทางเดินรู้ 8 ช่อง',
    rb.u && rb.cars.length === 1 && rb.cars[0].u === ua && rb.cars[0].s === 0 && rb.cell === 8 && rb.pts.length === 1 && /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่$/.test(rb.pts[0].n) && rb.pts[0].x === 473 && rb.pts[0].y === 338 && rb.pts[0].in && rb.mask === 8, rb);
  await tp(B, 474, 333); await sleep(400); await playMode(B); let tabT = [];
  for (let i = 0; i < 12; i++) { const z = await hr(B, () => key(B, 'Tab', 350)); tabT = tabT.concat(z); if (z.some(t => /รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง/.test(t))) break }
  T('ก3 B กด Tab หารถของ A เจอ เกมบอกชื่อรถ เจ้าของ ทิศและระยะ', tabT.some(t => /^ที่ \d+ จาก \d+ รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่ /.test(t)), tabT);
  await tp(B, 473, 339); await playMode(B); await face(B, -1, 0); y = await hr(B, () => key(B, 'ArrowUp', 400)); let p = await pos(B);
  T('ก4 B เดินชนรถของ A ทะลุไม่ได้ เกมบอกว่าชนรถของใคร ให้เดินอ้อม', p.l === 473 && p.t === 339 && y.some(t => /^ชนรถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง ที่จอดอยู่ เดินอ้อมไป/.test(t)), { p, y });
  await tp(B, 500, 328); let wk = await walkCar(B, /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่/, 40000);
  const mainCar = (wk.m && wk.m.items || []).filter(t => /^รถ(เช่าของเจ้า|เก๋ง|ตู้|บรรทุก|หรู|สปอร์ต)/.test(t || ''));
  T('ก5 B กด M หมวดรถยนต์อยู่บนสุดของเมนูแผนที่ บอกจำนวนรถ ไม่มีรถปนในรายการสถานที่ Enter เปิดรายการรถ เลือกรถของ A แล้วเดินไปถึงข้างรถ (อ้อมรถ ไม่ชนแล้วหยุด)',
    !wk.err && /^หมวดรถยนต์ในย่าน มีรถ 1 คัน/.test(wk.m.items[0]) && mainCar.length === 0 && /^หมวดรถยนต์ในย่าน มี 1 คัน/.test(wk.m2.t) && /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่.* ห่าง \d+ ก้าว$/.test(wk.m2.items[0]) && wk.m2.items[wk.m2.items.length - 1] === 'กลับเมนูแผนที่' && Math.abs(wk.p.l - 473) <= 1 && Math.abs(wk.p.t - 338) <= 1, wk);
  // รอบ 224: กด Enter ข้างรถของคนอื่นเปิดเมนูรถ (ขึ้นเป็นผู้โดยสาร ฟังข้อมูลรถ กลับ) เจ้าของไม่ได้นั่งในรถ ขึ้นไม่ได้ เลือกฟังข้อมูลรถแทนข้อความเดิม
  await key(B, 'Enter', 500); let m6 = await B.st(); y = await hr(B, () => pick(B, /^ฟังข้อมูลรถ/), 400); await playMode(B);
  T('ก6 B ยืนข้างรถของ A กด Enter เมนูรถบอกว่าเป็นรถของใคร ขึ้นไม่ได้เพราะเจ้าของไม่ได้นั่งในรถ เลือกฟังข้อมูลรถ ได้ยินขนาดและจำนวนที่นั่ง ไม่ได้ขึ้นรถ (รอบ 224)', m6.mode === 'menu' && /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่/.test(m6.t || '') && /^ขึ้นรถไม่ได้ เจ้าของรถไม่ได้นั่งอยู่ในรถ รถล็อกไว้$/.test((m6.items || [])[0] || '') && y.some(t => /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่ รถเล็ก ยาว 4 ก้าว กว้าง 2 ก้าว 5 ที่นั่งรวมคนขับ/.test(t)) && !(await cs(B)).on && !(await B.ev(`${CR}.RD.on`)), { m6, y });
  y = await rent(B, /^รถตู้/); c = await cs(B); await until(A, `${CR}.RN.cars.size===1`, 8000); let ra = await rn(A);
  T('ก7 B เช่ารถตู้ พนักงานจอดช่องถัดไปที่ว่าง (ไม่ทับรถของ A) A เห็นรถตู้ของ B', c.has && c.x === 478 && c.y === 338 && ra.cars.length === 1 && ra.cars[0].u === ub && ra.cars[0].t === 2 && ra.cell === 10 && ra.mask === 18, { c, ra, y, st: await B.st() });
  // ---------- ข นั่งในรถ ขับ จอด สถานะส่งถึงอีกเครื่อง ----------
  wk = await walkCar(A, /^รถเช่าของเจ้า/, 40000); y = await hr(A, () => key(A, 'Enter', 1300)); c = await cs(A);
  T('ข1 A กด M หมวดรถยนต์ เลือกรถเช่าของเจ้า เดินไปถึงรถ กด Enter ขึ้นรถ', !wk.err && c.on === 1, { wk, c, y });
  await sleep(11500); await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 6000); rb = await rn(B);
  y = await (async () => { await tp(B, 473, 337); await playMode(B); await face(B, -1, 0); return hr(B, () => key(B, 'ArrowUp', 400)) })();
  T('ข2 A นั่งในรถจอดนิ่งเกิน 10 วินาที B เห็นว่าเจ้าของนั่งอยู่ในรถ รถยังกินที่ เดินชนได้', rb.cars.some(o => o.u === ua && o.s === 1 && o.c === 8) && rb.pts.some(w => /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง จอดอยู่ เจ้าของนั่งในรถ$/.test(w.n)) && y.some(t => /^ชนรถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง ที่จอดอยู่ เจ้าของนั่งอยู่ในรถ/.test(t)), { rb, y });
  await tp(B, 500, 330); const n0 = (await rn(A)).pub.n;
  await key(A, 'Digit3', 300); await sleep(4300); await key(A, 'Digit1', 300); await key(A, 'ArrowUp', 200);
  const mv = await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===2})()`, 9000); rb = await rn(B); c = await cs(A);
  T('ข3 A ขับออก B เห็นรถของ A กำลังวิ่ง ไม่กินที่ จุดในแผนที่ตามตำแหน่งคนขับ ตัวหาเส้นทางเดินเหลือเฉพาะรถของ B เอง 10 ช่อง',
    mv && rb.cars.some(o => o.u === ua && o.s === 2 && o.c === 0) && rb.pts.some(w => /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตร ของ คนเช่ารถหนึ่ง กำลังวิ่งอยู่$/.test(w.n) && Math.abs(w.x - c.sx) <= 15 && Math.abs(w.y - c.sy) <= 15) && rb.mask === 10, { rb, c });
  await sleep(3000); const n1 = (await rn(A)).pub.n;
  T('ข4 ระหว่างขับ A ไม่เขียนตำแหน่งซ้ำ (เขียนเฉพาะตอนสถานะเปลี่ยน)', n1 - n0 <= 2, { n0, n1 });
  await key(A, 'ArrowDown', 300); await until(A, `${CR}.C.v===0`, 15000);
  // จอดริมถนนนอกลาน ลงจากรถ
  const spot = await A.ev(`(()=>{const C=${CR},W=${W0};for(let y=296;y<=306;y++)for(let x=430;x<=460;x++){const b=C.bodyOf(${MX}+x,${MY}+y,6,[[${MX}+x,${MY}+y,6]],C.CT[0]);if(b.every(q=>C.carOk(q[0],q[1])&&!C.cellWhy(q[0],q[1],1))&&W.tileL(x,y)===W.T.ROAD)return [x,y]}return null})()`);
  await A.ev(`(()=>{const C=${CR}.C;C.v=0;C.th=0;C.br=0;C.auto=0;C.x=${MX}+${spot ? spot[0] : 450};C.y=${MY}+${spot ? spot[1] : 302};C.h=6;C.tr=[[C.x,C.y,6]];C.eng=0;posAllow();S.x=C.x;S.y=C.y;S.f=6;posNote();return 1})()`);
  y = await hr(A, () => key(A, 'Escape', 1300)); c = await cs(A); const pk0 = await A.ev(`window.__MW.sys.state.ST.get('crP')`);
  await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===0})()`, 8000); rb = await rn(B);
  const rc9 = await B.ev(`${CR}.remCells().length`);
  T('ข5 A จอดริมถนนนอกลานแล้วลงจากรถ เริ่มนับเวลาจอดนอกลาน ลงเซฟ B เห็นรถจอดบนถนน รถบนถนนของ B หยุดก่อนถึงรถคันนี้',
    !!spot && !c.on && c.pk > 0 && pk0 === c.pk && rb.cars.some(o => o.u === ua && o.s === 0 && o.x === spot[0] && o.y === spot[1]) && rc9 >= 4, { spot, c, pk0, rb, rc9 });
  // ---------- ค จำนวนครั้งที่เขียน ----------
  ra = await rn(A);
  const gaps = ra.pub.h.map((t, i) => i ? t - ra.pub.h[i - 1] : 99999);
  T('ค1 A เขียนตำแหน่งรถห่างกันอย่างน้อย 2 วินาทีทุกครั้ง ไม่เกิน 30 ครั้งใน 10 นาที เขียนสำเร็จทุกครั้ง', gaps.every(g => g >= 2000) && ra.pub.h.length <= 30 && ra.pub.err === 0 && ra.pub.ok === ra.pub.n && ra.pub.full === 0, ra.pub);
  // ---------- ง รถลาก ข้อมูลเก่า ข้อมูลเสีย ----------
  y = await hr(A, async () => { await A.ev(`(${CR}.C.pkT=window.__MW.sys.time.sNow()-15.5*60000,${CR}.C.twW=0,${CR}.towTick())`); await sleep(300) });
  T('ง1 จอดนอกลาน 15 นาที เกมเตือนว่าอีก 5 นาทีรถลากจะนำกลับลานร้าน', y.some(t => /^รถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตรของเจ้าจอดนอกลานร้านเช่ารถมา 15 นาทีแล้ว อีก 5 นาทีรถลากจะนำกลับไปจอดที่ลานร้าน/.test(t)), y);
  y = await hr(A, async () => { await A.ev(`(${CR}.C.pkT=window.__MW.sys.time.sNow()-21*60000,${CR}.towTick())`); await sleep(300) }); c = await cs(A);
  await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.y===${MY}+338})()`, 8000); rb = await rn(B);
  T('ง2 จอดนอกลานเกิน 20 นาที รถลากนำกลับไปจอดช่องรับรถที่ว่างในลาน ไม่มีค่าปรับ เวลาจอดล้าง B เห็นรถของ A ในลาน', c.y === 338 && c.x !== 478 && c.pk === 0 && (await A.ev(`window.__MW.sys.state.ST.get('crP')`)) === 0 && y.some(t => /^รถลากนำรถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตรของเจ้ากลับไปจอดที่ช่องรับรถในลานร้านเช่ารถแล้ว ไม่มีค่าปรับ/.test(t)) && rb.cars.some(o => o.u === ua && o.y === 338 && o.x === c.x), { c, y, rb });
  const now9 = await sNow(), eS = Math.floor(now9 / 1000) + 3600;
  const old = row(ua); H.hub.write([['mapchat/mwcar/' + ua, Object.assign({}, old, { t: now9 - 26 * 60000 })]], null);
  await until(B, `!${CR}.RN.cars.has(${J(ua)})`, 6000); rb = await rn(B);
  T('ง3 ข้อมูลรถที่ไม่ได้เขียนเกิน 25 นาที (เจ้าของออฟไลน์ ร้านเก็บรถเข้าโรงรถ) B ไม่เห็น ไม่กินที่', !rb.cars.some(o => o.u === ua) && !rb.pts.some(w => /คนเช่ารถหนึ่ง/.test(w.n)) && rb.cell === 0, rb);
  H.hub.write([['mapchat/mwcar/' + ua, old]], null);
  H.hub.write([['mapchat/mwcar/zz9exp', { n: 'คนหมดสัญญา', m: 'c1|1|0|' + (eS - 7200) + '|12490|40338|0|', t: now9 }],
    ['mapchat/mwcar/zz9bad', { n: 'ข้อมูลเสีย', m: 'c1|1|0|' + eS + '|12480|40300|3|', t: now9 }],
    ['mapchat/mwcar/zz9walk', { n: 'ทางเท้า', m: 'c1|1|0|' + eS + '|12519|40321|0|', t: now9 }],
    ['mapchat/mwcar/zz9off', { n: 'คนขับหลุด', m: 'c1|1|2|' + eS + '||||', t: now9 }],
    ['mapchat/mwcar/zz9junk', { n: 5, m: { a: 1 }, t: 'x' }]], null);
  await sleep(2600); rb = await rn(B);
  T('ง4 ข้อมูลรถหมดสัญญา ทิศผิด จอดบนทางเท้าหรือในอาคาร คนขับที่กำลังวิ่งแต่ออฟไลน์ และข้อมูลผิดรูป ไม่นับ ไม่มีข้อผิดพลาด', rb.cars.length === 1 && rb.cars[0].u === ua && B.errs().length === 0, { rb, er: B.errs() });
  ['zz9exp', 'zz9bad', 'zz9walk', 'zz9off', 'zz9junk'].forEach(k => H.hub.write([['mapchat/mwcar/' + k, null]], null));
  // ---------- จ ออกจากโลก กลับมาแล้วที่จอดเดิมมีรถคันอื่น ----------
  await A.ev(`(window.__MW.sys.act.back(''),1)`); await until(A, 'window.__MW.inMw===false', 6000); ra = await rn(A);
  T('จ1 A ออกจากโลกปัจจุบัน เลิกฟังข้อมูลรถ จุดรถในแผนที่และช่องรถจอดหายหมด', !ra.u && ra.pts.length === 0 && ra.cell === 0 && ra.mask === 0 && (await A.ev('W.filter(w=>w.crv).length')) === 0, ra);
  c = await cs(A);
  H.hub.write([['mapchat/mwcar/0aaa', { n: 'คนจอดทับ', m: 'c1|1|0|' + eS + '|' + (MX + c.x) + '|' + (MY + c.y) + '|0|', t: Date.now() }]], null);
  await A.ev('(window.__MW.sys.act.go(),1)'); await until(A, 'window.__MW.inMw===true', 8000); y = await hr(A, () => sleep(4500)); c = await cs(A); ra = await rn(A);
  T('จ2 A กลับเข้าโลกปัจจุบัน ที่จอดเดิมมีรถคันอื่นจอดอยู่ พนักงานย้ายรถของ A ไปช่องรับรถที่ว่าง ไม่ทับกัน', ra.u && ra.cars.some(o => o.u === '0aaa') && c.y === 338 && !ra.cars.some(o => o.u !== ua && o.y === 338 && o.x === c.x) && y.some(t => /^พนักงานร้านเช่ารถย้ายรถเก๋งเล็ก 4 ประตู เครื่อง 1\.6 ลิตรของเจ้าไปจอดที่ช่องรับรถในลานร้านเช่ารถ เพราะมีรถเก๋งขนาดกลาง.* ของ คนจอดทับ จอดอยู่ตรงนั้น/.test(t)), { c, ra, y });
  H.hub.write([['mapchat/mwcar/0aaa', null]], null);
  // ---------- ฉ ถูกปฏิเสธสิทธิ์ ----------
  H.hub.deny.push('mapchat/mwcar'); const e0 = A.errs().length;
  await walkCar(A, /^รถเช่าของเจ้า/, 40000); await key(A, 'Enter', 1300); await sleep(3500); ra = await rn(A);
  await B.ev(`(${CR}.subOff(),1)`); await sleep(2500); rb = await rn(B);
  T('ฉ1 ฐานข้อมูลปฏิเสธสิทธิ์ A เขียนไม่ได้ พักส่ง 10 นาที B ฟังไม่ได้ พักฟัง 10 นาที ไม่มีข้อผิดพลาดในคอนโซล', ra.pub.err >= 1 && ra.pub.off && !rb.u && (await B.ev(`${CR}.RN.subOff>Date.now()`)) && A.errs().length === e0, { ra: ra.pub, rb, er: A.errs().slice(e0) });
  H.hub.deny.length = 0; await A.ev(`(${CR}.RN.pub.off=0,1)`); await B.ev(`(${CR}.RN.subOff=0,1)`); await key(A, 'Escape', 1300);
  await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===0})()`, 9000); rb = await rn(B);
  T('ฉ2 สิทธิ์กลับมา A ส่งสถานะล่าสุดได้ B ฟังใหม่และเห็นรถของ A', rb.u && rb.cars.some(o => o.u === ua && o.s === 0), rb);
  // ---------- ช เมนู M ในอาคาร เปิดเกมใหม่ เซฟ ----------
  const cafe = await B.ev(`(()=>{const W=${W0};for(let t=200;t<=330;t++)for(let l=250;l<=460;l++){if(W.sideL(${MX}+l,${MY}+t)==='f'&&W.WK[W.tileL(l,t)])return [l,t]}return null})()`);
  await tp(B, cafe[0], cafe[1]); await sleep(300); await playMode(B); await key(B, 'm', 500); let mb = await B.st(); await playMode(B);
  T('ช1 อยู่ในร้านกาแฟ เมนู M ไม่มีหมวดรถยนต์ (เห็นเฉพาะข้างในอาคาร)', mb.mode === 'menu' && !(mb.items || []).some(t => /^หมวดรถยนต์/.test(t || '')), mb);
  await tp(B, 500, 328); await playMode(B); await key(B, 'm', 500); await pick(B, /^หมวดรถยนต์ในย่าน/); await sleep(300); await pick(B, /^กลับเมนูแผนที่/); await sleep(300); mb = await B.st(); await playMode(B);
  T('ช2 รายการรถมี "กลับเมนูแผนที่" กดแล้วกลับเมนูแผนที่ M', mb.mode === 'menu' && /^แผนที่และจุดเชื่อมโยง/.test(mb.t) && /^หมวดรถยนต์ในย่าน มีรถ 2 คัน/.test(mb.items[0]), mb);
  c = await cs(A); await A.reload(); await A.ev('(window.__NEWACC=false,1)'); if (!(await until(A, 'window.__MW.inMw===true', 4000))) await A.ev('(window.__MW.sys.act.go(),1)'); await until(A, 'window.__MW.inMw===true', 8000); await sleep(3000);
  const c2 = await cs(A); await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.x===${MX}+${c.x}&&o.y===${MY}+${c.y}})()`, 9000); rb = await rn(B);
  T('ช3 A ปิดเปิดเกมใหม่ รถอยู่ที่เดิม ส่งสถานะใหม่ทันที B เห็นรถที่เดิม', c2.has && c2.x === c.x && c2.y === c.y && rb.cars.some(o => o.u === ua && o.x === c.x && o.y === c.y), { c, c2, rb });
  // ---------- ซ คืนรถ ข่าว คู่มือ ตัวตรวจ ----------
  await tp(B, 519, 321); await menuAt(B); y = await hr(B, () => pick(B, /^คืนรถ/), 300); await until(B, `${CR}.RN.pub.ok>=2`, 3000);
  await until(A, `!${CR}.RN.cars.has(${J(ub)})`, 9000); ra = await rn(A);
  T('ซ1 B คืนรถ แถวของ B ในฐานข้อมูลถูกลบ A ไม่เห็นรถตู้ของ B แล้ว', !row(ub) && !ra.cars.some(o => o.u === ub) && y.some(t => /^คืนรถตู้/.test(t)), { ra, y, row: row(ub) });
  const nw = await A.ev(`(()=>{const a=NEWS.find(x=>x.gd==='r223'),b=NEWS.find(x=>x.gd==='r223b'),nr=x=>/^r(22[4-9]|2[3-9]\\d)/.test(String(x.gd||'')),mx=Math.max(...NEWS.filter(x=>!nr(x)).map(x=>x.id));/* รอบ 224: ข่าวรอบใหม่กว่าอยู่บน */return {top:!!b&&b.id===mx&&NEWS.filter(nr).every(x=>x.id>b.id),a2:!!a&&!!b&&a.id<b.id&&!NEWS.some(x=>x!==a&&x!==b&&/^r(1\\d\\d|2[01]\\d|22[0-2])/.test(String(x.gd||''))&&x.id>=a.id),h:b?b.h:'',g:(window.__GDX.find(x=>x[0]==='ร้านเช่ารถและรถยนต์ รอบ 223')||[0,[]])[1].length,self:${CR}.selfT()}})()`);
  T('ซ2 ข่าว F5 รอบ 223 ส่วนที่ 2 อยู่บนสุด ข่าวรอบ 223 อยู่ถัดลงมาเหนือข่าวรอบก่อน คู่มือ 13 บรรทัด ข้อทดสอบตัวเองผ่าน', nw.top && nw.a2 && /^รอบ 223 ส่วนที่ 2: เห็นรถของผู้เล่นคนอื่น/.test(nw.h) && nw.g === 13 && nw.self.length === 0, nw);
  for (const P of [A, B]) { const rl = await rules(P), ck = await chk(P), dg = await P.dgh(), er = P.errs(); T('ซ3 ตัวตรวจทั้งระบบของ ' + P.name + ' ผ่าน ตัวตรวจตอนเริ่มว่าง (ข่าวทุกข่าวมีคู่มือละเอียด) ไม่มีข้อผิดพลาดในคอนโซล', rl.bad.length === 0 && rl.err === 0 && ck.length === 0 && dg.length === 0 && er.length === 0, { rl, ck, dg, er: er.slice(0, 5) }) }
  T('ซ4 ข้อความทั้งหมดที่เกมพูดระหว่างทดสอบไม่มีคำต้องห้าม', badSay(ALL).length === 0, badSay(ALL));
  await H.close(); done('r223b');
})().catch(e => { console.error('ERR', e); process.exit(1) });
