'use strict';
// ชุดทดสอบตัวย้ายข้อมูล (รอบ 267 ขั้นที่ 3 ส่วนที่ 1): สร้างโฟลเดอร์สำรองจำลองรูปเดียวกับที่ tools/backup.sh ทำ ย้ายเข้าไฟล์ฐานข้อมูลใหม่ แล้วเทียบทุกค่า
// และเปิดไฟล์ที่ย้ายแล้วด้วยโปรแกรมเซิร์ฟเวอร์ตัวจริง ต่อด้วยตัวเชื่อม thai-db.js ตัวจริง (ตัวเดียวกับที่เกมใช้) ภายใต้กฎฐานข้อมูลจริง
// รัน: node --no-warnings server/test/t_mig267.js   ต้องขึ้นว่า ผ่าน N ไม่ผ่าน 0
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const { pathToFileURL } = require('url');
const { importDir, listSource, report, MigError } = require('../src/migrate');
const { createServer, DEFAULT_MEM } = require('../src/server');
const { SqlStore } = require('../src/store');
const { normVal, deepEq } = require('../src/core');

const ROOT = path.join(__dirname, '..', '..'), CLI = path.join(ROOT, 'server', 'src', 'migrate.js');
let pass = 0, fail = 0; const fails = [];
const ok = (c, name, extra) => { if (c) pass++; else { fail++; fails.push(name); console.log('  FAIL ' + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra).slice(0, 400) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (f, ms) => { const t = Date.now(); for (; ;) { let v; try { v = await f(); } catch (e) { v = false; } if (v) return v; if (Date.now() - t > (ms || 4000)) return false; await sleep(15); } };
const rejects = async p => { try { await p; return null; } catch (e) { return e; } };
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'mig267-')); let dn = 0;
// สร้างโฟลเดอร์ต้นทาง: ค่าที่เป็นข้อความคือเนื้อไฟล์ดิบ ค่าอื่นถูกแปลงเป็น JSON
const mkSrc = files => { const d = path.join(base, 's' + (++dn)); fs.mkdirSync(d); for (const k of Object.keys(files)) { const f = path.join(d, k); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof files[k] === 'string' ? files[k] : JSON.stringify(files[k])); } return d; };
const newDb = () => path.join(base, 'd' + (++dn) + '.db');
const readAll = db => { if (!fs.existsSync(db)) return { v: null, n: -1 }; const q = new SqlStore(db); const v = q.get([]), n = q.count(); q.close(); return { v, n }; };
const N = v => normVal(v, 0, null, 0);
const gone = db => !fs.existsSync(db) && !fs.existsSync(db + '.part') && !fs.existsSync(db + '.part-wal') && !fs.existsSync(db + '-wal');
const thrown = f => { try { f(); return null; } catch (e) { return e; } };
const cli = args => { const r = cp.spawnSync(process.execPath, ['--no-warnings', CLI].concat(args), { encoding: 'utf8', timeout: 60000 }); return { st: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
// หนึ่งหมวดล้มกลางทาง นับเป็นไม่ผ่านหนึ่งข้อ แล้วทำหมวดถัดไปต่อ (ไม่ล้มทั้งชุด)
const sec = async (name, f) => { try { await f(); } catch (e) { ok(false, 'หมวด ' + name + ' ล้มกลางทาง', String(e && e.message || e)); } };
let modN = 0;
// ตัวเชื่อมหนึ่งชุดต่อหนึ่งเครื่องผู้เล่น (คัดลอกจาก t_srv267.js)
async function client(port, uid) {
  const m = await import(pathToFileURL(path.join(ROOT, 'thai-db.js')).href + '?g=' + (++modN));
  const C = { m, uid, db: m.getDatabase(), tok: 't.' + uid };
  await m.thaiConnect({ url: 'http://127.0.0.1:' + port, token: async () => C.tok, timeoutMs: 4000 });
  C.r = p => m.ref(C.db, p);
  return C;
}

(async () => {
  console.log('ก: ย้ายแล้วได้ค่าเดิมครบ');
  const save = (n, st) => ({ js: JSON.stringify({ name: 'ผู้เล่น' + n, inv: [1, 2, 3] }), st, sv: n, dv: 'd' + n, t: 1700000000000 + n });
  await sec('ก', async () => {
    const want = { saves: { ua: save(1, 5), ub: save(2, 9) }, ban: { u9: { by: 'x', t: 1 } }, premmax: 5 };
    const d = mkSrc({ 'saves.json': want.saves, 'ban.json': want.ban, 'premmax.json': 5 }), db = newDb();
    const R = importDir(d, db), A = readAll(db);
    ok(R.ok === true && deepEq(A.v, N(want)), 'ก1 ทุกค่าตรงกับต้นทาง', R.errors);
    ok(R.rows === R.leaves && R.rows === A.n && A.n === 13, 'ก2 จำนวนแถวเท่าจำนวนค่า', [R.rows, R.leaves, A.n]);
    ok(fs.existsSync(db) && !fs.existsSync(db + '.part') && !fs.existsSync(db + '.part-wal') && R.dbBytes === fs.statSync(db).size && R.dbBytes > 0, 'ก3 เหลือไฟล์ปลายทางไฟล์เดียว ไม่มีไฟล์ค้าง');
    ok(A.v.premmax === 5 && R.viewOk === true && R.tops.length === 3 && R.files === 3, 'ก4 ช่องที่เป็นค่าเดี่ยวย้ายได้ และช่องชั้นบนสุดตรงกัน');
    ok(Array.isArray(R.noRule) && R.noRule.length === 0, 'ก5 ทุกช่องที่ย้ายมีในไฟล์กฎ', R.noRule);
  });

  console.log('ข: รายการ ตัวห่อของการส่งออก และค่าว่าง');
  await sec('ข', async () => {
    const d = mkSrc({ 'pwpet.json': { u1: { list: ['a', null, 'c'] } }, 'trib.json': [null, { x: 1 }, { x: 2 }], 'gift.json': { u1: { g1: { '.value': 7, '.priority': 2 }, g2: { '.priority': 1, a: 1 } } }, 'sects.json': { a: {}, b: [], c: { d: null }, e: 1 }, 'pm.json': 'null', 'svfix.json': {} }), db = newDb();
    const R = importDir(d, db), v = readAll(db).v, row = k => R.tops.find(r => r.top === k);
    ok(R.ok && deepEq(v.pwpet, N({ u1: { list: { 0: 'a', 2: 'c' } } })) && row('pwpet').arrays === 1, 'ข1 รายการที่มีช่องว่างกลายเป็นวัตถุตามลำดับเดิม', v.pwpet);
    ok(deepEq(v.trib, N({ 1: { x: 1 }, 2: { x: 2 } })), 'ข2 ทั้งช่องเป็นรายการ', v.trib);
    ok(deepEq(v.gift, N({ u1: { g1: 7, g2: { a: 1 } } })) && row('gift').prio === 2 && row('gift').wrapped === 1, 'ข3 แกะ .value ทิ้ง .priority และนับไว้', [v.gift, row('gift')]);
    ok(deepEq(v.sects, N({ e: 1 })), 'ข4 วัตถุว่างและรายการว่างไม่ถูกเก็บ', v.sects);
    ok(!('pm' in v) && !('svfix' in v) && row('pm').empty === 1 && row('svfix').empty === 1 && R.viewOk, 'ข5 ไฟล์ที่ว่างไม่สร้างช่อง และถูกนับ', [Object.keys(v)]);
  });

  console.log('ค: ช่องใหญ่ที่แยกไฟล์');
  await sec('ค', async () => {
    const kids = { 'a': { h: { 1: save(1, 5) } }, 'a-b': { h: { 2: save(2, 6) } }, 'ก ข': 3, 'Z9': [1, 2] };
    const dW = mkSrc({ 'svbak.json': kids, 'ban.json': { u: 1 } }), dS = mkSrc({ 'svbak/a.json': kids.a, 'svbak/a-b.json': kids['a-b'], 'svbak/ก ข.json': 3, 'svbak/Z9.json': [1, 2], 'ban.json': { u: 1 } });
    const b1 = newDb(), b2 = newDb(), R1 = importDir(dW, b1), R2 = importDir(dS, b2);
    ok(R1.ok && R2.ok && deepEq(readAll(b1).v, readAll(b2).v) && deepEq(readAll(b2).v, N({ svbak: kids, ban: { u: 1 } })), 'ค1 แยกไฟล์กับไฟล์เดียวได้ข้อมูลเดียวกัน');
    ok(R1.fp === R2.fp && R1.fp.length === 64 && R1.rows === R2.rows, 'ค2 ลายนิ้วมือรวมเท่ากันทั้งสองแบบ', [R1.fp, R2.fp]);
    ok(R2.tops.find(r => r.top === 'svbak').files === 4 && R1.tops.find(r => r.top === 'svbak').files === 1, 'ค3 นับไฟล์ต่อช่องถูก');
    const dup = mkSrc({ 'svbak.json': { a: 1 }, 'svbak/b.json': 2 }), b3 = newDb(), e1 = thrown(() => importDir(dup, b3));
    ok(e1 instanceof MigError && e1.code === 'layout' && gone(b3), 'ค4 ช่องเดียวมีทั้งไฟล์และโฟลเดอร์ ไม่ย้าย', e1 && e1.code);
    const deep = mkSrc({ 'svbak/a/b.json': 1 }), b4 = newDb(), e2 = thrown(() => importDir(deep, b4));
    ok(e2 instanceof MigError && e2.code === 'layout' && gone(b4), 'ค5 โฟลเดอร์ซ้อนสองชั้น ไม่ย้าย', e2 && e2.code);
    const man = mkSrc({ 'ban.json': { u: 1 }, 'manifest.json': { time: 'x', saves: 1 }, 'readme.txt': 'x' }), b5 = newDb(), R5 = importDir(man, b5);
    ok(R5.ok && deepEq(readAll(b5).v, N({ ban: { u: 1 } })) && R5.ignored === 1 && R5.tops.length === 1, 'ค6 ไฟล์ manifest ไม่ถูกย้าย ไฟล์อื่นถูกนับว่าข้าม', [R5.ignored, R5.tops.length]);
    const emptyDir = mkSrc({ 'ban.json': { u: 1 } }); fs.mkdirSync(path.join(emptyDir, 'svbak')); const b6 = newDb(), R6 = importDir(emptyDir, b6);
    ok(R6.ok && R6.tops.find(r => r.top === 'svbak').files === 0 && !('svbak' in readAll(b6).v), 'ค7 โฟลเดอร์ช่องที่ว่าง ผ่านและไม่สร้างช่อง');
  });

  console.log('ง: ช่องชั่วคราวและการสั่งข้าม');
  await sec('ง', async () => {
    const f = { 'saves.json': { ua: save(1, 5) }, 'svbak.json': { ua: 1 } }; for (const k of DEFAULT_MEM) f[k + '.json'] = { x: { y: 1 } };
    const d = mkSrc(f), db = newDb(), R = importDir(d, db), v = readAll(db).v;
    ok(R.ok && DEFAULT_MEM.length === 8 && R.skipped.slice().sort().join() === DEFAULT_MEM.slice().sort().join() && DEFAULT_MEM.every(k => !(k in v)), 'ง1 ช่องชั่วคราวของเซิร์ฟเวอร์ทุกช่องไม่ถูกย้าย และถูกรายงาน', R.skipped);
    ok(Object.keys(v).sort().join() === 'saves,svbak', 'ง2 ช่องถาวรยังย้ายครบ', Object.keys(v));
    const db2 = newDb(), R2 = importDir(d, db2, { skip: ['svbak'] });
    ok(R2.ok && Object.keys(readAll(db2).v).join() === 'saves' && R2.skipped.includes('svbak'), 'ง3 สั่งข้ามช่องได้');
  });

  console.log('จ: ปลายทางและความล้มเหลว ได้ทั้งหมดหรือไม่ได้เลย');
  await sec('จ', async () => {
    const good = mkSrc({ 'ban.json': { u: 1 } });
    const db = newDb(); fs.writeFileSync(db, 'ของเดิม'); const e = thrown(() => importDir(good, db));
    ok(e instanceof MigError && e.code === 'target_exists' && fs.readFileSync(db, 'utf8') === 'ของเดิม' && !fs.existsSync(db + '.part'), 'จ1 ปลายทางมีไฟล์อยู่แล้ว ไม่แตะ', e && e.code);
    const dbp = newDb(); fs.writeFileSync(dbp + '.part', 'x'); const ep = thrown(() => importDir(good, dbp));
    ok(ep instanceof MigError && ep.code === 'target_exists' && !fs.existsSync(dbp) && fs.readFileSync(dbp + '.part', 'utf8') === 'x', 'จ2 มีไฟล์ค้างของรอบก่อน ไม่แตะ');
    const b1 = newDb(), R1 = importDir(mkSrc({ 'ban.json': { u: 1 }, 'gift.json': '{"u1":{"a.b":1}}' }), b1);
    ok(R1.ok === false && R1.errors.length === 1 && R1.errors[0].top === 'gift' && R1.errors[0].code === 'invalid_key' && gone(b1), 'จ3 ชื่อช่องใช้ไม่ได้ ไม่ผ่านและไม่เหลือไฟล์ แม้ช่องอื่นดี', R1.errors);
    const b2 = newDb(), R2 = importDir(mkSrc({ 'ban.json': { u: 1 }, 'gift.json': '{"u1":' }), b2);
    ok(R2.ok === false && R2.errors[0].code === 'json' && gone(b2), 'จ4 ไฟล์ขาดกลางทาง ไม่ผ่านและไม่เหลือไฟล์', R2.errors);
    let dv = 1; for (let i = 0; i < 40; i++) dv = { k: dv };
    const b3 = newDb(), R3 = importDir(mkSrc({ 'gift.json': dv }), b3);
    ok(R3.ok === false && R3.errors[0].code === 'invalid_value' && gone(b3), 'จ5 ซ้อนลึกเกิน 32 ชั้น ไม่ผ่าน', R3.errors);
    const b4 = newDb(), R4 = importDir(mkSrc({ 'a#b.json': { u: 1 } }), b4);
    ok(R4.ok === false && R4.errors[0].code === 'invalid_key' && gone(b4), 'จ6 ชื่อช่องชั้นบนสุดใช้ไม่ได้ ไม่ผ่าน', R4.errors);
    const b5 = newDb(), R5 = importDir(mkSrc({ 'gift.json': '{"u1":{"__proto__":1,"a":2}}' }), b5);
    ok(R5.ok === false && R5.errors[0].code === 'invalid_key' && gone(b5), 'จ7 ชื่อช่องที่เซิร์ฟเวอร์ไม่รับ ไม่ถูกทิ้งเงียบๆ', R5.errors);
    const b6 = newDb(), R6 = importDir(mkSrc({ 'svbak/ok.json': { a: 1 }, 'svbak/x#y.json': { a: 1 } }), b6);
    ok(R6.ok === false && R6.errors.length === 1 && R6.errors[0].code === 'invalid_key' && gone(b6), 'จ8 ชื่อลูกของช่องที่แยกไฟล์ใช้ไม่ได้ ไม่ผ่าน', R6.errors);
    const txt = report(R1).join('\n');
    ok(/ไม่ผ่าน/.test(txt) && /gift invalid_key 1/.test(txt) && !/ขนาดไฟล์ฐานข้อมูล/.test(txt), 'จ9 รายงานบอกช่องและรหัสข้อผิดพลาด', txt.slice(0, 200));
  });

  console.log('ฉ: ค่าชนิดต่างๆ และชื่อช่องแปลกๆ');
  await sec('ฉ', async () => {
    const big = 'ก'.repeat(1000000) + 'x'.repeat(1000000);
    const vals = { s0: '', s1: 'ไทย 😀', s2: 'null', s3: '{"a":1}', s4: 'a/b', s5: "it's", s6: big, n0: 0, n1: -5, n2: 1.5, n3: 1e15, n4: 1e-7, b0: false, b1: true };
    const keys = { 'constructor': 1, 'toString': 2, '0': 3, '10': 4, '01': 5, 'ab0': 6, 'ab ': 7, 'a!': 8, 'a~': 9, 'ก': 10, '😀': 11, ['x'.repeat(300)]: 12 };
    const d = mkSrc({ 'gift.json': { vals, keys } }), db = newDb(), R = importDir(d, db), v = readAll(db).v;
    ok(R.ok && deepEq(v.gift.vals, N(vals)) && v.gift.vals.s0 === '' && v.gift.vals.b0 === false && v.gift.vals.n0 === 0 && v.gift.vals.s6.length === 2000000, 'ฉ1 ข้อความ ตัวเลข ค่าจริงเท็จ ข้อความว่าง และข้อความยาว 2 ล้านตัวอักษร ครบ');
    ok(deepEq(v.gift.keys, N(keys)) && Object.keys(v.gift.keys).length === 12, 'ฉ2 ชื่อช่องแปลกๆ ครบ 12 ชื่อ', Object.keys(v.gift.keys).length);
    ok(R.tops[0].maxStr === 2000000 && R.tops[0].depth === 1 && R.rows === 26, 'ฉ3 รายงานความยาวข้อความและความลึกถูก', [R.tops[0].maxStr, R.tops[0].depth, R.rows]);
  });

  console.log('ช: ผลที่พิมพ์ไม่มีรหัสบัญชีและไม่มีค่า');
  await sec('ช', async () => {
    const d = mkSrc({ 'saves.json': { UIDSECRET123: { js: 'VALSECRET456', st: 5, sv: 1 } }, 'svbak/UIDSECRET789.json': { h: 'VALSECRET000' }, 'presence.json': { UIDSECRET123: { x: 1 } } }), db = newDb(), sf = path.join(base, 'sum1.md');
    const r = cli([d, db, '--summary=' + sf]);
    ok(r.st === 0 && /ย้ายข้อมูลเข้าที่เก็บของเซิร์ฟเวอร์ไทย: ผ่าน/.test(r.out) && /\| saves \| 1 \|/.test(r.out) && /\| svbak \| 1 \|/.test(r.out) && /ข้าม \(ช่องชั่วคราวหรือสั่งข้าม\): presence/.test(r.out), 'ช1 คำสั่งจริงผ่านและพิมพ์สรุป', r.out.slice(0, 300));
    ok(!/SECRET/.test(r.out) && !/SECRET/.test(fs.readFileSync(sf, 'utf8')) && fs.readFileSync(sf, 'utf8').trim() === r.out.trim(), 'ช2 สรุปบนจอและในไฟล์ไม่มีรหัสบัญชีหรือค่า');
    const bd = mkSrc({ 'gift.json': '{"UIDSECRET1":{"KEY.SECRET":1}}', 'ban.json': '{"UIDSECRET2":"VALSECRET' , 'svbak/UID#SECRET.json': { a: 1 } }), db2 = newDb(), r2 = cli([bd, db2]);
    ok(r2.st === 1 && /ไม่ผ่าน/.test(r2.out) && !/SECRET/.test(r2.out) && /gift invalid_key 1/.test(r2.out) && /ban json 1/.test(r2.out) && /svbak invalid_key 1/.test(r2.out) && gone(db2), 'ช3 ตอนผิดพลาดก็ไม่พิมพ์รหัสบัญชี ค่า หรือข้อความของข้อผิดพลาด', r2.out.slice(0, 400));
    const r3 = cli([d]); ok(r3.st === 2 && /^ใช้:/.test(r3.out), 'ช4 ใส่คำสั่งไม่ครบ บอกวิธีใช้');
    const r4 = cli([d, db]); ok(r4.st === 1 && /ไม่ผ่าน: target_exists/.test(r4.out) && !/SECRET/.test(r4.out), 'ช5 สั่งซ้ำบนไฟล์เดิม ไม่ทับ', r4.out.slice(0, 120));
    const db5 = newDb(), r5 = cli([d, db5, '--skip=svbak']); ok(r5.st === 0 && /สั่งข้าม\): presence svbak/.test(r5.out) && !/\| svbak \|/.test(r5.out), 'ช6 ตัวเลือกสั่งข้ามของคำสั่งจริง', r5.out.slice(0, 300));
    const r6 = cli([path.join(base, 'ไม่มีโฟลเดอร์นี้'), newDb()]); ok(r6.st === 1 && /ไม่ผ่าน: crash ENOENT/.test(r6.out), 'ช7 ไม่มีโฟลเดอร์ต้นทาง บอกรหัสแล้วหยุด', r6.out.slice(0, 120));
  });

  console.log('ซ: ย้ายซ้ำได้ผลเดิม');
  await sec('ซ', async () => {
    const src = { 'saves.json': { ua: save(1, 5), ub: save(2, 9) }, 'gift.json': { ua: { g: [1, null, 2] } } };
    const d = mkSrc(src), a = newDb(), b = newDb(), R1 = importDir(d, a), R2 = importDir(d, b);
    ok(R1.ok && R2.ok && R1.fp === R2.fp && R1.rows === R2.rows && deepEq(readAll(a).v, readAll(b).v), 'ซ1 ย้ายสองครั้งได้ลายนิ้วมือและข้อมูลเดียวกัน');
    src['saves.json'].ub.st = 10; const R3 = importDir(mkSrc(src), newDb());
    ok(R3.ok && R3.fp !== R1.fp && R3.rows === R1.rows, 'ซ2 เปลี่ยนค่าเดียว ลายนิ้วมือเปลี่ยน');
  });

  console.log('ฌ: เปิดไฟล์ที่ย้ายแล้วด้วยเซิร์ฟเวอร์ตัวจริง ตัวเชื่อมตัวจริง และกฎจริง');
  await sec('ฌ', async () => {
    const js = JSON.stringify({ name: 'ทดสอบ', big: 'ข'.repeat(20000) });
    const d = mkSrc({ 'saves.json': { ua: { js, st: 5, sv: 1, dv: 'd1', t: 1700000000000 }, ub: { js: 'B', st: 2, sv: 1, dv: 'd2', t: 1700000000001 } }, 'ban.json': { ux: { by: 'adm', t: 5 } } }), db = newDb();
    const R = importDir(d, db); ok(R.ok, 'ฌ1 ย้ายข้อมูลตั้งต้น', R.errors);
    const S = createServer({ port: 0, testAuth: true, flushMs: 10, dataFile: db }); const port = await S.listen();
    const A = await client(port, 'ua'), B = await client(port, 'ub');
    const g = await A.m.get(A.r('saves/ua')); ok(g.val() && g.val().js === js && g.val().st === 5 && g.val().sv === 1 && g.val().dv === 'd1', 'ฌ2 เจ้าของอ่านเซฟที่ย้ายมาได้ครบผ่านตัวเชื่อมของเกม');
    const e = await rejects(B.m.get(B.r('saves/ua'))); ok(e && e.code === 'PERMISSION_DENIED', 'ฌ3 คนอื่นอ่านเซฟที่ย้ายมาไม่ได้ กฎยังคุมอยู่', e && e.code);
    const w = await rejects(A.m.set(A.r('saves/ua'), { js: js + '2', st: 5, sv: 2, dv: 'd1', t: A.m.serverTimestamp() })); ok(w === null, 'ฌ4 เจ้าของเซฟต่อบนข้อมูลที่ย้ายมาได้', w && w.code);
    let sv = null; A.m.onValue(A.r('saves/ua/sv'), s => { sv = s.val(); }); ok(await waitFor(() => sv === 2), 'ฌ5 ตัวฟังได้ค่าใหม่', sv);
    A.m.thaiClose(); B.m.thaiClose(); await S.close();
    const v = readAll(db).v;
    ok(v.saves.ua.sv === 2 && v.saves.ua.js === js + '2' && v.saves.ub.js === 'B' && v.ban.ux.by === 'adm' && S.rules.errs === 0, 'ฌ6 ปิดเซิร์ฟเวอร์แล้วค่าใหม่อยู่บนดิสก์ ข้อมูลอื่นที่ย้ายมาไม่เปลี่ยน');
  });

  console.log('ญ: ข้อมูลสุ่ม');
  await sec('ญ', async () => {
    let seed = 2673; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
    const KEYS = ['a', 'ab', 'ab-c', 'ab0', 'ab ', 'b', '0', '1', '10', '2', 'ก', 'ขข', 'z_1', 'A', 'a!', 'a~', 'constructor', 'x'.repeat(40)];
    const leafV = () => pick([0, 1, -5, 1.5, true, false, '', 'x', 'ไทย', '{"a":1}', 'a/b', "it's", 1e15, 'null', null]);
    const val = dd => { if (dd > 3 || rnd() < 0.4) return leafV(); if (rnd() < 0.2) { const L = []; const n = Math.floor(rnd() * 4); for (let i = 0; i < n; i++) L.push(rnd() < 0.3 ? null : val(dd + 1)); return L; } const o = {}; const n = 1 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) o[pick(KEYS)] = val(dd + 1); return o; };
    const TOPS = ['saves', 'ban', 'gift', 'svbak', 'sects', 'pm'];
    for (let i = 0; i < 150; i++) {
      const root = {}, files = {}; const nt = 1 + Math.floor(rnd() * 4);
      for (let j = 0; j < nt; j++) root[pick(TOPS)] = val(0);
      for (const k of Object.keys(root)) {
        const v = root[k];
        if (v !== null && typeof v === 'object' && !Array.isArray(v) && rnd() < 0.5) { for (const c of Object.keys(v)) files[k + '/' + c + '.json'] = JSON.stringify(v[c]); }
        else files[k + '.json'] = JSON.stringify(v);
      }
      const db = newDb(); let R = null, A = null, err = null;
      try { R = importDir(mkSrc(files), db); A = readAll(db); } catch (e) { err = String(e && e.code || e); }
      const want = N(root);
      ok(!err && R.ok && R.rows === A.n && (want === null ? A.v === null : deepEq(A.v, want)), 'ญ' + (i + 1) + ' ข้อมูลสุ่มชุดที่ ' + (i + 1), err || [R.rows, A && A.n]);
      try { fs.rmSync(db, { force: true }); } catch (e) { }
    }
  });

  console.log('ฎ: ตัวตรวจไฟล์ในโฟลเดอร์พักบนเครื่องปลายทาง (server/deploy/stage-check.sh)');
  await sec('ฎ', async () => {
    const SC = path.join(ROOT, 'server', 'deploy', 'stage-check.sh'), crypto = require('crypto'), net = require('net'), http = require('http');
    const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
    const live = path.join(base, 'live'), stage = path.join(base, 'x-stage'); fs.mkdirSync(live); fs.writeFileSync(path.join(live, 'game.db'), 'ของจริงห้ามแตะ');
    const port = await freePort();
    const sc = (act, env) => new Promise(r => cp.execFile('bash', [SC], { encoding: 'utf8', timeout: 90000, env: Object.assign({}, process.env, { ACT: act, STAGE_DIR: stage, LIVE_DIR: live, NODE_BIN: process.execPath, REPO_DIR: ROOT, RUN_USER: '', STAGE_PORT: String(port), NEED_MB: '1' }, env || {}) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const statusUp = () => new Promise(r => { const q = http.get({ host: '127.0.0.1', port, path: '/status', timeout: 1500 }, s => { s.resume(); r(s.statusCode === 200); }); q.on('error', () => r(false)); q.on('timeout', () => { q.destroy(); r(false); }); });
    const db = newDb(), R = importDir(mkSrc({ 'saves.json': { UIDSECRET1: { js: 'VALSECRET', st: 5, sv: 1 }, u2: { js: 'x'.repeat(5000), st: 1, sv: 2 } }, 'ban.json': { u9: { by: 'a', t: 1 } } }), db);
    const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'), put = () => fs.copyFileSync(db, path.join(stage, 'game.db'));
    const p1 = await sc('pre'); ok(R.ok && p1.st === 0 && /ผ่าน: โฟลเดอร์พักพร้อม/.test(p1.out) && fs.existsSync(stage) && fs.readdirSync(stage).length === 0, 'ฎ1 เตรียมโฟลเดอร์พักได้', p1.out.slice(-200));
    put(); const c1 = await sc('check', { WANT_SHA: sha(db), WANT_ROWS: String(R.rows) });
    ok(c1.st === 0 && /ลายนิ้วมือไฟล์ตรงกับต้นทาง/.test(c1.out) && new RegExp('จำนวนแถว ' + R.rows + ' ตรงกับต้นทาง').test(c1.out) && /โปรแกรมเซิร์ฟเวอร์เปิดไฟล์ที่ส่งมาได้/.test(c1.out) && /หยุดเซิร์ฟเวอร์พักแล้ว/.test(c1.out), 'ฎ2 ไฟล์ถูกต้อง ตรวจผ่านครบทุกขั้น', c1.out.slice(-300));
    ok((await statusUp()) === false && !/SECRET/.test(c1.out + p1.out), 'ฎ3 ตรวจเสร็จไม่เหลือเซิร์ฟเวอร์พัก และผลที่พิมพ์ไม่มีรหัสบัญชีหรือค่า');
    const c2 = await sc('check', { WANT_SHA: sha(db).replace(/^./, c => c === '0' ? '1' : '0'), WANT_ROWS: String(R.rows) }); ok(c2.st === 1 && /ไม่ผ่าน: ลายนิ้วมือไฟล์ไม่ตรงกับต้นทาง/.test(c2.out), 'ฎ4 ลายนิ้วมือไม่ตรง ไม่ผ่าน', c2.out.slice(-200));
    const c3 = await sc('check', { WANT_SHA: sha(db), WANT_ROWS: String(R.rows + 1) }); ok(c3.st === 1 && /ไม่ผ่าน: จำนวนแถวไม่ตรงกับต้นทาง/.test(c3.out), 'ฎ5 จำนวนแถวไม่ตรง ไม่ผ่าน', c3.out.slice(-200));
    const bad = path.join(stage, 'game.db'), buf = fs.readFileSync(db); fs.writeFileSync(bad, buf.subarray(0, Math.floor(buf.length / 2)));
    const c4 = await sc('check', { WANT_SHA: sha(bad), WANT_ROWS: String(R.rows) }); ok(c4.st === 1 && /ไม่ผ่าน: (Node ของเครื่องนี้เปิดไฟล์ไม่ได้|ไฟล์ฐานข้อมูลไม่สมบูรณ์|จำนวนแถวไม่ตรง)/.test(c4.out) && (await statusUp()) === false, 'ฎ6 ไฟล์ขาดครึ่ง ไม่ผ่าน และไม่เริ่มเซิร์ฟเวอร์พัก', c4.out.slice(-200));
    put(); const dummy = http.createServer((q, s) => { s.writeHead(200); s.end('{"ok":true,"disk":true}'); }); await new Promise(r => dummy.listen(port, '127.0.0.1', r));
    const c5 = await sc('check', { WANT_SHA: sha(db), WANT_ROWS: String(R.rows) }); const alive = await statusUp(); await new Promise(r => dummy.close(r));
    ok(c5.st === 1 && /ไม่ผ่าน: พอร์ตพักถูกใช้อยู่/.test(c5.out) && alive === true, 'ฎ7 พอร์ตพักมีโปรแกรมอื่นใช้อยู่ ไม่ผ่าน และไม่ไปหยุดโปรแกรมนั้น', c5.out.slice(-200));
    const g1 = await sc('clean', { STAGE_DIR: live }), g2 = await sc('clean', { STAGE_DIR: path.join(base, 'ไม่ลงท้ายถูก') }), g3 = await sc('clean', { STAGE_DIR: path.join(live, 'in-stage') }), g4 = await sc('pre', { STAGE_PORT: '8787' }), g5 = await sc('ลบทุกอย่าง');
    ok([g1, g2, g3, g4, g5].every(g => g.st === 1 && /ไม่ผ่าน:/.test(g.out)) && fs.readFileSync(path.join(live, 'game.db'), 'utf8') === 'ของจริงห้ามแตะ' && fs.existsSync(stage), 'ฎ8 ปฏิเสธโฟลเดอร์ของบริการจริง ชื่อโฟลเดอร์ผิด พอร์ตของบริการจริง และคำสั่งที่ไม่รู้จัก', [g1.out, g2.out, g3.out, g4.out, g5.out].map(x => x.slice(0, 60)));
    const z = await sc('clean'); ok(z.st === 0 && !fs.existsSync(stage) && fs.readFileSync(path.join(live, 'game.db'), 'utf8') === 'ของจริงห้ามแตะ' && fs.readdirSync(live).length === 1, 'ฎ9 ลบโฟลเดอร์พักได้ ไฟล์ของบริการจริงไม่ถูกแตะตลอดทั้งชุด', z.out.slice(-120));
  });

  console.log('ฏ: สำรองฐานข้อมูลออกนอกเครื่อง (server/deploy/backup-offsite.sh และ snap-live.sh)');
  await sec('ฏ', async () => {
    const BO = path.join(ROOT, 'server', 'deploy', 'backup-offsite.sh'), SL = path.join(ROOT, 'server', 'deploy', 'snap-live.sh'), PW = 'รหัสทดสอบ-' + Date.now(), DEP = path.join(ROOT, 'server', 'deploy'), key = (d, a, b) => { const RT = path.join(base, d), r = cp.spawnSync('bash', [path.join(DEP, 'door-ssh.sh'), 'key'], { encoding: 'utf8', env: Object.assign({}, process.env, { RUNNER_TEMP: RT, TH_SSH_PASSWORD: a, BACKUP_PASSWORD: b }) }); if (r.status !== 0) throw new Error('เตรียมกุญแจไม่ได้ ' + r.stderr); return RT; }, RT = key('rt', 'อีกตัว', PW), noP = { BACKUP_PASSWORD: '', TH_SSH_PASSWORD: '' };
    const run = (file, env, cwd) => new Promise(r => cp.execFile('bash', [file], { encoding: 'utf8', timeout: 90000, cwd: cwd || base, env: Object.assign({}, process.env, env) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const JB = JSON.stringify({ name: 'ทดสอบ', big: 'ข'.repeat(20000) }); const dd = path.join(base, 'bk-data'); fs.mkdirSync(dd); const db = path.join(dd, 'game.db');
    const R = importDir(mkSrc({ 'saves.json': { UIDSECRET1: { js: 'VALSECRET' + 'x'.repeat(4000), st: 5, sv: 1, dv: 'd', t: 1 }, ub: { js: JB, st: 5, sv: 1, dv: 'd1', t: 1700000000000 } }, 'ban.json': { u9: { by: 'a', t: 1 } } }), db);
    const S = createServer({ port: 0, testAuth: true, flushMs: 10, dataFile: db }); const port = await S.listen(); const A = await client(port, 'ub');
    await A.m.set(A.r('saves/ub'), { js: JB + '2', st: 5, sv: 2, dv: 'd1', t: A.m.serverTimestamp() });
    const out = path.join(base, 'bk-out'), r1 = await run(BO, { ...noP, RUNNER_TEMP: RT, LOCAL_DB: db, OUT: out, GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' });
    const encs = fs.existsSync(out) ? fs.readdirSync(out).filter(f => /^thai-db-\d{4}-\d\d-\d\d_\d{4}\.db\.gz\.v2\.enc$/.test(f)) : [];
    ok(R.ok && r1.st === 0 && encs.length === 1 && new RegExp('สำรองเซิร์ฟเวอร์ไทยสำเร็จ .* จำนวนแถว ' + R.rows + ' ').test(r1.out) && /ถอดรหัสกลับแล้วตรง/.test(r1.out) && !/SECRET/.test(r1.out), 'ฏ1 สำรองขณะเซิร์ฟเวอร์เปิดฐานข้อมูลอยู่ ได้ไฟล์เข้ารหัส ผลที่พิมพ์ไม่มีรหัสบัญชีหรือค่า', r1.out.slice(-300));
    const g = await A.m.get(A.r('saves/ub/sv')); ok(g.val() === 2 && S.rules.errs === 0, 'ฏ2 เซิร์ฟเวอร์ยังทำงานปกติหลังถ่ายสำเนา');
    A.m.thaiClose(); await S.close();
    const rest = path.join(base, 'restored.db'), enc = encs.length ? path.join(out, encs[0]) : '';
    const open = (rt, f, t) => cp.spawnSync('bash', ['-c', 'set -o pipefail; bash "$3" dec "$1" - | gunzip > "$2"', 'x', f, t, path.join(DEP, 'backup-seal.sh')], { env: Object.assign({}, process.env, noP, { RUNNER_TEMP: rt }), encoding: 'utf8' }), d1 = open(RT, enc, rest);
    const back = d1.status === 0 ? readAll(rest) : { v: null, n: -1 };
    ok(back.n === R.rows && back.v && back.v.saves.ub.js === JB + '2' && back.v.saves.ub.sv === 2 && back.v.saves.UIDSECRET1.st === 5 && back.v.ban.u9.by === 'a', 'ฏ3 ถอดรหัสไฟล์สำรองแล้วได้ฐานข้อมูลครบ รวมค่าที่เขียนก่อนถ่ายสำเนา', back.n);
    const buf = enc ? fs.readFileSync(enc) : Buffer.alloc(0); ok(buf.length > 16 && buf.indexOf('VALSECRET') < 0 && buf.indexOf('SQLite format') < 0, 'ฏ4 ไฟล์สำรองอ่านตรงๆ ไม่ได้ (เข้ารหัสแล้ว)');
    const r2 = await run(BO, { BACKUP_PASSWORD: PW, RUNNER_TEMP: path.join(base, 'rt-ว่าง'), LOCAL_DB: db, OUT: path.join(base, 'bk-out2') }); ok(r2.st === 1 && /ยังไม่ได้เตรียมกุญแจของไฟล์สำรอง/.test(r2.out) && !fs.existsSync(path.join(base, 'bk-out2')), 'ฏ5 ยังไม่ได้เตรียมกุญแจของไฟล์สำรอง หยุดและไม่สร้างไฟล์', r2.out.slice(-120));
    { const old = cp.spawnSync('bash', ['-c', 'set -o pipefail; openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$1" 2>/dev/null | gunzip >/dev/null 2>&1', 'x', enc], { env: Object.assign({}, process.env, { BACKUP_PASSWORD: PW }) }), o2 = open(key('rt2', 'อีกตัวผิด', PW), enc, path.join(base, 'x2')), o3 = open(key('rt3', 'อีกตัว', PW + 'ผิด'), enc, path.join(base, 'x3')); ok(old.status !== 0 && o2.status !== 0 && o3.status !== 0 && d1.status === 0, 'ฏ8 รู้ความลับแค่ตัวเดียว ไม่ว่าตัวไหน เปิดไฟล์สำรองไม่ได้ (รอบ 316)', [old.status, o2.status, o3.status]); }
    { /* หยิบไฟล์สำรองล่าสุดที่เก็บไว้ (backup-seal.sh get) กับ gh จำลองที่ใช้ jq ตัวจริงคัดรายชื่อ แบ่งสองหน้า */ const G = path.join(base, 'gh'), bin = path.join(G, 'bin'); fs.mkdirSync(bin, { recursive: true });
      fs.writeFileSync(path.join(bin, 'gh'), '#!/bin/bash\nG="' + G + '"; q=""; u=""; while [ $# -gt 0 ]; do case "$1" in -q) shift; q="$1";; api|--paginate) ;; *) u="$1";; esac; shift; done\ncase "$u" in *"/artifacts?per_page=100") for p in "$G"/page*.json; do jq -r "$q" "$p"; done;; */zip) i="${u%/zip}"; n="$(cat "$G/miss" 2>/dev/null || echo 0)"; if [ "$n" -gt 0 ]; then echo $((n-1)) > "$G/miss"; echo "gh: Not Found (HTTP 404)" >&2; exit 1; fi; cat "$G/${i##*/}.zip" 2>/dev/null || { echo "gh: Not Found (HTTP 404)" >&2; exit 1; };; *) exit 9;; esac\n', { mode: 0o755 });
      const art = (id, name, at, x) => Object.assign({ id, name, expired: false, created_at: at, workflow_run: { id: 1, repository_id: 7, head_repository_id: 7 } }, x), page = (n, L) => fs.writeFileSync(path.join(G, 'page' + n + '.json'), JSON.stringify({ artifacts: L })); page(1, [art(5, 'thai-db-2026-12-25_0337-v2', '2026-12-25T20:37:00Z'), art(9, 'thai-db-2026-12-29_0337-v2', '2026-12-29T20:37:00Z', { expired: true }), art(8, 'thai-db-2026-12-28_0337-v2', '2026-12-28T20:37:00Z', { workflow_run: { id: 1, repository_id: 7, head_repository_id: 99 } })]); page(2, [art(7, 'thai-db-2026-12-26_0337-v2', '2026-12-26T20:37:00Z'), art(6, 'backup-2026-12-27_0815-v2', '2026-12-27T01:15:00Z'), art(4, 'watch-report', '2026-12-27T01:15:00Z')]);
      fs.writeFileSync(path.join(G, 'thai-db-2026-12-26_0337.db.gz.v2.enc'), enc ? fs.readFileSync(enc) : ''); cp.spawnSync('zip', ['-q', path.join(G, '7.zip'), 'thai-db-2026-12-26_0337.db.gz.v2.enc'], { cwd: G });
      const get = (re, d) => { const r = cp.spawnSync('bash', [path.join(DEP, 'backup-seal.sh'), 'get', re, path.join(G, d)], { encoding: 'utf8', env: Object.assign({}, process.env, noP, { BK_WAIT: '0', PATH: bin + ':' + process.env.PATH, RUNNER_TEMP: RT }) }); return { st: r.status, o: r.stdout.trim(), e: r.stderr }; }, g1 = get('^thai-db-[0-9]{4}-', 'a1'), f1 = path.join(G, 'a1', 'thai-db-2026-12-26_0337.db.gz.v2.enc'), o1 = fs.existsSync(f1) ? open(RT, f1, path.join(G, 'r.db')) : { status: 9 }, g2 = get('^migrate-live-[0-9]+(-v2)?$', 'a2'), g3 = get('^x")|.id', 'a3'), g4 = get('^backup-', 'a4');
      ok(g1.st === 0 && g1.o === 'thai-db-2026-12-26_0337-v2' && o1.status === 0 && readAll(path.join(G, 'r.db')).n === R.rows, 'ฏ9 หยิบไฟล์สำรองล่าสุดที่ยังไม่หมดอายุและคลังนี้ทำเอง เปิดแล้วได้ฐานข้อมูลครบทุกแถว', [g1, o1.status]); ok(g2.st === 1 && /ไม่พบไฟล์แนบ/.test(g2.e) && !fs.existsSync(path.join(G, 'a2')) && g3.st === 1 && g4.st !== 0 && !g4.o, 'ฏ10 ไม่มีไฟล์ที่ชื่อตรง รูปชื่อแปลก หรือโหลดไม่ได้ หยุด ไม่บอกว่าได้ไฟล์แล้ว', [g2, g3, g4]);
      { fs.writeFileSync(path.join(G, 'miss'), '2'); const a = get('^thai-db-[0-9]{4}-', 'a5'), left = fs.readFileSync(path.join(G, 'miss'), 'utf8').trim(); fs.writeFileSync(path.join(G, 'miss'), '99'); const b = get('^thai-db-[0-9]{4}-', 'a6'); fs.rmSync(path.join(G, 'miss')); ok(a.st === 0 && left === '0' && a.o === 'thai-db-2026-12-26_0337-v2' && fs.existsSync(path.join(G, 'a5', 'thai-db-2026-12-26_0337.db.gz.v2.enc')) && b.st === 1 && !b.o && /ลองแล้ว 5 ครั้ง/.test(b.e) && !fs.existsSync(path.join(G, 'a6')), 'ฏ13 ที่เก็บตอบว่าไม่มีชั่วครู่ ลองซ้ำจนได้ ไม่มีจริงหยุดหลังครบ 5 ครั้ง (B403-01)', [a, left, b]); }
      /* ซ้อมกู้ทุกวัน (restore-drill.sh) ด้วยโปรแกรมเซิร์ฟเวอร์ตัวจริง */ const dr = e => { const r = cp.spawnSync('bash', [path.join(DEP, 'restore-drill.sh')], { encoding: 'utf8', timeout: 90000, env: Object.assign({}, process.env, noP, { BK_WAIT: '0', PATH: bin + ':' + process.env.PATH, RUNNER_TEMP: RT, GITHUB_STEP_SUMMARY: '', DRILL_PORT: String(20000 + Math.floor(Math.random() * 20000)) }, e) }); return { st: r.status, o: r.stdout + r.stderr }; }, zf = b => { fs.rmSync(path.join(G, '7.zip'), { force: true }); fs.writeFileSync(path.join(G, 'thai-db-2026-12-26_0337.db.gz.v2.enc'), b); cp.spawnSync('zip', ['-q', path.join(G, '7.zip'), 'thai-db-2026-12-26_0337.db.gz.v2.enc'], { cwd: G }); }, NM = { NAME: 'thai-db-2026-12-26_0337-v2' }, sealed = t => cp.spawnSync('bash', ['-c', 'gzip -c | bash "$1" enc - -', 'x', path.join(DEP, 'backup-seal.sh')], { input: t, env: Object.assign({}, process.env, noP, { RUNNER_TEMP: RT }) }).stdout;
      const q1 = dr({ ...NM, ROWS: String(R.rows) }), q2 = dr({}), q3 = dr({ ...NM, ROWS: String(R.rows + 1) }), q4 = dr({ NAME: 'thai-db-2026-12-25_0337-v2' }); const okb = fs.readFileSync(enc); zf(okb.subarray(0, Math.floor(okb.length / 2))); const q5 = dr(NM); zf(sealed('ไม่ใช่ฐานข้อมูล')); const q6 = dr(NM); ok(q1.st === 0 && new RegExp('ผ่าน: ซ้อมกู้จาก thai-db-2026-12-26_0337-v2 จำนวนแถว ' + R.rows + ' โปรแกรมเซิร์ฟเวอร์เปิดได้').test(q1.o) && q2.st === 0 && [q3, q4, q5, q6].every(q => q.st === 1 && /ซ้อมกู้ไม่ผ่าน/.test(q.o) && !/^ผ่าน/m.test(q.o)) && !/SECRET/.test(q1.o), 'ฏ12 ซ้อมกู้จากไฟล์ที่เก็บจริง เซิร์ฟเวอร์ตัวจริงเปิดได้ แถวไม่ครบ ไฟล์หาย ไฟล์ขาดครึ่ง หรือข้างในไม่ใช่ฐานข้อมูล ไม่ผ่านทุกแบบ', [q1, q2, q3, q4, q5, q6].map(q => [q.st, q.o.slice(-110)])); }
    { /* ตัวสำรองฐานข้อมูลเดิม (tools/backup.sh) กับเว็บจำลอง: ไฟล์ที่เก็บต้องปิดผนึกแบบเดียวกัน และเปิดกลับได้ครบทุกส่วน */ const DBJ = { saves: { u1: { js: 'VALSECRET' }, u2: { js: 'b' } }, ban: { x: 1 } }, hs = require('http').createServer((q, a) => { const u = new URL(q.url, 'http://x'), k = u.pathname.slice(1).replace(/\.json$/, ''); if (u.searchParams.get('auth') !== 'รหัสฐาน') { a.statusCode = 401; return a.end('{}'); } a.end(JSON.stringify(u.searchParams.get('shallow') ? Object.fromEntries(Object.keys(k ? DBJ[k] : DBJ).map(x => [x, true])) : DBJ[k])); }); await new Promise(r => hs.listen(0, '127.0.0.1', r)); const go = path.join(base, 'gho'), o4 = path.join(base, 'bk-out4'), e4 = { ...noP, DB_URL: 'http://127.0.0.1:' + hs.address().port, FIREBASE_DB_SECRET: encodeURIComponent('รหัสฐาน'), OUT: o4, GITHUB_OUTPUT: go, GITHUB_STEP_SUMMARY: path.join(base, 'ghs') };
      const b0 = await run(path.join(ROOT, 'tools', 'backup.sh'), { ...e4, RUNNER_TEMP: path.join(base, 'rt-ว่าง'), OUT: path.join(base, 'bk-out5') }), b1 = await run(path.join(ROOT, 'tools', 'backup.sh'), { ...e4, RUNNER_TEMP: RT }), f4 = fs.existsSync(o4) ? fs.readdirSync(o4) : [], t4 = path.join(base, 'x4'); hs.close(); fs.mkdirSync(t4); const x4 = f4.length ? cp.spawnSync('bash', ['-c', 'set -o pipefail; bash "$2" dec "$1" - | tar -xzf - -C "$3" --strip-components=1', 'x', path.join(o4, f4[0]), path.join(DEP, 'backup-seal.sh'), t4], { env: Object.assign({}, process.env, noP, { RUNNER_TEMP: RT }) }) : { status: 9 };
      ok(b0.st === 1 && /ยังไม่ได้เตรียมกุญแจ/.test(b0.out) && !fs.existsSync(path.join(base, 'bk-out5')) && b1.st === 0 && f4.length === 1 && /^backup-\d{4}-\d\d-\d\d_\d{4}\.tar\.gz\.v2\.enc$/.test(f4[0]) && /^name=backup-\d{4}-\d\d-\d\d_\d{4}-v2$/m.test(fs.readFileSync(go, 'utf8')) && x4.status === 0 && JSON.stringify(JSON.parse(fs.readFileSync(path.join(t4, 'saves.json')))) === JSON.stringify(DBJ.saves) && fs.existsSync(path.join(t4, 'ban.json')) && !/VALSECRET|รหัสฐาน/.test(b0.out + b1.out), 'ฏ11 ตัวสำรองฐานข้อมูลเดิมปิดผนึกแบบเดียวกัน เปิดกลับได้ครบทุกส่วน ไม่มีกุญแจแล้วไม่ทำอะไร', [b0.out.slice(-90), b1.out.slice(-260), f4, x4.status]); }
    const r3 = await run(BO, { ...noP, RUNNER_TEMP: RT, LOCAL_DB: path.join(base, 'ไม่มีไฟล์.db'), OUT: path.join(base, 'bk-out3') }); ok(r3.st === 1 && (!fs.existsSync(path.join(base, 'bk-out3')) || fs.readdirSync(path.join(base, 'bk-out3')).length === 0), 'ฏ6 ไม่พบฐานข้อมูล หยุดและไม่เหลือไฟล์สำรองปลอม', r3.out.slice(-160));
    const before = fs.readFileSync(db), s1 = await run(SL, { ACT: 'snap', LIVE_DB: db, SNAP_DB: path.join(dd, 'offsite-tmp.db'), NODE_BIN: process.execPath, RUN_USER: '' }), s2 = await run(SL, { ACT: 'snap', LIVE_DB: db, SNAP_DB: path.join(base, 'ชื่ออื่น.db'), NODE_BIN: process.execPath, RUN_USER: '' }), s3 = await run(SL, { ACT: 'ลบ', LIVE_DB: db, SNAP_DB: path.join(base, 'offsite-tmp.db'), NODE_BIN: process.execPath, RUN_USER: '' });
    ok([s1, s2, s3].every(s => s.st === 1 && /ไม่ผ่าน:/.test(s.out)) && before.equals(fs.readFileSync(db)) && fs.readdirSync(dd).filter(f => /offsite/.test(f)).length === 0, 'ฏ7 ตัวถ่ายสำเนาปฏิเสธโฟลเดอร์ของบริการจริง ชื่อไฟล์ผิด และคำสั่งที่ไม่รู้จัก ฐานข้อมูลจริงไม่เปลี่ยน', [s1.out, s2.out, s3.out].map(x => x.slice(0, 70)));
  });

  console.log('ฐ: เครื่องมือวันย้ายจริง (server/deploy/fb-writes.js server/src/merge-trial.js server/deploy/swap-live.sh)');
  await sec('ฐ', async () => {
    const http = require('http'), crypto = require('crypto');
    const FW = path.join(ROOT, 'server', 'deploy', 'fb-writes.js'), SWP = path.join(ROOT, 'server', 'deploy', 'swap-live.sh');
    const { closeWrites, countOpen, same } = require(FW), { mergeTrial } = require('../src/merge-trial'), FA = path.join(ROOT, 'server', 'deploy', 'fb-announce.js'), ANN = require(FA), SC = path.join(ROOT, 'server', 'deploy', 'stage-check.sh');
    const real = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.rules'), 'utf8')), realTxt = JSON.stringify(real), c0 = closeWrites(real);
    const strip = n => { const o = {}; for (const k of Object.keys(n)) { if (k === '.write') continue; o[k] = n[k] && typeof n[k] === 'object' ? strip(n[k]) : n[k]; } return o; };
    ok(c0.total > 20 && c0.open > 20 && countOpen(c0.rules) === 0 && c0.rules.rules['.write'] === false && deepEq(strip(c0.rules.rules), strip(real.rules)) && JSON.stringify(real) === realTxt && closeWrites(c0.rules).open === 0, 'ฐ1 ปิดกฎเขียนของไฟล์กฎจริง: ทุกจุดเป็นปิด กฎอ่านและกฎตรวจรูปคงเดิมทุกตัว ต้นฉบับไม่ถูกแก้ ปิดซ้ำได้ผลเดิม', { total: c0.total, open: c0.open });
    ok([null, [], {}, { rules: 1 }, 'x'].every(v => thrown(() => closeWrites(v))) && closeWrites({ rules: { a: { '.read': true } } }).rules.rules['.write'] === false, 'ฐ2 กฎผิดรูปไม่ถูกปิดแบบเดา และกฎที่ไม่มีบรรทัดเขียนชั้นบนสุดได้บรรทัดปิดเพิ่ม');
    // ตัวจำลองช่องตั้งกฎของฐานข้อมูล (รับเฉพาะรหัสลับที่ถูก)
    const SEC = 'ลับ-' + Date.now(); let cur = realTxt, puts = 0, failPut = false;
    const GA = {}; let gaN = 0;
    const fb = http.createServer((q, s) => { const u = new URL(q.url, 'http://x'); if (u.searchParams.get('auth') !== SEC) { s.writeHead(401); return s.end('{"error":"x"}'); }
      if (u.pathname === '/giftall.json' && q.method === 'POST') { let b = ''; q.on('data', d => b += d); q.on('end', () => { try { const v = JSON.parse(b); if (v && v.t && v.t['.sv'] === 'timestamp') v.t = Date.now(); const k = '-Ntest' + String(++gaN).padStart(4, '0'); GA[k] = v; s.writeHead(200); s.end(JSON.stringify({ name: k })); } catch (e) { s.writeHead(400); s.end('{}'); } }); return; }
      const mg = /^\/giftall\/([A-Za-z0-9_-]+)\.json$/.exec(u.pathname); if (mg && q.method === 'GET') { s.writeHead(200); return s.end(JSON.stringify(GA[mg[1]] === undefined ? null : GA[mg[1]])); }
      if (u.pathname !== '/.settings/rules.json') { s.writeHead(404); return s.end('{}'); }
      if (q.method === 'GET') { s.writeHead(200); return s.end(cur); }
      let b = ''; q.on('data', d => b += d); q.on('end', () => { if (failPut) { s.writeHead(400); return s.end('{}'); } try { JSON.parse(b); cur = b; puts++; s.writeHead(200); s.end('{"status":"ok"}'); } catch (e) { s.writeHead(400); s.end('{}'); } }); });
    await new Promise(r => fb.listen(0, '127.0.0.1', r)); const U = 'http://127.0.0.1:' + fb.address().port;
    const fw = (args, sec2) => new Promise(r => cp.execFile(process.execPath, ['--no-warnings', FW].concat(args), { encoding: 'utf8', timeout: 60000, env: Object.assign({}, process.env, { DB_URL: U, FIREBASE_DB_SECRET: sec2 === undefined ? SEC : sec2 }) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const keep = path.join(base, 'rules-before.json');
    const w0 = await fw(['close', keep], 'ผิด'), w0b = await fw(['status'], '');
    ok(w0.st === 1 && w0b.st === 1 && !fs.existsSync(keep) && cur === realTxt && puts === 0 && !new RegExp(SEC).test(w0.out + w0b.out) && !/auth=/.test(w0.out + w0b.out), 'ฐ3 รหัสลับผิดหรือไม่มี: ไม่สำเร็จ กฎไม่เปลี่ยน ไม่มีไฟล์ ผลที่พิมพ์ไม่มีรหัสลับ', w0.out.slice(-120));
    const w1 = await fw(['status']), w2 = await fw(['close', keep]);
    ok(w1.st === 0 && new RegExp('เปิดอยู่ ' + c0.open + ' จุด').test(w1.out) && w2.st === 0 && puts === 1 && countOpen(JSON.parse(cur)) === 0 && deepEq(JSON.parse(fs.readFileSync(keep, 'utf8')), real) && /อ่านกลับมาตรวจแล้วตรง/.test(w2.out) && !/auth\.uid|newData/.test(w2.out), 'ฐ4 ปิดการเขียน: กฎบนฐานข้อมูลปิดทุกจุด กฎเดิมถูกเก็บลงไฟล์ครบ ผลที่พิมพ์ไม่มีเนื้อกฎ', w2.out.slice(-160));
    const io1 = await fw(['isopen']), io1b = await fw(['isopen'], 'ผิด');
    const w3 = await fw(['close', keep]), w3b = await fw(['status']);
    ok(w3.st === 0 && puts === 1 && deepEq(JSON.parse(fs.readFileSync(keep, 'utf8')), real) && /ปิดอยู่แล้ว/.test(w3.out) && /เปิดอยู่ 0 จุด/.test(w3b.out), 'ฐ5 สั่งปิดซ้ำ: ไม่ส่งอะไร และไม่เขียนทับไฟล์กฎเดิมด้วยกฎที่ปิดแล้ว', w3.out.slice(-120));
    const w4 = await fw(['open', path.join(base, 'ไม่มี.json')]); const closedF = path.join(base, 'closed.json'); fs.writeFileSync(closedF, cur); const w4b = await fw(['open', closedF]);
    ok(w4.st === 1 && w4b.st === 1 && puts === 1 && countOpen(JSON.parse(cur)) === 0, 'ฐ6 เปิดคืนด้วยไฟล์ที่ไม่มี หรือไฟล์ที่เป็นกฎปิด: ไม่ทำ', [w4.out, w4b.out].map(x => x.slice(-80)));
    const w5 = await fw(['open', keep]);
    ok(w5.st === 0 && puts === 2 && deepEq(JSON.parse(cur), real) && /เปิดการเขียนที่ Firebase คืนแล้ว/.test(w5.out), 'ฐ7 เปิดคืน: กฎกลับมาตรงกับกฎเดิมทุกตัว', w5.out.slice(-120));
    const io2 = await fw(['isopen']);
    ok(io1.st === 3 && /เปิดอยู่ 0 จุด/.test(io1.out) && io1b.st === 1 && io2.st === 0 && new RegExp('เปิดอยู่ ' + c0.open + ' จุด').test(io2.out) && same({ a: 1, b: { c: 2, d: [1, 2] } }, { b: { d: [1, 2], c: 2 }, a: 1 }) && !same({ a: [1, 2] }, { a: [2, 1] }) && !same({ a: 1 }, { a: 1, b: false }), 'ฐ17 ตัวกันรันซ้ำ: กฎเขียนปิดหมดแล้วได้รหัสออก 3 ยังเปิดอยู่ได้ 0 อ่านไม่ได้ได้ 1 และตัวเทียบกฎไม่สนลำดับชื่อช่องแต่จับค่าที่ต่างได้', [io1.st, io1b.st, io2.st]);
    // ประกาศถึงผู้เล่นผ่านช่องประกาศของผู้พัฒนา
    const fa = (args, sec2) => new Promise(r => cp.execFile(process.execPath, ['--no-warnings', FA].concat(args), { encoding: 'utf8', timeout: 60000, env: Object.assign({}, process.env, { DB_URL: U, FIREBASE_DB_SECRET: sec2 === undefined ? SEC : sec2 }) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const TXT = 'อีกประมาณ 5 นาที เกมจะรีเซ็ต  เพื่อย้ายเซิร์ฟเวอร์ ', uidO = ANN.ownerUid(path.join(ROOT, 'firebase.rules'));
    const f1 = await fa([TXT]), g1 = Object.values(GA)[0];
    const f2 = await fa(['ก'.repeat(301)]), f3 = await fa(['   ']), f4 = await fa(['มี <b> อยู่']), f5 = await fa([TXT], 'ผิด'), f6 = await fa([]);
    ok(f1.st === 0 && Object.keys(GA).length === 1 && g1 && g1.an === 1 && g1.msg === 'อีกประมาณ 5 นาที เกมจะรีเซ็ต เพื่อย้ายเซิร์ฟเวอร์' && g1.f === 'ผู้พัฒนา' && g1.by === uidO && /^[A-Za-z0-9]{20,40}$/.test(uidO) && typeof g1.t === 'number' && Object.keys(g1).sort().join() === 'an,by,f,mig,msg,t' && g1.mig === 1 && /อ่านกลับมาตรวจแล้วตรง/.test(f1.out) && !new RegExp(SEC).test(f1.out) && [f2, f3, f4, f5, f6].every(f => f.st === 1 && /ส่งประกาศไม่สำเร็จ/.test(f.out)), 'ฐ18 ส่งประกาศจากผู้พัฒนาถึงผู้เล่น: แถวรูปเดียวกับที่เกมส่ง (an msg f by t) บวกป้าย mig ข้อความถูกจัดช่องว่าง ยาวเกิน 300 ว่าง มีเครื่องหมายต้องห้าม หรือรหัสลับผิด ไม่ส่ง', [f1.out.slice(-80), Object.keys(GA).length, [f2, f3, f4, f5, f6].map(f => f.st)]);
    const keep2 = path.join(base, 'rules-before-2.json'); fs.writeFileSync(keep2, 'ของเดิมห้ามทับ'); const w6 = await fw(['close', keep2]); failPut = true; const keep3 = path.join(base, 'rules-before-3.json'), w7 = await fw(['close', keep3]); failPut = false;
    ok(w6.st === 1 && fs.readFileSync(keep2, 'utf8') === 'ของเดิมห้ามทับ' && w7.st === 1 && puts === 2 && deepEq(JSON.parse(cur), real), 'ฐ8 มีไฟล์กฎเดิมอยู่แล้วแต่กฎยังเปิด: ไม่ทับไฟล์ และฐานข้อมูลไม่รับกฎใหม่: แจ้งไม่สำเร็จ กฎไม่เปลี่ยน', [w6.out, w7.out].map(x => x.slice(-80)));
    await new Promise(r => fb.close(r));
    // รวมเซฟช่วงทดลอง
    const J9 = n => 'เซฟ' + n + 'x'.repeat(50), sv = (n, v) => ({ js: J9(n), st: 5, sv: v, dv: 'd', t: 1 });
    const oldDb = newDb(), nwDb = newDb();
    importDir(mkSrc({ 'saves.json': { UIDSECRETa: sv('ทดลองa', 9), ub: sv('ทดลองb', 4), uc: sv('ทดลองc', 2), ud: sv('ทดลองd', 7), ue: { st: 1, sv: 99 } }, 'market.json': { m1: { p: 1 } } }), oldDb);
    const Rn = importDir(mkSrc({ 'saves.json': { UIDSECRETa: sv('ไฟa', 8), ub: sv('ไฟb', 4), uc: sv('ไฟc', 3), uz: sv('ไฟz', 1), ue: sv('ไฟe', 1) }, 'market.json': { m2: { p: 2 } }, 'ban.json': { u9: { by: 'a', t: 1 } } }), nwDb);
    const oldBefore = readAll(oldDb), mg = cp.spawnSync(process.execPath, ['--no-warnings', path.join(ROOT, 'server', 'src', 'merge-trial.js'), oldDb, nwDb], { encoding: 'utf8', timeout: 60000 }), af = readAll(nwDb), mo = (mg.stdout || '') + (mg.stderr || '');
    ok(Rn.ok && mg.status === 0 && af.v.saves.UIDSECRETa.js === J9('ทดลองa') && af.v.saves.UIDSECRETa.sv === 9 && af.v.saves.ub.js === J9('ไฟb') && af.v.saves.uc.js === J9('ไฟc') && af.v.saves.ud.js === J9('ทดลองd') && af.v.saves.uz.js === J9('ไฟz') && af.v.saves.ue.js === J9('ไฟe'), 'ฐ9 รวมเซฟช่วงทดลอง: เลขรุ่นเซฟมากกว่าใช้ของช่วงทดลอง เท่ากันหรือน้อยกว่าใช้ของ Firebase บัญชีที่ Firebase ไม่มีใช้ของช่วงทดลอง เซฟเสียถูกข้าม', mo.slice(-200));
    ok(deepEq(af.v.market, { m2: { p: 2 } }) && af.v.ban.u9.by === 'a' && deepEq(readAll(oldDb).v, oldBefore.v) && /ช่วงทดลอง \(ใหม่กว่า\) 2 ใช้ของ Firebase 2 เซฟเสียข้าม 1/.test(mo) && !/SECRET|ทดลองa/.test(mo) && (!fs.existsSync(nwDb + '-wal') || fs.statSync(nwDb + '-wal').size === 0), 'ฐ10 ช่องอื่นไม่ถูกรวม ไฟล์ช่วงทดลองไม่ถูกแก้ ผลที่พิมพ์มีแต่ตัวเลข ไม่มีส่วนค้างนอกไฟล์หลัก', mo.slice(-200));
    const dnDb = newDb(), Rd = importDir(mkSrc({ 'giftall.json': { g1: { an: 1, msg: 'อีกประมาณ 10 นาที เกมจะรีเซ็ต', f: 'ผู้พัฒนา', by: 'o', t: 5, mig: 1 }, g2: { an: 1, msg: 'ประกาศทั่วไปของผู้พัฒนา', f: 'ผู้พัฒนา', by: 'o', t: 4 }, g3: { it: 'SECRETITEM', n: 2, by: 'o', t: 3 }, g4: { an: 1, msg: 'เตือนอีกครั้ง', f: 'ผู้พัฒนา', by: 'o', t: 6, mig: 1 }, g5: { mig: 1, it: 'x', t: 7 } }, 'saves.json': { ub: sv('คงเดิม', 3) } }), dnDb);
    const DN = path.join(ROOT, 'server', 'src', 'drop-notices.js'), dn1 = cp.spawnSync(process.execPath, ['--no-warnings', DN, dnDb], { encoding: 'utf8', timeout: 60000 }), dA = readAll(dnDb), dn2 = cp.spawnSync(process.execPath, ['--no-warnings', DN, dnDb], { encoding: 'utf8' }), dn3 = cp.spawnSync(process.execPath, ['--no-warnings', DN, path.join(base, 'ไม่มี.db')], { encoding: 'utf8' });
    ok(Rd.ok && dn1.status === 0 && /ออกจากฐานข้อมูลใหม่ 2 แถว/.test(dn1.stdout) && !/SECRET|อีกประมาณ/.test(dn1.stdout) && dA.v && Object.keys(dA.v.giftall).sort().join() === 'g2,g3,g5' && dA.v.giftall.g2.msg === 'ประกาศทั่วไปของผู้พัฒนา' && dA.v.giftall.g3.it === 'SECRETITEM' && dA.v.saves.ub.js === J9('คงเดิม') && dn2.status === 0 && /0 แถว/.test(dn2.stdout) && dn3.status === 1 && (!fs.existsSync(dnDb + '-wal') || fs.statSync(dnDb + '-wal').size === 0), 'ฐ21 ลบประกาศเตือนย้ายเซิร์ฟเวอร์ออกจากฐานข้อมูลใหม่: ลบเฉพาะแถวประกาศที่มีป้าย mig ประกาศอื่น ของขวัญ และเซฟอยู่ครบ รันซ้ำไม่ลบเพิ่ม ไม่พบไฟล์หยุด ผลที่พิมพ์มีแต่ตัวเลข', [dn1.stdout, dA.v && Object.keys(dA.v.giftall)]);
    const mg2 = cp.spawnSync(process.execPath, ['--no-warnings', path.join(ROOT, 'server', 'src', 'merge-trial.js'), path.join(base, 'ไม่มี.db'), nwDb], { encoding: 'utf8' }); ok(mg2.status === 1 && deepEq(readAll(nwDb).v, af.v), 'ฐ11 ไม่พบไฟล์ช่วงทดลอง: หยุด ไฟล์ใหม่ไม่เปลี่ยน');
    // สลับไฟล์ ด้วยตัวสั่งบริการจำลองที่เปิดโปรแกรมเซิร์ฟเวอร์ตัวจริง
    const sw = path.join(base, 'sw'), live = path.join(sw, 'live'), stage = path.join(sw, 'x-stage'), bak = path.join(sw, 'bak'), stf = path.join(sw, 'state'), pidf = path.join(sw, 'pid'), failf = path.join(sw, 'failstart'); [live, stage, bak].forEach(d => fs.mkdirSync(d, { recursive: true }));
    const pp = http.createServer(); await new Promise(r => pp.listen(0, '127.0.0.1', r)); const port = pp.address().port; await new Promise(r => pp.close(r));
    const ctl = path.join(sw, 'systemctl'); fs.writeFileSync(ctl, '#!/usr/bin/env bash\ncase "$1" in\n is-active) cat "' + stf + '" 2>/dev/null || echo inactive;;\n stop) if [ -f "' + pidf + '" ]; then kill "$(cat "' + pidf + '")" 2>/dev/null || true; rm -f "' + pidf + '"; fi; echo inactive > "' + stf + '";;\n start) if [ -f "' + failf + '" ]; then exit 1; fi; TH_TEST_AUTH=1 TH_HOST=127.0.0.1 TH_PORT=' + port + ' TH_DATA_DIR="' + live + '" setsid "' + process.execPath + '" --no-warnings "' + path.join(ROOT, 'server', 'src', 'server.js') + '" >/dev/null 2>&1 & echo $! > "' + pidf + '"; echo active > "' + stf + '";;\n daemon-reload) ;;\n show) grep "^Environment=" "' + path.join(sw, 'unit') + '/ipo-thai.service.d/limits.conf" 2>/dev/null || true;;\nesac\n', { mode: 0o755 });
    const E = { STAGE_DIR: stage, LIVE_DIR: live, BAK_DIR: bak, RUN_USER: '', SYSTEMCTL: ctl, PORT: String(port), UNIT_DIR: path.join(sw, 'ไม่มีโฟลเดอร์นี้') };
    const run = (act, env) => new Promise(r => cp.execFile('bash', [SWP], { encoding: 'utf8', timeout: 120000, env: Object.assign({}, process.env, E, { ACT: act }, env || {}) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'), up = async () => { try { const r = await fetch('http://127.0.0.1:' + port + '/status', { signal: AbortSignal.timeout(1500) }); return (await r.json()).ok === true; } catch (e) { return false; } };
    const rest = async p2 => { try { const r = await fetch('http://127.0.0.1:' + port + '/' + p2 + '.json', { signal: AbortSignal.timeout(3000) }); return r.status; } catch (e) { return -1; } };
    fs.copyFileSync(oldDb, path.join(live, 'game.db')); const oldSha = sha(path.join(live, 'game.db'));
    const st0 = await run('start'), u0 = await up(), x1 = (() => { fs.copyFileSync(nwDb, path.join(stage, 'game.db')); return 1; })(), want = sha(nwDb);
    const a1 = await run('swap', { WANT_SHA: want, WANT_ROWS: String(af.n) });
    ok(st0.st === 0 && u0 && x1 && a1.st === 1 && /ไม่ผ่าน: บริการยังทำงานอยู่/.test(a1.out) && sha(path.join(live, 'game.db')) !== want && fs.existsSync(path.join(stage, 'game.db')) && fs.readdirSync(bak).length === 0 && (await up()), 'ฐ12 สลับตอนบริการยังทำงาน: ไม่ทำ ไฟล์ไม่ถูกแตะ บริการยังตอบ', a1.out.slice(-120));
    const sA = await run('selftest');
    const a2 = await run('stop'), u2 = await up();
    const unitd = path.join(sw, 'unit'); fs.mkdirSync(unitd); const sB = await run('selftest', { UNIT_DIR: unitd }), lcf = path.join(unitd, 'ipo-thai.service.d', 'limits.conf');
    ok(sA.st === 1 && /ไม่ผ่าน: บริการยังทำงานอยู่/.test(sA.out) && a2.st === 0 && sB.st === 0 && /ผ่าน: เปิดบริการได้ หน้าสถานะตอบ แล้วหยุดได้ เพดานเครื่องต่อที่อยู่เดียว 300 /.test(sB.out) && (await up()) === false && sha(path.join(live, 'game.db')) === oldSha && fs.existsSync(lcf) && fs.readFileSync(lcf, 'utf8') === '[Service]\nEnvironment=TH_MAX_PER_IP=300\n' && fs.readdirSync(bak).length === 0, 'ฐ19 ทดสอบเปิดและหยุดบริการก่อนวันย้าย: ตอนบริการทำงานอยู่ไม่ทำ ตอนหยุดอยู่เปิดได้ หน้าสถานะตอบ แล้วหยุด ไฟล์เสริมเพดานการเชื่อมถูกเขียน ฐานข้อมูลไม่เปลี่ยน จบแล้วบริการหยุดอยู่', [sA.out.slice(-80), sB.out.slice(-160)]);
    const a3 = await run('swap', { WANT_SHA: 'a'.repeat(64), WANT_ROWS: String(af.n) }), a3b = await run('swap', { WANT_SHA: want }), a3c = await run('swap', { WANT_SHA: want, WANT_ROWS: '1', STAGE_DIR: live }), a3d = await run('ลบทุกอย่าง');
    ok(a2.st === 0 && u2 === false && [a3, a3b, a3c, a3d].every(a => a.st === 1 && /ไม่ผ่าน:/.test(a.out)) && fs.existsSync(path.join(live, 'game.db')) && fs.existsSync(path.join(stage, 'game.db')) && fs.readdirSync(bak).length === 0 && (await up()) === false, 'ฐ13 หยุดบริการได้ และลายนิ้วมือไม่ตรง ไม่บอกจำนวนแถว โฟลเดอร์พักผิด คำสั่งที่ไม่รู้จัก: ไม่สลับ ไม่เปิดบริการ ไฟล์อยู่ครบ', [a3.out, a3b.out, a3c.out, a3d.out].map(x => x.slice(0, 60)));
    fs.writeFileSync(failf, '1'); const a4 = await run('swap', { WANT_SHA: want, WANT_ROWS: String(af.n) }); fs.rmSync(failf);
    const bk4 = fs.readdirSync(bak), kept4 = bk4.length === 1 ? fs.readdirSync(path.join(bak, bk4[0])) : [];
    ok(a4.st === 1 && /ไม่ผ่าน: เปิดบริการไม่ได้/.test(a4.out) && /คืนไฟล์เดิมแล้ว/.test(a4.out) && sha(path.join(live, 'game.db')) === oldSha && kept4.includes('new-game.db') && sha(path.join(bak, bk4[0], 'new-game.db')) === want && (await up()) === false, 'ฐ14 เปิดบริการไม่ขึ้นหลังสลับ: คืนไฟล์เดิมเข้าที่ ไฟล์ใหม่ถูกเก็บไว้ไม่ลบ บริการยังหยุดอยู่ (ไม่เปิดด้วยฐานข้อมูลช่วงทดลอง)', a4.out.slice(-200));
    fs.mkdirSync(stage, { recursive: true }); fs.copyFileSync(nwDb, path.join(stage, 'game.db'));
    const a5 = await run('swap', { WANT_SHA: want, WANT_ROWS: String(af.n) }), u5 = await up(), bk5 = fs.readdirSync(bak).filter(d => d !== bk4[0]), keptOld = bk5.length === 1 && fs.existsSync(path.join(bak, bk5[0], 'game.db')) ? readAll(path.join(bak, bk5[0], 'game.db')) : { v: null };
    const S5 = await client(port, 'ub'), g5 = await S5.m.get(S5.r('saves/ub/js')); S5.m.thaiClose();
    ok(a5.st === 0 && /ผ่าน: สลับไฟล์แล้ว/.test(a5.out) && u5 && g5.val() === J9('ไฟb') && keptOld.v && keptOld.v.saves.ub.js === J9('ทดลองb') && !fs.existsSync(path.join(stage, 'game.db')) && !/SECRET/.test(a5.out), 'ฐ15 สลับสำเร็จ: บริการเปิดด้วยไฟล์ใหม่ ผู้เล่นอ่านเซฟของตัวเองจากไฟล์ใหม่ได้ ไฟล์เดิมถูกเก็บไว้ครบ ไม่ถูกลบ', a5.out.slice(-200));
    const a6 = await run('stop'); ok(a6.st === 0 && (await up()) === false && (await rest('saves')) === -1, 'ฐ16 หยุดบริการหลังทดสอบ ไม่เหลือโปรแกรมค้าง');
    // ลำดับจริงของวันย้าย: เตรียมโฟลเดอร์พัก ส่งไฟล์ ตรวจด้วย stage-check.sh (เปิดด้วยโปรแกรมเซิร์ฟเวอร์ตัวจริงบนพอร์ตพัก) แล้วจึงสลับด้วยลายนิ้วมือเดิม
    const pq = http.createServer(); await new Promise(r => pq.listen(0, '127.0.0.1', r)); const sport = pq.address().port; await new Promise(r => pq.close(r));
    const SE = { STAGE_DIR: stage, LIVE_DIR: live, NODE_BIN: process.execPath, REPO_DIR: ROOT, RUN_USER: '', STAGE_PORT: String(sport), NEED_MB: '1' };
    const scRun = (act, env) => new Promise(r => cp.execFile('bash', [SC], { encoding: 'utf8', timeout: 120000, env: Object.assign({}, process.env, SE, { ACT: act }, env || {}) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const nw2 = newDb(), R2 = importDir(mkSrc({ 'saves.json': { ub: sv('รอบสอง', 50), uq: sv('ใหม่q', 1) }, 'ban.json': { u9: { by: 'a', t: 1 } } }), nw2), want2 = sha(nw2);
    const p1 = await scRun('pre'); fs.copyFileSync(nw2, path.join(stage, 'game.db'));
    const p2 = await scRun('check', { WANT_SHA: want2, WANT_ROWS: String(R2.rows) }), shaAfter = fs.existsSync(path.join(stage, 'game.db')) ? sha(path.join(stage, 'game.db')) : '', walAfter = fs.existsSync(path.join(stage, 'game.db-wal')) ? fs.statSync(path.join(stage, 'game.db-wal')).size : 0;
    const p3 = await run('swap', { WANT_SHA: want2, WANT_ROWS: String(R2.rows) }), u7 = await up(), S7 = u7 ? await client(port, 'ub') : null, g7 = S7 ? await S7.m.get(S7.r('saves/ub/js')) : null; if (S7) S7.m.thaiClose();
    const p4 = await run('stop');
    ok(R2.ok && p1.st === 0 && p2.st === 0 && /ผ่าน: หยุดเซิร์ฟเวอร์พักแล้ว/.test(p2.out) && shaAfter === want2 && walAfter === 0 && p3.st === 0 && /ผ่าน: สลับไฟล์แล้ว/.test(p3.out) && u7 && g7 && g7.val() === J9('รอบสอง') && p4.st === 0 && (await up()) === false, 'ฐ20 ลำดับจริงของวันย้าย: หลังตัวตรวจโฟลเดอร์พักเปิดไฟล์ด้วยโปรแกรมเซิร์ฟเวอร์แล้ว ไฟล์ยังเป็นไบต์เดิม ไม่มีส่วนค้าง ตัวสลับจึงรับลายนิ้วมือเดิมและเปิดบริการด้วยไฟล์นั้นได้', [p1.out.slice(-60), p2.out.slice(-120), shaAfter === want2, walAfter, p3.out.slice(-160)]);
  });

  fs.rmSync(base, { recursive: true, force: true });
  console.log((fail ? 'ไม่ผ่าน: ' + fails.join(' / ') + '\n' : '') + 'ผ่าน ' + pass + ' ไม่ผ่าน ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
