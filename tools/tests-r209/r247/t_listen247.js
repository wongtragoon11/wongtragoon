// รอบ 247: ผู้ทดสอบยืนฟังข้างถนนแบบผู้เล่นจริง (ทดสอบเท่านั้น) วัดระดับเสียงที่ออกลำโพงจริงทุก 0.2 วินาที และเสียงที่กำลังเล่นค้างอยู่
// ก รถของผู้เล่นอีกคนขับออกจากลานผ่านหน้าเรา แล้วขับไปไกล เสียงต้องดังขึ้นตอนใกล้ ค่อยๆ หายตอนไกล และหยุดจริงเมื่อพ้นระยะ (ไม่ค้าง)
// ข ยืนข้างถนนที่มีรถวิ่ง 60 วินาที เสียงรถวนต้องไม่ค้างนานผิดปกติ  ค ขับรถเอง ลงรถแล้วเดินห่าง เสียงเครื่องต้องเบาลงตามระยะ
// ใช้: node tools/tests-r209/r247/t_listen247.js index.html   ผลลง /tmp/listen247.json
process.env.IPO_PRIV = '1';
const fs = require('fs');
const { mk, wrap } = require('../r201/lib');
const L210 = require('../r210/lib210');
const { key, wait, pick, playMode, spy, chk, rules, sleep, setv, tx } = require('../r218/lib218');
const BOTS = require('../../bots/bots.js');
const LHOOK = "(()=>{const W=window;if(W.zzA)return;W.zzA={live:new Map(),lv:[]};const P=AudioBufferSourceNode.prototype,st=P.start;let id=0;P.start=function(){try{const me=++id,s=this;W.zzA.live.set(s,{id:me,t0:performance.now(),loop:!!s.loop,b:s.buffer});s.addEventListener('ended',()=>{W.zzA.live.delete(s)})}catch(e){}return st.apply(this,arguments)};const an=new WeakMap(),cn=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d){try{if(d&&this.context&&d===this.context.destination&&!(this instanceof AnalyserNode)){let a=an.get(this.context);if(!a){a=this.context.createAnalyser();a.fftSize=2048;cn.call(a,this.context.destination);an.set(this.context,a);W.zzA.an=a}return cn.call(this,a)}}catch(e){}return cn.apply(this,arguments)};setInterval(()=>{try{const a=W.zzA.an;if(!a)return;const d=new Float32Array(a.fftSize);a.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];W.zzA.lv.push([Date.now(),+(10*Math.log10(s/d.length+1e-12)).toFixed(1)]);if(W.zzA.lv.length>30000)W.zzA.lv.splice(0,10000)}catch(e){}},200)})()";
const LIVE = "[...window.zzA.live.values()].map(v=>{let n='?';const KB=(window.__AUDIO&&window.__AUDIO.KN&&window.__AUDIO.KN.buf)||{};for(const k in KB){if(KB[k]===v.b){n=k;break}}return [n,v.loop?1:0,Math.round((performance.now()-v.t0)/100)/10]})";
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node t_listen247.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, {}); const R = { pass: [], road: [], own: [], notes: [] };
  const mkC = async (n, m) => { const ctx = await H.mkCtx(); await ctx.addInitScript(LHOOK); const A = wrap(await H.client(n, m, { ctx })); await L210.setup(A); await sleep(800); await L210.goMw(A); await sleep(1500); await spy(A); await setv(A, 'cash', 60000); await tx(A, 'd.hun=900;d.thi=900;d.ene=900'); return A };
  const A = await mkC('ผู้ฟังข้างถนน', 'ls1@test.x'), B = await mkC('ผู้ขับผ่าน', 'ls2@test.x');
  const CR = 'window.__MW.sys.car';
  const at = (C, x, y) => C.ev(`(walk=false,goal=null,posAllow(),S.x=${x},S.y=${y},posNote(),mode='play',mn=null,window.__MW.tick(),1)`);
  const lvl = async (C, ms) => { const t = Date.now() - ms; const L = await C.ev(`window.zzA.lv.filter(x=>x[0]>=${t}).map(x=>x[1])`); const s = (L || []).slice().sort((a, b) => a - b); return { n: s.length, med: s.length ? s[Math.floor(s.length / 2)] : null, max: s.length ? s[s.length - 1] : null } };
  const RC = await A.ev('(()=>{const R=window.__MW.sys.world.RC,W=window.__MW.sys.world;return {d:R.desk,dw:R.dw,ox:W.X0,oy:W.Y0}})()');
  // ---------- ก รถของอีกคนขับผ่านหน้าเรา แล้วไปไกล ----------
  const g = BOTS.GR.mw1; const ex = [RC.ox + RC.dw[0] - 3, RC.oy + RC.dw[1] - 2]; const sp = (() => { for (let r = 0; r < 10; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { const x = ex[0] + dx, y = ex[1] + dy; const i = (y - g.y0) * g.W + (x - g.x0); if (g.walk[i] && !g.road[i]) return [x, y] } return ex })();
  await at(A, sp[0], sp[1]); await sleep(1500);
  await at(B, RC.ox + RC.d[0], RC.oy + RC.d[1]); await sleep(500); await playMode(B); await key(B, 'Enter', 700); await pick(B, /^รถเก๋งเล็ก/); await sleep(300); await pick(B, /^เช่า 1 วัน/); await sleep(1200); await playMode(B);
  const dc = await B.ev(`${CR}.doorCell()`); await at(B, dc[0], dc[1]); await sleep(400); await key(B, 'Enter', 1500); if (!(await B.ev(`${CR}.C.eng`))) await key(B, '3', 1200);
  const far = BOTS.far(g, sp[0], sp[1], 160, 220, true); const dest = far ? far[far.length - 1] : [sp[0] + 150, sp[1]];
  const ag = await B.ev(`${CR}.autoGo(${JSON.stringify({ x: dest[0], y: dest[1], n: 'ปลายถนน' })})`); R.notes.push({ autoGo: !!ag, sp, dest });
  const t0 = Date.now(); let maxD = 0, minD = 1e9;
  while (Date.now() - t0 < 100000) { await sleep(1000); const c = await B.ev(`({x:${CR}.C.x,y:${CR}.C.y,v:${CR}.C.v,auto:!!${CR}.C.auto})`); const d = Math.round(Math.hypot(c.x - sp[0], c.y - sp[1])); maxD = Math.max(maxD, d); minD = Math.min(minD, d);
    const live = (await A.ev(LIVE)) || [], lv = await lvl(A, 1000); R.pass.push({ s: Math.round((Date.now() - t0) / 1000), d, v: +(+c.v || 0).toFixed(1), db: lv.med, lp: live.filter(x => x[1]).map(x => x[0] + ':' + x[2]).slice(0, 8) }); if (!c.auto && Date.now() - t0 > 20000 && d > 150) break }
  await sleep(8000); { const live = (await A.ev(LIVE)) || [], lv = await lvl(A, 3000); R.pass.push({ s: 'หลังรถไปไกล 8 วินาที', d: maxD, db: lv.med, lp: live.filter(x => x[1]).map(x => x[0] + ':' + x[2]) }) }
  // ---------- ข ยืนข้างถนนที่มีรถวิ่ง 60 วินาที ----------
  const s2 = BOTS.far(g, 12300, 40326, 10, 30); const p2 = s2 ? s2[s2.length - 1] : [12300, 40326]; await at(A, p2[0], p2[1]);
  const seen = {}; for (let i = 0; i < 30; i++) { await sleep(2000); const live = (await A.ev(LIVE)) || []; live.filter(x => x[1]).forEach(x => { seen[x[0]] = Math.max(seen[x[0]] || 0, x[2]) }); const lv = await lvl(A, 2000); R.road.push({ s: i * 2, db: lv.med, n: live.length, loops: live.filter(x => x[1]).length }) }
  R.loopMax = seen;
  // ---------- ค ขับรถเองแล้วลงรถทิ้งเครื่องไว้ เดินห่าง ----------
  await B.ev(`(${CR}.C.auto=0,1)`).catch(() => {}); const bc = await B.ev(`({x:${CR}.C.x,y:${CR}.C.y,eng:!!${CR}.C.eng,on:!!${CR}.C.on})`); R.notes.push({ bCar: bc });
  if (bc.on) { await sleep(500); const v = await B.ev(`${CR}.C.v`); if (v > .5) await B.page.keyboard.down('ArrowDown'), await sleep(3000), await B.page.keyboard.up('ArrowDown'); await key(B, 'Escape', 1500) }
  for (const st of [0, 5, 15, 30, 60]) { const p = st ? BOTS.far(g, bc.x, bc.y, st, st + 3) : null; const q = p ? p[p.length - 1] : null; if (st && !q) continue; if (q) await at(B, q[0], q[1]); await sleep(2500); const live = (await B.ev(LIVE)) || [], lv = await lvl(B, 2000); R.own.push({ away: st, db: lv.med, eng: await B.ev(`!!${CR}.C.eng`), lp: live.filter(x => x[1]).map(x => x[0] + ':' + x[2]).slice(0, 8) }) }
  R.err = { A: A.errors.slice(0, 5), B: B.errors.slice(0, 5) }; R.chk = { A: await chk(A), B: await chk(B) };
  fs.writeFileSync('/tmp/listen247.json', JSON.stringify(R)); console.log('เสร็จ ระยะใกล้สุด', minD, 'ไกลสุด', maxD, 'ข้อผิดพลาด', R.err.A.length + R.err.B.length, 'CHK', R.chk.A.length + R.chk.B.length);
  await H.close(); process.exit(0);
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exit(1) });
