'use strict';
// สูตรไล่สมุดทีละแถว (รอบ 278) ใช้ร่วมกันสองที่ เธรดหลักตอนลงบัญชีและตอนซ่อม (money.js items.js) กับเธรดแยกตอนไล่ตรวจทั้งเล่ม (money-ck.js) มีที่เดียว ห้ามเขียนซ้ำ
// รอบ 284: ยอดมีสองแบบ เงินเป็นแถว 7 กระเป๋า (VEC) ของเป็นตารางชื่อกับจำนวน (MAP) สูตรไล่สมุดเดียวกัน ต่างกันแค่ตัวบวกลบ
const crypto = require('crypto');
const near = (a, b) => Math.abs(a - b) <= 1e-6 + 1e-9 * Math.max(Math.abs(a), Math.abs(b)); // เศษทศนิยมจากการบวกลบ ไม่ใช่ช่องให้เงินเพิ่ม
const alike = (a, b) => a.every((v, i) => near(v, b[i]) || Math.abs(v - b[i]) <= 1e-3);
const rowHash = (h, t, uid, ep, n, w, d, c, r) => crypto.createHash('sha1').update(h + '|' + t + '|' + uid + '|' + ep + '|' + n + '|' + w + '|' + d + '|' + c + '|' + r).digest('hex').slice(0, 16);
const VEC = {
  zero: () => [0, 0, 0, 0, 0, 0, 0], worth: a => [a[0], a[1] / 100 + a[2] * 100 + a[3] * 1e4 + a[4] * 1e6, a[5], a[6]] /* หินทุกระดับรวมเป็นหินต่ำ */, pos: d => d.map(v => (v > 0 ? v : 0)), part: (d, f) => d.map(v => Math.floor(v * f * (1 + 1e-12) + 1e-6)) /* บางส่วนของจำนวนที่ได้ ปัดลง (รอบ 298) */, copy: a => a.slice(), alike, some: d => d.some(v => v), up: d => d.some(v => v > 0), diff: (a, b) => a.map((v, i) => (near(v, b[i]) ? 0 : v - b[i])), add(t, d) { d.forEach((v, i) => { t[i] += v; }); },
  str: d => d.map((v, i) => (v ? i + (v < 0 ? '' : '+') + v : '')).filter(Boolean).join('_'), read(t, s) { for (const x of s.split('_')) t[+x[0]] += Number(x.slice(1)); },
};
// ชื่อของไม่มีเครื่องหมายบวกลบและทับ จึงใช้คั่นได้ จำนวนที่กลายเป็นศูนย์เอาชื่อออก
const cutAt = x => { const i = x.search(/[+-]/); return i < 1 ? null : [x.slice(0, i), Number(x.slice(i))]; };
const MAP = {
  zero: () => ({}), pos: d => { const o = {}; for (const k in d) if (d[k] > 0) o[k] = d[k]; return o; }, part: (d, f) => { const o = {}; for (const k in d) { const v = Math.floor(d[k] * f * (1 + 1e-12) + 1e-6); if (v > 0) o[k] = v; } return o; }, copy: a => Object.assign({}, a), alike: (a, b) => { for (const k in a) if (Math.abs(a[k] - (b[k] || 0)) > 1e-3 && !near(a[k], b[k] || 0)) return false; for (const k in b) if (a[k] === undefined && Math.abs(b[k]) > 1e-3) return false; return true; },
  some: d => { for (const k in d) if (d[k]) return true; return false; }, up: d => { for (const k in d) if (d[k] > 0) return true; return false; },
  diff: (a, b) => { const o = {}; for (const k in a) { const v = a[k] - (b[k] || 0); if (!near(a[k], b[k] || 0)) o[k] = v; } for (const k in b) if (a[k] === undefined && b[k]) o[k] = -b[k]; return o; },
  add(t, d) { for (const k in d) { const v = (t[k] || 0) + d[k]; if (near(v, 0)) delete t[k]; else t[k] = v; } },
  str: d => { const o = []; for (const k in d) if (d[k]) o.push(k + (d[k] < 0 ? '' : '+') + d[k]); return o.join('/'); }, read(t, s) { for (const x of s.split('/')) { const c = cutAt(x); if (c) { const v = (t[c[0]] || 0) + c[1]; if (near(v, 0)) delete t[c[0]]; else t[c[0]] = v; } } },
};
// รอบ 286: สมุดขั้นพลัง [ขั้นพลัง, แต้มฝึกฝน, แต้มสูงสุดที่เคยผ่าน] เศษทศนิยมจากการบวกลบโตตามช่องที่สาม ไม่ใช่ตามยอดตอนนี้ เพราะแต้มขึ้นถึงล้านล้านแล้วกลับมาใกล้ศูนย์ทุกครั้งที่ทะลวงขั้น
const eqX = (a, b) => near(a[1], b[1]) || Math.abs(a[1] - b[1]) <= Math.max(1e-3, 1e-11 * Math.max(a[2] || 0, b[2] || 0));
const RLM = {
  zero: () => [0, 0, 0], worth: a => [a[0], a[1]], pos: d => [Math.max(0, d[0]), Math.max(0, d[1]), 0], copy: a => a.slice(), alike: (a, b) => a[0] === b[0] && eqX(a, b), some: d => !!(d[0] || d[1]), up: d => d[0] > 0 || d[1] > 0, diff: (a, b) => [a[0] - b[0], eqX(a, b) ? 0 : a[1] - b[1], 0],
  add(t, d) { t[0] += d[0]; t[1] += d[1]; t[2] = Math.max(t[2] || 0, Math.abs(t[1])); }, str: d => VEC.str(d.slice(0, 2)), read(t, s) { const d = [0, 0]; for (const x of s.split('_')) d[+x[0]] += Number(x.slice(1)); RLM.add(t, d); },
};
const kit = K => {
const blank = () => ({ id: 0, h: '', t: K.zero(), cut: 0 });
// เดินต่อจากสภาพ s ด้วยแถวถัดไปตามลำดับ แถว mend คือจุดที่ซ่อมไปแล้ว ส่วนที่ขาดก่อนหน้านั้นจึงไม่นับ
function walk(s, L) { for (const r of L) { if (r.w === 'mend') s.cut = 0; if (rowHash(s.h, r.t, r.uid, r.ep, r.n, r.w, r.d, r.c, r.r) !== r.h) s.cut = 1; s.h = r.h; s.id = r.id; if (r.d) K.read(s.t, r.d); } return s; }
// ยอดรวมของสมุดบวกก้อนที่ยังไม่พับลงสมุด
const total = (s, agg) => { const t = K.copy(s.t); for (const k of Object.keys(agg || {})) K.add(t, agg[k].d); return t; };
// เทียบสภาพที่ไล่มากับแถวยอดล่าสุด คืนข้อความเมื่อไม่ตรง
const verdict = (s, B) => (s.cut ? 'ลายนิ้วมือไม่ต่อกัน' : s.h !== B.h ? 'แถวท้ายหาย' : K.alike(total(s, JSON.parse(B.agg)), JSON.parse(B.b)) ? '' : 'ยอดไม่เท่าผลรวมของสมุด');
return { K, blank, walk, total, verdict }; };
const ROWS = 'SELECT id,t,uid,ep,n,w,d,c,r,h FROM led WHERE uid=? AND id>? ORDER BY id';
// รหัสของข้อผิดพลาดจากฐานข้อมูล: 5 กับ 6 คือมีคนอื่นใช้ไฟล์อยู่ (รอแล้วทำใหม่ ห้ามถือว่าไฟล์เสีย)  11 กับ 26 คือไฟล์เสียจริง
const ecode = e => (e && e.errcode || 0) & 255, held = e => ecode(e) === 5 || ecode(e) === 6, torn = e => ecode(e) === 11 || ecode(e) === 26;
module.exports = { near, alike, rowHash, ROWS, held, torn, VEC, MAP, RLM, kit, cutAt };
