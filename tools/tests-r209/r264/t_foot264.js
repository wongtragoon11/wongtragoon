// รอบ 264 (ผู้บงการ 22 ธ.ค. 2569 05:57 เสียงเดินไม่มีแล้ว ไม่ได้ยินเสียงคนอื่นเดิน บั๊ก B264-01): ชุดทดสอบแบบผู้เล่นจริง 2 เครื่อง กดปุ่มเดินจริง นับเสียงเท้าที่สั่งเล่นออกลำโพงจริง ไม่ใช่นับแค่ตำแหน่งที่ขยับ (ชุดรอบ 263 นับแค่ตำแหน่ง บั๊กนี้จึงหลุด)
// ก โลกผู้ฝึกตน ข โลกปัจจุบัน: เดินต่อเนื่อง 3 จังหวะ (0.17 0.2 0.3 วินาทีต่อก้าว) ทั้งสองทาง เจ้าของได้ยินเสียงเท้าตัวเองทุกก้าว คนข้างๆ ได้ยินต่อเนื่องระหว่างที่ยังเดินอยู่ ค ตัวตรวจว่าง
// ใช้: node tools/tests-r209/r264/t_foot264.js index.html   ตั้งค่าช่องส่วนตัวแบบผู้เล่นจริงเอง (IPO_PRIV=1)
process.env.IPO_PRIV = '1';
const LIB = require('../r201/lib'), done = LIB.done, { mk, wrap } = LIB;
const T = (n, c, i) => { console.log((c ? 'ผ่าน ' : 'ตก ') + String(n).split(' ')[0] + ' ' + JSON.stringify(i)); return LIB.T(n, c, i) };
const L = require('../r210/lib210');
const { playMode, rules, chk, sleep, J } = require('../r218/lib218');
const ROAM = /อสูรเดินเตร่: (ตัวคิดใช้เวลาเกิน|อสูรไกลผู้เล่นตกค้างงานคิดหยาบ)/;
// วางตัวใกล้จุด (x0 y0) ในช่องที่เดินไปทางซ้ายแล้วกลับได้ 6 ช่องจริง (ลองเดินด้วยตัวตรวจทางเดินของเกม ไม่มีคน ผนัง หรือรั้ว)
const spot = (P, ex, mw) => P.ev(`(()=>{const c=${ex},x0=c[0],y0=c[1],z0=zoneAt(x0,y0),M=window.__MW,free=(x,y,px)=>{const z=zoneAt(x,y);if(!z||z!==zoneAt(px,y)||npcBlk(x,y,z)||solidAt(x,y)||heightAt(x,y)>0)return false;return !(M&&M.blk(x,y,px,y))&&!(M&&M.blk(px,y,x,y))};
  for(let r=0;r<40;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){const x=x0+dx,y=y0+dy;if(zoneAt(x,y)!==z0)continue;let ok=true;for(let i=1;i<=6&&ok;i++)ok=free(x-i,y,x-i+1);if(!ok)continue;walk=false;posAllow();S.x=x;S.y=y;posNote();mode='play';mn=null;return [x,y]}return null})()`);
