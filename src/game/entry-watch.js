// ตัวเฝ้าทางเข้าเกมและการปิดเกมโดยไม่ได้ออก (รอบ 301 ผู้บงการสั่ง 25 ธ.ค. 2569 02:36 ให้เซิร์ฟเวอร์จับเรื่องที่ยังมองไม่เห็นให้ครบ)
// ไฟล์นี้มีสองส่วน
//   ส่วนในตัวเริ่มเกม (loader 000025): ดูอย่างเดียวว่าหน้านี้ไปถึงขั้นไหนของการเข้าเกม แล้วบอกเซิร์ฟเวอร์สั้นๆ ผ่านสคริปต์ต้นหน้า (window.ipoBoot ในส่วนหัวของ index.html) เซิร์ฟเวอร์รวมที่ server/src/link.js
//   ส่วนในตัวเกม (game 003010): จดลงเครื่องว่าเกมกำลังเปิดอยู่ ถ้าเปิดเกมครั้งถัดไปแล้วพบว่าครั้งก่อนไม่ได้ออกตามปกติ นับไว้ แล้วส่งจำนวนไปกับรายงานรายเครื่องที่มีอยู่แล้ว (ช่อง s.cr) เซิร์ฟเวอร์รวมที่ server/src/watch.js
// ทั้งสองส่วนไม่มีเสียง ไม่มีข้อความ ไม่มีปุ่ม ไม่แตะการเข้าสู่ระบบและเซฟ พังเองไม่กระทบเกม (กฎเหล็กข้อ 32: เรื่องที่ระบบตรวจเองห้ามมีเสียง)
// ไม่ส่งชื่อ อีเมล หรือรหัสบัญชี รหัสเครื่องที่ใช้คือเลขสุ่มของสคริปต์ต้นหน้า (ipo_bid) ไม่ใช่รหัสเครื่องของเกม (ipo_dev) ซึ่งไฟล์นี้ห้ามอ่านและห้ามแตะ

//#region [loader 000025] รอบ 301: ตัวเฝ้าทางเข้า ดูว่าหน้านี้ไปถึงขั้นไหนของการเข้าเกม แล้วบอกเซิร์ฟเวอร์สั้นๆ | LMK301 EW301
/* ตารางจัดประเภทข้อความของหน้าเข้าสู่ระบบ (ช่อง lmsg) เทียบตามลำดับ ตัวแรกที่ตรงคือคำตอบ รหัสว่าง = ไม่ใช่ปัญหา
   cred form many = ผู้เล่นกรอกผิดเอง เซิร์ฟเวอร์ไม่นับว่าเกมเสีย  thw = ต่อเซิร์ฟเวอร์เกมไม่ได้  nosdk = ตัวเข้าสู่ระบบโหลดไม่ได้  net = เน็ตหรือเซิร์ฟเวอร์บัญชีไม่ตอบ  fail cfg err = เหตุอื่น  ไม่ตรงสักแถว = unk
   เพิ่มหรือแก้ข้อความของหน้าเข้าสู่ระบบเมื่อไร ต้องเพิ่มแถวที่นี่ tools/precheck.js อ่านทุกข้อความจากตัวเริ่มเกมมาเทียบ ข้อความไหนได้ unk ไม่ให้ผ่าน */
