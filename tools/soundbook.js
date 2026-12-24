#!/usr/bin/env node
// ตัวตรวจทะเบียนเสียง (รอบ 297 กฎเหล็กข้อ 35 ผู้บงการสั่ง 24 ธ.ค. 2569 23:06 ต้องฟังเสียงก่อนใส่ทุกชิ้น จะได้ไม่มั่วเสียง)
// เทียบเสียงทุกไฟล์ในเกมจริง (ฝังใน index.html และไฟล์ sfx*.bin) กับทะเบียน tools/soundlib/heard.tsv ที่ tools/soundear.py เป็นคนจดหลังฟังแล้ว ไม่ต้องมีโมเดล ราว 2 วินาที
// ใช้: node tools/soundbook.js --check          ตรวจ (precheck.js ด่าน และ golive.js เรียก) ต้องขึ้นว่า ผ่าน
//      node tools/soundbook.js --list           รายชื่อเสียงที่ยังไม่ได้ฟัง
//      node tools/soundbook.js --weak           รายชื่อเสียงเก่าที่วัดแล้วน่าสงสัยว่ากาก เรียงตามชุด (ไว้ไล่แก้รอบถัดไป)
//      node tools/soundbook.js --check --dir โฟลเดอร์    ตรวจคลังอื่น (ชุดทดสอบใช้)
// ไม่ผ่านเมื่อ: หนึ่ง มีเสียงใหม่หรือไฟล์เปลี่ยนที่ยังไม่ได้ฟัง สอง แถวในทะเบียนถูกแก้ด้วยมือ สาม แถวแบบ "เดิม" เพิ่มขึ้น (ของใหม่ต้องเป็น ผ่าน หรือ ผู้บงการเลือก)
//               สี่ ชุดเสียงต่อสู้ใช้ไฟล์ที่ไม่ผ่าน มีน้อยกว่าที่กำหนด หรือยังมีไฟล์กากชุดเก่าอยู่ในชุด
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const has = n => process.argv.includes('--' + n), arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const R = path.resolve(arg('dir') || path.join(__dirname, '..')), BOOK = path.join(R, 'tools/soundlib/heard.tsv');
const COLS = ['ชื่อ', 'md5', 'ผล', 'ชนิด', 'หน้าที่', 'วินาที', 'ดัง', 'โทรศัพท์', 'แหลมสุด', 'ได้ยินเป็น', 'ต้องได้ยิน', 'รอบ', 'ลายเซ็น'], OKV = ['ผ่าน', 'เดิม', 'ผู้บงการเลือก'];
const OLD_MAX = +(/^OLD_MAX=(\d+)/m.exec(fs.existsSync(path.join(R, 'tools/soundlib/heard.rule')) ? fs.readFileSync(path.join(R, 'tools/soundlib/heard.rule'), 'utf8') : '') || [])[1] || 0;
const md5 = b => crypto.createHash('md5').update(b).digest('hex'), sign = r => crypto.createHash('sha256').update('ฟังด้วยเครื่องกลางรอบ297|' + r.slice(0, -1).join('|'), 'utf8').digest('hex').slice(0, 10);

