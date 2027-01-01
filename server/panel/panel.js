'use strict';
// แผงจัดการเซิร์ฟเวอร์ของผู้บงการ (รอบ 349 กฎเหล็กข้อ 48) บริการแยกจากโปรแกรมเกม (ipo-panel ที่ 127.0.0.1:8788 Caddy ส่งทาง /panel ให้) เกมล่มแล้วยังเปิดได้
// เข้าได้คนเดียว: บัตรผ่าน Firebase ที่ลายเซ็นถูกและเป็นบัญชีผู้บงการ (ownerUid จากกฎฐานข้อมูล) แล้วต้องมีรหัสชั้นที่สอง ผิด 5 ครั้งพัก 15 นาที
//   รหัสผ่านเกมไม่ผ่านโปรแกรมนี้ หน้าเว็บส่งให้ระบบบัญชีของ Google เอง รหัสชั้นที่สองเก็บเป็นลายแฮช scrypt
// โปรแกรมนี้ไม่มีสิทธิ์ root และไม่มีสิทธิ์อ่านฐานข้อมูลผู้เล่น สั่งงานได้ทางเดียวคือวางชื่อปุ่มกับค่าที่ตรวจแล้วในโฟลเดอร์คิว ตัวทำงาน panel-do.sh ฝั่ง root ตรวจซ้ำแล้วทำเฉพาะที่รู้จัก
// ลืมรหัสชั้นที่สอง: gh workflow run deploy-thai.yml --ref main -f mode=panel -f text=pin   ปิดแผงทั้งหมด text=off
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { TokenVerifier, AuthError } = require('../src/auth'), { ownerUid } = require('../deploy/fb-announce.js'), { CATS, OPS, JUDGE, PLAN } = require('./ops');
const MIN = 60000, HOUR = 3600000, DAY = 86400000, BKK = 7 * HOUR, SES = 30 * DAY, GONE = HOUR + 2 * MIN, GAME = 'https://wongtragoon11.github.io';
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), num = (v, d) => (Number.isFinite(v) ? v : d), sha = s => crypto.createHash('sha256').update(s).digest('hex');
const at = t => { const s = new Date(t + BKK).toISOString(); return s.slice(8, 10) + '/' + s.slice(5, 7) + ' ' + s.slice(11, 16); }, dayOf = t => new Date(t + BKK).toISOString().slice(0, 10);
const long = ms => { const m = Math.round(ms / MIN); return m < 60 ? m + ' นาที' : m < 1440 ? Math.floor(m / 60) + ' ชั่วโมง ' + (m % 60) + ' นาที' : Math.floor(m / 1440) + ' วัน ' + Math.floor(m % 1440 / 60) + ' ชั่วโมง'; };
const clean = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim();
const BOOT = { load: 'หน้าเว็บโหลดไม่จบ', sdk: 'โหลดตัวเข้าสู่ระบบไม่ได้', net: 'เข้าสู่ระบบไม่ได้เพราะเน็ต', thw: 'ต่อเซิร์ฟเวอร์เกมไม่ได้', fatal: 'เกมเริ่มไม่สำเร็จ', stall: 'เข้าสู่ระบบแล้วไปไม่ถึงในเกม', other: 'เหตุอื่น' }; // รหัสเดียวกับ WHY ใน server/src/link.js
const ST = { run: 'กำลังทำ', ok: 'สำเร็จ', bad: 'ไม่สำเร็จ', stop: 'ยกเลิกแล้ว' };

class Panel {
  constructor(o) {
    this.o = Object.assign({ dir: '/var/lib/ipo-panel', q: '/var/lib/ipo-panel-q', out: '/var/lib/ipo-panel-out', rules: '/opt/ipo-thai/repo/firebase.rules', words: path.join(__dirname, '../deploy/devwords.txt'), game: 'http://127.0.0.1:8787', projectId: 'wongtragoon-6123', testAuth: false, now: Date.now, log: () => { }, lost: 45000, boot: () => Date.now() - os.uptime() * 1000 }, o || {});
    this.v = this.o.verifier || new TokenVerifier({ projectId: this.o.projectId, testMode: this.o.testAuth, now: this.o.now }); this.uid = this.o.owner || ownerUid(this.o.rules);
    this.word = null; try { this.word = new RegExp(fs.readFileSync(this.o.words, 'utf8').trim().split('\n').filter(Boolean).join('|')); } catch (e) { }
    this.pin = this.rd('pin.json', null); this.ses = new Map(this.rd('ses.json', [])); this.plan = this.rd('plan.json', []); this.hrs = this.rd('hours.json', {}); this.logs = this.rd('log.json', []); this.bad = this.rd('lock.json', { n: 0, t: 0 }); this.tries = new Map(); this.last = null; this.up0 = 0; this.fewN = 0; this.iv = []; this.closed = false;
    if (!Array.isArray(this.plan)) this.plan = []; if (!Array.isArray(this.logs)) this.logs = []; if (!this.hrs || typeof this.hrs !== 'object' || Array.isArray(this.hrs)) this.hrs = {}; if (!this.pin || typeof this.pin.h !== 'string' || typeof this.pin.s !== 'string') this.pin = null;
  }
  // ไฟล์ค่าของแผง เสียหรือหาย = เริ่มใหม่เฉพาะไฟล์นั้น (รหัสชั้นที่สองหาย = ให้ผู้บงการตั้งใหม่ ยังต้องผ่านบัญชีเกมก่อน)
  rd(f, d) { try { return JSON.parse(fs.readFileSync(path.join(this.o.dir, f), 'utf8')); } catch (e) { return d; } }
  wr(f, v) { const p = path.join(this.o.dir, f); try { fs.writeFileSync(p + '.tmp', JSON.stringify(v), { mode: 0o600 }); fs.renameSync(p + '.tmp', p); return true; } catch (e) { this.o.log('เขียนไฟล์ของแผงไม่ได้', f, String(e && e.message || e)); return false; } }

