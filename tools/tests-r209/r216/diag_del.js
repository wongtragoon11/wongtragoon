// ตัวช่วยสืบสาเหตุ (ไม่ใช่ชุดทดสอบ): เดินอัตโนมัติไปส่งของ ตรึงเวลาในเกมตามที่สั่ง แล้วจดว่าเดินถึงไหม หยุดเพราะอะไร
// ใช้: node r216/diag_del.js ไฟล์เกม ชั่วโมงในเกม นาทีในเกม
const { mk, wrap, sleep } = require('../r201/lib');
const J = JSON.stringify;
(async () => {
  const file = process.argv[2], HH = +process.argv[3], MM = +process.argv[4] || 0;
  const H = await mk(file, {});
  const G = wrap(await H.client('สืบส่งของ', 'diagdel@test.x', {}));
  const Q = c => G.ev(c);
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()"); await G.focus(); await sleep(1500);
  for (let i = 0; i < 80 && !(await Q('window.__AUDIO.KN.done')); i++)await sleep(250);
  const key = async (A, k, gap) => { await A.page.keyboard.press(k); await sleep(gap == null ? 170 : gap) };
  const st = A => A.st();
  const waitWalk = async (A, ms, log) => { const end = Date.now() + ms; await sleep(300); let n = 0; while (Date.now() < end) { if (!(await A.ev('walk'))) return true; if (log && (n++ % 20 === 0)) console.log('  ', await Q("JSON.stringify([Math.round((Date.now()-window.__T0)/1000),S.x-window.__MW.sys.world.X0,S.y-window.__MW.sys.world.Y0,window.__MW.sys.traffic.rushNow(window.__MW.sys.time.sNow()),(()=>{const p=window.__MW.sys.time.parts();return p.wd+' '+p.h+':'+p.mi})()])")); await sleep(250) } return false };
  const walkTo = async (A, name, ms, log) => {
    await A.play(); await key(A, 'm', 300); const s = await st(A); if (s.mode !== 'menu' || !Array.isArray(s.items)) return { err: 'ไม่มีเมนู M ' + J(s) };
    const i = s.items.findIndex(t => t && t.indexOf(name) >= 0); if (i < 0) return { err: 'ไม่พบ ' + name, items: s.items };
    const n = s.items.length, down = i, up = (n - i) % n;
    if (down <= up) { for (let k = 0; k < down; k++)await key(A, 'ArrowDown', 50) } else { for (let k = 0; k < up; k++)await key(A, 'ArrowUp', 50) }
    const t0 = await A.mark(); await key(A, 'Enter', 200); const fin = await waitWalk(A, ms || 180000, log); return { fin, sy: await A.says(t0) };
  };
  const VP = [311, 305];
  // ตรึงเวลาในเกม: เลื่อนนาฬิกาเซิร์ฟเวอร์จำลองไปข้างหน้าจนถึงวันพุธ ชั่วโมงและนาทีที่สั่ง
  const pin = await Q(`(()=>{const T=window.__MW.sys.time,v=HOOK.vc(),M=v.MP,o0=M.off||0;for(let d=0;d<8*3600000;d+=2500){const p=T.parts(T.gOf(Date.now()+o0+d));if(p.wd===3&&p.h===${HH}&&p.mi>=${MM}&&p.mi<${MM}+2){M.off=o0+d;const q=T.parts();return {ok:1,d,now:q.wd+' '+q.h+':'+q.mi,rush:T.rushOf(q)}}}return {ok:0}})()`);
  console.log('PIN', J(pin));
  await G.tp(VP[0], VP[1] + 5); await sleep(300); let w = await walkTo(G, 'ประตูมิติสู่โลกปัจจุบัน', 30000); await key(G, 'Enter', 450); await key(G, 'Enter', 800); await sleep(1500);
  console.log('INMW', await Q("JSON.stringify([window.__MW.inMw(),(()=>{const p=window.__MW.sys.time.parts();return p.wd+' '+p.h+':'+p.mi})(),window.__MW.sys.traffic.rushNow(window.__MW.sys.time.sNow())])"));
  w = await walkTo(G, 'ป้ายรับสมัครงาน', 200000); console.log('BOARD', w.fin, w.err || '');
  await Q("(window.__MW.sys.state.ST.set('hun',900),window.__MW.sys.state.ST.set('thi',900),window.__MW.sys.state.ST.set('ene',900),1)");
  await key(G, 'Enter', 400); await key(G, 'Enter', 500);
  const d = await Q("(()=>{const d=window.__MW.sys.job.J.del,W0=window.__MW.sys.world;return d?JSON.stringify({m:d.m,x:d.w.x-W0.X0,y:d.w.y-W0.Y0,dueS:Math.round((d.due-d.t0)/1000)}):'null'})()");
  console.log('JOB', d);
  await Q('(window.__T0=Date.now(),1)');
  const t0 = Date.now(); w = await walkTo(G, 'จุดส่งของ', 400000, 1); const sec = Math.round((Date.now() - t0) / 1000);
  const end = await Q("(()=>{const d=window.__MW.sys.job.J.del,W0=window.__MW.sys.world;return JSON.stringify({k:window.__MW.sys.job.J.k,left:d?Math.abs(d.w.x-S.x)+Math.abs(d.w.y-S.y):-1,x:S.x-W0.X0,y:S.y-W0.Y0,walk,goal:goal?goal.n:null,p:(()=>{const p=window.__MW.sys.time.parts();return p.wd+' '+p.h+':'+p.mi})()})})()");
  console.log('WALK', J({ fin: w.fin, err: w.err, sec }), end);
  console.log('SAYS', J((w.sy || []).map(t => String(t).slice(0, 110))));
  const t1 = await G.mark(); await key(G, 'Enter', 500); await sleep(2500); console.log('ENTER', J((await G.says(t1)).map(t => String(t).slice(0, 60))));
  const N = +process.argv[5] || 4; let bad = 0;
  const where = () => Q("(()=>{const W0=window.__MW.sys.world,p=window.__MW.sys.time.parts(),b=W.find(w=>w&&w.n&&w.n.indexOf('ป้ายรับสมัครงาน')>=0),d=window.__MW.sys.job.J.del;return JSON.stringify({x:S.x-W0.X0,y:S.y-W0.Y0,tile:W0.TN[W0.tileAt(S.x,S.y)],toBoard:b?Math.abs(b.x-S.x)+Math.abs(b.y-S.y):-1,toDel:d?Math.abs(d.w.x-S.x)+Math.abs(d.w.y-S.y):-1,walk,goal:goal?String(goal.n).slice(0,30):null,mode,t:p.h+':'+p.mi,rush:window.__MW.sys.traffic.rushNow(window.__MW.sys.time.sNow()),bk:[window.__MW.sys.bike.B.has,window.__MW.sys.bike.B.on,window.__MW.sys.bike.B.eng],dead:window.__MW.sys.life.L.dead|0})})()").then(JSON.parse);
  for (let r = 1; r <= N; r++) {
    let a0 = Date.now(); w = await walkTo(G, 'ป้ายรับสมัครงาน', 400000); let h = await where(); const okB = w.fin === true && h.toBoard >= 0 && h.toBoard <= 2;
    console.log('R' + r + ' BOARD', okB ? 'ok' : 'BAD', Math.round((Date.now() - a0) / 1000) + 's', J(h)); if (!okB) { bad++; console.log('   SAYS', J((w.sy || []).slice(-9).map(t => String(t).slice(0, 140))), w.err || '') }
    if (!okB) { w = await walkTo(G, 'ป้ายรับสมัครงาน', 400000); h = await where(); console.log('   RETRY', w.fin, J(h), J((w.sy || []).slice(-4).map(t => String(t).slice(0, 120)))) }
    await Q("(window.__MW.sys.job.J.nextOrd=0,window.__MW.sys.state.ST.set('hun',900),window.__MW.sys.state.ST.set('thi',900),window.__MW.sys.state.ST.set('ene',900),1)"); await key(G, 'Enter', 400); await key(G, 'Enter', 500);
    a0 = Date.now(); w = await walkTo(G, 'จุดส่งของ', 400000); h = await where(); const okD = w.fin === true && h.toDel >= 0 && h.toDel <= 2;
    console.log('R' + r + ' DELIV', okD ? 'ok' : 'BAD', Math.round((Date.now() - a0) / 1000) + 's', J(h)); if (!okD) { bad++; console.log('   SAYS', J((w.sy || []).slice(-9).map(t => String(t).slice(0, 140))), w.err || '') }
    if (!okD) { w = await walkTo(G, 'จุดส่งของ', 400000); h = await where(); console.log('   RETRY', w.fin, J(h), J((w.sy || []).slice(-4).map(t => String(t).slice(0, 120)))) }
    await key(G, 'Enter', 500); await sleep(2500);
  }
  console.log('DONE bad=' + bad);
  try { await H.close() } catch (e) { }
  process.exit(0);
})().catch(e => { console.error('ERR', e && e.stack || e); process.exit(1) });
