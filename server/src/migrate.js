'use strict';
// ตัวย้ายข้อมูลจาก Realtime Database เข้าที่เก็บของเซิร์ฟเวอร์ไทย (รอบ 267 ขั้นที่ 3 ส่วนที่ 1) ไม่ถูกโหลดโดยตัวเกม และไม่ถูกโหลดโดยโปรแกรมเซิร์ฟเวอร์
// อ่านโฟลเดอร์สำรองรูปเดียวกับที่ tools/backup.sh ทำ: ชื่อช่อง.json (ทั้งช่อง) หรือ ชื่อช่อง/ลูก.json (ช่องใหญ่ที่ดึงทีละลูก) แล้วเขียนลงไฟล์ฐานข้อมูลใหม่
// ทุกค่าผ่านตัวแปลง normVal ตัวเดียวกับที่เซิร์ฟเวอร์ใช้กับค่าที่เครื่องผู้เล่นส่งมา (รายการกลายเป็นวัตถุ ตัดค่าว่าง แกะ .value ทิ้ง .priority ตรวจชื่อช่อง) ไม่มีสูตรชุดที่สอง
// ช่องชั่วคราวของเซิร์ฟเวอร์ (DEFAULT_MEM ของ server.js) ไม่ย้าย หลังเขียนแต่ละไฟล์ อ่านกลับจากดิสก์มาเทียบกับต้นทางทันที
// ปลายทางต้องเป็นไฟล์ใหม่เสมอ ตัวนี้ไม่เขียนทับและไม่รวมกับฐานข้อมูลที่มีอยู่แล้ว ผิดแม้ไฟล์เดียว ไม่เหลือไฟล์ปลายทาง (ได้ทั้งหมดหรือไม่ได้เลย)
// ผลที่พิมพ์มีแต่ชื่อช่องชั้นบนสุด รหัสข้อผิดพลาด และตัวเลข ห้ามพิมพ์ชื่อลูก (รหัสบัญชี) ค่า หรือข้อความของข้อผิดพลาด เพราะบันทึกของ GitHub Actions ในคลังสาธารณะเปิดอ่านได้ทุกคน
// ใช้: node --no-warnings server/src/migrate.js โฟลเดอร์สำรอง ไฟล์ฐานข้อมูลใหม่ [--skip=ช่อง,ช่อง] [--summary=ไฟล์]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { normVal, checkKey, deepEq, hashVal } = require('./core');
const { SqlStore, Store } = require('./store');
const { DEFAULT_MEM } = require('./server');

class MigError extends Error { constructor(code) { super(code); this.code = code; } }
const byStr = (a, b) => a < b ? -1 : a > b ? 1 : 0;

// รายการต้นทาง เรียงตามชื่อช่องและชื่อลูก (เรียงจากชื่อจริง ไม่ใช่ชื่อไฟล์ ผลจึงเท่ากันไม่ว่าช่องนั้นมาเป็นไฟล์เดียวหรือแยกไฟล์)
function listSource(dir) {
  const seen = new Map(); let ignored = 0;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name), st = fs.statSync(full);
    let top, files;
    if (st.isDirectory()) {
      top = name; files = [];
      for (const c of fs.readdirSync(full)) {
        const cf = path.join(full, c), cs = fs.statSync(cf);
        if (!cs.isFile() || !c.endsWith('.json') || c.length < 6) throw new MigError('layout');
        files.push({ child: c.slice(0, -5), file: cf, bytes: cs.size });
      }
      files.sort((a, b) => byStr(a.child, b.child));
    } else if (st.isFile() && name.endsWith('.json') && name.length > 5) {
      if (name === 'manifest.json') continue;
      top = name.slice(0, -5); files = [{ child: null, file: full, bytes: st.size }];
    } else { ignored++; continue; }
    if (seen.has(top)) throw new MigError('layout');
    seen.set(top, { top, split: st.isDirectory(), files });
  }
  return { tops: [...seen.values()].sort((a, b) => byStr(a.top, b.top)), ignored };
}

// นับลักษณะของข้อมูลดิบ (ก่อนแปลง) ไว้รายงาน
function scan(v, st, d) {
  if (v === null || v === undefined) return;
  if (typeof v !== 'object') { if (typeof v === 'string' && v.length > st.maxStr) st.maxStr = v.length; return; }
  if (d > st.depth) st.depth = d;
  if (Array.isArray(v)) { st.arrays++; for (let i = 0; i < v.length; i++) scan(v[i], st, d + 1); return; }
  for (const k of Object.keys(v)) { if (k === '.priority') { st.prio++; continue; } if (k === '.value') st.wrapped++; scan(v[k], st, d + 1); }
}
const leaves = v => { if (v === null) return 0; if (typeof v !== 'object') return 1; let n = 0; for (const k in v) n += leaves(v[k]); return n; };

