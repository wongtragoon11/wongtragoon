#!/usr/bin/env node
/* ตัวสำรวจของในเกม (รอบ 278 งานช่วยที่ 2 ขั้นถัดไปของกฎเหล็กข้อ 21 ต่อจากเงิน) ของตรวจเท่านั้น ไม่ถูกโหลดโดยตัวเกม ไม่แก้โค้ดเกม
   อ่านโค้ดเกมจริงทั้งหมดด้วยตัวแยกโค้ด แล้วหาทุกจุดที่จำนวนของของผู้เล่นเพิ่มหรือลด
     กระเป๋าโลกผู้ฝึกตน S.inv: เรียก add (ได้) rem และ remN (เสีย) ของตัวเกม ไม่นับฟังก์ชันชื่อเดียวกันที่ประกาศเองในไฟล์
     กระเป๋าโลกปัจจุบัน S.mw.bag: เขียน bag[...] หรือแทนทั้งก้อน
     ตะกร้าและแผงดาวเหรินเจียน S.rj200: เขียน g[...] stock[...]
     ที่เก็บอื่น: ของบนพื้น คลังสำนัก หีบบ้าน โกดัง แหวน และการเขียนจำนวน q หรือแทนทั้งก้อนโดยตรง
   ใช้: node tools/itemscan.js            สรุปจำนวนจุดต่อที่เก็บและต่อไฟล์
        node tools/itemscan.js --json     ทุกจุดเป็นข้อมูล (ไฟล์ บรรทัด ฟังก์ชัน ได้หรือเสีย ของอะไร กี่ชิ้น รหัสเงินของรอบ 278 ในฟังก์ชันเดียวกัน ข้อความที่เกมบอก)
        node tools/itemscan.js --md       ตารางสำหรับรายงาน แยกตามกลุ่ม รวมจุดในฟังก์ชันเดียวกันเป็นแถวเดียว พร้อมกติกาเดิมจาก tools/itemscan-notes.json
        node tools/itemscan.js --check    ทุกจุดต้องมีคำอธิบายกลุ่มและกติกาใน itemscan-notes.json และไม่มีคำอธิบายที่ไม่มีจุดแล้ว (เพิ่มจุดใหม่ต้องอ่านโค้ดจุดนั้นก่อนเขียน) */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
