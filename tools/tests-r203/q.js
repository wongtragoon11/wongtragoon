// เปิดเกมหนึ่งเครื่องแล้วรันคำสั่ง (ทดสอบเท่านั้น) ใช้: node q.js ไฟล์ "โค้ด" [dev]
const { Harness } = require('./ffb/harness');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dev = process.argv[4] === 'dev';
  const H = new Harness({ file: process.argv[2], extra: ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}" }); await H.start();
  const ctx = await H.mkCtx(); if (dev) await ctx.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} });
  const t0 = Date.now(); const A = await H.client('ทดสอบคิว', 'q@test.x', { ctx }); console.log('boot ms', Date.now() - t0);
  await sleep(2500);
  for (const c of (process.argv[3] || '1').split(';;')) console.log(JSON.stringify(await A.ev(c)));
  console.log('CHK', JSON.stringify(await A.ev('CHK.map(f=>{try{return f()}catch(e){return ["ERR "+e.message]}}).flat()')));
  console.log('ERR', JSON.stringify(A.errors.filter(e => !/404/.test(e)).slice(0, 8)), 'WARN', A.warns.length, JSON.stringify(A.warns.slice(0, 3)));
  await H.close();
})().catch(e => { console.error('CRASH', e); process.exit(1) });
