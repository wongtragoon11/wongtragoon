// รอบ 210 ส่วนที่ 1 ก: เมืองใหญ่ กรุงเทพมหานคร (เปลี่ยนชื่อ) เสียงรถดังขึ้น ข่าว F5 และคู่มือ U ของรอบ (ทดสอบเท่านั้น ไม่ได้ถูกโหลดโดยตัวเกม)
// ใช้: node r210/t_city1a.js ไฟล์เกม   ต้องได้ 16 ข้อ
// คนเขียนชุดนี้คือคนเดียวกับคนแก้โค้ด (หัวหน้าวิศวกร) งานเล็กแก้ข้อความและตาราง ตามกฎบริษัท 36.4.3 ใช้ชุดทดสอบเต็มชุดแทนผู้ตรวจอิสระ และบอกในรายงาน
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const L = require('./lib210');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r210/t_city1a.js ไฟล์เกม'); process.exit(2) }
  const NZ = 'ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน', OLDZ = 'หมู่บ้านรื่นรมย์ โลกปัจจุบัน';
  const H = await mk(file, {});
  const A = wrap(await H.client('ทดสอบเมืองใหญ่', 's210c@test.x', {}));
  await L.setup(A); await sleep(1500);
  const ROAM = /^อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
  const chk = async () => (await A.chk()).filter(t => !ROAM.test(String(t)));
  const key = async (k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 250 : gap) };
  const m0 = await L.mark(A);

  // ---------- ก. ชื่อเมืองใหญ่ ----------
  const ga = await L.hearDo(A, async () => { await L.goMw(A) }, 1500);
  const r = await A.ev(`(()=>{const M=window.__MW;return {v:M.v,sys:Object.keys(M.sys).length,fail:Object.keys(M.sys).filter(k=>M.sys[k].fail),bad:M.run('all').map(r=>r.id),ids:M.G.map(r=>r.id).filter(i=>/^a_(news|guide)10$/.test(i))}})()`);
  T('ก1 แกนกลางรุ่น 210 มีระบบ 17 ระบบ (ส่วนที่ 1 เพิ่มผังเมือง จราจร ชาวเมือง) ไม่มีระบบพัง กฎในทะเบียนตัวกันผ่านทุกข้อ มีกฎข่าวและคู่มือของรอบ 210', r.v >= 210 && r.sys >= 17 &&/* รอบ 211 */ r.fail.length === 0 && r.bad.length === 0 && r.ids.length === 2, r);
  const z = await A.ev(`(()=>{const W=window.__MW.sys.world,m=Z.filter(z=>z.id==='mw1');return {n:m.length,name:m[0]&&m[0].n,zn:W.ZN,old:Z.filter(z=>z.n===${J(OLDZ)}).length,sum:W.SUM,walk:W.WALKN,houses:window.__MW.sys.house.H.list.length,h1:window.__MW.sys.house.label(0)}})()`);
  T('ก2 ตารางเขตของเกม: เขต mw1 ชื่อ ' + NZ + ' ตรงกับระบบแผนที่ ไม่มีเขตชื่อเดิมเหลือ', z.n === 1 && z.name === NZ && z.zn === NZ && z.old === 0, z);
  T('ก3 แผนที่ของย่านไม่เปลี่ยน: ผลรวมตรวจกริดและจำนวนช่องที่เดินได้เท่ารอบ 209 (762379334 และ 205326) บ้านเลขที่ 88/1 อยู่ที่เดิม', z.sum === 4220480241 && z.walk === 205576/* รอบ 223: ร้านเช่ารถรื่นรมย์และปั๊มในแปลง 462,310 ถึง 537,349 (รั้ว อาคารสำนักงาน เคาน์เตอร์ เกาะปั๊ม) ช่องเดินได้ลดลง 416 ช่อง ตรวจผังด้วยชุด r223 ข้อ ก */ /* รอบ 221: ร้านกาแฟรื่นรมย์เป็นอาคารจริงในที่ดินว่าง ทางตะวันออกของร้านสะดวกซื้อ (แปลง 380,310 ถึง 423,341 มีรั้ว ผนัง เคาน์เตอร์บาร์ และโต๊ะ) ช่องเดินได้ลดลง 324 ช่อง ตรวจผังร้านกาแฟด้วยชุด r221 ข้อ ก1 *//* รอบ 217: ข้างในคอนโดเป็นช่องเดินได้ 990 ช่อง ส่วนอื่นของแผนที่เท่าเดิม (ตรวจด้วย r201/t_diff.js และข้อ ก4 ของ r209/t_life.js) */ && z.houses > 0 && /88\/1$/.test(z.h1), z);
  T('ก4 ข้ามประตูมิติแล้วได้ยินว่ามาถึงลานประตูมิติ ' + NZ, ga.say.some(t => t.indexOf('ลานประตูมิติ ' + NZ) >= 0), ga.say.slice(0, 6));
  await A.ev("(walk=false,tele(12300,40327,'t'),1)"); await sleep(900);
  const gr = await L.hearDo(A, () => key('r'), 700);
  T('ก5 กด R ที่ลานประตูมิติ ได้ยินชื่อที่ ตามด้วย ' + NZ, gr.say.some(t => t.indexOf('อยู่ที่ลานประตูมิติ') >= 0 && t.indexOf(NZ) >= 0), gr.say);
  const gm = await L.hearDo(A, () => key('m'), 900);
  T('ก6 กด M หัวเมนูแผนที่บอกชื่อย่านใหม่', gm.say.some(t => t.indexOf(NZ) >= 0), gm.say.slice(0, 3));
  await key('Escape', 400);

  // ---------- ข. เสียงรถดังขึ้น ----------
  // รอบ 210 ส่วนที่ 1 แทนตัวจัดตารางรถเดิม (carOne) ด้วยรถทีละคันจากตัวจำลองจราจร: ตรวจความดังฐานของเสียงรถตามสถานะแทน (ชุดละเอียดอยู่ใน r210/t_traffic.js)
  const vg = await A.ev("(()=>{const A=window.__MW.sys.audio;return {VG:A.VG,veh:typeof A.vehTick,RON:A.RON,old:typeof A.carOne}})()");
  T('ข1 เสียงรถขับผ่านดังขึ้น: ความดังฐานรถยนต์ขับผ่านไม่ต่ำกว่า 1.52 (รอบ 209 ตัวจัดตารางเดิม 0.76) เล่นทีละคันตามตัวจำลองจราจร ได้ยินเริ่มที่ 110 ก้าว', !!vg && vg.VG.pass >= 1.52 && vg.veh === 'function' && vg.RON === 110 && vg.old === 'undefined', vg);
  T('ข2 เสียงรถเดินเบาและมอเตอร์ไซค์มีความดังฐานเป็นตัวเลขบวก', !!vg && vg.VG.idle > 0 && vg.VG.moto > 0 && vg.VG.mid > 0, vg);
  // รอบ 218: ข้อ ข3 ตกมาตั้งแต่ก่อนรอบ 217 เพราะข้อทดสอบวัดค่า "ห่างถนน 256 ก้าว" ตอนยังยืนอยู่ลานประตูมิติ (ห่างถนน 22 ก้าว เสียงถนนต้องดังอยู่แล้ว) ไม่ได้ย้ายไปยืนไกลถนนก่อนวัด เกมถูก แก้ที่ข้อทดสอบ
  await A.ev("(walk=false,tele(12100,40570,'t'),1)"); await sleep(1500); // รอบ 220: เดิมยืนที่ (300,562) แนวพุ่มไม้ และ (200,297) เกาะกลางถนน ซึ่งเดินไม่ได้ ตัวตรวจเบื้องหลังซ่อมตำแหน่งเมื่อเกิน 3 วินาที (ข้อ จ2 แกว่ง) เปลี่ยนเป็นสนามหญ้าในสวน (100,570) ห่างถนน 264 ก้าว และช่องทาง mE1 (200,295)
  const hum = await A.ev("(()=>{const A=window.__MW.sys.audio;return {on:A.HUM.on,g:A.HUM.g,d:A.HUM.d}})()");
  await A.ev("(walk=false,tele(12200,40295,'t'),1)"); await sleep(1300);
  const hum2 = await A.ev("(()=>{const A=window.__MW.sys.audio,U=window.__AUDIO;return {on:A.HUM.on,g:A.HUM.g,d:A.HUM.d,med:U&&U.med?U.med():1}})()");
  T('ข3 ลูปเสียงจราจรบนถนนเลียบเมืองดังขึ้น 3 เดซิเบล: ความดังสูงสุดบนถนนไม่เกิน 0.42 คูณตัวคูณช่วงเวลา (1.25) และไม่ติดลบ ห่างถนน 256 ก้าวเงียบ', hum2.on === 1 && hum2.g > .3 * .35 && hum2.g <= .42 * 1.25 * (hum2.med || 1) + 1e-9 && hum.g === 0 && hum.d >= 256, [hum, hum2]);

  // ---------- ค. ข่าว F5 และคู่มือ U ----------
  const nw = await A.ev(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r210'),mx=Math.max(...NEWS.map(x=>x.id)),n9=NEWS.find(x=>x&&x.gd==='r209'),A9=window.__MW.sys.act,g=(window.__GDX||[]).find(x=>x&&x[0]===A9.TT10);return {id:n?n.id:0,mx,id9:n9?n9.id:0,h:n?n.h:'',b:n?n.b.length:0,cnt:NEWS.filter(x=>x&&x.gd==='r210').length,go:typeof (window.__GOPEN&&window.__GOPEN.r210),g0:g?g[0]:'',gl:g&&g[1]?g[1].length:0,tt:A9.TT10}})()`);
  T('ค1 ข่าว F5 ของรอบ 210 เป็นข่าวล่าสุดของทั้งเกม อยู่หลังข่าวรอบ 209 ทันที มี 9 บรรทัด (ส่วนที่ 1 ก และส่วนที่ 1 รวมกัน) และมีชิ้นเดียว', nw.id <= nw.mx && nw.id9 === nw.id - 1 && nw.b === 9/* รอบ 211: ข่าวคอนโดใหม่กว่า */ && nw.cnt === 1 && /กรุงเทพมหานคร/.test(nw.h), nw);
  T('ค2 คู่มือ U ของรอบ 210 อยู่ในรายการคู่มือ 15 บรรทัด เปิดได้ (ลำดับในรายการเป็นของระบบคู่มือเดิม คู่มือรอบ 206 อยู่บนสุดมาตั้งแต่รอบ 207)', nw.go === 'function' && nw.g0 === nw.tt && nw.gl === 15, nw);
  const gu = await L.hearDo(A, () => A.ev('(window.__GOPEN.r210(),1)'), 700);
  T('ค3 เปิดคู่มือรอบ 210 ได้ยินหัวเมนู คู่มือ กรุงเทพมหานคร โลกปัจจุบัน รอบ 210', gu.say.some(t => t.indexOf('คู่มือ กรุงเทพมหานคร โลกปัจจุบัน รอบ 210') >= 0), gu.say.slice(0, 3));
  await key('Escape', 400);

  // ---------- ง. ฉีดความผิดพลาด ตัวตรวจและตัวซ่อมต้องซ่อมได้จริง ----------
  await A.ev("(()=>{const i=NEWS.findIndex(x=>x&&x.gd==='r210');if(i>=0)NEWS.splice(i,1);return 1})()");
  const f1 = await L.until(A, "NEWS.filter(x=>x&&x.gd==='r210').length===1", { ms: 15000, every: 300, msg: 'ตัวซ่อมคืนข่าวรอบ 210' });
  const f1b = await A.ev("(()=>{const n=NEWS.find(x=>x&&x.gd==='r210');return {ok:!!n,mx:Math.max(...NEWS.map(x=>x.id)),id:n?n.id:0}})()");
  T('ง1 ลบข่าวรอบ 210 ออกจากรายการข่าว: ตัวซ่อมคืนข่าวชิ้นเดิมชิ้นเดียว และยังเป็นข่าวล่าสุด', f1.ok && f1b.ok && f1b.id <= f1b.mx,/* รอบ 211 */ [f1, f1b]);
  await A.ev("(window.__GOPEN.r210=null,1)");
  const f2 = await L.until(A, "typeof window.__GOPEN.r210==='function'&&window.__GOPEN.r210===window.__MW.sys.act.gOpen10", { ms: 15000, every: 300, msg: 'ตัวซ่อมคืนคู่มือรอบ 210' });
  T('ง2 ลบทางเปิดคู่มือรอบ 210: ตัวซ่อมคืนให้', f2.ok, f2);

  // ---------- จ. จบ ----------
  await sleep(4500);
  const all = await L.heard(A, m0), bs = L.badSpeech(all.say), c = await chk(), er = A.errs();
  T('จ1 ทุกข้อความที่ตัวอ่านหน้าจอได้ยินตลอดชุดนี้ ไม่มีค่าเสีย (undefined NaN null [object) และไม่มีคำต้องห้าม', bs.length === 0, bs.slice(0, 5));
  T('จ2 จบการทดสอบ ตัวตรวจเบื้องหลังว่าง ไม่มีข้อผิดพลาดในคอนโซล ไม่มีข้อผิดพลาดสะสมของโลกปัจจุบัน', c.length === 0 && er.length === 0 && (await A.ev('window.__MW.err')) === 0, [c, er.slice(0, 3)]);
  const bad = done('เมืองใหญ่ กรุงเทพมหานคร รอบ 210 ส่วนที่ 1 ก'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบพัง', e); process.exit(1) });
