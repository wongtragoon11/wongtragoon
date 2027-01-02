#!/usr/bin/env node
/* กฎเหล็กข้อ 63 และ 64 ของทุกอย่างที่แตะได้ต้องใช้ได้เหมือนโลกจริง (ผู้บงการสั่ง 1 ม.ค. 2570 23:57): ตัวล็อกของตาราง docs/rules/real-touch.tsv
   อ่านโค้ดจริงของโลกปัจจุบัน หาทุกจุดที่กด Enter ได้ (รหัส mw ในตาราง HND หรือ H ของแต่ละระบบ) และทุกบริการที่ใช้เวลา (ตาราง SV ของ capitalPlaceSystem.js) ทุกอย่างต้องมีแถว
   ขั้น 3 จริง ตัวละครไปอยู่ตรงนั้นและทำทีละขั้นด้วยตัวเอง  1 ย่อ กดแล้วยืนรอแทนการทำจริง หรือย้ายตัวไปเลย  0 ยังไม่ได้ไล่ดู  9 ป้าย ข้อมูล หรือการซื้อขายที่โลกจริงก็จบที่การคุยกับจ่ายเงิน
   ของใหม่ต้องเป็นขั้น 3 หรือ 9 เท่านั้น ขั้น 0 กับ 1 มีได้เฉพาะแถวที่อยู่ใน OLD ด้านล่าง ซึ่งลดได้อย่างเดียว ห้ามเพิ่ม ขั้นห้ามถอย แถวห้ามหายเว้นแต่ของนั้นไม่มีในเกมแล้ว
   ใช้: node tools/realtouch.js --check (precheck.js เรียก)   --list ดูที่ยังไม่เหมือนจริง   ไม่ถูกโหลดโดยตัวเกม */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), R = path.join(__dirname, '..'), FILE = 'docs/rules/real-touch.tsv', SYS = path.join(R, 'src/modern/systems');
