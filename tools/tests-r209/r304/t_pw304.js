#!/usr/bin/env node
/* รอบ 304 ชุดล็อกสูตรพลังต่อสู้ (กฎ พลังห้ามมั่ว) ของทดสอบเท่านั้น
   ใช้: node --no-warnings tools/tests-r209/r304/t_pw304.js            ครบทุกข้อ (เปิดเกมจริงหนึ่งเครื่อง)
        node tools/tests-r209/r304/t_pw304.js --fast                  เฉพาะข้อที่ไม่ต้องเปิดเกม (ก ข) ใช้ในตัวเช็คเร็ว
   ก สูตรในเกมกับสูตรของเซิร์ฟเวอร์ได้เลขเท่ากันทุกตัว 20,000 ชุด และตารางเป็นชุดเดียวกัน
   ข สุ่มคู่ต่อสู้ 20,000 คู่: อัปแล้วต้องไม่อ่อนลง ไม่มีค่ากระโดด ทุกค่าเป็นตัวเลขจริง
   ค ในเกมจริง เรียกฟังก์ชันจริงที่เกมใช้ตอนโดนตี (pvpDmgIn) กับตอนส่ง (pw304Out): คนเท่ากันสู้จบได้ กรณีที่เคยเพี้ยนทุกข้อ ตัวตรวจในเกมเงียบ ไม่มีข้อผิดพลาดคอนโซล */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../..'), FAST = process.argv.includes('--fast');
