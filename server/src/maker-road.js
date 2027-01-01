'use strict';
// แผนที่ใหม่ ถนน และจุดต่อถนนของโลกปัจจุบัน (รอบ 356 กฎเหล็กข้อ 50 รอบห้าของ docs/rules/maker-next.md)
//   m แผนที่โลกปัจจุบัน: ที่โล่งกว้างยาว 500 ถึง 800 ก้าว  x y ทางเข้าในแผนที่ต้นทาง  r กรอบที่เซิร์ฟเวอร์จองให้  sf พื้น  a เสียงบรรยากาศ
//   r ถนน: เก็บเป็นเส้น ไม่เก็บทีละช่อง  P จุดเริ่ม จุดเลี้ยว จุดจบ (กลางถนน) แต่ละช่วงเป็นแนวตรง  L จำนวนช่องทาง 2 4 หรือ 8 (8 มีเกาะกลาง รอบ 378)  n ชื่อถนน
//   l จุดต่อถนน: a b = [รหัสถนน, ปลาย 0 ต้น 1 ท้าย] รถและคนไปโผล่ที่ปลายอีกฝั่ง
// ทับอาคารเดิม บ้าน หรือสิ่งของเดิมของเกม เกมของผู้บงการตรวจก่อนส่ง ขนาดถนนตรงกับ src/game/maker-road.js (ชุดทดสอบเทียบให้)
const MX = 12000, MY = 72000, MSTEP = 1000, MAPS = 8, MSIZE = [500, 600, 800], HALF = { 2: 3, 4: 6, 8: 16 }, WALK = 2, SEG = 30, PTS = 20, RMAX = 12, RZ = ['mw2', 'mw3', 'mw4'];
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), hit = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
// กรอบของแต่ละช่วงถนน  h ครึ่งความกว้าง (ผิวถนนกว้าง 2h ก้าว กลางถนนคือช่องแรกฝั่งขวาหรือล่างของเส้น) ปลายและหัวเลี้ยวเลยจุดไป h ก้าว
const segs = (P, h) => { const o = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; o.push([Math.min(a[0], b[0]) - h, Math.min(a[1], b[1]) - h, Math.max(a[0], b[0]) + h - 1, Math.max(a[1], b[1]) + h - 1]); } return o; };
const road = d => segs(d.P, HALF[d.L]), body = d => segs(d.P, HALF[d.L] + WALK);
// ทิศที่ออกจากปลายถนน 0 เหนือ 2 ตะวันออก 4 ใต้ 6 ตะวันตก
const out = (d, e) => { const n = d.P.length, a = e ? d.P[n - 1] : d.P[0], b = e ? d.P[n - 2] : d.P[1]; return a[0] === b[0] ? (a[1] < b[1] ? 0 : 4) : a[0] < b[0] ? 6 : 2; };
const line = (L, r, w) => {
  if (!Array.isArray(L) || L.length < 2 || L.length > PTS || !own(HALF, String(w))) return 'line9'; const h = HALF[w] + WALK, P = [];
  for (const p of L) { if (!Array.isArray(p) || !int(p[0], 0, 99999) || !int(p[1], 0, 99999)) return 'at'; if (p[0] - h < r[0] + 2 || p[1] - h < r[1] + 2 || p[0] + h > r[2] - 1 || p[1] + h > r[3] - 1) return 'edge'; P.push([p[0], p[1]]); }
  let dir = -1; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1]; if ((dx && dy) || (!dx && !dy)) return 'bent'; if (Math.abs(dx + dy) < SEG) return 'seg'; const k = dx ? 1 : 0; if (k === dir) return 'bent'; dir = k; } return P;
};
const kinds = (spot, look, amb) => ({
  m: { th: 'แผนที่โลกปัจจุบัน', mk: (d, o, M) => {
    const a = spot(d), z = a && M.zone(a.z), w = o ? o.w : d.w; if (!z || M.zat(a.x, a.y) !== a.z) return 'at'; if (z[4] !== 'm' || a.z === (o && o.id)) return 'world'; if (!MSIZE.includes(w)) return 'size';
    const s = look(d, 'm', amb); if (typeof s === 'string') return s; let k = o ? o.k9 : -1; if (!o) { const u = new Set(); for (const q of M.D.values()) if (q.k === 'm') u.add(q.k9); for (const h of M.H) if (h.p && h.p.k === 'm') u.add(h.p.k9); for (let i = 0; i < MAPS && k < 0; i++) if (!u.has(i)) k = i; }
    const x = MX + k * MSTEP; return k < 0 ? 'full' : Object.assign(a, { w, k9: k, r: [x, MY, x + w - 1, MY + w - 1] }, s); } },
  r: { th: 'ถนน', mk: (d, o, M) => {
    const id = o ? o.z : d.z, z = typeof id === 'string' ? M.zone(id) : null, q = M.D.get(id); if (!z || !(RZ.includes(id) || (q && q.k === 'm'))) return 'rzone'; const L = d.L === 8 ? 8 : d.L === 4 ? 4 : d.L === 2 ? 2 : 0, P = line(d.P, z, L); if (typeof P === 'string') return P;
    if (!o && [...M.D.values()].filter(v => v.k === 'r' && v.z === id).length >= RMAX) return 'rmany'; const e = { z: id, x: P[0][0], y: P[0][1], L, P };
    if (o) for (const v of M.D.values()) if (v.k === 'l') for (const s of [v.a, v.b]) if (s[0] === o.id && out(e, s[1]) !== out(o, s[1])) return 'joined'; return e; } },
  l: { th: 'จุดต่อถนน', mk: (d, o, M) => {
    const S = [d.a, d.b].map(s => { const r = Array.isArray(s) && typeof s[0] === 'string' ? M.D.get(s[0]) : null; return r && r.k === 'r' && (s[1] === 0 || s[1] === 1) ? [r, s[1]] : null; }); if (S.includes(null)) return 'end'; const [A, B] = S; if (A[0] === B[0]) return 'end';
    for (const v of M.D.values()) if (v.k === 'l' && !(o && v.id === o.id)) for (const s of [v.a, v.b]) if (S.some(q => q[0].id === s[0] && q[1] === s[1])) return 'joined2';
    const p = A[0].P[A[1] ? A[0].P.length - 1 : 0]; return { z: A[0].z, x: p[0], y: p[1], a: [A[0].id, A[1]], b: [B[0].id, B[1]] }; } },
});
// ผิวถนนไม่ทับร้าน คน ทางเชื่อม ทางเข้าแผนที่ หรือของที่เดินชนของชุดประกอบ (ทางเท้าเว้นให้เองได้) ถนนตัดกันได้ = ทางแยก
// จุดทางกลับของแผนที่ (มุมซ้ายล่าง) อะไรก็ทับไม่ได้ ไม่อย่างนั้นคนข้างในออกไม่ได้
const back = m => [m.r[0] + 6, m.r[3] - 6];
const clash = (d, D, solids) => {
  if (d.k !== 'l' && d.k !== 'i' && d.k !== 'p') for (const p of d.k === 'g' ? [d, d.b] : [d]) { const m = p && typeof p.z === 'string' ? D.get(p.z) : null; if (!m || m.k !== 'm') continue; const b = back(m), B = [b[0], b[1], b[0], b[1]], N = [b[0] - 1, b[1] - 1, b[0] + 1, b[1] + 1]; if (d.k === 'r' ? road(d).some(a => hit(a, B)) : d.k === 'c' ? solids(d).some(a => hit(a, B)) : d.q ? hit(d.q, N) : hit([p.x, p.y, p.x, p.y], N)) return 'back9'; }
  for (const v of D.values()) {
    if (v.id === d.id || v.k === 'i' || v.k === 'p' || v.k === 'l' || d.k === 'l' || d.k === 'i' || d.k === 'p') continue; const R = d.k === 'r' ? d : v.k === 'r' ? v : null; if (!R) continue; const o = R === d ? v : d; if (o.k === 'r') continue; const Q = road(R);
    if (o.q && o.z === R.z && Q.some(a => hit(a, o.q))) return 'road'; if (o.k === 'c') { if (o.z === R.z && solids(o).some(s => Q.some(a => hit(a, s)))) return 'road'; continue; }
    for (const p of o.k === 'g' ? [o, o.b] : [o]) if (p.z === R.z && Q.some(a => hit(a, [p.x, p.y, p.x, p.y]))) return 'road';
  } return '';
};
const joins = (id, D) => [...D.values()].filter(v => v.k === 'l' && (v.a[0] === id || v.b[0] === id));
module.exports = { MX, MY, MSTEP, MAPS, MSIZE, HALF, WALK, SEG, PTS, RMAX, RZ, segs, road, body, out, line, kinds, clash, joins, back };