  // ---------- เข้าแผง ----------
  hash(p, s) { return new Promise((res, rej) => crypto.scrypt(String(p).normalize('NFC'), Buffer.from(s, 'hex'), 32, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? rej(e) : res(k)))); }
  wait() { const l = this.bad.n >= 5 ? this.bad.t + 15 * MIN - this.o.now() : 0; return l > 0 ? l : 0; }
  async pinOk(p) { if (!this.pin || typeof p !== 'string' || !p || p.length > 200) return false; const k = await this.hash(p, this.pin.s), h = Buffer.from(this.pin.h, 'hex'); return h.length === k.length && crypto.timingSafeEqual(h, k); }
  async setPin(p) { const s = crypto.randomBytes(16).toString('hex'), k = await this.hash(p, s); this.pin = { s, h: k.toString('hex'), t: this.o.now() }; return this.wr('pin.json', this.pin); }
  pinBad(p) { p = String(p == null ? '' : p); return p.length < 6 ? 'รหัสชั้นที่สองต้องยาวอย่างน้อย 6 ตัว' : p.length > 200 ? 'รหัสยาวเกินไป' : /^(.)\1+$/.test(p) || /^(?:0123456789|1234567890|123456|1234567|12345678|123456789)$/.test(p) ? 'รหัสนี้เดาง่ายเกินไป ใช้รหัสอื่น' : ''; }
  open(via) { const t = crypto.randomBytes(32).toString('hex'), n = this.o.now(); for (const [k, v] of this.ses) if (v.x <= n) this.ses.delete(k); while (this.ses.size >= 20) this.ses.delete(this.ses.keys().next().value); this.ses.set(sha(t), { x: n + SES, v: via }); this.wr('ses.json', [...this.ses]); return t; }
  who(req) { const c = /(?:^|;\s*)ipo_panel=([a-f0-9]{64})/.exec(String(req.headers.cookie || '')), h = String(req.headers['x-ses'] || ''), t = /^[a-f0-9]{64}$/.test(h) ? h : c ? c[1] : '', e = t && this.ses.get(sha(t)); return e && e.x > this.o.now() ? sha(t) : ''; }
  async enter(b, ip, via) {
    const n = this.o.now(), T = this.tries.get(ip) || { n: 0, t: n }; if (n - T.t > MIN) { T.n = 0; T.t = n; } T.n++; if (this.tries.size > 2000) this.tries.clear(); this.tries.set(ip, T); if (T.n > 20) return { c: 429, w: 'ลองถี่เกินไป รอ 1 นาที' };
    let a; try { a = await this.v.verify(b.tok); } catch (e) { return { c: 401, w: e instanceof AuthError ? 'เข้าสู่ระบบไม่ผ่าน ลองใหม่อีกครั้ง' : 'ตรวจบัญชีไม่ได้ชั่วคราว ลองใหม่' }; }
    if (a.uid !== this.uid) return { c: 403, w: 'บัญชีนี้ใช้แผงนี้ไม่ได้' };
    if (!this.pin) { if (typeof b.pin !== 'string' || !b.pin) return { c: 200, need: 'new' }; const w = this.pinBad(b.pin); if (w) return { c: 400, w, need: 'new' }; if (!await this.setPin(b.pin)) return { c: 500, w: 'บันทึกรหัสไม่ได้' }; this.note('pin', 'ok', 'ตั้งรหัสชั้นที่สองครั้งแรก'); }
    else {
      const l = this.wait(); if (l) return { c: 429, w: 'ใส่รหัสผิดหลายครั้ง รออีก ' + Math.ceil(l / MIN) + ' นาที', need: 'pin' }; if (typeof b.pin !== 'string' || !b.pin) return { c: 200, need: 'pin' };
      if (this.bad.n >= 5) this.bad = { n: 0, t: 0 }; this.bad = { n: this.bad.n + 1, t: n }; if (!await this.pinOk(b.pin)) { this.wr('lock.json', this.bad); if (this.bad.n >= 5) this.note('pin', 'bad', 'ใส่รหัสชั้นที่สองผิด 5 ครั้ง'); return { c: 403, w: 'รหัสชั้นที่สองไม่ถูกต้อง' + (this.bad.n >= 5 ? ' พัก 15 นาที' : ' เหลืออีก ' + (5 - this.bad.n) + ' ครั้ง'), need: 'pin' }; }
      this.bad = { n: 0, t: 0 }; this.wr('lock.json', this.bad);
    }
    this.note('in', 'ok', via === 'g' ? 'เข้าจากในเกม' : 'เข้าจากหน้าเว็บ'); return { c: 200, ok: 1, s: this.open(via) };
  }

  // ---------- งานของเครื่อง ----------
  note(d, st, msg, id) { const x = this.logs.find(e => id && e.id === id); if (x) { x.st = st; x.m = clean(msg).slice(0, 160); x.e = this.o.now(); } else this.logs.push({ t: this.o.now(), d, st, m: clean(msg).slice(0, 160), id: id || '' }); if (this.logs.length > 500) this.logs.splice(0, this.logs.length - 500); this.wr('log.json', this.logs); }
  // ผลของงาน: บรรทัดแรก สถานะ วินาทีที่เหลือ เวลาเริ่ม เวลาล่าสุด   บรรทัดถัดไปคือข้อความ
  // งานที่ยังขึ้นว่ากำลังทำทั้งที่ตัวทำงานไม่อยู่แล้ว (เครื่องเปิดใหม่หลังเขียนครั้งล่าสุด หรือเงียบเกินเวลาสูงสุดของตัวทำงาน) ปิดเรื่องตรงนี้ ห้ามรอ panel-do.sh ปิดให้ เพราะมันรันเมื่อมีคำสั่งใหม่เท่านั้น แล้วแผงล็อกตัวเองทุกปุ่ม (B349-04)
  job(id) {
    if (!/^p[a-z0-9]{8,24}$/.test(id)) return null; const e = this.logs.find(x => x.id === id); if (!e) return null; let t = null; try { t = fs.readFileSync(path.join(this.o.out, id + '.txt'), 'utf8').slice(0, 40000); } catch (x) { }
    if (t === null) { if (e.st !== 'run') return { st: e.st, left: 0, L: [e.m], d: e.d }; if (this.o.now() - e.t > this.o.lost) return { st: 'bad', left: 0, L: ['เครื่องไม่รับคำสั่ง ลองใหม่อีกครั้ง ถ้ายังไม่ได้ให้บอกผู้ช่วย'], d: e.d }; return { st: 'run', left: 0, L: ['ส่งคำสั่งแล้ว'], d: e.d }; }
    const L = t.split('\n').filter(x => x.trim()), h = /^(run|ok|bad|stop) (\d+)(?: \d+ (\d+))?/.exec(L.shift() || ''), z = h && h[1] === 'run' && h[3] ? +h[3] * 1000 : 0, bt = z > 0 && z < this.o.boot();
    if (z > 0 && (bt || this.o.now() - z > GONE)) { const y = bt && L.some(x => /^กำลังเปิดเครื่องใหม่/.test(x)); return { st: y ? 'ok' : 'bad', left: 0, L: L.map(x => clean(x).slice(0, 300)).slice(-59).concat(y ? 'เครื่องเปิดใหม่แล้ว' : 'งานถูกตัดกลางทาง ไม่รู้ผล ดูสรุปเซิร์ฟเวอร์ก่อนสั่งใหม่'), d: e.d }; }
    return h ? { st: h[1], left: +h[2], L: L.map(x => clean(x).slice(0, 300)).slice(-60), d: e.d } : { st: 'run', left: 0, L: ['กำลังทำ'], d: e.d };
  }
  // งานที่ยังไม่จบ ไล่จดผลลงบันทึกไปด้วย
  live() { let r = null; for (const e of this.logs) if (e.st === 'run' && e.id) { const j = this.job(e.id); if (j.st === 'run') r = e; else this.note(e.d, j.st, j.L[j.L.length - 1] || '', e.id); } return r; }
  put(d, A) {
    const r = this.live(); if (r) return { w: 'กำลังทำ ' + OPS.get(r.d).t + ' อยู่ รอให้เสร็จก่อน', id: r.id };
    const id = 'p' + this.o.now().toString(36) + crypto.randomBytes(3).toString('hex'), f = path.join(this.o.q, id + '.ask'), arg = A.map(x => Buffer.from(String(x)).toString('base64') || '-').join(' ');
    try { fs.writeFileSync(f + '.tmp', id + ' ' + d + (arg ? ' ' + arg : '') + '\n', { mode: 0o640 }); fs.renameSync(f + '.tmp', f); } catch (e) { return { w: 'ส่งคำสั่งให้เครื่องไม่ได้ ' + (e && e.code === 'ENOSPC' ? 'พื้นที่เต็ม' : 'ตัวทำงานอาจยังไม่ได้ติดตั้ง') }; }
    this.note(d, 'run', 'ส่งคำสั่งแล้ว', id); return { id };
  }
  // ตรวจค่าที่กรอกตามตารางปุ่ม คืนรายการค่าเรียงตามช่อง หรือข้อความว่าผิดตรงไหน
  args(x, a) {
    const A = []; a = a && typeof a === 'object' ? a : {}; for (const q of x.ask || []) {
      let v = own(a, q.k) && a[q.k] != null ? String(a[q.k]).trim() : ''; if (!v && q.def) v = q.def;
      if (q.ty === 'pick') { if (!q.o.some(e => e[0] === v)) return { w: 'เลือก ' + q.t + ' ก่อน' }; }
      else if (q.ty === 'num') { if (!/^\d{1,5}$/.test(v) || +v < q.lo || +v > q.hi) return { w: q.t + ' ต้องเป็นตัวเลข ' + q.lo + ' ถึง ' + q.hi }; v = String(+v); }
      else if (q.ty === 'time') { const m = /^(\d{1,2})[:. ]?(\d{2})$/.exec(v); if (!m || +m[1] > 23 || +m[2] > 59) return { w: 'ใส่เวลาแบบ 04:10' }; v = m[1].padStart(2, '0') + ':' + m[2]; }
      else if (q.ty === 'text') { v = clean(v); if (v.length < 4) return { w: q.t + ' สั้นเกินไป' }; if (v.length > q.max) return { w: q.t + ' ยาวเกิน ' + q.max + ' ตัวอักษร' }; if (/[<>]/.test(v)) return { w: q.t + ' มีเครื่องหมายที่ใช้ไม่ได้' }; if (this.word && this.word.test(v)) return { w: 'ข้อความถึงผู้เล่นห้ามพูดถึงผู้พัฒนาหรือผู้ดูแล' }; if (q.k === 'why') v = v.replace(/^เพราะ\s*/, ''); }
      A.push(v);
    }
    if (x.do === 'cap' && A[0] !== '0' && +A[0] < 20) return { w: 'ใส่ 0 หรือ 20 ขึ้นไป' }; return { A };
  }
  async sure(x) { const s = x.hit ? await this.stat() : null; return x.hit ? (s ? 'ตอนนี้มีผู้เล่นต่ออยู่ ' + s.conns + ' เครื่อง ' + (s.conns ? x.sure : 'ไม่มีใครได้รับผลกระทบ') : 'ตอนนี้เกมไม่ตอบอยู่แล้ว ทำได้เลย') : x.sure2 || ''; }
  async go(d, a, ses) {
    const x = typeof d === 'string' && OPS.get(d); if (!x || x.k === 'c') return { c: 400, w: 'ไม่รู้จักปุ่มนี้' }; const r = x.do === 'pin' ? { A: [] } : this.args(x, a); if (r.w) return { c: 400, w: r.w };
    if (x.k === 'j') { const p = this.put(x.do, r.A); return p.w ? { c: 409, w: p.w, id: p.id } : { c: 200, id: p.id }; }
    const L = await this['v_' + x.do](r.A, a || {}, ses); return Array.isArray(L) ? { c: 200, L } : Object.assign({ c: 400 }, L);
  }

  // ---------- ดูอย่างเดียว ----------
  async stat() { try { const r = await fetch(this.o.game + '/status', { signal: AbortSignal.timeout(4000) }), s = await r.json(); return s && s.ok ? s : null; } catch (e) { return null; } }
  async v_see() {
    const s = await this.stat(); if (!s) return ['เกมไม่ตอบ ผู้เล่นเข้าไม่ได้ตอนนี้', 'ผู้เฝ้าเครื่องกำลังกู้ให้เอง รอ 1 นาทีแล้วดูใหม่ ถ้ายังไม่กลับให้กด ตรวจทั้งหมดแล้วซ่อมให้'];
    const w = s.watch || {}, k = s.keeper || {}, l = w.lag || [], r = (s.link && s.link.conn && s.link.conn.rtt) || [], N = (w.warn || []).length + ((s.guards && s.guards.bad) || []).length;
    return ['เกมเปิดอยู่ ผู้เล่นต่ออยู่ ' + s.conns + ' เครื่อง', 'เปิดต่อเนื่องมา ' + long(s.up * 1000), num(l[0], 0) <= 20 && num(l[1], 0) <= 300 ? 'ลื่นดี' : 'มีสะดุดบ้าง ช้าสุด ' + num(l[1], 0) + ' มิลลิวินาที', r.length ? 'ปิงของผู้เล่นส่วนใหญ่ ' + r[0] + ' ช้าสุด ' + r[2] : 'ยังไม่มีปิงของผู้เล่น',
      num(w.free, -1) >= 0 ? 'พื้นที่ว่าง ' + w.free + ' เปอร์เซ็นต์' : '', num(w.bk, -1) >= 0 ? 'สำรองข้อมูลล่าสุดเมื่อ ' + Math.round(w.bk) + ' ชั่วโมงก่อน' : 'ยังไม่รู้ว่าสำรองข้อมูลเมื่อไร', s.copy && num(s.copy.age, -1) >= 0 ? 'สำเนาระหว่างวันล่าสุด ' + (s.copy.age < 60 ? 'ไม่ถึง 1 นาที' : long(s.copy.age * 1000)) + 'ก่อน' : '', s.copy && num(s.copy.far, -1) >= 0 ? 'สำเนานอกเครื่องล่าสุด ' + long(s.copy.far * 60000) + 'ก่อน' : '', k.on ? 'ผู้เฝ้าเครื่องทำงานปกติ' + (k.old ? ' ตอนนี้ใช้รุ่นก่อนหน้าอยู่' : '') : 'ผู้เฝ้าเครื่องเงียบอยู่', N ? 'มีเรื่องผิดปกติ ' + N + ' เรื่อง ดูที่ เรื่องผิดปกติล่าสุด' : 'ไม่มีเรื่องผิดปกติ'].filter(Boolean);
  }
  async v_bad() {
    const s = await this.stat(); if (!s) return ['เกมไม่ตอบ ผู้เล่นเข้าไม่ได้ตอนนี้']; const w = s.watch || {}, L = (w.warn || []).map(x => clean(x).slice(0, 200)); for (const g of (s.guards && s.guards.bad) || []) L.push('ตัวกันฟ้อง ' + clean(Array.isArray(g) ? g.join(' ') : typeof g === 'object' ? JSON.stringify(g) : g).slice(0, 160));
    const E = { crash: 'โปรแกรมปิดตัว', hang: 'โปรแกรมค้าง', door: 'ทางเข้าเว็บดับ', db: 'ฐานข้อมูลเสีย', code: 'รุ่นใหม่เปิดไม่ขึ้น', off: 'เปิดเกมที่ปิดไว้', ground: 'พื้นฐานของเครื่อง', net: 'อินเทอร์เน็ตหลุด', boot: 'เครื่องเปิดใหม่' }; for (const e of ((s.keeper && s.keeper.ev) || []).slice(-5)) if (Array.isArray(e)) L.push('ซ่อมเองแล้ว ' + at(e[0]) + ' ' + (own(E, e[1]) ? E[e[1]] : 'เรื่องอื่น') + ' ใช้ ' + num(e[2], 0) + ' วินาที');
    for (const t of (w.top || []).slice(0, 5)) if (t && t.m) L.push('เครื่องผู้เล่น ' + num(t.d, 0) + ' เครื่องแจ้ง ' + clean(t.m).slice(0, 120)); return L.length ? L : ['ไม่มีเรื่องผิดปกติ'];
  }
  async v_enter() {
    const s = await this.stat(), b = s && s.link && s.link.boot, c = s && s.link && s.link.conn; if (!b || !c) return ['อ่านไม่ได้ เกมไม่ตอบ']; const L = Object.keys(b.fail || {}).map(k => (own(BOOT, k) ? BOOT[k] : BOOT.other) + ' ' + b.fail[k] + ' เครื่อง');
    if (b.user) L.push('ใส่อีเมลหรือรหัสผิดเอง ' + b.user + ' เครื่อง'); if (c.miss) L.push('ต่อเซิร์ฟเวอร์แล้วแต่ไม่ถึงในเกม ' + c.miss + ' เครื่อง'); if (c.flaky) L.push('หลุดบ่อย ' + c.flaky + ' คน'); if (!L.length) L.push('ไม่มีใครติดอยู่'); L.push('เข้าเกมสำเร็จ ' + num(b.ok, 0) + ' เครื่องในช่วงเดียวกัน', 'ส่วนใหญ่ใช้ ' + num((c.et || [])[0], 0) + ' วินาทีจากต่อสายถึงเข้าเกม'); return L;
  }
  v_day() {
    const n = this.o.now(), L = []; for (const [nm, t] of [['วันนี้', n], ['เมื่อวาน', n - DAY]]) {
      const d = dayOf(t), H = Object.keys(this.hrs).filter(k => k.startsWith(d)).sort(); if (!H.length) { L.push(nm + ' ยังไม่มีข้อมูล'); continue; } let m = -1, mh = '', dn = 0, re = 0; for (const k of H) { const h = this.hrs[k]; if (h.m > m) { m = h.m; mh = k.slice(11, 13); } dn += h.d || 0; re += h.r || 0; }
      L.push(nm + ' คนมากสุด ' + m + ' เครื่อง ช่วง ' + mh + ' นาฬิกา', nm + (dn ? ' เกมไม่ตอบรวม ' + dn + ' นาที' : ' เกมไม่ดับเลย') + (re ? ' เริ่มใหม่ ' + re + ' ครั้ง' : '')); const J = this.logs.filter(e => dayOf(e.t) === d && OPS.has(e.d) && OPS.get(e.d).k === 'j' && !/^(room|ver|baks|chat|anns|clip)$/.test(e.d)); if (J.length) L.push(nm + ' สั่งงาน ' + J.length + ' ครั้ง ไม่สำเร็จ ' + J.filter(e => e.st === 'bad').length + ' ครั้ง');
    } return L;
  }
  v_hours() { const A = Array.from({ length: 24 }, () => [0, 0]); for (const k of Object.keys(this.hrs)) { const h = this.hrs[k], i = +k.slice(11, 13); if (h.n) { A[i][0] += h.s / h.n; A[i][1]++; } } const L = A.map((a, i) => [i, a[1] ? a[0] / a[1] : -1]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1]); if (L.length < 3) return ['ยังเก็บข้อมูลไม่พอ ดูใหม่พรุ่งนี้']; const f = x => String(x[0]).padStart(2, '0') + ' นาฬิกา เฉลี่ย ' + (Math.round(x[1] * 10) / 10) + ' เครื่อง'; return ['คนมากที่สุด', ...L.slice(0, 5).map(f), 'คนน้อยที่สุด', f(L[L.length - 1])]; }
  async v_jsee() {
    const s = await this.stat(); if (!s) return ['อ่านไม่ได้ เกมไม่ตอบ']; const T = s.tally || {}, g = (o, k) => (o ? o[k] : undefined), V = { fight: g(T.fight, 'on'), hitin: g(T.hitin, 'on'), card: g(T.card, 'on'), pfix: g(s.mend, 'p'), sfix: g(s.mend, 's'), dice: g(s.dice, 'd'), anvil: g(s.dice, 'a'), mobpow: g(s.mobpow, 'on'), bosshp: g(s.bosshp, 'on'), bossend: g(s.bosshp, 'end'), bossget: g(s.bosshp, 'get'), bossj: g(s.bossj, 'on'), walk: g(s.walk, 'on'), obey: g(s.obey, 'on'), names: g(s.names, 'on'), gear: g(s.gear, 'on') };
    const j = s.judge || {}; return ['เงิน ของ และขั้นพลัง ' + (j.on ? 'เซิร์ฟเวอร์แก้ยอดที่ผิดให้จริง' : 'จดอย่างเดียว') + (j.back ? ' ถอนคืนไปแล้ว ' + j.back + ' เรื่อง' : ''), ...JUDGE.map(([k, t]) => t + ' ' + (V[k] === 2 ? 'ตัดสินจริง' : V[k] === 1 ? 'คิดเทียบเงียบๆ' : V[k] === 0 ? 'ปิด' : 'อ่านไม่ได้'))];
  }
  v_stop() { const r = this.live(); if (!r) return ['ไม่มีคำสั่งที่กำลังทำ']; const j = this.job(r.id); if (!j.left) return ['กำลังลงมือทำแล้ว ยกเลิกไม่ได้ รอให้เสร็จ']; try { fs.writeFileSync(path.join(this.o.q, r.id + '.stop'), '1', { mode: 0o640 }); } catch (e) { return { w: 'ส่งคำสั่งยกเลิกไม่ได้' }; } return ['กำลังยกเลิก ' + OPS.get(r.d).t]; }
  v_log() { this.live(); return this.logs.length ? this.logs.slice(-60).reverse().map(e => at(e.t) + ' ' + (e.d === 'in' ? 'เข้าแผง' : e.d === 'plan!' ? 'งานตามเวลา' : (OPS.get(e.d) || { t: e.d }).t) + ' ' + (ST[e.st] || '') + (e.m && e.st !== 'run' ? ' ' + e.m : '')) : ['ยังไม่มีบันทึก']; }
  async v_report() { const s = await this.stat(), o = Object.assign({}, s || { ok: 0 }); return ['รายงานเซิร์ฟเวอร์ ' + new Date(this.o.now()).toISOString(), 'status ' + JSON.stringify(o), 'log ' + JSON.stringify(this.logs.filter(e => e.d !== 'in').slice(-25).map(e => [e.t, e.d, e.st, e.d === 'chat' || e.d === 'say' ? '' : e.m])), 'plan ' + JSON.stringify(this.plan.map(p => [p.do, p.at || 0, p.n])), 'hours ' + JSON.stringify(Object.keys(this.hrs).sort().slice(-48).map(k => [k, this.hrs[k].m, this.hrs[k].d || 0, this.hrs[k].r || 0]))]; }
  async v_pin(A, a) { const l = this.wait(); if (l) return { w: 'ใส่รหัสผิดหลายครั้ง รออีก ' + Math.ceil(l / MIN) + ' นาที' }; if (this.bad.n >= 5) this.bad = { n: 0, t: 0 }; this.bad = { n: this.bad.n + 1, t: this.o.now() }; const ok = await this.pinOk(a.old); if (!ok) { this.wr('lock.json', this.bad); return { w: 'รหัสชั้นที่สองตอนนี้ไม่ถูกต้อง' }; } this.bad = { n: 0, t: 0 }; this.wr('lock.json', this.bad); const w = this.pinBad(a.pin); if (w) return { w }; if (!await this.setPin(a.pin)) return { w: 'บันทึกรหัสไม่ได้' }; this.note('pin', 'ok', 'เปลี่ยนรหัสแล้ว'); return ['เปลี่ยนรหัสชั้นที่สองแล้ว ครั้งหน้าใช้รหัสใหม่']; }
  v_outall() { this.ses.clear(); this.wr('ses.json', []); this.note('outall', 'ok', 'ออกทุกเครื่องแล้ว'); return ['ออกจากแผงทุกเครื่องแล้ว']; }

  // ---------- ตั้งเวลา ----------
  add(p) { if (this.plan.length >= 10) return { w: 'ตั้งไว้ครบ 10 งานแล้ว ยกเลิกของเก่าก่อน' }; this.plan.push(p); return this.wr('plan.json', this.plan) ? null : { w: 'บันทึกเวลาไม่ได้' }; }
  v_plan([d, t]) { const n = this.o.now(), b = n + BKK, d0 = Math.floor(b / DAY) * DAY; let w = d0 + (+t.slice(0, 2)) * HOUR + (+t.slice(3)) * MIN - BKK; if (w <= n) w += DAY; return this.add({ do: d, at: w }) || ['ตั้งแล้ว ' + OPS.get(d).t + ' วันที่ ' + at(w)]; }
  v_few([d, k]) { return this.add({ do: d, n: +k, till: this.o.now() + DAY, c: 0 }) || ['ตั้งแล้ว ' + OPS.get(d).t + ' เมื่อเหลือไม่เกิน ' + k + ' เครื่อง รอถึง ' + at(this.o.now() + DAY)]; }
  v_plans() { return this.plan.length ? this.plan.map((p, i) => 'ที่ ' + (i + 1) + ' ' + OPS.get(p.do).t + (p.at ? ' วันที่ ' + at(p.at) : ' เมื่อเหลือไม่เกิน ' + p.n + ' เครื่อง รอถึง ' + at(p.till))) : ['ไม่มีงานที่ตั้งเวลาไว้']; }
  v_plandel() { const n = this.plan.length; this.plan = []; this.wr('plan.json', this.plan); return [n ? 'ยกเลิกแล้ว ' + n + ' งาน' : 'ไม่มีงานที่ตั้งเวลาไว้']; }
  // เดินทุก 15 วินาที งานที่เลยเวลาเกิน 30 นาที (เครื่องดับช่วงนั้น) ไม่ทำย้อนหลัง
  due() {
    const n = this.o.now(); let ch = false; const X = []; for (const p of this.plan) {
      if (!p || !OPS.has(p.do) || !PLAN.some(e => e[0] === p.do)) { ch = true; continue; } if (p.at ? n - p.at > 30 * MIN : n > p.till) { ch = true; this.note('plan!', 'bad', OPS.get(p.do).t + (p.at ? ' เลยเวลาแล้วจึงไม่ทำ' : ' รอครบ 24 ชั่วโมงแล้วคนยังไม่น้อยพอ')); continue; }
      const go = p.at ? n >= p.at : p.c >= 3; if (!go || this.live()) { X.push(p); continue; } const x = OPS.get(p.do), r = this.args(x, {}); const u = r.A ? this.put(p.do, r.A) : r; if (u.w) { X.push(p); continue; } ch = true; this.note('plan!', 'ok', 'เริ่ม ' + x.t);
    } this.plan = X; if (ch) this.wr('plan.json', this.plan);
  }
  // จดจำนวนคนทุกนาที เก็บ 30 วัน ไม่มีชื่อใคร
  async samp() {
    const s = await this.stat(), n = this.o.now(), k = new Date(n + BKK).toISOString().slice(0, 13), h = this.hrs[k] || (this.hrs[k] = { m: 0, s: 0, n: 0, d: 0, r: 0 }); if (s) { h.m = Math.max(h.m, num(s.conns, 0)); h.s += num(s.conns, 0); h.n++; if (this.up0 && s.up < this.up0) h.r++; this.up0 = s.up; } else h.d++;
    for (const p of this.plan) if (!p.at) p.c = s && num(s.conns, 1e9) <= p.n ? (p.c || 0) + 1 : 0; const K = Object.keys(this.hrs).sort(); for (const q of K.slice(0, Math.max(0, K.length - 720))) delete this.hrs[q]; if ((h.n + h.d) % 5 === 0) this.wr('hours.json', this.hrs); this.last = n;
  }

  // ---------- เว็บ ----------
  handler() {
    const F = { '/panel': ['index.html', 'text/html; charset=utf-8'], '/panel/app.js': ['app.js', 'text/javascript; charset=utf-8'], '/panel/app.css': ['app.css', 'text/css; charset=utf-8'] };
    const H = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self' https://identitytoolkit.googleapis.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
    return async (req, res) => {
      const end = (c, o, h) => { const b = o === null ? '' : JSON.stringify(o); res.writeHead(c, Object.assign({}, H, { 'Content-Type': 'application/json; charset=utf-8' }, h || {})); res.end(b); };
      try {
        const u = String(req.url || '').split('?')[0].replace(/\/$/, ''), g = req.headers.origin === GAME, C = g ? { 'Access-Control-Allow-Origin': GAME, 'Access-Control-Allow-Headers': 'content-type,x-panel,x-ses', 'Access-Control-Max-Age': '600', Vary: 'Origin' } : {};
        if (req.method === 'OPTIONS') { res.writeHead(g ? 204 : 403, Object.assign({}, H, C)); return res.end(); }
        if (req.method === 'GET' || req.method === 'HEAD') { if (u === '/panel/ping') { res.writeHead(204, Object.assign({}, H, C)); return res.end(); } if (!own(F, u)) return end(404, { w: 'ไม่มีหน้านี้' }); const b = fs.readFileSync(path.join(__dirname, F[u][0])); res.writeHead(200, Object.assign({}, H, { 'Content-Type': F[u][1], 'Content-Length': b.length })); return res.end(req.method === 'HEAD' ? '' : b); }
        // ทุกคำสั่งต้องเป็น POST พร้อมหัว x-panel ซึ่งหน้าเว็บอื่นส่งมาไม่ได้ (เบราว์เซอร์ถามก่อนและเราไม่อนุญาต)
        if (req.method !== 'POST' || req.headers['x-panel'] !== '1' || !u.startsWith('/panel/api/')) return end(404, { w: 'ไม่มีหน้านี้' }, C); if (req.headers.origin && !g && req.headers.origin !== 'https://' + req.headers.host && !this.o.testAuth) return end(403, { w: 'ไม่อนุญาต' });
        let n = 0; const P = []; for await (const c of req) { n += c.length; if (n > 16384) return end(413, { w: 'ข้อมูลยาวเกินไป' }, Object.assign({ Connection: 'close' }, C)); P.push(c); } let b = null; try { b = JSON.parse(Buffer.concat(P).toString('utf8') || '{}'); } catch (e) { } if (!b || typeof b !== 'object' || Array.isArray(b)) return end(400, { w: 'ข้อมูลผิดรูป' }, C);
        const a = u.slice(11), ip = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || (req.socket && req.socket.remoteAddress) || '?';
        if (a === 'in') { const r = await this.enter(b, ip, g ? 'g' : 'w'), c = r.c; delete r.c; if (r.ok && !g) { const s = r.s; delete r.s; return end(c, r, { 'Set-Cookie': 'ipo_panel=' + s + '; Path=/panel; HttpOnly; SameSite=Strict; Max-Age=' + SES / 1000 + (this.o.testAuth ? '' : '; Secure') }); } return end(c, r, C); }
        const me = this.who(req); if (!me) return end(401, { w: 'ต้องเข้าแผงก่อน', out: 1 }, C);
        if (a === 'menu') return end(200, { M: CATS.map(c => ({ k: c.k, t: c.t, L: c.L.filter(x => !g || !x.web) })) }, C);
        if (a === 'sure') { const x = OPS.get(b.do); if (!x) return end(400, { w: 'ไม่รู้จักปุ่มนี้' }, C); const r = this.args(x, b.a); return end(r.w ? 400 : 200, r.w ? { w: r.w } : { t: await this.sure(x) }, C); }
        if (a === 'job') { const j = this.job(String(b.id || '')); this.live(); return end(j ? 200 : 404, j || { w: 'ไม่มีงานนี้' }, C); }
        if (a === 'now') { const r = this.live(); return end(200, r ? { id: r.id, do: r.d, t: OPS.get(r.d).t } : {}, C); }
        if (a === 'bye') { this.ses.delete(me); this.wr('ses.json', [...this.ses]); return end(200, { ok: 1 }, C); }
        if (a === 'go') { const r = await this.go(b.do, b.a, me), c = r.c; delete r.c; return end(c, r, C); }
        return end(404, { w: 'ไม่มีคำสั่งนี้' }, C);
      } catch (e) { this.o.log('แผงผิดพลาด', String(e && e.stack || e)); try { end(500, { w: 'แผงผิดพลาด ลองใหม่อีกครั้ง' }); } catch (x) { } }
    };
  }
  start(port, host) {
    this.srv = http.createServer(this.handler()); this.srv.requestTimeout = 15000; this.srv.headersTimeout = 10000; this.srv.maxConnections = 200;
    const run = (f, ms) => { let b = 0; const t = setInterval(async () => { if (b) return; b = 1; try { await f(); } catch (e) { this.o.log('งานประจำของแผงผิดพลาด', String(e && e.message || e)); } b = 0; }, ms); t.unref(); this.iv.push(t); }; run(() => this.samp(), this.o.sampMs || MIN); run(() => { this.live(); this.due(); }, this.o.dueMs || 15000); this.samp().catch(() => { });
    return new Promise((ok, no) => { this.srv.once('error', no); this.srv.listen(port, host || '127.0.0.1', () => ok(this.srv.address().port)); });
  }
  stop() { for (const t of this.iv) clearInterval(t); this.iv = []; this.wr('hours.json', this.hrs); return new Promise(r => { if (!this.srv) return r(); this.srv.close(() => r()); if (this.srv.closeAllConnections) this.srv.closeAllConnections(); }); }
}
if (require.main === module) {
  const E = process.env, log = (...a) => console.log(new Date().toISOString(), ...a); let p; try { p = new Panel(Object.assign({ log }, E.PANEL_DIR ? { dir: E.PANEL_DIR } : {}, E.PANEL_Q ? { q: E.PANEL_Q } : {}, E.PANEL_OUT ? { out: E.PANEL_OUT } : {}, E.PANEL_RULES ? { rules: E.PANEL_RULES } : {}, E.PANEL_GAME ? { game: E.PANEL_GAME } : {})); } catch (e) { console.error('เปิดแผงไม่ได้', e); process.exit(1); }
  p.start(+E.PANEL_PORT || 8788).then(n => log('แผงพร้อมที่ช่อง', n), e => { console.error('เปิดแผงไม่ได้', e); process.exit(1); }); const bye = () => { p.stop().then(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); }; process.on('SIGTERM', bye); process.on('SIGINT', bye); process.on('unhandledRejection', e => log('คำสัญญาที่ไม่ได้จับ', String(e && e.message || e)));
}
module.exports = { Panel, GAME };
