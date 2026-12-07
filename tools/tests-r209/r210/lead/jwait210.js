// วัดเวลารอที่ปากซอยและประตูหมู่บ้านนานสุดช่วงเร่งด่วน (ใช้ dry ของระบบจราจร ไม่แตะถนนจริง)
const path='/home/claude/wongtragoon/tools/tests-r209/';
const { mk, wrap, sleep } = require(path+'r201/lib');
(async()=>{
  const H=await mk(process.argv[2],{});
  const G=wrap(await H.client('วัดรอปากซอย','jw210@test.x',{}));
  await G.ev("(()=>{window.__NEWACC=false;try{if(mode==='menu'&&mn&&mn.rj==='world'){mode='play';mn=null}}catch(e){}return 1})()");await G.focus();
  for(let i=0;i<80&&!(await G.ev('window.__AUDIO.KN.done'));i++)await sleep(250);
  const win=[['จ 07:00-09:30',Date.UTC(2026,11,7,0,0),150],['จ 16:30-19:30',Date.UTC(2026,11,6,9,30),180],['ส 10:00-12:00',Date.UTC(2026,11,12,3,0),120],['จ 02:00-03:00',Date.UTC(2026,11,6,19,0),60]];
  for(const [nm,t0,mins] of win){
    const r=await G.ev(`(()=>{const T=window.__MW.sys.traffic;let mx=0,ov=0,bad=0,ms=0,n=0,nm=0,at='';for(let k=1;k<=${mins};k++){const t=${t0}+k*60000;const o=T.dry(t,240);ms+=o.ms;ov+=o.overlap;bad+=o.bad;n=Math.max(n,o.n);nm=Math.max(nm,o.nMap);if(o.maxWait>mx){mx=o.maxWait;at=new Date(t+7*3600e3).toISOString().slice(11,16)}}return {mx,at,ov,bad,nMax:n,nMapMax:nm,msAvg:Math.round(ms/${mins})}})()`);
    console.log(nm,JSON.stringify(r));
  }
  await H.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
