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
  const BR = await A.ev(`${DS}.BR.filter(b=>!/^mw[cw]\\d/.test(b.z.id)).map(b=>({z:b.z.id,k:b.k,n:b.n,ox:b.ox,oy:b.oy}))`);/* รอบ 378: เฉพาะเมืองเดิม สาขาในเมืองหลวงตรวจใน t_cap380 ผืนตื่นไม่พร้อมกัน จำนวนข้อจึงไม่คงที่ */
  const at = (b, l, t) => A.ev(`(walk=false,goal=null,posAllow(),S.x=${b.ox + l},S.y=${b.oy + t},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const face = (dx, dy) => A.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`);
  const walkN = async (dx, dy, n) => { let y = []; for (let i = 0; i < n; i++) { await face(dx, dy); y = y.concat(await hearA(() => key(A, 'ArrowUp', 320), 150)) } return y };
  const st = () => A.ev(`(()=>{const ST=window.__MW.sys.state.ST,b=ST.get('bag')||{},W=${WS};return {cash:ST.get('cash'),water:b.water|0,bag:Object.keys(b).length,mode,mw:mn?mn.mw:'',t:mn?mn.t:'',items:mn&&mn.items?mn.items.map(x=>x&&x.t):[],side:W.sideL(S.x,S.y),inS:window.__MW.sys.shop.inStore(),inC:window.__MW.sys.cafe.inCafe(),amb:W.ambF(),z:window.__MW.zid,nm:W.mapName()}})()`);
  const health = async () => { const r = await rules(A), c = await chk(A), e = await A.ev(`(window.__MW.E.dist|0)+(window.__MW.E.shop|0)+(window.__MW.E.cafe|0)+(window.__MW.E.world|0)+(window.__MW.E.audio|0)`); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e === 0, bad: r.bad.slice(0, 8), err: r.err, chk: c.slice(0, 6), e } };
  await spy(A);
  await tp(A, 300, 326); await sleep(500); await setv(A, 'cash', 2000); await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.hun=800;d.thi=800;d.ene=900');
  // ---------- ก ตัวกันและผัง ----------
  let r = await A.ev(`(()=>{const D=${DS};return {br:D.brT(),ds:D.selfT(),n:D.BR.filter(b=>!/^mw[cw]\\d/.test(b.z.id)).length,pts:D.BR.map(b=>b.p),walk:D.ZS.every(z=>z.PT.every(w=>D.walkAt(w.x,w.y)))}})()`);
  T('ก1 สาขาครบ 6 ร้าน ผังตรงต้นฉบับทุกช่อง จุดครบ ข้อทดสอบตัวเองของตัวสร้างเมืองผ่าน', r.n === 6 && r.br.length === 0 && r.ds.length === 0 && r.walk && r.pts.every(p => p > 0), r);
  // ---------- ข ร้านสะดวกซื้อทั้ง 3 สาขา: เดินเข้า Tab ซื้อน้ำ จ่ายเงิน เดินออก ----------
  const SS = BR.filter(b => b.k === 's'); let cash0 = await A.ev(`window.__MW.sys.state.ST.get('cash')`), w0 = 0;
  for (const b of SS) {
    await at(b, 350, 311); await sleep(300);
    const tOut = await A.ev(`${WS}.tabList().map(w=>w.n)`);
    let y = await walkN(0, 1, 3); let s = await st();
    T('ข1 ' + b.n + ' เดินลงใต้จากลานหน้าร้าน ประตูอัตโนมัติเปิด เกมบอกชื่อสาขา อยู่ในร้าน เสียงข้างนอกเบาลง', s.inS && s.side === 's' && s.amb === .15 && s.nm === 'ใน' + b.n && y.some(t => t === 'เข้า' + b.n + 'แล้ว') && !tOut.some(n => /เคาน์เตอร์คิดเงิน|ตู้แช่/.test(n)), { s, y: y.slice(0, 4), tOut: tOut.slice(0, 6) });
    const tb = []; for (let i = 0; i < 5; i++) { const q = await hearA(() => key(A, 'Tab', 260), 250); q.forEach(t => tb.push(t)) }
    const tin = await A.ev(`${WS}.tabList().every(w=>${WS}.sideL(w.x,w.y)==='s')&&${WS}.tabList().length>3`);
    T('ข2 ' + b.n + ' กด Tab ในร้านเจอเฉพาะของในร้าน', tin && tb.some(t => / 1 จาก \d+/.test(t)) && !tb.some(t => /ทางม้าลาย|ลานหน้า|ปากซอย|ท่าเรือข้ามฟาก|ศาลหลักเมือง/.test(t)), tb.slice(0, 5));
    await at(b, 371, 324); await sleep(300); y = await hearA(() => key(A, 'Enter', 450), 300); s = await st();
    const shelfOk = s.mode === 'menu' && s.mw === 'shelf';
    y = await hearA(async () => { await pick(A, /^น้ำดื่ม 600 มิลลิลิตร 8 บาท/) }, 500);
    await A.ev("(mode='play',mn=null,1)"); await at(b, 336, 321); await sleep(300); await hearA(() => key(A, 'Enter', 450), 300); s = await st();
    const cashMenu = s.mode === 'menu' && s.mw === 'cash' && s.items.some(t => /^จ่าย 8 บาท/.test(t || ''));
    y = await hearA(async () => { await pick(A, /^จ่าย 8 บาท/) }, 900); s = await st(); w0++;
    T('ข3 ' + b.n + ' หยิบน้ำดื่มจากตู้แช่ จ่ายเงินที่เคาน์เตอร์ เงินหัก 8 บาท น้ำเข้ากระเป๋า', shelfOk && cashMenu && s.cash === cash0 - 8 && s.water === w0 && y.some(t => /^ซื้อแล้ว 1 ชิ้น 8 บาท$/.test(t)), { shelfOk, cashMenu, s: { cash: s.cash, water: s.water }, y: y.slice(0, 3) });
    cash0 = s.cash;
    await at(b, 350, 316); await sleep(300); y = await walkN(0, -1, 3); s = await st();
    T('ข4 ' + b.n + ' เดินขึ้นเหนือออกจากร้าน เกมบอก ออกมาที่ลานหน้าร้าน อยู่ข้างนอก', !s.inS && s.side === '' && s.amb !== .15 && y.some(t => /^ออกจากร้านแล้ว/.test(t)), { s, y: y.slice(0, 3) });
  }
  // ---------- ค ร้านกาแฟทั้ง 3 สาขา: เดินเข้า สั่งเครื่องดื่ม ----------
  for (const b of BR.filter(q => q.k === 'f')) {
    await at(b, 401, 311); await sleep(300); let y = await walkN(0, 1, 3); let s = await st();
    T('ค1 ' + b.n + ' เดินเข้าร้าน กระดิ่งประตูดัง เกมบอกชื่อสาขา', s.inC && s.side === 'f' && s.amb === .15 && s.nm === 'ใน' + b.n && y.some(t => t.indexOf('เข้า' + b.n + 'แล้ว') === 0), { s, y: y.slice(0, 3) });
    await A.ev(`(window.__MW.sys.cafe.CF.mkT=0,1)`).catch(() => 0);
    await at(b, 392, 323); await sleep(300); y = await hearA(() => key(A, 'Enter', 450), 300); s = await st();
    const t0 = s.t; await pick(A, /เมนู$/); await sleep(300); await pick(A, / บาท$/); await sleep(300); s = await st(); const sw = s.mw;
    y = await hearA(async () => { await pick(A, /หวานปกติ/) }, 700); const s2 = await st();
    T('ค2 ' + b.n + ' กด Enter ที่เคาน์เตอร์ เมนูบอกชื่อสาขา สั่งเครื่องดื่มได้ เงินถูกหัก', /^สั่งเครื่องดื่ม$/.test(t0 || '') && sw === 'cfsw' && s2.cash < cash0 && y.some(t => /^สั่ง/.test(t)), { t0, sw, cash: [cash0, s2.cash], y: y.slice(0, 2) });
    cash0 = s2.cash; await wait(A, `!window.__MW.sys.cafe.CF.ready`, 40000);
  }
  // ---------- ง ข้างนอกร้าน ชน และเสียงเท้า ----------
  const b0 = SS[0]; await at(b0, 350, 311); await sleep(300);
  r = await A.ev(`(()=>{const D=${DS},W=${WS},b=D.BR[0],X=b.ox,Y=b.oy;return {fl:D.surf(X+350,Y+325),wh:String(D.where(X+350,Y+325)),sh:String(D.blk(X+350,Y+323,X+350,Y+324)),gl:String(D.blk(X+340,Y+314,X+340,Y+313)),m:W.mapOk({x:X+336,y:Y+320,n:'x'}),me:W.sideL(S.x,S.y)}})()`);
  T('ง1 ' + b0.n + ' พื้นในร้านมีเสียงเท้าของพื้นร้าน ปุ่ม R บอกชื่อสาขา ชนชั้นวางและผนังกระจกบอกถูก อยู่ข้างนอกเมนู M ไม่เห็นเคาน์เตอร์ในร้าน', r.fl === 'm5floor_store' && /ร้านสะดวกซื้อแสงตะวัน ด้านใน/.test(r.wh) && /^ชนชั้นวางสินค้าใน/.test(r.sh) && /^ชนผนังกระจก/.test(r.gl) && r.m === false && r.me === '', r);
  // ---------- จ ตัวกันของร้านเดิมที่ย่านรื่นรมย์ ----------
  await tp(A, 350, 311); await sleep(400); let y = await walkN(0, 1, 3); let s = await st();
  T('จ1 ร้านสะดวกซื้อรื่นรมย์เดิมยังเข้าได้ เกมบอกชื่อเดิม', s.inS && s.nm === 'ในร้านสะดวกซื้อรื่นรมย์' && y.some(t => t === 'เข้าร้านสะดวกซื้อรื่นรมย์แล้ว'), { s, y: y.slice(0, 3) });
  await tp(A, 401, 311); await sleep(400); y = await walkN(0, 1, 3); s = await st();
  await tp(A, 392, 323); await sleep(300); await hearA(() => key(A, 'Enter', 450), 300); const s3 = await st();
  T('จ2 ร้านกาแฟรื่นรมย์เดิมยังเข้าได้ เมนูเคาน์เตอร์ชื่อเดิม', s.inC && y.some(t => t.indexOf('เข้าร้านกาแฟรื่นรมย์แล้ว') === 0) && s3.t === 'สั่งเครื่องดื่ม', { s, t: s3.t });
  r = await A.ev(`(()=>{const N=typeof NEWS!=='undefined'&&Array.isArray(NEWS)?NEWS.find(n=>n&&n.gd==='r244'):null;return {n:!!N,ok:${DS}.newsOk244(),b:N?N.b.length:0,g:!!(window.__GDX||[]).find(x=>x&&x[0]===${DS}.TT244)}})()`);
  T('จ3 ข่าวรอบ 244 อยู่ในบันทึกการอัพเดท เรียงถูกลำดับ และมีคู่มือ', r.n && r.ok && r.b === 5 && r.g, r);
  // ---------- ฉ ตะกร้า 100 ชิ้น (รอบ 340) ด้วยปุ่มจริงที่ร้านเดิม ----------
  const SH = 'window.__MW.sys.shop', bsk = () => A.ev(`({n:${SH}.B.n,sum:${SH}.B.sum,it:Object.assign({},${SH}.B.it),q:${SH}.Q9.n,h:${SH}.HB.it?Object.values(${SH}.HB.it).reduce((a,b)=>a+b,0):0})`);
  const cash = () => A.ev(`window.__MW.sys.state.ST.get('cash')`), bagOf = () => A.ev(`Object.assign({},window.__MW.sys.state.ST.get('bag'))`), ent = async (re, ms) => hearA(async () => { const q = await pick(A, re); if (q.err) ALL.push('เลือกไม่ได้ ' + re) }, ms || 350);
  const open = async (l, t) => { await playMode(A); await tp(A, l, t); await sleep(300); await hearA(() => key(A, 'Enter', 450), 200); return st() };
  await tx(A, 'd.bag=window.__MW.sys.state.ST.BAG0();d.cash=100'); await playMode(A); s = await open(371, 324);
  const m0 = s.items.slice(-3); y = await ent(/^จำนวนต่อครั้ง 1 ชิ้น$/); const y1 = await ent(/^จำนวนต่อครั้ง 5 ชิ้น$/); const y2 = await ent(/^น้ำดื่ม 600/); let q = await bsk(); s = await st();
  T('ฉ1 ท้ายเมนูตู้แช่มีจำนวนต่อครั้ง กด Enter เปลี่ยน 1 5 10 แล้วกดน้ำดื่มครั้งเดียวได้ 10 ขวด บอกราคารวม เมนูยังเปิด', m0[0] === 'จำนวนต่อครั้ง 1 ชิ้น' && m0[1] === 'ของในตะกร้า' && y.includes('ครั้งละ 5 ชิ้น') && y1.includes('ครั้งละ 10 ชิ้น') && y2.some(t => / 10 ขวด 80 บาท รวม 10 ชิ้น 80 บาท$/.test(t)) && q.it.water === 10 && s.mode === 'menu' && / ในตะกร้า 10$/.test(s.items[0]), { m0, y, y1, y2, q });
  await ent(/^น้ำดื่ม 600/); const y3 = await ent(/^น้ำดื่ม 600/); q = await bsk(); const mx = await A.ev("window.__MW.sys.state.ST.mxOf('water')");
  T('ฉ2 น้ำดื่มหยิบได้ไม่เกินที่กระเป๋าถือได้ เกมบอกเหตุ', q.it.water === mx && y3.some(t => t.includes('ได้ไม่เกิน ' + mx)), { mx, q, y3 });
  /* ใส่ของ 99 ชิ้นตรงๆ (หยิบด้วยคำสั่งรัว 50 ครั้งในเสี้ยววินาทีไม่มีคนทำได้ และเสียงดังรวมกันจนตัวเฝ้าเสียงฟ้อง) แล้วหยิบชิ้นที่ 100 กับ 101 ด้วยปุ่มจริง */
  await A.ev(`(()=>{const G=${SH},M=window.__MW.sys.state.ST,K=['milk'].concat(Object.keys(G.PROD).filter(k=>k!=='water'&&k!=='milk')).slice(0,54),it=G.B.it;K.forEach(k=>{it[k]=1});let n=Object.values(it).reduce((a,b)=>a+b,0);for(let r=0;r<20&&n<99;r++)for(const k of K)if(n<99&&k!=='milk'&&it[k]<M.mxOf(k)){it[k]++;n++}return G.total()})()`); const y0 = await ent(/^นมจืด/); y = await ent(/^นมจืด/); q = await bsk();
  T('ฉ3 ตะกร้าใส่ได้ 100 ชิ้น ชิ้นที่ 101 หยิบไม่ได้และเกมบอกว่าตะกร้าเต็ม', q.n === 100 && Object.keys(q.it).length >= 50 && y0.some(t => /1 กล่อง 15 บาท รวม 100 ชิ้น/.test(t)) && y.includes('ตะกร้าเต็ม 100 ชิ้น'), { y0, n: q.n, k: Object.keys(q.it).length, y });
  await ent(/^ของในตะกร้า$/); s = await st(); const q0 = q; await A.ev('(window.__AC.length=0,1)'); y = await ent(/^น้ำดื่ม 600/); const acs = await A.ev('window.__AC.slice()'); q = await bsk(); const s4 = await st(); await key(A, 'Escape', 350); const s5 = await st(), li = await A.ev('mn&&mn.items&&mn.items[mn.i]?mn.items[mn.i].t:""');
  T('ฉ4 ของในตะกร้าเป็นรายการ กด Enter วางคืนเฉพาะอย่างนั้นตามจำนวนต่อครั้ง หัวเมนูนับใหม่ คนรอบตัวได้ยิน กด Esc กลับตู้แช่บรรทัดเดิม', s.mw === 'shbask' && s.t === 'ตะกร้า 100 ชิ้น ' + q0.sum + ' บาท' && s.items.length === Object.keys(q0.it).length + 2 && y.some(t => /^วางคืน .* 10 ขวด /.test(t) && / เหลือ 90 ชิ้น$/.test(t)) && q.n === 90 && q.sum === q0.sum - 80 && s4.t === 'ตะกร้า 90 ชิ้น ' + q.sum + ' บาท' && s5.mw === 'shelf' && li === 'ของในตะกร้า' && acs.includes('mwput'), { acs, t: s.t, n: s.items.length, y, q: q.n, t4: s4.t, m5: s5.mw, li });
  await playMode(A); await tp(A, 350, 316); await sleep(300); y = await walkN(0, -1, 3); let h = await bsk(); const yb = await walkN(0, 1, 4); let h2 = await bsk();
  T('ฉ5 เดินออกโดยยังไม่จ่าย ร้านเก็บตะกร้าไว้ กลับเข้ามาได้คืนครบทุกชิ้น', y.some(t => t === 'ออกจากร้านแล้ว ฝากตะกร้า 90 ชิ้นไว้ 10 นาที') && h.n === 0 && h.h === 90 && yb.some(t => t === 'เข้าร้านสะดวกซื้อรื่นรมย์แล้ว' + ' ตะกร้าเดิมยังอยู่ 90 ชิ้น') && JSON.stringify(h2.it) === JSON.stringify(q.it) && h2.h === 0, { y, yb, h: h.h, n: h2.n });
  s = await open(336, 321); const c0 = await cash(); y = await ent(/^จ่าย \d+ บาท/); h = await bsk();
  T('ฉ6 เคาน์เตอร์บอกว่าเงินขาดเท่าไรตั้งแต่ในเมนู กดจ่ายแล้วไม่เสียเงิน ของยังอยู่ในตะกร้า', s.items[0] === 'จ่าย ' + q.sum + ' บาท 90 ชิ้น เงินขาด ' + (q.sum - 100) + ' บาท' && y.some(t => t.includes('ขาดอีก ' + (q.sum - 100) + ' บาท')) && h.n === 90 && (await cash()) === c0, { i: s.items[0], y, n: h.n });
  await setv(A, 'cash', 9000); const b1 = await bagOf(), e0 = await A.ev('window.__ML278.n'), i0 = await A.ev('window.__IL284.n'); s = await open(336, 321); y = await ent(/^จ่าย \d+ บาท/, 900); const b2 = await bagOf(), c2 = await cash(); h = await bsk();
  const led = await A.ev(`(()=>{const f=(q,n)=>q.filter(e=>e.n>n&&/^mshop,/.test(e.w));const m=f(window.__ML278.q,${e0}),i=f(window.__IL284.q,${i0});const o={};m.forEach(e=>e.w.slice(6).split('.').forEach(a=>{const j=a.lastIndexOf('-');o[a.slice(0,j)]=(o[a.slice(0,j)]||0)+ +a.slice(j+1)}));return {m:m.map(e=>[e.w,e.d[0][1]]),i:i.map(e=>e.w),o,len:Math.max(...m.map(e=>e.w.length)),unk:window.__ML278.unk+window.__IL284.unk}})()`);
  const same = (a, b) => { const K = new Set([...Object.keys(a), ...Object.keys(b)]); return [...K].every(k => (a[k] | 0) === (b[k] | 0)) }, dif = {}; Object.keys(b2).forEach(k => { const d = (b2[k] | 0) - (b1[k] | 0); if (d) dif[k] = d });
  T('ฉ7 จ่ายครั้งเดียว 90 ชิ้นกว่า 50 ชนิด เงินหักเท่าราคารวม ของเข้ากระเป๋าครบ สมุดเงินและสมุดของจดครบทุกชิ้นไม่ถูกตัดท้าย', y.includes('ซื้อแล้ว 90 ชิ้น ' + q.sum + ' บาท' + (Object.keys(q.it).length && y.some(t => /อุ่นให้แล้ว$/.test(t)) ? ' อุ่นให้แล้ว' : '')) && c2 === 9000 - q.sum && h.n === 0 && same(dif, q.it) && same(led.o, q.it) && led.m.length > 1 && led.len <= 220 && JSON.stringify(led.m.map(x => x[0])) === JSON.stringify(led.i) && led.m.reduce((a, x) => a - x[1], 0) === q.sum && led.unk === 0, { y, c2, sum: q.sum, n: h.n, led: led.m.map(x => [x[0].length, x[1]]), i: led.i.length, unk: led.unk });
  s = await open(336, 321); await ent(/^ใบเสร็จล่าสุด$/); const s6 = await st();
  T('ฉ8 เคาน์เตอร์มีใบเสร็จล่าสุด บอกยอดรวมและทุกอย่างที่ซื้อ', s6.t === 'ใบเสร็จล่าสุด' && s6.items[0] === 'รวม 90 ชิ้น ' + q.sum + ' บาท' && s6.items.length === Object.keys(q.it).length + 2, { t: s6.t, i: s6.items.slice(0, 3), n: s6.items.length });
  // ตะกร้าที่ฝากหมดเวลา และแกล้งทำพังแล้วซ่อมเอง
  await playMode(A); await A.ev(`(${SH}.Q9.n=1,${SH}.pickOne('milk'),1)`); await tp(A, 350, 316); await sleep(300); await walkN(0, -1, 3); await A.ev(`(${SH}.HB.t-=600000,1)`); y = await walkN(0, 1, 4); h = await bsk();
  const brk = await A.ev(`(()=>{const G=${SH},R=window.__MW.G.filter(r=>r.id==='s_basket'||r.id==='s_hold'),bad=()=>R.filter(r=>!r.ok()).map(r=>r.id).join(','),o=[],one=f=>{f();const a=bad();R.forEach(r=>{if(!r.ok())r.fix()});o.push([a,bad()])};one(()=>{G.Q9.n=7});one(()=>{G.B.it={water:101}});one(()=>{G.B.it={zz:1}});one(()=>{G.HB.it={water:-1};G.HB.at='x';G.HB.t=Date.now()});one(()=>{G.HB.it={water:1};G.HB.at='x';G.HB.t=Date.now()-700000});G.clear();return o})()`);
  T('ฉ9 ตะกร้าที่ฝากเกิน 10 นาทีไม่ได้คืน แกล้งทำพัง 5 แบบ ตัวกันฟ้อง ตัวซ่อมแก้ แล้วเงียบ', h.n === 0 && h.h === 0 && y.includes('เข้าร้านสะดวกซื้อรื่นรมย์แล้ว') && JSON.stringify(brk) === JSON.stringify([['s_basket', ''], ['s_basket', ''], ['s_basket', ''], ['s_hold', ''], ['s_hold', '']]), { y, h, brk });
  // ---------- จบ ----------
  await playMode(A); await sleep(2500);/* ตัวซ่อมของเกมทำงานตามรอบของตัวเองหลังย้ายเขต (เช่น ปุ่มสัมผัสฟังรถ g 1500) */ const hl = await health(), bs = badSay(ALL);
  T('จบ1 ตัวกันทุกข้อผ่าน ไม่มีข้อผิดพลาดของระบบที่แก้ ไม่มีข้อความเสียที่ถูกอ่านออกไป', hl.ok && bs.length === 0 && ALL.every(t => !/undefined|NaN|ในเกม|ของจริง/.test(t)), { hl, bs: bs.slice(0, 4) });
  await H.close(); process.exit(done('รอบ 244 สาขาร้านในทุกย่าน 33 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
