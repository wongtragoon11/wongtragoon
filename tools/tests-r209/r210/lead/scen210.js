// ฉากทดลองของหัวหน้าวิศวกร: เร่งด่วน ทางม้าลาย ลงถนน ประตูหมู่บ้าน ปุ่ม T ในหมู่บ้าน
const path='/home/claude/wongtragoon/tools/tests-r209/';
const { mk, wrap, sleep } = require(path+'r201/lib');
(async()=>{
  const H=await mk(process.argv[2],{});
  const G=wrap(await H.client('ฉากจราจรสองหนึ่งศูนย์','s210@test.x',{}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");await G.focus();
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  // เลื่อนเวลาเซิร์ฟเวอร์ไปวันจันทร์ 17:40 เวลาไทย
  await G.ev(`(()=>{const M=HOOK.vc().MP;const want=Date.UTC(2026,11,7,10,40);M.off=(M.off||0)+(want-HOOK.vc().srvNow());return 1})()`);
  await G.ev("(window.__MW.sys.act.go(),1)");await sleep(1500);
  const tp=async(l,t)=>G.ev(`(()=>{posAllow();S.x=12000+${l};S.y=40000+${t};S.f=0;posNote();return 1})()`);
  const st=async()=>G.ev(`(()=>{const M=window.__MW,T=M.sys.traffic,A=M.sys.audio;const by={};T.V.forEach(u=>{by[u.ln]=(by[u.ln]||0)+1});return {n:T.n(),nMap:T.nMap(),stop:T.V.filter(u=>u.v<.3).length,why:T.V.filter(u=>u.v<.3).map(u=>u.why).join(','),by,TF:[T.TF.yieldN,T.TF.hornN,T.TF.skidN,T.TF.emergN,T.TF.warnN,T.TF.lcN,T.TF.outN,T.TF.inN,T.TF.parkN,T.TF.msMax.toFixed(2),T.TF.warmMax.toFixed(1)].join(' '),VV:[A.VV.on,A.VV.pass,A.VV.idle,A.VV.moto,A.VV.ev,A.VV.evMiss,A.VV.err,A.VV.miss].join(' '),err:M.err,last:M.last}})()`);
  await tp(300,307);await sleep(6000);console.log('rush sidewalk',JSON.stringify(await st()));
  let t0=await G.mark();await G.page.keyboard.press('t');await sleep(800);console.log('T',JSON.stringify(await G.says(t0)));
  // ก้าวลงทางม้าลายฝั่งขาไปตะวันตก ยืน 12 วินาที ตรวจว่าไม่มีรถผ่านเส้นหยุดในฝั่งนี้
  t0=await G.mark();await tp(300,304);let pass=0,minGap=99;for(let i=0;i<24;i++){await sleep(500);const r=await G.ev(`(()=>{const T=window.__MW.sys.traffic;let p=0,g=99;T.V.forEach(u=>{if(u.ln==='mW0'||u.ln==='mW1'){const fx=750-u.s;if(fx<303&&fx>296)p++;if(u.ln==='mW0'){const d=fx-300;if(d>0&&d<g)g=d}}});return[p,g]})()`);pass+=r[0];minGap=Math.min(minGap,r[1])}
  console.log('on zebra: front inside zebra columns count',pass,'min front distance to me (mW0)',minGap.toFixed(2),JSON.stringify(await st()),JSON.stringify(await G.says(t0)));
  // ลงถนนนอกทางม้าลาย ช่องซ้ายขาไปตะวันตก x 220
  await tp(220,306);await sleep(300);t0=await G.mark();await G.page.keyboard.press('ArrowUp');await sleep(200);console.log('after step',JSON.stringify(await G.ev("[S.x-12000,S.y-40000]")));let minG=99;for(let i=0;i<24;i++){await sleep(500);const g=await G.ev(`(()=>{const T=window.__MW.sys.traffic,px=S.x-12000;let g=99;T.V.forEach(u=>{if(u.ln==='mW0'){const fx=750-u.s;const d=fx-px;if(d>-u.P.len&&d<g)g=d}});return g})()`);minG=Math.min(minG,g)}
  console.log('jaywalk min front distance',minG.toFixed(2),JSON.stringify(await st()),JSON.stringify(await G.says(t0)));
  // ประตูหมู่บ้าน: ยืนบนทางรถเข้าออก บังคับรถออกจากบ้าน
  await tp(301,287);const k=await G.ev(`(()=>{const T=window.__MW.sys.traffic;const h=T.HOMES.find(h=>h.soi===4&&h.side==='e');const u=T.out(h.k);return u?u.id:''})()`);
  let mx=0;for(let i=0;i<40;i++){await sleep(500);const r=await G.ev(`(()=>{const T=window.__MW.sys.traffic;const u=T.V.find(u=>u.id==='${k}');return u?[u.ln,+u.s.toFixed(1),+u.v.toFixed(1),u.j,u.why]:null})()`);if(i%8===0)console.log('out car',JSON.stringify(r));if(r&&r[0]==='vS')mx=Math.max(mx,r[1])}
  console.log('max s on vS while I stand on driveway',mx,'(stop line 1 = 253.5)');
  await tp(301,284);await sleep(400);await tp(310,282);for(let i=0;i<30;i++){await sleep(500);const r=await G.ev(`(()=>{const T=window.__MW.sys.traffic;const u=T.V.find(u=>u.id==='${k}');return u?[u.ln,+u.s.toFixed(1),+u.v.toFixed(1),u.j]:null})()`);if(i%6===0)console.log('after I leave',JSON.stringify(r));if(r&&r[0]==='mE0'){console.log('car entered main road',JSON.stringify(r));break}}
  // ปุ่ม T ในหมู่บ้าน
  await tp(298,200);t0=await G.mark();await G.page.keyboard.press('t');await sleep(800);console.log('T village',JSON.stringify(await G.says(t0)));
  await tp(150,450);t0=await G.mark();await G.page.keyboard.press('t');await sleep(800);console.log('T park',JSON.stringify(await G.says(t0)));
  const r=await G.ev(`(()=>{const M=window.__MW;const chk=[];CHK.forEach(f=>{try{(f()||[]).forEach(x=>chk.push(x))}catch(e){chk.push('CHK พัง '+e.message)}});return {bad:M.run('all').map(r=>r.id),chk:chk.filter(x=>/โลกปัจจุบัน/.test(x)),err:M.err,E:M.E,last:M.last,tellBad:M.tellBad}})()`);
  console.log(JSON.stringify(r));console.log('ERRORS',JSON.stringify(G.errors.slice(0,10)));
  await H.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
