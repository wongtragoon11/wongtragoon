#!/usr/bin/env node
/* ตัวกันชุดทดสอบรอข้อความที่ไม่มีในเกมแล้ว (รอบ 266 กฎเหล็กข้อ 20 ผู้บงการสั่ง 22 ธ.ค. 2569 18:30 "ห้ามให้เห็นผิดอีกแม้แต่ครั้งเดียว" บั๊ก B266-11 เกิดซ้ำเป็น B266-15)
   อ่านรูปแบบค้นและข้อความไทยในชุดทดสอบทุกชุดของด่าน tools/gate.js แล้วดูว่าแต่ละท่อนยังมีอยู่ในข้อความของเกม (src/modern และ src/game) หรือไม่
   ใช้: node tools/testwords.js           แสดงท่อนที่ไม่พบในเกม
        node tools/testwords.js --check   ไม่ผ่านถ้ามีท่อนใหม่ที่ไม่อยู่ในรายการ tools/testwords-allow.json (precheck.js เรียกแบบนี้)
        node tools/testwords.js --write   เขียนรายการยกเว้นใหม่จากสภาพตอนนี้ ใช้ได้เฉพาะหลังด่านเต็มผ่านครบ และต้องอ่านทุกท่อนที่เพิ่ม
   ย่อหรือเปลี่ยนข้อความ ชื่อสถานที่ หรือหัวเมนูในเกมเมื่อไร ท่อนเดิมในชุดทดสอบจะไม่พบ ตัวนี้ฟ้องทันทีใน 5 วินาที ไม่ต้องรอด่านเต็มตก
   ข้อจำกัด: ท่อนที่ยังเหลืออยู่ที่อื่นในโค้ด (เช่นในคู่มือ) จับไม่ได้ ต้องรันชุดทดสอบของระบบที่แก้ด้วยเสมอ */
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..') + path.sep;
let acorn; try { acorn = require(path.join(__dirname, 'tests-r209/r236/node_modules/acorn')) } catch (e) { console.error('ยังไม่ได้ติดตั้งตัวตรวจ รัน: cd tools/tests-r209/r236 && npm install'); process.exit(2) }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
const each = (n, f, p) => { if (!n || typeof n.type !== 'string') return; if (f(n, p) === false) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && each(x, f, n)); else if (v && typeof v.type === 'string') each(v, f, n) } };
const NOV = /^((NB|GD|G|H|HB|TT|NEWSB|LT|KH|GH)\d+[A-Z]?|CRED|KNBY)$/, norm = s => s.replace(/\s+/g, ' ');
let corpus = '';
for (const f of walk(R + 'src/modern').concat(walk(R + 'src/game'), walk(R + 'server/panel'))) { // รอบ 349: ปุ่มของเมนูจัดการเซิร์ฟเวอร์มาจากเซิร์ฟเวอร์
  const raw = fs.readFileSync(f, 'utf8');
  if (/src[\\/]game[\\/]/.test(f)) { corpus += '\n' + raw.split('\n').filter(l => !/^\s*(\/\/|\/\*|NEWS\.push)/.test(l)).join('\n').replace(/\/\*[\s\S]*?\*\//g, ''); continue }
  let ast; try { ast = acorn.parse(raw, { ecmaVersion: 2024, sourceType: 'script', allowReturnOutsideFunction: true }) } catch (e) { console.log('อ่านไม่ได้ ' + f); process.exit(2) }
  each(ast, n => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && NOV.test(n.id.name)) return false; if (n.type === 'Literal' && typeof n.value === 'string') corpus += '\n' + n.value; if (n.type === 'TemplateElement') corpus += '\n' + n.value.cooked })
}
corpus = norm(corpus);
const gate = fs.readFileSync(R + 'tools/gate.js', 'utf8'), T = [...new Set([...gate.matchAll(/tools\/tests-r209\/[\w./-]+\.js/g)].map(m => m[0]))].filter(t => fs.existsSync(R + t) && !/(r279\/t_board279|r283\/t_golive283|r288\/t_guards288|r297\/t_book297|r321\/t_ways321|r403\/t_golive403|r403\/t_taste403|r406\/t_pack406|r408\/t_line408|r408\/t_swallow408)\.js$/.test(t)); // รอบ 408 สองชุดนี้ทดสอบตัวอ่านโค้ดกับตัวจดข้อผิดพลาด ข้อความอยู่ใน tools/linecheck.js และ tools/swallow.js // t_pack406 ทดสอบตัวจัดการชุดเสียง ข้อความเป็นของเครื่องมือ ไม่ใช่ของเกม  สองชุดของรอบ 403 ทดสอบเครื่องมือขึ้นเว็บกับบอทชิม ข้อความอยู่ใน tools/golive.js และ tools/taste.js // t_ways321 ทดสอบตัวล็อกตารางทางพัง (รอบ 321 ข้อความอยู่ใน tools/allways.js) // t_book297 ทดสอบทะเบียนเสียง (รอบ 297) ไม่ใช่ข้อความในเกม t_guards288 ทดสอบตัวล็อกตัวกัน (รอบ 288 ข้อความอยู่ใน tools/guards.js) t_golive283 ทดสอบเครื่องมือขึ้นเว็บ (รอบ 283) และ t_board279 ทดสอบกระดานกลางของแชต ข้อความอยู่ใน tools/board.js ไม่ใช่ในเกม
const hits = [];
for (const t of T) {
  let ast; try { ast = acorn.parse(fs.readFileSync(R + t, 'utf8'), { ecmaVersion: 2024, sourceType: 'script', allowHashBang: true, allowReturnOutsideFunction: true, locations: true }) } catch (e) { continue }
  const chk = (s, l) => s.split(/[\\^$.*+?()[\]{}|\/\d]+|\s{2,}/).map(x => norm(x).trim()).filter(x => x.length >= 5 && /[ก-๙]{4}/.test(x)).forEach(x => { if (!corpus.includes(x)) hits.push({ k: t.replace('tools/tests-r209/', '') + '|' + x, l }) });
  each(ast, n => {
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'T') { n.arguments.slice(1).forEach(a => each(a, q => { if (q.type === 'Literal' && q.regex) chk(q.regex.pattern, q.loc.start.line); else if (q.type === 'Literal' && typeof q.value === 'string') chk(q.value, q.loc.start.line) })); return false }
    if (n.type === 'Literal' && n.regex) chk(n.regex.pattern, n.loc.start.line)
  })
}
const seen = new Set(), H = hits.filter(h => !seen.has(h.k) && seen.add(h.k));
const AF = path.join(__dirname, 'testwords-allow.json');
if (process.argv.includes('--write')) { const items = {}; H.map(h => h.k).sort().forEach(k => { items[k] = 1 }); fs.writeFileSync(AF, JSON.stringify({ about: 'ท่อนข้อความในชุดทดสอบของด่านที่ไม่พบตรงตัวในข้อความของเกม เพราะเกมประกอบข้อความจากหลายส่วน (ชื่อสถานที่ ตัวเลข หน่วย) ตรวจกับผลด่านเต็มที่ผ่านครบแล้ว เพิ่มได้เฉพาะหลังชุดทดสอบนั้นผ่านจริง', items }, null, 1) + '\n'); console.log('เขียนรายการยกเว้น ' + H.length + ' ท่อน'); process.exit(0) }
if (process.argv.includes('--check')) { const allow = fs.existsSync(AF) ? JSON.parse(fs.readFileSync(AF, 'utf8')).items : {}, bad = H.filter(h => !(h.k in allow)); if (bad.length) { console.log('ไม่ผ่าน ชุดทดสอบรอข้อความที่ไม่มีในเกมแล้ว ' + bad.length + ' ท่อน แก้ชุดทดสอบให้ตรงข้อความใหม่ก่อน'); bad.slice(0, 30).forEach(h => console.log('  ' + h.k.replace('|', ' บรรทัด ' + h.l + ' «') + '»')); process.exit(1) } console.log('ผ่าน ชุดทดสอบ ' + T.length + ' ชุดไม่รอข้อความที่หายไปจากเกม'); process.exit(0) }
H.forEach(h => console.log(h.k.replace('|', ' บรรทัด ' + h.l + ' «') + '»')); console.log('รวม ' + H.length);