function game() {
  const s = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), G = new Map();
  const js = id => { const t = '<script type="application/json" id="' + id + '">', a = s.indexOf(t); return a < 0 ? null : JSON.parse(s.slice(a + t.length, s.indexOf('</script>', a))); };
  const P = js('sfxpack'); for (const n in P) G.set(n, md5(Buffer.from(P[n].b, 'base64')));
  let cur = null, knb = {};
  for (const id of ['sfxext', 'sfx189']) {
    const M = js(id); if (!M) continue; if (M.cur) cur = M.cur; if (M.knb) knb = M.knb;
    const B = M.packs.map(p => fs.readFileSync(path.join(R, Array.isArray(p) ? p[0] : p && p.f || p)));
    for (const e of M.e || []) if (!G.has(e[0])) G.set(e[0], md5(B[e[1]].subarray(e[2], e[2] + e[3])));
    for (const k in M.beds || {}) { const b = M.beds[k]; if (!G.has(b[0])) G.set(b[0], md5(B[b[1]].subarray(b[2], b[2] + b[3]))); }
  }
  return { G, cur: cur || {}, knb };
}
function book() {
  const L = fs.readFileSync(BOOK, 'utf8').replace(/\n$/, '').split('\n'), T = new Map(), bad = [];
  if (L[0] !== COLS.join('\t')) bad.push('หัวตารางของทะเบียนผิดรูป');
  for (const l of L.slice(1)) { const c = l.split('\t'); if (c.length !== COLS.length || T.has(c[0])) { bad.push('แถวผิดรูปหรือซ้ำ ' + l.slice(0, 40)); continue; } T.set(c[0], c); }
  return { T, bad };
}
// ชุดเสียงต่อสู้ที่รอบ 297 เปลี่ยนใหม่ทั้งชุด: [ชื่อชุด, จำนวนไฟล์อย่างน้อย] อ่านจากไฟล์กติกาเดียวกับที่ชุดทดสอบใช้
const FIGHT = (/^FIGHT=(.+)$/m.exec(fs.existsSync(path.join(R, 'tools/soundlib/heard.rule')) ? fs.readFileSync(path.join(R, 'tools/soundlib/heard.rule'), 'utf8') : '') || [, ''])[1].split(',').filter(Boolean).map(x => x.split(':')).map(([k, n]) => [k, +n]);

