// รอบ 249 ส่วนที่ 2: โกดังสินค้าถนนโรจนะ (เขต mwh1) เดินเข้าออกทางประตู ป้าย และงานขับรถยก รับรถบรรทุก ยกพาเลท ได้เงิน ปล่อยรถรอนาน เลิกกะ
// ใช้: node tools/tests-r209/r249/t_wh249.js index.html   ผู้เล่น 1 คน เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง (ช่องส่วนตัวปิด) เดินด้วยเมนู M กดปุ่มจริง Enter G R เลือกรายการจากข้อความที่ตัวอ่านหน้าจอได้ยิน
// โครงคัดลอกจาก r249/t_car249.js เร่งเวลาเฉพาะจุดที่ต้องรอนาน (ตั้งเวลารถบรรทุกมาถึงและหมดเวลารอให้ถึงทันที) ส่วนเสียงยกพาเลทรอเวลาจริงทุกพาเลท
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, key, hear, wait, pick, playMode, menuAt, tx, sl, ac, rules, chk, badSay, walkM, sleep } = require('../r218/lib218');
const DS = 'window.__MW.sys.dist', X4 = 18000, XH = 20200, Y0 = 40000;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r249/t_wh249.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['คนขับรถยกโกดัง', 'r249w@test.x']]); const A = X[0];
  const ALL = [], SND = [], ACT = []; const hearA = async (f, ms) => { const y = await hear(A, f, ms); y.forEach(t => ALL.push(t)); return y };
  const grab = async () => { (await sl(A)).forEach(x => SND.push(x)); (await ac(A)).forEach(x => ACT.push(x)) };
  const clr = async () => { await grab(); SND.length = 0; ACT.length = 0 };
  const at = () => A.ev(`(()=>{const z=${DS}.here();return {z:z?z.id:'',l:z?S.x-z.X0:0,t:z?S.y-z.Y0:0,cash:window.__MW.sys.state.ST.get('cash'),fk:JSON.parse(JSON.stringify(${DS}.FK))}})()`);
  const tpH = (l, t) => A.ev(`(walk=false,posAllow(),S.x=${XH}+${l},S.y=${Y0}+${t},posNote(),mode='play',mn=null,1)`);
  await A.ev("(()=>{if(window.__SP249)return 1;window.__SP249=1;const o=HOOK.sndAt;HOOK.sndAt=function(f){try{if(window.__SL)window.__SL.push('p:'+f)}catch(e){}return o.apply(this,arguments)};return 1})()");/* เสียงที่เล่นตามตำแหน่ง (รถบรรทุกเบรกลมที่ลานขึ้นของ) ตัวสอดแนมของ lib218 ไม่ได้จด */
  await tx(A, 'd.cash=1000;d.hun=900;d.thi=900;d.ene=900');
  await A.ev(`(walk=false,posAllow(),S.x=${X4}+420,S.y=${Y0}+471,posNote(),mode='play',mn=null,1)`); await sleep(1500);
  // ---------- ก ประตู บรรยากาศ ป้าย ----------
  let w = await walkM(A, /^ประตูโกดังสินค้าถนนโรจนะ \(กด Enter เข้าโกดัง/, 40000); await clr();
  let y = await hearA(() => menuAt(A), 900); await grab(); let p = await at();
  T('ก1 กด M เลือกประตูโกดังสินค้า เดินไปถึงแล้วกด Enter เข้าโกดัง ได้ยินประตูเลื่อนเปิด คนรอบตัวได้ยินด้วย', !w.err && p.z === 'mwh1' && p.l === 22 && p.t === 26 && y.some(t => t.startsWith('ประตูเลื่อนเปิด เจ้าเดินเข้าโกดังสินค้าถนนโรจนะ')) && SND.includes('r_mwcwhd_1') && ACT.includes('mwwhd'), { w, p, y, SND, ACT });
  let m9 = await A.ev(`(()=>{const M=window.__MW.sys.dist.man?window.__MW.sys.dist.man():null,U=window.__AUDIO;if(!M)return {err:'ไม่มีรายการชุดเสียงประจำ'};return {bed:M.beds.mwh1,wb:M.wb192.p.mwh1,z:U.ZBED.mwh1,pla:['mwfks','mwfkf','mwfkr','mwfkd','mwwhd'].map(c=>U.PLA[c]&&U.PLA[c][0][0][0])}})()`);
  T('ก2 โกดังมีลูปบรรยากาศพัดลมระบายอากาศของตัวเอง เสียงชนผนังของตัวเอง และรหัสเสียงรถยกกับประตูให้คนรอบตัวได้ยินลงทะเบียนครบ', !!m9.bed && m9.bed[0] === 'r_mwcwha_1' && m9.bed[6] === 0.03 && Array.isArray(m9.z) && m9.z[0] === 'r_mwcwha_1' && Array.isArray(m9.wb) && m9.wb.length > 0 && JSON.stringify(m9.pla) === JSON.stringify(['r_mwcfks_1', 'r_mwcfkf_1', 'r_mwcfkr_1', 'r_mwcfkd_1', 'r_mwcwhd_1']), m9);
  await playMode(A); y = await hearA(() => key(A, 'r', 700));
  T('ก3 กด R บอกว่ายืนอยู่ที่ลานขึ้นของหน้าประตูโกดัง ในโกดังสินค้าถนนโรจนะ', y.some(t => /ลานขึ้นของหน้าประตูโกดัง.*โกดังสินค้าถนนโรจนะ/.test(t)), y);
  w = await walkM(A, /^ป้ายโกดังสินค้าถนนโรจนะ/, 30000); let m = await menuAt(A);
  T('ก4 เดินไปที่ป้ายโกดัง กด Enter ฟังป้าย 3 ข้อ บอกขนาดโกดัง ค่าจ้างพาเลทละ 15 บาท และรถบรรทุกรอได้ 45 วินาที', !w.err && m.mode === 'menu' && (m.items || []).length === 3 && /กว้าง 44 ก้าว ยาว 30 ก้าว/.test(m.items[0]) && /พาเลทละ 15 บาท/.test(m.items[1]) && /รอได้ 45 วินาที/.test(m.items[2]), { w, m });
  await playMode(A);
  // ---------- ข งานขับรถยก ----------
  w = await walkM(A, /^รถยกในลานจอดรถยก/, 30000); await clr(); y = await hearA(() => menuAt(A), 900); await grab(); p = await at();
  T('ข1 เดินไปที่รถยก กด Enter เริ่มกะขับรถยก ได้ยินเสียงสตาร์ทรถยก คนรอบตัวได้ยินด้วย', !w.err && p.fk.on === 1 && y.some(t => t.includes('เริ่มกะขับรถยก ได้เงินพาเลทละ 15 บาท')) && SND.includes('r_mwcfks_1') && ACT.includes('mwfks'), { w, p, y, SND, ACT });
  y = await hearA(() => key(A, 'Enter', 600));
  T('ข2 ยังไม่มีรถบรรทุก กด Enter บอกให้รอฟังเสียงเบรกลม', y.some(t => t.startsWith('ยังไม่มีรถบรรทุกมารับของ')), y);
  await clr(); y = await hearA(async () => { await A.ev(`(${DS}.FK.next=0,1)`); await wait(A, `!!${DS}.FK.ord`, 5000) }, 600); await grab();
  await A.ev(`(${DS}.FK.ord.n=2,${DS}.FK.ord.left=2,1)`); p = await at();
  T('ข3 รถบรรทุกถอยเข้าลานขึ้นของ ได้ยินเสียงเบรกลมที่ลานขึ้นของ บอกของที่มารับและจำนวนพาเลท', !!p.fk.ord && SND.includes('p:r_mwair_1') && y.some(t => /^รถบรรทุกถอยเข้าลานขึ้นของ มารับ.+ รวม [123] พาเลท/.test(t)), { p, y, SND });
  let c0 = p.cash; await clr(); y = await hearA(() => key(A, 'Enter', 500)); let y2 = await hearA(() => key(A, 'Enter', 400));
  T('ข4 กด Enter ยกพาเลทที่ 1 จาก 2 ระหว่างยกกด Enter ซ้ำ บอกว่ารถยกกำลังยกอยู่ ไม่เริ่มยกซ้อน', y.some(t => t.startsWith('ยกพาเลทที่ 1 จาก 2')) && y2.some(t => t.startsWith('รถยกกำลังยกพาเลทอยู่')), { y, y2 });
  y = await hearA(() => sleep(15000)); await grab(); p = await at();
  const ord = ['r_mwcfkf_1', 'r_mwcfkr_1', 'r_mwcfkd_1'].map(f => SND.indexOf(f));
  T('ข5 เสียงยกพาเลทครบตามลำดับ เดินหน้า ถอยหลังมีเสียงเตือน ผ่อนเครื่อง และวางของบนรถ คนรอบตัวได้ยินรถยกทุกช่วง', ord.every(i => i >= 0) && ord[0] < ord[1] && ord[1] < ord[2] && SND.includes('g:mwcrate') && ['mwfkf', 'mwfkr', 'mwfkd'].every(c => ACT.includes(c)), { SND, ACT });
  T('ข6 วางพาเลทแรกบนรถแล้ว ได้เงินสด 15 บาท บอกว่าเหลืออีก 1 พาเลท', p.cash === c0 + 15 && p.fk.n === 1 && p.fk.got === 15 && y.some(t => t.startsWith('วางพาเลทบนรถบรรทุกแล้ว ได้ 15 บาท เหลืออีก 1 พาเลท')), { p, c0, y });
  y = await hearA(async () => { await key(A, 'Enter', 400); await sleep(15000) }); p = await at();
  T('ข7 ยกพาเลทสุดท้าย คนขับรถบรรทุกเซ็นรับแล้วขับออกไป ได้เงินรวม 30 บาท', p.cash === c0 + 30 && p.fk.n === 2 && p.fk.got === 30 && !p.fk.ord && y.some(t => /^วางพาเลทสุดท้ายแล้ว ได้ 15 บาท คนขับรถบรรทุกเซ็นรับ.+แล้วขับออกไป กะนี้ยกแล้ว 2 พาเลท ได้เงินรวม 30 บาท/.test(t)), { p, c0, y });
  await playMode(A); y = await hearA(() => key(A, 'g', 700)); m = await A.st();
  T('ข8 กด G ระหว่างกะ เปิดเมนูงานขับรถยก บอกพาเลทที่ยกและเงินที่ได้ มีปุ่มเลิกกะ', m.mode === 'menu' && /^กะขับรถยก ทำงานมาแล้ว \d+ นาที ยก 2 พาเลท ได้เงิน 30 บาท/.test((m.items || [])[0] || '') && (m.items || []).includes('เลิกกะ จอดรถยก'), { m, y });
  await playMode(A);
  y = await hearA(async () => { for (let i = 0; i < 3; i++) { await A.ev(`(${DS}.FK.next=0,1)`); await wait(A, `!!${DS}.FK.ord||!${DS}.FK.on`, 5000); await A.ev(`(${DS}.FK.ord&&(${DS}.FK.ord.due=0),1)`); await wait(A, `!${DS}.FK.ord`, 5000); await sleep(300) } }, 500); p = await at();
  T('ข9 ปล่อยรถบรรทุกรอนานจนออกไป 3 คัน หัวหน้าโกดังให้พักกะ สรุปพาเลทและเงินของกะ', p.fk.on === 0 && y.filter(t => t === 'รถบรรทุกรอนานเกินไป ขับออกจากลานขึ้นของไปแล้ว').length === 2 && y.some(t => t.startsWith('รถบรรทุกรอนานจนออกไป 3 คันแล้ว หัวหน้าโกดังให้เจ้าพักกะ เลิกกะขับรถยก จอดรถยกไว้ที่ลานจอด') && t.includes('ยก 2 พาเลท ได้เงินรวม 30 บาท')), { p, y });
  await playMode(A); await hearA(() => key(A, 'Enter', 600)); let on1 = (await at()).fk.on; await tpH(16, 24); y = await hearA(() => sleep(1200)); p = await at();
  T('ข10 เริ่มกะใหม่แล้วเดินออกจากลานจอดรถยก กะจบเอง', on1 === 1 && p.fk.on === 0 && y.some(t => t.startsWith('เจ้าเดินออกจากลานจอดรถยก เลิกกะขับรถยก')), { on1, p, y });
  await tpH(7, 25); await sleep(500); await playMode(A); await hearA(() => key(A, 'Enter', 600)); on1 = (await at()).fk.on; await key(A, 'g', 600); y = await hearA(() => pick(A, /^เลิกกะ จอดรถยก$/), 600); p = await at();
  T('ข11 เริ่มกะแล้วกด G เลือกเลิกกะ จอดรถยก กะจบ', on1 === 1 && p.fk.on === 0 && y.some(t => t.startsWith('เลิกกะขับรถยก จอดรถยกไว้ที่ลานจอด')), { on1, p, y });
  // ---------- ค ออกจากโกดัง ----------
  await playMode(A); w = await walkM(A, /^ประตูโกดังสินค้าถนนโรจนะ ทางออก/, 30000); await clr(); y = await hearA(() => menuAt(A), 900); await grab(); p = await at();
  T('ค1 กด M เลือกประตูทางออก เดินไปกด Enter ออกมายืนทางเท้าถนนโรจนะ ได้ยินประตูเลื่อน', !w.err && p.z === 'mw4' && p.l === 400 && p.t === 471 && y.some(t => t.startsWith('เจ้าเดินออกจากโกดังสินค้าถนนโรจนะ มายืนบนทางเท้าฝั่งเหนือของถนนโรจนะ')) && SND.includes('r_mwcwhd_1') && ACT.includes('mwwhd'), { w, p, y, SND, ACT });
  // ---------- ง ตัวตรวจ ข่าว และข้อความ ----------
  await sleep(2500); const r = await rules(A), c = await chk(A);
  const s = await A.ev(`(()=>{const M=window.__MW,N=typeof NEWS!=='undefined'?NEWS.find(n=>n&&n.gd==='r249'):null,G=(window.__GDX||[]).find(x=>x&&x[0]===M.sys.car.TT249);return {ds:M.sys.dist.selfT(),job:M.sys.job.selfT(),car:M.sys.car.selfT(),E:(M.E.dist|0)+(M.E.job|0)+(M.E.audio|0)+(M.E.car|0),fe:M.sys.dist.FK.err,nb:N?N.b.length:0,nw:N?N.b.some(t=>t.includes('โกดังสินค้า')):false,g:G?G[1].length:0}})()`);
  T('ง1 ตัวตรวจทุกข้อผ่าน ข้อทดสอบตัวเองของตัวสร้างเมือง งาน และรถผ่าน ไม่มีข้อผิดพลาด', r.bad.length === 0 && r.err === 0 && c.length === 0 && s.ds.length === 0 && s.job.length === 0 && s.car.length === 0 && s.E === 0 && s.fe === 0, { r, c, s });
  T('ง2 ข่าวรอบ 249 มี 5 ข้อรวมข่าวโกดังสินค้า คู่มือมี 7 ข้อ', s.nb === 5 && s.nw && s.g === 7, s);
  T('ง3 ไม่มีข้อความเสียถูกอ่านออกไป', badSay(ALL).length === 0, badSay(ALL));
  await H.close(); process.exit(done('รอบ 249 โกดังสินค้าและงานขับรถยก 19 ข้อ') ? 1 : 0)
})().catch(e => { console.error('CRASH', e); process.exit(1) });
