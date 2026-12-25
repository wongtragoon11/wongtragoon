// รอบ 222 ส่วนที่ 5: เสียงอัปเดตเกม คู่มือ และระบบ 10 เสียงที่ผู้บงการเลือกเอง (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222f.js ไฟล์ใหม่
// ข้อสุดท้ายเร่งนาฬิกาของหน้าทดสอบเพื่อเดินการนับถอยหลังรีเซ็ตจนจบ หน้าทดสอบจะโหลดใหม่เอง จึงต้องเป็นข้อสุดท้ายเสมอ
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const P = { page: 'r_lnpg_1', pageflip: 'r_lnpp_1', bookclose: 'r_lnbb_1', slotset: 'r_lnsx_1', purge: 'r_lnpu_1', register: 'r_lnrg_1' };
(async () => {
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222f', 't222f@x.th', {})); await sleep(3500);
  // จดเสียงที่เริ่มเล่นจริงทุกเสียง (ดักที่ตัวเล่นเสียงของเบราว์เซอร์ในหน้าทดสอบเท่านั้น ไม่แตะตัวเกม)
  await A.ev(`(()=>{if(window.__T222F)return 1;const L=window.__T222F=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{L.push({b:this.buffer,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`);
  const now = () => A.ev('Date.now()');
  const got = (L, t0) => A.ev(`(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222F.some(x=>x.t>=t0&&((x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`);
  const urlSince = (re, t0) => A.ev(`window.__T222F.filter(x=>x.t>=${t0}&&x.u&&/${re}/.test(x.u)).length`);
  const heard = async (f, t0) => (await got([f], t0)).length === 1;
  const st0 = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,P=${JSON.stringify(P)},o={};Object.keys(P).forEach(r=>{o[r]=(U.ROLE[r].kn||[]).map(e=>e.kn).join(',')});const M=window.__SFXX189&&window.__SFXX189.man,F=M&&M.f222||{},old=F.old||{};const R=U.ROLE.register;return {o,bad:window.__R222F.bad(),uf:window.__R222F.UF.filter(f=>!K.url[f]),reg:{urls:(R.urls||[]).length,knf:!!R.knf},old,lost:Object.values(old).flat().filter(n=>!K.url[n]),go:typeof (window.__UPD&&window.__UPD.go)}})()`);
  const OLD = st0.old || {};
  T('ก1 หน้าที่เสียง 6 อย่างผูกไฟล์ที่ผู้บงการเลือก ไฟล์นับถอยหลัง 4 ไฟล์อยู่ครบ สร้างบัญชีใหม่ไม่ชี้ไฟล์ในโฟลเดอร์ก่อนแล้ว และเสียงเดิมทุกไฟล์ยังอยู่ในคลัง', Object.keys(P).every(r => st0.o[r] === P[r]) && st0.bad.length === 0 && st0.uf.length === 0 && st0.reg.urls === 0 && !st0.reg.knf && Object.keys(OLD).length === 6 && st0.lost.length === 0 && st0.go === 'function', st0);
  await A.play(); await sleep(600);
  const guide = [];
  for (let k = 0; k < 2; k++) {
    let t0 = await now(); await A.press('Shift+Slash', 800); const m = await A.st(); const pg = await heard(P.page, t0), pgOld = await got(OLD.page || [], t0);
    await sleep(800); t0 = await now(); await A.press('Escape', 700); const bk = await heard(P.bookclose, t0), bkOld = await got(OLD.bookclose || [], t0); await sleep(900);
    const m2 = await A.st(); if (m2.mode === 'menu') { await A.press('Escape', 500); await sleep(800) }
    guide.push({ t: m.t, mode: m.mode, pg, pgOld, bk, bkOld });
  }
  T('ก2 กด Shift ทับ เปิดคู่มือปุ่ม (รอบ 272 เดิม F1) ได้ยินเสียงเปิดคู่มือที่เลือก ปิดคู่มือได้ยินเสียงปิดคู่มือที่เลือก ไม่ใช่เสียงเดิม (สองรอบ)', guide.every(x => x.mode === 'menu' && /^คู่มือ/.test(x.t || '') && x.pg && !x.pgOld.length && x.bk && !x.bkOld.length), guide);
  const lv = {};
  for (const r of ['pageflip', 'slotset', 'purge', 'register']) {
    let h = false, old = [], loc = 0;
    for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(window.__AUDIO.play('${r}',.8),1)`); await sleep(600); h = await heard(P[r], t0); old = await got(OLD[r] || [], t0); loc = await urlSince('sounds\\/sounds\\/start', t0); }
    lv[r] = { h, old, loc }; await sleep(700);
  }
  T('ก3 เปิดหมวด ติดตั้งวิชาลงปุ่ม ระบบแก้ไขอัตโนมัติ และสร้างบัญชีใหม่ ดังเป็นเสียงที่เลือก ไม่ใช่เสียงเดิม และไม่เล่นไฟล์ start ในโฟลเดอร์', Object.values(lv).every(x => x.h && !x.old.length && !x.loc), lv);
  await sleep(5000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222e');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222F.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ข1 ข่าว F5 เสียงอัปเดตเกมชุดใหม่รอบ 222 อยู่บนสุด', nw.has && (nw.top === 'r222e' || /^r222[f-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|ผู้บงการ|บัตร|เกมต้นแบบ|blood_killer/;
  T('ข2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงอัปเดตเกม คู่มือ และระบบ รอบ 222');window.__GOPEN.r222e();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ข3 คู่มือละเอียดเสียงอัปเดตเกมชุดใหม่อยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /เสียงอัปเดตเกม/.test(gd.m.t || '') && gd.m.n === 4, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,o='${(OLD.pageflip || ['r_pageturn_14'])[0]}';U.ROLE.pageflip.kn=[{u:K.url[o],d:K.dur[o],kn:o,kg:.75}];const c=window.__R222F.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222f/.test(x[0])),now:(U.ROLE.pageflip.kn||[]).map(e=>e.kn).join(','),c2:window.__R222F.chk()}})()`);
  T('ข4 ฉีดความผิดพลาด: เสียงเปิดหมวดกลับเป็นเสียงเดิม ตัวตรวจฟ้อง ตัวซ่อมแก้คืน ตัวตรวจเงียบ', fx.c.some(x => /ผูกผิด pageflip/.test(x)) && fx.fx.length === 1 && fx.now === P.pageflip && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ข5 CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  // ข้อสุดท้าย: นับถอยหลังรีเซ็ตจริงของตัวรีเซ็ตอัตโนมัติ เร่งนาฬิกาของหน้าทดสอบ
  const cd = {};
  // ตัวนับถอยหลังเล่นเสียงเฉพาะวินาทีที่ตรงพอดี (left===n) จึงเลื่อนนาฬิกาให้เหลือ L วินาทีกับอีกครึ่งวินาทีพอดี
  let t0 = await now(); await A.ev(`(()=>{const D0=Date.now.bind(Date);window.__T222D0=D0;window.__T222OFF=0;Date.now=()=>D0()+window.__T222OFF;window.__T222GO=Date.now();window.__UPD.go(0);return 1})()`); await sleep(1500);
  cd.s60 = await heard('r_lnu6_1', t0); cd.s60old = await got(['r_gong_1', 'r_gong_2'], t0);
  const jump = async (L, wait) => { const t = await now(); await A.ev(`(window.__T222OFF=window.__T222GO+60000-window.__T222D0()-(${L})*1000+500,1)`); await sleep(wait); return t };
  t0 = await jump(45, 1000); cd.s45 = await heard('r_lnuc_1', t0); cd.s45old = await got(['r_gong_1', 'r_gong_2'], t0);
  t0 = await jump(10, 1000); cd.s10 = await heard('r_lnuc_1', t0);
  t0 = await jump(5, 700); cd.s5 = await heard('r_lncl_1', t0); cd.s5old = await got(['r_tap_1', 'r_tap_2'], t0);
  t0 = await jump(4, 700); cd.s4 = await heard('r_lncl_1', t0);
  await A.ev(`(window.__CLOUD_FLUSH=()=>new Promise(r=>setTimeout(r,4000)),1)`);/* ทดสอบเท่านั้น: หน่วงการส่งเซฟขึ้นคลาวด์ 4 วินาที หน้าจึงยังไม่โหลดใหม่ตอนตรวจเสียง */
  try { t0 = await jump(-1, 900); cd.sv = await heard('r_lnus_1', t0); if (!cd.sv) cd.dbg = await A.ev(`(()=>{const K=window.__AUDIO.KN;const nm=b=>{for(const k in K.buf)if(K.buf[k]===b)return k;return '?'};return {st:window.__T222F.filter(x=>x.t>=${t0}).map(x=>x.b?nm(x.b):'u:'+String(x.u).slice(-30)),dec:!!K.buf.r_lnus_1,url:!!K.url.r_lnus_1,on:window.__UPD.on,href:location.href.slice(-40),said:typeof lastSay==='string'?lastSay.slice(0,40):''}})()`) } catch (e) { cd.err = String(e).slice(0, 120) }
  T('ค1 นับถอยหลังรีเซ็ตจริง: ประกาศ 60 วินาที นับ 45 นับ 10 นับ 5 นับ 4 และกำลังบันทึกและรีเซ็ต ดังเป็นเสียงที่เลือกทุกจังหวะ ไม่ใช่ฆ้องหรือเสียงเคาะเดิม', cd.s60 && cd.s45 && cd.s10 && cd.s5 && cd.s4 && cd.sv && !cd.s60old.length && !cd.s45old.length && !cd.s5old.length, cd);
  process.exit(done('r222f') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
