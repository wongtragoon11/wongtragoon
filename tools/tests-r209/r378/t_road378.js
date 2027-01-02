'use strict';
// ชุดทดสอบรอบ 378 งาน ฉ ของเมืองหลวง (ผู้บงการสั่ง 1 ม.ค. 2570 15:15 ถนน 8 ช่องทาง ไฟแดงมีเสียง รถหนาแน่นทุกย่าน รถเมล์ในเมือง) แบบผู้เล่นจริงบนผืนจริงของเมืองหลวง
// ก กราฟถนนและรถทุกผืน ไม่ซ้อน ไม่ค้าง ไม่หลุดถนน ไม่ฝ่าไฟ ใช้ครบสี่ช่อง   ข คนเดิน: เสียงเสา ข้อความไฟ ปุ่ม T เดินอัตโนมัติรอไฟแล้วข้าม
// ค คนขับ: ขับอัตโนมัติหยุดหลังเส้นและไปต่อเอง ขับเองได้ยินไฟแดงและไฟเขียว   ง ป้ายรถเมล์ รถเมล์จอดจริง   จ รถวิ่งข้ามผืนต่อเนื่อง   ฉ ตัวกันเงียบ
// ใช้: node --no-warnings tools/tests-r209/r378/t_road378.js index.html   ต้องขึ้น ผ่าน 27 ไม่ผ่าน 0
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { T, done } = require('../r201/lib'), { boot, hear, rules, chk, setv, tx, sleep, badSay } = require('../r218/lib218');
const RI = 'window.__MW.sys.ride.RI', SG = 'window.__MW.sys.sgnl', TT = 'window.__MW.sys.traffic', CC = 'window.__MW.sys.city', CR = 'window.__MW.sys.car', DD = 'window.__MW.sys.dist', NOW = 'window.__MW.sys.time.sNow()', J = JSON.stringify;
const CUT = f => `(()=>{const V=${TT}.LS().V;for(let i=V.length-1;i>=0;i--){const u=V[i];if(${f})V.splice(i,1)}})()`; // ถอนรถในที่เดิม ห้ามเปลี่ยนตัวรายการ ระบบเสียงถือรายการเดียวกัน
const wait = async (A, e, ms) => { const t = Date.now(); for (;;) { const v = await A.ev(e); if (v && !v.__err) return v; if (Date.now() - t > ms) return false; await sleep(120); } };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_road378.js ไฟล์เกม'); process.exit(2); }
  const { H, X } = await boot(file, [['คนเดินเมืองหลวง', 't378r@test.x']]), A = X[0];
  const ids = await A.ev('Array.from(window.__MW.sys.capital.zones.keys())');
  // ---------- ก ทุกผืน ----------
  // เวลาในเกมที่ใช้วัด: เที่ยงวัน เร่งด่วนเย็นวันทำงาน และตีสี่ ของวันอังคารที่ 8 ธันวาคม 2569 ในเกม (วันที่สองของนาฬิกาเกม) วันเดียวกันทุกครั้งที่รัน
  // รอบ 380 (B380-08): เดิมวัดวันที่มาถึงหลังเวลาที่รัน หนึ่งชั่วโมงจริงคือหนึ่งวันในเกม ผลจึงเปลี่ยนตามชั่วโมงที่รัน (วัดได้ 20 วัน 15 ผืน ตกเอง 2 วัน และตก 5 จาก 10 เครื่องตอน 21:40 น.) ห้ามกลับไปใช้เวลาปัจจุบัน
  const DAY2 = 1796626800000; // เที่ยงคืนวันอังคารที่ 8 ธันวาคม 2569 ในเกม = ต้นนาฬิกาเกม (E0 ของ timeWeatherSystem.js) บวกหนึ่งชั่วโมงจริง
  const TM = await A.ev(`(()=>{const T=window.__MW.sys.time,n=${DAY2},o={};for(let k=0;k<60000&&!(o.noon&&o.rush&&o.night);k++){const t=n+k*20000,p=T.parts(T.gOf(t));if(!o.noon&&p.h===12)o.noon=t;if(!o.rush&&T.rushOf(p)==='เย็น'&&p.h===17&&p.mi>=30)o.rush=t;if(!o.night&&p.h===4)o.night=t}return o})()`);
  const g = []; for (const id of ids) g.push(await A.ev(`(()=>{const C=${CC},F=${TT},V=${DD}.cvOf('${id}'),G=(V.tileL(0,0),C.rgZ('${id}'));if(!G)return {id:'${id}',bad:['ไม่มีกราฟ']};const o={id:'${id}',bad:C.zBad('${id}').slice(0,3),big:G.ST.filter(q=>q.b1-q.b0+1===14).every(q=>Object.values(q.g).every(c=>c.length===4)),n9:G.ST.filter(q=>q.b1-q.b0+1===14).length,x:G.XG.length,jn:G.JN.length,bs:Object.keys(G.bs).length,c:[],av:99,mx:0,ov:0,st:0,off:0};
    for(const t of [${TM.noon},${TM.rush},${TM.night}]){const q=F.dryZ('${id}',t,150);o.c.push(q.n);o.av=Math.min(o.av,q.avg);o.mx=Math.max(o.mx,q.max);o.ov+=q.overlap;o.st+=q.stuck;o.off+=q.bad}return o})()`));
  // รอบ 385 (B385-01): สามเวลาที่รถกลับรถเคยลงทับรถทางตรง (ก่อนแก้ซ้อนเวลาละ 1 ทำซ้ำได้ทุกครั้ง) ต้องไม่ซ้อน ไม่ค้าง ไม่หลุดถนน
  const KN = [['mww3', 1798816203486], ['mww2', 1796625000000], ['mww5', 1796692200000]];
  const kn = await A.ev(`(()=>{const F=${TT};return ${J(KN)}.map(q=>{const V=${DD}.cvOf(q[0]);V.tileL(0,0);${CC}.rgZ(q[0]);const r=F.dryZ(q[0],q[1],150);return [q[0],r.overlap,r.stuck,r.bad]})})()`);
  T('ก1 ทุกผืนของเมืองหลวงมีถนน 8 ช่องทาง ฝั่งละ 4 ช่อง กราฟถนนถูกต้อง', ids.length === 15 && g.every(o => !o.bad.length && o.big && o.n9 >= 2), g.filter(o => o.bad.length || !o.big));
  T('ก2 รถหนาแน่นทุกผืนทั้งเที่ยง เร่งด่วน และตีสี่ ไม่เกิน 220 คัน ไม่ซ้อน ไม่ค้าง ไม่หลุดถนน ไม่ติดยาวทั้งผืน', g.every(o => o.c[0] >= (/^mwc/.test(o.id) ? 70 : 50) && o.c[1] >= o.c[0] * .9 && o.c[2] >= (/^mwc/.test(o.id) ? 30 : 9) && o.mx <= 220 && o.av >= 4 && !o.ov && !o.st && !o.off) && Array.isArray(kn) && kn.length === 3 && kn.every(q => !q[1] && !q[2] && !q[3]), g.map(o => [o.id, o.c.join('/'), 'เร็ว' + o.av, o.mx, o.ov, o.st, o.off].join(' ')).concat(Array.isArray(kn) ? kn.map(q => 'KN ' + q.join(' ')) : [String(kn)]));
  T('ก3 ทุกย่านมีสี่แยกไฟแดง ทางข้ามมีไฟ และป้ายรถเมล์ ทางหลวงมีทางข้ามมีไฟและป้าย', g.every(o => o.bs >= 2 && o.x >= 2 && (!/^mwc/.test(o.id) || (o.jn >= 1 && o.x >= 4 && o.bs === 4))), g.map(o => [o.id, o.jn, o.x, o.bs].join(' ')));
  // ---------- ข คนเดินที่สี่แยกของย่าน 2 ----------
  // ก6 เวลาที่เคยซ้อนจริงบนรุ่นก่อนแก้ 7 ค่า (ไล่ 4,986 แบบ รอบ 379) ผลขึ้นกับเวลาที่ให้เท่านั้น ไม่ขึ้นกับเวลาที่รัน (B378-14)
  const o7 = await A.ev(`[['mww3',1798858965377],['mww3',1798841234799],['mww3',1798855718152],['mww3',1798828618664],['mww3',1798898472655],['mww3',1798866828186],['mww1',1798858810996]].map(([z,t])=>{${DD}.cvOf(z).tileL(0,0);const q=${TT}.dryZ(z,t,150);return q.overlap+q.stuck+q.bad})`);
  T('ก6 เจ็ดช่วงเวลาที่เคยมีรถซ้อนตรงปากทางเลี้ยว ไม่ซ้อนแล้ว', o7.length === 7 && o7.every(n => n === 0), o7);
  // ก7 รถเมล์ติดหลังรถที่จอดป้าย ช่องข้างว่าง: ไม่มีผู้เล่นนั่งแซงได้ตามปกติ มีผู้เล่นนั่งต้องรออยู่ช่องชิดขอบทาง (B378-15)
  const l7 = await A.ev(`(()=>{const G=${CC}.rgZ('mwc2'),L=Object.keys(G.bs).filter(l=>G.lane[l].nl>2);return L.map(l=>[l,${TT}.lcTry('mwc2',l,G.bs[l].s-150,0),${TT}.lcTry('mwc2',l,G.bs[l].s-150,1)])})()`);
  T('ก7 รถเมล์ที่ผู้เล่นนั่งไม่แซงออกจากช่องที่มีป้าย คันที่ไม่มีใครนั่งยังแซงได้', l7.length >= 2 && l7.some(q => q[1] !== q[0]) && l7.every(q => q[2] === q[0]), l7);
  const Z0 = await A.ev(`(()=>{const V=${DD}.cvOf('mwc2'),G=${CC}.rgZ('mwc2'),J=G.JN.slice().sort((a,b)=>(b.b[2]-b.b[0])*(b.b[3]-b.b[1])-(a.b[2]-a.b[0])*(a.b[3]-a.b[1]))[0],g=G.XG.filter(g=>g.hz&&g.sig.big&&g.b1-g.b0>=30&&g.sig.g===J.g).sort((a,b)=>a.c0-b.c0)[0];return {X:V.X0,Y:V.Y0,J:J.b,g}})()`), gx = Z0.g, cx = Math.round((gx.c0 + gx.c1) / 2);
  const put = (x, y, f) => A.ev(`(posAllow(),S.x=${Z0.X + x},S.y=${Z0.Y + y},S.f=${f || 4},posNote(),walk=false,goal=null,mode='play',mn=null,1)`);
  const lit = `${CC}.sgW(${J(gx.sig)},${NOW})`, toRed = () => wait(A, `(()=>{const s=${lit};return !s.w&&s.left>12&&s.left<44})()`, 95000), toWalk = () => wait(A, `(()=>{const s=${lit};return s.w&&s.left>24})()`, 95000);
  await put(cx, gx.b0 - 12); await sleep(2500); await toRed();
  const y1 = await hear(A, async () => { await put(cx, gx.b0 - 2); await sleep(1500); }, 800);
  T('ข1 มายืนปากทางข้ามตอนไฟแดง เกมบอกไฟแดงและเวลาที่ต้องรอ', y1.some(t => /^ทางม้าลาย .*แดง รอ \d+ วินาที$/.test(t)), y1);
  await A.ev(`(${SG}.SG.hear=[],window.__b0=${SG}.SG.bp,1)`); await sleep(7000);
  const h1 = await A.ev(`({h:${SG}.SG.hear.splice(0),bp:${SG}.SG.bp-window.__b0,id:${J(gx.id)}})`), r1 = h1.h.filter(h => h[1] === gx.id);
  T('ข2 ไฟคนแดง เสาดังต่ำช้า 2 วินาทีครั้ง ลำโพงเล่นจริง', r1.length >= 2 && r1.length <= 5 && r1.every(h => h[2] === 'r' && h[4] === 2000) && h1.bp >= r1.length, h1);
  const y2 = await hear(A, async () => { await toWalk(); await sleep(900); }, 800);
  T('ข3 ไฟเปลี่ยนเป็นเขียว บอกว่าข้ามได้ทันที', y2.some(t => /^ไฟเขียว ข้ามได้ \d+ วินาที$/.test(t)), y2);
  await A.ev(`(${SG}.SG.hear=[],1)`); await sleep(5000); const h2 = (await A.ev(`${SG}.SG.hear.splice(0)`)).filter(h => h[1] === gx.id);
  T('ข4 ไฟคนเขียว เสาดังสูงถี่ครึ่งวินาทีครั้ง', h2.length >= 8 && h2.length <= 12 && h2.every(h => h[2] === 'w' && h[4] === 500), h2.length);
  const y3 = await hear(A, async () => { await A.press('t', 1200); }, 800);
  T('ข5 กด T ที่ทางข้าม บอกไฟก่อน แล้วบอกรถ ไม่เกิน 200 ตัวอักษร', y3.some(t => /ไฟ(เขียว ข้ามได้ เหลือ|แดง รอ) \d+ วินาที/.test(t) && t.length <= 200), y3);
  await toRed(); await put(cx, gx.b0 - 6); await A.ev(`(window.__tr=[],window.__ti=setInterval(()=>{const s=${lit};window.__tr.push([S.y-${Z0.Y},s.w,Math.round(s.left)])},100),window.__em=${TT}.TF.emergN,window.__po=${TT}.TF.pedOut,1)`);
  const y4 = await hear(A, async () => { await A.ev(`(goal={n:'ฝั่งตรงข้าม',x:${Z0.X + cx},y:${Z0.Y + gx.b1 + 3},z:'mwc2'},walk=true,1)`); await wait(A, `S.y>=${Z0.Y + gx.b1 + 1}&&!walk`, 110000); }, 800);
  const tr = await A.ev(`(clearInterval(window.__ti),{t:window.__tr,em:${TT}.TF.emergN-window.__em,po:${TT}.TF.pedOut-window.__po,y:S.y-${Z0.Y}})`), on = tr.t.filter(p => p[0] >= gx.b0 && p[0] <= gx.b1);
  T('ข6 เดินอัตโนมัติถึงทางข้ามตอนไฟแดง รอไฟเขียวแล้วข้ามจนถึงเอง ไม่ก้าวลงถนนตอนไฟแดง', tr.y > gx.b1 && on.length > 5 && on.every(p => p[1]) && y4.some(t => /รอไฟคนข้าม \d+ วินาที/.test(t)), [tr.y, on[0], on[on.length - 1], y4]);
  T('ข7 ระหว่างข้ามตอนไฟเขียวไม่มีรถพุ่งใส่ ไม่มีรถทับ', tr.em === 0 && tr.po === 0, [tr.em, tr.po]);
  // ---------- ก4 ไฟของรถ: เฝ้ารถจริงหนึ่งรอบไฟ ----------
  await put(cx, gx.b0 - 12);
  await A.ev(`(()=>{const R=window.__W={run:[],box:0,j:new Set(),red:0,n:0,L:new Map()};R.iv=setInterval(()=>{try{const G=${TT}.rg(),L=${TT}.LS(),C=${CC};R.n++;for(const u of L.V){const l=G.lane[u.ln];if(!l)continue;if(l.nl===4&&u.v>2)R.j.add(l.j);if(u.why==='red')R.red++;const o=R.L.get(u.id);R.L.set(u.id,[u.ln,u.s,Date.now()]);if(!o||o[0]!==u.ln||Date.now()-o[2]>900)continue;for(const k of l.sg)if(k.J&&o[1]<=k.s&&u.s>k.s+1){const a=C.sgB(k,L.simT),b=C.sgB(k,L.simT-2500);if(a.c==='r'&&b.c==='r')R.run.push([u.id,u.ln,Math.round(u.s),a.left])}for(const k of l.sg)if(k.J&&!k.mid&&u.v<.2&&u.s>k.s+8&&u.s-u.P.len<k.e-3&&C.sgB(k,L.simT).c==='r'&&C.sgB(k,L.simT-15000).c==='r')R.box++}}catch(e){R.err=e.message}},250);return 1})()`);
  await sleep(92000); const w = await A.ev(`(clearInterval(window.__W.iv),{run:window.__W.run.slice(0,5),nr:window.__W.run.length,box:window.__W.box,j:Array.from(window.__W.j).sort(),red:window.__W.red,n:window.__W.n,err:window.__W.err||'',V:${TT}.LS().V.length})`);
  T('ก4 เฝ้ารถจริงครบหนึ่งรอบไฟ ไม่มีคันไหนฝ่าไฟแดง มีรถจอดรอไฟจริง', !w.err && w.nr === 0 && w.red > 50, w); T('ก5 รถวิ่งครบทั้งสี่ช่อง และไม่จอดขวางกลางสี่แยก', w.j.join() === '0,1,2,3' && w.box === 0, [w.j, w.box]);
  // ข9 รอบ 387 (B387-03): คนข้ามทันทีที่ไฟคนเขียว 150 ครั้ง เวลาเริ่มคงที่ ไม่ขึ้นกับเวลาที่รัน รถที่ออกจากซอยติดทางข้ามและรถที่ค้างในแยกต้องไม่ถึงตัวคน
  const x9 = await A.ev(`(()=>{const F=${TT},C=${CC},g=${J(gx)},cx=${cx},o=[0,0,0];for(let k=0;k<150;k++){const b=1798822800000+k*97000;let tw=0;for(let j=40;j<200&&!tw;j++)if(C.sgW(g.sig,b+j*1000).w&&!C.sgW(g.sig,b+j*1000-1000).w)tw=b+j*1000;if(!tw)continue;const go=tw+(k%7)*400,r=F.xwTry('mwc2',tw-35000,48,t=>{const i=Math.floor((t-go)/140);return {l:cx,t:i<0?g.b0-2:Math.min(g.b1+3,g.b0-1+i),me:1}});o[0]++;o[1]+=r[0];o[2]+=r[1]}return o})()`);
  T('ข9 ข้ามตอนไฟคนเขียว 150 ครั้ง ไม่มีรถเบรกฉุกเฉินใส่คนและไม่มีรถทับ', x9[0] > 140 && x9[1] === 0 && x9[2] === 0, x9);
  // ---------- ง ป้ายรถเมล์ ----------
  const bs = await A.ev(`(()=>{const q=${SG}.gOf(),L=W.filter(w=>w&&w.npc==='mwbus'&&w.z==='mwc2');const w=L.find(w=>/E/.test(w.bln))||L[0];return {n:L.length,w:{x:w.x,y:w.y,n:w.n,ln:w.bln},s:q.G.bs[w.bln].s,sd:q.V.tileL(w.x-q.V.X0,w.y-q.V.Y0)===q.V.T.SIDE}})()`);
  T('ง1 ป้ายรถเมล์ครบสี่ทิศ อยู่บนทางเท้า มีชื่อถนนและทิศ', bs.n === 4 && bs.sd && /^ป้ายรถเมล์.+ขาไปทาง(เหนือ|ใต้|ตะวันออก|ตะวันตก)$/.test(bs.w.n), bs);
  await put(bs.w.x - Z0.X, bs.w.y - Z0.Y + (1), 0); await A.ev(`(S.x=${bs.w.x}+1,S.y=${bs.w.y},posNote(),1)`);
  await A.ev(CUT(`u.ln==='${bs.w.ln}'&&u.P.stop`)); // ไม่ให้มีรถจอดป้ายอยู่ก่อน
  await wait(A, `(()=>{const u=${SG}.busNext('${bs.w.ln}',${TT}.rg().bs['${bs.w.ln}'].s);return !(u&&(u.bsT||u.bdo))})()`, 60000); // รอบ 380 (B380-07 ตัวแก้ของรอบ 379): CUT ถอนรถจากรายการ V แต่ดัชนีช่องทาง by ที่ busNext ของเกมอ่านยังมีรถคันนั้นจนรอบถัดไป กดทันทีจึงได้ขึ้นรถที่ถอนแล้ว รอจนเกมเองไม่เห็นรถจอดก่อนกด
  const y5 = await hear(A, async () => { await A.press('enter', 1200); }, 600); await A.ev("(window.__MW.sys.ride.dropH(''),1)")/* รอบ 388: กด Enter คือเริ่มรอรถ เกมจะเรียกรถมาให้ เลิกรอก่อน ข้อถัดไปวางรถเอง */; T('ง2 กด Enter ที่ป้าย บอกว่ารถเมล์คันต่อไปอยู่ไหน', y5.some(t => /กำลังมา อีก \d+ ก้าว|ยังไม่มีรถเมล์มา|จอดที่ป้ายแล้ว/.test(t)), y5);
  await A.ev(`(()=>{const L=${TT}.LS(),G=${TT}.rg(),q=G.bs['${bs.w.ln}'];${CUT(`u.ln==='${bs.w.ln}'&&(u.P.stop||u.s>q.s-90&&u.s<q.s+15)`)};return 1})()`);
  const y6 = await hear(A, async () => { await wait(A, `(()=>{const L=${TT}.LS(),u=L.V.find(u=>u.id==='busT378'),q=${TT}.rg().bs['${bs.w.ln}'];if(!u){if(!L.pend.some(q=>q.id==='busT378'))L.pend.push({id:'busT378',t:'bus',ln:'${bs.w.ln}',mode:'thru',plan:[{ln:'${bs.w.ln}',at:'exit'}],at:L.simT});return 0}u.bs=u.bs||{};u.bs[q.id]=u.bs[q.id]===2?2:1;if(u.s<q.s-70&&!L.V.some(w=>w!==u&&w.ln===u.ln&&w.s>q.s-95&&w.s<q.s+10)){u.s=q.s-70;u.v=8}return 1})()`, 60000); await wait(A, `(${TT}.LS().V.find(u=>u.id==='busT378')||{}).bdo===1`, 60000); await sleep(1500); }, 500);
  const bu = await A.ev(`(()=>{const u=${TT}.LS().V.find(u=>u.id==='busT378');return u?{v:u.v,bdo:u.bdo,d:Math.round(${TT}.rg().bs['${bs.w.ln}'].s-u.s)}:null})()`);
  T('ง3 รถเมล์เข้าป้ายจริง จอดสนิท เปิดประตู เกมบอกคนที่รอ', bu && bu.v < .3 && bu.bdo === 1 && Math.abs(bu.d) <= 3 && y6.some(t => /จอดที่ป้าย/.test(t)), [bu, y6]);
  // ขึ้นนั่งรถเมล์คันที่จอดอยู่จริง ไปลงป้ายของผืนถัดไป
  const y8 = await hear(A, async () => { await A.press('enter', 900); await wait(A, `${RI}.on`, 12000); }, 400), b1 = await A.ev(`({on:${RI}.on,d:${RI}.u?Math.hypot(S.x-${RI}.u.x,S.y-${RI}.u.y):99})`);
  T('ง4 ประตูเปิดอยู่ กด Enter ขึ้นนั่งรถเมล์ได้ ตัวอยู่ที่ตัวรถ', b1.on === 1 && b1.d < 7 /* รอบ 388: ยืนที่ประตูหน้า ไม่ใช่กลางรถ */ && y8.some(t => /^ขึ้นรถเมล์.*ไปทาง/.test(t)), [b1, y8]);
  await A.ev(`(()=>{const R=window.__B={z:[],mx:0,hit:0,k:{}};R.e0=${TT}.TF.emergN;R.iv=setInterval(()=>{const B=${RI};if(!B.on)return;const u=B.u;{const l=u&&(${TT}.rg().lane[u.ln]||{});if(u&&R.ln&&R.ln!==u.ln&&R.kb===1&&R.zz===window.__MW.zid&&l.kerb===0)R.out=(R.out||0)+1;if(u){R.ln=u.ln;R.kb=l.kerb;R.zz=window.__MW.zid}}if(!R.z.includes(window.__MW.zid))R.z.push(window.__MW.zid);if(u)R.mx=Math.max(R.mx,Math.hypot(S.x-u.x,S.y-u.y));if(u)R.v=Math.max(R.v||0,u.v)},200);return 1})()`);
  const y9 = await hear(A, async () => { await wait(A, `${RI}.u&&${RI}.u.v>4`, 60000); await A.press('left', 500); await A.press('enter', 500); const tb = Date.now(); await wait(A, `${RI}.u&&${RI}.u.bsT&&${RI}.u.bdo&&${RI}.u.v<.3`, 420000); console.log('วัดได้ ขอลงแล้วรถจอดหลัง ' + Math.round((Date.now() - tb) / 1000) + ' วินาที');/* B390-12 ชั่วโมงเร่งด่วนรถติด */ await sleep(600); await A.press('down', 500);/* รอบ 388 กฎเหล็กข้อ 64: เดินลงจากรถเอง */ await wait(A, `!${RI}.on`, 20000); await sleep(800); }, 800);
  const b2 = await A.ev(`(clearInterval(window.__B.iv),{z:window.__B.z,mx:+window.__B.mx.toFixed(1),v:+(window.__B.v||0).toFixed(1),out:window.__B.out||0,on:${RI}.on,zid:window.__MW.zid,side:(()=>{const V=${DD}.cvOf(window.__MW.zid),p=V.loc(S.x,S.y);return V.tileL(p[0],p[1])===V.T.SIDE})()})`);
  T('ง5 นั่งรถเมล์ข้ามไปผืนถัดไป รถวิ่งจริง ตัวไปกับรถตลอด ไม่หลุดกลางถนน', b2.z.length >= 2 && b2.mx < 9 && b2.v > 6 && b2.out === 0 /* B378-15 ไม่ออกจากช่องชิดขอบทางจนเลยป้าย */, b2);
  T('ง6 ขอลงแล้วรถจอดป้ายหน้า ลงบนทางเท้า บอกชื่อป้าย', !b2.on && b2.side && y9.some(t => /^ขอลงแล้ว/.test(t)) && y9.some(t => /^ลงแล้ว .*ป้ายรถเมล์/.test(t)), [b2, y9]);
  // ---------- ค คนขับ ----------
  await setv(A, 'cash', 60000); await tx(A, 'd.hun=900;d.thi=900;d.ene=900;d.crT=0;d.crE=0'); await A.ev(`(posAllow(),S.x=12300,S.y=40326,posNote(),1)`); await sleep(1500); await A.ev(`(${CR}.rent(${CR}.CT.findIndex(t=>t.k==='eco')),1)`); await sleep(1000); await put(cx, gx.b0 - 12); await sleep(2500);
  const Ln = await A.ev(`(()=>{const G=${CC}.rgZ('mwc2'),J=G.JN.slice().sort((a,b)=>(b.b[2]-b.b[0])*(b.b[3]-b.b[1])-(a.b[2]-a.b[0])*(a.b[3]-a.b[1]))[0],L=G.order.map(i=>G.lane[i]).find(L=>L.nl===4&&L.dx===1&&L.j===1),k=L.sg.find(k=>!k.mid&&k.g===J.g);return {y:Math.round(L.ay),x:Math.round(L.ax+k.s),k,id:L.id}})()`);
  const car = (x, y, h) => A.ev(`(()=>{const C=${CR}.C;posAllow();C.x=${Z0.X}+${x};C.y=${Z0.Y}+${y};C.h=${h};C.on=1;C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.has=1;C.ld=1;C.eng=1;C.stU=0;C.g=1;C.f=40;C.tr=[[C.x,C.y,${h}]];S.x=C.x;S.y=C.y;S.f=${h};posNote();walk=false;goal=null;mode='play';mn=null;${CUT(`u.ln==='${Ln.id}'&&Math.abs(u.x-C.x)<130`)};return 1})()`);
  const cRed = lo => wait(A, `(()=>{const s=${CC}.sgB(${J(Ln.k)},${NOW});return s.c==='r'&&s.left>${lo}&&s.left<${lo + 8}})()`, 95000);
  await cRed(16); await car(Ln.x - 70, Ln.y, 2);
  await A.ev(`(window.__ct=[],window.__ci=setInterval(()=>{const C=${CR}.C,s=${CC}.sgB(${J(Ln.k)},${NOW});window.__ct.push([C.x-${Z0.X},+C.v.toFixed(1),s.c,C.auto])},200),1)`);
  const y7 = await hear(A, async () => { await A.ev(`(${CR}.autoGo({n:'ฝั่งตะวันออก',x:${Z0.X + Ln.x + 95},y:${Z0.Y + Ln.y},z:'mwc2'}),1)`); await wait(A, `${CR}.C.x>${Z0.X + Ln.x + 40}`, 60000); await sleep(500); }, 800);
  const ct = await A.ev(`(clearInterval(window.__ci),window.__ct)`), line = Ln.x, redC = ct.filter(p => p[2] === 'r'), stopd = redC.filter(p => p[1] < .2 && p[0] > line - 9 && p[0] <= line);
  T('ค1 ขับอัตโนมัติเจอไฟแดง หยุดหลังเส้น ไม่ล้ำ เขียวแล้วไปต่อเองจนพ้นแยก', stopd.length >= 3 && !redC.some(p => p[0] > line) && ct[ct.length - 1][0] > line + 40, [line, redC[redC.length - 1], ct[ct.length - 1], stopd.length]);
  T('ค2 คนขับได้ยินว่าไฟแดงข้างหน้ากี่ก้าว และได้ยินตอนไฟเขียว', y7.some(t => /^ไฟแดงข้างหน้า \d+ ก้าว รอ \d+ วินาที$/.test(t)) && y7.includes('ไฟเขียว ไปได้'), y7);
  // ขับเองฝ่าไฟแดง
  await A.ev(`(${CR}.C.auto=0,${CR}.C.path=null,1)`); await cRed(20); await car(Ln.x - 60, Ln.y, 2);
  const ya = await hear(A, async () => { await sleep(600); await A.ev(`(()=>{const C=${CR}.C;C.v=11;C.th=1;return 1})()`); await wait(A, `${CR}.C.x>${Z0.X + Ln.x + 12}`, 15000); await sleep(600); }, 600);
  T('ค3 ขับเองเลยเส้นตอนไฟแดง เกมเตือนว่าฝ่าไฟแดง', ya.some(t => /^ไฟแดงข้างหน้า/.test(t)) && ya.some(t => /ฝ่าไฟแดง/.test(t)), ya);
  // เส้นทางขับอัตโนมัติไปอีกฝั่งของถนนใหญ่ ต้องไปกลับรถ ไม่ย้อนศร
  await car(60, Ln.y, 2); await A.ev(`(window.__rw=null,${CR}.findW({n:'ฝั่งขาเข้า',x:${Z0.X}+560,y:${Z0.Y}+311,z:'mwc2'},null,r=>{const G=${CC}.rgZ('mwc2'),C=${CR}.C,o={n:r&&r.p?r.p.length:0,wrong:0,ok:0};let v=[C.x,C.y];(r&&r.p||[]).forEach(p=>{const dx=p[0]-v[0],dy=p[1]-v[1],L=G.lanesAt(p[0],p[1]).map(i=>G.lane[i]);v=p;if(L.some(q=>q.dx===dx&&q.dy===dy))o.ok++;else if(L.length&&L.every(q=>q.dx===-dx&&q.dy===-dy))o.wrong++});window.__rw=o}),1)`);
  const rw = await wait(A, 'window.__rw', 20000); T('ค4 ขับอัตโนมัติไปอีกฝั่งของถนนใหญ่ ไม่ย้อนศร', rw && rw.n > 300 && rw.ok > 300 && rw.wrong <= 5, rw);
  await A.ev(`(()=>{const c=${CR},C=c.C;C.auto=0;C.path=null;C.th=0;C.v=0;c.getOff(1);return 1})()`); await sleep(900); await A.ev(`(${CR}.drop(),1)`); await put(cx, gx.b0 - 12); await sleep(1500);
  // ---------- จ ข้ามผืน ----------
  await put(592, gx.b0 - 3, 2); await sleep(1500); const c0 = await A.ev(`({z:window.__MW.zid,c:${TT}.TF.carry|0,i:${TT}.LS().V.filter(u=>u.x>${Z0.X + 560}&&u.x<${Z0.X + 640}).map(u=>u.id)})`);
  await put(606, gx.b0 - 3, 2); await wait(A, `window.__MW.zid!=='mwc2'&&window.__MW.zid!==''`, 5000); await sleep(600); const c1 = await A.ev(`({z:window.__MW.zid,c:${TT}.TF.carry|0,i:${TT}.LS().V.map(u=>u.id)})`), kept = c0.i.filter(i => c1.i.includes(i)).length;
  T('จ1 เดินข้ามไปผืนข้างๆ รถที่วิ่งอยู่ตรงเส้นแบ่งเป็นคันเดิมวิ่งต่อ ไม่หายไป', c1.z !== c0.z && c1.c > c0.c && (c0.i.length < 2 || kept >= c0.i.length * .5), [c0.z, c1.z, c0.i.length, kept, c1.c - c0.c]);
  // ---------- ฉ ----------
  await sleep(1500); const ru = await rules(A), ck = await chk(A), all = [].concat(y1, y2, y3, y4, y5, y6, y7, y8, y9, ya);
  T('ฉ1 ตัวกันเงียบ ไม่มีข้อผิดพลาด ไม่มีคำเสีย', !ru.bad.length && !ck.length && !badSay(all).length, [ru, ck, badSay(all)]);
  console.log('วัดได้ จราจร ' + J(await A.ev(`(()=>{const F=${TT}.TF;return {avg:+F.avg.toFixed(2),max:+F.msMax.toFixed(1),V:${TT}.LS().V.length,err:F.err,u:F.uGive|0}})()`)));
  await H.close(); done('รอบ 378 ถนน 8 ช่องทาง ไฟแดง และรถเมล์ของเมืองหลวง');
})().catch(e => { console.error('CRASH', e); process.exit(1); });
