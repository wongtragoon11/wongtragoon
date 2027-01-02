// รอบ 266 กฎเหล็กข้อ 16 (ผู้บงการสั่ง 22 ธ.ค. 2569 13:55 "การกระทำหนึ่งอย่างทำได้จากปุ่มเดียวก็จบ"): ไม่มีเมนูซ้อน ไม่มีปุ่มซ้ำ ไม่มีปุ่มที่กดแล้วเงียบ ในโลกปัจจุบัน ทั้งคอมพิวเตอร์และโทรศัพท์
// ใช้: node tools/tests-r209/r266/t_one266.js index.html   ผู้เล่น 2 คน (คอมพิวเตอร์ 1 โทรศัพท์ 1) เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กดปุ่มจริง แตะปุ่มบนจอโทรศัพท์จริง
// โครงคัดลอกจาก r249/t_car249.js (เช่ารถ) r217/t_condo.js (คอนโด) และ r206/t_mwphone.js (แตะบนโทรศัพท์)
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tp: tp0, step, tx, spy, rules, chk, badSay, sleep, L } = require('../r218/lib218');
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const CR = 'window.__MW.sys.car', HM = 'window.__MW.sys.home', PH = 'window.__MW.sys.phone', BD = 'window.__MW.sys.body', BK = 'window.__MW.sys.bike', LF = 'window.__MW.sys.life';
// ตัวกัน BADTP (B267-08): ชุดทดสอบวางผู้เล่นบนช่องที่เดินไม่ได้ เกมจะย้ายออกให้เองใน 3 วินาที แต่ถ้าตัวตรวจเบื้องหลังมาถึงก่อนตัวซ่อม จะมีข้อความในคอนโซลและข้อ ฌ4 ตกแบบสุ่ม ทุกครั้งที่วางจึงถามกฎ w_pos ของเกมทันที วางผิดที่ข้อ ฌ4 ตกทุกครั้งพร้อมบอกพิกัด
const BADTP = [], tp = async (C, l, t) => { const r = await tp0(C, l, t); try { if (await C.ev("(()=>{const r=window.__MW&&window.__MW.G&&window.__MW.G.find(r=>r.id==='w_pos');return !!r&&!r.ok()})()")) BADTP.push([l, t]) } catch (e) { } return r };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r266/t_one266.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้เล่นคอมพิวเตอร์', 'r266a@test.x']]); const A = X[0];
  const pctx = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const P = LIB.wrap(await H.client('ผู้เล่นโทรศัพท์', 'r266p@test.x', { ctx: pctx })); await L.setup(P); await sleep(1000); await L.goMw(P); await sleep(1500); await spy(P); const pg = P.page;
  const ALL = []; const hearX = async (C, f, ms) => { const y = await hear(C, f, ms); y.forEach(t => ALL.push(t)); return y }; const hearA = (f, ms) => hearX(A, f, ms), hearP = (f, ms) => hearX(P, f, ms);
  const bag = C => C.ev("JSON.parse(JSON.stringify(window.__MW.sys.state.ST.get('bag')||{}))"), cash = C => C.ev("window.__MW.sys.state.ST.get('cash')");
  const dupT = L0 => { const s = {}, o = []; (L0 || []).forEach(t => { if (s[t]) o.push(t); s[t] = 1 }); return o };
  const idle = (C, ms) => wait(C, `!${HM}.H.busy`, ms || 20000), hx = C => C.ev(`(()=>{const h=${HM};return {in:h.H.in,z:h.H.z,k:h.spotK(),busy:h.H.busy||'',mode,mw:mn?mn.mw:'',tv:h.H.tv}})()`);
  // ของในโทรศัพท์: รายการในหน้าจอ ปุ่มตามสถานการณ์ แตะด้วยข้อความหรือรหัส
  const mm = () => pg.evaluate(() => [...document.querySelectorAll('#mobmain > *')].map(e => [e.tagName === 'BUTTON' ? 'B' : 'D', e.textContent, e.dataset.f || ''])), cx = () => pg.evaluate(() => { const b = document.querySelector('#mobctx'); return !b || b.hidden ? [] : [...b.querySelectorAll('button')].map(e => e.textContent) });
  const tapF = async f => { const r = await pg.evaluate(f => { const b = document.querySelector('#mob [data-f="' + f + '"]'); if (!b || b.closest('[hidden]')) return null; b.click(); return b.textContent }, f); await sleep(220); return r };
  const tap = async re => { const r = await pg.evaluate(src => { const r = new RegExp(src), b = [...document.querySelectorAll('#mob button')].find(e => !e.closest('[hidden]') && r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source); await sleep(220); return r };
  const home = async () => { await P.ev("(()=>{try{if($('in')&&!$('in').hidden)endAsk()}catch(e){}mode='play';mn=null;walk=false;mobLog=false;mobGrp=null;try{render()}catch(e){}renderMob();return 1})()"); await sleep(250) };
  const ent = async () => ((await mm()).find(x => x[2] === 'q:Enter') || [])[1] || '';
  const lab = async c => ((await mm()).find(x => x[2] === 'mv:' + c) || [])[1] || '';

  // ---------- ก คอมพิวเตอร์: กินได้จากกระเป๋าทางเดียว ----------
  for (const C of [A, P]) await tx(C, 'd.cash=60000;d.hun=300;d.thi=300;d.ene=800;d.crT=0;d.crE=0;d.bag.kmk=2;d.bag.water=1;return true');
  await playMode(A); let y = await hearA(() => key(A, 'v', 500)), m = await A.st();
  T('ก1 กด V ในโลกปัจจุบัน ไม่มีเมนูกินแยกขึ้นมาอีก และเกมไม่พูดอะไร', m.mode === 'play' && y.length === 0, { m: m.t, y });
  await key(A, 'i', 500); m = await A.st(); const b0 = await bag(A), li = (m.items || []).find(t => /^ข้าวมันไก่/.test(t || '')) || '';
  T('ก2 กด I บรรทัดของกินบอกชื่อ จำนวน และผลของการกินครบในบรรทัดเดียว', /กระเป๋า/.test(m.t || '') && /^ข้าวมันไก่.* 2 กล่อง .*อิ่มขึ้น \d+/.test(li), { t: m.t, li });
  y = await hearA(() => pick(A, /^ข้าวมันไก่/), 500); m = await A.st(); const b1 = await bag(A);
  T('ก3 กด Enter ที่ของกิน กินทันที จำนวนลดหนึ่ง กระเป๋าไม่ปิด ไม่มีเมนูซ้อน', b1.kmk === b0.kmk - 1 && y.some(t => /^คุณกินข้าวมันไก่/.test(t)) && m.mode === 'menu' && /กระเป๋า/.test(m.t || ''), { b0, b1, y, m: m.t });
  y = await hearA(() => pick(A, /^น้ำดื่ม/), 500); m = await A.st(); await playMode(A);
  T('ก4 กด Enter ที่น้ำดื่ม ดื่มทันที แล้วบรรทัดบอกว่าขวดที่เปิดแล้วเหลือดื่มได้อีกกี่ครั้ง', y.some(t => /คุณดื่มน้ำดื่ม/.test(t)) && (m.items || []).some(t => /^น้ำดื่ม.*ขวดเปิดแล้วเหลือ \d ครั้ง/.test(t || '')), { y, L: (m.items || []).filter(t => /น้ำ/.test(t || '')) });

  // ---------- ข คอมพิวเตอร์: โทรศัพท์มือถือไม่มีรายการที่มีปุ่มของตัวเองอยู่แล้ว ----------
  await key(A, 'c', 500); m = await A.st(); const pI = await A.ev("mn&&mn.items?mn.items.map(x=>x&&x.a||''):[]"); await playMode(A);
  T('ข1 กด C เมนูโทรศัพท์ไม่มีรายการ งานอื่น ร่างกาย นาฬิกา แผนที่ (มีปุ่ม G H Shift เท่ากับ M อยู่แล้ว) และไม่มีรายการซ้ำ', m.t === 'โทรศัพท์มือถือ' && !(m.items || []).some(t => /หางานอื่น|สุขภาพของร่างกาย|นาฬิกาและวันที่|แผนที่ของที่/.test(t || '')) && dupT(m.items).length === 0 && !pI.some(a => ['jobs', 'body', 'clock', 'map'].includes(a)), m.items);
  const o1 = await A.ev(`(()=>{const p=${PH},J=window.__MW.sys.job,o=J.delOrder();if(!o)return null;p.O.on=1;p.O.off={o,exp:Date.now()+30000};return {f:p.rdMenu?1:0}})()`); await key(A, 'c', 500); m = await A.st(); const f1 = (m.items || []).filter(t => /ออเดอร์/.test(t || ''));
  await pick(A, /^แอปไรเดอร์ส่งอาหาร/); const m2 = await A.st(); await playMode(A);
  T('ข2 ออเดอร์เข้า หน้าแรกของโทรศัพท์มี รับ และ ไม่รับ อย่างละหนึ่ง ในแอปไรเดอร์ไม่มีปุ่มรับซ้ำอีก', !!o1 && f1.filter(t => /^มีออเดอร์รอกดรับ/.test(t)).length === 1 && f1.filter(t => /^ไม่รับออเดอร์นี้/.test(t)).length === 1 && m2.t === 'แอปไรเดอร์ส่งอาหาร' && !(m2.items || []).some(t => /^(รับออเดอร์|ไม่รับออเดอร์)/.test(t || '')), { o1, f1, m2: m2.items });
  await key(A, 'c', 500); y = await hearA(() => pick(A, /^ไม่รับออเดอร์นี้/), 400); await playMode(A); const o2 = await A.ev(`(()=>{const p=${PH};const r=!!p.O.off;p.O.on=0;p.O.off=null;p.O.acc=null;return r})()`);
  T('ข3 เลือก ไม่รับออเดอร์นี้ จากหน้าแรก ออเดอร์หายไปจริง', !o2 && y.some(t => /ไม่รับออเดอร์นี้/.test(t)), { o2, y });

  // ---------- ค คอมพิวเตอร์: รถเช่า ล็อกประตูที่เดียว ต่อสัญญาที่เดียว ----------
  await tp(A, 519, 321); await sleep(700); m = await menuAt(A); await pick(A, /^รถเก๋งเล็ก/); await hearA(() => pick(A, /^เช่า 1 วัน/), 700); await playMode(A); m = await menuAt(A); const rI = m.items || []; await playMode(A);
  T('ค1 เช่ารถแล้ว เมนูที่เคาน์เตอร์ไม่มีรายการต่อสัญญาซ้ำ บอกว่าต่อได้จากโทรศัพท์', (await A.ev(`!!${CR}.C.has`)) && rI.some(t => /ต่อสัญญากด C/.test(t || '')) && !rI.some(t => /^ต่อสัญญา/.test(t || '')) && rI.some(t => /^คืนรถ/.test(t || '')), rI);
  const c1 = await cash(A), e1 = await A.ev(`${CR}.leftTxt()`); await key(A, 'c', 500); m = await A.st(); const xI = (m.items || []).filter(t => /ต่อสัญญารถเช่า/.test(t || '')); y = await hearA(() => pick(A, /^ต่อสัญญารถเช่า/), 800); await playMode(A); const c2 = await cash(A), e2 = await A.ev(`${CR}.leftTxt()`);
  T('ค2 กด C มีรายการต่อสัญญารถเช่าหนึ่งรายการ เลือกแล้วต่อสัญญาอีก 1 วันจริง จ่ายเงินตามราคา', xI.length === 1 && c1 - c2 === (await A.ev(`${CR}.TY().p`)) && e1 !== e2, { xI, c1, c2, e1, e2, y });
  const dc = await A.ev(`${CR}.doorCell()`); await A.ev(`(walk=false,posAllow(),S.x=${dc[0]},S.y=${dc[1]},posNote(),mode='play',mn=null,1)`); await sleep(400); await hearA(() => key(A, 'Enter', 1500), 300);
  y = await hearA(() => key(A, '7', 500)); const lk0 = await A.ev(`${CR}.C.lk`); await key(A, '8', 500); m = await A.st(); const lkI = (m.items || []).filter(t => /^(ล็อก|ปลดล็อก)ประตู/.test(t || '')); const yl = await hearA(() => pick(A, /^(ล็อก|ปลดล็อก)ประตู/), 600); await playMode(A); const lk1 = await A.ev(`${CR}.C.lk`);
  T('ค3 ในรถ ปุ่ม 7 บอกให้ไปที่ปุ่ม 8 ไม่ล็อกเอง ปุ่ม 8 เปิดเมนูผู้โดยสารและประตู มีรายการล็อกหนึ่งรายการ เลือกแล้วล็อกหรือปลดล็อกจริง', (await A.ev(`${CR}.C.on`)) && y.some(t => /กด 8/.test(t)) && /^ผู้โดยสารและประตู/.test(m.t || '') && lkI.length === 1 && !!lk0 !== !!lk1, { y, t: m.t, it: m.items, lk0, lk1, yl });
  await A.ev("(window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true,cancelable:true})),1)"); await sleep(900);

  // ---------- ง คอมพิวเตอร์: คอนโด Enter ทำสิ่งที่ยืนติดเลย ----------
  await A.ev(`(()=>{if(${CR}.C.on)${CR}.getOff(1);return 1})()`); await sleep(500);
  await tp(A, 489, 89); await sleep(500); await menuAt(A); await hearA(async () => { await pick(A, /^กดกริ่ง/); await idle(A, 15000) }, 500); let h = await hx(A);
  await tp(A, 480, 81); await sleep(300); await key(A, 'Enter', 450); m = await A.st(); await pick(A, /^เช่าห้อง$/); await hearA(() => pick(A, /^เช่า ห้องสตูดิโอ 24 ตารางเมตร สัญญารายสัปดาห์/), 700); await playMode(A);
  T('ง1 คอนโด ยืนที่เคาน์เตอร์กด Enter ครั้งเดียวได้คุยกับเจ้าหน้าที่เลย ไม่ต้องเลือกซ้ำอีกชั้น', h.in === 1 && !(m.items || []).some(t => /^คุยกับเจ้าหน้าที่|^เดินไป/.test(t || '')) && (m.items || []).some(t => /^เช่าห้อง$/.test(t || '')), { h, t: m.t, it: m.items });
  await tp(A, 489, 82); await sleep(300); y = await hearA(() => key(A, 'Enter', 450)); m = await A.st();
  T('ง2 ยืนกลางล็อบบี้ที่ไม่มีของติดตัว กด Enter เกมบอกว่าไม่มีอะไรให้กดและบอกปุ่มเดินไป ไม่เปิดเมนูรายการเดินไปซ้ำกับปุ่ม M', m.mode === 'play' && y.some(t => /^ตรงนี้ไม่มีอะไรให้กด/.test(t)), { y, m: m.t });
  await tp(A, 489, 77); await sleep(300); y = await hearA(() => key(A, 'Enter', 600)); const lb = await hx(A);
  T('ง3 ยืนหน้าลิฟต์กด Enter ครั้งเดียว เรียกลิฟต์เลย', !!lb.busy && lb.mode === 'play', { lb, y });
  let inL = await wait(A, "mode==='menu'&&mn&&/^ลิฟต์ ชั้น/.test(String(mn.t||''))", 50000); const un = await A.ev("window.__MW.sys.state.ST.get('hmN')"), fl = Math.floor(un / 100); m = await A.st(); await pick(A, new RegExp('^ชั้น ' + fl + ' ห้องของคุณ')); await wait(A, `${HM}.H.z==='hall'&&!${HM}.H.busy`, 60000);
  const md = await A.ev(`(()=>{const w=${HM}.OB.find(o=>o.ci==='hall'&&/ห้องของคุณ/.test(o.n));return w?[w.x-12000,w.y-40000]:null})()`); if (md) await tp(A, md[0], md[1]); await sleep(300); await hearA(() => key(A, 'Enter', 600)); await idle(A, 15000); await sleep(400); h = await hx(A);
  T('ง4 ขึ้นลิฟต์ไปชั้นห้องของคุณ ยืนหน้าห้องกด Enter ครั้งเดียว เข้าห้องเลย', inL && !!md && /^r\d$/.test(h.z) && h.k === 'rdoor', { inL, un, md, h, it: m.items });
  const ob = k => A.ev(`(()=>{const w=${HM}.OB.find(o=>o.ci===${HM}.H.z&&o.ck==='${k}');return w?[w.x-12000,w.y-40000]:null})()`), at = async k => { const p = await ob(k); if (!p) return null; await playMode(A); await tp(A, p[0], p[1]); await sleep(300); await key(A, 'Enter', 500); return A.st() };
  m = await at('bath'); const bI = m && m.items || []; await playMode(A); const kI = ((await at('kitch')) || {}).items || []; await playMode(A);
  T('ง5 ห้องน้ำและมุมครัวทำได้หลายอย่าง กด Enter ขึ้นเมนูของสิ่งนั้นอย่างเดียว ไม่มีรายการเดินไป ไม่มีรายการฟังร่างกาย', bI.length >= 3 && /เปิดก๊อก|ถอดเสื้อผ้า|ยกฝาขึ้น/.test(bI.join()) && kI.length >= 6 && /กาต้มน้ำ/.test(kI.join()) && /เตา/.test(kI.join()) && /ตู้เย็น/.test(kI.join()) && !bI.concat(kI).some(t => /^เดินไป|ฟังว่าอยู่ตรงไหน|ฟังร่างกาย|สมรรถภาพ/.test(t || '')), { bI, kI });
  m = await at('bed'); await sleep(900); const s0 = await A.ev(`!!${LF}.L.sit`), bd = await A.ev(`(()=>{const q=window.__MW.sys.seat;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const c=q.at(S.x+a,S.y+b);if(c&&c.c==='bed')return [S.x+a-12000,S.y+b-40000]}return null})()`); await tp(A, bd[0], bd[1]); await key(A, 'KeyZ', 900); const s1 = await A.ev(`!!${LF}.L.sit`); await key(A, 'KeyZ', 1500); const s2 = await A.ev(`!!${LF}.L.sit`); await idle(A, 9000);
  T('ง6 ยืนข้างเตียงกด Enter ไม่นอน ขึ้นไปบนเตียงกด Z นอน กด Z อีกครั้งลุก (กฎเหล็กข้อ 64)', (!m || m.mode === 'play') && !s0 && s1 && !s2, { m: m && m.t, s0, bd, s1, s2 });
  await playMode(A); m = await at('rdoor'); await idle(A, 15000); h = await hx(A);
  T('ง7 ยืนที่ประตูห้องกด Enter ออกจากห้องเลย', h.z === 'hall', h); await A.ev(`(${HM}.reset(),1)`); await playMode(A);

  // ---------- จ โทรศัพท์: หน้าหลักและหมวด ----------
  await home(); let M0 = await mm(); const gs = M0.filter(x => /^g:/.test(x[2])).map(x => x[2]), codes = {}, dupC = [], back = []; M0.filter(x => /^(mv|q):/.test(x[2])).forEach(x => { codes[x[2].split(':').slice(1).join(':')] = 1 });
  const TX = M0.filter(x => x[0] === 'B').map(x => x[1]); const GI = {};
  for (const g of gs) { await tapF(g); await sleep(200); const L1 = await mm(); GI[g] = L1.filter(x => /^c:/.test(x[2])); back.push(L1.filter(x => x[1] === 'กลับหน้าหลัก').length); GI[g].forEach(x => { const c = x[2].slice(2); if (codes[c]) dupC.push(c); codes[c] = 1; TX.push(x[1]) }); await home() }
  T('จ1 โทรศัพท์ หน้าหลักมีปุ่มเดิน 6 ปุ่มด่วน 4 หมวด 6 หมวด และข้อความย้อนหลัง แต่ละหมวดมีปุ่มกลับหน้าหลักปุ่มเดียว', M0.filter(x => /^mv:/.test(x[2])).length === 6 && M0.filter(x => /^q:/.test(x[2])).length === 4 && gs.length === 6 && M0.filter(x => x[2] === 'lg').length === 1 && back.every(n => n === 1), { gs, back });
  T('จ2 โทรศัพท์ ไม่มีปุ่มคำสั่งเดียวกันขึ้นสองที่ และไม่มีป้ายซ้ำกัน', dupC.length === 0 && dupT(TX).length === 0, { dupC, dup: dupT(TX) });
  const silent = []; for (const g of gs) for (const b of GI[g]) { if (/^c:(F10)$/.test(b[2])) continue; await P.ev(`(mobGrp='${g.slice(2)}',renderMob(),1)`); await sleep(60); const ST9 = `JSON.stringify([mode,S.x,S.y,S.f,mobLog,!!${LF}.L.sit])`, a0 = await P.ev(ST9), t0 = await P.mark(); const r = await tapF(b[2]); await sleep(330); const s = await P.says(t0), k9 = await P.ev(`window.__SPK.filter(x=>x[0]>=${t0}&&String(x[2]||'').trim()).length`), a1 = await P.ev(ST9); if (!r || (!s.length && !k9 && a0 === a1)) silent.push(b[2] + ' ' + b[1]); s.forEach(t => ALL.push(String(t))); if (await P.ev(`!!${LF}.L.sit`)) await P.ev(`(${LF}.sitEnd(1),1)`); await home() }
  T('จ3 โทรศัพท์ แตะทุกปุ่มในทุกหมวดของโลกปัจจุบัน ไม่มีปุ่มไหนกดแล้วเงียบ', silent.length === 0 && Object.values(GI).flat().length >= 40, { silent, n: Object.values(GI).flat().length });
  await tp(P, 299, 299); const pt = await P.ev("(()=>{const w=W.find(q=>q&&q.mw&&/^ประตูมิติกลับหมู่บ้าน/.test(q.n));return w?[w.x-12000,w.y-40000]:null})()"); await tp(P, pt[0], pt[1]); await home(); await sleep(900); const eL = await ent(), cL = await cx(); await tapF('q:Enter'); await sleep(400); m = await P.st(); const mL = await mm(); await home();
  T('จ4 โทรศัพท์ ยืนที่ประตูมิติ ปุ่มโต้ตอบบอกว่าจะทำอะไร ไม่มีปุ่มตามสถานการณ์ซ้ำอีกปุ่ม แตะแล้วเปิดเมนูประตู ปุ่มปิดเมนูมีปุ่มเดียว', /^โต้ตอบ: .*ประตูมิติ/.test(eL) && !cL.some(t => /ประตูมิติ/.test(t)) && m.mode === 'menu' && /ประตูมิติ/.test(m.t || '') && mL.filter(x => /ปิดเมนู/.test(x[1])).length === 1, { eL, cL, t: m.t, mL: mL.map(x => x[1]) });

  // ---------- ฉ โทรศัพท์: กินจากกระเป๋า ออเดอร์เข้า ----------
  await home(); await tapF('q:KeyI'); await sleep(300); const pb0 = await bag(P); y = await hearP(() => tap(/^ข้าวมันไก่/), 400); const pb1 = await bag(P); const cF = await cx(); await home();
  T('ฉ1 โทรศัพท์ แตะกระเป๋า แตะข้าวมันไก่ กินเลย ไม่มีปุ่มกินตามสถานการณ์ซ้ำ', pb1.kmk === pb0.kmk - 1 && y.some(t => /^คุณกินข้าวมันไก่/.test(t)) && !cF.concat(await cx()).some(t => /กิน|ดื่ม/.test(t)), { pb0, pb1, y });
  await P.ev(`(()=>{const p=${PH},o=window.__MW.sys.job.delOrder();p.O.on=1;p.O.off={o,exp:Date.now()+30000};return 1})()`); await sleep(1000); const cO = await cx(); await tapF('g:me'); await tapF('c:KeyC'); await sleep(300); const pO = (await mm()).map(x => x[1]); await home(); await tap(/^ไม่รับออเดอร์นี้$/); await sleep(300); const oN = await P.ev(`(()=>{const p=${PH};const r=!!p.O.off;p.O.on=0;p.O.off=null;const b=${BK};if(b.B.has){b.B.lastDel=0;b.B.quit=1;b.ret('ทดสอบ คืนรถ')}return r})()`);
  T('ฉ2 โทรศัพท์ ออเดอร์เข้า ปุ่มรับและไม่รับขึ้นบนหน้าหลักที่เดียว ในเมนูโทรศัพท์ไม่ขึ้นซ้ำ แตะไม่รับแล้วหายจริง', cO.filter(t => /^รับออเดอร์/.test(t)).length === 1 && cO.filter(t => /^ไม่รับออเดอร์/.test(t)).length === 1 && !pO.some(t => /^มีออเดอร์รอกดรับ|^ไม่รับออเดอร์/.test(t)) && !oN, { cO, pO, oN });

  // ---------- ช โทรศัพท์: ขับรถด้วยปุ่มเดิน ----------
  await tp(P, 519, 321); await sleep(700); await home(); await tapF('q:Enter'); await sleep(300); await tap(/^รถเก๋งเล็ก/); await sleep(200); await tap(/^เช่า 1 วัน/); await sleep(700); await home(); const d2 = await P.ev(`${CR}.doorCell()`); await P.ev(`(walk=false,posAllow(),S.x=${d2[0]},S.y=${d2[1]},posNote(),1)`); await home(); await sleep(900); const eC = await ent(), cC = await cx(); await tapF('q:Enter'); await sleep(1700); await home(); await sleep(300);
  const drv = { up: await lab('ArrowUp'), dn: await lab('ArrowDown'), l: await lab('ArrowLeft'), r: await lab('ArrowRight'), q: await lab('KeyQ'), e: await lab('KeyE'), en: await ent() }, cD = await cx(), on1 = await P.ev(`!!${CR}.C.on`);
  T('ช1 โทรศัพท์ ยืนข้างรถ ปุ่มโต้ตอบเป็น ขึ้นรถ แตะแล้วขึ้นรถ ปุ่มเดินทั้งหกเปลี่ยนเป็นปุ่มขับรถ', /^โต้ตอบ: ขึ้นรถ/.test(eC) && !cC.some(t => /^ขึ้นรถ/.test(t)) && on1 && /เร่ง/.test(drv.up) && /^เบรก/.test(drv.dn) && drv.l === 'เลี้ยวซ้าย' && drv.r === 'เลี้ยวขวา' && drv.q === 'เปลี่ยนเลนไปซ้าย' && drv.e === 'เปลี่ยนเลนไปขวา' && /^ดับเครื่องแล้วลงจากรถ/.test(drv.en), { eC, cC, on1, drv });
  T('ช2 โทรศัพท์ ในรถ ปุ่มตามสถานการณ์ไม่มีปุ่มเร่ง เบรก เลี้ยว เปลี่ยนเลน ล็อกประตู หรือต่อสัญญาซ้ำ เรื่องประตูและผู้โดยสารมีปุ่มเดียว', cD.length >= 5 && !cD.some(t => /เร่ง|เบรก|เลี้ยว|เปลี่ยนเลน|^ล็อก|^ปลดล็อก|ต่อสัญญา/.test(t)) && cD.filter(t => /^ผู้โดยสาร .*ประตู/.test(t)).length === 1 && dupT(cD).length === 0, cD);
  await tap(/^สตาร์ทเครื่อง/); await sleep(4600); await tap(/^เกียร์ขึ้น/); await sleep(300); await home(); const x0 = await P.ev('[S.x,S.y]'); await tapF('mv:ArrowUp'); await sleep(3500); const v1 = await P.ev(`[${CR}.C.v,${CR}.C.th,S.x,S.y]`); await home(); await tapF('mv:ArrowDown'); await sleep(2500); const v2 = await P.ev(`${CR}.C.v`); await tapF('q:Enter'); await sleep(1500); const off1 = await P.ev(`[!!${CR}.C.on,!!${CR}.C.eng]`); await home();
  T('ช3 โทรศัพท์ แตะเหยียบคันเร่งแล้วรถวิ่งจริง แตะเบรกแล้วหยุด แตะ ดับเครื่องแล้วลงจากรถ ลงจริงเครื่องดับ', (v1[0] > .5 || Math.abs(v1[2] - x0[0]) + Math.abs(v1[3] - x0[1]) > 0) && v2 < .5 && !off1[0] && !off1[1], { x0, v1, v2, off1 });
  await tp(P, 299, 299); await sleep(400); await P.ev(`(()=>{const b=${BK};b.B.quit=0;b.B.t=0;b.B.lastDel=Date.now();b.give();return 1})()`); await sleep(600); await P.ev(`(()=>{const b=${BK};b.mount();return 1})()`); await sleep(900); await home(); const bk = { up: await lab('ArrowUp'), q: await lab('KeyQ'), e: await lab('KeyE'), en: await ent() }, cB = await cx(); await tapF('mv:KeyE'); await sleep(300); const g1 = await P.ev(`${BK}.B.g`); await tapF('mv:KeyQ'); await sleep(300); const g0 = await P.ev(`${BK}.B.g`); await tapF('q:Enter'); await sleep(700); const bo = await P.ev(`!!${BK}.B.on`); await P.ev(`(()=>{const b=${BK};b.B.lastDel=0;b.B.quit=1;b.ret('ทดสอบ');return 1})()`); await home();
  T('ช4 โทรศัพท์ ขี่มอเตอร์ไซค์ ปุ่มหันซ้ายหันขวาเป็นเกียร์ลงเกียร์ขึ้น แตะแล้วเปลี่ยนเกียร์จริง ไม่มีปุ่มเกียร์ เบรก เลี้ยว ซ้ำอีกชุด ลงรถด้วยปุ่มโต้ตอบ', /เร่ง|ออกรถ/.test(bk.up) && bk.q === 'เกียร์ลง' && /^เกียร์ขึ้น/.test(bk.e) && /^ดับเครื่องแล้วลงจากรถ/.test(bk.en) && !cB.some(t => /เกียร์|เบรก|เลี้ยว|เร่ง/.test(t)) && g1 === 1 && g0 === 0 && !bo, { bk, cB, g1, g0, bo });

  // ---------- ซ โทรศัพท์: ในคอนโด ----------
  await tp(A, 519, 321); await tp(P, 489, 89); await sleep(1500);/* ย้ายผู้เล่นอีกคนออกจากหน้าประตู ไม่อย่างนั้น Enter มีสองอย่างให้เลือก (ประตู กับ ดูข้อมูลผู้เล่น) ตามปกติของเกม */ await home(); const h0 = [await tapF('q:Enter')]; await sleep(300); h0.push((await P.st()).t, await tap(/^กดกริ่ง/), await hx(P)); await wait(P, `${HM}.H.in===1&&!${HM}.H.busy`, 20000); h0.push(await hx(P)); await sleep(500); await home(); await sleep(900); const eH = await ent(), cH = await cx(); await tp(P, 489, 77); await home(); await sleep(900); const eF = await ent(), cX = await cx();
  T('ซ1 โทรศัพท์ ในคอนโด ปุ่มโต้ตอบบอกสิ่งที่ยืนติด ไม่มีปุ่มเมนูคอนโดซ้ำอีกปุ่ม', /^โต้ตอบ: ออกจากคอนโด/.test(eH) && /^โต้ตอบ: กดเรียกลิฟต์/.test(eF) && cH.length === 0 && cX.length === 0, { h0, eH, cH, eF, cX }); await P.ev(`(${HM}.reset(),1)`); await tp(P, 299, 299);/* ออกจากตัวอาคารด้วย ไม่อย่างนั้นตัวกัน hm_pos ฟ้องว่ายืนค้างในอาคาร */

  // ---------- ฌ โลกผู้ฝึกตนบนโทรศัพท์ และตัวตรวจ ----------
  const ow = await P.ev("(()=>{const on=window.__MW.inMw,o={};const h=new Set(MOBMOVE.concat(MOBQUICK,['Quote']));const all=[];MOBG.forEach(g=>mobItems0(g[0]).forEach(x=>all.push(x[1])));o.home=all.filter(c=>h.has(c));o.dup=all.filter((c,i)=>all.indexOf(c)!==i);const s=new Set(all.concat([...h]));o.miss=MAIN.map(m=>m[1]).filter(c=>!s.has(c));o.on=on;return o})()");
  T('ฌ1 หมวดของโลกผู้ฝึกตน ไม่มีปุ่มหน้าหลักขึ้นซ้ำในหมวด ไม่มีปุ่มซ้ำสองหมวด และทุกคำสั่งยังมีปุ่ม', ow.home.length === 0 && ow.dup.length === 0 && ow.miss.length === 0, ow);
  const fl2 = await A.ev(`(()=>{const b=${BD},a=b.oneBad().length;b.MWR.eatMenu=()=>0;const e=b.oneBad().length;delete b.MWR.eatMenu;const k=b.MG.mw[0][2];k.push('KeyI');const old=b.MP.G;b.MP.G=[['me','ทดสอบ',['KeyI']]];const f=b.oneBad().length;b.MP.G=old;k.pop();b.MP.sig='';return {a,e,f,z:b.oneBad().length}})()`);
  T('ฌ2 ตัวตรวจกฎเหล็กข้อ 16 จับได้จริง: ใส่เมนูกินกลับ หรือใส่ปุ่มกระเป๋าซ้ำในหมวด ฟ้องทันที คืนแล้วผ่าน', fl2.a === 0 && fl2.e >= 1 && fl2.f >= 1 && fl2.z === 0, fl2);
  const rA = await rules(A), rP = await rules(P), cA = await chk(A), cP = await chk(P);
  T('ฌ3 กฎทุกข้อของโลกปัจจุบันผ่าน ไม่มีข้อผิดพลาด ตัวตรวจเบื้องหลังว่าง ทั้งสองเครื่อง', !rA.bad.length && !rP.bad.length && !rA.err && !rP.err && !cA.length && !cP.length, { rA, rP, cA, cP });
  T('ฌ4 ข้อความทุกข้อความที่ได้ยินระหว่างทดสอบไม่มีค่าเสีย และไม่มีข้อผิดพลาดในคอนโซล', badSay(ALL).length === 0 && A.errs().length === 0 && P.errs().length === 0 && BADTP.length === 0, { tp: BADTP, bad: badSay(ALL).slice(0, 5), ea: A.errs().slice(0, 3), ep: P.errs().slice(0, 3) });
  const n = done('รอบ 266 หนึ่งการกระทำหนึ่งปุ่ม'); process.exit(n ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบล้ม', e); process.exit(1) });
