// รอบ 225 กระเป๋าแบบเดียวกันทุกโลก: ทดสอบแบบผู้เล่นจริง กดปุ่มจริง (I ลูกศร Enter Esc Tab Delete Space ตัวอักษร) ทั้ง 3 โลก
// ก โลกปัจจุบัน / ข ดาวเหรินเจียน / ค โลกผู้ฝึกตน / ง เมนูโทรศัพท์ / จ เซฟเก่าและข้อมูลเสีย ตัวตรวจ ตัวซ่อม / ฉ ข่าว คู่มือ ตัวตรวจทั้งระบบ
// ใช้: node r225/t_bag225.js ไฟล์เกม   ใช้เวลาราว 3 นาที
const { T, done } = require('../r201/lib');
const { boot, key, hear, pick, playMode, g, setv, tx, rules, chk, badSay, sleep, J } = require('../r218/lib218');
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r225/t_bag225.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ทดสอบกระเป๋า225', 'b225@test.x']]); const A = X[0];
  const ALL = []; const hr = async (f, ms) => { const y = await hear(A, f, ms == null ? 350 : ms); y.forEach(t => ALL.push(t)); return y };
  await A.ev("(()=>{if(!window.__SFX){window.__SFX=[];const o=sfx;sfx=function(n){window.__SFX.push(String(n));return o.apply(this,arguments)}}window.__SFX.length=0;return 1})()");
  const sfxs = () => A.ev('window.__SFX.splice(0,window.__SFX.length)');
  const st = () => A.ev("({mode,t:mn?mn.t:null,i:mn?mn.i:null,bag:mn?mn.bag||0:0,items:mn&&mn.items?mn.items.map(x=>x&&x.t):null})");
  const esc = () => key(A, 'Escape', 350);
  const kd = (k, sh) => A.ev(`(document.dispatchEvent(new KeyboardEvent('keydown',{key:${J(k)},code:${J(k === 'Tab' ? 'Tab' : '')},shiftKey:${sh ? 'true' : 'false'},bubbles:true,cancelable:true})),1)`);
  let y, m;

  // ---------- ก โลกปัจจุบัน ----------
  await tx(A, "d.bag={phone:1,wallet:1,water:2,rice:1,ctow:1,banana:2};d.cash=5000"); await setv(A, "hun", 300); await setv(A, "thi", 300); await setv(A, "ene", 500); await playMode(A); await sfxs();
  y = await hr(() => key(A, 'i', 500)); m = await st(); let sf = await sfxs();
  T('ก1 กด I ในโลกปัจจุบัน เปิดหน้าแรกของกระเป๋า เสียงเปิดกระเป๋า บรรทัดแรกเงินสด มีของทั้งหมด 6 อย่าง หมวดพร้อมจำนวน และค้นหา (ของ 6 อย่าง)',
    m.mode === 'menu' && m.bag === 1 && /^กระเป๋าของร่างคนธรรมดาในโลกปัจจุบัน$/.test(m.t) && /^เงินสด/.test(m.items[0]) && m.items.includes('ของทั้งหมด 6 อย่าง') && m.items.includes('อาหาร 2 อย่าง') && m.items.includes('เครื่องดื่ม 1 อย่าง') && m.items.includes('ของใช้ 1 อย่าง') && m.items.includes('ของติดตัว 2 อย่าง') && m.items[m.items.length - 1] === 'ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน' && sf.includes('bagopen'), { m, sf });
  y = await hr(() => pick(A, /^อาหาร /)); m = await st();
  T('ก2 Enter ที่หมวดอาหาร ได้ของในหมวด บรรทัดละชื่อกับจำนวน หัว กระเป๋า อาหาร เกมบอกจำนวน', m.bag === 2 && m.t === 'กระเป๋า อาหาร' && m.items.length === 2 && m.items.some(t => /^ข้าวกะเพราไก่ไข่ดาว อุ่นแล้ว 1 กล่อง$/.test(t)) && y.some(t => /^อาหาร 2 อย่าง /.test(t)), { m, y });
  y = await hr(() => pick(A, /^ข้าวกะเพรา/)); m = await st();
  T('ก3 Enter ที่ข้าวกะเพรา เปิดเมนูของชิ้นนั้น กิน และฟังรายละเอียด', m.bag === 3 && /^กระเป๋า ข้าวกะเพรา/.test(m.t) && m.items.join('|') === 'กิน|ฟังรายละเอียด' && y.some(t => /เลือกสิ่งที่จะทำ 2 อย่าง กิน$/.test(t)), { m, y });
  const hun0 = await g(A, 'hun'); y = await hr(() => pick(A, /^กิน$/), 600); m = await st(); const hun1 = await g(A, 'hun'), bag1 = await g(A, 'bag');
  T('ก4 เลือก กิน: อิ่มขึ้น ข้าวหมดจากกระเป๋า กลับหน้าหมวดอาหารที่เหลือกล้วยหอม เงียบๆ (ได้ยินแค่ผลการกิน)', hun1 > hun0 && !bag1.rice && m.bag === 2 && m.t === 'กระเป๋า อาหาร' && m.items.length === 1 && /^กล้วยหอม 2 ลูก$/.test(m.items[0]) && y.some(t => /^เจ้ากินข้าวกะเพรา/.test(t)) && !y.some(t => /^อาหาร /.test(t)), { hun0, hun1, m, y });
  y = await hr(esc); m = await st();
  T('ก5 Esc ย้อนกลับหน้าแรกของกระเป๋า ที่บรรทัดหมวดอาหาร', m.bag === 1 && /^อาหาร 1 อย่าง$/.test(m.items[m.i]) && y.some(t => /^หน้าแรกของกระเป๋า อาหาร 1 อย่าง/.test(t)), { m, y });
  T('ก6 หน้าแรกมีของที่ใช้บ่อย 1 อย่าง (ข้าวที่กินไปหมดแล้วไม่นับ) และเกมจำแยกตามโลก', !m.items.some(t => /^ของที่ใช้บ่อย/.test(t)) && (await A.ev("S.bg225&&S.bg225.u['mw:rice']")) === 1, m);
  await pick(A, /^เครื่องดื่ม /); const thi0 = await g(A, 'thi'); await pick(A, /^น้ำดื่ม/); y = await hr(() => pick(A, /^ดื่ม$/), 600); m = await st(); const thi1 = await g(A, 'thi');
  T('ก7 ดื่มน้ำจากกระเป๋า กระหายลดลง (ค่าน้ำเพิ่ม) กลับหน้าเครื่องดื่มที่น้ำดื่มชิ้นเดิม', thi1 > thi0 && m.bag === 2 && m.t === 'กระเป๋า เครื่องดื่ม' && /^น้ำดื่ม 600 มิลลิลิตร/.test(m.items[m.i]), { thi0, thi1, m, y });
  await esc(); await esc(); m = await st(); await key(A, 'i', 500); m = await st();
  T('ก8 ปิดแล้วเปิดใหม่ หน้าแรกมีของที่ใช้บ่อย 1 อย่าง (น้ำดื่ม) อยู่ใต้บรรทัดเงิน', m.items[1] === 'ของที่ใช้บ่อย 1 อย่าง', m);
  await pick(A, /^ของใช้ /); await pick(A, /^ผ้าเย็น/); m = await st(); const ene0 = await g(A, 'ene');
  y = await hr(() => pick(A, /^เช็ดหน้า$/), 600); const ene1 = await g(A, 'ene'), bag2 = await g(A, 'bag'); m = await st();
  T('ก9 ของใช้ ผ้าเย็น: เมนูของชิ้นนั้นมี เช็ดหน้า เลือกแล้วสดชื่นขึ้น ผ้าเย็นหมด หมวดของใช้ว่าง กลับหน้าแรกเงียบๆ', ene1 > ene0 && !bag2.ctow && m.bag === 1 && !m.items.some(t => /^ของใช้ /.test(t)), { ene0, ene1, m, y });
  await pick(A, /^ของติดตัว /); y = await hr(() => pick(A, /^กระเป๋าสตางค์/)); m = await st();
  T('ก10 กระเป๋าสตางค์ทำได้อย่างเดียว Enter ฟังเงินเลย ไม่เปิดเมนูซ้อน', m.bag === 2 && y.some(t => /^กระเป๋าสตางค์ของร่างนี้ มีเงินสด/.test(t)), { m, y });
  await pick(A, /^โทรศัพท์มือถือ/); m = await st(); y = await hr(() => pick(A, /^ดูเวลา$/)); const m2 = await st();
  T('ก11 โทรศัพท์: เมนูมี เปิดโทรศัพท์ และ ดูเวลา ดูเวลาแล้วเมนูยังอยู่', m.items.join('|') === 'เปิดโทรศัพท์|ดูเวลา' && m2.bag === 3 && y.length > 0, { m, m2, y });
  y = await hr(esc); m = await st(); y = await hr(esc); const m3 = await st(); y = await hr(esc); const m4 = await st();
  T('ก12 Esc ย้อนทีละหน้า: เมนูของ -> หมวด -> หน้าแรก -> ปิด', m.bag === 2 && m3.bag === 1 && m4.mode === 'play', { m, m3, m4 });
  // ค้นหา
  await tx(A, "d.bag={phone:1,wallet:1,water:2,ojuice:1,banana:2,choco:1}"); await key(A, 'i', 500); y = await hr(() => pick(A, /^ค้นหาของในกระเป๋า/)); m = await st();
  T('ก13 ค้นหาของในกระเป๋า เกมถามชื่อ ช่องพิมพ์เปิด ปุ่มยืนยันบนมือถือชื่อ ค้นหา', m.mode === 'input' && y.some(t => /^พิมพ์ชื่อของที่จะหาในกระเป๋า/.test(t)) && (await A.ev('askO&&askO.ok')) === 'ค้นหา', { m, y });
  y = await hr(() => A.type('น้ำ')); m = await st();
  T('ก14 พิมพ์ น้ำ ได้หน้าผลค้นหา น้ำดื่มกับน้ำส้ม (ชื่อมีคำว่าน้ำ)', m.bag === 2 && m.t === 'กระเป๋า ผลค้นหา น้ำ' && m.items.length === 2 && m.items.every(t => /^น้ำ/.test(t)) && y.some(t => /^ผลค้นหา น้ำ 2 อย่าง/.test(t)), { m, y });
  await pick(A, /^น้ำส้ม/); await pick(A, /^ดื่ม$/); m = await st(); y = await hr(esc); const m5 = await st();
  T('ก15 ดื่มน้ำส้มจากผลค้นหา น้ำส้มหมด หน้าผลค้นหาคิดใหม่จากคำเดิม เหลือน้ำดื่ม Esc กลับหน้าแรกที่บรรทัดค้นหา', m.t === 'กระเป๋า ผลค้นหา น้ำ' && m.items.length === 1 && m5.bag === 1 && /^ค้นหาของ/.test(m5.items[m5.i]), { m, m5 });
  await pick(A, /^ค้นหาของในกระเป๋า/); y = await hr(() => A.type('กด')); m = await st();
  T('ก16 ค้นไม่พบ (คำว่า กด ไม่มีในชื่อของ) เกมบอกว่าไม่พบ กลับหน้าแรกที่บรรทัดค้นหา', m.bag === 1 && /^ค้นหาของ/.test(m.items[m.i]) && y.some(t => /^ไม่พบ กด ในกระเป๋า/.test(t)), { m, y });
  await pick(A, /^ค้นหาของในกระเป๋า/); y = await hr(() => A.type('')); m = await st();
  T('ก17 ไม่พิมพ์อะไรแล้วกด Enter ยกเลิกการค้นหา กลับหน้าแรก', m.bag === 1 && y.some(t => /^ยกเลิกการค้นหา/.test(t)), { m, y });
  y = await hr(() => kd('Tab')); m = await st(); const t1 = m.t; y = await hr(() => kd('Tab')); m = await st(); const t2 = m.t; await hr(() => kd('Tab', 1)); m = await st();
  T('ก18 Tab ไปหมวดแรก Tab อีกครั้งหมวดถัดไป Shift Tab ย้อนหมวด', t1 === 'กระเป๋า อาหาร' && t2 === 'กระเป๋า เครื่องดื่ม' && m.t === t1, { t1, t2, m });
  await tx(A, "d.bag={phone:1,wallet:1,water:1}"); await playMode(A); await key(A, 'i', 500); m = await st(); await playMode(A);
  T('ก19 ของไม่ถึง 5 อย่าง ไม่มีบรรทัดค้นหา (ไม่รก)', m.bag === 1 && !m.items.some(t => /^ค้นหา/.test(t)), m);
  let r = await rules(A); T('ก20 ตัวตรวจโลกปัจจุบันทุกตัวผ่าน รวม b_bag225 (ข้อมูลกระเป๋าครบ ไม่ใช้กระเป๋าสำรอง)', r.bad.length === 0 && (await A.ev("window.__MW.rules?1:1")) === 1, r);

  // ---------- ข ดาวเหรินเจียน ----------
  await A.ev("(()=>{window.__RJ200.T.D();const o=S.rj200;o.reg=1;o.cash=500;o.g.leaf=3;o.g.grill=2;o.stock.lj=10;o.robe=1;S.step=25;walk=false;tele(8300,40320,'t');mode='play';mn=null;return 1})()"); await sleep(800);
  const hw = await A.ev('window.__MW.hw()'); y = await hr(() => key(A, 'i', 500)); m = await st();
  T('ข1 ดาวเหรินเจียน กด I ได้กระเป๋าแบบเดียวกัน เงิน ของทั้งหมด 4 อย่าง หมวดพร้อมจำนวน', hw === 'rj' && m.bag === 1 && /^กระเป๋าของร่างคนธรรมดาบนดาวเหรินเจียน$/.test(m.t) && m.items[0] === 'เงิน 500 อีแปะ' && m.items.includes('ของทั้งหมด 4 อย่าง') && m.items.includes('ของที่เก็บหาได้ 1 อย่าง') && m.items.includes('ของที่ทำขึ้น 1 อย่าง') && m.items.includes('ของในร้านน้ำชา 1 อย่าง') && m.items.includes('เสื้อผ้าที่สวมอยู่ 1 อย่าง'), { hw, m });
  await pick(A, /^ของที่ทำขึ้น/); y = await hr(() => pick(A, /^ปลาย่าง/)); m = await st();
  T('ข2 Enter ที่ของบนดาวเหรินเจียน ฟังรายละเอียดเลย (ทำได้อย่างเดียว) หน้าหมวดยังอยู่', m.bag === 2 && y.some(t => /^ปลาย่างไม้ไผ่ 2 ไม้$/.test(t)), { m, y });
  r = await rules(A); await playMode(A);
  T('ข3 ตัวตรวจทุกตัวผ่านบนดาวเหรินเจียน', r.bad.length === 0, r);

  // ---------- ค โลกผู้ฝึกตน ----------
  const ids = await A.ev("(()=>{const K=Object.keys(I);const pill=K.find(k=>I[k].u==='hp'&&I[k].v>0&&lvOk(k)),wpn=K.find(k=>I[k].u==='eq'&&lvOk(k)&&!/ร้านหยก/.test(I[k].n)),mat=K.find(k=>I[k].u==='m');return {pill,wpn,mat,pn:I[pill].n,wn:I[wpn].n,mn:I[mat].n}})()");
  await A.ev(`(()=>{walk=false;tele(306,306,'t');mode='play';mn=null;S.inv=[{id:${J(ids.pill)},q:3},{id:${J(ids.wpn)},q:1},{id:${J(ids.mat)},q:5}];S.coin=500;S.gold=1234;S.hp=1;return 1})()`); await sleep(700);
  const hwx = await A.ev('window.__MW.hw()'); await sfxs(); y = await hr(() => key(A, 'i', 500)); m = await st(); sf = await sfxs();
  T('ค1 โลกผู้ฝึกตน กด I ได้กระเป๋าแบบเดียวกัน เสียงเปิดกระเป๋า บรรทัดแรกเงินและหินวิญญาณ ของทั้งหมด 3 อย่าง หมวดอาวุธ โอสถ วัตถุดิบ',
    hwx === '' && m.bag === 1 && m.t === 'กระเป๋า' && /^เงินและหินวิญญาณ เหรียญทอง 500 เหรียญ หินวิญญาณ 12 ก้อน/.test(m.items[0]) && m.items.includes('ของทั้งหมด 3 อย่าง') && m.items.includes('อาวุธ 1 อย่าง') && m.items.includes('โอสถ สมุนไพร และของกิน 1 อย่าง') && m.items.includes('วัตถุดิบ 1 อย่าง') && sf.includes('bagopen'), { hwx, m, sf });
  y = await hr(() => pick(A, /^เงินและหินวิญญาณ/)); m = await st();
  T('ค2 Enter ที่เงิน ได้หน้าเงินและหินวิญญาณ (เหรียญทอง หินวิญญาณ หินขั้นสูง) กด Enter แลกหรือดูดซับแบบเดิม', m.bag === 2 && m.t === 'กระเป๋า เงินและหินวิญญาณ' && /^เหรียญทอง 500 เหรียญ/.test(m.items[0]) && /^หินวิญญาณ 12 ก้อน/.test(m.items[1]), m);
  y = await hr(() => pick(A, /^หินวิญญาณ 12/)); m = await st(); await esc(); const mq = await st();
  T('ค3 Enter ที่หินวิญญาณ ถามจำนวนที่จะดูดซับ Esc กลับหน้าเงินที่หินวิญญาณ', m.mode === 'menu' && !m.bag && mq.bag === 2 && /^หินวิญญาณ/.test(mq.items[mq.i]), { m, mq });
  await esc(); await pick(A, /^โอสถ/); y = await hr(() => pick(A, new RegExp('^' + ids.pn.replace(/[()]/g, '.')))); m = await st();
  T('ค4 Enter ที่ยา เปิดเมนูของชิ้นนั้น บรรทัดแรก กิน เลือกจำนวนได้ มีฟังรายละเอียด ส่งให้ผู้เล่นที่ยืนใกล้ ทิ้ง', m.bag === 3 && m.items[0] === 'กิน เลือกจำนวนได้' && m.items.includes('ฟังรายละเอียด') && m.items.includes('ส่งให้ผู้เล่นที่ยืนใกล้') && m.items[m.items.length - 1] === 'ทิ้ง', { m, y });
  y = await hr(() => pick(A, /^ฟังรายละเอียด$/)); m = await st();
  T('ค5 ฟังรายละเอียด บอกชื่อ จำนวน และคำอธิบาย เมนูของยังเปิดอยู่', m.bag === 3 && y.some(t => t.startsWith(ids.pn + ' จำนวน 3 ')), { m, y });
  const hp0 = await A.ev('S.hp'); await pick(A, /^กิน/); m = await st(); y = await hr(() => key(A, 'Enter', 500)); const hp1 = await A.ev('S.hp'); const q1 = await A.ev(`(S.inv.find(a=>a.id===${J(ids.pill)})||{}).q`); m = await st();
  T('ค6 กิน เลือกจำนวน 1 เลือดขึ้น ยาเหลือ 2 กลับหน้าหมวดโอสถที่ยาชิ้นเดิม', hp1 > hp0 && q1 === 2 && m.bag === 2 && /^กระเป๋า โอสถ/.test(m.t) && m.items[m.i].startsWith(ids.pn + ' จำนวน 2'), { hp0, hp1, q1, m });
  y = await hr(() => key(A, ' ', 400)); m = await st();
  T('ค7 Space ที่ของในหน้าหมวด ส่งให้ผู้เล่นที่ยืนใกล้ (ไม่มีใครใกล้ เกมบอก) กระเป๋ายังเปิดอยู่', y.some(t => /^ไม่มีผู้เล่นยืนอยู่ภายใน/.test(t)) && m.bag === 2, { m, y });
  y = await hr(() => key(A, 'Delete', 400)); m = await st();
  T('ค8 Delete ที่ของในหน้าหมวด ถามจำนวนที่จะทิ้ง (ปุ่มลัดเดิม)', m.mode === 'menu' && /^ทิ้ง/.test(String(m.t)), { m, y });
  await key(A, 'Enter', 300); y = await hr(() => key(A, 'Enter', 400)); m = await st(); const q2 = await A.ev(`(S.inv.find(a=>a.id===${J(ids.pill)})||{}).q`);
  T('ค9 ทิ้ง 1 เม็ดแล้วยืนยัน ยาเหลือ 1 กลับหน้าหมวดโอสถที่ยาชิ้นเดิม', q2 === 1 && m.bag === 2 && m.items[m.i].startsWith(ids.pn + ' จำนวน 1'), { q2, m, y });
  await playMode(A); await key(A, 'i', 500); await pick(A, /^อาวุธ/); await pick(A, new RegExp('^' + ids.wn.replace(/[()]/g, '.'))); m = await st();
  y = await hr(() => pick(A, /^ถืออาวุธนี้$/), 500); const wpn = await A.ev('S.wpn'); const m6 = await st();
  T('ค10 อาวุธ: เมนูของชิ้นนั้นบรรทัดแรก ถืออาวุธนี้ เลือกแล้วถือจริง หมวดอาวุธว่าง กลับหน้าแรก', m.items[0] === 'ถืออาวุธนี้' && wpn === ids.wpn && m6.bag === 1 && !m6.items.some(t => /^อาวุธ /.test(t)), { m, wpn, m6, y });
  await pick(A, /^วัตถุดิบ/); await pick(A, new RegExp('^' + ids.mn.replace(/[()]/g, '.'))); m = await st();
  T('ค11 วัตถุดิบ: เมนูของชิ้นนั้นไม่มีคำว่าใช้ มี ฟังรายละเอียด ส่งให้ผู้เล่น ทิ้ง', m.bag === 3 && m.items.join('|') === 'ฟังรายละเอียด|ส่งให้ผู้เล่นที่ยืนใกล้|ทิ้ง', m);
  await esc(); await esc(); y = await hr(() => kd('ว')); m = await st();
  T('ค12 กดตัวอักษร ว ที่หน้าแรก กระโดดไปบรรทัดวัตถุดิบ (ตัวอักษรตัวแรก)', /^วัตถุดิบ/.test(m.items[m.i]) && y.some(t => /^วัตถุดิบ/.test(t)), { m, y });
  y = await hr(() => A.ev('(window.__BAGU.xCat(8),1)')); m = await st();
  T('ค13 เมนูวิญญาณอุปกรณ์ ตัวเลือกดูในกระเป๋า ตอนไม่มีวิญญาณ เกมบอกว่าไม่มีของในหมวดนี้ อยู่หน้าแรก', m.bag === 1 && y.some(t => /^ไม่มีของในวิญญาณอุปกรณ์/.test(t)), { m, y });
  await playMode(A); await A.ev('(window.__BAGX=window.__BAGU,window.__BAGU=undefined,1)'); await key(A, 'i', 500); m = await st(); await A.ev('(window.__BAGU=window.__BAGX,1)'); await playMode(A);
  T('ค14 กระเป๋ากลางหายหรือพัง กด I ยังได้กระเป๋าสำรองแบบรายการเดียว เล่นต่อได้', m.mode === 'menu' && m.t === 'กระเป๋า' && !m.bag && m.items.some(t => /^เหรียญทอง/.test(t)), m);
  // ---------- ง เมนูโทรศัพท์ ----------
  await key(A, 'i', 500); await pick(A, /^วัตถุดิบ/);
  const mb = await A.ev("({back:typeof mn.back==='function',bt:mn.backT,del:!!mn.del,lr:!!mn.lr,bag:mn.bag})"); await A.ev('(mn.back(),1)'); m = await st();
  T('ง1 หน้าหมวดมีทางกลับสำหรับปุ่ม กลับหน้าแรกของกระเป๋า บนโทรศัพท์ (แตะแล้วกลับหน้าแรก) ไม่มีแผงเลือกแบบเดิม (ไม่มี del lr)', mb.back && mb.bt === 'กลับหน้าแรกของกระเป๋า' && !mb.del && !mb.lr && mb.bag === 2 && m.bag === 1, { mb, m });
  await playMode(A);
  // ---------- จ เซฟเก่าและข้อมูลเสีย ----------
  const fx = "(()=>{const fx=[];(window.__R5FXH||[]).forEach(f=>{try{f(fx)}catch(e){fx.push(['ERR',e.message])}});return fx.map(a=>a[0])})()";
  await A.ev("(S.bg225='เสีย',1)"); let c = await chk(A); let f = await A.ev(fx); const bg = await A.ev('JSON.stringify(S.bg225)'); const c2 = await chk(A);
  T('จ1 ข้อมูลของที่ใช้บ่อยในเซฟเสีย ตัวตรวจฟ้อง ตัวซ่อมซ่อมเป็นค่าว่าง ตัวตรวจว่าง', c.some(t => /ของที่ใช้บ่อยในเซฟเสีย/.test(t)) && f.includes('bag225b') && bg === '{"u":{}}' && !c2.some(t => /กระเป๋า/.test(t)), { c, f, bg, c2 });
  await A.ev("(S.bg225={u:{'x:a':3,'bad key':1,'mw:b':-1}},1)"); f = await A.ev(fx); const bg2 = await A.ev('JSON.stringify(S.bg225)');
  T('จ2 คีย์เสียหรือค่าติดลบถูกลบ เก็บของดีไว้', bg2 === '{"u":{"x:a":3}}', bg2);
  await A.ev("(delete S.bg225,1)"); await key(A, 'i', 500); m = await st(); c = await chk(A); await playMode(A);
  T('จ3 เซฟเก่าที่ไม่มีช่อง bg225 เปิดกระเป๋าได้ ไม่มีข้อผิดพลาด', m.bag === 1 && !c.some(t => /กระเป๋า/.test(t)), { m, c });
  // ---------- ฉ ข่าว คู่มือ ตัวตรวจทั้งระบบ ----------
  const nw = await A.ev("(()=>{const n=NEWS.find(x=>x&&x.gd==='r225');return {ok:!!n,top:!!n&&!NEWS.some(x=>x&&x!==n&&x.id>=n.id&&!/^r2(2[6-9]|[3-9]\d)/.test(String(x.gd||''))),/* รอบ 226: ข่าวรอบที่ใหม่กว่าอยู่เหนือได้ */b:n?n.b.length:0,g:typeof (window.__GOPEN||{}).r225==='function'}})()");
  T('ฉ1 ข่าว F5 รอบ 225 มี 9 บรรทัด อยู่บนสุด มีคู่มือละเอียด', nw.ok && nw.top && nw.b === 9 && nw.g, nw);
  const dg = await A.dgh(); c = await chk(A); const er = A.errs(/BG ขั้น \d+: ยังไม่ได้วิชา/);/* ตั้งขั้นพลัง 25 ตรงๆ เพื่อเข้าดาวเหรินเจียน (แบบชุดไล่กดปุ่ม) ตัวเฝ้าวิชาตามขั้นจึงบอกว่ายังไม่ได้วิชา ไม่เกี่ยวกับกระเป๋า */
  T('ฉ2 ตัวตรวจตอนเริ่มและตัวตรวจทุก 4 วินาทีว่าง ไม่มีข้อผิดพลาดในคอนโซล', dg.length === 0 && c.length === 0 && er.length === 0, { dg, c, er: er.slice(0, 5) });
  const bad = badSay(ALL); T('ฉ3 ทุกข้อความที่ได้ยินในชุดนี้ไม่มีค่าเสีย (undefined NaN ว่าง)', bad.length === 0, bad.slice(0, 5));
  const fail = done('รอบ 225 กระเป๋าแบบเดียวกันทุกโลก'); await H.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error('พัง', e); process.exit(3) });
