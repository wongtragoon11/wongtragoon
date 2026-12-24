'use strict';
// สูตรไล่สมุดบัญชีเงินทีละแถว (รอบ 278) ใช้ร่วมกันสองที่ เธรดหลักตอนลงบัญชีและตอนซ่อม (money.js) กับเธรดแยกตอนไล่ตรวจทั้งเล่ม (money-ck.js) มีที่เดียว ห้ามเขียนซ้ำ
const crypto = require('crypto');
const near = (a, b) => Math.abs(a - b) <= 1e-6 + 1e-9 * Math.max(Math.abs(a), Math.abs(b)); // เศษทศนิยมจากการบวกลบ ไม่ใช่ช่องให้เงินเพิ่ม
const alike = (a, b) => a.every((v, i) => near(v, b[i]) || Math.abs(v - b[i]) <= 1e-3);
const rowHash = (h, t, uid, ep, n, w, d, c, r) => crypto.createHash('sha1').update(h + '|' + t + '|' + uid + '|' + ep + '|' + n + '|' + w + '|' + d + '|' + c + '|' + r).digest('hex').slice(0, 16);
const blank = () => ({ id: 0, h: '', t: [0, 0, 0, 0, 0, 0, 0], cut: 0 });
// เดินต่อจากสภาพ s ด้วยแถวถัดไปตามลำดับ แถว mend คือจุดที่ซ่อมไปแล้ว ส่วนที่ขาดก่อนหน้านั้นจึงไม่นับ
function walk(s, L) { for (const r of L) { if (r.w === 'mend') s.cut = 0; if (rowHash(s.h, r.t, r.uid, r.ep, r.n, r.w, r.d, r.c, r.r) !== r.h) s.cut = 1; s.h = r.h; s.id = r.id; if (r.d) for (const x of r.d.split('_')) s.t[+x[0]] += Number(x.slice(1)); } return s; }
// ยอดรวมของสมุดบวกก้อนที่ยังไม่พับลงสมุด
const total = (s, agg) => { const t = s.t.slice(); for (const k of Object.keys(agg || {})) agg[k].d.forEach((v, i) => { t[i] += v; }); return t; };
// เทียบสภาพที่ไล่มากับแถวยอดล่าสุด คืนข้อความเมื่อไม่ตรง
const verdict = (s, B) => (s.cut ? 'ลายนิ้วมือไม่ต่อกัน' : s.h !== B.h ? 'แถวท้ายหาย' : alike(total(s, JSON.parse(B.agg)), JSON.parse(B.b)) ? '' : 'ยอดไม่เท่าผลรวมของสมุด');
const ROWS = 'SELECT id,t,uid,ep,n,w,d,c,r,h FROM led WHERE uid=? AND id>? ORDER BY id';
// รหัสของข้อผิดพลาดจากฐานข้อมูล: 5 กับ 6 คือมีคนอื่นใช้ไฟล์อยู่ (รอแล้วทำใหม่ ห้ามถือว่าไฟล์เสีย)  11 กับ 26 คือไฟล์เสียจริง
const ecode = e => (e && e.errcode || 0) & 255, held = e => ecode(e) === 5 || ecode(e) === 6, torn = e => ecode(e) === 11 || ecode(e) === 26;
module.exports = { near, alike, rowHash, blank, walk, total, verdict, ROWS, held, torn };
