'use strict';
// ตัวส่งบอททดสอบภาระเข้าเซิร์ฟเวอร์ไทย (รอบ 276 ผู้บงการสั่ง 24 ธ.ค. 2569 06:04 ให้ใส่บอท 300 ถึง 400 ตัวให้ขึ้นออนไลน์จริงเหมือนรอบ 247) รันบน GitHub Actions ไม่ใช่ส่วนของตัวเกม
// บอทหนึ่งตัวต่อหนึ่งสาย และทำทุกอย่างที่เครื่องผู้เล่นจริงทำ ตามที่จดจากเกมตัวจริง (รอบ 276 วัดด้วยเกมบนเว็บกับเซิร์ฟเวอร์ทดสอบ): เข้าเกมฟัง 50 กว่าช่อง อ่านประกาศย้อนหลัง 400 วัน เดินส่งทุกก้าว ข้ามช่องย้ายการฟัง
//   เซฟ 22 กิโลไบต์ทุก 4 วินาทีตอนขยับ ดึงตำแหน่งของทุกคนทุก 10 วินาที ต่อชีพจรรายชื่อออนไลน์ทุก 60 วินาที  บอทไม่แชท ไม่สู้ ไม่ค้าขาย ไม่เข้าไปหาผู้เล่น ชื่อทุกตัวขึ้นต้นว่า บอททดสอบ
// ชื่อขึ้นรายชื่อออนไลน์พร้อมกันทั้งชุดตรงเวลาเซิร์ฟเวอร์ เครื่องผู้เล่นจึงพูดชุดละหนึ่งประโยค ไม่ใช่หลายร้อยครั้ง ขั้นพลังต่ำและไม่ส่งพลังรวม จึงไม่ไปแทรกอันดับพลังรบ
// แผนที่ (map.json) ตัวหาทางเดิน (unrle bfs far) และกิจกรรม คัดลอกจาก tools/bots/bots.js ของรอบ 247 ในสาขา bots
// ใช้: BOT_KEY=กุญแจ BOT_T0=เวลาเริ่ม BOT_EXP=เวลาจบ BOT_N=400 BOT_PART=0 BOT_PARTS=6 BOT_STAGES=100,200,300,400 BOT_STEP=300 node tools/bots/crowd.js wss://ที่อยู่
const fs = require('fs'), path = require('path');
const WebSocket = require('../../server/vendor/ws'), { hashVal } = require('../../server/src/core'), { tokenOf, uidOf, OUT } = require('../../server/src/crowd');
const MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'map.json'), 'utf8'));
const unrle = (s, n) => { const a = new Uint8Array(n); let i = 0, v = 0; for (const r of s.split(',')) { const k = parseInt(r, 36) || 0; if (v) a.fill(1, i, Math.min(n, i + k)); i += k; v ^= 1; } return a; };
const GR = {}, grid = k => { if (!GR[k]) { const m = MAP.g[k], n = m.W * m.H; GR[k] = Object.assign({}, m, { k, walk: unrle(m.walk, n), prev: new Int32Array(n), dist: new Int32Array(n), q: new Int32Array(n) }); } return GR[k]; };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)], D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const idx = (g, x, y) => { const l = x - g.x0, t = y - g.y0; return l >= 0 && t >= 0 && l < g.W && t < g.H ? t * g.W + l : -1; }, xy = (g, c) => { const l = c % g.W; return [g.x0 + l, g.y0 + (c - l) / g.W]; };
function bfs(g, sx, sy, lim) {
  const s = idx(g, sx, sy); if (s < 0 || !g.walk[s]) return 0; const { prev, dist, q } = g; dist.fill(-1); let h = 0, n = 0; q[n++] = s; dist[s] = 0; prev[s] = -1;
  while (h < n) { const c = q[h++]; if (dist[c] >= lim) continue; const cx = c % g.W, cy = (c - cx) / g.W; for (const [dx, dy] of D4) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= g.W || ny >= g.H) continue; const m = ny * g.W + nx; if (dist[m] >= 0 || !g.walk[m]) continue; dist[m] = dist[c] + 1; prev[m] = c; q[n++] = m; } } return n;
}
function snap(g, x, y) { for (let r = 0; r <= 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const i = idx(g, x + dx, y + dy); if (i >= 0 && g.walk[i]) return [x + dx, y + dy]; } return null; }
// ทางเดินไปช่องสุ่มที่เดินถึงได้จริง ห่าง a ถึง b ก้าว และอยู่ในรัศมีของจุดประจำกลุ่ม
function far(g, x, y, a, b, hx, hy, rad) { const n = bfs(g, x, y, b); let pk = -1, k = 0; for (let i = 0; i < n; i++) { const c = g.q[i]; if (g.dist[c] < a) continue; if (rad) { const [px, py] = xy(g, c); if (Math.abs(px - hx) > rad || Math.abs(py - hy) > rad) continue; } if (Math.random() * (++k) < 1) pk = c; } if (pk < 0) return null; const p = []; for (let c = pk; c >= 0; c = g.prev[c]) p.push(xy(g, c)); return p.reverse(); }
// กลุ่มละ 5 ตัว กระจายทั่วเกม ที่คนเยอะได้หลายกลุ่ม
const ZONES = ['v', 'mw1', 'c', 'mw2', 'tf', 'cm', 'mw3', 'tw', 'rj1', 'e1', 'mw4', 'fb', 'dk', 'v', 'mw1', 'c', 'fs', 'b', 're', 'w', 'wb', 'rw', 'm', 'ma', 'mp', 'rn', 'g1', 'g2', 'g3', 'rs', 'g4', 'g5', 'g6', 'n1', 'n2', 'n3', 'd1', 'd2', 'd3', 'ew1', 'ew2'];
const BOSS = ['fb_pboar', 'b_bsnake', 'w_king', 'mp_lion', 'g3_king2', 'g5_bsnake2', 'g6_lion2', 'n2_nking', 'n3_ndrag', 'd2_dsnq', 'd3_ddrag', 'ew1_sqn3', 'ew2_bkb3'];
const ACTS = { c: [[[20, 40], [3000, 5500], ['pick']], [[15, 30], [4000, 7000], ['coin']], [[25, 45], [2500, 4000], ['kqi']], [[15, 30], [1600, 2600], ['kfist', 'ksword']]], m: [[[20, 40], [6000, 11000], ['mwphring', 'mwphone', 'mwphnote']], [[20, 35], [3500, 5000], ['mweat', 'mwdrink']], [[15, 30], [3000, 5000], ['mwpick', 'mwpay']]] };
const CELL = 40, cellOf = (x, y) => Math.floor(x / CELL) + '_' + Math.floor(y / CELL), around = (x, y) => { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), c = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) c.push((cx + i) + '_' + (cy + j)); return c; };
// เซฟปลอมขนาดเท่าเซฟจริงทั่วไป (22 กิโลไบต์ รูปเดียวกับที่รอบ 274 ใช้วัด) เปลี่ยนนิดเดียวทุกครั้งเหมือนของจริง
const saveJs = (k, i, x, y) => JSON.stringify({ pname: 'บอททดสอบ ' + k, step: 3, exp: 1000 + i * 7, hp: 5000 - i % 900, x, y, sv: i, inv: Array.from({ length: 700 }, (_, q) => ({ id: 'item' + (q * 7919 % 9973).toString(36), q: 1 + (q + k) % 9 })) });
const pct = (a, p) => { if (!a.length) return null; a.sort((x, y) => x - y); return Math.round(a[Math.min(a.length - 1, Math.floor(a.length * p))]); };

