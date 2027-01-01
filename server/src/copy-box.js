'use strict';
// ผู้จดสำเนาเซฟระหว่างวัน (รอบ 386) เป็นโปรแกรมแยกจากเกม เซิร์ฟเวอร์เป็นคนเปิดและปิด (copy.js) ห้ามรันเอง ได้แรงประมวลผลที่เหลือจากเกมเท่านั้น
// รับแค่ชื่อช่องที่เพิ่งถูกเขียน แล้วอ่านค่าจริงจากดิสก์เอง (เปิดแบบอ่านอย่างเดียว) เขียนได้เฉพาะโฟลเดอร์บันทึก เกมไม่รอมัน มันล้มเกมไม่กระทบ
// เปิดครั้งแรกทุกครั้งจดทุกช่องหนึ่งรอบ (เว้นกองสำรองเซฟเก่ากับคลังเพลงซึ่งใหญ่และอยู่ในไฟล์สำรองรายวันแล้ว) ช่วงที่มันไม่ได้ทำงานจึงไม่เป็นรู
// บอกกลับว่าจดถึงชุดไหนหลังลงดิสก์จริงแล้วเท่านั้น เซิร์ฟเวอร์เก็บชื่อช่องไว้จนกว่าจะได้คำตอบนี้
const fs = require('fs'), path = require('path'), { DatabaseSync } = require('node:sqlite'), L = require('./copylog');
const W = Object.assign({ every: 30000, full: 6 * 3600000, big: ['svbak', 'clip'], chunk: 6 * 1048576, hours: 48, capMb: 3000, low: 12, stop: 6 }, JSON.parse(process.argv[2])), send = m => { try { if (process.connected) process.send(m); } catch (e) { } };
let d = null, q = null, seq = 0, got = 0, fd = -1, fn = '', over = false, busy = false, first = true, fullT = 0, failN = 0, trimT = 0, room = true, mb = 0; const dirty = new Set();
const open = () => { if (d) return; d = new DatabaseSync(W.db, { readOnly: true }); d.exec('PRAGMA busy_timeout=2000'); const P = s => d.prepare(s); q = { one: P('SELECT v FROM kv WHERE k=?'), range: P('SELECT k,v FROM kv WHERE k>? AND k<? ORDER BY k'), next: P('SELECT k FROM kv WHERE k>=? ORDER BY k LIMIT 1') }; };
const shut = () => { try { if (d) d.close(); } catch (e) { } d = q = null; };
// ค่าบนดิสก์เป็น JSON เสมอ อ่านแล้วไม่ใช่ = ไฟล์เสีย ห้ามจดของเสียทับของดี
const good = v => { try { JSON.parse(v); return true; } catch (e) { return false; } };
const tops = () => { const O = []; let r = q.next.get(''); while (r) { const i = r.k.indexOf('/'), t = i < 0 ? r.k : r.k.slice(0, i); O.push(t); r = q.next.get(i < 0 ? r.k + '\u0000' : t + '0'); } return [...new Set(O)]; };
// แม่ถูกจดทั้งกิ่งแล้ว ลูกไม่ต้องจดซ้ำ
const roots = S => { const A = [...S].sort(), O = []; for (const k of A) { let up = false; for (let i = k.indexOf('/'); i > 0; i = k.indexOf('/', i + 1)) if (S.has(k.slice(0, i))) { up = true; break; } if (!up) O.push(k); } return O; };
function put(t, o) { const f = L.nameOf(t); if (f !== fn) { if (fd >= 0) fs.closeSync(fd); fd = -1; fd = L.openTail(path.join(W.dir, f)); fn = f; } const b = L.pack(t, o); let i = 0; while (i < b.length) i += fs.writeSync(fd, b, i); return b.length; }
// จดหนึ่งชุด: อ่านทุกช่องในภาพเดียวกัน เขียนถึงดิสก์จริงก่อนบอกว่าเสร็จ
// ชุดเต็มทุกครั้งที่เปิดและทุก 6 ชั่วโมง ตัวกู้เริ่มจากชุดเต็มล่าสุดเสมอ เวลากู้จึงไม่โตตามความยาวของบันทึก (B386-06)   กองใหญ่แยกเป็นชุดของมันเอง
function snap() {
  const t = Date.now(), all = first || t - fullT > W.full || t < fullT; open(); let n = 0, kb = 0, rows = 0; const big = k => W.big.includes(k.split('/')[0]);
  const set = (K, x) => { let D = [], R = [], z = 0, a = 1; const out = m => { kb += put(t, Object.assign({ a, m, D, R }, x)); a = 0; D = []; R = []; z = 0; n++; };
    for (const k of K) { const e = [k, 0]; D.push(e); const one = q.one.get(k); const add = r => { if (!good(r.v)) throw Object.assign(new Error('แถวเสีย'), { errcode: 11 }); e[1] = 1; if (z > W.chunk) { out(1); } R.push([r.k, r.v]); z += r.k.length + r.v.length; rows++; }; if (one) add({ k, v: one.v }); for (const r of q.range.iterate(k + '/', k + '0')) add(r); }
    out(0); };
  d.exec('BEGIN'); try { const S = [...dirty], B = roots(new Set(S.filter(big))), K = all ? tops().filter(x => !W.big.includes(x)) : roots(new Set(S.filter(k => !big(k)))); if (all) set(K, { f: W.big }); else if (K.length) set(K); if (B.length) set(B, { b: 1 }); } finally { try { d.exec('COMMIT'); } catch (e) { } shut(); } // เปิดไฟล์เฉพาะตอนอ่าน ไม่ค้างไว้ เกมปิดหรือเปลี่ยนไฟล์ฐานข้อมูลได้เหมือนไม่มีโปรแกรมนี้ (B386-05)
  first = false; if (all) fullT = t; /* put เขียนแบบถึงดิสก์จริงก่อนกลับมา (copylog.js openTail) */ return { t, n, kb: Math.round(kb / 1024), rows, all: all ? 1 : 0 };
}
// เก็บย้อนหลังตามชั่วโมงที่กำหนด ที่ใกล้เต็มเก็บแค่พอต่อจากไฟล์สำรองรายวัน ที่เหลือน้อยมากหยุดจด เซฟจริงของผู้เล่นสำคัญกว่า
function trim(now) {
  trimT = now; let free = 100; try { const s = fs.statfsSync(W.dir); free = s.bavail / s.blocks * 100; } catch (e) { } room = free >= W.stop; const F = L.list(W.dir).map(f => { let z = 0; try { z = fs.statSync(path.join(W.dir, f)).size; } catch (e) { } return [f, L.hourOf(f), z]; }); let sum = F.reduce((a, x) => a + x[2], 0); const keep = (free < W.low ? 30 : W.hours) * L.HOUR;
  for (const [f, h, z] of F) { if (f === fn) break; if (now - h > keep || sum > W.capMb * 1048576 || (!room && now - h > 2 * L.HOUR)) { try { fs.rmSync(path.join(W.dir, f), { force: true }); sum -= z; } catch (e) { } } } mb = Math.round(sum / 104857.6) / 10;
}
function tick(end) {
  if (busy) return; busy = true; const upto = got;
  try {
    const now = Date.now(); if (now - trimT > 600000) trim(now); if (!room) { dirty.clear(); first = true; send({ done: upto, t: 0, full: 1, mb }); return; }
    if (!first && !dirty.size && now - fullT <= W.full) { send({ done: upto, hb: 1, mb }); return; }
    const r = snap(); dirty.clear(); failN = 0; send(Object.assign({ done: upto, mb }, r));
  } catch (e) { failN++; shut(); if (fd >= 0) { try { fs.closeSync(fd); } catch (x) { } fd = -1; fn = ''; } send({ err: String(e && e.message || e).slice(0, 160), code: e && e.errcode, mb }); if (!end) setTimeout(() => { if (!over) tick(); }, Math.min(5000, W.every)); if (!end && failN >= 5) { console.error(e && e.stack || e); process.exit(5); } } finally { busy = false; }
}
const quit = () => { if (over) return; over = true; clearInterval(iv); tick(true); shut(); process.exit(0); };
process.on('disconnect', quit); for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { }); /* ระบบสั่งปิดทั้งชุดพร้อมกัน รอให้เกมตัดสายก่อน จึงได้ชุดสุดท้ายจริง เกมตายเมื่อไรสายขาดเองเสมอ */ process.on('uncaughtException', e => { console.error(e && e.stack || e); process.exit(4); });
process.on('message', m => { if (!m || typeof m !== 'object') return; if (Array.isArray(m.k)) { for (const k of m.k) if (typeof k === 'string' && k) dirty.add(k); if (Number.isFinite(m.n)) got = m.n; } if (m.now) tick(); });
const iv = setInterval(() => tick(), W.every); setTimeout(() => { if (!over) tick(); }, Math.min(2000, W.every)); send({ up: 1 });
