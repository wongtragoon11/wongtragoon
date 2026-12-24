'use strict';
// พาข้อมูลที่อยู่ในหน่วยความจำข้ามการเริ่มบริการใหม่หนึ่งครั้ง (รอบ 276 B276-06) ใช้ตอนอัปเดตจากรุ่นที่ยังไม่เก็บช่องย่อย DEFAULT_KEEP ลงดิสก์เอง
// ขาออก: รันบนเครื่องเซิร์ฟเวอร์ด้วยผู้ใช้ ipo ก่อนเริ่มบริการใหม่ (server/deploy/install.sh เรียกให้) ขอบัตรบอทหนึ่งใบผ่านโฟลเดอร์ inbox อ่านช่องที่ผู้เล่นทุกคนอ่านได้อยู่แล้ว วางไว้ที่ inbox/keep-carry.json
// ขาเข้า: เซิร์ฟเวอร์รุ่นใหม่อ่านไฟล์นั้นก่อนรับผู้เล่น แล้วลบทิ้ง ไฟล์เก่าเกิน 5 นาทีไม่ใช้ แถวที่มีอยู่แล้วไม่ถูกทับ
// ทำไม่ได้ด้วยเหตุใดก็ตาม พิมพ์เหตุผลแล้วจบแบบปกติ ไม่ขวางการติดตั้ง
const fs = require('fs'), path = require('path');
const NAME = 'keep-carry.json', FRESH = 300000;
function carryIn(srv, dir, now) {
  const F = path.join(dir, NAME); if (!fs.existsSync(F)) return -1; let j = null; try { j = JSON.parse(fs.readFileSync(F, 'utf8')); } finally { fs.unlinkSync(F); }
  if (!j || !(Math.abs((now || Date.now()) - j.at) <= FRESH) || !j.v || typeof j.v !== 'object') return -2;
  const ops = [], kp = srv.store.kp; for (const t of Object.keys(kp)) { const v = j.v[t]; if (!v || typeof v !== 'object') continue; for (const k of Object.keys(v)) if (kp[t].test(k) && v[k] && typeof v[k] === 'object') for (const u of Object.keys(v[k])) { const x = v[k][u]; if (x && typeof x === 'object' && !Array.isArray(x) && srv.store.leaf([t, k, u]) === null) ops.push({ p: [t, k, u], v: x }); } }
  if (ops.length) srv.engine.write(null, ops, { admin: true }); return ops.length;
}
async function carryOut(url, dir) {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), st = await (await fetch(url + '/status', { signal: AbortSignal.timeout(4000) })).json();
  if (st.keep) return 'ไม่ต้องพา บริการรุ่นที่ทำงานอยู่เก็บลงดิสก์เองแล้ว'; if (!st.bots) return 'ข้าม รุ่นที่ทำงานอยู่ไม่มีทางเข้าที่ใช้อ่าน'; if (st.bots.open) return 'ข้าม กำลังทดสอบด้วยบอทอยู่';
  const id = 'carry-' + Date.now(), F = path.join(dir, 'crowd-' + id + '.json'), O = F.replace(/json$/, 'out');
  fs.writeFileSync(F + '.tmp', JSON.stringify({ id, at: Date.now(), op: 'open', n: 1, min: 1, wait: 0, say: '', end: '' }), { mode: 0o600 }); fs.renameSync(F + '.tmp', F);
  for (let i = 0; i < 120 && !fs.existsSync(O); i++) await sleep(100); if (!fs.existsSync(O)) { try { fs.unlinkSync(F); } catch (e) { } return 'ข้าม บริการไม่ตอบคำขอเปิดทางอ่าน'; }
  const o = JSON.parse(fs.readFileSync(O, 'utf8')); fs.unlinkSync(O); if (!o.ok || !o.key) return 'ข้าม เปิดทางอ่านไม่ได้ ' + String(o.err || '').slice(0, 20);
  const WebSocket = require('../vendor/ws'), { tokenOf } = require('./crowd'), { DEFAULT_KEEP } = require('./server'), ws = new WebSocket(url.replace(/^http/, 'ws') + '/ws', { handshakeTimeout: 4000, perMessageDeflate: false }), W = new Map(); let n = 0, rows = 0;
  ws.on('message', d => { for (const m of [].concat(JSON.parse(d))) if (m.i && W.has(m.i)) { W.get(m.i)(m); W.delete(m.i); } }); await new Promise((r, j) => { ws.on('open', r); ws.on('error', j); });
  const rq = m => new Promise((r, j) => { m.i = ++n; W.set(m.i, r); setTimeout(() => j(new Error('ไม่ตอบใน 5 วินาที')), 5000).unref(); ws.send(JSON.stringify(m)); }), get = async p => { const m = await rq({ o: 'get', p }); if (m.e) throw new Error(p + ' ' + m.e); return m.r; };
  const a = await rq({ o: 'auth', t: tokenOf(Buffer.from(o.key, 'hex'), 1) }); if (a.e) throw new Error('บัตรไม่ผ่าน');
  const v = { bossdmg: {}, mapchat: {} }, bd = await get('bossdmg') || {}, rb = await get('mapchat/rjbiz'); for (const k of Object.keys(bd)) if (DEFAULT_KEEP.bossdmg.test(k)) for (const u of Object.keys(bd[k])) if (!/^wb/.test(k) || +bd[k][u].d >= 8e8) (v.bossdmg[k] = v.bossdmg[k] || {})[u] = bd[k][u]; if (rb) v.mapchat.rjbiz = rb; // ราชันอสูรพาเฉพาะที่ปราบแล้ว เลือดที่ตีค้างอยู่เครื่องผู้เล่นเขียนใหม่เองเมื่อต่อกลับ
  for (const t of Object.keys(v)) for (const k of Object.keys(v[t])) rows += Object.keys(v[t][k]).length; const T = path.join(dir, NAME); fs.writeFileSync(T + '.tmp', JSON.stringify({ at: Date.now(), v }), { mode: 0o600 }); fs.renameSync(T + '.tmp', T); ws.terminate(); return 'พาไปด้วย ' + rows + ' แถว';
}
module.exports = { carryIn, carryOut, NAME };
if (require.main === module) carryOut(process.env.TH_URL || 'http://127.0.0.1:8787', path.join(process.env.TH_DATA_DIR || '/var/lib/ipo-thai', 'inbox')).catch(e => 'ข้าม ' + String(e && e.message || e).slice(0, 120)).then(s => { console.log(s); process.exit(0); });
