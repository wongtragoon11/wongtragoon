// รอบ 339 เซิร์ฟเวอร์ลดค่าพลังที่ไม่ได้จ่าย กับเกมตัวจริงและเซิร์ฟเวอร์ตัวจริง (กฎสูงสุดข้อหก)
// ใช้: node --no-warnings tools/tests-r209/r339/t_mend339.js index.html   คอมพิวเตอร์ 1 เครื่อง ค่าที่แก้ในเกมเป็นแบบที่ตัวกันในเกมไม่ได้คืนให้เอง
// ก คนเล่นปกติไม่ถูกแตะ  ข แก้ค่าพลังในเครื่อง เซิร์ฟเวอร์สั่ง เกมโหลดใหม่เอง ค่ากลับเท่าที่จ่ายจริง ตัวกันในเกมไม่ดันกลับ และเล่นต่อได้  โครงคัดลอกจาก r305/t_pow305.js
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'), { mk, wrap, sleep, T, done } = require('../r201/lib');
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await f(); if (v) return v; } catch (e) { } await sleep(150); } return null; };
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r339/t_mend339.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), th = H.th, BK = [th.money, th.items, th.realm], PW = th.pbook; let off = 0; const now = () => Date.now() + off; PW.o.now = now; th.truth.o.now = now;
  const B = require(path.join(__dirname, '..', '..', '..', 'server', 'src', 'mend.js')).start(th, { want: 2, now, live: 1e9 }); B.tick();
  const A = wrap(await H.client('ลดพลังสามสามเก้า', 'p339a@test.x', {})); await sleep(3000); await A.play(); await A.focus(); const u = await A.page.evaluate(() => window.__FFB_AUTH.currentUser.uid);
  const saved = async () => { for (let i = 0; i < 6; i++) { await A.ev('(rlFlush(),RL.c=RL.b.slice(),save(),1)'); const n = await A.ev('[ML.n,IL.n,RL.n].join()'); if (await until(async () => { for (const M of BK) M.tick(); const g = BK.map(M => M.get(u)); return g.every(Boolean) && g.map(x => x.n).join() === n; }, 4000)) return true; } return false; };
  const look = () => { off += 300000; return th.truth.look(u).pbook || ''; }, val = () => A.ev("JSON.stringify([S.pal||0,(S.swu&&S.swu.me&&S.swu.me.a)||0,(S.swu&&S.swu.mx&&S.swu.mx.me&&S.swu.mx.me.a)||0,(S.skm84&&S.skm84.fist)||0,S.known.length])");
  await A.ev("(()=>{xpg('gm',()=>{S.step=45;S.exp=1e15});S.known.includes('qiblast')||S.known.push('qiblast');mode='play';mn=null;return 1})()"); await sleep(1500);
  await saved(); look(); await saved(); look(); look(); const v0 = await val(); T('ก1 คนเล่นปกติ ไม่ถูกสั่งแก้', B.cnt.sent === 0 && B.err === 0 && !PW.status().bad, [B.status(), B.lastE, v0]);
  await A.page.evaluate(() => { window.__T339 = 1; }); const k = await A.ev("(()=>{const k=Object.keys(SK).find(k=>!S.known.includes(k));S.pal=5;S.skm84={fist:6};window.__SWUP.UP().me.a=40;S.known.push(k);save();return k})()"); const ok = await saved(), v1 = await val(); await until(() => JSON.parse(th.store.leaf(['saves', u, 'js'])).pal === 5, 20000); /* เซฟขึ้นช้ากว่าสมุดได้ รอให้ค่าที่แก้ถึงเซิร์ฟเวอร์จริงก่อน */ for (let i = 0; i < 5 && !B.cnt.sent; i++) { await sleep(700); for (const M of BK) M.tick(); /* สมุดลงถึงเซฟก้อนนี้ก่อน จึงตัดสินได้ */ look(); }
  T('ข1 แก้ตำหนักเทพ แต้มสงคราม ขั้นฝึกวิชา และวิชาในเครื่อง เซฟขึ้นแล้วเซิร์ฟเวอร์จับได้และส่งคำสั่ง', ok && v1 !== v0 && B.cnt.sent === 1, [ok, v0, v1, k, B.status(), B.lastE, th.realm.db.prepare('SELECT w,r FROM powled').all()]);
  const re = await until(() => A.page.evaluate(() => performance.now() < 60000 && window.__T339 === undefined && document.readyState === 'complete'), 60000); if (re) await H.login(A, {}); /* เกมโหลดหน้าใหม่เองแล้ว เข้าสู่ระบบเหมือนผู้เล่น */ await sleep(2500); await A.play(); const v2 = await val(); T('ข2 เกมโหลดใหม่เอง ค่าพลังทั้งสี่เรื่องกลับเท่าเดิม', re && v2 === v0, [re, v0, v2]);
  await sleep(9500); const v3 = await val(), fx = await A.ev('JSON.stringify(S.fixd||[])'); T('ข3 ผ่านไปเก้าวินาที ตัวกันค่าห้ามลดในเกมไม่ดันค่ากลับ', v3 === v0 && /pb-/.test(fx), [v3, fx]);
  const ok2 = await saved(); look(); await saved(); look(); T('ข4 เล่นต่อและเซฟได้ตามปกติ ไม่ถูกสั่งซ้ำ คำสั่งถูกลบแล้ว', ok2 && B.cnt.sent === 1 && B.cnt.stop === 0 && B.W.size === 0 && !th.store.get(['svfix', u]), [ok2, B.status()]);
  const er = A.errs(), ck = [].concat(await A.chk()); T('ข5 ไม่มีข้อผิดพลาดในคอนโซล และตัวตรวจในเกมเงียบ', !er.length && !ck.filter(x => /สงครามสำนัก|วิชา|กู้เซฟ|สำรอง/.test(x)).length, [er.slice(0, 3), ck.slice(0, 5)]);
  const n = done('รอบ 339 เซิร์ฟเวอร์ลดค่าพลังที่ไม่ได้จ่ายในเกมจริง'); await H.close(); process.exit(n ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
