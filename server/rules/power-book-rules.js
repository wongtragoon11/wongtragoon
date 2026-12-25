'use strict';
/* กติกาค่าพลังถาวรของผู้เล่น (รอบ 305 กฎเหล็กข้อ 21 เรื่องที่สี่) ตัวตัดสินคือ server/src/power.js ตารางอยู่ที่ช่อง PW ของ realm-tables.json (อ่านจากเกมจริงด้วย tools/realm-tables.js)
   หลัก: ค่าพลังทุกชั้นต้องจ่ายก่อนเสมอ และการจ่ายอยู่ในสมุดเงิน สมุดของ และสมุดขั้นพลังแล้ว ชั้นที่เพิ่มโดยไม่มีรายการจ่ายของชั้นนั้น = ได้มาโดยไม่จ่าย เกมไม่ต้องส่งอะไรเพิ่ม
   ชื่อค่า: e.ชิ้น ระดับหลอม  i.ชิ้น ชั้นจารึก  g.body g.mind หลอมกายกับจิตสัมผัส  l ตำหนักเทพ  s ระดับสำนักส่วนตัว  w.กลุ่ม.ค่า ขั้นแต้มสงคราม  p.รหัส ความแข็งแกร่งสัตว์อสูร
            k.วิชา วิชาที่รู้  y.วิชา ขั้นฝึกวิชา  z.ธาตุ ขั้นชุบร่าง  m ฝืนลิขิตฟ้า (นับเป็นส่วนสิบ)
   สิทธิ์ (tok) คือชื่อของชั้นที่จ่ายแล้ว เช่น หลอม wpn_d1 ไปชั้น 7 = e.wpn_d1.7  ค่าที่รายการจ่ายไม่บอกว่าของตัวไหน (สัตว์อสูร ขั้นฝึกวิชา แต้มสงคราม) นับเป็นจำนวน จ่ายหนึ่งครั้งใช้ได้หนึ่งชั้น */
