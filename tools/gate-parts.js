'use strict';
/* ตัวแบ่งและตัวรวมด่าน (รอบ 279 ผู้บงการสั่ง 24 ธ.ค. 2569 11:35 ให้หลายเครื่องช่วยกันรันด่าน) ของทดสอบเท่านั้น ไม่ถูกโหลดโดยตัวเกม
   split   แบ่งด่านเป็น n ส่วนให้ใช้เวลาใกล้กันที่สุด จากเวลาที่วัดจริงใน tools/gate-times.json (ด่านที่ยังไม่เคยวัดคิด 120 วินาที)
   collect รวมผลจากทุกเครื่อง ผ่านได้ทางเดียวคือ ทุกด่านในรายการต้องมีผลจริงว่าผ่าน ครั้งเดียวพอดี จากงานรุ่นเดียวกัน ขาดด่านเดียว ซ้ำด่านเดียว หรือเครื่องหนึ่งหายไป = ไม่ผ่าน
   ด่านสุดท้าย (ฐานของงานเป็นรุ่นล่าสุดของ main) ไม่อยู่ในส่วนไหน ตัวรวมในเครื่องของแชตที่สั่งรันเองเป็นอย่างสุดท้าย */
const DEF = 120;
// รหัสของด่าน = ไฟล์ชุดทดสอบ (ไฟล์เดียวใช้สองด่านได้ ด่านหลังต่อท้ายด้วยเลขครั้ง)
function keys(steps) { const seen = {}; return steps.map(s => { const f = s[1].find(x => /\.js$/.test(x)) || s[1].join(' '); seen[f] = (seen[f] || 0) + 1; return seen[f] > 1 ? f + '#' + seen[f] : f; }); }
// skip ลำดับด่านที่ใช้ผลเดิมได้ (รอบ 315 gate-same.js) ไม่แบ่งให้เครื่องไหน
function split(steps, n, times, skip) {
  const K = keys(steps), T = times || {}, L = [];
  for (let i = 0; i < steps.length - 1; i++) if (!skip || !skip.has(i)) L.push([i, T[K[i]] > 0 ? T[K[i]] : DEF]);
  L.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const P = Array.from({ length: n }, () => ({ sec: 0, ix: [] }));
  for (const [i, w] of L) { let m = 0; for (let k = 1; k < n; k++) if (P[k].sec < P[m].sec) m = k; P[m].sec += w; P[m].ix.push(i); }
  P.forEach(p => p.ix.sort((a, b) => a - b)); return P;
}
function collect(steps, parts, n, sha) {
  const K = keys(steps), got = {}, out = [], fails = [];
  const no = (name, why, x) => fails.push(Object.assign({ name, why }, x || {}));
  for (let p = 1; p <= n; p++) {
    const r = parts.filter(q => q && q.part === p);
    if (r.length !== 1) { no('เครื่องที่ ' + p + ' จาก ' + n, r.length ? 'ส่งผลมาซ้ำ ' + r.length + ' ชุด' : 'ไม่ส่งผลกลับมา'); continue; }
    if (r[0].n !== n) no('เครื่องที่ ' + p, 'แบ่งงานคนละแบบ');
    if (sha && r[0].sha !== sha) no('เครื่องที่ ' + p, 'ตรวจงานคนละรุ่น');
    for (const s of Array.isArray(r[0].steps) ? r[0].steps : []) { (got[s.k] = got[s.k] || []).push(Object.assign({ part: p }, s)); }
  }
  K.slice(0, -1).forEach((k, i) => {
    const g = got[k] || []; delete got[k];
    if (g.length !== 1) { no('ด่าน ' + (i + 1) + ' ' + steps[i][0], g.length ? 'ถูกรันซ้ำ ' + g.length + ' ครั้ง' : 'ไม่ได้รัน'); return; }
    out.push({ i: i + 1, k, ok: g[0].ok === true, sec: g[0].sec, part: g[0].part });
    if (g[0].ok !== true) no('ด่าน ' + (i + 1) + ' ' + steps[i][0], g[0].why || 'ไม่ผ่าน', { lines: g[0].lines, tail: g[0].tail });
  });
  Object.keys(got).forEach(k => no(k, 'ไม่มีด่านนี้ในรายการ'));
  return { ok: !fails.length && out.length === steps.length - 1, steps: out, fails };
}
module.exports = { keys, split, collect, DEF };
