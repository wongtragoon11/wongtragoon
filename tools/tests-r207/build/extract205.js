// รอบ 205: ดึงไฟล์เสียงจากตัวเกม (ไฟล์ที่เกมเล่นจริง) ไว้ทำไฟล์ตัวอย่างให้ฟัง ไม่ได้อยู่ในตัวเกม
// ใช้: node build/extract205.js ไฟล์เกม โฟลเดอร์ปลายทาง ชื่อ1 ชื่อ2 ...  (ชื่อไฟล์ หรือชื่อชุด ชื่อชุดเอาทุกไฟล์ของชุด)
const fs = require('fs'), path = require('path');
const { mk, wrap, sleep } = require('../r201/lib');
(async () => {
  const [file, out, ...names] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const H = await mk(file); const A = wrap(await H.client('ดึงเสียง', 'extract205@test.x')); await sleep(2500);
  for (let i = 0; i < 80 && !(await A.ev('window.__AUDIO.KN.done')); i++)await sleep(250);
  const R = await A.page.evaluate(async (names) => {
    const U = window.__AUDIO, KN = U.KN, out = {};
    const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s) };
    for (const nm of names) {
      const L = KN.url[nm] ? [nm] : U.rs(nm); out[nm] = [];
      for (const n of L) { let u8 = KN.bytes[n]; if (!u8 && KN.url[n]) { try { u8 = new Uint8Array(await (await fetch(KN.url[n])).arrayBuffer()) } catch (e) { u8 = null } } out[nm].push([n, u8 ? b64(u8) : null, KN.dur[n] || 0]) }
    }
    return out;
  }, names);
  const idx = {};
  Object.keys(R).forEach(nm => { idx[nm] = []; R[nm].forEach(([n, b, d]) => { if (!b) return; fs.writeFileSync(path.join(out, n + '.bin'), Buffer.from(b, 'base64')); idx[nm].push([n, d]) }) });
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(idx, null, 1));
  console.log(Object.keys(idx).map(k => k + ':' + idx[k].length).join(' '));
  await H.close();
})().catch(e => { console.error('CRASH', e); process.exit(2) });