const { tiers, hid } = require('./limit-lib'), OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), ID = /^[A-Za-z0-9_]{1,40}$/;
module.exports = (T, X, RT) => {
  const P = RT.PW, SK = new Set(P.SK), K0 = new Set(P.K0), HERB = Object.fromEntries(Object.keys(P.TP).map(e => [P.TP[e], e])), PRM = new Set(X.PRM), int = v => { const n = Math.floor(Number(v)); return n > 0 && n < 1e6 ? n : 0; };
  const sw0 = n => Math.round(50 * Math.pow(1.1, n - 1)), at = st => (Number.isFinite(st) ? st : 99); // ราคาขั้นที่ n ของแต้มสงคราม สมาชิกเซียนจ่ายครึ่งเดียว
  // อ่านค่าพลังจากเซฟทั้งก้อน (แกะแล้ว) ค่าที่เสียหรือเป็นศูนย์ไม่นับ
  const read = S => {
    const o = {}, put = (k, v) => { const n = int(v); if (n) o[k] = n; }, map = (t, m, f) => { if (OBJ(m)) for (const k of Object.keys(m).slice(0, 2000)) if (ID.test(k)) put(t + '.' + k, f ? f(m[k]) : m[k]); };
    map('e', S.enh); map('i', S.ins); map('y', S.skm84); map('z', S.tp77, q => (OBJ(q) ? q.l : 0)); if (OBJ(S.pg)) for (const k of ['body', 'mind']) put('g.' + k, S.pg[k]); put('l', S.pal); if (OBJ(S.ps)) put('s', S.ps.lv); put('m', Math.round(Number(S.permAtk) * 10));
    if (OBJ(S.swu)) for (const g of ['me', 'e', 'd']) if (OBJ(S.swu[g])) for (const k of ['a', 'h', 'd']) put('w.' + g + '.' + k, S.swu[g][k]);
    for (const L of [S.pets, S.pen]) if (Array.isArray(L)) for (const p of L.slice(0, 300)) if (OBJ(p) && typeof p.id === 'string' && ID.test(p.id)) put('p.' + p.id, p.st);
    if (Array.isArray(S.known)) for (const k of S.known.slice(0, 500)) if (typeof k === 'string' && ID.test(k)) o['k.' + k] = 1; return o;
  };
  // ค่าสูงสุดที่เกมให้ได้ ตามขั้นพลังในเซฟเดียวกัน (อ่านขั้นไม่ได้ = ใช้ค่าสูงสุดของทุกขั้น)
  const cap = (k, st) => {
    const [t, a] = k.split('.'), z = () => Math.max(...tiers(T, a, st)); if (t === 'e') return own(X.SL, a) ? P.EC[z()] : 0; if (t === 'i') return own(X.SL, a) ? 5 + z() : 0; if (t === 'k') return SK.has(a) ? 1 : 0; if (t === 'y') return SK.has(a) ? Math.min(10, 1 + Math.floor(at(st) / 6)) : 0;
    return t === 'g' ? 15 : t === 'l' ? (at(st) >= P.PLS ? 9 : 0) : t === 's' ? 5 : t === 'w' ? P.SW : t === 'p' ? P.ST : t === 'z' ? (own(P.TP, a) ? 100 : 0) : t === 'm' ? (at(st) >= P.PM ? 1 : 0) : 0;
  };
  // รายการหนึ่งแถวของสมุด (m เงิน i ของ r ขั้นพลัง) ให้สิทธิ์อะไร  หลอม จารึก หลอมกาย ตำหนัก ใช้แถวของวัตถุดิบที่เสียไป ซึ่งเกิดหลังจ่ายเงินแล้วเท่านั้น
  const tok = (b, w) => {
    const p = w.split(','), k = p[0]; if (b === 'r') return k === 'pay' && p[1] === 'sk' ? 'y.' + ((Number(p[2]) || 0) + 1) : ''; if (b === 'm') return k === 'psect' && p[1] === 'up' ? 's.' + p[2] : k === 'petup' ? 'p.' + ((Number(p[1]) || 0) + 1) : k === 'learn' ? 'k.' + p[1] : '';
    return k === 'forge' ? 'e.' + p[1] + '.' + p[2] : k === 'ins' ? 'i.' + p[1] + '.' + p[2] : k === 'pg' ? 'g.' + p[1] + '.' + p[2] : k === 'pal' ? 'l.' + p[1] : k === 'swu' ? 'w.' + p[1] : k === 'psus' && p[1] === 'ps_seal' ? 's.1' : k === 'use' && own(P.BK, p[1]) ? 'k.' + P.BK[p[1]] : k === 'tmpr' && own(HERB, p[1]) ? 'z.' + HERB[p[1]] : '';
  };
  // ขึ้นไปที่ชั้น n ของค่า k ใช้สิทธิ์ชื่อไหนได้บ้าง (ใช้แบบใดแบบหนึ่ง)
  const need = (k, n) => { const t = k[0]; return t === 'w' ? ['w.' + sw0(n), 'w.' + Math.max(1, Math.ceil(sw0(n) / 2))] : t === 'p' || t === 'y' ? [t + '.' + n] : t === 'k' || t === 'z' ? [k] : [k + '.' + n]; };
  // ได้เองโดยไม่ต้องจ่าย: วิชาที่ทุกคนมีตั้งแต่เริ่มเกม วิชาที่เกมให้ตามขั้น และฝืนลิขิตฟ้าที่ใช้ได้ครั้งเดียวในชีวิต (cap คุมแล้ว)
  const free = (k, st) => k === 'm' || (k[0] === 'k' && K0.has(k.slice(2))) || (k === 'k.qiblast' && at(st) >= 1);
  // โอกาสสำเร็จสูงสุดที่เป็นไปได้ของการหลอมหรือจารึกหนึ่งครั้ง จากแถวของสมุดของ (d วัตถุดิบที่เสีย เห็นว่าแปะยันต์โชคหรือไม่ ชุดร้านหยกคิดโบนัสสูงสุดของทุกระดับ)  ใช้ค่าสูงสุดเสมอ ผู้เล่นจึงไม่ถูกนับว่าโชคดีเกินจริง
  const luck = (w, d) => { const p = w.split(','), L = int(p[2]); return p[0] === 'forge' ? Math.min(100, (L <= 3 ? 100 : Math.max(3, Math.round(100 * Math.pow(.86, L - 3)))) + (PRM.has(p[1]) ? P.FG : 0) + (/(^|\/)lk\d-/.test(d || '') ? 15 : 0)) / 100 : p[0] === 'ins' ? Math.max(30, 100 - (L - 1) * 9) / 100 : null; };
  // หินหลอมร้านหยกหนึ่งก้อน (เพิ่มโอกาส สำเร็จแน่นอน หรือคืนวัตถุดิบเมื่อพลาด) ยกเว้นความสำเร็จหนึ่งครั้งจากการนับโชค เพราะครั้งที่พลาดแล้วได้วัตถุดิบคืนไม่มีแถวในสมุดของ
  const stone = w => /^puse,cfg/.test(w);
  // คะแนนโชค: อัตราส่วนความน่าจะเป็นแบบสะสม (ตัวทดสอบต่อเนื่อง) สำเร็จที่โอกาส p ได้ gain พลาดได้ loss (ติดลบ) คนเล่นจริงคะแนนไหลลงเสมอและถูกตัดที่ศูนย์
  //   เทียบกับคนโกงสามแบบพร้อมกัน (TH): สำเร็จแทบทุกครั้ง สำเร็จบ่อยกว่าจริงหลายเท่า และสำเร็จบ่อยกว่าจริงเล็กน้อยแต่ทำนาน คะแนนใดถึงเกณฑ์ก็จด
  //   โอกาสที่คนเล่นจริงจะถึงเกณฑ์ LUCK ภายใน N ครั้ง ไม่เกิน 3 คูณ N คูณ e ยกกำลังลบ LUCK (เกณฑ์ 30 = ไม่เกิน N ส่วนสามล้านล้าน)
  const TH = [.9, .5, .2], gain = p => TH.map(a => (p >= 1 || !(p > 0) ? 0 : -a * Math.log(p))), loss = p => TH.map(a => (p >= 1 || !(p > 0) ? 0 : Math.log((1 - Math.pow(p, 1 - a)) / (1 - p))));
  // ชิ้นที่ย้ายระดับหากันได้: ช่องสวมใส่เดียวกันเท่านั้น
  return { read, cap, tok, need, free, luck, stone, gain, loss, LUCK: hid(30), slot: k => { const [t, a] = k.split('.'); return (t === 'e' || t === 'i') && own(X.SL, a) ? t + X.SL[a] : ''; } };
};
