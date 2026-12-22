// รอบ 252: เสียงประจำของแต่ละชนิดในโลกปัจจุบัน (เสียงเก็บเข้ากระเป๋า เสียงหยิบออกมา เสียงเคี้ยวตามชนิด) แบบผู้เล่นจริง เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด)
// ใช้: node tools/tests-r209/r252/t_isnd252.js index.html  กันบั๊ก B252-01 (ของทุกชิ้นเข้ากระเป๋าเสียงเดียวกันหมด) ไม่ให้เกิดซ้ำ
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, playMode, tx, rules, chk, badSay, sleep, spy, sl, pick, walkM, step, tp, menuAt } = require('../r218/lib218');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r252/t_isnd252.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ทดสอบเสียงของสองห้าสอง', 'r252a@test.x']]); const A = X[0]; const ALL = [];
  const hr = async (f, ms) => { const y = await hear(A, f, ms == null ? 350 : ms); y.forEach(t => ALL.push(t)); return y };
  await tx(A, "d.bag={phone:1,wallet:1,water:2,coffee:1,milk:1,chips:2,choco:1,banana:2,rice:1,nuts:1,cracker:1,pcor:1,mint:1};d.cash=5000;d.hun=200;d.thi=200;d.ene=500");
  await playMode(A); await spy(A); await sleep(4500);
  // ก ตาราง
  const cl = await A.ev("(()=>{const G=window.__MW.sys.goods;const o={};['water','coffee','milk','chips','choco','banana','rice','nuts','cracker','pcor','mint','energy','tea','sandw','salapao','yogd'].forEach(k=>o[k]=G.isCls(k)+'/'+G.isChw(k));return o})()");
  T('ก1 ของแต่ละวัสดุได้เสียงคนละแบบ ขวด กระป๋อง กล่องนม ซองขนม แท่ง ผลไม้ กล่องข้าว ซองถั่ว ขวดแก้วชูกำลัง', cl.water.startsWith('pet/') && cl.coffee.startsWith('can/') && cl.milk.startsWith('ctn/') && cl.chips === 'snk/chp' && cl.choco === 'bar/cho' && cl.banana === 'frt/frt' && cl.rice === 'box/' && cl.nuts === 'sbg/nut' && cl.cracker === 'bag/crk' && cl.pcor === 'snk/chp' && cl.energy.startsWith('gls/') && cl.salapao === 'bag/brd', cl);
  const bad = await A.ev("window.__MW.sys.goods.isBad()"), all = await A.ev("(()=>{const G=window.__MW.sys.goods,U=window.__AUDIO;return G.isAll().map(f=>[f,!!U.KN.url[f],String(U.KNBY[f]||'').slice(-7)])})()");
  T('ก2 ไฟล์ 47 ไฟล์อยู่ในชุดเสียงหลักพร้อมที่มารอบ 252 และของกินเครื่องดื่มทุกชิ้นในเกมได้เสียงประจำ', all.length === 47 && all.every(a => a[1] && a[2] === 'รอบ 252') && bad.length === 0, { bad: bad.slice(0, 5), n: all.length });
  const cnt = await A.ev("(()=>{const G=window.__MW.sys.goods,ST=window.__MW.sys.state.ST,o={};Object.keys(ST.MWI).forEach(k=>{const c=G.isCls(k);if(c)o[c]=(o[c]|0)+1});return o})()");
  T('ก3 ของในเกมกระจายครบ 13 แบบเสียง ไม่กองอยู่แบบเดียว', Object.keys(cnt).length === 13 && Math.max(...Object.values(cnt)) < 200, cnt);
  // ข กินและดื่มจากกระเป๋าด้วยปุ่มจริง
  const ready = await A.ev("(()=>{const U=window.__AUDIO;return ['r_lnisnkd_1','r_lnichchp_1','r_lnipetd_1','r_lnifrd_1','r_lnichfrt_1'].every(f=>!!U.KN.buf[f])})()");
  T('ข1 ไฟล์ของชนิดที่อยู่ในกระเป๋าถอดรหัสไว้ก่อนแล้ว (ไม่เงียบตอนกดครั้งแรก)', ready, {});
  const eatOne = async re => { await sl(A); await playMode(A); await hr(() => key(A, 'i', 450)); const y = await hr(() => pick(A, re), 300); await sleep(7000); return { y, s: await A.ev('window.__SL.slice()') } };
  let r = await eatOne(/^มันฝรั่งทอดกรอบ/);
  const iD = r.s.indexOf('r_lnisnkd_1'), iC = r.s.findIndex(n => /^r_lnichchp_/.test(n)), iO = r.s.indexOf('g:mwchips');
  T('ข2 กินมันฝรั่ง ได้ยินเสียงหยิบซองขนมก่อน แล้วเสียงล้วงซอง และเสียงเคี้ยวขนมกรุบกรอบ (ไม่ใช่เสียงเคี้ยวกลางเดิม)', iD >= 0 && iO > iD && iC > iO && !r.s.some(n => /^r_eat_[3-6]$/.test(n)), { s: r.s.slice(0, 14), y: r.y });
  r = await eatOne(/^กล้วยหอม/);
  T('ข3 กินกล้วย เสียงหยิบผลไม้ แล้วเสียงเคี้ยวผลไม้', r.s[0] === 'r_lnifrd_1' && r.s.some(n => /^r_lnichfrt_/.test(n)), { s: r.s.slice(0, 10) });
  r = await eatOne(/^น้ำดื่ม/);
  T('ข4 ดื่มน้ำขวด เสียงหยิบขวดพลาสติกก่อน แล้วเสียงดื่มเดิมตามหลัง', r.s[0] === 'r_lnipetd_1' && r.s.length >= 2, { s: r.s.slice(0, 8) });
  r = await eatOne(/^ข้าวกะเพรา/);
  T('ข5 กินข้าวกล่อง เสียงจับกล่องอาหาร แล้วเสียงช้อนและเคี้ยวเดิม (ข้าวกล่องไม่ถูกเปลี่ยนเสียงเคี้ยว)', r.s[0] === 'r_lnibox_1' && !r.s.some(n => /^r_lnich/.test(n)), { s: r.s.slice(0, 8) });
  const gap = await A.ev("(()=>{const G=window.__MW.sys.goods;return G.IS})()");
  // ค หยิบของในร้านสะดวกซื้อ
  const w = await walkM(A, /^ประตูทางเข้าร้านสะดวกซื้อ/); await step(A, 0, 1, 2); await sleep(400); await tp(A, 370, 324); await sleep(150);
  const m0 = await menuAt(A); if ((m0.items || []).some(t => /^หมวด น้ำดื่ม/.test(t))) await pick(A, /^หมวด น้ำดื่ม/); await sleep(1500); await sl(A);
  const yp = await hr(() => pick(A, /^น้ำดื่ม/), 700); const s1 = await A.ev('window.__SL.slice()');
  T('ค1 หยิบน้ำดื่มจากตู้แช่ ได้ยินเสียงเก็บขวดพลาสติก ไม่ใช่เสียงหยิบขวดเดิมเสียงเดียวของทุกอย่าง', s1.includes('r_lnipetg_1') && !s1.includes('g:mwpickb'), { w, s1, yp });
  // ง ตัวกันทั้งระบบ
  const rr = await rules(A), ck = await chk(A);
  T('ง1 กฎของโลกปัจจุบันผ่านหมด (รวม gd_isnd) CHK ว่าง ไม่มีข้อความเสีย', rr.bad.length === 0 && ck.length === 0 && badSay(ALL).length === 0, { bad: rr.bad, ck, bs: badSay(ALL).slice(0, 5), IS: gap });
  await H.close(); process.exit(done('รอบ 252 เสียงประจำของแต่ละชนิด') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
