// thai-db.js ตัวเชื่อมฐานข้อมูลของเซิร์ฟเวอร์ไทย (รอบ 267)
// ใช้แทนโมดูล firebase-database.js: ชื่อคำสั่งและลักษณะการทำงานเหมือนกัน ตัวเกมจึงเรียกใช้ได้ทันทีโดยไม่ต้องแก้ระบบออนไลน์ทีละระบบ
// เชื่อมสดด้วย WebSocket ไปที่เซิร์ฟเวอร์ไทย ส่งบัตรผ่านของระบบบัญชีเดิม (Firebase Auth) ให้เซิร์ฟเวอร์ตรวจ
// เซิร์ฟเวอร์ส่งมาเฉพาะส่วนที่เปลี่ยนของช่องที่เครื่องนี้ฟังอยู่ ตัวเชื่อมเก็บสำเนาไว้ในเครื่องแล้วประกอบเป็นข้อมูลเต็มให้เกม (กฎเหล็กข้อ 13)
// ไฟล์นี้ไม่มีความลับ และไม่ได้อยู่ในโซนหวงห้าม วิธีทำงานฝั่งเซิร์ฟเวอร์ดู server/README.md

const INT_KEY = /^(0|[1-9]\d*)$/;
const nameCmp = (a, b) => { const ia = INT_KEY.test(a), ib = INT_KEY.test(b); if (ia && ib) { const d = Number(a) - Number(b); return d || (a.length - b.length); } if (ia) return -1; if (ib) return 1; return a < b ? -1 : a > b ? 1 : 0; };
const rank = v => v === null || v === undefined ? 0 : v === false ? 1 : v === true ? 2 : typeof v === 'number' ? 3 : typeof v === 'string' ? 4 : 5;
const valCmp = (a, b) => { const ra = rank(a), rb = rank(b); if (ra !== rb) return ra - rb; if (ra === 3 || ra === 4) return a < b ? -1 : a > b ? 1 : 0; return 0; };
const norm = p => String(p == null ? '' : p).split('/').filter(Boolean).join('/');
const isObj = v => v !== null && typeof v === 'object';
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const dig = (v, p) => { for (const k of norm(p).split('/').filter(Boolean)) { if (!isObj(v) || !own(v, k)) return null; v = v[k]; if (v === undefined) return null; } return v === undefined ? null : v; };
const deepEq = (a, b) => { if (a === b) return true; if (!isObj(a) || !isObj(b)) return false; const ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false; for (const k of ka) { if (!(k in b) || !deepEq(a[k], b[k])) return false; } return true; };
// ค่าที่ส่งให้เกม: สำเนาใหม่ทุกครั้ง และวัตถุที่ชื่อช่องเป็นเลขเรียงกันถูกแปลงเป็นรายการ แบบเดียวกับ Realtime Database
const exportVal = v => {
  if (!isObj(v)) return v === undefined ? null : v;
  const ks = Object.keys(v); let allInt = ks.length > 0, max = -1;
  for (const k of ks) { if (INT_KEY.test(k)) { const n = Number(k); if (n > max) max = n; } else { allInt = false; break; } }
  if (allInt && max < 2 * ks.length) { const a = []; for (const k of ks) a[k] = exportVal(v[k]); return a; }
  const o = {}; for (const k of ks.sort(nameCmp)) o[k] = exportVal(v[k]); return o;
};
// ตั้งค่าในสำเนาแบบไม่แตะของเดิม (สร้างวัตถุใหม่เฉพาะตามทางเดินที่เปลี่ยน) ค่า null คือลบ และตัดกิ่งว่างทิ้ง
const setIn = (cur, ks, i, v) => {
  if (i === ks.length) return v === undefined ? null : v;
  if (v === null && !isObj(cur)) return cur === undefined ? null : cur; // ลบลูกของค่าที่ไม่มีลูก = ไม่มีอะไรเปลี่ยน (เหมือนเซิร์ฟเวอร์และ Realtime Database)
  const o = isObj(cur) ? Object.assign({}, cur) : {};
  const c = setIn(own(o, ks[i]) ? o[ks[i]] : null, ks, i + 1, v);
  if (c === null || (isObj(c) && !Object.keys(c).length)) delete o[ks[i]]; else o[ks[i]] = c;
  return Object.keys(o).length ? o : null;
};
// ลายนิ้วมือของค่า (ใช้กับ runTransaction): ส่งลายนิ้วมือของค่าที่เครื่องนี้เห็น แทนการส่งค่าเดิมทั้งก้อนกลับไปให้เซิร์ฟเวอร์เทียบ (เซฟก้อนใหญ่ไม่ต้องวิ่งไปมาหลายรอบ กฎเหล็กข้อ 13)
// ต้องคิดแบบเดียวกันทุกตัวอักษรกับ server/src/core.js (ชุดทดสอบ t_srv267 เทียบให้): เรียงชื่อช่อง แล้วคิดเลข 64 บิตจากรหัสตัวอักษร
const canon = v => { if (v === null || v === undefined) return 'null'; if (typeof v !== 'object') return JSON.stringify(v); const ks = Object.keys(v).sort(); let s = '{'; for (let i = 0; i < ks.length; i++) s += (i ? ',' : '') + JSON.stringify(ks[i]) + ':' + canon(v[ks[i]]); return s + '}'; };
const hashVal = v => { const s = canon(v); let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0, ch; i < s.length; i++) { ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return s.length.toString(36) + '.' + (h2 >>> 0).toString(36) + '.' + (h1 >>> 0).toString(36); };
// ข้อความยาวที่เครื่องนี้ส่งเอง เซิร์ฟเวอร์ไม่ส่งย้อนกลับมา (ส่งเครื่องหมาย {".same":เลขคำขอ} แทน) เครื่องนี้หยิบจากสำเนาของคำขอที่ยังรอคำตอบอยู่
const BIG = 512;
const hasBig = (v, d) => typeof v === 'string' ? v.length >= BIG : (isObj(v) && (d | 0) < 3 && Object.keys(v).some(k => hasBig(v[k], (d | 0) + 1)));
const clean = v => v === undefined ? null : JSON.parse(JSON.stringify(v, (k, x) => (x === undefined || (typeof x === 'number' && !Number.isFinite(x))) ? null : x));

