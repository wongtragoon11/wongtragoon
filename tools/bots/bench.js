#!/usr/bin/env node
'use strict';
// วัดแรงของเซิร์ฟเวอร์ก่อนและหลังแก้ ด้วยบอทชุดเดียวกัน ในเครื่องทดสอบ (รอบ 276) ไม่ถูกโหลดโดยตัวเกม ไม่แตะเครื่องจริง
// เซิร์ฟเวอร์ตัวจริง ลงดิสก์จริง กฎจริง ปักไว้แกนเดียว เปิดทางเข้าบอทด้วยไฟล์คำสั่งแบบเดียวกับเครื่องจริง แล้วส่งบอทจากอีกแกน (ต้องมี 2 แกนขึ้นไป และมีคำสั่ง taskset)
// ใช้: node --no-warnings tools/bots/bench.js จำนวนบอท ชุดสะสมคั่นด้วยจุลภาค วินาทีระหว่างชุด นาทีที่เปิด วินาทีก่อนชุดแรก พอร์ต
// ตัวอย่างที่ใช้ในรอบ 276: node --no-warnings tools/bots/bench.js 400 400 60 2.5 72 18301
// เทียบกับรุ่นอื่น: คัดลอกโฟลเดอร์ server ของรุ่นนั้นกับ firebase.rules ไว้ในโฟลเดอร์หนึ่ง แล้วตั้ง SRVDIR=ที่อยู่ของโฟลเดอร์ server นั้น
// ข้อห้าม: ตัวเลขนี้ใช้เทียบก่อนกับหลังเท่านั้น ห้ามใช้บอกว่าเครื่องจริงรับได้กี่คน เครื่องทดสอบเร็วกว่าเครื่องจริงหลายเท่า ความจุต้องวัดบนเครื่องจริงด้วยงานบอททดสอบภาระ
const cp=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),R=path.join(__dirname,'..','..')+path.sep;
const N=+process.argv[2]||20,ST=process.argv[3]||String(N),STEP=+process.argv[4]||30,MIN=+process.argv[5]||2,WAIT=+process.argv[6]||75,PORT=+process.argv[7]||18276,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const {SqlStore}=require(R+'server/src/store.js'),{ownerUid}=require(R+'server/deploy/fb-announce.js');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'crowd-')),own=ownerUid(R+'firebase.rules');
 { const s=new SqlStore(path.join(dir,'game.db')),v={};for(let i=0;i<4970;i++)v['-G'+String(i).padStart(18,'0')]={it:{jade:1+i%9},f:'ผู้พัฒนา',by:own,msg:'ของขวัญทดสอบ '+i,t:Date.now()-864e5*(1+i%300)};v['-Gzold']={an:1,msg:'ประกาศเก่าเรื่องบอททดสอบ',f:'ผู้พัฒนา',by:own,t:Date.now()-60000};s.apply([{p:['giftall'],v}]);s.close(); }
 const sv=cp.spawn('taskset',['-c','0',process.execPath,'--no-warnings',(process.env.SRVDIR||R+'server')+'/src/server.js'],{env:Object.assign({},process.env,{TH_PORT:String(PORT),TH_DATA_DIR:dir,TH_TEST_AUTH:'1',TH_MAX_PER_IP:'1000'}),stdio:['ignore','pipe','inherit']});sv.stdout.on('data',d=>process.stdout.write('[เซิร์ฟเวอร์] '+d));
 const get=async()=>{try{return await(await fetch('http://127.0.0.1:'+PORT+'/status')).json()}catch(e){return null}};for(let i=0;i<50&&!(await get());i++)await sleep(100);
 const F=path.join(dir,'inbox','crowd-local.json');fs.writeFileSync(F+'.t',JSON.stringify({id:'local-1',at:Date.now(),op:'open',n:N,min:MIN,wait:WAIT,say:'กำลังทดสอบเซิร์ฟเวอร์ด้วยบอททดสอบ',end:'ทดสอบเสร็จแล้ว บอททดสอบออกหมดแล้ว',every:600}));fs.renameSync(F+'.t',F);
 const O=F.replace('.json','.out');for(let i=0;i<50&&!fs.existsSync(O);i++)await sleep(100);const o=JSON.parse(fs.readFileSync(O,'utf8'));console.log('เปิด',o.ok,o.err,'กุญแจยาว',String(o.key||'').length);if(!o.ok)process.exit(1);
 const bots=cp.spawn('taskset',['-c','1',process.execPath,'--no-warnings',R+'tools/bots/crowd.js','ws://127.0.0.1:'+PORT],{env:Object.assign({},process.env,{BOT_KEY:o.key,BOT_T0:String(o.t0),BOT_EXP:String(o.exp),BOT_N:String(N),BOT_PART:'0',BOT_PARTS:'1',BOT_STAGES:ST,BOT_STEP:String(STEP)}),stdio:'inherit'});
 let last=null,end=false;bots.on('exit',c=>{console.log('ตัวส่งบอทจบ',c);end=true});const cpu=()=>{const s=fs.readFileSync('/proc/'+sv.pid+'/stat','utf8').split(') ')[1].split(' ');return(+s[11]+ +s[12])/100};let c0=cpu(),t0=Date.now();const W=[];const rec=setInterval(()=>W.push([Date.now(),cpu()]),1000);
 for(let k=0;!end;k++){await sleep(5000);const s=await get();if(!s)continue;const c1=cpu(),t1=Date.now();if(k%3===2||end)console.log('[สถานะ]',JSON.stringify({conns:s.conns,bots:s.bots,rss:s.rssMb,denied:s.denied,ruleErrs:s.ruleErrs,kicked:s.kicked,slow:s.slow,outMbps:last?+((s.bOut-last.bOut)*8/1e6/((s.now-last.now)/1000)).toFixed(1):0,inMbps:last?+((s.bIn-last.bIn)*8/1e6/((s.now-last.now)/1000)).toFixed(1):0,cpuจริง:Math.round((c1-c0)/((t1-t0)/1000)*100)}));last=s;c0=c1;t0=t1}
 clearInterval(rec);{const av=(a,b)=>{const G=W.filter(x=>x[0]>=a&&x[0]<=b);return G.length>2?((G[G.length-1][1]-G[0][1])/((G[G.length-1][0]-G[0][0])/1000)*100).toFixed(1):'-'};console.log('[สรุป]',process.env.TAG||'','ตอนเข้าเกม 58 วินาที ใช้แรง',av(o.t0-70000,o.t0-11000),'% ตอนอยู่ครบ',av(o.t0+5000,o.exp-4000),'%')}
 for(let i=0;i<40;i++){const s=await get();if(s&&s.bots&&s.bots.left>=0){console.log('[หลังปิด]',JSON.stringify({conns:s.conns,bots:s.bots,warn:s.watch.warn,den:s.watch.den,slow:s.watch.slow}));break}await sleep(500)}
 const g=await(await fetch('http://127.0.0.1:'+PORT+'/giftall.json?auth=t.uX&orderBy=%22t%22&startAt='+(Date.now()-600000))).json();console.log('ประกาศที่เหลือ',JSON.stringify(Object.values(g||{}).filter(x=>x.an).map(x=>x.msg)));
 const on=await(await fetch('http://127.0.0.1:'+PORT+'/online.json?auth=t.uX')).json(),pr=await(await fetch('http://127.0.0.1:'+PORT+'/presence.json?auth=t.uX')).json();console.log('ออนไลน์ค้าง',on,'ตำแหน่งค้าง',pr);
 {sv.kill('SIGTERM');await sleep(600);const s=new SqlStore(path.join(dir,'game.db'));console.log('บนดิสก์ เซฟบอทค้าง',s.keys(['saves']).length,'แถวทั้งหมด',s.count());s.close();fs.rmSync(dir,{recursive:true,force:true})}process.exit(0)
})().catch(e=>{console.error('CRASH',e);process.exit(1)});
