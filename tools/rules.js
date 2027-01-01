#!/usr/bin/env node
// รอบ 366 (กฎเหล็กข้อ 53): เครื่องจำกฎแทนแชต ไม่ต้องอ่านกฎทั้งเล่ม
// ใช้: node tools/rules.js              กฎและบั๊กเก่าที่เกี่ยวกับไฟล์ที่กำลังแก้ (เทียบกับ main)
//      node tools/rules.js ชื่อไฟล์หรือคำ   ค้นตามไฟล์หรือคำ
//      node tools/rules.js 45  หรือ  ล45   ฉบับเต็มของกฎเหล็กข้อ 45 หรือเช็คลิสต์ข้อ 45
//      node tools/rules.js --write        สร้างสารบัญใน CLAUDE.md ใหม่ (หลังเพิ่มกฎใน docs/rules/core-full.md)
//      node tools/rules.js --check        ตัวล็อก: สารบัญครบ CLAUDE.md ไม่บวม กฎใหม่มีตัวล็อกจริง (precheck.js เรียก)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = path.join(__dirname, '..'), FULL = 'docs/rules/core-full.md', TOP = 'CLAUDE.md', MAX = 70000, FROM = 52, MARK = '<!-- สารบัญ สร้างด้วย node tools/rules.js --write ห้ามแก้ด้วยมือ -->';
const rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const sec = (t, n) => { const i = t.search(new RegExp('^## ' + n + '\\. ', 'm')); if (i < 0) return ''; const j = t.slice(i + 3).search(/^## /m); return j < 0 ? t.slice(i) : t.slice(i, i + 3 + j); };
// แยกเป็นข้อ บรรทัดย่อหน้าที่ตามมานับเป็นของข้อเดิม
const items = s => { const o = []; for (const l of s.split('\n').slice(1)) { const m = /^(\d+)\. (.*)$/.exec(l); if (m) o.push({ n: +m[1], t: m[2] }); else if (o.length && /^\s+\S/.test(l)) o[o.length - 1].t += '\n' + l; } return o; };
const load = t => ({ rule: items(sec(t, 1)), list: items(sec(t, 8)) });
const short = t => { t = t.split('\n')[0].replace(/^\((?:รอบ|ข้อ)[^)]*\)\s*/, ''); t = t.split(/ \((?:ผู้บงการ|รอบ|B\d|ต่อ|คำสั่ง)|: | \(/)[0]; if (t.length > 72) { const k = t.lastIndexOf(' ', 72); t = t.slice(0, k > 30 ? k : 72); } return t.trim(); };
const index = F => MARK + '\n\n## 1. กฎเหล็ก (ชื่อย่อ ฉบับเต็ม node tools/rules.js เลขข้อ)\n\n' + F.rule.map(q => q.n + '. ' + short(q.t)).join('\n') + '\n\n## 8. เช็คลิสต์ความผิดพลาดที่เคยเกิด (ชื่อย่อ ฉบับเต็ม node tools/rules.js ลเลขข้อ)\n\n' + F.list.map(q => q.n + '. ' + short(q.t)).join('\n') + '\n';
// เลขกฎต้องเรียง 1 ถึงข้อสุดท้าย เลขที่จองไว้และยังเป็นร่าง (docs/rules/ชื่อ-ruleเลข-draft.md มีบรรทัดขึ้นต้นด้วยเลขนั้น) ไม่นับว่าหาย (B389-04)
const holes = (F, dir) => { const D = dir || path.join(R, 'docs/rules'), has = new Set(F.rule.map(q => q.n)), o = []; for (let n = 1; n <= Math.max(0, ...has); n++) if (!has.has(n) && !fs.readdirSync(D).some(f => f.endsWith('rule' + n + '-draft.md') && new RegExp('^' + n + '\\. ', 'm').test(fs.readFileSync(path.join(D, f), 'utf8')))) o.push(n); return o; };
function check() {
  const o = [], t = rd(TOP), F = load(rd(FULL)); if (F.rule.length < 54 || F.list.length < 114) o.push('ฉบับเต็มอ่านได้ไม่ครบ กฎ ' + F.rule.length + ' เช็คลิสต์ ' + F.list.length); for (const n of holes(F)) o.push('กฎเหล็กข้อ ' + n + ' หายไปจากฉบับเต็ม และไม่มีร่างที่จองเลขนี้');
  if (t.slice(t.indexOf(MARK)) !== index(F)) o.push('สารบัญใน CLAUDE.md ไม่ตรงกับฉบับเต็ม รัน node tools/rules.js --write');
  const b = Buffer.byteLength(t); if (b > MAX) o.push('CLAUDE.md หนัก ' + b + ' ไบต์ เกิน ' + MAX + ' ทุกแชตต้องโหลดทั้งไฟล์ ย้ายเนื้อไปที่ ' + FULL);
  for (const w of ['src/game/security-guard.js', 'firebase.rules', 'firestore.rules', 'src/game/lock.json', 'tools/golive.js', 'tools/board.js', 'ความลับ', 'ไม่ผ่านห้ามลงเว็บ', 'เสร็จแล้วหยุด', 'ผู้บงการติดตั้งเองได้ทุกอย่าง ไม่เว้นแม้แต่อันเดียว']) if (!t.includes(w)) o.push('CLAUDE.md ขาดเรื่องที่ต้องเห็นเสมอ: ' + w);
  for (const q of F.rule) if (q.n >= FROM) { const m = /ตัวล็อก([^]*)$/.exec(q.t), fl = m ? m[1].match(/(?:tools|server|src|docs)\/[\w./-]+\.(?:js|tsv|json|lock)/g) || [] : []; if (!fl.length || fl.some(f => !fs.existsSync(path.join(R, f)))) o.push('กฎเหล็กข้อ ' + q.n + ' ยังไม่มีตัวล็อกที่มีอยู่จริง (กฎเหล็กข้อ 53)'); }
  return o;
}
const git = a => { const r = cp.spawnSync('git', a, { cwd: R, encoding: 'utf8', maxBuffer: 1 << 25 }); return r.status === 0 ? r.stdout : ''; };
const changed = () => [...new Set((git(['diff', '--name-only', 'origin/main']) + git(['ls-files', '-o', '--exclude-standard'])).split('\n'))].filter(f => /\.(js|yml|sh|txt|rules)$/.test(f) && !/^index|tests-r209\/ffb/.test(f));
// ข้อที่เอ่ยถึงไฟล์หรือคำนั้น เรียงข้อที่เอ่ยหลายไฟล์ก่อน แล้วข้อใหม่ก่อน
function find(words) {
  const F = load(rd(FULL)), K = [...new Set(words.map(w => path.basename(w).replace(/\.(js|yml|sh|txt)$/, '')))].filter(w => w.length > 2 && !/^(index|gate|build-state|update-why|REGIONS)$/.test(w)), hit = t => K.filter(w => t.includes(w)).length;
  const L = []; for (const [k, p] of [['rule', ''], ['list', 'ล']]) for (const q of F[k]) { const s = hit(q.t); if (s) L.push({ id: p + q.n, n: q.n, s, t: q.t }); }
  const B = rd('docs/rules/bug-registry.md').split('\n').filter(l => /^\| B\d/.test(l) && hit(l)).slice(-8).map(l => { const c = l.split('|').map(x => x.trim()); return c[1] + ' ' + (c.find(x => /^ห้าม/.test(x)) || c[3] || '').slice(0, 200); });
  return { K, L: L.sort((a, b) => b.s - a.s || b.n - a.n), B };
}
module.exports = { check, holes, find, changed, load, index, short, FULL, TOP };
if (require.main === module) {
  const A = process.argv.slice(2);
  if (A[0] === '--write') { const t = rd(TOP), i = t.indexOf(MARK); if (i < 0) { console.log('ไม่ผ่าน ไม่พบเครื่องหมายสารบัญใน CLAUDE.md'); process.exit(1); } fs.writeFileSync(path.join(R, TOP), t.slice(0, i) + index(load(rd(FULL)))); console.log('เขียนสารบัญแล้ว CLAUDE.md หนัก ' + fs.statSync(path.join(R, TOP)).size + ' ไบต์'); }
  else if (A[0] === '--check') { const o = check(); console.log(o.length ? 'ไม่ผ่าน ' + o.length + ' ข้อ\n  ' + o.join('\n  ') : 'ผ่าน กฎครบ สารบัญตรง กฎใหม่มีตัวล็อก'); process.exit(o.length ? 1 : 0); }
  else if (/^ล?\d+$/.test(A[0] || '')) { const l = A[0][0] === 'ล', q = load(rd(FULL))[l ? 'list' : 'rule'].find(x => x.n === +A[0].replace('ล', '')); console.log(q ? (l ? 'เช็คลิสต์ข้อ ' : 'กฎเหล็กข้อ ') + q.n + ' ' + q.t : 'ไม่มีข้อนี้'); }
  else { const w = A.length ? A : changed(); if (!w.length) { console.log('ยังไม่ได้แก้ไฟล์ไหน ใส่ชื่อไฟล์หรือคำที่จะค้น'); process.exit(0); } const r = find(w); console.log('เกี่ยวกับ ' + r.K.join(' ')); r.L.slice(0, 10).forEach(q => console.log('- ข้อ ' + q.id + ' ' + q.t.replace(/\n/g, ' ').slice(0, 420) + (q.t.length > 420 ? ' (เต็ม: node tools/rules.js ' + q.id + ')' : ''))); if (r.L.length > 10) console.log('อีก ' + (r.L.length - 10) + ' ข้อ: ' + r.L.slice(10).map(q => q.id).join(' ')); if (r.B.length) console.log('บั๊กเก่าของไฟล์นี้\n' + r.B.map(b => '- ' + b).join('\n')); }
}
