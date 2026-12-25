'use strict';
// ชุดทดสอบคลังเพลงและคลิป (รอบ 323 server/src/clips.js): เซิร์ฟเวอร์จริง กฎฐานข้อมูลจริง สายจริง คนละบัญชีคนละสาย ฐานข้อมูลบนดิสก์จริง
// ข้างนอก (YouTube) ใช้ตัวจำลองที่ตอบแบบเดียวกับบริการจริง ชุดนี้ไม่ออกอินเทอร์เน็ตแม้ครั้งเดียว และนับทุกครั้งที่เซิร์ฟเวอร์ถามออกไป
// ก คลังตั้งต้นของจริง  ข เลื่อนฟัง  ค ค้น  ง ค้นข้างนอกแล้วเข้าคลัง  จ ลิงก์ TikTok เสีย แจ้ง  ฉ คนโกงและของผิดรูป  ช งานเบื้องหลัง  ซ เริ่มบริการใหม่  ญ ตัวกันตัวซ่อม  ฌ เปิด server.js ตัวจริง
// รัน: node --no-warnings server/test/t_clips323.js   ต้องขึ้น ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const { createServer } = require('../src/server'), clips = require('../src/clips'), R = require('../src/clip-rules'), WebSocket = require('../vendor/ws');
const ROOT = path.join(__dirname, '..', '..'), RF = path.join(ROOT, 'firebase.rules'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cl323-')), DAY = R.DAY;
let pass = 0, fail = 0; const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra).slice(0, 1200) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms) => { for (let i = 0; i < (ms || 8000) / 10; i++) { if (f()) return true; await sleep(10); } return !!f(); };
let skew = 0; const now = () => Date.now() + skew;
const v11 = (p, n) => (p + String(n).padStart(11, '0')).slice(0, p.length) + String(n).padStart(11 - p.length, '0');

// ---------- YouTube จำลอง ----------
const WORLD = new Map(), NET = { search: 0, videos: 0, pl: 0, chart: 0, oem: 0, ids: 0, q: [], down: 0, quota: 0, other: 0 }, LIST = { chart: [], pl: {} };
const vid = (v, t, o) => { o = o || {}; WORLD.set(v, { t, c: o.c || 'ช่องทดสอบ', d: o.d === undefined ? 'PT3M20S' : o.d, emb: o.emb !== false, age: o.age, blk: o.blk, live: o.live, w: o.w === undefined ? 50000 : o.w, yc: o.yc || 10, q: o.q || '', p: o.p || new Date(now() - 40 * DAY).toISOString() }); return v; };
const item = v => { const x = WORLD.get(v); return { id: v, snippet: { title: x.t, channelTitle: x.c, categoryId: String(x.yc), liveBroadcastContent: x.live ? 'live' : 'none', publishedAt: x.p }, contentDetails: Object.assign({ duration: x.d }, x.age ? { contentRating: { ytRating: 'ytAgeRestricted' } } : {}, x.blk ? { regionRestriction: { blocked: ['TH'] } } : {}), status: { embeddable: x.emb, privacyStatus: 'public', uploadStatus: 'processed' }, statistics: { viewCount: String(x.w) } }; };
const J = (st, j) => ({ status: st, json: async () => j });
const fetch9 = async u => {
  await sleep(5); if (NET.down) throw new Error('เน็ตล่ม'); const U = new URL(u), ep = U.pathname.split('/').pop(), g = k => U.searchParams.get(k);
  if (U.hostname === 'www.youtube.com') { NET.oem++; const v = new URL(g('url')).searchParams.get('v'), x = WORLD.get(v); return !x ? J(404, null) : !x.emb ? J(401, null) : J(200, { title: x.t, author_name: x.c }); }
  if (U.hostname !== 'www.googleapis.com' || g('key') !== 'K'.repeat(30)) { NET.other++; return J(403, { error: { errors: [{ reason: 'forbidden' }] } }); }
  if (NET.quota) return J(403, { error: { code: 403, errors: [{ reason: 'quotaExceeded' }] } });
  if (ep === 'search') { NET.search++; NET.q.push(g('q')); return J(200, { items: [...WORLD].filter(([, x]) => x.q && g('q').includes(x.q)).map(([v]) => ({ id: { videoId: v } })) }); }
  if (ep === 'playlistItems') { NET.pl++; return J(200, { items: (LIST.pl[g('playlistId')] || []).map(v => ({ contentDetails: { videoId: v } })) }); }
  if (g('chart')) { NET.chart++; return J(200, { items: LIST.chart.map(v => ({ id: v })) }); }
  NET.videos++; const L = g('id').split(','); NET.ids += L.length; return J(200, { items: L.filter(v => WORLD.has(v)).map(item) });
};

