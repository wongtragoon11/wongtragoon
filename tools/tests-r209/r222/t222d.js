// รอบ 222 ส่วนที่ 3: เสียงเปิดและปิดกระเป๋าที่ผู้บงการเลือกเอง (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ใช้: IPO_DIR=โฟลเดอร์ที่มีไฟล์เกมและ sfx*.bin node r222/t222d.js ไฟล์ใหม่
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FILE = process.argv[2];
(async () => {
  const H = await mk(FILE, {}); const A = wrap(await H.client('t222d', 't222d@x.th', {})); await sleep(3500);
  const heard = f => A.ev(`(()=>{const U=window.__AUDIO,K=U.KN,f='${f}';const v=[...U.VM.live].some(x=>x.s&&K.buf[f]&&x.s.buffer===K.buf[f]);const l=[...U.LIVE].some(x=>x&&x.a&&x.a.src&&x.a.src===(K.src.real.get(K.url[f])||K.url[f]));return v||l})()`);
  const st0 = await A.ev(`(()=>{const U=window.__AUDIO,R=r=>(U.ROLE[r].kn||[]).map(e=>e.kn).join(',');return {so:U.SEQ.bagopen[0][0],sc:U.SEQ.bagclose[0][0],ro:R('bagopen'),rc:R('bagclose'),bad:window.__R222D.bad()}})()`);
  T('ก1 ลำดับเสียงและหน้าที่สำรองของกระเป๋าชี้เสียงที่ผู้บงการเลือก', st0.so === 'r_lnbo_1' && st0.sc === 'r_lnbc_1' && st0.ro === 'r_lnbo_1' && st0.rc === 'r_lnbc_1' && st0.bad.length === 0, st0);
  const round = async (tag) => {
    await A.play(); await sleep(300);
    await A.press('i', 600); const m = await A.st(); const o = await heard('r_lnbo_1'), oOld = await heard('r_bagop_2');
    await sleep(1500); await A.press('Escape', 600); const m2 = await A.st(); const c = await heard('r_lnbc_1'), cOld = await heard('r_bagcl_1');
    await sleep(1200); return { open: m.mode === 'menu' && /กระเป๋า/.test(m.t || ''), o, oOld, closed: m2.mode !== 'menu', c, cOld, t: m.t };
  };
  const r1 = await round('1');
  T('ก2 กด I เปิดกระเป๋าครั้งแรก ได้ยินเสียงเปิดกระเป๋าที่เลือก ไม่ใช่เสียงเดิม', r1.open && r1.o && !r1.oOld, r1);
  T('ก3 ปิดกระเป๋าครั้งแรก ได้ยินเสียงปิดกระเป๋าที่เลือก ไม่ใช่เสียงเดิม', r1.closed && r1.c && !r1.cOld, r1);
  const r2 = await round('2');
  T('ก4 เปิดและปิดกระเป๋าครั้งที่สอง (เสียงถอดรหัสแล้ว) ได้ยินเสียงที่เลือกทั้งสองครั้ง', r2.open && r2.o && !r2.oOld && r2.closed && r2.c && !r2.cOld, r2);
  await sleep(5000);
  const nw = await A.ev(`(()=>{const o=NEWS.find(n=>n&&n.gd==='r222c');const top=[...NEWS].sort((a,b)=>b.id-a.id)[0];return {has:!!o,top:top&&top.gd,ok:window.__R222D.nOk(),t:o&&[o.h].concat(o.b)}})()`);
  T('ข1 ข่าว F5 เสียงกระเป๋ารอบ 222 อยู่บนสุด', nw.has && (nw.top === 'r222c' || /^r222[d-z]$/.test(nw.top || '') || /^r2(2[3-9]|[3-9]\d)/.test(nw.top || '')/* รอบ 223: ข่าวของรอบที่ใหม่กว่าอยู่บนสุดได้ */) && nw.ok, nw);
  const BAD = /undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร|เกมต้นแบบ|blood_killer/;
  T('ข2 ข้อความข่าวไม่มีคำต้องห้ามและไม่เอ่ยชื่อที่มาของเสียง', !BAD.test(JSON.stringify(nw.t)), nw.t);
  const gd = await A.ev(`(()=>{const G=window.__GDX||[];const e=G.find(x=>x&&x[0]==='เสียงเปิดปิดกระเป๋า รอบ 222');window.__GOPEN.r222c();const m={mode,t:mn&&mn.t,n:mn&&mn.items&&mn.items.length};mode='play';mn=null;return {e:!!e,m}})()`);
  T('ข3 คู่มือละเอียดเสียงกระเป๋าอยู่ในคู่มือ U และเปิดได้', gd.e && gd.m.mode === 'menu' && /กระเป๋า/.test(gd.m.t || '') && gd.m.n === 3, gd);
  const fx = await A.ev(`(()=>{const U=window.__AUDIO;U.SEQ.bagopen=[['r_bagop_2',.85,0]];const c=window.__R222D.chk();const fx=[];(window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){}});return {c,fx:fx.filter(x=>/^r222d/.test(x[0])),now:U.SEQ.bagopen[0][0],c2:window.__R222D.chk()}})()`);
  T('ข4 ฉีดความผิดพลาด: ลำดับเสียงเปิดกระเป๋ากลับเป็นเสียงเดิม ตัวตรวจฟ้อง ตัวซ่อมแก้คืน ตัวตรวจเงียบ', fx.c.some(x => /กระเป๋าผูกผิด/.test(x)) && fx.fx.length === 1 && fx.now === 'r_lnbo_1' && fx.c2.length === 0, fx);
  await sleep(4500);
  T('ข5 จบชุด CHK ว่าง ตัวตรวจตอนเริ่มว่าง ไม่มีข้อผิดพลาดในคอนโซล', (await A.chk()).length === 0 && (await A.dgh()).length === 0 && A.errs().length === 0, [await A.chk(), await A.dgh(), A.errs().slice(0, 4)]);
  process.exit(done('r222d') ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2) });
