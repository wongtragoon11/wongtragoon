#!/usr/bin/env node
/* ลองชุดทดสอบที่เพิ่งเขียนหรือเพิ่งแก้ซ้ำบน 10 เครื่องของ GitHub พร้อมกัน ก่อนส่งตรวจเต็มด้วย tools/gate-cloud.js (รอบ 273 เช็คลิสต์ข้อ 56)
   ใช้: node tools/gate-try.js t_step273,t_fix255        ส่งงานที่คอมมิตแล้ว รอผลไม่เกิน 9 นาที พิมพ์ว่าแต่ละชุดผ่านกี่เครื่องจาก 10 พร้อมข้อที่ตก
        node tools/gate-try.js t_step273,t_fix255 --wait  รอผลของงานเดิมต่อ ไม่ส่งใหม่ (ใส่ --sha รหัสคอมมิต เมื่องานนั้นส่งจากคอมมิตก่อนหน้า)
   ผ่านครบ 10 จาก 10 ทุกชุดจึงส่งตรวจเต็มได้ (กฎเหล็กข้อ 31 จดลงกระดานกลางให้เอง gate-cloud.js ไม่ยอมส่งถ้ายังไม่ผ่าน) ผลนี้ใช้ตัดสินลงเว็บไม่ได้ ไม่แตะ main ไม่แตะเว็บจริง */
'use strict';
const cp = require('child_process'), path = require('path'), REPO = path.join(__dirname, '..'), SLUG = 'wongtragoon11/wongtragoon';
const run = (c, a) => cp.execFileSync(c, a, { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000, maxBuffer: 64 * 1024 * 1024 }).trim();
const stop = m => { console.log('ไม่ผ่าน: ' + m); process.exit(1); }, sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const list = process.argv[2] || '', wait = process.argv.includes('--wait'); if (!/^[A-Za-z0-9_]+(,[A-Za-z0-9_]+)*$/.test(list)) stop('ใส่ชื่อชุดคั่นด้วยจุลภาค เช่น t_step273,t_fix255');
const at = process.argv.indexOf('--sha'), sha = run('git', ['rev-parse', at > 0 ? process.argv[at + 1] : 'HEAD']), ref = 'try/' + sha.slice(0, 12) + '/' + list;
if (!wait) { if (run('git', ['status', '--porcelain', '--untracked-files=no'])) stop('มีไฟล์ที่ยังไม่ได้คอมมิต'); /* รอบ 311 (B311-07): คอมมิตก่อนลงบัญชีล็อก ชุดที่ตรวจตัวล็อกตกครบ 10 เครื่องทั้งที่งานไม่เสีย */ if (cp.spawnSync(process.execPath, [path.join(__dirname, 'guards.js'), '--check'], { cwd: REPO, encoding: 'utf8', timeout: 120000 }).status !== 0) stop('บัญชีล็อกตัวกันไม่ตรงกับงาน รัน node tools/guards.js --write แล้วคอมมิตก่อน'); run('git', ['push', '-q', '-f', 'origin', 'HEAD:refs/heads/' + ref]); console.log('ส่งแล้ว ' + ref); }
const api = q => JSON.parse(run('gh', ['api', 'repos/' + SLUG + '/actions/' + q])), t0 = Date.now(); let id = 0, J = [];
for (;;) {
  try { if (!id) { const r = (api('runs?per_page=30&branch=' + encodeURIComponent(ref)).workflow_runs || [])[0]; if (r) id = r.id; } if (id) J = api('runs/' + id + '/jobs?per_page=30').jobs || []; } catch (e) { }
  if (J.length >= 10 && J.every(j => j.status === 'completed')) break; if (Date.now() - t0 > 540000) { console.log('ยังไม่เสร็จ เสร็จแล้ว ' + J.filter(j => j.status === 'completed').length + ' จาก 10 เครื่อง รันคำสั่งเดิมต่อท้ายด้วย --wait'); process.exit(2); } sleep(15000);
}
const S = {}, bad = [], more = []; for (const j of J) { let t = ''; try { t = run('gh', ['api', 'repos/' + SLUG + '/actions/jobs/' + j.id + '/logs']); } catch (e) { bad.push(j.name + ' อ่านบันทึกไม่ได้'); continue; } let n = 0, cur = '';
  for (const l0 of t.split('\n')) { const l = l0.replace(/^\S+Z /, ''), m = /^(ผ่าน|ไม่ผ่าน)\s+ด่าน \d+ .*?([A-Za-z0-9_]+\.js).* ใช้เวลา (\d+) วินาที/.exec(l); if (l.startsWith('@@ ')) { more.push(j.name.replace(/\D/g, '') + ' ' + l.slice(3, 1500)); continue; } if (m) { n++; cur = m[1] === 'ผ่าน' ? '' : m[2]; const s = S[m[2]] = S[m[2]] || { ok: 0, no: 0, sec: [], why: [] }; s[m[1] === 'ผ่าน' ? 'ok' : 'no']++; s.sec.push(+m[3]); } else if (cur && /^ {5}\S/.test(l) && S[cur].why.length < 12) S[cur].why.push(l.trim().slice(0, 700)); else if (!/^ {5}/.test(l)) cur = ''; }
  if (!n) bad.push(j.name + ' ไม่ได้รันชุดใดเลย (' + j.conclusion + ')'); }
let all = !bad.length; bad.forEach(b => console.log(b)); for (const k of Object.keys(S)) { const s = S[k]; if (s.no) all = false; console.log((s.no ? 'ตก ' : 'ผ่าน ') + k + ' ผ่าน ' + s.ok + ' จาก ' + (s.ok + s.no) + ' เครื่อง นาน ' + Math.min(...s.sec) + ' ถึง ' + Math.max(...s.sec) + ' วินาที'); s.why.forEach(w => console.log('     ' + w)); }
more.slice(0, 40).forEach(l => console.log('  เครื่อง ' + l)); if (!Object.keys(S).length) all = false;
// B292-03: ชุดที่ขอแต่ไม่ได้รันเลย หรือรันไม่ครบทุกเครื่อง ต้องไม่ถือว่าผ่าน
for (const w of list.split(',')) { const s = S[w + '.js'], n = s ? s.ok + s.no : 0; if (n < J.length) { all = false; console.log('ไม่ครบ ' + w + '.js ได้ผลแค่ ' + n + ' จาก ' + J.length + ' เครื่อง'); } } for (const j of J) if (j.conclusion !== 'success') all = false;
try { run('git', ['push', '-q', 'origin', ':refs/heads/' + ref]); } catch (e) { } /* จดเป็นรายชุด ชุดที่ผ่านครบ 10 เครื่องไม่ต้องลองใหม่เพราะชุดอื่นตก */ const full = !bad.length && J.length >= 10 ? Object.keys(S).filter(k => S[k].ok >= 10 && !S[k].no) : []; if (full.length) { try { const N = require('./gate-need'), B = require('./board'); if (!B.tried(N.passed(full.map(k => k.replace(/\.js$/, '')), sha), sha)) console.log('จดผลลงกระดานกลางไม่ได้ สั่งซ้ำด้วย --wait'); } catch (e) { console.log('จดผลลงกระดานกลางไม่ได้ ' + String(e && e.message || e).slice(0, 120)); } } console.log(all ? 'ผ่านครบทุกเครื่อง' : 'ยังไม่ครบ'); process.exit(all ? 0 : 1);
