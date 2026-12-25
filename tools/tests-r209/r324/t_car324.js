// รอบ 324 (ผู้บงการแจ้ง 25 ธ.ค. 2569 18:36 "เวลาเราเรียกรถมาโลกเซียน การเดินชนมันเปลี่ยนไปเป็นเสียงอื่น ... แตกต่างกันอีก ... เปิดปิดกระจกเสียงก็ไม่แตกต่าง ... เพลงก็ไม่ออกมาข้างนอก ... เพื่อนก็ขึ้นไม่ได้"):
// ชุดทดสอบรถในโลกผู้ฝึกตนแบบผู้เล่นจริง 3 เครื่อง A คนขับ (คอมพิวเตอร์) B เพื่อนที่ไม่เคยเข้าโลกปัจจุบัน (โทรศัพท์ แตะจริง) C เพื่อนอีกคน (คอมพิวเตอร์ กดปุ่มจริง) กับเซิร์ฟเวอร์ตัวจริงของชุดทดสอบ
// ก เสียงชนรถเสียงเดียวกันทุกแผนที่ / ข กระจก / ค เพื่อนขึ้นรถ ปุ่มครบทั้งสองเครื่อง / ง นั่งไปด้วยกัน / จ เพลงออกนอกรถ / ฉ เขตที่ขั้นยังไม่ถึง / ช หลุดแล้วกลับที่นั่ง / ซ เมนู 8 ต่อสัญญากับเติมน้ำมัน / ฌ ตัวกันตัวซ่อม / ญ ตัวตรวจ
// ใช้: node tools/tests-r209/r324/t_car324.js index.html   (ด่านรันกับ IPO_TH=1) คัดลอกตัวช่วยจาก r230/t_r230.js r262/t_r262.js r269/t_out269.js r318/t_friend318.js
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), { mk, wrap, sleep, done } = LIB, L210 = require('../r210/lib210');
const { key, hear, pick, playMode, tx, rules, chk, badSay, J } = require('../r218/lib218'), { STUB, VIDS, gameKey } = require('../r268/ytstub268');
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0]); return LIB.T(n, c, i) };
const CR = 'window.__MW.sys.car', RA = 'window.__MW.sys.radio', CARSND = 'mw1_car_parked', V1 = 'AAAAAAAAAAA', XO = '^เพลงจากรถรอบตัว ตอนนี้', CORS = { 'Access-Control-Allow-Origin': '*' };
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const SPOT = [['v', 253, 250], ['re', 440, 250], ['tf', 2416, 513], ['tw', 3356, 510], ['fb', 250, 751]];/* ลานโล่งใน 5 แผนที่ที่ผู้เล่นใหม่เข้าได้ (หาด้วยตัวเกมเอง ขั้นต่ำ 0 ไม่มีของตั้งในรัศมี 12 ก้าว) */
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r324/t_car324.js ไฟล์เกม'); process.exit(2) }
  const NA = 'คนขับสามสองสี่', NB = 'เพื่อนมือถือสองสี่', NC = 'เพื่อนคอมสองสี่';
  const H = await mk(file, {}), cB = await H.mkCtx({ userAgent: UA, viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const A = wrap(await H.client(NA, 'r324a@test.x', {})), B = wrap(await H.client(NB, 'r324b@test.x', { ctx: cB })), C = wrap(await H.client(NC, 'r324c@test.x', {})), ALL3 = [A, B, C], HEARD = [];
  const KEY = gameKey(H); for (const P of ALL3) { await L210.setup(P);
    await P.page.route('https://www.youtube.com/iframe_api', r => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: STUB }));
    await P.page.route(/^https:\/\/www\.youtube\.com\/oembed/, r => r.fulfill({ status: 200, headers: CORS, contentType: 'application/json', body: J({ title: 'เพลงจากลิงก์', author_name: 'ช่องทดสอบ' }) }));
    await P.page.route(/^https:\/\/www\.googleapis\.com\/youtube\/v3\//, r => { const u = new URL(r.request().url()), ids = (u.searchParams.get('id') || '').split(',').filter(Boolean); return r.fulfill({ status: u.searchParams.get('key') === KEY ? 200 : 403, headers: CORS, contentType: 'application/json', body: J({ items: ids.map(v => ({ id: v, snippet: { title: (VIDS[v] && VIDS[v].title) || 'เพลง', channelTitle: 'ช่องทดสอบ', liveBroadcastContent: 'none' }, status: { embeddable: true } })) }) }) });
    /* จดเสียงที่เกมสั่งเล่นที่ตำแหน่ง (ประตูรถของคนอื่น) พร้อมผลว่าดังจริงหรือไม่ เรียกของเดิมต่อทุกครั้ง */
    await P.ev("(()=>{window.__AT=[];const o=HOOK.sndAt;HOOK.sndAt=(k,x,y,R,g,t)=>{const r=o(k,x,y,R,g,t);window.__AT.push([String(k),Math.round(x),Math.round(y),!!r]);return r};return 1})()") }
  const until = async (P, code, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { const v = await P.ev(code); if (v && !v.__err) return true; await sleep(120) } return false };
  const hr = async (P, f, ms) => { const y = await hear(P, f, ms); y.forEach(t => HEARD.push(t)); return y };
  const uid = P => P.ev('HOOK.vc().MP.auth.currentUser.uid'), ua = await uid(A), ub = await uid(B), uc = await uid(C);
  const at = (P, x, y, f) => P.ev(`(walk=false,posAllow(),S.x=${x},S.y=${y},posNote(),${f == null ? '' : `S.f=${f},`}mode='play',mn=null,1)`);
  const put = (x, y, h, on, eng) => A.ev(`(()=>{const C=${CR}.C;C.x=${x};C.y=${y};C.h=${h};C.tr=[[C.x,C.y,C.h]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;if(${on ? 1 : 0}){posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote()}walk=false;mode='play';mn=null;C.on=${on ? 1 : 0};C.eng=${eng ? 1 : 0};C.stU=0;C.g=${on ? 1 : 0};C.stopT=Date.now();${CR}.cabSet(1);${CR}.ptSync();${CR}.pubTick&&0;return 1})()`);
  const cab = P => P.ev("(()=>{const s=HOOK.cabinState(),M=HOOK.R5A.MIX.bus,f=k=>M[k]&&M[k].cf?Math.round(M[k].cf.frequency.value):-1;return {on:s.on,lp:s.lp,g:Math.round(s.g*1000)/1000,amb:f('amb'),mon:f('mon'),pl:f('pl')}})()");
  const rd = P => P.ev(`(()=>{const R=${CR}.RD;return {on:R.on,o:R.o,seat:R.seat,win:R.win,wp:R.wp,mv:R.moving?1:0,x:S.x,y:S.y,z:(zoneAt(S.x,S.y)||{}).id,mw:window.__MW.inMw}})()`);
  const seeCar = (P, st) => until(P, `(()=>{const o=${CR}.RN.cars.get(${J(ua)}),c=${J(st == null ? -1 : st)};return !!o&&(c<0||o.s===c)})()`, 12000);
  const side = async P => { const p = await P.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return o?${CR}.exitCell(o):null})()`); if (p) await at(P, p[0], p[1]); await sleep(300); return p };
  const tap = async re => { const b = B.page.locator('#mob button:visible').filter({ hasText: re }).first(), t0 = Date.now(); while (Date.now() - t0 < 6000 && !(await b.count())) await sleep(120); if (!(await b.count())) return null; const t = await b.textContent(); await b.tap({ timeout: 8000 }); await sleep(350); return t };
  const mobs = () => B.ev("[...document.querySelectorAll('#mob button')].filter(b=>b.offsetParent).map(b=>b.textContent)");
  /* A ขึ้นนั่งที่คนขับด้วยปุ่มจริง: รถจอดที่ช่องนั้น เดินมาที่ประตู กด Enter (แถวรถของ A บอกทันทีว่าเจ้าของนั่งอยู่ เพื่อนขึ้นได้เลย) */
  const sit = async (x, y, h) => { if (await A.ev(`${CR}.C.on`)) { await playMode(A); await key(A, 'Escape', 900) } await at(A, x + 6, y + 6); await put(x, y, h || 0, 0, 0); await sleep(300); const d = await A.ev(`${CR}.doorCell()`); if (d) await at(A, d[0], d[1]); await key(A, 'Enter', 900); return until(A, `${CR}.C.on===1`, 5000) };
  const calm = P => P.ev("(()=>{try{S.hp=mhp()}catch(e){}return 1})()");/* อสูรในแผนที่เปิดตีผู้เล่นใหม่ได้ระหว่างรอ ชุดนี้ไม่ได้ทดสอบการต่อสู้ */
  /* จดเมื่อผู้โดยสารไม่อยู่ที่ตำแหน่งรถนานเกิน 0.7 วินาที พร้อมสภาพตอนนั้น (ลองซ้ำบนเครื่องของ GitHub 25 ธ.ค. 2569 ตัวตรวจ ผู้โดยสารอยู่ที่ตำแหน่งรถ ฟ้อง 2 จาก 10 เครื่อง) */
  const HN = [], hunt = P => P.ev(`(()=>{if(window.__HN)return 1;window.__HN=[];let t9=0;setInterval(()=>{const R=${CR}.RD,o=${CR}.RN.cars.get(R.o);if(R.on&&Math.max(Math.abs(S.x-R.x),Math.abs(S.y-R.y))>1){if(!t9)t9=Date.now();else if(Date.now()-t9>700&&window.__HN.length<8){window.__HN.push({ms:Date.now()-t9,S:[S.x,S.y],R:[R.x,R.y,R.sx,R.sy],o:o?o.s+':'+o.x+':'+o.y:'ไม่มี',miss:R.miss?Date.now()-R.miss:0,since:Date.now()-R.since,hp:S.hp,mode,busy:${CR}.owBusy()||'',cut:R.cutN,rst:R.restN|0});t9=Date.now()}}else t9=0},60);return 1})()`), hget = async P => { const h = await P.ev('window.__HN||[]'); if (Array.isArray(h) && h.length) HN.push([P.name, h]) };
  for (const P of [B, C]) await hunt(P);
  await sleep(1500);

  // ---------- ก เสียงชนรถ ----------
  await L210.goMw(A); await sleep(1200); await tx(A, 'd.cash=60000;d.crT=0;d.crE=0'); await A.ev(`(${CR}.rent(0),1)`); await sleep(900);
  const st0 = await B.ev(`({mw:window.__MW.inMw,rn:!!${CR}.RN.u,rw:!!${CR}.RW.u,z:(zoneAt(S.x,S.y)||{}).id})`), seat = await A.ev(`${CR}.CT[0].seat`);
  const bump = async P => { const b = await A.ev(`${CR}.body()`), x = b[0][0], ys = b.filter(q => q[0] === x).map(q => q[1]), y1 = Math.max(...ys); await at(P, x, y1 + 4, 0); await calm(P); await until(P, '!!window.__AUDIO.KN.buf.r_m5kcar_1', 6000);
    const a = await P.ev('({n:window.__WB192.ST.n,w:window.__WB192.ST.wait,buf:!!window.__AUDIO.KN.buf.r_m5kcar_1,wall:window.__WB192.wk((zoneAt(S.x,S.y)||{}).id)})'), y = await hr(P, async () => { for (let i = 0; i < 6; i++) await key(P, 'ArrowUp', 330) }), e = await P.ev('({n:window.__WB192.ST.n,w:window.__WB192.ST.wait,id:window.__WB192.ST.lastId,y:S.y,x:S.x})');
    return { ok: e.n > a.n && e.id === CARSND && a.buf && e.w === a.w && e.y === y1 + 1 && y.some(t => /^ชน/.test(t)), id: e.id, wall: a.wall, buf: a.buf, hit: e.n - a.n, wait: e.w - a.w, at: e.y - y1, y: y.slice(-2) } };
  const RB = {}; for (const [z, x, y] of SPOT) { await at(A, x + 6, y + 6); await sleep(500); await put(x, y, 0, 0, 0); await sleep(700); RB[z] = await bump(A) }
  T('ก1 เดินชนรถของตัวเองใน 5 แผนที่ของโลกผู้ฝึกตน ได้ยินเสียงชนรถเสียงเดียวกันทุกแผนที่ ดังทันทีครั้งแรก (ไม่ต้องรอถอดรหัส) ไม่ใช่เสียงผนังของแผนที่นั้น และเดินทะลุรถไม่ได้', SPOT.every(s => RB[s[0]].ok) && new Set(SPOT.map(s => RB[s[0]].wall)).size === 5, RB);
  const RC = {}; for (const [z, x, y] of [SPOT[2], SPOT[0]]) { await at(A, x + 6, y + 6); await at(C, x + 8, y + 8); await sleep(500); await put(x, y, 0, 0, 0); await until(C, `(()=>{const o=${CR}.RN.cars.get(${J(ua)});return !!o&&o.x===${x}&&o.y===${y}&&o.s!==2&&!!(o.cells&&o.cells.length)})()`, 16000); RC[z] = await bump(C) }
  T('ก2 เพื่อนเดินชนรถที่จอดของคนอื่น 2 แผนที่ ได้ยินเสียงชนรถเสียงเดียวกัน เกมบอกว่าชนรถของใคร', RC.tf.ok && RC.v.ok && RC.v.y.concat(RC.tf.y).some(t => t.includes(NA)), RC);

  await at(C, 253, 280, 0); await sleep(600); await playMode(C); await key(C, 'm', 500); const mc = await C.st(), mg = await pick(C, /^การเดินทาง สถานี และรถ/), mi = await C.st(), yM = await hr(C, () => pick(C, new RegExp('^รถเก๋งเล็ก.*' + NA)), 600); await until(C, `!walk&&${CR}.remDist(${CR}.RN.cars.get(${J(ua)}))<=2`, 20000); await playMode(C); const dM = await C.ev(`${CR}.remDist(${CR}.RN.cars.get(${J(ua)}))`);
  T('ก3 รถของเพื่อนอยู่ในเมนู M หมวดการเดินทาง สถานี และรถ (ไม่ใช่หมวดผู้คน) เลือกแล้วเดินไปถึงข้างรถเอง', mc.mode === 'menu' && !mg.err && (mi.items || []).some(t => String(t).includes(NA)) && dM <= 2, { mc: mc.items, mg: mg.err, mi: mi.items, yM, dM });

  // ---------- ข กระจก ----------
  const [, vx, vy] = SPOT[0]; await sit(vx, vy); await sleep(500); const w0 = await cab(A), wy1 = await hr(A, () => key(A, '5', 300)); await until(A, `${CR}.C.wp===1`, 9000); await sleep(300); const w1 = await cab(A), wy2 = await hr(A, () => key(A, '5', 300)); await until(A, `${CR}.C.wp===0`, 9000); await sleep(300); const w2 = await cab(A);
  await key(A, 'Escape', 900); await sleep(300); const w3 = await cab(A), offA = await A.ev(`${CR}.C.on`);
  T('ข1 นั่งในรถในโลกผู้ฝึกตน ปิดกระจกเสียงข้างนอกทึบและเบา กด 5 เปิดกระจกเสียงข้างนอกชัด กดอีกครั้งกลับไปทึบเท่าเดิม ลงจากรถแล้วเสียงกลับเป็นปกติ', w0.on === 1 && w0.lp > 0 && w0.lp < 6000 && w0.g < .8 && w1.on === 1 && (w1.lp === 0 || w1.lp > 12000) && w1.g > w0.g + .15 && w1.amb > w0.amb * 2 && w2.lp === w0.lp && Math.abs(w2.g - w0.g) < .02 && !offA && w3.on === 0 && w3.amb > w0.amb * 2, { w0, w1, w2, w3, wy1, wy2 });

  // ---------- ค เพื่อนขึ้นรถ ----------
  await sit(vx, vy); await at(C, vx + 8, vy + 8); await at(B, vx + 9, vy + 6); await seeCar(C, 1); await seeCar(B, 1);
  await playMode(C); const pc = await side(C); let t0 = await A.mark(); await key(C, 'Enter', 600); const mC = await C.st(), yC = await hr(C, () => pick(C, /^ขึ้นรถ/), 1200), rC = await rd(C), aC = await C.ev("window.__AT.slice(-4)");
  const paxC = await until(A, `${CR}.PAX.L.length===1`, 10000), yA = (await A.says(t0)).map(String);
  T('ค1 C ไม่เคยเข้าโลกปัจจุบัน ยืนข้างรถกด Enter ขึ้นรถเป็นผู้โดยสารได้ คนขับรู้ว่าใครขึ้น เสียงประตูดังที่รถคันนั้น', !st0.mw && st0.rn && st0.rw && !!pc && mC.mode === 'menu' && rC.on === 1 && rC.o === ua && !rC.mw && paxC && yA.some(t => t.includes(NC)) && aC.some(q => /^r_mwcd|^r_/.test(q[0]) && q[3]), { st0, pc, mC, yC, rC, aC, paxC, yA: yA.slice(-3) });
  await playMode(B); const pb = await side(B); await B.ev('(render(),1)'); await sleep(900); const mb0 = await mobs(), b1 = await tap(/^ขึ้น.*เป็นผู้โดยสาร/), b2 = await tap(/^ขึ้นรถ/); await until(B, `${CR}.RD.on===1`, 6000); const rB = await rd(B), paxB = await until(A, `${CR}.PAX.L.length===2`, 10000), RIDE = Buffer.byteLength(J(H.hub.getAt('mapchat/mwride/' + ub) || '')); await sleep(1800); const mb1 = await mobs();
  T('ค2 B บนโทรศัพท์แตะปุ่ม ขึ้นรถ แล้วเลือกขึ้นรถ ได้นั่งคนละเบาะกับ C ปุ่มของผู้โดยสารขึ้นครบ (ฟังว่าอยู่ที่ไหน กระจก ในรถมีใคร ลงจากรถ)', !!pb && !!b1 && !!b2 && rB.on === 1 && rB.seat !== rC.seat && paxB && [/^ฟังว่าอยู่ที่ไหน/, /^เปิดกระจก/, /^ฟังว่าในรถมีใคร/, /^ลงจากรถ/].every(re => mb1.some(t => re.test(t))), { pb, b1, b2, rB, seat, mb0: mb0.slice(0, 12), mb1: mb1.slice(0, 16) });

  // ---------- ง นั่งไปด้วยกัน ----------
  const c0B = await cab(B), c0C = await cab(C), yW = await hr(B, () => tap(/^เปิดกระจก/)); await until(B, `${CR}.RD.wp===1`, 9000); await sleep(400); const c1B = await cab(B);
  const vr = (P, u) => P.ev(`(()=>{const o=Object.values(window.__AUDIO.SPA.others).find(o=>o&&String(o.id).split('~')[0]===${J(u)});return o?window.__MWVEH(o,'mws17m'):'ไม่เห็น'})()`);
  const rel = { ab: await vr(A, ub), bc: await vr(B, uc), ca: await vr(C, ua) }, y6 = await hr(C, () => key(C, '6', 500)), y8 = await hr(C, () => key(C, '8', 500)), yF = await hr(C, () => key(C, 'z', 400));
  T('ง1 ผู้โดยสารอยู่ในห้องโดยสารเดียวกัน เสียงข้างนอกทึบ เปิดกระจกฝั่งตัวเองแล้วชัดเฉพาะเครื่องตัวเอง เสียงของคนในรถคันเดียวกันเป็นเสียงในห้องโดยสาร กด 6 กับ 8 ฟังที่อยู่และคนในรถได้', c0B.on === 1 && c0C.on === 1 && c0B.lp > 0 && c0B.lp < 6000 && (c1B.lp === 0 || c1B.lp > 12000) && (await cab(C)).lp === c0C.lp && rel.ab && rel.ab.in === 1 && rel.bc && rel.bc.in === 1 && rel.ca && rel.ca.in === 1 && y6.some(t => /หมู่บ้านลำธารใส/.test(t)) && y8.some(t => t.includes(NB)), { c0B, c1B, c0C, rel, y6, y8, yW, yF });
  await playMode(A); await key(A, '3', 3200); await key(A, '1', 400); const p0 = await A.ev('[S.x,S.y]'); await A.page.keyboard.down('ArrowUp'); let gap = 0, mv = 0, yE = [], fr = 0; for (let i = 0; i < 9; i++) { await sleep(330); const a = await A.ev('[S.x,S.y]'), b = await rd(B), c = await rd(C); gap = Math.max(gap, Math.abs(a[0] - b.x), Math.abs(a[1] - b.y), Math.abs(a[0] - c.x), Math.abs(a[1] - c.y)); if (c.mv && !mv) { mv = 1; yE = await hr(C, () => key(C, 'Escape', 300)) } if (b.on && c.on) fr++ }
  await A.page.keyboard.up('ArrowUp'); await key(A, 'ArrowDown', 300); await until(A, `${CR}.C.v===0`, 10000); const p1 = await A.ev('[S.x,S.y]'); await sleep(3600); const eB = await rd(B), eC = await rd(C);
  T('ง2 A ขับออกไป B กับ C ไปด้วยกันตลอดทาง ไม่หลุดจากรถ กด Esc ตอนรถวิ่งลงไม่ได้ รถจอดแล้วยังนั่งอยู่ที่รถ', Math.abs(p1[1] - p0[1]) >= 5 && gap <= 20 && mv === 1 && fr === 9 && yE.some(t => /รถยังวิ่งอยู่/.test(t)) && eB.on === 1 && eC.on === 1 && Math.max(Math.abs(eC.x - p1[0]), Math.abs(eC.y - p1[1])) <= 2, { p0, p1, gap, mv, fr, yE, eB, eC });
  await playMode(C); t0 = await A.mark(); const yX = await hr(C, () => key(C, 'Escape', 1300)), xC = await rd(C), okC = await C.ev(`!${CR}.owWhy(S.x,S.y)`), left = await until(A, `${CR}.PAX.L.length===1`, 9000), w4 = await cab(C);
  T('ง3 รถจอดแล้ว C กด Esc ลงได้ ยืนข้างรถตรงที่เดินได้ เกมบอกว่าอยู่ที่ไหน เสียงข้างนอกกลับเป็นปกติ คนขับรู้ว่าลงแล้ว', xC.on === 0 && okC && Math.max(Math.abs(xC.x - p1[0]), Math.abs(xC.y - p1[1])) <= 4 && yX.some(t => /^ลงจากรถแล้ว .*หมู่บ้านลำธารใส/.test(t)) && w4.on === 0 && left, { yX, xC, okC, w4, left });

  // ---------- จ เพลงออกนอกรถ ----------
  const yt = P => P.ev('window.YTSTUB?window.YTSTUB.info():null'), playing = `(()=>{const i=window.YTSTUB&&window.YTSTUB.info();return !!i&&i.s===1&&!i.ad&&i.v===${J(V1)}})()`, quiet = "(()=>{const i=window.YTSTUB&&window.YTSTUB.info();return !i||(i.s!==1&&i.s!==3)})()";
  await playMode(A); await key(A, '9', 400); const m9 = await A.st(); await pick(A, /^เล่นวน /); await pick(A, /^วางลิงก์ YouTube$/); await sleep(250); await A.type('https://youtu.be/' + V1); await sleep(900);
  const sA = await until(A, playing, 9000), sB = await until(B, playing, 12000), sC = await until(C, playing, 12000); await sleep(1800); const iA = await yt(A), iB = await yt(B), iC = await yt(C), dC = async () => C.ev(`(()=>{const o=${CR}.RN.cars.get(${J(ua)});return o?${CR}.remDist(o):-1})()`), d1 = await dC();
  await at(C, p1[0] + 20, p1[1], 0); await sleep(900); const iC2 = await yt(C), d2 = await dC(); await at(C, p1[0] + 80, p1[1], 0); const far = await until(C, quiet, 9000); await at(C, p1[0] + 3, p1[1], 0); const back = await until(C, playing, 12000); await sleep(600); const iC3 = await yt(C);
  T('จ1 คนขับเปิดเพลงในโลกผู้ฝึกตน ผู้โดยสารได้ยินในรถ คนที่ยืนนอกรถได้ยินเพลงเดียวกันเบากว่าในรถ เดินห่างยิ่งเบา พ้นระยะเงียบ กลับมาใกล้ได้ยินอีก', m9.mode === 'menu' && sA && sB && sC && iB.vol === iA.vol && iC.vol > 0 && iC.vol < iA.vol && iC2.vol > 0 && iC2.vol < iC.vol && far && back && iC3.vol >= iC2.vol, { m9: m9.items, sA, sB, sC, a: iA && iA.vol, b: iB && iB.vol, c: iC && iC.vol, d1, c2: iC2 && iC2.vol, d2, far, back, c3: iC3 && iC3.vol });
  const kn0 = await C.ev(`${RA}.R.keyN`); await playMode(C); await key(C, '9', 400); const k9 = await C.st(), kn1 = await C.ev(`${RA}.R.keyN`); await playMode(C); await key(C, 'F6', 350); const f6 = await pick(C, /^เสียง$/), sn = await C.st(); await pick(C, /^เพลงจากรถรอบตัว/); const pm = await C.st(); await pick(C, /^ปิดเพลงจากรถรอบตัว$/); const q1 = await until(C, quiet, 5000);
  await playMode(C); await key(C, 'F6', 350); await pick(C, /^เสียง$/); const sn2 = await C.st(); await pick(C, /^เพลงจากรถรอบตัว/); await pick(C, /^เปิดเพลงจากรถรอบตัว$/); const q2 = await until(C, playing, 12000); await playMode(C);
  T('จ2 โลกผู้ฝึกตนปุ่ม 9 ของคนเดินเท้ายังเป็นช่องวิชา ปิดและเปิดเพลงจากรถรอบตัวที่ F6 หมวดเสียง เพลงเงียบและกลับมาจริง', kn1 === kn0 && !/เพลงในรถ/.test(String(k9.t)) && !f6.err && (sn.items || []).some(t => new RegExp(XO + 'เปิด$').test(t)) && pm.t === 'เพลงในรถ' && q1 && (sn2.items || []).some(t => new RegExp(XO + 'ปิด$').test(t)) && q2, { kn0, kn1, k9: k9.t, sn: sn.items, pm: pm.items, q1, sn2: sn2.items, q2 });
  await playMode(A); await key(A, '9', 400); await pick(A, /^หยุดเพลง$/); await playMode(A); const off9 = await until(C, quiet, 9000);

  // ---------- ฉ เขตที่ขั้นพลังของผู้โดยสารยังไม่ถึง (ขับจริงข้ามเส้นเขต) ----------
  await playMode(B); await B.ev('(render(),1)'); const bx = await tap(/^ลงจากรถ/); const offB = await until(B, `${CR}.RD.on===0`, 5000); await until(A, `${CR}.PAX.L.length===0`, 9000);
  await sit(250, 482, 4); for (const P of [B, C]) await at(P, 256, 484); await seeCar(B, 1); await seeCar(C, 1); await until(B, `${CR}.RN.cars.get(${J(ua)}).y===482`, 9000); await until(C, `${CR}.RN.cars.get(${J(ua)}).y===482`, 9000);
  await playMode(C); await side(C); await key(C, 'Enter', 600); await pick(C, /^ขึ้นรถ/); await playMode(B); await side(B); await B.ev('(render(),1)'); await sleep(900); await tap(/^ขึ้น.*เป็นผู้โดยสาร/); await tap(/^ขึ้นรถ/); await until(B, `${CR}.RD.on===1`, 6000); await until(C, `${CR}.RD.on===1`, 6000); await until(A, `${CR}.PAX.L.length===2`, 9000);
  await B.ev("(window.__Z324=Z.find(z=>z&&z.id==='fb'),window.__M324=window.__Z324.min,window.__Z324.min=4,1)"); const t9 = await B.mark(), pre = [await rd(B), await rd(C)];
  await playMode(A); await key(A, '3', 3200); await key(A, '1', 400); await A.page.keyboard.down('ArrowUp'); await until(A, 'S.y>=506', 9000); await A.page.keyboard.up('ArrowUp'); await key(A, 'ArrowDown', 200); await until(A, `${CR}.C.v===0`, 9000);
  const outB = await until(B, `${CR}.RD.on===0`, 8000); await sleep(900); const yB = (await B.says(t9)).map(String); yB.forEach(t => HEARD.push(t)); const lB = await rd(B), lC = await rd(C), pA = await A.ev('[S.x,S.y,(zoneAt(S.x,S.y)||{}).id]'); await B.ev('(window.__Z324.min=window.__M324,1)');
  T('ฉ1 โทรศัพท์แตะลงจากรถได้ คนขับขับข้ามเส้นเขตที่ขั้นพลังของ B ยังไม่ถึง B ลงจากรถเองที่ฝั่งเดิมก่อนถึงเส้น เกมบอกเหตุผล C ที่เข้าได้นั่งต่อไปด้วย', !!bx && offB && pre[0].on === 1 && pre[1].on === 1 && pA[2] === 'fb' && outB && lB.z === 'rs' && lB.y >= 490 && lB.y <= 500 && yB.some(t => new RegExp('^ขั้นพลังยังไม่ถึง' + 'ป่าหมูป่าชายหมู่บ้านใต้' + ' ลงจากรถแล้ว').test(t)) && lC.on === 1 && lC.z === 'fb', { bx, offB, pre, pA, outB, lB, lC, yB: yB.slice(-4) });

  // ---------- ช หลุดแล้วกลับที่นั่ง ----------
  await calm(C); await calm(A); await sleep(3000); const pC = await A.ev(`[${CR}.C.x,${CR}.C.y]`), cSeat = (await rd(C)).seat; await hget(C); await C.reload(); await C.ev('(window.__NEWACC=false,1)'); await hunt(C); const bk = await until(C, `${CR}.RD.on===1`, 25000); await sleep(600); const rc2 = await rd(C), cb2 = await cab(C);
  T('ช1 C ปิดแล้วเปิดเกมใหม่ตอนนั่งอยู่ในรถในโลกผู้ฝึกตน กลับมานั่งเบาะเดิม อยู่ในห้องโดยสารเหมือนเดิม', bk && rc2.seat === cSeat && !rc2.mw && Math.max(Math.abs(rc2.x - pC[0]), Math.abs(rc2.y - pC[1])) <= 1 && cb2.on === 1, { bk, cSeat, rc2, pC, cb2 });
  await playMode(C); await key(C, 'Escape', 1200); await until(A, `${CR}.PAX.L.length===0`, 9000); await sit(vx, vy);

  // ---------- ซ เมนู 8 ----------
  await playMode(A); await A.ev(`(${CR}.C.eng=0,${CR}.C.f=2,1)`); const e0 = await A.ev("window.__MW.sys.state.ST.get('crE')"), m0 = await A.ev("window.__MW.sys.state.ST.get('cash')"); await key(A, '8', 500); const m8 = await A.st(), yR = await hr(A, () => pick(A, /^ต่อสัญญารถเช่าอีก 1 วัน/), 900), e1 = await A.ev("window.__MW.sys.state.ST.get('crE')"); await playMode(A); await key(A, '8', 500); const yG = await hr(A, () => pick(A, /^โทรเรียกรถเติมน้ำมัน/), 900), f1 = await A.ev(`${CR}.C.f`), m1 = await A.ev("window.__MW.sys.state.ST.get('cash')"); await playMode(A);
  T('ซ1 นั่งขับในโลกผู้ฝึกตนที่ไม่มีโทรศัพท์ กด 8 ต่อสัญญารถและเรียกรถเติมน้ำมันได้ เงินหัก สัญญายาวขึ้น น้ำมันเพิ่ม', m8.mode === 'menu' && (m8.items || []).some(t => /^ต่อสัญญารถเช่า/.test(t)) && e1 - e0 >= 86000000 && f1 > 15 && m1 < m0 && yG.some(t => /^เติม /.test(t)), { items: m8.items, yR, d: e1 - e0, yG, f1, m0, m1 });

  // ---------- ฌ ตัวกันกับตัวซ่อม: แกล้งทำพังแบบก่อนรอบ 324 แล้วต้อง ฟ้อง ซ่อม เงียบ ----------
  const rule = (P, id) => P.ev(`(()=>{const r=window.__MW.G.find(r=>r.id===${J(id)});if(!r)return 'ไม่มี';try{return !!r.ok()}catch(e){return 'พัง '+e.message}})()`), GD = {};
  const guard = async (P, id, brk, ms) => { const a = await rule(P, id); await P.ev(`(()=>{${brk};return 1})()`); const b = await rule(P, id), c = await until(P, `(()=>{const r=window.__MW.G.find(r=>r.id===${J(id)});return !!r&&!!r.ok()})()`, ms || 15000); GD[id] = [a, b, c]; return a === true && b === false && c };
  await at(C, vx + 5, vy + 5); await until(C, `!!${CR}.RW.u&&!!${CR}.RN.u`, 9000); const g1 = await guard(C, 'rc_ow324', `${CR}.rSubOff()`, 15000); await key(A, 'Escape', 900); await at(A, vx, vy + 9, 0); await sleep(500);
  const g2 = await guard(A, 'rc_bmp324', "const W9=window.__MW.sys.world;window.__MW.blk=(a,b,c,d)=>window.__MW.inMw?W9.blk(a,b,c,d):window.__MW.sys.car.owBlk(a,b,c,d);W9.BK.t='';W9.BK.at=0", 15000), g3 = await guard(A, 'rd_set324', 'HOOK.xoRow=null;A.carsong=null', 15000), bmp = await bump(A);
  T('ฌ1 ตัวกัน 3 ตัวของรอบนี้ (ฟังรถและผู้โดยสารทุกโลก เสียงชนรถ เพลงจากรถใน F6) แกล้งทำพังแล้วฟ้อง ซ่อมเอง แล้วเงียบ ซ่อมแล้วเสียงชนรถถูกจริง', g1 && g2 && g3 && bmp.ok, { GD, bmp });

  // ---------- ญ ตัวตรวจ ----------
  for (const P of [B, C]) await hget(P);
  const HL = []; for (const P of ALL3) { await playMode(P); await until(P, "window.__MW.run('all').length===0", 9000); const r = await rules(P), c = (await chk(P)).filter(t => !/ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(t))), e = P.errs(/ช่องการชน ตัวหาเส้นทาง พื้น|หมวดเสียงของเมนูตั้งค่า F6 มีเพลงจากรถ/);/* กรองเฉพาะสองข้อความที่ฟ้องเพราะข้อ ฌ1 ถอดของนั้นเอง */ HL.push({ n: P.name, bad: r.bad, err: r.err, E: r.err ? r.E : '', c: c.slice(0, 4), e: e.slice(0, 4), ok: r.bad.length === 0 && r.err === 0 && c.length === 0 && e.length === 0 }) }
  T('ญ1 ตัวตรวจทุกตัวว่างทั้งสามเครื่อง ไม่มีข้อผิดพลาดในคอนโซล ข้อความที่เกมพูดไม่มีคำเสีย', HL.every(h => h.ok) && badSay(HEARD).length === 0 && off9, { HL: HL.filter(h => !h.ok), HN, bad: badSay(HEARD).slice(0, 4), off9 });
  if (RIDE) console.log('วัดได้ แถวผู้โดยสาร ' + RIDE + ' ไบต์ เขียนตลอดชุด ' + H.hub.wlog.filter(w => /^mapchat\/mwride\//.test(w[1])).length + ' ครั้ง');
  await H.close(); done('r324');
})().catch(e => { console.error('ERR', e); process.exit(1) });
