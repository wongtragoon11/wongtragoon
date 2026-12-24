// รอบ 203: เมนูโทรศัพท์แบบใหม่ ลองเล่นแบบผู้เล่นที่ใช้ตัวอ่านหน้าจอบนโทรศัพท์ (ทดสอบเท่านั้น) ใช้: node r203/t_phone.js ไฟล์เกม
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
// ลำดับที่ตัวอ่านหน้าจอปัดเจอ: ทุกองค์ประกอบที่ไม่ถูกซ่อน และมีข้อความของตัวเองหรือเป็นปุ่ม ช่องกรอก
const SWIPE = () => { const out = []; const vis = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden || n.getAttribute('aria-hidden') === 'true') return false; const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden') return false } return true };
  const walk = n => { if (n.nodeType !== 1 || !vis(n)) return; const tg = n.tagName; if (tg === 'SCRIPT' || tg === 'STYLE') return; const own = [...n.childNodes].filter(c => c.nodeType === 3 && c.textContent.trim()).map(c => c.textContent.trim()).join(' '); const box = n.closest('#log,#logall,#mobctx,#mobmain,#moblast,#stat,#pad') ; const b = box ? box.id : (n.id || tg);
    if (tg === 'BUTTON' || tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || tg === 'A') { out.push([b, tg, (n.textContent || n.getAttribute('aria-label') || '').trim().slice(0, 80), n.dataset.f || '']); return }
    if (own) out.push([b, tg, own.slice(0, 80), n.dataset.f || '']); [...n.children].forEach(walk) }; walk(document.body); return out };
