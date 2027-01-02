'use strict';
// ตัวเฝ้าทางเข้าและสายของผู้เล่น (รอบ 301 ผู้บงการสั่ง 25 ธ.ค. 2569 02:36 ให้เซิร์ฟเวอร์จับเรื่องที่ยังมองไม่เห็นให้ครบ)
// เดิมเซิร์ฟเวอร์รู้เฉพาะเรื่องของเครื่องที่เข้าเกมได้แล้ว (รายงานรายเครื่องเริ่มส่งหลังเข้าเกม 45 วินาที) คนที่เปิดหน้าไม่ขึ้น ล็อกอินไม่ผ่าน เข้าเกมไม่ถึง หลุดบ่อย หรือเน็ตช้าอยู่คนเดียว ไม่มีใครเห็น
// สองแหล่ง
//   หนึ่ง สิ่งที่เซิร์ฟเวอร์เห็นเอง: สายที่ต่อ ยืนยันตัว เข้าเกม (เขียนตำแหน่งครั้งแรก) หลุด และเวลาไปกลับของปิงที่เซิร์ฟเวอร์ส่งทุก 20 วินาทีอยู่แล้ว เชื่อได้
//   สอง สัญญาณจากหน้าเว็บก่อนเข้าเกม (POST /boot จากสคริปต์ต้นหน้าและตัวเฝ้าในตัวเริ่มเกม src/game/entry-watch.js) ใครก็ส่งได้ จึงเชื่อได้ไม่เต็ม ใช้นับและเตือนเมื่อมาจากหลายที่อยู่เท่านั้น ไม่ใช้ตัดสินใคร
// ไม่อยู่ในทางตัดสินของเกม: ไม่ปฏิเสธคำขอ ไม่ตัดสาย ไม่เขียนฐานข้อมูล ทุกจุดที่ถูกเรียกจากทางเดินของเกมจับข้อผิดพลาดไว้เอง พังเองไม่ทำให้การต่อสายหรือการเขียนล้ม
// หน้าสถานะเปิดได้ทุกคน: มีแต่ตัวเลขกับรหัสเหตุที่กำหนดไว้ ไม่มีชื่อ รหัสบัญชี ที่อยู่ หรือข้อความดิบจากเครื่องผู้เล่น รายละเอียดอยู่ในไฟล์ link.json ข้างฐานข้อมูล อ่านผ่านรายงานเข้ารหัส หัวข้อ #link (รหัสบัญชีถูกย่อเป็น 6 ตัวแบบเดียวกับหัวข้อ #stuck)
// เกณฑ์เตือนเต็มที่ตั้งแต่นาทีแรก ไม่มีช่วงผ่อน (รอบ 309 ผู้บงการสั่ง 25 ธ.ค. 2569 06:25 ห้ามหลวม) อ่านจากเครื่องจริงแล้ว ค่าปกติของทุกเรื่องที่เตือนคือศูนย์
const fs = require('fs'), crypto = require('crypto');
const { isBot } = require('./crowd'), { label, norm } = require('./watch');
const MIN = 60000, WIN = 65 * MIN, DAY = 1440 * MIN;
// ขั้นของการเข้าเกม: t หน้าเริ่มโหลด (w30 w90 w240 = ผ่านไปเท่านี้วินาทีแล้วยังโหลดไม่จบ) q ออกไปก่อนโหลดจบ l โหลดจบตัวเริ่มเกมทำงาน f ตัวเข้าสู่ระบบ (โหลดจากภายนอก: sdk โหลดไม่ได้ slow ช้าเกิน 20 วินาที ok มาแล้วหลังช้า) i ข้อความปัญหาที่หน้าเข้าสู่ระบบ a ยืนยันตัวผ่าน x เกมเริ่มไม่สำเร็จ g เข้าเกมได้
const CODES = { t: ['', 'w30', 'w90', 'w240'], q: [''], l: [''], f: ['sdk', 'slow', 'ok'], i: ['cred', 'form', 'many', 'net', 'nosdk', 'retry', 'thw', 'fail', 'cfg', 'err', 'unk'], a: [''], x: ['start', 'load', 'hang', 'dead'], g: [''] }; // dead = หน้าโหลดครบแล้วแต่ตัวเริ่มเกมไม่ทำงานเลย (สคริปต์ต้นหน้าเป็นคนบอก รอบ 395)
const RANK = { t: 0, q: 0, l: 1, f: 1, i: 2, a: 3, x: 3, g: 5 };
const USER = new Set(['cred', 'form', 'many']); // ผู้เล่นกรอกผิดเอง ไม่ใช่เกมเสีย ไม่เข้าเกณฑ์เตือน
const ICODE = { net: 'net', retry: 'net', nosdk: 'sdk', thw: 'thw', fail: 'other', cfg: 'other', err: 'other', unk: 'other' };
const WHY = { load: 'หน้าเว็บโหลดไม่จบ', sdk: 'โหลดตัวเข้าสู่ระบบไม่ได้', net: 'ล็อกอินไม่ได้เพราะเน็ต', thw: 'ต่อเซิร์ฟเวอร์เกมไม่ได้', fatal: 'เกมเริ่มไม่สำเร็จ', stall: 'ล็อกอินผ่านแล้วเข้าไม่ถึงเกม', other: 'เหตุอื่น' };
const ID = /^[a-z0-9]{6,32}$/, BUILD = /^\d{13}$/, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const h6 = s => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 6); // วิธีเดียวกับหัวข้อ #stuck ของรายงาน
const med = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const pct = (a, p) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
const fam = ua => { ua = String(ua || ''); const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'other', br = /SamsungBrowser/.test(ua) ? 'Samsung' : /Edg\//.test(ua) ? 'Edge' : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'other'; return os + ' ' + br; };
const push = (L, v, max) => { L.push(v); if (L.length > max) L.splice(0, L.length - max); };

class Link {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ every: 5000, file: null, bodyMax: 600, ipBurst: 60, ipPerSec: 1, perSec: 200, devMax: 5000, evMax: 2000, quit: 4 * MIN, grace: 180000, minLive: 5000, reGap: 120000, flakyN: 4, flakyWin: 30 * MIN, massWin: 10000, slowMs: 400, slowTicks: 12, log: () => { }, now: Date.now }, o || {});
    this.reset(); this.born = this.o.now(); this.at = Date.now(); this.iv = null; this.paused = false; this.stopped = false; this.err0 = 0; this.savedAt = 0; this.dirty = false;
    if (this.o.file) this.load();
  }
  reset() {
    this.st = { n: 0, bad: 0, lim: 0, big: 0, err: 0, lastE: '' };
    this.dev = new Map(); this.ipq = new Map(); this.sec = [0, 0]; this.fails = []; this.oks = []; this.xs = []; this.ld = []; this.en = []; this.builds = new Map(); this.tip = new Map(); this.bk = this.bk || []; this.keepB = this.keepB || []; this.salt = crypto.randomBytes(8).toString('hex');
    this.cn = { open: 0, auth: 0, in: 0, by: {} }; this.pend = new Set(); this.gone = new Map(); this.drops = []; this.cyc = []; this.miss = []; this.mass = []; this.et = []; this.rt = { p50: 0, p90: 0, max: 0, n: 0, slow: 0, hot: 0, hotT: 0 }; this.flaky = new Map(); this.slowU = new Map();
  }
  iph(ip) { return crypto.createHash('sha1').update(this.salt + ip).digest('hex').slice(0, 8); }
  oops(e) { this.st.err++; this.st.lastE = String(e && e.message || e).slice(0, 120); }

  // ---------- หนึ่ง สัญญาณจากหน้าเว็บก่อนเข้าเกม ----------
  // คำขอ POST /boot ตอบ 204 เสมอ ไม่บอกผู้ส่งว่ารับหรือทิ้ง
  http(req, res, ip, head) {
    const end = () => { try { res.writeHead(204, head || {}); res.end(); } catch (e) { } };
    try {
      if (this.paused || this.stopped) { req.resume(); return end(); }
      let n = 0, big = false; const B = [];
      req.on('data', d => { if (big) return; n += d.length; if (n > this.o.bodyMax) { big = true; B.length = 0; this.st.big++; end(); try { req.destroy(); } catch (e) { } return; } B.push(d); }); // ใหญ่เกิน: ตอบแล้วตัดสายทันที ไม่รับต่อ
      req.on('error', () => { });
      req.on('end', () => { if (big) return; end(); try { this.beacon(Buffer.concat(B).toString('utf8'), ip, req.headers['user-agent']); } catch (e) { this.oops(e); } });
    } catch (e) { this.oops(e); end(); }
  }
  allow(ip, now) {
    const s = Math.floor(now / 1000); if (this.sec[0] !== s) this.sec = [s, 0]; if (++this.sec[1] > this.o.perSec) return false;
    let b = this.ipq.get(ip); if (!b) { if (this.ipq.size >= this.o.devMax) this.ipq.delete(this.ipq.keys().next().value); this.ipq.set(ip, b = { n: this.o.ipBurst, t: now }); } else { b.n = Math.min(this.o.ipBurst, b.n + Math.max(0, now - b.t) * this.o.ipPerSec / 1000); b.t = now; }
    if (b.n < 1) return false; b.n--; return true;
  }
  beacon(text, ip, ua) {
    const now = this.o.now(); if (!this.allow(String(ip || '?'), now)) { this.st.lim++; return false; }
    let o = null; try { o = JSON.parse(text); } catch (e) { } const bad = () => { this.st.bad++; return false; };
    if (o === null || typeof o !== 'object' || Array.isArray(o)) return bad();
    const d = o.d, p = o.p, s = o.s; let c = o.c === undefined ? '' : o.c;
    if (typeof d !== 'string' || !ID.test(d) || typeof p !== 'string' || !ID.test(p) || typeof s !== 'string' || !own(CODES, s) || typeof c !== 'string') return bad();
    if (!CODES[s].includes(c)) { if (s === 'i') c = 'unk'; else return bad(); }
    const b = typeof o.b === 'string' && BUILD.test(o.b) ? o.b : '', ms = Number.isInteger(o.ms) && o.ms >= 0 && o.ms <= DAY ? o.ms : 0, m = s === 'x' && typeof o.m === 'string' ? norm(o.m.slice(0, 200)) : '';
    this.st.n++; this.dirty = true; const iph = this.iph(ip);
    let D = this.dev.get(d); if (D) this.dev.delete(d); else { if (this.dev.size >= this.o.devMax) this.dev.delete(this.dev.keys().next().value); D = { at: null, why: '', whyT: 0, okT: 0, n: 0, ip: iph, fam: fam(ua) }; } this.dev.set(d, D); D.ip = iph;
    if (D.at && D.at.p !== p) this.fin(d, D, now); // เปิดหน้าใหม่ ครั้งก่อนจบแล้ว
    if (!D.at && D.fp === p) return true; // หน้านี้บอกผลไปแล้ว (เข้าได้ พัง หรือปิดหน้า) ขั้นก่อนหน้าที่มาถึงทีหลังไม่เปิดเรื่องใหม่ เดิมกลายเป็นล็อกอินแล้วค้างทั้งที่เข้าเกมได้ (B395-03)
    if (!D.at) D.at = { p, t0: now - ms, z: now, top: 0, g: 0, x: 0, sdk: 0, slow: 0, a: 0, q: 0, w: 0, ic: '', m: '', b, ld: 0 };
    const A = D.at; A.z = now; if (b) A.b = b; A.top = Math.max(A.top, RANK[s]);
    if (s === 't') { if (c) A.w = Math.max(A.w, +c.slice(1)); }
    else if (s === 'l') { if (!A.ld && ms > 0) { A.ld = ms; push(this.ld, ms, 300); } }
    else if (s === 'q') { A.q = ms >= 8000 ? 1 : 0; if (A.b) this.sawBuild(A.b, d, iph, now); this.fin(d, D, now); D.fp = p; return true; }
    else if (s === 'f') { if (c === 'sdk') A.sdk = 1; else A.slow = c === 'slow' ? 1 : 0; } // slow = เกิน 20 วินาทียังโหลดตัวเข้าสู่ระบบไม่เสร็จ ถ้ามาทีหลังเครื่องส่ง ok มาล้าง
    else if (s === 'i') A.ic = c;
    else if (s === 'a') { A.a = 1; A.ic = ''; }
    else if (s === 'x') { A.x = 1; if (m) { A.m = m; push(this.xs, { t: now, m, ip: iph }, 300); } if (A.b) this.sawBuild(A.b, d, iph, now); this.fin(d, D, now); D.fp = p; return true; } // เกมเริ่มไม่สำเร็จ = ครั้งนั้นจบแล้ว ไม่ต้องรอให้เงียบ
    else if (s === 'g') { A.g = 1; if (ms > 0) push(this.en, ms, 300); if (A.b) this.sawBuild(A.b, d, iph, now); this.fin(d, D, now); D.fp = p; return true; }
    if (A.b) this.sawBuild(A.b, d, iph, now);
    return true;
  }
  sawBuild(b, d, ip, now) { let B = this.builds.get(b); if (!B) { if (this.builds.size >= 20) { let lo = null; for (const k of this.builds.keys()) if (lo === null || k < lo) lo = k; this.builds.delete(lo); } this.builds.set(b, B = { t0: now, ip: new Set(), ok: new Set(), bad: new Set(), gf: new Map() }); } if (B.ip.size < 3000) B.ip.add(ip); return B; }
  // เหตุของการเข้าเกมหนึ่งครั้ง: '' เข้าได้  idle เปิดหน้าไว้เฉยๆ  user กรอกผิดเอง  นอกนั้นคือเข้าไม่ได้
  whyOf(A) { if (A.g) return ''; if (A.x) return 'fatal'; if (A.ic && !USER.has(A.ic)) return ICODE[A.ic] || 'other'; if (A.a) return 'stall'; if (A.ic) return 'user'; if (A.sdk || A.slow) return 'sdk'; if (A.top <= 0 && (A.w >= 30 || A.q)) return 'load'; return 'idle'; } // โหลดไม่จบ = ยังโหลดอยู่หลัง 30 วินาที หรืออยู่รอเกิน 8 วินาทีแล้วปิดหน้าไป ปิดทันทีไม่นับ
  fin(d, D, now) {
    const A = D.at; if (!A) return; D.at = null; const w = this.whyOf(A); if (w === 'idle') return; D.why = w; D.whyT = now; // เปิดทิ้งไว้เฉยๆ ไม่ทับผลของครั้งก่อน
    const B = A.b ? this.builds.get(A.b) : null; // ต่อรุ่น: เครื่องที่เข้าได้ กับเครื่องที่เข้าไม่ได้เพราะเกมหรือเครือข่าย (ไม่รวมกรอกผิดเองและเปิดทิ้งไว้)
    if (w === '') { D.okT = now; push(this.oks, { t: now, d, b: A.b }, this.o.evMax); if (B) { B.bad.delete(d); B.gf.delete(d); if (B.ok.size < 3000) B.ok.add(d); } return; }
    D.n++; if (B && w !== 'user' && !B.ok.has(d) && B.bad.size < 3000) B.bad.add(d);
    if (B && !B.ok.has(d) && B.gf.size < 3000) { if (w === 'fatal') B.gf.set(d, { ip: D.ip, k: 1 }); else if (w === 'stall' && !B.gf.has(d)) B.gf.set(d, { ip: D.ip, k: 2 }); this.judge(A.b, now); } // ความผิดของตัวเกมเท่านั้น โหลดไม่จบ เน็ต กรอกผิด ไม่เข้าที่นี่
    push(this.fails, { t: now, d, w, ip: D.ip, b: A.b, fam: D.fam, m: A.m, ms: A.z - A.t0, ic: A.ic }, this.o.evMax);
  }

  // ---------- สอง สิ่งที่เซิร์ฟเวอร์เห็นเอง ----------
  open(c) { try { if (this.paused) return; c.lk = { t0: this.o.now(), a: 0, in: 0, pt: 0, r: [], sl: 0, mz: 0 }; this.cn.open++; } catch (e) { this.oops(e); } }
  authed(c) {
    try {
      const k = c.lk; if (!k || k.a || c.bot || !c.auth || isBot(c.auth.uid)) return; const now = this.o.now(), u = c.auth.uid; k.a = now; this.cn.auth++; this.pend.add(u); if (c.ip) { const h = this.iph(c.ip); this.tip.delete(h); this.tip.set(h, now); if (this.tip.size > this.o.devMax) this.tip.delete(this.tip.keys().next().value); }
      const g = this.gone.get(u); if (g) { this.gone.delete(u); if (now - g.t <= this.o.reGap) push(this.cyc, { t: now, u, gap: now - g.t }, this.o.evMax); }
    } catch (e) { this.oops(e); }
  }
  // เขียนตำแหน่งหรือรายชื่อออนไลน์ครั้งแรก = เกมเริ่มแล้วจริง (ตัวเริ่มเกมไม่เขียนสองช่องนี้ มีแต่ตัวเกม)
  onWrite(ops, auth) { if (!auth || !this.pend.size || !this.pend.has(auth.uid)) return; for (const op of ops) { const t = op.p[0]; if ((t === 'presence' || t === 'online') && op.v !== null) { this.entered(auth.uid); return; } } } // การลบ (ตอนสายเก่าของบัญชีเดียวกันหลุด) ไม่นับว่าเข้าเกม
  entered(u) { const now = this.o.now(); this.pend.delete(u); for (const c of this.srv.S.conns) { const k = c.lk; if (k && k.a && !k.in && c.auth && c.auth.uid === u) { k.in = now; this.cn.in++; push(this.et, now - k.a, 300); } } }
  live(u, not) { for (const c of this.srv.S.conns) if (c !== not && c.lk && c.lk.in && c.auth && c.auth.uid === u) return true; return false; }
  closed(c, code) {
    try {
      const k = c.lk; if (!k) return; c.lk = null; const now = this.o.now();
      const why = c.cut ? 'cut' : c.endWhy ? String(c.endWhy) : code === 4292 ? 'relink' : code === 1012 ? 'stop' : code === 1000 || code === 1001 ? 'bye' : code === 1003 || code === 1007 || code === 1008 || code === 4003 ? 'proto' : 'drop';
      this.cn.by[why] = (this.cn.by[why] || 0) + 1; if (!k.a || c.bot || !c.auth) return; const u = c.auth.uid;
      if (!k.in) { let more = false; for (const x of this.srv.S.conns) if (x !== c && x.lk && x.lk.a && !x.lk.in && x.auth && x.auth.uid === u) { more = true; break; } if (!more) this.pend.delete(u);
        if (!k.mz && (why === 'drop' || why === 'bye' || why === 'pong') && now - k.a >= this.o.minLive && !this.live(u, c)) push(this.miss, { t: now, u, why, ms: now - k.a }, this.o.evMax); return; }
      if (why === 'drop' || why === 'pong') { push(this.drops, { t: now, u }, this.o.evMax); this.gone.delete(u); this.gone.set(u, { t: now }); if (this.gone.size > this.o.devMax) this.gone.delete(this.gone.keys().next().value); this.dirty = true; }
    } catch (e) { this.oops(e); }
  }
  ping(c) { const k = c.lk; if (k && !k.pt) k.pt = performance.now(); }
  pong(c) { const k = c.lk; if (!k || !k.pt) return; const ms = performance.now() - k.pt; k.pt = 0; k.r.push(ms); if (k.r.length > 5) k.r.shift(); }

  // ---------- รอบตรวจ ----------
  tick() {
    this.at = Date.now(); if (this.paused || this.stopped) return; const now = this.o.now(), S = this.srv.S;
    for (const [d, D] of this.dev) { const A = D.at; if (A && now - A.z > this.o.quit) this.fin(d, D, now); } // เงียบไปนาน ถือว่าครั้งนั้นจบ
    // สายที่ยืนยันตัวแล้วแต่ยังไม่เข้าเกมเกินเวลาผ่อน และความหน่วงของแต่ละสาย
    const R = []; for (const c of S.conns) { const k = c.lk; if (!k || c.bot) continue; if (k.a && !k.in && !k.mz && now - k.a > this.o.grace && c.auth && !this.live(c.auth.uid, c)) { k.mz = 1; push(this.miss, { t: now, u: c.auth.uid, why: 'wait', ms: now - k.a }, this.o.evMax); this.dirty = true; } if (k.in && k.r.length >= 2) R.push([c, med(k.r)]); }
    const all = R.map(x => x[1]), p50 = med(all), lim = Math.max(this.o.slowMs, 3 * p50); let slow = 0; this.slowU.clear();
    for (const [c, m] of R) { const k = c.lk; if (m >= lim && R.length >= 2) k.sl++; else k.sl = 0; if (k.sl >= this.o.slowTicks) { slow++; this.slowU.set(c.auth.uid, Math.round(m)); } }
    const hot = R.length >= 4 && p50 >= this.o.slowMs; if (hot) { if (!this.rt.hotT) this.rt.hotT = now; } else this.rt.hotT = 0;
    this.rt = { p50: Math.round(p50), p90: Math.round(pct(all, .9)), max: Math.round(all.reduce((a, b) => Math.max(a, b), 0)), n: R.length, slow, hot: this.rt.hotT && now - this.rt.hotT >= 2 * MIN ? 1 : 0, hotT: this.rt.hotT };
    // หลุดพร้อมกันหลายคนในช่วงสั้น = เรื่องของเซิร์ฟเวอร์หรือเครือข่าย นับเป็นเรื่องเดียว ไม่นับเป็นหลุดบ่อยรายคน
    const D = this.drops; for (let i = 0; i < D.length; i++) { if (D[i].m !== undefined) continue; if (now - D[i].t < this.o.massWin) break; let j = i; while (j + 1 < D.length && D[j + 1].t - D[i].t <= this.o.massWin) j++; const n = new Set(D.slice(i, j + 1).map(x => x.u)).size, base = Math.max(1, this.cn.liveMax || 0); if (n >= 3 && n >= Math.ceil(base * .4)) { for (let q = i; q <= j; q++) D[q].m = 1; push(this.mass, { t: D[i].t, n }, 200); } else D[i].m = 0; }
    let live = 0; for (const c of S.conns) if (c.lk && c.lk.in && !c.bot) live++; this.cn.liveNow = live; this.cn.liveMax = Math.max(live, Math.round((this.cn.liveMax || 0) * .98)); // จำนวนคนในเกมช่วงที่ผ่านมา ลดลงช้าๆ ใช้เป็นฐานของการหลุดพร้อมกัน
    this.flaky.clear(); const cut = now - this.o.flakyWin, N = new Map(); for (const x of this.cyc) if (x.t >= cut) N.set(x.u, (N.get(x.u) || 0) + 1);
    const massU = new Map(); for (const x of D) if (x.m === 1 && x.t >= cut - this.o.reGap) massU.set(x.u, (massU.get(x.u) || 0) + 1);
    for (const [u, n] of N) { const v = n - (massU.get(u) || 0); if (v >= this.o.flakyN) this.flaky.set(u, v); }
    this.trim(false); if (this.o.file && this.dirty && now - this.savedAt > MIN) this.save();
  }
  trim(hard) {
    const now = this.o.now(), old = L => { let i = 0; while (i < L.length && now - L[i].t > DAY) i++; if (i) L.splice(0, i); };
    for (const L of [this.fails, this.oks, this.xs, this.drops, this.cyc, this.miss, this.mass]) { old(L); if (L.length > this.o.evMax) L.splice(0, L.length - this.o.evMax); }
    for (const [u, g] of this.gone) if (now - g.t > this.o.reGap) this.gone.delete(u); else break;
    for (const [d, D] of this.dev) if (!D.at && now - Math.max(D.whyT, D.okT) > DAY) this.dev.delete(d); else if (!hard) break;
    if (hard) { while (this.dev.size > this.o.devMax) this.dev.delete(this.dev.keys().next().value); while (this.ipq.size > this.o.devMax) this.ipq.delete(this.ipq.keys().next().value); for (const u of this.pend) { let ok = false; for (const c of this.srv.S.conns) if (c.lk && c.lk.a && !c.lk.in && c.auth && c.auth.uid === u) { ok = true; break; } if (!ok) this.pend.delete(u); } }
  }

  // ---------- สรุป ----------
  // เครื่องที่ครั้งล่าสุดในช่วงที่ดูยังเข้าไม่ได้ (เข้าได้ทีหลังแล้วไม่นับ) แยกตามเหตุ
  failing(win) { const now = this.o.now(), by = {}; let user = 0; for (const [d, D] of this.dev) { if (!D.why || D.why === 'idle' || now - D.whyT > win || D.okT > D.whyT) continue; if (D.why === 'user') { user++; continue; } const b = by[D.why] || (by[D.why] = { d: new Set(), ip: new Set() }); b.d.add(d); b.ip.add(D.ip); } return { by, user }; }
  // รุ่นใหม่ที่สุดที่เห็นจากอย่างน้อย 2 ที่อยู่ (เลขรุ่นจากเครื่องเดียวปลอมได้)
  newest() { let k = ''; for (const [b, B] of this.builds) if (B.ip.size >= 2 && b > k) k = b; return k ? Object.assign({ b: k }, this.builds.get(k)) : null; }
  // ---------- ถอยหน้าเว็บ (รอบ 395) ----------
  // รุ่นใหม่บนเว็บเข้าเกมไม่ได้เพราะตัวเกมเอง ตัดสินครั้งเดียวต่อรุ่น แล้วหน้าเว็บทุกเครื่องที่เปิดรุ่นนั้นสลับไปรุ่นก่อนหน้า (prev.html) เอง จนกว่าจะมีรุ่นใหม่กว่า
  // ที่ส่งมาทาง /boot ปลอมได้ จึงนับเฉพาะเมื่อมาจากอย่างน้อยสองที่อยู่ที่เคยมีผู้เล่นยืนยันตัวแล้วจริง และคนที่เข้ารุ่นนี้ได้จริง (รายงานที่ส่งหลังยืนยันตัว) ต้องน้อยกว่าคนที่เข้าไม่ได้
  onBuild(b) { const W = this.srv.S.watch; try { return W && W.onBuild ? W.onBuild(b) : 0; } catch (e) { return 0; } }
  judge(b, now) {
    const N = this.builds.get(b); if (!N || this.paused || this.keepB.includes(b) || this.ver(b)) return false;
    const F = [...N.gf.values()], f = F.filter(x => x.k === 1), tip = L => new Set(L.filter(x => this.tip.has(x.ip)).map(x => x.ip)).size, good = Math.max(N.ok.size, this.onBuild(b));
    const calm = !this.rt.hot && !this.mass.some(x => now - x.t < 15 * MIN) && Date.now() - (this.srv.S.t0 || 0) > 5 * MIN; // เซิร์ฟเวอร์เองเพิ่งเปิดหรือเครือข่ายมีเรื่อง คนค้างกลางทางไม่ใช่ความผิดของหน้าเว็บ
    if (!(f.length >= 3 && tip(f) >= 2 && good < f.length) && !(calm && F.length >= 6 && tip(F) >= 3 && good * 4 <= F.length && now - N.t0 >= 10 * MIN)) return false;
    return this.setBack(b, 'auto', F.length, good);
  }
  // จำรุ่นที่ถอยไว้ไม่เกิน 6 รุ่น รุ่นเก่าสุดหลุดก่อน เลขรุ่นปลอมจึงบังรุ่นจริงไม่ได้
  setBack(b, by, n, g) { this.bk = this.bk.filter(x => x.b !== b).concat({ b, t: this.o.now(), by, n: n | 0, g: g | 0 }).slice(-6); this.keepB = this.keepB.filter(x => x !== b); this.o.log('ถอยหน้าเว็บไปรุ่นก่อนหน้า', by, 'เข้าไม่ได้ ' + (n | 0) + ' เข้าได้ ' + (g | 0)); this.save(); return true; }
  ver(b) { b = String(b || ''); return this.bk.some(x => x.b === b) ? 1 : 0; }
  // ผู้บงการสั่งจากแผง: back ถอยรุ่นที่ผู้เล่นใช้อยู่ตอนนี้  new ใช้รุ่นใหม่ต่อและไม่ถอยรุ่นนั้นเองอีก
  web(v) {
    const W = this.srv.S.watch, N = this.newest(), wb = W && W.newB ? W.newB() : '', b = BUILD.test(wb) ? wb : N ? N.b : '';
    if (v === 'back') { if (!b) return ['ยังไม่เห็นรุ่นบนเว็บ ลองใหม่เมื่อมีคนเปิดเกม']; if (this.ver(b)) return ['ถอยอยู่แล้ว']; const B = this.builds.get(b); this.setBack(b, 'owner', B ? B.gf.size : 0, B ? B.ok.size : 0); return ['ถอยแล้ว คนที่เปิดเกมหลังจากนี้ได้รุ่นก่อนหน้า คนที่กำลังเล่นอยู่ไม่ถูกรบกวน', 'มีรุ่นใหม่กว่าขึ้นเว็บเมื่อไร กลับไปใช้รุ่นล่าสุดเอง']; }
    if (!this.bk.length) return ['ไม่ได้ถอยอยู่ ทุกคนใช้รุ่นล่าสุด']; this.keepB = this.keepB.concat(this.bk.map(x => x.b)).slice(-6); this.bk = []; this.save(); return ['เลิกถอยแล้ว คนที่เปิดเกมหลังจากนี้ได้รุ่นล่าสุด'];
  }
  missing(win) { const now = this.o.now(), U = new Map(); for (const x of this.miss) if (now - x.t <= win) U.set(x.u, x); for (const u of [...U.keys()]) if (this.live(u)) U.delete(u); return U; } // เข้าได้แล้วในภายหลังไม่นับ
  warn() {
    const W = [], now = this.o.now(); if (this.paused || this.stopped) return W;
    const F = this.failing(WIN), need = 3; for (const k of Object.keys(F.by)) { const b = F.by[k]; if (b.d.size >= need && b.ip.size >= 2) W.push('เข้าเกมไม่ได้ ' + b.d.size + ' เครื่อง ' + (WHY[k] || WHY.other)); }
    const N = this.newest(); if (N && now - N.t0 >= 5 * MIN && N.bad.size >= 4 && N.ok.size <= (N.ok.size + N.bad.size) * .25) W.push('รุ่นใหม่เข้าเกมไม่ได้ ' + N.bad.size + ' เครื่อง เข้าได้ ' + N.ok.size + ' เครื่อง');
    const M = this.missing(WIN); if (M.size >= need) W.push('ต่อเซิร์ฟเวอร์แล้วเข้าเกมไม่ถึง ' + M.size + ' คน');
    if (this.flaky.size >= need) W.push('หลุดบ่อย ' + this.flaky.size + ' คน'); const ms = this.mass.filter(x => now - x.t <= WIN); if (ms.length) W.push('ผู้เล่นหลุดพร้อมกัน ' + ms.length + ' ครั้ง มากสุด ' + ms.reduce((a, x) => Math.max(a, x.n), 0) + ' คน');
    if (this.rt.hot) W.push('ผู้เล่นส่วนใหญ่หน่วง ' + this.rt.p50 + ' มิลลิวินาที');
    const K = this.bk[this.bk.length - 1]; if (K && now - K.t < DAY) W.push(K.by === 'owner' ? 'ผู้บงการถอยหน้าเว็บไปรุ่นก่อนหน้า' : 'รุ่นใหม่เข้าเกมไม่ได้ ' + K.n + ' เครื่อง ถอยไปรุ่นก่อนหน้าให้แล้ว'); return W;
  }
  // ให้ผู้บงการอ่านคนเดียว (แถวเซิร์ฟเวอร์ในเมนูเงียบ) เรื่องของคนเดียวที่ไม่ถึงเกณฑ์เตือน ไม่มีชื่อ
  notes() {
    const L = [], now = this.o.now(); if (this.paused || this.stopped) return L; const F = this.failing(DAY);
    for (const k of Object.keys(F.by)) L.push('เข้าเกมไม่ได้ ' + F.by[k].d.size + ' เครื่องในวันนี้ ' + (WHY[k] || WHY.other));
    const M = this.missing(DAY); if (M.size) L.push('ต่อเซิร์ฟเวอร์แล้วเข้าเกมไม่ถึง ' + M.size + ' คนในวันนี้'); if (this.flaky.size) L.push('หลุดบ่อย ' + this.flaky.size + ' คน มากสุด ' + Math.max(...this.flaky.values()) + ' ครั้งใน 30 นาที');
    if (this.slowU.size) L.push('เน็ตช้าอยู่คนเดียว ' + this.slowU.size + ' คน มากสุด ' + Math.max(...this.slowU.values()) + ' มิลลิวินาที'); return L;
  }
  status() {
    const now = this.o.now(), F = this.failing(WIN), fail = {}; for (const k of Object.keys(F.by)) fail[own(WHY, k) ? k : 'other'] = (fail[own(WHY, k) ? k : 'other'] || 0) + F.by[k].d.size;
    const inW = L => L.reduce((a, x) => a + (now - x.t <= WIN ? 1 : 0), 0), s = a => +(a / 1000).toFixed(1), X = new Map(); for (const x of this.xs) if (now - x.t <= WIN) { const e = X.get(x.m) || X.set(x.m, new Set()).get(x.m); e.add(x.ip); }
    const N = this.newest(), by = {}; for (const k of Object.keys(this.cn.by)) if (/^[a-z]{2,8}$/.test(k)) by[k] = this.cn.by[k];
    return { on: this.paused || this.stopped ? 0 : 1, at: this.at, err: this.st.err,
      boot: { n: this.st.n, bad: this.st.bad, lim: this.st.lim, big: this.st.big, dev: [...this.dev.values()].reduce((a, D) => a + (now - Math.max(D.whyT, D.okT, D.at ? D.at.z : 0) <= WIN ? 1 : 0), 0), ok: new Set(this.oks.filter(x => now - x.t <= WIN).map(x => x.d)).size, fail, user: F.user, ld: [s(med(this.ld)), s(pct(this.ld, .9))], en: [s(med(this.en)), s(pct(this.en, .9))], nb: N ? [N.bad.size, N.ok.size] : [0, 0], nv: N ? [+N.b, N.ok.size, N.gf.size, this.onBuild(N.b), Math.round((now - N.t0) / MIN)] : [0, 0, 0, 0, 0], back: this.bk.map(x => [+x.b, x.by === 'owner' ? 2 : 1, x.n, x.g, Math.round((now - x.t) / MIN)]), x: [...X].map(([m, e]) => [label(m, e.size), e.size]).filter(a => a[0]).sort((a, b) => b[1] - a[1]).slice(0, 3) },
      conn: { open: this.cn.open, auth: this.cn.auth, in: this.cn.in, live: this.cn.liveNow || 0, wait: this.pend.size, miss: this.missing(WIN).size, drop: inW(this.drops), re: inW(this.cyc), flaky: this.flaky.size, mass: inW(this.mass), by, et: [s(med(this.et)), s(pct(this.et, .9))], rtt: [this.rt.p50, this.rt.p90, this.rt.max, this.rt.n], slow: this.rt.slow } };
  }
  // ---------- จำข้ามการเริ่มบริการใหม่ (เฉพาะวันเกิด) และรายละเอียดให้รายงานเข้ารหัส ----------
  detail() { const now = this.o.now(), cut = now - DAY; return { v: 1, at: now, born: this.born, bk: this.bk, keepB: this.keepB, fails: this.fails.filter(x => x.t >= cut).slice(-300).map(x => ({ t: x.t, d: h6(x.d), w: x.w, ic: x.ic, b: x.b, fam: x.fam, s: Math.round(x.ms / 1000), m: x.m })), miss: this.miss.filter(x => x.t >= cut).slice(-200).map(x => ({ t: x.t, u: h6(x.u), why: x.why, s: Math.round(x.ms / 1000) })), flaky: [...this.flaky].map(([u, n]) => [h6(u), n]), slow: [...this.slowU].map(([u, ms]) => [h6(u), ms]), mass: this.mass.slice(-50), builds: [...this.builds].map(([b, B]) => [b, B.t0, B.bad.size, B.ok.size, B.ip.size]) }; }
  save() { this.savedAt = this.o.now(); this.dirty = false; if (!this.o.file) return; const f = this.o.file; fs.promises.writeFile(f + '.tmp', JSON.stringify(this.detail()), { mode: 0o600 }).then(() => fs.promises.rename(f + '.tmp', f)).catch(e => this.oops(e)); }
  load() { try { const j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); if (j && j.v === 1 && Number.isFinite(j.born) && j.born > 0 && j.born <= this.o.now()) this.born = j.born; if (j && j.v === 1) { if (Array.isArray(j.bk)) this.bk = j.bk.filter(x => x && typeof x === 'object' && BUILD.test(x.b) && Number.isFinite(x.t)).slice(-6).map(x => ({ b: x.b, t: x.t, by: x.by === 'owner' ? 'owner' : 'auto', n: x.n | 0, g: x.g | 0 })); if (Array.isArray(j.keepB)) this.keepB = j.keepB.filter(x => BUILD.test(x)).slice(-6); } } catch (e) { } }
  // ---------- ให้คนอื่นเรียก ----------
  arm() { clearInterval(this.iv); this.at = Date.now(); this.iv = setInterval(() => { try { this.tick(); } catch (e) { this.oops(e); } }, this.o.every); this.iv.unref(); }
  unarm() { clearInterval(this.iv); this.iv = null; }
  stop() { this.stopped = true; this.unarm(); }
  big() { return this.dev.size > this.o.devMax * 1.1 || this.ipq.size > this.o.devMax * 1.1 || [this.fails, this.oks, this.drops, this.cyc, this.miss].some(L => L.length > this.o.evMax * 1.1) || this.pend.size > this.o.devMax; }
  sick() { if (this.stopped) return ''; if (this.paused) return 'ถูกปิดไว้'; if (Date.now() - this.at > Math.min(4 * this.o.every, 20000) + 5000) return 'ตัวเฝ้าหยุดเดิน'; if (this.big()) return 'ที่จำไว้โตเกิน'; const n = this.st.err - this.err0; return n > 50 ? 'ผิดพลาด ' + n + ' ครั้ง ' + this.st.lastE : ''; }
  guards(G) { G.reg({ id: 'link_on', sys: 'ตัวเฝ้าทางเข้าและสายของผู้เล่น', n: 'ตัวเฝ้ายังเดินอยู่ ไม่ผิดพลาดซ้ำ และที่จำไว้ไม่โตเกิน', chk: () => this.sick(), fix: () => { if (this.big()) { this.trim(true); if (this.big()) { const b = this.born; this.reset(); this.born = b; } } this.err0 = this.st.err; this.arm(); }, off: () => { this.paused = true; }, on: () => { this.paused = false; this.err0 = this.st.err; this.arm(); } }); }
}
function start(srv, o) {
  const L = new Link(srv, o), E = srv.engine, ow = E.onWrite;
  E.onWrite = (ops, a) => { if (ow) ow(ops, a); if (L.paused) return; try { L.onWrite(ops, a); } catch (e) { L.oops(e); } }; // ส่งต่อครบทั้งคำสั่งและบัญชีผู้เขียน (เช็คลิสต์ข้อ 65)
  srv.S.link = L; L.arm(); return L;
}
module.exports = { Link, start, CODES, WHY, fam, h6 };