const ST = {
  base: '', wsUrl: '', tokenFn: null, ws: null, up: false, started: false, manualOff: false, closed: true, nid: 1, pend: new Map(), groups: new Map(), byTag: new Map(), tagSeq: 1,
  off: 0, offKnown: false, infoConn: new Set(), infoOff: new Set(), waiters: [], retry: 0, rtimer: null, hb: null, tokTimer: null, lastTok: '', lastRx: 0, downAt: 0, upAt: 0, reconnects: 0, rx: 0, tx: 0, lastErr: '', gen: 0, WS: null, firstRes: null, firstRej: null, firstTries: 0, sent: new Map(), sameN: 0, resyncN: 0, rms: new Map(), rmN: 0,
};
const warn = (...a) => { try { console.warn('[thai-db]', ...a); } catch (e) { } };
const safe = (f, ...a) => { try { return f(...a); } catch (e) { try { console.error(e); } catch (x) { } } };
const later = f => setTimeout(f, 0);

// ---------- ภาพข้อมูล (snapshot) ----------
function mkRef(path) {
  path = norm(path); const ks = path ? path.split('/') : [];
  const r = { _t: 'ref', path, key: ks.length ? ks[ks.length - 1] : null, toString() { return ST.base + '/' + path; }, toJSON() { return this.toString(); } };
  Object.defineProperty(r, 'parent', { get() { return ks.length ? mkRef(ks.slice(0, -1).join('/')) : null; } });
  Object.defineProperty(r, 'root', { get() { return mkRef(''); } });
  r.ref = r; return r;
}
function orderKeys(val, q) {
  if (!isObj(val)) return [];
  const ks = Object.keys(val);
  if (!q || q.ob === 'k' || !q.ob) return ks.sort(nameCmp);
  const V = new Map(); for (const k of ks) V.set(k, q.ob === 'v' ? val[k] : dig(val[k], q.ck)); // อ่านค่าที่ใช้เรียงครั้งเดียวต่อแถว
  return ks.sort((a, b) => valCmp(V.get(a), V.get(b)) || nameCmp(a, b));
}
const keyOf = p => { p = norm(p); return p ? p.slice(p.lastIndexOf('/') + 1) : null; };
function mkSnap(path, val, q) {
  val = val === undefined ? null : val;
  const s = {
    key: keyOf(path), get ref() { const r = mkRef(path); Object.defineProperty(s, 'ref', { value: r }); return r; }, priority: null, // รอบ 346: สร้างตัวอ้างอิงเมื่อถูกอ่านเท่านั้น ช่องที่มีหลายพันแถวไม่ต้องสร้างให้ทุกแถว
    val: () => exportVal(val), exportVal() { return exportVal(val); }, toJSON() { return exportVal(val); },
    exists: () => val !== null,
    child: p => mkSnap(norm(path + '/' + p), dig(val, p)),
    hasChild: p => dig(val, p) !== null,
    hasChildren: () => isObj(val) && Object.keys(val).length > 0,
    forEach(cb) { for (const k of orderKeys(val, q)) { if (cb(mkSnap(path + '/' + k, val[k])) === true) return true; } return false; },
  };
  Object.defineProperty(s, 'size', { get() { return isObj(val) ? Object.keys(val).length : 0; } });
  s.numChildren = () => s.size;
  return s;
}

