// รอบ 254: สาขาตลาดนัดในย่านแสงตะวันและย่านสถานีรถไฟอยุธยา (คัดลอกตลาดนัดรื่นรมย์ด้วยตัวสร้างเมือง) และตัวกันของตลาดนัดรื่นรมย์เดิม
// ใช้: node tools/tests-r209/r254/t_mk254.js index.html  ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง เดินด้วยปุ่มลูกศร กด Enter Tab M จริง กันบั๊ก B254-01
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, tp, tx, spy, rules, chk, badSay, sleep, setv, L } = require('../r218/lib218');
const DS = 'window.__MW.sys.dist', MK = 'window.__MW.sys.market', TMQ = 'window.__MW.sys.time';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r254/t_mk254.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ลูกค้าตลาดรอบสองห้าสี่', 'r254a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const at = (x, y) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const face = (dx, dy) => A.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`);
  const walkN = async (dx, dy, n) => { let y = []; for (let i = 0; i < n; i++) { await face(dx, dy); y = y.concat(await hearA(() => key(A, 'ArrowUp', 320), 150)) } return y };
  const unlock = () => wait(A, `!${MK}.MK.lock||${MK}.MK.lock<=Date.now()`, 6000);
  const st = () => A.ev(`(()=>{const ST=window.__MW.sys.state.ST,b=ST.get('bag')||{};return {cash:ST.get('cash'),kamp:b.kamp|0,mode,mw:mn?mn.mw:'',t:mn?mn.t:'',items:mn&&mn.items?mn.items.map(x=>x&&x.t):[],inMk:${MK}.inMk(0),mkIn:${MK}.MK.in,mn:${MK}.MN(),x:S.x,y:S.y}})()`);
  const gclock = async (h, mi) => { const q = await A.ev(`(()=>{const T=${TMQ};return {p:T.parts(),r:T.RATE}})()`); const d = (((h * 3600 + mi * 60) - (q.p.h * 3600 + q.p.mi * 60 + q.p.s)) % 86400 + 86400) % 86400; await L.clockOff(A, Math.round(d * 1000 / q.r) + 50); await sleep(500); return A.ev(`${TMQ}.parts()`) };
  await spy(A); await tp(A, 300, 326); await sleep(500);
  await setv(A, 'cash', 3000); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=300;d.thi=300;d.ene=900');
  // ---------- ก ตัวกันและผัง ----------
  let r = await A.ev(`(()=>{const D=${DS},K=${MK},W=window.__MW.sys.world,M=W.MKT;return {mk:D.mkT(),ds:D.selfT(),br:D.brT(),rc:D.rcT(),k:K.selfT(),n:D.MKB.length,p:D.MKB.map(b=>b.p),
   B:D.MKB.map(b=>({z:b.z.id,n:b.n,ox:b.ox,oy:b.oy})),M:{ent:M.ent,st:M.st.map(a=>[a[0],a[1],a[2]])},o1:D.mkO(W.X0+M.ent[0],W.Y0+M.ent[1]),
   lot:D.ZS.some(z=>z.PT.some(w=>w.npc==='mwlot')),walk:D.ZS.every(z=>z.PT.every(w=>D.walkAt(w.x,w.y))),plan:D.ZS.every(z=>D.check(z).length===0)}})()`);
  T('ก1 สาขาตลาดนัดครบ 2 ตลาด ผังตรงตลาดนัดรื่นรมย์ทุกช่อง จุดครบ 15 จุดต่อตลาด ตัวตรวจของตัวสร้างเมือง ร้าน ร้านเช่ารถ และตลาดผ่านหมด ทุกช่องเดินถึงกัน', r.n === 2 && r.mk.length === 0 && r.ds.length === 0 && r.br.length === 0 && r.rc.length === 0 && r.k.length === 0 && r.p.every(p => p === 15) && r.walk && r.plan, r);
  T('ก2 ป้ายขายที่ดินของย่านรื่นรมย์ไม่ถูกคัดลอกไปในตลาดสาขา (B254-01) และย่านรื่นรมย์ใช้ตลาดเดิม', !r.lot && r.o1 === null, { lot: r.lot, o1: r.o1 });
  const M = r.M; let ck = await gclock(7, 2);
  for (const b of r.B) {
    const ex = b.ox + M.ent[0], ey = b.oy + M.ent[1];
    // ข เดินเข้าตลาดจากทางเท้า
    await at(ex, ey - 3); await sleep(400); await A.ev(`(${MK}.MK.annT=0,1)`); let s = await st();/* ประกาศเข้าตลาดเว้นช่วง 60 วินาทีตามระบบเดิม ANNGAP */
    let y = await walkN(0, 1, 4); s = await st();
    T('ข1 ' + b.n + ' เดินลงใต้จากทางเท้า 4 ก้าวผ่านช่องรั้วเข้าตลาด เกมบอกชื่อตลาดสาขาและจำนวนแผงที่เปิด', ck.h === 7 && s.inMk && s.mkIn === 1 && s.mn === b.n && y.some(t => t.indexOf('คุณเดินเข้ามาใน' + b.n + ' ') === 0 && /เปิดอยู่ \d+ แผง/.test(t)), { ck, s, y: y.slice(0, 4) });
    const tb = []; for (let i = 0; i < 4; i++) { const q = await hearA(() => key(A, 'Tab', 260), 250); q.forEach(t => tb.push(t)) }
    T('ข2 ' + b.n + ' กด Tab ในตลาดเจอแผงของตลาดสาขานี้ ไม่มีชื่อย่านรื่นรมย์', tb.some(t => /^ที่ 2 จาก /.test(t) && t.indexOf(b.n) > 0 && /^ที่ 2 จาก \d+ แผง/.test(t)) && !tb.some(t => /รื่นรมย์|ป้ายประกาศขายที่ดิน/.test(t)), { tb: tb.slice(0, 6) });
    await playMode(A); const mo = await A.ev(`(()=>{const W=window.__MW.sys.world,b=${DS}.MKB.find(q=>q.n===${JSON.stringify(b.n)});const L=b.z.PT.filter(w=>String(w.n).indexOf(b.n)>=0);return {ent:L.filter(w=>/^ทางเข้า/.test(w.n)&&W.mapOk(w)).length,stl:L.filter(w=>/^ตลาด|mwmk/.test(String(w.npc))&&W.mapOk(w)).length}})()`); let m;
    T('ข3 ' + b.n + ' เมนูแผนที่ M มีทางเข้าตลาดและแผงครบ 14 แผง', mo.ent === 1 && mo.stl === 14, mo);
    // ค ซื้อหมูปิ้งที่แผงจริง
    const a = M.st.find(q => q[0] === 'mwmka'); await at(b.ox + a[1], b.oy + a[2]); await sleep(400); await unlock();
    const s0 = await st(); y = await hearA(() => key(A, 'Enter', 450), 300); m = await A.st();
    const menuOk = m.mode === 'menu' && (await st()).mw === 'mkst';
    y = await hearA(async () => { await pick(A, /^หมูปิ้ง ไม้ละ/) }, 900); s = await st();
    T('ค1 ' + b.n + ' ยืนที่แผงหมูปิ้ง กด Enter ได้เมนูของแผง ซื้อหมูปิ้งได้ เงินถูกหัก ของเข้ากระเป๋า', menuOk && s.kamp === s0.kamp + 1 && s.cash < s0.cash && s0.cash - s.cash <= 20, { menuOk, t: m.t, s0: [s0.cash, s0.kamp], s: [s.cash, s.kamp], y: y.slice(0, 3) });
    await unlock(); await playMode(A);
    // ง ชนรั้ว ที่อยู่ เดินออก
    const bk = await A.ev(`String(${DS}.blk(${b.ox + M.ent[0] - 6},${ey - 1},${b.ox + M.ent[0] - 6},${ey}))`), wh = await A.ev(`String(${DS}.where(${ex},${ey + 10}))`);
    T('ง1 ' + b.n + ' ชนรั้วหน้าตลาดบอกชื่อตลาดสาขา ปุ่ม R บอกว่าอยู่ในตลาดสาขา พื้นเป็นลานกรวด', bk.indexOf('ชนรั้วหน้า' + b.n) === 0 && wh.indexOf('อยู่ที่' + b.n) === 0 && await A.ev(`${DS}.surf(${ex},${ey + 10})`) === 'm5gravel', { bk, wh });
    await at(ex, ey); await sleep(300); y = await walkN(0, -1, 4); s = await st();
    T('ง2 ' + b.n + ' เดินขึ้นเหนือออกจากตลาด สถานะอยู่ในตลาดเป็นปิด', !s.inMk && s.mkIn === 0, { s });
  }
  // จ ตัวกันของตลาดนัดรื่นรมย์เดิม
  await tp(A, M.ent[0], M.ent[1] - 3); await sleep(400); await A.ev(`(${MK}.MK.annT=0,1)`); let y = await walkN(0, 1, 4); let s = await st();
  T('จ1 ตลาดนัดรื่นรมย์เดิม เดินเข้าแล้วเกมบอกชื่อตลาดนัดรื่นรมย์ เหมือนเดิม', s.inMk && s.mn === 'ตลาดนัดรื่นรมย์' && y.some(t => t.indexOf('คุณเดินเข้ามาในตลาดนัดรื่นรมย์ ') === 0), { s, y: y.slice(0, 3) });
  const a = M.st.find(q => q[0] === 'mwmka'); await tp(A, a[1], a[2]); await sleep(400); await unlock();
  const s0 = await st(); await hearA(() => key(A, 'Enter', 450), 300); const mOk = (await st()).mw === 'mkst'; await hearA(async () => { await pick(A, /^หมูปิ้ง ไม้ละ/) }, 900); s = await st();
  T('จ2 ตลาดนัดรื่นรมย์เดิม ซื้อหมูปิ้งที่แผงได้เหมือนเดิม', mOk && s.kamp === s0.kamp + 1 && s.cash < s0.cash, { mOk, s0: [s0.cash, s0.kamp], s: [s.cash, s.kamp] });
  await unlock(); await playMode(A);
  // ฉ ข่าว คู่มือ ป้าย กฎ ตัวตรวจ และข้อความ
  await sleep(4500);
  r = await A.ev(`(()=>{const D=${DS};return {nw:D.newsOk254(),gd:!!window.__GDX&&window.__GDX.some(x=>x&&x[0]===D.TT254),sg:D.SIGN().join(' ')}})()`);
  T('ฉ1 ข่าว F5 ของรอบ 254 อยู่บนสุด คู่มือละเอียดมีหัวข้อตลาดนัดทุกย่าน ป้ายแผนที่ย่านแสงตะวันบอกร้านและตลาดตรงของจริง ไม่มีข้อความว่ายังไม่เปิดให้รถวิ่ง', r.nw && r.gd && r.sg.indexOf('ตลาดนัดแสงตะวัน') >= 0 && r.sg.indexOf('ยังไม่เปิดให้รถวิ่ง') < 0 && r.sg.indexOf('จะเปิดในรอบถัดไป') < 0, r);
  const rr = await rules(A), cc = await chk(A), bs = badSay(ALL);
  T('ฉ2 กฎของเกมทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบ ตัวตรวจเบื้องหลัง CHK ว่าง ไม่มีข้อความเสีย', rr.bad.length === 0 && rr.err === 0 && cc.length === 0 && bs.length === 0, { bad: rr.bad.slice(0, 8), err: rr.err, E: rr.E, chk: cc.slice(0, 5), bs: bs.slice(0, 5) });
  await H.close(); process.exit(done('รอบ 254 สาขาตลาดนัด') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
