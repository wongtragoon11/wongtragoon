// รอบ 201: โรงน้ำชา (ผู้เล่นทั่วไป) เตรียมของ เปิดแผง รับคำสั่ง ชง เสิร์ฟ ปิดแผง กรณีพัง และทิปจากชุดผ้าไหมกับช่อดอกไม้ (ทดสอบเท่านั้น)
const { mk, wrap, sleep, T, done, X0, Y0, CX, TY0 } = require('./lib');
(async () => {
  const H = await mk(process.argv[2]);
  const A = wrap(await H.client('ทดสอบแผงชา', 'tea@test.x')); await A.focus();
  // รอบ 202: ชุดนี้ตรวจทิปและจังหวะลูกค้าแบบตายตัว จึงเลื่อนเหตุการณ์ในร้าน (สุ่ม รอบละครั้ง) ออกไปทุกวินาที เหตุการณ์ในร้านทดสอบโดยตรงในชุด r202/t_town.js
  const noEv = setInterval(() => { A.ev('(window.__RJ200.ses()&&window.__RJ200.ses().ev&&(window.__RJ200.ses().ev.at=1e12),1)').catch(() => {}) }, 1000); noEv.unref();
  const Q = c => A.ev(c);
  await Q('(window.__RJ200.T.D(),S.rj200.reg=1,S.rj200.cash=300,1)');
  await A.tp(X0 + 340, Y0 + 341); const dn0 = await Q('window.__DR186.ST.n'); await A.press('enter', 700); let s = await A.st();
  T('เข้าประตูโรงน้ำชา', s.z === 'zrj_tea' && s.x === CX && s.y === TY0 + 23, s); T('ประตูมีเสียงประจำสถานที่', (await Q('window.__DR186.ST.n')) === dn0 + 1 && (await Q('!!window.__DR186.PL.zrj_tea&&!window.__DR186.PL.zrj_tea.bad')) === true, await Q('window.__DR186.ST'));
  T('ในโรงน้ำชาใช้ลูปของตัวเอง', (await Q("(()=>{const b=HOOK.bedOfZ(zoneAt(S.x,S.y));return b&&b[0]})()")) === 'r_q9bzrjtea_1', await Q("HOOK.bedOfZ(zoneAt(S.x,S.y))"));
  await A.tp(CX - 9, TY0 + 15); let t0 = await A.mark(); await A.press('enter', 300); let sy = await A.says(t0); T('เถ้าแก่เนี้ยพูด', sy.some(x => /แผงว่างมีให้เช่าเป็นรอบ/.test(x)), sy);
  await A.tp(CX, TY0 + 11); await A.press('enter', 300); s = await A.st(); T('เคาน์เตอร์: เมนูเตรียมของ 10 รายการ (รอบ 202 เพิ่มขยายแผงและลูกค้าประจำต่อท้าย ลำดับเดิมไม่เลื่อน)', s.mode === 'menu' && s.t === 'เคาน์เตอร์แผงชาของเจ้า' && s.items.length === 10 && /^เปิดแผง/.test(s.items[0]) && /^วิธีเล่น/.test(s.items[7]), s);
  t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('เปิดแผงไม่ได้ถ้าของไม่พอ', sy.some(x => /ของในแผงไม่พอชงชาสักสูตร/.test(x)) && (await Q('window.__RJ200.ses()')) === null, sy);
  await sleep(4500); s = await A.st(); T('เมนูเตรียมของไม่ถูกตัวซ่อมปิดเอง (บั๊กรอบ 200 ข้อ 1)', s.mode === 'menu' && s.t === 'เคาน์เตอร์แผงชาของเจ้า', s);
  await A.press('down'); await A.press('enter', 300); s = await A.st(); T('ยืนยันสั่งของ: ข้อแรกคือ ไม่', s.mode === 'menu' && s.rj === 'yn' && s.items[0] === 'ไม่' && s.i === 0, s);
  await A.press('enter', 300); let o = await A.rj(); T('ตอบไม่: ไม่เสียเงิน', o.cash === 300 && o.stock.lj === 0, o.stock);
  s = await A.st(); T('กลับเมนูเตรียมของที่ข้อเดิม', s.mode === 'menu' && s.t === 'เคาน์เตอร์แผงชาของเจ้า' && s.i === 1, [s.t, s.i]);
  await A.press('enter', 300); await A.press('down'); await A.press('enter', 400); o = await A.rj();
  T('ตอบใช่: ได้ของและเสียเงิน', o.cash < 300 && o.stock.lj >= 6 && o.stock.jh >= 6 && o.stock.honey >= 6 && o.stock.water >= 12 && o.stock.coal >= 12, [o.cash, o.stock]);
  s = await A.st(); await A.ev('(mn.i=4,1)'); await A.press('enter', 300); s = await A.st(); T('สมุดสูตร 2 สูตร', s.mode === 'menu' && s.items.length === 3 && /ชาเขียวหลงจิ่ง ราคา 9/.test(s.items[0]), s.items); await A.press('esc', 300);
  s = await A.st(); T('ออกจากสมุดสูตรกลับเมนูเตรียมของ', s.t === 'เคาน์เตอร์แผงชาของเจ้า' && s.i === 4, [s.t, s.i]);
  await A.ev('(mn.i=5,1)'); await A.press('enter', 300); s = await A.st(); T('เรียนสูตร: มี 5 สูตรให้เรียน', s.mode === 'menu' && s.items.length === 6, s.items);
  t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('เรียนสูตร: ฝีมือไม่ถึง', sy.some(x => /ฝีมือปรุงชายังไม่ถึงขั้น/.test(x)), sy); await A.press('esc', 300);
  // ช่อดอกไม้ประดับแผง และชุดผ้าไหม
  await Q('(S.rj200.g.bouquet=1,S.rj200.robe=1,1)'); await A.ev('(mn.i=2,1)'); await A.press('enter', 300); s = await A.st(); T('เมนูเอาของในตะกร้ามาใช้ 5 ข้อ มีประดับแผง', s.items.length === 5 && /^ประดับแผงด้วยช่อดอกโบตั๋น มี 1 ช่อ/.test(s.items[3]), s.items);
  await A.ev('(mn.i=3,1)'); await A.press('enter', 250); o = await A.rj(); s = await A.st(); T('ประดับแผง: ใช้ 1 ช่อ ได้ 3 รอบ', o.deco === 3 && o.g.bouquet === 0 && /ประดับได้อีก 3 รอบ/.test(s.items[3]), [o.deco, s.items[3]]);
  t0 = await A.mark(); await A.press('enter', 250); sy = await A.says(t0); T('ไม่มีช่อดอกไม้ บอกที่หา', sy.some(x => /ไม่มีช่อดอกโบตั๋นในตะกร้า/.test(x)) && (await A.rj()).deco === 3, sy); await A.press('esc', 300);
  const cashAfterBuy = (await A.rj()).cash;
  // เปิดแผง
  await A.ev('(mn.i=0,1)'); await A.press('enter', 400); s = await A.st(); o = await A.rj();
  T('เปิดแผง: หน้าแผง 9 ปุ่ม', s.mode === 'menu' && s.t === 'หน้าแผงชา' && s.items.length === 9 && /^1 รับคำสั่ง/.test(s.items[0]) && /^9 ปิดแผง/.test(s.items[8]), s);
  T('เปิดแผง: จ่ายค่าเช่า 20 ใช้ดอกไม้ประดับ 1 รอบ', o.cash === cashAfterBuy - 20 && o.days === 1 && o.deco === 2 && (await Q('window.__RJ200.ses().deco')) === 1, [o.cash, cashAfterBuy, o.deco]);
  t0 = await A.mark(); await A.press('1', 200); sy = await A.says(t0); T('ยังไม่มีลูกค้า', sy.some(x => /ไม่มีลูกค้ารอสั่ง/.test(x)), sy);
  t0 = await A.mark(); await A.press('2', 200); await A.press('3', 200); sy = await A.says(t0); T('ยังไม่มีคำสั่ง/ชา', sy.some(x => /ไม่มีคำสั่งรอชง/.test(x)) && sy.some(x => /ยังไม่มีชาพร้อมเสิร์ฟ/.test(x)), sy);
  let n = 0; for (let i = 0; i < 40 && !n; i++) { await sleep(200); n = await Q('window.__RJ200.ses().cust.length') } T('ลูกค้าคนแรกมาใน 4 วินาที', n === 1);
  s = await A.st(); T('หน้าแผงนับคนรอสั่ง', /^1 รับคำสั่ง รอสั่ง 1 คน/.test(s.items[0]), s.items[0]);
  const serveOne = async (opt) => {
    opt = opt || {}; await A.press('1', 250); let m = await A.st(); if (m.t !== 'รับคำสั่ง') return { fail: 'ไม่เข้าเมนูรับคำสั่ง', m };
    const c = await Q("(()=>{const c=window.__RJ200.ses().cust.filter(x=>x.st==='wait').sort((a,b)=>b.w-a.w)[0];return c?{id:c.id,rec:c.rec,opt:c.opt,line:c.line}:null})()"); if (!c) return { fail: 'ไม่มีลูกค้า' };
    const names = await Q('(()=>{const R=window.__RJ200.T.REC,o={};Object.keys(R).forEach(k=>o[k]=R[k].n);return o})()');
    if (!(m.items.length === 5 && m.items[0].includes(c.line) && c.opt.every((k, i) => m.items[i + 1] === (i + 1) + ' ' + names[k]) && c.line.includes(names[c.rec]))) return { fail: 'เมนูรับคำสั่งไม่ตรง', m, c };
    await A.press(String(c.opt.indexOf(c.rec) + 1), 250); m = await A.st(); if (m.t !== 'หน้าแผงชา' || m.i !== 1) return { fail: 'รับคำสั่งแล้วไม่กลับหน้าแผงที่ปุ่ม 2', m };
    await A.press('2', 250); m = await A.st(); if (!/^ชง/.test(m.t)) return { fail: 'ไม่เข้าเมนูชง', m };
    const steps = await Q(`window.__RJ200.T.REC['${c.rec}'].s`); let wrongDone = 0;
    for (const st of steps) {
      if (opt.wrong && wrongDone < opt.wrong && st !== steps[steps.length - 1]) { const w = steps[steps.indexOf(st) + 1]; await A.press(String(w), 150); wrongDone++ }
      if (st === 1) { await A.press('1', 200); let rdy = 0; for (let i = 0; i < 60 && !rdy; i++) { await sleep(200); rdy = await Q(`(()=>{const c=window.__RJ200.ses().cust.find(x=>x.id===${c.id});return c&&c.boil&&Date.now()>=c.boil.ready+300?1:0})()`) } await A.press('1', 200) }
      else await A.press(String(st), 200);
    }
    m = await A.st(); if (m.t !== 'หน้าแผงชา' || m.i !== 2) return { fail: 'ชงเสร็จแล้วไม่กลับหน้าแผงที่ปุ่ม 3', m, steps };
    const t1 = await A.mark(); await A.press('3', 300); const said = await A.says(t1); return { c, said, steps };
  };
  let o0 = await A.rj(); let r = await serveOne(); o = await A.rj();
  T('เสิร์ฟถ้วยแรก 5 ดาว', !r.fail && r.said.some(x => /ได้ 5 ดาว/.test(x)) && o.served === 1 && o.cash > o0.cash && o.xp.tea === 3 && o.rep === 1, [r.fail, r.said, o.cash, o0.cash, o.xp.tea]);
  { const p = await Q(`window.__RJ200.T.REC['${r.c.rec}'].p`), want = Math.ceil(Math.ceil(p * .3) * 1.3), tip = await Q('window.__RJ200.ses().tip'); T('ทิปเพิ่มจากชุดผ้าไหม 2 ใน 10 และช่อดอกไม้ 1 ใน 10', tip === want && o.cash === o0.cash + p + want, [p, want, tip, o.cash - o0.cash]) }
  T('ใช้ของตามสูตร', o.stock.water === o0.stock.water - 1 && o.stock.coal === o0.stock.coal - 1, [o0.stock, o.stock]);
  n = 0; for (let i = 0; i < 150 && !n; i++) { await sleep(200); n = await Q("window.__RJ200.ses().cust.filter(x=>x.st==='wait').length") } T('ลูกค้าคนที่สองมา', n >= 1);
  r = await serveOne({ wrong: 1 }); o = await A.rj(); T('ผิดลำดับ 1 ครั้งเหลือ 4 ดาว', !r.fail && r.said.some(x => /ได้ 4 ดาว/.test(x)) && o.served === 2, [r.fail, r.said]);
  n = 0; for (let i = 0; i < 150 && !n; i++) { await sleep(200); n = await Q("window.__RJ200.ses().cust.filter(x=>x.st==='wait').length") }
  await A.press('1', 250); let c3 = await Q("(()=>{const c=window.__RJ200.ses().cust.filter(x=>x.st==='wait').sort((a,b)=>b.w-a.w)[0];return {rec:c.rec,opt:c.opt}})()"); const wi = c3.opt.findIndex(k => k !== c3.rec);
  t0 = await A.mark(); const rep0 = (await A.rj()).rep; await A.press(String(wi + 1), 300); sy = await A.says(t0); s = await A.st(); o = await A.rj();
  T('จดผิด: ลูกค้าเดินออก ชื่อเสียงลด', sy.some(x => /จดผิด/.test(x)) && s.t === 'หน้าแผงชา' && o.rep === Math.max(0, rep0 - 1) && (await Q('window.__RJ200.ses().walk')) === 1, [sy, s.t, o.rep, rep0]);
  n = 0; for (let i = 0; i < 150 && !n; i++) { await sleep(200); n = await Q("window.__RJ200.ses().cust.filter(x=>x.st==='wait').length") }
  await A.press('1', 250); c3 = await Q("(()=>{const c=window.__RJ200.ses().cust.filter(x=>x.st==='wait').sort((a,b)=>b.w-a.w)[0];return {id:c.id,rec:c.rec,opt:c.opt}})()"); await A.press(String(c3.opt.indexOf(c3.rec) + 1), 250);
  const w0 = (await A.rj()).stock.water; await A.press('2', 250); const stp = await Q(`window.__RJ200.T.REC['${c3.rec}'].s`);
  t0 = await A.mark(); for (let i = 0; i < 3; i++) await A.press(String(stp[1]), 150); sy = await A.says(t0); s = await A.st();
  T('พลาดสามครั้งชาเสีย กลับหน้าแผง', sy.some(x => /พลาดครบสามครั้ง/.test(x)) && s.t === 'หน้าแผงชา' && (await Q(`window.__RJ200.ses().cust.find(x=>x.id===${c3.id}).st`)) === 'ord', [sy, s.t]);
  await A.press('2', 250); o = await A.rj(); T('ชงใหม่ใช้ของชุดใหม่', o.stock.water === w0 - 2, [w0, o.stock.water]);
  t0 = await A.mark(); await A.press('1', 150); await A.press('1', 250); sy = await A.says(t0); T('ยกกาเร็วไป เสียดาว', sy.some(x => /ยกกาลงเร็วไป/.test(x)), sy);
  await A.press('esc', 250); s = await A.st(); T('Escape พักกา กลับหน้าแผง', s.t === 'หน้าแผงชา', s.t); await A.press('2', 250); s = await A.st(); T('กลับมาชงกาเดิมต่อ ขั้นต้มน้ำผ่านแล้ว', /^ชง/.test(s.t) && !s.items.some(x => /^1 /.test(x)), s.items);
  for (const st of stp.slice(1)) await A.press(String(st), 200); t0 = await A.mark(); await A.press('3', 300); sy = await A.says(t0); T('กาที่เคยเสียและยกเร็ว ได้ 3 ดาว', sy.some(x => /ได้ 3 ดาว/.test(x)), sy);
  // กดมั่ว
  const KS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'enter', 'esc', 'up', 'down', 'left', 'right', '-', 'm', 'i', 'l', 'h', 'r'];
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; t0 = await A.mark();
  for (let i = 0; i < 260; i++) { const k = KS[Math.floor(rnd() * KS.length)]; await A.page.keyboard.press(({ '-': 'Minus', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', enter: 'Enter', esc: 'Escape' })[k] || (/^\d$/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase())); if (i % 20 === 0) await sleep(60) }
  await sleep(600); sy = await A.says(t0); T('กดมั่ว 260 ครั้ง: ไม่มีคำพูดเสีย', !sy.some(x => /undefined|NaN|\[object/.test(x)), sy.filter(x => /undefined|NaN|\[object/.test(x)).slice(0, 5));
  let c = await A.chk(); T('กดมั่ว: CHK สะอาด', c.length === 0, c); T('กดมั่ว: ไม่มี error', A.errs().length === 0, A.errs().slice(0, 5));
  o = await A.rj(); T('กดมั่ว: ค่าในเซฟยังถูกต้อง', (await Q('window.__RJ200.T.audit(false)')) === 0 && o.cash >= 0, o);
  await A.play(); await A.focus(); await A.tp(CX, TY0 + 11);
  let ses = await Q('!!window.__RJ200.ses()'); if (!ses) { await Q('(S.rj200.cash=Math.max(S.rj200.cash,200),S.rj200.stock.lj=20,S.rj200.stock.water=30,S.rj200.stock.coal=30,1)'); await A.press('enter', 300); await A.press('enter', 400) } else await A.press('enter', 300);
  s = await A.st(); T('กลับเข้าหน้าแผงได้', s.t === 'หน้าแผงชา', s);
  await A.press('esc', 300); s = await A.st(); const act0 = await Q('window.__RJ200.ses().act'); await sleep(2200); const act1 = await Q('window.__RJ200.ses().act');
  T('ถอยออก: แผงพัก เวลาไม่เดิน', s.mode === 'play' && act1 === act0 && (await Q('window.__RJ200.ses().away')) > 1500, [act0, act1]);
  await A.press('enter', 300); s = await A.st(); await sleep(1200); const act2 = await Q('window.__RJ200.ses().act'); T('กลับมาที่เคาน์เตอร์: เวลาเดินต่อ', s.t === 'หน้าแผงชา' && act2 > act1, [act1, act2]);
  await A.press('esc', 300); await Q('(window.__RJ200.ses().away=119500,1)'); t0 = await A.mark(); await sleep(1500); sy = await A.says(t0); T('ทิ้งแผงเกินสองนาที ปิดเอง', (await Q('window.__RJ200.ses()')) === null && sy.some(x => /ทิ้งแผงไว้นานเกินสองนาที/.test(x) && /สรุปรอบนี้/.test(x)), sy);
  await Q('(S.rj200.cash=Math.max(S.rj200.cash,200),S.rj200.stock.lj=20,S.rj200.stock.water=30,S.rj200.stock.coal=30,1)'); await A.press('enter', 300); await A.press('enter', 400); s = await A.st(); T('เปิดแผงรอบใหม่', s.t === 'หน้าแผงชา' && (await A.rj()).days >= 2, s.t);
  // เดินออกแล้วตัวซ่อมมาถึงก่อนตัวเดินเวลา (จำลองจังหวะที่แย่ที่สุดในคำสั่งเดียว): ตัวซ่อมต้องไม่แย่งปิดแผง และไม่นับเป็นการซ่อม (บั๊กที่จับได้ในรอบ 201 จากข้อทดสอบที่ผ่านบ้างไม่ผ่านบ้าง)
  t0 = await A.mark(); const fx0 = await Q('window.__RJ200.fix');
  const mid = await Q(`(()=>{tele(${X0 + 340},${Y0 + 341},'ทดสอบย้ายตำแหน่ง');mode='play';mn=null;const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});return {ses:!!window.__RJ200.ses(),fx:fx.map(x=>x[0]),fix:window.__RJ200.fix}})()`);
  T('เดินออกแล้วตัวซ่อมมาก่อนตัวเดินเวลา: ตัวซ่อมไม่แย่งปิดแผง ไม่นับเป็นการซ่อม', mid.ses === true && !mid.fx.includes('r200e') && mid.fix === fx0, [mid, fx0]);
  await sleep(1200); sy = await A.says(t0); s = await A.st(); T('เดินออกจากโรงน้ำชา แผงปิดเอง', (await Q('window.__RJ200.ses()')) === null && sy.some(x => /เจ้าเดินออกจากโรงน้ำชา แผงปิดเอง สรุปรอบนี้/.test(x)) && s.mode === 'play' && (await Q('window.__RJ200.fix')) === fx0, [sy, s.mode]);
  // ตัวเดินเวลาเงียบ (จำลอง): ตัวซ่อมต้องปิดแผงแทน และนับเป็นการซ่อม
  await A.press('enter', 700); await A.tp(CX, TY0 + 11); await A.press('enter', 300); await A.press('enter', 400);
  const dead = await Q(`(()=>{const ok0=!!window.__RJ200.ses();if(!ok0)return {ok0};tele(${X0 + 340},${Y0 + 341},'ทดสอบย้ายตำแหน่ง');mode='play';mn=null;window.__RJ200.ses().last=Date.now()-5000;const f0=window.__RJ200.fix,fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});return {ok0,ses:!!window.__RJ200.ses(),fx:fx.map(x=>x[0]),d:window.__RJ200.fix-f0}})()`);
  T('ตัวเดินเวลาเงียบเกิน 2.5 วินาที: ตัวซ่อมปิดแผงแทน', dead.ok0 === true && dead.ses === false && dead.fx.includes('r200e') && dead.d >= 1, dead);
  await A.press('enter', 700); await A.tp(CX, TY0 + 11); await A.press('enter', 300); await A.press('enter', 400); await Q('(window.__RJ200.ses().act=299300,window.__RJ200.ses().next=999999,1)'); t0 = await A.mark(); await sleep(2200); sy = await A.says(t0); s = await A.st();
  T('หมดเวลา ปิดแผงพร้อมสรุป', (await Q('window.__RJ200.ses()')) === null && sy.some(x => /หมดเวลาเปิดแผง สรุปรอบนี้/.test(x)) && s.mode === 'play', [sy, s]);
  await A.press('enter', 300); await A.press('enter', 400); await A.press('9', 300); s = await A.st(); T('ปุ่ม 9: ถามยืนยัน ข้อแรกคือ ไม่', s.rj === 'yn' && s.items[0] === 'ไม่', s);
  await A.press('enter', 300); s = await A.st(); T('ตอบไม่: กลับหน้าแผงที่ปุ่ม 9', s.t === 'หน้าแผงชา' && s.i === 8 && (await Q('!!window.__RJ200.ses()')), [s.t, s.i]);
  await A.press('9', 300); await A.press('down'); t0 = await A.mark(); await A.press('enter', 400); sy = await A.says(t0); s = await A.st(); T('ตอบใช่: ปิดแผง', (await Q('window.__RJ200.ses()')) === null && s.mode === 'play' && sy.some(x => /เจ้าปิดแผงเก็บร้าน สรุปรอบนี้/.test(x)), [sy, s.mode]);
  T('ดอกไม้ประดับแผงหมดตามจำนวนรอบที่เปิด', (await A.rj()).deco === 0, (await A.rj()).deco);
  await Q('(S.rj200.cash=3,1)'); await A.press('enter', 300); t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('เงินไม่พอค่าเช่า เปิดไม่ได้', (await Q('window.__RJ200.ses()')) === null && sy.some(x => /เงินไม่พอค่าเช่าแผง/.test(x)), sy); await A.press('esc', 200);
  await Q('(S.rj200.cash=1000,S.rj200.xp.tea=30,1)'); await A.press('enter', 300); await A.ev('(mn.i=5,1)'); await A.press('enter', 300); await A.press('enter', 300); o = await A.rj(); s = await A.st();
  T('เรียนสูตรชาพุทราจีน', o.rec.includes('zao') && o.cash === 940 && s.t === 'เคาน์เตอร์แผงชาของเจ้า', [o.rec, o.cash, s.t]); await A.press('esc', 200);
  await Q('(S.rj200.g.leaf=7,S.rj200.g.water=5,S.rj200.g.wood=4,1)'); o0 = await A.rj(); await A.press('enter', 300); await A.ev('(mn.i=2,1)'); await A.press('enter', 300);
  await A.press('enter', 250); await A.press('down'); await A.press('enter', 250); await A.press('down'); await A.press('enter', 250); o = await A.rj();
  T('คั่วใบชา เติมน้ำ เติมเชื้อไฟ', o.g.leaf === 1 && o.stock.lj === o0.stock.lj + 3 && o.g.water === 0 && o.stock.water === o0.stock.water + 5 && o.g.wood === 0 && o.stock.coal === o0.stock.coal + 4, [o.g, o.stock]);
  await A.play();
  await A.tp(CX, TY0 + 23); await A.press('enter', 700); s = await A.st(); T('ออกประตูกลับเมือง', s.z === 'rj1' && s.x === X0 + 340 && s.y === Y0 + 341, s);
  T('ในเมืองใช้ลูปของเมือง', (await Q("(()=>{const b=HOOK.bedOfZ(zoneAt(S.x,S.y));return b&&b[0]})()")) === 'r_q9brj1_1');
  await A.press('enter', 700); await A.tp(CX, TY0 + 11); await Q('(S.rj200.cash=500,1)'); await A.press('enter', 300); await A.press('enter', 400); T('เปิดแผงก่อนโหลดใหม่', await Q('!!window.__RJ200.ses()'));
  await Q('(save(),1)'); await sleep(1500); await A.reload(); wrap(A); await A.focus(); await sleep(1500); s = await A.st();
  T('โหลดใหม่ระหว่างเปิดแผง: แผงปิด อยู่ในโรงน้ำชา เล่นต่อได้', (await Q('window.__RJ200.ses()')) === null && s.z === 'zrj_tea' && s.mode === 'play', s);
  await A.press('enter', 300); s = await A.st(); T('หลังโหลดใหม่เปิดเคาน์เตอร์ได้', s.t === 'เคาน์เตอร์แผงชาของเจ้า', s.t); await A.play();
  c = await A.chk(); T('CHK สะอาดท้ายชุด', c.length === 0, c); const d = await A.dgh(); T('DGH สะอาดท้ายชุด', d.length === 0, d);
  T('ไม่มี error ในคอนโซล', A.errs().length === 0, A.errs().slice(0, 6));
  T('ตัวนับผิดพลาดเป็น 0', (await Q('window.__RJ200.err')) === 0, await Q('window.__RJ200.last'));
  const bad = done('โรงน้ำชา'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
