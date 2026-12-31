process.env.IPO_PRIV = '1'; process.env.IPO_TH = '1';
const { mk, wrap, sleep } = require('../r201/lib');
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await f(); if (v) return v; } catch (e) { } await sleep(200); } return null; };
const HUNT = `(()=>{S.known.includes('qiblast')||S.known.push('qiblast');if(S.step<59)xpg('gm',()=>{S.step=59;S.exp=1e9});S.hp=mhp();
 const zs=Z.filter(z=>!z.safe&&MS.filter(m=>m.z===z.id&&!m.dead&&MD[m.k]&&MD[m.k].xp>0&&!isBossK(m.k)).length>25&&!z.mw).slice(0,40);const cnt=z=>MS.filter(m=>m.z===z.id).length;zs.sort((a,b)=>cnt(b)-cnt(a));let z=zs.find(q=>q.id==='f')||zs[0];const m=MS.find(m=>m.z===z.id&&!m.dead);tele(m.x,m.y,'ทดสอบ');mode='play';mn=null;const zz=zoneAt(S.x,S.y);
 S.ps={v:1,x:Math.max(0,S.x-60),y:Math.max(0,S.y-60),z:zz.id,lv:1,name:'สำนักทดสอบล่า',npcs:[{r:'e',n:'อาวุโสล่า',f:1},{r:'d',n:'ศิษย์ล่าหนึ่ง',f:1},{r:'d',n:'ศิษย์ล่าสอง',f:1},{r:'d',n:'ศิษย์ล่าสาม',f:1}],gm:0,t:Date.now()};mkPS();foSync();return [zz.id,cnt(zz),z.id]})()`;
const GO = `(()=>{foSync();const F=window.__FOCMD.FO();const L=[];F.forEach(o=>{const n=S.ps.npcs.find(q=>q.n===o.fn);if(n&&(!o.cmd||o.cmd.m!=='hunt')){n.cmd={m:'hunt'};o.cmd={m:'hunt'}}L.push([o.fn,o.z,o.cmd&&o.cmd.m,o.kc||0])});return L})()`;
(async () => {
  const H = await mk(process.argv[2], {}), th = H.th, D = th.dice; clearInterval(D.iv); const mail = 'g367@test.x';
  const A = wrap(await H.client('หนึ่งสามหก', mail, {})); await sleep(3000); await A.play(); const u = await A.page.evaluate(() => window.__FFB_AUTH.currentUser.uid);
  console.log('เตรียม', JSON.stringify(await A.ev(HUNT))); await sleep(1500); console.log('สั่งล่า', JSON.stringify(await A.ev(GO))); D.tick();
  const led = () => { for (let i = 0; i < 20; i++) th.realm.tick(); let n = 0; for (const r of th.realm.db.prepare("SELECT w,c FROM led WHERE uid=?").all(u)) if (/^kill,/.test(r.w)) n += r.c; const s = th.realm.get(u); if (s) for (const w of Object.keys(s.agg || {})) if (/^kill,/.test(w)) n += s.agg[w].c; return n; };
  const kSum = () => Object.values(D.acct(u).k).reduce((a, b) => a + b, 0), KC = "(window.__K367||(window.__K367={n:0},KILLH.push(()=>{window.__K367.n++}),window.__K367)).n", st = C => C.ev("(()=>{const r=window.__CSYNC&&window.__CSYNC.rd?window.__CSYNC.rd():{};return {halt:window.__HALTED?window.__HALTED.why:'',lock:window.__SAVE_LOCK?1:0,dup:window.__DUP?1:0,perm:r.perm,con:r.con,n:r.n,permE:r.permE,sv:S.sv|0,hidden:document.hidden}})()");
  await A.ev(KC); const row = async (t, C) => console.log(t, 'เกมล้ม', await C.ev(KC), 'เซิร์ฟเวอร์สุ่มให้', D.cnt.kill, 'สมุดเห็น', led(), 'ค้าง', kSum(), JSON.stringify(await st(C)));
  if (process.argv[3] === 'kick') {
    await sleep(40000); await row('ก่อนเปิดเครื่องที่สอง', A); const B = wrap(await H.client('หนึ่งสามหก', mail, {})); await until(() => A.ev("window.__HALTED?1:0"), 90000); await row('เครื่องแรกถูกสั่งหยุด', A);
    for (let i = 1; i <= 4; i++) { await sleep(30000); await row('หลังหยุด ' + i * 30 + ' วินาที', A); } console.log('เครื่องที่สอง', JSON.stringify(await st(B)));
  } else {
    await sleep(30000); await row('ปกติ', A); let ok = 0; for (let i = 0; i < 60 && !ok; i++) { for (const c of th.S.conns) if (c.auth && c.auth.uid === u) c.authExp = 1; await A.ev("(save(),window.__CLOUD_FLUSH(true),1)"); await sleep(700); ok = (await st(A)).perm; } await row('บัตรผ่านหมดอายุตอนส่งเซฟ ครั้งที่ปฏิเสธ ' + th.denials.filter(d => /^saves/.test(d.at)).length, A);
    const M = +process.argv[4] || 7; for (let i = 1; i <= M; i++) { await sleep(60000); await row('ผ่านไป ' + i + ' นาที', A); }
  }
  console.log('ปฏิเสธ', JSON.stringify(th.denials.slice(-6))); await H.close(); process.exit(0);
})().catch(e => { console.error('ล้ม', e); process.exit(1); });
