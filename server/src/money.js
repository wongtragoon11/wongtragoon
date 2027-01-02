'use strict';
// สมุดบัญชีเงินฝั่งเซิร์ฟเวอร์ (รอบ 278 กฎเหล็กข้อ 21 เรื่องแรกคือเงิน) รอบนี้คิดคู่ไปเงียบๆ: ไม่แก้เซฟ ไม่ปฏิเสธอะไร ไม่ส่งอะไรถึงผู้เล่น
// เกมจดทุกครั้งที่เงินเปลี่ยนไว้ในเซฟ (S.led278 ดู src/game/money-ledger.js) ตัวนี้อ่านจากเซฟที่เพิ่งรับ คิดยอดเองจากกติกาชุดเดียว (rules/money-rules.js กับ rules/money-tables.json) แล้วเทียบ
//   ตรวจ 6 อย่าง: ยอดของรายการอยู่ในกติกา  ขั้นพลังที่อ้างไม่เกินขั้นในเซฟ  รายวันไม่เกินจำนวนและวันที่ตรงกับเวลาเซิร์ฟเวอร์  ครั้งเดียวต่อบัญชีไม่ซ้ำ  ยอดตั้งต้นรอบใหม่ตรงกับยอดล่าสุด  ยอดตั้งต้นบวกทุกรายการเท่ายอดปัจจุบัน
//   ทุกรายการลงสมุดที่แก้และลบไม่ได้ (ตาราง led มีตัวห้ามแก้ห้ามลบในฐานข้อมูล และลายนิ้วมือต่อกันเป็นสาย) แยกไฟล์จากเซฟของผู้เล่น ไฟล์นี้พังเมื่อไรเซฟไม่กระทบ
//   รายการเดิมมาซ้ำไม่นับซ้ำ (บัญชี + รอบเปิดเกม + เลขลำดับ) มาผิดลำดับหรือเซฟเก่ามาทีหลังไม่ย้อนยอด
// ทางเขียนเซฟเสียเวลาเพิ่มเฉพาะการตัดก้อนข้อความออกมาเข้าคิว ที่เหลือทำทีหลังเป็นชุดละไม่เกินไม่กี่มิลลิวินาที
// ห้ามเขียนชื่อหรือรหัสผู้เล่นออกหน้าสถานะ ห้ามเขียนตัวเลขที่ใช้จับโกงจริงลงไฟล์นี้ (คลังเปิดสาธารณะ)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { Settle } = require('./settle'), { Proof, rulesHash } = require('./proof');
const { isBot } = require('./crowd'), OBJ = v => !!v && typeof v === 'object', { Worker } = require('worker_threads'), SUM = require('./money-sum'), { near, rowHash, ROWS, held, torn } = SUM;
// เวลาที่สร้างของรหัสที่ฐานข้อมูลตั้งเอง (8 ตัวแรกเป็นเวลา) รหัสรูปอื่นถือว่าใหม่เสมอ
const KC = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz', keyT = k => { if (!/^[-\w]{20}$/.test(k)) return Infinity; let t = 0; for (let i = 0; i < 8; i++) t = t * 64 + KC.indexOf(k[i]); return t; };
const finger = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 20);
const DAY = 86400000, TZ = 25200000, KEY = '"led278":"', WAL = ['C', 'G', 'M', 'H', 'X', 'R', 'B'];
const HEAD = /^1\|([a-z0-9]{6,16})\|(\d{0,16})\|([^|~]{13,240})\|(\d{1,12})\|([^|~]{13,240})\|([^|~]*)$/;
const RDIR = path.join(__dirname, '..', 'rules');
const loadRules = dir => { const f = path.join(dir || RDIR, 'money-rules.js'); delete require.cache[require.resolve(f)]; const T = JSON.parse(fs.readFileSync(path.join(dir || RDIR, 'money-tables.json'), 'utf8')), R = require(f)(T); return { R, T }; };
const cutK = (js, K) => { const i = js.indexOf(K); if (i < 0) return ''; const j = js.indexOf('"', i + K.length); return j < 0 || j - i > 60000 ? '!' : js.slice(i + K.length, j); }, cut = js => cutK(js, KEY); // ยาวผิดปกติไม่ข้ามเงียบๆ นับเป็นรูปผิด
const seven = s => { const a = s.split(','); if (a.length !== 7) return null; const n = a.map(x => (x === '' ? NaN : Number(x))); return n.every(v => Number.isFinite(v) && v >= 0) ? n : null; };
// อ่านก้อนเดียว คืน null เมื่อรูปผิด (ไม่โยนข้อผิดพลาด ข้อความจากเครื่องผู้เล่นเชื่อไม่ได้)
function parse(s) {
  const m = HEAD.exec(s); if (!m) return null; const op = seven(m[3]), b = seven(m[5]), n = +m[4]; if (!op || !b) return null;
  const L = []; let p = 0;
  if (m[6]) for (const e of m[6].split(';')) {
    const a = e.split(':'); if (a.length < 3 || a.length > 4 || L.length > 400) return null; const no = Number(a[0]), c = a[3] === undefined ? 1 : Number(a[3]);
    if (!Number.isInteger(no) || no <= p || no > n || !Number.isInteger(c) || c < 1 || c > 1e6 || !/^[a-z][a-z0-9]{1,7}(,[A-Za-z0-9_.@#+-]*)*$/.test(a[1]) || a[1].length > 230) return null; p = no;
    const d = [0, 0, 0, 0, 0, 0, 0]; for (const x of a[2].split('_')) { const w = x.charCodeAt(0) - 48, v = Number(x.slice(1)); if (!(w >= 0 && w < 7) || !/^[+-]/.test(x.slice(1)) || !Number.isFinite(v)) return null; d[w] += v; }
    L.push({ n: no, w: a[1], d, c });
  }
  return { ep: m[1], bld: m[2], op, n, b, L };
}
const inR = (v, r) => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite) && (v >= r[0] || near(v, r[0])) && (v <= r[1] || near(v, r[1]));
/* ตัดสินหนึ่งรายการ คืน '' เมื่อตรงกติกา ไม่อย่างนั้นคืนเหตุ: unk ไม่มีรหัสนี้ ext เงินเปลี่ยนโดยไม่บอกที่มา par ค่าที่ส่งมาใช้คิดไม่ได้ amt ยอดไม่ตรง step อ้างขั้นเกินจริง */
function judge(R, e, x, t) {
  const p = e.w.split(','), k = p.shift(); if (k[0] === 'z' && k !== 'zf') return k === 'zc' ? 'cut' : 'ext'; const r = Object.prototype.hasOwnProperty.call(R, k) ? R[k] : null; if (!r) return 'unk'; const o = r[2] || {};
  if (e.c > 1 && !o.agg) return 'par'; if (o.gm) return x.gm ? '' : 'gm'; let s; try { s = r[1](p, e.c, t || ZERO, x); } catch (err) { return 'par'; } if (!s) return 'par';
  for (const q of Object.keys(s)) if (q !== '?' && (!Array.isArray(s[q]) || !s[q].every(Number.isFinite))) return 'par';
  if (s.V) { const v = e.d[1] / 100 + e.d[2] * 100 + e.d[3] * 1e4 + e.d[4] * 1e6; if (!inR(v, s.V)) return 'amt'; }
  for (let i = 0; i < 7; i++) { if (s.V && i >= 1 && i <= 4) continue; const g = s[WAL[i]]; if (g ? !inR(e.d[i], g) : e.d[i] !== 0) return 'amt'; }
  if (o.st !== undefined && Number.isFinite(x.st) && !(+p[o.st] <= x.st)) return 'step'; return s['?'] ? 'half' : ''; // ช่อง ? = จำนวนอยู่ในเพดานแต่พิสูจน์ที่มาไม่ได้ นับและจดไว้ ไม่แก้ยอด (รอบ 293)
}
const UNIT = [0, .01, 100, 1e4, 1e6], ZERO = [0, 0, 0, 0, 0, 0, 0], TAKE = new Set(['amt', 'unk', 'ext', 'par', 'gm', 'once', 'lim', 'day', 'gift', 'step', 'fix', 'src', 'rate']); // เหตุที่ผู้แก้ยอดแก้ได้ (รอบ 293) เหตุอื่นนับอย่างเดียว
const dayNo = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY) : NaN; };
const TRIG = { led_noupd: "CREATE TRIGGER led_noupd BEFORE UPDATE ON led BEGIN SELECT RAISE(ABORT,'สมุดบัญชีแก้ไม่ได้'); END", led_nodel: "CREATE TRIGGER led_nodel BEFORE DELETE ON led BEGIN SELECT RAISE(ABORT,'สมุดบัญชีลบไม่ได้'); END" };
// ส่วนที่สมุดของ (items.js รอบ 284) ต่างจากสมุดเงิน แยกเป็นค่าและฟังก์ชันชุดนี้ ที่เหลือใช้ร่วมกันทั้งหมด
class Money {
  get kind() { return 'VEC'; } get nm() { return 'สมุดบัญชีเงิน'; } get idp() { return 'mon'; }
  cut(js) { return cut(js); } parse(s) { return parse(s); } judge(e, x, t) { return judge(this.R, e, x, t); } load() { return loadRules(this.o.rulesDir); }
  head(s) { return this.parse(s.split('~')[0]); } pack(S) { return S.op; } unpack(S) { return S; } last() { } // สมุดของเก็บยอดฝากนอกกระเป๋าไว้ในช่องยอดตั้งต้น และตรวจปิดท้ายทุกเซฟ (items.js)
  // ส่วนที่เกมมีเกินจากรายการที่ผิดกติกาหนึ่งรายการ (รอบ 293 settle.js) ยอดไม่ตรงกติกาคิดเฉพาะส่วนที่เกิน เหตุอื่นคิดส่วนที่ได้มาทั้งหมด คืน null เมื่อเป็นเหตุที่ไม่แก้
  get fixes() { return true; } get opens() { return true; } cutFix(d) { return [d, null]; } ackBy() { return this.fx; } // ผู้แก้ยอดเจ้าของเลขคำสั่ง (สมุดของมีสองตัว รอบ 314)
  get files() { return ['limit-lib.js', 'money-rules.js', 'money-tables.json']; } get pal() { return null; } // รอบ 315: files ไฟล์กติกาของสมุดเล่มนี้ (ลายนิ้วของสมุดหลักฐาน)  pal สมุดที่มีมาก่อนเล่มนี้ ใช้รู้ว่ามีรอบเปิดเกมที่หน้าเกมยังไม่มีสมุดเล่มนี้
  over(e, r, t) {
    if (!TAKE.has(r)) return null; const all = this.K.pos(e.d); if (r !== 'amt') return e.lim > 0 ? this.K.part(all, 1 - e.lim) : all; const p = e.w.split(','), R = this.R[p.shift()]; let s; try { s = R[1](p, e.c, t || ZERO); } catch (x) { return all; } if (!s) return all;
    const o = e.d.map((v, i) => { const g = s[WAL[i]]; return s.V && i >= 1 && i <= 4 ? 0 : Math.max(0, g ? v - g[1] : v); }); if (!s.V) return o;
    let q = e.d[1] / 100 + e.d[2] * 100 + e.d[3] * 1e4 + e.d[4] * 1e6 - s.V[1]; for (const i of [4, 3, 2]) if (q > 0 && e.d[i] > 0) { const n = Math.min(e.d[i], Math.floor(q / UNIT[i] + 1e-9)); o[i] = n; q -= n * UNIT[i]; } if (q > 1e-6) o[1] = Math.round(q * 100); return o; // มูลค่าหินรวมทุกระดับ หักจากระดับที่เพิ่งได้ก่อน เศษหักเป็นหินต่ำ
  }
  giftSum(L) { const t = [0, 0, 0, 0, 0, 0, 0]; for (const v of L) { t[0] += +v.c || 0; t[1] += (+v.l || 0) * 100; t[2] += +v.m || 0; t[3] += +v.h || 0; t[4] += +v.x || 0; } return t; } giftOver(d, t) { return d.some((v, i) => v > t[i] && !near(v, t[i])); }
  constructor(srv, o) {
    this.srv = srv; Object.assign(this, SUM.kit(SUM[this.kind])); this.o = Object.assign({ file: null, every: 250, budget: 8, foldMs: 1800000, scanMs: 250, scanWait: 60000, ckMs: 20000, auMs: 2000, auRest: 50, auDay: DAY, qcMs: 30000, walMax: 32 * 1048576, qMax: 4000, bigMb: 1500, log: () => { }, now: Date.now, rulesDir: null }, o || {});
    this.on = 0; this.Q = []; this.lost = 0; this.err = 0; this.bad = 0; this.ms = 0; this.done = 0; this.solo = 0; this.lag = 0; this.scan = { k: '', at: 0, done: 0, n: 0, late: 0 }; this.same = new Map(); this.st = new Map(); this.by = new Map(); this.sampleK = ''; this.sick = ''; this.mendN = new Map(); this.stuck = new Set(); this.t0 = this.o.now(); this.fresh = 1; this.lateT = new Map(); this.bye = new Set(); this.mobW = new Map(); this.cross = []; this.crossT = []; this.fx = new Settle(this, this.o.fix); this.prf = new Proof(this, this.o.proof); this.rh = rulesHash(this.o.rulesDir || RDIR, this.files);
    Object.assign(this, this.load()); this.open(); this.on = 1;
  }
  // ---------- ไฟล์สมุดบัญชี ----------
  // เปิดเบาๆ ไม่ไล่ทั้งเล่มในเธรดหลัก (เธรดแยกไล่ให้) ไฟล์เสียจริงเท่านั้นที่เริ่มเล่มใหม่ ไฟล์ถูกใช้อยู่หรือดิสก์มีปัญหาให้โยนออกไป ตัวกันลองใหม่รอบหน้า ห้ามทิ้งเล่มเก่า (B278-02)
  open() { try { this.open1(); } catch (e) { if (!torn(e) || !this.o.file) throw e; this.torn = String(e.message).slice(0, 80); this.aside(); this.open1(); } }
  aside() {
    if (this.o.file) this.free(); const f = this.o.file, b = f + '.bad-' + this.o.now(); this.broke = (this.broke || 0) + 1; this.o.log('ไฟล์' + this.nm + 'เสีย', this.torn, 'เก็บของเสียไว้ เริ่มเล่มใหม่ ยอดเริ่มจากเซฟล่าสุดของแต่ละคน'); this.torn = ''; if (!f) return;
    for (const x of ['', '-wal', '-shm']) try { fs.renameSync(f + x, b + x); } catch (e) { }
  }
  open1() { const { DatabaseSync } = require('node:sqlite'), db = new DatabaseSync(this.o.file || ':memory:'); try { this.setup(db); } catch (e) { try { db.close(); } catch (x) { } throw e; } }
  setup(db) {
    db.exec(`PRAGMA busy_timeout=200; PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;${this.o.file ? ' PRAGMA wal_autocheckpoint=0;' : ''}
      CREATE TABLE IF NOT EXISTS led(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, uid TEXT NOT NULL, ep TEXT NOT NULL, n INTEGER NOT NULL, w TEXT NOT NULL, d TEXT NOT NULL, c INTEGER NOT NULL, r TEXT NOT NULL, h TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS led_uid ON led(uid,id); CREATE INDEX IF NOT EXISTS led_bad ON led(r,id) WHERE r<>'';
      CREATE TABLE IF NOT EXISTS bal(uid TEXT PRIMARY KEY, ep TEXT NOT NULL, n INTEGER NOT NULL, op TEXT NOT NULL, b TEXT NOT NULL, agg TEXT NOT NULL, aggT INTEGER NOT NULL, st INTEGER NOT NULL, h TEXT NOT NULL, first INTEGER NOT NULL, t INTEGER NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS eps(uid TEXT NOT NULL, ep TEXT NOT NULL, n INTEGER NOT NULL, b TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY(uid,ep)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS lim(uid TEXT NOT NULL, k TEXT NOT NULL, d INTEGER NOT NULL, c REAL NOT NULL, PRIMARY KEY(uid,k,d)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS gf(uid TEXT NOT NULL, g TEXT NOT NULL, v TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY(uid,g)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS cnt(k TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID;`); db.prepare("INSERT OR IGNORE INTO cnt(k,n) VALUES('born',?)").run(this.o.now());
    for (const k of Object.keys(TRIG)) if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='trigger' AND name=?").get(k)) db.exec(TRIG[k]);
    const P = s => db.prepare(s), q = { add: P('INSERT INTO led(t,uid,ep,n,w,d,c,r,h) VALUES(?,?,?,?,?,?,?,?,?)'), bal: P('SELECT * FROM bal WHERE uid=?'), setBal: P('INSERT OR REPLACE INTO bal(uid,ep,n,op,b,agg,aggT,st,h,first,t) VALUES(?,?,?,?,?,?,?,?,?,?,?)'), ep: P('SELECT n,b FROM eps WHERE uid=? AND ep=?'), setEp: P('INSERT OR REPLACE INTO eps(uid,ep,n,b,t) VALUES(?,?,?,?,?)'), oldEp: P('DELETE FROM eps WHERE t<?'), lim: P('SELECT c FROM lim WHERE uid=? AND k=? AND d=?'), last: P('SELECT t,w,d,r FROM led WHERE uid=? ORDER BY id DESC LIMIT 400'), setLim: P('INSERT OR REPLACE INTO lim(uid,k,d,c) VALUES(?,?,?,?)'), oldLim: P('DELETE FROM lim WHERE d>0 AND d<?'), limK: P('SELECT c,d FROM lim WHERE uid=? AND k=? ORDER BY d DESC LIMIT 1'), gf: P('SELECT v FROM gf WHERE uid=? AND g=?'), addGf: P('INSERT OR REPLACE INTO gf(uid,g,v,t) VALUES(?,?,?,?)'), oldGf: P('DELETE FROM gf WHERE t<?'), cnt: P('INSERT INTO cnt(k,n) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET n=n+excluded.n'), cnts: P('SELECT k,n FROM cnt'), trig: P("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='trigger' AND name IN ('led_noupd','led_nodel')"), nextBal: P('SELECT uid FROM bal WHERE uid>? ORDER BY uid LIMIT 1'), rows: P(ROWS), lastR: P("SELECT t FROM led WHERE r=? AND r<>'' ORDER BY id DESC LIMIT 1") };
    const by = new Map(q.cnts.all().map(r => [r.k, r.n])); db.prepare('SELECT MAX(id) FROM led').get(); this.db = db; this.q = q; this.by = by; this.st.clear(); this.prf.setup(db); this.fx.setup(db); db.exec('PRAGMA busy_timeout=0'); /* ระหว่างเล่นห้ามรอล็อก ถูกจับอยู่ก็ลงบัญชีรอบหน้า ก้าวเดินของผู้เล่นไม่ค้าง */
  }
  // เปิดเล่มเดิมใหม่ ห้ามแตะเธรดแยกถ้าไฟล์ยังเป็นไฟล์เดิม เพราะตอนเธรดแยกปิดตัวไฟล์จะถูกล็อกชั่วครู่
  reopen() { if (this.torn && this.o.file) this.free(); /* ก่อนปิดของเธรดหลัก ระหว่างรอสมุดยังเปิดอยู่ */ try { this.db.close(); } catch (e) { } if (this.torn) this.aside(); this.open(); if (!this.ckW) this.ck(); }
  // จะย้ายไฟล์ได้ เธรดแยกทุกตัวต้องปิดจริงแล้ว (รอบ 311 B311-02) สั่งปิดแล้วไม่ได้ปิดทันที ตัวที่กำลังปิดลบไฟล์พักตามชื่อไฟล์เป็นอย่างสุดท้าย ย้ายก่อนมันปิดเสร็จ มันลบไฟล์พักของเล่มใหม่ เธรดแยกตัวใหม่กับการสำรองจึงอ่านเล่มใหม่ไม่ได้
  //   ยังมีตัวที่ปิดไม่เสร็จ = มีคนใช้ไฟล์อยู่ (รหัส 5) ไม่รอในเธรดหลัก ตัวกันลองใหม่รอบหน้า
  free() { this.unck(); if (this.bye.size) throw Object.assign(new Error('เธรดแยกกำลังปิดไฟล์'), { errcode: 5 }); }
  ck() {
    this.unck(); if (!this.o.file) return; this.ckT = this.auT = this.o.now(); const o = this.o;
    try { const w = new Worker(path.join(__dirname, 'money-ck.js'), { workerData: { kind: this.kind, f: o.file, ckMs: o.ckMs, auMs: o.auMs, auRest: o.auRest, auDay: o.auDay, qcMs: o.qcMs }, resourceLimits: { maxOldGenerationSizeMb: 96 } }); w.on('message', m => { if (this.ckW === w) this.heard(m); }); w.on('error', e => { this.lastE = String(e && e.message || e).slice(0, 160); }); w.unref(); this.ckW = w; } catch (e) { this.err++; }
  }
  heard(m) { const now = this.o.now(); if (m.ck) this.ckT = now; if (m.qc) this.qcT = now; if (m.torn) this.torn = m.torn; if (m.au !== undefined) { this.auT = now; this.auN = Math.max(this.auN || 0, m.au); } if (m.uid && !this.sick && !this.stuck.has(m.uid)) this.sick = m.uid; }
  unck() { const w = this.ckW, gone = () => this.bye.delete(w); this.ckW = null; if (!w) return; this.bye.add(w); try { w.terminate().then(gone, gone); } catch (e) { gone(); } } // bye ตัวที่สั่งปิดแล้วแต่ยังปิดไม่เสร็จ
  mb() { if (!this.o.file) return 0; try { return Math.round(fs.statSync(this.o.file).size / 104857.6) / 10; } catch (e) { return 0; } }
  wal() { if (!this.o.file) return 0; try { return fs.statSync(this.o.file + '-wal').size; } catch (e) { return 0; } }
  // ---------- รับเซฟ ----------
  onWrite(ops) { for (const op of ops) { if (op.p[0] === 'svfix' && op.p.length === 2 && OBJ(op.v) && !String(op.v.id || '').startsWith('pb-') /* รอบ 339 เซิร์ฟเวอร์สั่งแก้เอง (mend.js) ไม่ใช่ผู้ดูแลรับรองเซฟ */) this.fixAt(op.p[1], op.v); if (op.p[0] === 'gift' && op.p.length === 3 && OBJ(op.v)) this.gift(op.p[1], op.p[2], op.v); if (op.p[0] !== 'saves' || op.p.length < 2 || op.v === null || isBot(op.p[1])) continue; const js = op.p.length === 2 ? op.v.js : op.p[2] === 'js' ? op.v : null; if (typeof js !== 'string') continue; const s = this.cut(js, op.p[1]); if (!s) { this.old = (this.old || 0) + 1; continue; } this.push(op.p[1], s, op.p.length === 2 ? op.v.st : undefined); } }
  // เซฟทั้งก้อน (o แกะแล้ว) กับสมุดในเซฟก้อนเดียวกัน ยอดตรงกันหรือไม่ (รอบ 298 truth.js เรียก): nol ไม่มีสมุด  form อ่านไม่ได้  val มีมากกว่าที่สมุดอ้าง  low มีน้อยกว่าหรือค่าเสีย (ของหาย ไม่ใช่การโกง)
  claim(B) { return B.b; } match(js, o, S) { const c = this.cut(js), B = c && c !== '!' && o ? this.blocks(c)[0] : null; this.hd = B ? [B.ep, B.n] : null; /* รอบ 305 หัวสมุดของเซฟก้อนที่เพิ่งเทียบ [ชุด, เลขแถวล่าสุด] สมุดค่าพลังใช้ดูว่าสมุดลงถึงเซฟก้อนนี้หรือยัง */ const k = !!B && !!S && S.ep === B.ep && S.n === B.n, b = B && ((k && this.kind !== 'RLM' ? S.b : null) || this.claim(B) || (k ? S.b : null)); /* สมุดในเซฟเดินมาถึงเลขเดียวกับที่เซิร์ฟเวอร์รู้แล้ว เทียบกับยอดของเซิร์ฟเวอร์ ไม่ใช้ยอดที่เซฟอ้างเอง (รอบ 314) สมุดขั้นพลังมีส่วนที่ยังพักไว้ จึงใช้ที่อ้าง  ลายนิ้วของกระเป๋าไม่ตรงก็เทียบกับยอดที่เซิร์ฟเวอร์รู้ */ if (!c) return 'nol'; if (!B) return 'form'; if (!b) return 'val'; const a = this.wealth(o); return this.K.alike(a, b) ? '' : this.K.up(this.K.diff(a, b)) ? 'val' : 'low'; }
  truth(uid, js, o) { const S = this.get(uid); this.hd = null; return !S || this.isGm(uid) ? '' : this.match(js, o, S); }
  // จดว่าเซฟของคนนี้ไม่ตรงกับสมุด เหตุละไม่เกินวันละแถว ไฟล์ถูกใช้อยู่ก็ข้าม ตรวจครั้งหน้าจดเอง
  flag(uid, r) {
    const now = this.o.now(), td = Math.floor((now + TZ) / DAY), N = ['bad', 'r:save:' + r]; let tx = 0;
    try { if (this.q.lim.get(uid, 'tru.' + r, td)) return; this.db.exec('BEGIN IMMEDIATE'); tx = 1; const S = this.get(uid); this.q.setLim.run(uid, 'tru.' + r, td, 1); this.row(uid, S, S.ep, S.n, 'save.' + r, this.K.zero(), 1, r, now); this.keep(uid, S, S.t || now); for (const k of N) this.q.cnt.run(k, 1); this.db.exec('COMMIT'); for (const k of N) this.by.set(k, (this.by.get(k) || 0) + 1); } catch (e) { if (tx) try { this.db.exec('ROLLBACK'); } catch (x) { } this.st.delete(uid); if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 160); } }
  }
  // ของขวัญรายคนถูกลบจากเซิร์ฟเวอร์ทันทีที่ผู้รับกดรับ จึงจดสำเนาไว้ตอนที่ผู้พัฒนาส่ง ใช้เทียบว่าผู้รับได้เท่าที่ส่งจริง (รอบ 284)
  gift(uid, g, v) { try { const o = {}; for (const k of ['c', 'l', 'm', 'h', 'x', 'it', 'enh', 'ins', 'step', 'pg', 'sk']) if (v[k] !== undefined) o[k] = v[k]; if (Array.isArray(v.pets)) o.pets = [{ st: Math.max(0, ...v.pets.map(p => +(p && p.st) || 0)) }]; this.q.addGf.run(uid, g, JSON.stringify(o).slice(0, 20000), this.o.now()); } catch (e) { if (held(e)) this.gq = (this.gq || []).concat([[uid, g, v]]).slice(-200); else this.err++; } }
  giftOk(uid, list, d) { const L = []; for (const g of String(list || '').split('.')) { const k = g.slice(2); let v = null; if (g.startsWith('i_')) { const r = this.q.gf.get(uid, k); v = r ? JSON.parse(r.v) : null; } else { try { v = this.srv.store.get(['giftall', k]); } catch (e) { } } if (!OBJ(v)) return keyT(k) < (this.by.get('born') || 0) ? '' : 'gift'; L.push(v); } return this.giftOver(d, this.giftSum(L)) ? 'gift' : ''; }
  // ผู้ดูแลกู้เซฟให้ผู้เล่น (ช่อง svfix ผู้ดูแลเขียนได้คนเดียว) จดยอดในเซฟที่กู้ไว้ 60 วัน ใช้ได้ครั้งเดียว (รอบ 289)
  //   กู้ทั้งเซฟ: ยอดตั้งต้นของรอบถัดไปต้องเท่ากับเซฟที่กู้พอดี (w)   คืนเฉพาะค่าที่ลดลง: เกมจดเหตุ sfx พร้อมรหัสคำสั่ง หลังคืนแล้วต้องไม่เกินเซฟที่กู้ (u)
  wealth(o) { const n = v => (Number.isFinite(+v) && +v > 0 ? +v : 0); return [n(o.coin), n(o.gold), n(o.sm), n(o.sh), n(o.sx), n(o.rj200 && o.rj200.cash), n(o.mw && o.mw.cash)]; }
  fixAt(uid, x) { let v; try { const o = JSON.parse(x.js); v = JSON.stringify({ t: this.o.now(), id: String(x.id || ''), m: String(x.mode || ''), w: this.wealth(o), u: this.wealth(o, 1) }); if (this.idp === 'mon' && this.srv.S.pbook) this.srv.S.pbook.fixed(uid, o, String(x.mode || '')); } catch (e) { return; } this.fixPut([uid, v]); }
  fixPut(a) { try { this.q.addGf.run(a[0], 'svfix', a[1], this.o.now()); } catch (e) { if (held(e)) this.fq = (this.fq || []).concat([a]).slice(-50); else this.err++; } }
  fixOf(uid, now) { const r = this.q.gf.get(uid, 'svfix'); if (!r) return null; const v = JSON.parse(r.v); return v.w && now - v.t < 60 * DAY ? v : null; }
  fixUse(uid, m) { this.fixPut([uid, '{"t":0}']); this.mark(m, 'fixed'); return ''; }
  // จำลายนิ้วของก้อน ไม่จำตัวข้อความ: ข้อความที่ตัดออกมาผูกอยู่กับเซฟทั้งก้อน จำไว้แล้วเซฟของทุกคนค้างในหน่วยความจำ (B278-13 วัดได้ 103 เมกะไบต์ต่อ 400 คน)
  push(uid, s, st) { const f = finger(s); if (this.same.get(uid) === f) return; if (this.same.size > 3000) this.same.clear(); this.same.set(uid, f); if (this.Q.length >= this.o.qMax) { this.Q.shift(); this.lost++; } this.Q.push([uid, s, st, this.o.now()]); }
  // ลงบัญชีหนึ่งชุดในธุรกรรมเดียว ล้มกลางทาง = ไม่ลงเลยทั้งชุดแล้วแยกทำทีละคน คนที่ทำให้ล้ม 3 ครั้งถูกข้าม (ตัวไล่เซฟมาเก็บให้ทีหลัง) คนอื่นไม่ค้างตาม
  work(budget, max) {
    if (!this.on || !this.Q.length) return 0; this.crossT = []; const t0 = performance.now(), B = budget || this.o.budget, M = max || 1e9, mark = new Map(), did = [], now = this.o.now();
    try {
      this.db.exec('BEGIN IMMEDIATE'); while (this.Q.length && did.length < M && (!did.length || performance.now() - t0 < B)) { const j = this.Q.shift(); did.push(j); this.take(j[0], j[1], j[2], mark); }
      for (const [k, v] of mark) this.q.cnt.run(k, v); this.db.exec('COMMIT'); for (const [k, v] of mark) this.by.set(k, (this.by.get(k) || 0) + v); this.done += did.length; this.lag = Math.max(0, now - did[0][3]); if (this.crossT.length) { this.cross = this.cross.concat(this.crossT).slice(-500); this.crossT = []; this.hand(); } return did.length;
    } catch (e) {
      try { this.db.exec('ROLLBACK'); } catch (x) { } this.st.clear(); this.mobW.clear(); this.crossT = []; this.fx.reload(); this.prf.reload(); if (held(e) || torn(e)) { this.Q.unshift(...did); this.held = (this.held || 0) + 1; if (torn(e)) this.torn = String(e.message).slice(0, 80); return -2; } /* ไฟล์ถูกใช้อยู่หรือไฟล์เสีย ไม่ใช่ความผิดของรายการ รายการรออยู่ในคิวครบ */ this.err++; this.lastE = String(e && e.message || e).slice(0, 160); if (this.err < 5) this.o.log(this.nm + 'ลงไม่ได้', this.lastE);
      if (did.length === 1) { did[0][4] = (did[0][4] || 0) + 1; if (did[0][4] >= 3) { this.bad++; this.same.delete(did[0][0]); } else this.Q.unshift(did[0]); } else if (did.length) { this.Q.unshift(...did); this.solo = did.length * 3; } return -1;
    } finally { const ms = performance.now() - t0; this.ms += ms; this.maxMs = Math.max(this.maxMs || 0, ms); }
  }
  // ส่วนที่ต้องแก้ในสมุดเงินแต่พิสูจน์ได้จากสมุดเล่มนี้ (รอบ 298 เช่น ขายแล้วของไม่หาย จึงถอนเงินที่ได้) ส่งหลังสมุดเล่มนี้ลงไฟล์สำเร็จแล้วเท่านั้น ไฟล์สมุดเงินถูกใช้อยู่ก็ลองใหม่รอบหน้า
  // ช่องสุดท้ายของแต่ละเรื่อง = สมุดเล่มที่ต้องแก้ (รอบ 314 realm: แต้มจากของที่ไม่มีที่มา) ไม่บอก = สมุดเงิน
  hand() { for (const nm of ['money', 'realm']) { const L = this.cross.filter(a => (a[8] || 'money') === nm); if (L.length) this.handTo(this.srv.S[nm], L); } }
  handTo(M, L) {
    const gone = () => { this.cross = this.cross.filter(a => !L.includes(a)); }; if (!M || M === this || !M.on) return gone(); let tx = 0;
    try { M.db.exec('BEGIN IMMEDIATE'); tx = 1; for (const [u, key, d, t, w, b, ep, first] of L) { const y = w ? M.prf.sure(u, b, w, key.split(':').pop(), t, first) : ''; if (y) M.prf.hold(u, ep, b, w, key, d, y, t); else M.fx.owe(u, key, d, t); } M.db.exec('COMMIT'); gone(); } catch (e) { if (tx) try { M.db.exec('ROLLBACK'); } catch (x) { } M.fx.reload(); M.prf.reload(); if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 160); gone(); } }
  }
  tick() { const t0 = performance.now(); if (this.cross.length) this.hand(); if (this.fq && this.fq.length) { const L = this.fq; this.fq = null; for (const a of L) this.fixPut(a); } if (this.gq && this.gq.length) { const L = this.gq; this.gq = null; for (const a of L) this.gift(...a); } for (let i = 0; i < 200 && this.Q.length && performance.now() - t0 < this.o.budget; i++) { const one = this.solo > 0; if (one) this.solo--; const r = this.work(this.o.budget, one ? 1 : 0); if (r === -2 || (r < 0 && !one && !(this.solo > 0))) break; } if (this.on) { this.prf.tick(this.o.now()); this.fx.tick(this.o.now()); } }
  mark(m, k, v) { m.set(k, (m.get(k) || 0) + (v || 1)); }
  get(uid) { let s = this.st.get(uid); if (s) return s; const r = this.q.bal.get(uid); s = r ? { ep: r.ep, n: r.n, op: JSON.parse(r.op), b: JSON.parse(r.b), agg: JSON.parse(r.agg), aggT: r.aggT, st: r.st, h: r.h, first: r.first } : null; if (s) this.unpack(s); if (this.st.size > 2000) this.st.clear(); if (s) this.st.set(uid, s); return s; }
  row(uid, S, ep, n, w, d, c, r, now) { const ds = this.K.str(d); S.h = rowHash(S.h, now, uid, ep, n, w, ds, c, r); this.rw = (this.rw || 0) + 1; this.q.add.run(now, uid, ep, n, w, ds, c, r, S.h); }
  fold(uid, S, now) { for (const k of Object.keys(S.agg)) { const a = S.agg[k]; this.row(uid, S, S.ep, 0, k, a.d, a.c, a.r || '', now); } S.agg = {}; S.aggT = 0; }
  blocks(s) { return s.split('~').slice(0, 4).map(x => this.parse(x)); }
  // หนึ่งเซฟ: ก้อนของรอบก่อนหน้ามาก่อน (เก่าสุดอยู่ท้าย) แล้วก้อนปัจจุบัน
  take(uid, s, st, m) {
    const now = this.o.now(), P = this.blocks(s); if (!P[0]) { this.mark(m, 'form'); return; } let S = this.get(uid); const x = { st: Number.isFinite(st) ? st : S ? S.st : NaN, gm: this.isGm(uid) };
    for (let i = P.length - 1; i >= 0; i--) if (P[i]) S = this.block(uid, S, P[i], x, m, now, i > 0);
    if (!S) return; this.last(uid, S, P[0], m, now); if (S.agg && S.aggT && now - S.aggT > this.o.foldMs) this.fold(uid, S, now);
    if (Number.isFinite(x.st)) S.st = x.st; this.keep(uid, S, now);
  }
  // ยอดล่าสุดของรอบเปิดเกม รอบปัจจุบันอยู่ในหน่วยความจำแล้ว ไม่อ่านดิสก์ซ้ำ o คือของจริงในหน่วยความจำ ห้ามแก้ ให้คัดลอกก่อน
  epOf(uid, S, ep) { if (S && S.ep === ep) return { n: S.n, o: S.b }; const r = this.q.ep.get(uid, ep); return r ? { n: r.n, o: JSON.parse(r.b) } : null; }
  keep(uid, S, now) { this.q.setBal.run(uid, S.ep, S.n, JSON.stringify(this.pack(S)), S.jbOf === S.b ? S.jb : JSON.stringify(S.b), JSON.stringify(S.agg), S.aggT, S.st, S.h, S.first, now); this.st.set(uid, S); }
  block(uid, S, B, x, m, now, past) {
    const K = this.K, seen = this.epOf(uid, S, B.ep); let last = seen ? seen.n : 0; if (seen && B.n <= last) return S; // รับแล้ว หรือเซฟเก่ามาทีหลัง
    if (!S && !past) { const e = B.L[0], from = e ? e.n - (e.w.startsWith('zc') ? Math.max(1, +e.w.split(',')[1] || 1) : 1) : B.n; if (from > 0) { const u = K.zero(); for (const z of B.L) K.add(u, z.d); B.op = K.diff(B.b, u); last = from; } } // เพิ่งเห็นบัญชีนี้ครั้งแรกตอนเขาเล่นอยู่แล้ว (สมุดเพิ่งเปิดบนเซิร์ฟเวอร์ รายการต้นรอบเซิร์ฟเวอร์รับไปตั้งแต่ก่อนมีสมุด เกมจึงไม่ส่งซ้ำ) เริ่มยอดตั้งต้นจากตรงนี้ ไม่ใช่รายการหาย (B284-07 เครื่องจริงนับผิด 8 คนตอนเปิดครั้งแรก)
    if (!S) { if (past) return S; S = { ep: B.ep, n: 0, op: B.op, b: K.copy(B.op), agg: {}, aggT: 0, st: 0, h: '', first: now }; this.mark(m, 'uid'); this.row(uid, S, B.ep, 0, 'open', B.op, 1, '', now); }
    if (past && !seen && S.ep !== B.ep && !K.some(K.diff(B.op, S.b))) past = false; /* รอบเปิดเกมที่ไม่มีเซฟไหนมาถึงเซิร์ฟเวอร์เลย (เน็ตหลุดทั้งรอบ) มาถึงพร้อมรอบถัดไป ยอดตั้งต้นต่อจากยอดล่าสุดพอดี เดินบัญชีต่อได้ ไม่ใช่ยอดตั้งต้นไม่ตรง (B286-01) */ const cur = S.ep === B.ep; let base = seen ? seen.o : B.op; if (past && !cur) { this.mark(m, 'late'); this.lateT.set(uid, now); /* รายการของรอบนั้นไม่ได้ลงสมุดทีละแถว สมุดค่าพลังต้องรู้ว่าช่วงนี้ไม่ครบ (รอบ 305) */ this.q.setEp.run(uid, B.ep, B.n, JSON.stringify(B.b), now); const C9 = this.kind === 'VEC' && this.srv && this.srv.S && this.srv.S.cap; if (C9) for (const e of B.L) if (/^[ms]v[io],/.test(e.w)) C9.see(uid, e.w, e.d, '', B.ep, e.n); /* รอบ 383: ใบเงินในรอบเก่าที่มาช้า เงินหักไปแล้วจริง ต้องได้ของหรือเงินคืน */ return S; } // รอบเก่าที่ไม่ใช่รอบล่าสุดแล้ว ยอดของมันอยู่ในยอดตั้งต้นของรอบถัดมาแล้ว
    if (seen && !past && !cur) { this.fold(uid, S, now); this.row(uid, S, B.ep, 0, 'fork', K.diff(base, S.b), 1, 'fork', now); this.mark(m, 'fork'); if (!x.gm && this.opens) this.fx.owe(uid, 'fork:fork', K.diff(base, S.b), now); S.ep = B.ep; S.n = last; S.op = B.op; S.b = K.copy(base); } // สองเครื่องสลับกันเซฟ: เซฟกลับไปต่อจากสายของเครื่องก่อน จดส่วนต่างไว้ บัญชียังไล่ได้
    if (!seen && !past && !cur) { // เปิดเกมรอบใหม่: ยอดตั้งต้นต้องเท่ากับยอดล่าสุดที่เซิร์ฟเวอร์รู้
      this.fold(uid, S, now); const df = K.diff(B.op, S.b); if (K.some(df)) { const up = K.up(df), fx = this.fixOf(uid, now), okF = !!fx && fx.m === 'all' && K.alike(fx.w, B.op), ex = up && !okF && !x.gm ? this.blind(uid, S, B, df, now) : null; this.row(uid, S, B.ep, 0, 'open', df, 1, okF ? '' : ex ? 'old' : up ? 'open' : 'opn-', now); if (ex) { this.mark(m, 'opo'); if (K.some(ex)) { this.mark(m, 'bad'); this.fx.owe(uid, 'open:up', ex, now); } } else if (okF) { this.fixUse(uid, m); this.fx.clear(uid, now); } else { this.mark(m, 'bad'); this.mark(m, up ? 'open' : 'opn-'); if (!x.gm && this.opens && !(fx && fx.m === 'all')) this.fx.owe(uid, up ? 'open:up' : 'open:dn', df, now); } } S.ep = B.ep; S.n = 0; S.op = B.op; S.b = K.copy(B.op); this.mark(m, 'eps'); base = B.op;
    }
    const L = B.L.filter(e => e.n > last); let want = last; const t = K.copy(base);
    for (let q = 0; q < L.length; q++) {
      const e = L[q], k = e.w.split(',')[0]; let span = k === 'zc' ? Math.max(1, +e.w.split(',')[1] || 1) : 1; if (k === 'zc' && e.n - span < want) { span = e.n - want; const u = K.copy(t); for (const z of L.slice(q + 1)) K.add(u, z.d); e.d = K.diff(B.b, u); } // รายการที่ถูกรวมตอนเน็ตหลุดนานคร่อมส่วนที่รับไปแล้ว คิดเฉพาะส่วนที่เหลือย้อนจากยอดล่าสุด
      let r = this.judge(e, x, t); if (e.n !== want + span) { this.mark(m, 'gap'); if (e.n > want + span && !r) r = 'gap'; } want = e.n;
      if (!r && this.R[k] && this.R[k][2] && this.R[k][2].fx) { const fx = this.fixOf(uid, now); r = fx && fx.m === 'max' && fx.id === e.w.split(',')[1] && Object.keys(e.d).every(i => (t[i] || 0) + e.d[i] <= (fx.u[i] || 0) + 1e-3 + Math.abs(fx.u[i] || 0) * 1e-9 || !e.d[i]) ? this.fixUse(uid, m) : 'fix'; } else if (!r && this.R[k] && this.R[k][2] && this.R[k][2].sv) r = this.ackBy(e.w.split(',')[1]).ack(uid, e.w.split(',')[1], e.d, now); else if (!r) r = this.limit(uid, k, e, now, S); const D9 = this.srv && this.srv.S && this.srv.S.dice; if (D9 && (!r || k === 'puse' || k === 'forge' || k === 'ins')) r = D9.see(this, uid, k, e) || r; /* รอบ 342 ของตกต้องมีสิทธิ์จากผู้สุ่มของเซิร์ฟเวอร์ (dice.js) การจ่ายนับไว้เสมอแม้ติดเหตุอื่น */ const C9 = this.srv && this.srv.S && this.srv.S.cap; if (C9 && (k === 'mvo' || k === 'mvi' || k === 'svo' || k === 'svi') && this.kind === 'VEC') r = C9.see(uid, e.w, e.d, r, B.ep, e.n); else if ((k === 'mvi' || k === 'svi') && !r) r = 'src'; /* รอบ 383 ใบเงินของเมืองหลวง (cap.js) ไม่มีตัวออกใบ = ไม่มีใครรับเงินได้ */ if (this.kind === 'MAP' && this.R[k] && this.R[k][2] && this.R[k][2].mk) { const K9 = this.srv && this.srv.S && this.srv.S.market; try { r = K9 ? K9.led(uid, e.w, r, B.ep, e.n) : r || (k === 'mkg' ? 'src' : ''); } catch (x9) { if (K9) K9.oops(x9); r = r || (k === 'mkg' ? 'src' : ''); } } /* รอบ 407 ของเข้าออกตลาดประมูล (market.js) ไม่มีใบ = ไม่มีใครรับของได้ */ if (!r && this.R[k] && this.R[k][2] && this.R[k][2].un) this.fx.offset(uid, e.d); const ov = r && !x.gm ? this.over(e, r, t) : null; K.add(t, e.d); this.mark(m, 'n', 1); this.mark(m, 'c:' + (this.R[k] ? k : 'zz')); if (r) { this.mark(m, 'bad'); this.mark(m, 'r:' + (this.R[k] ? k : 'zz') + ':' + r); if (ov) this.bill(uid, S, B, e.w, (this.R[k] ? k : 'zz') + ':' + r, r, ov, now); } else if (!x.gm) this.prf.ok(uid, B.bld, e.w, now);
      const rule = this.R[k]; if (rule && rule[2] && rule[2].agg && !r && !past) { const a = S.agg[e.w] || (S.agg[e.w] = { c: 0, d: K.zero() }); a.c += e.c; K.add(a.d, e.d); if (!S.aggT) S.aggT = now; } else this.row(uid, S, B.ep, e.n, e.w, e.d, e.c, r, now);
    }
    if (B.n > want) this.mark(m, 'gap'); const off = K.diff(B.b, t); if (K.some(off)) { this.row(uid, S, B.ep, B.n, 'fixsum', off, 1, 'sum', now); this.mark(m, 'bad'); this.mark(m, 'sum'); if (!x.gm) this.fx.owe(uid, 'fixsum:sum', K.pos(off), now); } // ยอดไม่ลงตัว จดส่วนต่างแล้วตั้งยอดตามเซฟ บัญชีเดินต่อได้
    S.n = B.n; S.b = K.copy(B.b); S.jbOf = S.b; S.jb = JSON.stringify(S.b); this.q.setEp.run(uid, B.ep, B.n, S.jb, now); return S; // ข้อความเดียวใช้ทั้งสองตาราง
  }
  // ส่วนที่เกินของหนึ่งรายการ ถึงผู้แก้ยอดได้เมื่อสมุดหลักฐานบอกว่ากติกาของเรื่องนั้นตรงกับเกมจริง ไม่อย่างนั้นเข้าห้องรอ (รอบ 315 proof.js)
  bill(uid, S, B, w, key, r, ov, now) { if (!this.K.some(ov)) return; const y = this.prf.sure(uid, B.bld, w, r, now, S && S.first); if (y) this.prf.hold(uid, B.ep, B.bld, w, key, ov, y, now); else this.fx.owe(uid, key, ov, now); }
  /* รอบ 315 (B315-02) หน้าเกมรุ่นที่ยังไม่มีสมุดเล่มนี้ ค้างอยู่ที่หน้าเข้าสู่ระบบแล้วถูกใช้เข้าเกม (อัปเดตเองในสองนาที) ของที่ได้ช่วงนั้นอยู่ในเซฟแต่ไม่มีในสมุด ไม่ใช่ของเสก
     รู้ได้จากสมุดที่มีมาก่อน (pal) เห็นรอบเปิดเกมคั่นอยู่แต่เล่มนี้ไม่เห็น  ยกให้ไม่เกินที่บัญชีนี้ได้มาเองตามกติกาช่วงล่าสุด และไม่เกินเดือนละสองครั้ง  คืน null = ไม่ใช่กรณีนี้  คืนส่วนที่เกินจากที่ยกให้ */
  blind(uid, S, B, df, now) {
    const M = this.pal, K = this.K, at = e => parseInt(String(e).slice(0, 8), 36), a = at(S.ep), b = at(B.ep), td = Math.floor((now + TZ) / DAY); if (!M || M === this || !M.on || !(b > a)) return null;
    const mine = this.db.prepare('SELECT ep FROM eps WHERE uid=?').all(uid).map(r => at(r.ep)); let L; try { L = M.db.prepare('SELECT ep FROM eps WHERE uid=? ORDER BY t DESC LIMIT 12').all(uid); } catch (e) { return null; } if (!L.map(r => at(r.ep)).some(t => t > a + 3000 && t < b - 3000 && !mine.some(y => Math.abs(y - t) < 3000))) return null;
    const q = this.q.limK.get(uid, 'blind'), n = q && td - q.d < 30 ? q.c : 0; if (n >= 2) return null; this.q.setLim.run(uid, 'blind', td, n + 1); const had = K.zero(); for (const r of this.db.prepare("SELECT d FROM led WHERE uid=? AND r='' AND w<>'open' ORDER BY id DESC LIMIT 3000").all(uid)) { const d = K.zero(); if (r.d) K.read(d, r.d); K.add(had, K.pos(d)); }
    return this.spare(df, had);
  }
  lastBad(r) { const x = this.q.lastR.get(r); return x ? x.t : 0; } // ครั้งล่าสุดที่มีใครถูกนับว่าผิดด้วยเหตุนี้ (judge.js ripe)
  spare(df, had) { return df.map((v, i) => Math.max(0, v - (had[i] || 0))); }
  // เกินเพดาน max: จดสัดส่วนที่ยังอยู่ในเพดานไว้ที่ e.lim ผู้แก้ยอดจึงหักเฉพาะส่วนที่เกิน (รอบ 298)  c ยอดรวมหลังรายการนี้  q ของรายการนี้
  full(e, c, max, q, r) { if (!(c > max + 1e-6)) return ''; e.lim = Math.max(0, 1 - (c - max) / q); return r; }
  // จำนวนครั้งต่อวันตามวันที่ที่อ้าง (day คู่กับ max) ครั้งเดียวต่อบัญชี (once) มากสุดตลอดชีพ (max ไม่มี day) เงินคืนที่ต้องมีรายการจ่ายมาก่อน (back) รายการที่ต้องตามหลังอีกรายการ (pre)
  // เพดานที่คนเล่นไม่หยุดทั้งวันทำได้ (รอบ 298): cap ต่อวันตามนาฬิกาเซิร์ฟเวอร์ นับเป็นครั้งหรือน้ำหนัก (wt) แยกเรื่องด้วย ck  acc สะสมได้ไม่เกินเวลาที่ผ่านไป [ตั้งต้น, ต่อวัน]  mob อสูรที่ล้มต่อครึ่งชั่วโมง
  limit(uid, k, e, now, S) {
    const r = this.R[k], o = r && r[2]; if (!o) return ''; const p = e.w.split(',').slice(1), td = Math.floor((now + TZ) / DAY), val = (x, ...a) => (typeof x === 'function' ? x(...a) : x); if (o.gift) return this.giftOk(uid, p[0], e.d); let no = '', d = 0; if (o.tw) { const T = this.srv && this.srv.S && this.srv.S.tower; if (T) no = T.gave(uid, o.tw, p); } /* รอบ 404 รางวัลหอทดสอบต้องตรงกับชั้นที่เซิร์ฟเวอร์เห็นว่าผ่านจริง */
    const cnt = (key, day, q) => { const c = (this.q.lim.get(uid, key, day) || { c: 0 }).c + q; if (q) this.q.setLim.run(uid, key, day, c); return c; }, q = o.wt ? Math.max(0, +o.wt(p, e.c, e.d) || 0) : e.c;
    if (o.cap !== undefined) { const m = val(o.cap, p, c => cnt('cap.' + c, td, 0) + cnt('cap.' + c, td - 1, 0)); if (m !== Infinity) no = this.full(e, cnt('cap.' + k + (o.ck ? '.' + o.ck(p) : ''), td, q), m, q, 'lim'); }
    if (o.acc && !no) no = this.full(e, cnt('acc.' + k, 0, q), o.acc[0] + o.acc[1] * Math.max(0, now - ((S && S.first) || now)) / DAY, q, 'lim'); if (o.mob && !no) no = this.mobs(uid, k, e, o.mob(p), now, p[0], S);
    if (o.back && !no) no = this.backOk(uid, o, p, e, now); if (o.pre && !no) no = this.preOk(uid, k, o.pre, now); if (o.once === undefined && o.max === undefined) return no; const max = o.max === undefined ? 1 : val(o.max, p); if (max === Infinity) return no;
    if (o.day !== undefined) { const v = p[o.day]; d = dayNo(v); if (Number.isFinite(d)) { if (Math.abs(d - td) > 1) return 'day'; } else { d = Math.floor(Number(v)); if (!(d > 0 && d < 1e9)) return 'par'; /* B408-13 วันที่ส่งมาเป็นตัวเลขก็ต้องเป็นวันนี้ เลขวันหรือปีเดือนวัน เดิมรับเลขอะไรก็ได้ */ const y = /^(\d{4})(\d\d)(\d\d)$/.exec(v), z = y ? Math.floor(Date.UTC(+y[1], +y[2] - 1, +y[3]) / DAY) : d; if (Math.abs(z - td) > 1) return no || 'day'; } }
    const n = o.add !== undefined ? Number(p[o.add]) || 1 : 1, c = cnt(k + (o.key === undefined ? '' : '.' + (typeof o.key === 'function' ? o.key(p) : p[o.key])), d, n); return no || this.full(e, c, max, n, o.once ? 'once' : 'lim');
  }
  // อสูรที่ล้มได้ในครึ่งชั่วโมง (เท่าเวลาเกิดใหม่ของบอส)  a = [รายการต่ออสูรหนึ่งตัว, ชื่อที่แยกนับ, เพดาน] มาจาก rules/limit-lib.js  นับในหน่วยความจำ ล่าถี่แค่ไหนก็ไม่เขียนดิสก์เพิ่ม เริ่มบริการใหม่นับใหม่
  // รอบ 321: ยังไม่เกินเพดานจำนวน ถามผู้ตัดสินการล้มอสูรตามกำลังจริงต่อ (mobpow.js) ว่าบัญชีขั้นนี้ล้มอสูรตัวนี้ (mk) จำนวนนี้ได้ทันเวลาจริงไหม ไม่มีตัวนั้นหรือมันปิดอยู่ = เหมือนเดิมทุกอย่าง
  mobs(uid, k, e, a, now, mk, S) {
    const w = Math.floor(now / 1800000), q = e.c / a[0], key = k + '.' + a[1]; let u = this.mobW.get(uid); if (!u || u.w !== w) { if (this.mobW.size > 3000) this.mobW.clear(); this.mobW.set(uid, u = { w, c: {} }); } u.c[key] = (u.c[key] || 0) + q; const r = this.full(e, u.c[key], a[2], q, 'rate'), P = r ? null : this.srv && this.srv.S && this.srv.S.mobpow; return P ? P.see(this, uid, mk, q, S, u, e) : r;
  }
  // รายการที่เกิดได้เฉพาะหลังจ่ายเงินอีกรายการ (รอบ 298) a = [ข้อความที่รายการนั้นขึ้นต้น, ภายในกี่วินาที] จ่ายหนึ่งครั้งใช้ได้หนึ่งครั้ง เจอช่วงที่สมุดไม่ครบก่อน = ตัดสินไม่ได้ (half)
  preOk(uid, k, a, now) { let n = 1; for (const x of this.q.last.iterate(uid)) { if (now - x.t > a[1] * 1000) break; if (x.w.startsWith(a[0])) { if (--n <= 0) return ''; } else if (x.w.split(',')[0] === k) n++; else if (x.w === 'open' || /^(cut|gap|open|opn-|fork|sum)$/.test(x.r)) return 'half'; } return 'src'; }
  // เงินที่คืนต้องมีรายการจ่ายมาก่อน อ่านย้อนจากสมุดเฉพาะตอนมีรายการคืน (เกิดน้อยมาก)  back: 1 = ยกเลิกการจ่ายที่อยู่ก่อนหน้าพอดี (payBack ในเกมคืนทันทีในจังหวะเดียวกัน)  back: รหัส = ไม่เกินที่จ่ายด้วยรหัสนั้น หักที่คืนไปแล้ว
  // in: คืนได้ภายในกี่วินาทีหลังจ่าย  same: ต้องอยู่ในรอบเปิดเกมเดียวกัน (รอบ 296)  เจอช่วงที่รายการในสมุดไม่ครบก่อนพบ = ตัดสินไม่ได้ (half) จดไว้ ไม่แก้ยอด
  backOk(uid, o, p, e, now) {
    const V = this.K.worth, want = V(e.d), got = want.map(() => 0), one = o.back === 1, code = one ? p[0] : o.back, me = e.w.split(',')[0]; if (!code || code === me) return 'par';
    for (const x of this.q.last.iterate(uid)) { if (o.in && now - x.t > o.in * 1000) break; const c = x.w.split(',')[0], z = this.K.zero(); if (c === code || (!one && c === me)) { if (x.d) this.K.read(z, x.d); V(z).forEach((v, i) => { got[i] -= v; }); if (want.every((v, i) => !(v > 0) || v <= got[i] + 1e-6 + v * 1e-9)) return ''; if (one) return 'src'; continue; } if (one ? c === 'zc' : c === 'open' || /^(cut|gap|open|opn-|fork|sum)$/.test(x.r)) return o.same && c === 'open' ? 'src' : 'half'; if (one) return 'src'; } return 'src';
  }
  isGm(uid) { if (this.owner === undefined) { try { this.owner = require('../deploy/fb-announce.js').ownerUid(this.srv.o.rulesFile); } catch (e) { this.owner = null; } } if (uid === this.owner) return true; try { return this.srv.store.leaf(['admins', uid]) !== null; } catch (e) { return false; } }
  // ---------- ตามเก็บจากเซฟบนดิสก์ ----------
  // ทีละไม่กี่บัญชี ไม่บังทางของเกม: เซฟที่รับแล้วแต่ยังไม่ลงบัญชี (เซิร์ฟเวอร์ล้มคั่นกลาง คิวล้น หรือไฟล์บัญชีเพิ่งเริ่มใหม่) ถูกเก็บครบ เดินครบทุกบัญชีแล้วเริ่มรอบใหม่ทุกวัน
  sweep() {
    const c = this.scan, now = this.o.now(), st = this.srv.store; if (!this.on || !st.q) return; if (c.done && now - c.done < DAY) return; if (c.done) { c.k = ''; c.done = 0; }
    c.at = now; const t0 = performance.now(); if (!this.sq || this.sqDb !== st.q.db) { this.sq = st.q.db.prepare("SELECT k FROM kv WHERE k>? AND k<'saves0' AND k LIKE '%/js' ORDER BY k LIMIT 20"); this.sqDb = st.q.db; }
    const L = this.sq.all(c.k || 'saves/'); if (!L.length) { c.done = now; c.k = ''; this.o.log(this.nm + 'ไล่เซฟครบแล้ว', c.n, 'บัญชี'); this.q.oldEp.run(now - 40 * DAY); this.q.oldGf.run(now - 60 * DAY); this.q.oldLim.run(Math.floor((now + TZ) / DAY) - 40); return; }
    for (const r of L) { c.k = r.k; const u = r.k.split('/')[1]; if (isBot(u)) continue; c.n++; const js = st.q.leafQ(['saves', u, 'js']); if (typeof js === 'string') { if (this.idp === 'mon' && this.srv.S.truth) this.srv.S.truth.ask(u); const s = this.cut(js, u); if (s) { const P = this.head(s), e = P && this.q.ep.get(u, P.ep); if (P && (!e || P.n > e.n)) { c.late++; this.Q.push([u, s, st.leaf(['saves', u, 'st']), now]); } } } if (performance.now() - t0 > 8) break; }
  }
  start() { const E = this.srv.engine, ow = E.onWrite; E.onWrite = (ops, a) => { if (ow) ow(ops, a); try { this.onWrite(ops); } catch (e) { this.err++; } }; this.arm(); const s = setInterval(() => { if (this.o.now() - this.t0 < this.o.scanWait) return; try { this.sweep(); } catch (e) { this.err++; } }, this.o.scanMs); s.unref(); this.siv = s; this.ck(); }
  arm() { clearInterval(this.iv); this.beat = this.o.now(); this.iv = setInterval(() => { this.beat = this.o.now(); try { this.tick(); } catch (e) { this.err++; } }, this.o.every); this.iv.unref(); }
  stop() { this.unck(); clearInterval(this.iv); clearInterval(this.siv); try { this.tick(); } catch (e) { } this.on = 0; try { this.db.close(); } catch (e) { } }
  // ---------- ตรวจสมุดย้อนหลัง ----------
  // ไล่บัญชีหนึ่งคนทั้งเล่ม: ลายนิ้วมือต่อกันทุกแถว และยอดตั้งต้นบวกทุกแถวเท่ายอดล่าสุด คืนข้อความเมื่อไม่ตรง (ส่วนที่ขาดก่อนแถว mend ล่าสุด คือที่ซ่อมไปแล้ว)
  sumOf(uid, agg) { const s = this.walk(this.blank(), this.q.rows.iterate(uid, 0)); return { t: this.total(s, agg), h: s.h, cut: s.cut }; }
  audit(uid) { const B = this.q.bal.get(uid); return B ? this.verdict(this.walk(this.blank(), this.q.rows.iterate(uid, 0)), B) : ''; }
  sample(n) { for (let i = 0; i < n; i++) { let r = this.q.nextBal.get(this.sampleK); if (!r) { this.sampleK = ''; r = this.q.nextBal.get(''); } if (!r) return ''; this.sampleK = r.uid; if (this.stuck.has(r.uid) || this.Q.some(j => j[0] === r.uid)) continue; const m = this.audit(r.uid); if (m) { this.sick = r.uid; return m; } } return ''; }
  // สมุดแก้ไม่ได้ จึงซ่อมด้วยการเพิ่มแถวเท่านั้น ยอดเก็บไว้ 3 ที่ (ยอดล่าสุด ยอดของรอบเปิดเกม ผลรวมของสมุด) สองที่ที่ตรงกันคือค่าที่ถูก ไม่ตรงกันเลยใช้ยอดในเซฟของผู้เล่นบนดิสก์
  mend(uid) {
    this.mendN.set(uid, (this.mendN.get(uid) || 0) + 1); this.st.delete(uid); const S = this.get(uid); if (!S) return; const now = this.o.now(), L = this.sumOf(uid, S.agg), E = this.q.ep.get(uid, S.ep), eb = E ? JSON.parse(E.b) : null, alike = this.K.alike; let b = S.b;
    if (eb && (alike(eb, L.t) || alike(eb, S.b))) b = eb; else if (!alike(L.t, S.b)) { let sv = null; try { const c = this.cut(this.srv.store.leaf(['saves', uid, 'js']) || ''); sv = c && this.blocks(c)[0]; } catch (e) { } b = sv && sv.ep === S.ep && sv.n === S.n ? sv.b : eb || S.b; }
    this.db.exec('BEGIN IMMEDIATE');
    try {
      S.h = L.h; S.b = this.K.copy(b); this.fold(uid, S, now); this.row(uid, S, S.ep, S.n, 'mend', alike(b, L.t) ? this.K.zero() : this.K.diff(b, L.t), 1, 'mend', now);
      this.q.setEp.run(uid, S.ep, S.n, JSON.stringify(b), now); this.keep(uid, S, now); this.q.cnt.run('mend', 1); this.db.exec('COMMIT'); this.by.set('mend', (this.by.get('mend') || 0) + 1);
    } catch (e) { this.db.exec('ROLLBACK'); this.st.delete(uid); throw e; }
  }
  // ลองกติกาตัวจริงด้วยรายการที่รู้คำตอบ
  ruleTest() { const R = this.R, T = this.T; if (!R || !T || !T.I || Object.keys(T.I).length < 500 || Object.keys(R).length < 100) return 'กติกาหรือตารางไม่ครบ'; const z = [0, 0, 0, 0, 0, 0, 0], v = (w, d, r) => judge(R, { n: 1, w, d: Object.assign(z.slice(), d), c: 1 }, { st: 50, gm: false }) === r; return v('cuse', { 0: -200, 1: 100 }, '') && v('cuse', { 0: -199, 1: 100 }, 'amt') && v('heal,10', { 1: -2500 }, '') && v('heal,10', { 2: -1, 1: 7500 }, '') && v('chkin,51,2026-12-24', { 1: 5400 }, 'step') && v('zz', { 0: 5 }, 'ext') && v('nope', { 0: 5 }, 'unk') ? '' : 'คิดเลขผิด'; }
  guards(G) {
    const N = this.nm, I = this.idp, now = this.o.now, off = () => { this.on = 0; }, on = () => { this.reopen(); this.on = 1; this.arm(); };
    G.reg({ id: I + '_db', sys: N, n: 'ไฟล์สมุดบัญชีเปิดอยู่ อ่านและเขียนได้', off, on, chk: () => { try { this.db.exec('BEGIN IMMEDIATE'); this.q.cnt.run('probe', 1); this.db.exec('COMMIT'); return this.torn ? 'ไฟล์เสีย ' + this.torn : ''; } catch (e) { try { this.db.exec('ROLLBACK'); } catch (x) { } if (torn(e)) this.torn = String(e.message).slice(0, 80); return 'เขียนไม่ได้ ' + String(e && e.message || e).slice(0, 80); } }, fix: () => this.reopen() });
    G.reg({ id: I + '_fix', sys: N, n: 'ผู้แก้ยอดเดินอยู่ ของค้างครบและไม่เสีย', chk: () => this.fx.check(), fix: () => this.fx.heal(), off: () => { this.fx.mode = 0; }, on: () => this.fx.heal() });
    G.reg({ id: I + '_prf', sys: N, n: 'สมุดหลักฐานและห้องรอครบ ไม่เสีย และยังเดินอยู่ (เสียเมื่อไรเรื่องที่ใช้ตารางไม่ถูกแก้ยอด)', chk: () => this.prf.check(), fix: () => this.prf.heal(), off: () => { this.prf.sick = 1; }, on: () => this.prf.heal() });
    if (this.o.file) G.reg({ id: I + '_ck', sys: N, n: 'เธรดแยก (ย้ายไฟล์พัก ตรวจไฟล์ ไล่ยอด) ยังเดินอยู่ ไฟล์พักไม่บวม', off, on, chk: () => (now() - this.ckT > 4 * this.o.ckMs + 10000 ? 'ตัวย้ายไฟล์พักหยุดเดิน' : now() - this.auT > 300 * this.o.auMs + 600000 ? 'ตัวไล่ยอดหยุดเดิน' : this.wal() > this.o.walMax ? 'ไฟล์พัก ' + Math.round(this.wal() / 1048576) + ' เมกะไบต์' : ''), fix: () => { if (this.wal() > this.o.walMax) this.db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); this.ck(); } });
    G.reg({ id: I + '_lock', sys: N, n: 'ตัวห้ามแก้ห้ามลบอยู่ครบ', off, on, chk: () => { try { return this.q.trig.get().n === 2 ? '' : 'ตัวห้ามแก้หรือห้ามลบหาย'; } catch (e) { return 'อ่านไม่ได้'; } }, fix: () => { for (const k of Object.keys(TRIG)) if (!this.db.prepare("SELECT 1 FROM sqlite_master WHERE type='trigger' AND name=?").get(k)) this.db.exec(TRIG[k]); } });
    G.reg({ id: I + '_beat', sys: N, n: 'ตัวลงบัญชียังเดินอยู่และคิวไม่ค้าง', off, on, chk: () => (now() - this.beat > 4 * this.o.every + 5000 ? 'ตัวลงบัญชีหยุดเดิน' : this.Q.length && now() - this.Q[0][3] > 30000 ? 'คิวค้างเกิน 30 วินาที' : ''), fix: () => { this.arm(); for (let i = 0; i < 40 && this.Q.length; i++) this.tick(); } });
    G.reg({ id: I + '_rule', sys: N, n: 'กติกาและตารางราคาครบและคิดเลขถูก', off, on, chk: () => this.ruleTest(), fix: () => Object.assign(this, this.load()) });
    G.reg({ id: I + '_sum', sys: N, n: 'ยอดล่าสุดเท่าผลรวมของสมุด และลายนิ้วมือต่อกัน (เธรดแยกไล่ทีละคน)', off, on, chk: () => { if (this.sick) { const m = this.audit(this.sick); if (m && !((this.mendN.get(this.sick) || 0) >= 3)) return m; if (m) this.stuck.add(this.sick); this.sick = ''; } return this.o.file ? '' : this.sample(2); }, fix: () => { if (this.sick) this.mend(this.sick); } });
    G.reg({ id: I + '_scan', sys: N, n: 'ไล่เซฟบนดิสก์ครบทุกวัน ไม่มีเซฟที่ตกบัญชี', off, on, chk: () => { if (!this.srv.store.q) return ''; if (this.lost) return 'คิวล้น ' + this.lost + ' ครั้ง'; const c = this.scan, n = now(); return n - this.t0 > this.o.scanWait + 120000 && !c.done && n - c.at > 60000 ? 'ตัวไล่เซฟหยุดเดิน' : ''; }, fix: () => { this.lost = 0; this.scan.k = ''; this.scan.done = 0; this.scan.at = now(); this.t0 = Math.min(this.t0, now() - this.o.scanWait); clearInterval(this.siv); this.siv = setInterval(() => { try { this.sweep(); } catch (e) { this.err++; } }, this.o.scanMs); this.siv.unref(); } });
  }
  warn() { const W = [], z = this.mb(); if (this.err > 20) W.push(this.nm + 'ผิดพลาด ' + this.err + ' ครั้ง'); if (this.stuck.size) W.push(this.nm + 'ซ่อมไม่หาย ' + this.stuck.size + ' บัญชี'); if (z > this.o.bigMb) W.push(this.nm + 'ใหญ่ ' + Math.round(z) + ' เมกะไบต์ ถึงเวลาตัดเล่ม'); return W.concat(this.fx.warn(), this.prf.warn()); }
  status() { const g = k => this.by.get(k) || 0, B = [...this.by].filter(x => x[0].startsWith('r:')).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => [x[0].slice(2), x[1]]), T = [...this.by].filter(x => x[0].startsWith('c:')).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => [x[0].slice(2), x[1]]); return { on: this.on, uid: g('uid'), n: g('n'), bad: g('bad'), sum: g('sum'), open: g('open'), opnL: g('opn-'), opo: g('opo'), fork: g('fork'), late: g('late'), gap: g('gap'), form: g('form'), mend: g('mend'), fixed: g('fixed'), stk: this.stuck.size, old: this.old || 0, mb: this.mb(), aud: this.auN || 0, broke: this.broke || 0, held: this.held || 0, by: B, q: this.Q.length, lag: this.lag, ms: Math.round(this.ms), max: +(this.maxMs || 0).toFixed(1), done: this.done, scan: [this.scan.n, this.scan.done ? 1 : 0, this.scan.late], err: this.err, drop: this.bad, rw: this.rw || 0, top: T, fx: this.fx.status(), prf: this.prf.status() }; } // top เหตุที่เกิดบ่อยสุด 8 เหตุ ไว้ดูว่าสมุดโตเพราะอะไร rw จำนวนแถวที่เขียนตั้งแต่เปิดบริการ
}
function start(srv, o) { const m = new Money(srv, o); srv.S.money = m; m.start(); return m; }
module.exports = { Money, start, parse, judge, cut, cutK, loadRules, TRIG };
