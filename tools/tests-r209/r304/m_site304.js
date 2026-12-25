// รอบ 322 (B322-14) ตัววัด ไม่อยู่ในด่าน: ที่ตั้งสำนักทดสอบของ t_pw304.js แบบเดิม ไปทับจุดสำคัญของแผนที่บ่อยแค่ไหน และทำให้เห็นอาการเดิม   ใช้: node --no-warnings tools/tests-r209/r304/m_site304.js index.html
process.env.IPO_PRIV = '1'; const LIB = require('../r201/lib'), { mk, wrap, sleep } = LIB;
(async () => {
  const H = await mk(process.argv[2] || 'index.html', {}), A = wrap(await H.client('วัดที่ตั้ง304', 'm304@test.x', {})); await sleep(12000);
  const r = await A.ev(`(()=>{const old=(X,Y,z)=>[[-60,-60],[60,60],[60,-60],[-60,60],[0,90],[90,0],[0,-90],[-90,0]].map(d=>[X+d[0],Y+d[1]]).find(p=>[[0,0],[-6,-6],[6,6],[6,-6],[-6,6],[0,12],[0,-12]].every(d=>{const q=zoneAt(p[0]+d[0],p[1]+d[1]);return q&&q.id===z.id}))||[X,Y+60];
    const T=W.find(w=>/^ต้นพุทราใหญ่กลางทุ่งกระต่ายตะวันออก/.test(String(w.n))),z=zoneAt(T.x,T.y),why={};let n=0,bad=0;for(let x=z.r[0];x<=z.r[2];x+=7)for(let y=z.r[1];y<=z.r[3];y+=7){const q=zoneAt(x,y);if(!q||q.id!==z.id)continue;n++;const a=old(x,y,z),e=siteErr(a[0],a[1],1,false);if(e){bad++;const k=e.replace(/\\(.*\\)/,m=>m.slice(0,30));why[k]=(why[k]||0)+1}}
    return {me:[S.x,S.y,(zoneAt(S.x,S.y)||{}).id],tree:[T.x,T.y,T.z],zone:z.id,r:z.r,n,bad,why:Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,8)}})()`);
  console.log(JSON.stringify(r, null, 1)); await H.close(); process.exit(0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
