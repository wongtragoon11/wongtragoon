'use strict';
// แกนของเซิร์ฟเวอร์ไทย: อ่าน เขียน ฟังการเปลี่ยนแปลง และคำสั่งตอนหลุด โดยตรวจกฎความปลอดภัยทุกครั้ง
// หลักเกมออนไลน์ระดับโลก (กฎเหล็กข้อ 13): ส่งให้แต่ละเครื่องเฉพาะช่องที่เครื่องนั้นฟังอยู่ และส่งเฉพาะส่วนที่เปลี่ยน (ไม่ส่งทั้งก้อนซ้ำ)
const { OBJ, isPrefix, dig } = require('./rules');
const { mk } = require('./store');

class BadReq extends Error { constructor(code, msg) { super(msg || code); this.code = code; } }
// ด่านเดียวหน้าทุกระบบของเกม (รอบ 408 B408-01 B408-10 กฎเหล็กข้อ 67): คำขอของผู้เล่นมีได้แค่ข้อความ ตัวเลขจริง จริงเท็จ และรายการซ้อนไม่เกิน 10 ชั้น ชื่อที่เป็นของในตัวภาษา (constructor toString ฯลฯ) ไม่ผ่าน ทั้งที่เป็นค่าและเป็นชื่อช่อง
// ระบบที่เขียนใหม่จึงค้นตารางด้วยคำของผู้เล่นแล้วไปเจอของในตัวภาษาไม่ได้ แม้คนเขียนลืมกันเอง   word=false ตรวจแค่ชื่อช่องกับตัวเลข ใช้กับเครื่องมือสร้างของซึ่งรับจากเจ้าของเกมคนเดียวและบอกเหตุละเอียดทีละช่องเอง (t_makersrv350)
const TRAP = new Set(Object.getOwnPropertyNames(Object.prototype).concat('prototype')), askOk = (v, d = 0, word = true) => { const t = typeof v; return v === null || t === 'boolean' || (t === 'number' ? Number.isFinite(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER : t === 'string' ? !word || !TRAP.has(v) : t === 'object' && d < 10 && (Array.isArray(v) ? v.every(x => askOk(x, d + 1, word)) : Object.keys(v).every(k => !TRAP.has(k) && askOk(v[k], d + 1, word)))); };
const KEY_BAD = /[.#$\[\]\/\u0000-\u001f\u007f]/;
const MAX_DEPTH = 32, MAX_KEY = 768;
function checkKey(k) { if (typeof k !== 'string' || k === '' || k.length > MAX_KEY || KEY_BAD.test(k) || k === '__proto__') throw new BadReq('invalid_key', 'ชื่อช่องใช้ไม่ได้'); return k; }
function parsePath(p) {
  if (Array.isArray(p)) p = p.join('/');
  if (typeof p !== 'string') throw new BadReq('invalid_path', 'ทางเดินต้องเป็นข้อความ');
  const out = []; for (const s of p.split('/')) { if (s === '') continue; out.push(checkKey(s)); }
  if (out.length > MAX_DEPTH) throw new BadReq('invalid_path', 'ทางเดินลึกเกินไป');
  return out;
}
const INT_KEY = /^(0|[1-9]\d*)$/;
// ลำดับชื่อช่องแบบเดียวกับ Realtime Database: เลขจำนวนเต็มเรียงตามค่าก่อน แล้วจึงข้อความเรียงตามรหัสอักขระ
function nameCmp(a, b) { const ia = INT_KEY.test(a), ib = INT_KEY.test(b); if (ia && ib) { const d = Number(a) - Number(b); return d || (a.length - b.length); } if (ia) return -1; if (ib) return 1; return a < b ? -1 : a > b ? 1 : 0; }
const rank = v => v === null || v === undefined ? 0 : v === false ? 1 : v === true ? 2 : typeof v === 'number' ? 3 : typeof v === 'string' ? 4 : 5;
function valCmp(a, b) { const ra = rank(a), rb = rank(b); if (ra !== rb) return ra - rb; if (ra === 3 || ra === 4) return a < b ? -1 : a > b ? 1 : 0; return 0; }
function deepEq(a, b) {
  if (a === b) return true; if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false;
  for (const k of ka) { if (!(k in b) || !deepEq(a[k], b[k])) return false; } return true;
}
// แปลงค่าที่ได้จากเครือข่ายให้อยู่ในรูปที่เก็บได้: ตัดค่าว่าง แปลงรายการเป็นวัตถุ ใส่เวลาเซิร์ฟเวอร์ ตรวจชื่อช่องและความลึก (คืนวัตถุใหม่เสมอ ไม่ใช้ร่วมกับของเดิม)
function normVal(v, now, cur, depth) {
  if (v === null || v === undefined) return null;
  const t = typeof v;
  if (t === 'string' || t === 'boolean') return v;
  if (t === 'number') { if (!Number.isFinite(v)) throw new BadReq('invalid_value', 'ตัวเลขใช้ไม่ได้'); return v; }
  if (t !== 'object') throw new BadReq('invalid_value', 'ชนิดข้อมูลใช้ไม่ได้');
  if (depth > MAX_DEPTH) throw new BadReq('invalid_value', 'ข้อมูลซ้อนลึกเกินไป');
  const out = mk(); let n = 0;
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) { const c = normVal(v[i], now, null, depth + 1); if (c !== null) { out[i] = c; n++; } } return n ? out : null; }
  const ks = Object.keys(v);
  if (ks.includes('.sv')) {
    const sv = v['.sv'];
    if (sv === 'timestamp') return now;
    if (sv && typeof sv === 'object' && typeof sv.increment === 'number' && Number.isFinite(sv.increment)) return (typeof cur === 'number' ? cur : 0) + sv.increment;
    throw new BadReq('invalid_value', 'ค่าพิเศษของเซิร์ฟเวอร์ใช้ไม่ได้');
  }
  if (ks.includes('.value')) return normVal(v['.value'], now, cur, depth);
  for (const k of ks) { if (k === '.priority') continue; checkKey(k); const c = normVal(v[k], now, (cur !== null && typeof cur === 'object') ? (cur[k] === undefined ? null : cur[k]) : null, depth + 1); if (c !== null) { out[k] = c; n++; } }
  return n ? out : null;
}
const hasIncr = v => { if (v === null || typeof v !== 'object') return false; if (v['.sv'] && typeof v['.sv'] === 'object') return true; for (const k of Object.keys(v)) if (hasIncr(v[k])) return true; return false; };

