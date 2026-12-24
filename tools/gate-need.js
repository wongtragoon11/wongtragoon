'use strict';
/* กฎเหล็กข้อ 31 ข้อสาม (ผู้บงการสั่ง 24 ธ.ค. 2569 18:06 ให้เป็นข้อห้ามเด็ดขาด): ชุดทดสอบที่เขียนใหม่หรือแก้ ต้องผ่านการลองซ้ำ 10 จาก 10 เครื่องด้วยไฟล์เดียวกันก่อน จึงส่งตรวจเต็มได้
   gate-cloud.js ใช้ need() เป็นตัวล็อกก่อนส่ง  gate-try.js จดผลที่ผ่านครบลงกระดานกลาง (board.js tries) แชตที่รวมงานไปจึงไม่ต้องลองซ้ำอีก  ข้อทดสอบ tools/tests-r209/r289/t_lock289.js ไม่ถูกโหลดโดยตัวเกม */
const cp = require('child_process'), fs = require('fs'), path = require('path'), REPO = path.join(__dirname, '..');
const git = a => { try { return cp.execFileSync('git', a, { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000, maxBuffer: 64 * 1024 * 1024 }).trim(); } catch (e) { return ''; } };
const name = f => path.basename(f, '.js');
// ทุกชุดทดสอบที่อยู่ในรายการด่าน
const suites = gate => [...new Set([...gate.matchAll(/'((?:tools\/tests-r209|server\/test)\/[\w/.-]+\.js)'/g)].map(m => m[1]))];
// gate ข้อความของ tools/gate.js  changed ไฟล์ที่ต่างจาก main  blob(ไฟล์) รหัสเนื้อไฟล์  tries ผลลองซ้ำที่ผ่านครบ [{ k ชื่อชุด, b รหัสเนื้อไฟล์ }]
const need = ({ gate, changed, blob, tries }) => suites(gate).filter(f => changed.includes(f)).filter(f => { const b = blob(f); return !b || !tries.some(t => t && t.k === name(f) && t.b === b); });
const gateText = () => fs.readFileSync(path.join(REPO, 'tools/gate.js'), 'utf8'), blob = f => git(['rev-parse', 'HEAD:' + f]);
const now = tries => need({ gate: gateText(), changed: git(['diff', '--name-only', 'origin/main...HEAD']).split('\n'), blob, tries: tries || [] });
const passed = (names, at) => suites(gateText()).filter(f => names.includes(name(f))).map(f => ({ k: name(f), b: git(['rev-parse', (at || 'HEAD') + ':' + f]) })).filter(x => x.b);
module.exports = { name, suites, need, now, passed };
