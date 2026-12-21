// รอบ 240: รถไฟฟ้าสายสีคราม 3 เรื่องที่ผู้บงการแจ้ง 18 ธ.ค. 2569 18:46 (ปุ่ม Tab เจอของสถานีอื่นและชั้นอื่น / เสียงวิ่งผ่านไม่ยาว / อยู่ในห้องและในตู้ไม่เงียบ)
// ใช้: IPO_DIR=โฟลเดอร์คลัง node r240/t_rail240.js โฟลเดอร์คลัง/index.html   ผู้เล่น 1 คน ราว 5 นาที   เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) อยู่ในด่านตรวจก่อนลงเว็บ tools/gate.js
// ทดสอบแบบผู้เล่นจริง: กด Tab M Enter และ Shift N จริง ฟังข้อความที่ตัวอ่านหน้าจออ่าน ดูเสียงที่เกมสั่งเล่นจริง (ความดังของลูปขบวนและลูปบรรยากาศ) เลื่อนเวลาเซิร์ฟเวอร์เพื่อให้ขบวนอยู่ในช่วงที่ต้องการ ไม่แตะตัวแปรของระบบรถไฟฟ้า
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp, setv, tx, spy, rules, chk, badSay, sleep, L } = require('../r218/lib218');
const M1 = [12000, 40000], MR = [14000, 40280];
const TR = 'window.__MW.sys.train', DS = 'window.__MW.sys.dist';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r240/t_rail240.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้โดยสารรอบสองสี่ศูนย์', 'r240a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const tpa = (o, l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${o[0] + l},S.y=${o[1] + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const at = o => A.ev(`({l:S.x-${o[0]},t:S.y-${o[1]},z:(zoneAt(S.x,S.y)||{}).id,walk:!!walk,mode})`);
  const trs = () => A.ev(`(()=>{const t=${TR}.TR,B=window.__AUDIO.BED.L,z=B.zone,m=B.mwrt;return {on:t.on,sg:+t.sg.toFixed(3),sr:t.sr,sf:t.sf,err:t.err,amb:window.__MW.ambF(),zn:z?z.name:'',zg:z?+z.g.gain.value.toFixed(4):-1,zlp:z?Math.round(z.f.frequency.value):0,mn:m?m.name:'',mg:m?+m.g.gain.value.toFixed(4):-1,mlp:m?Math.round(m.f.frequency.value):0}})()`);
  const CY = await A.ev(`${TR}.CYC`);
  const setU = async u => { const cur = await A.ev(`(((${TR}.srv()/1000)%${CY})+${CY})%${CY}`); const d = ((u - cur) % CY + CY) % CY; await L.clockOff(A, Math.round(d * 1000)); await sleep(350) };
  const unlock = () => wait(A, `${TR}.TR.lock<=Date.now()`, 8000);
  const health = async w => { const r = await rules(A), c = await chk(A); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0, r, c: c.slice(0, 4), w } };
  // กด Tab วนจนครบหนึ่งรอบ คืนชื่อทุกรายการที่ได้ยิน (ตัดคำบอกทิศออก) หรือข้อความเมื่อไม่มีอะไรให้เลือก
  const tabAll = async () => { await playMode(A); const out = []; let none = '';
    for (let i = 0; i < 24; i++) { const y = await hearA(() => key(A, 'Tab', 140), 240); const t = y.filter(x => /^ที่ \d+ จาก \d+ /.test(x))[0]; if (!t) { none = y.join(' / '); break } const m = /^ที่ (\d+) จาก (\d+) (.*?) (?:อยู่ตรงนี้|ข้างหน้า|ด้านหลัง|ทางซ้าย|ทางขวา)/.exec(t); const n = m ? m[3] : t; if (out.includes(n)) break; out.push(n); if (m && out.length >= +m[2]) break }
    return { out, none } };
  const mapAll = async () => { await playMode(A); await key(A, 'm', 450); let m = await A.st(); if (m.items && m.items.some(t => /^สถานที่ทั้งหมด /.test(t || ''))) { await pick(A, /^สถานที่ทั้งหมด /); m = await A.st() }/* รอบ 250 เมนู M แบ่งหมวด */ await playMode(A); return (m.items || []).filter(t => t && !/^(ยกเลิก|ปิด|กลับ)/.test(t)) };
  const cnt = (a, re) => a.filter(t => re.test(t)).length;
  await spy(A);
  // ---------- ก ตัวกันและตารางเวลา ----------
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 500); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=800;d.thi=800;d.ene=900');
  let r = await A.ev(`(()=>{const t=${TR},D=${DS};return {CYC:t.CYC,HEAD:t.HEAD,RUN:t.RUN,TURN:t.TURN,TURNX:t.TURNX,SR9:t.SR9,NEAR:t.NEAR,ts:t.selfT(),ds:D.selfT(),see:D.seeOk(),fwd:D.fwdOk(),vmax:t.DIST*1.5/t.RUN,vturn:t.TURNX*Math.PI/t.TURN,rule:window.__MW.run('all').filter(q=>q.id==='d_see').length,has:typeof D.mapOk==='function'&&typeof t.cabF==='function'&&t.cabF()===1&&window.__MW.ambF()===1}})()`);
  T('ก1 ตารางเวลาใหม่ วิ่ง 75 วินาที กลับขบวน 30 วินาที ขบวนออกทุก 140 วินาที เร็วสุดไม่เกิน 45 กิโลเมตรต่อชั่วโมง กลับขบวนช้ากว่า 38 กิโลเมตรต่อชั่วโมง ได้ยินไกล 260 ก้าว ข้อทดสอบตัวเองของรถไฟฟ้าและตัวสร้างเมืองผ่านหมด', r.CYC === 280 && r.HEAD === 140 && r.RUN === 75 && r.TURN === 30 && r.TURNX === 95 && r.SR9 === 260 && r.NEAR === 40 && r.ts.length === 0 && r.ds.length === 0 && r.vmax * 3.6 < 45 && r.vturn * 3.6 < 38, r);
  T('ก2 ตัวกันของส่วนของชั้นสถานีผ่าน ระบบแผนที่ส่งต่อมาที่ตัวสร้างเมือง ไม่ได้นั่งรถตัวคูณเสียงข้างนอกเป็น 1', r.see === true && r.fwd === true && r.has === true && r.rule === 0, r);
  let hl = await health('เริ่ม'); for (let i = 0; i < 5 && !hl.ok && hl.r.bad.length && hl.r.bad.every(b => /^l_news\d+$/.test(b)) && !hl.c.length; i++) { await sleep(1000); hl = await health('เริ่ม') }/* รอบ 263 (B263-07): ข่าว F5 ของรอบถูกวางโดยรอบเวลาทุก 2 วินาทีหลังเข้าโลกปัจจุบัน ตรวจทันทีตอนเริ่มจึงฟ้องเท็จบางครั้ง รอได้สูงสุด 5 วินาทีเฉพาะกฎข่าว ข้ออื่นยังตัดสินทันที */ T('ก3 ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง ตอนอยู่ในย่านรื่นรมย์', hl.ok, hl);
  // ---------- ข ปุ่ม Tab เจอเฉพาะของในชั้นและส่วนที่ยืนอยู่ ----------
  await tpa(MR, 106, 18); await sleep(300); let a = (await tabAll()).out;
  T('ข1 โถงด้านนอกประตูกั้น สถานีรื่นรมย์: Tab เจอ 5 อย่าง บันไดลง 2 ทางออก ตู้จำหน่ายเหรียญ ประตูกั้นขาเข้า และปลายทางเดินลอยฟ้า ไม่เจอประตูขึ้นรถ ชานชาลา ประตูกั้นขาออก และไม่มีชื่อสถานีแสงตะวัน', a.length === 5 && cnt(a, /^บันไดลงทางออก [12] สถานีรื่นรมย์/) === 2 && cnt(a, /^ตู้จำหน่ายเหรียญโดยสาร สถานีรื่นรมย์/) === 1 && cnt(a, /^ประตูกั้นขาเข้า สถานีรื่นรมย์/) === 1 && cnt(a, /^ปลายทางเดินลอยฟ้า ฝั่งสถานีรื่นรมย์/) === 1 && cnt(a, /แสงตะวัน|ประตูขึ้นรถ|ชานชาลา|ขาออก/) === 0, a);
  await tpa(MR, 90, 16); await sleep(300); a = (await tabAll()).out;
  T('ข2 ด้านในประตูกั้น สถานีรื่นรมย์: Tab เจอประตูกั้นขาออก และบันไดขึ้นชานชาลา 1 กับ 2 ไม่เจอบันไดลงถนน ตู้จำหน่ายเหรียญ ทางเดินลอยฟ้า และประตูขึ้นรถที่อยู่ชั้นบน', a.length === 3 && cnt(a, /^ประตูกั้นขาออก สถานีรื่นรมย์/) === 1 && cnt(a, /^บันไดขึ้นชานชาลา 1 สถานีรื่นรมย์ ชานชาลาขึ้นรถ/) === 1 && cnt(a, /^บันไดขึ้นชานชาลา 2 สถานีรื่นรมย์ ชานชาลาที่ขบวนมาสุดทาง/) === 1 && cnt(a, /แสงตะวัน|บันไดลงทางออก|ตู้จำหน่าย|ลอยฟ้า|ประตูขึ้นรถ/) === 0, a);
  await tpa(MR, 31, 11); await sleep(300); a = (await tabAll()).out;
  T('ข3 บนบันไดไปชานชาลา 1: Tab เจอทั้งของชั้นล่างด้านในประตูกั้นและของชานชาลา 1 ไม่เจอของชานชาลา 2 และของด้านนอกประตูกั้น', cnt(a, /^ประตูขึ้นรถไฟฟ้า ชานชาลา 1 สถานีรื่นรมย์/) >= 1 && cnt(a, /^บันไดลงชั้นจำหน่ายเหรียญโดยสาร สถานีรื่นรมย์ จากชานชาลา 1/) >= 1 && cnt(a, /^บันไดขึ้นชานชาลา [12] สถานีรื่นรมย์/) >= 1 && cnt(a, /จากชานชาลา 2|บันไดลงทางออก|ตู้จำหน่าย|ลอยฟ้า|ขาเข้า/) === 0, a);
  await tpa(MR, 60, 6); await sleep(300); a = (await tabAll()).out;
  T('ข4 ชานชาลา 1 สถานีรื่นรมย์: Tab เจอประตูขึ้นรถ 3 ประตู และบันไดลง 2 บันได ไม่เจอชานชาลา 2 ที่อยู่ข้ามราง ไม่เจอประตูกั้นและของชั้นล่าง', a.length === 5 && cnt(a, /^ประตูขึ้นรถไฟฟ้า ชานชาลา 1 สถานีรื่นรมย์ ขบวนไปสถานีแสงตะวัน ประตูที่ [123]/) === 3 && cnt(a, /^บันไดลงชั้นจำหน่ายเหรียญโดยสาร สถานีรื่นรมย์ จากชานชาลา 1 บันไดฝั่งตะวัน(ออก|ตก)/) === 2 && cnt(a, /ชานชาลา 2|^ประตูกั้น|บันไดลงทางออก|ตู้จำหน่าย/) === 0, a);
  await tpa(MR, 60, 26); await sleep(300); a = (await tabAll()).out;
  T('ข5 ชานชาลา 2 สถานีรื่นรมย์ (ชานชาลาที่ขบวนมาสุดทาง): Tab เจอป้ายชานชาลา 2 และบันไดลง 2 บันได ไม่เจอประตูขึ้นรถของชานชาลา 1', a.length === 3 && cnt(a, /^ชานชาลา 2 สถานีรื่นรมย์/) === 1 && cnt(a, /^บันไดลงชั้นจำหน่ายเหรียญโดยสาร สถานีรื่นรมย์ จากชานชาลา 2/) === 2 && cnt(a, /ประตูขึ้นรถ|ชานชาลา 1|^ประตูกั้น/) === 0, a);
  await tpa(MR, 130, 16); await sleep(300); a = (await tabAll()).out; await tpa(MR, 360, 16); await sleep(300); let b = await tabAll(); await tpa(MR, 600, 16); await sleep(300); let c = (await tabAll()).out;
  T('ข6 ทางเดินลอยฟ้า: ใกล้สถานีรื่นรมย์เจอเฉพาะของโถงด้านนอกของสถานีรื่นรมย์ กลางทางไม่มีอะไรให้เลือก ใกล้สถานีแสงตะวันเจอเฉพาะของสถานีแสงตะวัน', a.length === 5 && a.every(t => /รื่นรมย์/.test(t) && !/แสงตะวัน/.test(t)) && b.out.length === 0 && /ไม่มีอะไรให้เลือก/.test(b.none) && c.length === 5 && c.every(t => /แสงตะวัน/.test(t) && !/รื่นรมย์/.test(t)) && cnt(a.concat(c), /ประตูขึ้นรถ|ชานชาลา|ขาออก/) === 0, { a, b, c });
  await tpa(MR, 661, 8); await sleep(300); a = (await tabAll()).out; await tpa(MR, 661, 26); await sleep(300); c = (await tabAll()).out;
  T('ข7 สถานีแสงตะวัน: ชานชาลา 1 (ขบวนมาสุดทาง) เจอป้ายชานชาลาและบันไดลง ชานชาลา 2 เจอประตูขึ้นรถ 3 ประตูและบันไดลง ทุกอย่างเป็นของสถานีแสงตะวัน', a.length === 3 && cnt(a, /^ชานชาลา 1 สถานีแสงตะวัน/) === 1 && cnt(a, /^บันไดลงชั้นจำหน่ายเหรียญโดยสาร สถานีแสงตะวัน จากชานชาลา 1/) === 2 && c.length === 5 && cnt(c, /^ประตูขึ้นรถไฟฟ้า ชานชาลา 2 สถานีแสงตะวัน/) === 3 && cnt(c, /^บันไดลงชั้นจำหน่ายเหรียญโดยสาร สถานีแสงตะวัน จากชานชาลา 2/) === 2, { a, c });
  // ---------- ค เมนูแผนที่ M เจอเฉพาะของสถานีที่ยืนอยู่ ----------
  await tpa(MR, 106, 18); await sleep(300); a = await mapAll();
  T('ค1 เมนู M ที่สถานีรื่นรมย์: ตู้จำหน่ายเหรียญ 1 ตู้ บันไดลงถนน 2 ทางออก ประตูกั้น 2 ช่อง ประตูขึ้นรถ 3 ประตู เป็นของสถานีรื่นรมย์ทั้งหมด กับปลายทางเดินลอยฟ้า 2 ฝั่ง ไม่มีตู้ บันได ประตูกั้น และประตูขึ้นรถของสถานีแสงตะวัน', cnt(a, /^ตู้จำหน่ายเหรียญโดยสาร สถานีรื่นรมย์/) === 1 && cnt(a, /^ตู้จำหน่ายเหรียญโดยสาร/) === 1 && cnt(a, /^บันไดลงทางออก [12] สถานีรื่นรมย์/) === 2 && cnt(a, /^บันไดลงทางออก/) === 2 && cnt(a, /^ประตูกั้นขา(เข้า|ออก) สถานีรื่นรมย์/) === 2 && cnt(a, /^ประตูกั้น/) === 2 && cnt(a, /^ประตูขึ้นรถไฟฟ้า ชานชาลา 1 สถานีรื่นรมย์/) === 3 && cnt(a, /^ประตูขึ้นรถไฟฟ้า/) === 3 && cnt(a, /^ปลายทางเดินลอยฟ้า/) === 2 && cnt(a, /^บันได(ขึ้น|ลง)(ชานชาลา|ชั้น).*สถานีแสงตะวัน/) === 0, a);
  await tpa(MR, 360, 16); await sleep(300); b = await mapAll(); await tpa(MR, 661, 26); await sleep(300); c = await mapAll();
  T('ค2 เมนู M บนทางเดินลอยฟ้าฝั่งใกล้สถานีรื่นรมย์มีปลายทางเดิน 2 ฝั่งกับของในโถงด้านนอกของสถานีรื่นรมย์ (บันไดลง 2 ทางออก ตู้ ประตูกั้นขาเข้า) ไม่มีของสถานีแสงตะวันและของด้านในประตูกั้น ที่สถานีแสงตะวันมีของสถานีแสงตะวันและปลายทางเดิน 2 ฝั่ง ไม่มีของสถานีรื่นรมย์', b.length === 6 && cnt(b, /^ปลายทางเดินลอยฟ้า/) === 2 && cnt(b, /^บันไดลงทางออก [12] สถานีรื่นรมย์/) === 2 && cnt(b, /^ตู้จำหน่ายเหรียญโดยสาร สถานีรื่นรมย์/) === 1 && cnt(b, /^ประตูกั้นขาเข้า สถานีรื่นรมย์/) === 1 && cnt(c, /^ตู้จำหน่ายเหรียญโดยสาร สถานีแสงตะวัน/) === 1 && cnt(c, /^ตู้จำหน่ายเหรียญโดยสาร/) === 1 && cnt(c, /^บันไดลงทางออก [12] สถานีแสงตะวัน/) === 2 && cnt(c, /^บันไดลงทางออก/) === 2 && cnt(c, /^ประตูขึ้นรถไฟฟ้า ชานชาลา 2 สถานีแสงตะวัน/) === 3 && cnt(c, /^ประตูขึ้นรถไฟฟ้า/) === 3 && cnt(c, /^ปลายทางเดินลอยฟ้า/) === 2, { b, c });
  // ---------- ง เดินทางจริงด้วยปุ่ม Tab: ซื้อเหรียญ ผ่านประตูกั้น หาบันได ขึ้นรถ ในตู้เงียบ ถึงปลายทาง ----------
  await tpa(MR, 101, 14); await sleep(300); await menuAt(A); await hearA(async () => { await pick(A, /^ซื้อเหรียญโดยสารรถไฟฟ้า/) }, 700); await unlock();
  await tpa(MR, 97, 16); await sleep(300); let y = await hearA(() => key(A, 'Enter', 400), 900); let p = await at(MR); await unlock();
  T('ง1 ซื้อเหรียญแล้วกด Enter ที่ประตูกั้นขาเข้า ผ่านเข้าไปด้านใน เกมบอกให้กด Tab หาบันไดขึ้นชานชาลา', p.l === 93 && p.t === 16 && y.some(t => /เดินผ่านประตูกั้นเข้ามาด้านใน/.test(t) && /กด Tab หาบันไดขึ้นชานชาลา ขึ้นไปแล้วกด Tab หาประตูขึ้นรถไฟฟ้า/.test(t)), { p, y });
  await playMode(A); let got = ''; for (let i = 0; i < 6; i++) { y = await hearA(() => key(A, 'Tab', 150), 250); const t = y.filter(x => /^ที่ \d+ จาก/.test(x))[0] || ''; if (/บันไดขึ้นชานชาลา 1 สถานีรื่นรมย์ ชานชาลาขึ้นรถ/.test(t)) { got = t; break } }
  await key(A, 'Shift+N', 300); await wait(A, '!walk', 30000); await sleep(400); p = await at(MR);
  T('ง2 กด Tab เลือกบันไดขึ้นชานชาลา 1 แล้วกด Shift N เดินอัตโนมัติไปถึงตีนบันไดในชั้นด้านในประตูกั้น', !!got && p.l === 87 && p.t === 13 && p.z === 'mwr1', { got, p });
  await tpa(MR, 85, 7); await sleep(300); await setU(4); y = await hearA(() => key(A, 'Enter', 400), 700); let s1 = await trs(); await sleep(2500); let s2 = await trs();
  T('ง3 ขบวนจอดประตูเปิด กด Enter ขึ้นรถได้ ยืนในตู้ตอนประตูยังเปิด เสียงข้างนอกหายไป เหลือไม่เกิน 1 ใน 20 (รอบ 242 ผู้บงการสั่ง)', s1.on === 1 && y.some(t => /^คุณก้าวเข้าตู้รถไฟฟ้า/.test(t)) && s2.amb === .05 && (s2.zn === '' || (s2.zn === 'r_mwrsta_1' && s2.zg < .01)) && s2.zlp <= 1600, { y, s1, s2 });
  a = await tabAll(); b = await mapAll();
  T('ง4 อยู่ในตู้ กด Tab เกมบอกว่าอยู่ในรถเลือกเป้าหมายไม่ได้ เมนู M ไม่มีของบนสถานีให้เลือก', a.out.length === 0 && /คุณยืนอยู่ในตู้รถไฟฟ้า/.test(a.none) && /อยู่ในรถเลือกเป้าหมายไม่ได้/.test(a.none) && cnt(b, /สถานี|ทางเดินลอยฟ้า/) === 0, { a, b });
  await setU(20 + 37); await sleep(3200); let s3 = await trs();
  T('ง5 รถวิ่งกลางทาง ประตูปิด เสียงบรรยากาศข้างนอกเหลือไม่เกิน 1 ใน 20 และทึบ เสียงในตู้เบา (ไม่เกิน .2) และทึบ ไม่ใช่เสียงขบวนจากข้างนอก', s3.on === 1 && s3.amb === .05 && (s3.zg === -1 || (s3.zg >= 0 && s3.zg < .02)) && s3.sr === 'in' && s3.sg > .05 && s3.sg <= .2001 && s3.mg > .03 && s3.mg <= .21 && s3.mlp <= 1200, s3);
  y = await hearA(async () => { await setU(20 + 75 + 2); await sleep(1500) }, 200); p = await at(MR); await sleep(3200); let s4 = await trs();
  T('ง6 ถึงสถานีแสงตะวัน ลงมายืนบนชานชาลา 1 เกมบอกให้กด Tab หาบันไดลง เสียงบรรยากาศข้างนอกกลับมาดังเท่าเดิม', s4.on === 0 && p.t === 6 && p.l > 613 && p.l < 709 && y.some(t => /^ถึงสถานีแสงตะวัน/.test(t) && /กด Tab หาบันไดลง ลงไปแล้วกด Tab หาประตูกั้นขาออก/.test(t)) && s4.amb === 1 && s4.zg > .04 && s4.zlp > 5000, { p, y, s4 });
  a = (await tabAll()).out;
  T('ง7 บนชานชาลาปลายทาง กด Tab เจอบันไดลงชั้นจำหน่ายเหรียญโดยสารของสถานีแสงตะวัน', cnt(a, /^บันไดลงชั้นจำหน่ายเหรียญโดยสาร สถานีแสงตะวัน จากชานชาลา 1/) >= 1 && cnt(a, /รื่นรมย์/) <= 1, a);
  // ---------- จ เสียงขบวนวิ่งผ่านยาว ----------
  const pass = async (o, l, t) => { await tpa(o, l, t); await sleep(400); const tl = []; for (let u = 0; u < CY / 2; u += 2) { await setU(u); await sleep(320); const q = await trs(); tl.push([u, q.sg, q.sr]) } const au = tl.filter(x => x[1] > .02), seq = au.map(x => x[2][0]).join('').replace(/(.)\1+/g, '$1'); return { aud: au.length * 2, mid: au.filter(x => x[2] === 'mid').length * 2, head: au.filter(x => x[2] === 'head').length * 2, tail: au.filter(x => x[2] === 'tail').length * 2, pk: Math.max(...tl.map(x => x[1])), seq, tl: tl.filter(x => x[1] > 0).map(x => x[0] + ':' + x[1] + x[2][0]).join(' ') } };
  let w1 = await pass(MR, 360, 16);
  T('จ1 ยืนกลางทางเดินลอยฟ้า ขบวนวิ่งผ่านได้ยินนานอย่างน้อย 44 วินาที (เดิมราว 20) หัวขบวนเข้ามาอย่างน้อย 14 วินาที เสียงล้อกระทบรางอย่างน้อย 12 วินาที (เดิมราว 6) ท้ายขบวนห่างออกไปอย่างน้อย 14 วินาที เรียงหัว กลาง ท้าย', w1.aud >= 44 && w1.head >= 14 && w1.mid >= 12 && w1.tail >= 14 && w1.seq === 'hmt' && w1.pk > .4, w1);
  let w2 = await pass(M1, 450, 288);
  T('จ2 ยืนบนทางเท้าของถนนเลียบเมืองในย่านรื่นรมย์ ขบวนวิ่งผ่านเหนือถนนได้ยินนานอย่างน้อย 40 วินาที มีครบหัว กลาง ท้าย', w2.aud >= 40 && w2.mid >= 10 && /h/.test(w2.seq) && /m/.test(w2.seq) && /t/.test(w2.seq) && w2.pk > .2, w2);
  await tpa(MR, 360, 16); await sleep(300); await setU(20 + 33); await sleep(1500); const rt = []; for (let i = 0; i < 8; i++) { await sleep(500); rt.push(await trs()) }
  T('จ3 เวลาจริง 4 วินาทีช่วงขบวนผ่านกลางทาง ลูปเสียงขบวนเล่นอยู่จริงต่อเนื่อง ไม่ขาด ความดังไม่เป็นศูนย์ และเป็นไฟล์ของช่วงที่เกมตั้ง', rt.every(q => q.sg > .2 && q.mg > .05 && q.mn === q.sf && /^r_mwr(hd|trn|tl)_1$/.test(q.mn)), rt.map(q => [q.sg, q.sr, q.mn, q.mg]));
  // ---------- ฉ อยู่ในอาคารไม่ได้ยินเสียงขบวน ----------
  await tpa(M1, 350, 310); await sleep(400); await setU(20 + 24); await sleep(2500); let o1 = await trs(); let in0 = await A.ev(`(()=>{const SH=window.__MW.sys.shop;return !!(SH&&SH.inStore&&SH.inStore())})()`);
  await tpa(M1, 350, 328); await sleep(400); let in1 = await A.ev(`(()=>{const SH=window.__MW.sys.shop;return !!(SH&&SH.inStore&&SH.inStore())})()`); await setU(20 + 24); await sleep(3000); let o2 = await trs();
  T('ฉ1 ยืนหน้าร้านสะดวกซื้อได้ยินเสียงขบวน เข้าไปในร้านแล้วเสียงขบวนเงียบสนิท (เดิมลอดเข้ามา 15 เปอร์เซ็นต์) ลูปเสียงขบวนถูกปิด', in0 === false && o1.sg > .08 && in1 === true && o2.sg === 0 && o2.mn === '' && o2.amb === .15, { in0, in1, o1, o2 });
  await tpa(M1, 350, 310); await sleep(400); await setU(20 + 24); await sleep(2500); let o3 = await trs();
  T('ฉ2 เดินออกจากร้าน เสียงขบวนกลับมา', o3.sg > .08 && o3.amb === 1, o3);
  // ---------- ช จบ ----------
  await A.ev(`(${TR}.sndOff(),1)`); await tp(A, 300, 326); await sleep(600);
  const bs = badSay(ALL); T('ช1 ทุกข้อความที่เกมพูดตลอดชุดทดสอบไม่มีค่าเสีย (undefined NaN) และไม่มีคำต้องห้าม', bs.length === 0 && ALL.length > 40, { n: ALL.length, bs: bs.slice(0, 3) });
  hl = await health('จบ'); r = await A.ev(`({te:${TR}.TR.err,de:${DS}.D.err})`); T('ช2 จบชุดทดสอบ ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังไม่ฟ้อง ระบบรถไฟฟ้าและตัวสร้างเมืองไม่มีข้อผิดพลาด', hl.ok && r.te === 0 && r.de === 0, { hl, r });
  await H.close(); process.exit(done('รอบ 240 รถไฟฟ้า ปุ่ม Tab เสียงวิ่งผ่าน และความเงียบในห้อง 26 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
