'use strict';
// ชุดทดสอบรอบ 388 งาน 43 (ผู้บงการสั่ง 1 ม.ค. 2570 23:49 รถรับส่งต้องมารับจริง จอดจริง ขึ้นไปเดินหาเบาะ รถค่อยๆ ออกตัว จอดตามป้าย ห้ามวาร์ป / 2 ม.ค. 00:24 ค่ารถตามระยะทาง)
// แบบผู้เล่นจริง 2 เครื่อง A ขึ้นรถ B ยืนดูและฟังอยู่ข้างป้าย บนผืนจริงของเมืองหลวง กดปุ่มจริงทุกขั้น
// ก ทางของแท็กซี่และจุดจอดครบทุกผืน   ข รถเมล์ที่ศาลา   ค รถเมล์คันที่สองเดินหาเบาะเอง   ง แท็กซี่ข้ามย่าน   จ ลงกลางทาง   ฉ สะพานลอย   ช ตัวกันและตัวซ่อม
// ข้อที่จับการวาร์ป: จดตำแหน่งทุก 40 มิลลิวินาทีตลอดทุกการเดินทาง ขยับเกินหนึ่งคันรถต่อจังหวะ = ตก
// ใช้: node --no-warnings tools/tests-r209/r388/t_ride388.js index.html   ต้องขึ้น ผ่าน 29 ไม่ผ่าน 0
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { T, done, mustSee } = require('../r201/lib'), { boot, hear, rules, chk, setv, g, sleep, badSay, pick, menuAt } = require('../r218/lib218');
const RD = 'window.__MW.sys.ride', TT = 'window.__MW.sys.traffic', DD = 'window.__MW.sys.dist', CP = 'window.__MW.sys.capital', J = JSON.stringify;
const wait = async (A, e, ms) => { const t = Date.now(); for (;;) { const v = await A.ev(e); if (v && !v.__err) return v; if (Date.now() - t > ms) return false; await sleep(120); } };
const ALL = [], say = async (A, f, ms) => { const y = await hear(A, f, ms || 400); ALL.push(...y); return y; };
// ไปยืนในผืนแล้วรอจนผืนตื่นและจราจรสลับมาที่ผืนนี้
const go = async (A, z, l, t) => { await A.ev(`(${DD}.cvOf('${z}').tileL(0,0),(()=>{const c=${CP}.zones.get('${z}');posAllow();S.x=c.X0+${l};S.y=c.Y0+${t};S.f=4;posNote();walk=false;goal=null;mode='play';mn=null})(),1)`); await wait(A, `${TT}.cid()==='${z}'&&${TT}.LS().simT>0`, 20000); };
const at = async (A, z, npc, i) => A.ev(`(()=>{const c=${CP}.zones.get('${z}'),w=W.filter(w=>w&&w.z==='${z}'&&w.npc==='${npc}')[${i || 0}];if(!w)return null;const n=w.y-c.Y0<300;posAllow();S.x=w.x;S.y=w.y+(n?1:-1);S.f=n?0:4;posNote();walk=false;goal=null;mode='play';mn=null;const s=${RD}.stopOf(w);return {n:w.n,x:w.x,y:w.y,ln:s&&s.ln,s:s&&s.s,d:s&&s.d,e:s&&s.e}})()`);
// ตัวจดการขยับ: mx ก้าวที่ไกลสุดต่อจังหวะ vx ความเร็วรถที่เพิ่มขึ้นมากสุดต่อวินาทีตอนออกตัว n จำนวนครั้งที่ขยับ z ผืนที่ผ่าน
const track = A => A.ev(`(()=>{if(window.__tk)clearInterval(window.__tk.iv);const K=window.__tk={mx:0,n:0,z:[],at:null,dv:0,v:[],off:0};let x=S.x,y=S.y,lv=null,lt=0,hit=Date.now();K.iv=setInterval(()=>{const t=Date.now(),d=Math.hypot(S.x-x,S.y-y);if(d){K.n++;if(t-hit<400&&d>K.mx){K.mx=d;K.at=[x,y,S.x,S.y]}}hit=t;x=S.x;y=S.y;const z=window.__MW.zid;if(!K.z.includes(z))K.z.push(z);const R=${RD}.RI,u=R.on&&R.u;if(u){if(Math.hypot(S.x-u.x,S.y-u.y)>9)K.off++;const s=${TT}.LS().simT;if(lv===null||s-lt>=1000){if(lv!==null)K.dv=Math.max(K.dv,(u.v-lv)/((s-lt)/1000));lv=u.v;lt=s}}else lv=null},40);return 1})()`);
const trk = A => A.ev('(clearInterval(window.__tk.iv),{mx:+window.__tk.mx.toFixed(1),n:window.__tk.n,z:window.__tk.z,at:window.__tk.at,dv:+window.__tk.dv.toFixed(1),off:window.__tk.off})');
const side = A => A.ev(`(()=>{const V=${DD}.cvOf(window.__MW.zid),p=V&&V.loc(S.x,S.y),k=p?V.tileL(p[0],p[1]):-1;return k===V.T.SIDE||k===V.T.PLAZA||k===V.T.PATH})()`);
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_ride388.js ไฟล์เกม'); process.exit(2); }
  const { H, X } = await boot(file, [['คนขึ้นรถสามแปดแปด', 't388a@test.x'], ['คนยืนดูสามแปดแปด', 't388b@test.x']]), A = X[0], B = X[1];
  await setv(A, 'cash', 3000); await setv(B, 'cash', 3000);
  // ---------- ก ทุกผืน ----------
  const st0 = await A.ev(`${RD}.selfT()`); T('ก1 ข้อทดสอบตัวเองของรถรับส่งผ่าน แท็กซี่หาทางไปได้ทุกย่านจากทุกย่าน', Array.isArray(st0) && st0.length === 0, st0);
  const ids = await A.ev(`Array.from(${CP}.zones.keys())`), z9 = [];
  for (const z of ids) { await go(A, z, 300, 281); await sleep(400);
    z9.push(await A.ev(`(()=>{const R=${RD},T=${TT},C=${CP},G=T.rg(),V=${DD}.cvOf('${z}'),k=C.zones.get('${z}').o.k,o={z:'${z}',no:[],far:0,bad:[],n:0,pt:[],p:0},M=R.adj()['${z}']||{},OP={E:'W',W:'E',N:'S',S:'N'},LN=G.order.map(i=>G.lane[i]).filter(L=>L.kerb&&L.nl>2);
      for(const L of LN){const h=L.carr,U=k==='c'?['E','W','N','S']:k==='t'?(h==='W'?['N','E']:h==='S'?['E']:[h]):[h,OP[h]];for(const d of U)if(M[d]&&!T.planTo(L.id,20,T.toExit(d),14,L.id))o.no.push(L.id+' ไป '+d)}
      const P=(window.__MW.sys.cplan.of('${z}')||{h:[]}).h,CPL=window.__MW.sys.cplace;for(const b of P){if(/^(pgren|psign|ptoil)$/.test(b.k))continue;const f=CPL.front('${z}',b);let best=1e9;for(const L of LN){const g=R.dropOf({ln:L.id,s:20,v:8},{z:'${z}',x:f[0],y:f[1]});if(!g)continue;const q=G.lane[g.ln];best=Math.min(best,Math.hypot(V.X0+q.ax+q.dx*g.s-f[0],V.Y0+q.ay+q.dy*g.s-f[1]))}o.n++;if(best>1e8)o.bad.push(b.n);else o.far=Math.max(o.far,Math.round(best))}
      W.filter(w=>w&&w.z==='${z}'&&/^(mwpbs|mwptx|mwbus)$/.test(w.npc||'')).forEach(w=>{o.p++;const s=R.stopOf(w),len=w.npc==='mwptx'?5:12,L=s&&G.lane[s.ln];if(!s||!s.d||!L||!L.kerb||L.xw.some(x=>s.s>x.cs-1&&s.s-len<x.ce+.5)||L.sg.some(x=>x.J&&s.s>x.s&&s.s-len<x.e)){o.pt.push(w.n);return}const p=V.loc(s.d[0],s.d[1]),c=V.tileL(p[0],p[1]);if(c!==V.T.SIDE&&c!==V.T.PLAZA&&c!==V.T.PATH)o.pt.push(w.n+' ประตูไม่อยู่บนทางเท้า')});return o})()`)); }
  // คันที่มีจุดเลี้ยวก่อนถึงจุดจอด ต้องถูกเปลี่ยนแผนให้มาถึงจุดจอด ไม่เลี้ยวหนีไปก่อน (B388-03)
  await go(A, 'mwc2', 553, 279); await sleep(1500); const gt = await A.ev(`(()=>{const T=${TT},R=${RD},w=W.find(w=>w&&w.z==='mwc2'&&w.npc==='mwptx'),s=R.stopOf(w),L=T.LS(),x=T.rg().lane[s.ln].tn.filter(q=>q.s<s.s).pop();for(let i=L.V.length-1;i>=0;i--)if(L.V[i].ln===s.ln)L.V.splice(i,1);T.idx();const u=T.add('taxi',s.ln,s.s-170,8,{id:'taxiT388'});u.plan=[{ln:s.ln,at:'turn',s:x.s,to:x.to,sIn:x.sIn,box:x.box,cross:[],gw:[]}];const a=T.goesTo(u,s.s),v=T.svcPut({id:'tทดสอบ',t:'taxi',ln:s.ln,s:s.s}),b=!!v&&T.goesTo(v,s.s);if(v)v.gone=1;u.gone=1;return {turn:x&&Math.round(x.s),s:Math.round(s.s),a,same:v===u,b}})()`);
  // แท็กซี่ที่อยู่ช่องกลางหรือช่องขวา ต้องเข้าช่องที่ต้องเลี้ยวหรือจอดได้ทันในรถจริงของสามผืน (B388-06 รุ่นก่อนแก้ถึงที่หมาย 62 จาก 100 เที่ยว)
  const nv = []; for (const z of ['mww4', 'mwc6', 'mwc2']) { await go(A, z, 300, 281); await sleep(300); nv.push(await A.ev(`(()=>{const T=${TT},R=${RD},C=${CP},G=T.rg(),F=window.__MW.sys.cplace.front,P=window.__MW.sys.cplan.of('${z}').h.filter(b=>!/^(pgren|psign|ptoil)$/.test(b.k)),O=[],B=[];let i=0;
      for(let k=0;k<3;k++){for(const id of G.order){const L=G.lane[id];if(!(L.nl>2))continue;const b=P[(i++*7+k*13)%P.length],f=F('${z}',b),g=R.dropOf({ln:id,s:20,v:12},{z:'${z}',x:f[0],y:f[1]});if(g)O.push({ln:id,s:20,v:12,g:{ln:g.ln,s:g.s}})}}
      for(let j=0;j<O.length;j+=3)B.push(...T.rideTry('${z}',1796680800000+j*61000,O.slice(j,j+3),420).map((r,q)=>Object.assign(r,{o:O[j+q]})));return {z:'${z}',n:B.length,ok:B.filter(r=>r.ok).length,bad:B.filter(r=>!r.ok).slice(0,4)}})()`)); }
  T('ก5 แท็กซี่ช่องกลางและช่องขวาเข้าช่องที่ต้องเลี้ยวหรือจอดได้ทัน ถึงที่หมายไม่ต่ำกว่า 95 ใน 100 เที่ยว', nv.every(q => q && q.n >= 20) && nv.reduce((a, q) => a + q.ok, 0) >= .95 * nv.reduce((a, q) => a + q.n, 0), nv);
  T('ก2 ทุกผืนแท็กซี่ออกไปได้ทุกทิศที่มีถนนต่อ', z9.length === 15 && z9.every(o => o && o.no && !o.no.length), z9.filter(o => !o || !o.no || o.no.length));
  T('ก3 อาคารทุกหลังมีจุดจอดของแท็กซี่ที่ไปถึงได้ ไกลสุดไม่เกิน 190 ก้าว', z9.every(o => o.n > 2 && !o.bad.length && o.far <= 190), z9.map(o => [o.z, o.n, o.far, o.bad.slice(0, 3)]));
  T('ก4 ป้าย ศาลา สถานีขนส่ง และจุดจอดแท็กซี่ทุกจุด ประตูรถอยู่ที่ทางเท้า รถไม่จอดทับทางม้าลายหรือทางแยก', z9.reduce((a, o) => a + o.p, 0) >= 60 && z9.every(o => !o.pt.length) && gt.turn < gt.s && gt.a === false && gt.same && gt.b, [gt, z9.map(o => [o.z, o.p, o.pt])]);
  // ---------- ข รถเมล์ที่ศาลาของย่านการเงิน ----------
  await go(A, 'mwc2', 120, 279); await go(B, 'mwc2', 132, 281); await sleep(2500); const w1 = await at(A, 'mwc2', 'mwpbs', 0); await B.ev(`(posAllow(),S.x=${w1.x}+5,S.y=${w1.y}+3,posNote(),1)`); await mustSee(A, B, 20000); await sleep(600); await track(A); let c0 = await g(A, 'cash');
  const y1 = await say(A, async () => { await A.press('enter', 900); }); const p0 = await A.ev('[S.x,S.y]');
  T('ข1 กด Enter ที่ศาลา บอกว่ารถอยู่ไหน ไปทางไหน ราคาเริ่ม 8 บาท ยังไม่เสียเงินและยังยืนที่เดิม', y1.some(t => /(กำลังมา|ยังไม่มีรถเมล์มา).* ไป(เหนือ|ใต้|ตะวันออก|ตะวันตก) เริ่ม 8 บาท/.test(t)) && await g(A, 'cash') === c0 && Math.hypot(p0[0] - w1.x, p0[1] - w1.y) < 3, [y1, p0, w1]);
  const first = await wait(A, `(()=>{const h=${RD}.HL,u=h.u;return u?{d:Math.round(h.st.ln===u.ln?h.st.s-u.s:999),t:u.t,v:u.v,ln:u.ln}:null})()`, 60000);
  const y2 = await say(A, async () => { await wait(A, `${RD}.HL.arr`, 200000); }, 900), ar = await A.ev(`(()=>{const h=${RD}.HL,u=h.u;return {arr:h.arr,d:u?Math.abs(u.s-h.st.s):99,v:u?u.v:9,dr:u?u.bdo:0,inV:u?${TT}.LS().V.includes(u):false,x:S.x,y:S.y}})()`);
  T('ข2 รถเมล์คันจริงวิ่งมาจากไกล จอดสนิทที่ศาลา เปิดประตู แล้วเกมบอก', first && first.d >= 40 && ar.arr === 1 && ar.d < 4 && ar.v < .3 && ar.dr === 1 && ar.inV && y2.some(t => /จอดที่ป้ายแล้ว ไปทาง/.test(t)), [first, ar, y2]);
  const b1 = await wait(B, `${RD}.RH.size===1&&${TT}.LS().V.filter(u=>u.P.stop&&u.bsT&&u.v<.3&&Math.hypot(u.x-S.x,u.y-S.y)<25).length`, 30000);
  T('ข3 คนที่ยืนข้างป้ายอีกเครื่องหนึ่ง ได้ยินรถเมล์จอดรับที่ป้ายเดียวกัน', !!b1, await B.ev(`[${RD}.RH.size,${RD}.R.rx,${TT}.LS().V.filter(u=>u.P.stop).map(u=>[u.id,Math.round(u.x-S.x),Math.round(u.y-S.y),+u.v.toFixed(1)]).slice(0,5)]`));
  const y3 = await say(A, async () => { await A.press('enter', 300); await wait(A, `${RD}.RI.on`, 20000); }, 500), in1 = await A.ev(`(()=>{const r=${RD}.RI;return {on:r.on,sit:r.sit,r:r.r,rn:r.rn,free:r.oc.filter(x=>!x).length,d:r.u?Math.hypot(S.x-r.u.x,S.y-r.u.y):99,ped:${TT}.ped().some(p=>p.me)}})()`);
  T('ข4 กด Enter เดินไปที่ประตู ขึ้นแล้วยืนที่ประตู ยังไม่ได้นั่ง มีแถวเบาะและเบาะว่าง รถคันอื่นไม่นับว่าเป็นคนบนถนน', in1.on === 1 && !in1.sit && in1.r === 0 && in1.rn >= 2 && in1.free >= 1 && in1.d < 7 && !in1.ped && y3.some(t => /^ขึ้นรถ.+แล้ว ไปทาง/.test(t)), [in1, y3]);
  await A.ev(`(window.__rw=[],window.__ri=setInterval(()=>{const r=${RD}.RI,u=r.u;if(u)window.__rw.push([r.r,r.sit,+u.v.toFixed(2)])},100),1)`);
  const y4 = await say(A, async () => { await wait(A, `${RD}.RI.sit`, 20000); }, 500), rw = await A.ev('window.__rw');
  T('ข5 ไม่กดอะไร ตัวละครเดินในรถทีละแถวไปนั่งเบาะว่างเอง รถจอดรอจนนั่ง', y4.some(t => /^นั่งเบาะ(ซ้าย|ขวา)แถว \d/.test(t)) && rw.every(q => q[1] || q[2] < .3) && rw.every((q, i) => !i || Math.abs(q[0] - rw[i - 1][0]) <= 1), [y4, rw.filter((q, i) => i % 5 === 0).slice(0, 12)]);
  const y5 = await say(A, async () => { await wait(A, `${RD}.RI.u&&${RD}.RI.u.v>6`, 60000); }, 300), vo = await A.ev(`({vo:!!${RD}.VO.v,cab:HOOK.cabinState().on,near:${TT}.near(S.x,S.y,15).some(q=>q.id===${RD}.RI.id)})`);
  T('ข6 นั่งแล้วรถออกตัวช้าๆ ได้ยินเครื่องจากในห้องโดยสาร เสียงข้างนอกทึบ', y5.some(t => /^รถออกแล้ว/.test(t)) && vo.cab === 1 && !vo.near && vo.vo, [y5, vo]);
  const y6 = await say(A, async () => { await A.press('enter', 500); await wait(A, `!${RD}.RI.on`, 260000); }, 900), t1 = await trk(A), c1 = await g(A, 'cash'); await A.ev('(clearInterval(window.__ri),1)');
  T('ข7 กด Enter ขอลง รถจอดป้ายหน้า ลุกเดินมาที่ประตู ลงที่ทางเท้า บอกชื่อป้าย', y6.some(t => /^ขอลงแล้ว/.test(t)) && y6.some(t => /^ลงแล้ว .*ป้ายรถเมล์.* จ่าย \d+ บาท$/.test(t)) && await side(A), y6);
  const pd = +((y6.find(t => /^ลงแล้ว/.test(t)) || '').match(/จ่าย (\d+) บาท/) || [])[1];
  T('ข8 จ่ายตอนลงตามระยะที่นั่งจริง เงินหักตรงกับที่บอก', pd >= 8 && pd <= 25 && c0 - c1 === pd, [pd, c0, c1]);
  T('ข9 ตลอดทางไม่มีการวาร์ป ขยับไม่เกินหนึ่งคันรถต่อจังหวะ ตัวอยู่ที่ตัวรถตลอด ออกตัวไม่กระชาก', t1.n > 60 && t1.mx <= 12 && t1.off === 0 && t1.dv <= 2.6, t1);
  // ---------- ค คันที่สอง เดินหาเบาะเอง แล้วเปลี่ยนใจลงก่อนรถออก ----------
  const w2 = await at(A, 'mwc2', 'mwbus', 0); await sleep(900); c0 = await g(A, 'cash'); await track(A); await say(A, async () => { await A.press('enter', 600); await wait(A, `${RD}.HL.arr||${RD}.RI.on`, 240000); if (!(await A.ev(`${RD}.RI.on`))) { await A.press('enter', 300); await wait(A, `${RD}.RI.on`, 20000); } }, 300);
  await A.ev(`(()=>{const r=${RD}.RI;if(r.rn<2)return;r.oc[0]=1;r.oc[1]=0;return 1})()`); // แถว 1 ซ้ายมีคน ขวาว่าง เพื่อให้ผลเหมือนกันทุกครั้ง
  const y7 = await say(A, async () => { await A.press('up', 450); await A.press('left', 450); await A.press('right', 450); await sleep(1300); await A.press('enter', 500); await wait(A, `!${RD}.RI.on`, 20000); }, 600), t2 = await trk(A);
  T('ค1 ลูกศรขึ้นเดินเข้าไปบอกเบาะว่าง เบาะที่มีคนนั่งนั่งไม่ได้ ฝั่งที่ว่างนั่งได้', y7.some(t => /^แถว 1 ขวาว่าง/.test(t)) && y7.some(t => /^เบาะ(ซ้าย)มีคนนั่ง/.test(t)) && y7.some(t => /^นั่งเบาะ(ขวา)แถว 1/.test(t)), y7);
  T('ค2 เปลี่ยนใจกด Enter ตอนรถยังจอด เดินกลับมาลงได้ จ่ายขั้นต่ำ 8 บาท ไม่วาร์ป', y7.some(t => /^ลงแล้ว .*จ่าย 8 บาท$/.test(t)) && c0 - await g(A, 'cash') === 8 && t2.mx <= 12 && await side(A), [y7, t2, w2]);
  // ---------- ง แท็กซี่ข้ามย่าน ----------
  const w3 = await at(A, 'mwc2', 'mwptx', 0); await B.ev(`(posAllow(),S.x=${w3.x}+5,S.y=${w3.y}+3,posNote(),1)`); await mustSee(A, B, 20000); await sleep(900); await track(A); c0 = await g(A, 'cash');
  const m1 = await menuAt(A); await pick(A, /^ย่านประตูเมือง$/); const m2 = await A.st(), tg = await A.ev(`(()=>{const P=window.__MW.sys.cplan.of('mwc1').h,F=window.__MW.sys.cplace.front;return P.filter(b=>!/^(pgren|psign|ptoil)$/.test(b.k)).map(b=>({n:b.n,f:F('mwc1',b)})).filter(q=>q.f[1]<39699&&q.f[1]>39640).sort((a,b)=>a.f[0]-b.f[0])[0]})()`);
  const it = m2.items.find(t => t.indexOf(tg.n + ' ') === 0) || '', fr = +(/ (\d+) บาท$/.exec(it) || [])[1];
  const y8 = await say(A, async () => { await pick(A, new RegExp('^' + tg.n.replace(/[()]/g, '.') + ' ' + fr + ' บาท$')); await sleep(900); });
  T('ง1 เลือกย่านและที่หมาย บอกราคาตามระยะก่อนเรียก เรียกแล้วยังไม่เสียเงินและยังยืนที่เดิม', m1.items.length === 16 && fr >= 35 && y8.some(t => /^เรียกแท็กซี่ไป.* แล้ว \d+ บาท/.test(t)) && await g(A, 'cash') === c0 && (await A.ev('S.x')) === w3.x, [it, y8]);
  const y9 = await say(A, async () => { await wait(A, `${RD}.HL.arr`, 260000); }, 500), tx = await A.ev(`(()=>{const u=${RD}.HL.u;return u?{t:u.t,v:u.v,d:Math.abs(u.s-${RD}.HL.st.s),m:u.cz&&u.cz.m,eng:u.cz&&u.cz.eng}:null})()`);
  T('ง2 แท็กซี่คันจริงขับมาจอดที่จุดจอด เครื่องติดอยู่', tx && tx.t === 'taxi' && tx.v < .3 && tx.d < 4 && tx.eng === 1 && y9.some(t => /^แท็กซี่.*มาถึงแล้ว/.test(t)), [tx, y9]);
  const b2 = await wait(B, `${TT}.LS().V.some(u=>/^t/.test(u.svc||'')&&Math.hypot(u.x-S.x,u.y-S.y)<30)`, 30000), rx0 = await B.ev('window.__MW.sys.car.RX?window.__MW.sys.car.RX.rx:0');
  const y10 = await say(A, async () => { await A.press('enter', 300); await wait(A, `${RD}.RI.on`, 20000); await wait(A, `${RD}.RI.u&&${RD}.RI.u.v>3`, 60000); await A.press('enter', 500); }, 500);
  const b3 = await wait(B, `!${TT}.LS().V.some(u=>/^t/.test(u.svc||''))&&(!window.__MW.sys.car.RX||window.__MW.sys.car.RX.rx>${rx0})`, 15000);
  T('ง3 คนที่ยืนข้างจุดจอดอีกเครื่อง ได้ยินแท็กซี่มาจอด แล้วได้ยินเครื่องของคันนั้นออกไปพร้อมผู้โดยสาร ไม่มีคันซ้ำค้างอยู่', !!b2 && !!b3, [b2, b3, rx0]);
  T('ง4 ขึ้นนั่งแล้วรถออก กด Enter บอกระยะที่เหลือ', y10.some(t => /^ขึ้นแท็กซี่แล้ว ไป/.test(t)) && y10.some(t => /อีกราว \d+ ก้าว/.test(t)), y10);
  const y11 = await say(A, async () => { await wait(A, `!${RD}.RI.on`, 600000); }, 900), t3 = await trk(A), e1 = await A.ev(`({z:window.__MW.zid,d:Math.round(Math.hypot(S.x-${tg.f[0]},S.y-${tg.f[1]}))})`), c3 = await g(A, 'cash');
  T('ง5 ถึงที่หมายข้ามย่าน ลงที่ทางเท้าใกล้ที่หมาย จ่ายตอนถึงตรงตามราคาที่บอก บอกทางไปที่หมาย', e1.z === 'mwc1' && e1.d <= 190 && await side(A) && c0 - c3 === fr && y11.some(t => new RegExp('^ถึง.* จ่าย ' + fr + ' บาท').test(t)), [e1, c0 - c3, fr, y11]);
  T('ง6 แท็กซี่วิ่งตามถนนจริงข้ามผืน ไม่วาร์ป ตัวอยู่ที่ตัวรถตลอด', t3.z.length >= 2 && t3.n > 60 && t3.mx <= 12 && t3.off === 0, t3);
  // แท็กซี่ที่หลงไปสุดขอบแผนที่ ต้องลงที่ทางเท้าใกล้สุดในผืนเดิม ไม่เสียเงิน ไม่ถูกพาออกนอกแผนที่ (B388-05 รุ่นก่อนแก้โผล่ที่หมู่บ้านเริ่มต้น)
  c0 = await g(A, 'cash'); const eg = await A.ev(`(()=>{const R=${RD},T=${TT},G=T.rg(),M=R.adj()[window.__MW.zid]||{},V=${DD}.cvOf(window.__MW.zid),L=G.order.map(i=>G.lane[i]).filter(L=>L.nl>2&&L.j===2&&L.end.kind==='exit'&&!M[L.carr])[0];if(!L)return null;let s9=L.len;while(s9>100&&!window.__MW.zone(Math.round(V.X0+L.ax+L.dx*s9),Math.round(V.Y0+L.ay+L.dy*s9)))s9--;s9-=40;const B=T.LS().V;for(let i=B.length-1;i>=0;i--)if(B[i].ln===L.id&&B[i].s>s9-60)B.splice(i,1);
    const u=T.add('taxi',L.id,s9,9,{id:'taxiขอบ'});u.cz=Object.assign(T.svcCz(L.id,s9),{ph:2,go:1});u.plan=[{ln:L.id,at:'exit'}];posAllow();S.x=Math.round(V.X0+L.ax+L.dx*u.s);S.y=Math.round(V.Y0+L.ay+L.dy*u.s);posNote();walk=false;goal=null;T.place?T.place():0;Object.assign(R.RI,{on:1,k:'taxi',u,id:u.id,e:{k:'c',m:0,eng:1,rpm:900,g:1,stU:0,thr:.5},ph:'ride',p:99,de:{z:'mww1',n:'ขอบ',x:S.x-400,y:S.y},dp:null,x:S.x,y:S.y,x0:S.x,y0:S.y,t0:Date.now(),ms:0});u.rider=1;u.nv=()=>null;return {ln:L.id,x:S.x,y:S.y,z:window.__MW.zid}})()`);
  const yg = await say(A, async () => { await wait(A, `!${RD}.RI.on`, 30000); }, 600), eh = await A.ev('({z:window.__MW.zid,x:S.x,y:S.y})');
  T('ง7 แท็กซี่ที่หลงไปสุดขอบแผนที่ ให้ลงที่ทางเท้าใกล้สุดในย่านเดิม ไม่เสียเงิน', eg && eh.z === eg.z && Math.hypot(eh.x - eg.x, eh.y - eg.y) < 90 && await side(A) && await g(A, 'cash') === c0 && yg.some(t => /^แท็กซี่ไปต่อไม่ได้ คุณลงที่ทางเท้าใกล้สุด ไม่เสียเงิน/.test(t)), [eg, eh, yg]);
  // ---------- จ ลงกลางทาง และยกเลิก ----------
  await go(A, 'mww1', 469, 318); await sleep(2500); const w4 = await at(A, 'mww1', 'mwptx', 0); await sleep(900); c0 = await g(A, 'cash'); await menuAt(A); await pick(A, /ช่วงที่ 4/); await pick(A, / บาท$/); await sleep(500);
  const y12 = await say(A, async () => { await A.ev(`(posAllow(),S.x=${w4.x}-22,posNote(),1)`); await wait(A, `!${RD}.HL.on`, 6000); });
  T('จ1 เดินออกไปก่อนรถมา ยกเลิกเอง ไม่เสียเงิน', y12.some(t => /^ยกเลิกแท็กซี่แล้ว ไม่เสียเงิน/.test(t)) && await g(A, 'cash') === c0, y12);
  await at(A, 'mww1', 'mwptx', 0); await sleep(900); await menuAt(A); await pick(A, /ช่วงที่ 4/); await pick(A, / บาท$/); await wait(A, `${RD}.HL.arr`, 200000); await track(A); await A.press('enter', 300); await wait(A, `${RD}.RI.ph==='ride'&&${RD}.RI.u.v>5`, 90000);
  const y13 = await say(A, async () => { await A.press('esc', 900); await A.press('esc', 600); await wait(A, `!${RD}.RI.on`, 200000); }, 900), t4 = await trk(A), c4 = await g(A, 'cash');
  T('จ2 กด Esc สองครั้ง แท็กซี่หาที่จอดข้างหน้า ลงกลางทาง จ่ายตามระยะ ไม่วาร์ป', y13.some(t => /^กด Esc อีกครั้ง/.test(t)) && y13.some(t => /^ลงแล้ว.* จ่าย 35 บาท/.test(t)) && c0 - c4 === 35 && t4.mx <= 12 && await side(A), [y13, c0 - c4, t4]);
  // ---------- ฉ สะพานลอย ----------
  await go(A, 'mww3', 301, 319); await go(B, 'mww3', 306, 319); await sleep(2500); const w5 = await at(A, 'mww3', 'mwpov', 0); await B.ev(`(posAllow(),S.x=${w5.x}+5,S.y=${w5.y}-2,posNote(),1)`); await mustSee(A, B, 20000); await track(A); const em = await A.ev(`${TT}.TF.emergN+${TT}.TF.pedOut`);
  const y14 = await say(A, async () => { await A.press('enter', 2600); }, 200), o1 = await A.ev(`({p:${RD}.OV.p,y:S.y,me:${TT}.ped().some(p=>p.me),sf:window.__MW.surf(S.x,S.y)})`);
  const b5 = await B.ev(`(()=>{const q=Array.from(${RD}.OVP.values())[0];return {n:${RD}.OVP.size,ped:${TT}.ped().filter(p=>!p.me&&!p.car).length,f:!!window.__MW.sys.audio.stepF('m6sta_stair')}})()`);
  await A.press('down', 260); const p2 = await A.ev(`${RD}.OV.p`); await A.press('up', 260); const p3 = await A.ev(`${RD}.OV.p`);
  const y15 = await say(A, async () => { await A.press('enter', 300); await wait(A, `!${RD}.OV.on`, 30000); }, 500), t5 = await trk(A), e5 = await A.ev(`({y:S.y-${CP}.zones.get('mww3').Y0,em:${TT}.TF.emergN+${TT}.TF.pedOut})`);
  T('ฉ1 กด Enter ขึ้นบันไดแล้วข้ามทีละก้าว ลูกศรเดินหน้าถอยหลังเองได้ ถึงอีกฝั่งบนทางเท้า ไม่วาร์ป', y14.some(t => /^ขึ้นบันไดสะพานลอย/.test(t)) && o1.p > 8 && p2 === Math.max(...[p2, p3]) - 1 && p3 === p2 + 1 && y15.some(t => /^ถึงอีกฝั่งของถนน/.test(t)) && e5.y < 280 && t5.mx <= 2 && t5.n >= 40, [y14, o1, p2, p3, y15, e5, t5]);
  T('ฉ2 รถข้างล่างไม่เบรกใส่คนบนสะพาน ทั้งเครื่องเราและเครื่องคนอื่น คนอื่นรู้ว่าเราอยู่บนสะพาน', !o1.me && e5.em === em && b5.n === 1 && b5.ped === 0 && b5.f, [o1, em, e5.em, b5]);
  // ---------- ช ตัวกันและตัวซ่อม ----------
  const fx = await A.ev(`(()=>{const R=${RD},T=${TT},M=window.__MW,G=id=>M.G.find(r=>r.id===id),o={};T.RQS.push({id:'rqปลอม',z:M.zid,ln:'z0E0',s:200,rq:1},{id:'rqปลอม2',z:M.zid,ln:'z0E0',s:260,rq:1});o.rq=[G('rsv_rq').ok()];G('rsv_rq').fix();o.rq.push(T.RQS.length);const u=T.LS().V[0];if(u){u.rider=1;o.rd=[G('rsv_rider').ok()];G('rsv_rider').fix();o.rd.push(G('rsv_rider').ok())}
    const f=window.__MWRDRX;window.__MWRDRX=null;o.rx=[G('rsv_rx').ok()];G('rsv_rx').fix();o.rx.push(window.__MWRDRX===f);const v=T.LS().V.find(q=>q.P.stop)||T.LS().V[0];if(v){Object.assign(R.RI,{on:1,k:'taxi',u:{gone:1},id:'หาย',ms:0,x:S.x,y:S.y,rn:2,oc:[0,0,0,0]});o.on=[G('rsv_on').ok()];R.RI.k='bus';o.on[0]=o.on[0]||G('sg_bus').ok();G('sg_bus').fix();o.on.push(R.RI.on)}R.R.jump=1;o.w=[G('rsv_warp').ok()];G('rsv_warp').fix();o.w.push(G('rsv_warp').ok());return o})()`);
  T('ช1 แกล้งทำพังห้าแบบ ตัวกันจับได้และตัวซ่อมแก้ได้', fx.rq && !fx.rq[0] && fx.rq[1] === 0 && !fx.rd[0] && fx.rd[1] && !fx.rx[0] && fx.rx[1] && !fx.on[0] && fx.on[1] === 0 && !fx.w[0] && fx.w[1], fx);
  await sleep(3500); const r = [await rules(A), await rules(B)], ck = [await chk(A), await chk(B)], e = [A.errs(), B.errs()];
  T('ช2 ตัวกันทุกข้อเงียบ ไม่มีข้อผิดพลาดในคอนโซล ข้อความที่พูดไม่มีคำเสีย', r.every(q => !q.bad.length && !q.err) && ck.every(c => !c.length) && e.every(q => !q.length) && !badSay(ALL).length, [r, ck, e, badSay(ALL)]);
  const f = done('รอบ 388 รถรับส่งคันจริง'); process.exit(f ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบล้ม', e); process.exit(1); });
