// ผู้เล่นออนไลน์จำลอง 30 คน (รอบ 247 ผู้บงการสั่ง 19 ธ.ค. 2569 16:48 ถึง 17:16) รันบนเซิร์ฟเวอร์ GitHub Actions ไม่ใช่ส่วนของตัวเกม
// เขียนเฉพาะช่องของตัวเอง presence/{ช่อง}/{รหัส} online/{รหัส} pcard/{รหัส} (ข้อมูลผู้ฝึกตน) mapchat/mwcar/{รหัส} ผ่าน REST ด้วยค่าลับ FIREBASE_DB_SECRET (ไม่สมัครบัญชี ไม่ใช้รหัสผ่าน)
// ทุกคนจดสิ่งที่ทำและสิ่งผิดปกติที่เจอลง out/ ตอนจบหรือถูกสั่งหยุด ลบข้อมูลของตัวเองออกจากฐานข้อมูลทั้งหมด
// ใช้: node tools/bots/bots.js [นาที]   ชุดทดสอบ: require แล้วเรียก run({db, min, out})
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'map.json'), 'utf8'));
const unrle = (s, n) => { const a = new Uint8Array(n); let i = 0, v = 0; for (const r of s.split(',')) { const k = parseInt(r, 36) || 0; if (v) a.fill(1, i, Math.min(n, i + k)); i += k; v ^= 1 } return a };
const GR = {};
for (const k of Object.keys(MAP.g)) { const m = MAP.g[k], n = m.W * m.H; GR[k] = Object.assign({}, m, { k, walk: unrle(m.walk, n), road: m.road ? unrle(m.road, n) : null, prev: null, dist: null, q: null }) }
const buf = g => { if (!g.prev) { const n = g.W * g.H; g.prev = new Int32Array(n); g.dist = new Int32Array(n); g.q = new Int32Array(n) } return g };
// รายชื่อ 30 คน: ชื่อ เพศ โลก หน้าที่ ขั้นพลัง
// รายชื่อ 30 คน: ชื่อ เพศ แผนที่ (@c เดินทางทั่วโลกเซียน @m ทุกย่านโลกปัจจุบัน @b อาคารสาธารณะในโลกเซียน) หน้าที่ ขั้นพลัง
const ROSTER = [
  ['ต้นกล้า', 'm', 'mw1', 'walk', 3], ['ปลายฟ้า', 'f', 'mw1', 'walk', 5], ['นนท์ชัย', 'm', 'mw1', 'walk', 2], ['แบงค์', 'm', 'mw1', 'jog', 8], ['ออมจัง', 'f', 'mw1', 'jog', 5],
  ['ข้าวหอม', 'f', 'mw1', 'visit', 4], ['ธนากร', 'm', 'mw1', 'visit', 6], ['ชัยวัฒน์', 'm', 'mw1', 'drive', 7], ['วิภาวดี', 'f', 'mw1', 'drive', 5], ['ก้องภพ', 'm', 'mw1', 'listen', 3],
  ['พิมพ์ใจ', 'f', 'mw1', 'listen', 4], ['ศักดิ์ชัย', 'm', 'mw2', 'drive', 6], ['อรวรรณ', 'f', 'mw3', 'drive', 8], ['ประพันธ์', 'm', 'mw4', 'drive', 5], ['มายด์', 'f', 'mw2', 'walk', 6], ['ภูผา', 'm', 'mw3', 'walk', 4], ['จันทร์เจ้า', 'f', 'mw4', 'walk', 7], ['เต้ย', 'm', '@m', 'walk', 1],
  ['น้ำหวาน', 'f', '@m', 'walk', 3], ['หลินเฟิง', 'm', 'v', 'walk', 12], ['ไป๋ซือเหยียน', 'f', 'v', 'fly', 30], ['เฉินซวงหลง', 'm', 'v', 'sit', 42], ['หลิวอวี้ซิน', 'f', 'v', 'visit', 18],
  ['มู่ชิงซวง', 'f', 'c', 'walk', 36], ['เหลยอวิ๋นเทียน', 'm', 'c', 'fly', 54], ['ฟางซินอวี่', 'f', 'c', 'sit', 27], ['ฉินเยว่หยาง', 'm', '@c', 'walk', 8], ['ลั่วเสวี่ยอิง', 'f', '@c', 'walk', 48],
  ['จางเทียนหยวน', 'm', '@c', 'walk', 22], ['ซ่งหลิงเอ๋อ', 'f', '@c', 'fly', 33], ['กู้ชางไห่', 'm', '@c', 'visit', 15], ['ใบเตย', 'f', '@b', 'walk', 5], ['กันต์', 'm', '@b', 'walk', 59]];
