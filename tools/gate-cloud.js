#!/usr/bin/env node
/* ส่งงานไปรันด่านบนหลายเครื่องของ GitHub (รอบ 279 ผู้บงการสั่ง 24 ธ.ค. 2569 11:35 "จัดทำเลย ฉันคิดว่ามันจะเร็วขึ้น" และให้ทุกแชตปฏิบัติ) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   ใช้: node tools/gate-cloud.js                 ตรวจงานล่าสุดที่คอมมิตแล้ว: รันตัวเช็คเร็ว ส่งขึ้นสาขาชั่วคราว gate/... รอผลไม่เกิน 9 นาที แล้วพิมพ์สรุปสั้น
        node tools/gate-cloud.js --wait          รอผลของงานล่าสุดต่อ (ไม่ส่งใหม่) ใช้เมื่อครั้งก่อนขึ้นว่ายังไม่เสร็จ
        node tools/gate-cloud.js --check         ดูว่างานล่าสุดมีผลผ่านแล้วหรือยัง และ main ยังไม่เดินหน้าไป ใช้ก่อนส่งเข้า main ทุกครั้ง ไม่ส่งอะไร ไม่รอ
        node tools/gate-cloud.js --times         เก็บเวลาจริงของแต่ละด่านจากผลล่าสุดลง tools/gate-times.json ให้แบ่งงานรอบหน้าเท่ากันขึ้น
   ผ่านแล้วขึ้นบรรทัดสุดท้ายว่า ผ่านทุกด่าน เหมือน node tools/gate.js ผลผูกกับรหัสคอมมิต แก้ไฟล์แล้วคอมมิตใหม่ต้องตรวจใหม่เสมอ
   ไม่แตะ main ไม่แตะเว็บจริง ไม่แตะเซิร์ฟเวอร์เกม */
