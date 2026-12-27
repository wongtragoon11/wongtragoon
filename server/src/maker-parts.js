'use strict';
// ชุดประกอบของเครื่องมือสร้างของ (รอบ 355 กฎเหล็กข้อ 50 รอบสามของ docs/rules/maker-next.md) ชนิด c: ประกอบเองทีละชิ้น วางซ้ำที่อื่นได้ทั้งชุด
// x y จุดตั้งต้นของชุด  P รายการชิ้น ทุกพิกัดนับจากจุดตั้งต้น  [ชนิด, x, y, กว้าง, ยาว, วัสดุ, ข้อความหรือรหัสของขาย]
//   f พื้น  w กำแพงแนวตรง  o กำแพงล้อมสี่ด้าน  d ประตู  v สระ [v, กลาง x, กลาง y, รัศมี, 0, '']  s ลำธาร [s, x1, y1, x2, y2, ครึ่งความกว้าง]
//   t ต้นไม้  b ที่นั่ง  a โต๊ะ  e เตียง  g ป้าย  m ตู้ขายของ
// เผยแพร่ได้เมื่อไม่มีช่องที่เข้าแล้วออกไม่ได้และใช้ได้ทุกชิ้น (ready) ของเดิมของเกม ถนน และน้ำ เกมของผู้บงการตรวจก่อนส่ง ตารางวัสดุตรงกับ src/game/maker-parts.js (ชุดทดสอบเทียบให้)
const TB = require('../rules/maker-tables.json'), PMAX = 60, FAR = 100, LEN = 100, ONE = 9000, ALL = 200000 /* ไบต์ของหนึ่งชุด และของทุกชุดรวมกัน ทุกเครื่องโหลดรายการนี้ตอนเปิดเกม */, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const WALL = { x: ['br', 'co', 'wd', 'hg', 'ir'], m: ['br', 'co', 'wd', 'hg', 'ir', 'wr', 'gl'] };
const T = { // m วัสดุตามโลก (x ผู้ฝึกตน m ปัจจุบัน)  so เดินชน  tx ข้อความ 2 ต้องมี 1 มีหรือไม่ก็ได้
  f: {}, w: { m: WALL, so: 1 }, o: { m: WALL, so: 1 }, d: { m: { x: ['wd'], m: ['wd'] } }, v: {}, s: {},
  t: { m: { x: ['pine', 'will', 'bany', 'plum'], m: ['rain', 'bany', 'mang', 'palm'] }, so: 1 }, b: { m: { x: ['wood', 'rock'], m: ['wood', 'rock'] } }, a: { m: { x: ['wood', 'rock'], m: ['wood', 'rock'] }, so: 1, tx: 1 },
  e: { m: { x: ['wood'], m: ['wood'] } }, g: { m: { x: ['wood'], m: ['wood'] }, so: 1, tx: 2 }, m: { m: { x: ['box'], m: ['box'] }, so: 1 },
};
// กรอบของชิ้น  ส่วนที่ชนของชิ้น (กำแพงล้อมแตกเป็นสี่เส้น)
const bb = p => (p[0] === 'v' ? [p[1] - p[3], p[2] - p[3], p[1] + p[3], p[2] + p[3]] : p[0] === 's' ? [Math.min(p[1], p[3]) - p[5], Math.min(p[2], p[4]) - p[5], Math.max(p[1], p[3]) + p[5], Math.max(p[2], p[4]) + p[5]] : [p[1], p[2], p[1] + p[3] - 1, p[2] + p[4] - 1]);
const lines = p => { const b = bb(p); return p[0] !== 'o' ? [b] : [[b[0], b[1], b[2], b[1]], [b[0], b[3], b[2], b[3]], [b[0], b[1], b[0], b[3]], [b[2], b[1], b[2], b[3]]]; };
const hit = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3], mv = (r, d) => [r[0] + d.x, r[1] + d.y, r[2] + d.x, r[3] + d.y], WL = t => t === 'w' || t === 'o', FLAT = t => t === 'f' || t === 'v' || t === 's';
const piece = (p, w, M, text) => { // คืนชิ้นที่ตรวจแล้ว หรือข้อความเหตุ
  if (!Array.isArray(p) || !own(T, p[0])) return 'part'; const [t, x, y, a, b, m, e] = p, K = T[t]; if (!int(x, -FAR, FAR) || !int(y, -FAR, FAR)) return 'far';
  if (t === 'v') return int(a, 1, 10) ? [t, x, y, a, 0, ''] : 'part'; if (t === 's') return int(a, -FAR, FAR) && int(b, -FAR, FAR) && int(m, 1, 3) && (a !== x || b !== y) ? [t, x, y, a, b, m] : 'part';
  if (!int(a, 1, LEN) || !int(b, 1, LEN) || x + a - 1 > FAR || y + b - 1 > FAR) return 'far'; if (t === 'f') return (w === 'm' ? TB.fm : TB.fx).includes(m) ? [t, x, y, a, b, m] : 'floor';
  if (!K.m[w].includes(m)) return 'part'; if (t === 'w' ? a > 1 && b > 1 : t === 'o' ? a < 3 || b < 3 : a > 1 || b > 1) return 'part'; const o = [t, x, y, a, b, m];
  if (K.tx) { const s = e === undefined && K.tx === 1 ? '' : text(e, K.tx - 1, 120); if (s === null) return 'word'; if (s) o.push(s); }
  if (t === 'm') { const L = Array.isArray(e) ? [...new Set(e)] : []; if (!L.length || L.length > 30) return 'goods'; if (!L.every(i => typeof i === 'string' && i.length < 41 && M.sold(i, w === 'm' ? 1 : 0))) return 'price'; o.push(L); } return o;
};
const kinds = (spot, text) => ({ c: { th: 'ชุดประกอบ', mk: (d, o, M) => {
  const a = spot(d), z = a && M.zone(a.z), w = z && (z[4] === 'm' ? 'm' : 'x'); if (!z || M.zat(a.x, a.y) !== a.z) return 'at'; if (!Array.isArray(d.P)) return 'part'; if (d.P.length > PMAX) return 'parts'; const P = [];
  for (const q of d.P) { const p = piece(q, w, M, text); if (typeof p === 'string') return p; if ('mbe'.includes(p[0]) && z[4] === 'r') return 'world'; const r = mv(bb(p), a); if (r[0] < 0 || r[1] < 0) return 'out'; for (const X of [r[0], (r[0] + r[2]) >> 1, r[2]]) for (const Y of [r[1], (r[1] + r[3]) >> 1, r[3]]) if (M.zat(X, Y) !== a.z) return 'out'; P.push(p); }
  for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const A = P[i], B = P[j]; if (FLAT(A[0]) || FLAT(B[0]) || (WL(A[0]) && WL(B[0])) || (A[0] === 'd' && WL(B[0])) || (B[0] === 'd' && WL(A[0]))) continue; if (lines(A).some(x => lines(B).some(y => hit(x, y)))) return 'stack'; }
  const big = L => Buffer.byteLength(JSON.stringify(L)); let n = big(P); if (n > ONE) return 'heavy'; for (const q of M.D.values()) if (q.k === 'c' && !(o && q.id === o.id)) n += big(q.P); if (n > ALL) return 'cap';
  const e = Object.assign(a, { P }); if (o && o.on) { const r = ready(e); if (r) return r; } return e;
} } });
// ช่องที่ชนของทั้งชุดในกรอบที่ขยายออก 1 ช่อง แล้วเทจากขอบนอก ช่องว่างที่เทไม่ถึงคือเข้าแล้วออกไม่ได้
const ready = d => {
  if (!d.P.length) return 'empty'; const S = d.P.filter(p => own(T, p[0]) && T[p[0]].so), D = d.P.filter(p => p[0] === 'd'); if (!S.length) return ''; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of S) { const b = bb(p); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
  x0--; y0--; const w = x1 - x0 + 2, h = y1 - y0 + 2, B = new Uint8Array(w * h), at = (x, y) => (y - y0) * w + x - x0; for (const p of S) for (const l of lines(p)) for (let y = l[1]; y <= l[3]; y++) for (let x = l[0]; x <= l[2]; x++) B[at(x, y)] = 1; for (const p of D) if (p[1] > x0 && p[2] > y0 && p[1] <= x1 && p[2] <= y1) B[at(p[1], p[2])] = 0;
  const q = [0]; B[0] = 2; for (let i = 0; i < q.length; i++) { const c = q[i], x = c % w, y = (c - x) / w; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h || B[Y * w + X]) continue; B[Y * w + X] = 2; q.push(Y * w + X); } }
  if (B.includes(0)) return 'trap'; for (const p of S) if (!WL(p[0]) && p[0] !== 't') { const c = at(p[1], p[2]); if (![-1, 0, 1].some(a => [-w, 0, w].some(b => B[c + a + b] === 2))) return 'trap'; } return '';
};
const goods = d => (d.k === 'c' ? d.P.reduce((L, p) => (p[0] === 'm' ? L.concat(p[6]) : L), []) : []);
// ชิ้นที่ชนต้องไม่ทับคน ร้าน ทางเชื่อม หรือชุดอื่น และทั้งชุดต้องไม่ทับตัวร้านกับอาคาร
const solids = d => d.P.filter(p => T[p[0]].so || p[0] === 'd').reduce((L, p) => L.concat(lines(p).map(r => mv(r, d))), []);
const clash = (d, D) => {
  for (const v of D.values()) {
    if (v.id === d.id || 'iprl'.includes(v.k) || 'rl'.includes(d.k)) continue; const c = d.k === 'c' ? d : v.k === 'c' ? v : null, o = c === d ? v : d; if (!c || o.k === 'i' || o.k === 'p') continue; const S = o.z === c.z || (o.b && o.b.z === c.z) ? solids(c) : []; if (!S.length && !(o.q && o.z === c.z)) continue;
    if (o.k === 'c') { const Q = solids(o); if (o.z === c.z && S.some(a => Q.some(b => hit(a, b)))) return 'over'; continue; } if (o.q && o.z === c.z && c.P.some(p => hit(mv(bb(p), c), o.q))) return 'over'; for (const a of o.k === 'g' ? [o, o.b] : [o]) if (a.z === c.z && S.some(r => hit(r, [a.x, a.y, a.x, a.y]))) return 'over';
  } return '';
};
module.exports = { solids, T, PMAX, FAR, LEN, ONE, ALL, WALL, bb, lines, kinds, ready, goods, clash };
