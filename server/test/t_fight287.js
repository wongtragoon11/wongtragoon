'use strict';
// ชุดทดสอบผู้ตัดสินการต่อสู้ (รอบ 287 server/src/fight.js) โปรแกรมเซิร์ฟเวอร์ตัวจริง กฎฐานข้อมูลจริง ตารางเพดานจากเกมจริง นาฬิกาจำลอง
// ใช้: node --no-warnings server/test/t_fight287.js   ต้องขึ้น ผ่าน 35 ไม่ผ่าน 0
const path = require('path'), fs = require('fs');
const { createServer } = require('../src/server'), fight = require('../src/fight'), { Guards } = require('../src/guards');
const ROOT = path.join(__dirname, '..', '..'), RF = path.join(ROOT, 'firebase.rules'), T = JSON.parse(fs.readFileSync(fight.FILE, 'utf8')), TS = { '.sv': 'timestamp' };
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL ' + n + (x === undefined ? '' : ' :: ' + String(JSON.stringify(x)).slice(0, 500))); } };
let clock = 1.8e12, nid = 0;
const mk = (mode, tables) => { const S = createServer({ port: 0, testAuth: true, rulesFile: RF, now: () => clock }), F = fight.start(S, { mode, tables }); const adm = (p, v) => S.engine.write(null, [{ p, v }], { admin: true });
  const who = (u, st, x, y) => { adm('saves/' + u, { js: '{}', st, sv: 1, t: 1 }); S.engine.write({ uid: u, token: {} }, [{ p: 'presence/' + Math.floor(x / 40) + '_' + Math.floor(y / 40) + '/' + u, v: { n: u, x, y, z: 'v', t: TS, lv: st, pv: 1 } }]); };
  const hit = (from, to, dmg, s, ex) => { const h = 'h' + (nid++).toString(36).padStart(5, '0'); S.engine.write({ uid: from, token: {} }, [{ p: 'pvp/' + to + '/' + from + '/' + h, v: Object.assign({ n: from, s, t: TS }, fight.enc(dmg), ex) }]); const v = S.store.get(['pvp', to, from, h]); return v === null ? null : fight.real(v); };
  return { S, F, adm, who, hit, rows: to => { const o = S.store.get(['pvp', to]) || {}; return Object.keys(o).reduce((n, f) => n + Object.keys(o[f]).length, 0); } }; };