let fail = 0; const ok = (c, t, x) => { if (c) console.log('ผ่าน ' + t); else { fail++; console.log('ตก ' + t + (x !== undefined ? ' : ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); } };
const src = fs.readFileSync(path.join(ROOT, 'src/game/combat-system.js'), 'utf8');
const mT = /\/\*PW304-TABLE-BEGIN\*\/const PWT304=\[([\s\S]*?)\];\/\*PW304-TABLE-END\*\//.exec(src), mC = /\/\*PW304-CORE-BEGIN\*\/const pw304Core=([\s\S]*?);\/\*PW304-CORE-END\*\//.exec(src);
if (!mT || !mC) { console.log('ตก ไม่พบตารางหรือสูตร PW304 ใน combat-system.js'); process.exit(1); }
const T = JSON.parse('[' + mT[1] + ']'), G = (new Function('return (' + mC[1] + ')'))()(T), PS = require(path.join(ROOT, 'server/src/power.js')), SV = PS.load();
let sd = 20261225; const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
// ก
ok(!!SV && PS.okT(T) && JSON.stringify(T) === JSON.stringify(JSON.parse(fs.readFileSync(PS.FILE, 'utf8')).T), 'ก1 ตารางในเกมกับของเซิร์ฟเวอร์เป็นชุดเดียวกัน ' + T.length + ' ขั้น');
if (SV) { let d = 0, ex = ''; for (let i = 0; i < 20000; i++) { const sa = Math.floor(rnd() * 70) - 3, sb = Math.floor(rnd() * 70) - 3, a = Math.pow(10, rnd() * 16), m = rnd() < .2 ? rnd() : 1 + rnd() * 150, def = Math.pow(10, rnd() * 9), bf = rnd() < .2 ? .5 : 1, lim = rnd() < .5 ? 1 : 0, weird = [NaN, -1, 0, Infinity, undefined, 'x'][Math.floor(rnd() * 6)], q = rnd() < .03;
    const A = [G.out(q ? weird : a, m, sa), G.hit(q ? weird : a * 3, sa, sb, q ? weird : def, bf, lim), G.thr(def, sa), G.skf(q ? weird : m, sa), G.rlm(sa, sb), G.cap(sa)], B = [SV.out(q ? weird : a, m, sa), SV.hit(q ? weird : a * 3, sa, sb, q ? weird : def, bf, lim), SV.thr(def, sa), SV.skf(q ? weird : m, sa), SV.rlm(sa, sb), SV.cap(sa)];
    if (A.some((v, j) => !Object.is(v, B[j]) || !Number.isFinite(v) || v < 0)) { d++; ex = JSON.stringify([sa, sb, a, m, def, A, B]); } }
  ok(d === 0, 'ก2 สูตรในเกมกับสูตรของเซิร์ฟเวอร์ได้เลขเท่ากัน 20,000 ชุด รวมค่าแปลก', ex); }
// ข
{ const n = T.length, E = 1e-9, c = { atk: 0, skill: 0, def: 0, bf: 0, jump: 0, sa: 0, saJ: 0, sd: 0, nan: 0, floor: 0 }; let mn = 1, mxJ = 0;
  for (let i = 0; i < 20000; i++) { const sa = Math.floor(rnd() * n), sb = Math.max(0, Math.min(n - 1, sa + Math.floor((rnd() - .5) * 24))), t = T[sa], a = t[3] * Math.pow(10, -4 + rnd() * 5), m = rnd() < .5 ? 1 : 1 + rnd() * t[4] * 1.3, def = 5 * Math.pow(T[sb][2] * 50 / 5, rnd()), big = rnd() < .15 ? Math.pow(10, rnd() * 8) : 1;
    const f = (a1, m1, d1, s1, s2, b) => G.hit(G.out(a1 * big, m1, s1) * 1e6, s1, s2, d1, b || 1, 0), v = f(a, m, def, sa, sb), W = [f(a * 2, m, def, sa, sb), f(a, m * 1.5, def, sa, sb), f(a, m, def * 2, sa, sb), f(a, m, def, sa, sb, .5), f(a * 1.02, m, def, sa, sb), sa + 1 < n ? f(a, m, def, sa + 1, sb) : v, sb + 1 < n ? f(a, m, def, sa, sb + 1) : v];
    if (![v].concat(W).every(x => Number.isFinite(x) && x >= 1)) { c.nan++; continue; }
    if (W[0] < v * (1 - E)) c.atk++; if (W[1] < v * (1 - E)) c.skill++; if (W[2] > v * (1 + E)) c.def++; if (W[3] > v * .5 * (1 + 1e-6) + 1) c.bf++; if (W[4] > v * 1.05 + 2) c.jump++; if (W[5] < v * (1 - E)) c.sa++; if (W[5] > v * 1.6 + 2) c.saJ++; if (W[6] > v * (1 + E)) c.sd++; mxJ = Math.max(mxJ, W[5] / v); const th = G.thr(def, sa); if (th < .15 - 1e-12 || th > 1) c.floor++; mn = Math.min(mn, th); }
  ok(Object.keys(c).every(k => c[k] === 0), 'ข1 สุ่ม 20,000 คู่ อัปแล้วไม่อ่อนลง ไม่มีค่ากระโดด ป้องกันกันได้ไม่เกิน 85 ส่วนร้อย (ผู้ตีขึ้นหนึ่งขั้นแรงขึ้นมากสุด ' + mxJ.toFixed(2) + ' เท่า)', c);
  let b2 = 0; for (let s = 0; s < n; s++) { if (Math.abs(G.skf(1, s) - 1) > 1e-12 || Math.abs(G.skf(T[s][4], s) - 4) > 1e-9 || G.skf(1e9, s) > 4 + 1e-9 || G.rlm(s, s) !== 1) b2++; }
  ok(b2 === 0, 'ข2 ตีธรรมดาคูณ 1 วิชาแรงสุดของขั้นคูณ 4 ไม่มีวิชาไหนเกิน 4 ขั้นเท่ากันคูณ 1', b2); }
if (FAST) { console.log(fail ? 'ตก ' + fail + ' ข้อ' : 'ผ่านครบ (ข้อ ก ข)'); process.exit(fail ? 1 : 0); }
// ค
(async () => {
  const LIB = require('../r201/lib'), H = await LIB.mk(process.env.PW304_HTML || path.join(ROOT, 'index.html'), {}) /* PW304_HTML = ไฟล์เกมรุ่นอื่น ใช้ยืนยันว่ารุ่นก่อนแก้ตก */, A = LIB.wrap(await H.client('พลัง304', 'p304c@test.x', {})); let rdy = false;
  for (let i = 0; i < 80 && !rdy; i++) { await LIB.sleep(500); try { rdy = await A.ev("!!(window.__BC125&&window.__BC125.ready&&window.__PV184&&window.__PVP161&&window.__PW304&&window.__SWUP&&window.__PRM126)"); } catch (e) { } }
  ok(rdy, 'ค0 เกมเปิดและมีสูตรรอบ 304');
  if (rdy) {
    const r = await A.ev(`(()=>{const f=window.__PVP161.pvpDmgIn,W=window.__PW304,X=window.__PV184,C=window.__BC125,o={};
     const B=(s,b)=>{const q=R[s],F=C.ref(s),M=X.calc(s),N={s,atk:q[0],def:5,hp:q[1]},Fb={s,atk:F.atk,def:F.def,hp:F.hp},Mb={s,atk:M.atk,def:M.def,hp:M.hp};return b==='N'?N:b==='F'?Fb:b==='M'?Mb:{s,atk:Math.sqrt(N.atk*Fb.atk),def:Math.sqrt(5*Fb.def),hp:Math.sqrt(N.hp*Fb.hp)}};
     const hit=(a,d,m)=>f(W.Out(a.atk,m||1,a.s),{s:a.s},{pw:1},{step:d.s,def:d.def,bf:1}),n=(a,d,m)=>{const v=hit(a,d,m);return v>=1?Math.ceil(d.hp/v):-1},x=(p,k)=>Object.assign({},p,k);
     o.tab=JSON.stringify(W.T)===JSON.stringify(${JSON.stringify(T)});o.eq=[];for(const s of [0,5,9,10,19,20,29,30,39,40,49,50,59])for(const b of ['N','H','F','M']){const p=B(s,b);o.eq.push([s,b,n(p,p),n(p,p,W.T[s][4])])}
     const p=B(59,'F');o.up=[1,2,5,20,100].map(k=>n(x(p,{atk:p.atk*k,def:p.def*k,hp:p.hp*k}),p));o.atk=[1,2,10,100].map(k=>n(x(p,{atk:p.atk*k}),p));o.def=[1,2,4,10,1000].map(k=>n(p,x(p,{def:p.def*k})));o.hp=[1,2,10].map(k=>n(p,x(p,{hp:p.hp*k})));o.sk=[1,6,65,97.5].map(m=>n(p,p,m));o.adef=[1,10].map(k=>n(x(p,{def:p.def*k}),p));
     const st=x(p,{atk:p.atk*5});o.vs5=[n(st,p),n(st,x(p,{hp:p.hp*2})),n(st,x(p,{def:p.def*4}))];
     const a=B(50,'F'),b=B(49,'F');o.x5049=[n(x(a,{atk:a.atk*.98}),b),n(x(a,{atk:a.atk*1.02}),b)];o.x4950=[n(b,a),n(x(b,{atk:b.atk*5}),a),n(x(b,{atk:b.atk*20}),a)];
     o.old=f(97.5*X.calc(59).atk,{s:59},{pw:1},{step:59,def:p.def,bf:1})===f(W.PW.cap(59),{s:59},{pw:1},{step:59,def:p.def,bf:1});o.bf=[f(1e12,{s:59},{pw:1},{step:59,def:p.def,bf:1}),f(1e12,{s:59},{pw:1},{step:59,def:p.def,bf:.5})];
     o.weird=[f(NaN,{s:59},{},{step:59,def:5,bf:1}),f(-5,{s:59},{},{step:59,def:5,bf:1}),f(1e12,{s:'x'},null,{step:59,def:NaN,bf:1}),f(1e12,null,null,{step:999,def:5,bf:1})];
     o.chk=W.chk(2000);o.sim=window.__PVP161.simBot(40);o.err=[W.PW.err,W.PW.ok];o.gone=[typeof window.__PF125];return o})()`);
    ok(r.tab, 'ค1 ตารางในเกมที่ประกอบแล้วตรงกับในคลัง');
    const eqBad = r.eq.filter(q => !(q[2] >= 5 && q[2] <= 400 && q[3] >= 2 && q[3] <= q[2])); ok(eqBad.length === 0, 'ค2 คนของเท่ากันสู้กันจบได้ทุกขั้นทุกระดับของ (ตีธรรมดา 5 ถึง 400 ครั้ง วิชาแรงสุดไม่ต่ำกว่า 2 ครั้ง)', eqBad);
    const f59 = r.eq.find(q => q[0] === 59 && q[1] === 'F'); ok(f59 && f59[2] >= 30 && f59[2] <= 37 && f59[3] >= 8 && f59[3] <= 10, 'ค3 ขั้นสูงสุดอัปครบ พลังเท่ากัน ตีธรรมดาราว 33 ครั้ง วิชาแรงสุดราว 9 ครั้ง ได้ ' + (f59 && f59.slice(2)), f59);
    const dec = a => a.every((v, i) => v >= 1 && (!i || v <= a[i - 1])), inc = a => a.every((v, i) => v >= 1 && (!i || v >= a[i - 1]));
    ok(dec(r.up) && r.up[1] < r.up[0] && r.up[3] < r.up[1], 'ค4 ผู้ตีเก่งขึ้นทุกค่า 1 2 5 20 100 เท่า ใช้จำนวนครั้งน้อยลงเรื่อยๆ ' + r.up.join(' '), r.up);
    ok(dec(r.atk) && r.atk[1] < r.atk[0], 'ค5 โจมตีเพิ่ม ใช้จำนวนครั้งน้อยลง ' + r.atk.join(' '), r.atk);
    ok(inc(r.def) && r.def[1] > r.def[0] && r.def[4] <= r.def[0] * 4.01 + 1, 'ค6 ป้องกันเพิ่ม ทนขึ้น แต่กันได้ไม่หมด ' + r.def.join(' '), r.def);
    ok(inc(r.hp) && Math.abs(r.hp[1] / r.hp[0] - 2) < .1, 'ค7 เลือดเพิ่ม 2 เท่า ทนขึ้น 2 เท่า ' + r.hp.join(' '), r.hp);
    ok(r.sk[0] > r.sk[1] && r.sk[1] > r.sk[2] && r.sk[2] >= r.sk[3], 'ค8 วิชาแรงกว่าฆ่าเร็วกว่า (ตีธรรมดา คูณ 6 คูณ 65 แรงสุด) ' + r.sk.join(' '), r.sk);
    ok(r.adef[0] === r.adef[1], 'ค9 ป้องกันของผู้ตีไม่เปลี่ยนแรงตี', r.adef);
    ok(r.vs5[1] > r.vs5[0] && r.vs5[2] > r.vs5[0], 'ค10 เจอคนเก่งกว่า เพิ่มเลือดหรือป้องกันแล้วทนขึ้น (เดิมตายเร็วขึ้น) ' + r.vs5.join(' '), r.vs5);
    ok(r.x5049[0] >= r.x5049[1] && r.x5049[0] <= r.x5049[1] * 1.15 + 1, 'ค11 ขอบขั้นใหญ่ไม่กระโดด ขั้น 50 ตี 49 โจมตีต่างกัน 4 ส่วนร้อย ' + r.x5049.join(' กับ '), r.x5049);
    ok(r.x4950[0] > r.x4950[1] && r.x4950[1] > r.x4950[2] && r.x4950[2] > 0 && r.x4950[0] > f59[2] * 3, 'ค12 ขั้นใหญ่ต่ำกว่าเสียเปรียบหนัก แต่โจมตีสูงกว่ามากก็ชนะได้ ' + r.x4950.join(' '), r.x4950);
    ok(r.old === true, 'ค13 ค่าที่เกมรุ่นเก่าส่งมาแบบไม่บีบ ถูกตัดเท่าที่ผู้เล่นขั้นนั้นส่งได้');
    ok(Math.abs(r.bf[1] / r.bf[0] - .5) < 1e-6, 'ค14 เกราะปราณลดครึ่งหนึ่งพอดี', r.bf);
    ok(r.weird[0] === 0 && r.weird[1] === 0 && r.weird[2] >= 1 && r.weird[3] >= 1 && r.weird.every(Number.isFinite), 'ค15 ค่าแปลกไม่ทำให้ได้ค่าที่ไม่ใช่ตัวเลข', r.weird);
    ok(r.chk.length === 0 && r.sim.length === 0 && r.err[0] === 0 && r.err[1] === true, 'ค16 ตัวตรวจในเกม 2,000 คู่และบอทประลองจำลอง 40 รอบ ไม่พบข้อผิด', [r.chk, r.sim, r.err]);
    ok(r.gone[0] === 'undefined', 'ค17 สูตรขั้นต่ำรอบ 125 ถูกลบออกแล้ว ไม่เหลือสูตรซ้อน', r.gone);
    await LIB.sleep(9000); const c2 = await A.ev("(()=>{const o=[];CHK.forEach(f=>{try{(f()||[]).forEach(m=>o.push(String(m)))}catch(e){o.push('พัง '+e.message)}});return o.filter(m=>/304|ประลองจำลอง|ต่อสู้ผู้เล่น|สู้ผู้เล่น/.test(m))})()");
    ok(c2.length === 0, 'ค18 ตัวตรวจเบื้องหลังของเกม (CHK) เรื่องการต่อสู้เงียบ', c2);
    const all = A.errs(), er = all.filter(m => !/ไม่มีไฟล์|ชี้ไฟล์ที่ไม่มี/.test(m)); ok(er.length === 0, 'ค19 ไม่มีข้อผิดพลาดในคอนโซล (ไม่นับรายงานไฟล์เสียงของเครื่องทดสอบ ' + (all.length - er.length) + ' บรรทัด ซึ่งเป็นเรื่องของชุดเสียง)', er.slice(0, 3));
    console.log('   คนของเท่ากัน [ขั้น ระดับของ ตีธรรมดา วิชาแรงสุด] ' + r.eq.filter(q => [9, 29, 49, 59].includes(q[0])).map(q => q.join(':')).join(' '));
  }
  try { await H.browser.close(); } catch (e) { } console.log(fail ? 'ตก ' + fail + ' ข้อ' : 'ผ่านครบ'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ตก พัง ' + (e && e.stack || e)); process.exit(1); });
