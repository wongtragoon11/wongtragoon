'use strict';
/* กติกาเงินชุดเดียวของทั้งเกม (รอบ 278 ผู้บงการสั่งให้เซิร์ฟเวอร์ตัดสินทุกอย่าง กฎเหล็กข้อ 21 เริ่มจากเงิน)
   เกมจดทุกครั้งที่เงินเปลี่ยนเป็น รหัส,ค่า,... (mny ใน src/game/money-ledger.js) เซิร์ฟเวอร์คิดยอดเองจากกติกาในไฟล์นี้แล้วเทียบ (server/src/money.js)
   รหัสใหม่ทุกตัวต้องมีแถวที่นี่ ไม่มีแถว = ถูกนับว่า ไม่รู้จัก และด่านจะตก ราคาของและค่าต่อชนิดมาจาก money-tables.json ที่สร้างจากเกมจริงด้วย tools/money-tables.js ห้ามแก้ตารางด้วยมือ
   แถว: รหัส: [ชื่อ, ฟังก์ชันคิดยอด(p ค่าที่ส่งมา, c จำนวนครั้งที่รวม), เงื่อนไขเพิ่ม]
     ยอด: C เหรียญทอง G หินต่ำในกระเป๋าหินต่ำ (หน่วยร้อย) M หินกลาง H หินสูง X หินสุดยอด R อีแปะ B บาท / V มูลค่าหินทุกระดับรวมกันเป็นหน่วยหินต่ำ (จ่ายด้วยหินระดับไหนก็ได้) แต่ละตัวเป็น [ต่ำสุด, สูงสุด]
     เงื่อนไข: st ตำแหน่งของค่าที่เป็นขั้นพลัง (ต้องไม่เกินขั้นในเซฟ) / day ตำแหน่งของค่าที่เป็นวันที่ และ max จำนวนครั้งต่อวันต่อเรื่อง key ตำแหน่งของค่าที่แยกเรื่อง (ไม่มี day = ตลอดชีพของบัญชี) / once ครั้งเดียวต่อบัญชี
     เพดาน (รอบ 298 คิดใน limit ของ server/src/money.js): cap มากสุดต่อวันตามนาฬิกาเซิร์ฟเวอร์ นับเป็นน้ำหนัก wt แยกเรื่องด้วย ck / acc [ตั้งต้น, ต่อวัน] สะสมได้ไม่เกินเวลาที่ผ่านไป / mob อสูรต่อครึ่งชั่วโมง / pre ต้องตามหลังอีกรายการ [ข้อความขึ้นต้น, วินาที]
     ทุกเหตุที่ได้เงินต้องมีเพดานหรือมีของที่เสียไปคู่กัน ชุดทดสอบ t_settle293.js ไล่ทุกแถว
   s2:1 = รายการที่เซิร์ฟเวอร์จะเป็นคนคิดยอดเองทั้งหมดในขั้นถัดไป ต้องทำก่อนเปิดใช้คำตอบของเซิร์ฟเวอร์ */
