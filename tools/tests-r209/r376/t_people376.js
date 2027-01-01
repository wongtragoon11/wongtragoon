'use strict';
// รอบ 376 ชุดทดสอบชาวเมืองที่ใช้ชีวิตจริงและเสียงพูดทยอยโหลด แบบผู้เล่นจริง: เปิดเกมจริง ยืนในร้านสะดวกซื้อ ฟังชาวเมืองเดินเข้ามาซื้อของ ขับรถมาจอดหน้าร้านในจราจรจริง กด Enter คุยด้วย และเน็ตล่มแล้วอ่านเป็นข้อความแทน
// ใช้: node --no-warnings tools/tests-r209/r376/t_people376.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { boot, key, hear, wait, tp, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const fs = require('fs'), path = require('path');
let ok = 0, ng = 0; const K = (c, w, x) => { if (c) ok++; else { ng++; console.log('FAIL', w, x === undefined ? '' : J(x).slice(0, 700)) } };
const PP = 'window.__MW.sys.people';
(async () => {
  const idx = JSON.parse(fs.readFileSync(path.join(process.env.IPO_DIR, 'voice', 'index.json'), 'utf8')), pid = Object.keys(idx.people).filter(p => /^c\d\d$/.test(p)).sort()[0];
  const { H, X } = await boot(process.argv[2], [['คนฟังสามเจ็ดหก', 'r376a@test.x']]), A = X[0];
  await A.ev(`(${PP}.PS.pause=1,${PP}.clr(),1)`); // หยุดตารางจริงของชาวเมือง ชุดนี้เรียกมาทีละคนเอง คนอื่นจะไม่เดินมาปนตอนนับ
  const ci = await A.ev(`${PP}.CIT.findIndex(c=>c[0]===${J(pid)})`);
  // ก ตารางและตัวกัน
  K((await A.ev(`${PP}.selfT()`)).length === 0, 'ก1 ตัวตรวจตัวเองของชาวเมืองว่าง', await A.ev(`${PP}.selfT()`));
  const st = await A.ev(`${PP}.cities().map(id=>{const s=${PP}.stores(id)[0];return [id,!!(s&&s.lane&&s.curb),${PP}.resAll(id).length,${PP}.res(id).length]})`), nv = Object.keys(idx.people).filter(p => /^c\d\d$/.test(p) && +p.slice(1) <= 48).length /* คนที่ 49 ขึ้นไปเป็นคนเมืองหลวง */;
  K(st.length >= 4 && st.every(s => s[1] && s[2] >= 4 && s[3] >= 1), 'ก2 ทุกเมืองที่มีร้านมีจุดจอดหน้าร้านจากกราฟถนนจริงและมีชาวเมือง', st);
  K(await wait(A, `!!(${PP}.VX.idx&&${PP}.man(${J(pid)}))`, 15000), 'ก3 สารบัญและรายการเสียงของชาวเมืองโหลดได้');
  K(await A.ev(`${PP}.cities().every(id=>${PP}.res(id).length===${nv})`), 'ก3ข คนที่ออกมาได้มีเท่าจำนวนคนที่มีชุดเสียงในสารบัญ ไม่มีคนไร้เสียง', nv);
  await wait(A, `(()=>{const P=${PP};return !!P.man(P.CIT[P.visits('mw1',1000)[0].c][0])})()`, 15000); // รถออกมาเมื่อเสียงของคนนั้นมาแล้วเท่านั้น (รอบ 378)
  const sd = await A.ev(`(()=>{const P=${PP},a=P.visits('mw1',1000),b=P.visits('mw1',1000),c=P.carsAt('mw1',Math.floor(a[0].t/1000));return {same:JSON.stringify(a)===JSON.stringify(b),n:a.length,car:c.length,veh:P.CIT[a[0].c][4]}})()`);
  K(sd.same && sd.n >= 1 && (sd.veh === 'walk' ? sd.car === 0 : sd.car === 1), 'ก4 ใครมาร้านตอนไหนคิดได้ค่าเดิมทุกครั้ง และคนมีรถมีรถเข้าถนนในวินาทีเดียวกัน', sd);
  // ข เดินเข้ามาซื้อของ ผู้เล่นยืนในร้าน
  await tp(A, 341, 322); await sleep(600);
  await A.ev(`(${PP}.PS.ev.length=0,${PP}.begin({v:'t|1|0',c:${ci}},${PP}.stores('mw1')[0],''),1)`);
  K(await A.ev(`Object.keys(${PP}.E).length===1&&W.some(w=>w.pp===${J(pid)})`), 'ข1 ชาวเมืองออกมาอยู่บนแผนที่ มีจุดให้กดคุย');
  K(await A.ev(`!window.__MW.sys.phone.dvPts('mw1').some(w=>w.pp||/กด Enter คุย/.test(w.n))`), 'ข1ข ชาวเมืองที่เดินอยู่ไม่ถูกนับเป็นจุดรับส่งของงานขับรถ');
  const done = await wait(A, `Object.keys(${PP}.E).length===0`, 240000); K(done, 'ข2 มาร้านจบครบบทภายใน 4 นาที', await A.ev(`Object.keys(${PP}.E).map(k=>[${PP}.E[k].i,${PP}.E[k].A.length,${PP}.E[k].busy])`));
  const ev = await A.ev(`${PP}.PS.ev.map(e=>[e[1],e[2],e[6]])`), tg = ev.filter(e => e[0] === pid).map(e => e[1]), at = t => tg.findIndex(x => x.startsWith(t));
  K(at('sh.in') >= 0 && at('sh.put') > at('sh.in') && at('sh.pay') > at('sh.put') && at('sh.bye') > at('sh.pay'), 'ข3 ได้ยินเขาทักตอนเข้า วางของ จ่ายเงิน และลา ตามลำดับจริง', tg);
  K(ev.length && ev.every(e => typeof e[2] === 'string' && e[2].length > 1 && !badSay([e[2]]).length), 'ข4 ทุกประโยคที่พูดมีข้อความจริง ไม่มีคำเสีย', ev);
  const buy = await A.ev(`(()=>{const L=${PP}.LAST[${J(pid)}],PR=window.__MW.sys.shop.PROD;return L&&L.buy?{g:L.buy.g,tot:L.buy.tot,sum:L.buy.g.reduce((s,k)=>s+(PR[k]?PR[k].p:NaN),0)}:null})()`);
  K(buy && buy.g.length >= 1 && buy.tot === buy.sum && buy.tot > 0, 'ข5 ของที่ซื้อมีจริงในร้านและยอดเงินเท่าผลรวมราคาจริง', buy);
  K(await A.ev(`!W.some(w=>w.pp)&&${PP}.Q.length===0`), 'ข6 จบแล้วไม่เหลือจุดคุยค้างบนแผนที่และคิวพูดว่าง');
  // ค ขับรถมาจอดหน้าร้านในจราจรจริง ผู้เล่นยืนหน้าร้าน
  const s0 = await A.ev(`(()=>{const s=${PP}.stores('mw1')[0];return {ln:s.lane.ln,s:s.lane.s,curb:s.curb,door:s.door}})()`);
  await A.ev(`(walk=false,posAllow(),S.x=${s0.door[0] + 3},S.y=${s0.door[1] - 4},posNote(),1)`); await sleep(500);
  await A.ev(`(()=>{const P=${PP};window.__o376=P.carsAt;window.__c376={n:0,give:0,seen:0};P.carsAt=(id,k)=>{const c=window.__c376,T=window.__MW.sys.traffic;if(id!=='mw1')return [];c.n++;if(T.czOf('czT376')){c.seen=1;return []}if(c.seen||c.give>=1)return [];c.give++;return [{id:'czT376',t:'car',ln:${J(s0.ln)},s:${s0.s},v:'T376'}]}})()`);
  const alive = await wait(A, `!!window.__MW.sys.traffic.czOf('czT376')`, 120000), rs0 = await A.ev(`window.__MW.sys.traffic.TF.reset|0`); await sleep(6000); await A.ev(`(window.__MW.sys.traffic.LS().simT-=60000,1)`); await sleep(1500);
  const kept = await A.ev(`(()=>{const T=window.__MW.sys.traffic;return [(T.TF.reset|0),!!T.czOf('czT376'),window.__c376.give,T.TF.czKeep|0]})()`);
  K(alive && kept[0] > rs0 && kept[1] && kept[2] === 1 && kept[3] >= 1, 'ค0 เครื่องช้าจนจราจรถูกสร้างใหม่ รถของชาวเมืองยังอยู่คันเดิม', [rs0, kept]);
  const parked = await wait(A, `(()=>{const u=window.__MW.sys.traffic.czOf('czT376');return !!u&&u.ph===1})()`, 540000), cz = await A.ev(`window.__MW.sys.traffic.czOf('czT376')`);
  console.log('วัดได้ รถชาวเมือง ' + J(await A.ev(`(()=>{const T=window.__MW.sys.traffic,L=T.LS();return {c:window.__c376,live:L.live,pend:L.pend.length,V:L.V.length,drop:T.TF.drop,err:T.TF.err,z:window.__MW.zid}})()`)));
  K(parked, 'ค1 รถของชาวเมืองวิ่งมาในจราจรจริงและจอดสนิทหน้าร้าน', cz);
  K(parked && Math.hypot(cz.x - s0.curb[0], cz.y - s0.curb[1]) < 14, 'ค2 จุดที่รถจอดอยู่หน้าประตูร้าน', [cz, s0.curb]);
  await A.ev(`(${PP}.PS.ev.length=0,${PP}.begin({v:'T376',c:${ci}},${PP}.stores('mw1')[0],'czT376'),1)`);
  K(await wait(A, `${PP}.PS.ev.some(e=>/^car\\.(park|rain|hot)/.test(e[2]))`, 15000), 'ค3 ลงจากรถแล้วพูดกับตัวเองข้างรถ ได้ยินจากหน้าร้าน', await A.ev(`${PP}.PS.ev.map(e=>e[2])`));
  // ง กด Enter คุยกับเขาตอนเดินมา
  const near = await wait(A, `(()=>{const e=Object.values(${PP}.E)[0];return !!e&&!!e.w&&Math.hypot(e.x-S.x,e.y-S.y)<12})()`, 20000);
  await A.ev(`(()=>{const e=Object.values(${PP}.E)[0];e.hold=Date.now()+40000;posAllow();S.x=e.w.x+1;S.y=e.w.y;posNote()})()`); await wait(A, `(${PP}.UN[${J(pid)}]||0)<Date.now()&&${PP}.Q.length===0`, 12000); await sleep(300); await A.ev(`(${PP}.PS.ev.length=0,1)`);
  const t0 = await A.ev(`${PP}.PS.talk`), y1 = await hear(A, () => key(A, 'Enter', 400), 4500), own = await A.ev(`${PP}.PS.ev.filter(e=>e[5]===1).map(e=>[e[2],e[6]])`);
  K(near && await A.ev(`${PP}.PS.talk`) === t0 + 1 && own.length === 1, 'ง1 กด Enter ที่ตัวเขาแล้วเขาพูดตอบเป็นเสียง 1 ประโยค', { y1, own });
  K(!badSay(y1).length && !y1.some(t => /พูดว่า/.test(t)), 'ง2 ได้เสียงแล้วไม่อ่านข้อความซ้ำ', y1);
  // จ เน็ตล่ม: ประโยคที่ยังไม่เคยโหลด อ่านเป็นข้อความแทนภายใน 3 วินาที ไม่ค้าง
  H.voiceDown = true; await A.ev(`(()=>{const P=${PP};P.VX.lru.slice().forEach(n=>HOOK.voxDrop(n));P.VX.lru.length=0;P.VX.whole={};P.UN[${J(pid)}]=0;const e=Object.values(P.E)[0];e.talkT=0;e.hold=Date.now()+30000})()`); await sleep(2600);
  const y2 = await hear(A, () => key(A, 'Enter', 400), 4200); H.voiceDown = false;
  K(y2.some(t => /พูดว่า /.test(t)) && !badSay(y2).length, 'จ1 โหลดเสียงไม่ได้ อ่านคำพูดเป็นข้อความแทน', y2);
  await A.ev(`(()=>{const e=Object.values(${PP}.E)[0];if(e)e.hold=0;${PP}.VX.down=0})()`);
  const done2 = await wait(A, `Object.keys(${PP}.E).length===0`, 240000); K(done2, 'ฉ1 ซื้อของเสร็จ เดินกลับมาขึ้นรถ จบบท');
  K(await wait(A, `(()=>{const u=window.__MW.sys.traffic.czOf('czT376');return !u||u.ph===2})()`, 20000), 'ฉ2 รถสตาร์ทออกจากหน้าร้านไปต่อในจราจร', await A.ev(`window.__MW.sys.traffic.czOf('czT376')`));
  await A.ev(`(${PP}.carsAt=window.__o376,1)`);
  await A.ev(`(${PP}.PS.pause=0,1)`); K(await wait(A, `Object.keys(${PP}.E).length>=1||window.__MW.sys.traffic.LS().V.some(u=>u.cz)`, 300000), 'ซ1 เปิดตารางจริงคืนแล้ว ชาวเมืองออกมาเองตามเวลาภายใน 5 นาที');
  // ช ความจำ ตัวกัน และความผิดพลาด
  const mem = await A.ev(`({lru:${PP}.VX.lru.length,max:${PP}.VX.MAX,vn:HOOK.VXN.n,verr:HOOK.VXN.err,perr:${PP}.PS.err})`);
  K(mem.lru <= mem.max && mem.vn === mem.lru && mem.verr === 0 && mem.perr === 0, 'ช1 เสียงที่เก็บไว้ไม่เกินเพดาน นับตรงกับเครื่องเสียง และไม่มีความผิดพลาด', mem);
  const r = await rules(A), c = await chk(A); K(r.bad.length === 0 && !r.err, 'ช2 ตัวกันของโลกปัจจุบันผ่านทุกข้อ', r); K(c.length === 0, 'ช3 ตัวตรวจเบื้องหลังว่าง', c);
  K(A.errs(/ERR_FAILED/).length === 0, 'ช4 ไม่มีข้อผิดพลาดในคอนโซล', A.errs(/ERR_FAILED/).slice(0, 3));
  console.log(`ผ่าน ${ok} ไม่ผ่าน ${ng}`); await H.close(); process.exit(ng ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(2) });
