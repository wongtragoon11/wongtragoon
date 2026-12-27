'use strict';
// รอบ 331 ตัวซ่อมทำทีละส่วน (B331-04): เดิมตัวซ่อมทุกตัวของเกมทำรวดเดียวทุก 3 วินาที โทรศัพท์ช้าค้างครั้งละเกือบ 0.3 วินาที
// ใช้: node --no-warnings tools/tests-r209/r331/t_fix331.js index.html   คอมพิวเตอร์ 1 โทรศัพท์ที่หน่วงหน่วยประมวลผล 4 เท่า 1 เซิร์ฟเวอร์ตัวจริง ราว 2 นาทีครึ่ง
// นับการทำงานของตัวซ่อมจริงทุกตัว และให้เบราว์เซอร์เป็นคนวัดว่าหน้าเกมค้างนานเท่าไร ไม่เชื่อตัวเลขของเกมเอง รุ่นก่อนแก้ตกข้อ ก1 ก2 ก3 ก6 ข1
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', J = JSON.stringify, W = 'window.__WDT', R = 'window.r331';
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(120) } }, med = a => a.slice().sort((x, y) => x - y)[a.length >> 1] || 0;
// ครอบตัวแบ่งงานไว้เฉยๆ เพื่อจดว่าตัวไหนทำเมื่อไร (ตัวซ่อมทุกตัวเป็นตัวจริง) เริ่มจดตอนว่างระหว่างสองรอบ จำนวนจึงเท่ากันทุกตัวเมื่อครบรอบ
const REC = `(()=>{const W=${W};if(!W.part||W.i>=0)return 0;const p0=W.part,r=${R}={n:[],t:[],sl:[],n0:W.n};W.part=(F,w,q,o)=>{const a=performance.now(),i0=w.i,e=p0(F.map((f,i)=>x=>{r.n[i]=(r.n[i]||0)+1;(r.t[i]=r.t[i]||[]).push(performance.now());return f(x)}),w,q,o);r.sl.push([W.n,i0,w.i,performance.now()-a]);return e};return 1})()`;
const rec = async (C, rounds, ms, dim) => { const on = await until(() => C.ev(REC), 9000); if (!on) return null; await until(() => C.ev(`${W}.n>=${R}.n0+${rounds}${dim ? '' : `&&${W}.i<0`}`), ms); /* dim: ตัวจับเวลาวินาทีละครั้ง จบรอบแล้วเริ่มรอบใหม่ในจังหวะเดียวกัน ไม่มีช่วงว่างให้เห็น */ return C.ev(`(()=>{const r=${R},W=${W},by={};r.sl.forEach(s=>{const q=by[s[0]]=by[s[0]]||{k:0,sum:0,mx:0};if(s[2]>s[1])q.k++;q.sum+=s[3];q.mx=Math.max(q.mx,s[3])});const g=[];r.t.forEach(a=>{for(let i=1;i<a.length;i++)g.push(a[i]-a[i-1])});let ord=true;for(let c=0;c<${rounds};c++)for(let i=1;i<r.t.length;i++)if((r.t[i]||[])[c]<(r.t[i-1]||[])[c])ord=false;return {all:window.__R5FXH.length,n:r.n,lo:Math.round(Math.min(...g)),hi:Math.round(Math.max(...g)),ord,by:Object.values(by)}})()`) };
const BRKS = "S.fear=NaN;delete SKD.skysword;NEWS.splice(NEWS.findIndex(n=>n.gd==='r331'),1);delete HOOK.envK", GOOD = "[S.fear===0,!!SKD.skysword,NEWS.some(n=>n.gd==='r331'),typeof HOOK.envK==='function']"; // ส่วนหลัก ตัวกลางรายชื่อ ตัวท้ายๆ และตัวสุดท้ายซึ่งรอดูสองรอบ
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r331/t_fix331.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), slow = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }); slow.on('page', async p => { try { const c = await slow.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); } catch (e) { console.log('วัดได้ หน่วงเครื่องไม่ได้ ' + e.message); } });
  const A = wrap(await H.client('คอมซ่อมสามสามหนึ่ง', 'f303a@test.x', {})), P = wrap(await H.client('มือถือซ่อมสามสามหนึ่ง', 'f303p@test.x', { ctx: slow })), both = [A, P]; await sleep(12000); for (const C of both) { await C.play(); await C.focus() }
  await until(async () => (await Promise.all(both.map(C => C.ev('!!(window.__KP295&&window.__KP295.on)')))).every(Boolean), 30000); await sleep(6000);

  // ---------- ก ทำทีละส่วน ครบทุกตัว ----------
  const [ra, rp] = await Promise.all([rec(A, 5, 40000), rec(P, 5, 60000)]), full = r => !!r && r.all >= 140 && r.n.length === r.all && r.n.every(v => v === 5) && r.ord;
  T('ก1 ตัวซ่อมทุกตัวของเกมทำงานรอบละหนึ่งครั้งพอดีทั้งห้ารอบ เรียงลำดับเดิม ห่างกันราว 3 วินาที ทั้งคอมพิวเตอร์และโทรศัพท์ช้า', full(ra) && full(rp) && ra.lo > 2000 && ra.hi < 4500 && rp.lo > 1500 && rp.hi < 8000, [ra, rp].map(r => r && { all: r.all, ran: r.n.length, not5: r.n.filter(v => v !== 5).length, lo: r.lo, hi: r.hi, ord: r.ord }));
  const pt = r => r ? med(r.by.filter(q => q.k > 1).map(q => q.mx / q.sum)) : 1, kk = r => r ? Math.min(...r.by.slice(1, 5).map(q => q.k)) : 0; if (rp) console.log('วัดได้ โทรศัพท์ช้า ก้อนยาวสุดต่อรอบ ' + rp.by.map(q => Math.round(q.mx)).join(' ') + ' จากรวม ' + rp.by.map(q => Math.round(q.sum)).join(' ') + ' มิลลิวินาที');
  // เบราว์เซอร์จับงานที่ทำให้หน้าเกมค้าง: ก้อนที่ยาวใกล้การซ่อมครบรวดเดียว ต้องไม่เกิดเป็นประจำ
  const one = med(await P.ev("[0,0,0].map(()=>{const a=performance.now();window.__WD();return performance.now()-a})")); await P.page.evaluate(() => { window.zz = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.zz.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); }); await sleep(21000); const lt = await P.page.evaluate(() => window.zz), big = lt.filter(v => v >= one * .6); console.log('วัดได้ ซ่อมครบรวดเดียว ' + Math.round(one) + ' มิลลิวินาที ใน 21 วินาทีมีงานที่ค้างนานใกล้กัน ' + big.length + ' ครั้ง งานยาวสุด ' + Math.max(0, ...lt) + ' งานเกิน 50 รวม ' + lt.reduce((a, b) => a + b, 0));
  // เครื่องทดสอบที่งานล้น (ซ่อมรวดเดียวเกิน 500 มิลลิวินาทีทั้งที่หน่วงแค่ 4 เท่า) งานอื่นของเกมก็ยาวเท่ากัน ตัวเลขของเบราว์เซอร์แยกไม่ออก จึงตัดสินจากการแบ่งส่วนที่จดจากตัวซ่อมจริงอย่างเดียว
  T('ก2 โทรศัพท์ช้าไม่ค้างทุก 3 วินาทีแล้ว: รอบหนึ่งแบ่งหลายส่วน ก้อนยาวสุดไม่ถึงครึ่งของทั้งรอบ และใน 21 วินาทีไม่มีก้อนที่ยาวใกล้การซ่อมรวดเดียว (ยอมให้ไม่เกิน 2 ครั้งจากเรื่องอื่นของเครื่อง)', kk(ra) >= 4 && kk(rp) >= 3 && pt(ra) < .5 && pt(rp) < .5 && one > 0 && (one > 500 || big.length <= 2), { kk: [kk(ra), kk(rp)], pt: [pt(ra), pt(rp)], one, big });

  // ---------- ของที่พังยังถูกซ่อมเองทุกตำแหน่งในรายชื่อ ---------- (B353-03 ทำพังกับอ่านว่าพังต้องอยู่ในคำสั่งเดียว แยกกันแล้วเกมซ่อมทันก่อนอ่าน)
  const heal = await Promise.all(both.map(async C => { const b = await C.ev(`(()=>{${BRKS};return ${GOOD}})()`), t = Date.now(), ok = await until(async () => (await C.ev(GOOD)).every(Boolean), 20000); return { b, ok: !!ok, s: Math.round((Date.now() - t) / 100) / 10, end: await C.ev(GOOD) } }));
  T('ก4 ทำพังจริง 4 อย่างพร้อมกัน (ส่วนหลัก กลางรายชื่อ ท้ายรายชื่อ และตัวสุดท้าย) เกมซ่อมเองครบทั้งสองเครื่อง', heal.every(h => h.b.every(v => !v) && h.ok), heal);
  const now = await A.ev(`(()=>{${BRKS.replace(/;delete HOOK\.envK/, '')};window.__WD();const a=${GOOD};delete SKD.skysword;window.__R5FIX(1);const b=!!SKD.skysword;window.__R5FIX();return [a.slice(0,3),b,!!SKD.skysword]})()`);
  T('ก5 สั่งซ่อมตรงๆ (ตอนกู้เซฟสำรอง) ยังซ่อมครบทุกตัวทันทีในครั้งเดียว ส่วนที่ขอแค่ส่วนหลักไม่ไปเรียกตัวย่อย', J(now) === J([[true, true, true], false, true]), now);

  // ---------- ข ตัวแบ่งงานเองเสีย ต้อง ฟ้อง ซ่อม เงียบ ----------
  const LATE = /ทำไม่ครบทุกตัวเกิน 15 วินาที/, STOP = /ตัวซ่อมหยุดทำงาน/, x0 = await A.ev(`${W}.restart`), s1 = await A.brk(`${W}.part=()=>false;${W}.i=0;${W}.done=performance.now()-16000`), f1 = await until(() => A.ev(`${W}.restart>${x0}`), 15000), n1 = await A.ev(`${W}.n`), r1 = await until(() => A.ev(`${W}.n>${n1}+1`), 15000), q1 = (await A.chk()).filter(t => LATE.test(t));
  T('ข1 ตัวแบ่งงานค้างทำไม่ครบรอบ ตัวตรวจฟ้อง ตัวตรวจเบื้องหลังเริ่มให้ใหม่ แล้วเดินต่อและเงียบ', s1.some(t => LATE.test(t)) && !!f1 && !!r1 && !q1.length, { s1: s1.filter(t => LATE.test(t)), f1, r1, q1 });
  const x1 = await A.ev(`${W}.restart`), s2 = await A.brk(`clearInterval(${W}.iv);${W}.last=Date.now()-16000`), f2 = await until(() => A.ev(`${W}.restart>${x1}`), 15000), n2 = await A.ev(`${W}.n`), r2 = await until(() => A.ev(`${W}.n>${n2}`), 15000), q2 = (await A.chk()).filter(t => STOP.test(t));
  T('ข2 ตัวจับเวลาของตัวซ่อมหยุด ตัวตรวจฟ้อง เริ่มให้ใหม่ แล้วเงียบ', s2.some(t => STOP.test(t)) && !!f2 && !!r2 && !q2.length, { s2: s2.filter(t => STOP.test(t)), f2, r2, q2 });

  // ---------- จอดับ: เบราว์เซอร์ปลุกตัวจับเวลาแค่วินาทีละครั้ง ----------
  await A.ev(`(()=>{const si=window.setInterval;window.setInterval=(f,ms,...a)=>si(f,ms===250?1000:ms,...a);${W}.start();window.setInterval=si;return 1})()`); const rs = await rec(A, 5, 40000, 1); await A.ev(`(${W}.start(),1)`);
  T('ก3 จอดับแล้วตัวจับเวลาเหลือวินาทีละครั้ง ตัวซ่อมทุกตัวยังทำรอบละครั้งและห่างกันไม่เกิน 5 วินาที', !!rs && rs.n.length === rs.all && rs.n.every(v => v === 4 || v === 5) && rs.hi <= 5000 && rs.by.slice(0, 4).every(q => q.k >= 2), rs && { all: rs.all, odd: rs.n.filter(v => v !== 4 && v !== 5).length, lo: rs.lo, hi: rs.hi, k: rs.by.map(q => q.k) });

  // ---------- ตัวซ่อมตัวเดียวพัง ----------
  await A.ev("(window.__R5FXH.unshift(()=>{if(window.zz331)throw new Error('ทดสอบสามสามหนึ่ง')}),window.zz331=1,delete SKD.skysword,1)"); const h6 = await until(() => A.ev('!!SKD.skysword'), 9000), lg = await until(() => A.ev("BUGL.some(b=>b.m==='ตัวซ่อมย่อยพัง ทดสอบสามสามหนึ่ง')"), 9000); await A.ev('(window.zz331=0,1)');
  T('ก6 ตัวซ่อมตัวแรกพังทุกครั้งที่เรียก ตัวหลังๆ ยังซ่อมได้ และเกมจดว่าตัวไหนพัง', !!h6 && !!lg && (await A.ev(`${W}.n>0&&${W}.done>0`)), { h6, lg });

  // ---------- เรียบร้อย (ก่อนแกล้งเรื่องเวลา) ----------
  const MINE = /ทำไม่ครบทุกตัวเกิน|ตัวซ่อมหยุดทำงาน|^console: BG/, cc = await until(async () => { const a = await A.chk(); return !a.length }, 25000), dg = await A.dgh(); T('ค1 หลังซ่อมแล้วตัวตรวจทั้งเกมเงียบ คอนโซลไม่มีเรื่องอื่น', !!cc && !dg.length && !A.errs(MINE).length && !P.errs(MINE).length, { cc: await A.chk(), dg, er: A.errs(MINE).concat(P.errs(MINE)).slice(0, 4) });

  // ---------- หน้าเกมหลับแล้วตื่น และนาฬิกาเครื่องถูกตั้งย้อนหลัง ----------
  await until(() => A.ev(REC), 9000); const w0 = await A.ev(`(()=>{${W}.last=Date.now()-12000;${R}.sl.length=0;${R}.n.fill(0);return 1})()`); await sleep(6500); const zz = await A.ev(`${R}.sl.length`), wk = await until(() => A.ev(`${R}.n.length>=140&&${R}.n.every(v=>v>=1)`), 12000), ks = await A.ev(`${R}.sl.filter(s=>s[2]>s[1]).length`);
  T('ก7 หน้าเกมหลับไป 12 วินาทีแล้วตื่น ตัวซ่อมรอให้ระบบอื่นเดินก่อน แล้วทำรอบใหม่ทีละส่วน ไม่ทำรวดเดียว', w0 === 1 && zz === 0 && !!wk && ks >= 5, { zz, wk, ks });
  const c0 = await A.ev(`(()=>{const d=Date.now;window.d303=d;Date.now=()=>d.call(Date)-1800000;return ${W}.n})()`); await sleep(10000); const c1 = await A.ev(`(()=>{const n=${W}.n;Date.now=window.d303;return n})()`);
  T('ก8 ผู้เล่นตั้งนาฬิกาเครื่องย้อนหลังครึ่งชั่วโมงกลางเกม ตัวซ่อมยังเดินต่อทุก 3 วินาที', c1 - c0 >= 2, { c0, c1 });
  const n = done('รอบ 331 ตัวซ่อมทำทีละส่วน'); await H.close(); process.exit(n ? 1 : 0);
})().catch(e => { console.log('ชุดทดสอบล้ม ' + (e && e.stack || e)); process.exit(1); });
