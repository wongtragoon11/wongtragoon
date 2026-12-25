'use strict';
// ตัววัดรอบ 328 (ไม่อยู่ในด่าน): คนเล่นประจำเปิดหน้าใหม่แล้วเข้าเกม ชุดเสียงอยู่ในเครื่องแล้ว วัดเวลาจากกดเข้าสู่ระบบจนเดินได้ก้าวแรก และช่วงที่หน้าเกมไม่ตอบทั้งก่อนและหลังเข้าเกม
// ใช้: RICH=1 RUNS=2 node --no-warnings tools/tests-r209/r328/m_entry328.js ไฟล์เกม 4 [ไฟล์เก็บผลส่องหน่วยประมวลผล]   เลขที่สองคือหน่วงเครื่องกี่เท่า (4 = ประมาณโทรศัพท์)  RICH=1 ตัวละครขั้นสูงมีสำนักศิษย์ 25 คน และมีสำนักของคนอื่น 59 แห่ง
// การหน่วงของเบราว์เซอร์ช้าลงเฉพาะโค้ดในหน้าเกม ไม่รวมเวลาที่หน้าเกมรอเบราว์เซอร์ตอบ โทรศัพท์จริงรุ่นก่อนแก้จึงค้างนานกว่าตัวเลขนี้ได้
process.env.IPO_PRIV='1';process.env.IPO_TH='1';
const R=(process.env.IPO_DIR||__dirname+'/../../..')+'/tools/tests-r209/';
const {mk,wrap,sleep}=require(R+'r201/lib');const fs=require('fs');const {formFill}=require(R+'ffb/harness');
const UA='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
(async()=>{const file=process.argv[2],rate=+(process.argv[3]||1),prof=process.argv[4]||'',H=await mk(file,{}),N=+process.env.RUNS||1;
  const ctx=await H.mkCtx({userAgent:UA,viewport:{width:360,height:740},hasTouch:true,isMobile:true});
  await ctx.addInitScript(()=>{window.ltLog=[];window.pkLog=[];window.mvLog=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.ltLog.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']})}catch(e){}
    addEventListener('keydown',e=>{window.mvLog.push(['k',Math.round(e.timeStamp),Math.round(performance.now())])},true)});
  const C=wrap(await H.client('คนเล่นประจำ','m2@test.x',{ctx}));const p=C.page;const cdp=await ctx.newCDPSession(p);
  if(process.env.RICH){const r=await C.ev(`(()=>{const o={};S.known=Object.keys(SK).filter(k=>SK[k]&&!SK[k].sp);S.step=59;S.hp=mhp();S.qi=mqi();const zs=Z.filter(z=>!z.inn&&!z.safe&&z.r&&(z.r[2]-z.r[0])>150&&(z.r[3]-z.r[1])>150),out=[];
      for(const z of zs){for(let k=0;k<6&&out.length<60;k++){const x=Math.round(z.r[0]+60+Math.random()*(z.r[2]-z.r[0]-120)),y=Math.round(z.r[1]+60+Math.random()*(z.r[3]-z.r[1]-120));if(siteErr(x,y,2,false)==='')out.push([x,y,z.id])}}
      o.out=out;const m=out.pop();const nm=[];for(let i=0;i<25;i++)nm.push({r:i<5?'e':'d',n:'ศิษย์'+String.fromCharCode(0xE01+i)+'หนึ่ง',f:i<12?1:0});S.ps={v:1,x:m[0],y:m[1],z:m[2],lv:2,name:'สำนักวัดเวลา',npcs:nm,gm:0,t:Date.now()};mkPS();foSync();tele(m[0],m[1]+3,'ทดสอบ');mode='play';mn=null;save();return o})()`);
    H.hub.write(r.out.map((q,i)=>['sects/ux'+i,{n:'สำนักเพื่อน'+String.fromCharCode(0xE01+i%40)+String.fromCharCode(0xE01+(i*7)%40),o:'คนที่'+i,x:q[0],y:q[1],z:q[2],l:2,g:0,t:Date.now()-1e6}]),null)}
  await sleep(15000);
  for(let n=0;n<N;n++){
    await p.goto('about:blank');await sleep(800);if(rate>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate});
    if(prof&&!n){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1000});await cdp.send('Profiler.start')}
    const w0=Date.now();await p.goto('https://game.test/index.html',{waitUntil:'commit'});
    await formFill(p,C.name,C.email,'pass1234','m');await p.evaluate(()=>{window.clk=Math.round(performance.now());document.getElementById('l_in').click()});try{await p.waitForFunction(()=>!!window.__T,null,{timeout:60000,polling:50})}catch(e){console.log('สภาพ',await p.evaluate(()=>[document.getElementById('login').hidden,document.getElementById('lmsg').textContent,(document.getElementById('l_mail')||{}).value,Object.keys(localStorage).slice(0,20).join(' ')]),C.errors.slice(0,3));throw e}const tg=await p.evaluate(()=>Math.round(performance.now()));
    await C.ev(`(()=>{window.__NEWACC=false;let lx=S.x,ly=S.y;setInterval(()=>{if(S.x!==lx||S.y!==ly){lx=S.x;ly=S.y;mvLog.push(['m',Math.round(performance.now()),mode])}},16);window.pk9=[];const X=window.__SFXX189,f=X.onPack;X.onPack=function(i){const t=performance.now();const r=f.apply(this,arguments);window.pk9.push([i,Math.round(t),Math.round(performance.now()-t)]);return r};return X.blob.map(b=>b?1:0)})()`).then(r=>console.log('ชุดเสียงที่มีตอนเข้า',JSON.stringify(r)));
    const end=Date.now()+(+process.env.DUR||30000);let i=0;while(Date.now()<end){await p.keyboard.press(['ArrowRight','ArrowLeft'][i++%2]);await sleep(300)}
    const r=await p.evaluate(()=>({lt:window.ltLog,mv:window.mvLog,pk:window.pk9}));
    if(prof&&!n){const {profile}=await cdp.send('Profiler.stop');fs.writeFileSync(prof,JSON.stringify(profile))}
    const k=r.mv.filter(e=>e[0]==='k'),m=r.mv.filter(e=>e[0]==='m');
    console.log('ครั้ง',n+1,'หน่วง',rate,'กดเข้า',await p.evaluate(()=>window.clk),'เกมพร้อม',tg,'ก้าวแรก',m[0]&&m[0][1],'ค้างรวดเดียวนานสุด',Math.max(...r.lt.map(e=>e[1])),'ค้างหลังเข้าเกม(>100)',r.lt.filter(e=>e[0]>=tg-50&&e[1]>100).map(e=>(e[0]-tg)+'+'+e[1]).join(' '));
    console.log('  ก่อนเข้าเกม',r.lt.filter(e=>e[0]<tg-50&&e[1]>100).map(e=>e[0]+'+'+e[1]).join(' '),' ปุ่มช้าสุด',Math.max(...k.map(e=>e[2]-e[1])),' ชุดเสียงมาทีหลัง',JSON.stringify(r.pk));
  }
  {const cp=require('child_process'),m=cp.execSync('ps -eo rss,args').toString().split('\n').filter(l=>/chrome/.test(l)&&!/ps -eo/.test(l)).reduce((a,l)=>a+(parseInt(l)||0),0);console.log('หน่วยความจำของเบราว์เซอร์ทั้งหมด',Math.round(m/1024),'เมกะไบต์')}
  console.log('errors',C.errors.slice(0,4));await H.close();process.exit(0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
