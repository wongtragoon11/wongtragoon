// รอบ 255: แก้บั๊กจากรายงานผู้ทดสอบ 20 ธ.ค. 2569 06:16 กันบั๊ก B255-01 ถึง B255-06
// ใช้: node tools/tests-r209/r255/t_fix255.js index.html  ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง กด Enter Esc และเลือกเมนูด้วยปุ่มจริง
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const L = require('../r210/lib210');
const { pick, badSay } = require('../r218/lib218');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r255/t_fix255.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}); const A = wrap(await H.client('ผู้ทดสอบรอบสองห้าห้า', 'r255a@test.x', {})); await L.setup(A); await sleep(2500);
  const ALL = []; const hear = async (f, ms) => { const t0 = await A.mark(); await f(); await sleep(ms || 400); const y = (await A.says(t0)).map(String); ALL.push(...y); return y };
  const key = async (k, ms) => { await A.page.keyboard.press(k); await sleep(ms || 300) };
  const ev = s => A.ev(s);
  const lines = async () => (await A.chk()).map(String);
  const full = () => ev('(S.hp=mhp(),S.qi=mqi(),1)');

  // ---------- ก. ยันต์เปลี่ยนชื่อ (B255-06 ห้ามมีคำว่า บัตร) ----------
  const nm = await ev("(I.rename_card&&I.rename_card.n)");
  await ev("(add('rename_card',1),mode='play',mn=null,1)");
  const y1 = await hear(() => ev("(useItem('rename_card'),1)"), 600);
  const tip = await ev("TIPS.some(t=>/ยันต์เปลี่ยนชื่อ/.test(t))&&!TIPS.some(t=>/บัตร/.test(t))");
  T('ก1 ของเปลี่ยนชื่อชื่อว่า ยันต์เปลี่ยนชื่อ ใช้แล้วขึ้นช่องพิมพ์ชื่อใหม่ เคล็ดลับพูดถึงยันต์ ไม่มีคำว่า บัตร', nm === 'ยันต์เปลี่ยนชื่อ' && tip && y1.some(t => /พิมพ์ชื่อใหม่/.test(t)) && !y1.some(t => /บัตร/.test(t)), { nm, tip, y1: y1.slice(0, 4) });
  await key('Escape', 400); await A.play();

  // ---------- ข. หน้าต่างเลือกจำนวนถูกเมนูอื่นทับ (B255-05) ----------
  await ev("(add('herb',10),1)");
  const q1 = await ev("(qtyMenu('ทดสอบเลือกจำนวน',10,'ชิ้น',[],n=>0),[mode,QTY.open])");
  const q2 = await ev("(menu('ทดสอบเมนูอื่น',[{t:'รายการหนึ่ง'},{t:'รายการสอง'}]),[mode,QTY.open])");
  await key('Escape', 400); await A.play(); await sleep(300);
  const q3 = await ev("(qtyMenu('ทดสอบเลือกจำนวน',10,'ชิ้น',[],n=>0),[mode,QTY.open,!!(mn&&mn.qty)])");
  await key('Escape', 400); await A.play();
  T('ข1 เปิดเมนูอื่นทับหน้าต่างเลือกจำนวน สถานะหน้าต่างเลือกจำนวนถูกล้าง หน้าต่างเลือกจำนวนใหม่ยังเปิดได้ปกติ', q1[1] === true && q2[0] === 'menu' && q2[1] === false && q3[1] === true && q3[2] === true, { q1, q2, q3 });
  T('ข2 ตัวตรวจไม่แจ้งหน้าต่างเลือกจำนวนค้าง', !(await lines()).some(t => /เลือกจำนวน/.test(t)));

  // ---------- ค. อาวุธหนัก ตัวตรวจนับเฉพาะครั้งที่ตีด้วยอาวุธหนัก (B255-04) ----------
  const W = await ev("(()=>{const ks=Object.keys(I).filter(id=>I[id]&&I[id].u==='eq'&&I[id].atk>0);const hv=k=>!!HVW[window.__WKOF(k)];return [ks.find(k=>!hv(k)),ks.find(k=>hv(k))]})()");
  const hit = n => ev(`(()=>{const t=MS.find(m=>!m.dead&&m.hp>0);if(!t)return 0;for(let i=0;i<${n};i++){const h=t.hp;try{window.__WFX(t,1,SK.fist)}catch(e){}t.hp=h}return 1})()`);
  await ev(`(S.wpn=${JSON.stringify(W[0])},1)`); const h1 = await hit(25);
  await ev(`(S.wpn=${JSON.stringify(W[1])},1)`); await sleep(200);
  const c1 = (await lines()).filter(t => /อาวุธหนัก/.test(t));
  const h2 = await hit(25); const c2 = (await lines()).filter(t => /อาวุธหนัก/.test(t));
  await ev('(S.wpn=null,1)');
  T('ค1 ตีด้วยอาวุธเบา 25 ครั้งแล้วเปลี่ยนเป็นอาวุธหนัก ตัวตรวจไม่แจ้งผิด ตีด้วยอาวุธหนักต่อ แรงกระแทกทำงาน ไม่มีคำแจ้ง', !!W[0] && !!W[1] && h1 === 1 && h2 === 1 && c1.length === 0 && c2.length === 0, { W, c1, c2 });

  // ---------- ง. ประลองกับผู้คน (B255-01 B255-02) ----------
  await sleep(Math.max(0, 11000));
  const startDuel = async skip => { for (let i = 0; i < 40; i++) {
      const o = await ev(`(()=>{const N=window.__NL77,F=(N&&N.FOLKS)||[];const L=F.filter(o=>o&&o.n&&!${JSON.stringify(skip)}.includes(o.n)&&Number.isFinite(o.x)&&!solidAt(o.x+1,o.y)&&zoneAt(o.x+1,o.y)&&zoneAt(o.x+1,o.y).id===o.z);const o=L[${i}];if(!o)return null;tele(o.x+1,o.y,'ทดสอบ');mode='play';mn=null;S.hp=mhp();S.qi=mqi();return o.n})()`);
      if (!o) return null; await sleep(500);
      await ev(`(()=>{const o=window.__NL77.FOLKS.find(q=>q.n===${JSON.stringify(o)});window.__NL77.talk100(o,()=>0);return 1})()`); await sleep(300);
      const r = await pick(A, /^ขอประลองฝีมือ/);
      /* รอบ 281 (B281-07): คู่ประลองตีครั้งแรก 1.0 ถึง 2.7 วินาทีหลังเริ่ม ตีทีเดียวผู้เล่นทดสอบแพ้ เครื่องงานหนักตรึงไม่ทันจึงตกข้อ ง3 ง4 บางครั้ง: ตรึงในคำสั่งเดียวกับที่ดูว่ายังไม่โดนตี (1) โดนตีไปแล้วไม่นับ รอจบแล้วไปคนถัดไป (2) */
      let s = 0; for (let k = 0; k < 12 && !s && !r.err; k++) { s = await ev("(()=>{const m=MS.find(q=>q.k==='dl106'&&!q.dead);if(!m||!m.duel||!window.__DL106.on())return 0;if(m.duel.lose||S.hp<mhp()*.95)return 2;m.stun=Date.now()+60000;m.duel.nx=Date.now()+60000;return 1})()"); if (!s) await sleep(40) }
      if (s === 1) { await sleep(300); return o } if (s === 2) await sleep(1000); await A.play() } return null };
  const n1 = await startDuel([]);
  const d1 = n1 && await ev("(()=>{const m=MS.find(q=>q.k==='dl106'&&!q.dead);const AU=window.__AUDIO;return {z:m&&m.z,duel:MD.dl106&&MD.dl106.duel,atk:MD.dl106&&MD.dl106.atk,def:MD.dl106&&MD.dl106.def,v:!!(AU.MVOX.dl106),sz:!!window.__MSIZE.dl106,sp:window.__MAI.MSPD.dl106}})()");
  T('ง1 กด Enter เลือก ขอประลองฝีมือ ได้คู่ประลอง มีเสียงคน ขนาดตัว และความเร็วเดิน 300', !!n1 && d1 && d1.duel === 1 && d1.v && d1.sz && d1.sp === 300, { n1, d1 });
  const dg = await ev("(()=>{const D=window.__AUDIO.diag();return D.problems.filter(t=>/dl106|ประลอง/.test(t))})()");
  const t0d = await A.mark();
  for (let i = 0; i < 16; i++) { await full(); await sleep(1000) }
  const a1 = await ev("({on:window.__DL106.on(),atk:MD.dl106&&MD.dl106.atk,def:MD.dl106&&MD.dl106.def})");
  const ys = a1.on ? [] : (await A.says(t0d)).map(String).filter(t => /ประลอง|ชนะ|แพ้|ออกจาก|ยุติ|หมดสติ|ผิดพลาด/.test(t)).slice(-4); /* รอบ 258: ถ้าการประลองจบก่อนเวลา พิมพ์ข้อความที่เกมพูดตอนจบ ไว้หาสาเหตุ */
  const cl = (await lines()).filter(t => /dl106|มีอสูรในเมือง|ความเร็วเดิน/.test(t));
  T('ง2 ระหว่างประลองตัวตรวจเสียงและตัวตรวจเบื้องหลังไม่แจ้งเรื่องคู่ประลอง ไม่แจ้งอสูรในเมือง', dg.length === 0 && cl.length === 0, { dg, cl });
  T('ง3 ผ่านไป 16 วินาที ค่าโจมตีและป้องกันของคู่ประลองไม่ถูกตัวปรับความโหดของอสูรเปลี่ยน', !!d1 && a1.on && a1.atk === d1.atk && a1.def === d1.def, { d1, a1, ys });
  await ev("(()=>{const m=MS.find(q=>q.k==='dl106'&&!q.dead);if(m)window.__DL106.end(m);return 1})()"); await sleep(600); await A.play();
  // ประลองรอบสองกับคนอื่นที่ค่าโจมตีต่างกัน ค่าต้องเป็นของคนใหม่ ไม่ใช่ค่าที่ค้างจากรอบแรก
  let n2 = null, d2 = null; const skip = [n1];
  for (let k = 0; k < 6 && n1; k++) { n2 = await startDuel(skip); if (!n2) break; d2 = await ev("({atk:MD.dl106.atk,def:MD.dl106.def})"); if (d2.atk !== d1.atk || d2.def !== d1.def) break;
    await ev("(()=>{const m=MS.find(q=>q.k==='dl106'&&!q.dead);if(m)window.__DL106.end(m);return 1})()"); await sleep(500); await A.play(); skip.push(n2); n2 = null }
  const t0e = await A.mark(); for (let i = 0; i < 16 && n2; i++) { await full(); await sleep(1000) }
  const a2 = n2 && await ev("({on:window.__DL106.on(),atk:MD.dl106&&MD.dl106.atk,def:MD.dl106&&MD.dl106.def})"); const yt = a2 && a2.on ? [] : (await A.says(t0e)).map(String).slice(-6), po = await ev("(()=>{const m=MS.find(q=>q.k==='dl106');return {x:S.x,y:S.y,z:(zoneAt(S.x,S.y)||{}).id,hp:Math.round(S.hp),mhp:mhp(),m:m?[m.x,m.y,m.z]:null}})()"); /* รอบ 273: จบก่อนเวลาแล้วพิมพ์เหตุ */
  T('ง4 ประลองรอบสองกับคนที่ฝีมือต่างกัน ผ่านไป 16 วินาที ค่ายังเป็นของคนใหม่ ไม่ถูกเปลี่ยนเป็นค่าของคู่ประลองคนแรก', !!n2 && a2 && a2.on && a2.atk === d2.atk && a2.def === d2.def, { n1, n2, d1, d2, a2, yt, po });
  await ev("(()=>{const m=MS.find(q=>q.k==='dl106'&&!q.dead);if(m)window.__DL106.end(m);return 1})()"); await sleep(600); await A.play();
  T('ง5 จบการประลองแล้ว ข้อมูลคู่ประลองถูกลบ ตัวตรวจเบื้องหลังไม่มีคำแจ้ง', await ev("(!window.__DL106.on()&&!MD.dl106&&!MS.some(q=>q.k==='dl106'&&!q.dead))") && (await lines()).length === 0, await lines());

  // ---------- จ. ปุ่มฟังรถบนแผงปุ่มสัมผัส ย้ายเขตแล้วซ่อนหรือขึ้นทันที (B255-03) ----------
  await L.goMw(A); await sleep(1500);
  const PB = "(()=>{const b=document.querySelector('#pad [data-code=\"KeyT\"]');return {zid:window.__MW.zid,in1:window.__MW.in1,hid:b?b.hidden:null}})()";
  const p0 = await ev(PB);
  const zs = [['mw2', 12601 + 280, 40000 + 270, 40, 40]];/* ย่านแสงตะวัน เขต mw2 ต้นทาง 12601 40000 กว้างยาว 601 */
  let p1 = null, p2 = null, pc = null, ok = false;
  for (const z of zs || []) { const t = await ev(`(()=>{for(let dy=0;dy<${z[4]};dy+=2)for(let dx=0;dx<${z[3]};dx+=2){const x=${z[1]}+dx,y=${z[2]}+dy;const q=zoneAt(x,y);if(q&&q.id===${JSON.stringify(z[0])}&&!solidAt(x,y))return [x,y]}return null})()`);
    if (!t) continue; const back = await ev('[S.x,S.y]');
    await ev(`(walk=false,posAllow(),S.x=${t[0]},S.y=${t[1]},posNote(),mode='play',mn=null,1)`); await sleep(700); pc = await ev(PB);/* รอบ 368: ย่านแสงตะวันมีรถวิ่งแล้ว ปุ่มต้องยังอยู่ */
    const vp = await ev('window.__MW.sys.act.VP'); await ev(`(walk=false,posAllow(),S.x=${vp[0]},S.y=${vp[1]},posNote(),mode='play',mn=null,1)`); await sleep(700); p1 = await ev(PB);/* ออกนอกโลกปัจจุบัน ไม่มีรถ ปุ่มต้องซ่อน */
    await ev(`(walk=false,posAllow(),S.x=${back[0]},S.y=${back[1]},posNote(),mode='play',mn=null,1)`); await sleep(700); p2 = await ev(PB);
    ok = true; break }
  T('จ1 อยู่ย่านรื่นรมย์ปุ่มฟังรถขึ้น ไปย่านแสงตะวันที่มีรถวิ่งปุ่มยังอยู่ ออกนอกโลกปัจจุบันปุ่มซ่อนภายใน 1 วินาที กลับมาปุ่มขึ้นอีก ไม่ต้องรอตัวซ่อม', ok && p0.in1 === true && p0.hid === false && pc && pc.zid === 'mw2' && pc.hid === false && p1 && p1.hid === true && p2 && p2.in1 === true && p2.hid === false, { p0, pc, p1, p2, zs });

  const rr = await ev("({bad:window.__MW.run('all').map(r=>r.id),err:window.__MW.err})"), cc = await lines(), bs = badSay(ALL);
  T('ฉ1 กฎของโลกปัจจุบันผ่านทุกข้อ ตัวตรวจเบื้องหลัง CHK ว่าง ไม่มีข้อความเสีย', rr.bad.length === 0 && rr.err === 0 && cc.length === 0 && bs.length === 0, { rr, cc: cc.slice(0, 5), bs: bs.slice(0, 5) });
  await H.close(); process.exit(done('รอบ 255 แก้บั๊กจากรายงานผู้ทดสอบ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
