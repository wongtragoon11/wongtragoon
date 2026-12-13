// รอบ 228: เสียงเตือนถอยหลัง (ไฟถอยมีเสียง) เสียงเบรก (ยางลาก ลมเบรกรถบรรทุก) แตร และคนรอบตัวได้ยินทั้งหมด
// (ผู้บงการสั่ง 13 ธ.ค. 2569 12:03 "ให้มีเสียงไฟถอยถ้ามีเสียงแต่ทั้งสองอย่างนี้" "แล้วก็เสียงเบรคทั้ง 3 อย่างนี้ให้คนอื่นได้ยินด้วย")
// พร้อมข้อกันลำดับข่าว F5 ตอนเริ่มเกม (กฎ b_news225 ฟ้องชั่วขณะเมื่อระบบรถเลื่อนข่าวรอบ 223 224)
// ใช้: node r228/t_snd228.js ไฟล์เกม   ใช้เวลาราว 3 นาที  ผู้เล่น 2 คน: A ขับรถ B ยืนข้างถนนห่างราว 5 ก้าว (ตรวจว่า B ได้ยินจริงจากบันทึกเสียงที่รับเข้า SPA.alog)
// รันกับไฟล์รอบ 227 ได้ (เป็นฐานเทียบ ข้อที่เป็นของใหม่จะไม่ผ่าน)
const { T, done } = require('../r201/lib');
const { boot, key, wait, tx, tp, sl, ac, rules, chk, badSay, sleep, J } = require('../r218/lib218');
const CR = 'window.__MW.sys.car', TF = 'window.__MW.sys.traffic';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r228/t_snd228.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรถ', 'c228a@test.x'], ['คนข้างถนน', 'c228b@test.x']]); const A = X[0], B = X[1];
  const place = (l, t, h, v, g) => A.ev(`(()=>{const C=${CR}.C;C.x=12000+${l};C.y=40000+${t};C.h=${h};C.tr=[[C.x,C.y,${h}]];C.v=${v || 0};C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;C.sk='';
     posAllow();S.x=C.x;S.y=C.y;S.f=${h};posNote();walk=false;C.on=1;C.eng=1;C.stU=0;C.g=${g == null ? 1 : g};C.pkT=0;C.stopT=Date.now();${CR}.cabSet(1);${CR}.ptSync();return 1})()`);
  // รถในจราจรใกล้รถของเจ้าออกไปก่อน (ข้อเบรกวัดเฉพาะเบรกของเจ้า ไม่ให้เบรกฉุกเฉินเพราะรถคันหน้าปนผล)
  const clear = () => A.ev(`(()=>{const C=${CR}.C,LS=${TF}.LS();let n=0;LS.V.forEach(u=>{if(Math.abs(u.x-C.x)<120&&Math.abs(u.y-C.y)<12){u.gone=1;n++}});return n})()`);
  const SL = () => A.ev('window.__SL.slice()'), AC = () => A.ev('window.__AC.slice()');
  const cnt = (L9, x) => L9.filter(t => t === x).length;
  const rx = () => B.ev('(window.__AUDIO.SPA.alog||[]).map(a=>a[2])');
  const cs = () => A.ev(`(()=>{const C=${CR}.C;return {t:C.t,on:C.on,eng:C.eng,g:C.g,v:Math.round(C.v*36)/10,rbN:C.rbN|0,skN:C.skN|0,arN:C.arN|0,nuN:C.nuN|0}})()`);
  // ---------- ก รหัสเสียงที่คนรอบตัวต้องได้ยิน ลงทะเบียนในเครื่องของทุกคน ----------
  const REG = Q => Q.ev(`(()=>{const U=window.__AUDIO,C9=window.__MW.sys.car,B9=window.__MW.sys.bike,o={};['mwrcrv','mwrcbk','mwrcab','mwthorn','mwbkhn1','mwbkhn2'].forEach(k=>{const L=U.PLA[k];o[k]=[U.ACTREG.includes(k)?1:0,U.PLR[k],L&&L[0]?L[0][0].join():'',L&&L[0]&&L[0][0].every(n=>U.KN.url[n]||(U.KN.bytes&&U.KN.bytes[n]))?1:0]});
     o.car=C9.CT.map(t=>{const L=U.PLA[t.hp];return t.k+':'+(L&&L[0]&&L[0][0][0]===t.hn&&U.ACTREG.includes(t.hp)?'ok':'ไม่ได้ยิน')});o.bike=B9.BT.map(t=>{const L=t.hp&&U.PLA[t.hp];return t.k+':'+(L&&L[0]&&L[0][0][0]===t.hn&&U.ACTREG.includes(t.hp)?'ok':'ไม่ได้ยิน')});
     o.cred=U.KNBY&&/^Freesound เลขเสียง 196567 .*CC0/.test(U.KNBY.r_mwrevb_1||'')?1:0;o.eager=U.KQ.eagerSet.has('r_mwrevb_1')?1:0;o.files=['r_mwrevb_1','r_mwtbrk_1','r_mwair_1'].every(n=>C9.fileList().includes(n))?1:0;return o})()`);
  const WANT = { mwrcrv: [1, 40, 'r_mwrevb_1', 1], mwrcbk: [1, 90, 'r_mwtbrk_1', 1], mwrcab: [1, 60, 'r_mwair_1', 1], mwthorn: [1, 120, 'r_mwthorn_1', 1], mwbkhn1: [1, 80, 'r_mwbkhorn_1', 1], mwbkhn2: [1, 80, 'r_mwbkhorn_2', 1] };
  const ra = await REG(A), rb = await REG(B);
  T('ก1 รหัสเสียงที่คนรอบตัวได้ยินลงทะเบียนครบทั้งเครื่องคนขับและเครื่องคนข้างถนน: เสียงเตือนถอยหลัง 40 ก้าว ยางลาก 90 ลมเบรก 60 แตรรถเก๋ง 120 แตรมอเตอร์ไซค์ 80 ไฟล์เสียงมีอยู่จริง',
    Object.keys(WANT).every(k => J(ra[k]) === J(WANT[k]) && J(rb[k]) === J(WANT[k])), { ra, rb });
  T('ก2 แตรของรถเช่าทุกคัน (6 คัน) และมอเตอร์ไซค์ทุกคัน (3 คัน) คนรอบตัวได้ยินเป็นเสียงแตรเดียวกับที่คนขับได้ยิน', rb.car.length === 6 && rb.bike.length === 3 && rb.car.concat(rb.bike).every(t => /:ok$/.test(t)), { car: rb.car, bike: rb.bike });
  T('ก3 เสียงเตือนถอยหลังมีที่มา (Freesound 196567 CC0) อยู่ในรายการเสียงของรถ โหลดเมื่อใช้ ไม่ถอดรหัสล่วงหน้าตอนเข้าเกม', ra.cred === 1 && ra.eager === 0 && ra.files === 1, { cred: ra.cred, eager: ra.eager, files: ra.files });
  // ---------- ข เสียงเตือนถอยหลัง ----------
  await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(1),1)`); await sleep(800);
  await place(250, 292, 2, 0, 1); await tp(B, 252, 288); await sleep(1500);
  await key(A, 'Digit2', 300); await key(A, 'Digit2', 300); let c = await cs();
  await sl(A); await ac(A); const rx0 = (await rx()).length; await sleep(3300); let S9 = await SL(), L9 = await AC(); c = await cs();
  T('ข1 กด 2 สองครั้งเข้าเกียร์ถอยหลัง (เครื่องติด รถจอด) เสียงเตือนถอยหลังดังทุก 1 วินาที 3 วินาทีได้ยิน 3 ถึง 4 ครั้ง และส่งให้คนรอบตัวทุกครั้ง', c.g === -1 && cnt(S9, 'r_mwrevb_1') >= 3 && cnt(S9, 'r_mwrevb_1') <= 4 && cnt(L9, 'mwrcrv') >= 3 && cnt(L9, 'mwrcrv') <= 4, { c, beep: cnt(S9, 'r_mwrevb_1'), sent: cnt(L9, 'mwrcrv') });
  await sleep(800); const R1 = (await rx()).slice(rx0);
  T('ข2 คนข้างถนนห่าง 4 ก้าวได้ยินเสียงเตือนถอยหลังของรถคันนี้ (เครื่องของเขารับรหัส mwrcrv แล้วเล่น)', R1.includes('mwrcrv'), R1);
  await key(A, 'Digit1', 300); await sl(A); await ac(A); await sleep(2500); S9 = await SL(); L9 = await AC(); c = await cs();
  T('ข3 กด 1 ออกจากเกียร์ถอยหลัง (เกียร์ว่าง) เสียงเตือนถอยหลังหยุดทันที', c.g === 0 && cnt(S9, 'r_mwrevb_1') === 0 && cnt(L9, 'mwrcrv') === 0, { c, S9: S9.slice(0, 8), L9 });
  await key(A, 'Digit2', 300); await A.ev(`(${CR}.C.eng=0,1)`); await sl(A); await ac(A); await sleep(2500); S9 = await SL(); L9 = await AC(); c = await cs();
  T('ข4 ดับเครื่องอยู่ ไม่มีเสียงเตือนถอยหลัง (ไฟถอยต้องมีไฟจากเครื่อง)', c.g === -1 && c.eng === 0 && cnt(S9, 'r_mwrevb_1') === 0 && cnt(L9, 'mwrcrv') === 0, { c });
  await A.ev(`(${CR}.C.eng=1,${CR}.C.stU=0,1)`); await key(A, 'Digit1', 300); await key(A, 'Digit1', 300);
  // ---------- ค เสียงเบรก ----------
  await tp(B, 157, 288); await sleep(800); await place(150, 292, 2, 50 / 3.6, 3); await clear(); await sl(A); await ac(A); const rx1 = (await rx()).length;
  await A.page.keyboard.down('ArrowDown'); await sleep(2600); await A.page.keyboard.up('ArrowDown'); S9 = await SL(); L9 = await AC(); c = await cs();
  T('ค1 วิ่ง 50 กิโลเมตรต่อชั่วโมงแล้วเหยียบเบรก (ลูกศรลง) ได้ยินเสียงยางลากครั้งเดียว ส่งให้คนรอบตัวครั้งเดียว รถหยุด', c.v === 0 && cnt(S9, 'g:mwtbrk') === 1 && cnt(L9, 'mwrcbk') === 1, { c, S9: S9.filter(t => /brk|air/.test(t)), L9 });
  await sleep(600); const R2 = (await rx()).slice(rx1);
  T('ค2 คนข้างถนนได้ยินเสียงยางลากของรถคันนี้', R2.includes('mwrcbk'), R2);
  await place(150, 292, 2, 20 / 3.6, 2); await clear(); await sl(A); await ac(A);
  await A.page.keyboard.down('ArrowDown'); await sleep(1800); await A.page.keyboard.up('ArrowDown'); S9 = await SL(); L9 = await AC(); c = await cs();
  T('ค3 วิ่ง 20 กิโลเมตรต่อชั่วโมงแล้วเบรก ไม่มีเสียงยางลาก (เบรกเบาไม่ลากยาง) รถเก๋งไม่มีเสียงลมเบรก', c.v === 0 && cnt(S9, 'g:mwtbrk') === 0 && cnt(L9, 'mwrcbk') === 0 && cnt(L9, 'mwrcab') === 0, { c, S9: S9.filter(t => /brk|air/.test(t)), L9 });
  // รถบรรทุกหกล้อ
  await A.ev(`(()=>{const C=${CR}.C;C.on=0;C.has=0;return 1})()`); await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(3),1)`); await sleep(800);
  await place(150, 292, 2, 15 / 3.6, 2); await clear(); await sl(A); await ac(A); const rx2 = (await rx()).length;
  await A.page.keyboard.down('ArrowDown'); await sleep(2000); await A.page.keyboard.up('ArrowDown'); await sleep(400); S9 = await SL(); L9 = await AC(); c = await cs();
  T('ค4 รถบรรทุกหกล้อวิ่ง 15 กิโลเมตรต่อชั่วโมงแล้วเบรกจนหยุด ได้ยินเสียงลมเบรกครั้งเดียว ส่งให้คนรอบตัว ไม่มีเสียงยางลาก', c.t === 3 && c.v === 0 && cnt(S9, 'r_mwair_1') === 1 && cnt(L9, 'mwrcab') === 1 && cnt(L9, 'mwrcbk') === 0, { c, S9: S9.filter(t => /brk|air/.test(t)), L9 });
  await sleep(600); const R3 = (await rx()).slice(rx2);
  T('ค5 คนข้างถนนได้ยินเสียงลมเบรกของรถบรรทุก', R3.includes('mwrcab'), R3);
  await sleep(3500); await place(150, 292, 2, 6 / 3.6, 1); await clear(); await sl(A); await ac(A); await A.page.keyboard.down('ArrowDown'); await sleep(1200); await A.page.keyboard.up('ArrowDown'); await sleep(600); L9 = await AC(); c = await cs();
  T('ค6 รถบรรทุกคลานช้า 6 กิโลเมตรต่อชั่วโมงแล้วหยุด (ห่างครั้งก่อนเกิน 4 วินาที) ไม่มีเสียงลมเบรก เพราะเร็วไม่ถึง 10', c.v === 0 && cnt(L9, 'mwrcab') === 0, { c, L9 });
  // ---------- ง แตร ----------
  await sl(A); await ac(A); const rx3 = (await rx()).length; await key(A, 'Digit4', 500); L9 = await AC(); S9 = await SL(); await sleep(800); const R4 = (await rx()).slice(rx3);
  T('ง1 รถบรรทุกกด 4 บีบแตร คนขับได้ยินแตรรถใหญ่ คนข้างถนนได้ยิน', S9.includes('r_lnchn_1') && L9.includes('mwrchb') && R4.includes('mwrchb'), { S9: S9.slice(0, 5), L9, R4 });
  await A.ev(`(()=>{const C=${CR}.C;C.on=0;C.has=0;return 1})()`); await tx(A, 'd.cash=30000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(0),1)`); await sleep(800); await place(150, 292, 2, 0, 1); await sleep(600);
  await sl(A); await ac(A); const rx4 = (await rx()).length; await key(A, 'Digit4', 500); L9 = await AC(); S9 = await SL(); await sleep(800); const R5 = (await rx()).slice(rx4);
  T('ง2 รถเก๋งกด 4 บีบแตร คนขับได้ยินแตรรถเก๋ง คนข้างถนนได้ยินด้วย (เดิมรหัส mwthorn ส่งออกแต่ไม่มีเครื่องไหนเล่น)', S9.includes('r_mwthorn_1') && L9.includes('mwthorn') && R5.includes('mwthorn'), { S9: S9.slice(0, 5), L9, R5 });
  const bk = await A.ev(`(()=>{const b=window.__MW.sys.bike,B0=b.B,h=B0.has,t=B0.t,o=[];window.__AC.length=0;try{B0.has=1;[0,1,2].forEach(i=>{B0.t=i;b.horn()})}finally{B0.has=h;B0.t=t}return window.__AC.slice()})()`);
  T('ง3 มอเตอร์ไซค์ 3 คันบีบแตร ส่งรหัสแตรของคันนั้น (สี่จังหวะ สองจังหวะ บิ๊กไบค์)', J(bk) === J(['mwbkhn1', 'mwbkhn2', 'mwthorn']), bk);
  // ---------- จ ลำดับข่าว ข่าว คู่มือ ตัวตรวจ ----------
  await A.ev(`(()=>{const M=window.__MW,N=k=>NEWS.find(n=>n&&n.gd===k);const a=N('r222j'),b=N('r223'),c=N('r223b'),d=N('r224'),e=N('r225');window.__NS={miss:[!!a,!!b,!!c,!!d,!!e],bad:0,n:0};if(!a||!b||!c||!d||!e)return 0;
     const base=a.id;window.__NS.base=base;b.id=base;c.id=base+1;d.id=base+11;e.id=base+21;${CR}.C.gT=0;const R=M.G.find(r=>r.id==='b_news225');const t0=Date.now();
     const iv=setInterval(()=>{const q=window.__NS;q.n++;try{if(!R.ok())q.bad++}catch(x){q.bad++}if(Date.now()-t0>3000)clearInterval(iv)},5);return 1})()`);
  await sleep(3600);
  const casc = await A.ev(`(()=>{const N=k=>NEWS.find(n=>n&&n.gd===k),q=window.__NS,base=q.base;const ord=['r228','r227','r226','r225','r224','r223b','r223','r222j'].map(k=>N(k)?N(k).id:-1);
     return Object.assign({},q,{ord,ok:ord.every((v,i)=>i===0||ord[i-1]>v),r224:!!N('r224')&&N('r224').id===base+21,r225:!!N('r225')&&N('r225').id===base+31})})()`);
  T('จ1 ข่าวรอบ 222 ส่วนย่อยได้เลขชนข่าวรอบ 223 (แบบที่เกิดตอนเริ่มเกม) ระบบรถเลื่อนข่าวรอบ 223 224 แล้วข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน กฎ b_news225 ไม่ผิดเลยแม้ชั่วขณะ (ตรวจทุก 5 มิลลิวินาที 3 วินาที) ลำดับข่าวถูก',
    casc.bad === 0 && casc.n > 100 && casc.ok === true && casc.r224 === true && casc.r225 === true, casc);
  const nw = await A.ev(`(()=>{const C9=${CR},top=NEWS.filter(x=>x&&!/^r2(29|[3-9]\\d)/.test(String(x.gd||''))).reduce((a,b)=>b.id>a.id?b:a);/* รอบ 229: ข่าวรอบใหม่กว่าอยู่เหนือได้ */const g=(window.__GDX||[]).find(x=>x&&x[0]===C9.TT228);return {top:top.gd,h:top.h,b:top.b,g:g?g[1].length:0,gl:C9.GD228.length,open:!!window.__GOPEN&&window.__GOPEN.r228===C9.gOpen228,self:C9.selfT(),allt:C9.ALLT().filter(t=>typeof t!=='string')}})()`);
  T('จ2 ข่าว F5 รอบ 228 อยู่บนสุด (หัวข้อและเนื้อหา 6 บรรทัด ประกาศโดย รักษ์ขนม) คู่มือรอบ 228 ครบ ตัวตรวจตัวเองของระบบรถไม่พบข้อผิด ข้อความไม่มีคำต้องห้าม',
    nw.top === 'r228' && /^รอบ 228: /.test(nw.h) && Array.isArray(nw.b) && nw.b.length === 6 && nw.b[5] === 'ประกาศโดย รักษ์ขนม' && nw.g === nw.gl && nw.gl === 6 && nw.open && nw.self.length === 0 && nw.allt.length === 0 && badSay(nw.b.concat([nw.h])).length === 0, nw);
  const ru = await rules(A), ru2 = await rules(B), ce = (await chk(A)).concat(await chk(B));
  T('จ3 กฎในทะเบียนตัวกันผ่านทุกข้อทั้งสองเครื่อง (รวม rc_snd228 rc_news228 rc_guide228 b_news225) ไม่มีข้อผิดพลาดในคอนโซล', ru.bad.length === 0 && ru2.bad.length === 0 && ru.err === 0 && ce.length === 0, { a: ru.bad, b: ru2.bad, err: ru.err, E: ru.E, ce: ce.slice(0, 5) });
  const fx = await A.ev(`(()=>{const M=window.__MW,R=M.G.find(r=>r.id==='rc_snd228');if(!R)return {none:1};const C=${CR}.C;const g0=C.g,on0=C.on,e0=C.eng;C.on=1;C.eng=1;C.stU=0;C.g=-1;C.rbT=Date.now()-5000;C.T=Date.now();const a=R.ok();R.fix();const b=R.ok();C.g=g0;C.on=on0;C.eng=e0;return {a,b}})()`);
  T('จ4 ตัวตรวจ rc_snd228 จับได้เมื่อเสียงเตือนถอยหลังค้างไม่ดัง และตัวซ่อมซ่อมได้', fx.a === false && fx.b === true, fx);
  await H.close(); done('r228_snd');
})().catch(e => { console.error(e); process.exit(1) });
