#!/usr/bin/env node
'use strict';
// ชุดเสียงหลักของเกมเป็นไฟล์แยก (รอบ 406) เดิมฝังเป็นตัวอักษรใน index.html ราว 43 เมกะไบต์ ทุกรุ่นใหม่ผู้เล่นต้องโหลดเสียงเดิมซ้ำทั้งก้อน
// ของจริงอยู่ที่ไหน: เนื้อเสียงอยู่ใน sfxm<ลายนิ้วมือ>.bin ที่รากคลัง รายการอยู่ใน src/soundpack/<ชื่อเดียวกัน>.json ชุดละไฟล์ (สองแชตเพิ่มเสียงพร้อมกันจึงไม่ชนกันตอนรวมงาน)
//   ไฟล์ .bin ชื่อมาจากเนื้อไฟล์ ใส่แล้วห้ามแก้ห้ามลบ ผู้เล่นที่โหลดไว้แล้วใช้ต่อได้ทุกรุ่น และรุ่นก่อนหน้า (prev.html) ยังเรียกใช้ชุดเดิมได้
//   ก้อน sfxm sfxpack muspack ใน index.html เป็นผลที่ build.js เขียนให้ มีแต่รายการ (ชื่อ อยู่ชุดไหน เริ่มตรงไหน ยาวเท่าไร) ไม่มีเนื้อเสียง
// เพิ่มหรือเปลี่ยนเสียง: ทำแบบเดิมทุกอย่าง ใส่ {"b": base64, "d": วินาที, "l": [เริ่มวน, จบวน]} ลงก้อน sfxpack ของ index.html (ตัวฝังเสียง inject*.py ตัวเดิมใช้ได้) แล้วรัน node build.js
//   build.js เรียก absorb() ย้ายเนื้อเสียงออกเป็นชุดใหม่ให้เอง เสียงที่เหมือนของเดิมทุกไบต์ไม่สร้างซ้ำ ชื่อเดิมที่เนื้อเปลี่ยนใช้ของใหม่
// คำสั่ง: node tools/soundpack.js            ตรวจทุกชุด (ออก 0 ผ่าน 1 ไม่ผ่าน)
//         node tools/soundpack.js --rm ชื่อ   เอาเสียงออกจากรายการ
//         node tools/soundpack.js --get ชื่อ ไฟล์ปลายทาง   คัดเสียงออกมาฟัง
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DIR = 'src/soundpack', CUT = 4 * 1024 * 1024, NAME = /^[A-Za-z0-9_]{1,60}$/, FILE = /^sfxm[0-9a-f]{12}\.bin$/, ID = ['sfxm', 'sfxpack', 'muspack'];
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const fnv = u8 => { let h = 0x811c9dc5; for (let i = 0; i < u8.length; i += 7) { h ^= u8[i]; h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); }; // สูตรเดียวกับตัวโหลดในเกม (audio-engine.js)
const tagOf = id => '<script type="application/json" id="' + id + '">', END = Buffer.from('</script>');
// เขียนแบบเดียวกับ json.dumps ของ Python ตัวฝังเสียงเดิมตรวจว่าอ่านแล้วเขียนกลับได้ตรงทุกตัวอักษร
const dump = v => Array.isArray(v) ? '[' + v.map(dump).join(', ') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).map(k => dump(k) + ': ' + dump(v[k])).join(', ') + '}' : JSON.stringify(v).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const isMp3 = b => b.length > 200 && ((b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0));

