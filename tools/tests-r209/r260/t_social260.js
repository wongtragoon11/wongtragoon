// รอบ 260: นั่งพื้นด้วยปุ่ม Z เมนูท่าทางและเสียงด้วยปุ่ม X และเสียงพิมพ์ให้คนข้างๆ ได้ยิน ในโลกปัจจุบัน (ผู้บงการสั่ง 21 ธ.ค. 2569 11:15)
// รอบ 261 ปรับตามคำสั่ง 15:29 ถึง 15:50: นั่งลุกไม่มีเสียงพูด เสียงทรุดตัวตามพื้น ลูกศรตอนนั่ง = เสียงขยับตัว ไม่ลุก ท่าทาง 29/31 ท่าจากชุดเสียงที่ผู้บงการส่งมา ดังและได้ยินไกลเท่ากัน
// เสียงพิมพ์เป็นแป้นพิมพ์จริง เสียงผู้เล่นอื่นไม่อับ ปุ่ม R บอกท่าจริง ผู้เล่น 2 คนฟังเสียงของกันและกันทั้งสองทาง
// ใช้: node tools/tests-r209/r260/t_social260.js index.html   ผู้เล่น 2 คนในโลกปัจจุบันบนเซิร์ฟเวอร์จำลอง กดปุ่มจริงแบบผู้เล่น ฟังสิ่งที่เกมพูด ดักเสียงที่เล่นและรหัสที่ส่งให้คนรอบตัว
// และดูว่าอีกเครื่องได้ยินรหัสนั้นจริง (บันทึกเสียงคนรอบตัว SPA.alog ของเครื่อง B) คัดลอกตัวช่วยจาก r259/t_farm259.js และ r218/lib218.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, rules, chk, badSay, sleep, sl, ac } = require('../r218/lib218');
const LF = 'window.__MW.sys.life', AU = 'window.__MW.sys.audio', W1 = 'window.__MW.sys.world';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r260/t_social260.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['นั่งพื้นสองหกศูนย์', 'r260a@test.x'], ['ฟังข้างๆสองหกศูนย์', 'r260b@test.x']]); const [A, B] = X;
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  // หาช่องหญ้าที่เดินได้ ช่องถัดลงไปเดินได้ และช่องทางเท้าคอนกรีต กับช่องถนน
  const P = await A.ev(`(()=>{const W=${W1},N=W.N,o={};for(let i=0;i<N*N;i++){if(!W.WK[W.G[i]])continue;const x=W.X0+i%N,y=W.Y0+((i/N)|0),s=W.surf(x,y);
    if(s==='m5grass'&&!o.g&&W.WK[W.G[i+N]]&&W.surf(x,y+1)==='m5grass'&&W.WK[W.G[i+2]])o.g=[x,y];if(s==='m5side_vil'&&!o.c)o.c=[x,y];if(s==='m5road_vil'&&!o.r)o.r=[x,y];if(o.g&&o.c&&o.r)break}return o})()`);
  const tpA = (p, dy) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${p[0]},S.y=${p[1] + (dy || 0)},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const tpB = (x, y) => B.ev(`(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const stepSpy = () => A.ev(`(()=>{const A9=${AU};if(!A9.__st0){A9.__st0=A9.stepNow;window.__STN=0;A9.stepNow=g=>{window.__STN++;return A9.__st0(g)}}window.__STN=0;return 1})()`);
  // เครื่อง B ได้รับรหัสจริงทางเซิร์ฟเวอร์ (บันทึก SPA.alog) แล้วไฟล์ของรหัสนั้นถอดรหัสเสร็จ (ครั้งแรกที่ได้ยินเกมขอถอดรหัสแล้วเล่นตามหลังไม่เกิน 1.4 วินาที) และเล่นได้จริงที่ตำแหน่งของ A
  const heardB = async (cd, ms) => { const J = JSON.stringify(cd); if (!await wait(B, `(window.__AUDIO.SPA.alog||[]).some(a=>a[2]===${J})`, ms || 6000)) return false;
    if (!await wait(B, `(window.__AUDIO.PLA[${J}]||[]).every(a=>(Array.isArray(a[0])?a[0]:[a[0]]).some(n=>!!window.__AUDIO.KN.buf[n]))`, 3000)) return false;
    const ap = await A.ev('[S.x,S.y]'); return B.ev(`window.__AUDIO.plAct(${J},${ap[0]},${ap[1]},{lc:{},w:[],ch:99},0)`) };
  const clrB = () => B.ev('(window.__AUDIO.SPA.alog.length=0,1)');
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.life|0)+(window.__MW.E.audio|0)+(window.__MW.E.body|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, r, c, e } };
  T('ก0 หาช่องหญ้า ทางเท้า และถนนในย่านรื่นรมย์ได้', !!(P.g && P.c && P.r), P);
  // B260-01 (คือ B218-06 เดิม ไม่ใช่งานรอบนี้): ตัวเปิดเกมของชุดทดสอบเข้าโลกผู้ฝึกตนก่อนแล้วพาเข้าโลกปัจจุบันทันที เกมจึงถือเสียงของสองโลกที่เพิ่งใช้ไว้พร้อมกัน
  // วัดได้ 560 ถึง 808 วินาที จนกว่าเสียงจะไม่ได้ใช้เกิน 8 วินาทีและตัวคืนหน่วยความจำรอบ 10 วินาทีทำงาน บางครั้งเกินเพดานเตือน 720 (ตัวตรวจเบื้องหลังฟ้องเรื่องเดียวกันได้ครั้งเดียวต่อการเปิดเกม)
  // รอให้พ้นช่วงนั้นก่อน (เข้าโลกปัจจุบันเกิน 20 วินาทีและเสียงที่ค้างไว้ต่ำกว่า 560) ข้อ จ3 ไม่นับเฉพาะคำเตือนนี้ที่เกิดก่อนจุดนี้ ข้อ จ4 วัดยอดเสียงที่ค้างไว้ของทั้งสองเครื่องตั้งแต่จุดนี้จนจบต้องไม่เกิน 720
  for (const X1 of [A, B]) await wait(X1, '(()=>{const a=window.__MW.sys.audio.AS;return a.inT>0&&Date.now()-a.inT>20000&&window.__AUDIO.KQ.sec<560})()', 45000);
  const E0 = [(A.errors || []).length, (B.errors || []).length], KQW = /ถอดรหัสเสียงค้างไว้มากเกินไป/;
  for (const X1 of [A, B]) await X1.ev('(window.__KQ260={m:0,t:0},window.__KQ260.iv=setInterval(()=>{try{const s=window.__AUDIO.KQ.sec;if(s>window.__KQ260.m){window.__KQ260.m=s;window.__KQ260.t=Date.now()}}catch(e){}},200),1)');
  // ---------- ก ตาราง ตัวตรวจ ปุ่ม ----------
  let r = await A.ev(`(()=>{const A9=${AU},U=window.__AUDIO,P6=A9.pla260(),K=Object.keys(P6),F=A9.F260(),KB=A9.KB261;return {n:K.length,want:A9.FSETS.length*2+A9.EG().length+2,eg:A9.EG().length,reg:K.every(c=>U.ACTREG.includes(c)&&!!U.PLA[c]),f:F.length,dur:Math.round(F.concat(KB).reduce((a,n)=>a+(+U.KN.dur[n]||0),0)*10)/10,cred:F.concat(KB).every(n=>/^ชุดเสียงที่ผู้บงการส่งมา /.test(String(U.KNBY[n]||''))&&/รอบ 261$/.test(String(U.KNBY[n]||''))),kb:KB.every(n=>!!U.KN.url[n]),
    zs:A9.FSETS.every(st=>!!A9.ZSIT[st]&&!!U.KN.url[A9.zsitOf(st)]),rng:[...new Set(K.filter(c=>/^mws|^mwf|^mwzbm/.test(c)).map(c=>U.PLR[c]))],gn:[...new Set(A9.EG().map(g=>A9.GRP9[g][2]))],
    kc:window.__MW.sys.body.KC.med+'/'+window.__MW.sys.body.KC.fly,mwr:typeof window.__MW.sys.body.MWR.med+'/'+typeof window.__MW.sys.body.MWR.fly,
    lab:MAIN.filter(m=>m&&(m[1]==='KeyZ'||m[1]==='KeyX')).map(m=>m[0]),pad:['KeyZ','KeyX'].map(c=>{const b=document.querySelector('#pad [data-code="'+c+'"]');return b?b.getAttribute('aria-label'):''})}})()`);
  T('ก1 รหัสเสียงคนรอบตัวครบ (นั่งและลุกทุกชุดพื้น ขยับตัว ท่าทาง 50 ชุด เสียงพิมพ์) ลงทะเบียนแล้ว ไฟล์รอบ 261 79 ไฟล์และแป้นพิมพ์ 13 ไฟล์มีที่มาชุดเสียงที่ผู้บงการส่งมา ทุกชุดพื้นมีไฟล์ทรุดตัว ท่าทาง นั่ง ลุก ขยับตัวได้ยิน 30 ก้าวเท่ากัน ทุกท่าดังเท่ากัน', r.n === r.want && r.eg === 50 && r.reg && r.f === 79 && r.dur > 100 && r.dur <= 150 && r.cred && r.kb && r.zs && JSON.stringify(r.rng) === '[30]' && r.gn.length === 1, r);
  T('ก2 ปุ่ม Z และ X ในโลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง มีตัวรับ ป้ายเมนูโทรศัพท์และแผงปุ่มสัมผัสเปลี่ยนเป็นนั่งลงหรือลุกขึ้น และท่าทางและเสียง', r.kc === 'mwx/mwx' && r.mwr === 'function/function' && r.lab.includes('นั่งลงหรือลุกขึ้น (Z)') && r.lab.includes('ท่าทางและเสียง (X)') && r.pad[0] === 'ปุ่ม นั่งหรือลุก' && r.pad[1] === 'ปุ่ม ท่าทาง', r);
  let h = await health(); T('ก3 ตัวตรวจโลกปัจจุบันและ CHK ว่างตอนเริ่ม', h.ok, h);
  // ---------- ข นั่งพื้น (A ทำ B ฟัง) ----------
  await tpA(P.g); await tpB(P.g[0] + 2, P.g[1]); await sleep(2500); await stepSpy(); await sl(A); await ac(A); await clrB();
  const ZI = await A.ev(`${AU}.ZSIT`), FS = await A.ev(`${AU}.FSETS`);
  let y = await hearA(() => key(A, 'KeyZ', 500), 300); let s = await A.ev(`(()=>{const L=${LF}.L;return {sit:L.sit,ix:${AU}.FSETS.indexOf('m5sgr'),stn:window.__STN,busy:${LF}.busy(),ctx:(window.__MW.hwCtx([])||[]).map(a=>a[0])}})()`); let sd = await sl(A), cd = await ac(A);
  T('ข1 ยืนบนสนามหญ้าแล้วกด Z ตัวละครนั่งลง ไม่มีเสียงพูด ได้ยินเสียงตัวทรุดลงบนหญ้า (ไฟล์ทรุดตัวของพื้นหญ้า) ไม่ใช่เสียงก้าว ส่งรหัสนั่งของชุดพื้นหญ้าให้คนรอบตัว', !!s.sit && s.sit.fl === 1 && s.sit.st === s.ix && s.stn === 0 && sd.includes('i:mwzsit#' + ZI.m5sgr) && !sd.includes('g:mwcloth') && cd.includes('mwfd' + s.ix) && !y.some(t => /นั่ง|ลุก|ยืน|พื้น|ขยับ/.test(t)), { s, sd, cd, y });
  T('ข2 ระหว่างนั่ง สถานะบอกว่ากำลังนั่งพักอยู่บนพื้น ปุ่มตามสถานการณ์ของโทรศัพท์มีปุ่มลุกขึ้นยืน', s.busy === 'กำลังนั่งพักอยู่บนพื้น' && s.ctx.includes('ลุกขึ้นยืน'), s);
  T('ข3 เครื่อง B ที่ยืนห่าง 2 ก้าวได้ยินเสียงทรุดตัวบนหญ้า เป็นไฟล์เดียวกับที่ A ได้ยิน', await heardB('mwfd' + s.ix) && JSON.stringify(await B.ev(`window.__AUDIO.PLA['mwfd${s.ix}'][0][0]`)) === JSON.stringify(['r_mwzsit_' + ZI.m5sgr]), await B.ev('window.__AUDIO.SPA.alog.slice(-5)'));
  y = await hearA(() => key(A, 'KeyR', 500), 200);
  T('ข11 นั่งอยู่แล้วกด R เกมบอกว่านั่งอยู่บนสนามหญ้าสั้นในสวน ไม่บอกว่ายืน', y.some(t => /นั่งอยู่บนสนามหญ้าสั้นในสวน/.test(t)) && !y.some(t => /ยืนบน/.test(t)), y);
  await sl(A); await ac(A); await clrB(); const pos0 = await A.ev('[S.x,S.y]');
  y = await hearA(async () => { await A.page.keyboard.down('ArrowUp'); await sleep(900); await A.page.keyboard.up('ArrowUp'); await sleep(200); await key(A, 'ArrowLeft', 400) }, 300); let s6 = await A.ev(`({sit:!!${LF}.L.sit,p:[S.x,S.y]})`); sd = await sl(A); cd = await ac(A);
  const bm = sd.filter(x => /^i:mwzbm#\d$/.test(x));
  T('ข6 นั่งอยู่แล้วกดลูกศร (กดค้างลูกศรขึ้น แล้วกดลูกศรซ้าย) ตัวละครไม่ลุกและไม่ขยับ ไม่มีเสียงพูด ได้ยินเสียงขยับตัวครั้งละหนึ่งเสียงต่อการกด ส่งรหัสขยับตัวให้คนข้างๆ', s6.sit && JSON.stringify(s6.p) === JSON.stringify(pos0) && bm.length >= 2 && bm.length <= 3 && bm[0] !== bm[1] && !y.some(t => /นั่ง|ลุก|ยืน|พื้น|ขยับ/.test(t)) && cd.includes('mwzbm') && !cd.some(c => /^mwfu/.test(c)), { s6, pos0, sd, cd, y });
  T('ข10 เครื่อง B ได้ยินเสียงขยับตัวของ A', await heardB('mwzbm'), await B.ev('window.__AUDIO.SPA.alog.slice(-5)'));
  await clrB(); await sl(A); y = await hearA(() => key(A, 'KeyZ', 700), 300); let s2 = await A.ev(`({sit:${LF}.L.sit,stn:window.__STN})`); sd = await sl(A); cd = await ac(A);
  T('ข4 กด Z อีกครั้ง ลุกขึ้นยืน ไม่มีเสียงพูด ได้ยินเสียงลุกขึ้น (ไม่ใช่เสียงลุกชุดเดิม) ส่งรหัสลุกของชุดพื้นหญ้า', !s2.sit && s2.stn === 0 && sd.includes('g:mwzup') && !sd.includes('g:mwgetup') && cd.includes('mwfu' + s.ix) && !y.some(t => /นั่ง|ลุก|ยืน|พื้น|ขยับ/.test(t)), { s2, sd, cd, y });
  T('ข5 เครื่อง B ได้ยินเสียงลุกขึ้นของ A', await heardB('mwfu' + s.ix), await B.ev('window.__AUDIO.SPA.alog.slice(-5)'));
  y = await hearA(() => key(A, 'KeyR', 500), 200);
  T('ข12 ยืนอยู่กด R เกมบอกสถานที่ ไม่บอกว่านั่ง (รอบ 266 ยืนตามปกติไม่ต้องพูดชื่อพื้น)', y.some(t => /สวน/.test(t)) && !y.some(t => /นั่งอยู่/.test(t)), y);
  await tpA(P.c); await sl(A); await ac(A); y = await hearA(() => key(A, 'KeyZ', 500), 300); s2 = await A.ev(`({sit:${LF}.L.sit,ix:${AU}.FSETS.indexOf(${AU}.fsetNow())})`); sd = await sl(A); cd = await ac(A);
  T('ข7 นั่งบนทางเท้าคอนกรีต เสียงทรุดตัวเป็นของพื้นคอนกรีต ไม่ใช่หญ้า ไม่มีเสียงพูด', !!s2.sit && s2.sit.st === s2.ix && s2.ix !== s.ix && sd.includes('i:mwzsit#' + ZI[FS[s2.ix]]) && ZI[FS[s2.ix]] !== ZI.m5sgr && cd.includes('mwfd' + s2.ix) && !y.some(t => /นั่ง|ลุก|ยืน|พื้น|ขยับ/.test(t)), { s2, sd, cd, y });
  await key(A, 'KeyZ', 500); await tpA(P.r); y = await hearA(() => key(A, 'KeyZ', 500), 300); s2 = await A.ev(`({sit:${LF}.L.sit})`);
  T('ข8 นั่งบนถนนได้ ไม่มีเสียงพูด', !!s2.sit && !y.some(t => /นั่ง|ลุก|ยืน|พื้น|ขยับ/.test(t)), y);
  await key(A, 'KeyZ', 500); await tpA(P.g); await A.ev(`(${LF}.L.ex={id:'t',x:S.x,y:S.y,t0:Date.now(),end:Date.now()+60000,gap:9e9,next:9e15,i:0},1)`);
  y = await hearA(() => key(A, 'KeyZ', 500), 300); s2 = await A.ev(`({sit:${LF}.L.sit})`); await A.ev(`(${LF}.L.ex=null,1)`);
  T('ข9 กำลังออกกำลังกายอยู่ กด Z นั่งพื้นไม่ได้ เกมบอกเหตุผล', !s2.sit && y.some(t => /^กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน/.test(t)), y);
  // เสียงผู้เล่นอื่นไม่อับ: B หันหลังให้ A ตัวคำนวณตำแหน่งเสียงของผู้เล่นอื่นไม่ตัดเสียงแหลม ส่วนเสียงอสูรข้างหลังยังตัดเหมือนเดิม
  const sp = await B.ev(`(()=>{const f0=S.f;S.f=DX.findIndex((v,i)=>v===1&&DY[i]===0);const ax=S.x-3,ay=S.y,p=window.__AUDIO.spOf(ax,ay,30,1),q=window.__AUDIO.spOf(ax,ay,30),fr=window.__AUDIO.spOf(S.x+3,S.y,30,1);S.f=f0;return {p,q,fr}})()`);
  T('ข13 เสียงผู้เล่นอื่นที่อยู่ข้างหลังไม่ถูกตัดเสียงแหลมและดังเท่าอยู่ข้างหน้า (ไม่อับ) เสียงอื่นข้างหลังยังตัดตามเดิม', !!sp.p && sp.p.back === true && sp.p.lp === 0 && Math.abs(sp.p.g - sp.fr.g) < 1e-9 && sp.q.lp === 5200, sp);
  // ---------- ค ท่าทางและเสียง (A ทำ B ฟัง แล้ว B ทำ A ฟัง) ----------
  await playMode(A); await sl(A); await ac(A); await clrB();
  const sex = await A.ev('S.sex==="f"?"f":"m"'), EM = await A.ev(`${LF}.EMO.map(e=>[e.k,e.n,e.s])`), mine = EM.filter(e => e[2] === 'n' || e[2].includes(sex));
  y = await hearA(() => key(A, 'KeyX', 500), 300); let m = await A.st();
  T('ค1 กด X เปิดเมนูท่าทางและเสียง มีท่าของเพศตัวละครครบ (ผู้ชาย 29 ผู้หญิง 31) เรียงตามตาราง และปิดเมนูท้ายสุด', m.mode === 'menu' && /^ท่าทางและเสียง$/.test(m.t || '') && JSON.stringify(m.items) === JSON.stringify(mine.map(e => e[1]).concat(['ปิดเมนู'])) && mine.length === (sex === 'f' ? 31 : 29), { m, sex, n: mine.length });
  y = await hearA(async () => { await pick(A, /^หัวเราะ แบบ 1$/) }, 600); m = await A.st(); sd = await sl(A); cd = await ac(A);
  T('ค2 เลือกหัวเราะ แบบ 1 แล้วกด Enter ได้ยินเสียงหัวเราะตามเพศของตัวละคร ไม่มีเสียงพูด เมนูปิด ส่งรหัสให้คนรอบตัว', m.mode !== 'menu' && sd.includes('g:mwso17' + sex) && cd.includes('mws17' + sex) && !y.some(t => /^คุณ/.test(t)), { sd, cd, y, m: m.mode });
  await key(A, 'KeyX', 200); y = await hearA(async () => { await pick(A, /^หาว$/) }, 300); let sd4 = await sl(A), cd4 = await ac(A);
  T('ค4 ทำท่าถัดไปก่อนเสียงท่าก่อนจบ ทำได้ทันทีไม่ต้องรอ (รอบ 262 ผู้บงการสั่งให้กดซ้ำรัวได้) ได้ยินเสียงหาว ส่งรหัสให้คนรอบตัว ไม่มีเสียงพูด (การตัดเสียงท่าก่อนตรวจใน r262/t_r262.js)', !y.some(t => /รอสักครู่/.test(t)) && sd4.includes('g:mwso09' + sex) && cd4.includes('mws09' + sex), { y, sd4, cd4 });
  T('ค3 เครื่อง B ได้ยินเสียงหัวเราะของ A', await heardB('mws17' + sex), await B.ev('window.__AUDIO.SPA.alog.slice(-5)'));
  await playMode(A); let okAll = true, info = [];
  for (const [k, n, sx] of mine) { await wait(A, `Date.now()>=(${LF}.L.emU||0)`, 12000); await key(A, 'KeyX', 300); const re = new RegExp('^' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'); await pick(A, re); await sleep(250); const s3 = await sl(A), c3 = await ac(A); const g = sx === 'n' ? 'n' : sex; const ok = s3.includes('g:mwso' + k + g) && c3.includes('mws' + k + g); okAll = okAll && ok; info.push([n, ok, s3.slice(-2), c3.slice(-2)]); await playMode(A) }
  T('ค5 ทุกท่าในเมนูของเพศตัวละครเล่นเสียงของท่านั้นและส่งรหัสของท่านั้น (ทดสอบครบทุกท่า)', okAll && info.length === mine.length, info.filter(x => !x[1]).slice(0, 5));
  // ตดได้ยินไกลเท่าท่าอื่น: B ยืนห่าง 25 ก้าว
  await tpB(P.g[0] + 25, P.g[1]); await sleep(2500); await clrB(); await wait(A, `Date.now()>=(${LF}.L.emU||0)`, 12000); await key(A, 'KeyX', 300); await pick(A, /^ตด$/); await sleep(300); cd = await ac(A);
  const far = await heardB('mws28n', 8000); const fl = await B.ev(`[window.__AUDIO.PLR.mws28n,window.__AUDIO.PLR['mws17${sex}'],window.__AUDIO.PLA.mws28n[0][1],window.__AUDIO.PLA['mws17${sex}'][0][1]]`);
  T('ค8 ตดดังเท่าท่าอื่นและได้ยินไกลเท่าท่าอื่น (30 ก้าว) เครื่อง B ที่ยืนห่าง 25 ก้าวได้ยิน', cd.includes('mws28n') && far && fl[0] === 30 && fl[0] === fl[1] && fl[2] === fl[3], { cd, far, fl });
  await tpB(P.g[0] + 2, P.g[1]); await sleep(2500);
  // B ทำท่า A ฟัง (ฟังเสียงของกันและกันทั้งสองทาง)
  await B.ev('(window.__AUDIO.SPA.alog.length=0,1)'); await A.ev('(window.__AUDIO.SPA.alog.length=0,1)'); await playMode(B); await key(B, 'KeyX', 400); await pick(B, /^ดีดนิ้ว$/); await sleep(400);
  const bp = await B.ev('[S.x,S.y]'); const heardA = await wait(A, `(window.__AUDIO.SPA.alog||[]).some(a=>a[2]==='mws29n')`, 6000) && await wait(A, `(window.__AUDIO.PLA.mws29n||[]).every(a=>a[0].some(n=>!!window.__AUDIO.KN.buf[n]))`, 3000) && await A.ev(`window.__AUDIO.plAct('mws29n',${bp[0]},${bp[1]},{lc:{},w:[],ch:99},0)`);
  T('ค9 สลับกัน: B ดีดนิ้ว เครื่อง A ได้ยินเสียงดีดนิ้วของ B', !!heardA, await A.ev('window.__AUDIO.SPA.alog.slice(-5)'));
  await playMode(B);
  await A.ev('(S.sex="f",1)'); await wait(A, `Date.now()>=(${LF}.L.emU||0)`, 12000); await key(A, 'KeyX', 400); m = await A.st(); const f31 = (m.items || []).length; y = await hearA(async () => { await pick(A, /^หัวเราะ แบบ 4$/) }, 400); sd = await sl(A); cd = await ac(A); await A.ev(`(S.sex=${JSON.stringify(sex)},1)`);
  T('ค6 ตัวละครผู้หญิง เมนูมี 31 ท่า หัวเราะ แบบ 4 เป็นเสียงผู้หญิงและส่งรหัสเสียงผู้หญิง', f31 === 32 && sd.includes('g:mwso26f') && cd.includes('mws26f'), { f31, sd, cd });
  await playMode(A); await wait(A, `Date.now()>=(${LF}.L.emU||0)`, 12000);
  y = await hearA(async () => { await key(A, 'KeyX', 400); await pick(A, /^ปิดเมนู$/) }, 300); m = await A.st();
  T('ค7 เลือกปิดเมนู เมนูปิด เกมบอกว่าปิดเมนู', m.mode !== 'menu' && y.includes('ปิดเมนู'), y);
  // ---------- ง เสียงพิมพ์ ----------
  await playMode(A); await tpA(P.g); await tpB(P.g[0] + 2, P.g[1]); await sleep(2500); await ac(A); await clrB(); await A.ev(`(${AU}.TY.t=0,1)`);
  await key(A, 'Backslash', 500); await A.page.keyboard.type('สวัสดีครับทุกคน', { delay: 40 }); await sleep(300); cd = await ac(A); let ty = await A.ev(`${AU}.TY`);
  T('ง1 พิมพ์แชทโลกในโลกปัจจุบันตอนมีคนยืนห่าง 2 ก้าว ส่งรหัสเสียงพิมพ์ครั้งเดียวต่อ 1.8 วินาที', cd.filter(c => c === 'mwtype').length === 1 && ty.sent >= 1 && ty.err === 0, { cd, ty });
  T('ง2 เครื่องที่อยู่ข้างๆ ได้ยินเสียงแป้นพิมพ์', await heardB('mwtype'), await B.ev('window.__AUDIO.SPA.alog.slice(-5)'));
  const kb = await A.ev('({n:window.__AUDIO.KBT.n,last:window.__AUDIO.KBT.last,pla:JSON.stringify(window.__AUDIO.PLA.mwtype)})');
  T('ง5 พิมพ์แล้วได้ยินเสียงกดแป้นพิมพ์จริงทีละแป้น (ไฟล์แป้นพิมพ์ของชุดเสียงที่ผู้บงการส่งมา) และคนข้างๆ ได้ยินเสียงแป้นพิมพ์ชุดเดียวกัน 6 แป้น', kb.n >= 5 && /^r_kb(key|spc)_\d+$/.test(kb.last) && (kb.pla.match(/r_kbkey_1"/g) || []).length === 6 && !/quill/.test(kb.pla), kb);
  await key(A, 'Escape', 400); await tpB(P.g[0] + 40, P.g[1] + 40); await sleep(2500); await ac(A); await A.ev(`(${AU}.TY.t=0,1)`);
  await key(A, 'Backslash', 500); await A.page.keyboard.type('ไม่มีใครอยู่ใกล้', { delay: 40 }); await sleep(300); cd = await ac(A); await key(A, 'Escape', 400);
  T('ง3 ไม่มีใครอยู่ในระยะ 10 ก้าว พิมพ์แล้วไม่ส่งรหัส (ไม่เปลืองข้อมูล)', !cd.includes('mwtype'), cd);
  await tpB(P.g[0] + 2, P.g[1]); await sleep(2500); await ac(A); await A.ev(`(${AU}.TY.t=0,ask('ทดสอบช่องรหัสผ่าน',()=>{},{pw:'new'}),1)`); await sleep(300);
  const pwt = await A.ev("document.getElementById('in').type"); await A.page.keyboard.type('abc12345', { delay: 40 }); await sleep(300); cd = await ac(A); await key(A, 'Escape', 400);
  T('ง4 พิมพ์ในช่องรหัสผ่าน ไม่ส่งเสียงพิมพ์ให้คนอื่น', pwt === 'password' && !cd.includes('mwtype'), { pwt, cd });
  // ---------- จ สุขภาพ ----------
  await playMode(A); await sleep(1500); h = await health();
  T('จ1 จบทุกขั้นแล้ว ตัวตรวจโลกปัจจุบันไม่ฟ้อง CHK ว่าง ระบบชีวิต เสียง และร่างคนธรรมดาไม่มีข้อผิดพลาด', h.ok, h);
  const bs = badSay(ALL); T('จ2 ทุกข้อความที่เกมพูดไม่มีค่าเสีย', bs.length === 0, bs.slice(0, 5));
  const ce = (A.errors || []).filter((e, i) => !(i < E0[0] && KQW.test(String(e)))).concat((B.errors || []).filter((e, i) => !(i < E0[1] && KQW.test(String(e))))).filter(e => !/404|อสูรเดินเตร่/.test(String(e))); const tfq = 'JSON.stringify((({avg,warmMax,msMax,msN})=>({avg,warmMax,msMax,msN}))(window.__MW.sys.traffic.TF))'; T('จ3 ไม่มี error ในคอนโซลของทั้งสองเครื่อง (ไม่นับคำเตือนหน่วยความจำเสียงตอนเพิ่งเข้าเกม B260-01)', ce.length === 0, { ce: ce.slice(0, 5), tfA: await A.ev(tfq), tfB: await B.ev(tfq) });
  const kq = [await A.ev('Math.round(window.__KQ260.m)'), await B.ev('Math.round(window.__KQ260.m)')]; T('จ4 หลังพ้นช่วงเข้าเกม เสียงที่ถอดรหัสค้างไว้ของทั้งสองเครื่องไม่เกินเพดานเตือน 720 วินาทีตลอดการทดสอบ (นั่งพื้น ท่าทาง 9 ท่า เสียงพิมพ์)', kq.every(v => v > 0 && v <= 720), kq);
  await H.close(); process.exit(done('รอบ 260 ปรับรอบ 261 นั่งพื้น ขยับตัว ท่าทางและเสียง เสียงพิมพ์ ผู้เล่น 2 คนฟังกันและกัน 35 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
