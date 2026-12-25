'use strict';
// เธรดแยกของฐานข้อมูลเซฟ (รอบ 309 B309-12): ย้ายไฟล์พักการเขียนลงไฟล์จริงแทนเธรดหลัก แบบเดียวกับสมุดบัญชีเงิน (money-ck.js รอบ 278)
// เดิมเธรดหลักทำเองทุก 1000 หน้าที่เขียน แล้วรอดิสก์จนเสร็จ เครื่องจริง 25 ธ.ค. 2569 ดิสก์ช้า เกมหยุดทั้งเกมนานสุด 5.9 วินาที   อ่านและเขียนข้อมูลไม่ได้เปลี่ยน ความทนไฟดับเท่าเดิม (synchronous=NORMAL)
const { workerData: w, parentPort: p } = require('worker_threads'), { DatabaseSync } = require('node:sqlite'); let d = null;
function ck() { const t = performance.now(); try { if (!d) { d = new DatabaseSync(w.f); d.exec('PRAGMA busy_timeout=2000; PRAGMA synchronous=NORMAL'); } const r = d.prepare('PRAGMA wal_checkpoint(PASSIVE)').get(); p.postMessage({ ms: Math.round(performance.now() - t), n: r.log }); } catch (e) { try { if (d) d.close(); } catch (x) { } d = null; p.postMessage({ err: String(e && e.message || e).slice(0, 80) }); } setTimeout(ck, w.every); }
setTimeout(ck, Math.min(w.every, 1000));
