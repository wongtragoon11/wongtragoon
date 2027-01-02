'use strict';
// เซิร์ฟเวอร์ไทยของเกมมรรคาเซียนออนไลน์ (รอบ 267)
// หน้าที่: รับการเชื่อมต่อสดจากเครื่องผู้เล่น (WebSocket ที่ /ws) และคำขอแบบครั้งเดียว (REST รูปเดียวกับ Realtime Database: /ทางเดิน.json?auth=บัตรผ่าน)
// ทุกคำขอผ่านการตรวจบัตรผ่าน (auth.js) และกฎความปลอดภัยชุดเดียวกับที่เกมใช้อยู่ (firebase.rules) ก่อนเสมอ
// ตั้งค่าด้วยตัวแปรแวดล้อม ดู server/README.md
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('../vendor/ws');
const { Rules } = require('./rules');
const { Store } = require('./store');
const { Engine, BadReq, OutQ, parsePath, INT_KEY, askOk } = require('./core');
const { TokenVerifier, AuthError, AuthWait } = require('./auth');
const inbox = require('./inbox'), watch = require('./watch'), crowd = require('./crowd'), money = require('./money'), items = require('./items'), realm = require('./realm'), guards = require('./guards'), side = require('./side'), fight = require('./fight'), hitin = require('./hitin'), link = require('./link'), settle = require('./settle'), friends = require('./friends'), gear = require('./gear'), clips = require('./clips');

const VERSION = '267.1';
const DEFAULT_HOT = ['giftall']; // ของขวัญและประกาศถึงทุกคน ราว 5,000 รายการ ทุกเครื่องขอใหม่ทุกครั้งที่เข้าเกมหรือเปิดหน้าจอกลับมา (วัดจริง 24 ธ.ค. 2569: อ่านจากดิสก์ครั้งละ 100 ถึง 296 มิลลิวินาที ระหว่างนั้นทุกคนรอ)
const DEFAULT_MEM = ['presence', 'online', 'boom', 'bossdmg', 'voice', 'pvp', 'worldchat', 'mapchat'];
const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
let lastPushT = 0; const lastRand = [];
function pushId(now) {
  const dup = now === lastPushT; lastPushT = now; const ts = new Array(8); let n = now;
  for (let i = 7; i >= 0; i--) { ts[i] = PUSH_CHARS.charAt(n % 64); n = Math.floor(n / 64); }
  if (!dup) { for (let i = 0; i < 12; i++) lastRand[i] = Math.floor(Math.random() * 64); } else { let i = 11; for (; i >= 0 && lastRand[i] === 63; i--) lastRand[i] = 0; if (i >= 0) lastRand[i]++; }
  let id = ts.join(''); for (let i = 0; i < 12; i++) id += PUSH_CHARS.charAt(lastRand[i]); return id;
}
// รูปที่ REST ส่งออก: วัตถุที่ชื่อช่องเป็นเลขเรียงกันถูกส่งเป็นรายการ แบบเดียวกับ Realtime Database
function toWire(v) {
  if (v === null || typeof v !== 'object') return v;
  const ks = Object.keys(v); let allInt = ks.length > 0, max = -1;
  for (const k of ks) { if (INT_KEY.test(k)) { const n = Number(k); if (n > max) max = n; } else { allInt = false; break; } }
  if (allInt && max < 2 * ks.length) { const a = new Array(max + 1).fill(null); for (const k of ks) a[Number(k)] = toWire(v[k]); return a; }
  const o = {}; for (const k of ks) o[k] = toWire(v[k]); return o;
}

