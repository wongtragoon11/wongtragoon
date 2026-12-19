// รอบ 247: ผู้เล่นออนไลน์จำลอง 30 คน (tools/bots/bots.js) เขียนลงฐานข้อมูลจำลองที่ผู้เล่นจริงในเกมต่ออยู่ แล้วดูจากฝั่งผู้เล่นจริง (เปิดเกมแบบเดียวกับที่ผู้เล่นเจอจริง)
// ใช้: node tools/tests-r209/r247/t_bots247.js index.html [วินาที]
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const { boot, spy, chk, rules, badSay, sleep } = require('../r218/lib218');
const BOTS = require('../../bots/bots.js');
(async () => {
  const file = process.argv[2], SEC = +process.argv[3] || 150; if (!file) { console.error('ใช้: node r247/t_bots247.js ไฟล์เกม'); process.exit(2) }
  const { H, X } = await boot(file, [['ผู้ทดสอบรอบสองสี่เจ็ด', 'r247a@test.x']]); const A = X[0], hub = H.hub;
  const J = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
  const db = { get: async p => J(hub.getAt(p)), put: async (p, v) => { hub.write([[p, v]]); return J(hub.getAt(p)) }, patch: async (p, v) => { hub.write(Object.keys(v).map(k => [p ? p + '/' + k : k, v[k]])); return {} } };
  let halt = false; const out = '/tmp/bots247'; const P = BOTS.run({ db, min: SEC / 60 + 1, out, stopFn: () => halt });
  const t0 = Date.now(); const says = []; const sl = [];
  const grab = async () => { const y = await A.ev('window.__SAYS.splice(0,window.__SAYS.length).map(x=>x[1])'); (y || []).forEach(t => says.push(String(t))); const s = await A.ev('window.__SL.splice(0,window.__SL.length)'); (s || []).forEach(t => sl.push(String(t))) };
  await sleep(45000); await grab();
  const onl = await A.ev("(()=>{const O=window.__ONL93;return O&&O.cur?Object.keys(O.cur).length:-1})()");
  // ย้ายผู้เล่นจริงไปยืนใกล้ลานร้านเช่ารถ ฟังรถของคนขับ
  await A.ev('(walk=false,goal=null,posAllow(),S.x=12518,S.y=40330,posNote(),mode=\'play\',mn=null,1)');
  while (Date.now() - t0 < SEC * 1000) { await sleep(5000); await grab() }
  const near = await A.ev("(()=>{try{const L=HOOK.liveAll?HOOK.liveAll():[];return L.length}catch(e){return -2}})()");
  const cars = await A.ev("(()=>{try{const C=window.__MW.sys.car;return typeof C.carsList==='function'?(C.carsList()||[]).length:-3}catch(e){return -2}})()");
  const who = await A.ev("(()=>{const L=HOOK.liveAll?HOOK.liveAll():[];const v=L.find(x=>x&&!x.npc&&x.id);if(!v)return null;HOOK.tg9.info(v);return v.n})()"); await sleep(3000); const card = await A.st(); await A.ev("(mode='play',mn=null,1)");
  const cl = (card.items || []).join(' | '); console.log('ข้อมูลผู้ฝึกตน', who, cl.slice(0, 400));
  T('ก5 กดดูข้อมูลผู้เล่นจำลองเห็นขั้นพลัง เลือด อุปกรณ์ ไม่ขึ้นว่าเกมรุ่นเก่า', !!who && /ขั้นพลัง/.test(cl) && /เลือด/.test(cl) && !/รุ่นเก่า/.test(cl) && (card.items || []).length >= 6, { who, cl: cl.slice(0, 600) });
  halt = true; const R = await P; const c = await chk(A), r = await rules(A);
  const names = BOTS.ROSTER.map(x => x[0]); const inSay = says.filter(t => names.some(n => t.includes(n)));
  console.log('ออนไลน์ที่ผู้เล่นจริงเห็น', onl, 'คนรอบตัว', near, 'รถที่เห็น', cars, 'เขียน', R.ST.patch, 'ผิด', R.ST.patchErr);
  console.log('เกมพูดถึงผู้เล่นจำลอง', inSay.slice(0, 8));
  const cnt = {}; sl.forEach(s => { const k = s.slice(0, 40); cnt[k] = (cnt[k] | 0) + 1 }); console.log('เสียงที่เล่น', JSON.stringify(Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 25)));
  T('ก1 ผู้เล่นจริงเห็นจำนวนคนออนไลน์เพิ่มครบ 30 คน', onl >= 30, { onl });
  T('ก2 มีผู้เล่นจำลองเดินเข้ามาใกล้และเกมประกาศชื่อ', inSay.some(t => /เข้ามาใกล้|ออนไลน์แล้ว/.test(t)), { inSay: inSay.slice(0, 5) });
  T('ก3 เขียนฐานข้อมูลไม่ผิดพลาด และตอนจบลบข้อมูลของผู้เล่นจำลองหมด', R.ST.patchErr === 0 && R.ST.patch > 50 && !Object.keys(J(hub.getAt('online')) || {}).some(u => BOTS.idOf && R.B.some(b => b.id === u)), { st: R.ST });
  T('ก4 เกมของผู้เล่นจริงไม่มีข้อผิดพลาด ตัวตรวจ CHK และกฎโลกปัจจุบันผ่าน ข้อความไม่มีคำเสีย', A.errors.length === 0 && c.length === 0 && r.bad.length === 0 && badSay(says.filter(t => !/^ข้อความประจำวัน/.test(t))).length === 0, { e: A.errors.slice(0, 5), c: c.slice(0, 5), r: r.bad, bad: badSay(says).slice(0, 5) });
  await H.close(); done();
})().catch(e => { console.error('FAIL', e); process.exit(1) });
