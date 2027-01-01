'use strict';
// บันทึกสำเนาเซฟระหว่างวัน (รอบ 386 ผู้บงการสั่ง 1 ม.ค. 2570 21:27) รูปแบบไฟล์ เขียน อ่าน และเล่นซ้ำ ใช้ร่วมกันโดยผู้จด (copy-box.js) กับผู้กู้ (heal.js)
// เดิมไฟล์สำรองมีวันละครั้ง ฐานข้อมูลเสียเมื่อไรส่วนที่กู้จากไฟล์เดิมไม่ได้ต้องถอยไปถึงเมื่อวาน ตอนนี้ทุก 30 วินาทีจดค่าล่าสุดของทุกช่องที่เพิ่งเปลี่ยน เล่นซ้ำต่อจากไฟล์สำรองรายวันแล้วได้สภาพล่าสุด
// ไฟล์ w-ปปปปดดววชช.ipl (ชั่วโมง UTC) ต่อท้ายอย่างเดียว หนึ่งก้อน = หัว 32 ไบต์ [คำหน้า 4, ป้าย 1, ความยาว 3, เวลา 8, ลายนิ้วมือ 16] ตามด้วย gzip ของ {a, m, D:[[ช่อง, มีของไหม]], R:[[ช่อง, ค่า]], f:[กองที่ชุดเต็มไม่ได้จด], b:1 ชุดของกองใหญ่}
//   D คือช่องที่ต้องล้างทั้งกิ่งก่อน R คือแถวที่มีจริงตอนนั้น ค่าเก็บเป็นข้อความเดียวกับบนดิสก์ทุกตัวอักษร   a 1 = ต้นชุด  m 1 = ยังไม่จบชุด ต้องมีก้อนต่อไปจนเจอ m 0 จึงใช้ได้ทั้งชุด ขาดกลางทางทิ้งทั้งชุด
// เล่นซ้ำจากจุดไหนก็ได้ที่เก่ากว่าหรือเท่ากับไฟล์ตั้งต้น ผลสุดท้ายเหมือนกัน เพราะทุกก้อนเก็บค่าจริงของช่อง ไม่ใช่ส่วนต่าง
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const MAGIC = Buffer.from('IPL1'), HEAD = 32, MAX = 16 * 1048576 - 1, HOUR = 3600000, RX = /^w-(\d{4})(\d\d)(\d\d)(\d\d)\.ipl$/;
const sum = (h, z) => crypto.createHash('sha256').update(h).update(z).digest().subarray(0, 16); // รวมป้าย ความยาว และเวลา
const nameOf = t => 'w-' + new Date(t).toISOString().slice(0, 13).replace(/[-T]/g, '') + '.ipl';
const hourOf = f => { const m = RX.exec(f); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4]) : NaN; };
const list = dir => { try { return fs.readdirSync(dir).filter(f => RX.test(f)).sort(); } catch (e) { return []; } };
// ป้ายของก้อนอยู่ในไบต์บนของช่องความยาว: 1 ต้นชุด  2 ยังไม่จบชุด  4 ชุดเต็ม (แทนทุกช่องยกเว้นกองใหญ่ใน o.f)  8 ชุดของกองใหญ่   หาชุดเต็มล่าสุดได้โดยไม่ต้องคลาย
function pack(t, o) { const z = zlib.gzipSync(JSON.stringify(o), { level: 1 }), h = Buffer.alloc(HEAD); MAGIC.copy(h); h.writeUInt32BE(z.length, 4); h[4] = (o.a ? 1 : 0) | (o.m ? 2 : 0) | (o.f ? 4 : 0) | (o.b ? 8 : 0); h.writeDoubleBE(t, 8); if (z.length > MAX) throw new Error('ก้อนใหญ่เกิน'); sum(h.subarray(4, 16), z).copy(h, 16); return Buffer.concat([h, z]); }
// อ่านก้อนที่ตำแหน่ง i คืน null เมื่อไม่ใช่ก้อนที่สมบูรณ์
function at(b, i) { if (i + HEAD > b.length || !b.subarray(i, i + 4).equals(MAGIC)) return null; const n = b.readUInt32BE(i + 4) & 0xffffff, t = b.readDoubleBE(i + 8), e = i + HEAD + n; if (!n || n > MAX || e > b.length || !Number.isFinite(t) || !sum(b.subarray(i + 4, i + 16), b.subarray(i + HEAD, e)).equals(b.subarray(i + 16, i + 32))) return null; return { t, w: b[i + 4], i, z: b.subarray(i + HEAD, e), end: e }; }
// ทุกก้อนที่ใช้ได้ของไฟล์หนึ่ง ก้อนเสียข้ามไปหาก้อนถัดไป bad = เจอช่วงที่เสียกี่ช่วง end = จบก้อนสุดท้ายที่ใช้ได้ตรงไหน
function frames(b) { const L = []; let i = 0, bad = 0, end = 0, hole = false; while (i < b.length) { const f = at(b, i); if (f) { f.hole = hole; hole = false; L.push(f); i = end = f.end; continue; } if (!hole) bad++; hole = true; const j = b.indexOf(MAGIC, i + 1); if (j < 0) break; i = j; } return { L, bad, end }; }
// เปิดไฟล์ไว้ต่อท้าย ท้ายไฟล์ที่เขียนไม่จบ (ไฟดับกลางทาง) ตัดทิ้งก่อน ก้อนใหม่จึงไม่ไปต่อหลังเศษ
// O_DSYNC: คำสั่งเขียนกลับมาเมื่อถึงดิสก์จริงแล้ว ใช้แทน fdatasync ซึ่งโปรแกรมที่จำกัดสิทธิ์ (--permission) เรียกไม่ได้ (B386-01)
const C = fs.constants, FL = C.O_WRONLY | C.O_APPEND | C.O_CREAT | (C.O_DSYNC || 0);
function openTail(f) { const fd = fs.openSync(f, FL, 0o600); try { if (fs.fstatSync(fd).size) { const b = fs.readFileSync(f), e = frames(b).end; if (e < b.length) fs.ftruncateSync(fd, e); } } catch (e) { fs.closeSync(fd); throw e; } return fd; }
// เวลาของก้อนสุดท้าย 0 = ยังไม่มี
function last(dir) { const L = list(dir); for (let i = L.length - 1; i >= 0; i--) { let b; try { b = fs.readFileSync(path.join(dir, L[i])); } catch (e) { continue; } const F = frames(b).L; if (F.length) return F[F.length - 1].t; } return 0; }
// ชุดที่ครบของไฟล์หนึ่ง (ชุดหนึ่งอยู่ในไฟล์เดียวเสมอ) ชุดที่ขาดต้น ขาดกลาง หรือขาดท้าย ไม่ใช้ทั้งชุด
function setsOf(dir, f, o) {
  let b; try { b = fs.readFileSync(path.join(dir, f)); } catch (e) { o.bad++; return []; } const R = frames(b), O = []; o.bad += R.bad; let S = null;
  for (const x of R.L) { if (x.hole && S) { S = null; o.cut++; } if (x.w & 1) { if (S) o.cut++; S = { f, t: x.t, full: !!(x.w & 4), big: !!(x.w & 8), at: [] }; } else if (!S) continue; S.at.push(x.i); if (!(x.w & 2)) { O.push(S); S = null; } }
  if (S) o.cut++; return O;
}
// ชุดเต็มล่าสุดกับทุกชุดหลังจากนั้น (ไม่รวมกองใหญ่) null = ไม่มีชุดเต็มที่ครบ   อ่านจากไฟล์ใหม่ไปเก่า เจอแล้วหยุด
function plan(dir, to) { const o = { bad: 0, cut: 0, sets: [], last: 0 }, hi = to === undefined ? Infinity : to, L = list(dir); for (let i = L.length - 1; i >= 0; i--) { if (hourOf(L[i]) > hi) continue; const A = setsOf(dir, L[i], o).filter(s => !s.big && s.t <= hi); let k = A.length - 1; while (k >= 0 && !A[k].full) k--; o.sets = (k < 0 ? A : A.slice(k)).concat(o.sets); if (k >= 0) { o.last = o.sets[o.sets.length - 1].t; return o; } } return null; }
// ทุกชุดในช่วงเวลา big 1 = เฉพาะกองใหญ่
function range(dir, from, to, big) { const o = { bad: 0, cut: 0, sets: [], last: 0 }, hi = to === undefined ? Infinity : to; for (const f of list(dir)) { if (hourOf(f) + HOUR < from - HOUR || hourOf(f) > hi) continue; for (const s of setsOf(dir, f, o)) if (s.t >= from && s.t <= hi && (!big || s.big)) o.sets.push(s); } if (o.sets.length) o.last = o.sets[o.sets.length - 1].t; return o; }
// เขียนชุดลงฐานข้อมูล d ตามลำดับ คลายทีละก้อน ไม่ถือทั้งชุดไว้ในหน่วยความจำ คืน {n ก้อน, rows แถว, last เวลาชุดสุดท้าย, skip กองที่ชุดเต็มไม่ได้จด}
function play(d, dir, A) {
  const o = { n: 0, rows: 0, last: 0, bad: A.bad, cut: A.cut, skip: [] }, P = s => d.prepare(s), put = P('INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)'), del = P('DELETE FROM kv WHERE k=?'), delR = P('DELETE FROM kv WHERE k>? AND k<?'), nx = P('SELECT k FROM kv WHERE k>=? ORDER BY k LIMIT 1'); let fn = '', b = null;
  for (const s of A.sets) {
    if (s.f !== fn) { b = fs.readFileSync(path.join(dir, s.f)); fn = s.f; } d.exec('BEGIN');
    for (const i of s.at) {
      const x = at(b, i), j = JSON.parse(zlib.gunzipSync(x.z, { maxOutputLength: 512 * 1048576 }).toString('utf8')); o.n++;
      if (j.a && j.f) { o.skip = j.f; let r = nx.get(''); while (r) { const c = r.k.indexOf('/'), t = c < 0 ? r.k : r.k.slice(0, c); if (!j.f.includes(t)) { del.run(t); delR.run(t + '/', t + '0'); } r = nx.get(c < 0 ? r.k + '\u0000' : t + '0'); } }
      for (const [k, has] of j.D) { if (!s.full) { del.run(k); delR.run(k + '/', k + '0'); } if (has) { const a = k.split('/'); for (let c = 1; c < a.length; c++) del.run(a.slice(0, c).join('/')); } } for (const [k, v] of j.R) { put.run(k, v); o.rows++; }
    }
    d.exec('COMMIT'); o.last = s.t;
  }
  return o;
}
// เล่นซ้ำทุกชุดในช่วงลงฐานข้อมูลที่มีของอยู่แล้ว
const replay = (d, dir, from, to) => play(d, dir, range(dir, from, to));
module.exports = { pack, at, frames, openTail, last, list, nameOf, hourOf, plan, range, play, replay, HEAD, HOUR };
// ใช้เอง: node copylog.js replay ไฟล์ฐานข้อมูล โฟลเดอร์บันทึก ตั้งแต่(มิลลิวินาที) ถึง(ไม่ใส่ก็ได้)    node copylog.js show โฟลเดอร์บันทึก
if (require.main === module) { const [, , a, x, y, z, w] = process.argv; if (a === 'show') { for (const f of list(x)) { const R = frames(fs.readFileSync(path.join(x, f))); console.log(f, 'ก้อน', R.L.length, 'เสีย', R.bad); } } else if (a === 'replay') { const { DatabaseSync } = require('node:sqlite'), d = new DatabaseSync(x); console.log(JSON.stringify(replay(d, y, +z || 0, w === undefined ? undefined : +w))); d.close(); } else { console.error('ใช้ show หรือ replay'); process.exit(2); } }
