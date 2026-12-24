'use strict';
// เธรดแยกของสมุดบัญชีเงิน (รอบ 278) งานที่ต้องรอดิสก์หรืออ่านทั้งเล่มทำที่นี่ทั้งหมด เธรดหลักจึงไม่สะดุดก้าวเดินของผู้เล่น แม้สมุดจะโตเป็นปี (กฎเหล็กข้อ 24)
//   ck ย้ายไฟล์พักการเขียนลงไฟล์จริง วัดแล้วบางครั้งรอดิสก์ 58 มิลลิวินาที   qc ตรวจไฟล์ทั้งเล่มว่าเสียหรือไม่ วันละครั้ง
//   au ไล่ยอดและลายนิ้วมือทีละบัญชี จำจุดที่ไล่ถึงแล้วจึงอ่านเฉพาะแถวใหม่ วันละครั้งเริ่มไล่ใหม่ตั้งแต่แถวแรก ใช้เวลาไม่เกินร้อยละ 2 ของเธรดนี้
// ไม่แก้และไม่ลบอะไรในสมุด ส่งผลให้เธรดหลักตัดสินและซ่อมเอง
const { workerData: w, parentPort: p } = require('worker_threads'), { DatabaseSync } = require('node:sqlite'), SUM = require('./money-sum'), { ROWS, torn } = SUM, { K, blank, walk, verdict } = SUM.kit(SUM[w.kind || 'VEC']); // kind: VEC เงิน MAP ของ
try { require('os').setPriority(19); } catch (e) { } // รอบ 295 (B295-03): เครื่องจริงมีหน่วยประมวลผลแกนเดียว งานเบื้องหลังนี้ต้องหลีกให้เธรดหลักที่ส่งก้าวเดินเสมอ คำสั่งนี้มีผลเฉพาะเธรดที่เรียก (บนลินุกซ์) เธรดหลักยังลำดับเดิม
const DAY = 86400000; let d = null, q = null, V = new Map(), from = '', n = 0, day = Date.now();
const open = () => { if (!d) { d = new DatabaseSync(w.f); d.exec('PRAGMA busy_timeout=2000'); q = { next: d.prepare('SELECT * FROM bal WHERE uid>? ORDER BY uid LIMIT 1'), rows: d.prepare(ROWS) }; } return d; };
const drop = e => { try { if (d) d.close(); } catch (x) { } d = q = null; if (torn(e)) p.postMessage({ torn: String(e.message).slice(0, 80) }); };
function ck() { try { open().prepare('PRAGMA wal_checkpoint(PASSIVE)').get(); p.postMessage({ ck: 1 }); } catch (e) { drop(e); } }
function qc() { try { const r = open().prepare('PRAGMA quick_check(1)').get().quick_check; p.postMessage(r === 'ok' ? { qc: 1 } : { torn: String(r).slice(0, 80) }); } catch (e) { drop(e); } setTimeout(qc, d ? DAY : w.qcMs); }
function au() {
  const t0 = performance.now();
  try {
    open().exec('BEGIN'); let B, s = null; try { B = q.next.get(from); if (B) { const o = V.get(B.uid); s = o ? { id: o.id, h: o.h, t: K.copy(o.t), cut: o.cut } : blank(); walk(s, q.rows.iterate(B.uid, s.id)); } } finally { d.exec('COMMIT'); } // อ่านยอดกับแถวในภาพเดียวกัน อ่านทีละแถว สมุดยาวแค่ไหนก็ไม่กินหน่วยความจำ
    if (!B) { from = ''; if (Date.now() - day >= w.auDay) { day = Date.now(); V = new Map(); } p.postMessage({ au: n }); n = 0; }
    else { from = B.uid; n++; const m = verdict(s, B); if (m) V.delete(B.uid); else V.set(B.uid, s); p.postMessage(m ? { au: n, uid: B.uid } : { au: n }); }
  } catch (e) { drop(e); }
  setTimeout(au, Math.max(w.auMs, (performance.now() - t0) * w.auRest));
}
setInterval(ck, w.ckMs); setTimeout(qc, w.qcMs); setTimeout(au, w.auMs);