const COLS = ['รหัส', 'ของอะไร', 'ขั้น', 'เหมือนโลกจริงอย่างไร หรือยังขาดอะไร'];
// ของค้างตอนเริ่มกฎ รอบ 389 ลบชื่อออกได้เมื่อแถวนั้นขึ้นขั้น 3 หรือ 9 แล้ว ห้ามเพิ่ม
const OLD = 'mwbs mwbus mwcat mwcfj mwcondo mwcrb mwcrg mwcrh mwcrk mwcrt mwcrv mwcrx mwdel mwec mweh mwek mweu mwew mwex mwfit mwfpl mwftp mwhfk mwhin mwhot mwhout mwibr mwiex mwifb mwiqr mwitk mwiwo mwjob mwlbo mwlen mwlex mwlit mwlxg mwpark mwpbs mwpgm mwpgr mwpov mwpqz mwpsv mwptx mwqc mwqf mwqhb mwqk mwqop mwqot mwrbd mwrcf mwrco mwrcr mwrdn mwrgi mwrgo mwrup mwstaff sv.clot sv.cowk sv.dent sv.dona sv.fish sv.gym sv.hair sv.hotl sv.mass sv.play sv.pray sv.run sv.sing sv.stag sv.toil sv.view'.split(' ').filter(Boolean), OLDN = 77;
const parse = t => { const L = String(t || '').split('\n').filter(x => x.trim() && x[0] !== '#'), bad = [], M = new Map(); if (L.shift() !== COLS.join('\t')) bad.push('หัวตารางผิดรูป'); for (const l of L) { const c = l.split('\t'); if (c.length !== COLS.length || !/^(mw[a-z0-9]+|sv\.[a-z0-9]+)$/.test(c[0]) || !/^[0139]$/.test(c[2]) || c[1].length < 2 || c[3].length < 8) { bad.push('แถวผิดรูป ' + l.slice(0, 60)); continue; } if (M.has(c[0])) bad.push('แถวซ้ำ ' + c[0]); M.set(c[0], c); } return { M, bad }; };
// ของจริงในโค้ด
function real() {
  const S = new Set(); for (const f of fs.readdirSync(SYS)) { if (!/\.js$/.test(f)) continue; const t = fs.readFileSync(path.join(SYS, f), 'utf8'); let m; const re = /(?:const |,)(?:HND|H|DO|D)=\{(?=(?:mw[a-z0-9]+|\[BN\]):)/g;
    while ((m = re.exec(t))) { let i = m.index + m[0].length, d = 1, q = ''; const s = i; for (; i < t.length && d; i++) { const c = t[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; } if (c === "'" || c === '"' || c === '`') q = c; else if (c === '{') d++; else if (c === '}') d--; } let dep = 0, b = t.slice(s, i - 1), k = ''; q = ''; let top = ''; for (let j = 0; j < b.length; j++) { const c = b[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; continue; } if (c === "'" || c === '"' || c === '`') { q = c; continue; } if ('{[('.includes(c)) dep++; else if ('}])'.includes(c)) dep--; else if (!dep) top += c; } for (const a of top.matchAll(/(?:^|,)\s*(mw[a-z0-9]+):/g)) S.add(a[1]); if (b.startsWith('[BN]')) { const n = /\bBN='(mw[a-z0-9]+)'/.exec(t); if (n) S.add(n[1]); } } }
  const c = fs.readFileSync(path.join(SYS, 'capitalPlaceSystem.js'), 'utf8'), a = c.indexOf(' const SV={'), z = c.indexOf('\n const PRICE=', a); if (a < 0 || z < 0) throw new Error('หาตาราง SV ไม่เจอ'); for (const m of c.slice(a, z).matchAll(/^ {2}([a-z]+):\{q:/gm)) S.add('sv.' + m[1]);
  return S;
}
function judge(text, W, before) {
  const { M, bad } = parse(text), miss = [...W].filter(k => !M.has(k)), idle = [...M.keys()].filter(k => !W.has(k));
  if (miss.length) bad.push('ของที่แตะได้ยังไม่บอกว่าเหมือนโลกจริงอย่างไร: ' + miss.join(' ') + ' (เพิ่มแถวใน ' + FILE + ')'); if (idle.length) bad.push('แถวของที่ไม่มีในเกมแล้ว ' + idle.join(' '));
  for (const [k, c] of M) { const n = +c[2]; if (n < 3 && !OLD.includes(k)) bad.push('ของใหม่ ' + k + ' (' + c[1] + ') กดแล้วยืนรอหรือย้ายตัวไปเลย ไม่เหมือนโลกจริง ขึ้นเว็บไม่ได้'); if (n >= 3 && OLD.includes(k)) bad.push('แถว ' + k + ' ครบแล้ว ลบชื่อออกจาก OLD ใน tools/realtouch.js ด้วย');
    const b = before && before.get(k); if (b && b[2] !== '9' && n < +b[2]) bad.push('แถว ' + k + ' ถอยจากขั้น ' + b[2] + ' เหลือ ' + n); if (b && b[2] === '1' && n === 9) bad.push('แถว ' + k + ' เปลี่ยนจากย่อเป็นป้ายไม่ได้ ต้องทำให้จริง'); }
  if (OLD.length > OLDN) bad.push('รายการของค้าง OLD โตขึ้น ลดได้อย่างเดียว'); return { M, bad };
}
// กฎเหล็กข้อ 64 (ผู้บงการสั่ง 2 ม.ค. 2570 02:12 และ 02:20): นั่ง นอน ลุก ใช้ปุ่ม Z ทางเดียว แถวที่ขึ้นขั้น 3 ต้องไล่ขั้นที่คนจริงทำอย่างน้อยสามขั้น ทุกชนิดที่นั่งมีเสียงนั่ง ลุก และเหยียบ
const STEPLESS = new Set('mwep mwpdr mwpld mwpsg mwrcv'.split(' '));// แถวขั้น 3 ที่มีก่อนรอบ 392
function seatRule(M, src) {
  const o = []; for (const [k, c] of M) if (c[2] === '3' && !STEPLESS.has(k) && !/^ขั้น: [^>]{3,} > [^>]{3,} > .{3,}/.test(c[3])) o.push('แถว ' + k + ' ขึ้นขั้น 3 แล้วแต่ไม่ได้ไล่ขั้นที่คนจริงทำ (เขียนว่า ขั้น: หนึ่ง > สอง > สาม)');
  for (const [f, t] of Object.entries(src)) { const a = t.replace(/\/\*[\s\S]*?\*\//g, ''); if (/กด Enter (?:เพื่อ)?(?:นั่ง|นอน|งีบ)(?!ง)/.test(a)) o.push(f + ' ยังบอกให้กด Enter นั่งหรือนอน'); if (!/seatSystem|lifeSystem/.test(f) && /\.sit=Object|\.L\.sit=\{|sitStart\(/.test(a)) o.push(f + ' เริ่มท่านั่งเอง ต้องผ่านปุ่ม Z ของ seatSystem.js'); if (/t:'(?:นั่งพัก|นอนหลับ|งีบหลับ|นั่งบน|นอนบน)[^']*',a:/.test(a)) o.push(f + ' มีเมนูให้เลือกนั่งหรือนอน'); }
  const q = src['src/modern/systems/seatSystem.js'] || '', i = q.indexOf(' const CL={'), b = q.slice(i, q.indexOf('\n const ups', i)), R9 = b.split('\n').slice(1); if (i < 0 || R9.length < 5) o.push('ไม่พบตารางชนิดที่นั่ง CL'); else for (const r of R9) if (!/sf:'\w+'/.test(r) || !/set:'\w+'/.test(r) || !/,s:\[\[/.test(r) || !/,u:\[\[/.test(r)) o.push('ชนิดที่นั่งไม่มีเสียงครบ ' + r.trim().slice(0, 30));
  if (!/SE\(\)\.down\(\)/.test(src['src/modern/systems/lifeSystem.js'] || '')) o.push('ปุ่ม Z ไม่ได้ถามที่นั่งก่อนนั่งพื้น'); return o;
}
const srcs = () => { const o = {}; for (const d of ['src/modern/systems', 'src/game']) for (const f of fs.readdirSync(path.join(R, d))) if (/\.js$/.test(f)) o[d + '/' + f] = fs.readFileSync(path.join(R, d, f), 'utf8'); return o; };
const table = () => fs.readFileSync(path.join(R, FILE), 'utf8');
function check() { const g = cp.spawnSync('git', ['show', 'origin/main:' + FILE], { cwd: R, encoding: 'utf8' }), q = judge(table(), real(), g.status === 0 ? parse(g.stdout).M : null); q.bad.push(...seatRule(q.M, srcs())); return q; }
// แกล้งทำผิดทุกแบบ ตัวล็อกต้องจับได้ทุกแบบ คืนแบบที่จับไม่ได้
function self() {
  const t = table(), W = real(), M0 = parse(t).M, add = n => t.trimEnd() + '\n' + ['mwzznew', 'ของทดสอบ', n, 'กดแล้วยืนรอ 30 วินาที'].join('\t') + '\n', W2 = new Set([...W, 'mwzznew']), three = [...M0.values()].find(c => c[2] === '3'), set = (k, n) => t.split('\n').map(l => { const c = l.split('\t'); if (c[0] === k) c[2] = n; return c.join('\t'); }).join('\n');
  const C = [['ของใหม่ไม่มีแถว', t, W2, /mwzznew/], ['ของใหม่แบบยืนรอ', add('1'), W2, /ไม่เหมือนโลกจริง/], ['ของใหม่ยังไม่ได้ไล่', add('0'), W2, /ไม่เหมือนโลกจริง/], ['ขั้นถอย', set(three[0], '1'), W, /ถอยจากขั้น 3/], ['แถวหาย', t.split('\n').filter(l => !l.startsWith(three[0] + '\t')).join('\n'), W, /ยังไม่บอกว่า/]];
  // กฎข้อ 64 แกล้งทำผิด: เมนูนั่ง ข้อความ Enter นอน เริ่มท่านั่งเอง แถวไม่มีขั้น ที่นั่งไม่มีเสียง
  const Z = srcs(), LS = 'src/modern/systems/', w64 = (f, a) => Object.assign({}, Z, { [f]: a(Z[f] || '') }), C64 = [['เมนูให้เลือกนั่ง', M0, w64(LS + 'x.js', () => "[{t:'นั่งพักบนโซฟา',a:'q'}]"), /เมนูให้เลือกนั่ง/], ['ข้อความกด Enter นอน', M0, w64(LS + 'x.js', () => "'เตียง (กด Enter นอน)'"), /ยังบอกให้กด Enter/], ['เริ่มท่านั่งเอง', M0, w64(LS + 'x.js', () => 'L9.sitStart(1)'), /เริ่มท่านั่งเอง/], ['แถวไม่มีขั้น', new Map([...M0, ['mwzznew', ['mwzznew', 'ของ', '3', 'ทำได้จริงแล้ว']]]), Z, /ไม่ได้ไล่ขั้น/], ['ที่นั่งไม่มีเสียงลุก', M0, w64(LS + 'seatSystem.js', t => t.replace(",u:[['mwqsou',0]]", '')), /เสียงครบ/]].filter(([, m, z, re]) => !seatRule(m, z).some(b => re.test(b))).map(c => c[0]);
  return C.filter(([, x, w, re]) => !judge(x, w, M0).bad.some(b => re.test(b))).map(c => c[0]).concat(C64);
}
module.exports = { check, self, judge, real, parse, FILE };
if (require.main === module) {
  if (process.argv.includes('--codes')) { console.log([...real()].sort().join(' ')); process.exit(0); }
  const { M, bad } = check(), n = s => [...M.values()].filter(c => c[2] === s).length; if (process.argv.includes('--list')) for (const c of M.values()) if (+c[2] < 3) console.log((c[2] === '1' ? 'ย่อ ' : 'ยังไม่ได้ไล่ ') + c[0] + ' ' + c[1] + ' / ' + c[3]);
  const s = bad.length ? [] : self(), b = bad.concat(s.map(x => 'ตัวล็อกจับไม่ได้เมื่อ ' + x)); console.log(b.length ? 'ไม่ผ่าน ' + b.length + ' ข้อ\n  ' + b.join('\n  ') : 'ผ่าน ของที่แตะได้ ' + M.size + ' อย่าง จริง ' + n('3') + ' ป้ายหรือซื้อขาย ' + n('9') + ' ยังย่อ ' + n('1') + ' ยังไม่ได้ไล่ ' + n('0')); process.exit(b.length ? 1 : 0);
}
