#!/usr/bin/env node
/* ทะเบียนปุ่มของเกม ตัวล็อกของกฎเหล็กข้อ 40 (รอบ 318 ผู้บงการสั่ง 25 ธ.ค. 2569 12:13: ต่อไปนี้ของที่จะทำให้เปลืองปุ่ม ให้เอาไปไว้ในหมวดตั้งค่า)
   ของใหม่ต้องลงทะเบียนเป็นหมวดหรือรายการในเมนูตั้งค่า F6 ด้วย HOOK.setCat (src/game/ui-manager.js) ไม่ผูกปุ่มใหม่ ปุ่มที่ไม่มีใน docs/rules/keys.tsv = ไม่ผ่าน ขึ้นเว็บไม่ได้
   ใช้: node tools/keys.js --check                                  ตรวจ (tools/precheck.js เรียก)
        node tools/keys.js --list                                   ดูทุกปุ่มที่ใช้อยู่
        node tools/keys.js --write --order "คำสั่งของผู้บงการ"      เพิ่มปุ่มใหม่ลงทะเบียน ทำได้เฉพาะเมื่อผู้บงการสั่งขอปุ่มนั้นเจาะจง ไม่มีคำสั่งไม่ยอมเขียน   ไม่ถูกโหลดโดยตัวเกม */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? '' : process.argv[i + 1] || ''; };
const R = path.resolve(arg('dir') || path.join(__dirname, '..')), FILE = 'docs/rules/keys.tsv';
const bare = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
// อ่านจากโค้ดจริง: ตาราง KEYS ตั้งต้น การผูกปุ่มทีละปุ่ม และจำนวนจุดที่ผูกปุ่มผ่านตัวแปร (รายการแบบวน) ของแต่ละไฟล์
function scan() {
  const K = new Map();
  for (const f of files(path.join(R, 'src')).sort()) {
    const t = bare(fs.readFileSync(f, 'utf8')), rel = path.relative(R, f).replace(/\\/g, '/');
    for (const m of t.matchAll(/\b(?:const|let|var)\s+KEYS\s*=\s*(\{[^;]*?\})/g)) { const o = vm.runInNewContext('(' + m[1] + ')', {}); for (const k of Object.keys(o)) K.set(k, o[k]); }
    for (const m of t.matchAll(/\bKEYS(?:\.([A-Za-z0-9_]+)|\[(['"])((?:(?!\2).)+)\2\])\s*=(?!=)\s*([^;,}\)\s]+)/g)) K.set(m[1] || m[3], m[4].replace(/['"]/g, ''));
    const n = (t.match(/\bKEYS\[[A-Za-z_][\w.]*(?:\[\d+\])?\]\s*=(?!=)/g) || []).length; if (n) K.set('~' + rel, String(n));
  }
  return K;
}
const read = () => { const M = new Map(); if (fs.existsSync(path.join(R, FILE))) for (const l of fs.readFileSync(path.join(R, FILE), 'utf8').split('\n')) { if (!l.trim() || l[0] === '#') continue; const c = l.split('\t'); M.set(c[0], [c[1] || '', c[2] || '']); } return M; };
function check() {
  const N = scan(), O = read(), bad = []; if (!O.size) return ['ไม่มีทะเบียนปุ่ม ' + FILE];
  for (const [k, a] of N) { const o = O.get(k); if (k[0] === '~') { if (+a > (o ? +o[0] : 0)) bad.push('ผูกปุ่มผ่านรายการเพิ่มใน ' + k.slice(1) + ' ' + (o ? o[0] : 0) + ' เป็น ' + a + ' จุด'); } else if (!o) bad.push('ปุ่มใหม่ ' + (k === ' ' ? 'Space' : k) + ' (' + a + ')'); }
  return bad;
}
if (require.main === module) {
  if (has('list')) { for (const [k, a] of scan()) console.log((k === ' ' ? 'Space' : k) + '\t' + a); process.exit(0); }
  if (has('write')) {
    const N = scan(), O = read(), od = arg('order').replace(/[\t\n]/g, ' ').trim(), add = [...N].filter(([k, a]) => !O.has(k) || (k[0] === '~' && +a > +O.get(k)[0])); if (O.size && add.length && od.length < 8) { console.log('ไม่เขียน มีปุ่มใหม่ ' + add.length + ' ปุ่ม ของใหม่ให้ไปอยู่ในหมวดของ F6 ถ้าผู้บงการสั่งขอปุ่มนี้ ใส่คำสั่งด้วย --order'); process.exit(1); }
    for (const [k, a] of add) O.set(k, [a, O.size ? od : 'มีก่อนรอบ 318']); const base = !fs.existsSync(path.join(R, FILE));
    fs.writeFileSync(path.join(R, FILE), '# ทะเบียนปุ่มของเกม กฎเหล็กข้อ 40 ตรวจด้วย node tools/keys.js --check  เพิ่มแถวได้เฉพาะเมื่อผู้บงการสั่งขอปุ่มนั้นเจาะจง (--write --order "คำสั่ง")\n# ปุ่ม<แท็บ>คำสั่งในเกม<แท็บ>ที่มา  แถวที่ขึ้นต้นด้วย ~ คือจำนวนจุดที่ไฟล์นั้นผูกปุ่มผ่านรายการ\n' + [...O].map(([k, v]) => [k, base ? N.get(k) : v[0], base ? 'มีก่อนรอบ 318' : v[1]].join('\t')).join('\n') + '\n'); console.log('เขียนทะเบียนปุ่ม ' + O.size + ' แถว เพิ่ม ' + add.length); process.exit(0);
  }
  const b = check(); if (b.length) { console.log('ไม่ผ่าน กฎเหล็กข้อ 40 ของใหม่ที่จะเปลืองปุ่มให้ไปอยู่ในหมวดของเมนูตั้งค่า F6 (HOOK.setCat)\n' + b.map(x => '  ' + x).join('\n')); process.exit(1); }
  console.log('ผ่าน ไม่มีปุ่มใหม่นอกทะเบียน ใช้อยู่ ' + [...scan().keys()].filter(k => k[0] !== '~').length + ' ปุ่ม');
}
module.exports = { scan, check, read, FILE };
