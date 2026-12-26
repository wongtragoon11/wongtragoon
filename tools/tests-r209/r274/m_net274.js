'use strict';
// ตัววัดรอบ 274 (ไม่อยู่ในด่าน): ก่อนและหลังเปิดบีบอัดช่องสด วัดความหน่วงของก้าวเดิน เวลาตอบคำขอ ซีพียู และไบต์บนสาย ตามกฎวัดก่อนและหลังทุกครั้งที่แก้ทางเดินของข้อมูล
// โปรแกรมเซิร์ฟเวอร์รันแยกกระบวนการ เก็บลงดิสก์จริง กฎจริง ผู้เล่นจำลองส่งก้าวทุก 150 มิลลิวินาที และเซฟ 22 กิโลไบต์ทุก 4 วินาที (จังหวะเดียวกับเกม) อยู่กันช่องละ 10 คน
// ใช้: node --no-warnings tools/tests-r209/r274/m_net274.js [จำนวนคน 120] [วินาที 15] [จำนวนรอบ 2] [ความเร็วอัปโหลดของเครื่องผู้เล่น กิโลบิตต่อวินาที 0 = ไม่จำกัด]
// M_ITEMS = จำนวนของในกระเป๋าจำลอง 1650 เท่ากับเซฟ 52 กิโลไบต์ ขนาดเฉลี่ยที่วัดจากเครื่องจริง 26 ธ.ค. 2569 (รอบ 345)
// จำกัดอัปโหลดเพื่อจำลองเน็ตมือถือ: เซฟก้อนใหญ่ขวางทางก้าวเดินที่ต่อคิวอยู่ข้างหลังในสายเดียวกัน
const net = require('net'), cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const REPO = path.join(__dirname, '..', '..', '..'), { WebSocket } = require(path.join(REPO, 'server/vendor/ws')); const N = +process.argv[2] || 120, SEC = +process.argv[3] || 15, RND = +process.argv[4] || 2, UP = (+process.argv[5] || 0) * 125, sleep = ms => new Promise(r => setTimeout(r, ms));
const pct = (a, p) => { a.sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1) : 0; }, get = port => new Promise((a, b) => http.get({ host: '127.0.0.1', port, path: '/status' }, r => { let s = ''; r.on('data', d => s += d); r.on('end', () => { try { a(JSON.parse(s)); } catch (e) { b(e); } }); }).on('error', b));
const cpu = pid => { const f = fs.readFileSync('/proc/' + pid + '/stat', 'utf8').split(') ')[1].split(' '); return (+f[11] + +f[12]) * 10; };
const mk = (k, i) => JSON.stringify({ step: 35, exp: 1000 + i * 7, hp: 5000 - i, inv: Array.from({ length: +process.env.M_ITEMS || 700 }, (_, q) => ({ id: 'item' + (q * 7919 % 9973).toString(36), q: 1 + (q + k) % 9 })), pname: 'ผู้วัด' + k, x: 100 + i, y: 50, sv: i, t: Date.now() });
// สายของผู้เล่นหนึ่งคน: ขาขึ้นจำกัดความเร็ว ขาลงไม่จำกัด
const slowUp = (port, rate) => new Promise(res => { const s = net.createServer(a => { const b = net.connect(port, '127.0.0.1'); let free = 0; a.on('data', d => { for (let i = 0; i < d.length; i += 1400) { const c = d.subarray(i, i + 1400), now = performance.now(); free = Math.max(free, now) + c.length / rate * 1000; setTimeout(() => b.write(c), free - now); } }); b.on('data', d => a.write(d)); a.on('error', () => b.destroy()); b.on('error', () => a.destroy()); a.on('close', () => b.destroy()); b.on('close', () => a.destroy()); }); s.listen(0, '127.0.0.1', () => res(s)); });
async function run(deflate, port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mnet-')), p = cp.spawn(process.execPath, ['--no-warnings', path.join(REPO, 'server/src/server.js')], { env: Object.assign({}, process.env, { TH_PORT: String(port), TH_DATA_DIR: dir, TH_TEST_AUTH: '1', TH_MAX_PER_IP: '1000', TH_DEFLATE: deflate ? '1' : '0' }), stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { await sleep(100); try { await get(port); break; } catch (e) { } }
  const ack = [], fan = [], sent = new Map(); let bad = 0, on = true;
  const prox = UP ? await slowUp(port, UP) : null, cport = prox ? prox.address().port : port;
  const C = await Promise.all(Array.from({ length: N }, async (_, k) => {
    await sleep(k * 8); const w = new WebSocket('ws://127.0.0.1:' + cport + '/ws', { perMessageDeflate: true }), W = new Map(); let id = 0; await new Promise((a, b) => { w.on('open', a); w.on('error', b); });
    w.on('message', d => { const now = performance.now(); for (const m of [].concat(JSON.parse(String(d)))) { if (m.i && W.has(m.i)) { const [t, r] = W.get(m.i); W.delete(m.i); if (t) ack.push(now - t); if (m.e) bad++; r(m); } else if (m.g === 1) for (const x of m.m ? m.m : [[m.p, m.v]]) { const q = /^(u\d+)\/x$/.exec(x[0]); if (q && q[1] !== 'u' + k) { const t = sent.get(q[1] + '|' + x[1]); if (t) fan.push(now - t); } } } });
    const rq = (m, tm) => new Promise(r => { m.i = ++id; W.set(m.i, [tm ? performance.now() : 0, r]); w.send(JSON.stringify(m)); }); await rq({ o: 'auth', t: 't.u' + k }); const cell = '1_' + Math.floor(k / 10); await rq({ o: 'on', g: 1, p: 'presence/' + cell });
    return { k, w, rq, cell };
  }));
  const s0 = await get(port), c0 = cpu(p.pid), t0 = Date.now();
  await Promise.all(C.map(async c => { let x = 0, n = 0; const t1 = Date.now() + (c.k % 27) * 5.5; await sleep(Math.max(0, t1 - Date.now())); let sv = Date.now() + (c.k % 40) * 100; while (Date.now() - t0 < SEC * 1000) { x++; sent.set('u' + c.k + '|' + x, performance.now()); c.rq({ o: 'set', p: 'presence/' + c.cell + '/u' + c.k, v: { n: 'ผู้วัด' + c.k, x, y: 50, z: 'v', t: Date.now(), lv: 35 } }, 1); if (Date.now() >= sv) { sv += 4000; c.rq({ o: 'set', k: 1, p: 'saves/u' + c.k, v: { js: mk(c.k, n++), sv: n, st: 35, dv: 'd', ow: 'o', t: { '.sv': 'timestamp' } } }); } await sleep(150); } }));
  await sleep(500); const s1 = await get(port), c1 = cpu(p.pid), dt = SEC; for (const c of C) c.w.terminate(); if (prox) prox.close(); p.kill('SIGKILL'); fs.rmSync(dir, { recursive: true, force: true });
  return { อัปโหลดกิโลบิต: UP ? UP / 125 : 'ไม่จำกัด', บีบ: deflate ? 'เปิด' : 'ปิด', ก้าวถึงคนข้างๆ: { กลาง: pct(fan, .5), ใน95: pct(fan, .95), ใน99: pct(fan, .99) }, ตอบคำขอ: { กลาง: pct(ack, .5), ใน95: pct(ack, .95) }, ซีพียูเปอร์เซ็นต์ของหนึ่งแกน: +((c1 - c0) / dt / 10).toFixed(1), ขาขึ้นบนสายKBต่อคนต่อวินาที: +((s1.wIn - s0.wIn) / dt / N / 1024).toFixed(2), ขาลงบนสายKBต่อคนต่อวินาที: +((s1.wOut - s0.wOut) / dt / N / 1024).toFixed(2), หน่วยความจำMB: s1.rssMb, ผิดพลาด: bad, ก้าวที่นับ: fan.length };
}
(async () => { for (let r = 0; r < RND; r++) for (const d of [false, true]) { console.log(JSON.stringify(await run(d, 18770 + r * 2 + (d ? 1 : 0)))); await sleep(800); } process.exit(0); })().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
