// รอบ 242: ตัวกันเสียงบรรยากาศประจำเขตของโลกปัจจุบันดังกลบเสียงอื่น (บั๊ก B242-01 ผู้บงการแจ้ง 19 ธ.ค. 2569 02:43 ถึง 02:44 เสียงบรรยากาศย่านใหม่ดังกลบหมด)
// ใช้: node tools/tests-r209/r242/t_amb242.js   (ต้องมี ffmpeg) อ่านลูปประจำเขตจากรายการชุดเสียงประจำ (sfx189) ในไฟล์เกม ถอดไฟล์เสียงจริงที่ฝังไว้ วัดความดังแบบ LUFS
// ความดังในเกม = ความดังของไฟล์ + ค่าความดังของเขต (เดซิเบล) เทียบกับย่านรื่นรมย์ (mw1) ที่ผู้บงการฟังแล้วพอดี
// กฎ: แผนที่ภายนอกของโลกปัจจุบัน (ตัวสร้างเมือง out=1) ต่างจากย่านรื่นรมย์ไม่เกิน 3 เดซิเบล / ทุกเขตของโลกปัจจุบันดังกว่าย่านรื่นรมย์ไม่เกิน 8 เดซิเบล
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const REPO = path.join(__dirname, '..', '..', '..'), html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const blk = id => { const t = '<script type="application/json" id="' + id + '">', i = html.indexOf(t); if (i < 0 || html.indexOf(t, i + 1) >= 0) throw new Error('ไม่พบ ' + id); const a = i + t.length; return JSON.parse(html.slice(a, html.indexOf('</script>', a))) };
const M = blk('sfx189'), P = require('../../soundpack.js').sounds(html, REPO), src = fs.readFileSync(path.join(REPO, 'src/modern/systems/districtSystem.js'), 'utf8');
const ZN = {}; for (const m of src.matchAll(/zone\('(\w+)',[^\n]*?\[\s*'(r_\w+)'\s*,\s*([\d.]+)\s*,\s*0\s*\][^\n]*?,(\d)\);/g)) ZN[m[1]] = { f: m[2], g: +m[3], out: +m[4] };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'amb242-'));
const lufs = b => { const f = path.join(tmp, 'x.mp3'); fs.writeFileSync(f, b); const o = cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }); const m = /Integrated loudness:\s*\n\s*I:\s*(-?[\d.]+) LUFS/.exec(o.stderr || ''); return m ? +m[1] : NaN };
const bytes = b => { if (b[1] === -1) { const e = P[b[0]]; if (!e || !e.b) throw new Error('ไม่พบไฟล์ฝัง ' + b[0]); return e.b } const pk = M.packs[b[1]]; if (!pk) throw new Error('ไม่พบก้อนเสียง ' + b[1]); return fs.readFileSync(path.join(REPO, pk.f)).subarray(b[2], b[2] + b[3]) };
let pass = 0, fail = 0; const T = (n, c, i) => { if (c) pass++; else fail++; console.log((c ? 'ผ่าน ' : 'ตก ') + n + (c ? '' : ' ' + JSON.stringify(i))) };
const eff = z => { const b = M.beds[z]; if (!Array.isArray(b)) return null; const L = lufs(bytes(b)); return { L, g: b[6], e: L + 20 * Math.log10(b[6]) } };
const e1 = eff('mw1'); T('ก1 วัดความดังลูปของย่านรื่นรมย์ได้', !!e1 && Number.isFinite(e1.e), e1);
const ids = Object.keys(ZN).sort(); T('ก2 อ่านเขตของตัวสร้างเมืองได้ครบ อย่างน้อย 5 เขต', ids.length >= 5 && ['mw2','mw3','mwr1','mws1','mwt1'].every(k => ids.includes(k)), ids);
for (const z of ids) {
  const r = eff(z), d = r && e1 ? +(r.e - e1.e).toFixed(1) : NaN, q = ZN[z];
  T('ข ' + z + ' ลูปในรายการตรงกับตัวสร้างเมือง (ไฟล์และความดัง)', !!r && M.beds[z][0] === q.f && M.beds[z][6] === q.g, { bed: M.beds[z], q });
  T('ค ' + z + (q.out ? ' แผนที่ภายนอก ดังต่างจากย่านรื่นรมย์ไม่เกิน 3 เดซิเบล' : ' ดังกว่าย่านรื่นรมย์ไม่เกิน 8 เดซิเบล') + ' (ต่าง ' + d + ' เดซิเบล)', Number.isFinite(d) && (q.out ? Math.abs(d) <= 3 : d <= 8), { r, e1: e1.e });
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('ผล: ผ่าน ' + pass + ' ไม่ผ่าน ' + fail);
process.exit(fail ? 1 : 0);
