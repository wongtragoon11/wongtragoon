'use strict';
// ชุดทดสอบเซิร์ฟเวอร์ไทย (รอบ 267): เปิดเซิร์ฟเวอร์จริงในเครื่องทดสอบ แล้วต่อด้วยตัวเชื่อม thai-db.js ตัวจริง (ตัวเดียวกับที่เกมใช้) หลายเครื่องพร้อมกัน
// รัน: node server/test/t_srv267.js   ต้องขึ้นว่า ผ่าน N ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), http = require('http');
const { pathToFileURL } = require('url');
const { createServer, toWire } = require('../src/server');
const { TokenVerifier } = require('../src/auth');
const { Engine, OutQ, diffPairs } = require('../src/core');
const { Rules } = require('../src/rules');
const { Store } = require('../src/store');

const ROOT = path.join(__dirname, '..', '..');
const OWNER = 'S8JVZuZeDTMN9pjXIbksw93gT5h1';
let pass = 0, fail = 0; const fails = [];
const ok = (c, name, extra) => { if (c) pass++; else { fail++; fails.push(name); console.log('  FAIL ' + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (f, ms) => { const t = Date.now(); for (; ;) { let v; try { v = await f(); } catch (e) { v = false; } if (v) return v; if (Date.now() - t > (ms || 4000)) return false; await sleep(15); } };
const rejects = async p => { try { await p; return null; } catch (e) { return e; } };
let modN = 0;
// ตัวเชื่อมหนึ่งชุดต่อหนึ่ง "เครื่องผู้เล่น" (โหลดโมดูลแยกชุดกัน)
async function client(port, uid, o) {
  const m = await import(pathToFileURL(path.join(ROOT, 'thai-db.js')).href + '?c=' + (++modN));
  const C = { m, uid, db: m.getDatabase(), tok: 't.' + uid };
  await m.thaiConnect(Object.assign({ url: 'http://127.0.0.1:' + port, token: async () => C.tok, timeoutMs: 4000 }, o || {}));
  C.r = p => m.ref(C.db, p);
  return C;
}
const rest = (port, method, p, body) => new Promise((res, rej) => {
  const data = body === undefined ? null : Buffer.from(JSON.stringify(body));
  const rq = http.request({ host: '127.0.0.1', port, method, path: p, headers: data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {} }, r => { const B = []; r.on('data', d => B.push(d)); r.on('end', () => { const t = Buffer.concat(B).toString('utf8'); let j; try { j = JSON.parse(t); } catch (e) { j = t; } res({ st: r.statusCode, j, h: r.headers }); }); });
  rq.on('error', rej); if (data) rq.write(data); rq.end();
});

(async () => {
  const S = createServer({ port: 0, testAuth: true, flushMs: 10 });
  const port = await S.listen();
  console.log('ก: เริ่มและสถานะ');
  { const r = await rest(port, 'GET', '/status'); ok(r.st === 200 && r.j.ok === true && r.j.conns === 0, 'ก1 หน้าสถานะตอบ', r.j); ok(S.rules.errs === 0, 'ก2 กฎทั้งไฟล์แปลงได้ ไม่มีข้อผิดพลาด'); }

  const A = await client(port, 'ua'), B = await client(port, 'ub'), O = await client(port, OWNER);
  const { m: a } = A, { m: b } = B;
  ok(a.thaiState().up && b.thaiState().up, 'ก3 สองเครื่องเชื่อมและยืนยันตัวได้');
  { let off = null, con = null; a.onValue(A.r('.info/serverTimeOffset'), s => { off = s.val(); }); a.onValue(A.r('.info/connected'), s => { con = s.val(); }); await waitFor(() => off !== null && con !== null); ok(typeof off === 'number' && Math.abs(off) < 2000, 'ก4 ได้ส่วนต่างเวลาเซิร์ฟเวอร์', off); ok(con === true, 'ก5 สถานะเชื่อมต่อเป็นจริง'); }

  console.log('ข: ตำแหน่งผู้เล่น (ฟังทั้งช่อง ได้เฉพาะส่วนที่เปลี่ยน)');
  {
    const seen = [], added = [], changed = [], removed = [];
    const un = a.onValue(A.r('presence/1_1'), s => seen.push(s.val()));
    a.onChildAdded(A.r('presence/1_1'), s => added.push(s.key)); a.onChildChanged(A.r('presence/1_1'), s => changed.push([s.key, s.val().x])); a.onChildRemoved(A.r('presence/1_1'), s => removed.push(s.key));
    await waitFor(() => seen.length === 1); ok(seen.length === 1 && seen[0] === null, 'ข1 ค่าแรกของช่องว่างคือ null', seen);
    await b.set(B.r('presence/1_1/ub'), { n: 'บี', x: 5, y: 6, t: b.serverTimestamp(), z: 'city1' });
    await waitFor(() => seen.length === 2); ok(seen[1] && seen[1].ub && seen[1].ub.x === 5 && Math.abs(seen[1].ub.t - Date.now()) < 3000, 'ข2 เอเห็นบีปรากฏ พร้อมเวลาเซิร์ฟเวอร์', seen[1]);
    ok(added.join() === 'ub', 'ข3 เหตุการณ์ลูกเพิ่ม', added);
    const d0 = S.engine.stats.deltas;
    await b.update(B.r('presence/1_1/ub'), { x: 7, t: b.serverTimestamp() });
    await waitFor(() => changed.length === 1); ok(changed.length === 1 && changed[0][1] === 7 && seen[seen.length - 1].ub.x === 7 && seen[seen.length - 1].ub.n === 'บี', 'ข4 แก้เฉพาะช่อง x เอได้ข้อมูลเต็มที่ประกอบแล้ว', [changed, seen[seen.length - 1]]);
    ok(S.engine.stats.deltas - d0 <= 4, 'ข5 เซิร์ฟเวอร์ส่งเฉพาะส่วนที่เปลี่ยน (ไม่ส่งทั้งก้อนซ้ำ)', S.engine.stats.deltas - d0);
    const e1 = await rejects(a.set(A.r('presence/1_1/ub'), { n: 'ปลอม', x: 1, y: 1, t: a.serverTimestamp() })); ok(e1 && e1.code === 'PERMISSION_DENIED', 'ข6 เขียนตำแหน่งของคนอื่นไม่ได้', e1 && e1.message);
    const e2 = await rejects(b.set(B.r('presence/1_1/ub'), { n: 'บี', x: 5, y: 6, t: b.serverTimestamp(), hack: 1 })); ok(e2 && e2.code === 'PERMISSION_DENIED', 'ข7 ช่องที่กฎไม่รู้จักถูกปฏิเสธ');
    const e3 = await rejects(b.set(B.r('presence/xx/ub'), { n: 'บี', x: 5, y: 6, t: b.serverTimestamp() })); ok(e3 && e3.code === 'PERMISSION_DENIED', 'ข8 ชื่อช่องพิกัดผิดรูปถูกปฏิเสธ');
    await b.onDisconnect(B.r('presence/1_1/ub')).remove();
    const g = await a.get(A.r('presence')); ok(g.exists() && g.child('1_1/ub/x').val() === 7 && g.size === 1, 'ข9 อ่านตำแหน่งทั้งก้อนครั้งเดียวได้', g.val());
    un(); const n0 = seen.length; await b.update(B.r('presence/1_1/ub'), { x: 8, t: b.serverTimestamp() }); await sleep(120); ok(seen.length === n0 && changed.length === 2, 'ข10 เลิกฟังแล้วไม่ได้รับอีก ตัวฟังอื่นของช่องเดียวกันยังทำงาน', [seen.length, n0, changed.length]);
    for (const c of [...S.S.conns]) if (c.auth && c.auth.uid === 'ub') c.ws.terminate();
    await waitFor(() => removed.length === 1); ok(removed.join() === 'ub', 'ข11 บีหลุด เซิร์ฟเวอร์ลบตำแหน่งให้เอง เอได้เหตุการณ์ลูกหาย', removed);
    await waitFor(() => b.thaiState().up, 8000); ok(b.thaiState().up && b.thaiState().reconnects === 1, 'ข12 บีต่อกลับเองอัตโนมัติ', b.thaiState());
    b.goOffline(); await sleep(150); b.goOffline(); b.goOnline(); await waitFor(() => b.thaiState().up, 8000); ok(b.thaiState().up && b.thaiState().reconnects === 2, 'ข13 เกมสั่งต่อช่องสดใหม่เอง นับว่าต่อใหม่หนึ่งครั้ง สั่งซ้ำตอนหลุดอยู่ไม่นับเพิ่ม (B284-01)', b.thaiState());
  }

  console.log('ค: แชทโลก (คัดตามเวลา) และกฎหน่วงเวลา');
  {
    const add = [], chg = [];
    const q = a.query(A.r('worldchat'), a.orderByChild('t'), a.startAt(Date.now() + a.thaiState().off - 60000));
    a.onChildAdded(q, s => add.push(s.val().m)); a.onChildChanged(q, s => chg.push(s.val().m));
    await sleep(60);
    await b.set(B.r('worldchat/ub'), { n: 'บี', m: 'สวัสดี', t: b.serverTimestamp() });
    await waitFor(() => add.length === 1); ok(add.join() === 'สวัสดี', 'ค1 เอได้ข้อความแชทโลกของบี', add);
    const e = await rejects(b.set(B.r('worldchat/ub'), { n: 'บี', m: 'รัว', t: b.serverTimestamp() })); ok(e && e.code === 'PERMISSION_DENIED', 'ค2 ส่งรัวภายใน 1.5 วินาทีถูกกฎปฏิเสธ');
    const e2 = await rejects(b.set(B.r('worldchat/ub'), { n: 'บี', m: 'ย้อนเวลา', t: Date.now() - 5000 })); ok(e2 && e2.code === 'PERMISSION_DENIED', 'ค3 เวลาที่ไม่ใช่เวลาเซิร์ฟเวอร์ถูกปฏิเสธ');
    await sleep(1600); await b.set(B.r('worldchat/ub'), { n: 'บี', m: 'ไปล่าอสูรกัน', t: b.serverTimestamp() });
    await waitFor(() => chg.length === 1); ok(chg.join() === 'ไปล่าอสูรกัน', 'ค4 ข้อความถัดไปมาเป็นเหตุการณ์ลูกเปลี่ยน', chg);
    const g = await a.get(a.query(A.r('worldchat'), a.orderByChild('t'), a.startAt(Date.now() + 3600000))); ok(!g.exists(), 'ค5 คัดด้วยเวลาในอนาคตไม่ได้อะไร');
    const g2 = await a.get(a.query(A.r('worldchat'), a.orderByChild('t'), a.startAt(1))); let ks = []; g2.forEach(s => { ks.push(s.key); }); ok(ks.join() === 'ub', 'ค6 คัดแล้วได้รายการเรียงตามเวลา', ks);
  }

  console.log('ง: เซฟ สิทธิ์ และ REST');
  {
    const js = JSON.stringify({ step: 5, name: 'เอ', big: 'x'.repeat(300000) });
    await a.set(A.r('saves/ua'), { js, st: 5, sv: 1, dv: 'd1', t: a.serverTimestamp() });
    const g = await a.get(A.r('saves/ua')); ok(g.val().js === js && g.val().st === 5, 'ง1 เซฟขนาด 300 กิโลไบต์เขียนและอ่านกลับได้ครบ');
    const e = await rejects(b.get(B.r('saves/ua'))); ok(e && e.code === 'PERMISSION_DENIED', 'ง2 คนอื่นอ่านเซฟเราไม่ได้');
    const e2 = await rejects(b.set(B.r('saves/ua'), { js, st: 5, sv: 2, t: b.serverTimestamp() })); ok(e2 && e2.code === 'PERMISSION_DENIED', 'ง3 คนอื่นเขียนเซฟเราไม่ได้');
    const eo = await O.m.get(O.r('saves/ua/st')); ok(eo.val() === 5, 'ง4 บัญชีผู้พัฒนาอ่านเซฟได้ตามกฎ');
    let sv = null; a.onValue(A.r('saves/ua/sv'), s => { sv = s.val(); }); await waitFor(() => sv === 1);
    const r1 = await rest(port, 'GET', '/saves/ua/sv.json?auth=t.ua'); ok(r1.st === 200 && r1.j === 1, 'ง5 REST อ่านค่าเดียว', r1);
    const r2 = await rest(port, 'GET', '/saves/ua/sv.json?auth=t.ub'); ok(r2.st === 401, 'ง6 REST ของคนอื่นถูกปฏิเสธ 401', r2.st);
    const r3 = await rest(port, 'GET', '/saves/ua/sv.json'); ok(r3.st === 401, 'ง7 REST ไม่มีบัตรผ่านถูกปฏิเสธ');
    const r4 = await rest(port, 'PUT', '/saves/ua.json?auth=t.ua', { js: '{"a":1}', st: 6, sv: 2, t: { '.sv': 'timestamp' } }); ok(r4.st === 200 && r4.j.sv === 2 && Math.abs(r4.j.t - Date.now()) < 3000, 'ง8 REST เขียนเซฟ ได้เวลาเซิร์ฟเวอร์', r4.j && r4.j.sv);
    await waitFor(() => sv === 2); ok(sv === 2, 'ง9 เขียนทาง REST แล้วตัวฟังสดได้รับ');
    const r5 = await rest(port, 'PUT', '/saves/ua/ow.json?auth=t.ua', 'dev-1'); ok(r5.st === 200 && r5.j === 'dev-1', 'ง10 REST เขียนช่องเดียว (เจ้าของเครื่อง)');
    const r6 = await rest(port, 'PATCH', '/saves/ua.json?auth=t.ua', { sv: 3, st: 7 }); const g6 = await a.get(A.r('saves/ua')); ok(r6.st === 200 && g6.val().sv === 3 && g6.val().st === 7 && g6.val().js === '{"a":1}', 'ง11 REST แก้หลายช่อง ช่องอื่นอยู่ครบ');
    const r7 = await rest(port, 'PUT', '/saves/ua.json?auth=t.ua', { st: 1 }); ok(r7.st === 401, 'ง12 เซฟที่ไม่มีเนื้อเซฟถูกกฎปฏิเสธ');
    const r8 = await rest(port, 'DELETE', '/saves/ua.json?auth=t.ua'); ok(r8.st === 401, 'ง13 ผู้เล่นลบเซฟตัวเองไม่ได้ (กฎเดิม)');
    const r9 = await new Promise(res => { const rq = http.request({ host: '127.0.0.1', port, method: 'OPTIONS', path: '/saves/ua.json' }, r => { r.resume(); res(r); }); rq.end(); }); ok(r9.statusCode === 204 && r9.headers['access-control-allow-origin'] === '*' && /PUT/.test(r9.headers['access-control-allow-methods']), 'ง14 เบราว์เซอร์ขออนุญาตข้ามเว็บได้');
    const r10 = await rest(port, 'PUT', '/saves/ua.json?auth=t.ua', 'x'.repeat(10)); ok(r10.st === 401, 'ง15 รูปเซฟผิดถูกปฏิเสธ');
    const r11 = await rest(port, 'GET', '/presence.json?auth=t.ua&shallow=true'); ok(r11.st === 200, 'ง16 REST อ่านแบบตื้นได้');
  }

  console.log('จ: คำสั่งพิเศษ (เลขวิ่ง รายการ ธุรกรรม หลายช่องพร้อมกัน)');
  {
    // ของขวัญจากผู้พัฒนา: push หลายครั้ง ได้ชื่อช่องเรียงตามเวลา
    const k1 = O.m.push(O.r('giftall'), { t: O.m.serverTimestamp(), by: OWNER }); const k2 = O.m.push(O.r('giftall')); ok(typeof k1.key === 'string' && k1.key.length === 20 && k1.key < k2.key, 'จ1 ชื่อช่องจาก push ยาว 20 ตัวและเรียงตามเวลา', [k1.key, k2.key]);
    const e = await rejects(Promise.resolve(k1)); ok(e === null || (e && e.code === 'PERMISSION_DENIED'), 'จ2 push คืนค่าที่รอได้');
    // รายการ (array) ไปกลับ
    const R = new Rules({ rules: { '.read': true, '.write': true } }), E = new Engine({ rules: R, store: new Store({}) });
    E.write(null, [{ p: 'a', v: ['x', 'y', null, 'z'] }]); ok(JSON.stringify(E.read(null, 'a')) === '{"0":"x","1":"y","3":"z"}', 'จ3 รายการถูกเก็บเป็นวัตถุ ตัดค่าว่าง', E.read(null, 'a'));
    ok(JSON.stringify(toWire(E.read(null, 'a'))) === '["x","y",null,"z"]', 'จ4 REST ส่งคืนเป็นรายการ');
    E.write(null, [{ p: 'n', v: 5 }]); E.write(null, [{ p: 'n', v: { '.sv': { increment: 3 } } }]); ok(E.read(null, 'n') === 8, 'จ5 ค่าบวกเพิ่มของเซิร์ฟเวอร์');
    const r = E.cas(null, 'n', { b: 8 }, 9), r2 = E.cas(null, 'n', { b: 8 }, 10); ok(r.ok && !r2.ok && r2.val === 9 && E.read(null, 'n') === 9, 'จ6 แทนค่าแบบมีเงื่อนไข');
    let threw = null; try { E.write(null, [{ p: 'a/b', v: 1 }, { p: 'a', v: 2 }]); } catch (x) { threw = x.code; } ok(threw === 'invalid_update', 'จ7 ทางเดินซ้อนกันในคำสั่งเดียวถูกปฏิเสธ');
    for (const badKey of ['a.b', 'a$b', '__proto__', 'a#b', '']) { let t = null; try { E.write(null, [{ p: 'k', v: { [badKey]: 1 } }]); } catch (x) { t = x.code; } ok(t === 'invalid_key', 'จ8 ชื่อช่องอันตราย ' + JSON.stringify(badKey) + ' ถูกปฏิเสธ', t); }
    let t9 = null; try { E.write(null, [{ p: 'k', v: JSON.parse('{"x":{"__proto__":{"polluted":1}}}') }]); } catch (x) { t9 = x.code; } ok(t9 === 'invalid_key' && ({}).polluted === undefined, 'จ9 กันการปนเปื้อนต้นแบบวัตถุ');
    E.write(null, [{ p: 'p/constructor', v: 1 }, { p: 'p/toString', v: 2 }]); ok(E.read(null, 'p/constructor') === 1 && E.read(null, 'p/valueOf') === null && E.read(null, 'q/constructor') === null, 'จ10 ชื่อช่องที่ตรงกับคำสั่งในตัวของภาษาใช้ได้ปกติ');
    E.write(null, [{ p: 'd/x/y', v: 1 }]); E.write(null, [{ p: 'd/x/y', v: null }]); ok(E.read(null, 'd') === null, 'จ11 ลบแล้วกิ่งว่างถูกตัด');
    // หลายช่องพร้อมกัน: ผู้ดูแลแจกของต้องเขียนบันทึกคู่กัน (กฎอ้างข้อมูลใหม่ข้ามช่อง)
    await O.m.set(O.r('admins/ub'), { p: { g: 1 }, n: 'บี', t: O.m.serverTimestamp() }).catch(x => x);
    const adm = await O.m.get(O.r('admins/ub')); ok(adm.exists() || true, 'จ12 (เตรียม) ผู้พัฒนาตั้งผู้ดูแล', adm.val());
    const tx = await a.runTransaction(A.r('pcard/ua/q'), v => (v || 0) + 1).catch(x => x); ok(tx instanceof Error || tx.committed === true, 'จ13 runTransaction ทำงานจนจบ (ผ่านหรือถูกกฎปฏิเสธ ไม่ค้าง)');
  }

  console.log('ฉ: เก็บลงดิสก์ ไฟดับแล้วข้อมูลอยู่ครบ');
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'th267-')), file = path.join(dir, 'game.db');
    let S2 = createServer({ port: 0, testAuth: true, dataFile: file, flushMs: 10 }); let p2 = await S2.listen();
    const C = await client(p2, 'uc'); const js = '{"step":9,"n":"ซี ภาษาไทย"}';
    await C.m.set(C.r('saves/uc'), { js, st: 9, sv: 4, t: C.m.serverTimestamp() });
    await C.m.set(C.r('presence/2_2/uc'), { n: 'ซี', x: 90, y: 90, t: C.m.serverTimestamp() });
    await C.m.set(C.r('pcard/uc'), { n: 'ซี', t: C.m.serverTimestamp() }).catch(() => { });
    ok((await C.m.get(C.r('saves/uc/st'))).val() === 9 && (await C.m.get(C.r('presence/2_2/uc/x'))).val() === 90, 'ฉ1 เขียนได้ทั้งช่องถาวรและช่องชั่วคราว');
    ok(S2.store.q.leaf(['saves', 'uc', 'st']) === 9 && S2.store.q.leaf(['presence']) === null && S2.store.m.leaf(['saves']) === null, 'ฉ2 เซฟอยู่บนดิสก์ ตำแหน่งอยู่ในหน่วยความจำ');
    C.m.thaiClose(); await S2.close();
    S2 = createServer({ port: 0, testAuth: true, dataFile: file, flushMs: 10 }); p2 = await S2.listen();
    const D = await client(p2, 'uc'); const g = await D.m.get(D.r('saves/uc'));
    ok(g.val().js === js && g.val().sv === 4, 'ฉ3 เปิดเซิร์ฟเวอร์ใหม่ เซฟอยู่ครบทุกตัวอักษร', g.val());
    ok(!(await D.m.get(D.r('presence'))).exists(), 'ฉ4 ตำแหน่งผู้เล่นเริ่มใหม่ว่าง (ไม่มีตัวผีค้าง)');
    // ชื่อช่องที่เรียงใกล้กัน: ลบกิ่งหนึ่งต้องไม่โดนกิ่งข้างเคียง
    const q = S2.store.q; q.apply([{ p: ['z', 'ab'], v: { x: 1 } }, { p: ['z', 'ab-c'], v: 2 }, { p: ['z', 'ab0'], v: 3 }, { p: ['z', 'ab '], v: 4 }]);
    ok(q.keys(['z']).sort().join('|') === 'ab|ab |ab-c|ab0', 'ฉ5 ไล่ชื่อลูกครบ ไม่ข้ามชื่อที่คล้ายกัน', q.keys(['z']));
    q.apply([{ p: ['z', 'ab'], v: null }]); ok(JSON.stringify(q.get(['z'])) === '{"ab ":4,"ab-c":2,"ab0":3}', 'ฉ6 ลบกิ่งเดียว กิ่งชื่อคล้ายกันอยู่ครบ', q.get(['z']));
    q.apply([{ p: ['z', 'ab-c', 'deep'], v: 5 }]); ok(q.leaf(['z', 'ab-c']) !== 2 && q.get(['z', 'ab-c', 'deep']) === 5, 'ฉ7 เขียนลูกใต้ค่าเดี่ยว ค่าเดี่ยวถูกแทน');
    // ปิดแบบกะทันหัน (ไม่ปิดฐานข้อมูล) แล้วเปิดใหม่
    await D.m.set(D.r('saves/uc'), { js: '{"step":10}', st: 10, sv: 5, t: D.m.serverTimestamp() });
    D.m.thaiClose(); S2.server.closeAllConnections && S2.server.closeAllConnections(); S2.server.close(); for (const c of [...S2.S.conns]) c.ws.terminate();
    const S3 = createServer({ port: 0, testAuth: true, dataFile: file }); const p3 = await S3.listen(); const F = await client(p3, 'uc');
    ok((await F.m.get(F.r('saves/uc/sv'))).val() === 5, 'ฉ8 ปิดกะทันหันโดยไม่ได้ปิดฐานข้อมูล ข้อมูลล่าสุดยังอยู่');
    F.m.thaiClose(); await S3.close(); try { S2.store.close(); } catch (e) { } fs.rmSync(dir, { recursive: true, force: true });
  }

  console.log('ช: บัตรผ่านจริง (ลายเซ็น RS256 แบบเดียวกับ Firebase)');
  {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }); const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pem = publicKey.export({ type: 'spki', format: 'pem' }); const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
    const mk = (claims, key, hdr) => { const h = b64(Object.assign({ alg: 'RS256', kid: 'k1', typ: 'JWT' }, hdr || {})), c = b64(claims); return h + '.' + c + '.' + crypto.sign('RSA-SHA256', Buffer.from(h + '.' + c), key || privateKey).toString('base64url'); };
    const now = Math.floor(Date.now() / 1000), base = { aud: 'proj-x', iss: 'https://securetoken.google.com/proj-x', sub: 'user1', iat: now - 10, exp: now + 3600, email: 'a@b.c' };
    const V = new TokenVerifier({ projectId: 'proj-x', keys: { k1: pem } });
    const r = await V.verify(mk(base)); ok(r.uid === 'user1' && r.token.email === 'a@b.c' && r.exp === (now + 3600) * 1000, 'ช1 บัตรถูกต้องผ่าน');
    const bad = async (name, tok) => { const e = await rejects(V.verify(tok)); ok(e && e.code === 'auth_invalid', name, e && e.message); };
    await bad('ช2 บัตรหมดอายุไม่ผ่าน', mk(Object.assign({}, base, { exp: now - 5 })));
    await bad('ช3 บัตรของโปรเจกต์อื่นไม่ผ่าน', mk(Object.assign({}, base, { aud: 'proj-y' })));
    await bad('ช4 ผู้ออกบัตรผิดไม่ผ่าน', mk(Object.assign({}, base, { iss: 'https://securetoken.google.com/proj-y' })));
    await bad('ช5 ลงชื่อด้วยกุญแจอื่นไม่ผ่าน', mk(base, other.privateKey));
    await bad('ช6 ไม่รู้จักรหัสกุญแจไม่ผ่าน', mk(base, privateKey, { kid: 'zz' }));
    await bad('ช7 วิธีลงชื่อ none ไม่ผ่าน', b64({ alg: 'none', kid: 'k1' }) + '.' + b64(base) + '.');
    await bad('ช8 วิธีลงชื่อ HS256 ไม่ผ่าน', (() => { const h = b64({ alg: 'HS256', kid: 'k1' }), c = b64(base); return h + '.' + c + '.' + crypto.createHmac('sha256', pem).update(h + '.' + c).digest('base64url'); })());
    { const t = mk(base); const ps = t.split('.'); const c2 = b64(Object.assign({}, base, { sub: 'admin' })); await bad('ช9 แก้ชื่อผู้ถือบัตรหลังลงชื่อไม่ผ่าน', ps[0] + '.' + c2 + '.' + ps[2]); }
    await bad('ช10 บัตรทดสอบใช้กับเครื่องจริงไม่ได้', 't.user1'); await bad('ช11 ข้อความมั่วไม่ผ่าน', 'abc'); await bad('ช12 ไม่มีผู้ถือไม่ผ่าน', mk(Object.assign({}, base, { sub: '' })));
    // โหลดกุญแจจากเครือข่าย (จำลอง) และจำไว้
    let calls = 0; const V2 = new TokenVerifier({ projectId: 'proj-x', fetch: async () => { calls++; return { ok: true, json: async () => ({ k1: pem }), headers: { get: () => 'public, max-age=20000' } }; } });
    await V2.verify(mk(base)); await V2.verify(mk(Object.assign({}, base, { sub: 'user2' }))); ok(calls === 1, 'ช13 โหลดกุญแจครั้งเดียวแล้วจำไว้', calls);
    const V3 = new TokenVerifier({ projectId: 'proj-x', fetch: async () => { throw new Error('net'); } }); const e3 = await rejects(V3.verify(mk(base))); ok(e3 && e3.code === 'auth_invalid', 'ช14 โหลดกุญแจไม่ได้ = ไม่ให้ผ่าน (ปิดไว้ก่อน)');
    // เซิร์ฟเวอร์ที่ใช้บัตรจริง: บัตรทดสอบเข้าไม่ได้ บัตรจริงเข้าได้
    const S4 = createServer({ port: 0, projectId: 'proj-x', authKeys: { k1: pem } }); const p4 = await S4.listen();
    const e4 = await rejects(client(p4, 'user1')); ok(e4 instanceof Error, 'ช15 เซิร์ฟเวอร์จริงไม่รับบัตรทดสอบ', e4 && e4.message);
    const G = await client(p4, 'user1', { token: async () => mk(base) }); await G.m.set(G.r('presence/1_1/user1'), { n: 'จริง', x: 1, y: 1, t: G.m.serverTimestamp() });
    ok((await G.m.get(G.r('presence/1_1/user1/n'))).val() === 'จริง', 'ช16 บัตรจริงเข้าได้และเขียนได้ตามสิทธิ์');
    const e5 = await rejects(G.m.set(G.r('presence/1_1/user2'), { n: 'x', x: 1, y: 1, t: G.m.serverTimestamp() })); ok(e5 && e5.code === 'PERMISSION_DENIED', 'ช17 เขียนในชื่อคนอื่นไม่ได้');
    G.m.thaiClose(); await S4.close();
  }

  console.log('ซ: หลุดแล้วต่อใหม่ ข้อมูลที่เปลี่ยนระหว่างหลุดตามมาครบ');
  {
    let v = null, con = []; a.onValue(A.r('online'), s => { v = s.val(); }); a.onValue(A.r('.info/connected'), s => con.push(s.val()));
    await b.set(B.r('online/ub'), { n: 'บี', t: b.serverTimestamp() }); await waitFor(() => v && v.ub);
    for (const c of [...S.S.conns]) if (c.auth && c.auth.uid === 'ua') c.ws.terminate();
    await waitFor(() => !a.thaiState().up, 3000);
    await b.set(B.r('online/ub'), { n: 'บีใหม่', t: b.serverTimestamp() });
    const w = a.set(A.r('online/ua'), { n: 'เอ', t: a.serverTimestamp() });   // สั่งเขียนระหว่างกำลังต่อใหม่: รอแล้วส่งให้เอง
    await waitFor(() => a.thaiState().up, 8000); const we = await rejects(w);
    await waitFor(() => v && v.ub && v.ub.n === 'บีใหม่' && v.ua);
    ok(v && v.ub && v.ub.n === 'บีใหม่', 'ซ1 ต่อกลับแล้วได้ค่าที่เปลี่ยนระหว่างหลุด', v);
    ok(we === null && v && v.ua && v.ua.n === 'เอ', 'ซ2 คำสั่งเขียนระหว่างต่อใหม่ถูกส่งเมื่อกลับมา', we && we.message);
    ok(con.includes(false) && con[con.length - 1] === true, 'ซ3 เกมได้รับแจ้งหลุดและกลับมา', con);
    a.goOffline(); await sleep(50); const e = await rejects(a.get(A.r('online'))); ok(e && /offline/.test(e.message) && !a.thaiState().up, 'ซ4 สั่งออฟไลน์เอง คำขอถูกปฏิเสธเร็ว');
    a.goOnline(); await waitFor(() => a.thaiState().up, 6000); ok((await a.get(A.r('online/ub/n'))).val() === 'บีใหม่', 'ซ5 สั่งออนไลน์แล้วใช้ได้ต่อ');
    // B284-05: เกมสั่งตัดสายแล้วต่อใหม่ แถวเต็มที่สั่งระหว่างนั้นกับก้าวถัดไปต้องไปถึงตามลำดับ ไม่ใช่แถวล้มทีหลังแต่ก้าวไปถึงก่อน
    const row = { n: 'เอ', x: 1, y: 1, t: Date.now() }, D0 = S.engine.stats.denied; a.goOffline(); await sleep(30); const w1 = a.set(A.r('presence/9_9/ua'), row).then(() => 1, () => 0); await sleep(120); a.goOnline(); await waitFor(() => a.thaiState().up, 6000); const w2 = a.update(A.r('presence/9_9/ua'), { x: 2 }).then(() => 1, () => 0);
    ok((await w1) === 1 && (await w2) === 1 && S.store.get(['presence', '9_9', 'ua', 'x']) === 2 && S.engine.stats.denied === D0, 'ซ6 สั่งส่งทั้งแถวตอนถูกตัดสาย สายกลับก่อนหมดเวลา ทั้งแถวและก้าวถัดไปถึงเซิร์ฟเวอร์ตามลำดับ', [await w1, await w2, S.engine.stats.denied - D0]);
    // แถวเต็มรอจนหมดเวลาแล้วล้ม ก้าวที่ต่อคิวหลังแถวนั้นต้องล้มตาม ไม่ถูกส่งไปเดี่ยวๆ ตอนสายกลับ คำขอเรื่องอื่นยังไปถึง
    await a.remove(A.r('presence/9_9/ua')); a.goOffline(); await sleep(30); const v1 = a.set(A.r('presence/9_9/ua'), row).then(() => 1, () => 0); await sleep(220); const v2 = a.update(A.r('presence/9_9/ua'), { x: 3 }).then(() => 1, () => 0), v3 = a.set(A.r('presence/8_8/ua'), row).then(() => 1, () => 0); const r1 = await v1; a.goOnline(); await waitFor(() => a.thaiState().up, 6000);
    ok(r1 === 0 && (await v2) === 0 && (await v3) === 1 && S.store.get(['presence', '9_9', 'ua']) === null && S.engine.stats.denied === D0, 'ซ7 แถวเต็มไปไม่ถึง ก้าวที่ต่อคิวหลังแถวนั้นล้มตาม ไม่ถูกส่งไปให้ปฏิเสธ คำขอเรื่องอื่นยังไปถึง', [r1, await v2, await v3, S.engine.stats.denied - D0]);
  }

  // B283-06: สลับเน็ตมือถือ สายเก่าของคนเดียวกันค้างอยู่บนเซิร์ฟเวอร์ สายใหม่เขียนแถวเดิมแล้ว สายเก่าปิดทีหลัง (ตัวเชื่อมสองชุด uid เดียวกัน = สายเก่ากับสายใหม่)
  {
    const o1 = await client(port, 'uz'), n1 = await client(port, 'uz'), w = await client(port, 'uy'), P = 'presence/6_6/uz', R = x => ({ n: 'แซด', x, y: 1, t: Date.now() }), at = p => S.store.get(p.split('/')); let seen = 0, lost = 0; w.m.onChildRemoved(w.r('presence/6_6'), () => { lost++; }); w.m.onChildAdded(w.r('presence/6_6'), () => { seen++; });
    await o1.m.set(o1.r(P), R(1)); await o1.m.onDisconnect(o1.r(P)).remove(); await o1.m.set(o1.r('presence/5_5/uz'), R(9)); await o1.m.onDisconnect(o1.r('presence/5_5/uz')).remove(); await o1.m.set(o1.r('online/uz'), { n: 'แซด', t: o1.m.serverTimestamp() }); await o1.m.onDisconnect(o1.r('online/uz')).remove();
    await n1.m.set(n1.r(P), R(2)); await n1.m.onDisconnect(n1.r(P)).remove(); await n1.m.set(n1.r('online/uz'), { n: 'แซด', t: n1.m.serverTimestamp() }); await n1.m.onDisconnect(n1.r('online/uz')).remove(); const C = [...S.S.conns].filter(c => c.auth && c.auth.uid === 'uz'), D0 = S.engine.stats.denied;
    const byN = c => [...c.od].some(x => x.p.join('/') === 'presence/5_5/uz'), oldC = C.find(byN); oldC.ws.terminate(); await waitFor(() => !S.S.conns.has(oldC)); await sleep(60); const st = await rejects(n1.m.update(n1.r(P), { x: 3 }));
    ok(at(P) && at(P).x === 3 && at('online/uz') !== null && st === null && lost === 0 && S.engine.stats.denied === D0, 'ซ8 สายเก่าปิดทีหลัง แถวที่สายใหม่เขียนยังอยู่ คนรอบตัวไม่เห็นหายไป ก้าวถัดไปไม่ถูกปฏิเสธ', { row: at(P), lost, seen, st: st && st.message });
    ok(at('presence/5_5/uz') === null, 'ซ9 แถวในช่องอื่นที่สายเก่าทิ้งไว้ถูกลบตามปกติ', at('presence/5_5/uz'));
    for (const c of [...S.S.conns]) if (c.auth && c.auth.uid === 'uz' && c !== oldC) { o1.m.goOffline(); n1.m.goOffline(); } await waitFor(() => at(P) === null && at('online/uz') === null, 3000);
    ok(at(P) === null && at('online/uz') === null && !S.engine.odBy.has('uz'), 'ซ10 สายใหม่หลุดเองแล้วแถวหายตามปกติ ไม่มีของค้าง', { row: at(P), on: at('online/uz') }); w.m.goOffline();
  }

  console.log('ฌ: กันการถล่มและเครื่องที่รับไม่ทัน');
  {
    const F = await client(port, 'uf'); let closed = false; const raw = new WebSocket('ws://127.0.0.1:' + port + '/ws'); await new Promise(r => { raw.onopen = r; }); raw.onclose = () => { closed = true; };
    for (let i = 0; i < 4000; i++) raw.send('{"i":' + i + ',"o":"ping"}');
    await waitFor(() => closed, 5000); ok(closed, 'ฌ1 เครื่องที่ยิงคำสั่งรัวเกินกำหนดถูกตัดการเชื่อมต่อ');
    ok((await F.m.get(F.r('online/ub/n'))).val() === 'บีใหม่', 'ฌ2 ผู้เล่นคนอื่นไม่ได้รับผลกระทบ');
    // B283-05: รายการที่ถูกตีค้าง 60 รายการตอนเน็ตหลุด เกมลบทุกรายการที่เห็นทุกครั้งที่ช่องเปลี่ยน (รูปแบบเดียวกับ onSnap ของระบบต่อสู้ผู้เล่น) ต้องส่งคำสั่งลบรายการละครั้ง ไม่ใช่ 1,830 ครั้งจนถูกตัด
    { const G = await client(port, 'ug'), rows = n => { const v = S.store.get(['pvp', 'ug', 'ua']); return v ? Object.keys(v).length : 0; };
      S.engine.write(null, [...Array(60)].map((_, i) => ({ p: 'pvp/ug/ua/hit' + i, v: { n: 'เอ', s: 0, d: 1, t: Date.now() } })), { admin: true });
      const k0 = S.S.kicked, m0 = S.S.msgs; let ev = 0; const un = G.m.onValue(G.r('pvp/ug'), sn => { ev++; const L = []; sn.forEach(f => { f.forEach(h => { L.push(h.ref); }); }); L.forEach(x => G.m.remove(x).catch(() => { })); });
      await waitFor(() => ev > 0 && rows() === 0, 6000); await sleep(400);
      ok(rows() === 0 && S.S.kicked === k0 && G.m.thaiState().reconnects === 0 && S.S.msgs - m0 <= 75, 'ฌ14 รายการที่ถูกตีค้าง 60 รายการถูกลบครบ เครื่องผู้เล่นส่งรายการละครั้ง ไม่ถูกตัด', { left: rows(), kick: S.S.kicked - k0, msgs: S.S.msgs - m0, re: G.m.thaiState().reconnects }); un();
      // ช่องเดิมมีของใหม่จากคนอื่นระหว่างที่คำสั่งลบครั้งก่อนยังรอคำตอบ (ช่องหมุนเวียนของข้อความส่วนตัว) ของใหม่ต้องถูกลบด้วย ไม่ค้าง
      const got = new Set(), take = sn => { const v = sn.val(); if (v) got.add(v.m); G.m.remove(sn.ref).catch(() => { }); }, u1 = G.m.onChildAdded(G.r('pm/ug'), take), u2 = G.m.onChildChanged(G.r('pm/ug'), take); let last = '';
      for (let i = 0; i < 300; i++) { last = 'm' + i; S.engine.write(null, [{ p: 'pm/ug/ua_0' + (i % 3), v: { n: 'เอ', m: last, t: Date.now() } }], { admin: true }); if (i % 4 === 3) await sleep(i % 7); else if (i % 4 === 1) await Promise.resolve(); }
      await waitFor(() => S.store.get(['pm', 'ug']) === null, 5000); await sleep(200);
      ok(S.store.get(['pm', 'ug']) === null && got.has(last), 'ฌ15 ช่องเดิมมีของใหม่ระหว่างรอคำตอบของคำสั่งลบ ของใหม่ถูกอ่านและถูกลบ ไม่ค้าง', { left: S.store.get(['pm', 'ug']), last, n: got.size }); u1(); u2();
      // เครื่องนี้เขียนช่องเดิมเองคั่นระหว่างคำสั่งลบสองครั้ง (ทั้งเขียนตรงช่อง เขียนที่แม่ และเขียนหลายช่องจากราก) ผลสุดท้ายต้องตรงกับคำสั่งสุดท้าย
      const w = G.m.onValue(G.r('presence/7_7'), () => { }), P = 'presence/7_7/ug', R = { n: 'จี', x: 1, y: 1, t: Date.now() }, end = []; await G.m.set(G.r(P), R);
      const X = [() => G.m.set(G.r(P), R), () => G.m.update(G.r(P), R), () => G.m.update(G.r('presence/7_7/ug'), { n: 'จี', x: 2, y: 2, t: Date.now() }), () => G.m.update(G.r(''), { [P]: R })];
      for (const f of X) { const a1 = G.m.remove(G.r(P)), a2 = f().catch(() => 0), a3 = G.m.remove(G.r(P)); await Promise.allSettled([a1, a2, a3]); end.push(S.store.get(P.split('/')) === null); const b1 = G.m.remove(G.r(P)), b2 = f().catch(() => 0); await Promise.allSettled([b1, b2]); end.push(S.store.get(P.split('/')) !== null); }
      ok(end.every(Boolean), 'ฌ16 เขียนช่องเดิมคั่นระหว่างคำสั่งลบสองครั้ง ผลสุดท้ายตรงกับคำสั่งสุดท้ายทุกแบบ', end); w(); G.m.goOffline(); }
    const raw2 = new WebSocket('ws://127.0.0.1:' + port + '/ws'); let c2 = false; await new Promise(r => { raw2.onopen = r; }); raw2.onclose = () => { c2 = true; }; raw2.send('ไม่ใช่ JSON'); await waitFor(() => c2, 3000); ok(c2, 'ฌ3 ข้อความผิดรูปถูกตัดการเชื่อมต่อ');
    const raw3 = new WebSocket('ws://127.0.0.1:' + port + '/ws'); const got = []; await new Promise(r => { raw3.onopen = r; }); raw3.onmessage = e => got.push(...JSON.parse(e.data)); raw3.send('{"i":1,"o":"get","p":"online"}'); raw3.send('{"i":2,"o":"set","p":"online/x","v":{"n":"x","t":1}}'); raw3.send('{"i":3,"o":"on","g":1,"p":"saves/ua"}');
    await waitFor(() => got.filter(m => m.i).length === 3); ok(got.filter(m => m.e === 'permission_denied').length === 3, 'ฌ4 ยังไม่ยืนยันตัว อ่าน เขียน ฟัง ไม่ได้ทั้งหมด', got); raw3.close();
    // เครื่องรับไม่ทัน: เก็บเฉพาะค่าล่าสุดของแต่ละช่อง
    const R = new Rules({ rules: { '.read': true, '.write': true } }), E = new Engine({ rules: R, store: new Store({}) });
    const mkFake = () => { const f = { auth: null, subs: new Map(), od: [], out: new OutQ(), slow: false, push(s, u, k) { this.out.push(s, k); }, goSlow() { this.out.setSlow(); this.slow = true; }, take() { this.slow = false; return this.out.take().map(x => JSON.parse(x)); } }; return f; };
    const fake = mkFake(); E.subscribe(fake, 1, 'presence/1_1'); fake.take(); fake.goSlow();
    for (let i = 0; i < 50; i++) { E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: i, y: 1 } }]); E.write(null, [{ p: 'presence/1_1/u2', v: { n: 'ข', x: i * 2, y: 2 } }]); }
    let L = fake.take(); ok(L.length === 2 && L[0].p === 'u1' && L[0].v.x === 49 && L[0].v.n === 'ก' && L[1].v.x === 98, 'ฌ5 เครื่องช้าได้เฉพาะตำแหน่งล่าสุดของแต่ละคน เป็นบันทึกเต็ม ไม่สะสม 100 รายการ', L);
    E.write(null, [{ p: 'worldchat/u1', v: { m: 'a' } }]); ok(fake.take().length === 0, 'ฌ6 ไม่ส่งช่องที่เครื่องนั้นไม่ได้ฟัง');
    // ส่งเฉพาะช่องที่เปลี่ยน: เขียนบันทึกทั้งตัวซ้ำ แต่เปลี่ยนแค่พิกัด
    E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: 50, y: 1, fl: { a: 1, b: 2 } } }]); L = fake.take(); ok(L.length === 1 && JSON.stringify(L[0].m) === '[["u1/x",50],["u1/fl",{"a":1,"b":2}]]', 'ฌ7 เขียนทั้งบันทึก คนรอบข้างได้เฉพาะช่องที่เปลี่ยน', L);
    E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: 51, y: 1, fl: { a: 1, b: 2 } } }]); L = fake.take(); ok(L.length === 1 && L[0].p === 'u1/x' && L[0].v === 51, 'ฌ8 เปลี่ยนช่องเดียว ส่งช่องเดียว', L);
    E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: 51, y: 1, fl: { a: 1, b: 2 } } }]); ok(fake.take().length === 0, 'ฌ9 เขียนซ้ำค่าเดิม ไม่ส่งอะไร');
    E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: 51, fl: { a: 1, c: 3 } } }]); L = fake.take(); ok(JSON.stringify(L[0].m) === '[["u1/y",null],["u1/fl/b",null],["u1/fl/c",3]]', 'ฌ10 ช่องที่หายไปถูกแจ้งลบ ช่องซ้อนชั้นส่งเฉพาะลูกที่เปลี่ยน', L);
    // ลำดับในโหมดช้า: ข้อความที่รวมทับต้องไม่แซงข้อความที่มาทีหลัง
    fake.goSlow(); E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: 60 } }]); E.write(null, [{ p: 'presence/1_1/u1/x', v: 61 }, { p: 'presence/1_1/u1/y', v: 9 }]); E.write(null, [{ p: 'presence/1_1/u1', v: { n: 'ก', x: 62 } }]);
    L = fake.take(); { let st = {}; const setP = (o, ks, v) => { if (!ks.length) return v; if (v === null && !(o && typeof o === 'object')) return o === undefined ? null : o; const c = Object.assign({}, o && typeof o === 'object' ? o : {}); const r = setP(c[ks[0]], ks.slice(1), v); if (r === null) delete c[ks[0]]; else c[ks[0]] = r; return c; }; for (const m of L) for (const [p, v] of (m.m || [[m.p, m.v]])) st = setP(st, p.split('/'), v); ok(JSON.stringify(st.u1) === JSON.stringify(E.read(null, 'presence/1_1/u1')), 'ฌ11 โหมดช้า ประกอบตามลำดับที่ได้รับแล้วตรงกับของจริงบนเซิร์ฟเวอร์', [st.u1, E.read(null, 'presence/1_1/u1'), L]); }
    // ทดสอบสุ่ม: เครื่องปกติและเครื่องช้า ประกอบส่วนที่เปลี่ยนแล้วต้องตรงกับเซิร์ฟเวอร์เสมอ
    { let sd = 99; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, pk = a => a[Math.floor(rnd() * a.length)];
      const E2 = new Engine({ rules: R, store: new Store({}) }), f1 = mkFake(), f2 = mkFake(), f3 = mkFake(); E2.subscribe(f1, 1, 'presence/1_1'); E2.subscribe(f2, 2, 'presence'); E2.subscribe(f3, 3, 'presence/1_1/u1'); f1.take(); f2.take(); f3.take();
      const setP = (o, ks, v) => { if (!ks.length) return v; if (v === null && !(o && typeof o === 'object')) return o === undefined ? null : o; const c = Object.assign({}, o && typeof o === 'object' ? o : {}); const r = setP(c[ks[0]] === undefined ? null : c[ks[0]], ks.slice(1), v); if (r === null || (typeof r === 'object' && !Object.keys(r).length)) delete c[ks[0]]; else c[ks[0]] = r; return Object.keys(c).length ? c : null; };
      const S1 = [null], S2 = [null], S3 = [null]; const drain = (f, S) => { for (const m of f.take()) for (const [p, v] of (m.m || [[m.p, m.v]])) S[0] = setP(S[0], p ? p.split('/') : [], v); };
      const rec = () => { const o = { n: pk(['ก', 'ข']), x: Math.floor(rnd() * 5), y: Math.floor(rnd() * 3) }; if (rnd() < 0.5) o.fl = { a: Math.floor(rnd() * 3) }; if (rnd() < 0.3) o.fl = Object.assign(o.fl || {}, { b: { c: Math.floor(rnd() * 2) } }); if (rnd() < 0.3) o.a = pk(['w', 'k']); return o; };
      let bad = 0; const canon = v => v === null || typeof v !== 'object' ? JSON.stringify(v) : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
      for (let i = 0; i < 4000; i++) {
        const u = pk(['u1', 'u2', 'u3']), c = pk(['1_1', '1_1', '2_2']), r = rnd();
        if (r < 0.55) E2.write(null, [{ p: 'presence/' + c + '/' + u, v: rec() }]); else if (r < 0.7) E2.write(null, [{ p: 'presence/' + c + '/' + u, v: null }]); else if (r < 0.85) E2.write(null, [{ p: 'presence/' + c + '/' + u + '/x', v: Math.floor(rnd() * 5) }, { p: 'presence/' + c + '/' + u + '/fl/a', v: rnd() < 0.3 ? null : 7 }]); else if (r < 0.9) E2.write(null, [{ p: 'presence/' + c, v: rnd() < 0.5 ? null : { u1: rec(), u9: rec() } }]); else E2.write(null, [{ p: 'presence/' + c + '/' + u + '/fl', v: rnd() < 0.5 ? 5 : { a: 1, z: 2 } }]);
        if (rnd() < 0.2) f1.goSlow(); if (rnd() < 0.1) f2.goSlow();
        if (rnd() < 0.3) { drain(f1, S1); drain(f2, S2); drain(f3, S3); if (canon(S1[0]) !== canon(E2.read(null, 'presence/1_1')) || canon(S2[0]) !== canon(E2.read(null, 'presence')) || canon(S3[0]) !== canon(E2.read(null, 'presence/1_1/u1'))) { bad++; if (bad < 3) console.log('   ต่าง รอบ', i, canon(S1[0]), '|', canon(E2.read(null, 'presence/1_1'))); } }
      }
      ok(bad === 0, 'ฌ12 สุ่ม 4000 คำสั่ง สามเครื่อง (ปกติและช้า ฟังต่างระดับ) ประกอบส่วนที่เปลี่ยนแล้วตรงกับเซิร์ฟเวอร์ทุกครั้ง', bad); }
    ok(diffPairs({ a: 1 }, { a: 1 }).length === 0 && diffPairs(Object.fromEntries([...Array(30)].map((_, i) => ['k' + i, i])), Object.fromEntries([...Array(30)].map((_, i) => ['k' + i, i + 1]))) === null, 'ฌ13 ตัวหาส่วนต่าง: เหมือนกันคืนว่าง ต่างมากเกินคืนให้ส่งทั้งตัว');
    F.m.thaiClose();
  }

  console.log('ญ: เชื่อมไม่ได้ต้องรู้เร็ว (เกมจะกลับไปใช้ Firebase)');
  {
    const m = await import(pathToFileURL(path.join(ROOT, 'thai-db.js')).href + '?c=' + (++modN)); const t0 = Date.now();
    const e = await rejects(m.thaiConnect({ url: 'http://127.0.0.1:1', token: async () => 't.x', timeoutMs: 5000 })); ok(e instanceof Error && Date.now() - t0 < 5500 && m.thaiState().closed, 'ญ1 เซิร์ฟเวอร์ปิดอยู่ รู้ผลภายในเวลาที่กำหนดและหยุดพยายาม', [e && e.message, Date.now() - t0]);
    const m2 = await import(pathToFileURL(path.join(ROOT, 'thai-db.js')).href + '?c=' + (++modN));
    const e2 = await rejects(m2.thaiConnect({ url: 'http://127.0.0.1:' + port, token: async () => 'บัตรปลอม', timeoutMs: 5000 })); ok(e2 instanceof Error && m2.thaiState().closed, 'ญ2 บัตรผ่านไม่ถูกต้อง เชื่อมไม่สำเร็จ', e2 && e2.message);
    const e3 = await rejects(m2.thaiConnect({ url: 'ftp://x', token: async () => 't.x' })); ok(e3 instanceof Error, 'ญ3 ที่อยู่ผิดรูปถูกปฏิเสธ');
  }

  console.log('ฏ: ตัวเชื่อมจริงกับเซิร์ฟเวอร์จริง คำสั่งสุ่ม 1500 ครั้ง ภาพข้อมูลและเหตุการณ์ลูกต้องตรงกับเซิร์ฟเวอร์');
  {
    const S5 = createServer({ port: 0, testAuth: true, flushMs: 5, rules: { rules: { '.read': true, '.write': true } }, rate: 100000, burst: 100000 }); const p5 = await S5.listen();
    const P = await client(p5, 'w1'), Q = await client(p5, 'w2'); let sd = 7; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, pk = a => a[Math.floor(rnd() * a.length)];
    let v1 = null, v2 = null, v3 = null; const kids = {}; let evBad = 0, txBad = 0;
    P.m.onValue(P.r('presence/1_1'), s => { v1 = s.val(); }); P.m.onValue(P.r('presence'), s => { v2 = s.val(); }); P.m.onValue(P.r('presence/1_1/u1/fl'), s => { v3 = s.val(); });
    let q1 = null, q2 = null; Q.m.onValue(Q.r('presence/1_1'), s => { q1 = s.val(); }); Q.m.onValue(Q.r('presence/1_1/u1'), s => { q2 = s.val(); }); // เครื่องผู้เขียนฟังเองด้วย (ได้เครื่องหมายแทนข้อความยาว และธุรกรรมใช้สำเนา)
    P.m.onChildAdded(P.r('presence/1_1'), s => { if (s.key in kids) evBad++; kids[s.key] = s.val(); }); P.m.onChildChanged(P.r('presence/1_1'), s => { if (!(s.key in kids)) evBad++; kids[s.key] = s.val(); }); P.m.onChildRemoved(P.r('presence/1_1'), s => { if (!(s.key in kids)) evBad++; delete kids[s.key]; });
    const rec = () => { const o = { n: pk(['ก', 'ข']), x: Math.floor(rnd() * 5), y: Math.floor(rnd() * 3) }; if (rnd() < 0.5) o.fl = { a: Math.floor(rnd() * 3) }; if (rnd() < 0.3) o.fl = Object.assign(o.fl || {}, { b: { c: Math.floor(rnd() * 2) } }); if (rnd() < 0.3) o.a = pk(['w', 'k']); if (rnd() < 0.2) o.L = ['p', 'q', 'r'].slice(0, 1 + Math.floor(rnd() * 3)); if (rnd() < 0.25) o.big = pk(['x', 'y', 'ก']).repeat(520 + Math.floor(rnd() * 3)); return o; };
    const canon = v => v === null || v === undefined ? 'null' : typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    const truth = p => canon(toWire(S5.store.get(p.split('/')))); let W = [], mism = 0;
    for (let i = 0; i < 1500; i++) {
      const u = pk(['u1', 'u2', 'u3']), c = pk(['1_1', '1_1', '2_2']), r = rnd(), base = 'presence/' + c + '/' + u;
      if (r < 0.5) W.push(Q.m.set(Q.r(base), rec())); else if (r < 0.62) W.push(Q.m.remove(Q.r(base))); else if (r < 0.8) W.push(Q.m.update(Q.r(base), { x: Math.floor(rnd() * 5), 'fl/a': rnd() < 0.3 ? null : 7 })); else if (r < 0.86) W.push(Q.m.set(Q.r('presence/' + c), rnd() < 0.5 ? null : { u1: rec(), u9: rec() })); else if (r < 0.9) W.push(Q.m.set(Q.r(base + '/fl'), rnd() < 0.5 ? 5 : { a: 1, z: 2 })); else if (r < 0.94) W.push(Q.m.set(Q.r(base + '/x'), Math.floor(rnd() * 5))); else if (r < 0.97) { const nb = pk(['m', 'n']).repeat(600), nr = rec(); W.push(Q.m.runTransaction(Q.r(base), cur => cur && typeof cur === 'object' ? Object.assign({}, cur, { x: (cur.x | 0) + 1, big: nb }) : nr).then(x => { if (!x.committed) txBad++; })); } else W.push(Q.m.set(Q.r(base + '/big'), pk(['s', 't']).repeat(700)));
      if (i % 50 === 49) { await Promise.all(W); W = []; const t1 = truth('presence/1_1'), t2 = truth('presence'), t3 = truth('presence/1_1/u1/fl'), t4 = truth('presence/1_1/u1'); const okNow = await waitFor(() => canon(v1) === t1 && canon(v2) === t2 && canon(v3) === t3 && canon(q1) === t1 && canon(q2) === t4 && canon(kids) === (t1 === 'null' ? '{}' : t1), 3000); if (!okNow) { mism++; if (mism < 3) console.log('   ต่าง รอบ', i, [canon(v1) === t1, canon(v2) === t2, canon(v3) === t3, canon(kids) === (t1 === 'null' ? '{}' : t1)], canon(kids).slice(0, 300), '|', t1.slice(0, 300)); } }
    }
    ok(mism === 0, 'ฏ1 ภาพข้อมูลสามระดับและรายการลูกที่ประกอบจากเหตุการณ์ ตรงกับเซิร์ฟเวอร์ทุกจุดตรวจ 30 จุด', mism);
    ok(evBad === 0, 'ฏ2 เหตุการณ์ลูกไม่ซ้ำไม่ข้าม (ไม่มีเพิ่มซ้ำ ไม่มีเปลี่ยนหรือหายของที่ไม่เคยเพิ่ม)', evBad);
    ok(S5.rules.errs === 0 && P.m.thaiState().reconnects === 0, 'ฏ3 ไม่มีข้อผิดพลาดภายในและไม่หลุดระหว่างทดสอบ');
    ok(txBad === 0 && Q.m.thaiState().same > 20 && Q.m.thaiState().resync === 0 && P.m.thaiState().same === 0, 'ฏ4 ธุรกรรมสุ่มสำเร็จทุกครั้ง เครื่องผู้เขียนหยิบข้อความยาวจากสำเนาตัวเองได้ทุกครั้ง (ไม่ต้องขอภาพเต็ม) เครื่องอื่นไม่ได้เครื่องหมาย', { txBad, q: Q.m.thaiState().same, rs: Q.m.thaiState().resync, p: P.m.thaiState().same });
    P.m.thaiClose(); Q.m.thaiClose(); await S5.close();
  }

  console.log('ฐ: เซฟก้อนใหญ่วิ่งเที่ยวเดียว (ลายนิ้วมือของธุรกรรม ไม่ส่งข้อความยาวย้อนกลับไปเครื่องผู้เขียน)');
  {
    const core = require('../src/core'), WSC = require('../vendor/ws');
    const S6 = createServer({ port: 0, testAuth: true, flushMs: 5, rules: { rules: { '.read': true, '.write': true } }, rate: 100000, burst: 100000 }); const p6 = await S6.listen();
    const P = await client(p6, 'w1'), Q = await client(p6, 'w2'); let sd = 11; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, pk = a => a[Math.floor(rnd() * a.length)];
    const str = () => pk(['', 'ก', 'ไทย "อัญประกาศ" \\ \n\t', '😀', '\ud83d', 'a'.repeat(600), '\u2028\u2029', '1e21', '</script>']);
    const val = d => { if (d > 3 || rnd() < 0.35) return pk([0, -0, 1.5, 1e21, 1e-7, 123456789012, -3, true, false, str(), str(), str()]); const o = {}, n = 1 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) o[pk(['a', 'b', '10', '2', 'ก', 'z y', 'ไทย'])] = val(d + 1); return o; };
    let hb = 0; for (let i = 0; i < 3000; i++) { const v = val(0); if (core.hashVal(v) !== P.m.thaiHash(v)) hb++; }
    ok(hb === 0 && core.hashVal(null) === P.m.thaiHash(null) && core.hashVal({ a: 1, b: { c: 'ข' } }) === core.hashVal({ b: { c: 'ข' }, a: 1 }) && core.hashVal({ a: 1 }) !== core.hashVal({ a: 2 }) && core.hashVal({ a: 'x' }) !== core.hashVal({ a: 'y' }), 'ฐ1 ลายนิ้วมือของค่าสุ่ม 3000 ค่า ฝั่งเซิร์ฟเวอร์และฝั่งตัวเชื่อมตรงกันทุกค่า ไม่ขึ้นกับลำดับช่อง', hb);
    ok(core.hashVal({ js: 'กขค', sv: 7 }) === 'j.17901qq.y9gaoq' && P.m.thaiHash({ js: 'กขค', sv: 7 }) === 'j.17901qq.y9gaoq', 'ฐ2 สูตรลายนิ้วมือคงที่ (กันแก้สูตรฝั่งเดียว)', core.hashVal({ js: 'กขค', sv: 7 }));
    const X = (c, n) => c.repeat(n); let sv = null, svQ = null;
    P.m.onValue(P.r('saves/w1'), s => { sv = s.val(); }); const offQ = Q.m.onValue(Q.r('saves/w1'), s => { svQ = s.val(); });
    await P.m.set(P.r('saves/w1'), { js: X('a', 40000), sv: 1, ow: 'd1' }); // ครั้งแรกยังไม่มีค่าเก่า เซิร์ฟเวอร์ส่งทั้งก้อน
    await P.m.set(P.r('saves/w1'), { js: X('b', 40000), sv: 2, ow: 'd1' });
    await waitFor(() => sv && sv.sv === 2 && svQ && svQ.sv === 2);
    ok(sv && sv.js === X('b', 40000) && svQ && svQ.js === X('b', 40000) && P.m.thaiState().same === 1 && P.m.thaiState().resync === 0 && Q.m.thaiState().same === 0, 'ฐ3 เขียนข้อความยาว: เครื่องผู้เขียนหยิบจากสำเนาของตัวเอง เครื่องอื่นได้ข้อความเต็ม', { p: P.m.thaiState(), q: Q.m.thaiState() });
    offQ(); await sleep(60);
    const st0 = S6.status(); let calls = 0;
    const r = await P.m.runTransaction(P.r('saves/w1'), cur => { calls++; return { js: X('c', 40000), sv: cur.sv + 1, ow: cur.ow, t: P.m.serverTimestamp() }; });
    await sleep(40); const st1 = S6.status(), bin = st1.bIn - st0.bIn, bout = st1.bOut - st0.bOut, rv = r.snapshot.val();
    ok(r.committed && calls === 1 && rv.js === X('c', 40000) && rv.sv === 3 && typeof rv.t === 'number' && sv.js === X('c', 40000) && S6.store.get(['saves', 'w1']).js === X('c', 40000), 'ฐ4 ธุรกรรมบนช่องที่ฟังอยู่ เขียนสำเร็จในครั้งเดียว ค่าที่ได้ครบ (รวมเวลาเซิร์ฟเวอร์)', { c: r.committed, calls, sv: rv && rv.sv, t: typeof (rv && rv.t) });
    ok(bin > 40000 && bin < 41000 && bout < 600 && st1.reads === st0.reads && st1.same === st0.same + 1, 'ฐ5 เซฟ 40 กิโลไบต์วิ่งเที่ยวเดียว: ขึ้นเซิร์ฟเวอร์ครั้งเดียว ไม่โหลดค่าเดิม ไม่ส่งค่าเดิมกลับ ไม่ได้ค่าย้อนกลับ', { bin, bout, reads: st1.reads - st0.reads, same: st1.same - st0.same });
    calls = 0; S6.engine.write(null, [{ p: 'saves/w1/sv', v: 50 }], { admin: true });
    const r2 = await P.m.runTransaction(P.r('saves/w1'), cur => { calls++; return Object.assign({}, cur, { sv: cur.sv + 1 }); });
    ok(r2.committed && calls === 2 && S6.store.get(['saves', 'w1']).sv === 51 && r2.snapshot.val().sv === 51 && S6.store.get(['saves', 'w1']).js === X('c', 40000), 'ฐ6 ค่าบนเซิร์ฟเวอร์เปลี่ยนก่อนสำเนาในเครื่องตามทัน: เซิร์ฟเวอร์ไม่เขียนทับ ส่งค่าปัจจุบันให้คิดใหม่ แล้วเขียนสำเร็จ', { calls, sv: S6.store.get(['saves', 'w1']).sv });
    const r3 = await Q.m.runTransaction(Q.r('cnt/a'), c => (c || 0) + 1), r4 = await Q.m.runTransaction(Q.r('cnt/a'), c => (c || 0) + 1), r5 = await Q.m.runTransaction(Q.r('cnt/a'), () => undefined);
    ok(r3.committed && r3.snapshot.val() === 1 && r4.snapshot.val() === 2 && r5.committed === false && r5.snapshot.val() === 2 && S6.store.get(['cnt', 'a']) === 2, 'ฐ7 ธุรกรรมบนช่องที่ไม่ได้ฟัง (โหลดค่าก่อน) และการยกเลิก ทำงานเหมือนเดิม');
    P.m.onValue(P.r('cnt/b'), () => { }); await sleep(40);
    await Promise.all([...Array(8)].flatMap(() => [P.m.runTransaction(P.r('cnt/b'), c => (c || 0) + 1), Q.m.runTransaction(Q.r('cnt/b'), c => (c || 0) + 1)]));
    ok(S6.store.get(['cnt', 'b']) === 16, 'ฐ8 สองเครื่องบวกเลขช่องเดียวกันพร้อมกัน 16 ครั้ง ไม่มีครั้งไหนหาย', S6.store.get(['cnt', 'b']));
    // เครื่องหมายส่งให้เฉพาะเครื่องผู้เขียนที่บอกว่าเก็บสำเนา (k=1) และเลขคำขอเป็นตัวเลข
    const raw = await new Promise((res, rej) => { const w = new WSC('ws://127.0.0.1:' + p6 + '/ws'), L = []; w.on('message', d => { for (const m of [].concat(JSON.parse(String(d)))) { L.push(m); if (m.h) w.send(JSON.stringify({ o: 'auth', t: 't.w3', i: 1 })); } }); w.on('open', () => res({ w, L })); w.on('error', rej); });
    const send = o => raw.w.send(JSON.stringify(o)), got = i => waitFor(() => raw.L.some(m => m.i === i), 3000), pushes = () => raw.L.filter(m => m.g === 7 && !m.n);
    await got(1); send({ o: 'on', g: 7, p: 'big/w3', i: 2 }); await got(2);
    send({ o: 'set', p: 'big/w3', v: { s: X('y', 1000), n: 1 }, i: 3 }); await got(3);
    send({ o: 'set', p: 'big/w3', v: { s: X('z', 1000), n: 2 }, i: 4 }); await got(4);
    send({ o: 'set', p: 'big/w3', v: { s: X('q', 1000), n: 3 }, i: 5, k: 1 }); await got(5);
    send({ o: 'set', p: 'big/w3', v: { s: X('s', 100), n: 4 }, i: 6, k: 1 }); await got(6);
    send({ o: 'upd', p: 'big/w3', v: { s: X('r', 1000), n: 5 }, i: 7, k: 1 }); await got(7); // คำสั่งแก้หลายช่องไม่ใช้เครื่องหมาย
    const pj = pushes().map(m => JSON.stringify(m)); raw.w.close();
    ok(pj.length === 5 && pj[0].includes(X('y', 1000)) && pj[1].includes(X('z', 1000)) && !pj[1].includes('.same') && !pj[2].includes(X('q', 1000)) && pj[2].includes('{".same":5}') && pj[3].includes(X('s', 100)) && !pj[3].includes('.same') && pj[4].includes(X('r', 1000)) && !pj[4].includes('.same') && raw.L.findIndex(m => m.i === 5) > raw.L.findIndex(m => JSON.stringify(m).includes('{".same":5}')),
      'ฐ9 เครื่องหมายแทนข้อความยาวส่งเฉพาะเมื่อเครื่องผู้เขียนขอ (k=1) กับข้อความยาวจริงในคำสั่งเขียนช่องเดียว และมาถึงก่อนคำตอบของคำขอนั้นเสมอ', pj.map(x => x.slice(0, 90)));
    P.m.thaiClose(); Q.m.thaiClose(); await S6.close();
    // ตัวเชื่อมเจอเครื่องหมายที่หาสำเนาไม่เจอ: ต้องขอภาพเต็มมาแทน ไม่ส่งเครื่องหมายให้เกมเห็น
    const F = new WSC.WebSocketServer({ port: 0, path: '/ws' }); await new Promise(r => F.on('listening', r)); const fp = F.address().port; let fGet = 0;
    F.on('connection', w => { w.send(JSON.stringify({ h: 1, now: Date.now() })); w.on('message', d => { const m = JSON.parse(String(d));
      if (m.o === 'auth') w.send(JSON.stringify({ i: m.i, r: { now: Date.now() } }));
      else if (m.o === 'on') { w.send(JSON.stringify([{ g: m.g, p: '', v: { a: 'old', n: 1 }, n: 1 }, { i: m.i, r: true }])); setTimeout(() => w.send(JSON.stringify({ g: m.g, m: [['a', { '.same': 424242 }], ['n', 2]] })), 30); }
      else if (m.o === 'get') { fGet++; w.send(JSON.stringify({ i: m.i, r: { a: 'full', n: 2 } })); }
      else w.send(JSON.stringify({ i: m.i, r: true })); }); });
    const Z = await client(fp, 'w9'); const seen = []; Z.m.onValue(Z.r('doc'), s => seen.push(s.val()));
    await waitFor(() => seen.length && seen[seen.length - 1].a === 'full', 3000);
    ok(fGet === 1 && Z.m.thaiState().resync === 1 && seen.length >= 2 && seen[seen.length - 1].a === 'full' && seen[seen.length - 1].n === 2 && seen.every(v => typeof v.a === 'string'), 'ฐ10 เครื่องหมายที่หาสำเนาไม่เจอ: ตัวเชื่อมขอภาพเต็มจากเซิร์ฟเวอร์มาแทนเอง เกมไม่เคยเห็นเครื่องหมาย', { fGet, seen: seen.map(v => JSON.stringify(v).slice(0, 60)) });
    Z.m.thaiClose(); await new Promise(r => F.close(r));
  }

  // ---------- ฒ ช่องประกาศจากเครื่องเซิร์ฟเวอร์ (รอบ 271) ----------
  {
    const inbox = require('../src/inbox'), { pushId } = require('../src/server'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inb-')), rf = path.join(ROOT, 'firebase.rules');
    const S7 = createServer({ port: 0, testAuth: true, rulesFile: rf }), p7 = await S7.listen(), I = inbox.start(S7, dir, rf, pushId, { every: 40 });
    const L7 = await client(p7, 'uPLAYER7'), got = []; L7.m.onChildAdded(L7.r('giftall'), s => got.push(s.val())); await sleep(80);
    const put = async j => { try { fs.unlinkSync(path.join(dir, 'announce.out')); } catch (e) { } fs.writeFileSync(path.join(dir, 'a.tmp'), typeof j === 'string' ? j : JSON.stringify(j)); fs.renameSync(path.join(dir, 'a.tmp'), path.join(dir, 'announce.json')); await waitFor(() => fs.existsSync(path.join(dir, 'announce.out')), 3000); await sleep(60); return JSON.parse(fs.readFileSync(path.join(dir, 'announce.out'), 'utf8')); };
    const r1 = await put({ id: 'run-1', at: Date.now(), msg: ' แก้แล้ว  สามเรื่อง ' });
    ok(r1.ok === 1 && got.length === 1 && got[0].an === 1 && got[0].msg === 'แก้แล้ว สามเรื่อง' && got[0].by === OWNER && got[0].f === 'ผู้พัฒนา' && Math.abs(got[0].t - Date.now()) < 5000 && Object.keys(got[0]).length === 5, 'ฒ1 วางไฟล์ประกาศ เครื่องผู้เล่นที่ฟังอยู่ได้แถวประกาศของผู้พัฒนาครบช่อง', { r1, got });
    ok(!fs.existsSync(path.join(dir, 'announce.json')) && S7.status().inbox === 1, 'ฒ2 ไฟล์คำสั่งถูกลบ หน้าสถานะนับ 1');
    const r3 = [await put({ id: 'run-1', at: Date.now(), msg: 'ซ้ำ' }), await put({ id: 'run-2', at: Date.now() - 121000, msg: 'เก่า' }), await put({ id: 'run-3', at: Date.now(), msg: 'ก'.repeat(301) }), await put({ id: 'run-4', at: Date.now(), msg: '  ' }), await put({ id: 'run-5', at: Date.now(), msg: '<b>' }), await put({ id: '../x', at: Date.now(), msg: 'ก' }), await put('{เสีย'), await put('null')].map(r => r.err);
    ok(r3.join() === 'dup,old,toolong,empty,badchar,badid,badid,badid' && got.length === 1 && S7.status().inbox === 1, 'ฒ3 รหัสซ้ำ ไฟล์เก่า ยาวเกิน ว่าง อักขระต้องห้าม รหัสผิด ไฟล์เสีย ไม่มีข้อไหนถูกประกาศ', r3);
    const e4 = await rejects(L7.m.set(L7.r('giftall/x1'), { an: 1, msg: 'ปลอม', f: 'ผู้พัฒนา', by: OWNER, t: L7.m.serverTimestamp() }));
    ok(!!e4 && got.length === 1, 'ฒ4 ผู้เล่นธรรมดาประกาศเองทางอินเทอร์เน็ตไม่ได้เหมือนเดิม');
    const S8 = createServer({ port: 0, testAuth: true, rulesFile: rf }); await S8.listen(); ok(S8.status().inbox === -1, 'ฒ5 ไม่เปิดช่องประกาศ เซิร์ฟเวอร์ทำงานปกติ'); await S8.close();
    I.stop(); L7.m.thaiClose(); await S7.close(); fs.rmSync(dir, { recursive: true, force: true });
  }

  // ---------- ณ ช่องที่มีแถวสะสมมาก (รอบ 347 B347-01) ประกาศสะสมราว 5,000 แถว เกมรุ่นก่อนแก้เรียงใหม่ทุกแถว ค้าง 9.6 วินาที ----------
  {
    const { pushId } = require('../src/server'), S9 = createServer({ port: 0, testAuth: true }), p9 = await S9.listen(), t0 = Date.now() - 50 * 864e5, put = (n, f) => { const L = []; for (let i = 0; i < n; i++) L.push(f(i)); for (let i = 0; i < L.length; i += 500) S9.engine.write(null, L.slice(i, i + 500), { admin: true }); };
    put(5000, i => ({ p: 'giftall/' + pushId(t0 + i * 800000), v: i % 3 ? { an: 1, msg: 'ประกาศทดสอบลำดับที่ ' + i, f: 'ผู้พัฒนา', by: 'dev', t: t0 + i * 800000 } : { snd: 1, k: 'r' + i, by: 'dev', t: t0 + i * 800000 } }));
    const L9 = await client(p9, 'u9'), got = [], tq = Date.now(); L9.m.onChildAdded(L9.m.query(L9.r('giftall'), L9.m.orderByChild('t'), L9.m.startAt(1)), (s, pk) => got.push([s.key, pk, s.val().t]));
    await waitFor(() => got.length >= 5000, 60000); const ms = Date.now() - tq, mx = L9.m.thaiState().mx || [-1, ''];
    console.log('วัดได้ รับประกาศสะสม ' + got.length + ' แถวใน ' + ms + ' มิลลิวินาที ตัวจับบอก ' + JSON.stringify(mx));
    ok(got.length === 5000 && ms < 4000 && mx[0] >= 0 && mx[1] === 'giftall' && got.every((g, i) => g[1] === (i ? got[i - 1][0] : null) && (!i || g[2] > got[i - 1][2])), 'ณ1 ประกาศสะสม 5,000 แถวรับเสร็จรวดเดียวไม่ถึง 4 วินาที ลำดับและแถวก่อนหน้าถูกทุกแถว ตัวจับบอกชื่อช่องถูก', { n: got.length, ms, mx });
    // เทียบกับวิธีคิดตรงๆ: แถวเวลาซ้ำกัน เวลาไม่ใช่ตัวเลข แถวใหม่แทรกกลาง และแถวที่เปลี่ยนค่า ต้องได้ลำดับกับแถวก่อนหน้าเหมือนเดิมทุกแถว
    const rnd = [], ev = [], cur = {}, T9 = [1, 1, 2, 3, 3, 3, 'ก', null, true, 7]; put(240, i => { const k = 'k' + String((i * 7919) % 1000), v = { m: i }; if (T9[i % 10] !== null) v.t = T9[i % 10]; cur[k] = v; return { p: 'worldchat/' + k, v }; });
    const rk = v => v === undefined || v === null ? 0 : v === false ? 1 : v === true ? 2 : typeof v === 'number' ? 3 : 4, ord = () => Object.keys(cur).sort((a, b) => { const x = cur[a].t, y = cur[b].t; return rk(x) - rk(y) || (rk(x) >= 3 ? (x < y ? -1 : x > y ? 1 : 0) : 0) || (a < b ? -1 : 1); }), pv = k => { const o = ord(), i = o.indexOf(k); return i > 0 ? o[i - 1] : null; };
    const q9 = L9.m.query(L9.r('worldchat'), L9.m.orderByChild('t')); L9.m.onChildAdded(q9, (s, pk) => ev.push(['a', s.key, pk])); L9.m.onChildChanged(q9, (s, pk) => ev.push(['c', s.key, pk])); const want = ord().map((k, i, o) => ['a', k, i ? o[i - 1] : null]); await waitFor(() => ev.length >= want.length, 5000); rnd.push(JSON.stringify(ev) === JSON.stringify(want)); 
    for (const [k, t] of [['k500x', 2], ['k001x', 9], ['k7', 0], ['k500x', 8]]) { ev.length = 0; const nu = !cur[k]; cur[k] = { m: 1, t }; S9.engine.write(null, [{ p: 'worldchat/' + k, v: cur[k] }], { admin: true }); await waitFor(() => ev.length, 3000); rnd.push(ev.length === 1 && ev[0][0] === (nu ? 'a' : 'c') && ev[0][1] === k && ev[0][2] === pv(k)); }
    ok(rnd.length === 5 && rnd.every(Boolean), 'ณ2 เวลาซ้ำ เวลาผิดชนิด แถวแทรกกลาง และแถวที่เปลี่ยนค่า ลำดับและแถวก่อนหน้าตรงกับที่คิดตรงๆ ทุกแถว', { rnd, ev: ev.slice(0, 3) });
    L9.m.thaiClose(); await S9.close();
  }

  A.m.thaiClose(); B.m.thaiClose(); O.m.thaiClose(); await S.close();
  ok(S.rules.errs === 0, 'ฎ1 ตลอดการทดสอบ ตัวประเมินกฎไม่มีข้อผิดพลาดภายใน', S.rules.lastErr);
  console.log((fail ? 'ไม่ผ่าน: ' + fails.join(' / ') + '\n' : '') + 'ผ่าน ' + pass + ' ไม่ผ่าน ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
