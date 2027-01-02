'use strict';
// ตัวกู้ฐานข้อมูลเซฟที่เสียหรือหาย (รอบ 309 ผู้บงการสั่ง 25 ธ.ค. 2569 06:25 "ห้ามหลวม ... ถ้าเซิร์ฟเวอร์ล่มแล้วก็ตายดิ") เรียกโดย server/deploy/keeper.sh ตอนบริการหยุดอยู่เท่านั้น
// เดิม game.db เสียแล้วเซิร์ฟเวอร์เปิดไม่ขึ้นวนไปเรื่อยๆ จนกว่าจะมีคนมากู้ และถ้าไฟล์หาย เซิร์ฟเวอร์เปิดด้วยฐานเปล่า ผู้เล่นทุกคนเห็นว่าตัวเองไม่มีเซฟ
// ใช้: node heal.js check โฟลเดอร์ข้อมูล โฟลเดอร์สำรอง   พิมพ์คำเดียว: ok ใช้ได้  new เครื่องใหม่ยังไม่เคยมีข้อมูล  missing ไฟล์หายหรือว่างเปล่า  bad เสีย  busy มีคนใช้อยู่  perm เปิดไม่ได้เพราะสิทธิ์  full ดิสก์เต็ม
//      node heal.js fix โฟลเดอร์ข้อมูล โฟลเดอร์สำรอง     สร้าง game.db.new ที่ตรวจแล้วว่าสมบูรณ์ พิมพ์สรุปเป็น JSON ไม่แตะ game.db เดิม ผู้เรียกเป็นคนย้ายไฟล์เดิมเก็บแล้ววางไฟล์ใหม่แทน
// วิธีกู้: อ่านไฟล์เดิมทีละหน้าเอง (คำสั่ง .recover ของ sqlite3 บน Ubuntu 24.04 ใช้ไม่ได้ ตัวที่แจกมาไม่ได้เปิดส่วนนั้นไว้ ลองจริงแล้ว B309-05) เก็บทุกแถวที่ยังดี แล้วเติมเฉพาะส่วนที่ขาดจากไฟล์สำรองล่าสุดที่ตรวจผ่าน
// เซฟของผู้เล่นหนึ่งคนใช้จากที่เดียวทั้งก้อนเสมอ ห้ามเอาสองเซฟมาปนกันทีละช่อง (B289-01)
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { isUtf8 } = require('buffer'), { pipeline } = require('stream/promises');
const { DatabaseSync } = require('node:sqlite');
let CL = null; try { CL = require('./copylog'); } catch (e) { } // บันทึกสำเนาระหว่างวัน (รอบ 386) ไม่มีไฟล์นี้ก็กู้แบบเดิมได้
// ช่องที่ของหายไปแล้วต้องเอากลับจากไฟล์สำรอง ช่องอื่น (ของขวัญรายคน จดหมาย เรื่องชั่วคราว) การหายไปเป็นเรื่องปกติของเกม เช่น รับแล้วลบ เติมกลับจะได้ของซ้ำ
const KEEP = new Set(['saves', 'svbak', 'svidx', 'svmeta', 'svfix', 'sects', 'ban', 'admins', 'adminlog', 'admchat', 'giftall', 'pcard', 'premcode', 'premgift', 'premwal', 'premlog', 'premprice', 'premgm', 'premmax', 'premcnt', 'premmo', 'premday', 'premown', 'premevt', 'premboss', 'pwpass', 'pwpet', 'bossdmg', 'mapchat', 'fr', 'clip', 'mkt']); // mkt ตลาดประมูล (รอบ 407) รายการที่จบแล้วมีแถว z ใบที่ใช้แล้วมีแถว x เติมกลับจึงไม่ได้ของซ้ำ
const topOf = k => { const i = k.indexOf('/'); return i < 0 ? k : k.slice(0, i); }, grpOf = k => { const i = k.indexOf('/'), j = i < 0 ? -1 : k.indexOf('/', i + 1); return j < 0 ? k : k.slice(0, j); };
const okJson = s => { try { return [JSON.parse(s)]; } catch (e) { return null; } };
// ค่าของทุกแถวเป็น JSON และเซฟเป็น JSON ซ้อนในข้อความอีกชั้น ใช้เป็นตัวตรวจว่าเนื้อหาไม่ถูกทับ
const okVal = (k, v) => { const a = okJson(v); return !!a && a[0] !== null && typeof a[0] !== 'object' && (!/^saves\/[^/]+\/js$/.test(k) || (typeof a[0] === 'string' && !!okJson(a[0]))); };
const varint = (b, o) => { let v = 0; for (let i = 0; i < 8; i++) { const c = b[o + i]; if (c === undefined) return null; v = v * 128 + (c & 127); if (c < 128) return [v, i + 1]; } const c = b[o + 8]; return c === undefined ? null : [v * 256 + c, 9]; };

