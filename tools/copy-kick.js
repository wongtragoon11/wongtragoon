'use strict';
// สำเนาเซฟนอกเครื่องเก่าเกินไป สั่งทำใหม่ให้เอง (รอบ 403) ไม่ถูกโหลดโดยตัวเกม
// เหตุ: copy-thai.yml ตั้งไว้ทุก 20 นาที แต่ GitHub เริ่มให้เองแค่ครั้งเดียวใน 5 ชั่วโมง (วัด 2 ม.ค. 2570) ทุกแชตเรียกกระดานบ่อย จึงฝากดูไว้ที่นั่น
// กระดาน (tools/board.js pull) เรียก soon(): ไม่เกินครั้งละ 15 นาทีต่อเครื่อง ทำในโปรแกรมแยก ไม่ทำให้คำสั่งของแชตช้าลง พังเองเงียบ   เกิน 40 นาทีจึงสั่ง ซึ่งเป็นงานอ่านอย่างเดียวที่มีอยู่แล้ว
const fs = require('fs'), path = require('path'), cp = require('child_process'), SLUG = 'wongtragoon11/wongtragoon', GAP = 15 * 60000, OLD = 40;
const need = s => !!(s && s.ok && s.copy && s.copy.on === 1 && Number.isFinite(s.copy.far) && s.copy.far > OLD);
function soon(repo, o) {
  const X = Object.assign({ now: Date.now(), env: process.env, run: () => cp.spawn(process.execPath, [__filename], { detached: true, stdio: 'ignore' }).unref() }, o || {}), g = a => { const r = cp.spawnSync('git', a, { cwd: repo, encoding: 'utf8', timeout: 10000 }); return r.status === 0 ? r.stdout.trim() : ''; };
  if (X.env.GITHUB_ACTIONS || X.env.IPO_NOBOARD || !g(['remote', 'get-url', 'origin']).replace(/\.git$/, '').endsWith(SLUG)) return false;
  const f = path.resolve(repo, g(['rev-parse', '--git-common-dir']) || '.git', 'ipo-copy-kick'); let t = 0; try { t = +fs.readFileSync(f, 'utf8') || 0; } catch (e) { } if (X.now - t < GAP && X.now >= t) return false; fs.writeFileSync(f, String(X.now)); X.run(); return true;
}
module.exports = { soon, need };
if (require.main === module) { const r = cp.spawnSync('curl', ['-fsS', '-m', '20', 'https://165-101-65-23.sslip.io/status'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }); let s = null; try { s = JSON.parse(r.stdout); } catch (e) { } if (need(s)) cp.spawnSync('gh', ['workflow', 'run', 'copy-thai.yml', '--repo', SLUG, '--ref', 'main'], { timeout: 60000 }); }
