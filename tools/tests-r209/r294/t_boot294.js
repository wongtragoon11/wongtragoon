'use strict';
// ชุดทดสอบรอบ 294 (B294-13): เปิดเกมแบบผู้เล่นจริงแล้วยืนเฉยๆ ตัวกัน ตัวซ่อมอัตโนมัติ และตัวตรวจของทุกระบบต้องเงียบ
// ทำไมต้องมี: ตัวกันใหม่ของร้านหยกฟ้องว่าลูปหยุดเดินบนเครื่องผู้เล่นจริง 11 เครื่องทันทีที่ขึ้นเว็บ (25 ธ.ค. 2569 01:56) ทั้งที่ลูปไม่ได้หยุด
// ชุดทดสอบเดิมล้างตัวนับของตัวกันก่อนแกล้งทำพัง จึงไม่มีข้อไหนดูว่าตอนเปิดเกมปกติมีตัวกันฟ้องหรือเปล่า ชุดนี้ดูทุกตัวของทุกระบบ ไม่ใช่เฉพาะร้านหยก
// เครื่อง ก คอมพิวเตอร์ความเร็วปกติ   เครื่อง ข โทรศัพท์ หน่วงหน่วยประมวลผล 4 เท่า (เครื่องจริงช้ากว่าเครื่องทดสอบ ลำดับของตัวจับเวลาตอนเปิดเกมจึงต่างกัน)
// ใช้: node --no-warnings tools/tests-r209/r294/t_boot294.js index.html    ต้องขึ้นว่า ผ่าน 9 ไม่ผ่าน 0    ราว 1 นาที
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const FIXS = 'ซ่อม' + 'อัตโนมัติ: '; // หัวข้อของบันทึกบั๊กที่ตัวซ่อมเขียน
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
// ตัวซ่อมที่วัดความหนักของเครื่องทำงานได้จริงบนเครื่องที่ถูกหน่วง ไม่ใช่การฟ้องเท็จ จึงไม่นับ (ข้อความของตัวซ่อมพวกนี้มีคำว่า หนักเกิน หรือ ใช้เวลาเกิน)
const SLOW = /หนักเกิน|ใช้เวลาเกิน/, ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน)/, WAIT = 21000; // ตัวกันที่จับเวลาใช้เกณฑ์ 12 วินาที จึงยืนรอให้เกินเกณฑ์ก่อนอ่านผล
const READ = `(()=>{const G=window.__GDL278||[],K=window.__KP295||null,B=(typeof BUGL!=='undefined'&&Array.isArray(BUGL))?BUGL:null,dg=[];
  (window.__R5DGH||[]).forEach(f=>{try{f(dg)}catch(e){dg.push('ตัวตรวจตอนเริ่มพัง '+e.message)}});
  const ck=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>ck.push(String(x)))}catch(e){ck.push('ตัวตรวจพัง '+e.message)}});
  return {n:G.length,ids:G.map(g=>g.id),hit:G.filter(g=>g.hit||g.ok||g.bad||g.offT).map(g=>[g.id,g.n,g.hit|0,g.ok|0,g.bad|0,String(g.lastM||'')]),
   kp:K?[K.back|0,K.set|0,K.cut|0,K.err|0,String(K.last||'')]:null,log:B?B.map(e=>String(e.s)+': '+String(e.m)):null,dg:dg.map(String),ck,mode:String(mode)}})()`;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r294/t_boot294.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), slow = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  slow.on('page', async p => { try { const c = await slow.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); } catch (e) { console.log('วัดได้ หน่วงเครื่อง ข ไม่ได้ ' + e.message); } });
  const A = wrap(await H.client('คนยืนเฉยคอม', 'b294a@test.x', {})), tA = Date.now(), B = wrap(await H.client('คนยืนเฉยมือถือ', 'b294b@test.x', { ctx: slow })), tB = Date.now();
  for (const [nm, C, t0] of [['ก คอมพิวเตอร์', A, tA], ['ข โทรศัพท์เครื่องช้า', B, tB]]) {
    const left = t0 + WAIT - Date.now(); if (left > 0) await sleep(left); const r = await C.ev(READ), k = nm[0];
    const fix = (r.log || []).filter(x => x.startsWith(FIXS) && !SLOW.test(x));
    console.log('วัดได้ เครื่อง ' + nm + ' ตัวกัน ' + r.n + ' ตัว เคยฟ้อง ' + r.hit.length + ' บันทึกบั๊ก ' + (r.log ? r.log.length : -1) + ' ข้อ');
    T(k + '1 เปิดเกมแล้วยืนเฉย 21 วินาที ตัวกันของทุกระบบไม่ฟ้องเลยแม้แต่ตัวเดียว (' + nm + ')', r.n >= 40 && r.ids.includes('jd_tick') && r.ids.includes('fst_tick') && r.hit.length === 0, { n: r.n, hit: r.hit });
    T(k + '2 ตัวซ่อมอัตโนมัติไม่ได้ซ่อมอะไรเลย บันทึกบั๊กไม่มีข้อความซ่อม', Array.isArray(r.log) && fix.length === 0, { fix: fix.slice(0, 6), log: (r.log || []).slice(0, 6) });
    T(k + '3 ตัวซ่อมของระบบเก่าไม่ได้ใส่อะไรคืน ไม่ได้ตั้งค่าใหม่ ไม่มีข้อผิดพลาด', !!r.kp && r.kp.slice(0, 4).every(v => v === 0), r.kp);
    // เครื่อง ข ถูกหน่วง 4 เท่า ตัวตรวจที่วัดว่าระบบอื่นทำงานทันเวลาหรือไม่ฟ้องได้จริง จึงพิมพ์ไว้ให้เห็นแต่ไม่ใช้ตัดสิน เครื่อง ก ความเร็วปกติต้องว่างทุกข้อ
    const ck = k === 'ข' ? [] : r.ck; if (k === 'ข' && r.ck.length) console.log('วัดได้ เครื่อง ข ตัวตรวจเบื้องหลังตอนเครื่องช้า ' + JSON.stringify(r.ck.slice(0, 4)));
    T(k + '4 ตัวตรวจเบื้องหลังและตัวตรวจตอนเริ่มว่าง เกมอยู่ในโหมดเล่น', ck.length === 0 && r.dg.filter(x => !ROAM.test(x)).length === 0 && r.mode === 'play', { ck: r.ck.slice(0, 6), dg: r.dg.slice(0, 6), mode: r.mode });
  }
  // ค1 รอบ 320 (B320-08): ข่าวเก่าลงทีหลังแล้วลำดับสลับ ตัวกันต้องเรียงเองเงียบๆ ไม่ฟ้องและไม่นับเป็นการซ่อม แต่ถ้าแย่งกันเรียงไม่จบต้องฟ้อง
  const n5 = await A.ev(`(()=>{const M=window.__MW,r=M.G.find(x=>x.id==='rc_news'),a=NEWS.find(n=>n&&n.gd==='r223'),b=NEWS.find(n=>n&&/^r222/.test(String(n.gd||''))),f0=M.fix,q0=r.nq|0,mix=()=>{b.id=a.id+50;r.bad=Date.now()-1e5;return !r.ok()},hit=()=>M.run('chk').some(x=>x.id==='rc_news'),o={};o.a=mix();o.b=hit();o.c=!!r.ok();o.d=M.fix-f0;o.e=(r.nq|0)-q0;r.nq=99;o.f=mix();o.g=hit();r.nq=q0;r.fix();o.h=hit();return o})()`);
  T('ค1 ข่าวเก่าลงทีหลัง ลำดับสลับ ตัวกันเรียงเองก่อน ไม่ฟ้อง ไม่นับเป็นการซ่อม และยังฟ้องเมื่อแย่งกันเรียงไม่จบ', JSON.stringify(n5) === '{"a":true,"b":false,"c":true,"d":0,"e":1,"f":true,"g":true,"h":false}', n5);
  await H.close(); process.exit(done('รอบ 294 เปิดเกมแล้วทุกตัวกันเงียบ') ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