(async () => {
  const H = await mk(process.argv[2]);
  const pctx = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const P = wrap(await H.client('ทดสอบมือถือ', 'ph203@test.x', { ctx: pctx, world: 1 }));
  const pg = P.page;
  const sw = () => pg.evaluate(SWIPE);
  const mmL = () => pg.evaluate(() => [...document.querySelectorAll('#mobmain > *')].map(e => [e.tagName === 'BUTTON' ? 'B' : 'D', e.textContent, e.dataset.f || '', e.className || '']));
  const tap = async re => { const r = await pg.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#mob button')].find(e => !e.closest('[hidden]') && r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source); await sleep(160); return r };
  const tapF = async f => { const r = await pg.evaluate(f => { const b = document.querySelector('#mobmain [data-f="' + f + '"]'); if (!b) return null; b.click(); return b.textContent }, f); await sleep(160); return r };
  const foc = async () => { await sleep(120); return pg.evaluate(() => { const a = document.activeElement; return a ? [a.tagName, a.id || '', a.dataset ? (a.dataset.f || '') : '', (a.textContent || '').slice(0, 60), a.getAttribute('role') || ''] : null }) };
  const kind = () => P.ev('mobKind');
  const waitKind = async k => { for (let i = 0; i < 30; i++) { if ((await kind()) === k) return true; await sleep(100) } return false };
  const fixAll = () => P.ev('(()=>{const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});return fx.map(x=>x[0])})()');
  const bad = () => P.ev('window.__MOB203.bad(false)');
  let s, L, f, o, t0;

  // ---------- 1) เข้าเกมครั้งแรก: หน้าจอสะอาด ข้อความไม่ขวางปุ่ม ----------
  T('โหมดโทรศัพท์ทำงาน', (await P.ev('isMob')) === true);
  for (let i = 0; i < 60; i++) { s = await P.st(); if (s.mode === 'menu' && s.rj === 'world') break; await sleep(500) }
  await waitKind('menu'); L = await mmL(); f = await foc();
  T('เมนูที่เกมเปิดเอง (เลือกโลก): หัวข้อเป็นรายการแรก ตามด้วยปุ่มปิด แล้วรายการ 4 ข้อ', L[0][0] === 'D' && L[0][2] === 'hdr' && /^เลือกโลกที่จะเริ่มต้น/.test(L[0][1]) && L[1][1] === 'ปิดเมนูนี้' && L.length === 6, L);
  T('เมนูที่เกมเปิดเอง: จุดอ่านไปอยู่ที่หัวข้อของเมนู', f && f[2] === 'hdr' && f[4] === 'heading' && /^เลือกโลกที่จะเริ่มต้น/.test(f[3]), f);
  T('ตอนเปิดเมนู ปุ่มตามสถานการณ์ถูกซ่อน', await pg.evaluate(() => document.getElementById('mobctx').hidden));
  await tap(/^เริ่มที่โลกผู้ฝึกตน/); await sleep(900); s = await P.st(); await waitKind('home');
  T('แตะเลือกโลกผู้ฝึกตนแล้วกลับหน้าเล่น', s.mode === 'play' && s.z === 'v' && (await kind()) === 'home', s);
  let W = await sw();
  T('ปัดจากบนสุด: ชื่อเกม สถานะ ข้อความล่าสุด แล้วถึงปุ่มเดินเลย', W[0][1] === 'H1' && W[1][0] === 'stat' && W[2][0] === 'moblast' && /^ข้อความล่าสุด: ./.test(W[2][2]) && W[3][2] === 'เดินหน้า', W.slice(0, 5));
  T('ไม่มีข้อความเก่าอยู่ในทางปัด', !W.some(x => x[0] === 'log' || x[0] === 'logall'), W.filter(x => x[0] === 'log' || x[0] === 'logall').length);
  const n0 = W.length; T('จุดที่ต้องปัดทั้งหน้าไม่เกิน 26 จุด', n0 <= 26, n0);
  T('ปุ่มเดินเป็นปุ่มแรกหลังข้อความล่าสุด ครบ 6 ปุ่มตามลำดับใช้บ่อย', W.slice(3, 9).map(x => x[2]).join(',') === 'เดินหน้า,หันซ้าย,หันขวา,ถอยหลัง,ก้าวซ้าย,ก้าวขวา', W.slice(3, 9));
  T('ปุ่มด่วน 4 ปุ่มอยู่ถัดจากปุ่มเดิน', W.slice(9, 13).map(x => x[2]).join('|') === 'โต้ตอบ เก็บของ เข้าประตู คุยกับคน|เช็ครอบตัว|แผนที่และจุดหมาย|กระเป๋า', W.slice(9, 13));
  T('หมวด 8 หมวดตามลำดับ แล้วปุ่มข้อความย้อนหลัง', W.slice(13, 22).map(x => x[2]).join('|') === 'หมวด ต่อสู้และทักษะ|หมวด ตัวละครและกระเป๋า|หมวด แผนที่และเดินทาง|หมวด พูดคุยและผู้เล่น|หมวด ข้อความและประกาศ|หมวด สำนัก สัตว์อสูร และสมาคม|หมวด กิจกรรมและร้านหยก|หมวด เสียง คู่มือ และบัญชี|ข้อความย้อนหลัง', W.slice(13, 22));
  o = await pg.evaluate(() => { const L0 = document.getElementById('log'), LA = document.getElementById('logall'), h = LA.previousElementSibling; return [L0.getAttribute('aria-hidden'), L0.getAttribute('aria-live'), LA.hidden, getComputedStyle(LA).display, h.hidden, LA.getAttribute('aria-live'), LA.children.length, L0.children.length] });
  T('กล่องข้อความเดิมซ่อนจากตัวอ่านหน้าจอ กล่องบันทึกซ่อน ทั้งสองยังปิดการอ่านอัตโนมัติ และยังเก็บข้อความอยู่', o[0] === 'true' && o[1] === 'off' && o[2] === true && o[3] === 'none' && o[4] === true && o[5] === 'off' && o[6] > 0 && o[7] > 0, o);
  // ตำแหน่งบนจอเป็นแผงทิศ
  o = await pg.evaluate(() => { const r = {}; document.querySelectorAll('#mobmain button.mv').forEach(b => { const q = b.getBoundingClientRect(); r[b.textContent] = [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)] }); return r });
  T('แผงทิศ แถวบน หันซ้าย เดินหน้า หันขวา', o['หันซ้าย'][1] === o['เดินหน้า'][1] && o['เดินหน้า'][1] === o['หันขวา'][1] && o['หันซ้าย'][0] < o['เดินหน้า'][0] && o['เดินหน้า'][0] < o['หันขวา'][0], o);
  T('แผงทิศ แถวล่าง ก้าวซ้าย ถอยหลัง ก้าวขวา อยู่ใต้แถวบนตรงกัน', o['ก้าวซ้าย'][1] === o['ถอยหลัง'][1] && o['ถอยหลัง'][1] === o['ก้าวขวา'][1] && o['ก้าวซ้าย'][1] > o['เดินหน้า'][1] && o['ก้าวซ้าย'][0] === o['หันซ้าย'][0] && o['ถอยหลัง'][0] === o['เดินหน้า'][0] && o['ก้าวขวา'][0] === o['หันขวา'][0], o);
  T('ปุ่มเดินสูงอย่างน้อย 60 จุด กว้างอย่างน้อย 100 จุด', Object.values(o).every(q => q[3] >= 60 && q[2] >= 100), o);
  o = await pg.evaluate(() => [...document.querySelectorAll('#mob button')].filter(b => !b.closest('[hidden]')).map(b => { const q = b.getBoundingClientRect(); return [b.textContent.slice(0, 20), Math.round(q.height), Math.round(q.width)] }).filter(x => x[1] < 48 || x[2] < 100));
  T('ทุกปุ่มของเมนูโทรศัพท์สูงอย่างน้อย 48 จุด', o.length === 0, o);
  T('หน้าหลักทั้งหน้าไม่ยาวเกินจอมาก (ไม่เกิน 1.25 เท่าของความสูงจอ)', (await pg.evaluate(() => document.documentElement.scrollHeight)) <= 740 * 1.25, await pg.evaluate(() => document.documentElement.scrollHeight));
  // ข้อความเข้ามามาก จุดที่ต้องปัดไม่เพิ่ม
  await P.ev("(()=>{for(let i=0;i<120;i++)say('ข้อความทดสอบลำดับ '+i,1);return 1})()"); await sleep(900); W = await sw();
  T('ข้อความเข้ามา 120 ข้อความ จุดที่ต้องปัดเท่าเดิม', W.length === n0 && !W.some(x => x[0] === 'log' || x[0] === 'logall'), [n0, W.length]);
  T('บรรทัดข้อความล่าสุดเปลี่ยนตามข้อความใหม่', W[2][2] === 'ข้อความล่าสุด: ข้อความทดสอบลำดับ 119', W[2]);

  // ---------- 2) ป้ายปุ่มและหมวด ----------
  o = await P.ev("(()=>{const r={dup:[],miss:[],bad:[],n:{}};const seen={};MOBG.forEach(g=>{const it=mobItems(g[0]);r.n[g[0]]=it.length;it.forEach(x=>{if(/^Digit/.test(x[1]))return;if(seen[x[1]])r.dup.push(x[1]);seen[x[1]]=1;if(/\\((Shift|F\\d|Page|Enter|Tab|[A-Z]\\))|^[^\\u0E00-\\u0E7Fa-zA-Z0-9]/.test(x[0])||/undefined|NaN/.test(x[0])||!x[0].trim())r.bad.push(x)})});MOBMOVE.forEach(c=>seen[c]=1);MAIN.forEach(m=>{if(!seen[m[1]])r.miss.push(m[1])});r.main=MAIN.length;r.all=Object.keys(seen).length;return r})()");
  T('ทุกคำสั่งใน MAIN กดได้จากโทรศัพท์ ไม่มีตกหล่น', o.miss.length === 0 && o.all === o.main, o);
  T('ไม่มีปุ่มซ้ำสองหมวด', o.dup.length === 0, o.dup);
  T('ป้ายปุ่มไม่มีชื่อปุ่มคีย์บอร์ดในวงเล็บ ไม่มีสัญลักษณ์นำหน้า ไม่ว่าง', o.bad.length === 0, o.bad);
  T('ไม่มีหมวดไหนเกิน 16 ปุ่ม และหมวดรวมของที่ยังไม่จัดไม่เกิน 10 ปุ่ม', Object.values(o.n).every(n => n > 0 && n <= 16) && o.n.etc <= 10, o.n);
  o = await P.ev("[mobLab('ปีนขึ้นภูเขา (Page Up)','PageUp'),mobLab('เมนูผู้ทดสอบ (GM)','F8'),mobLab('วิญญาณอุปกรณ์ ฝัง ถอด ล้าง และหลอมเศษหิน (Shift \\\\)','S+Backslash'),mobLab('ของใหม่ (Shift+Q)','zz'),mobLab('ทะลวงขั้น (สำเร็จ 30 เปอร์เซ็นต์)','zz'),mobLab('\\u2B06 เดินไปข้างหน้า','zz'),mobLab('(F7)','zz')]");
  T('ตัวตัดชื่อปุ่มคีย์บอร์ด ตัดเฉพาะวงเล็บที่เป็นชื่อปุ่ม ป้ายที่เหลือว่างใช้ชื่อเดิม', o.join('|') === 'ปีนขึ้นภูเขา|เมนูผู้ทดสอบ (GM)|วิญญาณอุปกรณ์ ฝัง ถอด ล้าง และหลอมเศษหิน|ของใหม่|ทะลวงขั้น (สำเร็จ 30 เปอร์เซ็นต์)|เดินไปข้างหน้า|(F7)', o);

  // ---------- 3) เดิน: แตะทีละก้าว ปุ่มไม่ถูกสร้างใหม่ กดค้างเดินต่อเนื่อง ----------
  await P.tp(277, 296); await P.ev("(S.f=0,walk=false,goal=null,render(),renderMob(),1)"); await sleep(300);
  await pg.evaluate(() => { document.querySelector('#mobmain [data-f="mv:ArrowUp"]').__keep = 1; document.querySelector('#mobmain [data-f="mv:ArrowUp"]').focus() });
  s = await P.st(); for (let i = 0; i < 3; i++) await tapF('mv:ArrowUp'); let s2 = await P.st();
  T('แตะเดินหน้า 3 ครั้ง เดิน 3 ก้าว', s2.y === s.y - 3 && s2.x === s.x, [s.x, s.y, s2.x, s2.y]);
  T('ระหว่างเดิน ปุ่มเดินเป็นปุ่มเดิม จุดอ่านไม่หลุด', await pg.evaluate(() => { const b = document.querySelector('#mobmain [data-f="mv:ArrowUp"]'); return b.__keep === 1 && document.activeElement === b }));
  await tapF('mv:KeyE'); T('แตะหันขวา ทิศเปลี่ยน', (await P.ev('S.f')) !== 0, await P.ev('S.f')); await P.ev('(S.f=0,1)');
  const pev = (f, ty) => pg.evaluate(([f, ty]) => { const b = document.querySelector('#mobmain [data-f="' + f + '"]'); b.dispatchEvent(new PointerEvent(ty, { bubbles: true, button: 0, pointerType: 'touch' })); return 1 }, [f, ty]);
  s = await P.st(); await pev('mv:ArrowUp', 'pointerdown'); await sleep(350); let sm = await P.st(); await sleep(1250); await pev('mv:ArrowUp', 'pointerup'); await pg.evaluate(() => document.querySelector('#mobmain [data-f="mv:ArrowUp"]').click()); await sleep(200); s2 = await P.st();
  T('กดค้างยังไม่ถึง 0.45 วินาที ยังไม่เดิน', sm.y === s.y, [s.y, sm.y]);
  T('กดค้าง 1.6 วินาที เดินต่อเนื่อง 4 ถึง 9 ก้าว และการแตะที่ตามมากับการปล่อยไม่เดินซ้ำ', s.y - s2.y >= 4 && s.y - s2.y <= 9, s.y - s2.y);
  await sleep(500); s = await P.st(); await sleep(600); s2 = await P.st(); T('ปล่อยแล้วหยุดเดิน', s2.y === s.y && (await P.ev('MOBH.iv')) === 0 && (await P.ev('MOBH.t')) === 0, [s.y, s2.y]);
  await sleep(300); s = await P.st(); await tapF('mv:ArrowUp'); s2 = await P.st(); T('หลังกดค้าง แตะครั้งเดียวเดินหนึ่งก้าวตามปกติ', s.y - s2.y === 1, s.y - s2.y);
  await P.tp(277, 296); s = await P.st(); await pev('mv:ArrowUp', 'pointerdown'); await sleep(900); await P.ev("(A.inv(),1)"); await sleep(500); s2 = await P.st(); await sleep(700); let s3 = await P.st();
  T('กดค้างอยู่แล้วเมนูเปิด หยุดเดินเอง', s2.mode === 'menu' && s3.y === s2.y && (await P.ev('MOBH.iv')) === 0, [s.y, s2.y, s3.y]);
  await pev('mv:ArrowUp', 'pointerup').catch(() => 0); await P.ev("(mode='play',mn=null,render(),renderMob(),1)"); await waitKind('home');
  // กดค้างแล้วเลื่อนนิ้วออก (ไม่มีเหตุการณ์แตะตามมา) การแตะปุ่มอื่นทีหลังต้องไม่ถูกกลืน
  await P.tp(277, 296); await pev('mv:ArrowUp', 'pointerdown'); await sleep(900); await pev('mv:ArrowUp', 'pointerleave'); await sleep(800); t0 = await P.mark(); await tapF('q:KeyA'); let sy = await P.says(t0);
  T('กดค้างแล้วเลื่อนนิ้วออก การแตะปุ่มอื่นทีหลังทำงานปกติ', sy.length > 0, sy);

  // ---------- 4) หมวด และจุดอ่านตอนเปิดปิด ----------
  await tapF('g:me'); await waitKind('grp:me'); L = await mmL(); f = await foc();
  T('เปิดหมวด: หัวข้อ ปุ่มกลับ ปุ่มของหมวด ปุ่มกลับ', L[0][2] === 'hdr' && /^หมวด ตัวละครและกระเป๋า \d+ ปุ่ม$/.test(L[0][1]) && L[1][1] === 'กลับหน้าหลัก' && L[2][1] === 'กระเป๋า' && L[3][1] === 'กินยา ฟื้นเลือดและปราณ' && L[L.length - 1][1] === 'กลับหน้าหลัก', L.slice(0, 5));
  T('เปิดหมวด: จุดอ่านอยู่ที่หัวข้อหมวด', f && f[2] === 'hdr' && f[4] === 'heading', f);
  await tapF('c:KeyI'); await waitKind('menu'); L = await mmL(); f = await foc();
  T('เปิดกระเป๋าจากหมวด: จุดอ่านไปที่ชื่อเมนู', L[0][1] === 'กระเป๋า' && f && f[2] === 'hdr' && f[3] === 'กระเป๋า', [L[0], f]);
  T('เมนูยาวเกิน 8 รายการ มีปุ่มปิดทั้งต้นและท้าย', L[1][1] === 'ปิดเมนูนี้' && L[L.length - 1][1] === 'ปิดเมนูนี้' && L.length > 11, [L.length, L[L.length - 1]]);
  T('ปุ่มในเมนูไม่มีสัญลักษณ์กากบาทหรือลูกศรนำหน้า', !L.some(x => /^[✖↩◀]/.test(x[1])), L.filter(x => /^[✖↩◀]/.test(x[1])));
  // เลือกของที่ทิ้งได้ เข้าหน้าเลือกการกระทำ แล้วกลับรายการ จุดอ่านกลับมาที่ของชิ้นเดิม
  const ii = L.findIndex(x => /^โอสถสมานแผล/.test(x[1])); await pg.evaluate(i => document.querySelectorAll('#mobmain > *')[i].click(), ii); await waitKind('menu:sel'); L = await mmL(); f = await foc();
  T('เลือกของในกระเป๋า: หน้าเลือกการกระทำ จุดอ่านอยู่ที่บรรทัด เลือก', (await kind()) === 'menu:sel' && f && f[2] === 'sel' && /^เลือก: โอสถสมานแผล/.test(f[3]) && L.some(x => /^ใช้หรือกิน/.test(x[1])) && L.some(x => /^ทิ้ง/.test(x[1])), [f, L.map(x => x[1].slice(0, 30))]);
  await tap(/^กลับไปรายการ$/); await waitKind('menu'); f = await foc(); L = await mmL();
  T('กลับไปรายการ: จุดอ่านกลับมาที่ของชิ้นเดิม', f && /^โอสถสมานแผล/.test(f[3]) && L.findIndex(x => /^โอสถสมานแผล/.test(x[1])) === ii, [f, ii]);
  await tap(/^ปิดเมนูนี้$/); await waitKind('grp:me'); f = await foc();
  T('ปิดเมนู: กลับมาที่หมวดเดิม จุดอ่านอยู่ที่ปุ่มกระเป๋าที่กดเปิด', (await kind()) === 'grp:me' && f && f[2] === 'c:KeyI', f);
  await tap(/^กลับหน้าหลัก$/); await waitKind('home'); f = await foc();
  T('กลับหน้าหลัก: จุดอ่านอยู่ที่ปุ่มหมวดเดิม', f && f[2] === 'g:me', f);
  await tapF('q:KeyI'); await waitKind('menu'); await tap(/^ปิดเมนูนี้$/); await waitKind('home'); f = await foc();
  T('เปิดกระเป๋าจากปุ่มด่วนแล้วปิด: จุดอ่านกลับมาที่ปุ่มด่วนกระเป๋า', f && f[2] === 'q:KeyI', f);
  await tapF('q:KeyM'); await waitKind('menu'); L = await mmL(); f = await foc();
  T('แผนที่และจุดหมาย: เปิดเป็นเมนู จุดอ่านอยู่ที่หัวข้อ มีปุ่มปิดท้ายรายการ', /^แผนที่และจุดเชื่อมโยง/.test(L[0][1]) && f && f[2] === 'hdr' && L[L.length - 1][1] === 'ปิดเมนูนี้', [L[0], f]);
  await tap(/^ปิดเมนูนี้$/); await waitKind('home');
  // หมวดทักษะ
  await tapF('g:sk'); await waitKind('grp:sk'); L = await mmL();
  T('หมวดต่อสู้และทักษะ: ทักษะที่ติดตั้งอยู่ก่อน แล้วคำสั่งต่อสู้', /^ทักษะ 1: /.test(L[2][1]) && L.some(x => x[1] === 'ใช้ทักษะอัตโนมัติ เปิด/ปิด') && L.some(x => x[1] === 'ติดตามอสูรที่ใกล้ที่สุด'), L.map(x => x[1].slice(0, 28)));
  await tap(/^กลับหน้าหลัก$/); await waitKind('home');

  // ---------- 5) ข้อความล่าสุด ฟังซ้ำ ----------
  await P.ev("(say('ทดสอบข้อความหนึ่ง',1),1)"); await sleep(400);
  T('บรรทัดข้อความล่าสุดแสดงข้อความใหม่', (await pg.evaluate(() => document.getElementById('moblast').textContent)) === 'ข้อความล่าสุด: ทดสอบข้อความหนึ่ง');
  o = await pg.evaluate(() => document.getElementById('logall').children.length); t0 = await P.mark(); await sleep(50); await pg.evaluate(() => document.getElementById('moblast').click()); await sleep(300);
  let spk = await P.ev(`window.__SPK.filter(x=>x[0]>=${t0}).map(x=>[x[1],x[2]])`);
  T('แตะข้อความล่าสุด: ช่องอ่านด่วนพูดข้อความเดิมซ้ำ', spk.some(x => x[0] === 'A' && x[1] === 'ทดสอบข้อความหนึ่ง'), spk);
  T('ฟังซ้ำแล้วไม่ลงบันทึกซ้ำ', (await pg.evaluate(() => document.getElementById('logall').children.length)) === o, o);
  await P.ev("(say('ก'.repeat(300)+'จบ',1),1)"); await sleep(400); o = await pg.evaluate(() => document.getElementById('moblast').textContent);
  T('ข้อความยาวมาก บรรทัดข้อความล่าสุดแสดงแค่ต้นข้อความ', o.length < 300 && /\(ข้อความยาว แตะเพื่อฟังทั้งหมด\)$/.test(o), o.length);
  t0 = await P.mark(); await sleep(50); await pg.evaluate(() => document.getElementById('moblast').click()); await sleep(300); spk = await P.ev(`window.__SPK.filter(x=>x[0]>=${t0}).map(x=>[x[1],x[2].length,x[2].slice(-3)])`);
  T('แตะข้อความยาว: ได้ฟังทั้งข้อความ', spk.some(x => x[0] === 'A' && x[1] === 302 && x[2] === 'กจบ'), spk);

  // ---------- 6) ข้อความย้อนหลัง ----------
  await tapF('lg'); await waitKind('log'); L = await mmL(); f = await foc(); W = await sw();
  o = await pg.evaluate(() => { const LA = document.getElementById('logall'); return [LA.hidden, LA.style.height, document.getElementById('mobctx').hidden, document.getElementById('moblast').hidden, LA.children.length, LA.lastElementChild.textContent] });
  T('เปิดข้อความย้อนหลัง: กล่องบันทึกแสดง สูง 60vh ปุ่มตามสถานการณ์และข้อความล่าสุดถูกซ่อน', o[0] === false && o[1] === '60vh' && o[2] === true && o[3] === true && o[4] > 100, o);
  T('เปิดข้อความย้อนหลัง: หัวข้อบอกจำนวนและวิธีอ่าน มีปุ่มปิด', L.length === 2 && L[0][2] === 'hdr' && new RegExp('^ข้อความย้อนหลัง ' + o[4] + ' ข้อความ').test(L[0][1]) && /ปัดย้อนกลับ/.test(L[0][1]) && L[1][2] === 'lgx' && /^ปิดข้อความย้อนหลัง/.test(L[1][1]), L);
  T('เปิดข้อความย้อนหลัง: จุดอ่านอยู่ที่หัวข้อ', f && f[2] === 'hdr' && /^ข้อความย้อนหลัง/.test(f[3]), f);
  const hi = W.findIndex(x => x[0] === 'mobmain' && x[3] === 'hdr');
  T('ปัดย้อนกลับจากหัวข้อ เจอข้อความใหม่สุดทันที ปัดไปข้างหน้าเจอปุ่มปิด', hi > 0 && W[hi - 1][0] === 'logall' && o[5].indexOf(W[hi - 1][2].slice(0, 40)) === 0 && W[hi + 1][3] === 'lgx', [W[hi - 1], W[hi], W[hi + 1]]);
  T('ระหว่างเปิดข้อความย้อนหลัง ตัวตรวจไม่ฟ้อง', (await bad()).length === 0, await bad());
  await tapF('lgx'); await waitKind('home'); f = await foc(); sy = await P.says(await P.ev('Date.now()-600'));
  T('ปิดข้อความย้อนหลัง: กล่องบันทึกซ่อน จุดอ่านกลับมาที่ปุ่มข้อความย้อนหลัง มีคำบอก', (await pg.evaluate(() => document.getElementById('logall').hidden)) === true && f && f[2] === 'lg' && sy.includes('ปิดข้อความย้อนหลัง'), [f, sy]);
  await P.ev("(A.logRead(),render(),renderMob(),1)"); await waitKind('log'); T('คำสั่งอ่านบันทึกข้อความ (ปุ่มในหมวดข้อความ) เปิดหน้าข้อความย้อนหลัง', (await kind()) === 'log' && (await P.ev('mobLog')) === true);
  await P.ev("(A.inv(),1)"); await waitKind('menu'); await sleep(200);
  T('เปิดเมนูระหว่างอ่านข้อความย้อนหลัง หน้าข้อความปิดเอง', (await P.ev('mobLog')) === false && (await pg.evaluate(() => document.getElementById('logall').hidden)) === true && (await kind()) === 'menu');
  t0 = await P.mark(); await P.ev("(mobLogSet(true),1)"); sy = await P.says(t0); T('เปิดข้อความย้อนหลังตอนเมนูเปิดอยู่ ไม่เปิด และบอกเหตุผล', (await P.ev('mobLog')) === false && sy.some(x => /ปิดเมนูที่เปิดอยู่ก่อน/.test(x)), sy);
  await P.ev("(mode='play',mn=null,render(),renderMob(),1)"); await waitKind('grp:me').catch(() => 0); await P.ev("(mobGrp=null,mobSig='',renderMob(),1)"); await waitKind('home');
  // แสดงกล่องข้อความตลอดแบบเดิม
  await tapF('g:msg'); await waitKind('grp:msg'); L = await mmL();
  T('หมวดข้อความและประกาศ: มีปุ่มสลับกล่องข้อความอยู่ก่อนปุ่มกลับตัวท้าย', L[L.length - 2][2] === 'alw' && /ตอนนี้ซ่อนอยู่/.test(L[L.length - 2][1]) && L.some(x => x[1] === 'อ่านข้อความเก่า') && L.some(x => x[1] === 'ข้อความย้อนหลัง เปิดอ่านทีละข้อความ'), L.map(x => x[1].slice(0, 40)));
  t0 = await P.mark(); await tapF('alw'); await sleep(300); L = await mmL(); sy = await P.says(t0);
  T('สลับเป็นแสดงตลอด: กล่องบันทึกขึ้นบนหน้าจอ ป้ายปุ่มเปลี่ยน จำไว้ในเครื่อง', (await pg.evaluate(() => document.getElementById('logall').hidden)) === false && /ตอนนี้แสดงตลอด/.test(L[L.length - 2][1]) && (await pg.evaluate(() => localStorage.getItem('ipo_moblog203'))) === '1' && sy.some(x => /แบบเดิม/.test(x)), [L[L.length - 2], sy]);
  T('แสดงตลอด: ตัวตรวจไม่ฟ้อง', (await bad()).length === 0, await bad());
  await P.ev('(save(),1)'); await sleep(1500); await P.reload(); wrap(P); await sleep(1500);
  T('เข้าเกมใหม่ ค่าที่เลือกยังอยู่ กล่องบันทึกแสดง', (await P.ev('mobAlways')) === true && (await pg.evaluate(() => document.getElementById('logall').hidden)) === false);
  await tapF('g:msg'); await waitKind('grp:msg'); await tapF('alw'); await sleep(300);
  T('สลับกลับเป็นซ่อน', (await P.ev('mobAlways')) === false && (await pg.evaluate(() => document.getElementById('logall').hidden)) === true && (await pg.evaluate(() => localStorage.getItem('ipo_moblog203'))) === '0');
  await tap(/^กลับหน้าหลัก$/); await waitKind('home');

  // ---------- 7) ยืนยัน และช่องพิมพ์ ----------
  await P.ev("(window.__cf=0,conf('ทดสอบยืนยันทิ้งของ',v=>{window.__cf=v===false?2:1}),render(),renderMob(),1)"); await waitKind('confirm'); L = await mmL(); f = await foc();
  T('ถามยืนยัน: คำถามขึ้นเป็นหัวข้อ มีปุ่มยืนยันและยกเลิก จุดอ่านอยู่ที่หัวข้อ', L.length === 3 && L[0][2] === 'hdr' && /^ทดสอบยืนยันทิ้งของ เลือก ยืนยัน หรือ ยกเลิก$/.test(L[0][1]) && L[1][1] === 'ยืนยัน' && L[2][1] === 'ยกเลิก' && f && f[2] === 'hdr', [L, f]);
  await tap(/^ยืนยัน$/); await sleep(300); T('แตะยืนยัน: คำสั่งทำงาน กลับหน้าเล่น', (await P.ev('window.__cf')) === 1 && (await P.ev('mode')) === 'play', await P.ev('[window.__cf,mode]'));
  await P.ev("(mode='play',mn=null,window.__as=null,ask('พิมพ์ชื่อทดสอบ',v=>{window.__as=v;mode='play'}),render(),renderMob(),1)"); await waitKind('input'); L = await mmL(); f = await foc();
  o = await pg.evaluate(() => [document.getElementById('in').hidden, document.getElementById('moblast').hidden, document.getElementById('in').getAttribute('aria-label')]);
  T('ช่องพิมพ์ข้อความ: ช่องขึ้น จุดพิมพ์อยู่ในช่อง ข้อความล่าสุดถูกซ่อน มีปุ่มส่งและยกเลิกถัดจากช่อง', o[0] === false && o[1] === true && o[2] === 'พิมพ์ชื่อทดสอบ' && f && f[1] === 'in' && L.length === 2 && L[0][1] === 'ส่งข้อความ' && L[1][1] === 'ยกเลิก', [o, f, L]);
  await pg.fill('#in', 'คำตอบมือถือ'); await tap(/^ส่งข้อความ$/); await sleep(400);
  T('แตะส่งข้อความ: ได้ค่าที่พิมพ์ ข้อความล่าสุดกลับมา', (await P.ev('window.__as')) === 'คำตอบมือถือ' && (await pg.evaluate(() => document.getElementById('moblast').hidden)) === false, await P.ev('window.__as'));
  await P.ev("(mode='play',mn=null,render(),renderMob(),1)"); await waitKind('home');

  // ---------- 8) ปุ่มตามสถานการณ์ตอนอยู่ข้างอสูร ----------
  const m0 = await P.ev("(()=>{const m=MS.find(m=>!m.dead&&m.z==='re');return m?[m.x,m.y]:null})()");
  if (m0) { await P.ev(`(tele(${m0[0] + 1},${m0[1]},'t'),1)`); await sleep(1600); o = await pg.evaluate(() => [...document.querySelectorAll('#mobctx > *')].map(e => e.textContent)); W = await sw();
    T('ข้างอสูร: ปุ่มตามสถานการณ์ขึ้นระหว่างข้อความล่าสุดกับปุ่มเดิน', o.some(x => /^ติดตาม /.test(x)) && o.some(x => /^ใช้ /.test(x)) && W.findIndex(x => x[0] === 'mobctx') === 3 && W.findIndex(x => x[2] === 'เดินหน้า') > 3, [o, W.slice(2, 5)]);
    await P.tp(277, 296); await sleep(2600) } else T('ข้างอสูร: หาอสูรในทุ่งกระต่ายไม่เจอ', false);

  // ---------- 9) ตัวตรวจ และฉีดความผิดพลาด ----------
  await P.ev("(mode='play',mn=null,mobGrp=null,mobSig='',render(),renderMob(),1)"); await waitKind('home'); await sleep(800);
  let c = await P.chk(), c2, fx; T('ตัวตรวจ CHK ทั้งเกมสะอาดหลังเล่นบนโทรศัพท์', c.length === 0, c);
  let d = await P.dgh(); T('ตัวตรวจตอนเริ่มไม่ฟ้องเรื่องรอบ 203 และไม่ฟ้องว่าข่าวไม่มีคู่มือ', !d.some(x => /รอบ 203|คู่มือของใหม่/.test(x)), d.filter(x => /รอบ 203|คู่มือของใหม่/.test(x)));
  const INJ = [
    ['ลบบรรทัดข้อความล่าสุด', "document.getElementById('moblast').remove()", /บรรทัดข้อความล่าสุดหาย/],
    ['ย้ายบรรทัดข้อความล่าสุดไปท้าย', "document.getElementById('mob').appendChild(document.getElementById('moblast'))", /บรรทัดข้อความล่าสุดหายหรืออยู่ผิดที่/],
    ['เปิดกล่องข้อความเดิมให้ตัวอ่านหน้าจอเห็น', "document.getElementById('log').removeAttribute('aria-hidden')", /กล่องข้อความเดิมยังขวางทางปัด/],
    ['กล่องบันทึกโผล่ทั้งที่ตั้งให้ซ่อน', "document.getElementById('logall').hidden=false", /กล่องข้อความย้อนหลังแสดงไม่ตรง/],
    ['บรรทัดข้อความล่าสุดถูกซ่อน', "document.getElementById('moblast').hidden=true", /บรรทัดข้อความล่าสุดซ่อนหรือแสดงไม่ตรง/],
    ['หมวดข้อความหาย', "MOBG.splice(MOBG.findIndex(g=>g[0]==='msg'),1)", /ไม่มีหมวด msg/],
    ['หมวดซ้ำ', "MOBG.push(['me','ซ้ำ',['KeyI']])", /หมวดของเมนูโทรศัพท์ซ้ำกัน/],
    ['ปุ่มอยู่สองหมวด', "MOBG.find(g=>g[0]==='set')[2].push('KeyM')", /ปุ่ม KeyM อยู่สองหมวด/],
    ['หมวดรับของที่ยังไม่จัดกลายเป็นรายการ', "(MOBG.find(g=>g[0]==='etc')[2]=[])", /หมวดรับปุ่มที่ยังไม่ได้จัดหมวดหนึ่งหมวดพอดี|ไม่มีปุ่มในเมนูโทรศัพท์/],
    ['รายการของหมวดเสีย', "(MOBG.find(g=>g[0]==='map')[2]='x')", /ผิดรูปแบบ|พัง/],
    ['ชื่อหมวดว่าง', "(MOBG.find(g=>g[0]==='chat')[1]='')", /ผิดรูปแบบ/],
    ['ชนิดหน้าจอเสีย', "(mobKind='zzz')", /ชนิดหน้าจอของเมนูโทรศัพท์ผิด/],
    ['สถานะหน้าข้อความย้อนหลังเสีย', "(mobLog=5)", /สถานะของเมนูโทรศัพท์ผิดรูปแบบ/],
    ['คำถามยืนยันเสีย', "(confT=7)", /คำถามยืนยันของเมนูโทรศัพท์ผิดรูปแบบ/],
    ['ตัวนับกดค้างเสีย', "(MOBH.cap=NaN)", /ตัวนับการกดค้างปุ่มเดินเสีย/],
    ['กดค้างเกินเพดาน', "(MOBH.cap=999,MOBH.iv=setInterval(()=>{},60000))", /การกดค้างปุ่มเดินเกินเพดาน/],
    ['คู่มือละเอียดของข่าวหาย', "delete window.__GOPEN.r203", /คู่มือละเอียดของข่าวรอบ 203 หาย/],
    ['คู่มือ U หาย', "window.__GDX.splice(window.__GDX.findIndex(x=>x[0]==='เมนูโทรศัพท์แบบใหม่ รอบ 203'),1)", /คู่มือเมนูโทรศัพท์หาย/],
  ];
  for (const [nm, code, re] of INJ) {
    // ฉีด ตรวจ ซ่อม ตรวจซ้ำ ในคำสั่งเดียว ไม่ให้ตัวจับเวลาของเกม (ซึ่งซ่อมหน้าจอเองทุก 0.7 วินาที) แทรกกลาง ผลจึงไม่ขึ้นกับจังหวะ
    const r = await P.ev(`(()=>{${code};const c1=window.__MOB203.bad(false);const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});const c2=window.__MOB203.bad(false);return [c1,fx.map(x=>x[0]),c2]})()`);
    T('ฉีดความผิดพลาด: ' + nm + ' ตัวตรวจจับได้ ตัวซ่อมซ่อมได้', Array.isArray(r) && r[0].some(x => re.test(x)) && r[2].length === 0 && r[1].some(x => /^m203/.test(x)), r);
  }
  o = await P.ev("MOBG.map(g=>[g[0],g[1],g[2]&&g[2].length])"); T('หลังซ่อม หมวดครบ 8 หมวด ชื่อและจำนวนปุ่มถูกต้อง', o.length === 8 && o.find(g => g[0] === 'msg')[2] === 9 && o.find(g => g[0] === 'chat')[1] === 'พูดคุยและผู้เล่น' && o.find(g => g[0] === 'map')[2] === 14 /* รอบ 206: หมวดแผนที่และเดินทางเพิ่มปุ่มนาฬิกา (Shift เท่ากับ) */ && o.find(g => g[0] === 'etc')[2] === null, o);
  const inj = code => P.ev(`(()=>{${code};const c1=window.__MOB203.bad(false);const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){}});const c2=window.__MOB203.bad(false);return [c1,fx.map(x=>x[0]),c2]})()`);
  let r = await inj("mobLog=true;mode='menu';mn={t:'ทดสอบ',items:[{t:'ก'}],i:0};mobMode='menu'");
  T('ฉีดความผิดพลาด: หน้าข้อความย้อนหลังค้างตอนเปิดเมนู จับได้ ซ่อมได้', r[0].some(x => /หน้าข้อความย้อนหลังค้างตอนเปิดเมนู/.test(x)) && r[1].includes('m203b') && (await P.ev('mobLog')) === false && r[2].length === 0, r);
  r = await inj("MOBH.iv=setInterval(()=>{},60000)");
  T('ฉีดความผิดพลาด: กดค้างยังทำงานตอนเปิดเมนู จับได้ ซ่อมได้', r[0].some(x => /กดค้างปุ่มเดินยังทำงานตอนไม่ได้อยู่หน้าเล่น/.test(x)) && r[1].includes('m203i') && (await P.ev('MOBH.iv')) === 0 && r[2].length === 0, r);
  // ซ่อมเองโดยไม่ต้องรอตัวซ่อม: ตัวจับเวลา 0.7 วินาทีของเมนูโทรศัพท์จัดบรรทัดข้อความล่าสุดและกล่องข้อความใหม่เอง
  await P.ev("(mode='play',mn=null,render(),renderMob(),1)"); await waitKind('home'); await P.ev("(document.getElementById('moblast').remove(),document.getElementById('log').removeAttribute('aria-hidden'),document.getElementById('logall').hidden=false,1)"); await sleep(1600);
  T('บรรทัดข้อความล่าสุดถูกลบ กล่องข้อความโผล่ กลับมาถูกต้องเองภายใน 1.6 วินาที', await pg.evaluate(() => { const m = document.getElementById('mob'), t = document.getElementById('moblast'); return !!t && m.firstElementChild === t && document.getElementById('log').getAttribute('aria-hidden') === 'true' && document.getElementById('logall').hidden === true }));
  await sleep(900); c = await P.chk(); T('หลังฉีดและซ่อมครบ CHK ทั้งเกมสะอาด', c.length === 0, c); W = await sw();
  T('หลังฉีดและซ่อมครบ หน้าหลักกลับมาเหมือนเดิม', W.length === n0 && W[2][0] === 'moblast' && W[3][2] === 'เดินหน้า', [n0, W.length]);

  // ---------- 10) ข่าวและคู่มือ ----------
  o = await P.ev("(()=>{const n=NEWS.find(n=>n&&n.gd==='r203');return n?[n.h,n.b.length,n.d,typeof window.__GOPEN.r203,n.b.every(t=>typeof t==='string'&&t&&!/undefined|นิยาย/.test(t))]:null})()");
  T('ข่าว F5 ของรอบ 203 มีแล้ว พร้อมคู่มือละเอียด', o && /รอบ 203$/.test(o[0]) && o[1] >= 10 && o[2] === '2026-12-05' && o[3] === 'function' && o[4] === true, o);
  await P.ev("(window.__GOPEN.r203(),render(),renderMob(),1)"); await waitKind('menu'); s = await P.st();
  T('คู่มือละเอียดเปิดเป็นเมนู อ่านได้ทุกบรรทัด มีทางกลับ', s.mode === 'menu' && /^คู่มือ เมนูโทรศัพท์แบบใหม่/.test(s.t) && s.items.length >= 11 && s.items[s.items.length - 1] === 'กลับคู่มือเกม' && s.items.every(x => typeof x === 'string' && x && !/undefined|NaN/.test(x)), s.items && s.items.length);
  await P.ev("(mode='play',mn=null,render(),renderMob(),1)"); await waitKind('home');
  T('คู่มือ U มีหัวข้อเมนูโทรศัพท์แบบใหม่', await P.ev("Array.isArray(window.__GDX)&&window.__GDX.some(x=>x[0]==='เมนูโทรศัพท์แบบใหม่ รอบ 203'&&x[1].length>=10)"));

  // ---------- 11) คอมพิวเตอร์ไม่เปลี่ยน ----------
  const D = wrap(await H.client('ทดสอบคอม', 'pc203@test.x', { world: 1 })); await D.focus(); for (let i = 0; i < 40; i++) { s = await D.st(); if (s.rj === 'world') break; await sleep(500) } await D.press('esc', 400);
  o = await D.page.evaluate(() => { const L0 = document.getElementById('log'), LA = document.getElementById('logall'); return [!!document.getElementById('moblast'), L0.getAttribute('aria-hidden'), LA.hidden, document.getElementById('pad').hidden, document.getElementById('mob').hidden, document.getElementById('app').getAttribute('role'), document.getElementById('app').contains(LA)] });
  T('คอมพิวเตอร์: ไม่มีบรรทัดข้อความล่าสุด กล่องข้อความเดิมไม่ถูกซ่อน กล่องบันทึกแสดงอยู่นอกส่วนเกมเหมือนเดิม แผงปุ่มสัมผัสเหมือนเดิม', (await D.ev('isMob')) === false && o[0] === false && o[1] === null && o[2] === false && o[3] === false && o[4] === true && o[5] === 'application' && o[6] === false, o);
  await D.page.keyboard.press('Quote'); await sleep(300); T('คอมพิวเตอร์: ปุ่มอัญประกาศเข้าอ่านบันทึกแบบเลื่อนเหมือนเดิม', (await D.ev('window.__LR161.on')) === true && (await D.ev('mobLog')) === false && (await D.page.evaluate(() => document.getElementById('logall').contains(document.activeElement))));
  await D.page.keyboard.press('Escape'); await sleep(300); await D.focus();
  await D.ev("(window.__cf=0,conf('ทดสอบคอม',()=>{window.__cf=1}),1)"); await D.press('enter', 300); T('คอมพิวเตอร์: ถามยืนยันแล้วกด Enter ทำงานเหมือนเดิม', (await D.ev('window.__cf')) === 1 && (await D.ev('mode')) === 'play');
  s = await D.st(); await D.press('up'); await D.press('up'); s2 = await D.st(); T('คอมพิวเตอร์: ลูกศรเดินได้เหมือนเดิม', s2.y === s.y - 2, [s.y, s2.y]);
  await sleep(4500); c = await D.chk(); T('คอมพิวเตอร์: CHK สะอาด', c.length === 0, c);
  T('ไม่มีข้อผิดพลาดในคอนโซล ทั้งโทรศัพท์และคอมพิวเตอร์', P.errs().length === 0 && D.errs().length === 0, [P.errs().slice(0, 4), D.errs().slice(0, 4)]);
  T('ไม่มีบั๊กที่ระบบรอบ 203 บันทึกเองระหว่างเล่นปกติ (นับเฉพาะก่อนฉีด)', (await D.ev('window.__MOB203.err')) === 0, await D.ev('[window.__MOB203.err,window.__MOB203.last]'));
  const b = done('เมนูโทรศัพท์แบบใหม่ รอบ 203'); await H.close(); process.exit(b ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
