// รอบ 238: ย่านแสงตะวัน ชั้นสถานี รถไฟฟ้าสายสีคราม ทางเดินลอยฟ้า และตัวกันของระบบเดิมเมื่ออยู่นอกย่านรื่นรมย์ (ผู้บงการสั่ง 18 ธ.ค. 2569 14:13 ถึง 15:16)
// ใช้: IPO_DIR=โฟลเดอร์คลัง node r238/t_rail238.js โฟลเดอร์คลัง/index.html   ผู้เล่น 1 คน ราว 6 นาที
// ทดสอบแบบผู้เล่นจริงเท่าที่ทำได้: กด M Enter Esc Tab R และปุ่มเดินจริง ฟังข้อความที่ตัวอ่านหน้าจออ่าน ดูเสียงที่เกมสั่งเล่นจริง เลื่อนเวลาเซิร์ฟเวอร์เพื่อให้ขบวนอยู่ในช่วงที่ต้องการ (ไม่แตะตัวแปรของระบบรถไฟฟ้า)
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };  // พิมพ์ทีละข้อ ให้เห็นว่าทำถึงข้อไหน
const { boot, key, hear, wait, pick, playMode, menuAt, tp, face, g, setv, tx, spy, sl, rules, chk, badSay, walkM, sleep, J, L } = require('../r218/lib218');
const M1 = [12000, 40000], M2 = [12601, 40000], MR = [14000, 40280];
const TR = 'window.__MW.sys.train', DS = 'window.__MW.sys.dist', W0 = 'window.__MW.sys.world';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r238/t_rail238.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้โดยสารรถไฟฟ้า', 'r238a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const tpa = (o, l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${o[0] + l},S.y=${o[1] + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const at = o => A.ev(`({l:S.x-${o[0]},t:S.y-${o[1]},zid:window.__MW.zid,inMw:window.__MW.inMw,in1:window.__MW.in1,z:(zoneAt(S.x,S.y)||{}).id,walk:!!walk,mode})`);
  const bag = async id => ((await g(A, 'bag')) || {})[id] | 0;
  const trs = () => A.ev(`(()=>{const t=${TR}.TR;return {on:t.on,fr:t.fr,to:t.to,sg:t.sg,sr:t.sr,sf:t.sf,sk:t.sk,sd:t.sd,dn:t.dn,lock:t.lock,rec:t.rec,err:t.err,n:t.n}})()`);
  const unlock = () => wait(A, `${TR}.TR.lock<=Date.now()`, 8000);
  // เลื่อนเวลาเซิร์ฟเวอร์ไปข้างหน้าให้ขบวนที่ 0 อยู่ที่วินาที u ของรอบ 220 วินาที (ขบวนที่ 1 ห่างครึ่งรอบ)
  // รอบ 240: ตารางเวลาเปลี่ยน (วิ่ง 75 วินาที กลับขบวน 30 วินาที รอบละ 280 วินาที) ค่า u ในชุดนี้ยังเขียนตามรอบ 220 วินาทีเดิม ตัวช่วยแปลงเป็นจุดเดียวกันของช่วงเดียวกันในตารางใหม่ (ช่วงจอดใช้วินาทีเดิม ช่วงวิ่งและกลับขบวนใช้สัดส่วนเดิม)
  const OS = [20, 55, 15, 20, 20, 55, 15, 20]; let NS = null, CY = 220;
  const u2 = u => { let a = 0, b = 0; for (let i = 0; i < 8; i++) { if (u < a + OS[i] || i === 7) return b + (OS[i] === NS[i] ? u - a : (u - a) * NS[i] / OS[i]); a += OS[i]; b += NS[i] } };
  const setU = async u0 => { if (!NS) { NS = await A.ev(`${TR}.SEG.map(s=>s[0])`); CY = await A.ev(`${TR}.CYC`) } const u = u2(u0); const cur = await A.ev(`(((${TR}.srv()/1000)%${CY})+${CY})%${CY}`); const d = ((u - cur) % CY + CY) % CY; await L.clockOff(A, Math.round(d * 1000)); await sleep(350); return A.ev(`(((${TR}.srv()/1000)%${CY})+${CY})%${CY}`) };
  const enter = async ms => hearA(() => key(A, 'Enter', 300), ms == null ? 500 : ms);
  const health = async w => { const r = await rules(A), c = await chk(A); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0, r, c: c.slice(0, 4), w } };
  await spy(A);
  // ---------- ก ผังและตัวกัน ----------
  let r = await A.ev(`(()=>{const D=${DS},W=${W0};return {z:D.ZS.map(z=>({id:z.id,w:z.walk,sum:z.sum,ck:D.check(z),rc:D.reach(z).pocket,nw:z.NW,nh:z.NH,x:z.X0,y:z.Y0})),ovl:D.overlap(),gap:D.gapBad(),self:D.selfT(),tself:${TR}.selfT(),sum1:W.SUM,walk1:W.WALKN,sumOk:W.W9.sumOk,spt:D.SPT.map(w=>[w.x-W.X0,w.y-W.Y0,W.tileL(w.x-W.X0,w.y-W.Y0)===W.T.SIDE]),npt:D.PTL.length,inZ:D.ZS.every(z=>Z.filter(q=>q.id===z.id).length===1)}})()`);
  T('ก1 เขตใหม่ 2 เขตอยู่ในตารางเขต ย่านแสงตะวันกว้างยาว 601 ช่อง พิกัดบวก ไม่ทับเขตอื่น ทุกช่องเดินถึงกัน ทุกที่หมายไปถึงได้ ทุกช่องมีที่อยู่ พื้น และสิ่งที่ชน ข้อทดสอบตัวเองของตัวสร้างเมืองและรถไฟฟ้าผ่านหมด', r.inZ && r.z.length === 2 && r.z[0].nw === 601 && r.z[0].nh === 601 && r.z.every(z => z.ck.length === 0 && z.rc === 0 && z.x > 0 && z.y > 0) && !r.ovl.length && !r.gap.length && !r.self.length && !r.tself.length, r);
  T('ก2 กริดของย่านรื่นรมย์ไม่เปลี่ยน (ผลรวมตรวจและจำนวนช่องที่เดินได้เท่ารอบ 233) จุดบันไดขึ้นสถานี 2 จุดวางบนทางเท้าเดิม', r.sum1 === 4220480241 && r.walk1 === 205576 && r.sumOk === 1 && r.spt.length === 2 && r.spt.every(p => p[2]), { s: r.sum1, w: r.walk1, spt: r.spt });
  let hl = await health('เริ่ม'); T('ก3 ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง ตอนอยู่ในย่านรื่นรมย์', hl.ok, hl);
  // ---------- ข บันได ตู้จำหน่ายเหรียญ ประตูกั้น ----------
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 10); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.rn=0;d.rsp=0;d.hun=800;d.thi=800;d.ene=900');
  let w = await walkM(A, /^บันไดขึ้นสถานีรถไฟฟ้ารื่นรมย์ ทางออก 2/, 90000); let p = await at(M1);
  T('ข1 กด M ในย่านรื่นรมย์เห็นบันไดขึ้นสถานีรถไฟฟ้า เลือกทางออก 2 แล้วเดินอัตโนมัติจากลานประตูมิติไปถึง', !w.err && Math.abs(p.l - 330) <= 1 && Math.abs(p.t - 308) <= 1, { w: w.err, p });
  await tpa(M1, 330, 308); let y = await enter(900); p = await at(MR);
  T('ข2 กด Enter ที่บันได ขึ้นไปถึงโถงด้านนอกประตูกั้นของสถานีรื่นรมย์ เกมบอกว่าอยู่ที่ไหนและมีอะไร เขตเปลี่ยนเป็นชั้นสถานี ยังอยู่ในโลกปัจจุบัน', p.z === 'mwr1' && p.l === 106 && p.t === 18 && p.zid === 'mwr1' && p.inMw === true && p.in1 === false && y.some(t => /^เจ้าเดินขึ้นบันไดจากทางเท้า ถึงชั้นจำหน่ายเหรียญโดยสาร สถานีรื่นรมย์/.test(t) && /ค่าโดยสาร 17 บาท/.test(t)), { p, y });
  await unlock(); y = await hearA(() => key(A, 'r', 300), 400);
  T('ข3 กด R บอกที่อยู่บนชั้นสถานี และชื่อพื้นของสถานีเอง (ไม่อ่านชื่อพื้นของคอนโดหรือหมู่บ้าน)', y.some(t => /อยู่ที่ชั้นจำหน่ายเหรียญโดยสาร สถานีรื่นรมย์ โถงด้านนอกประตูกั้น/.test(t) && /รถไฟฟ้าสายสีคราม/.test(t) && /ยืนบน พื้นกระเบื้องชั้นจำหน่ายเหรียญโดยสาร/.test(t) && !/คอนโด|หมู่บ้าน/.test(t)), y);
  await playMode(A); await key(A, 'm', 500); let m = await A.st();
  T('ข4 เมนูแผนที่ M บนชั้นสถานีมีตู้จำหน่ายเหรียญ ประตูกั้น บันไดลง ประตูขึ้นรถ ของสถานีที่ยืนอยู่ และปลายทางเดินลอยฟ้า 2 ฝั่ง ไม่มีหมวดรถยนต์ (รอบ 240 ผู้บงการสั่ง 18 ธ.ค. 2569 18:46 ไม่ให้เจอของอีกสถานี เดิมข้อนี้คาดว่าเจอของทั้งสองสถานี)', (m.items || []).filter(t => /^ตู้จำหน่ายเหรียญโดยสาร สถานีรื่นรมย์/.test(t)).length === 1 && (m.items || []).filter(t => /^ตู้จำหน่ายเหรียญโดยสาร สถานี/.test(t)).length === 1 && (m.items || []).filter(t => /^ประตูขึ้นรถไฟฟ้า/.test(t)).length === 3 && (m.items || []).filter(t => /^บันไดลงทางออก/.test(t)).length === 2 && (m.items || []).filter(t => /^ปลายทางเดินลอยฟ้า/.test(t)).length === 2 && !(m.items || []).some(t => /หมวดรถยนต์/.test(t)), m.items); await playMode(A);
  await tpa(MR, 97, 16); y = await enter(600); p = await at(MR);
  T('ข5 ไม่มีเหรียญโดยสาร กด Enter ที่ประตูกั้นขาเข้า ประตูไม่เปิด เกมบอกให้ไปซื้อที่ตู้ ตัวไม่ขยับ', p.l === 97 && p.t === 16 && y.some(t => /^ประตูกั้นไม่เปิด เจ้าไม่มีเหรียญโดยสารรถไฟฟ้า/.test(t)), { p, y });
  await tpa(MR, 101, 14); m = await menuAt(A);
  T('ข6 กด Enter ที่ตู้จำหน่ายเหรียญโดยสาร ได้เมนูของตู้ บอกปลายทางและราคา', m.mode === 'menu' && /^ตู้จำหน่ายเหรียญโดยสาร สถานีรื่นรมย์/.test(m.t || '') && (m.items || []).some(t => t === 'ซื้อเหรียญโดยสารรถไฟฟ้าไปสถานีแสงตะวัน ราคา 17 บาท'), m);
  y = await hearA(async () => { r = await pick(A, /^ซื้อเหรียญโดยสารรถไฟฟ้า/) }, 600);
  T('ข7 เงินสด 10 บาท ซื้อไม่ได้ ไม่ถูกหักเงิน เกมบอกว่าขาดอีก 7 บาท และบอกว่าเดินทางเดินลอยฟ้าได้โดยไม่เสียเงิน', !r.err && await g(A, 'cash') === 10 && await bag('rtok') === 0 && y.some(t => /^เงินสดไม่พอ/.test(t) && /ขาดอีก 7 บาท/.test(t) && /เดินทางเดินลอยฟ้าไปสถานีแสงตะวันได้โดยไม่เสียเงิน/.test(t)), y);
  await setv(A, 'cash', 100); await sl(A); m = await menuAt(A); y = await hearA(async () => { r = await pick(A, /^ซื้อเหรียญโดยสารรถไฟฟ้า/) }, 700); let au = await sl(A);
  T('ข8 เงินสด 100 บาท ซื้อเหรียญโดยสารได้ 1 เหรียญ จ่าย 17 บาท เหลือ 83 บาท ยอดค่าโดยสารรวมบันทึก ได้ยินเสียงจ่ายเงิน', !r.err && await g(A, 'cash') === 83 && await bag('rtok') === 1 && await g(A, 'rsp') === 17 && y.some(t => /^เจ้าหยอดเงิน 17 บาทที่ตู้/.test(t) && /ไปสถานีแสงตะวัน/.test(t)) && au.some(n => /^(i|g):mw(bill|coin)/.test(String(n))), { y, au });
  m = await menuAt(A); y = await hearA(async () => { r = await pick(A, /^ซื้อเหรียญโดยสารรถไฟฟ้า/) }, 500);
  T('ข9 กดซื้อซ้ำทันที ไม่ถูกหักเงินซ้ำ (กำลังทอนเงินให้รอ หรือมีเหรียญอยู่แล้ว)', await g(A, 'cash') === 83 && await bag('rtok') === 1 && y.some(t => /รอสักครู่|มีเหรียญโดยสารรถไฟฟ้าอยู่แล้ว/.test(t)), y);
  await unlock(); await sleep(200); m = await menuAt(A); y = await hearA(async () => { r = await pick(A, /^ซื้อเหรียญโดยสารรถไฟฟ้า/) }, 500);
  T('ข10 มีเหรียญอยู่แล้ว ตู้ไม่ขายเหรียญที่สอง', await g(A, 'cash') === 83 && await bag('rtok') === 1 && y.some(t => /^เจ้ามีเหรียญโดยสารรถไฟฟ้าอยู่แล้ว 1 เหรียญ/.test(t)), y);
  await playMode(A); await unlock(); await tpa(MR, 97, 16); await sl(A); y = await enter(900); p = await at(MR); au = await sl(A);
  T('ข11 มีเหรียญ กด Enter ที่ประตูกั้นขาเข้า แตะเหรียญแล้วผ่านเข้าไปด้านใน เหรียญยังอยู่ ได้ยินเสียงเครื่องอ่านและเสียงแขนหมุน เกมบอกชานชาลาและเวลาขบวนถัดไป', p.l === 93 && p.t === 16 && await bag('rtok') === 1 && await A.ev(`${DS}.paidAt(S.x,S.y)`) === true && au.some(n => n === 'g:mwrtap') && au.some(n => n === 'g:mwrgate') && y.some(t => /^เจ้าแตะเหรียญโดยสารรถไฟฟ้าที่เครื่องอ่าน/.test(t) && /ชานชาลา 1/.test(t) && /(ในอีก|ประตูเปิดอยู่)/.test(t)), { p, y, au });
  await unlock(); w = await walkM(A, /^ประตูขึ้นรถไฟฟ้า ชานชาลา 1 สถานีรื่นรมย์ .* ประตูที่ 2 /, 90000); p = await at(MR);
  T('ข12 เดินอัตโนมัติจากหลังประตูกั้นขึ้นบันไดไปถึงประตูขึ้นรถไฟฟ้าประตูที่ 2 ของชานชาลา 1', !w.err && Math.abs(p.l - 60) <= 1 && Math.abs(p.t - 6) <= 1, { w: w.err, p });
  // ---------- ค ขึ้นรถ นั่งรถ ลงรถ ----------
  await tpa(MR, 60, 6); let u = await setU(30); y = await enter(500); let t0 = await trs();
  T('ค1 ไม่มีขบวนจอด กด Enter ที่ประตูขึ้นรถ ขึ้นไม่ได้ เกมบอกเวลารอขบวนถัดไป', t0.on === 0 && y.some(t => /^ยังไม่มีขบวนจอด ประตูกั้นชานชาลาปิดอยู่/.test(t) && /ในอีก \d+ (วินาที|นาที)/.test(t)), { u, y });
  y = await hearA(async () => { await face(A, 0, -1); await key(A, 'ArrowUp', 300) }, 400); p = await at(MR);
  T('ค2 เดินชนประตูกั้นชานชาลา เดินลงรางไม่ได้ เกมบอกว่าชนอะไร', p.t === 6 && y.some(t => /^ชนประตูกั้นชานชาลา 1 สถานีรื่นรมย์/.test(t)), { p, y });
  await unlock(); u = await setU(18.2); y = await enter(500); t0 = await trs();
  T('ค3 ขบวนจอดแต่ประตูปิดแล้ว ขึ้นไม่ได้ รถไม่รอคน เกมบอกให้รอขบวนถัดไป', t0.on === 0 && y.some(t => /^ประตูปิดแล้ว ขบวนนี้กำลังจะออก รอขบวนถัดไป/.test(t)), { u, y });
  await unlock(); u = await setU(3); y = await enter(600); t0 = await trs(); p = await at(MR);
  T('ค4 ขบวนจอดประตูเปิด กด Enter ขึ้นรถได้ ตัวอยู่ในตู้บนราง เกมบอกปลายทางและเวลาที่ประตูจะปิด', t0.on === 1 && t0.fr === 'A' && t0.to === 'B' && p.t === 3 && p.l === 60 && y.some(t => /^เจ้าก้าวเข้าตู้รถไฟฟ้า ขบวนไปสถานีแสงตะวัน/.test(t)), { u, t0, p, y });
  y = await hearA(async () => { await key(A, 'ArrowUp', 250); await key(A, 'ArrowUp', 250) }, 400); p = await at(MR);
  T('ค5 อยู่ในตู้ กดปุ่มเดิน ตัวไม่ขยับ เกมบอกสถานะและบอกว่ากด Esc ถ้าจะลง', p.t === 3 && p.l === 60 && y.some(t => /^เจ้ายืนอยู่ในตู้รถไฟฟ้า รถจะออกไปสถานีแสงตะวัน/.test(t) && /กด Esc ถ้าจะลง/.test(t)), { p, y });
  y = await hearA(() => key(A, 'Escape', 300), 500); t0 = await trs(); p = await at(MR);
  T('ค6 กด Esc ก่อนประตูปิด ลงจากรถกลับมายืนบนชานชาลา', t0.on === 0 && p.t === 6 && p.l === 60 && y.some(t => /^เจ้าก้าวออกจากรถกลับมายืนบนชานชาลา 1 สถานีรื่นรมย์/.test(t)), { t0, p, y });
  await unlock(); u = await setU(4); y = await enter(600); t0 = await trs();
  T('ค7 ขึ้นรถอีกครั้งในขบวนถัดไป', t0.on === 1, { u, t0, y });
  await hearA(async () => { u = await setU(17.5); await sleep(900) }, 100); y = await hearA(() => key(A, 'Escape', 300), 500); t0 = await trs();
  T('ค8 ประตูปิดแล้ว กด Esc ลงไม่ได้ เกมบอกว่าลงได้เมื่อถึงสถานี', t0.on === 1 && y.some(t => /ประตูปิดแล้ว ลงได้เมื่อถึงสถานี/.test(t)), { u, y }); 
  T('ค9 เกมประกาศว่าประตูปิดและรถกำลังจะออก', ALL.some(t => /^ประตูรถไฟฟ้าปิดแล้ว รถกำลังจะออกไปสถานีแสงตะวัน/.test(t)), ALL.slice(-6));
  u = await setU(47.5); await sleep(700); p = await at(MR); y = await hearA(() => key(A, 'r', 300), 400); t0 = await trs();
  T('ค10 กลางทาง ตัวเลื่อนตามขบวนไปตามราง (ราวครึ่งทาง) กด R บอกว่ากำลังวิ่งไปสถานีใดและเหลือกี่วินาที เสียงในตู้ดังอยู่', p.t === 3 && p.l > 300 && p.l < 430 && p.z === 'mwr1' && y.some(t => /เจ้ายืนอยู่ในตู้รถไฟฟ้า กำลังวิ่งไปสถานีแสงตะวัน ถึงในอีก \d+ วินาที/.test(t)) && t0.sr === 'in' && t0.sg > 0.05 && t0.sf === 'r_mwrhd_1', { u, p, y, t0 });
  hl = await health('ระหว่างนั่งรถ'); T('ค11 ระหว่างนั่งรถ ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง (ยืนบนรางไม่ถูกนับว่ายืนผิดที่)', hl.ok, hl);
  await hearA(async () => { u = await setU(62); await sleep(800); u = await setU(77.5); await sleep(1200) }, 100); t0 = await trs(); p = await at(MR);
  T('ค12 ถึงสถานีแสงตะวัน เกมพาลงจากรถมายืนบนชานชาลา 1 นับเที่ยวเป็น 1 เกมประกาศสถานีต่อไปก่อนถึง และบอกทางไปประตูกั้นขาออก', t0.on === 0 && p.t === 6 && p.l === 661 && await g(A, 'rn') === 1 && ALL.some(t => /^สถานีต่อไป สถานีแสงตะวัน สถานีปลายทาง/.test(t)) && ALL.some(t => /^ถึงสถานีแสงตะวัน สถานีปลายทาง ประตูเปิด เจ้าก้าวออกจากรถมายืนบนชานชาลา 1/.test(t)), { u, t0, p, tail: ALL.slice(-4) });
  w = await walkM(A, /^ประตูกั้นขาออก สถานีแสงตะวัน/, 90000); p = await at(MR);
  T('ค13 เดินอัตโนมัติจากชานชาลาลงบันไดไปถึงประตูกั้นขาออกของสถานีแสงตะวัน', !w.err && Math.abs(p.l - 628) <= 1 && Math.abs(p.t - 16) <= 1, { w: w.err, p });
  await tpa(MR, 628, 16); await sl(A); y = await enter(900); p = await at(MR); au = await sl(A);
  T('ค14 กด Enter ที่ประตูกั้นขาออก หยอดเหรียญคืนแล้วออกมาที่โถงด้านนอก เหรียญหมดจากกระเป๋า ได้ยินเสียงหยอดเหรียญและเสียงแขนหมุน', p.l === 624 && p.t === 16 && await bag('rtok') === 0 && await A.ev(`${DS}.paidAt(S.x,S.y)`) === false && au.some(n => n === 'g:mwrslot') && au.some(n => n === 'g:mwrgate') && y.some(t => /^เจ้าหยอดเหรียญโดยสารรถไฟฟ้าคืนลงช่องของประตูกั้น/.test(t) && /สถานีแสงตะวัน/.test(t)), { p, y, au });
  // ---------- ง ย่านแสงตะวัน ----------
  await unlock(); await tpa(MR, 615, 13); y = await enter(900); p = await at(M2);
  T('ง1 ลงบันไดทางออก 1 ถึงลานหน้าสถานีฝั่งเหนือของย่านแสงตะวัน', p.z === 'mw2' && p.l === 300 && p.t === 281 && p.inMw === true && p.in1 === false && y.some(t => /^เจ้าเดินลงบันไดทางออก 1 ถึงทางเท้าฝั่งเหนือของถนนเลียบเมือง ย่านแสงตะวัน/.test(t)), { p, y });
  await unlock(); y = await hearA(() => key(A, 'r', 300), 400);
  T('ง2 กด R บอกที่อยู่ในย่านแสงตะวัน', y.some(t => /อยู่ที่ลานหน้าสถานีรถไฟฟ้าแสงตะวัน ฝั่งเหนือของถนนเลียบเมือง ย่านแสงตะวัน กรุงเทพมหานคร โลกปัจจุบัน/.test(t) && /ยืนบน ลานคอนกรีตหน้าสถานีรถไฟฟ้า/.test(t) && !/คอนโด|หมู่บ้าน/.test(t)), y);
  w = await walkM(A, /^ปากซอยแสงตะวัน 1$/, 120000); p = await at(M2);
  T('ง3 กด M เห็นที่หมายของย่านแสงตะวัน เลือกปากซอยแสงตะวัน 1 แล้วเดินอัตโนมัติไปถึง', !w.err && p.l === 293 && p.t === 204, { w: w.err, p });
  await tpa(M2, 197, 200); y = await hearA(async () => { await face(A, 0, -1); await key(A, 'ArrowUp', 300); r = await A.ev(`window.__MW.bumpK(S.x,S.y-1)`) }, 400); p = await at(M2);
  let y2 = await hearA(() => key(A, 'r', 300), 400);
  T('ง4 ในซอยแสงตะวัน 1 เดินชนรั้วบ้าน เกมบอกว่าชนอะไร รหัสเสียงชนเป็นรั้วบ้าน กด R บอกบ้านเลขที่', p.t === 200 && y.some(t => /^ชนรั้วบ้าน บ้านหลังนี้ยังไม่มีผู้อยู่อาศัย/.test(t)) && r === 'mw1_fence_house' && y2.some(t => /อยู่ที่ทางเท้าซอยแสงตะวัน 1 ฝั่งเหนือ หน้าบ้านเลขที่ 10 /.test(t) && /ยืนบน ทางเท้าคอนกรีต/.test(t) && !/หมู่บ้าน/.test(t)), { p, y, r, y2 });
  await tpa(M2, 240, 288); y = await hearA(() => key(A, 'r', 300), 400); r = await A.ev(`({s:window.__MW.surf(S.x,S.y),s2:window.__MW.surf(S.x,S.y+4),s3:window.__MW.surf(${M2[0] + 300},${M2[1] + 380})})`);
  T('ง5 ทางเท้าหน้าตึกแถวบอกห้องที่ พื้นใต้เท้าเป็นทางเท้า ถนน และทางเดินในสวน ตามช่อง (เสียงเดินตามพื้น)', y.some(t => /อยู่ที่ทางเท้าฝั่งเหนือของถนนเลียบเมือง หน้าตึกแถวฝั่งตะวันตก ห้องที่ 8 /.test(t)) && r.s === 'm5side_main' && r.s2 === 'm5road_main' && r.s3 === 'm5path', { y, r });
  await sleep(2500); r = await A.ev(`(()=>{const M=window.__MW,P=M.sys.phone,C=M.sys.career,TF=M.sys.traffic;let n=-1;try{n=TF.LS().V.length}catch(e){try{n=TF.LS.V.length}catch(x){}}return {cant:P.cant(),cars:n,cats:M.mapCats?M.mapCats().length:-1}})()`);
  y = await hearA(() => A.ev(`(window.__MW.sys.phone.online(),1)`), 400); y2 = await hearA(() => A.ev(`(()=>{const C=window.__MW.sys.career,j=C.JOBS.find(q=>q.eng==='post');C.shift(j.id);return 1})()`), 400);
  T('ง6 ในย่านแสงตะวัน ระบบของย่านรื่นรมย์ตอบเป็นคำพูดว่าใช้ไม่ได้ที่นี่ (เรียกวิน แอปไรเดอร์ อาชีพ) ไม่มีรถค้างในตัวจำลองจราจร ไม่มีหมวดรถยนต์', /^ย่านนี้ยังไม่มีวินมอเตอร์ไซค์ให้บริการ/.test(r.cant) && r.cars === 0 && r.cats === 0 && y.some(t => /^แอปไรเดอร์ยังไม่มีงานส่งของในย่านนี้/.test(t)) && y2.some(t => /^อาชีพนี้ทำได้เฉพาะในย่านรื่นรมย์/.test(t)), { c: /^ย่านนี้ยังไม่มีวิน/.test(r.cant), cars: r.cars, cats: r.cats, y, y2 });
  await tpa(M2, 286, 280); m = await menuAt(A);
  T('ง7 ป้ายแผนที่ย่านแสงตะวันกด Enter ฟังได้ 7 ข้อ', m.mode === 'menu' && /^ป้ายแผนที่ย่านแสงตะวัน/.test(m.t || '') && (m.items || []).length === 7, m); await playMode(A);
  hl = await health('ในย่านแสงตะวัน'); T('ง8 อยู่ในย่านแสงตะวัน ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง', hl.ok, hl);
  // ---------- จ ทางเดินลอยฟ้า และทางออกเมื่อไม่มีเงิน ----------
  await setv(A, 'cash', 0); await tpa(M2, 300, 312); y = await enter(900); p = await at(MR);
  T('จ1 ขึ้นบันไดทางออก 2 ของสถานีแสงตะวัน', p.z === 'mwr1' && p.l === 615 && p.t === 18 && y.some(t => /สถานีแสงตะวัน/.test(t)), { p, y });
  await unlock(); await tpa(MR, 360, 15); y = await hearA(() => key(A, 'r', 300), 400);
  T('จ2 บนทางเดินลอยฟ้า กด R บอกระยะถึงสองสถานี (รวมกัน 501 ก้าว)', y.some(t => /อยู่ที่ทางเดินลอยฟ้าใต้รางรถไฟฟ้าสายสีคราม/.test(t) && /สถานีรื่นรมย์อยู่ทางตะวันตก 250 ก้าว สถานีแสงตะวันอยู่ทางตะวันออก 251 ก้าว/.test(t) && /ยืนบน พื้นคอนกรีตทางเดินลอยฟ้า/.test(t)), y);
  await tpa(MR, 360, 14); y = await hearA(async () => { await face(A, 0, -1); await key(A, 'ArrowUp', 300); r = await A.ev(`window.__MW.bumpK(S.x,S.y-1)`) }, 400);
  T('จ3 เดินชนราวกันตกของทางเดินลอยฟ้า เกมบอก รหัสเสียงชนเป็นราวเหล็ก', y.some(t => /^ชนราวกันตกของทางเดินลอยฟ้า/.test(t)) && r === 'mw1_balcony_rail', { y, r });
  r = await A.ev(`(()=>{const W=${W0},D=${DS};W.BK.t='balcony_rail';W.BK.x=1;W.BK.y=2;W.BK.at=Date.now();const b=JSON.stringify(W.BK),h=D.D.hit;for(let i=0;i<3;i++){D.apiOk();window.__MW.run('chk');D.selfT()}return {same:JSON.stringify(W.BK)===b,hit:D.D.hit===h}})()`);
  T('จ3ก ตัวตรวจเบื้องหลังและข้อทดสอบตัวเองของตัวสร้างเมืองไม่เขียนทับสิ่งที่ชนล่าสุด (เสียงชนของผู้เล่นไม่ถูกรบกวน บั๊ก B238-03)', r.same && r.hit, r);
  await tpa(MR, 125, 15); w = await walkM(A, /^บันไดลงทางออก 1 สถานีรื่นรมย์/, 90000); p = await at(MR);
  T('จ4 เดินอัตโนมัติจากทางเดินลอยฟ้าเข้าโถงของสถานีรื่นรมย์ไปถึงบันไดลงทางออก 1 โดยไม่ต้องมีเหรียญ', !w.err && Math.abs(p.l - 106) <= 1 && Math.abs(p.t - 13) <= 1, { w: w.err, p });
  await tpa(MR, 106, 13); y = await enter(900); p = await at(M1);
  T('จ5 ลงบันไดทางออก 1 กลับถึงทางเท้าฝั่งเหนือของย่านรื่นรมย์ ไม่เสียเงิน (เงิน 0 บาทก็กลับได้)', p.z === 'mw1' && p.l === 270 && p.t === 288 && p.in1 === true && await g(A, 'cash') === 0 && y.some(t => /ย่านรื่นรมย์/.test(t)), { p, y });
  await sleep(6000); r = await A.ev(`(()=>{const M=window.__MW,TF=M.sys.traffic;let n=-1;try{n=TF.LS().V.length}catch(e){try{n=TF.LS.V.length}catch(x){}}return {cars:n,cant:M.sys.phone.cant()}})()`);
  T('จ6 กลับถึงย่านรื่นรมย์แล้ว จราจรกลับมาทำงาน เรียกวินได้ตามปกติ', r.cars > 0 && !/ย่านนี้ยังไม่มี/.test(r.cant), r);
  // ---------- ฉ กรณีผิดปกติ ----------
  await setv(A, 'cash', 100); await tpa(MR, 93, 16); y = await enter(900); p = await at(MR);
  T('ฉ1 อยู่ด้านในประตูกั้นโดยไม่มีเหรียญ มีเงิน พนักงานเก็บค่าโดยสาร 17 บาทแล้วเปิดให้ออก ไม่มีทางตัน', p.l === 97 && await g(A, 'cash') === 83 && y.some(t => /^เจ้าไม่มีเหรียญโดยสารรถไฟฟ้า พนักงานสถานีมาตรวจ เก็บค่าโดยสาร 17 บาท แล้วเปิดประตูกั้นให้/.test(t)), { p, y });
  await unlock(); await setv(A, 'cash', 5); await tpa(MR, 93, 16); y = await enter(900); p = await at(MR);
  T('ฉ2 อยู่ด้านในโดยไม่มีเหรียญและเงินไม่พอ พนักงานเปิดให้ออก เงินไม่ติดลบ', p.l === 97 && await g(A, 'cash') === 5 && y.some(t => /เห็นว่าเจ้าไม่มีเงินพอ จึงเปิดประตูกั้นให้/.test(t)), { p, y });
  await unlock(); await hearA(async () => { await tpa(MR, 400, 3); await sleep(1200) }, 100); p = await at(MR); t0 = await trs();
  T('ฉ3 ยืนบนรางที่ 1 โดยไม่ได้นั่งรถ (กลับเข้าเกมหลังออกกลางทาง) เกมพาไปยืนบนชานชาลา 1 ของสถานีแสงตะวันภายใน 1 วินาที', p.t === 6 && p.l === 661 && t0.rec >= 1 && ALL.some(t => /^รถไฟฟ้าถึงสถานีแสงตะวันแล้ว เจ้าก้าวออกจากรถมายืนบนชานชาลา 1/.test(t)), { p, t0 });
  await tpa(MR, 300, 29); await sleep(1200); p = await at(MR);
  T('ฉ4 ยืนบนรางที่ 2 เกมพาไปยืนบนชานชาลา 2 ของสถานีรื่นรมย์', p.t === 26 && p.l === 60, p);
  await tpa(MR, 300, 9); await sleep(8000); p = await at(MR);
  T('ฉ5 ยืนในผนัง (พิกัดผิด) ตัวซ่อมพากลับมายืนบนพื้นที่เดินได้', await A.ev(`${DS}.walkAt(S.x,S.y)`) === true && p.z === 'mwr1', p);
  // ---------- ช เสียงขบวน หัว กลาง ท้าย และเสียงประตู ----------
  await tpa(MR, 360, 15); await sleep(400);
  u = await setU(38); await sleep(900); let a1 = await trs(); let q1 = await A.ev(`${TR}.stAt(0,${TR}.srv()).c`);
  u = await setU(46.2); await sleep(900); let a2 = await trs(); let q2 = await A.ev(`${TR}.stAt(0,${TR}.srv()).c`);
  u = await setU(56); await sleep(900); let a3 = await trs(); let q3 = await A.ev(`${TR}.stAt(0,${TR}.srv()).c`);
  T('ช1 ยืนบนทางเดินลอยฟ้า ขบวนวิ่งเข้ามาได้ยินเสียงหัวขบวน ตัวขบวนคร่อมอยู่ได้ยินเสียงกลางขบวนดังที่สุด ผ่านไปแล้วได้ยินเสียงท้ายขบวน', a1.sr === 'head' && a1.sf === 'r_mwrhd_1' && a1.sg > 0 && a2.sr === 'mid' && a2.sf === 'r_mwrtrn_1' && a2.sg > a1.sg && a2.sg > a3.sg && a3.sr === 'tail' && a3.sf === 'r_mwrtl_1' && a3.sg > 0 && q1 < 316 && Math.abs(q2 - 360) < 44 && q3 > 404, { a1, a2, a3, q1, q2, q3 });
  u = await setU(5); await sleep(900); let a4 = await trs();
  T('ช2 ขบวนจอดอยู่ทั้งสองขบวน ไม่มีเสียงวิ่ง', a4.sg === 0, { u, a4 });
  await tpa(M1, 300, 288); await sleep(400); u = await setU(34.5); await sleep(900); let a5 = await trs(); let q5 = await A.ev(`${TR}.stAt(0,${TR}.srv()).c+${TR}.SX-12000`);
  T('ช3 ยืนบนทางเท้าของถนนเลียบเมืองในย่านรื่นรมย์ ขบวนวิ่งผ่านเหนือถนน ได้ยินเสียงขบวนจากข้างบน', a5.sg > 0.02 && ['head', 'mid', 'tail'].includes(a5.sr), { u, a5, q5 });
  await tpa(MR, 60, 7); await sleep(400); u = await setU(0.5); await sleep(600); let d0 = (await trs()).dn; await sl(A); u = await setU(2.2); await sleep(900); let d1 = (await trs()).dn; au = await sl(A); u = await setU(17.2); await sleep(900); let d2 = (await trs()).dn; let au2 = await sl(A);
  T('ช4 ยืนบนชานชาลา ขบวนจอดแล้วได้ยินเสียงประตูรถเปิด และเสียงประตูรถปิดก่อนออก', d1 > d0 && d2 > d1 && au.some(n => n === 'a:mwrdop') && au2.some(n => n === 'a:mwrdcl'), { d0, d1, d2, au, au2 });
  // ---------- ซ ข่าว คู่มือ เซฟ และข้อความ ----------
  r = await A.ev(`(()=>{const T=${TR},n=NEWS.find(x=>x&&x.gd==='r238'),o=NEWS.find(x=>x&&x.gd==='r234');return {news:!!n&&!!o&&n.id>o.id,ok:T.newsOk238(),g:!!window.__GOPEN&&typeof window.__GOPEN.r238==='function',gdx:Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===T.TT238),sch:!!window.__MW.sys.state.ST.SCH.rn&&!!window.__MW.sys.state.ST.SCH.rsp,mwi:JSON.stringify(window.__MW.sys.state.ST.MWI.rtok),bad:T.ALLT().filter(t=>window.__MW.txtBad(t)).length}})()`);
  T('ซ1 ข่าว F5 ของรอบ 238 อยู่หลังข่าวรอบ 234 มีคู่มือ U ของรอบ ช่องเซฟใหม่ 2 ช่องอยู่ในทะเบียนสถานะ เหรียญโดยสารอยู่ในรายการของในกระเป๋า ข้อความทุกข้อไม่มีคำต้องห้าม', r.news && r.ok && r.g && r.gdx && r.sch && r.mwi === '{"n":"เหรียญโดยสารรถไฟฟ้า","u":"เหรียญ","mx":1}' && r.bad === 0, r);
  const bs = badSay(ALL); T('ซ2 ทุกข้อความที่เกมพูดตลอดชุดทดสอบไม่มีค่าเสีย (undefined NaN) และไม่มีคำต้องห้าม', bs.length === 0 && ALL.length > 25, { n: ALL.length, bs: bs.slice(0, 5) });
  hl = await health('จบ'); r = await trs(); T('ซ3 จบชุดทดสอบ ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง ระบบรถไฟฟ้าและตัวสร้างเมืองไม่มีข้อผิดพลาดสะสม', hl.ok && r.err === 0 && await A.ev(`${DS}.D.err`) === 0, { hl, r });
  await H.close(); process.exit(done('รอบ 238 ย่านแสงตะวันและรถไฟฟ้า 56 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
