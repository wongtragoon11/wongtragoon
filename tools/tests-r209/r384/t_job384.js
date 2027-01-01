'use strict';
// ชุดทดสอบรอบ 384 ส่วนงานเดิมทำได้ทุกเมือง (กฎเหล็กข้อ 60 ผู้บงการสั่ง 1 ม.ค. 2570 14:57) แบบผู้เล่นจริง กดปุ่มจริง เงินเข้าจริง
// ก ทุกเมืองรวมเมืองที่เพิ่งสร้างด้วยปุ่ม มีที่ทำงานครบทุกอย่าง เดินถึงจริง คิดทีละนิดไม่ค้าง   ข ทำงานเดินสาย 12 อย่าง งานประจำจุด ขายของเก่า เก็บขยะ และส่งอาหารจนได้เงินในเมืองอื่น
// ค ออกจากเมืองกลางงาน กดรัว ย่านรื่นรมย์เหมือนเดิม   ง ตัวกันฟ้อง ซ่อม เงียบ
// ใช้: node --no-warnings tools/tests-r209/r384/t_job384.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { T, done } = require('../r201/lib'), { boot, key, hear, wait, pick, playMode, menuAt, rules, chk, setv, tx, badSay, g, sleep } = require('../r218/lib218');
const M = 'window.__MW', CR = M + '.sys.career', JB = M + '.sys.job', JZ = M + '.sys.jz', PH = M + '.sys.phone', D = M + '.sys.dist', J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_job384.js ไฟล์เกม'); process.exit(2); }
  const { H, X } = await boot(file, [['คนทำงานสามแปดสี่', 't384j@test.x']]), A = X[0], ALL = []; let r, s, t;
  const go = (x, y) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,${M}.tick(),1)`), ear = async (f, ms) => { const l = await hear(A, f, ms); ALL.push(...l); return l; };
  const at = async id => { const p = await A.ev(`(()=>{const z=${D}.zmOf(${J(id)});const a=z.arr||[250,262];return [z.X0+a[0],z.Y0+a[1]]})()`); await go(p[0], p[1]); await wait(A, `${M}.zid===${J(id)}`, 5000); await wait(A, `!!${JZ}.C.T.get(${J(id)})&&!${JZ}.C.g`, 20000); };
  const ptGo = async k => { const p = await A.ev(`(()=>{const w=W.find(w=>w&&w.npc===${J(k)}&&w.z===${M}.zid);return w?[w.x,w.y,w.n]:null})()`); if (!p) return null; await go(p[0], p[1]); return p[2]; };
  const cash = () => g(A, 'cash'), full = () => tx(A, 'd.hun=900;d.thi=900;d.ene=900;d.fit=600');
  const reach = id => A.ev(`(()=>{const D=${D},z=D.zmOf(${J(id)}),R=${JZ}.of(${J(id)});const a0=z.arr;if(!z.arr)z.arr=[250,262];try{D.reach(z)}finally{z.arr=a0}const bad=[];for(const k of ['gate','chk','tree','leaf','pts'])for(const a of R[k]){const l=a.x-z.X0,t=a.y-z.Y0;if(!z.DIR[t*z.NW+l]||!D.walkAt(a.x,a.y))bad.push([k,a.lab||a.n,l,t])}return {bad:bad.slice(0,5),low:${JZ}.lowOf(R),n:['gate','chk','tree','leaf'].map(k=>R[k].length),txt:R.gate.concat(R.chk,R.tree).filter(a=>${M}.txtBad(a.lab)||!/^[ก-๙0-9A-Za-z]/.test(a.lab)||/^[ัิีึืุู็่้๊๋์ํำ]/.test(a.lab)).slice(0,4),dup:new Set(R.gate.map(a=>a.lab)).size}})()`);
  /* เพิ่งข้ามโลก เสียงของสองโลกค้างพร้อมกันชั่วครู่ (B260-01) รอให้คืนหน่วยความจำก่อน แล้วไม่นับคำเตือนที่ออกก่อนเริ่มทดสอบ หลังจากนี้นับทุกครั้ง */
  await wait(A, '(()=>{const a=window.__MW.sys.audio.AS;return a.inT>0&&Date.now()-a.inT>20000&&window.__AUDIO.KQ.sec<560})()', 45000); const KQW = /ถอดรหัสเสียงค้างไว้มากเกินไป/, e0 = A.errs().filter(e => KQW.test(String(e))).length, errs = () => { let n = 0; return A.errs().filter(e => !(KQW.test(String(e)) && ++n <= e0)); };
  // ---------- ก ----------
  await full();
  const K = H.th.maker; K.o.owner = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); const md = K.put({ d: { k: 'm', n: 'เมืองงานสามแปดสี่', w: 500, sf: 'm5grass', z: 'mw2', x: 12750, y: 40307 } }).d, NT = md.id, NX = md.r[0], NY = md.r[1], road = (n, P) => K.put({ d: { k: 'r', n, z: NT, L: 2, P: P.map(p => [NX + p[0], NY + p[1]]) } }).d, rd1 = road('งานหนึ่ง', [[40, 250], [460, 250]]), rd2 = road('งานสอง', [[250, 40], [250, 460]]);
  for (const q of [md, rd1, rd2]) K.on({ id: q.id, on: 1 }); await wait(A, `(window.__MK350.pull(),${D}.ZD.has(${J(NT)})&&${D}.RDZ.has(${J(NT)}))`, 20000);
  const CT = ['mw2', 'mw3', 'mw4', NT], R0 = {}; for (const id of CT) { await at(id); R0[id] = await reach(id); }
  T('ก1 ทุกเมืองมีที่ทำงานครบ (หน้าอาคาร จุดตรวจ ต้นไม้ ใบไม้ จุดรับงาน 5 จุด) ทุกจุดเดินถึงจริง ชื่อไม่เพี้ยน', CT.every(id => R0[id] && R0[id].bad && !R0[id].bad.length && !R0[id].low.length && !R0[id].txt.length), R0);
  r = await A.ev(`({sl:${JZ}.C.sl,max:Math.round(${JZ}.C.max),err:${JZ}.C.err,bgt:${JZ}.BGT})`); T('ก2 หาที่ทำงานแบบคิดทีละนิด แต่ละครั้งไม่เกิน 60 มิลลิวินาที ไม่มีข้อผิดพลาด', r.sl > 4 && r.max <= 60 && r.err === 0, r);
  r = await A.ev(`(()=>{const C=${CR},o={};for(const j of C.JOBS)if(j.eng==='route'&&j.src!=='sec'){const L=C.cands(j);o[j.id]=[L.length,j.cnt]}return o})()`); T('ก3 งานเดินสายทุกงานมีจุดพอในเมืองที่เพิ่งสร้าง', Object.values(r).length === 11 && Object.values(r).every(a => a[0] >= a[1]), r);
  r = await A.ev(`(()=>{const C=${M}.sys.capital,o={n:0,bad:[]};for(const q of C.ZT){C.load(q.id);const R=${JZ}.of(q.id);if(!R||${JZ}.lowOf(R).length)o.bad.push([q.id,R?${JZ}.lowOf(R):0]);else o.n++}return o})()`); T('ก4 เมืองหลวงกับทางหลวง 15 ผืนมีที่ทำงานครบทุกผืน', r.n === 15 && !r.bad.length, r);
  // ---------- ข ----------
  await at('mw2'); await full(); const nm = await ptGo('mwcrv'); s = await ear(() => menuAt(A), 300); r = await A.st();
  T('ข1 บอร์ดงานของชุมชนในย่านแสงตะวัน กด Enter แล้วมีงาน 9 อย่าง พูดว่าชุมชน ไม่พูดถึงหมู่บ้านหรือย่านรื่นรมย์', /ชุมชน/.test(nm || '') && r.mode === 'menu' && r.items.filter(x => /^งาน/.test(x)).length === 9 && !r.items.concat(r.t, s).some(x => /หมู่บ้าน|รื่นรมย์|ป้อมยาม/.test(String(x))), { nm, items: r.items, t: r.t });
  // ทำจริงหนึ่งรอบต่องาน: รับงาน ไปทุกจุด กด Enter จริง ได้เงินตรงตาราง
  const DO = await A.ev(`${CR}.JOBS.filter(j=>j.eng==='route'&&j.src!=='sec'&&!j.coll&&!j.quiz).map(j=>[j.id,j.cnt,j.pay,j.bd,j.win?j.win[0]:-1])`), res = [];
  for (const q of DO) {
    await playMode(A); await full(); await ptGo({ vill: 'mwcrv', park: 'mwpark', store: 'mwjob' }[q[3]]); const c0 = await cash(); if (q[4] >= 0) await A.ev(`(()=>{const j=${CR}.JM[${J(q[0])}];window.__W9=j.win;j.win=null;return 1})()`);
    const sy = await ear(() => A.ev(`(${CR}.take(${J(q[0])}),1)`), 150); if (q[4] >= 0) await A.ev(`(${CR}.JM[${J(q[0])}].win=window.__W9,1)`);
    let n = 0; for (let i = 0; i < q[1] && await A.ev(`${CR}.C.k===${J(q[0])}`); i++) { const p = await A.ev(`(()=>{const w=${CR}.tgt();return w?[w.x,w.y]:null})()`); if (!p) break; await go(p[0], p[1]); const l = await ear(() => key(A, 'Enter', 130), 0); if (l.some(x => /ได้ \d+ บาท/.test(x))) n++; }
    await sleep(60); const c1 = await cash(); res.push([q[0], n, q[1], c1 - c0, q[1] * q[2], await A.ev(`${CR}.C.k`), sy[0]]);
  }
  T('ข2 งานเดินสาย 9 อย่างในย่านแสงตะวัน ทำครบรอบด้วยปุ่ม Enter จริง เงินเข้าครบทุกชิ้น', res.length === 9 && res.every(a => a[1] === a[2] && a[3] >= a[4] && a[3] <= a[4] * 1.16 && a[5] === ''), res);
  await playMode(A); await full(); await ptGo('mwcrt'); let c0 = await cash(); await ear(() => A.ev(`(${CR}.take('jrecy'),1)`), 150); for (let i = 0; i < 6; i++) { if (await A.ev(`!${CR}.C.r||${CR}.C.r.sell===1`)) break; const p = await A.ev(`(()=>{const w=${CR}.tgt();return [w.x,w.y]})()`); await go(p[0], p[1]); await ear(() => key(A, 'Enter', 130), 0); }
  await ptGo('mwcrt'); await menuAt(A); r = await pick(A, /^ขายของเก่า/); await sleep(300); let c1 = await cash(); T('ข3 เก็บของเก่าหกหลังแล้วขายที่รถรับซื้อของเก่าของเมืองนี้ ได้เงินเข้าจริง', !r.err && c1 > c0 && await A.ev(`${CR}.C.k===''`), [r, c0, c1]);
  await ptGo('mwcrv'); c0 = await cash(); await ear(() => A.ev(`(${CR}.take('jmeter'),1)`), 100); { const p = await A.ev(`(()=>{const w=${CR}.tgt();return [w.x,w.y]})()`); await go(p[0], p[1]); } await ear(() => key(A, 'Enter', 250), 0); const use = await A.ev(`${CR}.C.r&&${CR}.C.r.qz?${CR}.C.r.qz.use:-1`); r = await pick(A, new RegExp('^' + use + ' หน่วย')); await sleep(200); c1 = await cash();
  T('ข4 จดมิเตอร์น้ำในเมืองอื่น เลือกหน่วยถูกได้ 4 บาท', c1 - c0 === 4, [use, r, c0, c1]); await A.ev(`(${CR}.routeEnd(''),1)`);
  // งานประจำจุด: ไม้กั้นกับแผงเครื่องดื่ม
  await playMode(A); await full(); const gn = await ptGo('mwcrg'); c0 = await cash(); await menuAt(A); r = await pick(A, /^เริ่มงานประจำไม้กั้น/); await A.ev(`(${CR}.C.s?${CR}.C.s.next=0:0,1)`); await wait(A, `!!(${CR}.C.s&&${CR}.C.s.cust)`, 5000); const dec = await A.ev(`${CR}.C.s&&${CR}.C.s.cust?${CR}.GDEC[${CR}.C.s.cust.dec]:''`); await ear(() => key(A, 'Enter', 250), 0); const r2 = await pick(A, new RegExp('^' + dec + '$')); await sleep(250); c1 = await cash();
  T('ข5 ประจำไม้กั้นทางเข้าชุมชน มีรถมา เลือกถูก ได้ 5 บาท', /ไม้กั้นทางเข้าชุมชน/.test(gn || '') && !r.err && !r2.err && c1 - c0 === 5, [gn, r, r2, dec, c0, c1]); await A.ev(`(${CR}.shiftEnd(''),1)`);
  await playMode(A); await tx(A, "d.bag.water=5"); const vn = await ptGo('mwcrk'); c0 = await cash(); await menuAt(A); r = await pick(A, /^เริ่มงานขายเครื่องดื่มเย็น/); await A.ev(`(${CR}.C.s?(${CR}.C.s.cust={cat:'cw',t:'ลูกค้าขอซื้อน้ำดื่มเย็น',due:Date.now()+40000}):0,1)`); const so = await A.ev(`${CR}.serve({k:'water'})`); await sleep(200); c1 = await cash();
  T('ข6 ตั้งแผงเครื่องดื่มริมทางในเมืองอื่น ขายน้ำดื่มได้เงิน', /ริมทาง/.test(vn || '') && !r.err && so === true && c1 > c0, [vn, r, so, c0, c1]); await A.ev(`(${CR}.shiftEnd(''),1)`);
  // เก็บขยะ
  await playMode(A); await full(); await ptGo('mwpark'); s = await ear(() => A.ev(`(${JB}.parkStart(),1)`), 200); let picked = 0; for (let i = 0; i < 5; i++) { const p = await A.ev(`(()=>{const w=${JB}.litNear();return w?[w.x,w.y,w.z]:null})()`); if (!p) { await sleep(700); continue; } await go(p[0], p[1]); await ear(() => key(A, 'Enter', 200), 0); picked = await A.ev(`${JB}.J.park?${JB}.J.park.picked:0`); }
  c0 = await cash(); /* อ่านก่อนเลื่อนเวลา ค่าจ้างเข้าเร็วกว่าที่อ่านได้ */ await A.ev(`(${JB}.J.park.t0-=6*60000,${JB}.J.park.last=Date.now(),1)`); await wait(A, `${JB}.J.park&&${JB}.J.park.got>0`, 7000); c1 = await cash(); T('ข7 เก็บขยะริมทางในเมืองอื่นด้วยปุ่ม Enter ครบเวลาได้ค่าจ้าง 5 บาท', picked >= 3 && c1 - c0 === 5, [picked, c0, c1, s]);
  s = await ear(() => A.ev(`(${JB}.parkEnd(''),1)`), 200);
  // ส่งอาหารด้วยแอปในโทรศัพท์
  await playMode(A); await full(); s = await ear(() => A.ev(`(${PH}.online(),${PH}.O.next=0,1)`), 300); await wait(A, `!!${PH}.O.off`, 8000); const od = await A.ev(`${PH}.O.off?[${PH}.O.off.o.lab,${PH}.O.off.o.m,${PH}.O.off.o.pay,${PH}.O.off.o.p.z]:null`); await ear(() => A.ev(`(${PH}.accept(),1)`), 200); await ptGo('mwjob'); await menuAt(A); r = await pick(A, /^รับถุงของออเดอร์/); await sleep(300);
  const dw = await A.ev(`${JB}.J.del?[${JB}.J.del.w.x,${JB}.J.del.w.y,${JB}.J.del.w.n,${JB}.J.del.pay]:null`); c0 = await cash(); if (dw) { await go(dw[0], dw[1]); await ear(() => key(A, 'Enter', 350), 0); } c1 = await cash();
  T('ข8 เปิดรับงานส่งอาหารในเมืองอื่น ออเดอร์เด้ง รับถุงที่ร้านของเมืองนี้ ส่งหน้าบ้านในเมืองเดียวกัน ได้ค่าส่ง', !!od && od[3] === 'mw2' && !r.err && !!dw && c1 - c0 >= dw[3] && c1 - c0 <= dw[3] + 20, [od, r, dw, c0, c1, s]);
  await A.ev(`(${PH}.offline(''),1)`); await sleep(300);
  /* เมืองหลวงจริง อาคารจริงของผัง */
  { await playMode(A); await at('mwc7'); await full(); const n9 = await ptGo('mwcrv'); await ear(() => A.ev(`(${CR}.take('jpost'),1)`), 150); const p = await A.ev(`(()=>{const w=${CR}.tgt();return w?[w.x,w.y,${CR}.C.r.stops[0].lab]:null})()`), a = await cash(); let l = []; if (p) { await go(p[0], p[1]); l = await ear(() => key(A, 'Enter', 130), 0); } const c = await cash(); T('ข9 เมืองหลวงย่านตลาดกลาง รับงานส่งจดหมายที่บอร์ดแล้วส่งหน้าอาคารจริง ได้เงิน', !!n9 && !!p && c > a && l.some(x => /ได้ \d+ บาท/.test(x)), [n9, p, a, c, l]); await A.ev(`(${CR}.routeEnd(''),1)`); await at('mw2'); }
  // ---------- ค ----------
  await playMode(A); await full(); await ptGo('mwcrv'); for (let i = 0; i < 6; i++) await A.ev(`(${CR}.take('jpost'),1)`); const n1 = await A.ev(`[${CR}.C.k,W.filter(w=>w&&w.npc==='mwcrx').length,${CR}.C.z]`); s = await ear(async () => { await go(12300, 40276); await sleep(700); }, 300); r = await A.ev(`[${CR}.C.k,W.filter(w=>w&&w.npc==='mwcrx').length,${M}.zid]`);
  T('ค1 กดรับงานรัว 6 ครั้งได้งานเดียวจุดเดียว ข้ามไปอีกเมืองงานเลิก บอกผล ไม่มีจุดค้าง', n1[0] === 'jpost' && n1[1] === 1 && n1[2] === 'mw2' && r[0] === '' && r[1] === 0 && r[2] === 'mw1' && s.some(x => /ออกจากเขตงานแล้ว เลิกงานส่งจดหมาย/.test(x)), [n1, r, s]);
  await go(12305, 40276); await menuAt(A); r = await A.st(); await playMode(A); await A.ev(`(${CR}.take('jpost'),1)`); const q9 = await A.ev(`[${CR}.C.r&&${CR}.C.r.stops[0].lab,${CR}.C.r&&${CR}.C.r.w.z]`); T('ค2 ย่านรื่นรมย์เหมือนเดิม บอร์ดพูดว่าหมู่บ้าน จุดส่งเป็นบ้านในซอยรื่นรมย์', /หมู่บ้าน/.test(r.t || '') && /ซอยรื่นรมย์/.test(q9[0] || '') && q9[1] === 'mw1', [r.t, q9]); await A.ev(`(${CR}.routeEnd(''),1)`);
  // ---------- ง ----------
  const er0 = errs(); /* ระหว่าง ง1 เราเอาจุดออกเอง ตัวกันต้องฟ้อง ข้อความช่วงนั้นถูกต้องแล้ว ไม่นับ ก่อนและหลังนับทุกข้อความ */
  await at('mw3'); await A.ev(`(()=>{const i=W.findIndex(w=>w&&w.jz===1&&w.z==='mw3');W.splice(i,1);return 1})()`); const b0 = await A.ev(`${M}.G.filter(g=>/^jz_/.test(g.id)).map(g=>[g.id,!!g.ok()])`); await wait(A, `${M}.G.filter(g=>/^jz_/.test(g.id)).every(g=>g.ok())`, 15000); const b1 = await A.ev(`${M}.G.filter(g=>/^jz_/.test(g.id)).map(g=>[g.id,!!g.ok()])`);
  T('ง1 จุดรับงานของเมืองหายไป ตัวกันฟ้อง แล้วตัวซ่อมวางคืนเอง', b0.some(a => !a[1]) && b1.length === 3 && b1.every(a => a[1]), [b0, b1]);
  await sleep(4500); const n9 = errs().length, erX = () => er0.concat(errs().slice(n9));
  r = await A.ev(`(()=>{const put=HOOK.voxPut('v_t384',new Uint8Array(400),1),is=[];(window.__R5DGH||[]).forEach(f=>{try{f(is)}catch(e){}});HOOK.voxDrop('v_t384');return [put,is.map(String)]})()`); const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/; r[1] = r[1].filter(x => !ROAM.test(x) && /ลำดับประจำ/.test(x)); T('ง3 เสียงพูดของคนที่ทยอยโหลดมาก่อนตัวตรวจตอนเริ่ม ไม่ถูกฟ้องว่าเสียงไม่มีลำดับ', r[0] === true && !r[1].length, r);
  for (const q of [rd2, rd1, md]) K.on({ id: q.id, on: 0 }); await wait(A, `(window.__MK350.pull(),!${D}.ZD.has(${J(NT)}))`, 15000); await sleep(6000); const ru = await rules(A), ck = await chk(A); T('ง2 ลบเมืองที่สร้างแล้วตัวกันทุกตัวเงียบ ไม่มีข้อความเสีย คอนโซลสะอาด', !ru.bad.length && ru.err === 0 && !ck.length && !badSay(ALL).length && !erX().length, { ru, ck, bad: badSay(ALL).slice(0, 4), er: erX().slice(0, 3), e0, mid: errs().slice(er0.length, n9) });
  await H.close(); process.exit(done('รอบ 384 งานเดิมทำได้ทุกเมือง') ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
