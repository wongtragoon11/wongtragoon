'use strict';
// ตัวตรวจบนเซิร์ฟเวอร์ (รอบ 271 ผู้บงการสั่ง 24 ธ.ค. 2569 05:02 "ก็สร้างตัวตรวจบน server สิ")
// เกมทุกเครื่องส่งรายงานปัญหาของตัวเองที่ช่อง devdiag/{uid}/{รหัสเครื่อง} อยู่แล้ว (รอบ 58) ตัวนี้อ่านทันทีที่มาถึง รวมว่าปัญหาไหนเกิดกี่เครื่อง เป็นเรื่องใหม่หรือเรื่องเดิม
// และดูตัวเซิร์ฟเวอร์เองด้วย: คำขอที่ถูกปฏิเสธแยกตามเรื่อง เครื่องที่เซฟค้าง ผู้เล่นหายไปพร้อมกัน ความหน่วง ข้อผิดพลาดของโปรแกรม ไฟล์สำรอง และเนื้อที่ดิสก์
// ผลออก 2 ทาง: หนึ่ง หน้าสถานะ /status ช่อง watch (ทุกคนเปิดดูได้ จึงมีแต่ตัวเลขกับข้อความที่ผ่านตัวกรอง ห้ามใส่ข้อความดิบจากเครื่องผู้เล่น) งานตรวจทุกชั่วโมงอ่านช่อง warn แล้วแจ้งเข้าโทรศัพท์
//   สอง แถวชื่อ เซิร์ฟเวอร์ ในเมนู ตรวจบั๊กรายเครื่อง ของผู้บงการ (devdiag/{ผู้บงการ}/thaiserver อ่านได้คนเดียว) มีข้อความเต็มเฉพาะเรื่องของเซิร์ฟเวอร์และเรื่องใหม่
// ไม่แก้ข้อมูลผู้เล่น ไม่อยู่ในทางเขียนของเกม (จดเข้าคิวแล้วค่อยทำทีหลัง) พังเองไม่ทำให้เซิร์ฟเวอร์ล้ม
// รอบ 292 กฎเหล็กข้อ 32 (ผู้บงการสั่ง 24 ธ.ค. 2569 19:03 ให้เซิร์ฟเวอร์จับได้เหมือนผู้พัฒนาและทำเองได้ ไม่ต้องแจ้งเตือนเขา): เซฟไม่ขึ้นจริงเมื่อไร ซ่อมเองด้วยการตัดสายให้เกมต่อใหม่ (cure) ยืนยันด้วยข้อมูลของเซิร์ฟเวอร์เองก่อนเสมอ
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { monitorEventLoopDelay, PerformanceObserver } = require('perf_hooks');
const { ownerUid } = require('../deploy/fb-announce.js');
const { isBot } = require('./crowd');
const MIN = 60000, WIN = 65 * MIN; // ช่วงที่ดูย้อนหลัง ยาวกว่ารอบของงานตรวจทุกชั่วโมงเล็กน้อย เรื่องใหม่จึงไม่หลุดระหว่างรอบ
const PMAX = 3000; // จำนวนเรื่องที่จำได้
const CRIT = new Set(['saves', 'svmeta', 'svbak', 'svidx', 'svfix']);
const KIND = { p: 'ตัวตรวจในเกม', x: 'ข้อผิดพลาดของโปรแกรม', g: 'บันทึกบั๊ก' };
const norm = s => String(s == null ? '' : s).replace(/[\d,.]+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 90); // วิธีเดียวกับเมนูสรุปอาการในเกม (norm รอบ 58)
const code = k => crypto.createHash('sha1').update(k).digest('hex').slice(0, 5);
// ข้อความผิดพลาดมาตรฐานของเบราว์เซอร์ ออกหน้าสถานะได้แม้พบเครื่องเดียว นอกนั้นต้องพบจากผู้เล่นอย่างน้อย 2 คน และเหลือเฉพาะตัวอักษรธรรมดา 40 ตัว (คนเดียวเขียนข้อความของตัวเองขึ้นหน้าสถานะไม่ได้)
const JSERR = [/Cannot (?:read|set) propert(?:y|ies)(?: '[\w$#]{1,30}')? of (?:undefined|null)(?: \((?:reading|setting) '[\w$#]{1,30}'\))?/, /[\w$#]{1,30} is not (?:defined|iterable)/, /[\w$#]{1,30}(?:\.[\w$#]{1,30}){0,3} is not a (?:function|constructor)/, /Cannot access '[\w$#]{1,30}' before initialization/, /Assignment to constant variable/, /Maximum call stack size exceeded/, /Invalid array length/, /Failed to fetch/, /Load failed/];
const plain = s => String(s).replace(/[^ก-๙A-Za-z# ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
const ipOf = s => { const c = s && s.ip, a = Array.isArray(c) ? c : c !== null && typeof c === 'object' ? Object.values(c) : null; return a && a.length === 3 && a.every(v => Number.isInteger(v) && v >= 0 && v <= 1e6) ? a : null; }; // รอบ 408: เวลาตอบสนองของการกดจริง [กดกี่ครั้ง, 3 ใน 4 ของการกดไม่เกิน, 98 ใน 100 ไม่เกิน] มิลลิวินาที
const crOf = s => { const c = s && s.cr, a = Array.isArray(c) ? c : c !== null && typeof c === 'object' ? Object.values(c) : null; return a && a.length === 5 && a.every(v => Number.isInteger(v) && v >= -1 && v <= 1e6) ? a : null; }; // รายการที่ผ่านฐานข้อมูลมาถึงเป็นวัตถุที่มีเลขเป็นชื่อช่อง
function label(m, users) { for (const r of JSERR) { const a = r.exec(m); if (a) return a[0]; } return users >= 2 ? plain(m) : ''; }
// เครื่องนั้นบอกว่าเซฟค้าง (ยังไม่ใช่ข้อสรุป ดู held)
const stuck = s => !!(s && typeof s === 'object' && (s.lock || s.hl === 'stuck' || (typeof s.bh === 'number' && (s.bh > 600 || s.bh < 0))));
const SVGAP = 5 * MIN, CGAP = 3 * MIN, CMAX = 3; // ไม่ได้รับเซฟนานเท่านี้จึงถือว่าไม่ขึ้นจริง / ซ่อมซ้ำห่างกันเท่านี้ / ซ่อมไม่เกินกี่ครั้ง (กฎเหล็กข้อ 27)
const str = v => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''); // รายงานรูปผิดต้องไม่ทำให้พัง
const NET = /fetch|network|offline|timeout|unavailable|disconnected|Load failed|หมดเวลา|ไม่ตอบ|เชื่อมต่อ|อินเทอร์เน็ต/i; // เน็ตของเครื่องนั้นเอง ไม่ใช่บั๊ก
// เตือนเมื่อ: ข้อผิดพลาดของโปรแกรมตั้งแต่คนแรก ตัวตรวจในเกมตั้งแต่ 2 คน บันทึกบั๊ก (ส่วนใหญ่คือการซ่อมที่สำเร็จแล้ว) ตั้งแต่ 3 คน เรื่องเน็ตตั้งแต่ 4 คน
const INNER = new Set(['commit', 'gc', 'flush', 'drop']); // งานในตัวเซิร์ฟเวอร์เอง: ลงดิสก์ เก็บกวาดหน่วยความจำ ส่งออกเป็นชุด เครื่องหลุด
// ไม่มีช่วงผ่อน 24 ชั่วโมงแรกอีกแล้ว (รอบ 309 ผู้บงการสั่งห้ามหลวม) เรื่องเดิมที่มีอยู่ก่อนเปิดตัวตรวจ baseline อ่านจากฐานข้อมูลแล้วจดว่าเป็นเรื่องเดิมให้เอง
const need = (k, m) => (NET.test(m) ? 4 : k === 'x' ? 1 : k === 'p' ? 2 : 3);
const list = v => (Array.isArray(v) ? v : v !== null && typeof v === 'object' ? Object.values(v) : []);

class Watch {
  constructor(srv, o) {
    this.srv = srv; this.o = Object.assign({ every: 5000, file: null, owner: '', tops: [], backupDir: '', diskDir: '', log: () => { }, now: Date.now }, o || {});
    this.P = new Map(); this.D = new Map(); this.den = new Map(); this.Q = []; this.errs = []; this.peak = []; this.lag = []; this.sv = new Map(); this.back = []; this.slow = []; this.crash = []; this.tops = new Set(this.o.tops);
    this.st = { n: 0, bad: 0, last: 0, full: 0 }; this.out = null; this.t0 = this.born = this.o.now(); this.pb = null; this.why = []; this.boot = 0; this.bkT = 0; this.bkV = -1; this.base = 0; this.dirty = false; this.savedAt = 0; this.rowAt = 0; this.rowSig = ''; this.h = null;
    this.svT = new Map(); this.hl = new Map(); this.cu = { n: 0, ok: 0, no: 0 }; this.did = []; // รอบ 292: เวลาที่ได้รับเซฟล่าสุดของแต่ละบัญชี / บัญชีที่กำลังซ่อม / ซ่อมไปกี่ครั้ง หายกี่บัญชี ไม่หายกี่บัญชี / บันทึกการซ่อม
  }
  // ---------- ตัวจด (อยู่ในทางเดินของเกม ต้องเบาที่สุด) ----------
  onWrite(ops) {
    for (const op of ops) {
      const p = op.p, v = op.v; if (v === null || isBot(p[1])) continue;
      if (p[0] === 'saves') { if (p.length === 2 && typeof v === 'object') this.onSave(p[1], v.st, v.js); else if (p.length === 3 && (p[2] === 'st' || p[2] === 'js')) this.onSave(p[1], p[2] === 'st' ? v : undefined, p[2] === 'js' ? v : undefined); }
      else if (p[0] === 'devdiag' && p.length === 3 && p[2] !== 'thaiserver' && typeof v === 'object') { if (this.Q.length < 2000) this.Q.push([p[1], p[2], v]); else this.st.full++; }
    }
  }
  onDeny(auth, op, at) {
    const i = op.indexOf(' '), a = i < 0 ? op : op.slice(0, i); if (a === 'od' || isBot(auth && auth.uid)) return; // ตั้งตัวลบตอนหลุดแล้วถูกปฏิเสธ เกมทำซ้ำหลังส่งแชททุกครั้ง ไม่มีผลกับผู้เล่น
    const q = String(i < 0 ? at : op.slice(i + 1)).split(/[/,]/)[0], top = this.tops.has(q) ? q : 'other', b = Math.floor(this.o.now() / (5 * MIN));
    let m = this.den.get(b); if (!m) this.den.set(b, m = new Map()); let e = m.get(top); if (!e) m.set(top, e = { n: 0, u: new Set() }); e.n++; if (e.u.size < 200) e.u.add(auth && auth.uid || '-');
  }
  // เซฟถอยหลัง: ขั้นพลังต่ำกว่าเดิม หรือเซฟเล็กลงเกินครึ่ง (ลบตัวละครแล้วเริ่มใหม่ก็เข้าข้อนี้ จึงเตือนเมื่อเกิดตั้งแต่ 2 คน)
  onSave(uid, st, js) {
    this.svT.delete(uid); this.svT.set(uid, this.o.now()); if (this.svT.size > 5000) this.svT.delete(this.svT.keys().next().value);
    const a = this.sv.get(uid) || { st: -1, n: 0 }, back = (typeof st === 'number' && st < a.st) || (typeof js === 'string' && a.n > 8000 && js.length < a.n / 2);
    if (typeof st === 'number') a.st = st; if (typeof js === 'string') a.n = js.length; this.sv.delete(uid); this.sv.set(uid, a); if (this.sv.size > 5000) this.sv.delete(this.sv.keys().next().value);
    const Rl = this.srv.S.realm; if (back && !(Rl && Rl.fx && Rl.fx.recent(uid))) { this.back.push({ t: this.o.now(), u: uid }); if (this.back.length > 500) this.back.shift(); }
  }
  // เครื่องเซิร์ฟเวอร์มีหน่วยประมวลผลแกนเดียว จึงต้องแยกให้ได้ว่าจังหวะที่สะดุดมาจากใคร: run โปรแกรมเราทำงานเอง wait โปรแกรมอื่นในเครื่องแย่ง steal เครื่องเช่าถูกแย่งจากภายนอก ที่เหลือคือรอดิสก์ (มิลลิวินาที)
  probe() { try { const a = fs.readFileSync('/proc/self/schedstat', 'utf8').split(' '), c = fs.readFileSync('/proc/stat', 'utf8').split('\n', 1)[0].split(/\s+/); return { t: performance.now(), run: a[0] / 1e6, wait: a[1] / 1e6, steal: c[8] * 10 }; } catch (e) { return null; } }
  reason(k, ms) { const a = this.pb, b = this.probe(); this.pb = b; if (!a || !b) return; const r = { t: this.o.now(), k, ms: Math.round(ms), win: Math.round(b.t - a.t), run: Math.round(b.run - a.run), wait: Math.round(b.wait - a.wait), steal: Math.round(b.steal - a.steal) }; r.w = r.steal >= ms * .4 ? 'steal' : r.wait >= ms * .4 ? 'wait' : r.run >= Math.max(ms * .8, (r.win - ms) * .3 + ms * .6) ? 'run' : 'disk'; this.why.push(r); if (this.why.length > 200) this.why.shift(); }
  whys() { const o = {}; for (const r of this.why) if (this.o.now() - r.t < WIN) o[r.w] = (o[r.w] || 0) + 1; return o; }
  onSlow(o, p, ms) { const q = String(Array.isArray(p) ? p[0] : p || '').split('/')[0], k = (/^[a-z]{2,6}$/.test(String(o)) ? o : '-') + ' ' + (this.tops.has(q) ? q : 'other'); if (!this.boot && this.h) return; const kk = INNER.has(o) ? o : k; this.slow.push({ t: this.o.now(), k: kk, ms: Math.round(ms) }); if (!INNER.has(o) || o === 'flush' || o === 'drop') this.reason(kk, ms); if (this.slow.length > 500) this.slow.shift(); } // ช่วงเปิดบริการดูที่ boot
  onErr(m) { this.errs.push({ t: this.o.now(), m: String(m).slice(0, 300) }); if (this.errs.length > 200) this.errs.shift(); }
  // ---------- รวมรายงานหนึ่งเครื่อง ----------
  // นาฬิกาเครื่องผู้เล่นเชื่อไม่ได้ จึงใช้เวลาของเซิร์ฟเวอร์ และนับข้อผิดพลาดเฉพาะรายการที่ไม่อยู่ในรายงานครั้งก่อนของเครื่องเดียวกัน
  take(uid, dev, R, quiet) {
    const now = this.o.now(), id = uid + '/' + dev, t = quiet && Number.isFinite(R.t) ? Math.min(R.t, now) : now, last = this.D.get(id);
    const b = str(R.e && R.e.b).replace(/\D/g, '').slice(0, 13), seen = new Set(), sg = new Set();
    const put = (k, m, old) => {
      m = norm(m); if (!m) return; const key = k + '|' + m; if (seen.has(key)) return; seen.add(key);
      let e = this.P.get(key); if (!e) { if (this.P.size >= PMAX) this.prune(true); this.P.set(key, e = { k, m, a: t, z: t, d: new Map(), old: old ? 1 : 0, b }); }
      if (b && (!e.b || b < e.b)) e.b = b; if (old && !quiet) return; if (t > e.z) e.z = t; e.d.delete(id); e.d.set(id, t); if (e.d.size > 300) e.d.delete(e.d.keys().next().value);
    };
    // หน้าเกมถูกพักทั้งหน้า (จอดับ สลับแอป เครื่องค้าง): ตัวจับเวลาทุกตัวฟ้องพร้อมกัน เป็นเรื่องเดียว ไม่ใช่สิบเรื่อง (B269-11) นับแยกใน frz
    const L = list(R.p).filter(m => typeof m === 'string'), frz = L.filter(m => /หยุดทำงาน/.test(m)).length >= 3; for (const m of L) put('p', m, quiet || frz);
    const ev = (k, a, m) => { const s = code(k + str(a.t) + '|' + str(a.n) + '|' + m); sg.add(s); if (last && last.sg.has(s)) return; put(k, m, quiet || (k === 'g' && !last && !(Math.abs(a.t - R.t) < 10 * MIN))); }; // บันทึกบั๊กของเครื่องเก็บข้ามวัน ครั้งแรกที่เห็นเครื่องนี้ เรื่องเก่ากว่า 10 นาทีถือเป็นของเดิม
    for (const a of list(R.x)) if (a && typeof a === 'object' && typeof a.m === 'string') ev('x', a, a.m);
    for (const a of list(R.g)) if (a && typeof a === 'object') ev('g', a, str(a.s) + ' ' + str(a.m));
    // รอบ 301: เกมปิดไปโดยไม่ได้ออก (เครื่องนับเองตอนเปิดเกมครั้งถัดไป src/game/entry-watch.js) cr = [ตอนใช้งานอยู่ ตอนพักจอ ถูกเบราว์เซอร์เก็บ นาทีที่ผ่านมาของครั้งล่าสุด ชนิดของครั้งล่าสุด] นับเฉพาะส่วนที่เพิ่มจากรายงานครั้งก่อนของเครื่องเดียวกัน
    const cr = crOf(R.s); if (cr && !quiet) { const pc = last && last.cr, up = i => pc ? Math.max(0, Math.min(5, cr[i] - pc[i])) : (cr[3] >= 0 && cr[3] <= 10 && cr[4] === i + 1 ? 1 : 0), e = { t, id, c: up(0), h: up(1), d: up(2) }; if (e.c || e.h || e.d) { this.crash.push(e); if (this.crash.length > 500) this.crash.shift(); } }
    const sk = stuck(R.s); this.D.delete(id); this.D.set(id, { t, b, s: sk ? (last && last.s) || t : 0, p: [...seen].some(k => k[0] !== 'g') ? 1 : 0, f: frz ? 1 : 0, sg, cr: cr || (last && last.cr) || null, ip: ipOf(R.s) || (last && last.ip) || null }); if (this.D.size > 3000) this.D.delete(this.D.keys().next().value); this.st.n++; if (!quiet) this.dirty = true;
  }
  prune(hard) {
    const now = this.o.now(), keep = hard ? 2 * 1440 * MIN : 14 * 1440 * MIN;
    for (const [k, e] of this.P) if (now - e.z > keep) this.P.delete(k);
    if (hard && this.P.size >= PMAX) { const L = [...this.P].sort((a, b) => a[1].z - b[1].z).slice(0, 200); for (const [k] of L) this.P.delete(k); }
    for (const [k, d] of this.D) if (now - d.t > 2 * 1440 * MIN) this.D.delete(k);
    const b0 = Math.floor((now - WIN) / (5 * MIN)); for (const b of this.den.keys()) if (b < b0) this.den.delete(b);
    this.errs = this.errs.filter(e => now - e.t < WIN); this.back = this.back.filter(e => now - e.t < WIN); this.slow = this.slow.filter(e => now - e.t < WIN); this.peak = this.peak.filter(e => now - e.t < 40 * MIN); this.lag = this.lag.filter(e => now - e.t < WIN); this.crash = this.crash.filter(e => now - e.t < 1440 * MIN);
  }
  real() { const S = this.srv.S; return S.conns.size - (S.crowd ? S.crowd.C.size : 0); } // เครื่องของผู้เล่นจริง ไม่นับบอททดสอบ (รอบ 276)
  // ---------- เซฟไม่ขึ้นจริง และซ่อมเอง (รอบ 292) ----------
  // รายงานจากเครื่องอย่างเดียวเชื่อไม่ได้: เครื่องที่ผู้เล่นย้ายออกไปแล้ว ส่งรายงานครั้งสุดท้ายว่าล็อกอยู่เสมอ (วัดจากเครื่องจริง 24 ธ.ค. 2569 19:09 ฟ้อง 2 เครื่อง ผิดทั้งคู่ เซฟล่าสุดไม่ถึง 1 นาทีจากอีกเครื่อง B292-01)
  // จึงต้องครบสามอย่าง: เครื่องบอกว่าค้าง บัญชีนั้นยังต่ออยู่ และเซิร์ฟเวอร์เองไม่ได้รับเซฟจากบัญชีนั้นเลยเกิน 5 นาที
  lastSave(u) { const a = this.svT.get(u); if (a) return a; let v = null; try { v = this.srv.store.get(['saves', u, 't']); } catch (e) { } return typeof v === 'number' && Number.isFinite(v) ? v : 0; }
  held() {
    const now = this.o.now(), on = new Set(), R = new Map(); for (const c of this.srv.S.conns) if (c.auth && !c.bot) on.add(c.auth.uid);
    for (const [id, d] of this.D) { if (!d.s || now - d.t > 15 * MIN) continue; const u = id.slice(0, id.indexOf('/')); if (!on.has(u) || now - this.lastSave(u) <= SVGAP) continue; const a = R.get(u); if (a === undefined || d.s < a) R.set(u, d.s); }
    return R;
  }
  // ซ่อม: ตัดสายของบัญชีนั้น เกมต่อกลับเองในราวครึ่งวินาที (ไม่มีเสียงและข้อความ) ได้เซฟกับเจ้าของเซฟชุดเต็มใหม่ แล้วส่งเซฟที่ค้างขึ้นทันที ไม่แตะเซฟและเจ้าของเซฟบนเซิร์ฟเวอร์ เพราะอาจทำให้เครื่องเก่าเขียนทับเซฟใหม่กว่า
  cure(R) {
    const now = this.o.now();
    for (const [u, h] of this.hl) if (!R.has(u)) { if (this.lastSave(u) >= h.t) { this.cu.ok++; this.did.push({ t: now, m: 'เซฟไม่ขึ้น 1 บัญชี ซ่อมเองหายแล้ว ใช้ ' + h.n + ' ครั้ง' }); } this.hl.delete(u); } // ออกจากเกมไปแล้วไม่นับว่าหาย
    for (const u of R.keys()) {
      let h = this.hl.get(u); if (!h) this.hl.set(u, h = { n: 0, t: 0, no: 0 }); if (now - h.t < CGAP) continue;
      if (h.n >= CMAX) { if (!h.no) { h.no = 1; this.cu.no++; this.did.push({ t: now, m: 'เซฟไม่ขึ้น 1 บัญชี ซ่อมเอง ' + CMAX + ' ครั้งแล้วยังไม่หาย' }); } continue; }
      h.n++; h.t = now; this.cu.n++; for (const c of [...this.srv.S.conns]) if (c.auth && !c.bot && c.auth.uid === u) try { c.endWhy = 'relink'; c.ws.close(4292, 'relink'); } catch (e) { }
    }
    if (this.did.length > 50) this.did.splice(0, this.did.length - 50);
  }
  // ---------- รอบตรวจ ----------
  tick() {
    const now = this.o.now(); if (this.base) for (const [u, d, R] of this.Q.splice(0, 200)) { try { this.take(u, d, R); } catch (e) { this.st.bad++; } }
    this.prune(false); this.peak.push({ t: now, n: this.real(), k: this.srv.S.kicked });
    if (this.h && !this.boot && now - this.t0 >= MIN) { this.boot = Math.max(1, Math.round(this.h.max / 1e6) - 20); this.h.reset(); this.lag.push({ t: now, m: 0, p: 0 }); }
    if (this.h && this.boot && (!this.lag.length || now - this.lag[this.lag.length - 1].t >= 5 * MIN)) { this.lag.push({ t: now, m: Math.max(0, Math.round(this.h.max / 1e6) - 20), p: Math.max(0, Math.round(this.h.percentile(99) / 1e6) - 20) }); this.h.reset(); }
    if (this.base) this.cure(this.hd = this.held()); this.pb = this.probe(); this.st.last = now; if (this.base && this.dirty && now - this.savedAt > MIN) this.save(); this.out = this.sum(); this.row();
  }
  // จำข้ามการเริ่มบริการใหม่ ไม่อย่างนั้นปัญหาเดิมทุกเรื่องกลายเป็นเรื่องใหม่ทุกครั้งที่อัปเดต
  save() { this.savedAt = this.o.now(); this.dirty = false; if (!this.o.file) return; const L = [...this.P.values()].map(e => [e.k, e.m, e.a, e.z, e.old, e.b, e.d.size]); fs.promises.writeFile(this.o.file + '.tmp', JSON.stringify({ v: 3, at: this.savedAt, born: this.born, why: this.why.slice(-60), L, errs: this.errs.slice(-20) }), { mode: 0o600 }).then(() => fs.promises.rename(this.o.file + '.tmp', this.o.file)).catch(() => { this.st.bad++; }); }
  load() { let j = null; try { j = JSON.parse(fs.readFileSync(this.o.file, 'utf8')); } catch (e) { return false; } if (!j || j.v !== 3 || !Array.isArray(j.L)) return false; this.born = +j.born || +j.at || this.born; for (const a of j.L) if (Array.isArray(a) && KIND[a[0]] && typeof a[1] === 'string') this.P.set(a[0] + '|' + a[1], { k: a[0], m: a[1], a: +a[2] || 0, z: +a[3] || 0, old: a[4] ? 1 : 0, b: String(a[5] || ''), d: new Map() }); return true; }
  // ครั้งแรกสุด: อ่านรายงานที่มีอยู่แล้วเป็นของเดิม ทีละคน ไม่บังทางของเกม
  async baseline() {
    if (!this.load()) { const store = this.srv.store; for (const u of store.keys(['devdiag'])) { const v = store.get(['devdiag', u]); if (v !== null && typeof v === 'object') for (const d of Object.keys(v)) { const R = v[d]; if (d !== 'thaiserver' && R !== null && typeof R === 'object') try { this.take(u, d, R, true); } catch (e) { this.st.bad++; } } await new Promise(r => setImmediate(r)); } this.st.n = 0; }
    this.base = this.o.now(); this.save();
  }
  // ---------- สรุป ----------
  hot() { const now = this.o.now(), O = []; for (const e of this.P.values()) { if (now - e.z > WIN) continue; const D = [...e.d].filter(x => now - x[1] <= WIN); if (!D.length) continue; const U = new Set(D.map(x => x[0].split('/')[0])); O.push({ c: code(e.k + '|' + e.m), k: e.k, e, d: D.length, u: U.size, neu: !e.old && now - e.a <= WIN ? 1 : 0, al: !e.old && now - e.a <= WIN && U.size >= need(e.k, e.m) ? 1 : 0 }); } const x = e => (e.k === 'g' ? 1 : 0); return O.sort((a, b) => b.al - a.al || b.neu - a.neu || x(a) - x(b) || b.d - a.d || b.e.z - a.e.z); }
  denied() { const o = {}; for (const m of this.den.values()) for (const [k, e] of m) { const a = o[k] || (o[k] = { n: 0, u: new Set() }); a.n += e.n; e.u.forEach(u => a.u.add(u)); } const r = {}; for (const k of Object.keys(o)) r[k] = [o[k].n, o[k].u.size]; return r; }
  // คำขอที่ช้าที่สุด 5 แบบ: [แบบและช่อง, มากสุดกี่มิลลิวินาที, กี่ครั้ง]
  // กี่เครื่องที่รายงานหลังยืนยันตัวแล้วว่ากำลังใช้รุ่นนี้ และรุ่นใหม่สุดที่มีคนใช้จริง (รอบ 395 link.js ใช้ตัดสินว่าต้องถอยหน้าเว็บไหม)
  onBuild(b) { const now = this.o.now(); let n = 0; for (const d of this.D.values()) if (now - d.t <= WIN && String(d.b) === String(b)) n++; return n; }
  newB() { const now = this.o.now(); let b = ''; for (const d of this.D.values()) if (now - d.t <= WIN && String(d.b || '') > b) b = String(d.b); return b; }
  slowest() { const o = {}; for (const e of this.slow) { const a = o[e.k] || (o[e.k] = [e.k, 0, 0]); a[1] = Math.max(a[1], e.ms); a[2]++; } return Object.values(o).sort((a, b) => b[1] - a[1]).slice(0, 5); }
  bkAge() { if (!this.o.backupDir) return -1; const now = Date.now(); if (this.bkT && now - this.bkT < 5 * MIN) return this.bkV; this.bkT = now; return this.bkV = this.bkRead(); }
  bkRead() { try { let m = 0; for (const f of fs.readdirSync(this.o.backupDir)) if (/^game-.*\.gz$/.test(f)) { const t = fs.statSync(path.join(this.o.backupDir, f)); if (t.size > 1024) m = Math.max(m, t.mtimeMs); } return m ? +((Date.now() - m) / 3600000).toFixed(1) : 9999; } catch (e) { return -1; } }
  free() { if (!this.o.diskDir) return -1; try { const s = fs.statfsSync(this.o.diskDir); return Math.round(s.bavail / s.blocks * 100); } catch (e) { return -1; } }
  sum() {
    const now = this.o.now(), H = this.hot(), den = this.denied(), W = [], live = [...this.D.values()].filter(d => now - d.t <= WIN), nb = live.reduce((a, d) => d.b > a ? d.b : a, '');
    const hd = this.hd || new Map(), sk = hd.size, sn = [...this.hl.values()].filter(h => h.no).length, neu = H.filter(h => h.neu), al = H.filter(h => h.al), bk = this.bkAge(), free = this.free(), conns = this.real(), pk = this.peak.reduce((a, e) => Math.max(a, e.n), 0), lm = this.lag.reduce((a, e) => Math.max(a, e.m), 0), lp = this.lag.reduce((a, e) => Math.max(a, e.p), 0), kick = this.peak.length ? this.srv.S.kicked - this.peak[0].k : 0, re = this.srv.rules.errs, bu = new Set(this.back.map(e => e.u)).size;
    for (const h of al.slice(0, 3)) { const m = label(h.e.m, h.u); W.push('ปัญหาใหม่ ' + KIND[h.k] + ' ' + h.d + ' เครื่อง' + (m ? ' ' + m : '') + ' รหัส ' + h.c); } if (al.length > 3) W.push('และปัญหาใหม่อีก ' + (al.length - 3) + ' เรื่อง');
    if (sn) W.push('เซฟไม่ขึ้น ' + sn + ' คน ซ่อมเองแล้วไม่หาย'); if (bu >= 2) W.push('เซฟถอยหลัง ' + bu + ' คน');
    for (const k of Object.keys(den)) { const [n, u] = den[k]; if (CRIT.has(k) ? (u >= 3 || n >= 30) : (u >= 5 || n >= 60)) W.push('คำขอ ' + k + ' ถูกปฏิเสธ ' + n + ' ครั้ง จาก ' + u + ' คน'); }
    if (kick >= 3) { const L = this.srv.S.cutL, e = L && L[L.length - 1]; W.push('เซิร์ฟเวอร์ตัดการเชื่อมต่อ ' + kick + ' เครื่องใน 40 นาที' + (e && e.top[0] ? ' ล่าสุดกำลังส่ง ' + e.top[0][0] : '')); } if (re) W.push('กฎฐานข้อมูลผิดพลาด ' + re + ' ครั้ง');
    const cw = this.crashed(WIN); if (cw[0] >= 3) W.push('เกมปิดเองตอนกำลังเล่น ' + cw[0] + ' เครื่อง'); if (this.srv.S.copy) W.push(...this.srv.S.copy.warn()); if (this.srv.S.city) W.push(...this.srv.S.city.warn()); if (this.srv.S.judge) W.push(...this.srv.S.judge.warn()); if (this.srv.S.obey) W.push(...this.srv.S.obey.warn()); if (this.srv.S.mend) W.push(...this.srv.S.mend.warn()); if (this.srv.S.dice) W.push(...this.srv.S.dice.warn()); /* รอบ 330 */ /* รอบ 315 */ if (this.srv.S.link) W.push(...this.srv.S.link.warn()); /* รอบ 301 */ if (this.srv.S.gear) W.push(...this.srv.S.gear.warn()); /* รอบ 312 */ if (this.srv.S.kept) W.push(...this.srv.S.kept.warn()); /* รอบ 309 */ if (this.srv.S.mobpow) W.push(...this.srv.S.mobpow.warn()); /* รอบ 321 */ if (this.srv.S.bosshp) W.push(...this.srv.S.bosshp.warn()); // รอบ 329
    if (pk >= 8 && conns <= pk / 4) W.push('ผู้เล่นหายไปพร้อมกัน จาก ' + pk + ' เหลือ ' + conns + ' เครื่อง');
    if (this.errs.length) W.push('โปรแกรมเซิร์ฟเวอร์ผิดพลาด ' + this.errs.length + ' ครั้ง'); if (lp >= 200) W.push('เซิร์ฟเวอร์หน่วง ' + lp + ' มิลลิวินาที');
    if (bk > 30) W.push(bk === 9999 ? 'ยังไม่มีไฟล์สำรองบนเครื่อง' : 'ไฟล์สำรองล่าสุดเก่า ' + Math.round(bk) + ' ชั่วโมง'); if (free >= 0 && free < 15) W.push('ดิสก์เหลือ ' + free + ' เปอร์เซ็นต์'); if (this.st.bad > 20) W.push('ตัวตรวจอ่านรายงานไม่ได้ ' + this.st.bad + ' ครั้ง'); if (this.srv.S.guards) { this.srv.S.guards.wake(); W.push(...this.srv.S.guards.warn()); } if (this.srv.S.money) W.push(...this.srv.S.money.warn()); if (this.srv.S.items) W.push(...this.srv.S.items.warn()); if (this.srv.S.realm) W.push(...this.srv.S.realm.warn()); if (this.srv.S.truth) W.push(...this.srv.S.truth.warn()); if (this.srv.S.pbook) W.push(...this.srv.S.pbook.warn()); // รอบ 278: แกนกลางตัวกันตัวซ่อมกับตัวตรวจเฝ้ากันเอง
    return { W, H, den, live, nb, o: { ok: this.base ? 1 : 0, at: now, rep: this.st.n, dev: live.length, bad: live.filter(d => d.p).length, old: live.filter(d => d.b !== nb).length, stuck: sk, cure: [this.cu.n, this.cu.ok, this.cu.no], crash: cw, day: this.day(), tap: this.tap(), back: bu, frz: live.filter(d => d.f).length, now: H.length, neu: neu.length, den, lag: [lp, lm], boot: this.boot, slow: this.slowest(), why: this.whys(), err: this.errs.length, bk, free, full: this.st.full, warn: W, nb: H.filter(h => nb && h.e.b === nb).length, top: H.slice(0, 10).map(h => ({ c: h.c, k: h.k, d: h.d, neu: h.neu, nb: nb && h.e.b === nb ? 1 : 0, m: label(h.e.m, h.u) })) } };
  }
  // หน้าสถานะเปิดได้ทุกคน จึงส่งผลที่คิดไว้แล้วจากรอบล่าสุด ไม่คิดใหม่ทุกครั้งที่มีคนเปิด at คือเวลาที่คิด ถ้าเก่าเกิน 1 นาทีแปลว่าตัวตรวจหยุด
  status() { return this.out ? this.out.o : { ok: 0, at: 0 }; }
  // จำนวนเครื่องที่เกมปิดไปโดยไม่ได้ออกในช่วงที่ดู [ตอนใช้งานอยู่ ตอนพักจอ ถูกเบราว์เซอร์เก็บ] นับเป็นเครื่อง ไม่ใช่ครั้ง (เช็คลิสต์ข้อ 65)
  crashed(win) { const now = this.o.now(), A = [new Set(), new Set(), new Set()]; for (const e of this.crash) if (now - e.t <= win) { if (e.c) A[0].add(e.id); if (e.h) A[1].add(e.id); if (e.d) A[2].add(e.id); } return A.map(x => x.size); }
  // งบความผิดพลาด (รอบ 408 กฎเหล็กข้อ 67 แถว P12): [เครื่องที่รายงานใน 24 ชั่วโมง, เครื่องที่ในนั้นเกมปิดเองตอนใช้งานอยู่] อ่านจากรายงานล่าสุดของแต่ละเครื่อง เริ่มบริการใหม่แล้วตัวเลขจึงไม่กลับเป็นศูนย์  เครื่องรุ่นก่อนรอบ 408 นับตอนพักจอปนมาด้วย (B408-15)
  // รอบ 408 (P19): กดแล้วตอบสนองเร็วแค่ไหนบนเครื่องของผู้เล่นจริงใน 24 ชั่วโมง [เครื่องที่วัดได้, เครื่องที่ตอบดี คือการกดที่ช้าสุด (ตัดตัวสุดโต่ง 1 ใน 50) ไม่เกิน 200 มิลลิวินาที, 3 ใน 4 ของเครื่องตอบไม่เกินเท่านี้ มิลลิวินาที] เกณฑ์สากลคือช่องที่สามไม่เกิน 200
  tap() { const now = this.o.now(), L = []; for (const d of this.D.values()) if (d.ip && now - d.t <= 1440 * MIN) L.push(d.ip[2]); L.sort((a, b) => a - b); return [L.length, L.filter(v => v <= 200).length, L.length ? L[Math.ceil(L.length * .75) - 1] : 0]; }
  day() { const now = this.o.now(); let n = 0, c = 0; for (const d of this.D.values()) { if (now - d.t > 1440 * MIN) continue; n++; const q = d.cr; if (q && q[4] === 1 && q[3] >= 0 && (now - d.t) / MIN + q[3] < 1440) c++; } return [n, c]; }
  crashLines() { const a = this.crashed(1440 * MIN), L = []; if (a[0]) L.push('เกมปิดเองตอนกำลังเล่น ' + a[0] + ' เครื่องในวันนี้'); if (a[1] || a[2]) L.push('เกมถูกปิดตอนพักจอ ' + a[1] + ' เครื่อง ถูกเบราว์เซอร์เก็บ ' + a[2] + ' เครื่องในวันนี้'); return L; }
  // แถวของเซิร์ฟเวอร์ในเมนูตรวจบั๊กรายเครื่องของผู้บงการ เขียนเมื่อเนื้อหาเปลี่ยน ไม่ถี่กว่า 5 นาที ใช้รูปเดียวกับรายงานของเครื่องอื่น เมนูเดิมอ่านได้เลย
  row() {
    const now = this.o.now(); if (!this.o.owner || !this.base || !this.out || now - this.rowAt < 5 * MIN) return; const s = this.out, p = s.W.filter(w => !/^(และ)?ปัญหาใหม่/.test(w)).concat(this.srv.S.side ? this.srv.S.side.lines() : [], this.srv.S.link ? this.srv.S.link.notes() : [], this.crashLines(), this.errs.slice(-1).map(e => 'ข้อผิดพลาดล่าสุดของโปรแกรม ' + e.m), this.did.filter(d => now - d.t < WIN).slice(-5).map(d => d.m), s.H.filter(h => h.neu).slice(0, 10).map(h => 'ปัญหาใหม่ ' + h.d + ' เครื่อง ' + KIND[h.k] + ' ' + h.e.m)).map(t => t.slice(0, 140));
    const sig = JSON.stringify(p.map(norm)); if (sig === this.rowSig && now - this.rowAt < 30 * MIN) return; this.rowAt = now; this.rowSig = sig;
    const R = { n: 'เซิร์ฟเวอร์', d: 'thaiserver', t: now, e: { br: 'โปรแกรมเซิร์ฟเวอร์', os: 'เซิร์ฟเวอร์ไทย', mob: 0, sc: '-', mem: 0, cpu: 0, au: '-', tts: 0, ls: 0, b: s.nb || '-' }, s: { on: 1, dup: 0, lock: 0, quota: 0, sf: 0, cf: 0, ce: '', st: 0, z: '-', sz: -1 } }; if (p.length) R.p = p;
    this.srv.engine.write(null, [{ p: ['devdiag', this.o.owner, 'thaiserver'], v: R }], { admin: true });
  }
}
function start(srv, o) {
  const w = new Watch(srv, o), E = srv.engine, ow = E.onWrite, od = E.onDeny;
  E.onWrite = (ops, a) => { if (ow) ow(ops, a); try { w.onWrite(ops); } catch (e) { w.st.bad++; } };
  E.onDeny = (a, op, at, why) => { if (od) od(a, op, at, why); try { w.onDeny(a, op, at); } catch (e) { w.st.bad++; } };
  try { w.h = monitorEventLoopDelay({ resolution: 20 }); w.h.enable(); } catch (e) { w.h = null; }
  try { w.gc = new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > 50) w.onSlow('gc', '', e.duration); }); w.gc.observe({ entryTypes: ['gc'] }); } catch (e) { w.gc = null; }
  if (srv.store.q) srv.store.q.onSlow = ms => { try { w.onSlow('commit', '', ms); } catch (e) { w.st.bad++; } };
  srv.S.watch = w; w.ready = new Promise(r => setTimeout(() => w.baseline().catch(e => { w.st.bad++; w.o.log('ตัวตรวจอ่านรายงานเดิมไม่ได้', String(e && e.message || e)); w.base = w.o.now(); }).finally(r), w.o.wait === undefined ? 3000 : w.o.wait).unref());
  let iv; w.unarm = () => clearInterval(iv); w.rearm = () => { clearInterval(iv); w.st.last = w.o.now(); iv = setInterval(() => { try { w.tick(); } catch (e) { w.st.bad++; if (w.st.bad < 5) w.o.log('ตัวตรวจผิดพลาด', String(e && e.message || e)); } }, w.o.every); iv.unref(); }; w.rearm(); // รอบ 278: ตัวกัน watch_on เรียกตั้งใหม่เมื่อหยุดเดิน
  w.stop = () => { clearInterval(iv); if (w.h) w.h.disable(); if (w.gc) w.gc.disconnect(); }; return w;
}
// ค่าที่อ่านจากไฟล์กฎ: ใครคือผู้บงการ และมีช่องอะไรบ้าง
const fromRules = f => ({ owner: ownerUid(f), tops: Object.keys(JSON.parse(fs.readFileSync(f, 'utf8')).rules).filter(k => /^[a-z]+$/i.test(k)) });
module.exports = { start, Watch, label, norm, plain, stuck, fromRules, WIN };
