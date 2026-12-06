// รอบ 206 (ทดสอบเท่านั้น): วัดต้นทุนเวลาของโลกปัจจุบัน ตัวตรวจ CHK ของโลกปัจจุบัน ลูปเกม 0.25 วินาที ตัวซ่อม และ CHK ทั้งเกม ทั้งตอนอยู่หมู่บ้านและตอนอยู่ในโลกปัจจุบัน
// ใช้: node r206/cost206.js ไฟล์เกม
const { mk, wrap, sleep } = require('../r201/lib');
const DEVX = ";try{if(localStorage.getItem('__t_dev')==='1'){GMV.acct=()=>true;DA.t=0}}catch(e){}";
(async () => {
  const file = process.argv[2]; if (!file) { console.error('ใช้: node r206/cost206.js ไฟล์เกม'); process.exit(2) }
  const H = await mk(file, { extra: DEVX });
  const ctx = await H.mkCtx(); await ctx.addInitScript(() => { try { localStorage.setItem('__t_dev', '1') } catch (e) {} });
  const A = wrap(await H.client('ทดสอบต้นทุน', 'mw206cost@test.x', { ctx }));
  await A.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");
  await sleep(4000);
  const M = where => A.ev(`(()=>{const M=window.__MW,N=200,t=performance.now.bind(performance);
    let a=t();for(let i=0;i<N;i++)M.chk();const chk=(t()-a)/N;
    a=t();for(let i=0;i<N;i++){M.busy=0;M.tick()}const tick=(t()-a)/N;
    a=t();for(let i=0;i<N;i++)M.run('fix');const fx=(t()-a)/N;
    a=t();for(let i=0;i<10;i++)CHK.forEach(f=>{try{f()}catch(e){}});const all=(t()-a)/10;
    return {where:${JSON.stringify(where)},zone:(zoneAt(S.x,S.y)||{}).id,chk:+chk.toFixed(3),tick:+tick.toFixed(3),fix:+fx.toFixed(3),allCHK:+all.toFixed(1),rules:M.G.length}})()`);
  const r1 = await M('หมู่บ้าน');
  await A.ev("(tele(12300,40326,'ทดสอบ'),S.f=0,mode='play',mn=null,walk=false,1)"); await sleep(2500);
  const r2 = await M('โลกปัจจุบัน 2.5 วินาทีหลังมาถึง (ยังถอดรหัสเสียงของเขตอยู่)');
  await sleep(10000);
  const r3 = await M('โลกปัจจุบัน 12.5 วินาทีหลังมาถึง');
  [r1, r2, r3].forEach(r => console.log(JSON.stringify(r)));
  console.log('CHK', JSON.stringify(await A.chk()), 'ERR', JSON.stringify(A.errs()));
  await H.close();
})().catch(e => { console.error('CRASH', e); process.exit(1) });