function check() {
  if (!fs.existsSync(BOOK)) return ['ไม่มีทะเบียนเสียง tools/soundlib/heard.tsv'];
  const { G, cur, knb } = game(), { T, bad } = book(), miss = [], chg = [], sig = [], res = [], old = [...T.values()].filter(c => c[2] === 'เดิม').length;
  for (const [n, h] of G) { const c = T.get(n); if (!c) miss.push(n); else if (c[1] !== h) chg.push(n); }
  for (const [n, c] of T) { if (sign(c) !== c[12]) sig.push(n); else if (!OKV.includes(c[2])) res.push(n + ' ' + c[2]); }
  if (miss.length) bad.push('เสียงใหม่ที่ยังไม่ได้ฟัง ' + miss.length + ' ไฟล์: ' + miss.slice(0, 12).join(' '));
  if (chg.length) bad.push('ไฟล์เสียงเปลี่ยนแล้วยังไม่ได้ฟังใหม่ ' + chg.length + ' ไฟล์: ' + chg.slice(0, 12).join(' '));
  if (sig.length) bad.push('แถวในทะเบียนถูกแก้ด้วยมือ ' + sig.length + ' แถว: ' + sig.slice(0, 12).join(' ') + ' (ให้เครื่องฟังจดใหม่ด้วย python3 -I tools/soundear.py book)');
  if (res.length) bad.push('มีเสียงที่ผลฟังไม่ผ่านอยู่ในเกม: ' + res.slice(0, 12).join(' '));
  if (old > OLD_MAX) bad.push('แถวแบบ เดิม มี ' + old + ' เกินที่ล็อกไว้ ' + OLD_MAX + ' เสียงใหม่ต้องฟังแล้วได้ผลว่า ผ่าน เท่านั้น');
  for (const [k, n] of FIGHT) {
    const L = (cur[k] || [...G.keys()].filter(x => new RegExp('^r_' + k + '_\\d+$').test(x))).filter(x => G.has(x)), no = L.filter(x => { const c = T.get(x); return !c || (c[2] !== 'ผ่าน' && c[2] !== 'ผู้บงการเลือก'); });
    if (L.length < n || no.length) bad.push('ชุดเสียงต่อสู้ ' + k + ' มี ' + L.length + ' ไฟล์ ต้องไม่ต่ำกว่า ' + n + (no.length ? ' และมีไฟล์ที่ยังไม่ผ่านการฟัง ' + no.slice(0, 6).join(' ') : ''));
  }
  // B308-04: เสียงที่ฟังและจดแล้วต้องยังอยู่ในเกม เดิมรวมสาขาแล้วได้ index.html ของอีกฝ่ายมา เสียงใหม่ 7 ไฟล์หายไปโดยไม่มีใครรู้จนด่านเต็มตกทุกเครื่อง (เสียงเก่าที่เลิกใช้ก็เก็บไว้ ไม่ลบ)
  { const lost = [...T.keys()].filter(n => !G.has(n)); if (lost.length) bad.push('เสียงที่จดในทะเบียนหายจากเกม ' + lost.length + ' ไฟล์: ' + lost.slice(0, 8).join(' ') + ' (มักเกิดตอนรวมสาขาแล้วเลือก index.html ของฝ่ายเดียว ให้คัดก้อน sfxpack จากสาขาที่มีเสียงครบกลับมา)'); }
  // B297-12: หน้าที่เสียงที่ผูกกับชุดเสียงต่อสู้ ต้องเล่นไฟล์ของชุดปัจจุบัน เดิมเปลี่ยนชุดแล้วหน้าที่เสียง 10 หน้าที่ยังเล่นไฟล์เก่า
  { const F9 = new Set(FIGHT.map(x => x[0])), st = []; for (const r in knb) for (const n of knb[r]) { const m = /^r_(.+)_\d+$/.exec(n); if (m && F9.has(m[1]) && cur[m[1]] && !cur[m[1]].includes(n)) st.push(r + ' ' + n); } if (st.length) bad.push('หน้าที่เสียงยังเล่นไฟล์เก่าของชุดเสียงต่อสู้ที่เปลี่ยนแล้ว ' + st.length + ' จุด: ' + st.slice(0, 8).join(' | ') + ' (รัน python3 -I tools/tests-r209/build297/inject297.py โฟลเดอร์คลัง)'); }
  // B306-01: ชุดเสียงต่อสู้ที่สุ่มเล่นทั้งชุด ไฟล์ในชุดต้องดังใกล้กันบนลำโพงโทรศัพท์ เดิมชุด hit_block ต่างกัน 9.2 เดซิเบล ตีโดนเกราะปราณจึงสุ่มได้ทั้งเสียงเบาและเสียงหนัก ชุดที่ต่างกันมากต้องให้โค้ดเลือกไฟล์ตามขนาดตัว (SIZED)
  { const RT = fs.existsSync(path.join(R, 'tools/soundlib/heard.rule')) ? fs.readFileSync(path.join(R, 'tools/soundlib/heard.rule'), 'utf8') : '', MAX = +((/^SPREAD_MAX=([\d.]+)$/m.exec(RT) || [])[1] || 0), SZ = ((/^SIZED=(.*)$/m.exec(RT) || [, ''])[1]).split(',').filter(Boolean), AF = path.join(R, 'src/game/audio-engine.js'), AE = fs.existsSync(AF) ? fs.readFileSync(AF, 'utf8') : ''; // B306-03: ไม่มีไฟล์ = ถือว่าโค้ดไม่ได้เลือกตามขนาด ฟ้องเป็นข้อความ ไม่พังทั้งตัวตรวจ
    if (!(MAX > 0 && MAX <= 7)) bad.push('ค่า SPREAD_MAX ใน tools/soundlib/heard.rule หายหรือถูกเพิ่ม (ต้องไม่เกิน 7)');
    for (const [k] of FIGHT) { const ph = (cur[k] || []).filter(x => T.has(x)).map(x => +T.get(x)[7]).filter(Number.isFinite); if (ph.length < 2) continue; const sp = Math.max(...ph) - Math.min(...ph);
      if (SZ.includes(k)) { if (!new RegExp("const BLK=\\{s:\\[\\['r_" + k + "_\\d+'").test(AE) || new RegExp("knSp\\(rs\\('" + k + "'\\),|sh[a-z]*:\\[\\['" + k + "'").test(AE)) bad.push('ชุด ' + k + ' จดไว้ว่าเลือกไฟล์ตามขนาดตัว แต่โค้ดยังสุ่มเล่นทั้งชุดตอนตีโดนเกราะปราณ หรือไม่มีตาราง BLK'); }
      else if (MAX > 0 && sp > MAX) bad.push('ชุดเสียงต่อสู้ ' + k + ' ไฟล์ในชุดดังต่างกันบนลำโพงโทรศัพท์ ' + sp.toFixed(1) + ' เดซิเบล เกิน ' + MAX + ' ตีซ้ำจะได้เสียงเบาบ้างหนักบ้าง ให้คัดไฟล์ใหม่ หรือให้โค้ดเลือกไฟล์ตามขนาดตัวแล้วจดชื่อชุดที่ SIZED'); } }
  if (!FIGHT.length || !OLD_MAX) bad.push('ไฟล์กติกา tools/soundlib/heard.rule หายหรือว่าง');
  if (!bad.length) console.log('ผ่าน ทะเบียนเสียงครบ ' + G.size + ' เสียง (ฟังแล้วผ่าน ' + [...T.values()].filter(c => c[2] === 'ผ่าน').length + ' ผู้บงการเลือก ' + [...T.values()].filter(c => c[2] === 'ผู้บงการเลือก').length + ' เสียงเดิมก่อนมีกฎ ' + old + ') ชุดเสียงต่อสู้ ' + FIGHT.length + ' ชุดครบ');
  return bad;
}
if (require.main === module) {
  if (has('list')) { const { G } = game(), { T } = book(); console.log([...G].filter(([n, h]) => !T.has(n) || T.get(n)[1] !== h).map(x => x[0]).join('\n') || 'ไม่มี ฟังครบทุกเสียงแล้ว'); process.exit(0); }
  if (has('weak')) {
    const { G } = game(), { T } = book(), S = new Map(); // เกณฑ์หยาบกว่า RULE ใน soundear.py: เบามาก โทรศัพท์ไม่ได้ยิน อับ หรือเสียงกระทบที่ได้ยินเป็นเสียงติ๊ก
    for (const [n, c] of T) { if (!G.has(n) || c[2] !== 'เดิม') continue; const r = +c[6], p = +c[7], h = +c[8], w = []; if (r < -30) w.push('เบา'); if (p < -36) w.push('โทรศัพท์ไม่ได้ยิน'); if (h < 900) w.push('อับ'); if (c[3] === 'hit' && /^(Tick|Tick-tock|Clicking|Mouse|Computer keyboard|Typing|Finger snapping|Scissors|Camera|Drum machine|Music|Scratch|Noise|Static|Hum|Silence|Clock|Fart)\b/.test(c[9])) w.push('เสียงกระทบที่ได้ยินเป็น ' + c[9].split(' / ')[0]); if (!w.length) continue; const k = n.replace(/^r_/, '').replace(/_\d+$/, ''); (S.get(k) || S.set(k, []).get(k)).push(n + ' ' + w.join(' ') + ' ' + r + ' ' + p + ' ' + h); }
    for (const [k, L] of [...S].sort((a, b) => b[1].length - a[1].length)) console.log(k + ' ' + L.length + ' ไฟล์: ' + L.slice(0, 3).join(' | ')); process.exit(0);
  }
  const b = check(); if (b.length) { console.log('ไม่ผ่าน ทะเบียนเสียง\n' + b.map(x => '  ' + x).join('\n') + '\n  วิธีแก้: ฟังด้วย python3 -I tools/soundear.py (วิธีใช้ที่หัวไฟล์) ห้ามแก้ทะเบียนเอง'); process.exit(1); }
}
module.exports = { game, book, check, sign, COLS };
