// รอบ 281 เกมรีเซ็ตเองตอนมีอัปเดต ต้องไม่ทำให้ผู้เล่นที่กำลังรับทัณฑ์สายฟ้าเสียแต้ม (B281-06)
// ใช้: node --no-warnings tools/tests-r209/r281/t_reset281.js index.html   เปิดเกมจริง 1 เครื่องกับเซิร์ฟเวอร์ไทยตัวทดสอบ ใช้ตัวนับถอยหลังจริงของเกม เร่งนาฬิกา 60 วินาที แล้วให้เกมโหลดหน้าใหม่เองจริง
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const until = async (f, ms, gap) => { const t = Date.now(); while (Date.now() - t < ms) { try { const r = await f(); if (r) return r; } catch (e) { } await sleep(gap || 100); } return null; };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r281/t_reset281.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), A = wrap(await H.client('ผู้รับทัณฑ์สองแปดหนึ่ง', 'b281r@test.x', {})), HEAR = [];
  // หน้าใหม่ที่เกมโหลดเองมีเลข ?v= ใหม่ทุกครั้ง เทียบกับเลขตอนเริ่มข้อนั้น
  let v0 = ''; const vOf = () => (/[?&]v=(\d+)/.exec(A.page.url()) || [])[1] || '', navd = () => vOf() !== v0;
  // ตั้งขั้นพลังแล้วเซฟขึ้นเซิร์ฟเวอร์ก่อนเสมอ ขั้นในเกมกับบนเซิร์ฟเวอร์จึงตรงกัน แต่ละข้อใช้ขั้นสูงกว่าข้อก่อน เพราะเกมมีตัวคืนขั้นที่ลดลงเอง
  const setup = async (st, k) => { await A.play(); await A.ev(`(S.step=${st},S.exp=Math.round(R[${st}][3]*${k}),S.tribDay='',S.tribCd=0,S.tribPend=0,S.tribPrep=0,S.trb83='',S.med=false,S.hp=mhp(),S.qi=mqi(),save(),1)`); await A.ev("(window.__CLOUD_FLUSH&&window.__CLOUD_FLUSH(true),1)"); await sleep(1200); };
  // ที่โล่งนอกเขตปลอดภัย ไม่มีอสูรใกล้ ถามจากเกมจริง
  const open = async () => { const p = await A.ev(`(()=>{for(const z of Z){if(z.inn||z.safe||!z.r||(z.min||0)>S.step||/^(bd_|ps_|rj|mw|nl|sw|sr|mj)/.test(z.id))continue;for(let i=0;i<60;i++){const x=z.r[0]+20+Math.floor((z.r[2]-z.r[0]-40)*((i*37%60)/60)),y=z.r[1]+20+Math.floor((z.r[3]-z.r[1]-40)*((i*23%60)/60)),q=zoneAt(x,y);if(!q||q.id!==z.id||solidAt(x,y)||MS.some(m=>!m.dead&&Math.hypot(m.x-x,m.y-y)<=22))continue;tele(x,y,'ทดสอบ');mode='play';mn=null;if(!noFightAt()&&S.x===x&&S.y===y)return {z:z.id,x,y}}}return 0})()`); if (!p) throw new Error('หาที่โล่งไม่ได้'); return p; };
  // นาฬิกาของหน้าทดสอบเลื่อนได้ เลือดเต็มตลอด (ข้อนี้ไม่ได้ทดสอบว่าทนสายฟ้าไหวไหม)
  const clock = () => { v0 = vOf(); return A.ev(`(()=>{if(!window.__R281D0){window.__R281D0=Date.now.bind(Date);window.__R281OFF=0;Date.now=()=>window.__R281D0()+window.__R281OFF;setInterval(()=>{if(window.__R281HP)S.hp=mhp()},50)}window.__R281HP=1;if(!window.__R281CF&&window.__CLOUD_FLUSH){const f=window.__R281CF=window.__CLOUD_FLUSH;window.__CLOUD_FLUSH=async(...a)=>{const r=await f(...a);await new Promise(q=>setTimeout(q,1500));return r}}return 1})()`); }; /* ส่งเซฟจริงเสร็จแล้วค้างหน้าเดิมไว้อีก 1.5 วินาที ให้อ่านข้อความสุดท้ายทันก่อนหน้าใหม่มาแทน แม้เครื่องงานหนัก */
  const skip = s => A.ev(`(window.__R281OFF+=${s}*1000,1)`);
  // หน้าใหม่โหลดเอง = เกมรีเซ็ตแล้ว เข้าเกมใหม่แล้วฟังทุกข้อความช่วงแรก
  const back = async ms => { const t = Date.now(), ok = await until(async () => navd(), ms, 40), took = Date.now() - t; if (!ok) return { ok: 0, took }; await sleep(600); await A.reload(); await sleep(6500); const say = (await A.ev('window.__SAYS.map(x=>x[1])')).map(String); await A.play(); return { ok: 1, took, bad: say.filter(x => /ถือว่าล้มเหลว|ล้มเหลวต่อทัณฑ์|30 นาที|ออกจากเกมระหว่าง/.test(x)), st: await A.ev('({step:S.step,exp:S.exp,day:S.tribDay,today:dayKey(),cd:(+S.tribCd||0)-Date.now(),pend:S.tribPend,prep:S.tribPrep})') }; };
  const wait = async (re, t0, ms) => until(async () => (await A.says(t0)).map(String).find(x => re.test(x)), ms, 60);

  // ---------- ก ไม่มีอะไรค้าง: รีเซ็ตตรงเวลาเหมือนเดิม ----------
  await setup(19, 1.5); await clock(); await A.ev('(window.__UPD.go(0),1)'); await sleep(500); await skip(60); let r = await back(11000);
  T('ก1 ไม่มีทัณฑ์: ครบ 60 วินาทีแล้วรีเซ็ตทันทีเหมือนเดิม', r.ok === 1 && r.took < 9000 && r.bad.length === 0, r);
  // ---------- ข ทัณฑ์สายฟ้าของผู้เล่น ----------
  await setup(19, 1.5); await open(); await clock(); await A.ev('(window.__UPD.go(0),1)'); await sleep(300);
  await A.ev("(tribGo(TRIB[19],false,19),TB.tp=Date.now(),1)"); const cl = await until(() => A.ev("TB.on&&TB.ph!=='prep'"), 4000); let t0 = await A.mark(); await skip(60);
  const w1 = await wait(/^รอทัณฑ์สายฟ้าจบก่อน/, t0, 3000), n1 = navd(), s1 = await until(() => A.ev('S.step===20&&!TB.on'), 40000), n2 = navd(); r = await back(12000);
  T('ข1 ครบเวลาตอนสายฟ้ากำลังฟาด เกมบอกว่ารอทัณฑ์จบก่อน ยังไม่โหลดหน้าใหม่จนฟาดครบ', !!cl && !!w1 && !n1 && !!s1 && !n2, { cl, w1, n1, s1, n2 });
  T('ข2 ทัณฑ์จบแล้วเกมรีเซ็ตเอง กลับเข้ามาขั้นพลังเป็นของที่ผ่านทัณฑ์แล้ว ไม่ถูกนับว่าหนีทัณฑ์', r.ok === 1 && r.took >= 2500 && !!r.st && r.st.step === 20 && r.st.day !== r.st.today && r.bad.length === 0, r);
  await setup(29, 1.5); await open(); const x0 = await A.ev('S.exp'); await clock(); await A.ev('(window.__UPD.go(0),1)'); await sleep(300); await A.ev("(tribGo(TRIB[29],false,29),1)"); const p2 = await until(() => A.ev("TB.on&&TB.ph==='prep'"), 2000); t0 = await A.mark(); await skip(60);
  const w2 = await wait(/ยกเลิกทัณฑ์ให้แล้ว ไม่เสียอะไร .*กำลังบันทึกและรีเซ็ตเกม/, t0, 3000); r = await back(9000);
  T('ข3 ครบเวลาตอนยังเตรียมตัว 5 นาที เกมยกเลิกให้ บอกผู้เล่น กลับเข้ามาแต้มเท่าเดิม ท้าใหม่ได้ทันทีไม่ต้องรอ 30 นาที', !!p2 && !!w2 && r.ok === 1 && !!r.st && r.st.step === 29 && Math.abs(r.st.exp - x0) < x0 * .02 && r.st.cd <= 0 && !r.st.prep && !r.st.pend && r.bad.length === 0, { p2, w2, x0, r });
  // ---------- ค ทัณฑ์ของสัตว์อสูร และการฉีกมิติ ----------
  await setup(30, .1); await open(); await clock();
  await A.ev("(()=>{S.pets=[{v:2,id:'pt281',k:'wolf',n:'หมาป่าทดสอบ',rm:19,xp:Math.round(R[19][3]*30),st:20,hp:1e18,dt:0}];S.petOut='pt281';return 1})()"); const T8 = 'window.__NL77.tx84';
  const po = await until(() => A.ev(`(()=>{mode='play';mn=null;const p=S.pets.find(q=>q.id==='pt281'),o=window.__PET&&window.__PET.o;if(p)p.hp=1e18;return ${T8}.on?1:0})()`), 20000, 300);
  await A.ev(`(window.__UPD.go(0),1)`); await sleep(300); await A.ev(`(${T8}.t1=Date.now(),1)`); const c8 = await until(() => A.ev(`${T8}.on&&${T8}.ph!=='prep'`), 5000); t0 = await A.mark(); await skip(60);
  const w3 = await wait(/^รอทัณฑ์สายฟ้าจบก่อน/, t0, 3000), n3 = navd(), e8 = await until(() => A.ev(`!${T8}.on&&S.pets[0].rm`), 45000); r = await back(12000); const rm = await A.ev("(S.pets.find(q=>q.id==='pt281')||{}).rm");
  T('ค1 สัตว์อสูรกำลังรับทัณฑ์ เกมรอให้จบก่อน กลับเข้ามาไม่ถูกนับว่าล้มเหลวเพราะออกจากเกม', !!po && !!c8 && !!w3 && !n3 && e8 === 20 && r.ok === 1 && rm === 20 && r.bad.length === 0, { po, c8, w3, n3, e8, rm, r });
  await A.ev('(S.petOut=null,S.pets=[],save(),1)'); await setup(51, .5); await open(); await clock(); await A.ev('(window.__UPD.go(0),1)'); await sleep(300);
  await A.ev("(()=>{const V=window.__NL77.vt85,z=zoneAt(S.x,S.y);Object.assign(V,{on:1,t1:Date.now()+64000,d:{x:S.x+3,y:S.y,t:'ทดสอบ'},k:'near',x:S.x,y:S.y,z:z.id,nx:0,g:1});return 1})()"); t0 = await A.mark(); await skip(60);
  const w4 = await wait(/^รอฉีกมิติจบก่อน/, t0, 3000), n4 = navd(), v4 = await until(() => A.ev('!window.__NL77.vt85.on'), 12000); r = await back(12000);
  T('ค2 กำลังฉีกมิติที่จ่ายแต้มกับหินแล้ว เกมรอให้ถึงก่อนจึงรีเซ็ต', !!w4 && !n4 && !!v4 && r.ok === 1, { w4, n4, v4, r });
  // ---------- ง ตัวกันและตัวซ่อม ----------
  await A.play(); await clock(); await A.ev('(window.__UPD.go(0),1)'); await sleep(400); const c0 = (await A.chk()).filter(x => /รีเซ็ตอัตโนมัติ/.test(x)); await A.ev('(clearInterval(window.__UPD.iv),1)'); await skip(175); await sleep(300);
  const c1 = (await A.chk().catch(() => [])).filter(x => /ครบเวลาแล้วเกมยังไม่รีเซ็ต/.test(x)), dead = !navd(), f1 = await A.ev("(()=>{const o=[];(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});return o.filter(x=>x[0]==='uprst281').length})()").catch(() => 1); r = await back(9000); const c2 = (await A.chk()).filter(x => /รีเซ็ตอัตโนมัติ/.test(x));
  T('ง1 แกล้งทำให้ตัวนับถอยหลังตาย ตัวตรวจฟ้อง ตัวซ่อมปลุก เกมรีเซ็ตเองจริง แล้วตัวตรวจเงียบ', c0.length === 0 && c1.length === 1 && dead && f1 === 1 && r.ok === 1 && c2.length === 0, { c0, c1, dead, f1, r, c2 });
  const EF = /BG [^:]*: [^\n]*(หยุดทำงาน|รอพูดนานเกิน|ช้าเกิน)|BG [^\n]*(ไม่ได้ส่งขึ้นเซิร์ฟเวอร์ \d+ วินาที|เกิน \d+ (วินาที|นาที)|ไม่ได้ฟังตำแหน่งคนรอบตัว)/ /* ชุดนี้เลื่อนนาฬิกาทีละ 60 ถึง 175 วินาที ตัวตรวจที่จับเวลาจึงฟ้องได้ถ้าเดินมาเจอก่อนตัวส่งรอบถัดไป (B284-03) */, nBg = A.errs(EF).length; /* ข้อความในคอนโซลจนจบข้อ ง1 ซึ่งตั้งใจทำให้ตัวตรวจฟ้องหนึ่งเรื่อง (B281-09) */
  // รอเกิน 90 วินาที (ทัณฑ์ค้าง) ต้องไม่รอไปตลอด
  await setup(52, 1.5); await open(); await clock(); await A.ev('(window.__UPD.go(0),1)'); await sleep(300); await A.ev("(tribGo(TRIB[52],false,52),TB.tp=Date.now(),1)"); await until(() => A.ev("TB.on&&TB.ph!=='prep'"), 4000); await A.ev('(TB.tc=TB.t1=Date.now()+9e8,1)'); await skip(60); await sleep(700); const n5 = navd(), o5 = await A.ev('!!TB.on'); await skip(91); r = await back(9000);
  T('ง2 ทัณฑ์ค้างไม่จบ เกมรอไม่เกิน 90 วินาที แล้วยกเลิกให้โดยไม่ลงโทษ', !n5 && o5 === true && r.ok === 1 && !!r.st && r.st.step === 52 && r.st.day !== r.st.today && r.bad.length === 0, { n5, o5, r });
  await sleep(1500); const ck = (await A.chk()).filter(x => /ทัณฑ์|รีเซ็ต/.test(x)), er = A.errs(EF).filter((x, i) => i >= nBg || !/รีเซ็ตอัตโนมัติ: ครบเวลาแล้วเกมยังไม่รีเซ็ต/.test(x)); /* ข้อ ง1 แกล้งทำตัวนับตาย ตัวตรวจเบื้องหลังของเกมที่เดินทุก 4 วินาทีอาจมาเจอพอดี (เครื่องบนคลาวด์เจอ 24 ธ.ค. 2569 14:12) จึงไม่นับเรื่องนั้นเฉพาะช่วงก่อนจบข้อ ง1 หลังจากนั้นยังนับ */ /* เลื่อนนาฬิกาทีละ 60 ถึง 175 วินาที ตัวเฝ้าเวลาของเกมจึงฟ้องว่าหยุดทำงาน เป็นผลของการเลื่อน */ T('ง3 ตัวตรวจว่าง ไม่มีข้อผิดพลาดในคอนโซล', ck.length === 0 && er.length === 0, { ck, er: er.slice(0, 3) });
  await H.close(); process.exit(done('รอบ 281 เกมรีเซ็ตเองไม่ทำให้ทัณฑ์สายฟ้าเสีย') ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2); });
