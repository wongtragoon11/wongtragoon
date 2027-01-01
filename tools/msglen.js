#!/usr/bin/env node
/* ตัววัดความยาวข้อความในโลกปัจจุบัน (รอบ 266 กฎเหล็กข้อ 19 ข้อความในเกมต้องกระชับ ผู้บงการสั่ง 22 ธ.ค. 2569 14:51 และ 14:53)
   อ่านโค้ดจริงทุกไฟล์ใน src/modern หาทุกจุดที่เกมพูด (tell say) หัวเมนู (menu) และรายการเมนู (t:) แล้วคิดความยาวมากสุดที่ผู้เล่นได้ยิน (รวมทุกทางเลือกในเงื่อนไข ส่วนที่เป็นตัวแปรนับ 8 ตัวอักษร)
   ใช้: node tools/msglen.js            แสดงข้อความที่ยาวเกินเพดาน เรียงจากยาวไปสั้น
        node tools/msglen.js --check    ไม่ผ่านถ้ามีข้อความยาวเกินเพดานที่ไม่ได้อยู่ในรายการยกเว้น tools/msglen-allow.json (precheck.js เรียกแบบนี้)
   ชนิด: say พูด / menu หัวเมนู / item รายการเมนู / str ข้อความที่เก็บหรือคืนค่าไว้ให้จุดอื่นพูด (ไม่นับข่าว คู่มือ คำอธิบายกฎ และข้อความในบันทึกข้อผิดพลาด)
   เพดาน: โลกปัจจุบัน พูด 60 หัวเมนู 40 รายการเมนู 80 ตัวอักษร (ที่มา docs/reports/message-style-r266.md) / โลกผู้ฝึกตนและส่วนกลาง (รอบ 267) พูด 120 หัวเมนู 80 รายการเมนู 120 */