// อ่านกลับจากดิสก์แล้วเทียบกับค่าที่ตั้งใจเขียน ทีละลูก (ไม่ต่อข้อความยักษ์ ไม่กินหน่วยความจำเกินลูกเดียว) คืนจำนวนจุดที่ไม่ตรง
function verifyAt(q, p, v) {
  if (v === null || typeof v !== 'object') return deepEq(q.get(p), v) ? 0 : 1;
  const ks = Object.keys(v), have = new Set(q.keys(p));
  let bad = have.size === ks.length ? 0 : 1;
  for (const k of ks) { if (!have.has(k) || !deepEq(q.get(p.concat(k)), v[k])) bad++; }
  return bad;
}

// ลายนิ้วมือรวม คิดทีละลูกของช่อง ลูกที่ใหญ่เกินกว่าจะต่อเป็นข้อความเดียวได้ ลงไปคิดทีละหลาน
function fpAdd(h, p, v) {
  if (v !== null && typeof v === 'object') {
    let s; try { s = hashVal(v); } catch (e) { for (const k of Object.keys(v).sort()) fpAdd(h, p + '/' + k, v[k]); return; }
    h.update(p + '=' + s + '\n');
  } else h.update(p + '=' + hashVal(v) + '\n');
}

function rulesTops(file) {
  try {
    const t = fs.readFileSync(file, 'utf8'); let j;
    try { j = JSON.parse(t); } catch (e) { j = JSON.parse(t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/mg, '')); }
    return new Set(Object.keys(j.rules).filter(k => k[0] !== '.' && k[0] !== '$'));
  } catch (e) { return null; }
}
const cleanup = f => { for (const x of [f, f + '-wal', f + '-shm']) { try { fs.rmSync(x, { force: true }); } catch (e) { } } };
const errCode = e => e instanceof SyntaxError ? 'json' : (e && typeof e.code === 'string' && /^[A-Za-z_]{1,40}$/.test(e.code) ? e.code : 'read');

function importDir(dir, dbFile, o) {
  o = o || {};
  const memTops = new Set(o.memTops || DEFAULT_MEM), skip = new Set(o.skip || []), now = Date.now();
  const part = dbFile + '.part';
  if (fs.existsSync(dbFile) || fs.existsSync(part)) throw new MigError('target_exists');
  const src = listSource(dir);
  const R = { ok: false, tops: [], skipped: [], errors: [], ignored: src.ignored, noRule: null, files: 0, bytes: 0, leaves: 0, rows: 0, bad: 0, viewOk: false, fp: '', dbBytes: 0 };
  const q = new SqlStore(part), h = crypto.createHash('sha256');
  try {
    for (const t of src.tops) {
      if (memTops.has(t.top) || skip.has(t.top)) { R.skipped.push(t.top); continue; }
      const row = { top: t.top, files: t.files.length, bytes: 0, leaves: 0, empty: 0, arrays: 0, prio: 0, wrapped: 0, maxStr: 0, depth: 0, bad: 0 };
      R.tops.push(row);
      for (const f of t.files) {
        row.bytes += f.bytes;
        try {
          checkKey(t.top); if (f.child !== null) checkKey(f.child);
          const p = f.child === null ? [t.top] : [t.top, f.child];
          let raw = JSON.parse(fs.readFileSync(f.file, 'utf8'));
          const v = normVal(raw, now, null, p.length);
          scan(raw, row, 0); raw = null;
          if (v === null) { row.empty++; continue; }
          q.apply([{ p, v }]);
          row.bad += verifyAt(q, p, v);
          row.leaves += leaves(v);
          if (f.child === null && typeof v === 'object') { for (const k of Object.keys(v).sort()) fpAdd(h, t.top + '/' + k, v[k]); }
          else fpAdd(h, p.join('/'), v);
        } catch (e) { row.bad++; R.errors.push({ top: t.top, code: errCode(e) }); }
      }
      R.files += row.files; R.bytes += row.bytes; R.leaves += row.leaves; R.bad += row.bad;
    }
    R.rows = q.count();
    q.db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); q.close();
    // เปิดแบบเดียวกับที่โปรแกรมเซิร์ฟเวอร์เปิด: ช่องชั้นบนสุดที่เห็นต้องตรงกับที่ย้ายมาพอดี
    const S2 = new Store({ file: part, memTops: [...memTops] });
    const want = R.tops.filter(r => r.leaves > 0).map(r => r.top).sort(), got = S2.keys([]).sort();
    S2.close();
    R.viewOk = want.join('\u0001') === got.join('\u0001');
    let walLeft = false; try { walLeft = fs.statSync(part + '-wal').size > 0; } catch (e) { }
    const rt = rulesTops(o.rulesFile || path.join(__dirname, '..', '..', 'firebase.rules'));
    R.noRule = rt ? R.tops.map(r => r.top).filter(k => !rt.has(k)) : null;
    R.fp = h.digest('hex');
    R.ok = R.bad === 0 && R.errors.length === 0 && R.rows === R.leaves && R.viewOk && !walLeft;
  } catch (e) { try { q.close(); } catch (x) { } cleanup(part); throw e; }
  if (!R.ok) { cleanup(part); return R; }
  fs.renameSync(part, dbFile); cleanup(part);
  // ตรวจไฟล์ปลายทางจริงอีกครั้งหลังเปลี่ยนชื่อ
  const q3 = new SqlStore(dbFile); const n3 = q3.count(); q3.db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); q3.close();
  if (n3 !== R.rows) { R.ok = false; cleanup(dbFile); return R; }
  R.dbBytes = fs.statSync(dbFile).size;
  return R;
}

