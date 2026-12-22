'use strict';
// ทดสอบรับภาระของเซิร์ฟเวอร์ไทย (รอบ 267 เครื่องมือวัด ไม่อยู่ในด่าน): ผู้เล่นจำลอง N คนเดินพร้อมกันทุกคน ส่งตำแหน่งทุก 150 มิลลิวินาที (ค่าเดียวกับตัวเกม) ผ่านกฎฐานข้อมูลจริง
// ฟังตำแหน่ง 9 ช่องรอบตัว ฟังรายชื่อคนออนไลน์ และแชทโลก เซฟทุก 30 วินาที (26 กิโลไบต์) แชททุก 10 วินาที (หนึ่งในสิบของผู้เล่น)
// ใช้: node server/test/load267.js [จำนวนคน=300] [จำนวนพื้นที่=15] [วินาที=40] [ที่อยู่เซิร์ฟเวอร์ เช่น ws://127.0.0.1:8080 (ไม่ใส่ = เปิดเซิร์ฟเวอร์ทดสอบเอง)]
const cp = require('child_process'), path = require('path');
const WebSocket = require('../vendor/ws');
const N = +(process.argv[2] || 300), AREAS = +(process.argv[3] || 15), SEC = +(process.argv[4] || 40), URL0 = process.argv[5] || '';
const CELL = 40, SAVE = JSON.stringify({ pad: 'x'.repeat(26000) });
(async () => {
  let child = null, url = URL0, port = 18267;
  if (!url) {
    const pin = (() => { try { cp.execSync('taskset -c 0 true'); return ['taskset', '-c', '0']; } catch (e) { return []; } })();
    child = cp.spawn(pin[0] || process.execPath, [...pin.slice(1), ...(pin.length ? [process.execPath] : []), '--no-warnings', path.join(__dirname, '..', 'src', 'server.js')], { env: Object.assign({}, process.env, { TH_PORT: String(port), TH_TEST_AUTH: '1', TH_MEMORY_ONLY: process.env.LOAD_DISK ? '' : '1', TH_DATA_DIR: process.env.LOAD_DISK || '', TH_MAX_PER_IP: '5000', TH_MAX_CONNS: '5000' }), stdio: ['ignore', 'pipe', 'inherit'] });
    await new Promise((res, rej) => { child.stdout.on('data', d => { if (/พร้อมที่/.test(String(d))) res(); }); child.on('exit', c => rej(new Error('server exit ' + c))); setTimeout(() => rej(new Error('server start timeout')), 8000); });
    url = 'ws://127.0.0.1:' + port;
  }
  const lat = []; let open = 0, closed = 0, errs = 0, denied = 0, sent = 0, recv = 0, bytes = 0; const timers = [];
  for (let i = 0; i < N; i++) setTimeout(() => {
    const ws = new WebSocket(url + '/ws'); const uid = 'b' + i, ar = i % AREAS; let x = 200 + ar * 1000 + Math.floor(Math.random() * 60), y = 200 + Math.floor(Math.random() * 60), id = 1, cells = new Set(), tag = 1, sv = 1; const tags = new Map();
    const tx = o => { o.i = id++; ws.send(JSON.stringify(o)); sent++; };
    const subs = () => { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), want = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) want.add((cx + a) + '_' + (cy + b)); for (const c of want) if (!cells.has(c)) { cells.add(c); tags.set(c, tag); tx({ o: 'on', g: tag++, p: 'presence/' + c }); } for (const c of [...cells]) if (!want.has(c)) { cells.delete(c); tx({ o: 'off', g: tags.get(c) }); tags.delete(c); } };
    ws.on('open', () => {
      open++; tx({ o: 'auth', t: 't.' + uid }); tx({ o: 'on', g: 100000, p: 'online' }); tx({ o: 'on', g: 100001, p: 'worldchat', q: { ob: 'c', ck: 't', sa: Date.now() - 60000 } });
      tx({ o: 'set', p: 'online/' + uid, v: { n: 'ผู้ฝึกตน' + i, t: { '.sv': 'timestamp' }, lv: 3 } }); subs(); let oc = '';
      timers.push(setInterval(() => { if (ws.readyState !== 1) return; x += Math.random() < 0.5 ? 1 : -1; y += Math.random() < 0.5 ? 1 : -1; if (x < 1) x = 1; if (y < 1) y = 1; const c = Math.floor(x / CELL) + '_' + Math.floor(y / CELL); if (oc && oc !== c) tx({ o: 'rm', p: 'presence/' + oc + '/' + uid }); oc = c; subs(); tx({ o: 'set', p: 'presence/' + c + '/' + uid, v: { n: 'ผู้ฝึกตน' + i, x, y, t: Date.now(), z: 'city1', lv: 3, ch: 'ฉายาทดสอบ' } }); }, 150));
      timers.push(setInterval(() => ws.readyState === 1 && tx({ o: 'set', p: 'saves/' + uid, v: { js: SAVE, st: 3, sv: sv++, t: { '.sv': 'timestamp' } } }), 30000 + Math.random() * 3000));
      if (i % 10 === 0) timers.push(setInterval(() => ws.readyState === 1 && tx({ o: 'set', p: 'worldchat/' + uid, v: { n: 'ผู้ฝึกตน' + i, m: 'สวัสดีสหายทุกคน วันนี้ไปล่าอสูรกันไหม', t: { '.sv': 'timestamp' } } }), 10000 + Math.random() * 2000));
    });
    ws.on('message', d => { bytes += d.length; const now = Date.now(); for (const m of JSON.parse(d)) { recv++; if (m.e) { if (m.e === 'permission_denied') denied++; else errs++; continue; } if (i % 10 || m.g === undefined || m.g >= 100000) continue; const v = m.v; if (v && typeof v === 'object') { if (typeof v.t === 'number' && v.x !== undefined) lat.push(now - v.t); else for (const k in v) { const r = v[k]; if (r && typeof r.t === 'number' && !m.n) lat.push(now - r.t); } } } });
    ws.on('close', () => closed++); ws.on('error', () => errs++);
  }, i * 8);
  const cpu = pid => { try { const s = require('fs').readFileSync('/proc/' + pid + '/stat', 'utf8').split(' '); return (+s[13] + +s[14]) / 100; } catch (e) { return 0; } };
  const pid = child ? (cp.execSync('pgrep -f "src/server.js" | head -1').toString().trim() | 0) : 0;
  await new Promise(r => setTimeout(r, N * 8 + 6000)); const c0 = cpu(pid), t0 = Date.now(), b0 = bytes; lat.length = 0;
  await new Promise(r => setTimeout(r, SEC * 1000));
  const dt = (Date.now() - t0) / 1000, c1 = cpu(pid), b1 = bytes; const L2 = lat.slice().sort((a, b) => a - b); const q = p => L2.length ? L2[Math.floor(L2.length * p)] : null;
  let st = null; try { st = await (await fetch(url.replace(/^ws/, 'http') + '/status')).json(); } catch (e) { }
  console.log('ผล', JSON.stringify({ คน: N, พื้นที่: AREAS, เชื่อมได้: open, หลุด: closed, ผิดพลาด: errs, ถูกกฎปฏิเสธ: denied, ตัวอย่าง: L2.length, หน่วงกลาง: q(0.5), หน่วง95: q(0.95), หน่วง99: q(0.99), หน่วงสูงสุด: L2.length ? L2[L2.length - 1] : null, ซีพียูเซิร์ฟเวอร์ร้อยละของหนึ่งแกน: pid ? +(100 * (c1 - c0) / dt).toFixed(1) : null, เมกะบิตต่อวินาทีขาออก: +((b1 - b0) * 8 / dt / 1e6).toFixed(1), แรมเซิร์ฟเวอร์เมกะไบต์: st && st.rssMb, เขียน: st && st.writes, ข้อผิดพลาดกฎภายใน: st && st.ruleErrs, ถูกตัด: st && st.kicked }));
  timers.forEach(clearInterval); if (child) child.kill('SIGTERM'); setTimeout(() => process.exit(0), 300);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
