// รอบ 223: เปิดเกมเช็กเร็ว ระบบรถเช่าตั้งได้ กฎผ่าน ข้อทดสอบตัวเองว่าง
const { boot, rules, chk, sleep } = require('../r218/lib218');
(async () => {
  const { H, X } = await boot(process.argv[2], [['ทดลองรถเช่า', 's223@test.x']]); const A = X[0];
  await sleep(3000);
  const r = await A.ev(`(()=>{const C=window.__MW.sys.car,W0=window.__MW.sys.world;return {has:!!C,self:C?C.selfT():['ไม่มีระบบ'],fail:C?C.fail:1,carN:window.__MW.G.filter(r=>r.sys==='car').length,
    tiles:[W0.tileL(470,310),W0.tileL(484,320),W0.tileL(519,320),W0.tileL(519,321),W0.tileL(470,307)],carL:[W0.carL(472,338),W0.carL(470,307),W0.carL(470,288),W0.carL(470,300),W0.carL(470,297),W0.carL(380,320)],
    reach:(()=>{const r=W0.reach();return {no:r.no,pocket:r.pocket}})(),cab:typeof HOOK.cabin,cst:HOOK.cabinState?HOOK.cabinState():null,lot:window.__MW.sys.econ.lotSign().slice(0,90),
    pts:W0.PT.filter(w=>/ร้านเช่ารถ/.test(w.n)).map(w=>w.n),err:window.__MW.err,E:JSON.stringify(window.__MW.E).slice(0,600)}})()`);
  console.log(JSON.stringify(r));
  console.log('self',JSON.stringify(await A.ev(`window.__MW.sys.car.selfT()`)),'news',JSON.stringify(await A.ev(`({gd:NEWS.slice(-8).map(n=>[n.gd,n.id]),nw:window.__MW.sys.car.C.nw,gT:window.__MW.sys.car.C.gT,st:window.__MW.started,max:Math.max(...NEWS.map(n=>n.id))})`)));
  console.log('rules', JSON.stringify(await rules(A)));
  console.log('chk', JSON.stringify((await chk(A)).slice(0, 12)));
  await H.close(); process.exit(0);
})().catch(e => { console.error('ERR', e); process.exit(1) });
