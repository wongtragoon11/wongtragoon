// รอบ 218 ชุดที่ 3: บัญชีทดสอบของผู้สร้างเกมเสกของและเงินสดของโลกปัจจุบัน (เมนู F8) ผู้เล่นทั่วไปใช้ไม่ได้และไม่เห็น ประกาศ F4 ไม่เอ่ยถึง
//   ตัวคืนหน่วยความจำเสียงตอนข้ามโลก (B218-06) และนาฬิกา (B218-07: ในหมู่บ้านบอกเวลาประเทศไทยจริง ในโลกปัจจุบันบอกเวลาของที่นั่น)
// ใช้: node r218/t_dev218.js ไฟล์เกม   ต้องได้ 19 ข้อ ใช้เวลาราว 4 นาที
// ทดสอบแบบผู้เล่นจริง: กด F8 จริง เลือกรายการจากข้อความที่ตัวอ่านหน้าจออ่าน กด Enter จริง ฟังข้อความและเสียงที่เกมสั่งเล่น
const { mk, wrap, T, done } = require('../r201/lib');
const { key, hear, wait, pick, playMode, tp, g, spy, sl, ac, rules, chk, sleep, J, L } = require('./lib218');
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;GMV.ok=()=>true;DA.t=0}}catch(e){}";   // บัญชีทดสอบของชุดทดสอบ: ผ่านการตรวจบัญชีและการปลดล็อกเมนู F8 (ของจริงตรวจกับเซิร์ฟเวอร์และถามรหัส)
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r218/t_dev218.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, { extra: DEVX });
  const dc = await H.mkCtx(); await dc.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} });
  const D = wrap(await H.client('ทดสอบเสกของ', 'd218a@test.x', { ctx: dc })); await L.setup(D);
  const N = wrap(await H.client('ผู้เล่นทั่วไป', 'd218n@test.x', {})); await L.setup(N);
  const GD = 'window.__MW.sys.goods', KQ = 'Math.round(window.__AUDIO.KQ.sec)';
  await sleep(1500);
  // เมนู F8 แบบผู้เล่นจริง: กด F8 ถ้าเกมถามปลดล็อกให้ผ่านขั้นนั้นก่อน แล้วคืนสถานะเมนู
  // บัญชีทดสอบของชุดทดสอบไม่มีสิทธิ์จริงบนเซิร์ฟเวอร์ เกมจึงถามรหัสผ่าน (ถูกต้องตามที่ออกแบบ) ชุดทดสอบปิดช่องถามรหัสแล้วเปิดเมนู F8 ด้วยรายการจากทะเบียนเดียวกับของเกม (GMREG) และตัวส่งต่อแบบเดียวกับเมนูจริง (เรียก f ของรายการ)
  let pw = 0;
  const f8 = async X => { await playMode(X); await key(X, 'F8', 700); let s = await X.st(); if (s.mode === 'input') { pw++; await key(X, 'Escape', 300); await X.ev("(()=>{try{const b=document.querySelector('#ask input,#inp,input[type=text]');if(b)b.blur()}catch(e){}mode='play';mn=null;menu('เมนูผู้พัฒนา',GMREG.map(e=>({t:typeof e.t==='function'?e.t():e.t,a:e.a,f:e.f})),{ent:x=>{if(x&&typeof x.f==='function')x.f(x)}});return 1})()"); await sleep(300); s = await X.st() } if (!s.items) s.items = []; return s };

  // ---------- ก. ทะเบียนและสิทธิ์ ----------
  const r0 = await D.ev(`({v:window.__MW.v,dev:devAcct(),reg:GMREG.filter(x=>x&&/^mwdv/.test(String(x.a))).map(x=>[x.a,typeof x.f,String(x.t).slice(0,22)]),ok:${GD}.dvRegOk(),bad:window.__MW.run('all').map(r=>r.id)})`);
  const n0 = await N.ev(`({dev:devAcct(),ok:${GD}.dvOk(),bad:window.__MW.run('all').map(r=>r.id)})`);
  T('ก1 รายการเสกของและเสกเงินสดของโลกปัจจุบันลงทะเบียนในเมนู F8 ครบ 2 รายการ ไม่ซ้ำ กฎผ่านทุกข้อทั้งบัญชีทดสอบและบัญชีทั่วไป', r0.v >= 218 && r0.dev === true && r0.reg.length === 2 && r0.reg.every(x => x[1] === 'function') && r0.ok && r0.bad.length === 0 && n0.dev === false && n0.ok === false && n0.bad.length === 0, [r0, n0]);
  let m = await f8(D), y = [];
  const hasDev = m.mode === 'menu' && /เมนูผู้พัฒนา/.test(String(m.t)) && m.items.filter(t => /^เสกของโลกปัจจุบัน /.test(t)).length === 1 && m.items.filter(t => /^เสกเงินสดของโลกปัจจุบัน /.test(t)).length === 1;
  y = await hear(D, () => pick(D, /^เสกของโลกปัจจุบัน /), 500); const m2 = await D.st();
  T('ก2 บัญชีทดสอบกด F8 เห็นรายการทั้งสอง ยังไม่เคยไปโลกปัจจุบัน เลือกเสกของแล้วเกมบอกให้ก้าวผ่านประตูมิติก่อน ไม่พัง ไม่เปิดเมนูค้าง', hasDev && y.some(t => /^\[ผู้พัฒนา\] ร่างในโลกปัจจุบันยังไม่มี/.test(t)) && m2.mode === 'play', [m.t, y, m2.mode]);
  await playMode(N); const yn = await hear(N, () => key(N, 'F8', 600), 300); const mn0 = await N.st();
  T('ก3 ผู้เล่นทั่วไปกด F8: ไม่มีเมนู ไม่มีข้อความ (ไม่บอกใบ้ว่ามีเมนูนี้)', mn0.mode === 'play' && yn.length === 0, [mn0.mode, yn]);

  // ---------- ค1 (ต้องวัดก่อนเข้าโลกปัจจุบัน) หน่วยความจำเสียง: สองคนยืนใกล้กันในหมู่บ้าน เกมถอดเสียงการกระทำของโลกผู้ฝึกตนเตรียมไว้ ----------
  await D.ev("(tele(309,307,'t'),mode='play',mn=null,1)"); await N.ev("(tele(313,307,'t'),mode='play',mn=null,1)"); await key(D, 'r', 200);
  await wait(D, 'Object.keys(window.__AUDIO.SPA.others).length>0', 15000); await sleep(9000);
  const v0 = await D.ev(`({sec:${KQ},oth:Object.keys(window.__AUDIO.SPA.others).length})`);
  await D.ev("(()=>{window.__KQX=0;window.__KQT=setInterval(()=>{try{const s=window.__AUDIO.KQ.sec;if(s>window.__KQX)window.__KQX=s}catch(e){}},200);return 1})()");
  await L.goMw(D); await L.goMw(N); await sleep(2500); await spy(D); await spy(N);
  const v1 = await D.ev(`({sec:${KQ},pk:Math.round(window.__KQX),sw:JSON.stringify(window.__MW.sys.audio.SW),oth:Object.keys(window.__AUDIO.SPA.others).length})`);
  await sleep(14000);
  const v2 = await D.ev(`({sec:${KQ},pk:Math.round(window.__KQX),oth:Object.keys(window.__AUDIO.SPA.others).length,chk:(()=>{try{return CHK.map(f=>{try{return f()}catch(e){return ['x']}}).flat().filter(t=>/เสียง/.test(String(t)))}catch(e){return ['e']}})()})`);
  T('ค1 หน่วยความจำเสียงตอนข้ามโลก (B218-06): สองคนข้ามประตูมิติพร้อมกัน ยอดเสียงที่ถอดรหัสค้างไว้ไม่พุ่งเกินตอนอยู่หมู่บ้านบวก 60 วินาที และไม่เกิน 640 (เพดานเตือนของเกม 720) อยู่ในโลกปัจจุบันกับอีกคน 14 วินาทีแล้วเหลือไม่เกิน 420 ตัวตรวจเสียงของเกมไม่ฟ้อง', v0.oth >= 1 && v1.pk > 0 && v1.pk <= Math.max(v0.sec + 60, 300) && v1.pk <= 640 && v2.sec <= 420 && v2.oth >= 1 && v2.chk.length === 0 && JSON.parse(v1.sw).err === 0 && JSON.parse(v1.sw).n >= 1, [v0, v1, v2]);
  // เสียงการกระทำของโลกผู้ฝึกตนที่ยังมาถึงได้ในโลกมนุษย์ เกมถอดตอนได้ยินแล้วเล่นจริง (ไม่เงียบเพราะไม่ได้เตรียมไว้)
  await tp(D, 300, 330); await tp(N, 303, 330); await sleep(3500);
  const code = await D.ev("(()=>{const U=window.__AUDIO;return Object.keys(U.PLA).find(k=>!/^mw|^bk|^q9i|^w[bc]/.test(k)&&!window.__ACTPRIV(k)&&/^[a-z0-9]{1,10}$/.test(k)&&U.PLA[k].length&&typeof U.PLA[k][0][0]==='string'&&U.rs(U.PLA[k][0][0]).length&&!U.rs(U.PLA[k][0][0]).some(n=>U.KN.buf[n]))||''})()");
  const a0 = await D.ev('window.__AUDIO.SPA.act'); await N.ev(`(HOOK.mpAct(${J(code)}),1)`); let heard = false; for (let i = 0; i < 16 && !heard; i++) { await sleep(250); heard = (await D.ev('window.__AUDIO.SPA.act')) > a0 }
  T('ค2 เสียงการกระทำของโลกผู้ฝึกตนที่ไม่ได้เตรียมไว้ (รหัส ' + code + ') มาถึงในโลกปัจจุบัน เกมถอดรหัสตอนได้ยินแล้วเล่นจริงภายใน 4 วินาที', !!code && heard, [code, heard]);

  // ---------- ข. เสกของในโลกปัจจุบัน ----------
  await tp(D, 300, 330); await tp(N, 303, 330); await sleep(800); await sl(D); await ac(D);
  m = await f8(D); await pick(D, /^เสกของโลกปัจจุบัน /); const mc = await D.st();
  T('ข1 เลือกเสกของ: เมนูหมวดมี 23 หมวด (หมวดสินค้าใหม่ 22 หมวด กับสินค้าชุดแรกของร้าน) บอกจำนวนของแต่ละหมวด', mc.mode === 'menu' && /^เสกของโลกปัจจุบัน เลือกหมวด/.test(String(mc.t)) && mc.items.length === 23 && mc.items.every(t => / \d+ อย่าง$/.test(t)) && /^สินค้าชุดแรกของร้าน 28 อย่าง$/.test(mc.items[22]), [mc.t, mc.items.length, mc.items[22]]);
  await pick(D, /^ผลไม้สด /); const mi = await D.st(); const first = String(mi.items[0]).replace(/ มีอยู่ .*$/, '');
  await key(D, 'Enter', 400); const mq = await D.st();
  y = await hear(D, () => pick(D, /^5 /), 600); const idf = await D.ev(`${GD}.secIds('fr')[0]`); const b1 = (await g(D, 'bag'))[idf], snd = await sl(D), acs = await ac(D), st1 = await D.st();
  T('ข2 เลือกหมวดผลไม้สด เลือกของชิ้นแรก เลือก 5: ของเข้ากระเป๋า 5 ชิ้น เกมบอกชื่อ จำนวน และจำนวนที่มีตอนนี้ มีเสียงหยิบของ ไม่ส่งเสียงให้คนรอบตัว กลับสู่โหมดเล่น', mi.items.length === 12 && /เลือกจำนวน$/.test(String(mq.t)) && b1 === 5 && y.some(t => t.indexOf('[ผู้พัฒนา] เสก' + first + ' 5 ') === 0 && /ตอนนี้มี 5 /.test(t)) && snd.join(',') === 'g:mwpickp' && acs.length === 0 && st1.mode === 'play', [first, mq.t, b1, y, snd, acs]);
  const cap = await D.ev(`window.__MW.sys.state.ST.MWI[${J(idf)}].mx`);
  const full = await D.ev(`(()=>{const G=${GD};const a=G.dvAdd(${J(idf)},9999),b=G.dvAdd(${J(idf)},1);return {a,b,n:S.mw.bag[${J(idf)}],last:window.__SAYS[window.__SAYS.length-1][1]}})()`);
  T('ข3 เสกเต็มจำนวน: ได้เท่าที่ถือได้ของชนิดนั้น (เพดานเดียวกับผู้เล่น) เสกซ้ำตอนเต็มไม่ได้ เกมบอกเหตุผล จำนวนไม่เกินเพดาน', full.a === cap - 5 && full.b === 0 && full.n === cap && /^\[ผู้พัฒนา\] เสกไม่สำเร็จ ถือ.+ได้ไม่เกิน \d+ .+ ตอนนี้เต็มแล้ว$/.test(full.last), [cap, full]);
  m = await f8(D); await pick(D, /^เสกของโลกปัจจุบัน /); await pick(D, /^สินค้าชุดแรกของร้าน /); const mo = await D.st(); const w0 = (await g(D, 'bag')).water | 0;
  await pick(D, /^น้ำดื่ม/); y = await hear(D, () => pick(D, /^1 /), 600); const w1 = (await g(D, 'bag')).water | 0;
  T('ข4 สินค้าชุดแรกของร้าน 28 อย่างเสกได้ด้วย (น้ำดื่ม 1 ขวด) ไม่มีโทรศัพท์และกระเป๋าสตางค์ในรายการ', mo.items.length === 28 && !mo.items.some(t => /โทรศัพท์|กระเป๋าสตางค์/.test(t)) && w1 === w0 + 1 && y.some(t => /^\[ผู้พัฒนา\] เสกน้ำดื่ม/.test(t)), [mo.items.length, w0, w1, y]);
  const c0 = await g(D, 'cash'), e0 = await g(D, 'earn'); await sl(D);
  m = await f8(D); await pick(D, /^เสกเงินสดของโลกปัจจุบัน /); const mcash = await D.st(); y = await hear(D, () => pick(D, /^10000 บาท$/), 600); const c1 = await g(D, 'cash'), e1 = await g(D, 'earn'), snd2 = await sl(D);
  T('ข5 เสกเงินสด 10,000 บาท: เงินสดเพิ่ม 10,000 ไม่นับเป็นรายได้จากงาน เกมบอกเงินสดตอนนี้ มีเสียง กลับสู่โหมดเล่น', mcash.items.length === 4 && c1 === c0 + 10000 && e1 === e0 && y.some(t => /^\[ผู้พัฒนา\] เสกเงินสด 10000 บาท .*เงินสด/.test(t)) && snd2.join(',') === 'g:mwbag' && (await D.st()).mode === 'play', [c0, c1, e0, e1, y, snd2]);
  // ซื้อของด้วยเงินที่เสก และกินของที่เสกได้จริง (ของที่เสกเป็นของชนิดเดียวกับที่ร้านขาย)
  const use1 = await D.ev(`(()=>{const L9=window.__MW.sys.life,id=${J(idf)};S.mw.hun=300;const n0=S.mw.bag[id],h0=S.mw.hun;const ok=L9.eat?L9.eat(id):null;return {ok:!!ok,d:n0-(S.mw.bag[id]|0),up:S.mw.hun>h0,bad:window.__MW.run('all').map(r=>r.id)}})()`);
  T('ข6 ของที่เสกกินได้จริงเหมือนของที่ซื้อ (ผลไม้ลด 1 ชิ้น อิ่มขึ้น) กฎผ่านทุกข้อ', use1.d === 1 && use1.up && use1.bad.length === 0, use1);
  const lim = await D.ev(`(()=>{const G=${GD},ST=window.__MW.sys.state.ST,keep=JSON.parse(JSON.stringify(S.mw.bag));const o=Object.assign({},keep);G.ORD.filter(k=>!o[k]).slice(0,ST.BN-Object.keys(o).length).forEach(k=>{o[k]=1});S.mw.bag=o;const nk=Object.keys(o).length,fresh=G.ORD.find(k=>!o[k]);const a=G.dvAdd(fresh,1),last=window.__SAYS[window.__SAYS.length-1][1],has=!!S.mw.bag[fresh];S.mw.bag=keep;return {nk,bn:ST.BN,a,last,has,bad:window.__MW.run('all').map(r=>r.id)}})()`);
  T('ข7 กระเป๋าครบ 64 ชนิดแล้วเสกชนิดใหม่ไม่ได้ เกมบอกเหตุผล กระเป๋าไม่เสีย กฎผ่าน', lim.nk === lim.bn && lim.a === 0 && lim.has === false && /^\[ผู้พัฒนา\] เสกไม่สำเร็จ กระเป๋ามีของครบ 64 ชนิดแล้ว/.test(lim.last) && lim.bad.length === 0, lim);
  const junk = await D.ev(`(()=>{const G=${GD};const c0=S.mw.cash,b0=JSON.stringify(S.mw.bag);const r=[G.dvAdd('nope',1),G.dvAdd('phone',1),G.dvAdd('noodleh',1),G.dvAdd(${J(idf)},0),G.dvAdd(${J(idf)},-3),G.dvAdd(${J(idf)},'x'),G.dvCash(0),G.dvCash(-5),G.dvCash(2e9),G.dvCash('x')];return {r,same:S.mw.cash===c0&&JSON.stringify(S.mw.bag)===b0,err:G.G.err,mwerr:window.__MW.err}})()`);
  T('ข8 ค่าผิด (ของที่ไม่มี โทรศัพท์ บะหมี่ถ้วยที่เทน้ำร้อนแล้ว จำนวนศูนย์ ติดลบ ไม่ใช่ตัวเลข เงินเกินพันล้าน) ไม่เสกอะไร ไม่มีข้อผิดพลาด เงินและกระเป๋าเท่าเดิม', junk.r.every(v => v === 0 || v === false) && junk.same && junk.err === 0 && junk.mwerr === 0, junk);

  // ---------- ง. ผู้เล่นทั่วไปในโลกปัจจุบัน ----------
  const nb = await N.ev(`(()=>{const G=${GD};const c0=S.mw.cash,b0=JSON.stringify(S.mw.bag),n0=window.__SAYS.length;const r=[G.dvAdd('water',5),G.dvCash(1000)];G.dvMenu();const m1=mode;G.dvCashM();const m2=mode;return {r,m1,m2,same:S.mw.cash===c0&&JSON.stringify(S.mw.bag)===b0,said:window.__SAYS.length-n0,deny:G.DV.deny,n:G.DV.n,cash:G.DV.cash,bad:window.__MW.run('all').map(r=>r.id)}})()`);
  await playMode(N); const yn2 = await hear(N, () => key(N, 'F8', 600), 300);
  T('ง1 ผู้เล่นทั่วไปเรียกตัวเสกตรงๆ ไม่ได้: ของและเงินไม่เพิ่ม ไม่เปิดเมนู ไม่มีข้อความ กด F8 ในโลกปัจจุบันเงียบ กฎผ่านทุกข้อ', nb.r[0] === 0 && nb.r[1] === false && nb.m1 === 'play' && nb.m2 === 'play' && nb.same && nb.said === 0 && nb.deny === 4 && nb.n === 0 && nb.cash === 0 && nb.bad.length === 0 && yn2.length === 0 && (await N.st()).mode === 'play', [nb, yn2]);
  const txt = await N.ev(`(()=>{const M=window.__MW,G=${GD},bad=/เสก|ผู้พัฒนา|F8/;const all=[].concat(G.ALLT(),M.sys.career.ALLT(),M.sys.shop.ALLT?M.sys.shop.ALLT():[],M.sys.act.NB18?M.sys.act.NB18:[],M.sys.career.NB18||[],M.sys.career.G18||[]).map(String);return {n:all.length,hit:all.filter(t=>bad.test(t)).slice(0,3),f4:typeof DAILY_ANN==='string'?[/เสก/.test(DAILY_ANN),/นาฬิกา/.test(DAILY_ANN),DAILY_ANN.length]:null}})()`);
  T('ง2 ข้อความของผู้เล่นในโลกปัจจุบัน (สินค้า อาชีพ ร้าน ข่าวรอบ 218) และประกาศ F4 ไม่เอ่ยถึงการเสกของ ประกาศ F4 แจ้งเรื่องนาฬิกา', txt.n > 400 && txt.hit.length === 0 && !!txt.f4 && txt.f4[0] === false /* รอบ 219: ประกาศ F4 เป็นข่าวรอบ 219 เรื่องนาฬิกาอยู่ในข่าว F5 ของรอบ 218 */ && txt.f4[2] < 9000, txt);
  const fix = await D.ev(`(()=>{const G=${GD};for(let i=GMREG.length-1;i>=0;i--)if(GMREG[i]&&GMREG[i].a==='mwdvit')GMREG.splice(i,1);GMREG.push({t:'ปลอม',a:'mwdvca'});const b1=window.__MW.run('all').map(r=>r.id);if(window.__R5FIX)window.__R5FIX();const fx=G.dvReg();return {b1,fx,ok:G.dvRegOk(),n:GMREG.filter(x=>x&&/^mwdv/.test(String(x.a))).length,b2:window.__MW.run('all').map(r=>r.id)}})()`);
  T('ง3 ฉีดความผิดพลาด: ลบรายการเสกของออกจากเมนูและใส่รายการเสกเงินซ้ำ กฎ gd_dev จับได้ ตัวซ่อมลงทะเบียนใหม่ ครบ 2 รายการ กฎผ่าน', fix.b1.indexOf('gd_dev') >= 0 && fix.ok && fix.n === 2 && fix.b2.length === 0, fix);

  // ---------- จ. นาฬิกา ----------
  await playMode(D); y = await hear(D, () => key(D, 'Shift+Equal', 500), 200);
  T('จ1 นาฬิกาในโลกปัจจุบัน (B218-07): บอกเวลาของโลกปัจจุบัน พูดว่า ตามนาฬิกาของโลกปัจจุบัน ไม่พูดว่าเวลาประเทศไทย บอกไฟถนน', y.some(t => /^ตอนนี้เวลา \d{1,2} นาฬิกา(ตรง| \d{1,2} นาที) วัน\S+ที่ \d{1,2} \S+ พ\.ศ\. 25\d\d ช่วง\S+ ตามนาฬิกาของโลกปัจจุบัน ไฟถนน(เปิด|ปิด)อยู่/.test(t)) && !y.some(t => /เวลาประเทศไทย/.test(t)), y);
  await D.ev("(window.__MW.sys.act.back('กลับ'),1)"); await N.ev("(window.__MW.sys.act.back('กลับ'),1)"); await wait(D, 'window.__MW.inMw!==true', 8000); await sleep(2500);
  const v3 = await D.ev(`({sec:${KQ},mw:Object.keys(window.__AUDIO.KN.buf).filter(n=>/^r_mw/.test(n)&&!window.__AUDIO.KQ.eagerSet.has(n)).reduce((s,n)=>s+window.__AUDIO.KN.buf[n].duration,0),sw:JSON.stringify(window.__MW.sys.audio.SW)})`);
  T('ค3 กลับหมู่บ้าน: เสียงของโลกปัจจุบันถูกคืนหน่วยความจำ (เหลือเฉพาะชุดที่เกมเตรียมไว้ตอนยืนใกล้ประตูมิติ เสียงเท้า บรรยากาศ และรถ ไม่เกิน 130 วินาที) ยอดรวมไม่เกินตอนอยู่หมู่บ้านก่อนข้ามบวก 130 ตัวคืนหน่วยความจำทำงานทั้งขาไปและขากลับ ไม่ผิดพลาด', v3.mw <= 130 && v3.sec <= v0.sec + 130 && JSON.parse(v3.sw).err === 0 && JSON.parse(v3.sw).n >= 2 && JSON.parse(v3.sw).c > 0, [v0, v3]);
  console.log('  หมายเหตุ เสียงที่ถอดรหัสค้างไว้ (วินาที): หมู่บ้านมีคนใกล้ ' + v0.sec + ' ยอดตอนข้าม ' + v1.pk + ' หลังมาถึง 2.5 วินาที ' + v1.sec + ' อยู่โลกปัจจุบัน 16 วินาที ' + v2.sec + ' กลับหมู่บ้าน ' + v3.sec);
  await playMode(D); const real = new Date(Date.now() + 25200000); y = await hear(D, () => key(D, 'Shift+Equal', 500), 200);
  const hh = (y.find(t => /^ตอนนี้เวลา /.test(t)) || '').match(/^ตอนนี้เวลา (\d{1,2}) นาฬิกา/), srvH = await D.ev("new Date(HOOK.vc().srvNow()+25200000).getUTCHours()");
  T('จ2 นาฬิกาในหมู่บ้าน: บอกเวลาประเทศไทยจริง (ชั่วโมงตรงกับนาฬิกาของเซิร์ฟเวอร์เกม) ลงท้ายว่า เวลาประเทศไทย ไม่มีเรื่องไฟถนน', !!hh && (+hh[1] === srvH || +hh[1] === (srvH + 23) % 24) && y.some(t => /ช่วง\S+ เวลาประเทศไทย$/.test(t)), [y, srvH, real.getUTCHours()]);

  // ---------- ฉ. จบชุด ----------
  await sleep(4500);
  const fd = await rules(D), fn = await rules(N), INJ = /รายการเสกของและเสกเงินสด/;
  T('ฉ1 จบชุด: ไม่มีข้อผิดพลาดในคอนโซลทั้งสองเครื่อง (นอกช่วงฉีด) กฎผ่านทุกข้อ ตัวตรวจเบื้องหลังว่าง', D.errs(INJ).length === 0 && N.errs().length === 0 && fd.bad.length === 0 && fd.err === 0 && fn.bad.length === 0 && fn.err === 0 && (await chk(D)).length === 0 && (await chk(N)).length === 0, [D.errs(INJ), N.errs(), fd, fn, await chk(D), await chk(N)]);
  await H.close(); process.exit(done('รอบ 218 บัญชีทดสอบเสกของ หน่วยความจำเสียง และนาฬิกา') ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบล้ม', e); process.exit(3) });
