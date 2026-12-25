'use strict';
// ชุดทดสอบระบบเพื่อนและส่องกล้อง (รอบ 318 server/src/friends.js): เซิร์ฟเวอร์จริง กฎฐานข้อมูลจริง สายจริง คนละบัญชีคนละสาย
// รัน: node --no-warnings server/test/t_friends318.js   ต้องขึ้น ผ่าน 34 ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path');
const { createServer } = require('../src/server'), fight = require('../src/fight'), friends = require('../src/friends'), { Guards } = require('../src/guards'), WebSocket = require('../vendor/ws');
const RF = path.join(__dirname, '..', '..', 'firebase.rules'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr318-')), DB = path.join(dir, 'x.db');
let pass = 0, fail = 0; const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms) => { for (let i = 0; i < (ms || 4000) / 10; i++) { if (f()) return true; await sleep(10); } return !!f(); };
let skew = 0; const now = () => Date.now() + skew;

(async () => {
  let S = createServer({ port: 0, testAuth: true, rulesFile: RF, dataFile: DB, flushMs: 5, now, rate: 5000, burst: 9000 }), port = await S.listen(), F = friends.start(S, { every: 100, goneMs: 700 }); fight.start(S, {});
  const uid = k => ('uid' + k + 'XXXXXXXXXXXXXXXXXXXX').slice(0, 20), CS = [];
  const conn = async (k, o) => {
    o = o || {}; const u = uid(k), ws = new WebSocket('ws://127.0.0.1:' + port + '/ws'), H = new Map(), c = { ws, u, k, px: [], rq: m => new Promise((res, rej) => { const i = ++c.id; H.set(i, m2 => (m2.e !== undefined ? rej(Object.assign(new Error(m2.e), { code: m2.e })) : res(m2.r))); ws.send(JSON.stringify(Object.assign({ i }, m))); }), id: 0 };
    ws.on('message', d => { for (const m of [].concat(JSON.parse(d))) if (m.i !== undefined) { const f = H.get(m.i); H.delete(m.i); if (f) f(m); } else if (m.x === 'fr' || m.x === 'cam') c.px.push(m); }); ws.on('error', () => { }); await new Promise(r => ws.on('open', r));
    await c.rq({ o: 'auth', t: 't.' + u }); c.fr = m => c.rq(Object.assign({ o: 'fr' }, m)); c.cam = m => c.rq(Object.assign({ o: 'cam' }, m)); c.got = (x, y) => c.px.filter(m => m.x === x && m.k === y);
    if (!o.bare) { if (S.store.leaf(['saves', u, 'st']) === null) S.engine.write(null, [{ p: ['saves', u], v: { js: '{"a":1}', st: 5, t: now() } }], { admin: true }); await c.rq({ o: 'set', p: 'online/' + u, v: { n: 'คน' + k, t: now(), lv: 5 } }); await c.rq({ o: 'set', p: 'presence/2_2/' + u, v: { n: 'คน' + k, x: 100, y: 100, z: 'v', t: now(), pv: 0 } }); await c.fr({ a: 'list' }); } CS.push(c); return c;
  };
  const row = u => S.store.get(['fr', u]) || {}, clean = () => { F.tk.clear(); CS.forEach(c => { c.px.length = 0; }); }, /* ชุดนี้สั่งเร็วกว่าคนกดหลายสิบเท่า ล้างตัวนับความถี่ระหว่างข้อ เพดานมีข้อทดสอบของตัวเอง (ข4 ค9) */ day = async () => { skew += friends.HOLD + 1000; F.tk.clear(); for (const c of CS) if (c.ws.readyState === 1) await c.rq({ o: 'auth', t: 't.' + c.u }); }; // วันใหม่ บัตรผ่านเดิมหมดอายุ ยืนยันตัวใหม่เหมือนเกมจริง

  console.log('ก: ขอเป็นเพื่อน รับ ไม่รับ');
  const A = await conn('A'), B = await conn('B'), C = await conn('C');
  let r = await A.fr({ a: 'ask', u: B.u }); await until(() => B.got('fr', 'ask').length);
  ok(r.r === 'sent' && B.got('fr', 'ask').length === 1 && B.got('fr', 'ask')[0].n === 'คนA' && B.got('fr', 'ask')[0].u === A.u && !C.px.length, 'ก1 ขอเป็นเพื่อน อีกฝ่ายได้ข้อความพร้อมชื่อทันที คนอื่นไม่ได้', [r, B.px, C.px]);
  let la = await A.fr({ a: 'list' }), lb = await B.fr({ a: 'list' });
  ok(la.f.length === 0 && la.o.length === 1 && la.o[0][0] === B.u && lb.i.length === 1 && lb.i[0][1] === 'คนA' && lb.f.length === 0, 'ก2 ยังไม่เป็นเพื่อนจนกว่าอีกฝ่ายจะรับ รายการค้างตรงกันสองฝั่ง', [la, lb]);
  const early = await A.cam({ a: 'on', u: B.u }), ew = await A.cam({ a: 'where', u: B.u }), dup = await A.fr({ a: 'ask', u: B.u }), steal = await A.fr({ a: 'yes', u: B.u });
  ok(early.w === 'fr' && ew.w === 'fr' && dup.w === 'dup' && steal.w === 'no' && F.cam.size === 0, 'ก3 ก่อนเขารับ ส่องไม่ได้ ดูที่อยู่ไม่ได้ ขอซ้ำไม่ได้ และรับแทนเขาไม่ได้', [early, ew, dup, steal]);
  r = await B.fr({ a: 'yes', u: A.u }); await until(() => A.got('fr', 'yes').length); la = await A.fr({ a: 'list' }); lb = await B.fr({ a: 'list' });
  ok(r.ok === 1 && A.got('fr', 'yes').length === 1 && A.got('fr', 'yes')[0].n === 'คนB' && la.f.length === 1 && lb.f.length === 1 && la.f[0][0] === B.u && la.f[0][4] === 1 && lb.f[0][1] === 'คนA' && !la.o.length && !lb.i.length, 'ก4 รับแล้วเป็นเพื่อนกันทั้งสองฝั่งพร้อมกัน คนขอได้รู้ ไม่มีรายการค้าง', [r, la, lb]);
  r = await C.fr({ a: 'ask', u: A.u }); await until(() => A.got('fr', 'ask').length); const n1 = await A.fr({ a: 'no', u: C.u }); await until(() => C.got('fr', 'no').length); const again = await C.fr({ a: 'ask', u: A.u }), lc = await C.fr({ a: 'list' });
  ok(r.r === 'sent' && n1.ok === 1 && C.got('fr', 'no').length === 1 && again.w === 'wait' && !lc.o.length && !lc.f.length, 'ก5 ไม่รับแล้วคนขอได้รู้ ขอซ้ำทันทีไม่ได้', [r, n1, again, lc]);
  await day(); r = await C.fr({ a: 'ask', u: A.u }); const un = await C.fr({ a: 'undo', u: A.u }); la = await A.fr({ a: 'list' });
  ok(r.r === 'sent' && un.ok === 1 && la.i.length === 0 && !row(C.u).o, 'ก6 ผ่านไปหนึ่งวันขอใหม่ได้ ถอนคำขอแล้วหายทั้งสองฝั่ง', [r, un, la.i, row(C.u)]);
  await C.fr({ a: 'ask', u: A.u }); await A.fr({ a: 'no', u: C.u, b: 1 }); await day(); const shut = await C.fr({ a: 'ask', u: A.u }); la = await A.fr({ a: 'list' }); const fre = await A.fr({ a: 'free', u: C.u }), aft = await C.fr({ a: 'ask', u: A.u });
  ok(shut.w === 'shut' && la.b.length === 1 && la.b[0][0] === C.u && fre.ok === 1 && aft.r === 'sent', 'ก7 กันไว้แล้วขออีกไม่ได้แม้ผ่านไปหลายวัน ปล่อยแล้วขอได้', [shut, la.b, fre, aft]);
  const both = await A.fr({ a: 'ask', u: C.u }); la = await A.fr({ a: 'list' });
  ok(both.r === 'yes' && la.f.length === 2 && row(C.u).f && row(C.u).f[A.u] > 0, 'ก8 ต่างคนต่างขอ เป็นเพื่อนกันเลย', [both, la.f]);

  console.log('ข: ของผิดรูป คนโกง และเพดาน');
  { const bad = []; for (const m of [{ a: 'ask' }, { a: 'ask', u: A.u }, { a: 'ask', u: 'x' }, { a: 'ask', u: { a: 1 } }, { a: 'ask', u: 'fr/x/y/zzzz' }, { a: 'ask', u: uid('Z') }, { a: 'boom', u: B.u }, { a: 'set' }, { a: 'set', c: 9 }, { a: 'yes', u: uid('Q') }, { a: 'cut', u: uid('Q') }, {}]) bad.push((await A.fr(m)).w);
    ok(bad.join() === 'who,self,who,who,who,who,bad,bad,bad,no,no,who', 'ข1 คำสั่งผิดรูป 12 แบบ ตอบเหตุ ไม่พัง ไม่เขียนอะไร', bad); }
  { const e = []; for (const m of [{ o: 'set', p: 'fr/' + A.u + '/f/' + uid('Q'), v: 1 }, { o: 'get', p: 'fr/' + B.u }, { o: 'on', g: 5, p: 'fr' }, { o: 'upd', p: 'fr/' + A.u, v: { 's/c': 1 } }]) e.push(await A.rq(m).then(() => 'ผ่าน', x => x.code));
    ok(e.every(x => x === 'permission_denied') && !(row(A.u).f || {})[uid('Q')], 'ข2 เครื่องผู้เล่นเขียนหรืออ่านช่องเพื่อนตรงๆ ไม่ได้', e); }
  { const N = await conn('N', { bare: 1 }); const w = await new Promise(res => { const ws = new WebSocket('ws://127.0.0.1:' + port + '/ws'); ws.on('open', () => ws.send(JSON.stringify({ i: 1, o: 'fr', a: 'list' }))); ws.on('message', d => { for (const m of [].concat(JSON.parse(d))) if (m.i === 1) { res(m.r); ws.close(); } }); }); const lst = await N.fr({ a: 'list' });
    ok(w.w === 'auth' && lst.ok === 1 && lst.f.length === 0 && lst.c === 1 && lst.q === 1, 'ข3 ยังไม่ยืนยันตัวใช้ไม่ได้ คนที่ไม่เคยมีข้อมูลได้ค่าเริ่มต้น', [w, lst]); }
  { const L = []; for (let i = 0; i < 12; i++) { const u = uid('T' + i); S.engine.write(null, [{ p: ['saves', u], v: { js: '{"a":1}', st: 1, t: now() } }], { admin: true }); L.push((await B.fr({ a: 'ask', u })).w || 'sent'); }
    ok(L.filter(x => x === 'sent').length <= friends.MAX.p && L.includes('slow') && L[0] === 'sent', 'ข4 ขอรัวไปเรื่อยๆ ถูกหยุดด้วยเพดานต่อนาที', L); }
  { clean(); const D0 = await conn('P'), L = []; for (let i = 0; i < 4; i++) { L.push((await B.fr({ a: 'ask', u: D0.u })).w || 'sent'); await B.fr({ a: 'undo', u: D0.u }); } ok(L.join() === 'sent,sent,slow2,slow2' && D0.got('fr', 'ask').length === 2, 'ข4ก ขอแล้วถอนกับคนเดิมซ้ำๆ เพื่อกวน ถูกหยุดหลังครั้งที่สอง', L); D0.ws.close(); clean(); }
  { const f = {}, t = now(); for (let i = 0; i < friends.MAX.f; i++) f[uid('F' + i)] = t; S.engine.write(null, [{ p: ['fr', C.u, 'f'], v: f }], { admin: true }); const D = await conn('D'), w1 = await D.fr({ a: 'ask', u: C.u }), w2 = await C.fr({ a: 'ask', u: D.u }); S.engine.write(null, [{ p: ['fr', C.u, 'f'], v: { [A.u]: t } }], { admin: true });
    ok(w1.w === 'full2' && w2.w === 'full', 'ข5 เพื่อนเต็ม 50 คน ขอเพิ่มไม่ได้ทั้งสองทาง', [w1, w2]); D.ws.close(); }
  { S.engine.write(null, [{ p: ['fr', A.u, 'o'], v: { [uid('Y')]: now() - friends.OLD - 5000 } }, { p: ['fr', A.u, 'f', 'ผิดรูป'], v: 5 }, { p: ['fr', A.u, 'i'], v: { [uid('W')]: 'ข้อความ' } }], { admin: true }); la = await A.fr({ a: 'list' });
    ok(!la.o.length && !la.i.length && la.f.length === 2, 'ข6 คำขอหมดอายุและแถวผิดรูปไม่โผล่ เพื่อนจริงอยู่ครบ', la); }
  { const s0 = await B.fr({ a: 'set', q: 0 }), D2 = await conn('E'), w = await D2.fr({ a: 'ask', u: B.u }), s1 = await B.fr({ a: 'set', q: 1 });
    ok(s0.q === 0 && s0.c === 1 && w.w === 'shut' && s1.q === 1 && !row(B.u).s, 'ข7 ปิดรับคำขอแล้วไม่มีใครขอได้ เปิดคืนได้', [s0, w, s1]); D2.ws.close(); }
  { S.engine.write(null, [{ p: ['ban', C.u], v: { t: now() } }], { admin: true }); const w1 = await C.fr({ a: 'cut', u: A.u }), w2 = await B.fr({ a: 'ask', u: C.u }), lst = await C.fr({ a: 'list' }); S.engine.write(null, [{ p: ['ban', C.u], v: null }], { admin: true });
    ok(w1.w === 'ban' && w2.w === 'ban' && lst.ok === 1, 'ข8 บัญชีที่ถูกระงับสั่งอะไรไม่ได้ และไม่มีใครขอเป็นเพื่อนกับเขาได้', [w1, w2]); }

  console.log('ค: ส่องกล้อง');
  clean(); r = await A.cam({ a: 'where', u: B.u }); const quiet = await until(() => B.px.length, 150);
  ok(r.ok === 1 && r.c === '2_2' && r.x === 100 && r.z === 'v' && !quiet, 'ค1 ถามที่อยู่ของเพื่อนได้ ไม่กวนเพื่อน', [r, B.px]);
  r = await A.cam({ a: 'on', u: B.u }); await until(() => B.got('cam', 'on').length); lb = await B.fr({ a: 'list' });
  ok(r.ok === 1 && r.n === 'คนB' && r.c === '2_2' && B.got('cam', 'on').length === 1 && B.got('cam', 'on')[0].n === 'คนA' && lb.w.length === 1 && lb.w[0][1] === 'คนA' && F.cam.size === 1, 'ค2 เริ่มส่อง ได้ช่องที่เพื่อนอยู่ คนถูกส่องรู้ทันทีว่าใคร และดูได้ว่าใครส่องอยู่', [r, B.px, lb.w]);
  const mv = (c, cell, v) => c.rq({ o: 'set', p: 'presence/' + cell + '/' + c.u, v: Object.assign({ n: 'คน' + c.k, x: 100, y: 100, z: 'v', t: now(), pv: 0 }, v) }), rmv = (c, cell) => c.rq({ o: 'rm', p: 'presence/' + cell + '/' + c.u });
  await B.rq({ o: 'upd', p: 'presence/2_2/' + B.u, v: { x: 101, t: now() } }); const still = await until(() => A.got('cam', 'at').length, 120); await mv(B, '55_7', { x: 2205, y: 290, z: 'c' }); await rmv(B, '2_2'); await until(() => A.got('cam', 'at').length);
  ok(!still && A.got('cam', 'at').length === 1 && A.got('cam', 'at')[0].c === '55_7' && A.got('cam', 'at')[0].X === 2205 && F.cam.size === 1, 'ค3 เดินในช่องเดิมไม่ส่งอะไรเพิ่ม วาร์ปไปไกลบอกช่องใหม่ทันที ภาพไม่ขาด', A.px);
  await sleep(900); ok(F.cam.size === 1 && !A.got('cam', 'end').length, 'ค4 แถวเก่าถูกลบหลังย้ายช่อง ไม่นับว่าเพื่อนหายไป', [F.cam.size, A.px]);
  r = await A.cam({ a: 'off' }); await until(() => B.got('cam', 'off').length); const off2 = await A.cam({ a: 'off' });
  ok(r.was === 1 && off2.was === 0 && B.got('cam', 'off').length === 1 && !A.got('cam', 'end').length && F.cam.size === 0 && F.tg.size === 0, 'ค5 หยุดส่อง คนถูกส่องรู้หนึ่งครั้ง กดซ้ำไม่มีผล', [r, off2, B.px]);
  clean(); await A.cam({ a: 'on', u: B.u }); r = await B.fr({ a: 'set', c: 0 }); await until(() => A.got('cam', 'end').length); const w3 = await A.cam({ a: 'on', u: B.u }), w4 = await A.cam({ a: 'where', u: B.u }); await B.fr({ a: 'set', c: 1 });
  ok(r.c === 0 && (A.got('cam', 'end')[0] || {}).w === 'perm' && w3.w === 'perm' && w4.w === 'perm' && F.cam.size === 0, 'ค6 ปิดไม่ให้ส่อง คนที่ส่องอยู่หลุดทันที เริ่มใหม่ไม่ได้ ดูที่อยู่ไม่ได้', [r, A.px, w3, w4]);
  clean(); await A.cam({ a: 'on', u: B.u }); await B.rq({ o: 'set', p: 'presence/55_7/' + B.u + '/z', v: 'ps_in' }); await until(() => A.got('cam', 'end').length); const w5 = await A.cam({ a: 'on', u: B.u }); await B.rq({ o: 'set', p: 'presence/55_7/' + B.u + '/z', v: 'c' });
  ok(A.got('cam', 'end').length === 1 && (A.got('cam', 'end')[0] || {}).w === 'priv' && w5.w === 'priv', 'ค7 เพื่อนเข้าที่ส่วนตัว การส่องจบเอง และเริ่มใหม่ไม่ได้', [A.px, w5]);
  clean(); const cat = await A.cam({ a: 'on', u: B.u }); await B.fr({ a: 'cut', u: A.u }); await until(() => A.got('cam', 'end').length); la = await A.fr({ a: 'list' }); lb = await B.fr({ a: 'list' });
  ok(cat.ok === 1 && (A.got('cam', 'end')[0] || {}).w === 'cut' && !la.f.some(x => x[0] === B.u) && !lb.f.length && (await A.cam({ a: 'on', u: B.u })).w === 'fr', 'ค8 เลิกเป็นเพื่อน หายทั้งสองฝั่ง การส่องจบทันที ส่องต่อไม่ได้', [A.px, la.f, lb.f]);
  clean(); await A.fr({ a: 'ask', u: B.u }); await B.fr({ a: 'yes', u: A.u }); clean();
  { const w = []; for (let i = 0; i < 12; i++) w.push((await A.cam({ a: 'on', u: B.u })).w || 'ok'); await until(() => B.got('cam', 'on').length >= 1); ok(w.includes('slow') && w.filter(x => x === 'ok').length <= 9 && F.torn() === 0 && F.cam.size === 1 && F.tg.get(B.u).w.size === 1, 'ค9 เปิดปิดกล้องรัว ถูกหยุดด้วยเพดาน เหลือการส่องเดียว', [w, F.torn()]); }
  clean(); A.ws.close(); await until(() => F.cam.size === 0, 3000); await until(() => B.got('cam', 'off').length);
  ok(F.cam.size === 0 && F.tg.size === 0 && B.got('cam', 'off').length === 1, 'ค10 สายของคนส่องหลุด การส่องจบเอง คนถูกส่องรู้', [F.cam.size, B.px]);
  { const A2 = await conn('A'); F.tk.clear(); const on = await A2.cam({ a: 'on', u: B.u }); B.ws.close(); const t0 = Date.now(); await until(() => A2.got('cam', 'end').length, 5000); const ms = Date.now() - t0, w = await A2.cam({ a: 'on', u: B.u }); ok(on.ok === 1 && A2.got('cam', 'end').length === 1 && A2.got('cam', 'end')[0].w === 'gone' && ms >= 500 && w.w === 'gone', 'ค11 เพื่อนออกจากเกม การส่องจบหลังรอเผื่อเน็ตสะดุด', [on, A2.px, ms, w]);
    const nb = await A2.rq({ o: 'fr', a: 'list' }); ok(nb.f.length === 2 && nb.f.find(x => x[0] === B.u)[4] === 0, 'ค12 เพื่อนออฟไลน์ยังอยู่ในรายชื่อ บอกว่าไม่ออนไลน์', nb.f); }

  console.log('ง: เริ่มบริการใหม่ ตัวกัน และตัวซ่อม');
  { const G = new Guards(S, {}); F.guards(G); const g = id => G.L.find(x => x.id === id), a0 = [g('fr_tick').chk(), g('fr_mem').chk()]; F.stop(); F.at = Date.now() - 60000; const b1 = g('fr_tick').chk(); g('fr_tick').fix(); await sleep(250); const b2 = g('fr_tick').chk(), run = Date.now() - F.at < 5000;
    F.cam.set('ผี', { to: 'ไม่มี', c: {}, t: 1 }); F.tg.set('ค้าง', { c: '1_1', z: '', w: new Set(['ใคร']), g: 0 }); const c1 = g('fr_mem').chk(); g('fr_mem').fix(); const c2 = g('fr_mem').chk(); F.err += 30; const d1 = g('fr_mem').chk(); g('fr_mem').fix(); const d2 = g('fr_mem').chk();
    ok(a0.join('') === '' && /หยุดเดิน/.test(b1) && b2 === '' && run && /ไม่ตรงกัน/.test(c1) && c2 === '' && /ผิดพลาด/.test(d1) && d2 === '' && F.cam.size === 0 && F.tg.size === 0, 'ง1 แกล้งให้ตัวเฝ้าหยุด รายการไม่ตรงกัน และผิดพลาดซ้ำ: ฟ้อง ซ่อม เงียบ ครบ', [a0, b1, b2, c1, c2, d1, d2]); }
  { const st = S.status().fr; ok(st && st.on === 1 && st.ask > 0 && st.yes > 0 && st.cam > 0 && !/uid|คน/.test(JSON.stringify(st)), 'ง2 หน้าสถานะมีแต่จำนวน ไม่มีชื่อหรือบัญชี', st); }
  { F.stop(); await S.close(); S = createServer({ port: 0, testAuth: true, rulesFile: RF, dataFile: DB, flushMs: 5, now }); port = await S.listen(); F = friends.start(S, { every: 100 }); const A3 = await conn('A'), l3 = await A3.fr({ a: 'list' });
    ok(l3.f.length === 2 && l3.f.some(x => x[0] === B.u) && l3.w.length === 0, 'ง3 เริ่มบริการใหม่ เพื่อนอยู่ครบ', l3); const seen = F.seen; F.seen = () => { throw new Error('แกล้งพัง'); }; F.tg.set(A3.u, { c: '2_2', z: 'v', w: new Set(['x']), g: 0 }); const w = await A3.rq({ o: 'upd', p: 'presence/2_2/' + A3.u, v: { x: 102, t: now() } }).then(() => 1, () => 0); F.seen = seen; F.mend();
    ok(w === 1 && F.err === 1 && S.store.leaf(['presence', '2_2', A3.u, 'x']) === 102, 'ง4 ระบบเพื่อนพังระหว่างเขียนตำแหน่ง การเขียนของผู้เล่นยังสำเร็จ', [w, F.err, F.lastE]); }
  { const t0 = performance.now(), ops = [{ p: ['presence', '2_2', uid('A'), 'x'], v: 5 }]; for (let i = 0; i < 200000; i++) if (F.tg.size) F.seen(ops); const idle = performance.now() - t0; F.tg.set(uid('B'), { c: '2_2', z: 'v', w: new Set(['x']), g: 0 }); const t1 = performance.now(); for (let i = 0; i < 200000; i++) F.seen(ops); const busy = performance.now() - t1; F.tg.clear();
    console.log('วัดได้ แรงที่เพิ่มต่อหนึ่งก้าวของผู้เล่น ไม่มีใครส่องกัน ' + (idle / 200).toFixed(3) + ' ไมโครวินาที มีคนส่องอยู่ ' + (busy / 200).toFixed(3) + ' ไมโครวินาที'); ok(busy / 200 < 5, 'ง5 แรงที่เพิ่มต่อก้าวไม่เกิน 5 ไมโครวินาที', busy / 200); }
  console.log('ผ่าน ' + pass + ' ไม่ผ่าน ' + fail); await S.close().catch(() => { }); fs.rmSync(dir, { recursive: true, force: true }); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
