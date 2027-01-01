// รอบ 217: คอนโดเป็นห้องจริงเดินเองได้ (แทน r211/t_condo.js ที่ขับด้วยเมนูเดินทั้งหมด) เล่นแบบผู้เล่นจริง 2 เครื่อง: กดลูกศร Tab Shift N Enter อ่านสิ่งที่เกมพูด ตำแหน่ง และค่าในเซฟ
// ใช้: node r217/t_condo.js ไฟล์เกม   ต้องได้ 45 ข้อ ใช้เวลาราว 7 นาที (ลิฟต์ ไมโครเวฟ 30 วินาที และว่ายน้ำ ใช้เวลาจริงของเกม) ข้อว่ายน้ำอ่านจากเกมว่าสระเปิดหรือปิด แล้วตรวจตามนั้น
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('../r210/lib210');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r217/t_condo.js ไฟล์เกม'); process.exit(2) }
  const HM = 'window.__MW.sys.home', SM = 'window.__MW.sys.state.ST', WD = 'window.__MW.sys.world';
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบคอนโดหนึ่ง', 's217a@test.x', {})), B = wrap(await H.client('ทดสอบคอนโดสอง', 's217b@test.x', {}));
  await L.setup(A); await L.setup(B); await sleep(1200); await L.goMw(A); await L.goMw(B); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async X => (await X.chk()).filter(t => !ROAM.test(String(t)));
  const key = async (X, k, gap) => { await X.page.keyboard.press(k); await sleep(gap == null ? 300 : gap) };
  const hear = async (X, f, ms) => { const t0 = await X.mark(); await f(); if (ms) await sleep(ms); return (await X.says(t0)).map(String) };
  const wait = async (X, cond, ms) => { const end = Date.now() + (ms || 20000); while (Date.now() < end) { if (await X.ev(cond)) return true; await sleep(200) } return false };
  const idle = (X, ms) => wait(X, `!${HM}.H.busy`, ms || 20000);
  const pick = async (X, re) => { const m = await X.st(); if (m.mode !== 'menu' || !m.items) return { err: 'ไม่มีเมนู', m }; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { err: 'ไม่พบรายการ', items: m.items };
    await X.ev(`(mn.i=${i},1)`); await key(X, 'Enter', 350); return { items: m.items, t: m.t } };
  const playMode = async X => { for (let i = 0; i < 4; i++) { const m = await X.st(); if (m.mode !== 'menu') return; await X.ev("(mode='play',mn=null,1)"); await sleep(150) } };
  const menuAt = async X => { await playMode(X); await key(X, 'Enter', 400); return X.st() };
  const doIt = async (X, re, ms) => { await menuAt(X); const r = await pick(X, re); r.w = await idle(X, ms); return r };
  const g = (X, k) => X.ev(`(${SM}.get(${J(k)}))`);
  const setv = (X, k, v) => X.ev(`(${SM}.set(${J(k)},${J(v)}))`);
  const hx = X => X.ev(`(()=>{const h=${HM},W0=${WD};return {in:h.H.in,z:h.H.z,fl:h.H.fl,l:S.x-W0.X0,t:S.y-W0.Y0,k:h.spotK(),ak:h.areaK(),busy:h.H.busy,lx:h.H.lx,ind:h.indoor(),q:h.quiet(),amb:(h.amb()||[''])[0],sf:window.__MW.surf(S.x,S.y),side:W0.meSide(),tv:h.H.tv}})()`);
  const face = (X, dx, dy) => X.ev(`(S.f=DX.findIndex((v,i)=>v===${dx}&&DY[i]===${dy}),1)`);
  const step = async (X, dx, dy, n) => { let y = []; for (let i = 0; i < (n || 1); i++) { await face(X, dx, dy); y = y.concat(await hear(X, () => key(X, 'ArrowUp', 260))) } return y };
  const tabAll = async (X, max) => { const o = []; for (let i = 0; i < (max || 30); i++) { const y = await hear(X, () => key(X, 'Tab', 250)); const t = y[0] || ''; if (i && /^ที่ 1 จาก/.test(t)) break; o.push(t) } return o };
  const tabTo = async (X, re) => { for (let i = 0; i < 40; i++) { const y = await hear(X, () => key(X, 'Tab', 250)); if (re.test(y[0] || '')) return y[0] } return '' };
  const goSel = async (X, ms) => { await key(X, 'Shift+KeyN', 300); await wait(X, '!walk', ms || 20000); await sleep(500); return hx(X) };
  const walkMenu = async (X, re, ms) => { await menuAt(X); const r = await pick(X, re); await sleep(300); await wait(X, '!walk', ms || 25000); await sleep(600); return r };
  for (const X of [A, B]) await X.ev("(()=>{window.__SL=[];const A9=window.__MW.sys.audio,p=A9.play,f=A9.fx;A9.play=function(n,o,t){window.__SL.push(String(n));return p(n,o,t)};A9.fx=function(q,d,n){window.__SL.push('g:'+q);return f(q,d,n)};const b=HOOK.bedSet;HOOK.bedSet=function(id,n){if(id==='mwhx')window.__SL.push('b:'+n);return b.apply(this,arguments)};return 1})()");
  const sl = X => X.ev('window.__SL.splice(0,window.__SL.length)');
  const tp = (X, l, t) => X.ev(`(walk=false,posAllow(),S.x=12000+${l},S.y=40000+${t},posNote(),mode='play',mn=null,1)`);
  await setv(A, 'cash', 20000); await setv(B, 'cash', 20000);
  for (let i = 0; i < 25; i++) { if (await A.ev("NEWS.some(n=>n&&n.gd==='r217')")) break; await sleep(1000) }

  // ---------- ก. ตั้งระบบ ----------
  const r0 = await A.ev(`(()=>{const M=window.__MW,h=${HM},W0=${WD};return {v:M.v,bad:M.run('all').map(r=>r.id),err:M.err,E:M.E,cz:W0.czCheck(),ob:h.OB.length,inW:h.OB.filter(w=>W.includes(w)).length,n17:h.newsOk17(),last:NEWS.slice().sort((a,b)=>b.id-a.id)[0].gd,self:h.selfT(),surf:h.surfOk(),zones:W0.CZ.map(z=>z.id).join(','),hd:W0.HD.length,g17:typeof window.__GOPEN.r217}})()`);
  T('ก1 รุ่น 217 ขึ้นไป กฎในทะเบียนตัวกันผ่านทุกข้อ ไม่มีข้อผิดพลาด ผังคอนโด 6 โซนถูก ของในคอนโด 46 ชิ้นอยู่ในโลกครบ มีคู่มือละเอียด มีข่าวรอบ 217 (ไม่ผูกว่าต้องเป็นข่าวล่าสุด รอบถัดไปมีข่าวใหม่กว่า) ข้อทดสอบตัวเองว่าง พื้นกระเบื้องและพื้นไม้มีชุดเสียงเท้า', r0.v >= 217 && r0.bad.length === 0 && r0.err === 0 && r0.cz.length === 0 && r0.ob === 46 && r0.inW === 46 && r0.n17 && /^r(21[7-9]|2[2-9]\d|[3-9]\d\d)$/.test(String(r0.last)) && r0.self.length === 0 && r0.surf && r0.zones === 'lobby,cab,hall,r1,r2,fac' && r0.hd === 24 && r0.g17 === 'function', r0);
  T('ก2 ตัวตรวจเบื้องหลัง (CHK) และตัวตรวจตอนเริ่มว่าง', (await chk(A)).length === 0 && (await A.dgh()).length === 0, [await chk(A), await A.dgh()]);
  await tp(A, 489, 91); await sleep(500);
  const out1 = await A.ev(`(()=>{const W0=${WD};return {tab:W0.tabList().filter(w=>w.ci).length,map:mapPlaces(zoneAt(S.x,S.y)).filter(w=>w.ci).length,side:W0.meSide(),near:W0.tabList().length}})()`);
  const ya = await hear(A, () => key(A, 'a', 500));
  T('ก3 ยืนหน้าคอนโดข้างนอก: ปุ่ม Tab ปุ่ม A และเมนูแผนที่ M ไม่มีของในคอนโดเลย', out1.tab === 0 && out1.map === 0 && out1.side === '' && out1.near >= 2 && !ya.some(t => /เคาน์เตอร์นิติบุคคล|ตู้จดหมาย|ลิฟต์|ประตูห้อง/.test(t)), [out1, ya]);

  // ---------- ข. เข้าล็อบบี้ เดินเอง ----------
  await tp(A, 489, 89); await sleep(400); await key(A, 'Enter', 500); let m = await A.st();
  let y = await hear(A, async () => { await pick(A, /^กดกริ่งเรียกนิติบุคคล/); await idle(A, 15000) }, 600); let h = await hx(A);
  T('ข1 กด Enter ที่ประตูล็อบบี้ กดกริ่ง เข้ามายืนหลังประตูกระจกในล็อบบี้ (ร่างอยู่บนช่องจริงในอาคาร) เกมบอกว่าเดินเองได้และบอกปุ่ม Tab', /ประตูกระจกล็อบบี้/.test(m.t || '') && h.in === 1 && h.z === 'lobby' && h.l === 489 && h.t === 87 && h.fl === 1 && h.side === 'c1' && y.some(t => /เดินเองได้ด้วยลูกศร/.test(t) && /กด Tab/.test(t)), [m.t, h, y]);
  T('ข2 ในล็อบบี้: พื้นกระเบื้องในคอนโด ในอาคาร (เสียงข้างนอกเบา) ลูปพัดลมระบายอากาศ ที่ส่วนกลาง', h.sf === 'm5lobby'/* รอบ 226: พื้นล็อบบี้แยกพื้นที่ */ && h.ind === true && h.amb === 'r_mwvent_1' && h.q === false && (await A.ev('window.__MW.ambF()')) === 0.15, h);
  y = await step(A, 0, -1, 3); h = await hx(A);
  T('ข3 กดลูกศรเดินขึ้นเหนือ 3 ก้าว ร่างขยับจริง 3 ช่อง ยังอยู่ในคอนโด ไม่เปิดเมนู', h.l === 489 && h.t === 84 && h.in === 1 && (await A.st()).mode === 'play', [h, y]);
  await tp(A, 480, 81); await sleep(300); y = await step(A, -1, 0, 1); h = await hx(A);
  const y2 = await (async () => { await tp(A, 478, 78); await sleep(200); return step(A, -1, 0, 1) })();
  T('ข4 เดินชนเคาน์เตอร์นิติบุคคล เกมบอกชื่อของที่ชน เดินชนผนังบอกว่าชนผนัง ร่างไม่ทะลุ', y.some(t => /^ชนเคาน์เตอร์นิติบุคคล/.test(t)) && h.l === 480 && y2.some(t => /^ชนผนัง/.test(t)) && (await hx(A)).l === 478, [y, y2]);
  await tp(A, 489, 87); await sleep(300);
  const tl = await tabAll(A);
  T('ข5 กด Tab ในล็อบบี้: เจอของในล็อบบี้ 4 อย่าง (ประตูทางออก เคาน์เตอร์นิติบุคคล ตู้จดหมาย ลิฟต์) เรียงจากใกล้ไปไกล ไม่มีของข้างนอกและของชั้นอื่น', tl.length === 4 && /^ที่ 1 จาก 4 ประตูกระจกล็อบบี้ ทางออกจากคอนโด/.test(tl[0]) && ['เคาน์เตอร์นิติบุคคล', 'ตู้จดหมาย', 'ลิฟต์'].every(n => tl.some(t => t.indexOf(' ' + n + ' ') > 0)) && !tl.some(t => /ลานหน้า|ประตูห้อง|เตียง|สระ/.test(t)), tl);
  const sel = await tabTo(A, /เคาน์เตอร์นิติบุคคล/); h = await goSel(A);
  T('ข6 เลือกเคาน์เตอร์นิติบุคคลด้วย Tab แล้วกด Shift N: เดินไปเองจนถึงหน้าเคาน์เตอร์', /ล็อกเป็นเป้าหมายแล้ว/.test(sel) && h.l === 480 && h.t === 81 && h.k === 'desk' && h.in === 1, [sel, h]);
  m = await menuAt(A);
  T('ข7 กด Enter หน้าเคาน์เตอร์: เมนูมีสิ่งที่ทำได้กับเคาน์เตอร์ ตามด้วยรายการเดินไปของอย่างอื่นในล็อบบี้พร้อมระยะ', m.mode === 'menu' && /ตรงเคาน์เตอร์นิติบุคคล$/.test(m.t || '') && m.items[0] === 'คุยกับเจ้าหน้าที่นิติบุคคล' && ['ตู้จดหมาย', 'ลิฟต์', 'ประตูกระจกล็อบบี้ ทางออกจากคอนโด'].every(n => m.items.some(t => new RegExp('^เดินไป' + n + ' ประมาณ \\d+ ก้าว$').test(t))), m);
  await pick(A, /^คุยกับเจ้าหน้าที่/); await pick(A, /^เช่าห้อง$/); y = await hear(A, () => pick(A, /^เช่า ห้องสตูดิโอ 24 ตารางเมตร สัญญารายสัปดาห์/), 800);
  const un = await g(A, 'hmN'), fl = Math.floor(un / 100);
  T('ข8 เช่าห้องสตูดิโอรายสัปดาห์ที่เคาน์เตอร์: เสียเงินสด 1,500 บาท ได้เลขห้อง ชื่อประตูห้องบนทางเดินเปลี่ยนเป็นห้องของเจ้าทันที', (await g(A, 'cash')) === 18500 && (await g(A, 'hmT')) === 1 && un >= 901 && y.some(t => /^ทำสัญญาเช่าแล้ว/.test(t)) && (await A.ev(`${HM}.obOk()`)), [un, y]);
  await playMode(A); const ykm = (await hear(A, () => key(A, 'm', 500)))[0] || ''; const mk2 = await A.st(); await playMode(A);   // รอบ 218: ในคอนโดปุ่ม M เปิดแผนที่ของข้างใน
  const yk = [ykm, (await hear(A, () => key(A, 'a', 500)))[0] || '', (await hear(A, () => key(A, 'r', 500)))[0] || ''];
  T('ข9 ในคอนโด: ปุ่ม M (รอบ 218) เปิดแผนที่ของล็อบบี้ มีเฉพาะของในล็อบบี้ 4 อย่าง ไม่มีที่ข้างนอก ปุ่ม A บอกของในล็อบบี้พร้อมทิศและระยะ ปุ่ม R บอกว่าอยู่ตรงไหน', /^แผนที่และจุดเชื่อมโยง ล็อบบี้ชั้น 1 คอนโดรื่นรมย์ เรสซิเดนซ์ 4 รายการ /.test(yk[0]) && mk2.mode === 'menu' && mk2.items.length === 4 && !mk2.items.some(t => /ทางม้าลาย|ปากซอย|ประตูมิติ|ร้านสะดวกซื้อ|สวน/.test(t)) && /^รอบตัวในล็อบบี้ชั้น 1: /.test(yk[1]) && /ลิฟต์ .+ \d+ ก้าว/.test(yk[1]) && /^เจ้าอยู่ล็อบบี้ชั้น 1 /.test(yk[2]) && /ตรงเคาน์เตอร์นิติบุคคล/.test(yk[2]), yk);

  // ---------- ค. ลิฟต์ ทางเดิน ห้อง ----------
  let r = await walkMenu(A, /^เดินไปลิฟต์ /); h = await hx(A);
  T('ค1 เลือก เดินไปลิฟต์ จากเมนู: เดินไปเองจนถึงหน้าลิฟต์', !r.err && h.l === 489 && h.t === 77 && h.k === 'lift', [r.err, h]);
  await sl(A); await menuAt(A); await pick(A, /^กดเรียกลิฟต์$/); await sleep(1500); y = await step(A, 0, 1, 1); const hb = await hx(A);
  const wl = await wait(A, "mode==='menu'&&mn&&/^ในลิฟต์/.test(String(mn.t||''))", 45000); h = await hx(A); const s1 = await sl(A);
  T('ค2 กดเรียกลิฟต์: ระหว่างรอเดินไม่ได้ เกมบอกว่ากำลังรอลิฟต์ ลิฟต์มาแล้วร่างย้ายเข้าไปในลิฟต์ (โซนส่วนตัว) เมนูเลือกชั้นเปิดเอง มีเสียงกริ่งและประตูลิฟต์', y.some(t => /^เจ้ากำลังรอลิฟต์ กด Enter ถ้าจะหยุด$/.test(t)) && hb.l === 489 && hb.t === 77 && wl && h.z === 'cab' && h.side === 'cc' && h.q === true && s1.includes('r_mwding_1') && s1.includes('r_mwlfto_1'), [y, hb, h, s1]);
  m = await A.st(); y = await hear(A, async () => { await pick(A, new RegExp('^กดปุ่มชั้น ' + fl + ' ห้องของเจ้า ' + un)); await idle(A, 70000) }, 700); h = await hx(A);
  T('ค3 เลือกชั้นของห้อง: ลิฟต์พาไปถึงทางเดินชั้นนั้น ร่างยืนหน้าลิฟต์บนทางเดิน เกมบอกทิศและระยะของห้อง', m.items.some(t => /^กดปุ่มชั้น 8 /.test(t)) && h.z === 'hall' && h.fl === fl && h.l === 451 && h.t === 49 && h.side === 'ch' && y.some(t => new RegExp('ถึงชั้น ' + fl + ' เจ้าออกจากลิฟต์ ตอนนี้อยู่ทางเดินชั้น ' + fl + ' หน้าลิฟต์ ห้องของเจ้า ' + un + ' อยู่.+\\d+ ก้าว').test(t)), [m.items, h, y]);
  const th = await tabAll(A, 30);
  T('ค4 กด Tab บนทางเดินชั้นห้องพัก: เจอลิฟต์และประตูห้องทั้ง 24 ห้องของชั้นนั้น ห้องของเจ้าบอกว่าเป็นห้องของเจ้า', th.length === 25 && th.filter(t => new RegExp(' ประตูห้อง ' + fl + '\\d\\d ').test(t)).length === 24 && th.filter(t => / ห้องของเจ้า /.test(t)).length === 1 && th.some(t => new RegExp(' ประตูห้อง ' + un + ' ห้องของเจ้า ').test(t)), th.slice(0, 4));
  const other = (un % 100) === 1 ? 2 : 1; const ot = await tabTo(A, new RegExp(' ประตูห้อง ' + (fl * 100 + other) + ' ')); await goSel(A); m = await menuAt(A);
  T('ค5 เดินไปประตูห้องของคนอื่นแล้วกด Enter: เมนูบอกว่าเป็นห้องของลูกบ้านคนอื่น ประตูล็อกอยู่ เข้าไม่ได้', !!ot && m.mode === 'menu' && new RegExp('^ห้อง ' + (fl * 100 + other) + ' เป็นห้องของลูกบ้านคนอื่น ประตูล็อกอยู่$').test(m.items[0]) && !m.items.some(t => /กดรหัส/.test(t)), [ot, m]);
  r = await walkMenu(A, /^เดินไปประตูห้อง \d+ ห้องของเจ้า /, 40000); await sl(A); y = await hear(A, () => doIt(A, /^กดรหัสกลอนประตูดิจิทัล เข้าห้อง/, 15000), 600); h = await hx(A); const s2 = await sl(A);
  T('ค6 เดินไปประตูห้องของเจ้า กดรหัสกลอนประตู: ร่างย้ายเข้าไปในห้องสตูดิโอ ยืนหลังประตู มีเสียงกดรหัส กลอน และประตู ลูปแอร์ในห้อง', !r.err && h.z === 'r1' && h.l === 426 && h.t === 62 && h.side === 'cr' && h.amb === 'r_mwac_1' && s2.includes('r_mwkey_1') && s2.includes('r_mwlatch_2') && s2.includes('r_mwdopn_1') && y.some(t => /เดินเองได้ด้วยลูกศร กด Tab เลือกของในห้อง/.test(t)), [r.err, h, s2, y]);
  const tr = await tabAll(A);
  T('ค7 กด Tab ในห้องของเจ้า: เจอของในห้อง 6 อย่าง (ประตูห้อง ห้องน้ำ มุมครัว โซฟาและโทรทัศน์ เตียง ระเบียง)', tr.length === 6 && ['ประตูห้อง ทางออกไปทางเดิน', 'ห้องน้ำ', 'มุมครัว', 'โซฟาและโทรทัศน์', 'เตียง', 'ระเบียง'].every(n => tr.some(t => t.indexOf(' ' + n + ' ') > 0)), tr);

  // ---------- ง. ในห้อง ----------
  await tp(A, 426, 61); await sleep(300); await step(A, 0, -1, 1); h = await hx(A); y = await step(A, 1, 0, 1); const yb = await step(A, 0, -1, 1); const h2 = await hx(A);
  T('ง1 เดินจากมุมครัว (กระเบื้อง) ขึ้นไปพื้นไม้: พื้นใต้เท้าเปลี่ยนเป็นพื้นไม้ในห้อง เดินชนเตียงเกมบอกว่าชนเตียง', h.t === 60 && h.sf === 'm5room_wood'/* รอบ 226 */ && yb.some(t => /^ชนเตียง/.test(t)) && h2.l === 427 && h2.t === 60, [h, yb, h2]);
  await tp(A, 426, 61); await sleep(400); await sl(A); y = await step(A, 1, 0, 1); await sleep(400); h = await hx(A); const s3 = await sl(A); const y3 = await step(A, -1, 0, 1); await sleep(400); const s4 = await sl(A);
  T('ง2 เดินเข้าห้องน้ำ: ไฟเปิดเอง (เสียงสวิตช์) เกมบอกว่าเข้าห้องน้ำ เดินออก: ไฟปิด เกมบอก', h.ak === 'bath' && s3.includes('g:mwlton') && y.some(t => /^เข้าห้องน้ำ เปิดไฟ$/.test(t)) && s4.includes('g:mwltof') && y3.some(t => /^ออกจากห้องน้ำ ปิดไฟ$/.test(t)), [h, s3, y, s4, y3]);
  await tp(A, 426, 58); await sleep(400); await sl(A); y = await step(A, 0, -1, 1); await sleep(500); h = await hx(A); const s5 = await sl(A); const f5 = await A.ev('window.__MW.ambF()'); const y5 = await step(A, 0, 1, 1); await sleep(500); const s6 = await sl(A), h6 = await hx(A);
  T('ง3 เดินออกระเบียง: เสียงประตูกระจกเปิด กลางแจ้ง ได้ยินเสียงเมืองเต็ม ไม่มีลูปแอร์ เดินกลับเข้าห้อง: ประตูปิด กลับเป็นในอาคาร', h.ak === 'balc' && h.ind === false && h.amb === '' && f5 === 1 && s5.includes('g:mwbalo') && y.some(t => /^เปิดประตูกระจกออกมาที่ระเบียง/.test(t)) && s6.includes('g:mwbalc') && h6.ind === true && h6.amb === 'r_mwac_1' && y5.some(t => /^กลับเข้าห้อง ปิดประตูระเบียง$/.test(t)), [h, s5, y, s6, h6]);
  await A.ev(`(${SM}.tx(d=>{d.bag.rice=(d.bag.rice|0)+1;d.bag.water=(d.bag.water|0)+2},true))`); await setv(A, 'hun', 300);
  await tabTo(A, / มุมครัว /); h = await goSel(A); await sl(A); m = await menuAt(A); await pick(A, /^อุ่นข้าวกล่องด้วยไมโครเวฟ/); const t0 = Date.now(); await pick(A, /^อุ่น/); await sleep(6000);
  const ym = await step(A, 0, -1, 1), hm = await hx(A); const kn = await A.ev("!!(window.__AUDIO.KN.buf['r_mwmwh_1'])"); const wm = await idle(A, 60000); const dur = (Date.now() - t0) / 1000; const s7 = await sl(A); await sleep(800);
  if (process.env.DBG) console.log('ง4i', J([dur, hm, kn, ym, s7, await g(A, 'hun'), await g(A, 'bag'), wm]));
  T('ง4 ไมโครเวฟ: เดินไปมุมครัวด้วย Tab กด Enter เลือกอุ่นข้าวกล่อง ใช้เวลาจริงไม่ต่ำกว่า 30 วินาที เสียงเครื่องทำงานดังตลอด (ลูปถอดรหัสแล้ว) ระหว่างอุ่นเดินไม่ได้ เสร็จแล้วมีเสียงเตือนและได้กิน', h.k === 'kitch' && m.items.slice(0, 3).join('|') === 'เปิดตู้เย็น|ต้มน้ำร้อนด้วยกาต้มน้ำ เติมบะหมี่ถ้วย|อุ่นข้าวกล่องด้วยไมโครเวฟแล้วกิน' && wm && dur >= 36 && dur < 50 && hm.lx === 'mwmwh' && kn && ym.some(t => /^เจ้ากำลังอุ่นอาหาร กด Enter ถ้าจะหยุด$/.test(t)) && hm.l === h.l && hm.t === h.t && s7.includes('b:r_mwmwh_1') && s7.includes('g:mwmicro') && (await g(A, 'hun')) > 300 && !((await g(A, 'bag')).rice > 0), [h, m.items, dur, hm, kn, ym, s7]);
  await menuAt(A); await pick(A, /^เปิดตู้เย็น$/); await pick(A, /^เก็บน้ำดื่ม/); await sleep(300); const fr1 = await g(A, 'fr'), bg1 = await g(A, 'bag'); await pick(A, /^หยิบน้ำดื่ม/); await sleep(300); const fr2 = await g(A, 'fr'), bg2 = await g(A, 'bag'); await playMode(A);
  T('ง5 ตู้เย็น: เก็บน้ำดื่ม 1 ขวดแล้วหยิบคืน ของไม่หายไม่งอก', (fr1.water | 0) === 1 && (bg1.water | 0) === 1 && !(fr2.water > 0) && (bg2.water | 0) === 2, [fr1, bg1, fr2, bg2]);
  await tabTo(A, / โซฟาและโทรทัศน์ /); await goSel(A); await doIt(A, /^นั่งพักบนโซฟา$/, 5000); const sit1 = await A.ev('!!(window.__MW.sys.life.L.sit&&window.__MW.sys.life.L.sit.home)'); const p1 = await hx(A); y = await step(A, 1, 0, 1); const sit2 = await A.ev('!!window.__MW.sys.life.L.sit'); const p2 = await hx(A); await step(A, 1, 0, 1); const p3 = await hx(A);
  T('ง6 นั่งโซฟาแล้วกดลูกศร: ลุกขึ้นก่อน (เกมบอก) ยังไม่เดิน กดอีกครั้งจึงเดิน', sit1 && !sit2 && y.some(t => /^เจ้าลุกจากโซฟา/.test(t)) && p2.l === p1.l && p2.t === p1.t && p3.l === p1.l + 1, [sit1, sit2, y, p1, p2, p3]);
  await tabTo(A, / เตียง /); await goSel(A); await setv(A, 'ene', 400); await sl(A); y = await hear(A, () => doIt(A, /^นอนหลับบนเตียง$/, 5000), 2200); const bedS = await A.ev('JSON.stringify(window.__MW.sys.life.L.sit)'); const s8 = await sl(A); m = await menuAt(A); const upI = m.items[0]; await pick(A, /^ลุกจากเตียง$/); await sleep(1500);
  T('ง7 เดินไปเตียงแล้วนอน: หลับบนเตียง มีเสียงเตียงและปิดไฟ เมนูเปลี่ยนเป็น ลุกจากเตียง ลุกแล้วไม่ค้างสถานะนอน', /"bed":1/.test(bedS || '') && s8.includes('g:mwbed') && upI === 'ลุกจากเตียง' && !(await A.ev('!!window.__MW.sys.life.L.sit')) && y.some(t => /^เจ้าล้มตัวลงนอนบนเตียง/.test(t)), [bedS, s8, upI, y]);
  r = await walkMenu(A, /^เดินไปประตูห้อง ทางออกไปทางเดิน /); y = await hear(A, () => doIt(A, /^ออกจากห้อง$/, 15000), 600); h = await hx(A); const myDoor = await A.ev(`(()=>{const w=${HM}.OB.find(o=>o.ci==='hall'&&/ห้องของเจ้า/.test(o.n));return w?[w.x-12000,w.y-40000]:null})()`);
  T('ง8 ออกจากห้อง: ร่างกลับไปยืนหน้าประตูห้องของเจ้าบนทางเดินชั้นเดิม', !r.err && h.z === 'hall' && h.fl === fl && myDoor && h.l === myDoor[0] && h.t === myDoor[1] && y.some(t => new RegExp('หน้าห้อง ' + un).test(t)), [h, myDoor, y]);

  // ---------- จ. ชั้น 8 ----------
  await walkMenu(A, /^เดินไปลิฟต์ /, 60000); await menuAt(A); await pick(A, /^กดเรียกลิฟต์$/); await wait(A, "mode==='menu'&&mn&&/^ในลิฟต์/.test(String(mn.t||''))", 50000);
  y = await hear(A, async () => { await pick(A, /^กดปุ่มชั้น 8 /); await idle(A, 70000) }, 700); h = await hx(A);
  T('จ1 ลูกบ้านขึ้นลิฟต์ไปชั้น 8: ร่างอยู่โถงหน้าลิฟต์ของชั้น 8 ในอาคาร ที่ส่วนกลาง', h.z === 'fac' && h.fl === 8 && h.l === 511 && h.t === 68 && h.ak === 'land' && h.ind === true && h.side === 'c8' && h.q === false && y.some(t => /ถึงชั้น 8 /.test(t)), [h, y]);
  const tf = await tabAll(A);
  T('จ2 กด Tab ที่ชั้น 8: เจอลิฟต์ บันไดลงสระว่ายน้ำ ฝักบัวข้างสระ และเครื่องออกกำลังกายในห้องฟิตเนส', tf.length === 4 && ['ลิฟต์', 'บันไดลงสระว่ายน้ำ', 'ฝักบัวข้างสระ', 'เครื่องออกกำลังกายในห้องฟิตเนส'].every(n => tf.some(t => t.indexOf(' ' + n + ' ') > 0)), tf);
  await tabTo(A, / บันไดลงสระว่ายน้ำ /); y = await hear(A, async () => { h = await goSel(A, 30000) }, 300); const yw = await step(A, 1, 0, 1); const hp = await hx(A);
  T('จ3 เดินไปบันไดสระ: ออกมาลานริมสระกลางแจ้ง (เกมบอก) ได้ยินเสียงเมืองเต็ม ลูปเสียงน้ำในสระ เดินลงน้ำไม่ได้ เกมบอกว่าชนขอบสระ', h.l === 521 && h.t === 58 && h.k === 'pool' && h.ak === 'deck' && h.ind === false && h.amb === 'r_mwpool_1' && y.some(t => /^ออกมาที่ลานริมสระกลางแจ้ง/.test(t)) && yw.some(t => /^(ขอบสระ ลึก|สระปิดแล้ว|ต้องซื้อสิทธิ์)/.test(t)) && hp.l === 521, [h, y, yw]);
  const open = await A.ev(`${HM}.poolOpen()`); await setv(A, 'hun', 800); await setv(A, 'thi', 800); await setv(A, 'ene', 800); const ex0 = await g(A, 'exn'); await sl(A);
  /* รอบ 389: ลงสระจริง ไม่มีเมนูว่าย 4 รอบแล้ว ชุดเต็มของสระอยู่ที่ r389/t_pool389.js */
  y = await hear(A, () => key(A, 'Enter', 1800), 400); const s9 = await sl(A), inw = await A.ev('window.__MW.inWater()'); if (inw) { await key(A, 'ArrowLeft', 500); await A.ev('(window.__MW.sys.pool.end(1),window.__MW.sys.home.tp("fac","pool"),1)'); }
  T('จ4 กด Enter ที่บันไดสระ: ถ้าสระเปิด ลงไปยืนในน้ำจริง มีเสียงน้ำ ถ้าสระปิด เกมบอกว่าปิด (ตอนทดสอบสระ' + (open ? 'เปิด' : 'ปิด') + ')', open ? inw === true && s9.some(x => /mwswim/.test(x)) : inw === false && y.some(t => /^สระปิดแล้ว/.test(t)), [open, inw, y.slice(-2)]);
  await tabTo(A, / ฝักบัวข้างสระ /); await goSel(A, 30000); await sl(A); await menuAt(A); await pick(A, /^อาบน้ำล้างตัวที่ฝักบัว$/); const tr0 = Date.now(); await sleep(5000); const hr = await hx(A); await idle(A, 20000); const dr = (Date.now() - tr0) / 1000, s10 = await sl(A);
  T('จ6 ฝักบัวข้างสระ: เสียงน้ำฝักบัวดังตลอด 10 วินาทีจริง (บั๊ก B217-02 เดิมดัง 0.3 วินาที) แล้วปิดน้ำและเช็ดตัว', hr.k === 'pshw' && hr.lx === 'mwshwr' && hr.busy === 'อาบน้ำล้างตัว' && dr >= 11 && dr < 16 && s10.join(',').indexOf('b:r_mwshwr_1,b:null,g:mwcloth') >= 0, [hr, dr, s10]);
  await tabTo(A, / เครื่องออกกำลังกายในห้องฟิตเนส /); y = await hear(A, async () => { h = await goSel(A, 40000) }, 300); m = await menuAt(A); await playMode(A);
  T('จ5 เดินไปห้องฟิตเนสด้วย Tab และ Shift N: เข้าห้องฟิตเนส (เกมบอก) ในอาคาร เมนูมีท่าออกกำลังกาย', h.k === 'gym' && h.ak === 'gym' && h.ind === true && h.amb === 'r_mwvent_1' && y.some(t => /^เข้าห้องฟิตเนส$/.test(t)) && m.items.filter(t => /ประมาณ \d+ วินาที$/.test(t)).length >= 3 && m.items.some(t => t === 'ฟังสมรรถภาพร่างกาย'), [h, y, m.items]);

  // ---------- ฉ. ส่วนกลางกับส่วนตัว (2 เครื่อง) ----------
  const occ = async (X, Y) => { const p = await Y.ev('[S.x,S.y]'); return X.ev(`window.__MW.occ(${p[0]},${p[1]},1)`) };
  const jump = (X, z, k) => X.ev(`(()=>{const h=${HM};h.H.in=1;if('${z}'==='fac')h.H.fl=8;if('${z}'==='lobby')h.H.fl=1;if('${z}'==='hall')h.H.fl=Math.floor(${SM}.get('hmN')/100);h.tp('${z}'${k ? ",'" + k + "'" : ''});h.obPut();return h.H.z})()`);
  await tp(B, 489, 89); await sleep(300); await key(B, 'Enter', 500); await pick(B, /^กดกริ่งเรียกนิติบุคคล/); await idle(B, 15000); await sleep(400);
  const o1 = [await occ(A, B), await occ(B, A)];
  await jump(A, 'lobby', 'desk'); await sleep(2500); const o2 = [await occ(A, B), await occ(B, A)];
  const pl = await hear(B, () => key(B, 'p', 1500)); await playMode(B);
  T('ฉ1 คนหนึ่งอยู่ชั้น 8 อีกคนอยู่ล็อบบี้: ไม่เห็นไม่ได้ยินกัน อยู่ล็อบบี้ด้วยกัน: เห็นและได้ยินกัน กด P เจอกัน', o1[0] === 0 && o1[1] === 0 && o2[0] === 1 && o2[1] === 1 && !pl.some(t => /^ไม่มีผู้เล่นใกล้เคียง/.test(t)), [o1, o2, pl]);
  await B.ev(`(${HM}.reset(),1)`); await tp(B, 489, 97); await sleep(2500); const o3 = [await occ(A, B), await occ(B, A)];
  T('ฉ2 คนหนึ่งอยู่ล็อบบี้ อีกคนอยู่ลานหน้าคอนโดข้างนอก: ไม่เห็นไม่ได้ยินกัน', o3[0] === 0 && o3[1] === 0, o3);
  await setv(A, 'hmT', 1); await B.ev(`(${SM}.tx(d=>{d.hmT=1;d.hmN=${HM}.unitNo(1);d.hmD=window.__MW.sys.life.dayNo()+5},true))`);
  await jump(A, 'r1'); await jump(B, 'r1'); await A.ev('(posAllow(),S.x=12426,S.y=40060,posNote(),1)'); await B.ev('(posAllow(),S.x=12426,S.y=40061,posNote(),1)'); await sleep(2500);
  const o4 = [await occ(A, B), await occ(B, A)]; const p4 = await hear(B, () => key(B, 'p', 1500)); await playMode(B); const tb4 = await B.ev(`${WD}.tabList().length`);
  await jump(A, 'hall'); await jump(B, 'hall'); await sleep(2000); const o5 = [await occ(A, B), await occ(B, A)];
  T('ฉ3 สองคนอยู่ในห้องของตัวเอง (ใช้ช่องชุดเดียวกัน ยืนติดกัน) และบนทางเดินชั้นห้องพัก: ไม่เห็นไม่ได้ยินกันเลย กด P ไม่เจอ แต่กด Tab ยังเจอของในห้องตัวเองครบ 6 อย่าง', o4[0] === 0 && o4[1] === 0 && o5[0] === 0 && o5[1] === 0 && p4.some(t => /^ไม่มีผู้เล่นใกล้เคียง/.test(t)) && tb4 === 6, [o4, o5, p4, tb4]);

  // ---------- ช. ออกจากคอนโด เซฟ และตัวกัน ----------
  await B.ev(`(${HM}.reset(),1)`); await tp(B, 489, 97); await jump(A, 'lobby'); await sleep(600); r = await walkMenu(A, /^เดินไปประตูกระจกล็อบบี้ ทางออกจากคอนโด /).catch(e => ({ err: String(e) })); m = await menuAt(A); const ex = m.items && m.items[0];
  y = await hear(A, async () => { await pick(A, /^ออกจากคอนโด$/); await wait(A, `!${HM}.H.in`, 15000) }, 700); h = await hx(A);
  T('ช1 กด Enter ที่ประตูกระจกล็อบบี้ เลือกออกจากคอนโด: ร่างออกมายืนลานหน้าล็อบบี้ข้างนอก', ex === 'ออกจากคอนโด' && h.in === 0 && h.l === 489 && h.t === 89 && h.side === '' && y.some(t => /^เจ้าเดินออกจากคอนโดรื่นรมย์ เรสซิเดนซ์/.test(t)), [ex, h, y]);
  await key(A, 'Enter', 500); m = await A.st(); y = await hear(A, async () => { await pick(A, /^สแกนลายนิ้วมือ/); await idle(A, 15000) }, 500); h = await hx(A);
  T('ช2 ลูกบ้านกลับเข้าด้วยลายนิ้วมือ', m.items && /^สแกนลายนิ้วมือ/.test(m.items[0]) && h.in === 1 && h.z === 'lobby', [m.items, h]);
  await jump(A, 'r1'); await sleep(500); await A.ev("(()=>{try{save()}catch(e){}return 1})()"); await sleep(2500); await A.reload(); await sleep(1500);
  for (let i = 0; i < 40 && !(await A.ev('window.__MW&&window.__MW.inMw')); i++) await sleep(500); await sleep(3500); h = await hx(A);
  T('ช3 ปิดเกมตอนอยู่ในห้อง แล้วเข้าเกมใหม่: มายืนหน้าประตูล็อบบี้ข้างนอก ไม่ค้างในตัวอาคาร ห้องเช่ายังอยู่ ตัวตรวจว่าง', h.in === 0 && h.l === 489 && h.t === 89 && (await g(A, 'hmT')) === 1 && (await g(A, 'hmN')) === un && (await chk(A)).length === 0, [h, await chk(A)]);
  await A.ev("(()=>{window.__SL=window.__SL||[];return 1})()");
  await jump(A, 'lobby'); await sleep(600); await A.ev('(posAllow(),S.x=12000+478,S.y=40000+82,posNote(),1)'); y = await hear(A, () => sleep(1200)); h = await hx(A);
  T('ช4 ฉีดความผิดพลาด: ร่างถูกย้ายไปอยู่ในของตั้ง (ช่องเดินไม่ได้) ระหว่างอยู่ในคอนโด ระบบพาออกมายืนหน้าประตูล็อบบี้และบอกผู้เล่น', h.in === 0 && h.l === 489 && h.t === 89 && y.some(t => /^เจ้าออกจากคอนโดรื่นรมย์ เรสซิเดนซ์แล้ว$/.test(t)), [h, y]);
  y = await hear(A, async () => { await A.ev('(posAllow(),S.x=12000+490,S.y=40000+80,posNote(),1)'); await sleep(1200) }); h = await hx(A);
  T('ช5 ฉีดความผิดพลาด: ร่างอยู่ในตัวอาคารโดยไม่ได้เข้าทางประตู ระบบพาออกมาหน้าประตูล็อบบี้ทันทีและบอกผู้เล่น', h.in === 0 && h.l === 489 && h.t === 89 && y.some(t => /โดยไม่ได้เข้าทางประตู/.test(t)), [h, y]);
  const inj = await A.ev(`(()=>{const h=${HM},w=h.OB[3],i=W.indexOf(w);W.splice(i,1);h.OB[5].n='เสีย';h.OB[7].x+=3;const b0=h.obOk();return {b0,chk:CHK.map(f=>{try{return f()}catch(e){return ['ERR']}}).flat().filter(t=>/hm_ob|ของในคอนโด/.test(String(t))).length}})()`); await sleep(4500);
  const fix = await A.ev(`(()=>{const h=${HM};return {ok:h.obOk(),bad:window.__MW.run('all').map(r=>r.id)}})()`);
  T('ช6 ฉีดความผิดพลาด 3 แบบ: ของในคอนโดหายจากโลก ชื่อเสีย ตำแหน่งเลื่อน ตัวตรวจจับได้และตัวซ่อมคืนครบ', inj.b0 === false && fix.ok === true && fix.bad.length === 0, [inj, fix]);
  await jump(A, 'hall'); const b7 = await A.ev(`(${HM}.H.fl=3,window.__MW.G.filter(r=>{try{return !r.ok()}catch(e){return true}}).map(r=>r.id))`); await sleep(5500); h = await hx(A);
  T('ช7 ฉีดความผิดพลาด: เลขชั้นของทางเดินผิด (ชั้น 3 ไม่มีห้องพัก) กฎ hm_sp จับได้ ตัวซ่อมพาออกจากอาคาร', b7.includes('hm_sp') && h.in === 0 && h.l === 489 && h.t === 89, [b7, h]);
  await tp(A, 350, 325); await tp(B, 353, 312); await sleep(2500); const sd = [await occ(B, A)]; await A.ev('(posAllow(),S.x=12350,S.y=40316,posNote(),1)'); await sleep(600); sd.push(await occ(B, A)); await tp(B, 350, 325); await sleep(600); sd.push(await occ(B, A)); await tp(B, 350, 308); await sleep(600); sd.push(await A.ev(`${WD}.sideAt(12350,40314)`), await occ(A, B));
  T('ช8 ร้านสะดวกซื้อ (บั๊ก B217-01): คนในร้านลึกๆ กับคนหน้าร้านไม่ได้ยินกัน คนที่ยืนตรงช่องประตูได้ยินทั้งคนหน้าร้านและคนในร้าน คนในร้านกับคนนอกร้านไกลประตูยังแยกกัน', sd[0] === 0 && sd[1] === 1 && sd[2] === 1 && sd[3] === 'd' && sd[4] === 1, sd);
  await tp(A, 489, 91); await tp(B, 489, 93); await sleep(800);
  const INJ = /โซนและชั้นที่อยู่ในคอนโดตรงกัน|ของในคอนโดอยู่ครบ|อยู่ในคอนโดได้เฉพาะ/; const e1 = A.errs(INJ), e2 = B.errs(INJ); const fin = await A.ev("({err:window.__MW.err,E:window.__MW.E,bad:window.__MW.run('all').map(r=>r.id),herr:window.__MW.sys.home.H.err})");
  T('ซ1 จบชุด: ไม่มีข้อผิดพลาดในคอนโซลทั้งสองเครื่อง ระบบคอนโดไม่มีข้อผิดพลาด กฎผ่านทุกข้อ ตัวตรวจเบื้องหลังว่าง', e1.length === 0 && e2.length === 0 && fin.err === 0 && fin.herr === 0 && fin.bad.length === 0 && (await chk(A)).length === 0 && (await chk(B)).length === 0, [e1.slice(0, 3), e2.slice(0, 3), fin, await chk(A)]);
  await H.close(); process.exit(done('รอบ 217 คอนโดเดินเองได้') ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(3) });
