#!/usr/bin/env node
/* ตัวกันขั้นพลังและแต้มฝึกฝนเปลี่ยนโดยไม่จด (รอบ 286 กฎเหล็กข้อ 21 เรื่องทะลวงขั้น) ของตรวจเท่านั้น ไม่ถูกโหลดโดยตัวเกม tools/precheck.js เรียกทุกครั้ง ราว 2 วินาที
   วิธีเดียวกับ tools/moneyscan.js ของรอบ 278: อ่านโค้ดเกมจริงทั้งหมดด้วยตัวอ่านโค้ด แล้วหาทุกจุดที่เขียน S.step หรือ S.exp (รวมทางอ้อม S[ชื่อ] กับ Object.assign(S,...)) ต้องอยู่ใน xpg('รหัส,ค่า', () => {...}) ของ src/game/realm-ledger.js
   รหัสทุกตัวต้องมีกติกาใน server/rules/realm-rules.js และกติกาทุกตัวต้องมีที่ใช้ในเกม (เว้นรหัสที่ตัวสมุดจดเอง)
   จุดที่เขียนนอก xpg ได้อยู่ใน tools/realmscan-allow.json พร้อมเหตุผล เพิ่มจุดใหม่ต้องอ่านโค้ดจุดนั้นและเขียนเหตุผลเอง
   ใช้: node tools/realmscan.js   --list แสดงรหัสทั้งหมดที่เกมใช้   --sites แสดงจุดที่อยู่นอก xpg */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
