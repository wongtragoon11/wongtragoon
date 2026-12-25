'use strict';
// ตัววัดรอบ 326: กดปุ่มโน้ตขลุ่ยถึงเสียงออกจากลำโพงใช้เวลาเท่าไร และรัวแล้วดังครบไหม ใช้ได้ทั้งเกมรุ่นก่อนและหลังแก้ (ไม่พึ่งตัวเชื่อมของเกมรุ่นใหม่)
// วัดที่คำสั่งเริ่มเสียงของเบราว์เซอร์: เวลาจากกดถึงสั่ง + เวลาที่ตั้งให้เริ่ม + เวลาหน่วงของช่องเสียงนั้น
// ใช้: node --no-warnings tools/tests-r209/r326/m_hand326.js ไฟล์เกม.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep } = require('../r201/lib'), med = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
(async () => {
  const H = await mk(process.argv[2] || 'index.html', {}), A = wrap(await H.client('คนเป่าขลุ่ย', 's326h@test.x', {})), u = await A.ev('HOOK.vc().MP.auth.currentUser.uid');
  H.th.engine.write(null, [{ p: 'premlog/' + u + '/s' + Date.now(), v: { i: 'jflu', d: -1, t: Date.now() - 1000 } }], { admin: true }); await sleep(5000); await A.ev("(HOOK.jg.insMenu('f'),1)"); await sleep(2500);
  await A.page.evaluate(() => { const M = window.__m326 = { k: [], s: [] }, P = AudioBufferSourceNode.prototype, o = P.start; P.start = function (w, ...a) { const c = this.context; if (this.buffer && this.buffer.duration > .3) M.s.push([performance.now(), Math.max(0, (w || 0) - c.currentTime) * 1000, ((c.baseLatency || 0) + (c.outputLatency || 0)) * 1000]); return o.call(this, w, ...a); }; window.addEventListener('keydown', () => M.k.push(performance.now()), true); });
  const take = () => A.page.evaluate(() => { const m = window.__m326, r = { k: m.k.splice(0), s: m.s.splice(0) }; return r; }); await take();
  const one = []; for (let i = 0; i < 12; i++) { await A.page.keyboard.press('Digit' + (1 + i % 5)); await sleep(350); const r = await take(), z = r.s.find(q => q[0] >= r.k[0]); if (z) one.push(z[0] - r.k[0] + z[1] + z[2]); }
  for (let i = 0; i < 40; i++) await A.page.keyboard.press('Digit' + (1 + i % 5)); await sleep(500); const b = await take(), gap = med(b.k.slice(1).map((t, i) => t - b.k[i]));
  console.log('วัดได้ กดทีละครั้ง ดัง ' + one.length + ' จาก 12 จากกดถึงเสียงออก ค่ากลาง ' + (one.length ? med(one).toFixed(0) : '-') + ' มิลลิวินาที | รัว ' + b.k.length + ' ครั้งห่างกัน ' + gap.toFixed(0) + ' มิลลิวินาที ดัง ' + b.s.length + ' ครั้ง'); await H.close(); process.exit(0);
})().catch(e => { console.log('พัง', e.message); process.exit(1); });