// ---------- การเชื่อมต่อ ----------
function setUp(v) {
  if (ST.up === v) return; ST.up = v;
  if (v) { ST.upAt = Date.now(); ST.retry = 0; const w = ST.waiters; ST.waiters = []; w.forEach(f => safe(f, true)); } else { ST.downAt = Date.now(); for (const g of ST.groups.values()) g.fresh = false; /* สำเนาอาจเก่าแล้ว จนกว่าจะได้ภาพเต็มใหม่หลังต่อกลับ */ }
  for (const cb of [...ST.infoConn]) safe(cb, mkSnap('.info/connected', v));
}
function failPending(msg) { const P = ST.pend; ST.pend = new Map(); ST.sent.clear(); ST.rms.clear(); for (const [, r] of P) { clearTimeout(r.t); r.rej(new Error(msg)); } }
function sendRaw(o) { ST.tx++; ST.ws.send(JSON.stringify(o)); }
function rpc(o, ms) {
  return new Promise((res, rej) => {
    const i = ST.nid++; o.i = i;
    const t = setTimeout(() => { if (ST.pend.delete(i)) { ST.sent.delete(i); rej(new Error('timeout: เซิร์ฟเวอร์ไม่ตอบ')); } }, ms || 20000);
    ST.pend.set(i, { res, rej, t });
    if (o.k === 1) ST.sent.set(i, { p: norm(o.p), v: o.v }); // เก็บสำเนาไว้จนได้คำตอบ (การเปลี่ยนแปลงจากคำขอนี้มาถึงก่อนคำตอบเสมอ)
    try { sendRaw(o); } catch (e) { ST.pend.delete(i); ST.sent.delete(i); clearTimeout(t); rej(new Error('offline: client is offline')); }
  });
}
// คำขอของเกม: ถ้ากำลังต่อใหม่อยู่ รอได้ไม่เกิน 5 วินาที เกมสั่งตัดสายไว้เองรอ 0.3 วินาที เกินนั้นแจ้งว่าออฟไลน์ (เกมมีทางสำรองของตัวเองอยู่แล้ว)
// สายกลับมาก่อนหมดเวลา ทุกคำขอที่รออยู่ถูกส่งตามลำดับที่สั่ง ห้ามมีคำขอที่กำลังจะล้มทั้งที่สายกลับมาแล้ว: เดิมแถวเต็มที่สั่งตอนถูกตัดสายล้มช้ากว่าสายกลับ ก้าวถัดไปคิดว่าแถวส่งแล้ว เซิร์ฟเวอร์จึงปฏิเสธ (B284-05)
// คำขอเขียนที่รอจนหมดเวลา คำขอแก้บางช่อง (upd) ของแถวเดียวกันที่ต่อคิวอยู่หลังต้องล้มตามกัน เพราะแถวที่มันจะแก้ไปไม่ถึง
const under = (p, q) => p === q || p.startsWith(q + '/');
function call(o) {
  if (ST.up) return rpc(o);
  if (ST.closed) return new Promise((_, rej) => setTimeout(() => rej(new Error('offline: client is offline')), 300));
  return new Promise((res, rej) => {
    const f = okUp => { clearTimeout(t); okUp ? rpc(o).then(res, rej) : rej(new Error('offline: client is offline')); }; f.p = norm(o.p || ''); f.w = o.o;
    const t = setTimeout(() => {
      const k = ST.waiters.indexOf(f); if (k < 0) return; const L = ST.waiters.splice(k).slice(1); f(false);
      for (const g of L) if ((f.w === 'set' || f.w === 'upd') && g.w === 'upd' && under(g.p, f.p)) g(false); else ST.waiters.push(g);
    }, ST.manualOff ? 300 : 5000);
    ST.waiters.push(f);
  });
}
async function doAuth() {
  const tok = await ST.tokenFn(); if (!tok) throw new Error('auth: ไม่มีบัตรผ่าน');
  const t0 = Date.now(), r = await rpc({ o: 'auth', t: tok }, 12000);
  ST.lastTok = tok;
  if (r && typeof r.now === 'number') setOff(r.now + (Date.now() - t0) / 2 - Date.now());
  return r;
}
function setOff(v) { v = Math.round(v); const ch = !ST.offKnown || Math.abs(v - ST.off) > 40; ST.off = v; ST.offKnown = true; if (ch) for (const cb of [...ST.infoOff]) safe(cb, mkSnap('.info/serverTimeOffset', ST.off)); }
function schedule() {
  if (ST.closed || ST.manualOff || ST.rtimer) return;
  const d = Math.min(6000, 500 * Math.pow(2, Math.min(ST.retry, 5))) * (0.7 + Math.random() * 0.6); ST.retry++; // ลองต่อใหม่ถี่ขึ้นเรื่อยๆ จนสูงสุดราว 6 วินาที สุ่มเวลาเล็กน้อยไม่ให้ทุกเครื่องต่อพร้อมกัน
  ST.rtimer = setTimeout(() => { ST.rtimer = null; open(); }, d);
}
function open() {
  if (ST.closed || ST.manualOff || ST.ws) return;
  const gen = ++ST.gen; let ws;
  try { ws = new ST.WS(ST.wsUrl); } catch (e) { ST.lastErr = String(e && e.message || e); schedule(); return; }
  ST.ws = ws; ST.lastRx = Date.now();
  ws.onmessage = ev => { if (gen !== ST.gen) return; ST.lastRx = Date.now(); ST.rx++; let L; try { L = JSON.parse(ev.data); } catch (e) { return; } if (!Array.isArray(L)) L = [L]; const t = tick(); for (const m of L) safe(onMsg, m, gen); const d = tick() - t; if (d > 200) ST.hv = { p: heavyOf(L), d: Math.round(d), at: Math.round(t + d) }; };
  const gone = why => {
    if (gen !== ST.gen || ST.ws !== ws) return;
    ST.ws = null; ST.lastErr = why; try { ws.onmessage = ws.onclose = ws.onerror = null; ws.close(); } catch (e) { }
    const was = ST.up; setUp(false); failPending('offline: client is offline');
    if (was) ST.reconnects++;
    if (!was && ST.firstRej && ++ST.firstTries >= 2) { const f = ST.firstRej; ST.firstRej = ST.firstRes = null; f(new Error('connect: ' + why)); return; }
    schedule();
  };
  ws.onclose = ev => gone('ปิดการเชื่อมต่อ ' + (ev && ev.code || ''));
  ws.onerror = () => gone('เชื่อมต่อไม่ได้');
}
// รอบ 346 (B346-01): จดข้อความล่าสุดที่หน้าเกมใช้เวลาเกิน 0.2 วินาที เก็บแค่ชื่อช่องชั้นแรก ตัวจับหน้าเกมค้าง (FZ344) อ่านจาก thaiState().hv ไปบอกว่าค้างเพราะข้อมูลช่องไหน
const tick = () => globalThis.performance && typeof performance.now === 'function' ? performance.now() : Date.now();
const heavyOf = L => { let n = ''; for (const m of L) { const g = m && m.g !== undefined ? ST.byTag.get(m.g) : null; if (g) n = g.path.split('/')[0]; } return n || 'reply'; };
function onMsg(m, gen) {
  if (m.x === 'mw') { if (ST.mwCb) safe(ST.mwCb, m); return; } // รอบ 381 ระบบของเมืองหลวง (server/src/city.js) เกมรับที่ src/modern/systems/queueSystem.js // รอบ 383 (B383-01): ต้องอยู่บรรทัดแรก ข้อความของเมืองหลวงมีช่องชื่อ h g i ได้ เดิมอยู่ท้าย ช่อง h ถูกอ่านเป็นคำทักของสายแล้วหายเงียบ
  if (m.i !== undefined) { const r = ST.pend.get(m.i); if (!r) return; ST.pend.delete(m.i); ST.sent.delete(m.i); clearTimeout(r.t); if (m.e !== undefined) { const e = new Error((m.e === 'permission_denied' ? 'PERMISSION_DENIED: Permission denied' : m.e) + (m.m ? ' ' + m.m : '')); e.code = m.e === 'permission_denied' ? 'PERMISSION_DENIED' : m.e; r.rej(e); } else r.res(m.r); return; }
  if (m.g !== undefined) { const g = ST.byTag.get(m.g); if (g) { delta(g, Array.isArray(m.m) ? m.m : [[m.p || '', m.v === undefined ? null : m.v]]); if (m.n === 1) g.fresh = true; /* ภาพเต็มหลังเริ่มฟัง: สำเนาตรงกับเซิร์ฟเวอร์แล้ว */ } return; }
  if (m.h !== undefined) {
    if (typeof m.now === 'number' && !ST.offKnown) setOff(m.now - Date.now());
    doAuth().then(() => {
      if (gen !== ST.gen) return;
      for (const g of ST.groups.values()) listen(g);
      setUp(true); fixHi(); sdHi();
      if (ST.firstRes) { const f = ST.firstRes; ST.firstRes = ST.firstRej = null; f(true); }
    }).catch(e => {
      if (gen !== ST.gen) return; ST.lastErr = String(e && e.message || e);
      if (ST.firstRej) { const f = ST.firstRej; ST.firstRes = ST.firstRej = null; f(e); }
      try { ST.ws && ST.ws.close(); } catch (x) { }
    });
    return;
  }
  if (m.x === 'authexp') { doAuth().catch(() => { }); return; }
  if (m.x === 'mk') { if (ST.mkCb) safe(ST.mkCb, m); return; } // รอบ 350 ของที่สร้างเพิ่มในเกม (server/src/maker.js) เกมรับที่ src/game/maker.js
  if ((m.x === 'fr' || m.x === 'cam') && ST.frCb) { safe(ST.frCb, m); return; } // รอบ 318 เพื่อนและส่องกล้อง (server/src/friends.js) เกมรับที่ src/game/friend-system.js
  if (m.x === 'fix' && ST.fixCb) safe(ST.fixCb, m); // รอบ 293 เซิร์ฟเวอร์สั่งแก้ยอด (server/src/settle.js) เกมทำที่ money-ledger.js svFix
}
function startTimers() {
  stopTimers();
  ST.hb = setInterval(() => { try {
    if (!ST.ws) return;
    if (Date.now() - ST.lastRx > 45000) { try { ST.ws.close(); } catch (e) { } const w = ST.ws; if (w && w.onclose) safe(w.onclose, { code: 'timeout' }); return; }
    if (ST.up) { const t0 = Date.now(); rpc({ o: 'ping' }, 15000).then(now => { if (typeof now === 'number' && Date.now() - t0 < 2000) setOff(now + (Date.now() - t0) / 2 - Date.now()); }).catch(() => { }); }
  } catch (e) { ST.hbErr = String(e && e.message).slice(0, 80); setTimeout(() => { throw e; }, 0); } }, 20000);
  ST.tokTimer = setInterval(() => { if (!ST.up) return; Promise.resolve().then(() => ST.tokenFn()).then(tok => { if (tok && tok !== ST.lastTok && ST.up) return doAuth(); }).catch(() => { }); }, 240000);
}
function stopTimers() { clearInterval(ST.hb); clearInterval(ST.tokTimer); ST.hb = ST.tokTimer = null; }