const D = r => r * 0.999, tick = ms => { clock += ms; };
(async () => {
  // ก ตาราง
  ok(fight.okT(T) && T.cap.length === 60 && T.far === 50, 'ก1 ตารางเพดานจากเกมครบ 60 ขั้น');
  ok([null, {}, { cap: [[1, 1, 1]] }, Object.assign({}, T, { cap: T.cap.map((r, i) => (i === 7 ? [NaN, 1, 1] : r)) }), Object.assign({}, T, { cap: [...T.cap].reverse() }), Object.assign({}, T, { lim: { p: [10, 20] } }), Object.assign({}, T, { far: 0 })].every(t => !fight.okT(t)), 'ก2 ตารางเสียทุกแบบถูกจับได้');
  ok(T.cap.flat().every(c => { const e = fight.enc(c), r = fight.real(e); return e.d <= 1e7 && Number.isInteger(e.d) && r <= c && r > c * 0.999999; }), 'ก3 แปลงค่าเพดานเป็นรูปที่เกมส่งแล้วไม่เพี้ยนและไม่เกิน');

  // ข คนเล่นปกติ โหมดตัดสินจริงต้องไม่แตะอะไรเลย
  { const X = mk(2); let bad = 0, n = 0; for (let st = 0; st < 60; st++) { X.who('ua', st, 100, 100); X.who('ub', st, 101, 100); tick(6000); X.who('ua', st, 100, 100); X.who('ub', st, 101, 100);
      for (let i = 0; i < 9; i++) { tick(120); for (const [c, x] of [[0, undefined], [1, 'f|ศิษย์||'], [2, 'p|เสือ||'], [0, 'P|เอ|f3|ศิษย์บี'], [0, 'P|เอ|p|เสือบี']]) { const d = D(T.cap[st][c]), r = X.hit('ua', 'ub', d, st, x ? { x } : {}); n++; if (r === null || Math.abs(r - fight.real(fight.enc(d))) > 1e-6 * d + 1e-9) bad++; } } }
    ok(bad === 0 && n === 2700, 'ข1 ตีเต็มเพดานทุกขั้น 60 ขั้น เร็วสุดที่เกมทำได้ ทั้งตีเอง ศิษย์ สัตว์อสูร และตีผู้ติดตามของเขา ถึงครบและค่าไม่เปลี่ยน', { bad, n, c: X.F.cnt }); ok(X.F.cnt.cap + X.F.cnt.fast + X.F.cnt.far + X.F.cnt.lv === 0 && X.F.cnt.hit === 2700, 'ข2 ไม่มีครั้งไหนถูกนับว่าผิดกติกา', X.F.cnt);
    tick(60000); X.who('ua', 20, 100, 100); X.who('ub', 20, 150, 100); tick(6000); ok(X.hit('ua', 'ub', D(T.cap[21][0]), 21) !== null && X.F.cnt.lv === 0 && X.F.cnt.cap === 0, 'ข3 เพิ่งทะลวงขั้น เซฟยังไม่ขึ้น ยืนห่าง 50 ก้าวพอดี ไม่ถูกตัด', X.F.cnt);
    let k = 0; for (let j = 0; j < 25; j++) if (X.hit('ua', 'ub', 1000, 20, { x: 'P|เอ|f' + j + '|ศิษย์' }) !== null) k++; ok(k === 25 && X.F.cnt.fast === 0, 'ข4 วิชากลุ่มโดนศิษย์ 25 คนในครั้งเดียว นับครบทุกคน', { k, c: X.F.cnt });
    const m0 = X.F.cnt.hit, L = [{ k: 1 }, { k: 1, x: 'r|9|43' }, { k: 1, x: 'd|1' }, { d: 5000, x: 'h|เอ' }, { k: 1, x: 'q|r' }, { k: 1, x: 'pwd|เชิญ' }]; let g = 0; for (const v of L) { const h = 'm' + (nid++).toString(36).padStart(5, '0'); X.S.engine.write({ uid: 'ua', token: {} }, [{ p: 'pvp/ub/ua/' + h, v: Object.assign({ n: 'เอ', s: 20, t: TS }, v) }]); if (X.S.store.get(['pvp', 'ub', 'ua', h]) !== null) g++; } ok(g === L.length && X.F.cnt.hit === m0 && X.F.cnt.msg === L.length, 'ข5 ข้อความตอบกันของระบบต่อสู้ผ่านครบ ไม่นับเป็นการตี', { g, c: X.F.cnt });
    X.S.engine.write({ uid: 'ub', token: {} }, [{ p: 'pvp/ub/ua', v: null }]); ok(X.rows('ub') === 0, 'ข6 คนถูกตีลบรายการของตัวเองได้ตามเดิม'); await X.S.close(); }
  // คนที่เน็ตสะดุด ก้าวและการตีมาถึงเป็นชุด
  { const X = mk(2); X.who('ua', 30, 100, 100); X.who('ub', 30, 101, 100); let k = 0; for (let r = 0; r < 5; r++) { tick(2000); for (let i = 0; i < 17; i++) if (X.hit('ua', 'ub', 100, 30) !== null) k++; } ok(k === 85 && X.F.cnt.fast === 0, 'ข7 เน็ตสะดุดทุก 2 วินาที การตีมาถึงเป็นชุดละ 17 ครั้ง นับครบ', { k, c: X.F.cnt }); await X.S.close(); }

  // ค โกงแล้ว โหมดตัดสินจริง
  { const X = mk(2); X.who('ua', 10, 100, 100); X.who('ub', 10, 101, 100); tick(1000);
    let r = X.hit('ua', 'ub', T.cap[10][0] * 1000, 10); ok(r !== null && r <= T.cap[10][0] && r > T.cap[10][0] * 0.999 && X.F.cnt.cap === 1, 'ค1 ตีแรงพันเท่า นับเท่าเพดานของขั้น', { r, c: T.cap[10][0] });
    r = X.hit('ua', 'ub', T.cap[10][2] * 50, 10, { x: 'p|เสือ||' }); const r2 = X.hit('ua', 'ub', T.cap[10][1] * 50, 10, { x: 'f|ศิษย์||' }); ok(r <= T.cap[10][2] && r2 <= T.cap[10][1] && X.F.cnt.cap === 3, 'ค2 สัตว์อสูรและศิษย์มีเพดานของตัวเอง', { r, r2 });
    r = X.hit('ua', 'ub', T.cap[14][0], 14); ok(r !== null && r <= T.cap[11][0] && X.F.cnt.lv === 1, 'ค3 อ้างขั้นสูงกว่าเซฟ คิดด้วยขั้นจริงบวกหนึ่ง', { r, c: X.F.cnt }); let den = 0; try { X.hit('ua', 'ub', 100, 40); } catch (e) { den = e.code; } ok(den === 'permission_denied', 'ค4 อ้างเกินเซฟมาก กฎฐานข้อมูลไม่รับเหมือนเดิม', den);
    tick(5000); X.adm('pvp/ub', null); X.adm('pvp/ua', null); let k = 0, thrown = 0; for (let i = 0; i < 120; i++) { tick(25); try { if (X.hit('ua', 'ub', 100, 10) !== null) k++; } catch (e) { thrown++; } } ok(k >= 45 && k <= 52 && thrown === 0 && X.F.cnt.fast >= 68, 'ค5 ตีรัว 40 ครั้งต่อวินาที 3 วินาที โดนเท่าที่กติกาให้ (สะสม 20 บวกวินาทีละ 10) เครื่องคนตีไม่เห็นข้อผิดพลาด', { k, thrown, c: X.F.cnt });
    await new Promise(q => setTimeout(q, 30)); const q = X.S.store.get(['pvp', 'ua', 'ub']) || {}, Q = Object.values(q).filter(v => v.x === 'q|r' && v.k === 1); ok(Q.length === 1, 'ค6 คนตีได้รับแจ้งครั้งเดียวว่าตีถี่เกิน', q);
    tick(5000); X.who('uc', 10, 400, 100); X.who('ub', 10, 101, 100); const f1 = X.hit('uc', 'ub', 100, 10); for (let i = 0; i < 4; i++) { tick(1000); r = X.hit('uc', 'ub', 100, 10); } tick(70000); X.who('uc', 10, 400, 100); X.who('ub', 10, 101, 100); const f2 = X.hit('uc', 'ub', 100, 10); ok(f1 === 100 && r === null && f2 === null && X.F.cnt.far === 2 && X.F.cnt.late === 4, 'ค7 ตีจากไกล 300 ก้าวต่อเนื่อง ไม่โดน พักแล้วกลับมาตีจากไกลอีกก็ไม่โดน', { f1, r, f2, c: X.F.cnt }); r = X.hit('uc', 'ub', 100, 10, { x: 'P|ซี|f2|ศิษย์บี' }); ok(r === 100, 'ค8 ตีผู้ติดตามที่ไปรบไกลจากเจ้าของได้ตามกติกาเดิม', r);
    // เพิ่งวาร์ปมา: คนตีอยู่ข้างเป้าแล้วแต่ตำแหน่งใหม่ถึงเซิร์ฟเวอร์ช้า 2 วินาที แล้วทำซ้ำอีกครั้ง
    X.adm('pvp/ub', null); const z0 = X.F.cnt.far, W = []; for (let j = 0; j < 2; j++) { X.who('ua', 10, 400, 100); X.who('ub', 10, 101, 100); for (let i = 0; i < 4; i++) { W.push(X.hit('ua', 'ub', 100, 10)); tick(500); } X.who('ua', 10, 102, 100); W.push(X.hit('ua', 'ub', 100, 10)); tick(2000); } ok(W.length === 10 && W.every(v => v === 100) && X.F.cnt.far === z0, 'ค10 วาร์ปมาเจอกันแล้วตีทันที ตำแหน่งใหม่ถึงช้า 2 วินาที โดนครบ ไม่ถูกนับว่าไกล', { W, c: X.F.cnt });
    const n0 = X.F.cnt.hit; X.adm('pvp/ub/ua/admin01', { n: 'เจ้าของ', s: 0, d: 1e7, e: 9, t: clock }); ok(X.F.cnt.hit === n0 && X.S.store.get(['pvp', 'ub', 'ua', 'admin01']).e === 9, 'ค9 ที่เซิร์ฟเวอร์เขียนเองไม่ถูกตัดสิน'); await X.S.close(); }

  // ง โหมดเงียบ ไม่แตะอะไร แต่นับได้เท่ากัน
  { const X = mk(1); X.who('ua', 10, 100, 100); X.who('ub', 10, 101, 100); X.who('uc', 10, 400, 100); tick(1000); const big = T.cap[10][0] * 1000, r = X.hit('ua', 'ub', big, 10); let k = 0; for (let i = 0; i < 60; i++) if (X.hit('ua', 'ub', 100, 10) !== null) k++; X.hit('uc', 'ub', 100, 10); tick(3500); const f = X.hit('uc', 'ub', 100, 10);
    ok(Math.abs(r - big) < big * 1e-6 && k === 60 && f === 100 && X.F.cnt.cap === 1 && X.F.cnt.fast >= 40 && X.F.cnt.far === 1, 'ง1 โหมดเงียบ การตีทุกครั้งผ่านเหมือนไม่มีผู้ตัดสิน แต่นับครบทุกแบบ', { r, k, f, c: X.F.cnt }); await new Promise(q => setTimeout(q, 20)); ok(!X.S.store.get(['pvp', 'ua']), 'ง2 โหมดเงียบ ไม่ส่งข้อความใดถึงใคร');
    const st = JSON.stringify(X.S.status().fight); ok(X.S.status().fight.on === 1 && !/u[abc]\b|เอ|บี/.test(st) && Object.values(X.S.status().fight).every(v => typeof v === 'number'), 'ง3 หน้าสถานะมีแต่จำนวน ไม่มีชื่อหรือรหัสบัญชี', st); await X.S.close(); }

  // จ พังเองแล้วไม่ทำให้เกมล้ม
  { const X = mk(2, { cap: [] }); X.who('ua', 10, 100, 100); X.who('ub', 10, 101, 100); ok(X.F.mode === 0 && X.hit('ua', 'ub', T.cap[10][0] * 1000, 10) !== null, 'จ1 ตารางเสียตั้งแต่เปิด ไม่ตัดสิน การตีผ่านตามเดิม'); await X.S.close();
    const Y = mk(2); Y.who('ua', 10, 100, 100); Y.who('ub', 10, 101, 100); Y.F.judge = () => { throw new Error('แกล้งพัง'); }; let e = 0, r = null; try { r = Y.hit('ua', 'ub', 100, 10); } catch (x) { e = 1; } ok(!e && r === 100 && Y.F.err === 1, 'จ2 ตัวตัดสินพังกลางทาง การตีผ่าน นับความผิดพลาดไว้', { e, r }); await Y.S.close();
    const Z = mk(2); Z.who('ua', 10, 100, 100); Z.who('ub', 10, 101, 100); const L = [{ d: 1, x: 5 }, { d: 1, x: '\u0000|||' }, { d: 1, e: 9 }, { d: 0.5 }, { d: 1, s: 1.5 }]; let bad = 0; for (const v of L) { const h = 'z' + (nid++).toString(36).padStart(5, '0'); try { Z.S.engine.write({ uid: 'ua', token: {} }, [{ p: 'pvp/ub/ua/' + h, v: Object.assign({ n: 'เอ', s: 10, t: TS }, v) }]); } catch (x) { if (x.code !== 'permission_denied') bad++; } } ok(!bad && Z.F.err === 0, 'จ3 การตีผิดรูปทุกแบบไม่ทำให้พัง', { bad, err: Z.F.lastE });
    tick(3600000); Z.hit('ua', 'ub', 100, 10); ok(Z.F.tk.size <= 1 && Z.F.pos.size === 0, 'จ4 ของที่จำไว้ถูกล้างเองเมื่อเงียบไปนาน', [Z.F.tk.size, Z.F.pos.size]); await Z.S.close(); }

  // ฉ ตัวกันตัวซ่อม แกล้งทำพัง ต้องเห็น ฟ้อง ซ่อม เงียบ และซ่อมไม่หายแล้วปิดเฉพาะระบบนี้
  { const X = mk(2), notes = [], G = new Guards({ log: (...a) => notes.push(a.join(' ')), now: () => clock }); X.F.guards(G); const IDS = ['fight_tab', 'fight_mem']; G.run(); ok(G.L.map(g => g.id).join() === IDS.join() && G.L.every(g => !g.hit), 'ฉ1 ปกติเงียบ', G.status());
    X.F.T = { cap: [] }; G.run(); ok(X.F.mode === 2 && fight.okT(X.F.T) && G.L[0].hit === 1 && G.L[0].ok === 1, 'ฉ2 ตารางหาย ฟ้อง โหลดใหม่ แล้วตัดสินต่อ', G.status()); X.F.mode = 0; G.run(); ok(X.F.mode === 2 && G.L[0].ok === 2, 'ฉ3 โหมดหลุดจากที่ตั้งไว้ ถูกตั้งคืน'); X.F.err += 30; G.run(); ok(G.L[1].ok === 1, 'ฉ4 ผิดพลาดซ้ำเกิน 20 ครั้ง ล้างที่จำไว้แล้วเริ่มใหม่'); const h0 = G.status().hit; G.run(); ok(G.status().hit === h0, 'ฉ5 ซ่อมแล้วเงียบ');
    X.F.o.tables = { cap: [] }; X.F.T = null; for (let i = 0; i < 3; i++) { tick(15000); G.run(); } X.who('ua', 10, 100, 100); X.who('ub', 10, 101, 100); ok(X.F.mode === 0 && G.L[0].offT > 0 && X.hit('ua', 'ub', 100, 10) === 100 && G.warn().some(w => /ผู้ตัดสินการต่อสู้/.test(w)), 'ฉ6 ซ่อมไม่หาย 3 รอบ ปิดเฉพาะผู้ตัดสิน เตือนผู้บงการ ผู้เล่นตีกันได้ตามเดิม', G.warn()); X.F.o.tables = undefined; tick(11 * 60000); G.run(); ok(X.F.mode === 2 && !G.L[0].offT, 'ฉ7 หายเสียแล้วเปิดกลับเอง'); await X.S.close(); }

  // ช ภาระ
  { const X = mk(2); X.who('ua', 59, 100, 100); X.who('ub', 59, 101, 100); const op = i => [{ p: ['pvp', 'ub', 'ua', 'x' + i], v: { d: 9, e: 3, s: 59, n: 'เอ', t: clock } }], au = { uid: 'ua' }; for (let i = 0; i < 2000; i++) X.F.pre(op(i), au); const t0 = process.hrtime.bigint(); for (let i = 0; i < 20000; i++) { if (i % 10 === 0) clock += 1; X.F.pre(op(i), au); } const us = Number(process.hrtime.bigint() - t0) / 1e3 / 20000; ok(us < 40, 'ช1 ตัดสินหนึ่งครั้งไม่ถึง 40 ไมโครวินาที', us); console.log('ตัดสินครั้งละ ' + us.toFixed(1) + ' ไมโครวินาที'); await X.S.close(); }
  console.log('ผ่าน ' + pass + ' ไม่ผ่าน ' + fail); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