function block(html, id) { const t = Buffer.from(tagOf(id)), i = html.indexOf(t); if (i < 0) return null; if (html.indexOf(t, i + 1) >= 0) throw new Error('ก้อน ' + id + ' ใน index.html มีมากกว่าหนึ่งที่'); const s = i + t.length, e = html.indexOf(END, s); if (e < 0) throw new Error('ก้อน ' + id + ' ใน index.html ไม่ปิด'); return { at: i, s, e, text: html.slice(s, e) }; }
// รายการทั้งหมดจาก src/soundpack เรียงตามลำดับที่เพิ่ม ชื่อซ้ำใช้ของชุดหลัง (ตำแหน่งเดิมในลำดับ เสียงที่สุ่มจากชุดจึงเรียงเหมือนเดิม)
function load(root) {
  const D = path.join(root, DIR), P = []; if (!fs.existsSync(D)) return { P, E: new Map(), M: new Map(), rm: new Set() };
  for (const f of fs.readdirSync(D).sort()) { if (!/\.json$/.test(f)) continue; let j; try { j = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')); } catch (e) { throw new Error(DIR + '/' + f + ' อ่านไม่ได้ ' + e.message); } j.file = f; P.push(j); }
  P.sort((a, b) => a.at - b.at || (a.f < b.f ? -1 : a.f > b.f ? 1 : 0)); const E = new Map(), M = new Map();
  for (const p of P) { for (const e of p.e || []) E.set(e[0], { f: e[5] || p.f, o: e[1], n: e[2], d: e[3], l: e[4] || null }); for (const m of p.m || []) M.set(m[0] + ' ' + m[1], { f: p.f, o: m[2], n: m[3] }); for (const n of p.x || []) E.delete(n); }
  return { P, E, M };
}
function derive(R) {
  const used = new Set([...R.E.values(), ...R.M.values()].map(e => e.f)), L = R.P.filter(p => p.f && used.has(p.f)), ix = new Map(L.map((p, i) => [p.f, i])), S = {}, M = {};
  for (const [n, e] of R.E) { if (!ix.has(e.f)) throw new Error('เสียง ' + n + ' อ้างชุด ' + e.f + ' ที่ไม่มีในรายการ'); S[n] = { p: ix.get(e.f), o: e.o, n: e.n, d: e.d }; if (e.l) S[n].l = e.l; }
  for (const [k, e] of R.M) { const [i, nt] = k.split(' '); (M[i] = M[i] || {})[nt] = [ix.get(e.f), e.o, e.n]; }
  return { sfxm: dump({ v: 1, packs: L.map(p => [p.f, p.n, p.h]) }), sfxpack: dump(S), muspack: dump(M) };
}
const memo = new Map();
function bin(root, f) { const p = path.join(root, f), k = p + fs.statSync(p).mtimeMs; if (!memo.has(k)) memo.set(k, fs.readFileSync(p)); return memo.get(k); }
// ย้ายเนื้อเสียงที่ยังฝังอยู่ใน index.html ออกเป็นชุดใหม่ คืน { add, rep, meta, same, files } ไม่มีอะไรฝังอยู่ = ไม่ทำอะไร
function absorb(root, html) {
  const r = { add: [], rep: [], meta: [], same: 0, files: [] }, bp = block(html, 'sfxpack'), bm = block(html, 'muspack'); if (!bp) return r;
  const one = (b, w) => { try { return b && b.text.length > 2 ? JSON.parse(b.text.toString('utf8')) : {}; } catch (e) { throw new Error('ก้อน ' + w + ' ใน index.html อ่านไม่ได้ ' + e.message); } }, hasB = b => b && b.text.indexOf('"b"') >= 0;
  const H = hasB(bp) ? one(bp, 'sfxpack') : {}, HM = bm && bm.text.indexOf('": "') >= 0 || bm && bm.text.indexOf('":"') >= 0 ? one(bm, 'muspack') : {}, R = load(root), old = new Map();
  const at = (e) => bin(root, e.f).subarray(e.o, e.o + e.n), key = b => b.length + ':' + sha(b); for (const [n, e] of R.E) { const k = e.n; if (!old.has(k)) old.set(k, []); old.get(k).push([n, e]); }
  const Q = [], seen = new Map(), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const n of Object.keys(H)) { const v = H[n]; if (!v || typeof v.b !== 'string') continue; if (!NAME.test(n)) throw new Error('ชื่อเสียงผิดรูป ' + n); const b = Buffer.from(v.b, 'base64'), l = v.l || null, c = R.E.get(n); if (!isMp3(b)) throw new Error('เสียง ' + n + ' ไม่ใช่ไฟล์ mp3'); if (!(+v.d > 0)) throw new Error('เสียง ' + n + ' ไม่มีความยาว');
    if (c && c.n === b.length && at(c).equals(b)) { if (eq(c.d, v.d) && eq(c.l, l)) { r.same++; continue; } r.meta.push(n); Q.push({ n, d: v.d, l, ref: c }); continue; }
    const tw = (old.get(b.length) || []).find(x => at(x[1]).equals(b)), k = key(b); (c ? r.rep : r.add).push(n); if (tw) { Q.push({ n, d: v.d, l, ref: tw[1] }); continue; } const s = seen.get(k); if (s) { Q.push({ n, d: v.d, l, as: s }); continue; } const q = { n, d: v.d, l, b }; seen.set(k, q); Q.push(q); }
  for (const i of Object.keys(HM)) for (const nt of Object.keys(HM[i])) { if (typeof HM[i][nt] !== 'string') continue; const b = Buffer.from(HM[i][nt], 'base64'), c = R.M.get(i + ' ' + nt); if (!isMp3(b)) throw new Error('โน้ต ' + i + ' ' + nt + ' ไม่ใช่ไฟล์ mp3'); if (c && c.n === b.length && at(c).equals(b)) { r.same++; continue; } (c ? r.rep : r.add).push(i + ' ' + nt); Q.push({ mus: [i, nt], b }); }
  if (!Q.length) return r;
  let seq = R.P.reduce((a, p) => Math.max(a, p.at), 0), cur = null; const D = path.join(root, DIR); fs.mkdirSync(D, { recursive: true });
  const line = a => '  ' + JSON.stringify(a), write = c => { const B = Buffer.concat(c.B); c.j.n = B.length; c.j.h = B.length ? fnv(B) : ''; c.j.s = B.length ? sha(B) : ''; c.j.f = B.length ? 'sfxm' + c.j.s.slice(0, 12) + '.bin' : ''; for (const q of c.Q) q.f = c.j.f; const e = c.Q.filter(q => !q.mus).map(q => { const x = q.ref || (q.as && q.as) || q, a = [q.n, x.o, q.ref ? q.ref.n : x.len, q.d, q.l]; const pf = q.ref ? q.ref.f : x.f; if (pf !== c.j.f) a.push(pf); return a; }), m = c.Q.filter(q => q.mus).map(q => [q.mus[0], q.mus[1], q.o, q.len]);
    const nm = c.j.f ? c.j.f.replace('.bin', '.json') : 'sfxr' + sha(JSON.stringify(e)).slice(0, 12) + '.json', t = '{"at":' + c.j.at + ',"f":' + JSON.stringify(c.j.f) + ',"n":' + c.j.n + ',"h":"' + c.j.h + '","s":"' + c.j.s + '","e":[\n' + e.map(line).join(',\n') + '\n],"m":[' + (m.length ? '\n' + m.map(line).join(',\n') + '\n' : '') + ']}\n';
    if (c.j.f && !fs.existsSync(path.join(root, c.j.f))) fs.writeFileSync(path.join(root, c.j.f), B); fs.writeFileSync(path.join(D, nm), t); r.files.push(c.j.f || nm); };
  const open = () => { cur = { B: [], n: 0, Q: [], j: { at: ++seq } }; }; open();
  for (const q of Q) { if (q.b) { if (cur.n && cur.n + q.b.length > CUT) { write(cur); open(); } q.o = cur.n; q.len = q.b.length; cur.B.push(q.b); cur.n += q.len; } cur.Q.push(q); }
  write(cur); return r;
}
// ใส่รายการลงก้อนใน index.html คืน html ใหม่ (ก้อนเดิมถ้าเหมือนกัน)
function apply(root, html) {
  const V = derive(load(root)); if (!block(html, 'sfxpack')) return html;
  if (!block(html, 'sfxm')) { const b = block(html, 'sfxpack'); html = Buffer.concat([html.slice(0, b.at), Buffer.from(tagOf('sfxm') + '</script>\n'), html.slice(b.at)]); }
  for (const id of ID) { const b = block(html, id); if (!b) throw new Error('ไม่พบก้อน ' + id + ' ใน index.html'); const t = Buffer.from(V[id]); if (!b.text.equals(t)) html = Buffer.concat([html.slice(0, b.s), t, html.slice(b.e)]); }
  return html;
}
// ตรวจทุกชุด: ไฟล์อยู่ครบ ตรงลายนิ้วมือ ทุกเสียงอยู่ในขอบเขตและเป็น mp3 index.html ตรงกับรายการ ไม่มีเนื้อเสียงฝังเหลือ รุ่นก่อนหน้าเรียกชุดไหนชุดนั้นยังอยู่
function check(root, html) {
  const bad = []; let R; try { R = load(root); } catch (e) { return [e.message]; } if (!R.P.length) return html && block(html, 'sfxpack') ? ['ไม่พบรายการใน ' + DIR + ' รัน node build.js'] : [];
  for (const p of R.P) { if (!p.f) continue; if (!FILE.test(p.f)) { bad.push('ชื่อชุดผิดรูป ' + p.f); continue; } if (!fs.existsSync(path.join(root, p.f))) { bad.push('ไม่พบไฟล์เสียง ' + p.f); continue; } const b = bin(root, p.f), s = sha(b); if (b.length !== p.n || s !== p.s || fnv(b) !== p.h || p.f !== 'sfxm' + s.slice(0, 12) + '.bin') bad.push('ไฟล์เสียง ' + p.f + ' ถูกเปลี่ยน ให้คืนด้วย git checkout -- ' + p.f); }
  if (!bad.length) for (const [n, e] of [...R.E, ...R.M]) { const b = fs.existsSync(path.join(root, e.f)) ? bin(root, e.f) : null; if (!b || !(e.o >= 0) || !(e.n > 0) || e.o + e.n > b.length || !isMp3(b.subarray(e.o, e.o + e.n))) bad.push('เสียง ' + n + ' ชี้ผิดที่ใน ' + e.f); }
  if (html) { const V = (() => { try { return derive(R); } catch (e) { bad.push(e.message); return null; } })(); if (V) for (const id of ID) { const b = block(html, id); if (!b || b.text.toString('utf8') !== V[id]) bad.push('ก้อน ' + id + ' ใน index.html ไม่ตรงกับ ' + DIR + ' รัน node build.js'); } }
  const pv = path.join(root, 'prev.html'); if (fs.existsSync(pv)) { const b = block(fs.readFileSync(pv), 'sfxm'); if (b) for (const p of JSON.parse(b.text.toString('utf8')).packs || []) if (!fs.existsSync(path.join(root, p[0]))) bad.push('รุ่นก่อนหน้า (prev.html) ยังใช้ ' + p[0] + ' แต่ไม่มีไฟล์'); }
  return bad;
}
// อ่านเสียงทุกชื่อจาก index.html ไฟล์ไหนก็ได้ (ทั้งแบบฝังของรุ่นเก่าและแบบไฟล์แยก) คืน { ชื่อ: { b: Buffer, d, l } } ใช้โดยเครื่องมือและชุดทดสอบ
function sounds(html, root) { if (!Buffer.isBuffer(html)) html = Buffer.from(html); const g = id => { const b = block(html, id); return b ? JSON.parse(b.text.toString('utf8') || 'null') : null; }, P = g('sfxpack') || {}, K = (g('sfxm') || {}).packs || [], o = {}; for (const n of Object.keys(P)) { const v = P[n]; o[n] = { b: typeof v.b === 'string' ? Buffer.from(v.b, 'base64') : bin(root, K[v.p][0]).subarray(v.o, v.o + v.n), d: v.d, l: v.l || null }; } return o; }
module.exports = { load, derive, absorb, apply, check, sounds, block, fnv, dump, DIR, FILE };

if (require.main === module) {
  const root = path.join(__dirname, '..'), A = process.argv.slice(2), R = load(root), ix = path.join(root, 'index.html');
  if (A[0] === '--get') { const e = R.E.get(A[1]); if (!e || !A[2]) { console.error('ไม่พบเสียง ' + A[1]); process.exit(1); } fs.writeFileSync(A[2], bin(root, e.f).subarray(e.o, e.o + e.n)); console.log(A[1] + ' ' + e.n + ' ไบต์ ยาว ' + e.d + ' วินาที อยู่ใน ' + e.f); process.exit(0); }
  if (A[0] === '--rm') { const N = A.slice(1).filter(n => R.E.has(n)); if (!N.length) { console.error('ไม่พบเสียงที่จะเอาออก'); process.exit(1); } const at = R.P.reduce((a, p) => Math.max(a, p.at), 0) + 1, t = '{"at":' + at + ',"f":"","n":0,"h":"","s":"","e":[],"m":[],"x":' + JSON.stringify(N) + '}\n'; fs.writeFileSync(path.join(root, DIR, 'sfxr' + sha(t).slice(0, 12) + '.json'), t); console.log('เอาออก ' + N.join(' ') + ' แล้วรัน node build.js'); process.exit(0); }
  const bad = check(root, fs.existsSync(ix) ? fs.readFileSync(ix) : null); if (bad.length) { bad.slice(0, 20).forEach(b => console.error('ไม่ผ่าน: ' + b)); process.exit(1); }
  const L = R.P.filter(p => p.f); console.log('ชุดเสียงหลัก ' + L.length + ' ไฟล์ ' + (L.reduce((a, p) => a + p.n, 0) / 1048576).toFixed(1) + ' เมกะไบต์ เสียง ' + R.E.size + ' โน้ตเครื่องดนตรี ' + R.M.size + ' ตรงทุกไบต์');
}
