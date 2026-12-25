// รอบ 299 ปิดเสียงอ่านแต้มสงครามสำนักแยกได้ใน F6 และแต้มไม่แทรกตอนเปิดเมนู (ผู้เล่นขอ 24 ธ.ค. 2569 19:27)
// ใช้: node --no-warnings tools/tests-r209/r299/t_war299.js index.html   คอมพิวเตอร์ 1 โทรศัพท์ 1 เซิร์ฟเวอร์ตัวจริง ราว 1 นาที
// แต้มเข้าทางเดียวกับของจริง: ช่องพักแต้ม window.__SW63 (pend ล่าเอง tpend ทีม) ที่ลูปสงครามอ่านทุกวินาที ฟังจากช่องที่โปรแกรมอ่านหน้าจออ่านจริง (window.__SPK)
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', WAR = /แต้มสงครามสำนัก/, GOT = /แต้มสงครามสำนัก [\d,]+ แต้ม/;
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(150) } };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r299/t_war299.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), A = wrap(await H.client('ผู้ฟังคอมสองเก้าเก้า', 'w299a@test.x', {})), P = wrap(await H.client('ผู้ฟังมือถือสองเก้าเก้า', 'w299p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })), both = [A, P];
  await sleep(9000); for (const C of both) { await C.play(); await C.focus() }
  const now = C => C.ev('Date.now()'), heard = (C, t) => C.ev(`window.__SPK.filter(x=>x[0]>=${t}).map(x=>String(x[2]||x[1]))`), pts = (C, a, b) => C.ev(`(window.__SW63.pend+=${a},window.__SW63.tpend+=${b || 0},1)`);
  // เปิดอยู่ตามเดิม (เซฟที่ไม่มีค่านี้) แต้มอ่านปกติทั้งสองแบบ
  let t = await now(A); await pts(A, 12, 7); await sleep(4500); const h1 = (await heard(A, t)).filter(x => WAR.test(x)).join(' | ');
  T('ก1 เซฟที่ไม่เคยตั้งค่า ยังอ่านแต้มที่ล่าเองและแต้มจากทีมเหมือนเดิม', /ได้แต้มสงครามสำนัก 12 แต้ม/.test(h1) && /ทีมล่าอสูรได้ แต้มสงครามสำนัก 7 แต้ม/.test(h1), h1);
  // รอบ 318: F6 แบ่งเป็นหมวดแล้ว เรื่องที่ให้อ่านอยู่ในหมวด อ่านข้อความ เข้าด้วยปุ่มจริง
  const f6 = async C => { await C.press('F6', 500); const k = ((await C.st()).items || []).findIndex(x => x === 'อ่านข้อความ'); for (let i = 0; i < k; i++) await C.press('down', 150); await C.press('enter', 400); };
  // เปิดเมนูแล้วเลื่อนรายการไปเรื่อยๆ ระหว่างนั้นแต้มเข้าทุกครึ่งวินาที
  await f6(A); const m0 = await A.st(), rows = (m0.items || []).filter(x => WAR.test(x)); t = await now(A); for (let i = 0; i < 10; i++) { await pts(A, 5, 5); await A.press('down', 450) } await sleep(700);
  const h2 = (await heard(A, t)).filter(x => GOT.test(x)), i2 = (await A.st()).i;
  T('ก2 เปิดเมนูแล้วกดเลื่อนรายการ แต้มที่เข้ามาไม่แทรกเสียงอ่านรายการ', m0.mode === 'menu' && i2 > 0 && !h2.length, { t: m0.t, i2, h2: h2.slice(0, 3) });
  // ปิดหมวดด้วยปุ่มจริง
  const at = (m0.items || []).findIndex(x => WAR.test(x)); await A.ev(`(mn.i=${Math.max(0, at - 1)},1)`); await A.press('down', 300); t = await now(A); await A.press('enter', 500); const h3 = (await heard(A, t)).join(' | '), s3 = await A.ev('S.mute&&S.mute.war'), r3 = ((await A.st()).items || []).filter(x => WAR.test(x));
  T('ก3 เมนู F6 หมวดอ่านข้อความ มีแต้มสงครามสำนักรายการเดียว กด Enter แล้วปิดและบอก', rows.length === 1 && s3 === 1 && /ปิดเสียงอ่าน /.test(h3) && WAR.test(h3) && r3.length === 1 && /ปิด/.test(r3[0]), { rows, s3, h3: h3.slice(0, 160), r3 });
  await A.press('esc', 400); await A.play(); await A.focus(); await sleep(1500); t = await now(A); const n4 = await A.ev("document.querySelectorAll('#logall>div').length"); await pts(A, 31, 17); await A.ev("(say('ได้รับ ของทดสอบ 1 ชิ้น'),1)"); await sleep(4500);
  const h4 = await heard(A, t), l4 = await A.ev("Array.from(document.querySelectorAll('#logall>div')).slice(-12).map(d=>d.textContent)");
  T('ก4 ปิดแล้วแต้มเงียบทั้งสองแบบ เรื่องอื่นยังอ่าน และแต้มยังอยู่ในบันทึก', !h4.some(x => WAR.test(x)) && h4.some(x => /ของทดสอบ/.test(x)) && l4.some(x => /ได้แต้มสงครามสำนัก 31 แต้ม/.test(x)) && l4.some(x => /ทีมล่าอสูรได้ แต้มสงครามสำนัก 17 แต้ม/.test(x)), { h4: h4.slice(0, 4), l4: l4.slice(-4), n4 });
  // เปิดคืน
  await f6(A); await A.ev(`(mn.i=${at},1)`); await A.press('enter', 500); await A.press('esc', 400); await A.play(); await A.focus(); await sleep(1500); t = await now(A); await pts(A, 44, 0); await sleep(3500); const h5 = (await heard(A, t)).filter(x => WAR.test(x)).join(' | ');
  T('ก5 เปิดคืนแล้วอ่านแต้มอีกครั้ง ค่าในเซฟไม่ค้าง', /44 แต้ม/.test(h5) && (await A.ev('S.mute.war===undefined')), h5);
  // โทรศัพท์: แตะจริงที่รายการในเมนู
  const tapB = async re => { const b = await P.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>${re}.test(x.textContent+' '+(x.getAttribute('aria-label')||''))&&x.offsetParent);if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b.textContent]})()`); if (b) await P.page.touchscreen.tap(b[0], b[1]); await sleep(900); return b; };
  await P.ev('(A.msgset(),1)'); await sleep(700); await tapB('/^อ่านข้อความ/'); const bt = await tapB('/แต้มสงครามสำนัก/'); T('ก6 โทรศัพท์แตะรายการแต้มสงครามสำนักแล้วปิดได้', !!bt && (await P.ev('S.mute&&S.mute.war')) === 1, bt); await P.ev('(delete S.mute.war,1)'); await P.play();
  // ตัวตรวจข้อความค้างในเมนู
  // รอบ 308 (B308-01): เปิดค้างไว้ 6.5 วินาที ให้ตัวซ่อมของเกม (ทุก 3 วินาที) ผ่านอย่างน้อยหนึ่งครั้งก่อนปิดเมนู จำนวนที่บอกต้องครบ และค้างจริงต้อง ฟ้อง ซ่อมด้วยการบอกจำนวน แล้วเงียบ
  const NM = /ระหว่างเปิดเมนูมีข้อความเหตุการณ์ (\d+) ข้อความ/, num = async t0 => Math.max(0, ...(await heard(A, t0)).map(x => +(NM.exec(x) || [0, 0])[1]));
  await A.press('F6', 500); await A.ev('(window.__M124.held=900,1)'); const c1 = (await A.chk()).filter(x => /ข้อความในเมนู/.test(x)); await sleep(6500); const kp = await A.ev('window.__M124.held'); t = await now(A); await A.press('esc', 300); await A.play(); const ok7 = await until(async () => (await num(t)) >= 900, 6000);
  t = await now(A); const c2 = await A.ev("(()=>{const M=window.__M124,q=()=>CHK.map(f=>{try{return f()||[]}catch(e){return []}}).flat().filter(x=>/ข้อความในเมนู/.test(x)),o=[];M.held=3;M.np=M.ht=Date.now()-20000;o.push(q());window.__R5FIX();o.push(M.held);window.__R5FIX();o.push(M.held,q());return o})()"), ok8 = await until(async () => (await num(t)) === 3, 6000);
  // เมนูที่เปิดสั้นกว่ารอบของลูป (0.7 วินาที) มีข้อความพักไว้หนึ่งข้อความ ปิดแล้วถามตัวตรวจทันที (ด่านเต็มจับได้ 25 ธ.ค. 2569 01:00)
  await sleep(1500); const c3 = await A.ev("(()=>{const M=window.__M124;M.np=Date.now()-60000;M.last=0;mode='menu';mn={t:'ทดสอบ',items:[{t:'ก'}],i:0};say('เรื่องที่มาเองสองเก้าเก้า');mode='play';mn=null;return [M.held,CHK.map(f=>{try{return f()||[]}catch(e){return []}}).flat().filter(x=>/ข้อความในเมนู/.test(x))]})()");
  T('ข1 เปิดเมนูค้างนานจนพักไว้ 900 ข้อความ หรือเปิดแวบเดียว ไม่ฟ้องเท็จ ปิดเมนูแล้วบอกจำนวนครบ และค้างจริงฟ้องแล้วซ่อมเอง', !c1.length && kp >= 900 && ok7 && c2[0].length === 1 && c2[1] === 3 && c2[2] === 0 && !c2[3].length && ok8 && c3[0] === 1 && !c3[1].length, { c1, kp, ok7, c2, ok8, c3 });
  const er = both.flatMap(C => C.errs(/ข้อความในเมนู: ค้าง 3/)); T('ค1 คอนโซลสะอาดทั้งสองเครื่อง', !er.length, er.slice(0, 4));
  await H.close(); process.exit(done('รอบ 299 เสียงอ่านแต้มสงครามสำนัก') ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1) });
