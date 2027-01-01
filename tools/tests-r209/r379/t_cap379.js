'use strict';
// รอบ 379 ชุดทดสอบคนในเมืองหลวง (งาน ช): วางหลังจำลองในที่โล่งของเมืองแรก ให้เมืองนั้นทำตัวเป็นย่านการเงิน แล้วดูคนเดินมาเข้าคิว ถูกเรียก บอกธุระ คุยกัน สองเครื่องเห็นตรงกัน กด Enter คุยและพิมพ์ถามได้
// ใช้: node --no-warnings tools/tests-r209/r379/t_cap379.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { boot, key, wait, rules, chk, badSay, sleep, J } = require('../r218/lib218');
let ok = 0, ng = 0; const K = (c, w, x) => { if (c) ok++; else { ng++; console.log('FAIL', w, x === undefined ? '' : J(x).slice(0, 900)) } };
const PP = 'window.__MW.sys.people', CP = 'window.__MW.sys.cpeople';
// หลังจำลอง 3 หลัง: ธนาคาร (คิว) ร้านทอง (เคาน์เตอร์) ตึกสำนักงาน (อยู่เฉยๆ) จุดกดเป็นจุดจริงในรายการจุดของเกม
const PLACE = `(()=>{const P=${PP},C=${CP},f=(x,y)=>{const q=zoneAt(x,y);return q&&q.id==='mw1'&&!solidAt(x,y)&&!window.__MW.blk(x,y,x,y+1)},ok=(x,y)=>{for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if(!f(x+i,y+j))return false;return !W.some(w=>w.npc&&Math.hypot(w.x-x,w.y-y)<8)},L=[];for(let y=40030;y<40570&&L.length<3;y+=6)for(let x=12030;x<12570&&L.length<3;x+=6)if(ok(x,y)&&!L.some(q=>Math.hypot(q[0]-x,q[1]-y)<22)&&(!L.length||C.tOf(L[0][0],L[0][1]).join()===C.tOf(x,y).join()))L.push([x,y]);else if(L.length===1&&y>L[0][1]+90){L.length=0}/* สามหลังอยู่ช่วงตึกเดียวกัน */
  if(L.length<3)return L;Object.entries({t_bank:{n:'ธนาคารทดสอบ',act:'bank',role:'teller',win:2},t_gold:{n:'ร้านทองทดสอบ',act:'gold',role:'gold'},t_tower:{n:'ตึกทดสอบ',act:'tower'}}).forEach(e=>window.__MW.kits.set(e[0],e[1]));['t_bank','t_gold','t_tower'].forEach((k,i)=>W.push({z:'mw1',n:'เคาน์เตอร์ทดสอบ '+(i+1),x:L[i][0],y:L[i][1],mw:1,npc:'mwpark',kid:'kt'+i,kit:k}));C.alias.mw1='mwc2';return L})()`;
