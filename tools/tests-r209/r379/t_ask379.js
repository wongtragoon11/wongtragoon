'use strict';
// รอบ 379 ชุดทดสอบพิมพ์ถามชาวเมืองแล้วเขาตอบเป็นเสียงตามเรื่องจริง แบบผู้เล่นจริง 2 เครื่อง: พิมพ์แชทแผนที่ด้วยปุ่มจริง อีกเครื่องได้ยินประโยคเดียวกัน ถามราคาพนักงาน จ่ายเงินแล้วพนักงานบอกยอดจริง ชาวเมืองคุยกันเอง
// ใช้: node --no-warnings tools/tests-r209/r379/t_ask379.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { boot, key, wait, tp, face, pick, rules, chk, badSay, sleep, J } = require('../r218/lib218');
let ok = 0, ng = 0; const K = (c, w, x) => { if (c) ok++; else { ng++; console.log('FAIL', w, x === undefined ? '' : J(x).slice(0, 800)) } };
const PP = 'window.__MW.sys.people', AK = 'window.__MW.sys.ask';
const typeMap = async (A, t) => { await A.ev("(mode='play',mn=null,1)"); await key(A, 'Slash', 500); await A.page.keyboard.type(t, { delay: 5 }); await key(A, 'Enter', 200) };
const evs = (A, f) => A.ev(`${PP}.PS.ev.filter(e=>${f || '1'}).map(e=>[e[1],e[2],e[6],e[5]])`);
const near = (A, dx, dy) => A.ev(`(()=>{const e=Object.values(${PP}.E)[0];e.hold=Date.now()+600000;e.go=null;e.x=12350;e.y=40306;e.w.x=12350;e.w.y=40306;/* ทั้งสองเครื่องวางคนเดียวกันที่จุดเดียวกัน */posAllow();S.x=e.w.x+${dx};S.y=e.w.y+${dy};posNote();return 1})()`);
(async () => {
  const { H, X } = await boot(process.argv[2], [['ถามทางสามเจ็ดเก้า', 'r379a@test.x'], ['ยืนฟังสามเจ็ดเก้า', 'r379b@test.x']]), [A, B] = X;
  /* B392-06 นาฬิกาของเกมเดินเร็ว ชุดนี้ยาว 4 นาที เดิมข้ามเวลาเปลี่ยนกะ 22 หรือ 6 นาฬิกาเองเป็นบางครั้ง ตอนนี้ตรึงเวลา แล้วจงใจเปลี่ยนกะก่อนข้อ ง1 */ const HOURS = async h => { for (const P of X) await P.ev(`(window.__MW.sys.time.parts=()=>({h:${h},mi:0,s:0}),1)`); }; await HOURS(21);
  K((await A.ev(`${AK}.selfT()`)).length === 0, 'ก1 ตัวเข้าใจคำถามแยกเรื่องถูกทุกคำ', await A.ev(`${AK}.selfT()`));
  for (const P of X) { await wait(P, `!!${PP}.VX.idx`, 20000); await P.ev(`(${PP}.PS.pause=1,${PP}.clr(),1)`) }
  const ids = await A.ev(`${PP}.res('mw1').filter(i=>${PP}.CIT[i][4]==='walk').concat(${PP}.res('mw1')).slice(0,2)`), c0 = await A.ev(`${PP}.CIT[${ids[0]}]`), c1 = await A.ev(`${PP}.CIT[${ids[1]}]`); let ck = await A.ev(`${PP}.clerkOf(${PP}.stores('mw1')[0])`);
  for (const P of X) { await tp(P, 350, 312); await wait(P, `!!(${PP}.man(${J(c0[0])})&&${PP}.man(${J(c1[0])})&&${PP}.man(${J(ck)}))`, 20000); await P.ev(`(${PP}.begin({v:'q|1|0',c:${ids[0]}},${PP}.stores('mw1')[0],''),1)`) }
  await sleep(500); await near(A, 1, 0); await near(B, 4, 3); await sleep(2500);
  // ข ถามด้วยการพิมพ์จริง
  const ask = async (t, re, w) => { for (const P of X) await P.ev(`(${PP}.PS.ev.length=0,1)`); const n0 = await A.ev('window.__SAYS.length'); await typeMap(A, t); const hit = await wait(A, `${PP}.PS.ev.some(e=>e[1]===${J(c0[0])}||e[1]===${J(ck)})`, 9000); await wait(B, `${PP}.PS.ev.some(e=>e[1]===${J(c0[0])}||e[1]===${J(ck)})`, 6000); const a = await evs(A), b = await evs(B), y = await A.ev(`window.__SAYS.slice(${n0}).map(x=>x[1])`);
    K(hit && a.length === 1 && re.test(a[0][1]), w + ' ตอบตรงเรื่อง 1 ประโยค', { a, y }); K(a.length && b.length === 1 && b[0][2] === a[0][2], w + ' อีกเครื่องได้ยินประโยคเดียวกัน', { a, b }); K(!badSay(y).length && !y.some(s => /พูดว่า/.test(s)), w + ' ไม่อ่านข้อความซ้ำกับเสียง', y); await sleep(4200) };
  await ask('คุณชื่ออะไรครับ', /^pl\.name$/, 'ข1 ถามชื่อ'); await ask('ทำงานอะไรเหรอ', /^job\.is$/, 'ข2 ถามงาน'); await ask('จะไปไหนครับ', /^st\.toShop$/, 'ข3 ถามว่าไปไหน');
  await A.ev(`(()=>{window.__wx=[];const f=()=>{const w=${PP}.wxS();if(window.__wx.indexOf(w)<0)window.__wx.push(w)};f();window.__wxi=setInterval(f,250);return 1})()`); await ask('วันนี้อากาศเป็นไงบ้าง', /^wx\.(hot|fine|cool|drz|rain|thun|wet)$/, 'ข4 ถามอากาศ');
  { const w = await A.ev('(clearInterval(window.__wxi),window.__wx)'), g = await A.ev(`${AK}.AS.last.tag`); K(w.includes(g.slice(3)), 'ข5 คำตอบเรื่องอากาศตรงกับอากาศจริงในช่วงที่ถาม', [w, g]) }
  // ค ไม่ตอบมั่ว ไม่แทรก
  const quiet = async (t, w) => { for (const P of X) await P.ev(`(${PP}.PS.ev.length=0,1)`); await typeMap(A, t); await sleep(4500); const a = await evs(A); K(!a.length, w, a) };
  await quiet('เมื่อวานผมตกปลาได้สามตัว', 'ค1 เล่าเรื่องที่ไม่ใช่คำถาม ไม่แทรก');
  await ask('คุณ' + c0[1] + ' เมื่อวานผมตกปลาได้สามตัว', /^pl\.hi2$/, 'ค2 เอ่ยชื่อแต่เป็นเรื่องที่ไม่รู้ ถามกลับ ไม่ตอบมั่ว');
  await near(A, 5, 0); await near(B, 6, 1); await sleep(2500); await quiet('กินข้าวหรือยัง', 'ค3 มีผู้เล่นอยู่ใกล้กว่า คุยกันเองเขาไม่แทรก');
  await ask('คุณ' + c0[1] + ' กินข้าวหรือยัง', /^fd\.[yn]$/, 'ค4 เอ่ยชื่อเขาแล้วตอบแม้มีผู้เล่นอยู่ใกล้กว่า');
  // เน็ตล่ม: ลืมเสียงที่โหลดไว้ ถามแล้วต้องได้ข้อความแทน ไม่เงียบ ไม่พัง
  { H.voiceDown = true; await A.ev(`(()=>{const P=${PP};P.VX.lru.slice().forEach(n=>HOOK.voxDrop(n));P.VX.lru.length=0;P.VX.whole={};return 1})()`); const n0 = await A.ev('window.__SAYS.length'); await typeMap(A, 'คุณ' + c0[1] + ' ชื่ออะไรครับ'); await sleep(6000); const y = await A.ev(`window.__SAYS.slice(${n0}).map(x=>x[1])`); H.voiceDown = false; await A.ev(`(${PP}.VX.down=0,1)`);
    K(y.filter(s => /พูดว่า /.test(s)).length === 1 && !badSay(y).length && (await A.ev(`${AK}.AS.err`)) === 0, 'ค5 เสียงโหลดไม่ได้ อ่านคำตอบเป็นข้อความแทน 1 ครั้ง', y); await sleep(4000) }
  // ง พนักงานบอกราคาจริง และยอดตอนจ่ายเงิน
  for (const P of X) await P.ev(`(${PP}.clr(),1)`);
  await tp(A, 336, 321); await tp(B, 345, 320); await sleep(4500); const pr = await A.ev('window.__MW.sys.shop.PROD.water.p'), nm = await A.ev("window.__MW.sys.shop.nm('water')");
  const ck0 = ck; await HOURS(23); ck = await A.ev(`${PP}.clerkOf(${PP}.stores('mw1')[0])`); if (ck === ck0) console.log('วัดได้ ง1 พนักงานคนเดิม');
  await ask(nm + 'เท่าไหร่ครับ', new RegExp('^ck\\.tot\\.' + pr + '$'), 'ง1 ถามราคา พนักงานบอกราคาจริง');
  { const k = await A.ev("(()=>{const H=window.__MW.sys.shop,P=H.PROD,L=Object.keys(P).filter(k=>!P[k].heat&&P[k].p>=5).slice(0,2);H.B.it={[L[0]]:1,[L[1]]:1};return [L,P[L[0]].p+P[L[1]].p]})()"); await tp(A, 336, 321); await sleep(300); await face(A, 0, -1); await A.ev(`(${PP}.PS.ev.length=0,1)`); await key(A, 'Enter', 400); const r = await pick(A, /^จ่าย /), h = await wait(A, `${PP}.PS.ev.some(e=>/^ck\\.tot\\./.test(e[2]))`, 14000), a = await evs(A);
    K(!r.err && h && a.filter(e => /^ck\.tot\./.test(e[1])).length === 1 && a.some(e => e[1] === 'ck.tot.' + k[1]), 'ง2 จ่ายเงินแล้วพนักงานพูดยอดเท่าผลรวมราคาจริง', { k, r: r.err, a }) }
  // จ ชาวเมืองสองคนเจอกันหน้าร้านแล้วคุยกัน
  await A.ev("(mode='play',mn=null,1)"); await tp(A, 342, 306); await sleep(800); await A.ev(`(()=>{const P=${PP};P.clr();P.PS.ev.length=0;window.__c0=P.PS.chat|0;const st=P.stores('mw1')[0];P.begin({v:'t|1|0',c:${ids[0]}},st,'');P.begin({v:'t|2|0',c:${ids[1]}},st,'');const b=P.E['t|2|0'];b.A=[['w',600000]];b.go=null;b.x=st.door[0]+5;b.y=st.door[1]-3;return 1})()`);/* คนที่สองยืนเล่นหน้าร้าน ไม่ใช้ hold เพราะคนที่ติดธุระไม่ถูกชวนคุย */
  const ch = await wait(A, `(${PP}.PS.chat|0)>window.__c0`, 230000); await A.ev(`(()=>{const b=${PP}.E['t|2|0'];return 1})()`); await wait(A, `${PP}.PS.ev.filter(e=>e[1]===${J(c1[0])}).length>=2`, 60000); const gap = await A.ev(`(()=>{const L=${PP}.PS.ev.filter(e=>/^(gr|by)/.test(e[2])),p=L.find(e=>e[1]===${J(c0[0])}),q=L.find(e=>e[1]===${J(c1[0])});return p&&q?Math.round(Math.hypot(p[3]-q[3],p[4]-q[4])):999})()`); const cv = (await evs(A)).filter(e => e[0] === c0[0] || e[0] === c1[0]), i0 = cv.findIndex(e => e[0] === c1[0]);
  K(ch && i0 > 0 && /^gr\./.test(cv[i0][1]) && /^gr\./.test(cv[i0 - 1][1]) && cv[i0 - 1][0] === c0[0], 'จ1 ชาวเมืองสองคนเจอกันหน้าร้าน ทักกันและคุยกันเป็นเสียงสลับกัน', { ch, cv });
  K(gap <= 14, 'จ2 สองคนยืนคุยกันใกล้กันไม่เกิน 14 ก้าว ไม่เดินหนีไปก่อนแล้วค่อยพูด', gap);
  for (const P of X) await P.ev(`(${PP}.clr(),${PP}.PS.pause=0,1)`);
  const er = await A.ev(`[${AK}.AS.err,${PP}.PS.err]`), r = await rules(A), c = await chk(A); K(er[0] === 0 && er[1] === 0, 'ฉ1 ไม่มีความผิดพลาดของระบบถามตอบและชาวเมือง', er); K(!r.bad.length && !r.err, 'ฉ2 ตัวกันของโลกปัจจุบันผ่านทุกข้อ', r); K(!c.length, 'ฉ3 ตัวตรวจเบื้องหลังว่าง', c);
  K(!A.errs(/ERR_FAILED/).length && !B.errs(/ERR_FAILED/).length, 'ฉ5 ไม่มีข้อผิดพลาดในคอนโซลทั้งสองเครื่อง', [A.errs().slice(0, 2), B.errs().slice(0, 2)]);
  await A.ev('(HOOK.askCz=null,1)'); await A.ev("window.__MW.run('all').length"); K(await wait(A, `HOOK.askCz===${AK}.hear`, 8000), 'ฉ4 ตัวตอบหลุดแล้วตัวซ่อมต่อกลับเอง');
  console.log(`ผ่าน ${ok} ไม่ผ่าน ${ng}`); await H.close(); process.exit(ng ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(2) });
