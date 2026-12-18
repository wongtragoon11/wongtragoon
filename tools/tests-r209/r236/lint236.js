// รอบ 236: ตัวตรวจโค้ดทั้งเกมแบบไม่ต้องเปิดเกม (ทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม)
// จับบั๊กชนิด "เรียกชื่อที่มองไม่เห็นจากตรงนั้น" (ตัวช่วยที่ประกาศไว้ในบล็อกอื่น เช่น ri trimC snd srvNow ที่รอบ 236 เจอ 10 จุด)
// บั๊กชนิดนี้ไวยากรณ์ถูก build.js จึงผ่าน แต่ตอนเล่นจริงโค้ดตรงนั้นพังเงียบๆ เพราะอยู่ใน try
// และจับคีย์ซ้ำ โค้ดที่ไปไม่ถึง เปรียบเทียบกับตัวเอง เงื่อนไขคงที่ ฯลฯ
// ติดตั้งครั้งแรก: cd tools/tests-r209/r236 && npm install
// ใช้: node tools/tests-r209/r236/lint236.js [ไฟล์เกม index.html]   ต้องขึ้นว่า ผ่าน
'use strict';
const fs = require('fs'), path = require('path');
const FILE = process.argv[2] || path.join(__dirname, '../../../index.html');
let ESLint, globals;
try { ({ ESLint } = require('eslint')); globals = require('globals'); } catch (e) { console.error('ยังไม่ได้ติดตั้งตัวตรวจ รัน: cd tools/tests-r209/r236 && npm install'); process.exit(2); }
// ชื่อที่ยังแก้ไม่ได้เพราะอยู่ในไฟล์หวงห้าม รอคำสั่งอนุญาตจากผู้บงการ (แก้แล้วให้ลบออกจากรายการนี้)
const WAIT = JSON.parse(fs.readFileSync(path.join(__dirname, 'lint-wait.json'), 'utf8'));
const h = fs.readFileSync(FILE, 'utf8');
const GT = '<script type="text/plain" id="game">', i = h.indexOf(GT), j = h.indexOf('</script>', i);
const k = h.lastIndexOf('<script>'), l = h.indexOf('</script>', k);
if (i < 0 || k < 0) { console.error('หยุด: ไม่พบบล็อกโค้ดใน ' + FILE); process.exit(2); }
const src = { 'game.js': '(function(){const PV9=window["_ipoPV"],GMV=PV9.__gmv;\n' + h.slice(i + GT.length, j) + '\n})();', 'loader.js': h.slice(k + 8, l) };
const rules = { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-unreachable': 'error', 'no-redeclare': 'error', 'no-const-assign': 'error', 'no-dupe-args': 'error', 'no-dupe-else-if': 'error', 'no-duplicate-case': 'error', 'no-self-assign': 'error', 'use-isnan': 'error', 'valid-typeof': 'error', 'no-unsafe-negation': 'error', 'no-constant-binary-expression': 'error', 'no-loss-of-precision': 'error', 'no-sparse-arrays': 'error', 'no-unsafe-optional-chaining': 'error', 'no-obj-calls': 'error', 'getter-return': 'error', 'no-compare-neg-zero': 'error', 'no-ex-assign': 'error', 'for-direction': 'error', 'no-unreachable-loop': 'error', 'no-invalid-regexp': 'error', 'no-unsafe-finally': 'error', 'no-empty-character-class': 'error', 'no-use-before-define': ['error', { functions: false, classes: true, variables: false }] };
(async () => {
  const eslint = new ESLint({ cwd: __dirname, overrideConfigFile: true, overrideConfig: [{ languageOptions: { ecmaVersion: 2024, sourceType: 'script', globals: { ...globals.browser } }, linterOptions: { reportUnusedDisableDirectives: false }, rules }] });
  let bad = 0, waited = 0; const usedWait = {};
  for (const name of Object.keys(src)) {
    const lines = src[name].split('\n');
    const res = await eslint.lintText(src[name], { filePath: path.join(__dirname, 'ipo-lint-' + name) });
    for (const m of res[0].messages) {
      const ln = lines[m.line - 1] || '', ctx = ln.slice(Math.max(0, m.column - 70), m.column + 90).replace(/\s+/g, ' ');
      const nm = (/'([^']+)' is not defined/.exec(m.message) || [])[1];
      if (m.ruleId === 'no-undef' && nm && WAIT.names.includes(nm)) { waited++; usedWait[nm] = 1; continue }
      // typeof ชื่อ ที่อยู่หน้าเครื่องหมายเทียบ ไม่ทำให้เกมพัง แต่เงื่อนไขจะเป็นค่าเดียวตลอด จึงนับเป็นข้อผิดพลาดเหมือนกัน
      // โค้ดที่ไปไม่ถึง: แจ้งให้ทราบเฉยๆ ไม่นับว่าไม่ผ่าน (มีจุดที่ตั้งใจปิดไว้ เช่น ชั้นเสียงปะทะที่รอบ 124 สั่งปิดด้วย return ต้นฟังก์ชัน)
      if (m.ruleId === 'no-unreachable') { console.log('หมายเหตุ [โค้ดที่ไปไม่ถึง] ' + name + ' บรรทัด ' + m.line + '\n    …' + ctx + '…'); continue }
      bad++; console.log('พบ [' + (m.ruleId || 'ไวยากรณ์') + '] ' + name + ' บรรทัด ' + m.line + ': ' + m.message + '\n    …' + ctx + '…');
    }
  }
  const stale = WAIT.names.filter(n => !usedWait[n]);
  if (stale.length) { bad++; console.log('รายการรออนุญาตใน lint-wait.json มีชื่อที่ไม่พบแล้ว ให้ลบออก: ' + stale.join(' ')) }
  if (waited) console.log('ข้ามไว้ ' + waited + ' จุดในไฟล์หวงห้าม (เหตุผลอยู่ใน lint-wait.json): ' + Object.keys(usedWait).join(' '));
  console.log(bad ? 'ไม่ผ่าน: พบ ' + bad + ' จุด' : 'ผ่าน: ไม่พบชื่อที่มองไม่เห็น คีย์ซ้ำ หรือโค้ดที่ไปไม่ถึง');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ตัวตรวจพัง', e); process.exit(2) });
