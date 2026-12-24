'use strict';
// ตัวประเมินกฎความปลอดภัยของฐานข้อมูล อ่านไฟล์ firebase.rules ของเกมโดยตรง ใช้กฎชุดเดียวกับ Realtime Database
// หลักการ: .read และ .write ไล่จากรากลงมา ชั้นไหนอนุญาตถือว่าอนุญาต / .validate ต้องผ่านทุกชั้นที่มีข้อมูลใหม่ ทั้งทางเดินจากรากถึงจุดที่เขียน และทุกลูกของข้อมูลที่เขียน
// ผิดชนิดหรือเรียกของที่ไม่มี = กฎข้อนั้นเป็นเท็จ (ปฏิเสธไว้ก่อน)

class RuleError extends Error {}
const OBJ = Symbol('obj'); // โหนดที่มีลูก
const bad = m => { throw new RuleError(m); };

// ---------- แยกคำ ----------
function tokenize(src) {
  const T = []; let i = 0; const n = src.length;
  const operandBefore = () => { const p = T[T.length - 1]; return !!p && (p.t === 'num' || p.t === 'str' || p.t === 'id' || p.t === 're' || (p.t === 'op' && (p.v === ')' || p.v === ']'))); };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }
    if ((c >= '0' && c <= '9') || (c === '.' && src[i + 1] >= '0' && src[i + 1] <= '9')) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i)); T.push({ t: 'num', v: Number(m[0]) }); i += m[0].length; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1, s = '';
      for (; ;) {
        if (j >= n) throw new Error('สตริงในกฎไม่ปิด: ' + src);
        const d = src[j];
        if (d === c) { j++; break; }
        if (d === '\\') { const e = src[j + 1]; j += 2; if (e === 'n') s += '\n'; else if (e === 't') s += '\t'; else if (e === 'r') s += '\r'; else if (e === 'u') { s += String.fromCharCode(parseInt(src.slice(j, j + 4), 16)); j += 4; } else s += e; continue; }
        s += d; j++;
      }
      T.push({ t: 'str', v: s }); i = j; continue;
    }
    if (/[A-Za-z_$]/.test(c)) { let j = i + 1; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++; T.push({ t: 'id', v: src.slice(i, j) }); i = j; continue; }
    if (c === '/' && !operandBefore()) {
      let j = i + 1, cls = false;
      for (; ;) { if (j >= n) throw new Error('นิพจน์ปกติในกฎไม่ปิด: ' + src); const d = src[j]; if (d === '\\') { j += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; j++; }
      const body = src.slice(i + 1, j); j++; let k = j; while (k < n && /[a-z]/.test(src[k])) k++;
      T.push({ t: 're', v: new RegExp(body, src.slice(j, k).replace(/[^i]/g, '')) }); i = k; continue;
    }
    const three = src.slice(i, i + 3), two = src.slice(i, i + 2);
    if (three === '===' || three === '!==') { T.push({ t: 'op', v: three }); i += 3; continue; }
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) { T.push({ t: 'op', v: two }); i += 2; continue; }
    if ('+-*/%!<>?:()[],.'.includes(c)) { T.push({ t: 'op', v: c }); i++; continue; }
    throw new Error('อักขระที่ไม่รู้จักในกฎ: ' + c + ' ใน ' + src);
  }
  return T;
}

