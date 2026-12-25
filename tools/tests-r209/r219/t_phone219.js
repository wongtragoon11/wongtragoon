// รอบ 219: โทรศัพท์มือถือในโลกปัจจุบัน (ปุ่ม C) เรียกวินมอเตอร์ไซค์ แอปไรเดอร์รับงานส่งของ และแอปอื่น
// ใช้: node r219/t_phone219.js ไฟล์เกม   ต้องได้ 50 ข้อ ใช้เวลาราว 5 นาที
// ทดสอบแบบผู้เล่นจริง: กดปุ่มจริง เลือกรายการจากข้อความที่ตัวอ่านหน้าจออ่าน ฟังข้อความ เสียงที่เกมสั่งเล่น และรหัสเสียงที่ส่งให้คนรอบตัว มีผู้เล่นคนที่สองยืนฟังอยู่ใกล้ๆ
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, tp, pos, g, setv, tx, sl, ac, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const PH = 'window.__MW.sys.phone', BK = 'window.__MW.sys.bike', JB = 'window.__MW.sys.job', W0 = 'window.__MW.sys.world';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r219/t_phone219.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ทดสอบโทรศัพท์', 'p219a@test.x'], ['คนยืนฟัง', 'p219b@test.x']]); const A = X[0], B = X[1];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const rd = () => A.ev(`(()=>{const r=${PH}.ride();return {ph:r.ph,fare:r.fare,m:r.m,rest:r.rest,ri:r.ri,n:r.path?r.path.length:0,gx:r.gx,gy:r.gy,drv:r.drv,dn:r.dn,ci:r.ci,cn:r.cp?r.cp.length:0}})()`);
  const od = () => A.ev(`(()=>{const o=${PH}.O;return {on:o.on,off:o.off?{pay:o.off.o.pay,lab:o.off.o.lab,m:o.off.o.m}:null,acc:o.acc?{pay:o.acc.o.pay,lab:o.acc.o.lab}:null,miss:o.miss,ret:o.ret}})()`);
  const bk = () => A.ev(`(()=>{const b=${BK}.B;return {has:b.has,on:b.on,quit:b.quit}})()`);
  const phone = async re => { await playMode(A); await key(A, 'c', 600); return re ? pick(A, re) : A.st() };
  const voice = () => A.ev(`${BK}.RV.has(${PH}.GH)`);
  // ---------- ก โทรศัพท์พื้นฐาน ----------
  await tp(A, 300, 326); await tp(B, 303, 328); await sleep(1200); await sl(A); await ac(A);
  let y = await hearA(() => key(A, 'c', 700)); let m = await A.st(); let s = await sl(A), c = await ac(A);
  T('ก1 กด C ในโลกปัจจุบัน เปิดเมนูโทรศัพท์มือถือ 12 รายการ (รอบ 322 เพิ่ม TikTok) มีเสียงปลดล็อกของเครื่องจริง และคนรอบตัวได้ยิน', m.mode === 'menu' && m.t === 'โทรศัพท์มือถือ' && m.items.length === 12 && m.items.filter(t => t === 'TikTok ฟังได้ตอนขับรถ').length === 1 && /^เรียกวินมอเตอร์ไซค์/.test(m.items[0]) && /^แอปไรเดอร์ส่งอาหาร ปิดรับงานอยู่$/.test(m.items[1]) && /เก็บโทรศัพท์/.test(m.items[11]) && s.includes('g:mwphun') && c.includes('mwphone') && y.some(t => /^โทรศัพท์มือถือ 12 รายการ/.test(t)), [m, s, c, y]);
  { await sl(A); await ac(A); const y8 = []; for (let i = 0; i < 3; i++) { const yy = await hearA(() => key(A, 'c', i === 2 ? 700 : 120), 150); yy.forEach(t => y8.push(t)) } const m8 = await A.st(), s8 = await sl(A), c8 = await ac(A);
    T('ก8 กด C ซ้ำ 3 ครั้งตอนเมนูโทรศัพท์เปิดอยู่ (กดรัว) เมนูโทรศัพท์ยังเปิดอยู่ 12 รายการ เกมอ่านชื่อเมนูให้ใหม่ ไม่มีเสียงปลดล็อกหรือเสียงล็อกหน้าจอซ้ำ และไม่ส่งเสียงให้คนรอบตัวซ้ำ (ข้อผิดพลาด B219-04)', m8.mode === 'menu' && m8.t === 'โทรศัพท์มือถือ' && m8.items.length === 12 && y8.length >= 1 && y8.every(t => /^โทรศัพท์มือถือ 12 รายการ/.test(t)) && !s8.includes('g:mwphun') && !s8.includes('g:mwphlk') && !c8.includes('mwphone'), [m8.mode, m8.t, y8.length, s8, c8]) }
  const info = async re => { const r = await hearA(() => pick(A, re), 500); const q = await A.st(); return { r, open: q.mode === 'menu' && q.t === 'โทรศัพท์มือถือ' } };
  const i1 = await info(/^กระเป๋าเงินและรายได้/), i2 = await info(/^สุขภาพของร่างกาย/), i3 = await info(/^นาฬิกาและวันที่/), i4 = await info(/^ห้องเช่าของเจ้า/), i5 = await info(/^วิธีใช้โทรศัพท์/);
  T('ก2 รายการฟังข้อมูล (เงิน สุขภาพ เวลา ห้องเช่า วิธีใช้) พูดข้อมูลจริงและเมนูยังเปิดอยู่', i1.open && i2.open && i3.open && i4.open && i5.open && i1.r.some(t => /^เงินสด 15,000 บาท รายได้จากการทำงานทั้งหมด 0 บาท ส่งของสำเร็จ 0 งาน นั่งวินมาแล้ว 0 เที่ยว จ่ายค่าโดยสารรวม 0 บาท$/.test(t)) && i2.r.some(t => /ความอิ่ม \d+ เปอร์เซ็นต์/.test(t) && /สมรรถภาพร่างกาย/.test(t)) && i3.r.some(t => /^ตอนนี้เวลา .*ตามนาฬิกาของโลกปัจจุบัน/.test(t)) && i4.r.some(t => /ยังไม่ได้เช่าห้อง/.test(t)) && i5.r.some(t => /กด C เพื่อหยิบโทรศัพท์มือถือ/.test(t)), [i1, i2, i3, i4, i5]);
  await sl(A); const r1 = await hearA(() => pick(A, /^เสียงเรียกเข้า ตอนนี้แบบที่ 1 จาก 3 แบบ/), 500); const s1 = await sl(A); const p1 = await g(A, 'phR'); m = await A.st();
  const r2 = await hearA(() => pick(A, /^เสียงเรียกเข้า ตอนนี้แบบที่ 2 จาก 3 แบบ/), 500); const s2 = await sl(A); const p2 = await g(A, 'phR');
  const rv = await hearA(() => pick(A, /^เสียงเรียกเข้า ตอนนี้แบบที่ 3 จาก 3 แบบ/), 500); const sv = await sl(A); const pv = await g(A, 'phR'); // รอบ 220: ต่อจากแบบที่ 3 เป็นโหมดสั่น แล้วจึงวนกลับแบบที่ 1
  const r3 = await hearA(() => pick(A, /^เสียงเรียกเข้า ตอนนี้โหมดสั่น/), 500); const s3 = await sl(A); const p3 = await g(A, 'phR');
  T('ก3 เลือกเสียงเรียกเข้าได้ 3 แบบ ต่อด้วยโหมดสั่น (รอบ 220) แล้ววนกลับแบบที่ 1 เล่นเสียงแบบที่เลือกให้ฟัง รายการอัปเดตทันที ค่าลงเซฟ', p1 === 1 && p2 === 2 && pv === 3 && sv.includes('i:mwphvib#1') && rv.some(t => /เปลี่ยนเป็นโหมดสั่น/.test(t)) && p3 === 0 && s1.includes('i:mwphring#2') && s2.includes('i:mwphring#3') && s3.includes('i:mwphring#1') && m.items.some(t => /^เสียงเรียกเข้า ตอนนี้แบบที่ 2 จาก 3 แบบ/.test(t)) && r3.some(t => /เปลี่ยนเสียงเรียกเข้าเป็นแบบที่ 1/.test(t)), [p1, p2, p3, s1, s2, s3, r1, r2, r3]);
  await sl(A); y = await hearA(() => pick(A, /^เก็บโทรศัพท์$/), 500); s = await sl(A); m = await A.st();
  await key(A, 'c', 500); await sl(A); await key(A, 'Escape', 500); const sE = await sl(A); const mE = await A.st();
  T('ก4 เก็บโทรศัพท์ (เลือกรายการ หรือกด Esc) เมนูปิด มีเสียงล็อกหน้าจอ', m.mode === 'play' && y.some(t => /เก็บโทรศัพท์แล้ว/.test(t)) && s.includes('g:mwphlk') && mE.mode === 'play' && sE.includes('g:mwphlk'), [m.mode, y, s, mE.mode, sE]);
  await phone(/^แผนที่ของที่ที่เจ้าอยู่/); await sleep(400); m = await A.st();
  T('ก5 รายการแผนที่เปิดเมนูแผนที่ M ของที่ที่ยืนอยู่', m.mode === 'menu' && /^แผนที่และจุดเชื่อมโยง/.test(String(m.t)) && m.items.length > 10, [m.t, m.items && m.items.length]); await playMode(A);
  await phone(/^หางานอื่นในย่านนี้/); await sleep(400); m = await A.st();
  T('ก6 รายการหางานเปิดเมนูงานในเมือง งานส่งของบอกว่ารับผ่านแอปไรเดอร์ในโทรศัพท์', m.mode === 'menu' && m.t === 'งานในเมือง' && m.items.some(t => /^งานส่งของ รับงานผ่านแอปไรเดอร์ในโทรศัพท์ กด C/.test(t)), [m.t, m.items]); await playMode(A);
  const mob = await A.ev(`(()=>{const a=MAIN.find(x=>x[1]==='KeyC'),p=document.querySelector('#pad [data-code="KeyC"]');return {main:a?a[0]:'',pad:p?p.textContent:'',al:p?p.getAttribute('aria-label'):''}})()`);
  T('ก7 บนมือถือ ปุ่ม C ในเมนูและแผงปุ่มสัมผัสชื่อ โทรศัพท์มือถือ มีป้ายให้ตัวอ่านหน้าจอ', mob.main === 'โทรศัพท์มือถือ (C)' && mob.pad === 'โทรศัพท์' && mob.al === 'ปุ่ม โทรศัพท์', mob);
  // ---------- ข เรียกวินมอเตอร์ไซค์ ----------
  await tp(A, 346, 320); await sleep(600); y = await hearA(() => phone(/^เรียกวินมอเตอร์ไซค์/), 500); m = await A.st();
  await tp(A, 150, 400); await sleep(600); const yg = await hearA(() => phone(/^เรียกวินมอเตอร์ไซค์/), 500); const mg = await A.st();
  T('ข1 อยู่ในร้านหรือบนสนามหญ้าในสวน เรียกวินไม่ได้ เกมบอกเหตุผลและทางแก้', m.mode === 'play' && y.some(t => /อยู่ในอาคาร ออกไปยืนริมถนนหรือทางเท้าก่อน/.test(t)) && mg.mode === 'play' && yg.some(t => /ตรงนี้รถเข้ามารับไม่ได้ เดินออกไปยืนบนทางเท้า/.test(t)), [y, yg]);
  await tp(A, 300, 326); await sleep(600); await phone(/^เรียกวินมอเตอร์ไซค์/); m = await A.st();
  const dl = await A.ev(`${PH}.dests().map(w=>Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y)))`);
  T('ข2 เมนูเลือกที่หมาย เรียงจากใกล้ไปไกล ทุกที่ห่างอย่างน้อย 30 ก้าว มีรายการอัตราค่าโดยสาร', m.mode === 'menu' && m.t === 'เรียกวินมอเตอร์ไซค์ เลือกที่หมาย' && m.items.length === dl.length + 2 && dl.length >= 10 && dl.every((d, i) => d >= 30 && (i === 0 || d >= dl[i - 1])) && m.items.slice(0, dl.length).every(t => /อยู่ทาง.+ ห่าง \d+ ก้าว$/.test(t)), [m.t, m.items.length, dl]);
  y = await hearA(() => pick(A, /^ฟังอัตราค่าโดยสาร/), 400);
  T('ข3 อัตราค่าโดยสารบอกขั้นราคา 10 15 20 25 บาท และที่มาของเพดาน', y.some(t => /ไม่เกิน 300 เมตร 10 บาท ไม่เกิน 600 เมตร 15 บาท ไม่เกิน 1 กิโลเมตร 20 บาท ไม่เกิน 2 กิโลเมตร 25 บาท/.test(t) && /กฎกระทรวง/.test(t) && /ราคาที่เกมตั้ง/.test(t)), y);
  await playMode(A); await tp(A, 400, 308); await sleep(600); await phone(/^เรียกวินมอเตอร์ไซค์/); await pick(A, /^ลานกลางสวนสาธารณะรื่นรมย์/); await sleep(500); m = await A.st();
  const qp = /^ยืนยัน เรียกวินไปลานกลางสวนสาธารณะรื่นรมย์.* ระยะทางที่รถวิ่ง (\d+) เมตร ค่าโดยสาร (\d+) บาท จ่ายเงินสดเมื่อถึง$/.exec(m.items ? m.items[0] : ''); // รอบ 220: วินส่งถึงที่หมายในสวนเลย ไม่ปล่อยลงที่ปากทาง
  T('ข4 ที่หมายในสวน (รอบ 220: วินส่งถึงที่หมายเลย ไม่มีช่วงเดินต่อ) ค่าโดยสารตรงตามระยะที่รถวิ่ง', m.t === 'ยืนยันเรียกวินมอเตอร์ไซค์' && !!qp && +qp[2] === (await A.ev(`${PH}.fare(${qp ? qp[1] : 0})`)) && +qp[1] > 100 && !/รถส่งได้ถึง/.test(m.items[0]), [m.t, m.items, qp]);
  await pick(A, /^ยังไม่เรียก กลับไปเลือกที่หมาย/); await sleep(400); const mb = await A.st(); await playMode(A); await tp(A, 300, 326); await sleep(600); await phone(/^เรียกวินมอเตอร์ไซค์/); await pick(A, /^ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์/); await sleep(500); m = await A.st();
  const q1 = /^ยืนยัน เรียกวินไปทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์ ระยะทางที่รถวิ่ง (\d+) เมตร ค่าโดยสาร (\d+) บาท จ่ายเงินสดเมื่อถึง$/.exec(m.items ? m.items[0] : '');
  await sl(A); await ac(A); const c0 = await g(A, 'cash'); y = await hearA(() => pick(A, /^ยืนยัน เรียกวิน/), 500); let r = await rd();
  T('ข5 ยืนยันแล้วแอปเริ่มหาคนขับ เกมบอกที่หมายและค่าโดยสาร ยังไม่หักเงิน', !!q1 && +q1[1] >= 25 && +q1[2] === 10 && r.ph === 'find' && r.fare === 10 && r.m === +q1[1] && r.n === r.m && (await g(A, 'cash')) === c0 && y.some(t => /^ส่งคำขอเรียกวินไปทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์แล้ว ค่าโดยสาร 10 บาท แอปกำลังหาคนขับที่ว่าง/.test(t)), [q1, r, y]);
  y = await hearA(() => phone(/^เรียกวินมอเตอร์ไซค์/), 300); m = await A.st(); const hasRide = m.mode === 'menu' && m.items.some(t => /^เรียกวินมอเตอร์ไซค์/.test(t)), st1 = m.mode === 'menu' && /^แอปกำลังหาคนขับที่ว่างไป/.test(m.items[0]) && /^ยกเลิกการเรียกวิน ไม่คิดเงิน$/.test(m.items[1]);
  T('ข6 เรียกวินไว้แล้ว หน้าโทรศัพท์บอกสถานะและมีรายการยกเลิก เรียกซ้อนไม่ได้', !hasRide && st1, m.items); await playMode(A);
  const t0 = await A.mark(); const okC = await wait(A, `${PH}.ride().ph==='come'`, 9000); y = (await A.says(t0)).map(String); y.forEach(t => ALL.push(t)); s = await sl(A); c = await ac(A);
  T('ข7 ภายใน 3 ถึง 7 วินาทีแอปได้คนขับ มีเสียงแจ้งเตือนของโทรศัพท์ เกมบอกชื่อคนขับ หมายเลขเสื้อ รถ และเวลาที่จะถึง', okC && s.includes('g:mwphnote') && c.includes('mwphnote') && y.some(t => /^แอปได้คนขับแล้ว .+ เสื้อวินหมายเลข \d+ ขี่รถ.+ ออกจากซุ้มวินหน้าประตูหมู่บ้าน จะถึงในประมาณ \d+ วินาที รออยู่ที่เดิม$/.test(t)), [okC, s, c, y]);
  const g0 = await rd(); await sleep(2500); const g1 = await rd(); const v1 = await voice();
  T('ข8 รถวินวิ่งเข้ามาจริงตามเส้นทาง ตำแหน่งรถเปลี่ยน ได้ยินเสียงเครื่องจากตัวเล่นเสียงเครื่องของระบบรถ', g1.ci > g0.ci && (g1.gx !== g0.gx || g1.gy !== g0.gy) && v1 === true, [g0, g1, v1]);
  const t1 = await A.mark(); const okW = await wait(A, `${PH}.ride().ph==='wait'`, 30000); await sleep(400); y = (await A.says(t1)).map(String); y.forEach(t => ALL.push(t)); r = await rd(); const pa = await pos(A);
  T('ข9 วินมาถึง จอดห่างไม่เกิน 2 ก้าว เกมบอกทิศ ระยะ และให้กด Enter ขึ้นซ้อนท้าย', okW && Math.max(Math.abs(r.gx - 12000 - pa.l), Math.abs(r.gy - 40000 - pa.t)) <= 2 && y.some(t => /มาถึงแล้ว จอดรออยู่.* กด Enter ขึ้นซ้อนท้าย$/.test(t)), [okW, r, pa, y]);
  const cx = await A.ev(`(window.__MW.hwCtx([])||[]).map(a=>a[0])`);
  T('ข10 บนมือถือมีปุ่มตามสถานการณ์ ขึ้นซ้อนท้ายวิน และ ยกเลิกการเรียกวิน', cx.some(t => /^ขึ้นซ้อนท้ายวินมอเตอร์ไซค์/.test(t)) && cx.some(t => /^ยกเลิกการเรียกวิน$/.test(t)), cx);
  await sl(A); await ac(A); await B.ev(`(window.__RX0=${BK}.RX.rx,1)`); y = await hearA(() => key(A, 'Enter', 600), 300); s = await sl(A); c = await ac(A); r = await rd(); const rdOn = await A.ev('window.__MWRIDE()');
  T('ข11 กด Enter ขึ้นซ้อนท้าย มีเสียงรัดสายหมวกกันน็อก คนรอบตัวได้ยิน เกมบอกที่หมายและวิธีขอลงกลางทาง', r.ph === 'ride' && rdOn === 1 && s.includes('g:mwstrap') && c.includes('mwrdon') && y.some(t => /^เจ้ารับหมวกกันน็อกจาก.+ รัดสายรัดคาง แล้วขึ้นซ้อนท้าย รถกำลังออกไปทางม้าลายกลาง.* กด Esc 2 ครั้ง$/.test(t)), [r, rdOn, s, c, y]);
  const p0 = await pos(A); y = await hearA(async () => { await key(A, 'ArrowUp', 250); await key(A, 'ArrowLeft', 250) }, 300); const p1b = await pos(A);
  await sleep(4500); const p2b = await pos(A); r = await rd(); c = await ac(A); const sFoot = (await sl(A)).filter(t => /foot|step|mwconc|mwstone/.test(t));
  T('ข12 ระหว่างนั่งรถ กดลูกศรแล้วไม่ได้เดินเอง เกมบอกว่านั่งซ้อนท้ายอยู่และเหลืออีกกี่เมตร รถพาไปเอง ไม่มีเสียงเท้า คนรอบตัวได้รหัสเสียงเครื่อง', y.some(t => /^เจ้านั่งซ้อนท้ายวินไปทางม้าลายกลาง.* เหลืออีก \d+ เมตร/.test(t)) && (p2b.l !== p0.l || p2b.t !== p0.t) && r.ri >= 5 && c.some(t => /^bk[01][0-9]$/.test(t)) && sFoot.length === 0, [y, p0, p1b, p2b, r, c, sFoot]);
  const hb = await B.ev(`({rx:${BK}.RX.rx-window.__RX0,open:${BK}.RX.open})`);
  T('ข13 ผู้เล่นอีกคนที่ยืนใกล้ๆ ได้รับเสียงเครื่องรถวินของเรา', hb.rx > 0 && hb.open > 0, hb);
  const t2 = await A.mark(); await sl(A); const okL = await wait(A, `${PH}.ride().ph!=='ride'`, 90000); await sleep(800); y = (await A.says(t2)).map(String); y.forEach(t => ALL.push(t)); s = await sl(A); c = await ac(A); const pe = await pos(A);
  const c1 = await g(A, 'cash'), n1 = await g(A, 'rdN'), b1 = await g(A, 'rdB');
  T('ข14 ถึงที่หมาย เกมบอก หักค่าโดยสาร 10 บาทครั้งเดียว นับเที่ยวและยอดจ่ายลงเซฟ มีเสียงกระเป๋าสตางค์และเหรียญ คนรอบตัวได้ยิน ยืนห่างที่หมายไม่เกิน 1 ก้าว', okL && c1 === c0 - 10 && n1 === 1 && b1 === 10 && Math.max(Math.abs(pe.l - 299), Math.abs(pe.t - 288)) <= 1 && s.includes('g:mwwallet') && s.includes('g:mwcoin') && c.includes('mwrdpay') && c.includes('bkx') && y.some(t => /^ถึงทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์แล้ว เจ้าลงจากรถ คืนหมวกกันน็อกให้.+ จ่ายค่าโดยสาร 10 บาท เงินสดตอนนี้ 14,990 บาท$/.test(t)), [okL, c1, n1, b1, pe, s, c, y]);
  const okE = await wait(A, `${PH}.ride().ph===''`, 12000); await sleep(600); const v2 = await voice(), rdOff = await A.ev('window.__MWRIDE()');
  T('ข15 คนขับขี่ออกไป เสียงเครื่องเงียบเองภายใน 12 วินาที เดินได้ตามปกติ', okE && v2 === false && rdOff === 0, [okE, v2, rdOff]);
  // ยกเลิกก่อนรถมาถึง และคนขับรอเกินเวลา
  const book = async (re) => { await playMode(A); await phone(/^เรียกวินมอเตอร์ไซค์/); await pick(A, re); await sleep(450); return pick(A, /^ยืนยัน เรียกวิน/) };
  await tp(A, 300, 326); await sleep(500); await book(/^ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์/); await wait(A, `${PH}.ride().ph==='come'`, 9000); await sleep(1500);
  y = await hearA(() => phone(/^ยกเลิกการเรียกวิน ไม่คิดเงิน$/), 500); r = await rd(); const okX = await wait(A, `${PH}.ride().ph===''`, 12000);
  T('ข16 ยกเลิกระหว่างรถกำลังมา ไม่คิดเงิน คนขับขี่กลับ เสียงเครื่องเงียบเอง', y.some(t => /เจ้ายกเลิกการเรียกวินแล้ว ไม่คิดเงิน/.test(t)) && r.ph === 'leave' && okX && (await g(A, 'cash')) === c1 && (await voice()) === false, [y, r, okX]);
  await book(/^ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์/); await wait(A, `${PH}.ride().ph==='wait'`, 40000); await sleep(300);
  const t3 = await A.mark(); await A.ev(`(${PH}.ride().wT=Date.now()-31000,1)`); await sleep(700); const yh = (await A.says(t3)).map(String); await A.ev(`(${PH}.ride().wT=Date.now()-61000,1)`); await sleep(700); y = (await A.says(t3)).map(String); y.forEach(t => ALL.push(t)); r = await rd();
  T('ข17 วินมาถึงแล้วไม่ขึ้นรถ ครบครึ่งนาทีเกมเตือน ครบ 1 นาทีคนขับยกเลิกเอง ไม่คิดเงิน', yh.some(t => /^วินยังจอดรออยู่.* ถ้าอีก \d+ วินาทียังไม่ขึ้นรถ คนขับจะยกเลิก$/.test(t)) && y.some(t => /^คนขับรอเกิน 1 นาทีแล้วเจ้ายังไม่ขึ้นรถ จึงยกเลิกเที่ยวนี้ ไม่คิดเงิน$/.test(t)) && r.ph === 'leave' && (await g(A, 'cash')) === c1, [yh, y, r]);
  await wait(A, `${PH}.ride().ph===''`, 12000);
  // ขอลงกลางทาง
  await book(/^ปากซอยรื่นรมย์ 4/); await wait(A, `${PH}.ride().ph==='wait'`, 40000); await sleep(300); r = await rd(); const f4 = r.fare; await key(A, 'Enter', 600); await sleep(6000);
  const yE1 = await hearA(() => key(A, 'Escape', 500), 300); const ph1 = (await rd()).ph; const yE2 = await hearA(() => key(A, 'Escape', 700), 500); const r4 = await rd(); const c4 = await g(A, 'cash');
  T('ข18 ระหว่างนั่งรถ กด Esc ครั้งแรกเกมถามยืนยัน กดครั้งที่สองคนขับจอดให้ลง คิดค่าโดยสารเต็มตามที่ตกลง เกมบอกทิศของที่หมายเดิม', f4 >= 10 && yE1.some(t => /^กด Esc อีกครั้งภายใน 5 วินาที เพื่อขอลงจากรถตรงนี้ ค่าโดยสารคิดเต็ม \d+ บาทตามที่ตกลงไว้$/.test(t)) && ph1 === 'ride' && r4.ph === 'leave' && c4 === c1 - f4 && yE2.some(t => /^คนขับจอดให้ตรงนี้ตามที่เจ้าขอ เจ้าลงจากรถ .*จ่ายค่าโดยสาร \d+ บาท .*ปากซอยรื่นรมย์ 4อยู่ทาง/.test(t)) && (await g(A, 'rdN')) === 2, [f4, yE1, ph1, r4, c4, yE2]);
  await wait(A, `${PH}.ride().ph===''`, 12000);
  // เงินไม่พอ
  await setv(A, 'cash', 5); await tp(A, 300, 326); await sleep(500); y = await hearA(() => book(/^ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์/), 500); r = await rd();
  T('ข19 เงินสดไม่พอค่าโดยสาร เรียกวินไม่ได้ เกมบอกจำนวนที่ต้องใช้และเงินที่มี', r.ph === '' && y.some(t => /^เงินสดไม่พอค่าโดยสาร 10 บาท เงินสดตอนนี้ 5 บาท$/.test(t)), [r, y]); await setv(A, 'cash', 15000);
  // ฝั่งผู้ฟัง: รหัสเสียงใหม่ของรอบ 219 เล่นจริงในเครื่องของคนที่ยืนใกล้ๆ (วิธีเดียวกับข้อ ซ0 ของ r218/t_shop218.js)
  await playMode(A); await tp(A, 300, 326); await tp(B, 303, 328); await sleep(1500); const hr = [];
  for (const cd of ['mwphone', 'mwphnote', 'mwphring', 'mwrdon', 'mwrdpay']) { const a0 = await B.ev('window.__AUDIO.SPA.act'), n0 = await B.ev('window.__AUDIO.SPA.nobuf'); await A.ev(`(HOOK.mpAct('${cd}'),1)`); let ok = false; for (let i = 0; i < 16 && !ok; i++) { await sleep(250); ok = (await B.ev('window.__AUDIO.SPA.act')) > a0 } hr.push([cd, ok, (await B.ev('window.__AUDIO.SPA.nobuf')) - n0]) }
  T('ข20 ฝั่งผู้ฟัง: คนที่ยืนห่าง 3 ก้าวได้ยินรหัสเสียงใหม่ของโทรศัพท์และวินครบ 5 รหัส เกมเล่นเสียงจริงในเครื่องผู้ฟังทุกรหัส', hr.length === 5 && hr.every(x => x[1] && x[2] === 0), hr);
  // ---------- ค แอปไรเดอร์ส่งอาหาร ----------
  await tp(A, 320, 308); await sleep(500); await phone(/^แอปไรเดอร์ส่งอาหาร ปิดรับงานอยู่$/); await sleep(400); m = await A.st();
  T('ค1 แอปไรเดอร์: ยังไม่เปิดรับงาน มีรายการเปิดรับงาน วิธีทำงาน และกลับหน้าโทรศัพท์', m.t === 'แอปไรเดอร์ส่งอาหาร' && m.items.length === 3 && /^เปิดรับงาน เริ่มงานไรเดอร์ส่งอาหาร/.test(m.items[0]) && /^ฟังวิธีทำงานและค่าส่ง$/.test(m.items[1]), m);
  y = await hearA(() => pick(A, /^ฟังวิธีทำงานและค่าส่ง$/), 400);
  const yOn = await hearA(() => pick(A, /^เปิดรับงาน เริ่มงานไรเดอร์ส่งอาหาร/), 1500); let o = await od(), b = await bk();
  T('ค2 เปิดรับงานแล้วเกมบอก บริษัทให้ยืมรถมอเตอร์ไซค์ทันที (อยู่นอกอาคาร) วิธีทำงานบอกค่าส่งงานละ 15 บาท บวกกิโลเมตรละ 5 บาท', o.on === 1 && b.has === 1 && yOn.some(t => /^เปิดรับงานไรเดอร์ส่งอาหารแล้ว บริษัทให้ยืมรถมอเตอร์ไซค์ระหว่างเปิดรับงาน/.test(t)) && yOn.some(t => /^บริษัทให้ยืมรถมอเตอร์ไซค์ส่งอาหารฟรี/.test(t)) && y.some(t => /ค่าส่งงานละ 15 บาท บวกค่าระยะทางกิโลเมตรละ 5 บาท/.test(t) && /ภายใน 30 วินาที/.test(t) && /ภายใน 5 นาที/.test(t)), [o, b, yOn, y]);
  y = await hearA(() => phone(/^เรียกวินมอเตอร์ไซค์/), 400);
  T('ค3 เปิดรับงานและมีรถของบริษัทอยู่ เรียกวินไม่ได้ เกมบอกเหตุผล', (await rd()).ph === '' && y.some(t => /เจ้ามีรถมอเตอร์ไซค์ของบริษัทอยู่แล้ว/.test(t)), y);
  await sl(A); await ac(A); const t4 = await A.mark(); await A.ev(`(${PH}.O.next=0,${JB}.J.nextOrd=0,1)`); const okO = await wait(A, `!!${PH}.O.off`, 5000); await sleep(400); y = (await A.says(t4)).map(String); y.forEach(t => ALL.push(t)); s = await sl(A); c = await ac(A); o = await od();
  T('ค4 ออเดอร์เด้งเข้า โทรศัพท์ดังด้วยเสียงเรียกเข้าที่เลือกไว้ คนรอบตัวได้ยิน เกมบอกร้าน บ้านปลายทาง ซอย ระยะ ค่าส่ง และเวลากดรับ', okO && s.includes('i:mwphring#1') && c.includes('mwphring') && !!o.off && o.off.pay >= 16 && y.some(t => /^ออเดอร์ใหม่เข้า รับของที่ร้านสะดวกซื้อรื่นรมย์ ส่งที่.+ ซอยรื่นรมย์ \d ฝั่ง.+ ระยะจากร้านประมาณ \d+ เมตร ค่าส่ง \d+ บาท กด C เปิดโทรศัพท์เพื่อกดรับภายใน 30 วินาที$/.test(t)), [okO, s, c, o, y]);
  const cx2 = await A.ev(`(window.__MW.hwCtx([])||[]).map(a=>a[0])`); m = await phone();
  T('ค5 หน้าโทรศัพท์และปุ่มตามสถานการณ์บนมือถือมีรายการกดรับออเดอร์', m.items.some(t => /^มีออเดอร์รอกดรับ .* เลือกเพื่อกดรับ$/.test(t)) && cx2.some(t => /^รับออเดอร์ส่งของ ค่าส่ง \d+ บาท$/.test(t)) && cx2.some(t => /^ไม่รับออเดอร์นี้$/.test(t)), [m.items, cx2]);
  const pay0 = o.off.pay, lab0 = o.off.lab; y = await hearA(() => pick(A, /^มีออเดอร์รอกดรับ/), 500); o = await od();
  T('ค6 กดรับออเดอร์ เกมบอกให้ไปรับถุงที่ป้ายในร้านภายใน 5 นาที ออเดอร์ที่รับไว้ตรงกับที่เด้งมา', !!o.acc && !o.off && o.acc.pay === pay0 && o.acc.lab === lab0 && y.some(t => /^กดรับออเดอร์แล้ว .* ไปรับถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อรื่นรมย์ภายใน 5 นาที/.test(t)), [o, y]);
  await phone(/^แอปไรเดอร์ส่งอาหาร รับออเดอร์ไว้แล้ว/); await sleep(300); m = await A.st(); const yGo = await hearA(() => pick(A, /^เดินไปรับของที่ร้านสะดวกซื้อ$/), 400); const wk = await A.ev(`[walk,!!goal&&goal.npc]`); await A.ev('(walk=false,goal=null,1)');
  T('ค7 แอปบอกออเดอร์ที่รับไว้และเวลาที่เหลือ เลือกเดินไปรับของแล้วเกมล็อกเป้าที่ป้ายรับสมัครงานในร้าน', m.items.some(t => /^ออเดอร์ที่รับไว้ .* ต้องไปรับถุงที่ร้านภายในอีก [34] นาที \d+ วินาที$/.test(t)) && wk[0] === true && wk[1] === 'mwjob', [m.items, wk, yGo]);
  await A.ev(`(${BK}.B.on&&${BK}.off(1),1)`); await tp(A, 346, 317); await sleep(700); await playMode(A); await key(A, 'Enter', 600); m = await A.st();
  T('ค8 ที่ป้ายรับสมัครงานในร้าน รายการแรกคือรับถุงของออเดอร์ที่กดรับไว้ บอกบ้านปลายทางและค่าส่ง', m.t === 'ป้ายรับสมัครงาน' && m.items.length === 6 && new RegExp('^รับถุงของออเดอร์ที่กดรับไว้ ส่งที่.+ ซอยรื่นรมย์ \\d ค่าส่ง ' + pay0 + ' บาท$').test(m.items[0]), m);
  await sl(A); y = await hearA(() => pick(A, /^รับถุงของออเดอร์ที่กดรับไว้/), 600); const jd = await A.ev(`(()=>{const d=${JB}.J.del;return {k:${JB}.J.k,pay:d?d.pay:0,lab:d?d.lab:'',pts:W.filter(w=>w.npc==='mwdel').length,x:d?d.w.x:0,y:d?d.w.y:0}})()`); o = await od();
  T('ค9 รับถุงแล้วงานส่งของเริ่ม ค่าส่งและบ้านตรงกับออเดอร์ที่รับ จุดส่งของเกิดจุดเดียว ออเดอร์ในแอปถูกเคลียร์', jd.k === 'del' && jd.pay === pay0 && jd.lab === lab0 && jd.pts === 1 && !o.acc && !o.off && o.on === 1 && y.some(t => /^พนักงานยื่นถุงให้ ในถุงมี/.test(t)), [jd, o, y]);
  const cd0 = await g(A, 'cash'), jd0 = await g(A, 'jd'); await A.ev(`(posAllow(),S.x=${jd.x},S.y=${jd.y},posNote(),1)`); await sleep(500); y = await hearA(() => key(A, 'Enter', 800), 400); const cd1 = await g(A, 'cash');
  T('ค10 ส่งของถึงหน้าบ้าน ได้ค่าส่ง (และทิปถ้ามี) งานจบ ยังเปิดรับงานอยู่ รถของบริษัทยังอยู่', cd1 >= cd0 + pay0 && cd1 <= cd0 + pay0 + 20 && (await g(A, 'jd')) === jd0 + 1 && (await A.ev(`${JB}.J.k`)) === '' && (await od()).on === 1 && (await bk()).has === 1, [cd0, cd1, pay0, y]);
  // ป้ายในร้านตอนไม่มีออเดอร์ที่รับไว้
  await A.ev(`(${BK}.B.on&&${BK}.off(1),1)`); await tp(A, 346, 317); await sleep(600); await playMode(A); await key(A, 'Enter', 600); m = await A.st(); y = await hearA(() => pick(A, /^งานส่งของ รับผ่านแอปไรเดอร์ในโทรศัพท์/), 400); const m2 = await A.st();
  T('ค11 ป้ายในร้านตอนไม่มีออเดอร์ที่รับไว้ บอกว่างานส่งของรับผ่านแอปไรเดอร์ในโทรศัพท์ ไม่แจกงานเอง', /^งานส่งของ รับผ่านแอปไรเดอร์ในโทรศัพท์ กด C เปิดโทรศัพท์/.test(m.items[0]) && m2.mode === 'menu' && (await A.ev(`${JB}.J.k`)) === '' && y.some(t => /^งานส่งของรับผ่านแอปไรเดอร์ในโทรศัพท์ กด C เปิดโทรศัพท์ เลือก แอปไรเดอร์ส่งอาหาร แล้วเปิดรับงาน/.test(t)), [m.items, y]); await playMode(A);
  // ไม่กดรับ 3 ออเดอร์ติดกัน
  await tp(A, 320, 308); await sleep(500); const t5 = await A.mark();
  for (let i = 0; i < 3; i++) { await A.ev(`(${PH}.O.next=0,${JB}.J.nextOrd=0,1)`); await wait(A, `!!${PH}.O.off`, 5000); await A.ev(`(${PH}.O.off.exp=1,1)`); await sleep(700) }
  y = (await A.says(t5)).map(String); y.forEach(t => ALL.push(t)); o = await od(); b = await bk();
  T('ค12 ไม่กดรับ 3 ออเดอร์ติดกัน แอปปิดรับงานให้ บริษัทเรียกรถคืน เกมบอกทุกครั้ง', o.on === 0 && !o.off && b.has === 0 && y.filter(t => /^หมดเวลากดรับ แอปส่งออเดอร์ให้ไรเดอร์คนอื่นแล้ว/.test(t)).length === 2 && y.some(t => /^เจ้าไม่ได้กดรับ 3 ออเดอร์ติดกัน ปิดรับงานไรเดอร์แล้ว คืนรถมอเตอร์ไซค์ให้บริษัท$/.test(t)), [o, b, y]);
  // รับแล้วไปรับของช้า และปิดรับงานเอง
  await phone(/^แอปไรเดอร์ส่งอาหาร/); await sleep(300); await pick(A, /^เปิดรับงาน/); await sleep(900); await A.ev(`(${PH}.O.next=0,${JB}.J.nextOrd=0,1)`); await wait(A, `!!${PH}.O.off`, 5000); await sleep(300);
  await phone(/^แอปไรเดอร์ส่งอาหาร มีออเดอร์รอกดรับ$/); await sleep(300); await pick(A, /^รับออเดอร์นี้$/); await sleep(400); const t6 = await A.mark(); await A.ev(`(${PH}.O.acc.by=1,1)`); await sleep(700); y = (await A.says(t6)).map(String); y.forEach(t => ALL.push(t)); o = await od();
  T('ค13 รับออเดอร์แล้วไม่ไปรับของใน 5 นาที ร้านส่งให้ไรเดอร์คนอื่น เกมบอก ยังเปิดรับงานอยู่', o.on === 1 && !o.acc && y.some(t => /^เจ้าไปรับของที่ร้านช้าเกิน 5 นาที ร้านส่งออเดอร์ให้ไรเดอร์คนอื่นแล้ว รอออเดอร์ใหม่$/.test(t)), [o, y]);
  await phone(/^แอปไรเดอร์ส่งอาหาร เปิดรับงานอยู่/); await sleep(300); y = await hearA(() => pick(A, /^ปิดรับงาน เลิกงานไรเดอร์ คืนรถให้บริษัท$/), 800); o = await od(); b = await bk();
  T('ค14 ปิดรับงานเอง บริษัทเรียกรถคืนทันที เกมบอก', o.on === 0 && b.has === 0 && y.some(t => /^ปิดรับงานไรเดอร์แล้ว คืนรถมอเตอร์ไซค์ให้บริษัท$/.test(t)), [o, b, y]);
  // เปิดรับงานแล้วไปทำงานอื่น
  await phone(/^แอปไรเดอร์ส่งอาหาร/); await sleep(300); await pick(A, /^เปิดรับงาน/); await sleep(900); await A.ev(`(${BK}.B.on&&${BK}.off(1),1)`); await tp(A, 334, 316); await sleep(600); const t7 = await A.mark(); await playMode(A); await key(A, 'Enter', 900); await sleep(900); y = (await A.says(t7)).map(String); y.forEach(t => ALL.push(t)); o = await od(); const jk = await A.ev(`${JB}.J.k`);
  T('ค15 เปิดรับงานอยู่แล้วไปเริ่มกะแคชเชียร์ แอปปิดรับงานให้เอง บริษัทเรียกรถคืน', jk === 'cash' && o.on === 0 && (await bk()).has === 0 && y.some(t => /^เจ้าไปทำงานอื่น ปิดรับงานไรเดอร์แล้ว/.test(t)), [jk, o, y]);
  y = await hearA(() => A.ev(`(${PH}.online(),1)`), 400); await A.ev(`(${JB}.cashEnd(''),1)`); await sleep(400);
  T('ค16 มีงานอื่นค้างอยู่ เปิดรับงานไรเดอร์ไม่ได้ เกมบอกเหตุผล', (await od()).on === 0 && y.some(t => /^เจ้ามีงานอื่นค้างอยู่ กด G ดูงาน/.test(t)), y);
  // ---------- ง ตัวกัน เซฟเก่า และความสะอาด ----------
  const INJ = /ลูปของเที่ยวรถวิน|สถานะการเรียกวิน|สถานะแอปไรเดอร์|มีโทรศัพท์มือถือติดตัว/;
  const inj = async (nm, js, re) => { const e0 = (await A.ev('window.__MW.fix')); const bad1 = await A.ev(`(()=>{${js};return window.__MW.run('all').map(r=>r.id)})()`); /* รอบ 220: ฉีดและอ่านผลตัวตรวจในคำสั่งเดียว (เดิมอ่านหลังฉีด 0.3 วินาที ลูปของเกมซ่อมเสร็จก่อนอ่านได้เป็นบางครั้ง ข้อทดสอบแกว่งแบบเดียวกับ B219-05) */ await sleep(7800); const bad2 = (await rules(A)).bad; return { nm, bad1, bad2, fixed: (await A.ev('window.__MW.fix')) > e0 } };
  const f1 = await inj('ลูปเที่ยวรถ', `clearInterval(${PH}.P.iv);${PH}.P.iv=0`, 'ph_iv'), f2 = await inj('สถานะเที่ยวรถเสีย', `${PH}.ride().ph='zzz'`, 'ph_ride'), f3 = await inj('ออเดอร์ซ้อน', `${PH}.O.on=1;${PH}.O.off={o:null,exp:0};${PH}.O.acc={o:null,by:0}`, 'ph_ord');
  const f4b = await inj('โทรศัพท์หายจากกระเป๋า', `S.mw.bag.phone=0`, 'ph_have'); const hp = await A.ev(`${PH}.hasPhone()`); await A.ev(`(${PH}.O.on=0,${PH}.O.off=null,${PH}.O.acc=null,1)`);
  T('ง1 ฉีดความผิดพลาด 4 แบบ (ลูปหยุด สถานะเสีย ออเดอร์ซ้อน โทรศัพท์หาย) ตัวกันจับได้และตัวซ่อมแก้เองภายใน 8 วินาที', [f1, f2, f3, f4b].every(f => f.bad2.length === 0) && f1.bad1.includes('ph_iv') && f1.fixed && f4b.bad1.includes('ph_have') && f4b.fixed && f3.bad1.includes('ph_ord') && (await rd()).ph === '' && (await A.ev(`!!${PH}.P.iv`)) && hp === true, [f1, f2, f3, f4b, hp]);
  await A.ev('(delete S.mw.rdN,delete S.mw.rdB,delete S.mw.phR,1)'); await sleep(1200); const mg2 = await A.ev('[S.mw.rdN,S.mw.rdB,S.mw.phR]'); m = await phone();
  T('ง2 เซฟเก่าที่ยังไม่มีช่องของโทรศัพท์ ได้ค่าเริ่มต้น 0 และเปิดโทรศัพท์ได้ปกติ', J(mg2) === '[0,0,0]' && m.mode === 'menu' && m.items.length === 12, [mg2, m.mode]); await playMode(A);
  // ออกจากโลกปัจจุบันกลางเที่ยว
  await setv(A, 'cash', 15000); await tp(A, 300, 326); await sleep(500); await book(/^ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์/); await wait(A, `${PH}.ride().ph==='come'`, 9000); await A.ev(`(${PH}.online(),1)`);
  await A.ev(`(window.__MW.sys.act.back(),1)`); await wait(A, 'window.__MW.inMw===false', 8000); await sleep(1500); r = await rd(); o = await od(); await key(A, 'c', 600); m = await A.st(); const eqOk = !(m.mode === 'menu' && m.t === 'โทรศัพท์มือถือ'); await playMode(A);
  T('ง3 ออกจากโลกปัจจุบันระหว่างเรียกวิน การเรียกถูกยกเลิก ไม่คิดเงิน ไม่มีสถานะค้าง และปุ่ม C ในโลกผู้ฝึกตนเป็นอุปกรณ์ตามเดิม ไม่ใช่โทรศัพท์', r.ph === '' && o.on === 0 && (await voice()) === false && (await g(A, 'cash')) === 15000 && eqOk, [r, o, m.t]);
  const an = await A.ev(`(()=>{const n=NEWS.slice().sort((a,b)=>b.id-a.id).filter(x=>{const m=/^r(2\\d\\d)[a-z]?$/.exec(String(x&&x.gd||''));return !m||+m[1]<=219})[0];/* รอบ 220: ข่าวของรอบที่ใหม่กว่าอยู่เหนือได้ รอบ 222: รวมข่าวที่แบ่งตอนแบบ r222b r222c */return {ann:DAILY_ANN,req:DAILY_REQ,top:n?n.gd:'',h:n?n.h:'',g:!!(window.__GOPEN&&window.__GOPEN.r219),gdx:(window.__GDX||[]).some(x=>x&&/รอบ 219$/.test(x[0]))}})()`);
  T('ง4 ประกาศ F4 แจ้งรอบ 219 หรือใหม่กว่าและยังพูดถึงโทรศัพท์มือถือ ข่าว F5 ของรอบ 219 อยู่เหนือข่าวรอบเก่าทั้งหมด มีคู่มือละเอียดของรอบ 219', /รอบ 2(19|[2-9][0-9]) เรื่องโลกปัจจุบัน/.test(an.ann) && /โทรศัพท์มือถือ กดซี/.test(an.ann) && /เรียกวินมอเตอร์ไซค์ผ่านโทรศัพท์/.test(an.ann) && !/เสก|นิยาย/.test(an.ann.replace('ประกาศจากผู้พัฒนามรรคาเซียนออนไลน์', '')) && an.top === 'r219' && /^รอบ 219: โทรศัพท์มือถือ/.test(an.h) && an.g && an.gdx, [an.top, an.h, an.g, an.gdx, an.req]);
  const badT = badSay(ALL); const fa = await rules(A), fb = await rules(B), ca = await chk(A), cb = await chk(B);
  T('ง5 ข้อความทุกประโยคที่ได้ยินไม่มีค่าเสียหรือคำต้องห้าม', ALL.length >= 50 && badT.length === 0, [ALL.length, badT]);
  T('ง6 ไม่มีข้อผิดพลาดบนคอนโซลของทั้งสองเครื่อง (นอกช่วงฉีด) กฎผ่านทุกข้อ ตัวตรวจเบื้องหลังว่าง', A.errs(INJ).length === 0 && B.errs().length === 0 && fa.bad.length === 0 && fa.err === 0 && fb.bad.length === 0 && fb.err === 0 && ca.length === 0 && cb.length === 0, [A.errs(INJ), B.errs(), fa, fb, ca, cb]);
  await H.close(); process.exit(done('รอบ 219 โทรศัพท์มือถือ เรียกวินมอเตอร์ไซค์ และแอปไรเดอร์') ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบล้ม', e); process.exit(3) });
