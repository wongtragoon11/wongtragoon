#!/usr/bin/env node
/* รอบ 304 ชุดล็อกสูตรพลังต่อสู้ (กฎ พลังห้ามมั่ว) ของทดสอบเท่านั้น
   ใช้: node --no-warnings tools/tests-r209/r304/t_pw304.js            ครบทุกข้อ (เปิดเกมจริงหนึ่งเครื่อง)
        node tools/tests-r209/r304/t_pw304.js --fast                  เฉพาะข้อที่ไม่ต้องเปิดเกม (ก ข) ใช้ในตัวเช็คเร็ว
   ก สูตรในเกมกับสูตรของเซิร์ฟเวอร์ได้เลขเท่ากันทุกตัว 20,000 ชุด และตารางเป็นชุดเดียวกัน
   ข สุ่มคู่ต่อสู้ 20,000 คู่: อัปแล้วต้องไม่อ่อนลง ไม่มีค่ากระโดด ทุกค่าเป็นตัวเลขจริง
   จ (รอบ 317) เลือดผู้เล่นใหญ่ขึ้นตามขั้น ตัวเลขที่โดนใหญ่เท่าพลังโจมตี แต่ผลทุกการต่อสู้ พลังรวม และยา เท่ากับค่าที่วัดจากเกมก่อนแก้ (ตารางล็อกในชุดนี้) เซฟเก่า ข้อความ ตัวกันตัวซ่อม
   ค ในเกมจริง เรียกฟังก์ชันจริงที่เกมใช้ตอนโดนตี (pvpDmgIn) กับตอนส่ง (pw304Out): คนเท่ากันสู้จบได้ กรณีที่เคยเพี้ยนทุกข้อ ตัวตรวจในเกมเงียบ ไม่มีข้อผิดพลาดคอนโซล */
