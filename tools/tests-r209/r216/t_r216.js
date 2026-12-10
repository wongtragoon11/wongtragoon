// รอบ 216: ข้างในกับข้างนอกร้านแยกกันทุกปุ่มค้นหา (A Tab P) และปุ่ม Tab เลือกสิ่งรอบตัวในโลกปัจจุบัน ทดสอบ 2 เครื่อง คนหนึ่งในร้าน คนหนึ่งนอกร้าน
// ใช้: node r216/t_r216.js ไฟล์เกม   ต้องได้ 12 ข้อ ใช้เวลาราว 2 นาที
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
  const sideT = X => X.ev("(()=>{const M=window.__MW,z=zoneAt(S.x,S.y);const P=W.filter(w=>w&&(w.npc||w.mw)&&w.n&&z&&w.z===z.id&&Math.hypot(w.x-S.x,w.y-S.y)<=39);return {same:P.filter(w=>M.occ(w.x,w.y)>0).map(w=>w.n),other:P.filter(w=>!(M.occ(w.x,w.y)>0)).map(w=>w.n)}})()");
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
  const d0 = await A.ev("Math.hypot(goal.x-S.x,goal.y-S.y)"); await A.ev("(A.go(),1)"); await sleep(3000); const d1 = await A.ev("({d:Math.hypot(goal.x-S.x,goal.y-S.y),in:window.__MW.sys.shop.inStore()})"); await A.ev("(walk=false,1)");
  T('6 เลือกด้วย Tab แล้วกด Shift N เดินไปหาเอง (ยังอยู่ในร้าน)', d1.d < d0 && d1.in === true, { d0, d1 });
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
  T('12 สมรรถภาพถึงระดับนักกีฬา (85) แล้วไม่ลดลงแม้ไม่ออกกำลังกาย 30 วัน ต่ำกว่านั้นยังลดตามเดิม', k3.a === 900 && k3.b < 600 && k3.b >= 200 && k3.keep === 850, k3);
  await tp(A, 350, 325);
  await sleep(1500);
  const fa = await A.ev("({bad:window.__MW.run('all').map(r=>r.id),e:window.__MW.sys.world.TB.err})"), fb = await B.ev("({bad:window.__MW.run('all').map(r=>r.id),e:window.__MW.sys.world.TB.err})");
  const ca = await chk(A), cb = await chk(B), er = A.errs().concat(B.errs());
  T('13 จบ: สองเครื่องไม่มีกฎเสีย ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล', fa.bad.length === 0 && fa.e === 0 && fb.bad.length === 0 && fb.e === 0 && ca.length === 0 && cb.length === 0 && er.length === 0, { fa, fb, ca, cb, er: er.slice(0, 3) });
  const bad = done('รอบ 216 ข้างในข้างนอกร้านแยกกัน และปุ่ม Tab'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
