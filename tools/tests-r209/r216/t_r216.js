// รอบ 216: ข้างในกับข้างนอกร้านแยกกันทุกปุ่มค้นหา (A Tab P) และปุ่ม Tab เลือกสิ่งรอบตัวในโลกปัจจุบัน ทดสอบ 2 เครื่อง คนหนึ่งในร้าน คนหนึ่งนอกร้าน
// ใช้: node r216/t_r216.js ไฟล์เกม   ต้องได้ 14 ข้อ ใช้เวลาราว 3 นาที
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r216/t_r216.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {});
  const A = wrap(await H.client('คนในร้าน', 'r216a@test.x', {})), B = wrap(await H.client('คนนอกร้าน', 'r216b@test.x', {}));
  await L.setup(A); await L.setup(B); await sleep(1200); await L.goMw(A); await L.goMw(B); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async X => (await X.chk()).filter(t => !ROAM.test(String(t)));
  const tp = (X, l, t) => X.ev(`(walk=false,posAllow(),S.x=12000+${l},S.y=40000+${t},posNote(),mode='play',mn=null,1)`);
  const press = async (X, key, shift, ms) => { const t0 = await X.ev('Date.now()'); await X.ev(`(document.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}',code:'${key === 'Tab' ? 'Tab' : 'Key' + key.toUpperCase()}',shiftKey:${!!shift},bubbles:true,cancelable:true})),1)`); await sleep(ms || 400); return X.ev(`window.__SAYS.filter(x=>x[0]>=${t0}).map(x=>String(x[1]))`) };
  const side = X => X.ev("(()=>{const M=window.__MW,z=zoneAt(S.x,S.y);const P=W.filter(w=>w&&w.npc&&z&&w.z===z.id&&Math.hypot(w.x-S.x,w.y-S.y)<=39);return {same:P.filter(w=>M.occ(w.x,w.y)>0).map(w=>w.n),other:P.filter(w=>!(M.occ(w.x,w.y)>0)).map(w=>w.n)}})()");
  // รอบ 218: ปุ่ม Tab แยกฝั่งแบบเดียวกับเมนู M (ฝั่งของตัวอาคารจริง ประตูทางเข้าอยู่ข้างนอก ประตูทางออกอยู่ข้างใน) ไม่ใช้เขตประตูที่เห็นได้สองฝั่งของปุ่ม A
  const sideT = X => X.ev("(()=>{const W0=window.__MW.sys.world,z=zoneAt(S.x,S.y),me=W0.sideL(S.x,S.y);const P=W.filter(w=>w&&(w.npc||w.mw)&&w.n&&z&&w.z===z.id&&Math.hypot(w.x-S.x,w.y-S.y)<=39);return {same:P.filter(w=>W0.sideL(w.x,w.y)===me).map(w=>w.n),other:P.filter(w=>W0.sideL(w.x,w.y)!==me).map(w=>w.n)}})()");
  await tp(A, 350, 325); await tp(B, 350, 308); await sleep(2500);
  for (let i = 0; i < 20; i++) { if (await A.ev("NEWS.some(n=>n&&n.gd==='r216')")) break; await sleep(1000) }
  const r0 = await A.ev("({v:window.__MW.v,bad:window.__MW.run('all').map(r=>r.id),tab:typeof window.__MWTAB,n16:window.__MW.sys.bike.newsOk16(),go:typeof window.__GOPEN.r216})");
  T('1 รุ่น 216 ไม่มีกฎเสีย มีปุ่ม Tab ของโลกปัจจุบัน ข่าวรอบ 216 เป็นข่าวล่าสุด มีคู่มือละเอียด', r0.v >= 216 && r0.bad.length === 0 && r0.tab === 'function' && r0.n16 && r0.go === 'function', r0);
  const sa = await side(A), sb = await side(B);
  const nameOf = t => String(t).replace(/^\d+ /, '');
  const aa = (await press(A, 'a')).filter(t => /^\d+ /.test(t)).map(nameOf), ab = (await press(B, 'a')).filter(t => /^\d+ /.test(t)).map(nameOf);
  const inSet = (t, set) => set.some(n => t.indexOf(n + ' ') === 0);
  T('2 กด A ในร้าน: บอกเฉพาะของในร้าน ครบทุกอย่าง ไม่มีของนอกร้าน', sa.same.length >= 5 && aa.length === Math.min(8, sa.same.length) && aa.every(t => inSet(t, sa.same)) && !aa.some(t => inSet(t, sa.other)), { aa: aa.map(t => t.slice(0, 30)), same: sa.same.length, other: sa.other.length });
  T('3 กด A นอกร้าน: ไม่บอกของในร้านเลย บอกเฉพาะของข้างนอก', sb.other.length >= 5 && ab.every(t => inSet(t, sb.same)) && !ab.some(t => inSet(t, sb.other)) && !ab.some(t => inSet(t, sa.same)), { ab: ab.map(t => t.slice(0, 30)), same: sb.same.length, other: sb.other.length });
  const ta = await sideT(A), tbs = await sideT(B);
  const t1 = await press(A, 'Tab'), t2 = await press(A, 'Tab'), t3 = await press(A, 'Tab', true), g1 = await A.ev("(()=>({n:goal&&goal.n,occ:goal?window.__MW.occ(goal.x,goal.y):-1,walk}))()");
  T('4 กด Tab ในร้าน: เลื่อนเลือกของในร้านทีละอย่าง บอกลำดับ ทิศ ระยะ ล็อกเป็นเป้าหมาย Shift Tab ย้อนกลับ', /^ที่ 1 จาก \d+ /.test(t1[0] || '') && /^ที่ 2 จาก \d+ /.test(t2[0] || '') && /^ที่ 1 จาก \d+ /.test(t3[0] || '') && t1[0] === t3[0] && new RegExp('^ที่ 1 จาก ' + ta.same.length + ' ').test(t1[0]) && g1.occ === 1 && ta.same.includes(g1.n) && g1.walk === false, { t1, t2, t3, g1 });
  const tb = []; for (let i = 0; i < Math.min(6, tbs.same.length + 1); i++) tb.push((await press(B, 'Tab'))[0] || '');
  const gb = await B.ev("(()=>({n:goal&&goal.n,occ:goal?window.__MW.occ(goal.x,goal.y):-1}))()");
  T('5 กด Tab นอกร้าน: เลือกได้เฉพาะของข้างนอก ไม่เจอของในร้าน', tbs.same.length >= 1 && tb.every(t => /^ที่ \d+ จาก \d+ /.test(t)) && gb.occ === 1 && tbs.same.includes(gb.n) && !ta.same.some(n => tb.some(t => t.indexOf(n.replace(/ \(กด.*$/, '')) >= 0)), { tb: tb.map(t => t.slice(0, 44)), gb });
  for (let i = 0; i < 9; i++) await press(A, 'Tab', false, 200);   // รอบ 218: ในร้านมี 21 อย่าง อย่างแรกอยู่ติดตัว เลือกอย่างที่อยู่ไกลออกไปก่อนสั่งเดิน
  const d0 = await A.ev("Math.hypot(goal.x-S.x,goal.y-S.y)"); await A.ev("(A.go(),1)"); await sleep(3000); const d1 = await A.ev("({d:Math.hypot(goal.x-S.x,goal.y-S.y),in:window.__MW.sys.shop.inStore()})"); await A.ev("(walk=false,1)");
  T('6 เลือกด้วย Tab แล้วกด Shift N เดินไปหาเอง (ยังอยู่ในร้าน)', d0 >= 5 && d1.d < d0 && d1.in === true, { d0, d1 });
  await tp(A, 350, 325); await sleep(2200);
  const p1 = await A.ev("(()=>{try{return HOOK.tg9.list('ply').map(v=>String(v.n||v.id))}catch(e){return ['ERR '+e.message]}})()"), p2 = await B.ev("(()=>{try{return HOOK.tg9.list('ply').map(v=>String(v.n||v.id))}catch(e){return ['ERR '+e.message]}})()");
  const pp = await press(A, 'p', false, 1800);
  T('7 คนในร้านไม่เห็นคนนอกร้าน คนนอกร้านไม่เห็นคนในร้าน (ปุ่ม Tab หมวดผู้เล่น และปุ่ม P)', p1.length === 0 && p2.length === 0 && pp.some(t => /ไม่มีผู้เล่นใกล้เคียง/.test(t)), { p1, p2, pp });
  await tp(B, 355, 330); await sleep(3000);
  const q1 = await A.ev("(()=>{try{return HOOK.tg9.list('ply').map(v=>String(v.n||v.id))}catch(e){return ['ERR '+e.message]}})()"), q2 = await B.ev("(()=>{try{return HOOK.tg9.list('ply').map(v=>String(v.n||v.id))}catch(e){return ['ERR '+e.message]}})()");
  const qp = await press(A, 'p', false, 1800);
  T('8 อยู่ในร้านด้วยกัน เห็นกัน (ปุ่ม Tab หมวดผู้เล่น และปุ่ม P)', q1.length === 1 && q2.length === 1 && qp.some(t => /คนนอกร้าน/.test(t)), { q1, q2, qp: qp.map(t => t.slice(0, 60)) });
  // หมดสติเมื่อความอิ่มหรือน้ำหมด และสมรรถภาพระดับสูงไม่ลด
  const LF = 'window.__MW.sys.life', ST = 'window.__MW.sys.state.ST';
  await A.ev(`(()=>{window.__PL=[];const a=window.__MW.sys.audio,p0=a.play;a.play=function(n){window.__PL.push(n);return p0.apply(this,arguments)};return 1})()`);
  const k1 = await A.ev(`(()=>{const s=${ST},l=${LF},x=S.x,y=S.y;s.set('hun',0);const t0=Date.now();l.needTick(Date.now()+1500);return {hun:s.get('hun'),same:S.x===x&&S.y===y,pl:window.__PL.slice(),say:window.__SAYS.filter(q=>q[0]>=t0).map(q=>String(q[1])).filter(t=>/หมดสติ/.test(t))[0]||'',dead:l.L.dead,bad:window.__MW.run('all').map(r=>r.id)}})()`);
  T('10 ความอิ่มเหลือศูนย์: หมดสติล้มลง มีเสียงร่างล้มจริง ฟื้นที่เดิม ความอิ่มกลับมาอยู่ระดับกลาง 50 เกมบอกให้รู้', k1.hun === 500 && k1.same && k1.pl.includes('r_mwfall_1') && /^เจ้าอดอาหารจนหมดสติ ล้มลงกับพื้น ครู่หนึ่งก็ฟื้นขึ้นมาที่เดิม/.test(k1.say) && k1.dead === 1 && k1.bad.length === 0, k1);
  const road = await A.ev(`(()=>{const T9=window.__MW.sys.traffic;for(let t=286;t<=309;t++){const x=12000+250,y=40000+t;if(T9.cross(x,y).onRoad)return [x,y]}return null})()`);
  if (road) { await A.ev(`(walk=false,posAllow(),S.x=${road[0]},S.y=${road[1]},posNote(),1)`); await sleep(1800) }
  const k2 = road ? await A.ev(`(()=>{const s=${ST},l=${LF},T9=window.__MW.sys.traffic;s.set('thi',0);const t0=Date.now();l.needTick(Date.now()+3000);return {thi:s.get('thi'),on:T9.cross(S.x,S.y).onRoad,d:Math.hypot(S.x-${road[0]},S.y-${road[1]}),say:window.__SAYS.filter(q=>q[0]>=t0).map(q=>String(q[1])).filter(t=>/หมดสติ/.test(t))[0]||''}})()`) : null;
  await sleep(1200); if (k2) k2.bad = await A.ev("window.__MW.run('all').map(r=>r.id)");
  T('11 น้ำในร่างกายเหลือศูนย์ตอนยืนบนถนน: หมดสติแล้วฟื้นที่ขอบทาง พ้นผิวถนน น้ำกลับมาระดับกลาง', !!road && k2.thi === 500 && k2.on === false && k2.d >= 1 && k2.d <= 20 && /^เจ้าขาดน้ำจนหมดสติ ล้มลงกับพื้น ครู่หนึ่งก็ฟื้นขึ้นมาที่ขอบทาง พ้นจากผิวถนน/.test(k2.say) && k2.bad.length === 0, { road, k2 });
  const k3 = await A.ev(`(()=>{const s=${ST},l=${LF},d=l.dayNo();s.set('fit',900);s.set('fitD',d-30);const a=l.fitNow();s.set('fit',600);const b=l.fitNow();s.set('fitD',d);return {a,b,keep:l.FITKEEP}})()`);
  T('12 สมรรถภาพไม่ลดลงแม้ไม่ออกกำลังกาย 30 วัน ทั้งระดับนักกีฬาและต่ำกว่า (รอบ 245 ผู้บงการสั่งให้กำลังกายไม่ลดอีก เดิมต่ำกว่า 85 ลดตามเวลา)', k3.a === 900 && k3.b === 600 && k3.keep === 850, k3);
  // เดินอัตโนมัติรอรถผ่าน (แก้ 11 ธ.ค. 2569): ให้ระบบจราจรบอกว่าช่องข้างหน้ามีรถวิ่งผ่านตามเวลาที่กำหนด (รถจำลองของชุดทดสอบเท่านั้น) แล้วดูว่าตัวเดินของเกมรอและเดินต่อเอง
  const stub = ms => B.ev(`(()=>{const T=window.__MW.sys.traffic;if(!window.__occ0)window.__occ0=T.occ;const u=Date.now()+${ms};T.occ=(x,y)=>Date.now()<u?{v:5,pm:0,why:'',P:{th:'รถทดสอบ'}}:window.__occ0(x,y);return 1})()`);
  const unstub = () => B.ev("(()=>{const T=window.__MW.sys.traffic;if(window.__occ0){T.occ=window.__occ0;window.__occ0=null}return 1})()");
  const gd = () => B.ev("goal?Math.hypot(goal.x-S.x,goal.y-S.y):-1");
  const farGoal = async () => { const n = await B.ev('window.__MW.sys.world.tabList().length'), ds = []; for (let i = 0; i < n; i++) { await press(B, 'Tab', false, 220); ds.push(await gd()) } const ok = ds.filter(d => d >= 3 && d <= 39); if (!ok.length) return -1; const want = ok.reduce((a, d) => Math.abs(d - 10) < Math.abs(a - 10) ? d : a, ok[0]); for (let i = 0; i < n; i++) { await press(B, 'Tab', false, 220); const d = await gd(); if (Math.abs(d - want) < 1e-6) return d } return -1 };
  const saysOf = t0 => `window.__SAYS.filter(x=>x[0]>=${t0}).map(x=>String(x[1]))`;
  await tp(B, 350, 308); await sleep(700);
  const g14 = await farGoal(), p14 = await B.ev('[S.x,S.y]'), t14 = await B.ev('Date.now()');
  await stub(3000); await B.ev("(A.go(),1)"); await sleep(1900);
  const mid = await B.ev(`({walk,x:S.x,y:S.y,n:window.__MW.sys.world.TW.n,sy:${saysOf(t14)}})`);
  for (let i = 0; i < 240; i++) { if (!(await B.ev('walk'))) break; await sleep(250) }
  const end = await B.ev(`({walk,d:goal?Math.hypot(goal.x-S.x,goal.y-S.y):-1,g:window.__MWWG,sy:${saysOf(t14)}.slice(-6)})`); await unstub();
  T('14 เดินอัตโนมัติเจอรถขวางช่องข้างหน้า 3 วินาที: ยืนรอที่เดิม ไม่ถูกสั่งหยุด เกมบอกว่ารอรถผ่าน รถไปแล้วเดินต่อเองจนถึงเป้าหมาย ไม่มีคำว่าเดินวนที่เดิม', g14 >= 3 && mid.walk === true && mid.x === p14[0] && mid.y === p14[1] && mid.n >= 1 && mid.sy.includes('รอรถทดสอบผ่านก่อน แล้วเดินต่อเอง') && end.walk === false && end.d >= 0 && end.d <= 2.5 && end.g === 1 && end.sy.some(t => /^ถึง/.test(t)) && !end.sy.some(t => /^หยุด:/.test(t)) && !mid.sy.some(t => /^หยุด:/.test(t)), { g14, mid, end });
  await tp(B, 350, 308); await sleep(700);
  const g15 = await farGoal(), t15 = await B.ev('Date.now()');
  await stub(60000); await B.ev("(A.go(),1)"); await sleep(1500); const w15 = await B.ev('walk');
  await B.ev("(window.__MW.sys.world.TW.t0-=20000,1)"); await sleep(900);
  const e15 = await B.ev(`({walk,sy:${saysOf(t15)}})`); await unstub();
  T('15 รอรถเกิน 20 วินาทีแล้วรถยังขวางอยู่: เดินอัตโนมัติหยุดเอง เกมบอกว่ามีรถวิ่งผ่านตรงหน้า (ไม่ใช่บอกว่าเดินวนที่เดิม)', g15 >= 3 && w15 === true && e15.walk === false && e15.sy.includes('อันตราย รถทดสอบกำลังวิ่งผ่านตรงหน้า ก้าวลงไม่ได้') && !e15.sy.some(t => /เดินวนที่เดิม/.test(t)), { g15, w15, e15 });
  await tp(A, 350, 325);
  await sleep(1500);
  const fa = await A.ev("({bad:window.__MW.run('all').map(r=>r.id),e:window.__MW.sys.world.TB.err})"), fb = await B.ev("({bad:window.__MW.run('all').map(r=>r.id),e:window.__MW.sys.world.TB.err})");
  const ca = await chk(A), cb = await chk(B), er = A.errs().concat(B.errs());
  T('13 จบ: สองเครื่องไม่มีกฎเสีย ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', fa.bad.length === 0 && fa.e === 0 && fb.bad.length === 0 && fb.e === 0 && ca.length === 0 && cb.length === 0 && er.length === 0, { fa, fb, ca, cb, er: er.slice(0, 3) });
  const bad = done('รอบ 216 ข้างในข้างนอกร้านแยกกัน และปุ่ม Tab'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
