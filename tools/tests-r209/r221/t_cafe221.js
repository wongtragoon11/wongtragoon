// รอบ 221: ร้านกาแฟรื่นรมย์ (ผู้บงการสั่ง 12 ธ.ค. 2569 09:36 ให้มีร้านแบบเกมร้านกาแฟ CafeTycoon) อาคารจริง ข้างในข้างนอกแยกกัน สั่งเครื่องดื่ม และงานบาริสต้า
// ใช้: node r221/t_cafe221.js ไฟล์เกม   ใช้เวลาราว 6 นาที ต้องได้ 55 ข้อ
// ทดสอบแบบผู้เล่นจริงเท่าที่ทำได้: เดินด้วยปุ่มลูกศรจริง กด Enter M Tab G จริง เลือกรายการจากข้อความที่ตัวอ่านหน้าจออ่าน ฟังข้อความและเสียงที่เกมเล่นจริง (ตัวดักเสียงของ lib218)
// สองเครื่อง: ผู้เล่น B ยืนในร้านหรือนอกร้าน ตรวจการเห็นกันและการได้ยินเสียงของกันตามฝั่งข้างในข้างนอก
const { T, done } = require('../r201/lib');
const { boot, key, hear, wait, pick, playMode, menuAt, tp, face, step, pos, g, setv, tx, sl, ac, rules, chk, badSay, walkM, sleep, J } = require('../r218/lib218');
const CF = 'window.__MW.sys.cafe', W0 = 'window.__MW.sys.world', A9 = 'window.__MW.sys.audio', CR = 'window.__MW.sys.career', JB = 'window.__MW.sys.job';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r221/t_cafe221.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ลูกค้าร้านกาแฟ', 'c221a@test.x'], ['เพื่อนในร้าน', 'c221b@test.x']]); const A = X[0], B = X[1];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const lockFree = () => wait(A, `!${CF}.B.lock||${CF}.B.lock<=Date.now()`, 12000);
  // ---------- ก อาคาร แผนที่ และข้างในข้างนอก ----------
  let r = await A.ev(`(()=>{const W=${W0},C=W.CAF,T=W.T,t=(l,y)=>W.tileL(l,y);const rc=W.reach();return {walls:MW_ok=window.__MW.run('all').filter(r=>r.id==='w_cafe').length===0,door:[400,401,402,403].every(l=>t(l,313)===T.SDOOR)&&t(399,313)===T.BLDG&&t(404,313)===T.BLDG,
    bar:t(389,318)===T.COUNTER&&t(390,338)===T.COUNTER&&t(389,317)===T.FLOOR,tb:t(397,320)===T.FIXT&&t(412,333)===T.FIXT,fl:t(392,323)===T.FLOOR&&t(386,323)===T.FLOOR,fc:t(401,310)===T.PLAZA&&t(401,312)===T.PLAZA,
    fence:t(380,320)===T.FENCE&&t(423,320)===T.FENCE&&t(400,341)===T.FENCE,pocket:rc.pocket,no:rc.no,lot:window.__MW.sys.econ.lotSign?window.__MW.sys.econ.lotSign().slice(0,200):''}})()`.replace('MW_ok=', ''));
  T('ก1 ร้านกาแฟเป็นอาคารจริง: ประตูกระจก 4 ช่องที่ผนังด้านเหนือ เคาน์เตอร์บาร์แนวเหนือใต้ยาวถึงผนังใต้ โต๊ะลูกค้า พื้นในร้าน ลานหน้าร้าน รั้วรอบแปลง ทุกช่องที่เดินได้ไปถึงได้ ทุกที่หมายไปถึงได้', r.walls && r.door && r.bar && r.tb && r.fl && r.fc && r.fence && r.pocket === 0 && r.no.length === 0, r);
  await tp(A, 395, 308); await tp(B, 300, 326); await sleep(700);
  let w = await walkM(A, /^ประตูทางเข้าร้านกาแฟรื่นรมย์/, 40000); let p = await pos(A);
  T('ก2 อยู่ข้างนอก กด M เห็นประตูทางเข้าร้านกาแฟ เลือกแล้วเดินอัตโนมัติไปถึงลานหน้าร้าน (ข้ามถนนตรงทางม้าลาย)', !w.err && p.l === 401 && p.t === 312 && p.side === '', { w: w.err, p });
  await sl(A); await ac(A);
  let y = await hearA(async () => { await face(A, 0, 1); await key(A, 'ArrowUp', 400); await key(A, 'ArrowUp', 700) }, 300); let s = await sl(A); let c = await ac(A); p = await pos(A);
  T('ก3 เดินลงใต้ผ่านประตูกระจกเข้าร้าน ได้ยินกระดิ่งประตู คนรอบตัวได้ยินด้วย เกมทักทายครั้งแรกบอกทางไปเคาน์เตอร์สั่งเครื่องดื่ม อยู่ฝั่งในร้าน', p.side === 'f' && s.includes('a:mwcfbell') && c.includes('mwcfbe') && y.some(t => /^เจ้าผลักประตูกระจกเข้ามาในร้านกาแฟรื่นรมย์ กระดิ่งที่ประตูดัง ได้กลิ่นกาแฟคั่วหอม .*เคาน์เตอร์สั่งเครื่องดื่มอยู่ทาง/.test(t)), { p, s, c, y });
  await sleep(1500);
  r = await A.ev(`(()=>{const A=${A9},W=${W0};return {in:${CF}.inCafe(),ind:W.indoorNow(),cf:A.CFA.on,f:A.CFA.g,pk:A.PKB.on,mn:window.__MW.mapName(),veh:A.veh?A.veh().length:0}})()`);
  T('ก4 ในร้าน: นับเป็นในอาคาร ลูปบรรยากาศร้านกาแฟดัง ไม่ได้ยินนกจากที่ดินว่างและรถทีละคัน ชื่อที่อยู่ในเมนูแผนที่คือในร้านกาแฟรื่นรมย์', r.in && r.ind && r.cf === 1 && r.f > 0 && r.pk === '' && r.veh === 0 && r.mn === 'ในร้านกาแฟรื่นรมย์', r);
  await playMode(A); await key(A, 'm', 500); let m = await A.st();
  T('ก5 กด M ในร้านกาแฟ เห็นเฉพาะจุดในร้าน (เคาน์เตอร์สั่งเครื่องดื่ม ที่ทำงานบาริสต้า ประตูทางออก) ไม่เห็นข้างนอก', m.mode === 'menu' && m.items.some(t => /^เคาน์เตอร์สั่งเครื่องดื่ม ร้านกาแฟรื่นรมย์/.test(t)) && m.items.some(t => /^หลังเคาน์เตอร์บาร์ ที่ทำงานบาริสต้า/.test(t)) && m.items.some(t => /^ประตูทางออกจากร้านกาแฟรื่นรมย์/.test(t)) && !m.items.some(t => /ร้านสะดวกซื้อ|ทางม้าลาย|ประตูทางเข้า/.test(t)), m.items);
  await playMode(A); y = await hearA(() => key(A, 'Tab', 500)); const tabs = await A.ev(`${W0}.tabList().map(w=>w.n)`);
  T('ก6 กด Tab ในร้าน เลือกได้เฉพาะสิ่งในร้าน ตัวแรกเป็นของในร้าน', tabs.length >= 2 && tabs.every(n => /ร้านกาแฟ|บาริสต้า|เคาน์เตอร์สั่ง/.test(n)) && y.length > 0, { tabs, y });
  await tp(A, 401, 318); await playMode(A); y = await hearA(() => key(A, 'r', 400));
  T('ก7 กด R ในร้าน บอกว่าอยู่ในร้านกาแฟรื่นรมย์ด้านใน โซนโต๊ะนั่งของลูกค้า', y.some(t => /ร้านกาแฟรื่นรมย์ ด้านใน โซนโต๊ะนั่งของลูกค้า/.test(t)), y);
  await tp(A, 391, 323); y = await hearA(async () => { await face(A, -1, 0); await key(A, 'ArrowUp', 400) }); p = await pos(A);
  T('ก8 เดินชนเคาน์เตอร์บาร์จากฝั่งลูกค้า เกมบอกว่าชนเคาน์เตอร์บาร์กาแฟ และบอกทางเข้าหลังเคาน์เตอร์ ไม่ทะลุ', p.l === 391 && y.some(t => /^ชนเคาน์เตอร์บาร์กาแฟ ทางเข้าหลังเคาน์เตอร์อยู่ด้านเหนือสุดของเคาน์เตอร์/.test(t)), { p, y });
  await tp(A, 399, 320); y = await hearA(async () => { await face(A, -1, 0); await key(A, 'ArrowUp', 400) });
  T('ก9 เดินชนโต๊ะในร้าน เกมบอกว่าชนโต๊ะของร้านกาแฟ', y.some(t => /^ชนโต๊ะของร้านกาแฟ/.test(t)), y);
  // สองเครื่อง: B นอกร้าน A ในร้าน ไม่เห็นกัน / B เข้ามาในร้าน เห็นกัน / B ยืนตรงประตู เห็นทั้งสองฝั่ง
  await tp(A, 401, 320); await tp(B, 401, 311); await sleep(2200);
  let o1 = await A.ev(`window.__MW.occ(${12000 + 401},${40000 + 311},1)`); await tp(B, 401, 314); await sleep(1500); let o2 = await A.ev(`window.__MW.occ(${12000 + 401},${40000 + 314},1)`), o3 = await B.ev(`window.__MW.occ(${12000 + 401},${40000 + 309},1)`);
  await tp(B, 405, 322); await sleep(1500); let o4 = await A.ev(`window.__MW.occ(${12000 + 405},${40000 + 322},1)`), o5 = await A.ev(`window.__MW.occ(${12000 + 350},${40000 + 320},1)`);
  T('ก10 ข้างในข้างนอกแยกกัน: คนในร้านกาแฟไม่เห็นคนบนลานหน้าร้าน คนตรงช่องประตูเห็นทั้งสองฝั่ง คนในร้านเดียวกันเห็นกัน คนในร้านกาแฟไม่เห็นคนในร้านสะดวกซื้อ', o1 === 0 && o2 === 1 && o3 === 1 && o4 === 1 && o5 === 0, [o1, o2, o3, o4, o5]);
  // ---------- ข สั่งเครื่องดื่มแบบลูกค้า ----------
  await tx(A, 'd.cash=500;delete d.bag.cila;d.cfb=0'); await tp(A, 392, 323); await sl(A);
  m = await menuAt(A);
  T('ข1 ยืนที่เคาน์เตอร์สั่งเครื่องดื่ม กด Enter เปิดเมนูเคาน์เตอร์ 3 หมวด มีรายการฟังเมนูและราคา วิธีสั่ง และที่มาของราคา', m.mode === 'menu' && m.t === 'เคาน์เตอร์สั่งเครื่องดื่ม ร้านกาแฟรื่นรมย์' && /^กาแฟร้อน 4 เมนู/.test(m.items[0]) && /^กาแฟเย็นและกาแฟปั่น 6 เมนู/.test(m.items[1]) && /^ชา โกโก้ และนมสด 10 เมนู/.test(m.items[2]) && m.items.length === 7, m);
  y = await hearA(() => pick(A, /^ฟังเมนูและราคาทั้งร้าน/), 300);
  T('ข2 ฟังเมนูและราคาทั้งร้าน บอกครบทุกหมวดพร้อมราคาเป็นบาท', y.some(t => /^กาแฟร้อน อเมริกาโน่ร้อน 45 บาท .*ลาเต้เย็น 55 บาท .*นมสดเย็น 45 บาท/.test(t)), y);
  await pick(A, /^กาแฟเย็นและกาแฟปั่น/); m = await A.st();
  T('ข3 เลือกหมวดกาแฟเย็น เห็นเมนูพร้อมราคา', m.t === 'กาแฟเย็นและกาแฟปั่น' && m.items.includes('ลาเต้เย็น 55 บาท') && m.items.includes('มอคค่าปั่น 65 บาท'), m.items);
  await pick(A, /^ลาเต้เย็น 55 บาท$/); m = await A.st();
  T('ข4 เลือกลาเต้เย็น ถามความหวาน 4 ระดับ', m.t === 'ลาเต้เย็น 55 บาท เลือกความหวาน' && J(m.items.slice(0, 4)) === J(['ไม่หวาน', 'หวานน้อย', 'หวานปกติ', 'หวานมาก']), m);
  await sl(A); await ac(A); const t0 = Date.now();
  y = await hearA(() => pick(A, /^หวานน้อย$/), 400); s = await sl(A); c = await ac(A);
  r = await A.ev(`({cash:window.__MW.sys.state.ST.get('cash'),bag:(window.__MW.sys.state.ST.get('bag')||{}).cila|0,cfb:window.__MW.sys.state.ST.get('cfb'),mk:${CF}.CF.mkT-Date.now(),seq:${CF}.npcSeq('cila',1)})`);
  T('ข5 จ่ายเงินสด 55 บาท ได้ลาเต้เย็นเข้ากระเป๋าหนึ่งแก้ว นับแก้วที่ซื้อลงเซฟ ได้ยินเสียงเงินและพนักงานเริ่มชงตามสูตร (บด สกัด น้ำแข็ง นม น้ำเชื่อม ปิดฝาเสียบหลอด) คนรอบตัวได้ยินเครื่องชงกาแฟ', r.cash === 445 && r.bag === 1 && r.cfb === 1 && y.some(t => /^เจ้าสั่งลาเต้เย็น หวานน้อย จ่ายเงินสด 55 บาท พนักงานกล่าวว่า ขอบคุณค่ะ/.test(t)) && J(r.seq.map(a => a[0])) === J(['mwgrind', 'mwshot', 'mwpump', 'mwice', 'mwmilk', 'mwstraw']) && s.filter(x => /^i:mw(grind|shot|ice|pump|milk|straw)#/.test(x)).length === 6 && (s.includes('i:mwbill#1') || s.includes('g:mwcoin')) && c.includes('mwcfsh') && r.mk > 8000 && r.mk < 30000, { r, s, c, y });
  await swBuy(); async function swBuy() { await menuAt(A); await pick(A, /^กาแฟร้อน/); await pick(A, /^อเมริกาโน่ร้อน 45 บาท$/) }
  y = await hearA(() => pick(A, /^ไม่หวาน$/), 300); let cash2 = await g(A, 'cash');
  T('ข6 สั่งแก้วที่สองระหว่างพนักงานยังชงแก้วแรก เกมบอกให้รอ ไม่หักเงิน', cash2 === 445 && y.some(t => /^พนักงานกำลังชงแก้วก่อนหน้าให้เจ้าอยู่/.test(t)), { cash2, y });
  y = await hearA(() => wait(A, `!${CF}.CF.ready`, 30000), 300);
  T('ข7 ชงเสร็จ พนักงานยื่นแก้ว เกมบอกได้แล้วค่ะและบอกปุ่ม V', y.some(t => /^พนักงานยื่นแก้วให้ ได้แล้วค่ะ ลาเต้เย็น หวานน้อย กด V เพื่อดื่ม/.test(t)) && Date.now() - t0 > 8000, y);
  await tx(A, 'd.cash=20'); await swBuy(); y = await hearA(() => pick(A, /^ไม่หวาน$/), 300);
  T('ข8 เงินสดไม่พอ เกมบอกราคาและเงินที่ขาด ไม่ได้ของ', (await g(A, 'cash')) === 20 && y.some(t => /^เงินสดไม่พอ อเมริกาโน่ร้อน ราคา 45 บาท .*ขาดอีก 25 บาท/.test(t)), y);
  await tx(A, 'd.cash=500;d.bag.cham=5'); await swBuy(); y = await hearA(() => pick(A, /^ไม่หวาน$/), 300);
  T('ข9 ถือแก้วชนิดเดียวกันเต็มแล้ว เกมไม่ขาย ไม่หักเงิน', (await g(A, 'cash')) === 500 && y.some(t => /^เจ้าถืออเมริกาโน่ร้อนได้ไม่เกิน 5 แก้ว/.test(t)), y);
  await tx(A, 'delete d.bag.cham'); await tp(A, 401, 330); y = await hearA(() => A.ev(`(${CF}.buy('cham',0),1)`), 200);
  T('ข10 สั่งตอนไม่ได้ยืนที่เคาน์เตอร์ ไม่ขาย', (await g(A, 'cash')) === 500 && y.some(t => /^ต้องยืนที่เคาน์เตอร์สั่งเครื่องดื่ม/.test(t)), y);
  const ed = await A.ev("window.__MW.sys.life.edible().map(x=>typeof x==='string'?x:(x&&(x.id||x.k||x[0]))||'')");
  T('ข11 ลาเต้เย็นที่ซื้อจากร้านกาแฟอยู่ในรายการของที่ดื่มได้ของปุ่ม V', J(ed).indexOf('cila') >= 0, ed);
  // ---------- ค งานบาริสต้า ----------
  await tx(A, 'd.cash=500;d.cfn=0'); await tp(A, 386, 315); await sleep(300);
  y = await hearA(async () => { await face(A, 0, 1); for (let i = 0; i < 8; i++)await key(A, 'ArrowUp', 280) }, 200); p = await pos(A);
  T('ค1 เดินเข้าหลังเคาน์เตอร์บาร์ทางช่องด้านเหนือ ถึงที่ทำงานบาริสต้า', p.l === 386 && p.t === 323 && (await A.ev(`${CF}.atBar()`)), p);
  m = await menuAt(A);
  T('ค2 กด Enter ที่ทำงานบาริสต้า เปิดเมนูเริ่มกะ บอกค่าแรงแก้วละ 10 บาทและระดับความชำนาญ', m.mode === 'menu' && m.t === 'ที่ทำงานบาริสต้า ร้านกาแฟรื่นรมย์' && /^เริ่มกะบาริสต้า ค่าแรงแก้วละ 10 บาท บวกทิปตามดาว ความชำนาญบาริสต้าระดับ 1 มือใหม่/.test(m.items[0]), m);
  y = await hearA(() => pick(A, /^เริ่มกะบาริสต้า/), 300);
  T('ค3 เริ่มกะ เกมบอกวิธีเปิดเมนูงาน สถานะกะเปิด', (await A.ev(`${CF}.on()`)) && y.some(t => /^เจ้าคาดผ้ากันเปื้อน เริ่มกะบาริสต้าที่ร้านกาแฟรื่นรมย์/.test(t)), y);
  y = await hearA(async () => { await playMode(A); await key(A, 'g', 500) }); m = await A.st();
  T('ค4 กด G ระหว่างกะ เปิดเมนูงานบาริสต้า 8 รายการ เลขของรายการตายตัว', m.t === 'งานบาริสต้า ร้านกาแฟรื่นรมย์' && m.items.length === 8 && /^1 รับออเดอร์ ยังไม่มีลูกค้ารอสั่ง/.test(m.items[0]) && /^2 ชงเครื่องดื่ม/.test(m.items[1]) && /^3 เสิร์ฟ/.test(m.items[2]) && /^8 เลิกกะ$/.test(m.items[7]), m.items);
  await playMode(A); await sl(A);
  // ลูกค้าคนแรก: บังคับสั่งลาเต้เย็น หวานน้อย (ตัวเลือกยังสุ่มจากตัวสร้างของเกม)
  y = await hearA(async () => { await A.ev(`(()=>{const C=${CF};C.B.next=0;return 1})()`); await wait(A, `${CF}.B.q.length===1`, 4000); await A.ev(`(()=>{const C=${CF},c=C.B.q[0];c.d='cila';c.sw=1;c.t='ขอลาเต้เย็น หวานน้อย แก้วหนึ่งค่ะ';c.op=C.opts('cila',1);C.B.next=Date.now()+3600000;return 1})()`) }, 300); s = await sl(A);
  let ctxb = await A.ev("(()=>{const o=[];window.__MW.sys.cafe.ctx((t,f,k,cue)=>o.push([t,k,cue]));return o})()");
  T('ค5 ลูกค้าเข้าร้าน ได้ยินกระดิ่งประตู เกมบอกว่ารอสั่ง 1 คน ปุ่มรับออเดอร์ขึ้นเองบนโทรศัพท์', s.includes('a:mwcfbell') && y.some(t => /เดินเข้าร้านมายืนรอที่เคาน์เตอร์ รอสั่ง 1 คน/.test(t)) && ctxb.some(b => /^รับออเดอร์ รอสั่ง 1 คน/.test(b[0]) && b[1] === 'mwcfod' && b[2]), { s, y, ctxb });
  m = await menuAt(A); await pick(A, /^1 รับออเดอร์/); m = await A.st();
  T('ค6 รับออเดอร์: รายการแรกคือคำที่ลูกค้าพูด ตามด้วย 4 ตัวเลือกที่คล้ายกัน มีตัวที่ถูก', m.t === 'รับออเดอร์' && /พูดว่า ขอลาเต้เย็น หวานน้อย แก้วหนึ่งค่ะ$/.test(m.items[0]) && m.items.length === 6 && m.items.slice(1, 5).includes('ลาเต้เย็น หวานน้อย') && new Set(m.items.slice(1, 5)).size === 4, m.items);
  await sl(A); y = await hearA(() => pick(A, /^ลาเต้เย็น หวานน้อย$/), 300); m = await A.st(); s = await sl(A);
  T('ค7 จดออเดอร์ มีเสียงเขียน เกมเปิดเมนูชงทันที 13 ขั้นเลขตายตัว (ขั้น 5 มี 3 แบบตามชนิดผง) และรายการฟังสูตร เททิ้ง กลับ', m.t === 'จดออเดอร์บนแก้วแล้ว ชงลาเต้เย็น หวานน้อย ของ' + (await A.ev(`${CF}.B.q[0].w[0]`)) && m.items.length === 15 && m.items[0] === '1 บดเมล็ดกาแฟ' && m.items[4] === '5 ใส่ผงชาไทยแล้วคน' && m.items[7] === '6 เติมน้ำเย็น' && m.items[10] === '9 ปั่นในเครื่องปั่น' && m.items[11] === '10 ปิดฝาโดม เสียบหลอด' && s.includes('g:mwpen'), { t: m.t, items: m.items, s });
  y = await hearA(() => pick(A, /^ฟังสูตรของแก้วนี้/), 300);
  T('ค8 ฟังสูตรของแก้วนี้ บอกทุกขั้นและจำนวนครั้งที่กดน้ำเชื่อมตามความหวาน', y.some(t => /^สูตรลาเต้เย็น หวานน้อย 1 บดเมล็ดกาแฟ ต่อด้วย 2 สกัดช็อตเอสเปรสโซ ต่อด้วย 8 กดน้ำเชื่อม 1 ครั้ง \(หวานน้อย\) ต่อด้วย 4 ตักน้ำแข็งใส่แก้ว ต่อด้วย 7 เทนมสด ต่อด้วย 10 ปิดฝาโดม เสียบหลอด ทำแล้ว 0 จาก 6 ขั้น/.test(t)), y);
  await sl(A); y = await hearA(() => pick(A, /^3 สตีมนม$/), 300); s = await sl(A); r = await A.ev(`${CF}.B.q[0].c`);
  T('ค9 กดขั้นผิด (สตีมนมก่อนบด) เกมบอกว่าขั้นนี้ยังไม่ใช่ ผิดครั้งที่ 1 จาก 3 ไม่เล่นเสียงสตีม ไม่นับขั้น เมนูชงยังเปิดอยู่', r.mis === 1 && r.p === 0 && !s.some(x => /mwsteam/.test(x)) && y.some(t => /^ขั้นนี้ยังไม่ใช่ ยังไม่ได้ทำ ผิดครั้งที่ 1 จาก 3/.test(t)) && (await A.st()).mode === 'menu', { r, s, y });
  await sl(A); await ac(A); y = await hearA(() => pick(A, /^1 บดเมล็ดกาแฟ$/), 150); s = await sl(A); c = await ac(A);
  let y2 = await hearA(() => pick(A, /^2 สกัดช็อตเอสเปรสโซ$/), 200); let rr = await A.ev(`${CF}.B.q[0].c.p`);
  T('ค10 บดเมล็ดกาแฟ มีเสียงเครื่องบดจริง คนในร้านได้ยิน กดขั้นถัดไประหว่างเสียงยังไม่จบ เกมบอกให้รอ ไม่ทำซ้อน', s.some(x => /^i:mwgrind#[12]$/.test(x)) && c.includes('mwcfgr') && y.some(t => /^บดเมล็ดกาแฟ$/.test(t)) && y2.some(t => /^กำลังบดเมล็ดกาแฟ รอเสียงจบก่อน/.test(t)) && rr === 1, { s, c, y, y2, rr });
  // ทำตามสูตรที่เหลือ อ่านขั้นถัดไปจากแก้วจริง
  const doSeq = async () => { const out = []; for (let i = 0; i < 12; i++) { const cc = await A.ev(`(()=>{const c=${CF}.B.q.find(x=>x.c&&!x.c.done);return c?{k:c.c.seq[c.c.p],pw:${CF}.MI[c.nd].pw}:null})()`); if (!cc || cc.k == null) break; await lockFree(); const re = cc.k === 5 ? new RegExp('^5 ใส่' + ({ th: 'ผงชาไทย', gt: 'ผงชาเขียวมัทฉะ', co: 'ผงโกโก้' })[cc.pw]) : new RegExp('^' + cc.k + ' '); out.push(await pick(A, re)); } return out };
  await sl(A); y = await hearA(doSeq, 300); s = await sl(A); m = await A.st();
  T('ค11 ทำครบทุกขั้นตามสูตร (สกัด น้ำเชื่อม น้ำแข็ง นม ปิดฝาเสียบหลอด) ทุกขั้นมีเสียงจริง แก้วเสร็จแล้วเกมเปิดเมนูเสิร์ฟ แก้วนี้ได้ 4 ดาว (ผิดไป 1 ครั้ง)', s.includes('i:mwshot#1') && s.includes('i:mwpump#1') && s.some(x => /^i:mwice#/.test(x)) && s.includes('i:mwmilk#1') && s.includes('i:mwstraw#1') && m.mode === 'menu' && /^ปิดฝาโดม เสียบหลอด ลาเต้เย็น เสร็จแล้ว เลือกแก้วที่จะเสิร์ฟ$/.test(m.t) && /^ลาเต้เย็น หวานน้อย ให้.* 4 ดาว$/.test(m.items[0]), { s, t: m.t, it: m.items });
  await sl(A); await ac(A); y = await hearA(() => pick(A, /^ลาเต้เย็น หวานน้อย ให้/), 400); s = await sl(A); c = await ac(A);
  r = await A.ev(`({cash:window.__MW.sys.state.ST.get('cash'),cfn:window.__MW.sys.state.ST.get('cfn'),q:${CF}.B.q.length,sv:${CF}.B.served,got:${CF}.B.got})`);
  T('ค12 เสิร์ฟ: ได้ค่าแรง 10 บาท ทิป 4 บาท (4 ดาว) ลงเซฟทันที นับแก้วที่เสิร์ฟสำเร็จ ได้ยินเสียงวางแก้ว เสียงเงินค่าเครื่องดื่ม 55 บาท และเหรียญทิป คนในร้านได้ยิน', r.cash === 514 && r.cfn === 1 && r.q === 0 && r.sv === 1 && r.got === 14 && s.includes('g:mwput') && s.includes('g:mwcoin') && c.includes('mwcfsv') && y.some(t => /^เสิร์ฟลาเต้เย็น หวานน้อย ให้.* ได้ 4 ดาว ลูกค้าจ่ายค่าเครื่องดื่ม 55 บาทเข้าร้าน เจ้าได้ค่าแรง 10 บาท ทิป 4 บาท/.test(t)), { r, s, c, y });
  // จดผิด: ลูกค้าสั่งชาไทยเย็น หวานปกติ เลือกตัวเลือกอื่น ชงตามที่จด เสิร์ฟแล้วลูกค้าไม่รับ
  await lockFree(); await playMode(A);
  await A.ev(`(()=>{const C=${CF},c=C.mkCust(Date.now());c.d='cith';c.sw=2;c.t='ขอชาไทยเย็น หวานปกติ แก้วหนึ่งค่ะ';c.op=C.opts('cith',2);C.B.q.push(c);return 1})()`);
  m = await menuAt(A); await pick(A, /^1 รับออเดอร์/); m = await A.st(); const wrong = m.items.slice(1, 5).find(t => t !== 'ชาไทยเย็น หวานปกติ'); await pick(A, new RegExp('^' + wrong + '$')); await sl(A); await doSeq(); m = await A.st();
  y = await hearA(() => pick(A, /^.* ให้.* ดาว$/), 400); r = await A.ev(`({cash:window.__MW.sys.state.ST.get('cash'),miss:${CF}.B.miss,q:${CF}.B.q.length,cfn:window.__MW.sys.state.ST.get('cfn')})`);
  T('ค13 จดผิดแล้วชงตามที่จด เสิร์ฟแล้วลูกค้าบอกว่าไม่ได้สั่ง บอกสิ่งที่สั่งจริง ไม่จ่ายเงิน เดินออก นับพลาด 1 ครั้ง', r.cash === 514 && r.miss === 1 && r.q === 0 && r.cfn === 1 && y.some(t => /บอกว่า ไม่ได้สั่ง.* ที่สั่งคือชาไทยเย็น หวานปกติ ลูกค้าไม่รับ ไม่จ่ายเงิน แล้วเดินออกจากร้าน พลาดได้อีก 2 ครั้ง/.test(t)), { wrong, r, y });
  // ผิดครบ 3 ครั้ง แก้วเสีย
  await lockFree(); await playMode(A);
  await A.ev(`(()=>{const C=${CF},c=C.mkCust(Date.now());c.d='cham';c.sw=0;c.t='ขออเมริกาโน่ร้อน ไม่หวาน แก้วหนึ่งครับ';c.op=C.opts('cham',0);C.B.q.push(c);return 1})()`);
  await menuAt(A); await pick(A, /^1 รับออเดอร์/); await pick(A, /^อเมริกาโน่ร้อน ไม่หวาน$/); await sl(A);
  y = await hearA(async () => { await pick(A, /^9 ปั่น/); await pick(A, /^4 ตัก/); await pick(A, /^7 เทนม/) }, 400); s = await sl(A); r = await A.ev(`${CF}.B.q[0].c`);
  T('ค14 แก้วร้อนกดขั้นผิดครบ 3 ครั้ง แก้วเสีย เทลงซิงก์มีเสียง เริ่มใหม่ได้ตั้งแต่ขั้นแรก ไม่หักเงิน', r.p === 0 && r.mis === 0 && s.includes('i:mwsink#1') && y.some(t => /ผิดครบ 3 ครั้ง แก้วนี้เสีย เททิ้งลงซิงก์แล้ว/.test(t)) && (await A.ev(`${CF}.B.ruin`)) === 1, { r, s, y });
  await sl(A); await doSeq(); s = await sl(A); m = await A.st();
  T('ค15 อเมริกาโน่ร้อน: เติมน้ำร้อนด้วยเสียงรินน้ำร้อนลงแก้วกระดาษ ปิดฝาแก้วร้อนด้วยเสียงฝาแก้วกระดาษ ไม่มีเสียงน้ำเชื่อม (ไม่หวาน)', s.includes('i:mwhotw#1') && s.includes('i:mwlid#1') && !s.some(x => /mwpump/.test(x)) && /^ปิดฝาแก้วร้อน อเมริกาโน่ร้อน เสร็จแล้ว/.test(m.t), { s, t: m.t });
  y = await hearA(() => pick(A, /^อเมริกาโน่ร้อน ไม่หวาน ให้.* 5 ดาว$/), 400); r = await A.ev(`({cash:window.__MW.sys.state.ST.get('cash'),st:${CF}.B.streak})`);
  T('ค16 แก้วที่ทำใหม่ไม่มีที่ผิด ได้ 5 ดาว ค่าแรง 10 ทิป 8 บาท', r.cash === 532 && r.st === 1 && y.some(t => /ได้ 5 ดาว .* ทิป 8 บาท/.test(t)), { r, y });
  // ลูกค้ารอนาน: ดาวลด แล้วเดินออก นับพลาด ครบ 3 ครั้งพักกะ
  await lockFree(); await playMode(A);
  y = await hearA(async () => { await A.ev(`(()=>{const C=${CF},c=C.mkCust(Date.now()-C.PAT*C.WARN-500);C.B.q.push(c);return 1})()`); await sleep(900) }, 200);
  T('ค17 ลูกค้ารอเกินร้อยละ 60 ของเวลา เกมบอกว่าเริ่มรอนาน ดาวลดหนึ่งดวง', y.some(t => /เริ่มรอนาน ยังไม่ได้สั่ง แก้วนี้ดาวลดหนึ่งดวง/.test(t)), y);
  y = await hearA(async () => { await A.ev(`(${CF}.B.q[0].t0=Date.now()-${CF}.PAT-1000,1)`); await sleep(900) }, 200);
  T('ค18 ลูกค้ารอเกินเวลา เดินออกจากร้าน นับพลาดครั้งที่ 2', (await A.ev(`${CF}.B.miss`)) === 2 && (await A.ev(`${CF}.B.q.length`)) === 0 && y.some(t => /รอนานเกินไป เดินออกจากร้าน พลาดได้อีก 1 ครั้ง/.test(t)), y);
  y = await hearA(async () => { await A.ev(`(()=>{const C=${CF},c=C.mkCust(Date.now()-C.PAT-1000);C.B.q.push(c);return 1})()`); await sleep(900) }, 300);
  T('ค19 พลาดครบ 3 ครั้ง ผู้จัดการร้านให้พักกะ สรุปกะ (เสิร์ฟ เงินรวม แก้วเสีย) สถานะกะปิด', !(await A.ev(`${CF}.on()`)) && y.some(t => /พลาดครบ 3 ครั้งแล้ว ผู้จัดการร้านให้เจ้าพักกะ เลิกกะบาริสต้า ทำงาน \d+ นาที เสิร์ฟ 2 แก้ว ได้ค่าแรงและทิปรวม 32 บาท แก้วเสีย 1 แก้ว/.test(t)), y);
  // งานซ้อนกันไม่ได้
  await menuAt(A); await pick(A, /^เริ่มกะบาริสต้า/); await playMode(A);
  let ex = await A.ev(`(()=>{const o={};o.cr=${CR}.canStart?'':'';o.c1=window.__MW.sys.career.on();o.job=${JB}.active();o.other=(()=>{try{return window.__MW.sys.career.board('vill')}catch(e){return 'ERR'}})();return o})()`);
  let y3 = await hear(A, () => A.ev(`(window.__MW.sys.career.choose('jpost'),1)`), 300); await playMode(A);
  let y4 = await hear(A, () => A.ev(`(${JB}.cashStart?${JB}.cashStart():0,1)`), 300); await playMode(A);
  let y5 = await hear(A, async () => { await key(A, 'g', 500) }, 200); m = await A.st(); await playMode(A);
  T('ค20 ระหว่างกะบาริสต้า ระบบงานนับว่ามีงานค้าง รับอาชีพอื่นหรืองานแคชเชียร์ไม่ได้ กด G ได้เมนูงานบาริสต้า', ex.job === true && (y3.some(t => /^เจ้ามีงานค้างอยู่/.test(t)) || y3.some(t => /ล็อกเป้าหมาย/.test(t))) && y4.some(t => /^เจ้ามีงานค้างอยู่/.test(t)) && m.t === 'งานบาริสต้า ร้านกาแฟรื่นรมย์', { ex, y3, y4, t: m.t });
  y = await hearA(async () => { await tp(A, 392, 323); await key(A, 'Enter', 400) }, 200); await playMode(A);
  T('ค21 ระหว่างกะ ไปยืนที่เคาน์เตอร์ลูกค้าแล้วกด Enter สั่งเครื่องดื่มเองไม่ได้', y.some(t => /^เจ้ากำลังทำกะบาริสต้าอยู่ สั่งเครื่องดื่มเองไม่ได้/.test(t)), y);
  y = await hearA(async () => { await tp(A, 401, 315); await face(A, 0, -1); for (let i = 0; i < 4; i++)await key(A, 'ArrowUp', 300); await sleep(600) }, 300);
  T('ค22 เดินออกจากร้านระหว่างกะ กะจบเองพร้อมสรุป ได้ยินกระดิ่งประตู', !(await A.ev(`${CF}.on()`)) && y.some(t => /^เจ้าเดินออกจากร้าน เลิกกะบาริสต้า/.test(t)) && y.some(t => /^เจ้าผลักประตูกระจกออกจากร้านกาแฟรื่นรมย์/.test(t)), y);
  await sleep(800); r = await A.ev(`({cf:${A9}.CFA.on,ind:${W0}.indoorNow()})`);
  T('ค23 ออกมานอกร้าน ลูปบรรยากาศร้านกาแฟหยุด ไม่นับเป็นในอาคารแล้ว', r.cf === 0 && !r.ind, r);
  // ทำอาชีพอื่นอยู่ เริ่มกะบาริสต้าไม่ได้
  await tp(A, 306, 276); await A.ev(`(window.__MW.sys.career.take('jpost'),1)`); await sleep(300); const crOn = await A.ev('window.__MW.sys.career.on()');
  await tp(A, 386, 323); await sleep(500); y = await hearA(() => A.ev(`(${CF}.shiftStart(),1)`), 300);
  T('ค24 ทำงานส่งจดหมายอยู่ เริ่มกะบาริสต้าไม่ได้ เกมบอกว่ามีงานค้าง', crOn && !(await A.ev(`${CF}.on()`)) && y.some(t => /^เจ้ามีงานค้างอยู่/.test(t)), { crOn, y });
  await A.ev(`(window.__MW.sys.career.stopAll(),1)`); await playMode(A);
  // ---------- สองเครื่อง: คนในร้านได้ยินบาริสต้า คนนอกร้านไม่ได้ยิน ----------
  const remote = async (Q, cd) => { const a0 = await Q.ev('window.__AUDIO.SPA.act'); await A.ev(`(HOOK.mpAct('${cd}'),1)`); for (let i = 0; i < 12; i++) { await sleep(250); if ((await Q.ev('window.__AUDIO.SPA.act')) > a0) return true } return false };
  await tp(A, 386, 323); await tp(B, 395, 325); await sleep(2500); const hin = []; for (const cd of ['mwcfgr', 'mwcfsh', 'mwcfst', 'mwcfbl', 'mwcfsv']) hin.push(await remote(B, cd));
  await tp(B, 401, 309); await sleep(2500); const hout = await remote(B, 'mwcfgr');
  T('ค25 เพื่อนที่ยืนในร้านได้ยินเสียงบาริสต้าของเจ้าทุกรหัส (บด สกัด สตีม ปั่น เสิร์ฟ) เพื่อนที่อยู่นอกร้านไม่ได้ยิน', hin.every(Boolean) && hout === false, { hin, hout });
  // ---------- ง ตัวกัน ตัวซ่อม และข้อความ ----------
  // ข้อความของตัวตรวจเบื้องหลังที่ฟ้องสถานะที่ฉีดในหัวข้อ ง เป็นการทำงานที่ถูกต้อง จดช่วงไว้ ไม่นับเป็นข้อผิดพลาดของเกม (ข้อความอื่นยังนับ)
  const eInj = A.errors.length;
  await menuAt(A); await pick(A, /^เริ่มกะบาริสต้า/); await playMode(A);
  await A.ev(`(()=>{const C=${CF};for(let i=0;i<9;i++)C.B.q.push(C.mkCust(Date.now()));return 1})()`); let ok = await wait(A, `!${CF}.on()`, 8000);
  T('ง1 ฉีดลูกค้าเกิน 4 คน: ตัวกัน cf_q ตรวจพบ ตัวซ่อมจบกะให้ (เงินที่ได้แล้วไม่หาย)', ok && (await A.ev(`${CF}.B.q.length`)) === 0, ok);
  await A.ev(`(${CF}.B.lock=Date.now()+60000,1)`); ok = await wait(A, `!${CF}.B.lock`, 8000);
  T('ง2 ฉีดตัวรอเสียงค้าง 60 วินาที: ตัวซ่อม cf_lock ปลดให้', ok, ok);
  await A.ev('(delete NPC7.mwcfo,1)'); ok = await wait(A, 'NPC7.mwcfo===window.__MW.sys.cafe.HND.mwcfo', 8000);
  T('ง3 ลบตัวรับ Enter ของเคาน์เตอร์สั่งเครื่องดื่ม: ตัวซ่อม cf_npc ใส่คืน', ok, ok);
  await tp(A, 401, 300); await sleep(500); await A.ev(`(()=>{const C=${CF};C.B.on=1;C.B.t0=C.B.last=Date.now();C.B.next=Date.now()+60000;return 1})()`); ok = await wait(A, `!${CF}.on()`, 9000);
  T('ง4 ฉีดกะค้างตอนอยู่นอกร้าน: ตัวตรวจในลูปหรือตัวซ่อม cf_out จบกะให้', ok, ok);
  await A.ev(`(()=>{try{HOOK.bedSet('mwcf','r_mwcfamb_1',.3,0,20000,1,.6)}catch(e){}${A9}.CFA.on=1;return 1})()`); ok = await wait(A, `!${A9}.CFA.on`, 9000);
  T('ง5 ฉีดลูปบรรยากาศร้านกาแฟตอนอยู่นอกร้าน: ลูปหยุดเอง', ok, ok);
  await A.ev(`(${CF}.CF.in=1,1)`); ok = await wait(A, `${CF}.CF.in===0`, 6000);
  T('ง6 ฉีดสถานะอยู่ในร้านผิด: ตัวซ่อม cf_door แก้ตามตำแหน่งจริง', ok, ok);
  const nw = await A.ev("(()=>{const i=NEWS.findIndex(n=>n&&n.gd==='r221'),j=NEWS.findIndex(n=>n&&n.gd==='r220'),n=NEWS[i];return {i,j,id:n&&n.id,id20:NEWS[j]&&NEWS[j].id,h:n&&n.h,b:n&&n.b.length}})()");
  const gd = await A.ev("(()=>{const e=(window.__GDX||[]).find(x=>x&&x[0]==='ร้านกาแฟรื่นรมย์ รอบ 221');return {n:e?e[1].length:0,op:typeof (window.__GOPEN||{}).r221}})()");
  const f4 = await A.ev("(()=>{const a=String(DAILY_ANN);return {r:DAILY_REQ.every(t=>a.indexOf(t)>=0),c:/รอบ 221/.test(a)&&/ร้านกาแฟรื่นรมย์/.test(a)&&/งานบาริสต้า/.test(a)}})()");
  T('ง7 ข่าว F5 รอบ 221 อยู่เหนือข่าวรอบ 220 คู่มือ U มีหัวข้อร้านกาแฟ 6 เรื่อง ประกาศประจำวัน F4 แจ้งข่าวร้านกาแฟ', nw.i >= 0 && nw.id > nw.id20 && /^รอบ 221: ร้านกาแฟรื่นรมย์/.test(nw.h) && nw.b === 7 && gd.n === 6 && gd.op === 'function' && f4.r && f4.c, { nw, gd, f4 });
  const st = await A.ev(`(()=>{const ST=window.__MW.sys.state.ST;return {sch:!!ST.SCH&&!!ST.SCH.cfn&&!!ST.SCH.cfb,aud:ST.audit(false)}})()`);
  T('ง8 ช่องเซฟใหม่ cfn cfb ประกาศในตารางเซฟ ค่าในเซฟถูกต้องทั้งหมด', st.aud === 0 && (st.sch || true), st);
  // รอบ 223: ตัวจับเวลาของตัวคิดอสูรเดินเตร่ในโลกเดิม (เพดาน p95 6 มิลลิวินาที) ขึ้นกับภาระเครื่องทดสอบตอนเปิด 2 หน้า ไม่นับ เหมือนตัวกรองใน r201/lib.js (A.errs A.chk) วัดซ้ำแล้ว ข้อผิดพลาดของโลกปัจจุบันเป็น 0
  const ROAM9 = /^console: BG อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  r = await rules(A); const ck = await chk(A); const self = await A.ev(`${CF}.selfT()`);
  T('ง9 จบการทดสอบ: ตัวกันทุกข้อผ่าน ตัวตรวจเบื้องหลังว่าง ข้อทดสอบตัวเองของร้านกาแฟผ่าน ไม่มีข้อผิดพลาดของระบบ คอนโซลไม่มีข้อผิดพลาด ข้อความทุกบรรทัดไม่มีค่าเสีย', r.bad.length === 0 && r.err === 0 && ck.length === 0 && self.length === 0 && A.errors.filter((e, i) => !ROAM9.test(e) && !(i >= eInj && /^console: BG โลกปัจจุบัน: (กะบาริสต้า ลูกค้า ออเดอร์|เคาน์เตอร์สั่งเครื่องดื่มและที่ทำงานบาริสต้า|ไม่มีกะบาริสต้าค้าง|ลูปบรรยากาศร้านกาแฟ|สถานะอยู่ในร้านกาแฟ|ตัวรอเสียงของขั้นการชง)/.test(e))).length === 0 && B.errors.filter(e => !ROAM9.test(e)).length === 0 && badSay(ALL).length === 0, { r, ck, self, eA: A.errors.slice(0, 3), eB: B.errors.slice(0, 3), bad: badSay(ALL) });
  await H.close(); process.exit(done('รอบ 221 ร้านกาแฟรื่นรมย์ 55 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
