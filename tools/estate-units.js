'use strict';
/* รอบ 383 ทะเบียนบ้านขายของเมืองหลวง: อ่านผังเมืองตัวจริง (src/modern/systems/capitalPlan.js) แล้วเขียน server/rules/estate-units.json = {รหัสหลัง: ระดับ 1 ถึง 7}
   เซิร์ฟเวอร์ใช้ตารางนี้ตัดสินว่าหลังไหนมีจริงและราคาระดับไหน เครื่องผู้เล่นบอกเองไม่ได้   บ้านที่ผู้บงการวางเองจาก F6 ไม่ต้องอยู่ในนี้ (ขึ้นทะเบียนในเกม)
   รหัสหลังที่อยู่บนเว็บแล้วห้ามหายและห้ามเปลี่ยนระดับ เพราะอาจมีผู้เล่นเป็นเจ้าของ --write จะไม่ยอมเขียน ให้แก้ผังกลับ หรือวางหลังนั้นไว้ที่เดิม
   ใช้: node tools/estate-units.js --write   --check (ชุด server/test/t_estate383.js เรียก)   ไม่ถูกโหลดโดยตัวเกม */
const fs = require('fs'), path = require('path'), cp = require('child_process'), R = path.join(__dirname, '..'), F = 'server/rules/estate-units.json', KID = /^[A-Za-z][A-Za-z0-9_-]{1,39}$/;
function plan() {
  // ขนาดที่ดินของร้านเดิมสี่แบบที่ผังคัดลอก อ่านจากตารางจริงใน worldSystem.js (ตำแหน่งบ้านในแถวเดียวกันขึ้นกับขนาดนี้)
  const WS = fs.readFileSync(path.join(R, 'src/modern/systems/worldSystem.js'), 'utf8'), ar = re => { const m = re.exec(WS); if (!m) throw new Error('ไม่พบตารางร้าน ' + re); return JSON.parse(m[1]); }, plot = n => ({ plot: ar(new RegExp(' const ' + n + '=\\{plot:(\\[[0-9,]+\\])')) });
  let P = null, er = []; const MW = { KITQ: [], kits: { get: () => ({}), has: () => true } /* ชุดอาคารของทุกแชตถือว่าลงทะเบียนแล้ว */, sys: { world: { T: new Proxy({}, { get: (o, k) => String(k) }), WK: new Proxy({}, { get: () => 1 }), STO: plot('STO'), CAF: plot('CAF'), RC: plot('RC'), MKT: { r: ar(/ const MKT=\{[^\n]*?\br:(\[[0-9,]+\])/), ent: ar(/ const MKT=\{[^\n]*?\bent:(\[[0-9,]+\])/) } } }, reg: (n, o) => { if (n === 'cplan') P = o; }, rule: () => { }, er: (a, w, e) => er.push(w + ' ' + (e && e.message || e)) };
  new Function('window', 'bugLog', 'console', fs.readFileSync(path.join(R, 'src/modern/systems/capitalPlan.js'), 'utf8'))({ __MW: MW }, () => { }, { error: (a, e) => er.push(String(e && e.message || e)), log: () => { }, warn: () => { } });
  if (!P || er.length) throw new Error('อ่านผังเมืองไม่ได้ ' + er.slice(0, 3).join(' / ')); return P;
}
function units() {
  const P = plan(), U = {}, bad = []; for (const id of P.IDS) { const d = P.of(id); if (!d) { bad.push('ผังของ ' + id + ' ว่าง'); continue; } const L = Array.isArray(d.kits) ? d.kits.map(q => [q[5], q[0]]) : d.h.map(b => [b.kid, b.k]); for (const [kid, k] of L) { const m = /^khs([1-7])$/.exec(k); if (!m) continue; if (typeof kid !== 'string' || !KID.test(kid)) bad.push(id + ' ' + k + ' ไม่มีรหัสหลัง'); else if (U[kid]) bad.push('รหัสหลังซ้ำ ' + kid); else if (!/_/.test(kid)) bad.push('รหัสหลังใช้ลำดับที่ เลื่อนได้เมื่อเพิ่มอาคาร ' + kid); else U[kid] = +m[1]; } }
  return { U, bad };
}
const J = s => { try { return JSON.parse(s); } catch (e) { return null; } }, web = () => { const g = cp.spawnSync('git', ['show', 'origin/main:' + F], { cwd: R, encoding: 'utf8' }); return g.status === 0 ? J(g.stdout) || {} : {}; };
const gone = (U, O) => Object.keys(O).filter(k => U[k] !== O[k]), text = U => '{\n' + Object.keys(U).sort().map(k => ' ' + JSON.stringify(k) + ': ' + U[k]).join(',\n') + '\n}\n';
module.exports = { units, gone, text, F };
if (require.main === module) {
  const { U, bad } = units(), n = Object.keys(U).length, c = [1, 2, 3, 4, 5, 6, 7].map(t => Object.values(U).filter(v => v === t).length), g = gone(U, web()); if (!n) bad.push('ไม่มีบ้านในผัง'); c.forEach((v, i) => { if (!v) bad.push('ไม่มีบ้านระดับ ' + (i + 1)); }); if (g.length) bad.push('หลังที่อยู่บนเว็บแล้วหายหรือเปลี่ยนระดับ ' + g.length + ' หลัง ' + g.slice(0, 5).join(' '));
  if (bad.length) { console.log('ไม่ผ่าน ' + bad.length + ' ข้อ\n  ' + bad.slice(0, 8).join('\n  ')); process.exit(1); }
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(R, F), text(U)); console.log('เขียนแล้ว บ้าน ' + n + ' หลัง ระดับ 1 ถึง 7: ' + c.join(' ')); }
  else { const same = fs.existsSync(path.join(R, F)) && fs.readFileSync(path.join(R, F), 'utf8') === text(U); console.log(same ? 'ผ่าน: ทะเบียนบ้านตรงกับผังเมือง ' + n + ' หลัง ระดับ 1 ถึง 7: ' + c.join(' ') : 'ไม่ผ่าน: ทะเบียนบ้านไม่ตรงกับผังเมือง รัน node tools/estate-units.js --write'); process.exit(same ? 0 : 1); }
}
