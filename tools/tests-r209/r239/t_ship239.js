// รอบ 239: เรือเหาะส่วนตัวทั้งเส้นทาง แบบเดียวกับที่ผู้เล่นเจอจริง (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// ต้นเรื่อง: บั๊ก B239-01 หลังรอบ 237 เมนูเดินทางไกลของเรือเหาะไม่มีปลายทางข้ามทะเลไปดินแดนใจกลางบนเว็บจริง
// เพราะจุด ...window.__NL77 ไม่ถูกย้ายเข้าช่องส่วนตัว และชุดทดสอบเดิมเปิดเกมแบบเข้ากันได้จึงไม่เห็น ชุดนี้ตั้ง IPO_PRIV เอง
// ใช้: node tools/tests-r209/r239/t_ship239.js [ไฟล์เกม]   ผู้เล่น 1 คน ราว 3 นาที ต้องผ่านครบ 23 ข้อ
// ตั้ง SHIP239_FULL=1 เพื่อรอเวลาเดินทางข้ามทะเลจริงทั้งเที่ยว (ราว 6 นาทีต่อเที่ยว) แทนการเลื่อนเวลาถึงที่หมาย
'use strict';
process.env.IPO_PRIV = '1';
const path = require('path');
const TD = path.join(__dirname, '..'), GAME = path.join(__dirname, '../../../index.html');
const { mk, wrap, sleep } = require(path.join(TD, 'r201/lib'));
const FULL = process.env.SHIP239_FULL === '1', ID = 's18_3';
let pass = 0, fail = 0; const T = (n, ok, d) => { if (ok) pass++; else fail++; console.log((ok ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (ok ? '' : ' :: ' + JSON.stringify(d === undefined ? null : d).slice(0, 900))) };
(async () => {
  const H = await mk(process.argv[2] || GAME, {});
  const A = wrap(await H.client('ผู้ลองเรือสองสามเก้า', 'ship239@test.x', {})); await sleep(1500);
  await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}try{document.getElementById('app').focus()}catch(e){}return 1})()");
  const key = async (k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 350 : gap) };
  const hold = async (k, ms) => { await A.page.keyboard.down(k); await sleep(ms); await A.page.keyboard.up(k); await sleep(250) };
  const hear = async (f, ms) => { const t0 = await A.mark(); await f(); if (ms) await sleep(ms); return (await A.says(t0)).map(String) };
  const pick = async re => { const m = await A.st(); if (m.mode !== 'menu' || !m.items) return { err: 'ไม่มีเมนู', m }; const i = m.items.findIndex(t => re.test(t || '')); if (i < 0) return { err: 'ไม่พบรายการ', items: m.items, t: m.t }; await A.ev(`(mn.i=${i},1)`); await key('Enter', 450); return { t: m.t, i, items: m.items } };
  const wait = async (cond, ms) => { const end = Date.now() + (ms || 20000); while (Date.now() < end) { if (await A.ev(cond)) return true; await sleep(250) } return false };
  const snap = () => A.ev(`({shp:S.shp?[S.shp.x,S.shp.y,S.shp.z]:null,me:[S.x,S.y],z:(zoneAt(S.x,S.y)||{}).id,drv:{on:!!window.__DRV.on,mode:window.__DRV.mode},bf:bfOf('${ID}'),eng:!!window.__SHENG.on,voy:S.voy77?{to:S.voy77.to,k:S.voy77.k,left:Math.round((S.voy77.end-Date.now())/1000)}:null})`);
  // เข้าเรือจากข้างนอก: ยืนใต้ประตู 1 ก้าว เดินขึ้น แล้วกด Enter
  const board = async () => { await A.play(); const p = await A.ev('S.shp'); await A.ev(`(posAllow(),S.x=${p.x},S.y=${p.y + 1},S.f=0,posNote(),1)`); await sleep(250); await hold('ArrowUp', 120); return hear(() => key('Enter', 900), 400) };
  // เข้าห้องบังคับเรือจากดาดฟ้า แล้วเปิดเมนูห้อง
  const toCtl = async () => { await A.play(); let z = (await A.st()).z; if (!/^bd_shr/.test(z || '')) { const c = await A.ev("(()=>{const z=zoneAt(S.x,S.y);const w=z&&W.find(w=>w.shr==='ctl'&&w.z===z.id);return w?{x:w.x,y:w.y}:null})()"); if (!c) return { mode: 'x', err: 'ไม่พบประตูห้องบังคับเรือ', z }; await A.ev(`(posAllow(),S.x=${c.x},S.y=${c.y + 1},S.f=0,posNote(),1)`); await sleep(250); await hold('ArrowUp', 120); await key('Enter', 900) }
    const q = await A.ev("(()=>{const z=zoneAt(S.x,S.y);const w=z&&/^bd_shr/.test(z.id)&&W.find(w=>w.shr==='ctl'&&w.z===z.id);if(!w)return {err:'ไม่อยู่ในห้องบังคับเรือ',z:z&&z.id};posAllow();S.x=w.x;S.y=w.y+3;S.f=0;posNote();return 1})()"); if (q !== 1) return Object.assign({ mode: 'x' }, q); await sleep(250); await hold('ArrowUp', 120); await key('Enter', 800); return A.st() };

  await A.ev(`(()=>{S.gold=(S.gold||0)+50000000000;S.step=Math.max(S.step||0,12);add('${ID}',1);return 1})()`);
  const spot = await A.ev(`(()=>{const F=window.__SHIP.fit,t=window.__SHIP.tOf('${ID}');for(let r=0;r<=300;r+=4)for(let a=-r;a<=r;a+=4)for(const b of [-r,r])for(const q of [[S.x+a,S.y+b],[S.x+b,S.y+a]]){if(q[0]<0||q[1]<0)continue;if(F(t,q[0],q[1]-4)==='')return q}return null})()`);
  await A.tp(spot[0], spot[1]); await sleep(500); await A.ev('(S.f=0,1)');
  // ก วางเรือจากกระเป๋าด้วยปุ่มจริง
  await key('i', 500); let r = await pick(/เรือเหาะ/); r = await pick(/^ใช้/); let y = await hear(async () => { r = await pick(/วางเรือเหาะลงบนพื้น/) }, 800); let s = await snap();
  T('ก1 เปิดกระเป๋า เลือกเรือ กดใช้ แล้ววางเรือลงพื้นได้', !!s.shp && y.some(t => /ลงบนพื้นแล้ว ประตูขึ้นเรืออยู่ห่าง/.test(t)), { r, y, s });
  y = await board(); s = await snap();
  T('ก2 เดินไปที่ประตูเรือ กด Enter แล้วขึ้นมาบนดาดฟ้า', s.z === 'bd_sh3' && y.some(t => /ขึ้นมาบนดาดฟ้า/.test(t)), { y, s });
  let m = await toCtl();
  T('ก3 ห้องบังคับเรือเปิดเมนูได้ครบ 7 รายการ', m.mode === 'menu' && m.items && m.items.length === 7 && /ห้องบังคับเรือ/.test(m.t || ''), m);
  // ข เติมหิน สตาร์ท ขับ
  y = await hear(async () => { r = await pick(/เติมหินวิญญาณ/); r = await pick(/^เติมพอบิน 1 ชั่วโมง/); r = await pick(/^จ่ายด้วยหินวิญญาณระดับต่ำ/) }, 500); s = await snap();
  T('ข1 เติมหินวิญญาณใส่เรือได้ (พอบิน 1 ชั่วโมง) หินในเรือเพิ่มตามจำนวน', s.bf === 3600000 && y.some(t => /ใส่หินวิญญาณเข้าค่ายกลขับเคลื่อนของเรือแล้ว/.test(t)), { y: y.slice(-2), s });
  m = await toCtl(); y = await hear(async () => { r = await pick(/สตาร์ทเครื่องเรือ/) }, 1200); s = await snap();
  T('ข2 สตาร์ทเครื่องเรือได้', s.eng === true && y.some(t => /สตาร์ทเครื่องเรือแล้ว/.test(t)), { y, s });
  m = await toCtl(); y = await hear(async () => { r = await pick(/นั่งลงที่หางเสือ/) }, 1200); s = await snap();
  T('ข3 นั่งที่หางเสือได้', s.drv.on && s.drv.mode === 'ship' && y.some(t => /นั่งลงที่หางเสือแล้ว/.test(t)), { y, s });
  const s0 = s; y = await hear(() => hold('ArrowUp', 5000), 300); s = await snap();
  T('ข4 กดลูกศรขึ้นค้าง เรือแล่นจริง ตำแหน่งเรือเปลี่ยน หินลด เกมบอกเกียร์', Math.hypot(s.shp[0] - s0.shp[0], s.shp[1] - s0.shp[1]) >= 10 && s.bf < s0.bf && y.some(t => /เกียร์/.test(t)), { s0, s, y });
  y = await hear(() => hold('ArrowDown', 6000), 300); const y2 = await hear(() => key('r', 600), 400);
  T('ข5 เบรกจนเรือหยุด และกด R ฟังตำแหน่งเรือได้', y.some(t => /เรือหยุดนิ่ง/.test(t)) && y2.some(t => /เรืออยู่ที่ x \d+ y \d+/.test(t)), { y, y2 });
  y = await hear(() => key('d', 900), 900); s = await snap();
  T('ข6 กด D ลุกจากหางเสือ', !s.drv.on && y.some(t => /ลุกจากหางเสือ/.test(t)), { y, s });
  // ค เมนูเดินทางไกลจากทวีปรอบนอก ต้องมีปลายทางข้ามทะเล
  const gates = await A.ev(`(()=>{try{return window.__NL77.extra([],'${ID}').map(e=>e.t)}catch(e){return 'ERR '+e.message}})()`);
  m = await toCtl(); y = await hear(async () => { r = await pick(/^เดินทางไกล/) }, 600); m = await A.st();
  const sea = (m.items || []).filter(t => /^ข้ามทะเลไปดินแดนใจกลาง/.test(t || ''));
  T('ค1 เมนูเดินทางไกล (จอดในหมู่บ้าน) มีปลายทางข้ามทะเลไปดินแดนใจกลางครบทุกท่า และอยู่บนสุดของรายการ', Array.isArray(gates) && gates.length >= 1 && sea.length === gates.length && /^ข้ามทะเลไปดินแดนใจกลาง/.test((m.items || [])[0] || ''), { gates, sea, n: m.items && m.items.length, first: m.items && m.items[0] });
  T('ค2 เมนูเดียวกันยังมีปลายทางในทวีปรอบนอก รวมเมืองหลวง', (m.items || []).some(t => /^เมืองหลวงเมฆาคราม ใช้เวลา/.test(t || '')) && m.items.length - sea.length >= 10, { n: m.items && m.items.length });
  // ง แล่นไปเมืองหลวงก่อน (เดินทางไกลในทวีป) แล้วข้ามทะเลจากเมืองหลวง ตามที่ผู้บงการแจ้ง
  y = await hear(async () => { r = await pick(/^เมืองหลวงเมฆาคราม ใช้เวลา/) }, 800);
  T('ง1 เลือกเมืองหลวง เรือออกแล่น', y.some(t => /เรือเร่งเครื่องออกแล่น มุ่งหน้าไป เมืองหลวงเมฆาคราม/.test(t)), { r, y });
  const capOk = await wait("!window.__SHTRV&&!S.trv80", 90000); await sleep(800); s = await snap();
  const capZ = await A.ev("(()=>{const z=Z.find(z=>z.id===(S.shp||{}).z);return z?z.n:null})()");
  T('ง2 เรือถึงเมืองหลวงและจอดได้ ผู้เล่นยังอยู่ในเรือ', capOk && !!s.shp && /เมืองหลวง/.test(capZ || '') && /^bd_sh/.test(s.z || ''), { capOk, capZ, s });
  m = await toCtl(); y = await hear(async () => { r = await pick(/^เดินทางไกล/) }, 600); m = await A.st();
  const sea2 = (m.items || []).filter(t => /^ข้ามทะเลไปดินแดนใจกลาง/.test(t || ''));
  T('ง3 เมนูเดินทางไกลจากเมืองหลวง มีปลายทางข้ามทะเลไปดินแดนใจกลางครบทุกท่า', sea2.length === gates.length && sea2.length >= 1, { sea2, n: m.items && m.items.length, t: m.t });
  y = await hear(async () => { r = await pick(/^ข้ามทะเลไปดินแดนใจกลาง/) }, 1200); s = await snap();
  T('ง4 เลือกข้ามทะเล เรือออกเดินทาง หินถูกหัก', !!s.voy && s.voy.k === 'in' && y.some(t => /เรือเหาะทะยานขึ้นเหนือผิวน้ำ มุ่งหน้าไป/.test(t)), { r, y, s });
  const dest = s.voy && s.voy.to;
  y = await hear(() => key('Shift+V', 700), 400); m = await A.st();
  T('ง5 ระหว่างทาง กด Shift V ฟังสถานะการเดินทางได้', y.length > 0 && y.some(t => /ถึง|เหลือ|ฉีกมิติ/.test(t)), { y, mode: m.mode, t: m.t });
  await A.play();
  const t0 = await A.mark();
  if (!FULL) await A.ev('(S.voy77&&(S.voy77.end=Date.now()+2500),1)');
  const arr = await wait('!S.voy77', FULL ? 460000 : 30000); await sleep(1200); s = await snap(); y = (await A.says(t0)).map(String);
  T('ง6 ถึงดินแดนใจกลาง เรือลงจอดที่ท่าปลายทาง ผู้เล่นยังอยู่ในเรือ' + (FULL ? ' (รอเวลาเดินทางจริง)' : ' (เลื่อนเวลาถึงที่หมาย)'), arr && !!s.shp && dest && s.shp[2] === dest.z && /^bd_sh/.test(s.z || '') && y.some(t => /เรือเหาะลงจอดที่ |เรือเหาะของเจ้าจอดที่ /.test(t)) && !y.some(t => /ไม่มีที่ว่างพอจอดเรือ/.test(t)), { arr, dest, s, y: y.slice(-4) });
  // จ ในดินแดนใจกลาง: แผนที่ทะเล และกลับทวีปรอบนอก
  m = await toCtl(); y = await hear(async () => { r = await pick(/^เดินทางไกล/) }, 700); m = await A.st();
  T('จ1 ในดินแดนใจกลาง เมนูเดินทางไกลเป็นแผนที่ทะเล มีรายการกลับทวีปรอบนอก', m.mode === 'menu' && /กางแผนที่ทะเล/.test(m.t || '') && (m.items || []).some(t => /^กลับทวีปรอบนอก/.test(t || '')), m);
  r = await pick(/^กลับทวีปรอบนอก/); m = await A.st(); const outN = (m.items || []).length;
  y = await hear(async () => { r = await pick(/เมืองหลวงเมฆาคราม/) }, 1200); s = await snap();
  T('จ2 เลือกกลับทวีปรอบนอก เลือกท่าเมืองหลวง เรือออกเดินทางกลับ', outN >= 1 && !!s.voy && s.voy.k === 'out' && y.some(t => /เรือเหาะทะยานขึ้นเหนือผิวน้ำ/.test(t)), { outN, r, y, s });
  if (!FULL) await A.ev('(S.voy77&&(S.voy77.end=Date.now()+2500),1)');
  const back = await wait('!S.voy77', FULL ? 460000 : 30000); await sleep(1200); s = await snap();
  const bz = await A.ev("(()=>{const z=Z.find(z=>z.id===(S.shp||{}).z);return z?z.n:null})()");
  T('จ3 กลับถึงเมืองหลวง เรือจอดได้', back && !!s.shp && /เมืองหลวง/.test(bz || ''), { back, bz, s });
  // ฉ ลงจากเรือ เก็บเรือ
  await A.play(); await A.ev("(()=>{const z=zoneAt(S.x,S.y);if(/^bd_shr/.test(z.id)){const w=W.find(w=>w.shrback&&w.z===z.id);posAllow();S.x=w.x;S.y=w.y-1;S.f=4;posNote()}return 1})()"); await sleep(250);
  if (/^bd_shr/.test((await A.st()).z || '')) await key('Enter', 900);
  const ex = await A.ev("(()=>{const w=W.find(w=>w.shipOut);return w?{x:w.x,y:w.y}:null})()"); await A.ev(`(posAllow(),S.x=${ex.x},S.y=${ex.y - 1},S.f=4,posNote(),1)`); await sleep(250);
  y = await hear(() => key('Enter', 900), 500); s = await snap(); const zo = await A.ev("(()=>{const z=zoneAt(S.x,S.y);return z?{id:z.id,n:z.n,inn:!!z.inn,solid:!!solidAt(S.x,S.y)}:null})()");
  T('ฉ1 เดินไปประตูทางออก กด Enter แล้วลงมายืนบนพื้นข้างเรือในเมืองหลวง', zo && zo.id === s.shp[2] && !zo.inn && !zo.solid && Math.hypot(s.me[0] - s.shp[0], s.me[1] - s.shp[1]) <= 12, { y, s, zo });
  await key('i', 500); r = await pick(/เรือเหาะ/); r = await pick(/^ใช้/); y = await hear(async () => { r = await pick(/เก็บเรือเหาะที่จอดไว้กลับเข้ากระเป๋า/) }, 700);
  const inv = await A.ev(`({shp:S.shp||null,has:S.inv.some(a=>a&&a.id==='${ID}'&&a.q===1)})`);
  T('ฉ2 เก็บเรือกลับเข้ากระเป๋าได้ เรือยังอยู่ในกระเป๋า 1 ลำ', inv.shp === null && inv.has && y.some(t => /เก็บเรือเหาะเข้ากระเป๋าแล้ว/.test(t)), { r, y, inv });
  // ช ไม่มีข้อผิดพลาด
  await A.play(); await sleep(4500);
  const chk = await A.chk(), nlErr = await A.ev('window.__NL77.err'), errs = A.errs();
  T('ช1 ตลอดการทดสอบไม่มีข้อผิดพลาดในคอนโซล ตัวตรวจทุก 4 วินาทีเงียบ ตัวนับข้อผิดพลาดของดินแดนใจกลางเป็นศูนย์', errs.length === 0 && Array.isArray(chk) && chk.length === 0 && nlErr === 0, { errs, chk, nlErr });
  console.log('\nสรุป t_ship239: ผ่าน ' + pass + ' ข้อ ไม่ผ่าน ' + fail + ' ข้อ' + (FULL ? ' (รอเวลาเดินทางจริง)' : ''));
  await H.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ชุดทดสอบล้ม', e && e.stack || e); process.exit(2) });