(async () => {
  const { H, X } = await boot(process.argv[2], [['เจ้าเมืองสามเจ็ดเก้า', 'r379c@test.x'], ['ผู้มาเยือนสามเจ็ดเก้า', 'r379d@test.x']]), [A, B] = X;
  K((await A.ev(`${CP}.selfT()`)).length === 0, 'ก1 ตารางคนเมืองหลวงครบ 50 คน ช่วงตึกติดกันไม่มีคนซ้ำ ไม่ปนเมืองเก่า', await A.ev(`${CP}.selfT()`));
  K((await A.ev(`(${CP}.places('mw1').length+Object.values(${PP}.E).filter(e=>e.ext).length)`)) === 0, 'ก2 ไม่มีชุดอาคาร ไม่มีคนเมืองหลวงโผล่ในเมืองเก่า');
  for (const P of X) await P.ev(`(${PP}.PS.pause=1,${PP}.clr(),1)`);
  const L = await A.ev(PLACE), L2 = await B.ev(PLACE); K(L.length === 3 && J(L) === J(L2), 'ก3 วางหลังจำลองได้ที่เดียวกันทั้งสองเครื่อง', [L, L2]);
  await sleep(5000); // รายการอาคารจำไว้ 4 วินาที
  // ข แผน
  const pl = await A.ev(`(()=>{const C=${CP},b=Math.floor(window.__MW.sys.time.sNow()/C.SB),o=[];let bad=[],q=0,w=0,n=0;const T=C.tOf(C.places('mw1')[0].x,C.places('mw1')[0].y);for(let k=b-40;k<=b+40;k++){bad=bad.concat(C.planBad('mw1',T[0],T[1],k));const s=C.sim('mw1',T[0],T[1],k);n+=Object.keys(s.P).length;Object.values(s.Q).forEach(L=>{q+=L.length;L.forEach(e=>{if(e.tCall-e.tIn>20000)w++})})}return {bad:bad.slice(0,4),q,w,n}})()`);
  K(!pl.bad.length && pl.q > 150 && pl.w > 8 && pl.n > 250, 'ข1 แผน 81 ช่วง ไม่มีช่องซ้อน ไม่มีเวลาย้อน มีคนใช้คิวและมีคนต้องรอจริง', pl);
  const same = await Promise.all(X.map(P => P.ev(`(()=>{const C=${CP},b=Math.floor(1798800000000/C.SB),T=C.tOf(C.places('mw1')[0].x,C.places('mw1')[0].y),s=JSON.stringify(C.sim('mw1',T[0],T[1],b));let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return s.length+'|'+h})()`))); K(same[0] === same[1], 'ข2 สองเครื่องคิดแผนได้เหมือนกันทุกตัวอักษร', same);
  // ค คนเดินมาจริง
  for (const [i, P] of X.entries()) await P.ev(`(walk=false,posAllow(),S.x=${L[0][0] + 3 + i},S.y=${L[0][1] + 3},posNote(),mode='play',mn=null,1)`);
  const voiced = await A.ev(`Object.keys(${PP}.VX.idx.people).filter(p=>/^c\\d\\d$/.test(p)&&+p.slice(1)>48)`); K(voiced.length >= 3, 'ค0 มีคนเมืองหลวงที่มีชุดเสียงแล้ว', voiced.length);
  K(await wait(A, `Object.values(${PP}.E).some(e=>e.ext&&e.w)`, 300000), 'ค1 คนเมืองหลวงเดินมาให้เห็นภายใน 5 นาที', await A.ev(`[${CP}.PS,${CP}.RQ.length,${CP}.RT.size]`));
  await wait(B, `Object.values(${PP}.E).some(e=>e.ext&&e.w)`, 20000); await sleep(1500);
  const pos = P => P.ev(`(()=>{const o={};Object.values(${PP}.E).forEach(e=>{if(e.ext)o[e.p]=[Math.round(e.x),Math.round(e.y),e.sg.k]});return o})()`), [pa, pb] = await Promise.all([pos(A), pos(B)]), both = Object.keys(pa).filter(k => pb[k]);
  K(both.length >= 1 && both.every(k => Math.hypot(pa[k][0] - pb[k][0], pa[k][1] - pb[k][1]) <= 6), 'ค2 สองเครื่องเห็นคนเดียวกันที่เดียวกัน', { pa, pb });
  const mv = await A.ev(`(async()=>{const P=${PP},C=${CP};let bad=0,n=0,last={};for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,500));for(const k in last)if(!P.E['cap|'+k])delete last[k];/* คนที่เดินพ้นระยะแล้วกลับมาใหม่ไม่นับเป็นกระโดด */Object.values(P.E).forEach(e=>{if(!e.ext)return;const x=Math.round(e.x),y=Math.round(e.y),l=last[e.p];n++;if(solidAt(x,y))bad++;if(l&&Math.hypot(l[0]-e.x,l[1]-e.y)>6)bad++;last[e.p]=[e.x,e.y]})}window.__mv=[bad,n];return 1})(),1`); await sleep(33000); const m2 = await A.ev('window.__mv');
  K(Array.isArray(m2) && m2[0] === 0 && m2[1] > 20, 'ค3 เดินต่อเนื่อง ไม่ทะลุของแข็ง ไม่กระโดด', m2);
  // คนยืนชิดเคาน์เตอร์: จุดกดคุยต้องอยู่ข้างตัวเขา และยืนนิ่งแล้วไม่มีเสียงก้าวซ้ำ
  const nr = await A.ev(`(()=>{const P=${PP},c=W.find(w=>w.kid==='kt0'),h=HOOK.npcStep;let n=0;HOOK.npcStep=()=>{n++};const e={ext:1,x:c.x,y:c.y+1,w:{x:c.x+20,y:c.y+20,z:'mw1'}};for(let i=0;i<20;i++)P.fol(e);HOOK.npcStep=h;return {d:Math.hypot(e.w.x-e.x,e.w.y-e.y),n,gap:Math.hypot(e.w.x-c.x,e.w.y-c.y)}})()`);
  K(nr.d <= 2.3 && nr.n === 1 && nr.gap >= 1.3, 'ค4 ยืนชิดเคาน์เตอร์ จุดคุยอยู่ข้างตัว ก้าวเดียวดังครั้งเดียว', nr);
  // ง คิวจริง ได้ยินเสียงเรียกและบอกธุระ
  await A.ev(`(${PP}.PS.ev.length=0,1)`);
  const q = await wait(A, `${PP}.PS.ev.some(e=>/^qn\\./.test(e[2]))&&${PP}.PS.ev.some(e=>/^ct\\.bank$/.test(e[2]))`, 600000), ev = (await sleep(9000), await A.ev(`${PP}.PS.ev.map(e=>[e[1],e[2],e[6]])`));
  K(q, 'ง1 ได้ยินเรียกหมายเลข และคนที่ถูกเรียกบอกธุระที่เคาน์เตอร์', ev.slice(-12)); K(ev.some(e => /^qs\./.test(e[1])) && ev.filter(e => /^qn\./.test(e[1])).every(e => +e[1].slice(3) % 2 === 1), 'ง2 ประกาศมีหมายเลขและช่อง คนในเมืองใช้เลขคี่', ev.filter(e => /^q[ns]\./.test(e[1])));
  K(ev.some(e => /^sf\./.test(e[1])), 'ง3 พนักงานพูดเป็นเสียงของตำแหน่งนั้น', ev.slice(-12)); K(!badSay(ev.map(e => e[2])).length, 'ง4 ทุกประโยคไม่มีคำเสีย');
  const qq = await A.ev(`(()=>{const C=${CP},t=window.__MW.sys.time.sNow(),b=Math.floor(t/C.SB)*C.SB;let mx=0,f=null;for(let s=0;s<1700;s+=10){const L=C.queue('kt0',b+s*1000);if(L.length>mx){mx=L.length;f=L}}return {mx,f:f&&f.slice(0,3),last:C.lastNo('kt0',b+1500000)}})()`); K(qq.mx >= 1 && qq.f[0].n && qq.f[0].no % 2 === 1 && qq.last % 2 === 1, 'ง5 ระบบคิวของแชตอื่นถามคนในคิวได้', qq);
  K(await A.ev(`${CP}.qCall('kt0',24,3,S.x+2,S.y,{own:1})===true`) && await wait(A, `${PP}.PS.ev.some(e=>e[2]==='qn.24')&&${PP}.PS.ev.some(e=>e[2]==='qs.3')`, 15000), 'ง6 แชตอื่นสั่งเรียกหมายเลข 24 ช่อง 3 ได้', await A.ev(`[${PP}.PS.ev.slice(-6).map(e=>e[2]),${PP}.PS.miss,${PP}.Q.map(q=>q.o.tag)]`)); K(await A.ev(`${CP}.say('kt0','teller','dep',{x:S.x+2,y:S.y,own:1,t:'รับฝากแล้ว'})===true`) && await wait(A, `${PP}.PS.ev.some(e=>e[2]==='sf.dep')`, 15000), 'ง7 แชตอื่นสั่งให้พนักงานธนาคารพูดว่ารับฝากได้');
  // จ ผู้เล่นคุยด้วย
  await B.ev(`(walk=false,posAllow(),S.x=${L[0][0] - 20},S.y=${L[0][1] + 12},posNote(),mode='play',mn=null,1)`); // อีกคนถอยออกไป ถ้ายืนชิดกันเกมเปิดเมนูให้เลือกว่าจะทำอะไรกับใคร (ถูกแล้ว)
  const g = await wait(A, `(()=>{const e=Object.values(${PP}.E).find(e=>e.ext&&e.w&&(e.sg.k==='wait'||e.sg.k==='stay'))||Object.values(${PP}.E).find(e=>e.ext&&e.w);if(!e)return false;e.hold=Date.now()+60000;posAllow();S.x=e.w.x+1;S.y=e.w.y;posNote();window.__who=e.p;window.__tg=e.tag;return true})()`, 200000); await sleep(800); await wait(A, `(${PP}.UN[window.__who]||0)<Date.now()&&!${PP}.Q.length`, 15000); await A.ev(`(${PP}.PS.ev.length=0,1)`);
  await A.ev("(mode='play',mn=null,1)"); await key(A, 'Enter', 300); K(g && await wait(A, `${PP}.PS.ev.some(e=>e[1]===window.__who&&e[5]===1)`, 9000), 'จ1 กด Enter ที่คนเมืองหลวง เขาตอบเป็นเสียง', await A.ev(`[window.__who,window.__tg,${PP}.PS.ev.length,window.__SAYS.slice(-4).map(x=>x[1])]`));
  await sleep(4500); await A.ev(`(()=>{const e=Object.values(${PP}.E).find(e=>e.p===window.__who);if(e)e.hold=Date.now()+60000;${PP}.PS.ev.length=0;mode='play';mn=null;return 1})()`); await key(A, 'Slash', 500); await A.page.keyboard.type('มาทำอะไรครับ', { delay: 5 }); await key(A, 'Enter', 200); await wait(A, `${PP}.PS.ev.some(e=>e[1]===window.__who)`, 9000);
  const an = await A.ev(`${PP}.PS.ev.filter(e=>e[1]===window.__who).map(e=>[e[2],e[6]])`); K(an.length === 1 && /^(st|to)\./.test(an[0][0]), 'จ2 พิมพ์ถามว่ามาทำอะไร เขาตอบตรงกับที่ทำอยู่', an);
  // ฉ ความเรียบร้อย
  const er = await A.ev(`[${CP}.PS.err,${PP}.PS.err,Object.keys(${CP}.PS.np).length]`), r = await rules(A), c = await chk(A); K(er[0] === 0 && er[1] === 0, 'ฉ1 ไม่มีความผิดพลาด', er); K(!r.bad.length && !r.err, 'ฉ2 ตัวกันผ่านทุกข้อ', r); K(!c.length, 'ฉ3 ตัวตรวจเบื้องหลังว่าง', c); K(!A.errs(/ERR_FAILED/).length, 'ฉ4 คอนโซลสะอาด', A.errs(/ERR_FAILED/).slice(0, 2));
  await A.ev(`(delete ${CP}.alias.mw1,1)`); K(await wait(A, `!Object.values(${PP}.E).some(e=>e.ext)&&!W.some(w=>w.pp&&+w.pp.slice(1)>48)`, 5000), 'ฉ5 ออกจากเมืองหลวงแล้วไม่เหลือคนค้าง');
  console.log('วัดได้ คนเมืองหลวง ' + J(await A.ev(`(()=>{const p=${CP}.PS;return {say:p.say,miss:p.miss,call:p.call,np:Object.keys(p.np).length}})()`))); console.log(`ผ่าน ${ok} ไม่ผ่าน ${ng}`); await H.close(); process.exit(ng ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(2) });
