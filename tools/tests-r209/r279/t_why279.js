// รอบ 279 ประกาศรีเซ็ต 60 วินาทีต้องบอกว่ารีเซ็ตเพราะอะไร (กฎเหล็กข้อ 26 ผู้บงการสั่ง 24 ธ.ค. 2569 12:10 "เวลาบอกว่า server กำลังจะรีเซ็ตใน 60 วินาที ก็ต้องบอกว่ารีเซ็ตเพราะอะไร")
// ใช้: node --no-warnings tools/tests-r209/r279/t_why279.js index.html   เปิดเกมจริง คอมพิวเตอร์ 1 โทรศัพท์ 1 จำลองไฟล์เกมรุ่นใหม่บนเว็บด้วยหัวไฟล์จริง
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const fs = require('fs'), { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const WHY = 'แก้เสียงรถขาดช่วง และเข้าเกมเร็วขึ้น';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r279/t_why279.js ไฟล์เกม'); process.exit(2) }
  const head = fs.readFileSync(file).slice(0, 3000).toString('utf8'), mw = /<meta name="ipo-why" content="([^"]+)">\n<meta name="ipo-build" content="(\d+)">/.exec(head);
  T('ก1 ไฟล์เกมที่จะลงเว็บมีเหตุผลของการอัปเดตอยู่ก่อนเลขรุ่น 8 ถึง 80 ตัวอักษร', !!mw && mw[1].length >= 8 && mw[1].length <= 80, head.slice(0, 300));
  const my = mw ? +mw[2] : 0, H = await mk(file, {}), A = wrap(await H.client('เหตุผลคอมสองเจ็ดเก้า', 'w279a@test.x', {}));
  const P = wrap(await H.client('เหตุผลมือถือสองเจ็ดเก้า', 'w279p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })); await sleep(5000); await A.play(); await P.play();
  // เว็บจำลอง: ตอบเฉพาะหัวไฟล์แบบที่เว็บจริงตอบคำขอ Range ตัวเลขรุ่นและเหตุผลเปลี่ยนได้
  const web = { b: my, why: mw ? mw[1] : '', wait: 0, n: 0 }, serve = async C => C.page.route(/index\.html\?upchk=/, async r => { web.n++; C.nw = (C.nw || 0) + 1; if (web.wait) await sleep(web.wait); const w = web.why === null ? '' : '<meta name="ipo-why" content="' + web.why + '">\n'; r.fulfill({ status: 206, contentType: 'text/html; charset=utf-8', body: head.replace(/<meta name="ipo-why"[^>]*>\n/, w).replace(/name="ipo-build" content="\d+"/, 'name="ipo-build" content="' + web.b + '"') }).catch(() => { }) }); await serve(A); await serve(P);
  const zero = C => C.ev("(()=>{const U=window.__UPD;clearInterval(U.iv);U.on=false;U.diff=0;U.cand=0;U.why=undefined;U.whyB=undefined;return 1})()"), RE = /รีเซ็ต|อัปเดตเกม/, said = async (C, t0) => (await C.says(t0)).filter(t => RE.test(t));
  const loud = (C, t0) => C.ev(`window.__SPK.filter(x=>x[0]>=${t0}&&/รีเซ็ต/.test(x[2])).map(x=>[x[0]-${t0},x[1],x[2]])`), go = async (C, gm, ms) => { await zero(C); const t0 = await C.mark(); await C.ev(`(window.__UPD.go(${gm}),1)`); await sleep(ms || 1500); return t0 };
  const jump = async (C, L) => { const t = await C.mark(); await C.ev(`(()=>{if(!window.D279){window.D279=Date.now.bind(Date);window.O279=0;Date.now=()=>window.D279()+window.O279}window.O279+=Math.max(0,(window.E279-Date.now())-(${L})*1000+400);return 1})()`); await sleep(900); return t };
  // ---------- ก เกมเจอรุ่นใหม่เอง ----------
  let t0 = await A.mark(); await A.ev("(window.__UPD.check(),1)"); await sleep(700); await A.ev("(window.__UPD.check(),1)"); await sleep(700); let y = await said(A, t0);
  T('ก2 บนเว็บเป็นรุ่นเดียวกัน ไม่ประกาศอะไร', y.length === 0 && web.n >= 2, { y, n: web.n });
  web.b = my + 60000; web.why = WHY; let y1 = [];
  for (let k = 0; k < 4; k++) { await zero(A); t0 = await A.mark(); A.nw = 0; await A.ev("(window.__UPD.check(),1)"); await sleep(700); y1 = await said(A, t0); if (A.nw === 1) break; } /* เกมตรวจรุ่นใหม่เองทุก 45 วินาทีด้วย แทรกพอดีเมื่อไรจะนับเป็นครั้งที่สอง จึงนับคำขอจริงของเครื่องนี้ แทรกแล้วเริ่มข้อนี้ใหม่ (B278-03) */
  await A.ev("(window.E279=Date.now()+60000,window.__UPD.check(),1)"); await sleep(1600); y = await said(A, t0);
  const FULL = 'ประกาศจากระบบ มีการอัปเดตเกม รีเซ็ตเองในอีก 60 วินาที เพราะ' + WHY + ' เซฟให้แล้ว';
  T('ก3 เจอรุ่นใหม่ครบ 2 ครั้ง ประกาศครั้งเดียว บอกเหตุผลครบถ้วน', y1.length === 0 && y.length === 1 && y[0] === FULL, { y1, y });
  let L = await loud(A, t0); T('ก4 ตัวอ่านหน้าจอได้ยินเหตุผลภายใน 2.5 วินาที', L.some(x => x[2].includes(WHY) && x[0] <= 700 + 1600 + 900), L);
  t0 = await jump(A, 45); y = await said(A, t0); const y45 = y; t0 = await jump(A, 30); y = await said(A, t0);
  T('ก5 เหลือ 45 บอกแค่เวลา เหลือ 30 บอกเหตุผลซ้ำอีกครั้งเผื่อคนที่ฟังไม่ทัน', y45.join() === 'เกมจะรีเซ็ตในอีก 45 วินาที' && y.join() === 'เกมจะรีเซ็ตในอีก 30 วินาที เพราะ' + WHY, { y45, y });
  await A.ev("(window.__UPD.check(),window.__UPD.go(0),window.__UPD.go(1),1)"); t0 = await jump(A, 10); y = await said(A, t0);
  T('ก6 สั่งซ้ำระหว่างนับ ไม่เริ่มนับใหม่ ไม่ประกาศซ้อน', y.join() === 'เกมจะรีเซ็ตในอีก 10 วินาที', y);
  web.b = my; const nav = A.page.waitForURL(/\?v=\d+/, { timeout: 30000 }).then(() => 1, () => 0); await A.ev('(window.O279+=11000,1)'); const went = await nav; let back = 0; try { await H.login(A, {}); back = await A.ev("S.pname==='เหตุผลคอมสองเจ็ดเก้า'?1:S.pname") } catch (e) { back = String(e).slice(0, 200) }
  T('ก7 ครบเวลาแล้วโหลดเกมใหม่และเข้าเกมเอง', went === 1 && back === 1, { went, back }); await sleep(3000); const e0 = A.errors.length; /* การเลื่อนนาฬิกาข้ามไปทีละหลายวินาทีก่อนหน้านี้ทำให้ตัวตรวจตัวจับเวลาฟ้องเท็จ ข้อ ค4 จึงนับเฉพาะหลังเข้าเกมใหม่ */
  // ---------- ข ผู้ดูแลเกมสั่งรีเซ็ต (โทรศัพท์) ----------
  web.b = my + 60000; web.why = WHY; t0 = await go(P, 1, 1800); y = await said(P, t0); L = await loud(P, t0);
  T('ข1 ผู้ดูแลสั่งหลังลงรุ่นใหม่ บอกเหตุผลของรุ่นใหม่ และตัวอ่านหน้าจอบนโทรศัพท์ได้ยิน', y.length === 1 && y[0] === 'ประกาศจากผู้ดูแลเกม มีการอัปเดตเกม รีเซ็ตเองในอีก 60 วินาที เพราะ' + WHY + ' เซฟให้แล้ว' && L.some(x => x[2].includes(WHY)), { y, L });
  web.b = my; t0 = await go(P, 1, 1500); y = await said(P, t0);
  T('ข2 ผู้ดูแลสั่งโดยไม่มีรุ่นใหม่ บอกว่าผู้ดูแลสั่ง ไม่อ้างเหตุผลของรุ่นเดิม', y.join() === 'เกมจะรีเซ็ตในอีก 60 วินาที เพราะผู้ดูแลเกมสั่งรีเซ็ต เซฟให้แล้ว', y);
  web.wait = 9000; web.b = my + 60000; t0 = await go(P, 1, 1500); const early = await said(P, t0); await sleep(2200); y = await said(P, t0); web.wait = 0;
  T('ข3 เว็บตอบช้า เริ่มนับภายใน 3 วินาที ไม่รอไปเรื่อยๆ ข้อความเดียว', early.length === 0 && y.length === 1 && /^ประกาศจากผู้ดูแลเกม มีการอัปเดตเกม รีเซ็ตเองในอีก 60 วินาที เซฟให้แล้ว$/.test(y[0]), { early, y }); await sleep(6500);
  // ---------- ค เหตุผลหายหรือผิดรูป ----------
  const auto = async (why) => { web.b = my + 60000; web.why = why; await zero(P); const t = await P.mark(); await P.ev("(window.__UPD.check(),1)"); await sleep(600); await P.ev("(window.__UPD.check(),1)"); await sleep(1300); const r = await said(P, t); return r };
  await P.ev("(sessionStorage.removeItem('ipo_upd'),1)"); y = await auto(null);
  T('ค1 ไฟล์ใหม่ไม่มีเหตุผล ใช้ข้อความเดิม ไม่มีคำว่า เพราะ ไม่มี undefined', y.length === 1 && y[0] === 'ประกาศจากระบบ มีการอัปเดตเกม รีเซ็ตเองในอีก 60 วินาที เซฟให้แล้ว', y);
  y = await auto('แก้<b>เสียง</b>&amp;' + 'ยาว'.repeat(60));
  T('ค2 เหตุผลมีแท็กและยาวเกิน ตัดเหลือไม่เกิน 90 ตัวอักษร ไม่มีเครื่องหมายแท็ก', y.length === 1 && !/[<>&]/.test(y[0]) && y[0].length <= 60 + 90 + 20 && /เพราะแก้/.test(y[0]) && / เซฟให้แล้ว$/.test(y[0]), y);
  await zero(P); const c0 = await P.chk(); const fx = await P.ev("(()=>{const U=window.__UPD,chk=()=>CHK.map(f=>{try{return f()}catch(e){return ['ERR '+e.message]}}).flat().filter(x=>/รีเซ็ตอัตโนมัติ/.test(x));U.why={a:1};const a=chk(),o=[];(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});return {a,f:o.filter(x=>x[0]==='upwhy279').length,b:chk(),w:U.why}})()");
  T('ค3 แกล้งทำเหตุผลให้เสีย ตัวตรวจฟ้อง ตัวซ่อมแก้คืน ตัวตรวจเงียบ', c0.length === 0 && fx.a.length === 1 && fx.f === 1 && fx.b.length === 0 && fx.w === '', { c0, fx });
  await zero(P); await P.play(); await A.play(); await sleep(4500); const ca = await A.chk(), cp = await P.chk(), da = await A.dgh(), ea = A.errors.slice(e0).filter(e => !/404|อสูรเดินเตร่|upchk/.test(e)), ep = P.errs(/upchk/);
  T('ค4 CHK ว่าง ตัวตรวจตอนเริ่มว่าง คอนโซลไม่มีข้อผิดพลาด ทั้งคอมพิวเตอร์และโทรศัพท์', !ca.length && !cp.length && !da.length && !ea.length && !ep.length, { ca, cp, da, ea: ea.slice(0, 3), ep: ep.slice(0, 3) });
  await H.close(); process.exit(done('รอบ 279 ประกาศรีเซ็ตบอกเหตุผล') ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2) });
