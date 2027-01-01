'use strict';
// ชุดทดสอบรอบ 380 (กฎเหล็กข้อ 54 และ 60): ผู้บงการวาง คัดลอก ย้าย หมุน และถอนชุดอาคารของเมืองหลวงเองด้วยปุ่ม F6 แบบผู้เล่นจริง 2 เครื่อง
// A เจ้าของ (คอมพิวเตอร์ กดปุ่มจริงผ่าน F6) B ผู้เล่นทั่วไป (โทรศัพท์จำลอง) กับเซิร์ฟเวอร์ตัวจริง  ก วางและเผยแพร่  ข คัดลอก  ค ที่วางไม่ได้  ง ย้ายและหมุน  จ ถอน  ฉ ตัวกัน ตัวซ่อม และความเงียบ
// ใช้: node --no-warnings tools/tests-r209/r380/t_kit380.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep, T, done } = require('../r201/lib'), KT = require('../../../server/src/maker-kit');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(80); } };
const BAD = /undefined|NaN|\[object|\bnull\b|\u0001|ผู้พัฒนา/, UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_kit380.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), K = H.th.maker, A = wrap(await H.client('คนวางตึกสามแปดศูนย์', 'k380a@test.x', { ctx: await H.mkCtx() })), B = wrap(await H.client('คนดูตึกสามแปดศูนย์', 'k380b@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })), heard = [];
  const G = 'window.__MK350', Q = 'window.__MKK380', C = 'window.__MW.sys.capital', W1 = 'window.__MW.sys.world';
  K.o.owner = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); await until(async () => await A.ev(G + '.ok') === 1 && await B.ev(G + '.ok') === 1, 20000); await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(G + '.me===1')); await sleep(4000); for (const P of [A, B]) { await P.play(); await P.focus(); }
  const says = async (P, t) => { const L = (await P.says(t)).map(String); heard.push(...L); return L; }, got = (P, t, re, ms) => until(async () => (await says(P, t)).find(x => re.test(x)), ms || 6000);
  const pick = async (P, re) => { await until(async () => ((await P.st()).items || []).some(x => re.test(String(x))), 5000); const s = await P.st(), i = (s.items || []).findIndex(x => re.test(String(x))); if (i < 0) throw new Error('ไม่มีรายการ ' + re + ' ใน ' + s.t + ' :: ' + (s.items || []).join(' | ').slice(0, 500) + ' :: ' + (await P.ev('window.__SAYS')).slice(-3).map(x => x[1]).join(' / ')); heard.push(s.t, ...s.items.map(String)); const d = (i - s.i + s.items.length) % s.items.length, n = s.items.length; for (let k = 0; k < Math.min(d, n - d); k++) await P.press(d <= n - d ? 'down' : 'up', 40); await P.press('enter', 200); return s; };
  const typ = async (P, t) => { if (!(await until(async () => !(await P.ev("$('in').hidden")), 5000))) throw new Error('ช่องพิมพ์ไม่เปิดสำหรับ ' + t + ' :: ' + JSON.stringify([await P.st(), (await P.ev('window.__SAYS')).slice(-5)]).slice(0, 900)); await P.page.fill('#in', t); await P.page.keyboard.press('Enter'); await sleep(200); };
  const home = async () => { await A.play(); await A.focus(); await A.press('F6', 250); await pick(A, /^สร้างของในเกม$/); await until(async () => /สร้างของในเกม$/.test((await A.st()).t)); }, inEdit = n => until(async () => { const s = await A.st(); return s.mode === 'menu' && String(s.t).includes(n) && /ฉบับร่าง|เผยแพร่แล้ว/.test(s.t) && s; }, 6000), pub = async () => { await pick(A, /^เผยแพร่ให้ทุกคนเห็น$/); return until(async () => /^เผยแพร่แล้ว/.test((await A.st()).t), 6000); };
  const open = async n => { await home(); await pick(A, /^ของที่สร้างไว้/); await pick(A, new RegExp(' ' + n + '( |$)')); return inEdit(n); }, one = n => [...K.D.values()].find(d => d.n === n);
  const go = (P, x, y, f) => P.ev(`(walk=false,goal=null,S.hp=mhp(),posAllow(),S.x=${x},S.y=${y},${f === undefined ? '' : 'S.f=' + f + ','}posNote(),mode='play',mn=null,window.__MW.tick(),1)`), mw = async P => { if (!/^mw/.test((await P.st()).z || '')) { await P.ev('(window.__MW.sys.act.go(),1)'); await until(async () => /^mw/.test((await P.st()).z || ''), 8000); await sleep(1200); await P.play(); } };
  const has = (P, id) => until(() => P.ev(`${G}.on.has('${id}')&&!${G}.bad()&&${C}.exBad('${id}')===''`), 8000), tile = (P, x, y) => P.ev(`(()=>{const z=${C}.zones.get('${ZID}');${C}.load('${ZID}');return z.G[(${y}-z.Y0)*601+${x}-z.X0]})()`), TT = n => A.ev(`${W1}.T.${n}`);
  const chkAll = P => P.ev("CHK.map(f=>{try{return f()}catch(e){return ['ERR '+e.message]}}).flat().map(String)");
  const KIT = `window.__MW.kit('t380k',{n:'ศาลาทดสอบ',cat:'ทดสอบ',M:['WWWWW','WfffW','WfffW','WWdWW','ppppp'],L:{W:['BLDG','ชนผนัง{n}','store_wall'],f:['FLOOR','{n} ด้านใน','m5floor_store',{ind:1}],d:['SDOOR','{n} ตรงประตู','m5door_shop'],p:['PLAZA','ลานหน้า{n}','m5plaza_store']},P:[[2,1,'โต๊ะกลาง{n} (กด Enter ฟัง)','mwcsg']]})`;
  const KITN = 'ศาลาทดสอบ', MKRE = new RegExp('^สร้าง' + 'ชุดอาคารของเมืองหลวง' + 'ตรงนี้$'), KRE = new RegExp('^' + KITN + ' '), CATRE = new RegExp('^หมวด' + 'ทดสอบ' + ' '), dirRe = (a, b) => new RegExp('^ทาง' + a + ' ประตูหัน' + b);/* ข้อความที่เกมประกอบจากชื่อชุดและทิศ */
  let t, s, r; const N1 = 'ศาลาหนึ่งสามแปดศูนย์', N2 = 'ศาลาสองสามแปดศูนย์';
  for (const P of [A, B]) { await mw(P); r = await P.ev(KIT); if (r !== true) throw new Error('ลงทะเบียนชุดทดสอบไม่ได้'); }
  /* หาที่ยืนบนทางเท้าที่ข้างหน้าเป็นที่ดินว่างพอวางชุดทดสอบ ไม่ขึ้นกับผังเมือง (ผังจริงของรอบ 382 วางอาคารริมถนนใหญ่แล้ว) f 0 หันเหนือ 2 หันใต้ */
  const find = (f, skip) => A.ev(`(()=>{const K=${C},T9=${W1}.T,SK=${JSON.stringify(skip)};for(const id of ['mwc2','mwc9','mwc8','mww3']){K.load(id);const z=K.zones.get(id);for(let t=12;t<588;t++)for(let l=12;l<588;l++){if(z.G[t*601+l]!==T9.SIDE)continue;const x=z.X0+l,y=z.Y0+t;if(SK.some(p=>p[0]===id&&Math.abs(p[1]-x)<16&&Math.abs(p[2]-y)<16))continue;const q=${Q}.frWH(5,5,x,y,${f});if(K.fit('t380k',id,q.x,q.y,q.r))continue;if([0,1,2,3].filter(g=>{const a=${Q}.frWH(5,5,x,y,g);return !K.fit('t380k',id,a.x,a.y,a.r)}).length!==1)continue;return [id,x,y]}}return null})()`);
  const P1 = await find(0, []); if (!P1) throw new Error('หาที่ดินว่างติดทางเท้าไม่ได้'); const ZID = P1[0], P2 = await find(0, [P1]), P3 = await find(2, [P1, P2 || P1]); if (!P2 || !P3 || P2[0] !== ZID || P3[0] !== ZID) throw new Error('ที่ดินว่างติดทางเท้าในผืน ' + ZID + ' ไม่พอสามแห่ง ' + JSON.stringify([P1, P2, P3]));
  const X = P1[1], YN = P1[2], X2 = P2[1], Y2 = P2[2], X3 = P3[1], YS = P3[2], LOT = await TT('LOT'), PLAZA = await TT('PLAZA'), BLDG = await TT('BLDG');
  /* เมื่อทะเบียนมีหลายหมวด (ชุดของแชตอื่นลงทะเบียนแล้ว) ชุดทดสอบอยู่ในหมวดของตัวเอง ต้องเข้าหมวดก่อน */
  const pickKit = async re => { if (re === KRE) { await until(async () => (await A.st()).mode === 'menu' && /ชุดอาคารของเมืองหลวง/.test(String((await A.st()).t)), 5000); if (((await A.st()).items || []).some(x => CATRE.test(String(x)))) await pick(A, CATRE); } await pick(A, re); };
  const make = async (re, dir, name) => { await home(); await pick(A, MKRE); await pickKit(re); await pick(A, dir); await typ(A, name); return inEdit(name); };

  // ก วางด้วยปุ่มจริง: ยืนบนทางเท้าฝั่งเหนือ หันหน้าไปทางเหนือ อาคารอยู่ข้างหน้า ประตูหันมาหาที่ยืน
  await go(A, X, YN, 0); await go(B, X, YN, 0); t = await A.mark(); s = await make(KRE, dirRe('เหนือ', 'ใต้'), N1); let d1 = one(N1);
  r = d1 ? [await tile(A, X, YN - 1), await tile(A, X - 2, YN - 5), await tile(B, X, YN - 1), await A.ev(`${C}.exBad('${d1.id}')`), await B.ev(`${G}.D.has('${d1.id}')`)] : [];
  T('ก1 กด F6 วางชุดอาคารบนที่ดินว่างหน้าตัวเองได้ กรอบคิดถูก ผังลงจริงในเครื่องเจ้าของ ฉบับร่างคนอื่นยังไม่เห็น', !!s && !!d1 && d1.k === 'k' && d1.e === 't380k' && d1.r === 0 && d1.q.join() === [X - 2, YN - 5, X + 2, YN - 1].join() && d1.on === 0 && r[0] === PLAZA && r[1] === BLDG && r[2] === LOT && r[3] === '' && r[4] === false, { s: s && s.t, d1, r });
  s = await pub(); d1 = one(N1); r = [await has(B, d1.id), await tile(B, X, YN - 1), await tile(B, X - 2, YN - 5), await B.ev(`window.__MW.where(${X},${YN - 1})`), await B.ev(`W.filter(w=>w.kid==='${d1.id}').map(w=>w.n)`)];
  T('ก2 เผยแพร่แล้วผู้เล่นอื่นได้อาคารเดียวกัน ผังตรงกันทุกช่อง ชื่อที่ตั้งอยู่ในคำบอกที่อยู่และจุดกด Enter', !!s && r[0] === true && r[1] === PLAZA && r[2] === BLDG && String(r[3]).includes('ลานหน้า' + N1) && r[4].length === 1 && r[4][0].includes(N1), r);
  await go(B, X, YN, 0); t = await B.mark(); for (let i = 0; i < 3; i++) { await B.press('up', 260); } r = [await B.ev('[S.x,S.y]'), (await says(B, t)).slice(-4)];
  T('ก3 ผู้เล่นอื่นเดินจากทางเท้าเข้าประตูอาคารที่วางใหม่ได้จริง', r[0][0] === X && r[0][1] === YN - 3, r);

  // ข คัดลอก: จำแบบของอาคารที่อยู่ใกล้ แล้วไปวางที่อื่น
  await go(A, X + 1, YN, 0); await home(); await pick(A, MKRE); t = await A.mark(); await pick(A, new RegExp('^จำแบบของ' + N1)); r = [await got(A, t, new RegExp('จำแบบ' + KITN + 'แล้ว')), await A.ev(Q + '.clip')];
  await go(A, X2, Y2, 0); s = await make(new RegExp('^วางแบบที่จำไว้ ' + KITN + '$'), /^ทางเหนือ/, N2); let d2 = one(N2); s = s && await pub(); d2 = one(N2);
  T('ข1 จำแบบของอาคารที่อยู่ใกล้แล้วไปวางที่อื่นได้ (คัดลอกวาง) ผู้เล่นอื่นเห็นทั้งสองหลัง', !!r[0] && r[1] === 't380k' && !!s && !!d2 && d2.e === 't380k' && d2.x === X2 - 2 && d2.y === Y2 - 5 && await has(B, d2.id) === true && await tile(B, X2, Y2 - 1) === PLAZA, [r, d2]);

  // ค ที่วางไม่ได้: หน้าอาคารเดิม ข้างหน้าทับอาคาร ข้างซ้ายขวาเป็นทางเท้า ข้างหลังเป็นถนน
  await go(A, X, YN, 0); await home(); await pick(A, MKRE); t = await A.mark(); await pickKit(KRE); r = await got(A, t, new RegExp('ตรงนี้วาง' + KITN + 'ไม่ได้ ติด'));
  T('ค1 ที่ที่วางไม่ได้บอกเหตุว่าติดอะไรห่างกี่ก้าว และไม่ส่งอะไรไปเซิร์ฟเวอร์', !!r && /ห่าง \d+ ก้าว/.test(r) && !String(r).includes('ติด' + 'ของเดิม') && [...K.D.values()].filter(d => d.k === 'k').length === 2, r);
  await go(A, 12300, 40288, 0); await home(); t = await A.mark(); await pick(A, MKRE); r = await got(A, t, /ชุดอาคารวางได้ในเมืองหลวงและริมทางหลวงเข้าเมือง/);
  T('ค2 นอกเมืองหลวงวางชุดอาคารไม่ได้ บอกเหตุ', !!r, r);

  // ง ย้ายและหมุน: ย้ายหลังที่สองไปฝั่งใต้ของถนน ประตูหันเหนือ
  await go(A, X3, YS, 4); s = await open(N2); t = await A.mark(); await pick(A, /^ย้ายมาตรงนี้$/); await pick(A, dirRe('ใต้', 'เหนือ')); await got(A, t, /ย้ายแล้ว/); d2 = one(N2);
  r = [d2.r, d2.q.join(), await until(async () => await tile(B, X3, YS + 1) === PLAZA && await tile(B, X2, Y2 - 1) === LOT, 8000), await tile(A, X2, Y2 - 1), await B.ev(`${C}.exBad('${d2.id}')`)];
  T('ง1 ย้ายอาคารไปอีกฝั่งถนนและหมุนประตูได้ ที่เดิมกลับเป็นที่ดินว่างทุกเครื่อง', r[0] === 2 && r[1] === [X3 - 2, YS + 1, X3 + 2, YS + 5].join() && r[2] === true && r[3] === LOT && r[4] === '', r);

  // จ ถอน: คนที่ยืนอยู่ในอาคารออกมาหน้าที่ดิน ที่ดินกลับเป็นที่ว่าง
  await go(B, X, YN - 3, 0); await open(N1); await pick(A, /^ลบ$/); await sleep(300); await A.press('enter', 400);/* ลบต้องยืนยันก่อน */
  r = [await until(() => !one(N1), 6000), await until(async () => await tile(B, X, YN - 1) === LOT && await tile(A, X, YN - 1) === LOT, 8000), await B.ev('[S.x,S.y]'), await B.ev(`${G}.on.has('${d1.id}')`)];
  T('จ1 ลบอาคารแล้วหายจากทุกเครื่อง ที่ดินกลับเป็นที่ว่าง ผู้เล่นที่อยู่ข้างในออกมาอยู่หน้าที่ดิน', r[0] === true && r[1] === true && r[2][0] === X && r[2][1] === YN && r[3] === false, r);

  // ฉ ตัวกันและตัวซ่อม
  // ตัวตรวจเบื้องหลังตัวจริงเดินทุก 4 วินาที ถ้าตรงจังหวะก็ฟ้องอาคารสองหลังที่ข้อ ฉ1 ฉ2 แกล้งทำพังในเครื่อง B ลงคอนโซล ซึ่งถูกต้องแล้ว (B387-06)
  // ไม่นับเฉพาะสองเรื่องนี้ เฉพาะเครื่อง B และเฉพาะตั้งแต่ตรงนี้ไป เรื่องอื่นและก่อนหน้านี้นับหมด
  const eB = B.errs().length, fake = new RegExp('(ชุดอาคารที่วางเอง: อาคาร mkkzz9 ค้างอยู่ในเมือง|ของที่สร้างเพิ่ม: ' + d2.id + ' )');
  r = [await B.ev(`(${C}.exDel('${d2.id}'),${G}.bad())`)]; await B.ev(`(${G}.fix(),1)`); r.push(await until(async () => await B.ev(`${C}.exBad('${d2.id}')`) === '' && !(await B.ev(G + '.bad()')), 8000), await tile(B, X3, YS + 1));
  T('ฉ1 อาคารที่วางเองหายจากแกนเมือง ตัวกันของเครื่องมือสร้างจับได้และตัวซ่อมวางคืน', /ชุดอาคาร|หาย/.test(String(r[0])) && r[1] === true && r[2] === PLAZA, r);
  // ทำในจังหวะเดียว ตัวตรวจตัวซ่อมเบื้องหลังตัวจริงแทรกกลางไม่ได้
  r = [...await B.ev(`(()=>{${C}.exPut('mkkzz9','t380k','${ZID}',${X2 - 2},${Y2 - 5},0,'ตึกค้าง');const l=${Q}.left(),c=CHK.map(f=>{try{return f()}catch(e){return ['ERR '+e.message]}}).flat().map(String).filter(x=>/ชุดอาคารที่วางเอง/.test(x)),fx=[];window.__R5FXH.forEach(f=>{try{f(fx)}catch(e){}});return [l,c,fx.map(x=>String(x[1]||x)),${Q}.left()]})()`), await tile(B, X2, Y2 - 1)];
  T('ฉ2 อาคารที่ค้างในเมืองโดยไม่มีในรายการ ตัวตรวจเบื้องหลังฟ้องและตัวซ่อมเอาออก', /ค้างอยู่/.test(r[0]) && r[1].length === 1 && r[2].some(x => /ชุดอาคารที่วางเอง/.test(x)) && r[3] === '' && r[4] === LOT, r);
  await sleep(4500); r = []; for (const P of [A, B]) r.push(await P.ev(G + '.bad()'), await P.ev(G + '.es'), await P.ev(Q + '.es'), await P.ev(Q + '.left()'), (await chkAll(P)).join(), P.errs().filter((t, i) => !(P === B && i >= eB && fake.test(t))).join());
  T('ฉ3 จบแล้วตัวกันและตัวตรวจเบื้องหลังทั้งสองเครื่องเงียบ คอนโซลไม่มี error ข้อความที่ได้ยินไม่มีคำเสีย ตารางขนาดสองฝั่งตรงกัน', r.join('') === '' && !heard.filter(x => BAD.test(x)).length && await A.ev(Q + '.PER') === KT.PER, [r, heard.filter(x => BAD.test(x)).slice(0, 3)]);
  const n = done('t_kit380'); try { await H.close(); } catch (e) { } process.exit(n ? 1 : 0);
})().catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