// ---------- ภาพข้อมูลในกฎ (data newData root) ----------
class Snap {
  constructor(ev, path, isNew) { this.ev = ev; this.path = path; this.isNew = isNew; }
  leaf() { return this.isNew ? this.ev.newLeaf(this.path) : this.ev.oldLeaf(this.path); }
}
const splitPath = s => String(s).split('/').filter(x => x !== '');
const SNAP = {
  val(s, a) { const v = s.leaf(); return v === OBJ ? {} : v; },
  child(s, a) { if (typeof a[0] !== 'string') bad('child ต้องเป็นข้อความ'); return new Snap(s.ev, s.path.concat(splitPath(a[0])), s.isNew); },
  parent(s) { if (!s.path.length) bad('รากไม่มีพ่อ'); return new Snap(s.ev, s.path.slice(0, -1), s.isNew); },
  exists(s) { return s.leaf() !== null; },
  hasChild(s, a) { if (typeof a[0] !== 'string') bad('hasChild ต้องเป็นข้อความ'); return new Snap(s.ev, s.path.concat(splitPath(a[0])), s.isNew).leaf() !== null; },
  hasChildren(s, a) {
    if (a.length === 0) return s.leaf() === OBJ;
    const L = a[0]; if (!Array.isArray(L) || !L.length) bad('hasChildren ต้องเป็นรายการข้อความ');
    for (const k of L) { if (typeof k !== 'string') bad('hasChildren ต้องเป็นรายการข้อความ'); if (new Snap(s.ev, s.path.concat(splitPath(k)), s.isNew).leaf() === null) return false; }
    return true;
  },
  isNumber(s) { return typeof s.leaf() === 'number'; },
  isString(s) { return typeof s.leaf() === 'string'; },
  isBoolean(s) { return typeof s.leaf() === 'boolean'; },
  getPriority() { return null; },
};
const needStr = (v, m) => { if (typeof v !== 'string') bad(m + ' ต้องเป็นข้อความ'); return v; };
const STR = {
  contains(s, a) { return s.includes(needStr(a[0], 'contains')); },
  beginsWith(s, a) { return s.startsWith(needStr(a[0], 'beginsWith')); },
  endsWith(s, a) { return s.endsWith(needStr(a[0], 'endsWith')); },
  replace(s, a) { return s.split(needStr(a[0], 'replace')).join(needStr(a[1], 'replace')); },
  toLowerCase(s) { return s.toLowerCase(); },
  toUpperCase(s) { return s.toUpperCase(); },
  matches(s, a) { if (!(a[0] instanceof RegExp)) bad('matches ต้องเป็นนิพจน์ปกติ'); a[0].lastIndex = 0; return a[0].test(s); },
};
function callMethod(o, name, args) {
  if (o instanceof Snap) { const f = SNAP[name]; if (!f) bad('ไม่มีคำสั่ง ' + name); return f(o, args); }
  if (typeof o === 'string') { const f = STR[name]; if (!f) bad('ไม่มีคำสั่ง ' + name); return f(o, args); }
  return bad('เรียก ' + name + ' กับค่าที่ไม่ใช่ข้อมูลหรือข้อความ');
}
function member(o, name) {
  if (typeof o === 'string') { if (name === 'length') return o.length; bad('ข้อความไม่มี ' + name); }
  if (o === null || o === undefined) bad('อ่าน ' + name + ' จากค่าว่าง');
  if (o instanceof Snap) bad('ข้อมูลไม่มีค่า ' + name + ' (ต้องเรียกเป็นคำสั่ง)');
  if (typeof o === 'object' && !Array.isArray(o) && !(o instanceof RegExp)) { const v = Object.prototype.hasOwnProperty.call(o, name) ? o[name] : null; return v === undefined ? null : v; }
  return bad('อ่าน ' + name + ' ไม่ได้');
}
const bool = v => { if (typeof v !== 'boolean') bad('ต้องเป็นค่าจริงเท็จ'); return v; };
const num = v => { if (typeof v !== 'number') bad('ต้องเป็นตัวเลข'); return v; };
function cmp(a, b) { if ((typeof a === 'number' && typeof b === 'number') || (typeof a === 'string' && typeof b === 'string')) return a < b ? -1 : a > b ? 1 : 0; return bad('เปรียบเทียบได้เฉพาะเลขกับเลข หรือข้อความกับข้อความ'); }
function add(a, b) { const ta = typeof a, tb = typeof b; if ((ta !== 'number' && ta !== 'string') || (tb !== 'number' && tb !== 'string')) bad('บวกได้เฉพาะเลขและข้อความ'); return a + b; }
const eq = (a, b) => a === b;

