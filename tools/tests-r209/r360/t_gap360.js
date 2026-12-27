'use strict';
// รอบ 360 (B360-01): เซิร์ฟเวอร์เริ่มบริการใหม่ระหว่างผู้เล่นหาเงินและของถี่ๆ สมุดทั้งสามเล่มต้องไม่ขาดช่วง คนเล่นปกติต้องไม่ถูกหักยอด
// ใช้: node --no-warnings tools/tests-r209/r360/t_gap360.js index.html   คอมพิวเตอร์ 1 เซิร์ฟเวอร์ตัวจริงเก็บลงดิสก์ ราว 2 นาทีครึ่ง
// หลังเปิดใหม่ เซิร์ฟเวอร์ตรวจบัตรผ่านไม่ได้ชั่วครู่ (ยังโหลดกุญแจไม่ได้) แล้วกลับมาปกติ เกมรุ่นก่อนแก้หันไปฝากเซฟที่สำรองห้านาทีและทิ้งรายการในสมุด
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; for (const k of ['MONEY', 'ITEMS', 'REALM']) process.env['IPO_' + k] = '0';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ipo-gap360-')); process.env.IPO_TH_DB = path.join(DIR, 'game.db');
const { mk, wrap, sleep, T, done } = require('../r201/lib'), SRC = path.join(__dirname, '..', '..', '..', 'server', 'src'), { createServer } = require(path.join(SRC, 'server.js')), { TokenVerifier, AuthError, AuthWait } = require(path.join(SRC, 'auth.js'));
const NM = ['money', 'items', 'realm'], until = async (f, ms) => { const t = Date.now(); for (;;) { let v = null; try { v = await f() } catch (e) { } if (v || Date.now() - t > ms) return v; await sleep(150) } };
const books = th => { for (const k of NM) th[k] = require(path.join(SRC, k + '.js')).start(th, { file: path.join(DIR, k + '.db'), every: 100 }); return th; };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r360/t_gap360.js ไฟล์เกม'); process.exit(2) }
  // ---------- ก คำตอบของเซิร์ฟเวอร์ตอนยังตรวจบัตรไม่ได้ (ไม่เปิดเกม) ----------
  { let up = 0, n = 0; const v = new TokenVerifier({ projectId: 'x', fetch: async () => { n++; if (!up) throw new Error('ต่อไม่ได้'); return { ok: false, status: 500 } } }), b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), tok = b({ alg: 'RS256', kid: 'k1' }) + '.' + b({ sub: 'u1' }) + '.xx', s = createServer({ port: 0, verifier: v }), port = await s.listen(); const get = t => new Promise(r => http.get({ port, path: '/saves/u1/sv.json?auth=' + t }, q => { q.resume(); r(q.statusCode) }));
    const a = await get(tok), c = await get('abcd'), e = await v.verify(tok).catch(x => x); await s.close();
    T('ก1 ยังโหลดกุญแจไม่ได้ ตอบว่าให้ลองใหม่ (503) ไม่ใช่บัตรผิด ส่วนบัตรผิดจริงยังตอบ 401', a === 503 && c === 401 && !!AuthWait && e instanceof AuthWait && !(e instanceof AuthError) && n > 0, [a, c, String(e && e.code), n]); }
  // ---------- ข เริ่มบริการใหม่ระหว่างเล่น ----------
  const H = await mk(file, {}); books(H.th); let A = wrap(await H.client('คนล่าสามหกศูนย์', 'g360@test.x', { ctx: await H.mkCtx() })); await sleep(6000); await A.play(); const uid = await A.page.evaluate(() => window.__FFB_AUTH.currentUser.uid);
  const srv = () => NM.map(k => { const g = H.th[k] && H.th[k].on ? H.th[k].get(uid) : null; return g ? g.n : -1 }), cli = () => A.ev('[window.__ML278,window.__IL284,window.__RL286].map(L=>[L.n,L.q.length?L.q[0].n-(L.q[0].k||1)+1:0,L.ak])');
  await A.ev("(window.zz360=setInterval(()=>{try{mny('pkc,rab',()=>{S.coin=(S.coin||0)+1});add('fur',1,'zz');xpg('kill,rab',()=>{S.exp=(S.exp||0)+1})}catch(e){window.zzE=String(e)}},330),1)"); const s0 = await until(async () => { const a = srv(); return a[0] > 10 && a[1] > 10 ? a : null }, 30000);
  // เริ่มบริการใหม่ลำดับเดียวกับของจริง แล้วช่วงแรกตรวจบัตรไม่ได้ ตอบรหัส code (401 = เซิร์ฟเวอร์รุ่นก่อนแก้ 503 = รุ่นนี้)
  const restart = async code => { const old = H.th, p = old.port; for (const k of NM) old[k].stop(); await old.close();
    const block = http.createServer((q, r) => { r.writeHead(/^OPTIONS$/.test(q.method) ? 204 : code, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,PUT,PATCH,POST,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' }); r.end('{"error":"x"}') }); block.on('upgrade', (q, s) => s.destroy()); await new Promise(r => block.listen(p, '127.0.0.1', r)); await sleep(6000); await new Promise(r => { if (block.closeAllConnections) block.closeAllConnections(); block.close(r) });
    const th = createServer({ port: p, testAuth: true, dataFile: process.env.IPO_TH_DB }); th.port = await th.listen(); th.denials = []; books(th); for (const k of ['maker', 'friends', 'gear', 'dice']) th[k] = old[k]; H.th = th; };
  await restart(401);
  const L = []; let hole = 0; const t0 = Date.now(); while (Date.now() - t0 < 75000) { await sleep(1500); const [c, s] = [await cli().catch(() => null), srv()]; if (!c) continue; const bad = c.map((q, i) => s[i] >= 0 && q[1] > s[i] + 1); if (bad.some(Boolean)) hole++; L.push([Math.round((Date.now() - t0) / 1000), c, s]); }
  const g = L.filter((_, i) => i % 8 === 0); console.log('วัดได้ ช่วงที่เกมทิ้งรายการก่อนเซิร์ฟเวอร์ได้รับ ' + hole + ' ครั้ง ' + JSON.stringify(g).slice(0, 700) + ' ' + (await A.ev('window.zzE||""')));
  T('ข1 เซิร์ฟเวอร์เริ่มใหม่และตรวจบัตรไม่ได้ชั่วครู่ เกมไม่ทิ้งรายการในสมุดเล่มใดก่อนเซิร์ฟเวอร์ได้รับ', !!s0 && L.length > 20 && hole === 0, { s0, hole, last: L[L.length - 1] });
  // หน้าเกมรีเซ็ตเองหลังอัปเดต แบบเดียวกับวันที่เกิดเรื่อง
  const c1 = await cli(); await A.ev("(clearInterval(window.zz360),1)"); const cx = A.page.context(); await A.page.close({ runBeforeUnload: false }); await sleep(1500); A = wrap(await H.client('คนล่าสามหกศูนย์', 'g360@test.x', { ctx: cx })); await sleep(6000); await A.play(); const eq = await until(async () => { await A.ev('(save(),1)'); await sleep(1200); const c = await cli(), s = srv(); return c.every((q, i) => q[0] === s[i]) && s; }, 45000);
  const odd = () => NM.map(k => H.th[k].db.prepare("SELECT w,d,r FROM led WHERE r='gap' OR w='fixsum' OR r='open'").all().length), o1 = odd(), own = NM.map(k => H.th[k].db.prepare('SELECT COUNT(DISTINCT ep) AS n FROM led WHERE uid=?').get(uid).n);
  T('ข2 หน้าเกมรีเซ็ตแล้วสมุดทั้งสามเล่มเดินต่อ ไม่ขาดช่วง ยอดลงตัว ไม่มีส่วนเกินให้หักจากคนเล่นปกติ', !!eq && !o1.some(Boolean), { c1, eq, o1, own });
  // เซิร์ฟเวอร์รุ่นนี้ตอบว่าให้ลองใหม่ เกมกลับมาส่งเซฟที่เซิร์ฟเวอร์ไทยทันที ไม่หายไปห้านาที
  await A.ev("(window.zz360=setInterval(()=>{try{mny('pkc,rab',()=>{S.coin=(S.coin||0)+1})}catch(e){}},330),1)"); await sleep(3000); await restart(503); const n0 = (await cli())[0][0], t1 = Date.now(), bk = await until(() => srv()[0] >= n0, 40000), sec = Math.round((Date.now() - t1) / 1000); console.log('วัดได้ เซฟกลับมาถึงเซิร์ฟเวอร์หลังเปิดใหม่ ' + sec + ' วินาที'); await A.ev('(clearInterval(window.zz360),1)');
  T('ข3 เซิร์ฟเวอร์บอกว่าให้ลองใหม่ เซฟกลับมาถึงภายใน 40 วินาที และไม่มีช่วงขาด', !!bk && !odd().some(Boolean), { sec, odd: odd() });
  const n = done('รอบ 360 สมุดไม่ขาดช่วงตอนเซิร์ฟเวอร์เริ่มใหม่'); for (const k of NM) H.th[k].stop(); await H.close(); try { fs.rmSync(DIR, { recursive: true }) } catch (e) { } process.exit(n ? 1 : 0);
})().catch(e => { console.log('ชุดทดสอบล้ม ' + (e && e.stack || e)); process.exit(1) });
