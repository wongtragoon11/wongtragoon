'use strict';
// ร้านและอาคารสำเร็จรูปของเครื่องมือสร้างของ (รอบ 354 กฎเหล็กข้อ 50 รอบสองของ docs/rules/maker-next.md) เซิร์ฟเวอร์เป็นคนคิดกรอบของตัวร้าน ห้องข้างใน และตรวจว่าไม่ทับกัน
// b ร้านของโลกปัจจุบัน  e ชนิด s f m r และสวนผัก g (รอบ 373 ทั้งเกมไม่เกิน 4 สวน g9 = ช่องแปลงในเซฟที่จองให้ 0 ถึง 3)  r ทิศที่ประตูหัน 0 เหนือ 1 ตะวันออก 2 ใต้ 3 ตะวันตก  x y จุดหน้าทางเข้า  X มุมที่ปิด  q กรอบของแปลง
// h อาคารของโลกผู้ฝึกตน  e แบบ  x y ช่องประตู  f 0 ประตูหันใต้ 1 ประตูหันเหนือ  a แบบห้องข้างใน  sf พื้น (ว่าง = ตามแบบ)  L ของขาย  q กรอบตัวอาคาร  r กรอบห้อง  k9 ช่องของห้อง
// ที่ดินว่างจริงไหม เกมทุกเครื่องตรวจซ้ำจากผังเดียวกันก่อนวาง ตารางขนาดตรงกับ src/game/maker-build.js (ข้อทดสอบ r354/t_build354.js เทียบให้)
const SHP = { // sz กว้างยาวของแปลงเมื่อประตูหันเหนือ  en คอลัมน์ของทางเข้า  c มุมที่ปิดได้
  s: { sz: [54, 34], en: 26, c: ['mwcool', 'mwmeal', 'mwqfr', 'mwqsn', 'mwqic', 'mwshelf', 'mwqbk', 'mwqsa', 'mwqsb', 'mwqsc', 'mwqsd', 'mwqhh', 'mwhot', 'mwqcf', 'mwqhf', 'mwjob', 'mwstaff', 'mwcrb', 'mwcrh'] },
  f: { sz: [44, 32], en: 21, c: ['mwcfj'], z: 1 }, m: { sz: [21, 40], en: 9, c: 'abcdefghijklmn'.split('').map(a => 'mwmk' + a) }, r: { sz: [76, 40], en: 8, c: [], n: 1 },
  g: { sz: [73, 49], en: 66, c: [] },
}; // z ปิดทุกมุมได้ เพราะเคาน์เตอร์สั่งเครื่องดื่มเปิดอยู่เสมอ มุมที่ขึ้นต้น mwjob mwstaff mwcr mwcfj คือจุดงาน (รอบ 373)
const ZN = { mw1: [12000, 40000], mw2: [12601, 40000], mw3: [16000, 40000], mw4: [18000, 40000] }, NW = 601, PER = 8, GMAX = 4; // เขตละไม่เกิน 8 แห่ง ตารางพื้นที่ของเขตรับได้ 250 แบบ ร้านละ 11 แบบ
const HT = { inn: [32, 18, 'nlb_hub_inn'], med: [26, 14, 'nlb_hub_alch'], forge: [28, 16, 'nlb_raft_forge'], lib: [26, 14, 'nlb_houfen_tal'], tal: [26, 14, 'nlb_houfen_tal'], room: [40, 20, ''] };
const ATM = ['nlb_hub_inn', 'nlb_hub_alch', 'nlb_raft_forge', 'nlb_soul_refine', 'nlb_houfen_tal', 'nlh_hall', 'nlh_auc'], RX = 4000, RY = 70000, RSTEP = 100, ROOMS = 50; // ห้องเรียงแถวเดียวจาก x 4000 ถึง 9000 ไม่ชนแผนที่ที่สร้าง (x 2000 ถึง 3000)
const FX = require('../rules/maker-tables.json').fx; // พื้นที่เลือกได้ของโลกผู้ฝึกตน (รอบ 353)
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), hit = (a, b, m) => !(a[2] + m < b[0] || b[2] + m < a[0] || a[3] + m < b[1] || b[3] + m < a[1]), inQ = (p, q, m) => p.x >= q[0] - m && p.x <= q[2] + m && p.y >= q[1] - m && p.y <= q[3] + m;
const rot = (r, w, h, u, v) => (r === 1 ? [h - 1 - v, u] : r === 2 ? [w - 1 - u, h - 1 - v] : r === 3 ? [v, w - 1 - u] : [u, v]);
const plot = (e, r, x, y) => { const S = SHP[e], w = S.sz[0], h = S.sz[1], a = rot(r, w, h, S.en, -1), W = r & 1 ? h : w, H = r & 1 ? w : h; return [x - a[0], y - a[1], x - a[0] + W - 1, y - a[1] + H - 1]; };
const foot = (e, f, x, y) => { const w = HT[e][0], h = HT[e][1], x0 = x - (w >> 1); return f ? [x0, y + 1, x0 + w - 1, y + h] : [x0, y - h, x0 + w - 1, y - 1]; };
const slot = M => { const u = new Set(); for (const d of M.D.values()) if (d.k === 'h') u.add(d.k9); for (const h of M.H) if (h.p && h.p.k === 'h') u.add(h.p.k9); for (let i = 0; i < ROOMS; i++) if (!u.has(i)) return i; return -1; };
// ช่องแปลงของสวนที่ e = g: ช่องที่ไม่เคยใช้ในประวัติก่อน เพื่อให้ย้อนกลับแล้วได้ช่องเดิม
const gslot = M => { const u = new Set(), h = new Set(); for (const d of M.D.values()) if (d.e === 'g' && d.k === 'b') u.add(d.g9); for (const x of M.H) if (x.p && x.p.k === 'b' && x.p.e === 'g') h.add(x.p.g9); const L = [0, 1, 2, 3].filter(i => !u.has(i)); return L.length ? (L.find(i => !h.has(i)) ?? L[0]) : -1; };
// spot = ตัวตรวจจุดของ maker.js
const kinds = (spot, MAX) => ({
  b: { th: 'ร้านสำเร็จรูป', mk: (d, o, M) => {
    const a = spot(d), e = o ? o.e : d.e, r = d.r, m = a && M.D.get(a.z), z = a && own(ZN, a.z) ? ZN[a.z] : m && m.k === 'm' ? m.r : null, zw = m ? m.w : NW; if (!z) return 'at'; if (!own(SHP, e)) return 'base'; if (![0, 1, 2, 3].includes(r) || (SHP[e].n && r)) return 'face';
    const q = plot(e, r, a.x, a.y), C = SHP[e].c, X = Array.isArray(d.X) ? [...new Set(d.X)] : []; if (q[0] < z[0] + 2 || q[1] < z[1] + 2 || q[2] > z[0] + zw - 3 || q[3] > z[1] + zw - 3) return 'at'; if (!X.every(c => C.includes(c)) || (C.length && !SHP[e].z && X.length >= C.length)) return 'shut'; const g9 = e !== 'g' ? -1 : o ? o.g9 : gslot(M); if (e === 'g' && g9 < 0) return 'gfull';
    let n = 0; for (const v of M.D.values()) if (v.k === 'b' && v.z === a.z && (!o || v.id !== o.id)) n++; return n >= PER ? 'many' : Object.assign(a, { e, r, X, q }, e === 'g' ? { g9 } : {}); } },
  h: { th: 'อาคาร', mk: (d, o, M) => {
    const a = spot(d), e = o ? o.e : d.e, k = o ? o.k9 : slot(M); if (!a || own(ZN, a.z) || /^(mkh|mw)/.test(a.z)) return 'at'; if (!own(HT, e)) return 'base'; if (d.f !== 0 && d.f !== 1) return 'face'; if (k < 0) return 'full'; const T = HT[e], m = T[2] || (ATM.includes(d.a) ? d.a : ''); if (!m) return 'base'; if (d.sf && !FX.includes(d.sf)) return 'floor';
    const q = foot(e, d.f, a.x, a.y), L = Array.isArray(d.L) ? [...new Set(d.L)] : []; if (q[0] < 0 || q[1] < 0) return 'at'; const w9 = q[2] - q[0], h9 = q[3] - q[1], z9 = M.zone(a.z); if (!z9 || z9[4] !== 'x') return 'at'; if (!M.fits({ z: a.z, x: q[0] + (w9 >> 1), y: q[1] + (h9 >> 1), w: w9 + 1, h: h9 + 1 }) || M.zat(a.x, a.y) !== a.z || M.zat(a.x, a.y + (d.f ? -1 : 1)) !== a.z) return 'out'; if (L.length > MAX.shop) return 'goods'; if (!L.every(x => typeof x === 'string' && x.length < 41 && M.sold(x, 0))) return 'price';
    return Object.assign(a, d.sf ? { sf: d.sf } : {}, { e, f: d.f, a: m, L, q, k9: k, r: [RX + k * RSTEP, RY, RX + k * RSTEP + T[0], RY + T[1]] }); } },
});
// ร้านกับร้าน อาคารกับอาคาร และของชิ้นอื่นที่สร้างเอง ต้องไม่ทับกัน ย่านรื่นรมย์ที่ดินว่างเดินได้ จึงเว้นทางเดินไว้ 2 ช่อง
const clash = (d, D) => { const P = x => (x.k === 'i' || x.k === 'c' || x.k === 'r' || x.k === 'l' || x.k === 'k' /* รอบ 380 ชุดอาคาร: x y คือมุมกรอบ ไม่ใช่จุดหน้าทางเข้า กรอบชนกรอบตรวจข้างบนแล้ว */ ? [] : x.k === 'g' ? [x, x.b] : [x]); for (const v of D.values()) { if (v.id === d.id || v.k === 'i' || v.k === 'c' || d.k === 'c') continue; if (d.k === 'b' && v.k === 'b' && d.e === 'g' && v.e === 'g' && d.g9 === v.g9) return 'gfull'; if (d.q && v.q) { if (d.z === v.z && hit(d.q, v.q, d.k === 'h' || d.z === 'mw1' || /^mkm/.test(d.z) ? 2 : 0)) return 'over'; } const s = d.q ? d : v.q ? v : null, p = s === d ? v : d; if (s) for (const c of P(p)) if (c.z === s.z && inQ(c, s.q, 1)) return 'over'; if (d.q && v.q) for (const c of P(d)) if (c.z === v.z && inQ(c, v.q, 1)) return 'over'; } return ''; };
module.exports = { SHP, ZN, HT, ATM, RX, RY, RSTEP, ROOMS, PER, GMAX, plot, foot, kinds, clash };
