'use strict';
// ชุดอาคารของเมืองหลวงที่ผู้บงการวางเองด้วยเครื่องมือสร้างของ (รอบ 380 กฎเหล็กข้อ 54 และ 60 ผู้บงการสั่ง 1 ม.ค. 2570 14:57 ของใหม่ทุกอย่างคัดลอกวางเองได้)
// k ชุดอาคาร  e รหัสชุดในทะเบียนของเกม (MW.kit)  r ทิศหมุน 0 ถึง 3  x y มุมตะวันตกเฉียงเหนือของกรอบหลังหมุนแล้ว  w h กว้างยาวของกรอบ  q กรอบ
// ผังของชุดอยู่ในเกม เซิร์ฟเวอร์เก็บที่ตั้งกับกรอบ ตรวจว่าอยู่ในผืนของเมืองหลวง ไม่ล้นผืน และไม่ทับชุดอื่นที่วางเอง ที่ดินว่างจริงไหมเกมทุกเครื่องตรวจซ้ำจากผังเดียวกันก่อนลง (capitalSystem.js fit)
const ZC = /^mw(w[1-5]|c([1-9]|10))$/, EID = /^[a-z][a-z0-9_]{1,15}$/, NW = 601, PER = 60, SIDE = 200; // ผืนละไม่เกิน 60 หลัง ด้านละไม่เกิน 200 ก้าว เท่าเพดานของทะเบียนในเกม
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, hit = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
const kinds = spot => ({
  k: { th: 'ชุดอาคาร', mk: (d, o, M) => {
    const a = spot(d), e = o ? o.e : d.e, z = a && ZC.test(a.z) ? M.zone(a.z) : null; if (!z || z[4] !== 'm') return 'at'; if (typeof e !== 'string' || !EID.test(e)) return 'base'; if (!int(d.r, 0, 3)) return 'face'; if (!int(d.w, 1, SIDE) || !int(d.h, 1, SIDE)) return 'side';
    const q = [a.x, a.y, a.x + d.w - 1, a.y + d.h - 1]; if (q[0] < z[0] + 2 || q[1] < z[1] + 2 || q[2] > z[0] + NW - 3 || q[3] > z[1] + NW - 3) return 'out';
    let n = 0; for (const v of M.D.values()) if (v.k === 'k' && v.z === a.z && (!o || v.id !== o.id)) n++; return n >= PER ? 'kmany' : Object.assign(a, { e, r: d.r, w: d.w, h: d.h, q }); } },
});
// ชุดอาคารกับชุดอาคาร ร้านสำเร็จรูป และของชิ้นอื่นที่สร้างเองในผืนเดียวกัน ต้องไม่ทับกรอบกัน
const clash = (d, D) => { for (const v of D.values()) { if (v.id === d.id || v.z !== d.z || (d.k !== 'k' && v.k !== 'k')) continue; const s = d.k === 'k' ? d : v, p = s === d ? v : d; if (p.q ? hit(s.q, p.q) : Number.isInteger(p.x) && p.k !== 'r' && p.k !== 'l' && p.x >= s.q[0] && p.x <= s.q[2] && p.y >= s.q[1] && p.y <= s.q[3]) return 'over'; } return ''; };
// หลังที่มีผู้เล่นเป็นเจ้าของหรือทำสัญญาอยู่ (บ้าน รอบ 383) ถอน ปิดเป็นฉบับร่าง ย้าย หมุน หรือย้อนกลับไม่ได้ จนกว่าผู้บงการยกเลิกสัญญาและคืนเงินเต็มที่ F6 หมวดบ้านในเมืองหลวง เปลี่ยนชื่อได้
const sold = (M, m) => { const E = M.srv.S.estate, h = m.a === 'undo' ? M.H[M.H.length - 1] : null, id = h ? h.i : m.id, d = id === undefined ? null : M.D.get(id); if (!E || !d || d.k !== 'k' || !E.D.has(id)) return false; const n = h ? M.grow(h.p) : m.a === 'del' ? null : m.a === 'on' ? (m.on === 1 ? d : null) : m.d; return !n || typeof n !== 'object' || (!!h && !n.on) || ['e', 'z', 'x', 'y', 'r'].some(f => n[f] !== undefined && n[f] !== d[f]); };
module.exports = { ZC, EID, PER, SIDE, kinds, clash, sold };
