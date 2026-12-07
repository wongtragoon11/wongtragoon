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
  T('ก1 แกนกลางรุ่น 210 มีระบบ 14 ระบบ ไม่มีระบบพัง กฎในทะเบียนตัวกันผ่านทุกข้อ มีกฎข่าวและคู่มือของรอบ 210', r.v === 210 && r.sys === 14 && r.fail.length === 0 && r.bad.length === 0 && r.ids.length === 2, r);
  const z = await A.ev(`(()=>{const W=window.__MW.sys.world,m=Z.filter(z=>z.id==='mw1');return {n:m.length,name:m[0]&&m[0].n,zn:W.ZN,old:Z.filter(z=>z.n===${J(OLDZ)}).length,sum:W.SUM,walk:W.WALKN,houses:window.__MW.sys.house.H.list.length,h1:window.__MW.sys.house.label(0)}})()`);
  T('ก2 ตารางเขตของเกม: เขต mw1 ชื่อ ' + NZ + ' ตรงกับระบบแผนที่ ไม่มีเขตชื่อเดิมเหลือ', z.n === 1 && z.name === NZ && z.zn === NZ && z.old === 0, z);
  T('ก3 แผนที่ของย่านไม่เปลี่ยน: ผลรวมตรวจกริดและจำนวนช่องที่เดินได้เท่ารอบ 209 (762379334 และ 205326) บ้านเลขที่ 88/1 อยู่ที่เดิม', z.sum === 762379334 && z.walk === 205326 && z.houses > 0 && /88\/1$/.test(z.h1), z);
  T('ก4 ข้ามประตูมิติแล้วได้ยินว่ามาถึงลานประตูมิติ ' + NZ, ga.say.some(t => t.indexOf('ลานประตูมิติ ' + NZ) >= 0), ga.say.slice(0, 6));
  await A.ev("(walk=false,tele(12300,40327,'t'),1)"); await sleep(900);
  const gr = await L.hearDo(A, () => key('r'), 700);
  T('ก5 กด R ที่ลานประตูมิติ ได้ยินชื่อที่ ตามด้วย ' + NZ, gr.say.some(t => t.indexOf('อยู่ที่ลานประตูมิติ') >= 0 && t.indexOf(NZ) >= 0), gr.say);
  const gm = await L.hearDo(A, () => key('m'), 900);
  T('ก6 กด M หัวเมนูแผนที่บอกชื่อย่านใหม่', gm.say.some(t => t.indexOf(NZ) >= 0), gm.say.slice(0, 3));
  await key('Escape', 400);

  // ---------- ข. เสียงรถดังขึ้น ----------
  await A.ev("(walk=false,tele(12200,40288,'t'),1)"); await sleep(900);
  let sp = null;
  for (let i = 0; i < 120; i++) {
    sp = await A.ev(`(()=>{const A=window.__MW.sys.audio,U=window.__AUDIO,o=HOOK.mvEmit;let got=null;HOOK.mvEmit=(n,p,op)=>{got={n,g:op&&op.g,R:op&&op.R,bus:op&&op.bus};return o(n,p,op)};let tt=0;const d0=U.VM.drop;try{tt=A.carOne('main',Date.now())}finally{HOOK.mvEmit=o}return {tt,got,dropped:U.VM.drop-d0}})()`);
    if (sp.tt > 0 || !(sp.dropped > 0)) break; await sleep(250);
  }
  const gMain = sp && sp.got ? (/^r_mwmoto_/.test(sp.got.n) ? 1.52 * .85 : 1.52) : 0;
  T('ข1 รถบนถนนเลียบเมือง: ความดังที่ส่งให้ตัวเล่นเสียงเป็น 1.52 (รอบ 209 เป็น 0.76 ดังขึ้น 6 เดซิเบล มอเตอร์ไซค์ 0.85 เท่าของรถยนต์) ได้ยินไกล 140 ก้าว เล่นในช่องเสียงบรรยากาศ', !!sp && sp.tt > 0 && !!sp.got && Math.abs(sp.got.g - gMain) < 1e-9 && sp.got.R === 140 && sp.got.bus === 'amb', sp);
  await A.ev("(walk=false,tele(12200,40032,'t'),1)"); await sleep(900);
  let sv = null;
  for (let i = 0; i < 120; i++) {
    sv = await A.ev(`(()=>{const A=window.__MW.sys.audio,U=window.__AUDIO,o=HOOK.mvEmit;let got=null;HOOK.mvEmit=(n,p,op)=>{got={n,g:op&&op.g,R:op&&op.R};return o(n,p,op)};let tt=0;const d0=U.VM.drop;try{tt=A.carOne('vil',Date.now())}finally{HOOK.mvEmit=o}return {tt,got,dropped:U.VM.drop-d0,lane:A.TR.lane}})()`);
    if (sv.tt > 0 || !(sv.dropped > 0)) break; await sleep(250);
  }
  const gVil = sv && sv.got ? (/^r_mwmoto_/.test(sv.got.n) ? .85 : 1) : 0;
  T('ข2 รถในซอยและถนนกลางหมู่บ้าน: ความดัง 1.0 (รอบ 209 เป็น 0.63 ดังขึ้น 4 เดซิเบล) ระยะได้ยินเดิม 60 ก้าว', !!sv && sv.tt > 0 && !!sv.got && Math.abs(sv.got.g - gVil) < 1e-9 && sv.got.R === 60, sv);
  const hum = await A.ev("(()=>{const A=window.__MW.sys.audio;return {on:A.HUM.on,g:A.HUM.g,d:A.HUM.d}})()");
  await A.ev("(walk=false,tele(12200,40297,'t'),1)"); await sleep(1300);
  const hum2 = await A.ev("(()=>{const A=window.__MW.sys.audio,U=window.__AUDIO;return {on:A.HUM.on,g:A.HUM.g,d:A.HUM.d,med:U&&U.med?U.med():1}})()");
  T('ข3 ลูปเสียงจราจรบนถนนเลียบเมืองดังขึ้น 3 เดซิเบล: ความดังสูงสุดบนถนนไม่เกิน 0.42 คูณตัวคูณช่วงเวลา (1.25) และไม่ติดลบ ห่างถนน 256 ก้าวเงียบ', hum2.on === 1 && hum2.g > .3 * .35 && hum2.g <= .42 * 1.25 * (hum2.med || 1) + 1e-9 && hum.g === 0, [hum, hum2]);

  // ---------- ค. ข่าว F5 และคู่มือ U ----------
  const nw = await A.ev(`(()=>{const n=NEWS.find(x=>x&&x.gd==='r210'),mx=Math.max(...NEWS.map(x=>x.id)),n9=NEWS.find(x=>x&&x.gd==='r209'),A9=window.__MW.sys.act,g=(window.__GDX||[]).find(x=>x&&x[0]===A9.TT10);return {id:n?n.id:0,mx,id9:n9?n9.id:0,h:n?n.h:'',b:n?n.b.length:0,cnt:NEWS.filter(x=>x&&x.gd==='r210').length,go:typeof (window.__GOPEN&&window.__GOPEN.r210),g0:g?g[0]:'',gl:g&&g[1]?g[1].length:0,tt:A9.TT10}})()`);
  T('ค1 ข่าว F5 ของรอบ 210 เป็นข่าวล่าสุดของทั้งเกม อยู่หลังข่าวรอบ 209 ทันที มี 3 บรรทัด และมีชิ้นเดียว', nw.id === nw.mx && nw.id9 === nw.id - 1 && nw.b === 3 && nw.cnt === 1 && /กรุงเทพมหานคร/.test(nw.h), nw);
  T('ค2 คู่มือ U ของรอบ 210 อยู่ในรายการคู่มือ 4 บรรทัด เปิดได้ (ลำดับในรายการเป็นของระบบคู่มือเดิม คู่มือรอบ 206 อยู่บนสุดมาตั้งแต่รอบ 207)', nw.go === 'function' && nw.g0 === nw.tt && nw.gl === 4, nw);
  const gu = await L.hearDo(A, () => A.ev('(window.__GOPEN.r210(),1)'), 700);
  T('ค3 เปิดคู่มือรอบ 210 ได้ยินหัวเมนู คู่มือ กรุงเทพมหานคร โลกปัจจุบัน รอบ 210', gu.say.some(t => t.indexOf('คู่มือ กรุงเทพมหานคร โลกปัจจุบัน รอบ 210') >= 0), gu.say.slice(0, 3));
  await key('Escape', 400);

  // ---------- ง. ฉีดความผิดพลาด ตัวตรวจและตัวซ่อมต้องซ่อมได้จริง ----------
  await A.ev("(()=>{const i=NEWS.findIndex(x=>x&&x.gd==='r210');if(i>=0)NEWS.splice(i,1);return 1})()");
  const f1 = await L.until(A, "NEWS.filter(x=>x&&x.gd==='r210').length===1", { ms: 15000, every: 300, msg: 'ตัวซ่อมคืนข่าวรอบ 210' });
  const f1b = await A.ev("(()=>{const n=NEWS.find(x=>x&&x.gd==='r210');return {ok:!!n,mx:Math.max(...NEWS.map(x=>x.id)),id:n?n.id:0}})()");
  T('ง1 ลบข่าวรอบ 210 ออกจากรายการข่าว: ตัวซ่อมคืนข่าวชิ้นเดิมชิ้นเดียว และยังเป็นข่าวล่าสุด', f1.ok && f1b.ok && f1b.id === f1b.mx, [f1, f1b]);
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
