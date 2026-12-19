// รอบ 247 (ผู้บงการสั่ง 19 ธ.ค. 2569 19:10 ให้คนที่ออนไลน์ตรวจสอบได้ทุกอย่าง): ส่งผู้ทดสอบที่เล่นเกมจริงบนเซิร์ฟเวอร์ GitHub (ฐานข้อมูลจำลอง) เข้าเว็บจริงให้ทุกคนเห็น
// อ่านจากฐานข้อมูลจำลองทุก 1 วินาที แล้วเขียนเฉพาะช่องของตัวเองในฐานข้อมูลจริง presence online pcard mapchat/mwcar ด้วยชื่อแบบคนจริง ไม่เขียนเซฟ ตลาด หรือของใดๆ
// เข้าแผนที่ที่ไม่ใช่ที่สาธารณะ (บ้าน ห้องส่วนตัว โลกใบเล็ก) ไม่ส่งตำแหน่ง ตอนจบลบข้อมูลของตัวเองทั้งหมด
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const PUB = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'map.json'), 'utf8')).g));
const NAMES = ['ณัฐวุฒิ', 'กมลชนก', 'พีรพัฒน์', 'ชนิดา', 'ธีรเดช', 'อรอุมา', 'สิทธิชัย', 'เบญจมาศ', 'วรเมธ', 'ปิยะนุช', 'อนุชา', 'ศศิธร', 'ภาณุพงศ์', 'รัตนาภรณ์', 'ชยพล', 'ณิชาภัทร', 'กฤตเมธ', 'สุนิสา', 'ปรเมศวร์', 'วราภรณ์', 'อภิชาติ', 'ธิดารัตน์', 'เอกพล', 'จิราพร', 'ศุภกร', 'มณีรัตน์', 'วีรยุทธ', 'พรทิพย์', 'ณัฐพล', 'ขวัญใจ', 'ธนวัฒน์', 'ลลิตา', 'กิตติพัฒน์', 'สุพัตรา', 'อัครพล', 'นภัสสร', 'ภูมิพัฒน์', 'ชุติมา', 'วิศรุต', 'ปวีณา'];
const cellOf = (x, y) => Math.floor(x / 40) + '_' + Math.floor(y / 40);
function start(hub, db, o) {
  o = o || {}; const seed = String(o.seed || ''), M = {}, ST = { w: 0, e: 0, last: '' }; let busy = false, stop = false, k = 0;
  const mid = u => 'q' + crypto.createHash('sha256').update('ipo-r247-mirror-' + seed + u).digest('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 27);
  const TN = ['ทดสอบเดินเมือง', 'ทดสอบผู้ฝึกตน', 'ทดสอบโทรศัพท์', 'ทดสอบคนขับ']; /* รหัสและชื่อผูกกับกลุ่มและชื่อผู้ทดสอบ เริ่มรอบใหม่ใช้รหัสเดิม ไม่เกิดคนซ้ำค้างในรายชื่อ */
  const nm = (u, tn) => { if (M[u]) return M[u]; const i = Math.max(0, TN.indexOf(String(tn || ''))), key = TN.includes(String(tn || '')) ? 't' + i : u; return (M[u] = { id: mid(key), n: NAMES[(i + (+o.off || 0)) % NAMES.length], cell: '' }) };
  const J = v => v == null ? null : JSON.parse(JSON.stringify(v)), SV = { '.sv': 'timestamp' };
  const tick = async () => { if (busy || stop) return; busy = true; try { const up = {}, P = J(hub.getAt('presence')) || {}, seen = {};
      for (const c of Object.keys(P)) for (const u of Object.keys(P[c] || {})) { const v = P[c][u]; if (!v || typeof v.x !== 'number') continue; seen[u] = 1; const m = nm(u, v.n);
        if (!PUB.has(String(v.z || ''))) { if (m.cell) { up['presence/' + m.cell + '/' + m.id] = null; m.cell = '' } continue }
        if (o.quiet && o.quiet()) v.a = '';
        const cl = cellOf(v.x, v.y), sig = cl + '|' + v.x + '|' + v.y + '|' + (v.a || '') + '|' + (v.lv || 0) + '|' + (v.z || ''); if (sig === m.sig && Date.now() - (m.wt || 0) < 20000) continue; /* ส่งเฉพาะตอนเปลี่ยน หรือทุก 20 วินาที ประหยัดโควตาข้อมูล */ m.sig = sig; m.wt = Date.now(); if (m.cell && m.cell !== cl) up['presence/' + m.cell + '/' + m.id] = null; m.cell = cl; up['presence/' + cl + '/' + m.id] = Object.assign({}, v, { n: m.n, t: SV }) }
      if (k++ % 60 === 0) for (const u of Object.keys(M)) { const m = M[u]; const on = J(hub.getAt('online/' + u)), pc = J(hub.getAt('pcard/' + u)), car = J(hub.getAt('mapchat/mwcar/' + u));
        up['online/' + m.id] = on && seen[u] ? Object.assign({}, on, { n: m.n, t: SV }) : null; up['pcard/' + m.id] = pc ? Object.assign({}, pc, { n: m.n, t: SV }) : null; up['mapchat/mwcar/' + m.id] = car ? Object.assign({}, car, { n: m.n, t: SV }) : null;
        if (!seen[u] && m.cell) { up['presence/' + m.cell + '/' + m.id] = null; m.cell = '' } }
      if (Object.keys(up).length) { await db.patch('', up); ST.w++ } } catch (e) { ST.e++; ST.last = String(e && e.message || e).slice(0, 120) } finally { busy = false } };
  const iv = setInterval(tick, 1000);
  return { ST, M, stop: async () => { stop = true; clearInterval(iv); const up = {}; for (const u of Object.keys(M)) { const m = M[u]; if (m.cell) up['presence/' + m.cell + '/' + m.id] = null; up['online/' + m.id] = null; up['pcard/' + m.id] = null; up['mapchat/mwcar/' + m.id] = null } try { if (Object.keys(up).length) await db.patch('', up) } catch (e) { ST.e++ } } };
}
module.exports = { start };
