// ===== boot-slice.js : เริ่มเกมทีละช่วง หน้าเว็บไม่ค้างตอนเข้าเกม (รอบ 341) =====
// ผู้บงการแจ้ง 26 ธ.ค. 2569 12:53: เข้าเกมมาแล้วค้าง เดินไม่ได้ เว็บไม่ตอบสนองพักหนึ่งแล้วกลับมา
// ต้นเหตุ: โค้ดเกมทั้งก้อน (ราว 6 ล้านตัวอักษร) ทำงานรวดเดียวในคำสั่งเดียว เบราว์เซอร์ตอบผู้เล่นไม่ได้เลยจนจบ
// วิธี: build.js ห่อโค้ดเกมเป็นฟังก์ชันที่พักได้ และใส่จุดพัก (yield 0;) ระหว่างส่วนของเกมทุกส่วน ตัวเดินในไฟล์นี้ทำต่อกันครั้งละไม่เกิน SL มิลลิวินาที แล้วคืนหน้าเว็บให้เบราว์เซอร์ก่อนทำช่วงถัดไป
// กติกาที่ทำให้ผลเหมือนเดิมทุกอย่าง: ระหว่างที่เกมยังเริ่มไม่ครบ (on=1) ห้ามมีโค้ดอื่นแทรกเข้ามาทำงาน เหมือนตอนที่ทำรวดเดียว
//   ตัวจับเวลาทุกตัวของหน้านี้ที่ถึงเวลา ถูกพักไว้ทำหลังเกมเริ่มครบ ตามลำดับเดิม / ตัวฟังเหตุการณ์ที่เกมลงทะเบียน ลงจริงตอนเริ่มครบ / ปุ่มและการแตะระหว่างนั้นไม่ถึงเกม / ชุดเสียงที่มาถึงระหว่างนั้นรอผูกหลังเริ่มครบ (ตัวโหลดใน audio-engine.js รอ idle)
// เพิ่มระบบใหม่ในเกม: ไม่ต้องทำอะไร จุดพักใส่เองทุกส่วน แต่ห้ามเรียก .then หรือ await กับงานที่แตะตัวแปรของส่วนถัดไปจากเนื้อส่วนโดยตรง ให้เริ่มจาก setTimeout แทน (ชุดทดสอบ r294/t_boot294.js ข้อ จ จับ)

