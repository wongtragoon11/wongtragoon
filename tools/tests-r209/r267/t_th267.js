// รอบ 267 (ผู้บงการสั่ง 22 ธ.ค. 2569 17:28 อยากให้เกมมีเซิร์ฟเวอร์ไทย): ชุดทดสอบแบบผู้เล่นจริงของตัวเลือกเซิร์ฟเวอร์ เปิดเกมจริงหลายเครื่อง ต่อกับเซิร์ฟเวอร์ไทยตัวจริง (server/src) ที่ตรวจกฎฐานข้อมูลจริง (firebase.rules)
// ขั้นที่ 3 ส่วนที่ 2ค (ผู้บงการสั่ง 23 ธ.ค. 2569 10:27 ทุกคนใช้เซิร์ฟเวอร์ไทย เซิร์ฟเวอร์ไทยล่มให้เกมหยุดรอแล้วกลับเข้าเกมเอง ไม่เด้งกลับ Firebase)
// ก ทุกเครื่องใช้เซิร์ฟเวอร์ไทยเอง ไม่มีลิงก์และไม่มีตัวกดสลับ ไม่มีอะไรไป Firebase   ข ใช้เซิร์ฟเวอร์ไทย 2 เครื่อง: เห็นกัน เดิน แชท เซฟ ทางสำรอง REST   ค ฉีดความผิดพลาด ตัวตรวจและตัวซ่อม
// ง ล่มสั้นกลางเกมแล้วกลับมา ต่อเองไม่ถูกตัดออก   จ ล่มจนเกมตัดออก (กติกาเดิม 20 วินาที) เซิร์ฟเวอร์กลับมาแล้วเกมพากลับเข้าเกมเอง
// ฉ เซิร์ฟเวอร์ไทยล่มนาน: เครื่องที่เปิดเกมใหม่รออยู่ที่หน้าเข้าสู่ระบบ เครื่องที่เล่นอยู่รออยู่ที่หน้าตัดออก ไม่มีเครื่องไหนไป Firebase เซิร์ฟเวอร์กลับมาแล้วทุกเครื่องเข้าเกมเอง เครื่องที่อินเทอร์เน็ตตัวเองหลุดก็เช่นกัน
// ใช้: node tools/tests-r209/r267/t_th267.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1) และโหมดเซิร์ฟเวอร์ไทยแบบตัวเลือกในเกมทำงานเอง (IPO_TH=2) คัดลอกตัวช่วยจาก r263/t_r263.js
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '2'; process.env.IPO_TH_OPT = '0';
const fs = require('fs'), os = require('os'), path = require('path');
const DBDIR = fs.mkdtempSync(path.join(os.tmpdir(), 'th267-')); process.env.IPO_TH_DB = path.join(DBDIR, 'game.db');
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, CTL = require('./thmode_ctl'), TH = require('./thmode'), { formFill } = require('../ffb/harness'), J = JSON.stringify;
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
  // ฐานข้อมูลจำลองของ Firebase ต้องว่างตลอดการทดสอบ (โหมด 2 ไม่ต่อสายข้าม): ไม่มีการเขียนแม้ครั้งเดียว ทั้งทางช่องสดและทาง REST
  const fbClean = () => hub.writes === 0 && Object.keys(hub.root || {}).length === 0;
  // หน้าเข้าสู่ระบบก่อนเกมเริ่ม (ตัวช่วยทดสอบในเกมยังไม่มี อ่านจากหน้าเว็บตรงๆ แบบที่ตัวอ่านหน้าจอเห็น)
  const lmsg = P => P.page.evaluate(() => { const e = document.querySelector('#lmsg'), L = document.querySelector('#login'), a = document.querySelector('#app'); return { t: e ? String(e.textContent) : '', login: !!L && !L.hidden, app: !!a && !a.hidden } }).catch(() => ({ t: '', login: false, app: false }));
  const gok = P => P.page.evaluate(() => { try { return !!(window.__T && window.__T.ev("typeof PV9!=='undefined'?PV9.__GAME_OK:window.__GAME_OK")) } catch (e) { return false } }).catch(() => false);
  const form = async (P, name, mail, btn) => { await formFill(P.page, name, mail, 'pass1234', 'm'); await P.page.click(btn) }; // ตัวกรอกแบบฟอร์มตัวเดียวกับตัวช่วยเข้าสู่ระบบ รอให้ตัวเริ่มของหน้าจบก่อน (B267-14)
  const thSave = u => { const v = H.th.store.get(['saves', u]); return v && typeof v.js === 'string' ? v : null }, fbSave = u => { const v = hub.getAt('saves/' + u); return v && typeof v.js === 'string' ? v : null };

  // ---------- ก ทุกเครื่องใช้เซิร์ฟเวอร์ไทย ไม่มีทางกลับไป Firebase ----------
  const N = wrap(await H.client(NN, 'th267n@test.x', {})); const un = await uid(N);
  let s = await th(N); const okN = await until(() => !!thSave(un), 25000);
  T('ก1 เปิดเกมตามปกติ (ไม่มีลิงก์พิเศษ) เกมใช้เซิร์ฟเวอร์ไทยเอง เข้าเกมได้', !!s && s.set === true && s.on === true && s.up === true && s.err === '' && (await N.ev('window.__TH267.tried')) > 0 && (await N.ev('S.pname')) === NN, s);
  T('ก2 เซฟของเครื่องนี้ขึ้นเซิร์ฟเวอร์ไทย ไม่มีอะไรถูกเขียนลง Firebase', okN && fbSave(un) === null && fbClean() && H.th.status().writes > 0, { okN, w: hub.writes, k: Object.keys(hub.root || {}) });
  const svN0 = okN ? thSave(un).sv : -1; await nav(N, GAME); s = await th(N);
  T('ก3 เปิดเกมครั้งถัดไป ยังใช้เซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ เซฟบนเซิร์ฟเวอร์ไม่ย้อน', s.on === true && s.up === true && (await N.ev('S.pname')) === NN && !!thSave(un) && thSave(un).sv >= svN0 && fbClean(), { s, svN0, sv: thSave(un) && thSave(un).sv });
  await N.ev("(localStorage.setItem('ipo_th267_skip',String(Date.now()+600000)),localStorage.setItem('ipo_th267','1'),1)"); await nav(N, GAME + '?th=0'); s = await th(N);
  T('ก4 เปิดด้วย ?th=0 และมีค่าของรุ่นทดลองค้างในเครื่อง (ค่าข้ามเซิร์ฟเวอร์ไทย) เกมยังใช้เซิร์ฟเวอร์ไทย ค่าค้างถูกลบ ตัวตรวจว่าง', s.on === true && s.up === true && (await N.ev('S.pname')) === NN && (await N.ev("localStorage.getItem('ipo_th267_skip')")) === null && (await N.ev("localStorage.getItem('ipo_th267')")) === null && fbClean() && (await clean(N)), { s, c: await chk(N) });
  // เมนู F6 ไม่มีรายการสลับเซิร์ฟเวอร์แล้ว (รุ่นทดลอง 23 ธ.ค. 2569 04:05 มี ส่วนที่ 2ค เอาออก)
  await play(N); await N.focus(); await N.page.keyboard.press('F6'); await sleep(300); const it6 = await N.ev("mn&&mn.items?mn.items.map(x=>x&&x.t):[]"); await N.page.keyboard.press('Escape'); await sleep(250); await play(N);
  T('ก5 เมนู F6 เปิดได้ตามเดิม ไม่มีรายการสลับเซิร์ฟเวอร์ และเกมไม่มีคำสั่งสลับเซิร์ฟเวอร์เหลืออยู่', it6.length >= 5 && it6.filter(t => /เซิร์ฟเวอร์/.test(String(t))).length === 0 && (await N.ev('typeof A.th267')) === 'undefined' && (await N.ev('typeof HOOK.sw267')) === 'undefined', it6);

  // โทรศัพท์ แตะจริงด้วยนิ้วจำลอง (เช็คลิสต์ข้อ 34 เครื่องและวิธีแตะคัดลอกจาก r266/t_one266.js)
  const pctx = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const M = wrap(await H.client('เอ็มสองหกเจ็ด', 'th267m@test.x', { ctx: pctx })); const pg = M.page;
  const homeM = async () => { await M.ev("(()=>{try{if($('in')&&!$('in').hidden)endAsk()}catch(e){}mode='play';mn=null;walk=false;mobLog=false;mobGrp=null;try{render()}catch(e){}renderMob();return 1})()"); await sleep(250) };
  const mmM = () => pg.evaluate(() => [...document.querySelectorAll('#mobmain > *')].map(e => [e.tagName === 'BUTTON' ? 'B' : 'D', e.textContent, e.dataset.f || '']));
  const tapL = async b => { if (!(await b.count())) return null; const t = await b.textContent(); await b.tap({ timeout: 6000 }); await sleep(320); return t };
  const tapFM = f => tapL(pg.locator('#mob [data-f="' + f + '"]:visible').first());
  await homeM(); const gsM = (await mmM()).filter(x => /^g:/.test(x[2])).map(x => x[2]); let f6g = '';
  for (const g of gsM) { await homeM(); await tapFM(g); if ((await mmM()).some(x => x[2] === 'c:F6')) { f6g = g; break } }
  const f6 = f6g ? await tapFM('c:F6') : null, itM = (await mmM()).filter(x => x[0] === 'B').map(x => x[1]), sM = await th(M); await homeM();
  T('ก6 โทรศัพท์ แตะจริง: เปิดตั้งค่าจากเมนูโทรศัพท์ได้ ไม่มีรายการสลับเซิร์ฟเวอร์ เครื่องนี้ใช้เซิร์ฟเวอร์ไทย ตัวตรวจว่าง ไม่มีข้อผิดพลาด', !!f6g && !!f6 && itM.length >= 5 && itM.filter(t => /เซิร์ฟเวอร์/.test(String(t))).length === 0 && sM.on === true && sM.up === true && (await clean(M)) && errs(M).length === 0, { f6g, f6, itM: itM.slice(0, 30), sM, c: await chk(M), e: errs(M).slice(0, 3) });
  try { await pctx.close() } catch (e) { }

  // ---------- ข ใช้เซิร์ฟเวอร์ไทย 2 เครื่อง ----------
  const A = wrap(await H.client('เอสองหกเจ็ด', 'th267a@test.x', {})), B = wrap(await H.client('บีสองหกเจ็ด', 'th267b@test.x', {}));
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
  f = await A.ev("(()=>{const T=window.__TH267;window.__TH267M=T.m;T.m={thaiState:()=>({up:false,downMs:95000,pending:0,reconnects:0})};return CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/รอบ 267/.test(String(t)))})()");
  await sleep(9000); const skip1 = await A.ev("localStorage.getItem('ipo_th267_skip')"), hal1 = await halted(A);
  await A.ev("(()=>{const T=window.__TH267;T.m=window.__TH267M;return 1})()"); const on1 = await th(A);
  T('ค2 จำลองเซิร์ฟเวอร์ไทยหลุดนาน ตัวตรวจแจ้งเมื่อเกิน 90 วินาที ไม่มีตัวไหนจดให้ข้ามเซิร์ฟเวอร์ไทย เครื่องยังใช้เซิร์ฟเวอร์ไทย', f.some(t => /เซิร์ฟเวอร์ไทยหลุดนานเกิน 90 วินาที/.test(t)) && skip1 === null && hal1 === '' && on1.on === true && on1.up === true, { f, skip1, hal1, on1 });
  f = await A.ev("(()=>{const T=window.__TH267,w=T.want;delete T.want;const r=CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/รอบ 267/.test(String(t)));T.want=w;return r})()");
  await sleep(3500);
  T('ค3 ตัวเลือกเซิร์ฟเวอร์เสีย ตัวตรวจแจ้ง คืนแล้วตัวตรวจว่าง', f.some(t => /ตัวเลือกเซิร์ฟเวอร์หาย/.test(t)) && (await clean(A)) && (await A.dgh()).filter(t => /รอบ 267/.test(String(t))).length === 0, { f, c: await chk(A) });

  // สภาพที่ไม่ควรเกิด: เกมเปิดอยู่แต่ตัวเลือกบอกว่าไม่ได้ใช้เซิร์ฟเวอร์ไทย ตัวตรวจต้องแจ้ง ตัวซ่อมต้องตัดออก แล้วเกมเข้าใหม่เองและกลับมาใช้เซิร์ฟเวอร์ไทย (ใช้เครื่อง N ไม่กวนเครื่อง A กับ B)
  await mark(N); const fN = await N.ev("(()=>{window.__TH267.on=false;return CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/รอบ 267/.test(String(t)))})()");
  const hN = await until(async () => (await halted(N)) === 'net', 15000), goneN = await until(() => gone(N), 30000); if (goneN) await rejoin(N); const sN = goneN ? await th(N) : null;
  T('ค4 เกมเปิดอยู่แต่ไม่ได้ใช้เซิร์ฟเวอร์ไทย ตัวตรวจแจ้ง ตัวซ่อมตัดออกไม่ให้เล่นต่อ เกมเข้าใหม่เองและกลับมาใช้เซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ ตัวตรวจว่าง', fN.some(t => /เกมเปิดอยู่แต่ไม่ได้ใช้เซิร์ฟเวอร์ไทย/.test(t)) && hN === true && goneN === true && !!sN && sN.on === true && sN.up === true && (await N.ev('S.pname')) === NN && (await halted(N)) === '' && (await clean(N)) && fbClean(), { fN, hN, goneN, sN, c: goneN ? await chk(N) : null });
  const eN = errs(N, true).filter(e => !/เกมเปิดอยู่แต่ไม่ได้ใช้เซิร์ฟเวอร์ไทย|แท็บที่ถูกแทนที่ยังฟังตำแหน่งอยู่/.test(e)); /* รอบ 335 (B335-09): เครื่อง N ถูกตัดออกในข้อ ค4 จึงมีข้อความชั่วขณะแบบ B267-13 ได้ด้วย */ try { await N.page.close() } catch (e) { } // ข้อความของตัวตรวจที่ข้อ ค4 ตั้งใจให้แจ้งไม่นับ // เครื่อง N จบงานแล้ว ปิดหน้า เครื่องที่อยู่ต่อในช่วงเซิร์ฟเวอร์ล่มมีแต่เครื่องที่ข้อทดสอบดูอยู่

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
  const pn = await A.ev('S.pname'), pnB = await B.ev('S.pname'); await mark(A); await mark(B); const m5 = await A.mark(); await CTL.down(H); const tDown = Date.now();
  const hA = await until(async () => (await halted(A)) === 'net', 40000), tHalt = Date.now() - tDown, yA = (await A.says(m5)).map(String);
  // B267-10: ต้องรอให้เครื่อง B ถูกตัดออกด้วยก่อนเปิดเซิร์ฟเวอร์คืน แต่ละเครื่องเริ่มนับ 20 วินาทีของตัวเองห่างกันได้ถึงราว 1 วินาที (ตัวตรวจเดินทุก 1 วินาที) ถ้าเปิดเซิร์ฟเวอร์คืนทันทีที่ A ถูกตัด เครื่อง B อาจต่อกลับได้ก่อนครบ 20 วินาทีของตัวเอง เกมจึงไม่ตัด B (ถูกต้อง) แล้วข้อ จ3 ที่รอให้ B โหลดหน้าใหม่ก็ตก (วัดได้ 1 ใน 8 ครั้ง)
  const hB = await until(async () => (await halted(B)) === 'net', 15000), tHaltB = Date.now() - tDown;
  T('จ1 เซิร์ฟเวอร์ไทยล่มเกิน 20 วินาที เกมตัดผู้เล่นทั้งสองเครื่องออกไว้ก่อนตามกติกาเดิม (ไม่ให้เล่นแบบไม่ถูกบันทึก) และบอกผู้เล่น', hA === true && hB === true && tHalt >= 18000 && tHaltB >= 18000 && yA.some(t => /^อินเทอร์เน็ตหลุด หรือเชื่อมต่อเซิร์ฟเวอร์ไม่ได้นานเกิน 20 วินาที/.test(t)), { hA, hB, tHalt, tHaltB, y: yA.slice(-2) });
  await CTL.up(H); const backA2 = await until(() => gone(A), 30000), tBack = Date.now() - tDown; if (backA2) await rejoin(A);
  const sA2 = backA2 ? await th(A) : null;
  T('จ2 เซิร์ฟเวอร์ไทยกลับมา เกมพากลับเข้าเกมเอง ยังใช้เซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ ตัวตรวจว่าง', backA2 === true && !!sA2 && sA2.on && sA2.up && (await A.ev('S.pname')) === pn && (await halted(A)) === '' && (await clean(A)), { backA2, tBack, sA2, c: backA2 ? await chk(A) : null });
  const backB = await until(() => gone(B), 30000); if (backB) await rejoin(B); const sB2 = backB ? await th(B) : null;
  T('จ3 เครื่อง B กลับเข้าเกมเองเช่นกัน ยังใช้เซิร์ฟเวอร์ไทย ตัวตรวจว่าง', backB === true && !!sB2 && sB2.on && sB2.up && (await halted(B)) === '' && (await clean(B)), { backB, sB2, c: backB ? await chk(B) : null });
  const see3 = await until(async () => (await names(A)).includes('บีสองหกเจ็ด') && (await names(B)).includes('เอสองหกเจ็ด'), 40000);
  T('จ4 หลังกลับเข้าเกม สองเครื่องเห็นกันอีกครั้ง เซิร์ฟเวอร์ไม่ได้ปฏิเสธคำขอใดของเกม ไม่มีอะไรไป Firebase', see3 && deny().length === 0 && H.th.rules.errs === 0 && fbClean(), { a: await names(A), b: await names(B), dn: deny().slice(0, 5) });

  // ---------- ฉ เซิร์ฟเวอร์ไทยล่มนาน: ทุกเครื่องหยุดรอ ไม่มีเครื่องไหนไป Firebase แล้วเข้าเกมเองเมื่อเซิร์ฟเวอร์กลับมา ----------
  await mark(A); await mark(B); const e0 = A.errors.length, eb0 = B.errors.length; await CTL.down(H); const tDn2 = Date.now();
  // เครื่อง D: ผู้เล่นใหม่เปิดเกมตอนเซิร์ฟเวอร์ล่ม (กรอกแบบฟอร์มเองแบบผู้เล่น ไม่ใช้ตัวช่วยเข้าสู่ระบบ เพราะตัวช่วยจะกดปุ่มซ้ำเมื่อเห็นแบบฟอร์ม)
  const D = wrap(await H.client('ดีสองหกเจ็ด', 'th267d@test.x', { login: false })); await form(D, 'ดีสองหกเจ็ด', 'th267d@test.x', '#l_new'); const tClk = Date.now();
  // เครื่อง E: เปิดเกมตอนเซิร์ฟเวอร์ล่มเหมือนกัน ใช้ทดสอบการเข้าสู่ระบบด้วยอีกบัญชีระหว่างรอ
  const E = wrap(await H.client('อีสองหกเจ็ด', 'th267e@test.x', { login: false })); await form(E, 'อีสองหกเจ็ด', 'th267e@test.x', '#l_new');
  const w1 = await until(async () => /^เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ เกมกำลังลองใหม่ให้เอง/.test((await lmsg(D)).t), 30000), tW1 = Date.now() - tClk, st1 = await lmsg(D);
  T('ฉ1 เซิร์ฟเวอร์ไทยล่ม ผู้เล่นใหม่เปิดเกม: ไม่เข้าเกมและไม่ไปใช้ Firebase รออยู่ที่หน้าเข้าสู่ระบบ เกมบอกภายใน 15 วินาทีว่ากำลังลองใหม่ให้เอง', w1 === true && tW1 <= 15000 && st1.login === true && st1.app === false && (await gok(D)) === false && fbClean(), { w1, tW1, st1 });
  await D.page.click('#l_in'); const w2 = await until(async () => /^กำลังเข้าสู่ระบบอยู่/.test((await lmsg(D)).t), 8000);
  // ระหว่างรอ มีคนเข้าสู่ระบบด้วยอีกบัญชีในหน้าเดียวกัน (เครื่อง E) การเริ่มเกมที่ค้างอยู่เป็นของบัญชีเดิม เกมต้องโหลดหน้าใหม่ ไม่เริ่มเกมปนบัญชี
  const wE = await until(async () => /^เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ เกมกำลังลองใหม่ให้เอง/.test((await lmsg(E)).t), 30000); await mark(E); await form(E, NN, 'th267n@test.x', '#l_in');
  const goneE = await until(() => gone(E), 20000); await sleep(2500); const stE = await lmsg(E);
  T('ฉ2 ระหว่างรอ เข้าสู่ระบบด้วยอีกบัญชีในหน้าเดียวกัน เกมโหลดหน้าใหม่เอง ไม่เริ่มเกมปนบัญชี กลับมาที่หน้าเข้าสู่ระบบ', wE === true && goneE === true && stE.login === true && stE.app === false && (await gok(E)) === false && fbClean(), { wE, goneE, stE });
  try { await E.page.close() } catch (e) { }
  const w3 = await until(async () => { const t = (await lmsg(D)).t; return /^ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ รอมาแล้ว /.test(t) && / เกมยังลองใหม่ให้เอง รหัสปัญหา th/.test(t) }, 50000), st3 = await lmsg(D);
  T('ฉ3 ระหว่างรอ กดเข้าสู่ระบบซ้ำได้คำตอบว่ากำลังเข้าสู่ระบบอยู่ (ไม่เริ่มเกมซ้อน) รอเกิน 30 วินาทีเกมบอกซ้ำว่ายังลองใหม่ให้เอง ยังไม่เข้าเกม ไม่มีอะไรไป Firebase', w2 === true && w3 === true && st3.login === true && st3.app === false && (await gok(D)) === false && fbClean(), { w2, w3, st3 });
  // เครื่อง A และ B ที่เล่นอยู่: ถูกตัดออกตามกติกา 20 วินาที แล้วต้องอยู่ที่หน้าตัดออกตลอดที่เซิร์ฟเวอร์ยังล่ม
  const hAB = await until(async () => (await halted(A)) === 'net' && (await halted(B)) === 'net', 40000); while (Date.now() - tDn2 < 45000) await sleep(500); const tHold = Date.now() - tDn2;
  const stay = { tHold, ga: await gone(A), gb: await gone(B), ha: await halted(A), hb: await halted(B), d: await lmsg(D) };
  T('ฉ4 เครื่องที่เล่นอยู่ทั้งสองเครื่อง: เซิร์ฟเวอร์ไทยล่ม 45 วินาที เกมตัดออกแล้วหยุดรออยู่ที่หน้าตัดออก ไม่โหลดหน้าใหม่ ไม่ไปใช้ Firebase เครื่องที่เปิดใหม่ยังรออยู่ที่หน้าเข้าสู่ระบบ', hAB === true && stay.ga === false && stay.gb === false && stay.ha === 'net' && stay.hb === 'net' && stay.d.login === true && stay.d.app === false && fbClean(), stay);
  // เครื่อง B: ผู้เล่นที่ถูกตัดออกกด Enter เข้าเกมใหม่เองทั้งที่เซิร์ฟเวอร์ยังล่ม (หน้าตัดออกบอกว่ากดได้) เกมโหลดหน้าใหม่ แล้วต้องรออยู่ที่หน้าเข้าสู่ระบบแบบเดียวกับเครื่องที่เปิดใหม่
  // (ระบบบัญชีจำลองของชุดทดสอบไม่จำการเข้าสู่ระบบข้ามการโหลดหน้า ชุดทดสอบจึงกดเข้าสู่ระบบแทนการเข้าสู่ระบบเองของเกมจริง ทั้งสองทางเรียกตัวเริ่มเกมตัวเดียวกัน)
  await B.page.keyboard.press('Enter'); const goneB5 = await until(() => gone(B), 15000); if (goneB5) await form(B, 'บีสองหกเจ็ด', 'th267b@test.x', '#l_in');
  const wB5 = await until(async () => /^เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ เกมกำลังลองใหม่ให้เอง/.test((await lmsg(B)).t), 40000), stB5 = await lmsg(B);
  T('ฉ5 ผู้เล่นที่ถูกตัดออกกด Enter ระหว่างที่เซิร์ฟเวอร์ยังล่ม: เกมโหลดหน้าใหม่ เข้าสู่ระบบแล้วรออยู่ที่หน้าเข้าสู่ระบบ บอกว่ากำลังลองใหม่ให้เอง ไม่เข้าเกม ไม่ไปใช้ Firebase', goneB5 === true && wB5 === true && stB5.login === true && stB5.app === false && (await gok(B)) === false && fbClean(), { goneB5, wB5, stB5 });
  deny(); await CTL.up(H); const tUp2 = Date.now();
  const okD = await until(() => gok(D), 50000), tInD = Date.now() - tUp2; if (okD) await H.login(D, {}); const ud = okD ? await uid(D) : '', sd = okD ? await th(D) : null, svD = okD ? await until(() => !!thSave(ud), 25000) : false;
  T('ฉ6 เซิร์ฟเวอร์ไทยกลับมา เครื่องที่รออยู่ที่หน้าเข้าสู่ระบบเข้าเกมเองภายใน 45 วินาที (เข้าเกมปกติบนเครื่องทดสอบใช้ราว 18 วินาที) ไม่ต้องกดอะไร ใช้เซิร์ฟเวอร์ไทย เซฟขึ้นเซิร์ฟเวอร์ไทย ตัวตรวจว่าง', okD === true && tInD <= 45000 && !!sd && sd.on === true && sd.up === true && svD === true && fbSave(ud) === null && fbClean() && (await clean(D)) && errs(D, true).length === 0, { okD, tInD, sd, svD, c: okD ? await chk(D) : null, e: errs(D, true).slice(0, 3) });
  const backA3 = await until(() => gone(A), 40000); if (backA3) await rejoin(A); const backB3 = await until(() => gok(B), 40000); if (backB3) await H.login(B, {});
  const sA3 = backA3 ? await th(A) : null, sB3 = backB3 ? await th(B) : null, noE = (P, i) => P.errors.slice(i).filter(e => !/404|อสูรเดินเตร่/.test(e) && !NETERR.test(e) && !/เซฟหลัก: ส่งเซฟเข้า Realtime Database ครั้งล่าสุดไม่สำเร็จ \(/.test(e) && !/แท็บที่ถูกแทนที่ยังฟังตำแหน่งอยู่/.test(e)); // B267-13: ตัวตรวจเดิมของระบบตำแหน่งแจ้งผิดชั่วขณะตอนถูกตัดออก (ตัวหยุดฟังตำแหน่งเดินทุก 0.25 วินาที ตัวตรวจเบื้องหลังมาถึงก่อนได้) เป็นข้อความในคอนโซลของผู้พัฒนา อยู่ในไฟล์หวงห้าม รอขออนุญาตแก้ / ระหว่างเซิร์ฟเวอร์ล่ม ถ้าเกมบันทึกพอดี เกมฝากเซฟไว้ที่ Firestore และตัวตรวจแจ้งไว้ตามกติกาเดิม (B267-04) เป็นผลตรงของเซิร์ฟเวอร์ล่ม
  T('ฉ7 เครื่อง A ที่รออยู่หน้าตัดออกกลับเข้าเกมเอง เครื่อง B ที่รออยู่หน้าเข้าสู่ระบบเข้าเกมเอง ไม่ต้องกดอะไร ยังใช้เซิร์ฟเวอร์ไทย ตัวละครเดิมมาครบ ตัวตรวจว่าง ไม่มีข้อผิดพลาดอื่นนอกจากเชื่อมเซิร์ฟเวอร์ไม่ได้', backA3 === true && backB3 === true && !!sA3 && sA3.on && sA3.up && !!sB3 && sB3.on && sB3.up && (await A.ev('S.pname')) === pn && (await B.ev('S.pname')) === pnB && (await halted(A)) === '' && (await halted(B)) === '' && (await clean(A)) && (await clean(B)) && noE(A, e0).length === 0 && noE(B, eb0).length === 0 && fbClean(), { backA3, backB3, sA3, sB3, ca: backA3 ? await chk(A) : null, cb: backB3 ? await chk(B) : null, ea: noE(A, e0).slice(0, 3), eb: noE(B, eb0).slice(0, 3) });
  const see4 = await until(async () => { const a = await names(A), d = okD ? await names(D) : []; return a.includes('บีสองหกเจ็ด') && a.includes('ดีสองหกเจ็ด') && d.includes('เอสองหกเจ็ด') }, 40000);
  await play(A); await sleep(1600); await A.ev("(msg(1,'[โลก] คุณ: เซิร์ฟเวอร์กลับมาแล้วสองหกเจ็ด'),1)"); const gotD = okD ? await until(() => D.ev("(S.chat[1]||[]).some(t=>/เซิร์ฟเวอร์กลับมาแล้วสองหกเจ็ด/.test(String(t)))"), 12000) : false;
  T('ฉ8 หลังเซิร์ฟเวอร์กลับมา ทุกเครื่องเห็นกันในรายชื่อคนออนไลน์ แชทถึงเครื่องที่เพิ่งเข้าเกม เซิร์ฟเวอร์ไม่ได้ปฏิเสธคำขอใดของเกม', see4 === true && gotD === true && deny().length === 0 && H.th.rules.errs === 0, { a: await names(A), d: okD ? await names(D) : null, gotD, dn: deny().slice(0, 5) });
  // เครื่อง B อินเทอร์เน็ตของตัวเองหลุด (เซิร์ฟเวอร์ยังทำงาน เครื่องอื่นไม่กระทบ): ตัดออกแล้วหยุดรอ ห้ามโหลดหน้าใหม่ตอนเน็ตหลุด (หน้าเกมจะหาย) เน็ตกลับมาแล้วกลับเข้าเกมเอง
  await mark(B); TH.cut(H, B.ctx, true); const tCut = Date.now();
  const hB8 = await until(async () => (await halted(B)) === 'net', 40000), tH8 = Date.now() - tCut; await sleep(8000);
  const st8 = { g: await gone(B), h: await halted(B), a: await th(A), ha: await halted(A) };
  TH.cut(H, B.ctx, false); const backB8 = await until(() => gone(B), 40000); if (backB8) await rejoin(B); const sB8 = backB8 ? await th(B) : null;
  T('ฉ9 เครื่อง B ที่อินเทอร์เน็ตตัวเองหลุด: เกมตัดออกแล้วหยุดรอ ไม่โหลดหน้าใหม่ เครื่องอื่นเล่นต่อได้ เน็ตกลับมาแล้วกลับเข้าเกมเอง ยังใช้เซิร์ฟเวอร์ไทย ตัวตรวจว่าง', hB8 === true && tH8 >= 18000 && st8.g === false && st8.h === 'net' && st8.a.up === true && st8.ha === '' && backB8 === true && !!sB8 && sB8.on && sB8.up && (await halted(B)) === '' && (await clean(B)) && fbClean(), { hB8, tH8, st8, backB8, sB8, c: backB8 ? await chk(B) : null });

  // ---------- ช สรุป ----------
  T('ช1 ตลอดการทดสอบไม่มีการเขียนใดไปที่ Firebase เครื่อง N ไม่มีข้อผิดพลาด ตัวประเมินกฎของเซิร์ฟเวอร์ไม่มีข้อผิดพลาดภายใน เซิร์ฟเวอร์ไม่ได้ปฏิเสธคำขอใดของเกม', fbClean() && hub.writes === 0 && eN.length === 0 && H.th.rules.errs === 0 && deny().length === 0, { w: hub.writes, k: Object.keys(hub.root || {}), n: eN.slice(0, 3), dn: deny().slice(0, 5) });
  console.log('เวลาที่วัด (มิลลิวินาที) ' + J({ 'ล่มถึงตัดออก A': tHalt, 'ล่มถึงตัดออก B': tHaltB, 'เปิดเกมถึงบอกว่ารอ': tW1, 'ล่มนานก่อนดูว่ายังรอ': tHold, 'เซิร์ฟเวอร์กลับถึงเข้าเกมเอง': tInD, 'เน็ตตัวเองหลุดถึงตัดออก': tH8 }));
  await H.close(); try { fs.rmSync(DBDIR, { recursive: true, force: true }) } catch (e) { }
  process.exit(done('รอบ 267 ทุกเครื่องใช้เซิร์ฟเวอร์ไทย แบบผู้เล่นจริง 6 เครื่อง 35 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