let acorn, KEYS; try { acorn = require(path.join(__dirname, 'tests-r209/r236/node_modules/acorn')); KEYS = require(path.join(__dirname, 'tests-r209/r236/node_modules/eslint-visitor-keys')).KEYS; } catch (e) { console.log('ไม่ผ่าน: ยังไม่ได้ติดตั้งตัวอ่านโค้ด รัน cd tools/tests-r209/r236 && npm install'); process.exit(2); }
const REG = /^\/\/#region \[(game|loader) (\d{6})( raw)?\]([^\n]*)\n([\s\S]*?)\n\/\/#endregion \[\1 \2\]$/gm, INC = /^\/\/#include \[(game|loader) (\d{6})\] (\S+)$/gm, parts = [];
for (const f of fs.readdirSync(R + '/src/game').filter(x => x.endsWith('.js'))) {
  const src = fs.readFileSync(R + '/src/game/' + f, 'utf8'); let m; REG.lastIndex = INC.lastIndex = 0;
  while ((m = REG.exec(src))) parts.push({ file: 'src/game/' + f, line0: src.slice(0, m.index).split('\n').length + 1, text: m[5], raw: !!m[3] });
  while ((m = INC.exec(src))) parts.push({ file: m[3], line0: 1, text: fs.readFileSync(path.join(R, m[3]), 'utf8') });
}
const VAL = new Set(['step', 'exp']), nm = n => !n ? '' : n.type === 'Identifier' ? n.name : n.type === 'MemberExpression' ? nm(n.object) + '.' + (n.computed ? '[?]' : n.property.name) : '(' + n.type + ')';
const bad = [], codes = {}, sites = {}; let sum = 0, inX = 0;
const lead = n => { if (!n) return ''; if (n.type === 'Literal') return String(n.value); if (n.type === 'TemplateLiteral') return n.quasis[0].value.cooked; if (n.type === 'BinaryExpression') return lead(n.left); if (n.type === 'ConditionalExpression') return lead(n.consequent) + '\n' + lead(n.alternate); if (n.type === 'LogicalExpression') return lead(n.right); return ''; };
const isS = n => n && n.type === 'Identifier' && n.name === 'S';
for (const p of parts) {
  const code = '(async function(){' + p.text + '\n})'; let ast; try { ast = acorn.parse(code, { ecmaVersion: 2024, sourceType: 'script', locations: true, allowReturnOutsideFunction: true }); } catch (e) { if (!p.raw) bad.push(p.file + ' อ่านโค้ดไม่ได้ ' + e.message); continue; }
  const st = [], isFn = n => /Function/.test(n.type);
  // อยู่ในคำสั่งที่ส่งให้ xpg หรือไม่
  const isX = n => n.type === 'CallExpression' && /(^|\.)xpg$/.test(nm(n.callee)), inside = () => { for (let i = st.length - 1; i > 0; i--) if (isFn(st[i]) && isX(st[i - 1]) && st[i - 1].arguments.includes(st[i])) return true; return false; };
  const fnOf = () => { const L = []; for (let i = 0; i < st.length; i++) if (isFn(st[i])) { const q = st[i - 1]; L.push((st[i].id && st[i].id.name) || (q && q.type === 'VariableDeclarator' && nm(q.id)) || (q && q.type === 'AssignmentExpression' && nm(q.left)) || (q && q.type === 'Property' && (q.key.name || q.key.value)) || ''); } return L.filter(Boolean).slice(-1)[0] || ''; };
  const note = n => { sum++; if (inside()) { inX++; return; } const key = p.file + '|' + fnOf() + '|' + code.slice(n.start, n.end).replace(/\s+/g, ' ').slice(0, 90); (sites[key] = sites[key] || []).push(p.line0 + n.loc.start.line - 1); };
  (function w(n) {
    if (!n || typeof n.type !== 'string') return; st.push(n);
    if (isX(n) && n.arguments.length) { const L = lead(n.arguments[0]).split('\n').map(x => x.split(',')[0]).filter(Boolean); if (!L.length) bad.push('xpg ไม่บอกเหตุ ' + p.file + ':' + (p.line0 + n.loc.start.line - 1)); for (const c of L) if (/^[a-z][a-z0-9]{1,7}$/.test(c)) (codes[c] = codes[c] || []).push(p.file + ':' + (p.line0 + n.loc.start.line - 1)); else bad.push('รหัสผิดรูป ' + c + ' ' + p.file + ':' + (p.line0 + n.loc.start.line - 1)); }
    if (n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') { const t = n.type === 'UpdateExpression' ? n.argument : n.left; if (t.type === 'MemberExpression' && isS(t.object)) { if (t.computed && t.property.type !== 'Literal') note(n); else if (VAL.has(t.computed ? String(t.property.value) : t.property.name)) note(n); } else if (isS(t)) note(n); }
    if (n.type === 'CallExpression' && nm(n.callee) === 'Object.assign' && isS(n.arguments[0])) note(n);
    if (n.type === 'UnaryExpression' && n.operator === 'delete' && n.argument.type === 'MemberExpression' && isS(n.argument.object) && VAL.has(n.argument.computed ? String(n.argument.property.value) : n.argument.property.name)) note(n);
    for (const k of KEYS[n.type] || []) { const c = n[k]; Array.isArray(c) ? c.forEach(w) : w(c); } st.pop();
  })(ast.body[0]);
}
const AF = path.join(__dirname, 'realmscan-allow.json'), A = fs.existsSync(AF) ? JSON.parse(fs.readFileSync(AF, 'utf8')) : {}, rules = require(path.join(R, 'server/rules/realm-rules.js'))(JSON.parse(fs.readFileSync(path.join(R, 'server/rules/realm-tables.json'), 'utf8')));
for (const k of Object.keys(sites)) { const a = A[k]; if (!a || !a.why || String(a.why).length < 6) bad.push('ขั้นพลังหรือแต้มฝึกฝนเปลี่ยนโดยไม่จด ' + k.split('|').slice(0, 2).join(' ใน ') + ' บรรทัด ' + sites[k].join(' ') + ' : ' + k.split('|').slice(2).join('|')); else if (sites[k].length > (a.n || 1)) bad.push('จุดที่ยกเว้นไว้มีเพิ่มขึ้น ' + k + ' เดิม ' + (a.n || 1) + ' ตอนนี้ ' + sites[k].length); }
const gone = Object.keys(A).filter(k => !sites[k]); for (const c of Object.keys(codes)) if (!rules[c]) bad.push('รหัส ' + c + ' ไม่มีกติกาใน server/rules/realm-rules.js ใช้ที่ ' + codes[c].slice(0, 3).join(' '));
for (const c of Object.keys(rules)) if (!codes[c] && !(rules[c][2] && rules[c][2].own)) bad.push('กติกา ' + c + ' ไม่มีที่ใช้ในเกมแล้ว');
if (process.argv.includes('--list')) console.log(Object.keys(codes).sort().map(c => c + ' ' + codes[c].length).join('  '));
if (process.argv.includes('--sites')) console.log(JSON.stringify(sites, null, 1));
bad.forEach(b => console.log(b)); if (gone.length) console.log('หมายเหตุ: รายการยกเว้นที่ไม่มีแล้ว ' + gone.length + ' รายการ เอาออกได้ ' + gone[0]); console.log(bad.length ? 'ไม่ผ่าน ' + bad.length + ' จุด' : 'ผ่าน: จุดที่ขั้นพลังหรือแต้มฝึกฝนเปลี่ยนได้ ' + sum + ' จุด จดใน xpg ' + inX + ' จุด ยกเว้น ' + Object.keys(sites).length + ' แบบที่มีเหตุผล รหัส ' + Object.keys(codes).length + ' ตัวมีกติกาครบ'); process.exit(bad.length ? 1 : 0);
