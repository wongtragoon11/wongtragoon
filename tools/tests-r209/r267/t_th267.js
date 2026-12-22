// รอบ 267 (ผู้บงการสั่ง 22 ธ.ค. 2569 17:28 อยากให้เกมมีเซิร์ฟเวอร์ไทย): ชุดทดสอบแบบผู้เล่นจริงของตัวเลือกเซิร์ฟเวอร์ เปิดเกมจริงหลายเครื่อง ต่อกับเซิร์ฟเวอร์ไทยตัวจริง (server/src) ที่ตรวจกฎฐานข้อมูลจริง (firebase.rules)
// ก ค่าเริ่มต้นไม่ใช้เซิร์ฟเวอร์ไทย เปิดปิดด้วย ?th=1 และ ?th=0   ข ใช้เซิร์ฟเวอร์ไทย: เห็นกัน เดิน แชท เซฟ ทางสำรอง REST   ค ฉีดความผิดพลาด ตัวตรวจจับ ตัวซ่อมแก้
// ง ล่มสั้นกลางเกมแล้วกลับมา ต่อเองไม่ถูกตัดออก   จ ล่มจนเกมตัดออก (กติกาเดิม 20 วินาที) เซิร์ฟเวอร์กลับมา เกมพากลับเองและยังใช้เซิร์ฟเวอร์ไทย
// ฉ เซิร์ฟเวอร์ไทยล่มจริง: ผู้เล่นใหม่ใช้ Firebase เอง เครื่องที่เล่นอยู่สลับไป Firebase เอง เครื่องที่เน็ตตัวเองหลุดไม่ถูกโหลดหน้าใหม่   ช สรุป ไม่มีข้อผิดพลาด ไม่มีคำขอของเกมที่ถูกกฎปฏิเสธ
// ใช้: node tools/tests-r209/r267/t_th267.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1) และโหมดเซิร์ฟเวอร์ไทยแบบตัวเลือกในเกมทำงานเอง (IPO_TH=2) คัดลอกตัวช่วยจาก r263/t_r263.js
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '2'; process.env.IPO_TH_OPT = '0';
const fs = require('fs'), os = require('os'), path = require('path');
const DBDIR = fs.mkdtempSync(path.join(os.tmpdir(), 'th267-')); process.env.IPO_TH_DB = path.join(DBDIR, 'game.db');
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, CTL = require('./thmode_ctl'), J = JSON.stringify;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/, NETERR = /WebSocket|th\.test|ERR_|Failed to load resource|net::/;
const GAME = 'https://game.test/index.html', NN = 'คนเดิมสองหกเจ็ด'; // ชื่อตัวละครของเครื่องทดสอบ (ไม่ใช่ข้อความของเกม)
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r267/t_th267.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}); const hub = H.hub;
  const until = async (f, ms) => { const t0 = Date.now(); for (;;) { let v = false; try { v = await f() } catch (e) { } if (v) return v; if (Date.now() - t0 > (ms || 8000)) return false; await sleep(200) } };
  const uid = P => P.page.evaluate(() => window.__FFB_AUTH.currentUser.uid), th = P => P.ev('HOOK.th267()'), names = P => P.ev("(HOOK.liveAll()||[]).map(q=>q&&q.n)");
  const chk = async P => (await P.chk()).filter(t => !ROAM.test(String(t))), errs = (P, net) => P.errors.filter(e => !/404|อสูรเดินเตร่/.test(e) && !(net && NETERR.test(e)));
  // ตัวตรวจต้องว่าง: รอให้เกมที่เพิ่งเปิดหรือเพิ่งฟื้นตัวนิ่งก่อน (กฎของโลกปัจจุบันมีเวลาผ่อนและตัวซ่อมของตัวเอง เช่นลำดับข่าว F5 ที่ซ่อมภายในไม่กี่วินาทีหลังเปิดเกม) ห้ามดูครั้งเดียวทันที (B267-04)
  const clean = (P, ms) => until(async () => (await chk(P)).length === 0, ms || 20000);
  const nav = async (P, url) => { await P.page.goto(url); await H.login(P, {}); await sleep(1500) };
  const play = P => P.ev("(mode='play',mn=null,1)");
  // คำขอของเกมที่เซิร์ฟเวอร์ปฏิเสธตามกฎ ไม่นับ 1 แบบที่เป็นพฤติกรรมเดิมของเกมกับกฎจริง: ตั้งคำสั่งลบแชทตอนหลุดทันทีหลังส่ง กฎจำกัดความถี่แชทจึงไม่รับ (เกมไม่สนผลอยู่แล้ว)
  const DN = []; const deny = () => { for (const d of H.th.denials.splice(0)) DN.push(d); return DN.filter(d => !/^od (worldchat|mapchat)\//.test(d.what)) };
  const halted = P => P.ev("(window.__HALTED?window.__HALTED.why:'')"), mark = P => P.page.evaluate(() => { window.mark267 = 1 }), gone = P => P.page.evaluate(() => !window.mark267).catch(() => false);
  const rejoin = async P => { await H.login(P, {}); await sleep(1500) };
  const thSave = u => { const v = H.th.store.get(['saves', u]); return v && typeof v.js === 'string' ? v : null }, fbSave = u => { const v = hub.getAt('saves/' + u); return v && typeof v.js === 'string' ? v : null };

  // ---------- ก ค่าเริ่มต้น และการเปิดปิดด้วยลิงก์ ----------
  const N = wrap(await H.client(NN, 'th267n@test.x', {})); const un = await uid(N);
  let s = await th(N); const okN = await until(() => !!fbSave(un), 25000);
  T('ก1 เปิดเกมตามปกติ (ไม่มี ?th=1) เกมใช้ Firebase ตามเดิม ไม่ลองเชื่อมเซิร์ฟเวอร์ไทย', s && s.set === true && s.on === false && s.err === '' && (await N.ev('window.__TH267.tried')) === 0, s);
  T('ก2 เซฟของเครื่องนี้ขึ้น Firebase ไม่มีอะไรไปเซิร์ฟเวอร์ไทย', okN && thSave(un) === null && H.th.status().conns === 0 && H.th.status().writes === 0, { okN, st: H.th.status() });
  await nav(N, GAME + '?th=1'); s = await th(N); const okN2 = await until(() => !!thSave(un), 25000);
  T('ก3 เปิดด้วย ?th=1 เครื่องนี้ย้ายไปใช้เซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ และเซฟขึ้นเซิร์ฟเวอร์ไทย', s.on === true && s.up === true && okN2 && (await N.ev('S.pname')) === NN, { s, okN2 });
  await nav(N, GAME); s = await th(N);
  T('ก4 เปิดครั้งถัดไปโดยไม่มี ?th=1 เครื่องนี้ยังใช้เซิร์ฟเวอร์ไทย (จำไว้ในเครื่อง)', s.on === true && s.up === true, s);
  await nav(N, GAME + '?th=0'); s = await th(N);
  T('ก5 เปิดด้วย ?th=0 กลับไปใช้ Firebase ตัวละครเดิมมาครบ ตัวตรวจว่าง', s.on === false && (await N.ev('S.pname')) === NN && (await N.ev("localStorage.getItem('ipo_th267')")) === null && (await clean(N)), { s, c: await chk(N) });

  // ตัวกดสลับเซิร์ฟเวอร์ในเมนู F6 (ผู้บงการสั่ง 23 ธ.ค. 2569 04:05)
  const openSw = async P => { await play(P); await P.focus(); await P.page.keyboard.press('F6'); await sleep(300); const it = await P.ev("mn&&mn.items?mn.items.map(x=>x&&x.t):[]"), ix = it.findIndex(t => /^เซิร์ฟเวอร์ไทย ทดลอง/.test(String(t))); if (ix < 0) return { it, ix }; await P.ev(`(mn.i=${ix},1)`); await P.page.keyboard.press('Enter'); await sleep(300); return { ix, n: it.length, sub: await P.ev("mode==='menu'&&mn&&mn.items?mn.items.map(x=>x&&x.t):[]") } };
  let sw = await openSw(N); await N.page.keyboard.press('Enter'); await sleep(400);
  T('ก6 เมนู F6 มีรายการสลับเซิร์ฟเวอร์รายการเดียว เปิดแล้วรายการแรกคือยกเลิก กดแล้วไม่มีอะไรเปลี่ยน', sw.ix > 0 && sw.sub.length === 2 && (/^ยกเลิก/.test(sw.sub[0]) && /ตอนนี้ใช้เซิร์ฟเวอร์เดิม$/.test(sw.sub[0])) && /^ลองเซิร์ฟเวอร์ไทย/.test(sw.sub[1]) && (await N.ev('mode')) === 'play' && (await N.ev("localStorage.getItem('ipo_th267')")) === null && (await th(N)).on === false, sw);
  sw = await openSw(N); await mark(N); await N.page.keyboard.press('ArrowDown'); await sleep(150); await N.page.keyboard.press('Enter'); let swGo = await until(() => gone(N), 15000); if (swGo) await rejoin(N); s = swGo ? await th(N) : null;
  T('ก7 เลือกลองเซิร์ฟเวอร์ไทยจากเมนู เกมโหลดใหม่เองและต่อเซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ ที่อยู่หน้าเกมไม่มีส่วนต่อท้าย', swGo === true && !!s && s.on === true && s.up === true && (await N.ev('S.pname')) === NN && (await N.page.evaluate(() => location.search)) === '', { swGo, s });
  sw = await openSw(N); await mark(N); await N.page.keyboard.press('ArrowDown'); await sleep(150); await N.page.keyboard.press('Enter'); swGo = await until(() => gone(N), 15000); if (swGo) await rejoin(N); s = swGo ? await th(N) : null;
  T('ก8 เลือกกลับเซิร์ฟเวอร์เดิมจากเมนูเดียวกัน เกมโหลดใหม่และกลับไปใช้ Firebase ตัวตรวจว่าง', (/^ยกเลิก/.test(sw.sub[0]) && /ตอนนี้ใช้เซิร์ฟเวอร์ไทย$/.test(sw.sub[0])) && /^กลับไปเซิร์ฟเวอร์เดิม/.test(sw.sub[1]) && swGo === true && !!s && s.on === false && (await N.ev("localStorage.getItem('ipo_th267')")) === null && (await clean(N)), { sw, swGo, s, c: await chk(N) });

  // ตัวกดสลับบนโทรศัพท์ แตะจริงด้วยนิ้วจำลอง (เช็คลิสต์ข้อ 34 เครื่องและวิธีแตะคัดลอกจาก r266/t_one266.js)
  const pctx = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const M = wrap(await H.client('เอ็มสองหกเจ็ด', 'th267m@test.x', { ctx: pctx })); const pg = M.page;
  const homeM = async () => { await M.ev("(()=>{try{if($('in')&&!$('in').hidden)endAsk()}catch(e){}mode='play';mn=null;walk=false;mobLog=false;mobGrp=null;try{render()}catch(e){}renderMob();return 1})()"); await sleep(250) };
  const mmM = () => pg.evaluate(() => [...document.querySelectorAll('#mobmain > *')].map(e => [e.tagName === 'BUTTON' ? 'B' : 'D', e.textContent, e.dataset.f || '']));
  const tapL = async b => { if (!(await b.count())) return null; const t = await b.textContent(); await b.tap({ timeout: 6000 }); await sleep(320); return t };
  const tapFM = f => tapL(pg.locator('#mob [data-f="' + f + '"]:visible').first()), tapM = re => tapL(pg.locator('#mob button:visible').filter({ hasText: re }).first());
  await homeM(); const gsM = (await mmM()).filter(x => /^g:/.test(x[2])).map(x => x[2]); let f6g = '';
  for (const g of gsM) { await homeM(); await tapFM(g); if ((await mmM()).some(x => x[2] === 'c:F6')) { f6g = g; break } }
  const f6 = f6g ? await tapFM('c:F6') : null, itM = (await mmM()).filter(x => x[0] === 'B' && /^เซิร์ฟเวอร์ไทย ทดลอง/.test(x[1]));
  await tapM(/^เซิร์ฟเวอร์ไทย ทดลอง/); const subM = (await mmM()).filter(x => x[0] === 'B').map(x => x[1]);
  T('ก9 โทรศัพท์ แตะจริง: เปิดตั้งค่าจากเมนูโทรศัพท์ได้ มีรายการสลับเซิร์ฟเวอร์รายการเดียว แตะแล้วมีให้เลือกยกเลิกกับลองเซิร์ฟเวอร์ไทย', !!f6g && !!f6 && itM.length === 1 && subM.filter(t => (/^ยกเลิก/.test(t) && /ตอนนี้ใช้เซิร์ฟเวอร์เดิม$/.test(t))).length === 1 && subM.filter(t => /^ลองเซิร์ฟเวอร์ไทย/.test(t)).length === 1, { f6g, f6, itM, subM });
  await mark(M); await tapM(/^ลองเซิร์ฟเวอร์ไทย/); const goM = await until(() => gone(M), 15000); if (goM) await rejoin(M); const sM = goM ? await th(M) : null;
  T('ก10 โทรศัพท์ แตะจริง: แตะลองเซิร์ฟเวอร์ไทย เกมโหลดใหม่เองและต่อเซิร์ฟเวอร์ไทย ตัวตรวจว่าง ไม่มีข้อผิดพลาด', goM === true && !!sM && sM.on === true && sM.up === true && (await clean(M)) && errs(M).length === 0, { goM, sM, c: goM ? await chk(M) : null, e: errs(M).slice(0, 3) });
  try { await pctx.close() } catch (e) { }

  // ---------- ข ใช้เซิร์ฟเวอร์ไทย 2 เครื่อง ----------
  const A = wrap(await H.client('เอสองหกเจ็ด', 'th267a@test.x', { url: GAME + '?th=1' })), B = wrap(await H.client('บีสองหกเจ็ด', 'th267b@test.x', { url: GAME + '?th=1' }));
  const ua = await uid(A), ub = await uid(B); const sa = await th(A), sb = await th(B);
  T('ข1 สองเครื่องเชื่อมเซิร์ฟเวอร์ไทยและยืนยันตัวได้', sa.on && sa.up && sb.on && sb.up && H.th.status().authed >= 2, { sa, sb, st: H.th.status() });
  const okS = await until(() => !!thSave(ua) && !!thSave(ub), 25000);
  T('ข2 เซฟของทั้งสองเครื่องอยู่ที่เซิร์ฟเวอร์ไทย (ลงดิสก์) ไม่ได้ไปที่ Firebase', okS && fbSave(ua) === null && fbSave(ub) === null && H.th.store.q.leaf(['saves', ua, 'sv']) !== null, { okS });
  const see = await until(async () => (await names(A)).includes('บีสองหกเจ็ด') && (await names(B)).includes('เอสองหกเจ็ด'), 25000);
  T('ข3 สองเครื่องเห็นกันในรายชื่อคนออนไลน์', see, { a: await names(A), b: await names(B) });
  await play(A); await play(B);
  await B.ev(`(()=>{const L=window.__RX267=[];let last='';window.__RX267T=setInterval(()=>{try{const v=(HOOK.liveAll()||[]).find(q=>q&&q.n==='เอสองหกเจ็ด');const s=v?v.x+','+v.y:'';if(s&&s!==last){L.push(Date.now());last=s}}catch(e){}},15);return 1})()`);
  await sleep(800); await B.ev('(window.__RX267.length=0,1)'); await A.ev("(S.f=DX.findIndex((v,i)=>v===0&&DY[i]===-1),1)");
  const t0 = Date.now(); for (let i = 0; i < 8; i++) { await A.page.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft'); await sleep(170) }
  await sleep(1200); const rx = await B.ev('window.__RX267.slice()');
  T('ข4 A ก้าวซ้ายขวา 8 ก้าวด้วยปุ่มจริง เครื่อง B เห็นขยับอย่างน้อย 6 ครั้ง ก้าวแรกถึงภายใน 0.45 วินาที', rx.length >= 6 && rx[0] - t0 <= 450, { n: rx.length, d: rx.length ? rx[0] - t0 : null });
  await play(A); await A.ev("(msg(1,'[โลก] คุณ: ทดสอบเซิร์ฟเวอร์ไทยสองหกเจ็ด ไปตลาดกันไหม'),1)");
  const gotB = await until(() => B.ev("(S.chat[1]||[]).some(t=>/ทดสอบเซิร์ฟเวอร์ไทยสองหกเจ็ด/.test(String(t)))"), 10000);
  T('ข5 A พูดในแชทโลก เครื่อง B ได้รับ', gotB, await B.ev("(S.chat[1]||[]).slice(-2)"));
  // ทางสำรอง REST ของเซฟ: ตัดช่องสดของ A แล้วสั่งบันทึก เซฟต้องไปถึงเซิร์ฟเวอร์ไทยทาง REST
  const sv0 = thSave(ua).sv, rest0 = H.th.status().rest; await A.ev("(window.__TH267.m.goOffline(),1)"); await sleep(600);
  const offA = await th(A); await A.ev("(()=>{try{S.fr196=S.fr196||{L:[],n:0};S.fr196.o=Date.now()}catch(e){}save();try{window.__CLOUD_FLUSH&&window.__CLOUD_FLUSH()}catch(e){}return 1})()");
  const okR = await until(() => { const v = thSave(ua); return v && v.sv > sv0 }, 75000); const rest1 = H.th.status().rest;
  T('ข6 ช่องสดของ A หลุด เซฟยังขึ้นเซิร์ฟเวอร์ไทยได้ผ่านทางสำรอง REST (ไม่ไปผิดเซิร์ฟเวอร์)', offA.up === false && okR && rest1 > rest0 && fbSave(ua) === null, { offA, okR, rest0, rest1, sv0, sv1: thSave(ua) && thSave(ua).sv });
  await A.ev("(window.__TH267.m.goOnline(),1)"); const backA = await until(async () => (await th(A)).up, 12000);
  T('ข7 ต่อช่องสดกลับได้ ตัวตรวจของทั้งสองเครื่องว่าง ไม่มีข้อผิดพลาด เซิร์ฟเวอร์ไม่ได้ปฏิเสธคำขอใดของเกม', backA && (await clean(A)) && (await clean(B)) && errs(A).length === 0 && errs(B).length === 0 && deny().length === 0 && H.th.rules.errs === 0, { backA, ca: await chk(A), cb: await chk(B), ea: errs(A).slice(0, 3), eb: errs(B).slice(0, 3), dn: deny().slice(0, 5), re: H.th.rules.lastErr });
  // เซฟก้อนใหญ่ต้องวิ่งเที่ยวเดียว (B267-01): บันทึกหนึ่งครั้ง เครื่องไม่โหลดเซฟเดิม ไม่ส่งเซฟเดิมกลับไปเทียบ และเซิร์ฟเวอร์ไม่ส่งเซฟย้อนกลับมา
  await sleep(1500); const q0 = H.th.status(), svB0 = thSave(ub).sv, mB0 = await B.ev('window.__TH267.m.thaiState()');
  await B.ev("(()=>{try{S.fr196=S.fr196||{L:[],n:0};S.fr196.o=Date.now()}catch(e){}save();try{window.__CLOUD_FLUSH&&window.__CLOUD_FLUSH()}catch(e){}return 1})()");
  const okB8 = await until(() => { const v = thSave(ub); return v && v.sv > svB0 }, 75000); await sleep(300); const q1 = H.th.status(), mB1 = await B.ev('window.__TH267.m.thaiState()');
  T('ข8 บันทึกเซฟหนึ่งครั้ง เซฟวิ่งขึ้นเซิร์ฟเวอร์เที่ยวเดียว ไม่โหลดเซฟเดิม ไม่ส่งเซฟเดิมกลับ เซิร์ฟเวอร์ไม่ส่งเซฟย้อนกลับ (เครื่องหยิบจากสำเนาตัวเอง)', okB8 && q1.tx === q0.tx && q1.casFull === q0.casFull && q1.same > q0.same && mB1.same > mB0.same && mB1.resync === 0, { okB8, tx: q1.tx - q0.tx, casFull: q1.casFull - q0.casFull, same: q1.same - q0.same, mB0: mB0.same, mB1: mB1.same, rs: mB1.resync });

  // ---------- ค ฉีดความผิดพลาด ----------
  let f = await A.ev("(()=>{const T=window.__TH267,b=T.base;T.base='https://wrong.example';return CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/รอบ 267/.test(String(t)))})()");
  const fixed1 = await until(() => A.ev("window.__TH267.base===window.__TH267.url"), 9000);
  T('ค1 ที่อยู่ทางสำรองของเซฟเพี้ยน ตัวตรวจแจ้ง ตัวซ่อมตั้งกลับเอง', f.some(t => /ที่อยู่ทางสำรองของเซฟไม่ตรง/.test(t)) && fixed1 === true, { f, fixed1 });
  f = await A.ev("(()=>{const T=window.__TH267;localStorage.removeItem('ipo_th267_skip');window.__TH267M=T.m;T.m={thaiState:()=>({up:false,downMs:95000,pending:0,reconnects:0})};return CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/รอบ 267/.test(String(t)))})()");
  const skip1 = await until(() => A.ev("+localStorage.getItem('ipo_th267_skip')>Date.now()+500000"), 9000);
  await A.ev("(()=>{const T=window.__TH267;T.m=window.__TH267M;localStorage.removeItem('ipo_th267_skip');return 1})()");
  T('ค2 จำลองเซิร์ฟเวอร์ไทยหลุดนาน ตัวตรวจแจ้งเมื่อเกิน 90 วินาที ตัวซ่อมจดให้ครั้งถัดไปใช้เซิร์ฟเวอร์สำรอง', f.some(t => /เซิร์ฟเวอร์ไทยหลุดนานเกิน 90 วินาที/.test(t)) && skip1 === true, { f, skip1 });
  f = await A.ev("(()=>{const T=window.__TH267,w=T.want;delete T.want;const r=CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/รอบ 267/.test(String(t)));T.want=w;return r})()");
  await sleep(3500);
  T('ค3 ตัวเลือกเซิร์ฟเวอร์เสีย ตัวตรวจแจ้ง คืนแล้วตัวตรวจว่าง', f.some(t => /ตัวเลือกเซิร์ฟเวอร์หาย/.test(t)) && (await clean(A)) && (await A.dgh()).filter(t => /รอบ 267/.test(String(t))).length === 0, { f, c: await chk(A) });

  // ---------- ง ล่มสั้นกลางเกม (ไม่ถึง 20 วินาที) ----------
  const svA = thSave(ua).sv; await CTL.down(H);
  const dnA = await until(async () => !(await th(A)).up && !(await th(B)).up, 8000);
  await sleep(5000); await CTL.up(H);
  const upA = await until(async () => (await th(A)).up && (await th(B)).up, 15000);
  T('ง1 เซิร์ฟเวอร์ไทยล่ม 10 วินาทีแล้วกลับมา ทั้งสองเครื่องรู้ว่าหลุดและต่อกลับเอง ไม่ถูกตัดออกจากเกม เซฟบนดิสก์อยู่ครบ', dnA && upA && (await halted(A)) === '' && (await halted(B)) === '' && !!thSave(ua) && thSave(ua).sv >= svA && !!thSave(ub), { dnA, upA, ha: await halted(A), a: await th(A), sv: thSave(ua) && thSave(ua).sv, svA });
  await play(A); for (let i = 0; i < 4; i++) { await A.page.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft'); await sleep(200) }
  await play(B); for (let i = 0; i < 4; i++) { await B.page.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft'); await sleep(200) }
  const see2 = await until(async () => (await names(A)).includes('บีสองหกเจ็ด') && (await names(B)).includes('เอสองหกเจ็ด'), 40000);
  await sleep(1600); await A.ev("(msg(1,'[โลก] คุณ: กลับมาแล้วสองหกเจ็ด'),1)"); const gotB2 = await until(() => B.ev("(S.chat[1]||[]).some(t=>/กลับมาแล้วสองหกเจ็ด/.test(String(t)))"), 12000);
  T('ง2 หลังกลับมา สองเครื่องเห็นกันอีกครั้ง แชทถึงกัน', see2 && gotB2 === true, { a: await names(A), b: await names(B), gotB2 });
  // เซฟที่ส่งไม่ได้ระหว่างล่ม เกมฝากไว้ที่ Firestore ก่อนตามกติกาเดิม (ตัวตรวจแจ้งไว้จนกว่าจะส่งเข้าเซิร์ฟเวอร์หลักได้อีกครั้ง): สั่งบันทึกแล้วต้องขึ้นเซิร์ฟเวอร์ไทยได้เองและตัวตรวจกลับมาว่าง
  const svA2 = thSave(ua).sv, FL = "(()=>{try{S.fr196=S.fr196||{L:[],n:0};S.fr196.o=Date.now()}catch(e){}save();try{window.__CLOUD_FLUSH&&window.__CLOUD_FLUSH()}catch(e){}return 1})()"; await A.ev(FL); await B.ev(FL);
  const okA3s = await until(() => thSave(ua).sv > svA2, 75000), clean3 = (await clean(A, 75000)) && (await clean(B, 75000));
  T('ง3 หลังกลับมา เซฟขึ้นเซิร์ฟเวอร์ไทยได้อีก ตัวตรวจของทั้งสองเครื่องว่าง เซิร์ฟเวอร์ไม่ได้ปฏิเสธคำขอใดของเกม', okA3s && clean3 && deny().length === 0 && H.th.rules.errs === 0, { okA3s, ca: await chk(A), cb: await chk(B), dn: deny().slice(0, 5) });

  // ---------- จ ล่มจนเกมตัดออก แล้วเซิร์ฟเวอร์กลับมา ----------
  const pn = await A.ev('S.pname'); await mark(A); await mark(B); const m5 = await A.mark(); await CTL.down(H); const tDown = Date.now();
  const hA = await until(async () => (await halted(A)) === 'net', 40000), tHalt = Date.now() - tDown, yA = (await A.says(m5)).map(String);
  T('จ1 เซิร์ฟเวอร์ไทยล่มเกิน 20 วินาที เกมตัดผู้เล่นออกไว้ก่อนตามกติกาเดิม (ไม่ให้เล่นแบบไม่ถูกบันทึก) และบอกผู้เล่น', hA === true && tHalt >= 18000 && yA.some(t => /^อินเทอร์เน็ตหลุด หรือเชื่อมต่อเซิร์ฟเวอร์ไม่ได้นานเกิน 20 วินาที/.test(t)), { hA, tHalt, y: yA.slice(-2) });
  await CTL.up(H); const backA2 = await until(() => gone(A), 30000), tBack = Date.now() - tDown; if (backA2) await rejoin(A);
  const sA2 = backA2 ? await th(A) : null;
  T('จ2 เซิร์ฟเวอร์ไทยกลับมา เกมพากลับเข้าเกมเอง ยังใช้เซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ ตัวตรวจว่าง', backA2 === true && !!sA2 && sA2.on && sA2.up && (await A.ev('S.pname')) === pn && (await halted(A)) === '' && (await clean(A)), { backA2, tBack, sA2, c: backA2 ? await chk(A) : null });
  const backB = await until(() => gone(B), 30000); if (backB) await rejoin(B); const sB2 = backB ? await th(B) : null;
  T('จ3 เครื่อง B กลับเข้าเกมเองเช่นกัน ยังใช้เซิร์ฟเวอร์ไทย ตัวตรวจว่าง', backB === true && !!sB2 && sB2.on && sB2.up && (await halted(B)) === '' && (await clean(B)), { backB, sB2, c: backB ? await chk(B) : null });
  const see3 = await until(async () => (await names(A)).includes('บีสองหกเจ็ด') && (await names(B)).includes('เอสองหกเจ็ด'), 40000);
  T('จ4 หลังกลับเข้าเกม สองเครื่องเห็นกันอีกครั้ง เซิร์ฟเวอร์ไม่ได้ปฏิเสธคำขอใดของเกม', see3 && deny().length === 0 && H.th.rules.errs === 0, { a: await names(A), b: await names(B), dn: deny().slice(0, 5) });

  // ---------- ฉ เซิร์ฟเวอร์ไทยล่มจริง ----------
  await B.page.route(/net267=/, r => r.abort('internetdisconnected')); // เครื่อง B: จำลองอินเทอร์เน็ตของผู้เล่นเองหลุด (เปิดหน้าเว็บเกมไม่ได้)
  await A.ev("(localStorage.removeItem('ipo_th267_skip'),1)"); await mark(A); await mark(B); const e0 = A.errors.length; await CTL.down(H); const tDn2 = Date.now();
  const D = wrap(await H.client('ดีสองหกเจ็ด', 'th267d@test.x', { url: GAME + '?th=1' })); const ud = await uid(D), sd = await th(D);
  const okD = await until(() => !!fbSave(ud), 25000);
  T('ฉ1 เซิร์ฟเวอร์ไทยล่ม ผู้เล่นใหม่เปิดเกมด้วย ?th=1 เกมใช้ Firebase เอง เข้าเล่นได้ เซฟขึ้น Firebase', sd.set && sd.on === false && sd.err !== '' && okD && (await D.ev('window.__TH267.tried')) > 0, { sd, okD });
  T('ฉ2 จดไว้ว่าไม่ต้องลองเซิร์ฟเวอร์ไทยอีก 10 นาที ตัวตรวจว่าง ไม่มีข้อผิดพลาดอื่นนอกจากเชื่อมเซิร์ฟเวอร์ไทยไม่ได้', (await D.ev("+localStorage.getItem('ipo_th267_skip')>Date.now()+500000")) === true && (await clean(D)) && errs(D, true).length === 0, { c: await chk(D), e: errs(D, true).slice(0, 3) });
  const swGone = await until(() => gone(A), 90000); if (swGone) await rejoin(A);
  const sA3 = swGone ? await th(A) : null, swA = swGone ? await A.ev('HOOK.sw267()') : null, pv = String((swA && swA.prev) || '').split('|'), tSw = (+pv[0] || 0) - tDn2;
  T('ฉ3 เครื่อง A ที่เล่นอยู่: เซิร์ฟเวอร์ไทยล่มจริง (หน้าเว็บเกมเปิดได้ เซิร์ฟเวอร์ไทยไม่ตอบ) เกมพากลับเข้าเกมบน Firebase เองภายใน 75 วินาที ไม่ต้องกดอะไร', swGone === true && tSw >= 28000 && tSw <= 75000 && pv[1] === 'w1t0' && !!sA3 && sA3.on === false && (await A.ev('window.__TH267.tried')) === 0, { swGone, tSw, swA, sA3 });
  const okA3 = await until(() => !!fbSave(ua), 30000);
  T('ฉ4 หลังสลับ ตัวละครเดิมของ A มาครบ ไม่ถูกตัดออก เซฟขึ้น Firebase ตัวตรวจว่าง', swGone && (await A.ev('S.pname')) === pn && (await halted(A)) === '' && okA3 && (await clean(A)) && A.errors.slice(e0).filter(e => !/404|อสูรเดินเตร่/.test(e) && !NETERR.test(e)).length === 0, { okA3, c: swGone ? await chk(A) : null, e: A.errors.slice(e0).filter(e => !NETERR.test(e)).slice(0, 3) });
  const swB = await B.ev('HOOK.sw267()').catch(() => null);
  T('ฉ5 เครื่อง B ที่อินเทอร์เน็ตตัวเองหลุด: เกมไม่โหลดหน้าใหม่ (กันหน้าเกมหาย) ยังอยู่หน้าหยุดเกมตามกติกาเดิม', (await gone(B)) === false && (await halted(B)) === 'net' && !!swB && swB.done === 0 && swB.n >= 1 && swB.last === 'w0t0', { g: await gone(B), h: await halted(B), swB });

  // ---------- ช สรุป ----------
  T('ช1 เครื่องที่ไม่ได้ใช้เซิร์ฟเวอร์ไทยไม่มีข้อผิดพลาดตลอดการทดสอบ ตัวประเมินกฎของเซิร์ฟเวอร์ไม่มีข้อผิดพลาดภายใน', errs(N).length === 0 && (await clean(N)) && H.th.rules.errs === 0, { n: errs(N).slice(0, 3), c: await chk(N) });
  await H.close(); try { fs.rmSync(DBDIR, { recursive: true, force: true }) } catch (e) { }
  process.exit(done('รอบ 267 ตัวเลือกเซิร์ฟเวอร์ไทย แบบผู้เล่นจริง 5 เครื่อง 34 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
