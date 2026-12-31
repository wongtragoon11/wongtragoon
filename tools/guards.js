#!/usr/bin/env node
// ตัวล็อกตัวกันและตัวซ่อม (รอบ 288 กฎเหล็กข้อ 30 ผู้บงการสั่ง 24 ธ.ค. 2569 17:35 "จดไว้เป็นกฎหลัก ต้องกันบั๊ก พังแล้วต้องซ่อม มันเป็นกฎของทุกอย่าง เพื่อไม่ให้มันเกิดขึ้นอีก แล้วใครก็ทำอะไรกับสิ่งนี้ไม่ได้")
// นับตัวกันกับตัวซ่อมทุกตัวจากโค้ดจริง แล้วเทียบกับบัญชีล็อก docs/rules/guards.lock หายแม้ตัวเดียว = ไม่ผ่าน ส่งขึ้นเว็บไม่ได้ (precheck.js ด่าน และ golive.js เรียก)
// ใช้: node tools/guards.js --check           ตรวจ (ค่าเริ่มต้น) ต้องขึ้นว่า ผ่าน
//      node tools/guards.js --check --main    ตรวจ และต้องเทียบกับบัญชีบน main ให้ได้ด้วย (ตอนจะขึ้นเว็บ)
//      node tools/guards.js --write           ล็อกตัวที่เพิ่มใหม่ เพิ่มได้อย่างเดียว ของที่หายไม่ยอมเขียน
//      node tools/guards.js --write --order "คำสั่งของผู้บงการ" --why "เหตุ"   ทางเดียวที่ถอดตัวกันได้ จดไว้ในบัญชีตลอดไป
// ในบัญชีมี: game ส่วนของเกม (ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม จำนวนอาการที่รู้จัก) / mw กฎของโลกปัจจุบัน / grd ตัวกันของสมุดเงินกับสมุดของ / srv ตัวกันของเซิร์ฟเวอร์ / job งานสำรองข้อมูลตามเวลา / gate ด่านกับจำนวนข้อ / pre ข้อตรวจเร็ว / reg แถวทะเบียนบั๊ก / rule กฎเหล็ก / list เช็คลิสต์
// ของใหม่ต้องมีครบ: ส่วนใหม่ของเกมที่มีเลขมากกว่า NEW ต้องมีทั้งตัวตรวจ ตัวซ่อม และตัวตรวจตอนเริ่ม ระบบใหม่ของโลกปัจจุบันต้องมีกฎที่มีตัวซ่อม
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1] && !/^--/.test(process.argv[i + 1]) ? process.argv[i + 1] : ''; }, has = n => process.argv.includes('--' + n);
const R = path.resolve(arg('dir') || path.join(__dirname, '..')), LOCK = 'docs/rules/guards.lock', NEW = 2860; // ส่วนของเกมที่มีอยู่ก่อนรอบ 288 เลขไม่เกิน 2860
const rd = f => fs.readFileSync(path.join(R, f), 'utf8'), ls = d => { try { return fs.readdirSync(path.join(R, d)).filter(f => /\.js$/.test(f)).sort(); } catch (e) { return []; } };
const bare = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''), cnt = (t, re) => (t.match(re) || []).length;