function run(o) {
  const key = Buffer.from(o.key, 'hex'), stages = o.stages.filter(s => s <= o.n), T = { ack: [], fan: [], in: 0, set: 0, save: 0, err: {}, deny: 0, reco: 0, out: 0, lost: 0 }; let off = 0, offN = 0, ended = false; const srv = () => Date.now() + off, B = [], byUid = new Map();
  if (!stages.length || stages[stages.length - 1] < o.n) stages.push(o.n);
  for (let i = 1; i <= o.n; i++) { if (i % o.parts !== o.part % o.parts) continue; const st = stages.findIndex(s => i <= s), a = st ? stages[st - 1] : 0, mark = o.t0 + st * o.step * 1000, k = B.length, grp = Math.floor(k / 5) * o.parts + o.part, g = grid(ZONES[grp % ZONES.length]); B.push({ i, uid: uidOf(i), lv: 1 + i % 9, g, grp, mark, at: mark - 70000 + 58000 * (i - a) / Math.max(1, stages[st] - a), x: 0, y: 0, st: 'new', seq: R(1, 9000), q: [], qt: 0, path: null, pi: 0, nx: 0, until: 0, tries: 0 }); byUid.set(uidOf(i), B[B.length - 1]); }
  // จุดประจำของแต่ละกลุ่ม: กระจายห่างจุดเกิดของแผนที่ เดินถึงได้จริง
  const home = {}; for (const b of B) { if (!home[b.grp]) { const s = snap(b.g, ...b.g.spawn), p = s && far(b.g, s[0], s[1], 25, 240); home[b.grp] = p ? p[p.length - 1] : s; } const h = home[b.grp], p = far(b.g, h[0], h[1], 1, 12) || [h]; b.h = h; [b.x, b.y] = p[p.length - 1]; }
  const errN = e => { T.err[e] = (T.err[e] | 0) + 1; };
  function connect(b) {
    b.st = 'wait'; const ws = new WebSocket(o.url.replace(/\/+$/, '') + '/ws', { handshakeTimeout: 15000, perMessageDeflate: false }); b.ws = ws; b.id = 0; b.tag = 1; b.W = new Map(); b.cells = new Map(); b.sv = null; b.svTag = 0; b.busy = 0; b.cell = '';
    const send = m => { m.i = ++b.id; ws.send(JSON.stringify(m)); return m.i; };
    b.rq = (m, f) => { if (ws.readyState !== 1) return; const i = send(m); b.W.set(i, [Date.now(), f, m.o === 'set' || m.o === 'txc']); };
    b.on = (p, q) => { const g = b.tag++; b.rq(q ? { o: 'on', g, p, q } : { o: 'on', g, p }); return g; };
    ws.on('open', () => b.rq({ o: 'auth', t: tokenOf(key, b.i) }, m => { if (m.e) { errN('auth ' + m.m); b.st = 'end'; ws.close(); return; } login(b); }));
    ws.on('message', d => { T.in += d.length; const now = Date.now(); let L; try { L = JSON.parse(d); } catch (e) { return errN('json'); } for (const m of Array.isArray(L) ? L : [L]) onMsg(b, m, now); });
    ws.on('close', c => { if (b.st === 'end' || ended) return; if (c === OUT) { b.st = 'end'; T.out++; return; } T.lost++; errN('close ' + c); b.st = b.tries++ < 5 && Date.now() < o.exp - 20000 ? 'new' : 'end'; b.at = srv() + R(1500, 5000); b.re = 1; T.reco++; });
    ws.on('error', e => errN('ws ' + String(e && (e.code || e.message)).slice(0, 40)));
  }
  function onMsg(b, m, now) {
    if (m.h === 1) { if (typeof m.now === 'number' && offN < 40) { off = (off * offN + (m.now - now)) / (offN + 1); offN++; } return; }
    if (m.i) { const w = b.W.get(m.i); if (!w) return; b.W.delete(m.i); if (m.e) { if (m.e === 'permission_denied') T.deny++; errN(m.e + ' ' + (b.last || '')); } if (w[2]) T.ack.push(now - w[0]); if (w[1]) w[1](m); return; }
    if (m.g === undefined) return; const L = m.m ? m.m : [[m.p, m.v]];
    if (m.g === b.svTag) { for (const [p, v] of L) { if (p === '') b.sv = v; else if (b.sv && !p.includes('/')) { b.sv = Object.assign({}, b.sv, { [p]: v && v['.same'] ? b.sent : v }); } } return; }
    // เวลาที่ก้าวของบอทตัวหนึ่งไปถึงบอทข้างๆ (ทั้งคู่อยู่ในโปรแกรมนี้ นาฬิกาเรือนเดียวกัน)
    if (b.pt && b.pt.has(m.g) && !m.n) for (const [p, v] of L) { const a = p.split('/'), u = a[0], t = a.length === 1 ? v && v.t : a[1] === 't' ? v : 0; if (t > 1e12 && u !== b.uid && byUid.has(u) && byUid.get(u).toff !== undefined) T.fan.push(now - (t - byUid.get(u).toff)); }
  }
  function login(b) {
    const u = b.uid, now = srv(), W = (s, x) => b.on(s, x); b.pt = new Set(); b.rq({ o: 'get', p: 'saves/' + u }); W('saves/' + u + '/sv'); b.svTag = b.tag; W('saves/' + u); W('saves/' + u + '/ow'); W('saves/' + u + '/hand'); W('online'); W('sects');
    subs(b); W('mapchat/mwcar'); W('mapchat/mwradio/' + u); W('worldchat', { ob: 'c', ck: 't', sa: now - 60000 }); W('pm/' + u); W('gift/' + u); W('giftall', { ob: 'c', ck: 't', sa: now }); W('trib'); W('servercmd/clear'); W('summon/' + u); W('pvp/' + u);
    const bx = Math.floor(b.x / 400), by = Math.floor(b.y / 400); for (const c of [[0, 0], [0, 1], [1, 0], [1, 1]]) W('boom/' + (bx + c[0]) + '_' + (by + c[1])); for (const k of BOSS) W('bossdmg/' + k);
    W('premwal/' + u); W('premlog/' + u); W('premevt'); W('admins'); W('ban'); W('voice/' + u); W('mapchat/' + b.g.z); W('pwpass'); W('giftall', { ob: 'c', ck: 't', sa: now - 400 * 864e5 }); W('svfix/' + u); b.rq({ o: 'get', p: 'presence' });
    const t = Date.now(); b.st = 'in'; b.gT = t + R(0, 10000); b.pT = t + R(0, 20000); b.sT = t + R(0, 8000); b.vT = t + R(1000, 5000); b.svn = b.svn || 0; b.oT = b.re || srv() >= b.mark ? 0 : -1; b.dirty = true; b.wT = 0; b.until = t + R(500, 4000);
  }
  function subs(b) { const want = around(b.x, b.y); for (const c of want) if (!b.cells.has(c)) { b.cells.set(c, b.tag); b.pt.add(b.tag); b.on('presence/' + c); } for (const [c, g] of [...b.cells]) if (!want.includes(c)) { b.cells.delete(c); b.pt.delete(g); b.rq({ o: 'off', g }); } }
  const act = (b, c) => { b.q.push(c); while (b.q.length > 6 || b.q.join('.').length > 40) b.q.shift(); b.seq = (b.seq + 1) % 1679616; b.qt = srv(); b.dirty = true; };
  function pres(b, now) {
    const c = cellOf(b.x, b.y), t = Math.round(srv()); b.toff = Math.round(off); b.last = 'presence'; b.rq({ o: 'set', p: 'presence/' + c + '/' + b.uid, v: { n: 'บอททดสอบ ' + b.i, ch: '', x: b.x, y: b.y, z: b.g.z, t, lv: b.lv, pv: 0, a: 'G' + b.q.join('.') + ':' + b.seq.toString(36), q: Math.round(b.qt) } }); T.set++;
    if (b.cell !== c) { b.rq({ o: 'od', c: 'remove', p: 'presence/' + c + '/' + b.uid }); if (b.cell) b.rq({ o: 'rm', p: 'presence/' + b.cell + '/' + b.uid }); b.cell = c; subs(b); } b.wT = now; b.dirty = false;
  }
  function save(b, now) { if (b.busy && now - b.busy < 20000) return; b.busy = now; b.vT = now + 4000; const js = saveJs(b.i, ++b.svn, b.x, b.y); b.sent = js; b.last = 'saves'; b.rq({ o: 'txc', p: 'saves/' + b.uid, h: hashVal(b.sv), v: { js, st: b.lv, sv: b.svn, dv: 'bot', ow: 'bot.' + b.i, t: { '.sv': 'timestamp' } }, k: 1, rv: 0 }, m => { b.busy = 0; if (m.r && m.r.ok === false) { b.sv = m.r.val; if (m.r.val && m.r.val.sv > b.svn) b.svn = m.r.val.sv; T.miss = (T.miss | 0) + 1; } }); T.save++; }
  function step(b, now) {
    if (b.ws.readyState !== 1) return; const s = srv();
    if (b.oT >= 0 ? now - b.oT >= 60000 : s >= b.mark) { const first = !b.odn; b.oT = now; b.last = 'online'; b.rq({ o: 'set', p: 'online/' + b.uid, v: { n: 'บอททดสอบ ' + b.i, t: Math.round(s), tm: '', lv: b.lv } }); if (first || b.re) { b.odn = 1; b.rq({ o: 'od', c: 'remove', p: 'online/' + b.uid }); b.re = 0; } }
    if (now >= b.gT) { b.gT = now + 10000; b.rq({ o: 'get', p: 'presence' }); } if (now >= b.pT) { b.pT = now + 20000; b.rq({ o: 'ping' }); } if (now >= b.sT) { b.sT = now + 8000; b.rq({ o: 'get', p: 'saves/' + b.uid + '/st' }); }
    let mv = false; while (b.path && now >= b.nx) { const q = b.path[++b.pi]; if (q) { b.x = q[0]; b.y = q[1]; mv = true; } if (!q || b.pi >= b.path.length - 1) { b.path = null; const a = pick(ACTS[b.g.k.startsWith('mw') ? 'm' : 'c']); b.act = { a, end: now + R(a[0][0], a[0][1]) * 1000, nx: now + 1000, k: 0 }; } b.nx = Math.max(b.nx + b.sp, now - b.sp); }
    if (b.act) { if (now >= b.act.end) b.act = null; else if (now >= b.act.nx) { act(b, b.act.a[2][b.act.k++ % b.act.a[2].length]); b.act.nx = now + R(b.act.a[1][0], b.act.a[1][1]); } }
    if (!b.path && !b.act && now >= b.until) { b.path = far(b.g, b.x, b.y, 15, 90, b.h[0], b.h[1], 45); b.pi = 0; b.nx = now; b.sp = R(170, 240); if (!b.path) { b.until = now + 15000; T.nopath = (T.nopath | 0) + 1; } }
    if (mv || (b.dirty && now - b.wT >= 150) || now - b.wT >= 15000) { if (mv) b.mvT = now; pres(b, now); } if (now >= b.vT && now - (b.mvT || 0) < 4000) save(b, now);
  }
  const line = () => { const L = { เวลา: new Date(srv() + 7 * 3600000).toISOString().slice(11, 19), ส่วน: o.part, ต่ออยู่: B.filter(b => b.st === 'in').length, ก้าวถึงคนข้างๆ: [pct(T.fan, .5), pct(T.fan, .95), pct(T.fan, .99)], เซิร์ฟเวอร์ตอบ: [pct(T.ack, .5), pct(T.ack, .95), pct(T.ack, .99)], ก้าว: T.set, เซฟ: T.save, รับKB: Math.round(T.in / 1024), หลุด: T.lost, ถูกเอาออก: T.out, ปฏิเสธ: T.deny, เซฟไม่ตรง: T.miss | 0, ผิดพลาด: T.err }; T.ack = []; T.fan = []; T.set = T.save = T.in = 0; return L; };
  return new Promise(res => {
    let lt = Date.now(); const all = [];
    const iv = setInterval(() => {
      const now = Date.now(), s = srv(); for (const b of B) { if (b.st === 'new' && s >= b.at && s < o.exp - 5000) { try { connect(b); } catch (e) { errN('connect'); b.st = 'end'; } } else if (b.st === 'in') { try { step(b, now); } catch (e) { errN('step ' + String(e && e.message).slice(0, 60)); } } }
      if (now - lt >= (o.every || 15000)) { lt = now; const L = line(); all.push(L); if (o.log) o.log(L); }
      if (ended || B.every(b => b.st === 'end') || s > o.exp + 30000) { clearInterval(iv); ended = true; const L = line(); all.push(L); if (o.log) o.log(L); for (const b of B) try { if (b.ws) b.ws.terminate(); } catch (e) { } res({ all, T, B }); }
    }, 50);
    o.stop = () => { ended = true; };
  });
}
module.exports = { run, grid, far, snap, saveJs, ZONES, MAP };
if (require.main === module) {
  const E = process.env, o = { url: process.argv[2] || '', key: E.BOT_KEY || '', t0: +E.BOT_T0, exp: +E.BOT_EXP, n: +E.BOT_N || 0, part: +E.BOT_PART || 0, parts: +E.BOT_PARTS || 1, stages: String(E.BOT_STAGES || '').split(',').map(Number).filter(x => x > 0), step: +E.BOT_STEP || 300, log: L => console.log(JSON.stringify(L)) };
  if (!/^wss?:\/\//.test(o.url) || !/^[0-9a-f]{64}$/.test(o.key) || !(o.t0 > 0) || !(o.exp > o.t0) || !o.n) { console.error('ค่าตั้งไม่ครบ'); process.exit(2); }
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => o.stop && o.stop());
  run(o).then(r => { console.log('จบ บอทที่ถูกเซิร์ฟเวอร์ปล่อยออก ' + r.T.out + ' ตัว หลุดเอง ' + r.T.lost + ' ครั้ง'); process.exit(0); }).catch(e => { console.error('หยุดเพราะผิดพลาด', String(e && e.message || e).slice(0, 200)); process.exit(1); });
}
