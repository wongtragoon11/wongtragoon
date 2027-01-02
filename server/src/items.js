'use strict';
// สมุดของในกระเป๋าฝั่งเซิร์ฟเวอร์ (รอบ 284 กฎเหล็กข้อ 21 เรื่องที่สองต่อจากเงิน) รอบนี้คิดคู่ไปเงียบๆ: ไม่แก้เซฟ ไม่ปฏิเสธอะไร ไม่ส่งอะไรถึงผู้เล่น
// ใช้กลไกของสมุดเงินทุกอย่าง (money.js: ลงบัญชีเป็นชุด สมุดแก้และลบไม่ได้ เธรดแยก ตัวกันตัวซ่อม 7 ตัว ไล่เซฟบนดิสก์) ส่วนที่เพิ่มมี 5 อย่าง
//   หนึ่ง ยอดเป็นตารางชื่อของกับจำนวน (MAP ใน money-sum.js) กระเป๋าจริงอ่านจากเซฟก้อนเดียวกัน เกมส่งมาแค่ลายนิ้วของกระเป๋า จึงไม่เปลืองข้อมูลเพิ่ม
//   สอง จับคู่กับสมุดเงินในเซฟก้อนเดียวกัน: ของที่ซื้อต้องมีรายการจ่ายเงินรหัสเดียวกัน (pay) เงินที่ได้จากการขายต้องมีของที่หายไป (sold)  คู่ที่คนละรหัสอยู่ท้าย item-rules.js (GIVE PAYS BOX)  เงินที่ได้โดยของไม่หาย ส่งให้ผู้แก้ยอดของสมุดเงิน (รอบ 298)
//   สาม ยอดฝากนอกกระเป๋า (S.x.c): หีบ คลังสำนัก ตู้เย็น ของที่ทิ้งไว้บนพื้น อุปกรณ์ที่สวม สมุนไพรที่ปลูก เมล็ดในสวนและแปลงผัก สินค้าสมาคมพ่อค้า ถอนเกินที่ฝากไม่ได้ และเทียบกับเซฟจริงวันละครั้งต่อคน
//   สี่ ของที่ส่งระหว่างผู้เล่นจับคู่สองฝั่งด้วยเลขส่ง ผู้รับได้ก็ต่อเมื่อผู้ส่งเสียจริง  ห้า ของร้านหยกและของขวัญเทียบกับบันทึกการซื้อและใบของขวัญบนเซิร์ฟเวอร์  จำนวนของใช้ร้านหยกทั้งหมดเป็นของ jade-book.js (รอบ 314) อยู่ในไฟล์ฐานข้อมูลและธุรกรรมเดียวกัน
// เกมจดไว้ในเซฟ S.itm284 (src/game/item-ledger.js) ของในกระเป๋าโลกปัจจุบันขึ้นต้นด้วย m.  กติกาอยู่ที่ rules/item-rules.js
// ห้ามเขียนชื่อหรือรหัสผู้เล่นออกหน้าสถานะ ห้ามเขียนตัวเลขที่ใช้จับโกงจริงลงไฟล์นี้ (คลังเปิดสาธารณะ)
const fs = require('fs'), path = require('path');
const { Money, parse: mparse, cut: mcut } = require('./money'), { MAP, VEC, near, cutAt, held } = require('./money-sum'), { JadeBook } = require('./jade-book');
const KEY = '"itm284":"', RDIR = path.join(__dirname, '..', 'rules'), SEP = '\u0002', DAY = 86400000, TZ = 25200000, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const HEAD = /^1\|([a-z0-9]{6,16})\|(\d{0,16})\|(\d{1,12})\|(\d{1,5}\.[a-z0-9]{1,7}),(\d{1,5}\.[a-z0-9]{1,7})\|([^|~\n]*)$/, STO = /^(hb|ps|fr|hs|gr|pl|eq|sd|tg|fp):/, XV = 3; // XV รุ่นของช่องฝาก เพิ่มช่องใหม่เมื่อไรให้บวกหนึ่ง เซิร์ฟเวอร์จะอ่านยอดฝากจากเซฟจริงใหม่ก่อนตัดสิน (รอบ 298 sd tg fp  รอบ 383 hs ตู้ในบ้านของเมืองหลวง)
const loadRules = dir => { const d = dir || RDIR, f = path.join(d, 'item-rules.js'); delete require.cache[require.resolve(f)]; const T = JSON.parse(fs.readFileSync(path.join(d, 'money-tables.json'), 'utf8')), X = JSON.parse(fs.readFileSync(path.join(d, 'item-tables.json'), 'utf8')); const M = require(f); return { R: M(T, X), T, X, G: { GIVE: M.GIVE, PAYS: M.PAYS, BOX: M.BOX } }; };
// ตัดก้อนในวงเล็บที่เริ่มตรง i ออกมา ข้ามวงเล็บที่อยู่ในข้อความ ยาวเกินไปถือว่าไม่ใช่กระเป๋า
function grab(js, i) { let d = 0, q = false; for (let k = i, e = Math.min(js.length, i + 120000); k < e; k++) { const c = js.charCodeAt(k); if (q) { if (c === 92) k++; else if (c === 34) q = false; } else if (c === 34) q = true; else if (c === 91 || c === 123) d++; else if (c === 93 || c === 125) { if (--d === 0) return js.slice(i, k + 1); } } return ''; }
const all = (js, key) => { const o = []; for (let i = js.indexOf(key); i >= 0 && o.length < 5; i = js.indexOf(key, i + 1)) { const s = grab(js, i + key.length - 1); if (s) o.push(s); } return o.join(SEP); }; // ชื่อช่องซ้ำกันได้หลายที่ในเซฟ เก็บทุกที่ไว้ให้ลายนิ้วบอกว่าอันไหน
// ห้าบรรทัด: สมุดของ  กระเป๋าผู้ฝึกตน  กระเป๋าโลกปัจจุบัน  สมุดเงิน  เซฟทั้งก้อน (เฉพาะครั้งที่ต้องอ่านยอดฝาก) เซฟเป็น JSON จึงไม่มีการขึ้นบรรทัดใหม่ข้างใน
const cut = (js, full) => { const i = js.indexOf(KEY); if (i < 0) return ''; const j = js.indexOf('"', i + KEY.length); return j < 0 || j - i > 60000 ? '!' : [js.slice(i + KEY.length, j), all(js, '"inv":['), all(js, '"bag":{'), mcut(js), full ? js : ''].join('\n'); };
// ลายนิ้วของกระเป๋า สูตรเดียวกับ ilFp ในเกม
const ok = q => typeof q === 'number' && q > 0 && q < 1e300, fp = m => { let t = 0, n = 0; for (const id in m) { n++; const s = id + ':' + m[id]; let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } t = (t + (h >>> 0)) % 4294967296; } return n + '.' + t.toString(36); };
const bagOf = v => { const o = Object.create(null); if (Array.isArray(v)) { for (const a of v) if (a && typeof a.id === 'string' && ok(a.q)) o[a.id] = (o[a.id] || 0) + a.q; } else if (v && typeof v === 'object') { for (const k of Object.keys(v)) if (ok(v[k])) o[k] = v[k]; } return o; };
const find = (s, want) => { if (want === '0.0') return {}; for (const x of s ? s.split(SEP) : []) { try { const b = bagOf(JSON.parse(x)); if (fp(b) === want) return b; } catch (e) { } } return null; };
// ยอดฝากนอกกระเป๋าทั้งหมดของเซฟหนึ่งก้อน
const stores = js => {
  let S; try { S = JSON.parse(js); } catch (e) { return null; } if (!S || typeof S !== 'object') return null; const c = {}, up = (k, q) => { q = Number(q); if (q > 0 && q < 1e300) c[k] = (c[k] || 0) + q; }, arr = (L, t, f) => { if (Array.isArray(L)) for (const a of L) if (a && typeof a.id === 'string' && (!f || f(a))) up(t + ':' + a.id, a.q === undefined ? 1 : a.q); }, F = S.ps && S.ps.fc, fr = S.mw && S.mw.fr;
  arr(S.hm && S.hm.box, 'hb'); if (F) { arr(F.sto, 'ps'); arr(F.hb, 'pl'); } if (fr && typeof fr === 'object') for (const k of Object.keys(fr)) up('fr:' + k, fr[k]); const hs = S.mw && S.mw.hs; if (hs && typeof hs === 'object') for (const k of Object.keys(hs)) up('hs:' + k.slice(k.indexOf('_') + 1), hs[k]); /* รอบ 383 รหัสย่อของหลัง_รหัสของ */ arr(S.ground, 'gr', a => a.mine); if (S.xfOut && typeof S.xfOut === 'object') arr(Object.values(S.xfOut), 'gr', a => a.k === 'claim'); /* มีคนขอเก็บอยู่ ยังไม่ถึงมือเขา */ for (const w of [S.wpn, S.arm].concat(S.acc && typeof S.acc === 'object' ? Object.values(S.acc) : [])) if (typeof w === 'string' && w) up('eq:' + w, 1);
  arr(S.garden, 'sd'); /* แปลงหนึ่งแปลงคือเมล็ดหนึ่งเมล็ด */ const tg = S.tg108 && S.tg108.cg; if (tg && typeof tg === 'object') for (const k of Object.keys(tg)) if (Array.isArray(tg[k])) up('tg:' + k, tg[k][0]); if (S.mw && typeof S.mw === 'object') for (const k of Object.keys(S.mw)) if (/^fp\d{1,3}$/.test(k) && S.mw[k] & 15) up('fp:' + (S.mw[k] & 15), 1); return c; // แปลงผัก: สี่บิตล่างคือชนิดผัก (farmSystem.js)
};
// อ่านสมุดหนึ่งก้อน คืน null เมื่อรูปผิด (ข้อความจากเครื่องผู้เล่นเชื่อไม่ได้)
function parse(s) {
  const m = HEAD.exec(s); if (!m) return null; const n = +m[3], L = []; let p = 0;
  if (m[6]) for (const e of m[6].split(';')) {
    const a = e.split(':'); if (a.length < 3 || a.length > 4 || L.length > 400) return null; const no = Number(a[0]), c = a[3] === undefined ? 1 : Number(a[3]);
    if (!Number.isInteger(no) || no <= p || no > n || !Number.isInteger(c) || c < 1 || c > 1e6 || !/^[a-z][a-z0-9]{1,7}(,[A-Za-z0-9_.@#+-]*)*$/.test(a[1]) || a[1].length > 230) return null; p = no;
    const d = {}; if (a[2] !== '-') for (const x of a[2].split('/')) { const w = cutAt(x); if (!w || !/^[A-Za-z0-9_.]{1,60}$/.test(w[0]) || !Number.isFinite(w[1]) || w[0] === '__proto__') return null; d[w[0]] = (d[w[0]] || 0) + w[1]; }
    L.push({ n: no, w: a[1], d, c });
  }
  return { ep: m[1], bld: m[2], n, f1: m[4], f2: m[5], L };
}
const inR = (v, r) => (v >= r[0] || near(v, r[0])) && (v <= r[1] || near(v, r[1]));
/* ตัดสินจำนวนของหนึ่งรายการ กติกาคืนตาราง ชื่อของ: จำนวน หรือ [น้อยสุด, มากสุด]  ชื่อ * หมายถึงของชนิดอื่นทั้งหมด  # คือจำนวนชิ้นที่ได้รวมทุกชนิด  ของที่ไม่อยู่ในตารางห้ามเปลี่ยน
   คืน '' เมื่อตรง ไม่อย่างนั้นคืนเหตุแบบเดียวกับสมุดเงิน: unk ไม่มีรหัสนี้ ext ไม่บอกที่มา par ค่าที่ส่งมาใช้คิดไม่ได้ amt จำนวนไม่ตรง */
function judge(R, e, x) {
  const p = e.w.split(','), k = p.shift(); if (k[0] === 'z') return k === 'zc' ? 'cut' : 'ext'; const r = own(R, k) ? R[k] : null; if (!r) return 'unk'; const o = r[2] || {};
  if (e.c > 1 && !o.agg) return 'par'; if (o.gm) return x.gm ? '' : 'gm'; if (o.st !== undefined && Number.isFinite(x.st) && !(+p[o.st] <= x.st)) return 'step'; /* อ้างขั้นพลังสูงกว่าจริง แบบเดียวกับสมุดเงิน (รอบ 290) */ let s; try { s = r[1](p, e.c, e.d, x); } catch (err) { return 'par'; } if (!s || typeof s !== 'object') return 'par';
  const G = {}; for (const id of Object.keys(s)) if (id !== '?') { const g = s[id], a = Array.isArray(g) ? g : [g, g]; if (a.length !== 2 || !a.every(v => typeof v === 'number' && !Number.isNaN(v))) return 'par'; G[id] = a; }
  let up = 0; for (const id of Object.keys(e.d)) { const g = own(G, id) ? G[id] : G['*']; if (!g || !inR(e.d[id], g)) return 'amt'; if (e.d[id] > 0) up += e.d[id]; } for (const id of Object.keys(G)) if (id !== '*' && id !== '#' && e.d[id] === undefined && !inR(0, G[id])) return 'amt';
  return G['#'] && !inR(up, G['#']) ? 'amt' : s['?'] ? 'half' : '';
}
const TAKE = new Set(['amt', 'unk', 'ext', 'par', 'gm', 'once', 'lim', 'day', 'gift', 'step', 'pay', 'src', 'fix', 'rate', 'luk']); // เหตุที่ผู้แก้ยอดแก้ได้ (รอบ 293) เหตุอื่นนับอย่างเดียว
const sum = (L, from) => { const t = {}; for (const e of L) if (!(e.n <= from)) MAP.add(t, e.d); return t; };
// ของร้านหยกที่มีเวลาหรือใช้ครั้งเดียว: [ฤทธิ์, จำนวนครั้งมากที่สุดต่อหนึ่งชิ้น] เผื่อจากที่ทำได้จริงในหนึ่งชั่วโมงราวสองเท่า (รอบ 294)
const BU = { csick: ['hb', 3000], cpick: ['mn', 600], cgrow: ['gr', 10] }, BUN = Object.fromEntries(Object.values(BU));
// ดวงของกล่องของขวัญ (รอบ 294) สูตรเดียวกับ hs jTier jWin ใน src/game/festival-system.js ตาราง JO JL มาจากไฟล์นั้น ข้อทดสอบเทียบสองฝั่งทุกครั้ง (server/test/t_jadesrv294.js)
const hsh = (...a) => { let h = 2166136261; for (const x of a) { const s = String(x) + '|'; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return h >>> 0; };
const luck = (F, u, d, n, w) => { const h = hsh('jd', u, d, n), t = h % F.JO[2] === 0 ? 2 : h % F.JO[1] === 1 ? 1 : h % F.JO[0] === 2 ? 0 : -1, L = t < 0 ? null : (F.JL[w] || [])[t]; return L ? L[hsh('ji', u, d, n) % L.length] : ''; };
class Items extends Money {
  constructor(srv, o) { super(srv, o); this.wait = []; this.gain = {}; this.short = []; this.once1 = []; this.part = 0; }
  // ต่อหนึ่งเซฟ: gain เงินที่ได้จากการขายที่ยังรอของหาย  short ของนอกกระเป๋าที่ขายเกินที่มี  once1 สิทธิ์ที่ใช้ได้เฉพาะในเซฟนี้ (PAYS)  part รายการของในเซฟนี้ไม่ครบ (ถูกรวมหรือขาด) ตัดสินว่าของไม่หายไม่ได้
  take(uid, s, st, m) { this.jbad = null; this.jn = 0; this.tamed = 0; this.gain = {}; this.short = []; this.once1 = []; this.part = 0; super.take(uid, s, st, m); }
  setup(db) { super.setup(db); if (!this.jade) this.jade = this.srv.S.jbook = new JadeBook(this, this.o.jade, luck); this.jade.setup(db); this.fx.skip = d => { let o = d; for (const id in d) if (this.jade.CON.has(id)) { if (o === d) o = Object.assign({}, d); delete o[id]; } return o; }; this.q.xo = db.prepare("SELECT k,d,c FROM lim WHERE uid=? AND k>='xo:' AND k<'xo;' AND c<0 AND c<>CAST(c AS INTEGER) AND d<?"); }
  get kind() { return 'MAP'; } get nm() { return 'สมุดของ'; } get idp() { return 'itm'; } get files() { return ['limit-lib.js', 'item-rules.js', 'item-tables.json', 'money-tables.json']; } get pal() { return this.srv.S.money || null; }
  spare(df, had) { const o = {}; for (const id in df) { const v = df[id] - (had[id] || 0) - 3; /* ของหายากที่ไม่เคยได้ ยกให้สามชิ้น */ if (v > 0) o[id] = v; } return o; }
  parse(s) { return parse(s); } judge(e, x) { return judge(this.R, e, x); } load() { return loadRules(this.o.rulesDir); } head(s) { return parse(s.split('\n')[0].split('~')[0]); } today() { return Math.floor((this.o.now() + TZ) / DAY); }
  wealth(o, up) { const t = Object.assign({}, bagOf(o.inv)), b = bagOf(o.mw && o.mw.bag); for (const k in b) t['m.' + k] = b[k]; if (up) for (const k of ['wpn', 'arm']) if (typeof o[k] === 'string' && o[k]) t[o[k]] = (t[o[k]] || 0) + 1; return t; } // up ของที่สวมอยู่ในเซฟที่กู้ เกมคืนเข้ากระเป๋าได้อีก 1 ชิ้น
  // ส่วนที่เกมมีเกิน (รอบ 293 settle.js) ของจากร้านหยก (log) ไม่แก้เอง เพราะเกี่ยวกับเงินจริง
  over(e, r) {
    const p = e.w.split(','), k = p.shift(), R = own(this.R, k) ? this.R[k] : null; if (!TAKE.has(r) || (R && R[2] && R[2].log) || this.jn === e.n) return null; /* jn ใบของขวัญที่เกินเฉพาะของใช้ร้านหยก ของอย่างอื่นในใบเดียวกันถูกกติกาแล้ว (รอบ 314) */ const all = MAP.pos(e.d); if (r !== 'amt') return e.lim > 0 ? MAP.part(all, 1 - e.lim) : all; let s; try { s = R[1](p, e.c, e.d); } catch (x) { return all; } if (!s || typeof s !== 'object') return all;
    const G = {}, o = {}; for (const id of Object.keys(s)) if (id !== '?') G[id] = Array.isArray(s[id]) ? s[id] : [s[id], s[id]]; for (const id of Object.keys(e.d)) { const g = own(G, id) ? G[id] : G['*'], v = g ? e.d[id] - g[1] : e.d[id]; if (v > 1e-6) o[id] = v; } for (const id of Object.keys(G)) if (id !== '*' && id !== '#' && e.d[id] === undefined && G[id][1] < 0) o[id] = -G[id][1]; // ของที่ต้องเสียแต่ไม่เสีย
    if (G['#']) { let q = Object.keys(all).reduce((a, id) => a + all[id] - Math.max(0, o[id] || 0), 0) - G['#'][1]; for (const id of Object.keys(all).sort((a, b) => all[b] - all[a])) { const n = Math.min(all[id] - (o[id] || 0), Math.ceil(q - 1e-6)); if (n > 0) { o[id] = (o[id] || 0) + n; q -= n; } } } return o;
  }
  // กระเป๋าสองโลกแก้คนละคำสั่ง เพราะเกมจดเป็นคนละรายการ: โลกผู้ฝึกตนก่อน แล้วโลกปัจจุบัน (ชื่อขึ้นต้น m.)
  cutFix(d) { const a = {}, b = {}; for (const id in d) (id.startsWith('m.') ? b : a)[id] = d[id]; return MAP.some(a) ? [a, MAP.some(b) ? b : null] : [b, null]; }
  giftSum(L) { const t = {}; for (const v of L) { for (const id of Object.keys(v.it || {})) t[id] = (t[id] || 0) + (+v.it[id] || 0); for (const f of ['enh', 'ins']) for (const id of Object.keys(v[f] || {})) t[id] = (t[id] || 0) + 1; } return t; } giftOver(d, t) { for (const id in d) if (d[id] > (own(t, id) ? t[id] : 0) + 1e-6) return true; return false; }
  // ยอดฝากกับเลขสมุดเงินที่อ่านแล้ว อยู่ในช่อง op ของแถวยอด: c ยอดต่อช่อง ($ จ่ายเงินแล้วรอของ ~ ได้เงินแล้วรอของหาย)  me เลขล่าสุดของสมุดเงินต่อรอบเปิดเกม  m เริ่มจับคู่กับเงินได้แล้ว  s วันที่อ่านยอดฝากจากเซฟจริงล่าสุด (0 = ยังไม่รู้ ยังไม่ตัดสิน)  f รอบเปิดเกมที่กระเป๋าในเซฟไม่ตรงกับสมุด (นับและจดรอบละครั้ง)
  //   o ส่วนของยอดฝากที่เกินจากที่ฝากผ่านกระเป๋า (ฟ้องแล้ว) ไม่นับเป็นของที่ฝาก ถอนเมื่อไรจึงถูกจับ (รอบ 298)  v รุ่นของช่องฝาก
  xOf(S) { return S.x || (S.x = { c: {}, me: {}, m: 0, s: 0, f: '', o: {}, v: XV }); } pack(S) { return this.xOf(S); } unpack(S) { if (S.op && S.op.c && S.op.me) { S.x = S.op; if (S.x.v !== XV) { S.x.v = XV; S.x.s = 0; } if (!S.x.o) S.x.o = {}; } S.op = {}; return this.xOf(S); }
  tam(uid, S, B, m, now) { this.tamed = 1; const X = this.xOf(S); if (X.f === B.ep) return; X.f = B.ep; this.mark(m, 'fp'); this.mark(m, 'bad'); this.row(uid, S, B.ep, B.n, 'bag', {}, 1, 'fp', now); }
  cut(js, uid) { let full = false; if (uid !== undefined && this.on && this.Q.length < 60) { const S = this.get(uid); full = !S || this.xOf(S).s !== this.today(); } return cut(js, full); }
  // กระเป๋าจริงของก้อนปัจจุบันมาจากเซฟก้อนเดียวกัน หาไม่เจอแปลว่าสมุดกับกระเป๋าในเซฟไม่ตรงกัน  ก้อนของสมุดเงินจับคู่ตามลำดับ (เริ่มพร้อมกันทุกครั้งที่เปิดเกม)
  blocks(s) {
    const a = s.split('\n'), P = a[0].split('~').slice(0, 4).map(parse); if (!P[0] || a.length !== 5) return P; const b = find(a[1], P[0].f1), w = find(a[2], P[0].f2), M = a[3] ? a[3].split('~').slice(0, 4).map(mparse) : [];
    if (b && w) { P[0].b = Object.assign({}, b); for (const k in w) P[0].b['m.' + k] = w[k]; } P.forEach((B, i) => { if (B) B.mb = M[i] || null; }); P[0].js = a[4]; P[0].mon = !!M[0]; return P;
  }
  // รายการเงินใหม่ในเซฟนี้กลายเป็นยอดรอจับคู่ ต้องทำก่อนตัดสินรายการของ
  paid(S, M, skip) {
    const X = this.xOf(S), n0 = X.me[M.ep], G = this.G, of = (T, k, p) => (own(T, k) ? T[k](p) : ''), up = (k, q) => { const v = (X.c[k] || 0) + q; if (v > 1e-6) X.c[k] = v; else delete X.c[k]; }; if (!(X.m && !skip) && M.L.some(e => n0 === undefined || e.n > n0)) X.s = 0; /* มีรายการเงินที่ไม่ได้จับคู่ ยอดฝากที่เกี่ยวกับเงินจึงไม่แน่ อ่านใหม่จากเซฟ */ if (X.m && !skip) for (const e of M.L) {
      if (n0 !== undefined && e.n <= n0) continue; const p = e.w.split(','), k = p[0], a = p.slice(1); if (k === 'zc') { X.m = 0; X.s = 0; break; } if (k === 'rf') { const h = Object.keys(X.c).reverse().find(q => q.startsWith('$' + p[1] + ',') || q === '$' + p[1]); if (h && --X.c[h] <= 0) delete X.c[h]; continue; } // คืนเงินแล้ว จึงไม่มีสิทธิ์ได้ของ
      const o = (own(this.R, k) && this.R[k][2]) || {}, y0 = of(G.PAYS, k, a), y = y0 || (o.pay ? e.w : ''), g = of(G.GIVE, k, a) || (o.sold === 1 ? e.w : ''), b = of(G.BOX, k, a); if (y) up('$' + y, e.c); if (y0) this.once1.push('$' + y0);
      if (g) { const h = '~' + g, z = this.gain[h] || (this.gain[h] = { c: 0, d: VEC.zero(), k }); up(h, e.c); z.c += e.c; VEC.add(z.d, VEC.pos(e.d)); } if (b && b[1]) { const h = X.c[b[0]] || 0, q = -b[1]; if (q > 0 && X.s && h + 1e-6 < q) this.short.push([e, k, (q - h) / q]); up(b[0], b[1]); }
    }
    X.me[M.ep] = Math.max(n0 || 0, M.n); const E = Object.keys(X.me); if (E.length > 6) delete X.me[E[0]];
  }
  block(uid, S, B, x, m, now, past) {
    this.jade.step = x.st; this.jn = 0; this.jbad = x.gm ? null : this.jade.feed(uid, B, now); /* ก่อนทุกทางออก รอบที่เซฟมาไม่ถึงจึงไม่ตกหล่น (รอบ 314) */ const seen = this.epOf(uid, S, B.ep), late = past && (!S || S.ep !== B.ep); if (S && B.mb) { this.paid(S, B.mb, late); B.mb = null; } const tam = !past && !B.b; if (seen && B.n <= seen.n) { if (tam && S && S.ep === B.ep && B.n === seen.n) this.tam(uid, S, B, m, now); return S; } if (past && !S) return S; // ไม่มีรายการใหม่ก็ต้องดูว่ากระเป๋าในเซฟยังตรงกับสมุด
    if (late) { const k = uid + ' ' + B.ep, L = this.lateK || (this.lateK = new Set()); if (!L.has(k)) { if (L.size > 5000) L.clear(); L.add(k); { const K9 = this.srv && this.srv.S && this.srv.S.market; if (K9) for (const e of B.L) if (/^mk[pg],/.test(e.w) && this.judge(e, x) === '') try { K9.led(uid, e.w, '', B.ep, e.n); } catch (x9) { K9.oops(x9); } } /* รอบ 407: รอบเก่าที่มาช้า ของออกจากกระเป๋าไปแล้วจริง ต้องขึ้นขายหรือได้คืน */ if (!seen) { this.mark(m, 'late'); this.xOf(S).s = 0; /* การฝากถอนในรอบนั้นไม่ได้ลงบัญชี อ่านยอดฝากใหม่ */ } } return S; } // รอบเก่าที่ไม่ใช่รอบล่าสุด ผลของมันอยู่ในกระเป๋าตั้งต้นของรอบถัดมาแล้ว
    if (!B.b) { const t = seen ? MAP.copy(seen.o) : S ? MAP.copy(S.b) : {}; MAP.add(t, sum(B.L, seen ? seen.n : 0)); B.b = t; } // เดินบัญชีต่อจากสมุด แล้วจดไว้ (tam)
    if (B.L.some(e => e.w.startsWith('zc') && !(seen && e.n <= seen.n))) for (const b of Object.keys(BUN)) this.q.setLim.run(uid, 'bu.' + b, 0, Math.max(BUN[b], (this.q.limK.get(uid, 'bu.' + b) || { c: 0 }).c)); // รายการที่ถูกรวมตอนเน็ตหลุดนานบอกไม่ได้ว่ามีการใช้ของร้านหยกอยู่ในนั้นไหม ถือว่ามี (รอบ 294)
    if (!B.op) B.op = MAP.diff(B.b, sum(B.L, 0)); if (!seen && (!S || S.ep !== B.ep)) this.db.prepare('DELETE FROM eps WHERE uid=? AND t<(SELECT MIN(t) FROM (SELECT t FROM eps WHERE uid=? ORDER BY t DESC LIMIT 5))').run(uid, uid);
    { let q = seen ? seen.n : 0; for (const e of B.L) if (e.n > q) { if (e.n !== q + 1 || e.w.startsWith('zc')) this.part = 1; q = e.n; } if (q < B.n) this.part = 1; } const odd = () => (m.get('fork') || 0) + (m.get('open') || 0) + (m.get('opn-') || 0), k0 = odd(); this.cur = B; S = super.block(uid, S, B, x, m, now, past); this.cur = null; if (S) { S.op = {}; if (odd() !== k0) { const X = this.xOf(S); X.s = 0; X.m = 0; } if (tam) this.tam(uid, S, B, m, now); } return S; // เซฟคนละสาย ยอดฝากที่จำไว้ใช้ต่อไม่ได้ อ่านใหม่จากเซฟถัดไป
  }
  // ตรวจต่อจากจำนวนที่ถูกแล้ว: จำนวนครั้ง (ของเดิมในสมุดเงิน) ต่อวันตามนาฬิกาเซิร์ฟเวอร์ จ่ายเงินแล้วหรือยัง ถอนเกินฝากไหม ซื้อจริงไหม อีกฝ่ายส่งจริงไหม
  limit(uid, k, e, now, S) {
    const X = this.xOf(S), o = (this.R[k] && this.R[k][2]) || {}, p = e.w.split(',').slice(1); if (this.cur && this.cur.mb) { this.paid(S, this.cur.mb, 0); this.cur.mb = null; } let r = super.limit(uid, k, e, now, S); const jb = (this.jbad && this.jbad[e.n]) || ''; /* ของใช้ร้านหยกที่ไม่มีที่มา (jade-book.js) */
    if (BU[p[0]] && k === 'puse' && !r && !jb) { const [b, n] = BU[p[0]]; this.q.setLim.run(uid, 'bu.' + b, 0, Math.min(1e6, Math.max(0, (this.q.limK.get(uid, 'bu.' + b) || { c: 0 }).c) + n * e.c)); } // รอบ 294: ใช้ของร้านหยกหนึ่งชิ้น ได้สิทธิ์เก็บหรือขุดสองเท่าไม่เกินจำนวนครั้งนี้
    if (o.bu && !r) { const h = 'bu.' + o.bu; let c = (this.q.limK.get(uid, h) || { c: 0 }).c - e.c; if (c < 0) { if (this.fresh1(uid)) c = BUN[o.bu]; else { r = 'lim'; c = 0; } } this.q.setLim.run(uid, h, 0, c); } // ยังไม่รู้ว่าก่อนหน้านี้ใช้ของไปแล้วหรือไม่ (สมุดเพิ่งเปิด เซฟคนละสาย) ถือว่าใช้ไปแล้วหนึ่งชิ้น ไม่ฟ้องเท็จ
    if (o.lk && !r && luck(this.T.FEST, uid, p[1], p[3], p[4]) !== p[2]) r = 'luk'; // รอบ 294: กล่องนั้นไม่ได้ของชิ้นนี้
    if (o.pay) { const h = '$' + e.w; if (X.c[h] > 0) { if ((X.c[h] -= e.c) <= 0) delete X.c[h]; } else if (X.m) r = r || 'pay'; } if (o.sold) { const h = '~' + (o.sold === 1 ? e.w : o.sold(p)); if (X.c[h] > 0 && (X.c[h] -= e.c) <= 0) delete X.c[h]; }
    if (o.take) for (const [key, q] of o.take(p, e.d)) { const h = X.c[key] || 0; if (h + 1e-6 < q && X.s && !o.soft) r = r || 'src'; if (h - q > 1e-6) X.c[key] = h - q; else delete X.c[key]; } if (o.put) for (const [key, q] of o.put(p, e.d)) if (q > 0) X.c[key] = (X.c[key] || 0) + q;
    if (o.log === 1 && !r) { let v = null; try { v = this.srv.store.leaf(['premlog', uid, p[0], 'i']); } catch (x) { } if (v !== p[1]) r = 'buy'; } if (o.log === 2 && !r && k !== 'pfix') { let v = null; try { v = this.srv.store.leaf(['premlog', uid]); } catch (x) { } if (v === null) r = 'buy'; } // pfix ตัดสินที่ jade-book.js
    if (o.bz && !r) { try { r = this.srv.S.biz ? this.srv.S.biz.gave(uid, p[0], p[1], +p[2], S.ep + ':' + e.n) : 'src'; } catch (x) { r = 'src'; } } // รอบ 384: ของจากร้านของผู้เล่น ต้องมีใบที่จ่ายเงินแล้ว (biz.js)
    if (o.xf && !r) { const id = Object.keys(e.d)[0]; r = this.xfer(uid, o.xf, p[0], p[1], id, Math.abs(e.d[id]), now); } if (!r && jb === 'gift') this.jn = e.n; return r || jb;
  }
  // ส่งของระหว่างผู้เล่น ช่อง xo: ของผู้ส่ง บวก = ส่งแล้วรอผู้รับ ลบ = ผู้รับได้แล้ว มีเศษครึ่ง = คืนผู้ส่งแล้ว (จำนวนของเป็นจำนวนเต็มเสมอ) ลบและมีเศษ = ได้ทั้งสองฝั่ง ต้องมีรายการหักคืนตามมา ข้ามวันแล้วยังไม่มีจึงฟ้อง
  xfer(uid, dir, did, other, id, q, now) {
    const key = 'xo:' + did + ':' + id, set = (d, c) => this.q.setLim.run(uid, key, d, c); if (dir === 'out') { set(this.today(), q); return ''; }
    if (dir === 'in') { const r = this.pairOf(other, did, id, q, now); if (r === 'dup' && this.fresh1(uid)) return ''; /* เซฟของผู้รับย้อนไปก่อนได้ของ ผู้ส่งส่งซ้ำให้ */ if (r !== 'wait') return r; if (this.wait.length < 2000) this.wait.push({ uid, from: other, did, id, q, t: now }); return ''; }
    const r = this.q.limK.get(uid, key), h = r ? Math.floor(Math.abs(r.c)) : 0; if (dir === 'cn') { if (r && r.c % 1 && q === h) set(r.d, r.c < 0 ? -h : h); return ''; } if (!r || r.c % 1) return this.fresh1(uid) ? '' : 'src'; if (q !== h) return 'amt'; set(r.d, r.c + (r.c < 0 ? -.5 : .5)); return '';
  }
  // ของใช้ร้านหยก (รอบ 314) ไม่เข้าห้องรอของสมุดหลักฐาน จำนวนของมันตัดสินจากใบที่มา ไม่ใช่จากตารางกติกา
  bill(uid, S, B, w, key, r, ov, now) { super.bill(uid, S, B, w, key, r, this.fx.skip(ov), now); }
  // เลขคำสั่งขึ้นต้น j เป็นของผู้แก้ยอดเล่มนั้น   ลงสมุดล้มทั้งชุด ยอดในหน่วยความจำของเล่มนั้นกลับไปเท่าในไฟล์ด้วย
  ackBy(id) { return id && id[0] === 'j' ? this.jade.fx : this.fx; } work(b, n) { const r = super.work(b, n); if (r < 0) this.jade.drop(); return r; } truth(uid, js, o) { const r = super.truth(uid, js, o); this.jade.real(uid, o); return r; }
  gift(uid, g, v) { super.gift(uid, g, v); this.jade.gift(uid, 'i_' + g, v); } onWrite(ops) { for (const op of ops) if (op.p[0] === 'giftall' && op.p.length === 2 && op.v !== null) this.jade.gift('*', 'a_' + op.p[1], op.v); super.onWrite(ops); }
  fixAt(uid, x) { super.fixAt(uid, x); try { this.jade.fixed(uid, JSON.parse(x.js)); } catch (e) { } } guards(G) { super.guards(G); this.jade.guards(G); } warn() { return super.warn().concat(this.jade.warn()); }
  fresh1(uid) { const S = this.get(uid); return !S || !S.x || !S.x.s; }
  pairOf(from, did, id, q, now) {
    const key = 'xo:' + did + ':' + id, r = this.q.limK.get(from, key); if (r && r.c < 0) return 'dup'; if (r) { if (Math.floor(r.c) !== q) return 'amt'; this.q.setLim.run(from, key, r.d, -r.c); return ''; }
    const F = this.get(from), g = 'gr:' + id; if (F && F.x && F.x.s && (F.x.c[g] || 0) + 1e-6 >= q) { if (F.x.c[g] - q > 1e-6) F.x.c[g] -= q; else delete F.x.c[g]; this.keep(from, F, now); return ''; } return 'wait'; // ผู้รับเก็บของที่อีกฝ่ายทิ้งไว้บนพื้น
  }
  // ผู้รับเซฟก่อนผู้ส่งได้ รอเซฟของผู้ส่ง 10 นาที ผู้ส่งยังไม่ได้เซฟเลยตั้งแต่นั้น (เน็ตเขาหลุดหลังส่ง) รอต่อได้ไม่เกิน 1 วัน  ผู้ส่งที่ยังไม่มีสมุดเพราะเปิดเกมรุ่นเก่าค้างอยู่ ตัดสินไม่ได้
  sentT(uid) { try { const v = this.srv.store.leaf(['saves', uid, 't']); return typeof v === 'number' ? v : 0; } catch (e) { return 0; } }
  late10(w, now) { if (now - w.t < 600000) return 'wait'; const t = this.sentT(w.from), F = this.get(w.from); if (t && t < w.t + 30000 && now - w.t < DAY) return 'wait'; return (F ? !(F.x && F.x.s) : t > w.t - 600000) ? '' : 'pair'; }
  tick() {
    super.tick(); const now = this.o.now(); if (this.on) this.jade.tick(now); if (!this.on || !this.wait.length || now - (this.wT || 0) < 15000) return; this.wT = now; const K = [], mk = new Map();
    try {
      this.db.exec('BEGIN IMMEDIATE'); for (const w of this.wait) { let r = this.pairOf(w.from, w.did, w.id, w.q, now); if (r === 'wait') r = this.late10(w, now); if (r === 'wait') { K.push(w); continue; } if (!r) continue; const S = this.get(w.uid); this.mark(mk, 'bad'); this.mark(mk, 'r:xfin:' + r); if (S) { this.row(w.uid, S, S.ep, S.n, 'xfin,' + w.did, {}, 1, r, now); this.keep(w.uid, S, now); } }
      for (const [k, v] of mk) this.q.cnt.run(k, v); this.db.exec('COMMIT'); for (const [k, v] of mk) this.by.set(k, (this.by.get(k) || 0) + v); this.wait = K;
    } catch (e) { try { this.db.exec('ROLLBACK'); } catch (x) { } this.st.clear(); if (!held(e)) this.err++; }
  }
  // ปิดท้ายทุกเซฟ: เงินที่ได้จากการขายแต่ไม่มีของหาย  ยอดฝากในเซฟจริงมากกว่าที่ฝากผ่านกระเป๋า
  last(uid, S, P0, m, now) {
    if (!this.tamed && !this.isGm(uid)) this.jade.close(uid, S, now, k => this.mark(m, k)); // กระเป๋าในเซฟไม่ตรงกับสมุด (tam) ให้ truth.js ดูจากเซฟทั้งก้อน
    const X = this.xOf(S), bad = (k, r, w, c) => { this.mark(m, 'bad'); this.mark(m, 'r:' + k + ':' + r); this.row(uid, S, S.ep, S.n, w.slice(0, 220), {}, c, r, now); }; if (P0.mb) { this.paid(S, P0.mb, 0); P0.mb = null; }
    const back = (key, d, w) => { if (VEC.some(d) && !this.isGm(uid)) this.crossT.push([uid, key, d, now, w, P0.bld, S.ep, S.first]); }; for (const [e, k, f] of this.short) { bad(k, 'src', e.w, 1); back(k + ':src', VEC.part(VEC.pos(e.d), f), e.w); } this.short = []; for (const k of this.once1) delete X.c[k];
    for (const k of Object.keys(X.c)) if (k[0] === '~') { const w = k.slice(1), g = this.gain[k]; if (X.m && !this.part) { bad(w.split(',')[0], 'sold', w, X.c[k]); if (g) back(g.k + ':sold', VEC.part(g.d, Math.min(1, X.c[k] / g.c)), g.k); } delete X.c[k]; } const H = Object.keys(X.c).filter(k => k[0] === '$'); if (H.length > 80) H.slice(0, H.length - 60).forEach(k => delete X.c[k]); X.m = P0.mon ? 1 : 0;
    if (!P0.js) return; const c = stores(P0.js); P0.js = ''; if (!c) return; for (const r of this.q.xo.all(uid, this.today() - 1)) { bad('xfbk', 'dup', 'xfbk,' + r.k.slice(3).replace(':', ','), 1); this.q.setLim.run(uid, r.k, r.d, Math.ceil(r.c)); } const had = X.c, ex = X.o || {}, over = X.s ? Object.keys(c).filter(k => c[k] > (had[k] || 0) + (ex[k] || 0) + 1e-6) : [], O = {}; if (X.s) for (const k of Object.keys(c)) { const z = c[k] - (had[k] || 0); if (z > 1e-6 && (ex[k] || over.includes(k))) O[k] = z; } if (over.length) bad(over[0].slice(0, 2), 'box', 'box,' + over.slice(0, 6).map(k => k.replace(':', '.')).join(','), over.length);
    for (const k of Object.keys(X.c)) if (STO.test(k)) delete X.c[k]; for (const k of Object.keys(c)) { const v = c[k] - (O[k] || 0); if (v > 1e-6) X.c[k] = v; } X.o = O; X.s = this.today();
  }
  ruleTest() {
    const R = this.R; if (!R || !this.X || !this.T || Object.keys(R).length < 100 || Object.keys(this.T.I || {}).length < 500 || Object.keys(this.X.SL || {}).length < 100) return 'กติกาหรือตารางไม่ครบ'; const v = (w, d, r, c) => judge(R, { n: 1, w, d, c: c || 1 }, { st: 50, gm: false }) === r;
    return v('shop,pill_hp,3', { pill_hp: 3 }, '') && v('shop,pill_hp,3', { pill_hp: 4 }, 'amt') && v('shop,pill_hp,3', { pill_hp: 3, talis: 1 }, 'amt') && v('shop,pill_hp,3', {}, 'amt') && v('sell,pill_hp,2', { pill_hp: -2 }, '') && v('sell,pill_hp,2', { pill_hp: -1 }, 'amt') && v('use,pill_hp,1', { pill_hp: -3 }, '', 3) && v('zz', { pill_hp: 1 }, 'ext') && v('nope', { pill_hp: 1 }, 'unk') && v('gm', { pill_hp: 1 }, 'gm') ? '' : 'คิดเลขผิด';
  }
  status() { const s = super.status(); s.fp = this.by.get('fp') || 0; s.wait = this.wait.length; s.jade = this.jade.status(); return s; }
}
function start(srv, o) { const m = new Items(srv, o); srv.S.items = m; m.start(); return m; }
module.exports = { Items, start, parse, judge, cut, fp, stores, loadRules, luck };
