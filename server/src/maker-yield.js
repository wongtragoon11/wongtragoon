'use strict';
// จุดที่ให้ผลกับผู้เล่นของเครื่องมือสร้างของ (รอบ 373 กฎเหล็กข้อ 54 กติกาของผู้บงการ 1 ม.ค. 2570 02:07 อยู่ใน docs/rules/maker-r4-choices.md กลุ่ม ก)
// q ที่นั่งสมาธิ: เก็บแค่ที่ตั้ง โบนัสคิดจากสูตรเดียวในเกม ไม่เกิน .5 ซึ่งเป็นจุดต่ำสุดของเกม  เพดานที่เซิร์ฟเวอร์รับอยู่ใน T.MED.mkq ของตารางขั้นพลัง
// e จุดเก็บสมุนไพร: s ขนาด 0 1 2 (จำนวนต้น กับระยะ) ชนิดของต้นไม้เกมเลือกตามแผนที่ ส่งมาเลือกเองไม่ได้  เพดานเก็บต่อวันคือ gath ของสมุดของ เท่าเดิมไม่ว่าวางกี่จุด
const PER = 5, GAP = 5, SZ = [[6, 6], [12, 9], [20, 12]]; // แผนที่ละไม่เกิน 5 จุดต่อชนิด ตารางขนาดตรงกับ src/game/maker-yield.js (ชุดทดสอบเทียบให้)
const far = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const room = (k, a, o, M) => { let n = 0; for (const v of M.D.values()) if (v.k === k && v.z === a.z && (!o || v.id !== o.id)) n++; return n < PER; };
const kinds = spot => ({
  q: { th: 'ที่นั่งสมาธิ', mk: (d, o, M) => { const a = spot(d), z = a && M.zone(a.z); return !z || z[4] !== 'x' || M.zat(a.x, a.y) !== a.z ? 'at' : room('q', a, o, M) ? a : 'yq'; } },
  e: { th: 'จุดเก็บสมุนไพร', mk: (d, o, M) => { const a = spot(d), z = a && M.zone(a.z); return !z || z[4] !== 'x' || /^mkh/.test(a.z) || M.zat(a.x, a.y) !== a.z ? 'at' : ![0, 1, 2].includes(d.s) ? 'size' : room('e', a, o, M) ? Object.assign(a, { s: d.s }) : 'ye'; } },
});
const clash = (d, D) => { if (d.k !== 'q' && d.k !== 'e') return ''; for (const v of D.values()) { if (v.id === d.id || v.k !== d.k || v.z !== d.z) continue; if (d.k === 'q' ? far(d, v) < GAP : far(d, v) <= SZ[d.s][1] + SZ[v.s][1]) return d.k === 'q' ? 'yl' : 'yp'; } return ''; };
module.exports = { PER, GAP, SZ, kinds, clash };