'use strict';
const cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const REPO = path.join(__dirname, '..'), ARG = process.argv.slice(2), MAXW = 9 * 60000;
const git = (a, o) => cp.execFileSync('git', a, Object.assign({ cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 240000, maxBuffer: 64 * 1024 * 1024 }, o || {})).trim();
const tryGit = a => { try { return git(a); } catch (e) { return null; } };
const stop = m => { console.log('ไม่ผ่าน: ' + m); process.exit(1); };
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const sha = git(['rev-parse', 'HEAD']); let tmpRef = 'gate/' + sha.slice(0, 12);
// ผลของทุกเครื่องอยู่ที่ gate-results:r/รหัสงาน/เลขส่วน.json ครบทุกส่วนจากการรันครั้งเดียวกันแล้ว รวมด้วย gate.js --sum (ขาดด่านเดียว ซ้ำด่านเดียว คนละรุ่น หรือ main เดินหน้าไปแล้ว = ไม่ผ่าน)
let got = [];
function result() {
  if (tryGit(['fetch', '-q', '--depth', '1', 'origin', '+refs/heads/gate-results:refs/remotes/origin/gate-results']) === null) return null;
  const dir = 'refs/remotes/origin/gate-results:r/' + sha, L = (tryGit(['ls-tree', '--name-only', dir]) || '').split('\n').filter(f => /^\d+\.json$/.test(f));
  got = L.map(f => { try { return JSON.parse(git(['show', dir + '/' + f])); } catch (e) { return null; } }).filter(Boolean);
  const run = got.reduce((a, p) => Math.max(a, +p.run || 0), 0); got = got.filter(p => (+p.run || 0) === run); const n = got.length ? got[0].n : 0; if (!(n > 0) || got.length < n) return null;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-sum-')), f = path.join(d, 'sum'); got.forEach(p => fs.writeFileSync(path.join(d, p.part + '.json'), JSON.stringify(p)));
  cp.spawnSync(process.execPath, ['tools/gate.js', '--sum', d, '--of', String(n), '--json', f], { cwd: REPO, encoding: 'utf8', timeout: 240000 });
  let R = null; try { R = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { } fs.rmSync(d, { recursive: true, force: true }); if (!R) stop('รวมผลของทุกเครื่องไม่ได้'); R.run = run; return R;
}
const mn = s => (s >= 90 ? Math.round(s / 60) + ' นาที' : Math.round(s) + ' วินาที');
function show(r) {
  const L = r.fails || [];
  L.slice(0, 12).forEach(f => { console.log('ไม่ผ่าน ' + String(f.name).slice(0, 160) + ' (' + f.why + ')'); (f.lines || []).slice(0, 8).forEach(l => console.log('     ' + l.slice(0, 220))); });
  if (L.length > 12) console.log('และอีก ' + (L.length - 12) + ' เรื่อง');
  console.log('รหัสงาน ' + sha.slice(0, 7) + ' เครื่องที่ใช้นานสุด ' + mn(r.wall || 0) + ' ถ้ารันเครื่องเดียวต้องใช้ ' + mn(r.sum || 0) + (r.run ? ' บันทึกงานเลขที่ ' + r.run : ''));
  if (!r.ok) try { // บอกทุกแชตว่าตกข้อไหน และเทียบว่าข้อเดียวกันเคยตกในงานของแชตอื่นไหม (กฎสูงสุดข้อช่วยกันจับผิด)
    const B = require('./board'), K = f => String((/([\w-]+)\.js\)/.exec(f.name) || [, f.name])[1]).slice(0, 60); B.pull(); const old = B.read().fails.filter(x => x.r !== B.who());
    for (const f of L) for (const x of old) for (const y of x.list) if (y.k === K(f)) console.log('ข้อนี้เคยตกในงานรอบ ' + x.r + ' รหัส ' + x.sha + ': ' + y.why); B.fails(sha, L.map(f => ({ k: K(f), why: (f.lines || []).filter(l => /ตก |FAIL|ไม่ผ่าน/.test(l)).concat(f.why)[0] })));
  } catch (e) { }
  console.log(r.ok ? 'ผ่านทุกด่าน (' + r.n + ' ด่าน จาก ' + r.parts + ' เครื่อง) ลงเว็บได้เมื่อผู้บงการสั่ง ด้วย node tools/golive.js (บอกผู้เล่นก่อน กฎเหล็กข้อ 28)' : 'ไม่ผ่าน ' + L.length + ' เรื่อง ห้ามลงเว็บ');
  return r.ok ? 0 : 1;
}
const mainOk = () => { if (tryGit(['fetch', '-q', 'origin', 'main']) === null) stop('ดึงรุ่นล่าสุดของ main จาก GitHub ไม่ได้'); return tryGit(['merge-base', '--is-ancestor', 'origin/main', 'HEAD']) !== null; };
const dirty = () => git(['status', '--porcelain', '--untracked-files=no']);
if (ARG.includes('--times')) {
  const r = result(); if (!r || !Array.isArray(r.steps) || !r.steps.length) stop('ยังไม่มีผลของงานนี้');
  const f = path.join(__dirname, 'gate-times.json'), o = (() => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return {}; } })();
  r.steps.forEach(s => { if (s.ok && s.sec >= 0 && s.part) o[s.k] = Math.max(1, s.sec); }); fs.writeFileSync(f, JSON.stringify(Object.fromEntries(Object.entries(o).sort()), null, 1) + '\n'); console.log('เก็บเวลาของ ' + r.steps.length + ' ด่านแล้ว'); process.exit(0);
}
if (ARG.includes('--check')) {
  if (dirty()) stop('มีไฟล์ที่แก้แล้วยังไม่ได้คอมมิต ผลที่มีจึงไม่ใช่ผลของไฟล์ตอนนี้');
  const r = result(); if (!r) stop('งาน ' + sha.slice(0, 7) + ' ยังไม่มีผลด่าน รัน node tools/gate-cloud.js ก่อน'); process.exit(show(r));
}
if (!ARG.includes('--wait')) {
  if (dirty()) stop('มีไฟล์ที่แก้แล้วยังไม่ได้คอมมิต คอมมิตก่อน เพราะเครื่องของ GitHub เห็นเฉพาะงานที่คอมมิตแล้ว');
  if (!fs.existsSync(path.join(REPO, '.github/workflows/gate.yml'))) stop('สาขานี้ยังไม่มี .github/workflows/gate.yml รวมงานรอบ 279 เข้ามาก่อน');
  if (!mainOk()) stop('main เดินหน้าไปแล้ว รวม origin/main เข้ามาก่อนแล้วค่อยตรวจ ไม่อย่างนั้นด่านสุดท้ายตกแน่');
  const old = result(); if (old && !ARG.includes('--again')) { console.log('งานนี้เคยตรวจแล้ว'); process.exit(show(old)); }
  // B292-05: เครื่องของ GitHub เห็นแค่งานนี้ ไม่มี origin/main และไม่มีประวัติเก่า ตัวเช็คเร็วต้องผ่านในสภาพนั้นก่อน ไม่อย่างนั้นด่านตกแน่ (ที่เก็บชั่วคราวใช้ข้อมูลร่วมกับของจริง ไม่คัดลอก)
  { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-gh-')); let r = null;
    try { cp.execFileSync('git', ['init', '-q', '--bare', d], { stdio: 'pipe' }); fs.writeFileSync(path.join(d, 'objects/info/alternates'), path.resolve(REPO, git(['rev-parse', '--git-common-dir']), 'objects') + '\n'); fs.writeFileSync(path.join(d, 'shallow'), sha + '\n'); fs.writeFileSync(path.join(d, 'HEAD'), sha + '\n'); fs.copyFileSync(path.resolve(REPO, git(['rev-parse', '--git-path', 'index'])), path.join(d, 'index'));
      r = cp.spawnSync(process.execPath, ['tools/precheck.js', '--only-new'], { cwd: REPO, env: Object.assign({}, process.env, { GIT_DIR: d, GIT_WORK_TREE: REPO }), encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 }); } catch (e) { r = { status: 1, stdout: String(e && e.message || e) }; } finally { fs.rmSync(d, { recursive: true, force: true }); }
    if (r.status !== 0) { console.log(((r.stdout || '') + (r.stderr || '')).split('\n').filter(l => /^ *(ตก|ไม่ผ่าน)|rror/.test(l)).slice(0, 12).map(l => l.slice(0, 260)).join('\n')); stop('ตัวเช็คเร็วไม่ผ่านในสภาพเครื่องของ GitHub (ไม่มี origin/main ไม่มีประวัติเก่า) แก้ก่อน'); } }
  const pc = cp.spawnSync(process.execPath, ['tools/precheck.js'], { cwd: REPO, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 }); if (pc.status !== 0) { console.log(((pc.stdout || '') + (pc.stderr || '')).split('\n').filter(l => /ตก|ไม่ผ่าน|rror/.test(l)).slice(0, 12).map(l => l.slice(0, 260)).join('\n')); stop('ตัวเช็คเร็ว precheck.js ไม่ผ่าน แก้ก่อน (กฎเหล็กข้อ 14)'); }
  // กฎเหล็กข้อ 31 (ข้อห้ามเด็ดขาด ผู้บงการสั่ง 24 ธ.ค. 2569 18:06): ห้ามใช้การตรวจเต็มหาว่าชุดทดสอบใหม่เสียตรงไหน
  { const B = require('./board'); B.pull(); const N = require('./gate-need').now(B.read().tries); if (N.length) stop('ห้ามส่ง (กฎเหล็กข้อ 31) (กฎเหล็กข้อ 33) มี ' + N.length + ' ชุดที่ยังไม่ผ่านการลองซ้ำ 10 จาก 10 เครื่องด้วยไฟล์ปัจจุบัน สั่งก่อน: node tools/gate-try.js ' + N.map(require('./gate-need').name).slice(0, 12).join(',') + (N.length > 12 ? ' (ขาดหลายชุด ใช้ node tools/soak.js --run)' : '')); const O = require('./gate-need').staleNow(B.read().tries); if (O.length) stop('ผลลองซ้ำของ ' + O.length + ' ชุดอยู่บนกระดานอย่างเดียวเกิน 7 วัน (กระดานเก็บ 14 วัน) เก็บลงไฟล์ก่อน: node tools/soak.js --write แล้วคอมมิต'); }
  // กฎเหล็กข้อ 38 (ผู้บงการสั่ง 25 ธ.ค. 2569 05:38): แชตที่ไปได้ไกลที่สุดขึ้นเว็บก่อน ส่งตรวจเต็มซ้อนกันช้าทั้งคู่ (เครื่องมี 20 งานหนึ่งใช้ 16) และแชตหน้าขึ้นแล้วผลของเราใช้ไม่ได้ (B307-01) อ่านกระดานไม่ได้ไม่ขวาง
  { const a = require('./board').ahead(); if (a) stop('ยังไม่ส่ง (กฎเหล็กข้อ 38) รอบ ' + a.r + ' ไปได้ไกลกว่าเรา: ' + a.say + '\nรอให้เขาขึ้นก่อน'  + '\nจะขึ้นพร้อมกัน: รวมงาน ' + a.sha + ' ของเขาเข้ามา แล้วสั่งใหม่ได้ทันที\nเขาขึ้นเสร็จ ตกด่าน เงียบเกิน 40 นาที หรือตรวจผ่านเกิน 10 นาทีแล้วยังไม่ขึ้น สั่งใหม่ได้เลย ระหว่างนี้ทำงานของตัวเองต่อจนลองซ้ำผ่าน'); }
  // กฎเหล็กข้อ 44 (ผู้บงการ 25 ธ.ค. 2569 22:03 และ 23:00): ล็อกชุดแล้วห้ามพ่วงงานเพิ่ม ยังไม่ได้ล็อก = ล็อกที่งานนี้
  { const x = require('./board').frozen(sha); if (x.length) stop('ห้ามส่ง (กฎเหล็กข้อ 44) ล็อกชุดไว้แล้ว แต่มีงานพ่วงเพิ่ม ' + x.length + ' รายการ: ' + x.slice(0, 5).join(' / ') + '\nกลับไปที่ชุดที่ล็อก ใส่ได้เฉพาะการแก้สิ่งที่ทำให้ชุดนั้นตก งานที่พ่วงมาไปรอบหน้า'); }
  // กฎเหล็กข้อ 41 (ผู้บงการสั่ง 25 ธ.ค. 2569 13:33 และ 13:38): งานก่อนหน้าในประวัติของงานนี้ตรวจแล้ว ด่านที่ไม่มีอะไรที่มันอ่านเปลี่ยนใช้ผลเดิม ที่เหลือตรวจใหม่ เครื่องคิดเอง ไม่มีตัวเลือกให้แชต  ตกแล้วยังไม่ได้แก้ ส่งซ้ำไม่ได้
  { const b = require('./gate-same').base(sha, tryGit, Date.now()), r = b && cp.spawnSync(process.execPath, ['tools/gate.js', '--plan', b.sha], { cwd: REPO, encoding: 'utf8', timeout: 120000 }); let P = null; try { P = JSON.parse(r.stdout); } catch (e) { }
    if (P && P.same.length) stop('ด่านที่ตกในงาน ' + b.sha.slice(0, 7) + ' ยังไม่ได้แก้ ไม่มีอะไรที่ด่านนั้นอ่านเปลี่ยน: ' + P.same.join(' ') + ' หาต้นเหตุก่อน ห้ามสั่งซ้ำจนผ่าน (กฎเหล็กข้อ 33)');
    if (P && P.use > 0) { tmpRef += '/' + b.sha; console.log('ใช้ผลเดิมของงาน ' + b.sha.slice(0, 7) + ' ' + P.use + ' ด่าน ตรวจใหม่ ' + P.run + ' ด่าน (กฎเหล็กข้อ 41)'); } }
  try { git(['push', '-q', 'origin', 'HEAD:refs/heads/' + tmpRef]); } catch (e) { stop('ส่งงานขึ้น GitHub ไม่ได้ ' + String((e && e.stderr) || e).split('\n')[0].slice(0, 200)); }
  console.log('ส่งแล้ว รหัสงาน ' + sha.slice(0, 7)); if (ARG.includes('--go')) process.exit(0);
}
require('./board').auto().forEach(l => console.log(l)); // กฎสูงสุด: ทุกแชตเชื่อมถึงกัน
const t0 = Date.now(), had = ARG.includes('--again') ? (result() || {}).run : null;
for (;;) { const r = result(); if (r && !(had && r.run === had)) process.exit(show(r)); if (Date.now() - t0 > MAXW) break; sleep(15000); }
{ const F = [].concat(...got.map(p => p.steps.filter(q => !q.ok).map(q => q.k.split('/').pop()))); console.log('ยังไม่เสร็จ ได้ผลแล้ว ' + got.length + ' เครื่อง' + (F.length ? ' ตกแล้ว ' + F.join(' ') : '') + ' รัน node tools/gate-cloud.js --wait เพื่อรอต่อ'); process.exit(2); }