const LMK301=[[/^$/,''],[/^(กำลัง|สร้างบัญชีสำเร็จ|เชื่อมต่อได้แล้ว|โหมดเก็บในเครื่อง|ได้ความคืบหน้า|อีกเครื่องไม่ได้เปิดเกม|ชื่อที่ถูกคือ|ส่งคำขอแล้ว|ตั้งรหัสผ่านใหม่สำเร็จ|ยืนยันอีเมล|เปลี่ยนอีเมลของบัญชี|คืนอีเมลของบัญชี|บัญชี .{0,80}พิมพ์รหัสผ่านใหม่|กลับมาหน้าเข้าสู่ระบบ)/,''],[/^(เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ เกม(จะ|กำลัง)ลองใหม่|ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้)/,'thw'],[/^เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรีเฟรชหน้า/,'nosdk'],[/^(ต่อเซิร์ฟเวอร์ไม่ได้|เชื่อมต่อเซิร์ฟเวอร์ไม่ได้|ส่งอีเมลไม่สำเร็จ|เซิร์ฟเวอร์ตอบช้า|เซิร์ฟเวอร์ยังไม่ตอบ)/,'net'],[/^(ลองหลายครั้งเกินไป|ลองบ่อยเกินไป|ขอบ่อยเกินไป|ใส่รหัสผ่านผิดหลายครั้ง|เครื่องนี้ขอส่งอีเมลครบ|เพิ่งส่งไปที่อีเมลนี้|วันนี้เซิร์ฟเวอร์ส่งอีเมล)/,'many'],[/^(อีเมลหรือรหัสผ่านไม่ถูกต้อง|อีเมลไม่ถูกต้อง|อีเมลนี้มีบัญชีแล้ว|รหัสผ่าน|รหัสใหม่|บัญชีนี้ยังไม่มีชื่อ|บัญชีนี้ถูกระงับ|บัญชีที่ยืนยันไม่ตรง|ไม่พบบัญชี|ลิงก์นี้|การเข้าสู่ระบบในเครื่องนี้หมดอายุ)/,'cred'],[/^(กรุณา|ใส่อีเมล|ยังไม่ได้|ตรวจอีเมล)/,'form'],[/^เริ่มเกมไม่สำเร็จ/,'fail'],[/^(เซิร์ฟเวอร์ยังไม่เปิด|บันทึก(บัญชี|รหัสใหม่)ไม่ได้)/,'cfg'],[/^(เกิดข้อผิดพลาด|เปลี่ยนรหัสผ่านไม่สำเร็จ|ตั้งรหัสผ่านใหม่ไม่สำเร็จ|ตรวจลิงก์ไม่สำเร็จ)/,'err']];
/* ดูอย่างเดียว: ไม่ครอบและไม่เรียกฟังก์ชันเข้าสู่ระบบ อ่านค่าที่มีอยู่แล้ววินาทีละครั้ง (15 นาทีแรก หลังจากนั้น 5 วินาทีครั้ง) หยุดเองเมื่อเข้าเกมได้หรือเกมเริ่มไม่สำเร็จ
   ขั้นที่ส่ง: l ตัวเริ่มเกมทำงานแล้ว  f ตัวเข้าสู่ระบบ (sdk โหลดไม่ได้ slow เกิน 20 วินาที ok มาแล้วหลังช้า)  i ข้อความปัญหาที่หน้าเข้าสู่ระบบ (ส่งเมื่อข้อความเปลี่ยน)  a ผ่านการเข้าสู่ระบบ เกมกำลังเริ่ม  x เกมเริ่มไม่สำเร็จ  g เข้าเกมได้
   เรื่องเดิมไม่ส่งซ้ำใน 60 วินาที สคริปต์ต้นหน้าจำกัดไว้ 12 ครั้งต่อการเปิดหน้า ขั้น i กับ f ใช้ได้ไม่เกิน 9 เพื่อเหลือให้ a x g เสมอ ไม่มีสคริปต์ต้นหน้าหรือไม่ได้ตั้งที่อยู่เซิร์ฟเวอร์ (ชุดทดสอบโหมดเดิม) = ไม่ทำอะไรเลย */
