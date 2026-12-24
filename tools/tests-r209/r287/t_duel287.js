'use strict';
// ชุดทดสอบรอบ 287: เซิร์ฟเวอร์ตัดสินการต่อสู้ระหว่างผู้เล่น เกมจริง 2 เครื่อง (คอมพิวเตอร์ตี โทรศัพท์ถูกตี) กับเซิร์ฟเวอร์ไทยตัวทดสอบที่เปิดผู้ตัดสินแบบตัดสินจริง
// ก ตีกันด้วยปุ่มจริง ต้องไม่ถูกตัดสินว่าผิดแม้ครั้งเดียว ทั้งเน็ตปกติและเน็ตช้า   ข ส่งค่าแรงเกินและรัวเกินกติกา เซิร์ฟเวอร์ตัดสินเอง ไม่พึ่งตัวตรวจในเครื่องของผู้เล่น
// ใช้: node --no-warnings tools/tests-r209/r287/t_duel287.js index.html    ต้องขึ้นว่า ผ่าน N ข้อ ไม่ผ่าน 0 ข้อ
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep } = require('../r201/lib'), THM = require('../r267/thmode'), fight = require('../../../server/src/fight');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > ms) return false; await sleep(150); } };
(async () => {
  const H = await mk(process.argv[2] || 'index.html', {}), F = fight.start(H.th, { mode: 2 }), CAP = F.T.cap; let ok = 0, bad = 0;
  const T = (n, c, i) => { if (c) ok++; else bad++; console.log((c ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (i !== undefined ? ' | ' + JSON.stringify(i).slice(0, 420) : '')); };
  const cB = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const A = wrap(await H.client('ผู้ตีสองแปดเจ็ด', 's287a@test.x', {})), B = wrap(await H.client('ผู้ถูกตีสองแปดเจ็ด', 's287b@test.x', { ctx: cB })), uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid'), uA = await uid(A), uB = await uid(B);
  const got = [], w0 = H.th.engine.onWrite; H.th.engine.onWrite = (ops, a) => { for (const x of ops) if (x.p[0] === 'pvp' && x.p[1] === uB && x.v && x.v.d !== undefined) got.push(fight.real(x.v)); if (w0) w0(ops, a); };
  const ready = "(()=>{window.__NEWACC=false;mode='play';mn=null;S.hp=mhp();S.qi=mqi();S.pvp=1;return 1})()", spot = await A.ev("(()=>{const z=Z.find(q=>q.id==='rs');return [Math.round((z.r[0]+z.r[2])/2),Math.round((z.r[1]+z.r[3])/2)]})()"), c0 = () => Object.assign({}, F.cnt), wrong = (a, b) => ['cap', 'lv', 'fast', 'far'].reduce((n, k) => n + b[k] - a[k], 0);
  /* B292-07: ก่อนย้าย ทั้งคู่ยืนใกล้กันที่หมู่บ้านและเห็นกันอยู่แล้ว เงื่อนไข เห็นกัน จึงจริงทันทีก่อนตำแหน่งใหม่ถึงเซิร์ฟเวอร์ ตีครั้งแรกจึงถูกนับว่าไกลเกิน ต้องรอจนเซิร์ฟเวอร์จำตำแหน่งใหม่ของทั้งคู่แล้ว */
  const at = u => { const p = F.pos.get(u); return !!p && Math.abs(p.x - spot[0]) <= 3 && Math.abs(p.y - spot[1]) <= 3; };
  const meet = async () => { for (const [P, d] of [[A, 0], [B, 1]]) await P.ev(`(tele(${spot[0] + d},${spot[1]},''),1)`); await until(async () => at(uA) && at(uB) && (await A.ev('(HOOK.liveAll()||[]).some(v=>v&&v.id===' + JSON.stringify(uB) + ')')) && (await B.ev('(HOOK.liveAll()||[]).some(v=>v&&v.id===' + JSON.stringify(uA) + ')')), 15000); };
  const fightKeys = async n => { for (let i = 0; i < n; i++) { if (i % 6 === 0) { await A.ev(ready); await B.ev(ready); } await A.press('1', 160); } await sleep(1200); };
  await A.focus(); await A.ev(ready); await B.ev(ready); await meet();
  let a = c0(); await fightKeys(30); let b = c0(); T('ก1 ตีด้วยปุ่มจริง เซิร์ฟเวอร์เห็นทุกครั้ง ไม่ตัดสินว่าผิดแม้ครั้งเดียว และคนถูกตีเลือดลดจริง', b.hit - a.hit >= 5 && wrong(a, b) === 0 && got.length === b.hit - a.hit && (await B.ev('S.hp')) < (await B.ev('mhp()')), { a, b, got: got.length, hp: await B.ev('S.hp') });
  THM.lag(H, A.ctx || (A.page && A.page.context()), 300); a = c0(); await fightKeys(18); await sleep(900); b = c0(); T('ก2 คนตีเน็ตช้าไปกลับ 0.6 วินาที ก็ไม่ถูกตัดสินว่าผิด', b.hit - a.hit >= 3 && wrong(a, b) === 0, { a, b }); THM.lag(H, A.ctx || (A.page && A.page.context()), 0);
  // รอบ 291 (B291-14): วาร์ปมาเจอกันแล้วตีทันที ขณะที่เครื่องคนตียังรอคำตอบของตำแหน่งครั้งก่อน (MP.busy แบบที่เกิดจริงตอนเน็ตช้า) การตีจึงถึงเซิร์ฟเวอร์ก่อนตำแหน่งใหม่ของคนตี
  { const zr = await A.ev("Z.find(q=>q.id==='rs').r"), X3 = [Math.round(zr[0]) + 8, Math.round(zr[2]) - 8]; a = c0(); for (let k = 0; k < 4; k++) { const x = X3[k % 2]; await A.ev(ready); await B.ev(ready); await until(() => A.ev('!HOOK.vc().MP.busy'), 6000);
      await A.ev(`(()=>{const M=HOOK.vc().MP;M.busy=true;setTimeout(()=>{M.busy=false},1500);tele(${x},${spot[1]},'');return 1})()`); await B.ev(`(tele(${x + 1},${spot[1]},''),1)`); await until(() => A.ev(`(()=>{const v=(HOOK.liveAll()||[]).find(v=>v&&v.id===${JSON.stringify(uB)});return !!v&&Math.abs(v.x-${x + 1})<3})()`), 9000); for (let i = 0; i < 3; i++) await A.press('1', 120); await sleep(2200); }
    b = c0(); T('ก3 วาร์ปมาเจอกันแล้วตีทันที ตำแหน่งใหม่ถึงเซิร์ฟเวอร์ช้ากว่าการตี ก็ไม่ถูกตัดสินว่าไกล', b.hit - a.hit >= 6 && b.late > a.late && wrong(a, b) === 0, { a, b }); await A.ev(ready); await B.ev(ready); await meet(); await sleep(1500); }
  // ปิดตัวตรวจในเครื่องคนถูกตีก่อน จะได้วัดเฉพาะผลของเซิร์ฟเวอร์
  await A.ev(ready); await B.ev(ready); await meet(); await B.ev("(()=>{const X=window.__PV184;X.gate=()=>'';X.cap=(d,h,att)=>({d,h,att});return 1})()"); got.length = 0; a = c0();
  await A.ev(`(window.ch287=async(n,d,e,ms)=>{const m=HOOK.vc().MP,rt=m.rt,u=m.auth.currentUser.uid;let k=0,f=0;for(let i=0;i<n;i++){rt.set(rt.ref(m.rdb,'pvp/${uB}/'+u+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),Object.assign({n:String(S.pname),s:S.step|0,d,t:rt.serverTimestamp()},e?{e}:{})).then(()=>k++,()=>f++);await new Promise(r=>setTimeout(r,ms))}window.chR=[k,f]},1)`);
  const cheat = async (n, d, e, ms) => { await A.ev(`(window.chR=null,window.ch287(${n},${d},${e},${ms}),1)`); await until(async () => !!(await A.ev('window.chR')), 20000); };
  for (let i = 0; i < 3; i++) { await B.ev(ready); await meet(); await cheat(1, 9999999, 5, 50); await sleep(700); } b = c0(); /* เพดานของขั้นยังแรงพอให้คนถูกตีตายแล้วไปเกิดที่อื่น จึงพากลับมาก่อนทุกครั้ง */
  T('ข1 คนโกงส่งความเสียหายเกินขั้นพันเท่า ที่ถึงเครื่องคนถูกตีเหลือไม่เกินเพดานของขั้น', b.cap - a.cap === 3 && got.length === 3 && got.every(d => d <= CAP[0][0]), { got, cap: CAP[0][0], a, b });
  /* ระหว่างรัว คนถูกตีต้องไม่ตาย ตายแล้วไปเกิดไกล ครั้งที่เหลือจะนับเป็นไกลเกินแทนถี่เกิน จึงเติมเลือดทุก 20 มิลลิวินาที */
  await A.ev(ready); await B.ev(ready); await meet(); await B.ev("(window.hp287=setInterval(()=>{S.hp=mhp();S.dead=0},20),1)"); await sleep(4000); got.length = 0; a = c0(); const m = await A.mark(); await cheat(80, 1, 0, 25); await sleep(1200); b = c0(); const R = await A.ev('window.chR'), says = (await A.says(m)).join(' ');
  T('ข2 คนโกงรัว 80 ครั้ง โดนเท่าที่กติกาให้ ที่เหลือไม่ถึงคนถูกตี', got.length >= 20 && got.length <= 60 && b.fast - a.fast >= 20 && got.length + b.fast - a.fast === 80 && b.far === a.far, { got: got.length, a, b, R }); await B.ev('(clearInterval(window.hp287),1)'); T('ข3 คนตีได้ยินว่าตีถี่เกินกำหนด ด้วยข้อความเดิมของเกม', /ส่งถี่เกินกำหนด/.test(says), says.slice(0, 200));
  await A.ev(ready); await B.ev(ready); await meet(); await sleep(3000); a = c0(); await fightKeys(12); b = c0(); T('ข4 เลิกโกงแล้วตีได้ตามปกติทันที ไม่มีใครถูกล็อก', b.hit - a.hit >= 2 && wrong(a, b) === 0, { a, b });
  const er = [A, B].map(P => P.errors.filter(e => !/404|อสูรเดินเตร่/.test(e))); T('ค1 ไม่มีข้อผิดพลาดในคอนโซล ผู้ตัดสินไม่ผิดพลาดเอง', er.every(x => !x.length) && F.err === 0, { er: er.map(x => x.slice(0, 2)), e: F.lastE });
  console.log('== รอบ 287 เซิร์ฟเวอร์ตัดสินการต่อสู้: ผ่าน ' + ok + ' ข้อ ไม่ผ่าน ' + bad + ' ข้อ'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
