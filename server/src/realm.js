'use strict';
// สมุดขั้นพลังและแต้มฝึกฝนฝั่งเซิร์ฟเวอร์ (รอบ 286 กฎเหล็กข้อ 21 เรื่องการทะลวงขั้น) รอบนี้คิดคู่ไปเงียบๆ: ไม่แก้เซฟ ไม่ปฏิเสธอะไร ไม่ส่งอะไรถึงผู้เล่น
// ใช้กลไกของสมุดเงินทุกอย่าง (money.js: ลงบัญชีเป็นชุด สมุดแก้และลบไม่ได้ เธรดแยก ตัวกันตัวซ่อม 7 ตัว ไล่เซฟบนดิสก์) ยอดคือ [ขั้นพลัง, แต้มฝึกฝน] (RLM ใน money-sum.js)
//   เกมจดไว้ในเซฟ S.led286 (src/game/realm-ledger.js) กติกาอยู่ที่ rules/realm-rules.js กับ rules/realm-tables.json เซิร์ฟเวอร์คิดเองทุกรายการ
//   ตรวจ: ยอดตรงสูตร  ขั้นที่อ้างตรงกับขั้นตอนนั้น  แต้มพอก่อนทะลวงขั้น ไม่ติดลบ  รายวันและครั้งเดียวไม่เกิน  ขั้นและแต้มในเซฟเท่ากับสมุด
//   เวลา: วินาทีที่นั่งสมาธิและที่ใช้รับทัณฑ์สายฟ้าไม่เกินเวลาจริง สมาธิตอนไม่อยู่ไม่เกินเวลาที่หายไป โบนัสสมาชิกมีแต้มที่ได้จริงรองรับ
// ห้ามเขียนชื่อหรือรหัสผู้เล่นออกหน้าสถานะ ห้ามเขียนตัวเลขที่ใช้จับโกงจริงลงไฟล์นี้ (คลังเปิดสาธารณะ)
const fs = require('fs'), path = require('path'), { Money } = require('./money'), { RLM, near } = require('./money-sum');
const KEY = '"led286":"', RDIR = path.join(__dirname, '..', 'rules'), DAY = 86400000, TZ = 25200000;
const HEAD = /^1\|([a-z0-9]{6,16})\|(\d{0,16})\|([^|~]{3,60})\|(\d{1,12})\|([^|~]{3,60})\|([^|~]*)\|([^|~]*)$/, CODE = /^[a-z][a-z0-9]{1,7}(,[A-Za-z0-9_.@#+-]*)*$/;
const loadRules = dir => { const d = dir || RDIR, f = path.join(d, 'realm-rules.js'); delete require.cache[require.resolve(f)]; const T = JSON.parse(fs.readFileSync(path.join(d, 'realm-tables.json'), 'utf8')); return { R: require(f)(T), T }; };
// ค่าขั้นและแต้มของเซฟก้อนเดียวกัน อ่านจากสองช่องแรกที่ชื่อตรง (ช่องระดับบนของเซฟอยู่ก่อนกลุ่มข้อมูลข้างในเสมอ) อ่านไม่ได้ = ไม่เทียบ
const seen = js => { const h = js.slice(0, 6000), a = /"step":(\d{1,3})[,}]/.exec(h), b = /"exp":(\d+(?:\.\d+)?(?:e[+-]?\d+)?)[,}]/.exec(h); return a && b ? a[1] + ',' + b[1] : ''; };
// สองบรรทัด: สมุด  ขั้นและแต้มจริงในเซฟ
const cut = js => { const i = js.indexOf(KEY); if (i < 0) return ''; const j = js.indexOf('"', i + KEY.length); return j < 0 || j - i > 60000 ? '!' : js.slice(i + KEY.length, j) + '\n' + seen(js); };
const two = s => { const a = s.split(',').map(x => (x === '' ? NaN : Number(x))); return a.length === 2 && a.every(v => Number.isFinite(v) && v >= 0) && Number.isInteger(a[0]) ? [a[0], a[1], a[1]] : null; };
// อ่านก้อนเดียว คืน null เมื่อรูปผิด (ข้อความจากเครื่องผู้เล่นเชื่อไม่ได้) L รายการที่มีเลขลำดับ P ส่วนที่เกมยังพักรวมอยู่
function parse(s) {
  const m = HEAD.exec(s); if (!m) return null; const op = two(m[3]), b = two(m[5]), n = +m[4]; if (!op || !b) return null;
  const one = (a, no) => { const c = a[2] === undefined ? 1 : Number(a[2]), d = (a[1] || '').split(',').map(x => (x === '' ? NaN : Number(x))); return a.length < 2 || a.length > 3 || d.length !== 2 || !d.every(Number.isFinite) || !Number.isInteger(c) || c < 1 || c > 1e6 || !CODE.test(a[0]) || a[0].length > 130 ? null : { n: no, w: a[0], d, c }; };
  const L = [], P = []; let p = 0;
  if (m[6]) for (const e of m[6].split(';')) { const a = e.split(':'), no = Number(a.shift()), x = one(a, no); if (!x || !Number.isInteger(no) || no <= p || no > n || L.length > 400) return null; p = no; L.push(x); }
  if (m[7]) for (const e of m[7].split(';')) { const x = one(e.split(':'), 0); if (!x || P.length > 100) return null; P.push(x); }
  return { ep: m[1], bld: m[2], op, n, b, L, P };
}
const TAKE = new Set(['amt', 'unk', 'ext', 'par', 'gm', 'once', 'lim', 'day', 'gift', 'step', 'need', 'neg', 'fix', 'src', 'time']); // เหตุที่ผู้แก้ยอดแก้ได้ (รอบ 296) ค่าในเซฟไม่ตรงสมุดกับเวลาของทัณฑ์สายฟ้า นับอย่างเดียว
const inR = (v, r, w) => (v >= r[0] - w || near(v, r[0])) && (v <= r[1] + w || near(v, r[1]));
/* ตัดสินหนึ่งรายการ t = [ขั้น, แต้ม] ก่อนรายการนี้ คืน '' เมื่อตรงกติกา ไม่อย่างนั้นคืนเหตุ: unk ไม่มีรหัสนี้ ext เปลี่ยนโดยไม่บอกที่มา par ค่าที่ส่งมาใช้คิดไม่ได้ amt ยอดไม่ตรง step ขั้นไม่ตรง need แต้มไม่พอ neg ติดลบ */
function judge(R, T, e, x, t) {
  const p = e.w.split(','), k = p.shift(); if (k[0] === 'z' && k !== 'zf') return k === 'zc' ? 'cut' : 'ext'; const r = Object.prototype.hasOwnProperty.call(R, k) ? R[k] : null; if (!r) return 'unk'; const o = r[2] || {};
  if (e.c > 1 && !o.agg) return 'par'; if (o.gm) return x.gm ? '' : 'gm'; let s; try { s = r[1](p, e.c, t); } catch (err) { return 'par'; } if (!s) return 'par';
  const w = (Math.abs(t[1]) + Math.abs(e.d[1])) * 4e-16 * (e.c + 1); // เศษทศนิยมจากการบวกทีละครั้งเข้ากับยอดใหญ่
  for (let i = 0; i < 2; i++) { const g = s[i ? 'E' : 'S']; if (g && !g.every(Number.isFinite)) return 'par'; if (g ? !inR(e.d[i], g, i ? w : 0) : e.d[i] !== 0) return 'amt'; }
  if (o.fr !== undefined && Number(p[o.fr]) !== t[0]) return 'step'; if (o.st !== undefined && !(Number(p[o.st]) <= t[0])) return 'step';
  if (o.need !== undefined && !(t[1] + w + 1e-6 >= T.N[Number(p[o.need])])) return 'need'; return t[1] + e.d[1] < -1e-6 - w ? 'neg' : '';
}
class Realm extends Money {
  constructor(srv, o) { super(srv, o); this.seenN = new Map(); }
  // ส่วนที่เกมมีเกิน (รอบ 296 settle.js): รายการที่ขั้นขึ้น ขั้นกับแต้มมาคู่กันเสมอ (ขึ้นขั้นแล้วแต้มลด) ไม่ถูกกติกาจึงถอนทั้งรายการ ได้แต้มที่จ่ายคืน  รายการที่ได้แต้มอย่างเดียว ยอดเกินคิดเฉพาะส่วนที่เกิน เหตุอื่นคิดทั้งหมด  เกินเวลาจริงคิดเฉพาะส่วนของเวลาที่เกิน (e.lim สัดส่วนที่ได้จริง)
  over(e, r, t) {
    if (!TAKE.has(r)) return null; const [s, x] = e.d; if (s > 0) return [s, x, 0]; if (!(x > 0)) return null; if (r === 'time') return [0, x * (1 - (e.lim || 0)), 0]; if (r !== 'amt') return [0, x, 0]; let g; try { g = this.R[e.w.split(',')[0]][1](e.w.split(',').slice(1), e.c, t); } catch (err) { return [0, x, 0]; } return [0, Math.max(0, x - (g && g.E ? Math.max(0, g.E[1]) : 0)), 0];
  }
  get kind() { return 'RLM'; } get nm() { return 'สมุดขั้นพลัง'; } get idp() { return 'rlm'; }
  cut(js) { return cut(js); } parse(s) { return parse(s); } judge(e, x, t) { return judge(this.R, this.T, e, x, t); } load() { return loadRules(this.o.rulesDir); } head(s) { return parse(s.split('\n')[0].split('~')[0]); }
  wealth(o) { const s = Number(o.step), e = Number(o.exp), x = Number.isFinite(e) && e > 0 ? e : 0; return [Number.isInteger(s) && s > 0 ? s : 0, x, x]; } // เซฟที่ผู้ดูแลกู้ให้ (รอบ 289 กลไกอยู่ที่ money.js)
  giftSum(L) { return Math.max(0, ...L.map(v => +v.step || 0)); } giftOver(d, t) { return d[0] > t || d[1] !== 0; }
  blocks(s) { const a = s.split('\n'), P = a[0].split('~').slice(0, 4).map(parse); if (P[0]) { const v = (a[1] || '').split(','); P[0].v = v.length === 2 ? v.map(Number) : null; } return P; }
  // ส่วนที่พักรวมอยู่เปลี่ยนทุกวินาทีตอนนั่งสมาธิ แต่ยังไม่มีเลขลำดับ จึงไม่ต้องลงบัญชีทุกเซฟ ลงเมื่อมีรายการใหม่ หรือครบหนึ่งนาที (เทียบค่าในเซฟ)
  push(uid, s, st) { const h = /^1\|([a-z0-9]+)\|\d*\|[^|~]*\|(\d+)\|/.exec(s), now = this.o.now(); if (h) { const k = h[1] + '.' + h[2], o = this.seenN.get(uid); if (o && o[0] === k && now - o[1] < 60000) return; if (this.seenN.size > 3000) this.seenN.clear(); this.seenN.set(uid, [k, now]); } super.push(uid, s, st); }
  get(uid) { const S = super.get(uid); if (S && S.t === undefined) { const r = this.q.bal.get(uid); S.t = r ? r.t : 0; } return S; }
  // ตัวเลขที่จำต่อรอบเปิดเกม (ตาราง lim เก็บ 40 วัน) เริ่มบริการใหม่แล้วนับต่อ
  memo(uid, k, now) { return this.q.limK.get(uid, k) || { d: Math.floor((now + TZ) / DAY), c: 0, nw: 1 }; }
  put(uid, k, z, c) { this.q.setLim.run(uid, k, z.d, c); return c; }
  // ตรวจทั้งก้อนพร้อมกัน เพราะเรื่องที่เกิดถี่ถูกรวมมาเป็นกลุ่ม ลำดับในกลุ่มจึงไม่ใช่ลำดับจริง เผื่อเวลาส่งช้าไว้มาก เพราะรอบนี้ดูว่ากติกาตรงกับเกมหรือไม่
  block(uid, S, B, x, m, now, past) {
    const old = this.epOf(uid, S, B.ep), last = old ? old.n : 0, L = B.L.filter(e => e.n > last), S2 = super.block(uid, S, B, x, m, now, past); if (!L.length || !S2 || S2.ep !== B.ep) return S2;
    const f = this.memo(uid, 'f:' + B.ep, now); if (f.nw) this.put(uid, 'f:' + B.ep, f, f.c = now); const sec = {}, me = {}; let g = 0, u = 0, bx = 0, big = 0, nx = last, open = x.gm; const T = this.T;
    for (const e of L) { const p = e.w.split(','), k = p.shift(), r = this.R[k], o = (r && r[2]) || {}; if (e.n !== ++nx || k === 'zc') { open = true; nx = e.n; } /* รายการขาดหรือถูกรวม แต้มฐานของโบนัสไม่ครบ */ if (o.sec !== undefined) { const q = p[o.sec]; sec[q] = (sec[q] || 0) + e.c; me[q] = (me[q] || 0) + Math.max(0, e.d[1]); } if (o.trib && T.TR[p[0]]) sec.trib = (sec.trib || 0) + (T.PREP + T.CLOUD + T.GAP * (T.TR[p[0]] - 1)) / 1000; if (o.bonus !== undefined) { u += Math.max(0, e.d[1] - .5 * e.c) / (Number(p[o.bonus]) / 1000 || 1e-9); bx += Math.max(0, e.d[1]); } else if (e.d[1] > 0 && k !== 'payb') g += e.d[1]; /* แต้มทุกรายการเป็นฐานของโบนัสได้เท่าที่มีจริง (รอบ 296) */ big = Math.max(big, Math.abs(e.d[1])); }
    const no = (k, r) => { this.mark(m, 'bad'); this.mark(m, 'r:' + k + ':' + r); this.row(uid, S2, B.ep, B.n, k + '.' + r, [0, 0], 1, r, now); }, owe = (key, v) => { if (!x.gm && v > 0) this.fx.owe(uid, key, [0, v, 0], now); };
    // เวลาที่เกินจริงของสมาธิ แก้ได้เฉพาะแต้มของส่วนที่เกิน และไม่นับส่วนนั้นสะสมต่อ เวลาของทัณฑ์สายฟ้านับอย่างเดียว
    for (const k of Object.keys(sec)) { const q = 's:' + k + ':' + B.ep, z = this.memo(uid, q, now), all = z.c + sec[k], ov = Math.min(sec[k], all - (now - f.c) / 1000 * 1.05 - 600), tr = k === 'trib'; this.put(uid, q, z, tr || !(ov > 0) ? all : all - ov); if (ov > 0) { no(tr ? 'trok' : 'med', 'time'); if (!tr) owe('med:time', me[k] * ov / sec[k]); } }
    if (g || u || open) { const q = 'g:' + B.ep, z = this.memo(uid, q, now); let c = open ? 1e300 : z.c + g - u; if (c < -(1 + (big + g + u + B.b[1]) * 1e-6)) { no('xpb', 'bon'); owe('xpb:bon', bx * (1 - Math.max(0, z.c + g) / u)); c = 0; } this.put(uid, q, z, c); }
    return S2;
  }
  limit(uid, k, e, now, S) {
    const r = this.R[k], o = r && r[2]; if (!o) return ''; const p = e.w.split(',').slice(1);
    if (o.away !== undefined && S && S.t) { const a = Number(p[o.away]), max = (now - S.t) / 1000 + 600; if (a > max) { e.lim = Math.max(0, max) / a; return 'time'; } }
    return super.limit(uid, k, e, now, S);
  }
  // ปิดท้ายทุกเซฟที่ลงบัญชี: ขั้นและแต้มจริงในเซฟต้องเท่ากับยอดในสมุดบวกส่วนที่พักอยู่
  last(uid, S, P0, m, now) {
    S.t = now; const v = P0.v; if (!v || !v.every(Number.isFinite) || P0.ep !== S.ep || P0.n !== S.n) return; this.mark(m, 'sv'); const t = P0.b.slice(); for (const e of P0.P) RLM.add(t, e.d);
    if (!RLM.alike(t, [v[0], v[1], v[1]])) { this.mark(m, 'bad'); this.mark(m, 'r:save:val'); this.row(uid, S, S.ep, S.n, 'save.val', [0, 0], 1, 'val', now); }
  }
  ruleTest() {
    const R = this.R, T = this.T; if (!R || !T || !Array.isArray(T.N) || T.N.length < 60 || Object.keys(T.XP || {}).length < 150 || Object.keys(R).length < 50) return 'กติกาหรือตารางไม่ครบ';
    const n = T.N, v = (w, d, t, r, c) => judge(R, T, { n: 1, w, d, c: c || 1 }, { gm: false }, t) === r;
    return v('brk,20', [1, -n[20]], [20, n[20]], '') && v('brk,20', [1, -n[20]], [20, n[20] - 1], 'neg') && v('brk,20', [2, -n[20]], [20, n[20]], 'amt') && v('brk,21', [1, -n[21]], [20, n[21]], 'step') && v('brk,19', [1, -n[19]], [19, n[19]], 'par') && v('trok,19', [1, -n[19]], [19, n[19]], '') && v('kill,boar', [0, T.XP.boar * 3], [5, 10], '', 3) && v('med,z,10,1000', [0, n[10] / 18000 * 45], [10, 0], '', 45) && v('med,z,10,1000', [0, n[10] / 18000 * 46], [10, 0], 'amt', 45) && v('zz', [1, 0], [5, 5], 'ext') && v('nope', [0, 5], [5, 5], 'unk') ? '' : 'คิดเลขผิด';
  }
  status() { const s = super.status(); s.sv = this.by.get('sv') || 0; return s; }
}
function start(srv, o) { const m = new Realm(srv, o); srv.S.realm = m; m.start(); return m; }
module.exports = { Realm, start, parse, judge, cut, loadRules };
