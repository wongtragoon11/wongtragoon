#!/usr/bin/env node
/* เครื่องของ GitHub แต่ละเครื่องส่งผลด่านส่วนของตัวเองขึ้นสาขา gate-results (รอบ 279) ใช้ใน .github/workflows/gate.yml เท่านั้น
   ไม่มีเครื่องรวมผลแยก เพราะตอนเครื่องเต็ม 20 งาน เครื่องรวมผลต้องต่อคิวรอ (วัดจริง 24 ธ.ค. 2569 12:08 รอ 3 นาทีครึ่ง) แชตที่สั่งเป็นคนรวมผลเองด้วย tools/gate-cloud.js
   หลายเครื่องส่งพร้อมกัน ชนกันแล้วดึงใหม่ทำซ้ำ ครบทุกส่วนแล้วเครื่องสุดท้ายลบสาขาชั่วคราว gate/... ให้ */
'use strict';
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), E = process.env;
const [file] = process.argv.slice(2), url = 'https://x-access-token:' + E.TOK + '@github.com/' + E.GITHUB_REPOSITORY, sha = E.GITHUB_SHA, part = +E.PART, n = +E.PARTS;
const J = (() => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { part, n, sha, steps: [], dead: 1 }; } })(); // เครื่องนี้พังก่อนได้ผล: ส่งผลว่างไว้ ผู้รวมจะเห็นว่าด่านของเครื่องนี้ไม่ได้รัน
J.run = E.GITHUB_RUN_ID; J.t = Date.now();
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
for (let k = 0; k < 14; k++) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'put-')), G = a => cp.execFileSync('git', a, { cwd: d, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 90000 });
  try {
    G(['init', '-q']); G(['config', 'user.name', 'gate']); G(['config', 'user.email', 'gate@users.noreply.github.com']); G(['remote', 'add', 'o', url]);
    if (G(['ls-remote', '--heads', 'o', 'gate-results'])) { G(['fetch', '-q', '--depth', '1', 'o', 'gate-results']); G(['checkout', '-q', '-b', 'r', 'FETCH_HEAD']); } else G(['checkout', '-q', '--orphan', 'r']);
    const R = path.join(d, 'r'), dir = path.join(R, sha); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, part + '.json'), JSON.stringify(J));
    const age = q => { let t = 0; for (const f of fs.readdirSync(path.join(R, q))) try { t = Math.max(t, JSON.parse(fs.readFileSync(path.join(R, q, f), 'utf8')).t || 0); } catch (e) { } return t; };
    for (const q of fs.readdirSync(R)) if (q !== sha && Date.now() - age(q) > 5 * 86400000) fs.rmSync(path.join(R, q), { recursive: true, force: true }); // เก็บผล 5 วัน
    G(['add', '-A']); G(['commit', '-q', '-m', 'ผลด่าน ' + sha.slice(0, 7) + ' ส่วนที่ ' + part]); G(['push', '-q', 'o', 'r:gate-results']); console.log('ส่งผลแล้ว');
    if (fs.readdirSync(dir).length >= n) try { G(['push', '-q', 'o', ':' + E.GITHUB_REF]); } catch (e) { } process.exit(0);
  } catch (e) { sleep(500 + Math.random() * 1500 * (k + 1)); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
console.log('ส่งผลไม่ได้'); process.exit(1);