const rd = Math.round, fl = Math.floor, ce = Math.ceil, { perDay, mobOf, hid, tiers, WORLDS } = require('./limit-lib');
const int = (x, a, b) => { const n = Number(x); return x !== '' && x !== undefined && Number.isInteger(n) && n >= a && n <= b ? n : NaN; };
const num = (x, a, b) => { const n = Number(x); return x !== '' && x !== undefined && Number.isFinite(n) && n >= a && n <= b ? n : NaN; };
const S = x => int(x, 0, 99), Q = x => int(x, 1, 1e9), one = v => [v, v];
const vein = (s, k) => rd(20000 * Math.pow(2.2, fl(s / 5)) * k);
const RW = [60, 1000, 20000, 500000, 10000000], CW = [100, 600, 3000, 15000, 80000], FORGE = [100, 2000, 40000, 1000000, 20000000];
const STT = [['M', 10], ['M', 60], ['H', 3], ['H', 15], ['H', 60], ['H', 240]], TRP = [['M', 8], ['M', 60], ['H', 3], ['H', 15], ['H', 60], ['H', 240]];
const EX = [['C', -100, 'G', 100], ['G', -100, 'C', 80], ['G', -10000, 'M', 1], ['M', -1, 'G', 9500], ['M', -100, 'H', 1], ['H', -1, 'M', 95], ['H', -100, 'X', 1], ['X', -1, 'H', 95]];
const RKPAY = [null, null, null, null, [60, 2], [120, 4], [240, 8], [600, 20]], SPAY = [0, 0, 0, 0, 2, 5], FISHP = [5, 15, 60, 250, 900, 4000];
const sum = (list, f) => { let t = 0; for (const s of String(list || '').split('.')) { if (!s) return NaN; t += f(s); if (!Number.isFinite(t)) return NaN; } return t; };
const pair = (s, f) => { const i = s.lastIndexOf('-'), q = int(s.slice(i + 1), 0, 1e7); return i < 1 ? NaN : f(s.slice(0, i)) * q; }; // ชื่อ-จำนวน
const { TWT404, tw404Core, upto404 } = require('./tower-lib'), TW = tw404Core([], TWT404), twf = x => { const f = int(x, 1, 99999); return TW.ok(f) ? f : NaN; }, twsum = upto404(0, (t, i) => t + TW.stone(i)); // รอบ 404 หอทดสอบ
module.exports = T => {
  const price = id => { const a = T.I[id]; return a && a.p > 0 ? a.p : NaN; }, king = k => { const m = /^pwboss_(.+)$/.exec(k || ''); return m && T.MD[m[1]] ? m[1] : ''; }, coin = k => { const b = king(k), c = T.COIN[b || k]; return b && c ? [c[0] * 10, c[1] * 10] : c; }, mw = id => (T.MWP[id] > 0 ? T.MWP[id] : NaN);
  const L = T.LIM, mob = mobOf(k => !!(T.MD[k] && T.MD[k].wb)), kills = n => p => mob(p[0], n), per1 = L.HK / L.FO /* วินาทีต่ออสูรหนึ่งตัวของผู้ติดตามทุกคนรวมกันตอนไม่อยู่ */, amtOf = i => (p, c, d) => d[i], EARN = hid(150000), DRV = hid(1100000) /* รอบ 390 ค่าส่งของเพิ่มตามจำนวนแผนที่ วัดจากระยะจริง 272 คู่แผนที่ รถบรรทุก 90 กม./ชม. รับแต่งานข้ามแผนที่ไม่หยุด ได้เฉลี่ยราว 2,380 บาทต่อ 190 วินาที เพดานเดิมจะฟ้องคนขับสุจริตภายในไม่กี่ชั่วโมง (t_limit298 ข้อ ก2) */; // EARN เงินมากสุดต่อวันของงานหนึ่งอย่างในดาวเหรินเจียนและโลกปัจจุบัน งานที่เร็วสุดได้ 10 ต่อ 6 วินาที
  const upTo = (t, i, v) => [-1e300, Math.max(0, (v || 0) - ((t && t[i]) || 0))]; // เพิ่มได้ไม่เกินที่ทำให้ยอดเป็น v ของที่เกมซ่อมคืนจากสมุดของมันเองจึงไม่มีวันทำให้ยอดเพิ่ม
  const fw = s => T.FEST.RW[Math.max(0, Math.min(4, fl(S(s) / 10)))]; // หน่วยหินต่ำของเทศกาลตามขั้นใหญ่
  const buy = n => ({ V: one(-n) }), buyT = (id, x, f) => { const L = tiers(T, id, x && x.st).map(f); return { V: [-Math.max(...L), -Math.min(...L)] }; } /* ราคาตามระดับของชิ้น */, rng = (a, b) => [Math.min(a, b), Math.max(a, b)], coinOf = s => 30 + 10 * s, goldOf = s => (2 + s) * 60;
  // king: ราชันโลกใบเล็ก ชื่อชนิดคือ pwboss_ ตามด้วยบอสต้นแบบ ของตกคูณตามสูตรเดียวกับ bossKind ใน world-system.js (เหรียญ 10 เท่า หินต่ำ 10 เท่าถ้าต้นแบบเป็นบอสโลก ไม่ใช่ก็ 25 เท่า หินที่บอสทำตก 5 หรือ 10 เท่า)
  const drop = (k, w) => { const b = king(k), m = T.MD[b || k], x = b ? (m.wb ? 10 : 25) : 1; if (!m) return null; let lo = 0, hi = 0; if (w === 'c') { const c = coin(k); if (!c) return null; [lo, hi] = c; } else { if (m.lo !== undefined) { const a = Array.isArray(m.lo) ? m.lo : [m.lo, m.lo]; [lo, hi] = a.map(v => 100 * (b ? rd(v * x) : v)); } else if (m.sh) [lo, hi] = m.sh; else return null; } return [lo, hi]; };
  const topD = w => Math.max(...Object.keys(w === 'c' ? T.COIN : T.MD).flatMap(k => [k, 'pwboss_' + k]).map(k => (drop(k, w) || [0, 0])[1])), TOPC = topD('c'), TOPG = topD('g'), BET = 5e6; // กองที่ไม่มีชื่ออสูร (เซฟเก่าก่อนรอบ 278) ไม่เกินกองใหญ่สุดของทั้งเกม  BET เดิมพันสูงสุดหนึ่งครั้ง คนรวยสุดในเกมมี 6 ล้าน เดิมพันได้หนึ่งในสิบ (วัดจากเกมจริง 24 ธ.ค. 2569)
  return {
    // ---------- โลกผู้ฝึกตน: ใช้และแลก ----------
    abs: ['ดูดซับหินวิญญาณ', p => { const n = int(p[1], 1, 1e15); return p[0] === 'gold' ? { G: one(-100 * n) } : p[0] === 'sm' ? { M: one(-n) } : p[0] === 'sh' ? { H: one(-n) } : p[0] === 'sx' ? { X: one(-n) } : null; }],
    cuse: ['ใช้เหรียญทองแลกหินต่ำจากกระเป๋า', () => ({ C: one(-200), G: one(100) })],
    ex: ['ผู้แลกเงิน', p => { const e = EX[int(p[0], 0, 7)], n = int(p[1], 1, 1e15); return e ? { [e[0]]: one(e[1] * n), [e[2]]: one(e[3] * n) } : null; }],
    smat: ['ขายวัตถุดิบเป็นเหรียญทอง', p => ({ C: one(T.SELLP[p[0]] * Q(p[1])) })],
    sell7: ['ขายวัตถุดิบในห้องค้าขาย', p => ({ C: one(rd(Q(p[1]) * T.SELLP[p[0]] * 1.1)) })],
    sell: ['ขายของที่พ่อค้า', p => ({ G: one(fl(Q(p[1]) * price(p[0]) * 50)) })],
    recy: ['ขายคืนครึ่งราคา', p => ({ G: one(fl(price(p[0]) * .5) * Q(p[1]) * 100) })],
    shop: ['ซื้อของด้วยหินวิญญาณ', p => buy(price(p[0]) * Q(p[1]))],
    ship: ['ซื้อเรือเหาะ', p => { const a = T.I[p[0]]; return a && a.sp > 0 ? buy(a.sp) : null; }],
    bfuel: ['เติมหินใส่เรือเหาะ', p => { const a = T.I[p[0]], v = Q(p[1]); return a && a.burn > 0 && [600, 1800, 3600, 10800, 36000].some(s => s * a.burn === v) ? buy(v) : null; }],
    food: ['ซื้ออาหาร', p => { const a = T.I[p[0]]; return a && a.cp > 0 ? { C: one(-a.cp * int(p[1], 1, 99)) } : null; }],
    inn: ['โรงเตี๊ยมดินแดนใจกลาง', p => { const a = T.I[p[0]]; return p[0] === 'rest' ? { C: one(-200) } : a && a.cp > 0 ? { C: one(-a.cp) } : null; }],
    heal: ['ค่ารักษาหรือค่าห้องพัก', p => buy(5 + 2 * S(p[0])), { st: 0 }],
    learn: ['เรียนวิชา', p => { const a = T.SKT[p[0]]; return a > 0 ? buy(p[1] === '1' ? Math.max(1, ce(a / 2)) : a) : null; }],
    seed: ['ซื้อเมล็ดปลูก', p => { const c = { herb_sp: 2, mush_sp: 3, jujube: 12, lingzhi: 60 }[p[0]]; return c ? { G: one(-c * 100) } : null; }],
    forge: ['ค่าหลอมศาสตรา', (p, c, t, x) => { const L = int(p[1], 1, 60); return T.LV[p[0]] !== undefined || T.I[p[0]] ? buyT(p[0], x, k => FORGE[k] * L) : null; }],
    ins: ['ค่าจารึกอักขระ', (p, c, t, x) => { const L = int(p[1], 1, 9); return T.I[p[0]] ? buyT(p[0], x, k => rd(800 * L * L * Math.pow(3, k))) : null; }],
    pg: ['ค่าฝึกหลอมกายหรือหลอมจิต', p => { const L = int(p[1], 1, 15); return p[0] === 'body' || p[0] === 'mind' ? buy(rd(500 * Math.pow(L, 3) * (1 + fl(S(p[2]) / 10)))) : null; }, { st: 2 }],
    pal: ['ค่าฝึกตำหนักเทพ', p => buy(30000000 * int(p[0], 1, 9))],
    psect: ['ค่าธรรมเนียมสำนักส่วนตัว ตราก่อตั้ง ป้ายย้าย และอัปเกรด', p => { const L = int(p[1], 1, 5), v = p[0] === 'seal' ? T.SECT.seal : p[0] === 'mv' || p[0] === 'up' ? T.SECT[p[0]][L] : 0; return v > 0 ? buy(v) : null; }],
    house: ['ซื้อโฉนดบ้าน', p => { const v = T.HOUSE[int(p[0], 1, 5)]; return v > 0 ? buy(v) : null; }],
    xfer: ['ซื้อหินเคลื่อนย้ายความเข้ม', p => ({ G: one(-1e8 * Q(p[0])) })],
    petup: ['ค่าเลี้ยงดูสัตว์อสูร', p => { const a = int(p[0], 0, 40); return { G: one(-100 * rd(200 * (a + 1) * (a + 1) * (1 + S(p[1]) / 5))) }; }],
    warp: ['ค่าวงแหวนเคลื่อนย้าย', p => buy(int(p[0], 1, 3000) * 100), { s2: 1 }],
    auc: ['ประมูล', p => { const v = Q(p[1]); return v >= ce(price(p[0]) * .85) ? buy(v) : null; }],
    rod: ['ซื้อคันเบ็ด', () => buy(10)], tea: ['ชาหอมลมปราณ', () => buy(5)], tear: ['ค่าฉีกมิติเรือเหาะ', () => buy(10000000)],
    vt: ['ฉีกมิติเดินทาง', p => { const v = T.VT[p[0]]; return v > 0 ? buy(v * 10000) : null; }],
    div: ['ค่าพยากรณ์', p => { const s = S(p[1]), c = [2 + s, 1, 1, 3 + s][int(p[0], 0, 3)]; return { G: one(-100 * c) }; }, { st: 1 }],
    don: ['บริจาคหินให้สำนัก', p => ({ M: one(-int(p[0], 1, 20)) }), { day: 1, max: 20, add: 0 }],
    rf: ['คืนค่าใช้จ่ายเมื่อเงื่อนไขเปลี่ยน', p => ({ V: one(num(p[1], 1, 1e15)) }), { back: 1 }],
    tgj: ['สมัครสมาคมพ่อค้า', () => ({ C: one(-50000) })], sgj: ['สมัครสมาคมเรือโดยสาร', () => ({ C: one(-20000) })],
    tgb: ['ซื้อสินค้าสมาคมพ่อค้า', p => { const g = T.TGM[p[1]], v = int(p[2], 1, 9999), u = Q(p[3]); return g && u >= fl(g * .6 * .85) - 1 && u <= ce(g * 1.55 * 1.15 * 101) ? { C: one(-v * u) } : null; }, { s2: 1 }],
    tgs: ['ขายสินค้าสมาคมพ่อค้า', p => { const g = T.TGM[p[1]], v = int(p[2], 1, 9999), u = Q(p[3]), t = T.TGR[int(p[4], 0, 9)]; return g && t !== undefined && u >= fl(g * .6 * .85 * .5) - 1 && u <= ce(g * 1.55 * 1.15) + 1 ? { C: one(v * u - rd(v * u * t)) } : null; }, { s2: 1 }],
    tgc: ['รางวัลสัญญาส่งของ', p => ({ C: one(rd(int(p[1], 1, 500) * T.TGM[p[0]] * .5)) }), { day: 2, max: 1 }],
    sgt: ['ตั๋วเรือโดยสาร', p => ({ C: one(-num(p[0], 1, 1e5)) }), { s2: 1 }], sgr: ['คืนตั๋วเรือโดยสาร', p => ({ C: one(num(p[0], 1, 1e5)) }), { back: 'sgt', in: 900 }], // เรือจอดรอ 5 นาที จึงคืนตั๋วได้ไม่เกิน 5 นาทีหลังซื้อ
    // ---------- โลกผู้ฝึกตน: รายได้ ----------
    pkc: ['เก็บเหรียญที่อสูรทำตก', (p, c) => { const d = p[0] ? drop(p[0], 'c') : [1, TOPC], o = d && { C: [d[0] * c, d[1] * c] }; if (o && !p[0]) o['?'] = 1; return o; }, { agg: 1, mob: kills(1) }],
    pkg: ['เก็บหินที่อสูรทำตก', (p, c) => { const d = p[0] ? drop(p[0], 'g') : [1, TOPG], o = d && { G: [d[0] * c, d[1] * c] }; if (o && !p[0]) o['?'] = 1; return o; }, { agg: 1, mob: kills(1) }],
    pwkc: ['เหรียญเพิ่มในโลกใบเล็ก', (p, c) => { const d = drop(p[0], 'c'); return d ? { C: [rd(d[0] * .5) * c, rd(d[1] * .5) * c] } : null; }, { agg: 1, mob: kills(1) }],
    pwkg: ['หินเพิ่มในโลกใบเล็ก', (p, c) => { const d = drop(p[0], 'g'); return d ? { G: [rd(d[0] * .5) * c, rd(d[1] * .5) * c] } : null; }, { agg: 1, mob: kills(1) }],
    bd: ['หินวิญญาณที่บอสทำตก', (p, c) => { const w = { sm: 'M', sh: 'H', sx: 'X' }[p[1]], b = king(p[0]), x = b ? (T.MD[b].wb ? 5 : 10) : 1, L = (T.BD[b || p[0]] || []).filter(r => r[0] === p[1]); return w && L.length ? { [w]: [c * x * Math.min(...L.map(r => r[1])), c * x * Math.max(...L.map(r => r[2]))] } : null; }, { agg: 1, mob: p => mob(p[0], (T.BD[king(p[0]) || p[0]] || []).filter(r => r[0] === p[1]).length, p[1]) }], // รอบ 284: ล่าบอสถี่ เซิร์ฟเวอร์รวมเป็นแถวเดียวต่อครึ่งชั่วโมง เดิมหนึ่งตัวหนึ่งแถว เครื่องจริงโตวันละ 76 เมกะไบต์จากผู้เล่น 16 คน เกมยังส่งทีละตัวเหมือนเดิม จึงใช้กับเซิร์ฟเวอร์รุ่นก่อนได้
    offh: ['ผู้ติดตามล่าอสูรตอนไม่อยู่', p => { const n = int(p[1], 1, 600), o = {}; if (!T.MD[p[0]] || !n) return null; for (const [a, w] of [['sm', 'M'], ['sh', 'H'], ['sx', 'X']]) { const L = (T.BD[p[0]] || []).filter(r => r[0] === a); if (L.length) o[w] = [0, L.reduce((t, r) => t + r[2], 0) * n]; } return o; }, { cap: perDay(per1), wt: p => +p[1] }],
    luck: ['พรโชคตอนสังหาร', (p, c) => ({ C: one(20 * (1 + S(p[0])) * c) }), { st: 0, agg: 1, mob: () => mob('') }], fate: ['ชะตาลิขิตให้เหรียญ', p => ({ C: one(100 * (1 + S(p[0]))) }), { st: 0, pre: ['div,3,', 60] }],
    chief: ['ภารกิจผู้ใหญ่บ้าน', () => ({ C: one(500) }), { once: 1 }],
    rum: ['ข่าวลือประจำวัน', p => ({ C: one(50 + 30 * S(p[0])) }), { st: 0, day: 1, max: 3 }],
    chkin: ['เช็กอินรายวัน', p => ({ G: one((3 + S(p[0])) * 100) }), { st: 0, day: 1, max: 1 }],
    whc: ['ค่าหมุนวงล้อ', p => ({ C: one(-(30 + 5 * S(p[0]))) }), { st: 0, day: 1, max: 1 }], whp: ['รางวัลวงล้อเหรียญทอง', () => ({ C: [50, 200] }), { cap: 2 }],
    fwhl: ['วงล้อฟรีประจำวัน', p => { const t = int(p[0], 0, 4); return p[1] === 'l' ? { G: one(rd(RW[t] * .6) * 100) } : { C: one(rd(CW[t] * .8)) }; }, { cap: 2 }],
    box: ['หีบสมบัติลับ', p => { const t = int(p[0], 0, 4); return p[1] === 'l' ? { G: [rd(RW[t] * 1.5) * 100, rd(RW[t] * 4) * 100] } : { C: one(rd(CW[t] * 1.2)) }; }],
    bnty: ['ภารกิจค่าหัว', p => { const t = int(p[0], 0, 4), n = int(p[2], 1, 600), m = { kill: 1 + n / 40, give: 1, go: .8, med: .7, boss: 4, enh: 1.2 }[p[1]]; return m ? { G: one(rd(RW[t] * m) * 100), C: one(rd(CW[t] * m)) } : null; }, { day: 3, max: 20 }],
    spay: ['เบี้ยหวัดสำนัก', p => ({ M: one(SPAY[int(p[0], 4, 5)]) }), { day: 1, max: 1 }], gpay: ['เบี้ยหวัดผู้รับเชิญ', () => ({ M: one(4) }), { day: 0, max: 1 }],
    mis: ['ผลภารกิจของคนในสำนัก', p => ({ G: one(100 * sum(p[0], a => { const m = /^([es])(\d{1,2})$/.exec(a); return m ? rd(300 * (1 + +m[2]) * (m[1] === 'e' ? 1.5 : 1)) : NaN; })) }), { cap: perDay(L.MIS[1] / L.MIS[0]), wt: p => String(p[0]).split('.').length }],
    prmd: ['ของรายวันของสมาชิก', p => ({ G: one(100 * Math.max(1, rd(vein(S(p[0]), 1.75) * ((p[1] === '1' ? 2 : 0) + .2 * int(p[2], 0, 10))))) }), { st: 0, day: 3, max: 1 }],
    fish: ['ขายปลา', p => { let i = 0; return { C: one(sum(p[0], a => int(a, 0, 1e7) * (FISHP[i++] || NaN))) }; }], tank: ['ค่าชมตู้ปลา', p => (/^[01]{6}$/.test(p[0]) ? { C: one(rd([...p[0]].reduce((a, x, i) => a + (x === '1' ? FISHP[i] : 0), 0) * .1)) } : null), { day: 1, max: 1 }],
    cmis: ['หอภารกิจเมืองหลวง', p => ({ C: one(rd(40 * (S(p[1]) + 1) * T.MS7[p[0]])) }), { st: 1, day: 2, max: 1, key: 0 }], ridl: ['ทายปริศนา', p => ({ C: one(10 * (S(p[0]) + 1)) }), { st: 0, day: 1, max: 1 }],
    arnd: ['เงินรางวัลประจำวันของสนามประลอง', p => ({ C: one(20 * (11 - int(p[0], 1, 10)) * (S(p[1]) + 1)) }), { st: 1, day: 2, max: 1 }], arnw: ['ขึ้นอันดับสนามประลอง', p => ({ C: one(100 * (11 - int(p[0], 1, 10))) }), { once: 1, key: 0 }], // อันดับมีแต่ดีขึ้น จึงได้ครั้งเดียวต่ออันดับ
    enc: ['เหตุการณ์ระหว่างทาง', p => { const s = S(p[1]); return p[0] === 'c' ? { C: [Math.max(1, rd(coinOf(s) * .5)), rd(coinOf(s) * 5)] } : p[0] === 'g' ? { G: [Math.max(1, rd(goldOf(s) * .5)), rd(goldOf(s) * 5)] } : null; }, { st: 1, cap: perDay(L.ENC / 2) }], // เหตุการณ์ละไม่เกินสองรายการ
    encp: ['จ่ายในเหตุการณ์ระหว่างทาง', p => { const s = S(p[1]), c = coinOf(s); return p[0] === 'o' ? { C: one(-c) } : p[0] === 'p' ? { C: [-Math.max(10, c * 3), -Math.max(1, fl(Math.max(10, c * 3) / 2))] } : p[0] === 'd' ? { C: one(-ce(c / 2)) } : null; }, { st: 1 }],
    // ช่องที่สี่คือรหัสความสำเร็จ (รอบ 298) ได้เรื่องละครั้งตลอดชีพ รางวัลต้องตรงตาราง เกมรุ่นก่อนไม่ส่งรหัส นับรวมไม่เกินจำนวนเรื่องทั้งหมด
    ach: ['รางวัลความสำเร็จ', p => { const s = S(p[0]), c = num(p[1], 0, 1000), g = num(p[2], 0, 1000), o = {}; if (!(p[3] ? [T.ACH[p[3]]] : Object.values(T.ACH)).some(a => a && a[0] === c && a[1] === g)) return null; if (c) o.C = one(Math.max(20, rd(coinOf(s) * c / 10))); if (g) o.G = one(Math.max(1, rd(goldOf(s) * g))); return Number.isFinite(c + g) ? o : null; }, { st: 0, key: p => p[3] || '-', max: p => (p[3] ? 1 : Object.keys(T.ACH).length) }],
    hvein: ['ชีพจรวิญญาณในบ้าน', p => ({ G: one(100 * vein(S(p[0]), .5 + .25 * int(p[1], 1, 6))) }), { st: 0, day: 3, max: 1, key: 2 }],
    pvein: ['ชีพจรวิญญาณในโลกใบเล็ก', p => ({ G: one(100 * vein(S(p[0]), 2) * int(p[1], 1, 40)) }), { st: 0, day: 2, max: 40, add: 1 }],
    pore: ['หินดิบจากสายแร่ในโลกใบเล็ก', p => { const a = STT[int(p[0], 0, 5)]; return a ? { [a[0]]: one(Math.max(1, rd(a[1] * .45))) } : null; }, { cap: perDay(L.VEIN[1] / L.VEIN[0]) }],
    pgift: ['หีบของขวัญในโลกใบเล็ก', p => ({ G: one(100 * vein(S(p[0]), 2) * 2) }), { st: 0, day: 1, max: 1 }], pboss: ['ปราบราชันอสูร', p => ({ G: one(100 * vein(S(p[0]), 2) * 3) }), { st: 0, cap: hid(WORLDS) }],
    gst: ['หินวิญญาณจากสมบัติและภารกิจดินแดนใจกลาง', p => { const a = STT[int(p[0], 0, 5)], m = num(p[1], .2, 3); return a && [.2, .3, .6, 1, 1.5, 2, 3].includes(m) ? { [a[0]]: one(Math.max(1, rd(a[1] * m))) } : null; }, { ck: p => p[1], cap: p => ({ .2: perDay(48), .3: perDay(20) }[+p[1]] || Infinity), key: 1, max: p => ({ .6: 2 * T.NLN[0], 1: T.NLN[0], 1.5: T.NLN[1], 2: T.NLN[0], 3: T.NLN[0] }[+p[1]] || Infinity) }], // .2 ระหว่างเดินเรือ .3 ขุดสายแร่ จำกัดต่อวัน  ที่เหลือภารกิจและหีบ ได้จุดละครั้งตลอดชีพ
    pir: ['ปล้นโจรเรือเหาะ', p => { const c = coin('nlm' + String(p[0]).padStart(2, '0')) || [50, 100]; return { C: one(Math.max(20, rd((c[0] + c[1]) * 1.5))) }; }, { st: 0, cap: perDay(48) }],
    strp: ['ขายของวิเศษจากบอสประจำถิ่น', p => { const m = /^nlt(\d\d)$/.exec(p[0]), a = m && TRP[fl(+m[1] / 10)]; return a ? { [a[0]]: one(a[1]) } : null; }],
    rkp: ['เบี้ยหวัดสำนักใหญ่', p => { const a = RKPAY[int(p[0], 0, 7)]; return a ? { M: one(a[0]), H: one(a[1]) } : null; }, { day: 2, max: 1, key: 1 }],
    cst: ['ภารกิจสำนักใหญ่', p => { const m = int(p[1], 1000, 2000) / 1000; return { M: one(rd((10 + S(p[0])) * m)) }; }, { st: 0, cap: 2 * 5 * T.CSN }], // สำนักละไม่เกิน 5 เรื่องต่อวัน เซฟคร่อมเที่ยงคืนได้สองเท่า ของที่ส่งจับคู่ใน items.js
    ttp: ['เบี้ยหวัดยศราชสำนัก', p => { const t = int(p[0], 1, 7); return { M: one(30 * t), H: one(t) }; }, { day: 1, max: 1 }],
    seal: ['เสริมศิลาผนึก', () => ({ H: one(2) }), { day: 0, max: 4 }], aud: ['เข้าเฝ้ารับพระราชทานพร', () => ({ H: one(5) }), { day: 0, max: 1 }],
    duel: ['เงินเดิมพันประลองกับผู้คนในเกม', (p, c, t) => { const a = int(p[1], 1, BET); return p[0] === 'w' ? (a <= t[0] / 4 + 1 ? { C: one(a) } : null) : p[0] === 'l' ? { C: [-a, 0] } : null; }, { cap: 20 }], // เดิมพันได้ไม่เกินหนึ่งในสิบของเงินที่มี วันละ 10 ครั้ง เผื่อเซฟคร่อมเที่ยงคืน
    // ---------- เทศกาล (รอบ 290 ตาราง FEST มาจาก src/game/festival-system.js) ค่า: ขั้นพลัง วันที่ ชนิด (s หินต่ำ g กล่องทอง m เงินบาท n เงินบาทจากกล่องทอง) ----------
    fsd: ['ของขวัญรายวันของเทศกาล', p => (p[2] === 'm' ? { B: one(200) } : p[2] === 's' ? { G: one(fw(p[0]) * 600) } : null), { st: 0, day: 1, max: 1, key: 2 }],
    fsb: ['กล่องของขวัญของเทศกาล', p => { const w = fw(p[0]); return { s: { G: [rd(w * .5) * 100, rd(w * 1.5) * 100] }, g: { G: [rd(w * 3) * 100, rd(w * 6) * 100] }, m: { B: [10, 60] }, n: { B: [150, 300] } }[p[2]] || null; }, { st: 0, day: 1, max: 40, key: 2, s2: 1 }],
    fss: ['แลกของที่ร้านดาว', p => { const a = T.FEST.SHOP[p[2]]; return p[2] === 'st' ? { G: one(fw(p[0]) * a[3] * 100) } : p[2] === 'bt' ? { B: one(a[3]) } : null; }, { st: 0, day: 1, max: 3, key: 2 }],
    fsc: ['ของขวัญเที่ยงคืนของเทศกาล', p => (p[2] === 'm' ? { B: one(500) } : p[2] === 's' ? { G: one(fw(p[0]) * 2000) } : null), { st: 0, day: 1, max: 1, key: 2 }],
    // ---------- ดาวเหรินเจียน (อีแปะ) ----------
    rjreg: ['ขึ้นทะเบียนราษฎร์', () => ({ R: one(300) }), { once: 1 }], rjsell: ['ขายของที่หามาได้', p => ({ R: one(sum(p[0], a => pair(a, k => (T.RJ.GN[k] >= 0 ? T.RJ.GN[k] : NaN)))) }), { cap: EARN, wt: amtOf(5) }],
    rjport: ['ค่าแรงยกลัง', p => ({ R: one(p[0] === '24' ? fl(24 * (1 + .1 * (int(p[1], 1, 10) - 1))) : NaN) }), { cap: perDay(33) }], rjmail: ['ค่าส่งพัสดุ', p => ({ R: one(fl(int(p[0], 8, 60) * (1 + .1 * (int(p[1], 1, 10) - 1)))) }), { s2: 1, cap: perDay(21) }],
    rjtea: ['ขายชา', p => { const a = T.RJ.REC[p[0]]; return a ? { R: [ce(a[0] / 2), a[0] + ce((ce(a[0] * .3) + 5 * ce(a[0] * .1)) * 1.8)] } : null; }, { cap: EARN, wt: amtOf(5) }], rjcol: ['รางวัลสมุดสะสม', p => ({ R: one(T.RJ.COLM[int(p[0], 0, 2)]) }), { once: 1, key: 0 }],
    rjbiz: ['ยอดขายหน้าร้านของตัวเอง', p => { const n = int(p[1], 1, 9999) * int(p[2], 1, 9999); return { R: one(n - fl(n * 5 / 100)) }; }, { s2: 1, cap: EARN, wt: amtOf(5) }], rjwage: ['ค่าแรงงานฝากทำ', () => ({ R: [1, 1e6] }), { s2: 1, wt: amtOf(5), acc: [46 * 24 * 30, 46 * 24 * 1.05] }], // ชั่วโมงละไม่เกิน 46 อีแปะ สะสมมาก่อนเปิดสมุดได้ราวหนึ่งเดือน
    rjbuy: ['ซื้อของเข้าแผงชา', p => { const a = T.RJ.PACK[p[0]]; return a ? { R: one(-a[1]) } : null; }], rjneed: ['สั่งของที่ขาดมาส่ง', p => ({ R: one(-sum(p[0], a => { const i = a.lastIndexOf('-'), k = T.RJ.PACK[a.slice(0, i)], n = int(a.slice(i + 1), 1, 999); return k ? ce(n * k[1] * 1.2) : NaN; })) })],
    rjup: ['ขยายแผงชา', p => ({ R: one(-T.RJ.UPG[int(p[0], 0, 2)]) })], rjrent: ['ค่าเช่าแผงชา', p => ({ R: one(-(20 + 2 * fl(int(p[0], 0, 100) / 10) + 8 * int(p[1], 0, 3))) })],
    rjrec: ['เรียนสูตรชา', p => { const a = T.RJ.REC[p[0]]; return a ? { R: one(-a[1]) } : null; }], rjpend: ['จ่ายของที่ค้างซื้อ', p => ({ R: [-int(p[1], 1, 9999), 0] })], rjnpc: ['ซื้อของในร้าน', p => ({ R: one(-int(p[1], 1, 9999)) }), { s2: 1 }], rjfee: ['ค่าจดทะเบียนกิจการ', () => ({ R: one(-150) })],
    // ---------- โลกปัจจุบัน (บาท) ----------
    mw0: ['มาถึงโลกปัจจุบันครั้งแรก', (p, c, t) => ({ B: upTo(t, 6, T.CASH0) }), { cap: 3 }], m15: ['เงินตั้งต้น 15,000 บาท', () => ({ B: [1, 15000] }), { once: 1 }],
    mshop: ['ซื้อของในร้านสะดวกซื้อ', p => ({ B: one(-sum(p[0], a => pair(a, mw))) })], mcafe: ['ซื้อเครื่องดื่มร้านกาแฟ', p => ({ B: one(-T.CAFE[p[0]]) })], mmkt: ['ซื้อของกินในตลาด', p => ({ B: one(-mw(p[0])) })],
    mdel: ['ค่าส่งของ', p => ({ B: one(int(p[0], 1, 2000)) }), { s2: 1, cap: EARN, wt: amtOf(6) }], mcsh: ['ค่าจ้างแคชเชียร์', () => ({ B: one(10) }), { cap: perDay(6) }], mchk: ['ค่าจ้างตามเวลา', p => { const m = int(p[0], 1, 600), b = int(p[1], 1, 500); return b <= fl(m * 50 / 60) ? { B: one(b) } : null; }, { s2: 1, cap: perDay(60), wt: p => +p[0] }], mprk: ['เศษค่าจ้างเก็บขยะ', p => ({ B: one(fl(int(p[0], 1, 600) * 50 / 60)) }), { cap: perDay(60), wt: p => +p[0] }], mfk: ['งานขับรถยก', () => ({ B: one(15) }), { cap: perDay(14) }], // mchk mprk ค่าแรงชั่วโมงละ 50 บาท นับเป็นนาที
    mdrv: ['งานขับรถ', p => ({ B: one(int(p[0], 1, 20000)) }), { s2: 1, cap: DRV, wt: amtOf(6) }], mride: ['ค่าวินมอเตอร์ไซค์', p => ({ B: [-int(p[0], 0, 2000), 0] })], mcar: ['ค่าจ้างงานในย่าน', p => ({ B: one(int(p[1], 1, 5000)) }), { s2: 1, cap: EARN, wt: amtOf(6) }],
    mvend: ['ขายเครื่องดื่มเดินขาย', p => { const a = mw(p[0]); return { B: one(a + Math.max(3, rd(a * .4))) }; }], mwkb: ['เครื่องดื่มขยันของร้านหยก ค่าจ้างก้อนที่สองเท่ากับก้อนแรก (รอบ 294)', p => (['mdrv', 'mcar', 'mbar', 'mdel', 'mcsh', 'mchk', 'mprk', 'mfk'].includes(p[0]) ? { B: one(int(p[1], 1, 20000)) } : null), { s2: 1, cap: EARN, wt: amtOf(6) }], mbar: ['ค่าจ้างบาริสต้า', p => ({ B: [int(p[0], 1, 5) * 0 + 1, 60] }), { s2: 1, cap: EARN, wt: amtOf(6) }],
    mrent: ['ค่าเช่าห้อง', p => ({ B: one(-T.PLAN[p[0]]) })], mpass: ['สิทธิ์ใช้สระว่ายน้ำ', () => ({ B: one(-T.PASS) })], mcr: ['ค่าเช่ารถ', p => ({ B: one(-T.CAR[int(p[0], 0, T.CAR.length - 1)]) })],
    mfuel: ['เติมน้ำมัน', p => (T.FUEL[p[0]] ? { B: one(-int(p[1], 1, 12000)) } : null), { s2: 1 }], mfcall: ['เรียกรถเติมน้ำมัน', p => { const c = int(p[1], 301, 300 + ce(20 * T.FUEL[p[0]])); return { B: one(-c) }; }],
    mtr: ['ค่ารถไฟฟ้า', () => ({ B: one(-17) })], mrl: ['ตั๋วรถไฟ', p => ({ B: one(-({ 1: 15, 2: 20 }[p[0]])) })], mrlc: ['จ่ายค่าตั๋วกับนายตรวจ', p => ([5, 15, 20].includes(+p[0]) ? { B: one(-p[0]) } : null)],
    mln: ['ค่ารถไฟสายที่ต่อทุกแผนที่', p => ({ B: one(-int(p[0], 1, 5000)) }), { s2: 1 }], // รอบ 390 จ่ายตอนออกประตูกั้น รวมทุกสายที่นั่งในเที่ยวนั้น (lineSystem.js gateOut)
    mcap: ['ค่าบริการในเมืองหลวง', p => ({ B: one(-(T.CSV[p[0]] > 0 ? T.CSV[p[0]] : NaN)) })], mgb: ['ซื้อทองที่ร้านทอง', p => ({ B: one(T.GOLD[p[0]] ? -T.GOLD[p[0]][0] : NaN) })], mgs: ['ขายทองคืนร้านทอง', p => ({ B: one(T.GOLD[p[0]] ? T.GOLD[p[0]][1] : NaN) })], // รอบ 382 ขายคืนถูกกว่าซื้อเสมอ และต้องมีทองหายจากกระเป๋าคู่กัน (item-rules.js)
    misl: ['ค่าใช้จ่ายบนเกาะเมือง', p => ({ B: one(-int(p[1], 1, 100000)) }), { s2: 1 }], mfb: ['ซื้อของทำสวน', p => ({ B: one(-T.FARM[p[0]]) })],
    mfo: ['ส่งใบสั่งซื้อผัก', p => { const c = T.CROP[p[0]], u = int(p[2], 1, 1000); return c && u >= c && u <= c * 2 ? { B: one(int(p[1], 1, 200) * u) } : null; }, { day: 3, max: 1, key: 4 }], mfs: ['ขายผัก', p => ({ B: one(sum(p[0], a => pair(a, k => (T.CROP[k] > 0 ? T.CROP[k] : NaN)))) })],
    msv: ['ค่ารักษาพยาบาล', p => { const v = { opd: 50, m1: 110, m2: 100, m3: 70, m4: 70, chk: 300, vac: 590 }[p[0]]; return v ? { B: one(-v) } : null; }], // รอบ 381 ต้องตรงกับ FEE และ ILL ของ hospitalSystem.js
    // ---------- เมืองหลวง (รอบ 383): ใบเงินของเซิร์ฟเวอร์ ทั้งบ้าน ธนาคาร และธุรกิจใช้สองรหัสนี้ ใบออกและตรวจที่ server/src/cap.js ค่า: เลขใบ ยอด ----------
    mvo: ['จ่ายตามใบของเมืองหลวง', p => (/^b[a-z0-9]{11}$/.test(p[0] || '') ? { B: one(-int(p[1], 1, 1e10)) } : null)], mvi: ['รับเงินตามใบของเมืองหลวง', p => (/^v[a-z0-9]{11}$/.test(p[0] || '') ? { B: one(int(p[1], 1, 1e10)) } : null), { max: 1, key: 0 }], svo: ['จ่ายหินตามใบของตลาดประมูล (รอบ 407)', p => (/^b[a-z0-9]{11}$/.test(p[0] || '') ? { V: one(-int(p[1], 1, 1e12)) } : null)], svi: ['รับหินตามใบของตลาดประมูล (รอบ 407)', p => (/^v[a-z0-9]{11}$/.test(p[0] || '') ? { V: one(int(p[1], 1, 1e12)) } : null), { max: 1, key: 0 }], // ต้องมีใบที่เซิร์ฟเวอร์ออกให้บัญชีนี้ ยอดตรงกัน และยังไม่ใช้
    // ---------- หอทดสอบ (รอบ 404): ค่า ชั้น วันที่  ยอดคิดจากเลขชั้นอย่างเดียว (tower-lib.js)  ชั้นที่เบิกต้องตรงกับที่เซิร์ฟเวอร์เห็นว่าผ่าน (tw ดูใน server/src/tower.js) ----------
    twg: ['ผ่านชั้นของหอทดสอบ', p => ({ G: one(100 * TW.stone(twf(p[0]))) }), { day: 1, max: 1, key: 0, tw: 1 }], twb: ['สถิติใหม่ของหอทดสอบ ครั้งเดียวต่อชั้น', p => { const v = TW.rec(twf(p[0])); return v > 0 ? { G: one(100 * v) } : null; }, { once: 1, key: 0, tw: 2 }],
    tws: ['รางวัลชั้นที่ข้ามของหอทดสอบ', p => { const n = twf(p[0]); return n % 10 === 0 ? { G: one(100 * twsum(n)) } : null; }, { day: 1, max: 1, tw: 3 }],
    // ---------- รหัสพิเศษ ----------
    gift: ['ของขวัญจากผู้พัฒนา', () => ({ C: [0, 1e15], G: [0, 1e17], M: [0, 1e15], H: [0, 1e15], X: [0, 1e15] }), { gift: 1 }], gm: ['คำสั่งผู้พัฒนา', () => null, { gm: 1 }], mgm: ['ผู้พัฒนาเสกเงินสด', () => ({ B: [1, 1e9] }), { gm: 1 }],
    zf: ['ซ่อมยอดที่เสีย', (p, c, t) => Object.fromEntries(module.exports.WAL.map((k, i) => [k, upTo(t, i)]))],
    srv: ['เซิร์ฟเวอร์แก้ยอดให้ตรง', p => (/^[a-z0-9]{6,20}$/.test(p[0] || '') ? Object.fromEntries(['C', 'G', 'M', 'H', 'X', 'R', 'B'].map(k => [k, [-1e300, 1e300]])) : null), { sv: 1 }], // รอบ 293 จำนวนเทียบกับคำสั่งที่ส่งจริงใน settle.js
    sfx: ['ผู้ดูแลกู้เซฟให้', p => (/^[a-z0-9]{4,40}$/.test(p[0] || '') ? { C: [0, 1e300], G: [0, 1e300], M: [0, 1e300], H: [0, 1e300], X: [0, 1e300] } : null), { fx: 1 }],
  };
};
module.exports.WAL = ['C', 'G', 'M', 'H', 'X', 'R', 'B'];