//#region [loader 000022] รอบ 341: ตัวเดินของการเริ่มเกมทีละช่วง | window.__BT341
/* on = กำลังเริ่มเกม  n = จำนวนช่วง  mx = ช่วงที่นานสุด  ms = เวลาทำงานรวม  wt = จากเริ่มจนครบ  q = งานของตัวจับเวลาที่พักไว้  ev = ตัวฟังที่รอลงทะเบียน  dr = ปุ่มที่กดระหว่างเริ่ม  end = เวลาที่เริ่มครบ  rs = จำนวนครั้งที่ตัวซ่อมปลุกให้เดินต่อ */
window.__BT341=(()=>{const W=window,B={on:0,in:0,n:0,mx:0,ms:0,wt:0,q:[],ev:[],dr:0,end:0,err:'',SL:60,w:[],at:0,rs:0,wd:0},ET=EventTarget.prototype;
 const N={st:W.setTimeout,ct:W.clearTimeout,si:W.setInterval,ci:W.clearInterval,ra:W.requestAnimationFrame,ca:W.cancelAnimationFrame,ae:ET.addEventListener,re:ET.removeEventListener},P={};
 const drop=id=>{if(B.q.length)B.q=B.q.filter(x=>x[0]!==id)};
 P.st=function(f,ms,...a){if(typeof f!=='function')return N.st.call(W,f,ms,...a);let id=0;id=N.st.call(W,()=>{if(B.on)B.q.push([id,()=>f.apply(W,a)]);else f.apply(W,a)},ms);return id};
 P.si=function(f,ms,...a){if(typeof f!=='function')return N.si.call(W,f,ms,...a);let id=0;id=N.si.call(W,()=>{if(!B.on)f.apply(W,a);else if(!B.q.some(x=>x[0]===id))B.q.push([id,()=>f.apply(W,a)])},ms);return id};
 P.ra=function(f){let id=0;id=N.ra.call(W,t=>{if(B.on)B.q.push(['r'+id,()=>f(performance.now())]);else f(t)});return id};
 P.ct=function(id){drop(id);return N.ct.call(W,id)};P.ci=function(id){drop(id);return N.ci.call(W,id)};P.ca=function(id){drop('r'+id);return N.ca.call(W,id)};
 /* ตัวฟังเหตุการณ์ที่โค้ดเกมลงทะเบียนระหว่างช่วง (in=1) เก็บไว้ลงจริงตอนเริ่มครบ ที่ส่วนอื่นของหน้าลงระหว่างช่องว่างลงทันทีตามปกติ */
 P.ae=function(t,f,o){if(B.on&&B.in){B.ev.push([this==null?W:this,t,f,o]);return}return N.ae.call(this==null?W:this,t,f,o)};
 P.re=function(t,f,o){const T=this==null?W:this;if(B.on&&B.ev.length)B.ev=B.ev.filter(x=>!(x[0]===T&&x[1]===t&&x[2]===f));return N.re.call(T,t,f,o)};
 const NM={st:'setTimeout',ct:'clearTimeout',si:'setInterval',ci:'clearInterval',ra:'requestAnimationFrame',ca:'cancelAnimationFrame'};
 const put=()=>{for(const k in NM)if(W[NM[k]]===N[k])W[NM[k]]=P[k];if(ET.addEventListener===N.ae)ET.addEventListener=P.ae;if(ET.removeEventListener===N.re)ET.removeEventListener=P.re};
 /* คืนของเบราว์เซอร์เมื่องานที่พักไว้หมดแล้ว ใครครอบทับไปแล้วไม่แตะ */
 const back=()=>{for(const k in NM)if(W[NM[k]]===P[k])W[NM[k]]=N[k];if(ET.addEventListener===P.ae)ET.addEventListener=N.ae;if(ET.removeEventListener===P.re)ET.removeEventListener=N.re};
 const KEYS=['keydown','keyup','keypress','click','dblclick','contextmenu','mousedown','mouseup','pointerdown','pointerup','touchstart','touchend','input','change','submit'],eat=e=>{if(!B.on)return;B.dr++;e.stopImmediatePropagation();if(e.cancelable&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/^(F\d+|Tab)$/.test(e.key||''))e.preventDefault()};
 B.post=f=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.onmessage=null;f()};c.port2.postMessage(0)};
 /* รอบ 344 (B344-04): ทำงานที่พักไว้ต่อกันครั้งละไม่เกิน 40 มิลลิวินาที เดิมทำทีละงานผ่านตัวจับเวลา บนเครื่องช้างานของตัวจับเวลาอื่นแทรกทุกช่อง กว่าจะครบใช้ 7 วินาที ระบบของโลกปัจจุบันจึงเริ่มช้า งานที่พังโยนข้อผิดพลาดตามเดิมแต่ไม่ขวางงานถัดไป */
 const flush=()=>{const t=performance.now();while(B.q.length){const x=B.q.shift();try{x[1]()}catch(e){N.st.call(W,()=>{throw e},0)}if(B.q.length&&performance.now()-t>=40)return B.post(flush)}back()};
 const fin=()=>{if(!B.on)return;B.on=0;B.in=0;B.end=Date.now();N.ci.call(W,B.wd);B.wt=Math.round(performance.now()-B.t0);KEYS.forEach(k=>N.re.call(W,k,eat,true));
  const E9=B.ev;B.ev=[];E9.forEach(x=>{try{N.ae.call(x[0],x[1],x[2],x[3])}catch(e){B.err=String(e&&e.message||e)}});
  B.w.splice(0).forEach(f=>f());N.st.call(W,flush,0)};
 /* เกมเรียกตัวนี้ด้วยโค้ดเกมทั้งก้อน (build.js ใส่ให้) */
 B.run=g=>{if(B.on)return;put();B.on=1;B.t0=performance.now();KEYS.forEach(k=>N.ae.call(W,k,eat,true));const it=g();
  const step=()=>{if(!B.on)return;const t=performance.now();let r=null;B.in=1;B.n++;try{do{r=it.next()}while(!r.done&&performance.now()-t<B.SL)}catch(e){B.err=String(e&&e.message||e);fin();throw e}finally{B.in=0;B.at=performance.now();const d=B.at-t;B.ms=Math.round(B.ms+d);B.mx=Math.max(B.mx,Math.round(d))}
   if(r.done)fin();else B.post(step)};
  /* ช่วงถัดไปไม่มาเกิน 4 วินาที (หน้าเว็บถูกพักแล้วตื่น หรือสัญญาณหาย) ตัวซ่อมปลุกให้ทำต่อ ไม่อย่างนั้นเกมค้างถาวรเพราะตัวจับเวลาถูกพักไว้ทั้งหมด */
  B.at=performance.now();B.wd=N.si.call(W,()=>{if(B.on&&performance.now()-B.at>4000){B.rs++;B.at=performance.now();B.post(step)}},1000);B.post(step)};
 /* งานเบื้องหลังที่จะแตะเกม รอให้เริ่มครบก่อน */
 B.idle=()=>B.on?new Promise(r=>B.w.push(r)):undefined;
 /* ใช้โดยตัวกันกับตัวซ่อมในเกม: ของที่พักไว้ถูกทำครบและคืนของเบราว์เซอร์แล้วหรือยัง */
 B.left=()=>B.on?0:B.q.length+B.ev.length+(W.setTimeout===P.st?1:0);B.clean=()=>{if(!B.on){B.ev.splice(0).forEach(x=>{try{N.ae.call(x[0],x[1],x[2],x[3])}catch(e){}});flush()}};
 put();return B})();
