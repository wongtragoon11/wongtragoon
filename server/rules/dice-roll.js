'use strict';
/* กติกาของตกจากอสูรหนึ่งตัว (รอบ 342) ตารางอยู่ที่ช่อง DD MR ESK DN ของ item-tables.json ซึ่งอ่านจากเกมจริงด้วย tools/money-tables.js
   ต้องตรงกับทางเดิมในเกม 7 จุด (kill autoLoot และตะขอสังหารของตก) ข้อ ก ของ server/test/t_dice342.js เทียบค่าเฉลี่ยกับโค้ดของเกม
   fl: l จุดธูปโชคลาภ z ระดับดินแดนลับ (0 = นอกดินแดนลับ) w อยู่ในโลกใบเล็ก n มีวิชาจมูกหาสมบัติ   F ตัวสุ่ม 0 ถึง 1
   ผล: g หินต่ำ c เหรียญทอง p ของที่ตกพื้น d ของที่ทำตก b หินระดับอื่น s วัตถุดิบหลอมกับหีบ x หินเคลื่อนย้ายความเข้ม j วัตถุดิบฝึก n จมูก w ส่วนเพิ่มของโลกใบเล็ก  ช่องที่ไม่ได้อะไรไม่มี */
module.exports = (X, k, fl, F) => {
  const [sh, lo, co, it, rows, boss] = X.DD[k], t = X.MR[k] || 0, r = {}, ri = a => a[0] + Math.floor(F() * (a[1] - a[0] + 1)), put = (f, id, n) => { if (n > 0) { const o = r[f] || (r[f] = {}); o[id] = (o[id] || 0) + n; } };
  const many = (p, q) => { let n = 0; if (fl.l) p = Math.min(1, p * 1.5); for (let i = 0; i < X.DN; i++) if (F() < p) n += ri(q); return n; }, stone = () => { const s = X.ESK[Math.floor(F() * X.ESK.length)]; return s === 'wpn' ? 'rf' + t : 'es_' + s + t; }, gold = () => (lo ? 100 * ri(lo) : sh ? ri(sh) : 0);
  const g = gold(); if (g > 0) r.g = g; if (co) r.c = ri(co); for (const id of it) put('p', id, id === 'wpn_hi' ? 1 : many(.5, [1, 1]));
  for (const [id, p, a, b] of rows) if (id[0] === '$') { if (F() < p) (r.b || (r.b = [])).push([id.slice(1), ri([a, b])]); } else put('d', id, many(p, [a, b]));
  if (boss & 1) { put('s', stone(), ri([3, 5])); if (F() < .35) put('s', 'rc' + t, 1); if (F() < .3) put('s', 'ch' + t, 1); if (F() < .2) r.x = 1; } else if (F() < .008) put('s', 'ch' + t, 1); else if (F() < .06) put('s', stone(), 1);
  const M = ['bblood', 'soulc', 'rink']; if (boss) { for (const id of M) put('j', id, ri([3, 6])); if (F() < .5) put('j', 'mjpass', 1); } else if (F() < (fl.z ? .35 : .035)) put('j', M[Math.floor(F() * 3)], fl.z ? ri([1, fl.z]) : 1);
  if (fl.n && it.length && F() < .15) r.n = it[0];
  if (fl.w) { const w = { g: Math.round(gold() * .5), c: co ? Math.round(ri(co) * .5) : 0, i: it.filter(() => F() < .5) }; if (!w.g) delete w.g; if (!w.c) delete w.c; if (!w.i.length) delete w.i; r.w = w; } return r;
};
