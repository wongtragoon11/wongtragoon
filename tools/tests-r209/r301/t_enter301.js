'use strict';
// ชุดทดสอบรอบ 301: ตัวเฝ้าทางเข้าเกมและตัวจดการปิดเกมโดยไม่ได้ออก แบบผู้เล่นจริง หน้าเกมจริงในเบราว์เซอร์จริง คุยกับเซิร์ฟเวอร์ไทยตัวจริงของชุดทดสอบ
// ทำไมต้องมี: เดิมเซิร์ฟเวอร์เห็นเฉพาะเครื่องที่เข้าเกมได้แล้ว คนที่เปิดหน้าไม่ขึ้น ล็อกอินไม่ผ่าน เกมเริ่มไม่สำเร็จ เกมเด้ง หรือหลุดบ่อย ไม่มีใครเห็น (ผู้บงการสั่ง 25 ธ.ค. 2569 02:36)
// ดูผลที่ปลายทาง: สิ่งที่เซิร์ฟเวอร์นับได้จริง (server/src/link.js กับ watch.js) ไม่ใช่ดูว่าหน้าเกมสั่งส่งอะไร
// ใช้: node --no-warnings tools/tests-r209/r301/t_enter301.js index.html    ต้องขึ้นว่า ผ่าน 18 ไม่ผ่าน 0    ราว 3 นาที
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'), { mk, sleep, T, done } = require('../r201/lib'), { formFill } = require('../ffb/harness'), TH = require('../r267/thmode');
const REPO = path.join(__dirname, '..', '..', '..'), link = require(path.join(REPO, 'server/src/link.js')), watch = require(path.join(REPO, 'server/src/watch.js'));
const core = t => { try { const a = JSON.parse(t); return [a[0], a[1], a[2], a[4]].join(); } catch (e) { return 'เสีย'; } }; // ยอดสามแบบกับชนิดล่าสุด ไม่รวมช่องนาทีที่ผ่านมา ซึ่งเปลี่ยนเองตามเวลา
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(100); } };
const URL0 = 'https://game.test/index.html', GTAG = '<script type="text/plain" id="game">';
const MINE = new RegExp('แกล้งพังตอนเริ่ม'), OURS = new RegExp('e301|คนเข้าปกติ|คนรหัสผิด|คนเกมเด้ง|คนหลุดบ่อย|แกล้งพัง|test\\.x'); // ข้อความและชื่อของชุดทดสอบเอง ไม่ใช่ข้อความของเกม จึงไม่เขียนเป็นรูปแบบค้นตรงๆ (tools/testwords.js อ่านรูปแบบค้นทุกตัวไปเทียบกับข้อความของเกม)
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r301/t_enter301.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), S = H.th; let skew = 0;
  const L = link.start(S, { now: () => Date.now() + skew, every: 1e9, learn: 0 }), seen = [], ob = L.beacon.bind(L); L.beacon = (t, ip, ua) => { try { seen.push(JSON.parse(t)); } catch (e) { seen.push({ p: '?', s: 'เสีย' }); } return ob(t, ip, ua); };
  const W = watch.start(S, Object.assign(watch.fromRules(path.join(REPO, 'firebase.rules')), { every: 1e9, wait: 0, learn: 0, file: null })); await W.ready;
  const st = p => seen.filter(x => x.p === p).map(x => x.s + (x.c ? ':' + x.c : '')), boot = () => L.status().boot, close = () => { skew += 5 * 60000; L.tick(); }; // close = ผ่านไป 5 นาที ครั้งที่เงียบไปถือว่าจบ
  const info = pg => pg.evaluate(() => ({ p: window.ipoBoot.p, d: window.ipoBoot.id, n: window.ipoBoot.n, u: window.ipoBoot.u, bid: (() => { try { return localStorage.getItem('ipo_bid'); } catch (e) { return 'x'; } })(), dev: (() => { try { return localStorage.getItem('ipo_dev'); } catch (e) { return 'x'; } })() }));
  const form = async (pg, name, mail, pw, btn) => { await formFill(pg, name, mail, pw, 'm'); await pg.click(btn, { noWaitAfter: true, timeout: 60000 }); };
  const lmsg = (pg, re, ms) => pg.waitForFunction(r => new RegExp(r).test(String((document.getElementById('lmsg') || {}).textContent || '')), re, { timeout: ms || 30000 }).then(() => true, () => false);
  const errs = C => C.errors.filter(e => !/ERR_ABORTED|ERR_FAILED|404|net::/.test(e));

  console.log('ก: เข้าเกมปกติ');
  const A = await H.client('คนเข้าปกติ', 'e301a@test.x', {}), ia = await info(A.page); await until(() => st(ia.p).includes('g'), 20000); ia.n = (await info(A.page)).n; // อ่านจำนวนที่ส่งหลังขั้นสุดท้ายถึงเซิร์ฟเวอร์แล้ว เครื่องช้าขั้นสุดท้ายมาช้ากว่าตัวเปิดเกมได้
  const run0 = await A.ev('[RUN301.ok,RUN301.key.length,JSON.stringify(RUN301.rep().cr),localStorage.getItem(RUN301.key)!==null,Object.keys(localStorage).filter(k=>k.indexOf("ipo_run_")===0).length]');
  T('ก1 หน้าเกมจริงส่งครบสี่ขั้น เริ่มโหลด ตัวเริ่มเกมทำงาน ผ่านการเข้าสู่ระบบ เข้าเกมได้ ไม่มีขั้นอื่นปน เซิร์ฟเวอร์นับว่าเข้าได้ 1 เครื่อง', st(ia.p).join() === 't,l,a,g' && ia.n === 4 && boot().ok === 1 && !Object.keys(boot().fail).length && boot().user === 0, [st(ia.p), ia.n, boot()]);
  T('ก2 ที่อยู่ของสคริปต์ต้นหน้าเป็นเซิร์ฟเวอร์ทดสอบ รหัสเครื่องเป็นเลขสุ่มของตัวเอง ไม่ใช้และไม่แตะรหัสเครื่องของเกม', ia.u === TH.BASE && /^[a-z0-9]{12}$/.test(ia.d) && ia.bid === ia.d && ia.dev !== ia.d && L.st.bad === 0 && L.st.err === 0, [ia, L.st]);
  { const c = L.status().conn; T('ก3 เซิร์ฟเวอร์เห็นเองจากสาย: ยืนยันตัวแล้วเข้าเกมจริง (เขียนตำแหน่งครั้งแรก) ไม่มีใครค้าง', c.auth >= 1 && c.in >= 1 && c.wait === 0 && c.miss === 0, c); }
  T('ก4 ตัวจดการปิดเกมเริ่มทำงาน มีแถวของหน้านี้แถวเดียว ยอดเริ่มที่ศูนย์ และเกมไม่มีข้อผิดพลาด', Array.isArray(run0) && run0[0] === true && run0[1] > 12 && run0[2] === '[0,0,0,-1,0]' && run0[3] === true && run0[4] === 1 && !errs(A).length, [run0, errs(A).slice(0, 3)]);

  console.log('ข: รหัสผ่านผิด');
  { // ใช้บัญชีของตัวเองที่ไม่มีหน้าเกมเปิดอยู่ที่ไหน: เข้าบัญชีเดียวกับเครื่อง ก จากอีกเครื่องจะทำให้เครื่อง ก ถูกแทนที่ แล้วตัวตรวจเดิมของเกมฟ้องเรื่องแท็บที่ถูกแทนที่ลงคอนโซลได้ (ลองซ้ำ 10 เครื่องตก 1 เครื่อง B301-06)
    const B0 = await H.client('คนรหัสผิด', 'e301b@test.x', {}); await B0.page.close(); await B0.ctx.close();
    const R = await H.raw(URL0), i = await info(R.page); await form(R.page, 'คนรหัสผิด', 'e301b@test.x', 'รหัสผิดแน่นอน99', '#l_in'); const m = await lmsg(R.page, 'ไม่ถูกต้อง'); await until(() => st(i.p).includes('i:cred'), 5000); await R.page.goto('about:blank'); close();
    T('ข1 รหัสผ่านผิดแล้วเลิก นับเป็นเรื่องของผู้ใช้ ไม่นับว่าเกมเสีย', m && st(i.p).join() === 't,l,i:cred' && boot().user === 1 && !Object.keys(boot().fail).length && !L.warn().length, [m, st(i.p), boot()]);
    const R2 = await H.raw(URL0, R.ctx), i2 = await info(R2.page); await form(R2.page, 'คนรหัสผิด', 'e301b@test.x', 'รหัสผิดแน่นอน99', '#l_in'); await lmsg(R2.page, 'ไม่ถูกต้อง'); await until(() => st(i2.p).includes('i:cred'), 5000); await form(R2.page, 'คนรหัสผิด', 'e301b@test.x', 'pass1234', '#l_in'); await until(() => st(i2.p).includes('g'), 120000);
    T('ข2 ผิดก่อนแล้วใส่ถูก เข้าเกมได้ เครื่องเดิมไม่ถูกนับว่ามีปัญหาอีก', st(i2.p).join() === 't,l,i:cred,a,g' && i2.d === i.d && boot().user === 0 && boot().ok === 3, [st(i2.p), boot()]); await R2.page.close(); }

  console.log('ค: ตัวเข้าสู่ระบบโหลดไม่ได้ และต่อเซิร์ฟเวอร์เกมไม่ได้');
  { const ctx = await H.mkCtx(); await ctx.route(/gstatic\.com\/firebasejs\//, r => r.abort()); const R = await H.raw(URL0, ctx), i = await info(R.page); await until(() => st(i.p).includes('f:sdk'), 15000); await form(R.page, 'คนไม่มีตัวล็อกอิน', 'e301c@test.x', 'pass1234', '#l_in'); await until(() => st(i.p).some(x => /^i:/.test(x)), 8000); await R.page.goto('about:blank'); close();
    T('ค1 ตัวเข้าสู่ระบบจากภายนอกโหลดไม่ได้ เซิร์ฟเวอร์ได้เหตุตรง', st(i.p).slice(0, 3).join() === 't,l,f:sdk' && st(i.p).includes('i:nosdk') && boot().fail.sdk === 1, [st(i.p), boot().fail]); await ctx.close(); }
  { const ctx = await H.mkCtx(); await ctx.routeWebSocket(/^wss:\/\/th\.test\/ws/, ws => { try { ws.close({ code: 1006 }); } catch (e) { } }); const R = await H.raw(URL0, ctx), i = await info(R.page); await form(R.page, 'คนต่อสายไม่ได้', 'e301d@test.x', 'pass1234', '#l_new'); await until(() => st(i.p).includes('i:thw'), 60000); await R.page.goto('about:blank'); close();
    T('ค2 ล็อกอินผ่านแต่ต่อสายสดของเซิร์ฟเวอร์เกมไม่ได้ เซิร์ฟเวอร์ได้เหตุตรง ไม่ปนกับล็อกอินผ่านแล้วค้าง', st(i.p).slice(0, 3).join() === 't,l,a' && st(i.p).includes('i:thw') && !st(i.p).includes('g') && boot().fail.thw === 1 && !boot().fail.stall, [st(i.p), boot().fail]); await ctx.close(); }

  console.log('ง: เกมเริ่มไม่สำเร็จ และหน้าเว็บโหลดไม่จบ');
  { const good = H.html, at = good.indexOf(GTAG) + GTAG.length; H.html = good.slice(0, at) + 'throw new Error("แกล้งพังตอนเริ่ม 12345");\n' + good.slice(at);
    const R = await H.raw(URL0), i = await info(R.page); await form(R.page, 'คนเกมพัง', 'e301e@test.x', 'pass1234', '#l_new'); await until(() => st(i.p).some(x => /^x:/.test(x)), 60000); const x = seen.find(q => q.p === i.p && q.s === 'x') || {}, fat = await R.page.evaluate(() => String((document.getElementById('fatal') || {}).textContent || '')), hasM = MINE.test(String(x.m)), leak = MINE.test(JSON.stringify(S.status()));
    T('ง1 เกมเริ่มไม่สำเร็จ เซิร์ฟเวอร์รู้ทันทีพร้อมข้อความของข้อผิดพลาด และไม่เอาข้อความจากเครื่องเดียวขึ้นหน้าสถานะ', /^เกม(เริ่ม|โหลด)ไม่สำเร็จ/.test(fat) && st(i.p).slice(0, 3).join() === 't,l,a' && hasM && boot().fail.fatal === 1 && boot().x.length === 0 && !leak, [fat.slice(0, 60), st(i.p), x.m, boot()]);
    H.html = good.slice(0, good.lastIndexOf('<script>')); // ไฟล์มาไม่ครบ ตัวเริ่มเกมท้ายไฟล์ไม่เคยได้ทำงาน
    const ctx = await H.mkCtx(), p2 = await ctx.newPage(); await p2.clock.install(); await p2.goto(URL0); const j = await info(p2); await until(() => st(j.p).includes('t'), 5000); const b0 = st(j.p).join(); await p2.clock.fastForward(31000); await until(() => st(j.p).includes('t:w30'), 5000); await p2.goto('about:blank'); const gotQ = await until(() => st(j.p).includes('q'), 3000); close();
    T('ง2 ตัวเริ่มเกมไม่เคยทำงาน (ไฟล์มาไม่ครบ) ผ่านไป 30 วินาทีสคริปต์ต้นหน้าบอกเซิร์ฟเวอร์ว่ายังโหลดไม่จบ นับเป็นหน้าเว็บโหลดไม่จบ', b0 === 't' && st(j.p).slice(0, 2).join() === 't,t:w30' && boot().fail.load === 1, [b0, st(j.p), gotQ, boot().fail]); console.log('วัดได้ สัญญาณตอนปิดหน้าก่อนโหลดจบ ' + (gotQ ? 'ถึงเซิร์ฟเวอร์' : 'ไม่ถึงเซิร์ฟเวอร์ในชุดทดสอบ'));
    H.html = good; await ctx.close(); await R.page.close(); }

  console.log('จ: เกมปิดไปโดยไม่ได้ออก');
  const seed = "try{if(!localStorage.getItem('t301seed')){localStorage.setItem('t301seed','1');var n=Date.now();localStorage.setItem('ipo_run_fakehid',JSON.stringify({t:n-200000,v:0}));localStorage.setItem('ipo_run_fakefresh',JSON.stringify({t:n-30000,v:0}));localStorage.setItem('ipo_run_fakeold',JSON.stringify({t:n-8*864e5,v:1}));localStorage.setItem('ipo_run_fakebad','{{{');localStorage.setItem('ipo_run_fakefut',JSON.stringify({t:n+9e6,v:1}))}}catch(e){}";
  const cg = await H.mkCtx(); await cg.addInitScript(seed); const KEYS = 'JSON.stringify(Object.keys(localStorage).filter(k=>k.indexOf("ipo_run_fake")===0).sort())', CR = 'JSON.stringify(RUN301.rep().cr)';
  let G = await H.client('คนเกมเด้ง', 'e301g@test.x', { ctx: cg }); const k1 = await G.ev(KEYS), c1 = await G.ev(CR);
  T('จ1 แถวค้างของครั้งก่อน: เงียบไปนานตอนพักจอนับ 1 ครั้ง แถวที่ยังสดไม่แตะ แถวเสีย แถวเก่าเกิน 7 วัน และแถวเวลาอนาคตทิ้งโดยไม่นับ', k1 === '["ipo_run_fakefresh"]' && core(c1) === '0,1,0,2', [k1, c1]);
  { const cdp = await cg.newCDPSession(G.page), dead = new Promise(r => G.page.once('crash', r)); cdp.send('Page.crash').catch(() => { }); await Promise.race([dead, sleep(8000)]); const tc = Date.now(); await G.page.close().catch(() => { });
    G = await H.client('คนเกมเด้ง', 'e301g@test.x', { ctx: cg }); const early = await G.ev(CR), got = await until(async () => (await G.ev(CR)).startsWith('[1,1,0,'), 45000), c2 = await G.ev(CR), secs = Math.round((Date.now() - tc) / 1000);
    await G.ev('(window.__DEVSEND(true),1)'); await until(() => { W.tick(); return S.status().watch.crash[0] === 1; }, 10000); const wc = S.status().watch.crash, rep = await G.ev('JSON.stringify((window.__DEVREPORT().s||{}).cr)');
    T('จ2 หน้าเกมถูกทำให้ดับจริงตอนกำลังเล่น เปิดเกมใหม่แล้วนับได้ 1 ครั้ง (รอให้พ้นช่วงที่อาจเป็นอีกแท็บก่อน) รายงานรายเครื่องพาไปถึงเซิร์ฟเวอร์', !!got && core(c2) === '1,1,0,1' && core(rep) === '1,1,0,1' && wc[0] === 1, [early, c2, rep, wc, secs]); console.log('วัดได้ นับการดับได้หลังดับ ' + secs + ' วินาที'); }
  const gErr = errs(G).slice(); // เก็บก่อนเปิดแท็บที่สอง แท็บแรกจะถูกแทนที่โดยตั้งใจ ข้อผิดพลาดหลังจากนั้นไม่ใช่เรื่องที่ข้อ ซ1 ถาม
  { await G.reload(); const c3 = await G.ev(CR); const P2 = await H.client('คนเกมเด้ง', 'e301g@test.x', { ctx: cg }), c4 = await P2.ev(CR); await sleep(26000); const c5 = await P2.ev(CR), n5 = await P2.ev('Object.keys(localStorage).filter(k=>k.indexOf("ipo_run_")===0&&k.indexOf("fake")<0).length');
    T('จ3 โหลดหน้าใหม่ตามปกติไม่นับ เปิดสองแท็บพร้อมกันไม่นับ แม้ผ่านรอบดูซ้ำ 25 วินาที', core(c3) === '1,1,0,1' && core(c4) === '1,1,0,1' && core(c5) === '1,1,0,1' && n5 === 2, [c3, c4, c5, n5]); await P2.page.close(); }
  { const ctx = await H.mkCtx(); await ctx.addInitScript("(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).indexOf('ipo_run')===0||k==='ipo_bid')throw new DOMException('เต็ม','QuotaExceededError');return s.apply(this,arguments)}})()");
    const Q = await H.client('คนที่เก็บเต็ม', 'e301q@test.x', { ctx }), i = await info(Q.page); await until(() => st(i.p).includes('g'), 20000); const r = await Q.ev('[RUN301.ok,JSON.stringify(RUN301.rep().cr),(()=>{const o=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>o.push(String(x)))}catch(e){o.push("พัง "+e.message)}});return o.filter(x=>/ปิดเกม/.test(x)).length})()]');
    T('จ4 ที่เก็บในเครื่องเขียนไม่ได้: เกมเข้าได้ตามปกติ ตัวจดปิดตัวเองเงียบๆ ตัวตรวจไม่ฟ้อง สัญญาณทางเข้ายังส่งครบ', st(i.p).join() === 't,l,a,g' && i.bid === null && Array.isArray(r) && r[0] === false && r[1] === '[0,0,0,-1,0]' && r[2] === 0 && !errs(Q).length, [st(i.p), i.bid, r, errs(Q).slice(0, 3)]); await ctx.close(); }

  console.log('ฉ: หลุดบ่อยอยู่คนเดียว');
  { const cf = await H.mkCtx(), F = await H.client('คนหลุดบ่อย', 'e301f@test.x', { ctx: cf }); L.tick(); const d0 = L.drops.length, y0 = L.cyc.length, t0 = Date.now(); let okN = 0;
    for (let k = 0; k < 4; k++) { const d = L.drops.length, y = L.cyc.length, n = L.cn.in; TH.cut(H, cf, true); const a = await until(() => L.drops.length > d, 15000); await sleep(400); TH.cut(H, cf, false); const b = await until(() => L.cyc.length > y && L.cn.in > n, 40000); if (a && b) okN++; }
    skew += 11000; L.tick(); const c = L.status().conn, nt = L.notes(), on = await F.ev('typeof S.x==="number"&&mode==="play"');
    T('ฉ1 เน็ตของคนเดียวถูกตัดแล้วต่อกลับ 4 รอบ เซิร์ฟเวอร์จดว่าหลุดบ่อย 1 คน บอกผู้บงการในแถวของเซิร์ฟเวอร์ ไม่นับเป็นหลุดพร้อมกัน เกมของเขายังเล่นต่อได้', okN === 4 && L.drops.length - d0 === 4 && L.cyc.length - y0 === 4 && c.flaky === 1 && c.mass === 0 && nt.some(x => /^หลุดบ่อย 1 คน/.test(x)) && on === true, [okN, L.drops.length - d0, L.cyc.length - y0, c, nt]); console.log('วัดได้ ตัดแล้วต่อกลับ 4 รอบใช้ ' + Math.round((Date.now() - t0) / 1000) + ' วินาที'); await cf.close(); }
  { const p = await (async () => { const R = await H.raw(URL0); const t = await R.page.evaluate(async () => { try { const r = await fetch(window.ipoBoot.u + '/status'); return await r.text(); } catch (e) { return 'ERR ' + e.message; } }); await R.page.close(); return t; })(), j = (() => { try { return JSON.parse(p); } catch (e) { return null; } })(), ours = OURS.test(p);
    T('ฉ2 หน้าสถานะที่ทุกคนเปิดได้มีแต่ตัวเลขกับรหัสเหตุ ไม่มีรหัสเครื่อง อีเมล ชื่อ หรือข้อความจากเครื่องผู้เล่น', !!j && !!j.link && j.link.on === 1 && !ours && !seen.some(q => q.d && p.includes(q.d)) && L.st.bad === 0 && L.st.err === 0, [p.slice(0, 200), L.st]); }
  console.log('ช: สคริปต์ต้นหน้าตัวจริงกับเครือข่ายจริง ตอนผู้เล่นปิดหน้าไปก่อนโหลดจบ');
  { // ตัวเปิดเกมของชุดทดสอบดักคำขอไว้ สัญญาณที่ส่งตอนหน้ากำลังถูกปิดจึงไม่ถึงเซิร์ฟเวอร์ (วัดได้ในข้อ ง2) ข้อนี้จึงเปิดสคริปต์ต้นหน้าตัวจริงจากไฟล์เกม กับเซิร์ฟเวอร์ https ในเครื่องทดสอบโดยไม่ดักอะไร
    const fs = require('fs'), os = require('os'), https = require('https'), cp = require('child_process'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'e301-'));
    cp.execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', d + '/k.pem', '-out', d + '/c.pem', '-days', '2', '-subj', '/CN=127.0.0.1'], { stdio: 'ignore' });
    const raw = fs.readFileSync(file, 'utf8').slice(0, 12000), a = raw.indexOf('<script>/* รอบ 301:'), b = raw.indexOf('</script>', a) + 9, got = [];
    const srv = https.createServer({ key: fs.readFileSync(d + '/k.pem'), cert: fs.readFileSync(d + '/c.pem') }, (rq, rs) => { if (rq.method === 'POST' && rq.url === '/boot') { let t = ''; rq.on('data', x => { t += x; }); rq.on('end', () => { got.push([t, String(rq.headers['content-type'])]); rs.writeHead(204, { 'Access-Control-Allow-Origin': '*' }); rs.end(); }); return; } rs.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); rs.end('<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="ipo-build" content="1798000000000">\n<meta name="ipo-th" content="https://127.0.0.1:' + srv.address().port + '">' + (a > 0 ? raw.slice(a, b) : '') + '</head><body><p>หน้าทดสอบ</p></body></html>'); });
    srv.keepAliveTimeout = 120000; // ใบรับรองของเซิร์ฟเวอร์ทดสอบเซ็นเอง เบราว์เซอร์ยอมรับเฉพาะตอนหน้ายังอยู่ ถ้าสายเดิมถูกปิดไปก่อน (ค่าตั้งต้น 5 วินาที) สัญญาณตอนปิดหน้าต้องจับมือใหม่แล้วถูกปฏิเสธ วัดได้ 2 จาก 6 ครั้ง ตั้งให้สายอยู่นานแล้วได้ 6 จาก 6 เครื่องจริงใช้ใบรับรองจริงจึงไม่มีเรื่องนี้
    await new Promise(r => srv.listen(0, '127.0.0.1', r)); const U = 'https://127.0.0.1:' + srv.address().port + '/', J = () => got.map(x => { try { return JSON.parse(x[0]); } catch (e) { return { s: 'เสีย' }; } });
    const ctx = await H.browser.newContext({ ignoreHTTPSErrors: true }), pg = await ctx.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); pg.on('console', m => { if (m.type() === 'error') er.push(m.text()); });
    await pg.goto(U); await until(() => J().some(x => x.s === 't'), 5000); await sleep(8600); await pg.goto('about:blank'); await until(() => J().some(x => x.s === 'q'), 5000); const one = J(), ct = got.map(x => x[1]);
    await pg.goto(U); await until(() => J().length >= 3, 5000); await pg.goto('about:blank'); await until(() => J().length >= 4, 5000); const two = J().slice(2);
    const K = new link.Link({ S: { conns: new Set() }, engine: {} }, { learn: 0 }); for (const x of got) K.beacon(x[0], '9.9.9.9', 'Mozilla/5.0 Chrome/143'); const kb = K.status().boot;
    T('ช1 ปิดหน้าไปก่อนตัวเริ่มเกมทำงาน สคริปต์ต้นหน้าส่งสัญญาณออกได้จริงตอนหน้าถูกปิด อยู่รอเกิน 8 วินาทีนับว่าโหลดไม่จบ ปิดทันทีไม่นับ รหัสเครื่องเดิมข้ามการเปิดหน้า', a > 0 && one.map(x => x.s).join() === 't,q' && one[1].ms >= 8000 && one[0].p === one[1].p && two.map(x => x.s).join() === 't,q' && two[1].ms < 8000 && two[0].d === one[0].d && two[0].p !== one[0].p && /^[a-z0-9]{12}$/.test(one[0].d) && one[0].b === '1798000000000' && ct.every(c => /^text\/plain/.test(c)) && kb.fail.load === 1 && K.st.bad === 0 && !er.length, [one, two, ct[0], kb.fail, er.slice(0, 2)]);
    await ctx.close(); srv.close(); fs.rmSync(d, { recursive: true, force: true }); }
  L.tick(); // ตัวเฝ้าของชุดนี้เดินเมื่อชุดทดสอบสั่งเท่านั้น ต้องสั่งหนึ่งรอบก่อนถามตัวกัน ไม่อย่างนั้นตัวกันเห็นว่าหยุดเดินตามจริง
  T('ซ1 ทุกเครื่องที่เข้าเกมได้ไม่มีข้อผิดพลาดของหน้าเกม และตัวกันของตัวเฝ้าเงียบ', !errs(A).length && !gErr.length && L.sick() === '', [errs(A).slice(0, 2), gErr.slice(0, 2), L.sick()]);
  L.stop(); W.stop(); await H.close(); process.exit(done('รอบ 301 ตัวเฝ้าทางเข้าและการปิดเกมโดยไม่ได้ออก') ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
