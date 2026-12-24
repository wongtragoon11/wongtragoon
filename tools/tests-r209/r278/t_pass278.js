// รอบ 278 ป้ายผ่านโลกใบเล็กต้องมีเสียงเวลาได้รับและใช้ และตัวตรวจต้องไม่ฟ้องว่าไอเทมไม่มีเสียงทุกครั้งที่มีคนซื้อโลกใบเล็ก (B278-04 ตัวตรวจบนเซิร์ฟเวอร์เตือน 24 ธ.ค. 2569 13:31 หลังผู้เล่นรีเซ็ตพร้อมกัน)
// ใช้: node --no-warnings tools/tests-r209/r278/t_pass278.js index.html   คอมพิวเตอร์ 1 โทรศัพท์ 1 เซิร์ฟเวอร์ตัวจริง ป้ายมาจากช่อง pwpass ของฐานข้อมูลแบบเดียวกับของจริง
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep, T, done } = require('../r201/lib');
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const until = async (f, ms) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(200); } };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r278/t_pass278.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), W = ['0a1b2c3d4e', '5f60718293', 'c4d5e6f708']; H.th.engine.write(null, W.map((h, i) => ({ p: 'pwpass/' + h, v: { u: 'owner' + i, n: 'เจ้าของโลก' + (i + 1), r: 1, t: 1 } })), { admin: true });
  const A = wrap(await H.client('ป้ายผ่านคอมสองเจ็ดแปด', 'p278a@test.x', {})), P = wrap(await H.client('ป้ายผ่านมือถือสองเจ็ดแปด', 'p278p@test.x', { ctx: await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }) })); await sleep(5000); await A.play(); await P.play();
  const ids = W.map(h => 'pwp_' + h + '_1'), has = C => C.ev(`${JSON.stringify(ids)}.filter(i=>I[i]).length`), RE = /ไอเทมไม่มีเสียงของตัวเอง/;
  const n = [await until(async () => (await has(A)) === 3 && 3, 20000), await until(async () => (await has(P)) === 3 && 3, 20000)]; T('ก1 โลกใบเล็กของผู้เล่น 3 คนบนเซิร์ฟเวอร์ เกมรู้จักป้ายผ่านครบทั้งคอมพิวเตอร์และโทรศัพท์', n.join() === '3,3', n);
  const c = [...await A.chk(), ...await P.chk(), ...await A.dgh(), ...await P.dgh()].filter(t => RE.test(t)); T('ก2 ตัวตรวจไม่ฟ้องว่าป้ายผ่านไม่มีเสียง', !c.length, c);
  const get = C => C.ev(`(()=>{const Q=window.__Q9IQ,n=Q.n;Q.t=0;add('${ids[1]}',1);const r={up:Q.n-n,mine:Q.last['${ids[1]}']>0};remN('${ids[1]}',1);return r})()`); await sleep(2500); const g = [await get(A), await get(P)]; T('ก3 ได้รับป้ายผ่านแล้วมีเสียง (เดิมเงียบ)', g.every(x => x.up === 1 && x.mine), g);
  const z = await A.ev("(()=>{I.zz278={n:'ของทดสอบ',u:'m'};const f=()=>CHK.map(f=>{try{return f()}catch(e){return []}}).flat().filter(t=>/ไอเทมไม่มีเสียงของตัวเอง/.test(t));const a=f();delete I.zz278;return {a,b:f()}})()"); T('ก4 ไอเทมอื่นที่ลืมทำเสียงจริงๆ ตัวตรวจยังฟ้อง เอาออกแล้วเงียบ', z.a.length === 1 && /zz278/.test(z.a[0]) && !z.b.length, z);
  await sleep(3000); const ca = await A.chk(), cp = await P.chk(), ea = A.errs(), ep = P.errs(); T('ก5 CHK ว่าง คอนโซลไม่มีข้อผิดพลาด ทั้งคอมพิวเตอร์และโทรศัพท์', !ca.length && !cp.length && !ea.length && !ep.length, { ca, cp, ea: ea.slice(0, 3), ep: ep.slice(0, 3) });
  await H.close(); process.exit(done('รอบ 278 ป้ายผ่านโลกใบเล็กมีเสียง') ? 1 : 0);
})().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(2) });
