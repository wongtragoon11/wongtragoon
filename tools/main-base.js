'use strict';
// ฐานของงานนี้มีรุ่นล่าสุดของ main แล้วหรือยัง (รอบ 403) ที่เดียวของทุกเครื่องมือ ไม่ถูกโหลดโดยตัวเกม
// main ที่มีแต่คอมมิตของเครื่องมือขึ้นเว็บที่วาง next/ ให้บอทชิมหรือเอาออกแล้ว ไฟล์ที่ผู้เล่นใช้ไม่เปลี่ยนเลย ถือว่ายังไม่เดินหน้า แชตที่กำลังตรวจเต็มอยู่จึงไม่ต้องเริ่มใหม่เพราะคนอื่นชิม
const cp = require('child_process');
function based(repo, to, from) {
  const g = a => { const r = cp.spawnSync('git', a, { cwd: repo, encoding: 'utf8', timeout: 120000, maxBuffer: 32 * 1024 * 1024 }); return r.status === 0 ? String(r.stdout).replace(/\n$/, '') : null; }, M = to || 'origin/main', H = from || 'HEAD';
  if (g(['merge-base', '--is-ancestor', M, H]) !== null) return true; const b = g(['merge-base', M, H]); if (!b) return false; const d = g(['diff', '--name-only', '-z', b, M]); return d !== null && d.split('\0').filter(Boolean).every(f => f.startsWith('next/'));
}
module.exports = { based };
