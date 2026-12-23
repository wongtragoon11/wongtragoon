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
    const BO = path.join(ROOT, 'server', 'deploy', 'backup-offsite.sh'), SL = path.join(ROOT, 'server', 'deploy', 'snap-live.sh'), PW = 'รหัสทดสอบ-' + Date.now();
    const run = (file, env, cwd) => new Promise(r => cp.execFile('bash', [file], { encoding: 'utf8', timeout: 90000, cwd: cwd || base, env: Object.assign({}, process.env, env) }, (e, so, se) => r({ st: e ? (typeof e.code === 'number' ? e.code : 99) : 0, out: String(so || '') + String(se || '') })));
    const JB = JSON.stringify({ name: 'ทดสอบ', big: 'ข'.repeat(20000) }); const dd = path.join(base, 'bk-data'); fs.mkdirSync(dd); const db = path.join(dd, 'game.db');
    const R = importDir(mkSrc({ 'saves.json': { UIDSECRET1: { js: 'VALSECRET' + 'x'.repeat(4000), st: 5, sv: 1, dv: 'd', t: 1 }, ub: { js: JB, st: 5, sv: 1, dv: 'd1', t: 1700000000000 } }, 'ban.json': { u9: { by: 'a', t: 1 } } }), db);
    const S = createServer({ port: 0, testAuth: true, flushMs: 10, dataFile: db }); const port = await S.listen(); const A = await client(port, 'ub');
    await A.m.set(A.r('saves/ub'), { js: JB + '2', st: 5, sv: 2, dv: 'd1', t: A.m.serverTimestamp() });
    const out = path.join(base, 'bk-out'), r1 = await run(BO, { BACKUP_PASSWORD: PW, LOCAL_DB: db, OUT: out, GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' });
    const encs = fs.existsSync(out) ? fs.readdirSync(out).filter(f => /^thai-db-\d{4}-\d\d-\d\d_\d{4}\.db\.gz\.enc$/.test(f)) : [];
    ok(R.ok && r1.st === 0 && encs.length === 1 && new RegExp('สำรองเซิร์ฟเวอร์ไทยสำเร็จ .* จำนวนแถว ' + R.rows + ' ').test(r1.out) && /ถอดรหัสกลับแล้วตรง/.test(r1.out) && !/SECRET/.test(r1.out), 'ฏ1 สำรองขณะเซิร์ฟเวอร์เปิดฐานข้อมูลอยู่ ได้ไฟล์เข้ารหัส ผลที่พิมพ์ไม่มีรหัสบัญชีหรือค่า', r1.out.slice(-300));
    const g = await A.m.get(A.r('saves/ub/sv')); ok(g.val() === 2 && S.rules.errs === 0, 'ฏ2 เซิร์ฟเวอร์ยังทำงานปกติหลังถ่ายสำเนา');
    A.m.thaiClose(); await S.close();
    const rest = path.join(base, 'restored.db'), enc = encs.length ? path.join(out, encs[0]) : '';
    const d1 = cp.spawnSync('bash', ['-c', 'openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSWORD -in "$1" | gunzip > "$2"', 'x', enc, rest], { env: Object.assign({}, process.env, { BACKUP_PASSWORD: PW }), encoding: 'utf8' });
    const back = d1.status === 0 ? readAll(rest) : { v: null, n: -1 };
    ok(back.n === R.rows && back.v && back.v.saves.ub.js === JB + '2' && back.v.saves.ub.sv === 2 && back.v.saves.UIDSECRET1.st === 5 && back.v.ban.u9.by === 'a', 'ฏ3 ถอดรหัสไฟล์สำรองแล้วได้ฐานข้อมูลครบ รวมค่าที่เขียนก่อนถ่ายสำเนา', back.n);
    const buf = enc ? fs.readFileSync(enc) : Buffer.alloc(0); ok(buf.length > 16 && buf.indexOf('VALSECRET') < 0 && buf.indexOf('SQLite format') < 0, 'ฏ4 ไฟล์สำรองอ่านตรงๆ ไม่ได้ (เข้ารหัสแล้ว)');
    const r2 = await run(BO, { BACKUP_PASSWORD: '', LOCAL_DB: db, OUT: path.join(base, 'bk-out2') }); ok(r2.st === 1 && /BACKUP_PASSWORD/.test(r2.out) && !fs.existsSync(path.join(base, 'bk-out2')), 'ฏ5 ไม่มีรหัสผ่านไฟล์สำรอง หยุดและไม่สร้างไฟล์', r2.out.slice(-120));
    const r3 = await run(BO, { BACKUP_PASSWORD: PW, LOCAL_DB: path.join(base, 'ไม่มีไฟล์.db'), OUT: path.join(base, 'bk-out3') }); ok(r3.st === 1 && (!fs.existsSync(path.join(base, 'bk-out3')) || fs.readdirSync(path.join(base, 'bk-out3')).length === 0), 'ฏ6 ไม่พบฐานข้อมูล หยุดและไม่เหลือไฟล์สำรองปลอม', r3.out.slice(-160));
    const before = fs.readFileSync(db), s1 = await run(SL, { ACT: 'snap', LIVE_DB: db, SNAP_DB: path.join(dd, 'offsite-tmp.db'), NODE_BIN: process.execPath, RUN_USER: '' }), s2 = await run(SL, { ACT: 'snap', LIVE_DB: db, SNAP_DB: path.join(base, 'ชื่ออื่น.db'), NODE_BIN: process.execPath, RUN_USER: '' }), s3 = await run(SL, { ACT: 'ลบ', LIVE_DB: db, SNAP_DB: path.join(base, 'offsite-tmp.db'), NODE_BIN: process.execPath, RUN_USER: '' });
    ok([s1, s2, s3].every(s => s.st === 1 && /ไม่ผ่าน:/.test(s.out)) && before.equals(fs.readFileSync(db)) && fs.readdirSync(dd).filter(f => /offsite/.test(f)).length === 0, 'ฏ7 ตัวถ่ายสำเนาปฏิเสธโฟลเดอร์ของบริการจริง ชื่อไฟล์ผิด และคำสั่งที่ไม่รู้จัก ฐานข้อมูลจริงไม่เปลี่ยน', [s1.out, s2.out, s3.out].map(x => x.slice(0, 70)));
  });

  fs.rmSync(base, { recursive: true, force: true });
  console.log((fail ? 'ไม่ผ่าน: ' + fails.join(' / ') + '\n' : '') + 'ผ่าน ' + pass + ' ไม่ผ่าน ' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
