'use strict';
// ชุดทดสอบผู้คิดความเสียหายฝั่งคนโดน (รอบ 306 server/src/hitin.js) โปรแกรมเซิร์ฟเวอร์ตัวจริง กฎฐานข้อมูลจริง สูตรเทียบกับค่าที่อ่านจากเกมจริง
// ใช้: node --no-warnings server/test/t_hitin306.js   ต้องขึ้น ผ่าน 32 ไม่ผ่าน 0
const path = require('path'), fs = require('fs');
const { createServer } = require('../src/server'), fight = require('../src/fight'), hitin = require('../src/hitin'), P = require('../rules/pvp-in'), { Guards } = require('../src/guards');
const ROOT = path.join(__dirname, '..', '..'), RF = path.join(ROOT, 'firebase.rules'), T = JSON.parse(fs.readFileSync(fight.FILE, 'utf8')), V = JSON.parse(fs.readFileSync(hitin.VFILE, 'utf8')), TS = { '.sv': 'timestamp' };
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL ' + n + (x === undefined ? '' : ' :: ' + String(JSON.stringify(x)).slice(0, 600))); } };
let clock = 1.8e12, nid = 0, seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, tick = ms => { clock += ms; };
const mk = (o, withFight) => {
  const S = createServer({ port: 0, testAuth: true, rulesFile: RF, now: () => clock }); if (withFight) fight.start(S, { mode: 1 }); const H = hitin.start(S, o || {}), seq = {};
  const adm = (p, v) => S.engine.write(null, [{ p, v }], { admin: true }), au = u => ({ uid: u, token: {} });
  // ตัวละคร: เซฟ ช่องตำแหน่ง (พลังรวม ขั้น) และบัตรผู้เล่น
  const who = (u, st, pw, c) => { adm('saves/' + u, { js: '{}', st, sv: 1, t: 1 }); S.engine.write(au(u), [{ p: 'presence/2_2/' + u, v: { n: u, x: 100, y: 100, z: 'v', t: TS, lv: st, pv: 1, pw } }]); if (c) card(u, st, c); };
  const card = (u, st, c) => S.engine.write(au(u), [{ p: 'pcard/' + u, v: { n: u, st, hp: c.mhp, mh: c.mhp, at: c.atk, df: c.def, pw: c.pw, t: TS } }]);
  const act = (u, codes, step) => { seq[u] = ((seq[u] === undefined ? 5 : seq[u]) + (step === undefined ? 1 : step)) % 1679616; S.engine.write(au(u), [{ p: 'presence/2_2/' + u + '/a', v: 'G' + codes.join('.') + ':' + seq[u].toString(36) }]); };
  const hit = (from, to, d, s, ex) => S.engine.write(au(from), [{ p: 'pvp/' + to + '/' + from + '/h' + (nid++).toString(36).padStart(5, '0'), v: Object.assign({ n: from, s, t: TS }, fight.enc(d), ex) }]);
  const rep = (from, to, dm, st) => S.engine.write(au(from), [{ p: 'pvp/' + to + '/' + from + '/r' + (nid++).toString(36).padStart(5, '0'), v: { n: from, s: st, k: 1, x: 'r|' + Math.round(dm).toString(36) + '|50', t: TS } }]);
  return { S, H, adm, who, card, act, hit, rep, c: () => Object.assign({}, H.cnt) };
};
const wrong = c => c.shx + c.low + c.high + c.mid, ME = (st, def, mhp, pw, atk) => ({ step: st, def, mhp, pw, atk });
// ผลที่เครื่องของคนเล่นปกติคิดได้: สูตรเดียวกับเกม (รอบ 304 PW304 ไม่มีค่าสุ่มฝั่งคนโดนแล้ว)
const honest = (d, s, apw, me, bf) => P.dmgIn(Math.min(d, T.cap[Math.min(59, s)][0]), s, { pw: apw }, Object.assign({}, me, { bf }), .9 + rnd() * .2);
(async () => {
  // ก สูตรและตาราง
  ok(hitin.okV(V) && V.vec.length === 240 && hitin.same(V), 'ก1 สูตรของเซิร์ฟเวอร์ตรงกับค่าที่อ่านจากสูตรในเกมจริงครบ 240 แถว ทั้งค่าสุ่มต่ำสุด กลาง และสูงสุด');
  ok(V.vec.every(r => r[9] === r[10] && r[10] === r[11]) && new Set(V.vec.map(r => r[10])).size >= 150 && V.vec.filter(r => r[8] === .5).length >= 40 && V.vec.filter(r => r[1] > r[3]).length >= 40 && V.vec.filter(r => r[1] < r[3]).length >= 40, 'ก2 ค่าตัวอย่างครอบทุกทางของสูตร: ไม่มีค่าสุ่มฝั่งคนโดน (สูตรรอบ 304) ผลต่างกันจริง มีเกราะปราณ คนตีขั้นสูงกว่าและต่ำกว่า');
  ok(V.sh.kbuff >= 90 && V.sh.talw >= 15 && V.sh.kbuff <= 600 && V.sh.talw <= 600, 'ก3 ระยะเวลาเกราะปราณสูงสุดอ่านจากวิชาและยันต์ในเกม', V.sh);
  { const bad = JSON.parse(JSON.stringify(V)); bad.vec[17][10] += 1; const X = mk({ vectors: bad }); X.who('ua', 5, 500); X.who('ub', 5, 500, ME(5, 50, 9000, 500, 80)); let thrown = 0; try { X.hit('ua', 'ub', 300, 5); X.rep('ub', 'ua', 1, 5); } catch (e) { thrown = 1; }
    ok(X.H.mode === 0 && !thrown && X.H.cnt.hit === 0, 'ก4 สูตรไม่ตรงกับเกมแม้แถวเดียว ผู้คิดปิดตัวเอง ไม่นับใคร และการเขียนยังสำเร็จ'); }
  ok([null, {}, { sh: { kbuff: 1 }, vec: [] }, Object.assign({}, V, { sh: { kbuff: 0, talw: 5 } }), Object.assign({}, V, { vec: V.vec.slice(0, 50) })].every(v => !hitin.okV(v)), 'ก5 ค่าตัวอย่างผิดรูปไม่ถูกรับ');

  // ข คนเล่นปกติ ต้องตรงทุกครั้ง
  { const X = mk({}, 1); let n = 0; for (let i = 0; i < 400; i++) {
      const sa = Math.floor(rnd() * 60), st = Math.max(0, Math.min(59, sa + Math.round((rnd() - .5) * (i % 2 ? 6 : 40)))), apw = Math.round(10 + rnd() * 1e6 * (sa + 1)), me = ME(st, Math.round(rnd() * 5000), Math.round(100 + rnd() * 1e7 * (st + 1)), Math.round(10 + rnd() * 1e6 * (st + 1)), Math.round(5 + rnd() * 1e5 * (st + 1)));
      X.who('a' + i, sa, apw); X.who('b' + i, st, me.pw, me); const d = Math.max(1, Math.round(rnd() * T.cap[sa][0] * 1.2)); X.hit('a' + i, 'b' + i, d, sa); tick(150); X.rep('b' + i, 'a' + i, honest(d, sa, apw, me, 1), st); n++; tick(200); }
    const c = X.c(); ok(c.hit === n && c.rep === n && c.eq === n && wrong(c) === 0 && X.H.hold.length === 0, 'ข1 คนเล่นปกติ 400 คู่ ทุกขั้น ทุกช่วงพลัง เซิร์ฟเวอร์คิดได้ตรงกับเครื่องคนโดนทุกครั้ง ไม่มีใครถูกนับว่าผิด', c); }
  const duo = (o) => { const X = mk(o || {}), me = ME(20, 800, 5e6, 9e5, 4e4); X.who('ua', 20, 8e5); X.who('ub', 20, me.pw, me); tick((V.sh.kbuff + 10) * 1000); return { X, me, go: (bf, dm) => { X.hit('ua', 'ub', 3e4, 20); tick(100); X.rep('ub', 'ua', dm === undefined ? honest(3e4, 20, 8e5, me, bf) : dm, 20); tick(100); } }; };
  { const { X, go } = duo(); X.act('ub', ['kfist']); X.act('ub', ['kfist', 'kbuff']); tick(500); go(.5); let c = X.c(); ok(c.sh === 1 && c.shok === 1 && wrong(c) === 0, 'ข2 กางเกราะปราณด้วยวิชา แล้วโดนตี เซิร์ฟเวอร์เห็นว่ากางจริงและคิดลดครึ่งตรงกัน', c);
    tick((V.sh.kbuff - 5) * 1000); go(.5); c = X.c(); ok(c.shok === 2 && c.shx === 0, 'ข3 เกราะปราณที่ยาวที่สุดในเกม ใกล้หมดก็ยังนับว่ากางอยู่', c);
    tick(20000); go(1); c = X.c(); ok(c.eq === 1 && wrong(c) === 0, 'ข4 เกราะหมดแล้วโดนเต็ม ตรงกัน', c); }
  { const { X, go } = duo(); X.act('ub', ['kfist']); X.act('ub', ['kfist', 'talw']); tick(300); go(.5); const c = X.c(); ok(c.shok === 1 && wrong(c) === 0, 'ข5 ใช้ยันต์โล่ปราณ เซิร์ฟเวอร์เห็นว่ากางจริง', c); }
  { const { X, go } = duo(); X.act('ub', ['kfist']); X.act('ub', ['kfist', 'xkbuff']); go(.5); const c = X.c(); ok(c.shok === 1, 'ข6 รหัสกางเกราะตอนเสียงพิเศษ (ขึ้นต้น x) ก็นับ', c); }
  { const X = mk({}), me = ME(20, 800, 5e6, 9e5, 4e4); X.who('ua', 20, 8e5); X.who('ub', 20, me.pw, me); X.act('ub', ['kbuff']); X.hit('ua', 'ub', 3e4, 20); X.rep('ub', 'ua', honest(3e4, 20, 8e5, me, .5), 20); const c = X.c();
    ok(c.sh === 1 && c.shu === 1 && c.shx === 0, 'ข7 เซิร์ฟเวอร์เพิ่งเริ่มหรือเพิ่งเห็นคนนี้ ยังไม่รู้ว่ากางเกราะไว้ก่อนหรือไม่ นับแยกว่ายังไม่รู้ ไม่นับว่าผิด', c); }
  { const { X, go } = duo(); X.act('ub', ['kfist']); X.act('ub', ['a', 'b', 'c', 'd', 'e', 'f'], 9); go(.5); const c = X.c(); ok(c.shu === 1 && c.shx === 0, 'ข8 รหัสการกระทำตกหล่นระหว่างทาง (เลขลำดับข้าม) นับว่ายังไม่รู้ ไม่นับว่าผิด', c); }
  { const { X, me } = duo(); for (const d of [9e3, 2e4, 3e4]) { X.hit('ua', 'ub', d, 20); tick(60); } X.rep('ub', 'ua', honest(3e4, 20, 8e5, me, 1), 20); const c = X.c(); ok(c.eq === 1 && c.norep === 2 && wrong(c) === 0 && X.H.pend.size === 0, 'ข9 ตีสามครั้ง เครื่องคนโดนรับครั้งเดียว (ที่เหลือถูกตัดเพราะถี่) จับคู่กับครั้งที่ตรง ไม่นับว่าผิด', c); }
  { const { X, me } = duo(); const m2 = Object.assign({}, me, { def: 2600, mhp: 9e6, pw: 1.4e6, atk: 7e4 }); X.hit('ua', 'ub', 3e4, 20); tick(100); X.rep('ub', 'ua', honest(3e4, 20, 8e5, m2, 1), 20); let c = X.c(); const w = X.H.hold.length; tick(2500); X.card('ub', 20, m2); c = X.c();
    ok(w === 1 && c.eq === 1 && c.late === 1 && wrong(c) === 0 && X.H.hold.length === 0, 'ข10 เพิ่งเปลี่ยนอาวุธ บัตรยังเป็นค่าเก่า ผลพักไว้ก่อน บัตรใบใหม่มาถึงแล้วตรง ไม่นับว่าผิด', c); }
  { const { X, me } = duo(); X.adm('saves/ub/st', 21); const m2 = Object.assign({}, me, { step: 21 }); X.hit('ua', 'ub', 3e4, 20); X.rep('ub', 'ua', honest(3e4, 20, 8e5, m2, 1), 21); const c = X.c(); ok(c.eq === 1 && wrong(c) === 0, 'ข11 คนโดนเพิ่งทะลวงขั้น เซฟขึ้นแล้วบัตรยังไม่ขึ้น คิดด้วยขั้นที่เป็นไปได้ทั้งสอง', c); }
  { const { X, me } = duo(); { X.S.engine.write({ uid: 'ua', token: {} }, [{ p: 'presence/2_2/ua/pw', v: 2.2e6 }]); X.hit('ua', 'ub', 3e4, 20); X.rep('ub', 'ua', honest(3e4, 20, 8e5, me, 1), 20); } const c = X.c(); ok(c.eq === 1 && wrong(c) === 0, 'ข12 พลังรวมของคนตีเพิ่งเปลี่ยน เครื่องคนโดนยังเห็นค่าเก่า คิดด้วยค่าก่อนหน้าด้วย', c); }
  { const X = mk({}), me = ME(30, 900, 6e6, 2e6, 5e4); X.who('ua', 30, 3e6); X.who('ub', 30, me.pw, me); const d = T.cap[30][0] * 50; X.hit('ua', 'ub', d, 30); X.rep('ub', 'ua', honest(d, 30, 3e6, me, 1), 30); const c = X.c(); ok(c.eq === 1 && wrong(c) === 0, 'ข13 ความเสียหายดิบเกินเพดานของขั้น เครื่องคนโดนตัดที่เพดานก่อนคิด เซิร์ฟเวอร์ตัดเท่ากัน', c); }

  // ค รายงานไม่ตรงกับที่เซิร์ฟเวอร์คิด ต้องถูกนับ (หลังรอบัตรใบถัดไปครบเวลา)
  { const { X, go } = duo(); go(1, 1); let c = X.c(); const w = X.H.hold.length; tick(7000); X.act('ua', ['kfist']); c = X.c(); ok(w === 1 && c.low === 1 && c.eq === 0 && X.H.hold.length === 0, 'ค1 โดนตีแรงแต่รายงานว่าเสีย 1 หน่วย นับว่าน้อยกว่าที่ควรโดน', c); }
  { const { X, go } = duo(); go(.5); const c = X.c(); ok(c.sh === 1 && c.shx === 1 && c.shok === 0, 'ค2 รายงานแบบมีเกราะปราณทั้งที่เซิร์ฟเวอร์ไม่เห็นว่ากาง นับ', c); }
  { const { X, go } = duo(); X.act('ub', ['kfist']); X.act('ub', ['kfist', 'kbuff']); tick((V.sh.kbuff + 30) * 1000); X.act('ub', ['kfist', 'kbuff', 'pick']); go(.5); const c = X.c(); ok(c.shx === 1 && c.shok === 0, 'ค3 เกราะหมดไปนานแล้ว รหัสเก่าถูกส่งซ้ำมากับรหัสใหม่ ไม่ถูกนับเป็นกางใหม่', c); }
  { const { X, me, go } = duo(); go(1, honest(3e4, 20, 8e5, me, 1) * 5); tick(7000); X.act('ua', ['kfist']); const c = X.c(); ok(c.high === 1, 'ค4 รายงานมากกว่าที่ควรโดนหลายเท่า นับ', c); }
  { const { X, me, go } = duo(); const a = honest(3e4, 20, 8e5, me, 1); go(1, Math.round(a * .72)); tick(7000); X.act('ua', ['kfist']); const c = X.c(); ok(c.mid === 1 && c.eq === 0, 'ค5 รายงานอยู่ระหว่างแบบมีกับไม่มีเกราะ นับ', c); }

  // ง ของที่ไม่ครบ ไม่เดา
  { const { X, go } = duo(); X.rep('ub', 'ua', 500, 20); let c = X.c(); const o1 = c.orph; X.who('uc', 20, 5e5); X.hit('ua', 'uc', 3e4, 20); X.rep('uc', 'ua', 500, 20); c = X.c(); ok(o1 === 1 && c.nocard === 1 && wrong(c) === 0, 'ง1 ผลที่ไม่มีการตีคู่กัน และคนโดนที่ยังไม่มีบัตร นับแยก ไม่นับว่าผิด', c); }
  { const { X, go } = duo(); X.hit('ua', 'ub', 3e4, 20, { x: 'f|ศิษย์||' }); X.hit('ua', 'ub', 3e4, 20, { x: 'P|เอ|p|เสือบี' }); X.adm('pvp/ub/ua/q1', { n: 'เซิร์ฟเวอร์', s: 0, k: 1, x: 'q|r', t: 1 }); X.adm('pvp/ua/ub/zz', { n: 'ub', s: 20, k: 1, x: 'r|1|50', t: 1 }); const c = X.c();
    ok(c.hit === 0 && c.rep === 0, 'ง2 ศิษย์กับสัตว์อสูรตี ข้อความของเซิร์ฟเวอร์ และการเขียนที่ไม่ใช่ของเจ้าตัว ไม่ถูกนับ', c); }
  { const { X } = duo(); for (let i = 0; i < 40; i++) { X.hit('ua', 'ub', 3e4, 20); tick(130); } tick(20000); X.act('ua', ['kfist']); const c = X.c(); ok(c.hit === 40 && c.norep === 40 && X.H.pend.size === 0, 'ง3 ตีแล้วไม่มีผลตอบ ของที่ค้างหมดอายุและถูกกวาดทิ้ง', c); }

  // จ พังเองไม่ทำให้เซิร์ฟเวอร์เสีย ที่จำไว้มีเพดาน ตัวกันตัวซ่อม
  { const S = createServer({ port: 0, testAuth: true, rulesFile: RF, now: () => clock }); let seen0 = 0, auth0 = null; S.engine.onWrite = (ops, a) => { seen0 += ops.length; auth0 = a; }; fight.start(S, { mode: 1 }); const H = hitin.start(S, {}); let seen2 = 0; const w = S.engine.onWrite; S.engine.onWrite = (ops, a) => { seen2 += ops.length; w(ops, a); };
    H.card = () => { throw new Error('แกล้งพัง'); }; for (const u of ['ua', 'ub']) { S.engine.write(null, [{ p: 'saves/' + u, v: { js: '{}', st: 3, sv: 1, t: 1 } }], { admin: true }); S.engine.write({ uid: u, token: {} }, [{ p: 'presence/2_2/' + u, v: { n: u, x: 100, y: 100, z: 'v', t: TS, lv: 3, pv: 1, pw: 50 } }]); } const b0 = seen0;
    S.engine.write({ uid: 'ua', token: {} }, [{ p: 'pvp/ub/ua/h00001', v: Object.assign({ n: 'ua', s: 3, t: TS }, fight.enc(50)) }]); let thrown = 0; try { S.engine.write({ uid: 'ub', token: {} }, [{ p: 'pvp/ua/ub/r00001', v: { n: 'ub', s: 3, k: 1, x: 'r|a|50', t: TS } }]); } catch (e) { thrown = 1; }
    ok(!thrown && H.err === 1 && seen0 - b0 === 2 && seen2 === seen0 && auth0 && auth0.uid === 'ub' && S.store.leaf(['pvp', 'ua', 'ub', 'r00001', 'x']) === 'r|a|50' && S.S.fight.cnt.hit === 1, 'จ1 ผู้คิดพังเอง การเขียนยังสำเร็จ ตัวฟังตัวอื่นทั้งก่อนและหลังได้ครบทุกคำสั่งพร้อมบัญชีผู้เขียน', { thrown, e: H.err, seen0, seen2 }); }
  { const X = mk({}); X.who('ub', 5, 500, ME(5, 50, 9000, 500, 80)); for (let i = 0; i < 6000; i++) { const u = 'z' + i; X.S.engine.write({ uid: u, token: {} }, [{ p: 'pvp/ub/' + u + '/h00001', v: Object.assign({ n: u, s: 5, t: TS }, fight.enc(50)) }]); } for (let i = 0; i < 30; i++) X.hit('z1', 'ub', 50, 5);
    ok(X.H.pend.size <= 5000 && X.H.cnt.drop >= 1000 && X.H.pend.get('ub|z1').length <= 16, 'จ2 คนตีจำนวนมากและตีรัว ที่จำไว้ไม่เกินเพดาน', { n: X.H.pend.size, d: X.H.cnt.drop }); }
  { const X = mk({}), st = X.H.status(); ok(Object.keys(st).length >= 18 && Object.values(st).every(v => typeof v === 'number') && st.on === 1, 'จ3 หน้าสถานะมีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี', st); }
  { const X = mk({}), G = new Guards({ now: () => clock, log: () => { } }); X.H.guards(G); const IDS = ['hitin_tab', 'hitin_mem']; const run = () => { tick(6000); G.run(); return G.status(); }; let s0 = run(); X.H.T = null; const s1 = run(), fixed1 = !!X.H.T && X.H.mode === 1; const s2 = run(); X.H.mode = 0; const s3 = run(), fixed2 = X.H.mode === 1; const s4 = run();
    for (let i = 0; i < 30; i++) X.H.oops(new Error('แกล้ง')); const s5 = run(), s6 = run();
    ok(G.L.map(g => g.id).join() === IDS.join() && s0.hit === 0 && s1.hit > s0.hit && fixed1 && s2.hit === s1.hit && s3.hit > s2.hit && fixed2 && s4.hit === s3.hit && s5.hit > s4.hit && s6.hit === s5.hit && (s6.bad || []).length === 0, 'จ4 ตัวกันตัวซ่อม: ตารางหาย โหมดถูกปิด และผิดพลาดซ้ำ ฟ้อง ซ่อม แล้วเงียบ ครบสามจังหวะ', [s0.hit, s1.hit, s2.hit, s3.hit, s4.hit, s5.hit, s6.hit, s6.bad]); }
  { const X = mk({}, 1), me = ME(20, 800, 5e6, 9e5, 4e4); X.who('ua', 20, 8e5); X.who('ub', 20, me.pw, me); const N = 4000, t0 = process.hrtime.bigint(); for (let i = 0; i < N; i++) { X.hit('ua', 'ub', 3e4, 20); X.rep('ub', 'ua', honest(3e4, 20, 8e5, me, 1), 20); tick(130); } const all = Number(process.hrtime.bigint() - t0) / 1e3 / (2 * N), us = X.H.status().us, c = X.c();
    console.log('  เวลาที่ผู้คิดใช้ต่อการเขียนหนึ่งครั้ง ' + us + ' ไมโครวินาที จากทั้งการเขียน ' + Math.round(all) + ' ไมโครวินาที'); ok(c.eq === N && wrong(c) === 0 && us < 150 && us < all * .5, 'จ5 ตีต่อเนื่อง 4000 ครั้ง ตรงทุกครั้ง และผู้คิดใช้เวลาต่อครั้งน้อย ไม่ทำให้เซิร์ฟเวอร์ช้า', { us, all: Math.round(all) }); }
  { const E = Object.assign({}, process.env); const src = fs.readFileSync(path.join(ROOT, 'server/src/server.js'), 'utf8'); ok(/E\.TH_HITIN !== '0'/.test(src) && /hitin: S\.hitin \? S\.hitin\.status\(\)/.test(src) && /srv\.S\.hitin\.guards\(G\)/.test(src) && src.indexOf('hitin.start(') > src.indexOf('fight.start(') && src.indexOf('hitin.start(') < src.indexOf('side.start('), 'จ6 เซิร์ฟเวอร์เปิดผู้คิดหลังผู้ตัดสินฝั่งคนตี ก่อนส่วนตรวจส่วนตัว ปิดได้ด้วยค่าตั้งเดียว ขึ้นหน้าสถานะ และลงทะเบียนตัวกัน'); }
  console.log('ผ่าน ' + pass + ' ไม่ผ่าน ' + fail); process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ตก ' + (e && e.stack || e)); process.exit(1); });