// อ่านไฟล์ฐานข้อมูลทีละหน้าโดยไม่ผ่าน SQLite ตามเอกสารรูปแบบไฟล์ของ SQLite เฉพาะตาราง kv ของเรา (WITHOUT ROWID สองช่อง k กับ v เป็นข้อความ)
class Raw {
  constructor(file) {
    this.fd = fs.openSync(file, 'r'); this.size = fs.fstatSync(this.fd).size; const h = Buffer.alloc(100); fs.readSync(this.fd, h, 0, 100, 0);
    let ps = h.readUInt16BE(16); if (ps === 1) ps = 65536; this.head = h.toString('latin1', 0, 16) === 'SQLite format 3\0' && ps >= 512 && (ps & (ps - 1)) === 0 && h[20] < 64;
    this.ps = this.head ? ps : 4096; this.U = this.ps - (this.head ? h[20] : 0); this.n = Math.floor(this.size / this.ps); this.W = new Map(); this.wfd = -1; try { this.wal(file + '-wal'); } catch (e) { }
    this.X = Math.floor((this.U - 12) * 64 / 255) - 23; this.M = Math.floor((this.U - 12) * 32 / 255) - 23; this.tag = new Uint8Array(this.n + 2); this.lost = 0; this.h = this.head ? h : null; const p1 = this.page(1); if (p1 && this.W.has(1) && p1.toString('latin1', 0, 16) === 'SQLite format 3\0') this.h = p1.subarray(0, 100); this.free();
  }
  close() { fs.closeSync(this.fd); if (this.wfd >= 0) fs.closeSync(this.wfd); }
  // ไฟล์พักการเขียน (WAL): ใช้เฉพาะหน้าที่ลายตรวจถูกต่อเนื่องและอยู่ในชุดที่ยืนยันแล้ว
  wal(f) {
    if (!fs.existsSync(f)) return; this.wfd = fs.openSync(f, 'r'); const z = fs.fstatSync(this.wfd).size, h = Buffer.alloc(32); if (z < 32 || fs.readSync(this.wfd, h, 0, 32, 0) !== 32) return;
    const mg = h.readUInt32BE(0); if (mg !== 0x377f0682 && mg !== 0x377f0683) return; const rd = mg & 1 ? (b, o) => b.readUInt32BE(o) : (b, o) => b.readUInt32LE(o), ps = h.readUInt32BE(8); if (ps !== this.ps) { if (this.head || ps < 512 || ps > 65536 || (ps & (ps - 1))) return; this.ps = this.U = ps; this.n = Math.floor(this.size / ps); }
    let a = 0, b = 0; const ck = (B, o, e) => { for (; o < e; o += 8) { a = (a + rd(B, o) + b) >>> 0; b = (b + rd(B, o + 4) + a) >>> 0; } }; ck(h, 0, 24); if (a !== h.readUInt32BE(24) || b !== h.readUInt32BE(28)) return;
    const s1 = h.readUInt32BE(16), s2 = h.readUInt32BE(20), F = Buffer.alloc(24 + this.ps); let T = [];
    for (let o = 32; o + F.length <= z; o += F.length) { if (fs.readSync(this.wfd, F, 0, F.length, o) !== F.length || F.readUInt32BE(8) !== s1 || F.readUInt32BE(12) !== s2) break; ck(F, 0, 8); ck(F, 24, F.length); if (a !== F.readUInt32BE(16) || b !== F.readUInt32BE(20)) break; T.push([F.readUInt32BE(0), o + 24]); const c = F.readUInt32BE(4); if (c) { for (const [p, q] of T) this.W.set(p, q); this.n = c; T = []; } }
  }
  page(no) { if (!(no >= 1 && no <= this.n)) return null; const b = Buffer.allocUnsafe(this.ps), w = this.W.get(no); return (w !== undefined ? fs.readSync(this.wfd, b, 0, this.ps, w) : fs.readSync(this.fd, b, 0, this.ps, (no - 1) * this.ps)) === this.ps ? b : null; }
  // หน้าที่ว่างอยู่มีของเก่าที่ลบไปแล้วค้างในนั้น ห้ามอ่าน
  free() { this.freeOk = false; if (!this.h) return; let t = this.h.readUInt32BE(32), c = 0; const want = this.h.readUInt32BE(36); while (t && c <= this.n) { const b = this.tag[t] ? null : this.page(t); if (!b) return; this.tag[t] = 3; c++; const k = b.readUInt32BE(4); if (k > this.U / 4 - 2) return; for (let i = 0; i < k; i++) { const p = b.readUInt32BE(8 + 4 * i); if (p >= 1 && p <= this.n) this.tag[p] = 3; c++; } t = b.readUInt32BE(0); } this.freeOk = c === want; }
  // หน้าของต้นไม้: ชนิด 10 ปลาย ชนิด 2 กลาง (หน้ากลางมีแถวของตัวเองด้วย) คืนตำแหน่งของทุกช่อง
  node(no) {
    const b = this.page(no); if (!b) return null; const h = no === 1 ? 100 : 0, t = b[h]; if (t !== 10 && t !== 2) return null; const n = b.readUInt16BE(h + 3), s = h + (t === 2 ? 12 : 8); if (s + 2 * n > this.U || (t === 10 && !n && no !== 2)) return null;
    const C = []; for (let i = 0; i < n; i++) { const o = b.readUInt16BE(s + 2 * i); C.push(o >= s + 2 * n && o < this.U ? o : -1); } return { b, inner: t === 2, C, right: t === 2 ? b.readUInt32BE(h + 8) : 0 };
  }
  // หนึ่งแถว: ต่อส่วนที่ล้นไปหน้าอื่นจนครบ แล้วตรวจรูปของแถว ตัวอักษร และเนื้อหา ผิดข้อเดียวถือว่าแถวนี้เสีย
  cell(b, o) {
    const a = varint(b, o); if (!a || a[0] < 4 || a[0] > 67108864) return null; const P = a[0]; o += a[1]; let L = P; if (P > this.X) { const K = this.M + (P - this.M) % (this.U - 4); L = K <= this.X ? K : this.M; } if (o + L + (P > L ? 4 : 0) > this.U) return null;
    const Z = [b.subarray(o, o + L)], V = []; if (P > L) { let nx = b.readUInt32BE(o + L), need = P - L; while (need > 0) { if (nx < 2 || nx > this.n || this.tag[nx]) return this.un(V); const q = this.page(nx); if (!q) return this.un(V); this.tag[nx] = 2; V.push(nx); const t = Math.min(need, this.U - 4); Z.push(q.subarray(4, 4 + t)); need -= t; nx = q.readUInt32BE(0); } if (nx) return this.un(V); }
    const r = Z.length > 1 ? Buffer.concat(Z, P) : Z[0], h = varint(r, 0), x = h && varint(r, h[1]), y = x && varint(r, h[1] + x[1]); if (!y || h[0] !== h[1] + x[1] + y[1] || x[0] < 13 || y[0] < 13 || !(x[0] % 2) || !(y[0] % 2)) return this.un(V);
    const kl = (x[0] - 13) / 2, vl = (y[0] - 13) / 2; if (h[0] + kl + vl !== P || !kl || !isUtf8(r.subarray(h[0]))) return this.un(V); const k = r.toString('utf8', h[0], h[0] + kl), v = r.toString('utf8', h[0] + kl); if (/[\u0000-\u001f]/.test(k) || !okVal(k, v)) return this.un(V); return { k, v };
  }
  un(V) { for (const p of V) this.tag[p] = 0; return null; }
  // ไล่จากรากตามลำดับชื่อ แถวที่ได้จึงเป็นของปัจจุบันแน่นอน
  walk(root, put) {
    const go = (no, d) => {
      if (d > 40 || no < 2 || no > this.n || this.tag[no]) { this.lost++; return; } const N = this.node(no); if (!N) { this.lost++; return; } this.tag[no] = 1;
      for (const o of N.C) { if (o < 0) { this.lost++; continue; } if (N.inner) go(N.b.readUInt32BE(o), d + 1); const c = this.cell(N.b, o + (N.inner ? 4 : 0)); if (c) put(c.k, c.v); else this.lost++; } if (N.inner) go(N.right, d + 1);
    }; go(root, 0);
  }
  // หน้าที่ไล่จากรากไม่ถึงเพราะหน้ากลางเสีย: ใช้เฉพาะช่องที่ต้องกู้ และเฉพาะแถวที่ยังไม่มี
  orphans(put) { for (let no = 2; no <= this.n; no++) { if (this.tag[no]) continue; const N = this.node(no); if (!N || !N.C.length) continue; const R = []; for (const o of N.C) { const c = o < 0 ? null : this.cell(N.b, o + (N.inner ? 4 : 0)); if (c) R.push(c); } if (R.length * 2 < N.C.length) continue; this.tag[no] = 1; for (const c of R) put(c.k, c.v); } }
}

