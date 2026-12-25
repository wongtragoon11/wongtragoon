// รอบ 272 ปุ่ม F1 เช็คปิงของเซิร์ฟเวอร์ แบบผู้เล่นจริง (กฎเหล็กข้อ 24 ผู้บงการสั่ง 24 ธ.ค. 2569 03:55 "ให้กด F1 เป็นเช็คปิงของเซิร์ฟเวอร์ว่าเป็นเท่าไหร่ คู่มือปุ่มไปอ่านในคู่มือก็ได้")
// ใช้: node --no-warnings tools/tests-r209/r272/t_ping272.js index.html   คอมพิวเตอร์ 1 เครื่อง โทรศัพท์ 1 เครื่อง กับเซิร์ฟเวอร์ไทยตัวทดสอบและกฎฐานข้อมูลจริง กดปุ่มจริง แตะปุ่มบนจอโทรศัพท์จริง
// ปิงจำลองด้วย lag ของ r267/thmode.js (หน่วงขาละเท่าๆ กันทั้งไปและกลับ) เทียบเลขที่เกมพูดกับค่าที่หน่วง ห้ามเทียบกับเวลาตายตัวของเครื่องทดสอบ
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, TM = require('../r267/thmode'), L18 = require('../r218/lib218');
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const PRE = /^ปิง \d+$/, OFF = 'ไม่ได้เชื่อมต่อเซิร์ฟเวอร์', NO = 'เซิร์ฟเวอร์ไม่ตอบ', MID = 'กำลังวัดปิง';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r272/t_ping272.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), A = wrap(await H.client('ปิงคอมสองเจ็ดสอง', 'p272a@test.x', {})), cA = A.page.context();
  const pctx = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const P = wrap(await H.client('ปิงมือถือสองเจ็ดสอง', 'p272p@test.x', { ctx: pctx })); await sleep(6000); await A.play(); await P.play(); await A.focus();
  const mine = (C, t0) => C.says(t0).then(L => L.filter(t => PRE.test(t) || t === OFF || t === NO || t === MID));
  // กดแล้วรอจนได้คำตอบ (ข้อความที่ไม่ใช่ "กำลังวัดปิง") คืนข้อความทั้งหมดของปุ่มนี้และเวลาที่รอ
  const ask = async (C, f, max) => { const t0 = await C.mark(); await f(); const s = Date.now(); let y = []; while (Date.now() - s < (max || 6000)) { y = await mine(C, t0); if (y.some(t => t !== MID)) break; await sleep(25) } return { y, ms: Date.now() - s, n: +((/^ปิง (\d+)$/.exec(y.filter(t => t !== MID)[0] || '') || [])[1] || -1) } };
  const f1 = C => () => C.page.keyboard.press('F1'), stat = () => A.ev('({n:HOOK.pg272.n,b:HOOK.pg272.busy,m:HOOK.pg272.ms})');
  // ---------- ก ตัวเลขถูกต้อง ----------
  let r = await ask(A, f1(A)), m = await A.st();
  T('ก1 กด F1 ได้ยินปิงเป็นตัวเลขทันที ข้อความเดียว ไม่เปิดเมนู', r.y.length === 1 && PRE.test(r.y[0]) && r.n >= 1 && m.mode === 'play', { r, m: m.mode });
  const base = []; for (let i = 0; i < 5; i++) { const q = await ask(A, f1(A)); base.push(q.n); await sleep(120) }
  const out = []; for (const one of [15, 40, 75]) { TM.lag(H, cA, one); await sleep(400); const L = []; for (let i = 0; i < 5; i++) { const q = await ask(A, f1(A)); L.push(q.n); await sleep(120) } out.push([one * 2, Math.min(...L)]) } TM.lag(H, cA, 0); await sleep(400);
  T('ก2 หน่วงเน็ต 30 80 และ 150 มิลลิวินาที ตัวเลขที่เกมพูดขึ้นตามจริง ไม่ต่ำกว่าที่หน่วงและไม่เกินไป 60', out.every(([w, g]) => g >= w - 1 && g <= w + 60) && base.every(n => n >= 1), { base, out });
  const say9 = await A.ev("window.__SPK?window.__SPK.length:-1"); r = await ask(A, f1(A)); const ra = await A.ev(`(()=>{const L=[...document.querySelectorAll('[role=log][aria-live=assertive]')].map(e=>e.textContent);return L})()`);
  T('ก3 ตัวอ่านหน้าจอได้ยินในช่องอ่านด่วนของปุ่ม ไม่ค้างในคิวข้อความเบื้องหลัง', ra.some(t => /ปิง \d+/.test(t)), { ra, say9, r });
  TM.lag(H, cA, 300); await sleep(1500); r = await ask(A, f1(A)); const ra2 = await A.ev(`[...document.querySelectorAll('[role=log][aria-live=assertive]')].map(e=>e.textContent)`);
  T('ก4 ปิงสูง 600 คำตอบมาช้ากว่าครึ่งวินาที ยังอ่านในช่องอ่านด่วน ไม่ใช่คิวเบื้องหลัง', r.n >= 599 && ra2.some(t => /ปิง \d+/.test(t)), { r, ra2 });
  TM.lag(H, cA, 500); await sleep(2500); r = await ask(A, f1(A));
  T('ก5 ปิงสูงมาก 1000 บอกว่ากำลังวัดก่อน แล้วบอกตัวเลข ไม่เงียบ', r.y[0] === MID && r.n >= 999 && r.y.length === 2, r); TM.lag(H, cA, 0); await sleep(2500);
  // เน็ตพักตัว: ครั้งแรกช้า ครั้งถัดไปเร็ว ต้องบอกค่าตอนข้อมูลวิ่ง (รอบ 273 ผู้บงการแจ้ง 24 ธ.ค. 2569 10:55)
  await A.ev("(()=>{const T=window.__TH267,o=T.m;window.TM273=o;let n=0;T.m=Object.assign({},o,{thaiPing:()=>{const v=n++?[11,9][n%2]:88;window.TN273=n;return new Promise(r=>setTimeout(()=>r(v),v))}});window.__SVX293.m=T.m;return 1})()"); r = await ask(A, f1(A)); const cold = await A.ev("(()=>{window.__TH267.m=window.__SVX293.m=window.TM273;return {n:window.TN273,v:HOOK.pg272.v}})()");
  T('ก6 เน็ตพักตัว ครั้งแรก 88 ครั้งถัดไป 11 และ 9 เกมบอก 11 ข้อความเดียว', r.y.length === 1 && r.n === 11 && cold.n === 3, { r, cold });
  // ---------- ข กดรัว กดในเมนู กดตอนเดิน ----------
  TM.lag(H, cA, 100); await sleep(900); const s0 = await stat(), t1 = await A.mark(); for (let i = 0; i < 12; i++) { await A.page.keyboard.press('F1'); await sleep(15) } await sleep(900); const s1 = await stat(), y1 = await mine(A, t1);
  T('ข1 กดรัว 12 ครั้ง ไม่ส่งคำขอซ้อน พูดเท่าจำนวนครั้งที่วัด ไม่ค้าง', s1.n - s0.n >= 1 && s1.n - s0.n <= 3 && y1.length === s1.n - s0.n && y1.every(t => PRE.test(t)) && !s1.b, { s0, s1, y1 }); TM.lag(H, cA, 0); await sleep(500);
  const two = []; for (let i = 0; i < 4; i++) { two.push(await ask(A, f1(A))) }
  T('ข2 กดซ้ำทันทีหลังได้คำตอบ ได้ยินทุกครั้ง ไม่ถูกตัดเป็นข้อความซ้ำ ไม่มีเวลารอ', two.every(q => q.y.length === 1 && PRE.test(q.y[0])), two);
  await A.press('i', 500); const b1 = await A.st(); r = await ask(A, f1(A)); const b2 = await A.st(); await A.press('Escape', 400);
  T('ข3 กดในกระเป๋า ได้ยินปิง กระเป๋าไม่ปิด รายการเดิมไม่เลื่อน', b1.mode === 'menu' && b2.mode === 'menu' && b2.t === b1.t && b2.i === b1.i && PRE.test(r.y[0] || ''), { b1: [b1.mode, b1.t, b1.i], b2: [b2.mode, b2.t, b2.i], r }); await A.play();
  await A.ev("(goal={x:S.x+30,y:S.y,n:'ทดสอบ'},walk=true,1)"); r = await ask(A, f1(A), 2500); const w1 = await A.ev('walk'); await A.ev('(walk=false,goal=null,1)');
  T('ข4 กดระหว่างเดินอัตโนมัติ ได้ยินปิง และยังเดินต่อ', w1 === true && PRE.test(r.y[0] || ''), { w1, r });
  const x0 = await A.ev('[S.x,S.y]'); await A.page.keyboard.down('ArrowUp'); await sleep(350); r = await ask(A, f1(A)); await sleep(300); await A.page.keyboard.up('ArrowUp'); const x1 = await A.ev('[S.x,S.y]');
  T('ข5 กดระหว่างกดเดินค้าง ได้ยินปิง และตัวละครขยับจริง', PRE.test(r.y[0] || '') && (x0[0] !== x1[0] || x0[1] !== x1[1]), { x0, x1, r }); await A.play();
  // ---------- ค คู่มือปุ่มยังเปิดได้ ----------
  await A.page.keyboard.press('Shift+Slash'); await sleep(500); m = await A.st(); const hp = m.items || []; await A.press('Escape', 400);
  T('ค1 Shift ทับ เปิดคู่มือปุ่ม และบรรทัดแรกบอกปุ่ม F1 เช็คปิง', m.mode === 'menu' && /^คู่มือปุ่ม/.test(m.t || '') && /^F1 เช็คปิง/.test(hp[0] || '') && hp.length > 20, { t: m.t, n: hp.length, a: hp[0] }); await A.play();
  await A.press('u', 600); m = await A.st(); const gi = (m.items || []).findIndex(t => t === 'คู่มือปุ่มทั้งหมด'); for (let i = 0; i < gi; i++) await A.press('ArrowDown', 60); await A.press('Enter', 600); const gm = await A.st(); await A.play();
  T('ค2 กด U เลือก คู่มือปุ่มทั้งหมด เปิดคู่มือปุ่มเดียวกัน', gi >= 0 && /^คู่มือปุ่ม/.test(gm.t || '') && (gm.items || []).length === hp.length, { gi, t: gm.t, n: (gm.items || []).length });
  const nw = await A.ev("(()=>{const o=NEWS.find(n=>n&&n.gd==='r272'),top=[...NEWS].filter(n=>{const m=/^r(\\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<=272}).sort((a,b)=>b.id-a.id)[0];return{h:o&&o.h,b:o&&o.b,top:top&&top.gd}})()"); await A.ev('(window.__GOPEN.r272(),1)'); await sleep(200); m = await A.st(); await A.play();
  T('ค3 ข่าวรอบ 272 อยู่เหนือข่าวรอบเก่าใน F5 และเปิดคู่มือของข่าวได้', /F1 เช็คปิง/.test(nw.h || '') && /ผู้ตรวจระบบตอบคำถาม/.test(nw.h || '') && /^r(2(7[2-9]|[89]\d)|[3-9]\d\d)$/.test(nw.top || '') && /เช็คปิง และผู้ตรวจระบบ/.test(m.t || '') && (m.items || []).length === 8, { nw, t: m.t, n: (m.items || []).length });
  // ---------- ง โลกปัจจุบัน ----------
  await L18.L.setup(A); await sleep(800); await L18.L.goMw(A); await sleep(2500); await A.play(); const mw = await A.ev('!!(window.__MW&&window.__MW.inMw)'); r = await ask(A, f1(A));
  T('ง1 ในโลกปัจจุบัน กด F1 ได้ยินปิงเหมือนกัน', mw && r.y.length === 1 && PRE.test(r.y[0]), { mw, r });
  // ---------- จ โทรศัพท์ ----------
  const pg = P.page, tapF = f => pg.evaluate(f => { const b = [...document.querySelectorAll('#mob [data-f="' + f + '"]')].filter(b => !b.closest('[hidden]')); if (!b.length) return null; b[0].click(); return [b.length, b[0].textContent] }, f), home = async () => { await P.ev("(mode='play',mn=null,walk=false,mobLog=false,mobGrp=null,render(),renderMob(),1)"); await sleep(250) };
  await home(); const gp = await pg.evaluate(() => [...document.querySelectorAll('#mobmain [data-f^="g:"]')].map(b => b.dataset.f)); const where = [];
  for (const g of gp) { await tapF(g); await sleep(250); (await pg.evaluate(() => [...document.querySelectorAll('#mobmain [data-f="c:F1"]')].map(b => b.textContent))).forEach(t => where.push([g, t])); await home() }
  let tapped = null; r = { y: [] }; if (where.length) { await tapF(where[0][0]); await sleep(250); r = await ask(P, async () => { tapped = await tapF('c:F1') }) } await home();
  T('จ1 โทรศัพท์ มีปุ่มเช็คปิงของเซิร์ฟเวอร์ที่เดียว แตะแล้วได้ยินปิง', where.length === 1 && where[0][1] === 'เช็คปิงของเซิร์ฟเวอร์' && !!tapped && r.y.length === 1 && PRE.test(r.y[0]), { gp, where, tapped, r });
  await tapF('g:set'); await sleep(250); await tapF('c:KeyU'); await sleep(500); m = await P.st(); const k9 = await pg.evaluate(() => { const b = [...document.querySelectorAll('#mob button')].find(b => !b.closest('[hidden]') && /^คู่มือปุ่มทั้งหมด/.test(b.textContent)); if (!b) return null; b.click(); return b.textContent }); await sleep(500); const pk = await P.st(); await home();
  T('จ2 โทรศัพท์ เปิดคู่มือปุ่มได้จากคู่มือเกม', !!k9 && /^คู่มือปุ่ม/.test(pk.t || ''), { m: m.t, k9, t: pk.t });
  const pad = await A.page.evaluate(() => { const b = [...document.querySelectorAll('#pad button')].filter(b => b.textContent === 'F1'); return b.map(b => b.getAttribute('aria-label')) });
  T('จ3 แผงปุ่มสัมผัสบนคอมพิวเตอร์ ปุ่ม F1 บอกว่าเช็คปิงของเซิร์ฟเวอร์', pad.length === 1 && /เช็คปิงของเซิร์ฟเวอร์/.test(pad[0] || ''), pad);
  // ---------- ฉ เน็ตหลุดและกลับมา ----------
  TM.lag(H, cA, 1700); await sleep(200); r = await ask(A, f1(A), 7000);
  T('ฉ1 เซิร์ฟเวอร์ไม่ตอบใน 3 วินาที บอกว่าเซิร์ฟเวอร์ไม่ตอบ ไม่บอกตัวเลขมั่ว', r.y.includes(NO) && !r.y.some(t => PRE.test(t)), r); TM.lag(H, cA, 0); await sleep(4000);
  TM.cut(H, cA, true); await sleep(700); r = await ask(A, f1(A), 4000); const kk = await stat(); TM.cut(H, cA, false);
  T('ฉ2 เน็ตหลุด บอกว่าไม่ได้เชื่อมต่อเซิร์ฟเวอร์', r.y.includes(OFF) && !r.y.some(t => PRE.test(t)) && !kk.b, { r, kk });
  let back = { y: [] }; for (let i = 0; i < 30 && !PRE.test(back.y[0] || ''); i++) { await sleep(700); back = await ask(A, f1(A), 4000) }
  T('ฉ3 เน็ตกลับมา กดแล้วได้ตัวเลขเหมือนเดิม', PRE.test(back.y[0] || ''), back);
  // ---------- ช ตัวตรวจและตัวซ่อม ----------
  await sleep(4500); const fi = await A.ev(`(()=>{const o={};const run=()=>{const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return fx.map(x=>x[0]).filter(x=>/^pg272/.test(x))},chk=()=>CHK.map(f=>{try{return f()}catch(e){return[]}}).flat().filter(t=>/รอบ 272/.test(t));
    o.c0=chk();KEYS.F1='help';o.c1=chk();o.f1=run();o.k1=KEYS.F1;delete window.__GOPEN.keys;o.c2=chk();o.f2=run();o.k2=typeof window.__GOPEN.keys;HOOK.pg272.busy=1;HOOK.pg272.t=Date.now()-20000;o.c3=chk();o.f3=run();o.b3=HOOK.pg272.busy;o.c4=chk();return o})()`);
  T('ช1 ฉีดความผิดพลาด 3 แบบ (ปุ่มเพี้ยน ทางเปิดคู่มือปุ่มหาย การวัดค้าง) ตัวตรวจฟ้อง ตัวซ่อมแก้คืนครบ', fi.c0.length === 0 && fi.c1.length === 1 && fi.f1.includes('pg272k') && fi.k1 === 'ping' && fi.c2.length === 1 && fi.f2.includes('pg272g') && fi.k2 === 'function' && fi.c3.length === 1 && fi.f3.includes('pg272b') && !fi.b3 && fi.c4.length === 0, fi);
  await sleep(4500); const cA9 = await A.chk(), cP9 = await P.chk(), dA = await A.dgh(), eA = A.errs().concat(P.errs()).filter(e => !/net::ERR|WebSocket|internet/i.test(e));
  T('ช2 ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', cA9.length === 0 && cP9.length === 0 && dA.length === 0 && eA.length === 0, { cA9, cP9, dA, eA: eA.slice(0, 4) });
  const n = done('รอบ 272 ปุ่ม F1 เช็คปิง'); process.exit(n ? 1 : 0);
})().catch(e => { console.error('พัง', e); process.exit(1) });