const mb = n => (n / 1048576).toFixed(1);
function report(R) {
  const sum = k => R.tops.reduce((a, r) => a + r[k], 0), max = k => R.tops.reduce((a, r) => Math.max(a, r[k]), 0);
  const L = ['## ย้ายข้อมูลเข้าที่เก็บของเซิร์ฟเวอร์ไทย: ' + (R.ok ? 'ผ่าน' : 'ไม่ผ่าน'), ''];
  L.push('- ช่องที่ย้าย ' + R.tops.length + ' ช่อง ไฟล์ต้นทาง ' + R.files + ' ไฟล์ ขนาดต้นทาง ' + mb(R.bytes) + ' เมกะไบต์');
  L.push('- ค่าทั้งหมด ' + R.leaves + ' ค่า แถวในฐานข้อมูล ' + R.rows + ' แถว (ต้องเท่ากัน)');
  L.push('- จุดที่อ่านกลับไม่ตรง ' + R.bad + ' จุด ข้อผิดพลาด ' + R.errors.length + ' รายการ ช่องชั้นบนสุดตรงกัน ' + (R.viewOk ? 'ใช่' : 'ไม่'));
  L.push('- รายการ (array) ' + sum('arrays') + ' จุด ค่าที่มี .priority ' + sum('prio') + ' จุด ค่าที่ห่อด้วย .value ' + sum('wrapped') + ' จุด ไฟล์ที่ว่าง ' + sum('empty') + ' ไฟล์');
  L.push('- ข้อความยาวที่สุด ' + max('maxStr') + ' ตัวอักษร ซ้อนลึกที่สุด ' + max('depth') + ' ชั้น ของในโฟลเดอร์ที่ไม่ใช่ไฟล์ข้อมูล ' + R.ignored + ' ชิ้น');
  L.push('- ข้าม (ช่องชั่วคราวหรือสั่งข้าม): ' + (R.skipped.length ? R.skipped.join(' ') : 'ไม่มี'));
  L.push('- ช่องที่ไม่มีในไฟล์กฎ: ' + (R.noRule === null ? 'ไม่ได้เทียบ (อ่านไฟล์กฎไม่ได้)' : R.noRule.length ? R.noRule.join(' ') : 'ไม่มี'));
  if (R.ok) L.push('- ขนาดไฟล์ฐานข้อมูล ' + mb(R.dbBytes) + ' เมกะไบต์ ลายนิ้วมือรวม ' + R.fp.slice(0, 16));
  if (R.errors.length) { const m = new Map(); for (const e of R.errors) { const k = e.top + ' ' + e.code; m.set(k, (m.get(k) || 0) + 1); } L.push('- ข้อผิดพลาด (ช่อง รหัส จำนวน): ' + [...m].map(x => x[0] + ' ' + x[1]).join(' / ')); }
  L.push('', '| ช่อง | ไฟล์ | เมกะไบต์ | ค่า | ไฟล์ว่าง | ไม่ตรง |', '|---|---|---|---|---|---|');
  for (const r of R.tops) L.push('| ' + r.top + ' | ' + r.files + ' | ' + mb(r.bytes) + ' | ' + r.leaves + ' | ' + r.empty + ' | ' + r.bad + ' |');
  return L;
}

if (require.main === module) {
  const a = process.argv.slice(2), pos = a.filter(x => !x.startsWith('--')), opt = n => { const f = a.find(x => x.startsWith('--' + n + '=')); return f ? f.slice(n.length + 3) : null; };
  if (pos.length !== 2) { console.log('ใช้: node --no-warnings server/src/migrate.js โฟลเดอร์สำรอง ไฟล์ฐานข้อมูลใหม่ [--skip=ช่อง,ช่อง] [--summary=ไฟล์]'); process.exit(2); }
  let R;
  try { R = importDir(pos[0], pos[1], { skip: (opt('skip') || '').split(',').filter(Boolean) }); }
  catch (e) { console.log('ไม่ผ่าน: ' + (e instanceof MigError ? e.code : 'crash ' + errCode(e))); process.exit(1); }
  const L = report(R); console.log(L.join('\n'));
  const sf = opt('summary'); if (sf) { try { fs.appendFileSync(sf, L.join('\n') + '\n'); } catch (e) { } }
  process.exit(R.ok ? 0 : 1);
}

module.exports = { importDir, listSource, report, MigError, verifyAt, leaves };
