/* ===== รอบ 322 ไฟล์ src/modern/systems/tiktokSystem.js TikTok ในรถ (ผู้บงการสั่ง 25 ธ.ค. 2569 17:47 "อยากให้โทรศัพท์สามารถแบบว่าเปิด tiktok ในรถได้" 17:48 "คนข้างๆรถก็ได้ยินเสียง"
   18:05 "อยากให้มันทำแบบว่าเล่นได้แบบสบายใจ เล่นได้แบบง่ายๆหน่อย" 18:08 "ทุกคนก็เลื่อนฟังได้เลื่อนเจอได้เหมือนกัน") กฎอยู่ที่ docs/rules/modern-world-add-r322.md
   1 ตัวเล่น (mkPl): ตัวเล่นฝังของ TikTok ตัวจริง (เอกสาร Embed Player ของ TikTok สั่งด้วย postMessage) เกมไม่ดึงไฟล์ ไม่เก็บคลิป ไม่ดัดเสียง หน้าตาเหมือนตัวเล่นของ YouTube ทุกคำสั่งที่ radioSystem.js เรียก
     จึงใช้นาฬิกาเพลง คนในรถได้ยินท่อนเดียวกัน คนข้างรถได้ยินตามระยะ แถบตัวเล่น และตัวซ่อมชุดเดียวกับเพลงในรถ ไม่มีของซ้ำ
     ความดัง: คำสั่ง setVolume ไม่อยู่ในเอกสารแต่ตัวเล่นจริงรับ (วัดบนหน้าเว็บของเกม 25 ธ.ค. 2569: เริ่มแบบปิดเสียง สั่งความดังแล้วเปิดเสียงให้เองที่ระดับนั้น สั่งค่าเดิมซ้ำไม่ตอบ) จึงไม่มีช่วงดังเต็มเสียง ถ้าวันหนึ่งไม่รับแล้ว noV บอก คนข้างนอกรถจะไม่ได้ยินคลิปนั้น คนในรถฟังได้ปกติ
   2 หน้า TikTok ในโทรศัพท์ (openP): เปิดแล้วเล่นทันที กด Enter ที่ คลิปถัดไป ไปเรื่อยๆ หรือกดลูกศรขวาซ้าย คลิปมาจากคลังของรอบ 323 (MW.sys.clip) คลิปจบแล้วต่อเองด้วยตัวต่อเพลงเดิม (NX)
   3 วางลิงก์ TikTok: ลิงก์เต็มอ่านรหัสได้เอง ลิงก์สั้นจากปุ่มคัดลอกลิงก์ในแอป เซิร์ฟเวอร์เปิดหาให้ (คำสั่ง link ของ server/src/clips.js) เล่นได้จริงแล้วเข้าคลังให้ทุกคน
   คัดลอกจากของเดิม (กฎเหล็กข้อ 10): ข่าวและคู่มือจาก clipLibSystem.js รอบ 323  ที่นั่ง ตัวเริ่มเพลง และตัวต่อเพลงเรียกของ radioSystem.js  หมวดและการค้นเรียกของคลังรอบ 323 ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const ORG='https://www.tiktok.com',PURL=ORG+'/player/v1/',PARM='?autoplay=1&loop=0&rel=0',TRE=/^\d{15,22}$/,CRE=/^[A-Za-z0-9._]{1,30}$/;
 const RDYMS=25000,DURMS=2500,VOLMS=4000,ERRMS=500,OFFMS=600000,MIX=['sh','hit','tt','sh','fun','hit'],HMAX=60,FMAX=5,MIXN='รวมคลิปฮิต',MIXG='all';/* MIXG ชื่อของหมวดรวมหลายหมวดในหน้านี้ ห้ามซ้ำกับหมวดจริงของคลัง (CATS ใน server/src/clip-rules.js) เดิมใช้ mix ซึ่งคือหมวด รวมเพลงยาว (B322-07) */
 const R={err:0,mk:0,load:0,msg:0,open:0,nx:0,pv:0,fail:0,link:0,lim:0};
 const bad=(w,e)=>{R.err++;MW.er('tiktok',w,e)};
 const tell=(t,f)=>{try{return MW.tell(t,f)}catch(e){return false}};
 const RD=()=>MW.sys.radio||null,CL=()=>{try{const c=MW.sys.clip;return c&&c.on()?c:null}catch(e){return null}};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const inPage=()=>{try{return mode==='menu'&&!!mn&&/^ph(tt|res|lib|cat|song)$/.test(String(mn.mw||''))}catch(e){return false}};
 const cut=(t,n)=>{const r=RD();return r&&r.cut?r.cut(t,n):String(t).slice(0,n)};
 /* ---------- ตัวเล่น ---------- */
 const LIM={t:0,n:0};/* TikTok บอกว่าเปิดถี่ไป: พักคลิป TikTok OFFMS คลังข้ามไปคลิปอื่นเอง */
 const lim=()=>Date.now()<LIM.t,CAN={noV:0};
 const TEXT={1001:'คลิปนี้ไม่มีแล้ว',1002:'คลิปนี้เจ้าของไม่ให้เปิดนอก TikTok',2001:'TikTok ขัดข้อง ลองคลิปอื่น',2005:'TikTok ให้พักก่อน ลองใหม่อีก 10 นาที',3001:'คลิปนี้เปิดในเครื่องนี้ไม่ได้',3002:'คลิปนี้เปิดในเครื่องนี้ไม่ได้',9001:'เปิด TikTok ไม่ได้ ตรวจอินเทอร์เน็ต'};
 const mkPl=(host,ev)=>{ev=ev||{};R.mk++;const now=()=>Date.now(),P={f:null,id:'',st:-1,sT:0,em:0,t:0,tT:0,d:0,v:100,wv:-1,av:-1,vT:0,mu:1,rdy:0,ss:0,lt:0,want:0,dead:0,er:0,eT:0,o:0};/* o 1 = เครื่องนี้ฟังจากข้างนอกรถ  v ระดับที่ต้องการ wv ที่สั่งไปล่าสุด av ที่ตัวเล่นตอบว่าใช้อยู่ */
  const say9=(type,value)=>{try{const w=P.rdy&&P.f&&P.f.contentWindow;if(!w)return false;const m={'x-tiktok-player':true,type};if(value!==undefined)m.value=value;w.postMessage(m,ORG);return true}catch(e){return false}};
  const call=(k,d)=>{try{if(!P.dead&&typeof ev[k]==='function')ev[k]({data:d,target:api})}catch(e){bad('ส่งสถานะตัวเล่น TikTok',e)}};
  const vol9=()=>Math.max(0,Math.min(100,Math.round(P.v))),pushV=()=>{if(!P.rdy)return;const v=vol9();if(v!==P.av&&(v!==P.wv||now()-P.vT>1000)){P.vT=now();P.wv=v;say9('setVolume',v)}if(P.mu&&(v===P.av||(CAN.noV&&!P.o)))say9('unMute')};/* เปิดเสียงเมื่อระดับถูกแล้วเท่านั้น ปรับระดับไม่ได้ เปิดให้เฉพาะคนในรถ */
  const drop=()=>{const f=P.f;P.f=null;P.rdy=0;if(f){try{f.src='about:blank'}catch(e){}try{f.remove()}catch(e){}}};
  const fail=c=>{if(P.er||!P.id)return;P.er=c;P.want=0;R.fail++;if(c===2005){LIM.t=now()+OFFMS;LIM.n++;R.lim++}drop();P.st=-1;call('onError',c)};
  /* TikTok บอกว่าเล่นก่อนบอกความยาว: รอความยาวไม่เกิน DURMS แล้วจึงบอกว่าเล่นแล้ว นาฬิกาเพลงและคลังจึงได้ความยาวจริง */
  const play1=()=>{if(P.st===1&&!P.em&&(P.d>0||now()-P.sT>DURMS)){P.em=1;call('onStateChange',1)}};
  const onMsg=e=>{try{if(P.dead||!P.f||!e||e.source!==P.f.contentWindow||e.origin!==ORG)return;const m=e.data;if(!m||typeof m!=='object'||m['x-tiktok-player']!==true)return;const v=m.value;R.msg++;
    if(m.type==='onPlayerReady'){if(P.rdy)return;P.rdy=1;pushV();if(P.ss>0)say9('seekTo',Math.round(P.ss));say9('play')}
    else if(m.type==='onStateChange'){const s=+v;if(!Number.isInteger(s)||s<-1||s>3||s===P.st)return;P.st=s;P.sT=now();P.em=0;if(s===1){P.tT=now();pushV();play1();if(!P.em)call('onStateChange',3)}else call('onStateChange',s)}
    else if(m.type==='onCurrentTime'){const c=v&&typeof v==='object'?+v.currentTime:NaN,d=v&&typeof v==='object'?+v.duration:NaN;if(Number.isFinite(c)&&c>=0){P.t=c;P.tT=now()}if(Number.isFinite(d)&&d>0&&d<43200)P.d=d;play1()}
    else if(m.type==='onMute'){P.mu=v===true||v===1?1:0}
    else if(m.type==='onVolumeChange'){if(Number.isFinite(+v)&&+v>=0){P.av=Math.round(+v);if(P.av===P.wv)CAN.noV=0;if(P.av!==vol9()||P.mu)pushV()}}
    else if(m.type==='onPlayerError'){const c=v&&typeof v==='object'?+v.errorCode:+v;fail(Number.isInteger(c)&&c>0?c:2001)}/* ตัวเล่นจริงส่ง onError เป็นเลขรวมมาก่อน แล้วส่งเหตุจริงใน onPlayerError ตามมาทันที */else if(m.type==='onError'){if(!P.eT)P.eT=now()}}catch(x){bad('อ่านข้อความจากตัวเล่น TikTok',x)}};
  window.addEventListener('message',onMsg);
  const api={kind:'t',P,
   loadVideoById:o=>{const id=String(o&&typeof o==='object'?o.videoId:o||'');if(P.dead||!TRE.test(id))return;drop();R.load++;Object.assign(P,{id,st:-1,sT:now(),em:0,t:0,tT:now(),d:0,wv:-1,av:-1,vT:0,mu:1,eT:0,ss:Math.max(0,+(o&&o.startSeconds)||0),lt:now(),want:1,er:0});
     const f=document.createElement('iframe');f.width='200';f.height='200';f.setAttribute('allow','autoplay; encrypted-media');f.setAttribute('tabindex','-1');f.setAttribute('title','เครื่องเล่น TikTok');f.style.cssText='border:0;width:200px;height:200px;display:block';f.src=PURL+id+PARM;host.appendChild(f);P.f=f},
   playVideo:()=>{P.want=1;say9('play')},pauseVideo:()=>{P.want=0;say9('pause')},stopVideo:()=>{P.want=0;P.id='';P.st=-1;P.em=0;drop()},
   seekTo:t=>{t=Math.max(0,+t||0);if(!P.rdy){P.ss=t;return}if(say9('seekTo',Math.round(t))){P.t=t;P.tT=now()}},
   setOut:o=>{P.o=o?1:0},setVolume:v=>{v=Math.max(0,Math.min(100,+v||0));P.v=v;pushV()},getVolume:()=>P.v,isMuted:()=>!!(P.rdy&&P.mu),unMute:()=>{pushV()},mute:()=>{say9('mute')},
   getPlayerState:()=>{const n=now();if(P.id&&!P.rdy&&!P.er&&n-P.lt>RDYMS)fail(9001);if(P.eT&&!P.er&&n-P.eT>ERRMS)fail(2001);play1();if(P.st===1&&P.wv>=0&&P.wv!==P.av&&n-P.vT>VOLMS&&n-P.sT>VOLMS&&!CAN.noV){CAN.noV=1;pushV()}return P.st===1&&!P.em?3:P.st},
   getCurrentTime:()=>{const c=P.st===1?P.t+(now()-P.tT)/1000:P.t;return P.d>0?Math.min(c,P.d):c},getDuration:()=>P.d,getVideoData:()=>({video_id:P.id,title:'',isLive:false}),
   getIframe:()=>P.f||host,destroy:()=>{P.dead=1;window.removeEventListener('message',onMsg);drop()}};
  return api};
 /* ---------- ลิงก์ ---------- คืน {v รหัส, c ชื่อบัญชี} หรือ {u ลิงก์สั้น} หรือ null */
 const linkOf=s=>{try{const L=String(s==null?'':s).split(/[\s<>"']+/);for(let i=0;i<L.length&&i<40;i++){let x=L[i].replace(/^[(\[{]+/,'').replace(/[)\]}.,;!?]+$/,'');if(!/^(?:https?:\/\/)?(?:[a-z]{1,4}\.)?tiktok\.com\//i.test(x))continue;if(!/^https?:\/\//i.test(x))x='https://'+x;
    let u;try{u=new URL(x)}catch(e){continue}const h=u.hostname.toLowerCase(),p=u.pathname;let m=/^\/@([A-Za-z0-9._]{1,30})\/(?:video|photo)\/(\d{15,22})(?:\/|$)/.exec(p);if(m)return{v:m[2],c:m[1]};
    m=/^\/(?:v|video|embed|embed\/v2|player\/v1)\/(\d{15,22})(?:\.html|\/|$)/.exec(p);if(m)return{v:m[1],c:''};m=/^\/(?:t\/)?([A-Za-z0-9]{6,16})\/?$/.exec(p);if(m&&(h==='vt.tiktok.com'||h==='vm.tiktok.com'||/^\/t\//.test(p)))return{u:(h==='vt.tiktok.com'||h==='vm.tiktok.com'?h+'/':'www.tiktok.com/t/')+m[1]}}return null}catch(e){return null}};
 /* ชื่อที่พูดและขึ้นเมนู: ชื่อบัญชีจากลิงก์ ลิงก์ที่ไม่บอกชื่อใช้เดือนที่ลงคลิป (อยู่ในรหัสของ TikTok เอง 32 บิตบนเป็นวินาที) ตรงกับที่เซิร์ฟเวอร์ตั้งให้ในคลัง (tkNm ของ server/src/clips.js) */
 const TMON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
 const nameT=(c,v)=>{if(CRE.test(String(c||'')))return 'TikTok ของ '+c;const t=TRE.test(String(v||''))?Math.floor(+v/4294967296)*1000:0;if(!(t>1451606400000&&t<Date.now()+86400000*2))return 'คลิป TikTok';const d=new Date(t+7*3600000);return 'คลิป TikTok '+TMON[d.getUTCMonth()]+' '+(d.getUTCFullYear()+543)};
 /* ---------- คลิปถัดไปและก่อนหน้า ---------- H คลิปที่ฟังไปแล้ว i ตำแหน่งที่ฟังอยู่ g หมวด nm ชื่อหมวด Q ผลค้นที่เหลือ (ฟังต่อจากคลิปที่เลือก) qn ชื่อของผลค้น mi ลำดับในหมวดรวม off หมวดที่ยังว่าง (ลองใหม่ทุก 5 นาที)
    n เลขคำสั่งล่าสุด (คำตอบที่มาช้าทิ้ง) row คลิปที่เปิดไม่ได้ติดกัน v on คลิปที่หน้านี้เปิดยังเล่นอยู่ rd เข้าหน้านี้จากเมนูเพลงในรถ (โลกที่ไม่มีโทรศัพท์) hold โทรศัพท์ยังเปิดอยู่ระหว่างรอผล ---------- */
 const PG={g:MIXG,nm:MIXN,Q:[],qn:'',H:[],i:-1,mi:0,off:{},n:0,row:0,dir:1,v:'',on:0,rd:0,hold:0};
 const MNO='คลังคลิปยังไม่พร้อม ลองใหม่อีกครั้ง',MSEAT='ต้องนั่งที่คนขับในรถของคุณก่อน';
 /* ผู้เล่นยังอยู่ที่เดิม: เดินอยู่ หรือยังอยู่ในหน้าของ TikTok (ปิดช่องพิมพ์แล้วเกมกลับไปที่เมนูเดิม ไม่ใช่โหมดเดิน จึงห้ามดูแค่โหมดเดิน B322-05) เปิดเมนูอื่นไปแล้วคำตอบที่มาช้าทิ้ง */
 const free=()=>{try{return typeof mode==='undefined'||mode==='play'||inPage()}catch(e){return true}};
 const isM=()=>{try{return typeof isMob!=='undefined'&&!!isMob}catch(e){return false}};
 const usable=x=>{const r=RD();return !!r&&r.okS(x)};
 const nextOf=async g=>{const C=CL();if(g===MIXG&&PG.Q.length)return PG.Q.shift();if(!C)return null;if(g!==MIXG){for(let k=0;k<8;k++){const x=await C.next(g,1);if(!x||usable(x))return x}return null}
   for(let k=0;k<MIX.length*2;k++){const q=MIX[PG.mi++%MIX.length];if((PG.off[q]||0)>Date.now()||(q==='tt'&&lim()))continue;const x=await C.next(q,1);if(usable(x))return x;PG.off[q]=Date.now()+300000}return null};
 const seat9=()=>{try{const r=RD();return r?r.seat():null}catch(e){return null}},own9=()=>{const s=seat9();return !!(s&&s.own)};
 /* เริ่มคลิป: ใช้ตัวเริ่มเพลงของรถ (เจ้าของรถเป็นเจ้าของนาฬิกา) เปิดเล่นต่อเองไว้เสมอ และปิดเล่นวนเพลงเก่า เพราะเปิดหน้า TikTok = อยากฟังของใหม่ไปเรื่อยๆ  fd 1 = คลิปที่เลื่อนมา เปิดไม่ได้ให้ข้ามเอง 0 = คลิปที่ผู้เล่นเลือกเจาะจง เปิดไม่ได้ให้บอกเหตุ */
 const start=(x,g,fd)=>{const r=RD();if(!r||!x||!own9())return false;if(r.CFG.lp||!r.CFG.nx){r.CFG.lp=0;r.CFG.nx=1;r.cfgSave()}if(!r.ownStart(x.v,x.t))return false;r.NX.ask=0;r.nxSrc(g||PG.g);const P=r.OW.pend;if(P){P.fd=fd?1:0;if(x.c)P.c=x.c}PG.v=x.v;PG.on=1;return true};
 const put=x=>{if(PG.i>=0&&PG.H[PG.i]&&PG.H[PG.i].v===x.v)return;PG.H=PG.H.slice(0,PG.i+1).concat([{s:x.s,v:x.v,t:x.t,c:x.c||'',d:x.d||0}]);if(PG.H.length>HMAX)PG.H=PG.H.slice(-HMAX);PG.i=PG.H.length-1};
 /* q 1 = พูดชื่อคลิปหลังข้อความของเมนู (เพิ่งเปิดหน้า) ไม่ใช่ = พูดชื่อคลิปทันที */
 const go=async(dir,q)=>{const id=++PG.n;let t=0;try{if(!own9()){tell(MSEAT,1);return false}const r=RD();PG.dir=dir;let x=null;
    if(dir<0){if(PG.i<=0){tell('ไม่มีคลิปก่อนหน้า',1);return false}R.pv++;x=PG.H[--PG.i]}
    else{R.nx++;if(PG.i<PG.H.length-1)x=PG.H[++PG.i];else{const n=r.NX.it;if(n&&r.NX.g===PG.g){r.NX.it=null;x={s:r.kdOf(n.v),v:n.v,t:n.t,c:'',d:Math.round((n.d||0)/1000)}}else{t=setTimeout(()=>{if(id===PG.n)tell('กำลังโหลด',1)},700);x=await nextOf(PG.g);clearTimeout(t);t=0;if(id!==PG.n)return false}
      if(!x){const C=CL();tell(C?C.msgOf(C.R.w9||'none'):MNO,1);return false}put(x)}}
    if(!start(x,PG.g,1))return false;tell(cut(x.t,60),q?0:1);return true}catch(e){if(t)clearTimeout(t);bad('เลื่อนคลิป',e);return false}};
 /* คลิปที่เลื่อนมาเปิดไม่ได้ (radioSystem.js onErr เรียก): เอาออกจากรายการ แล้วไปคลิปถัดไปให้เอง ไม่เกิน FMAX คลิปติดกัน คืน true = จัดการแล้ว false = ให้ระบบเพลงบอกเหตุและหยุด */
 const onFail=v=>{try{const back=PG.dir<0;let at=PG.i;PG.H=PG.H.filter((x,i)=>{if(x.v!==v)return true;if(i<=PG.i)at--;return false});PG.i=Math.min(at,PG.H.length-1);if(++PG.row>FMAX){PG.row=0;PG.on=0;return false}
   if(back&&PG.i>=0){const x=PG.H[PG.i];if(start(x,PG.g,1)){tell(cut(x.t,60));return true}}go(1);return true}catch(e){bad('ข้ามคลิป',e);return false}};
 /* เครื่องของเจ้าของได้ยินคลิปจริงแล้ว (ownCommit เรียก) ทุกคลิปที่เล่นเข้ารายการ กดก่อนหน้าจึงถอยได้เสมอ รวมคลิปที่เกมต่อให้เองและเพลงที่เปิดจากเมนูเพลงในรถ */
 const onPlay=(v,t,auto)=>{try{PG.row=0;const mine=v===PG.v;if(!mine&&!auto)PG.on=0;PG.v=v;const r=RD();if(r)put({s:r.kdOf(v),v,t:t||nameT('',v)})}catch(e){bad('จดคลิปที่ฟัง',e)}};
 /* ---------- หน้า TikTok ---------- */
 const live9=()=>{const r=RD();return !!(PG.on&&r&&(r.OW.pend||r.OW.on))};
 const setG=(g,nm)=>{PG.g=g;PG.nm=nm||MIXN;PG.Q=[];PG.H=PG.H.slice(0,PG.i+1)};/* ถอยหลังอยู่แล้วเลือกหมวดใหม่ คลิปถัดไปต้องเป็นของหมวดใหม่ ไม่ใช่คลิปเก่าที่ถอยผ่านมา (B322-06) */
 const busy=()=>{try{return (PG.hold===1&&mode==='input')||PG.hold>Date.now()}catch(e){return false}};/* โทรศัพท์ในเกมยังไม่ล็อกจอ ระหว่างพิมพ์และรอผลของหน้านี้ */
 const cats=()=>{const C=CL();if(!C){tell(MNO,1);return}PG.hold=Date.now()+9000;
   C.openCats({title:'เลือกหมวด',ph:1,can:own9,back:()=>openP({q:1,a:'g'}),top:[{t:MIXN,f:()=>{setG(MIXG,MIXN);openP({q:1});go(1,1)}}],pick:(x,g,name)=>{setG(g,name);put(x);const k=start(x,g,1);openP({q:1});if(k)tell(cut(x.t,60))},go:(g,name)=>{setG(g,name);openP({q:1});go(1,1)}},PG.g)};
 const playL=(v,c)=>{const x={s:'t',v,t:nameT(c,v),c:c||'',d:0};put(x);const k=start(x,PG.g,0);if(k&&free()){openP({q:1});tell('กำลังเปิด '+x.t)}};
 /* l จาก linkOf: ลิงก์เต็มเปิดเลย ลิงก์สั้นให้เซิร์ฟเวอร์หาก่อนว่าชี้ไปคลิปไหน */
 const openL=l=>{try{if(!l||!own9())return;R.link++;if(l.v){playL(l.v,l.c);return}const C=CL(),id=++PG.n;if(!C){tell(MNO,1);return}tell('กำลังเปิด',1);PG.hold=Date.now()+9000;
   C.call({a:'link',u:l.u},9000).then(o=>{if(id!==PG.n||!own9()||!free())return;if(o&&o.ok===1&&TRE.test(String(o.v))){playL(o.v,CRE.test(String(o.c||''))?o.c:'');return}openP({q:1,a:'l'});tell(o&&(o.w==='bad'||o.w==='gone')?'ลิงก์นี้ไม่ใช่คลิป หรือคลิปถูกลบแล้ว':o&&(o.w==='slow'||o.w==='off')?C.msgOf(o.w):'เปิดลิงก์ไม่ได้ตอนนี้ ลองใหม่')}).catch(e=>bad('เปิดลิงก์สั้น',e))}catch(e){bad('เปิดลิงก์',e)}};
 const doLink=()=>{try{PG.hold=1;ask('วางลิงก์ TikTok',s=>{try{PG.hold=0;if(!own9())return;if(!String(s||'').trim()){openP({q:1,a:'l'});return}const l=linkOf(s),r=RD();if(l){openL(l);return}const y=r&&r.vidOf(s);if(y){r.openY(y);return}openP({q:1,a:'l'});tell('ลิงก์ไม่ถูก ใช้ปุ่มคัดลอกลิงก์ใน TikTok')}catch(e){bad('วางลิงก์ TikTok',e)}},{ok:'เปิดคลิป'})}catch(e){bad('ช่องวางลิงก์ TikTok',e)}};
 /* ค้นหา: ตัวค้นเดียวกับเมนูเพลงในรถ (คลังก่อน แล้วข้างนอก) เลือกคลิปแล้ว คลิปถัดไป คือผลค้นตัวถัดไป หมดแล้วกลับไปรวมคลิปฮิต */
 const playRes=(L,i,q)=>{const r=RD(),A=L.map(x=>({s:r.kdOf(x.v),v:x.v,t:x.t||'คลิปไม่มีชื่อ',c:'',d:0}));setG(MIXG,MIXN);PG.Q=A.slice(i+1);PG.qn=cut('ผลค้น '+q,28);r.NX.it=null;r.NX.t=0;put(A[i]);const k=start(A[i],MIXG,1);openP({q:1});if(k)tell(cut(A[i].t,60))};
 const resM=(q,o)=>{PG.hold=0;const r=RD(),L=(o&&Array.isArray(o.items)?o.items:[]).filter(x=>x&&r.vOk(x.v));if(!L.length){openP({q:1,a:'s'});tell((o&&o.msg)||'ไม่พบคลิป');return}
   menu(cut('ผลค้น '+q,40),L.map((x,i)=>({t:r.nm(cut(x.t||'คลิปไม่มีชื่อ',56)+(x.ch?' ช่อง '+cut(x.ch,18):'')),i})).concat(o.more?[{t:'หาเพิ่มจากข้างนอก',far:1}]:[]),{mw:'phres',back:()=>openP({q:1,a:'s'}),backT:'กลับหน้า TikTok',ent:x=>{try{if(!x)return;if(!own9()){shut();tell(MSEAT,1);return}if(x.far){shut();seek9(q,1);return}playRes(L,x.i,q)}catch(e){bad('เลือกจากผลค้น',e)}}})};
 const seek9=(q,far)=>{const r=RD(),id=++PG.n;tell('กำลังค้น',1);PG.hold=Date.now()+12000;r.find(q,far).then(o=>{if(id!==PG.n||!free()||!own9())return;resM(q,o)}).catch(e=>bad('ค้นคลิป',e))};
 const doFind=()=>{try{PG.hold=1;ask('พิมพ์ชื่อเพลงหรือคลิป',s=>{try{PG.hold=0;const r=RD(),q=r?r.nq(s):'';if(!own9())return;if(!q){openP({q:1,a:'s'});return}seek9(q)}catch(e){bad('ค้นหาในหน้า TikTok',e)}},{ok:'ค้นหา'})}catch(e){bad('ช่องค้นหาในหน้า TikTok',e)}};
 const ent=x=>{try{if(!x)return;const r=RD(),a=x.a;if(!own9()||!r){shut();tell(MSEAT,1);return}
   if(a==='n')go(1);else if(a==='p')go(-1);else if(a==='s')doFind();else if(a==='g')cats();else if(a==='l')doLink();else if(a==='x'){shut();PG.n++;PG.on=0;r.ownStop()}else if(a==='v')r.openM({a:'v-',back:()=>openP({q:1,a:'v'})})}catch(e){bad('เลือกในหน้า TikTok',e)}};
 const rows=()=>[{t:'คลิปถัดไป',a:'n'},{t:'คลิปก่อนหน้า',a:'p'},{t:'ค้นหา',a:'s'},{t:'เลือกหมวด ตอนนี้ '+cut(PG.Q.length?PG.qn:PG.nm,30),a:'g'},{t:'วางลิงก์ TikTok',a:'l'},{t:'หยุดเล่น',a:'x'},{t:'ปรับเสียงและอื่นๆ',a:'v'}];
 const home=()=>{const F=MW.sys.phone,r=RD();if(PG.rd&&r){r.openM({a:'tt'});return}if(F&&F.open)F.open(1,'tt');else shut()};
 /* q = กลับมาหน้านี้ ไม่เริ่มคลิปใหม่  a = เปิดที่บรรทัดนั้น  rd = เข้าจากเมนูเพลงในรถ
    ลูกศรขวาไปคลิปถัดไป ลูกศรซ้ายถอยกลับ เฉพาะคีย์บอร์ด บนโทรศัพท์แตะบรรทัดแล้วทำเลย (เมนูที่มี lr บนโทรศัพท์ขึ้นหน้าย่อยเรื่องวิญญาณอาวุธ จึงต้องปิดด้วย lrOk) */
 const openP=o=>{try{o=o||{};const s=seat9();PG.hold=0;if(!s){shut();tell('ขึ้นรถของคุณก่อน แล้วเปิด TikTok ฟังได้เลย',1);return false}if(!s.own){shut();tell('คนขับเป็นคนเลือกคลิป',1);return false}if(!CL()){shut();tell(MNO,1);return false}
   R.open++;if(!o.q)PG.rd=o.rd?1:0;const it=rows();menu('TikTok',it,{mw:'phtt',i:Math.max(0,it.findIndex(x=>x.a===o.a)),ent,back:home,backT:'กลับ',lr:a=>{go(a==='right'?1:-1)},lrOk:()=>!isM()});if(!o.q&&!live9())go(1,1);return true}catch(e){bad('เปิดหน้า TikTok',e);return false}};
 const noPh=()=>{try{const F=MW.sys.phone;return !(MW.inMw&&F&&F.hasPhone&&F.hasPhone())}catch(e){return true}};/* ที่นี่เปิดโทรศัพท์ในเกมไม่ได้ */
 const phT=()=>({t:'TikTok'+(own9()?'':' ฟังได้ตอนขับรถ'),a:'tt'});
 /* ---------- ข่าวและคู่มือ (คัดลอกแบบรอบ 323) ---------- */
 const TT322='TikTok ในรถ และเสียงใหม่ รอบ 322',H322='รอบ 322: เปิด TikTok ในรถจากโทรศัพท์ และเสียงรถไฟฟ้าของจริง';
 const NB322=['นั่งที่คนขับในรถของคุณ เปิดโทรศัพท์ กด C แล้วเลือก TikTok คลิปเล่นทันที','กด Enter ที่ คลิปถัดไป ไปเรื่อยๆ หรือกดลูกศรขวา ลูกศรซ้ายถอยกลับ','คลิปจบแล้วเล่นคลิปต่อไปให้เอง มีทั้งคลิปสั้น เพลงเต็มเพลง ตลก และเรื่องผี','คนในรถได้ยินคลิปเดียวกัน คนที่ยืนข้างรถก็ได้ยิน ดังเบาตามระยะ','เจอคลิปดีใน TikTok กดคัดลอกลิงก์ แล้ววางในเกม คลิปนั้นเข้าคลังให้ทุกคนฟังด้วย','รถไฟฟ้ามีเสียงของจริง ได้ยินรถเข้าสถานี เสียงเตือนก่อนประตูปิด และตอนรถออก คนข้างในกับคนข้างนอกได้ยินคนละแบบ','ประตูร้านสะดวกซื้อ กริ่งหน้าร้าน และไฟเลี้ยวรถ เปลี่ยนเป็นเสียงใหม่','ประกาศโดย รักษ์ขนม'];
 const GD322=['ขึ้นรถของคุณ นั่งที่คนขับ เปิดโทรศัพท์ แล้วเลือก TikTok','คลิปถัดไป คลิปก่อนหน้า อยู่บนสุด กดซ้ำได้เรื่อยๆ','คอมพิวเตอร์กดลูกศรขวาไปคลิปถัดไป ลูกศรซ้ายถอยกลับ ในหน้า TikTok','ค้นหา พิมพ์ชื่อเพลงหรือชื่อคลิป ไม่มีในคลังเกมหาข้างนอกให้','เลือกหมวด มีคลิปสั้น เพลงฮิต ลูกทุ่ง ตลก เรื่องผี และอีกหลายหมวด','วางลิงก์ ในแอป TikTok กดแชร์ เลือกคัดลอกลิงก์ แล้ววางในช่องของเกม','ปรับเสียงและอื่นๆ เปิดเมนูเพลงในรถ เบาลง ดังขึ้น แจ้งคลิปไม่เหมาะ','ปิดเมนูแล้วคลิปยังเล่นต่อ ขับรถไปฟังไปได้','คลิปส่วนใหญ่ในคลังมาจาก YouTube คลิปของ TikTok มาจากลิงก์ที่ผู้เล่นวาง','คลิปหนึ่งใช้อินเทอร์เน็ตราว 3 ถึง 10 เมกะไบต์ ทั้งเครื่องคนขับและเครื่องคนที่ได้ยิน ใช้ไวไฟจะสบายกว่า','ไม่อยากได้ยินเพลงจากรถคันอื่น กด F6 เลือกหมวดเสียง แล้วปิด เพลงจากรถรอบตัว','ผู้โดยสารได้ยินคลิปเดียวกัน แต่คนขับเป็นคนเลือก','คนข้างรถได้ยินดังเบาตามระยะ เครื่อง iPhone และ iPad ได้ยินเฉพาะตอนนั่งในรถ','ปิด TikTok เลือก หยุดเล่น'];
 const old=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<322},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),nGet=()=>NEWS.find(n=>n&&n.gd==='r322'),nTop=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old(n)?n.id:0));
 const nPut=()=>{if(!rdy())return 0;newsFix();const o=nGet(),mx=nTop(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-25',c:[C_SYS],gd:'r322',h:H322,b:NB322.slice()});return 1};
 const gOpen=()=>menu('คู่มือ '+TT322,GD322.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'ttguide',ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r322!==gOpen){G0.r322=gOpen;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT322)){GX.push([TT322,GD322.slice()]);f++}return f};
 const newsOk=()=>{if(!rdy())return true;const n=nGet();return !!n&&n.id>nTop(n)};
 const T0=Date.now(),NT={t:0};
 /* ---------- ตัวตรวจ ---------- */
 const selfT=()=>{const o=[],T=(c,w)=>{if(!c)o.push(w)};try{const V='7324662138297994503',e=(s,v,c,u)=>{const l=linkOf(s);return !!l&&(l.v||'')===v&&(l.c||'')===c&&(l.u||'')===(u||'')};
   T(e('https://www.tiktok.com/@some.user_1/video/'+V+'?is_from_webapp=1',V,'some.user_1')&&e('ดูนี่ https://m.tiktok.com/@a/photo/'+V+' สนุก',V,'a')&&e('https://www.tiktok.com/player/v1/'+V,V,'')&&e('tiktok.com/@b/video/'+V,V,'b')&&e('https://m.tiktok.com/v/'+V+'.html',V,''),'อ่านลิงก์เต็มของ TikTok ผิด');
   T(e('https://vt.tiktok.com/ZSabc1234/','','','vt.tiktok.com/ZSabc1234')&&e('https://vm.tiktok.com/ZMabc1234','','','vm.tiktok.com/ZMabc1234')&&e('https://www.tiktok.com/t/ZTabc1234/','','','www.tiktok.com/t/ZTabc1234'),'อ่านลิงก์สั้นของ TikTok ผิด');
   T(linkOf('https://eviltiktok.com/@a/video/'+V)===null&&linkOf('https://tiktok.com.evil.com/@a/video/'+V)===null&&linkOf('https://www.tiktok.com/foryou')===null&&linkOf('https://www.tiktok.com/@a/video/12')===null&&linkOf('')===null&&linkOf(null)===null&&linkOf('https://youtu.be/dQw4w9WgXcQ')===null,'รับลิงก์ที่ไม่ใช่ TikTok');
   T(nameT('abc.d')==='TikTok ของ abc.d'&&nameT('<b>')==='คลิป TikTok'&&nameT('')==='คลิป TikTok'&&nameT('','7324662138297994505')==='คลิป TikTok ม.ค. 2567'&&nameT('','123456789012345')==='คลิป TikTok','ชื่อคลิปที่วางลิงก์ผิด');T(Object.keys(TEXT).every(k=>TEXT[k]&&TEXT[k].length<=60)&&rows().every(x=>x.t&&x.t.length<=80),'ข้อความของ TikTok ว่างหรือยาวเกิน');
   T([TT322,H322].concat(NB322,GD322).every(t=>t&&t.length<=120&&!/undefined|NaN|ผู้พัฒนา/.test(t)),'ข้อความข่าวหรือคู่มือรอบ 322 ผิด')}catch(e){o.push('ตัวตรวจพัง '+e.message)}return o};
 const pgOk=()=>{const r=RD();return Array.isArray(PG.H)&&PG.H.length<=HMAX&&Number.isInteger(PG.i)&&PG.i>=-1&&(PG.H.length?PG.i<PG.H.length:PG.i===-1)&&Array.isArray(PG.Q)&&PG.Q.length<=60&&PG.H.concat(PG.Q).every(x=>x&&typeof x.t==='string'&&!!x.t&&(!r||r.vOk(x.v)))&&/^[a-z0-9]{2,5}$/.test(PG.g)&&!!PG.nm};
 const oneF=()=>{try{const L=document.querySelectorAll('iframe[src^="'+PURL+'"]');return L.length<=1&&Array.from(L).every(f=>f.getAttribute('tabindex')==='-1'&&!!f.getAttribute('title')&&!!f.closest('#carsong268'))}catch(e){return true}};
 const tick=now=>{if(now-NT.t<2000)return;NT.t=now;if(MW.started&&now-T0>9000){nPut();gPut()}if(inPage()&&!own9()){shut();tell('ลงจากรถแล้ว ปิดหน้า TikTok')}};
 MW.reg('tiktok',{R,PG,LIM,CAN,TEXT,TRE,MIX,MIXG,mkPl,lim,noV:()=>CAN.noV===1,linkOf,nameT,nextOf,start,put,go,onFail,onPlay,openP,openL,cats,doLink,doFind,resM,playRes,playL,rows,phT,noPh,own9,setG,home,busy,live9,selfT,pgOk,oneF,TT322,H322,NB322,GD322,nPut,gOpen,gPut,newsOk,
  tick,init:()=>{gPut()},leave:()=>{},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน TikTok: '+w))}catch(e){is.push('โลกปัจจุบัน TikTok: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'tiktok'},o||{}));
 R9('tt_page322','รายการคลิปที่เลื่อนฟังในหน้า TikTok ถูกรูป ตำแหน่งอยู่ในรายการ (รอบ 322)',pgOk,()=>{PG.H=[];PG.i=-1;PG.Q=[];if(!/^[a-z0-9]{2,5}$/.test(PG.g)||!PG.nm)setG(MIXG,MIXN)},{g:2000});
 R9('tt_one322','ตัวเล่น TikTok มีกรอบเดียว อยู่ในแถบเพลงในรถ ไม่อยู่ในลำดับปุ่ม Tab และมีชื่อให้ตัวอ่านหน้าจอ (รอบ 322)',oneF,()=>{try{document.querySelectorAll('iframe[src^="'+PURL+'"]').forEach(f=>f.remove())}catch(e){}const r=RD();if(r)r.plKill(1)},{g:2500});
 R9('tt_news322','ข่าวและคู่มือรอบ 322 อยู่ครบ (รอบ 322)',()=>!MW.started||Date.now()-T0<25000||newsOk()&&!!window.__GOPEN&&window.__GOPEN.r322===gOpen,()=>{nPut();gPut()},{g:4000});
 R9('tt_self','ตัวอ่านลิงก์และข้อความของ TikTok ถูกต้อง (รอบ 322)',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R322 tiktok',e);try{bugLog('รอบ 322','ระบบ TikTok ในรถตั้งไม่สำเร็จ '+e)}catch(x){}}
