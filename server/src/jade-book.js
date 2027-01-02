'use strict';
// สมุดของใช้ร้านหยก (รอบ 314 กฎสูงสุดข้อสอง กฎเหล็กข้อ 21 23 27) เซิร์ฟเวอร์เป็นคนบอกว่าแต่ละบัญชีควรมีของใช้ร้านหยก (CON ใน rules/item-tables.json) ชนิดละกี่ชิ้น เกมมีไม่เท่านั้นเมื่อไร สั่งให้เกมแก้ให้เท่า
//   จำนวนที่ควรมี = ของที่มีใบที่มา ลบของที่ใช้ไป   ใบที่มาหนึ่งใบนับได้ครั้งเดียวตลอดชีพ ส่งซ้ำ เซฟย้อน หรือสลับเครื่อง จึงได้เท่าเดิมเสมอ
//     b ใบซื้อบนเซิร์ฟเวอร์ (premlog)   g ใบของขวัญ (gift giftall)   f กล่องของขวัญของเทศกาลที่ดวงออกของร้านหยก   d หีบประจำวันของโลกใบเล็ก   k ราชันโลกใบเล็กที่ล้มในวันนั้น
//     m ใบรับของจากตลาดประมูล (market.js รอบ 407) ของที่ลงขายหักเหมือนใช้ไป
//     กล่องของร้าน (bx) เปิดได้เมื่อมีกล่องที่ควรมีอยู่จริง   a ผู้ดูแลกู้เซฟให้ ยกจำนวนที่ควรมีขึ้นเท่าเซฟที่กู้   ของที่ให้ด้วยเหตุใหม่ต้องเพิ่มใน one() ไม่อย่างนั้นเซิร์ฟเวอร์ไม่นับว่ามีที่มา (server/test/t_jadebook314.js ข้อ ก1 ไล่กติกาทุกเหตุให้)
//   ของที่ใช้ไปหักจากจำนวนที่ควรมีไม่ต่ำกว่าศูนย์ ไม่จดเป็นหนี้: ซื้อใหม่เมื่อไรได้ของครบเสมอ (กฎเหล็กข้อ 34)   ของหายเพราะตัวกันของเกมหรือกระเป๋าเสีย (SELF) ไม่นับว่าใช้ จึงคืนได้
//   ไม่ตรงเมื่อไร หาใบที่มาบนเซิร์ฟเวอร์ที่ยังไม่ได้นับก่อนเสมอ (find) ยังไม่ตรงจึงจดและส่งให้ผู้แก้ยอด (settle.js แบบคิดจากสภาพล่าสุด)
// ที่เก็บอยู่ในไฟล์เดียวกับสมุดของ ลงพร้อมกันในธุรกรรมเดียว: jdled ทุกครั้งที่จำนวนที่ควรมีเปลี่ยน (แก้ไม่ได้ ลบไม่ได้ ร้อยลายนิ้วต่อบัญชี หนึ่งใบหนึ่งแถว)   jd ยอดต่อบัญชี สร้างใหม่จาก jdled ได้ทุกเมื่อ
// โหมด 0 ปิด  1 คิดและจดอย่างเดียว  2 แก้จริง (TH_JBOOK)   ห้ามเขียนชื่อหรือรหัสผู้เล่นออกหน้าสถานะ ห้ามเขียนตัวเลขที่ใช้บนเครื่องจริงลงไฟล์นี้
const crypto = require('crypto'), { MAP, held } = require('./money-sum'), { Settle } = require('./settle'), { isBot } = require('./crowd');
const DAY = 86400000, TZ = 25200000, HOUR = 3600000, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), OBJ = v => !!v && typeof v === 'object' && !Array.isArray(v), J = JSON.stringify, EPS = 1e-6;
const TRIG = { jdled_noupd: "CREATE TRIGGER jdled_noupd BEFORE UPDATE ON jdled BEGIN SELECT RAISE(ABORT,'สมุดของใช้ร้านหยกแก้ไม่ได้'); END", jdled_nodel: "CREATE TRIGGER jdled_nodel BEFORE DELETE ON jdled BEGIN SELECT RAISE(ABORT,'สมุดของใช้ร้านหยกลบไม่ได้'); END" };
// SELF เหตุที่เกมหรือเซิร์ฟเวอร์ปรับจำนวนเอง ไม่ใช่การได้หรือการใช้   OURS แถวที่เซิร์ฟเวอร์เขียนเองในสมุดของ
const SELF = new Set(['pfix', 'fix', 'dupe', 'zz', 'srv', 'sfx', 'gm', 'mgm']), OURS = /^(open|fork|fixsum|mend|bag|xfin|xfbk|box|save\.|jade)/, ALL = '*';
const LOWN = 3; // คืนแล้วขาดอีกครบ 3 ครั้งในวันเดียว หยุดคืนแล้วแจ้ง (กฎเหล็กข้อ 27)
const dayOf = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY) : /^\d{4,6}$/.test(v || '') ? +v : NaN; };
const link = (h, t, uid, w, d, z) => crypto.createHash('sha1').update(h + '|' + t + '|' + uid + '|' + w + '|' + d + '|' + z).digest('hex').slice(0, 16), rd = s => { const t = {}; if (s) MAP.read(t, s); return t; };
class JadeBook {
  // M สมุดของ (items.js)  o โหมดและตัวเลขของผู้แก้ยอดเรื่องนี้  luck สูตรดวงของกล่องของขวัญ
  constructor(M, o, luck) { this.M = M; this.luck = luck; this.on = 1; this.st = new Map(); this.fq = new Map(); this.tq = []; this.odd = new Set(); this.err = 0; this.lastE = ''; this.ms = 0; this.boots = 0; this.sam = ''; this.sick = ''; this.step = NaN; this.fx = new Settle(M, Object.assign({ hold: 20000, low: 60000 /* ของขาดรอเพิ่มอีกหนึ่งนาที เพราะปกติเกมคืนให้เองก่อน */, real: ['jade:*'] }, o || {}, { many: 1e9, st: 1, ver: 2, keep: (u, d) => this.keep(u, d), done: (u, d, t, k) => this.done(u, d, t, k), back: (u, d, f, t) => this.back(u, d, f, t) }), 'j'); this.fx.nm = 'ของใช้ร้านหยก'; this.table(); }
  table() { this.L = this.M.X.CON.slice(); this.CON = new Set(this.L); this.RX = new RegExp('(?:^|/)(?:' + this.L.join('|') + ')[+-]'); }
  setup(db) {
    db.exec(`CREATE TABLE IF NOT EXISTS jd(uid TEXT PRIMARY KEY, j TEXT NOT NULL, t INTEGER NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS jdled(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, uid TEXT NOT NULL, w TEXT NOT NULL, d TEXT NOT NULL, z TEXT NOT NULL, h TEXT NOT NULL); CREATE UNIQUE INDEX IF NOT EXISTS jdled_w ON jdled(uid,w); CREATE INDEX IF NOT EXISTS jdled_uid ON jdled(uid,id);`);
    this.db = db; this.lock(); this.fx.setup(db); const P = s => db.prepare(s); this.q = { get: P('SELECT j FROM jd WHERE uid=?'), put: P('INSERT OR REPLACE INTO jd(uid,j,t) VALUES(?,?,?)'), add: P('INSERT INTO jdled(t,uid,w,d,z,h) VALUES(?,?,?,?,?,?)'), one: P('SELECT z FROM jdled WHERE uid=? AND w=?'), rows: P('SELECT t,w,d,z,h FROM jdled WHERE uid=? ORDER BY id'), tix: P("SELECT uid,w,z FROM jdled WHERE uid IN (?,?) AND w>='p.' AND w<'p/'"), next: P('SELECT uid FROM jd WHERE uid>? ORDER BY uid LIMIT 1'), open: P(`SELECT uid FROM jd WHERE j LIKE '%"o":"[%'`), num: P('SELECT n FROM cnt WHERE k=?'), acc: P("SELECT COUNT(*) AS n FROM jd WHERE uid<>'*'"), cmds: P("SELECT COUNT(*) AS n FROM jfix WHERE uid=? AND t>? AND w='jade:over' AND st IN ('ok','part')"), led: P('SELECT t,ep,n,w,d,c FROM led WHERE uid=? ORDER BY id'), eps: P('SELECT ep,n FROM eps WHERE uid=?'), bals: P('SELECT uid FROM bal') };
    this.st.clear(); this.odd.clear(); for (const r of db.prepare('SELECT uid,j FROM jd').iterate()) if (r.j.includes('"o":"[{\\"')) this.odd.add(r.uid); if (!this.q.num.get('j:born')) this.boot();
  }
  lock() { let n = 0; for (const k of Object.keys(TRIG)) if (!this.db.prepare("SELECT 1 FROM sqlite_master WHERE type='trigger' AND name=?").get(k)) { this.db.exec(TRIG[k]); n++; } return n; }
  // ให้สวิตช์ตัดสินจริง (รอบ 315 judge.js ช่อง jad) เห็นเล่มนี้เป็นสมุดเล่มหนึ่ง
  get nm() { return 'ของใช้ร้านหยก'; } get by() { return this.M.by; } get prf() { return { tune() { } }; } lastBad(r) { return this.M.lastBad(r); }
  drop() { this.st.clear(); if (this.fx.q) this.fx.reload(); } // ลงสมุดล้มทั้งชุด ของในหน่วยความจำต้องกลับไปเท่าในไฟล์
  count(k, n) { this.M.q.cnt.run('j:' + k, n || 1); this.M.by.set('j:' + k, (this.M.by.get('j:' + k) || 0) + (n || 1)); }
  bug(e) { if (held(e)) return; this.err++; this.lastE = String(e && e.message || e).slice(0, 160); }
  // ทำเป็นธุรกรรมเดียว ไฟล์ถูกใช้อยู่หรือล้ม = ไม่ลงเลย คืน 0 ผู้เรียกทำใหม่รอบหน้า
  tx(fn) { let on = 0; try { this.db.exec('BEGIN IMMEDIATE'); on = 1; fn(); this.db.exec('COMMIT'); return 1; } catch (e) { if (on) try { this.db.exec('ROLLBACK'); } catch (x) { } this.drop(); this.bug(e); return 0; } }
  // ---------- ยอดของหนึ่งบัญชี ----------
  //   b จำนวนที่ควรมี   e เลขรายการล่าสุดของสมุดของที่อ่านแล้วต่อรอบเปิดเกม   h ลายนิ้วล่าสุดของ jdled   o ส่วนที่ไม่ตรงครั้งล่าสุดที่จดแล้ว [เกิน, ขาด]   v กระเป๋าจริงที่เห็นจากเซฟทั้งก้อนตอนสมุดในเซฟไม่ตรง (0 = ตรง)   k [วัน, จำนวนครั้งที่คืนของขาดในวันนั้น]   u 1 = ผู้ดูแลสั่งถอนคืนของที่เคยหัก ยังคืนไม่ครบ
  blank() { return { b: {}, e: {}, h: '', o: '', v: 0, k: [0, 0], u: 0 }; }
  good(s) { try { const X = JSON.parse(s), n = v => typeof v === 'number' && Number.isFinite(v) && v >= 0; if (OBJ(X) && OBJ(X.b) && Object.values(X.b).every(n) && OBJ(X.e) && Object.values(X.e).every(n) && typeof X.h === 'string' && typeof X.o === 'string' && (X.v === 0 || OBJ(X.v)) && Array.isArray(X.k) && X.k.length === 2 && X.k.every(n) && (X.u === 0 || X.u === 1)) return X; } catch (e) { } return null; }
  of(uid) { let X = this.st.get(uid); if (X) return X; const r = this.q.get.get(uid); X = r ? this.good(r.j) || this.build(uid) : this.blank(); if (this.st.size > 3000) this.st.clear(); this.st.set(uid, X); return X; }
  put(uid, X) { delete X.d; const E = Object.keys(X.e); if (E.length > 8) for (const k of E.slice(0, E.length - 8)) delete X.e[k]; this.q.put.run(uid, J(X), this.M.o.now()); this.st.set(uid, X); }
  fold(uid) { const b = {}; let h = '', cut = 0; for (const r of this.q.rows.iterate(uid)) { if (r.w.startsWith('mend.')) cut = 0; if (link(h, r.t, uid, r.w, r.d, r.z) !== r.h) cut = 1; h = r.h; if (r.d) MAP.read(b, r.d); } return { b, h, cut }; }
  build(uid) { const f = this.fold(uid); this.count('build'); return Object.assign(this.blank(), { b: f.b, h: f.h }); } // แถวยอดเสีย สร้างใหม่จากสมุด รายการที่เคยอ่านแล้วไม่นับซ้ำ เพราะหนึ่งใบมีได้แถวเดียว
  has(uid, w) { return !!this.q.one.get(uid, w); }
  // จำนวนที่ควรมีเปลี่ยน d ตามใบ w  คืน 0 เมื่อใบนี้เคยนับแล้ว
  add(uid, X, w, d, now, z) { if (this.has(uid, w)) return 0; const s = MAP.str(d), n = z ? String(z).slice(0, 1200) : '', h = link(X.h, now, uid, w, s, n); this.q.add.run(now, uid, w, s, n, h); X.h = h; MAP.add(X.b, d); X.d = 1; return 1; }
  mine(d) { const o = {}; for (const id in d) if (this.CON.has(id) && Number.isFinite(d[id]) && d[id]) o[id] = d[id]; return o; }
  bag(L) { const o = {}; if (Array.isArray(L)) for (const a of L) if (a && this.CON.has(a.id) && a.q > 0 && a.q < 1e300) o[a.id] = (o[a.id] || 0) + a.q; return o; }
  keep(uid, d) { const X = this.of(uid), o = {}; for (const id in d) o[id] = X.b[id] || 0; return o; } // ส่งไปกับคำสั่ง: เกมหักได้จนเหลือเท่านี้ และคืนได้จนครบเท่านี้
  // ---------- ใบที่มาที่เซิร์ฟเวอร์รู้เอง ----------
  read(f, ...p) { try { return this.M.srv.store[f](p); } catch (e) { return null; } }
  log(uid) { const v = this.read('get', 'premlog', uid); return OBJ(v) ? v : {}; }
  goods(i) { const s = this.M.X.SHI; return own(s, i) ? this.mine(s[i]) : {}; } inside(i) { const s = this.M.X.PKC; return own(s, i) ? this.mine(s[i]) : {}; }
  world(uid) { const L = this.log(uid), up = new Set(); let on = 0; for (const k of Object.keys(L)) if (k[0] === 's' && OBJ(L[k])) { if (L[k].i === 'pworld') on = 1; else if (/^pwu\d$/.test(L[k].i || '')) up.add(L[k].i); } return on ? 1 + up.size : 0; } // ระดับโลกใบเล็ก แบบเดียวกับ derive ใน topup-system.js
  // ใบของขวัญที่มีของใช้ร้านหยก จดไว้ตั้งแต่ตอนส่ง (p) เพราะใบของคนเดียวถูกลบจากเซิร์ฟเวอร์ทันทีที่รับ และสำเนาในสมุดของเก็บแค่ 60 วัน  who * = แจกทั้งเกม
  ticket(who, g, v) { const d = MAP.pos(this.mine(OBJ(v) && OBJ(v.it) ? v.it : {})); if (!MAP.some(d) || !/^[ai]_[-\w]{1,60}$/.test(g)) return; const X = this.of(who); if (this.add(who, X, 'p.' + g, {}, this.M.o.now(), MAP.str(d))) this.put(who, X); }
  gift(who, g, v) { this.tq.push([who, g, v]); if (this.tq.length > 400) this.tq.shift(); this.tix(); }
  tix() { if (!this.on || !this.tq.length) return; const L = this.tq; if (this.tx(() => { for (const a of L) this.ticket(...a); })) this.tq = []; }
  told(uid, g) { const r = this.q.one.get(g.startsWith('a_') ? ALL : uid, 'p.' + g); if (r) return rd(r.z); let v = null; try { const x = g.startsWith('i_') ? this.M.q.gf.get(uid, g.slice(2)) : null; v = x ? JSON.parse(x.v) : g.startsWith('a_') ? this.read('get', 'giftall', g.slice(2)) : null; } catch (e) { } return MAP.pos(this.mine(OBJ(v) && OBJ(v.it) ? v.it : {})); }
  // ใบบนเซิร์ฟเวอร์ที่ยังไม่ได้นับ และมีของที่เกินอยู่ L: ใบซื้อที่รายการส่งของไม่มาถึงสมุด หรือใบของขวัญที่เซฟบนเซิร์ฟเวอร์บอกว่ารับแล้ว  นับเท่าที่ต้องใช้ คืนจำนวนใบที่นับเพิ่ม
  find(uid, X, L, now) {
    let n = 0; const need = Object.assign({}, L), hit = C => Object.keys(C).some(id => need[id] > EPS), take = (w, C) => { if (!this.add(uid, X, w, C, now, 'find')) return; n++; for (const id in C) if (need[id]) need[id] -= C[id]; }, A = this.log(uid);
    for (const k of Object.keys(A)) { const x = A[k]; if (k[0] !== 's' || !OBJ(x)) continue; const C = this.goods(x.i); if (hit(C)) take('b.' + k, C); }
    const G = this.q.tix.all(uid, ALL).filter(r => hit(rd(r.z)) && !this.has(uid, 'g.' + r.w.slice(2))); if (!G.length) return n; let o = null; try { o = JSON.parse(this.read('leaf', 'saves', uid, 'js')); } catch (e) { } const sn = OBJ(o) && OBJ(o.giftSeen) ? o.giftSeen : {}; for (const r of G) { const g = r.w.slice(2), C = rd(r.z); if (hit(C) && own(sn, g) && sn[g]) take('g.' + g, C); } return n;
  }
  // วันที่ที่รายการอ้าง: ไม่เกินพรุ่งนี้ และไม่เก่ากว่าวันก่อนเซฟครั้งล่าสุดที่เซิร์ฟเวอร์ได้รับจากบัญชีนี้ (รายการท้ายรอบที่เพิ่งมาถึงตอนกลับเข้าเกม)
  day(uid, v, now) { const d = dayOf(v), td = Math.floor((now + TZ) / DAY); if (!(d <= td + 1)) return false; if (d >= td - 1) return true; const r = this.M.q.bal.get(uid); return !!r && d >= Math.floor((r.t + TZ) / DAY) - 1; }
  // ---------- อ่านรายการในสมุดของ ----------
  // หนึ่งรายการที่แตะของใช้ร้านหยก คืน '' หรือเหตุ: src ไม่มีที่มา  buy ไม่มีใบซื้อ  gift เกินใบของขวัญ  lim เกินจำนวนต่อวัน
  one(uid, X, e, ep, now) {
    const w = 'r.' + ep + '.' + e.n; if (this.has(uid, w)) return ''; const p = e.w.split(','), k = p.shift(), d = this.mine(e.d), M = this.M, right = () => M.judge(e, { st: NaN, gm: false }) === '';
    const use = () => { const u = {}; let r = ''; for (const id in d) if (d[id] < 0) { const q = Math.min(X.b[id] || 0, -d[id]); if (q < -d[id] - EPS) r = 'src'; if (q > 0) u[id] = -q; } this.add(uid, X, w, u, now, (r ? '!' : '') + e.w); return r; };
    if (SELF.has(k)) return ''; if (k === 'puse' || k === 'zc') { const r = use(); return k === 'puse' ? r : ''; } // zc รายการที่ถูกรวม ส่วนที่เพิ่มนับจากใบเท่านั้น
    if (k === 'pdlv') { const i = this.read('leaf', 'premlog', uid, p[0], 'i'); if (!/^s/.test(p[0] || '') || i === null || i !== p[1]) return 'buy'; const C = this.goods(i), raw = own(M.X.PKC, i) && !Object.keys(C).some(id => d[id]); this.add(uid, X, 'b.' + p[0], raw ? this.inside(i) : C, now, i); return ''; }
    if (k === 'pkop') { const b = 'bx' + String(p[0]).slice(2), C = this.inside(p[0]); if (!(X.b[b] >= 1)) this.find(uid, X, { [b]: 1 }, now); const yes = MAP.some(C) && d[b] === -1 && X.b[b] >= 1; this.add(uid, X, w, yes ? Object.assign({ [b]: -1 }, C) : {}, now, (yes ? '' : '!') + e.w); return yes ? '' : 'src'; }
    if (k === 'gift') { const left = MAP.pos(d); for (const g of String(p[0] || '').split('.')) { const C = this.told(uid, g); for (const id in C) if (left[id]) left[id] -= C[id]; if (MAP.some(C)) this.add(uid, X, 'g.' + g, C, now); } return Object.values(left).some(v => v > EPS) ? 'gift' : ''; }
    if (k === 'fsj') { if (!right() || !this.day(uid, p[1], now) || this.luck(M.T.FEST, uid, p[1], p[3], p[4]) !== p[2]) return 'src'; this.add(uid, X, 'f.' + p[1] + '.' + p[3], d, now, e.w); return ''; }
    if (k === 'pgift') { const v = this.world(uid); if (!right() || !v || (d.cfgsafe && v < 5) || (d.crev && v < 9) || !this.day(uid, p[1], now)) return 'src'; this.add(uid, X, 'd.' + p[1], d, now, e.w); return ''; }
    if (k === 'pboss') { if (!right() || !this.day(uid, p[1], now)) return 'src'; const c = M.R.pboss[2].cap, n = Math.min(200, typeof c === 'function' ? c() : c); for (let i = 1; i <= n; i++) if (this.add(uid, X, 'k.' + p[1] + '.' + i, d, now, e.w)) { this.add(uid, X, w, {}, now); return ''; } return 'lim'; }
    if (k === 'mkg') { const K9 = M.srv && M.srv.S && M.srv.S.market; let yes = false; try { yes = !!K9 && right() && K9.peek(uid, p, ep + ':' + e.n); } catch (x) { this.bug(x); } if (!yes) return 'src'; this.add(uid, X, 'm.' + p[0], d, now, e.w); return ''; } // รอบ 407 ซื้อหรือได้คืนจากตลาดประมูล หนึ่งใบนับครั้งเดียว
    const r = Object.values(d).some(v => v < 0) ? use() : ''; return Object.values(d).some(v => v > 0) ? 'src' : r;
  }
  // รายการใหม่ของก้อนหนึ่งในเซฟ คืน {เลขรายการ: เหตุ} ของรายการที่ผิด หรือ null   เรียกในธุรกรรมของสมุดของ ก่อนสมุดของตัดสินแต่ละรายการ อ่านเองทุกก้อน รอบที่เซฟมาไม่ถึงจึงไม่ตกหล่น
  feed(uid, B, now) {
    const X = this.of(uid), n0 = X.e[B.ep] || 0; if (!this.on || B.n <= n0) return null; const L = B.L.filter(e => e.n > n0 && Object.keys(e.d).some(id => this.CON.has(id))), bad = {}; let n = 0; const no = (e, r) => { if (!bad[e.n]) n++; bad[e.n] = r; };
    for (const e of L) { const r = this.one(uid, X, e, B.ep, now); if (r) { no(e, r); if (e.w.startsWith('puse')) { this.count('use'); this.spent(uid, e, now); } } }
    // ที่เกมคืนให้เอง (pfix) ดูจากกระเป๋าหลังรายการสุดท้าย ไม่ดูทีละรายการ เพราะของที่หายไปก่อนหน้านั้นเกมเพิ่งเห็นและจดทีหลังได้
    if (B.b) for (const e of L) { const id = e.w.startsWith('pfix,') ? e.w.split(',')[1] : '', q = B.b[id] || 0; if (e.d[id] > 0 && q > (X.b[id] || 0) + EPS && !(this.find(uid, X, { [id]: 1 }, now) && q <= (X.b[id] || 0) + EPS)) no(e, 'buy'); }
    X.e[B.ep] = B.n; if (X.d) this.put(uid, X); return n ? bad : null;
  }
  // ใช้ของที่ไม่มีที่มาไปแล้ว: แต้มฝึกฝนที่ได้จากผลวิญญาณส่งให้สมุดขั้นพลังถอน (เฉพาะตอนเปิดแก้จริง เล่มนั้นเป็นคนตัดสินว่าแก้หรือจด) ขั้นตอนกินรู้แค่ขั้นในเซฟ จึงใช้ขั้นที่ได้แต้มน้อยกว่า ไม่ถอนเกิน   สิทธิ์เก็บเกี่ยวสองเท่า items.js ไม่ให้อยู่แล้ว
  spent(uid, e, now) { const R = this.M.srv.S.realm, N = R && R.T && R.T.N, x = N ? Math.min(...[this.step, this.step - 1].map(k => (N[k] > 0 ? N[k] : Infinity))) : Infinity; if (this.fx.mode === 2 && this.fx.can('jade:over') && e.w === 'puse,cfruit' && Number.isFinite(x)) this.M.crossT.push([uid, 'pcfx:src', [0, Math.max(1, Math.round(x * .15)), 0], now, '', '', '', 0, 'realm']); }
  // ---------- เทียบกระเป๋ากับจำนวนที่ควรมี ----------
  gap(X, b) { const o = {}, l = {}; for (const id of this.L) { const a = Math.max(b[id] || 0, (X.v && X.v[id]) || 0), w = X.b[id] || 0; if (a > w + EPS) o[id] = a - w; else if (w > a + EPS) l[id] = a - w; } return [o, l]; }
  // ปิดท้ายทุกเซฟ (และทุกครั้งที่ truth.js เห็นกระเป๋าจริง)  S ยอดล่าสุดของสมุดของ  mark ตัวนับของชุดนี้
  close(uid, S, now, mark) {
    if (!this.on || !this.fx.mode) return; const X = this.of(uid); let [o, l] = this.gap(X, S.b); if (MAP.some(o) && this.find(uid, X, o, now)) [o, l] = this.gap(X, S.b); const no = !MAP.some(o) && !MAP.some(l), sig = no ? '' : J([o, l]), ch = sig !== X.o; if (no && !ch && !X.u) { if (X.d) this.put(uid, X); return; }
    if (ch) {
      const was = X.o ? JSON.parse(X.o) : [{}, {}]; X.o = sig; X.d = 1; if (MAP.some(o)) this.odd.add(uid); else this.odd.delete(uid);
      if (Object.keys(o).some(id => o[id] > (was[0][id] || 0) + EPS)) { mark('bad'); mark('r:jade:over'); this.M.row(uid, S, S.ep, S.n, ('jade.over,' + Object.keys(o).map(id => id + '.' + o[id]).join(',')).slice(0, 220), {}, 1, 'over', now); } if (Object.keys(l).some(id => -l[id] > -(was[1][id] || 0) + EPS)) this.count('low');
    }
    const td = Math.floor((now + TZ) / DAY), n = MAP.some(o) ? this.q.cmds.get(uid, now - HOUR).n : 0, stop = X.k[0] === td && X.k[1] >= LOWN, u = X.u; if (u && !MAP.some(l)) { X.u = 0; X.d = 1; } this.fx.state(uid, [['jade:over', o, n ? Math.min(300000, this.fx.o.hold * 2 ** n) : 0], ['jade:low', u || stop ? {} : l, this.fx.o.low], ['undo:jade', u ? l : {}, 0]], now, ch); if (X.d) this.put(uid, X);
  }
  done(uid, d, now, key) { const X = this.of(uid), td = Math.floor((now + TZ) / DAY); if (MAP.up(d) && key === 'jade:low') { X.k = [td, X.k[0] === td ? X.k[1] + 1 : 1]; if (X.k[1] === LOWN) this.count('stk'); } X.v = 0; X.d = 1; } // เกมทำตามคำสั่งแล้ว กระเป๋าจริงที่จำไว้เก่าแล้ว รอ truth.js ดูใหม่
  // ถอนคืนคำสั่งหนึ่งเรื่องที่เคยหัก (สั่งด้วย mode=judge text=back) จำนวนที่ควรมีกลับขึ้นเท่าที่หัก คำสั่งละครั้งเดียว เกมมีน้อยกว่านั้นจึงได้คืน  เรียกในธุรกรรมของผู้แก้ยอด
  back(uid, d, fid, now) { const X = this.of(uid), up = MAP.pos(this.fx.neg(d)); if (!MAP.some(up) || !this.add(uid, X, 'u.' + fid, up, now, 'ถอนคืน')) return false; X.u = 1; this.put(uid, X); const S = this.M.get(uid); if (S) this.close(uid, S, now, () => { }); return true; }
  // เทียบใหม่นอกจังหวะเซฟ (truth.js เห็นกระเป๋าจริง หรือโหมดเพิ่งเปลี่ยน) ลงเป็นธุรกรรมเดียวพร้อมสมุดของ ล้มแล้วคืน 0 ผู้เรียกทำใหม่
  redo(L, set) {
    const M = this.M, N = new Map(), now = M.o.now(), mark = k => N.set(k, (N.get(k) || 0) + 1);
    if (this.tx(() => { for (const u of L) { const Y = this.of(u), Z = M.get(u); if (!Z) continue; if (set) set(Y); this.close(u, Z, now, mark); if (Y.d) this.put(u, Y); M.keep(u, Z, Z.t || now); } for (const [k, n] of N) M.q.cnt.run(k, n); })) { for (const [k, n] of N) M.by.set(k, (M.by.get(k) || 0) + n); return 1; } for (const u of L) M.st.delete(u); return 0;
  }
  // truth.js เปิดเซฟทั้งก้อน o เป็นครั้งคราว: เทียบกระเป๋าจริงกับจำนวนที่ควรมีตรงๆ ไม่เชื่อว่าสมุดในเซฟอ้างกระเป๋าใบไหน เลขรายการเดินหรือไม่ หรือมีสมุดมาด้วยหรือเปล่า  v จำไว้เฉพาะเมื่อกระเป๋าจริงมีมากกว่าทั้งที่ควรมีและที่สมุดบอก
  real(uid, o) {
    const M = this.M; if (!this.on || !this.fx.mode || !OBJ(o) || M.isGm(uid)) return; const X = this.of(uid), S = M.get(uid), h = M.hd; if (!S || (h && S.ep === h[0] && S.n < h[1]) || (h && S.ep !== h[0] && !M.q.ep.get(uid, h[0]))) return; /* สมุดยังลงไม่ถึงเซฟก้อนนี้ */ const b = this.bag(o.inv), v = Object.keys(b).some(id => b[id] > Math.max(X.b[id] || 0, S.b[id] || 0) + EPS) ? b : 0; if (J(v) === J(X.v)) return;
    this.redo([uid], Y => { Y.v = v; Y.d = 1; });
  }
  // ผู้ดูแลกู้เซฟให้ (ช่อง svfix) ของในเซฟที่กู้ถือว่าถูก ยกขึ้นอย่างเดียว  เขียนไม่ได้ตอนนี้จำไว้ทำรอบหน้า
  fixed(uid, o) { this.fq.set(uid, this.bag(o && o.inv)); this.fixq(); }
  fixq() { if (!this.on || !this.fq.size) return; if (this.tx(() => { const now = this.M.o.now(); let i = 0; for (const [uid, b] of this.fq) { const X = this.of(uid), up = {}; for (const id in b) if (b[id] > (X.b[id] || 0)) up[id] = b[id] - (X.b[id] || 0); this.fx.clear(uid, now); X.o = ''; X.v = 0; X.d = 1; if (MAP.some(up)) this.add(uid, X, 'a.' + now.toString(36) + '.' + i++, up, now, 'กู้เซฟ'); this.put(uid, X); this.odd.delete(uid); } })) this.fq.clear(); }
  // โหมดหรือเหตุที่เปิดเพิ่งเปลี่ยน (และตอนเปิดบริการ): คนที่ยังไม่ตรงอยู่ถูกเทียบใหม่ทันที ไม่ต้องรอเซฟถัดไปที่มีรายการของ
  tick(now) { if (!this.on) return; if (this.tq.length) this.tix(); if (this.fq.size) this.fixq(); const m = this.fx.mode + J(this.fx.o.real); if (m !== this.mode9 && this.redo(this.q.open.all().map(r => r.uid))) this.mode9 = m; this.fx.tick(now); }
  // ---------- เปิดสมุดครั้งแรก ----------
  // ทำครั้งเดียวก่อนเปิดรับผู้เล่น ของที่มีอยู่ก่อนหน้านั้นถือว่าถูก: คนที่มีสมุดของแล้วไล่จากรายการจริงทุกแถว คนที่ยังไม่มีใช้เซฟล่าสุดบนเซิร์ฟเวอร์  บัญชีที่สร้างหลังจากนี้เริ่มจากศูนย์
  boot() {
    const t0 = performance.now(), M = this.M, st = M.srv.store, now = M.o.now(), U = new Set();
    this.tx(() => {
      const A = this.read('get', 'giftall'), G = this.read('get', 'gift'); for (const g of Object.keys(OBJ(A) ? A : {})) this.ticket(ALL, 'a_' + g, A[g]); for (const u of Object.keys(OBJ(G) ? G : {})) for (const g of Object.keys(OBJ(G[u]) ? G[u] : {})) this.ticket(u, 'i_' + g, G[u][g]);
      if (st && st.q) for (const r of st.q.db.prepare("SELECT k FROM kv WHERE k>'saves/' AND k<'saves0' AND k LIKE '%/js'").iterate()) U.add(r.k.split('/')[1]); for (const r of this.q.bals.iterate()) U.add(r.uid); for (const u of U) if (!isBot(u) && !M.isGm(u)) this.base(u, now); this.count('born');
    }); this.boots = U.size; this.ms = performance.now() - t0;
  }
  base(uid, now) {
    const M = this.M, js = this.read('leaf', 'saves', uid, 'js'), led = M.q.bal.get(uid), X = this.of(uid); let o = null, P = []; if (typeof js === 'string') { try { o = JSON.parse(js); } catch (e) { } const c = M.cut(js); if (c && c !== '!') P = M.blocks(c).filter(Boolean); } if (!OBJ(o)) o = {}; const c = OBJ(o.pcon) ? o.pcon : {}, n = this.bag(o.inv), at = (m, id) => (OBJ(m) && Number.isFinite(+m[id]) ? +m[id] : 0);
    if (led) { let one = 0; for (const r of this.q.led.iterate(uid)) { const d = r.d && this.RX.test(r.d) ? rd(r.d) : null; if (!one) { one = 1; this.add(uid, X, 'set', MAP.pos(this.mine(d || {})), r.t, 'open'); } else if (d && !OURS.test(r.w)) this.one(uid, X, { n: r.n, w: r.w, d, c: r.c }, r.ep, r.t); } for (const r of this.q.eps.iterate(uid)) X.e[r.ep] = r.n; for (const B of P.slice().reverse()) this.feed(uid, B, now); }
    else { const s = {}; for (const id of this.L) { const q = Math.max(n[id] || 0, Math.min(1e6, at(c.b, id) + at(c.g, id) - at(c.u, id))); if (q > 0) s[id] = q; } this.add(uid, X, 'set', s, now, 'save'); for (const B of P) X.e[B.ep] = Math.max(X.e[B.ep] || 0, B.n); }
    // ใบที่เคยรับไปแล้วก่อนเปิดสมุด นับว่าใช้แล้ว
    const A = this.log(uid); for (const k of Object.keys(OBJ(c.dl) ? c.dl : {})) if (c.dl[k] && OBJ(A[k]) && MAP.some(this.goods(A[k].i))) this.add(uid, X, 'b.' + k, {}, now, 'old'); for (const g of Object.keys(OBJ(o.giftSeen) ? o.giftSeen : {})) if (/^[ai]_[-\w]{1,60}$/.test(g) && MAP.some(this.told(uid, g))) this.add(uid, X, 'g.' + g, {}, now, 'old'); if (OBJ(o.hm) && Number.isFinite(dayOf(o.hm.pwgift))) this.add(uid, X, 'd.' + o.hm.pwgift, {}, now, 'old');
    const [a, b] = this.gap(X, led ? JSON.parse(led.b) : n); if (MAP.some(a)) this.count('base+'); if (MAP.some(b)) this.count('base-'); this.put(uid, X);
  }
  // ---------- ตัวกันและตัวซ่อม ----------
  // ลองกติกาตัวจริงกับบัญชีสมมุติที่รู้คำตอบ ไม่แตะไฟล์
  test() {
    if (!Array.isArray(this.L) || this.L.length < 30 || !(this.CON instanceof Set) || this.CON.size !== this.L.length || !this.RX.test('a+1/cx2a-1')) return 'ตารางไม่ครบ'; const F = Object.create(this), W = new Map(), X = this.blank(); F.has = (u, w) => W.has(w); F.add = (u, Y, w, d) => { if (W.has(w)) return 0; W.set(w, 1); MAP.add(Y.b, d); return 1; }; F.log = () => ({ sa: { i: 'pkhunt' }, sb: { i: 'cx2a' } }); F.read = (f, a, u, k) => (f === 'leaf' && a === 'premlog' && own(F.log(), k) ? F.log()[k].i : null); F.told = (u, g) => (g === 'i_z' ? { cmega: 20 } : {}); F.q = { tix: { all: () => [] } }; let n = 0;
    const T = [['pdlv,sb,cx2a', { cx2a: 1 }, ''], ['pdlv,sb,cx2a', { cx2a: 1 }, ''], ['pdlv,sq,cx2a', { cx2a: 1 }, 'buy'], ['puse,cx2a', { cx2a: -1 }, ''], ['puse,cx2a', { cx2a: -1 }, 'src'], ['pkop,pkhunt', Object.assign({ bxhunt: -1 }, this.M.X.PKC.pkhunt), ''], ['pkop,pkhunt', Object.assign({ bxhunt: -1 }, this.M.X.PKC.pkhunt), 'src'], ['gift,i_z', { cmega: 20 }, ''], ['gift,i_z', { cmega: 20 }, ''], ['gift,i_y', { cmega: 1 }, 'gift'], ['pfix,cmega', { cmega: -20 }, ''], ['sctb,cx2a', { cx2a: 1 }, 'src']];
    for (const [w, d, r] of T) if (F.one('x', X, { n: ++n, w, d, c: 1 }, 'ep', this.M.o.now()) !== r) return 'คิดผิด ' + w; return MAP.alike(X.b, Object.assign({ cmega: 20 }, this.inside('pkhunt'))) ? '' : 'รวมผิด';
  }
  sum(uid) { const r = this.q.get.get(uid), X = r && this.good(r.j); if (!r) return ''; if (!X) return 'แถวยอดอ่านไม่ออก'; const f = this.fold(uid); return f.cut ? 'ลายนิ้วมือไม่ต่อกัน' : f.h !== X.h ? 'แถวท้ายหาย' : MAP.alike(f.b, X.b) ? '' : 'ยอดไม่เท่าผลรวมของสมุด'; }
  sample(n) { if (this.sick) { const m = this.sum(this.sick); if (m) return m; this.sick = ''; } for (let i = 0; i < n; i++) { const r = this.q.next.get(this.sam) || (this.sam ? this.q.next.get('') : null); if (!r) return ''; this.sam = r.uid; const m = this.sum(r.uid); if (m) { this.sick = r.uid; return m; } } return ''; }
  // สมุดแก้ไม่ได้ จึงซ่อมด้วยการเพิ่มแถวเท่านั้น: ลายนิ้วไม่ต่อกัน = เชื่อยอดล่าสุด จดส่วนต่างเป็นแถว mend   ลายนิ้วดีแต่ยอดไม่ตรง = ยอดเสีย คิดใหม่จากสมุด
  mend(uid) { this.tx(() => { const f = this.fold(uid), r = this.q.get.get(uid), G = r && this.good(r.j), X = G || this.blank(), b = X.b, now = this.M.o.now(); X.b = f.b; X.h = f.h; if (f.cut) this.add(uid, X, 'mend.' + now.toString(36), G ? MAP.diff(b, f.b) : {}, now, 'ซ่อม'); this.count('mend'); this.put(uid, X); }); }
  guards(G) {
    const sys = 'ของใช้ร้านหยก', off = () => { this.on = 0; }, on = () => { this.on = 1; this.drop(); };
    G.reg({ id: 'jade_lock', sys, n: 'สมุดของใช้ร้านหยกเปิดแล้ว ตัวห้ามแก้ห้ามลบอยู่ครบ', off, on, chk: () => { try { return !this.q.num.get('j:born') ? 'ยังไม่ได้เปิดสมุด' : this.db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='trigger' AND name IN ('jdled_noupd','jdled_nodel')").get().n === 2 ? '' : 'ตัวห้ามแก้หรือห้ามลบหาย'; } catch (e) { return 'อ่านไม่ได้'; } }, fix: () => { this.lock(); if (!this.q.num.get('j:born')) this.boot(); } });
    G.reg({ id: 'jade_sum', sys, n: 'จำนวนที่ควรมีเท่าผลรวมของสมุด และลายนิ้วมือต่อกัน (ดูทีละบัญชี)', off, on, chk: () => { try { return this.sample(2); } catch (e) { return held(e) ? '' : 'อ่านไม่ได้'; } }, fix: () => { if (this.sick) this.mend(this.sick); } });
    G.reg({ id: 'jade_rule', sys, n: 'กติกาที่มาของของใช้ร้านหยกครบและคิดถูก', off, on, chk: () => this.test(), fix: () => { Object.assign(this.M, this.M.load()); this.table(); } });
    G.reg({ id: 'jade_fix', sys, n: 'ผู้แก้จำนวนของใช้ร้านหยกเดินอยู่ ของค้างครบและไม่เสีย', chk: () => this.fx.check(), fix: () => this.fx.heal(), off: () => { this.fx.mode = 0; }, on: () => this.fx.heal() });
  }
  warn() { const W = [], g = k => this.M.by.get('j:' + k) || 0; if (this.odd.size) W.push('ของใช้ร้านหยกเกินจำนวนที่ควรมี ' + this.odd.size + ' บัญชี'); if (g('stk')) W.push('ของใช้ร้านหยกคืนแล้วขาดอีก ' + g('stk') + ' ครั้ง'); if (this.err > 5) W.push('สมุดของใช้ร้านหยกผิดพลาด ' + this.err + ' ครั้ง'); return W.concat(this.fx.warn()); }
  status() { const g = k => this.M.by.get('j:' + k) || 0; let a = 0; try { a = this.q.acc.get().n; } catch (e) { } return { on: this.on, mode: this.fx.mode, acc: a, odd: this.odd.size, use: g('use'), low: g('low'), stk: g('stk'), b1: g('base+'), b0: g('base-'), mend: g('mend') + g('build'), boot: [this.boots, Math.round(this.ms)], err: this.err, fx: this.fx.status() }; }
}
module.exports = { JadeBook, TRIG, dayOf };