'use strict';
process.env.IPO_PRIV = '1';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../..'), FAST = process.argv.includes('--fast');
let fail = 0; const ok = (c, t, x) => { if (c) console.log('ผ่าน ' + t); else { fail++; console.log('ตก ' + t + (x !== undefined ? ' : ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); } };
const src = fs.readFileSync(path.join(ROOT, 'src/game/combat-system.js'), 'utf8');
const mT = /\/\*PW304-TABLE-BEGIN\*\/const PWT304=\[([\s\S]*?)\];\/\*PW304-TABLE-END\*\//.exec(src), mC = /\/\*PW304-CORE-BEGIN\*\/const pw304Core=([\s\S]*?);\/\*PW304-CORE-END\*\//.exec(src);
if (!mT || !mC) { console.log('ตก ไม่พบตารางหรือสูตร PW304 ใน combat-system.js'); process.exit(1); }
const T = JSON.parse('[' + mT[1] + ']'), G = (new Function('return (' + mC[1] + ')'))()(T), PS = require(path.join(ROOT, 'server/src/power.js')), SV = PS.load();
// อ่านเลขย่อกลับเป็นตัวเลข เช่น 35.2 พันล้าน
const NW = { 'ล้าน': 1e6, 'พันล้าน': 1e9, 'ล้านล้าน': 1e12, 'พันล้านล้าน': 1e15, 'ล้านล้านล้าน': 1e18 }, num = t => { const m = /^(\d[\d,.]*)(?: ((?:พัน)?(?:ล้าน)+))?$/.exec(String(t).trim()); return m ? +m[1].replace(/,/g, '') * (m[2] ? NW[m[2]] : 1) : NaN; };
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
     const hit=(a,d,m)=>f(W.Out(a.atk,m||1,a.s),{s:a.s},{pw:1},{step:d.s,def:d.def,bf:1}),U=typeof hpU==='function'?hpU:()=>1,n=(a,d,m)=>{const v=hit(a,d,m);return v>=1?Math.ceil(d.hp*U(d.s)/v):-1},x=(p,k)=>Object.assign({},p,k);
     o.tab=JSON.stringify(W.T)===JSON.stringify(${JSON.stringify(T)});o.eq=[];o.eqx=[];for(const s of [0,5,9,10,19,20,29,30,39,40,49,50,59])for(const b of ['N','H','F','M']){const p=B(s,b);o.eq.push([s,b,n(p,p),n(p,p,W.T[s][4])]);o.eqx.push([s,b,p.hp*U(s)/hit(p,p),p.hp*U(s)/hit(p,p,W.T[s][4])])}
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
    // ---------- ง (รอบ 313 ส่วนที่ 3) อสูร บอส ฟาดวิญญาณ ใช้หลักเดียวกับสูตรกลาง ----------
    const g = await A.ev(`(()=>{const C=window.__BC125,W=window.__PW304,X=window.__PV184,o={},s0=S.step,T=W.T;try{
     const mk=k=>({k,z:'t313',x:S.x,y:S.y,hp:MD[k].hp,dead:0}),avg=(k,m)=>{const q=mk(k);let t=0;for(let i=0;i<60;i++){q.hp=MD[k].hp;t+=hitMon(q,{m:m||1,n:'ทดสอบ'},1)}return t/60};
     const old=(k,c)=>{const d=MD[k],p=C.ref(c.mr),raw=8*p.atk*p.m,h0=d.hp0||d.hp,d0=c.d0;return {p,raw,h0,d0}};
     /* ง1 ตีธรรมดาขั้นเดียวกัน เข้ากี่ส่วนของพลังโจมตี */
     o.rt=[];Object.keys(C.L).concat(Object.keys(C.LN)).forEach(k=>{const c=C.L[k]||C.LN[k];if(c.mr<30)return;S.step=c.mr;o.rt.push([k,Math.round(avg(k)/atk()*1000)/1000])});
     /* ง2 สู้บอสจริงด้วยวิชาจริงในเกม เลือกวิชาแรงสุดที่ลมปราณที่เหลือพอใช้ต่อครั้งที่เหลือ ตีวินาทีละ 8 ครั้ง ผู้เล่นอัปครบขั้นเดียวกัน (ปรับเลือดบอสตามพลังโจมตีของตัวทดสอบ) */
     const fight=(k,t9)=>{const c=C.L[k],st=c.mr,F=C.ref(st),q0=R[st][2]*(1+.09*(Math.min(4,Math.floor(st/10))+1));S.step=st;const L=Object.keys(SK).map(i=>[i,SK[i]]).filter(([i,x])=>x&&!x.sp&&!x.passive&&!x.buff&&!x.heal&&!(x.ct>0)&&(SKT[i]?+SKT[i].lv||0:0)<=st).map(([i,x])=>({c:qiCost(x),m:(+x.m||1)*(+x.multi||1)})).sort((a,b)=>b.m-a.m);
       const b=mk(k);b.hp=MD[k].hp*atk()/F.atk;let q=q0,n=0;while(b.hp>0&&n<80000){const lf=Math.max(8,(t9-n/8)*8),bg=(q+.002*q0*lf/8)/lf;const x=L.find(y=>y.c<=bg&&y.c<=q)||null;n++;q=Math.min(q0,q+.002*q0/8);if(!x)continue;q-=x.c;hitMon(b,{m:x.m,n:'ทดสอบ'},1)}return Math.round(n/8)};
     o.top=fight('nlb59',360);o.mid=['nlb30','nlb40','nlb50','sr5cb'].map(k=>[k,C.L[k].t2||360,fight(k,C.L[k].t2||360)]);
     /* ง3 อสูรทั่วไปล้มในจำนวนครั้งเท่าก่อนแก้ (คิดความเหนียวแบบเดิมซ้ำจากค่าตั้งต้น)  บอสไม่เหนียวน้อยกว่าเดิม */
     o.n3=[];Object.keys(C.LN).forEach(k=>{const c=C.LN[k],e=old(k,c),w=Math.max(0,Math.min(1,(c.mr-C.W0)/(C.W1-C.W0))),dT=Math.max(e.d0,100*C.TN*e.raw/e.h0-100),df=Math.max(e.d0,Math.round(Math.pow(100+e.d0,1-w)*Math.pow(100+dT,w)-100)),r=MD[k].hp/W.PW.thr(MD[k].def,c.mr)/(e.h0*(100+df)/100);if(!(Math.abs(r-1)<.02))o.n3.push([k,r])});o.nn=Object.keys(C.LN).length;
     o.b3=[];Object.keys(C.L).forEach(k=>{const c=C.L[k],e=old(k,c),r=MD[k].hp/W.PW.thr(MD[k].def,c.mr)/(c.tg*e.raw);if(!(r>.998))o.b3.push([k,r])});o.nb=Object.keys(C.L).length;
     /* ง4 บอสตีผู้เล่นอัปครบ และเต็มเพดาน เป็นส่วนของเลือด */
     o.hit=Object.keys(C.L).filter(k=>C.L[k].mr>=20).map(k=>{const c=C.L[k],m=X.calc(c.mr),f=C.ref(c.mr);const u=typeof hpU==='function'?hpU(c.mr):1;return [k,W.PW.hit(MD[k].atk*1.6,c.mr,c.mr,f.def,1,0)/f.hp/u,W.PW.hit(MD[k].atk*1.6,c.mr,c.mr,m.def,1,0)/m.hp/u]});
     /* ง5 อสูรที่มีชีวิตอยู่เลือดเต็มตามค่าใหม่ */
     o.live=[MS.filter(m=>!m.dead).length,MS.filter(m=>!m.dead&&!(m.hp<=MD[m.k].hp&&m.hp>0)).length,MS.filter(m=>!m.dead&&m.hp===MD[m.k].hp).length];
     /* ง6 ราชันโลกใบเล็กแกร่งกว่าบอสต้นแบบ */
     o.pw=null;const P9=window.__PW134&&window.__PW134.boss;if(P9&&P9.kind){const k=P9.kind(59),b=String(k).replace(/^pwboss_/,'');const c=C.L[b],e=old(b,c);o.pw=[k,MD[k].hp/MD[b].hp,MD[k].atk/MD[b].atk,MD[k].def/MD[b].def,MD[k].hp/W.PW.thr(MD[k].def,c.mr)/(10*c.tg*e.raw)];o.pwl=Object.keys(C.L).map(q=>[q,C.L[q].hk/C.L[q].hp]).filter(q=>!(q[1]>=1.999&&q[1]<=10.01))}
     o.pet=[(MD.nlb59.atkp||MD.nlb59.atk)===Math.max(MD.nlb59.atk0,Math.round(.022*C.ref(59).hp*(100+C.ref(59).def)/100/1.6))];
     o.ns=typeof nShort==='function'?[0,999999,1e6,999999999,35218456123,1e12,2.12e15,1.2e17,NaN].map(v=>nShort(v)):[];
     }catch(e){o.e=String(e&&e.stack||e).slice(0,300)}finally{S.step=s0}return o})()`);
    ok(!g.e && !g.__err, 'ง0 เรียกตัวตีอสูรจริงได้', g.e || g.__err);
    if (!g.e && !g.__err) {
      const rb = g.rt.filter(q => !(q[1] >= .5 && q[1] <= .75)); ok(g.rt.length > 80 && rb.length === 0, 'ง1 ตีธรรมดาใส่อสูรและบอสขั้นเดียวกัน เข้าราว 60 ส่วนร้อยของพลังโจมตีทุกตัว (' + g.rt.length + ' ชนิด เดิมบอสเข้า 1 ใน 888)', rb.slice(0, 5));
      ok(g.top >= 324 && g.top <= 432, 'ง2 คนอัปครบสู้บอสขั้นสูงสุดคนเดียวด้วยวิชาจริง ล้มใน ' + g.top + ' วินาที (เป้า 360)', g.top);
      ok(g.mid.every(q => q[2] >= q[1] * .9 && q[2] <= q[1] * 1.35), 'ง3 บอสขั้นอื่นล้มใกล้เป้า ' + g.mid.map(q => q.join(':')).join(' '), g.mid);
      ok(g.nn > 90 && g.n3.length === 0, 'ง4 อสูรทั่วไป ' + g.nn + ' ชนิดล้มในจำนวนครั้งเท่าก่อนแก้', g.n3.slice(0, 5)); ok(g.nb > 60 && g.b3.length === 0, 'ง5 บอส ' + g.nb + ' ตัวไม่มีตัวไหนเหนียวน้อยกว่าเดิม', g.b3.slice(0, 5));
      const h1 = g.hit.filter(q => !(q[1] >= .039 && q[1] <= .09)), h2 = g.hit.filter(q => !(q[2] >= .0005 && q[2] < q[1])); ok(h1.length === 0 && h2.length === 0, 'ง6 บอสตีคนอัปครบราว 4 ส่วนร้อย คนเต็มเพดานโดนน้อยกว่าแต่ไม่เป็นศูนย์ (เดิม 0.003 ส่วนร้อย)', [h1.slice(0, 3), h2.slice(0, 3)]);
      ok(g.live[0] > 5000 && g.live[1] === 0 && g.live[2] > g.live[0] * .99, 'ง7 อสูรที่มีชีวิตอยู่ ' + g.live[0] + ' ตัว เลือดปรับตามค่าใหม่ครบ', g.live);
      ok(!!g.pw && g.pw[1] >= 1.999 && Math.abs(g.pw[2] - 1) < .001 && g.pw[3] === 1 && g.pw[4] >= .998 && g.pw[4] < 1.02 && g.pwl.length === 0, 'ง8 ราชันโลกใบเล็กเหนียวเท่าก่อนแก้ทุกครั้งที่ตี และเหนียวกว่าบอสต้นแบบ 2 ถึง 10 เท่า (ตัวนี้ ' + (g.pw || [])[1].toFixed(2) + ' เท่า คนอัปครบราว ' + Math.round(g.top * (g.pw || [])[1] / 60) + ' นาที)', [g.pw, g.pwl.slice(0, 4)]); ok(g.pet[0], 'ง9 บอสตีสัตว์อสูรของผู้เล่นแรงเท่าเดิม');
      ok(g.ns.join('|') === '0|999999|1 ล้าน|999 ล้าน|35.2 พันล้าน|1 ล้านล้าน|2.12 พันล้านล้าน|120 พันล้านล้าน|0', 'ง10 อ่านเลขย่อถูกทุกหลัก', g.ns);
      // ง11 ถึง ง14 เล่นจริง: ยืนในทุ่ง กดปุ่มวิชาใส่อสูร กด F ถามเลือด ใช้ฟาดวิญญาณจากเมนู แล้วให้บอสตีตอนใส่เกราะหนาเท่าเต็มเพดาน
      const sp = await A.ev(`(()=>{const m=MS.find(q=>q&&!q.dead&&q.z==='re');if(!m)return 0;tele(m.home[0],m.home[1],'ทดสอบ');S.known.includes('qiblast')||S.known.push('qiblast');S.step=59;S.hp=mhp();S.qi=mqi();S.slots[0]='fist';S.dmgN=1;const z=zoneAt(S.x,S.y);MS.forEach(q=>{if(q.z===z.id&&!q.dead&&Math.hypot(q.x-S.x,q.y-S.y)<30){q.hp=0;q.dead=Date.now()+6e5}});spawn(z,'nlm59',S.x+1,S.y);const n=MS[MS.length-1];n.tmp=1;n.stun=Date.now()+6e5;target=n;window.__T313=n;mode='play';mn=null;return z.id})()`);
      const t1 = await A.mark(); await A.focus(); await A.press('1', 700); const y1 = (await A.says(t1)).filter(t => /^[\d.]+ (พัน)?(ล้าน)+$/.test(t)), d1 = await A.ev('(MD.nlm59.hp-window.__T313.hp)/atk()');
      ok(sp && y1.length >= 1 && d1 >= .5 && d1 <= .7, 'ง11 กดวิชาจริง ได้ยินตัวเลขย่อ ' + y1[0] + ' เท่ากับ ' + Math.round(d1 * 100) + ' ส่วนร้อยของพลังโจมตี', [sp, await A.says(t1), d1]);
      const t2 = await A.mark(); await A.press('f', 500); const y2 = (await A.says(t2)).find(t => / เลือด /.test(t)) || ''; ok(/ เลือด [\d.]+ (พัน)?(ล้าน)+ จาก [\d.]+ (พัน)?(ล้าน)+ \(\d+%\)/.test(y2), 'ง12 กด F บอกเลือดอสูรเป็นเลขย่อ', y2 || await A.says(t2));
      const h0 = await A.ev('(S.fbCd={},S.fbDone=S.fbDone||{},S.qi=mqi(),target=window.__T313,A.forbid(),window.__T313.hp)'), im = (await A.st()).items || [], ix = im.findIndex(t => /^ฟาดวิญญาณ/.test(t || '')); for (let i = 0; i < ix; i++) await A.press('ArrowDown', 90);
      const t3 = await A.mark(); await A.press('Enter', 250); for (let i = 0; i < 3 && (await A.st()).mode !== 'play'; i++) await A.press('Enter', 250); const d3 = await A.ev(`(${h0}-window.__T313.hp)/(4*atk())`), y3 = (await A.says(t3)).find(t => /^ฟาดวิญญาณ ใส่/.test(t)) || '';
      ok(ix >= 0 && d3 >= .5 && d3 <= .7 && y3.split(' เหลือ ').length === 2 && y3.split(' เหลือ ').every(t => /(ล้าน)$/.test(t)), 'ง13 ฟาดวิญญาณคิดป้องกันของเป้า เข้า ' + Math.round(d3 * 100) + ' ส่วนร้อยของสี่เท่าพลังโจมตี (เดิม 100)', [ix, d3, y3 || await A.says(t3)]);
      const b4 = await A.ev(`(()=>{const z=zoneAt(S.x,S.y);window.__T313.hp=0;window.__T313.dead=Date.now()+6e5;target=null;const L=Object.keys(I).filter(i=>I[i]&&I[i].u==='arm'&&I[i].def>0&&(+LV[i]||0)<=59).sort((a,b)=>I[b].def-I[a].def);S.arm=L[0];spawn(z,'nlb59',S.x+1,S.y);const b=MS[MS.length-1];b.tmp=1;window.__T313=b;S.hp=mhp();const h=mhp();return {arm:I[S.arm].n,def:defn(),x:window.__PW304.PW.hit(MD.nlb59.atk,59,59,defn(),1,0)/h,hp:h}})()`), t4 = await A.mark(); let hs = [];
      for (let i = 0; i < 80 && hs.length < 2; i++) { await LIB.sleep(300); await A.ev('(S.hp=mhp(),S.fear=0,1)'); hs = (await A.says(t4)).map(t => / (\d[\d.]*(?: (?:พัน)?(?:ล้าน)+)?) เหลือ \d[\d.]*(?: (?:พัน)?(?:ล้าน)+)?$/.exec(t)).filter(Boolean).map(m => num(m[1]) / b4.hp).filter(v => v > 1e-6); }
      const y4 = await A.says(t4); await A.ev('(S.arm=null,window.__T313.hp=0,window.__T313.dead=Date.now()+6e5,S.hp=mhp(),1)'); /* ไม่ลดขั้นกลับ: ลดขั้นแล้วตัวตรวจเซฟกับของร้านฟ้องถูกต้องว่าขั้นถอย */
      ok(hs.length >= 2 && hs.every(v => v >= b4.x * .75 && v <= b4.x * 2.6 && v <= .2501), 'ง14 บอสตีจริงตอนใส่ ' + b4.arm + ' เข้า ' + hs.map(v => (v * 100).toFixed(1)).join(' ') + ' ส่วนร้อยของเลือด ตรงกับสูตรกลาง ' + (b4.x * 100).toFixed(1), [b4, hs, y4.slice(0, 8)]);
      // ง15 แกล้งทำพัง: เลือดบอสกับเลือดอสูรถูกเปลี่ยนกลับ ทีละอย่าง ตัวตรวจฟ้อง ตัวซ่อมตั้งคืน แล้วเงียบ
      const br = await A.ev(`(()=>{const f=k=>{const o=[];CHK.forEach(x=>{try{o.push(...x())}catch(e){}});return o.map(String).filter(t=>t.indexOf(k)>=0).length>0},one=(k,v,id)=>{const a=MD[k].hp;MD[k].hp=v;const n1=f(k),fx=[];(window.__R5FXH||[]).forEach(x=>{try{x(fx)}catch(e){}});return [n1,fx.some(x=>x[0]===id),f(k),MD[k].hp===a]};const m=MS.find(q=>q&&!q.dead&&q.z==='re'),fr=()=>{const fx=[];(window.__R5FXH||[]).forEach(x=>{try{x(fx)}catch(e){}});return fx.map(x=>x[0])},g=k=>f(k);m.hp=1e30;const a1=g('รอบ 313: อสูรเลือดเกิน'),a2=fr().includes('mb313'),a3=g('รอบ 313: อสูรเลือดเกิน');window.__MB313.up=0;const G0=window.__GOPEN.r313;delete window.__GOPEN.r313;const b1=g('รอบ 313: คู่มือหาย'),b2=fr().includes('mb_guide'),b3=g('รอบ 313');return [one('nlb59',MD.nlb59.hp0,'bc313'),one('nlm59',1,'mn171'),[a1,a2,a3,m.hp===MD[m.k].hp],[NEWS.some(n=>n&&n.gd==='r313')&&typeof G0==='function',b1,b2,b3]]})()`);
      ok(JSON.stringify(br) === '[[true,true,false,true],[true,true,false,true],[true,true,false,true],[true,true,true,false]]', 'ง15 เลือดบอสและอสูรถูกเปลี่ยนกลับ อสูรเลือดเกิน คู่มือหาย ตัวตรวจฟ้อง ตัวซ่อมตั้งคืน แล้วเงียบ', br);
    }

    // ---------- จ (รอบ 317 ส่วนที่ 2) เลือดผู้เล่นใหญ่ขึ้นตามขั้น ผลทุกอย่างเท่าเดิม ----------
    // วัดจากเกมก่อนแก้ (ipo-build 1798172207559): จำนวนครั้งที่ล้ม [ตีธรรมดา วิชาแรงสุด] ของ N H F M ทีละขั้น / พลังรวมและเลือดสูงสุดก่อนคูณ / ส่วนของเลือดที่อสูรและบอสตีหนึ่งครั้ง (ไม่สุ่ม) / ลูกหลงทัณฑ์
    const B0 = {"0":[20,5,25.2,6.19,33.63,8.3,6.06,1.51],"5":[19.74,5,25.0,6.25,33.28,8.33,4.52,1.13],"9":[21.15,5.29,26.43,6.6,35.2,8.8,5.27,1.32],"10":[22.44,5.6,28.0,7.0,37.33,9.34,4.61,1.15],"19":[35.13,8.78,33.12,8.28,33.3,8.32,11.59,2.9],"20":[36.27,9.07,33.65,8.41,33.3,8.32,13.81,3.45],"29":[67.13,16.79,45.78,11.45,33.3,8.32,26.09,6.52],"30":[67.64,16.91,45.95,11.49,33.3,8.32,22.79,5.7],"39":[130.32,32.58,63.78,15.95,33.3,8.32,38.19,9.55],"40":[130.32,32.58,64.21,16.05,33.75,8.44,31.14,7.79],"49":[142.07,35.52,66.6,16.65,33.3,8.32,29.81,7.45],"50":[142.07,35.52,66.6,16.65,33.3,8.32,89.32,22.33],"59":[142.07,35.52,66.6,16.65,33.3,8.32,36.7,9.17]},
      P0 = [[0,33,100],[5,248,750],[10,1067,3500],[20,31105,104000],[30,870677,2912000],[40,24378677,81536000],[50,682602677,2283008000],[59,2389109343,7990528000]],
      M0 = [["nlm03",9,1,0.0809091],["leo",10,1,0.1645714],["nlb11",17,0,0.1559606],["sr2cm",21,0,0.1317075],["sr2bb",21,0,0.02212],["nlm17",23,0,0.1160291],["nlb20",26,0,0.0998498],["nlm24",30,1,0.0222837],["sr3bb",31,0,0.0125289],["nlm29",35,1,0.0295181],["sr4cm",41,1,0.0506249],["nlb37",43,0,0.0077208],["nlm44",50,1,0.1147528],["sr5bb",51,0,0.0078244],["nlb52",58,0,0.0544612],["nlb57",59,0,0.16547],["nlb58",59,1,0.1615578]],
      Q0 = [["19",19,1.140385],["29",24,1.387492],["39",44,0.028776],["50",50,0.021432],["51",46,0.260324],["54",54,0.012282],["58",58,0.007038]];
    const e = await A.ev(`(()=>{const o={},U=typeof hpU==='function'?hpU:()=>1,C=window.__BC125,X=window.__PV184,W=window.__PW304,f=window.__PVP161.pvpDmgIn,s0=S.step,a0=S.arm,rr=Math.random,sy=say,mp=HOOK.mpAct,iv=S.inv,rm=remN,ch=(a,b)=>Math.abs(a-b);try{
     o.per=[];for(let st=0;st<R.length;st++){const F=C.ref(st),v=f(W.Out(F.atk,1,st),{s:st},{pw:1},{step:st,def:W.T[st][1],bf:1});o.per.push(v/F.atk)}
     Math.random=()=>.5;say=function(){};HOOK.mpAct=null;
     o.pow=${JSON.stringify(P0)}.map(q=>{S.step=q[0];S.arm=null;return [q[0],window.__MYPW(),mhp()/U(q[0]),mhp()]});
     const zz=(zoneAt(S.x,S.y)||{}).id,AL=Object.keys(I).filter(i=>I[i]&&I[i].u==='arm'&&I[i].def>0);
     o.mon=${JSON.stringify(M0)}.map(q=>{S.step=q[1];S.arm=q[2]?AL.filter(i=>(+LV[i]||0)<=q[1]).sort((a,b)=>I[b].def-I[a].def)[0]:null;const m={k:q[0],x:S.x+1,y:S.y,hp:1e9,z:zz,at:0,asj:0,ag:1,ai:{st:'chase'}},big=mhp()*1000;S.hp=big;monAttack(m,Date.now());const v=(big-S.hp)/mhp();S.hp=mhp();return [q[0],v]});S.arm=null;
     o.trib=${JSON.stringify(Q0)}.map(q=>{const T=TRIB[q[0]];S.step=q[1];const big=mhp()*1000;S.hp=big;const r=tribApply({x:S.x+2,y:S.y,r:T.r,f:.3,mh:Math.min(4e8,Math.round(C.ref(+q[0]).hp*U(+q[0]))),n:'ทดสอบ',k:T.n},false);S.hp=mhp();return [q[0],r.hurt/mhp()]});
     /* ยาทุกชนิด ทุกขั้น: กินหนึ่งเม็ดฟื้นเป็นส่วนของเลือดสูงสุดเท่ากับ ค่าในตารางส่วนเลือดก่อนคูณ และเลขในชื่อตรงกับที่ฟื้นจริง */
     remN=(i,n)=>{S.inv=[];return n};/* ของจำลองในข้อนี้ไม่ลงสมุดของ */const H=Object.keys(I).filter(i=>I[i].u==='hp');o.nh=H.length;o.pill=[];o.nm=[];for(const st of [0,10,20,30,44,59]){S.step=st;if(typeof hpNames==='function')hpNames();const mx=mhp(),m0=mx/U(st);for(const i of H){S.hp=1;S.inv=[{id:i,q:1}];const lv=LV[i];LV[i]=0;consumeN(i,1);LV[i]=lv;const g=S.hp-1,w=Math.min(mx-1,I[i].v*U(st));if(ch(g,w)>Math.max(1.5,w*.006))o.pill.push([st,i,g,w]);const n=/ฟื้นเลือด ([\\d,.]+(?: (?:พัน)?(?:ล้าน)+)?)\\)/.exec(I[i].n);if(n)o.nm.push([st,i,n[1],Math.round(+(I[i].v*U(st)).toPrecision(3))])}}
     S.inv=iv;S.step=s0;if(typeof hpNames==='function')hpNames();
     }catch(x){o.e=String(x&&x.stack||x).slice(0,400)}finally{remN=rm;Math.random=rr;say=sy;HOOK.mpAct=mp;S.inv=iv;S.step=s0;S.arm=a0;S.hp=mhp();mode='play';mn=null}return o})()`);
    ok(!e.e && !e.__err, 'จ0 วัดค่ารอบ 317 ในเกมจริงได้', e.e || e.__err);
    if (!e.e && !e.__err) {
      const bn = []; for (const st of Object.keys(B0)) { const q = r.eqx.filter(x => String(x[0]) === st); q.forEach((x, i) => [2, 3].forEach((k, j) => { const w = B0[st][i * 2 + j]; if (Math.abs(x[k] / w - 1) > (+st < 9 ? .03 : .006)) bn.push([st, x[1], w, x[k]]); })); } ok(r.eqx.length === 52 && bn.length === 0, 'จ1 จำนวนครั้งที่ล้มเท่ากับก่อนแก้ทุกขั้นทุกระดับของ (52 คู่ ตีธรรมดาและวิชาแรงสุด)', bn.slice(0, 6));
      ok(e.per.length === 60 && e.per.every(v => v >= .59 && v <= .61), 'จ2 ตัวเลขที่โดนใหญ่เท่าพลังโจมตี: คนอัปครบขั้นเดียวกันตีธรรมดา เข้า 60 ส่วนร้อยของพลังโจมตีครบ 60 ขั้น (เดิมขั้นสูงสุดเข้า 2.5)', [Math.min(...e.per), Math.max(...e.per)]);
      ok(e.pow.every((q, i) => q[1] === P0[i][1] && Math.abs(q[2] / P0[i][2] - 1) < .005 && q[3] >= P0[i][2] * 1.99), 'จ3 พลังรวมเท่าเดิมทุกขั้น เลือดสูงสุดใหญ่ขึ้น 2 ถึง 24 เท่า', e.pow);
      const bm = e.mon.filter((q, i) => Math.abs(q[1] - M0[i][3]) > Math.max(.0012, M0[i][3] * .01)); ok(e.mon.length === M0.length && bm.length === 0, 'จ4 อสูรและบอส ' + M0.length + ' ชนิดตีผู้เล่นเสียเลือดเป็นส่วนเท่าเดิม', bm);
      const bt = e.trib.filter((q, i) => Math.abs(q[1] / Q0[i][2] - 1) > .01); ok(bt.length === 0, 'จ5 สายฟ้าลูกหลงจากทัณฑ์ของคนอื่นแรงเท่าเดิม', [bt, Q0]);
      ok(e.nh >= 40 && e.pill.length === 0, 'จ6 ยาและอาหารฟื้นเลือด ' + e.nh + ' ชนิด กินแล้วฟื้นเป็นส่วนของเลือดสูงสุดเท่าเดิมทั้ง 6 ขั้นที่ลอง', e.pill.slice(0, 6));
      const bw = e.nm.filter(q => { const v = num(q[2]); return !(v <= q[3] + .5 && v >= q[3] * .989 - 1); }); ok(e.nm.length > 150 && bw.length === 0, 'จ7 ตัวเลขในชื่อยาตรงกับที่ฟื้นได้จริงตามขั้นของคนกิน', bw.slice(0, 6));
      // จ8 ถึง จ12 แบบผู้เล่นจริง: ปุ่มถามเลือด กินยาจากกระเป๋า ข้อความโดนผู้เล่นตี และอ่านข้อมูลตัวเอง
      const S8 = /^(\d[\d.]*(?: (?:พัน)?(?:ล้าน)+)?)$/, hp8 = await A.ev("(()=>{S.hp=mhp()*.5;S.qi=mqi();itx('gm',()=>add('nlhp5',3));mode='play';mn=null;hpNames();return [S.hp,mhp(),hpv(I.nlhp5),I.nlhp5.n]})()"), k8 = await A.ev("Object.keys(KEYS).find(k=>KEYS[k]==='hp')"); await A.focus();
      const t8 = await A.mark(); await A.ev('(A.hp(),1)'); await LIB.sleep(300); const y8 = (await A.says(t8)).find(t => /^พลังชีวิต /.test(t)) || '', m8 = /^พลังชีวิต (.+?) จาก (.+?) ลมปราณ /.exec(y8); ok(!!k8 && !!m8 && S8.test(m8[1]) && S8.test(m8[2]) && Math.abs(num(m8[2]) / hp8[1] - 1) < .011 && Math.abs(num(m8[1]) / hp8[0] - 1) < .03, 'จ8 ถามเลือดตัวเอง อ่านเลขย่อ ' + y8.slice(0, 60), [y8, hp8]);
      const t9 = await A.mark(); await A.ev("(useItem('nlhp5'),1)"); await LIB.sleep(400); if ((await A.st()).mode !== 'play') { const it = (await A.st()).items || [], j = it.findIndex(t => /^1 /.test(t || '')); for (let i = 0; i < j; i++) await A.press('ArrowDown', 90); await A.press('Enter', 400); } const h9 = await A.ev('S.hp'), y9 = (await A.says(t9)).find(t => / เลือด .* จาก /.test(t)) || ''; await A.press('Escape', 200); await A.press('Escape', 200);
      ok(Math.abs((h9 - hp8[0]) / hp8[2] - 1) < .06 && /โอสถโลหิตวิหคชาด/.test(hp8[3]) && Math.abs(num((/ฟื้นเลือด ([^)]+)\)/.exec(hp8[3]) || [])[1]) / hp8[2] - 1) < .011 && y9.split(' จาก ').length === 2 && y9.split(' จาก ').every(t => /ล้าน/.test(t)), 'จ9 กินโอสถจากกระเป๋า ได้เลือดเท่าที่ชื่อบอก ' + hp8[3], [h9 - hp8[0], hp8, y9]);
      const ts = await A.ev('Date.now()'); for (const c of ["say('3 โจมตีเจ้า 19199689851 เหลือ 620123456789 จาก 639321456789',1)", "say('1 โจมตี 2 19199689852 เลือดเหลือ 40 เปอร์เซ็นต์',1)", "window.__LOGSWAP161('29199689853','4 โจมตี 5 29199689853 เลือดเหลือ 30 เปอร์เซ็นต์');say('29199689853',1,1)", "say('Doc ใช้วิชารักษาให้เจ้า ฟื้นเลือด 159,830,364,197 เหลือ 80 เปอร์เซ็นต์',1)", "say('รหัส 1234567890123',1)"]) { await A.ev(`(()=>{${c};return 1})()`); await LIB.sleep(900); }
      let y10 = ''; for (let i = 0; i < 24 && !/1234567890123/.test(y10); i++) { await LIB.sleep(300); y10 = (await A.ev(`window.__SPK.filter(x=>x[0]>=${ts}).map(x=>x[2])`)).join(' | '); } /* ช่องที่โปรแกรมอ่านจออ่านจริง ข้อความเข้าคิวได้ถึง 2.5 วินาที */
      const lg = await A.ev("(()=>{const t=document.body.textContent;return ['19199689851','620123456789','19199689852','29199689853','159,830,364,197'].filter(k=>t.indexOf(k)>=0).concat(/4 โจมตี 5 29\.1 (พัน)/.test(t)?[]:['ไม่พบในบันทึก'])})()"); /* อ่านจากช่องที่โปรแกรมอ่านจออ่านจริง และจากบันทึกข้อความ */
      const z10 = y10.replace(/(\d[\d.]*) พันล้าน/g, '$1e9'); ok(/3 โจมตีเจ้า 19\.1e9 เหลือ 620e9 จาก 639e9/.test(z10) && /1 โจมตี 2 19\.1e9 เลือดเหลือ 40 เปอร์เซ็นต์/.test(z10) && /29\.1e9/.test(z10) && /ฟื้นเลือด 159e9 เหลือ 80 เปอร์เซ็นต์/.test(z10) && /รหัส 1234567890123/.test(z10) && !/\d{10}/.test(z10.replace('1234567890123', '')) && lg.length === 0, 'จ10 ข้อความสู้ผู้เล่นและเพื่อนรักษาอ่านเลขย่อ บันทึกข้อความก็ย่อ ข้อความอื่นไม่ถูกแตะ', [y10, lg]);
      // จ11 เซฟเก่า: เลือดหน่วยเดิมถูกคูณครั้งเดียว โหลดซ้ำไม่คูณอีก เซฟที่เกมรุ่นเก่าเขียนทับ (hq ไม่ตาม hp) คูณให้ถูก
      const sv = await A.ev("(()=>{const o=JSON.parse(JSON.stringify(Object.assign({},S)));return [o.hq===o.hp&&o.hp===S.hp,Object.keys(o).filter(k=>k==='hq').length,window.__HPS317]})()"), again = async (old, hq) => { const nE = A.errors.length; await A.ev(`(()=>{const p=${old};S.hp=p?mhp0()*.4:mhp()*.4;if(p){delete S.hq;${hq}}save();window.__DUP=1;return 1})()`); await A.reload(); /* ก่อนโหลดใหม่ ตัวตรวจทุก 4 วินาทีของเกมมาเจอเครื่องหมายที่ข้อนี้แกล้งลบได้ ฟ้องถูกต้องแล้ว ไม่นับเป็นข้อผิดพลาดของข้อ ค19 (B317-03) */ A.errors.push(...A.errors.splice(nE).filter(e => !/รอบ 317: เครื่องหมายหน่วยเลือด|แท็บนี้ถูกแทนที่แต่เกมยังไม่หยุด/.test(e))); LIB.wrap(A); await LIB.sleep(4500); const g = await A.ev('[S.hp/mhp(),window.__HPS317.cv,S.hq===S.hp,S.step]'); await A.play(); return g; };
      const g1 = await again(1, ''), g2 = await again(0, ''), g3 = await again(1, 'S.hq=mhp()'); ok(sv[0] && sv[1] === 1 && sv[2].err === 0 && [g1, g2, g3].every(g => g[0] >= .39 && g[0] < .5 && g[2] === true) && g1[1] === 1 && g2[1] === 0 && g3[1] === 1, 'จ11 เซฟเก่าเลือดเหลือ 40 ส่วนร้อย โหลดแล้วยังเหลือเท่าเดิม โหลดซ้ำไม่คูณอีก เซฟที่เกมรุ่นเก่าเขียนทับก็ถูก', [sv, g1, g2, g3]);
      // จ13 บัตรผู้เล่นที่ส่งขึ้นเซิร์ฟเวอร์: เลือดยังเป็นหน่วยก่อนคูณ (เกมรุ่นเก่าและผู้ตรวจบนเซิร์ฟเวอร์ใช้หน่วยนี้) คนที่กดดูได้ยินเลขจริง
      const cd = await A.ev("(()=>{const s0=S.step,h0=S.hp,o=[];try{for(const st of [0,1,10,20,44,59]){S.step=st;S.hp=mhp();const c=selfCard(),full=cardHpT(c)==='เลือด '+nShort(mhp(),1)+' จาก '+nShort(mhp(),1)+' (100 เปอร์เซ็นต์)',L=cardLines(c,1).map(x=>x.t);S.hp=mhp()*.4;const h=selfCard();S.hp=.3;const lo=selfCard().hp;S.hp=0;const d=selfCard().hp;o.push([st,c.mh===mhp0()&&c.hp===c.mh&&c.mh<=window.__PV184.calc(st).hp,full&&L.includes(cardHpT(c)),Math.abs(h.hp/h.mh-.4)<.02,lo===1,d===0])}}catch(e){o.push([String(e)])}S.step=s0;S.hp=h0;return o})()");
      ok(cd.length === 6 && cd.every(q => q.length === 6 && q.slice(1).every(v => v === true)), 'จ13 บัตรผู้เล่นส่งเลือดหน่วยเดิมทุกขั้น คนกดดูได้ยินเลขจริงที่คูณแล้ว', cd);
      // จ12 แกล้งทำพัง: เครื่องหมายหน่วยเลือดหาย เลขในชื่อยาเพี้ยน คู่มือหาย ตัวตรวจฟ้อง ตัวซ่อมคืน แล้วเงียบ
      await LIB.sleep(9500); const bq = await A.ev("(()=>{const f=k=>{const o=[];CHK.forEach(x=>{try{o.push(...x())}catch(e){}});return o.map(String).some(t=>t.indexOf(k)>=0)},fr=()=>{const fx=[];(window.__R5FXH||[]).forEach(x=>{try{x(fx)}catch(e){}});return fx.map(x=>x[0])},one=(b,k,id)=>{b();return [f(k),fr().some(x=>id.test(x)),f(k)]};hpNames();window.__HP317.up=0;return [f('รอบ 317'),one(()=>{delete S.hq},'รอบ 317: เครื่องหมายหน่วยเลือด',/^hq317$/),one(()=>{I.pill_hp5.n='โอสถคืนชีพบรรพกาล (ฟื้นเลือด 7)'},'รอบ 317: ตัวเลขในชื่อยา',/^(hpn317|nm288_pill_hp5)$/),one(()=>{delete window.__GOPEN.r317},'รอบ 317: คู่มือหาย',/^hp_guide$/),NEWS.some(n=>n&&n.gd==='r317'),window.__HP317.hqOk()]})()");
      ok(JSON.stringify(bq) === '[false,[true,true,false],[true,true,false],[true,true,false],true,true]', 'จ12 ตัวกันตัวซ่อมรอบ 317: ฟ้อง ซ่อม แล้วเงียบ ครบสามเรื่อง และมีข่าวกับคู่มือ', bq);
    }
    await LIB.sleep(9000); const c2 = await A.ev("(()=>{const o=[];CHK.forEach(f=>{try{(f()||[]).forEach(m=>o.push(String(m)))}catch(e){o.push('พัง '+e.message)}});return o.filter(m=>/304|313|317|ประลองจำลอง|ต่อสู้ผู้เล่น|สู้ผู้เล่น|รอบ 125 บอส|รอบ 168 บอส|รอบ 171 อสูร|ราชัน/.test(m))})()");
    ok(c2.length === 0, 'ค18 ตัวตรวจเบื้องหลังของเกม (CHK) เรื่องการต่อสู้เงียบ', c2);
    const all = A.errs(), er = all.filter(m => !/ไม่มีไฟล์|ชี้ไฟล์ที่ไม่มี/.test(m)); ok(er.length === 0, 'ค19 ไม่มีข้อผิดพลาดในคอนโซล (ไม่นับรายงานไฟล์เสียงของเครื่องทดสอบ ' + (all.length - er.length) + ' บรรทัด ซึ่งเป็นเรื่องของชุดเสียง)', er.slice(0, 3));
    console.log('   คนของเท่ากัน [ขั้น ระดับของ ตีธรรมดา วิชาแรงสุด] ' + r.eq.filter(q => [9, 29, 49, 59].includes(q[0])).map(q => q.join(':')).join(' '));
  }
  try { await H.browser.close(); } catch (e) { } console.log(fail ? 'ตก ' + fail + ' ข้อ' : 'ผ่านครบ'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ตก พัง ' + (e && e.stack || e)); process.exit(1); });