let acorn, KEYS; try { acorn = require(path.join(__dirname, 'tests-r209/r236/node_modules/acorn')); KEYS = require(path.join(__dirname, 'tests-r209/r236/node_modules/eslint-visitor-keys')).KEYS; } catch (e) { console.log('ไม่ผ่าน: ยังไม่ได้ติดตั้งตัวอ่านโค้ด รัน cd tools/tests-r209/r236 && npm install'); process.exit(2); }
const REG = /^\/\/#region \[(game|loader) (\d{6})( raw)?\]([^\n]*)\n([\s\S]*?)\n\/\/#endregion \[\1 \2\]$/gm, INC = /^\/\/#include \[(game|loader) (\d{6})\] (\S+)$/gm, parts = [];
for (const f of fs.readdirSync(R + '/src/game').filter(x => x.endsWith('.js'))) {
  const src = fs.readFileSync(R + '/src/game/' + f, 'utf8'); let m; REG.lastIndex = INC.lastIndex = 0;
  while ((m = REG.exec(src))) parts.push({ file: 'src/game/' + f, reg: m[2], line0: src.slice(0, m.index).split('\n').length + 1, text: m[5], raw: !!m[3] });
  while ((m = INC.exec(src))) parts.push({ file: m[3], reg: m[2], line0: 1, text: fs.readFileSync(path.join(R, m[3]), 'utf8') });
}
const nm = n => !n ? '' : n.type === 'Identifier' ? n.name : n.type === 'ThisExpression' ? 'this' : n.type === 'MemberExpression' ? nm(n.object) + '.' + (n.computed ? '[' + (n.property.type === 'Literal' ? n.property.value : '?') + ']' : n.property.name) : n.type === 'CallExpression' ? nm(n.callee) + '()' : n.type === 'LogicalExpression' ? nm(n.left) : '(' + n.type + ')';
const isFn = n => /Function/.test(n.type), kids = (n, f) => { for (const k of KEYS[n.type] || []) { const c = n[k]; Array.isArray(c) ? c.forEach(f) : f(c); } };
const lead = n => { if (!n) return ''; if (n.type === 'Literal') return String(n.value); if (n.type === 'TemplateLiteral') return n.quasis.map(q => q.value.cooked).join('…'); if (n.type === 'BinaryExpression') return lead(n.left) + (n.right && (n.right.type === 'Literal' || n.right.type === 'BinaryExpression') ? lead(n.right) : '…'); if (n.type === 'ConditionalExpression') return lead(n.consequent) || lead(n.alternate); return n.type === 'Identifier' || n.type === 'CallExpression' || n.type === 'MemberExpression' ? '…' : ''; };
// ชื่อที่ประกาศในขอบเขตของฟังก์ชัน (ตัวแปร พารามิเตอร์ ฟังก์ชันย่อย) ใช้ตัดฟังก์ชันชื่อ add ที่ไม่ใช่ของกระเป๋า
const pat = (p, S) => { if (!p) return; if (p.type === 'Identifier') S.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pat(q.value || q.argument, S)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, S)); else if (p.type === 'AssignmentPattern') pat(p.left, S); else if (p.type === 'RestElement') pat(p.argument, S); };
const decl = fn => { if (fn._d) return fn._d; const S = new Set(); (fn.params || []).forEach(p => pat(p, S)); (function w(n) { if (!n || typeof n.type !== 'string') return; if (n.type === 'VariableDeclarator') pat(n.id, S); if (n.type === 'FunctionDeclaration' && n.id) S.add(n.id.name); if (isFn(n) && n !== fn) return; kids(n, w); })(fn.body); return fn._d = S; };
const CORE = { 'src/game/item-economy-system.js': new Set(['add', 'rem', 'remN']) }; // ตัวจริงของกระเป๋า ไม่นับเป็นจุดที่ใช้
const rows = [];
for (const p of parts) {
  const code = '(async function(){' + p.text + '\n})'; let ast; try { ast = acorn.parse(code, { ecmaVersion: 2024, sourceType: 'script', locations: true, allowReturnOutsideFunction: true }); } catch (e) { if (!p.raw) console.error(p.file + ' อ่านโค้ดไม่ได้ ' + e.message); continue; }
  const st = [], src = n => code.slice(n.start, n.end).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');
  const top = p.text.includes('function add(id,q)'); // ส่วนที่ประกาศตัวจริง
  const local = name => { for (let i = st.length - 1; i > 0; i--) if (isFn(st[i]) && st[i] !== ast.body[0].expression && decl(st[i]).has(name)) return true; return !top && decl(ast.body[0].expression).has(name); };
  const names = () => { const L = []; for (let i = 0; i < st.length; i++) if (isFn(st[i])) { const q = st[i - 1]; L.push((st[i].id && st[i].id.name) || (q && q.type === 'VariableDeclarator' && nm(q.id)) || (q && q.type === 'AssignmentExpression' && nm(q.left)) || (q && q.type === 'Property' && (q.key.name || q.key.value)) || (q && q.type === 'CallExpression' && q.arguments.includes(st[i]) && /^(setInterval|setTimeout|CHK\.push|MW\.rule)$/.test(nm(q.callee)) ? nm(q.callee) : '') || ''); } return L.filter(Boolean); };
  const money = () => { for (let i = st.length - 1; i > 0; i--) { const n = st[i], q = st[i - 1]; if (isFn(n) && q.type === 'CallExpression' && q.arguments.includes(n)) { const c = nm(q.callee); if (/(^|\.)mny$/.test(c)) return lead(q.arguments[0]).split(',')[0]; if (c === 'payMenu' && q.arguments[4]) return lead(q.arguments[4]).split(',')[0]; if (/(^|\.)tx$/.test(c)) { let r = ''; (function w(x) { if (r || !x || typeof x.type !== 'string') return; if (x.type === 'CallExpression' && /(^|\.)why$/.test(nm(x.callee))) { r = lead(x.arguments[0]).split(',')[0]; return; } kids(x, w); })(n); return r; } } } const f = body(); let r = ''; (function w(x) { if (!x || typeof x.type !== 'string') return; if (x.type === 'CallExpression' && /(^|\.)(mny|why)$/.test(nm(x.callee)) && x.arguments.length) { const c = lead(x.arguments[0]).split(',')[0]; if (/^[a-z][a-z0-9]{1,7}$/.test(c) && !r.split(' ').includes(c)) r += (r ? ' ' : '') + c; } if (x.type === 'CallExpression' && nm(x.callee) === 'payMenu' && x.arguments[4]) { const c = lead(x.arguments[4]).split(',')[0]; if (/^[a-z][a-z0-9]{1,7}$/.test(c) && !r.split(' ').includes(c)) r += (r ? ' ' : '') + c; } kids(x, w); })(f); return r; };
  const body = () => { for (let i = st.length - 1; i > 0; i--) if (isFn(st[i]) && st[i].end - st[i].start > 160) return st[i]; return st.find(isFn) || st[0]; };
  const said = at => { const f = body(); let best = '', d = 1e9; (function w(x) { if (!x || typeof x.type !== 'string') return; if (x.type === 'CallExpression' && /(^|\.)(say|tell|sysmsg|bugLog|news|note)$/.test(nm(x.callee)) && x.arguments.length) { const t = lead(x.arguments[0]).replace(/…+/g, '…'); if (/[ก-๙]{4}/.test(t)) { const q = x.start >= at ? x.start - at : (at - x.start) * 1.6; if (q < d) { d = q; best = t; } } } kids(x, w); })(f); return best.slice(0, 90); };
  const put = (n, box, dir, id, q) => { const N = names(); rows.push({ file: p.file, line: p.line0 + n.loc.start.line - 1, reg: p.reg, fn: N.slice(-2).join(' > ') || '(ส่วนหลัก)', box, dir, id: String(id).slice(0, 70), q: String(q).slice(0, 50), code: money(), say: said(n.start) }); };
  const boxOf = (o, k) => { const s = nm(o); if (/(^|\.)bag$/.test(s) && p.file.startsWith('src/modern/')) return /^r\.bag$/.test(s) ? 'ถุงงานเก็บขยะ' : 'กระเป๋าโลกปัจจุบัน'; if (/(^|\.)fr$/.test(s) && p.file.startsWith('src/modern/')) return 'ตู้เย็นโลกปัจจุบัน'; if (s === 'S.tank') return 'ตู้ปลา S.tank'; if (s === 'S.garden') return 'แปลงสมุนไพร S.garden'; if (/(^|\.)stock$/.test(s) && /audio-engine/.test(p.file)) return 'สต็อกกิจการดาวเหรินเจียน'; if (/^(o|p|o2|D\(\))\.g$/.test(s) && /audio-engine/.test(p.file)) return 'ตะกร้าดาวเหรินเจียน'; return null; };
  (function w(n) {
    if (!n || typeof n.type !== 'string') return; st.push(n); const fnn = names().slice(-1)[0] || '', core = CORE[p.file] && CORE[p.file].has(fnn);
    if (n.type === 'CallExpression' && !core) {
      const c = nm(n.callee), a = n.arguments;
      if (/^(add|rem|remN)$/.test(c) && !local(c)) put(n, 'กระเป๋า S.inv', c === 'add' ? 'ได้' : 'เสีย', a[0] ? src(a[0]) : '', c === 'rem' ? '1' : a[1] ? src(a[1]) : '');
      const m = /^(.*)\.(push|splice|unshift|pop|shift)$/.exec(c); if (m && /^(S\.inv|S\.ground|c\.sto|h\.box|.*\.box|S\.whd|S\.whl|slBag\(\))$/.test(m[1]) || (m && m[1] === 'bag' && /item-economy|topup/.test(p.file))) put(n, /^(bag|slBag\(\))$/.test(m[1]) ? 'ถุงวิญญาณอุปกรณ์' : m[1], m[2] === 'push' || m[2] === 'unshift' ? 'ได้' : 'เสีย', a.length ? src(a[0]) : '', a[1] ? src(a[1]) : '');
    }
    if ((n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') && !core) {
      const t = n.type === 'UpdateExpression' ? n.argument : n.left, op = n.type === 'UpdateExpression' ? n.operator : n.operator;
      if (t.type === 'MemberExpression') {
        const k = t.computed ? '[]' : t.property.name, b = k === '[]' ? boxOf(t.object) : null, dir = op === '+=' || op === '++' ? 'ได้' : op === '-=' || op === '--' ? 'เสีย' : 'ตั้งค่า';
        if (b) put(n, b, dir, src(t.property), n.type === 'UpdateExpression' ? '1' : src(n.right));
        else if ((k === 'wpn' || k === 'arm') && nm(t.object) === 'S') put(n, 'ช่องสวม S.' + k, src(n.right) === 'null' ? 'เสีย' : 'ได้', src(n.right), '1');
        else if (k === 'inv' || k === 'whd' || k === 'whl' || (k === 'bag' && /modern|audio-engine/.test(p.file))) put(n, nm(t), 'แทนทั้งก้อน', '', src(n.right));
        else if (k === 'q' && /^(s|a|g|b|s0|bb|x)$/.test(nm(t.object)) && /item-economy|security-guard|game-core|world-system|sect-npc/.test(p.file)) put(n, nm(t), dir, '', n.type === 'UpdateExpression' ? '1' : src(n.right));
      }
    }
    if (n.type === 'UnaryExpression' && n.operator === 'delete' && n.argument.type === 'MemberExpression' && n.argument.computed) { const b = boxOf(n.argument.object); if (b) put(n, b, 'เสีย', src(n.argument.property), 'ทั้งหมด'); }
    kids(n, w); st.pop();
  })(ast.body[0]);
}
const key = r => r.file.replace('src/game/', '').replace('src/', '') + '|' + r.fn + '|' + r.box, GRP = { S: 'ซื้อด้วยเงิน', E: 'ขายได้เงิน', X: 'แลก สร้าง หรือสลาย ของแลกของ', U: 'ใช้แล้วหมด', M: 'ย้ายที่เก็บ จำนวนรวมเท่าเดิม', D: 'ของตกจากอสูรและบอส (สุ่ม)', G: 'เก็บเกี่ยว ขุด ตกปลา และสมบัติตามจุด (รอเวลาหรือสุ่ม)', R: 'รางวัลตามเวลา ภารกิจ และความสำเร็จ', T: 'โอนระหว่างผู้เล่น', P: 'ของร้านหยก', A: 'คำสั่งผู้พัฒนา', F: 'ตัวซ่อม ตัวกัน ข้อทดสอบ และค่าที่ไม่ใช่ของ' };
module.exports = rows;
if (require.main === module) {
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 1));
  else if (process.argv.includes('--check')) {
    const N = JSON.parse(fs.readFileSync(path.join(__dirname, 'itemscan-notes.json'), 'utf8')), K = new Set(rows.map(key)), bad = [...K].filter(k => !Array.isArray(N[k]) || !GRP[N[k][0]] || String(N[k][1] || '').length < 6), gone = Object.keys(N).filter(k => !K.has(k));
    bad.forEach(k => console.log('ยังไม่มีคำอธิบาย ' + k + ' บรรทัด ' + [...new Set(rows.filter(r => key(r) === k).map(r => r.line))].join(' '))); gone.forEach(k => console.log('ไม่มีจุดนี้แล้ว เอาคำอธิบายออก ' + k)); console.log(bad.length + gone.length ? 'ไม่ผ่าน ' + (bad.length + gone.length) + ' จุด' : 'ผ่าน: จุดที่ของเปลี่ยน ' + rows.length + ' จุด ' + K.size + ' แห่ง มีคำอธิบายครบ'); process.exit(bad.length + gone.length ? 1 : 0);
  } else if (process.argv.includes('--md')) {
    const N = JSON.parse(fs.readFileSync(path.join(__dirname, 'itemscan-notes.json'), 'utf8')), G = new Map(), e = s => String(s).replace(/\|/g, '/').replace(/[{}]/g, ' '); rows.forEach(r => { const k = key(r); if (!G.has(k)) G.set(k, []); G.get(k).push(r); });
    // ที่เก็บต่างกันของฟังก์ชันเดียวกันที่กติกาเดียวกัน รวมเป็นแถวเดียว
    const R2 = new Map(); for (const [k, L] of G) { const n = N[k] || ['?', 'ยังไม่มีคำอธิบาย'], q = L[0].file + '|' + L[0].fn + '|' + n.join('|'); if (!R2.has(q)) R2.set(q, { n, L: [] }); R2.get(q).L.push(...L); }
    for (const g of Object.keys(GRP)) { const X = [...R2.values()].filter(x => x.n[0] === g); if (!X.length) continue; console.log('\n### กลุ่ม ' + g + ' ' + GRP[g] + ' (' + X.length + ' แห่ง ' + X.reduce((a, x) => a + x.L.length, 0) + ' จุด)\n\n| ไฟล์และบรรทัด | ฟังก์ชัน | ที่เก็บ | ได้ | เสีย | รหัสเงิน | กติกาเดิม |\n| --- | --- | --- | --- | --- | --- | --- |');
      for (const { n, L } of X) { const f = d => { const t = [...new Set(L.filter(x => d.test(x.dir)).map(x => (e(x.id) + (x.q && x.q !== '1' ? ' × ' + e(x.q) : '')).trim()))].filter(Boolean).join(' , '); return t.length > 150 ? t.slice(0, 150) + '…' : t; }; const r = L[0]; console.log('| ' + r.file.replace('src/game/', '').replace('src/', '') + ' ' + [...new Set(L.map(x => x.line))].join(' ') + ' | ' + e(r.fn) + ' | ' + [...new Set(L.map(x => e(x.box)))].join(' , ') + ' | ' + f(/ได้|ตั้งค่า/) + ' | ' + f(/เสีย/) + ' | ' + [...new Set(L.flatMap(x => x.code.split(' ')).filter(Boolean))].join(' ') + ' | ' + e(n[1]) + ' |'); } }
  } else { const c = {}, f = {}; rows.forEach(r => { c[r.box + ' ' + r.dir] = (c[r.box + ' ' + r.dir] || 0) + 1; f[r.file] = (f[r.file] || 0) + 1; }); console.log('จุดที่ของเปลี่ยน ' + rows.length + ' จุด ใน ' + new Set(rows.map(r => r.file + r.fn)).size + ' ฟังก์ชัน'); Object.entries(c).sort((a, b) => b[1] - a[1]).forEach(x => console.log('  ' + x[1] + ' ' + x[0])); Object.entries(f).sort((a, b) => b[1] - a[1]).forEach(x => console.log('  ' + x[1] + ' ' + x[0])); }
}
