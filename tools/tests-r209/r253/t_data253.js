// รอบ 253: ตรวจทุกแถวของสินค้าในร้านสะดวกซื้อและของกินในตลาดแบบผู้เล่นจริง (ของใหม่ 168 อย่างที่เพิ่มเป็นแถวข้อมูลในระบบเดิม)
// ใช้: node tools/tests-r209/r253/t_data253.js index.html  กันบั๊ก B253-01 (ชื่อของใหม่ซ้ำกับของเดิม) และกันข้อมูลหาย แถวเสีย ของไม่มีเสียงประจำ
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, playMode, tx, rules, chk, badSay, sleep, spy, sl, pick } = require('../r218/lib218');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r253/t_data253.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ตรวจตารางของสองห้าสาม', 'r253a@test.x']]); const A = X[0]; const ALL = [];
  const hr = async (f, ms) => { const y = await hear(A, f, ms == null ? 350 : ms); y.forEach(t => ALL.push(t)); return y };
  await tx(A, "d.bag={phone:1,wallet:1,zpcch:1,zw750:1,zchfl:1,kkpk:1,kbtc:1};d.cash=5000;d.hun=200;d.thi=200;d.ene=500");
  await playMode(A); await spy(A); await sleep(4500);
  // ก ตัวตรวจของทุกระบบที่รับตารางนี้
  const r = await A.ev(`(()=>{const M=window.__MW,G=M.sys.goods,K=M.sys.market,ST=M.sys.state.ST,o={};
   o.g=G.selfT();o.m=G.merged();o.s=G.isBad();o.sh=M.sys.shop.selfT();o.l=M.sys.life.selfT();o.st=ST.selfT();o.k=K.selfT();o.reg=K.regOk();
   o.ord=G.ORD.length;o.it=K.IT.length;o.nz=G.ORD.filter(k=>/^z/.test(k)).length;
   const cnt={};Object.keys(ST.MWI).forEach(k=>{const c=G.isCls(k);if(c)cnt[c]=(cnt[c]|0)+1});o.cls=cnt;
   const nm=(L,f)=>{const s={},d=[];L.forEach(k=>{const n=f(k);if(s[n])d.push(n);s[n]=1});return d};
   o.dg=nm(G.ORD,k=>G.CAT[k].n);o.dk=nm(K.IT.map(r=>r[0]),k=>K.ITM[k].n);
   const base={};Object.keys(ST.MWI).forEach(k=>{if(!G.CAT[k]&&!K.ITM[k])base[ST.MWI[k].n]=k});
   o.db=G.ORD.filter(k=>base[ST.MWI[k]&&ST.MWI[k].n]).concat(K.IT.map(r=>r[0]).filter(k=>base[ST.MWI[k]&&ST.MWI[k].n]));
   o.nk=K.IT.filter(r=>!G.CAT[r[0]]&&ST.MWI[r[0]]&&!G.isCls(r[0])).map(r=>r[0]);
   return o})()`);
  T('ก1 ตัวตรวจของตารางสินค้า ร้าน ชีวิตประจำวัน ศูนย์กลางสถานะ และเสียงประจำผ่านหมด', [r.g, r.m, r.s, r.sh, r.l, r.st].every(x => Array.isArray(x) && x.length === 0), r);
  T('ก2 ตัวตรวจของตลาดผ่าน ของในตลาดลงทะเบียนในกระเป๋าและตารางของกินครบ', Array.isArray(r.k) && r.k.length === 0 && r.reg === true, { k: r.k, reg: r.reg });
  T('ก3 ข้อมูลไม่หาย สินค้าในร้านอย่างน้อย 447 อย่าง (ของใหม่รอบ 253 109 อย่าง) ของในตลาดอย่างน้อย 136 อย่าง', r.ord >= 447 && r.nz >= 109 && r.it >= 136, { ord: r.ord, nz: r.nz, it: r.it });
  T('ก4 ชื่อไม่ซ้ำกันในตารางเดียวกัน และไม่ซ้ำกับของพื้นฐานของระบบชีวิตประจำวัน (B253-01)', r.dg.length === 0 && r.dk.length === 0 && r.db.length === 0, { dg: r.dg, dk: r.dk, db: r.db });
  T('ก5 ของกินในตลาดทุกอย่างได้เสียงประจำตามวัสดุ และเสียงไม่กองอยู่แบบเดียว', r.nk.length === 0 && Object.keys(r.cls).length === 13 && Math.max(...Object.values(r.cls)) < 200, { nk: r.nk, cls: r.cls });
  // ข กินและดื่มของใหม่จากกระเป๋าด้วยปุ่มจริง
  const eatOne = async (re, id) => { await sl(A); await playMode(A); const b0 = (await A.ev("window.__MW.sys.state.ST.get('bag')"))[id] | 0; await hr(() => key(A, 'i', 450)); const y = await hr(() => pick(A, re), 300); await sleep(7000); const b1 = (await A.ev("window.__MW.sys.state.ST.get('bag')"))[id] | 0; return { y, s: await A.ev('window.__SL.slice()'), b0, b1 } };
  let e = await eatOne(/^มันฝรั่งแผ่นรสพริกเผา/, 'zpcch');
  T('ข1 กินมันฝรั่งรสพริกเผา (ของใหม่) ของหายจากกระเป๋า 1 ชิ้น ได้เสียงซองขนมและเสียงเคี้ยวขนมกรุบกรอบ', e.b0 === 1 && e.b1 === 0 && e.s.includes('r_lnisnkd_1') && e.s.some(n => /^r_lnichchp_/.test(n)), { b: [e.b0, e.b1], s: e.s.slice(0, 10), y: e.y.slice(0, 3) });
  e = await eatOne(/^น้ำดื่ม 750/, 'zw750');
  T('ข2 ดื่มน้ำดื่ม 750 มิลลิลิตร (ของใหม่) เสียงหยิบขวดพลาสติกก่อน', e.s[0] === 'r_lnipetd_1', { s: e.s.slice(0, 8), y: e.y.slice(0, 3) });
  e = await eatOne(/^ปีกไก่ย่าง/, 'kkpk');
  T('ข3 กินปีกไก่ย่างจากตลาด (ของใหม่) ของหายจากกระเป๋า ได้เสียงเคี้ยวเนื้อ', e.b0 === 1 && e.b1 === 0 && e.s.some(n => /^r_lnichmet_/.test(n)), { b: [e.b0, e.b1], s: e.s.slice(0, 10), y: e.y.slice(0, 3) });
  e = await eatOne(/^น้ำเต้าหู้เย็น/, 'kbtc');
  T('ข4 ดื่มน้ำเต้าหู้เย็นจากตลาด (ของใหม่) ได้เสียงหยิบแก้ว', e.s[0] === 'r_lnicup_1', { s: e.s.slice(0, 8), y: e.y.slice(0, 3) });
  // รอบ 281 (B281-11) ตัวตรวจตอนเริ่มเกมคิดระดับอุปกรณ์ใหม่ก่อนถึงรอบติดป้าย ไม่ใช่ป้ายผิด ป้ายที่ผิดจริงยังฟ้อง ทำในคำสั่งเดียวจึงไม่แข่งเวลากับตัวซ่อม
  const gk = await A.ev(`(()=>{const G=window.__GR160,RX=/ ระดับ(ทั่วไป|ดี|หายาก)(?= \\(|$)/,q=/ระดับอุปกรณ์: ชื่อไม่บอกระดับหรือระดับผิด/,f=()=>CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>q.test(String(t))).length;
    G.label();const ids=Object.keys(I).filter(i=>I[i].u==='eq'&&!I[i].prm&&RX.test(I[i].n)).slice(0,9);const a=f();ids.forEach(i=>{I[i].n=I[i].n.replace(RX,(m,k)=>' ระดับ'+(k==='ดี'?'หายาก':'ดี'))});const b=f();G.rankAll();const c=f();G.label();return {n:ids.length,a,b,c,d:f()}})()`);
  T('ค0 คิดระดับอุปกรณ์ใหม่แล้วยังไม่ถึงรอบติดป้าย ตัวตรวจไม่ฟ้อง ป้ายที่ผิดจริงยังฟ้อง', gk.n === 9 && gk.a === 0 && gk.b === 1 && gk.c === 0 && gk.d === 0, gk);
  // ค กฎของโลกปัจจุบัน ตัวตรวจเบื้องหลัง และข้อความ
  const rr = await rules(A), ck = await chk(A);
  T('ค1 กฎของโลกปัจจุบันผ่านหมด CHK ว่าง ไม่มีข้อความเสีย', rr.bad.length === 0 && ck.length === 0 && badSay(ALL).length === 0, { bad: rr.bad, ck, bs: badSay(ALL).slice(0, 5) });
  await H.close(); process.exit(done('รอบ 253 ตารางสินค้าและของกินในตลาด') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