'use strict';
const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..'), MOD = path.join(REPO, 'src/modern');
let acorn; try { acorn = require(path.join(__dirname, 'tests-r209/r236/node_modules/acorn')) } catch (e) { console.error('ยังไม่ได้ติดตั้งตัวตรวจ รัน: cd tools/tests-r209/r236 && npm install'); process.exit(2) }
const LIM = { say: 60, menu: 40, item: 80, str: 60 }, DYN = 8;
// ที่ที่ไม่ใช่ข้อความระหว่างเล่น: ข่าว F5 คู่มือ U หัวข่าว (ตัวแปร NB GD G H TT ตามด้วยเลขรอบ) คำอธิบายกฎ ข้อทดสอบตัวเอง บันทึกข้อผิดพลาด
const NOVAR = /^((NB|GD|G|H|HB|TT|HEAD|CRED|LT|GT|GLN|NW|KH|GH|AR|PK)\d+[A-Z]?|NB|LT|LF|LN|CRED|HEAD|ALLT|selfT)$/, NOCALL = /^(R|R9|rule|T|bad|er|dvBad|note|bugLog|test|error|includes|replace|RegExp|querySelector|match|indexOf|startsWith|split)$/, NOPROP = /^(h|b|d|c|src|cr|id|re|rx)$/;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
const each = (n, f, p) => { if (!n || typeof n.type !== 'string') return; f(n, p); for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && each(x, f, n)); else if (v && typeof v.type === 'string') each(v, f, n) } };
function scan(file) {
  const src = fs.readFileSync(file, 'utf8'), ast = acorn.parse(src, { ecmaVersion: 2024, sourceType: 'script', locations: true, allowReturnOutsideFunction: true });
  const VAR = {}, out = [];
  each(ast, n => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) (VAR[n.id.name] = VAR[n.id.name] || []).push(n.init); if (n.type === 'FunctionDeclaration' && n.id) (VAR[n.id.name] = VAR[n.id.name] || []).push(n) });
  // คืน [ความยาวมากสุด, ข้อความตัวอย่าง] seen กันวนซ้ำ
  const ev = (e, d) => {
    if (!e || d > 7) return [DYN, '…'];
    if (e.type === 'Literal') return typeof e.value === 'string' ? [e.value.length, e.value] : typeof e.value === 'number' ? [3, String(e.value)] : [0, ''];
    if (e.type === 'TemplateLiteral') return e.quasis.map(q => [q.value.cooked.length, q.value.cooked]).concat(e.expressions.map(x => ev(x, d + 1))).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, '']);
    if (e.type === 'BinaryExpression' && e.operator === '+') { const a = ev(e.left, d), b = ev(e.right, d); return [a[0] + b[0], a[1] + b[1]] }
    if (e.type === 'ConditionalExpression') { const a = ev(e.consequent, d), b = ev(e.alternate, d); return a[0] >= b[0] ? a : b }
    if (e.type === 'LogicalExpression') { const a = ev(e.left, d), b = ev(e.right, d); return a[0] >= b[0] ? a : b }
    if (e.type === 'SequenceExpression') return ev(e.expressions[e.expressions.length - 1], d);
    if (e.type === 'Identifier') { const v = VAR[e.name]; if (v && v.length === 1 && !/Function/.test(v[0].type)) { const t = v[0].type; if (t === 'Literal' || t === 'BinaryExpression' || t === 'TemplateLiteral' || t === 'ConditionalExpression') return ev(v[0], d + 1) } return [DYN, '…'] }
    if (e.type === 'CallExpression') {
      const c = e.callee; if (c.type === 'Identifier' && c.name === 'how9') { const a = ev(e.arguments[0], d), b = ev(e.arguments[1], d); return a[0] >= b[0] ? a : b }
      if (c.type === 'Identifier' && c.name === 'String') return ev(e.arguments[0], d);
      if (c.type === 'Identifier' && VAR[c.name] && VAR[c.name].length === 1) { const f = VAR[c.name][0]; if (/Function/.test(f.type)) { if (f.body.type !== 'BlockStatement') return ev(f.body, d + 1); let best = [DYN, '…']; each(f.body, n => { if (n.type === 'ReturnStatement' && n.argument) { const r = ev(n.argument, d + 1); if (r[0] > best[0]) best = r } }); return best } }
      return [DYN, '…'] }
    return [DYN, '…'] };
  const MARK = [];
  const add = (k, n, a) => { MARK.push(a); const [len, t] = ev(a, 0); if (len > LIM[k]) out.push({ k, len, f: path.relative(REPO, file).replace('src/modern/systems/', ''), l: n.loc.start.line, t: t.replace(/\s+/g, ' '), s: a.start, e: a.end }) };
  each(ast, n => {
    if (n.type === 'CallExpression') { const c = n.callee, nm = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && c.property.type === 'Identifier' ? c.property.name : ''; if ((nm === 'tell' || nm === 'say' || nm === 'TL' /* รอบ 384 TL ของระบบงาน พูดเหมือน tell แต่ปรับคำตามเมือง */) && n.arguments.length) add('say', n, n.arguments[0]); else if (nm === 'menu' && n.arguments.length) add('menu', n, n.arguments[0]) }
    if (n.type === 'ObjectExpression') { const p = n.properties.find(q => q.type === 'Property' && !q.computed && (q.key.name === 't' || q.key.value === 't')), o = n.properties.some(q => q.type === 'Property' && !q.computed && (q.key.name === 'a' || q.key.name === 'f')); if (p && o) add('item', n, p.value) }
  });
  // str: ข้อความที่เหลือ เดินพร้อมบรรพบุรุษ เอาเฉพาะก้อนข้อความนอกสุด ไม่ซ้ำกับสามชนิดบน
  const used = new Set(MARK), isS = e => e && (e.type === 'Literal' ? typeof e.value === 'string' : e.type === 'TemplateLiteral' || (e.type === 'BinaryExpression' && e.operator === '+' && (isS(e.left) || isS(e.right))));
  const go = (n, up) => { if (!n || typeof n.type !== 'string' || used.has(n)) return;
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && NOVAR.test(n.id.name)) return;
    if (n.type === 'CallExpression') { const c = n.callee, nm = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && c.property.type === 'Identifier' ? c.property.name : ''; if (NOCALL.test(nm)) return; if (nm === 'push' && c.type === 'MemberExpression' && c.object.type === 'Identifier' && /^(F|o|is|O|p|bad)$/.test(c.object.name)) return }
    if (n.type === 'Property' && !n.computed && NOPROP.test(n.key.name || '')) return;
    if (isS(n)) { const [len, t] = ev(n, 0); if (len > LIM.str) out.push({ k: 'str', len, f: path.relative(REPO, file).replace('src/modern/systems/', ''), l: n.loc.start.line, t: t.replace(/\s+/g, ' '), s: n.start, e: n.end }); return }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && go(x, n)); else if (v && typeof v.type === 'string') go(v, n) } };
  go(ast, null);
  return out }
