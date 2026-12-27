// รอบ 335 (ผู้บงการสั่ง 26 ธ.ค. 2569 04:03 เสียงล้อรถตามพื้นจริง ในรถกับนอกรถ ล้อหน้าก่อนล้อหลัง ฝน หลุม เบรก ทุกคนได้ยินเหมือนกัน)
// ชุดทดสอบแบบผู้เล่นจริง 3 เครื่อง A คนขับ B ยืนข้างถนน C ผู้โดยสาร กับเซิร์ฟเวอร์ตัวจริงของชุดทดสอบ กดปุ่มขับจริง แล้วเทียบเสียงที่แต่ละเครื่องสั่งเล่นจริง
// ก แผ่นเหล็กหน้าก่อนหลัง / ข สามเครื่องตรงกัน / ค ในรถกับนอกรถ / ง ฝน / จ เบรก / ฉ เปลี่ยนพื้นทีละเพลา / ช รถ 9 รุ่น / ซ โลกผู้ฝึกตน / ฌ เสียงไม่ค้าง ตัวกัน ตัวซ่อม / ญ ตัวตรวจ
// ใช้: node tools/tests-r209/r335/t_tyre335.js index.html   (ด่านรันกับ IPO_TH=1) ตัวช่วยคัดลอกจาก r324/t_car324.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, L210 = require('../r210/lib210');
const { key, pick, playMode, tx, rules, chk, J } = require('../r218/lib218');
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const CR = 'window.__MW.sys.car', TY = 'window.__MW.sys.tyre';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r335/t_tyre335.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), A = wrap(await H.client('คนขับสามห้า', 'r335a@test.x', {})), B = wrap(await H.client('คนยืนสามห้า', 'r335b@test.x', {})), C = wrap(await H.client('คนนั่งสามห้า', 'r335c@test.x', {})), ALL = [A, B, C];
  for (const P of ALL) await L210.setup(P);
  const until = async (P, code, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { const v = await P.ev(code); if (v && !v.__err) return true; await sleep(100) } return false };
  const ua = await A.ev('HOOK.vc().MP.auth.currentUser.uid');
  const at = (P, x, y) => P.ev(`(walk=false,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,1)`);
  const put1 = (x, y, h, g) => A.ev(`(()=>{const C=${CR}.C;C.x=${x};C.y=${y};C.h=${h};C.tr=[[C.x,C.y,C.h]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;mode='play';mn=null;C.f=40;C.on=1;C.eng=1;C.stU=0;C.g=${g};C.win=0;C.wp=0;C.stopT=Date.now();${CR}.cabSet(1);${CR}.ptSync();${TY}.kill('own',1);return 1})()`);
  // ย้ายรถทีละไม่เกิน 30 ช่อง: ผู้โดยสารฟังตำแหน่ง 9 ช่องรอบตัว รถกระโดดไกลกว่านั้นหายจากสายตาเขา (การขับจริงไม่กระโดด)
  const put = async (x, y, h, g) => { for (let i = 0; i < 12; i++) { const p = await A.ev('[S.x,S.y]'), on = await C.ev(`${CR}.RD.on`), d = Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y)); if (!on || d <= 30) break; await put1(p[0] + Math.sign(x - p[0]) * Math.min(30, Math.abs(x - p[0])), p[1] + Math.sign(y - p[1]) * Math.min(30, Math.abs(y - p[1])), h, 1); const q = await A.ev('S.x'); await until(C, `Math.abs(S.x-${q})<=2`, 6000) } return put1(x, y, h, g) };
  const model = t => A.ev(`(()=>{const C=${CR}.C;C.t=${t};C.rpm=0;${TY}.kill('own',1);${CR}.wantAll&&${CR}.wantAll(${t});${CR}.ptSync();return ${CR}.CT[${t}].k})()`);
  const log0 = async () => { for (const P of ALL) await P.ev(`(${TY}.TY.log=[],1)`) }, log = P => P.ev(`(${TY}.TY.log||[]).map(e=>({kd:e.kd,ax:e.ax,x:e.x,y:e.y,at:Math.round(e.at||e.t),v:Math.round((e.v||0)*10)/10,s:Math.round((e.s||0)*100)/100,in:e.in,k:e.k}))`);
  const wx = async v => { for (const P of ALL) await P.ev(`(window.__MW.sys.wx.set(${J(v)}),${TY}.TY&&(${TY}.TY.wT=0),1)`) };
  const loops = P => P.ev(`(()=>{const o=[];${TY}.TR.forEach((t,k)=>o.push({k:k==='own'||k==='ride'?k:'other',in:t.in,m:t.k,v:Math.round(t.v*10)/10,sk:t.sk?1:0,f:[...t.vo.values()].map(q=>[q.f,Math.round(q.w*1000)/1000,Math.round(q.s.playbackRate.value*100)/100,Math.round(q.l.frequency.value),q.bus])}));return o})()`);
  const sum = (L, re) => (L || []).filter(f => !re || re.test(f[0])).reduce((a, f) => a + f[1], 0);
  await sleep(1200); for (const P of ALL) await L210.goMw(P); await sleep(1500);
  await tx(A, 'd.cash=60000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(0),1)`); await sleep(900); await wx({ I: 0, th: 0, W: 0, U: 0 });
  const g = await A.ev("(()=>{const W0=window.__MW.sys.world;return {x:W0.X0,y:W0.Y0,n:[W0.RD.w0,W0.RD.w1],s:W0.RD.sn1}})()"), PX = g.x + 226, RY = g.y + g.n[1] - 2, seat = await A.ev(`${CR}.CT[0].seat`);
  // เจ้าของนั่งก่อน แล้ว C เดินมาขึ้นรถด้วยปุ่มจริง
  await put(PX - 60, RY, 2, 1); await A.ev(`(${CR}.C.sit0=1,${CR}.C.stopT=Date.now()-11000,1)`); await at(B, PX + 1, g.y + g.s - 1);
  await until(C, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.s===1})()`, 15000);
  for (let i = 0; i < 3 && !(await C.ev(`${CR}.RD.on`)); i++) { await playMode(C); const p = await C.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return o?${CR}.exitCell(o):null})()`); if (p) await at(C, p[0], p[1]); await sleep(300); await key(C, 'Enter', 700); await pick(C, /^ขึ้นรถ/); await until(C, `${CR}.RD.on===1`, 4000) }
  const rd = await C.ev(`${CR}.RD.on`); T('ก0 C ขึ้นรถของ A เป็นผู้โดยสาร', rd === 1, { rd, seat });
  await until(A, `${TY}.FILES.concat(${TY}.EXT).every(f=>HOOK.eng2.buf(f)||(HOOK.eng2.want(f),false))`, 20000); await until(B, `${TY}.FILES.concat(${TY}.EXT).every(f=>HOOK.eng2.buf(f)||(HOOK.eng2.want(f),false))`, 20000); await until(C, `${TY}.FILES.concat(${TY}.EXT).every(f=>HOOK.eng2.buf(f)||(HOOK.eng2.want(f),false))`, 20000);
  // ขับด้วยปุ่มจริง: เหยียบคันเร่งจนพ้นที่หมาย แล้วเบรกหรือปล่อย
  const run = async (gear, stop, br) => { await A.ev(`(${CR}.C.g=${gear},1)`); await playMode(A); await A.page.keyboard.down('ArrowUp'); const t0 = Date.now(), S9 = []; while (Date.now() - t0 < 25000) { const p = await A.ev('[S.x,S.y]'); if (stop(p)) break; const L = await Promise.all(ALL.map(loops)); S9.push(L); await sleep(90) } await A.page.keyboard.up('ArrowUp'); if (br) await key(A, 'ArrowDown', 60); return S9 };
  const stopNow = async () => { await A.ev(`(${CR}.C.th=0,${CR}.C.br=1,1)`); await until(A, `${CR}.C.v===0`, 15000); await sleep(900) };

  // ---------- ก ข ค แผ่นเหล็ก สามเครื่อง ----------
  await log0(); const S1 = await run(2, p => p[0] > PX + 14); await stopNow(); const L1 = await Promise.all(ALL.map(log)), st = L1.map(L => L.filter(e => e.kd === 'st' && Math.abs(e.x - PX) < 1));
  const ge = st.map(s => s.length === 2 ? { o: s.map(e => e.ax).join(), ms: s[1].at - s[0].at, v: s[0].v } : { n: s.length }), wb = await A.ev(`(()=>{const T=${CR}.CT[0];return ${TY}.axf(T)+${TY}.axr(T)})()`);
  T('ก1 ล้อหน้าทับแผ่นเหล็กก่อน ล้อหลังตามมา ห่างกันเท่าช่วงล้อหารความเร็ว ทั้งสามเครื่อง', ge.every(q => q.o === '0,1' && q.ms > wb / q.v * 1000 * .45 && q.ms < wb / q.v * 1000 * 2.2), { ge, wb });
  const sig = L => L.filter(e => /^(st|mh|ho|kb)$/.test(e.kd) && e.x > PX - 45 && e.x < PX + 12).map(e => e.kd + e.ax + ':' + e.x + ',' + e.y).sort(), s9 = L1.map(sig), miss = (a, b) => a.filter(q => !b.includes(q));
  T('ข1 หลุม ฝาท่อ แผ่นเหล็ก จุดเดียวกันทั้งคนขับ ผู้โดยสาร และคนข้างถนน', s9[0].length >= 2 && !miss(s9[0], s9[2]).length && !miss(s9[2], s9[0]).length && miss(s9[1], s9[0]).length === 0 && s9[1].length >= 2, { n: s9.map(q => q.length), ac: miss(s9[0], s9[2]).slice(0, 4), ba: miss(s9[1], s9[0]).slice(0, 4) });
  const jt = L1[0].filter(e => e.kd === 'jt' && e.ax === 0).map(e => e.x); T('ข2 รอยต่อถนนคอนกรีตดังทุก 10 เมตร', jt.length >= 5 && jt.slice(1).every((x, i) => (x - jt[i]) % 10 === 0), { jt });
  const pk = (S, i, k) => S.map(L => (L[i].find(t => t.k === k) || { f: [], v: 0 })).filter(t => t.v > 6), a9 = pk(S1, 0, 'own'), c9 = pk(S1, 2, 'ride'), b9 = pk(S1, 1, 'other');
  const inn = t => t.f.some(f => /tyin/.test(f[0])) && t.f.every(f => f[4] === 'skill'), out = t => !t.f.some(f => /tyin/.test(f[0])) && t.f.every(f => f[4] === 'pl');
  T('ค1 คนขับกับผู้โดยสารได้ยินแบบห้องโดยสาร คนข้างถนนได้ยินแบบนอกรถ คนละชุดเสียง', a9.length > 3 && c9.length > 3 && b9.length > 2 && a9.filter(inn).length >= a9.length * .8 && c9.filter(inn).length >= c9.length * .8 && b9.every(out) && b9.some(t => sum(t.f) > .05), { a: a9.slice(-1), b: b9.slice(0, 1), c: c9.slice(-1), n: [a9.length, b9.length, c9.length] });
  { const av = a9.map(t => t.v), cv = c9.map(t => t.v), bv = b9.map(t => t.v), mx = L => Math.max(...L, 0); T('ค2 เครื่องคนอื่นวัดความเร็วรถได้ใกล้เคียงคนขับ', Math.abs(mx(av) - mx(cv)) < mx(av) * .35 && mx(bv) > mx(av) * .55 && mx(bv) < mx(av) * 1.5, { a: mx(av), b: mx(bv), c: mx(cv) }) }
  { const w0 = await A.ev(`(()=>{const t=${TY}.mk('q','eco',${CR}.CT[0],{in:1,v:14}),G={c:'rd',w:0,p:0,f:'',id:1,lo:1};t.g=[[G,G],[G,G]];const f=o=>{t.wp=o;const D=${TY}.mix(t),d=D.get('r_tyrd_1');return d?[d.g,d.lp]:null};return [f(0),f(1)]})()`); T('ค3 เปิดกระจกแล้วเสียงล้อข้างนอกเข้ามาดังและใสขึ้น', w0[1][0] > w0[0][0] * 1.4 && w0[0][1] > 0 && w0[0][1] < 3000 && w0[1][1] === 0, w0) }

  // ---------- ง ฝน ----------
  await wx({ I: 1, th: 0, W: 1, U: 1 }); await put(PX - 60, RY, 2, 1); await sleep(700); await log0(); const S2 = await run(2, p => p[0] > PX + 10); await stopNow(); const L2 = await Promise.all(ALL.map(log)), wa = L2.map(L => L.filter(e => e.kd === 'wa' && e.x > PX - 40 && e.x < PX + 8));
  const wk = L => [...new Set(L.map(e => e.ax + ':' + e.x))], cm = wk(wa[0]).filter(q => wk(wa[2]).includes(q)).length;
  T('ง1 ฝนหนัก ล้อเหยียบแอ่งน้ำจุดเดียวกันทั้งในรถและข้างถนน ล้อหน้าและล้อหลัง', wa[0].length >= 6 && [0, 1].every(a => wa[0].some(e => e.ax === a)) && cm >= wk(wa[0]).length * .7 && wa[1].length >= 3, { n: wa.map(q => q.length), cm, k: wk(wa[0]).length });
  { const w = pk(S2, 0, 'own'), b = pk(S2, 1, 'other'); T('ง2 ถนนเปียกมีเสียงน้ำใต้ล้อทั้งในรถและนอกรถ ถนนแห้งไม่มี', w.some(t => sum(t.f, /tywt/) > .02) && b.some(t => sum(t.f, /tywt/) > .02) && !a9.some(t => sum(t.f, /tywt/) > 0) && !b9.some(t => sum(t.f, /tywt/) > 0), { w: w.slice(-1), b: b.slice(0, 1) }) }
  { const d = await A.ev(`(()=>{const T9=${CR}.CT[0],f=(s,v)=>{const t=${TY}.mk('q'+s+v,'eco',T9,{in:0,v,own:1,x:S.x,y:S.y}),P=[],o=HOOK.eng2.env,sp=HOOK.spAt;HOOK.eng2.env=(n,q)=>{if(/tysp|typud/.test(n))P.push([n,Math.round(q.g*1000)/1000]);return {}};HOOK.spAt=()=>({g:1,pan:0});try{${TY}.hit(t,'wa',0,0,s,0,S.x,S.y,null)}finally{HOOK.eng2.env=o;HOOK.spAt=sp}return P[0]};return [f(.2,4),f(1,4),f(.2,20),f(1,20)]})()`); T('ง3 น้ำลึกดังกว่าน้ำตื้น ขับเร็วกระเด็นแรงกว่าขับช้า', d[1][1] > d[0][1] && d[2][1] > d[0][1] && d[3][1] > d[2][1] && d[3][0] === 'r_mwtypud_1' && d[0][0] === 'r_tysp_1', d) }

  // ---------- จ เบรก ----------
  await at(B, PX - 30, g.y + g.s - 1);
  const brk = async (W, gear, v) => { await wx(W); await put(PX - 60, RY, 2, gear); await A.ev(`(${CR}.C.skT=0,1)`); await sleep(500); await log0(); await A.ev(`(${CR}.C.v=${v},1)`); await sleep(500); await key(A, 'ArrowDown', 10); const t0 = Date.now(), S9 = []; let te = 0; while (Date.now() - t0 < 12000) { const L = await Promise.all(ALL.map(loops)); S9.push([Date.now() - t0, L]); const o = L[0].find(t => t.k === 'own'); if (o && !o.sk && o.v === 0 && Date.now() - t0 > 400) { te = Date.now() - t0; break } await sleep(40) } await sleep(1300); for (const t1 = Date.now(); Date.now() - t1 < 4000 && !(await Promise.all(ALL.map(P => P.ev(`(${TY}.TY.log||[]).some(e=>e.kd==='rk')`)))).every(Boolean);) await sleep(100); /* เน็ตกระตุก รถคนอื่นหยุดในหูเราช้ากว่าจริงได้ถึง 3 วินาที รอเสียงมาถึง ไม่ใช่รอเวลาตายตัว (B354-07) */ return { S9, te, L: await Promise.all(ALL.map(log)) } };
  const fz = { I: 0, th: 0, W: 0, U: 0 }, d1 = await brk(fz, 2, 12), d2 = await brk(fz, 3, 26), w1 = await brk({ I: 0, th: 0, W: 1, U: 0 }, 3, 22);
  const mxf = (S, i, k, re) => Math.max(0, ...S.map(q => sum((q[1][i].find(t => t.k === k) || { f: [] }).f, re))), hv = (d, i, kd) => d.L[i].some(e => e.kd === kd);
  T('จ1 เบรกแรงบนถนนแห้ง ยางลากดังทั้งสามเครื่อง หยุดแล้วโช้คโยก', [['own', 0], ['other', 1], ['ride', 2]].every(q => mxf(d2.S9, q[1], q[0], /tysq/) > .03 && hv(d2, q[1], 'sk') && hv(d2, q[1], 'rk')), { m: [mxf(d2.S9, 0, 'own', /tysq/), mxf(d2.S9, 1, 'other', /tysq/), mxf(d2.S9, 2, 'ride', /tysq/)], L: d2.L.map(L => L.filter(e => /sk|rk/.test(e.kd)).map(e => e.kd)) });
  T('จ2 ยิ่งมาเร็วยิ่งลากนาน', d1.te > 0 && d2.te > d1.te * 1.4, { ช้า: d1.te, เร็ว: d2.te });
  T('จ3 ถนนเปียกยางร้องน้อยกว่าถนนแห้ง และมีเสียงไถลน้ำแทน', mxf(w1.S9, 0, 'own', /tysq/) < mxf(d2.S9, 0, 'own', /tysq/) * .5 && mxf(w1.S9, 0, 'own', /tywt/) > .04, { แห้ง: mxf(d2.S9, 0, 'own', /tysq/), เปียก: [mxf(w1.S9, 0, 'own', /tysq/), mxf(w1.S9, 0, 'own', /tywt/)] });

  { const r = await A.ev(`(()=>{const Y=${TY},T9=${CR}.CT[0],G9=[[240,60,420,50,300,45,380,70],[45,45,600,45,500,60,45,450],[230,250,240,235,245,240,230,250],[180,300,240,200,280,240,150,330]],R=[];G9.forEach((G,j)=>{const t=Y.mk('ก้อน'+j,'eco',T9,{}),L0=Y.TY.log;Y.TY.log=[];let now=Date.now(),v=24,x=0,sh=0,nx=0,i=0,on=0,cut=0,at=0,c=S.x;for(let k=0;k<240;k++){now+=50;if(k>=20&&(j<3||k<40))v=Math.max(0,v-T9.ab*.05);x+=v*.05;if(k*50>=nx){sh=c+Math.floor(x);nx=k*50+G[i++%G.length]}Y.follow(t,sh,S.y,now);if(k===24){Y.skid(t);t.sk=now;on=1}Y.skEnd(t,now);if(on&&!t.sk&&!cut){cut=v>4?1:2;at=k}}R.push({cut,at,rk:Y.TY.log.some(e=>e.kd==='rk')?1:0});Y.TY.log=L0});return R})()`);
    T('จ5 ตำแหน่งรถคนอื่นมาเป็นก้อน ยางลากไม่ขาดกลางทาง หยุดแล้วโช้คโยก ปล่อยเบรกแล้วเลิกลาก', Array.isArray(r) && r.length === 4 && r.slice(0, 3).every(q => q.cut === 2 && q.rk === 1) && r[3].cut === 1 && r[3].rk === 0 && r[3].at < 40 + 45, r) }
  { const n = await C.ev(`[${CR}.RD.on,${TY}.TY.rxN|0]`), m = await B.ev(`${TY}.TY.rxN|0`); T('จ4 เบรก 3 ครั้งถึงเครื่องผู้โดยสารและคนข้างถนนครบ', n[0] === 1 && n[1] >= 3 && m >= 3, { n, m }) }

  // ---------- ฉ เปลี่ยนพื้นทีละเพลา: ถนนขึ้นทางเท้า ----------
  await wx(fz); { const q = await A.ev(`(()=>{const W0=window.__MW.sys.world,x=W0.X0+190;for(let y=W0.Y0+W0.RD.w1;y>W0.Y0+W0.RD.sn0;y--){if(${TY}.ground(x,y).c==='rd'&&${TY}.ground(x,y-1).c==='sl')return [x,y]}return null})()`);
    await put(q[0], q[1] + 5, 0, 1); await sleep(400); await log0(); await run(1, p => p[1] <= q[1] - 5); await A.ev(`(${CR}.C.v=0,${CR}.C.th=0,${CR}.C.br=0,1)`); await sleep(500); const L = (await log(A)).filter(e => e.kd === 'kb' && Math.abs(e.y - (q[1] - 1)) < 1.6); T('ฉ1 ขึ้นทางเท้า ล้อหน้าสะดุดขอบก่อน แล้วล้อหลังตามมา', L.length >= 2 && L[0].ax === 0 && L.some(e => e.ax === 1 && e.at > L[0].at), { q, L }) }

  // ---------- ช รถ 9 รุ่น เสียงที่สั่งเล่นจริงไม่ซ้ำกัน ----------
  const M = await A.ev(`(()=>{const o=HOOK.eng2.env,sp=HOOK.spAt,R=[];HOOK.spAt=()=>({g:1,pan:0});try{${CR}.CT.forEach(T9=>{const r={k:T9.k,kg:T9.kg};[0,1].forEach(i=>{${TY}.clr();const t=${TY}.mk('m'+i,T9.k,T9,{in:i,v:14,own:1,x:S.x,y:S.y}),P=[];HOOK.eng2.env=(n,q)=>{P.push([n,Math.round(q.g*1000)/1000,Math.round(q.pr*100)/100,q.lp||0,Math.round(q.at*1000)]);return {}};${TY}.hit(t,'ho',0,0,1,0,S.x,S.y,{id:7});r[i?'i':'e']=P;const G={c:'rd',w:0,p:0,f:'',id:1,lo:1};t.g=[[G,G],[G,G]];r[i?'li':'le']=Array.from(${TY}.mix(t)).map(q=>[q[0],Math.round(q[1].g*1000)/1000,Math.round(q[1].r*100)/100])});R.push(r)})}finally{HOOK.eng2.env=o;HOOK.spAt=sp}return R})()`);
  const by = k => M.find(q => q.k === k), pw = P => P.reduce((a, q) => a + q[1], 0);
  T('ช1 รถ 9 รุ่นตกหลุมเดียวกัน เสียงไม่เหมือนกันสักคู่ ในรถไม่เหมือนนอกรถ', M.length === 9 && new Set(M.map(q => J(q.e))).size === 9 && new Set(M.map(q => J(q.i))).size === 9 && M.every(q => J(q.e) !== J(q.i) && q.e.length >= 2 && q.i.length >= 2), M.map(q => [q.k, q.e.length, q.i.length]));
  T('ช2 คันใหญ่หนักและทุ้มกว่าคันเล็ก รถหรูนุ่มสุดในรถ มีโช้คโยกคืนทุกคัน', pw(by('trk').e) > pw(by('eco').e) * 1.4 && by('trk').e[0][2] < by('eco').e[0][2] && by('trk').le[0][2] < by('eco').le[0][2] && M.every(q => q.k === 'lux' || pw(q.i) > pw(by('lux').i)) && M.every(q => q.i.some(p => p[4] >= 80)), { trk: by('trk').e, eco: by('eco').e, lux: by('lux').i });
  { const E = await A.ev(`${CR}.CT.map(t=>[t.k,t.g[0]])`), q = E.map(e => [e[0], Math.round(Math.max(...by(e[0]).i.map(p => p[1])) / e[1] * 100) / 100]); T('ช4 เสียงตกหลุมในรถดังพอไม่ถูกเสียงเครื่องของรุ่นนั้นกลบ', q.every(e => e[1] >= 1.3) && q.find(e => e[0] === 'eco')[1] >= 2.2, q) }
  await model(3); await put(PX - 50, RY, 2, 2); await sleep(600); await log0(); await run(3, p => p[0] > PX + 16); await stopNow(); { const L = await Promise.all(ALL.map(log)), s = L.map(q => q.filter(e => e.kd === 'st' && Math.abs(e.x - PX) < 1)), w = await A.ev(`(()=>{const T=${CR}.CT[3];return ${TY}.axf(T)+${TY}.axr(T)})()`); T('ช3 รถบรรทุกช่วงล้อยาวกว่า ล้อหลังตามมาช้ากว่ารถเก๋ง', w > wb && s[0].length === 2 && s[0][0].ax === 0 && (s[0][1].at - s[0][0].at) * s[0][0].v > ge[0].ms * ge[0].v * 1.3, { w, wb, s: s.map(q => q.map(e => [e.ax, e.at % 100000, e.v, e.k])), eco: ge[0] }) }

  // ---------- ซฌ จอดับและรถเยอะ (สองจุดที่แชตรอบ 334 อ่านเจอ) ----------
  await until(A, "(()=>{const H=HOOK.eng2,L=['r_tyrd_1','r_tywt_1','r_mwtymud_1','r_tyin_1','r_tyin_2'];L.forEach(f=>H.buf(f)||H.want(f));return L.every(f=>!!H.buf(f))})()", 8000);
  { const r = await A.ev(`(()=>{const Y=${TY},C9=${CR},C=C9.C,n=()=>{const t=Y.TR.get('own');return t?[...t.vo.keys()].length:-1},o={},v=t=>{let s=0;Y.TR.forEach(q=>{if(!q.in)s+=q.vo.size});return s};
    Y.kill('own',1);C.v=15;Object.defineProperty(document,'hidden',{value:true,configurable:true});Y.ownTick(Date.now(),0);o.hid=n();delete document.hidden;o.back=document.hidden;Y.kill('own',1);C.v=0;
    const W={c:'rd',w:.5,p:.9,f:'',id:1,lo:0},F=[],now=Date.now(),add=(x,i)=>{const q={id:'ฝูง'+i+'~1',x,y:S.y};F.push(q);C9.RV.set(q,{T:C9.CT[0],x:q.x,y:q.y})},go=()=>{Y.tick(now);F.forEach(q=>{const t=Y.TR.get(q);if(t){t.v=15;t.g=[[W,W],[W,W]];t.lt=now}});Y.tick(now)};
    for(let i=0;i<8;i++)add(S.x+30,i);go();o.far=v();o.cars=Y.TR.size;add(S.x+1,99);go();const t=Y.TR.get(F[8]);o.near=t?t.vo.size:0;
    C.v=15;Y.ownTick(now,0);const w=Y.TR.get('own');w.g=[[W,W],[W,W]];Y.ownTick(now,0);o.own=[...w.vo.keys()];o.all=Y.nLp();
    C.v=0;Y.ownTick(now,0);F.forEach(q=>{C9.RV.delete(q);Y.kill(q,1)});Y.kill('own',1);o.end=Y.TR.size;return o})()`);
    T('ฌ4 จอดับแล้วเสียงล้อรถเรายังดังเหมือนเสียงเครื่อง', r.hid >= 2 && r.back === false, r);
    T('ฌ5 ฝนตกและรถรอบตัวเต็ม รถที่เรานั่งยังได้เสียงล้อครบ และคันที่ใกล้ได้เสียงก่อนคันไกล', r.far >= 10 && r.near >= 2 && r.own.length === 4 && r.end === 0, r) }

  // ---------- ฌ เสียงไม่ค้าง ตัวกัน ตัวซ่อม ----------
  await sleep(1500); { const L = await Promise.all(ALL.map(loops)); T('ฌ1 รถจอดแล้วไม่มีเสียงล้อค้างสักเครื่อง', L.every(q => q.every(t => t.f.length === 0)), L) }
  await C.ev(`(${CR}.C.on?0:key9=0,1)`).catch(() => 0); await playMode(C); await until(C, `Date.now()-${CR}.RD.since>1300&&!${CR}.RD.moving`, 6000); await key(C, 'Escape', 1200); await playMode(A); await key(A, 'Escape', 1200);
  { const o = await A.ev(`({on:${CR}.C.on,n:${TY}.TR.size,l:${TY}.nLp()})`), c = await C.ev(`({on:${CR}.RD.on,h:${TY}.TR.has('ride')})`); T('ฌ2 ลงจากรถแล้วตัวคิดเสียงล้อของรถคันนั้นจบทั้งคนขับและผู้โดยสาร', o.on === 0 && o.l === 0 && c.on === 0 && !c.h, { o, c }) }
  { const r = await A.ev(`(()=>{const t=${TY}.mk('ผี','eco',${CR}.CT[0],{v:9,own:1,in:1,seen:Date.now()});${TY}.TR.set('own',t);const G=window.__MW.G,f=id=>G.find(r=>r.id===id);t.vo.set('x',{c:HOOK.eng2.c(),g:HOOK.eng2.c().createGain(),s:HOOK.eng2.c().createBufferSource(),l:0,w:1});const b=!!f('ty_loop').ok();f('ty_loop').fix();const a=!!f('ty_loop').ok();window.__MWTYBK=null;const h0=!!f('ty_hook').ok();f('ty_hook').fix();const h1=!!f('ty_hook').ok();return {b,a,h0,h1,self:${TY}.selfT()}})()`); T('ฌ3 ตัวกันจับเสียงล้อค้างและตัวรับยางลากหลุดได้ ตัวซ่อมซ่อมได้ ข้อทดสอบตัวเองว่าง', r.b === false && r.a === true && r.h0 === false && r.h1 === true && r.self && r.self.length === 0, r) }

  // ---------- ญ0 (รอบ 355 B355-04) ลงจากรถกลางจราจร และรถที่เลี้ยวกวาดท้ายใส่คน ----------
  { const e = await A.ev(`(()=>{const T=window.__MW.sys.traffic,k=T.occ,C9=${CR},b=C9.doorCell();T.occ=(x,y)=>b&&x===b[0]&&y===b[1]?{P:{}}:null;try{return [b,C9.doorCell(),C9.C.x,C9.C.y,C9.C.h,C9.body()]}finally{T.occ=k}})()`), x = await C.ev(`(()=>{const T=window.__MW.sys.traffic,k=T.occ,o={s:1,cells:${J(e[5])},x:${e[2]},y:${e[3]},h:${e[4]}},b=${CR}.exitCell(o);T.occ=(x,y)=>b&&x===b[0]&&y===b[1]?{P:{}}:null;try{return [b,${CR}.exitCell(o)]}finally{T.occ=k}})()`);
    const w = await B.ev(`(()=>{const M=window.__MW,T=M.sys.traffic,L=T.LS(),RG=M.sys.city.RG,W0=M.sys.world,pt=(k,q)=>{const p=RG.ptOf(k,q);return [p[0]-W0.X0,p[1]-W0.Y0]},r=M.G.find(r=>r.id==='tf_ped'),o=[],P0=L.peds,run=m=>M.run(m).some(q=>q.id==='tf_ped'),car=()=>L.V.find(u=>!u.gone&&!u.tl&&u.v>1&&u.P.len>=4&&u.s>u.P.len+2&&u.s<RG.lane[u.ln].len-2),on=u=>{const p=pt(u.ln,u.s-1);L.peds=[{l:Math.round(p[0]),t:Math.round(p[1]),me:1}]},ln=Object.values(RG.lane);r.ft=0;
      let u=car();if(!u)return 'ไม่มีรถวิ่ง';on(u);o.push([r.ok(),run('chk'),r.ok()]);r.ft=0;u=car();if(!u)return 'ไม่มีรถวิ่ง 2';const p=pt(u.ln,u.s),K=ln.find(k=>k.id!==u.ln&&k.len>30&&Math.min(Math.abs(pt(k.id,10)[0]-p[0])+Math.abs(pt(k.id,10)[1]-p[1]),99)>12);u.tl=K.id;u.ts=10;u.se=u.s-1;const a=pt(u.ln,u.s-1),b=pt(K.id,10),c=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[a[0]+(b[0]-a[0])*2.5/c,a[1]+(b[1]-a[1])*2.5/c];L.peds=[{l:Math.round(q[0]),t:Math.round(q[1]),me:1}];o.push([r.ok(),run('chk'),r.ok()]);u=car();if(!u)return 'ไม่มีรถวิ่ง 3';on(u);o.push([r.ok(),run('chk')]);run('fix');o.push([r.ok()]);L.peds=P0;return o})()`);
    T('ญ0 ลงจากรถไม่ลงในตัวรถที่วิ่งผ่าน รถทับคนหรือเลี้ยวกวาดท้ายใส่คนถูกแยกออกก่อนฟ้อง เกิดซ้ำทันทีจึงฟ้องแล้วซ่อมได้', String(e[0]) !== String(e[1]) && !!e[1] && !!x[0] && !!x[1] && String(x[0]) !== String(x[1]) && J(w) === '[[false,false,true],[false,false,true],[false,true],[true]]', { e: e.slice(0, 2), x, w }); }

  // ---------- ซ โลกผู้ฝึกตน ----------
  await model(0); for (const P of ALL) { await P.ev("(()=>{window.__MW.leave&&0;return 1})()") } const V = [253, 250]; for (const P of [A, B]) { await at(P, V[0] + (P === A ? 0 : 6), V[1] + 3); await sleep(900) }
  const z = await A.ev("(zoneAt(S.x,S.y)||{}).id"); await put(V[0], V[1], 4, 1); await A.ev(`(${CR}.CT&&1)`); await sleep(1500); await log0(); await A.ev(`(${CR}.C.g=1,${CR}.C.v=6,${CR}.C.th=1,1)`); const S3 = []; for (let i = 0; i < 8; i++) { S3.push(await Promise.all([loops(A), loops(B)])); await sleep(180) } await stopNow();
  { const a = S3.map(q => q[0].find(t => t.k === 'own')).filter(Boolean), b = S3.map(q => q[1].find(t => t.k === 'other')).filter(Boolean), k = await A.ev(`${TY}.ground(${V[0]},${V[1]}).c`); T('ซ1 โลกผู้ฝึกตน ล้อบดพื้นของโลกนั้นจริง ทั้งในรถและคนที่ยืนดู', z === 'v' && k !== 'rd' && a.some(t => sum(t.f) > .03) && b.some(t => sum(t.f) > .01) && !a.some(t => t.f.some(f => /tyrd/.test(f[0]))), { z, k, a: a.slice(-1), b: b.slice(-1) }) }
  await A.ev(`(${CR}.C.v=0,1)`); await key(A, 'Escape', 1000);

  // ---------- ญ ตัวตรวจ ----------
  await wx(null); await sleep(4500); const HL = []; for (const P of ALL) { const r = await rules(P), c = await chk(P), e = (P.errs ? P.errs() : []) || []; HL.push({ bad: r.bad, err: r.err, E: r.err ? r.E : '', c: c.slice(0, 4), e: e.slice(0, 4), ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e.length === 0 }) }
  T('ญ1 ตัวตรวจทุกตัวว่างทั้งสามเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', HL.every(h => h.ok), HL.filter(h => !h.ok));
  // รอบ 354 (B354-07): รถคนอื่นเบรกตอนเน็ตกระตุก เดิมเกมคิดว่าปล่อยเบรกเพราะความเร็วที่จำไว้ค้างสูงตอนตำแหน่งขาดช่วง เสียงโช้คโยกจึงหาย  จำลองด้วยเลขสุ่มชุดเดิมทุกครั้ง
  { const q = await B.ev(`(()=>{let sd=7;const rnd=()=>(sd=(sd*48271)%2147483647)/2147483647,Y=window.__MW.sys.tyre,T=Object.values(window.__MW.sys.car.CT).find(t=>t.ab)||{},out={};const D0=Date.now;
const go=(T,k,gapF,v0,rel)=>{const t=Y.mk('simx'+(++sd),T.k,T,{}),RK=[];t.L=t.L;let now=D0()+1e7,x=1000,v=v0;Date.now=()=>now;let rk=0,why='';Y.TY.log=[];
 let pos=1000,last=now,next=now+240,q=0;const t0=now;let brk=0,sent=1000;
 for(let i=0;i<220;i++){now+=40;if(now-t0>1500&&!brk){brk=now;}const a=brk?(rel&&now-brk>400?v0:Math.max(0,v0-T.ab*(now-brk)/1000)):v0;pos+=a*.04;
  if(now>=next){next=now+gapF();if(Math.round(pos)!==sent){sent=Math.round(pos);Y.follow(t,sent,40300,now)}else Y.follow(t,sent,40300,now)}else Y.follow(t,sent,40300,now);
  if(brk&&!q&&now-brk>60){q=1;t.v0=t.v;t.skV=Math.max(0,t.v,4);t.sk=now;t.skm=99;t.skR=0;t.skD=0;t.sk0=now;}
  if(q){const b=t.sk;Y.skEnd(t,now);if(b&&!t.sk&&!why)why=[now-b];if(Y.TY.log.some(e=>e.kd==='rk')){rk=1;break}}}
 Date.now=D0;return rk?0:why||'x'};
try{for(const nm of ['ok','jit']){let bad=0,W=[];for(let i=0;i<400;i++){const r=go(T,'c',nm==='ok'?()=>200+rnd()*80:()=>rnd()<.2?400+rnd()*500:200+rnd()*80,26);if(r){bad++;if(W.length<6)W.push(r)}}out[nm]=[bad,W]}}catch(e){out.e=e.message}finally{Date.now=D0}{let n=0,tm=[];for(let i=0;i<200;i++){const r=go(T,'c',()=>200+rnd()*80,26,1);if(Array.isArray(r)){n++;tm.push(r[0])}}out['rel']=[n,Math.max(...tm)]}out.ab=T.ab;out.k=T.k;return out})()`); console.log('วัดได้ ญ2 '+JSON.stringify(q)); T('ญ2 รถคนอื่นเบรกจนหยุด เน็ตเรียบได้ยินโช้คโยกทุกครั้ง เน็ตกระตุกพลาดไม่เกิน 4 จาก 400 ครั้ง ปล่อยเบรกจริงยังรู้ทุกครั้ง', q && q['ok'] && q['ok'][0] === 0 && q['jit'][0] <= 4 && q['rel'][0] === 200, q); }
  const dec = await A.ev("(()=>{const K=window.__AUDIO.KN;let s=0;Object.values(K.buf).forEach(b=>{s+=b?b.duration:0});return Math.round(s)})()"); console.log('วัดได้ เสียงที่ถอดรหัสค้างไว้ ' + dec + ' วินาที');
  await H.close(); done('r335');
})().catch(e => { console.error('ERR', e); process.exit(1) });
