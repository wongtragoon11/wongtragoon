// รอบ 207: เซฟข้ามรุ่นระหว่างรอบ 206 (ลงเว็บอยู่) กับรอบ 207 (ทดสอบเท่านั้น) ใช้: node r207/t_old207.js ไฟล์รอบ206 ไฟล์รอบ207
// เหตุการณ์จริง: GitHub Pages แคชไฟล์ราว 10 นาทีหลังลงเว็บ เครื่องหนึ่งได้รุ่นใหม่ อีกเครื่องยังได้รุ่นเก่า บัญชีเดียวกันจึงเปิดเซฟสลับรุ่นได้
// รอบ 207 เพิ่มช่องเซฟของร่างคนธรรมดาในโลกปัจจุบัน (เงินสด cash กระเป๋า bag) ต้องไม่พัง ไม่หาย ทั้งสองทิศ:
//   เซฟรอบ 206 (ยังไม่มีช่องใหม่) เปิดด้วยรอบ 207 ต้องได้ค่าตั้งต้น / เซฟรอบ 207 เปิดด้วยรอบ 206 ช่องใหม่ต้องไม่ถูกลบ / กลับมารอบ 207 ค่าต้องเท่าเดิม
const { Harness } = require('../ffb/harness');
const { wrap, sleep, T, done } = require('../r201/lib');
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const J = JSON.stringify;
const MWS = "(()=>{const o=S.mw;return o===undefined?null:JSON.parse(JSON.stringify(o))})()";
const POS = '[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]';
(async () => {
  const OLD = process.argv[2], NEW = process.argv[3]; if (!OLD || !NEW) { console.error('ใช้: node r207/t_old207.js ไฟล์รอบ206 ไฟล์รอบ207'); process.exit(2) }
  const dev = async H => { const c = await H.mkCtx(); await c.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} }); return c };
  const open = async (file, hub) => { const H = new Harness({ file, extra: DEVX }); if (hub) H.hub = hub; await H.start(); const A = wrap(await H.client('ทดสอบข้ามรุ่น', 'mwold207@test.x', { ctx: await dev(H) })); await A.ev('(window.__NEWACC=false,1)'); return { H, A } };

  // 1) รอบ 206: ไปโลกปัจจุบัน ยืนในซอยรื่นรมย์ 2 แล้วบันทึก (เซฟยังไม่มีช่อง cash bag)
  let o = await open(OLD); let A = o.A; const hub = o.H.hub; await sleep(1500);
  await A.ev('(window.__MW.sys.act.go(),1)'); await sleep(1500);
  await A.ev("(tele(12150,40108,'ทดสอบ'),mode='play',mn=null,1)"); await sleep(600);
  await A.ev('(save(),1)'); await sleep(4000);
  const m1 = await A.ev(MWS), p1 = await A.ev(POS), v1 = await A.ev('window.__MW.v');
  T('ก รุ่นรอบ 206: มาโลกปัจจุบันแล้ว เซฟมีข้อมูลโลกปัจจุบันแบบเดิม (ยังไม่มีเงินสดและกระเป๋าของร่างคนธรรมดา)', v1 === 206 && !!m1 && m1.visits === 1 && m1.cash === undefined && m1.bag === undefined && J(p1) === J([12150, 40108, 'mw1']) && A.errs().length === 0, [v1, m1, p1, A.errs()]);
  await A.page.close(); await o.H.close();

  // 2) รอบ 207 เปิดเซฟของรอบ 206
  o = await open(NEW, hub); A = o.A; await sleep(6000);
  const m2 = await A.ev(MWS), p2 = await A.ev(POS), c2 = await A.chk(), v2 = await A.ev('[window.__MW.v,window.__MW.hw()]');
  const keep = k => J(m2[k]) === J(m1[k]);
  T('ข รุ่นรอบ 207 เปิดเซฟรอบ 206: ได้เงินสดตั้งต้น 1,000 บาท โทรศัพท์และกระเป๋าสตางค์อย่างละ 1 ข้อมูลเดิมทุกช่องเท่าเดิม ยืนที่เดิมในร่างคนธรรมดา ตัวตรวจไม่ฟ้อง ไม่มี error', v2[0] === 207 && v2[1] === 'mw' && !!m2 && m2.cash === 1000 && J(m2.bag) === J({ phone: 1, wallet: 1 }) && ['v', 'first', 'visits', 'steps'].every(keep) && J(p2) === J(p1) && c2.length === 0 && A.errs().length === 0, [v2, m2, p2, c2, A.errs().slice(0, 4)]);
  // ใช้เงินไปบางส่วน (ค่าที่ไม่ใช่ค่าตั้งต้น จะได้รู้ว่าไม่ถูกตั้งใหม่) แล้วบันทึก
  await A.ev('(S.mw.cash=765,save(),1)'); await sleep(4000);
  const m2b = await A.ev(MWS), c2b = await A.chk();
  T('ข2 เงินสดเปลี่ยนเป็น 765 บาท บันทึกแล้ว ตัวตรวจไม่ฟ้อง', m2b.cash === 765 && c2b.length === 0 && A.errs().length === 0, [m2b, c2b]);
  await A.page.close(); await o.H.close();

  // 3) รอบ 206 (ค้างในแคช) เปิดเซฟของรอบ 207
  o = await open(OLD, hub); A = o.A; await sleep(6000);
  const m3 = await A.ev(MWS), p3 = await A.ev(POS), c3 = await A.chk();
  T('ค รุ่นรอบ 206 เปิดเซฟรอบ 207: ไม่มี error ตัวตรวจไม่ฟ้อง ช่องใหม่ (เงินสด 765 กระเป๋า) ไม่ถูกลบ ยืนที่เดิม', A.errs().length === 0 && c3.length === 0 && !!m3 && m3.cash === 765 && J(m3.bag) === J(m2b.bag) && m3.visits === m2b.visits && J(p3) === J(p1), [A.errs().slice(0, 4), c3, m3, p3]);
  await A.ev('(save(),1)'); await sleep(4000);
  const m3b = await A.ev(MWS);
  await A.page.close(); await o.H.close();

  // 4) กลับมารอบ 207
  o = await open(NEW, hub); A = o.A; await sleep(6000);
  const m4 = await A.ev(MWS), p4 = await A.ev(POS), c4 = await A.chk(), run = await A.ev("(()=>{const M=window.__MW;return [M.hw(),M.chk().length,M.err]})()");
  T('ง กลับมารุ่นรอบ 207: เงินสด 765 และกระเป๋าเท่าเดิม ยืนที่เดิมในร่างคนธรรมดา ตัวตรวจไม่ฟ้อง ไม่มี error', !!m4 && m4.cash === 765 && J(m4.bag) === J(m3b.bag) && J(p4) === J(p1) && run[0] === 'mw' && run[1] === 0 && c4.length === 0 && A.errs().length === 0, [m4, p4, run, c4, A.errs().slice(0, 4)]);
  const bad = done('เซฟข้ามรุ่น รอบ 206 กับรอบ 207'); await o.H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
