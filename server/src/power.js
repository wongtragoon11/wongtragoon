'use strict';
// สูตรพลังต่อสู้ รอบ 304 ฝั่งเซิร์ฟเวอร์ สูตรและตารางชุดเดียวกับตัวเกม (src/game/combat-system.js ส่วน 003020 ระหว่าง PW304-CORE-BEGIN กับ PW304-CORE-END)
// ชุด tools/tests-r209/r304/t_pw304.js ล็อกว่าสองที่ได้เลขเท่ากันทุกตัว แก้ที่หนึ่งต้องแก้อีกที่ ตารางสร้างด้วย tools/power-tables.js ห้ามแก้ด้วยมือ
// ฝั่งผู้ตี   ส่ง = พลังโจมตี x ตัวคูณวิชาแบบบีบ (out)   ฝั่งผู้ถูกตี เข้า = ที่ส่งมา x ส่วนที่ป้องกันกันไม่อยู่ x ความต่างขั้น x เกราะปราณ (hit)
// รอบ 317: ตัวหารเลือดย้ายไปคูณเลือดสูงสุดของผู้เล่นแทน (hpU = ช่องแรกของตาราง) เลขที่เข้าใหญ่เท่าพลังโจมตี เลือดบนบัตร pcard ยังเป็นหน่วยก่อนคูณ
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'rules', 'power-tables.json');
const core = T => {
  const n = T.length, ix = s => { s = Math.floor(+s); return s >= 0 ? (s < n ? s : n - 1) : 0; }, fin = v => typeof v === 'number' && v === v && v !== Infinity && v !== -Infinity, L5 = Math.log(5);
  const thr = (def, sa) => { const r = T[ix(sa)], x = Math.log(Math.max(1, fin(+def) ? +def : 0)), b = Math.log(r[1]), c = Math.log(r[2]); if (x <= L5) return 1; if (x <= b) return 1 - .4 * (x - L5) / (b - L5); if (x <= c) return .6 - .35 * (x - b) / (c - b); return .15 + .1 * Math.exp(-(x - c) * .5); };
  const skf = (m, sa) => { m = +m; if (!fin(m) || m <= 0) return 1; if (m <= 1) return m; return 1 + 3 * Math.min(1, Math.log(m) / Math.log(Math.max(2, T[ix(sa)][4]))); };
  const rlm = (sa, sd) => Math.max(1e-4, Math.min(16, Math.pow(4, (ix(sa) - ix(sd)) / 10)));
  const out = (atk, m, sa) => { atk = +atk; return fin(atk) && atk > 0 ? atk * skf(m, sa) : 0; };
  const cap = sa => T[ix(sa)][3] * 4.4;
  const hit = (d, sa, sd, def, bf, lim) => { d = +d; if (!fin(d) || d <= 0) return 0; if (lim) { const c = cap(sa); if (d > c) d = c; } bf = +bf; if (!fin(bf) || bf <= 0 || bf > 1) bf = 1; const v = d * thr(def, sa) * rlm(sa, sd) * bf; return fin(v) ? Math.max(1, Math.round(v)) : 0; };
  const hpU = st => T[ix(st)][0];
  return { thr, skf, rlm, out, cap, hit, hpU, n };
};
const okT = T => Array.isArray(T) && T.length > 1 && T.every((r, i) => Array.isArray(r) && r.length === 5 && r.every(v => typeof v === 'number' && Number.isFinite(v) && v > 0) && r[1] > 5 && r[2] > r[1] && r[4] >= 2 && (!i || r.every((v, j) => v >= T[i - 1][j])));
const load = t => { let T = t; if (!T) try { T = JSON.parse(fs.readFileSync(FILE, 'utf8')).T; } catch (e) { T = null; } return okT(T) ? core(T) : null; };
module.exports = { core, okT, load, FILE };
