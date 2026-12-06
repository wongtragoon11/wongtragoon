// โพรบรอบ 206 (ทดสอบเท่านั้น): เข้าเกมเป็นบัญชีที่ได้รับอนุญาต ดูสถานะโลกปัจจุบัน ตัวตรวจ ตัวตรวจตอนเริ่ม และข้อผิดพลาด
const { mk, wrap, sleep } = require('./r201/lib');
(async () => {
  const file = process.argv[2];
  const H = await mk(file, { extra: ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}" });
  const ctx = await H.mkCtx(); await ctx.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} });
  const A = wrap(await H.client('ทดสอบโลกปัจจุบัน', 'mw206@test.x', { ctx })); await sleep(4000);
  const r = await A.ev(`(()=>{const M=window.__MW;if(!M)return 'no MW';return {sys:Object.keys(M.sys),err:M.err,E:M.E,last:M.last,started:!!M.started,ticks:M.ticks,G:M.G.length,log:M.log.slice(-10),ok:M.ok(),here:M.here(),
    zone:Z.find(z=>z.id==='mw1'),reach:M.sys.world.reach(),houses:[M.sys.house.H.nH,M.sys.house.H.nT],clock:M.sys.time.clockTxt(undefined,true),news:NEWS.filter(n=>/^r20/.test(n.gd||'')).map(n=>[n.gd,n.id])}})()`);
  console.log(JSON.stringify(r, null, 1).slice(0, 4000));
  console.log('CHK', JSON.stringify(await A.chk()));
  console.log('DGH', JSON.stringify(await A.dgh()));
  console.log('ERR', JSON.stringify(A.errs()), 'WARN', A.warns.length);
  await H.close();
})().catch(e => { console.error('CRASH', e); process.exit(1) });
