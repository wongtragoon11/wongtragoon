'use strict';
// ชุดทดสอบทางเข้าของบอททดสอบภาระ (รอบ 276 server/src/crowd.js) ใช้โปรแกรมเซิร์ฟเวอร์ตัวจริง กฎฐานข้อมูลจริง เก็บลงดิสก์จริง สั่งด้วยไฟล์คำสั่งแบบเดียวกับเครื่องจริง
// ใช้: node --no-warnings server/test/t_crowd276.js   ต้องขึ้น ผ่าน 32 ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path');
const { createServer, pushId } = require('../src/server'), crowd = require('../src/crowd'), inbox = require('../src/inbox'), watch = require('../src/watch'), WebSocket = require('../vendor/ws'), { ownerUid } = require('../deploy/fb-announce.js');
const ROOT = path.join(__dirname, '..', '..'), RF = path.join(ROOT, 'firebase.rules'), OWNER = ownerUid(RF), { tokenOf, uidOf, OUT, WORD } = crowd, TOPS = watch.fromRules(RF).tops, sleep = ms => new Promise(r => setTimeout(r, ms));
let P = 0, F = 0; const ok = (c, n, i) => { if (c) P++; else { F++; console.log('ไม่ผ่าน', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > (ms || 5000)) return false; await sleep(15); } };
// สายดิบหนึ่งสาย: rq ส่งคำสั่งแล้วคืนคำตอบ
function conn(port, tok) {
  return new Promise((res, rej) => {
    const ws = new WebSocket('ws://127.0.0.1:' + port + '/ws'), W = new Map(), c = { ws, got: [], code: 0, n: 0 }; let id = 0;
    c.rq = m => new Promise(r => { m.i = ++id; W.set(m.i, r); ws.send(JSON.stringify(m)); setTimeout(() => r({ e: 'timeout' }), 4000); });
    ws.on('message', d => { c.n++; for (const m of [].concat(JSON.parse(d))) { if (m.i && W.has(m.i)) { W.get(m.i)(m); W.delete(m.i); } else c.got.push(m); } }); ws.on('close', k => { c.code = k; }); ws.on('error', rej);
    ws.on('open', async () => { c.auth = await c.rq({ o: 'auth', t: tok }); res(c); });
  });
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crowd-')), ib = path.join(dir, 'inbox'), S = createServer({ port: 0, testAuth: true, rulesFile: RF, dataFile: path.join(dir, 'game.db'), maxPerIp: 1000 }), port = await S.listen();
  // B283-09: ก่อนบริการเปิด มีคำเตือนเริ่มใหม่ค้างอยู่ 2 ฉบับ (เริ่มใหม่ไปแล้ว)
  for (const [k, m] of [['soon1', inbox.SOON + ' 60 วินาที เพราะแก้เสียง เกมต่อกลับให้เอง'], ['soon2', inbox.SOON + ' 60 วินาที เพราะแก้เงิน เกมต่อกลับให้เอง'], ['news0', inbox.NEWS + 'ฉบับก่อน'], ['mine0', 'ผู้พัฒนาพิมพ์เอง เรื่อง' + inbox.SOON]]) S.engine.write(null, [{ p: 'giftall/' + k, v: { an: 1, msg: m, by: OWNER, f: 'ผู้พัฒนา', t: 1 } }], { admin: true });
  const I = inbox.start(S, ib, RF, pushId, { every: 40 }), logs = [], w = crowd.start(S, { dir: ib, tops: TOPS, every: 40, win: 300, boot: 60, endMs: 500, log: (...a) => logs.push(a.join(' ')) }), T = watch.start(S, Object.assign(watch.fromRules(RF), { every: 1e6, wait: 0 }));
  let seq = 0; const cmd = async j => { const f = path.join(ib, 'crowd-c' + (++seq) + 'xxx.json'), o = f.replace('.json', '.out'); fs.writeFileSync(f + '.t', typeof j === 'string' ? j : JSON.stringify(Object.assign({ at: Date.now() }, j))); fs.renameSync(f + '.t', f); await until(() => fs.existsSync(o), 3000); await sleep(10); try { return JSON.parse(fs.readFileSync(o, 'utf8')); } catch (e) { return { err: 'noout' }; } };
  const anns = () => Object.values(S.store.get(['giftall']) || {}).filter(v => v.an === 1).map(v => v.msg), adm = (p, v) => S.engine.write(null, [{ p, v }], { admin: true });
  adm('giftall/old1', { an: 1, msg: 'ประกาศเก่าเรื่อง' + WORD, by: OWNER, f: 'ผู้พัฒนา', t: 1 }); adm('giftall/gift1', { it: { jade: 1 }, msg: 'ของขวัญ ' + WORD, by: OWNER, f: 'ผู้พัฒนา', t: 1 }); adm('giftall/ann2', { an: 1, msg: 'ประกาศเรื่องอื่น', by: OWNER, f: 'ผู้พัฒนา', t: 1 });
  adm('saves/simbot0007', { js: 'ค้าง', st: 1, sv: 1, t: 1 }); adm('saves/uREALPLAYER1', { js: 'เซฟจริง', st: 5, sv: 9, t: 1 });

  // ก ปกติปิดสนิท
  await until(() => S.store.leaf(['saves', 'simbot0007']) === null, 6000); ok(S.store.leaf(['saves', 'simbot0007']) === null && S.store.get(['saves', 'uREALPLAYER1']).js === 'เซฟจริง', 'ก1 เริ่มบริการใหม่ เซฟบอทที่ค้างบนดิสก์ถูกลบเอง เซฟผู้เล่นอยู่ครบ');
  ok(anns().filter(m => !m.startsWith(inbox.NEWS) && !m.includes(inbox.SOON)).join() === 'ประกาศเรื่องอื่น' && !!S.store.get(['giftall', 'gift1']), 'ก2 เริ่มบริการใหม่ ประกาศเรื่องบอทที่ค้างถูกลบ ประกาศเรื่องอื่นและของขวัญอยู่ครบ', anns());
  { const all = () => Object.keys(S.store.get(['giftall']) || {}); ok(!all().includes('soon1') && !all().includes('soon2') && all().includes('news0') && all().includes('mine0'), 'ก2ข บริการเปิดแล้ว คำเตือนว่าจะเริ่มใหม่ถูกลบ คนที่เข้าเกมทีหลังไม่ได้ยินเรื่องที่จบแล้ว ประกาศที่ผู้พัฒนาพิมพ์เองไม่ถูกแตะ', all());
    const say = async (id, msg) => { fs.writeFileSync(path.join(ib, 'announce.json'), JSON.stringify({ id, at: Date.now(), msg })); await until(() => { try { return JSON.parse(fs.readFileSync(path.join(ib, 'announce.out'), 'utf8')).id === id; } catch (e) { return false; } }); }; await say('news-1', inbox.NEWS + 'ฉบับที่หนึ่ง'); await say('news-2', inbox.NEWS + 'ฉบับที่สอง'); await say('other-1', 'ประกาศธรรมดา');
    const n = anns().filter(m => m.startsWith(inbox.NEWS)); ok(n.length === 1 && n[0] === inbox.NEWS + 'ฉบับที่สอง' && anns().includes('ประกาศธรรมดา') && anns().includes('ประกาศเรื่องอื่น') && !!S.store.get(['giftall', 'gift1']), 'ก2ค ข่าวก่อนขึ้นของใหม่เหลือฉบับล่าสุดฉบับเดียว ประกาศอื่นและของขวัญอยู่ครบ', anns());
    for (const k of all()) if (k !== 'ann2' && k !== 'gift1') adm('giftall/' + k, null); }
  const x1 = await conn(port, tokenOf(Buffer.alloc(32), 1)); ok(x1.auth.e === 'auth_invalid' && S.status().bots.open === 0, 'ก3 ยังไม่สั่งเปิด บัตรบอทใช้ไม่ได้', x1.auth); x1.ws.terminate();
  await until(() => !w.cleaning);
  const bad = [await cmd({ id: 'run-1', op: 'open', n: 501, min: 5 }), await cmd({ id: 'run-1', op: 'open', n: 10, min: 999 }), await cmd({ id: '../x', op: 'open', n: 10, min: 5 }), await cmd({ id: 'run-1', op: 'open', n: 10, min: 5, at: Date.now() - 121000 }), await cmd({ id: 'run-1', op: 'zzz' }), await cmd('{เสีย')].map(r => r.err);
  ok(bad.join() === 'badsize,badsize,badid,old,badop,badid' && !w.p, 'ก4 คำสั่งผิดขนาด ผิดรหัส ไฟล์เก่า ไฟล์เสีย ไม่เปิด', bad);

  // ข เปิด
  const o1 = await cmd({ id: 'run-1', op: 'open', n: 80, min: 5, wait: 0, every: 1, say: 'กำลังทดสอบด้วย' + WORD, end: 'เสร็จแล้ว ' + WORD + 'ออกหมดแล้ว' }), o2 = await cmd({ id: 'run-1', op: 'open', n: 80, min: 5 }), o3 = await cmd({ id: 'run-2', op: 'open', n: 5, min: 5 }), key = Buffer.from(o1.key || '', 'hex');
  ok(o1.ok === 1 && key.length === 32 && o1.total === 80 && o2.key === o1.key && o2.t0 === o1.t0 && o3.err === 'busy' && !o3.key, 'ข1 เปิดได้กุญแจ สั่งซ้ำรหัสเดิมได้กุญแจเดิม รหัสอื่นไม่รับ', [o1.ok, o2.ok, o3]);
  ok(!JSON.stringify(S.status()).includes(o1.key) && !logs.join().includes(o1.key) && fs.readdirSync(ib).every(f => !/json$/.test(f)), 'ข2 กุญแจไม่ออกหน้าสถานะและบันทึก ไฟล์คำสั่งถูกลบ');
  await until(() => anns().some(m => m.includes('กำลังทดสอบ'))); ok(anns().filter(m => m.includes(WORD)).length === 1, 'ข3 เปิดแล้วประกาศบอกผู้เล่นทันที', anns());
  const L = await conn(port, 't.uLISTENER01'); L.rq({ o: 'on', g: 1, p: 'online' }); L.rq({ o: 'on', g: 2, p: 'giftall', q: { ob: 'c', ck: 't', sa: Date.now() + 1 } }); await sleep(60);
  w.p.every = 150; w.p.next = Date.now() + 150; const k0 = Object.keys(S.store.get(['giftall'])).filter(k => /กำลัง/.test(S.store.get(['giftall', k]).msg))[0]; await sleep(700); w.p.next = Date.now() + 1e6;
  const heard = L.got.filter(m => m.g === 2 && JSON.stringify(m).includes('กำลังทดสอบ')).length; ok(heard >= 3 && anns().filter(m => m.includes(WORD)).length === 1 && S.store.leaf(['giftall', k0]) === null && !!S.store.get(['giftall', 'gift1']) && anns().includes('ประกาศเรื่องอื่น'), 'ข4 ประกาศซ้ำตามรอบ คนออนไลน์ได้ยินทุกรอบ แต่เก็บไว้ฉบับเดียว คนเข้าทีหลังได้ยินครั้งเดียว', { heard, a: anns() });

  // ค บัตรและสิทธิ์ของบอท
  const A = await conn(port, tokenOf(key, 1)), B = await conn(port, tokenOf(key, 2)); ok(A.auth.r && A.auth.r.uid === uidOf(1) && S.status().bots.n === 2, 'ค1 บัตรถูกต้องเข้าได้ หน้าสถานะนับบอทแยก', [A.auth, S.status().bots]);
  const badT = []; for (const t of ['bot.simbot0001.' + '0'.repeat(40), tokenOf(key, 81), tokenOf(key, 1).replace('simbot0001', 'simbot0003'), 'bot.uREALPLAYER1.' + '0'.repeat(40), 'bot.']) { const c = await conn(port, t); badT.push(c.auth.e); c.ws.terminate(); } ok(badT.every(e => e === 'auth_invalid') && S.status().bots.n === 2, 'ค2 ลายเซ็นผิด เลขเกินจำนวน สลับชื่อ ปลอมเป็นบัญชีผู้เล่น เข้าไม่ได้', badT);
  const ts = { '.sv': 'timestamp' }, u1 = uidOf(1), pr = { n: 'บอททดสอบ 1', x: 45, y: 50, z: 'v', t: Date.now(), lv: 2, pv: 0, a: 'G:1' };
  const good = [await A.rq({ o: 'set', p: 'presence/1_1/' + u1, v: pr }), await A.rq({ o: 'set', p: 'online/' + u1, v: { n: 'บอททดสอบ 1', t: Date.now(), tm: '', lv: 2 } }), await A.rq({ o: 'txc', p: 'saves/' + u1, h: 'x', v: { js: '{"a":1}', st: 2, sv: 1, dv: 'bot', ow: 'b', t: ts }, rv: 0 }), await A.rq({ o: 'od', c: 'remove', p: 'online/' + u1 }), await A.rq({ o: 'od', c: 'remove', p: 'presence/1_1/' + u1 }), await A.rq({ o: 'get', p: 'presence' })];
  ok(good.every(r => !r.e) && good[2].r.ok === false, 'ค3 บอทเขียนตำแหน่ง รายชื่อออนไลน์ และเรียกเซฟของตัวเองได้ อ่านได้เหมือนผู้เล่น', good.map(r => r.e)); const sv = await A.rq({ o: 'set', p: 'saves/' + u1, v: { js: '{"a":1}', st: 2, sv: 1, dv: 'bot', ow: 'b', t: ts } }); ok(!sv.e && S.store.get(['saves', u1]).sv === 1, 'ค4 เซฟของบอทลงดิสก์จริง', sv);
  const deny = []; for (const m of [{ o: 'set', p: 'presence/1_1/' + uidOf(2), v: pr }, { o: 'rm', p: 'online/uREALPLAYER1' }, { o: 'set', p: 'saves/uREALPLAYER1', v: { js: 'x' } }, { o: 'set', p: 'worldchat/' + u1, v: { n: 'บอท', m: 'สวัสดี', t: ts } }, { o: 'set', p: 'mapchat/v/' + u1, v: { n: 'บอท', m: 'ก', t: ts } }, { o: 'set', p: 'pm/uREALPLAYER1/' + u1, v: { n: 'บ', m: 'ก', t: ts } }, { o: 'set', p: 'giftall/z', v: { an: 1 } }, { o: 'set', p: 'pcard/' + u1, v: { n: 'บ', st: 1, t: ts } }, { o: 'upd', p: '', v: { ['online/' + u1]: null, 'worldchat/x': null } }, { o: 'upd', p: 'saves', v: { uREALPLAYER1: null } }, { o: 'txc', p: 'saves/uREALPLAYER1', h: 'x', v: {} }, { o: 'od', c: 'remove', p: 'saves/uREALPLAYER1' }, { o: 'rm', p: '' }, { o: 'rm', p: 'presence' }]) deny.push((await A.rq(m)).e);
  ok(deny.length === 14 && deny.every(e => e === 'permission_denied') && S.store.get(['saves', 'uREALPLAYER1']).js === 'เซฟจริง', 'ค5 บอทแชท ส่งข้อความ ประกาศ แก้ของคนอื่น หรือลบอะไรที่ไม่ใช่ของตัวเองไม่ได้', deny);
  ok((await A.rq({ o: 'auth', t: 't.uREALPLAYER1' }).then(() => sleep(50)), A.code === 4003 || A.ws.readyState > 1), 'ค6 สายของบอทเปลี่ยนเป็นบัญชีผู้เล่นไม่ได้'); T.tick(); ok(T.real() === 1 && T.peak[T.peak.length - 1].n === 1 && Object.keys(T.denied()).length === 0, 'ค7 ตัวตรวจของเซิร์ฟเวอร์ไม่นับบอทเป็นผู้เล่น และไม่นับคำขอของบอท', [T.real(), T.denied()]);

  // ง หน่วงแล้วเอาบอทออกเอง
  const C = [B]; for (let i = 3; i <= 80; i++) C.push(await conn(port, tokenOf(key, i))); const put = c => c.rq({ o: 'set', p: 'online/' + c.auth.r.uid, v: { n: 'บอททดสอบ', t: Date.now(), tm: '', lv: 1 } }); L.got.length = 0; await Promise.all(C.map(put)); await until(() => L.got.filter(m => m.g === 1).length >= 79); /* รอให้คนฟังได้ครบก่อน ไม่งั้นของเก่าปนกับข้อ ง4 */ await Promise.all(C.map(c => c.rq({ o: 'set', p: 'saves/' + c.auth.r.uid, v: { js: '{"a":1}', st: 2, sv: 1, dv: 'bot', ow: 'b', t: ts } }))); ok(w.C.size === 79 && w.peak === 79, 'ง1 บอทเข้า 79 ตัว', w.C.size);
  const G = { p: 5, el: 30 }, H = { p: 400, el: 30 }, U = { p: 5, el: 97 }; w.meter = null; w.judge(H, 100); w.judge(H, 100); w.judge(G, 100); w.judge(H, 100); w.judge(H, 100); ok(w.shedN === 0 && w.C.size === 79, 'ง2 หน่วงไม่ถึง 3 รอบติดกัน ยังไม่เอาออก');
  L.got.length = 0; w.judge(H, 100); ok(await until(() => w.C.size === 54, 4000) && w.shedN === 25 && C.filter(c => c.code === OUT).length === 25 && w.p && w.p.cap === 54, 'ง3 หน่วง 3 รอบติดกัน เอาออก 25 ตัว ที่เหลืออยู่ต่อ', [w.C.size, w.shedN]);
  await until(() => L.got.some(m => m.g === 1), 2500); await sleep(80); const off = L.got.filter(m => m.g === 1); /* รายชื่อออนไลน์ส่งรวมเที่ยว ช้าได้ไม่เกิน 1 วินาที */ ok(off.length === 1 && off[0].m && off[0].m.length === 25, 'ง4 ชื่อออกจากรายชื่อออนไลน์เป็นก้อนเดียว ผู้เล่นได้ยินประโยคเดียว', off.length);
  const back = await conn(port, tokenOf(key, 80)); ok(back.auth.e === 'auth_invalid', 'ง5 ตัวที่ถูกเอาออกเพราะหน่วง กลับเข้ามาอีกไม่ได้', back.auth); back.ws.terminate();
  w.judge(U, 100); w.judge(U, 100); ok(w.badN === 0 && w.hold === 0, 'ง6 หลังเอาออกพักดูผลก่อน 2 รอบ'); for (let i = 0; i < 3; i++) w.judge(U, 100); ok(await until(() => w.C.size === 29, 4000) && w.shedN === 50 && w.why === 'แรงไม่พอ', 'ง7 แรงยังไม่พอ เอาออกอีกส่วน', [w.C.size, w.why]);

  // จ ปิดและเก็บกวาด
  adm('pm/' + uidOf(3) + '/uREALPLAYER1', { n: 'คน', m: 'ทักบอท', t: 1 }); adm('pvp/' + uidOf(4) + '/x', { a: 1 }); adm('presence/9_9/' + uidOf(5), pr); w.hold = 0; for (let i = 0; i < 3; i++) w.judge(G, 1500); ok(w.p === null, 'จ1 เหลือไม่เกิน 50 ตัวแล้วยังไม่ไหว ปิดทั้งหมด', w.why);
  ok(await until(() => w.left === 0 && !w.cleaning, 9000) && w.C.size === 0 && C.every(c => c.code === OUT), 'จ2 บอททุกตัวถูกปล่อยออก ไม่มีข้อมูลค้าง', [w.left, w.C.size, C.filter(c => c.code !== OUT).length]);
  const S0 = S.store; ok(S0.keys(['saves']).join() === 'uREALPLAYER1' && !S0.keys(['online']).length && !S0.keys(['presence']).length && S0.leaf(['pm', uidOf(3)]) === null && S0.leaf(['pvp', uidOf(4)]) === null, 'จ3 เซฟ รายชื่อ ตำแหน่ง ข้อความถึงบอท ถูกลบ เซฟผู้เล่นอยู่ครบ', S0.keys(['saves']));
  ok(anns().filter(m => m.includes(WORD)).join() === 'เสร็จแล้ว ' + WORD + 'ออกหมดแล้ว', 'จ4 ประกาศว่าเสร็จแล้ว แทนประกาศเดิม', anns()); ok(await until(() => !anns().some(m => m.includes(WORD)), 3000) && anns().includes('ประกาศเรื่องอื่น') && !!S0.get(['giftall', 'gift1']), 'จ5 ครบเวลาแล้วประกาศว่าเสร็จก็ถูกลบ เรื่องอื่นอยู่ครบ', anns());
  const z = await conn(port, tokenOf(key, 1)); ok(z.auth.e === 'auth_invalid', 'จ6 ปิดแล้วบัตรเดิมใช้ไม่ได้', z.auth); z.ws.terminate(); const o4 = await cmd({ id: 'run-3', op: 'open', n: 5, min: 5 }), D = await conn(port, tokenOf(Buffer.from(o4.key, 'hex'), 1)); w.p.exp = Date.now() + 100; ok(o4.key !== o1.key && await until(() => D.code === OUT && !w.p, 4000) && w.why === 'ครบเวลา', 'จ7 เปิดรอบใหม่ได้กุญแจใหม่ ครบเวลาแล้วปิดเอง', [D.code, w.why]);
  const st = await until(() => !w.cleaning && w.count().then(n => n === 0), 5000), r = await L.rq({ o: 'get', p: 'online' }); ok(st && !r.e, 'จ8 ผู้เล่นจริงไม่ถูกตัดตลอดการทดสอบ', r);
  w.stop(); I.stop(); T.stop(); L.ws.terminate(); await S.close(); fs.rmSync(dir, { recursive: true, force: true });
  console.log('ผ่าน ' + P + ' ไม่ผ่าน ' + F); process.exit(F ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
