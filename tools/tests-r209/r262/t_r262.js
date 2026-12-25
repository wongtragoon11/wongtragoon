// รอบ 262 (ผู้บงการสั่ง 21 ธ.ค. 2569 19:46 ถึง 19:53): ชุดทดสอบแบบผู้เล่นจริง 3 เครื่อง (A คนขับ B ผู้โดยสารรถคันเดียวกัน C คนนอกรถ) บนเซิร์ฟเวอร์จำลอง
// ซ ตอบกลับแชทและข้อความประจำวัน F4 (B262-08) ซ4 ซ5 ตอบกลับข้อความส่วนตัว (รอบ 263 B263-01) ค5 ก้าวซ้ายขวาเร็วเสียงขยับทันที (รอบ 263 B263-02)
// ก เสียงอ่านไม่ช้า (B262-02) ข เสียงคนในรถคันเดียวกัน (B262-01) ค เสียงยาวตามตำแหน่งจริง (B262-03) ง ท่าทางกดรัวได้ ดังขึ้น นั่งลุกดังขึ้น (B262-05 B262-06)
// จ กดตัวอักษรกระโดดในทุกเมนู (B262-04) ฉ เปิดปิดกระเป๋ารัวได้เสียงครบ (B262-07) ช ข่าวและคู่มือ ตัวตรวจว่าง
// ใช้: node tools/tests-r209/r262/t_r262.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1) คัดลอกตัวช่วยจาก r224/t_ride224.js และ r260/t_social260.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, tp, tx, rules, chk, badSay, sleep, sl, ac, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', AU = 'window.__MW.sys.audio', LF = 'window.__MW.sys.life', MX = 12000, MY = 40000;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r262/t_r262.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับสองหกสอง', 'r262a@test.x'], ['คนนั่งสองหกสอง', 'r262b@test.x'], ['คนนอกสองหกสอง', 'r262c@test.x']]); const [A, B, C] = X;
  const ALL = []; const hr = async (P, f, ms) => { const y = await hear(P, f, ms); y.forEach(t => ALL.push(t)); return y };
  const uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid');
  const ua = await uid(A), ub = await uid(B), uc = await uid(C);
  const until = async (P, code, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { if (await P.ev(code)) return true; await sleep(200) } return false };
  const health = async P => { const r = await rules(P), c = (await chk(P)).filter(t => !/ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(t))); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0, r, c } };
  // ---------- ก เสียงอ่านไม่ช้า (C ยืนเฉยๆ) ----------
  await playMode(C); await sleep(1500);
  await C.ev(`(()=>{window.__RPL=[];const R=window.__SR.RP;new MutationObserver(()=>{window.__RPL.push([Date.now(),R.textContent])}).observe(R,{childList:true,subtree:true,characterData:true});return 1})()`);
  const inj = (t, age) => C.ev(`(()=>{const q=window.__SR.q();q.push({t:${J(t)},k:window.__SR.kind(${J(t)}),at:Date.now()-${age || 0},c:1});window.__SR.set(q);return Date.now()})()`);
  const t1 = await inj('ทดสอบรอบสองหกสอง ข้อความเบื้องหลังที่หนึ่ง');
  for (let i = 0; i < 18; i++) await key(C, 'KeyR', 400);/* กดปุ่มรัวต่อเนื่อง 7 วินาที แบบเดินหรือทำอะไรไปเรื่อยๆ (ปุ่ม R พูดตอบทุกครั้ง) */
  let rpl = await C.ev('window.__RPL'); const h1 = rpl.find(r => r[1].includes('ข้อความเบื้องหลังที่หนึ่ง'));
  T('ก1 ระหว่างกดปุ่มรัวต่อเนื่อง ข้อความเบื้องหลังได้พูดภายใน 3.2 วินาทีนับจากเกิด (เดิมรอจนหยุดกดปุ่ม เป็นสิบวินาที)', !!h1 && h1[0] - t1 <= 3200, { d: h1 ? h1[0] - t1 : null, n: rpl.length });
  const d0 = await C.ev('window.__SR.MQ.drop262|0'); await inj('ทดสอบรอบสองหกสอง ข้อความเก่าเกินอายุ', 9000); await sleep(1800); rpl = await C.ev('window.__RPL');
  T('ก2 ข้อความที่เก่าเกินอายุทิ้ง (9 วินาที) ไม่ถูกพูดทีหลัง นับเป็นข้อความที่ทิ้ง', !rpl.some(r => r[1].includes('ข้อความเก่าเกินอายุ')) && (await C.ev('window.__SR.MQ.drop262|0')) > d0, rpl.slice(-3));
  const rp12 = await C.ev("(()=>{const now=Date.now(),L=[];for(let i=1;i<=12;i++){const t='ทดสอบรอบสองหกสอง ข้อความสดลำดับที่ '+i+' มีรายละเอียดยาวเกินงบตัวอักษรเดิมแน่นอน';L.push({t,k:window.__SR.kind(t),at:now-500,c:1})}window.__SR.set(L);window.__SR.flushBg(true);return window.__SR.RP.textContent})()");
  T('ก3 ข้อความสดหลายข้อความอ่านครบทุกข้อความต่อกัน ไม่ตัด ไม่บอกให้ไปอ่านในบันทึก (คำสั่งรอบ 250 ยังอยู่)', [...Array(12)].every((_, i) => rp12.includes('ลำดับที่ ' + (i + 1) + ' ')) && !/บันทึก|และอีก|ข้ามข้อความ/.test(rp12), rp12.slice(0, 200));
  const mq = await C.ev('({l:window.__SR.MQ.lmax262|0,b:window.__SR.MQ.badOld|0})'); let hc = await health(C);
  T('ก4 ข้อความที่พูดไปแล้วไม่มีข้อความไหนรอนานเกิน 3.5 วินาที ไม่เคยพูดข้อความเก่าเกินอายุ ตัวตรวจข้อความว่าง', mq.l <= 3500 && mq.b === 0 && !hc.c.some(t => /^ข้อความ/.test(String(t))), { mq, c: hc.c });
  // ---------- ข รถคันเดียวกัน ----------
  const side = async P => { const p = await P.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});const q=o&&${CR}.exitCell(o);return q?[q[0]-${MX},q[1]-${MY}]:null})()`); if (p) await tp(P, p[0], p[1]); await sleep(250); return p };
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(3),1)`); await sleep(800);
  const door = await A.ev(`(()=>{const w=W.find(o=>o&&o.npc==='mwrcv');return w?[w.x-${MX},w.y-${MY}]:null})()`);
  await tp(A, door[0], door[1]); await playMode(A); await key(A, 'Enter', 1500);
  const s1 = await until(A, `(()=>{const r=${CR}.RN.mine;return typeof r==='string'&&/^c1\\|3\\|1\\|/.test(r)})()`, 6000); await sleep(1500);
  await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 8000); await until(C, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 8000);
  await playMode(B); const sp = await side(B); await key(B, 'Enter', 600); await pick(B, /^ขึ้นรถ/); await sleep(900);
  const pax = await until(A, `${CR}.PAX.L.length===1`, 10000);
  if (sp) await tp(C, sp[0] - 3, sp[1]); await playMode(C); await sleep(3000);
  const oOf = (P, u) => `Object.values(window.__AUDIO.SPA.others).find(o=>o&&String(o.id).split('~')[0]===${J(u)})`;
  const vr = (P, u, cd) => P.ev(`(()=>{const o=${oOf(P, u)};if(!o)return 'ไม่เห็น';return window.__MWVEH(o,${J(cd)})})()`);
  await until(A, `!!${oOf(A, ub)}`, 8000); await until(B, `!!${oOf(B, ua)}`, 8000); await until(C, `!!${oOf(C, ua)}&&!!${oOf(C, ub)}`, 8000);
  const cab = await C.ev(`${CR}.CT[3].cab`);
  const v = { ab: await vr(A, ub, 'mws17m'), ba: await vr(B, ua, 'mws17m'), ca: await vr(C, ua, 'mws17m'), cb: await vr(C, ub, 'mws17m'), cd: await vr(C, ua, 'mwrcdoe'), rdB: await B.ev(`${CR}.RD.on`) };
  T('ข1 A นั่งที่คนขับ B ขึ้นนั่งรถคันเดียวกัน ทั้งสองเครื่องรู้ว่าอีกคนนั่งรถคันเดียวกัน (เสียงในห้องโดยสาร) C ที่อยู่นอกรถรู้ว่าทั้งสองคนอยู่ในรถ (เสียงตัวคนทึบตามตัวรถ) เสียงประตูรถไม่ทึบ', s1 && pax && v.rdB === 1 && v.ab && v.ab.in === 1 && v.ba && v.ba.in === 1 && v.ca && v.ca.mu === cab[0] && v.ca.lc === cab[1] && v.cb && v.cb.mu === cab[0] && v.cd === 0, v);
  const vin = P => P.ev('window.__AUDIO.SPA.vin|0'), vmu = P => P.ev('window.__AUDIO.SPA.vmu|0');
  for (const P of [A, B, C]) await P.ev('(window.__AUDIO.SPA.alog.length=0,1)');
  let b0 = await vin(B), c0 = await vmu(C); await playMode(A); await key(A, 'KeyX', 500); await pick(A, /^หัวเราะ แบบ 1$/); await sleep(300);
  const sxA = await A.ev('S.sex==="f"?"f":"m"'); const hB = await until(B, `(window.__AUDIO.SPA.alog||[]).some(a=>a[2]==='mws17${sxA}')`, 6000);
  const okB = await until(B, `(window.__AUDIO.SPA.vin|0)>${b0}`, 6000), okC = await until(C, `(window.__AUDIO.SPA.vmu|0)>${c0}`, 6000);
  T('ข2 A ทำท่าหัวเราะในรถ B ที่นั่งคันเดียวกันได้ยินเป็นเสียงในห้องโดยสาร (ช่อง plv ไม่ผ่านตัวกรองเสียงข้างนอก) ไม่ใช่เสียงข้างนอกรถ', hB && okB, { hB, okB, alog: await B.ev('window.__AUDIO.SPA.alog.slice(-4)') });
  T('ข3 C ที่ยืนนอกรถได้ยินเสียงหัวเราะของ A ทึบและเบาลอดตัวรถออกมา', okC, { okC });
  let a0 = await vin(A); await playMode(B); await key(B, 'KeyX', 500); await pick(B, /^ดีดนิ้ว$/); await sleep(300);
  const okA = await until(A, `(window.__AUDIO.SPA.vin|0)>${a0}`, 6000);
  T('ข4 สลับกัน B ดีดนิ้ว A ที่นั่งคนขับได้ยินเป็นเสียงในห้องโดยสาร', okA, await A.ev('window.__AUDIO.SPA.alog.slice(-4)'));
  const mx = await B.ev("(()=>{const M=HOOK.R5A.MIX,G=HOOK.R5A.BUSG;return {plv:!!(M.bus&&M.bus.plv),plvcf:!!(M.bus&&M.bus.plv&&M.bus.plv.cf),plcf:!!(M.bus&&M.bus.pl&&M.bus.pl.cf),cab:HOOK.cabinState().on,g:[G.plv,G.pl]}})()");
  T('ข5 ในรถของ B ตัวกรองห้องโดยสารเปิด ช่องเสียงผู้เล่นอื่น pl ผ่านตัวกรอง ช่องคนในรถคันเดียวกัน plv ไม่ผ่านตัวกรอง ความดังของสองช่องเท่ากัน', mx.plv && !mx.plvcf && mx.plcf && mx.cab === 1 && mx.g[0] === mx.g[1], mx);
  let hA = await health(A), hB2 = await health(B); hc = await health(C);
  T('ข6 ตัวตรวจโลกปัจจุบัน (รวม rc_veh262) และ CHK ว่างทั้งสามเครื่อง', hA.ok && hB2.ok && hc.ok, { A: hA.r.bad.concat(hA.c), B: hB2.r.bad.concat(hB2.c), C: hc.r.bad.concat(hc.c) });
  // ---------- ค เสียงยาวตามตำแหน่งจริง (C ย้ายออกห่างรถ) ----------
  /* รอบ 264 (B264-02): ย้ายไกลแล้วต้องลงช่องที่เดินได้ เดิม C ยืนค้างช่องที่เดินไม่ได้เกิน 3 วินาที ตัวตรวจ d_pos ฟ้องถูกต้อง ชุดทดสอบผิดเอง */ const okPos = "(()=>{const M=window.__MW,x0=S.x,y0=S.y,RL=M.G.filter(r=>r.id==='w_pos'||r.id==='d_pos'),ok=()=>RL.every(r=>{try{return !!r.ok()}catch(e){return false}});/* B267-16: ถามเฉพาะกฎตำแหน่ง ไม่รันตัวกันทั้งชุดทุกช่องที่ลอง */if(ok())return 1;for(let r=1;r<40;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){posAllow();S.x=x0+dx;S.y=y0+dy;posNote();if(ok())return 1}posAllow();S.x=x0;S.y=y0;posNote();return 0})()";
  await C.ev(`(walk=false,posAllow(),S.x+=90,posNote(),${okPos},S.f=DX.findIndex((v,i)=>v===0&&DY[i]===-1),mode='play',mn=null,1)`); await sleep(1500);
  const cd9 = await C.ev("(()=>{const U=window.__AUDIO;let b='',bd=0;Object.keys(U.PLA).filter(c=>/^mws\\d\\d[mfn]$/.test(c)).forEach(c=>{const F=[].concat(...U.PLA[c].map(a=>Array.isArray(a[0])?a[0]:[a[0]]));const d=Math.min(...F.map(n=>+U.KN.dur[n]||0));if(d>bd){bd=d;b=c}});return [b,bd]})()");
  await C.ev(`(()=>{const U=window.__AUDIO;U.knWant([].concat(...U.PLA[${J(cd9[0])}].map(a=>Array.isArray(a[0])?a[0]:[a[0]])),1);return 1})()`);
  await until(C, `[].concat.apply([],window.__AUDIO.PLA[${J(cd9[0])}].map(a=>Array.isArray(a[0])?a[0]:[a[0]])).every(n=>!!window.__AUDIO.KN.buf[n])`, 8000);
  const played = await C.ev(`(()=>{window.__O262={id:'zz262~1',x:S.x-20,y:S.y,lc:{},w:[],ch:262,ab:0};return window.__AUDIO.plAct(${J(cd9[0])},S.x-20,S.y,window.__O262,0)})()`);
  const q9 = `Array.from(window.__SPT.L).find(q=>q.o===window.__O262)`;/* ห้ามใช้ ... หน้า window. (ตัวแปลงชื่อของชุดทดสอบไม่แปลงชื่อหลังจุด) */
  const has9 = await until(C, `!!(${q9})`, 5000);
  await sleep(150); const p1 = await C.ev(`(()=>{const q=${q9};return q?{pan:q.pn.pan.value,g:q.dg.gain.value}:null})()`);
  await C.ev('(posAllow(),S.x-=40,posNote(),1)'); await sleep(600); const p2 = await C.ev(`(()=>{const q=${q9};return q?{pan:q.pn.pan.value,g:q.dg.gain.value}:null})()`);
  T('ค1 คนอื่นเริ่มเสียงยาวตอนอยู่ซ้ายมือ 20 ก้าว เสียงมาจากซ้าย เราวิ่งผ่านไปจนเขาอยู่ขวามือ เสียงย้ายมาทางขวาตามจริงระหว่างที่เสียงยังดัง (ไม่ค้างทางซ้าย)', has9 && !!p1 && !!p2 && p1.pan < -.3 && p2.pan > .3, { cd9, played, has9, p1, p2 });
  await C.ev('(window.__O262.x=S.x+3,window.__O262.y=S.y,1)'); await sleep(400); const p3 = await C.ev(`(()=>{const q=${q9},o=window.__O262;return q?{qx:q.x,ox:o.x,g:q.dg.gain.value}:null})()`);
  T('ค2 เขาเดินเข้ามาใกล้ระหว่างที่เสียงยังดัง เสียงตามตัวเขามา ดังขึ้นตามระยะ', !!p3 && p3.qx === p3.ox && p3.g > p2.g, { p2, p3 });
  await C.ev(`(posAllow(),S.x+=200,posNote(),${okPos},1)`); await sleep(600); const p4 = await C.ev(`(()=>{const q=${q9};return q?{g:q.dg.gain.value}:'จบแล้ว'})()`);
  T('ค3 เราวิ่งออกไปไกลพ้นระยะได้ยินระหว่างที่เสียงยังดัง เสียงค่อยๆ เงียบ ไม่ตามเรามา', p4 === 'จบแล้ว' || p4.g < .05, p4);
  await sleep(Math.max(1500, cd9[1] * 1000)); const p5 = await C.ev(`(()=>{const q=${q9};return {left:!!q,err:window.__SPT.err,add:window.__SPT.add,upd:window.__SPT.upd}})()`); hc = await health(C);
  T('ค4 เสียงจบแล้วหลุดจากรายการตามตำแหน่ง ตัวตามตำแหน่งไม่ผิดพลาด ตัวตรวจเสียงตามตำแหน่งว่าง', !p5.left && p5.err === 0 && p5.upd > 0 && !hc.c.some(t => /เสียงตามตำแหน่ง/.test(String(t))), { p5, c: hc.c });
  // ---------- ค5 รอบ 263 (B263-02) ก้าวซ้ายขวาเร็วด้วยปุ่มจริง เสียงข้างหน้าขยับตามทันที ไม่เหมือนสโลว์โมชัน ----------
  await playMode(C); const o5 = await C.ev('[S.x,S.y]'); const sp5 = await C.ev("(()=>{const M=window.__MW,x0=S.x,y0=S.y,RL=M.G.filter(r=>r.id==='w_pos'),ok=()=>RL.every(r=>{try{return !!r.ok()}catch(e){return false}});/* B267-16: ถามเฉพาะกฎตำแหน่ง ไม่รันตัวกันทั้งชุดทุกช่องที่ลอง */for(let r=0;r<25;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){const x=x0+dx,y=y0+dy;if(M.blk(x-1,y,x,y)||M.blk(x,y,x-1,y))continue;posAllow();S.x=x;S.y=y;posNote();if(ok())return [x,y]}posAllow();S.x=x0;S.y=y0;posNote();return null})()");/* หาช่องที่เดินได้และก้าวซ้ายขวาได้จริงใกล้ตัว (วาร์ปไปช่องที่เดินไม่ได้ ตัวตรวจ w_pos ฟ้อง) */ await C.ev("(S.f=DX.findIndex((v,i)=>v===0&&DY[i]===-1),1)"); await sleep(400);
  await C.ev(`(()=>{window.__O263={id:'zz263~1',x:S.x,y:S.y-3,lc:{},w:[],ch:263,ab:0};return window.__AUDIO.plAct(${J(cd9[0])},S.x,S.y-3,window.__O263,0)})()`);
  const q5 = `Array.from(window.__SPT.L).find(q=>q.o===window.__O263)`, pn5 = () => C.ev(`(()=>{const q=${q5};return q&&q.pn?q.pn.pan.value:null})()`);
  await until(C, `!!(${q5})`, 4000); await sleep(300); const x5 = await C.ev('S.x');
  await C.page.keyboard.press('ArrowLeft'); await sleep(120); const a1 = await pn5(); await sleep(450); const a2 = await pn5();
  await C.page.keyboard.press('ArrowRight'); await sleep(120); const b1 = await pn5(); await sleep(450); const b2 = await pn5(); const x6 = await C.ev('S.x');
  T('ค5 ก้าวซ้ายแล้วขวาด้วยปุ่มจริง เสียงที่อยู่ข้างหน้าย้ายซ้ายขวาเกือบครบภายใน 0.12 วินาทีหลังกด (เดิมราว 0.3 ถึง 0.6 วินาที เหมือนสโลว์โมชัน)', !!sp5 && a1 != null && b1 != null && Math.abs(a2) > .1 && Math.abs(a1) >= Math.abs(a2) * .8 && Math.abs(b1 - b2) <= Math.abs(a2) * .2 && x6 === x5, { sp5, a1, a2, b1, b2, x5, x6 });
  await C.ev(`(walk=false,posAllow(),S.x=${o5[0]},S.y=${o5[1]},posNote(),mode='play',mn=null,1)`); await sleep(300);/* คืนตำแหน่งเดิมก่อน ค5 ให้ชุด ง ถึง ช ทำงานแบบเดิมทุกอย่าง (ด่านเต็มรอบแรกที่ไม่คืน ชุด ง ได้ยินข้อความยืนผิดที่ B263-06) */
  // ---------- ง ท่าทางกดรัว ความดัง ----------
  await C.ev(`(()=>{const U=window.__AUDIO;const F=Object.keys(U.KN.url).filter(n=>/^r_mwso17[mf]_\\d+$/.test(n));U.knWant(F,1);return 1})()`); await sleep(1500);
  await playMode(C); await sl(C); await ac(C); await key(C, 'KeyX', 500); let y = await hr(C, async () => { await pick(C, /^หัวเราะ แบบ 1$/) }, 250);
  const c90 = await C.ev(`${AU}.C9.cut`); await key(C, 'KeyX', 450); const m2 = await C.st(); y = y.concat(await hr(C, () => key(C, 'Enter', 400), 200));
  const sd = await sl(C), cdx = await ac(C), sxC = await C.ev('S.sex==="f"?"f":"m"');
  T('ง1 ทำท่าหัวเราะแล้วกด X ทันที เมนูเปิดที่ท่าหัวเราะเดิม กด Enter ทำซ้ำได้ทันทีไม่ต้องรอ ได้ยินเสียงสองครั้ง ส่งรหัสสองครั้ง เสียงแรกถูกตัดไม่ทับกัน ไม่มีเสียงพูด', m2.mode === 'menu' && (m2.items || [])[m2.i] === 'หัวเราะ แบบ 1' && sd.filter(x => x === 'g:mwso17' + sxC).length === 2 && cdx.filter(x => x === 'mws17' + sxC).length === 2 && (await C.ev(`${AU}.C9.cut`)) > c90 && !y.some(t => /รอสักครู่|^คุณ/.test(t)), { m2: [m2.mode, m2.i, (m2.items || [])[m2.i]], sd, cdx, y });
  const gs = await C.ev(`(()=>{const A9=${AU},G=A9.GRP9,U=window.__AUDIO;return {emo:[...new Set(A9.EG().map(g=>G[g][2]))],sit:G.mwzsit[2],up:G.mwzup[2],bm:G.mwzbm[2],pe:U.PLA['mws17${sxC}'][0][1],pf:U.PLA.mwfu0[0][1],cred:['r_mwzup_1','r_mwzbm_1','r_mwzbm_5'].every(n=>/รอบ 262/.test(String(U.KNBY[n]||'')))}})()`);
  T('ง2 เสียงท่าทางดังขึ้น (1.1 เดิม 0.8) เสียงนั่ง เสียงลุก (1 เดิม 0.55 และ 0.6) ไฟล์เสียงลุกและขยับตัวดังขึ้นราว 8 dB คนรอบตัวได้ยินดังเท่าเจ้าของ (1.69 และ 1.54)', JSON.stringify(gs.emo) === '[1.1]' && gs.sit === 1 && gs.up === 1 && gs.bm === .9 && gs.pe === 1.69 && gs.pf === 1.54 && gs.cred, gs);
  // ---------- จ กดตัวอักษรในทุกเมนู ----------
  const kd = (P, k, c) => P.ev(`(document.dispatchEvent(new KeyboardEvent('keydown',{key:${J(k)},code:${J(c)},bubbles:true,cancelable:true})),1)`);
  await playMode(C); await key(C, 'KeyX', 450); y = await hr(C, () => kd(C, 'ห', 'KeyS'), 250); let m = await C.st();
  T('จ1 เมนูท่าทาง (ไม่ใช่กระเป๋า) กดตัวอักษร ห ตัวชี้กระโดดไปท่าที่ขึ้นต้นด้วย ห และอ่านชื่อท่า', m.mode === 'menu' && /^ห/.test((m.items || [])[m.i] || '') && y.some(t => t === m.items[m.i]), { i: m.i, t: (m.items || [])[m.i], y });
  y = await hr(C, () => kd(C, 'ฌ', 'KeyV'), 250); m = await C.st();
  T('จ2 กดตัวอักษรที่ไม่มีรายการขึ้นต้น เกมบอกว่าไม่มี เมนูยังเปิดอยู่', m.mode === 'menu' && y.some(t => t === 'ไม่มีรายการที่ขึ้นต้นด้วย ฌ'), y);
  await playMode(C); await key(C, 'KeyM', 600); m = await C.st(); const f0 = (m.items || []).map(t => String(t).replace(/^[^0-9A-Za-zก-๛]*/, '')).find((t, i) => i > 0 && /^[ก-ฮ]/.test(t)); let mj = null;
  if (f0) { await hr(C, () => kd(C, f0[0], 'KeyA'), 250); mj = await C.st() }
  T('จ3 เมนูแผนที่ M กดตัวอักษรตัวแรกของสถานที่ ตัวชี้กระโดดไปสถานที่นั้น', !!f0 && !!mj && String(mj.items[mj.i]).replace(/^[^0-9A-Za-zก-๛]*/, '')[0] === f0[0], { f0, i: mj && mj.i });
  await playMode(C); await C.ev("(menu('ทดสอบตัวเลขสองหกสอง',[{t:'ภาษา'},{t:'กา'}],{dig:d=>{window.__DG262=d}}),window.__DG262='',1)"); await kd(C, 'ภ', 'Digit4'); await sleep(200);
  const dg = await C.ev('({i:mn.i,d:window.__DG262})');
  T('จ4 หน้าต่างพิมพ์ตัวเลข แป้นแถวตัวเลขยังเป็นตัวเลขแม้คีย์บอร์ดเป็นภาษาไทย ไม่ถูกเปลี่ยนเป็นกระโดดหาตัวอักษร', dg.i === 0 && dg.d === '4', dg);
  await playMode(C); await key(C, 'KeyI', 600); m = await C.st(); const b9 = (m.items || []).map(t => String(t).replace(/^[^0-9A-Za-zก-๛]*/, '')).find((t, i) => i > 0 && /^[ก-ฮ]/.test(t)); let bj = null;
  if (b9) { await kd(C, b9[0], 'KeyA'); await sleep(200); bj = await C.st() }
  T('จ5 กระเป๋ายังกดตัวอักษรหาของได้ตามเดิม', !b9 || (!!bj && String(bj.items[bj.i]).replace(/^[^0-9A-Za-zก-๛]*/, '')[0] === b9[0]), { b9, i: bj && bj.i });
  // ---------- ฉ เปิดปิดกระเป๋ารัว ----------
  await playMode(C); await key(C, 'KeyI', 300); await key(C, 'KeyI', 1500); const q0 = await C.ev('window.__AUDIO.SPA.seq|0');
  for (let i = 0; i < 4; i++) await key(C, 'KeyI', 220); await sleep(900); const q1 = await C.ev('window.__AUDIO.SPA.seq|0'); const mm = await C.st();
  T('ฉ1 กด I เปิดปิดกระเป๋ารัว 4 ครั้งใน 1 วินาที ได้ยินเสียงเปิดและเสียงปิดครบทั้ง 4 ครั้ง (เดิมเสียงปิดครั้งที่สองหายเพราะกันซ้ำ 0.8 วินาที)', q1 - q0 >= 4 && mm.mode !== 'menu', { q0, q1, mode: mm.mode });
  // ---------- ซ ตอบกลับแชท และข้อความประจำวัน ----------
  await playMode(A); await A.ev("(msg(1,'[โลก] คุณ: ทดสอบตอบกลับสองหกสอง ไปตลาดกันไหม'),1)");
  const gotC = await until(C, "(S.chat[1]||[]).some(t=>/ทดสอบตอบกลับสองหกสอง/.test(String(t)))", 10000);
  await playMode(C); y = await hr(C, () => key(C, 'BracketRight', 400), 200); await key(C, 'Delete', 500); m = await C.st();
  T('ซ1 C อ่านแชทโลกของ A ด้วยปุ่มวงเล็บเหลี่ยม แล้วกด Delete เมนูเด้งขึ้น มีตอบกลับชื่อ A อ่านซ้ำ และปิดเมนู', gotC && m.mode === 'menu' && /^ทำอะไรกับข้อความของ /.test(m.t || '') && (m.items || []).some(t => /^ตอบกลับ /.test(t)) && (m.items || []).includes('อ่านข้อความนี้อีกครั้ง'), { gotC, y, m: [m.mode, m.t, m.items] });
  const who = String(m.t || '').replace(/^ทำอะไรกับข้อความของ /, ''); await pick(C, /^ตอบกลับ /); const m9 = await C.st();
  await C.page.type('#in', 'ไปด้วยกันครับ'); await key(C, 'Enter', 800);
  const gotA = await until(A, `(S.chat[1]||[]).some(t=>String(t).indexOf(${J('ตอบกลับ ' + who + ' (' + who + ' พูดว่า ทดสอบตอบกลับสองหกสอง ไปตลาดกันไหม) ไปด้วยกันครับ')})>=0)`, 10000);
  T('ซ2 เลือกตอบกลับแล้ว Enter ช่องพิมพ์เปิด พิมพ์ข้อความแล้ว Enter เครื่อง A ได้รับแชทโลกว่า ตอบกลับ ชื่อ พร้อมข้อความเดิมของ A และข้อความของ C', m9.mode === 'input' && gotA, { mode: m9.mode, who, a: await A.ev("(S.chat[1]||[]).slice(-3)") });
  // ---------- ซ4 ซ5 รอบ 263 ตอบกลับข้อความส่วนตัว (B263-01) A ส่งข้อความส่วนตัวหา C แล้ว C ตอบกลับด้วยปุ่ม Delete ----------
  const an = await A.ev('S.pname'), cn = await C.ev('S.pname');
  await A.ev(`(HOOK.pm28.send({id:${J(uc)},n:${J(cn)}},'ทดสอบส่วนตัวสองหกสาม ฝากของหน่อย'),1)`);
  const gotP = await until(C, "(S.chat[4]||[]).some(t=>/ทดสอบส่วนตัวสองหกสาม/.test(String(t)))", 10000);
  await playMode(C); for (let i = 0; i < 14 && (await C.ev('CATS[ci]')) !== 'ส่วนตัว'; i++) await key(C, 'Period', 250);
  let rdP = ''; for (let i = 0; i < 6 && !/ทดสอบส่วนตัวสองหกสาม/.test(rdP); i++) { await key(C, 'BracketRight', 300); rdP = String(await C.ev('window.__CR262.s') || '') }
  await key(C, 'Delete', 500); m = await C.st();
  T('ซ4 C อ่านข้อความส่วนตัวของ A ด้วยปุ่มวงเล็บเหลี่ยม แล้วกด Delete เมนูมี ตอบกลับ ชื่อ A ทางข้อความส่วนตัว (เดิมไม่มีตอบกลับ)', gotP && m.mode === 'menu' && (m.items || []).includes('ตอบกลับ ' + an + ' ทางข้อความส่วนตัว'), { gotP, an, rdP, m: [m.mode, m.t, m.items] });
  await pick(C, /^ตอบกลับ .* ทางข้อความส่วนตัว$/); const mp = await C.st(); await C.page.type('#in', 'ได้เลยครับ'); await key(C, 'Enter', 800);
  const wantP = 'ตอบกลับ ' + an + ' (' + an + ' พูดว่า ทดสอบส่วนตัวสองหกสาม ฝากของหน่อย) ได้เลยครับ';
  const gotPA = await until(A, `(S.chat[4]||[]).some(t=>String(t).indexOf(${J('[ส่วนตัว] ' + cn + ': ' + wantP)})===0)`, 10000);
  const notB = await B.ev(`!(S.chat||[]).some(L=>(L||[]).some(t=>String(t).indexOf(${J(wantP)})>=0))&&!(S.chat[1]||[]).some(t=>/ทดสอบส่วนตัวสองหกสาม/.test(String(t)))`);
  T('ซ5 เลือกตอบกลับแล้ว Enter พิมพ์ข้อความแล้ว Enter เครื่อง A ได้ข้อความส่วนตัวจาก C ว่า ตอบกลับ ชื่อ พร้อมข้อความเดิม ไม่หลุดไปแชทโลกหรือเครื่อง B', mp.mode === 'input' && gotPA && notB, { mode: mp.mode, notB, a: await A.ev('(S.chat[4]||[]).slice(-2)') });
  await playMode(C); y = await hr(C, () => key(C, 'F4', 600), 400);
  T('ซ3 กด F4 ข้อความประจำวันบอกวิธีเปิด TikTok ชวนวางลิงก์ บอกสิ่งที่ทำได้และยังทำไม่ได้ กับสิ่งที่ทำไปแล้ว ไม่มีข้อความประจำวันเดิม (รอบ 322)', y.some(t => /เปิด TikTok ในรถได้แล้ว/.test(t) && /เลือก วางลิงก์ TikTok/.test(t) && /ที่ยังทำไม่ได้คือ/.test(t) && /สิ่งที่ทำไปแล้วในเดือนนี้/.test(t) && !/เรือเหาะส่วนตัวเดินทางไกลข้ามทะเล/.test(t) && !t.includes('อัปเดต' + 'รอบ 262')), y.map(t => t.slice(0, 80)));
  // ---------- ช ข่าว คู่มือ สุขภาพรวม ----------
  const nw = await C.ev("(()=>{const n=NEWS.find(x=>/^รอบ 262/.test(String(x.h||'')));return {n:!!n,gd:n?n.gd:'',g:!!(n&&n.gd&&window.__GOPEN&&window.__GOPEN[n.gd])}})()");
  T('ช1 ข่าว F5 รอบ 262 มีคู่มือละเอียดของรหัสเดียวกัน', nw.n && nw.g, nw);
  const bs = badSay(ALL); hA = await health(A); hB2 = await health(B); hc = await health(C); const er = X.map(P => (P.errors || []).filter(e => !/404|อสูรเดินเตร่|ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(e))));
  T('ช2 ไม่มีข้อความเสีย ตัวตรวจว่างทั้งสามเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', bs.length === 0 && hA.ok && hB2.ok && hc.ok && er.every(e => e.length === 0), { bs: bs.slice(0, 5), A: hA.r.bad.concat(hA.c), B: hB2.r.bad.concat(hB2.c), C: hc.r.bad.concat(hc.c), er: er.map(e => e.slice(0, 3)) });
  await H.close(); process.exit(done('รอบ 262 เสียงอ่านไม่ช้า รถคันเดียวกัน เสียงยาวตามตำแหน่ง ท่าทางกดรัว กดตัวอักษรทุกเมนู เปิดปิดกระเป๋ารัว ตอบกลับข้อความส่วนตัว เสียงขยับทันทีตอนก้าว ผู้เล่น 3 คน 30 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