//#endregion [loader 000022]

//#region [game 003160] รอบ 341: เริ่มเกมทีละช่วง ตัวกัน ตัวซ่อม และข่าว | window.__BS341
/* ตัวกัน: งานที่พักไว้ตอนเริ่มเกมไม่ถูกทำต่อ หรือของเบราว์เซอร์ไม่ถูกคืน / ข่าวหาย  ตัวตรวจตอนเริ่ม: เกมกลับไปเริ่มรวดเดียว (จุดพักหาย) หรือมีส่วนที่เริ่มไม่สำเร็จ  คู่มือใช้ของรอบ 328 เรื่องเข้าเกมให้เร็ว ไม่ทำซ้ำ */
try{(()=>{const N='เริ่มเกมทีละช่วง',B=window.__BT341,E=window.__BS341={err:0};
 grd({id:'bt_left',n:N,chk:()=>B&&B.end&&Date.now()-B.end>15000&&B.left()?'งานที่พักไว้ยังไม่ถูกทำต่อ '+B.left():'',fix:()=>B.clean()});
 CHK.push(()=>B&&B.err?[N+': เริ่มไม่สำเร็จ '+B.err]:[]);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(B&&B.err&&Date.now()-B.end>60000){const m=B.err;B.err='';fx.push(['bt_err',N+': จดไว้แล้ว '+m])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{if(!B||!B.end)is.push(N+': ไม่มีตัวเดิน');else if(B.n<3)is.push(N+': ทำรวดเดียว '+B.n+' ช่วง หน้าเกมจะค้าง (B341-01)')});
 const H='รอบ 341: เข้าเกมแล้วหน้าเว็บไม่ค้าง',NL=['เข้าเกมแล้วหน้าเว็บไม่หยุดตอบสนองนานเหมือนเดิม เดิมเกมเตรียมทุกอย่างรวดเดียว โทรศัพท์จึงนิ่งไปพักหนึ่ง','ตอนนี้เกมเตรียมทีละส่วน และเดินได้ทันทีที่เข้าเกม','แก้อาการสะดุดตอนผู้คนในเมืองออกเดินทาง'],
  open=()=>{const f=(window.__GOPEN||{}).r328;if(f)f()},has=()=>NEWS.some(n=>n&&n.gd==='r341'),put=()=>{newsFix();if(!has()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-26',c:[C_SYS],gd:'r341',h:H,b:NL.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r341=open};put();
 grd({id:'bt_news',n:N,chk:()=>has()&&window.__GOPEN&&window.__GOPEN.r341===open?'':'ข่าวหรือคู่มือหาย',fix:put});
 const H4='รอบ 344: ข้อความขึ้นแล้วเกมไม่ค้าง',NL4=['หลังน้องสาวต้อนรับและเกมเริ่มอ่านข้อความ เดินได้ตลอด เดิมเกมค้างเป็นช่วงๆ ราวครึ่งนาที','เกมยังตรวจความเรียบร้อยของทุกระบบเหมือนเดิม แต่ทำทีละนิดตอนที่คุณไม่ได้กดปุ่ม'],
  has4=()=>NEWS.some(n=>n&&n.gd==='r344'),put4=()=>{newsFix();if(!has4()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-26',c:[C_SYS],gd:'r344',h:H4,b:NL4.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r344=open};put4();
 const H6='รอบ 346: หน้าเกมไม่ค้างหลังเข้าเกมแล้ว',NL6=['แก้อาการหน้าเว็บขึ้นว่าไม่ตอบสนองหลังเข้าเกมแล้วค่อยกลับมา เกิดจากเกมจัดเรียงรายการของขวัญและประกาศเก่าซ้ำหลายพันรอบ เครื่องที่ช้าจึงค้างนาน','ตอนนี้จัดเรียงรอบเดียว ของขวัญและประกาศยังได้ครบเหมือนเดิม'],
  has6=()=>NEWS.some(n=>n&&n.gd==='r346'),put6=()=>{newsFix();if(!has6()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-26',c:[C_SYS],gd:'r346',h:H6,b:NL6.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r346=open};put6();
 grd({id:'bt_news346',n:N,chk:()=>has6()&&window.__GOPEN&&window.__GOPEN.r346===open?'':'ข่าวหรือคู่มือของรอบ 346 หาย',fix:put6});
 grd({id:'bt_news344',n:N,chk:()=>has4()&&window.__GOPEN&&window.__GOPEN.r344===open?'':'ข่าวหรือคู่มือของรอบ 344 หาย',fix:put4});
 /* รอบ 344 (B344-03): ตัวจับหน้าเกมค้างช่วง 90 วินาทีแรกหลังเข้าเกม ทำงานเงียบ ผู้เล่นไม่ได้ยินอะไร ค้างเกิน 1 วินาทีเมื่อไรจดครั้งที่นานที่สุดลงบันทึกครั้งเดียว ไปกับรายงานรายเครื่องที่มีอยู่แล้ว
    บอกช่วงไหน นานเท่าไร (เป็นคำ เพราะเซิร์ฟเวอร์รวมเรื่องที่ต่างกันแค่ตัวเลขเป็นเรื่องเดียว) และงานไหน เครื่องทดสอบมองไม่เห็นความช้าของเครื่องจริง จึงต้องให้เครื่องจริงบอกเอง
    J = งานเบื้องหลังก้อนล่าสุดที่เกิน 0.2 วินาที (ตัวตรวจตอนเริ่ม ตัวซ่อม ตัวตรวจ บอกเอง)  LA = ชื่อฟังก์ชันจากเบราว์เซอร์ที่บอกได้  หน้าเกมถูกซ่อนหรือเครื่องหลับไม่นับ */
 const J=window.__JOB344={n:'',t:-1e9,d:0,on:(n,d)=>{if(d>200){J.n=n;J.t=performance.now();J.d=d}}},FZ=window.__FZ344={t0:Date.now(),at:Date.now(),l:0,iv:0,n:0,mx:0,w:'',job:'',done:0,la:null,dur:90000};
 /* รอบ 346 (B346-01): ค้างเพราะข้อมูลจากเซิร์ฟเวอร์ช่องไหน ตัวเชื่อมจดไว้ที่ thaiState().hv */
 const hvy=(n,d)=>{try{const T=window.__TH267,h=T&&T.on&&T.m?T.m.thaiState().hv:null;return h&&n-h.at<d+600&&h.d>d*.5?' รับข้อมูล '+h.p:''}catch(e){return ''}};
 const ph=()=>{const w=HOOK.WEL,n=Date.now();return !w||!w.st||n<w.till?'ก่อนเสียงต้อนรับจบ':n-w.till<20000?'ตอนอ่านข้อความ':'หลังอ่านข้อความ'},
  lng=d=>d<2000?'หนึ่งวินาที':d<4000?'สองวินาที':d<8000?'สี่วินาที':'แปดวินาทีขึ้นไป',
  hid=()=>{try{return !!window.__REALHIDDEN()}catch(e){return false}},/* ตัวจริง document.hidden เป็นเท็จเสมอในเกมนี้ (B408-15) */
  fzT=()=>{const n=performance.now(),l=FZ.l,h=hid();FZ.at=Date.now();FZ.l=h?0:n;
   if(l&&!h){const d=n-l-250;if(d>=1000&&d<60000){FZ.n++;if(d>FZ.mx){FZ.mx=d;FZ.w=ph();FZ.job=n-J.t<d+600&&J.d>d*.5?J.n:hvy(n,d)}}}
   if(FZ.at-FZ.t0>=FZ.dur)fzEnd()},
  fzEnd=()=>{clearInterval(FZ.iv);FZ.iv=0;FZ.done=1;try{if(FZ.po)FZ.po.disconnect()}catch(e){}if(FZ.mx>=1000){const a=FZ.la&&FZ.la.d>FZ.mx*.5?FZ.la.n:'';FZ.say='หลังเข้าเกม '+FZ.w+' '+lng(FZ.mx)+(FZ.job?' งาน'+FZ.job:'')+(a?' ฟังก์ชัน '+a:'');bugLog('หน้าเกมค้าง',FZ.say)}},
  fzGo=()=>{clearInterval(FZ.iv);FZ.l=0;FZ.at=Date.now();FZ.iv=setInterval(fzT,250)};
 FZ.go=fzGo;FZ.end=fzEnd;fzGo();document.addEventListener('visibilitychange',()=>{FZ.l=0});
 try{if((PerformanceObserver.supportedEntryTypes||[]).includes('long-animation-frame')){FZ.po=new PerformanceObserver(L=>{try{L.getEntries().forEach(e=>{if(e.duration<1000||FZ.la&&FZ.la.d>=e.duration)return;const s=(e.scripts||[]).slice().sort((a,b)=>b.duration-a.duration)[0];FZ.la={d:e.duration,n:s?String(s.sourceFunctionName||s.invoker||'').replace(/[^A-Za-z_.]/g,'').slice(0,24):''}})}catch(x){}});FZ.po.observe({type:'long-animation-frame'})}}catch(e){}
 grd({id:'fz_run',n:N,chk:()=>FZ.done||hid()||Date.now()-FZ.at<20000?'':'ตัวจับหน้าเกมค้างไม่เดิน',fix:fzGo});
})()}catch(e){console.error('BS341',e);try{bugLog('รอบ 341','ตัวกันของการเริ่มเกมไม่สำเร็จ '+(e&&e.message))}catch(x){}}
//#endregion [game 003160]
