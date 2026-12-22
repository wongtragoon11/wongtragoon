// รอบ 256: ตรวจของใหม่ 78 อย่าง (สินค้าในร้าน 50 อย่าง ของกินในตลาด 28 อย่าง) ที่เพิ่มเป็นแถวข้อมูลในระบบเดิมแบบรอบ 253 แบบผู้เล่นจริง
// ใช้: node tools/tests-r209/r256/t_data256.js index.html  กันบั๊ก B256-01 (ชื่อหรือรหัสของใหม่ซ้ำกับของเดิม) B256-02 (ไส้อั่ว กุนเชียง ไม่ได้เสียงเคี้ยวเนื้อ) และกันชนิดเสียงกล่องเกินเพดาน
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, playMode, tx, rules, chk, badSay, sleep, spy, sl, pick } = require('../r218/lib218');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r256/t_data256.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ตรวจตารางของสองห้าหก', 'r256a@test.x']]); const A = X[0]; const ALL = [];
  const hr = async (f, ms) => { const y = await hear(A, f, ms == null ? 350 : ms); y.forEach(t => ALL.push(t)); return y };
  await tx(A, "d.bag={phone:1,wallet:1,zchfw:1,zslgs:1,kaso:1,kbgc:1,kmmk:1};d.cash=5000;d.hun=200;d.thi=200;d.ene=500");
  await playMode(A); await spy(A); await sleep(4500);
  // ก ตัวตรวจของทุกระบบที่รับตารางนี้
  const r = await A.ev(`(()=>{const M=window.__MW,G=M.sys.goods,K=M.sys.market,ST=M.sys.state.ST,o={};
   o.g=G.selfT();o.m=G.merged();o.s=G.isBad();o.sh=M.sys.shop.selfT();o.l=M.sys.life.selfT();o.st=ST.selfT();o.k=K.selfT();o.reg=K.regOk();
   o.ord=G.ORD.length;o.it=K.IT.length;o.nz=G.ORD.filter(k=>/^z/.test(k)).length;o.mk=K.SL.map(s=>s.it.length);o.chw=['kaso','kgkc','kakp'].map(k=>G.isChw(k));o.cl6=['zchfw','zslgs','kaso','kbgc','zfrpr','zenrm','zwal15'].map(k=>G.isCls(k));
   const cnt={};Object.keys(ST.MWI).forEach(k=>{const c=G.isCls(k);if(c)cnt[c]=(cnt[c]|0)+1});o.cls=cnt;
   const nm=(L,f)=>{const s={},d=[];L.forEach(k=>{const n=f(k);if(s[n])d.push(n);s[n]=1});return d};
   o.dg=nm(G.ORD,k=>G.CAT[k].n);o.dk=nm(K.IT.map(r=>r[0]),k=>K.ITM[k].n);
   const base={};Object.keys(ST.MWI).forEach(k=>{if(!G.CAT[k]&&!K.ITM[k])base[ST.MWI[k].n]=k});
   o.db=G.ORD.filter(k=>base[ST.MWI[k]&&ST.MWI[k].n]).concat(K.IT.map(r=>r[0]).filter(k=>base[ST.MWI[k]&&ST.MWI[k].n]));
   o.nk=K.IT.filter(r=>!G.CAT[r[0]]&&ST.MWI[r[0]]&&!G.isCls(r[0])).map(r=>r[0]);
   return o})()`);
  T('ก1 ตัวตรวจของตารางสินค้า ร้าน ชีวิตประจำวัน ศูนย์กลางสถานะ และเสียงประจำผ่านหมด', [r.g, r.m, r.s, r.sh, r.l, r.st].every(x => Array.isArray(x) && x.length === 0), r);
  T('ก2 ตัวตรวจของตลาดผ่าน ของในตลาดลงทะเบียนในกระเป๋าและตารางของกินครบ', Array.isArray(r.k) && r.k.length === 0 && r.reg === true, { k: r.k, reg: r.reg });
  T('ก3 ข้อมูลไม่หาย สินค้าในร้านอย่างน้อย 497 อย่าง (ของใหม่รอบ 256 50 อย่าง) ของในตลาดอย่างน้อย 164 อย่าง แผงละไม่เกิน 12', r.ord >= 497 && r.nz >= 159 && r.it >= 164 && r.mk.every(n => n >= 3 && n <= 12), { ord: r.ord, nz: r.nz, it: r.it, mk: r.mk });
  T('ก4 ชื่อไม่ซ้ำกันในตารางเดียวกัน และไม่ซ้ำกับของพื้นฐานของระบบชีวิตประจำวัน (B253-01 B256-01)', r.dg.length === 0 && r.dk.length === 0 && r.db.length === 0, { dg: r.dg, dk: r.dk, db: r.db });
  T('ก5 ของกินในตลาดทุกอย่างได้เสียงประจำตามวัสดุ และเสียงไม่กองอยู่แบบเดียว', r.nk.length === 0 && Object.keys(r.cls).length === 13 && Math.max(...Object.values(r.cls)) < 200 && r.cls.box <= 196 && r.cl6.join() === 'cup,cup,bag,cup,frt,can,pet' && r.chw.every(k => k === 'met'), { nk: r.nk, cls: r.cls, cl6: r.cl6, chw: r.chw });
  // ข กินและดื่มของใหม่จากกระเป๋าด้วยปุ่มจริง
  const eatOne = async (re, id) => { await sl(A); await playMode(A); const b0 = (await A.ev("window.__MW.sys.state.ST.get('bag')"))[id] | 0; await hr(() => key(A, 'i', 450)); const y = await hr(() => pick(A, re), 300); await sleep(7000); const b1 = (await A.ev("window.__MW.sys.state.ST.get('bag')"))[id] | 0; return { y, s: await A.ev('window.__SL.slice()'), b0, b1 } };
  let e = await eatOne(/^ไส้อั่วปิ้ง/, 'kaso');
  T('ข1 กินไส้อั่วปิ้งจากตลาด (ของใหม่) ของหายจากกระเป๋า 1 ไม้ ได้เสียงเคี้ยวเนื้อ (B256-02)', e.b0 === 1 && e.b1 === 0 && e.s.some(n => /^r_lnichmet_/.test(n)), { b: [e.b0, e.b1], s: e.s.slice(0, 10), y: e.y.slice(0, 3) });
  e = await eatOne(/^แฟลตไวท์ร้อน/, 'zchfw');
  T('ข2 ดื่มแฟลตไวท์ร้อน (ของใหม่) ของหายจากกระเป๋า เสียงหยิบแก้วก่อน', e.b0 === 1 && e.b1 === 0 && e.s[0] === 'r_lnicup_1', { s: e.s.slice(0, 8), y: e.y.slice(0, 3) });
  e = await eatOne(/^หมี่กรอบ/, 'kmmk');
  T('ข3 กินหมี่กรอบจากตลาด (ของใหม่) ของหายจากกระเป๋า มีเสียงกิน', e.b0 === 1 && e.b1 === 0 && e.s.length > 0, { b: [e.b0, e.b1], s: e.s.slice(0, 10), y: e.y.slice(0, 3) });
  e = await eatOne(/^น้ำเต้าหู้งาดำเย็น/, 'kbgc');
  T('ข4 ดื่มน้ำเต้าหู้งาดำเย็นจากตลาด (ของใหม่) ได้เสียงหยิบแก้ว', e.b0 === 1 && e.b1 === 0 && e.s[0] === 'r_lnicup_1', { s: e.s.slice(0, 8), y: e.y.slice(0, 3) });
  e = await eatOne(/^น้ำหวานเกล็ดหิมะกลิ่นองุ่น แก้วเล็ก/, 'zslgs');
  T('ข5 ดื่มน้ำหวานเกล็ดหิมะกลิ่นองุ่น (ของใหม่) ของหายจากกระเป๋า เสียงหยิบแก้วก่อน', e.b0 === 1 && e.b1 === 0 && e.s[0] === 'r_lnicup_1', { b: [e.b0, e.b1], s: e.s.slice(0, 8), y: e.y.slice(0, 3) });
  // ค กฎของโลกปัจจุบัน ตัวตรวจเบื้องหลัง และข้อความ
  const rr = await rules(A), ck = await chk(A);
  T('ค1 กฎของโลกปัจจุบันผ่านหมด CHK ว่าง ไม่มีข้อความเสีย', rr.bad.length === 0 && ck.length === 0 && badSay(ALL).length === 0, { bad: rr.bad, ck, bs: badSay(ALL).slice(0, 5) });
  await H.close(); process.exit(done('รอบ 256 ของใหม่ในร้านและตลาด') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