// ---------- แปลงนิพจน์เป็นฟังก์ชัน ----------
function compileExpr(src) {
  if (typeof src === 'boolean') return () => src;
  if (typeof src !== 'string') throw new Error('กฎต้องเป็นข้อความหรือค่าจริงเท็จ');
  const T = tokenize(src); let p = 0;
  const peek = v => T[p] && T[p].t === 'op' && T[p].v === v;
  const eat = v => { if (!peek(v)) throw new Error('กฎผิดรูป ต้องมี ' + v + ' ใน: ' + src); p++; };
  const ternary = () => { const c = or(); if (!peek('?')) return c; p++; const a = ternary(); eat(':'); const b = ternary(); return x => bool(c(x)) ? a(x) : b(x); };
  const or = () => { let l = and(); while (peek('||')) { p++; const a = l, r = and(); l = x => bool(a(x)) || bool(r(x)); } return l; };
  const and = () => { let l = equality(); while (peek('&&')) { p++; const a = l, r = equality(); l = x => bool(a(x)) && bool(r(x)); } return l; };
  const equality = () => { let l = rel(); for (; ;) { const neg = peek('!=') || peek('!=='); if (!(neg || peek('==') || peek('==='))) return l; p++; const a = l, r = rel(); l = neg ? x => !eq(a(x), r(x)) : x => eq(a(x), r(x)); } };
  const rel = () => { let l = additive(); for (; ;) { const o = T[p] && T[p].t === 'op' ? T[p].v : ''; if (!['<', '>', '<=', '>='].includes(o)) return l; p++; const a = l, r = additive(); l = o === '<' ? x => cmp(a(x), r(x)) < 0 : o === '>' ? x => cmp(a(x), r(x)) > 0 : o === '<=' ? x => cmp(a(x), r(x)) <= 0 : x => cmp(a(x), r(x)) >= 0; } };
  const additive = () => { let l = mult(); for (; ;) { if (peek('+')) { p++; const a = l, r = mult(); l = x => add(a(x), r(x)); } else if (peek('-')) { p++; const a = l, r = mult(); l = x => num(a(x)) - num(r(x)); } else return l; } };
  const mult = () => { let l = unary(); for (; ;) { const o = T[p] && T[p].t === 'op' ? T[p].v : ''; if (!['*', '/', '%'].includes(o)) return l; p++; const a = l, r = unary(); l = o === '*' ? x => num(a(x)) * num(r(x)) : o === '/' ? x => num(a(x)) / num(r(x)) : x => num(a(x)) % num(r(x)); } };
  const unary = () => { if (peek('!')) { p++; const a = unary(); return x => !bool(a(x)); } if (peek('-')) { p++; const a = unary(); return x => -num(a(x)); } return postfix(); };
  const args = () => { const L = []; eat('('); if (!peek(')')) { for (; ;) { L.push(ternary()); if (peek(',')) { p++; continue; } break; } } eat(')'); return L; };
  const postfix = () => {
    let l = primary();
    for (; ;) {
      if (peek('.')) {
        p++; const t = T[p++]; if (!t || t.t !== 'id') throw new Error('กฎผิดรูปหลังจุด ใน: ' + src); const name = t.v, a = l;
        if (peek('(')) { const A = args(); l = x => callMethod(a(x), name, A.map(f => f(x))); } else l = x => member(a(x), name);
      } else if (peek('[')) { p++; const k = ternary(), a = l; eat(']'); l = x => member(a(x), String(k(x))); }
      else return l;
    }
  };
  const primary = () => {
    const t = T[p++]; if (!t) throw new Error('กฎจบก่อนกำหนด: ' + src);
    if (t.t === 'num' || t.t === 'str' || t.t === 're') { const v = t.v; return () => v; }
    if (t.t === 'id') {
      const n = t.v;
      if (n === 'true') return () => true; if (n === 'false') return () => false; if (n === 'null') return () => null;
      if (n === 'auth') return x => x.auth; if (n === 'now') return x => x.now; if (n === 'data') return x => x.data; if (n === 'newData') return x => x.newData; if (n === 'root') return x => x.root;
      if (n[0] === '$') return x => { const v = x.vars[n]; if (v === undefined) bad('ไม่รู้จัก ' + n); return v; };
      throw new Error('ไม่รู้จักชื่อ ' + n + ' ในกฎ: ' + src);
    }
    if (t.t === 'op' && t.v === '(') { const e = ternary(); eat(')'); return e; }
    if (t.t === 'op' && t.v === '[') { const L = []; if (!peek(']')) { for (; ;) { L.push(ternary()); if (peek(',')) { p++; continue; } break; } } eat(']'); return x => L.map(f => f(x)); }
    throw new Error('กฎผิดรูปที่ ' + JSON.stringify(t.v) + ' ใน: ' + src);
  };
  const f = ternary(); if (p !== T.length) throw new Error('กฎมีส่วนเกิน: ' + src);
  return f;
}

function compileTree(n, where) {
  if (!n || typeof n !== 'object' || Array.isArray(n)) throw new Error('โหนดกฎต้องเป็นวัตถุ ที่ ' + where);
  const node = { r: null, w: null, v: null, kids: new Map(), wild: null, wildName: null, idx: null };
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (k === '.read') node.r = compileExpr(v); else if (k === '.write') node.w = compileExpr(v); else if (k === '.validate') node.v = compileExpr(v);
    else if (k === '.indexOn') node.idx = [].concat(v);
    else if (k[0] === '.') throw new Error('ไม่รู้จักคำสั่งกฎ ' + k + ' ที่ ' + where);
    else if (k[0] === '$') { if (node.wild) throw new Error('มีตัวแปรสองตัวในชั้นเดียว ที่ ' + where); node.wildName = k; node.wild = compileTree(v, where + '/' + k); }
    else node.kids.set(k, compileTree(v, where + '/' + k));
  }
  return node;
}