const north = P => P.ev("(S.f=DX.findIndex((v,i)=>v===0&&DY[i]===-1),mode='play',mn=null,1)");
const own = P => P.ev("(()=>{const F=window.__AUDIO.FOOT;return {m:F.moves,p:F.played,s:S.x}})()"), oth = P => P.ev("(()=>{const Q=window.__AUDIO.SPA;return {n:Q.steps,err:Q.err,o:Object.keys(Q.others).length}})()");
// ตัวกันปุ่มค้าง HOLD264 (B267-07): เกมเริ่มเดินต่อเนื่องเมื่อปุ่มเดินค้างเกิน 0.16 วินาที (ถูกต้องตามเกม) ถ้าเครื่องทดสอบหน่วงจนสัญญาณปล่อยปุ่มมาช้า การกดทีละครั้งจะกลายเป็นกดค้างและได้ก้าวเกิน วัดเวลากดจนปล่อยของทุกปุ่มในหน้าเกม ถ้าปุ่มไหนค้างถึง 140 มิลลิวินาที รอบเดินนั้นใช้ตัดสินไม่ได้ เดินรอบนั้นใหม่เอง สูงสุด 4 ครั้ง
const HOLD264 = 140, holdOn = P => P.page.evaluate(() => { if (window.KH264) return 1; const K = window.KH264 = { d: {}, max: 0 }; addEventListener('keydown', e => { if (!e.repeat) K.d[e.code] = performance.now() }, true); addEventListener('keyup', e => { const t = K.d[e.code]; if (t) { K.max = Math.max(K.max, performance.now() - t); delete K.d[e.code] } }, true); return 1 }), holdGet = P => P.page.evaluate(() => { const K = window.KH264, n = performance.now(); let m = K.max; for (const c in K.d) m = Math.max(m, n - K.d[c]); K.max = 0; K.d = {}; return Math.round(m) });
// W เดิน 24 ก้าว (ซ้าย 6 ขวา 6 สองรอบ) R ยืนฟัง นับระหว่างที่ยังเดินอยู่ (ไม่นับหลังหยุด เพราะบั๊กเดิมได้ยินเฉพาะก้าวสุดท้ายตอนหยุด)
// รอให้คนฟังได้ยินก้าวที่ค้างอยู่ครบก่อนเริ่มนับ (รอบ 273 B273-08): ย้ายที่กลับหลังเดินเกิน เครื่องคนฟังได้ยินเป็นเสียงเท้าตามจำนวนช่องที่ย้าย ห่างกันได้ถึง 0.33 วินาที ถ้าเริ่มนับทันทีจะนับเกินก้าวจริง
async function quiet(R) { let a = -1, t = Date.now(), t0 = t; while (Date.now() - t0 < 8000) { const n = (await oth(R)).n; if (n !== a) { a = n; t = Date.now() } else if (Date.now() - t >= 900) return; await sleep(120) } }
async function walkT(W, R, gap) { let q = null; const p0 = await W.ev('[S.x,S.y]'); for (let n = 1; n <= 4; n++) { if (n > 1) await W.ev(`(walk=false,posAllow(),S.x=${p0[0]},S.y=${p0[1]},posNote(),mode='play',mn=null,1)`);/* ก้าวเกินทำให้ที่ยืนเลื่อน กลับที่เดิมก่อนเดินใหม่ */ q = await walk1(W, R, gap); q.redo = n - 1; if (q.hold < HOLD264) break; console.log('เครื่องทดสอบหน่วง ปุ่มค้างเอง ' + q.hold + ' มิลลิวินาที เดินรอบนี้ใหม่ ' + JSON.stringify(q)); await sleep(1500) } return q }
const { monitorEventLoopDelay } = require('perf_hooks'), LOOP = monitorEventLoopDelay({ resolution: 5 }); LOOP.enable(); const SV = []; let SEEN = 0;
const spy = (P, n) => P.page.evaluate(() => { if (window.SP278) { window.SP278.L = []; window.SP278.m = 0; window.SP278.l = performance.now(); return 1; } const K = window.SP278 = { L: [], m: 0, l: performance.now(), n: -1 }; setInterval(() => { const t = performance.now(); K.m = Math.max(K.m, t - K.l); K.l = t; }, 10); return 1; });
const tick = P => P.ev("(()=>{const K=window.top.SP278||window.SP278;if(K&&!K.iv){K.iv=setInterval(()=>{const n=window.__AUDIO.SPA.steps;if(n!==K.n){K.L.push([Date.now(),n]);K.n=n}},10)}return 1})()"), got = P => P.page.evaluate(() => ({ m: Math.round(window.SP278.m), L: window.SP278.L }));
async function walk1(W, R, gap) {
  await holdOn(W); await holdGet(W); await north(W); await playMode(R); await sleep(900); await quiet(R); await spy(W); await spy(R); await tick(R); const a0 = await own(W), b0 = await oth(R); SV.length = 0; LOOP.reset(); const t0 = Date.now();
  for (let i = 0; i < 24; i++) { const at = t0 + i * gap, w = at - Date.now(); if (w > 0) await sleep(w); await W.page.keyboard.press(Math.floor(i / 6) % 2 ? 'ArrowRight' : 'ArrowLeft') }
  const b1 = await oth(R), el = Date.now() - t0, lp = Math.round(LOOP.max / 1e6); await sleep(900); const a1 = await own(W), b2 = await oth(R), hold = await holdGet(W);
  const gw = await got(W), gr = await got(R), sv = SV.filter(x => x[1] === W.u278 && x[2]).map(x => x[0] - t0), hr = gr.L.filter(x => x[0] >= t0).map(x => x[0] - t0), hw = b1.n - b0.n;
  console.log((hw < 21 ? 'วัดได้ ผิดปกติ ' : 'วัดได้ ') + JSON.stringify({ gap, el, hw, h: b2.n - b0.n, loop: lp, stallW: gw.m, stallR: gr.m, sv: hw < 21 ? sv : sv.length, hr: hw < 21 ? hr : hr.length }));
  return { gap, el, hold, moved: a1.m - a0.m, own: a1.p - a0.p, heardWalking: b1.n - b0.n, heard: b2.n - b0.n, err: b2.err };
}
async function world(tag, name, A, B) {
  for (let k = 0; k < 9; k++) { await walkT(A, B, 170); await walkT(B, A, 170); }
  for (const [W, R, who] of [[A, B, 'A เดิน B ฟัง'], [B, A, 'B เดิน A ฟัง']]) {
    const r = []; for (const g of [170]) r.push(await walkT(W, R, g));
    const n = tag + (who[0] === 'A' ? 1 : 3);
    T(n + ' ' + name + ' ' + who + ' คนเดินได้ยินเสียงเท้าตัวเองทุกก้าว', r.every(q => q.moved >= 22 && q.own === q.moved), r);
    T(tag + (who[0] === 'A' ? 2 : 4) + ' ' + name + ' ' + who + ' คนข้างๆ ได้ยินเสียงเท้าต่อเนื่องตั้งแต่ยังเดินอยู่ อย่างน้อยร้อยละ 80 ของก้าว และไม่เกินจำนวนก้าวจริง', r.every(q => q.heardWalking >= Math.floor(q.moved * .8) && q.heard <= q.moved && q.err === 0), r);
  }
}
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r264/t_foot264.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}), X = []; for (const n of [['เดินสองหกสี่', 'r264a@test.x'], ['ฟังสองหกสี่', 'r264b@test.x']]) { const P = wrap(await H.client(n[0], n[1], {})); await L.setup(P); X.push(P) }
  const [A, B] = X; await sleep(9000); for (const P of X) P.u278 = await P.page.evaluate(() => window.__FFB_AUTH.currentUser.uid);
  if (H.th) { const E = H.th.engine, ow = E.onWrite; E.onWrite = ops => { const t = Date.now(); for (const o of ops) if (o.p[0] === 'presence') SV.push([t, o.p[2], o.p.length === 3 ? (o.v ? 'row' : '') : o.p[3] === 'x' || o.p[3] === 'y' ? 1 : '']); if (ow) ow(ops); }; } else console.log('ไม่มีเซิร์ฟเวอร์ไทย');
  const go = async mw => { const a = await spot(A, '[S.x,S.y]', mw), b = a && await spot(B, `[${a[0]},${a[1] + 3}]`, mw); if (!a || !b) throw new Error('ไม่มีที่เดิน'); await sleep(6000); return { a, b } };
  console.log('ที่ยืน', J(await go(0))); await world('ก', 'โลกผู้ฝึกตน', A, B);
  for (const P of X) await L.goMw(P); await sleep(12000);
  console.log('ที่ยืน', J(await go(1))); await world('ข', 'โลกปัจจุบัน', A, B);
  const hl = async P => { const r = await rules(P), c = (await chk(P)).filter(t => !ROAM.test(String(t))); return { ok: r.bad.length === 0 && r.err === 0 && c.length === 0, r: r.bad, c } };
  const ha = await hl(A), hb = await hl(B), er = X.map(P => (P.errors || []).filter(e => !/404|Failed to load|ถอดรหัสเสียงค้างไว้มากเกินไป/.test(String(e)) && !ROAM.test(String(e))));
  T('ค1 ตัวตรวจว่างทั้งสองเครื่อง ไม่มีข้อผิดพลาดในคอนโซล', ha.ok && hb.ok && er.every(e => e.length === 0), { A: ha, B: hb, er: er.map(e => e.slice(0, 3)) });
  await H.close(); process.exit(done('รอบ 264 เสียงเท้าของตัวเองและของคนอื่นตอนเดินต่อเนื่อง ผู้เล่น 2 คน 9 ข้อ') ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2) });