// ---------- นับจากโค้ดจริง ----------
function scan() {
  const o = new Map(), bad = [];
  // รอบ 295: ส่วนเก่าที่ซ่อมจากไฟล์ system-keeper.js (หรือซ่อมที่อื่น หรือเป็นข้อมูลคงที่) เลขส่วนอยู่ในคำอธิบายของไฟล์นั้น ส่วนเก่าที่มีตัวตรวจแต่ไม่มีตัวซ่อมต้องอยู่ในรายชื่อครบ
  const KF = 'src/game/system-keeper.js', cov = new Set(fs.existsSync(path.join(R, KF)) ? [...rd(KF).matchAll(/^ {3}(?:ซ่อมแทนส่วน|ซ่อมที่อื่นอยู่แล้ว|ข้อมูลคงที่[^:\n]*):([^\n]*)$/gm)].flatMap(m => m[1].match(/\b\d{6}\b/g) || []) : []); // ไม่ใส่เป็นชนิดใหม่ในบัญชีล็อก ตัวล็อกที่อยู่บน main ไม่รู้จัก จะฟ้องว่าหาย (B295-06) ถอดเลขส่วนออกจากรายชื่อก็ไม่ผ่านอยู่แล้วที่ข้อ มีตัวตรวจแต่ไม่มีตัวซ่อม
  for (const f of ls('src/game')) for (const m of rd('src/game/' + f).matchAll(/\/\/#region \[game (\d+)\][^\n]*\n([\s\S]*?)\/\/#endregion/g)) {
    const c = bare(m[2]), a = [cnt(c, /\bCHK\.push\(/g), cnt(c, /__R5FXH\b[^;\n]{0,40}?\.push\(/g), cnt(c, /__R5DGH\b[^;\n]{0,40}?\.push\(/g)], msg = cnt(c, /\b(?:o|is|fx)\.push\(/g) + (/function watchdog\(/.test(c) ? cnt(c, /\bfx\(['"]/g) : 0);
    if (a[0] + a[1] + a[2]) o.set('game ' + m[1], [a[0], a[1], a[2], msg]);
    for (const g of c.matchAll(/\bgrd\(\{\s*id:\s*'([a-z0-9_]+)'/g)) o.set('grd ' + g[1], [1]);
    if (+m[1] <= NEW && a[0] && !a[1] && !/function watchdog\(/.test(c) && !cov.has(m[1])) bad.push('ส่วนเก่าของเกม ' + m[1] + ' (' + f + ') มีตัวตรวจแต่ไม่มีตัวซ่อม เพิ่มตัวซ่อมในส่วนนั้นหรือใน system-keeper.js');
    if (+m[1] > NEW && a.some(n => !n)) bad.push('ส่วนใหม่ของเกม ' + m[1] + ' (' + f + ') ขาด' + ['ตัวตรวจ CHK', 'ตัวซ่อม __R5FXH', 'ตัวตรวจตอนเริ่ม __R5DGH'].filter((x, i) => !a[i]).join(' และ'));
  }
  for (const d of ['core', 'systems']) for (const f of ls('src/modern/' + d)) {
    const c = bare(rd('src/modern/' + d + '/' + f)), W = new Set(['MW.rule']); for (const m of c.matchAll(/(?:const |let |,)\s*(\w+)\s*=\s*\([^()]*\)\s*=>\s*MW\.rule\(/g)) W.add(m[1]);
    let n = 0; for (const w of W) for (const m of c.matchAll(new RegExp('(?<![\\w.])' + w.replace('.', '\\.') + "\\(\\s*'([A-Za-z0-9_]+)'", 'g'))) { o.set('mw ' + m[1], [1]); n++; }
    o.set('mwf ' + f, [n]);
  }
  for (const f of ls('server/src')) for (const m of bare(rd('server/src/' + f)).matchAll(/\.reg\(\{\s*id:\s*([^,]{1,40}),/g)) o.set('srv ' + m[1].replace(/['"\s]/g, ''), [1]);
  for (const l of rd('tools/gate.js').split('\n')) { const m = l.match(/\['(?:--no-warnings', ')?((?:tools|server)\/[^']+\.js)'/), p = l.match(/ผ่าน (\d+)(?: ข้อ)? ไม่ผ่าน 0/); if (m) { const k = 'gate ' + m[1], v = p ? +p[1] : 1; o.set(k, [Math.max(v, (o.get(k) || [0])[0])]); } }
  for (const f of fs.readdirSync(path.join(R, '.github/workflows')).sort()) { const n = cnt(rd('.github/workflows/' + f).replace(/^\s*#.*$/gm, ''), /^\s*-\s*cron:/gm); if (n) o.set('job ' + f, [n]); }
  o.set('pre ข้อตรวจเร็ว', [cnt(bare(rd('tools/precheck.js')), /\bok\(/g)]);
  for (const m of rd('docs/rules/bug-registry.md').matchAll(/^\|\s*(B\d{3}-\d{2})\s*\|/gm)) o.set('reg ' + m[1], [1]);
  const C = rd('docs/rules/core-full.md'), sec = t => { const i = C.search(new RegExp('^## ' + t, 'm')); if (i < 0) return ''; const j = C.slice(i + 3).search(/^## /m); return j < 0 ? C.slice(i) : C.slice(i, i + 3 + j); };
  for (const [k, t] of [['rule', '1\\.'], ['list', '8\\.']]) { const L = [...sec(t).matchAll(/^(\d+)\. /gm)].map(m => +m[1]); L.forEach(n => o.set(k + ' ' + n, [1])); if (!L.length) bad.push('อ่าน' + (k === 'rule' ? 'กฎเหล็ก' : 'เช็คลิสต์') + 'ใน CLAUDE.md ไม่ได้'); }
  return { o, bad };
}

// ---------- บัญชีล็อก ----------
const parse = t => { const o = new Map(), gone = []; for (const l of String(t || '').split('\n')) { if (!l.trim() || l[0] === '#') continue; if (/^gone /.test(l)) { gone.push(l.slice(5)); continue; } const m = /^(.+?) = ([\d ]+)$/.exec(l); if (m) { const v = m[2].trim().split(/\s+/).map(Number), w = o.get(m[1]); o.set(m[1], w ? v.map((n, i) => Math.max(n, w[i] || 0)) : v); } } return { o, gone: [...new Set(gone)] }; }; // สองสาขาชนกันในไฟล์นี้: สั่ง --write ได้เลย เอาค่ามากกว่าของทั้งสองฝั่ง
const NM = { game: 'ตัวกันของเกม ส่วน', mw: 'กฎของโลกปัจจุบัน', mwf: 'จำนวนกฎในไฟล์', srv: 'ตัวกันของเซิร์ฟเวอร์', grd: 'ตัวกันของสมุดที่เซิร์ฟเวอร์ตัดสิน', job: 'งานตามเวลา', gate: 'ด่าน', pre: 'จำนวน', reg: 'แถวทะเบียนบั๊ก', rule: 'กฎเหล็กข้อ', list: 'เช็คลิสต์ข้อ' }, PN = ['ตัวตรวจ', 'ตัวซ่อม', 'ตัวตรวจตอนเริ่ม', 'อาการที่รู้จัก'];
const nm = k => { const i = k.indexOf(' '); return (NM[k.slice(0, i)] || k.slice(0, i)) + ' ' + k.slice(i + 1); };
// ของใน a ที่หายหรือลดลงใน b
const lost = (a, b) => { const L = []; for (const [k, v] of a) { const w = b.get(k); if (!w) { if (v.some(n => n)) L.push([k, nm(k) + ' หายไปทั้งตัว']); continue; } v.forEach((n, i) => { if ((w[i] || 0) < n) L.push([k, nm(k) + (v.length > 1 ? ' ' + PN[i] : '') + ' เหลือ ' + (w[i] || 0) + ' จาก ' + n]); }); } return L; };
const okGone = (G, k) => G.some(g => g.startsWith(k + ' | ') && g.split(' | ').length >= 4 && g.split(' | ')[3].trim().length >= 8);
const git = a => { const r = cp.spawnSync('git', a, { cwd: R, encoding: 'utf8', timeout: 60000, maxBuffer: 16 * 1024 * 1024 }); return r.status === 0 ? r.stdout : null; };
function onMain() { if (process.env.GUARDS_MAIN) return fs.readFileSync(process.env.GUARDS_MAIN, 'utf8'); if (has('main')) git(['fetch', '-q', 'origin', 'main']); const t = git(['show', 'origin/main:' + LOCK]); if (t !== null) return t; return git(['cat-file', '-e', 'origin/main']) !== null ? '' : null; }

const { o: now, bad } = scan(), old = fs.existsSync(path.join(R, LOCK)) ? parse(rd(LOCK)) : { o: new Map(), gone: [] };
const say = L => L.slice(0, 40).forEach(x => console.log('  ไม่ผ่าน ' + x));
if (has('write')) {
  const D = lost(old.o, now).filter(x => !okGone(old.gone, x[0])), od = String(arg('order') || '').replace(/[|\n]/g, ' ').trim(), why = String(arg('why') || '').replace(/[|\n]/g, ' ').trim();
  if (bad.length) { console.log('ไม่เขียน ของใหม่ยังไม่ครบ'); say(bad); process.exit(1); }
  if (D.length && (od.length < 8 || why.length < 8)) { console.log('ไม่เขียน มีตัวกันหายไป ' + D.length + ' รายการ คืนของเดิมก่อน ถอดได้เฉพาะเมื่อผู้บงการสั่ง ใส่ --order "คำสั่งของผู้บงการ" --why "เหตุ"'); say(D.map(x => x[1])); process.exit(1); }
  const t = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16).replace('T', ' '); for (const [k, w] of D) old.gone.push([k, t, w + ' เหตุ ' + why, od].join(' | '));
  const K = [...now.keys()].filter(k => now.get(k).some(n => n) || /^mwf /.test(k)).sort((a, b) => (a < b ? -1 : 1));
  const body = ['# บัญชีล็อกตัวกันและตัวซ่อม (กฎเหล็กข้อ 30) ห้ามแก้ด้วยมือ เขียนด้วย node tools/guards.js --write เพิ่มได้อย่างเดียว', '# game = ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม อาการที่รู้จัก / gate = จำนวนข้อที่ต้องผ่าน / gone = ตัวที่ผู้บงการสั่งให้ถอด'].concat(K.map(k => k + ' = ' + now.get(k).join(' ')), old.gone.map(g => 'gone ' + g)).join('\n') + '\n';
  fs.writeFileSync(path.join(R, LOCK), body); console.log('ล็อกแล้ว ' + K.length + ' รายการ เพิ่มใหม่ ' + K.filter(k => !old.o.has(k)).length + (D.length ? ' ถอดตามคำสั่ง ' + D.length : '')); process.exit(0);
}
const F = bad.slice(); if (/^(<{7}|={7}|>{7})/m.test(fs.existsSync(path.join(R, LOCK)) ? rd(LOCK) : '')) F.push('บัญชีล็อกมีรอยชนกันจากการรวมสาขา รัน node tools/guards.js --write'); if (!old.o.size) F.push('ไม่มีบัญชีล็อก ' + LOCK + ' รัน node tools/guards.js --write');
for (const [k, w] of lost(old.o, now)) if (!okGone(old.gone, k)) F.push(w + ' คืนของเดิม ห้ามถอด');
if (old.o.size) { const miss = lost(now, old.o); if (miss.length) F.push('ของใหม่ยังไม่ได้ล็อก ' + miss.length + ' รายการ (' + miss.slice(0, 3).map(x => nm(x[0])).join(' / ') + ') รัน node tools/guards.js --write'); }
const M = onMain(); if (M === null) { if (has('main')) F.push('อ่านบัญชีล็อกบน main ไม่ได้ เทียบไม่ได้ ห้ามขึ้นเว็บ'); } else if (M) { const P = parse(M); for (const [k, w] of lost(P.o, old.o)) if (!okGone(old.gone, k)) F.push('บัญชีล็อกถูกแก้: ' + w + ' (เทียบกับบนเว็บ)'); for (const g of P.gone) if (!old.gone.includes(g)) F.push('บันทึกการถอดตัวกันหายไปจากบัญชี: ' + g.slice(0, 80)); }
const sum = p => [...now].filter(([k]) => k.startsWith(p + ' ')).reduce((a, [, v]) => v.map((n, i) => (a[i] || 0) + n), []), g = sum('game');
if (F.length) { console.log('ไม่ผ่าน ' + F.length + ' ข้อ'); say(F); process.exit(1); }
console.log('ผ่าน ตัวกันอยู่ครบ: เกมเดิม ตัวตรวจ ' + g[0] + ' ตัวซ่อม ' + g[1] + ' ตัวตรวจตอนเริ่ม ' + g[2] + ' รู้จัก ' + g[3] + ' อาการ / โลกปัจจุบัน ' + (sum('mw')[0] || 0) + ' กฎ / เซิร์ฟเวอร์ ' + (sum('srv')[0] || 0) + ' / ด่าน ' + [...now.keys()].filter(k => /^gate /.test(k)).length + ' / ทะเบียนบั๊ก ' + (sum('reg')[0] || 0) + ' แถว / ระบบเก่าที่มีตัวตรวจแต่ยังไม่มีตัวซ่อมในส่วนเดียวกัน ' + [...now].filter(([k, v]) => /^game /.test(k) && v[0] && !v[1]).length + ' ส่วน' + (M === null ? ' (ยังไม่ได้เทียบกับ main)' : M ? '' : ' (บน main ยังไม่มีบัญชีล็อก)')); process.exit(0);