// ---------- การคัดเรียง (query) ----------
function parseQuery(q) {
  if (q === null || q === undefined) return null;
  if (typeof q !== 'object' || Array.isArray(q)) throw new BadReq('invalid_query', 'รูปแบบการคัดเรียงใช้ไม่ได้');
  const o = { ob: 'k', ck: null, sa: undefined, ea: undefined, eq: undefined, lf: 0, ll: 0 };
  if (q.ob === 'c') { if (typeof q.ck !== 'string' || !q.ck) throw new BadReq('invalid_query', 'ต้องระบุช่องที่ใช้เรียง'); o.ob = 'c'; o.ck = parsePath(q.ck); } else if (q.ob === 'v') o.ob = 'v'; else if (q.ob !== undefined && q.ob !== 'k') throw new BadReq('invalid_query', 'วิธีเรียงใช้ไม่ได้');
  const prim = x => { if (x !== null && !['string', 'number', 'boolean'].includes(typeof x)) throw new BadReq('invalid_query', 'ค่าขอบเขตใช้ไม่ได้'); return x; };
  if ('sa' in q) o.sa = prim(q.sa); if ('ea' in q) o.ea = prim(q.ea); if ('eq' in q) o.eq = prim(q.eq);
  if (q.lf !== undefined) { if (!Number.isInteger(q.lf) || q.lf < 1) throw new BadReq('invalid_query', 'จำนวนจำกัดใช้ไม่ได้'); o.lf = q.lf; }
  if (q.ll !== undefined) { if (!Number.isInteger(q.ll) || q.ll < 1) throw new BadReq('invalid_query', 'จำนวนจำกัดใช้ไม่ได้'); o.ll = q.ll; }
  if (o.sa === undefined && o.ea === undefined && o.eq === undefined && !o.lf && !o.ll && o.ob === 'k') return null;
  return o;
}
const ordVal = (q, k, child) => q.ob === 'k' ? k : q.ob === 'v' ? (child !== null && typeof child === 'object' ? child : child) : dig(child, q.ck);
function qPass(q, k, child) {
  const v = ordVal(q, k, child), c = q.ob === 'k' ? nameCmp : valCmp;
  if (q.eq !== undefined) return q.ob === 'k' ? k === String(q.eq) : (rank(v) < 5 && rank(q.eq) === rank(v) && v === q.eq);
  if (q.sa !== undefined && c(v, q.ob === 'k' ? String(q.sa) : q.sa) < 0) return false;
  if (q.ea !== undefined && c(v, q.ob === 'k' ? String(q.ea) : q.ea) > 0) return false;
  return true;
}
// คืนรายชื่อลูกที่ผ่านการคัด เรียงตามลำดับ
function qKeys(q, obj) {
  if (obj === null || typeof obj !== 'object') return [];
  let ks = Object.keys(obj).filter(k => qPass(q, k, obj[k]));
  if (q.ob === 'k') ks.sort(nameCmp); else ks.sort((a, b) => valCmp(ordVal(q, a, obj[a]), ordVal(q, b, obj[b])) || nameCmp(a, b));
  if (q.lf) ks = ks.slice(0, q.lf); if (q.ll) ks = ks.slice(-q.ll);
  return ks;
}

