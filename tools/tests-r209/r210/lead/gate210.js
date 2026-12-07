// ดูคอขวดประตูหมู่บ้านช่วงเช้า (ไฟล์ดีบักเท่านั้น)
const path='/home/claude/wongtragoon/tools/tests-r209/';
const { mk, wrap, sleep } = require(path+'r201/lib');
(async()=>{
  const H=await mk(process.argv[2],{});
  const G=wrap(await H.client('คอขวดประตู','gate210@test.x',{}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");await G.focus();
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  const t0=+process.argv[3]||Date.UTC(2026,11,7,0,0),sec=+process.argv[4]||9000;
  const r=await G.ev(`(()=>{const T=window.__MW.sys.traffic,D=T._d,RG=window.__MW.sys.city.RG;const st=D.mkS();st.live=1;const t0=${t0};st.simT=t0;st.lastK=Math.floor(t0/1000);const dt=.25,n=Math.round(${sec}/dt);const rows=[];let outG=0,inT=0;const seen=new Set();
   for(let i=0;i<n;i++){const before=new Map(st.V.map(u=>[u.id,u.ln]));D.step(st,dt,[]);D.index(st);
    st.V.forEach(u=>{const b=before.get(u.id);if(b==='vS'&&u.ln==='mE0')outG++;if(b==='mE0'&&u.ln==='vN')inT++});
    if(i%240===0){const by=st.by;const q=ln=>(by[ln]||[]).filter(u=>u.v<.3).length,c=ln=>(by[ln]||[]).length;
     const near=(by.mE0||[]).filter(u=>u.s>420&&u.s<470);const g=(by.vS||[]).filter(u=>(u.plan[u.pi]||{}).at==='gate'&&u.j);
     const sig=x=>{const L=RG.lane[x];return L};
     let soiW=0;st.V.forEach(u=>{if(u.why==='junc'&&u.stopT)soiW=Math.max(soiW,(st.simT-u.stopT)/1000)});
     rows.push([new Date(st.simT+7*3600e3).toISOString().slice(11,16),'vS',c('vS'),q('vS'),'vN',c('vN'),q('vN'),'mE0',c('mE0'),q('mE0'),'mE1',c('mE1'),q('mE1'),'ใกล้ประตูหยุด',near.filter(u=>u.v<.3).length+'/'+near.length,'ประตู',g.map(u=>u.j+':'+Math.round((st.simT-(u.jT2||u.jT))/1000)).join(' '),'ออก',outG,'เข้า',inT,'รอนานสุด',Math.round(soiW),'รวม',st.V.length].join(' '));outG=0;inT=0}}
   return rows})()`);
  r.forEach(x=>console.log(x));
  await H.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