const ZK = Object.keys(GR), POOL = { '@m': ZK.filter(k => /^mw[1-4]$/.test(k)), '@b': ZK.filter(k => /^(bd_|nlb_|nlh_|k\d|ps_in|zrj_)/.test(k)), '@c': ZK.filter(k => !/^(mw|bd_|nlb_|nlh_|k\d|ps_in|zrj_)/.test(k) && GR[k].W * GR[k].H >= 20000) };
const idOf = i => crypto.createHash('sha256').update('ipo-r247-bot-' + i).digest('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 28);
const IDS = new Set(ROSTER.map((r, i) => idOf(i)));
const cellOf = (x, y) => Math.floor(x / 40) + '_' + Math.floor(y / 40);
const ARE = /^([GFMC])([a-z0-9.]{0,40}):([0-9a-z]{1,6})$/, ACT_M = 1679616;
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const idx = (g, x, y) => { const l = x - g.x0, t = y - g.y0; return l >= 0 && t >= 0 && l < g.W && t < g.H ? t * g.W + l : -1 };
const okAt = (g, x, y, road) => { const i = idx(g, x, y); return i >= 0 && (road ? g.road : g.walk)[i] === 1 };
const xy = (g, c) => { const l = c % g.W; return [g.x0 + l, g.y0 + (c - l) / g.W] };
// ค้นกว้างบนตาราง (ถนนหรือทางเดิน) จากช่องเริ่ม stop คืนค่าจริงเมื่อเจอช่องที่ต้องการ
function bfs(g, sx, sy, road, stop, lim) {
  const s = idx(g, sx, sy), M = road ? g.road : g.walk; if (s < 0 || !M || !M[s]) return null; buf(g);
  const { prev, dist, q } = g; dist.fill(-1); let h = 0, tl = 0; q[tl++] = s; dist[s] = 0; prev[s] = -1; lim = lim || 1e9;
  while (h < tl) { const c = q[h++]; if (stop && stop(c, dist[c])) return { end: c, n: tl }; if (dist[c] >= lim) continue; const cx = c % g.W, cy = (c - cx) / g.W;
    for (const [dx, dy] of D4) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= g.W || ny >= g.H) continue; const n = ny * g.W + nx; if (dist[n] >= 0 || !M[n]) continue; dist[n] = dist[c] + 1; prev[n] = c; q[tl++] = n } }
  return { end: -1, n: tl };
}
const chain = (g, end) => { const p = []; for (let c = end; c >= 0; c = g.prev[c]) p.push(xy(g, c)); return p.reverse() };
// ช่องสุ่มที่เดินไปถึงได้จริง ระยะทางเดิน a ถึง b ก้าว คืนเส้นทางจากจุดเริ่ม
function far(g, x, y, a, b, road) { const r = bfs(g, x, y, road, null, b); if (!r) return null; let pk = -1, n = 0; for (let i = 0; i < r.n; i++) { const c = g.q[i], d = g.dist[c]; if (d >= a && d <= b && Math.random() * (++n) < 1) pk = c } return pk < 0 ? null : chain(g, pk) }
// ช่องทางเดินที่ใกล้ที่สุด (กรณียืนอยู่บนช่องที่ตารางไม่นับ)
function snap(g, x, y, road) { if (okAt(g, x, y, road)) return [x, y]; for (let r = 1; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; if (okAt(g, x + dx, y + dy, road)) return [x + dx, y + dy] } return null }
// เส้นทางจากเรา (bx,by) ไปหาเป้า (tx,ty) ค้นจากเป้า แล้วกลับลำดับ
function toward(g, bx, by, tx, ty, lim) { const t = snap(g, tx, ty), b = snap(g, bx, by); if (!t || !b) return null; const bi = idx(g, b[0], b[1]); const r = bfs(g, t[0], t[1], false, c => c === bi, lim || 400); if (!r || r.end < 0) return null; return chain(g, r.end).reverse() }
function run(o) {
  o = o || {}; const db = o.db, out = o.out || path.join(process.cwd(), 'out'), MIN = +o.min || 350, N = Math.max(1, Math.min(ROSTER.length, +o.n || ROSTER.length));
  const T0 = Date.now(), END = T0 + MIN * 60000; let off = 0, stop = false;
  const srv = () => Date.now() + off, SV = { '.sv': 'timestamp' };
  try { fs.mkdirSync(out, { recursive: true }) } catch (e) {}
  const LOG = path.join(out, 'bots-log.jsonl'); try { fs.writeFileSync(LOG, '') } catch (e) {}
  const ST = { patch: 0, patchErr: 0, scan: 0, scanErr: 0, real: 0, realMax: 0, anom: {}, lastErr: '', noPath: 0 };
  const B = ROSTER.slice(0, N).map((r, i) => ({ i, id: idOf(i), n: r[0], sx: r[1], pool: POOL[r[2]] || (/^(walk|jog|fly|sit)$/.test(r[3]) ? (r[2].startsWith('mw') ? POOL['@m'] : POOL['@c']) : null), g: GR[POOL[r[2]] ? pick(POOL[r[2]]) : r[2]], moveT: Date.now() + R(5, 15) * 60000, role: r[3], lv: r[4], x: 0, y: 0, st: r[3] === 'fly' ? 'F' : 'G', q: [], seq: R(1, 9000), qt: 0, path: null, pi: 0, nx: 0, mode: 'start', until: 0, cell: '', wT: 0, dirty: true, k: { step: 0, visit: 0, drive: 0, nopath: 0, tp: 0 }, last: '' }));
  const lg = (b, e, x) => { const ln = JSON.stringify({ t: new Date(srv()).toISOString(), who: b ? b.n : 'ระบบ', id: b ? b.i : -1, x: b ? b.x : undefined, y: b ? b.y : undefined, z: b ? b.g.z : undefined, e, x2: x }); try { fs.appendFileSync(LOG, ln + '\n') } catch (er) {} if (o.echo) console.log(ln) };
  const act = (b, c) => { b.q.push(c); while (b.q.length > 6 || b.q.join('.').length > 40) b.q.shift(); b.seq = (b.seq + 1) % ACT_M; b.qt = srv(); b.dirty = true };
  const aStr = b => b.st + b.q.join('.') + ':' + b.seq.toString(36);
  const STT = MAP.st || []; const card = b => { const r = STT[Math.max(0, Math.min(STT.length - 1, b.lv))] || ['', 100, 10, 5, 30]; const mh = Math.round(r[1] * 1.2), at = Math.round(r[2] * 1.25); return { n: b.n, st: b.lv, hp: mh, mh, at, df: Math.max(5, Math.round(at * .35)), pw: Math.round(r[4] * 1.3), eq: gear(b), ti: '', ch: b.lv >= 40 ? 'ฉายา' + (b.sx === 'f' ? 'เซียนหญิงผู้ข้ามทัณฑ์' : 'ผู้ข้ามทัณฑ์สายฟ้า') : '', t: SV } };
  const EQ = MAP.eq || { w: [], a: [], s: {} }; const gear = b => { const f = Math.max(0, Math.min(1, b.lv / 59)), en = Math.min(10, Math.floor(b.lv / 6)), at = (L, j) => L && L.length ? L[Math.max(0, Math.min(L.length - 1, Math.round(f * (L.length - 1) * .92) - ((b.i + j) % 3)))] : null, o = [];
    const w = at(EQ.w, 0), a = at(EQ.a, 1); if (w) o.push('w:' + w + ':' + en); if (a) o.push('a:' + a + ':' + en); Object.keys(EQ.s || {}).forEach((k, j) => { const id = at(EQ.s[k], j + 2); if (id && (b.lv >= 3 || j < 2)) o.push(k + ':' + id + ':' + en) }); return o.join('|').slice(0, 900) };
  const realm = lv => String((STT[lv] || [''])[0]).split(' ')[0];
  const grow = b => { const now = Date.now(); if (b.trib && b.trib.length && now >= b.trib[0]) { b.trib.shift(); act(b, 'trstrike'); if (!b.trib.length) lg(b, 'ผ่านทัณฑ์สายฟ้าสำเร็จ') } if (b.g.k.startsWith('mw') || now < (b.upT || 0)) return; if (!b.upT) { b.upT = now + R(15, 35) * 60000; return } b.upT = now + R(15, 35) * 60000; if (b.lv >= STT.length - 1) return;
    const old = realm(b.lv); b.lv++; b.cardDirty = true; b.dirty = true; b.onlDirty = true; lg(b, 'ทะลวงขั้นเป็น ' + (STT[b.lv] || [''])[0]); if (realm(b.lv) !== old) { act(b, 'trcloud'); b.trib = [now + 8000, now + 11000, now + 14000]; lg(b, 'เมฆทัณฑ์สายฟ้าก่อตัว รับทัณฑ์ข้ามขั้นใหญ่') } };
  const pres = b => ({ n: b.n, x: b.x, y: b.y, t: SV, z: b.g.z, a: aStr(b), q: b.qt || 0, lv: b.lv, pv: 0, pw: card(b).pw });
  const go = (b, p, ms) => { b.path = p && p.length > 1 ? p : null; b.pi = 0; b.sp = ms || 550; b.nx = Date.now() };
  const place = (b, x, y) => { b.x = x; b.y = y; b.dirty = true };
  // ผู้เล่นจริงที่ออนไลน์ (อ่านโหนด presence ทุก 5 วินาที) และตัวตรวจความผิดปกติของข้อมูลผู้เล่น
  let REAL = [], scanBusy = false, scanT = 0; const seenDup = {}, anT = {};
  const anom = (k, uid, msg) => { const key = k + '|' + uid; if (Date.now() - (anT[key] || 0) < 600000) return; anT[key] = Date.now(); ST.anom[k] = (ST.anom[k] | 0) + 1; lg(null, 'พบความผิดปกติในข้อมูลผู้เล่นจริง: ' + msg) };
  const scan = async () => { if (scanBusy) return; scanBusy = true; scanT = Date.now(); try { const P = (await db.get('presence')) || {}; ST.scan++; const now = srv(), by = {}, L = [];
    for (const c of Object.keys(P)) { const m = P[c] || {}; for (const u of Object.keys(m)) { if (IDS.has(u)) continue; const v = m[u]; if (!v || typeof v !== 'object') continue;
      if (typeof v.x !== 'number' || typeof v.y !== 'number' || !Number.isFinite(v.x) || !Number.isFinite(v.y)) { anom('xy', u, 'ตำแหน่งไม่ใช่ตัวเลข ช่อง ' + c); continue }
      if (v.x < 0 || v.y < 0) anom('neg', u, 'พิกัดติดลบ ' + v.x + ',' + v.y);
      if (typeof v.t !== 'number') { anom('t', u, 'ไม่มีเวลา ช่อง ' + c); continue }
      if (v.t > now + 120000) anom('fut', u, 'เวลาล่วงหน้าเกิน 2 นาที');
      if (cellOf(v.x, v.y) !== c) anom('cell', u, 'อยู่ผิดช่อง เก็บที่ ' + c + ' แต่พิกัดเป็นของช่อง ' + cellOf(v.x, v.y));
      if (typeof v.a === 'string' && v.a && !ARE.test(v.a)) anom('a', u, 'รหัสการกระทำผิดรูปแบบ ' + v.a.slice(0, 30));
      if (now - v.t > 3600000) anom('old', u, 'ข้อมูลตำแหน่งค้างเกิน 1 ชั่วโมง ไม่ถูกลบ ช่อง ' + c);
      if (now - v.t < 30000) { (by[u] = by[u] || []).push(c); L.push({ u, n: String(v.n || ''), x: Math.round(v.x), y: Math.round(v.y), z: String(v.z || ''), t: v.t }) } } }
    for (const u of Object.keys(by)) { if (by[u].length > 1) { seenDup[u] = (seenDup[u] | 0) + 1; if (seenDup[u] >= 2) anom('dup', u, 'ผู้เล่นคนเดียวอยู่ ' + by[u].length + ' ช่องพร้อมกัน ' + by[u].join(' ')) } else delete seenDup[u] }
    REAL = L; ST.real = L.length; ST.realMax = Math.max(ST.realMax, L.length) } catch (e) { ST.scanErr++; ST.lastErr = String(e && e.message || e).slice(0, 120) } finally { scanBusy = false } };
  const gridOf = p => { const g = GR[p.z]; if (!g) return null; return snap(g, p.x, p.y) ? g : null };
  const busyOn = {};
  // ---------- ผู้มาเยือน: เดินเข้าไปหาผู้เล่นจริง ยืนใกล้ แล้วเดินจากไป ----------
  const visit = b => { const now = Date.now();
    if (b.mode === 'start' || b.mode === 'vpick') { const C = REAL.filter(p => gridOf(p) && (busyOn[p.u] | 0) < 2); if (!C.length) { b.mode = 'vwander'; b.until = now + R(20000, 40000); go(b, far(b.g, b.x, b.y, 15, 50), 250); return }
      C.sort((p, q) => (b.seen && b.seen[p.u] || 0) - (b.seen && b.seen[q.u] || 0)); const p = C[0], g = gridOf(p); b.tg = p.u; busyOn[p.u] = (busyOn[p.u] | 0) + 1; (b.seen = b.seen || {})[p.u] = now;
      let path = g === b.g ? toward(g, b.x, b.y, p.x, p.y, 160) : null;
      if (!path) { const t = snap(g, p.x, p.y); const r = t && far(g, t[0], t[1], 40, 48); if (!r) { b.k.nopath++; ST.noPath++; lg(b, 'หาทางไปหาผู้เล่น ' + p.n + ' ไม่ได้ ที่ ' + p.x + ',' + p.y + ' (' + p.z + ') อาจเป็นจุดที่เดินเข้าไม่ถึง'); busyOn[p.u]--; b.mode = 'vwander'; b.until = now + 20000; return }
        path = r.reverse(); b.g = g; place(b, path[0][0], path[0][1]); b.k.tp++; lg(b, 'ปรากฏตัวห่างผู้เล่น ' + p.n + ' ราว 45 ก้าว แล้วเดินเข้าไปหา') }
      else lg(b, 'เดินไปหาผู้เล่น ' + p.n + ' ระยะ ' + path.length + ' ก้าว');
      go(b, path.slice(0, Math.max(1, path.length - 2)), 230); b.mode = 'vgo'; b.until = now + 180000; return }
    const p = REAL.find(q => q.u === b.tg);
    if (b.mode === 'vgo') { if (!p || now > b.until) { if (p) lg(b, 'ตามผู้เล่น ' + p.n + ' ไม่ทันใน 3 นาที เลิกตาม'); return leave(b) }
      const d = Math.abs(p.x - b.x) + Math.abs(p.y - b.y); if (d <= 3) { b.mode = 'vstay'; b.until = now + R(40000, 80000); b.path = null; b.k.visit++; lg(b, 'มาถึงข้างผู้เล่น ' + p.n + ' ระยะ ' + d + ' ก้าว ยืนอยู่ด้วยสักพัก'); return }
      if (!b.path || (b.path && Math.abs(b.path[b.path.length - 1][0] - p.x) + Math.abs(b.path[b.path.length - 1][1] - p.y) > 5)) { const np = toward(b.g, b.x, b.y, p.x, p.y, 200); if (np) go(b, np.slice(0, Math.max(1, np.length - 2)), 230); else { lg(b, 'ผู้เล่น ' + p.n + ' ไปอยู่ที่เดินไปไม่ถึง'); return leave(b) } } return }
    if (b.mode === 'vstay') { if (!p) { lg(b, 'ผู้เล่นที่มาหาออฟไลน์หรือไปโลกอื่นแล้ว'); return leave(b) } const d = Math.abs(p.x - b.x) + Math.abs(p.y - b.y);
      if (d > 6) { if (gridOf(p) !== b.g) return leave(b); b.mode = 'vgo'; b.until = now + 120000; b.path = null; lg(b, 'ผู้เล่น ' + p.n + ' เดินไป ตามไปด้วย'); return }
      if (now > b.until) { lg(b, 'บอกลาผู้เล่น ' + p.n + ' แล้วเดินจากไป'); return leave(b) }
      if (!b.path && Math.random() < .05) { const s = far(b.g, b.x, b.y, 1, 2); if (s && Math.abs(s[s.length - 1][0] - p.x) + Math.abs(s[s.length - 1][1] - p.y) >= 1) go(b, s, 300) } return }
    if (b.mode === 'vleave') { if (!b.path) { b.mode = 'vcool'; b.until = now + R(20000, 60000) } return }
    if (b.mode === 'vcool' || b.mode === 'vwander') { if (now > b.until) b.mode = 'vpick'; else if (!b.path && Math.random() < .03) go(b, far(b.g, b.x, b.y, 8, 30), 250) } };
  const leave = b => { if (b.tg && busyOn[b.tg]) busyOn[b.tg]--; b.tg = null; b.mode = 'vleave'; const p = far(b.g, b.x, b.y, 55, 80); if (!p) { b.k.nopath++; lg(b, 'หาทางเดินออกไปไกลไม่ได้ อาจติดอยู่ในพื้นที่แคบ'); b.mode = 'vcool'; b.until = Date.now() + 30000; return } go(b, p, 230) };
  // ---------- กิจกรรมแบบผู้เล่นจริง (ส่งรหัสเสียงให้คนรอบตัวได้ยิน ใช้เฉพาะรหัสที่เกมลงทะเบียนเสียงไว้แล้ว) ไม่มีใครยืนเฉย ----------
  const SQ = a => i => a[i % a.length], RN = a => () => pick(a);
  const ACTS = { c: [['ฝึกวิชาธาตุ', [20, 50], [1500, 2800], RN(['kfire', 'kwater', 'kearth', 'kair', 'ksword', 'kqi']), 1], ['ล่าอสูร', [40, 90], [1100, 1900], i => i % 7 === 6 ? 'mkill' : i % 7 === 0 && i ? 'pick' : pick(['kfist', 'ksword']), 1], ['เก็บสมุนไพร', [30, 60], [3000, 5500], () => 'pick', 1], ['ค้าขายแลกเหรียญ', [15, 35], [4000, 7000], () => 'coin', 0], ['รักษาและเสริมพลัง', [8, 14], [2500, 3500], SQ(['kheal', 'kbuff']), 0]],
    m: [['ซื้อของในร้าน', [20, 40], [3000, 5000], SQ(['mwsdoor', 'mwpick', 'mwpick', 'mwpick', 'mwpay', 'mwsdoor']), 0], ['สั่งกาแฟ', [25, 40], [3000, 4500], SQ(['mwcfbe', 'mwcfgr', 'mwcfsh', 'mwcfst', 'mwcfmi', 'mwcfli', 'mwcfsw', 'mwcfsv', 'mwdrink']), 0], ['คุยโทรศัพท์', [20, 45], [6000, 12000], SQ(['mwphring', 'mwphone', 'mwphnote']), 1], ['กินข้าวดื่มน้ำ', [20, 35], [3500, 5000], SQ(['mweat', 'mweat', 'mwdrink', 'mweat', 'mwdrink']), 0], ['ออกกำลังกาย', [30, 60], [2000, 3000], i => i % 12 === 11 ? 'mwtowel' : 'mwfit', 0], ['นั่งพัก', [20, 40], [15000, 25000], SQ(['mwsit', 'mwup']), 0], ['ทำงานพาร์ตไทม์', [30, 60], [3000, 5000], RN(['mwjbox', 'mwjsack', 'mwjtray', 'mwjwipe', 'mwjpaper', 'mwjpen', 'mwjstock']), 0]] };
  const doAct = b => { const now = Date.now(), d = b.do; if (!d) return false; if (now >= d.end) { b.do = null; if (b.st === 'M') { b.st = 'G'; b.dirty = true } lg(b, 'ทำ' + d.a[0] + 'เสร็จ'); return false }
    if (now >= d.nx) { act(b, d.a[3](d.i++)); d.nx = now + R(d.a[2][0], d.a[2][1]); if (d.a[4] && !b.path && Math.random() < .35) go(b, far(b.g, b.x, b.y, 2, 6), 250) } return true };
  const startAct = b => { const L = ACTS[b.g.k.startsWith('mw') ? 'm' : 'c']; const a = pick(L); b.do = { a, i: 0, nx: Date.now() + 400, end: Date.now() + R(a[1][0], a[1][1]) * 1000 }; lg(b, 'เริ่ม' + a[0]) };
  // ---------- คนเดินเล่น นักวิ่ง ผู้เหาะ ผู้นั่งสมาธิ ----------
  const wander = b => { const now = Date.now(); if (doAct(b)) return; if (b.pool && now > b.moveT && !b.path) { const k = pick(b.pool.filter(z => z !== b.g.k)) || b.g.k, g = GR[k], s = snap(g, ...g.spawn); if (s) { const p = far(g, s[0], s[1], 5, 40), q = p ? p[p.length - 1] : s; b.g = g; place(b, q[0], q[1]); lg(b, 'เดินทางไป ' + (g.n || k)) } b.moveT = now + (b.pool === POOL['@b'] ? R(3, 8) : R(6, 15)) * 60000; b.until = 0 } if (b.path || now < b.until) return;
    if (b.walked) { b.walked = 0; if (b.role === 'sit' && Math.random() < .5) { b.st = 'M'; b.dirty = true; b.do = { a: ['นั่งสมาธิดูดซับลมปราณ', 0, [20000, 40000], () => 'kqi', 0], i: 0, nx: now + 20000, end: now + R(60000, 180000) }; lg(b, 'เริ่มนั่งสมาธิดูดซับลมปราณ'); return } if (b.role !== 'jog' && Math.random() < .85) { startAct(b); return } }
    if (b.role === 'fly') { if (b.st === 'F' && Math.random() < .25) { b.st = 'G'; b.dirty = true; b.until = now + R(20000, 45000); lg(b, 'ร่อนลงพักบนพื้น'); return } if (b.st === 'G') { b.st = 'F'; b.dirty = true; lg(b, 'เหาะขึ้นฟ้า') } }
    const [a, c, ms] = b.role === 'jog' ? [60, 160, 170] : b.role === 'fly' ? [40, 160, 120] : [15, 90, R(220, 280)];
    const p = far(b.g, b.x, b.y, a, c); if (!p) { b.k.nopath++; ST.noPath++; lg(b, 'หาที่เดินต่อไม่ได้ อาจติดอยู่ในพื้นที่แคบ'); const s = snap(b.g, ...b.g.spawn); if (s) place(b, s[0], s[1]); b.until = now + 10000; return }
    go(b, p, ms); b.walked = 1; b.until = now + R(300, 1500) };
  // ---------- คนขับรถ (รถเก๋งเล็กจอดในลานร้านเช่ารถ) และคนยืนฟังที่ยืนรอใกล้รถ ----------
  const CAR = {}; const DXF = [0, 1, 1, 1, 0, -1, -1, -1], DYF = [-1, -1, 0, 1, 1, 1, 0, -1];
  // ยานพาหนะทุกแบบของเกม: รถยนต์ 6 แบบ (ความยาวและส่วนหน้าตาม CT ของ carSystem.js) และมอเตอร์ไซค์ 3 แบบ (bikeSystem.js) วนใช้ครบทุกคัน
  const CTL = [[4, 1], [5, 1], [5, 1], [8, 1], [5, 2], [5, 2], [7, 1], [5, 1], [5, 1]], CN = ['รถเก๋งเล็ก', 'รถเก๋งกลาง', 'รถตู้', 'รถบรรทุกหกล้อ', 'รถหรู', 'รถสปอร์ต', 'รถบัสเล็ก', 'รถกระบะ', 'รถอเนกประสงค์'], DSX = 'emvtlsbpu', DO = t => 'mwrcdo' + DSX[t], DC = t => 'mwrcdc' + DSX[t], BN = ['มอเตอร์ไซค์ 110', 'มอเตอร์ไซค์สองจังหวะ', 'บิ๊กไบค์'];
  const KINDS = [{ c: 0 }, { b: 0 }, { c: 1 }, { c: 5 }, { c: 7 }, { b: 1 }, { c: 2 }, { c: 4 }, { c: 8 }, { b: 2 }, { c: 6 }, { c: 3 }], kName = k => k.b != null ? BN[k.b] : CN[k.c];
  const carRec = (b, s) => { const c = CAR[b.id], e = Math.floor((srv() + 86400000) / 1000), t = c.t | 0, need = CTL[t][0] - CTL[t][1], h = 0, w = s === 2 ? '' : '40'.repeat(Math.max(0, need - 1));
    return { m: s === 2 ? 'c1|' + t + '|2|' + e + '||||' : 'c1|' + t + '|' + s + '|' + e + '|' + c.x + '|' + c.y + '|' + h + '|' + w, n: b.n, t: SV, tt: 'r1|1|0' } };
  const setCar = (b, s, x, y) => { const c = CAR[b.id]; if (x !== undefined) { c.x = x; c.y = y } c.s = s; c.dirty = true };
  const drive = b => { const now = Date.now(), c = CAR[b.id]; if (!c) return; if (now < b.until) return;
    switch (b.mode) {
      case 'start': case 'dwalk': if (b.mode === 'start') { b.mode = 'dwalk'; go(b, far(b.g, b.x, b.y, 20, 60), 250); b.until = now + R(20000, 60000); return } if (b.path) return;
        { const p = toward(b.g, b.x, b.y, c.x - 2, c.y, 250); if (!p) { b.k.nopath++; lg(b, 'เดินกลับไปที่รถไม่ได้'); place(b, c.x - 2, c.y); } else { go(b, p, 240); lg(b, 'เดินกลับไปที่รถในลานร้านเช่ารถ') } b.mode = 'dtocar'; return }
      case 'dtocar': if (b.path) return; c.k = KINDS[(b.kk = (b.kk | 0) + 1) % KINDS.length]; if (c.k.c != null) { c.t = c.k.c; c.hide = false; act(b, DO(c.t)); lg(b, 'เปิดประตู' + kName(c.k) + ' ขึ้นนั่ง') } else { c.hide = true; c.dirty = true; lg(b, 'ขึ้นคร่อม' + kName(c.k)) } b.mode = 'din'; b.until = now + 1200; return;
      case 'din': place(b, c.x, c.y); if (c.k.c != null) { act(b, DC(c.t)); setCar(b, 1); lg(b, 'ปิดประตูรถ') } b.mode = 'dstart'; b.until = now + R(1500, 4000); return;
      case 'dstart': act(b, c.k.c != null ? 'mwrcs' + c.t : 'bk' + c.k.b + '1'); b.mode = 'dgo'; b.until = now + 2500; lg(b, 'สตาร์ทเครื่อง' + kName(c.k)); return;
      case 'dgo': { b.legs = R(3, 6); const p = farR(b.g, c.x, c.y); if (!p) { b.k.nopath++; lg(b, 'หาเส้นทางถนนออกจากลานไม่ได้'); b.mode = 'dstop'; return } b.route = p; b.ri = 0; b.back = false; if (c.k.c != null) { c.hide = false; setCar(b, 2) } b.mode = 'ddrive'; b.k.drive++; b.eT = 0; lg(b, 'ออก' + kName(c.k) + ' ขับไปตามถนน ' + p.length + ' ช่อง'); return }
      case 'ddrive': { const sp = (c.k.c === 3 || c.k.c === 6 ? 2 : c.k.c === 5 || c.k.b === 2 ? 4 : 3) + (b.ri > 6 && b.ri < b.route.length - 8 ? 2 : 0); b.ri = Math.min(b.route.length - 1, b.ri + sp); const q = b.route[b.ri]; place(b, q[0], q[1]);
        if (now - b.eT >= 900) { b.eT = now; act(b, (c.k.c != null ? 'cr' + c.t : 'bk' + c.k.b) + (b.ri < 4 || b.ri > b.route.length - 6 ? 2 : R(4, 6))) }
        b.until = now + 300; if (b.ri >= b.route.length - 1) { if (!b.back && b.legs > 1) { const p2 = farR(b.g, q[0], q[1]); if (p2) { b.legs--; b.route = p2; b.ri = 0; const st = pick(['จอดติดไฟแดง', 'จอดแวะเติมน้ำมัน', 'จอดแวะส่งของ', 'จอดรอรับคน', 'บีบแตรทักคนข้างทาง']); if (/เติมน้ำมัน/.test(st)) act(b, 'mwrcfu'); if (/แตร/.test(st)) act(b, c.k.b != null ? 'mwbkhn' + (c.k.b === 2 ? 2 : 1) : c.t === 3 || c.t === 6 ? 'mwrchb' : 'mwthorn'); b.until = now + R(3000, 9000); lg(b, st + ' แล้วขับต่อไปอีก ' + p2.length + ' ช่อง'); return } } if (!b.back) { const r = toward2(b.g, q[0], q[1], c.x, c.y); if (!r) { lg(b, 'หาทางขับกลับลานไม่ได้ จอดตรงนี้แทน'); setCar(b, 1, q[0], q[1]); b.mode = 'dstop'; return } b.route = r; b.ri = 0; b.back = true; lg(b, 'กลับรถ ขับกลับไปจอดที่ลาน'); return } setCar(b, 1); b.mode = 'dstop'; b.until = now + 1500; lg(b, 'จอดรถเข้าช่องจอด') } return }
      case 'dstop': if (c.k.c != null) { act(b, 'mwrcp' + c.t); act(b, 'crx'); setCar(b, 0) } else act(b, 'bkx'); b.mode = 'dout'; b.until = now + R(2000, 5000); lg(b, 'ดับเครื่อง' + kName(c.k) + ' จอดในลาน'); return;
      case 'dout': { if (c.k.c != null) act(b, DO(c.t)); const s = snap(b.g, c.x - 2, c.y) || snap(b.g, c.x + 3, c.y); if (s) place(b, s[0], s[1]); b.mode = 'dclose'; b.until = now + 1100; lg(b, c.k.c != null ? 'เปิดประตูลงจากรถ' : 'ลงจากมอเตอร์ไซค์'); return }
      case 'dclose': if (c.k.c != null) act(b, DC(c.t)); else c.hide = false, c.t = 0, c.dirty = true; lg(b, 'ลงจาก' + kName(c.k) + ' แล้วเดินไปที่อื่น'); b.mode = 'dwalk'; go(b, far(b.g, b.x, b.y, 40, 120), 250); b.until = now + R(60000, 150000); return } };
  const farR = (g, x, y) => far(g, x, y, 300, 900, true) || far(g, x, y, 100, 300, true) || far(g, x, y, 25, 100, true);
  const toward2 = (g, x, y, tx, ty) => { const ti = idx(g, tx, ty); const r = bfs(g, x, y, true, c => c === ti, 8000); return r && r.end >= 0 ? chain(g, r.end) : null };
  const listen = b => { const now = Date.now(); const d = B.find(q => q.role === 'drive' && q.pair === b.i); if (!d || !CAR[d.id]) return wander(b); const c = CAR[d.id];
    const want = d.mode === 'dtocar' || d.mode === 'din' || d.mode === 'dstart' || d.mode === 'dgo' || (d.mode === 'ddrive' && d.back) || d.mode === 'dstop' || d.mode === 'dout' || d.mode === 'dclose';
    if (want) { if (b.mode !== 'lnear') { const p = toward(b.g, b.x, b.y, c.x - 4, c.y + 1, 250); if (p) { go(b, p, 240); lg(b, 'เดินไปยืนรอใกล้รถของ ' + d.n + ' ฟังเสียงรถ') } b.mode = 'lnear' } return }
    if (b.mode === 'lnear') { b.mode = 'lstay'; b.until = now + R(20000, 45000); lg(b, 'ยืนคุยกับ ' + d.n + ' ข้างรถสักพัก'); return }
    if (b.mode === 'lstay' && now < b.until) return; if (b.mode === 'lstay') { b.mode = 'walk'; lg(b, 'แยกย้ายเดินไปที่อื่น') } wander(b) };
  // ---------- รอบการทำงานหลัก ----------
  const stepAll = () => { const now = Date.now(); for (const b of B) { try {
    grow(b); if (b.role === 'visit') visit(b); else if (b.role === 'drive') drive(b); else if (b.role === 'listen') listen(b); else wander(b);
    let mv = 0; while (b.path && now >= b.nx && mv++ < 3) { b.pi++; const q = b.path[b.pi]; if (q) { place(b, q[0], q[1]); b.k.step++ } if (!q || b.pi >= b.path.length - 1) b.path = null; b.nx = Math.max(b.nx + (b.st === 'F' ? 120 : b.sp), now - 400) }
  } catch (e) { ST.lastErr = String(e && e.stack || e).slice(0, 200); lg(b, 'ตัวควบคุมผิดพลาด ' + ST.lastErr) } } };
  let onlT = 0, sumT = 0;
  const flush = async (force) => { const now = Date.now(), up = {};
    for (const b of B) { const c = cellOf(b.x, b.y); if (!(force || b.dirty || now - b.wT > 20000) || (!force && now - b.wT < 500)) continue; if (b.cell && b.cell !== c) up['presence/' + b.cell + '/' + b.id] = null; up['presence/' + c + '/' + b.id] = pres(b); b.cell = c; b.wT = now; b.dirty = false }
    if (force || now - onlT > 120000 || B.some(b => b.onlDirty)) { onlT = now; for (const b of B) { up['online/' + b.id] = { n: b.n, t: SV, tm: b.sx === 'f' ? '~f' : '', lv: b.lv }; b.onlDirty = false } }
    const sentC = []; for (const b of B) if (force || b.cardDirty || now - (b.cT || 0) > 180000) { up['pcard/' + b.id] = card(b); sentC.push(b) }
    for (const b of B) { const c = CAR[b.id]; if (c && (c.dirty || now - (c.wT || 0) > 240000 || force)) { up['mapchat/mwcar/' + b.id] = c.hide ? null : carRec(b, c.s); c.dirty = false; c.wT = now } }
    if (!Object.keys(up).length) return; try { await db.patch('', up); ST.patch++; sentC.forEach(b => { b.cardDirty = false; b.cT = now }) } catch (e) { ST.patchErr++; ST.lastErr = String(e && e.message || e).slice(0, 120); if (ST.patchErr % 20 === 1) lg(null, 'เขียนฐานข้อมูลไม่สำเร็จ ' + ST.lastErr); for (const b of B) b.dirty = true } };
  const clear = async () => { const up = {}; for (const b of B) { if (b.cell) up['presence/' + b.cell + '/' + b.id] = null; up['online/' + b.id] = null; up['pcard/' + b.id] = null; up['mapchat/mwcar/' + b.id] = null } try { await db.patch('', up); lg(null, 'ลบข้อมูลผู้เล่นจำลองออกจากฐานข้อมูลแล้ว') } catch (e) { lg(null, 'ลบข้อมูลตอนจบไม่สำเร็จ ' + String(e && e.message || e).slice(0, 100)) } };
  const summary = () => { const L = ['# บันทึกผู้เล่นออนไลน์จำลอง ' + new Date(T0 + off).toISOString(), '', 'เวลารัน ' + Math.round((Date.now() - T0) / 60000) + ' นาที เขียนฐานข้อมูล ' + ST.patch + ' ครั้ง ผิดพลาด ' + ST.patchErr + ' อ่านรายชื่อ ' + ST.scan + ' ครั้ง ผิดพลาด ' + ST.scanErr + ' ผู้เล่นจริงพร้อมกันสูงสุด ' + ST.realMax + ' คน', '', '| ชื่อ | เพศ | โลก | หน้าที่ | ก้าว | เยี่ยมผู้เล่น | ขับรถ | หาทางไม่ได้ |', '|---|---|---|---|---|---|---|---|'];
    for (const b of B) L.push('| ' + [b.n, b.sx === 'f' ? 'หญิง' : 'ชาย', b.g.z, b.role, b.k.step, b.k.visit, b.k.drive, b.k.nopath].join(' | ') + ' |');
    L.push('', 'ความผิดปกติในข้อมูลผู้เล่นจริงที่พบ: ' + (Object.keys(ST.anom).map(k => k + ' ' + ST.anom[k]).join(', ') || 'ไม่พบ'), 'ข้อผิดพลาดล่าสุด: ' + (ST.lastErr || 'ไม่มี'));
    try { fs.writeFileSync(path.join(out, 'summary.md'), L.join('\n') + '\n') } catch (e) {} return L };
  return (async () => {
    // ล้างของรอบก่อนที่อาจค้าง แล้ววัดเวลาเซิร์ฟเวอร์จากการเขียนครั้งแรก
    try { const P = (await db.get('presence')) || {}, up = {}; for (const c of Object.keys(P)) for (const u of Object.keys(P[c] || {})) if (IDS.has(u)) up['presence/' + c + '/' + u] = null; if (Object.keys(up).length) { await db.patch('', up); lg(null, 'ล้างตำแหน่งค้างจากรอบก่อน ' + Object.keys(up).length + ' จุด') } } catch (e) { lg(null, 'อ่านข้อมูลเริ่มต้นไม่สำเร็จ ' + String(e && e.message || e).slice(0, 100)) }
    try { const t1 = Date.now(), r = await db.put('online/' + B[0].id, { n: B[0].n, t: SV, tm: B[0].sx === 'f' ? '~f' : '', lv: B[0].lv }); const t2 = Date.now(); if (r && typeof r.t === 'number') off = r.t - Math.round((t1 + t2) / 2) } catch (e) { lg(null, 'วัดเวลาเซิร์ฟเวอร์ไม่สำเร็จ ' + String(e && e.message || e).slice(0, 100)) }
    for (const b of B) { const s = snap(b.g, b.g.spawn[0] + R(-25, 25), b.g.spawn[1] + R(-25, 25)) || snap(b.g, ...b.g.spawn); const p = s && far(b.g, s[0], s[1], 5, 60); const q = p ? p[p.length - 1] : s; place(b, q[0], q[1]) }
    const D = B.filter(b => b.role === 'drive'), Ls = B.filter(b => b.role === 'listen'); const zc = {}; D.forEach((d, j) => { const jz = zc[d.g.k] = (zc[d.g.k] | 0) + 1; const bay = (MAP.g[d.g.k].bays || [])[10 - jz]; if (bay) CAR[d.id] = { x: bay[0], y: bay[1], s: 0, dirty: true }; if (Ls[j]) d.pair = Ls[j].i });
    lg(null, 'เริ่มรอบ ' + B.length + ' คน นาน ' + MIN + ' นาที'); await scan(); await flush(true);
    const onStop = () => { stop = true }; try { process.on('SIGINT', onStop); process.on('SIGTERM', onStop) } catch (e) {}
    while (!stop && Date.now() < END && !(o.stopFn && o.stopFn())) { stepAll(); await flush(false); if (Date.now() - scanT > 30000) scan(); if (Date.now() - sumT > 300000) { sumT = Date.now(); summary() } await new Promise(r => setTimeout(r, 120)) }
    await clear(); const s = summary(); try { process.off('SIGINT', onStop); process.off('SIGTERM', onStop) } catch (e) {} return { ST, B, s };
  })();
}
const restDb = (url, secret) => { const u = (p, q) => url.replace(/\/+$/, '') + '/' + p + '.json?auth=' + encodeURIComponent(secret) + (q || '');
  const rq = async (m, p, v, q) => { const r = await fetch(u(p, q), { method: m, headers: { 'Content-Type': 'application/json' }, body: v === undefined ? undefined : JSON.stringify(v), signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('เซิร์ฟเวอร์ตอบ ' + r.status); return q === '&print=silent' ? null : r.json() };
  /* แพ็กเกจฟรีของ Firebase นับข้อมูลที่ตอบกลับเป็นข้อมูลดาวน์โหลด เขียนแบบ print=silent ไม่ให้ตอบกลับ */
  return { get: p => rq('GET', p), put: (p, v) => rq('PUT', p, v), patch: (p, v) => rq('PATCH', p, v, '&print=silent') } };
module.exports = { run, ROSTER, idOf, GR, bfs, far, toward, cellOf, restDb };
if (require.main === module) {
  const sec = process.env.FIREBASE_DB_SECRET; if (!sec) { console.error('ไม่มีค่า FIREBASE_DB_SECRET'); process.exit(2) }
  const url = process.env.DB_URL || 'https://wongtragoon-6123-default-rtdb.firebaseio.com';
  run({ db: restDb(url, sec), min: +process.argv[2] || 350, out: process.env.OUT || 'out' }).then(r => { console.log(r.s.join('\n')); process.exit(0) }, e => { console.error('หยุดเพราะผิดพลาด', String(e && e.message || e).slice(0, 200)); process.exit(1) });
}
