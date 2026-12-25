// รอบ 250: กระเป๋าไม่มีหน้าแรกแบบเมนูหมวดแล้ว (กด Esc ในรายการของ = ปิดกระเป๋า) ปุ่ม Tab วนครบทุกจุด ปุ่มหมวดบนโทรศัพท์ และโลกปัจจุบันเรียกผู้เล่นว่า คุณ
// ใช้: node tools/tests-r209/r250/t_bag250.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) กดปุ่มจริง I Esc Tab Shift+Tab Enter พิมพ์ค้นหา
// ก โลกปัจจุบัน / ข คำในโลกปัจจุบัน / ค โลกผู้ฝึกตน / ง ข่าว คู่มือ ตัวกันทั้งระบบ
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, playMode, tx, rules, chk, badSay, sleep } = require('../r218/lib218');
const fs = require('fs'), path = require('path'), acorn = require('/opt/npm-tools/node_modules/acorn');
// ตัวหาสรรพนาม เจ้า ในสตริงของโลกปัจจุบัน (กฎเดียวกับตัวแปลงของรอบ 250 คำที่ขึ้นต้นด้วย เจ้า แต่ไม่ใช่การเรียกผู้เล่น ไม่นับ)
const AFTER = ['ของ', 'พรหม', 'พระยา', 'สามพระยา', 'อ้ายพระยา', 'ยี่พระยา', 'หน้าที่', 'สำนัก', 'อาวาส', 'ฟ้า', 'แม่', 'ภาพ', 'มือ', 'นาย', 'บ่าว', 'สาว', 'ชาย', 'หญิง', 'ถิ่น', 'เมือง', 'คุณ', 'ประจำ', 'ไหน', 'เก่า', 'อื่น', 'ตัว', 'พ่อ', 'ขุน', 'เล่ห์', 'ระเบียบ', 'ชู้', 'บ้าน', 'ทุกข์', 'กรม', 'คณะ', 'ภาษี', 'แห่ง', 'การ', 'จอม', 'หล่อน', 'นี้', 'นั้น', 'ใหญ่', 'เดียว'];
const BEFORE = ['พระ', 'ศาล', 'องค์', 'กี้'], KEEPV = [/^'เจ้า'$/, /แทนคำว่า เจ้า /];
const youLeft = () => { const o = [], dir = path.join(__dirname, '../../../src/modern');
  for (const d of fs.readdirSync(dir)) for (const f of fs.readdirSync(path.join(dir, d)).filter(x => x.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(dir, d, f), 'utf8');
    for (const tk of acorn.tokenizer(src, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true })) {
      if (tk.type.label !== 'string' && tk.type.label !== 'template') continue; const t = src.slice(tk.start, tk.end); if (!t.includes('เจ้า') || KEEPV.some(r => r.test(t))) continue;
      for (let j = t.indexOf('เจ้า'); j >= 0; j = t.indexOf('เจ้า', j + 4)) { const pre = t.slice(Math.max(0, j - 4), j), post = t.slice(j + 4, j + 14);
        if (BEFORE.some(b => pre.endsWith(b)) || AFTER.some(a => post.startsWith(a)) || (post.startsWith('ดัง') && !pre.endsWith('ของ'))) continue; o.push(f + ': ' + t.slice(Math.max(0, j - 12), j + 16)) } } }
  return o };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r250/t_bag250.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ทดสอบกระเป๋าสองห้าศูนย์', 'r250a@test.x']]); const A = X[0];
  const ALL = []; const hr = async (f, ms) => { const y = await hear(A, f, ms == null ? 350 : ms); y.forEach(t => ALL.push(t)); return y };
  const st = () => A.ev("({mode,t:mn?mn.t:null,i:mn?mn.i:null,bag:mn?mn.bag||0:0,back:!!(mn&&mn.back),mob:mn&&Array.isArray(mn.mobX)?mn.mobX.map(b=>b[0]):[],items:mn&&mn.items?mn.items.map(x=>x&&x.t):[]})");
  let y, m, m2, m3;
  // ---------- ก โลกปัจจุบัน ----------
  await tx(A, "d.bag={phone:1,wallet:1,water:2,rice:1,ctow:1,banana:2};d.cash=5000;d.hun=300;d.thi=300;d.ene=500"); await A.ev("(S.bg225={u:{}},1)"); await playMode(A);
  y = await hr(() => key(A, 'i', 500)); m = await st();
  T('ก1 กด I เจอของทั้งหมด 6 อย่างทันที ไม่มีปุ่มย้อนหน้าแรก มีปุ่มหมวดถัดไปและก่อนหน้าบนโทรศัพท์', m.mode === 'menu' && m.bag === 2 && m.t === 'กระเป๋า ของทั้งหมด' && m.items.length === 6 && !m.back && m.mob.length === 2 && /หมวดถัดไป/.test(m.mob[0]) && /หมวดก่อนหน้า/.test(m.mob[1]) && y.some(t => /^ของทั้งหมด 6 อย่าง /.test(t)), { m, y });
  y = await hr(() => key(A, 'Escape', 450)); m = await st();
  T('ก2 กด Esc ในรายการของ ปิดกระเป๋าเลย ไม่ไปหน้าเมนูเลือกหมวด', m.mode === 'play' && !y.some(t => /หน้าแรกของกระเป๋า/.test(t)) && y.some(t => /ปิดเมนู/.test(t)), { m, y });
  await key(A, 'i', 500); const seq = [];
  for (let k = 0; k < 7; k++) { await hr(() => key(A, 'Tab', 380)); seq.push((await st()).t) }
  T('ก3 กด Tab วนครบทุกจุดตามลำดับหน้าแรกเดิม หมวดที่มีของ ค้นหา เงิน แล้วกลับของทั้งหมด', seq.join('|') === 'กระเป๋า อาหาร|กระเป๋า เครื่องดื่ม|กระเป๋า ของใช้|กระเป๋า ของติดตัว|กระเป๋า ค้นหาของในกระเป๋า|กระเป๋า เงิน|กระเป๋า ของทั้งหมด', seq);
  y = await hr(() => key(A, 'Shift+Tab', 400)); m = await st(); const y2 = await hr(() => key(A, 'Enter', 400)); m2 = await st();
  T('ก4 Shift Tab จากของทั้งหมดไปหน้าเงิน บรรทัดเดียวคือเงินสด กด Enter ฟังเงิน กระเป๋ายังเปิดอยู่', m.t === 'กระเป๋า เงิน' && m.items.length === 1 && /^เงินสด/.test(m.items[0]) && y.some(t => /^เงิน เงินสด/.test(t)) && m2.bag === 2 && y2.some(t => /^เงินสด/.test(t)), { m, y, y2, m2 });
  await hr(() => key(A, 'Shift+Tab', 400)); m = await st(); y = await hr(() => key(A, 'Enter', 450)); const im = await A.ev('mode');
  await A.page.keyboard.type('น้ำ'); await sleep(200); y = y.concat(await hr(() => key(A, 'Enter', 500))); m2 = await st();
  T('ก5 จุดค้นหา กด Enter พิมพ์ชื่อบางส่วน ได้ผลค้นหาในกระเป๋า', m.t === 'กระเป๋า ค้นหาของในกระเป๋า' && im === 'input' && m2.t === 'กระเป๋า ผลค้นหา น้ำ' && m2.items.some(t => /^น้ำดื่ม/.test(t)), { m, im, m2, y });
  y = await hr(() => key(A, 'Tab', 400)); m = await st();
  T('ก6 Tab จากผลค้นหาไปจุดถัดจากค้นหา (เงิน)', m.t === 'กระเป๋า เงิน', { m, y });
  await hr(() => key(A, 'Shift+Tab', 400)); await key(A, 'Enter', 450); y = await hr(() => key(A, 'Enter', 500)); m = await st();
  T('ก7 ค้นหาแล้วไม่พิมพ์อะไร ยกเลิก กลับจุดค้นหา', m.t === 'กระเป๋า ค้นหาของในกระเป๋า' && y.some(t => /^ยกเลิกการค้นหา/.test(t)), { m, y });
  await key(A, 'Escape', 400); m = await st(); await key(A, 'i', 500); for (let k = 0; k < 3; k++) await key(A, 'Tab', 380); m2 = await st();/* รอบ 266: ของกินกด Enter กินเลย ไม่มีหน้าของชิ้น จึงทดสอบกับของใช้ที่ทำได้สองอย่าง */
  y = await hr(() => key(A, 'Enter', 450)); m3 = await st(); const y3 = await hr(() => key(A, 'Escape', 450)); const m4 = await st(); await key(A, 'Escape', 450); const m5 = await st();
  T('ก8 หน้าเมนูของชิ้นนั้น กด Esc กลับรายการของชิ้นเดิม กด Esc อีกครั้งปิดกระเป๋า', m.mode === 'play' && m2.t === 'กระเป๋า ของใช้' && m3.bag === 3 && m3.back && m3.items.includes('ฟังรายละเอียด') && m4.bag === 2 && m4.t === 'กระเป๋า ของใช้' && m4.items[m4.i] === m2.items[0] && y3.some(t => /^กลับของใช้ /.test(t)) && m5.mode === 'play', { m, m2, m3, m4, m5, y3 });
  await key(A, 'i', 500); await A.ev("(mn.mobX[0][1](),1)"); await sleep(300); m = await st(); await A.ev("(mn.mobX[1][1](),1)"); await sleep(300); m2 = await st(); await A.ev("(mn.mobX[1][1](),1)"); await sleep(300); m3 = await st();
  T('ก9 ปุ่มหมวดถัดไปและหมวดก่อนหน้าบนโทรศัพท์ทำงานเหมือน Tab และ Shift Tab', m.t === 'กระเป๋า อาหาร' && m2.t === 'กระเป๋า ของทั้งหมด' && m3.t === 'กระเป๋า เงิน', { m, m2, m3 });
  await playMode(A); await tx(A, "d.bag={}"); y = await hr(() => key(A, 'i', 500)); m = await st(); const yE = await hr(() => key(A, 'Escape', 400)); m2 = await st();
  T('ก10 กระเป๋าไม่มีของ เปิดแล้วเจอหน้าเงิน กด Esc ปิด', m.bag === 2 && m.t === 'กระเป๋า เงิน' && /^เงินสด/.test(m.items[0]) && m2.mode === 'play', { m, y, m2, yE });
  // ---------- ก เมนู M แบ่งหมวด (คำสั่ง 22:30) ----------
  await playMode(A); y = await hr(() => key(A, 'm', 500)); m = await st();
  const cats = m.items.filter(t => / \d+ แห่ง$/.test(t)), allR = m.items.find(t => /^สถานที่ทั้งหมด \d+ แห่ง$/.test(t)) || '', nAll = +(/(\d+) แห่ง$/.exec(allR) || [0, 0])[1], sum = cats.filter(t => t !== allR).reduce((a, t) => a + +/(\d+) แห่ง$/.exec(t)[1], 0);
  T('ก11 กด M ในย่านรื่นรมย์ เจอหมวดสถานที่พร้อมจำนวน และบรรทัดสถานที่ทั้งหมด ทุกหมวดรวมกันครบทุกที่', m.mode === 'menu' && /^แผนที่ /.test(m.t) && cats.length >= 3 && nAll > 12 && sum === nAll, { t: m.t, items: m.items.slice(0, 12), nAll, sum });
  const ci = m.items.findIndex(t => t !== allR && / \d+ แห่ง$/.test(t)); await A.ev(`(mn.i=${ci},1)`); await key(A, 'Enter', 450); m2 = await st();
  y = await hr(() => key(A, 'Escape', 450)); m3 = await st(); await key(A, 'Escape', 400); const m6 = await st();
  T('ก12 Enter เข้าหมวด เห็นเฉพาะสถานที่ในหมวด กด Esc กลับหน้าหมวด กด Esc อีกครั้งปิดเมนู', /หมวด/.test(m2.t) && m2.back && m2.items.length === +/(\d+) แห่ง$/.exec(m.items[ci])[1] && m3.t === m.t && !m3.back && m6.mode === 'play', { m2: { t: m2.t, n: m2.items.length }, m3: m3.t, m6: m6.mode });
  await key(A, 'm', 500); await A.ev(`(mn.i=${ci},1)`); await key(A, 'Enter', 450); y = await hr(() => key(A, 'Enter', 500)); const wk = await A.ev('(()=>{const r={walk:!!walk,goal:goal&&goal.n||""};walk=false;goal=null;return r})()');
  T('ก13 เลือกสถานที่ในหมวด ล็อกเป้าแล้วเดินอัตโนมัติ', !!wk.goal && y.some(t => /^เดินไป/.test(t)), { wk, y });
  // ---------- ก ข้อความเบื้องหลังอ่านครบ และเสียงแชทไม่ถูกตัด (คำสั่ง 22:33) ----------
  await playMode(A); await sleep(3000); const rp = await A.ev("(()=>{const now=Date.now(),L=[];for(let i=1;i<=12;i++){const t='ทดสอบข้อความยาวลำดับที่ '+i+' มีรายละเอียดยาวเกินงบตัวอักษรเดิมแน่นอน';L.push({t,k:window.__SR.kind(t),at:now-1000,c:1})}window.__SR.set(L);window.__SR.flushBg(true);return window.__SR.RP.textContent})()");
  T('ก14 ข้อความเบื้องหลังหลายข้อความอ่านครบทุกข้อความต่อกัน ไม่บอกให้ไปอ่านในบันทึก (รอบ 262 ผู้บงการสั่งห้ามพูดของเก่า ข้อความที่สดยังอ่านครบ ข้อความที่เก่าเกินอายุไม่พูด ตรวจใน r262/t_r262.js)', [...Array(12)].every((_, i) => rp.includes('ลำดับที่ ' + (i + 1) + ' ')) && !/บันทึก|และอีก|ข้ามข้อความ/.test(rp), rp.slice(0, 300));
  const AE = fs.readFileSync(path.join(__dirname, '../../../src/game/audio-engine.js'), 'utf8');
  T('ก15 เสียงใหม่ของหน้าจอไม่ตัดเสียงแชทที่กำลังดัง (ยกเว้นหน้าที่เสียงขึ้นต้นด้วย chat)', /if\(R\.bus==='ui'\)LIVE\.forEach\(x=>\{if\(x\.bus==='ui'&&!x\.fade&&!\/\^chat\//.test(AE), 0);
  // ---------- ข คำในโลกปัจจุบัน ----------
  await playMode(A); y = await hr(() => A.ev("(window.__MW.tell('กินข้าวอิ่มแล้ว'),1)"), 300);
  const TX = await A.ev("(()=>{const T=window.__MW.sys.act.TXT;return {first:T.first,arrive:T.arrive,fol:T.fol,back:T.back}})()");
  T('ข1 ข้อความโลกปัจจุบันเรียกผู้เล่นว่า คุณ ทั้งตัวเติมคำนำหน้าและข้อความมาถึง ส่วนข้อความกลับโลกผู้ฝึกตนคงคำเดิม', y.some(t => t === 'คุณกินข้าวอิ่มแล้ว') && /คุณ/.test(TX.first) && [TX.first, TX.arrive, TX.fol].every(t => typeof t === 'string' && t.length > 3 && !/เจ้า/.test(t)) && /^กลับถึงหมู่บ้านลำธารใสแล้ว/.test(TX.back), { y, TX });
  const left = youLeft();
  T('ข2 ไม่เหลือคำว่า เจ้า ที่ใช้เรียกผู้เล่นในข้อความของโลกปัจจุบัน (ชื่อสถานที่ ชื่อบุคคลในประวัติศาสตร์ เจ้าของ เจ้าหน้าที่ ไม่นับ)', left.length === 0, left.slice(0, 8));
  // ---------- ค โลกผู้ฝึกตน ----------
  await A.ev("(window.__MW.sys.act.back(''),1)"); await sleep(2500); await playMode(A);
  const ids = await A.ev("(()=>{const k=Object.keys(I).filter(i=>I[i]&&(I[i].u==='hp'||I[i].u==='m')).slice(0,6);S.inv=k.map(id=>({id,q:2}));S.coin=500;return k})()");
  y = await hr(() => key(A, 'i', 500)); m = await st(); const yx = await hr(() => key(A, 'Escape', 450)); m2 = await st();
  T('ค1 โลกผู้ฝึกตน กด I เจอของทั้งหมด กด Esc ปิดกระเป๋าเลย', ids.length >= 5 && m.bag === 2 && m.t === 'กระเป๋า ของทั้งหมด' && !m.back && m2.mode === 'play' && !yx.some(t => /หน้าแรกของกระเป๋า/.test(t)), { ids, m, m2, y, yx });
  await key(A, 'i', 500); await hr(() => key(A, 'Shift+Tab', 400)); m = await st();
  T('ค2 Shift Tab จากของทั้งหมดไปหน้าเงินและหินวิญญาณ มีบรรทัดเหรียญทอง', m.t === 'กระเป๋า เงินและหินวิญญาณ' && m.items.length >= 1 && m.items.some(t => /เหรียญ/.test(t)), m);
  await key(A, 'Escape', 400); m = await st();
  // ---------- ง ข่าว คู่มือ ตัวกันทั้งระบบ ----------
  const nw = await A.ev("(()=>{const N=Array.isArray(NEWS)?NEWS.find(n=>n&&n.gd==='r250'):null;const top=!!N&&NEWS.every(x=>!x||x===N||!Number.isFinite(x.id)||x.id<N.id||(/^r[2-9]\\d\\d/.test(String(x.gd||''))&&+String(x.gd).slice(1,4)>250));const G=(window.__GDX||[]).find(x=>x&&/รอบ 250$/.test(x[0]));const B=(window.__GDX||[]).find(x=>x&&x[0]==='กระเป๋าแบบเดียวกันทุกโลก รอบ 225');return {n:!!N,top,b:N?N.b.length:0,g:!!G,g225:B?B[1].join('|'):''}})()");
  T('ง1 ข่าวรอบ 250 อยู่บนสุดของบันทึกการอัพเดท มีคู่มือรอบ 250 และคู่มือกระเป๋ารอบ 225 บอกวิธีใช้ปัจจุบัน', nw.n && nw.top && nw.b === 6 && nw.g && !/หน้าแรกของกระเป๋า มี|กด Esc ย้อนกลับทีละหน้า/.test(nw.g225) && /Esc/.test(nw.g225), nw);
  await playMode(A); await sleep(2500); const r = await rules(A), c = await chk(A), bs = badSay(ALL);
  T('จบ1 ตัวตรวจทุกข้อผ่าน ไม่มีข้อผิดพลาด ไม่มีข้อความเสียที่ถูกอ่านออกไป', r.bad.length === 0 && r.err === 0 && c.length === 0 && bs.length === 0, { bad: r.bad, err: r.err, c: c.slice(0, 6), bs: bs.slice(0, 4) });
  await H.close(); process.exit(done('รอบ 250 กระเป๋า เมนู M แบ่งหมวด ข้อความ เสียงแชท และคำในโลกปัจจุบัน 21 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
