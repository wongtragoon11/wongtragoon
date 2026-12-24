#!/usr/bin/env node
/* กติกาของสมุดเงิน สมุดของ และสมุดขั้นพลังข้อไหน ยังไม่เคยเกิดจริงในด่านเลย (รอบ 284)
   ทุกชุดที่เปิดเกมกับเซิร์ฟเวอร์ไทยเปิดสมุดทั้งสองเล่มไปด้วย (tools/tests-r209/r267/thmode.js) ผลด่านหลายเครื่องจึงบอกได้ว่าเหตุไหนเกิดกี่ครั้ง กติกาที่ไม่เคยเกิดคือกติกาที่ยังไม่ได้พิสูจน์กับเกมจริง
   ใช้: node tools/gate-cover.js [รหัสงาน]   ไม่ใส่ = งานล่าสุดของโฟลเดอร์นี้ ต้องมีผลด่านหลายเครื่องแล้ว ไม่ใช้ตัดสินว่าขึ้นเว็บได้หรือไม่ */
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), git = a => cp.execFileSync('git', a, { cwd: R, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const sha = git(['rev-parse', process.argv[2] || 'HEAD']), J = f => JSON.parse(fs.readFileSync(path.join(R, 'server/rules', f), 'utf8')), T = J('money-tables.json'), RU = { เงิน: require('../server/rules/money-rules.js')(T), ของ: require('../server/rules/item-rules.js')(T, J('item-tables.json')), ขั้นพลัง: require('../server/rules/realm-rules.js')(J('realm-tables.json')) }, got = { เงิน: {}, ของ: {}, ขั้นพลัง: {} };
git(['fetch', '-q', '--depth', '1', 'origin', '+refs/heads/gate-results:refs/remotes/origin/gate-results']); const dir = 'refs/remotes/origin/gate-results:r/' + sha; let L = []; try { L = git(['ls-tree', '--name-only', dir]).split('\n').filter(f => /^\d+\.json$/.test(f)); } catch (e) { }
if (!L.length) { console.log('ยังไม่มีผลด่านหลายเครื่องของงาน ' + sha.slice(0, 7)); process.exit(1); }
for (const f of L) for (const s of JSON.parse(git(['show', dir + '/' + f])).steps || []) for (const c of s.cov || []) { const m = /^วัดได้ เหตุของ(เงิน|ของ|ขั้นพลัง) (.*)$/.exec(c), a = m ? m[2].trim().split(' ') : []; for (let i = 0; i + 1 < a.length; i += 2) got[m[1]][a[i]] = (got[m[1]][a[i]] || 0) + +a[i + 1]; }
for (const k of Object.keys(RU)) { const all = Object.keys(RU[k]), no = all.filter(c => !got[k][c]); console.log('สมุด' + k + ' กติกา ' + all.length + ' ข้อ เกิดจริงในด่าน ' + (all.length - no.length) + ' ข้อ ยังไม่เคย ' + no.length + ' ข้อ: ' + no.map(c => c + ' (' + RU[k][c][0] + ')').join(', ')); }
