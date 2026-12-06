// รอบ 206: เกมรุ่นรอบ 205 ที่ยังค้างในแคช เปิดเซฟที่มีข้อมูลโลกปัจจุบัน แล้วกลับมารุ่นรอบ 206 (ทดสอบเท่านั้น) ใช้: node r206/t_old206.js ไฟล์รุ่นก่อน ไฟล์รุ่นใหม่
// เหตุการณ์จริง: GitHub Pages แคชไฟล์ราว 10 นาทีหลังลงเว็บ ผู้บงการเข้าโลกปัจจุบันด้วยรุ่นใหม่ แล้วเครื่องอื่นยังได้รุ่นเก่า (ไม่มีเขตโลกปัจจุบัน)
// ต้องไม่พัง ข้อมูลโลกปัจจุบันในเซฟต้องไม่หาย ตำแหน่งต้องไม่หาย (รุ่นเก่าจำตำแหน่งไว้ 30 วินาทีตามระบบรอบ 54) และกลับมารุ่นใหม่แล้วอยู่ที่เดิม
const { Harness } = require('../ffb/harness');
const { wrap, sleep, T, done } = require('../r201/lib');
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const J = JSON.stringify;
const MWS = "(()=>{const o=S.mw;return o===undefined?null:JSON.parse(JSON.stringify(o))})()";
(async () => {
  const OLD = process.argv[2], NEW = process.argv[3]; if (!OLD || !NEW) { console.error('ใช้: node r206/t_old206.js ไฟล์รุ่นก่อน ไฟล์รุ่นใหม่'); process.exit(2) }
  const dev = async H => { const c = await H.mkCtx(); await c.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} }); return c };
  const H1 = new Harness({ file: NEW, extra: DEVX }); await H1.start();
  const A = wrap(await H1.client('ทดสอบข้ามรุ่น', 'mwold206@test.x', { ctx: await dev(H1) }));
  await A.ev("(window.__NEWACC=false,1)"); await sleep(1500);
  await A.ev("(window.__MW.sys.act.go(),1)"); await sleep(1500);
  await A.ev("(tele(12150,40108,'ทดสอบ'),mode='play',mn=null,1)"); await sleep(600);
  await A.ev('(save(),1)'); await sleep(4000);
  const m1 = await A.ev(MWS), p1 = await A.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]');
  T('ก รุ่นรอบ 206: มาโลกปัจจุบันแล้ว ข้อมูลโลกปัจจุบันอยู่ในเซฟ ยืนในซอยรื่นรมย์ 2', !!m1 && m1.visits === 1 && J(p1) === J([12150, 40108, 'mw1']) && A.errs().length === 0, [m1, p1, A.errs()]);
  await A.page.close(); await H1.close();

  const H2 = new Harness({ file: OLD, extra: DEVX }); H2.hub = H1.hub; await H2.start();
  const B = wrap(await H2.client('ทดสอบข้ามรุ่น', 'mwold206@test.x', { ctx: await dev(H2) })); await B.ev("(window.__NEWACC=false,1)"); await sleep(6000);
  const m2 = await B.ev(MWS), p2 = await B.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id,!!window.__BOOTP,!!window.__MW]'), c2 = await B.chk();
  T('ข รุ่นรอบ 205 เปิดเซฟที่มีข้อมูลโลกปัจจุบัน: ไม่มี error ตัวตรวจไม่ฟ้อง ข้อมูลโลกปัจจุบันไม่หาย ยืนบนเขตที่มีจริง และจำตำแหน่งเดิมไว้', B.errs().length === 0 && c2.length === 0 && J(m2) === J(m1) && !!p2[2] && p2[3] === true && p2[4] === false, [B.errs().slice(0, 4), c2, m2, p2]);
  await B.ev('(save(),1)'); await sleep(4000);
  await B.page.close(); await H2.close();

  const H3 = new Harness({ file: NEW, extra: DEVX }); H3.hub = H1.hub; await H3.start();
  const C = wrap(await H3.client('ทดสอบข้ามรุ่น', 'mwold206@test.x', { ctx: await dev(H3) })); await C.ev("(window.__NEWACC=false,1)"); await sleep(5000);
  const m3 = await C.ev(MWS), p3 = await C.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]'), c3 = await C.chk(), sy = await C.ev("window.__SAYS.map(x=>x[1]).filter(t=>/กลับมาที่เดิม/.test(t))");
  T('ค กลับมารุ่นรอบ 206: ข้อมูลโลกปัจจุบันครบ กลับมาที่เดิมในโลกปัจจุบัน ตัวตรวจไม่ฟ้อง ไม่มี error', J(m3) === J(m1) && J(p3) === J(p1) && sy.some(t => /หมู่บ้านรื่นรมย์ โลกปัจจุบัน/.test(t)) && c3.length === 0 && C.errs().length === 0, [m3, p3, sy, c3, C.errs().slice(0, 3)]);
  const bad = done('เกมรุ่นรอบ 205 ในแคชกับเซฟที่มีโลกปัจจุบัน'); await H3.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
