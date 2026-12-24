#!/usr/bin/env node
/* ตัวกันเงินเปลี่ยนโดยไม่จด (รอบ 278 กฎเหล็กข้อ 21 เรื่องเงิน) ของตรวจเท่านั้น ไม่ถูกโหลดโดยตัวเกม tools/precheck.js เรียกทุกครั้ง ราว 2 วินาที
   อ่านโค้ดเกมจริงทั้งหมด แล้วหาทุกจุดที่เขียนค่าเงิน (coin gold sm sh sx cash)
     โลกผู้ฝึกตนและดาวเหรินเจียน: ต้องอยู่ใน mny('รหัส,ค่า', () => {...}) ของ src/game/money-ledger.js
     โลกปัจจุบัน: ต้องอยู่ใน tx(d => {...}) ที่เรียก why('รหัส,ค่า') ในตัวเดียวกัน
     รหัสทุกตัวต้องมีกติกาใน server/rules/money-rules.js  รหัสในธุรกรรมที่ไม่มีเงินเปลี่ยนเลย (เฉพาะของในกระเป๋า รอบ 284) ต้องมีกติกาใน server/rules/item-rules.js
   จุดที่ไม่ใช่การเปลี่ยนเงินของผู้เล่น (ค่าเริ่มต้น ตัวซ่อม ไฟล์หวงห้าม) อยู่ใน tools/moneyscan-allow.json พร้อมเหตุผล เพิ่มจุดใหม่ต้องอ่านโค้ดจุดนั้นและเขียนเหตุผลเอง
   ใช้: node tools/moneyscan.js          แสดงจุดที่ไม่ผ่าน
        node tools/moneyscan.js --list   แสดงรหัสทั้งหมดที่เกมใช้ และจำนวนจุด */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
