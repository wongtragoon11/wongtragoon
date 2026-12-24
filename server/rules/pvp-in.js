'use strict';
// สูตรความเสียหายที่คนโดนตีคิดตอนผู้เล่นตีกัน ฉบับของเซิร์ฟเวอร์ (รอบ 306 กฎสูงสุดข้อสอง เซิร์ฟเวอร์ต้องตัดสินทุกอย่าง ขั้นคิดคู่ไปเงียบๆ)
// คัดจากสูตรในเกมทีละขั้น ลำดับเดิม: pvpMul pvpFloor125 pvpDmgIn (ตัวเกมฝั่งคนโดน) และ majorOf NEAR_LO (combat-system.js)
// ต่างจากในเกมข้อเดียว: ค่าสุ่ม 0.9 ถึง 1.1 สองจุดรับเข้ามาเป็น u (ในเกมใช้ Math.random) เซิร์ฟเวอร์จึงคิดขอบล่างด้วย u = 0.9 และขอบบนด้วย u = 1.1
// ห้ามแก้สูตรที่นี่เอง สูตรในเกมเปลี่ยนเมื่อไร ให้รัน node --no-warnings tools/fight-tables.js สร้างชุดค่าตัวอย่างใหม่ (server/rules/pvp-in-vectors.json)
// แล้วแก้ไฟล์นี้จน node --no-warnings server/test/t_hitin306.js ผ่าน (เทียบกับค่าที่อ่านจากเกมจริงทุกแถว)
const NEAR_LO = 3, majorOf = s => Math.floor((Number(s) || 0) / 10);
const pvpMul = (as, ts) => { as = Math.max(0, Math.floor(Number(as)) || 0); ts = Math.max(0, Math.floor(Number(ts)) || 0); const mg = majorOf(ts) - majorOf(as); if (mg > 0) return Math.pow(.01, mg); const g = ts - as; return g <= NEAR_LO ? 1 : Math.max(.02, Math.pow(.6, g - NEAR_LO)); };
// me = ค่าของคนโดน { step def mhp pw atk bf }  att = { pw } ของคนตี  as = ขั้นของคนตี  u = ค่าสุ่ม
const floor125 = (d, att, as, base, bf, me, u) => {
  const ap = +(att && att.pw) || 0, mp = +me.pw || 0, pr = ap > 0 && mp > 0 ? ap / mp : 1;
  const pf = pr >= 1 ? Math.min(4, pr * pr) : Math.max(.005, pr * pr * pr), mg = majorOf(me.step) - majorOf(Math.max(0, Number(as) | 0)), sf = mg > 0 ? Math.pow(.01, mg) : 1;
  let sk = 1; const my = +me.atk || 0; if (ap > 0 && mp > 0 && my > 0) { const ae = ap * my / mp; if (ae > 0) sk = Math.min(4, Math.max(.3, (+d || 0) / ae)); }
  const v = (+me.mhp || 0) * base * pf * sf * sk * (bf || 1) * u; return Number.isFinite(v) && v > 0 ? v : 0;
};
const dmgIn = (d, s, att, me, u) => {
  const bf = me.bf, st = me.step, as = Math.max(0, s | 0), ag = Math.max(0, as - st), mg = majorOf(as) - majorOf(st); let v = d * pvpMul(s, st) * 100 / (100 + me.def) * bf;
  const ap = +(att && att.pw) || 0, mp = me.pw, pr = (ap > 0 && mp > 0) ? ap / mp : 1;
  if (pr < 1) { v *= Math.max(.005, pr * pr * pr); return Math.max(1, Math.round(Math.max(v, floor125(d, att, as, .03, bf, me, u)))); }
  let up = 1; if (mg > 0) up = Math.min(1000, Math.pow(10, mg)); else if (ag > 0) up = Math.min(40, Math.pow(1.35, ag)); if (pr > 1) up *= Math.min(5, Math.sqrt(pr)); v *= up;
  if (as >= st) { const fr = Math.min(.45, .03 + .025 * ag + (mg > 0 ? .2 * mg : 0)); v = Math.max(v, me.mhp * fr * bf * u); }
  return Math.max(1, Math.round(Math.max(v, floor125(d, att, as, .03, bf, me, u))));
};
// ช่วงที่คนเล่นปกติรายงานได้ [ต่ำสุด สูงสุด] ของการตีครั้งหนึ่ง
const range = (d, s, att, me) => [dmgIn(d, s, att, me, .9), dmgIn(d, s, att, me, 1.1)];
module.exports = { pvpMul, floor125, dmgIn, range, majorOf, NEAR_LO };
