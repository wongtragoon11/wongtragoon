'use strict';
// ผู้แก้ยอด (รอบ 293 กฎเหล็กข้อ 21): สมุดของเซิร์ฟเวอร์ (money.js items.js) เห็นรายการที่ผิดกติกาแล้ว ตัวนี้จำส่วนที่เกมมีเกินหรือขาดจากที่เซิร์ฟเวอร์คิด แล้วสั่งให้เกมแก้ยอดให้ตรง
//   โหมด 0 ปิด   โหมด 1 คิดและจดอย่างเดียว ไม่ส่งอะไรถึงผู้เล่น (ค่าตั้งต้น)   โหมด 2 แก้จริง ตั้งที่ TH_SETTLE เปิดโหมด 2 ได้เมื่อผู้บงการสั่งเจาะจงในแชตเท่านั้น
//   เปลี่ยนโหมดเมื่อไร ยอดค้างเดิมถูกล้าง เริ่มนับใหม่ ไม่ย้อนหลัง
//   โหมด 2 แก้เฉพาะเหตุที่ระบุไว้ในช่อง real (เช่น *:ext) นำหน้าด้วย ! คือยกเว้น (เช่น !abc:*) เหตุอื่นยังคิดและจดอย่างเดียว ไม่ระบุ = ไม่แก้อะไรเลย จึงเปิดทีละเหตุได้เมื่อตัวเลขจริงของเหตุนั้นสะอาดแล้ว
//   รอบ 315: บนเครื่องจริงโหมดกับ real มาจากสวิตช์ judge.json (judge.js) เปลี่ยนได้ทันทีด้วย retune ไม่ต้องเริ่มบริการใหม่  เหตุที่กติกาอาจผิดเองต้องผ่านสมุดหลักฐาน (proof.js) ก่อนถึง owe
// ทางของหนึ่งเรื่อง: owe จดส่วนต่างแยกตามเหตุ -> พัก hold -> เหตุเดียวกันเกิดกับหลายคน = กติกาผิด ยกเลิกทั้งเหตุ (cancel) -> ส่งคำสั่งพร้อมเลขที่ใช้ครั้งเดียว -> เกมแก้ยอดแล้วจดเหตุ srv ในสมุดของมันเอง (money-ledger.js svFix) -> ack ตรวจว่าตรงกับที่สั่ง
// ของที่ค้างและเลขคำสั่งอยู่ในไฟล์เดียวกับสมุด ลงพร้อมกันในธุรกรรมเดียว เซิร์ฟเวอร์เริ่มใหม่แล้วทำต่อได้
// แบบคิดจากสภาพล่าสุด (รอบ 314 ค่า st ใช้กับของใช้ร้านหยก jade-book.js): เซิร์ฟเวอร์รู้จำนวนที่ควรมีเอง ของค้างจึงเป็นส่วนต่างของเซฟล่าสุดเสมอ ไม่สะสม ไม่มีส่วนที่เหลือหรือการถอนคืนให้จำ (state) ส่งจำนวนที่ควรมีไปกับคำสั่ง (c) เกมจึงแก้เกินไม่ได้  แยกตารางและตัวนับด้วยคำนำหน้า pre
// ค่าที่ใช้บนเครื่องจริงอ่านจากไฟล์ settle.json ข้างฐานข้อมูล ไม่อยู่ในคลัง ตัวเลขในไฟล์นี้เป็นค่าตั้งต้นของชุดทดสอบ  ห้ามเขียนชื่อหรือรหัสผู้เล่นออกหน้าสถานะ
const { held } = require('./money-sum'), fs = require('fs');
const DEF = { mode: 1, every: 1000, hold: 180000, again: 20000, rest: 600000, win: 600000, voidMs: 3600000, many: 3, cap: 5, deaf: 6, real: [] };
const KEYS = Object.keys(DEF), RX = /^!?[a-z0-9*]{1,12}:[a-z0-9*]{1,12}$/, fin = Number.isFinite, KX = /^[a-z0-9:]{3,40}$/, ID = /^[a-z0-9]{6,20}$/;
const ents = d => (Array.isArray(d) ? d.map((v, i) => [i, v]) : Object.entries(d || {}));
// a เกมทำจริง w ที่สั่ง: ทางเดียวกันและไม่เกินที่สั่ง (ทำได้ไม่ครบเพราะยอดไม่พอ ไม่ผิด)
const within = (a, w) => ents(a).every(([k, v]) => { const x = w[k] || 0; return !v || (Math.sign(v) === Math.sign(x) && Math.abs(v) <= Math.abs(x) * (1 + 1e-9) + 1e-6); });
class Settle {
  constructor(M, o, pre) { this.M = M; this.pre = pre || ''; this.cx = this.pre + 'x:'; this.o = Object.assign({}, DEF, o || {}); this.o.mode = this.mode = [0, 1, 2].includes(this.o.mode) ? this.o.mode : 1; this.aim(this.o.real); this.Q = new Map(); this.seen = new Map(); this.void = new Map(); this.hot = []; this.trip = 0; this.at = M.o.now(); this.err = 0; this.lastE = ''; }
  aim(L) { const A = (Array.isArray(L) ? L : []).filter(x => typeof x === 'string' && RX.test(x)), mk = x => new RegExp('^' + x.replace('!', '').replace(/\*/g, '[a-z0-9]*') + '$'); this.o.real = A; this.only = A.filter(x => x[0] !== '!').map(mk); this.not = A.filter(x => x[0] === '!').map(mk); }
  // เปลี่ยนโหมดและรายการเหตุระหว่างทำงาน (รอบ 315) เปลี่ยนโหมด = ล้างยอดค้างที่ยังไม่ได้สั่งแบบเดียวกับตอนเปิดบริการ ยกเว้นยอดที่ต้องคืนผู้เล่น  คำสั่งที่ส่งไปแล้ว เกมทำตามเมื่อไรก็ยังตรวจกับบันทึกเดิมได้ (ack)  ไฟล์ถูกใช้อยู่ = โยนออกไป ผู้เรียกลองใหม่
  retune(mode, real, again) {
    if (mode !== this.mode || mode !== this.o.mode || again) { const db = this.M.db; db.exec('BEGIN IMMEDIATE'); try { if (mode !== this.mode) this.wipe(); this.q.setN.run(this.cx + 'mode', mode); this.q.setN.run(this.cx + 'trip', 0); db.exec('COMMIT'); } catch (e) { try { db.exec('ROLLBACK'); } catch (x) { } this.reload(); throw e; } this.o.mode = this.mode = mode; this.load(); this.trip = 0; }
    this.aim(real);
  }
  // ทิ้งยอดค้างที่ยังไม่ได้สั่ง เหลือไว้เฉพาะยอดที่ต้องคืนผู้เล่น (undo) อยู่ในธุรกรรมของผู้เรียก
  wipe(sent) { for (const r of this.q.all.all()) { let w = null; try { w = JSON.parse(r.j); } catch (e) { } const p = {}; if (w && w.p) for (const k of Object.keys(w.p)) if (k.startsWith('undo:')) p[k] = w.p[k]; const s = sent && w ? w.s || null : null; if (s || Object.keys(p).length) this.q.put.run(r.uid, JSON.stringify({ p, s })); else this.q.del.run(r.uid); } }
  mem(k, v) { if (v === undefined) { const r = this.q.get.get(k); return r ? r.v : ''; } this.q.set.run(k, v); return v; } // ของจำเล็กๆ ของสวิตช์ (judge.js) อยู่ในไฟล์เดียวกับสมุด
  // ถอนคืนทุกเรื่องที่แก้ไปใน ms ล่าสุด ครั้งเดียวต่อรหัส id แม้เริ่มบริการใหม่กลางทาง คืนจำนวนเรื่อง (-1 = ทำไปแล้ว)
  giveBack(ms, id, now) {
    const db = this.M.db; let n = 0; if ((this.q.get.get('back') || {}).v === id) return -1; db.exec('BEGIN IMMEDIATE'); try { for (const r of this.q.past.all(now - ms)) if (this.undo(r.uid, r.fid, now)) n++; for (const [u, w] of [...this.Q]) { let ch = 0; for (const k of Object.keys(w.p)) if (k.startsWith('rest:')) { delete w.p[k]; ch = 1; } if (ch) this.put(u, w); } this.q.set.run('back', id); db.exec('COMMIT'); } catch (e) { try { db.exec('ROLLBACK'); } catch (x) { } this.reload(); throw e; } return n;
  }
  // ---------- ที่เก็บ ----------
  setup(db) {
    const O = this.pre + 'owe', F = this.pre + 'fix', V = this.pre + 'kv', X = this.cx; db.exec(`CREATE TABLE IF NOT EXISTS ${O}(uid TEXT PRIMARY KEY, j TEXT NOT NULL) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS ${F}(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, uid TEXT NOT NULL, fid TEXT NOT NULL, d TEXT NOT NULL, w TEXT NOT NULL, st TEXT NOT NULL); CREATE INDEX IF NOT EXISTS ${F}_uid ON ${F}(uid,id); CREATE TABLE IF NOT EXISTS ${V}(k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID;`);
    const P = x => db.prepare(x); this.q = { all: P(`SELECT uid,j FROM ${O}`), n: P(`SELECT COUNT(*) AS n FROM ${O}`), put: P(`INSERT OR REPLACE INTO ${O}(uid,j) VALUES(?,?)`), del: P(`DELETE FROM ${O} WHERE uid=?`), clr: P(`DELETE FROM ${O}`), get: P(`SELECT v FROM ${V} WHERE k=?`), set: P(`INSERT OR REPLACE INTO ${V}(k,v) VALUES(?,?)`), past: P(`SELECT uid,fid FROM ${F} WHERE t>? AND st IN ('sent','ok','part') AND w NOT LIKE 'undo:%' ORDER BY id`), log: P(`INSERT INTO ${F}(t,uid,fid,d,w,st) VALUES(?,?,?,?,?,?)`), of: P(`SELECT * FROM ${F} WHERE uid=? AND fid=? ORDER BY id DESC LIMIT 1`), st: P(`UPDATE ${F} SET st=?,d=? WHERE id=?`), late: P(`SELECT uid,fid FROM ${F} WHERE t>? AND w IN (?,?) AND st IN ('sent','ok','part')`), near: P(`SELECT t,uid,w,st FROM ${F} WHERE t>?`), num: P('SELECT n FROM cnt WHERE k=?'), setN: P('INSERT OR REPLACE INTO cnt(k,n) VALUES(?,?)') };
    const num = k => { const r = this.q.num.get(k); return r ? r.n : -1; }; if (num(X + 'mode') !== this.mode) { this.wipe(); this.q.setN.run(X + 'mode', this.mode); this.q.setN.run(X + 'trip', 0); } const h = this.q.get.get('rules'); if (h && h.v !== this.M.rh) this.wipe(1); if (!h || h.v !== this.M.rh) this.q.set.run('rules', String(this.M.rh || '')); /* รอบ 315 ไฟล์กติกาเปลี่ยน เรื่องที่ตัดสินด้วยกติกาเก่าและยังไม่ได้สั่ง ไม่สั่งแล้ว */ this.trip = Math.max(0, num(X + 'trip')); this.load();
  }
  // อ่านของค้างจากไฟล์ แถวที่รูปเสียเอาออก  เหตุที่ถูกยกเลิก คนที่เพิ่งแก้ และคนที่เจอเหตุเดียวกัน คิดคืนจากบันทึกในไฟล์ เริ่มบริการใหม่แล้วยังจำได้
  okRow(w) { const now = this.M.o.now(), D = d => !!d && typeof d === 'object' && Array.isArray(d) === Array.isArray(this.M.K.zero()) && ents(d).every(x => fin(x[1])); return !!w && typeof w === 'object' && !!w.p && typeof w.p === 'object' && Object.keys(w.p).every(k => KX.test(k) && !!w.p[k] && D(w.p[k].d) && w.p[k].t > 0 && w.p[k].t < now + 2 * 86400000 && w.p[k].c > 0) && (w.s === null || (!!w.s && ID.test(w.s.id || '') && D(w.s.d) && (w.s.o === undefined || D(w.s.o)) && w.s.t > 0 && w.s.n >= 0)); }
  load() {
    const now = this.M.o.now(), Q = new Map(), bad = []; for (const r of this.q.all.all()) { let w = null; try { w = JSON.parse(r.j); } catch (e) { } if (this.okRow(w)) Q.set(r.uid, w); else bad.push(r.uid); } for (const u of bad) this.q.del.run(u); this.Q = Q; this.seen = new Map(); this.void = new Map(); this.hot = [];
    const see = (k, u, t) => { if (/^(rest|undo):/.test(k) || now - t > this.o.win) return; let m = this.seen.get(k); if (!m) this.seen.set(k, m = new Map()); m.set(u, Math.max(t, m.get(u) || 0)); };
    for (const r of this.q.near.all(now - Math.max(this.o.win, this.o.voidMs))) { if (r.st === 'void') this.void.set(r.w, Math.max(this.void.get(r.w) || 0, r.t + this.o.voidMs)); else if (r.st !== 'clear') { see(r.w, r.uid, r.t); if (/^(sent|ok|part)$/.test(r.st) && now - r.t < this.o.win) this.hot.push([r.t, r.uid]); } }
    for (const [u, w] of Q) for (const k of Object.keys(w.p)) see(k, u, w.p[k].t); for (const r of this.M.q.cnts.all()) if (r.k.startsWith(this.cx)) this.M.by.set(r.k, r.n);
  }
  reload() { try { this.load(); this.dirty = 0; } catch (e) { this.dirty = 1; } } // ลงสมุดล้มทั้งชุด ของในหน่วยความจำต้องกลับไปเท่าในไฟล์
  put(uid, w) { if (w.s || Object.keys(w.p).length) { this.Q.set(uid, w); this.q.put.run(uid, JSON.stringify(w)); } else { this.Q.delete(uid); this.q.del.run(uid); } }
  row(uid) { return this.Q.get(uid) || { p: {}, s: null }; }
  can(key) { if (key.startsWith('undo:')) return true; const k = key.replace(/^rest:/, ''); return this.only.some(r => r.test(k)) && !this.not.some(r => r.test(k)); } // เหตุที่อนุญาตให้แก้จริง การถอนคืนทำได้เสมอ ส่วนที่เหลือทำต่อเมื่อเหตุเดิมยังเปิดอยู่
  log(uid, id, d, key, st, now) { this.q.log.run(now, uid, id, JSON.stringify(d), key, st); this.count(st); if (st !== 'clear') this.count('k:' + key); }
  count(k) { k = this.cx + k; this.M.q.cnt.run(k, 1); this.M.by.set(k, (this.M.by.get(k) || 0) + 1); } get name() { return this.nm || this.M.nm; }
  neg(d) { const K = this.M.K; return K.diff(K.zero(), d); }
  // ---------- จดส่วนต่าง (เรียกระหว่างลงสมุด อยู่ในธุรกรรมเดียวกัน) ----------
  // d บวก = เกมมีเกินจากที่เซิร์ฟเวอร์คิด ต้องหัก   ลบ = ขาด ต้องคืน   x จำนวนรอบที่ต้องรอเพิ่ม (หักได้ไม่ครบเพราะยอดไม่พอ)
  owe(uid, key, d, now, x) {
    if (this.skip && d) d = this.skip(d); /* รอบ 314 ของที่สมุดอีกเล่มเป็นคนแก้ ไม่แก้ซ้ำที่นี่ */ const K = this.M.K, own = /^(rest|undo):/.test(key); if (!this.mode || !this.M.fixes || !d || !K.some(d) || !KX.test(key)) return; if ((this.void.get(key) || 0) > now) return this.log(uid, '-', d, key, 'void', now);
    const w = this.row(uid), a = w.p[key] || (w.p[key] = { c: 0, t: now, d: K.zero() }); a.c++; K.add(a.d, d); if (own) a.t = now + (x || 0) * this.o.rest - this.o.hold; if (x) a.x = x; if (!K.some(a.d)) delete w.p[key]; this.put(uid, w); if (own) return;
    let m = this.seen.get(key); if (!m) this.seen.set(key, m = new Map()); m.set(uid, now); for (const [u, t] of m) if (now - t > this.o.win) m.delete(u); if (m.size >= this.o.many) this.cancel(key, now);
  }
  // รอบ 314 แบบคิดจากสภาพล่าสุด: L = [[เหตุ, ส่วนต่าง (บวก = เกมมีเกิน ลบ = ขาด), รอเพิ่มกี่มิลลิวินาที], ...] แทนของค้างเดิมทั้งหมดของคนนี้  ch = ส่วนต่างเพิ่งเปลี่ยน (เหตุที่จดอย่างเดียวจดครั้งเดียวต่อการเปลี่ยน)
  state(uid, L, now, ch) {
    if (!this.mode) return; const K = this.M.K, w = this.row(uid), p = {}; for (const [key, d, x] of L) { const a = w.p[key]; if (!ch && !(this.mode === 2 && this.can(key))) { if (a) p[key] = a; } else if (K.some(d)) p[key] = { c: 1, t: a ? a.t : now + (x || 0), d: K.copy(d) }; } if (JSON.stringify(p) !== JSON.stringify(w.p)) { w.p = p; this.put(uid, w); }
  }
  // เกมแก้คืนเองไปแล้ว (ตัวกันเสกของในเกม เหตุ dupe) หักออกจากของค้าง ไม่สั่งแก้ซ้ำ  คำสั่งที่ส่งไปแล้วเรียกกลับไม่ได้ จดไว้ที่ s.o แล้วคืนส่วนที่หักซ้ำตอนเกมตอบ (ack)
  offset(uid, d) {
    const w = this.Q.get(uid), K = this.M.K; if (!w || Array.isArray(d)) return; let ch = 0; for (const [k, v] of Object.entries(d)) { let q = v < 0 ? -v : 0; for (const key of Object.keys(w.p)) { const x = Math.min(q, Math.max(0, w.p[key].d[k] || 0)); if (!(x > 0)) continue; K.add(w.p[key].d, { [k]: -x }); q -= x; ch = 1; if (!K.some(w.p[key].d)) delete w.p[key]; } const s = w.s, x = s && s.d[k] < 0 ? Math.min(q, -s.d[k] - ((s.o || {})[k] || 0)) : 0; if (x > 0) { K.add(s.o || (s.o = K.zero()), { [k]: x }); ch = 1; } } if (ch) this.put(uid, w);
  }
  // เหตุเดียวกันเกิดกับหลายคนในเวลาใกล้กัน = กติกาไม่ตรงกับเกม ไม่ใช่คนโกง: ทิ้งของค้างเหตุนั้นทุกคน และถอนคืนที่เพิ่งแก้ไปแล้ว
  cancel(key, now) {
    this.void.set(key, now + this.o.voidMs); this.seen.delete(key); this.M.o.log(this.name, 'ผู้แก้ยอดยกเลิกเหตุ', key, 'เพราะเกิดกับหลายคนพร้อมกัน');
    for (const [u, w] of [...this.Q]) for (const k of [key, 'rest:' + key]) if (w.p[k]) { this.log(u, '-', w.p[k].d, key, 'void', now); delete w.p[k]; this.put(u, w); } for (const r of this.q.late.all(now - this.o.win, key, 'rest:' + key)) this.undo(r.uid, r.fid, now);
  }
  // ผู้ดูแลกู้ทั้งเซฟให้ ยอดค้างของคนนั้นไม่มีความหมายแล้ว
  clear(uid, now) { const w = this.Q.get(uid); if (!w) return; if (w.s) { const r = this.q.of.get(uid, w.s.id); if (r) this.q.st.run('undo', r.d, r.id); } this.put(uid, { p: {}, s: null }); this.log(uid, '-', this.M.K.zero(), 'clear', 'clear', now); }
  // ---------- เกมทำตามแล้ว ----------
  // คืนข้อความว่างเมื่อรายการ srv ตรงกับคำสั่งที่เซิร์ฟเวอร์ส่งจริง ไม่ตรงคืน fix (ถือว่าผิดกติกา) คำสั่งหนึ่งใช้ได้ครั้งเดียว
  ack(uid, id, d, now) {
    const K = this.M.K, r = this.q.of.get(uid, String(id || '')); if (!r || !['sent', 'undo'].includes(r.st)) return 'fix'; const want = JSON.parse(r.d); if (!within(d, want)) return 'fix';
    if (this.o.st) { const q = this.row(uid), all = !K.some(K.diff(want, d)); if (q.s && q.s.id === r.fid) { q.s = null; this.put(uid, q); } this.q.st.run(r.st === 'undo' ? 'undone' : all ? 'ok' : 'part', JSON.stringify(d), r.id); if (r.st !== 'undo') this.count(all ? 'ok' : 'part'); if (this.o.done) this.o.done(uid, d, now, r.w); return ''; } // ส่วนที่ยังไม่ตรงคิดใหม่ตอนปิดท้ายเซฟนี้
    const w = this.row(uid), x = w.s && w.s.id === r.fid ? w.s.x || 0 : 0, base = r.w.replace(/^(rest|undo):/, ''), o = w.s && w.s.id === r.fid && w.s.o; if (w.s && w.s.id === r.fid) { w.s = null; this.put(uid, w); }
    if (r.st === 'undo') { this.q.st.run('undone', JSON.stringify(d), r.id); this.owe(uid, 'undo:' + base, d, now); return ''; } // ถอนคำสั่งไปแล้วแต่เกมทำไปก่อน คืนส่วนที่ทำ
    if (o) K.add(want, o); /* ส่วนที่ตัวกันของเกมหักไปเองระหว่างที่คำสั่งเดินทาง */ const more = K.zero(), back = K.zero(); for (const [k, v] of ents(K.diff(want, d))) if (v) (v < 0 || (want[k] || 0) > 1e-9 ? more : back)[k] = -v; const part = K.some(more); /* more ยังทำไม่ครบ ค่อยทำใหม่ทีหลัง  back หักเกินไป คืนทันที */ this.q.st.run(part ? 'part' : 'ok', JSON.stringify(d), r.id); this.count(part ? 'part' : 'ok'); if (K.some(back)) this.owe(uid, 'undo:' + base, back, now); if (part) this.owe(uid, 'rest:' + base, more, now, Math.min(144, Math.max(1, x * 2))); return '';
  }
  // ถอนคืนคำสั่งหนึ่งเรื่อง (ผู้ดูแลสั่ง หรือ cancel) คืน true เมื่อทำได้
  undo(uid, id, now) {
    const r = this.q.of.get(uid, id); if (!r || !['sent', 'ok', 'part'].includes(r.st)) return false; const d = JSON.parse(r.d), w = this.row(uid); if (this.o.st && this.M.K.up(d)) return false; /* ของที่คืนให้ผู้เล่นแล้ว ไม่เอากลับ */ this.q.st.run(r.st === 'sent' ? 'undo' : 'undone', r.d, r.id); this.count('undo'); if (w.s && w.s.id === id) { w.s = null; this.put(uid, w); }
    if (this.o.st) return this.o.back(uid, d, r.fid, now); /* จำนวนที่ควรมีกลับขึ้นเท่าที่เคยหัก (jade-book.js) */ if (r.st !== 'sent') this.owe(uid, 'undo:' + r.w.replace(/^(rest|undo):/, ''), d, now); return true; // ยังไม่เห็นว่าเกมทำ (sent) รอดูที่ ack
  }
  // ---------- ส่งคำสั่ง ----------
  // เครื่องของผู้เล่นคนนี้ที่บอกแล้วว่ารู้จักคำสั่ง (เกมรุ่นเก่าที่เปิดค้างไม่บอก จึงไม่ถูกส่ง)
  peers(uid) { const L = []; try { for (const c of this.M.srv.S.conns) if (c.fx >= (this.o.ver || 1) && c.auth && c.auth.uid === uid && c.ws.readyState === 1) L.push(c); } catch (e) { } return L; }
  send(uid, s) { const j = JSON.stringify(Object.assign({ x: 'fix', k: this.M.idp, id: s.id, d: s.d }, this.o.keep ? { c: this.o.keep(uid, s.d) } : null)), L = this.peers(uid); for (const c of L) try { c.push(j, true); } catch (e) { } return L.length; }
  tick(now) {
    if (now - this.at < this.o.every && now >= this.at) return; this.at = now; if (this.dirty) this.reload(); if (this.trip && this.o.st && now - this.trip > this.o.voidMs) { this.trip = 0; try { this.q.setN.run(this.cx + 'trip', 0); } catch (e) { } } /* แบบสภาพล่าสุดหยุดเองได้ไม่เกินหนึ่งชั่วโมงแล้วเดินต่อ */ if (!this.mode || !this.Q.size || this.dirty) return; const db = this.M.db, out = []; let tx = 0; const go = () => { if (!tx) { db.exec('BEGIN IMMEDIATE'); tx = 1; } };
    try {
      for (const [uid, w] of [...this.Q]) {
        if (w.s) { if (this.mode === 2 && !this.trip && now - w.s.at >= this.o.again && this.peers(uid).length) { go(); w.s.at = now; w.s.n++; if (w.s.n === this.o.deaf) this.count('deaf'); this.put(uid, w); out.push([uid, w.s]); } continue; }
        const due = Object.keys(w.p).filter(k => now - w.p[k].t >= this.o.hold), key = due.find(k => this.mode === 1 || !this.can(k)) || due[0]; if (!key) continue; const a = w.p[key];
        if (this.mode === 1 || !this.can(key)) { go(); delete w.p[key]; this.put(uid, w); this.log(uid, '-', this.neg(a.d), key, 'sh', now); continue; }
        if (this.trip || !this.peers(uid).length) continue; this.hot = this.hot.filter(x => now - x[0] < this.o.win); const un = key.startsWith('undo:');
        if (!un && new Set(this.hot.map(x => x[1])).add(uid).size > this.o.cap) { go(); this.trip = now; this.q.setN.run(this.cx + 'trip', now); this.M.o.log(this.name, 'ผู้แก้ยอดหยุดเอง แก้หลายคนเกินเพดาน'); continue; }
        go(); const [d, left] = this.M.cutFix(this.neg(a.d)), id = this.pre + now.toString(36) + Math.random().toString(36).slice(2, 7).padEnd(5, '0'); w.s = { id, d, t: now, n: 1, at: now, x: a.x || 0 }; if (left) a.d = this.neg(left); else delete w.p[key];
        this.put(uid, w); this.log(uid, id, d, key, 'sent', now); if (!un) this.hot.push([now, uid]); out.push([uid, w.s]);
      }
      if (tx) db.exec('COMMIT');
    } catch (e) { if (tx) try { db.exec('ROLLBACK'); } catch (x) { } this.reload(); if (!held(e)) { this.err++; this.lastE = String(e && e.message || e).slice(0, 120); } return; }
    for (const x of out) this.send(...x); // จดเลขคำสั่งลงไฟล์ก่อนแล้วจึงส่ง
  }
  // เพิ่งสั่งแก้ให้คนนี้ในช่วงเวลาสั้น (ตัวเฝ้าเซฟถอยหลังใน watch.js ใช้ ไม่นับการลดขั้นที่เซิร์ฟเวอร์สั่งเองเป็นเซฟถอยหลัง)
  recent(uid) { const now = this.M.o.now(); return this.hot.some(x => x[1] === uid && now - x[0] < this.o.win); }
  // ---------- ตัวกันและตัวซ่อม ----------
  check() {
    const now = this.M.o.now(); if (!this.q) return 'ยังไม่ได้เปิด'; if (this.mode !== this.o.mode) return 'โหมดไม่ตรงกับที่ตั้งไว้'; if (now - this.at > 60 * this.o.every + 5000) return 'ตัวเดินเรื่องหยุดเดิน';
    for (const w of this.Q.values()) { if (!this.okRow(w)) return 'ของค้างรูปเสีย'; if (this.mode === 1 && (w.s || Object.values(w.p).some(a => now - a.t > this.o.hold + 600000))) return 'ของค้างไม่เดิน'; } return this.q.n.get().n === this.Q.size ? '' : 'ของค้างในไฟล์ไม่เท่าในหน่วยความจำ';
  }
  heal() { this.mode = this.o.mode; this.load(); if (this.mode === 1) for (const [u, w] of [...this.Q]) if (w.s) { w.s = null; this.put(u, w); } this.at = 0; this.tick(this.M.o.now()); }
  warn() { const W = [], n = this.name, now = this.M.o.now(), deaf = this.M.by.get(this.cx + 'deaf') || 0; if (this.trip) W.push(n + ' ผู้แก้ยอดหยุดเองเพราะแก้หลายคนเกินเพดาน'); for (const [k, t] of this.void) if (t > now) W.push(n + ' กติกาไม่ตรงกับเกม ' + k); if (this.mode === 2 && deaf) W.push(n + ' มีเครื่องไม่ทำตามคำสั่งแก้ยอด ' + deaf); if (this.mode === 2 && this.M.fixes && !this.only.length) W.push(n + ' เปิดแก้จริงแล้วแต่ยังไม่ระบุเหตุที่ให้แก้'); if (this.err > 5) W.push(n + ' ผู้แก้ยอดผิดพลาด ' + this.err + ' ครั้ง'); return W; }
  // หน้าสถานะเปิดได้ทุกคน: มีแต่จำนวนและรหัสเหตุ
  status() { const g = k => this.M.by.get(this.cx + k) || 0, kx = this.cx + 'k:'; let s = 0; for (const w of this.Q.values()) if (w.s) s++; return { trip: this.trip ? 1 : 0, real: this.mode === 2 ? this.only.length : 0, q: this.Q.size, s, sh: g('sh'), sent: g('sent'), ok: g('ok'), part: g('part'), void: g('void'), undo: g('undo'), deaf: g('deaf'), err: this.err, by: [...this.M.by].filter(x => x[0].startsWith(kx)).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => [x[0].slice(kx.length), x[1]]) }; }
}
// ค่าจริงจากไฟล์ข้างฐานข้อมูล รับเฉพาะชื่อที่รู้จักและเป็นตัวเลข โหมดมาจาก TH_SETTLE เท่านั้น
//   sub ชื่อช่องย่อยในไฟล์เดียวกัน สำหรับผู้แก้ยอดที่มีตัวเลขของตัวเอง (รอบ 314)
function conf(file, mode, sub) { const o = { mode }; try { let j = JSON.parse(fs.readFileSync(file, 'utf8')); if (sub) j = j[sub] || {}; for (const k of KEYS) if (k !== 'mode' && k !== 'real' && fin(j[k]) && j[k] > 0) o[k] = j[k]; if (Array.isArray(j.real)) o.real = j.real.filter(x => typeof x === 'string' && RX.test(x)).slice(0, 60); } catch (e) { } return o; }
module.exports = { Settle, conf, within, DEF };
