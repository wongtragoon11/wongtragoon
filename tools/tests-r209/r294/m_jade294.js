'use strict';
// ตัววัดรอบ 294 (ไม่ใช่ข้อทดสอบ): นับไบต์จริงบนสายของของที่ใช้กับคนอื่น ยันต์เรียกสหาย โทรโข่ง พลุมงคล ยันต์จดตำแหน่ง ผู้เล่น 2 เครื่องกับเซิร์ฟเวอร์ไทยตัวจริง
// ใช้: node --no-warnings tools/tests-r209/r294/m_jade294.js index.html
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const up = [], dn = [], W0 = globalThis.WebSocket; globalThis.WebSocket = class extends W0 { constructor(...a) { super(...a); this.addEventListener('message', e => dn.push([Date.now(), String(e.data)])); } send(m) { up.push([Date.now(), String(m)]); return super.send(m); } };
const { mk, wrap, sleep } = require('../r201/lib');
(async () => {
  const H = await mk(process.argv[2] || 'index.html', {}), A = wrap(await H.client('วัดหนึ่ง', 'm294a@test.x', {})), B = wrap(await H.client('วัดสอง', 'm294b@test.x', {})), uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid'), uA = await uid(A), uB = await uid(B);
  for (const P of [A, B]) await P.play(); for (const [P, x] of [[A, 281], [B, 340]]) await P.ev(`(tele(${x},300,''),S.hp=mhp(),1)`); for (let i = 0; i < 200 && !(await A.ev(`!!(window.__ONL93.cur&&window.__ONL93.cur['${uB}'])`)); i++) await sleep(200);
  for (const [P, u, n] of [[A, uB, 'วัดสอง'], [B, uA, 'วัดหนึ่ง']]) await P.ev(`(S.fr196={L:[{u:'${u}',n:'${n}',a:Date.now(),s:0}],n:1,o:0},1)`); for (const i of ['ccall', 'cmega', 'cfire', 'cmark']) await A.ev(`(HOOK.pconGift('${i}',3,'วัด'),1)`); await sleep(2500);
  const cnt = async (name, re, f, ms) => { const a = up.length, b = dn.length; await f(); await sleep(ms); const U = up.slice(a).filter(x => re.test(x[1])), D = dn.slice(b).filter(x => re.test(x[1])), by = L => L.reduce((s, x) => s + Buffer.byteLength(x[1]), 0); console.log(name + ': ส่งขึ้น ' + U.length + ' ข้อความ ' + by(U) + ' ไบต์ ส่งลงทั้งสองเครื่อง ' + D.length + ' ข้อความ ' + by(D) + ' ไบต์'); if (process.env.M_V) U.concat(D).slice(0, 6).forEach(x => console.log('   ' + x[1].slice(0, 260))); };
  await cnt('ยันต์เรียกสหาย ชวน ตกลง ย้าย ครบรอบ', /"p":"pm\/|"m":"[^"]{0,6}S\|/, async () => { await A.play(); await A.ev("(useItem('ccall'),1)"); await A.page.keyboard.press('Enter'); await sleep(250); await A.page.keyboard.press('Enter'); for (let i = 0; i < 40 && !(await B.ev('!!HOOK.jd.CL.ask')); i++) await sleep(200); await B.play(); await B.ev('(A.prem126(),1)'); await sleep(200); await B.ev("(mn.ent(mn.items.find(x=>/^ไปหา /.test(x.t))),1)"); }, 4000);
  await cnt('โทรโข่งเซียน', /worldann|โทรโข่ง|annw|wann/i, async () => { await A.play(); await A.focus(); await A.ev("(useItem('cmega'),1)"); await sleep(400); await A.type('ทดสอบข้อความโทรโข่งความยาวปกติ'); }, 4000);
  await cnt('พลุมงคล', /J1\|/, async () => { await A.play(); await A.ev("(tele(338,300,''),1)"); await sleep(1200); await A.ev("(useItem('cfire'),1)"); }, 5000);
  await A.play(); await A.ev("(useItem('cmark'),1)"); await A.ev("(mn.ent(mn.items.find(x=>x.a==='set')),1)"); await A.ev("(tele(300,320,''),1)"); await sleep(1500); await cnt('ยันต์จดตำแหน่ง (แถวตำแหน่งของคนใช้)', new RegExp('presence/[^"]*' + uA), async () => { await A.ev("(useItem('cmark'),1)"); await A.page.keyboard.press('Enter'); }, 1200);
  await H.close(); process.exit(0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
