'use strict';
// ชุดทดสอบรอบ 283: ผู้เล่นที่ถูกตีต่อเนื่องตอนเน็ตช้าหรือเน็ตหลุดชั่วครู่ ต้องไม่ถูกเซิร์ฟเวอร์ตัดซ้ำ (B283-05)
// เดิมเครื่องที่ถูกตีสั่งลบรายการเดิมซ้ำทุกครั้งที่มีรายการใดเปลี่ยน รายการค้าง 55 รายการกลายเป็น 1,540 ข้อความ เกินโควตาของเซิร์ฟเวอร์ จึงหลุดอีกรอบทันทีที่สายกลับมา
// เกมจริง 2 เครื่องกับเซิร์ฟเวอร์ไทยตัวทดสอบ ผู้ตีใช้คอมพิวเตอร์ ผู้ถูกตีใช้โทรศัพท์
// ก ตีกันจริงด้วยปุ่ม ผู้ถูกตีเน็ตช้า   ข เน็ตหลุดชั่วครู่ระหว่างถูกรุมตี 60 ครั้ง   ค หลังจากนั้นทุกอย่างยังใช้ได้
// ใช้: node --no-warnings tools/tests-r209/r283/t_storm283.js index.html    ต้องขึ้นว่า ผ่าน N ข้อ ไม่ผ่าน 0 ข้อ
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep } = require('../r201/lib'), THM = require('../r267/thmode');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > ms) return false; await sleep(150); } };
(async () => {
  const H = await mk(process.argv[2] || 'index.html', {}); let ok = 0, bad = 0;
  const T = (n, c, i) => { if (c) ok++; else bad++; console.log((c ? 'ผ่าน ' : 'ไม่ผ่าน ') + n + (i !== undefined ? ' | ' + JSON.stringify(i).slice(0, 420) : '')); };
  const cB = await H.mkCtx({ userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const A = wrap(await H.client('ผู้ตีสองแปดสาม', 's283a@test.x', {})), B = wrap(await H.client('ผู้ถูกตีสองแปดสาม', 's283b@test.x', { ctx: cB })), uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid');
  const uA = await uid(A), uB = await uid(B), E = H.th.engine, w = E.write.bind(E), rm = new Map(), hits = new Set(); // rm = เครื่องผู้ถูกตีสั่งลบรายการไหนกี่ครั้ง
  E.write = (a, ops, o) => { const r = w(a, ops, o); for (const x of ops) { const p = Array.isArray(x.p) ? x.p.join('/') : String(x.p); if (!p.startsWith('pvp/' + uB + '/')) continue; if (x.v !== null) hits.add(p); else if (a && a.uid === uB) rm.set(p, (rm.get(p) || 0) + 1); } return r; };
  const left = () => { const v = H.th.store.get(['pvp', uB]) || {}; return Object.keys(v).reduce((n, f) => n + Object.keys(v[f]).length, 0); }, sum = () => [...rm.values()].reduce((a, b) => a + b, 0), top = () => Math.max(0, ...rm.values());
  const zero = () => { rm.clear(); hits.clear(); return { k: H.th.status().kicked, m: H.th.status().msgs }; }, re = () => B.ev('HOOK.th267().re'), up = () => B.ev('HOOK.th267().up'), bad283 = async P => (await P.chk()).filter(t => !/อสูรเดินเตร่|ตีถี่เกินถูกปัดทิ้ง/.test(String(t))), clean = P => until(async () => (await bad283(P)).length === 0, 20000); // ข้อ ข ให้ผู้ตีคนเดียวเขียนถี่กว่าคนจริง ตัวกันของรอบ 184 จึงฟ้องถูกแล้ว
  const ready = "(()=>{window.__NEWACC=false;mode='play';mn=null;S.hp=mhp();S.qi=mqi();S.pvp=1;return 1})()", spot = await A.ev("(()=>{const z=Z.find(q=>q.id==='rs');return [Math.round((z.r[0]+z.r[2])/2),Math.round((z.r[1]+z.r[3])/2),z.id]})()");
  const meet = async () => { for (const [P, d] of [[A, 0], [B, 1]]) await P.ev(`(tele(${spot[0] + d},${spot[1]},''),1)`); await until(async () => (await A.ev("(HOOK.liveAll()||[]).some(v=>v&&v.id===" + JSON.stringify(uB) + ")")) && (await B.ev("(HOOK.liveAll()||[]).some(v=>v&&v.id===" + JSON.stringify(uA) + ")")), 15000); };
  const fight = async n => { for (let i = 0; i < n; i++) { if (i % 6 === 0) { await A.ev(ready); await B.ev(ready); } await A.press('1', 170); } };

  // ---------- ก ตีกันจริงด้วยปุ่ม ผู้ถูกตีเน็ตช้า ----------
  await A.focus(); await A.ev(ready); await B.ev(ready); await meet(); let z = zero(); THM.lag(H, cB, 300); const hp0 = await B.ev('S.hp'); await fight(30); await until(() => left() === 0 && hits.size > 0, 12000); await sleep(900);
  T('ก1 กดตีจริง ผู้ถูกตีได้รับการตีครบ', hits.size >= 5 && left() === 0, { hits: hits.size, left: left(), hp0, hp: await B.ev('S.hp') });
  T('ก2 เน็ตช้าไปกลับ 0.6 วินาที เครื่องผู้ถูกตีสั่งลบรายการละครั้งเดียว ไม่ถูกตัด', rm.size === hits.size && top() === 1 && H.th.status().kicked === z.k, { rm: rm.size, sum: sum(), top: top(), kick: H.th.status().kicked - z.k }); THM.lag(H, cB, 0);

  // ---------- ข เน็ตหลุดชั่วครู่ระหว่างถูกรุมตี ----------
  // หลายคนรุมตีพร้อมกัน จำลองด้วยเครื่องผู้ตีเครื่องเดียวเขียนรายการแบบเดียวกับที่เกมเขียนตอนตีโดน (ผ่านกฎฐานข้อมูลจริง)
  await A.ev(`(window.hit283=async n=>{const m=HOOK.vc().MP,rt=m.rt,u=m.auth.currentUser.uid;let k=0;for(let i=0;i<n;i++){try{await rt.set(rt.ref(m.rdb,'pvp/${uB}/'+u+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),{n:String(S.pname),s:S.step|0,d:1,t:rt.serverTimestamp()});k++}catch(e){}}window.hitN=k},1)`);
  const storm = async n => { z = zero(); const r0 = await re(); THM.cut(H, cB, true); await until(async () => !(await up()), 8000); await A.ev(`(window.hitN=-1,window.hit283(${n}),1)`); await until(async () => (await A.ev('window.hitN')) === n, 20000); const q = left(); THM.cut(H, cB, false); await until(up, 15000); await until(() => left() === 0, 10000); await sleep(1500); return { q, left: left(), rm: rm.size, sum: sum(), kick: H.th.status().kicked - z.k, re: (await re()) - r0 }; };
  let s = await storm(60); T('ข1 หลุดระหว่างถูกตี 60 ครั้ง สายกลับมาแล้วไม่ถูกเซิร์ฟเวอร์ตัดซ้ำ ต่อใหม่ครั้งเดียว', s.q === 60 && s.kick === 0 && s.re === 1 && s.left === 0, s);
  T('ข2 เครื่องผู้ถูกตีสั่งลบไม่เกินรายการละ 2 ครั้ง', s.rm === 60 && s.sum <= 120, s);
  s = await storm(150); T('ข3 ถูกตีค้าง 150 ครั้ง ก็ไม่ถูกตัด', s.q === 150 && s.kick === 0 && s.re === 1 && s.left === 0 && s.sum <= 300, s);

  // ---------- ค หลังจากนั้นทุกอย่างยังใช้ได้ ----------
  await A.ev(ready); await B.ev(ready); await meet(); z = zero(); await fight(12); await until(() => left() === 0 && hits.size > 0, 10000);
  T('ค1 สายกลับมาแล้วตีกันต่อได้ตามปกติ', hits.size > 0 && left() === 0 && top() === 1, { hits: hits.size, top: top() });
  // เซฟที่ถึงรอบส่งพอดีตอนชุดนี้ตัดเน็ต เกมบอกในคอนโซลว่าส่งไม่ได้เพราะออฟไลน์แล้วใช้ทางสำรอง ถูกแล้ว ไม่นับ (B283-07) แต่ต้องพิสูจน์ว่าหลังสายกลับมา เซฟขึ้นเซิร์ฟเวอร์ได้จริง
  const sv = () => { const v = H.th.store.get(['saves', uB]); return v ? v.sv : null; }, s0 = sv(); await B.ev('(()=>{S.exp+=1;save();try{window.__CLOUD_FLUSH(true)}catch(e){}return 1})()'); const saved = await until(() => sv() > s0, 20000);
  T('ค2 สายกลับมาแล้วเซฟขึ้นเซิร์ฟเวอร์ได้ตามปกติ', saved, { s0, s1: sv() });
  const cA = await clean(A), cB2 = await clean(B), er = [A, B].map(P => P.errors.filter(e => !/404|อสูรเดินเตร่|WebSocket|th\.test|ERR_|Failed to load resource|net::|เซฟหลัก: ส่งเซฟเข้า Realtime Database ครั้งล่าสุดไม่สำเร็จ \(offline\)/.test(e)));
  T('ค3 ตัวตรวจของเกมว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', cA && cB2 && er.every(x => !x.filter(m => !/ตีถี่เกินถูกปัดทิ้ง/.test(m)).length) /* รอบ 304: ชุดนี้ยิงการตีแรง 1 หน่วยรัว 60 ครั้ง สูตรใหม่ไม่มีขั้นต่ำ 3 ส่วนร้อยของเลือด ผู้ถูกตีจึงไม่ตายกลางทาง ตัวกันตีรัวรอบ 184 ปัดทิ้งและรายงานตามหน้าที่ ไม่นับเป็นข้อผิดพลาดของชุดนี้ */, { a: cA ? [] : await bad283(A), b: cB2 ? [] : await bad283(B), er: er.map(x => x.slice(0, 2)) });
  console.log('== รอบ 283 ถูกตีตอนเน็ตช้าหรือหลุด ไม่ถูกตัดซ้ำ: ผ่าน ' + ok + ' ข้อ ไม่ผ่าน ' + bad + ' ข้อ'); await H.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
