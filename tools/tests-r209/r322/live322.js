// รอบ 322: ลองตัวเล่น mkPl ของเกม (src/modern/systems/tiktokSystem.js) กับตัวเล่น TikTok ตัวจริงบนที่อยู่เว็บจริงของเกม (ออกอินเทอร์เน็ต ไม่อยู่ในด่าน ไม่เข้าเกม ไม่กวนผู้เล่น)
// รันทุกครั้งที่แก้ mkPl หรือเมื่อผู้เล่นแจ้งว่า TikTok เงียบ (docs/rules/modern-world-add-r322.md ข้อ 2.9)
// ใช้: node tools/tests-r209/r322/live322.js        คอมพิวเตอร์ 13 ข้อ
//      node tools/tests-r209/r322/live322.js mob    โทรศัพท์จำลอง 13 ข้อ
//      node tools/tests-r209/r322/live322.js ids รหัส รหัส ...   ดูว่าคลิปไหนเปิดนอก TikTok ได้ ยาวกี่วินาที
const fs=require('fs'),path=require('path');let PW=null;for(const m of ['playwright','/opt/npm-tools/node_modules/playwright',path.join(__dirname,'../r236/node_modules/playwright')])if(!PW)try{PW=require(m)}catch(e){}if(!PW){console.error('ไม่มี playwright');process.exit(2)}const {chromium,devices}=PW;
const src=fs.readFileSync(path.join(__dirname,'../../../src/modern/systems/tiktokSystem.js'),'utf8');
const a=src.indexOf(" const ORG="),b=src.indexOf(" const R={err"),c=src.indexOf(" /* ---------- ตัวเล่น ----------"),d=src.indexOf(" /* ---------- ลิงก์ ----------");
if([a,b,c,d].some(x=>x<0))throw new Error('ตัดโค้ดไม่ได้');
const code="(()=>{const R={mk:0,load:0,msg:0,fail:0,lim:0,err:0},bad=(w,e)=>{window.BAD=(window.BAD||[]).concat(w+' '+e)};"+src.slice(a,b)+src.slice(c,d)+"window.TKX={mkPl,LIM,CAN,TEXT,R}})()";
(async()=>{const mob=process.argv[2]==='mob',IDS=process.argv[2]==='ids'?process.argv.slice(3).filter(x=>/^\d{15,22}$/.test(x)):null,exe=['/usr/bin/google-chrome','/opt/google/chrome/chrome'].find(x=>fs.existsSync(x));
 const br=await chromium.launch({...(exe?{executablePath:exe}:{}),headless:true,...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--no-sandbox','--autoplay-policy=document-user-activation-required']});
 const cx=await br.newContext(mob?{...devices['Pixel 7']}:{});const pg=await cx.newPage();const er=[];pg.on('pageerror',e=>er.push(String(e).slice(0,200)));await pg.goto('https://wongtragoon11.github.io/wongtragoon/README.md');
 await pg.evaluate(code);if(mob)await pg.touchscreen.tap(150,300);else await pg.mouse.click(200,300);
 await pg.evaluate(()=>{const h=document.createElement('div');h.id='h9';document.body.appendChild(h);window.EV=[];const T=performance.now();window.P9=TKX.mkPl(h,{onStateChange:e=>EV.push([Math.round(performance.now()-T),'st',e.data,Math.round(P9.getCurrentTime()*10)/10,P9.getDuration()]),onError:e=>EV.push([Math.round(performance.now()-T),'er',e.data])});window.S9=-9;setInterval(()=>{window.S9=P9.getPlayerState()},250)});
 const W=ms=>pg.waitForTimeout(ms),vid=async()=>{for(const f of pg.frames())if(/tiktok\.com\/player/.test(f.url()))return f.evaluate(()=>{const v=document.querySelector('video');return v?{t:+v.currentTime.toFixed(1),paused:v.paused,muted:v.muted,vol:+v.volume.toFixed(2),ended:v.ended}:{no:1}}).catch(()=>null);return null};
 const w1=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await pg.evaluate(f))return Date.now()-t;await W(100)}return -1};const out=[];const T=(n,ok,x)=>{out.push(ok);console.log((ok?'ผ่าน ':'ตก ')+n+' '+JSON.stringify(x))};
 const go=async(id,ss,v)=>{await pg.evaluate(([id,ss,v])=>{EV.length=0;window.S9=-9;P9.setVolume(v);P9.loadVideoById({videoId:id,startSeconds:ss})},[id,ss,v]);return w1('S9===1',26000)};
 if(IDS){for(const id of IDS){const ms=await go(id,0,40),ev=await pg.evaluate('EV'),er9=(ev.find(e=>e[1]==='er')||[])[2]||0;await W(300);console.log(id,ms>0&&!er9?'เปิดได้ เริ่มใน '+ms+' มิลลิวินาที ยาว '+Math.round(await pg.evaluate('P9.getDuration()'))+' วินาที':'เปิดไม่ได้ เหตุ '+(er9||'ไม่ตอบ'))}await br.close();return}
 const A='6718335390845095173';let ms=await go(A,0,100);await W(900);let v=await vid();T('ความดังเต็ม 100 เปิดเสียงเอง',ms>0&&v&&!v.muted&&v.vol===1&&!v.paused,{ms,v,ev:await pg.evaluate('EV')});
 ms=await go(A,0,20);await W(900);v=await vid();T('ความดัง 20 ตั้งแต่แรก ไม่ดังเต็ม',ms>0&&v&&!v.muted&&v.vol===.2,{ms,v,noV:await pg.evaluate('TKX.CAN.noV')});
 await W(5200);T('เล่นผ่านไป 6 วินาที ไม่เข้าใจผิดว่าปรับความดังไม่ได้',(await pg.evaluate('TKX.CAN.noV'))===0,await pg.evaluate('P9.P'));
 ms=await go(A,5,50);await W(700);v=await vid();const g=await pg.evaluate('({t:P9.getCurrentTime(),d:P9.getDuration(),vd:P9.getVideoData()})');T('เริ่มกลางคลิปที่วินาที 5 ตำแหน่งที่เกมคิดตรงกับของจริง',ms>0&&v&&v.t>=5&&v.t<8.5&&Math.abs(g.t-v.t)<.6&&g.d>10&&g.vd.video_id===A,{ms,v,g});
 await pg.evaluate('P9.setVolume(5)');await W(500);v=await vid();T('เดินห่างรถ ลดเหลือ 5',v&&v.vol===.05&&!v.muted,v);
 await w1('S9===0',9000);T('จบคลิปแล้วบอกว่าจบ',(await pg.evaluate('S9'))===0,await pg.evaluate('EV'));
 await pg.evaluate('P9.seekTo(0);P9.playVideo()');const r1=await w1('S9===1',5000);T('เล่นวน สั่งเล่นใหม่จากต้นได้โดยไม่โหลดใหม่',r1>0,{r1,load:await pg.evaluate('TKX.R.load')});
 await pg.evaluate('P9.pauseVideo()');const r2=await w1('S9===2',3000);await pg.evaluate('P9.playVideo()');const r3=await w1('S9===1',3000);T('พักแล้วเล่นต่อ',r2>=0&&r3>=0,{r2,r3});
 await pg.evaluate("EV.length=0;P9.loadVideoById({videoId:'7999999999999999999'})");await w1("EV.some(e=>e[1]==='er')",12000);const e=await pg.evaluate('EV');T('คลิปที่ไม่มีจริง บอกเหตุ 1001 ครั้งเดียว กรอบถูกเอาออก',e.filter(x=>x[1]==='er').length===1&&e.find(x=>x[1]==='er')[2]===1001&&(await pg.evaluate("document.querySelectorAll('iframe').length"))===0,e);
 ms=await go(A,0,70);T('หลังคลิปเสีย เปิดคลิปต่อไปได้',ms>0,{ms});await pg.evaluate('P9.stopVideo()');await W(300);T('หยุดแล้วไม่เหลือกรอบ',(await pg.evaluate("document.querySelectorAll('iframe').length"))===0&&(await pg.evaluate('P9.getPlayerState()'))===-1,{});
 const f=await pg.evaluate("(()=>{P9.loadVideoById({videoId:'6718335390845095173'});const f=document.querySelector('iframe');return [f.getAttribute('tabindex'),f.getAttribute('title')]})()");T('กรอบไม่อยู่ในลำดับ Tab และมีชื่อ',f[0]==='-1'&&!!f[1],f);
 T('ไม่มีข้อผิดพลาดในโค้ดของเกม',!er.length&&!(await pg.evaluate('window.BAD')),{er,bad:await pg.evaluate('window.BAD||0')});
 console.log(`== ตัวเล่น TikTok กับของจริง ${mob?'โทรศัพท์จำลอง':'คอมพิวเตอร์'} ผ่าน ${out.filter(x=>x).length} ไม่ผ่าน ${out.filter(x=>!x).length}`);await br.close()})().catch(e=>{console.error('พัง',String(e).slice(0,500));process.exit(1)});
