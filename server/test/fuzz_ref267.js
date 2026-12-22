'use strict';
// เครื่องมือวัดของรอบ 267 (ไม่อยู่ในด่าน ไม่ถูกโหลดโดยตัวเกม): เทียบผลการตัดสินของตัวประเมินกฎของเซิร์ฟเวอร์ไทย (server/src/rules.js) กับตัวจำลองกฎอิสระ บนไฟล์กฎจริง firebase.rules ด้วยคำสั่งสุ่ม
// ตัวจำลองอิสระคือแพ็กเกจ npm ชื่อ targaryen (ตัวทดสอบกฎของ Realtime Database) ไม่ได้เก็บไว้ในคลัง ติดตั้งในโฟลเดอร์นอกคลังก่อน: mkdir ~/refcheck && cd ~/refcheck && npm init -y && npm install targaryen
// ใช้: REF_DIR=~/refcheck node --no-warnings server/test/fuzz_ref267.js [เลขสุ่มเริ่ม=1] [จำนวนคำสั่ง=3000]   ผลบรรทัดสุดท้ายบอกจำนวนที่ตัดสินต่างกัน (diffs)
// ผลรอบ 267 (22 ธ.ค. 2569): เลขสุ่ม 1 ถึง 6 อย่างละ 4000 คำสั่ง รวม 24000 ต่างกัน 1 คำสั่ง (เลขสุ่ม 3: ลบลูกที่ไม่มีอยู่ใต้ค่าที่ไม่มีลูก ของเรายอมเพราะไม่มีอะไรเปลี่ยน ตัวจำลองไม่ยอม)
const fs = require('fs'), path = require('path'); const REPO = path.join(__dirname, '..', '..');
let targaryen; try { targaryen = require(path.join(process.env.REF_DIR || path.join(require('os').homedir(), 'refcheck'), 'node_modules', 'targaryen')); } catch (e) { console.error('ยังไม่ได้ติดตั้งตัวจำลองอิสระ ดูวิธีที่หัวไฟล์'); process.exit(2); }
const { Rules } = require(REPO + '/server/src/rules.js'); const { Store } = require(REPO + '/server/src/store.js'); const { Engine, BadReq } = require(REPO + '/server/src/core.js');
const RJ = JSON.parse(fs.readFileSync(REPO + '/firebase.rules', 'utf8'));
const OWNER = 'S8JVZuZeDTMN9pjXIbksw93gT5h1';
let seed = +(process.argv[2] || 1); const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; const pick = a => a[Math.floor(rnd() * a.length)];
const N = +(process.argv[3] || 3000);
const UIDS = ['ua', 'ub', 'uc', OWNER];
const WILD = { $uid: UIDS, $cell: ['1_1', '2_3', '10_10', 'xx', '-1_2'], $to: UIDS, $from: UIDS, $zone: ['city1', 'mwcar', ''], $gid: ['g1', 'g2'], $other: ['zz', 'hack'], };
const NOW = 1797900000000;
const LEAF = () => pick([NOW, NOW, NOW, NOW - 1000, NOW - 2000, NOW + 1000, NOW - 200000000, 0, 1, 5, 14, 59, 60, 100, 101, -1, 1000000, 10000001, 'a', 'บี', '', 'x'.repeat(25), 'x'.repeat(131), 'x'.repeat(41), true, false, 'kfist', 'ua', 'ub', OWNER, 1.5, '{"a":1}', 'city1', 'd1']);
const GOOD = { n: () => pick(['เอ', 'บี', 'a']), t: () => NOW, x: () => pick([1, 50, 399]), y: () => pick([2, 60]), m: () => pick(['hi', 'สวัสดี']), lv: () => pick([0, 5, 12, 14, 58]), k: () => pick(['kfist', 'trcharge']), l: () => 5, z: () => 'city1', js: () => '{"a":1}', st: () => pick([10, 11]), sv: () => pick([4, 5]), dv: () => 'd1', ow: () => 'd1', hand: () => 'h1', tm: () => 'ทีม', tt: () => 'ฉายา', ch: () => 'walk', by: () => pick(UIDS), adm: () => 1, a: () => 'w1', q: () => NOW, pv: () => pick([0, 1]), d: () => pick([1, 5]), c: () => pick([1, 'x']), s: () => pick([1, 'm']), r: () => 1, e: () => NOW + 1000, u: () => pick(UIDS), v: () => 1, id: () => 'i1', w: () => 1, h: () => 1, f: () => 1, g: () => 1, b: () => 1, p: () => 1, i: () => 1, o: () => pick(UIDS) };
let GOODP = 0.8, CURKEY = '';
function genVal(node, depth) {
  const kids = Object.keys(node).filter(k => k[0] !== '.');
  if (!kids.length || depth > 4 || rnd() < 0.04) return (GOOD[CURKEY] && rnd() < GOODP) ? GOOD[CURKEY]() : (rnd() < 0.06 ? null : LEAF());
  const o = {};
  for (const k of kids) {
    if (k[0] === '$') { const n = rnd() < 0.6 ? 1 : rnd() < 0.5 ? 0 : 2; for (let i = 0; i < n; i++) { const key = pick(WILD[k] || ['w1', 'w2']); if (key !== '') o[key] = genVal(node[k], depth + 1); } continue; }
    if (rnd() < 0.9) { const pk = CURKEY; CURKEY = k; o[k] = genVal(node[k], depth + 1); CURKEY = pk; }
  }
  if (rnd() < 0.03) o.hack = 1;
  for (const k of Object.keys(o)) if (o[k] === null || (typeof o[k] === 'object' && !Object.keys(o[k]).length)) delete o[k];
  return Object.keys(o).length ? o : (rnd() < 0.5 ? null : LEAF());
}
function genPath() {
  let node = RJ.rules; const p = []; const maxd = 1 + Math.floor(rnd() * 5);
  for (let d = 0; d < maxd; d++) {
    const kids = Object.keys(node).filter(k => k[0] !== '.'); if (!kids.length) break;
    let k = pick(kids); let key = k;
    if (k[0] === '$') { key = pick(WILD[k] || ['w1']); if (key === '') key = 'e'; }
    p.push(key); node = node[k]; if (k[0] !== '$') CURKEY = k;
  }
  return { p, node };
}
const clone = v => JSON.parse(JSON.stringify(v));
function run() {
  const R = new Rules(RJ); const store = new Store({}); const E = new Engine({ rules: R, store, now: () => NOW });
  let data = {};
  // สภาพเริ่มต้น
  const init = { admins: { ub: { p: { b: 1, g: 1, m: 1 }, n: 'บี' } }, saves: { ua: { js: '{"a":1}', st: 10, sv: 3 }, ub: { js: '{"a":2}', st: 55, sv: 9 } } };
  if (rnd() < 0.3) init.ban = { uc: { t: NOW - 5, by: OWNER } };
  if (rnd() < 0.5) init.presence = { '1_1': { ua: { n: 'เอ', x: 1, y: 2, t: NOW - 500 } } };
  if (rnd() < 0.5) init.worldchat = { ua: { n: 'เอ', m: 'hi', t: pick([NOW - 500, NOW - 5000]) } };
  if (rnd() < 0.5) init.online = { ua: { n: 'เอ', t: NOW - 100 }, ub: { n: 'บี', t: NOW - 100 } };
  E.write(null, Object.keys(init).map(k => ({ p: [k], v: init[k] })), { admin: true }); data = clone(init);
  let diffs = 0, allow = 0, deny = 0, reads = 0, skipped = 0; const out = [];
  for (let i = 0; i < N; i++) {
    let auth = pick([null, { uid: 'ua' }, { uid: 'ub' }, { uid: 'uc' }, { uid: OWNER }, { uid: 'ua' }, { uid: 'ub' }]);
    const { p, node } = genPath(); const kind = rnd();
    const inPath = p.filter(x => UIDS.includes(x)); if (inPath.length && rnd() < 0.6) auth = { uid: pick(inPath) };
    const db = targaryen.database(RJ, data, NOW).as(auth);
    if (kind < 0.12) { // อ่าน
      let mine; try { mine = R.canRead(store, auth, NOW, p); } catch (e) { mine = 'ERR ' + e.message; }
      let ref; try { ref = db.read('/' + p.join('/'), NOW).allowed; } catch (e) { skipped++; continue; }
      reads++; if (mine !== ref) { diffs++; out.push({ op: 'read', auth: auth && auth.uid, p: p.join('/'), mine, ref }); }
      continue;
    }
    let ops, tres;
    if (kind < 0.25) { // หลายช่อง
      const kids = Object.keys(node).filter(k => k[0] !== '.' && k[0] !== '$'); if (kids.length < 2) { i--; if (rnd() < 0.3) i++; continue; }
      const patch = {}; const n = 1 + Math.floor(rnd() * 3); for (let j = 0; j < n; j++) { const k = pick(kids); patch[k] = rnd() < 0.15 ? null : genVal(node[k], 2); }
      ops = Object.keys(patch).map(k => ({ p: p.concat(k), v: patch[k] }));
      try { tres = db.update('/' + p.join('/'), clone(patch), NOW); } catch (e) { skipped++; continue; }
    } else {
      const v = rnd() < 0.12 ? null : genVal(node, 0); ops = [{ p, v }];
      try { tres = db.write('/' + p.join('/'), clone(v), undefined, NOW); } catch (e) { skipped++; continue; }
    }
    let mine, err = null; try { E.write(auth, clone(ops), { dry: true }); mine = true; } catch (e) { if (e instanceof BadReq) { mine = false; err = e.code + ' ' + (e.at || '') + ' ' + (e.why || ''); } else throw e; }
    const ref = tres.allowed;
    if (mine !== ref) { diffs++; if (out.length < 12) out.push({ old: store.get(ops[0].p.slice(0, 2)), auth: auth && auth.uid, ops, mine, err, ref, info: String(tres.info).split('\n').filter(l => /false|=> |Error|error/.test(l)).slice(0, 14).join(' | ').slice(0, 900) }); }
    if (mine) allow++; else deny++;
    if (mine && ref && rnd() < 0.7) { E.write(auth, clone(ops)); data = store.get([]) ? clone(store.get([])) : {}; }
  }
  return { diffs, allow, deny, reads, skipped, out };
}
const r = run(); console.log(JSON.stringify({ seed: +(process.argv[2] || 1), N, diffs: r.diffs, allow: r.allow, deny: r.deny, reads: r.reads, skipped: r.skipped }));
for (const o of r.out.slice(0, +(process.argv[4] || 4))) console.log(JSON.stringify(o).slice(0, 1500));
if (R_ERR()) console.log('rule internal errs');
function R_ERR() { return false; }
