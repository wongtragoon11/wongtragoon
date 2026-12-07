// หาที่มาของรถซ้อนกันในช่องเดียวกัน (ไฟล์ดีบักเท่านั้น) ใช้: node ovl210.js <ไฟล์ดีบัก>
const path='/home/claude/wongtragoon/tools/tests-r209/';
const { mk, wrap, sleep } = require(path+'r201/lib');
(async()=>{
  const H=await mk(process.argv[2],{});
  const G=wrap(await H.client('หารถซ้อน','ovl210@test.x',{}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");await G.focus();
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  const W=[['จ เช้า 07:00',Date.UTC(2026,11,7,0,0),9000],['จ เย็น 16:30',Date.UTC(2026,11,7,9,30),10800],['ส 10:00',Date.UTC(2026,11,12,3,0),7200]];
  for(const lv of [1,0])for(const dt of [0.125])for(const [nm,t0,sec] of W){
  const r=await G.ev(`(()=>{const T=window.__MW.sys.traffic,D=T._d;const st=D.mkS();st.live=${lv};const t0=${t0};st.simT=t0;st.lastK=Math.floor(t0/1000);const n=Math.round(${sec}/${dt});const out=[];let cnt=0;const cat={};let mxJ=0,mxJat='';const t1=performance.now();
   const pre={};const one=u=>({ln:u.ln,s:+u.s.toFixed(2),v:+u.v.toFixed(2),j:u.j,why:u.why,at:(u.plan[u.pi]||{}).at,t:u.t});
   let prev={};
   for(let i=0;i<n;i++){const cur={};D.step(st,${dt},[]);D.index(st);st.V.forEach(u=>{cur[u.id]=u.ln;if(u.stopT&&u.why==='junc'){const w=(st.simT-u.stopT)/1000;if(w>mxJ){mxJ=w;mxJat=new Date(st.simT+7*3600e3).toISOString().slice(11,19)+' '+u.ln}}});
    for(const k of Object.keys(st.by)){const A=st.by[k];for(let j=1;j<A.length;j++){const g=A[j-1].s-A[j-1].P.len-A[j].s;if(g<-.5){const a=A[j-1],b=A[j];const key=k+' หน้ามาจาก '+(prev[a.id]||'ใหม่')+' หลังมาจาก '+(prev[b.id]||'ใหม่');cat[key]=(cat[key]||0)+1;if(!cat[key+'#'] ){cat[key+'#']=1;cnt++;out.push({tm:new Date(st.simT+7*3600e3).toISOString().slice(11,19),ln:k,g:+g.toFixed(2),a:[a.id,one(a)],b:[b.id,one(b)]})}}}}
    prev=cur}
   const c2={};Object.keys(cat).filter(k=>!k.endsWith('#')).forEach(k=>c2[k]=cat[k]);
   return {c2,out:out.slice(0,6),mxJ:Math.round(mxJ),mxJat,ms:Math.round(performance.now()-t1)}})()`);
  console.log("live",lv,"dt",dt,nm,'นับซ้อน',JSON.stringify(r.c2),'รอปากซอยนานสุด',r.mxJ,r.mxJat,'ms',r.ms);r.out.forEach(o=>console.log('  ',JSON.stringify(o)));
  }
  await H.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