const newDb = f => { for (const x of ['', '-wal', '-shm', '-journal']) fs.rmSync(f + x, { force: true }); const d = new DatabaseSync(f); d.exec('PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; CREATE TABLE kv(k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID;'); return d; };
const good = d => { try { const r = d.prepare('PRAGMA quick_check(1)').get(); return String(r && Object.values(r)[0]) === 'ok'; } catch (e) { return false; } };
const rowsOf = d => d.prepare('SELECT count(*) AS n FROM kv').get().n;
// อ่านไฟล์เดิมลงฐานข้อมูลใหม่ คืนจำนวนที่ได้ จำนวนจุดที่อ่านไม่ได้ และแถวจากหน้าที่หลุดจากราก
function salvage(file, d) {
  const R = new Raw(file), ins = d.prepare('INSERT OR IGNORE INTO kv(k,v) VALUES(?,?)'), get = d.prepare('SELECT v FROM kv WHERE k=?'), del = d.prepare('DELETE FROM kv WHERE k=?'), orph = new Set(), clash = new Set(); let n = 0;
  try { d.exec('BEGIN'); R.walk(2, (k, v) => { n += Number(ins.run(k, v).changes); });
    if (R.lost) R.orphans((k, v) => { if (!KEEP.has(topOf(k)) || clash.has(k)) return; const o = get.get(k); if (!o) { ins.run(k, v); orph.add(k); n++; } else if (orph.has(k) && o.v !== v) { clash.add(k); orph.delete(k); del.run(k); n--; } }); // สองหน้าบอกไม่ตรงกัน ไม่รู้ว่าอันไหนใหม่กว่า ไม่ใช้ทั้งคู่
    d.exec('COMMIT'); } finally { R.close(); } return { n, lost: R.lost, orph: orph.size, clash };
}
const baks = dir => { try { return fs.readdirSync(dir).filter(f => /^game-\d{8}(-\d{4})?\.db\.gz$/.test(f)).map(f => [f, fs.statSync(path.join(dir, f)).mtimeMs]).sort((a, b) => b[1] - a[1]).map(x => x[0]); } catch (e) { return []; } };
// ไฟล์สำรองล่าสุดที่คลายได้และสมบูรณ์ ไฟล์เสียข้ามไปใช้ไฟล์ก่อนหน้า
// รอบ 386: มีบันทึกสำเนาระหว่างวันที่มีชุดเต็มครบ (โฟลเดอร์ log) ใช้บันทึกเป็นหลัก ใหม่กว่าไฟล์สำรองเสมอ ไม่เก่าเกินราวครึ่งนาที สร้างลงไฟล์ว่าง (เขียนทับลงไฟล์ใหญ่ช้ากว่าสามสิบเท่า B386-06) แล้วเติมกองใหญ่ที่ชุดเต็มไม่ได้จด (กองสำรองเซฟเก่า คลังเพลง) จากไฟล์สำรองกับบันทึกของกองใหญ่
// ไม่มีชุดเต็ม หรือบันทึกหยุดไปก่อนไฟล์สำรอง ใช้ไฟล์สำรองต่อด้วยบันทึกที่ใหม่กว่า   บันทึกเสียหรือเล่นไม่ได้ ใช้ไฟล์สำรองล้วน   ไม่มีไฟล์สำรองดีเลยใช้บันทึกอย่างเดียว
const gone = f => { for (const x of ['', '-wal', '-shm', '-journal']) fs.rmSync(f + x, { force: true }); }, FAST = 'PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA cache_size=-65536';
async function base(dir, tmp, log, o) {
  const open = async (f, to) => { gone(to); await pipeline(fs.createReadStream(path.join(dir, f)), zlib.createGunzip(), fs.createWriteStream(to, { mode: 0o600 })); const d = new DatabaseSync(to); try { return good(d) && rowsOf(d) > 0; } finally { d.close(); } }, mt = f => fs.statSync(path.join(dir, f)).mtimeMs, note = (r, big) => { if (o) { o.log = r.n; o.logT = r.last; o.logB = r.bad + r.cut; if (big) o.logG = big.n; } };
  const has = CL && log && CL.list(log).length > 0, L = baks(dir), P = has ? (() => { try { return CL.plan(log); } catch (e) { return null; } })() : null;
  // บันทึกหยุดไปก่อนทำไฟล์สำรอง (ดิสก์เต็ม ถูกปิดไว้) ของในบันทึกเก่ากว่า เล่นทับจะพาเซฟถอยหลัง ต้องไม่ใช้ 10 นาที = เวลาที่ไฟล์สำรองใช้บีบ
  const newer = f => { try { return (P ? P.last : CL.last(log)) > mt(f) - 600000; } catch (e) { return false; } };
  if (P && (!L.length || newer(L[0]))) { const t2 = tmp + '2'; let d = null; try {
    gone(tmp); d = newDb(tmp); d.exec(FAST); const r = CL.play(d, log, P); let from = ''; for (const f of L) try { if (!await open(f, t2)) continue; from = f; break; } catch (e) { }
    if (from) { d.exec("ATTACH '" + t2.replace(/'/g, "''") + "' AS b"); d.exec('BEGIN'); const cp = d.prepare('INSERT OR IGNORE INTO main.kv SELECT k,v FROM b.kv WHERE k>? AND k<? ORDER BY k'); for (const t of r.skip) cp.run(t + '/', t + '0'); d.exec('COMMIT'); d.exec('DETACH b'); } gone(t2);
    const g = CL.play(d, log, CL.range(log, from ? mt(from) - 1800000 : 0, undefined, 1)); if (!(good(d) && rowsOf(d) > 0)) throw new Error('บันทึกใช้ไม่ได้'); note(r, g); d.close(); return from || 'log';
  } catch (e) { try { d.close(); } catch (x) { } gone(t2); } }
  for (const f of L) try { if (!await open(f, tmp)) continue; if (has && newer(f)) try { const d = new DatabaseSync(tmp); try { d.exec(FAST); const r = CL.replay(d, log, mt(f) - 1800000); if (!(good(d) && rowsOf(d) > 0)) throw new Error('บันทึกใช้ไม่ได้'); note(r); } finally { d.close(); } } catch (e) { if (!await open(f, tmp)) continue; } return f; } catch (e) { }
  return '';
}

function check(data, bk) {
  const f = path.join(data, 'game.db'), had = baks(bk).length > 0 || fs.existsSync(path.join(data, 'game.mark')); let z = -1; try { z = fs.statSync(f).size; } catch (e) { if (e.code !== 'ENOENT') return 'perm'; }
  if (z <= 0) return had ? 'missing' : 'new';
  let d; try { d = new DatabaseSync(f); d.exec('PRAGMA busy_timeout=3000'); const r = d.prepare('PRAGMA quick_check(3)').get(); if (String(r && Object.values(r)[0]) !== 'ok') return 'bad'; const t = d.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='kv'").get().n; if (!t || !d.prepare('SELECT 1 AS x FROM kv LIMIT 1').get()) return had ? 'missing' : 'new'; d.exec('BEGIN IMMEDIATE'); d.exec('ROLLBACK'); return 'ok'; }
  catch (e) { const c = (e && e.errcode) & 255; return c === 11 || c === 26 ? 'bad' : c === 5 || c === 6 ? 'busy' : c === 13 ? 'full' : 'perm'; } finally { try { if (d) d.close(); } catch (e) { } }
}
async function fix(data, bk) {
  const t0 = Date.now(), f = path.join(data, 'game.db'), out = f + '.new', tmp = path.join(data, 'heal-base.db'), o = { ok: 0, rows: 0, own: 0, lost: 0, orph: 0, back: 0, people: 0, base: '' };
  let d = null; try {
    d = newDb(out); let s = { n: 0, lost: 1, orph: 0, clash: new Set() }; if (fs.existsSync(f) && fs.statSync(f).size >= 512) try { s = salvage(f, d); } catch (e) { try { d.exec('ROLLBACK'); } catch (x) { } d.exec('DELETE FROM kv'); } if (!s.n) s.lost = Math.max(1, s.lost); /* ไฟล์เปิดได้แต่ไม่มีแถวเลย เท่ากับหายทั้งหมด (B309-06) */ o.own = s.n; o.lost = s.lost; o.orph = s.orph;
    if (s.lost || s.clash.size) o.base = await base(bk, tmp, path.join(data, 'copy'), o); // อ่านไฟล์เดิมได้ครบทุกแถว ไม่ต้องใช้ไฟล์สำรอง เร็วขึ้นและไม่มีทางถอยหลัง
    if (o.base) {
      d.exec("ATTACH '" + tmp.replace(/'/g, "''") + "' AS b"); const bn = d.prepare('SELECT count(*) AS n FROM b.kv').get().n, whole = s.n < bn / 2, bad = new Set([...s.clash].filter(k => k.startsWith('saves/')).map(grpOf)); d.exec('BEGIN');
      const has = d.prepare('SELECT 1 AS x FROM main.kv WHERE k=?'), hasB = d.prepare('SELECT 1 AS x FROM b.kv WHERE k=?'), delG = d.prepare('DELETE FROM main.kv WHERE k>? AND k<?'), cpG = d.prepare('INSERT OR IGNORE INTO main.kv SELECT k,v FROM b.kv WHERE k>? AND k<?'), uids = new Set(), tops = new Set(); for (const r of d.prepare('SELECT k FROM b.kv').iterate()) { const t = topOf(r.k); tops.add(t); if (t === 'saves') uids.add(grpOf(r.k)); }
      for (const g of uids) { const j = !!has.get(g + '/js'), t = !!has.get(g + '/t'); if (!hasB.get(g + '/js') || (j && !bad.has(g) && (t || !hasB.get(g + '/t')))) continue; delG.run(g + '/', g + '0'); o.back += Number(cpG.run(g + '/', g + '0').changes); o.people++; }
      if (s.lost) for (const t of tops) if (t !== 'saves' && (whole || KEEP.has(t))) o.back += Number(cpG.run(t + '/', t + '0').changes);
      d.exec('COMMIT'); d.exec('DETACH b');
    }
    o.rows = rowsOf(d); const ic = d.prepare('PRAGMA integrity_check(1)').get(); o.ok = o.rows > 0 && String(Object.values(ic)[0]) === 'ok' ? 1 : 0;
  } catch (e) { o.err = String(e && e.message || e).slice(0, 120); o.ok = 0; } finally { try { d.close(); } catch (e) { } for (const x of ['', '-wal', '-shm', '-journal']) fs.rmSync(tmp + x, { force: true }); }
  if (o.ok) { const h = fs.openSync(out, 'r+'); fs.fsyncSync(h); fs.closeSync(h); } else fs.rmSync(out, { force: true }); o.ms = Date.now() - t0; return o;
}
module.exports = { Raw, salvage, newDb, check, fix, baks, KEEP };
if (require.main === module) { const [, , a, data, bk] = process.argv; if (a === 'check') { console.log(check(data, bk || '')); } else if (a === 'fix') fix(data, bk || '').catch(e => ({ ok: 0, err: String(e && e.message || e).slice(0, 120) })).then(o => { console.log(JSON.stringify(o)); process.exit(o.ok ? 0 : 1); }); else { console.error('ใช้ check หรือ fix'); process.exit(2); } }
