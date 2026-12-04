// Fake Firebase hub for testing (test-only, never shipped). ย่อจาก reports/test-harness-r194.md (ตัดส่วนรหัสในลิงก์อีเมลที่ชุดทดสอบรอบ 201 ไม่ใช้)
// รอบ 201: เพิ่ม hub.deny (รายการคำขึ้นต้นของช่องที่จำลองว่ากฎฐานข้อมูลไม่อนุญาต) เพื่อทดสอบกรณีผู้บงการยังไม่ได้วางกฎใหม่
'use strict';
const norm = p => String(p == null ? '' : p).split('/').filter(Boolean).join('/');
const parts = p => norm(p) === '' ? [] : norm(p).split('/');
const clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const sleep = ms => new Promise(r => setTimeout(r, ms));
class Hub {
  constructor() { this.root = {}; this.docs = {}; this.users = {}; this.lst = new Map(); this.disc = new Map(); this.nid = 1; this.log = []; this.pages = new Set(); this.offline = new Set(); this.writes = 0; this.wlog = [];
    this.resets = []; this.authCalls = []; this.deny = []; this.denied = 0; this.uidOf = new Map(); }
  getAt(path) { let n = this.root; for (const k of parts(path)) { if (!isObj(n) && !Array.isArray(n)) return null; n = n[k]; if (n === undefined) return null; } return n === undefined ? null : n; }
  resolveSv(v) {
    if (isObj(v)) { if (v['.sv'] === 'timestamp' && Object.keys(v).length === 1) return Date.now(); if (isObj(v['.sv']) && 'increment' in v['.sv']) return v; const o = {}; for (const k of Object.keys(v)) { const r = this.resolveSv(v[k]); if (r !== null && r !== undefined) o[k] = r; } return Object.keys(o).length ? o : null; }
    if (Array.isArray(v)) { const o = {}; v.forEach((x, i) => { const r = this.resolveSv(x); if (r !== null && r !== undefined) o[i] = r; }); return Object.keys(o).length ? o : null; }
    return v === undefined ? null : v;
  }
  setAt(path, val) {
    const ps = parts(path);
    if (isObj(val) && isObj(val['.sv']) && 'increment' in val['.sv']) { const cur = this.getAt(path); val = (typeof cur === 'number' ? cur : 0) + (+val['.sv'].increment || 0); }
    val = this.resolveSv(clone(val));
    if (ps.length === 0) { this.root = isObj(val) ? val : {}; return; }
    let n = this.root; const chain = [];
    for (let i = 0; i < ps.length - 1; i++) { chain.push([n, ps[i]]); if (!isObj(n[ps[i]])) { if (val === null) return; n[ps[i]] = {}; } n = n[ps[i]]; }
    const last = ps[ps.length - 1];
    if (val === null) delete n[last]; else n[last] = val;
    for (let i = chain.length - 1; i >= 0; i--) { const [p, k] = chain[i]; if (isObj(p[k]) && Object.keys(p[k]).length === 0) delete p[k]; else break; }
  }
  isDenied(p) { p = norm(p); return this.deny.some(d => p === d || p.startsWith(d + '/')); }
  write(ops, page) {
    const before = new Map();
    for (const [id, L] of this.lst) before.set(id, L.kind === 'fs' || L.kind === 'info' ? null : this.snapOf(L));
    for (const [p, v] of ops) { this.setAt(p, v); this.wlog.push([Date.now(), norm(p)]); if (this.wlog.length > 20000) this.wlog.splice(0, 5000); }
    this.writes++;
    for (const [id, L] of this.lst) { if (L.kind === 'fs' || L.kind === 'info') continue; this.diffEmit(id, L, before.get(id)); }
  }
  snapOf(L) {
    const v = clone(this.getAt(L.path));
    if (!L.q || !isObj(v)) return { val: v, keys: isObj(v) ? Object.keys(v).sort() : null };
    let ks = Object.keys(v); const q = L.q; const ob = q.find(c => c.t === 'orderByChild');
    const cv = k => ob ? (isObj(v[k]) ? v[k][ob.k] : undefined) : k;
    const cmp = (a, b) => { const x = cv(a), y = cv(b); if (x === y) return a < b ? -1 : 1; if (x === undefined || x === null) return -1; if (y === undefined || y === null) return 1; return x < y ? -1 : 1; };
    ks.sort(cmp);
    for (const c of q) {
      if (c.t === 'startAt') ks = ks.filter(k => { const x = cv(k); return x !== undefined && x !== null && x >= c.v; });
      if (c.t === 'endAt') ks = ks.filter(k => { const x = cv(k); return x !== undefined && x !== null && x <= c.v; });
      if (c.t === 'equalTo') ks = ks.filter(k => cv(k) === c.v);
      if (c.t === 'limitToLast') ks = ks.slice(-c.n);
      if (c.t === 'limitToFirst') ks = ks.slice(0, c.n);
    }
    const o = {}; ks.forEach(k => o[k] = v[k]); return { val: ks.length ? o : null, keys: ks };
  }
  diffEmit(id, L, prev) {
    const cur = this.snapOf(L);
    if (L.kind === 'value') { if (JSON.stringify(cur) !== JSON.stringify(prev)) this.emit(L, { t: 'value', path: L.path, val: cur.val, keys: cur.keys }); }
    else if (L.kind === 'child_added') { const pk = new Set(prev && prev.keys ? prev.keys : []); (cur.keys || []).forEach(k => { if (!pk.has(k)) this.emit(L, { t: 'child', path: L.path + '/' + k, key: k, val: cur.val[k] }); }); }
    else if (L.kind === 'child_changed') { const pv = prev && prev.val ? prev.val : {}; (cur.keys || []).forEach(k => { if (k in pv && JSON.stringify(pv[k]) !== JSON.stringify(cur.val[k])) this.emit(L, { t: 'child', path: L.path + '/' + k, key: k, val: cur.val[k] }); }); }
    else if (L.kind === 'child_removed') { const cv = cur.val || {}; (prev && prev.keys || []).forEach(k => { if (!(k in cv)) this.emit(L, { t: 'child', path: L.path + '/' + k, key: k, val: prev.val[k] }); }); }
  }
  emit(L, payload, force) {
    if (this.offline.has(L.page) && !force) return;
    payload.id = L.id;
    L.page.evaluate(p => { try { window.__ffbEv && window.__ffbEv(p) } catch (e) { console.error('ffbEv', e && e.message) } }, payload).catch(() => {});
  }
  setOffline(page, off, viaClient) {
    if (!viaClient) { this.forced = this.forced || new Set(); if (off) this.forced.add(page); else this.forced.delete(page); }
    if (off) this.offline.add(page); else this.offline.delete(page);
    for (const [, L] of this.lst) if (L.page === page && L.kind === 'info' && L.path === '.info/connected') this.emit(L, { t: 'value', path: L.path, val: !off, keys: null }, true);
    if (!off) { for (const [id, L] of this.lst) if (L.page === page && L.kind === 'value') { const c = this.snapOf(L); this.emit(L, { t: 'value', path: L.path, val: c.val, keys: c.keys }); } }
  }
  listen(page, a) {
    const id = this.nid++;
    const L = { id, page, path: norm(a.path), kind: a.kind, q: a.q || null };
    if (L.path === '.info/serverTimeOffset' || L.path === '.info/connected') {
      L.kind = 'info'; this.lst.set(id, L);
      setTimeout(() => this.emit(L, { t: 'value', path: L.path, val: L.path === '.info/connected' ? !this.offline.has(page) : 0, keys: null }, true), 5);
      return id;
    }
    this.lst.set(id, L);
    const cur = this.snapOf(L);
    setTimeout(() => { if (!this.lst.has(id)) return; if (L.kind === 'value') this.emit(L, { t: 'value', path: L.path, val: cur.val, keys: cur.keys }); else if (L.kind === 'child_added') (cur.keys || []).forEach(k => this.emit(L, { t: 'child', path: L.path + '/' + k, key: k, val: cur.val[k] })); }, 1);
    return id;
  }
  async handle(page, op, a) {
    this.pages.add(page);
    const off = this.offline.has(page);
    const netOps = ['get', 'set', 'update', 'remove', 'tx', 'txcommit', 'fs.get', 'fs.set', 'fs.del'];
    if (off && netOps.includes(op)) { await sleep(300); throw new Error('offline: client is offline'); }
    if (this.deny.length && ['get', 'set', 'remove', 'tx', 'txcommit', 'listen'].includes(op) && this.isDenied(a.path)) { this.denied++; if (op === 'listen') return -1; throw new Error('PERMISSION_DENIED: Permission denied'); }
    if (this.deny.length && op === 'update' && Object.keys(a.val || {}).some(k => this.isDenied(norm(a.path) + '/' + norm(k)))) { this.denied++; throw new Error('PERMISSION_DENIED: Permission denied'); }
    if (this.slow && this.slow.ops.includes(op) && a && typeof a.path === 'string' && norm(a.path).startsWith(this.slow.pre)) await sleep(this.slow.ms);
    switch (op) {
      case 'get': { if (norm(a.path) === '.info/serverTimeOffset') return { val: 0, keys: null }; return this.snapOf({ path: norm(a.path), q: a.q }); }
      case 'set': this.write([[a.path, a.val]], page); return true;
      case 'update': { const ops = Object.keys(a.val || {}).map(k => [norm(a.path) + '/' + norm(k), a.val[k]]); this.write(ops, page); return true; }
      case 'remove': this.write([[a.path, null]], page); return true;
      case 'tx': return { val: clone(this.getAt(a.path)) };
      case 'txcommit': { const cur = JSON.stringify(clone(this.getAt(a.path))); if (cur !== JSON.stringify(a.base)) return { ok: false, val: JSON.parse(cur) }; this.write([[a.path, a.val]], page); return { ok: true, val: clone(this.getAt(a.path)) }; }
      case 'listen': return this.listen(page, a);
      case 'unlisten': this.lst.delete(a.id); return true;
      case 'od': { const L = this.disc.get(page) || []; if (a.cmd === 'cancel') { this.disc.set(page, L.filter(x => x.path !== norm(a.path) && !x.path.startsWith(norm(a.path) + '/'))); } else { L.push({ cmd: a.cmd, path: norm(a.path), val: a.val }); this.disc.set(page, L); } return true; }
      case 'goOffline': this.setOffline(page, true, 1); return true;
      case 'goOnline': if (!(this.forced && this.forced.has(page))) this.setOffline(page, false, 1); return true;
      case 'auth.create': { const e = String(a.email).toLowerCase(); if (this.users[e]) return { err: 'auth/email-already-in-use' }; const uid = 'u' + Math.random().toString(36).slice(2, 12); this.users[e] = { uid, pw: a.pw }; return { uid, email: e }; }
      case 'auth.signin': { const e = String(a.email).toLowerCase(); const u = this.users[e]; if (!u || u.pw !== a.pw) return { err: 'auth/invalid-credential' }; return { uid: u.uid, email: e }; }
      case 'auth.reauth': { const e = String(a.email).toLowerCase(); const u = this.users[e]; if (!u || u.pw !== a.pw) return { err: 'auth/invalid-credential' }; return { ok: 1 }; }
      case 'auth.updpw': { const e = String(a.email).toLowerCase(); const u = this.users[e]; if (!u) return { err: 'auth/user-not-found' }; if (String(a.pw).length < 6) return { err: 'auth/weak-password' }; u.pw = a.pw; return { ok: 1 }; }
      case 'auth.reset': { this.resets.push({ email: String(a.email), t: Date.now() }); return { ok: 1 }; }
      case 'auth.oobVerify': case 'auth.oobConfirm': case 'auth.oobCheck': case 'auth.oobApply': return { err: 'auth/invalid-action-code' };
      case 'fs.get': return { exists: this.docs[a.path] !== undefined, data: clone(this.docs[a.path]) };
      case 'fs.set': { const p = a.path; this.docs[p] = a.merge && isObj(this.docs[p]) ? Object.assign({}, this.docs[p], a.data) : clone(a.data); this.fsEmit(p); return true; }
      case 'fs.del': delete this.docs[a.path]; this.fsEmit(a.path); return true;
      case 'fs.listen': { const id = this.nid++; const L = { id, page, kind: 'fs', path: a.path }; this.lst.set(id, L); setTimeout(() => this.fsEmitOne(L), 1); return id; }
      case 'log': this.log.push(a); return true;
    }
    throw new Error('ffb op ' + op);
  }
  fsEmit(p) { for (const [, L] of this.lst) if (L.kind === 'fs' && L.path === p) this.fsEmitOne(L); }
  fsEmitOne(L) { this.emit(L, { t: 'fs', exists: this.docs[L.path] !== undefined, data: clone(this.docs[L.path]) }); }
  disconnect(page) {
    const L = this.disc.get(page) || []; this.disc.delete(page);
    for (const [id, l] of [...this.lst]) if (l.page === page) this.lst.delete(id);
    const ops = [];
    for (const d of L) { if (d.cmd === 'set') ops.push([d.path, d.val]); else if (d.cmd === 'remove') ops.push([d.path, null]); else if (d.cmd === 'update') Object.keys(d.val || {}).forEach(k => ops.push([d.path + '/' + norm(k), d.val[k]])); }
    if (ops.length) this.write(ops, null);
  }
}
module.exports = { Hub, norm };
