// รอบ 289 ตัวล็อกของกฎเหล็กข้อ 31 (ผู้บงการสั่ง 24 ธ.ค. 2569 18:06 ให้เป็นข้อห้ามเด็ดขาด) ไม่เปิดเกม ไม่ใช้เน็ต
// ใช้: node tools/tests-r209/r289/t_lock289.js
'use strict';
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), REPO = path.join(__dirname, '..', '..', '..'), N = require(path.join(REPO, 'tools/gate-need.js'));
let ok = 0, no = 0; const T = (n, c, i) => { if (c) ok++; else { no++; console.log('  FAIL ' + n + (i === undefined ? '' : ' ' + JSON.stringify(i).slice(0, 500))); } };
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8'), A = 'tools/tests-r209/r1/t_a1.js', B = 'server/test/t_b1.js', G = `['ก', ['--no-warnings', '${A}', 'index.html'], o => 1], ['ข', ['${B}'], o => 1], ['ค', ['tools/precheck.js'], o => 1]`, b = f => ({ [A]: 'a'.repeat(40), [B]: 'b'.repeat(40) })[f] || '';
const ask = (changed, tries) => N.need({ gate: G, changed, blob: b, tries: tries || [] }).join();
T('ก1 ชุดที่แก้และยังไม่เคยลองซ้ำ ถูกล็อกทุกชุด', ask([A, B, 'src/game/x.js']) === A + ',' + B, ask([A, B]));
T('ก2 ลองซ้ำผ่านด้วยเนื้อไฟล์เดียวกัน ปล่อยเฉพาะชุดนั้น', ask([A, B], [{ k: 't_a1', b: 'a'.repeat(40) }]) === B);
T('ก3 แก้ชุดหลังลองซ้ำ เนื้อไฟล์เปลี่ยน ถูกล็อกใหม่', ask([A], [{ k: 't_a1', b: 'c'.repeat(40) }]) === A);
T('ก4 ชื่อชุดอื่นที่เนื้อไฟล์ตรงกันใช้แทนไม่ได้ และผลที่รูปผิดไม่ทำให้พัง', ask([A], [{ k: 't_b1', b: 'a'.repeat(40) }, null, {}]) === A);
T('ก5 ไม่ได้แก้ชุดทดสอบ ไม่ล็อก แก้ไฟล์ที่ไม่ใช่ชุดในด่านก็ไม่ล็อก', ask(['index.html', 'tools/precheck.js', 'tools/tests-r209/r1/m_ruler.js']) === '');
T('ก6 อ่านเนื้อไฟล์ไม่ได้ ถือว่ายังไม่ผ่าน', N.need({ gate: G, changed: [A], blob: () => '', tries: [{ k: 't_a1', b: '' }] }).length === 1);
{ const L = N.suites(rd('tools/gate.js')); T('ก7 หาชุดจากรายการด่านจริงได้ครบ ไฟล์มีอยู่จริงทุกชุด', L.length >= 60 && L.every(f => fs.existsSync(path.join(REPO, f))), L.filter(f => !fs.existsSync(path.join(REPO, f)))); }
{ const C = rd('tools/gate-cloud.js'), i = C.indexOf("require('./gate-need').now("), j = C.indexOf("'HEAD:refs/heads/' + tmpRef"), k = C.indexOf("B.pull()"); T('ข1 ตรวจเต็มถามกระดานล่าสุดและล็อกก่อนส่งเสมอ ไม่มีตัวเลือกให้ข้าม', i > 0 && j > i && k > 0 && k < i && !/--(force|skip|no-lock)/.test(C)); }
T('ข2 ลองซ้ำผ่านครบ 10 เครื่องเท่านั้นจึงจดลงกระดาน', /!bad\.length && J\.length >= 10 \? Object\.keys\(S\)\.filter\(k => S\[k\]\.ok >= 10 && !S\[k\]\.no\) : \[\]/.test(rd('tools/gate-try.js')) && /'tries', 14/.test(rd('tools/board.js')));
// ทะเบียนบั๊ก: แถวใหม่ต้องมีหลักฐานต้นเหตุ
{ const row = (c, g) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'reg-')), 'r.md'); fs.writeFileSync(f, '| B289-99 | 289 | อาการ | ' + c + ' | ห้ามทำซ้ำ | ' + g + ' |\n'); const r = cp.spawnSync(process.execPath, [path.join(REPO, 'tools/tests-r209/r251/t_reg251.js'), f], { encoding: 'utf8' }); return r.status; }, S = 'tools/tests-r209/r251/t_reg251.js';
  T('ค1 แถวใหม่ที่มีหลักฐานต้นเหตุและบอกว่ารุ่นก่อนแก้ตก ผ่าน', row('วัดได้ 90 จาก 109 ครั้ง', S + ' ข้อ ก รุ่นก่อนแก้ตก') === 0); T('ค2 ไม่บอกหลักฐานของต้นเหตุ ไม่ผ่าน', row('น่าจะเพราะเครื่องช้า', S + ' ข้อ ก รุ่นก่อนแก้ตก') === 1); T('ค3 ไม่บอกว่ารุ่นก่อนแก้ตก ไม่ผ่าน', row('วัดได้ 90 จาก 109 ครั้ง', S) === 1); }
T('ง1 กฎเหล็กข้อ 31 อยู่ใน CLAUDE.md เป็นข้อห้ามเด็ดขาด พร้อมไฟล์ข้อจำกัดของเกม', /^31\. ข้อห้ามเด็ดขาด/m.test(rd('CLAUDE.md')) && /40 ก้าว/.test(rd('docs/rules/game-limits.md')) && /18:06/.test(rd('docs/rules/standing-orders-r289.md')));
console.log('== รอบ 289 ตัวล็อกดูต้นเหตุก่อนทำ ผ่าน ' + ok + ' ไม่ผ่าน ' + no); process.exit(no ? 1 : 0);
