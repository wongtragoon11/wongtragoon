// page-side runtime for fake Firebase (installed via addInitScript). test-only. จาก reports/test-harness-r194.md
(() => {
  if (window.__FFB) return;
  const call = (op, a) => window.__ffb(op, JSON.parse(JSON.stringify(a === undefined ? {} : a, (k, v) => v === undefined ? null : v)));
  const cbs = new Map();
  window.__ffbEv = p => { const f = cbs.get(p.id); if (f) f(p); };
  const norm = p => String(p == null ? '' : p).split('/').filter(Boolean).join('/');
  const RTDB = { _t: 'db' };
  const mkRef = path => {
    path = norm(path);
    const ks = path ? path.split('/') : [];
    const r = { _t: 'ref', path, key: ks.length ? ks[ks.length - 1] : null, toString() { return 'https://fake/' + path }, toJSON() { return this.toString() } };
    Object.defineProperty(r, 'parent', { get() { return ks.length ? mkRef(ks.slice(0, -1).join('/')) : null } });
    Object.defineProperty(r, 'root', { get() { return mkRef('') } });
    r.ref = r;
    return r;
  };
  const getChild = (val, p) => { let v = val; for (const k of norm(p).split('/').filter(Boolean)) { if (v == null || typeof v !== 'object') return null; v = v[k]; if (v === undefined) return null; } return v === undefined ? null : v; };
  const mkSnap = (path, val, keys) => {
    val = val === undefined ? null : val;
    const ks = keys || (val && typeof val === 'object' ? Object.keys(val).sort() : []);
    const s = {
      key: mkRef(path).key, ref: mkRef(path),
      val: () => val == null ? null : JSON.parse(JSON.stringify(val)),
      exportVal() { return this.val() }, toJSON() { return this.val() },
      exists: () => val !== null,
      child: p => mkSnap(norm(path + '/' + p), getChild(val, p)),
      hasChild: p => getChild(val, p) !== null,
      hasChildren: () => !!(val && typeof val === 'object' && Object.keys(val).length),
      forEach(cb) { if (!val || typeof val !== 'object') return false; for (const k of ks) { if (!(k in val)) continue; if (cb(mkSnap(path + '/' + k, val[k])) === true) return true; } return false; },
    };
    Object.defineProperty(s, 'size', { get() { return val && typeof val === 'object' ? Object.keys(val).length : 0 } });
    s.numChildren = () => s.size;
    return s;
  };
  const qOf = r => r && r._t === 'query' ? { path: r.ref.path, q: r.q } : { path: r.path, q: null };
  const sub = (kind, r, cb, err, opts) => {
    if (typeof err === 'object' && err) { opts = err; err = null; }
    const { path, q } = qOf(r);
    let id = null, dead = false, once = opts && opts.onlyOnce;
    const h = p => {
      if (dead) return;
      try {
        if (p.t === 'value') cb(mkSnap(path, p.val, p.keys));
        else if (p.t === 'child') cb(mkSnap(p.path, p.val), null);
      } catch (e) { console.error(e); }
      if (once) un();
    };
    const un = () => { dead = true; if (id != null) { cbs.delete(id); call('unlisten', { id }); } };
    call('listen', { path, kind, q }).then(i => { if (i === -1) { dead = true; if (typeof err === 'function') try { err(new Error('permission_denied')) } catch (e) {} return; } id = i; if (dead) { call('unlisten', { id }); return; } cbs.set(i, h); });
    return un;
  };
  const SV = { '.sv': 'timestamp' };
  const db = {
    getDatabase: () => RTDB,
    ref: (d, p) => mkRef(p || ''),
    child: (r, p) => mkRef(r.path + '/' + p),
    query: (r, ...c) => ({ _t: 'query', ref: r.ref && r._t === 'query' ? r.ref : r, q: (r.q || []).concat(c) }),
    orderByChild: k => ({ t: 'orderByChild', k }), orderByKey: () => ({ t: 'orderByKey' }), orderByValue: () => ({ t: 'orderByValue' }),
    startAt: v => ({ t: 'startAt', v }), endAt: v => ({ t: 'endAt', v }), equalTo: v => ({ t: 'equalTo', v }),
    startAfter: v => ({ t: 'startAt', v }), endBefore: v => ({ t: 'endAt', v }),
    limitToLast: n => ({ t: 'limitToLast', n }), limitToFirst: n => ({ t: 'limitToFirst', n }),
    get: async r => { const { path, q } = qOf(r); const c = await call('get', { path, q }); return mkSnap(path, c.val, c.keys); },
    set: (r, val) => call('set', { path: r.path, val }).then(() => undefined),
    update: (r, val) => call('update', { path: r.path, val }).then(() => undefined),
    remove: r => call('remove', { path: r.path }).then(() => undefined),
    push: (r, val) => { const k = '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); const nr = mkRef(r.path + '/' + k); const p = val === undefined ? Promise.resolve() : call('set', { path: nr.path, val }); nr.then = (a, b) => p.then(() => nr).then(a, b); nr.catch = b => p.catch(b); return nr; },
    onValue: (r, cb, err, o) => sub('value', r, cb, err, o),
    onChildAdded: (r, cb, err, o) => sub('child_added', r, cb, err, o),
    onChildChanged: (r, cb, err, o) => sub('child_changed', r, cb, err, o),
    onChildRemoved: (r, cb, err, o) => sub('child_removed', r, cb, err, o),
    off: () => {},
    onDisconnect: r => ({
      set: v => call('od', { cmd: 'set', path: r.path, val: v }), remove: () => call('od', { cmd: 'remove', path: r.path }),
      update: v => call('od', { cmd: 'update', path: r.path, val: v }), cancel: () => call('od', { cmd: 'cancel', path: r.path }),
    }),
    serverTimestamp: () => SV,
    increment: n => ({ '.sv': { increment: n } }),
    runTransaction: async (r, fn) => {
      for (let i = 0; i < 10; i++) {
        const base = (await call('tx', { path: r.path })).val;
        const nv = fn(base == null ? null : JSON.parse(JSON.stringify(base)));
        if (nv === undefined) return { committed: false, snapshot: mkSnap(r.path, base) };
        const res = await call('txcommit', { path: r.path, base, val: nv });
        if (res.ok) return { committed: true, snapshot: mkSnap(r.path, res.val) };
      }
      throw new Error('transaction failed');
    },
    goOffline: () => { call('goOffline', {}) }, goOnline: () => { call('goOnline', {}) },
    connectDatabaseEmulator: () => {},
  };
  const authListeners = [];
  const APP0 = { name: '[DEFAULT]', options: {} };
  const AUTH = { app: APP0, currentUser: null, languageCode: null, authStateReady: () => Promise.resolve(), onAuthStateChanged: cb => { authListeners.push(cb); setTimeout(() => cb(AUTH.currentUser), 0); return () => {} } };
  const mkUser = u => ({ uid: u.uid, email: u.email, emailVerified: true, getIdToken: async () => 'tok', reload: async () => {} });
  const setUser = u => { AUTH.currentUser = u ? mkUser(u) : null; authListeners.forEach(f => { try { f(AUTH.currentUser) } catch (e) {} }); return AUTH.currentUser; };
  const authErr = c => { const e = new Error(c); e.code = c; return e; };
  window.__FFB_AUTH = AUTH; window.__FFB_SETUSER = setUser;
  const auth = {
    getAuth: a => { AUTH.app = a || APP0; return AUTH; }, // รอบ 291 (B291-13): ของจริงมี auth.app และค่าตั้งของเกมอยู่ใน app.options เดิมตัวจำลองไม่มี ชุดทดสอบเพลงจึงต้องใส่กุญแจปลอมเอง
    createUserWithEmailAndPassword: async (a, email, pw) => { const r = await call('auth.create', { email, pw }); if (r.err) throw authErr(r.err); return { user: setUser(r) }; },
    signInWithEmailAndPassword: async (a, email, pw) => { const r = await call('auth.signin', { email, pw }); if (r.err) throw authErr(r.err); return { user: setUser(r) }; },
    signOut: async () => { setUser(null) },
    onAuthStateChanged: (a, cb) => AUTH.onAuthStateChanged(cb),
    setPersistence: async () => {}, browserLocalPersistence: {}, browserSessionPersistence: {}, inMemoryPersistence: {},
    sendPasswordResetEmail: async (a, email, acs) => { const r = await call('auth.reset', { email, acs: acs || null, lang: AUTH.languageCode || null }); if (r.err) throw authErr(r.err); },
    updatePassword: async (u, pw) => { const r = await call('auth.updpw', { email: u.email, pw }); if (r.err) throw authErr(r.err); },
    reauthenticateWithCredential: async (u, cred) => { const r = await call('auth.reauth', { email: cred.email, pw: cred.pw }); if (r.err) throw authErr(r.err); return { user: u }; },
    verifyPasswordResetCode: async (a, code) => { const r = await call('auth.oobVerify', { code }); if (r.err) throw authErr(r.err); return r.email; },
    confirmPasswordReset: async (a, code, pw) => { const r = await call('auth.oobConfirm', { code, pw }); if (r.err) throw authErr(r.err); },
    checkActionCode: async (a, code) => { const r = await call('auth.oobCheck', { code }); if (r.err) throw authErr(r.err); return { operation: r.operation, data: { email: r.email, previousEmail: r.prev || null } }; },
    applyActionCode: async (a, code) => { const r = await call('auth.oobApply', { code }); if (r.err) throw authErr(r.err); },
    EmailAuthProvider: { PROVIDER_ID: 'password', credential: (email, pw) => ({ email, pw, providerId: 'password' }) }, sendEmailVerification: async () => {},
  };
  const FS = { _t: 'fs' };
  const fsSnap = (path, r) => ({ id: path.split('/').pop(), ref: { path }, exists: () => !!r.exists, data: () => r.exists ? JSON.parse(JSON.stringify(r.data)) : undefined, get: k => r.exists && r.data ? r.data[k] : undefined });
  const fs = {
    getFirestore: () => FS,
    doc: (d, ...p) => ({ _t: 'doc', path: norm(p.join('/')), id: p[p.length - 1] }),
    getDoc: async r => fsSnap(r.path, await call('fs.get', { path: r.path })),
    setDoc: async (r, data, o) => { await call('fs.set', { path: r.path, data, merge: !!(o && o.merge) }) },
    updateDoc: async (r, data) => { await call('fs.set', { path: r.path, data, merge: true }) },
    deleteDoc: async r => { await call('fs.del', { path: r.path }) },
    onSnapshot: (r, cb, err) => { let id = null, dead = false; call('fs.listen', { path: r.path }).then(i => { id = i; if (dead) { call('unlisten', { id }); return; } cbs.set(i, p => { if (!dead) try { cb(fsSnap(r.path, p)) } catch (e) { console.error(e) } }) }); return () => { dead = true; if (id != null) { cbs.delete(id); call('unlisten', { id }) } } },
    runTransaction: async (d, fn) => {
      const writes = [];
      const tx = { get: async r => fsSnap(r.path, await call('fs.get', { path: r.path })), set: (r, data, o) => { writes.push(['set', r, data, o]); return tx }, update: (r, data) => { writes.push(['set', r, data, { merge: true }]); return tx }, delete: r => { writes.push(['del', r]); return tx } };
      const out = await fn(tx);
      for (const w of writes) { if (w[0] === 'del') await call('fs.del', { path: w[1].path }); else await call('fs.set', { path: w[1].path, data: w[2], merge: !!(w[3] && w[3].merge) }); }
      return out;
    },
    serverTimestamp: () => Date.now(),
  };
  const app = { initializeApp: c => { APP0.options = c || {}; return APP0; }, getApp: () => APP0, getApps: () => [APP0] };
  window.__FFB = { db, auth, fs, app };
})();
