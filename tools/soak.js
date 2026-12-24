#!/usr/bin/env node
/* กฎเหล็กข้อ 33 (ผู้บงการสั่ง 24 ธ.ค. 2569 21:28 ให้เรื่องด่านตกสลับข้อเป็นกฎตาย): ทุกชุดในด่านต้องนิ่ง คือผ่านการลองซ้ำ 10 จาก 10 เครื่องของ GitHub ด้วยเนื้อไฟล์ปัจจุบัน
   ชุดที่พลาดเองนานๆ ครั้งต้องเจอตรงนี้ ไม่ใช่ตอนจะขึ้นเว็บ
   ใช้: node tools/soak.js                  บอกว่าชุดไหนยังไม่มีผลลองซ้ำของไฟล์ปัจจุบัน
        node tools/soak.js --run            ลองซ้ำทุกชุดที่ยังขาด ทีละกลุ่ม (gate-try.js กลุ่มละ 10 เครื่อง) สั่งตอนไม่มีแชตอื่นใช้เครื่องของ GitHub  ใส่ --all ลองทุกชุดแม้เคยผ่าน  --min N ยาวสุดของกลุ่มเป็นนาที
        node tools/soak.js --write          เก็บผลที่ผ่านครบแล้วจากกระดานกลางลง docs/rules/steady.json แล้วคอมมิตไปด้วย
   ชุดที่ตกแม้เครื่องเดียวไม่ถูกจดว่าผ่าน ต้องหาเหตุและแก้ (เช็คลิสต์ข้อ 56 และ 64) ห้ามสั่งซ้ำจนผ่าน  ไม่ถูกโหลดโดยตัวเกม */
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), REPO = path.join(__dirname, '..'), N = require('./gate-need'), B = require('./board');
const ARG = process.argv.slice(2), val = k => { const i = ARG.indexOf(k); return i >= 0 ? ARG[i + 1] : ''; };
// จับกลุ่มจากเวลาที่เคยใช้จริง (tools/gate-times.json) กลุ่มละไม่เกิน max วินาที และชื่อสาขารวมไม่ยาวเกิน 180 ตัวอักษร
const group = (list, times, max) => { const G = []; for (const k of list.slice().sort((a, b) => (times[b] || 60) - (times[a] || 60))) { const t = times[k] || 60, g = G.find(q => q.t + t <= max && q.n.join(',').length + k.length < 180); if (g) { g.n.push(k); g.t += t; } else G.push({ n: [k], t }); } return G; };
const secs = () => { const o = {}; try { const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'gate-times.json'), 'utf8')); for (const k of Object.keys(T)) { const v = typeof T[k] === 'number' ? T[k] : +(T[k] && T[k].sec); if (v > 0) o[path.basename(k.split(' ')[0], '.js')] = v; } } catch (e) { } return o; };
function write() { B.pull(); const S = N.steady(), T = B.read().tries, o = {}; let add = 0; for (const f of N.suites(N.gateText())) { const k = N.name(f), b = N.blob(f); if (!b) continue; if (S[k] === b) o[k] = b; else if (T.some(t => t && t.k === k && t.b === b)) { o[k] = b; add++; } } const j = JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])), null, 1) + '\n'; fs.writeFileSync(N.STEADY, j); return { add, n: Object.keys(o).length }; }
if (require.main === module) {
  B.pull(); const T = B.read().tries, all = N.suites(N.gateText()).filter(f => !N.ALONE.includes(N.name(f))), miss = (ARG.includes('--all') ? all : N.shaky({ gate: N.gateText(), blob: N.blob, tries: T, done: N.steady() })).map(N.name);
  if (ARG.includes('--write')) { const r = write(); console.log('เก็บแล้ว ' + r.n + ' ชุด เพิ่มใหม่ ' + r.add); }
  else if (!ARG.includes('--run')) { console.log('ชุดในด่าน ' + all.length + ' ยังไม่มีผลลองซ้ำของไฟล์ปัจจุบัน ' + miss.length + (miss.length ? '\n' + miss.join(',') : '')); }
  else {
    const G = group(miss, secs(), (+val('--min') || 14) * 60), bad = []; console.log('ลองซ้ำ ' + miss.length + ' ชุด แบ่ง ' + G.length + ' กลุ่ม กลุ่มละ 10 เครื่อง');
    G.forEach((g, i) => { const L = g.n.join(','); console.log('กลุ่ม ' + (i + 1) + ' จาก ' + G.length + ' ราว ' + Math.round(g.t / 60) + ' นาที ' + L); let r = null; for (let k = 0; k < 6; k++) { r = cp.spawnSync(process.execPath, [path.join(__dirname, 'gate-try.js'), L].concat(k ? ['--wait'] : []), { cwd: REPO, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 }); if (!/ยังไม่เสร็จ/.test(r.stdout || '')) break; }
      const o = (r && r.stdout) || ''; console.log(o.split('\n').filter(l => /^(ผ่าน|ตก|ไม่ครบ|  เครื่อง|ไม่ผ่าน)/.test(l)).slice(0, 40).join('\n')); o.split('\n').forEach(l => { const m = /^ตก (\S+)/.exec(l); if (m) bad.push(m[1]); }); });
    console.log(bad.length ? 'ชุดที่ยังไม่นิ่ง ' + bad.length + ' ชุด: ' + bad.join(',') + ' หาเหตุและแก้ก่อนใช้ตัดสินลงเว็บ' : 'ทุกชุดนิ่ง ผ่านครบทุกเครื่อง'); process.exit(bad.length ? 1 : 0);
  }
}
module.exports = { group, secs, write };
