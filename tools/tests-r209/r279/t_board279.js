// รอบ 279 กระดานกลางของทุกแชต (กฎสูงสุด ผู้บงการสั่ง 24 ธ.ค. 2569 12:08 12:21 และ 12:30) ทดสอบกับคลังจำลองในเครื่อง ไม่แตะ GitHub จริง ไม่เปิดเกม ราว 20 วินาที
// ใช้: node tools/tests-r209/r279/t_board279.js
'use strict';
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const REPO = path.join(__dirname, '..', '..', '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'board279-'));
const env = Object.assign({}, process.env, { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' }); for (const k of ['GITHUB_ACTIONS', 'IPO_NOBOARD', 'IPO_ROUND']) delete env[k]; // เครื่องของ GitHub ตั้งค่านี้ไว้ กระดานจะไม่ทำงาน ชุดทดสอบต้องเอาออก
const git = (d, ...a) => cp.execFileSync('git', a, { cwd: d, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(), P = r => path.join(TMP, 'c' + r);
const run = (r, ...a) => { const x = cp.spawnSync(process.execPath, ['tools/board.js', ...a], { cwd: P(r), env, encoding: 'utf8' }); return { code: x.status, out: (x.stdout || '') + (x.stderr || '') }; };
const par = L => Promise.all(L.map(([r, ...a]) => new Promise(res => { const c = cp.spawn(process.execPath, ['tools/board.js', ...a], { cwd: P(r), env }); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => res({ code, out: o })); })));
let ok = 0, bad = 0; const T = (n, c, i) => { c ? ok++ : bad++; console.log((c ? 'ผ่าน ' : 'ตก ') + n + (c ? '' : ' :: ' + JSON.stringify(i).slice(0, 700))); };
(async () => {
  git(TMP, 'init', '-q', '--bare', 'o.git'); const R = ['901', '902', '903'];
  git(TMP, 'clone', '-q', 'o.git', 'c901'); fs.mkdirSync(path.join(P('901'), 'tools')); fs.mkdirSync(path.join(P('901'), 'src')); fs.copyFileSync(path.join(REPO, 'tools/board.js'), path.join(P('901'), 'tools/board.js')); for (const f of ['src/a.js', 'src/b.js', 'index.html']) fs.writeFileSync(path.join(P('901'), f), 'x\n');
  git(P('901'), 'add', '-A'); git(P('901'), 'commit', '-qm', 'base'); git(P('901'), 'push', '-q', 'origin', 'HEAD:main'); for (const r of R.slice(1)) git(TMP, 'clone', '-q', '-b', 'main', 'o.git', 'c' + r); git(P('901'), 'fetch', '-q'); for (const r of R) git(P(r), 'checkout', '-q', '-B', 'round' + r, 'origin/main');
  const edit = (r, f) => { fs.appendFileSync(path.join(P(r), f), r + '\n'); };
  let a = run('901'), b;
  T('ก1 ยังไม่มีกระดาน เปิดดูได้ ไม่พัง และสร้างกระดานให้เอง', a.code === 0 && /เราคือรอบ 901/.test(a.out) && git(P('901'), 'ls-remote', '--heads', 'origin', 'chat-board').includes('chat-board'), a);
  edit('901', 'src/a.js'); edit('901', 'index.html'); git(P('901'), 'commit', '-qam', 'w'); run('901', 'doing', 'แก้เสียงรถ'); edit('902', 'src/a.js'); a = run('902');
  T('ก2 เห็นว่าแชตอื่นทำอะไร และเตือนว่าแก้ไฟล์เดียวกัน แม้ยังไม่คอมมิต ไม่นับไฟล์ที่สร้างเอง', /รอบ 901 แก้เสียงรถ/.test(a.out) && /ระวัง แก้ไฟล์เดียวกับรอบ 901 1 ไฟล์ src\/a\.js/.test(a.out) && !/index\.html/.test(a.out), a);
  const W = await par([].concat(...[1, 2, 3, 4, 5].map(i => R.map(r => [r, 'say', 'all', 'พร้อมกัน' + r + 'ก' + i])))); a = run('901', 'read'); b = run('902');
  const all = git(P('901'), 'ls-tree', '-r', '--name-only', 'origin/chat-board'), n = git(P('902'), 'ls-tree', '-r', '--name-only', 'origin/chat-board').split('\n').filter(f => /^msgs\//.test(f)).length;
  T('ข1 สามแชตฝากข้อความพร้อมกัน 15 ข้อความ ไม่มีข้อความหาย', W.every(x => x.code === 0) && n === 15 && ['901', '903'].every(r => [1, 2, 3, 4, 5].every(i => b.out.includes('พร้อมกัน' + r + 'ก' + i))) && !b.out.includes('พร้อมกัน902ก1'), { n, w: W.filter(x => x.code), all: all.length, b: b.out.slice(0, 400) });
  run('903', 'say', '901', 'ถึงเก้าศูนย์หนึ่งคนเดียว'); a = run('901'); b = run('902'); const a2 = run('901');
  T('ข2 ข้อความถึงแชตเดียว แชตอื่นไม่เห็น แสดงครั้งเดียว แล้วบอกว่ามีข้อความเดิมอ่านซ้ำได้', /ถึงเก้าศูนย์หนึ่งคนเดียว/.test(a.out) && !/ถึงเก้าศูนย์หนึ่งคนเดียว/.test(b.out) && !/ถึงเก้าศูนย์หนึ่งคนเดียว/.test(a2.out) && /อ่านซ้ำด้วย/.test(a2.out) && /ถึงเก้าศูนย์หนึ่งคนเดียว/.test(run('901', 'read').out), { a, b, a2 });
  const S = [['รหัสผ่านคือ abc123'], ['ส่งที่ me@example.com'], ['token=zzz9'], [''], ['ก'.repeat(701)]].map(([t]) => run('901', 'say', 'all', t).code);
  T('ข3 รหัสผ่าน อีเมล กุญแจ ข้อความว่าง และข้อความยาวเกิน ถูกปฏิเสธทุกแบบ', S.every(c => c === 1), S);
  a = await par([['901', 'main'], ['902', 'main'], ['903', 'main']]); const win = a.filter(x => x.code === 0).length; const wi = a.findIndex(x => x.code === 0), lo = R[(wi + 1) % 3];
  T('ค1 สามแชตจองคิวขึ้นเว็บพร้อมกัน ได้คิวแชตเดียว แชตอื่นเห็นคำว่าห้ามส่งเข้า main', win === 1 && a.filter(x => /ห้ามส่งเข้า main/.test(x.out)).length === 2 && /จองคิวขึ้นเว็บอยู่/.test(run(lo).out), a);
  run(R[wi], 'main', 'done'); b = run(lo); a = run(lo, 'main'); T('ค2 ขึ้นเสร็จแล้วคิวว่าง แชตอื่นรู้ว่าต้องรวม main ก่อน และจองต่อได้', /ขึ้นเว็บแล้ว/.test(b.out) && a.code === 0, { b, a });
  a = await par([['901', 'new', 'งานหนึ่ง'], ['902', 'new', 'งานสอง'], ['903', 'new', 'งานสาม']]); const no = a.map(x => (/คือ (\d+)/.exec(x.out) || [])[1]); T('ค3 ขอเลขรอบใหม่พร้อมกัน ได้เลขไม่ซ้ำและมากกว่าเลขที่มีอยู่', new Set(no).size === 3 && no.every(x => +x > 903), no);
  run('901', 'todo', 'งานย่อยหนึ่ง'); run('901', 'todo', 'งานย่อยสอง'); run('903', 'todo', 'งานของสาม'); b = run('902', 'done');
  T('ง1 แชตที่ทำเสร็จก่อนสั่งจบงาน กระดานบอกว่ายังจบไม่ได้ พร้อมรายการงานที่รอคนช่วย', /ยังจบไม่ได้ กฎสูงสุด/.test(b.out) && /งานย่อยหนึ่ง/.test(b.out) && /งานของสาม/.test(b.out), b);
  a = await par([['902', 'take', '1'], ['903', 'take', '1']]); T('ง2 สองแชตหยิบงานเดียวกันพร้อมกัน ได้แชตเดียว', a.filter(x => x.code === 0).length === 1 && a.filter(x => /ทำอยู่/.test(x.out)).length === 1, a);
  const h = a[0].code === 0 ? '902' : '903', q = h === '902' ? '903' : '902'; git(P(h), 'stash', '-q'); git(P(h), 'checkout', '-q', '-b', 'round901-help1'); a = run(h); b = run(h, 'gave', '1', 'สาขา round901-help1 ทดสอบแล้ว 5 ข้อ'); const o = run('901');
  T('ง3 อยู่ในสาขาที่ไปช่วย ยังเป็นรอบเดิมของตัวเอง ส่งงานคืนแล้วเจ้าของเห็นผล', new RegExp('เราคือรอบ ' + h).test(a.out) && b.code === 0 && new RegExp('งาน 1 รอบ ' + h + ' ช่วยเสร็จแล้ว: สาขา round901-help1').test(o.out), { a, b, o });
  a = run(q, 'take'); b = run(q, 'back', '2'); const c2 = run(h, 'take', '2'); T('ง4 ไม่ระบุเลข = หยิบของแชตที่ค้างเยอะที่สุดก่อน ส่งคืนแล้วคนอื่นหยิบต่อได้ ส่งงานที่ไม่ได้หยิบไม่ได้', /(งาน 2 ของรอบ 901|งาน 3 ของรอบ 903)/.test(a.out) && c2.code === 0 && run(q, 'gave', '2', 'ผล').code === 1, { a, b, c2 });
  edit('901', 'src/a.js'); git(P('901'), 'commit', '-qam', 'w2'); git(P('901'), 'push', '-q', 'origin', 'round901'); run('901', 'doing', 'ส่งแล้ว'); git(P('902'), 'checkout', '-q', '-f', 'round902'); git(P('902'), 'fetch', '-q', 'origin', 'round901'); git(P('902'), 'merge', '-q', '--no-edit', 'FETCH_HEAD'); fs.appendFileSync(path.join(P('902'), 'src/b.js'), 'z\n'); git(P('902'), 'commit', '-qam', 'b'); const m1 = run('902'); git(P('902'), 'checkout', '-q', '--detach'); const hd = run('902');
  T('ก3 รวมงานของอีกแชตเข้ามาแล้วไม่เตือนซ้ำว่าแก้ไฟล์เดียวกัน และอยู่นอกสาขาของรอบก็ยังเป็นรอบเดิม ไม่ขึ้นชื่อแปลกบนกระดาน', !/ระวัง แก้ไฟล์เดียวกับรอบ 901/.test(m1.out) && /เราคือรอบ 902/.test(hd.out) && !git(P('902'), 'ls-tree', '-r', '--name-only', 'origin/chat-board').includes('chats/HEAD'), { m1, hd });
  const js = "const B=require('./tools/board');"; cp.spawnSync(process.execPath, ['-e', js + "B.fails('abcdef0123456',[{k:'t_foot264',why:'ตก ก4 เสียงเท้าไม่ครบ ถาม me@x.co'}])"], { cwd: P('901'), env }); a = run(q);
  T('ง5 ด่านที่ตกของแชตหนึ่ง แชตอื่นเห็นว่าตกข้อไหน เพราะอะไร ไม่มีอีเมลหลุด', /งานรอบ 901 ตกด่าน 1 ข้อ/.test(a.out) && /t_foot264 ตก ก4/.test(a.out) && !/me@x/.test(a.out), a);
  a = run(q, 'help', '901'); T('ง6 ดูงานของแชตอื่นเพื่อช่วยจับผิดได้ เห็นไฟล์ที่เขาแก้', a.code === 0 && /สิ่งที่ต้องจับผิด/.test(a.out) && /src\/a\.js/.test(a.out), a);
  git(P('901'), 'remote', 'set-url', 'origin', path.join(TMP, 'none.git')); const t0 = Date.now(), x = cp.spawnSync(process.execPath, ['-e', js + 'console.log(JSON.stringify(B.auto()))'], { cwd: P('901'), env, encoding: 'utf8' }), ms = Date.now() - t0;
  T('จ1 ไม่มีเน็ต ตัวที่เครื่องมืออื่นเรียกไม่พัง ไม่ขวางงาน ตอบใน 3 วินาที', x.status === 0 && x.stdout.trim() === '[]' && ms < 3000, { x: x.stdout, e: x.stderr, ms });
  const y = cp.spawnSync(process.execPath, ['-e', js + 'console.log(JSON.stringify(B.auto()))'], { cwd: P('902'), env: Object.assign({}, env, { GITHUB_ACTIONS: 'true' }), encoding: 'utf8' }); T('จ2 บนเครื่องของ GitHub ไม่เขียนกระดาน', y.stdout.trim() === '[]', y.stdout);
  const PC = fs.readFileSync(path.join(REPO, 'tools/precheck.js'), 'utf8'), GC = fs.readFileSync(path.join(REPO, 'tools/gate-cloud.js'), 'utf8'), CM = fs.readFileSync(path.join(REPO, 'CLAUDE.md'), 'utf8');
  T('จ3 ตัวเช็คเร็วและตัวส่งด่านเรียกกระดานให้เองทุกครั้ง และกฎสูงสุดอยู่หัวไฟล์กฎก่อนกฎเหล็กข้อ 1', /require\('\.\/board'\)\.auto\(\)/.test(PC) && /require\('\.\/board'\)\.auto\(\)/.test(GC) && /B\.fails\(sha/.test(GC) && CM.indexOf('## กฎสูงสุด') > 0 && CM.indexOf('## กฎสูงสุด') < CM.indexOf('## 1. ') && ['12:08', '12:21', '12:30'].every(t => CM.slice(0, CM.indexOf('## 1. ')).includes(t)), '');
  fs.rmSync(TMP, { recursive: true, force: true }); console.log('== รอบ 279 กระดานกลาง ผ่าน ' + ok + ' ไม่ผ่าน ' + bad); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2); });
