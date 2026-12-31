'use strict';
// ชุดทดสอบรอบ 374 (ช่วยรอบ 368 ผู้บงการสั่ง 1 ม.ค. 2570 02:27) เมืองที่สุ่มสร้างใหม่ รถไม่ซ้อนกัน และแอปงานขับรถไม่ทำหน้าเกมค้าง
// ก เมืองสุ่ม 24 แบบ ถนน 2 ถึง 4 ช่อง ปลายตัน หักมุม ตัดกัน รถในจราจรไม่ซ้อน ไม่ค้าง ไม่หลุดถนน
// ข หางานไม่ค้างหน้าเกม (B374-01) ที่หมายไม่ใช่คน (B374-02) ทุกจุดใกล้ช่องทางรถ (B374-03) ข้อความปุ่ม T ไม่เกิน 200 ตัวอักษร (B374-06)
// ค เปลี่ยนขั้นของงานแล้วตัวกันคนประจำจุดไม่ฟ้องเท็จ (B374-04) ไม่พูดชื่อย่านซ้ำ (B374-05)   ง ตัวกันเงียบ ไม่มีคำเสีย
// ใช้: node --no-warnings tools/tests-r209/r374/t_job374.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { T, done } = require('../r201/lib'), { boot, hear, rules, chk, setv, tx, tp, sleep, badSay } = require('../r218/lib218');
const ZN = 'ย่านแสงตะวัน', CR = 'window.__MW.sys.car', PH = 'window.__MW.sys.phone', J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_job374.js ไฟล์เกม'); process.exit(2); }
  const { H, X } = await boot(file, [['คนส่งของสามเจ็ดสี่', 't374a@test.x']]), A = X[0], say = [];
  // ---------- ก ----------
  const bad = []; let cars = 0, lanes = 0;
  for (let i = 0; i < 24; i++) {
    const r = await A.ev(`(()=>{let s=${i}*7919+13;const rn=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff},ri=(a,b)=>a+Math.floor(rn()*(b-a+1)),D=window.__MW.sys.dist,C=window.__MW.sys.city,F=window.__MW.sys.traffic,id='mkf${i}',w=[400,500,650,800][ri(0,3)],X0=30000,Y0=72000,m=16,L=[],nR=ri(1,7);
      D.mzAdd({id,n:'เมืองสุ่ม${i}',x0:X0,y0:Y0,w,sf:'m5grass'});
      for(let t=0;t<40&&L.length<nR;t++){const lane=rn()<.4?4:2,np=ri(2,5);let x=ri(m,w-m),y=ri(m,w-m),d=ri(0,1);const p=[[X0+x,Y0+y]];for(let k=1;k<np;k++){let q=0,ok=0;for(let a=0;a<12&&!ok;a++){q=(d?x:y)+ri(20,w-40)*(rn()<.5?-1:1);if(q>=m&&q<=w-m)ok=1}if(!ok)break;if(d)x=q;else y=q;p.push([X0+x,Y0+y]);d=1-d}if(p.length<2||D.rdFit(id,p,lane))continue;L.push({id:'r'+L.length,n:'สุ่ม'+L.length,L:lane,P:p})}
      try{D.rdSet(id,L);const G=C.rgZ(id),v=C.zBad(id).slice(0,3);let mx=0;if(!G)v.push('ไม่มีกราฟถนน');else for(const h of [0,5,11]){const r=F.dryZ(id,Date.UTC(2027,0,4,10,30)+h*3600e3,150);mx=Math.max(mx,r.max);if(r.bad||r.overlap||r.stuck)v.push([h,'ผิดที่ '+r.bad,'ซ้อน '+r.overlap,'ค้าง '+r.stuck])}return {v,mx,n:G?G.n:0}}finally{D.mzDel(id)}})()`);
    if (!r || r.__err) { bad.push([i, r]); continue; } cars += r.mx; lanes += r.n; if (r.v.length || !r.mx) bad.push([i, r.v, r.mx]);
  }
  T('ก1 เมืองสุ่ม 24 แบบ รถวิ่งได้ทุกเมือง ไม่ซ้อนกัน ไม่ค้าง ไม่หลุดถนน', !bad.length && cars > 200 && lanes > 100, { bad: bad.slice(0, 4), cars, lanes });
  // ---------- ข ----------
  await tp(A, 300, 326); await sleep(300); await setv(A, 'cash', 60000); await tx(A, 'd.hun=900;d.thi=900;d.ene=900;d.crT=0;d.crE=0');
  await A.ev(`(${CR}.rent(${CR}.CT.findIndex(t=>t.k==='spt')),1)`); await sleep(1000);
  const put = (x, y, h) => A.ev(`(()=>{const C=${CR}.C;posAllow();C.x=${x};C.y=${y};C.h=${h};C.on=1;C.v=0;C.th=0;C.auto=0;C.has=1;C.ld=1;C.tr=[[${x},${y},${h}]];S.x=${x};S.y=${y};S.f=${h};posNote();walk=false;mode='play';mn=null;return 1})()`);
  await put(12300, 40293, 2); await sleep(2500);
  const pk = await A.ev(`(()=>{const c=${CR},P=${PH},D=window.__MW.sys.dist,r0=c.rte,o={n:0,far:0,rte:0,max:0,bad:[],off:[],per:[],pts:{}};c.rte=function(){o.rte++;return r0.apply(this,arguments)};try{for(let i=0;i<60;i++){P.DV.far=i%2;const t=performance.now(),j=P.dvPick();o.max=Math.max(o.max,Math.round(performance.now()-t));if(!j)continue;o.n++;const z=window.__MW.zone(j.d.x,j.d.y).id;if(z!=='mw1')o.far++;if(/undefined|NaN|null/.test(JSON.stringify(j))||!j.pl||!j.dl||!j.pn||!j.rn||!(j.fare>0)||!(j.m>0))o.bad.push(j)}}finally{c.rte=r0;P.DV.far=-1}
    ['mw1','mw2','mw3','mw4'].forEach(id=>{const L=P.dvPts(id);o.pts[id]=L.length;L.forEach(w=>{if(!P.dvNr||!P.dvNr(id,w))o.off.push(w.n);if(w.cz||/กด Enter คุย/.test(w.n))o.per.push(w.n)})});return o})()`);
  T('ข1 หางาน 60 ครั้งได้งานทุกครั้ง ไม่เรียกตัวหาทางของรถเลย หน้าเกมไม่ค้าง', pk.n === 60 && pk.far === 30 && pk.rte === 0 && pk.max < 250 && !pk.bad.length, pk);
  T('ข2 จุดรับส่งทุกจุดของทุกเมืองจอดบนถนนแล้วรับส่งได้ เป็นสถานที่ ไม่ใช่คน', !pk.off.length && !pk.per.length && Object.values(pk.pts).every(n => n >= 6), [pk.pts, pk.off.slice(0, 5), pk.per.slice(0, 5)]);
  const len = {}; for (const [id, x, y] of [['mw1', 12300, 40288], ['mw2', 12900, 40288]]) { await put(x, y, 2); await sleep(2500); len[id] = await A.ev(`(()=>{const F=window.__MW.sys.traffic,W0=F.map();let m=0,t='';for(let i=0;i<W0.N;i+=6)for(const y of [288,297,306]){const q=F.cross(W0.X0+i,W0.Y0+y).txt;if(q.length>m){m=q.length;t=q}}return [m,t,F.n()]})()`); }
  T('ข3 กด T ที่ไหนบนถนนเลียบเมือง ข้อความไม่เกิน 200 ตัวอักษร', len.mw1[0] > 60 && len.mw1[0] <= 200 && len.mw2[0] > 60 && len.mw2[0] <= 200, len);
  // ---------- ค ----------
  await put(12300, 40293, 2); await sleep(2500);
  const y1 = await hear(A, async () => {
    const r = await A.ev(`(()=>{const P=${PH},D=P.DV,C=${CR}.C,now=Date.now(),b=[];C.eng=1;P.dvClr();D.on=1;D.next=now+9e5;D.acc={j:{id:374,kd:'parcel',k:'spt',pn:'คุณแอน',rn:'คุณบี',np:1,g:'ซองเอกสารด่วน',p:{x:12310,y:40290,n:'จุดรับทดสอบ'},d:{x:12901,y:40040,n:'สุดถนนแสงตะวัน'},pl:'จุดรับทดสอบ',dl:'สุดถนนแสงตะวัน ย่านแสงตะวัน',m:600,fare:60},ph:'pick',by:now+3e5};
      const g=t=>{P.dvTick(t);const q=window.__MW.run('all').map(r=>r.id).filter(i=>/^ph_/.test(i));if(q.length)b.push([D.acc?D.acc.ph:'-',q])},who=()=>W.filter(w=>w.dvn).map(w=>w.n.split(' ')[0]).join();const o={};g(now);o.a=who();g(now+20000);g(now+40000);o.ph=D.acc&&D.acc.ph;o.b=who();P.dvEnd();o.c=who();const q=window.__MW.run('all').map(r=>r.id).filter(i=>/^ph_/.test(i));if(q.length)b.push(['ยกเลิก',q]);o.bad=b;return o})()`); say.push(r); }, 3500);
  const c = say.pop();
  T('ค1 คนที่จุดเปลี่ยนตามขั้นของงานทันที ยกเลิกแล้วหายทันที ตัวกันไม่ฟ้องเท็จ', c && c.a === 'คุณแอน' && c.ph === 'ride' && c.b === 'คุณบี' && c.c === '' && c.bad.length === 0, c);
  T('ค2 บอกที่หมายเมืองอื่นโดยไม่พูดชื่อย่านซ้ำ', y1.some(t => t.startsWith('ไปส่ง') && t.split(ZN).length === 2) && !y1.some(t => t.split(ZN).length > 2), y1.slice(-6));
  // ---------- ง ----------
  await A.ev(`(${PH}.dvClr(),1)`); await sleep(1500);
  const ru = await rules(A), ck = await chk(A); T('ง1 ตัวกันเงียบ ไม่มีข้อผิดพลาด ไม่มีคำเสีย', !ru.bad.length && !ck.length && !badSay(y1).length, [ru, ck, badSay(y1)]);
  await H.close(); done('รอบ 374 เมืองสุ่มกับแอปงานขับรถ');
})().catch(e => { console.error('CRASH', e); process.exit(1); });
