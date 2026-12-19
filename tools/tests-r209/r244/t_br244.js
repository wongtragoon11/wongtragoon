// รอบ 244: สาขาร้านสะดวกซื้อและร้านกาแฟในทุกย่าน (ย่านแสงตะวัน ย่านสถานีรถไฟอยุธยา เกาะเมืองอยุธยา) และตัวกันของร้านเดิมที่ย่านรื่นรมย์
// ใช้: node tools/tests-r209/r244/t_br244.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) เดินด้วยปุ่มลูกศร กด Enter กด Tab
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, tp, setv, tx, spy, rules, chk, badSay, sleep } = require('../r218/lib218');
const DS = 'window.__MW.sys.dist', WS = 'window.__MW.sys.world';
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r244/t_br244.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ลูกค้าสาขารอบสองสี่สี่', 'r244a@test.x']]); const A = X[0];
  const ALL = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const BR = await A.ev(`${DS}.BR.map(b=>({z:b.z.id,k:b.k,n:b.n,ox:b.ox,oy:b.oy}))`);
  const at = (b, l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${b.ox + l},S.y=${b.oy + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const face = (dx, dy) => A.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`);
  const walkN = async (dx, dy, n) => { let y = []; for (let i = 0; i < n; i++) { await face(dx, dy); y = y.concat(await hearA(() => key(A, 'ArrowUp', 320), 150)) } return y };
  const st = () => A.ev(`(()=>{const ST=window.__MW.sys.state.ST,b=ST.get('bag')||{},W=${WS};return {cash:ST.get('cash'),water:b.water|0,bag:Object.keys(b).length,mode,mw:mn?mn.mw:'',t:mn?mn.t:'',items:mn&&mn.items?mn.items.map(x=>x&&x.t):[],side:W.sideL(S.x,S.y),inS:window.__MW.sys.shop.inStore(),inC:window.__MW.sys.cafe.inCafe(),amb:W.ambF(),z:window.__MW.zid,nm:W.mapName()}})()`);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.dist|0)+(window.__MW.E.shop|0)+(window.__MW.E.cafe|0)+(window.__MW.E.world|0)+(window.__MW.E.audio|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 8), err: r.err, chk: c.slice(0, 6), e } };
  await spy(A);
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 2000); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=800;d.thi=800;d.ene=900');
  // ---------- ก ตัวกันและผัง ----------
  let r = await A.ev(`(()=>{const D=${DS};return {br:D.brT(),ds:D.selfT(),n:D.BR.length,pts:D.BR.map(b=>b.p),walk:D.ZS.every(z=>z.PT.every(w=>D.walkAt(w.x,w.y)))}})()`);
  T('ก1 สาขาครบ 6 ร้าน ผังตรงต้นฉบับทุกช่อง จุดครบ ข้อทดสอบตัวเองของตัวสร้างเมืองผ่าน', r.n === 6 && r.br.length === 0 && r.ds.length === 0 && r.walk && r.pts.every(p => p > 0), r);
  // ---------- ข ร้านสะดวกซื้อทั้ง 3 สาขา: เดินเข้า Tab ซื้อน้ำ จ่ายเงิน เดินออก ----------
  const SS = BR.filter(b => b.k === 's'); let cash0 = await A.ev(`window.__MW.sys.state.ST.get('cash')`), w0 = 0;
  for (const b of SS) {
    await at(b, 350, 311); await sleep(300);
    const tOut = await A.ev(`${WS}.tabList().map(w=>w.n)`);
    let y = await walkN(0, 1, 3); let s = await st();
    T('ข1 ' + b.n + ' เดินลงใต้จากลานหน้าร้าน ประตูอัตโนมัติเปิด เกมบอกชื่อสาขา อยู่ในร้าน เสียงข้างนอกเบาลง', s.inS && s.side === 's' && s.amb === .15 && s.nm === 'ใน' + b.n && y.some(t => t.indexOf('เจ้าเข้ามาใน' + b.n) >= 0) && !tOut.some(n => /เคาน์เตอร์คิดเงิน|ตู้แช่/.test(n)), { s, y: y.slice(0, 4), tOut: tOut.slice(0, 6) });
    const tb = []; for (let i = 0; i < 5; i++) { const q = await hearA(() => key(A, 'Tab', 260), 250); q.forEach(t => tb.push(t)) }
    const tin = await A.ev(`${WS}.tabList().every(w=>${WS}.sideL(w.x,w.y)==='s')&&${WS}.tabList().length>3`);
    T('ข2 ' + b.n + ' กด Tab ในร้านเจอเฉพาะของในร้าน', tin && tb.some(t => /^ที่ 1 จาก/.test(t)) && !tb.some(t => /ทางม้าลาย|ลานหน้า|ปากซอย|ท่าเรือข้ามฟาก|ศาลหลักเมือง/.test(t)), tb.slice(0, 5));
    await at(b, 371, 324); await sleep(300); y = await hearA(() => key(A, 'Enter', 450), 300); s = await st();
    const shelfOk = s.mode === 'menu' && s.mw === 'shelf';
    y = await hearA(async () => { await pick(A, / ราคา 8 บาท/) }, 500);
    await A.ev("(mode='play',mn=null,1)"); await at(b, 336, 321); await sleep(300); await hearA(() => key(A, 'Enter', 450), 300); s = await st();
    const cashMenu = s.mode === 'menu' && s.mw === 'cash' && s.items.some(t => /^จ่ายเงิน 8 บาท/.test(t || ''));
    y = await hearA(async () => { await pick(A, /^จ่ายเงิน 8 บาท/) }, 900); s = await st(); w0++;
    T('ข3 ' + b.n + ' หยิบน้ำดื่มจากตู้แช่ จ่ายเงินที่เคาน์เตอร์ เงินหัก 8 บาท น้ำเข้ากระเป๋า', shelfOk && cashMenu && s.cash === cash0 - 8 && s.water === w0 && y.some(t => /^พนักงานสแกนสินค้า 1 ชิ้น รวม 8 บาท/.test(t)), { shelfOk, cashMenu, s: { cash: s.cash, water: s.water }, y: y.slice(0, 3) });
    cash0 = s.cash;
    await at(b, 350, 316); await sleep(300); y = await walkN(0, -1, 3); s = await st();
    T('ข4 ' + b.n + ' เดินขึ้นเหนือออกจากร้าน เกมบอก ออกมาที่ลานหน้าร้าน อยู่ข้างนอก', !s.inS && s.side === '' && s.amb !== .15 && y.some(t => /เจ้าออกมาที่ลานหน้าร้าน/.test(t)), { s, y: y.slice(0, 3) });
  }
  // ---------- ค ร้านกาแฟทั้ง 3 สาขา: เดินเข้า สั่งเครื่องดื่ม ----------
  for (const b of BR.filter(q => q.k === 'f')) {
    await at(b, 401, 311); await sleep(300); let y = await walkN(0, 1, 3); let s = await st();
    T('ค1 ' + b.n + ' เดินเข้าร้าน กระดิ่งประตูดัง เกมบอกชื่อสาขา', s.inC && s.side === 'f' && s.amb === .15 && s.nm === 'ใน' + b.n && y.some(t => t.indexOf('เข้ามาใน' + b.n) >= 0), { s, y: y.slice(0, 3) });
    await A.ev(`(window.__MW.sys.cafe.CF.mkT=0,1)`).catch(() => 0);
    await at(b, 392, 323); await sleep(300); y = await hearA(() => key(A, 'Enter', 450), 300); s = await st();
    const t0 = s.t; await pick(A, /เมนู$/); await sleep(300); await pick(A, / บาท$/); await sleep(300); s = await st(); const sw = s.mw;
    y = await hearA(async () => { await pick(A, /หวานปกติ/) }, 700); const s2 = await st();
    T('ค2 ' + b.n + ' กด Enter ที่เคาน์เตอร์ เมนูบอกชื่อสาขา สั่งเครื่องดื่มได้ เงินถูกหัก', /^เคาน์เตอร์สั่งเครื่องดื่ม /.test(t0 || '') && (t0 || '').indexOf(b.n) > 0 && sw === 'cfsw' && s2.cash < cash0 && y.some(t => /^เจ้าสั่ง/.test(t)), { t0, sw, cash: [cash0, s2.cash], y: y.slice(0, 2) });
    cash0 = s2.cash; await wait(A, `!window.__MW.sys.cafe.CF.ready`, 40000);
  }
  // ---------- ง ข้างนอกร้าน ชน และเสียงเท้า ----------
  const b0 = SS[0]; await at(b0, 350, 311); await sleep(300);
  r = await A.ev(`(()=>{const D=${DS},W=${WS},b=D.BR[0],X=b.ox,Y=b.oy;return {fl:D.surf(X+350,Y+325),wh:String(D.where(X+350,Y+325)),sh:String(D.blk(X+350,Y+323,X+350,Y+324)),gl:String(D.blk(X+340,Y+314,X+340,Y+313)),m:W.mapOk({x:X+336,y:Y+320,n:'x'}),me:W.sideL(S.x,S.y)}})()`);
  T('ง1 ' + b0.n + ' พื้นในร้านมีเสียงเท้าของพื้นร้าน ปุ่ม R บอกชื่อสาขา ชนชั้นวางและผนังกระจกบอกถูก อยู่ข้างนอกเมนู M ไม่เห็นเคาน์เตอร์ในร้าน', r.fl === 'm5floor_store' && /ร้านสะดวกซื้อแสงตะวัน ด้านใน/.test(r.wh) && /^ชนชั้นวางสินค้าใน/.test(r.sh) && /^ชนผนังกระจก/.test(r.gl) && r.m === false && r.me === '', r);
  // ---------- จ ตัวกันของร้านเดิมที่ย่านรื่นรมย์ ----------
  await tp(A, 350, 311); await sleep(400); let y = await walkN(0, 1, 3); let s = await st();
  T('จ1 ร้านสะดวกซื้อรื่นรมย์เดิมยังเข้าได้ เกมบอกชื่อเดิม', s.inS && s.nm === 'ในร้านสะดวกซื้อรื่นรมย์' && y.some(t => t.indexOf('เจ้าเข้ามาในร้านสะดวกซื้อรื่นรมย์') >= 0), { s, y: y.slice(0, 3) });
  await tp(A, 401, 311); await sleep(400); y = await walkN(0, 1, 3); s = await st();
  await tp(A, 392, 323); await sleep(300); await hearA(() => key(A, 'Enter', 450), 300); const s3 = await st();
  T('จ2 ร้านกาแฟรื่นรมย์เดิมยังเข้าได้ เมนูเคาน์เตอร์ชื่อเดิม', s.inC && y.some(t => t.indexOf('เข้ามาในร้านกาแฟรื่นรมย์') >= 0) && s3.t === 'เคาน์เตอร์สั่งเครื่องดื่ม ร้านกาแฟรื่นรมย์', { s, t: s3.t });
  r = await A.ev(`(()=>{const N=typeof NEWS!=='undefined'&&Array.isArray(NEWS)?NEWS.find(n=>n&&n.gd==='r244'):null;return {n:!!N,ok:${DS}.newsOk244(),b:N?N.b.length:0,g:!!(window.__GDX||[]).find(x=>x&&x[0]===${DS}.TT244)}})()`);
  T('จ3 ข่าวรอบ 244 อยู่ในบันทึกการอัพเดท เรียงถูกลำดับ และมีคู่มือ', r.n && r.ok && r.b === 5 && r.g, r);
  // ---------- จบ ----------
  await playMode(A); await sleep(2500);/* ตัวซ่อมของเกมทำงานตามรอบของตัวเองหลังย้ายเขต (เช่น ปุ่มสัมผัสฟังรถ g 1500) */ const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบที่แก้ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN|ในเกม|ของจริง/.test(t)), { hl, bs: bs.slice(0, 4) });
  await H.close(); process.exit(done('รอบ 244 สาขาร้านในทุกย่าน 24 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