let acorn, KEYS; try { acorn = require(path.join(__dirname, 'tests-r209/r236/node_modules/acorn')); KEYS = require(path.join(__dirname, 'tests-r209/r236/node_modules/eslint-visitor-keys')).KEYS; } catch (e) { console.log('ไม่ผ่าน: ยังไม่ได้ติดตั้งตัวอ่านโค้ด รัน cd tools/tests-r209/r236 && npm install'); process.exit(2); }
const REG = /^\/\/#region \[(game|loader) (\d{6})( raw)?\]([^\n]*)\n([\s\S]*?)\n\/\/#endregion \[\1 \2\]$/gm, INC = /^\/\/#include \[(game|loader) (\d{6})\] (\S+)$/gm, parts = [];
for (const f of fs.readdirSync(R + '/src/game').filter(x => x.endsWith('.js'))) {
  const src = fs.readFileSync(R + '/src/game/' + f, 'utf8'); let m; REG.lastIndex = INC.lastIndex = 0;
  while ((m = REG.exec(src))) parts.push({ file: 'src/game/' + f, line0: src.slice(0, m.index).split('\n').length + 1, text: m[5], raw: !!m[3] });
  while ((m = INC.exec(src))) parts.push({ file: m[3], line0: 1, text: fs.readFileSync(path.join(R, m[3]), 'utf8') });
}
const CUR = new Set(['coin', 'gold', 'sm', 'sh', 'sx', 'cash']), nm = n => !n ? '' : n.type === 'Identifier' ? n.name : n.type === 'MemberExpression' ? nm(n.object) + '.' + (n.computed ? '[' + (n.property.type === 'Literal' ? n.property.value : '?') + ']' : n.property.name) : '(' + n.type + ')';
const bad = [], codes = {}, icodes = {}, sites = {}; let sum = 0, pays = 0;
// รหัสจากข้อความแรกของ mny หรือ why: อ่านได้เฉพาะส่วนหน้าที่เป็นข้อความตรงๆ จนถึงจุลภาค
const lead = n => { if (!n) return ''; if (n.type === 'Literal') return String(n.value); if (n.type === 'TemplateLiteral') return n.quasis[0].value.cooked; if (n.type === 'BinaryExpression') return lead(n.left); if (n.type === 'ConditionalExpression') return lead(n.consequent) + '\n' + lead(n.alternate); if (n.type === 'LogicalExpression') return lead(n.right); if (n.type === 'ArrowFunctionExpression') return lead(n.body); /* เหตุที่คิดหลังทำเสร็จ เช่น จำนวนที่ขายได้จริง */ return ''; };
for (const p of parts) {
  const code = '(async function(){' + p.text + '\n})'; let ast; try { ast = acorn.parse(code, { ecmaVersion: 2024, sourceType: 'script', locations: true, allowReturnOutsideFunction: true }); } catch (e) { if (!p.raw) bad.push(p.file + ' อ่านโค้ดไม่ได้ ' + e.message); continue; }
  const st = [], isFn = n => /Function/.test(n.type);
  const has = (n, f) => { let r = false; (function w(x) { if (r || !x || typeof x.type !== 'string') return; if (f(x)) { r = true; return; } for (const k of KEYS[x.type] || []) { const c = x[k]; Array.isArray(c) ? c.forEach(w) : w(c); } })(n); return r; };
  const cb = names => { for (let i = st.length - 1; i > 0; i--) { const n = st[i], q = st[i - 1]; if (isFn(n) && q.type === 'CallExpression' && q.arguments.includes(n) && names.test(nm(q.callee))) return n; } return null; };
  const fnOf = () => { const L = []; for (let i = 0; i < st.length; i++) if (isFn(st[i])) { const q = st[i - 1]; L.push((st[i].id && st[i].id.name) || (q && q.type === 'VariableDeclarator' && nm(q.id)) || (q && q.type === 'AssignmentExpression' && nm(q.left)) || (q && q.type === 'Property' && (q.key.name || q.key.value)) || ''); } return L.filter(Boolean).slice(-1)[0] || ''; };
  (function w(n) {
    if (!n || typeof n.type !== 'string') return; st.push(n);
    if (n.type === 'CallExpression' && /(^|\.)(mny|why)$/.test(nm(n.callee)) && n.arguments.length) { const L = lead(n.arguments[0]).split('\n').map(x => x.split(',')[0]).filter(Boolean); const tx = /(^|\.)why$/.test(nm(n.callee)) && cb(/(^|\.)tx$/), B = tx && !has(tx, x => /^(Assignment|Update)Expression$/.test(x.type) && (t => t.type === 'MemberExpression' && !t.computed && t.property.name === 'cash')(x.type === 'UpdateExpression' ? x.argument : x.left)) ? icodes : codes; for (const c of L) if (/^[a-z][a-z0-9]{1,7}$/.test(c)) (B[c] = B[c] || []).push(p.file + ':' + (p.line0 + n.loc.start.line - 1)); }
    // ตัวจ่ายและตัวคืนเงินกลาง จดบัญชีอยู่ข้างในแล้ว คนเรียกต้องบอกเหตุเสมอ ไม่บอก = ถูกจดเป็นเงินที่ไม่รู้ที่มา (B278-05 แชตรอบ 277 จับได้ 3 จุด)
    if (n.type === 'CallExpression' && /(^|\.)(payMenu|payBack)$/.test(nm(n.callee))) { const back = /payBack$/.test(nm(n.callee)), a = n.arguments[back ? 1 : 4], at = p.file + ':' + (p.line0 + n.loc.start.line - 1); pays++; const L = a ? lead(a).split('\n').map(x => x.split(',')[0]).filter(Boolean) : []; if (!a) bad.push((back ? 'payBack' : 'payMenu') + ' ไม่บอกเหตุของเงิน ' + at); else for (const c of L) if (/^[a-z][a-z0-9]{1,7}$/.test(c)) (codes[c] = codes[c] || []).push(at); }
    if (n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') {
      const t = n.type === 'UpdateExpression' ? n.argument : n.left, k = t.type === 'MemberExpression' ? (t.computed ? (t.property.type === 'Literal' ? String(t.property.value) : null) : t.property.name) : null;
      if (k && CUR.has(k)) { sum++; const tx = cb(/(^|\.)tx$/); const good = cb(/(^|\.)mny$/) || (p.file.startsWith('src/modern/') && tx && has(tx, x => x.type === 'CallExpression' && /(^|\.)why$/.test(nm(x.callee)))); if (!good) { const key = p.file + '|' + fnOf() + '|' + code.slice(n.start, n.end).replace(/\s+/g, ' ').slice(0, 90); (sites[key] = sites[key] || []).push(p.line0 + n.loc.start.line - 1); } }
    }
    for (const k of KEYS[n.type] || []) { const c = n[k]; Array.isArray(c) ? c.forEach(w) : w(c); } st.pop();
  })(ast.body[0]);
}
const AF = path.join(__dirname, 'moneyscan-allow.json'), A = fs.existsSync(AF) ? JSON.parse(fs.readFileSync(AF, 'utf8')) : {}, T9 = JSON.parse(fs.readFileSync(path.join(R, 'server/rules/money-tables.json'), 'utf8')), rules = require(path.join(R, 'server/rules/money-rules.js'))(T9), irules = require(path.join(R, 'server/rules/item-rules.js'))(T9, JSON.parse(fs.readFileSync(path.join(R, 'server/rules/item-tables.json'), 'utf8')));
for (const c of Object.keys(icodes)) if (!irules[c]) bad.push('รหัส ' + c + ' ของธุรกรรมที่ไม่มีเงินเปลี่ยน ไม่มีกติกาใน server/rules/item-rules.js ใช้ที่ ' + icodes[c].slice(0, 3).join(' '));
for (const k of Object.keys(sites)) { const a = A[k]; if (!a || !a.why || String(a.why).length < 6) bad.push('เงินเปลี่ยนโดยไม่จด ' + k.split('|').slice(0, 2).join(' ใน ') + ' บรรทัด ' + sites[k].join(' ') + ' : ' + k.split('|').slice(2).join('|')); else if (sites[k].length > (a.n || 1)) bad.push('จุดที่ยกเว้นไว้มีเพิ่มขึ้น ' + k + ' เดิม ' + (a.n || 1) + ' ตอนนี้ ' + sites[k].length); }
const gone = Object.keys(A).filter(k => !sites[k]); for (const c of Object.keys(codes)) if (!rules[c] && c[0] !== 'z') /* รหัสขึ้นต้น z = ตัวรับเงินที่เปลี่ยนโดยไม่บอกที่มา เซิร์ฟเวอร์จับเป็นรายการผิดเอง */ bad.push('รหัส ' + c + ' ไม่มีกติกาใน server/rules/money-rules.js ใช้ที่ ' + codes[c].slice(0, 3).join(' '));
if (process.argv.includes('--list')) console.log(Object.keys(codes).sort().map(c => c + ' ' + codes[c].length).join('  '));
if (process.argv.includes('--sites')) console.log(JSON.stringify(sites, null, 1));
bad.forEach(b => console.log(b)); if (gone.length) console.log('หมายเหตุ: รายการยกเว้นที่ไม่มีแล้ว ' + gone.length + ' รายการ เอาออกได้'); console.log(bad.length ? 'ไม่ผ่าน ' + bad.length + ' จุด' : 'ผ่าน: จุดที่เงินเปลี่ยน ' + sum + ' จุด จดครบ จุดจ่ายและคืนเงิน ' + pays + ' จุดบอกเหตุครบ ยกเว้น ' + Object.keys(sites).length + ' แบบที่มีเหตุผล รหัส ' + Object.keys(codes).length + ' ตัวมีกติกาครบ'); process.exit(bad.length ? 1 : 0);