const isPrefix = (a, b) => { if (a.length > b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
const dig = (v, rel) => { for (const k of rel) { if (v === null || typeof v !== 'object' || !Object.prototype.hasOwnProperty.call(v, k)) return null; v = v[k]; if (v === undefined) return null; } return v; };

// สภาพข้อมูลก่อนและหลังการเขียนหนึ่งครั้ง (ops ไม่ซ้อนทับกัน ตรวจแล้วก่อนเรียก)
class Ev {
  constructor(store, ops) { this.s = store; this.ops = ops; }
  oldLeaf(path) { return this.s.leaf(path); }
  newLeaf(path) {
    let under = null;
    for (const op of this.ops) {
      if (isPrefix(op.p, path)) { const v = dig(op.v, path.slice(op.p.length)); return v === null ? null : (typeof v === 'object' ? OBJ : v); }
      if (isPrefix(path, op.p)) (under = under || []).push(op);
    }
    if (!under) return this.s.leaf(path);
    if (under.some(op => op.v !== null)) return OBJ;
    return this.afterDelete(path, under);
  }
  afterDelete(path, dels) {
    const old = this.s.leaf(path); if (old !== OBJ) return old;
    for (const k of this.s.keys(path)) {
      const cp = path.concat(k), rel = dels.filter(op => isPrefix(cp, op.p));
      if (!rel.length) return OBJ;
      if (rel.some(op => op.p.length === cp.length)) continue;
      if (this.afterDelete(cp, rel) !== null) return OBJ;
    }
    return null;
  }
}

class Rules {
  constructor(json) {
    const j = typeof json === 'string' ? JSON.parse(json) : json;
    if (!j || !j.rules) throw new Error('ไฟล์กฎต้องมี rules');
    this.root = compileTree(j.rules, ''); this.src = j.rules;
    this.errs = 0; // ข้อผิดพลาดที่ไม่ใช่เรื่องชนิดข้อมูล (บั๊กของตัวประเมิน) นับไว้ให้ตัวตรวจดู
  }
  test(f, c) { try { return f(c) === true; } catch (e) { if (!(e instanceof RuleError)) { this.errs++; this.lastErr = String(e && e.stack || e); } return false; } }
  canRead(store, auth, now, path) {
    const ev = new Ev(store, []), root = new Snap(ev, [], false), vars = {}; let node = this.root;
    for (let d = 0; ; d++) {
      if (node.r) { const s = new Snap(ev, path.slice(0, d), false); if (this.test(node.r, { auth, now, vars, data: s, newData: s, root })) return true; }
      if (d === path.length) return false;
      const k = path[d]; let nx = node.kids.get(k); if (!nx && node.wild) { vars[node.wildName] = k; nx = node.wild; }
      if (!nx) return false; node = nx;
    }
  }
  // คืน null = ผ่าน หรือ {at:[ทางเดิน], why:'write'|'validate'}
  checkWrite(store, auth, now, ops) {
    const ev = new Ev(store, ops), root = new Snap(ev, [], false);
    for (const op of ops) {
      const path = op.p, vars = {}; let node = this.root, perm = false;
      for (let d = 0; ; d++) {
        if (node) {
          const p = path.slice(0, d), c = { auth, now, vars, data: new Snap(ev, p, false), newData: new Snap(ev, p, true), root };
          if (!perm && node.w && this.test(node.w, c)) perm = true;
          if (node.v && ev.newLeaf(p) !== null && !this.test(node.v, c)) return { at: p, why: 'validate' };
        }
        if (d === path.length) break;
        let nx = null; if (node) { const k = path[d]; nx = node.kids.get(k); if (!nx && node.wild) { vars[node.wildName] = k; nx = node.wild; } }
        node = nx || null;
      }
      if (!perm) return { at: path, why: 'write' };
      if (node && op.v !== null && typeof op.v === 'object') { const b = this.deep(ev, auth, now, root, node, path, op.v, vars); if (b) return b; }
    }
    return null;
  }
  deep(ev, auth, now, root, node, path, val, vars) {
    for (const k of Object.keys(val)) {
      let nx = node.kids.get(k), vs = vars;
      if (!nx && node.wild) { vs = Object.assign({}, vars); vs[node.wildName] = k; nx = node.wild; }
      if (!nx) continue;
      const p = path.concat(k);
      if (nx.v && !this.test(nx.v, { auth, now, vars: vs, data: new Snap(ev, p, false), newData: new Snap(ev, p, true), root })) return { at: p, why: 'validate' };
      const cv = val[k];
      if (cv !== null && typeof cv === 'object') { const b = this.deep(ev, auth, now, root, nx, p, cv, vs); if (b) return b; }
    }
    return null;
  }
}

module.exports = { Rules, OBJ, RuleError, compileExpr, tokenize, isPrefix, dig };
