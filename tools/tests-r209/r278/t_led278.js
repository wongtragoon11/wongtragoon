// รอบ 278 สมุดบัญชีเงินฝั่งเกมกับเซิร์ฟเวอร์ตัวจริง (กฎเหล็กข้อ 21 เรื่องเงิน และข้อ 27 ตัวกันตัวซ่อม ผู้บงการสั่ง 24 ธ.ค. 2569)
// ใช้: node --no-warnings tools/tests-r209/r278/t_led278.js index.html   เปิดเกมจริง คอมพิวเตอร์ 1 โทรศัพท์ 1 เซิร์ฟเวอร์คิดเงินคู่ไปทุกรายการ
// ก ใช้เงินจริงด้วยปุ่มจริง  ข แกล้งทำพังตัวกันฝั่งเกมทุกตัวจากทะเบียนจริง  ค ค่าเงินเสีย  ง โหลดหน้าใหม่ เน็ตหลุด เซฟเก่า  จ ไม่มีผลกับผู้เล่น
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib'), TM = require('../r267/thmode'), { cut } = require('../../../server/src/money.js');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await f(); if (v) return v } catch (e) { } await sleep(120) } return null };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r278/t_led278.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), M = H.th.money, A = wrap(await H.client('สมุดคอมสองเจ็ดแปด', 'l278a@test.x', {})), P = wrap(await H.client('สมุดมือถือสองเจ็ดแปด', 'l278p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })); await sleep(5000); await A.play(); await P.play(); await A.focus();
  const uid = C => C.page.evaluate(() => window.__FFB_AUTH.currentUser.uid), uA = await uid(A), uP = await uid(P), W7 = "[S.coin,S.gold,S.sm,S.sh,S.sx,S.rj200?S.rj200.cash:0,S.mw?S.mw.cash:0].map(v=>v==null?0:v)", bal = C => C.ev(W7), eq = (a, b) => a.length === 7 && a.every((v, i) => Math.abs(v - b[i]) < 1e-3);
  const rows = u => M.db.prepare('SELECT w,d,c,r FROM led WHERE uid=? ORDER BY id').all(u), agg = u => { const g = M.get(u); return g ? Object.keys(g.agg) : [] }, code = u => rows(u).map(r => r.w.split(',')[0]).concat(agg(u).map(k => k.split(',')[0]));
  const saved = async (C, u) => { await C.ev('(save(),1)'); const ok = await until(async () => { M.tick(); const g = M.get(u); return g && !M.Q.some(q => q[0] === u) && eq(g.b, await bal(C)) }, 15000); return !!ok };
  // ---------- ก ----------
  T('ก1 เข้าเกมแล้วสมุดบัญชีเปิดเอง เซิร์ฟเวอร์มียอดตรงกับในเกมทั้งสองเครื่อง', (await A.ev('window.__ML278.on')) === 1 && await saved(A, uA) && await saved(P, uP), { a: await bal(A), m: M.get(uA) && M.get(uA).b });
  const shop = await A.ev("(()=>{const n=W.find(q=>q&&q.npc==='herb'&&q.z==='v');if(!n)return null;tele(n.x,n.y+1,'ทดสอบ');mode='play';mn=null;walk=false;goal=null;return [n.n,I.pill_hp.p,SHOP[n.npc].indexOf('pill_hp')]})()"); await sleep(900); const g0 = await bal(A);
  let y = [], bought = false; if (shop) { const t0 = await A.mark(); await A.ev('(A.talk(),1)'); await sleep(400); const m = await A.st(), k = (m.items || []).findIndex(t => /^โอสถสมานแผล ราคา/.test(t)); for (let i = 0; i < k; i++) await A.press('ArrowDown', 60); await A.press('Enter', 400); if (await until(() => A.page.isVisible('#in'), 3000)) { await A.type('3'); await sleep(300); await A.press('Enter', 500) } y = await A.says(t0); bought = y.some(t => /ซื้อแล้ว 3 ชิ้น/.test(t)) } const g1 = await bal(A); await A.play();
  T('ก2 ซื้อโอสถ 3 เม็ดจากร้านด้วยปุ่มจริง เงินลดตามราคา เซิร์ฟเวอร์ได้รายการ shop และคิดยอดตรง', bought && g0[1] - g1[1] === 3 * shop[1] * 100 && await saved(A, uA) && rows(uA).some(r => r.w === 'shop,pill_hp,3' && r.r === ''), { shop, y: y.slice(-4), g0, g1, r: rows(uA).slice(-3) });
  await A.ev("(()=>{const n=W.find(q=>q&&/เฉียน/.test(q.n)&&q.z==='v');tele(n.x,n.y+1,'ทดสอบ');mode='play';mn=null;walk=false;goal=null;S.coin=5000;return 1})()"); await sleep(900); const c0 = await bal(A), t3 = await A.mark(); await A.ev('(A.talk(),1)'); await sleep(400); let m3 = await A.st(); const k3 = (m3.items || []).findIndex(t => /เหรียญทอง.*(เป็น|แลก).*ต่ำ|100 เหรียญ/.test(t)); for (let i = 0; i < k3; i++) await A.press('ArrowDown', 60); await A.press('Enter', 400); if (await until(() => A.page.isVisible('#in'), 3000)) { await A.type('3'); await sleep(500) } const y3 = await A.says(t3), c1 = await bal(A); await A.play();
  T('ก3 แลกเหรียญทองเป็นหินวิญญาณที่เศรษฐีเฉียน 3 ครั้งด้วยปุ่มจริง เซิร์ฟเวอร์คิดตรง และเงินที่ชุดทดสอบตั้งเองจดเป็น gm แยกจากของเกม', c0[0] - c1[0] === 300 && c1[1] - c0[1] === 300 && await saved(A, uA) && rows(uA).some(r => r.w === 'ex,0,3' && r.r === '') && rows(uA).some(r => r.w === 'gm'), { y3, k3, it: m3.items, c0, c1, r: rows(uA).slice(-4) });
  const kill = await A.ev("(()=>{const m=MS.find(q=>q&&!q.dead&&COIN[q.k]&&COIN[q.k][0]>0);tele(m.x,m.y+1,'ทดสอบ');mode='play';mn=null;S.hp=mhp();S.qi=mqi();return m.k})()"), KC = () => A.ev("window.__ML278.q.some(e=>/^pkc,/.test(e.w))"); let kc = false;
  for (let i = 0; i < 40 && !kc; i++) { await A.ev("(()=>{MS.forEach(m=>{if(m&&!m.dead&&Math.abs(m.x-S.x)<7&&Math.abs(m.y-S.y)<7)m.hp=1});S.hp=mhp();S.qi=mqi();return 1})()"); await A.press('Space', 350); if (i % 8 === 7) await A.ev("(()=>{const m=MS.find(q=>q&&!q.dead&&COIN[q.k]);tele(m.x,m.y+1,'ทดสอบ');mode='play';mn=null;return 1})()"); kc = await KC() }
  T('ก4 ฆ่าอสูรแล้วเก็บเหรียญ จดเป็นรายการของอสูรชนิดนั้น เซิร์ฟเวอร์คิดว่ายอดอยู่ในช่วงที่ตกได้จริง', !!kill && kc && await saved(A, uA) && !rows(uA).some(r => /^(pk|ach)/.test(r.w) && r.r), { kill, kc, q: await A.ev("window.__ML278.q.slice(-4).map(e=>e.w)") }); await A.play();
  T('ก5 ทุกรายการที่เกมเปลี่ยนเงินเอง ไม่มีรายการที่ไม่บอกที่มา และไม่มีรายการที่ผิดกติกา', !code(uA).some(c => /^z/.test(c)) && !rows(uA).some(r => r.r && r.r !== 'gm') && (await A.ev('window.__ML278.unk')) === 0, rows(uA).filter(r => r.r && r.r !== 'gm'));
  // ราชันโลกใบเล็กทุกตัวที่เกมสร้างได้ (ทุกขั้นพลัง) ของตกที่เป็นเงินต้องตรงกับที่กติกาคิดจากบอสต้นแบบ (B278-11)
  { const RL = require('../../../server/rules/money-rules.js')(require('../../../server/rules/money-tables.json')), kg = await A.ev("(()=>{const P=window.__PW134.boss,o=[],g=q=>Array.isArray(q)?q:[q||1,q||1];for(let s=0;s<60;s++){const k=P.kind(s);if(k&&!o.some(x=>x[0]===k))o.push([k,COIN[k]||null,MD[k].lo===undefined?null:[].concat(MD[k].lo),(BOSS_DROP[k]||[]).filter(r=>r&&r.cur).map(r=>[r.cur].concat(g(r.q)))])}return o})()"), J = JSON.stringify, W = { sm: 'M', sh: 'H', sx: 'X' };
    const wr = kg.filter(([k, c, lo, bd]) => J((RL.pkc[1]([k], 1) || {}).C || null) !== J(c) || J((RL.pkg[1]([k], 1) || {}).G || null) !== J(lo && [lo[0] * 100, lo[lo.length - 1] * 100]) || ['sm', 'sh', 'sx'].some(q => { const L = bd.filter(r => r[0] === q); return J((RL.bd[1]([k, q]) || {})[W[q]] || null) !== J(L.length ? [Math.min(...L.map(r => r[1])), Math.max(...L.map(r => r[2]))] : null) }));
    T('ก6 ราชันโลกใบเล็กทุกตัวที่เกมสร้างได้ เงินที่ทำตกตรงกับกติกาของเซิร์ฟเวอร์ (B278-11)', kg.length >= 5 && kg.some(x => x[1]) && wr.length === 0, { n: kg.length, wr: wr.slice(0, 3) }) }
  // ---------- ข แกล้งทำพังตัวกันฝั่งเกมทุกตัว ----------
  const B = {
    led_on: "clearInterval(ML.iv);ML.tick=Date.now()-60000",
    led_form: "ML.q.push({n:'x',w:5})",
    led_sum: "ML.s[0]+=777",
    led_save: "S.led278='เสีย'",
    led_wal: "S.gold=NaN",
  };
  const ids = await A.ev('window.__GDL278.map(g=>g.id)'); for (const id of ids) {
    if (!B[id]) { T('ข ' + id + ' ยังไม่มีข้อที่แกล้งทำพัง', false); continue } await saved(A, uA); const b0 = await bal(A);
    const r = await A.ev(`(()=>{const ML=window.__ML278,g=window.__GDL278.find(q=>q.id==='${id}'),L=()=>{try{return String(g.chk()||'')}catch(e){return 'พัง '+e.message}};g.hit=g.ok=g.bad=0;L();${B[id]};const say=L(),fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});return {say,quiet:L(),ok:g.ok,off:g.offT,on:ML.on,fx:fx.filter(x=>x[0]==='gd_${id}').length}})()`);
    const b1 = await bal(A), t1 = await A.ev('window.__ML278.tick'); await sleep(1500); const t2 = await A.ev('window.__ML278.tick'); await A.ev("(mny('cuse',()=>{S.coin-=200;S.gold+=100}),1)"); const back = await saved(A, uA);
    T('ข ' + id + ' แกล้งทำพังแล้ว ฟ้อง ซ่อม เงียบ เงินไม่เปลี่ยนแม้บาทเดียว ตัวนับยังเดิน และรายการถัดไปถึงเซิร์ฟเวอร์', !!r.say && !r.quiet && r.ok === 1 && r.fx === 1 && !r.off && r.on === 1 && eq(b0, b1) && t2 > t1 && back, { r, b0, b1, t1, t2, back });
  }
  T('ข จบ ทะเบียนตัวกันฝั่งเกมครบทุกตัวที่ชุดนี้รู้จัก', Object.keys(B).every(k => ids.includes(k)), ids);
  // ---------- ค ค่าเงินเสียทุกแบบ ----------
  await A.ev("(S.coin=4321,S.sm=77,S.sh=8,S.sx=3,1)"); await saved(A, uA); const v0 = await bal(A), D = ['S.gold=NaN', 'S.coin=undefined', 'delete S.sm', "S.sh='x'", 'S.sx=Infinity', 'S.gold=null'], out = [];
  for (const d of D) { await A.ev(`(${d.startsWith('delete') ? '(()=>{' + d + ';return 1})()' : d},1)`); const ok = await until(async () => eq(await bal(A), v0), 9000); out.push([d, !!ok]) }
  T('ค1 เงินทุกกระเป๋าที่กลายเป็นค่าเสียหรือช่องหาย กลับเป็นยอดเดิมเองภายใน 9 วินาที ไม่กลายเป็น 0', out.every(x => x[1]), { out, v0, v1: await bal(A) });
  await A.ev("(()=>{const MW=window.__MW;if(MW&&MW.ST&&!S.mw)MW.ST.ensure();return 1})()"); const mw = await A.ev("S.mw?S.mw.cash:null"); let mwOk = mw === null; if (mw !== null) { await A.ev('(S.mw.cash=23456,1)'); await saved(A, uA); await A.ev('(S.mw.cash=NaN,1)'); mwOk = !!(await until(async () => (await A.ev('S.mw.cash')) === 23456, 9000)) }
  T('ค2 เงินบาทของโลกปัจจุบันที่เสีย กลับเป็นยอดเดิม ไม่ใช่เงินตั้งต้น 15,000', mwOk, { mw, now: await A.ev("S.mw?S.mw.cash:null") });
  T('ค3 หลังซ่อมทุกแบบ ยอดในเซิร์ฟเวอร์ยังตรงกับในเกม และสมุดไล่ได้ทั้งเล่ม', await saved(A, uA) && M.audit(uA) === '', { a: await bal(A), m: M.get(uA).b, au: M.audit(uA) });
  // ---------- ง โหลดใหม่ เน็ตหลุด เซฟเก่า ----------
  const bA = await bal(A), op0 = M.by.get('open') || 0; await A.reload(); wrap(A); await sleep(4500); await A.play(); T('ง1 โหลดหน้าเกมใหม่ เปิดสมุดรอบใหม่ ยอดตั้งต้นต่อจากรอบก่อนพอดี ไม่ถูกจับว่าเงินเพิ่มเอง', eq(await bal(A), bA) && await saved(A, uA) && (M.by.get('open') || 0) === op0, { a: await bal(A), bA, open: M.by.get('open') });
  const n0 = rows(uA).length, cA = A.page.context(); TM.cut(H, cA, true); await A.ev("((()=>{for(let i=0;i<12;i++)mny('cuse',()=>{S.coin-=200;S.gold+=100})})(),1)"); await sleep(1500); TM.cut(H, cA, false); const okc = await until(async () => saved(A, uA), 40000); T('ง2 เน็ตหลุดระหว่างใช้เงิน 12 ครั้ง ต่อกลับแล้วเซิร์ฟเวอร์ได้ครบทุกรายการ ไม่ขาด ไม่ซ้ำ', !!okc && rows(uA).slice(n0).filter(r => r.w === 'cuse').reduce((a, r) => a + r.c, 0) === 12 && !(M.by.get('gap')), { n: rows(uA).slice(n0).map(r => [r.w, r.c, r.r]), gap: M.by.get('gap') });
  const old = await P.ev("(()=>{save();const o=JSON.parse(JSON.stringify(S));delete o.led278;o.sv=(+o.sv||0)+50;return JSON.stringify(o)})()"), bP = await bal(P); await P.ev("(()=>{try{Object.keys(localStorage).filter(k=>/^ipo/.test(k)&&/save|sv|_s|ug75|ipo_p/i.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}return 1})()");
  const sv = H.th.store.get(['saves', uP]); H.th.engine.write(null, [{ p: 'saves/' + uP, v: Object.assign({}, sv, { js: old, sv: JSON.parse(old).sv }) }], { admin: true }); await P.reload(); wrap(P); await sleep(4500); await P.play();
  T('ง3 เซฟเก่าที่ยังไม่มีสมุดบัญชี เข้าเกมได้ เงินเท่าเดิม และสมุดเริ่มเดินเอง', eq(await bal(P), bP) && (await P.ev('window.__ML278.on')) === 1 && await saved(P, uP) && cut(H.th.store.leaf(['saves', uP, 'js'])) !== '', { a: await bal(P), bP });
  // ---------- จ ไม่มีผลกับผู้เล่น ----------
  const t0 = await A.mark(); await A.ev("(mny('cuse',()=>{S.coin-=200;S.gold+=100}),1)"); await sleep(6500); const say = (await A.says(t0)).filter(t => /สมุดบัญชี|เซิร์ฟเวอร์คิด|ตัวซ่อม/.test(t)), len = await A.ev("String(S.led278||'').length"); await sleep(1000);
  T('จ1 ทำงานเงียบ ไม่มีข้อความถึงผู้เล่น และก้อนในเซฟเล็กกว่า 6 กิโลไบต์', say.length === 0 && len > 60 && len < 6144, { say, len });
  const ca = (await A.chk()).filter(t => !/เงินเปลี่ยนโดยไม่บอกที่มา/.test(t) || !/gm/.test(t)), cp = await P.chk(), da = await A.dgh(), ea = A.errs(), ep = P.errs(); T('จ2 CHK ว่าง ตัวตรวจตอนเริ่มว่าง คอนโซลไม่มีข้อผิดพลาด ทั้งคอมพิวเตอร์และโทรศัพท์', !ca.length && !cp.length && !da.length && !ea.length && !ep.length, { ca, cp, da, ea: ea.slice(0, 3), ep: ep.slice(0, 3) });
  const n = done('รอบ 278 สมุดบัญชีเงินฝั่งเกม'); process.exit(n ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2) });