// รอบ 266 (B266-12): ห้ามส่งรายการ (array) ให้ tell say บวกกับข้อความ หรือใส่เป็นข้อความของรายการเมนู เกมจะอ่านรวดเดียวมีจุลภาคคั่น ต้องเปิดด้วย MW.read
function arrTell(files) {
  const STR = /^(s|t|str|txt)$/, isArr = e => { if (!e) return false; if (e.type === 'ArrayExpression') return true; if (e.type === 'ConditionalExpression') return isArr(e.consequent) || isArr(e.alternate);
    if (e.type === 'CallExpression' && e.callee.type === 'MemberExpression' && !e.callee.computed) { const p = e.callee.property.name, o = e.callee.object; if (p === 'concat') return isArr(o) || e.arguments.some(isArr); if (p === 'map' || p === 'filter' || p === 'sort') return !(o.type === 'Identifier' && STR.test(o.name)); if (p === 'slice') return isArr(o) } return false };
  const G = {}, out = [], F = files.map(f => { const src = fs.readFileSync(f, 'utf8'), o = { f, V: {}, ast: acorn.parse(src, { ecmaVersion: 2024, sourceType: 'script', locations: true, allowReturnOutsideFunction: true }) };
    each(o.ast, n => { if (n.type !== 'VariableDeclarator' || n.id.type !== 'Identifier' || !n.init) return; const i = n.init; let k = ''; if (isArr(i)) k = 'a'; else if (/Function/.test(i.type)) { if (i.body.type !== 'BlockStatement') { if (isArr(i.body)) k = 'f' } else each(i.body, q => { if (q.type === 'ReturnStatement' && q.argument && isArr(q.argument)) k = 'f' }) } if (k && n.id.name.length >= 3) { o.V[n.id.name] = k; if (/^[A-Z]/.test(n.id.name)) G[n.id.name] = k } }); return o });
  F.forEach(o => { const bad = e => { if (!e) return ''; if (e.type === 'Identifier' && o.V[e.name] === 'a') return e.name; if (e.type === 'MemberExpression' && !e.computed && G[e.property.name] === 'a') return e.property.name; if (e.type === 'CallExpression' && e.callee.type === 'Identifier' && o.V[e.callee.name] === 'f') return e.callee.name + '()'; if (e.type === 'BinaryExpression' && e.operator === '+') return bad(e.left) || bad(e.right); if (e.type === 'ConditionalExpression') return bad(e.consequent) || bad(e.alternate); return '' };
    each(o.ast, n => { let b = ''; if (n.type === 'CallExpression') { const c = n.callee, nm = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && !c.computed ? c.property.name : ''; if (nm === 'tell' || nm === 'say') b = bad(n.arguments[0]) } else if (n.type === 'Property' && !n.computed && n.key.name === 't') b = bad(n.value); if (b) out.push(path.basename(o.f) + ':' + n.loc.start.line + ' อ่านรายการ ' + b + ' เป็นข้อความเดียว') }) });
  return [...new Set(out)] }
const key = x => x.f + '|' + x.k + '|' + x.t.replace(/[0-9]+/g, '#').slice(0, 90);
// รอบ 267: โลกผู้ฝึกตนและส่วนกลาง (src/game) ตรวจเฉพาะที่พูด หัวเมนู และรายการเมนู เพดานกว้างกว่า เพราะชื่อขั้น ชื่อวิชา และค่าพลังยาวกว่าโลกปัจจุบัน ไม่นับชื่อคู่มือ
const OLDF = ['ui-manager', 'game-core', 'combat-system', 'item-economy-system', 'sect-npc-system', 'world-system', 'audio-engine', 'topup-system', 'game-data'].map(f => path.join(REPO, 'src/game', f + '.js')), LIMO = { say: 120, menu: 80, item: 120 };
const old = OLDF.flatMap(scan).filter(x => /[ก-๙]/.test(x.t) && LIMO[x.k] && x.len > LIMO[x.k] && !/^คู่มือ/.test(x.t));
const all = walk(MOD).flatMap(scan).filter(x => /[ก-๙]/.test(x.t)).concat(old).sort((a, b) => b.len - a.len), arr = arrTell(walk(MOD));
module.exports = { all, key, arr, arrTell, scan };
if (require.main === module) {
  const AF = path.join(__dirname, 'msglen-allow.json'), allow = fs.existsSync(AF) ? JSON.parse(fs.readFileSync(AF, 'utf8')) : { items: {} };
  if (process.argv.includes('--check')) { if (arr.length) { console.log('ไม่ผ่าน อ่านรายการเป็นข้อความเดียว ' + arr.length + ' จุด'); arr.forEach(x => console.log('  ' + x)); process.exit(1) } const bad = all.filter(x => !(key(x) in allow.items)); if (bad.length) { console.log('ไม่ผ่าน ข้อความยาวเกินเพดาน ' + bad.length + ' จุด'); bad.slice(0, 40).forEach(x => console.log('  ' + x.len + ' ' + x.k + ' ' + x.f + ':' + x.l + ' ' + x.t.slice(0, 160))); process.exit(1) } console.log('ผ่าน ข้อความยาวเกินเพดานมีเฉพาะที่ยกเว้นไว้ ' + all.length + ' จุด'); process.exit(0) }
  console.log('ยาวเกินเพดาน ' + all.length + ' จุด'); all.forEach(x => console.log(x.len + '\t' + x.k + '\t' + x.f + ':' + x.l + '\t' + x.t)) }
