// รอบ 201 ถึง 202: เกมรุ่นก่อนที่ยังค้างในแคช เปิดเซฟที่รุ่นใหม่เขียน แล้วกลับมารุ่นใหม่ ค่าของรุ่นใหม่ต้องไม่หาย (ทดสอบเท่านั้น) ใช้: node t_old.js ไฟล์รุ่นก่อน ไฟล์รุ่นใหม่
const { Harness } = require('../ffb/harness');
const { wrap, sleep, T, done, X0, Y0 } = require('./lib');
(async () => {
  const H1 = new Harness({ file: process.argv[3] }); await H1.start();
  const A = wrap(await H1.client('ทดสอบรุ่นเก่า', 'old@test.x'));
  await A.ev("(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=432,S.rj200.g.bloom=7,S.rj200.g.grill=2,S.rj200.xp.trade=9,S.rj200.robe=1,S.rj200.seen={leaf:1,bath:1},S.rj200.lotn={grill:4},S.rj200.biz={n:'ร้านข้ามรุ่น',ty:'f',lots:[{k:'grill',lot:4,put:6,p:20,seen:2,sold:2}],inc:38,cnt:2},S.rj200.tf&&(S.rj200.tf.lin.fr=200,S.rj200.tf.lin.rw=2,S.rj200.hire='leaf',S.rj200.xp.leaf=30,S.rj200.wage=77,S.rj200.up=2,S.rj200.pv.p3=6),save(),1)"); // รอบ 202: ช่องของชาวเมือง งานฝากตัว ขยายแผง ลูกค้าประจำ (ถ้าไฟล์ใหม่มี)
  await sleep(4000); const o1 = await A.rj(); await A.page.close(); await H1.close();
  const H2 = new Harness({ file: process.argv[2] }); H2.hub = H1.hub; await H2.start();
  const B = wrap(await H2.client('ทดสอบรุ่นเก่า', 'old@test.x')); await sleep(6000);
  const o2 = await B.rj(); const c2 = await B.ev('CHK.map(f=>{try{return f()}catch(e){return ["ERR "+e.message]}}).flat()');
  T('รุ่นรอบ 200 เปิดเซฟรอบ 201: ไม่มี error ตัวตรวจไม่ฟ้อง', B.errs().length === 0 && c2.length === 0, [B.errs().slice(0, 4), c2]);
  T('รุ่นรอบ 200 ไม่ลบช่องของรอบ 201', o2 && o2.cash === 432 && o2.g.bloom === 7 && o2.xp.trade === 9 && o2.robe === 1 && o2.biz && o2.biz.n === 'ร้านข้ามรุ่น' && o2.biz.lots[0].put === 6 && o2.lotn.grill === 4 && o2.seen.bath === 1 && (!o1.tf || (o2.tf && o2.tf.lin.fr === 200 && o2.tf.lin.rw === 2 && o2.hire === 'leaf' && o2.wage === 77 && o2.up === 2 && o2.pv.p3 === 6)), o2);
  await B.press('-', 400); await B.press('esc', 300); await B.ev('(S.rj200.cash=440,save(),1)'); await sleep(4000); await B.page.close(); await H2.close();
  const H3 = new Harness({ file: process.argv[3] }); H3.hub = H1.hub; await H3.start();
  const C = wrap(await H3.client('ทดสอบรุ่นเก่า', 'old@test.x')); await sleep(7000); const o3 = await C.rj(); const c3 = await C.chk();
  T('กลับมารุ่นรอบ 201: ค่าครบ กิจการยังอยู่ ตัวตรวจไม่ฟ้อง', o3 && o3.cash === 440 && o3.g.bloom === 7 && o3.g.grill === 2 && o3.xp.trade === 9 && o3.robe === 1 && o3.biz && o3.biz.lots[0].put === 6 && o3.biz.lots[0].seen === 2 && o3.lotn.grill === 4 && (!o1.tf || (o3.tf.lin.fr === 200 && o3.tf.lin.rw === 2 && o3.hire === 'leaf' && o3.wage === 77 && o3.up === 2 && o3.pv.p3 === 6 && Object.keys(o3.tf).length === 8)) && c3.length === 0 && C.errs().length === 0, [o3, c3, C.errs().slice(0, 3)]);
  let L = null; for (let i = 0; i < 40 && !L; i++) { await sleep(300); L = H1.hub.getAt('mapchat/rjbiz/' + (await C.ev('HOOK.vc().MP.auth.currentUser.uid'))) } T('กลับมารุ่นรอบ 201: ป้ายกิจการขึ้นเซิร์ฟเวอร์เอง', L && L.m === '1;f;g.4.6.20' && L.tt === 'ร้านข้ามรุ่น', L);
  const bad = done('เกมรุ่นเก่าในแคชกับเซฟรุ่นใหม่'); await H3.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