// หาส่วนที่ต่างระหว่างค่าเก่ากับค่าใหม่ของวัตถุหนึ่งตัว คืนรายการ [ทางเดินย่อย, ค่าใหม่หรือ null เมื่อถูกลบ] ลึกไม่เกิน 2 ชั้น ถ้าต่างมากเกินไปคืน null (ส่งทั้งตัวคุ้มกว่า)
// ใช้กับตำแหน่งผู้เล่น: ตัวเกมเขียนบันทึกทั้งตัวทุกก้าว แต่ที่เปลี่ยนจริงมีแค่พิกัดกับเวลา คนรอบข้างจึงได้รับเฉพาะช่องที่เปลี่ยน (กฎเหล็กข้อ 13)
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function diffPairs(o, n, pre, out, depth) {
  out = out || []; pre = pre || ''; depth = depth || 0;
  for (const k of Object.keys(o)) if (!own(n, k)) { out.push([pre + k, null]); if (out.length > 16) return null; }
  for (const k of Object.keys(n)) {
    const b = n[k];
    if (!own(o, k)) out.push([pre + k, b]);
    else { const a = o[k]; if (a === b) continue; if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') { if (depth < 1) { if (diffPairs(a, b, pre + k + '/', out, depth + 1) === null) return null; } else if (!deepEq(a, b)) out.push([pre + k, b]); } else out.push([pre + k, b]); }
    if (out.length > 16) return null;
  }
  return out;
}
// ลายนิ้วมือของค่า (ใช้กับ runTransaction): เครื่องผู้เล่นส่งลายนิ้วมือของค่าที่ตัวเองเห็น แทนการส่งค่าเดิมทั้งก้อนกลับมาให้เทียบ (เซฟก้อนใหญ่ไม่ต้องวิ่งไปมาหลายรอบ กฎเหล็กข้อ 13)
// ต้องคิดแบบเดียวกันทุกตัวอักษรกับ thai-db.js (ชุดทดสอบ t_srv267 เทียบให้): เรียงชื่อช่อง แล้วคิดเลข 64 บิตจากรหัสตัวอักษร
const canon = v => { if (v === null || v === undefined) return 'null'; if (typeof v !== 'object') return JSON.stringify(v); const ks = Object.keys(v).sort(); let s = '{'; for (let i = 0; i < ks.length; i++) s += (i ? ',' : '') + JSON.stringify(ks[i]) + ':' + canon(v[ks[i]]); return s + '}'; };
const hashVal = v => { const s = canon(v); let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0, ch; i < s.length; i++) { ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return s.length.toString(36) + '.' + (h2 >>> 0).toString(36) + '.' + (h1 >>> 0).toString(36); };
const BIG = 512; // ข้อความยาวตั้งแต่นี้ขึ้นไปที่เครื่องผู้เขียนเพิ่งส่งมาเอง ไม่ส่งย้อนกลับไปให้เครื่องนั้นอีก (ส่งเครื่องหมายแทน)
// คิวส่งออกของหนึ่งเครื่อง ปกติเรียงตามลำดับ เมื่อเครื่องรับไม่ทัน (โหมดช้า) ข้อความที่มีกุญแจเดียวกันเก็บเฉพาะฉบับล่าสุด โดยย้ายไปท้ายคิวเสมอ ลำดับเทียบกับข้อความอื่นจึงไม่สลับ
class OutQ {
  constructor() { this.q = []; this.cq = null; this.slow = false; this.n = 0; }
  push(str, coKey) { if (!this.slow) { this.q.push(str); return; } if (coKey) { this.cq.delete(coKey); this.cq.set(coKey, str); } else this.cq.set(this.n++, str); }
  get size() { return this.q.length + (this.cq ? this.cq.size : 0); }
  setSlow() { if (!this.slow) { this.slow = true; this.cq = new Map(); } }
  take() { const L = (this.cq && this.cq.size) ? this.q.concat([...this.cq.values()]) : this.q; this.q = []; this.cq = null; this.slow = false; return L; }
  clear() { this.q = []; this.cq = null; this.slow = false; }
}

// รายชื่อลูกที่อยู่ในเงื่อนไขของตัวฟังแบบคัดเรียง: ตัวฟังที่ถามเหมือนกันใช้รายชื่อตั้งต้นร่วมกัน จดเฉพาะส่วนที่ต่างของตัวเอง (รอบ 276 เดิมทุกเครื่องเก็บรายชื่อประกาศราว 5,000 รายการของตัวเองสองชุด)
class Inc { constructor(base) { this.b = base; this.a = new Set(); this.d = new Set(); } has(k) { return this.a.has(k) || (this.b.has(k) && !this.d.has(k)); } add(k) { this.d.delete(k); if (!this.b.has(k)) this.a.add(k); } delete(k) { this.a.delete(k); if (this.b.has(k)) this.d.add(k); } }
class View { constructor(path, q, qk) { this.path = path; this.q = q; this.qk = qk; this.subs = new Map(); this.inc = q ? new Set() : null; } }
const tnode = () => ({ v: null, k: null });

class Engine {
  // o: { rules, store, now?, coalesceTops? }
  constructor(o) {
    this.rules = o.rules; this.store = o.store; this.now = o.now || Date.now;
    this.trie = tnode(); this.nviews = 0;
    this.coTops = new Set(o.coalesceTops || ['presence']); this.lazyTops = new Set(o.lazyTops || ['online']); this.ix = new Map(); this.odBy = new Map(); // uid -> สายที่ตั้งคำสั่งตอนหลุดไว้
    this.stats = { reads: 0, writes: 0, denied: 0, deltas: 0, subs: 0, same: 0, tx: 0, casFull: 0 };
  }

  // ---------- อ่าน ----------
  read(auth, pathIn, qIn) {
    const path = parsePath(pathIn), q = parseQuery(qIn), now = this.now();
    if (!this.rules.canRead(this.store, auth, now, path)) { this.stats.denied++; if (this.onDeny) this.onDeny(auth, 'read', path.join('/')); throw new BadReq('permission_denied', 'ไม่มีสิทธิ์อ่าน'); }
    this.stats.reads++;
    const v = this.store.get(path);
    if (!q) return v;
    return this.qPick(q, v).val;
  }
  qPick(q, v) { const ks = qKeys(q, v); if (!ks.length) return { val: null, ks }; const o = mk(); for (const k of ks) o[k] = v[k]; return { val: o, ks }; }

  // ช่องที่มีสำเนาในหน่วยความจำ (ประกาศและของขวัญ) ถามแบบ ตั้งแต่เวลานี้เป็นต้นไป: ทุกเครื่องถามตอนเข้าเกม คำตอบแทบเหมือนกันหมด จึงเรียงและแปลงเป็นข้อความไว้ครั้งเดียว ใช้จนกว่าช่องนั้นจะถูกเขียน (รอบ 276)
  fromTime(path, q) {
    const st = this.store; if (!q || path.length !== 1 || !st.hl || !st.hl.has(path[0]) || q.ob !== 'c' || q.ck.length !== 1 || typeof q.sa !== 'number' || q.ea !== undefined || q.eq !== undefined || q.lf || q.ll) return null;
    const id = path[0] + '/' + q.ck[0]; let x = this.ix.get(id);
    if (!x || x.ver !== st.ver) { const v = st.get(path) || {}, K = qKeys(Object.assign({}, q, { sa: undefined }), v); x = { ver: st.ver, K, V: K.map(k => ordVal(q, k, v[k])), J: K.map(k => JSON.stringify(k) + ':' + JSON.stringify(v[k])), C: new Map() }; this.ix.set(id, x); }
    let a = 0, b = x.K.length; while (a < b) { const m = (a + b) >> 1; if (valCmp(x.V[m], q.sa) < 0) a = m + 1; else b = m; }
    let c = x.C.get(a); if (!c) { if (x.C.size > 20) x.C.clear(); x.C.set(a, c = { json: a < x.K.length ? '{' + x.J.slice(a).join(',') + '}' : 'null', set: new Set(x.K.slice(a)) }); } return c;
  }
  // ---------- เขียน ----------
  // rawOps: [{p: ทางเดิน (ข้อความหรือรายการ), v: ค่า}] ทำพร้อมกันทั้งหมดหรือไม่ทำเลย opt.admin = ข้ามกฎ (ใช้กับการนำเข้าข้อมูลและงานดูแลของเซิร์ฟเวอร์เอง)
  write(auth, rawOps, opt) {
    const now = this.now(); let ops = [];
    for (const o of rawOps) { const p = parsePath(o.p); const cur = hasIncr(o.v) ? this.store.get(p) : null; ops.push({ p, v: normVal(o.v, now, cur, p.length) }); }
    for (let i = 0; i < ops.length; i++) for (let j = 0; j < ops.length; j++) if (i !== j && isPrefix(ops[i].p, ops[j].p)) throw new BadReq('invalid_update', 'ทางเดินในคำสั่งเดียวกันซ้อนทับกัน');
    if (!(opt && opt.admin)) {
      for (const op of ops) if (!op.p.length) { this.stats.denied++; throw new BadReq('permission_denied', 'ไม่มีสิทธิ์เขียน'); }
      const bad = this.rules.checkWrite(this.store, auth, now, ops);
      if (bad) { this.stats.denied++; const e = new BadReq('permission_denied', 'ไม่มีสิทธิ์เขียน'); e.at = bad.at.join('/'); e.why = bad.why; if (this.onDeny) this.onDeny(auth, (opt && opt.od ? 'od ' : 'write ') + ops.map(o => o.p.join('/')).join(','), e.at, e.why); throw e; }
    }
    if (opt && opt.dry) return true;
    if (this.pre && !(opt && (opt.admin || opt.od))) { ops = this.pre(ops, auth); if (!ops.length) return true; } // รอบ 287 ผู้ตัดสิน (fight.js): รับคำสั่งแล้วแต่ไม่เกิดผลเมื่อผิดกติกา
    for (const op of ops) op.o = (op.v !== null && typeof op.v === 'object' && this.upViews(op.p)) ? (opt && opt.prev !== undefined && ops.length === 1 ? opt.prev : this.store.get(op.p)) : undefined; // ค่าเก่า ใช้หาส่วนที่เปลี่ยนจริง (อ่านเฉพาะเมื่อมีเครื่องฟังช่องนั้นหรือช่องแม่)
    this.store.apply(ops);
    this.stats.writes++; if (this.onWrite) this.onWrite(ops, auth);
    this.cur = (opt && opt.origin && typeof opt.oid === 'number' && Number.isFinite(opt.oid) && ops.length === 1) ? opt : null; // เครื่องผู้เขียนที่บอกว่าเก็บสำเนาค่าที่ส่งไว้ (ดู emitPairs)
    try {
      if (ops.length === 1) this.notify(ops[0], null);
      else { const batch = new Map(); for (const op of ops) this.notify(op, batch); this.flushBatch(batch); } // คำสั่งหลายช่องส่งเป็นก้อนเดียว เครื่องผู้เล่นเห็นการเปลี่ยนครั้งเดียว ไม่เห็นสภาพครึ่งทาง
    } finally { this.cur = null; }
    return true;
  }
  // แทนค่าแบบมีเงื่อนไข (ใช้กับ runTransaction): เขียนได้เมื่อค่าปัจจุบันยังเท่ากับที่เครื่องผู้เล่นเห็น เทียบด้วยลายนิ้วมือ (base.h) หรือค่าเต็ม (base.b)
  // ไม่ตรง: คืนค่าปัจจุบันให้ลองใหม่ ตรง: เขียนแล้วคืนค่าใหม่เฉพาะเมื่อขอ (opt.rv) เครื่องที่ฟังช่องนั้นอยู่ได้ค่าใหม่ทางตัวฟังอยู่แล้ว
  cas(auth, pathIn, base, val, opt) {
    const path = parsePath(pathIn), now = this.now();
    if (!this.rules.canRead(this.store, auth, now, path)) { this.stats.denied++; throw new BadReq('permission_denied', 'ไม่มีสิทธิ์อ่าน'); }
    const cur = this.store.get(path);
    if (base && typeof base.h === 'string') { if (hashVal(cur) !== base.h) return { ok: false, val: cur }; }
    else if (++this.stats.casFull && !deepEq(cur, normVal(base ? base.b : null, now, null, path.length))) return { ok: false, val: cur };
    this.write(auth, [{ p: path, v: val }], Object.assign({}, opt, { prev: cur })); // ค่าเดิมเพิ่งอ่านมาแล้ว ไม่อ่านเซฟทั้งก้อนซ้ำ
    return (opt && opt.rv === false) ? { ok: true } : { ok: true, val: this.store.get(path) };
  }

  // ---------- ฟัง ----------
  viewAt(path, q, create) {
    let n = this.trie;
    for (const k of path) { if (!n.k) { if (!create) return null; n.k = new Map(); } let c = n.k.get(k); if (!c) { if (!create) return null; c = tnode(); n.k.set(k, c); } n = c; }
    const qk = q ? JSON.stringify(q) : '';
    if (!n.v) { if (!create) return null; n.v = new Map(); }
    let v = n.v.get(qk); if (!v && create) { v = new View(path, q, qk); n.v.set(qk, v); this.nviews++; }
    return v || null;
  }
  dropView(view) {
    const stack = []; let n = this.trie;
    for (const k of view.path) { stack.push([n, k]); n = n.k && n.k.get(k); if (!n) return; }
    if (n.v && n.v.delete(view.qk)) this.nviews--;
    if (n.v && !n.v.size) n.v = null;
    for (let i = stack.length - 1; i >= 0; i--) { const [par, k] = stack[i], c = par.k.get(k); if (!c.v && (!c.k || !c.k.size)) { par.k.delete(k); if (!par.k.size) par.k = null; } else break; }
  }
  subscribe(conn, tag, pathIn, qIn) {
    const path = parsePath(pathIn), q = parseQuery(qIn), now = this.now();
    if (!Number.isInteger(tag) || tag < 0) throw new BadReq('invalid_tag', 'เลขตัวฟังใช้ไม่ได้');
    if (!path.length) throw new BadReq('permission_denied', 'ไม่มีสิทธิ์อ่าน');
    if (!this.rules.canRead(this.store, conn.auth, now, path)) { this.stats.denied++; if (this.onDeny) this.onDeny(conn.auth, 'listen', path.join('/')); throw new BadReq('permission_denied', 'ไม่มีสิทธิ์อ่าน'); }
    if (conn.subs.has(tag)) this.unsubscribe(conn, tag);
    if (conn.subs.size >= (conn.maxSubs || 2000)) throw new BadReq('too_many', 'ฟังพร้อมกันมากเกินไป');
    const view = this.viewAt(path, q, true);
    view.subs.set(conn, tag); conn.subs.set(tag, view); this.stats.subs++;
    const ft = this.fromTime(path, q); if (ft) { view.inc = new Inc(ft.set); conn.push('{"g":' + tag + ',"p":"","v":' + ft.json + ',"n":1}', true); return true; }
    let v = this.store.get(path);
    if (q) { const r = this.qPick(q, v); v = r.val; view.inc = new Set(r.ks); }
    conn.push('{"g":' + tag + ',"p":"","v":' + (v === null ? 'null' : JSON.stringify(v)) + ',"n":1}', true);
    return true;
  }
  unsubscribe(conn, tag) {
    const view = conn.subs.get(tag); if (!view) return false;
    conn.subs.delete(tag); view.subs.delete(conn); this.stats.subs--;
    if (!view.subs.size) this.dropView(view);
    return true;
  }

  // ส่งส่วนที่เปลี่ยนให้ทุกเครื่องที่ฟังช่องที่เกี่ยวข้อง (ช่องบรรพบุรุษของจุดที่เขียน จุดที่เขียน และช่องลูกหลาน)
  // มีเครื่องฟัง (แบบไม่คัดเรียง) ที่ช่องนี้หรือช่องแม่ของมันหรือไม่
  upViews(P) {
    let n = this.trie;
    for (let d = 0; ; d++) { if (n.v) for (const view of n.v.values()) if (!view.q) return true; if (d === P.length) return false; n = n.k && n.k.get(P[d]); if (!n) return false; }
  }
  notify(op, batch) {
    const P = op.p, V = op.v; let vj = null; const J = () => vj === null ? (vj = V === null ? 'null' : JSON.stringify(V)) : vj;
    let pairs; const PR = () => pairs === undefined ? (pairs = (op.o !== undefined && op.o !== null && typeof op.o === 'object') ? diffPairs(op.o, V) : null) : pairs;
    let n = this.trie;
    for (let d = 0; ; d++) {
      if (n.v) for (const view of n.v.values()) {
        if (!view.q) { const pre = d === P.length ? '' : P.slice(d).join('/'), pr = PR(); if (pr === null) this.emit(view, pre, J(), batch); else if (pr.length) this.emitPairs(view, pre, pr, J, batch); /* ไม่มีอะไรเปลี่ยน ไม่ส่ง */ }
        else if (d === P.length || view.q.lf || view.q.ll) this.recompute(view, batch);
        else this.childDelta(view, P[d], batch);
      }
      if (d === P.length) break;
      n = n.k && n.k.get(P[d]); if (!n) return;
    }
    if (n.k) this.down(n, V, batch);
  }
  down(n, V, batch) {
    for (const [seg, c] of n.k) {
      const cv = (V !== null && typeof V === 'object' && V[seg] !== undefined) ? V[seg] : null;
      if (c.v) for (const view of c.v.values()) { if (!view.q) this.emit(view, '', cv === null ? 'null' : JSON.stringify(cv), batch); else this.recompute(view, batch); }
      if (c.k) this.down(c, cv, batch);
    }
  }
  // ช่องที่ฟังแบบคัดเรียง: ส่งลูกที่เปลี่ยนทั้งตัว (หรือ null เมื่อหลุดจากเงื่อนไข) ในคำสั่งหลายช่อง ลูกตัวเดียวกันส่งครั้งเดียว
  childDelta(view, key, batch) {
    if (batch) { const b = this.bOf(batch, view); if (b.all || b.kids.has(key)) return; b.kids.add(key); }
    const cv = this.store.get(view.path.concat(key));
    if (cv !== null && qPass(view.q, key, cv)) { view.inc.add(key); this.emit(view, key, JSON.stringify(cv), batch); }
    else if (view.inc.has(key)) { view.inc.delete(key); this.emit(view, key, 'null', batch); }
  }
  recompute(view, batch) {
    if (batch) { const b = this.bOf(batch, view); if (b.all) return; b.all = true; b.L = []; }
    const r = this.qPick(view.q, this.store.get(view.path)); view.inc = new Set(r.ks); this.emit(view, '', r.val === null ? 'null' : JSON.stringify(r.val), batch);
  }
  bOf(batch, view) { let b = batch.get(view); if (!b) batch.set(view, b = { L: [], kids: new Set(), all: false }); return b; }
  emit(view, rel, json, batch) {
    if (batch) { this.bOf(batch, view).L.push([rel, json]); return; }
    const body = ',"p":' + (rel === '' ? '""' : JSON.stringify(rel)) + ',"v":' + json + '}';
    const co = this.coTops.has(view.path[0]), lz = this.lazyTops.has(view.path[0]);
    for (const [conn, tag] of view.subs) { conn.push('{"g":' + tag + body, false, co ? tag + '\n' + rel : null, lz); this.stats.deltas++; }
  }
  // ส่งเฉพาะช่องที่เปลี่ยนของบันทึกหนึ่งตัว เครื่องที่รับไม่ทันได้บันทึกเต็มฉบับล่าสุดแทน (รวมทับฉบับเก่าได้โดยไม่เสียข้อมูล)
  emitPairs(view, pre, pairs, fullJson, batch) { // fullJson เป็นตัวคิด เรียกเฉพาะเมื่อมีเครื่องที่รับไม่ทัน
    const at = rel => pre === '' ? rel : pre + '/' + rel;
    if (batch) { const b = this.bOf(batch, view); for (const x of pairs) b.L.push([at(x[0]), x[1] === null ? 'null' : JSON.stringify(x[1])]); return; }
    const mk = vj => pairs.length === 1 ? ',"p":' + JSON.stringify(at(pairs[0][0])) + ',"v":' + vj(pairs[0][1]) + '}' : ',"m":[' + pairs.map(x => '[' + JSON.stringify(at(x[0])) + ',' + vj(x[1]) + ']').join(',') + ']}';
    let bd = null; const body = () => bd === null ? (bd = mk(v => v === null ? 'null' : JSON.stringify(v))) : bd; // คิดเมื่อมีเครื่องอื่นฟังอยู่จริง
    // เครื่องผู้เขียนเอง: ข้อความยาวที่เพิ่งส่งมาไม่ส่งย้อนกลับ ส่งเครื่องหมาย {".same":เลขคำขอ} ให้เครื่องนั้นหยิบจากสำเนาที่เก็บไว้ (เซฟก้อนใหญ่วิ่งเที่ยวเดียว)
    const cur = this.cur, isBig = v => typeof v === 'string' && v.length >= BIG; let mine = null;
    const co = this.coTops.has(view.path[0]), lz = this.lazyTops.has(view.path[0]); let full = null;
    for (const [conn, tag] of view.subs) {
      if (co && conn.slow) { if (full === null) full = ',"p":' + (pre === '' ? '""' : JSON.stringify(pre)) + ',"v":' + fullJson() + '}'; conn.push('{"g":' + tag + full, false, tag + '\n' + pre); }
      else if (cur && conn === cur.origin && (mine !== null || pairs.some(x => isBig(x[1])))) { if (mine === null) { const sm = '{".same":' + cur.oid + '}'; mine = mk(v => v === null ? 'null' : isBig(v) ? sm : JSON.stringify(v)); } conn.push('{"g":' + tag + mine, false, null, lz); this.stats.same++; }
      else conn.push('{"g":' + tag + body(), false, null, lz);
      this.stats.deltas++;
    }
  }
  flushBatch(batch) {
    for (const [view, b] of batch) {
      if (!b.L.length) continue;
      if (b.L.length === 1) { this.emit(view, b.L[0][0], b.L[0][1], null); continue; }
      const body = ',"m":[' + b.L.map(x => '[' + JSON.stringify(x[0]) + ',' + x[1] + ']').join(',') + ']}';
      const lz = this.lazyTops.has(view.path[0]); for (const [conn, tag] of view.subs) { conn.push('{"g":' + tag + body, false, null, lz); this.stats.deltas++; }
    }
  }

  // ---------- คำสั่งตอนหลุด ----------
  onDisc(conn, cmd, pathIn, val) {
    const path = parsePath(pathIn);
    if (cmd === 'cancel') { conn.od = conn.od.filter(x => !isPrefix(path, x.p)); return true; }
    if (!['set', 'update', 'remove'].includes(cmd)) throw new BadReq('invalid_cmd', 'คำสั่งตอนหลุดใช้ไม่ได้');
    if (conn.od.length >= 200) throw new BadReq('too_many', 'คำสั่งตอนหลุดมากเกินไป');
    const item = { cmd, p: path, v: cmd === 'remove' ? null : val, auth: conn.auth };
    this.write(conn.auth, this.odOps(item), { dry: true, od: true }); // ตรวจสิทธิ์ตั้งแต่ตอนตั้ง (และตรวจอีกครั้งตอนหลุดจริง) เหมือน Realtime Database ไม่ผ่านให้เครื่องผู้เล่นรู้ทันที
    conn.od.push(item); const u = conn.auth && conn.auth.uid; if (u) { let L = this.odBy.get(u); if (!L) this.odBy.set(u, L = new Set()); L.add(conn); }
    return true;
  }
  odOps(x) {
    if (x.cmd !== 'update') return [{ p: x.p, v: x.v }];
    if (x.v === null || typeof x.v !== 'object' || Array.isArray(x.v)) throw new BadReq('invalid_value', 'ค่าของคำสั่งแก้หลายช่องต้องเป็นวัตถุ');
    return Object.keys(x.v).map(k => ({ p: x.p.concat(parsePath(k)), v: x.v[k] }));
  }
  // เครื่องหลุด: เลิกฟังทุกช่อง แล้วทำคำสั่งตอนหลุดตามลำดับ (ใช้สิทธิ์ตอนที่ตั้งคำสั่ง)
  // สลับเน็ตมือถือ (B283-06): สายเก่าค้างอยู่ได้ถึง 65 วินาที ระหว่างนั้นสายใหม่ของคนเดียวกันเขียนแถวเดิมแล้ว สายเก่าที่ปิดทีหลังห้ามลบแถวที่สายใหม่ตั้งคำสั่งลบตอนหลุดไว้เอง สายใหม่จะลบให้ตอนมันหลุด
  drop(conn) {
    for (const tag of [...conn.subs.keys()]) this.unsubscribe(conn, tag);
    const od = conn.od; conn.od = []; const u = conn.auth && conn.auth.uid, L = u ? this.odBy.get(u) : null; if (L) { L.delete(conn); if (!L.size) this.odBy.delete(u); }
    const mine = new Set(); if (L) for (const c of L) for (const y of c.od) if (y.cmd === 'remove') mine.add(y.p.join('/'));
    for (const x of od) { if (x.cmd === 'remove' && mine.has(x.p.join('/'))) continue; try { this.write(x.auth, this.odOps(x)); } catch (e) { if (!(e instanceof BadReq)) throw e; } }
  }
}

module.exports = { Engine, askOk, BadReq, OutQ, diffPairs, parsePath, parseQuery, normVal, nameCmp, valCmp, deepEq, qKeys, qPass, checkKey, INT_KEY, canon, hashVal, BIG };