// ช่องย่อยของ DEFAULT_MEM ที่เกมใช้เป็นที่เก็บข้ามวัน จึงต้องอยู่ต่อเมื่อเริ่มบริการใหม่ (รอบ 276 B276-06): bossdmg/wb ราชันอสูรโลกใบเล็กของวันนี้ถูกปราบแล้ว  bossdmg/rj ยอดขายของร้านผู้เล่น  mapchat/rjbiz ป้ายร้าน  mapchat/ys1_ ผลค้นเพลงที่ใช้ร่วมกันทั้งเกม 30 วัน (หายแล้วเปลืองโควตาค้นเพลง)
// เพิ่มช่องใหม่ในเกมที่ใช้ bossdmg หรือ mapchat เก็บของ ต้องตัดสินก่อนว่าหายได้ไหม tools/precheck.js มีรายชื่อที่รู้จักและฟ้องชื่อใหม่
const DEFAULT_KEEP = { bossdmg: /^(wb|rj)/, mapchat: /^(rjbiz$|ys1_)/ };
const OPS = new Set(['ping', 'get', 'set', 'rm', 'upd', 'tx', 'txc', 'on', 'off', 'od', 'auth', 'fr', 'cam', 'clip', 'mw']), INNER = new Set(['flush', 'drop']), ASKS = new Set(['fr', 'cam', 'mk', 'mw', 'sd', 'clip']); // ชื่อคำสั่งที่รู้จัก กับงานในตัวเซิร์ฟเวอร์เอง ใช้ตั้งชื่อในรายการแรงที่ใช้
function createServer(opt) {
  const o = Object.assign({
    port: 8080, host: '127.0.0.1', dataFile: null, rulesFile: path.join(__dirname, '..', '..', 'firebase.rules'), rules: null, projectId: 'wongtragoon-6123',
    memTops: DEFAULT_MEM, hotTops: DEFAULT_HOT, keep: DEFAULT_KEEP, flushMs: 25, lazyMs: 1000, authHold: 6000, holdMax: 2 * 1024 * 1024, allMin: 60, allMs: 700, rate: 200, burst: 1500, maxConns: 1500, maxPerIp: 80, maxPayload: 2 * 1024 * 1024, softBuf: 2 * 1024 * 1024, hardBuf: 48 * 1024 * 1024, qMax: 100000,
    trustProxy: false, testAuth: false, authKeys: null, tlsCert: null, tlsKey: null, log: () => { }, now: Date.now, deflate: false, zMax: 120,
  }, opt || {});
  const rules = new Rules(o.rules || fs.readFileSync(o.rulesFile, 'utf8'));
  const store = new Store({ file: o.dataFile, memTops: o.memTops, hotTops: o.hotTops, keep: o.keep, now: o.now });
  const engine = new Engine({ rules, store, now: o.now });
  const verifier = o.verifier || new TokenVerifier({ projectId: o.projectId, testMode: o.testAuth, keys: o.authKeys, now: o.now });
  const S = { t0: Date.now(), conns: new Set(), perIp: new Map(), dirty: new Set(), idle: new Set(), nid: 0, msgs: 0, rest: 0, bytesOut: 0, bytesIn: 0, authFail: 0, odd: 0, oddE: 0, expN: 0, expOk: 0, expCut: 0, kicked: 0, cutL: [], slowN: 0, closed: false, wIn: 0, wOut: 0 };

  // งานที่บังทางของทุกคนนานเกิน 50 มิลลิวินาที บอกตัวตรวจว่าเพราะอะไร (รอบ 271)
  const timed = (o, f, p) => { const t = performance.now(); try { return f(); } finally { const d = performance.now() - t; spent(o, p, d); if (d > 50 && S.watch) S.watch.onSlow(o, p, d); } };
  // แรงที่ใช้แยกตามชนิดคำขอ ช่วงละราว 1 นาที (รอบ 276): ไว้ดูจากเครื่องจริงว่าแรงไปอยู่ที่ไหน ไม่ต้องเดาจากเครื่องทดสอบ มีแต่ชื่อคำสั่งกับชื่อช่องชั้นบนสุดที่กฎรู้จัก ไม่มีข้อมูลผู้เล่น
  const topNames = new Set(Object.keys((typeof rules.src === 'object' && rules.src) || {}).filter(k => /^[a-z]+$/i.test(k))), cost = new Map(); let costT = Date.now(), costL = null;
  // ชื่อของคำขอหนึ่งครั้ง ออกหน้าสถานะที่ทุกคนเปิดดูได้ จึงมีได้เฉพาะคำสั่งและช่องที่รู้จัก ทุกที่ที่ต้องใช้ชื่อเรียกฟังก์ชันนี้ (รอบ 283 B283-02)
  const tag = (o, p) => { const k = OPS.has(o) || INNER.has(o) ? o : '-'; if (p === undefined) return k; const q0 = Array.isArray(p) ? p[0] : p, q = typeof q0 === 'string' ? q0 : '', a = q.charCodeAt(0) === 47 ? 1 : 0, i = q.indexOf('/', a), n = i < 0 ? q.slice(a) : q.slice(a, i); return k + ' ' + (topNames.has(n) ? n : 'other'); };
  const spent = (o, p, d) => { const k = tag(o, p); let c = cost.get(k); if (!c) cost.set(k, c = [0, 0]); c[0]++; c[1] += d; };
  const costRoll = now => { const s = (now - costT) / 1000; if (s < 55) return; costL = { s: Math.round(s), top: [...cost].sort((a, b) => b[1][1] - a[1][1]).slice(0, 14).map(([k, v]) => [k, v[0], Math.round(v[1])]) }; cost.clear(); costT = now; }; S.costRoll = costRoll;

  // ตัดเครื่องที่ส่งรัวเกินโควตาหรือรับไม่ทัน: นับหนึ่งครั้งต่อหนึ่งการเชื่อมต่อ และจดว่าก่อนถูกตัดกำลังส่งคำขออะไร (รอบ 283 B283-01: เดิมข้อความที่ค้างในสายหลังสั่งตัดแล้วถูกนับซ้ำทุกข้อความ ตัดเครื่องเดียวจึงขึ้นเป็น 34 ครั้ง และไม่มีที่ไหนบอกว่าเพราะอะไร)
  function cutOff(c, why, end) {
    if (c.cut) return; c.cut = true; c.wait.length = 0; S.kicked++; const m = {}, now = Date.now(), k = Math.min(c.n, 128); for (let i = 0; i < k; i++) m[c.rk[i]] = (m[c.rk[i]] || 0) + 1;
    const ms = k ? now - c.rt[c.n > 128 ? c.n & 127 : 0] : 0, top = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 4), e = { t: now, why, n: c.n, s: Math.round((now - c.t0) / 1000), ms, top }; S.cutL.push(e); if (S.cutL.length > 20) S.cutL.shift();
    o.log('ตัดการเชื่อมต่อ', why, 'บัญชี', c.auth ? c.auth.uid : '-', 'ต่อมาแล้ว', e.s, 'วินาที ส่งมา', c.n, 'คำขอ', k + ' คำขอหลังสุดใช้เวลา', ms, 'มิลลิวินาที', JSON.stringify(top)); try { end(); } catch (x) { }
  }

  // ---------- คิวส่งออกของแต่ละเครื่อง ----------
  // คำตอบของคำขอส่งทันที ส่วนการเปลี่ยนแปลงที่กระจายให้คนรอบข้างรวมส่งเป็นชุดทุก flushMs (ลดจำนวนครั้งที่ส่ง) เครื่องที่รับไม่ทันจะได้เฉพาะค่าล่าสุดของแต่ละช่อง ไม่สะสมจนล้น
  // ของที่ไม่รีบ (รายชื่อออนไลน์ต่อชีพจร) รอไปกับข้อความถัดไปของเครื่องนั้น ไม่มีข้อความอื่นก็ส่งภายใน 1 วินาที ลำดับเหมือนเดิมทุกข้อความ (รอบ 276)
  const unlazy = c => { if (c.lazy.length) { for (const s of c.lazy) c.out.push(s); c.lazy = []; } };
  function flush(c) {
    unlazy(c);
    if (!c.out.size) return;
    if (c.ws.readyState !== 1) { c.out.clear(); c.slow = false; return; }
    const ba = c.ws.bufferedAmount;
    if (ba > o.hardBuf || c.out.size > o.qMax) { cutOff(c, 'slow', () => c.ws.terminate()); return; }
    if (ba > o.softBuf) { c.out.setSlow(); c.slow = true; S.slowN++; S.dirty.add(c); return; }
    const data = '[' + c.out.take().join(',') + ']'; c.slow = false;
    S.bytesOut += data.length;
    try { if (c.plain) c.ws.send(data, { compress: false }); else c.ws.send(data); } catch (e) { }
  }
  function mkConn(ws, ip) {
    const c = {
      id: ++S.nid, ws, ip, auth: null, authExp: 0, subs: new Map(), od: [], out: new OutQ(), lazy: [], slow: false, kick: false, busy: false, hold: 0, holdT: null, holdB: 0, wait: [], cut: false, n: 0, rk: [], rt: [], tok: o.burst, tokT: Date.now(), t0: Date.now(), pong: Date.now(), maxSubs: 2000,
      push(str, urgent, coKey, lazy) {
        if (lazy && !c.slow) { if (c.lazy.push(str) === 1) S.idle.add(c); return; }
        unlazy(c); c.out.push(str, coKey);
        if (urgent) { if (!c.kick) { c.kick = true; setImmediate(() => { c.kick = false; flush(c); }); } } else S.dirty.add(c);
      },
    };
    return c;
  }
  // รอบ 309: รหัส 11 กับ 26 คือไฟล์ฐานข้อมูลเสียจริง (เช็คลิสต์ข้อ 62) พบ 2 ครั้งใน 1 นาทีเรียก onDbBad ให้ปิดตัวเอง ผู้เฝ้าเครื่องจะกู้แล้วเปิดคืน ปล่อยไว้เซฟของผู้เล่นจะลงบ้างไม่ลงบ้างโดยไม่มีใครรู้
  S.dbe = []; S.dbErr = e => { const c = e && e.errcode & 255; if (c !== 11 && c !== 26) return; const t = Date.now(); S.dbe = S.dbe.filter(x => t - x < 60000).concat(t); if (S.dbe.length >= 2 && S.onDbBad) { const f = S.onDbBad; S.onDbBad = null; f(); } };
  let tick, lazyT, beat; // tickT beatT รอบ 278: เวลาที่ตัวส่งเป็นชุดและตัวตรวจว่าเครื่องผู้เล่นยังอยู่เดินล่าสุด ตัวกัน send_on ดู หยุดเมื่อไรเรียก rearm ตั้งใหม่
  S.unarm = () => { clearInterval(tick); clearInterval(lazyT); clearInterval(beat); };
  S.rearm = () => {
    S.unarm(); S.tickT = S.beatT = Date.now();
    tick = setInterval(() => { try { S.tickT = Date.now(); if (!S.dirty.size) return; const d = S.dirty; S.dirty = new Set(); timed('flush', () => { for (const c of d) flush(c); }); } catch (e) { log('งานวนส่งออกผิดพลาด', String(e && e.stack || e)); } }, o.flushMs);
    lazyT = setInterval(() => { try { if (!S.idle.size) return; const d = S.idle; S.idle = new Set(); timed('flush', () => { for (const c of d) if (c.lazy.length) flush(c); }); } catch (e) { log('งานวนส่งช้าผิดพลาด', String(e && e.stack || e)); } }, o.lazyMs);
    beat = setInterval(() => { try {
      const now = Date.now(); S.beatT = now; costRoll(now);
      for (const c of S.conns) {
        if (now - c.pong > 65000 || (!c.auth && now - c.t0 > 20000)) { c.endWhy = c.auth ? 'pong' : 'unauth'; try { c.ws.terminate(); } catch (e) { } continue; } // รอบ 301: จดว่าเซิร์ฟเวอร์เป็นคนตัดและเพราะอะไร
        try { c.ws.ping(); if (S.link) S.link.ping(c); } catch (e) { }
      }
    } catch (e) { log('งานวนชีพจรผิดพลาด', String(e && e.stack || e)); } }, 20000);
  }; S.rearm();

  const ok = (c, i, json) => c.push('{"i":' + i + ',"r":' + json + '}', true);
  const fail = (c, i, e) => c.push('{"i":' + i + ',"e":' + JSON.stringify(e.code || 'error') + ',"m":' + JSON.stringify(String(e.message || '')) + '}', true);

  // ตำแหน่งของทุกคนทั้งเกม ทุกเครื่องขอทุก 10 วินาที (วัดจากเกมจริงรอบ 276) คนเยอะแล้วทุกคนใช้คำตอบชุดเดียวกันที่อายุไม่เกิน 0.7 วินาที สิทธิ์อ่านยังตรวจทุกครั้ง
  let posT = 0, posJ = 'null';
  function allPos(auth) { const t = Date.now(), v = engine.read(auth, 'presence'); if (t - posT >= o.allMs || t < posT) { posT = t; posJ = v === null ? 'null' : JSON.stringify(v); } return posJ; }
  async function doAuth(c, m) {
    try {
      const a = S.crowd && S.crowd.is(m.t) ? S.crowd.verify(m.t) : await verifier.verify(m.t); // บัตรบอทใช้ได้เฉพาะตอนเปิดทดสอบ (รอบ 276 crowd.js)
      if (c.auth && c.auth.uid !== a.uid) { try { c.ws.close(4003, 'uid changed'); } catch (e) { } return; }
      c.auth = { uid: a.uid, token: a.token }; c.authExp = a.exp; if (a.bot && c.ws.readyState === 1) S.crowd.join(c);
      if (S.link) S.link.authed(c);
      ok(c, m.i, JSON.stringify({ uid: a.uid, exp: a.exp, now: o.now() })); return true;
    } catch (e) {
      S.authFail++;
      if (e instanceof AuthError || e instanceof AuthWait) fail(c, m.i, e); else { o.log('auth error', String(e && e.stack || e)); fail(c, m.i, { code: 'auth_unavailable', message: 'ตรวจบัตรผ่านไม่ได้ชั่วคราว' }); }
      return false;
    }
  }
  // รอบ 367 (B367-02): บัตรผ่านหมดอายุกลางสาย เดิมล้างบัตรแล้วทำคำขอใบนั้นต่อทันทีโดยไม่มีบัตร เซิร์ฟเวอร์จึงปฏิเสธการเขียนของคนเล่นปกติ แล้วเกมหยุดส่งเซฟเองราว 5 นาทีโดยไม่บอกผู้เล่น
  // ตอนนี้พักคำขอทุกใบของสายนั้นไว้ตามลำดับ บอกเครื่องให้ส่งบัตรใหม่ ได้บัตรแล้วทำต่อครบทุกใบ ไม่ได้ภายใน authHold หรือบัตรใหม่ใช้ไม่ได้ ตัดสายให้เกมต่อใหม่ ระหว่างพักไม่มีคำขอใดถูกทำด้วยบัตรที่หมดอายุ
  const unhold = c => { if (c.holdT) { clearTimeout(c.holdT); c.holdT = null; } c.hold = 0; c.holdB = 0; };
  const holdEnd = S.holdEnd = c => { if (c.gone) return; c.gone = true; S.expCut++; unhold(c); c.wait.length = 0; c.endWhy = 'authexp'; try { c.ws.close(4292, 'authexp'); } catch (e) { } };
  function expired(c, m) {
    S.expN++; c.hold = Date.now(); c.busy = true; c.wait.unshift(m); c.push('{"x":"authexp"}', true);
    c.holdT = setTimeout(() => { c.holdT = null; if (c.hold) holdEnd(c); }, o.authHold); if (c.holdT.unref) c.holdT.unref();
  }
  // รอบ 367 (B367-03): สายนี้เขียนเซฟของบัญชีตัวเองสำเร็จ ผู้สุ่มใช้แยกหน้าที่ยังเล่นอยู่จริงออกจากหน้าที่หยุดไปแล้ว (dice.js saved)
  const SVP = /^\/?saves\/([^/]+)\/?$/, wroteSave = (c, m) => { if (!S.dice || !c.auth || c.taste || typeof m.p !== 'string' || m.v === null || typeof m.v !== 'object' || typeof m.v.js !== 'string' || m.p.length > 200) return; const x = SVP.exec(m.p); if (x && x[1] === c.auth.uid) S.dice.saved(c); };
  function handle(c, m) {
    if (m === null || typeof m !== 'object' || !Number.isInteger(m.i)) { try { c.ws.close(1008, 'bad message'); } catch (e) { } return; }
    if (m.o === 'auth') {
      const h = c.hold; if (h) unhold(c); c.busy = true;
      doAuth(c, m).then(good => { if (!h) return; if (good) S.expOk++; else holdEnd(c); }).finally(() => { c.busy = false; while (c.wait.length && !c.busy) run(c, c.wait.shift()); });
      return;
    }
    if (c.auth && c.authExp + 30000 < o.now()) return expired(c, m);
    try {
      if (ASKS.has(m.o) && !askOk(m, 0, m.o !== 'mk')) { S.odd++; return ok(c, m.i, '{"w":"bad"}'); } // รอบ 408 คำขอของทุกระบบผ่านด่านเดียวกันก่อน (core.js askOk)
      if (c.bot) { const q = S.crowd.allow(c, m); if (!q) return fail(c, m.i, { code: 'permission_denied', message: 'บอททำไม่ได้' }); if (q !== true) return ok(c, m.i, JSON.stringify(q.r)); } // รอบ 403 โหมดชิมตอบเองได้โดยไม่ทำจริง
      switch (m.o) {
        case 'ping': return ok(c, m.i, String(o.now()));
        case 'fx': c.fx = m.v === 2 ? 2 : 1; return ok(c, m.i, '1'); // รอบ 293 เกมรุ่นนี้รู้จักคำสั่งแก้ยอด (settle.js) เครื่องที่ไม่บอกไม่ถูกส่ง  2 = รู้จักจำนวนที่ควรมีของของใช้ร้านหยก (รอบ 314)
        case 'get': { if (!m.q && S.conns.size >= o.allMin && parsePath(m.p).join('/') === 'presence') return ok(c, m.i, allPos(c.auth)); const v = engine.read(c.auth, m.p, m.q); return ok(c, m.i, v === null ? 'null' : JSON.stringify(v)); }
        case 'set': engine.write(c.auth, [{ p: m.p, v: m.v }], m.k === 1 ? { origin: c, oid: m.i } : undefined); wroteSave(c, m); return ok(c, m.i, 'true'); // k=1 เครื่องผู้เขียนเก็บสำเนาค่าที่ส่งไว้ ข้อความยาวไม่ต้องส่งย้อนกลับ
        case 'rm': engine.write(c.auth, [{ p: m.p, v: null }]); return ok(c, m.i, 'true');
        case 'upd': {
          if (m.v === null || typeof m.v !== 'object' || Array.isArray(m.v)) throw new BadReq('invalid_value', 'ค่าของคำสั่งแก้หลายช่องต้องเป็นวัตถุ');
          const base = parsePath(m.p), ops = Object.keys(m.v).map(k => ({ p: base.concat(parsePath(k)), v: m.v[k] }));
          if (ops.length) engine.write(c.auth, ops);
          wroteSave(c, m); return ok(c, m.i, 'true');
        }
        case 'on': engine.subscribe(c, m.g, m.p, m.q); return ok(c, m.i, 'true');
        case 'off': engine.unsubscribe(c, m.g); return ok(c, m.i, 'true');
        case 'od': engine.onDisc(c, m.c, m.p, m.v); return ok(c, m.i, 'true');
        case 'tx': { const v = engine.read(c.auth, m.p); engine.stats.tx++; return ok(c, m.i, v === null ? 'null' : JSON.stringify(v)); }
        case 'txc': { const r = engine.cas(c.auth, m.p, typeof m.h === 'string' ? { h: m.h } : { b: m.b }, m.v, { origin: m.k === 1 ? c : null, oid: m.i, rv: m.rv !== 0 }); if (r.ok) wroteSave(c, m); return ok(c, m.i, JSON.stringify(r)); }
        case 'fr': case 'cam': { if (!S.friends) throw new BadReq('invalid_op', 'ไม่รู้จักคำสั่ง'); return ok(c, m.i, JSON.stringify(S.friends.op(c, m))); } // รอบ 318 เพื่อนและส่องกล้อง (friends.js) เครื่องผู้เล่นส่งได้แค่สิ่งที่อยากทำ
        case 'mk': { if (!S.maker) throw new BadReq('invalid_op', 'ไม่รู้จักคำสั่ง'); return ok(c, m.i, JSON.stringify(S.maker.op(c, m))); } // รอบ 350 ของที่สร้างเพิ่มในเกม (maker.js)
        case 'mw': { if (!S.city) throw new BadReq('invalid_op', 'ไม่รู้จักคำสั่ง'); return ok(c, m.i, JSON.stringify(S.city.op(c, m))); } // รอบ 381 ระบบของเมืองหลวง คิว ธนาคาร บ้าน ธุรกิจ (city.js)
        case 'sd': { if (!S.dice) throw new BadReq('invalid_op', 'ไม่รู้จักคำสั่ง'); return ok(c, m.i, JSON.stringify(S.dice.op(c, m))); } // รอบ 342 เซิร์ฟเวอร์สุ่มของตก หลอม และจารึก (dice.js)
        case 'clip': { if (!S.clips) throw new BadReq('invalid_op', 'ไม่รู้จักคำสั่ง'); const r = S.clips.op(c, m), i = m.i; if (!r || typeof r.then !== 'function') return ok(c, i, JSON.stringify(r)); r.then(x => ok(c, i, JSON.stringify(x)), e => { S.clips.oops(e); ok(c, i, '{"w":"net"}'); }); return; } // รอบ 323 คลังเพลงและคลิป (clips.js) เรื่องที่ต้องถามข้างนอกตอบทีหลัง ไม่ขวางใคร
        default: throw new BadReq('invalid_op', 'ไม่รู้จักคำสั่ง');
      }
    } catch (e) {
      if (e instanceof BadReq) return fail(c, m.i, e);
      S.dbErr(e); o.log('op error', m.o, String(e && e.stack || e)); fail(c, m.i, { code: 'internal', message: 'เซิร์ฟเวอร์ผิดพลาด' });
    }
  }
  const run = (c, m) => timed(m && m.o, () => handle(c, m), m && m.p);
  function onMsg(c, data, isBinary) {
    if (c.cut || c.gone) return; // สั่งตัดไปแล้ว ข้อความที่ค้างในสายไม่ทำต่อ เครื่องนั้นรู้เองว่าคำขอที่ไม่ได้คำตอบคือไม่สำเร็จ (thai-db.js failPending)
    if (isBinary) { try { c.ws.close(1003, 'text only'); } catch (e) { } return; }
    const now = Date.now(); c.pong = now; S.msgs++; S.bytesIn += data.length;
    c.tok = Math.min(o.burst, c.tok + (now - c.tokT) * o.rate / 1000); c.tokT = now; c.tok -= 1 + (data.length >> 14);
    if (c.tok < 0) { cutOff(c, 'rate', () => c.ws.close(4008, 'rate')); return; }
    let m; try { m = JSON.parse(data.toString('utf8')); } catch (e) { try { c.ws.close(1007, 'bad json'); } catch (x) { } return; }
    const L = Array.isArray(m) ? m : [m];
    if (c.hold && (c.holdB += data.length) > o.holdMax) { holdEnd(c); return; } // ระหว่างพักรอบัตรใหม่ ของที่พักไว้มีเพดาน เกินแล้วตัดสายให้ต่อใหม่ ไม่ให้ใครใช้ช่วงนี้กินหน่วยความจำ
    if (L.length > 200) { try { c.ws.close(1008, 'too many'); } catch (e) { } return; }
    for (const x of L) { const i = c.n++ & 127; c.rk[i] = tag(x && x.o, x ? x.p : undefined); c.rt[i] = now; if (c.busy && !(c.hold && x && x.o === 'auth')) { c.wait.push(x); if (c.wait.length > 3000) { cutOff(c, 'backlog', () => c.ws.close(4008, 'backlog')); return; } } else run(c, x); }
  }

  // ---------- REST ----------
  const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,PUT,PATCH,POST,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store' };
  const send = (res, st, body, extra) => { const h = Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS, extra || {}); res.writeHead(st, h); res.end(body); };
  const readBody = req => new Promise((res, rej) => { const B = []; let n = 0; req.on('data', d => { n += d.length; if (n > o.maxPayload) { rej(new BadReq('too_large', 'ข้อมูลใหญ่เกินไป')); req.destroy(); return; } B.push(d); }); req.on('end', () => res(Buffer.concat(B).toString('utf8'))); req.on('error', rej); });
  const qv = (u, k) => { const v = u.searchParams.get(k); if (v === null) return undefined; try { return JSON.parse(v); } catch (e) { throw new BadReq('invalid_query', 'ค่า ' + k + ' ต้องเป็น JSON'); } };
  async function rest(req, res, u) {
    S.rest++;
    try {
      const p = parsePath(decodeURIComponent(u.pathname.slice(1, -5)));
      const tok = u.searchParams.get('auth'); let auth = null;
      if (tok) { const a = await verifier.verify(tok); auth = { uid: a.uid, token: a.token }; }
      const silent = u.searchParams.get('print') === 'silent';
      if (req.method === 'GET') {
        let q = null;
        const ob = qv(u, 'orderBy');
        if (ob !== undefined || ['startAt', 'endAt', 'equalTo', 'limitToFirst', 'limitToLast'].some(k => u.searchParams.has(k))) {
          q = {}; if (ob === '$key' || ob === undefined) q.ob = 'k'; else if (ob === '$value') q.ob = 'v'; else { q.ob = 'c'; q.ck = String(ob); }
          const sa = qv(u, 'startAt'), ea = qv(u, 'endAt'), eq = qv(u, 'equalTo'), lf = qv(u, 'limitToFirst'), ll = qv(u, 'limitToLast');
          if (sa !== undefined) q.sa = sa; if (ea !== undefined) q.ea = ea; if (eq !== undefined) q.eq = eq; if (lf !== undefined) q.lf = lf; if (ll !== undefined) q.ll = ll;
        }
        let v = engine.read(auth, p, q);
        if (u.searchParams.get('shallow') === 'true' && v !== null && typeof v === 'object') { const s = {}; for (const k of Object.keys(v)) s[k] = true; v = s; } else v = toWire(v);
        return send(res, 200, JSON.stringify(v === undefined ? null : v));
      }
      if (req.method === 'DELETE') { engine.write(auth, [{ p, v: null }]); return send(res, 200, 'null'); }
      const raw = await readBody(req); let body; try { body = JSON.parse(raw); } catch (e) { throw new BadReq('invalid_json', 'ข้อมูลไม่ใช่ JSON'); }
      if (req.method === 'PUT') { engine.write(auth, [{ p, v: body }]); return silent ? send(res, 204, '') : send(res, 200, JSON.stringify(toWire(store.get(p)))); }
      if (req.method === 'PATCH') {
        if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new BadReq('invalid_value', 'ต้องเป็นวัตถุ');
        const ops = Object.keys(body).map(k => ({ p: p.concat(parsePath(k)), v: body[k] })); if (ops.length) engine.write(auth, ops);
        return silent ? send(res, 204, '') : send(res, 200, raw);
      }
      if (req.method === 'POST') { const id = pushId(o.now()); engine.write(auth, [{ p: p.concat(id), v: body }]); return send(res, 200, JSON.stringify({ name: id })); }
      return send(res, 405, '{"error":"method not allowed"}');
    } catch (e) {
      if (e instanceof AuthWait) return send(res, 503, JSON.stringify({ error: 'auth_unavailable' })); // รอบ 360: ชั่วคราว ให้ลองใหม่ ไม่ใช่บัตรผิด
      if (e instanceof AuthError) return send(res, 401, JSON.stringify({ error: 'Auth token is invalid' }));
      if (e instanceof BadReq) return send(res, e.code === 'permission_denied' ? 401 : e.code === 'too_large' ? 413 : 400, JSON.stringify({ error: e.code === 'permission_denied' ? 'Permission denied' : e.code }));
      if (e instanceof URIError) return send(res, 400, '{"error":"invalid_path"}');
      S.dbErr(e); o.log('rest error', String(e && e.stack || e)); return send(res, 500, '{"error":"internal"}');
    }
  }
  function status() {
    const mu = process.memoryUsage(); let authed = 0, zN = 0, wi = S.wIn, wo = S.wOut; for (const c of S.conns) { if (c.auth) authed++; if (c.ws && c.ws.extensions) zN++; if (c.sock) { wi += c.sock.bytesRead || 0; wo += c.sock.bytesWritten || 0; } }
    return { ok: true, v: VERSION, up: Math.round((Date.now() - S.t0) / 1000), now: o.now(), conns: S.conns.size, authed, views: engine.nviews, subs: engine.stats.subs, reads: engine.stats.reads, writes: engine.stats.writes, denied: engine.stats.denied, deltas: engine.stats.deltas, msgs: S.msgs, rest: S.rest, authFail: S.authFail, odd: [S.odd, S.oddE], exp: [S.expN, S.expOk, S.expCut], kicked: S.kicked, cut: S.cutL.slice(-3), slow: S.slowN, ruleErrs: rules.errs, mbOut: +(S.bytesOut / 1048576).toFixed(1), mbIn: +(S.bytesIn / 1048576).toFixed(1), bOut: S.bytesOut, bIn: S.bytesIn, same: engine.stats.same, tx: engine.stats.tx, casFull: engine.stats.casFull, rssMb: Math.round(mu.rss / 1048576), heapMb: Math.round(mu.heapUsed / 1048576), disk: !!o.dataFile, z: !!o.deflate, zN, wIn: wi, wOut: wo, inbox: S.inbox ? S.inbox.n : -1, cost: costL, keep: o.keep && o.dataFile ? store.keptCount() : null, bots: S.crowd ? S.crowd.status() : null, money: S.money ? S.money.status() : null, items: S.items ? S.items.status() : null, maker: S.maker ? S.maker.status() : null, city: S.city ? S.city.status() : null, cap: S.cap ? S.cap.status() : null, estate: S.estate ? S.estate.status() : null, realm: S.realm ? S.realm.status() : null, side: S.side ? S.side.status() : null, copy: S.copy ? S.copy.status() : null, fight: S.fight ? S.fight.status() : null, names: S.names ? S.names.status() : null, bossj: S.bossj ? S.bossj.status() : null, mobpow: S.mobpow ? S.mobpow.status() : null, bosshp: S.bosshp ? S.bosshp.status() : null, obey: S.obey ? S.obey.status() : null, mend: S.mend ? S.mend.status() : null, dice: S.dice ? S.dice.status() : null, walk: S.walk ? S.walk.status() : null, card: S.card ? S.card.status() : null, tally: S.tally ? S.tally.status() : null, hitin: S.hitin ? S.hitin.status() : null, gear: S.gear ? S.gear.status() : null, truth: S.truth ? S.truth.status() : null, pbook: S.pbook ? S.pbook.status() : null, guards: S.guards ? S.guards.status() : null, watch: S.watch ? S.watch.status() : null, link: S.link ? S.link.status() : null, keeper: S.kept ? S.kept.status() : null, jade: S.jade ? S.jade.status() : null, judge: S.judge ? S.judge.status() : null, owner: S.owner ? S.owner.status() : null, fr: S.friends ? S.friends.status() : null, clip: S.clips ? S.clips.status() : null, biz: S.biz ? S.biz.status() : null, tower: S.tower ? S.tower.status() : null, market: S.market ? S.market.status() : null };
  }
  const onReq = (req, res) => {
    let u; try { u = new URL(req.url, 'http://x'); } catch (e) { return send(res, 400, '{"error":"bad url"}'); }
    if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
    if (u.pathname === '/status') return send(res, 200, JSON.stringify(status()));
    if (u.pathname === '/name') { const N = S.names; return send(res, 200, JSON.stringify({ free: N && !N.off && u.searchParams.get('n') ? (N.free(u.searchParams.get('n').slice(0, 60), u.searchParams.get('u') || '') ? 1 : 0) : -1 })); } // รอบ 316: ถามก่อนใช้ยันต์เปลี่ยนชื่อว่าชื่อนี้มีคนใช้แล้วหรือยัง -1 = ตอบไม่ได้
    if (u.pathname === '/boot') { if (req.method === 'POST' && S.link) return void S.link.http(req, res, ipOf(req), CORS); req.resume(); res.writeHead(204, CORS); return res.end(); } // รอบ 301: สัญญาณจากหน้าเว็บก่อนเข้าเกม ตอบ 204 เสมอ
    if (u.pathname === '/ver') return send(res, 200, '{"bad":' + (S.link ? S.link.ver(u.searchParams.get('b')) : 0) + '}'); // รอบ 395: หน้าเว็บถามว่ารุ่นนี้ถูกถอยแล้วหรือยัง ตอบ 0 เสมอเมื่อไม่แน่ใจ
    if (u.pathname === '/' || u.pathname === '/healthz') { const g = S.guards && S.guards.L.find(x => x.id === 'db_open'), ok = !g || g.bad < 4; return send(res, ok ? 200 : 503, '{"ok":' + ok + '}'); } // รอบ 309: ที่เก็บเซฟใช้ไม่ได้ติดกัน 1 นาทีเท่ากับล่ม ผู้เฝ้าเครื่องเห็นแล้วกู้
    if (u.pathname.endsWith('.json') && u.pathname.length > 6) return void rest(req, res, u);
    return send(res, 404, '{"error":"not found"}');
  };
  const server = (o.tlsCert && o.tlsKey) ? https.createServer({ cert: fs.readFileSync(o.tlsCert), key: fs.readFileSync(o.tlsKey) }, onReq) : http.createServer(onReq);
  server.requestTimeout = 30000; server.headersTimeout = 15000;
  // รอบ 274: บีบอัดช่องสด (TH_DEFLATE=1) เบราว์เซอร์ทุกตัวรองรับเองโดยไม่ต้องแก้เกม เครื่องผู้เล่นส่งเซฟทั้งก้อนทุก 4 วินาทีทั้งที่เปลี่ยนจริงไม่ถึงหนึ่งในร้อย การบีบอัดแบบจำของก่อนหน้าจึงเหลือเฉพาะส่วนที่เปลี่ยน
  // ฝั่งเซิร์ฟเวอร์บีบเฉพาะข้อความยาวเกิน 1 กิโลไบต์และไม่จำของก่อนหน้า (ประหยัดหน่วยความจำต่อคน) เพดานขนาดข้อความคิดหลังคลายแล้วเสมอ
  const wss = new WebSocketServer({ noServer: true, maxPayload: o.maxPayload, perMessageDeflate: o.deflate ? { threshold: 1024, concurrencyLimit: 4, serverNoContextTakeover: true, zlibDeflateOptions: { level: 3, memLevel: 7 } } : false });
  // รอบ 345 (B345-01) เปิดใช้จริง: เซฟ 52 กิโลไบต์ทุก 4 ถึง 5 วินาทีขวางก้าวและการตีที่ต่อคิวในสายเดียวกัน คนต่ออยู่ถึง zMax แล้ว คนที่ต่อเพิ่มใช้แบบไม่บีบ แรงเครื่องจึงเก็บไว้ให้เกมตอนคนเยอะ
  // เบราว์เซอร์ตระกูล Safari (รวมทุกเบราว์เซอร์บน iPhone และ iPad) มีบั๊กหลายตัวกับข้อความที่เซิร์ฟเวอร์บีบส่งไป (WebKit 228296 และ 326651) จึงไม่บีบขาลงให้กลุ่มนี้ทุกรุ่น ยังประหยัดขาขึ้นซึ่งเป็นส่วนใหญ่ได้
  // รุ่น 15 ลงไปหลุดตั้งแต่ตกลงใช้การบีบอัด จึงไม่ตกลงใช้เลย ทำงานแบบเดิมทุกอย่าง
  const webkit = ua => { ua = String(ua || ''); return /iPhone|iPad|iPod|CriOS|FxiOS/.test(ua) || (/AppleWebKit/.test(ua) && !/Chrome\/|Chromium\//.test(ua)); };
  const noZ = ua => { ua = String(ua || ''); const m = /(?:iPhone OS|CPU OS) (\d+)_/.exec(ua) || (/Macintosh/.test(ua) && webkit(ua) ? /Version\/(\d+)\./.exec(ua) : null); return !!m && +m[1] < 16; };
  const ipOf = req => { if (o.trustProxy) { const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (f) return f; } return (req.socket && req.socket.remoteAddress) || '?'; };
  server.on('upgrade', (req, socket, head) => {
    let pn = ''; try { pn = new URL(req.url, 'http://x').pathname; } catch (e) { }
    const ip = ipOf(req), n = S.perIp.get(ip) || 0;
    if (pn !== '/ws' || S.closed) { socket.destroy(); return; }
    if (S.conns.size >= o.maxConns || n >= o.maxPerIp) { socket.write('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n'); socket.destroy(); return; }
    if (o.deflate && (S.conns.size >= o.zMax || noZ(req.headers['user-agent']))) delete req.headers['sec-websocket-extensions'];
    wss.handleUpgrade(req, socket, head, ws => {
      const c = mkConn(ws, ip); c.sock = socket; c.plain = webkit(req.headers['user-agent']); S.conns.add(c); S.perIp.set(ip, (S.perIp.get(ip) || 0) + 1); if (S.link) S.link.open(c);
      ws.on('message', (d, bin) => { try { onMsg(c, d, bin); } catch (e) { S.oddE++; o.log('op error', 'message', String(e && e.stack || e)); try { c.ws.close(1011, 'bad'); } catch (x) { } } }); // รอบ 408 ข้อความเดียวของเครื่องเดียวต้องไม่ทำให้โปรแกรมของทุกคนสะดุด ปิดแค่สายนั้น
      ws.on('pong', () => { c.pong = Date.now(); if (S.link) try { S.link.pong(c); } catch (e) { } });
      ws.on('error', () => { });
      ws.on('close', code => {
        unhold(c); if (!S.conns.delete(c)) return; if (S.dice && c.sdL) S.dice.bye(c); S.wIn += socket.bytesRead || 0; S.wOut += socket.bytesWritten || 0; if (S.link) S.link.closed(c, code); if (c.bot) S.crowd.leave(c);
        const k = (S.perIp.get(ip) || 1) - 1; if (k <= 0) S.perIp.delete(ip); else S.perIp.set(ip, k);
        S.dirty.delete(c); S.idle.delete(c); c.lazy = []; c.out.clear();
        try { timed('drop', () => engine.drop(c)); } catch (e) { S.dbErr(e); o.log('drop error', String(e && e.stack || e)); }
      });
      c.push('{"h":1,"now":' + o.now() + ',"v":' + JSON.stringify(VERSION) + '}', true);
    });
  });
  return {
    o, engine, store, rules, verifier, server, status, S,
    listen() { return new Promise((res, rej) => { server.once('error', rej); server.listen(o.port, o.host, () => { server.removeListener('error', rej); res(server.address().port); }); }); },
    close() {
      S.closed = true; S.unarm();
      return new Promise(res => {
        for (const c of [...S.conns]) { c.endWhy = 'stop'; try { c.ws.close(1012, 'restart'); } catch (e) { } }
        setTimeout(() => { for (const c of [...S.conns]) { try { c.ws.terminate(); } catch (e) { } } server.close(() => { let g = null; try { g = S.copy ? S.copy.stop() : null; } catch (e) { } Promise.resolve(g).catch(() => { }).then(() => { try { store.close(); } catch (e) { } res(); }); }); /* ผู้จดสำเนาต้องปล่อยไฟล์ก่อนเกมปิดฐานข้อมูล (รอบ 386) */ if (server.closeAllConnections) server.closeAllConnections(); }, 150);
      });
    },
  };
}

if (require.main === module) {
  const E = process.env, num = (k, d) => E[k] !== undefined && E[k] !== '' && Number.isFinite(+E[k]) ? +E[k] : d;
  const dataDir = E.TH_DATA_DIR || path.join(__dirname, '..', 'data');
  if (E.TH_TEST_AUTH === '1' && !['127.0.0.1', 'localhost', '::1'].includes(E.TH_HOST || '127.0.0.1')) { console.error('ห้ามเปิดโหมดบัตรทดสอบบนเครื่องที่รับการเชื่อมต่อจากภายนอก'); process.exit(2); }
  if (E.TH_MEMORY_ONLY !== '1') fs.mkdirSync(dataDir, { recursive: true });
  // รอบ 309: เปิดไม่ขึ้นเพราะที่เก็บเซฟ ออกด้วยรหัสที่บอกเหตุ ผู้เฝ้าเครื่อง (server/deploy/keeper.sh) อ่านแล้วกู้ให้ตรงจุด 91 ไฟล์เสีย 92 ไฟล์หายหรือว่างทั้งที่เคยมีข้อมูล 93 ดิสก์เต็ม 94 สิทธิ์ไฟล์
  const MARK = path.join(dataDir, 'game.mark'), dbCode = e => { const c = e && e.errcode & 255; return c === 11 || c === 26 ? 91 : c === 13 ? 93 : c === 3 || c === 8 || c === 14 ? 94 : 1; };
  let srv = null; const log = (...a) => { console.log(new Date().toISOString(), ...a); if (srv && srv.S.watch && /error|ผิดพลาด|ไม่ได้จับ/.test(String(a[0]))) srv.S.watch.onErr(a.join(' ')); };
  try { srv = createServer({
    port: num('TH_PORT', 8080), host: E.TH_HOST || '127.0.0.1', dataFile: E.TH_MEMORY_ONLY === '1' ? null : path.join(dataDir, 'game.db'),
    rulesFile: E.TH_RULES || path.join(__dirname, '..', '..', 'firebase.rules'), projectId: E.TH_PROJECT_ID || 'wongtragoon-6123',
    memTops: E.TH_MEM_TOPS ? E.TH_MEM_TOPS.split(',').map(s => s.trim()).filter(Boolean) : DEFAULT_MEM,
    maxConns: num('TH_MAX_CONNS', 1500), maxPerIp: num('TH_MAX_PER_IP', 80), rate: num('TH_RATE', 200), burst: num('TH_BURST', 1500), flushMs: num('TH_FLUSH_MS', 25),
    trustProxy: E.TH_TRUST_PROXY === '1', testAuth: E.TH_TEST_AUTH === '1', tlsCert: E.TH_TLS_CERT || null, tlsKey: E.TH_TLS_KEY || null, log, deflate: E.TH_DEFLATE === '1', zMax: num('TH_ZMAX', 120),
  }); } catch (e) { console.error('เปิดเซิร์ฟเวอร์ไม่ได้', e); process.exit(dbCode(e)); }
  if (srv.store.q) { let any = null; try { any = srv.store.q.q.anyAll.get(); } catch (e) { console.error('อ่านฐานข้อมูลไม่ได้', e); process.exit(dbCode(e)); } if (!any && fs.existsSync(MARK)) { console.error('ฐานข้อมูลว่างเปล่าทั้งที่เคยมีข้อมูล ไม่เปิดให้ผู้เล่นเข้า รอผู้เฝ้าเครื่องกู้'); process.exit(92); } if (any) try { fs.closeSync(fs.openSync(MARK, 'a')); } catch (e) { } }
  if (E.TH_MEMORY_ONLY !== '1') try { const n = require('./carry').carryIn(srv, path.join(dataDir, 'inbox')); if (n !== -1) log('ข้อมูลที่พาข้ามการเริ่มบริการใหม่', n === -2 ? 'ไฟล์เก่าหรือเสีย ไม่ใช้' : n + ' แถว'); } catch (e) { log('รับข้อมูลที่พาข้ามมาไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 276 ก่อนรับผู้เล่น
  srv.listen().then(p => log('เซิร์ฟเวอร์ไทย รุ่น', VERSION, 'พร้อมที่', (E.TH_HOST || '127.0.0.1') + ':' + p, 'เก็บลงดิสก์:', E.TH_MEMORY_ONLY === '1' ? 'ไม่' : dataDir)).catch(e => { console.error('เปิดเซิร์ฟเวอร์ไม่ได้', e); process.exit(1); });
  if (E.TH_MEMORY_ONLY !== '1') try { inbox.start(srv, path.join(dataDir, 'inbox'), srv.o.rulesFile, pushId, { log }); } catch (e) { log('เปิดช่องประกาศไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 271: ประกาศถึงผู้เล่นจากเครื่องเซิร์ฟเวอร์
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_OWNER !== '0') try { require('./owner').start(srv, { dir: path.join(dataDir, 'inbox'), file: path.join(dataDir, 'owner.cap'), log }); } catch (e) { log('เปิดช่องคำสั่งไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 349: คำสั่งจากแผงปุ่ม อ่านจากไฟล์ในเครื่องเท่านั้น ปิดได้ด้วย TH_OWNER=0
  if (E.TH_MEMORY_ONLY !== '1') try { watch.start(srv, Object.assign(watch.fromRules(srv.o.rulesFile), { file: path.join(dataDir, 'watch.json'), backupDir: E.TH_BACKUP_DIR || '/var/backups/ipo-thai', diskDir: dataDir, log })); } catch (e) { log('เปิดตัวตรวจไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 271: ตัวตรวจบนเซิร์ฟเวอร์
  if (E.TH_MEMORY_ONLY !== '1') try { crowd.start(srv, { dir: path.join(dataDir, 'inbox'), tops: watch.fromRules(srv.o.rulesFile).tops, log }); } catch (e) { log('เปิดทางเข้าของบอทไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 276: บอททดสอบภาระ ปกติปิดสนิท
  if (E.TH_MEMORY_ONLY !== '1') try { require('../rules/limit-lib').mine(path.join(dataDir, 'limit.json'), log); } catch (e) { log('อ่านเลขเพดานของเครื่องไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 298 ต้องมาก่อนสมุดทั้งสามเล่ม
  const fix = settle.conf(path.join(dataDir, 'settle.json'), E.TH_SETTLE === '2' ? 2 : E.TH_SETTLE === '0' ? 0 : 1); // รอบ 293 ผู้แก้ยอด โหมด 1 คิดและจดอย่างเดียว ตั้ง TH_SETTLE=2 จึงแก้จริง (ผู้บงการสั่งเจาะจงเท่านั้น)
  const JF = path.join(dataDir, 'judge.json'), fixOf = k => require('./judge').pre(JF, k, fix); // รอบ 315 บนเครื่องจริงเปิดปิดการตัดสินจริงด้วยไฟล์นี้ (judge.js) ไม่ต้องเริ่มบริการใหม่
  const jb = Object.assign({ real: ['jade:*'] }, settle.conf(path.join(dataDir, 'settle.json'), E.TH_JBOOK === '2' ? 2 : E.TH_JBOOK === '0' ? 0 : 1, 'jade')); // รอบ 314 สมุดของใช้ร้านหยก: ค่าของเครื่องอยู่ในช่อง jade ของ settle.json โหมดมาจาก TH_JBOOK หรือช่อง jad ของสวิตช์
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_MONEY !== '0') try { money.start(srv, { file: path.join(dataDir, 'money.db'), fix: fixOf('mon'), log }); } catch (e) { log('เปิดสมุดบัญชีเงินไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 278: คิดเงินคู่ไปเงียบๆ ไม่มีผลกับผู้เล่น ปิดได้ด้วย TH_MONEY=0
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_ITEMS !== '0') try { items.start(srv, { file: path.join(dataDir, 'items.db'), scanWait: 1200000, fix: fixOf('itm'), jade: require('./judge').pre(JF, 'jad', jb), log }); } catch (e) { log('เปิดสมุดของไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 284: คิดของคู่ไปเงียบๆ แบบเดียวกับเงิน ปิดได้ด้วย TH_ITEMS=0 ไล่เซฟบนดิสก์หลังสมุดเงินไล่จบ ไม่แย่งแรงกัน
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_REALM !== '0') try { realm.start(srv, { file: path.join(dataDir, 'realm.db'), scanWait: 2400000, fix: fixOf('rlm'), log }); } catch (e) { log('เปิดสมุดขั้นพลังไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 286: คิดขั้นพลังและแต้มฝึกฝนคู่ไปเงียบๆ แบบเดียวกับเงิน ปิดได้ด้วย TH_REALM=0
  if (E.TH_MEMORY_ONLY !== '1') try { require('./judge').start(srv, { file: JF, base: fix.mode, real: fix.real, own: { jad: jb }, log }); } catch (e) { log('เปิดสวิตช์ตัดสินจริงไม่ได้ เซิร์ฟเวอร์จดอย่างเดียว', String(e && e.message || e)); } // รอบ 315 ต้องมาหลังสมุดทุกเล่ม
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_PBOOK !== '0') try { require('./power-book').start(srv, { log }); } catch (e) { log('เปิดสมุดค่าพลังไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 305: ค่าพลังที่เพิ่มต้องมีรายการจ่าย จดอย่างเดียว ใช้เซฟที่ truth.js เปิด ปิดได้ด้วย TH_PBOOK=0
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_MONEY !== '0' && E.TH_TRUTH !== '0') try { require('./truth').start(srv, { log }); } catch (e) { log('เปิดตัวเทียบยอดจริงในเซฟไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 298: เทียบอย่างเดียว ไม่แตะเซฟ ปิดได้ด้วย TH_TRUTH=0
  if (E.TH_FIGHT !== '0') try { fight.start(srv, { mode: E.TH_FIGHT === '2' ? 2 : 1, log }); } catch (e) { log('เปิดผู้ตัดสินการต่อสู้ไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 287: โหมด 1 คิดคู่ไปเงียบๆ ตั้ง TH_FIGHT=2 จึงตัดสินจริง ปิดได้ด้วย TH_FIGHT=0
  if (E.TH_HITIN !== '0') try { hitin.start(srv, { mode: E.TH_HITIN === '2' ? 2 : 1, log }); } catch (e) { log('เปิดผู้คิดความเสียหายฝั่งคนโดนไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 306: คิดคู่ไปเงียบๆ นับอย่างเดียว ปิดได้ด้วย TH_HITIN=0
  if (E.TH_CARD !== '0') try { require('./card').start(srv, { mode: E.TH_CARD === '2' ? 2 : 1, owner: watch.fromRules(srv.o.rulesFile).owner, log }); } catch (e) { log('เปิดผู้ตรวจบัตรผู้เล่นไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 317: ค่าพลังบนบัตรต้องไม่เกินที่ขั้นของเซฟทำได้ โหมด 1 นับอย่างเดียว ตั้ง TH_CARD=2 จึงเขียนเท่าเพดาน
  if (E.TH_TALLY !== '0') try { require('./tally').start(srv, { file: E.TH_MEMORY_ONLY === '1' ? null : path.join(dataDir, 'tally.json'), sw: E.TH_MEMORY_ONLY === '1' ? null : path.join(dataDir, 'judge.json'), auto: { fight: !E.TH_FIGHT, hitin: !E.TH_HITIN, card: !E.TH_CARD }, log }); } catch (e) { log('เปิดสมุดนับผลเทียบไม่ได้ เซิร์ฟเวอร์ทำงานต่อ คิดคู่ไปเงียบๆ', String(e && e.message || e)); } // รอบ 317: เก็บหลักฐานข้ามการเริ่มบริการใหม่ ครบเมื่อไรผู้ตัดสินการต่อสู้ที่คนไม่ได้เลือกโหมดไว้เลื่อนเป็นตัดสินจริงเอง
  // รอบ 316: ผู้ตัดสินชื่อผู้ส่ง และรางวัลราชันโลกใบเล็ก เริ่มแบบคิดคู่ไปเงียบๆ แล้วขึ้นขั้นเองเมื่อหลักฐานครบ (stage.js) TH_NAMES กับ TH_BOSSJ ใส่ 0 1 2 เพื่อสั่งเอง
  const wantOf = v => (['0', '1', '2'].includes(v) ? +v : null), JF6 = path.join(dataDir, 'judge.json');
  try { require('./names').start(srv, { want: wantOf(E.TH_NAMES), file: JF6, owner: watch.fromRules(srv.o.rulesFile).owner, log, out: L => { fs.writeFile(path.join(dataDir, 'names.json'), JSON.stringify(L), () => { }); } }); } catch (e) { log('เปิดผู้ตัดสินชื่อไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); }
  try { require('./bossjade').start(srv, { want: wantOf(E.TH_BOSSJ), file: JF6, log }); } catch (e) { log('เปิดผู้ตัดสินรางวัลราชันไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); }
  if (E.TH_MOBPOW !== '0') try { require('./mobpow').start(srv, { want: wantOf(E.TH_MOBPOW), file: JF6, log }); } catch (e) { log('เปิดผู้ตัดสินการล้มอสูรไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 321: บัญชีล้มอสูรได้เร็วสุดเท่าไรจากกำลังจริง เริ่มแบบคิดคู่ไปเงียบๆ แล้วขึ้นขั้นเองเมื่อหลักฐานครบ ปิดได้ด้วย TH_MOBPOW=0
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_OBEY !== '0') try { require('./obey').start(srv, { want: wantOf(E.TH_OBEY), file: JF6, owner: watch.fromRules(srv.o.rulesFile).owner, log }); } catch (e) { log('เปิดผู้บังคับคำตัดสินไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 330: ผลของคำสั่งแก้ยอดไม่ขึ้นกับว่าเครื่องทำตามหรือไม่ เริ่มแบบคิดคู่ไปเงียบๆ แล้วขึ้นขั้นเอง ต้องมาหลังสมุดทุกเล่ม ปิดได้ด้วย TH_OBEY=0
  if (srv.S.truth && srv.S.pbook && E.TH_MEND !== '0') try { require('./mend').start(srv, { want: wantOf(E.TH_MEND), file: JF6, skip: u => crowd.isBot(u), fromP: Date.UTC(2026, 11, 25, 4, 20), fromS: Date.UTC(2026, 11, 25, 0, 46, 38), log }); } catch (e) { log('เปิดผู้ลงมือแก้เซฟไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 339: ค่าพลังที่ไม่ได้จ่ายและยอดในเซฟที่ไม่ตรงสมุด เริ่มคิดคู่แล้วขึ้นขั้นเอง (from = เวลาที่สมุดเริ่มจดเงียบๆ บนเครื่องจริง) ปิดได้ด้วย TH_MEND=0
  if (srv.S.money && srv.S.items && srv.S.realm && E.TH_DICE !== '0') try { require('./dice').start(srv, { want: wantOf(E.TH_DICE), file: JF6, log }); } catch (e) { log('เปิดผู้สุ่มไม่ได้ เกมสุ่มเองตามเดิม', String(e && e.message || e)); } // รอบ 342: ของตก หลอม จารึก ปิดได้ด้วย TH_DICE=0
  if (E.TH_WALK !== '0') try { const own = watch.fromRules(srv.o.rulesFile).owner; require('./walk').start(srv, { want: wantOf(E.TH_WALK), file: JF6, skip: u => u === own || crowd.isBot(u), log }); } catch (e) { log('เปิดผู้ตัดสินตำแหน่งไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 332: ตำแหน่งที่เซิร์ฟเวอร์เชื่อได้
  if (E.TH_BOSSHP !== '0' && srv.S.mobpow) try { require('./bosshp').start(srv, { want: wantOf(E.TH_BOSSHP), file: JF6, log }); } catch (e) { log('เปิดผู้ถือเลือดบอสไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 329: เลือด การตาย และส่วนแบ่งของบอสกับอสูรร่วม คิดคู่เงียบๆ แล้วขึ้นขั้นเอง ต้องเปิดหลัง mobpow
  if (E.TH_FRIENDS !== '0') try { friends.start(srv, { log }); } catch (e) { log('เปิดระบบเพื่อนไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 318: คำขอเป็นเพื่อนและส่องกล้อง ปิดได้ด้วย TH_FRIENDS=0
  if (E.TH_MAKER !== '0') try { require('./maker').start(srv, { owner: watch.fromRules(srv.o.rulesFile).owner, log, dir: E.TH_MEMORY_ONLY !== '1' ? path.join(dataDir, 'inbox') : '' }); } catch (e) { log('เปิดเครื่องมือสร้างของไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 350: ต้องเปิดหลังสมุดเงินและสมุดของ ปิดได้ด้วย TH_MAKER=0
  if (E.TH_CITY !== '0') try { require('./city').start(srv, { owner: watch.fromRules(srv.o.rulesFile).owner, dir: E.TH_MEMORY_ONLY === '1' ? '' : dataDir, log }); } catch (e) { log('เปิดระบบเมืองหลวงไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 381: ต้องเปิดหลังสมุดเงิน ปิดทั้งหมดด้วย TH_CITY=0 ปิดทีละระบบด้วย TH_QUEUE TH_BANK TH_ESTATE TH_BIZ
  if (E.TH_CLIPS !== '0') try { clips.start(srv, { file: E.TH_MEMORY_ONLY === '1' ? '' : JF6, key: E.TH_YT_KEY, owner: watch.fromRules(srv.o.rulesFile).owner, net: E.TH_CLIPS !== '1' && E.TH_MEMORY_ONLY !== '1', log }); } catch (e) { log('เปิดคลังเพลงไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 323: คลังเพลงและคลิปในรถ ปิดได้ด้วย TH_CLIPS=0 ใส่ 1 = มีแต่คลัง ไม่ถามข้างนอก
  if (E.TH_GEAR !== '0') try { gear.start(srv, { mode: E.TH_GEAR === '1' ? 1 : 2, file: E.TH_MEMORY_ONLY === '1' ? '' : JF6, log }); } catch (e) { log('เปิดผู้ตัดสินของแต่งจากร้านหยกไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 312: ตัดเสียงและป้ายของที่ไม่ได้ซื้อ เปิดหลังผู้ตัดสินการต่อสู้และผู้ตรวจบัตร ตั้ง TH_GEAR=1 นับอย่างเดียว ปิดได้ด้วย TH_GEAR=0
  if (E.TH_LINK !== '0') try { link.start(srv, { file: E.TH_MEMORY_ONLY === '1' ? null : path.join(dataDir, 'link.json'), log }); } catch (e) { log('เปิดตัวเฝ้าทางเข้าและสายไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 301: ดูและนับอย่างเดียว ไม่มีผลกับผู้เล่น ปิดได้ด้วย TH_LINK=0 เปิดก่อนส่วนตรวจส่วนตัวซึ่งต้องเป็นตัวฟังการเขียนตัวสุดท้าย
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_SIDE !== '0') try { side.start(srv, { dir: path.join(dataDir, 'side'), dbFile: srv.o.dataFile, rulesFile: srv.o.rulesFile, log }); } catch (e) { log('เปิดส่วนตรวจส่วนตัวไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 283: เปิดหลังตัวอื่นที่ฟังการเขียน เพราะต้องได้ชื่อบัญชีของผู้เขียน ปิดได้ด้วย TH_SIDE=0
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_COPY !== '0') try { require('./copy').start(srv, { dir: path.join(dataDir, 'copy'), dbFile: srv.o.dataFile, every: num('TH_COPY_MS', 30000), far: path.join(E.TH_BACKUP_DIR || '/var/backups/ipo-thai', 'offsite.ok'), log }); } catch (e) { log('เปิดผู้จดสำเนาเซฟไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 386: จดเซฟที่เปลี่ยนทุก 30 วินาทีด้วยโปรแกรมแยก ฐานข้อมูลเสียแล้วถอยไม่เกินราวครึ่งนาที ปิดได้ด้วย TH_COPY=0
  if (srv.store.q && E.TH_CK !== '0') srv.store.q.ckOn(num('TH_CK_MS', 10000)); // รอบ 309 (B309-12): เธรดแยกรอดิสก์แทนเกม ปิดได้ด้วย TH_CK=0
  if (E.TH_MEMORY_ONLY !== '1' && E.TH_JADE !== '0') try { require('./jade-gift').start(srv, { file: path.join(dataDir, 'jade-gift.json'), log }); } catch (e) { log('เปิดตัวแจกหยกไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 310: แจกครั้งเดียว หมดเวลาแล้วไม่ทำอะไร ปิดได้ด้วย TH_JADE=0
  if (E.TH_KEEPER) try { require('./kept').start(srv, { file: E.TH_KEEPER, wake: path.join(dataDir, 'inbox', 'wake-keeper'), log }); srv.S.onDbBad = () => { log('ฐานข้อมูลเสียระหว่างทำงาน ปิดตัวเองให้ผู้เฝ้าเครื่องกู้'); setTimeout(() => process.exit(91), 50); }; } catch (e) { log('เปิดตัวดูผู้เฝ้าเครื่องไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 309: ผู้เฝ้าเครื่องเป็นโปรแกรมแยก ตั้ง TH_KEEPER เป็นที่อยู่ไฟล์ชีพจรของมัน
  try { const G = guards.start(srv, { dataFile: srv.o.dataFile, log }); if (srv.S.money) srv.S.money.guards(G); if (srv.S.items) srv.S.items.guards(G); if (srv.S.realm) srv.S.realm.guards(G); if (srv.S.judge) srv.S.judge.guards(G); if (srv.S.owner) srv.S.owner.guards(G); if (srv.S.side) srv.S.side.guards(G); if (srv.S.copy) srv.S.copy.guards(G); if (srv.S.fight) srv.S.fight.guards(G); if (srv.S.names) srv.S.names.guards(G); if (srv.S.bossj) srv.S.bossj.guards(G); if (srv.S.mobpow) srv.S.mobpow.guards(G); if (srv.S.bosshp) srv.S.bosshp.guards(G); if (srv.S.obey) srv.S.obey.guards(G); if (srv.S.mend) srv.S.mend.guards(G); if (srv.S.dice) srv.S.dice.guards(G); if (srv.S.walk) srv.S.walk.guards(G); if (srv.S.hitin) srv.S.hitin.guards(G); if (srv.S.gear) srv.S.gear.guards(G); if (srv.S.card) srv.S.card.guards(G); if (srv.S.tally) srv.S.tally.guards(G); if (srv.S.truth) srv.S.truth.guards(G); if (srv.S.pbook) srv.S.pbook.guards(G); if (srv.S.link) srv.S.link.guards(G); if (srv.S.friends) srv.S.friends.guards(G); if (srv.S.clips) srv.S.clips.guards(G); if (srv.S.maker) srv.S.maker.guards(G); if (srv.S.city) srv.S.city.guards(G); if (srv.S.kept) srv.S.kept.guards(G); if (srv.S.jade) srv.S.jade.guards(G); } catch (e) { log('เปิดตัวกันตัวซ่อมไม่ได้ เซิร์ฟเวอร์ทำงานต่อ', String(e && e.message || e)); } // รอบ 278 ต้องเปิดเป็นอย่างสุดท้าย
  if (srv.verifier.loadKeys) srv.verifier.loadKeys().catch(e => log('โหลดกุญแจตรวจบัตรผ่านล่วงหน้าไม่ได้ จะลองใหม่เมื่อมีคนเข้า', String(e && e.message || e))); // รอบ 360: พร้อมก่อนผู้เล่นต่อกลับหลังเริ่มบริการใหม่
  let stopping = false; const stop = () => { if (stopping) return; stopping = true; log('กำลังปิด'); try { if (srv.S.owner) srv.S.owner.stop(); } catch (e) { } try { if (srv.S.dice) srv.S.dice.stop(); } catch (e) { } try { if (srv.S.side) srv.S.side.stop(); } catch (e) { } try { if (srv.S.link) { srv.S.link.save(); srv.S.link.stop(); } } catch (e) { } try { if (srv.S.tally) srv.S.tally.stop(); } catch (e) { } try { if (srv.S.clips) srv.S.clips.stop(); } catch (e) { } try { if (srv.S.city) srv.S.city.stop(); } catch (e) { } try { if (srv.S.truth) srv.S.truth.stop(); } catch (e) { } try { if (srv.S.judge) srv.S.judge.stop(); } catch (e) { } try { if (srv.S.money) srv.S.money.stop(); } catch (e) { } try { if (srv.S.items) srv.S.items.stop(); } catch (e) { } try { if (srv.S.realm) srv.S.realm.stop(); } catch (e) { } srv.close().then(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref(); };
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
  process.on('uncaughtException', e => { log('ข้อผิดพลาดที่ไม่ได้จับ', String(e && e.stack || e)); });
  process.on('unhandledRejection', e => { log('คำสัญญาที่ไม่ได้จับ', String(e && e.stack || e)); });
  setInterval(() => { try { const s = srv.status(); log('สถานะ', JSON.stringify({ conns: s.conns, authed: s.authed, views: s.views, writes: s.writes, denied: s.denied, rssMb: s.rssMb, ruleErrs: s.ruleErrs })); } catch (e) { log('งานวนสถานะผิดพลาด', String(e && e.message || e)); } }, 300000).unref();
}

module.exports = { createServer, pushId, toWire, VERSION, DEFAULT_MEM, DEFAULT_KEEP };
