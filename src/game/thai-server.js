// thai-server.js ตัวตรวจ ตัวซ่อม และตัวตรวจตอนเริ่ม ของตัวเลือกเซิร์ฟเวอร์ไทย (รอบ 267 ผู้บงการสั่ง 22 ธ.ค. 2569 17:28 อยากให้เกมมีเซิร์ฟเวอร์ไทยรับคนได้ 200 ถึง 300 คน)
// ตัวเลือกเซิร์ฟเวอร์อยู่ที่ security-guard.js ส่วน loader 000040 (window.__TH267) ตัวเชื่อมอยู่ที่ thai-db.js โปรแกรมเซิร์ฟเวอร์อยู่ที่ server/
// หน้าที่ 1: ตรวจว่าตัวเลือกอยู่ในสภาพถูกต้อง ซ่อมค่าที่เพี้ยน และเมื่อเซิร์ฟเวอร์ไทยหลุดนานเกิน 1 นาที จดไว้ให้การเปิดเกมครั้งถัดไปใช้ Firebase ทันที (ไม่ต้องรอลองเชื่อม)
// หน้าที่ 2 (สลับไปเซิร์ฟเวอร์สำรองเอง): เกมมีกติกาเดิมรอบ 178 ว่าเชื่อมเซิร์ฟเวอร์ไม่ได้เกิน 20 วินาทีให้ตัดผู้เล่นออกไว้ก่อน (หน้าหยุดเกม net) แล้วพากลับเองเมื่อเชื่อมได้
//   ถ้าเซิร์ฟเวอร์ไทยล่มจริง (หลุดเกิน 30 วินาที หน้าเว็บเกมยังเปิดได้ แต่หน้าสถานะของเซิร์ฟเวอร์ไทยไม่ตอบ) ไฟล์นี้จดให้ข้ามเซิร์ฟเวอร์ไทย 10 นาที แล้วพากลับเข้าเกมด้วยทางเดิมของหน้าหยุดเกม (haltGo) เกมจึงกลับมาเล่นต่อบน Firebase เอง
//   ถ้าอินเทอร์เน็ตของผู้เล่นหลุดเอง (หน้าเว็บเกมเปิดไม่ได้) ไม่ทำอะไร ปล่อยให้กติกาเดิมพากลับเมื่อเน็ตมา ข้อความที่พูดใช้ข้อความเดิมของเกม ไม่มีข้อความใหม่

