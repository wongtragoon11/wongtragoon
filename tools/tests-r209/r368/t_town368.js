'use strict';
// ชุดทดสอบรอบ 368 (กฎเหล็กข้อ 55 แบบแปลนของทุกเมือง ผู้บงการสั่ง 1 ม.ค. 2570 01:33) แบบผู้เล่นจริง 2 เครื่อง A คนขับ B คนนั่งและคนยืนข้างรถ กับเซิร์ฟเวอร์ไทยจำลอง
// ก ขับรถผ่านพุ่มไม้และเกาะกลางไม่ถูกเอาลงจากรถ (B368-01)   ข รถในจราจรวิ่งทุกเมือง รวมเมืองที่เพิ่งสร้าง ข้ามเมืองแล้วรถรอบตัวไม่หาย ไม่ชนคน
// ค งานขับรถไปทุกเมือง คนที่จุดรับและจุดส่ง เขาบอกเองตอนเสร็จ   ง เสียงประตูและฝาท้ายดัง คนข้างรถได้ยิน   จ ตัวกันฟ้อง ซ่อม เงียบ
// ใช้: node --no-warnings tools/tests-r209/r368/t_town368.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib'), L218 = require('../r218/lib218');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(90); } };
const CR = 'window.__MW.sys.car', TF = 'window.__MW.sys.traffic', PH = 'window.__MW.sys.phone', D = 'window.__MW.sys.dist', J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_town368.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), K = H.th.maker, A = wrap(await H.client('คนขับสามหกแปด', 't368a@test.x', { ctx: await H.mkCtx() })), B = wrap(await H.client('คนนั่งสามหกแปด', 't368b@test.x', { ctx: await H.mkCtx() }));
  K.o.owner = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); await until(async () => await A.ev('window.__MK350.ok') === 1 && await B.ev('window.__MK350.ok') === 1, 20000); await sleep(4000);
  const ev = async (P, c) => { const r = await P.ev(c); if (r && r.__err) throw new Error(r.__err + ' :: ' + c.slice(0, 160)); return r; };
  const go = (P, x, y, f) => ev(P, `(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},${f === undefined ? '' : 'S.f=' + f + ','}posNote(),mode='play',mn=null,window.__MW.tick(),1)`), ALL = [];
  const says = async (P, t) => { const l = (await P.says(t)).map(String); ALL.push(...l); return l; };
  for (const P of [A, B]) { await P.play(); await P.focus(); await ev(P, '(window.__MW.sys.act.go(),1)'); await until(async () => /^mw/.test((await P.st()).z || ''), 8000); await sleep(1200); await P.play(); await L218.spy(P); }
  await ev(A, `(window.__MW.sys.state.ST.tx(d=>{window.__MW.sys.state.ST.why('gm');d.cash=60000;d.crT=0;d.crE=0;d.hun=900;d.thi=900;d.ene=900}),1)`);
  const ua = await ev(A, 'HOOK.vc().MP.auth.currentUser.uid');
  const seat = (x, y, h, g) => ev(A, `(()=>{const C=${CR}.C;C.x=${x};C.y=${y};C.h=${h};C.tr=[[C.x,C.y,C.h]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;goal=null;mode='play';mn=null;C.f=45;C.on=1;C.eng=1;C.stU=0;C.g=${g};C.win=0;C.wp=0;C.sit0=1;C.stopT=Date.now()-11000;${CR}.cabSet(1);${CR}.ptSync();window.__MW.tick();return 1})()`);
  const M2 = await ev(A, `[${D}.zmOf('mw2').X0,${D}.zmOf('mw2').Y0]`), M1 = [12000, 40000];
  let t, r, s; const DEST = 'ปลายทาง' + 'ทดสอบ';

  console.log('ก: ขับรถผ่านที่ที่คนยืนไม่ได้');
  await go(A, M1[0] + 480, M1[1] + 330, 4); await sleep(800); await ev(A, `(${CR}.rent(0),1)`); await sleep(1200);
  await seat(M2[0] + 200, M2[1] + 296, 4, 1); await go(B, M2[0] + 197, M2[1] + 288, 2); await until(() => B.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`), 15000);
  for (let i = 0; i < 4 && !(await B.ev(`${CR}.RD.on`)); i++) { await B.play(); const p = await B.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return o?${CR}.exitCell(o):null})()`); if (p) await go(B, p[0], p[1]); await sleep(300); await B.press('enter', 700); if (((await B.st()).items || []).some(x => /^ขึ้นรถ/.test(x))) await L218.pick(B, /^ขึ้นรถ/); await until(() => B.ev(`${CR}.RD.on===1`), 4000); }
  const k0 = await ev(A, `${D}.D.kick`), kb = await ev(B, `${D}.D.kick`); t = await A.mark(); const tb = await B.mark();
  await A.play(); await A.focus(); await A.page.keyboard.down('ArrowUp'); const on9 = await until(() => A.ev(`!${D}.walkAt(S.x,S.y)`), 9000); await ev(A, `(${CR}.C.th=0,${CR}.C.v=0,1)`); await A.page.keyboard.up('ArrowUp'); await ev(A, `(${CR}.C.v=0,1)`);
  if (!(await A.ev(`!${D}.walkAt(S.x,S.y)`))) await seat(M2[0] + 200, M2[1] + 298, 4, 1);
  await sleep(9000); r = await ev(A, `[${CR}.C.on,${D}.walkAt(S.x,S.y),${D}.D.kick,S.x===${CR}.C.x&&S.y===${CR}.C.y,window.__MW.aboard()]`); const rb = await ev(B, `[${CR}.RD.on,${D}.D.kick,window.__MW.aboard()]`), sa = await says(A, t), sb = await says(B, tb);
  T('ก1 รถจอดทับเกาะกลางที่คนยืนไม่ได้นาน 9 วินาที คนขับและคนนั่งยังอยู่ในรถ ไม่มีใครถูกย้าย ไม่ได้ยินว่ายืนไม่ได้', on9 && r[0] === 1 && r[1] === false && r[2] === k0 && r[3] && r[4] && rb[0] === 1 && rb[1] === kb && rb[2] && !sa.concat(sb).some(x => /ยืนไม่ได้|ติดสิ่งกีดขวาง/.test(x)), [on9, r, k0, rb, sa.slice(-4), sb.slice(-4)]);
  r = await ev(A, `(()=>{const X=${CR}.C,o=[X.x,X.y,X.tr,S.x,S.y,X.h];try{X.x=S.x=12000+7;X.y=S.y=40000+7;X.tr=[[X.x,X.y,X.h]];return window.__MW.G.filter(g=>g.id==='w_pos'||g.id==='d_pos').map(g=>!!g.ok())}finally{[X.x,X.y,X.tr,S.x,S.y,X.h]=o}})()`);
  T('ก2 ตัวตรวจจุดยืนของย่านรื่นรมย์และของเมืองอื่นใช้ตัวถามเดียวกัน อยู่บนรถไม่ฟ้องทั้งสองตัว', r.length === 2 && r.every(Boolean), r);
  await seat(M2[0] + 200, M2[1] + 303, 6, 1); await B.play(); for (let i = 0; i < 3 && await B.ev(`${CR}.RD.on`); i++) await B.press('Escape', 1300);
  t = await B.mark(); await go(B, M2[0] + 230, M2[1] + 297); const moved = await until(() => B.ev(`${D}.walkAt(S.x,S.y)`), 9000); s = await says(B, t); T('ก3 คนเดินเท้าที่หลุดไปอยู่ในที่ยืนไม่ได้ ยังถูกพากลับมาเองเหมือนเดิม ข้อความสั้น', moved && s.some(x => /^ตรงนี้ยืนไม่ได้ ย้ายไปพื้นใกล้สุดแล้ว$/.test(x)), s);

  console.log('ข: รถในจราจรทุกเมือง');
  const m = K.put({ d: { k: 'm', n: 'เมืองสามหกแปด', w: 800, sf: 'm5grass', z: 'mw2', x: 12750, y: 40307 } }).d, X0 = m.r[0], Y0 = m.r[1], pt = P => P.map(p => [X0 + p[0], Y0 + p[1]]), road = (n, z, L, P) => K.put({ d: { k: 'r', n, z, L, P } }).d;
  const rA = road('ใหญ่สามหกแปด', m.id, 4, pt([[40, 400], [760, 400]])), rB = road('ขวางสามหกแปด', m.id, 2, pt([[300, 60], [300, 740]])), rC = road('เข้าเมืองสามหกแปด', 'mw2', 2, [[12901, 40210], [12971, 40210]]), lk = K.put({ d: { k: 'l', n: 'ต่อเมืองสามหกแปด', a: [rC.id, 1], b: [rA.id, 0] } }).d;
  /* รอบ 382: ถนนรองของเมืองหลวงอยู่ในทะเบียน RDZ เดียวกัน นับเฉพาะเขตที่ไม่ใช่เมืองหลวง */
  for (const q of [m, rA, rB, rC, lk]) K.on({ id: q.id, on: 1 }); const seen = await until(async () => { await ev(A, '(window.__MK350.pull(),1)'); return await A.ev(`${D}.ZD.has('${m.id}')&&${D}.LK.size===1&&[...${D}.RDZ.keys()].filter(z=>!/^mw[cw]\\d/.test(z)).length===2`) && await B.ev(`${D}.ZD.has('${m.id}')&&${D}.LK.size===1`); }, 20000);
  await seat(M1[0] + 480, M1[1] + 303, 6, 1); await A.press('Escape', 1300); const out = {}, spot = { mw1: [M1[0] + 200, M1[1] + 288], mw2: [M2[0] + 200, M2[1] + 288], mw3: [16000 + 357, 40000 + 200], mw4: [18000 + 541, 40000 + 380], [m.id]: [X0 + 200, Y0 + 392] };
  for (const id of Object.keys(spot)) { await go(B, spot[id][0], spot[id][1], 0); await sleep(1500); const a = await ev(B, `(()=>{const F=${TF};return {cid:F.cid(),n:F.n(),v:F.near(S.x,S.y,400).slice(0,60).map(u=>[u.id,u.x,u.y])}})()`); await sleep(2500); t = await B.mark(); await B.play(); await B.focus(); await B.press('t', 900); const q = await says(B, t), b = await ev(B, `(()=>{const F=${TF};return {v:F.near(S.x,S.y,500).map(u=>[u.id,u.x,u.y]),bad:window.__MW.G.filter(g=>/^tf_|^cy_/.test(g.id)&&!g.s&&!g.ok()).map(g=>g.id),dry:F.cid()==='mw1'?[]:[0,1,2,3,4,5,6,7].map(i=>F.dryZ(F.cid(),F.LS().simT+i*37e4,60))}})()`); const mv = a.v.filter(u => b.v.some(w => w[0] === u[0] && Math.hypot(w[1] - u[1], w[2] - u[2]) > 3)).length; out[id] = { cid: a.cid, n: a.n, mv, q: q.slice(-1)[0], bad: b.bad, dry: b.dry.map(d => [d.n, d.overlap, d.bad, d.stuck]) }; }
  const ids = Object.keys(spot);
  T('ข1 รถวิ่งเองทั้งสี่เมืองและในเมืองที่เพิ่งสร้าง รถขยับจริง ไม่ซ้อน ไม่ค้าง ไม่มีค่าเสีย ตัวกันของจราจรเงียบ', seen && ids.every(i => out[i].cid === i && (out[i].n < 6 || out[i].mv > 0) && !out[i].bad.length && (i === 'mw1' || Math.max(...out[i].dry.map(d => d[0])) >= 15 && out[i].dry.every(d => !d[1] && !d[2] && !d[3]))) && ids.reduce((a, i) => a + out[i].mv, 0) > 5, ids.map(i => [i, out[i].cid, out[i].n, out[i].mv, out[i].bad.join(' '), out[i].dry.map(d => d.join('.')).join(' ')]));/* กลางคืนของเกมรถน้อย เมืองเล็กมีช่วงที่ไม่มีรถเลยได้ (วัดได้ mw3 0 คัน 1 ใน 8 ช่วง) จึงวัดความหนาแน่นจาก 8 ช่วงเวลาของวันในเกม ไม่ขึ้นกับเวลาที่รันชุดทดสอบ */
  T('ข2 กด T ฟังรถได้ทุกเมือง บอกชื่อถนนที่ยืนอยู่จริง', /ถนนเลียบเมือง/.test(out.mw1.q) && /ถนนเลียบเมือง/.test(out.mw2.q) && /ถนนหน้าสถานีรถไฟ/.test(out.mw3.q) && /ถนนอู่ทอง/.test(out.mw4.q) && out[m.id].q.includes('ถนน' + rA.n) && ids.every(i => /ขาไป/.test(out[i].q) && out[i].q.length <= 200), ids.map(i => out[i].q));
  { const x0 = 16000 + 361; await go(B, x0, 40000 + 230, 0); let hit = 0, near = 0; for (let i = 0; i < 60; i++) { const q = await ev(B, `(()=>{const L=${TF}.near(S.x,S.y,12);return [L.some(u=>u.v>=.3&&Math.abs(u.x-S.x)<1&&Math.abs(u.y-S.y)<u.len/2),L.some(u=>u.v<.3)]})()`); if (q[0]) hit++; if (q[1]) near++; await sleep(250); } T('ข3 ยืนกลางถนนในเมืองอื่น 15 วินาที ไม่มีรถวิ่งทับ รถจอดรอหรือยังมาไม่ถึง', hit === 0, [hit, near]); }
  { await go(B, 12600 - 3, 40000 + 288, 2); await sleep(3500); const a = await ev(B, `${TF}.near(12601,40297,130).filter(u=>u.hx!==0&&u.v>1).map(u=>[u.id,u.x,u.hx])`); await B.play(); await B.focus(); for (let i = 0; i < 7; i++) await B.press('ArrowUp', 170); await sleep(500); const b = await ev(B, `[${TF}.cid(),S.x,${TF}.near(12601,40297,220).map(u=>[u.id,u.x])]`), keep = a.filter(u => b[2].some(w => w[0] === u[0] && Math.abs(w[1] - u[1]) < 60)).length, can = a.filter(u => u[1] + u[2] * 45 > 12601 - 140).length; T('ข4 เดินข้ามจากย่านรื่นรมย์ไปย่านแสงตะวัน รถรอบตัวเป็นคันเดิมวิ่งต่อ ไม่หายตอนข้ามเส้น', b[0] === 'mw2' && b[1] > 12600 && (can < 3 || keep >= Math.ceil(can * .6)), [a.length, can, keep, b[0], b[1]]); }

  if (process.env.STOP368) { await H.close(); return done(); }
  console.log('ค: งานขับรถไปทุกเมือง');
  await ev(A, `(${CR}.C.t=5,${CR}.wantAll&&${CR}.wantAll(5),1)`);/* รถสปอร์ต ได้งานส่งพัสดุ */
  await seat(M2[0] + 430, M2[1] + 303, 6, 1); await A.play();
  r = await ev(A, `(()=>{const P=${PH},V=P.DV,o={zs:P.dvZs(),pts:{}};o.zs.forEach(z=>o.pts[z]=P.dvPts(z).length);V.far=1;o.far=[];for(let i=0;i<6;i++){const j=P.dvPick();if(j)o.far.push([j.kd,(window.__MW.zone(j.p.x,j.p.y)||{}).id,(window.__MW.zone(j.d.x,j.d.y)||{}).id,j.m,j.fare,j.dl,j.pn!==j.rn])}V.far=0;const n=P.dvPick();o.near=n&&(window.__MW.zone(n.d.x,n.d.y)||{}).id;V.far=-1;return o})()`);
  T('ค1 งานมีจุดรับส่งในทุกเมืองที่ถนนถึงกัน เมืองที่มีแต่ถนนก็มี งานข้ามเมืองบอกชื่อเมืองปลายทาง ราคาตามระยะจริง', r.zs.includes('mw1') && r.zs.includes('mw2') && r.zs.includes(m.id) && r.zs.every(z => r.pts[z] > 5) && r.far.length >= 4 && r.far.every(j => j[0] === 'parcel' && j[1] === 'mw2' && j[2] !== 'mw2' && r.zs.includes(j[2]) && j[3] > 80 && j[4] >= 60 && j[6]) && r.far.some(j => /ย่าน|เมือง/.test(j[5])) && r.near === 'mw2', r);
  t = await A.mark(); await ev(A, `(${PH}.dvOn(),${PH}.DV.next=0,1)`); await until(() => A.ev(`!!${PH}.DV.off`), 40000);
  // จุดรับอยู่ข้างรถ จุดส่งอยู่ย่านรื่นรมย์ใกล้เส้นแบ่ง ขับข้ามเมืองจริง
  await ev(A, `(()=>{const j=${PH}.DV.off.j;j.kd='parcel';j.g='กล่องพัสดุ 2 กล่อง';j.p={x:${M2[0] + 425},y:${M2[1] + 303},n:'หน้าตึกทดสอบ'};j.pl='หน้าตึกทดสอบ';j.d={x:${M1[0] + 560},y:${M1[1] + 303},n:'ปลายทางทดสอบ'};j.dl='ปลายทางทดสอบ ย่านรื่นรมย์';j.fare=80;return 1})()`);
  await go(B, M2[0] + 430, M2[1] + 308, 0); await sleep(900); await L218.sl(A); await L218.ac(A); await L218.sl(B); await L218.ac(B); const cash0 = await ev(A, `window.__MW.sys.state.ST.get('cash')`); await ev(A, `(${CR}.C.v=0,${PH}.dvAcc(),1)`);
  await B.ev(`(()=>{window.__RXC=[];const q=HOOK.drRx;HOOK.drRx=function(c,x,y,o){window.__RXC.push([String(c),Math.max(Math.abs(x-S.x),Math.abs(y-S.y))]);return q?q.apply(this,arguments):undefined};return 1})()`);
  await ev(A, `(()=>{window.__VXB=[];const q=HOOK.voxAt;HOOK.voxAt=function(){const r=q.apply(this,arguments);if(r)window.__VXB.push(arguments[7]||'');return r};return 1})()`);
  const w1 = await ev(A, `W.filter(w=>w.dvn).map(w=>({n:w.n,z:w.z,ok:${D}.walkAt(w.x,w.y),d:Math.max(Math.abs(w.x-${M2[0] + 425}),Math.abs(w.y-${M2[1] + 303}))}))`), talk = await ev(A, `(()=>{const w=W.find(w=>w.dvn);return w?[!!NPC7.mwdvn,(NPC7.mwdvn(w),1)]:null})()`);
  const ride = await until(() => A.ev(`!!${PH}.DV.acc&&${PH}.DV.acc.ph==='ride'`), 40000); await sleep(3500); s = await says(A, t); const snA = await L218.sl(A), acB = await B.ev('window.__RXC'), w2 = await ev(A, `W.filter(w=>w.dvn).map(w=>({n:w.n,z:w.z}))`), vo = await ev(A, `window.__MW.sys.citizen.CZ.ev.dvt|0`), vb = await ev(A, 'window.__VXB');
  T('ค2 คนฝากของยืนรอที่จุดรับ เดินไปหาและคุยได้ รับของเสร็จเขาบอกเองพร้อมเสียงคน แล้วคนรับของไปยืนรอที่จุดส่งในอีกเมือง', ride && w1.length === 1 && /ที่จุดรับ \(กด Enter คุยด้วย\)$/.test(w1[0].n) && w1[0].ok && w1[0].d <= 6 && w1[0].z === 'mw2' && talk && talk[0] && s.some(x => /รอฝาก.+อยู่$/.test(x)) && s.some(x => /^คุณ.+บอกว่าฝาก.+ด้วย$/.test(x)) && s.some(x => /^ไปส่ง/.test(x) && x.includes(DEST)) && w2.length === 1 && /ที่จุดส่ง/.test(w2[0].n) && w2[0].z === 'mw1' && vo >= 1 && vb.includes('plv'), [ride, w1, talk, s.slice(-6), w2, vo, vb]);
  const RR = await ev(A, `${CR}.drOf(5,'r')`);
  T('ง1 รับพัสดุแล้วได้ยินเสียงเปิดท้ายรถและปิดท้ายรถ ทั้งคนขับและคนที่ยืนข้างรถ', RR.length === 4 && RR[0] === 'r_mwcrso_1' && snA.some(x => String(x).includes(RR[0])) && snA.some(x => String(x).includes(RR[1])) && acB.some(x => x[0] === RR[2] && x[1] <= 12) && acB.some(x => x[0] === RR[3]), [RR, snA.slice(-14), acB.slice(-14)]);
  t = await A.mark(); await A.play(); await ev(A, `(${CR}.C.g=2,${PH}.dvNav(),1)`); const end = await until(() => A.ev(`!${PH}.DV.acc&&${PH}.DV.n===1`), 150000); await sleep(1500); s = await says(A, t); r = await ev(A, `({z:window.__MW.zid,on:${PH}.DV.on,cash:window.__MW.sys.state.ST.get('cash'),w:W.filter(w=>w.dvn).map(w=>w.n),drv:${CR}.C.on})`);
  T('ค3 รถขับข้ามเมืองไปส่งเอง งานไม่หลุด ถึงแล้วคนรับของบอกว่าได้รับครบ ได้เงินครบ แอปยังเปิดรับงานต่อ', end && r.z === 'mw1' && r.on === 1 && r.drv === 1 && r.cash === cash0 + 80 && s.some(x => /^คุณ.+บอกว่าได้รับ.+ครบแล้ว ได้ 80 บาท$/.test(x)) && !s.some(x => /ปิดรับงาน|ยืนไม่ได้/.test(x)), [end, r, cash0, s.slice(-6)]);
  await sleep(14500); r = await ev(A, `W.filter(w=>w.dvn).length`); T('ค4 ส่งเสร็จแล้วคนรับของอยู่ต่อครู่หนึ่งแล้วเดินไป ไม่ค้างอยู่ในเมือง', r === 0, r);

  console.log('ง: เสียงประตูและฝาท้าย');
  r = await ev(A, `(()=>{const A9=window.__MW.sys.audio,C=${CR},o=[];C.CT.forEach((T,i)=>['w','p','r'].forEach(k=>{const d=C.drOf(i,k);d.slice(0,2).forEach((f,j)=>{const P=A9.PLA9[d[2+j]];o.push([T.k,k,f,A9.drG(f),P&&P[0][1],A9.PLR9[d[2+j]]])})}));return o})()`);
  T('ง2 รถทั้ง 9 รุ่น ประตูคนขับ ประตูผู้โดยสาร และฝาท้าย ดังเต็มที่ (อย่างน้อย 1.5 เท่าของเดิม) คนรอบตัวดังเท่าคนทำ ได้ยินไกล 55 ก้าวขึ้นไป', r.length === 54 && r.every(q => q[3] >= .9 && q[3] <= 2 && q[4] === q[3] && q[5] >= 55), r.filter(q => !(q[3] >= .9 && q[4] === q[3] && q[5] >= 55)));
  { const tsv = require('fs').readFileSync(require('path').join(__dirname, '../../soundlib/heard.tsv'), 'utf8').split('\n').map(l => l.split('\t')), tb9 = await ev(A, 'window.__MW.sys.audio.DR9'), bad = Object.keys(tb9).filter(n => { const q = tsv.find(l => l[0] === n); return !q || Math.abs(+q[6] - tb9[n][0]) > .15 || Math.abs(+q[7] - tb9[n][1]) > .15; }); T('ง3 ค่าความดังของไฟล์ที่ใช้คิด ตรงกับที่วัดไว้ในทะเบียนเสียงทุกไฟล์', Object.keys(tb9).length >= 24 && !bad.length, bad); }

  console.log('จ: ตัวกันและตัวซ่อม');
  const G = (P, id) => `window.__MW.G.find(g=>g.id==='${id}')`; r = await ev(A, `(()=>{const o={},g=id=>window.__MW.G.find(q=>q.id===id),A9=window.__MW.sys.audio,run=(id,br)=>{const a=!!g(id).ok();br();const b=!!g(id).ok();g(id).fix();return [a,b,!!g(id).ok()]};
    o.door=run('au_door368',()=>{A9.PLA9.mwrcrto[0][1]=.2});o.npc=run('ph_npc368',()=>{delete NPC7.mwdvn});o.who=run('ph_dvn368',()=>{${PH}.DVN.till=0;W.push({z:'mw1',n:'ค้าง',x:12300,y:40300,npc:'mwdvn',dvn:1,mw:1,fk:1})});
    o.city=run('cy_city368',()=>{const V=${D}.cvOf('${m.id}');V.rb=['พัง']});return o})()`);
  T('จ1 แกล้งทำให้เสีย 4 เรื่อง (เสียงประตูเบา คนคุยไม่ได้ คนค้าง กราฟถนนเสีย) ฟ้อง ซ่อม แล้วเงียบ', Object.values(r).every(q => q[0] === true && q[1] === false && q[2] === true), r);
  await A.play(); await B.play(); await go(B, M2[0] + 200, M2[1] + 288, 0); await sleep(6500); const hz = []; for (const P of [A, B]) { const a = await L218.rules(P), c = await L218.chk(P); hz.push([a.bad, a.err, a.E, c]); }
  T('จ2 ตัวกันทุกข้อเงียบทั้งสองเครื่อง ไม่มีข้อผิดพลาด', hz.every(q => !q[0].length && q[1] === 0 && !q[3].length), hz);
  T('จ3 ข้อความที่ได้ยินทั้งชุดไม่มีคำเสีย', L218.badSay(ALL).length === 0 && ALL.length > 20, L218.badSay(ALL).slice(0, 5));
  await H.close(); done();
})().catch(e => { console.error('CRASH', e); process.exit(1); });