const EW301={on:false,n:0,g:0,x:0,a:0,fd:0,fs:0,lm:'',last:{},iv:0,t0:Date.now(),ticks:0};
EW301.cls=t=>{t=String(t==null?'':t).trim();for(const r of LMK301)if(r[0].test(t))return r[1];return 'unk'};
try{(()=>{const B=window.ipoBoot;if(!B)return;B.ok=1;/* ตัวเริ่มเกมทำงานแล้ว ต้องบอกก่อนดูว่ามีที่อยู่เซิร์ฟเวอร์ไหม ไม่อย่างนั้นตัวถอยรุ่นเข้าใจว่าเกมเปิดไม่ขึ้นแล้วโหลดหน้าใหม่กลางเกม (B395-04) */if(typeof B.send!=='function'||!B.u)return;EW301.on=true;
 const put=(s,c,m)=>{try{const k=s+'|'+(c||''),t=Date.now();if(EW301.last[k]&&t-EW301.last[k]<60000)return;if((s==='i'||s==='f')&&B.n>=9)return;EW301.last[k]=t;EW301.n++;B.send(s,c,m)}catch(e){}};
 const stop=()=>{clearInterval(EW301.iv);EW301.iv=0};
 const tick=()=>{try{EW301.ticks++;const now=Date.now();
  if(window.__STARTID&&B.rd&&EW301.a!==window.__STARTID){EW301.a=window.__STARTID;put('a');return}/* ต้องมาก่อนสองข้อล่าง และห้ามส่งในรอบเดียวกัน สัญญาณที่ส่งพร้อมกันถึงเซิร์ฟเวอร์สลับกันได้ (B395-03) ข้อล่างทำในอีก 1 วินาที */
  if(window.__GAME_OK&&!E('app').hidden){if(!EW301.g){EW301.g=1;put('g')}stop();return}
  const ft=document.getElementById('fatal');if(ft){if(!EW301.x){EW301.x=1;let le='';try{le=String(lastErr||'')}catch(e){}put('x',/^เกมโหลดไม่สำเร็จ/.test(String(ft.textContent||''))?'load':'start',le)}stop();return}
  if(!EW301.fd){let fb=null,seen=false;try{fb=FB;seen=true}catch(e){}if(window.__TH267&&seen){EW301.fd=1;if(!fb)put('f','sdk');else if(EW301.fs)put('f','ok')}else if(!EW301.fs&&now-EW301.t0>20000){EW301.fs=1;put('f','slow')}}
  const lm=String((E('lmsg')||{}).textContent||'').trim();if(lm!==EW301.lm){EW301.lm=lm;const c=EW301.cls(lm);if(c)put('i',c)}
  if(EW301.ticks===900){stop();EW301.iv=setInterval(tick,5000)}
 }catch(e){}};
 /* รอบ 406: เสียงหลักแยกออกจากหน้าเว็บ โหลดจบ = หน้าเว็บกับเสียงหลักครบทั้งคู่ เหมือนตอนที่เสียงฝังอยู่ในหน้า ตัวเลขเวลาโหลดและคนที่โหลดไม่จบจึงเทียบกับรุ่นเก่าได้ และคนที่กดเข้าเกมแล้วปิดไประหว่างรอเสียงนับเป็นโหลดไม่จบ ไม่ใช่เกมเสีย */
 setTimeout(()=>{const X=window.__PKM,f=()=>{B.rd=1;put('l')};if(X&&X.done&&!X.ok)X.done.then(f);else f()},0);EW301.iv=setInterval(tick,1000);
})()}catch(e){}
//#endregion [loader 000025]

//#region [game 003010] รอบ 301: จดว่าเกมปิดไปโดยไม่ได้ออก (เด้ง ถูกระบบปิด ถูกเบราว์เซอร์เก็บ) แล้วรายงานจำนวนให้เซิร์ฟเวอร์ | RUN301
/* วิธี: ตอนเกมเริ่ม จดแถวของหน้านี้ลงเครื่อง (ipo_run_รหัสหน้า) มีเวลาล่าสุดที่ยังเปิดอยู่ (ทุก 5 วินาที) และกำลังแสดงอยู่หรือพักจอ ออกตามปกติ (ปิดแท็บ โหลดหน้าใหม่ เกมอัปเดต) ลบแถวทิ้ง
   เปิดเกมครั้งถัดไปแล้วยังเจอแถวของหน้าอื่นที่เงียบไปนาน = ครั้งนั้นไม่ได้ออกตามปกติ นับเป็น 1 ตอนกำลังแสดงอยู่ 2 ตอนพักจอ 3 ถูกเบราว์เซอร์เก็บ (document.wasDiscarded) ยอดรวมอยู่ที่ ipo_runs
   แถวที่ยังสด (แสดงอยู่ไม่เกิน 20 วินาที พักจอไม่เกิน 150 วินาที) อาจเป็นอีกแท็บที่ยังเปิดอยู่ ไม่นับและไม่ลบ ดูซ้ำอีกสองครั้งหลัง 25 และ 160 วินาที ที่เก็บในเครื่องใช้ไม่ได้ = ปิดทั้งระบบเงียบๆ
   ผู้เล่นตาบอดเล่นทั้งที่จอดับ จึงนับตอนพักจอแยกไว้ ไม่ทิ้ง (กฎเหล็กข้อ 13) เซิร์ฟเวอร์เตือนจากข้อ 1 เท่านั้น */
