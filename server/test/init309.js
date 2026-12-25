'use strict';
// ตัวจำลองระบบบริการของเครื่อง (systemd) สำหรับชุดทดสอบผู้เฝ้าเครื่อง (รอบ 309) ของทดสอบเท่านั้น
// เปิดโปรแกรมจริงเป็นกระบวนการจริง แล้วตอบคำสั่ง systemctl ชุดที่ keeper.sh ใช้ ให้ผลแบบเดียวกับของจริง: ปิดตัวแล้วเปิดคืนตามนโยบาย รหัสออก จำนวนครั้งที่เปิดคืน เวลาที่เริ่ม หยุดด้วยสัญญาณแล้วฆ่าเมื่อไม่ยอมหยุด
// คำสั่งอื่นที่แตะเครื่องจริง (journalctl apt-get ufw timedatectl systemd-notify) ถูกแทนด้วยตัวเปล่าในโฟลเดอร์ bin ของชุดทดสอบ ผลเทียบกับระบบจริงซ้อมด้วย server/deploy/drill.sh บนเครื่องเปล่าของ GitHub
const cp = require('child_process'), fs = require('fs'), http = require('http'), path = require('path');
const upUs = () => Math.round(+fs.readFileSync('/proc/uptime', 'utf8').split(' ')[0] * 1e6), sleep = ms => new Promise(r => setTimeout(r, ms));
class Unit {
  constructor(n, o) { Object.assign(this, { n, policy: true, sec: 300, grace: 700, enabled: true, want: false, p: null, state: 'inactive', sub: 'dead', status: 0, nr: 0, startT: 0, inactT: 0, starts: 0, log: '' }, o); }
  start() { this.want = true; if (this.p) return; clearTimeout(this.t); const [c, ...a] = this.cmd; const p = this.p = cp.spawn(c, a, { env: Object.assign({}, process.env, this.env), cwd: this.cwd, stdio: ['ignore', 'pipe', 'pipe'] }); this.starts++; this.state = 'active'; this.sub = 'running'; this.status = 0; this.startT = upUs(); for (const s of [p.stdout, p.stderr]) s.on('data', d => { this.log = (this.log + d).slice(-400000); });
    p.on('exit', (code, sig) => { if (this.p === p) this.p = null; this.status = sig ? { SIGKILL: 9, SIGTERM: 15 }[sig] || 1 : code; if (this.want && this.policy) { this.state = 'activating'; this.sub = 'auto-restart'; this.t = setTimeout(() => { if (this.want) { this.nr++; this.start(); } }, this.sec); } else { this.state = this.want && this.status ? 'failed' : 'inactive'; this.sub = this.want && this.status ? 'failed' : 'dead'; this.inactT = upUs(); } }); }
  async stop() { this.want = false; clearTimeout(this.t); const p = this.p; if (p) { p.kill('SIGTERM'); const e = Date.now() + this.grace; while (this.p === p && Date.now() < e) await sleep(20); if (this.p === p) { p.kill('SIGKILL'); while (this.p === p) await sleep(10); } } this.state = 'inactive'; this.sub = 'dead'; this.inactT = upUs(); }
  prop(k) { return String({ ActiveState: this.state, SubState: this.sub, ExecMainStatus: this.status, MainPID: this.p ? this.p.pid : 0, NRestarts: this.nr, ExecMainStartTimestampMonotonic: this.startT, InactiveEnterTimestampMonotonic: this.inactT }[k]); }
}
async function start(bin, units) {
  const U = new Map(units.map(u => [u.n, u])), calls = []; fs.mkdirSync(bin, { recursive: true });
  const run = async s => { const a = s.trim().split(/\s+/), c = a[0]; if (c !== 'show' && c !== 'is-enabled') calls.push(s.trim()); const u = U.get(a.slice(1).filter(x => !/^-/.test(x) && x !== 'KILL').shift()); if (!u) return [c === 'show' ? 0 : 5, ''];
    if (c === 'show') { const K = a.filter((x, i) => a[i - 1] === '-p'); return [0, a.includes('--value') ? u.prop(K[0]) : K.map(k => k + '=' + u.prop(k)).join('\n')]; } if (c === 'start') { u.start(); return [0, '']; } if (c === 'stop') { await u.stop(); return [0, '']; } if (c === 'restart') { await u.stop(); u.nr = 0; u.start(); return [0, '']; } if (c === 'kill') { if (u.p) u.p.kill('SIGKILL'); return [0, '']; }
    if (c === 'is-enabled') return [u.enabled ? 0 : 1, u.enabled ? 'enabled' : 'disabled']; if (c === 'enable') { u.enabled = true; return [0, '']; } return [0, '']; };
  const srv = http.createServer((q, r) => { let b = ''; q.on('data', d => { b += d; }); q.on('end', async () => { const [c, o] = await run(b); r.end(c + '|' + o); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port, W = (n, t) => fs.writeFileSync(path.join(bin, n), '#!/bin/sh\n' + t + '\n', { mode: 0o755 });
  W('systemctl', 'o="$(curl -s -m 40 --data-binary "$*" http://127.0.0.1:' + port + '/)"; printf "%s\\n" "${o#*|}"; exit "${o%%|*}"'); for (const n of ['journalctl', 'apt-get', 'ufw', 'systemd-notify', 'timedatectl']) W(n, 'echo "' + n + ' $*" >> "' + path.join(bin, 'calls.log') + '"');
  return { U, calls, port, async close() { for (const u of U.values()) await u.stop(); srv.close(); } };
}
module.exports = { Unit, start, sleep, upUs };