//#region [game 002800] รอบ 267 เซิร์ฟเวอร์ไทย: ตัวตรวจ CHK ตัวซ่อม และตัวตรวจตอนเริ่ม ของตัวเลือกเซิร์ฟเวอร์ | TH267 thaiState ipo_th267_skip
{const T267=()=>window.__TH267,FBB267='https://wongtragoon-6123-default-rtdb.firebaseio.com';
 const st267=()=>{try{const T=T267();return T&&T.on&&T.m&&typeof T.m.thaiState==='function'?T.m.thaiState():null}catch(e){return null}};
 HOOK.th267=()=>{const T=T267(),s=st267();return{set:!!(T&&T.url),on:!!(T&&T.on),up:!!(s&&s.up),err:T?String(T.err||''):'',re:s?s.reconnects|0:0,downMs:s?s.downMs|0:0}};/* สถานะย่อ ใช้กับตัวตรวจและชุดทดสอบ */
 CHK.push(()=>{const o=[];try{const T=T267();if(!T||typeof T.db!=='function'||typeof T.want!=='function'){o.push('รอบ 267: ตัวเลือกเซิร์ฟเวอร์หาย');return o}
   if(typeof T.url!=='string'||(T.url&&!/^https:\/\//.test(T.url)))o.push('รอบ 267: ที่อยู่เซิร์ฟเวอร์ไทยผิดรูป');
   if(T.on){if(!T.m||typeof T.m.thaiState!=='function')o.push('รอบ 267: ใช้เซิร์ฟเวอร์ไทยอยู่แต่ตัวเชื่อมหาย');if(T.base!==T.url)o.push('รอบ 267: ที่อยู่ทางสำรองของเซฟไม่ตรงกับเซิร์ฟเวอร์ที่ใช้อยู่');
    const s=st267();if(s&&!s.up&&s.downMs>90000)o.push('รอบ 267: เซิร์ฟเวอร์ไทยหลุดนานเกิน 90 วินาที');if(s&&s.pending>300)o.push('รอบ 267: คำขอค้างที่เซิร์ฟเวอร์ไทยมากผิดปกติ '+s.pending)}
   else if(T.base!==FBB267)o.push('รอบ 267: ไม่ได้ใช้เซิร์ฟเวอร์ไทย แต่ที่อยู่ทางสำรองของเซฟไม่ใช่ของเดิม')}catch(e){o.push('รอบ 267: ตัวตรวจเซิร์ฟเวอร์ไทยทำงานพลาด')}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const T=T267();if(!T)return;
   if(!T.on&&T.base!==FBB267){T.base=FBB267;fx.push(['th267b','ที่อยู่ทางสำรองของเซฟเพี้ยน ตั้งกลับเป็นของเดิม'])}
   if(T.on&&T.url&&T.base!==T.url){T.base=T.url;fx.push(['th267u','ที่อยู่ทางสำรองของเซฟไม่ตรงกับเซิร์ฟเวอร์ที่ใช้อยู่ ตั้งใหม่'])}
   const s=st267();if(s&&!s.up&&s.downMs>60000){try{if(!(Date.now()<+(localStorage.getItem('ipo_th267_skip')||0))){localStorage.setItem('ipo_th267_skip',String(Date.now()+600000));fx.push(['th267s','เซิร์ฟเวอร์ไทยหลุดนานเกิน 1 นาที เปิดเกมครั้งถัดไปใช้เซิร์ฟเวอร์สำรอง'])}}catch(e){}}});
 /* สลับไปเซิร์ฟเวอร์สำรองเองเมื่อเซิร์ฟเวอร์ไทยล่มจริง (ดูหัวไฟล์ หน้าที่ 2) ตรวจทุก 5 วินาทีเฉพาะตอนอยู่หน้าหยุดเกมเพราะเชื่อมต่อไม่ได้ */
 const SW267={busy:0,n:0,done:0,last:''};HOOK.sw267=()=>{let prev='';try{prev=String(sessionStorage.getItem('ipo_sw267')||'')}catch(e){}return {busy:SW267.busy,n:SW267.n,done:SW267.done,last:SW267.last,prev}};/* prev = บันทึกการสลับครั้งล่าสุดของแท็บนี้ (เวลา|ผลตรวจ) อยู่ข้ามการโหลดหน้าใหม่ ใช้ตรวจสอบย้อนหลัง */
 const to267=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),ms))]);
 setInterval(()=>{try{const T=T267(),H=window.__HALTED;if(!T||!T.on||!T.url||!H||H.why!=='net'||H.go||H.auto||SW267.busy)return;const s=st267();if(!s||s.up||s.downMs<30000)return;if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
   SW267.busy=1;SW267.n++;
   Promise.all([to267(fetch(location.pathname+'?net267='+Date.now(),{method:'HEAD',cache:'no-store'}),6000).then(r=>!!(r&&r.ok),()=>false),to267(fetch(T.url+'/status',{cache:'no-store'}),6000).then(r=>!!(r&&r.ok),()=>false)]).then(r=>{
    const H2=window.__HALTED;SW267.last='w'+(r[0]?1:0)+'t'+(r[1]?1:0);/* w1 = หน้าเว็บเกมเปิดได้ t1 = เซิร์ฟเวอร์ไทยตอบ สลับเมื่อ w1t0 เท่านั้น */if(!r[0]||r[1]||!H2||H2!==H||H2.go||H2.auto){SW267.busy=0;return}
    try{localStorage.setItem('ipo_th267_skip',String(Date.now()+600000))}catch(e){}
    H2.auto=1;SW267.done=Date.now();try{sessionStorage.setItem('ipo_sw267',SW267.done+'|'+SW267.last)}catch(e){}say('เชื่อมต่อได้แล้ว กำลังพากลับเข้าเกม',1);setTimeout(()=>{try{haltGo()}catch(e){try{location.reload()}catch(x){}}},1500)}).catch(()=>{SW267.busy=0})}catch(e){SW267.busy=0}},5000);
 /* ตัวกดสลับเซิร์ฟเวอร์ (ผู้บงการสั่ง 23 ธ.ค. 2569 04:05): เปิดจากเมนู F6 รายการ เซิร์ฟเวอร์ไทย ทดลอง ที่เดียว รายการแรกคือยกเลิก กันกดพลาด เลือกแล้วจดไว้ในเครื่อง ส่งเซฟ แล้วโหลดเกมใหม่ */
 A.th267=function(){const T=T267();if(!T||!T.url)return say('ยังไม่เปิดให้ลองเซิร์ฟเวอร์ไทย');let opt=false;try{opt=localStorage.getItem('ipo_th267')==='1'}catch(e){}
  const now=T.on?'ตอนนี้ใช้เซิร์ฟเวอร์ไทย':opt?'เลือกเซิร์ฟเวอร์ไทยไว้ แต่ตอนนี้ใช้เซิร์ฟเวอร์เดิม':'ตอนนี้ใช้เซิร์ฟเวอร์เดิม';
  menu('เซิร์ฟเวอร์ไทย ทดลอง',[{t:'ยกเลิก '+now,x:1},{t:opt?'กลับไปเซิร์ฟเวอร์เดิม เกมจะโหลดใหม่':'ลองเซิร์ฟเวอร์ไทย เกมจะโหลดใหม่ ระหว่างลองอย่าเติมเกมหรือส่งของมีค่า',go:1}],
   {ent:x=>{mode='play';mn=null;if(!x.go)return say('ยกเลิก');try{if(opt)localStorage.removeItem('ipo_th267');else{localStorage.setItem('ipo_th267','1');localStorage.removeItem('ipo_th267_skip')}}catch(e){return say('เครื่องนี้จดค่าไม่ได้ สลับไม่ได้')}
    try{save()}catch(e){}try{if(typeof window.__CLOUD_FLUSH==='function')window.__CLOUD_FLUSH(true)}catch(e){}say(opt?'กลับเซิร์ฟเวอร์เดิม กำลังโหลดเกมใหม่':'ไปเซิร์ฟเวอร์ไทย กำลังโหลดเกมใหม่',1);
    setTimeout(()=>{try{location.replace(location.pathname)}catch(e){try{location.reload()}catch(x){}}},2500)}})};
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const T=T267();if(!T||typeof T.db!=='function'||typeof T.want!=='function')is.push('รอบ 267: ตัวเลือกเซิร์ฟเวอร์หาย');else if(typeof T.url!=='string'||(T.url&&!/^https:\/\//.test(T.url)))is.push('รอบ 267: ที่อยู่เซิร์ฟเวอร์ไทยผิดรูป');else if(typeof T.fb!=='string'||T.fb!==FBB267)is.push('รอบ 267: ที่อยู่ Firebase ของตัวเลือกเซิร์ฟเวอร์ผิด');if(typeof A.th267!=='function')is.push('รอบ 267: ตัวกดสลับเซิร์ฟเวอร์ในเมนู F6 หาย');if(typeof haltGo!=='function')is.push('รอบ 267: ทางพากลับเข้าเกมของหน้าหยุดเกมหาย สลับเซิร์ฟเวอร์สำรองเองไม่ได้')}catch(e){is.push('รอบ 267: ตัวตรวจตอนเริ่มของเซิร์ฟเวอร์ไทยพลาด')}});
}
//#endregion [game 002800]
