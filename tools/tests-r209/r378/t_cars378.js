'use strict';
// รอบ 378 กฎเหล็กข้อ 59 รถของชาวเมืองเหมือนรถของผู้เล่น แบบผู้เล่นจริง: ยืนหน้าร้านสะดวกซื้อ ฟังรถมาจอดในลาน ดับเครื่อง เปิดปิดประตู ล็อก คนเดินเข้าร้าน กลับมาขึ้นรถ สตาร์ท แล้วเร่งออกไป
// และงาน 35 ประตูร้าน 36 หาเส้นทางไม่ค้าง 37 รถไม่รอคนยืนนิ่งไม่จบ   ใช้: node --no-warnings tools/tests-r209/r378/t_cars378.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { boot, wait, tp, tx, rules, chk, hear, badSay, sleep, J } = require('../r218/lib218');
let ok = 0, ng = 0; const K = (c, w, x) => { if (c) ok++; else { ng++; console.log('FAIL', w, x === undefined ? '' : J(x).slice(0, 900)) } };
const PP = 'window.__MW.sys.people', TT = 'window.__MW.sys.traffic', AA = 'window.__MW.sys.audio', CR = 'window.__MW.sys.car';
(async () => {
  const { H, X } = await boot(process.argv[2], [['คนฟังสามเจ็ดแปด', 'r378a@test.x']]), A = X[0];
  await A.ev(`(${PP}.PS.pause=1,${PP}.clr(),1)`);
  await wait(A, `!!${PP}.VX.idx`, 15000);
  // ก ตาราง: รุ่นรถ ช่องจอด และคนไม่ซ้ำหน้า
  K((await A.ev(`${PP}.selfT()`)).length === 0, 'ก1 ตัวตรวจตัวเองของชาวเมืองว่าง', await A.ev(`${PP}.selfT()`));
  const bays = await A.ev(`${PP}.cities().map(id=>${PP}.stores(id).filter(s=>s.lane).map(s=>[s.id,s.bays.length,s.bays.every(b=>{let g=true;for(let i=-2;i<=2;i++){const p=${PP}.XY(s,b.a+i,b.b);if(!/^m5plaza|side/.test(window.__SURF.at(Math.round(p[0]),Math.round(p[1]))))g=false}return g&&b.b>b.lip-.01})]))`);
  K(bays.length >= 4 && bays.flat().every(b => b[1] >= 2 && b[2]), 'ก2 ร้านสะดวกซื้อทุกสาขามีช่องจอดในลานจริงอย่างน้อย 2 ช่อง ไม่อยู่บนช่องทางรถ', bays);
  const mix = await A.ev(`(()=>{const P=${PP},o={},T9=window.__MW.sys.time,p9=T9.parts;T9.parts=t=>Object.assign(p9(t),{h:12});/* นาฬิกาของเกมอาจเป็นตี 1 ถึงตี 5 ตอนรัน คนน้อยลงครึ่งหนึ่งตามจริง ข้อนี้วัดช่วงกลางวัน (B379-11) */try{P.cities().forEach(id=>{const s=new Set(),L=[];for(let k=30000;k<30040;k++)P.visits(id,k).forEach(v=>{s.add(v.c);L.push(v.c)});let near=0;L.forEach((c,i)=>{if(L.slice(i+1,i+4).includes(c))near++});o[id]=[s.size,L.length,near]});let two=0;for(let k=30000;k<30040;k++){const m={};P.cities().forEach(id=>P.visits(id,k).forEach(v=>{if(m[v.c])two++;m[v.c]=1}))}return {o,two,n:P.res('mw1').length}}finally{T9.parts=p9}})()`);
  K(Object.values(mix.o).every(q => q[0] >= Math.min(mix.n, 24) && q[2] === 0) && mix.two === 0, 'ก3 ใน 40 นาทีทุกเมืองได้คนอย่างน้อย 24 คนไม่ซ้ำติดกัน และไม่มีใครอยู่สองเมืองพร้อมกัน', mix);
  const mdl = await A.ev(`(()=>{const P=${PP},A=${AA};return P.CIT.filter(c=>c[4]!=='walk').map(c=>{const q=P.vehM(c),k=q.t==='moto'?'b':'c';return (k==='b'?['lock','strap']:['open','close','lock','start','off']).every(w=>!!A.cvF(k,q.m,w))}).every(Boolean)})()`);
  K(mdl, 'ก4 รถทุกรุ่นของชาวเมืองมีเสียงประตู ล็อก สตาร์ท ดับเครื่องของรุ่นนั้น');
  // ข รถเก๋งมาจอด คนลง ซื้อของ กลับมาขึ้นรถ เร่งออก ผู้เล่นยืนหน้าประตูร้าน
  const s0 = await A.ev(`(()=>{const s=${PP}.stores('mw1')[0];return {ln:s.lane.ln,s:s.lane.s,sg:s.lane.sg,door:s.door,bays:s.bays}})()`);
  const spot = () => A.ev(`(walk=false,posAllow(),S.x=${s0.door[0] + 3},S.y=${s0.door[1] - 4},posNote(),mode='play',mn=null,1)`);
  await spot(); await sleep(500);
  const who = await A.ev(`(()=>{const P=${PP},R=P.res('mw1'),f=t=>R.find(i=>P.CIT[i][4]===t&&!/^c0[34]$/.test(P.CIT[i][0]));return {car:f('car'),moto:f('moto')}})()`);
  await A.ev(`(()=>{const P=${PP},R=window.__T378={give:[],log:[],pos:[]};P.__o=P.carsAt;P.carsAt=(id,k)=>id==='mw1'?R.give.splice(0):[];
    R.iv=setInterval(()=>{try{const L=${TT}.LS();L.V.filter(u=>u.cz).forEach(u=>{const c=u.cz,vo=${AA}.EO.get(u.id);R.pos.push([Date.now(),u.id,c.ph,c.pos?1:0,c.eng,+u.v.toFixed(2),c.g,Math.round(c.rpm),vo?+vo.s.playbackRate.value.toFixed(2):0,vo?+(vo.gv||0).toFixed(3):0,(L.by[c.ln]||[]).includes(u)?1:0,+u.x.toFixed(1),+u.y.toFixed(1)])});if(R.pos.length>6000)R.pos.splice(0,2000)}catch(e){R.err=e.message}},120);return 1})()`);
  const send = (id, i) => A.ev(`(()=>{const P=${PP},q=P.vehM(P.CIT[${i}]),s=P.stores('mw1')[0];P.man(P.CIT[${i}][0]);window.__T378.give.push({id:${J(id)},t:q.t,m:q.m,th:q.th,thr:q.thr,ln:s.lane.ln,sg:s.lane.sg,s:s.lane.s,bays:s.bays,v:${J(id)}});return q})()`);
  const near = async id => { await wait(A, `!!${TT}.czOf(${J(id)})`, 120000); return A.ev(`(()=>{const L=${TT}.LS(),u=L.V.find(u=>u.id===${J(id)});if(!u||u.cz.pos)return 0;const s=u.cz.s-85;if(u.s<s){L.V.forEach(w=>{if(w!==u&&!w.cz&&w.ln===u.ln&&w.s>s-20&&w.s<u.cz.s+12)w.gone=1});for(let i=L.V.length-1;i>=0;i--)if(L.V[i].gone)L.V.splice(i,1);u.s=s;u.v=8}return 1})()`) }; // ย่นเวลารอ: รถเข้าถนนแล้วเลื่อนมาห่างร้าน 85 เมตร ช่วงเข้าจอดเป็นของจริงทั้งหมด
  const snd = id => A.ev(`(${AA}.VV.cvL||[]).filter(e=>e[1]===${J(id)}).map(e=>[e[2],e[3],e[0]])`), log = id => A.ev(`window.__T378.pos.filter(p=>p[1]===${J(id)})`);
  const q1 = await send('czA', who.car); await near('czA'); const park1 = await wait(A, `(()=>{const u=${TT}.czOf('czA');return !!u&&u.ph===1})()`, 240000), z1 = await A.ev(`${TT}.czOf('czA')`);
  K(park1 && z1.inLot, 'ข1 รถวิ่งมาในจราจรจริงแล้วจอดในลานหน้าร้าน', [q1, z1]);
  K(park1 && Math.abs(z1.y - s0.door[1]) < 6 && Math.abs(z1.x - s0.door[0]) >= 5 && Math.abs(z1.x - s0.door[0]) < 24, 'ข2 จอดใกล้ร้านและไม่ขวางประตู', [z1, s0.door]);
  K(await A.ev(`!Object.values(${TT}.LS().by).some(L=>L.some(u=>u.id==='czA'))`), 'ข3 คันที่จอดไม่อยู่ในช่องทาง รถคันอื่นวิ่งผ่านได้');
  await A.ev(`(${PP}.begin({v:'A378',c:${who.car}},${PP}.stores('mw1')[0],'czA'),1)`);
  const out1 = await wait(A, `Object.values(${PP}.E).some(e=>e.v==='A378'&&!!e.w)`, 15000), sA = await snd('czA'), uA = await A.ev(`${TT}.czOf('czA')`), eA = await A.ev(`(()=>{const e=${PP}.E.A378;return e?[e.x,e.y]:null})()`);
  K(out1 && sA.map(e => e[0]).join() === 'off,open' && uA.eng === 0, 'ข4 ดับเครื่อง แล้วเปิดประตู คนจึงลงมา', [sA, uA]);
  K(eA && Math.hypot(eA[0] - uA.x, eA[1] - uA.y) < 3.2, 'ข5 คนลงที่ข้างประตูคนขับ', [eA, uA]);
  await wait(A, `(${AA}.VV.cvL||[]).some(e=>e[1]==='czA'&&e[2]==='lock')`, 9000); await sleep(300); const sA2 = await snd('czA'), eo = await A.ev(`${AA}.EO.has('czA')`);
  K(sA2.map(e => e[0]).join() === 'off,open,close,lock' && !eo, 'ข6 ปิดประตู ล็อกรถ และเครื่องเงียบจริง', [sA2, eo]);
  const pass = await A.ev(`(()=>{window.__p378=new Set();window.__i378=setInterval(()=>{try{${TT}.LS().V.forEach(u=>{if(/^mW/.test(u.ln)&&!u.cz&&u.v>1&&Math.abs(u.s-${s0.s})<12)window.__p378.add(u.id)})}catch(e){}},200);return 1})()`);
  await send('czB', who.moto); await near('czB'); const pk2 = await wait(A, `(()=>{const u=${TT}.czOf('czB');return !!u&&u.ph===1})()`, 120000);
  await A.ev(`(()=>{const P=${PP},R=P.res('mw1').filter(i=>P.CIT[i][4]==='walk');P.begin({v:'B378',c:${who.moto}},P.stores('mw1')[0],'czB');P.begin({v:'W378',c:R[0]},P.stores('mw1')[0],'');window.__k378={max:0,own:new Set()};window.__j378=setInterval(()=>{const n=Object.values(P.E).filter(e=>e.act==='shop'&&Math.abs(e.x-(12000+338))<2&&Math.abs(e.y-(40000+321))<2).length;window.__k378.max=Math.max(window.__k378.max,n);if(P.TILL['mw1:0'])window.__k378.own.add(P.TILL['mw1:0'])},100);return 1})()`);
  const back = await wait(A, `(${AA}.VV.cvL||[]).some(e=>e[1]==='czA'&&e[2]==='unlock')`, 240000); K(back, 'ข7 ซื้อของเสร็จ เดินกลับมาที่รถ ปลดล็อก', await A.ev(`(()=>{const e=${PP}.E.A378;return e?[e.i,e.A.length,e.act,e.x,e.y]:null})()`));
  const np = await A.ev(`(clearInterval(window.__i378),window.__p378.size)`); K(np >= 3, 'ข8 ระหว่างที่รถจอดอยู่ รถคันอื่นวิ่งผ่านหน้าร้านไม่ติดค้าง', np);
<<<<<<< HEAD
  /* B393-07 ข้อ ข9 ข12 ข13 วัดแรงเครื่องของรถคันนี้ ชั่วโมงเร่งด่วนคันหน้าคลาน ออกตัวแรงไม่ได้ทุกคัน จึงให้ถนนหน้าร้านโล่งเฉพาะช่วงที่คันนี้ออกจากลาน */
  await A.ev(`(()=>{const T=${TT};clearInterval(window.__c393);window.__c393=setInterval(()=>{try{const S9=T.LS(),u=S9.V.find(u=>u.id==='czA');if(!u||!u.cz||u.cz.ph!==2)return;const s=u.cz.pos?${s0.s}:u.s;S9.V.forEach(w=>{if(w!==u&&w.ln==='${s0.ln}'&&w.s>s-45&&w.s<s+170&&!(w.cz&&w.cz.pos))w.gone=1})}catch(e){}},40);return 1})()`);
  const gone = await wait(A, `(()=>{const u=${TT}.czOf('czA');return !u||u.ph===2&&!u.inLot&&u.v>6.2})()`, 130000);/* B393-07 รถรอช่องว่างก่อนเข้าถนนได้ถึง 90 วินาทีตามกติกาจราจร เดิมรอแค่ 60 รวมเวลาขึ้นรถ */ await sleep(400); const sA3 = await snd('czA'), L1 = await log('czA');
=======
  // รอบ 388 (B388-12): วัดการเร่งของรถ ไม่ใช่วัดรถติด ทางรอบคันนี้ต้องว่างตอนออก เดิมชั่วโมงเร่งด่วนติดแถวหรือไฟแดงหน้าลานได้ถึง 64 วินาที
  await A.ev(`(window.__c378=setInterval(()=>{try{const u=${TT}.czOf('czA');if(u)${TT}.LS().V.forEach(w=>{if(!w.cz&&w.ln===u.ln&&w.s>u.s-60&&w.s<u.s+130)w.gone=1})}catch(e){}},120),1)`);
  const gone = await wait(A, `(()=>{const u=${TT}.czOf('czA');return !u||u.ph===2&&!u.inLot&&u.v>6.2})()`, 60000); await sleep(400); await A.ev('(clearInterval(window.__c378),1)'); const sA3 = await snd('czA'), L1 = await log('czA');
>>>>>>> origin/round388
  K(gone && sA3.map(e => e[0]).join() === 'off,open,close,lock,unlock,open,close,start', 'ข9 ขึ้นรถครบขั้น: ปลดล็อก เปิดประตู ปิดประตู สตาร์ท แล้วรถออก', sA3);
  K(new Set(sA3.filter(e => e[0] === 'open' || e[0] === 'close' || e[0] === 'start').map(e => e[1])).size === 3 && (await A.ev(`(()=>{const D=${CR}.drOf(${q1.m}),T=${CR}.CT[${q1.m}];return [D[0],D[1],T.f[3]]})()`)).every(f => sA3.some(e => e[1] === f)), 'ข10 ไฟล์เสียงประตูและสตาร์ทเป็นของรุ่นรถคันนั้นแบบเดียวกับรถผู้เล่น', sA3);
  const st = (sA3.find(e => e[0] === 'start') || [])[2] || 0, mv = L1.filter(p => p[2] === 2 && p[5] > .5)[0]; K(mv && mv[0] - st > 900, 'ข11 รถขยับหลังเครื่องติดแล้ว ไม่ออกทั้งที่ยังสตาร์ท', [st, mv]);
  const lane = L1.filter(p => p[2] === 2 && !p[3]), a0 = lane[0], a6 = lane.find(p => p[5] >= 6), sec = a0 && a6 ? (a6[0] - a0[0]) / 1000 : 99;
  console.log('วัดได้ สตาร์ทแล้วรอช่องว่างเข้าถนน ' + (a0 ? ((a0[0] - st) / 1000).toFixed(1) : 'ไม่ได้เข้า') + ' วินาที');
  console.log('วัดได้ เข้าช่องทางแล้วถึง 6 เมตรต่อวินาทีใน ' + sec.toFixed(1) + ' วินาที');
  K(sec < 4.5, 'ข12 เร่งออกแรงแบบรถผู้เล่น ถึง 6 เมตรต่อวินาทีภายใน 4.5 วินาที', [sec, a0, a6]);
  await sleep(2500); const L2 = (await log('czA')).filter(p => p[2] === 2), rt = L2.map(p => p[8]).filter(v => v > 0), g = new Set(L2.map(p => p[6])), rp = L2.map(p => p[7]);
  K(rt.length > 5 && Math.max(...rt) >= 1.7 && Math.max(...rt) / Math.max(.5, rt[0]) >= 1.4 && g.size >= 2, 'ข13 เสียงเครื่องไต่ระดับตอนเร่งและมีการเปลี่ยนเกียร์', { lo: rt[0], hi: Math.max(...rt), g: [...g], rp: [rp[0], Math.max(...rp)] }); await A.ev('(clearInterval(window.__c393),1)');
  const jump = L1.filter((p, i) => i && (p[3] || p[2] > 0) && Math.hypot(p[11] - L1[i - 1][11], p[12] - L1[i - 1][12]) > 6 && p[0] - L1[i - 1][0] < 400); K(jump.length === 0, 'ข14 ตัวรถไม่กระโดดตำแหน่ง วิ่งต่อเนื่องตั้งแต่เข้าจนออก', jump.slice(0, 4));
  K(await wait(A, `!${PP}.E.A378&&!W.some(w=>w.pp===${PP}.CIT[${who.car}][0])`, 5000), 'ข15 คนขึ้นรถไปแล้ว ไม่เหลือจุดคุยค้าง');
  // ค มอเตอร์ไซค์ (มาระหว่างที่คันแรกจอดอยู่) และสองคนต่อแถวจ่ายเงิน
  const fin = await wait(A, `!${PP}.E.W378||${PP}.E.W378.act==='fromShop'`, 200000), g2 = await wait(A, `(()=>{const u=${TT}.czOf('czB');return !u||u.ph===2&&!u.inLot})()`, 200000), kk = await A.ev(`(clearInterval(window.__j378),{max:window.__k378.max,own:Array.from(window.__k378.own)})`), L3 = await log('czB'), sB = await snd('czB');
  K(pk2 && fin && kk.max === 1 && kk.own.length >= 2, 'ค1 หลายคนในร้านพร้อมกัน จ่ายเงินทีละคน', kk);
  K(g2 && L3.some(p => p[2] === 1 && p[4] === 0) && L3.filter(p => p[2] === 2).every(p => p[4] === 1), 'ค2 มอเตอร์ไซค์ดับเครื่องตอนจอด ติดเครื่องก่อนออก', sB);
  K(sB.filter(e => e[0] === 'strap').length >= 1, 'ค3 ได้ยินสายหมวกกันน็อกของคนขี่', sB);
  // ง ไม่มีคนขับ รถไม่จอดทิ้งเฉยๆ / ผู้เล่นยืนขวางลาน รถรอ ไม่ทับ
  await send('czC', who.car); await near('czC'); await wait(A, `(()=>{const u=${TT}.czOf('czC');return !!u&&u.ph===1})()`, 240000);
  K(await wait(A, `(()=>{const u=${TT}.czOf('czC');return !u||u.ph===2})()`, 45000), 'ง1 รถที่ไม่มีคนลงออกไปเองภายใน 45 วินาที ไม่จอดเฉยๆ', await A.ev(`${TT}.czOf('czC')`));
  await wait(A, `(()=>{const u=${TT}.czOf('czC');return !u||!u.inLot})()`, 60000);
  await send('czD', who.car); await near('czD'); await wait(A, `(()=>{const u=${TT}.czOf('czD');return !!u&&u.inLot})()`, 240000);
  const ahead = await A.ev(`(()=>{const u=${TT}.LS().V.find(u=>u.id==='czD'),m=u&&u.cz.mv;if(!m)return null;const p=${TT}.czAt(m,Math.min(m.L,m.q+5)),q=${PP}.XY(${PP}.stores('mw1')[0],p[0],p[1]);walk=false;posAllow();S.x=Math.round(q[0]);S.y=Math.round(q[1]);posNote();return [S.x,S.y]})()`); await sleep(6000);
  const hit = await A.ev(`(()=>{const u=${TT}.LS().V.find(u=>u.id==='czD');return u?{d:Math.hypot(u.x-S.x,u.y-S.y),v:u.v,ph:u.cz.ph,why:u.why}:null})()`);
  K(ahead && hit && hit.v < .3 && hit.d > 1.2 && hit.ph === 0, 'ง2 ผู้เล่นยืนขวางทางเข้าลาน รถหยุดรอ ไม่ทับ', [ahead, hit]);
  await spot(); K(await wait(A, `(()=>{const u=${TT}.czOf('czD');return !!u&&u.ph===1})()`, 25000), 'ง3 ผู้เล่นหลบแล้วรถจอดต่อได้', await A.ev(`${TT}.czOf('czD')`));
  await wait(A, `!${TT}.czOf('czD')||!${TT}.czOf('czD').inLot`, 90000);
  // ง4 รถสองคันออกจากช่องจอดข้างกันในก้าวเดียวกัน คันหลังต้องเห็นคันแรก ไม่ซ้อนกัน (B378-11)
  const twn = await A.ev(`(()=>{const T=${TT},L=T.LS(),st=${PP}.stores('mw1')[0],ln=st.lane.ln,s0=st.lane.s,V=L.V;for(let i=V.length-1;i>=0;i--)if(V[i].ln===ln)V.splice(i,1);const b=V.find(u=>u.t==='car')||T.add('car','mE0',40,6,{id:'tw0'});if(!b)return null;
    const mk=(id,a)=>Object.assign({},b,{id,t:'car',P:T.VT.car,ln,s:a,v:0,a:0,gone:0,yd:{},plan:[{ln,at:'exit'}],pi:0,j:'',tl:'',ox:0,oy:0,oT:0,cz:{ln,s:a,ph:2,go:1,t0:L.simT-60000,D:1,k:'c',m:0,th:'',thr:.65,bays:[{a,b:3,lip:2,in:a-5}],b:0,eng:1,rpm:900,g:1,stU:0,pos:[a,1.5,1,0],mv:null,gt:L.simT-9000}});V.push(mk('twA',s0),mk('twB',s0+2.5));window.__tw=[0,0];window.__twi=setInterval(()=>{const q=T.LS().V.filter(u=>/^tw[AB]$/.test(u.id)&&!u.cz?.pos&&u.ln===ln);window.__tw[0]=Math.max(window.__tw[0],q.length);if(q.length===2&&Math.abs(q[0].s-q[1].s)<4.5)window.__tw[1]++},50);return ln})()`); await sleep(1500);
  const twr = await A.ev(`(clearInterval(window.__twi),[window.__tw,${TT}.LS().V.filter(u=>/^tw[AB]$/.test(u.id)).map(u=>[u.id,+u.s.toFixed(1),u.cz&&u.cz.pos?1:0])])`); await A.ev(`(()=>{const V=${TT}.LS().V;for(let i=V.length-1;i>=0;i--)if(/^tw/.test(V[i].id))V.splice(i,1);return 1})()`);
  K(twn && twr[0][0] >= 1 && twr[0][1] === 0, 'ง4 รถสองคันออกจากช่องจอดข้างกันพร้อมกัน ไม่ซ้อนกัน', [twn, twr]);
  // จ งาน 37: ผู้เล่นยืนนิ่งขวางทางเลี้ยวเข้าหมู่บ้าน รถไม่รอเกินราว 25 วินาที
  const jn = await A.ev(`(()=>{const T=${TT},G=T.rg(),b=G.GATE.in.box,x=12000+Math.round((b[0]+b[2])/2),y=40000+Math.round((b[1]+b[3])/2);walk=false;posAllow();S.x=x;S.y=y;posNote();const LS=T.LS();for(let i=LS.V.length-1;i>=0;i--)if(/^mE/.test(LS.V[i].ln)&&LS.V[i].s>G.GATE.in.sTurn-130&&LS.V[i].s<G.GATE.in.sTurn+30)LS.V.splice(i,1);const u=T.add('car','mE0',G.GATE.in.sTurn-40,6,{home:3,id:'j378'});window.__w378=0;window.__g378=setInterval(()=>{const q=T.LS().V.find(v=>v.id==='j378');if(q&&q.jwMe)window.__w378+=.25},250);return !!u})()`);
  const jdone = await wait(A, `(()=>{const q=${TT}.LS().V.find(v=>v.id==='j378');return !q||q.mode==='thru'})()`, 60000), jw = await A.ev(`(clearInterval(window.__g378),window.__w378)`);
  K(jn && jdone && jw >= 12 && jw <= 32, 'จ1 ผู้เล่นยืนนิ่งขวางทางเลี้ยว รถรอพอสมควรแล้ววิ่งตรงไปต่อ ไม่รอไม่จบ', [jn, jdone, jw]);
  // ฉ งาน 35: เดินเข้าประตูร้าน ตัวกันไม่ฟ้องเท็จ ตัวซ่อมมีเสียงและข้อความ
  await tp(A, 351, 310); await sleep(900);
  const dr = await A.ev(`(()=>{const M=window.__MW,R=M.G.find(r=>r.id==='s_door');posAllow();S.x=12351;S.y=40318;posNote();const a=R.ok();return {a,in:!!M.sys.shop.SS.in}})()`); K(dr.a === true && !dr.in, 'ฉ1 เพิ่งก้าวเข้าประตู ตัวกันไม่ฟ้องก่อนลูปเกมเดิน', dr);
  await tp(A, 351, 310); await sleep(1500); const y = await hear(A, () => A.ev(`(()=>{const M=window.__MW,R=M.G.find(r=>r.id==='s_door');posAllow();S.x=12351;S.y=40318;posNote();R.fix();return 1})()`), 900);
  K(y.some(t => /^เข้า.*แล้ว/.test(t)) && !badSay(y).length, 'ฉ2 ตัวซ่อมเข้าร้านจริง มีข้อความเข้าร้าน', y);
  // ช งาน 36: หาเส้นทางไกลสุดของขับอัตโนมัติ หน้าเกมไม่ค้าง คำตอบเท่าค้นรวดเดียว
  await tx(A, 'd.cash=60000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(0),1)`); await sleep(900);
  await A.ev(`(()=>{const K=${CR},C=K.C;C.x=12300;C.y=40293;C.h=2;C.tr=[[12300,40293,2]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;posAllow();S.x=C.x;S.y=C.y;posNote();C.on=1;C.eng=1;C.g=1;C.stopT=Date.now();K.ptSync();const h=p=>{let v=0;(p||[]).forEach(q=>{v=(v*31+q[0]*7+q[1])>>>0});return v},a=K.route(12031,40569);window.__r378={a:a?[h(a.p),a.p.length]:null,nodes:K.RQ.nodes,t:Date.now()};K.FW.max=0;K.findW({x:12031,y:40569,n:'ทดสอบ'},null,r=>{window.__r378.b=r?[h(r.p),r.p.length]:null;window.__r378.ms=Date.now()-window.__r378.t;window.__r378.ok=1});return 1})()`);
  await wait(A, `!!window.__r378.ok`, 15000); const rt9 = await A.ev(`(()=>{const K=${CR},C=K.C,o=Object.assign({max:Math.round(K.FW.max),multi:K.FW.multi},window.__r378);C.auto=0;C.path=null;C.th=0;C.br=0;K.getOff(1);return o})()`);
  console.log('วัดได้ หาเส้นทางไกล ' + J(rt9)); K(rt9.a && rt9.b && rt9.a.join() === rt9.b.join() && rt9.a[1] > 100 && rt9.multi >= 1 && rt9.max <= 60, 'ช1 หาเส้นทางไกลแบ่งเป็นช่วงสั้น ทางที่ได้เหมือนเดิมทุกช่อง', rt9);
  // ซ ของจริงตามตาราง
  await A.ev(`(${PP}.carsAt=${PP}.__o,${PP}.PS.pause=0,clearInterval(window.__T378.iv),1)`); await spot();
  K(await wait(A, `${TT}.LS().V.some(u=>u.cz)||Object.keys(${PP}.E).length>0`, 150000), 'ซ1 ตารางจริงส่งคนและรถมาเองภายใน 2 นาทีครึ่ง');
  const r = await rules(A), c = await chk(A); K(r.bad.length === 0 && !r.err, 'ซ2 ตัวกันของโลกปัจจุบันผ่านทุกข้อ', r); K(c.length === 0, 'ซ3 ตัวตรวจเบื้องหลังว่าง', c);
  K(A.errs().length === 0, 'ซ4 ไม่มีข้อผิดพลาดในคอนโซล', A.errs().slice(0, 3));
  console.log(`ผ่าน ${ok} ไม่ผ่าน ${ng}`); await H.close(); process.exit(ng ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(2) });
