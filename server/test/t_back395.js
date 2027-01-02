'use strict';
// ชุดทดสอบการตัดสินถอยหน้าเว็บ (รอบ 395 server/src/link.js judge ver web) เซิร์ฟเวอร์จริง คำขอ HTTP จริง สายจริง กฎจริง นาฬิกาเป็นของชุดทดสอบ
// เรื่องสำคัญที่สุด: ต้องไม่ถอยเพราะเน็ต รหัสผิด เซิร์ฟเวอร์ดับ เครื่องเดียวพัง หรือคนแกล้งส่ง และต้องถอยเมื่อรุ่นใหม่พังจริง
// ใช้: node --no-warnings server/test/t_back395.js   ต้องขึ้น ผ่าน 26 ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { createServer } = require('../src/server'), link = require('../src/link'), owner = require('../src/owner'), WebSocket = require('../vendor/ws');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'back-')), RF = path.join(__dirname, '..', '..', 'firebase.rules'), MIN = 60000; let P = 0, F = 0, T = Date.now(); const now = () => T;
const ok = (c, n, x) => { if (c) { P++; console.log('  ผ่าน ' + n); } else { F++; console.log('  FAIL ' + n + ' ' + (x === undefined ? '' : JSON.stringify(x)).slice(0, 700)); } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const A = '1798800000001', B = '1798800000002', C = '1798800000003', UA = 'Mozilla/5.0 (Linux; Android 14; K) Chrome/143.0.0.0 Mobile', IP = i => '20.0.' + (i >> 8) + '.' + (i & 255);
// ตัวเฝ้าจำลองหนึ่งตัว: known = ที่อยู่ที่เคยมีผู้เล่นยืนยันตัวแล้ว  builds = รายงานหลังยืนยันตัวของแต่ละรุ่น
const mk = (known, rep, o) => { const W = { D: rep || {}, onBuild: b => (rep || {})[b] || 0, newB: () => Object.keys(rep || {}).sort().pop() || '' }, L = new link.Link({ S: { conns: new Set(), t0: Date.now() - 3600000, watch: W }, engine: {} }, Object.assign({ now, log: () => { } }, o || {})); for (const i of known || []) L.tip.set(L.iph(IP(i)), now()); let n = 0;
  L.go = (d, b, steps, ip) => { const p = 'page' + (++n) + 'aa'; for (const s of steps.split(' ')) { const [a, c] = s.split(':'); L.beacon(JSON.stringify({ d: 'device' + d, p, b, s: a, c: c || '', ms: 5000 }), ip === undefined ? IP(d) : ip, UA); } return p; }; return L; };
const all = [...Array(40).keys()], WIN = 't l a g', DIE = 't l a x:start', DEAD = 't x:dead';

(async () => {
  console.log('ก: รุ่นใหม่พังจริง ต้องถอย');
  let L = mk(all); for (let i = 0; i < 8; i++) L.go(i, A, WIN); L.go(1, B, DIE); L.go(2, B, DIE); const two = L.ver(B); L.go(3, B, DIE); ok(!two && L.ver(B) === 1 && L.ver(A) === 0 && /ถอยไปรุ่นก่อนหน้าให้แล้ว/.test(L.warn().join()), 'ก1 เกมเริ่มไม่สำเร็จ 3 เครื่อง ไม่มีใครเข้าได้ ถอย รุ่นเดิมไม่โดน', [two, L.bk]);
  L = mk(all); for (let i = 0; i < 3; i++) L.go(i, B, DEAD); ok(L.ver(B) === 1, 'ก2 หน้าโหลดครบแต่ตัวเริ่มเกมไม่ทำงานเลย 3 เครื่อง ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 6; i++) L.go(i, B, 't l a'); T += 5 * MIN; L.tick(); const early = L.ver(B); for (let i = 6; i < 8; i++) L.go(i, B, 't l a'); T += 6 * MIN; L.tick(); ok(!early && L.ver(B) === 1, 'ก3 ล็อกอินผ่านแล้วค้างเข้าไม่ถึงเกม 6 เครื่องขึ้นไป เกิน 10 นาที ไม่มีใครเข้าได้ ถอย', [early, L.bk]);
  L = mk(all); L.go(0, B, WIN); for (let i = 1; i < 4; i++) L.go(i, B, DIE); ok(L.ver(B) === 1, 'ก4 เข้าได้ 1 พัง 3 ถอย', L.bk);

  L = mk(all); for (let i = 0; i < 3; i++) L.go(i, B, 't l a x:load'); ok(L.ver(B) === 1, 'ก5 โค้ดเกมพังทั้งก้อน (ขึ้นว่าเกมโหลดไม่สำเร็จ ไฟล์มาครบแล้ว ไม่ใช่เน็ต) 3 เครื่อง ถอย', L.bk);

  console.log('ข: ต้องไม่ถอย');
  L = mk(all); for (let i = 0; i < 12; i++) L.go(i, B, 't t:w30 t:w90 q'); T += 5 * MIN; L.tick(); ok(!L.ver(B) && !L.bk.length, 'ข1 เน็ตช้า โหลดไม่จบ 12 เครื่อง ไม่ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 12; i++) L.go(i, B, i % 2 ? 't l i:net' : 't l f:sdk'); T += 30 * MIN; L.tick(); ok(!L.bk.length, 'ข2 ล็อกอินไม่ได้เพราะเน็ต ตัวเข้าสู่ระบบโหลดไม่ได้ ไม่ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 12; i++) L.go(i, B, 't l i:thw'); T += 30 * MIN; L.tick(); ok(!L.bk.length, 'ข3 เซิร์ฟเวอร์เกมดับ ต่อไม่ได้ ไม่ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 12; i++) L.go(i, B, 't l i:cred'); T += 30 * MIN; L.tick(); ok(!L.bk.length, 'ข4 กรอกรหัสผิด ไม่ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 12; i++) L.go(i, B, 't'); T += 30 * MIN; L.tick(); ok(!L.bk.length, 'ข5 เปิดหน้าแล้วเงียบหายไป ไม่ถอย', L.bk);
  L = mk(all); for (let k = 0; k < 9; k++) L.go(1, B, DIE); ok(!L.bk.length, 'ข6 เครื่องเดียวพังซ้ำ 9 ครั้ง ไม่ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 10; i++) L.go(i, B, WIN); for (let i = 10; i < 16; i++) L.go(i, B, DIE); ok(!L.bk.length, 'ข7 เข้าได้ 10 พัง 6 ไม่ถอยทั้งเว็บ เครื่องที่พังถอยเฉพาะตัวเอง', L.bk);
  L = mk(all); for (let i = 0; i < 2; i++) L.go(i, B, DIE); for (let i = 0; i < 2; i++) L.go(i, B, WIN); L.go(5, B, DIE); ok(!L.bk.length, 'ข8 พังแล้วเข้าได้ในครั้งถัดไป ไม่นับ', [...L.builds.get(B).gf]);
  L = mk([]); for (let i = 0; i < 30; i++) L.go(i, B, DIE); ok(!L.bk.length, 'ข9 คนแกล้งส่งจาก 30 ที่อยู่ที่ไม่เคยมีผู้เล่นจริง ไม่ถอย', L.bk);
  L = mk([1]); for (let i = 0; i < 30; i++) L.go(i, B, DIE, IP(1)); ok(!L.bk.length, 'ข10 คนแกล้งส่ง 30 รหัสเครื่องจากที่อยู่จริงที่เดียว ไม่ถอย', L.bk);
  L = mk(all, { [B]: 5 }); for (let i = 0; i < 5; i++) L.go(i, B, DIE); ok(!L.bk.length, 'ข11 แกล้งส่ง 5 เครื่อง แต่มีคนเข้ารุ่นนี้ได้จริง 5 เครื่อง (รายงานหลังยืนยันตัว) ไม่ถอย', L.bk);
  L = mk(all); L.srv.S.t0 = Date.now(); for (let i = 0; i < 9; i++) L.go(i, B, 't l a'); T += 12 * MIN; L.tick(); ok(!L.bk.length, 'ข12 คนค้างหลังล็อกอินตอนเซิร์ฟเวอร์เพิ่งเปิดใหม่ ไม่ถอย', L.bk);
  L = mk(all); for (let i = 0; i < 3; i++) L.go(i, '9999999999999', DIE); for (let i = 3; i < 6; i++) L.go(i, B, DIE); ok(L.ver(B) === 1, 'ข13 ส่งเลขรุ่นปลอมที่ใหม่กว่าเพื่อบังรุ่นจริง บังไม่ได้', L.bk);

  L = mk(all); for (let i = 0; i < 9; i++) L.go(i, B, 't l g a'); T += 12 * MIN; L.tick(); ok(!L.bk.length && !Object.keys(L.status().boot.fail).length && L.builds.get(B).ok.size === 9, 'ข14 สัญญาณถึงสลับกัน เข้าเกมได้ก่อนแล้วค่อยถึงขั้นล็อกอินผ่าน นับว่าเข้าได้ ไม่นับว่าค้าง', L.status().boot);

  console.log('ค: ของจริงทั้งเส้นทาง');
  const S = createServer({ port: 0, testAuth: true, trustProxy: true, rulesFile: RF, flushMs: 5 }), port = await S.listen(), FILE = path.join(dir, 'link.json'); S.S.t0 = Date.now() - 3600000; let K = link.start(S, { now, every: 1e9, file: FILE });
  const req = (m, p, b, ip) => new Promise(r => { const q = http.request({ host: '127.0.0.1', port, path: p, method: m, headers: { 'X-Forwarded-For': ip || '9.9.9.9', 'User-Agent': UA } }, x => { let t = ''; x.on('data', d => { t += d; }); x.on('end', () => r({ c: x.statusCode, t, h: x.headers })); }); q.on('error', () => r({ c: 0 })); if (b) q.write(JSON.stringify(b)); q.end(); });
  const conn = (u, ip) => new Promise(res => { const ws = new WebSocket('ws://127.0.0.1:' + port + '/ws', { headers: { 'X-Forwarded-For': ip } }); ws.on('message', d => { for (const m of [].concat(JSON.parse(d))) if (m.i === 1) res(ws); }); ws.on('open', () => ws.send(JSON.stringify({ i: 1, o: 'auth', t: 't.' + u }))); });
  const die = async (d, b, ip) => { for (const s of ['t', 'l', 'a', 'x']) await req('POST', '/boot', { d: 'device' + d, p: 'pagereal' + d, b, s, c: s === 'x' ? 'start' : '', ms: 9000 }, ip); };
  let v0 = await req('GET', '/ver?b=' + B), v1 = await req('GET', '/ver'), v2 = await req('GET', '/ver?b=%3Cscript%3E'); ok(v0.t === '{"bad":0}' && v1.t === '{"bad":0}' && v2.t === '{"bad":0}' && v0.h['access-control-allow-origin'] === '*' && /no-store/.test(v0.h['cache-control']), 'ค1 ถามว่ารุ่นนี้ถูกถอยไหม ตอบไม่ ถามผิดรูปก็ตอบไม่ หน้าเว็บอ่านได้และไม่จำ', [v0, v1, v2]);
  for (let i = 0; i < 4; i++) await die('fake' + i, B, '31.0.0.' + i); const fake = (await req('GET', '/ver?b=' + B)).t; const W1 = await conn('uidAAAAAAAAAAAAAAAAA', '30.0.0.1'), W2 = await conn('uidBBBBBBBBBBBBBBBBB', '30.0.0.2'); await sleep(50); await die('real1', C, '30.0.0.1'); await die('real2', C, '30.0.0.2'); await die('real3', C, '30.0.0.2'); v0 = await req('GET', '/ver?b=' + C);
  ok(fake === '{"bad":0}' && v0.t === '{"bad":1}', 'ค2 คนที่ไม่เคยเข้าเกมส่งไม่มีผล คนที่เคยต่อเกมจริงสองที่อยู่พัง 3 เครื่อง ถอย', [fake, v0.t, K.tip.size]); const st = JSON.parse((await req('GET', '/status')).t).link.boot; ok(st.back.length === 1 && st.back[0][0] === +C && st.back[0][1] === 1 && st.nv[0] === +C && !JSON.stringify(st).includes('30.0.0') && !JSON.stringify(st).includes('device'), 'ค3 หน้าสถานะบอกรุ่นที่ถอยกับตัวเลข ไม่มีที่อยู่หรือรหัสเครื่อง', st);
  await sleep(150); K.stop(); K = link.start(S, { now, every: 1e9, file: FILE }); ok(K.ver(C) === 1, 'ค4 เซิร์ฟเวอร์เริ่มใหม่ ยังจำว่าถอยอยู่', K.bk);
  // ปุ่มของผู้บงการ ผ่านช่องคำสั่งเดียวกับแผงจริง
  const IN = path.join(dir, 'inbox'); fs.mkdirSync(IN); const O = new owner.Owner(S, { dir: IN, file: path.join(dir, 'owner.cap'), now }); S.S.watch = { onBuild: b => (b === C ? 2 : 0), newB: () => C }; let r = O.run({ do: 'webnew' }); for (let i = 0; i < 4; i++) await die('again' + i, C, '30.0.0.' + (1 + i % 2)); ok(/เลิกถอยแล้ว/.test(r[0]) && K.ver(C) === 0, 'ค5 ผู้บงการสั่งใช้รุ่นใหม่ต่อ รุ่นนั้นไม่ถูกถอยเองอีก', [r, K.bk, K.keepB]);
  r = O.run({ do: 'webback' }); const again = O.run({ do: 'webback' }); ok(/^ถอยแล้ว/.test(r[0]) && again[0] === 'ถอยอยู่แล้ว' && K.ver(C) === 1 && K.bk[0].by === 'owner' && /ผู้บงการถอย/.test(K.warn().join()), 'ค6 ผู้บงการสั่งถอยเองได้ทันที กดซ้ำไม่ผิด', [r, again, K.bk]); O.run({ do: 'webnew' }); r = O.run({ do: 'webnew' }); ok(/ไม่ได้ถอยอยู่/.test(r[0]), 'ค7 ไม่ได้ถอยอยู่ กดเลิกถอยก็ไม่ผิด', r);
  W1.close(); W2.close(); K.stop(); await S.close(); fs.rmSync(dir, { recursive: true, force: true }); console.log('ผ่าน ' + P + ' ไม่ผ่าน ' + F); process.exit(F ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
