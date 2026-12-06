// รอบ 202: ชาวเมืองมีชีวิต มิตรภาพ ชาวเมืองซื้อของจากกิจการของผู้เล่น สำนักจัดหางาน โรงน้ำชาชุดขยาย ตัวตรวจลมบนฟ้า (ทดสอบเท่านั้น)
const { mk, wrap, sleep, T, done, X0, Y0, CX, TY0 } = require('../r201/lib');
(async () => {
  const H = await mk(process.argv[2], { shop: 1 }); const hub = H.hub;
  const A = wrap(await H.client('ทดสอบเจ้าของร้าน', 'town@test.x')), B = wrap(await H.client('ทดสอบคนซื้อ', 'townb@test.x'));
  await A.focus(); await B.focus();
  const Q = c => A.ev(c), R = 'window.__RJ200', TT = R + '.T', TFS = R + '.TFS';
  const ua = await A.ev('HOOK.vc().MP.auth.currentUser.uid'), ub = await B.ev('HOOK.vc().MP.auth.currentUser.uid');
  const ent = async X => { await X.press('enter', 350); const s = await X.st(); if (s.mode === 'menu' && /^ตรงนี้มีหลายอย่าง/.test(String(s.t))) { const i = s.items.findIndex(t => /^คุยกับ/.test(t)); await X.ev(`(mn.i=${i},1)`); await X.press('enter', 350) } return X.st() };
  const pick = async (X, re, gap) => { const s = await X.st(); const i = (s.items || []).findIndex(t => re.test(t)); if (i < 0) return -1; await X.ev(`(mn.i=${i},1)`); await X.press('enter', gap || 300); return i };
  const TFL = await Q(`${TT}.TFL.map(d=>({id:d.id,n:d.n,x:d.x,y:d.y,job:d.job,like:d.like,want:d.want,poor:d.poor,ty:d.ty,hi:d.hi,wcd:d.wcd,dil:d.dil}))`);
  const D = id => TFL.find(d => d.id === id);
  const tf = async id => Q(`JSON.parse(JSON.stringify(S.rj200.tf.${id}))`);
  const goTo = async (X, id) => { await X.play(); const d = D(id); await X.tp(X0 + d.x, Y0 + d.y + 1); return ent(X) };
  const calm = () => Q(`(()=>{const o=S.rj200;${TT}.TFL.forEach(d=>{const t=o.tf[d.id];t.hg=100;t.wt=5000;t.fd=0;t.st=0;t.sk=7});${TFS}.q=null;return 1})()`); // ทุกคนอิ่ม ไม่อยากซื้อของ ฝีมือเต็ม (ไม่ลงทุนฝึกเพิ่ม) ไม่มีของรอขาย หนึ่งรอบชีวิตจึงไม่มีเงินเข้าออกมาปน
  const tick = async () => { const n0 = await Q(`${TFS}.n`); await Q('(S.rj200.tfT=Date.now()-30000,1)'); for (let i = 0; i < 40; i++) { if ((await Q(`${TFS}.n`)) > n0) return true; await sleep(150) } return false };
  const chkOf = async X => (await X.chk()).filter(x => !/อสูรเดินเตร่: ตัวคิดใช้เวลาเกิน/.test(x)); // ตัวจับเวลาของโลกเดิม ขึ้นกับภาระเครื่องทดสอบตอนเปิดหลายหน้าพร้อมกัน (ชุดรอบ 201 ก็กรองข้อนี้)
  const today = await Q(`${TT}.dayN()`);
  const fresh = () => Q('(S.rj200.tfT=Date.now(),1)'); // เลื่อนรอบชีวิตถัดไปออกไป 30 วินาที ให้ค่าของชาวเมืองนิ่งระหว่างตรวจ
  // ---------- ตั้งต้น ----------
  await Q(`(${TT}.D(),S.rj200.reg=1,S.rj200.cash=1000,${TFS}.shop=0,1)`); await A.tp(X0 + 300, Y0 + 301);
  let o = await A.rj();
  T('เซฟเริ่มต้นมีช่องของรอบ 202 ครบ', o.up === 0 && o.wage === 0 && o.hire === '' && Object.keys(o.pv).length === 10 && Object.keys(o.tf).length === 8 && typeof o.seenT === 'number' && typeof o.tfT === 'number', Object.keys(o));
  T('ชาวเมืองแปดคนและสำนักจัดหางานเป็นจุดในโลก', (await Q(`${TT}.PT.filter(w=>/^rjt(lin|gao|yu|chun|qian|su|bo|lan)$/.test(w.npc)).length`)) === 8 && (await Q(`${TT}.PT.filter(w=>w.npc==='rjlabor').length`)) === 1);
  await A.press('m', 300); let s = await A.st();
  T('กดเอ็มเห็นชาวเมืองและสำนักจัดหางาน', s.mode === 'menu' && ['ป้าหลิน', 'ลุงเกา', 'อาอวี๋', 'เสี่ยวชุน', 'คุณชายเฉียน', 'แม่ม่ายซู', 'เฒ่าโป๋', 'หลานเอ๋อร์', 'สำนักจัดหางาน'].every(p => (s.items || []).some(x => x.includes(p))), (s.items || []).length);
  console.log('  สถานที่ในเมนูเอ็ม', (s.items || []).length); await A.play();
  // ---------- คุยกับชาวเมือง ----------
  await Q('(S.rj200.col=3,1)'); // ปิดรางวัลสมุดสะสมไว้ก่อน เงินในชุดนี้จะได้เปลี่ยนเฉพาะจากสิ่งที่กำลังทดสอบ
  await fresh(); s = await goTo(A, 'lin'); T('ป้าหลิน: เมนู 5 ข้อ', s.mode === 'menu' && s.rj === 'tf' && s.items.length === 5 && /^ทักทายป้าหลิน/.test(s.items[0]) && /^มิตรภาพ ระดับ 0 คนแปลกหน้า/.test(s.items[4]), s);
  let t0 = await A.mark(); await A.press('enter', 300); let sy = await A.says(t0), q = await tf('lin');
  T('ทักทายครั้งแรกของวัน: ได้ 12 แต้ม', q.fr === 12 && q.td === today && sy.some(x => x.includes('ป้าหลินพูดว่า ' + D('lin').hi[0]) && /มิตรภาพเพิ่ม 12 แต้ม/.test(x)), [q, sy]);
  s = await A.st(); T('เมนูอัปเดตแต้มมิตรภาพ', /มี 12 แต้ม/.test(s.items[4]), s.items[4]);
  for (let i = 0; i < 8; i++) await A.press('enter', 40); await sleep(300); q = await tf('lin'); T('กดทักทายรัว: แต้มไม่เพิ่มซ้ำ', q.fr === 12, q.fr);
  t0 = await A.mark(); await pick(A, /^ถามความเป็นอยู่/); sy = await A.says(t0); T('ถามความเป็นอยู่: บอกฐานะ เงิน ของที่อยากซื้อ และของขวัญที่ชอบ', sy.some(x => /ฐานะพอมีพอกิน มีเงิน 60 อีแปะ/.test(x) && /ของที่อยากซื้อจากกิจการของเจ้าคือ/.test(x) && /ของขวัญที่ชอบคือ ท้อเชื่อม และ ถ้วยชาดินเผา/.test(x)), sy);
  t0 = await A.mark(); await pick(A, /^ฟังเรื่องราว/); sy = await A.says(t0); T('ยังไม่สนิท: ยังไม่เล่าเรื่อง', sy.some(x => /ยังไม่สนิทกับเจ้าพอ/.test(x)), sy);
  t0 = await A.mark(); await pick(A, /^ให้ของขวัญ/); sy = await A.says(t0); T('ตะกร้าว่าง: ให้ของขวัญไม่ได้', sy.some(x => /ตะกร้าของเจ้าว่างเปล่า/.test(x)), sy);
  await Q('(S.rj200.g.candy=2,S.rj200.g.leaf=3,S.rj200.g.grill=2,1)'); await pick(A, /^ให้ของขวัญ/); s = await A.st();
  T('เมนูของขวัญ: ของในตะกร้าและทางกลับ', s.rj === 'tfg' && s.items.length === 4 && s.items.some(x => /^ท้อเชื่อม มี 2 ถ้วย/.test(x)) && /กลับ/.test(s.items[3]), s);
  t0 = await A.mark(); await pick(A, /^ท้อเชื่อม/); sy = await A.says(t0); q = await tf('lin'); o = await A.rj(); s = await A.st();
  T('ให้ของที่ชอบ: ได้ 45 แต้ม ของหายหนึ่งชิ้น เก็บเป็นของกิน', q.fr === 57 && q.gd === today && o.g.candy === 1 && q.fd === 1 && q.hg >= 68 && q.hg <= 70 && s.mode === 'play' && sy.some(x => x.includes(D('lin').ty) && /มิตรภาพเพิ่ม 45 แต้ม/.test(x)), [q, o.g.candy, sy]);
  await fresh(); s = await goTo(A, 'lin'); t0 = await A.mark(); await pick(A, /^ให้ของขวัญ/); sy = await A.says(t0); T('ให้ของขวัญได้วันละครั้ง', sy.some(x => /วันนี้เจ้าให้ของขวัญป้าหลินไปแล้ว/.test(x)) && (await A.rj()).g.candy === 1, sy);
  // วันใหม่: ทักทายแล้วถึงระดับ 1 ได้ของตอบแทนและเรื่องตอนแรก
  await Q(`(S.rj200.tf.lin.td=${today - 1},S.rj200.tf.lin.gd=${today - 1},1)`); t0 = await A.mark(); await pick(A, /^ทักทาย/); sy = await A.says(t0); q = await tf('lin'); o = await A.rj();
  T('ถึงระดับคนรู้จัก: ได้ดอกโบตั๋น 6 ดอก', q.fr === 69 && q.rw === 1 && o.g.bloom === 6 && sy.some(x => /มิตรภาพกับป้าหลินเลื่อนเป็นระดับ 1 คนรู้จัก ป้าหลินมอบดอกโบตั๋น 6 ดอก/.test(x)), [q, o.g.bloom, sy]);
  s = await A.st(); if (s.rj !== 'tf') s = await goTo(A, 'lin'); t0 = await A.mark(); await pick(A, /^ทักทาย/); sy = await A.says(t0); T('ระดับคนรู้จัก: คำทักเปลี่ยน', sy.some(x => x.includes(D('lin').hi[1])), sy);
  await pick(A, /^ฟังเรื่องราว/); s = await A.st(); T('ระดับ 1: เล่าเรื่องตอนแรก', s.rj === 'tfs' && s.items.length === 3 && /ป้าหลินเล่าว่า ป้าปลูกโบตั๋นมาสามสิบปี/.test(s.items[0]) && /ยังมีเรื่อง/.test(s.items[1]), s);
  await A.press('esc', 300); s = await A.st(); T('ออกจากเรื่องราวกลับเมนูคุย', s.rj === 'tf', s);
  // คนยากจนที่หิว: คำพูดและแต้มพิเศษเมื่อให้ของกิน
  await fresh(); await Q('(S.rj200.tf.bo.c=0,S.rj200.tf.bo.hg=5,1)'); s = await goTo(A, 'bo'); t0 = await A.mark(); await pick(A, /^ทักทาย/); sy = await A.says(t0); T('คนยากจนที่หิว: พูดเรื่องความอดอยาก', sy.some(x => x.includes(D('bo').poor)), sy);
  await pick(A, /^ให้ของขวัญ/); t0 = await A.mark(); await pick(A, /^ปลาย่าง/); sy = await A.says(t0); q = await tf('bo'); o = await A.rj();
  T('ให้ของกินที่ชอบกับคนอดอยาก: 45 บวก 10 แต้ม และอิ่มขึ้น', q.fr === 12 + 55 && q.hg === 40 && o.g.grill === 1 && sy.some(x => /มิตรภาพเพิ่ม 55 แต้ม/.test(x)), [q, sy]);
  s = await goTo(A, 'gao'); await pick(A, /^ให้ของขวัญ/); t0 = await A.mark(); await pick(A, /^ใบชาสด/); sy = await A.says(t0); q = await tf('gao');
  T('ให้ของที่ไม่ได้ชอบ: 18 แต้ม และชาวเมืองเอาไปขายได้เงิน', q.fr === 18 && q.c === 45 + 2 && sy.some(x => /พูดว่า ขอบใจเจ้านะ มิตรภาพเพิ่ม 18 แต้ม/.test(x)), [q, sy]);
  // ตะกร้าเต็ม: ของตอบแทนรอไว้
  await fresh(); await Q('(S.rj200.g.fish=999,S.rj200.tf.yu.fr=55,1)'); s = await goTo(A, 'yu'); await pick(A, /^ทักทาย/); q = await tf('yu'); T('ตะกร้าเต็ม: ของตอบแทนมิตรภาพยังไม่ให้', q.fr === 67 && q.rw === 0 && (await A.rj()).g.fish === 999, q);
  await Q(`(S.rj200.g.fish=0,S.rj200.tf.yu.gd=0,S.rj200.g.candy=1,1)`); await pick(A, /^ให้ของขวัญ/); await pick(A, /^ท้อเชื่อม/); q = await tf('yu'); T('ตะกร้าว่างแล้ว: ได้ของตอบแทนที่ค้าง', q.rw === 1 && (await A.rj()).g.fish === 6, [q, (await A.rj()).g.fish]);
  // สมุดอาชีพ
  await fresh(); await A.play(); await A.press('-', 300); s = await A.st(); T('สมุดอาชีพมีหัวข้อชาวเมืองและงานฝากตัว', s.rj === 'book' && s.items.some(x => /^ชาวเมืองเมืองหลินเจียง 8 คน/.test(x)) && s.items.some(x => /ยังไม่ได้ฝากตัวทำงานที่สำนักจัดหางาน/.test(x)), s.items.slice(-8));
  await pick(A, /^ชาวเมืองเมืองหลินเจียง 8 คน/); s = await A.st(); const coins = (s.items || []).slice(0, 8).map(x => +(/มีเงิน (\d+) อีแปะ/.exec(x) || [])[1]);
  T('ทำเนียบชาวเมือง: 8 คนเรียงตามเงิน และมีเงินของผู้เล่น', s.rj === 'tfl' && s.items.length === 10 && coins.every((c, i) => i === 0 || c <= coins[i - 1]) && /^อันดับ 1 /.test(s.items[0]) && s.items[8].indexOf('เงินของเจ้าเอง ' + (await A.rj()).cash + ' อีแปะ') === 0, [s.rj, s.items.length, coins, s.items.slice(8), Object.keys((await A.rj()).seen)]);
  t0 = await A.mark(); await A.press('enter', 300); sy = await A.says(t0); T('ทำเนียบ: กดฟังรายละเอียดและที่อยู่', sy.some(x => /พบได้ที่/.test(x) && /ฐานะ/.test(x)), sy);
  await A.press('esc', 300); s = await A.st(); T('ทำเนียบ: ถอยกลับสมุดอาชีพ', s.rj === 'book', s.rj); await A.play();
  // ---------- ชีวิตชาวเมือง ----------
  await Q(`(()=>{const o=S.rj200;${TT}.TFL.forEach(d=>{const t=o.tf[d.id];t.hg=100;t.wt=5000});return 1})()`); const n0 = await Q(`${TFS}.n`), h0 = await tf('chun'); T('รอบชีวิตเดิน 1 รอบเมื่อครบ 30 วินาที', await tick()); // ฝีมือและเงินปล่อยตามจริง เพื่อดูว่าคนขยันกับคนขี้เกียจต่างกันจริง
  let h1 = await tf('chun'); T('หนึ่งรอบ: ความอิ่มลด 1', h1.hg === h0.hg - 1 && (await Q(`${TFS}.n`)) === n0 + 1, [h0, h1]);
  await Q('(S.rj200.tfT=Date.now()-3*3600000,1)'); await sleep(2600); let all = await Q('JSON.parse(JSON.stringify(S.rj200.tf))');
  T('ไล่ตาม 3 ชั่วโมง: 360 รอบ ค่าทุกคนอยู่ในขอบเขต คนขยันฝีมือขึ้น', (await Q(`${TFS}.n`)) === n0 + 361 && (await Q(`${TT}.TFL.every(d=>{const t=S.rj200.tf[d.id];return ${TT}.TFF.every(e=>Number.isInteger(t[e[0]])&&t[e[0]]>=0&&t[e[0]]<=e[1])})`)) === true && all.chun.sk >= 2 && all.chun.c > all.qian.c, all);
  await Q('(S.rj200.tfT=Date.now()-100*3600000,1)'); await sleep(2600); T('ไล่ตาม 100 ชั่วโมง: นับแค่ 12 ชั่วโมง', (await Q(`${TFS}.n`)) === n0 + 361 + 1440, await Q(`${TFS}.n`));
  all = await Q('JSON.parse(JSON.stringify(S.rj200.tf))'); console.log('  ฐานะหลัง 15 ชั่วโมง', TFL.map(d => d.id + ':' + all[d.id].c + '/ขั้น' + all[d.id].sk).join(' '));
  T('หลัง 15 ชั่วโมง: คนขยันที่สุดร่ำรวย คนขี้เกียจที่สุดไม่มีอันจะกิน', all.chun.c >= 800 && all.qian.c < 200 && all.chun.sk > all.qian.sk, [all.chun, all.qian]);
  let c = await chkOf(A); T('CHK สะอาดหลังเดินเวลาชาวเมือง', c.length === 0, c);
  // ---------- ชาวเมืองซื้อของจากกิจการของผู้เล่น ----------
  await Q(`(S.rj200.biz={n:'ร้านปลาทดสอบ',ty:'f',lots:[],inc:0,cnt:0},S.rj200.g.grill=6,S.rj200.g.candy=4,S.rj200.cash=1000,S.rj200.xp.trade=0,${R}.BZ.pubNeed=1,1)`);
  await Q(`(${TT}.opAdd('grill',5),1)`); await A.idle(); await Q(`(${TT}.opAdd('candy',3),1)`); await A.idle();
  const KG = 'rj' + ua + 'g1', KH = 'rj' + ua + 'h1'; for (let i = 0; i < 60 && !/g\.1\.5\.24.*h\.1\.3\.17|h\.1\.3\.17.*g\.1\.5\.24/.test(String((hub.getAt('mapchat/rjbiz/' + ua) || {}).m)); i++) await sleep(200);
  T('เจ้าของวางปลาย่าง 5 ไม้ ราคา 24 และท้อเชื่อม 3 ถ้วย ราคา 17 ป้ายขึ้นเซิร์ฟเวอร์', /g\.1\.5\.24/.test(String((hub.getAt('mapchat/rjbiz/' + ua) || {}).m)) && /h\.1\.3\.17/.test(String((hub.getAt('mapchat/rjbiz/' + ua) || {}).m)), hub.getAt('mapchat/rjbiz/' + ua));
  const hungry = (id, coin, extra) => Q(`(()=>{const t=S.rj200.tf.${id};t.hg=30;t.fd=0;t.c=${coin};${extra || ''};return 1})()`);
  const buys = () => Q(`${TFS}.buys`), waitBuys = async (n, ms) => { for (let i = 0; i < (ms || 15000) / 200; i++) { if ((await buys()) >= n) return true; await sleep(200) } return false };
  // ปิดสวิตช์: คนรวยที่หิวไม่ซื้อจากแผง ไปกินร้านชาวเมือง
  await calm(); await hungry('lin', 5000); await tick(); await sleep(2600); q = await tf('lin');
  T('ปิดการซื้อจากแผง: ชาวเมืองกินร้านชาวเมือง เงินออก 40', (await buys()) === 0 && q.c === 4960 && q.hg === 64 && !hub.getAt('bossdmg/' + KG), [q, hub.getAt('bossdmg/' + KG)]);
  await Q(`(${TFS}.shop=1,${TFS}.lastBuy=0,1)`);
  // ชาวเมืองฐานะพอมีพอกิน หิว: ซื้อของกินที่ถูกที่สุดที่จ่ายไหว (ท้อเชื่อม 17 เกินที่ยอมจ่าย 16 จึงซื้อปลาย่าง 24)
  await calm(); await hungry('yu', 100); let cash0 = (await A.rj()).cash; t0 = await A.mark(); await tick(); T('ชาวเมืองซื้อจากแผงสำเร็จ', await waitBuys(1)); await A.idle(); await sleep(300);
  q = await tf('yu'); o = await A.rj(); sy = await A.says(t0); let node = hub.getAt('bossdmg/' + KG) || {};
  T('ชาวเมืองจ่ายเงิน 24 และอิ่มขึ้น 35', q.c === 76 && q.hg === 64, q);
  T('ยอดซื้อขึ้นเซิร์ฟเวอร์ในช่องของเจ้าของ', node[ua] && node[ua].d === 1 && Object.keys(node).length === 1, node);
  T('เจ้าของได้เงิน 23 หลังหักค่าธรรมเนียม 5 ใน 100 แผงเหลือ 4', o.cash === cash0 + 23 && o.biz.lots[0].sold === 1 && o.biz.lots[0].seen === 1 && o.biz.cnt === 1 && o.biz.inc === 23 && o.xp.trade === 1, [o.cash, cash0, o.biz]);
  T('เจ้าของได้ยินว่าใครมาซื้อ', sy.some(x => /อาอวี๋แวะมาที่กิจการ ร้านปลาทดสอบ ของเจ้า ซื้อปลาย่างไม้ไผ่ 1 ไม้ ราคา 24 อีแปะ เจ้ารับเงิน 23 อีแปะ/.test(x)), sy);
  // ยากจน: จ่ายไม่ถึงราคา ไม่ซื้อ ไปขอข้าวต้มวัด
  await calm(); await hungry('su', 20); await tick(); await sleep(2600); q = await tf('su'); T('ชาวเมืองยากจนไม่ซื้อของแพงเกินฐานะ ไปขอข้าวต้มวัด เงินไม่ลด', (await buys()) === 1 && q.c === 20 && q.hg === 41 && (hub.getAt('bossdmg/' + KG) || {})[ua].d === 1, q);
  // สองคนหิวพร้อมกัน: เดินมาซื้อทีละคน อีกคนไปกินร้านชาวเมือง
  await calm(); await hungry('chun', 500); await hungry('lan', 500); await Q(`(${TFS}.lastBuy=0,1)`); await tick(); T('สองคนหิวพร้อมกัน: มีหนึ่งคนซื้อจากแผง', await waitBuys(2)); await A.idle(); await sleep(300);
  let qc = await tf('chun'), ql = await tf('lan'); T('สองคนหิวพร้อมกัน: คนแรกซื้อท้อเชื่อมที่ถูกกว่า อีกคนกินร้านชาวเมือง', qc.c === 500 - 17 && qc.hg === 29 + 25 && ql.c === 460 && ql.hg === 64 && (hub.getAt('bossdmg/' + KH) || {})[ua].d === 1, [qc, ql, hub.getAt('bossdmg/' + KH)]);
  // เว้นระยะ 20 วินาทีระหว่างการซื้อ
  await calm(); await hungry('gao', 300); const tb = Date.now(); await tick(); await sleep(6000); T('ซื้อถี่เกินไม่ได้: คนถัดไปรอ', (await buys()) === 2 && (await Q(`!!${TFS}.q`)) === true, await buys());
  T('ครบ 20 วินาทีแล้วจึงซื้อ', (await waitBuys(3, 25000)) && Date.now() - tb >= 12000, Date.now() - tb); await A.idle(); await sleep(300);
  // อยากได้ของ (ไม่ใช่เพราะหิว): ต้องมีเงินเหลือพอค่ากิน 40
  await calm(); await Q(`(()=>{const t=S.rj200.tf.yu;t.c=50;t.wt=0;t.hg=100;${TFS}.lastBuy=0;return 1})()`); await tick(); await sleep(2600); q = await tf('yu');
  T('อยากซื้อของแต่ราคาเกินที่ยอมจ่ายตามฐานะ: ไม่ซื้อ และพักรอบอยากซื้อ', (await buys()) === 3 && q.c === 50 && q.wt === D('yu').wcd, q);
  await calm(); await Q(`(()=>{const t=S.rj200.tf.yu;t.c=300;t.wt=0;t.hg=100;${TFS}.lastBuy=0;return 1})()`); await tick(); T('อยากซื้อของและจ่ายไหว: ซื้อท้อเชื่อม', await waitBuys(4)); await A.idle(); await sleep(300); q = await tf('yu');
  T('ซื้อของที่อยากได้: จ่าย 17 พักรอบอยากซื้อ ท้อเชื่อมหมดแผงพอดี', q.c === 283 && q.wt === D('yu').wcd && (hub.getAt('bossdmg/' + KH) || {})[ua].d === 3, [q, hub.getAt('bossdmg/' + KH)]);
  // เซิร์ฟเวอร์ปฏิเสธ: ชาวเมืองไม่เสียเงินให้แผง ของบนแผงไม่เปลี่ยน
  hub.deny = ['bossdmg']; await calm(); await hungry('lin', 900); await Q(`(${TFS}.lastBuy=0,1)`); await tick(); for (let i = 0; i < 80 && (await tf('lin')).c === 900; i++) await sleep(200); await A.idle(); await sleep(400); hub.deny = [];
  q = await tf('lin'); o = await A.rj(); T('เซิร์ฟเวอร์ปฏิเสธ: ไม่นับเป็นการซื้อ ชาวเมืองไปกินร้านชาวเมือง ของบนแผงเท่าเดิม', (await buys()) === 4 && q.c === 860 && q.hg === 64 && o.biz.lots[0].sold === 1 && (hub.getAt('bossdmg/' + KG) || {})[ua].d === 1, [q, o.biz.lots, hub.getAt('bossdmg/' + KG)]);
  await Q(`(${R}.BZ.permT=0,1)`);
  // ผู้เล่นจริงกับชาวเมืองแย่งชิ้นสุดท้าย: ได้ของฝ่ายเดียว ยอดบนเซิร์ฟเวอร์ไม่เกินของที่วาง
  hub.setAt('bossdmg/' + KG + '/fakebuyer1', { d: 3, t: Date.now() - 5000 }); await Q(`(${R}.BZ.pollT=0,1)`); for (let i = 0; i < 40 && (await A.rj()).biz.lots[0].sold !== 4; i++) await sleep(200); await A.idle();
  T('เหลือปลาย่าง 1 ไม้ก่อนทดสอบแย่งชิ้นสุดท้าย', (await A.rj()).biz.lots[0].sold === 4, (await A.rj()).biz.lots[0]);
  await B.ev(`(${TT}.D(),S.rj200.reg=1,S.rj200.cash=200,${TFS}.shop=0,${R}.BZ.mk=null,tele(${X0 + 252},${Y0 + 343},'t'),mode='play',mn=null,1)`); await sleep(600); await ent(B);
  for (let i = 0; i < 40 && (await B.st()).rj !== 'bzk'; i++) await sleep(200); await pick(B, /ร้านปลาทดสอบ/); for (let i = 0; i < 40 && (await B.st()).rj !== 'bzv'; i++) await sleep(200); s = await B.st();
  T('ผู้ซื้อเห็นปลาย่างเหลือ 1 ไม้', s.rj === 'bzv' && (s.items || []).some(x => /^ปลาย่างไม้ไผ่ ราคาไม้ละ 24 อีแปะ เหลือ 1 ไม้/.test(x)), s.items);
  await B.ev(`(mn.i=${(s.items || []).findIndex(x => /^ปลาย่าง/.test(x))},1)`); await calm(); await Q(`(()=>{const t=S.rj200.tf.lin;t.c=900;t.hg=20;return 1})()`); await A.idle(); cash0 = (await A.rj()).cash;
  hub.slow = { ops: ['set'], pre: 'bossdmg/rj', ms: 500 }; const tbb = await B.mark();
  await Promise.all([B.press('enter', 50), Q(`(${TFS}.q={id:'lin',KL:['grill'],t:Date.now(),food:1},${TT}.tfBuy(),1)`)]); await sleep(1500); hub.slow = null; await A.idle(); await B.idle(); await sleep(600);
  node = hub.getAt('bossdmg/' + KG) || {}; const tot = Object.keys(node).reduce((a, k) => a + node[k].d, 0), ob = await B.rj(); q = await tf('lin'); const syb = await B.says(tbb);
  T('แย่งชิ้นสุดท้าย: ยอดบนเซิร์ฟเวอร์เท่าของที่วางพอดี', tot === 5, node);
  T('แย่งชิ้นสุดท้าย: ได้ของฝ่ายเดียว อีกฝ่ายไม่เสียเงินให้แผง', (ob.g.grill === 1 && ob.cash === 176 && q.c === 860 && q.hg === 55 && (await buys()) === 4) || (ob.g.grill === 0 && ob.cash === 200 && q.c === 876 && q.hg === 55 && (await buys()) === 5 && syb.some(x => /ตัดหน้าไป เงินไม่ถูกหัก|หมดแล้ว/.test(x))), [ob.g.grill, ob.cash, q.c, await buys(), syb]);
  await Q(`(${R}.BZ.pollT=0,1)`); for (let i = 0; i < 40 && (await A.rj()).biz.lots[0].sold !== 5; i++) await sleep(200); o = await A.rj();
  T('เจ้าของได้เงินครบ 5 ไม้ ไม่ขาดไม่เกิน', o.biz.lots[0].sold === 5 && o.biz.lots[0].seen === 5 && o.biz.cnt === 5 + 3 && o.biz.inc === 5 * 23 + 3 * 17, o.biz);
  // ของหมดแล้ว: ชาวเมืองไม่ซื้อ
  await calm(); await hungry('gao', 900); await Q(`(${TFS}.lastBuy=0,1)`); const b0 = await buys(); await tick(); await sleep(2600); q = await tf('gao'); T('ของหมดแผง: ชาวเมืองไปกินร้านชาวเมือง', (await buys()) === b0 && q.c === 860, q);
  // เจ้าของอยู่อีกโลก: ชาวเมืองยังซื้อได้ (ท้อเชื่อมเหลือ 1)
  await Q(`(${TT}.opAdd('candy',1),1)`); await A.idle(); T('เจ้าของเติมท้อเชื่อม 1 ถ้วย', (await A.rj()).biz.lots[1].put === 4, (await A.rj()).biz.lots); await A.tp(306, 307); await calm(); await hungry('chun', 600); await Q(`(${TFS}.lastBuy=0,1)`); t0 = await A.mark(); await tick(); const okv = await waitBuys(b0 + 1); await A.idle(); await sleep(300); sy = await A.says(t0);
  T('เจ้าของอยู่หมู่บ้านลำธารใส: ชาวเมืองยังแวะซื้อและเจ้าของได้ยิน', okv && sy.some(x => /เสี่ยวชุนแวะมาที่กิจการ/.test(x)), sy); await A.tp(X0 + 300, Y0 + 301);
  c = await chkOf(A); T('CHK สะอาดหลังทดสอบชาวเมืองซื้อของ', c.length === 0, c); await Q(`(${TFS}.shop=0,1)`);
  // ---------- สำนักจัดหางาน ----------
  const LAB = [X0 + 310, Y0 + 321]; const lab = async () => { await A.play(); await A.tp(LAB[0], LAB[1]); return ent(A) };
  await Q('(S.rj200.reg=0,1)'); t0 = await A.mark(); s = await lab(); sy = await A.says(t0); T('ยังไม่ขึ้นทะเบียนราษฎร์: ฝากตัวไม่ได้', s.mode === 'play' && sy.some(x => /ขึ้นทะเบียนราษฎร์ที่ศาลาทะเบียนราษฎร์ก่อน จึงจะฝากตัวทำงานได้/.test(x)), sy);
  await Q("(S.rj200.reg=1,Object.keys(S.rj200.xp).forEach(k=>{S.rj200.xp[k]=0}),S.rj200.wage=0,S.rj200.hire='',1)"); s = await lab();
  T('สำนักจัดหางาน: เมนู 20 ข้อ (สถานะ 18 อาชีพ และคำอธิบาย)', s.rj === 'labor' && s.items.length === 20 && /ยังไม่ได้ฝากตัวทำงานที่ไหน/.test(s.items[0]) && /^ลูกมือปรุงชา ยังฝากตัวไม่ได้ ต้องมีฝีมือขั้น 2/.test(s.items[1]) && !s.items.some(x => /ค้าขาย/.test(x)), s.items);
  t0 = await A.mark(); await pick(A, /^ลูกมือเก็บใบชา/); sy = await A.says(t0); T('ฝีมือขั้น 1: ฝากตัวไม่ได้', (await A.rj()).hire === '' && sy.some(x => /ยังฝากตัวไม่ได้/.test(x)), sy);
  await Q('(S.rj200.xp.leaf=30,1)'); s = await lab(); t0 = await A.mark(); await pick(A, /^ฝากตัวเป็นลูกมือเก็บใบชา ฝีมือขั้น 2 ค่าแรงชั่วโมงละ 16/); sy = await A.says(t0); o = await A.rj();
  T('ฝีมือขั้น 2: ฝากตัวได้', o.hire === 'leaf' && s.mode === 'menu' && (await A.st()).mode === 'play' && sy.some(x => /นายหน้าถังจดชื่อเจ้าเป็นลูกมือเก็บใบชา/.test(x) && /ชั่วโมงละ 16 อีแปะ/.test(x)), [o.hire, sy]);
  await sleep(2600); T('อยู่ในเกมต่อเนื่อง: ไม่ได้ค่าแรง', (await A.rj()).wage === 0);
  t0 = await A.mark(); await Q('(S.rj200.seenT=HOOK.vc().srvNow()-3*3600000,1)'); for (let i = 0; i < 30 && !(await A.rj()).wage; i++) await sleep(200); await sleep(2600); sy = await A.says(t0);
  T('ไม่อยู่ 3 ชั่วโมง: ได้ค่าแรง 48 และได้ยินคำบอก', (await A.rj()).wage === 48 && sy.some(x => /ระหว่างที่เจ้าไม่อยู่ 3 ชั่วโมง 0 นาที เจ้าทำงานเป็นลูกมือเก็บใบชา/.test(x) && /ได้ค่าแรง 48 อีแปะ/.test(x)), [(await A.rj()).wage, sy]);
  await Q('(S.rj200.seenT=HOOK.vc().srvNow()-100*3600000,1)'); for (let i = 0; i < 30 && (await A.rj()).wage === 48; i++) await sleep(200); T('ไม่อยู่ 100 ชั่วโมง: นับแค่ 12 ชั่วโมง', (await A.rj()).wage === 48 + 192, (await A.rj()).wage);
  await Q('(S.rj200.seenT=HOOK.vc().srvNow()-9*60000,1)'); await sleep(2600); T('ไม่อยู่ 9 นาที: ไม่ได้ค่าแรง', (await A.rj()).wage === 240);
  await Q('(S.rj200.seenT=HOOK.vc().srvNow()+3600000,1)'); await sleep(2600); o = await A.rj(); T('เวลาในเซฟอยู่ในอนาคต: ไม่ได้ค่าแรง และเวลาถูกดึงกลับ', o.wage === 240 && Math.abs(o.seenT - Date.now()) < 120000, [o.wage, o.seenT - Date.now()]);
  await A.play(); await A.press('-', 300); s = await A.st(); T('สมุดอาชีพบอกงานฝากตัวและค่าแรงรอรับ', s.items.some(x => /เจ้าฝากตัวเป็นลูกมือเก็บใบชาไว้ที่สำนักจัดหางาน/.test(x) && /มีค่าแรงรอรับ 240 อีแปะ/.test(x)), s.items.slice(-6)); await A.play();
  cash0 = (await A.rj()).cash; s = await lab(); T('มีค่าแรงรอรับ: ข้อแรกคือรับค่าแรง', /^รับค่าแรงที่นายหน้าเก็บไว้ให้ 240 อีแปะ/.test(s.items[0]) && s.items.length === 21, s.items.slice(0, 3));
  t0 = await A.mark(); for (let i = 0; i < 9; i++) await A.press('enter', 80); await sleep(500); o = await A.rj(); sy = await A.says(t0);
  T('รับค่าแรง: ได้เงินครั้งเดียวแม้กด Enter รัว และงานฝากตัวไม่ถูกเลิกเอง', o.cash === cash0 + 240 && o.wage === 0 && o.hire === 'leaf' && sy.some(x => /นายหน้าถังนับค่าแรงให้เจ้า 240 อีแปะ/.test(x)), [o.cash, cash0, o.wage, o.hire, sy]);
  // ออกเกมแล้วเข้าใหม่: ค่าแรงช่วงที่ไม่อยู่
  await Q('(S.rj200.seenT=HOOK.vc().srvNow()-2*3600000,save(),1)'); await sleep(300); await A.reload(); await A.focus(); for (let i = 0; i < 40 && (await A.rj()).wage < 32; i++) await sleep(250);
  o = await A.rj(); T('โหลดเกมใหม่หลังไม่อยู่ 2 ชั่วโมง: ค่าแรง 32 รอรับ งานฝากตัวยังอยู่', o.wage === 32 && o.hire === 'leaf', [o.wage, o.hire]);
  T('โหลดใหม่: ชาวเมืองและมิตรภาพอยู่ครบ', o.tf.lin.fr === 69 && o.tf.lin.rw === 1 && o.tf.bo.fr === 67 && o.biz && o.biz.n === 'ร้านปลาทดสอบ', [o.tf.lin, o.tf.bo.fr]);
  await Q(`(${TFS}.shop=0,1)`); s = await lab(); await pick(A, /^ตอนนี้เจ้าฝากตัวเป็นลูกมือเก็บใบชา/); s = await A.st(); T('เลิกฝากตัว: ถามยืนยัน ตัวเลือกแรกคือไม่', s.rj === 'yn' && s.items[0] === 'ไม่' && s.i === 0, s);
  await A.press('enter', 300); T('ตอบไม่: ยังฝากตัวอยู่ กลับเมนูสำนักจัดหางาน', (await A.rj()).hire === 'leaf' && (await A.st()).rj === 'labor'); await pick(A, /^ตอนนี้เจ้าฝากตัวเป็นลูกมือเก็บใบชา/); await A.press('down', 150); await A.press('enter', 300); T('ตอบใช่: เลิกฝากตัว ค่าแรงที่ยังไม่รับยังอยู่', (await A.rj()).hire === '' && (await A.rj()).wage === 32);
  // ---------- โรงน้ำชาชุดขยาย ----------
  await A.play(); await Q(`(S.rj200.cash=300,S.rj200.rep=0,S.rj200.up=0,S.rj200.stock.lj=40,S.rj200.stock.jh=40,S.rj200.stock.honey=40,S.rj200.stock.water=60,S.rj200.stock.coal=60,tele(${CX},${TY0 + 11},'t'),1)`); await sleep(500); await A.press('enter', 300); s = await A.st();
  T('เคาน์เตอร์: เมนูเตรียมของ 10 รายการ มีขยายแผงและลูกค้าประจำ', s.t === 'เคาน์เตอร์แผงชาของเจ้า' && s.items.length === 10 && /^ขยายแผง ให้รับลูกค้าได้ 5 คนพร้อมกัน ตอนนี้ 4 คน ค่าขยาย 400 อีแปะ ต้องมีชื่อเสียงแผง 20/.test(s.items[8]) && /^ลูกค้าประจำของแผง 0 จาก 10 แบบ/.test(s.items[9]), s.items.slice(7));
  t0 = await A.mark(); await pick(A, /^ขยายแผง/); sy = await A.says(t0); T('ขยายแผง: ชื่อเสียงไม่ถึง', sy.some(x => /ชื่อเสียงแผงยังไม่ถึง 20/.test(x)) && (await A.rj()).up === 0, sy);
  await Q('(S.rj200.rep=25,1)'); t0 = await A.mark(); await pick(A, /^ขยายแผง/); sy = await A.says(t0); T('ขยายแผง: เงินไม่พอ', sy.some(x => /เงินไม่พอค่าขยายแผง ต้องใช้ 400/.test(x)) && (await A.rj()).up === 0, sy);
  await Q('(S.rj200.cash=1000,1)'); await pick(A, /^ขยายแผง/); s = await A.st(); T('ขยายแผง: ถามยืนยัน ตัวเลือกแรกคือไม่', s.rj === 'yn' && s.items[0] === 'ไม่' && s.i === 0, s);
  await A.press('enter', 300); o = await A.rj(); s = await A.st(); T('ตอบไม่: ไม่เสียเงิน กลับเมนูเตรียมของ', o.up === 0 && o.cash === 1000 && s.t === 'เคาน์เตอร์แผงชาของเจ้า', [o.up, o.cash, s.t]);
  await pick(A, /^ขยายแผง/); await A.press('down', 150); t0 = await A.mark(); await A.press('enter', 400); o = await A.rj(); sy = await A.says(t0); s = await A.st();
  T('ตอบใช่: จ่าย 400 แผงรับได้ 5 คน', o.up === 1 && o.cash === 600 && sy.some(x => /ตอนนี้รับลูกค้าได้ 5 คนพร้อมกัน/.test(x)) && /^ขยายแผง ให้รับลูกค้าได้ 6 คน/.test(s.items[8]), [o.up, o.cash, sy, s.items[8]]);
  await pick(A, /^ลูกค้าประจำของแผง/); s = await A.st(); T('รายชื่อลูกค้า 10 แบบ', s.items.length === 11 && /พอใจฝีมือเจ้าแล้ว 0 ครั้ง อีก 5 ครั้ง/.test(s.items[0]), s.items.slice(0, 2)); await A.press('esc', 300);
  await pick(A, /^เปิดแผง/, 500); o = await A.rj(); let ses = await Q(`(()=>{const s=${R}.ses();return s?{cap:s.cap,ev:s.ev,rent:s.rent}:null})()`);
  T('เปิดแผงระดับ 2: ค่าเช่า 32 ที่นั่ง 5 มีเหตุการณ์รอ', o.cash === 600 - 32 && ses && ses.cap === 5 && ses.rent === 32 && ses.ev.k === '' && ses.ev.at >= 60000 && ses.ev.at <= 190000 && ses.ev.end === 0, [o.cash, ses]);
  await Q(`(${R}.ses().ev.at=1e12,1)`);
  // ลูกค้าประจำ
  const cust = (per, x) => Q(`(()=>{const s=${R}.ses();s.cust.push(Object.assign({id:9000+s.cust.length+Math.floor(Math.random()*1e6),per:${per},rec:'lj',line:'ทดสอบ',st:'ready',w:0,pat:90000,opt:['lj','jh'],rem:[],mist:0,pen:0,used:1,boil:null,reg:0},${JSON.stringify(x || {})}));return 1})()`);
  await Q('(S.rj200.pv.p3=4,S.rj200.robe=0,1)'); await Q(`(${R}.ses().deco=0,${R}.ses().cust.length=0,1)`); await cust(3); cash0 = (await A.rj()).cash; t0 = await A.mark(); await A.press('3', 400); sy = await A.says(t0); o = await A.rj();
  T('เสิร์ฟ 5 ดาวครั้งที่ 5: กลายเป็นลูกค้าประจำ', o.pv.p3 === 5 && o.cash === cash0 + 9 + 3 && sy.some(x => /จอมยุทธ์พเนจรติดใจฝีมือชงชาของเจ้า กลายเป็นลูกค้าประจำ/.test(x)), [o.pv, o.cash - cash0, sy]);
  await cust(3, { reg: 1 }); cash0 = o.cash; await A.press('3', 400); o = await A.rj(); T('ลูกค้าประจำให้ทิปเพิ่ม 2 ใน 10', o.cash === cash0 + 9 + Math.ceil((3 + 1) * 1.2) && o.pv.p3 === 6, o.cash - cash0);
  await cust(5, { mist: 2 }); await A.press('3', 400); T('ได้ 3 ดาว: ไม่นับเป็นความพอใจ', (await A.rj()).pv.p5 === 0);
  await Q(`(Object.keys(S.rj200.pv).forEach(k=>{S.rj200.pv[k]=5}),${R}.ses().cust.length=0,${R}.ses().next=0,1)`); t0 = await A.mark(); let cu = null; for (let i = 0; i < 30 && !cu; i++) { await sleep(150); cu = await Q(`(()=>{const c=${R}.ses().cust[0];return c?{per:c.per,rec:c.rec,line:c.line,reg:c.reg,pat:c.pat}:null})()`) } sy = await A.says(t0);
  const FAV = await Q(`${TT}.FAV`); T('ลูกค้าประจำเดินเข้า: สั่งชาที่ชอบถ้าเจ้ารู้สูตร พูดว่าเหมือนเคย รอได้นานขึ้น', cu && cu.reg === 1 && /^มาอีกแล้ว ขอ.+เหมือนเคย$/.test(cu.line) && (['lj', 'jh'].includes(FAV[cu.per]) ? cu.rec === FAV[cu.per] : ['lj', 'jh'].includes(cu.rec)) && cu.pat >= (75000 + 5000) * 1.2 - 1 && sy.some(x => /ลูกค้าประจำ เดินเข้ามาที่แผง/.test(x)), [cu, sy]);
  await A.press('7', 300); sy = await A.says(t0); T('สถานะละเอียดบอกที่นั่งและลูกค้าประจำ', sy.some(x => /แผงรับลูกค้าได้ 5 คนพร้อมกัน ลูกค้าประจำ 10 แบบ/.test(x)), sy.slice(-2));
  // เหตุการณ์ในร้าน
  await Q(`(${R}.ses().ev={k:'',at:0,until:0,end:0},1)`); t0 = await A.mark(); let ek = ''; for (let i = 0; i < 20 && !ek; i++) { await sleep(150); ek = await Q(`${R}.ses().ev.k`) } sy = await A.says(t0); const EV = await Q(`${TT}.EV`);
  T('เหตุการณ์ในร้านเริ่ม: บอกด้วยเสียง เมนูหน้าแผงยังอยู่', !!EV[ek] && sy.some(x => x === EV[ek].say) && (await A.st()).rj === 'thfront', [ek, sy]);
  await Q(`(${R}.ses().ev.until=0,1)`); t0 = await A.mark(); for (let i = 0; i < 20 && !(await Q(`${R}.ses().ev.end`)); i++) await sleep(150); sy = await A.says(t0); T('เหตุการณ์ในร้านจบ: บอกด้วยเสียงครั้งเดียว', sy.filter(x => x === EV[ek].end).length === 1, sy);
  await sleep(1200); T('เหตุการณ์มีรอบละครั้ง', (await A.says(t0)).filter(x => Object.keys(EV).some(k => x === EV[k].say || x === EV[k].end)).length === 1);
  await Q(`(${R}.ses().ev={k:'story',at:0,until:1e12,end:0},${R}.ses().cust.length=0,${R}.ses().streak=0,1)`); await cust(0); cash0 = (await A.rj()).cash; await A.press('3', 400); o = await A.rj();
  T('ช่วงนักเล่านิทาน: ทิปเพิ่ม 3 ใน 10 (ลูกค้าประจำอีก 2 ใน 10 ไม่นับเพราะคนนี้ไม่ได้ติดป้าย)', o.cash === cash0 + 9 + Math.ceil(3 * 1.3), o.cash - cash0);
  await Q(`(${R}.ses().ev={k:'caravan',at:0,until:1e12,end:0},${R}.ses().cust.length=0,${R}.ses().next=0,1)`); await sleep(1100); const nx = await Q(`${R}.ses().next`);
  T('ช่วงขบวนพ่อค้า: ลูกค้าคนถัดไปมาเร็วขึ้นครึ่งหนึ่ง', nx > 0 && nx <= 1.3 * (22000 - 25 * 150) * .93 * .5 + 1, nx);
  await Q(`(${R}.ses().ev={k:'rain',at:0,until:1e12,end:0},${R}.ses().cust.forEach(c=>{c.w=0}),1)`); const a0 = await Q(`${R}.ses().act`); await sleep(3000); const rw = await Q(`[${R}.ses().act,${R}.ses().cust[0]?${R}.ses().cust[0].w:-1]`);
  T('ช่วงฝนตั้งเค้า: ลูกค้ารอได้นานขึ้นเท่าตัว', rw[1] > 0 && Math.abs(rw[1] / (rw[0] - a0) - .5) < .2, [rw, a0]);
  // ค่าเสียของแผงที่เปิดอยู่: ตัวซ่อมแก้ เกมไม่ค้าง
  await Q(`(${R}.ses().cap='x',${R}.ses().ev=5,1)`); await sleep(4500); ses = await Q(`(()=>{const s=${R}.ses();return s?{cap:s.cap,ev:s.ev}:null})()`); T('ที่นั่งและเหตุการณ์เสีย: ตัวซ่อมแก้ แผงยังเปิด', ses && ses.cap === 5 && ses.ev && ses.ev.end === 1 && ses.ev.k === '', ses);
  for (let i = 0; i < 40; i++) await A.press(String(1 + (i * 7) % 9), 30); await sleep(500); await A.play(); await Q(`(${R}.ses()&&${TT}.sesEnd('ทดสอบ'),1)`);
  c = await chkOf(A); T('CHK สะอาดหลังทดสอบโรงน้ำชา', c.length === 0, c);
  // ---------- เซฟเก่า เซฟเสีย ----------
  const fix0 = await Q(`${R}.fix`); await Q("(['up','wage','pv','hire','seenT','tf','tfT'].forEach(k=>{delete S.rj200[k]}),1)"); await sleep(3200); o = await A.rj(); c = await chkOf(A);
  T('เซฟรอบ 201 (ไม่มีช่องรอบ 202): ได้ค่าเริ่มต้น ไม่นับเป็นการซ่อม ไม่ถูกฟ้อง', o.up === 0 && o.hire === '' && Object.keys(o.tf).length === 8 && Object.keys(o.pv).length === 10 && (await Q(`${R}.fix`)) === fix0 && c.length === 0, [Object.keys(o), (await Q(`${R}.fix`)) - fix0, c]);
  await Q("(S.rj200.tf=5,S.rj200.hire='zz',S.rj200.up=99,S.rj200.wage=-5,S.rj200.pv.p2=NaN,S.rj200.seenT='x',1)"); await sleep(4500); o = await A.rj(); c = await chkOf(A);
  T('ค่ารอบ 202 เสียทุกช่อง: ตัวซ่อมแก้ครบ', o.up === 3 && o.wage === 0 && o.hire === '' && o.pv.p2 === 0 && typeof o.seenT === 'number' && Object.keys(o.tf).length === 8 && o.tf.lin.sk === 1 && c.length === 0, [o.up, o.wage, o.hire, o.pv, c]);
  await Q("(S.rj200.tf.gao.c=NaN,S.rj200.tf.gao.sk=0,delete S.rj200.tf.lan,1)"); await sleep(4500); o = await A.rj(); T('ค่าของชาวเมืองเสียบางช่อง: แก้เฉพาะช่องนั้น', o.tf.gao.c === 45 && o.tf.gao.sk === 1 && !!o.tf.lan && o.tf.lan.sk === 1, [o.tf.gao, o.tf.lan]);
  // ---------- ทะเบียนตัวกัน ----------
  const gn = await Q(`${R}.G.n()`); console.log('  ตัวกันรอบ 202', JSON.stringify(gn)); T('จำนวนตัวกันรอบ 202', gn.rules >= 750 && gn.fix >= 290 && gn.self >= 2000, gn);
  T('ข้อทดสอบตัวเองผ่านทุกข้อ', (await Q(`${R}.G.selfT()`)).length === 0, await Q(`${R}.G.selfT()`));
  let d = await A.dgh(); T('DGH สะอาด', d.filter(x => !/อสูรเดินเตร่/.test(x)).length === 0, d);
  // ---------- B202-01 ตัวตรวจลมบนฟ้า ----------
  const wind = await Q("(()=>{const f=CHK.find(q=>/ลงพื้นแล้วแต่เสียงลม/.test(String(q))),W=window.__AUDIO.WIND,fl=S.fl,al=S.alt;S.fl=false;S.alt=0;const R=[];W.gT=0;W.lvl=.3;R.push(f().some(x=>/ลงพื้นแล้วแต่เสียงลม/.test(x)));W.lvl=.3;W.gT=Date.now()-2000;R.push(f().some(x=>/ลงพื้นแล้วแต่เสียงลม/.test(x)));W.lvl=0;R.push(f().some(x=>/ลงพื้นแล้วแต่เสียงลม/.test(x)),W.gT);S.fl=fl;S.alt=al;return R})()");
  T('ลมบนฟ้า: เห็นครั้งแรกหลังลงพื้นยังไม่ฟ้อง ค้างจริงจึงฟ้อง หายแล้วล้างตัวจับเวลา', wind && wind[0] === false && wind[1] === true && wind[2] === false && wind[3] === 0, wind);
  // ---------- โทรศัพท์ ----------
  const pctx = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 400, height: 800 }, hasTouch: true, isMobile: true });
  const P = wrap(await H.client('ทดสอบมือถือเมือง', 'townp@test.x', { ctx: pctx }));
  const btns = () => P.page.evaluate(() => [...document.querySelectorAll('#mobmain button,#mobctx button')].map(e => e.textContent));
  const waitB = async re => { for (let i = 0; i < 40; i++) { const L = await btns(); if (L.some(x => re.test(x))) return L; await sleep(200) } return btns() };
  const tap = async re => P.page.evaluate(src => { const r = new RegExp(src); const b = [...document.querySelectorAll('#mobmain button,#mobctx button')].find(e => r.test(e.textContent)); if (!b) return null; b.click(); return b.textContent }, re.source);
  await P.ev(`(mode='play',mn=null,${TT}.D(),S.rj200.reg=1,S.rj200.w=1,${TFS}.shop=0,tele(${X0 + D('chun').x},${Y0 + D('chun').y + 1},'t'),1)`); await sleep(900); await P.ev('(mode="play",mn=null,A.enter(),render(),renderMob(),1)'); let L = await waitB(/^ทักทายเสี่ยวชุน/);
  T('โทรศัพท์: เมนูคุยกับชาวเมืองเป็นปุ่มแตะได้', L.some(x => /^ทักทายเสี่ยวชุน/.test(x)) && L.some(x => /^ให้ของขวัญจากตะกร้า/.test(x)) && L.some(x => /^มิตรภาพ ระดับ 0/.test(x)), L.slice(0, 8));
  await tap(/^ทักทายเสี่ยวชุน/); L = await waitB(/มี 12 แต้ม/); T('โทรศัพท์: แตะทักทายแล้วปุ่มมิตรภาพอัปเดต', L.some(x => /^มิตรภาพ ระดับ 0 คนแปลกหน้า มี 12 แต้ม/.test(x)) && (await P.rj()).tf.chun.fr === 12, L.slice(0, 8));
  await tap(/✖ ปิดเมนูนี้/); await sleep(400); await P.ev(`(tele(${LAB[0]},${LAB[1]},'t'),mode='play',mn=null,1)`); await sleep(700); await P.ev('(A.enter(),render(),renderMob(),1)'); L = await waitB(/^ถามเรื่องงานฝากตัว/);
  T('โทรศัพท์: เมนูสำนักจัดหางานเป็นปุ่ม', L.some(x => /^ตอนนี้เจ้ายังไม่ได้ฝากตัวทำงานที่ไหน/.test(x)) && L.some(x => /^ถามเรื่องงานฝากตัว/.test(x)), L.slice(0, 6));
  c = await chkOf(P); T('โทรศัพท์: CHK สะอาด', c.length === 0, c);
  // ---------- ปิดท้าย ----------
  await sleep(4500); c = await chkOf(A); T('CHK สะอาดตอนปิดท้าย', c.length === 0, c); c = await chkOf(B); T('CHK เครื่องผู้ซื้อสะอาด', c.length === 0, c);
  T('ไม่มี error ในคอนโซล (ยกเว้นคำฟ้องของตัวตรวจต่อค่าเสียที่ชุดทดสอบฉีดเอง)', A.errs(/PERMISSION_DENIED|permission|เซิร์ฟเวอร์ไม่รับการเขียนของกิจการ|จำนวนที่นั่งของแผงชาที่เปิดอยู่|ค่าในเซฟผิด|ในเซฟของดาวเหรินเจียน|ของชาวเมือง/i).length === 0 && B.errs().length === 0 && P.errs().length === 0, [A.errs(/PERMISSION_DENIED|permission|เซิร์ฟเวอร์ไม่รับการเขียนของกิจการ|จำนวนที่นั่งของแผงชาที่เปิดอยู่|ค่าในเซฟผิด|ในเซฟของดาวเหรินเจียน|ของชาวเมือง/i).slice(0, 4), B.errs().slice(0, 3), P.errs().slice(0, 3)]);
  T('ตัวนับผิดพลาดของบล็อกเป็น 0', (await Q(`${R}.err`)) === 0 && (await B.ev(`${R}.err`)) === 0, [await Q(`${R}.err+' '+${R}.last`)]);
  await H.close(); process.exit(done('ชาวเมือง สำนักจัดหางาน และโรงน้ำชาชุดขยาย') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
