// รอบ 222 ส่วนที่ 4: เสียงเมนู กระเป๋า เงิน แจ้งเตือน และออกจากเกม 11 เสียงที่ผู้บงการเลือกเอง (เสียงเข้าเกมย้ายไปส่วนที่ 6) (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222e.js ไฟล์ใหม่
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
const P = { button: 'r_lnmb_1', open: 'r_lnmo_1', close: 'r_lnmc_1', toggle: 'r_lntt_1', bagmove: 'r_lnbm_1', pick: 'r_lnpk_1', drop: 'r_lndd_1', buy: 'r_lnby_1', sell: 'r_lnsl_1', notify: 'r_lnnt_1', logout: 'r_lnlo_1' };
(async () => {
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222e', 't222e@x.th', {})); await sleep(3500);
  // จดเสียงที่เริ่มเล่นจริงทุกเสียง (ดักที่ตัวเล่นเสียงของเบราว์เซอร์ในหน้าทดสอบเท่านั้น ไม่แตะตัวเกม) แล้วเทียบกับไฟล์ในคลังเสียง
  await A.ev(`(()=>{if(window.__T222E)return 1;const L=window.__T222E=[];const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){try{L.push({b:this.buffer,t:Date.now()})}catch(e){}return S0.apply(this,a)};const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){try{L.push({u:this.src,t:Date.now()})}catch(e){}return P0.apply(this,a)};return 1})()`);
  const now = () => A.ev('Date.now()');
  const got = (L, t0) => A.ev(`(()=>{const K=window.__AUDIO.KN,t0=${t0};return ${JSON.stringify(L)}.filter(f=>window.__T222E.some(x=>x.t>=t0&&((x.b&&K.buf[f]&&x.b===K.buf[f])||(x.u&&K.url[f]&&x.u===(K.src.real.get(K.url[f])||K.url[f])))))})()`);
  const heard = async (f, t0) => (await got([f], t0)).length === 1;
  const st0 = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,P=${JSON.stringify(P)},o={};Object.keys(P).forEach(r=>{o[r]=(U.ROLE[r].kn||[]).map(e=>e.kn).join(',')});const M=window.__SFXX189&&window.__SFXX189.man,old=M&&M.e222&&M.e222.old||{};return {o,bad:window.__R222E.bad(),old,lost:Object.values(old).flat().filter(n=>!K.url[n])}})()`);
  const OLD = st0.old || {};
  T('ก1 ทั้ง 11 หน้าที่เสียงผูกไฟล์ที่ผู้บงการเลือก หน้าที่ละไฟล์เดียว และเสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง', Object.keys(P).every(r => st0.o[r] === P[r]) && st0.bad.length === 0 && Object.keys(OLD).length === 11 && st0.lost.length === 0, st0);
  await A.play(); await sleep(600);
  const menuRound = async () => {
    let t0 = await now(); await A.press('s', 700); const m = await A.st(); const o = await heard(P.open, t0), oOld = await got(OLD.open || [], t0);
    t0 = await now(); await A.press('ArrowDown', 450); const b = await heard(P.button, t0), bOld = await got(OLD.button || [], t0);
    await sleep(700); t0 = await now(); await A.press('Escape', 600); const m2 = await A.st(); const c = await heard(P.close, t0), cOld = await got(OLD.close || [], t0);
    await sleep(1500); return { open: m.mode === 'menu', t: m.t, o, oOld, b, bOld, closed: m2.mode !== 'menu' || m2.t !== m.t, c, cOld };
  };
  const m1 = await menuRound(), m2 = await menuRound();
  T('ก2 กด S เปิดเมนู ได้ยินเสียงเปิดเมนูที่เลือก ไม่ใช่เสียงเดิม (สองรอบ)', [m1, m2].every(x => x.open && x.o && !x.oOld.length), [m1, m2]);
  T('ก3 ลูกศรลงในเมนูได้ยินเสียงเลื่อนเมนูที่เลือก และ Escape ปิดเมนูได้ยินเสียงปิดเมนูที่เลือก ไม่ใช่เสียงเดิม (สองรอบ)', [m1, m2].every(x => x.b && !x.bOld.length && x.closed && x.c && !x.cOld.length), [m1, m2]);
  const bagRound = async () => {
    await A.press('i', 700); const m = await A.st(); await sleep(1000);
    const t0 = await now(); await A.press('ArrowDown', 450); const bm = await heard(P.bagmove, t0), bmOld = await got(OLD.bagmove || [], t0);
    await A.press('Escape', 600); await sleep(1500); const m2 = await A.st(); if (m2.mode === 'menu') { await A.press('Escape', 500); await sleep(800) }
    return { bag: m.mode === 'menu' && m.t === 'กระเป๋า', n: (m.items || []).length, bm, bmOld };
  };
  const b1 = await bagRound(), b2 = await bagRound();
  T('ก4 ลูกศรลงในกระเป๋าได้ยินเสียงเลื่อนดูของที่เลือก ไม่ใช่เสียงเดิม (สองรอบ)', [b1, b2].every(x => x.bag && x.bm && !x.bmOld.length), [b1, b2]);
  const lv = {};
  for (const r of ['toggle', 'pick', 'drop', 'buy', 'sell', 'notify', 'logout']) {
    let h = false, old = [];
    for (let k = 0; k < 3 && !h; k++) { const t0 = await now(); await A.ev(`(window.__AUDIO.play('${r}',.8),1)`); await sleep(600); h = await heard(P[r], t0); old = await got(OLD[r] || [], t0); }
    lv[r] = { h, old }; await sleep(700);
  }
  T('ก5 หน้าที่เสียงอีก 7 อย่าง (เปิดปิดตัวเลือก เก็บของ ทิ้งของ ซื้อ ขาย แจ้งเตือน ออกเกม) ดังเป็นเสียงที่เลือก ไม่ใช่เสียงเดิม', Object.values(lv).every(x => x.h && !x.old.length), lv);
  await sleep(5000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222d');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222E.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ข1 ข่าว F5 เสียงเมนูชุดใหม่รอบ 222 อยู่บนสุด', nw.has && (nw.top === 'r222d' || /^r222[e-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|ผู้บงการ|บัตร|เกมต้นแบบ|blood_killer/;
  T('ข2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงเมนู กระเป๋า เงิน และแจ้งเตือน รอบ 222');window.__GOPEN.r222d();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ข3 คู่มือละเอียดเสียงเมนูชุดใหม่อยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /เสียงเมนู/.test(gd.m.t || '') && gd.m.n === 5, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,o='${(OLD.button || ['r_tick_1'])[0]}';U.ROLE.button.kn=[{u:K.url[o],d:K.dur[o],kn:o,kg:.75}];const c=window.__R222E.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222e/.test(x[0])),all:fx.map(x=>x[0]),now:(U.ROLE.button.kn||[]).map(e=>e.kn).join(','),c2:window.__R222E.chk()}})()`);
  T('ข4 ฉีดความผิดพลาด: เสียงเลื่อนเมนูกลับเป็นเสียงเดิม ตัวตรวจฟ้อง ตัวซ่อมแก้คืน ตัวตรวจเงียบ', fx.c.some(x => /ผูกผิด button/.test(x)) && fx.fx.length === 1 && fx.now === P.button && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ข5 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  process.exit(done('r222e') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