// เริ่มเชื่อมเซิร์ฟเวอร์ไทย คืนค่าเมื่อเชื่อมและยืนยันตัวสำเร็จ ถ้าไม่สำเร็จภายในเวลาที่กำหนดจะโยนข้อผิดพลาด
// ขั้นที่ 3 ส่วนที่ 2ค: ผู้เรียก (ตัวเลือกเซิร์ฟเวอร์ในเกม) เรียกซ้ำเองจนสำเร็จ ไม่กลับไปใช้ Firebase อีกแล้ว ทุกครั้งที่เรียกเริ่มนับระยะลองใหม่จากต้น (ลองครั้งแรกทันที ครั้งที่สองราวครึ่งวินาที) เพื่อให้เข้าเกมได้เร็วเมื่อเซิร์ฟเวอร์กลับมา
export function thaiConnect(o) {
  if (!o || !/^https?:\/\//.test(String(o.url || '')) || typeof o.token !== 'function') return Promise.reject(new Error('thaiConnect: ตั้งค่าไม่ครบ'));
  ST.WS = o.WebSocket || globalThis.WebSocket; if (!ST.WS) return Promise.reject(new Error('thaiConnect: เครื่องนี้ไม่มี WebSocket'));
  ST.base = String(o.url).replace(/\/+$/, ''); ST.wsUrl = ST.base.replace(/^http/, 'ws') + '/ws'; ST.tokenFn = o.token;
  ST.closed = false; ST.manualOff = false; ST.started = true;
  return new Promise((res, rej) => {
    ST.firstTries = 0; ST.retry = 0;
    const t = setTimeout(() => { ST.firstRes = ST.firstRej = null; thaiClose(); rej(new Error('connect: หมดเวลา')); }, o.timeoutMs || 6000);
    ST.firstRes = v => { clearTimeout(t); startTimers(); res(v); };
    ST.firstRej = e => { clearTimeout(t); thaiClose(); rej(e); };
    if (ST.up) { const f = ST.firstRes; ST.firstRes = ST.firstRej = null; f(true); } else open();
  });
}
// ปิดการเชื่อมต่อและหยุดตัวจับเวลาทั้งหมด (เรียกเมื่อการเชื่อมครั้งแรกไม่สำเร็จ ผู้เรียกเรียก thaiConnect ใหม่ได้เสมอ) ไม่ต่อใหม่เองจนกว่าจะถูกเรียกอีก
export function thaiClose() {
  ST.closed = true; stopTimers(); clearTimeout(ST.rtimer); ST.rtimer = null; ST.gen++;
  const ws = ST.ws; ST.ws = null; if (ws) { try { ws.onmessage = ws.onclose = ws.onerror = null; ws.close(); } catch (e) { } }
  setUp(false); failPending('offline: client is offline'); const w = ST.waiters; ST.waiters = []; w.forEach(f => safe(f, false));
}
// เรียกเมื่อบัญชีที่เข้าสู่ระบบเปลี่ยน หรือบัตรผ่านถูกต่ออายุ: ยืนยันตัวกับเซิร์ฟเวอร์ใหม่ทันที ถ้าไม่มีบัตรผ่านแล้ว (ออกจากระบบ) ตัดการเชื่อมต่อ
export function thaiReauth() {
  if (!ST.started || ST.closed || !ST.up) return;
  Promise.resolve().then(() => ST.tokenFn()).then(tok => { if (!tok) throw new Error('no token'); if (tok !== ST.lastTok && ST.up) return doAuth(); })
    .catch(() => { const ws = ST.ws; if (ws) { try { ws.close(); } catch (e) { } if (ws.onclose) safe(ws.onclose, { code: 'reauth' }); } });
}
// รอบ 272 (ปุ่ม F1 เช็คปิง): เวลาไปกลับถึงเซิร์ฟเวอร์จริงหนึ่งครั้ง หน่วยมิลลิวินาที ใช้คำสั่ง ping เดิมที่เซิร์ฟเวอร์ตอบทันที ไม่อ่านและไม่เขียนฐานข้อมูล
// ไม่ได้ต่ออยู่ = โยนข้อผิดพลาดขึ้นต้นว่า offline ไม่ตอบในเวลาที่กำหนด = ขึ้นต้นว่า timeout
// รอบ 293: เกมบอกว่ารู้จักคำสั่งแก้ยอด บอกใหม่ทุกครั้งที่ต่อสาย เซิร์ฟเวอร์รุ่นเก่าไม่รู้จักคำสั่งนี้ ตอบว่าไม่รู้จัก ไม่มีผลอะไร
// v รุ่นของคำสั่งที่เกมรู้จัก: 2 = รู้จักจำนวนที่ควรมี c ของของใช้ร้านหยก (รอบ 314)
function fixHi() { if (ST.fixCb && ST.up) rpc({ o: 'fx', v: ST.fixV || 1 }, 15000).catch(() => { }); }
export function thaiFix(cb, v) { ST.fixCb = typeof cb === 'function' ? cb : null; ST.fixV = v === 2 ? 2 : 1; fixHi(); }
// รอบ 318: เพื่อนและส่องกล้อง เกมส่งได้แค่สิ่งที่อยากทำ เซิร์ฟเวอร์ตัดสินและตอบผล {ok:1,...} หรือ {w:เหตุ} เรื่องที่เกิดเองส่งมาทางตัวรับ cb
export function thaiFr(m, ms) { if (!ST.up) return Promise.reject(new Error('offline: client is offline')); return rpc(Object.assign({}, m, { o: m && m.o === 'cam' ? 'cam' : 'fr' }), ms || 8000); }
export function thaiMk(m, ms) { if (!ST.up) return Promise.reject(new Error('offline: client is offline')); return rpc(Object.assign({}, m, { o: 'mk' }), ms || 8000); }
// รอบ 381: ระบบของเมืองหลวง m = {s:ชื่อระบบ, a:เรื่อง, ...}
export function thaiMw(m, ms) { if (!ST.up) return Promise.reject(new Error('offline: client is offline')); return rpc(Object.assign({}, m, { o: 'mw' }), ms || 8000); }
export function thaiMwOn(cb) { ST.mwCb = typeof cb === 'function' ? cb : null; }
export function thaiMkOn(cb) { ST.mkCb = typeof cb === 'function' ? cb : null; }
export function thaiFrOn(cb) { ST.frCb = typeof cb === 'function' ? cb : null; }
// รอบ 323: คลังเพลงและคลิปในรถ (server/src/clips.js) เกมส่งได้แค่ ขอดู ขอค้น บอกรหัสคลิป เซิร์ฟเวอร์ตอบ {ok:1,...} หรือ {w:เหตุ} เรื่องที่เซิร์ฟเวอร์ต้องไปถามข้างนอกตอบช้าได้ถึง 25 วินาที
export function thaiClip(m, ms) { if (!ST.up) return Promise.reject(new Error('offline: client is offline')); return rpc(Object.assign({}, m, { o: 'clip' }), ms || 25000); }
// รอบ 342: เซิร์ฟเวอร์สุ่มของตก หลอม และจารึก (server/src/dice.js) ทักทุกครั้งที่ต่อสาย ก่อนเกมอ่านเซฟ คำตอบจึงมาก่อนเกมเริ่มเสมอ  sd 1 = เซิร์ฟเวอร์สุ่มให้  0 = ไม่ได้เปิด เกมสุ่มเองตามเดิม
function sdHi() { rpc({ o: 'sd', h: 1 }, 15000).then(r => { if (r && r.ok === 1 && r.on === 1) ST.sd = 1; else if (r && r.w === 'off') ST.sd = 0; else throw new Error('timeout'); }).catch(e => { if (!/offline|timeout|closed/i.test(String(e && e.message || e))) ST.sd = 0; else if (ST.up) setTimeout(() => { if (ST.up && ST.sd !== 1) sdHi(); }, 3000); }); }
export function thaiDice(m, ms) { if (!ST.up) return Promise.reject(new Error('offline: client is offline')); return rpc(Object.assign({}, m, { o: 'sd' }), ms || 8000).then(r => { if (r && r.w === 'off') ST.sd = 0; return r; }); }
export function thaiPing(ms) {
  if (!ST.up) return Promise.reject(new Error('offline: client is offline'));
  const clk = () => globalThis.performance && typeof performance.now === 'function' ? performance.now() : Date.now(), t0 = clk();
  return rpc({ o: 'ping' }, ms || 3000).then(() => clk() - t0);
}
export function thaiState() { return { hv: ST.hv || null, sd: ST.sd === undefined ? -1 : ST.sd, rmSkip: ST.rmN, same: ST.sameN, resync: ST.resyncN, up: ST.up, started: ST.started, closed: ST.closed, base: ST.base, groups: ST.groups.size, pending: ST.pend.size, reconnects: ST.reconnects, rx: ST.rx, tx: ST.tx, off: ST.off, lastErr: ST.lastErr, downMs: ST.up || !ST.downAt ? 0 : Date.now() - ST.downAt, upAt: ST.upAt, fix: ST.fixCb ? 1 : 0, fr: ST.frCb ? 1 : 0, mw: ST.mwCb ? 1 : 0 }; }

// ---------- ตัวฟัง ----------
const qEnc = L => { if (!L || !L.length) return null; const q = {}; for (const c of L) { if (c.t === 'orderByChild') { q.ob = 'c'; q.ck = c.k; } else if (c.t === 'orderByKey') q.ob = 'k'; else if (c.t === 'orderByValue') q.ob = 'v'; else if (c.t === 'startAt') q.sa = c.v; else if (c.t === 'endAt') q.ea = c.v; else if (c.t === 'equalTo') q.eq = c.v; else if (c.t === 'limitToFirst') q.lf = c.n; else if (c.t === 'limitToLast') q.ll = c.n; } return q; };
const qOf = r => r && r._t === 'query' ? { path: r.ref.path, q: qEnc(r.q) } : { path: r.path, q: null };
function listen(g) {
  g.sent = true;
  rpc({ o: 'on', g: g.tag, p: g.path, q: g.q || undefined }).catch(e => {
    if (e && e.code === 'PERMISSION_DENIED') { ST.groups.delete(g.key); ST.byTag.delete(g.tag); const E = [...g.errs]; g.dead = true; E.forEach(f => safe(f, e)); }
  });
}
function fire(g, kind, ...a) { for (const L of [...g.cbs[kind]]) { if (L.dead) continue; if (L.once) { L.dead = true; g.cbs[kind].delete(L); } safe(L.cb, ...a); } gc(g); }
function gc(g) { if (g.dead) return; if (g.cbs.value.size || g.cbs.child_added.size || g.cbs.child_changed.size || g.cbs.child_removed.size) return; g.dead = true; ST.groups.delete(g.key); ST.byTag.delete(g.tag); if (ST.up && g.sent) rpc({ o: 'off', g: g.tag }).catch(() => { }); }
// รับส่วนที่เปลี่ยนจากเซิร์ฟเวอร์ (หนึ่งคำสั่งเขียนอาจมีหลายช่อง ใส่ลงสำเนาให้ครบก่อนแล้วจึงแจ้งเกมครั้งเดียว)
// หยิบข้อความยาวที่เครื่องนี้ส่งเองจากสำเนาของคำขอ (ดู BIG) หาไม่เจอคืน undefined
function sameOf(g, rel, id) {
  const s = ST.sent.get(id); if (!s) return undefined;
  const abs = norm(g.path + '/' + rel); if (abs !== s.p && abs.slice(0, s.p.length + 1) !== s.p + '/') return undefined;
  const x = abs === s.p ? s.v : dig(s.v, abs.slice(s.p.length + 1)); return typeof x === 'string' ? x : undefined;
}
// สำเนาของช่องนี้อาจไม่ครบ: ขอภาพเต็มจากเซิร์ฟเวอร์มาแทนทั้งก้อน (ไม่ควรเกิด มีไว้กันพลาด)
function resync(g) {
  if (g.rs || g.dead) return; g.rs = true; g.fresh = false; ST.resyncN++;
  rpc({ o: 'get', p: g.path, q: g.q || undefined }).then(v => { g.rs = false; if (!g.dead) { delta(g, [['', v === undefined ? null : v]]); g.fresh = true; } }, () => { g.rs = false; });
}
function delta(g, pairs) {
  if (ST.rms.size) for (const [rel, v] of pairs) if (v !== null && v !== undefined) rmOff(norm(g.path + '/' + (rel || '')), v);
  const old = g.cache; let cur = old, whole = false; const tp = new Set();
  for (let [rel, v] of pairs) { if (isObj(v) && own(v, '.same')) { v = sameOf(g, rel, v['.same']); if (v === undefined) { resync(g); continue; } ST.sameN++; } const ks = rel ? String(rel).split('/').filter(Boolean) : []; cur = setIn(cur, ks, 0, v === undefined ? null : v); if (ks.length) tp.add(ks[0]); else whole = true; }
  const first = !g.loaded; g.cache = cur; g.loaded = true;
  const oc = isObj(old) ? old : {}, nc = isObj(cur) ? cur : {};
  const tops = whole ? [...new Set([...Object.keys(oc), ...Object.keys(nc)])] : [...tp];
  const ch = { add: [], chg: [], rm: [] };
  for (const k of tops) { const a = own(oc, k) ? oc[k] : undefined, b = own(nc, k) ? nc[k] : undefined; if (a === undefined && b !== undefined) ch.add.push(k); else if (a !== undefined && b === undefined) ch.rm.push(k); else if (a !== undefined && !deepEq(a, b)) ch.chg.push(k); }
  const changed = first || ch.add.length || ch.chg.length || ch.rm.length || (!isObj(old) || !isObj(cur)) && !deepEq(old, cur);
  if (!changed) return;
  if (g.cbs.child_removed.size) for (const k of ch.rm) fire(g, 'child_removed', mkSnap(g.path + '/' + k, oc[k]));
  // รอบ 346 (B346-01): เรียงครั้งเดียวต่อหนึ่งข้อความ แล้วทุกแถวอ่านลำดับจากตาราง เดิมเรียงใหม่ทั้งช่องทุกแถวที่แจ้ง ช่องของขวัญและประกาศราว 5,000 แถวจึงทำหน้าเกมค้างหลายวินาทีตอนเข้าเกม
  if (ch.add.length && g.cbs.child_added.size || ch.chg.length && g.cbs.child_changed.size) {
    const L = orderKeys(cur, g.q), at = new Map(L.map((k, i) => [k, i])), prev = k => at.get(k) > 0 ? L[at.get(k) - 1] : null;
    if (g.cbs.child_added.size) for (const k of ch.add.sort((a, b) => at.get(a) - at.get(b))) fire(g, 'child_added', mkSnap(g.path + '/' + k, nc[k]), prev(k));
    if (g.cbs.child_changed.size) for (const k of ch.chg) fire(g, 'child_changed', mkSnap(g.path + '/' + k, nc[k]), prev(k));
  }
  if (g.cbs.value.size) fire(g, 'value', mkSnap(g.path, cur, g.q));
}
function sub(kind, r, cb, err, opts) {
  if (typeof err === 'object' && err) { opts = err; err = null; }
  const { path, q } = qOf(r), once = !!(opts && opts.onlyOnce);
  if (path === '.info/connected' || path === '.info/serverTimeOffset') {
    const set = path === '.info/connected' ? ST.infoConn : ST.infoOff; let dead = false;
    const f = s => { if (dead) return; if (once) { dead = true; set.delete(f); } cb(s); };
    set.add(f); later(() => { if (!dead) safe(f, mkSnap(path, path === '.info/connected' ? ST.up : ST.off)); });
    return () => { dead = true; set.delete(f); };
  }
  const key = path + '|' + (q ? JSON.stringify(q) : '');
  let g = ST.groups.get(key);
  if (!g) { g = { key, path, q, tag: ST.tagSeq++, cache: null, loaded: false, sent: false, dead: false, errs: new Set(), cbs: { value: new Set(), child_added: new Set(), child_changed: new Set(), child_removed: new Set() } }; ST.groups.set(key, g); ST.byTag.set(g.tag, g); if (ST.up) listen(g); }
  const L = { cb, once, dead: false }; g.cbs[kind].add(L); const ef = typeof err === 'function' ? err : null; if (ef) g.errs.add(ef);
  if (g.loaded) later(() => {
    if (L.dead || g.dead) return;
    if (kind === 'value') { if (once) { L.dead = true; g.cbs.value.delete(L); } safe(cb, mkSnap(g.path, g.cache, g.q)); gc(g); }
    else if (kind === 'child_added') { let pk = null; for (const k of orderKeys(g.cache, g.q)) { if (L.dead) break; if (once) { L.dead = true; g.cbs.child_added.delete(L); } safe(cb, mkSnap(g.path + '/' + k, g.cache[k]), pk); pk = k; } gc(g); }
  });
  return () => { L.dead = true; g.cbs[kind].delete(L); if (ef) g.errs.delete(ef); gc(g); };
}

// ---------- คำสั่งชื่อเดียวกับ firebase-database.js ----------
const DB = { _t: 'db', type: 'database' };
const SV = { '.sv': 'timestamp' };
export const getDatabase = () => DB;
export const ref = (d, p) => mkRef(p || '');
export const child = (r, p) => mkRef(r.path + '/' + p);
export const query = (r, ...c) => ({ _t: 'query', ref: r._t === 'query' ? r.ref : r, q: (r.q || []).concat(c) });
export const orderByChild = k => ({ t: 'orderByChild', k });
export const orderByKey = () => ({ t: 'orderByKey' });
export const orderByValue = () => ({ t: 'orderByValue' });
export const startAt = v => ({ t: 'startAt', v });
export const endAt = v => ({ t: 'endAt', v });
export const equalTo = v => ({ t: 'equalTo', v });
export const startAfter = v => ({ t: 'startAt', v });
export const endBefore = v => ({ t: 'endAt', v });
export const limitToLast = n => ({ t: 'limitToLast', n });
export const limitToFirst = n => ({ t: 'limitToFirst', n });
export const get = async r => {
  const { path, q } = qOf(r);
  if (path === '.info/serverTimeOffset') return mkSnap(path, ST.off); if (path === '.info/connected') return mkSnap(path, ST.up);
  return mkSnap(path, await call({ o: 'get', p: path, q: q || undefined }), q);
};
// เลขเซฟล่าสุดที่เซิร์ฟเวอร์นี้ยืนยันว่ารับแล้ว (รอบ 360 B360-01) สมุดเงิน ของ และขั้นพลังทิ้งรายการเก่าได้เมื่อเซฟถึงที่นี่จริงเท่านั้น เซฟที่ฝากไว้ที่อื่นตอนสายขาดไม่นับ
const svSeen = (p, v) => { if (v && typeof v === 'object' && v.sv > 0 && /^\/?saves\/[^/]+$/.test(p) && v.sv > (ST.svAck || 0)) ST.svAck = v.sv; };
export const thaiSaved = () => ST.svAck || 0;
export const set = (r, val) => { const v = clean(val); rmOff(r.path); return call({ o: 'set', p: r.path, v, k: hasBig(v) ? 1 : undefined }).then(() => { svSeen(r.path, v); }); };
export const update = (r, val) => { rmOff(r.path); return call({ o: 'upd', p: r.path, v: clean(val) }).then(() => undefined); };
// ลบช่องเดิมซ้ำระหว่างที่คำสั่งลบครั้งก่อนยังรอคำตอบ ใช้คำตอบเดียวกัน ไม่ส่งซ้ำ (B283-05): เกมลบทุกรายการในช่องทุกครั้งที่ช่องนั้นเปลี่ยน (เช่นรายการที่ถูกผู้เล่นอื่นตี)
// Realtime Database เดิมเอารายการออกจากสำเนาในเครื่องทันทีที่สั่งลบ ตัวเชื่อมนี้รอเซิร์ฟเวอร์ก่อน รายการค้าง n รายการจึงเคยกลายเป็นคำสั่งลบ n คูณ n+1 หาร 2 ครั้ง ค้าง 55 รายการเกินโควตาจนเซิร์ฟเวอร์ตัด
// ใช้เฉพาะช่องที่เครื่องนี้ฟังอยู่ จึงรู้แน่ว่ามีของใหม่มาหรือไม่ เครื่องนี้เขียนช่องนั้นเอง หรือมีค่าใหม่จากเซิร์ฟเวอร์มาที่ช่องนั้นหลังสั่งลบ (rmOff) คำสั่งลบครั้งถัดไปส่งจริงเสมอ
function rmOff(path, v) { for (const k of [...ST.rms.keys()]) if (under(path, k) || ((path === '' || under(k, path)) && (v === undefined || dig(v, k.slice(path ? path.length + 1 : 0)) !== null))) ST.rms.delete(k); }
export const remove = r => {
  const p = r.path, x = ST.rms.get(p); if (x && [...ST.groups.values()].some(g => !g.dead && g.loaded && (g.path === '' || under(p, g.path)))) { ST.rmN++; return x; }
  rmOff(p); const q = call({ o: 'rm', p }).then(() => undefined), end = () => { if (ST.rms.get(p) === q) ST.rms.delete(p); }; ST.rms.set(p, q); q.then(end, end); return q;
};
const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'; let lastPushT = 0; const lastRand = [];
function pushId() {
  const now = Date.now() + ST.off, dup = now === lastPushT; lastPushT = now; const ts = new Array(8); let n = now;
  for (let i = 7; i >= 0; i--) { ts[i] = PUSH_CHARS.charAt(n % 64); n = Math.floor(n / 64); }
  if (!dup) { for (let i = 0; i < 12; i++) lastRand[i] = Math.floor(Math.random() * 64); } else { let i = 11; for (; i >= 0 && lastRand[i] === 63; i--) lastRand[i] = 0; if (i >= 0) lastRand[i]++; }
  let id = ts.join(''); for (let i = 0; i < 12; i++) id += PUSH_CHARS.charAt(lastRand[i]); return id;
}
// คืนตัวอ้างอิงที่รอได้ (รอแล้วได้ตัวอ้างอิงธรรมดา ไม่วนรอตัวเอง)
export const push = (r, val) => { const id = pushId(), plain = mkRef(r.path + '/' + id), nr = mkRef(r.path + '/' + id); if (val !== undefined) rmOff(nr.path); const p = (val === undefined ? Promise.resolve() : call({ o: 'set', p: nr.path, v: clean(val) })).then(() => plain); p.catch(() => { }); nr.then = p.then.bind(p); nr.catch = p.catch.bind(p); return nr; };
export const onValue = (r, cb, err, o) => sub('value', r, cb, err, o);
export const onChildAdded = (r, cb, err, o) => sub('child_added', r, cb, err, o);
export const onChildChanged = (r, cb, err, o) => sub('child_changed', r, cb, err, o);
export const onChildRemoved = (r, cb, err, o) => sub('child_removed', r, cb, err, o);
export const off = (r, kind, cb) => {
  const { path, q } = qOf(r), g = ST.groups.get(path + '|' + (q ? JSON.stringify(q) : '')); if (!g) return;
  for (const k of (kind ? [kind] : ['value', 'child_added', 'child_changed', 'child_removed'])) for (const L of [...g.cbs[k]]) if (!cb || L.cb === cb) { L.dead = true; g.cbs[k].delete(L); }
  gc(g);
};
export const onDisconnect = r => ({
  set: v => call({ o: 'od', c: 'set', p: r.path, v: clean(v) }).then(() => undefined),
  remove: () => call({ o: 'od', c: 'remove', p: r.path }).then(() => undefined),
  update: v => call({ o: 'od', c: 'update', p: r.path, v: clean(v) }).then(() => undefined),
  cancel: () => call({ o: 'od', c: 'cancel', p: r.path }).then(() => undefined),
});
export const serverTimestamp = () => SV;
export const increment = n => ({ '.sv': { increment: n } });
// ธุรกรรม: ถ้าเครื่องนี้ฟังช่องนั้นอยู่และสำเนาตรงกับเซิร์ฟเวอร์ ใช้สำเนาเป็นค่าตั้งต้น (ไม่ต้องโหลดใหม่ เหมือน Realtime Database) แล้วส่งเฉพาะค่าใหม่กับลายนิ้วมือของค่าตั้งต้น
// เซิร์ฟเวอร์เขียนให้เมื่อค่าปัจจุบันยังตรงกับลายนิ้วมือ ไม่ตรงจะส่งค่าปัจจุบันมาให้คิดใหม่
export const runTransaction = async (r, fn) => {
  rmOff(norm(r.path)); const path = norm(r.path), okG = () => { const g = ST.groups.get(path + '|'); return g && !g.dead && g.loaded && g.fresh && !g.rs && ST.up ? g : null; };
  let base, have = false; const g0 = okG(); if (g0) { base = g0.cache; have = true; }
  for (let i = 0; i < 25; i++) {
    if (!have) base = await call({ o: 'tx', p: path });
    have = false;
    const nv = fn(exportVal(base));
    if (nv === undefined) return { committed: false, snapshot: mkSnap(path, base) };
    const v = clean(nv), g = okG();
    const res = await call({ o: 'txc', p: path, h: hashVal(base), v, k: hasBig(v) ? 1 : undefined, rv: g ? 0 : undefined });
    if (res && res.ok) { svSeen(path, v); const g2 = ST.groups.get(path + '|'); return { committed: true, snapshot: mkSnap(path, res.val !== undefined ? res.val : (g2 ? g2.cache : null)) }; }
    if (res && res.val !== undefined) { base = res.val; have = true; }
  }
  throw new Error('transaction failed: maxretry');
};
// เกมสั่งตัดแล้วต่อใหม่เองก็นับเป็นการต่อใหม่ 1 ครั้งเหมือนเน็ตหลุด: เซิร์ฟเวอร์ลบแถวสดของเครื่องนี้ไปแล้ว ตัวส่งก้าวดูตัวเลขนี้เพื่อส่งทั้งแถวก่อน (B284-01)
export const goOffline = () => { if (!ST.started || ST.closed) return; if (ST.up) ST.reconnects++; ST.manualOff = true; clearTimeout(ST.rtimer); ST.rtimer = null; ST.gen++; const ws = ST.ws; ST.ws = null; if (ws) { try { ws.onmessage = ws.onclose = ws.onerror = null; ws.close(); } catch (e) { } } setUp(false); failPending('offline: client is offline'); const w = ST.waiters; ST.waiters = []; w.forEach(f => safe(f, false)); };
export const goOnline = () => { if (!ST.started || ST.closed || !ST.manualOff) return; ST.manualOff = false; ST.retry = 0; open(); };
export const connectDatabaseEmulator = () => { };
export const enableLogging = () => { };
// คำสั่งที่ตัวเกมยังไม่ได้ใช้ มีไว้ให้ชื่อครบเหมือนโมดูลเดิม (เรียกแล้วไม่พัง)
export const onChildMoved = () => () => { };
export const refFromURL = (d, url) => { let p = ''; try { p = decodeURIComponent(new URL(String(url)).pathname); } catch (e) { p = String(url || ''); } return mkRef(p.replace(/\.json$/, '')); };
export const setWithPriority = (r, val) => set(r, val);
export const setPriority = () => Promise.resolve();
export const orderByPriority = () => ({ t: 'orderByKey' });
export const forceLongPolling = () => { };
export const forceWebSockets = () => { };
export const thaiHash = v => hashVal(v); // ให้ชุดทดสอบเทียบสูตรลายนิ้วมือกับเซิร์ฟเวอร์
export const thaiToken = () => Promise.resolve().then(() => ST.tokenFn()); // รอบ 349: บัตรผ่านของคนที่เข้าเกมอยู่ ใช้ยืนยันตัวกับแผงปุ่มของเซิร์ฟเวอร์
export const THAI_DB = 267;
