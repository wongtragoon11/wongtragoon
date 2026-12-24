'use strict';
// ตัววัดชั่วคราวของรอบ 290 (ไม่เข้าเกม ไม่เข้าด่าน): หาเหตุที่ผู้ตัดสินนับไกลเกิน 1 ครั้งในข้อ ก1 ทำแบบเดียวกับชุดเดิมทุกขั้นหลายรอบ แล้วจดลำดับข้อความตำแหน่งที่เซิร์ฟเวอร์ได้รับ
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep } = require('../r201/lib'), fight = require('../../../server/src/fight');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > ms) return false; await sleep(150); } };
(async () => {
  const T0 = Date.now(), H = await mk(process.argv[2] || 'index.html', {}), F = fight.start(H.th, { mode: 2 }); let nBad = 0, n = 0, tl = [], t0 = Date.now(), uA = '', uB = '';
  const nm = u => u === uA ? 'ตี' : u === uB ? 'ถูกตี' : 'อื่น', seen0 = F.seen.bind(F), ju = F.judge.bind(F);
  F.seen = ops => { for (const o of ops) if (o.p[0] === 'presence' && o.p.length >= 3) tl.push([Date.now() - t0, nm(o.p[2]), o.p[1], o.v === null ? 'ลบ' : o.p.length > 3 ? o.p[3] + '=' + String(o.v).slice(0, 12) : [o.v.x, o.v.y].join(',')]); seen0(ops); };
  F.judge = (f, t, v, now, w) => { const r = ju(f, t, v, now, w); if (v && v.d !== undefined && v.k !== 1 && !v.x) { const a = F.pos.get(f), b = F.pos.get(t); tl.push([Date.now() - t0, nm(f) + 'ตีถึง', r || 'ปกติ', a ? [a.x, a.y].join(',') : '-', b ? [b.x, b.y].join(',') : '-']); } return r; };
  while (Date.now() - T0 < 190000) {
    n++; const cB = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    const A = wrap(await H.client('ผู้ตีวัด' + 'กขคงจฉชซญฎฐฑ'[n % 12] + (n / 12 | 0), 'x287a' + n + '@test.x', {})), B = wrap(await H.client('ผู้ถูกตีวัด' + 'กขคงจฉชซญฎฐฑ'[n % 12] + (n / 12 | 0), 'x287b' + n + '@test.x', { ctx: cB })), uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid'); uA = await uid(A); uB = await uid(B);
    const ready = "(()=>{window.__NEWACC=false;mode='play';mn=null;S.hp=mhp();S.qi=mqi();S.pvp=1;return 1})()", spot = await A.ev("(()=>{const z=Z.find(q=>q.id==='rs');return [Math.round((z.r[0]+z.r[2])/2),Math.round((z.r[1]+z.r[3])/2)]})()");
    const see = async () => (await A.ev('(HOOK.liveAll()||[]).some(v=>v&&v.id===' + JSON.stringify(uB) + ')')) && (await B.ev('(HOOK.liveAll()||[]).some(v=>v&&v.id===' + JSON.stringify(uA) + ')'));
    await A.focus(); await A.ev(ready); await B.ev(ready); const s0 = await see(); tl = []; t0 = Date.now(); const f0 = F.cnt.far, h0 = F.cnt.hit, g0 = F.cnt.gone;
    for (const [P, d] of [[A, 0], [B, 1]]) await P.ev(`(tele(${spot[0] + d},${spot[1]},''),1)`); const t1 = Date.now() - t0; await until(see, 15000); const t2 = Date.now() - t0, tp = [];
    for (let i = 0; i < 30; i++) { if (i % 6 === 0) { await A.ev(ready); await B.ev(ready); } tp.push(Date.now() - t0); await A.press('1', 160); } await sleep(1200);
    const far = F.cnt.far - f0, own = JSON.stringify([await A.ev('[S.x,S.y]'), await B.ev('[S.x,S.y]')]); if (far) nBad++;
    console.log((far ? 'วัดได้ พบ ' : 'วัดได้ ปกติ ') + 'คู่ที่ ' + n + ' เห็นกันก่อนย้าย ' + s0 + ' ย้ายเสร็จ ' + t1 + ' เงื่อนไขผ่าน ' + t2 + ' ตี ' + (F.cnt.hit - h0) + ' ไกลเกิน ' + far + ' ไม่รู้ตำแหน่ง ' + (F.cnt.gone - g0) + ' อยู่ที่ ' + own + ' กดเมื่อ ' + tp.slice(0, 4).join(',') + (far ? ' ลำดับ ' + tl.filter(x => x[2] !== 'ปกติ' || x[0] < 1500).slice(0, 40).map(x => x.join(' ')).join(' | ') : ''));
    for (const P of [A, B]) try { await P.page.context().close(); } catch (e) { }
  }
  console.log('วัดได้ สรุป ' + n + ' คู่ พบ ' + nBad); await H.close(); process.exit(1);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
