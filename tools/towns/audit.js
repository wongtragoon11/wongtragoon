// รอบ 371: บอทตรวจเมือง วางเมืองจาก rimbueng.js ในเกมทดสอบ เผยแพร่ แล้วให้ขั้นที่เลือกเดินตรวจแบบผู้เล่น
// ใช้: node --no-warnings tools/towns/audit.js ขั้น [ขั้น ...]   ขั้น = ไฟล์ tools/towns/steps/ชื่อ.js ส่งออก async (X)=>{}  X มี A H K T W ev until sleep say
process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1'; process.env.IPO_DIR = '/home/claude/wongtragoon';
const path = require('path'), { mk, wrap, sleep } = require('/home/claude/wongtragoon/tools/tests-r209/r201/lib'), C = require('./rimbueng.js');
const until = async (f, ms) => { const t = Date.now(); for (; ;) { let v = false; try { v = await f() } catch (e) { } if (v) return v; if (Date.now() - t > (ms || 10000)) return false; await sleep(80) } };
(async () => {
  const H = await mk('/home/claude/wongtragoon/index.html', {}), K = H.th.maker; const RC = require('../tests-r209/r297/rec297.js'), ctx = await H.mkCtx(); await ctx.addInitScript(RC.INIT); const A = wrap(await H.client('คนลองเมือง', 't371a@test.x', { ctx }));
  const G = 'window.__MK350', E = 'window.__MR356';
  K.o.owner = await A.ev('HOOK.vc().MP.auth.currentUser.uid'); await until(() => A.ev(G + '.ok===1'), 20000); await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(G + '.me===1')); await sleep(5000); await A.play();
  await A.ev('(window.__MW.sys.act.go(),1)'); await until(async () => /^mw/.test((await A.st()).z || ''), 8000); await sleep(1500);
  const run = (t, L) => { const o = []; for (let i = 0; i < L.length; i += 20)o.push(...K.help(L.slice(i, i + 20))); o.forEach((r, i) => { if (r.w) console.log('ไม่รับ', t, L[i].k, L[i].n, r.w) }); return o };
  const m = run('m', C.maps()), mk1 = i => { const r = K.D.get(m[i].id).r; return { id: m[i].id, X: r[0], Y: r[1] } }, T = mk1(0), W = mk1(1), R = run('r', C.roads(T, W)).map(x => x.id); run('l', C.joins(T, W, R)); run('t', C.things(T, W));
  await A.ev(`(${G}.pull(),1)`); await until(() => A.ev(`${G}.D.size===${K.D.size}`), 60000); await sleep(2000);
  const PO = 'imzhrlcbpsgn'; for (const d of [...K.D.values()].sort((a, b) => PO.indexOf(a.k) - PO.indexOf(b.k))) { const r = K.on({ id: d.id, on: 1 }); if (r.w) console.log('เผยแพร่ไม่ได้', d.k, d.n, r.w) } await sleep(2500);
  console.log('ชิ้น', K.D.size, 'bad:', await A.ev(G + '.bad()'), '|', await A.ev(E + '.left()'));
  await A.ev(`(window.__MW.sys.state.ST.tx(d=>{window.__MW.sys.state.ST.why('gm');d.cash=60000}),1)`);
  const X = { A, H, K, T, W, until, sleep, ev: s => A.ev(s), tp: async (M, x, y) => { await A.ev(`(posAllow(),S.x=${M.X + x},S.y=${M.Y + y},posNote(),walk=false,mode='play',mn=null,1)`); await sleep(500) } };
  for (const s of process.argv.slice(2)) { console.log('=== ขั้น', s); try { await require(path.join(__dirname, 'steps', s + '.js'))(X) } catch (e) { console.log('ขั้นพัง', s, String(e && e.stack || e).slice(0, 900)) } }
  console.log('ERR', JSON.stringify(A.errs(/./)).slice(0, 1500)); console.log('CHK', JSON.stringify(await A.chk()).slice(0, 1500)); process.exit(0)
})().catch(e => { console.error('พัง', String(e.stack).slice(0, 1500)); process.exit(1) });
