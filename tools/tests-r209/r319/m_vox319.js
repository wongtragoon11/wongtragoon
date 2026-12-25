'use strict';
// ตัววัดรอบ 319 (ไม่อยู่ในด่าน): เสียงพูดของผู้คนมาช้าแค่ไหน สองเครื่องได้ยินห่างกันเท่าไร ถอดเสียงทันไหม กินหน่วยความจำเท่าไร
// ใช้: node --no-warnings tools/tests-r209/r319/m_vox319.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_DIR = process.env.IPO_DIR || require('path').join(__dirname, '..', '..', '..');
const { boot, key, tp, face, tx, sleep, L } = require('../r218/lib218'), CZ = 'window.__MW.sys.citizen', TMQ = 'window.__MW.sys.time';
(async () => {
  const { X } = await boot(process.argv[2] || 'index.html', [['วัดเสียงหนึ่ง', 'm319a@test.x'], ['วัดเสียงสอง', 'm319b@test.x']]), A = X[0], B = X[1], q9 = a => { a = a.slice().sort((x, y) => x - y); return a.length ? { น้อยสุด: a[0], กลาง: a[a.length >> 1], มากสุด: a[a.length - 1], จำนวน: a.length } : null; };
  for (let i = 0; i < 200 && !(await A.ev(`${CZ}.NM.every(n=>window.__AUDIO.KN.url[n])`)); i++) await sleep(300); const lg = (P, t) => P.ev(`${CZ}.CZ.lg.filter(x=>x[0]>=${t})`);
  const hour = async h => { const q = await A.ev(`(()=>{const T=${TMQ};return {p:T.parts(),r:T.RATE}})()`), d = ((h * 3600 - (q.p.h * 3600 + q.p.mi * 60 + q.p.s)) % 86400 + 86400) % 86400, ms = Math.round(d * 1000 / q.r) + 50; for (const P of X) await L.clockOff(P, ms); await sleep(700); };
  await tx(A, 'd.cash=5000;d.hun=600;d.thi=600;d.ene=900'); await hour(12); await tp(B, 345, 320); const say = [], net = [];
  for (let i = 0; i < 8; i++) { await tp(A, 350, 312); await sleep(700); await A.ev(`(${CZ}.CZ.tk={},1)`); const t = await A.mark(), n = await B.ev('Date.now()'); await face(A, 0, 1); for (let k = 0; k < 4; k++) await key(A, 'ArrowUp', 200); await sleep(5200); const a = (await lg(A, t)).find(x => x[2] === 'own'), b = a && (await lg(B, n)).find(x => x[2] === 'rx' && x[1] === a[1]), y = await A.ev(`(window.__SAYS.filter(x=>x[0]>=${t}&&/^เข้าร้านสะดวกซื้อ/.test(x[1]))[0]||[0])[0]`); if (a) say.push(a[0] - y); if (b) net.push(b[0] - a[0]); }
  await hour(17); await tp(A, 450, 330); await tp(B, 452, 332); const t0 = await A.ev('Date.now()'), n0 = await B.ev('Date.now()'); await sleep(95000); const a = (await lg(A, t0)).filter(x => x[2] === 'amb'), b = (await lg(B, n0)).filter(x => x[2] === 'amb'), d = a.map(x => { const y = b.find(z => z[1] === x[1] && Math.abs(z[0] - x[0]) < 4000); return y ? Math.abs(y[0] - x[0]) : null; });
  const c = await A.ev(`({say:${CZ}.CZ.say,miss:${CZ}.CZ.miss,late:${CZ}.CZ.late,err:${CZ}.CZ.err,sec:Math.round(window.__AUDIO.KQ.sec),max:window.__AUDIO.KQ.max,peak:Math.round(window.__KQP)})`);
  console.log(JSON.stringify({ 'ข้อความเข้าร้านถึงเสียงทัก (มิลลิวินาที)': q9(say), 'คนข้างๆ ได้ยินช้ากว่าเจ้าของ': q9(net), 'แม่ค้าร้อง สองเครื่องห่างกัน': q9(d.filter(x => x !== null)), 'ประโยคในตลาด 95 วินาที เครื่องแรกกับเครื่องสอง': [a.length, b.length, d.filter(x => x === null).length], ตัวนับ: c }, null, 1)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
