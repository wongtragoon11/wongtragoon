'use strict';
// ชุดทดสอบรอบ 302: สัตว์เลี้ยงในคอนโดของร้านหยก (แมว สุนัข) ผู้เล่นจริง 1 คน กดปุ่มจริงในห้องจริง
// ก ยังไม่ซื้อไม่มีสัตว์ ร้านบอกราคา  ข ซื้อแมวแล้วแมวอยู่ในห้อง ลูบ ให้อาหาร เรียก ได้เสียงจริงของแต่ละอย่าง  ค ซื้อสุนัขเพิ่ม อยู่คู่กัน  ง ห้องสองแบบ
// จ เสียงร้องเองเป็นระยะเฉพาะตอนอยู่ในห้อง  ฉ แกล้งทำพังแล้วตัวกันฟ้อง ซ่อม เงียบ  ช สิทธิ์หายสัตว์หาย ไม่มีข้อผิดพลาด
// การซื้อจริงกับกฎฐานข้อมูลอยู่ในชุด r294/t_jade294.js ชุดนี้ใส่บันทึกการซื้อให้ร้านคิดสิทธิ์เอง (ทางเดียวกับที่เซิร์ฟเวอร์ส่งมา)
// ใช้: node --no-warnings tools/tests-r209/r302/t_pet302.js index.html    ต้องขึ้นว่า ผ่าน 14 ข้อ ไม่ผ่าน 0 ข้อ
process.env.IPO_PRIV = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { boot, key, hear, pick, playMode, menuAt, rules, chk, badSay, sleep } = require('../r218/lib218');
let ok = 0, bad = 0; const T = (n, c, i) => { if (c) ok++; else bad++; console.log((c ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (i !== undefined && (!c || process.env.JD_V) ? ' | ' + JSON.stringify(i).slice(0, 900) : '')); };
const P9 = 'window.__PRM126', SY = k => 'window.__MW.sys.' + k, HM = SY('home'), AU = SY('audio'), WD = SY('world');
(async () => {
  const { H, X } = await boot(process.argv[2] || 'index.html', [['คนเลี้ยงสัตว์สามศูนย์สอง', 's302p@test.x']]), A = X[0], ALL = [];
  const hearA = async (f, ms) => { const y = await hear(A, f, ms); ALL.push(...y); return y; };
  let kn = 0; const own = i => A.ev(`(()=>{const P=${P9};if(!P.log||typeof P.log!=='object')P.log={};P.log['s302t${kn++}']={d:-1,t:P.srv()-1000+${kn},i:'${i}'};P.apply9();return 1})()`), drop = () => A.ev(`(()=>{const P=${P9};Object.keys(P.log||{}).forEach(k=>{if(/^s302t/.test(k))delete P.log[k]});P.apply9();return 1})()`);
  const jump = z => A.ev(`(()=>{const h=${HM};h.H.in=1;if('${z}'==='lobby')h.H.fl=1;else h.H.fl=Math.max(2,Math.floor(${SY('state')}.ST.get('hmN')/100));h.tp('${z}');h.obPut();return h.H.z})()`);
  const pets = () => A.ev(`(()=>{const h=${HM},W0=${WD};return {z:h.H.z,L:h.zOb().filter(w=>w.pet).map(w=>[w.ck,w.x-W0.X0,w.y-W0.Y0,w.n,W.includes(w)]),inW:W.filter(w=>w&&w.pet).length,wk:h.PETS.map(p=>!!W0.WK[W0.tileAt(W0.X0+p[2],W0.Y0+p[3])]),PT:Object.assign({},h.PT)}})()`);
  const at = (l, t) => A.ev(`(()=>{const W0=${WD};walk=false;goal=null;posAllow();S.x=W0.X0+${l};S.y=W0.Y0+${t};posNote();mode='play';mn=null;window.__MW.tick();return 1})()`), last = () => A.ev(`(()=>{const L=${P9}.fxL||['',0,0];return [${HM}.PT.n+${HM}.PT.amb,L[0],${HM}.PT.err,L[1],L[2]]})()`), full = a => a[3] === a[4] && a[4] > 0; // [จำนวนครั้งที่สั่ง รหัสเสียงล่าสุด ข้อผิดพลาด ชั้นเสียงที่ดังจริง ชั้นเสียงทั้งหมด]
  const shopRows = async () => { const r = await A.ev(`(()=>{HOOK.jd.mwMenu();const o=(mn&&mn.items||[]).map(x=>String(x.t));mode='play';mn=null;return o})()`); return r.filter(t => /คอนโด/.test(t) && /แมว|สุนัข/.test(t)); };
  // เช่าห้องด้วยสิทธิ์ห้องพักฟรี แล้วเข้าห้อง
  await own('psrm'); await A.ev(`(${HM}.rent(${HM}.PLAN[${HM}.PLAN.length-1]),1)`); await sleep(400); const act = await A.ev(`${HM}.active()`);
  // ---------- ก ยังไม่ซื้อ ----------
  await jump('r2'); let p = await pets(), rows = await shopRows();
  T('ก1 ยังไม่ซื้อ ในห้องไม่มีสัตว์ จุดของสัตว์ไม่อยู่ในโลก', act && p.z === 'r2' && p.L.length === 0 && p.inW === 0, { act, p });
  T('ก2 ร้านของโลกมนุษย์มีแมวกับสุนัข บอกราคา 590 หยก ช่องของสัตว์ทั้ง 4 ช่องเดินถึงได้', rows.length === 2 && rows.every(t => /^(แมว|สุนัข)ในคอนโด 590 หยก /.test(t) && t.length <= 80) && p.wk.every(Boolean), { rows, wk: p.wk });
  // ---------- ข แมว ----------
  await own('jcat'); await jump('r2'); p = await pets(); rows = await shopRows();
  T('ข1 ซื้อแมวแล้ว แมวอยู่ในห้อง ชื่อถูก สุนัขยังไม่มี ร้านบอกว่ามีแล้ว', p.L.length === 1 && p.L[0][0] === 'pcat' && p.L[0][3] === 'แมวของคุณ (กด Enter)' && p.L[0][4] === true && p.inW === 2 && rows.some(t => t === 'แมวในคอนโด มีแล้ว อยู่ในห้องคอนโดของคุณ') && rows.some(t => /^สุนัขในคอนโด 590 หยก/.test(t)), { p, rows });
  await at(p.L[0][1], p.L[0][2]); const m = await menuAt(A), mi = (m.items || []).map(String);
  T('ข2 เดินไปที่แมวแล้วกด Enter ได้เมนู ลูบ ให้อาหาร เรียก', m.mode === 'menu' && JSON.stringify(mi.slice(0, 3)) === JSON.stringify(['ลูบแมว', 'ให้อาหารแมว', 'เรียกแมว']), { m });
  let a0 = await last(), y = await hearA(() => pick(A, /^ลูบแมว$/), 500), a1 = await last();
  T('ข3 ลูบแมว ได้เสียงแมวครางและข้อความสั้น', a1[0] === a0[0] + 1 && a1[1] === 'ptcp' && full(a1) && a1[2] === a0[2] && y.some(t => t === 'ลูบแมวแล้ว'), { a0, a1, y });
  await menuAt(A); a0 = await last(); y = await hearA(() => pick(A, /^ให้อาหารแมว$/), 500); a1 = await last(); const fd = a1.slice();
  await menuAt(A); const b0 = await last(), y2 = await hearA(() => pick(A, /^เรียกแมว$/), 500), b1 = await last();
  T('ข4 ให้อาหารได้เสียงเทอาหารแล้วตามด้วยเสียงคราง เรียกแล้วแมวร้องตอบ', fd[0] === a0[0] + 1 && fd[1] === 'ptcf' && fd[3] === 2 && full(fd) && y.some(t => t === 'ให้อาหารแมวแล้ว') && b1[0] === b0[0] + 1 && /^ptcm[12]$/.test(b1[1]) && full(b1) && y2.some(t => t === 'เรียกแมวแล้ว'), { a0, fd, b0, b1, y, y2 });
  // กดรัว 6 ครั้งติดกัน ต้องได้เสียงครบ ไม่มีเวลารอ ไม่มีข้อผิดพลาด
  const r0 = await last(); await A.ev(`(()=>{for(let i=0;i<6;i++)${HM}.petDo('pcat','call');return 1})()`); const r1 = await last();
  T('ข5 เรียกรัว 6 ครั้ง ได้เสียงครบ 6 ครั้ง ไม่มีเวลารอ ไม่มีข้อผิดพลาด', r1[0] === r0[0] + 6 && r1[2] === r0[2] && (await pets()).PT.err === 0, { r0, r1 });
  // ---------- ค สุนัข ----------
  await own('jdog'); await jump('r2'); p = await pets(); const dg = p.L.find(w => w[0] === 'pdog');
  T('ค1 ซื้อสุนัขเพิ่ม แมวกับสุนัขอยู่ในห้องคู่กันคนละช่อง', p.L.length === 2 && !!dg && dg[3] === 'สุนัขของคุณ (กด Enter)' && p.inW === 4 && new Set(p.L.map(w => w[1] + '_' + w[2])).size === 2, { p });
  await at(dg[1], dg[2]); const md = await menuAt(A), di = (md.items || []).map(String); const d0 = await last(), yd = await hearA(() => pick(A, /ลูบสุนัข$/), 500), d1 = await last();
  await playMode(A); const e0 = await last(); await A.ev(`(${HM}.petDo('pdog','call'),1)`); const e1 = await last();
  T('ค2 สุนัข ลูบได้เสียงหอบดีใจ เรียกได้เสียงเห่า', di.some(t => /ลูบสุนัข$/.test(t)) && d1[1] === 'ptdp' && full(d1) && d1[0] === d0[0] + 1 && yd.some(t => t === 'ลูบสุนัขแล้ว') && /^ptdb[12]$/.test(e1[1]) && full(e1) && e1[0] === e0[0] + 1, { di, d0, d1, yd, e1 });
  // ---------- ง ห้องอีกแบบ ----------
  await jump('r1'); p = await pets();
  T('ง1 ห้องสตูดิโอก็มีแมวกับสุนัขครบ คนละช่อง', p.z === 'r1' && p.L.length === 2 && new Set(p.L.map(w => w[1] + '_' + w[2])).size === 2, { p });
  // ---------- จ เสียงร้องเอง ----------
  const g0 = await last(); await A.ev(`(()=>{const h=${HM};h.PT.T=1;h.petAmb(Date.now());return 1})()`); const g1 = await last(), pa = (await pets()).PT;
  await jump('lobby'); await A.ev(`(()=>{const h=${HM};h.PT.T=1;h.petAmb(Date.now());return 1})()`); const g2 = await last(), pb = (await pets()).PT;
  T('จ1 อยู่ในห้อง สัตว์ร้องเองเบาๆ เป็นระยะ ออกนอกห้องแล้วไม่ร้อง', g1[0] === g0[0] + 1 && /^pt(cq|dq)[12]$/.test(g1[1]) && full(g1) && pa.amb === 1 && pa.T > Date.now() + 20000 && g2[0] === g1[0] && pb.amb === 1 && pb.T === 0, { g0, g1, g2, pa, pb });
  // ---------- ฉ ตัวกันและตัวซ่อม ----------
  await jump('r2'); const q0 = await rules(A); /* ทำพังกับอ่านตัวกันในคำสั่งเดียว เกมวางของในห้องคืนเองทุก 2 วินาที อ่านทีหลังบนเครื่องเร็วจะไม่เห็นว่าพัง (B302-01) */ const q1 = await A.ev(`(()=>{const w=W.find(w=>w&&w.pet);W.splice(W.indexOf(w),1);${HM}.PT.err=2;return {bad:window.__MW.run('all').map(r=>r.id)}})()`); await sleep(2800); await A.ev("(window.__MW.run('fix'),1)"); await sleep(300); const q2 = await rules(A); p = await pets();
  T('ฉ1 จุดของสัตว์หายจากโลกและเสียงสัตว์มีข้อผิดพลาด ตัวกันฟ้อง ซ่อมคืน แล้วเงียบ', !q0.bad.includes('hm_ob') && !q0.bad.includes('hm_pet') && q1.bad.includes('hm_ob') && q1.bad.includes('hm_pet') && !q2.bad.includes('hm_ob') && !q2.bad.includes('hm_pet') && p.inW === 4 && p.PT.err === 0, { q0: q0.bad, q1: q1.bad, q2: q2.bad, p });
  // ---------- ช สิทธิ์หาย ----------
  await drop(); await own('psrm'); await A.ev(`(${HM}.obPut(),1)`); p = await pets(); for (let i = 0; i < 30 && await A.ev('window.__AUDIO.KQ.sec>window.__AUDIO.KQ.max*3'); i++) await sleep(700); /* ชุดนี้ข้ามโลกแล้วเข้าคอนโดเร็วกว่าคนจริง เสียงของที่เดิมยังไม่ถูกคืน เกมคืนเองทุก 10 วินาที ไม่คืนใน 20 วินาทีถือว่าเสียจริง (B326-08) */ const c = await chk(A), bs = badSay(ALL);
  T('ช1 บันทึกการซื้อหาย สัตว์หายจากห้อง ไม่มีจุดค้างในโลก', p.L.length === 0 && p.inW === 0, { p });
  T('ช2 ตัวตรวจเบื้องหลังว่าง ไม่มีข้อความเสีย', c.length === 0 && bs.length === 0, { c, bs });
  console.log('== รอบ 302 สัตว์เลี้ยงในคอนโด ผ่าน ' + ok + ' ข้อ ไม่ผ่าน ' + bad + ' ข้อ'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
