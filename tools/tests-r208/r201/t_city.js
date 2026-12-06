// รอบ 201: ผู้เล่นทั่วไปเดินทางไปดาวเหรินเจียน ขึ้นทะเบียน ทำทุกอาชีพในเมือง ซื้อขาย กลับ และโหลดใหม่ (ทดสอบเท่านั้น)
const { mk, wrap, sleep, T, done, X0, Y0 } = require('./lib');
(async () => {
  const H = await mk(process.argv[2]);
  const A = wrap(await H.client('ทดสอบชาวเมือง', 'city@test.x')); await A.focus();
  T('ผู้เล่นทั่วไป ดาวเปิดแล้ว', (await A.ev('[devAcct(),window.__RJ200.ok(),window.__RJ200.OPEN]')).join() === 'false,true,true');
  T('เซฟเดิมยังไม่มีข้อมูลดาว', (await A.rj()) === null);
  let t0 = await A.mark(); await A.press('-', 300); let s = await A.st(), sy = await A.says(t0);
  T('สมุดอาชีพก่อนเคยไป: บอกให้ไปที่แท่นค่ายกล ไม่สร้างข้อมูล', s.mode === 'play' && sy.some(x => /ยังไม่เคยไป/.test(x)) && (await A.rj()) === null, sy);
  await A.tp(306, 306); await A.press('enter', 400); s = await A.st();
  T('แท่นค่ายกล: เปิดเมนู 3 ข้อ', s.mode === 'menu' && s.items && s.items.length === 3 && /ก้าวเข้าค่ายกล/.test(s.items[0]), s);
  await A.press('down'); t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('ฟังเรื่องดาว', sy.some(x => /ดาวของปุถุชน/.test(x)), sy);
  await A.press('up'); await A.press('enter', 600); s = await A.st();
  T('ถึงเมืองหลินเจียง', s.z === 'rj1' && s.x === X0 + 300 && s.y === Y0 + 301 && s.mode === 'play', s);
  let o = await A.rj(); T('ข้อมูลดาวเริ่มต้นครบ รวมช่องของรอบ 201', o && o.cash === 0 && o.reg === 0 && o.st === 100 && o.rec.join() === 'lj,jh' && o.full === 0 && o.robe === 0 && o.biz === null && o.pend === null && Object.keys(o.g).length === 18 && Object.keys(o.xp).length === 19 && o.g.bloom === 0 && o.xp.trade === 0, o);
  await A.ev("(S.step=25,S.qi=mqi(),1)"); t0 = await A.mark(); await A.ev('(A.fly(),1)'); s = await A.st(); sy = await A.says(t0);
  T('เหาะไม่ได้บนดาว', !s.fl && sy.some(x => /เหาะไม่ได้/.test(x)), [s.fl, sy]);
  t0 = await A.mark(); const us = await A.ev("(S.slots[0]=S.slots[0]||(S.known&&S.known[0])||'qpalm',useSlot(0))"); sy = await A.says(t0);
  // รอบ 207: ข้อความเปลี่ยนตามกฎร่างคนธรรมดาในโลกมนุษย์ (กฎหมวด 34)
  T('ใช้วิชาไม่ได้บนดาว (ร่างคนธรรมดาไม่มีวิชา)', us === 0 && sy.some(x => x === 'ร่างคนธรรมดาบนดาวเหรินเจียนไม่มีวิชา'), [us, sy]);
  T('ทั้งดาวเป็นเขตปลอดภัย', (await A.ev(`[safeAt9(${X0 + 50},${Y0 + 50}),safeAt9(8010,41510),canFly()]`)).join() === 'true,true,false');
  await A.ev('(S.fl=true,1)'); await sleep(900); T('ถูกพาลงพื้นถ้าลอยอยู่ (จำลองค่าเสีย)', (await A.ev('S.fl')) === false);
  await sleep(5000); s = await A.st(); T('ผู้เล่นทั่วไปไม่ถูกส่งกลับ', s.z === 'rj1', s);
  await A.play(); await A.press('m', 300); s = await A.st();
  const PL = ['ศาลาทะเบียนราษฎร์', 'โรงน้ำชาสมาคม', 'สมาคมการค้า', 'ลานกิจการชาวเมือง', 'สวนโบตั๋น', 'เรือนเลี้ยงไหม', 'เนินสมุนไพร', 'เรือนจัดดอกไม้', 'โรงทอผ้าและตัดเย็บ', 'เตาปรุงยา'];
  T('กดเอ็มเห็นสถานที่ในเมืองรวมที่ใหม่', s.mode === 'menu' && PL.every(p => (s.items || []).some(x => x.includes(p))), PL.filter(p => !(s.items || []).some(x => x.includes(p))));
  console.log('  สถานที่ในเมนูเอ็ม', (s.items || []).length); await A.play();
  // ทะเบียนราษฎร์
  await A.tp(X0 + 312, Y0 + 293); await A.press('enter', 300); s = await A.st(); T('ทะเบียน: เมนู', s.mode === 'menu' && /ขึ้นทะเบียนราษฎร์ รับทุนตั้งตัว 300/.test(s.items[0]), s);
  await A.press('enter', 300); o = await A.rj(); s = await A.st(); T('ทะเบียน: ได้ 300 อีแปะ', o.reg === 1 && o.cash === 300 && s.mode === 'play', [o.reg, o.cash, s.mode]);
  await A.press('enter', 300); s = await A.st(); T('ทะเบียน: ครั้งที่สองไม่ได้เงินซ้ำ', /ขึ้นทะเบียนราษฎร์แล้ว/.test(s.items[0]), s.items); await A.press('enter', 200); T('ทะเบียน: เงินไม่เพิ่ม', (await A.rj()).cash === 300); await A.play();
  // งานเก็บเกี่ยว 8 อย่าง
  const WKP = { leaf: [480, 160], wood: [120, 140], water: [288, 292], clay: [180, 548], peach: [70, 200], bloom: [545, 400], cocoon: [60, 360], herb: [40, 262] };
  for (const k of Object.keys(WKP)) {
    await A.ev('(S.rj200.st=100,S.rj200.stT=Date.now(),1)'); await A.tp(X0 + WKP[k][0], Y0 + WKP[k][1] + 1); const g0 = (await A.rj()).g[k];
    for (let i = 0; i < 6; i++) await A.press('enter', 30);
    let r = await A.rj(); T('งาน ' + k + ': กดรัว 6 ครั้งได้ครั้งเดียว', r.g[k] >= g0 + 1 && r.g[k] <= g0 + 5 && 100 - r.st >= 2 && 100 - r.st <= 3, [g0, r.g[k], r.st]);
    await sleep(1650); await A.press('enter', 200); const r2 = await A.rj(); T('งาน ' + k + ': ครั้งที่สองหลังพัก ฝีมือขึ้น', r2.g[k] > r.g[k] && r2.xp[k] === 2, [r.g[k], r2.g[k], r2.xp[k]]);
  }
  await A.ev('(S.rj200.st=1,S.rj200.stT=Date.now(),1)'); await A.tp(X0 + 545, Y0 + 401); await sleep(1500); t0 = await A.mark(); const gl = (await A.rj()).g.bloom; await A.press('enter', 200); sy = await A.says(t0);
  T('แรงกายหมดทำงานไม่ได้', (await A.rj()).g.bloom === gl && sy.some(x => /แรงกายไม่พอ/.test(x)), sy);
  await sleep(2600); o = await A.rj(); T('สมุดสะสมนับของที่เก็บได้ 8 ชนิด และให้รางวัลครบ 6 ชนิด', Object.keys(o.seen).length === 8 && o.col === 1 && o.cash === 340, [o.seen, o.col, o.cash]);
  await A.ev('(S.rj200.st=100,S.rj200.stT=Date.now(),S.rj200.g.wood=20,S.rj200.g.fish=3,S.rj200.g.clay=7,S.rj200.g.peach=5,S.rj200.g.water=6,S.rj200.g.bloom=14,S.rj200.g.cocoon=10,S.rj200.g.herb=3,1)');
  // โรงทำของเดิม
  await A.tp(X0 + 330, Y0 + 541); await A.press('enter', 300); s = await A.st(); T('ครัว: เมนู 3 รายการ', s.mode === 'menu' && s.items.length === 3 && /ทำปลาย่างไม้ไผ่/.test(s.items[0]), s.items);
  for (let i = 0; i < 5; i++) await A.press('enter', 30); o = await A.rj(); T('ครัว: กดรัวได้ชิ้นเดียว', o.g.grill >= 1 && o.g.grill <= 2 && o.g.fish === 2 && o.g.wood === 19, o.g);
  s = await A.st(); T('ครัว: ข้อความในเมนูอัปเดตในที่เดิม', s.mode === 'menu' && new RegExp('ตอนนี้มี ' + o.g.grill + ' ไม้').test(s.items[0]) && s.i === 0, s.items);
  await sleep(1300); await A.press('down'); await A.press('enter', 250); o = await A.rj(); T('ครัว: ท้อเชื่อม', o.g.candy >= 1 && o.g.peach === 3 && o.g.water === 5, o.g);
  await A.ev('(S.rj200.g.peach=1,1)'); await sleep(1300); t0 = await A.mark(); await A.press('enter', 250); sy = await A.says(t0); T('ครัว: วัตถุดิบไม่พอ', sy.some(x => /วัตถุดิบไม่พอ ขาด ลูกท้อ อีก 1 ลูก/.test(x)), sy); await A.press('esc', 200);
  await A.tp(X0 + 200, Y0 + 521); await A.press('enter', 300); await A.press('enter', 300); o = await A.rj(); T('โรงเผาถ้วย: ได้ถ้วย', o.g.cup >= 1 && o.g.clay === 4 && o.xp.pot === 2, o.g); await A.press('esc', 200);
  await sleep(1300); await A.tp(X0 + 150, Y0 + 171); await A.press('enter', 300); await A.press('enter', 300); o = await A.rj(); T('โรงสานไผ่: ได้ตะกร้า', o.g.basket >= 1 && o.xp.weave === 2, o.g); await A.press('esc', 200);
  // โรงทำของใหม่
  await A.ev('(S.rj200.g.basket=Math.max(1,S.rj200.g.basket),1)'); const bk = (await A.rj()).g.basket;
  await sleep(1300); await A.tp(X0 + 530, Y0 + 383); await A.press('enter', 300); s = await A.st(); T('เรือนจัดดอกไม้: เมนู 3 รายการ', s.mode === 'menu' && s.items.length === 3 && /^ทำช่อดอกโบตั๋น ใช้ ดอกโบตั๋น 4 ดอก แรงกาย 2 ขายได้ช่อละ 18 อีแปะ/.test(s.items[0]) && /^ทำกระเช้าดอกไม้ ใช้ ดอกโบตั๋น 5 ดอก ตะกร้าไผ่สาน 1 ใบ/.test(s.items[1]), s.items);
  await A.press('enter', 300); o = await A.rj(); T('จัดช่อดอกโบตั๋น', o.g.bouquet >= 1 && o.g.bloom === 10 && o.xp.florist === 2, o.g);
  await sleep(1300); await A.press('down'); await A.press('enter', 300); o = await A.rj(); T('จัดกระเช้าดอกไม้ ใช้ตะกร้าไผ่', o.g.fbasket >= 1 && o.g.bloom === 5 && o.g.basket === bk - 1 && o.xp.florist === 4, o.g); await A.press('esc', 200);
  await sleep(1300); await A.tp(X0 + 82, Y0 + 381); await A.press('enter', 300); s = await A.st(); T('โรงทอผ้า: เมนู 3 รายการ', s.items.length === 3 && /^ทำผ้าไหม ใช้ รังไหม 5 รัง/.test(s.items[0]) && /^ทำชุดผ้าไหมปักลาย ใช้ ผ้าไหม 2 พับ ดอกโบตั๋น 3 ดอก/.test(s.items[1]), s.items);
  await A.press('enter', 300); await sleep(1300); await A.press('enter', 300); o = await A.rj(); T('ทอผ้าไหม 2 ครั้ง', o.g.cloth >= 2 && o.g.cocoon === 0 && o.xp.tailor === 4, o.g);
  await A.ev('(S.rj200.g.cloth=2,1)'); await sleep(1300); await A.press('down'); await A.press('enter', 300); o = await A.rj(); T('ตัดชุดผ้าไหมปักลาย', o.g.robe >= 1 && o.g.cloth === 0 && o.g.bloom === 2 && o.xp.tailor === 6, o.g); await A.press('esc', 200);
  await sleep(1300); await A.tp(X0 + 104, Y0 + 289); await A.press('enter', 300); s = await A.st(); T('เตาปรุงยา: เมนู 2 รายการ', s.items.length === 2 && /^ทำยาหอมบำรุงกำลัง ใช้ สมุนไพรสด 3 กำ น้ำพุหวาน 2 ถัง/.test(s.items[0]), s.items);
  await A.press('enter', 300); o = await A.rj(); T('ปรุงยาหอม', o.g.balm >= 1 && o.g.herb === 0 && o.g.water === 3 && o.xp.med === 2, o.g); await A.press('esc', 200);
  // กินและสวมชุด
  await A.ev('(S.rj200.st=20,S.rj200.stT=Date.now(),S.rj200.full=0,S.rj200.fullT=Date.now(),S.rj200.g.balm=1,S.rj200.g.robe=1,1)'); await A.press('-', 300); s = await A.st(); const iu = (s.items || []).findIndex(x => /^กินและใช้ของในตะกร้า/.test(x));
  T('สมุดอาชีพ: 31 รายการ (รอบ 202 เพิ่มชาวเมืองและงานฝากตัว) ข้อความไม่เสีย', s.mode === 'menu' && /สมุดอาชีพและกิจการ/.test(s.t) && s.items.length === 3 + 19 + 9 && s.items.every(x => typeof x === 'string' && x && !/undefined|NaN|\[object/.test(x)) && iu > 0, [s.items && s.items.length, s.items]);
  await A.ev(`(mn.i=${iu},1)`); await A.press('enter', 300); await A.ev('(mn.i=2,1)'); t0 = await A.mark(); await A.press('enter', 250); o = await A.rj(); sy = await A.says(t0);
  T('ดื่มยาหอม: แรงกายเพิ่ม 30', o.st === 50 && o.full === 30 && o.g.balm === 0 && sy.some(x => /ดื่มยาหอมบำรุงกำลังแล้ว แรงกาย 50 จาก 100 ความอิ่ม 30 จาก 100/.test(x)), [o.st, o.full, sy]);
  t0 = await A.mark(); await A.press('enter', 250); sy = await A.says(t0); T('ไม่มียาหอมแล้ว บอกที่หา', sy.some(x => /ไม่มียาหอมบำรุงกำลังในตะกร้า ทำเองที่เตาปรุงยาหลังร้านยา/.test(x)), sy);
  await A.ev('(mn.i=3,1)'); t0 = await A.mark(); await A.press('enter', 250); o = await A.rj(); s = await A.st(); T('สวมชุดผ้าไหม', o.robe === 1 && o.g.robe === 0 && /^เจ้าสวมชุดผ้าไหมปักลายอยู่/.test(s.items[3]), [o.robe, s.items[3]]);
  await A.press('enter', 250); T('สวมซ้ำไม่กินชุดเพิ่ม', (await A.rj()).robe === 1); await A.press('esc', 300); s = await A.st(); T('Escape จากเมนูกิน กลับสมุดอาชีพ', s.mode === 'menu' && /สมุดอาชีพ/.test(String(s.t)), s.t); await A.play();
  // ตกปลา
  await A.ev('(S.rj200.st=100,S.rj200.stT=Date.now(),1)'); await A.tp(X0 + 300, Y0 + 551); t0 = await A.mark(); await A.press('enter', 200); sy = await A.says(t0); T('ตกปลา: เหวี่ยงเบ็ด', sy.some(x => /เหวี่ยงเบ็ดลงแม่น้ำ/.test(x)), sy);
  t0 = await A.mark(); await A.press('enter', 200); sy = await A.says(t0); T('ตกปลา: ดึงเร็วไป', sy.some(x => /ดึงเบ็ดเร็วไป/.test(x)), sy);
  const f0 = (await A.rj()).g.fish; await A.press('enter', 200); let cue = 0; for (let i = 0; i < 60 && !cue; i++) { await sleep(200); cue = await A.ev('(window.__RJ200.T.st().FI||{}).cue||0') }
  T('ตกปลา: มีเสียงปลาฮุบ', cue > 0); await A.press('enter', 250); o = await A.rj(); T('ตกปลา: ได้ปลา', o.g.fish > f0 && o.xp.fish === 2, [f0, o.g.fish]);
  await A.press('enter', 200); cue = 0; for (let i = 0; i < 60 && !cue; i++) { await sleep(200); cue = await A.ev('(window.__RJ200.T.st().FI||{}).cue||0') } t0 = await A.mark(); await sleep(3200); sy = await A.says(t0); T('ตกปลา: ช้าไปปลาหนี', sy.some(x => /ปลากินเหยื่อแล้วหนีไป/.test(x)) && (await A.ev('window.__RJ200.T.st().FI')) === null, sy);
  await A.press('enter', 200); await A.tp(X0 + 300, Y0 + 500); await sleep(800); T('ตกปลา: เดินออกเบ็ดเก็บเอง', (await A.ev('window.__RJ200.T.st().FI')) === null);
  // กุลีท่าเรือ
  await A.ev('(S.rj200.st=100,S.rj200.stT=Date.now(),1)'); await A.tp(X0 + 440, Y0 + 553); await A.press('enter', 300); s = await A.st(); T('ท่าเรือ: เมนูรับงาน', s.mode === 'menu' && /รับงานแบกลัง/.test(s.items[0]), s.items);
  const c0 = (await A.rj()).cash; await A.press('enter', 300); o = await A.rj(); T('ท่าเรือ: รับงานแล้ว', o.job && o.job.k === 'port', o.job);
  await A.press('enter', 300); s = await A.st(); T('ท่าเรือ: มีงานค้างรับซ้ำไม่ได้', s.mode === 'menu' && /เจ้าแบกลังอยู่/.test(s.items[0]), s.items); await A.press('esc', 200);
  await A.tp(X0 + 330, Y0 + 301); await A.press('enter', 300); s = await A.st(); T('โรงส่งสาร: แบกลังอยู่รับห่อไม่ได้', s.mode === 'menu' && /เจ้าแบกลังสินค้าอยู่/.test(s.items[0]), s.items); await A.press('esc', 200);
  await A.tp(X0 + 130, Y0 + 431); await A.press('enter', 300); o = await A.rj(); T('โกดัง: ได้ค่าแรง 24', o.job === null && o.cash === c0 + 24 && o.xp.port === 3, [o.job, o.cash, c0]);
  await A.press('enter', 300); T('โกดัง: ส่งซ้ำไม่ได้เงิน', (await A.rj()).cash === c0 + 24);
  // คนส่งของ
  await A.tp(X0 + 330, Y0 + 301); await A.press('enter', 300); s = await A.st(); T('โรงส่งสาร: มีงาน 2 งาน', s.mode === 'menu' && s.items.length === 3 && /รับห่อของไปส่ง/.test(s.items[0]) && s.items[0] !== s.items[1], s.items);
  await A.press('enter', 300); o = await A.rj(); T('โรงส่งสาร: รับห่อแล้ว', o.job && o.job.k === 'mail' && o.job.to >= 0 && o.job.to < 4 && o.job.pay > 8, o.job);
  const RP = [[500, 110], [90, 300], [520, 420], [200, 470]], to = o.job.to, pay = o.job.pay, wrong = (to + 1) % 4, c1 = o.cash;
  await A.tp(X0 + RP[wrong][0], Y0 + RP[wrong][1] + 1); await A.press('enter', 300); o = await A.rj(); T('ส่งผิดคน: ไม่ได้เงิน งานยังอยู่', o.cash === c1 && o.job && o.job.to === to, o.job);
  await A.tp(X0 + RP[to][0], Y0 + RP[to][1] + 1); await A.press('enter', 300); o = await A.rj(); T('ส่งถูกคน: ได้ค่าส่ง', o.job === null && o.cash === c1 + pay && o.xp.mail === 3, [o.cash, c1, pay]);
  // ร้านชำ
  await A.tp(X0 + 270, Y0 + 323); await A.press('enter', 300); s = await A.st(); T('ร้านชำ: เมนู 10 รายการ', s.mode === 'menu' && s.items.length === 10 && /ใบชาหลงจิ่ง 10 ที่ ราคา 30/.test(s.items[0]), s.items);
  const c2 = (await A.rj()).cash; await A.press('enter', 200); await A.press('enter', 200); o = await A.rj(); s = await A.st();
  T('ร้านชำ: ซื้อ 2 ห่อ', o.stock.lj === 20 && o.cash === c2 - 60 && /ตอนนี้มี 20/.test(s.items[0]) && new RegExp('เงินที่มี ' + o.cash).test(s.items[9]), [o.stock.lj, o.cash, s.items[0], s.items[9]]);
  await A.ev('(S.rj200.cash=5,1)'); t0 = await A.mark(); await A.press('enter', 200); sy = await A.says(t0); T('ร้านชำ: เงินไม่พอ', (await A.rj()).stock.lj === 20 && sy.some(x => /เงินไม่พอ/.test(x)), sy); await A.press('esc', 200);
  // แผงรับซื้อ
  const PR = { leaf: 2, wood: 2, fish: 9, water: 1, clay: 2, peach: 3, grill: 16, candy: 11, cup: 15, basket: 12, bloom: 3, cocoon: 4, herb: 3, bouquet: 18, fbasket: 42, cloth: 30, robe: 95, balm: 22 };
  await A.ev('(S.rj200.cash=100,1)'); o = await A.rj(); const tot = Object.keys(o.g).reduce((a, k) => a + o.g[k] * PR[k], 0);
  await A.tp(X0 + 260, Y0 + 331); await A.press('enter', 300); s = await A.st(); T('แผงรับซื้อ: เมนู 19 รายการ ราคาตรง', s.mode === 'menu' && s.items.length === 19 && new RegExp('ได้ ' + tot + ' อีแปะ').test(s.items[18]) && /^ขายชุดผ้าไหมปักลาย \d+ ชุด ชุดละ 95 อีแปะ$/.test(s.items[16]), s.items);
  await A.press('up'); await A.press('enter', 300); o = await A.rj(); T('แผงรับซื้อ: ขายหมด ได้เงินตรง', o.cash === 100 + tot && Object.values(o.g).every(v => v === 0), [o.cash, tot, o.g]);
  await A.press('enter', 300); await A.press('up'); t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('แผงรับซื้อ: ไม่มีของ', sy.some(x => /ไม่มีของให้ขาย/.test(x)), sy); await A.press('esc', 200);
  // โต๊ะแลกเงิน ป้าย
  // รอบ 207: ผู้บงการสั่งเอาโต๊ะแลกเงินของโลกผู้ฝึกตนออกจากโลกมนุษย์ทุกใบ ตรงที่เดิมต้องไม่มีอะไรให้เปิด และทั้งดาวไม่มีผู้แลกเงิน
  await A.tp(X0 + 296, Y0 + 307); await A.press('enter', 300); s = await A.st(); const xd = await A.ev("W.filter(w=>(w.npc==='exch'||w.npc==='trade')&&(()=>{const z=zoneAt(w.x,w.y);return !!(z&&(z.rj||z.mw))})()).length"); T('โต๊ะแลกเงินถูกเอาออกแล้ว: กด Enter ที่เดิมไม่เปิดเมนูแลกเงิน ทั้งโลกมนุษย์ไม่มีผู้แลกเงิน', s.mode !== 'menu' && xd === 0, [s.mode, s.t, xd]); await A.play();
  await A.tp(X0 + 304, Y0 + 301); t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('ป้ายบอกทาง บอกอาชีพใหม่และกิจการ', sy.some(x => /เมืองการค้าริมแม่น้ำ/.test(x) && /สมาคมการค้า/.test(x) && /ลานกิจการชาวเมือง/.test(x)), sy);
  // สมุดสะสม: ครบ 12 ชนิด
  await A.ev("(['grill','candy','cup','basket','bouquet','fbasket','cloth','robe','balm','fish'].forEach(k=>{S.rj200.g[k]=1}),1)"); const cc = (await A.rj()).cash; await sleep(2600); o = await A.rj();
  T('สมุดสะสม: มีของครบ 18 ชนิด ได้รางวัลขั้นที่สองแล้ว ยังไม่ได้ขั้นสุดท้ายเพราะยังไม่เคยอาบน้ำ', Object.keys(o.seen).length === 18 && o.col === 2 && o.cash === cc, [Object.keys(o.seen).length, o.col, o.cash, cc]);
  // กลับหมู่บ้าน
  await A.tp(X0 + 300, Y0 + 299); await A.press('enter', 300); s = await A.st(); T('ค่ายกลกลับ: เมนู', s.mode === 'menu' && s.items.length === 2, s);
  await A.press('enter', 600); s = await A.st(); T('กลับถึงหมู่บ้าน', s.z === 'v' && s.x === 306 && s.y === 306 && s.mode === 'play', s);
  T('กลับมาแล้วเหาะได้ตามเดิม', (await A.ev('canFly()')) === true);
  await A.press('-', 300); s = await A.st(); T('สมุดอาชีพเปิดจากโลกผู้ฝึกตนได้', s.mode === 'menu' && /สมุดอาชีพ/.test(s.t), s.t); await A.press('esc', 200);
  // โหลดใหม่
  const before = await A.rj(); await A.ev('(save(),1)'); await sleep(1500); await A.reload(); wrap(A); await A.focus(); const after = await A.rj();
  T('โหลดใหม่ข้อมูลดาวยังอยู่ครบ', after && after.cash === before.cash && after.reg === 1 && after.robe === 1 && after.col === 2 && JSON.stringify(after.xp) === JSON.stringify(before.xp) && JSON.stringify(after.seen) === JSON.stringify(before.seen), [before, after]);
  await A.tp(X0 + 300, Y0 + 301); await A.ev('(save(),1)'); await sleep(1500); await A.reload(); wrap(A); await sleep(5000); s = await A.st(); T('โหลดใหม่ในเมือง ยังอยู่ในเมือง', s.z === 'rj1', s);
  let c = await A.chk(); T('CHK สะอาด', c.length === 0, c); const d = await A.dgh(); T('DGH สะอาด', d.length === 0, d);
  T('ไม่มี error ในคอนโซล', A.errs(/อยู่บนฟ้าทั้งที่ขั้นพลัง|อยู่บนฟ้าบนดาว/).length === 0, A.errs().slice(0, 6));
  const bl = await A.ev("(()=>{try{return JSON.parse(localStorage.getItem('ipo_bugs')||'[]').filter(b=>/รอบ 20[01]/.test(JSON.stringify(b))).slice(-5)}catch(e){return ['ERR '+e.message]}})()"); T('บันทึกบั๊กไม่มีของรอบ 200 และ 201', !bl || bl.length === 0, bl);
  T('ตัวนับผิดพลาดเป็น 0', (await A.ev('window.__RJ200.err')) === 0, await A.ev('window.__RJ200.last'));
  const bad = done('เมืองและอาชีพ'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
