'use strict';
/* เจ้าของของถาวรในร้านหยก คิดจากบันทึกหยก (premlog) เรียงตามเวลา สูตรเดียวกับ derive ใน src/game/topup-system.js (รอบ 407) ข้อทดสอบเทียบสองฝั่งด้วยแถวชุดเดียวกัน
   s ซื้อ ได้ทุกชิ้นใน SHG ของรหัสนั้น หรือฉายาใน TTL   x ย่อยชุด เสียชิ้นนั้น   y ตลาดประมูล o:1 ได้ o:0 เสีย (i รหัสชิ้น หรือรหัสสินค้าของฉายา)
   ตาราง SHG TTL มาจากเกมจริง (tools/money-tables.js) */
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v);
const rows = log => (OBJ(log) ? Object.keys(log).filter(k => OBJ(log[k]) && typeof log[k].t === 'number').map(k => [k, log[k]]).sort((a, b) => a[1].t - b[1].t) : []);
function premOwn(X, log) {
  const S = new Set(); for (const [k, x] of rows(log)) { const c = k[0], i = typeof x.i === 'string' ? x.i : ''; if (!i) continue;
    if (c === 's') { if (own(X.SHG, i)) X.SHG[i].forEach(g => S.add(g)); if (own(X.TTL, i)) S.add(i); } else if (c === 'x') S.delete(i); else if (c === 'y') { if (x.o === 1) S.add(i); else S.delete(i); } }
  return S;
}
const last = log => rows(log).reduce((t, a) => Math.max(t, a[1].t), 0);
const goods = X => new Set([].concat(...Object.values(X.SHG), Object.keys(X.TTL))); // ทุกชิ้นที่โอนเจ้าของได้
module.exports = { premOwn, last, goods };
