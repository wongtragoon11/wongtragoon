'use strict';
// ชุดทดสอบรอบ 371 แบบผู้เล่นจริง: เมืองที่สร้างด้วยเครื่องมือสร้างของ (ข้อมูล tools/towns/rimbueng.js)
// ก เดินอัตโนมัติในแผนที่ที่สร้างเองต้องอ้อมกำแพง ป้าย ต้นไม้ และคนของชุดประกอบได้ (B371-01)   ข ลุกจากเตียงพูดว่าเตียง (B371-02)
// ค ปุ่มนั่ง Z ใช้ม้านั่งและเตียงใกล้ตัว ฟังลำโพงจริงว่ามีเสียง   ง ของแก้เมืองชุดที่ 1 วางได้และเดินถึง
// ใช้: node --no-warnings tools/tests-r209/r371/t_town371.js index.html   ต้องขึ้น ผ่าน 13 ไม่ผ่าน 0
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const path = require('path'); process.env.IPO_DIR = process.env.IPO_DIR || path.join(__dirname, '..', '..', '..');
const { mk, wrap, sleep, T, done } = require('../r201/lib'), RC = require('../r297/rec297.js'), C = require('../../towns/rimbueng.js'), FX = require('../../towns/rimbueng-fix1.js');
const until = async (f, ms) => { const t = Date.now(); for (;;) { let v = false; try { v = await f(); } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(80); } };
const AMB = /ฟ้าเริ่มมืดแล้ว|ฟ้าสว่างแล้ว|รถเริ่มติดแล้ว|รถโล่งแล้ว/, J = v => JSON.stringify(v);
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_town371.js ไฟล์เกม'); process.exit(2); }
  const H = await mk(file, {}), K = H.th.maker, ctx = await H.mkCtx(); await ctx.addInitScript(RC.INIT); const A = wrap(await H.client('คนลองเมืองสามเจ็ดหนึ่ง', 'm371a@test.x', { ctx })), G = 'window.__MK350', LF = 'window.__MW.sys.life';
  K.o.owner = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); await until(() => A.ev(G + '.ok===1'), 20000); await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(G + '.me===1')); await sleep(5000); await A.play();
  await A.ev('(window.__MW.sys.act.go(),1)'); await until(async () => /^mw/.test((await A.st()).z || ''), 8000); await sleep(1500);
  const no = [], run = L => { const o = []; for (let i = 0; i < L.length; i += 20) o.push(...K.help(L.slice(i, i + 20))); o.forEach((r, i) => { if (r.w) no.push(L[i].n + ' ' + r.w); }); return o; };
  const m = run(C.maps()), mp = i => { const r = K.D.get(m[i].id).r; return { id: m[i].id, X: r[0], Y: r[1] }; }, TW = mp(0), HW = mp(1), R = run(C.roads(TW, HW)).map(x => x.id); run(C.joins(TW, HW, R)); run(C.things(TW, HW).filter(d => d.k !== 'g'));
  const pub = async () => { const PO = 'imzhrlcbpsgn'; for (const d of [...K.D.values()].filter(d => !d.on).sort((a, b) => PO.indexOf(a.k) - PO.indexOf(b.k))) { const r = K.on({ id: d.id, on: 1 }); if (r.w) no.push('เผยแพร่ ' + d.n + ' ' + r.w); } await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(`${G}.D.size===${K.D.size}`), 60000); await sleep(2500); };
  await pub(); T('ก1 เมืองทั้งชุดวางและเผยแพร่ได้ ตัวตรวจของเครื่องมือสร้างเงียบ', !no.length && K.D.size > 90 && await A.ev(G + '.bad()') === '', [no.slice(0, 5), K.D.size]);
  const ev = s => A.ev(s), find = re => ev(`(()=>{const w=W.find(w=>w&&w.z==='${TW.id}'&&${re}.test(w.n||''));return w?[w.x,w.y,w.n]:null})()`);
  const put = async (x, y) => { await A.play(); await ev(`(posAllow(),S.x=${x},S.y=${y},posNote(),walk=false,goal=null,mode='play',mn=null,1)`); await sleep(400); await A.focus(); };
  const free = (x, y) => ev(`(!!solidAt(${x},${y})||W.some(w=>w&&w.npc&&!w.fo&&!w.fk&&w.x===${x}&&w.y===${y}))?1:0`).then(v => v === 0);
  // เดินอัตโนมัติจริง: ตั้งที่หมายแบบเดียวกับเมนูแผนที่ แล้วรอจนหยุดเดิน ต้องถึงหรือยืนติดที่หมาย
  const go = async (from, re) => { const p = await find(re); if (!p) return { no: String(re) }; await put(TW.X + from[0], TW.Y + from[1]); await ev(`(goal={n:${J(p[2])},x:${p[0]},y:${p[1]},z:'${TW.id}'},walk=true,1)`); await sleep(600); await until(async () => !(await ev('walk')), 90000); await sleep(300); const q = await ev('[S.x,S.y]'); return { d: Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])), at: [q[0] - TW.X, q[1] - TW.Y], n: p[2] }; };
  { const a = await go([400, 478], /^เตียงไม้ ที่บ้านเลขที่ 1 ริมบึง/), b = await go([400, 470], /^ป้าย ที่บ้านเลขที่ 2 ริมบึง/); T('ก2 จากซอยเดินอัตโนมัติเข้าบ้านถึงเตียง ผ่านประตู อ้อมกำแพงอิฐและโต๊ะ', a.d <= 1, a); T('ก3 เดินอัตโนมัติไปป้ายหน้าบ้านอีกหลัง อ้อมต้นไม้กับที่นั่งหน้าบ้าน', b.d <= 1, b); }
  { const a = await go([640, 290], /^โต๊ะไม้ ที่ศาลาวัดริมบึง/), b = await go([640, 300], /^หลวงพี่สงบ วัดริมบึง/), c = await go([420, 430], /^พี่ต้น คนดูแลเมือง/); T('ก4 จากนอกกำแพงวัดเดินอัตโนมัติเข้าประตูวัดและประตูศาลาถึงโต๊ะบูชา', a.d <= 1, a); T('ก5 เดินอัตโนมัติไปหาคนที่เดินอยู่ในวัด ถึงตัวหรือยืนติดกัน', b.d <= 5, b); T('ก6 เดินอัตโนมัติข้ามเมืองไกล 350 ก้าว ผ่านแผงขายของและคนริมถนน ถึงที่หมาย', c.d <= 1, c); }
  // ม้านั่ง เตียง และปุ่มนั่ง
  const sit = () => ev(`(()=>{const s=${LF}.L.sit;return s?{x:s.x,y:s.y,nap:!!s.nap,kb:s.kb|0,fl:s.fl|0}:null})()`), ene = v => ev(`(window.__MW.sys.state.ST.tx(d=>{window.__MW.sys.state.ST.why('gm');d.ene=${v}}),1)`);
  const side = async p => { for (const d of [[-1, 0], [1, 0], [0, 1], [0, -1]]) if (await free(p[0] + d[0], p[1] + d[1])) return [p[0] + d[0], p[1] + d[1]]; return null; };
  const key = async (k, ms) => { const m0 = await A.mark(), t = await RC.now(A); await A.press(k, ms || 900); return { s: await sit(), w: (await A.says(m0)).map(String).filter(x => !AMB.test(x)), h: await RC.names(A, t) }; };
  { const p = await find(/^เตียงไม้ ที่บ้านเลขที่ 1 ริมบึง/), q = await side(p); await ene(300); await put(q[0], q[1]); const a = await key('enter'), b = await key('enter');
    T('ข1 กด Enter ที่เตียงที่สร้างเพิ่ม นอนงีบบนเตียง ลุกแล้วเกมพูดว่าเตียง ไม่พูดว่าม้านั่ง', !!a.s && a.s.kb === 1 && a.s.nap && !b.s && b.w.some(x => /ลุกจากเตียง/.test(x)) && !b.w.some(x => /ม้านั่ง/.test(x)), [a.s, b.w]);
    await ene(300); await put(q[0], q[1]); const c = await key('z'), d = await key('z'); T('ค1 ยืนติดเตียงกด Z ขึ้นไปนอนบนเตียง มีข้อความและลำโพงมีเสียงจริง กด Z อีกครั้งลุก มีเสียงลุก ไม่มีเสียงพูด', !!c.s && c.s.x === p[0] && c.s.y === p[1] && c.s.nap && c.s.kb === 1 && !c.s.fl && c.w.some(x => /งีบแล้ว/.test(x)) && c.h.length > 0 && !d.s && d.h.length > 0 && !d.w.length, [c, d]);
    await ene(1000); await put(q[0], q[1]); const e = await key('z'); T('ค2 เตียงตอนไม่ง่วง กด Z บอกว่ายังไม่ง่วง ไม่ทรุดนั่งพื้นแทน', !e.s && e.w.some(x => /ยังไม่ง่วง/.test(x)), e); }
  { const p = await find(/^ม้านั่งไม้ ที่บึงกลางเมือง/), q = await side(p); await put(q[0], q[1]); const a = await key('z'), b = await key('z'); await put(p[0], p[1]); const c = await key('z'); await key('z'); await put(q[0], q[1]); const d = await key('enter'), e = await key('z');
    T('ค3 ยืนติดหรือยืนทับม้านั่งที่สร้าง กด Z นั่งบนม้านั่ง ไม่นั่งพื้น กด Enter ยังนั่งได้เหมือนเดิม แล้วลุกด้วย Z', !!a.s && a.s.x === p[0] && !a.s.fl && !a.s.nap && a.h.length > 0 && !b.s && !!c.s && c.s.x === p[0] && !c.s.fl && !!d.s && d.s.x === p[0] && !e.s, [a.s, b.s, c.s, d.s, e.s]);
    await put(TW.X + 300, TW.Y + 600); const f = await key('z'), g = await key('z'); T('ค4 ห่างที่นั่งทุกชนิด กด Z นั่งพื้นตามเดิม กดอีกครั้งลุก', !!f.s && f.s.fl === 1 && !g.s, [f.s, g.s]); }
  // ของแก้เมืองชุดที่ 1: ส่งแบบที่ผู้ช่วยส่งจริง (near) เผยแพร่ แล้วเดินอัตโนมัติไปคลินิกหลังใหม่ตามทางเท้า
  { const n0 = no.length, L = FX.list(), r = K.help(L); r.forEach((x, i) => { if (x.w) no.push(L[i].n + ' ' + x.w); }); await pub(); const a = await go([500, 646], /^เตียงไม้ ที่คลินิกหมอริมบึง/), sf = await ev(`[String(window.__SURF.at(${TW.X + 640},${TW.Y + 290})),String(window.__SURF.at(${TW.X + 699},${TW.Y + 600})),String(window.__SURF.at(${TW.X + 330},${TW.Y + 670})),String(window.__SURF.at(${TW.X + 93},${TW.Y + 190}))]`);
    T('ง1 ของแก้เมืองชุดที่ 1 แปดชิ้น เซิร์ฟเวอร์รับและเผยแพร่ได้ครบ ทางเท้าสี่เส้นอยู่ตรงที่วัดไว้ เดินอัตโนมัติจากถนนเข้าคลินิกหลังใหม่ถึงเตียง', no.length === n0 && r.length === 8 && a.d <= 1 && sf.join() === 'm5side_vil,m5side_vil,m5side_vil,m5gravel' && await A.ev(G + '.bad()') === '', [no.slice(n0), a, sf]); }
  { const bd = await A.ev(`(()=>{const B=window.__MR356,Z9=window.__AUDIO.ZBED,ids=Array.from(window.__MW.sys.dist.ZD.keys()),had=ids.every(i=>!!Z9[i]),k={};['mw1','mw2','mw3','mw4'].forEach(i=>{k[i]=Z9[i];delete Z9[i]});ids.forEach(i=>delete Z9[i]);const miss=B.beds(1);Object.keys(k).forEach(i=>{if(k[i])Z9[i]=k[i]});return {n:ids.length,had,miss:!!miss}})()`); await new Promise(r => setTimeout(r, 1200)); const bk = await A.ev(`Array.from(window.__MW.sys.dist.ZD.keys()).every(i=>!!window.__AUDIO.ZBED[i])`);
    T('ซ1 แผนที่ที่สร้างมีลูปบรรยากาศทุกแผนที่ ย่านต้นแบบยังไม่มีลูปตอนวาง ก็ได้ลูปเองเมื่อต้นแบบพร้อม (B378-09)', bd.n >= 1 && bd.had && bd.miss && bk, [bd, bk]); }
  const er = A.errs(/./), ck = (await A.chk()).filter(x => !/หยุดทำงาน|หยุดค้าง/.test(String(x))); T('จ1 ตลอดชุดไม่มีข้อผิดพลาดของโปรแกรม และตัวตรวจของเกมไม่ฟ้อง', !er.length && !ck.length, [er.slice(0, 3), ck.slice(0, 3)]);
  const n = done('เมืองที่สร้างเอง เดินอัตโนมัติ และปุ่มนั่ง รอบ 371'); await H.browser.close(); process.exit(n ? 1 : 0);
})().catch(e => { console.error('ชุดทดสอบหยุด', String(e && e.stack || e).slice(0, 1800)); process.exit(1); });
