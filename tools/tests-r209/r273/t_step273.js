// รอบ 273 ส่งทุกก้าวทันที (กฎเหล็กข้อ 22 ผู้บงการสั่ง 24 ธ.ค. 2569 03:51 03:53 อนุญาตแก้ security-guard.js 06:01) และคำตอบของผู้คนในเกมมีเสียงอ่าน (B272-01)
// ใช้: node --no-warnings tools/tests-r209/r273/t_step273.js index.html   คอมพิวเตอร์ 2 เครื่องกับเซิร์ฟเวอร์ไทยตัวทดสอบและกฎฐานข้อมูลจริง ตัววัดเดียวกับ r272/m_rt272.js
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, TM = require('../r267/thmode'), { LINE, put, one } = require('../r272/m_rt272');
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await sleep(80) } return null };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r273/t_step273.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), A = wrap(await H.client('ก้าวสองเจ็ดสาม', 's273a@test.x', {})), B = wrap(await H.client('ฟังสองเจ็ดสาม', 's273b@test.x', {})); await sleep(9000); await A.play(); await B.play(); await A.focus();
  const uA = H.hub.users['s273a@test.x'].uid, cA = A.page.context(), cB = B.page.context(), lag = ms => { TM.lag(H, cA, ms); TM.lag(H, cB, ms) }, mp = k => A.ev('HOOK.vc().MP.' + k);
  const ln = await A.ev(LINE(34)); if (!ln) throw new Error('ไม่มีทางตรง 34 ช่อง');
  const other = () => B.ev(`(()=>{const v=(HOOK.liveAll()||[]).filter(o=>o&&o.id===${JSON.stringify(uA)});return {n:v.length,v:v[0]?{x:v[0].x,y:v[0].y,pv:v[0].pv,a:v[0].a,nm:v[0].n,lv:v[0].lv}:null}})()`), at = () => A.ev('({x:S.x,y:S.y})');
  await one(H, A, B, ln, uA, 'ค้าง', { secs: 1.5 });/* รอบอุ่นเครื่อง ไม่ใช้ผล */
  // ---------- ก ทุกก้าวถึงอีกเครื่อง ตามปิงจริง ----------
  const run = async (ms, how, secs) => { lag(ms); await sleep(700); return one(H, A, B, ln, uA, how, { secs }) };
  const r0 = await run(0, 'ค้าง', 3), r30 = await run(30, 'ค้าง', 3), r100 = await run(100, 'ค้าง', 3), rk = await run(30, 'กดทีละก้าว 160');
  const all = r => r.เห็นตำแหน่งใหม่กี่ครั้ง >= Math.floor(r.ก้าวจริง * .93) && r.จบที่ === r.อีกเครื่องเห็นจบที่;
  T('ก1 ปิงต่ำ วิ่งค้างปุ่ม อีกเครื่องเห็นทุกก้าว ช้ากลางไม่เกิน 60 มิลลิวินาที', all(r0) && r0.ตำแหน่งช้ากลาง <= 60, r0);
  T('ก2 ปิง 60 อีกเครื่องเห็นทุกก้าว ช้ากลางไม่เกินครึ่งปิงบวก 60 มิลลิวินาที (กฎข้อ 22) นับขาส่งและขารับ', all(r30) && r30.ตำแหน่งช้ากลาง <= 120, r30);
  T('ก3 ปิงสูง 200 ไม่รอคำตอบก้าวก่อน อีกเครื่องยังเห็นทุกก้าว', all(r100) && r100.ตำแหน่งช้ากลาง <= 270, r100);
  T('ก4 กดทีละก้าว 20 ก้าว อีกเครื่องเห็นครบ', rk.ก้าวจริง === 20 && rk.เห็นตำแหน่งใหม่กี่ครั้ง >= 19 && rk.จบที่ === rk.อีกเครื่องเห็นจบที่, rk);
  T('ก5 เสียงเท้าดังครบเท่าก้าวจริงที่อีกเครื่อง', [r0, r30, rk].every(r => Math.abs(r.เสียงเท้าดัง - r.ก้าวจริง) <= Math.max(1, r.ก้าวจริง * .06)), [r0, r30, rk].map(r => [r.ก้าวจริง, r.เสียงเท้าดัง]));
  T('ก6 เขียนเซิร์ฟเวอร์ไม่เกินก้าวละครั้ง (ไม่เพิ่มภาระเกินจำเป็น) และไม่มีก้าวที่ถูกปฏิเสธ', [r0, r30, rk].every(r => r.เขียนเซิร์ฟเวอร์ <= r.ก้าวจริง + 6) && !(await mp('stepE')), { w: [r0, r30, rk].map(r => [r.ก้าวจริง, r.เขียนเซิร์ฟเวอร์]), e: await mp('stepE'), n: await mp('stepN') });
  // ---------- ข ข้อมูลอื่นไม่ตกหล่นระหว่างเดิน ----------
  lag(20); await put(A, ln[0], ln[1]); await sleep(1500); const pv0 = await A.ev('S.pvp===1?1:0'); await A.page.keyboard.down('ArrowRight'); await sleep(500); await A.ev('(S.pvp=S.pvp===1?0:1,1)'); const pv = await until(async () => { const o = await other(); return o.v && o.v.pv === 1 - pv0 }, 1500); await A.ev("(HOOK.mpAct('swing'),1)"); const ac = await until(async () => { const o = await other(); return o.v && /swing/.test(String(o.v.a || '')) }, 1500); await A.page.keyboard.up('ArrowRight'); await A.ev(`(S.pvp=${pv0},1)`);
  T('ข1 เปลี่ยนโหมดสู้ผู้เล่นกลางทางเดิน อีกเครื่องรู้ภายใน 1.5 วินาที', !!pv, { pv0, o: await other() });
  T('ข2 ทำท่าหรือใช้วิชาระหว่างเดิน อีกเครื่องได้รหัสเสียงด้วย', !!ac, await other());
  // ข้ามช่องเรดาร์ (ทุก 40 ช่อง) เดินไกลทั้งเส้น เห็นตัวเดียว ไม่ซ้อน ไม่หาย
  const cx = Math.ceil((ln[0] + 4) / 40) * 40, sx = Math.max(ln[0], cx - 14); await put(A, sx, ln[1]); await put(B, sx + 10, ln[1] + 2); await sleep(3500); await A.page.keyboard.down('ArrowRight'); const seen = []; const t9 = Date.now(); while (Date.now() - t9 < 3500) { const o = await other(); seen.push(o.n); await sleep(60) } await A.page.keyboard.up('ArrowRight'); await sleep(1200); const e1 = await at(), e2 = await other();
  T('ข3 เดินข้ามช่องเรดาร์ อีกเครื่องเห็นตัวเดียวตลอดทาง ไม่หายและไม่ซ้อน ตำแหน่งสุดท้ายตรงกัน', seen.length > 15 && seen.every(n => n === 1) && e2.v && e2.v.x === e1.x && e2.v.y === e1.y && Math.floor(sx / 40) !== Math.floor(e1.x / 40), { from: sx, e1, e2: e2.v, bad: seen.filter(n => n !== 1).length, n: seen.length });
  // เดินกลับที่เดิม ค่าที่กลับไปเท่าครั้งก่อนต้องส่งด้วย
  await put(A, ln[0] + 6, ln[1]); await sleep(1500); for (const k of ['ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowLeft']) { await A.page.keyboard.press(k); await sleep(120) } await sleep(900); const g1 = await at(), g2 = await other();
  T('ข4 เดินไปกลับที่เดิมหลายรอบ ตำแหน่งที่อีกเครื่องเห็นตรงกับจริง', g2.v && g2.v.x === g1.x && g2.v.y === g1.y, { g1, g2: g2.v });
  // เน็ตหลุดกลางทางแล้วกลับมา
  await put(A, ln[0], ln[1]); await sleep(1500); await A.page.keyboard.down('ArrowRight'); await sleep(500); TM.cut(H, cA, true); await sleep(2500); await A.page.keyboard.up('ArrowRight'); TM.cut(H, cA, false); const back = await until(async () => { const p = await at(), o = await other(); return o.v && o.v.x === p.x && o.v.y === p.y }, 15000); await A.play(); const x0 = await at(); await A.page.keyboard.press('ArrowLeft'); await sleep(900); const x1 = await at(), o1 = await other();
  T('ข5 เน็ตหลุดกลางทางแล้วกลับมา ตำแหน่งตรงกันเอง และเดินต่อแล้วอีกเครื่องเห็น', !!back && (x0.x !== x1.x) && o1.v && o1.v.x === x1.x && !(await mp('failed')), { back: !!back, x0, x1, o1: o1.v, f: await mp('failed') });
  // ---------- ค คำตอบของผู้คนในเกมมีเสียงอ่าน ----------
  const np = await A.ev(`(()=>{const n=S.chat[3].length;window.__CHATIN108('npc','[ผู้คน] ชาวบ้านทดสอบ: สวัสดี273');const a=window.__SR.RA.textContent;for(let i=0;i<130;i++)window.__CHATIN108('npc','แถว '+i,true);return {ra:a,in:S.chat[3].some(t=>/แถว 129/.test(t)),n,len:S.chat[3].length,l0:S.chat[0].length,ra2:window.__SR.RA.textContent}})()`);
  T('ค1 ผู้คนในเกมตอบแชท ตัวอ่านหน้าจอได้ยิน และช่องแชทไม่ยาวเกิน 100 แบบเงียบไม่อ่าน', /สวัสดี273/.test(np.ra) && np.in && np.len <= 100 && np.l0 <= 100 && !/แถว/.test(np.ra2), np);
  // ---------- ง ตัวตรวจ ----------
  const fx = await A.ev(`(()=>{const M=HOOK.vc().MP,o=[];M.fly=9;M.stepT=Date.now()-60000;const c=CHK.reduce((a,f)=>{try{return a.concat(f()||[])}catch(e){return a}},[]).filter(t=>/ก้าวเดิน/.test(String(t)));(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});return {c,fly:M.fly,ids:o.map(x=>x[0]).filter(x=>/273/.test(x))}})()`);
  T('ง1 ตัวส่งก้าวค้าง ตัวตรวจฟ้องและตัวซ่อมแก้', fx.c.length >= 1 && fx.fly === 0 && fx.ids.length >= 1, fx); await sleep(1500);
  const c1 = (await A.chk()).concat(await B.chk(), await A.dgh()).filter(t => /ออนไลน์|ก้าวเดิน|ตำแหน่ง/.test(String(t))), er = A.errs().concat(B.errs()).filter(e => !/net::ERR|WebSocket|internet/i.test(e));
  T('ง2 จบชุดแล้วตัวตรวจเบื้องหลังเงียบ ไม่มีข้อผิดพลาดในหน้าเกม', c1.length === 0 && er.length === 0, { c1, er });
  console.log('วัดได้', JSON.stringify([r0, r30, r100, rk]));
  const n = done('รอบ 273 ส่งทุกก้าวทันที'); process.exit(n ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(1) });