const RUN301={ok:false,key:'',t0:Date.now(),beat:Date.now(),wake:Date.now(),lastG:Date.now(),iv:0,err:0,n:0,gone:0,disc:false,dUsed:0,P:'ipo_run_',TK:'ipo_runs',DK:'ipo_rundie',gap:0};
(()=>{const R=RUN301,now=()=>Date.now();
 const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){R.err++;return false}},del=k=>{try{localStorage.removeItem(k);return true}catch(e){return false}};
 /* รอบ 408 (B408-15): เกมตั้งให้ document.hidden เป็นเท็จและ visibilityState เป็น visible เสมอ (รอบ 49 เกมไม่หลับตอนจอดับ) ถามตรงๆ จึงได้ว่าเปิดอยู่ทุกครั้ง สลับไปแอปอื่นแล้วโดนระบบปิดถูกนับเป็นเกมปิดเองตอนกำลังเล่นทั้งหมด งานวัดทุกงานต้องถามตัวจริงที่ __REALHIDDEN */
 const hid=()=>{try{const f=window.__REALHIDDEN;return typeof f==='function'?f():document.hidden}catch(e){return false}},vis=()=>hid()?0:1;let hz=1;/* พักจอมาตั้งแต่ตัวนับครั้งก่อนไหม */
 R.tot=()=>{const t=rd(R.TK);return Array.isArray(t)&&t.length===5&&t.every(v=>Number.isInteger(v)&&v>=0)?t:[0,0,0,0,0]};
 /* รอบ 403 กล่องดำ: สภาพของหน้านี้ตอนชีพจรล่าสุด [หน่วยความจำของโปรแกรม MB (-1 เครื่องไม่บอก) เสียงที่ถอดค้างไว้ วินาที จำนวนชิ้นบนหน้าเว็บ เปิดมากี่นาที ช่วงที่หน้าเกมหยุดนิ่งนานสุดใน 30 วินาทีหลัง มิลลิวินาที] กับที่อยู่ในเกม ปิดไปเองเมื่อไร ครั้งถัดไปส่งค่านี้ให้เซิร์ฟเวอร์ จะได้รู้ว่าเครื่องเต็ม ค้าง หรือเรื่องอื่น ไม่มีชื่อผู้เล่น */
 R.box=()=>{const I=(f,d)=>{try{const v=f();return Number.isFinite(v)?Math.max(-1,Math.min(9999999,Math.round(v))):d}catch(e){return d}};let z='';try{z=String((zoneAt(S.x,S.y)||{}).id||'').slice(0,16)}catch(e){}
  return{x:[I(()=>performance.memory.usedJSHeapSize/1048576,-1),I(()=>window.__AUDIO.KQ.sec,-1),I(()=>document.getElementsByTagName('*').length,-1),I(()=>(now()-R.t0)/60000,0),I(()=>R.gap,0)],z,b:String((window.ipoBoot||{}).b||'').slice(-9)}};
 R.boxOk=q=>!!q&&typeof q==='object'&&Array.isArray(q.x)&&q.x.length===5&&q.x.every(v=>Number.isInteger(v)&&v>=-1&&v<=9999999)&&typeof q.z==='string'&&q.z.length<=16&&typeof q.b==='string'&&q.b.length<=9;
 /* ตัดสินแถวของหน้าอื่น: -1 ทิ้ง (เสีย เวลาอยู่ในอนาคต หรือเก่าเกิน 7 วัน)  0 ยังสด ไม่แตะ  1 2 3 ชนิดของการปิดโดยไม่ได้ออก */
 R.judge=(r,n,disc)=>{if(!r||typeof r!=='object'||!Number.isFinite(r.t)||r.t>n+60000||n-r.t>7*864e5)return -1;if(n-r.t<(r.v?20000:150000))return 0;return disc?3:r.v?1:2};
 R.scan=()=>{if(!R.ok)return 0;const ks=[];try{for(let i=0;i<localStorage.length&&ks.length<40;i++){const k=localStorage.key(i);if(k&&k.indexOf(R.P)===0&&k!==R.key)ks.push(k)}}catch(e){return 0}
  if(!ks.length)return 0;const T=R.tot(),n=now();let ch=0;
  for(const k of ks){const w=rd(k),j=R.judge(w,n,R.disc&&!R.dUsed);if(j===0||!del(k)||j<0)continue;if(R.boxOk(w.q))wr(R.DK,Object.assign({k:j},w.q));if(j===3)R.dUsed=1;T[j-1]=Math.min(1e6,T[j-1]+1);T[3]=n;T[4]=j;ch++}
  if(ch){wr(R.TK,T);R.n+=ch}return ch};
 R.beatNow=()=>{R.beat=now();if(R.ok&&!R.gone&&!wr(R.key,{t:R.beat,v:vis(),q:R.box()}))R.ok=false};
 /* รอบ 408: เวลาตั้งแต่กดจนหน้าเว็บวาดผล จากทุกการกดจริงตลอดการเล่น (docs/rules/code-standard.md P19) เบราว์เซอร์จับเวลาให้เอง เราแค่ฟัง ไม่ดักปุ่ม ไม่ทำให้ช้า
    การกดครั้งเดียวมีหลายเหตุการณ์ (กดลง ปล่อย คลิก เลขครั้งเดียวกัน) นับครั้งเดียวที่ตัวช้าสุด การกดผ่านตัวอ่านหน้าจออาจไม่มีเลขครั้ง นับเฉพาะปุ่มกับคลิก ช่องละ 8 มิลลิวินาที
    การกดที่ตอบเร็วกว่า 16 มิลลิวินาที เบราว์เซอร์ไม่รายงาน จึงนับจำนวนการกดทั้งหมดเอง (all) ส่วนที่ไม่ถูกรายงานถือว่าเร็ว ไม่อย่างนั้นเครื่องเร็วที่สะดุดไม่กี่ครั้งจะได้ตัวเลขแย่เกินจริง
    การกดก่อนเกมเริ่มกับการกดที่คร่อมตอนพักจอไม่นับ เครื่องที่เบราว์เซอร์จับเวลาไม่ได้หรือกดไม่ถึง 20 ครั้ง ไม่ส่งช่องนี้ */
 const TP=R.tp={ok:false,n:0,all:0,kt:-1e9,B:new Uint32Array(257),ids:new Map(),t0:performance.now(),vt:-1e9};
 TP.zero=()=>{TP.n=TP.all=0;TP.B.fill(0);TP.ids.clear()};TP.sum=()=>TP.B.reduce((a,v)=>a+v,0);
 TP.add=(d,id)=>{if(!(d>=0))return;const b=Math.min(256,Math.round(d/8)),o=id?TP.ids.get(id):undefined;if(o!==undefined){if(b>o){TP.B[o]--;TP.B[b]++;TP.ids.set(id,b)}return}if(id){TP.ids.set(id,b);if(TP.ids.size>40)TP.ids.delete(TP.ids.keys().next().value)}TP.B[b]++;TP.n++};
 TP.take=L=>{for(const e of L)if((e.interactionId>0||e.name==='keydown'||e.name==='click')&&e.startTime>=TP.t0&&!(TP.vt>=e.startTime-50&&TP.vt<=e.startTime+e.duration+50))TP.add(e.duration,e.interactionId||0)};
 TP.at=q=>{const N=Math.max(TP.all,TP.n);let c=Math.ceil(N*q)-(N-TP.n),i=0;if(c<=0)return 8;for(;i<256;i++){c-=TP.B[i];if(c<=0)break}return i*8};/* q ส่วนของการกดทั้งหมดเร็วไม่เกินกี่มิลลิวินาที */
 TP.rep=()=>TP.ok&&TP.all>=20?{ip:[Math.min(1e6,TP.all),TP.at(.75),TP.at(.98)]}:{};
 TP.hit=e=>{if(!e.isTrusted)return;if(e.type==='keydown')TP.kt=e.timeStamp;else if(!e.detail&&e.timeStamp-TP.kt<500)return;/* คลิกที่เบราว์เซอร์ทำให้จากการกด Enter คือการกดเดียวกัน */TP.all++};
 try{const PO=window.PerformanceObserver;if(PO&&(PO.supportedEntryTypes||[]).includes('event')){new PO(l=>{try{TP.take(l.getEntries())}catch(e){loopErr('วัดเวลาตอบสนองของปุ่ม',e)}}).observe({type:'event',durationThreshold:16});for(const k of ['keydown','click'])addEventListener(k,TP.hit,{capture:true,passive:true});document.addEventListener('visibilitychange',()=>{TP.vt=performance.now()});TP.ok=true}}catch(e){R.err++}
 /* ส่งไปกับรายงานรายเครื่อง (state ใน game-core.js): [ตอนกำลังแสดงอยู่ ตอนพักจอ ถูกเบราว์เซอร์เก็บ นาทีที่ผ่านมาของครั้งล่าสุด (-1 ไม่เคย) ชนิดของครั้งล่าสุด] */
 R.rep=()=>{const T=R.tot(),c=v=>Math.min(1e6,v|0);const q=rd(R.DK);return Object.assign({cr:[c(T[0]),c(T[1]),c(T[2]),T[3]?Math.max(0,Math.min(99999,Math.round((now()-T[3])/60000))):-1,T[4]>=1&&T[4]<=3?T[4]:0]},R.boxOk(q)?{cd:q.x,cz:(q.z||'-')+' '+q.b}:{},TP.rep())};
 R.arm=()=>{clearInterval(R.iv);R.iv=setInterval(()=>{try{R.beatNow()}catch(e){}},5000);R.beatNow()};
 /* หน้าเกมหยุดนิ่ง: ตัวนับทุก 1 วินาทีมาช้ากว่ากำหนดเท่าไร จำตัวมากสุดของ 30 วินาทีหลัง */{let l=performance.now(),G=[];setInterval(()=>{try{const n=performance.now(),d=n-l-1000;l=n;const h=hid();G.push(h||hz?0:Math.max(0,d));hz=h?1:0;/* เบราว์เซอร์หน่วงตัวนับเองตอนพักจอ ไม่ใช่เกมค้าง */if(G.length>30)G.shift();R.gap=Math.max(0,...G)}catch(e){loopErr('เฝ้าหน้าเกมหยุดนิ่ง',e)}},1000)}
 R.dead=n=>R.ok&&!R.gone&&n-Math.max(R.beat,R.wake,R.t0)>20000;
 try{R.key=R.P+(Math.random().toString(36).slice(2)+Date.now().toString(36)).replace(/[^a-z0-9]/g,'').slice(0,16);R.disc=!!document.wasDiscarded;R.ok=wr(R.key,{t:now(),v:vis()})}catch(e){R.ok=false}
 if(R.ok){try{R.scan()}catch(e){}R.arm();setTimeout(()=>{try{R.scan()}catch(e){}},25000);setTimeout(()=>{try{R.scan()}catch(e){}},160000);
  addEventListener('pagehide',()=>{R.gone=1;del(R.key)});addEventListener('pageshow',ev=>{if(ev&&ev.persisted&&R.gone){R.gone=0;R.beatNow()}});
  document.addEventListener('visibilitychange',()=>{try{hz=1;R.beatNow()}catch(e){}})}R.hid=hid;
 CHK.push(()=>{const o=[],n=now();if(n-R.lastG>8000)R.wake=n;R.lastG=n;/* หน้าเกมเพิ่งตื่น ไม่ฟ้อง (เช็คลิสต์ข้อ 42 และ 69) */if(R.dead(n))o.push('ตัวจดการปิดเกม: หยุดเดิน');try{const c=R.rep().cr;if(!Array.isArray(c)||c.length!==5||c.some(v=>!Number.isInteger(v)||v<-1||v>1e6)||!R.boxOk(R.box()))o.push('ตัวจดการปิดเกม: ค่าที่รายงานผิดรูป')}catch(e){o.push('ตัวจดการปิดเกม: อ่านยอดไม่ได้')}if(TP.sum()!==TP.n)o.push('ตัววัดเวลาตอบสนอง: ยอดในช่องไม่ตรงกับจำนวนครั้งที่กด');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const n=now();if(R.dead(n)){R.arm();fx.push(['run301','ตัวจดการปิดเกมหยุดเดิน เริ่มใหม่แล้ว'])}if(TP.sum()!==TP.n){TP.zero();fx.push(['tap408','ตัววัดเวลาตอบสนองนับไม่ตรง เริ่มนับใหม่แล้ว'])}const t=rd(R.TK);if(t!==null&&!(Array.isArray(t)&&t.length===5&&t.every(v=>Number.isInteger(v)&&v>=0))){del(R.TK);fx.push(['run301t','ยอดของตัวจดการปิดเกมเสีย ล้างแล้วเริ่มนับใหม่'])}const q=rd(R.DK);if(q!==null&&!R.boxOk(q)){del(R.DK);fx.push(['run301d','สภาพก่อนปิดเกมที่จดไว้เสีย ล้างแล้ว'])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const n=1e12,J=R.judge;if(J({t:n-30000,v:1},n,false)!==1||J({t:n-30000,v:0},n,false)!==0||J({t:n-200000,v:0},n,false)!==2||J({t:n-5000,v:1},n,false)!==0||J({t:n-30000,v:1},n,true)!==3||J(null,n,false)!==-1||J({t:n-8*864e5,v:1},n,false)!==-1||J({t:n+120000,v:1},n,false)!==-1)is.push('รอบ 301: ตัวจดการปิดเกมตัดสินผิด');const c=R.rep().cr;if(!Array.isArray(c)||c.length!==5)is.push('รอบ 301: ตัวจดการปิดเกมรายงานผิดรูป')}catch(e){is.push('รอบ 301: ตัวตรวจตอนเริ่มของตัวจดการปิดเกมทำงานพลาด')}});
})();
//#endregion [game 003010]
