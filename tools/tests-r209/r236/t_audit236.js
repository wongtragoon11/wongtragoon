// รอบ 236: ยืนยันบั๊กที่ตรวจเจอจากการเจาะเกมทั้งระบบว่าแก้แล้วและไม่กลับมา (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: node tools/tests-r209/r236/t_audit236.js [ไฟล์เกม]   ผู้เล่น 1 คน ราว 2 นาที ต้องได้ 18 ข้อ
'use strict';
const path = require('path'), os = require('os');
const TD = path.join(__dirname, '..'), GAME = path.join(__dirname, '../../../index.html'), OUTD = process.env.R236_OUT || path.join(os.tmpdir(), 'ipo-r236');
require('fs').mkdirSync(OUTD, { recursive: true });
const { Harness } = require(path.join(TD, 'ffb/harness'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0; const T = (n, ok, d) => { if (ok) pass++; else fail++; console.log((ok ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (ok ? '' : ' :: ' + JSON.stringify(d).slice(0, 500))) };
(async () => {
  const H = new Harness({ file: process.argv[2] || GAME }); await H.start();
  const A = await H.client('ผู้ตรวจรอบสองสามหก', 'v236@test.x'); await sleep(1500);
  await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}try{document.getElementById('app').focus()}catch(e){}return 1})()");
  const t0 = Date.now();
  // ก ช่องโกงจากคอนโซล
  let r = await A.page.evaluate(() => { const S = window.__T.ev('S'), HOOK = window.__T.ev('HOOK'), n0 = S.inv.reduce((a, b) => a + b.q, 0), c0 = S.coin, g0 = S.gold; const o = {}; o.ad = typeof (window.__R189 || {}).ad; o.ui = typeof (window.__R189 || {}).ui; o.gift = typeof (window.__PCON || {}).gift; o.voy = typeof (window.__NL77 || {}).voyEvent; o.vt = typeof (window.__NL77 || {}).vtStart;
    for (const f of [() => window.__R189.ad('pill_hp', 999), () => window.__PCON.gift('pill_hp', 999), () => { for (let i = 0; i < 30; i++)window.__NL77.voyEvent({ sea: 1 }) }, () => window.__NL77.vtStart({ t: 'x y' }, 'far', 1), () => window.__NL77.vtStart({ t: 'x y' }, 'near', 1)]) { try { f() } catch (e) { } }
    o.dInv = S.inv.reduce((a, b) => a + b.q, 0) - n0; o.dCoin = S.coin - c0; o.dGold = S.gold - g0;
    // HOOK ต้องเข้าไม่ถึงจากหน้าต่าง
    const seen = new Set(); let hit = ''; const walk = (v, p, d) => { if (hit || !v || (typeof v !== 'object' && typeof v !== 'function') || seen.has(v) || d > 3) return; if (v === HOOK) { hit = p; return } seen.add(v); if (v instanceof Node || v === window) return; let ks = []; try { ks = Object.getOwnPropertyNames(v) } catch (e) { return } for (const k of ks.slice(0, 300)) { let x; try { x = v[k] } catch (e) { continue } if (x === HOOK) { hit = p + '.' + k; return } if (x && typeof x === 'object') walk(x, p + '.' + k, d + 1) } };
    const ifr = document.createElement('iframe'); document.body.appendChild(ifr); const clean = new Set(Object.getOwnPropertyNames(ifr.contentWindow)); ifr.remove(); for (const k of Object.getOwnPropertyNames(window)) { if (clean.has(k) || /^__(T|SAYS|SPK|FFB|ffb)$/.test(k)) continue; let v; try { v = window[k] } catch (e) { continue } walk(v, k, 0) } o.hook = hit; o.winHook = typeof window.HOOK;
    // ช่องส่วนตัวยังมอบของได้จริง (ของขวัญในเกมยังทำงาน)
    const n1 = S.inv.reduce((a, b) => a + b.q, 0); let g = 0; try { g = HOOK.pconGift('pill_hp', 2, 'ทดสอบรอบ 236') } catch (e) { g = 'ERR ' + e.message } o.priv = [g, S.inv.reduce((a, b) => a + b.q, 0) - n1]; return o });
  T('ก1 พิมพ์ในคอนโซลเสกของหรือเงินไม่ได้แล้ว (ตัวเพิ่มของ ตัวมอบของ เหตุการณ์กลางทาง เงินคืนฉีกมิติ)', r.ad === 'undefined' && r.ui === 'undefined' && r.gift === 'undefined' && r.voy === 'undefined' && r.vt === 'undefined' && r.dInv === 0 && r.dCoin === 0 && r.dGold === 0, r);
  T('ก2 ช่องส่วนตัว HOOK เข้าไม่ถึงจากหน้าต่างของเบราว์เซอร์', r.hook === '' && r.winHook === 'undefined', r);
  T('ก3 ของขวัญในเกมยังมอบของได้ผ่านช่องส่วนตัว', r.priv[0] && r.priv[1] === 2, r);
  // ข ตัวปลุกอสูรค้าง (ri)
  r = await A.ev(`(()=>{const out=[];const m=MS.find(m=>!m.dead&&m.ai&&!window.__MAI.isBoss(m.k));if(!m)return 'no mon';const ox=m.x,oy=m.y;m.x=S.x+3;m.y=S.y+3;m.ai.seen=Date.now()-100;m.ai.t=Date.now()-9000;const t=m.ai.t;const fx=[];window.__R5FXH.forEach((f,i)=>{try{f(fx)}catch(e){out.push(i+':'+e.message)}});const q=[out,fx.filter(x=>x[0]==='mobstuck'),m.ai.st,m.ai.t>Date.now()];m.x=ox;m.y=oy;return q})()`);
  T('ข1 ตัวซ่อมทุกตัวทำงานได้ไม่พัง และปลุกอสูรที่ยืนค้างใกล้ผู้เล่นได้จริง', Array.isArray(r) && r[0].length === 0 && r[1].length === 1 && r[3] === true, r);
  // ค ทีม: ข้อความควบคุมเก่าต้องถูกทิ้ง
  r = await A.ev(`(()=>{const PX='\\u2063X~';const n=window.__SAYS.length;const X=window.__XF;const o={hk:typeof HOOK.srvNow,pm:typeof (X&&X.pm)};try{X.pm('uidOLD0001',{m:PX+'G|',n:'คนเก่า',t:HOOK.srvNow()-700000})}catch(e){o.e1=e.message}o.old=window.__SAYS.slice(n).map(x=>x[1]);const n2=window.__SAYS.length;try{X.pm('uidNEW0001',{m:PX+'G|',n:'คนใหม่',t:HOOK.srvNow()-2000})}catch(e){o.e2=e.message}o.fresh=window.__SAYS.slice(n2).map(x=>x[1]);return o})()`);
  T('ค1 ข้อความมอบกุญแจเรือที่เก่าเกิน 10 นาทีถูกทิ้ง ข้อความใหม่ยังทำงาน', r && r.hk === 'function' && r.old.length === 0 && r.fresh.some(t => /ให้กุญแจเรือเหาะแก่เจ้า/.test(t)), r);
  // ง ขี่สัตว์อสูรอยู่ เรียกรถไม่ได้ (ต้องมีรถเช่าก่อน: เข้าโลกปัจจุบัน เช่ารถ แล้วกลับโลกผู้ฝึกตน)
  await A.ev('(window.__MW.sys.act.go(),1)'); for (let i = 0; i < 40 && !(await A.ev('window.__MW.inMw===true')); i++) await sleep(200);
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{d.cash=60000;d.crT=0;d.crE=0},true),1)`); await A.ev(`(window.__MW.sys.car.rent(1),1)`); await sleep(900);
  await A.ev(`(walk=false,posAllow(),S.x=277,S.y=296,posNote(),mode='play',mn=null,1)`); await sleep(1500);
  r = await A.ev(`(()=>{const P=window.__PET,o={inMw:window.__MW.inMw};const r0=P.ride;P.ride=1;let n=window.__SAYS.length;try{A.carcall()}catch(e){o.e=e.message}o.ride=window.__SAYS.slice(n).map(x=>x[1]);P.ride=r0;mode='play';mn=null;n=window.__SAYS.length;try{A.carcall()}catch(e){o.e2=e.message}o.walk=window.__SAYS.slice(n).map(x=>x[1]);mode='play';mn=null;return o})()`);
  T('ง1 ขี่สัตว์อสูรอยู่ กดเรียกรถแล้วเกมบอกให้ลงจากสัตว์อสูรก่อน ลงแล้วเรียกรถได้ตามปกติ', r && r.inMw === false && r.ride.some(t => /ขี่สัตว์อสูรอยู่ ลงจากสัตว์อสูรก่อน/.test(t)) && !r.walk.some(t => /ขี่สัตว์อสูรอยู่/.test(t)) && r.walk.length > 0, r);
  await sleep(1300);
  r = await A.ev(`(()=>{const C=window.__MW.sys.car;return {self:C.selfT(),ow:C.owCar?C.owCar():null,c:[C.C.x,C.C.y],all:window.__MW.run('all').map(q=>q.id)}})()`);
  T('ง2 รถจอดอยู่โลกผู้ฝึกตนแล้ว ข้อทดสอบตัวเองของรถเช่ายังผ่านทุกข้อ (เดิมฟ้องผิด)', r && Array.isArray(r.self) && r.self.length === 0 && r.all.length === 0 && r.c[0] < 12000, r);
  // จ ตัวกันไฟล์เสียงของรถและฝาขวดตรวจจริง และผ่าน
  r = await A.ev(`(()=>{const KB=window.__AUDIO&&window.__AUDIO.KNBY;const all=window.__MW.run('all');const ids=['bk_files','rc_files','l_cap'];return {kb:!!KB&&Object.keys(KB).length,bad:all.filter(q=>ids.includes(q.id)).map(q=>q.id),nall:all.length,all:all.map(q=>q.id).slice(0,12),cap:[!!KB['r_mwcapo_1'],!!KB['r_mwcapc_1']]}})()`);
  T('จ1 ตัวกันไฟล์เสียงรถมอเตอร์ไซค์ รถเช่า และฝาขวด ตรวจกับทะเบียนที่มาจริงและผ่าน', r && r.kb > 100 && r.bad.length === 0 && r.cap[0] && r.cap[1], r);
  T('จ2 ตัวกันของโลกปัจจุบันทุกข้อผ่าน', r && r.nall === 0, r);
  // ซ เพดานพลังถาวร พรโชค และค่าพื้นฐานที่เสีย
  r = await A.ev(`(()=>{const o={};const a0=atk(),p0=window.__MYPW();S.permAtk=1e12;S.luck=1e9;o.now=[atk()/a0,window.__MYPW()/p0];const fx=[];window.__R5FXH.forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',e.message])}});o.fx=fx.map(x=>x[0]);o.perm=S.permAtk;o.luck=S.luck;o.after=atk()/a0;S.permAtk=0;S.luck=0;o.back=atk()/a0;S.permAtk=.1;o.legit=atk()/a0;o.bad=window.__R236.permBad();S.permAtk=0;return o})()`);
  T('ซ1 แก้พลังโจมตีถาวรเป็นล้านล้าน พลังไม่พุ่ง (ได้ไม่เกิน 10 เปอร์เซ็นต์) ตัวซ่อมปรับค่าในเซฟกลับ ค่าปกติ 10 เปอร์เซ็นต์ยังใช้ได้', r && r.now[0] < 1.11 && r.now[1] < 1.2 && r.perm === .1 && r.luck === 10 && r.fx.includes('perm236') && r.fx.includes('luck236') && !r.fx.includes('ERR') && Math.abs(r.back - 1) < 1e-9 && Math.abs(r.legit - 1.1) < 1e-6 && r.bad === false, r);
  r = await A.ev(`(()=>{const o={};const q0=JSON.stringify(S.q),f0=S.f;S.f=99;S.q=null;o.chk=[window.__R236C.fBad(),window.__R236C.qBad()];const fx=[];window.__R5FXH.forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',e.message])}});o.fx=fx.map(x=>x[0]);o.f=S.f;o.q=JSON.stringify(S.q);o.ok=[window.__R236C.fBad(),window.__R236C.qBad()];S.q=JSON.parse(q0);S.f=f0;const fx2=[];window.__R5FXH.forEach(f=>{try{f(fx2)}catch(e){}});o.keep=[S.f===f0,JSON.stringify(S.q)===q0,fx2.filter(x=>/236/.test(x[0])).length];return o})()`);
  T('ซ2 ทิศที่หันและสมุดภารกิจที่เสีย ถูกซ่อมกลับ ค่าที่ถูกอยู่แล้วไม่ถูกแตะ', r && r.chk[0] && r.chk[1] && r.f === 3 && r.q === '{"k":0,"got":0}' && !r.ok[0] && !r.ok[1] && r.keep[0] && r.keep[1] && r.keep[2] === 0 && !r.fx.includes('ERR'), r);
  r = await A.ev(`(()=>{const o={};const keep={};['sec','garden','bd','tank','frag'].forEach(k=>{keep[k]=S[k];S[k]=null});o.bad=window.__R236C.shpBad();const fx=[];window.__R5FXH.forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',e.message])}});o.fx=fx.map(x=>x[0]);o.t=[Array.isArray(S.sec),Array.isArray(S.garden),!!S.bd&&typeof S.bd==='object'&&!Array.isArray(S.bd),!!S.tank&&typeof S.tank==='object',!!S.frag&&typeof S.frag==='object'];Object.assign(S,keep);const fx2=[];window.__R5FXH.forEach(f=>{try{f(fx2)}catch(e){}});o.keep=['sec','garden','bd','tank','frag'].every(k=>S[k]===keep[k])&&!fx2.some(x=>x[0]==='shape236');return o})()`);
  T('ซ3 ช่องข้อมูลในเซฟ 5 ช่องที่ผิดรูป ถูกตั้งใหม่ทันที ไม่ต้องรอโหลดเกมใหม่ ช่องที่ถูกอยู่แล้วไม่ถูกแตะ', r && r.bad.length === 5 && r.fx.includes('shape236') && !r.fx.includes('ERR') && r.t.every(Boolean) && r.keep, r);
  // ฉ อสูรในห้องเล็กของดินแดนลับ
  r = await A.ev(`(()=>({pick:window.__R236.pick(),chk:window.__R236.chk()}))()`);
  T('ฉ1 อสูรในเขตเล็กเลือกทางเดินได้ทุกตัว', r && r.pick === 0 && r.chk.length === 0, r);
  await sleep(Math.max(0, 95000 - (Date.now() - t0)));
  r = await A.ev(`(()=>{const t=Date.now(),L=MS.filter(m=>!m.dead&&m.ai&&/^bd_mr/.test(m.z||''));return {n:L.length,old:L.filter(m=>t-(Number(m.ai.moved)||0)>60000).length,log:BUGL.filter(b=>/ไม่ขยับเกิน 60 วินาที|ย้ายอสูร .* ตัวที่ยังไม่ขยับ/.test(b.m)).map(b=>b.m+(b.n?' x'+b.n:'')),all:BUGL.map(b=>b.s+': '+b.m.slice(0,60))}})()`);
  T('ฉ2 เล่นไป 95 วินาที อสูรในห้องดินแดนลับเดินเอง ตัวซ่อมไม่ต้องปลุกหรือย้ายอีก', r && r.n > 50 && r.old === 0 && r.log.length === 0, r);
  T('ฉ3 ไม่มีการฟ้องผิดว่าตัวตรวจเบื้องหลังหยุดทำงานตอนเข้าเกม', r && !r.all.some(t => /หยุดทำงานเกิน 15 วินาที/.test(t)), r && r.all);
  const chk = await A.ev('CHK.map((f,i)=>{try{return f()}catch(e){return ["ตัวตรวจ "+i+" พัง "+e.message]}}).flat()');
  T('ช1 ตัวตรวจเบื้องหลังทุกตัวผ่าน (' + (await A.ev('CHK.length')) + ' ตัว)', Array.isArray(chk) && chk.length === 0, chk);
  const dg = await A.ev('window.__R5DIAG()');
  T('ช2 ตัวตรวจตอนเริ่มทุกตัวผ่าน', Array.isArray(dg) && dg.length === 0, dg);
  const errs = A.errors.filter(e => !/404|Failed to load|อสูรเดินเตร่/.test(e));
  T('ช3 ไม่มีข้อผิดพลาดในคอนโซล', errs.length === 0, errs.slice(0, 5));
  console.log('บันทึกบั๊กของเกม:', JSON.stringify(r && r.all));
  console.log('สรุป ผ่าน ' + pass + ' ไม่ผ่าน ' + fail);
  await H.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1) });
