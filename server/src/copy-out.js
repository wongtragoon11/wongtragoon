'use strict';
// ตัดสำเนาของสำคัญออกนอกเครื่อง (รอบ 386) รันบนเครื่องเซิร์ฟเวอร์ผ่าน ssh จาก copy-offsite.sh โดยส่งไฟล์นี้เข้าทาง stdin จึงใช้ได้แม้เกมบนเครื่องเป็นรุ่นเก่ากว่า
// อ่านอย่างเดียวทุกไฟล์ ไม่หยุดเกม ไม่เขียนอะไรบนเครื่อง อ่านแต่ละไฟล์ในภาพเดียว ปิดไฟล์ก่อนแล้วจึงส่งออก สายช้าไม่ทำให้ไฟล์พักการเขียนของเกมบวม
// ใช้: node --no-warnings - โฟลเดอร์ข้อมูล near money:born:id,items:born:id,realm:born:id    ทุกช่องของเกมเว้นกองสำรองเซฟเก่ากับคลังเพลง และรายการในสมุดที่ใหม่กว่า id นั้น
//      node --no-warnings - โฟลเดอร์ข้อมูล books                                          สมุดทุกเล่มทั้งเล่ม
// ออกทาง stdout เป็น gzip ของบรรทัด JSON: h หัว  k แถวของเกม  b เริ่มสมุด  q คำสั่งสร้างตาราง  t เริ่มตาราง  r แถว  e จบ (มีจำนวนแถวไว้เทียบ ไม่มีบรรทัดนี้ = ไฟล์ขาด)
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { DatabaseSync } = require('node:sqlite');
const [dir, mode, since] = process.argv.slice(2), SKIP = ['svbak', 'clip'], BOOKS = ['money', 'items', 'realm'], from = {}; for (const s of String(since || '').split(',')) { const m = /^(money|items|realm):(\d{1,16}):(\d{1,15})$/.exec(s); if (m) from[m[1]] = { born: +m[2], id: +m[3] }; }
if (!dir || !['near', 'books'].includes(mode)) { console.error('บอก near หรือ books'); process.exit(2); }
const Z = []; let buf = [], n = 0; const flush = () => { if (!buf.length) return; Z.push(zlib.gzipSync(buf.join('\n') + '\n', { level: mode === 'near' ? 6 : 1 })); buf = []; n = 0; }, line = o => { const s = JSON.stringify(o); buf.push(s); n += s.length; if (n > 4194304) flush(); };
const end = { kv: 0, rows: {} }; line(['h', { v: 1, at: Date.now(), mode, skip: SKIP }]);
const open = f => { const d = new DatabaseSync(path.join(dir, f), { readOnly: true }); d.exec('PRAGMA busy_timeout=5000; BEGIN'); return d; }, shut = d => { try { d.exec('COMMIT'); } catch (e) { } d.close(); };
if (mode === 'near') { const d = open('game.db'); try { const nx = d.prepare('SELECT k FROM kv WHERE k>=? ORDER BY k LIMIT 1'), rg = d.prepare('SELECT k,v FROM kv WHERE k>=? AND k<? ORDER BY k'); let r = nx.get(''); while (r) { const i = r.k.indexOf('/'), t = i < 0 ? r.k : r.k.slice(0, i), hi = t + '0'; if (i < 0) { line(['k', r.k, d.prepare('SELECT v FROM kv WHERE k=?').get(r.k).v]); end.kv++; r = nx.get(r.k + '\u0000'); continue; /* ไม่กระโดดไป t/ เพราะ a-b อยู่ระหว่าง a กับ a/ */ } if (!SKIP.includes(t)) for (const x of rg.iterate(t + '/', hi)) { line(['k', x.k, x.v]); end.kv++; } r = nx.get(hi); } } finally { shut(d); } }
for (const b of BOOKS) {
  if (!fs.existsSync(path.join(dir, b + '.db'))) continue; const d = open(b + '.db'); try {
    const c = d.prepare("SELECT n FROM cnt WHERE k='born'").get(), born = c ? c.n : 0, max = (d.prepare('SELECT MAX(id) AS m FROM led').get() || {}).m || 0, F = mode === 'near' && from[b] && from[b].born === born && from[b].id <= max ? from[b].id : 0; let rows = 0;
    line(['b', b, { born, from: F, max }]); const M = d.prepare("SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' AND sql IS NOT NULL ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END, name").all(); for (const x of M) line(['q', x.type, x.name, x.sql]);
    for (const x of M) { if (x.type !== 'table') continue; const q = '"' + x.name.replace(/"/g, '""') + '"', cols = d.prepare('PRAGMA table_info(' + q + ')').all().map(a => a.name); line(['t', x.name, cols]); const s = x.name === 'led' ? d.prepare('SELECT * FROM led WHERE id>? ORDER BY id').iterate(F) : d.prepare('SELECT * FROM ' + q).iterate(); for (const r of s) { line(['r', cols.map(a => { const v = r[a]; if (v instanceof Uint8Array) throw new Error('ช่องเป็นไบต์ ยังไม่รองรับ ' + x.name); return v; })]); rows++; } }
    end.rows[b] = rows;
  } finally { shut(d); }
}
line(['e', end]); flush(); let i = 0; const go = () => { while (i < Z.length) if (!process.stdout.write(Z[i++])) { process.stdout.once('drain', go); return; } process.stdout.end(); }; process.stdout.on('error', () => process.exit(3)); go();
