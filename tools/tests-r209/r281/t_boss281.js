// รอบ 281 ราชันอสูรและอสูรร่วมในโลกใบเล็ก แบบผู้เล่นจริง (B281-01 ถึง B281-05)
// ใช้: node --no-warnings tools/tests-r209/r281/t_boss281.js index.html   เปิดเกมจริง 2 เครื่องกับเซิร์ฟเวอร์ไทยตัวทดสอบและกฎฐานข้อมูลจริง เจ้าของโลก 1 คน แขกถือป้ายผ่าน 1 คน
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { const r = await f(); if (r) return r; } catch (e) { } await sleep(150); } return null; };
const BM = 'MS.find(m=>m&&m.pwb)', PB = 'window.__PW134.boss';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r281/t_boss281.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), A = wrap(await H.client('เจ้าของสองแปดหนึ่ง', 'b281a@test.x', {})), B = wrap(await H.client('แขกสองแปดหนึ่ง', 'b281b@test.x', {}));
  const uA = H.hub.users['b281a@test.x'].uid, uB = H.hub.users['b281b@test.x'].uid, G = p => H.th.store.get(p.split('/')), W = (p, v) => H.th.engine.write(null, [{ p, v }], { admin: true });
  const DN = []; { const od = H.th.engine.onDeny; H.th.engine.onDeny = (au, k, pa, why) => { try { od && od(au, k, pa, why); } catch (e) { } if (/premboss|bossdmg/.test(String(pa))) DN.push(String(pa).replace(/\/[A-Za-z0-9]{8,}/g, '/x').slice(0, 90)); }; }
  const jade = u => { const w = G('premwal/' + u); return w ? +w.b : 0; };
  // เจ้าของมีโลกใบเล็กที่ซื้อจริง (บันทึกการซื้อบนเซิร์ฟเวอร์แบบเดียวกับร้านหยก) เกมเขียนป้ายโลกของตัวเองขึ้นเซิร์ฟเวอร์เอง
  W('premlog/' + uA + '/s0testpworld1', { d: -12000, t: Date.now() - 60000, b: 0, i: 'pworld' }); W('premwal/' + uA, { b: 0, q: 1, k: 's0testpworld1' }); W('premwal/' + uB, { b: 0, q: 0, k: 's0' }); W('premown/' + uA + '/pw', 1);
  await A.play(); await B.play(); const sh = await until(() => A.ev('window.__PWLV()&&window.__PW134.shared()'), 60000); if (!sh) throw new Error('โลกใบเล็กของเจ้าของไม่พร้อมใน 60 วินาที');
  await A.play(); await A.ev('(window.__PW134.go(),1)');
  const up = C => until(() => C.ev(`(()=>{const m=${BM};return m&&!m.pwoff&&m.hp>0&&!m.dead?{k:m.k,bid:m.bid,x:m.x,y:m.y,home:m.home.slice(),L:window.__PW134.PBOSS.slice(),v:window.__MAI.MSPD[m.k],v0:window.__MAI.MSPD[m.k.replace('pwboss_','')]}:0})()`), 40000);
  // ยืนห่างถ้ำ 55 ก้าวทางเหนือ: อยู่ในระยะซิงก์ 90 ก้าว ราชันมองไม่เห็นเรา
  const stand = C => C.ev(`(()=>{const p=window.__PW134.PBOSS;tele(p[0],p[1]-55);mode='play';mn=null;return (zoneAt(S.x,S.y)||{}).id})()`), bossCHK = async C => (await C.chk()).filter(x => /pwboss|ราชัน/.test(String(x)));
  // ---------- ก เจ้าของอยู่คนเดียว ----------
  let b = await up(A); if (!b) throw new Error('ราชันไม่ออกมา'); await stand(A); const bid = b.bid;
  T('ก1 ราชันออกมาที่ถ้ำ และเดินเร็วเท่าบอสต้นแบบ', Math.hypot(b.x - b.L[0], b.y - b.L[1]) <= 8 && Number.isFinite(b.v) && b.v === b.v0, b);
  const roam = await A.ev(`(()=>{const F=window.__MAI.farSim,P=window.__PW134.PBOSS,L=[${BM}].concat(MS.filter(m=>m.pws&&!m.pwb&&!m.pwoff&&!m.dead&&m.ai).slice(0,12)),h0=L.map(m=>m.home.slice());let far=0,mv=0;for(let i=1;i<=400;i++)L.forEach((m,j)=>{const x=m.x,y=m.y;F(m,Date.now()+i*8000);if(m.x!==x||m.y!==y)mv++;far=Math.max(far,Math.abs(m.x-h0[j][0]),Math.abs(m.y-h0[j][1]))});const same=L.every((m,j)=>m.home[0]===h0[j][0]&&m.home[1]===h0[j][1]);L.forEach(m=>{const n=Date.now();m.ai.st='idle';m.ai.wp=null;m.ai.tgt=null;m.ai.t=n+500;m.ai.ft=n+3000;m.ai.fl=n;m.ai.since=n;m.ai.moved=n});return {n:L.length,mv,far,same,lair:[L[0].home[0]-P[0],L[0].home[1]-P[1]]}})()`);
  T('ก2 อสูรร่วม 13 ตัวเดินเตร่ 400 รอบ ถิ่นไม่เลื่อน ไม่มีตัวไหนห่างถิ่นเกิน 20 ช่อง', roam.n >= 10 && roam.mv > 500 && roam.same && roam.far <= 20, roam);
  await sleep(1500); let c = await bossCHK(A); T('ก3 ตัวตรวจในเกมไม่ฟ้องเรื่องราชัน (ความเร็ว ระยะโจมตี ถิ่น)', c.length === 0, c);
  const hit = C => C.ev(`(()=>{const m=${BM};if(!m||m.dead)return 0;const d=hitMon(m,{m:1},1);return {d,myd:m.myd||0,hp:m.hp}})()`); await stand(A); const h1 = await hit(A), r1 = await until(() => { const v = G('bossdmg/' + bid + '/' + uA); return v && v.d < 8e8 ? v : 0; }, 4000);
  T('ก4 ตีราชันหนึ่งครั้ง นับเป็นความเสียหายของเรา และเซิร์ฟเวอร์ได้บันทึก', h1.d > 0 && h1.myd === h1.d && !!r1, { h1, r1 });
  const rs = await A.ev(`(()=>{const m=${BM},mx=MD[m.k].hp;m.hp=Math.round(mx/2);m.x=5;m.y=5;window.__MAI.farSim(m,Date.now());return {hp:m.hp/mx,d:Math.hypot(m.x-m.home[0],m.y-m.home[1])}})()`);
  T('ก5 ตัวกันอสูรค้างพาราชันกลับถ้ำ เลือดที่ตีไปแล้วไม่เด้งกลับเต็ม', Math.abs(rs.hp - .5) < .01 && rs.d <= 10, rs);
  // ---------- ข บันทึกการล้มและหยก ----------
  const fresh = async L => { W('bossdmg/' + bid, null); W('premboss/' + uA, null); W('premboss/' + uB, null); for (const C of L) await C.ev(`(()=>{const P=${PB},m=${BM};P.done='';P.doneBid='';P.chk=1;P.seen=0;P.ckT=Date.now();m.pwoff=0;m.dead=0;m.kb=0;m._dd=0;m.sdie=0;m.myd=0;m.wd=0;m.shr=0;m.bsv={};m.hp=MD[m.k].hp;return 1})()`); for (const C of L) await stand(C); await sleep(2300); };
  // จังหวะที่แย่ที่สุด: ตัวจัดราชันทำงานทันทีหลังล้ม ก่อนตัวซิงก์บอส
  const killNow = C => C.ev(`(()=>{const m=${BM};if(!m||m.dead)return 'ราชันไม่อยู่';m.hp=1;hitMon(m,{m:1},1);if(m.hp<=0)kill(m);${PB}.tick();return m.pwoff})()`), recK = u => { const v = G('bossdmg/' + bid + '/' + u); return !!v && v.d === 9e8 && v.v === 2; };
  const L3 = []; for (let i = 0; i < 3; i++) { await fresh([A]); const j0 = jade(uA), t0 = Date.now(), k = await killNow(A), r = await until(() => recK(uA), 3000), ms = Date.now() - t0, j = await until(() => jade(uA) === j0 + 50, 9000); L3.push({ k, rec: !!r, ms, j: !!j }); }
  T('ข1 ล้มราชัน 3 ครั้งในจังหวะที่แย่ที่สุด บันทึกถึงเซิร์ฟเวอร์ภายใน 1.5 วินาทีทุกครั้ง', L3.every(x => x.k === 1 && x.rec && x.ms <= 1500), L3);
  T('ข2 ได้หยก 50 ทุกครั้งที่ควรได้ ไม่มีคำขอถูกปฏิเสธ', L3.every(x => x.j) && DN.length === 0, { L3, DN: DN.slice(0, 3) });
  { const j0 = jade(uA), t0 = await A.mark(); await A.ev(`(window.__PRMBOSSJ('${bid}'),1)`); await sleep(2500); T('ข3 ขอหยกซ้ำในวันเดียวกัน ไม่ได้เพิ่ม และบอกเหตุผล', jade(uA) === j0 && (await A.says(t0)).some(x => /รับไปแล้ว/.test(x)), { j0, j: jade(uA) }); }
  await sleep(2500); await A.reload(); const off = recK(uA); await A.play(); await until(() => A.ev('window.__PWLV()&&window.__PW134.shared()'), 60000); await A.play(); if (!/^bd_hmwf$/.test(String((await A.st()).z))) await A.ev('(window.__PW134.go(),1)'); const dn = await until(() => A.ev(`${PB}.done&&${PB}.done===${PB}.bid`), 30000), lair = await A.ev(`${PB}.lairTxt()`), alive = await A.ev(`(()=>{const m=${BM};return !!m&&!m.pwoff&&m.hp>0})()`);
  T('ข4 ปิดหน้าเกมแล้วเข้าใหม่ บันทึกยังอยู่ ราชันวันนี้ไม่กลับมา ป้ายถ้ำบอกว่าเจ้าปราบแล้ว', off && !!dn && !alive && /ถูกปราบแล้ว/.test(lair) && /โดยเจ้า/.test(lair), { off, dn, alive, lair });
  // ---------- ค สองคนในโลกเดียวกัน แขกใช้ป้ายผ่านจริง ----------
  W('bossdmg/' + bid, null); /* ล้างก่อนแขกเข้า ไม่อย่างนั้นเครื่องแขกจำว่าราชันวันนี้ถูกปราบแล้ว */ const h = await A.ev("window.__PW134.pass.h"); await until(() => B.ev(`!!(window.__PW134.pass.rec['${h}'])`), 20000); await B.play(); await B.ev(`(add('pwp_${h}_0',1),useItem('pwp_${h}_0'),1)`);
  const inB = await until(async () => /^bd_hmwf$/.test(String((await B.st()).z)), 15000); const bA = await (async () => { await A.ev(`(${PB}.done='',${PB}.doneBid='',${PB}.ckT=0,${PB}.chk=0,1)`); return up(A); })(), bB = await up(B);
  T('ค1 แขกเข้าโลกด้วยป้ายผ่าน เห็นราชันตัวเดียวกันที่ถ้ำเดียวกัน', !!inB && !!bA && !!bB && bA.bid === bB.bid && bA.home.join() === bB.home.join(), { bA, bB });
  await fresh([A, B]); const a0 = await A.ev(`${BM}.hp`), hb = await B.ev(`(()=>{const m=${BM};let d=0;for(let i=0;i<5;i++)d+=hitMon(m,{m:40},1);return {d,hp:m.hp,mx:MD[m.k].hp}})()`), a1 = await until(async () => { const v = await A.ev(`${BM}.hp`); return v < a0 ? v : 0; }, 6000);
  T('ค2 แขกตีราชัน เลือดราชันในเครื่องเจ้าของลดตามภายใน 6 วินาที', hb.d > 0 && !!a1 && Math.abs((a0 - a1) - hb.d) <= Math.max(3, hb.d * .02), { a0, a1, hb });
  const gB = await B.ev('+S.gold||0'), tB = await B.mark(), jB = jade(uB), jA = jade(uA); await killNow(A); const wB = await until(async () => (await B.says(tB)).find(x => /ปราบราชันอสูรแห่งโลกใบเล็กสำเร็จ/.test(x)), 8000), jj = await until(() => jade(uB) === jB + 50 && jade(uA) === jA + 50, 14000), gB2 = await B.ev('+S.gold||0');
  T('ค3 เจ้าของตีปิด แขกที่ช่วยตีได้รางวัลเต็มด้วย ทั้งหินวิญญาณและหยก 50', !!wB && gB2 > gB && !!jj && recK(uB) && recK(uA), { wB, gold: gB2 - gB, jB: jade(uB) - jB, jA: jade(uA) - jA, DN: DN.slice(0, 3) });
  // อสูรร่วมธรรมดา: แขกตีไม่ตาย เจ้าของตีปิด แขกต้องได้แต้ม
  const sl = await A.ev(`(()=>{const m=MS.find(m=>m.pws&&!m.pwb&&!m.pwoff&&!m.dead&&m.hp>0&&MD[m.k].hp>20&&zIn(Z.find(z=>z.id===m.z),m.home[0],m.home[1]-30));return m?{bid:m.bid,x:m.home[0],y:m.home[1]}:0})()`);
  for (const C of [A, B]) await C.ev(`(tele(${sl.x},${sl.y}-30),mode='play',mn=null,1)`); await sleep(2500);
  const xB = await B.ev('+S.exp||0'), t5 = await B.mark(), one = await B.ev(`(()=>{const m=MS.find(m=>m.bid==='${sl.bid}');if(!m||m.dead)return 0;m.hp=MD[m.k].hp;hitMon(m,{m:.001},1);return {hp:m.hp,myd:m.myd||0}})()`); await sleep(2200);
  await A.ev(`(()=>{const m=MS.find(m=>m.bid==='${sl.bid}');m.hp=1;hitMon(m,{m:1},1);if(m.hp<=0)kill(m);return 1})()`); const s5 = await until(async () => (await B.says(t5)).find(x => /^สังหาร /.test(x)), 6000), xB2 = await B.ev('+S.exp||0');
  T('ค4 อสูรธรรมดาในโลกใบเล็ก แขกช่วยตี เจ้าของตีปิด แขกได้แต้มด้วย', !!one && one.myd > 0 && !!s5 && xB2 > xB, { one, s5, exp: xB2 - xB });
  // ---------- ง ----------
  await A.ev(`(()=>{const m=${BM};m.home=[m.home[0]+9,m.home[1]+9];return 1})()`); const bad = await bossCHK(A), fx = await A.ev("(()=>{const o=[];(window.__R5FXH||[]).forEach(f=>{try{f(o)}catch(e){}});return o.filter(x=>x[0]==='pwhome281').length})()"), aft = await bossCHK(A);
  T('ง1 แกล้งทำให้ราชันจำถิ่นผิด ตัวตรวจฟ้อง ตัวซ่อมคืนถิ่น ตัวตรวจเงียบ', bad.some(x => /จำถิ่นผิดที่/.test(x)) && fx === 1 && !aft.some(x => /จำถิ่นผิดที่/.test(x)), { bad, fx, aft });
  await sleep(1500); const ca = await bossCHK(A), cb = await bossCHK(B), NS = /เสียงประจำ: ไอเทมไม่มีเสียงของตัวเอง/, ea = A.errs(NS), eb = B.errs(NS); /* ป้ายผ่านที่เกมสร้างระหว่างเล่นไม่มีเสียงประจำ เป็นเรื่องเดิมก่อนรอบนี้ */ T('ง2 ตัวตรวจไม่ฟ้องเรื่องราชันทั้งสองเครื่อง คอนโซลไม่มีข้อผิดพลาด', !ca.length && !cb.length && !ea.length && !eb.length, { ca, cb, ea: ea.slice(0, 3), eb: eb.slice(0, 3) });
  // รอบ 284 (B284-09): อสูรที่ไล่ออกมาแล้วผู้เล่นย้ายไปไกล ยืนพักเลยเขต 1 ถึง 2 ช่องได้จนเดินกลับ ตัวตรวจต้องไม่ฟ้อง แต่ถ้าอยู่ไกลเขตจริงต้องฟ้อง และตัวรีเซ็ตพากลับ
  const te = await A.ev("(()=>{const M9=window.__MAI,CK=()=>CHK.flatMap(f=>{try{return f()}catch(e){return []}}).filter(t=>/นอกอาณาเขต/.test(String(t))).length,m=MS.find(q=>q&&!q.dead&&q.ai&&!q.tmp&&!q.pw&&!BOSSES.includes(q.k)&&Math.hypot(q.x-S.x,q.y-S.y)>200&&HOOK.aiTerr(q).length===1&&M9.inTerr(q,q.x,q.y));if(!m)return null;const R=HOOK.aiTerr(m)[0],x0=m.x,y0=m.y,s0=m.ai.st,at=x=>{m.x=x;return CK()};m.ai.st='idle';const n0=CK(),near=at(R[0]-1),two=at(R[2]+2),far=at(R[2]+3),n1=MAI9();function MAI9(){const c=M9.resets;m.ai.ft=0;m.ai.t=0;M9.farSim(m,Date.now());return M9.resets-c}const back=M9.inTerr(m,m.x,m.y);if(!n1){m.x=x0;m.y=y0;m.ai.st=s0}return {n0,near,two,far,n1,back,end:CK()}})()");
  // ผู้เล่นหนีไปไกลเกิน 1.5 วินาทีแล้วกลับมา ตัวที่ไล่ค้างอยู่ไกลเขตต้องกลับเขตในรอบคิดเดียวกัน ไม่ยืนพักอยู่นอกเขต
  const wk = await A.ev("(()=>{const M9=window.__MAI,z=zoneAt(S.x,S.y),m=MS.find(q=>q&&!q.dead&&q.ai&&!q.pwb&&!q.pwoff&&!BOSSES.includes(q.k)&&q.z===z.id&&Math.abs(q.x-S.x)<=45&&Math.abs(q.y-S.y)<=45&&M9.inTerr(q,q.x,q.y));if(!m)return null;let x=0;for(let d=6;d<=60&&!x;d++)for(const s of [1,-1]){const nx=m.x+d*s;if(!HOOK.aiTerr(m).some(r=>nx>=r[0]-5&&nx<=r[2]+5&&m.y>=r[1]-5&&m.y<=r[3]+5)&&(zoneAt(nx,m.y)||{}).id===m.z&&Math.abs(nx-S.x)<=69){x=nx;break}}if(!x)return {k:m.k,no:1};m.x=x;m.ai.st='chase';m.ai.chaseT=Date.now()-3000;m.ai.seen=Date.now()-5000;M9.aiTick();return {k:m.k,x,in:M9.inTerr(m,m.x,m.y),st:m.ai.st,chk:CHK.flatMap(f=>{try{return f()}catch(e){return []}}).filter(t=>/นอกอาณาเขต/.test(String(t))).length}})()");
  T('ง4 อสูรที่ไล่ค้างอยู่ไกลเขต พอผู้เล่นกลับมาใกล้ กลับเข้าเขตในรอบคิดเดียวกัน', !!wk && wk.in === true && wk.chk === 0, wk);
  T('ง3 อสูรยืนพักเลยเขตไม่เกิน 2 ช่องระหว่างรอเดินกลับ ตัวตรวจไม่ฟ้องเท็จ ไกลกว่านั้นฟ้อง และตัวรีเซ็ตพากลับเข้าเขต', !!te && te.n0 === 0 && te.near === 0 && te.two === 0 && te.far === 1 && te.n1 === 1 && te.back && te.end === 0, te);
  await H.close(); process.exit(done('รอบ 281 ราชันอสูรและอสูรร่วมในโลกใบเล็ก') ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2); });