(async () => {
  // คลังเล็กสำหรับทดสอบ: ลูกทุ่ง 150 สตริง 70 ผี 5 คลิปสั้น 3  หนึ่งคลิปที่ตรวจล่าสุดนานเกินกำหนดไม่มีในไฟล์นี้ ทดสอบด้วยการเลื่อนนาฬิกา
  const T0 = Date.now(), DN = Math.floor(T0 / DAY), CH = ['ค่ายลูกทุ่ง', 'ค่ายสตริง', 'ช่องเรื่องผี', 'ค่ายสั้น'], rows = [], mk = (p, i, t, c, d, g, w, pd) => rows.push(['y' + v11(p, i), t, c, d, g, w, pd].join('\t'));
  for (let i = 0; i < 150; i++) mk('LT', i, 'เพลงลูกทุ่งที่ ' + i + ' นักร้อง ' + String.fromCharCode(0x0E01 + i % 40), 0, 200 + i % 90, 'lt', 9000000 - i * 1000, DN - (i < 30 ? 20 : 900));
  for (let i = 0; i < 70; i++) mk('ST', i, 'สตริงใหม่หมายเลข ' + i, 1, 210, 'str', 5000000 - i * 1000, DN - 400);
  for (let i = 0; i < 5; i++) mk('GH', i, 'เรื่องหลอนคืนที่ ' + i, 2, 3000, 'gh', 400000, DN - 50);
  for (let i = 0; i < 3; i++) mk('SH', i, 'คลิปสั้น ' + i, 3, 30, 'sh', 1000, DN - 50);
  mk('ZZ', 1, 'คำหวานจากใจ - ก้อง ห้วยไร่ เป็นไทเมืองเพีย', 0, 240, 'lt', 99000000, DN - 300); mk('ZZ', 2, 'รวมเพลงลูกทุ่งเพราะๆ คำหวานจากใจ', 0, 7200, 'mix', 200000000, DN - 300); mk('ZZ', 3, 'Shape of the Moon', 1, 230, 'inter', 7000, DN - 300);
  const SEED = path.join(dir, 'seed.tsv'), CHAN = path.join(dir, 'chan.json'), DB = path.join(dir, 'x.db'), OWN = 'uidOWNERXXXXXXXXXXXX'.slice(0, 20);
  fs.writeFileSync(SEED, JSON.stringify({ at: T0, ch: CH }) + '\n' + rows.join('\n') + '\n'); fs.writeFileSync(CHAN, JSON.stringify({ key: 'K'.repeat(30), day: [{ id: 'UC' + 'a'.repeat(22), k: 'lt', t: 'ค่ายลูกทุ่ง' }, { id: 'UC' + 'b'.repeat(22), k: 'str', t: 'ค่ายสตริง' }] }));
  const CS = []; let S = null, C = null, port = 0;
  const open = async o => { S = createServer({ port: 0, testAuth: true, rulesFile: RF, dataFile: DB, flushMs: 5, now, rate: 5000, burst: 9000 }); port = await S.listen(); C = clips.start(S, Object.assign({ seed: SEED, chan: CHAN, owner: OWN, every: 3600000, fetch: fetch9 }, o)); await C.load(); };
  const conn = async (k, bare) => {
    const u = k === 'OWNER' ? OWN : ('uid' + k + 'XXXXXXXXXXXXXXXXXXXX').slice(0, 20), ws = new WebSocket('ws://127.0.0.1:' + port + '/ws'), H = new Map(), c = { ws, u, id: 0, bare, rq: m => new Promise((res, rej) => { const i = ++c.id; H.set(i, m2 => (m2.e !== undefined ? rej(Object.assign(new Error(m2.e), { code: m2.e })) : res(m2.r))); ws.send(JSON.stringify(Object.assign({ i }, m))); }) };
    ws.on('message', d => { for (const m of [].concat(JSON.parse(d))) if (m.i !== undefined) { const f = H.get(m.i); H.delete(m.i); if (f) f(m); } }); ws.on('error', () => { }); await new Promise(r => ws.on('open', r));
    if (!bare) await c.rq({ o: 'auth', t: 't.' + u }); c.cl = m => c.rq(Object.assign({ o: 'clip' }, m)); CS.push(c); return c;
  };
  const at = async d => { skew = d; for (const c of CS) if (c.ws.readyState === 1 && !c.bare) await c.rq({ o: 'auth', t: 't.' + c.u }); }; // เลื่อนวัน บัตรผ่านเดิมหมดอายุ ยืนยันตัวใหม่เหมือนเกมจริง
  const calm = () => C.tk.clear(), out9 = () => NET.search + NET.videos + NET.pl + NET.chart + NET.oem, K = L => L.map(r => r[0]); // ชุดนี้สั่งเร็วกว่าคนกดหลายสิบเท่า ล้างตัวนับความถี่ระหว่างข้อ เพดานมีข้อทดสอบของตัวเอง (ฉ3)

  console.log('ก: คลังตั้งต้นของจริง');
  {
    const big = new clips.Clips({ o: { now }, store: { get: () => null }, engine: { write() { } } }, { net: false }), T = []; let last = Date.now(), on = true; const beat = () => { const t = Date.now(); T.push(t - last); last = t; if (on) setImmediate(beat); }; setImmediate(beat);
    const t0 = Date.now(); await big.load(); on = false; const ms = Date.now() - t0, L = big.cats(), long = Math.max(...T); console.log('วัดได้ เปิดคลังจริง ' + big.A.size + ' คลิป ใช้ ' + ms + ' มิลลิวินาที ช่วงที่ขวางคนอื่นนานสุด ' + long + ' มิลลิวินาที');
    ok(big.up === 1 && big.A.size > 40000 && big.A.size === big.seedN && !big.err, 'ก1 คลังตั้งต้นเปิดได้ครบทุกคลิป เกินสี่หมื่น', [big.up, big.A.size, big.seedN, big.lastE]);
    ok(L.length >= 17 && L[0][0] === 'hit' && L[0][2] >= 100 && L.every(c => c[2] > 0 && typeof c[1] === 'string') && L.find(c => c[0] === 'lt')[2] > 8000, 'ก2 ทุกหมวดมีของ ฮิตตอนนี้มีเพลงตั้งแต่วันแรกโดยไม่ต้องถามใคร', L);
    ok(long < 400, 'ก3 เปิดคลังไม่ขวางผู้เล่นที่ต่ออยู่', long);
    const Q = [['คำแพง', 1], ['คำเเพง', 0], ['ลืมฮูดซิบ', 0], ['Taylor Swift', 1], ['ก้องห้วยไร่', 1], ['ไวพจน์', 1], ['bodyslam', 1]].map(([q, need]) => { const t1 = process.hrtime.bigint(), r = big.find(q); return [q, need, (r.L || []).length, Number(process.hrtime.bigint() - t1) / 1e6]; });
    ok(Q.every(x => !x[1] || x[2] > 0) && Q.every(x => x[3] < 300), 'ก4 ค้นในคลังจริงเจอศิลปินที่คนไทยรู้จัก และตอบเร็ว', Q);
    let dup = 0, N = 0; for (const [g] of L) { const S9 = new Set(); let p = -1; for (let i = 0; i < 3000; i++) { const r = big.feed(g, 77, p, 20); r.L.forEach(x => { if (S9.has(x[0])) dup++; S9.add(x[0]); }); if (r.nx < 0) break; p = r.nx; } N += S9.size; }
    ok(dup === 0 && N >= big.A.size, 'ก5 เลื่อนครบทุกหมวดของคลังจริง ไม่มีคลิปซ้ำในหมวด และทุกคลิปอยู่อย่างน้อยหนึ่งหมวด', [dup, N, big.A.size]);
    ok([...big.A.values()].every(x => x.t && x.t.length <= 90 && R.safe(x.t, 90) === x.t && !R.nasty(x.t)), 'ก6 ชื่อทุกคลิปพูดได้ ไม่มีอักขระแปลก ไม่มีคำพนันหรือลามก', [...big.A.values()].filter(x => !x.t || R.safe(x.t, 90) !== x.t || R.nasty(x.t)).slice(0, 5));
  }

  await open(); let A = await conn('A'), B = await conn('B'), O = await conn('OWNER');
  console.log('ข: เลื่อนฟัง');
  {
    const r = await A.cl({ a: 'cats' }), m = Object.fromEntries(r.L.map(c => [c[0], c[2]])); ok(r.ok === 1 && m.lt === 151 && m.str === 70 && m.gh === 5 && m.hit === 30 && !m.new && !m.top, 'ข1 รายชื่อหมวดพร้อมจำนวนจริง หมวดว่างไม่ขึ้น ฮิตตอนนี้คือเพลงไทยที่เพิ่งออก', r);
    const walk = async (c, sd) => { const L = []; let p = -1; for (let i = 0; i < 20; i++) { const x = await c.cl({ a: 'feed', g: 'lt', sd, p, n: 20 }); L.push(...x.L); if (x.nx < 0) break; p = x.nx; } calm(); return L; }, a = await walk(A, 111), a2 = await walk(A, 111), b = await walk(B, 222);
    ok(a.length === 151 && new Set(K(a)).size === 151 && K(a).join() === K(a2).join() && K(a).join() !== K(b).join() && new Set(K(b)).size === 151, 'ข2 เลื่อนจนครบหมวดไม่มีซ้ำไม่มีขาด คนละคนคนละลำดับ คนเดิมลำดับเดิม', [a.length, b.length]);
    const w = k => +C.A.get(k).w, top60 = a.slice(-0 || 0, 31).map(x => w(x[0])); ok(Math.min(...top60) > 8800000, 'ข3 คลิปดังมาก่อนเสมอ แม้ลำดับสุ่ม', Math.min(...top60));
    const PO = [0, 3, 20, 29, 30, 31, 40, 95, 145], nxt = async () => { const O9 = []; for (const q of PO) { O9.push(await A.cl({ a: 'feed', g: 'lt', sd: 111, p: a[q][4], n: 20 })); calm(); } return O9; }, y = await nxt(), y0 = PO.map((q, i) => K(y[i].L).slice(0, 5).join() === K(a.slice(q + 1, q + 6)).join()); for (let i = 0; i < 40; i++) C.join('y' + v11('NW', i), { t: 'เพลงใหม่เข้ากลางทาง ' + i, c: 'ค่ายลูกทุ่ง', d: 200, w9: 5, p: DN, raw: 'x' }, 1, ['lt']); const z = await nxt(), f = await A.cl({ a: 'feed', g: 'new', sd: 5, p: -1, n: 5 }), old = L => K(L).filter(k => !k.startsWith('yNW')), z0 = PO.map((q, i) => { const Q = old(z[i].L); return Q.join() === K(y[i].L).slice(0, Q.length).join() && !Q.some(k => K(a.slice(0, q + 1)).includes(k)); }); const w2 = await walk(A, 111);
    ok(y0.every(Boolean) && z0.every(Boolean) && z[0].tot === 191 && f.L[0][1] === 'เพลงใหม่เข้ากลางทาง 39' && new Set(K(w2)).size === 191 && old(w2).join() === K(a).join(), 'ข4 มีเพลงใหม่ 40 เพลงเข้าหมวดระหว่างฟัง คนที่ฟังค้างตรงไหนก็ได้เพลงถัดไปตัวเดิม ไม่ซ้ำ ไม่ข้าม ลำดับของเพลงเดิมไม่เปลี่ยน เพลงใหม่ล่าสุดขึ้นก่อนในหมวดที่ผู้เล่นเพิ่งเจอ', [y0, z0, z[0].tot, f.L[0], w2.length]);
    const e = []; for (const m9 of [{ g: 'xx', p: -1 }, { g: 'lt' }, { g: 'lt', p: -2 }, { g: 'lt', p: 1.5 }, { g: ['lt'], p: -1 }, { g: '__proto__', p: -1 }, { g: 'constructor', p: -1 }]) e.push((await A.cl(Object.assign({ a: 'feed', sd: 1 }, m9))).w); const far = await A.cl({ a: 'feed', g: 'lt', sd: 1, p: 999999, n: 999 }); calm();
    ok(e.every(q => q === 'bad') && far.ok === 1 && far.L.length === 20, 'ข5 ขอดูผิดรูปไม่พัง ขอทีละเกิน 20 ได้ 20', [e, far.L.length]);
    await at(28.9 * DAY); const l1 = (await A.cl({ a: 'feed', g: 'str', sd: 1, p: -1, n: 5 })).L.length; await at(29.1 * DAY); const l2 = await A.cl({ a: 'feed', g: 'str', sd: 1, p: -1, n: 5 }), l3 = await A.cl({ a: 'find', q: 'สตริงใหม่' }); await at(0); calm();
    ok(l1 === 5 && l2.L.length === 0 && l3.L.length === 0, 'ข6 ข้อมูลที่อ่านมาเกิน 29 วันยังไม่ได้ตรวจใหม่ ไม่ถูกหยิบให้ใคร ทั้งเลื่อนและค้น', [l1, l2, l3]);
  }

  console.log('ค: ค้นในคลัง');
  {
    const F = async q => { const r = await A.cl({ a: 'find', q }); calm(); return r; }, a = await F('คำหวานจากใจ'), b = await F('คำ หวาน จากใจ ก้อง'), c = await F('คำวานจากใจ ก้องห้วยไร่'), c2 = await F('คํา้หวานจากไจ'), c3 = await F('เเละ'),  d = await F('SHAPE of moon'), e = await F('ค่ายสตริง 12'), n0 = await F('ไม่มีเพลงชื่อนี้แน่นอนจริงๆ'), s1 = await F('ก'), p1 = await F('เพลง shape');
    ok(a.L.length === 2 && a.L[0][0] === 'y' + v11('ZZ', 1) && a.L[0][3] === 240, 'ค1 พิมพ์ชื่อเพลง ได้เพลงเต็มก่อนรวมเพลงยาว แม้รวมเพลงคนดูเยอะกว่า', a);
    ok(b.L.length === 1 && b.L[0][0] === 'y' + v11('ZZ', 1) && !b.fz, 'ค2 เว้นวรรคมั่ว ใส่ชื่อคนร้องปน ก็เจอ', b);
    ok(c.fz === 1 && c.L.some(x => x[0] === 'y' + v11('ZZ', 1)), 'ค3 พิมพ์ผิดเล็กน้อย เจอด้วยการเทียบใกล้เคียง และบอกว่าใกล้เคียง', c);
    ok(c2.L.length === 2 && !c2.fz && R.bare('เเม่น้ํา') === R.bare('แม่น้ำ') && R.bare('ใจ') === R.bare('ไจ') && c3.ok === 1, 'ค3ก สระอำที่พิมพ์เป็นสองตัว สระแอที่พิมพ์เป็นเอสองตัว ไม้ม้วนกับไม้มลายสลับกัน ค้นเจอเหมือนพิมพ์ถูก', [c2, R.bare('เเม่น้ํา'), R.bare('แม่น้ำ')]);
    ok(d.L.length === 1 && e.L.length === 1 && e.L[0][0] === 'y' + v11('ST', 12) && p1.L.length === 1, 'ค4 ตัวใหญ่ตัวเล็ก ชื่อช่องปนตัวเลข และคำว่าเพลงนำหน้า ไม่มีผล', [d.L, e.L, p1.L]);
    ok(n0.ok === 1 && n0.L.length === 0 && s1.w === 'q' && a.ex === 1 && e.ex === 0 && c.ex === 0, 'ค5 ไม่มีก็บอกว่าไม่มี พิมพ์ตัวเดียวไม่ค้น มีชื่อตรงกับที่พิมพ์แล้วบอกเกม เกมจึงไม่ใช้โควตาค้นข้างนอก', [n0, s1]);
    ok(out9() === 0 && NET.other === 0, 'ค6 ทั้งหมดที่ผ่านมาไม่ได้ถามออกนอกเซิร์ฟเวอร์แม้ครั้งเดียว', NET);
  }

  console.log('ง: ค้นข้างนอก แล้วเข้าคลังให้ทุกคน');
  {
    const k1 = vid('OUTgood0001', 'ดาวบ้านนา [Official MV] #ใหม่', { q: 'ดาวบ้านนา', c: 'ค่ายลูกทุ่ง' }), k2 = vid('OUTgood0002', 'ดาวบ้านนา คลิปเต้น', { q: 'ดาวบ้านนา', d: 'PT25S' }); vid('OUTnoembed1', 'ดาวบ้านนา ห้ามฝัง', { q: 'ดาวบ้านนา', emb: false }); vid('OUTagelim01', 'ดาวบ้านนา ผู้ใหญ่', { q: 'ดาวบ้านนา', age: 1 }); vid('OUTblocked1', 'ดาวบ้านนา ปิดในไทย', { q: 'ดาวบ้านนา', blk: 1 }); vid('OUTlive0001', 'ดาวบ้านนา สด', { q: 'ดาวบ้านนา', live: 1 }); vid('OUTnasty001', 'ดาวบ้านนา สล็อตเว็บตรง', { q: 'ดาวบ้านนา' });
    const n0 = C.A.size, [a, b] = await Promise.all([A.cl({ a: 'out', q: 'ดาวบ้านนา' }), B.cl({ a: 'out', q: ' ดาวบ้านนา  ' })]); calm();
    ok(a.ok === 1 && K(a.L).join() === 'y' + k1 + ',y' + k2 && K(b.L).join() === K(a.L).join() && NET.search === 1 && NET.videos === 1, 'ง1 ค้นข้างนอกได้เฉพาะคลิปที่เปิดในเกมได้จริง สองคนค้นคำเดียวกันพร้อมกันถามออกไปครั้งเดียว', [a, b, NET]);
    ok(a.L[0][1] === 'ดาวบ้านนา' && C.A.size === n0 + 2, 'ง2 ชื่อที่พูดตัดป้าย Official MV กับแฮชแท็กแล้ว และเข้าคลังทันที', [a.L, C.A.size - n0]);
    const f = await B.cl({ a: 'find', q: 'ดาวบ้านนา' }), nw = await B.cl({ a: 'feed', g: 'new', sd: 9, p: -1, n: 5 }), lt = await B.cl({ a: 'feed', g: 'lt', sd: 0, p: -1, n: 3 }); calm();
    ok(f.L.length === 2 && K(nw.L).includes('y' + k1) && K(lt.L).includes('y' + k1) && C.A.get('y' + k2).g.join() === 'sh', 'ง3 อีกคนค้นในคลังเจอ เลื่อนเจอในหมวดที่ผู้เล่นเพิ่งเจอ และเพลงจากช่องที่รู้จักเข้าหมวดของช่องนั้นด้วย', [K(f.L), K(nw.L), K(lt.L)]);
    const again = await A.cl({ a: 'out', q: 'ดาวบ้านนา' }); calm(); ok(again.old === 1 && again.L.length === 2 && NET.search === 1, 'ง4 คำเดิมค้นซ้ำไม่ใช้โควตาอีก', [again, NET.search]);
    const no = await A.cl({ a: 'out', q: 'ไม่มีแน่ๆ' }); calm(); ok(no.ok === 1 && no.L.length === 0 && NET.search === 2, 'ง5 ข้างนอกก็ไม่มี บอกตรงๆ', no);
    const L = []; for (let i = 0; i < clips.MAX.outU + 2; i++) { L.push((await B.cl({ a: 'out', q: 'คำที่ ' + i })).w || 'ok'); calm(); } ok(L.filter(x => x === 'ok').length === clips.MAX.outU && L[L.length - 1] === 'mine', 'ง6 คนเดียวค้นข้างนอกได้จำกัดต่อวัน เหลือให้คนอื่น', L);
    C.D.s = clips.MAX.out; const q1 = await A.cl({ a: 'out', q: 'เกินโควตา' }), q2 = await A.cl({ a: 'out', q: 'ดาวบ้านนา' }), q3 = await A.cl({ a: 'find', q: 'ดาวบ้านนา' }); calm(); ok(q1.w === 'quota' && q2.ok === 1 && q3.L.length === 2, 'ง7 โควตาของวันหมด คำใหม่บอกว่าครบแล้ว คำเดิมกับในคลังยังใช้ได้', [q1, q2, q3]);
    C.D.s = 5; NET.quota = 1; const s0 = NET.search, r1 = await A.cl({ a: 'out', q: 'โควตาหมดจริง' }); calm(); NET.quota = 0; const r2 = await A.cl({ a: 'out', q: 'โควตาหมดจริง' }); calm(); ok(r1.w === 'quota' && r2.w === 'quota' && NET.search === s0 && C.D.s === clips.MAX.out, 'ง8 YouTube บอกว่าโควตาหมด เซิร์ฟเวอร์จำทั้งวัน ไม่ถามซ้ำ', [r1, r2, NET.search - s0, C.D]);
    await at(DAY); const r3 = await A.cl({ a: 'out', q: 'วันใหม่' }); calm(); ok(r3.ok === 1 && C.D.s === 1, 'ง9 ขึ้นวันใหม่ค้นได้อีก', [r3, C.D]);
    NET.down = 1; const r4 = await A.cl({ a: 'out', q: 'เน็ตล่มอยู่' }); calm(); NET.down = 0; const z = C.uT(A.u).o, r5 = await A.cl({ a: 'out', q: 'เน็ตล่มอยู่' }); calm(); ok(r4.w === 'net' && r5.ok === 1 && z === 1, 'ง10 ถามข้างนอกไม่ได้ บอกเหตุ ไม่นับเป็นครั้งของผู้เล่น กลับมาแล้วค้นได้', [r4, r5, z]);
  }

  console.log('จ: ลิงก์ TikTok เพลงเสีย และการแจ้ง');
  {
    const k = 'y' + vid('LINKgood001', 'เพลงจากลิงก์', { c: 'ช่องเล็ก' }); vid('LINKnoemb01', 'ห้ามฝัง', { emb: false }); vid('LINKnasty01', 'คลิปหลุดนักเรียน'); const a = await A.cl({ a: 'add', k, t: 'ชื่อที่คนโกงส่งมา', c: 'ช่องปลอม' }), b = await B.cl({ a: 'find', q: 'เพลงจากลิงก์' }), a2 = await B.cl({ a: 'add', k }); calm();
    ok(a.ok === 1 && a.nu === 1 && a.r[1] === 'เพลงจากลิงก์' && a.r[2] === 'ช่องเล็ก' && b.L.length === 1 && a2.ok === 1 && !a2.nu, 'จ1 ลิงก์ที่ใครวางเข้าคลังให้ทุกคน ชื่อมาจาก YouTube ไม่ใช่ที่เครื่องส่ง', [a, b, a2]);
    const w = []; for (const v of ['LINKnoemb01', 'LINKnasty01', 'LINKgone001']) { w.push((await A.cl({ a: 'add', k: 'y' + v })).w); calm(); } ok(w.join() === 'noembed,no,gone', 'จ2 ห้ามฝัง ไม่เหมาะ และไม่มีจริง ไม่เข้าคลัง บอกเหตุ', w);
    const T1 = 't7324662138297994503', t1 = await A.cl({ a: 'add', k: T1, c: 'tangmo.pattra' }), t2 = await A.cl({ a: 'add', k: 't7324662138297994504', c: 'ชื่อไทย<script>' }), t3 = await A.cl({ a: 'add', k: 't7324662138297994505' }), tf = await B.cl({ a: 'feed', g: 'tt', sd: 1, p: -1, n: 5 }), tq = await B.cl({ a: 'find', q: 'tangmo' }); calm();
    ok(t1.ok === 1 && t1.r[1] === 'TikTok ของ tangmo.pattra' && t2.w === 'bad' && t3.w === 'bad' && tf.L.length === 1 && tq.L.length === 1, 'จ3 คลิป TikTok เข้าหมวด TikTok ด้วยชื่อบัญชีเท่านั้น ชื่อผิดรูปไม่รับ', [t1, t2, t3, tf, tq]);
    await at(41 * DAY); const tl = await B.cl({ a: 'feed', g: 'tt', sd: 1, p: -1, n: 5 }); await at(DAY); calm(); ok(tl.L.length === 1, 'จ4 คลิป TikTok ไม่หมดอายุ เพราะไม่ได้เก็บข้อมูลของใคร', tl);
    const b1 = await A.cl({ a: 'bad', k: T1 }), b1b = await A.cl({ a: 'bad', k: T1 }), mid = C.ok(C.A.get(T1)), b2 = await B.cl({ a: 'bad', k: T1 }), re = await A.cl({ a: 'add', k: T1, c: 'tangmo.pattra' }); calm(); ok(!b1.x && !b1b.x && mid && b2.x === 1 && !C.ok(C.A.get(T1)) && re.w === 'gone', 'จ5 TikTok เปิดไม่ได้ คนเดียวบอกยังไม่เชื่อ สองคนบอกจึงเอาออก และใส่กลับไม่ได้', [b1, b2, re]);
    const v0 = NET.videos, g1 = 'y' + v11('LT', 5), g2 = 'y' + v11('LT', 6); vid(v11('LT', 5), 'เพลงลูกทุ่งที่ 5', { c: 'ค่ายลูกทุ่ง' }); const d1 = await A.cl({ a: 'bad', k: g1 }), d1b = await B.cl({ a: 'bad', k: g1 }), d2 = await A.cl({ a: 'bad', k: g2 }); calm();
    ok(!d1.x && C.ok(C.A.get(g1)) && d2.x === 1 && !C.ok(C.A.get(g2)) && NET.videos - v0 === 2, 'จ6 บอกว่าเปิดไม่ได้ เซิร์ฟเวอร์ถามที่มาเอง ยังอยู่ก็ไม่เอาออก หายจริงจึงเอาออก หลายคนบอกเพลงเดียวกันถามครั้งเดียว', [d1, d1b, d2, NET.videos - v0]);
    const p1 = await A.cl({ a: 'play', k: 'y' + v11('GH', 1) }), p2 = await A.cl({ a: 'play', k: 'y' + v11('GH', 1) }), p3 = await B.cl({ a: 'play', k: 'y' + v11('GH', 1) }), p4 = await A.cl({ a: 'play', k: 'yไม่มีในคลังค' }), p5 = await A.cl({ a: 'play', k: 'yNOTINLIB001' }), p6 = await A.cl({ a: 'play', k: 'yOUTgood0002' }); C.topT = 0; const top = await A.cl({ a: 'feed', g: 'top', sd: 0, p: -1, n: 5 }); calm();
    ok(p1.g === 'gh' && C.A.get('y' + v11('GH', 1)).n === 2 && p4.w === 'bad' && p5.w === 'who' && p6.g === '' && top.L[0][0] === 'y' + v11('GH', 1), 'จ7 นับครั้งที่เปิดคนละครั้งต่อ 6 ชั่วโมง เปิดซ้ำปั่นไม่ได้ บอกหมวดกลับ ขึ้นหมวดเปิดบ่อยในเกม', [p1, p2, p3, p4, p5, p6, top.L]);
    const rk = 'yLINKgood001', X = [await conn('R1'), await conn('R2'), await conn('R3')], rr = []; for (const c of X) rr.push(await c.cl({ a: 'rep', k: rk })); const sr = []; for (const c of X) sr.push(await c.cl({ a: 'rep', k: g1 })); const back = await A.cl({ a: 'add', k: rk }), ow = await O.cl({ a: 'rep', k: g1 }); calm();
    ok(rr[0].x === 0 && rr[1].x === 0 && rr[2].x === 1 && back.w === 'no' && sr.every(x => x.x === 0) && ow.x === 1 && !C.ok(C.A.get(g1)), 'จ8 คลิปที่ผู้เล่นใส่ สามคนแจ้งจึงเอาออกและใส่กลับไม่ได้ เพลงจากช่องทางการ คนกลั่นแกล้งรวมหัวกันลบไม่ได้ เจ้าของเกมลบได้ทันที', [rr, back, sr, ow]);
  }

  console.log('ฉ: คนโกงและของผิดรูป');
  {
    const e = []; for (const m of [{ o: 'set', p: 'clip/a/y' + 'A'.repeat(11), v: 1 }, { o: 'get', p: 'clip/a' }, { o: 'get', p: 'clip' }, { o: 'on', g: 5, p: 'clip' }, { o: 'upd', p: 'clip', v: { 'd/s': 0 } }, { o: 'rm', p: 'clip/a' }]) e.push(await A.rq(m).then(() => 'ผ่าน', x => x.code)); ok(e.every(x => x === 'permission_denied') && C.A.size > 200, 'ฉ1 เครื่องผู้เล่นอ่านหรือเขียนช่องของคลังตรงๆ ไม่ได้', e);
    const D = await conn('D', 1), un = await D.cl({ a: 'cats' }), w = []; for (const m of [{}, { a: 1 }, { a: 'boom' }, { a: 'add' }, { a: 'add', k: 5 }, { a: 'add', k: 'y../../saves' }, { a: 'add', k: 'x' + 'A'.repeat(11) }, { a: 'play', k: { a: 1 } }, { a: 'find' }, { a: 'find', q: 5 }, { a: 'find', q: '   ' }, { a: 'find', q: 'ก'.repeat(201) }, { a: 'out', q: null }, { a: 'rep', k: 'ySHORT' }, { a: 'bad', k: 't12' }]) { w.push((await A.cl(m)).w); calm(); }
    ok(un.w === 'auth' && w.join() === 'bad,bad,bad,bad,bad,bad,bad,bad,q,q,q,q,q,bad,bad', 'ฉ2 ยังไม่ยืนยันตัวใช้ไม่ได้ คำสั่งผิดรูป 15 แบบตอบเหตุ ไม่พัง', [un, w]);
    const L = []; for (let i = 0; i < 12; i++) L.push((await A.cl({ a: 'find', q: 'ลูกทุ่ง' })).w || 'ok'); const M = []; for (let i = 0; i < 40; i++) M.push((await A.cl({ a: 'cats' })).w || 'ok'); calm(); ok(L.filter(x => x === 'ok').length >= 8 && L.includes('slow') && M.includes('slow') && (await B.cl({ a: 'cats' })).ok === 1, 'ฉ3 รัวเกินเพดานถูกหยุดเฉพาะคนนั้น คนอื่นไม่กระทบ', [L, M.filter(x => x === 'slow').length]);
    const Z = await Promise.all([A, B, O].flatMap(c => Array.from({ length: 4 }, (_, i) => c.cl({ a: 'find', q: 'คำมั่วที่ไม่มีทางเจอ ' + c.u + i })))); calm(); ok(Z.filter(x => x.fz === 1).length <= clips.LIM.fz[1] + 1, 'ฉ4 การเทียบใกล้เคียงซึ่งแพงกว่า มีเพดานรวมทั้งเกม รัวหลายบัญชีก็ทำให้เซิร์ฟเวอร์หน่วงไม่ได้', Z.map(x => x.fz)); D.ws.close();
    vid('CUTcutcut01', 'เพลงของคนสายหลุด', { q: 'สายหลุดกลางทาง' }); const K9 = await conn('K'); K9.ws.send(JSON.stringify({ i: 99, o: 'clip', a: 'out', q: 'สายหลุดกลางทาง' })); await sleep(2); K9.ws.terminate(); const got = await until(() => C.A.has('yCUTcutcut01'), 5000), e9 = C.err; ok(got && C.pend.size === 0 && C.err === e9 && (await A.cl({ a: 'find', q: 'สายหลุด' })).L.length === 1, 'ฉ5 สายหลุดระหว่างค้นข้างนอก ผลยังเข้าคลังให้ทุกคน เซิร์ฟเวอร์ไม่ผิดพลาด ไม่มีงานค้าง', [got, C.pend.size]);
    calm(); const A2 = await conn('A'), z0 = C.uT(A.u).o, r9 = await Promise.all([A.cl({ a: 'out', q: 'สองเครื่องหนึ่ง' }), A2.cl({ a: 'out', q: 'สองเครื่องสอง' })]), z1 = C.uT(A.u).o; calm(); ok(r9.every(x => x.ok === 1) && z1 - z0 === 2, 'ฉ6 บัญชีเดียวสองเครื่อง ใช้ได้ทั้งคู่ โควตานับรวมเป็นของบัญชี ไม่ได้สองเท่า', [r9, z0, z1]); A2.ws.close();
    const f0 = C.find, o0 = C.out, e0 = C.err; C.find = () => { throw new Error('แกล้งพัง'); }; C.out = async () => { throw new Error('แกล้งพัง'); }; const x1 = await A.cl({ a: 'find', q: 'ลูกทุ่ง' }).then(x => x.w || 'ผ่าน', x => 'รหัส ' + x.code), x2 = await A.cl({ a: 'out', q: 'ลูกทุ่ง' }); C.find = f0; C.out = o0; calm(); const x3 = await A.cl({ a: 'find', q: 'ลูกทุ่ง' }); ok(x1 !== 'ผ่าน' && x2.w === 'net' && x3.ok === 1 && C.err > e0, 'ฉ7 โค้ดของคลังพังกลางคำสั่ง ผู้เล่นได้คำตอบว่าไม่สำเร็จ สายไม่หลุด คำสั่งถัดไปใช้ได้ และถูกนับไว้', [x1, x2, C.err - e0]);
    for (let i = 0; i < 20050; i++) C.pl ? C.pl.set('x' + i, Date.now()) : (C.pl = new Map()); C.play('uX', 'y' + v11('LT', 8)); const big9 = C.pl.size, cap = clips.MAX.lib, n9 = C.A.size; clips.MAX.lib = n9; const old = [...C.A].filter(([, x]) => x.by === 1 && !x.n).sort((a, b) => a[1].s - b[1].s)[0][0]; C.join('yCAPcapcap01', { t: 'เพลงตอนคลังเต็ม', c: 'ก', d: 200, w9: 1, p: DN, raw: 'ก' }, 1); clips.MAX.lib = cap; ok(big9 <= 20000 && C.A.size === n9 && !C.A.has(old) && C.A.has('yCAPcapcap01') && [...C.A.values()].filter(x => !x.by).length === C.seedN, 'ฉ8 ที่จำไว้มีเพดาน คลังเต็มแล้วเอาเพลงที่ผู้เล่นเจอซึ่งเก่าสุดและไม่มีใครเปิดออก เพลงจากช่องทางการอยู่ครบ', [big9, C.A.size, n9, old]);
  }

  console.log('ช: งานเบื้องหลัง');
  {
    const hot = Array.from({ length: 8 }, (_, i) => vid('CHART00000' + i, 'เพลงอันดับ ' + i, { d: i === 7 ? 'PT40S' : 'PT3M' })); LIST.chart = hot; C.hitT = 0; await C.tick(); const h = await A.cl({ a: 'feed', g: 'hit', sd: 0, p: -1, n: 20 }); calm(); ok(NET.chart === 1 && K(h.L).slice(0, 7).join() === hot.slice(0, 7).map(v => 'y' + v).join() && !K(h.L).includes('y' + hot[7]) && h.tot >= 30, 'ช1 ฮิตตอนนี้มาจากอันดับเพลงจริงของวันนี้ เพลงใหม่ในอันดับเข้าคลังเอง คลิปสั้นไม่นับเป็นเพลง', [K(h.L), h.tot]);
    LIST.pl['UULF' + 'a'.repeat(22)] = [vid('FRESHlt0001', 'เพลงลูกทุ่งใหม่ล่าสุด', { c: 'ค่ายลูกทุ่ง', p: new Date(now()).toISOString(), w: 900 }), vid('FRESHlt0002', 'เบื้องหลังเอ็มวี', { c: 'ค่ายลูกทุ่ง' }), v11('LT', 1)]; C.frT = 0; C.ci = 0; await C.tick(); const n1 = await A.cl({ a: 'find', q: 'ลูกทุ่งใหม่ล่าสุด' }), n2 = await A.cl({ a: 'find', q: 'เบื้องหลังเอ็มวี' }); calm();
    ok(n1.L.length === 1 && C.A.get('yFRESHlt0001').g.join() === 'lt' && !n2.L.some(x => x[1] === 'เบื้องหลังเอ็มวี'), 'ช2 เพลงใหม่ของช่องประจำเข้าคลังเองทุกวันเข้าหมวดถูก เบื้องหลังไม่นับเป็นเพลง', [n1, n2]);
    await at(21 * DAY); C.hitT = now(); C.frT = now(); for (let i = 0; i < 150; i++) if (i !== 9) vid(v11('LT', i), 'เพลงลูกทุ่งที่ ' + i + ' ชื่อใหม่', { c: 'ค่ายลูกทุ่ง' }); const u0 = NET.videos, i0 = NET.ids; await C.tick(); const x3 = C.A.get('y' + v11('LT', 3)), x9 = C.A.get('y' + v11('LT', 9)); ok(NET.videos - u0 === 1 && NET.ids - i0 === 50 && x3.t.endsWith('ชื่อใหม่') && now() - x3.at < 5000 && x9.x === 'gone', 'ช3 คลิปที่ใกล้ครบกำหนดถูกตรวจใหม่ทีละ 50 ตัว ใช้ 1 หน่วย ชื่ออัปเดต ตัวที่หายไปแล้วเอาออก', [NET.videos - u0, NET.ids - i0, x3, x9]);
    let n = 0; while (n++ < 40) { const v1 = NET.videos; await C.tick(); if (NET.videos === v1) break; } const left = [...C.A.values()].filter(x => !x.x && !x.tt && now() - x.at > clips.OLD).length; ok(left === 0 && n < 15, 'ช4 ไล่ตรวจจนครบทั้งคลังเองแล้วหยุด ไม่ถามวนไม่จบ', [left, n]);
    NET.down = 1; await at(45 * DAY); C.hitT = now(); C.frT = now(); const e0 = C.err, gone = () => [...C.A.values()].filter(x => x.x).length, gn = gone(); await C.tick(); NET.down = 0; ok(C.up === 1 && C.busy === 0 && gone() === gn, 'ช5 เน็ตล่มระหว่างตรวจ ไม่เอาคลิปไหนออก ไม่ค้าง', [C.busy, C.err - e0]); await at(21 * DAY);
  }

  console.log('ซ: เริ่มบริการใหม่');
  {
    const n0 = C.A.size, k9 = 'yOUTgood0001', w0 = C.A.get(k9), s0 = C.status(), dead = [...C.A].filter(([, x]) => x.x).map(e => e[0]).sort().join(), f0 = K((await A.cl({ a: 'feed', g: 'lt', sd: 0, p: -1, n: 20 })).L).join(), p0 = C.A.get('y' + v11('GH', 1)).n; await sleep(1300); C.stop(); await S.close(); const v0 = out9(); await open(); A = await conn('A');
    const s1 = C.status(), w1 = C.A.get(k9), f1 = K((await A.cl({ a: 'feed', g: 'lt', sd: 0, p: -1, n: 20 })).L).join(), dead1 = [...C.A].filter(([, x]) => x.x).map(e => e[0]).sort().join();
    ok(C.A.size === n0 && w1 && w1.t === w0.t && w1.at === w0.at && dead1 === dead && f1 === f0 && C.A.get('y' + v11('GH', 1)).n === p0 && s1.hits === s0.hits && s1.s === s0.s && out9() === v0, 'ซ1 คลิปที่ผู้เล่นเจอ ลำดับในหมวด ยอดเปิด คลิปที่เอาออก อันดับ และโควตาที่ใช้ อยู่ครบ ไม่ต้องถามข้างนอกใหม่', [C.A.size, n0, f1 === f0, dead1 === dead, s0, s1]);
    ok(C.A.get('y' + v11('LT', 3)).t.endsWith('ชื่อใหม่') && (await A.cl({ a: 'find', q: 'ดาวบ้านนา' })).L.length === 2, 'ซ2 ผลตรวจใหม่ของคลิปตั้งต้นอยู่ครบ ค้นเพลงที่ผู้เล่นเจอได้หลังเริ่มใหม่', C.A.get('y' + v11('LT', 3)));
    calm(); C.stop(); await S.close(); await open({ net: false }); A = await conn('A'); const v1 = out9(), a = await A.cl({ a: 'out', q: 'ปิดทางออก' }), b = await A.cl({ a: 'add', k: 'yCLOSED00001' }), c = await A.cl({ a: 'bad', k: 'y' + v11('LT', 1) }), d = await A.cl({ a: 'find', q: 'ดาวบ้านนา' }); await C.tick(); ok(a.w === 'net' && b.w === 'net' && c.ok === 1 && d.L.length === 2 && out9() === v1, 'ซ3 สั่งให้มีแต่คลัง ไม่ถามข้างนอกเลยแม้ครั้งเดียว คลังยังใช้ได้', [a, b, c, out9() - v1]);
    C.stop(); await S.close(); { const SW = path.join(dir, 'judge.json'); await open({ file: SW }); A = await conn('A'); C.hitT = now(); C.frT = now(); const t = async (j, q) => { if (j) fs.writeFileSync(SW, JSON.stringify(j)); await C.tick(); const n = NET.search, r = await A.cl({ a: 'out', q }).then(x => x.w || 'ok', x => x.code); calm(); return r + (NET.search - n); }; const L = [await t(null, 'สวิตช์ก'), await t({ mon: 2, clips: 1 }, 'สวิตช์ข'), await t({ clips: 0 }, 'สวิตช์ค'), await t({ mon: 2 }, 'สวิตช์ง'), await t({ clips: 'x' }, 'สวิตช์จ')]; ok(L.join() === 'ok1,net0,invalid_op0,ok1,ok1', 'ซ5 สวิตช์ใน judge.json: เหลือแต่คลัง ปิดคลัง และเปิดคืน มีผลเองโดยไม่ต้องเริ่มบริการใหม่ ค่าผิดรูปไม่มีผล', L); C.stop(); await S.close(); }
    S = createServer({ port: 0, testAuth: true, rulesFile: RF, flushMs: 5, now }); port = await S.listen(); const N = await conn('N'), er = await N.cl({ a: 'cats' }).then(() => '', x => x.code); ok(er === 'invalid_op', 'ซ4 ปิดคลังไว้ เกมได้คำตอบว่าไม่รู้จัก จึงใช้ทางเดิม', er); await S.close();
  }

  console.log('ญ: ตัวกันและตัวซ่อม แกล้งทำพังทีละตัว');
  {
    await open(); const { Guards } = require('../src/guards'); let t9 = Date.now(); const G = new Guards({ now: () => t9 }); C.guards(G); const g = id => G.L.find(x => x.id === id), bad3 = () => G.L.map(x => x.chk()), a0 = bad3(), n0 = C.A.size; const go = async id => { const m = g(id).chk(); G.one(g(id)); await until(() => !C.wait, 5000); return [m, g(id).chk()]; };
    C.stop(); C.at = Date.now() - 4 * 3600000 - 9000; const r1 = await go('clip_tick'); C.busy = Date.now() - 200000; const r2 = await go('clip_tick'); C.stop(); C.arm();
    for (const [k, x] of [...C.A].filter(e => !e[1].by).slice(0, 5)) C.A.delete(k); const r3 = await go('clip_lib'); C.I[0].k.pop(); const r4 = await go('clip_lib'); for (let i = 0; i < 50001; i++) C.tk.set('x' + i, { n: 1, t: 1 }); const r5 = await go('clip_lib'); C.err += 40; const r6 = await go('clip_err');
    ok(a0.every(x => x === '') && [r1, r2, r3, r4, r5, r6].every(x => x[0] && x[1] === '') && C.A.size === n0 && C.tk.size < 10, 'ญ1 ตัวเติมหยุด งานค้าง คลิปหาย ตัวค้นไม่ตรง ที่จำไว้โต และผิดพลาดซ้ำ ครบ ฟ้อง ซ่อม เงียบ คลิปอยู่ครบ', { a0, r1, r2, r3, r4, r5, r6, n: C.A.size, n0 });
    fs.renameSync(SEED, SEED + '.x'); C.up = 0; for (let i = 0; i < 4; i++) { G.one(g('clip_lib')); await until(() => !C.wait, 5000); } const Q = await conn('G1'), e1 = await Q.cl({ a: 'cats' }).then(() => '', x => x.code), off = g('clip_lib').offT > 0; fs.renameSync(SEED + '.x', SEED); t9 += 11 * 60000; G.one(g('clip_lib')); await until(() => !C.wait, 5000); const e2 = await Q.cl({ a: 'cats' });
    ok(off && e1 === 'invalid_op' && S.S.clips === C && e2.ok === 1 && !g('clip_lib').offT, 'ญ2 ไฟล์รายการหาย ซ่อมไม่หาย ปิดเฉพาะคลัง เกมได้คำตอบว่าไม่รู้จักจึงใช้ทางเดิม ไฟล์กลับมาแล้วเปิดเองภายใน 10 นาที', { off, e1, e2: e2.ok }); C.stop(); await S.close();
  }

  console.log('ฌ: เปิด server.js ตัวจริงทั้งตัว');
  {
    const dd = path.join(dir, 'real'), pt = 20000 + Math.floor(Math.random() * 20000); fs.mkdirSync(dd); const log = []; const p = cp.spawn(process.execPath, ['--no-warnings', path.join(ROOT, 'server/src/server.js')], { env: Object.assign({}, process.env, { TH_HOST: '127.0.0.1', TH_PORT: String(pt), TH_DATA_DIR: dd, TH_BACKUP_DIR: dd, TH_TEST_AUTH: '1', TH_CLIPS: '1' }), stdio: ['ignore', 'pipe', 'pipe'] }); p.stdout.on('data', d => log.push(String(d))); p.stderr.on('data', d => log.push(String(d)));
    let j = null; for (let i = 0; i < 200 && !(j && j.clip && j.clip.up); i++) { await sleep(100); try { j = await (await fetch('http://127.0.0.1:' + pt + '/status')).json(); } catch (e) { } } ok(j && j.clip && j.clip.up === 1 && j.clip.on === 1 && j.clip.n > 40000 && j.clip.err === 0 && j.guards && j.fr && j.link, 'ฌ1 เซิร์ฟเวอร์ตัวจริงเปิดคลังเองพร้อมระบบอื่นครบ หน้าสถานะบอก', [j && j.clip, log.join('').slice(-400)]);
    if (j && j.clip) { port = pt; const Q = await conn('Q'), r = await Q.cl({ a: 'find', q: 'ลูกทุ่ง' }), c9 = await Q.cl({ a: 'cats' }); ok(r.L.length > 5 && c9.L.length > 15, 'ฌ2 ค้นและดูหมวดผ่านเซิร์ฟเวอร์ตัวจริงได้', [r.L.length, c9.L.length]); console.log('วัดได้ หน่วยความจำของเซิร์ฟเวอร์ตัวจริงหลังเปิดคลัง ' + j.rssMb + ' เมกะไบต์'); Q.ws.close(); }
    p.kill('SIGTERM'); await new Promise(r => { p.on('exit', r); setTimeout(() => { p.kill('SIGKILL'); r(); }, 5000); });
  }
  ok(NET.other === 0, 'ท้าย ทุกคำขอที่ออกไปใช้ที่อยู่และกุญแจที่ถูกต้อง', NET);
  for (const c of CS) try { c.ws.close(); } catch (e) { } fs.rmSync(dir, { recursive: true, force: true });
  console.log('ผ่าน ' + pass + ' ไม่ผ่าน ' + fail); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('พัง', e && e.stack || e); process.exit(1); });
