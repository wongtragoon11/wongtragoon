// รอบ 201: กิจการของผู้เล่น จดทะเบียน วางของ ตั้งราคา ผู้เล่นอื่นซื้อ ซื้อชนกัน เจ้าของออฟไลน์ อาบน้ำ เน็ตสะดุด เซิร์ฟเวอร์ปฏิเสธ รายการค้าง ปิดกิจการ (ทดสอบเท่านั้น)
const { mk, wrap, sleep, T, done, X0, Y0 } = require('./lib');
(async () => {
  const H = await mk(process.argv[2]); const hub = H.hub;
  const GUILD = [X0 + 250, Y0 + 319], MKT = [X0 + 252, Y0 + 343];
  const A = wrap(await H.client('ทดสอบแม่ค้า', 'own@test.x')), B = wrap(await H.client('ทดสอบลูกค้า', 'buy@test.x')), C = wrap(await H.client('ทดสอบลูกค้าสอง', 'buy2@test.x'));
  for (const X of [A, B, C]) await X.focus();
  const uid = async X => X.ev("HOOK.vc().MP.auth.currentUser.uid");
  const ua = await uid(A), ub = await uid(B), uc = await uid(C);
  const list = () => hub.getAt('mapchat/rjbiz/' + ua);
  const cnt = (key) => hub.getAt('bossdmg/' + key);
  const ent = async X => { await X.press('enter', 350); const s = await X.st(); if (s.mode === 'menu' && /^ตรงนี้มีหลายอย่าง/.test(String(s.t))) { const i = s.items.findIndex(t => /^คุยกับ/.test(t)); await X.ev(`(mn.i=${i},1)`); await X.press('enter', 350) } };
  const openMkt = async X => { await X.play(); await X.idle(); await X.ev('(window.__RJ200.BZ.mk=null,1)'); await X.tp(MKT[0], MKT[1]); await ent(X); for (let i = 0; i < 40; i++) { const s = await X.st(); if (s.mode === 'menu' && s.rj === 'bzk') return s; await sleep(150) } return await X.st() };
  const openShop = async (X, re) => { const s = await openMkt(X); const i = (s.items || []).findIndex(t => re.test(t)); if (i < 0) return { fail: 'ไม่เจอกิจการ', s }; await X.idle(); await X.ev(`(mn.i=${i},1)`); await X.press('enter', 300); for (let k = 0; k < 40; k++) { const q = await X.st(); if (q.rj === 'bzv') return q; await sleep(150) } return await X.st() };
  const guild = async X => { await X.play(); await X.idle(); await X.tp(GUILD[0], GUILD[1]); await ent(X); return X.st() };
  // ---------- ยังไม่ขึ้นทะเบียนราษฎร์ ----------
  await A.ev('(window.__RJ200.T.D(),1)');
  let t0 = await A.mark(); let s = await guild(A); let sy = await A.says(t0);
  T('ยังไม่ขึ้นทะเบียนราษฎร์ เปิดกิจการไม่ได้', s.mode === 'play' && sy.some(x => /ขึ้นทะเบียนราษฎร์ที่ศาลาทะเบียนราษฎร์ก่อน/.test(x)), sy);
  t0 = await A.mark(); await A.tp(MKT[0], MKT[1]); await ent(A); sy = await A.says(t0); T('ยังไม่ขึ้นทะเบียนราษฎร์ เข้าลานกิจการไม่ได้', sy.some(x => /ขึ้นทะเบียนราษฎร์/.test(x)), sy);
  // ---------- จดทะเบียน ----------
  await A.ev('(S.rj200.reg=1,S.rj200.cash=100,1)'); s = await guild(A);
  T('สมาคมการค้า: เมนู 3 ข้อ', s.mode === 'menu' && s.items.length === 3 && /จดทะเบียนเปิดกิจการของเจ้า ค่าธรรมเนียม 150 อีแปะ เงินที่มี 100/.test(s.items[0]), s.items);
  t0 = await A.mark(); await A.press('enter', 250); sy = await A.says(t0); T('เงินไม่พอค่าธรรมเนียม', sy.some(x => /เงินไม่พอค่าธรรมเนียม/.test(x)) && (await A.rj()).biz === null, sy);
  await A.ev('(S.rj200.cash=500,1)'); s = await guild(A); await A.press('enter', 250); s = await A.st();
  T('เลือกประเภทกิจการ 4 ประเภทกับปุ่มกลับ', s.items.length === 5 && /^ร้านอาหารและของกิน วางขายได้ ปลาย่างไม้ไผ่ ท้อเชื่อม ปลาแม่น้ำ ลูกท้อ$/.test(s.items[0]) && /รอบอาบน้ำสมุนไพร/.test(s.items[3]), s.items);
  await A.press('enter', 250); T('ถามชื่อกิจการ', (await A.ev('mode')) === 'input');
  t0 = await A.mark(); await A.type('ก'); sy = await A.says(t0); let o = await A.rj();
  T('ชื่อสั้นเกิน: ไม่เปิด ไม่หักเงิน', o.biz === null && o.cash === 500 && sy.some(x => /ชื่อกิจการใช้ไม่ได้/.test(x)) && (await A.ev('mode')) === 'play', [o.biz, o.cash, sy]);
  s = await guild(A); await A.press('enter', 250); await A.press('enter', 250); t0 = await A.mark(); await A.type('  ร้านปลา<b>ย่าง!!  '); await A.idle(); await sleep(300); sy = await A.says(t0); o = await A.rj();
  T('จดทะเบียนสำเร็จ หักค่าธรรมเนียม ชื่อถูกกรอง', o.biz && o.biz.n === 'ร้านปลาbย่าง' && o.biz.ty === 'f' && o.cash === 350 && sy.some(x => /กิจการ ร้านปลาbย่าง ร้านอาหารและของกิน เปิดแล้ว/.test(x)), [o.biz, o.cash, sy]);
  for (let i = 0; i < 30 && !list(); i++) await sleep(200);
  let L = list(); T('ป้ายกิจการขึ้นเซิร์ฟเวอร์', L && L.tt === 'ร้านปลาbย่าง' && L.m === '1;f;' && L.n === 'ทดสอบแม่ค้า' && typeof L.t === 'number', L);
  // ---------- วางของ ----------
  s = await guild(A); T('เมนูจัดการกิจการ 9 ข้อ', s.rj === 'bzo' && s.items.length === 9 && /^กล่องเงินของกิจการ/.test(s.items[0]) && /^ปลาย่างไม้ไผ่ ยังไม่ได้วางขึ้นแผง ในตะกร้ามี 0 ไม้$/.test(s.items[1]), s.items);
  await A.press('down'); await A.press('enter', 250); s = await A.st(); T('เมนูแผงปลาย่าง 6 ข้อ', s.rj === 'bzs' && s.items.length === 6 && /^วางปลาย่างไม้ไผ่ขึ้นแผง 1 ไม้ ราคาเริ่มต้นไม้ละ 24 อีแปะ$/.test(s.items[0]), s.items);
  t0 = await A.mark(); await A.press('enter', 250); await A.idle(); sy = await A.says(t0); T('ไม่มีของ วางไม่ได้', sy.some(x => /ไม่มีปลาย่างไม้ไผ่ในตะกร้า/.test(x)) && (await A.rj()).biz.lots.length === 0, sy);
  await A.ev('(S.rj200.g.grill=5,1)'); t0 = await A.mark(); await A.press('enter', 250); await A.idle(); await sleep(250); o = await A.rj(); s = await A.st();
  T('วาง 1 ไม้: เปิดแผงเลข 1 ราคาเริ่มต้น', o.biz.lots.length === 1 && o.biz.lots[0].lot === 1 && o.biz.lots[0].put === 1 && o.biz.lots[0].p === 24 && o.g.grill === 4 && o.lotn.grill === 1, o.biz.lots);
  T('เมนูแผงวาดใหม่ที่เดิม', s.rj === 'bzs' && s.i === 0 && /^วางปลาย่างไม้ไผ่ขึ้นแผง 1 ไม้$/.test(s.items[0]) && /ทั้งหมดในตะกร้า 4 ไม้/.test(s.items[1]) && /บนแผงเหลือ 1 ไม้ ราคาไม้ละ 24 อีแปะ/.test(s.items[4]), s.items);
  for (let i = 0; i < 6; i++) await A.press('enter', 25); await A.idle(); await sleep(300); o = await A.rj(); T('กดวางรัว 6 ครั้ง: ของไม่หาย ไม่เกิน', o.biz.lots[0].put + o.g.grill === 5 && o.biz.lots[0].put >= 2, [o.biz.lots[0].put, o.g.grill]);
  await A.press('down'); await A.press('enter', 250); await A.idle(); await sleep(300); o = await A.rj(); T('วางทั้งหมด', o.biz.lots[0].put === 5 && o.g.grill === 0, [o.biz.lots[0], o.g.grill]);
  for (let i = 0; i < 40 && (list() || {}).m !== '1;f;g.1.5.24'; i++) await sleep(200); T('ป้ายกิจการตรงกับแผง', list().m === '1;f;g.1.5.24', list());
  // ---------- ตั้งราคา ----------
  s = await A.st(); await A.ev('(mn.i=2,1)'); await A.press('enter', 250); T('ถามราคา ช่องตัวเลข', (await A.ev("[mode,$('in').inputMode]")).join() === 'input,numeric');
  t0 = await A.mark(); await A.type('99999'); sy = await A.says(t0); T('ราคาเกินช่วง ไม่เปลี่ยน', sy.some(x => /ราคาต้องเป็นตัวเลขตั้งแต่ 16 ถึง 160/.test(x)) && (await A.rj()).biz.lots[0].p === 24, sy);
  await A.ev('(mn.i=2,1)'); await A.press('enter', 250); t0 = await A.mark(); await A.type('abc'); sy = await A.says(t0); T('ราคาไม่ใช่ตัวเลข ไม่เปลี่ยน', sy.some(x => /ราคาต้องเป็นตัวเลข/.test(x)) && (await A.rj()).biz.lots[0].p === 24, sy);
  await A.ev('(mn.i=2,1)'); await A.press('enter', 250); t0 = await A.mark(); await A.type('30'); await A.idle(); await sleep(300); sy = await A.says(t0); o = await A.rj();
  T('ตั้งราคาใหม่: แผงเลขใหม่ ของเท่าเดิม', o.biz.lots.length === 1 && o.biz.lots[0].lot === 2 && o.biz.lots[0].put === 5 && o.biz.lots[0].p === 30 && o.lotn.grill === 2 && sy.some(x => /ตั้งราคาปลาย่างไม้ไผ่ใหม่เป็นไม้ละ 30 อีแปะ บนแผงมี 5 ไม้/.test(x)), [o.biz.lots, sy]);
  for (let i = 0; i < 40 && (list() || {}).m !== '1;f;g.2.5.30'; i++) await sleep(200); T('ป้ายกิจการเปลี่ยนเป็นแผงใหม่', list().m === '1;f;g.2.5.30', list());
  await A.play();
  // ---------- ผู้ซื้อ ----------
  const K2 = 'rj' + ua + 'g2';
  await B.ev('(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=100,1)'); await C.ev('(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=100,1)');
  s = await openMkt(B); T('ลานกิจการ: เห็นกิจการของแม่ค้า', s.rj === 'bzk' && /^ลานกิจการชาวเมือง 3 กิจการ$/.test(s.t) && /^กิจการ ร้านปลาbย่าง ของ ทดสอบแม่ค้า ร้านอาหารและของกิน มีของ 1 อย่าง$/.test(s.items[0]) && /^กิจการ โรงเตี๊ยมริมท่า ของ เถ้าแก่โจว ชาวเมือง ร้านอาหารและของกิน มีของ 2 อย่าง$/.test(s.items[1]) && /^กิจการ ร้านยาหมอเฉิน ของ หมอเฉินอี้ ชาวเมือง/.test(s.items[2]) && s.items.length === 4, s);
  await B.press('enter', 300); for (let i = 0; i < 30 && (await B.st()).rj !== 'bzv'; i++) await sleep(150); s = await B.st();
  T('หน้ากิจการ: ของ ราคา จำนวน และประโยชน์', s.rj === 'bzv' && /^ปลาย่างไม้ไผ่ ราคาไม้ละ 30 อีแปะ เหลือ 5 ไม้ กินแล้วแรงกายเพิ่ม 22$/.test(s.items[0]) && /^เงินของเจ้า 100 อีแปะ/.test(s.items[1]) && s.items.length === 3, s.items);
  t0 = await B.mark(); await B.press('enter', 250); await B.idle(); await sleep(300); sy = await B.says(t0); o = await B.rj(); s = await B.st();
  T('ซื้อ 1 ไม้: ได้ของ หักเงิน', o.g.grill === 1 && o.cash === 70 && o.pend === null && o.spent === 30 && o.seen.grill === 1 && sy.some(x => /ซื้อปลาย่างไม้ไผ่ 1 ไม้ จากกิจการ ร้านปลาbย่าง จ่าย 30 อีแปะ ในตะกร้ามี 1 ไม้ เงินเหลือ 70 อีแปะ/.test(x)), [o.g.grill, o.cash, o.pend, sy]);
  T('ยอดซื้อบนเซิร์ฟเวอร์', cnt(K2) && cnt(K2)[ub] && cnt(K2)[ub].d === 1, cnt(K2));
  T('บรรทัดของในเมนูอัปเดต', /เหลือ 4 ไม้/.test(s.items[0]) && /^เงินของเจ้า 70 อีแปะ/.test(s.items[1]) && s.i === 0, s.items);
  // เจ้าของออนไลน์ได้เงินเอง
  await A.ev('(window.__RJ200.BZ.pollT=0,1)'); t0 = await A.mark(); let got = 0; for (let i = 0; i < 40 && !got; i++) { await sleep(250); got = (await A.rj()).biz.cnt } sy = await A.says(t0); o = await A.rj();
  T('เจ้าของออนไลน์: เงินเข้าเอง หักค่าธรรมเนียม 5 ใน 100', o.cash === 350 + 29 && o.biz.inc === 29 && o.biz.cnt === 1 && o.biz.lots[0].seen === 1 && o.xp.trade === 1 && sy.some(x => /กิจการ ร้านปลาbย่าง ของเจ้าขายปลาย่างไม้ไผ่ 1 ไม้ รับเงิน 29 อีแปะ/.test(x)), [o.cash, o.biz, sy]);
  // ซื้อจนหมด
  await B.ev('(S.rj200.cash=300,1)'); for (let i = 0; i < 4; i++) { await B.press('enter', 200); await B.idle(); await sleep(150) } o = await B.rj(); s = await B.st();
  T('ซื้ออีก 4 ไม้จนหมด', o.g.grill === 5 && o.cash === 180 && /หมดแล้ว/.test(s.items[0]) && cnt(K2)[ub].d === 5, [o.g.grill, o.cash, s.items[0]]);
  t0 = await B.mark(); await B.press('enter', 250); await B.idle(); sy = await B.says(t0); T('ของหมด ซื้อไม่ได้ เงินไม่ถูกหัก', sy.some(x => /หมดแล้ว/.test(x)) && (await B.rj()).cash === 180 && cnt(K2)[ub].d === 5, sy);
  // เงินไม่พอ
  await A.ev('(S.rj200.g.grill=2,1)'); s = await guild(A); await A.press('down'); await A.press('enter', 250); await A.press('down'); await A.press('enter', 250); await A.idle(); await sleep(300); await A.play();
  for (let i = 0; i < 40 && (list() || {}).m !== '1;f;g.2.7.30'; i++) await sleep(200); T('เติมของบนแผงเดิม ราคาเดิม', list().m === '1;f;g.2.7.30', list());
  await B.ev('(S.rj200.cash=29,1)'); s = await openShop(B, /ร้านปลา/); T('เปิดกิจการใหม่ เห็นของเติม', /เหลือ 2 ไม้/.test((s.items || [])[0] || ''), s.items);
  t0 = await B.mark(); await B.press('enter', 250); await B.idle(); sy = await B.says(t0); T('เงินไม่พอ ซื้อไม่ได้', sy.some(x => /เงินไม่พอ ต้องใช้ 30 อีแปะ เจ้ามี 29/.test(x)) && cnt(K2)[ub].d === 5, sy);
  // ---------- ซื้อชนกัน: เหลือ 1 ชิ้น สองคนกดพร้อมกัน ----------
  await B.ev('(S.rj200.cash=200,1)'); await B.press('enter', 250); await B.idle(); await sleep(200); T('เหลือ 1 ไม้ก่อนทดสอบซื้อชนกัน', cnt(K2)[ub].d === 6 && (await B.rj()).g.grill === 6);
  await B.play(); const sb = await openShop(B, /ร้านปลา/), sc = await openShop(C, /ร้านปลา/);
  T('ทั้งสองคนเห็นเหลือ 1 ไม้', /เหลือ 1 ไม้/.test(sb.items[0]) && /เหลือ 1 ไม้/.test(sc.items[0]), [sb.items, sc.items]);
  hub.slow = { ops: ['set'], pre: 'bossdmg/rj', ms: 500 }; const tb = await B.mark(), tc = await C.mark();
  await Promise.all([B.press('enter', 50), C.press('enter', 50)]); await sleep(1200); hub.slow = null; await B.idle(); await C.idle(); await sleep(500);
  const ob = await B.rj(), oc = await C.rj(), syb = await B.says(tb), syc = await C.says(tc); const node = cnt(K2), tot = Object.keys(node).reduce((a, k) => a + node[k].d, 0);
  T('ซื้อชนกัน: ได้ของคนเดียว ยอดบนเซิร์ฟเวอร์ไม่เกินของที่วาง', (ob.g.grill - 6) + oc.g.grill === 1 && tot === 7, [ob.g.grill, oc.g.grill, node]);
  T('ซื้อชนกัน: คนที่ไม่ได้ของ เงินไม่ถูกหัก และได้ยินเหตุผล', (ob.g.grill === 7 ? oc.cash === 100 && syc.some(x => /ตัดหน้าไป เงินไม่ถูกหัก|หมดแล้ว/.test(x)) && ob.cash === 140 : ob.cash === 170 && syb.some(x => /ตัดหน้าไป เงินไม่ถูกหัก|หมดแล้ว/.test(x)) && oc.cash === 70), [ob.cash, oc.cash, syb, syc]);
  T('ซื้อชนกัน: ไม่มีรายการค้าง', ob.pend === null && oc.pend === null);
  // ---------- ราคาเปลี่ยน และแผงถูกเก็บ ระหว่างที่ผู้ซื้อเปิดเมนูค้าง ----------
  await A.ev('(S.rj200.g.grill=3,1)'); await guild(A); await A.press('down'); await A.press('enter', 250); await A.press('down'); await A.press('enter', 250); await A.idle(); await sleep(300);
  for (let i = 0; i < 40 && (list() || {}).m !== '1;f;g.2.10.30'; i++) await sleep(200);
  await C.ev('(S.rj200.cash=500,1)'); s = await openShop(C, /ร้านปลา/); T('ลูกค้าสองเห็นของ 3 ไม้', /เหลือ 3 ไม้/.test((s.items || [])[0] || ''), s.items);
  await A.ev('(mn.i=2,1)'); await A.press('enter', 250); await A.type('40'); await A.idle(); await sleep(300); for (let i = 0; i < 40 && (list() || {}).m !== '1;f;g.3.3.40'; i++) await sleep(200);
  T('เจ้าของเปลี่ยนราคาเป็น 40 ระหว่างลูกค้าเปิดเมนูค้าง', list().m === '1;f;g.3.3.40', list());
  const c0 = (await C.rj()).cash, g0 = (await C.rj()).g.grill; t0 = await C.mark(); await C.press('enter', 250); await C.idle(); await sleep(300); sy = await C.says(t0); o = await C.rj();
  T('ซื้อด้วยราคาเก่าไม่ได้ เงินไม่ถูกหัก ยอดถอยคืน', o.cash === c0 && o.g.grill === g0 && o.pend === null && sy.some(x => /เพิ่งเปลี่ยนราคา|เพิ่งเก็บ/.test(x)) && (!cnt(K2)[uc] || cnt(K2)[uc].d === (oc.g.grill ? 1 : 0)), [sy, cnt(K2)[uc] || null, o.pend]);
  s = await openShop(C, /ร้านปลา/); T('เปิดใหม่เห็นราคาใหม่', /ราคาไม้ละ 40 อีแปะ เหลือ 3 ไม้/.test((s.items || [])[0] || ''), s.items);
  // เจ้าของเก็บของกลับระหว่างลูกค้าเปิดเมนูค้าง
  await A.ev('(mn.i=3,1)'); t0 = await A.mark(); await A.press('enter', 250); await A.idle(); await sleep(300); sy = await A.says(t0); o = await A.rj();
  T('เก็บของกลับเข้าตะกร้า', o.biz.lots.length === 0 && o.g.grill === 3 && sy.some(x => /เก็บปลาย่างไม้ไผ่ 3 ไม้กลับเข้าตะกร้าแล้ว/.test(x)) && list().m === '1;f;', [o.biz.lots, o.g.grill, sy, list()]);
  t0 = await C.mark(); await C.press('enter', 250); await C.idle(); await sleep(300); sy = await C.says(t0); o = await C.rj();
  T('แผงถูกเก็บแล้ว ซื้อไม่ได้ เงินไม่ถูกหัก', o.cash === c0 && o.pend === null && sy.some(x => /เพิ่งเก็บปลาย่างไม้ไผ่ลงจากแผง ซื้อไม่ทัน เงินไม่ถูกหัก/.test(x)) && !(cnt('rj' + ua + 'g3') || {})[uc], [sy, cnt('rj' + ua + 'g3')]);
  await A.play(); await C.play();
  // ---------- เจ้าของออฟไลน์ ----------
  await A.ev('(S.rj200.g.candy=4,1)'); await guild(A); await A.ev('(mn.i=2,1)'); await A.press('enter', 250); await A.press('down'); await A.press('enter', 250); await A.idle(); await sleep(300);
  for (let i = 0; i < 40 && (list() || {}).m !== '1;f;h.1.4.17'; i++) await sleep(200); T('วางท้อเชื่อม 4 ถ้วย ราคาเริ่มต้น 17', list().m === '1;f;h.1.4.17', list());
  const cashA = (await A.rj()).cash; await A.play(); await A.ev('(save(),1)'); await sleep(1800); await A.page.close(); await sleep(500);
  s = await openShop(B, /ร้านปลา/); T('เจ้าของออฟไลน์ ลูกค้ายังเห็นของ', /^ท้อเชื่อม ราคาถ้วยละ 17 อีแปะ เหลือ 4 ถ้วย กินแล้วแรงกายเพิ่ม 14$/.test((s.items || [])[0] || ''), s.items);
  await B.press('enter', 250); await B.idle(); await sleep(150); await B.press('enter', 250); await B.idle(); await sleep(200); o = await B.rj(); T('ซื้อจากร้านที่เจ้าของออฟไลน์ได้ 2 ถ้วย', o.g.candy === 2 && cnt('rj' + ua + 'h1')[ub].d === 2, [o.g.candy, cnt('rj' + ua + 'h1')]);
  await B.play();
  const A2 = wrap(await H.client('ทดสอบแม่ค้า', 'own@test.x', { ctx: A.ctx })); await A2.focus(); got = 0; for (let i = 0; i < 60 && !got; i++) { await sleep(300); got = (await A2.rj()).biz.lots[0].seen } o = await A2.rj(); sy = await A2.says(0);
  T('เจ้าของกลับเข้าเกม: เงินจากยอดขายตอนไม่อยู่เข้าเอง', o.cash === cashA + 33 && o.biz.lots[0].seen === 2 && sy.some(x => /ของเจ้าขายท้อเชื่อม 2 ถ้วย รับเงิน 33 อีแปะ/.test(x)), [o.cash, cashA, o.biz.lots, sy.filter(x => /กิจการ/.test(x))]);
  T('เข้าเกมใหม่: ป้ายกิจการยังอยู่และเวลาใหม่', list() && list().m === '1;f;h.1.4.17');
  // ดูกิจการของตัวเอง
  s = await openShop(A2, /ร้านปลา/); t0 = await A2.mark(); await A2.press('enter', 250); sy = await A2.says(t0); T('ซื้อของในกิจการตัวเองไม่ได้', /^กิจการของเจ้าเอง/.test(s.t) && sy.some(x => /ซื้อของตัวเองไม่ได้/.test(x)), [s.t, sy]); await A2.play();
  // ---------- กิน ----------
  await B.ev('(S.rj200.st=40,S.rj200.stT=Date.now(),S.rj200.full=0,S.rj200.fullT=Date.now(),1)'); await B.press('-', 300); s = await B.st(); const iu = (s.items || []).findIndex(x => /^กินและใช้ของในตะกร้า/.test(x));
  T('สมุดอาชีพมีเมนูกินและใช้ของ กิจการ และสมุดสะสม', iu > 0 && s.items.some(x => /^เจ้ายังไม่มีกิจการ/.test(x)) && s.items.some(x => /^สมุดสะสม เคยมีของแล้ว 2 จาก 19 ชนิด/.test(x)), s.items);
  await B.ev(`(mn.i=${iu},1)`); await B.press('enter', 300); s = await B.st(); T('เมนูกินและใช้ของ 6 ข้อ', s.rj === 'use' && s.items.length === 6 && /^กินปลาย่างไม้ไผ่ มี 7 ไม้|^กินปลาย่างไม้ไผ่ มี 6 ไม้/.test(s.items[0]), s.items);
  const gg = (await B.rj()).g.grill; t0 = await B.mark(); await B.press('enter', 250); o = await B.rj(); sy = await B.says(t0); s = await B.st();
  T('กินปลาย่าง: แรงกายเพิ่ม 22 ความอิ่มเพิ่ม 35', o.g.grill === gg - 1 && o.st === 62 && o.full === 35 && /มี \d+ ไม้/.test(s.items[0]) && /^แรงกาย 62 จาก 100 ความอิ่ม 35 จาก 100$/.test(s.items[4]), [o.st, o.full, s.items]);
  await B.press('enter', 250); t0 = await B.mark(); await B.press('enter', 250); sy = await B.says(t0); o = await B.rj(); T('อิ่มแล้วกินต่อไม่ได้', o.full === 70 && o.st === 84 && sy.some(x => /ยังอิ่มอยู่ ความอิ่ม 70 จาก 100/.test(x)), [o.full, o.st, sy]);
  await B.ev('(S.rj200.st=100,S.rj200.full=0,1)'); t0 = await B.mark(); await B.press('enter', 250); sy = await B.says(t0); T('แรงกายเต็ม ไม่ต้องกิน', sy.some(x => /แรงกายเต็ม 100 อยู่แล้ว/.test(x)) && (await B.rj()).full === 0, sy); await B.play();
  // ---------- ร้านยาและโรงอาบน้ำ (ลูกค้าสองเป็นเจ้าของ) ----------
  await C.ev('(S.rj200.cash=400,S.rj200.g.water=7,S.rj200.g.wood=5,S.rj200.g.herb=2,S.rj200.st=100,S.rj200.stT=Date.now(),1)'); s = await guild(C); await C.press('enter', 250); await C.ev('(mn.i=3,1)'); await C.press('enter', 250); await C.type('โรงอาบน้ำทดสอบ'); await C.idle(); await sleep(300);
  s = await guild(C); T('ร้านยา: เมนูจัดการ 8 ข้อ', s.rj === 'bzo' && s.items.length === 8 && /^รอบอาบน้ำสมุนไพร ยังไม่ได้วางขึ้นแผง$/.test(s.items[3]), s.items);
  await C.ev('(mn.i=3,1)'); await C.press('enter', 250); s = await C.st(); T('เมนูบริการอาบน้ำ', s.rj === 'bzs' && /^เตรียมรอบอาบน้ำสมุนไพร 1 รอบ ใช้ น้ำพุหวาน 3 ถัง ไผ่ฟืน 2 ท่อน สมุนไพรสด 1 กำ แรงกาย 3 ราคาเริ่มต้นรอบละ 38 อีแปะ$/.test(s.items[0]) && /^ของที่ใช้เตรียม/.test(s.items[1]), s.items);
  await C.press('enter', 250); await C.idle(); await sleep(250); await C.press('enter', 250); await C.idle(); await sleep(250); t0 = await C.mark(); await C.press('enter', 250); await C.idle(); sy = await C.says(t0); o = await C.rj();
  T('เตรียมได้ 2 รอบตามของที่มี รอบที่สามของไม่พอ', o.biz.lots[0].k === 'bath' && o.biz.lots[0].put === 2 && o.g.water === 1 && o.g.wood === 1 && o.g.herb === 0 && o.st === 94 && sy.some(x => /ของไม่พอเตรียมรอบอาบน้ำสมุนไพร/.test(x)), [o.biz.lots, o.g, o.st, sy]);
  for (let i = 0; i < 40 && !(hub.getAt('mapchat/rjbiz/' + uc) || {}).m; i++) await sleep(200); for (let i = 0; i < 40 && hub.getAt('mapchat/rjbiz/' + uc).m !== '1;m;s.1.2.38'; i++) await sleep(200); T('ป้ายโรงอาบน้ำ', hub.getAt('mapchat/rjbiz/' + uc).m === '1;m;s.1.2.38', hub.getAt('mapchat/rjbiz/' + uc)); await C.play();
  await B.ev('(S.rj200.cash=100,S.rj200.st=30,S.rj200.stT=Date.now(),S.rj200.bathT=0,1)'); s = await openShop(B, /โรงอาบน้ำทดสอบ/); T('ลูกค้าเห็นบริการอาบน้ำ', /^รอบอาบน้ำสมุนไพร ราคารอบละ 38 อีแปะ เหลือ 2 รอบ อาบแล้วแรงกายเพิ่ม 50$/.test((s.items || [])[0] || ''), s.items);
  t0 = await B.mark(); await B.press('enter', 250); await B.idle(); await sleep(250); sy = await B.says(t0); o = await B.rj();
  T('อาบน้ำ: แรงกายเพิ่ม 50 หักเงิน ไม่มีของเข้าตะกร้า', o.st >= 80 && o.st <= 81 && o.cash === 62 && o.bathT > 0 && o.seen.bath === 1 && sy.some(x => /ลงแช่น้ำสมุนไพรอุ่น/.test(x)), [o.st, o.cash, sy]);
  t0 = await B.mark(); await B.press('enter', 250); await B.idle(); sy = await B.says(t0); T('อาบซ้ำก่อนครบสิบนาทีไม่ได้', sy.some(x => /เพิ่งอาบน้ำสมุนไพรไป/.test(x)) && (await B.rj()).cash === 62, sy); await B.play();
  // ---------- เน็ตสะดุด เซิร์ฟเวอร์ปฏิเสธ ----------
  await B.ev('(S.rj200.cash=300,S.rj200.bathT=0,1)'); s = await openShop(B, /ร้านปลา/); hub.deny = ['bossdmg']; const cb = (await B.rj()).cash, gc = (await B.rj()).g.candy; t0 = await B.mark(); await B.press('enter', 250); await B.idle(); await sleep(300); sy = await B.says(t0); o = await B.rj();
  T('เซิร์ฟเวอร์ปฏิเสธตอนซื้อ: บอกผู้เล่น เงินและของไม่เปลี่ยน ไม่มีรายการค้าง', o.cash === cb && o.g.candy === gc && o.pend === null && sy.some(x => /ทำรายการไม่สำเร็จ ติดต่อสมาคมการค้าไม่ได้ เงินและของของเจ้าไม่เปลี่ยน/.test(x)), [sy, o.pend]);
  let c = await B.chk(); T('ตัวตรวจฟ้องว่าเซิร์ฟเวอร์ไม่รับการเขียน', c.some(x => /เซิร์ฟเวอร์ไม่รับการเขียนของกิจการ/.test(x)), c); hub.deny = []; await B.ev('(window.__RJ200.BZ.perm=0,1)');
  await B.play(); hub.deny = ['mapchat/rjbiz']; t0 = await B.mark(); await B.ev('(window.__RJ200.BZ.mk=null,1)'); await B.tp(MKT[0], MKT[1]); await ent(B); await B.idle(); await sleep(300); sy = await B.says(t0); s = await B.st();
  T('เซิร์ฟเวอร์ปฏิเสธตอนเปิดลาน: บอกผู้เล่น ไม่เปิดเมนูเสีย', s.mode === 'play' && sy.some(x => /ทำรายการไม่สำเร็จ/.test(x)), [s.mode, sy]); hub.deny = []; await B.ev('(window.__RJ200.BZ.perm=0,1)');
  // เน็ตหลุดจริงตอนกดซื้อ
  s = await openShop(B, /ร้านปลา/); hub.setOffline(B.page, true); t0 = await B.mark(); await B.press('enter', 250); await B.idle(12000); await sleep(300); sy = await B.says(t0); o = await B.rj(); hub.setOffline(B.page, false);
  T('เน็ตหลุดตอนซื้อ: เงินและของไม่เปลี่ยน', o.cash === cb && o.g.candy === gc && sy.some(x => /ทำรายการไม่สำเร็จ|ต้องต่ออินเทอร์เน็ตก่อน/.test(x)), [sy, o.pend]); await B.play(); await sleep(1500);
  // ---------- รายการซื้อค้าง ----------
  const KH = 'rj' + ua + 'h1'; const dB = cnt(KH)[ub].d;
  await B.ev(`(S.rj200.pend={key:'${KH}',su:'${ua}',k:'candy',p:17,d:${dB + 1},t:Date.now()},1)`); hub.write([['bossdmg/' + KH + '/' + ub, { d: dB + 1, t: Date.now() }]], null);
  t0 = await B.mark(); got = 1; for (let i = 0; i < 50 && got; i++) { await sleep(300); got = (await B.rj()).pend ? 1 : 0 } o = await B.rj(); sy = await B.says(t0);
  T('รายการค้างที่ยอดขึ้นเซิร์ฟเวอร์แล้ว: ส่งของและหักเงินให้เอง', o.pend === null && o.g.candy === gc + 1 && o.cash === cb - 17 && sy.some(x => /รายการซื้อท้อเชื่อมที่ค้างอยู่สำเร็จแล้ว จ่าย 17 อีแปะ/.test(x)), [o.pend, o.g.candy, o.cash, sy]);
  await B.ev(`(S.rj200.pend={key:'${KH}',su:'${ua}',k:'candy',p:17,d:${dB + 2},t:Date.now()},1)`); t0 = await B.mark(); got = 1; for (let i = 0; i < 50 && got; i++) { await sleep(300); got = (await B.rj()).pend ? 1 : 0 } o = await B.rj(); sy = await B.says(t0);
  T('รายการค้างที่ยอดไม่ขึ้น: ยกเลิก เงินไม่ถูกหัก', o.pend === null && o.g.candy === gc + 1 && o.cash === cb - 17 && sy.some(x => /ที่ค้างอยู่ไม่สำเร็จ เงินไม่ถูกหัก/.test(x)), [o.pend, sy]);
  // ---------- ป้ายเสีย ป้ายเก่า ป้ายกำพร้า ----------
  hub.write([['mapchat/rjbiz/uOld', { n: 'คนเก่า', tt: 'ร้านร้างนาน', m: '1;r;a.1.5.4', t: Date.now() - 32 * 864e5 }], ['mapchat/rjbiz/uBad1', { n: 'x', tt: 'ร้านเสีย', m: 'zzz', t: Date.now() }], ['mapchat/rjbiz/uBad2', { n: 'x', tt: 'ก', m: '1;f;', t: Date.now() }], ['mapchat/rjbiz/uBad3', 5], ['mapchat/rjbiz/uOk9', { n: 'คนใหม่', tt: 'ร้านของป่า', m: '1;r;a.1.5.4,zz.1.1.1,b.1.3.99999', t: Date.now() }]], null);
  s = await openMkt(B); T('ลานกิจการ: ซ่อนป้ายเก่าเกิน 30 วันและป้ายเสีย อ่านเฉพาะแผงที่ถูก', /^ลานกิจการชาวเมือง 5 กิจการ$/.test(s.t) && s.items.some(x => /^กิจการ ร้านของป่า ของ คนใหม่ แผงของสดและของป่า มีของ 1 อย่าง$/.test(x)) && !s.items.some(x => /ร้านร้างนาน|ร้านเสีย/.test(x)), s);
  T('ลานกิจการ: ข้อความไม่เสีย', s.items.every(x => typeof x === 'string' && x && !/undefined|NaN|\[object/.test(x)), s.items); await B.play();
  hub.write([['mapchat/rjbiz/' + ub, { n: 'ทดสอบลูกค้า', tt: 'ร้านกำพร้า', m: '1;f;g.1.5.24', t: Date.now() }]], null); await B.ev('(save(),1)'); await sleep(1500); await B.reload(); wrap(B); await B.focus();
  for (let i = 0; i < 50 && hub.getAt('mapchat/rjbiz/' + ub); i++) await sleep(300); T('ป้ายกำพร้า (เซฟไม่มีกิจการ) ถูกถอดเองตอนเข้าเกม', hub.getAt('mapchat/rjbiz/' + ub) === null, hub.getAt('mapchat/rjbiz/' + ub));
  // ---------- เปลี่ยนชื่อ ปิดกิจการ ----------
  s = await guild(A2); await A2.ev('(mn.i=5,1)'); await A2.press('enter', 250); await A2.type('ร้านขนมแม่ค้า'); for (let i = 0; i < 40 && (list() || {}).tt !== 'ร้านขนมแม่ค้า'; i++) await sleep(200); T('เปลี่ยนชื่อกิจการ ป้ายเปลี่ยนตาม', list().tt === 'ร้านขนมแม่ค้า' && (await A2.rj()).biz.n === 'ร้านขนมแม่ค้า', list());
  s = await guild(A2); await A2.ev('(mn.i=6,1)'); await A2.press('enter', 250); s = await A2.st(); T('ปิดกิจการ: ถามยืนยัน ข้อแรกคือ ไม่', s.rj === 'yn' && s.items[0] === 'ไม่' && s.i === 0, s);
  await A2.press('enter', 250); s = await A2.st(); T('ตอบไม่: กลับเมนูกิจการที่ข้อเดิม', s.rj === 'bzo' && s.i === 6 && (await A2.rj()).biz, [s.rj, s.i]);
  const ga = (await A2.rj()).g.candy, ca = (await A2.rj()).cash; await A2.press('enter', 250); await A2.press('down'); t0 = await A2.mark(); await A2.press('enter', 250); await A2.idle(); await sleep(400); sy = await A2.says(t0); o = await A2.rj();
  T('ปิดกิจการ: ของที่เหลือกลับตะกร้า เงินจากยอดที่ยังไม่นับเข้า ป้ายถูกถอด', o.biz === null && o.g.candy === ga + 1 && (o.cash === ca + 17 || o.cash === ca) && list() === null && sy.some(x => /ปิดกิจการ ร้านขนมแม่ค้า แล้ว/.test(x)), [o.biz, o.g.candy, ga, o.cash, ca, list(), sy]);
  s = await guild(A2); T('ปิดแล้วเปิดเมนูสมาคมได้ตามปกติ', s.rj === 'bzg' && s.items.length === 3, s); await A2.play();
  // จดทะเบียนใหม่: เลขแผงไม่ใช้ซ้ำ
  await A2.ev('(S.rj200.cash=500,S.rj200.g.candy=2,1)'); await guild(A2); await A2.press('enter', 250); await A2.press('enter', 250); await A2.type('ร้านรอบสอง'); await A2.idle(); await sleep(300); await guild(A2); await A2.ev('(mn.i=2,1)'); await A2.press('enter', 250); await A2.press('enter', 250); await A2.idle(); await sleep(300); o = await A2.rj();
  T('เปิดกิจการใหม่: แผงท้อเชื่อมได้เลขใหม่ ไม่ชนยอดซื้อเก่า', o.biz.lots[0].k === 'candy' && o.biz.lots[0].lot === 2 && o.biz.lots[0].sold === 0, o.biz.lots); await A2.play();
  // จำลองเซฟย้อน: ตัวนับเลขแผงหาย ต้องข้ามเลขที่มียอดซื้อค้างบนเซิร์ฟเวอร์
  await A2.ev('(S.rj200.g.grill=1,S.rj200.lotn={grill:1},1)'); await guild(A2); await A2.press('down'); await A2.press('enter', 250); await A2.press('enter', 250); await A2.idle(); await sleep(400); o = await A2.rj();
  T('เซฟย้อน (ตัวนับเลขแผงหาย): ข้ามเลขแผงที่เคยใช้', o.biz.lots.find(x => x.k === 'grill').lot === 3 && o.biz.lots.find(x => x.k === 'grill').sold === 0, o.biz.lots); await A2.play();
  // ---------- เซิร์ฟเวอร์พลาดกลางการเปลี่ยนราคา: ของบนแผงต้องไม่หาย ----------
  const gl = async () => (await A2.rj()).biz.lots.find(x => x.k === 'grill') || null;
  const lotSet = m => String(m || '').split(';').slice(2).join(';').split(',').sort().join(',');
  const priceTo = async v => { await guild(A2); await A2.press('down'); await A2.press('enter', 250); await A2.ev('(mn.i=2,1)'); await A2.press('enter', 250); const t = await A2.mark(); await A2.type(v); await A2.idle(); await sleep(300); return A2.says(t) };
  await A2.play(); await A2.idle(); for (let i = 0; i < 60 && !/g\.3\./.test((list() || {}).m || ''); i++) await sleep(300);
  const pg0 = await gl(), pgb = (await A2.rj()).g.grill, pms = lotSet(list().m), pca = (await A2.rj()).cash;
  T('ก่อนทดสอบ: ป้ายกิจการมีแผงปลาย่างเลข 3', pg0 && pg0.lot === 3 && /g\.3\.1\.24/.test(list().m), [pg0, list()]);
  // (1) ถอดแผงจากป้ายแล้ว แต่อ่านยอดขายสุดท้ายไม่ได้
  hub.deny = ['bossdmg/rj' + ua + 'g' + pg0.lot.toString(36)]; sy = await priceTo('50'); let pg1 = await gl();
  T('เปลี่ยนราคาแล้วเซิร์ฟเวอร์พลาดตอนนับยอดสุดท้าย: แผงเดิม ราคาเดิม ของไม่หาย', pg1 && pg1.lot === pg0.lot && pg1.p === pg0.p && pg1.put === pg0.put && (await A2.rj()).g.grill === pgb && (await A2.rj()).cash === pca && sy.some(x => /ทำรายการไม่สำเร็จ ติดต่อสมาคมการค้าไม่ได้ เงินและของของเจ้าไม่เปลี่ยน/.test(x)), [pg0, pg1, sy]);
  hub.deny = []; for (let i = 0; i < 80 && lotSet((list() || {}).m) !== pms; i++) await sleep(300); T('ป้ายกิจการกลับมาเหมือนเดิมเอง', list() && lotSet(list().m) === pms, [list(), pms]);
  // (2) ถอดแผงและนับยอดสำเร็จ แต่เปิดแผงเลขใหม่ไม่ได้
  await A2.play(); await A2.idle(); const pl0 = (await A2.rj()).lotn.grill; hub.deny = ['bossdmg/rj' + ua + 'g' + (pl0 + 1).toString(36)]; sy = await priceTo('50'); pg1 = await gl();
  T('เปลี่ยนราคาแล้วเปิดแผงเลขใหม่ไม่ได้: ของยังอยู่บนแผง ราคาเดิม จำนวนเดิม ไม่หาย', pg1 && pg1.lot === pg0.lot && pg1.p === pg0.p && pg1.put === pg0.put && (await A2.rj()).g.grill === pgb && (await A2.rj()).biz.lots.length === 2 && sy.some(x => /เปลี่ยนป้ายราคาไม่สำเร็จ ปลาย่างไม้ไผ่ยังอยู่บนแผงในราคาเดิม ลองใหม่อีกครั้ง/.test(x)), [pg0, pg1, sy]);
  T('ตัวตรวจเซฟไม่ฟ้องหลังเปลี่ยนราคาไม่สำเร็จ', (await A2.ev('window.__RJ200.T.audit(false)')) === 0);
  hub.deny = []; for (let i = 0; i < 80 && lotSet((list() || {}).m) !== pms; i++) await sleep(300); T('ป้ายกิจการมีแผงเดิมกลับมาเอง', list() && lotSet(list().m) === pms, [list(), pms]);
  // (3) เซิร์ฟเวอร์กลับมาปกติ เปลี่ยนราคาได้ และได้เลขแผงใหม่ที่ไม่เคยใช้
  await A2.play(); await A2.idle(); sy = await priceTo('50'); pg1 = await gl(); const pl1 = (await A2.rj()).lotn.grill;
  T('เซิร์ฟเวอร์กลับมา: เปลี่ยนราคาได้ ได้เลขแผงใหม่ ของเท่าเดิม', pg1 && pg1.p === 50 && pg1.put === pg0.put - pg0.sold && pg1.lot === pl1 && pg1.lot > pl0 && (await A2.rj()).g.grill === pgb && sy.some(x => /ตั้งราคาปลาย่างไม้ไผ่ใหม่เป็นไม้ละ 50 อีแปะ/.test(x)), [pg0, pg1, pl0, pl1, sy]);
  for (let i = 0; i < 80 && !new RegExp('g\\.' + pl1.toString(36) + '\\.' + pg1.put + '\\.50').test((list() || {}).m || ''); i++) await sleep(300); T('ป้ายกิจการเป็นแผงราคาใหม่', new RegExp('g\\.' + pl1.toString(36) + '\\.' + pg1.put + '\\.50').test(list().m), list());
  await A2.play(); await A2.ev('(window.__RJ200.BZ.permT=0,1)');/* ล้างเวลาที่เซิร์ฟเวอร์ปฏิเสธ ซึ่งชุดทดสอบจงใจทำ ไม่ให้ไปนับเป็นข้อค้างตอนปิดท้าย */
  // ---------- ร้านของชาวเมือง ----------
  await B.ev('(S.rj200.cash=200,S.rj200.st=20,S.rj200.stT=Date.now(),S.rj200.bathT=0,S.rj200.g.grill=0,1)'); s = await openShop(B, /โรงเตี๊ยมริมท่า/);
  T('ร้านของชาวเมือง: มีขายตลอด ราคาเป็นเพดาน', s.rj === 'bzv' && /^ปลาย่างไม้ไผ่ ราคาไม้ละ 40 อีแปะ มีขายตลอด กินแล้วแรงกายเพิ่ม 22$/.test(s.items[0]) && /^ท้อเชื่อม ราคาถ้วยละ 28 อีแปะ มีขายตลอด/.test(s.items[1]), s.items);
  const w0 = hub.writes; t0 = await B.mark(); await B.press('enter', 200); await B.press('enter', 200); sy = await B.says(t0); o = await B.rj(); s = await B.st();
  T('ซื้อจากร้านชาวเมือง 2 ไม้: ได้ของ หักเงิน เมนูอัปเดต', o.g.grill === 2 && o.cash === 120 && /^เงินของเจ้า 120 อีแปะ/.test(s.items[2]) && sy.some(x => /ซื้อปลาย่างไม้ไผ่ 1 ไม้ จากโรงเตี๊ยมริมท่า จ่าย 40 อีแปะ/.test(x)), [o.g.grill, o.cash, s.items, sy]);
  T('ซื้อจากร้านชาวเมืองไม่เขียนยอดซื้อขึ้นเซิร์ฟเวอร์', !Object.keys(hub.getAt('bossdmg') || {}).some(k => /@/.test(k)));
  s = await openShop(B, /ร้านยาหมอเฉิน/); t0 = await B.mark(); await B.ev('(mn.i=1,1)'); await B.press('enter', 250); sy = await B.says(t0); o = await B.rj();
  T('อาบน้ำที่ร้านยาชาวเมือง: แรงกายเพิ่ม 50 จ่าย 60', o.cash === 60 && o.st >= 70 && o.st <= 71 && sy.some(x => /จ่าย 60 อีแปะ ให้ร้านยาหมอเฉิน แล้วลงแช่น้ำสมุนไพรอุ่น/.test(x)), [o.cash, o.st, sy]);
  t0 = await B.mark(); await B.press('enter', 250); sy = await B.says(t0); T('อาบซ้ำที่ร้านชาวเมืองก่อนครบเวลาไม่ได้', sy.some(x => /เพิ่งอาบน้ำสมุนไพรไป/.test(x)) && (await B.rj()).cash === 60, sy);
  await B.ev('(S.rj200.cash=10,1)'); await B.ev('(mn.i=0,1)'); t0 = await B.mark(); await B.press('enter', 250); sy = await B.says(t0); T('เงินไม่พอที่ร้านชาวเมือง', sy.some(x => /เงินไม่พอ ต้องใช้ 55 อีแปะ เจ้ามี 10/.test(x)) && (await B.rj()).g.balm === 0, sy); await B.play();
  hub.setOffline(B.page, true); await sleep(600); await B.ev('(S.rj200.cash=100,window.__RJ200.BZ.mk=null,window.__MP_OFF=1,1)'); t0 = await B.mark(); await B.tp(MKT[0], MKT[1]); await ent(B); await sleep(500); s = await B.st(); sy = await B.says(t0);
  T('ออฟไลน์: ลานกิจการเห็นเฉพาะร้านของชาวเมือง', s.rj === 'bzk' && /^ลานกิจการชาวเมือง 2 กิจการ$/.test(s.t) && sy.some(x => /เห็นเฉพาะร้านของชาวเมือง/.test(x)), [s, sy]);
  await B.press('enter', 300); await B.ev('(mn.i=1,1)'); await B.press('enter', 250); T('ออฟไลน์: ซื้อจากร้านชาวเมืองได้', (await B.rj()).g.candy >= 1 && (await B.rj()).cash === 72, await B.rj());
  await B.play(); await B.ev('(window.__MP_OFF=0,1)'); hub.setOffline(B.page, false); await sleep(1500);
  // ---------- กดมั่ว ----------
  const KS = ['1', '2', '3', 'enter', 'enter', 'enter', 'esc', 'up', 'down', 'down', '-', 'm', 'i'];
  let seed = 777; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const X of [A2, B]) { await X.play(); await X.ev('(S.rj200.cash=300,S.rj200.g.candy=5,1)'); await X.tp(GUILD[0], GUILD[1]); t0 = await X.mark();
    for (let i = 0; i < 220; i++) { const k = KS[Math.floor(rnd() * KS.length)]; if ((await X.ev('mode')) === 'input') { await X.page.keyboard.press('Escape'); continue } await X.press(k, 15); if (i % 25 === 0) { await sleep(120); await X.tp(i % 50 ? GUILD[0] : MKT[0], i % 50 ? GUILD[1] : MKT[1]) } }
    await X.idle(); await sleep(600); await X.play(); sy = await X.says(t0); T('กดมั่ว: ไม่มีคำพูดเสีย', !sy.some(x => /undefined|NaN|\[object/.test(x)), sy.filter(x => /undefined|NaN|\[object/.test(x)).slice(0, 4));
    T('กดมั่ว: ค่าในเซฟยังถูก', (await X.ev('window.__RJ200.T.audit(false)')) === 0 && (await X.rj()).cash >= 0); }
  // ---------- ปิดท้าย ----------
  await sleep(4500); for (const [nm, X] of [['แม่ค้า', A2], ['ลูกค้า', B], ['ลูกค้าสอง', C]]) { c = await X.chk(); T(nm + ' CHK สะอาด', c.length === 0, c); const d = await X.dgh(); T(nm + ' DGH สะอาด', d.length === 0, d); const e = X.errs(/เซิร์ฟเวอร์ไม่รับการเขียนของกิจการ|\(offline\)|ERR_FAILED/);/* ไม่นับคำเตือนจากการตัดเน็ตและปิดสิทธิ์ที่ชุดทดสอบจงใจทำ */ T(nm + ' ไม่มี error', e.length === 0, e.slice(0, 5)); T(nm + ' ตัวนับผิดพลาดเป็น 0', (await X.ev('window.__RJ200.err')) === 0, await X.ev('window.__RJ200.last')) }
  T('เครื่องแรกของแม่ค้าไม่มี error', A.errs().length === 0, A.errs().slice(0, 4));
  const bad = done('กิจการของผู้เล่น'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
