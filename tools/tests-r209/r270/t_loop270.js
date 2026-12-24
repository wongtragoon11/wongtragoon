// รอบ 270 (ผู้บงการสั่ง 23 ธ.ค. 2569 00:25 "เวลากดเล่นวน ให้มันเล่นเพลงที่เราเคยฟังไว้ ให้มันวนไปทุกเพลง แล้วก็มาเริ่มเพลงแรกใหม่ แล้วก็วนไปเรื่อยๆ ยิ่งฟังเพลงเยอะ ยิ่งมีเพลงเยอะ"):
// ชุดทดสอบเล่นวนทุกเพลงแบบผู้เล่นจริง 3 เครื่อง (A คนขับเจ้าของรถ B ผู้โดยสาร C คนเดินเท้าข้างรถ) บนเซิร์ฟเวอร์จำลอง ตัวเล่น YouTube ใช้ตัวจำลอง r268/ytstub268.js (เพลงสั้น 9 ถึง 11 วินาที)
// ก ค่าที่เก็บไว้ก่อนรอบ 270 / ข เพลงเดียววนซ้ำ หลายเพลงเล่นเรียงแล้ววนกลับเพลงแรก เพลงใหม่เข้ารายการ / ค คนขับลงจากรถ เดินไปไกล กลับมา / ง เพลงที่เปิดไม่ได้ถูกข้าม ปิดเล่นวน หยุดเพลง / จ โฆษณาตอนขึ้นเพลงถัดไป / ฉ ข่าว คู่มือ ตัวตรวจ ข้อมูล
// ใช้: node tools/tests-r209/r270/t_loop270.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1) คัดลอกตัวช่วยจาก r269/t_out269.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, pick, playMode, tp, face, pos, tx, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const { STUB, VIDS, gameKey } = require('../r268/ytstub268');
const CR = 'window.__MW.sys.car', RD = 'window.__MW.sys.radio', MX = 12000, MY = 40000; let KEY = '';
const CORS = { 'Access-Control-Allow-Origin': '*' };
const install = async P => {
  await P.page.route('https://www.youtube.com/iframe_api', r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: STUB }));
  await P.page.route(/^https:\/\/www\.youtube\.com\/oembed/, r => { const v = (/v=([A-Za-z0-9_-]{11})/.exec(decodeURIComponent(r.request().url())) || [])[1]; return r.fulfill({ status: 200, headers: CORS, contentType: 'application/json', body: JSON.stringify({ title: (VIDS[v] && VIDS[v].title) || 'เพลงจากลิงก์', author_name: 'ช่องทดสอบ' }) }) });
  await P.page.route(/^https:\/\/www\.googleapis\.com\/youtube\/v3\//, r => { const u = new URL(r.request().url()), ep = u.pathname.split('/').pop(), ok = b => r.fulfill({ status: 200, headers: CORS, contentType: 'application/json', body: JSON.stringify(b) });
    if (u.searchParams.get('key') !== KEY) return r.fulfill({ status: 403, headers: CORS, contentType: 'application/json', body: JSON.stringify({ error: { code: 403, status: 'PERMISSION_DENIED' } }) });
    if (ep === 'videos') { const ids = (u.searchParams.get('id') || '').split(',').filter(Boolean); if (ids.length === 1 && ids[0] === 'M7lc1UVf-VE') return ok({ items: [{ id: ids[0] }] }); return ok({ items: ids.map(v => ({ id: v, snippet: { title: (VIDS[v] && VIDS[v].title) || 'เพลง', channelTitle: 'ช่องทดสอบ', liveBroadcastContent: 'none' }, status: { embeddable: true } })) }) }
    return ok({ items: [] }) });
};
const P1 = 'PLAYLIST001', P2 = 'PLAYLIST002', P3 = 'PLAYLIST003', P4 = 'PLAYLIST004';/* ยาว 9 10 11 และ 9 วินาที */
const OLDT = ['เพลงเก่าหนึ่ง', 'เพลงเก่าสอง'];/* ชื่อเพลงของค่าที่เก็บไว้ก่อนรอบ 270 (ข้อมูลของชุดทดสอบเอง) */
const sung = L => L.filter(t => /กำลังเปิด|เล่นวน|เปิดเพลงไม่ได้|เล่นในเครื่องนี้ไม่ได้|เพลงยังไม่เริ่ม/.test(t));/* ข้อความเรื่องเพลงที่เกมพูด (ข้อความเรื่องอื่นของเกมไม่นับ) */
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r270/t_loop270.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับวนเจ็ดศูนย์', 'r270a@test.x'], ['คนนั่งวนเจ็ดศูนย์', 'r270b@test.x'], ['คนเดินวนเจ็ดศูนย์', 'r270c@test.x']]); const [A, B, C] = X;
  KEY = gameKey(H); // รอบ 291: กุญแจจริงของเกม เกมต้องอ่านเองได้ ไม่ใส่ให้
  for (const P of X) await install(P);
  const ALL = []; const hr = async (P, f, ms) => { const y = await hear(P, f, ms); y.forEach(t => ALL.push(t)); return y };
  const uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid'); const ua = await uid(A);
  const until = async (P, code, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { const v = await P.ev(code); if (v && !v.__err) return Date.now() - t0 + 1; await sleep(120) } return 0 };
  const yt = P => P.ev('window.YTSTUB?window.YTSTUB.info():null');
  const rd = (P, code) => P.ev(`(()=>{const R=${RD};return ${code}})()`);
  const rec = () => H.hub.getAt('mapchat/mwradio/' + ua);
  const mM = () => { const r = rec(); return r && typeof r.m === 'string' ? /^y1\|([A-Za-z0-9_-]{11})\|(\d{13})\|(\d{1,9})\|([01])\|(\d{1,10})\|(\d{1,6})$/.exec(r.m) : null };
  const playingV = v => `(()=>{const i=window.YTSTUB&&window.YTSTUB.info();return !!i&&i.s===1&&!i.ad&&i.v===${J(v)}})()`;
  const silent = () => "(()=>{const i=window.YTSTUB&&window.YTSTUB.info(),b=document.getElementById('carsong268');return (!i||(i.s!==1&&i.s!==3))&&(!b||getComputedStyle(b).display==='none')})()";
  const menu9 = async P => { await playMode(P); await key(P, 'Digit9', 350); return P.st() };
  const link = async (P, v) => hr(P, async () => { await menu9(P); await pick(P, /^วางลิงก์ YouTube$/); await sleep(200); await P.type('https://youtu.be/' + v); await sleep(900) });
  const loopTog = async P => { const y = await hr(P, async () => { await menu9(P); await pick(P, /^เล่นวน /); await sleep(200) }); await playMode(P); return y };
  const health = async P => { const r = await rules(P), c = (await chk(P)).filter(t => !/ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(t))); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0, r, c } };
  const hist = P => rd(P, 'R.CFG.h.map(x=>x.v+":"+x.d)');
  const adSet = (P, v, ad) => P.ev(`(window.YTSTUB.vid[${J(v)}]=Object.assign({},window.YTSTUB.vid[${J(v)}]||{d:10,title:''},{ad:${J(ad)}}),1)`);
  const sync2 = async (P, Q, ms) => { const t0 = Date.now(); let a = null, b = null; while (Date.now() - t0 < ms) { a = await yt(P); b = await yt(Q); if (a && b && a.s === 1 && b.s === 1 && !a.ad && !b.ad && a.v === b.v && Math.abs(a.t - b.t) <= 2) return { ok: true, a: a.t, b: b.t, v: a.v }; await sleep(120) } return { ok: false, a: a && a.t, b: b && b.t, va: a && a.v, vb: b && b.v } };
  // ตัวจดลำดับเพลง: เครื่อง A จดทุกครั้งที่วิทยุของรถเปลี่ยนเพลง เครื่อง B และ C จดทุกครั้งที่เครื่องเล่นเริ่มเล่นเพลงใหม่ และจดจำนวนครั้งที่ดนตรีประกอบของเกมจะกลับมาดังคั่นระหว่างเพลง
  await A.ev(`(window.SEQ270=[],setInterval(()=>{try{const o=${RD}.OW.on,k=o?o.v+'|'+o.pid:'';const L=window.SEQ270;if(!L.length||L[L.length-1][0]!==k)L.push([k,Date.now(),o?o.v:''])}catch(e){}},80),1)`);
  for (const Q of [B, C]) await Q.ev(`(window.SEQ270=[],window.CS270={on:0,n:0,f:0},setInterval(()=>{try{const i=window.YTSTUB&&window.YTSTUB.info(),L=window.SEQ270;if(i&&i.s===1&&!i.ad&&(!L.length||L[L.length-1]!==i.v))L.push(i.v);const c=window.CS270;if(c.on){c.n++;if(!HOOK.carSong())c.f++}}catch(e){}},100),1)`);
  const seqA = () => A.ev('window.SEQ270.map(x=>x[2])'), seqOf = Q => Q.ev('window.SEQ270.slice()');
  const waitSong = (v, ms) => until(A, `(()=>{const o=${RD}.OW.on;return !!o&&o.v===${J(v)}&&!${RD}.OW.pend})()&&` + playingV(v), ms || 20000);
  // ---------- ก ค่าที่เก็บไว้ก่อนรอบ 270 ----------
  const k1 = await A.ev(`(()=>{const R=${RD},K='ipo_carsong268',old=localStorage.getItem(K);localStorage.setItem(K,JSON.stringify({v:100,off:0,lp:1,xo:0,h:[{v:'AAAAAAAAAAA',t:${J(OLDT[0])}},{v:'BBBBBBBBBBB',t:${J(OLDT[1])}}]}));R.cfgLoad();const o={n:R.CFG.h.length,d:R.CFG.h.map(x=>x.d),t:R.CFG.h.map(x=>x.t),lp:R.CFG.lp,ok:R.cfgOk(),on:R.plOn(),self:R.selfT(),max:R.HMAX};
    localStorage.setItem(K,old===null?JSON.stringify({v:100,off:0,lp:0,xo:0,h:[]}):old);R.cfgLoad();if(old===null)localStorage.removeItem(K);o.n2=R.CFG.h.length;o.lp2=R.CFG.lp;return o})()`);
  T('ก1 ค่าที่เครื่องเก็บไว้ก่อนรอบ 270 (เพลงที่เคยเปิดไม่มีความยาว) โหลดได้ เพลงอยู่ครบตามลำดับเดิม ความยาวเป็นยังไม่รู้ ค่าถูกรูป เปิดเล่นวนไว้กับ 2 เพลงนับเป็นเล่นวนทุกเพลง รายการจำได้ 200 เพลง ตัวตรวจตอนเริ่มว่าง และคืนค่าเดิมของเครื่องทดสอบได้', k1.n === 2 && J(k1.d) === J([0, 0]) && J(k1.t) === J(OLDT) && k1.lp === 1 && k1.ok === true && k1.on === true && k1.self.length === 0 && k1.max === 200 && k1.n2 === 0 && k1.lp2 === 0, k1);
  // ---------- เตรียมรถ (คัดลอกจาก r269) ----------
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(3),1)`); await sleep(800);
  const door = await A.ev(`(()=>{const w=W.find(o=>o&&o.npc==='mwrcv');return w?[w.x-${MX},w.y-${MY}]:null})()`);
  const sitA = async () => { await tp(A, door[0], door[1]); await playMode(A); await key(A, 'Enter', 1500); return until(A, `!!${CR}.C.on`, 6000) };
  const s1 = await sitA(); await until(B, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 10000);
  const side = await B.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});const q=o&&${CR}.exitCell(o);return q?[q[0]-${MX},q[1]-${MY}]:null})()`); await tp(B, side[0], side[1]); await sleep(250); await playMode(B); await key(B, 'Enter', 600); await pick(B, /^ขึ้นรถ/); const s2 = await until(B, `${CR}.RD.on===1`, 8000); await until(A, `${CR}.PAX.L.length===1`, 10000);
  const body0 = await A.ev(`${CR}.body().map(q=>[q[0]-${MX},q[1]-${MY}])`), ex = Math.max(...body0.map(q => q[0])), row = door[1];
  await tp(C, ex + 5, row); await face(C, -1, 0);
  // ---------- ข เพลงเดียววนซ้ำ หลายเพลงเล่นเรียงแล้ววนกลับเพลงแรก ----------
  let y = await loopTog(A); const yL = y; y = await link(A, P1); const b1 = await waitSong(P1, 8000), b1b = await until(B, playingV(P1), 8000); await until(A, `!!${RD}.OWNS.rec&&${RD}.OWNS.rec.v===${J(P1)}`, 6000); const m1 = mM(); await sleep(12500);
  let ia = await yt(A), ib = await yt(B); const h1 = await hist(A), lp1 = await rd(A, 'R.R.loopN'), m1b = mM();
  T('ข1 เคยเปิดเพลงเดียว เปิดเล่นวนแล้ววนเพลงนั้นซ้ำแบบเดิม: แถวข้อมูลตั้งเล่นวน เพลงจบแล้วเริ่มใหม่ทั้งสองเครื่องโดยไม่โหลดเพลงใหม่ แถวข้อมูลไม่ถูกเขียนใหม่ รายการมี 1 เพลงพร้อมความยาว', s1 && s2 && yL.includes('เล่นวน เปิดอยู่') && b1 && b1b && !!m1 && m1[4] === '1' && !!m1b && m1b[0] === m1[0] && ia.s === 1 && ib.s === 1 && ia.v === P1 && ia.loads.filter(l => l[0] === P1).length === 1 && ib.loads.filter(l => l[0] === P1).length === 1 && lp1 >= 1 && J(h1) === J([P1 + ':9000']), { yL, b1, b1b, m1: m1 && m1[0], lp1, h1, la: ia.loads, lb: ib.loads });
  const w0 = await rd(A, 'R.PB.n'); for (const Q of [B, C]) await Q.ev('(window.CS270.on=1,1)');
  const y2 = await link(A, P2); const b2 = await waitSong(P2, 8000); await until(A, `!!${RD}.OWNS.rec&&${RD}.OWNS.rec.v===${J(P2)}`, 6000); const m2 = mM(), h2 = await hist(A);
  const yAuto = await hr(A, async () => { await waitSong(P1, 22000) });
  const s21 = await sync2(A, B, 8000), c21 = await until(C, playingV(P1), 8000), m3 = mM(), h3 = await hist(A), ic = await yt(C);
  T('ข2 เปิดเพลงที่สอง รายการมี 2 เพลง แถวข้อมูลไม่ตั้งวนเพลงเดียว เพลงที่สองจบแล้วเกมเปิดเพลงแรกต่อเอง ไม่พูดอะไร (เสียงเพลงบอกเอง) ผู้โดยสารได้ยินเพลงเดียวกัน ท่อนตรงกันไม่เกิน 2 วินาที คนเดินเท้าข้างรถได้ยินเพลงเดียวกันดังครึ่งหนึ่ง ลำดับในรายการไม่เปลี่ยน ความยาวถูกจดไว้', y2.some(t => /^กำลังเปิด/.test(t)) && b2 && !!m2 && m2[1] === P2 && m2[4] === '0' && J(h2) === J([P2 + ':10000', P1 + ':9000']) && sung(yAuto).length === 0 && s21.ok && s21.v === P1 && c21 && ic.vol === 50 && !!m3 && m3[1] === P1 && m3[4] === '0' && m3[6] !== m1[6] && J(h3) === J(h2), { y2, b2, m2: m2 && m2[0], h2, yAuto, s21, c21, vol: ic && ic.vol, m3: m3 && m3[0], h3 });
  const b3 = await waitSong(P2, 22000), s3 = await sync2(A, B, 8000);
  T('ข3 เพลงแรกจบ เกมเปิดเพลงที่สองต่อ (วนกลับ) ผู้โดยสารตรงกับคนขับ', b3 && s3.ok && s3.v === P2, { b3, s3 });
  const y4 = await link(A, P3); const b4 = await waitSong(P3, 8000), h4 = await hist(A); const n4 = (await seqA()).length;
  const b5 = await waitSong(P1, 24000), b6 = await waitSong(P2, 24000), b7 = await waitSong(P3, 24000), b8 = await waitSong(P1, 24000), s8 = await sync2(A, B, 8000); const c8 = await until(C, playingV(P1), 8000);
  // B267-20: ตัวจดลำดับเพลงของแต่ละเครื่องเดินเป็นรอบ (80 ถึง 100 มิลลิวินาที ช้ากว่านั้นเมื่อเครื่องทดสอบงานหนัก) ต้องรอให้ตัวจดของทั้งสามเครื่องจดเพลงสุดท้ายก่อนจึงอ่าน ห้ามอ่านทันทีที่เครื่องเล่นขึ้นเพลง (วัดได้: เครื่องเล่นของคนเดินเท้าเล่นเพลงสุดท้ายอยู่ แต่ตัวจดยังเป็นเพลงก่อนหน้า)
  const r8 = [await until(A, `(()=>{const L=window.SEQ270;return L.length>0&&L[L.length-1][2]===${J(P1)}})()`, 4000), await until(B, `(()=>{const L=window.SEQ270;return L.length>0&&L[L.length-1]===${J(P1)}})()`, 4000), c8 ? await until(C, `(()=>{const L=window.SEQ270;return L.length>0&&L[L.length-1]===${J(P1)}})()`, 4000) : 0];
  const sA = (await seqA()).slice(n4 - 1), sB = await seqOf(B), sC = await seqOf(C), h8 = await hist(A), w8 = await rd(A, 'R.PB.n'), plN = await rd(A, 'R.PL.n'), csB = await B.ev('window.CS270'), csC = await C.ev('window.CS270'); for (const Q of [B, C]) await Q.ev('(window.CS270.on=0,1)');
  const want4 = [P3, P1, P2, P3, P1], tail = (L, n) => L.slice(-n);
  T('ข4 เปิดเพลงที่สาม เพลงนั้นเข้ารายการเอง จบแล้วเกมเล่นเรียงจากเพลงที่เปิดก่อนไปเพลงล่าสุด แล้ววนกลับเพลงแรก (สาม หนึ่ง สอง สาม หนึ่ง) ทั้งคนขับ ผู้โดยสาร และคนเดินเท้าได้ลำดับเดียวกัน ลำดับในรายการไม่ถูกสลับ เขียนข้อมูลเพลงละครั้ง', y4.some(t => /^กำลังเปิด/.test(t)) && b4 && J(h4) === J([P3 + ':11000', P2 + ':10000', P1 + ':9000']) && b5 && b6 && b7 && b8 && s8.ok && J(sA) === J(want4) && J(tail(sB, 5)) === J(want4) && J(tail(sC, 5)) === J(want4) && c8 > 0 && r8.every(x => x > 0) && J(h8) === J(h4) && plN === 6 && w8 - w0 === 8, { h4, b5, b6, b7, b8, s8, sA, sB: tail(sB, 6), sC: tail(sC, 6), c8, r8, h8, plN, writes: w8 - w0 });
  T('ข5 ระหว่างเพลงต่อเพลง ดนตรีประกอบของเกมไม่กลับมาดังคั่น ทั้งเครื่องผู้โดยสารและเครื่องคนเดินเท้า (สุ่มดูทุก 0.1 วินาทีตลอด 7 เพลง ยอมให้คลาดได้ไม่เกิน 0.3 วินาที)', csB.n > 400 && csB.f <= 3 && csC.n > 400 && csC.f <= 3, { csB, csC });
  // ---------- ค คนขับลงจากรถ เดินไปไกล กลับมา ----------
  await playMode(A); await key(A, 'Escape', 600); const offA = await until(A, `!${CR}.C.on`, 4000); const cur1 = await rd(A, 'R.OW.on?R.OW.on.v:""'), nx1 = await rd(A, `(R.plNext(${J(cur1)},1)||{}).v||""`);
  const yC1 = await hr(A, async () => { await until(A, `(()=>{const o=${RD}.OW.on;return !!o&&o.v===${J(nx1)}})()&&` + playingV(nx1), 24000) }); const stC1 = await rd(A, '({pend:!!R.OW.pend,aT:R.OW.aT,v:R.OW.on?R.OW.on.v:""})'), bC1 = await until(B, playingV(nx1), 9000); await sleep(500); ia = await yt(A); ib = await yt(B);
  T('ค1 คนขับลงจากรถ ยืนข้างรถ เพลงจบแล้วรายการวนเล่นเพลงถัดไปต่อเอง (เปิดตามนาฬิกา ใช้ความยาวที่จดไว้) คนขับได้ยินจากข้างนอกดังครึ่งหนึ่ง ผู้โดยสารในรถได้ยินเต็มระดับ ท่อนตรงกัน ไม่พูดอะไร', offA && nx1 === P2 && cur1 === P1 && stC1.v === nx1 && !stC1.pend && stC1.aT === 0 && bC1 && ia.s === 1 && (ia.vol === 50 || ia.vol === 40) && ib.vol === 100 && Math.abs(ia.t - ib.t) <= 2.5 && sung(yC1).length === 0, { offA, cur1, nx1, stC1, bC1, va: ia.vol, vb: ib.vol, ta: ia.t, tb: ib.t, yC1 });
  await tp(A, ex + 60, row); const farA = await until(A, silent(), 3000), lA0 = (await yt(A)).loads.length; const nx2 = P3; const bC2 = await until(B, playingV(nx2), 26000), aSil = await A.ev(silent()), lA1 = (await yt(A)).loads.length, m5 = mM();
  T('ค2 คนขับเดินไปไกลจนไม่ได้ยิน (เครื่องคนขับเงียบ ไม่โหลดอะไร) เพลงจบแล้วรายการวนยังเล่นเพลงถัดไปให้คนในรถฟังต่อ', farA && bC2 && aSil === true && lA1 === lA0 && !!m5 && m5[1] === nx2 && m5[4] === '0', { farA, bC2, aSil, lo: [lA0, lA1], m5: m5 && m5[0] });
  const s3A = await sitA(), sC3 = await sync2(A, B, 9000), vC3 = (await yt(A)).vol;
  T('ค3 คนขับกลับมาขึ้นรถ ได้ยินเพลงที่กำลังเล่นอยู่ต่อจากท่อนล่าสุด เต็มระดับ ตรงกับผู้โดยสาร', s3A && sC3.ok && vC3 === 100, { s3A, sC3, vC3 });
  // ---------- ง เพลงที่เปิดไม่ได้ถูกข้าม ปิดเล่นวน หยุดเพลง ----------
  // รอให้เพลงที่เล่นอยู่เหลืออีกเกิน 4 วินาที แล้วทำให้เพลงถัดไปของรายการเปิดไม่ได้บนเครื่องคนขับ (ลำดับเล่น: หนึ่ง สอง สาม แล้ววนกลับหนึ่ง)
  let curD = ''; for (let i = 0; i < 60; i++) { const q = await yt(A); if (q && q.s === 1 && !q.ad && q.d - q.t > 4.5) { curD = q.v; break } await sleep(300) }
  const NXT = { [P1]: P2, [P2]: P3, [P3]: P1 }, badV = NXT[curD] || '', aftV = NXT[badV] || '';
  await A.ev(`(window.YTSTUB.vid[${J(badV)}]={err:150,title:'เพลงที่เปิดไม่ได้แล้ว'},1)`); const sk0 = await rd(A, 'R.PL.skip'), lb0 = (await yt(B)).loads.length;
  const yD1 = await hr(A, async () => { await waitSong(aftV, 34000) }); const sk1 = await rd(A, 'R.PL.skip'), sD1 = await sync2(A, B, 8000), ibD = await yt(B), hD = await hist(A); await A.ev(`(window.YTSTUB.vid[${J(badV)}]=${J(VIDS[badV] || { d: 9, title: '' })},1)`);
  T('ง1 เพลงถัดไปในรายการเปิดไม่ได้แล้ว (เจ้าของเพลงไม่ให้เปิด) เกมข้ามไปเพลงถัดไปเอง ไม่พูดอะไร วิทยุไม่ดับ ผู้โดยสารไม่เคยโหลดเพลงที่ถูกข้าม เพลงนั้นยังอยู่ในรายการที่เคยเปิด', !!curD && !!aftV && sung(yD1).length === 0 && sk1 === sk0 + 1 && sD1.ok && sD1.v === aftV && ibD.loads.slice(lb0).every(l => l[0] !== badV) && hD.length === 3, { curD, badV, aftV, yD1, sk: [sk0, sk1], sD1, lb: ibD.loads.slice(lb0), hD });
  y = await loopTog(A); const offR = await until(A, `${RD}.OW.on===null&&!${RD}.OW.pend`, 18000); await sleep(3000); const rOff = rec(), bSil = await until(B, silent(), 4000); await sleep(4000); const stillOff = await rd(A, 'R.OW.on===null&&!R.OW.pend'), aSil2 = await A.ev(silent());
  T('ง2 ปิดเล่นวนกลางเพลง เพลงเล่นต่อจนจบแล้ววิทยุดับ ไม่ขึ้นเพลงถัดไป แถวข้อมูลถูกลบ ทั้งสองเครื่องเงียบ', y.includes('เล่นวน ปิดอยู่') && offR && !rOff && bSil && stillOff === true && aSil2 === true, { y, offR, rOff, bSil, stillOff, aSil2 });
  await loopTog(A); await link(A, P4); const b9 = await waitSong(P4, 8000), h9 = await hist(A); await sleep(2500); y = await hr(A, async () => { await menu9(A); await pick(A, /^หยุดเพลง$/); await sleep(300) }); await playMode(A); await sleep(7000); const stopOk = await rd(A, 'R.OW.on===null&&!R.OW.pend'), aSil3 = await A.ev(silent()), bSil3 = await B.ev(silent()), rStop = rec();
  T('ง3 เปิดเล่นวนไว้แล้วเลือก หยุดเพลง วิทยุดับ ไม่มีเพลงถัดไปขึ้นเอง เพลงที่เพิ่งเปิดเข้ารายการเป็นเพลงล่าสุด', b9 && J(h9.map(x => x.split(':')[0])) === J([P4, P3, P2, P1]) && y.includes('หยุดเพลงแล้ว') && stopOk === true && aSil3 === true && bSil3 === true && !rStop, { b9, h9, y, stopOk, aSil3, bSil3, rStop });
  // ---------- จ โฆษณาตอนขึ้นเพลงถัดไป (เครื่องคนขับ) ----------
  // รายการตอนนี้มี 4 เพลง เพลงที่เปิดไม่ได้เมื่อครู่ถูกข้ามตลอดรอบการเล่นนี้ ลำดับเล่นของเพลงที่เหลือ: จากเพลงที่เปิดก่อนไปเพลงล่าสุด (เพลงสี่) แล้ววนกลับ
  const ORD = [P1, P2, P3, P4].filter(v => v !== badV), nextOf = v => ORD[(ORD.indexOf(v) + 1) % ORD.length];
  await link(A, P4); await waitSong(P4, 8000); const lb9 = (await yt(B)).loads.length, sy9 = await sync2(A, B, 6000), lb8 = (await yt(B)).loads; console.log('จ1 วัดก่อนเริ่ม: หลังคนขับเริ่มเล่นเพลงที่สี่แล้ว เครื่องผู้โดยสารยังโหลดเพิ่มอีก ' + (lb8.length - lb9) + ' ครั้ง รวม ' + lb8.length + ' ' + JSON.stringify(lb8.slice(-2)) + ' ตรงกัน ' + sy9.ok);/* B272-04: เพลงที่สี่ไปถึงเครื่องผู้โดยสารช้ากว่าเครื่องคนขับ ต้องรอให้ผู้โดยสารเล่นเพลงนั้นก่อนจึงอ่านจำนวนครั้งที่โหลดเป็นค่าตั้งต้น */ const nx3 = await rd(A, `(R.plNext(${J(P4)},0)||{}).v||""`); await adSet(A, nx3, { d: 5, m: 'a' }); const wA0 = await rd(A, 'R.PB.n'), lbE = (await yt(B)).loads.length, ad0 = (await yt(A)).ads;
  const inAd = await until(A, `(()=>{const i=window.YTSTUB.info();return !!i&&i.ad==='a'&&i.v===${J(nx3)}})()`, 20000); await sleep(2500); const midRow = mM(), midB = await yt(B), midPend = await rd(A, '!!(R.OW.pend&&R.OW.pend.auto)');
  const yE1 = await hr(A, async () => { await waitSong(nx3, 14000) }); const sE1 = await sync2(A, B, 8000), wA1 = await rd(A, 'R.PB.n'), ibE = await yt(B), ad1 = (await yt(A)).ads; await adSet(A, nx3, null);
  T('จ1 เครื่องคนขับเจอโฆษณาก่อนเพลงถัดไป (แบบรายงานว่ากำลังโหลด): ระหว่างโฆษณาแถวข้อมูลยังเป็นเพลงเดิม ไม่ถูกลบ ผู้โดยสารเงียบรอ ไม่โหลดอะไร โฆษณาจบ เพลงขึ้น ผู้โดยสารโหลดครั้งเดียวและท่อนตรงกับคนขับ เกมไม่พูดอะไร เขียนข้อมูลครั้งเดียว', nx3 === nextOf(P4) && inAd && midPend === true && !!midRow && midRow[1] === P4 && midB.loads.length === lbE && sE1.ok && sE1.v === nx3 && ibE.loads.length === lbE + 1 && wA1 - wA0 === 1 && ad1 === ad0 + 1 && sung(yE1).length === 0, { nx3, inAd, midPend, midRow: midRow && midRow[0], sE1, lb: [lbE, ibE.loads.length], writes: wA1 - wA0, yE1 });
  console.log('จ1 จำนวนครั้งที่ผู้โดยสารโหลด ก่อน ' + lbE + ' หลัง ' + ibE.loads.length);
  const nx4 = await rd(A, `(R.plNext(${J(nx3)},0)||{}).v||""`); await adSet(A, nx4, { d: 5, m: 'b1', end: 1 }); const pl0 = await rd(A, 'R.PL.n');
  const inAd2 = await until(A, `(()=>{const i=window.YTSTUB.info();return !!i&&i.ad==='b1'&&i.v===${J(nx4)}})()`, 22000), aft = await until(A, playingV(nx4) + `&&${RD}.OW.reN===1`, 12000); await sleep(1500); const ia2 = await yt(A), stE2 = await rd(A, '({v:R.OW.on?R.OW.on.v:"",d:R.OW.on?R.OW.on.d:-1,n:R.PL.n,pend:!!R.OW.pend})'), sE2 = await sync2(A, B, 12000), hE = await hist(A); await adSet(A, nx4, null);
  T('จ2 เครื่องคนขับเจอโฆษณาแบบรายงานว่ากำลังเล่นและจบแล้วรายงานสถานะจบ: สถานะจบของโฆษณาไม่ทำให้เกมข้ามเพลง เพลงเดิมขึ้นจากต้น ความยาวในแถวและในรายการแก้เป็นของเพลงจริง ผู้โดยสารตรงกับคนขับ', nx4 === nextOf(nx3) && inAd2 && aft && ia2.v === nx4 && ia2.t < 5 && stE2.v === nx4 && stE2.d === VIDS[nx4].d * 1000 && stE2.n === pl0 + 1 && !stE2.pend && sE2.ok && sE2.v === nx4 && hE.includes(nx4 + ':' + VIDS[nx4].d * 1000), { nx4, inAd2, aft, t: ia2.t, stE2, pl0, sE2, hE });
  await loopTog(A); await menu9(A); await pick(A, /^หยุดเพลง$/); await playMode(A);
  // ---------- ฉ ข่าว คู่มือ ตัวตรวจ ข้อมูล ----------
  const nw = await A.ev("(()=>{const L=NEWS.slice().sort((a,b)=>b.id-a.id),i0=L.findIndex(n=>n.gd==='r270'),N0=L[i0],up0=L.slice(0,i0).every(n=>{const m=/^r(\\d{3})/.exec(String(n.gd||''));return !!m&&+m[1]>270});return {top:up0?N0.gd:'',second:L[i0+1].gd,third:L[i0+2].gd,n:N0.b.length,ids:new Set(NEWS.map(n=>n.id)).size===NEWS.length,tt:window.__MW.sys.radio.TT270,g8:window.__MW.sys.radio.GD268.some(t=>t.indexOf('เล่นทุกเพลงที่เคยเปิด')>=0)}})()");
  await playMode(A); await A.ev('(window.__GOPEN.r270(),1)'); await sleep(300); const gm = await A.st(), gdx = await A.ev("window.__GDX.some(x=>x&&x[0]===window.__MW.sys.radio.TT270&&x[1].length===8)"); await playMode(A);
  T('ฉ1 ข่าวรอบ 270 อยู่ใน F5 เหนือข่าวรอบ 269 และ 268 ติดกัน มีแต่ข่าวรอบใหม่กว่าอยู่เหนือ (รอบ 272 แก้ข้อนี้) เลขข่าวไม่ซ้ำ คู่มือรอบ 270 เปิดได้และอยู่ในคู่มือ U และคู่มือรอบ 268 บรรทัดเล่นวนแก้ให้ตรงความจริงแล้ว', nw.top === 'r270' && nw.second === 'r269' && nw.third === 'r268' && nw.n === 4 && nw.ids && nw.g8 === true && gm.mode === 'menu' && gm.t === 'คู่มือ ' + nw.tt && gm.items.length === 9 && gdx, { nw, t: gm.t, n: gm.items && gm.items.length, gdx });
  const hA = await health(A), hB = await health(B), hC = await health(C);
  const errs = [A, B, C].map(Q => Q.errs(/ถอดรหัสเสียงค้างไว้มากเกินไป/)), bs = badSay(ALL); let rerr = 0; for (const Q of [A, B, C]) rerr += await rd(Q, 'R.R.err+R.NR.err');
  T('ฉ2 ตัวตรวจโลกปัจจุบัน (รวมกฎ rd_pl270 และ rd_news270) และ CHK ว่างทั้งสามเครื่อง ไม่มีข้อผิดพลาดในคอนโซล ระบบเพลงในรถไม่มีข้อผิดพลาดสะสม ไม่มีข้อความเสียตลอดการทดสอบ', hA.ok && hB.ok && hC.ok && errs.every(e => e.length === 0) && bs.length === 0 && rerr === 0, { A: hA.r.bad.concat(hA.c), B: hB.r.bad.concat(hB.c), C: hC.r.bad.concat(hC.c), errs: errs.map(e => e.slice(0, 3)), bs: bs.slice(0, 5), rerr });
  const rows = Object.keys(H.hub.getAt('mapchat/mwradio') || {}), pb = await rd(A, '({n:R.PB.n,full:R.PB.full,err:R.PB.err})'), pbB = await rd(B, 'R.PB.n'), pbC = await rd(C, 'R.PB.n'), plT = await rd(A, 'R.PL.n');
  console.log('ตัวนับของเครื่องเจ้าของรถตลอดชุดทดสอบ ' + J(pb) + ' ขึ้นเพลงถัดไปเอง ' + plT + ' ครั้ง');
  T('ฉ3 ข้อมูล: มีแต่เจ้าของรถที่เขียนแถวเพลง ผู้โดยสารและคนเดินเท้าไม่เขียนอะไร ตัวส่งไม่เคยเต็มงบและไม่มีข้อผิดพลาด (กฎเหล็กข้อ 13)', rows.every(k => k === ua) && pbB === 0 && pbC === 0 && pb.full === 0 && pb.err === 0 && pb.n >= plT, { rows: rows.length, pb, pbB, pbC, plT });
  const bad = done('เล่นวนทุกเพลง รอบ 270'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
