'use strict';
// ชุดทดสอบรอบ 393 ร้านของผู้เล่นมีลูกค้าจริง (B393-01): คนในเมืองเดินเข้าร้าน สั่ง จ่ายเงิน เดินออก พนักงานที่จ้างยืนหลังเคาน์เตอร์ เจ้าของรู้ยอด สองเครื่องเห็นตรงกัน กับเซิร์ฟเวอร์ตัวจริง
// A เจ้าของร้าน (คอมพิวเตอร์)  B คนที่เดินผ่าน (โทรศัพท์จำลอง)   ใช้: node --no-warnings tools/tests-r209/r393/t_shop393.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(100); } };
const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|บัตร/, UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_shop393.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), BZ = H.th.S.biz, A = wrap(await H.client('เจ้าของสามเก้าสาม', 's393a@test.x', { ctx: await H.mkCtx() })), B = wrap(await H.client('คนผ่านสามเก้าสาม', 's393b@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })), heard = [];
  const M = 'window.__MW', X = M + '.sys.biz', CP = M + '.sys.cpeople', says = async (P, t) => { const L = (await P.says(t)).map(String); heard.push(...L); return L; }, got = (P, t, re, ms) => until(async () => (await says(P, t)).find(x => re.test(x)), ms || 8000);
  const uA = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); for (const P of [A, B]) { await P.play(); await P.focus(); }
  const go = (P, x, y) => P.ev(`(walk=false,goal=null,S.hp=mhp(),posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,1)`);
  for (const P of [A, B]) { await P.ev(`(${M}.sys.act.go(),1)`); await until(async () => /^mw/.test((await P.st()).z || ''), 12000); await sleep(900); await P.play(); }
  // ห้องให้เช่าจริงในผังย่านตลาดกลาง ห้องละหนึ่งแบบ
  const NM = 'กาแฟหอม', S1 = 'มาลี', S2 = 'วิชัย', ZT = 'mwc7', KID = await A.ev(`(()=>{const C=${M}.sys.capital;C.load('${ZT}');const o={};for(const h of C.houses('${ZT}'))if(/^kbz\\d$/.test(h.k)&&!o[h.k])o[h.k]=h.kid;return o})()`), h1 = KID.kbz2, h2 = KID.kbz1; await B.ev(`(${M}.sys.capital.load('${ZT}'),1)`);
  const wOf = (P, kid, npc) => P.ev(`(()=>{const L=W.filter(w=>w.kid==='${kid}'&&w.npc==='${npc}');return L.map(w=>[w.x,w.y,w.n])})()`), c0 = (await wOf(A, h1, 'mwbz'))[0], k0 = (await wOf(A, h1, 'mwbs'))[0];
  const mkD = (k, t, o) => Object.assign({ o: uA, t, k, z: ZT, nm: 'ร้านทดสอบ', on: 0, till: 1000, s: {}, pr: {}, st: [[S1, 1], [S2, 0]], ru: BZ.now() + 9e7, rp: 50, set: 1000, n: 0, r: 0 }, o || {});
  BZ.hour = () => 12; BZ.D.set(h1, mkD('kbz2', 'cafe', { nm: NM, s: Object.fromEntries(['cham', 'chla', 'chcp', 'ciam', 'cies', 'cila', 'cimo', 'cith', 'cigt', 'cico', 'croi', 'dnut'].map(g => [g, 40])) })); BZ.save(h1, 1);
  await until(async () => await A.ev(X + '.X.ok') === 1 && await B.ev(X + '.X.ok') === 1, 20000); for (const P of [A, B]) await P.ev(`(${X}.X.v=-1,${X}.pull(),1)`); await until(() => A.ev(`${X}.X.me.has('${h1}')`), 8000); let r, t, s;

  console.log('ก: พนักงานและสถานะร้าน');
  await go(A, c0[0], c0[1]); await go(B, c0[0] + 1, c0[1]); await until(() => BZ.EY.size === 2, 8000); r = await until(async () => { const a = await wOf(A, h1, 'mwbw'), b = await wOf(B, h1, 'mwbw'); return a.length === 2 && J(a) === J(b) ? a : false; }, 8000);
  const beh = await A.ev(`(()=>{const D=${M}.sys.dist;return W.filter(w=>w.npc==='mwbw').map(w=>{const a=D.arAt(w.x,w.y);return [String(a&&a.n),!!${M}.blk(w.x,w.y)]})})()`);
  T('ก1 พนักงานที่จ้างสองคนยืนหลังเคาน์เตอร์ คนละช่อง สองเครื่องเห็นที่เดียวกัน', !!r && r[0][2] === 'พนักงาน' + S1 + ' คล่องงาน (กด Enter คุยด้วย)' && r[1][2].includes(S2 + ' มือใหม่') && r[0].slice(0, 2).join() !== r[1].slice(0, 2).join() && beh.every(b => /หลังเคาน์เตอร์/.test(b[0]) && !b[1]), [r, beh]);
  await sleep(6000); T('ก2 ร้านยังไม่เปิด ไม่มีลูกค้า', BZ.cnt.vis === 0, BZ.cnt);
  await go(A, k0[0], k0[1]); await A.press('enter', 400); s = await until(async () => { const q = await A.st(); return String(q.t || '').includes(NM) ? q : false; }, 6000); T('ก3 เมนูเจ้าของบรรทัดแรกบอกว่ายังไม่ได้เปิดร้าน', !!s && /^ยังไม่ได้เปิดร้าน/.test(s.items[0]), s);

  console.log('ข: ลูกค้าเดินเข้าร้านจริง');
  const till0 = BZ.D.get(h1).till; t = await A.mark(); const tO = Date.now(); await A.ev(`(mn.i=mn.items.findIndex(x=>/^เปิดร้าน/.test(x.t)),1)`); await A.press('enter', 300); await A.ev("(mode='play',mn=null,1)"); await go(A, c0[0] + 2, c0[1] + 2);
  r = await until(async () => { const q = `(()=>{const P=${M}.sys.people;return Object.keys(P.E).filter(k=>/\\|biz\\|/.test(k)).map(k=>[k,Math.round(P.E[k].x),Math.round(P.E[k].y),P.E[k].w&&P.E[k].w.n])})()`, a = await A.ev(q), b = await B.ev(q); return a.length && b.length && a[0][0] === b[0][0] ? [a, b] : false; }, 25000); const t1 = Date.now() - tO;
  T('ข1 เปิดร้านแล้วลูกค้าคนแรกเดินมาภายใน 20 วินาที สองเครื่องเห็นคนเดียวกัน', !!r && t1 < 20000 && Math.hypot(r[0][0][1] - r[1][0][1], r[0][0][2] - r[1][0][2]) <= 3, [t1, r]);
  const k1 = r && r[0][0][0], tr = []; for (let i = 0; i < 90; i++) { const q = await A.ev(`(()=>{const e=${M}.sys.people.E[${J(k1)}];return e?[+e.x.toFixed(1),+e.y.toFixed(1)]:null})()`); if (q) tr.push(q); else if (tr.length > 5) break; await sleep(500); }
  const dC = tr.map(p => Math.hypot(p[0] - c0[0], p[1] - c0[1])), mn = Math.min(...dC), jump = Math.max(...tr.slice(1).map((p, i) => Math.hypot(p[0] - tr[i][0], p[1] - tr[i][1]))); const pub = await A.ev(`(()=>{const C=${CP},p=C.places('${ZT}').find(q=>q.id==='${h1}'),R=C.bzPath(p,'${ZT}',1);return [R.length,R.every((c,i)=>!i||Math.abs(c[0]-R[i-1][0])+Math.abs(c[1]-R[i-1][1])===1),R.every(c=>!${M}.blk(c[0],c[1])||/car_/.test(String(${M}.bumpK&&${M}.bumpK(c[0],c[1])||'')))]})()`);
  T('ข2 เดินจากทางเท้าเข้าประตูถึงเคาน์เตอร์ แล้วเดินออก ไม่กระโดด ไม่ทะลุกำแพง', dC[0] > 8 && mn < 2.5 && dC[dC.length - 1] > 8 && jump < 4 && pub[0] >= 20 && pub[1] && pub[2], [dC.filter((d, i) => i % 6 === 0).map(Math.round), mn, jump, pub]);
  r = await got(A, t, /^คุณ\S+ ซื้อ.+ \d+ \S+ ได้ \d+ บาท$/, 30000); const d1 = BZ.D.get(h1); T('ข3 เจ้าของได้ยินว่าใครซื้ออะไรกี่บาท เงินเข้าร้านจริง', !!r && d1.till > till0 && d1.n >= 1, [r, d1.till - till0, d1.n]);
  const bs = (await B.says(0)).map(String).filter(x => /^คุณ\S+ ซื้อ/.test(x)); T('ข4 คนที่ไม่ใช่เจ้าของไม่ได้ยินยอดเงินของร้าน', bs.length === 0, bs);
  r = await A.ev(`[${CP}.PS.say,${CP}.PS.err,${X}.X.err,${CP}.PS.bz]`); T('ข5 มีเสียงคุยที่เคาน์เตอร์ ไม่ผิดพลาด', r[0] > 0 && r[1] === 0 && r[2] === 0, r);
  await go(A, k0[0], k0[1]); await A.press('enter', 400); s = await until(async () => { const q = await A.st(); return (q.items || []).some(x => /^กำลังขาย วันนี้ [1-9]/.test(x)) ? q : false; }, 6000); T('ข6 เมนูเจ้าของบอกว่ากำลังขาย กี่คน กี่บาท', !!s, s); await A.ev("(mode='play',mn=null,1)");

  console.log('ค: ของหมด ปิดร้าน ไม่อยู่ร้าน');
  { const d = BZ.D.get(h1); d.s = {}; t = await A.mark(); await go(A, c0[0], c0[1]); const z = BZ.VZ.get(h1); z.next = 0; r = await got(A, t, /^คุณ\S+ อยากได้.+ แต่ของหมด$/, 45000); T('ค1 ของหมด ลูกค้าถามแล้วเดินออก เจ้าของรู้ว่าขาดอะไร', !!r, [r, z.L.length]); Object.assign(d.s, { cham: 50, ciam: 50, cies: 50, cila: 50, cico: 50, cith: 50, chla: 50, chcp: 50, cimo: 50, cigt: 50, croi: 50, dnut: 50 }); }
  { const t2 = BZ.D.get(h1); await until(() => BZ.VZ.get(h1).L.some(v => !v.x), 40000); BZ.op(null, { a: 'on', h: h1, v: 0 }, uA); await sleep(700); r = BZ.VZ.get(h1).L.every(v => v.x); const n1 = BZ.cnt.vis; await sleep(5000); T('ค2 ปิดร้าน ลูกค้าเดินออก ไม่มีคนใหม่', r && BZ.cnt.vis === n1 && !t2.on, [r, n1, BZ.cnt.vis]); BZ.op(null, { a: 'on', h: h1, v: 1 }, uA); }
  await go(A, c0[0], c0[1] + 90); await until(() => !BZ.EY.has(uA), 8000); r = await wOf(A, h1, 'mwbw'); T('ค3 เดินออกห่าง เลิกรับข้อมูลร้าน ตัวพนักงานถูกเก็บ', !BZ.EY.has(uA) && r.length === 0, [r, BZ.EY.size]);
  { t = await A.mark(); BZ.sm.clear(); const d = BZ.D.get(h1); delete d.un; await until(() => d.un && d.un[0] > 0, 60000); const un = J(d.un); BZ.sums(); r = await got(A, t, new RegExp('^' + NM + ' ขายได้ \\d+ คน [\\d,]+ บาท$'), 6000); T('ค4 เจ้าของไม่อยู่ร้านก็ขายได้ เกมบอกยอด แล้วไม่บอกซ้ำ', !!r && !d.un, [un, r]); }

  console.log('ง: ยืนขายเอง');
  { await go(B, c0[0], c0[1] + 90); BZ.D.get(h1).st = []; await go(A, k0[0], k0[1]); await until(() => BZ.EY.has(uA), 8000); t = await A.mark(); await A.ev(`(${X}.workGo('${h1}'),1)`); r = await got(A, t, /^ยืนขายแล้ว/, 8000); const o = await got(A, t, /^ลูกค้าสั่ง/, 20000), e = await until(() => A.ev(`Object.keys(${M}.sys.people.E).filter(k=>/\\|biz\\|/.test(k)).length`), 6000), v = BZ.VZ.get(h1).L.find(v => v.w); T('ง1 ยืนขายเอง ลูกค้ามีตัวเดินเข้ามาแล้วสั่ง', !!r && !!o && !!e && !!v && v.g, [r, o, e, v]);
    const w = BZ.W.get(uA), d = BZ.D.get(h1), n0 = d.n; await sleep(500); await A.ev(`(${X}.send?0:0,1)`); BZ.serve(uA, w, w.c.g); T('ง2 ขายแล้วลูกค้าคนนั้นเดินออก', d.n === n0 + 1 && v.x > 0 && v.r === 1, v); BZ.wend(uA, ''); }

  console.log('จ: ตัวกัน');
  { BZ.D.get(h1).st = [[S1, 1]]; BZ.vtell(h1, { e: 'vf', st: BZ.D.get(h1).st }); await until(async () => (await wOf(A, h1, 'mwbw')).length === 1, 6000); const g = `${M}.G.find(g=>g.id==='bz_vis')`; await A.ev(`(${X}.X.T=Date.now()+30000,W.splice(W.findIndex(w=>w.npc==='mwbw'),1),${X}.VW.t=Date.now()-9000,1)`); const b0 = await A.ev(`!!${g}.ok()`); r = await until(() => A.ev(`!!${g}.ok()&&W.some(w=>w.npc==='mwbw')`), 15000); await A.ev(`(${X}.X.T=0,1)`); T('จ1 ตัวพนักงานหาย ตัวกันฟ้อง ตัวซ่อมใส่คืน', b0 === false && !!r, [b0, r]); }
  r = []; for (const P of [A, B]) r.push(await P.ev(`({bad:${M}.run('all').filter(r=>/^(bz_|cp_)/.test(r.id)).map(r=>r.id),E:Object.keys(${M}.E).filter(k=>/^(biz|cpeople)$/.test(k))})`)); T('จ2 ตัวกันเงียบทั้งสองเครื่อง ไม่มีคำเสีย เซิร์ฟเวอร์ไม่ผิดพลาด', r.every(x => !x.bad.length && !x.E.length) && !heard.some(x => BAD.test(x)) && BZ.err === 0, [r, heard.filter(x => BAD.test(x)).slice(0, 4), BZ.err, BZ.lastE]);
  const er = [A, B].flatMap(P => P.errs()).filter(e => !/^console: BG/.test(e) || /ธุรกิจ|คนเมือง/.test(e)); T('จ3 คอนโซลสะอาด', !er.length, er.slice(0, 4));
  await H.close(); process.exit(done('รอบ 393 ร้านมีลูกค้าจริง') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
