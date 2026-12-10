// รอบ 208: เซฟข้ามรุ่นระหว่างรุ่นที่ลงเว็บอยู่กับรุ่นใหม่ ทั้งสองทิศ (ทดสอบเท่านั้น) ใช้: node r208/t_xver.js ไฟล์รุ่นที่ลงเว็บอยู่ ไฟล์รุ่นใหม่   ต้องได้ 6 ข้อ
// เหตุการณ์จริง: GitHub Pages แคชไฟล์ราว 10 นาทีหลังลงเว็บ เครื่องหนึ่งได้รุ่นใหม่ อีกเครื่องยังได้รุ่นเก่า บัญชีเดียวกันจึงเปิดเซฟสลับรุ่นได้
// ชุดนี้ไม่ผูกกับเลขรอบ (ชุด r207/t_old207.js ผูกกับรอบ 206 และ 207 ใช้กับรอบถัดไปไม่ได้): ข้อมูลโลกมนุษย์ทุกช่องที่รุ่นใหม่เขียน (รวมช่องที่รุ่นเก่ายังไม่รู้จัก) ต้องรอดจากการเปิดและบันทึกด้วยรุ่นเก่า
const { Harness } = require('../ffb/harness');
const { wrap, sleep, T, done } = require('../r201/lib');
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
const J = JSON.stringify;
const MWS = "(()=>{const o=S.mw;return o===undefined?null:JSON.parse(JSON.stringify(o))})()";
const POS = '[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]';
const CUL = "JSON.stringify([S.gold,S.exp,S.coin,S.step,(S.inv||[]).length,S.ckin||null])";
// รอบ 209: ช่องที่เกมเปลี่ยนเองตามเวลาจริง (ค่าของร่างกาย และเวลาที่คิดค่าของร่างกายครั้งล่าสุด) เทียบแบบมีช่วง ช่องอื่นทุกช่องต้องเท่ากันพอดี รุ่นที่ไม่มีช่องเหล่านี้ไม่ถูกกระทบ
const TV = ['hun', 'thi', 'ene', 'nt'];
const fixEq = (a, b) => !!a && !!b && Object.keys(a).length === Object.keys(b).length && Object.keys(b).filter(k => !TV.includes(k)).every(k => J(a[k]) === J(b[k]));
const tvNear = (a, b, lo, hi) => !!a && !!b && TV.filter(k => k in b).every(k => Number.isFinite(a[k]) && (k === 'nt' ? Math.abs(a[k] - b[k]) <= 900000 : (a[k] - b[k] >= lo && a[k] - b[k] <= hi)));
const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;   // ตัวจับเวลาของโลกเดิม ขึ้นกับภาระเครื่องทดสอบ (README ข้อควรรู้ รอบ 202 และ 203)
(async () => {
  const OLD = process.argv[2], NEW = process.argv[3]; if (!OLD || !NEW) { console.error('ใช้: node r208/t_xver.js ไฟล์รุ่นที่ลงเว็บอยู่ ไฟล์รุ่นใหม่'); process.exit(2) }
  const dev = async H => { const c = await H.mkCtx(); await c.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} }); return c };
  const open = async (file, hub) => { const H = new Harness({ file, extra: DEVX }); if (hub) H.hub = hub; await H.start(); const A = wrap(await H.client('ทดสอบข้ามรุ่น', 'xver208@test.x', { ctx: await dev(H) })); await A.ev('(window.__NEWACC=false,1)'); return { H, A } };
  const chk = async A => (await A.chk()).filter(t => !ROAM.test(String(t)));

  // 1) รุ่นที่ลงเว็บอยู่: ไปโลกปัจจุบัน ยืนในซอยรื่นรมย์ 2 ใช้เงินไปบางส่วน แล้วบันทึก
  let o = await open(OLD); let A = o.A; const hub = o.H.hub; await sleep(1500);
  await A.ev('(window.__MW.sys.act.go(),1)'); await sleep(1500);
  await A.ev("(tele(12150,40108,'ทดสอบ'),mode='play',mn=null,1)"); await sleep(600);
  await A.ev('(S.mw.cash=765,save(),1)'); await sleep(4000);
  const m1 = await A.ev(MWS), p1 = await A.ev(POS), v1 = await A.ev('window.__MW.v'), c1 = await chk(A);
  T('ก รุ่นที่ลงเว็บอยู่: มาโลกปัจจุบันแล้ว ใช้เงินเหลือ 765 บาท บันทึกแล้ว ตัวตรวจไม่ฟ้อง ไม่มี error', !!m1 && m1.visits === 1 && m1.cash === 765 && J(p1) === J([12150, 40108, 'mw1']) && c1.length === 0 && A.errs().length === 0, [v1, m1, p1, c1, A.errs().slice(0, 4)]);
  await A.page.close(); await o.H.close();

  // 2) รุ่นใหม่เปิดเซฟของรุ่นที่ลงเว็บอยู่
  o = await open(NEW, hub); A = o.A; await sleep(6000);
  const m2 = await A.ev(MWS), p2 = await A.ev(POS), c2 = await chk(A), v2 = await A.ev('[window.__MW.v,window.__MW.hw()]');
  // รอบ 210: รุ่นที่ลงเว็บเป็น v209 ซึ่งมีช่องค่าของร่างกายแล้ว ช่องใน TV จึงขยับเองตามเวลาจริงระหว่างบันทึกกับเปิด เทียบแบบมีช่วงด้วย tvNear ช่องอื่นทุกช่องของ m1 ยังต้องเท่าเดิมพอดี (รุ่นใหม่เพิ่มช่องได้) และพิมพ์ช่องที่ต่างทุกครั้ง
  const d12 = Object.keys(Object.assign({}, m1 || {}, m2 || {})).filter(k => J((m1 || {})[k]) !== J((m2 || {})[k])); console.log('  ข ช่องที่ต่างระหว่างเซฟของรุ่นที่ลงเว็บ (m1) กับที่รุ่นใหม่เปิด (m2): ' + J(d12.map(k => [k, (m1 || {})[k], (m2 || {})[k]])));
  T('ข รุ่นใหม่เปิดเซฟเดิม: ข้อมูลโลกปัจจุบันเดิมทุกช่องเท่าเดิม (ค่าของร่างกายและเวลาคิดค่าล่าสุดขยับได้ตามเวลาจริงเท่านั้น) ยืนที่เดิมในร่างคนธรรมดา ตัวตรวจไม่ฟ้อง ไม่มี error', v2[0] >= v1 /* รอบ 216: รุ่นแก้เฉพาะข้อความประกาศใช้เลขรอบเดิมได้ */ && v2[1] === 'mw' && !!m2 && Object.keys(m1).filter(k => !TV.includes(k)).every(k => J(m2[k]) === J(m1[k])) && tvNear(m2, m1, -2, 2) && J(p2) === J(p1) && c2.length === 0 && A.errs().length === 0, [v2, d12, m2, p2, c2, A.errs().slice(0, 4)]);
  // เล่นในรุ่นใหม่: ใช้เงินเพิ่ม และเช็กอินรายวันในร่างคนธรรมดา (รุ่นใหม่ทำได้) แล้วบันทึก
  const cu0 = await A.ev(CUL);
  await A.focus(); await A.page.keyboard.press('j'); await sleep(500);
  // รอบ 209: ถ้ารุ่นใหม่มีของกินและงานในเมือง ใส่ของที่รุ่นเก่าไม่รู้จักลงกระเป๋า และตั้งสถิติงานกับสมรรถภาพให้ไม่ใช่ค่าเริ่มต้น ของพวกนี้ต้องรอดจากการเปิดและบันทึกด้วยรุ่นเก่า
  const x9 = await A.ev("(()=>{try{const ST=window.__MW.sys.state.ST;if(!ST.MWI.water||!ST.SCH.earn)return 0;return ST.tx(d=>{d.bag.water=2;d.bag.rice=1;d.jd=3;d.jc=2;d.jl=5;d.earn=51;d.fit=352;d.laps=1})?1:-1}catch(e){return -2}})()");
  await A.ev('(S.mw.cash=640,save(),1)'); await sleep(4000);
  const m2b = await A.ev(MWS), cu2 = await A.ev(CUL), c2b = await chk(A);
  T('ข2 เล่นในรุ่นใหม่: เงินสดเหลือ 640 บาท เช็กอินรายวันในโลกปัจจุบันได้ (ของเข้าบัญชีโลกผู้ฝึกตน) ของกินและสถิติงานของรุ่นใหม่ลงเซฟ (ถ้ารุ่นใหม่มี) บันทึกแล้ว ตัวตรวจไม่ฟ้อง', m2b.cash === 640 && x9 >= 0 && (x9 === 0 || (m2b.bag.water === 2 && m2b.bag.rice === 1 && m2b.earn === 51 && m2b.fit === 352)) && cu2 !== cu0 && JSON.parse(cu2)[5] && JSON.parse(cu2)[5].s === 1 && c2b.length === 0 && A.errs().length === 0, [m2b, cu0, cu2, c2b]);
  await A.page.close(); await o.H.close();

  // 3) รุ่นที่ลงเว็บอยู่ (ค้างในแคช) เปิดเซฟของรุ่นใหม่ แล้วบันทึกทับ
  o = await open(OLD, hub); A = o.A; await sleep(6000);
  const m3 = await A.ev(MWS), p3 = await A.ev(POS), c3 = await chk(A), cu3 = await A.ev(CUL);
  T('ค รุ่นที่ลงเว็บอยู่เปิดเซฟของรุ่นใหม่: ไม่มี error ตัวตรวจไม่ฟ้อง ข้อมูลโลกปัจจุบันทุกช่องที่รุ่นใหม่เขียนไม่ถูกลบหรือเปลี่ยน ของโลกผู้ฝึกตนและวันที่เช็กอินเท่าเดิม ยืนที่เดิม', A.errs().length === 0 && c3.length === 0 && fixEq(m3, m2b) && tvNear(m3, m2b, -2, 2) && cu3 === cu2 && J(p3) === J(p1), [A.errs().slice(0, 4), c3, m3, m2b, cu3, p3]);
  await A.ev('(save(),1)'); await sleep(4000);
  const m3b = await A.ev(MWS);
  await A.page.close(); await o.H.close();

  // 4) กลับมารุ่นใหม่
  o = await open(NEW, hub); A = o.A; await sleep(6000);
  const m4 = await A.ev(MWS), p4 = await A.ev(POS), c4 = await chk(A), cu4 = await A.ev(CUL), run = await A.ev("(()=>{const M=window.__MW;return [M.hw(),M.chk().length,M.err]})()");
  // รอบ 210: รุ่นเก่า (v209) ก็เปลี่ยนช่องใน TV เองระหว่างเปิดกับบันทึกทับ m3b กับ m3 จึงเทียบด้วย fixEq ร่วมกับ tvNear (ช่องอื่นเท่ากันพอดี จำนวนช่องเท่ากัน) และพิมพ์ช่องที่ต่างทุกครั้ง
  const d33 = Object.keys(Object.assign({}, m3 || {}, m3b || {})).filter(k => J((m3 || {})[k]) !== J((m3b || {})[k])); console.log('  ง ช่องที่ต่างระหว่างที่รุ่นเก่าเปิด (m3) กับหลังรุ่นเก่าบันทึกทับ (m3b): ' + J(d33.map(k => [k, (m3 || {})[k], (m3b || {})[k]])));
  T('ง กลับมารุ่นใหม่: ข้อมูลโลกปัจจุบันเท่ากับที่รุ่นใหม่บันทึกไว้ทุกช่อง (รอบ 209: ค่าของร่างกายและเวลาคิดค่าล่าสุดเปลี่ยนเองตามเวลาจริง ต้องยังอยู่และขยับไม่เกินที่เวลาผ่านไป รุ่นเก่าบันทึกทับแล้วไม่เปลี่ยนสักช่องนอกจากช่องที่ขยับตามเวลา) ของโลกผู้ฝึกตนเท่าเดิม ยืนที่เดิมในร่างคนธรรมดา ตัวตรวจไม่ฟ้อง ไม่มี error', fixEq(m4, m2b) && tvNear(m4, m3, -10, 15) && fixEq(m3b, m3) && tvNear(m3b, m3, -2, 2) && cu4 === cu2 && J(p4) === J(p1) && run[0] === 'mw' && run[1] === 0 && run[2] === 0 && c4.length === 0 && A.errs().length === 0, [d33, m4, cu4, p4, run, c4, A.errs().slice(0, 4)]);
  await A.focus(); const t0 = await A.mark(); await A.page.keyboard.press('j'); await sleep(500); const sy = await A.says(t0);
  T('ง2 กด J อีกครั้งในวันเดียวกันหลังสลับรุ่น: เกมบอกว่าวันนี้เช็กอินแล้ว (ไม่ได้ของซ้ำจากการสลับรุ่น)', sy.some(t => /^วันนี้เช็กอินแล้ว/.test(t)) && (await A.ev(CUL)) === cu2, sy);
  const bad = done('เซฟข้ามรุ่น รุ่นที่ลงเว็บอยู่ (v' + v1 + ') กับรุ่นใหม่ (v' + v2[0] + ')'); await o.H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
