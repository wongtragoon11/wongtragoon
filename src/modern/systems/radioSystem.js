/* ===== รอบ 268 ไฟล์ src/modern/systems/radioSystem.js เพลงในรถ (ผู้บงการสั่ง 22 ธ.ค. 2569 18:48 "คนในรถต้องได้ยินเพลงเต็มเสียง ชัด เป็นสเตอริโอ ... ทำให้สมบูรณ์แบบ ไปศึกษามาดีๆ"
   18:50 "ไปเช็คของเขามาด้วย ของเขาเคยผิดพลาดตรงไหนบ้าง บ้านเราห้ามผิดพลาดแบบเขาเด็ดขาด" 18:56 "ต้องมีที่ปรับเอาเสียงเพลงลงด้วย" 19:39 "อยากได้ไม่จำกัด" กฎและบทเรียนอยู่ที่ docs/rules/modern-world-add-r268.md)
   1 เพลงเล่นผ่านตัวเล่นแบบฝังของ YouTube ตัวจริง (ทางที่ข้อตกลงของ YouTube อนุญาต) เกมไม่ดึงไฟล์เสียง ไม่เก็บเพลง ไม่ใส่ตัวกรองเสียง เสียงจึงเต็ม ชัด และเป็นสเตอริโอเท่ากับฟังใน YouTube
     กรอบตัวเล่นต้องมองเห็นได้ขนาดไม่ต่ำกว่า 200 x 200 จุด ห้ามมีอะไรบัง มีตัวเล่นที่เล่นอยู่ได้ทีละตัว (ข้อกำหนดของ YouTube) เกมจึงวางไว้มุมขวาบนของหน้าเกมเฉพาะตอนมีเพลง
   2 คนขับ (เจ้าของรถ นั่งที่คนขับ) เป็นคนเลือกเพลง: ค้นชื่อเพลง เพลงฮิตตอนนี้ วางลิงก์ หรือเพลงที่เคยเปิด คนในรถคันเดียวกันได้ยินเพลงเดียวกันท่อนเดียวกัน คนนอกรถไม่ได้ยิน
     นาฬิกาของเพลง (t0) เริ่มนับตอนเครื่องคนขับได้ยินเพลงจริง ไม่ใช่ตอนกดปุ่ม คนที่ขึ้นรถทีหลังเข้ามาที่ท่อนเดียวกัน ลงจากรถเพลงในเครื่องตัวเองหยุด คนที่ยังนั่งอยู่ได้ยินต่อ
   3 ข้อมูลของเพลงหนึ่งคันอยู่ที่ mapchat/mwradio/{รหัสเจ้าของรถ} = {n ชื่อเจ้าของ, m 'y1|รหัสวิดีโอ|t0|ความยาวมิลลิวินาที|เล่นวน|เวลาหมดสัญญาของรถ|เลขรอบการเล่น', tt ชื่อเพลง, t เวลาเซิร์ฟเวอร์}
     ใช้ช่องฐานข้อมูลเดิม (กฎ mapchat เดิม ไม่ต้องวางกฎใหม่ แบบเดียวกับ mwcar mwride) ผู้โดยสารฟังเฉพาะแถวของเจ้าของรถคันที่นั่ง เจ้าของเขียนเฉพาะตอนเปลี่ยนเพลง และย้ำทุก 10 นาที
     ตัวตนของวิทยุ = รหัสเจ้าของรถ + เวลาหมดสัญญาของรถคันนั้น เพลงจึงไม่มีทางไปดังในรถคันอื่น
   4 ผลค้นจำร่วมกันทั้งเกมที่ mapchat/ys1_{แฮชของคำค้น}/{รหัสคนค้น} = {n,m 's1|รหัสวิดีโอ...ไม่เกิน 10',tt คำค้น,t} อายุ 30 วัน (ข้อกำหนดของ YouTube เรื่องเก็บข้อมูล) และจำในเครื่อง 7 วัน
     การค้นของ YouTube ให้ฟรีวันละ 100 ครั้งทั้งเกม คำค้นที่เคยมีคนค้นแล้วจึงไม่นับ ส่วนเพลงฮิตตอนนี้และการอ่านชื่อเพลงใช้โควตาอีกก้อน (วันละ 10,000 หน่วย)
   5 ค่าของเครื่อง (ความดัง ปิดเพลงเครื่องนี้ เล่นวน เพลงที่เคยเปิด 200 เพลงพร้อมความยาว รอบ 270) เก็บในเครื่อง ไม่ใช้ช่องเซฟ เซฟเก่าจึงไม่เกี่ยว
   ปุ่ม: นั่งในรถ กด 9 เปิดเมนูเพลงในรถ (ปุ่มเดียว เมนูเดียว) ผูกครบ คีย์บอร์ด แผงปุ่มสัมผัส (ปุ่ม 9 เดิม) และปุ่มตามสถานการณ์ในเมนูโทรศัพท์
   คัดลอกจากของเดิม (กฎเหล็กข้อ 10): ตัวฟังและตัวส่งแถว mapchat จาก carSystem.js (rSubOn rPubTick) ตัวดักปุ่มและแผงปุ่มจาก carSystem.js (kd padClk padOn) ข่าวและคู่มือจาก lifeSystem.js รอบ 262
   เขียนใหม่: ตัวคุมตัวเล่น YouTube นาฬิกาเพลง ตัวค้นและตัวจำผลค้น เพราะยังไม่มีที่ไหนในเกม ===== */
/* ===== รอบ 269 (ผู้บงการสั่ง 22 ธ.ค. 2569 23:15 "ให้คนข้างนอกได้ยินด้วยตามระยะ") คนนอกรถได้ยินเพลงของรถที่อยู่ใกล้ ดังเบาตามระยะ กฎอยู่ที่ docs/rules/modern-world-add-r269.md
   1 ที่นั่งมาก่อนเสมอ: นั่งในรถที่มีเพลง ได้ยินเพลงของรถคันนั้นเต็มระดับที่ตั้งไว้เหมือนรอบ 268 ไม่ได้นั่ง หรือรถที่นั่งไม่มีเพลง จึงได้ยินเพลงของรถรอบตัวคันที่ดังที่สุดคันเดียว (ตัวเล่นมีได้ตัวเดียว)
   2 ความดังนอกรถ = ระดับที่ตั้งไว้ x OUTK (ยืนข้างรถดังครึ่งหนึ่งของในรถ) x ความดังตามระยะของเกม (HOOK.spAt ตัวเดียวกับเสียงเครื่องรถ ระยะ ROUT 40 ก้าว ผนังอาคารกั้นแล้วไม่ได้ยิน) x ห้องโดยสารของรถที่เรานั่งอยู่ (cabWant)
     ปรับได้เฉพาะความดังผ่านคำสั่งของเครื่องเล่น (ข้อกำหนดของ YouTube ห้ามใส่ตัวกรอง) เสียงจึงไม่ทึบและไม่ขยับซ้ายขวา ตำแหน่งต้นเสียงคือช่องของตัวรถที่ใกล้ผู้ฟังที่สุด คิดใหม่ทุกรอบลูปและทุกก้าว (HOOK.stepAu) เพลงจึงตามรถ ไม่ตามคน
   3 ลงจากรถ เพลงเล่นต่อไม่โหลดใหม่ (กุญแจเพลงเดิม) ความดังลดเป็นความดังนอกรถ เดินห่างเกินระยะจึงเงียบและแถบปิด ช่วง 40 ถึง 46 ก้าว (RHOLD) ค้างที่ระดับ 1 ไม่ให้เดินไปมาตรงขอบแล้วโหลดซ้ำ
   4 ข้อมูล: ฟังแถว mapchat/mwradio ของเจ้าของรถที่ใกล้ที่สุดไม่เกิน NSMAX คันในระยะ RHOLD (แถวเดิมของรอบ 268 ไม่มีช่องใหม่ ไม่แตะไฟล์หวงห้าม) รถออกนอกระยะเกิน 20 วินาทีเลิกฟัง เริ่มฟังไม่เกิน NSBUD ครั้งต่อนาที
     รู้ว่ารถคันไหนอยู่ใกล้จากรายการรถของระบบรถ (RN.cars ที่เครื่องมีอยู่แล้ว) ไม่ดึงข้อมูลเป็นรอบ ไม่ฟังทั้งช่อง (กฎเหล็กข้อ 13)
   5 ใช้ได้ในโลกปัจจุบัน iPhone และ iPad ไม่เล่นเพลงของรถรอบตัว เพราะหน้าเว็บปรับความดังตามระยะไม่ได้ (นั่งในรถยังได้ยินตามเดิม) ปิดได้ทั้งเครื่องที่เมนูเพลงในรถ (ค่า xo เก็บในเครื่อง)
   6 ปุ่มเดิม เมนูเดิม: คนเดินเท้าที่ได้ยินเพลงของรถรอบตัว กด 9 หรือแตะปุ่ม เพลงในรถ เปิดเมนูเพลงในรถ (ปิดหรือเปิดเพลงจากรถรอบตัว เบาลง ดังขึ้น) ไม่มีปุ่มใหม่ ไม่มีเมนูใหม่
   คัดลอกจากของเดิม (กฎเหล็กข้อ 10): ความดังตามระยะ HOOK.spAt และช่องของตัวรถที่ใกล้ผู้ฟัง nearC bodyRem ของ carSystem.js (แบบเดียวกับ rxPos) ห้องโดยสาร cabWant ตัวฟังแถว subOn ของรอบ 268 ข่าวและคู่มือแบบรอบ 268 ===== */
/* ===== รอบ 322 คลิป TikTok เล่นในระบบเดียวกับเพลงในรถ (ตัวเล่นและหน้า TikTok อยู่ที่ tiktokSystem.js กฎอยู่ที่ docs/rules/modern-world-add-r322.md)
   รหัสตัวเลข 15 ถึง 22 หลัก = คลิป TikTok (kdOf 't') แถวข้อมูลขึ้นต้น t1 รูปเดียวกับ y1 ทุกช่อง นาฬิกาเพลง คนในรถ คนข้างรถ แถบตัวเล่น และตัวซ่อมใช้ของเดิมทั้งหมด
   ตัวเล่นมีสองชนิด เล่นได้ทีละตัว: RX.kd ชนิดที่ใช้อยู่ RX.p ตัวที่ใช้อยู่ KP เก็บทั้งสองตัว ตัวที่ไม่ได้ใช้หยุดและซ่อน ข้อความจากตัวนั้นไม่นับ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const PREV='r266';/* รหัสข่าวรอบล่าสุดก่อนรอบนี้ ข่าวรอบ 268 ลงหลังข่าวนี้ถูกลงแล้ว */
 const CH='mapchat/mwradio/',SCH='mapchat/ys1_';
 const VRE=/^[A-Za-z0-9_-]{11}$/,MRE=/^(?:y1\|([A-Za-z0-9_-]{11})|t1\|(\d{15,22}))\|(\d{13})\|(\d{1,9})\|([01])\|(\d{1,10})\|(\d{1,6})$/,SRE=/^s1((?:\|[A-Za-z0-9_-]{11}){1,10})$/;
 const TRE=/^\d{15,22}$/,vOk=v=>typeof v==='string'&&(VRE.test(v)||TRE.test(v)),kdOf=v=>TRE.test(v)?'t':'y';/* รอบ 322: รหัสคลิปที่รถเปิดได้ y = YouTube t = TikTok */
 const VMIN=10,VMAX=100,VSTEP=10,HMAX=200,ADVGAP=2500,DMAX=12*3600000,LSK='ipo_carsong268',LSQ='ipo_carsongq268';
 /* รอบ 322: เลื่อนคลิปถี่ได้ คนในรถต้องตามทัน กฎฐานข้อมูลรับแถวใหม่เมื่อห่างจากแถวก่อนเกิน 1 วินาที จึงรอ ACKGAP หลังเซิร์ฟเวอร์ตอบแถวก่อน (เดิมเว้น 2.5 วินาที งบ 30 แถวต่อ 10 นาที) */
 const GAP=1200,ACKGAP=1100,BUD=240,HB=10*60000,STALE=25*60000,LOADLAT=1,DRIFT=3,SEEKGAP=8000,BOXW=200,BOXH=200,QTTL=7*86400000,STTL=30*86400000,HTTL=3600000,QMAX=30;
 /* รอบ 269: ROUT ระยะได้ยินนอกรถ (ก้าว) RHOLD ขอบค้าง OUTK ความดังข้างรถเทียบกับในรถ NSMAX จำนวนรถที่ฟังแถวพร้อมกัน NPOOL เพดานตัวฟัง (รวมที่รอเลิก) NLING เวลารอเลิกฟัง NDEB รถต้องอยู่ในระยะนานเท่านี้ก่อนเริ่มฟังหรือเริ่มเพลงใหม่ NSBUD NLBUD งบเริ่มฟังและงบโหลดเพลงต่อนาที */
 const ROUT=40,RHOLD=46,OUTK=.5,NSMAX=3,NPOOL=5,NLING=20000,NDEB=2500/* รอบ 324: เดิม 1200 รถวิ่งผ่านหรือเดินผ่านเฉยๆ ไม่โหลดเพลง */,HDEB=5000/* มีเพลงพักไว้อยู่ (รถที่เพิ่งลงมา) เดินผ่านรถคันอื่นไม่ทับเพลงนั้นทันที */,SWGAP=4000,NSBUD=12,NLBUD=12,SETS=3,GHOLD=1e-4;/* รอบ 322: SETS คนข้างรถเริ่มโหลดเพลงใหม่เมื่อเพลงนั้นเล่นไปแล้ว 3 วินาที คนขับที่กำลังเลื่อนหาคลิปจึงไม่ทำให้คนข้างรถเสียเน็ตตาม (วัดจริง คลิปหนึ่ง 3 ถึง 10 MB) */
 const BOXLAB='เครื่องเล่นเพลงในรถ จาก YouTube',YTAPI='https://www.youtube.com/iframe_api',YT3='https://www.googleapis.com/youtube/v3/',OEM='https://www.youtube.com/oembed';
 const MQUOTA='วันนี้ค้นเพลงใหม่ครบแล้ว ใช้เพลงฮิตตอนนี้หรือวางลิงก์แทน',MFAIL='ค้นไม่ได้ตอนนี้ ใช้วางลิงก์ YouTube แทน',MNET='ค้นไม่ได้ ตรวจอินเทอร์เน็ต';
 /* iPhone และ iPad: เบราว์เซอร์ไม่ให้หน้าเว็บปรับความดังของเสียง ตั้งค่าแล้วไม่มีผล (ที่มา: ตารางความเข้ากันได้ของ HTMLMediaElement.volume ใน MDN และเอกสาร Safari ของ Apple)
    เมนูบนเครื่องพวกนี้จึงไม่มี เบาลง ดังขึ้น มีบรรทัดบอกให้ใช้ปุ่มข้างเครื่องแทน ไม่ขึ้นปุ่มที่กดแล้วไม่มีผล (กฎเหล็กข้อ 16) */
 const isIos=(ua,pf,tp)=>/iP(hone|ad|od)/.test(String(ua||''))||(String(pf||'')==='MacIntel'&&(+tp||0)>1);
 const DEV={ios:(()=>{try{return isIos(navigator.userAgent,navigator.platform,navigator.maxTouchPoints)?1:0}catch(e){return 0}})()};
 const MIOS='เครื่องนี้ปรับเสียงเพลงด้วยปุ่มข้างเครื่อง';
 const ERRT={2:'ลิงก์เพลงไม่ถูก',5:'เครื่องเล่นเพลงขัดข้อง เลือกเพลงอื่น',100:'ไม่พบเพลงนี้ อาจถูกลบหรือตั้งเป็นส่วนตัว',101:'เพลงนี้เจ้าของไม่ให้เปิดนอก YouTube เลือกเพลงอื่น',150:'เพลงนี้เจ้าของไม่ให้เปิดนอก YouTube เลือกเพลงอื่น',153:'เครื่องเล่นเพลงขัดข้อง เลือกเพลงอื่น'};
 const R={err:0,keyN:0,padN:0,pdk:0,kdk:0,openN:0,pickN:0,commitN:0,stopN:0,adpN:0,seekN:0,resN:0,kickN:0,killN:0,tick:0,tickT:0,giv:0,landN:0,ancN:0,loopN:0,holdN:0,backN:0,againN:0,gdT:0};
 const CARS=()=>MW.sys.car||null;
 const bad=(w,e)=>{R.err++;MW.er('radio',w,e)};
 const tell=(t,f)=>{try{return MW.tell(t,f)}catch(e){return false}};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const playing=()=>{try{return typeof mode==='undefined'||mode==='play'}catch(e){return true}};
 const sNow=()=>{try{const T9=MW.sys.time,v=T9&&typeof T9.sNow==='function'?+T9.sNow():Date.now();return Number.isFinite(v)&&v>0?v:Date.now()}catch(e){return Date.now()}};
 /* คัดลอกจาก carSystem.js: ช่องออนไลน์ รหัสผู้เล่น ชื่อ และตัวจับเวลารอเซิร์ฟเวอร์ */
 const net=()=>{try{if(window.__MP_OFF||window.__HALTED)return null;const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser&&typeof M.rt.ref==='function'?M:null}catch(e){return null}};
 const myId=()=>{try{const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.auth&&M.auth.currentUser?String(M.auth.currentUser.uid||''):''}catch(e){return ''}};
 const u9=u=>typeof u==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(u);
 const nm9=()=>{const n=String((typeof S!=='undefined'&&S&&S.pname)||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,24);return n||'ผู้เล่น'};
 const TOx=(p,ms)=>new Promise((res,rej)=>{let d=0;const t=setTimeout(()=>{if(!d){d=1;rej(new Error('หมดเวลารอเซิร์ฟเวอร์'))}},ms);Promise.resolve(p).then(v=>{if(!d){d=1;clearTimeout(t);res(v)}},e=>{if(!d){d=1;clearTimeout(t);rej(e)}})});
 const appOn=()=>{try{const a=document.getElementById('app');return !!a&&!a.hidden}catch(e){return false}};
 const halted=()=>{try{return !!window.__HALTED||!appOn()}catch(e){return true}};
 /* ---------- ข้อความจากภายนอก (ชื่อเพลง ชื่อช่อง) ทำให้ปลอดภัยก่อนพูดหรือขึ้นเมนู: ตัดอักขระควบคุม และคำที่ตัวพูดของเกมถือเป็นค่าเสีย ---------- */
 const clean=t=>String(t==null?'':t).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').replace(/undefined/g,'Undefined').replace(/NaN/g,'Nan').replace(/\[object/g,'(object').replace(/\bnull\b/g,'Null').replace(/\s+/g,' ').trim().slice(0,90).trim();
 /* ชื่อเพลงและชื่อช่องมาจากภายนอก ยาวได้ถึง 90 ตัวอักษร ตัดก่อนพูดหรือขึ้นเมนูให้อยู่ในเพดานของกฎเหล็กข้อ 19 (พูด 60 หัวเมนู 40 รายการ 80) ตัดที่ช่องว่างถ้ามี ไม่ตัดกลางสระหรือวรรณยุกต์ */
 const CMB=/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/;
 const cut=(t,n)=>{t=String(t==null?'':t);if(t.length<=n)return t;const i=t.lastIndexOf(' ',n);if(i>=n*.6)return t.slice(0,i).trim();let k=n;while(k>1&&CMB.test(t[k]))k--;let s=t.slice(0,k);if(/[\uD800-\uDBFF]$/.test(s))s=s.slice(0,-1);return s.trim()};
 /* ตัวกันเมนูของเกมถือว่ารายการที่เป็นตัวเลขล้วนคือรายการเสีย (จดบั๊ก) เพลงที่ชื่อเป็นตัวเลขล้วนจึงขึ้นเมนูว่า เพลง ตามด้วยชื่อ */
 const nm=t=>/^[\d\s.,]+$/.test(t)?'เพลง '+t:t;
 const unent=s=>String(s==null?'':s).replace(/&(#x[0-9a-fA-F]{1,6}|#\d{1,7}|amp|lt|gt|quot|apos);/g,(m,c)=>{if(c==='amp')return '&';if(c==='lt')return '<';if(c==='gt')return '>';if(c==='quot')return '"';if(c==='apos')return "'";const n=c[1]==='x'?parseInt(c.slice(2),16):parseInt(c.slice(1),10);return Number.isFinite(n)&&n>31&&n<0x110000&&!(n>=0xD800&&n<=0xDFFF)?String.fromCodePoint(n):' '});
 /* รหัสวิดีโอจากลิงก์ที่ผู้เล่นวาง: youtu.be/รหัส youtube.com/watch?v=รหัส shorts embed live และ music.youtube.com รับข้อความที่มีคำอื่นปนหน้าลิงก์ได้ ไม่ใช่ลิงก์วิดีโอคืนค่าว่าง */
 const vid1=x=>{try{if(!/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(x))return '';if(!/^https?:\/\//i.test(x))x='https://'+x;
   const u=new URL(x),h=u.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/,''),p=u.pathname.split('/');let v='';
   if(h==='youtu.be')v=p[1]||'';else if(h==='youtube.com'||h==='youtube-nocookie.com'){if(p[1]==='watch')v=u.searchParams.get('v')||'';else if(['shorts','embed','live','v'].indexOf(p[1])>=0)v=p[2]||''}
   return VRE.test(v)?v:''}catch(e){return ''}};
 /* แยกข้อความเป็นคำ แล้วรับเฉพาะคำที่ขึ้นต้นด้วยที่อยู่ของ YouTube จริง (ที่อยู่ที่มีคำว่า youtube.com อยู่กลางชื่อไม่นับ) */
 const vidOf=s=>{try{const L=String(s==null?'':s).split(/[\s<>"']+/);for(let i=0;i<L.length&&i<40;i++){const v=vid1(L[i].replace(/^[(\[{]+/,'').replace(/[)\]}.,;!?]+$/,''));if(v)return v}return ''}catch(e){return ''}};
 const nq=q=>clean(q).toLowerCase().replace(/[\u0021-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u007e]+/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
 const h32=(s,seed)=>{let h=seed>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0};
 const qKey=s=>('000000'+h32(s,2166136261).toString(36)).slice(-7)+('000000'+h32(s,97531).toString(36)).slice(-7);
 /* ---------- ค่าของเครื่อง (ไม่อยู่ในเซฟ): v ความดัง 10 ถึง 100 off ปิดเพลงเครื่องนี้ตอนเป็นผู้โดยสาร lp เล่นวน xo ปิดเพลงจากรถรอบตัว (รอบ 269 ค่าที่เก็บไว้ก่อนรอบ 269 ไม่มีช่องนี้ = ไม่ปิด) h เพลงที่เคยเปิด ---------- */
 const CFG={v:100,off:0,lp:0,xo:0,nx:1,h:[]};/* รอบ 323: nx เพลงจบแล้วสุ่มเพลงต่อเองจากคลัง (ผู้บงการสั่ง 23 ธ.ค. 2569 21:01 กับ 25 ธ.ค. 2569 18:08) ค่าที่เก็บไว้ก่อนรอบ 323 ไม่มีช่องนี้ = เปิด */
 const hOk=x=>!!x&&typeof x==='object'&&vOk(x.v)&&typeof x.t==='string'&&x.t.length<=90&&clean(x.t)===x.t&&Number.isInteger(x.d)&&x.d>=0&&x.d<=DMAX&&(x.a===undefined||x.a===1);/* รอบ 270: d ความยาวเพลง (มิลลิวินาที) 0 = ยังไม่รู้ ค่าที่เก็บไว้ก่อนรอบ 270 ไม่มีช่องนี้ cfgFix เติม 0 ให้  รอบ 323: a 1 = เพลงที่เกมเปิดต่อเองจากคลัง */
 const hMk=(v,t,d,a)=>a?{v,t,d,a:1}:{v,t,d};
 const cfgOk=()=>Number.isInteger(CFG.v)&&CFG.v>=VMIN&&CFG.v<=VMAX&&CFG.v%VSTEP===0&&(CFG.off===0||CFG.off===1)&&(CFG.lp===0||CFG.lp===1)&&(CFG.xo===0||CFG.xo===1)&&(CFG.nx===0||CFG.nx===1)&&Array.isArray(CFG.h)&&CFG.h.length<=HMAX&&CFG.h.every(hOk);
 const cfgFix=()=>{let v=Math.round((+CFG.v||0)/VSTEP)*VSTEP;if(!Number.isFinite(v)||v<VMIN||v>VMAX)v=100;CFG.v=v;CFG.off=CFG.off?1:0;CFG.lp=CFG.lp?1:0;CFG.xo=CFG.xo?1:0;CFG.nx=CFG.nx===0?0:1;
   const seen={};CFG.h=(Array.isArray(CFG.h)?CFG.h:[]).map(x=>x&&typeof x==='object'&&vOk(x.v)?hMk(x.v,clean(x.t),Number.isInteger(x.d)&&x.d>0&&x.d<=DMAX?x.d:0,x.a===1):null).filter(x=>x&&!seen[x.v]&&(seen[x.v]=1)).slice(0,HMAX)};
 const cfgLoad=()=>{try{const j=JSON.parse(localStorage.getItem(LSK)||'null');if(j&&typeof j==='object'){CFG.v=j.v;CFG.off=j.off;CFG.lp=j.lp;CFG.xo=j.xo;CFG.nx=j.nx===0?0:1;CFG.h=j.h}}catch(e){}cfgFix()};
 const cfgSave=()=>{try{localStorage.setItem(LSK,JSON.stringify(CFG));return true}catch(e){return false}};
 /* รอบ 323: เพลงที่เกมเปิดต่อเองจากคลัง (a) จดลงรายการด้วย จะได้หาเพลงที่เพิ่งได้ยินเจอ และเล่นวนได้ (ผู้บงการสั่งไว้ในรอบ 270 ว่ายิ่งฟังเพลงเยอะ ยิ่งมีเพลงเยอะ) เพลงที่มีอยู่แล้วไม่เปลี่ยนลำดับ
    รายการเต็มเอาเพลงที่เกมเปิดเองเพลงเก่าสุดออกก่อน เพลงที่ผู้เล่นเลือกเองจึงไม่ถูกดันหาย เต็มด้วยเพลงที่เลือกเองทั้งหมดแล้ว เพลงที่เกมเปิดเองไม่จด */
 const histAdd=(v,t,d,a)=>{if(!vOk(v))return;t=clean(t);const o=CFG.h.find(x=>x.v===v);d=Number.isInteger(d)&&d>0&&d<=DMAX?d:(o?o.d:0);if(a&&o){if(d>0&&o.d!==d){o.d=d;cfgSave()}return}
   const L=CFG.h.filter(x=>x.v!==v);if(L.length>=HMAX){let i=L.length-1;while(i>=0&&!L[i].a)i--;if(i>=0)L.splice(i,1);else if(a)return}CFG.h=[hMk(v,t,d,a)].concat(L).slice(0,HMAX);cfgSave()};
 const histDur=(v,d)=>{if(!(Number.isInteger(d)&&d>0&&d<=DMAX))return;const o=CFG.h.find(x=>x.v===v);if(o&&o.d!==d){o.d=d;cfgSave()}};/* จดความยาวเพลงโดยไม่เปลี่ยนลำดับ */
 /* ---------- รอบ 270 เล่นวนทุกเพลง (ผู้บงการสั่ง 23 ธ.ค. 2569 00:25 "เวลากดเล่นวน ให้มันเล่นเพลงที่เราเคยฟังไว้ ให้มันวนไปทุกเพลง แล้วก็มาเริ่มเพลงแรกใหม่ แล้วก็วนไปเรื่อยๆ ยิ่งฟังเพลงเยอะ ยิ่งมีเพลงเยอะ") ----------
    รายการวน = เพลงที่เคยเปิดของเครื่องเจ้าของรถ (CFG.h เพลงล่าสุดอยู่หน้า) เล่นเรียงจากเพลงที่เปิดก่อนไปเพลงล่าสุด แล้ววนกลับเพลงแรก เพลงที่เกมเปิดต่อเองไม่เปลี่ยนลำดับรายการ เพลงที่ผู้เล่นเลือกเองขึ้นเป็นเพลงล่าสุด
    มีเพลงเดียวในรายการ = วนเพลงนั้นแบบเดิม (แถวข้อมูลตั้งเล่นวน ผู้ฟังเลื่อนกลับต้นเพลงเอง) มี 2 เพลงขึ้นไป = แถวข้อมูลไม่ตั้งเล่นวน เพลงจบแล้วเครื่องของเจ้าของรถเปิดเพลงถัดไป (แถวข้อมูลยังเป็นเพลงเดียวต่อแถว รูปเดิม ไม่แตะกฎฐานข้อมูล)
    เจ้าของนั่งที่คนขับ: เพลงถัดไปเริ่มนับนาฬิกาตอนเครื่องของเจ้าของเล่นจริง (ทางเดียวกับเลือกเพลงเอง จึงถูกต้องตอนมีโฆษณา) เจ้าของไม่ได้นั่ง: เปิดเพลงถัดไปตามนาฬิกา ใช้ความยาวที่จดไว้ เพลงที่ยังไม่รู้ความยาวถูกข้าม
    PL.bad เพลงที่เปิดไม่ได้ในรอบการเล่นนี้ (ข้าม ไม่ลบจากรายการ) */
 const PL={bad:{},t:0,n:0,skip:0,row:0};/* row เพลงต่อเองที่เปิดไม่ได้ติดกัน (รอบ 323) */
 const plList=()=>CFG.h.filter(x=>!PL.bad[x.v]);
 const plOn=()=>CFG.lp===1&&plList().length>=2;
 const lpRow=()=>CFG.lp&&!plOn()?1:0;/* ค่าเล่นวนในแถวข้อมูล: 1 เฉพาะตอนวนเพลงเดียว */
 const plNext=(v,needD)=>{const L=plList(),n=L.length;if(n<2)return null;let i=L.findIndex(x=>x.v===v);if(i<0)i=0;for(let k=1;k<=n;k++){const x=L[((i-k)%n+n)%n];if(x.v!==v&&(!needD||x.d>0))return x}return null};
 /* ---------- รอบ 323 เล่นต่อเอง (ผู้บงการสั่ง 23 ธ.ค. 2569 20:57 "พอมันเล่นจบแล้วมันก็ต่อเพลงไปเรื่อยๆเอง" และ 21:01 "มันสุ่มไปเลย"): เพลงจบแล้วสุ่มเพลงต่อไปจากคลังเพลง (clipLibSystem.js) ไม่ซ้ำจนครบหมวด ----------
    หมวดที่ใช้ (NX.g): หมวดที่เลือกจากคลัง เพลงที่ค้นเจอหรือวางลิงก์ใช้หมวดของเพลงนั้นตามที่เซิร์ฟเวอร์บอก ไม่รู้หมวดใช้ฮิตตอนนี้
    คิวเดียวกับเล่นวนของรอบ 270 (OW.pend.auto: 1 = วนเพลงที่เคยเปิด 2 = ต่อจากคลัง) เปิดเล่นวนไว้ เล่นวนมาก่อน เตรียมเพลงถัดไปไว้ก่อนเพลงจบ จึงไม่มีช่วงเงียบรอเซิร์ฟเวอร์ คลังใช้ไม่ได้ 3 ครั้งติดกันใช้เพลงที่เคยเปิดแทน
    เจ้าของลงจากรถแล้วเล่นต่อตามนาฬิกาได้อีก NXOUT (แวะซื้อของ คนในรถยังฟังได้) นานกว่านั้นเพลงจบแล้วเงียบ ไม่กดอะไรเลย NXIDLE หยุดเล่นต่อเอง ไม่เปลืองอินเทอร์เน็ตของคนที่วางเครื่องไว้ */
 const NXOUT=15*60000,NXIDLE=2*3600000,MNXI='หยุดเล่นต่อเอง เพราะไม่ได้กดปุ่มนาน 2 ชั่วโมง';
 const LIB=()=>{try{const c=MW.sys.clip;return c&&c.on()?c:null}catch(e){return null}};
 const NX={g:'hit',ask:0,it:null,busy:0,t:0,n:0,miss:0};
 const nxOn=()=>CFG.nx===1&&CFG.lp!==1&&!!LIB();
 const okS=x=>!!x&&(x.s==='y'||(x.s==='t'&&!!TK()&&!TK().lim()));/* รอบ 322: คลิปที่เครื่องนี้เปิดได้ตอนนี้ */
 const nxPrep=()=>{try{const C=LIB(),now=Date.now();if(!C||NX.it||(NX.busy&&now-NX.t<20000)||now-NX.t<1500)return;NX.busy=1;NX.t=now;const g=NX.g,T9=TK();(T9&&g===T9.MIXG?T9.nextOf(g):C.next(g,1)).then(x=>{NX.busy=0;if(g!==NX.g)return;if(!x)NX.miss++;else if(okS(x)&&!PL.bad[x.v])NX.it={v:x.v,d:x.d*1000,t:x.t}},()=>{NX.busy=0;NX.miss++})}catch(e){NX.busy=0;bad('เตรียมเพลงถัดไป',e)}};
 const nxSrc=g=>{g=typeof g==='string'&&/^[a-z0-9]{2,5}$/.test(g)?g:'hit';if(g===NX.g)return;NX.g=g;NX.it=null;NX.busy=0;NX.t=0;NX.miss=0};
 const nxTake=(v,own)=>{const x=NX.it;if(x&&x.v!==v&&(own||x.d>0)){NX.it=null;NX.n++;return x}NX.it=null;return plNext(v,own?0:1)};
 /* เครื่องของเจ้าของได้ยินเพลงจริงแล้ว: บอกคลัง (นับ และเพิ่มเพลงที่คลังยังไม่มี) เพลงที่ไม่ได้เลือกจากหมวด รู้หมวดจากคำตอบ */
 const nxHeard=(v,c)=>{NX.miss=0;const C=LIB();if(!C)return;const n=OW.seq;C.heard({s:kdOf(v),v,c:c||''}).then(g=>{if(NX.ask&&n===OW.seq){NX.ask=0;nxSrc(g)}},()=>{})};
 /* ---------- ที่นั่ง: นั่งที่คนขับในรถของตัวเอง (own) หรือเป็นผู้โดยสารรถของคนอื่น u = เจ้าของรถ e = เวลาหมดสัญญาของรถ (วินาที) ---------- */
 const seat=()=>{try{const c=CARS();if(!c||!c.C||!c.RD)return null;const C=c.C,RD=c.RD;
   if(C.has&&C.on&&Number.isFinite(C.e)&&C.e>0)return {u:myId(),e:Math.floor(C.e/1000),own:1};
   if(RD.on&&u9(RD.o)&&Number.isFinite(RD.e)&&RD.e>0)return {u:RD.o,e:Math.floor(RD.e/1000),own:0};
   return null}catch(e){return null}};
 /* ---------- แถวข้อมูลเพลงของรถหนึ่งคัน ---------- */
 const kOf=o=>o.v+'|'+o.pid;
 const enc=o=>(kdOf(o.v)==='t'?'t1|'+o.v:'y1|'+o.v)+'|'+Math.round(o.t0)+'|'+Math.round(o.d)+'|'+(o.lp?1:0)+'|'+o.e+'|'+o.pid;
 const dec=v=>{try{if(!v||typeof v!=='object'||typeof v.m!=='string'||typeof v.t!=='number'||!Number.isFinite(v.t))return null;const m=MRE.exec(v.m);if(!m)return null;
   const t0=+m[3],d=+m[4],e=+m[6],pid=+m[7];if(!Number.isFinite(t0)||!Number.isFinite(d)||d>DMAX||!(e>0))return null;
   return {v:m[1]||m[2],t0,d,lp:+m[5],e,pid,tt:clean(typeof v.tt==='string'?v.tt:''),t:v.t}}catch(e){return null}};
 const onOk=o=>!!o&&vOk(o.v)&&Number.isFinite(o.t0)&&o.t0>0&&Number.isInteger(o.d)&&o.d>=0&&o.d<=DMAX&&(o.lp===0||o.lp===1)&&Number.isInteger(o.e)&&o.e>0&&Number.isInteger(o.pid)&&o.pid>=0&&o.pid<1e6&&typeof o.tt==='string'&&o.tt.length<=90;
 /* ตำแหน่งของเพลงตอนนี้ตามนาฬิกาเซิร์ฟเวอร์ คืน null = เพลงจบแล้วหรือข้อมูลใช้ไม่ได้ pos -1 = ไม่รู้ความยาว (ถ่ายทอดสด) ไม่ไล่ตำแหน่ง */
 /* รอบ 269: นาฬิกาเพลงบอกว่าเพลงจบแล้ว แต่เครื่องเล่นของเครื่องนี้กำลังเล่นเพลงเดียวกันและบอกว่าเพลงยาวกว่าความยาวในแถวข้อมูลมาก = ความยาวในแถวเป็นของโฆษณาบนเครื่องเจ้าของรถ
    รอเจ้าของตั้งนาฬิกาใหม่ (ไม่เกิน ANCWIN หลังเวลาจบตามแถว) ไม่หยุดเพลง จะได้ไม่ต้องโหลดใหม่ ซึ่งอาจได้โฆษณาอีกรอบ (B269-05) */
 const durWait=(o,now)=>{try{const c=RX.cur;if(!c||c.k!==kOf(o)||now-o.t0>o.d+ANCWIN)return false;const d2=durMs();return d2>0&&d2-o.d>DURTOL}catch(e){return false}};
 const live=(o,own)=>{const now=sNow();let pos=(now-o.t0)/1000;if(pos<-5)return null;if(pos<0)pos=0;
   if(o.d>0){const D=o.d/1000;if(o.lp)pos=pos%D;else if(pos>=D+(own?30:5)){if(own||!durWait(o,now))return null}}else pos=-1;
   return {k:kOf(o),v:o.v,pos,d:o.d,lp:o.lp,tt:o.tt,own1:own?1:0,pend:0}};
 /* ---------- ตัวฟังแถว (คัดลอกแบบ rSubOn ของ carSystem.js แต่ฟังแถวเดียว ไม่ฟังทั้งช่อง) OWNS แถวของตัวเอง RIDE แถวของเจ้าของรถที่นั่งอยู่ ---------- */
 const mkSub=()=>({u:'',un:null,tk:null,rec:null,raw:null,rx:0,first:0,err:0,perm:0,off:0});
 const OWNS=mkSub(),RIDE=mkSub();
 const subOff=Sb=>{const u=Sb.un;Sb.un=null;Sb.tk=null;Sb.u='';Sb.rec=null;Sb.raw=null;Sb.first=0;try{if(typeof u==='function')u()}catch(e){}};
 const subOn=(Sb,uid)=>{try{if(Sb.un&&Sb.u===uid)return true;if(Sb.un)subOff(Sb);if(!u9(uid)||Date.now()<Sb.off)return false;const M=net();if(!M||typeof M.rt.onValue!=='function')return false;
   const tk={};Sb.tk=tk;Sb.u=uid;Sb.first=0;Sb.rec=null;Sb.raw=null;
   const un=M.rt.onValue(M.rt.ref(M.rdb,CH+uid),sn=>{try{if(Sb.tk!==tk)return;Sb.rx++;const v=sn&&typeof sn.val==='function'?sn.val():null;Sb.raw=v&&typeof v==='object'?v:null;Sb.rec=dec(Sb.raw);Sb.first=1}catch(e){Sb.err++;bad('รับข้อมูลเพลงในรถ',e)}},
    ()=>{if(Sb.tk!==tk)return;Sb.perm++;Sb.off=Date.now()+600000;const u=Sb.un;Sb.un=null;Sb.tk=null;Sb.u='';Sb.rec=null;Sb.raw=null;Sb.first=0;try{if(typeof u==='function')u()}catch(x){}});
   if(Sb.tk!==tk){try{if(typeof un==='function')un()}catch(e){}return false}Sb.un=typeof un==='function'?un:null;if(!Sb.un){Sb.tk=null;Sb.u=''}return !!Sb.un}catch(e){Sb.un=null;Sb.tk=null;Sb.u='';bad('ฟังข้อมูลเพลงในรถ',e);return false}};
 /* ---------- รอบ 269 รถรอบตัว: NR.L รถของผู้เล่นคนอื่นในระยะ RHOLD เรียงใกล้ไปไกล (u เจ้าของ x y ช่องของตัวรถที่ใกล้เราที่สุด d ระยะ e หมดสัญญาเป็นวินาที n ชื่อเจ้าของ) NR.own รถของเราเองตอนเราไม่ได้นั่งอยู่
    NR.in เวลาที่รถแต่ละคันเข้าระยะ NR.sub ตัวฟังแถวเพลงของรถรอบตัว (รหัสเจ้าของ ไป ตัวฟัง) NR.cur รถคันที่เครื่องนี้เลือกฟังอยู่ NR.subs NR.loads เวลาที่เริ่มฟังและโหลดเพลงในนาทีล่าสุด (งบ) ---------- */
 const NR={t:0,L:[],own:null,in:new Map(),sub:new Map(),prv:new Map(),wT:0,cur:'',swK:'',swT:0,subs:[],loads:[],said:'',scanN:0,stepN:0,pickN:0,budN:0,subN:0,loadN:0,err:0};
 /* รอบ 324 (B324-03 ผู้บงการแจ้ง 25 ธ.ค. 2569 18:36 เพลงไม่ออกนอกรถในโลกผู้ฝึกตน): เพลงจากรถได้ยินนอกรถทุกโลกที่รถเข้าได้ ถามระบบรถ ห้ามถาม MW.inMw อย่างเดียว ของใหม่ที่เล่นในรถใช้ outW ตัวเดียวกัน */
 const outW=()=>{try{if(MW.inMw===true)return true;const c=CARS();return !!(c&&c.inDrv&&c.inDrv())}catch(e){return false}};
 const outOk=()=>{try{return outW()&&!DEV.ios&&!CFG.xo}catch(e){return false}};
 /* ความดังตามระยะของเกม 0 ถึง 1 (0 = ไม่ได้ยิน: เกินระยะ หรือมีผนังอาคารกั้น) ใช้ตัวเดียวกับเสียงเครื่องรถของผู้เล่นอื่น */
 const spG=(x,y,R)=>{try{const p=typeof HOOK!=='undefined'&&typeof HOOK.spAt==='function'?HOOK.spAt(x,y,R):null;return p&&Number.isFinite(p.g)&&p.g>0?Math.min(1,p.g):0}catch(e){return 0}};
 const scan=now=>{const L=[];let own=null;try{const c=CARS();if(c&&outW()&&typeof S!=='undefined'&&S&&Number.isFinite(S.x)&&Number.isFinite(S.y)){const sx=S.x,sy=S.y,me=myId();
    if(c.RN&&c.RN.cars&&typeof c.RN.cars.forEach==='function')c.RN.cars.forEach((o,u)=>{try{if(!o||!u9(u)||u===me||!Number.isFinite(o.x)||!Number.isFinite(o.y)||!Number.isFinite(o.e))return;const q=c.nearC(c.bodyRem(o))||[o.x,o.y],d=Math.hypot(q[0]-sx,q[1]-sy);if(d<=RHOLD)L.push({u,x:q[0],y:q[1],d,e:Math.floor(o.e/1000),n:clean(o.n).slice(0,24)})}catch(e){NR.err++}});
    L.sort((a,b)=>a.d-b.d||(a.u<b.u?-1:1));
    const C=c.C;if(C&&C.has&&!C.on&&Number.isFinite(C.e)&&C.e>0&&u9(me)){const q=c.nearC(c.body())||[C.x,C.y],d=Math.hypot(q[0]-sx,q[1]-sy);if(d<=RHOLD)own={u:me,x:q[0],y:q[1],d,e:Math.floor(C.e/1000),n:''}}}}catch(e){NR.err++;bad('หารถรอบตัว',e)}
   const seen=new Set();L.forEach(a=>{seen.add(a.u);if(!NR.in.has(a.u))NR.in.set(a.u,now)});NR.in.forEach((t,u)=>{if(!seen.has(u))NR.in.delete(u)});
   NR.L=L;NR.own=own;NR.t=now;NR.scanN++;return L};
 /* ตัวฟังแถวเพลงของรถรอบตัว: เฉพาะรถที่ใกล้ที่สุดไม่เกิน NSMAX คัน อยู่ในระยะต่อเนื่องเกิน NDEB จึงเริ่มฟัง ออกนอกระยะเกิน NLING จึงเลิก (ไม่เริ่มๆ เลิกๆ ตอนรถวิ่งผ่าน) ปิดเพลงจากรถรอบตัว อยู่นอกโลกปัจจุบัน หรือเกมหยุด ไม่ฟังของใคร */
 const nearOff=()=>{if(!NR.sub.size)return;NR.sub.forEach(Sb=>{try{subOff(Sb)}catch(e){}});NR.sub.clear()};
 const nearTick=now=>{try{if(!outOk()||halted()||!net()){nearOff();return}
   const want9=new Set();for(let i=0;i<NR.L.length&&want9.size<NSMAX;i++)want9.add(NR.L[i].u);
   NR.sub.forEach((Sb,u)=>{if(want9.has(u)){Sb.seenT=now;return}if(now-(Sb.seenT||0)>NLING){subOff(Sb);NR.sub.delete(u)}});
   want9.forEach(u=>{let Sb=NR.sub.get(u);if(Sb&&Sb.un&&Sb.u===u)return;if(now-(NR.in.has(u)?NR.in.get(u):now)<NDEB)return;
     if(Sb&&(now<Sb.off||now-(Sb.tryT||0)<3000))return;NR.subs=NR.subs.filter(t=>now-t<60000);if(NR.subs.length>=NSBUD){NR.budN++;return}
     if(!Sb){if(NR.sub.size>=NPOOL){let ou='',ot=Infinity;NR.sub.forEach((q,k)=>{if(!want9.has(k)&&(q.seenT||0)<ot){ot=q.seenT||0;ou=k}});if(!ou)return;subOff(NR.sub.get(ou));NR.sub.delete(ou)}Sb=mkSub();Sb.seenT=now;NR.sub.set(u,Sb)}
     Sb.tryT=now;NR.subs.push(now);NR.subN++;subOn(Sb,u)})}catch(e){NR.err++;bad('ฟังข้อมูลเพลงของรถรอบตัว',e)}};
 const nrec=u=>{const Sb=NR.sub.get(u);return Sb&&Sb.un&&Sb.u===u&&Sb.first?Sb.rec:null};
 /* ---------- เจ้าของรถ: pend เพลงที่เพิ่งเลือก รอให้เครื่องตัวเองได้ยินจริงก่อน on เพลงที่ประกาศแล้ว (ความจริงของวิทยุคันนี้) ---------- */
 const OW={pend:null,on:null,boot:0,seq:0,had:0,t:-1,endT:0,endK:'',aT:0,reN:0,reT:0,seatT:0};/* รอบ 269: aT เวลาที่เริ่มนาฬิกาเพลง reN reT จำนวนครั้งและเวลาที่ตั้งนาฬิกาใหม่ (โฆษณาก่อนเพลง) */
 const pk=P=>'P'+P.n+'|'+P.v;
 const KP={y:null,t:null},TK=()=>{try{const t=MW.sys.tiktok;return t&&typeof t.mkPl==='function'?t:null}catch(e){return null}};/* รอบ 322: ตัวเล่นแถวละ {kd ชนิด, p ตัวเล่น, rdy พร้อม, mk เวลาที่สร้าง} */
 const RX={hold:0,hpT:0,ldT:0,loadN:0,adC:0,adM:0,adP:0,adN:0,kd:'y',q:null,api:0,apiT:0,apiN:0,apiE:0,p:null,rdy:0,box:null,wrap:null,capEl:null,pad:0,vis:0,visT:0,st:-9,stT:0,stN:0,cur:null,loadT:0,playT:0,seekT:0,seeks:[],res:[],errK:'',endK:'',endD:0,errC:0,gest:0,kick:0,vol:-1,volT:0,land:0,land0:0,landT:0,landN:0,gapT:0,loopT:0,loopN:0,mk:0,mkN:0,mkL:[],failT:0,syncOff:0,seat:null,w:null,offSaid:0,noneT:0,gestT:Date.now()};/* รอบ 323: gestT เวลาที่ผู้เล่นกดหรือแตะครั้งล่าสุด */
 const pst=()=>{try{const s=RX.p&&RX.rdy?RX.p.getPlayerState():-9;return Number.isInteger(s)?s:-9}catch(e){return -9}};
 /* รอบ 324 วัดกับตัวเล่นจริงและโฆษณาจริง 25 ธ.ค. 2569 23:30 ถึง 23:56 (tools/tests-r209/r324/live324.js): ระหว่างโฆษณาก่อนเพลง ตัวเล่นบอกสถานะ -1 เวลาเดินตามโฆษณา ความยาวเป็นของเพลงแล้ว จบโฆษณาจึงบอก 3 แล้ว 1
    โฆษณาที่ถูกพักก็ยังบอก -1 จึงรู้ได้จากเวลาว่าเดินหรือหยุดเท่านั้น หยุดทั้งที่ควรเล่น (จอพัก สายเข้า) สั่งเล่นต่อ ไม่โหลดใหม่ ไม่เกิน 5 ครั้งต่อการหยุดหนึ่งครั้ง */
 const adLive=now=>!RX.hold&&RX.adM>0&&now-RX.adM<3000,adZero=()=>{RX.adC=0;RX.adM=0;RX.adP=0;RX.adN=0},AD2=()=>typeof isMob!=='undefined'&&isMob?'แตะ เพลงในรถ เลือก ข้ามโฆษณา':'กด 9 เลือก ข้ามโฆษณา';
 const adS=now=>{try{const t=+RX.p.getCurrentTime();if(Number.isFinite(t)&&t>0&&t!==RX.adC){RX.adC=t;RX.adM=now;RX.adN=0;return}if((RX.kd||'y')!=='y'||RX.kick||RX.adN>=5||now-RX.loadT<5000||now-RX.adM<4000||now-RX.adP<4000)return;RX.adP=now;RX.adN++;R.adpN++;RX.p.playVideo()}catch(e){bad('เล่นโฆษณาที่หยุดต่อ',e)}};
 const durMs=()=>{try{const d=Math.round((+RX.p.getDuration()||0)*1000);return d>0&&d<=DMAX?d:0}catch(e){return 0}};
 const vdat=()=>{try{const d=RX.p&&typeof RX.p.getVideoData==='function'?RX.p.getVideoData():null;return d&&typeof d==='object'?d:null}catch(e){return null}};
 const isLive=()=>{const d=vdat();return !!(d&&d.isLive===true)};
 const titleOf=()=>{const d=vdat();return d&&typeof d.title==='string'?clean(d.title):''};
 const ownStart=(v,tt)=>{const st=seat();if(!st||!st.own){tell('ต้องนั่งที่คนขับในรถของคุณก่อน',1);return false}if(!vOk(v))return false;if(kdOf(v)==='t'&&(!TK()||TK().lim())){tell(TK()?TK().TEXT[2005]:'เปิดเพลงไม่ได้ เลือกเพลงอื่น',1);return false}
   OW.boot=1;OW.pend={v,tt:clean(tt),n:++OW.seq,t:Date.now(),said:0};NX.ask=1;RX.errK='';RX.endK='';R.pickN++;return true};
 const ownStop=()=>{OW.boot=1;const had=!!(OW.on||OW.pend);OW.on=null;OW.pend=null;R.stopN++;tell(had?'หยุดเพลงแล้ว':'ไม่มีเพลงเล่น',1)};
 /* เครื่องของคนขับได้ยินเพลงจริงแล้ว: ตั้งนาฬิกาเพลงจากตำแหน่งที่ได้ยินตอนนี้ (บทเรียนเกมต้นแบบรอบ 222: นาฬิกาเริ่มตอนกดปุ่ม คนอื่นจึงได้ยินไม่ตรงกัน) */
 const ownCommit=()=>{try{const P=OW.pend,st=seat();if(!P||!st||!st.own||!RX.cur||RX.cur.k!==pk(P)||pst()!==1)return false;
   let cur=+RX.p.getCurrentTime();if(!Number.isFinite(cur)||cur<0)cur=0;if(RX.cur.re&&cur>4&&Date.now()-RX.loadT<3000)return false;/* รอบ 324: เปิดเพลงเดิมซ้ำ รอให้เลื่อนกลับต้นเพลงก่อน */const t0=Math.round(sNow()-cur*1000),d=isLive()?0:durMs();
   const tt9=P.tt||titleOf();if(P.auto===1)histDur(P.v,d);else histAdd(P.v,tt9,d,P.auto===2);/* รอบ 270: จดลงรายการก่อน ค่าเล่นวนของแถวจึงดูจำนวนเพลงล่าสุด */
   PL.row=0;OW.on={v:P.v,t0,d,lp:lpRow(),e:st.e,pid:Math.floor(t0/1000)%1000000,tt:tt9};OW.pend=null;RX.cur.k=kOf(OW.on);OW.aT=Date.now();OW.reN=0;OW.reT=0;RX.land=1;R.commitN++;if(d>0||kdOf(P.v)==='t')nxHeard(P.v,P.c);if(TK())TK().onPlay(P.v,tt9,P.auto===2);return true}catch(e){bad('เริ่มนาฬิกาเพลง',e);return false}};
 /* รอบ 270: เพลงจบแล้วในโหมดเล่นวนทุกเพลง คืน true ถ้าเริ่มเพลงถัดไปแล้วหรือกำลังรอเพลงถัดไปเริ่ม คืน false ถ้าไม่มีเพลงให้เล่นต่อ (วิทยุดับตามเดิม) */
 const plGo=(now,st,o)=>{try{const own=!!(st&&st.own),q=plOn()?1:nxOn()?2:0;if(OW.pend&&OW.pend.auto)return true;if(!q)return false;if(now-PL.t<1000)return true;
   if(q===2){if(!own&&now-OW.seatT>NXOUT)return false;if(now-RX.gestT>NXIDLE){tell(MNXI);return false}if(!NX.it&&NX.miss<3){nxPrep();return true}}
   const nx=q===1?plNext(o.v,own?0:1):nxTake(o.v,own);if(!nx)return false;PL.t=now;PL.n++;
   if(own){OW.pend={v:nx.v,tt:clean(nx.t),n:++OW.seq,t:Date.now(),said:0,d:+nx.d||0,auto:q};RX.errK='';RX.endK='';return true}
   const t0=Math.round(sNow());OW.on={v:nx.v,t0,d:nx.d,lp:0,e:o.e,pid:Math.floor(t0/1000)%1000000,tt:clean(nx.t)};OW.aT=0;OW.reN=0;OW.reT=0;return true}catch(e){bad('เปิดเพลงถัดไป',e);return false}};
 const ownTick=now=>{const c=CARS(),C=c&&c.C;if(!C)return;const st=RX.seat,has=!!C.has,e=has&&Number.isFinite(C.e)?Math.floor(C.e/1000):0;
   /* เริ่มเกมใหม่: ถ้าแถวของตัวเองยังอยู่ ตรงกับรถคันเดิม และเพลงยังไม่จบ รับมาเล่นต่อจากท่อนเดิม (บทเรียน: รีสตาร์ตแล้วเพลงหาย) ถ้าไม่ตรง ตัวส่งจะลบแถวทิ้ง */
   if(!OW.boot&&C.ld&&OWNS.first){const r=OWNS.rec;if(r&&has&&r.e===e&&live(r,0))OW.on={v:r.v,t0:r.t0,d:r.d,lp:r.lp,e:r.e,pid:r.pid,tt:r.tt};OW.boot=1}
   if(!has){if(OW.boot&&(OW.on||OW.pend)){OW.on=null;OW.pend=null}}/* คืนรถ หมดสัญญา หรือเก็บรถ: วิทยุดับ (บทเรียน: เพลงผีตามคนหลังรถหมดสัญญา) */
   else if(OW.on&&OW.on.e!==e){if(OW.had&&OW.t===C.t)OW.on.e=e;else OW.on=null}/* ต่อสัญญารถคันเดิม เพลงเล่นต่อ รถคันใหม่ วิทยุเริ่มจากเงียบ */
   OW.had=has?1:0;OW.t=has?C.t:-1;
   const P=OW.pend;if(P){if((P.auto===1&&!CFG.lp)||(P.auto===2&&!nxOn())||(st&&!st.own)||(!st&&P.o&&now-P.o>HOLDMAX))OW.pend=null;/* รอบ 324: ลงจากรถตอนเพลงกำลังมา (โฆษณายังเล่น) เก็บเพลงที่รอไว้เท่าที่ตัวเล่นพักได้ นับจากตอนลงจากรถ เดิมทิ้งทันที ขึ้นรถใหม่จึงต้องโหลดและได้โฆษณาอีกรอบ เพลงที่ต่อเองให้เดินตามนาฬิกาเลย (B324-18 เคยนับจากตอนสั่งเปิด โฆษณาจริงยาวได้เกิน 3 นาที ลงรถแวบเดียวเพลงหาย) */else if(!st&&P.auto){const t0=Math.round(sNow());OW.on={v:P.v,t0,d:P.d>0?P.d:0,lp:0,e,pid:Math.floor(t0/1000)%1000000,tt:clean(P.tt)};OW.aT=0;OW.reN=0;OW.reT=0;if(RX.cur&&RX.cur.k===pk(P))RX.cur.k=kOf(OW.on);OW.pend=null}else if(!st){if(!P.o)P.o=now}else{P.o=0;if(!P.said&&now-Math.max(P.t,RX.loadT)>45000){P.said=1;tell(adLive(now)?'โฆษณายังไม่จบ '+AD2():'เพลงยังไม่เริ่ม ถ้าไม่ได้ยินอะไร ให้เลือกเพลงใหม่')}}}
   if(OW.endT&&now>=OW.endT){const o1=OW.on;if(o1&&!o1.lp&&kOf(o1)===OW.endK&&!plGo(now,st,o1))OW.on=null;OW.endT=0;OW.endK=''}
   const o=OW.on;if(!o){OW.endT=0;OW.endK='';return}if(st&&st.own)OW.seatT=now;if(nxOn()&&now-OW.seatT<NXOUT)nxPrep();
   if(o.lp&&plOn()){if(o.d>0){const n1=sNow(),p1=(((n1-o.t0)%o.d)+o.d)%o.d;o.t0=Math.round(n1-p1)}o.lp=0}/* รอบ 270: วิทยุที่ตั้งวนเพลงเดียวไว้ (เช่นจากก่อนรอบ 270) แต่รายการมีหลายเพลง เปลี่ยนเป็นเล่นวนทุกเพลง รอบนี้เล่นจนจบแล้วไปเพลงถัดไป */
   const ps9=pst(),mine=!!(RX.cur&&RX.cur.k===kOf(o)&&(ps9===1||ps9===3));/* รอบ 269: กำลังโหลดก็นับว่าเจ้าของฟังอยู่ (ช่วงต่อจากโฆษณาเข้าเพลง วิทยุต้องไม่ดับ) */
   if(!o.lp&&o.d>0&&sNow()>o.t0+o.d+3000&&!mine&&!(OW.pend&&OW.pend.auto)){if(!plGo(now,st,o)){OW.on=null;return}}/* เพลงจบตอนเจ้าของไม่ได้ฟังอยู่ รอบ 270: เปิดเล่นวนทุกเพลงไว้ ไปเพลงถัดไป */
   const o2=OW.on;if(o2&&o2.d===0&&mine&&st&&st.own&&!isLive()){const d=durMs();if(d>0){o2.d=d;histDur(o2.v,d)}}};
 /* ---------- ตัวส่งแถวของเจ้าของ (คัดลอกแบบ rPubTick ของ carSystem.js): เทียบกับแถวจริงในฐานข้อมูล ต่างเมื่อไรเขียนใหม่ เว้นระยะ ไม่เกินงบ และย้ำทุก 10 นาที ---------- */
 const PB={t:0,okT:0,h:[],busy:0,busyT:0,off:0,n:0,ok:0,err:0,full:0,perm:0,lastErr:''};
 const pubTick=now=>{try{if(PB.busy&&now-PB.busyT>15000)PB.busy=0;if(PB.busy||now<PB.off||!OW.boot)return 0;const M=net();if(!M)return 0;const u=myId();if(!u9(u)||!OWNS.un||OWNS.u!==u||!OWNS.first)return 0;
   const o=OW.on,want=o?enc(o):'',wtt=o?o.tt:'',raw=OWNS.raw,have=raw&&typeof raw.m==='string'?raw.m:'',htt=raw&&typeof raw.tt==='string'?raw.tt:'';
   if(want===have&&(!want||wtt===htt)){if(!want||!raw||!(sNow()-(+raw.t||0)>=HB))return 0}
   if(now-PB.t<GAP||now-PB.okT<ACKGAP)return 0;PB.h=PB.h.filter(t=>now-t<600000);if(PB.h.length>=BUD){PB.full++;return 0}
   PB.t=now;PB.h.push(now);PB.busy=1;PB.busyT=now;PB.n++;const rf=M.rt.ref(M.rdb,CH+u);let pr;
   if(want){const rec={n:nm9(),m:want,t:M.rt.serverTimestamp()};if(wtt)rec.tt=wtt;pr=M.rt.set(rf,rec)}else pr=M.rt.remove(rf);
   TOx(pr,8000).then(()=>{PB.busy=0;PB.okT=Date.now();PB.ok++;PB.perm=0},e=>{PB.busy=0;PB.okT=Date.now();PB.err++;const m=String(e&&e.message||e);PB.lastErr=m.slice(0,120);if(/permission/i.test(m)){PB.perm++;PB.off=Date.now()+(PB.perm>=3?600000:20000)}});return 1}catch(e){PB.busy=0;bad('ส่งข้อมูลเพลงในรถ',e);return 0}};
 const subTick=()=>{const u=myId(),c=CARS(),C=c&&c.C;
   if(u9(u)&&!halted()&&(!OW.boot||OW.on||OWNS.raw||(C&&C.has))){if(OWNS.u!==u||!OWNS.un)subOn(OWNS,u)}else if(OWNS.un)subOff(OWNS);
   const st=RX.seat;if(st&&!st.own&&u9(st.u)&&!halted()){if(RIDE.u!==st.u||!RIDE.un)subOn(RIDE,st.u)}else if(RIDE.un)subOff(RIDE)};
 /* ---------- สิ่งที่เครื่องนี้ควรเล่นตอนนี้ ---------- */
 /* แถวเพลงของรถที่นั่งอยู่ (ผู้โดยสาร): ตัวฟังของที่นั่งยังไม่ได้ข้อมูลรอบแรก ใช้แถวจากตัวฟังรถรอบตัวไปก่อน เพิ่งขึ้นรถที่ได้ยินจากข้างนอกอยู่แล้ว เพลงจึงไม่สะดุด (รอบ 269) */
 const rideRec=st=>RIDE.u===st.u&&RIDE.first?RIDE.rec:nrec(st.u);
 const inWant=st=>{if(st.own){const P=OW.pend;if(P)return {k:pk(P),v:P.v,pos:0,d:0,lp:0,tt:P.tt,own1:1,pend:1};const o=OW.on;if(!o||o.e!==st.e)return null;return live(o,1)}
   if(CFG.off)return null;const r=rideRec(st);if(!r||r.e!==st.e||sNow()-r.t>STALE)return null;return live(r,0)};
 /* รอบ 269 เพลงของรถรอบตัว: คืนเพลงของรถคันที่ดังที่สุด พร้อมความดัง g (0 ถึง OUTK) หรือ null = ไม่มีคันไหนได้ยิน
    รถที่เรานั่งอยู่ไม่นับ (เพลงของคันนั้นเป็นเพลงในรถ ปิดเพลงเครื่องนี้ไว้ก็ไม่ย้อนมาดังทางนี้) นั่งในรถปิดกระจกไม่ได้ยินเพลงของรถคันอื่น (cabK 0) คันที่ฟังอยู่ถูกแทนเมื่ออีกคันดังกว่าเกิน 1.5 เท่า (ไม่สลับไปมาตอนสองคันดังพอกัน)
    เพลงใหม่ (ยังไม่ได้เล่นอยู่) ต้องรอรถอยู่ในระยะเกิน NDEB และไม่เกินงบโหลดต่อนาที เพลงที่เล่นไม่ได้หรือจบแล้วในเครื่องนี้ไม่นับ */
 const cabK=st=>{if(!st)return 1;try{const c=CARS();if(!c)return 0;const o=c.C&&c.C.on?+c.C.wp:(c.RD&&c.RD.on?+c.RD.wp:0);return Number.isFinite(o)?Math.max(0,Math.min(1,o))*.9:0}catch(e){return 0}};/* นั่งอยู่ในรถ: กระจกปิดไม่ได้ยินเพลงของรถคันอื่นเลย เปิดกระจกได้ยินตามที่เปิด (เต็มที่ 0.9) แบบเดียวกับเกมต้นแบบรอบ 222 และคำสั่งผู้บงการ 19 ธ.ค. 2569 เข้าไปในรถแล้วเสียงข้างนอกต้องหายไป */
 /* รอบ 322 (B322-12): รอ SETS เฉพาะตอนคนขับเลื่อนข้ามเพลงที่ยังไม่จบ คิดจากแถวข้อมูล ไม่ใช่จากตัวเล่น  nat 1 = ฟังทันที: เพลงแรกของรถคันนั้น เงียบไปเกิน 4 วินาทีแล้วเปิดใหม่ หรือเพลงก่อนจบเอง (เผื่อ 3 วินาที) ไม่อย่างนั้นคนข้างรถเงียบทุกรอยต่อเพลง */
 const natS=(u,r,k)=>{const n=Date.now(),m=NR.prv.get(u);if(m&&m.k===k){m.t0=r.t0;m.d=r.d;m.at=n;return}if(NR.prv.size>60)NR.prv.clear();NR.prv.set(u,{k,t0:r.t0,d:r.d,at:n,nat:!m||n-m.at>4000||(m.d>0&&r.t0>=m.t0+m.d-3000)?1:0})};
 const outWant=(st,now)=>{try{if(!outOk()){NR.cur='';return null}const k=cabK(st),L=[];
   const add=(a,r,own)=>{if(!r||(kdOf(r.v)==='t'&&(!TK()||TK().noV())))return;const lv=live(r,own);if(lv)natS(a.u,r,lv.k);const cur=!!(lv&&RX.cur&&RX.cur.k===lv.k);if(!lv||RX.errK===lv.k||(RX.endK===lv.k&&!lv.lp&&RX.endD===lv.d&&!cur))return;let g=spG(a.x,a.y,ROUT)*OUTK*k;
     if(!(g>0)){if(cur&&NR.cur===a.u&&k>0&&spG(a.x,a.y,RHOLD)>0)g=GHOLD;else return}L.push({a,lv,g,cur,own})};
   if(NR.own){const o=OW.on;if(o&&o.e===NR.own.e)add(NR.own,o,1)}
   NR.L.forEach(a=>{if(st&&!st.own&&a.u===st.u)return;const r=nrec(a.u);if(!r||r.e!==a.e||sNow()-r.t>STALE)return;add(a,r,0)});
   if(!L.length){NR.cur='';return null}
   L.sort((p,q)=>q.g-p.g);let b=L[0];const c0=L.find(x=>x.a.u===NR.cur)||L.find(x=>x.cur);if(c0&&c0!==b){if(b.g<c0.g*1.5)b=c0;else if(c0.cur&&!b.cur){if(NR.swK!==b.lv.k){NR.swK=b.lv.k;NR.swT=now}if(now-NR.swT<SWGAP)b=c0}}else NR.swK='';/* รอบ 324 (B324-11): เพลงที่ตัวเล่นถืออยู่ได้ก่อน อีกคันต้องดังกว่าต่อเนื่อง SWGAP จึงเปลี่ยน เดิมลงจากรถที่จอดติดกันสองคัน หรือเดินผ่าน เพลงสลับไปมา โหลดใหม่ทุกครั้ง */
   if(!b.cur){if(!b.own&&now-(NR.in.has(b.a.u)?NR.in.get(b.a.u):now)<(RX.hold&&RX.cur&&RX.cur.ok?HDEB:NDEB))return null;if(!b.own&&b.lv.pos>=0&&b.lv.pos<SETS&&!(NR.prv.get(b.a.u)||{}).nat){NR.wT=now;return null}NR.loads=NR.loads.filter(t=>now-t<60000);if(NR.loads.length>=NLBUD){NR.budN++;return null}}
   if(NR.cur!==b.a.u){NR.cur=b.a.u;NR.pickN++}const w=b.lv;w.g=Math.min(OUTK,b.g);w.out=1;w.src=b.a.u;w.n=b.a.n;return w}catch(e){NR.err++;bad('เพลงของรถรอบตัว',e);return null}};
 const want=now=>{now=now||Date.now();const st=seat();RX.seat=st;scan(now);const w=st?inWant(st):null;if(w){w.g=1;w.out=0;NR.cur='';return w}if(!st){const q=TV9()?TV9().want():null;if(q){NR.cur='';return q}}/* รอบ 392: โทรทัศน์ในบ้านมาก่อนเพลงของรถข้างนอก */return outWant(st,now)},TV9=()=>MW.sys.tv,tvGo=()=>{try{const w=RX.w;if(!w||!w.tv||!w.pend||!RX.cur||RX.cur.k!==w.k||pst()!==1)return false;let c=+RX.p.getCurrentTime();if(!Number.isFinite(c)||c<0)c=0;const k=TV9().commit(c,isLive()?0:durMs(),titleOf());if(k){RX.cur.k=k;RX.land=1}return !!k}catch(e){bad('เริ่มนาฬิกาโทรทัศน์',e);return false}};
 /* ---------- ตัวเล่น YouTube ---------- */
 const gestOk=()=>{try{return !!(RX.gest||(navigator.userActivation&&navigator.userActivation.hasBeenActive))}catch(e){return !!RX.gest}};
 const apiLoad=now=>{try{const Y=window.YT;if(Y&&typeof Y.Player==='function'){RX.api=2;return true}
   if(RX.api===1&&now-RX.apiT<15000)return false;if(RX.apiN>=4&&now-RX.apiT<60000)return false;
   RX.api=1;RX.apiT=now;RX.apiN++;const old=document.getElementById('carsong268api');if(old)old.remove();
   if(typeof window.onYouTubeIframeAPIReady!=='function')window.onYouTubeIframeAPIReady=()=>{};
   const s=document.createElement('script');s.id='carsong268api';s.async=true;s.src=YTAPI;s.onerror=()=>{RX.api=0;RX.apiE++};document.head.appendChild(s);return false}catch(e){bad('โหลดตัวเล่น YouTube',e);return false}};
 /* กรอบตัวเล่นเป็นแถบเต็มความกว้างติดขอบบนของจอ สูง 200 ตัวเล่น 200 x 200 อยู่ชิดขวา ชื่อเพลงอยู่ทางซ้าย (ข้อกำหนดของ YouTube: ตัวเล่นไม่ต่ำกว่า 200 x 200 มองเห็นอยู่ ไม่มีอะไรบัง)
    ตอนแถบขึ้น เนื้อหาของเกมถูกดันลงเท่าความสูงของแถบ แล้วเลื่อนหน้าตามเท่ากัน ปุ่มของเกมจึงอยู่ที่เดิมบนจอ ไม่กระโดด และไม่มีปุ่มไหนถูกแถบทับจนกดไม่ได้ (เลื่อนหน้าขึ้นก็เจอครบ)
    เดิมเป็นกรอบลอยมุมขวาบน: บนโทรศัพท์พอเลื่อนหน้า กรอบไปทับปุ่มเลี้ยวขวาและปุ่มตามสถานการณ์ แตะแล้วโดนตัวเล่นแทน บนคอมพิวเตอร์ทับปุ่มของแผงปุ่ม 8 ปุ่ม (วัดจริงก่อนลงเว็บ)
    แถบอยู่ท้ายสุดของหน้าในลำดับของตัวอ่านหน้าจอ ปุ่มของเกมจึงมาก่อนเสมอ */
 const scY=y=>{try{window.scrollTo({top:Math.max(0,y),behavior:'instant'})}catch(e){try{window.scrollTo(0,Math.max(0,y))}catch(x){}}};
 /* ระยะเผื่อตอนเลื่อนหาปุ่มที่ได้ตัวชี้ (scroll-padding) ใส่เฉพาะโทรศัพท์ ที่เกมย้ายตัวชี้ไปที่ปุ่ม ปุ่มจึงไม่ไปอยู่ใต้แถบ บนคอมพิวเตอร์ตัวชี้อยู่ที่ตัวเกมทั้งก้อน ใส่แล้วหน้าเลื่อนเอง 22 จุดตอนปิดช่องพิมพ์ (วัดจริง) จึงไม่ใส่ */
 const SPT=()=>{try{return typeof isMob!=='undefined'&&isMob?BOXH+'px':''}catch(e){return ''}};
 const padSet=on=>{try{const H=document.documentElement,y0=Math.round(window.scrollY)||0;/* ดันที่ตัวหน้า (html) ไม่ใช่ที่ body: ระยะขอบของ body กับหัวเกมยังรวมกันเหมือนเดิม เนื้อหาจึงลงมา 200 พอดี (ดันที่ body วัดจริงได้เกิน 200) */
   if(on&&!RX.pad){H.style.paddingTop=BOXH+'px';H.style.paddingBottom=BOXH+'px';H.style.scrollPaddingTop=SPT();RX.pad=1;scY(y0+BOXH)}/* เติมที่ว่างท้ายหน้าเท่ากันด้วย หน้าสั้นหรือหน้าที่หดทีหลังก็ยังเลื่อนตามได้ครบ 200 ปุ่มจึงไม่ขยับ */
   else if(!on&&RX.pad){H.style.paddingTop='';H.style.paddingBottom='';H.style.scrollPaddingTop='';RX.pad=0;scY(y0-BOXH)}}catch(e){}};
 const padOk=()=>{try{const v=document.documentElement.style.paddingTop===BOXH+'px';return RX.vis?(RX.pad===1&&v):(RX.pad===0&&!v)}catch(e){return true}};
 const padFix=()=>{try{const H=document.documentElement,on=RX.vis?1:0;H.style.paddingTop=on?BOXH+'px':'';H.style.paddingBottom=on?BOXH+'px':'';H.style.scrollPaddingTop=on?SPT():'';RX.pad=on}catch(e){}};
 const boxMk=()=>{let b=document.getElementById('carsong268');if(b&&RX.box===b&&RX.wrap&&RX.wrap.parentNode===b)return b;if(b)b.remove();
   b=document.createElement('section');b.id='carsong268';b.setAttribute('aria-label',BOXLAB);
   b.style.cssText='position:fixed;top:0;left:0;right:0;height:'+BOXH+'px;z-index:40;background:#000;color:#fff;display:block;box-sizing:border-box;overflow:hidden';
   const c=document.createElement('div');c.id='carsong268t';c.style.cssText='position:absolute;top:0;left:0;right:'+BOXW+'px;bottom:0;padding:10px;font-size:16px;line-height:1.4;overflow:hidden;box-sizing:border-box';c.textContent='เพลงในรถ';
   const w=document.createElement('div');w.id='carsong268w';w.style.cssText='position:absolute;top:0;right:0;width:'+BOXW+'px;height:'+BOXH+'px';
   b.appendChild(c);b.appendChild(w);document.body.appendChild(b);RX.box=b;RX.capEl=c;RX.wrap=w;RX.vis=1;RX.visT=Date.now();padSet(1);return b};
 const boxSet=on=>{const b=RX.box;if(!b)return;if(on&&!RX.vis){b.style.display='block';RX.vis=1;RX.visT=Date.now();padSet(1)}else if(!on&&RX.vis){b.style.display='none';RX.vis=0;padSet(0)}};
 /* รอบ 324 (ผู้บงการสั่ง 25 ธ.ค. 2569 20:12 ทำตัวข้ามโฆษณา): เกมกดข้ามแทนไม่ได้ (YouTube ห้าม และกรอบเป็นคนละเว็บ) จึงพาไปถึงปุ่มข้ามของ YouTube เอง เดิมกรอบอยู่นอกลำดับ Tab คนใช้ตัวอ่านหน้าจอไปไม่ถึงปุ่ม
    ขึ้นในเมนูเฉพาะช่วงที่อาจมีโฆษณา (ยังไม่เข้าเพลง หรือ 45 วินาทีแรก หรือเพลงหยุดกลางทาง) เพลงมาแล้วหรือครบ 60 วินาที พาตัวชี้กลับมาที่เกมเอง */
 const AD={on:0,n:0,back:0,said:0},ADT='ข้ามโฆษณา ไปที่ตัวเล่น YouTube';
 const adRow=()=>!!(RX.cur&&RX.w&&!RX.hold&&RX.p&&RX.rdy&&RX.vis&&(RX.kd||'y')==='y'&&(!RX.land||RX.gapT||adLive(Date.now())||Date.now()-RX.ldT<45000));
 const adGo=()=>{try{const f=ifr(),c=CARS();if(!f||!RX.vis){tell('ตัวเล่นยังไม่ขึ้น',1);return false}if(c&&c.C&&c.C.on&&c.C.v>.05){tell('จอดรถก่อน',1);return false}AD.on=Date.now();AD.n++;acc();const foc=()=>{try{const q=ifr();if(AD.on&&q&&document.activeElement!==q)q.focus()}catch(e){}};foc();[80,300,700].forEach(ms=>setTimeout(foc,ms));/* โทรศัพท์วาดปุ่มใหม่หลังปิดเมนู แล้วพาตัวชี้ไปที่ปุ่มแรก จึงพากลับมาที่กรอบอีกครั้ง */tell(typeof isMob!=='undefined'&&isMob?'ตัวเล่น YouTube ปัดหาปุ่ม ข้าม แล้วแตะสองครั้ง':'ตัวเล่น YouTube กด Tab หาปุ่ม ข้าม แล้วกด Enter',1);return true}catch(e){AD.on=0;bad('ไปที่ตัวเล่น YouTube',e);return false}};
 const adBack=q=>{AD.on=0;AD.back++;acc();try{const f=ifr(),a=document.getElementById('app');if(f&&document.activeElement===f){f.blur();if(a&&!(typeof isMob!=='undefined'&&isMob))a.focus()}}catch(e){}if(!q)tell('กลับมาที่เกมแล้ว',1)};
 const adTick=now=>{if(AD.on){const f=ifr(),inn=!!f&&document.activeElement===f,on=RX.land&&RX.playT&&now-RX.playT>1500&&pst()===1&&now-AD.on>1500;if(!RX.w||!RX.cur||!inn&&now-AD.on>1500)adBack(1);else if(on||now-AD.on>60000)adBack(0)}
   if(RX.seat&&RX.cur&&!RX.hold&&(!RX.playT||!RX.land)&&RX.w&&!RX.w.out&&(RX.kd||'y')==='y'&&now-RX.ldT>6000&&AD.said!==RX.ldT){AD.said=RX.ldT;const h=MW.hint('rdad324','กด 9 เลือก ข้ามโฆษณา','แตะ เพลงในรถ เลือก ข้ามโฆษณา');if(h)tell((adLive(now)?'โฆษณาอยู่':'ถ้าเป็นโฆษณา')+h)}};
 const capSet=w=>{try{const c=RX.capEl;if(!c)return;const t=w.pend?'กำลังเปิด '+cut(w.tt||'เพลง',68):nowTxt(w.tt);if(c.textContent!==t)c.textContent=t}catch(e){}};
 const ifr=()=>{try{return RX.p&&typeof RX.p.getIframe==='function'?RX.p.getIframe():null}catch(e){return null}};
 const acc=()=>{try{const f=ifr();if(!f)return false;if(RX.kd==='t'&&f.tagName!=='IFRAME')return true;const n=RX.kd==='t'?'เครื่องเล่น TikTok':'เครื่องเล่นเพลง YouTube';const ti=AD.on?'0':'-1';if(f.getAttribute('tabindex')!==ti)f.setAttribute('tabindex',ti);if(f.getAttribute('title')!==n)f.setAttribute('title',n);return true}catch(e){return false}};
 const labOf=()=>RX.w&&RX.w.tv?'โทรทัศน์ จาก YouTube':RX.kd==='t'?'เครื่องเล่นเพลงในรถ จาก TikTok':BOXLAB;
 /* ความดังที่ตัวเล่นควรเป็นตอนนี้: เพลงในรถ = ระดับที่ตั้งไว้ เพลงของรถรอบตัว = ระดับที่ตั้งไว้ x ความดังตามระยะ ต่ำสุด 1 (ยังอยู่ในระยะ ไม่เงียบสนิท) (รอบ 269) */
 const volNow=()=>{const w=RX.w;return w&&w.tv?Math.max(1,Math.min(100,Math.round(100*(+w.g||0)))):w&&w.out?Math.max(1,Math.min(CFG.v,Math.round(CFG.v*(+w.g||0)))):CFG.v};
 const volSet=()=>{try{if(!RX.p||!RX.rdy)return false;const v=volNow();if(typeof RX.p.setOut==='function')RX.p.setOut(!!(RX.w&&RX.w.out));RX.p.setVolume(v);if(typeof RX.p.isMuted==='function'&&RX.p.isMuted())RX.p.unMute();if(RX.vol!==v)RX.volT=Date.now();RX.vol=v;return true}catch(e){return false}};
 const onRdy=()=>{try{RX.rdy=1;acc();volSet()}catch(e){bad('ตัวเล่นพร้อม',e)}};
 const onSt=e=>{try{const s=e&&Number.isInteger(e.data)?e.data:-9,now=Date.now(),prev=RX.st;RX.st=s;RX.stT=now;RX.stN++;
   if(s!==1&&prev===1)RX.gapT=now;
   if(s===1||s===3){const k=RX.cur?RX.cur.k:'';/* รอบ 269: สถานะจบแล้วเครื่องเล่นกลับมาเล่นหรือโหลดต่อเอง แปลว่ายังไม่ใช่เพลงจบ (เอกสารของ YouTube ไม่บอกว่าโฆษณาจบแล้วรายงานอย่างไร) ยกเลิกการดับวิทยุและเครื่องหมายเพลงจบ */if(k&&OW.endT&&OW.endK===k){OW.endT=0;OW.endK=''}if(k&&RX.endK===k)RX.endK=''}
   if(s===1){if(RX.land&&RX.gapT&&now-RX.gapT>4000){RX.land=0;RX.land0=0}/* หยุดเล่นไปนานเกิน 4 วินาที (โฆษณาคั่น หรือสะดุดยาว) กลับมาแล้วเข้าท่อนล่าสุดทันที */RX.gapT=0;RX.loopN=0;RX.playT=now;if(RX.cur)RX.cur.ok=1;if(!RX.hold)volSet();if(RX.w&&RX.w.tv)tvGo();else if(OW.pend)ownCommit()}
   else if(s===0){const o=OW.on;if(o&&!o.lp&&RX.cur&&RX.cur.k===kOf(o)&&!OW.endT){OW.endT=now+(plOn()||nxOn()?ADVGAP:4000);OW.endK=kOf(o)}/* รอ 4 วินาทีค่อยดับวิทยุ ผู้โดยสารที่ช้ากว่าเล็กน้อยได้ฟังจนจบ */if(RX.cur&&RX.w&&RX.w.k===RX.cur.k&&!RX.w.lp){RX.endK=RX.cur.k;RX.endD=RX.w.d}}}catch(x){bad('สถานะตัวเล่น',x)}};
 const onErr=e=>{try{const c=e&&Number.isInteger(e.data)?e.data:0,k=RX.cur?RX.cur.k:'',kd=RX.kd;RX.errC=c;if(!k)return;if(kd==='t'&&c===3002&&!gestOk()){RX.kick=1;return}/* ยังไม่เคยกดปุ่ม เบราว์เซอร์จึงห้ามเล่น กดปุ่มแรกแล้วเล่นเอง */RX.errK=k;const P=OW.pend;
   if((kd==='t'?c===1001||c===1002:c===100||c===101||c===150)&&RX.cur){const L9=LIB();if(L9)L9.bad({s:kd,v:RX.cur.v})}/* รอบ 323: บอกคลังว่าเปิดไม่ได้ เซิร์ฟเวอร์ตรวจเองแล้วเอาออก */
   if(RX.w&&RX.w.tv&&RX.w.k===k){TV9().lost(k,errTx(c));return}/* รอบ 392 */
   if(P&&k===pk(P)&&P.auto===2){OW.pend=null;PL.bad[P.v]=1;PL.skip++;PL.t=0;if(++PL.row>=5){PL.row=0;OW.on=null;tell('เปิดเพลงถัดไปไม่ได้ เลือกเพลงใหม่',1)}else nxPrep()}/* รอบ 323: เพลงต่อเองเปิดไม่ได้ ข้ามเงียบๆ ไปเพลงถัดไป 5 เพลงติดกันจึงหยุดแล้วบอก */
   else if(P&&k===pk(P)&&P.fd&&c!==9001&&TK()&&TK().onFail(P.v)){/* รอบ 322: คลิปที่เลื่อนมาในหน้า TikTok เปิดไม่ได้ หน้านั้นเลื่อนไปคลิปถัดไปให้แล้ว */}
   else if(P&&k===pk(P)){OW.pend=null;if(P.auto){PL.bad[P.v]=1;PL.skip++;/* รอบ 270: เพลงถัดไปในรายการวนเปิดไม่ได้ ข้ามเงียบๆ รอบลูปหน้าเปิดเพลงถัดไป ถ้าเหลือเพลงเดียวที่เปิดได้ วนเพลงนั้น */if(!plOn()){const o=OW.on;if(o&&CFG.lp&&!PL.bad[o.v]){o.t0=Math.round(sNow());o.lp=1;RX.endK=''}else{OW.on=null;tell(errTx(c),1)}}}else tell(errTx(c),1)}/* เพลงเดิม (ถ้ามี) เล่นต่อเอง เพราะสิ่งที่ควรเล่นกลับเป็นเพลงที่ประกาศไว้ */
   else if(RX.w&&RX.w.out){/* รอบ 269: เพลงของรถรอบตัวเล่นในเครื่องนี้ไม่ได้ ข้ามเงียบๆ (ไม่ใช่เพลงที่เราเลือก ไม่ต้องบอก) ตัวเลือกเพลงไม่เลือกเพลงนี้อีก */}
   else if(RX.seat&&!RX.seat.own)tell('เพลงที่คนขับเปิด เล่นในเครื่องนี้ไม่ได้');
   else if(RX.seat&&RX.seat.own&&OW.on&&k===kOf(OW.on)){OW.on=null;tell(errTx(c))}}catch(x){bad('ตัวเล่นแจ้งข้อผิดพลาด',x)}};
 const errTx=c=>(RX.kd==='t'&&TK()&&TK().TEXT[c])||ERRT[c]||'เปิดเพลงไม่ได้ เลือกเพลงอื่น';
 const onBlk=()=>{RX.kick=1};
 /* รอบ 322 ตัวเล่นแต่ละชนิดมีช่องของตัวเองในแถบ (kBox) สลับชนิด: YouTube พักไว้พร้อมเพลงของมัน TikTok หยุดและเอากรอบออก แล้วหยิบอีกตัวมาใช้ (plUse) ไม่สร้างใหม่ทุกครั้ง ข้อความจากตัวที่ไม่ได้ใช้อยู่ไม่นับ ถ้าตัวนั้นเล่นขึ้นมาเองสั่งพักทันที
    รอบ 324 (B324-10): เดิมสลับชนิดแล้วหยุดทิ้ง เดินผ่านรถที่เปิดคลิปแล้วกลับมาที่เพลงของตัวเองได้โหลดใหม่ โฆษณาอีกรอบ */
 const kBox=(kd,mk)=>{let c=document.getElementById('carsong268_'+kd);if(!c&&mk&&RX.wrap){c=document.createElement('div');c.id='carsong268_'+kd;c.style.cssText='position:absolute;top:0;left:0;right:0;bottom:0';RX.wrap.appendChild(c)}return c};
 const idleStop=q=>{try{if(q){q.cur=null;q.hold=0}if(q&&q.p&&q.rdy&&typeof q.p.stopVideo==='function')q.p.stopVideo()}catch(e){}},idleHold=q=>{try{if(!q||!q.p||!q.rdy)return;if(!q.cur){idleStop(q);return}q.p.setVolume(0);q.p.pauseVideo()}catch(e){idleStop(q)}},idleQ=()=>KP[RX.kd==='t'?'y':'t'],idleLoud=()=>{const q=idleQ();if(!q||!q.p||!q.rdy)return false;const s=q.p.getPlayerState();return s===1||(s===3&&!q.cur)};
 const kShow=()=>{['y','t'].forEach(k=>{const c=kBox(k);if(c)c.style.display=k===RX.kd?'block':'none'});try{if(RX.box&&RX.box.getAttribute('aria-label')!==labOf())RX.box.setAttribute('aria-label',labOf())}catch(e){}};
 const evOf=q=>({onReady:()=>{q.rdy=1;if(RX.q===q){RX.rdy=1;onRdy()}},onStateChange:e=>{if(RX.q===q)onSt(e);else if(e&&(e.data===1||e.data===3))idleHold(q)},onError:e=>{if(RX.q===q)onErr(e)},onAutoplayBlocked:()=>{if(RX.q===q)onBlk()}});
 const plUse=kd=>{if(RX.kd===kd)return;const a=RX.q,now=Date.now();if(RX.kd==='t'||!RX.cur||!a)stopNow();else{a.cur=RX.cur;a.hold=RX.hold||now;idleHold(a)}RX.kick=0;RX.kd=kd;const q=RX.q=KP[kd];if(q&&q.cur&&now-q.hold>HOLDMAX)idleStop(q);RX.p=q?q.p:null;RX.rdy=q?q.rdy:0;RX.mk=q?q.mk:0;RX.cur=q&&q.cur||null;RX.hold=q&&q.cur?q.hold||now:0;if(q){q.cur=null;q.hold=0}RX.st=-9;RX.stT=now;RX.vol=-1;kShow()};
 const plMk=now=>{try{if(RX.p)return true;const kd=RX.kd,T9=kd==='t'?TK():null;if(kd==='t'?!T9:RX.api!==2)return false;RX.mkL=RX.mkL.filter(t=>now-t<60000);if(RX.mkL.length>=4)return false;RX.mkL.push(now);
   boxMk();const c=kBox(kd,1);c.textContent='';const h=document.createElement('div');h.id='carsong268'+(kd==='t'?'k':'p');c.appendChild(h);const q=KP[kd]=RX.q={kd,p:null,rdy:0,mk:now,cur:null,hold:0};RX.rdy=0;RX.mk=now;RX.mkN++;RX.cur=null;RX.hold=0;RX.st=-9;RX.vol=-1;kShow();
   if(kd==='t'){q.p=RX.p=T9.mkPl(h,evOf(q));q.rdy=RX.rdy=1}else q.p=RX.p=new window.YT.Player('carsong268p',{width:BOXW,height:BOXH,playerVars:{playsinline:1,controls:1,rel:0,hl:'th',origin:location.origin},events:evOf(q)});return true}catch(e){KP[RX.kd]=null;RX.q=null;RX.p=null;bad('สร้างตัวเล่นเพลง',e);return false}};
 const plOk=()=>{try{const f=RX.p&&typeof RX.p.getIframe==='function'?RX.p.getIframe():null;return !!f&&f.isConnected&&!!RX.box&&RX.box.contains(f)}catch(e){return false}};
 const plDrop=q=>{if(!q)return;try{if(q.p&&typeof q.p.destroy==='function')q.p.destroy()}catch(e){}if(KP[q.kd]===q)KP[q.kd]=null;try{const c=kBox(q.kd);if(c)c.textContent=''}catch(e){}};
 const plKill=all=>{if(all===1)plDrop(idleQ());plDrop(RX.q);RX.q=null;RX.p=null;RX.rdy=0;RX.cur=null;RX.hold=0;RX.st=-9;RX.vol=-1;R.killN++};/* all 1 = ทิ้งทั้งสองชนิด */
 const stopNow=()=>{try{if(RX.p&&RX.rdy&&typeof RX.p.stopVideo==='function')RX.p.stopVideo()}catch(e){}RX.cur=null;RX.kick=0;RX.hold=0};
 const hardStop=()=>{stopNow();idleStop(idleQ());boxSet(0);RX.w=null};
 const load=(w,now)=>{try{let ss;if(w.pend)ss=0;else if(w.pos<0)ss=undefined;else{ss=w.pos+LOADLAT;if(w.lp&&w.pos<3)ss=0;if(w.d>0&&ss>=w.d/1000-1){if(w.lp)ss=0;else{RX.endK=w.k;RX.endD=w.d;if(RX.cur)stopNow();return false}}}
   RX.cur={k:w.k,v:w.v,t:now,ss:ss||0};RX.hold=0;RX.loadT=now;RX.ldT=now;RX.playT=0;RX.errC=0;RX.loadN++;RX.seeks.length=0;RX.res.length=0;RX.syncOff=0;RX.land=0;RX.land0=0;RX.landT=0;RX.landN=0;RX.gapT=0;RX.loopN=0;RX.kick=gestOk()?0:1;adZero();RX.vol=-1;volSet();if(w.out){NR.loads.push(now);NR.loadN++}
   const o={videoId:w.v};if(ss!==undefined)o.startSeconds=Math.max(0,Math.round(ss*10)/10);RX.st=-1;RX.stT=now;RX.p.loadVideoById(o);return true}catch(e){RX.cur=null;RX.failT=now;bad('สั่งเล่นเพลง',e);return false}};
 /* ---------- รอบ 324 ข้อห้ามร้ายแรง (ผู้บงการสั่ง 25 ธ.ค. 2569 20:12 "เวลากดออกจากรถเข้ารถมาก็เป็นโฆษณาอีกแล้ว"): ห้ามโหลดเพลงเดิมซ้ำ โหลดหนึ่งครั้งคือโอกาสได้โฆษณาหนึ่งรอบ ----------
    ไม่ต้องได้ยินแล้ว (ลงจากรถ เดินพ้นระยะ เข้าอาคาร ปิดเพลงจากรถรอบตัว เครื่อง iPhone) = พักตัวเล่นไว้ (hold) ไม่หยุด กลับมาแล้วเล่นต่อที่ท่อนล่าสุด (back)
    เพลงเดิมถูกเปิดใหม่ (เปิดซ้ำ รอบการเล่นใหม่) = เลื่อนตำแหน่งในตัวเล่นเดิม (again) โหลดจริงเฉพาะเพลงที่ตัวเล่นไม่ได้ถืออยู่
    หยุดจริงเมื่อเกมหยุด ตัวเล่นเสีย พักนานเกิน HOLDMAX หรือสั่งพักแล้วยังดังเกิน 15 วินาที (เพลงผี) / ไม่บัง ไม่ข้าม ไม่แก้โฆษณาของ YouTube เพราะข้อกำหนดนักพัฒนาของ YouTube ห้าม (docs/rules/car-song-ads-r324.md) */
 const HOLDMAX=1800000;
 const hold=now=>{const c=RX.cur;if(!c)return;if(RX.kd==='t'){stopNow();return}/* คลิป TikTok ไม่มีโฆษณาก่อนคลิป หยุดแล้วเอากรอบออกแบบรอบ 322 */if(!RX.hold){RX.hold=now;R.holdN++;try{if(RX.p&&RX.rdy)RX.p.setVolume(0);RX.vol=0}catch(e){}}if(!RX.p||!RX.rdy||now-RX.hold>HOLDMAX){stopNow();return}
   const s=pst();if(s===5){stopNow();return}if(s!==1&&s!==3&&s!==-1)return;if(s===1&&now-RX.hold>15000){stopNow();return}if(s!==1&&now-RX.hpT<2000)return;RX.hpT=now;try{RX.p.pauseVideo()}catch(e){stopNow()}};/* ยังไม่เริ่มหรือกำลังโหลด (โฆษณา) ความดังเป็น 0 อยู่แล้ว ถือต่อได้ สั่งพักซ้ำทุก 2 วินาทีจนพัก */
 const fresh=now=>{RX.hold=0;RX.loadT=now;RX.playT=0;RX.errC=0;RX.land=0;RX.land0=0;RX.landT=0;RX.landN=0;RX.gapT=0;RX.loopN=0;RX.seeks.length=0;RX.res.length=0;RX.syncOff=0;RX.kick=0;adZero();RX.vol=-1;volSet()};
 const back=(w,now)=>{try{const s=pst();fresh(now);R.backN++;if(s===5||s===-9){stopNow();return}if(!w.pend&&w.pos>=0&&RX.cur.ok)RX.p.seekTo(Math.max(0,w.pos+.3),true);RX.p.playVideo()}catch(e){bad('เล่นเพลงที่พักไว้ต่อ',e);stopNow()}};
 const again=(w,now)=>{try{const c=RX.cur,s=pst(),h9=RX.hold;if(!c||c.v!==w.v||s===5||s===-9||RX.errK===c.k)return false;const vd=vdat();if(vd&&vd.video_id&&vd.video_id!==w.v)return false;
   fresh(now);R.againN++;RX.endK='';RX.cur={k:w.k,v:w.v,t:now,ss:0,ok:c.ok,re:1};if(s===3||s===-1){if(h9)RX.p.playVideo();return true}/* ยังโหลดอยู่หรือโฆษณากำลังเล่น เปลี่ยนแค่ชื่อรอบการเล่น ถูกพักอยู่สั่งเล่นต่อด้วย ไม่อย่างนั้นเงียบค้าง (B324-19) */
   if(w.pend||w.pos>=0)RX.p.seekTo(w.pend?0:Math.max(0,w.pos+.3),true);if(s!==1)RX.p.playVideo();return true}catch(e){bad('เปิดเพลงเดิมซ้ำ',e);return false}};
 /* ไล่ตำแหน่งเฉพาะตอนคลาดจริงเกิน 3 วินาที และไม่ถี่ (บทเรียน: ไล่ทั้งที่ไม่คลาด เพลงกระโดดไปมา) ช่วงสะดุดสั้นๆ ปล่อยให้ตัวเล่นฟื้นเอง */
 const sync=(w,now)=>{try{if(w.pos<0||w.pend||now<RX.syncOff||now-RX.loadT<4000||now-RX.seekT<SEEKGAP||now-RX.playT<1500)return;const cur=+RX.p.getCurrentTime();if(!Number.isFinite(cur))return;
   let dd=w.pos-cur;if(w.lp&&w.d>0){const D=w.d/1000;if(dd>D/2)dd-=D;else if(dd<-D/2)dd+=D}if(Math.abs(dd)<=DRIFT)return;if(w.d>0&&w.pos+.3>=w.d/1000-1)return;
   RX.seeks=RX.seeks.filter(t=>now-t<60000);if(RX.seeks.length>=3)return;/* รอบ 269: งบ 3 ครั้งต่อนาทีแบบหน้าต่างเลื่อน เดิมครบ 3 แล้วปิดตัวไล่ 2 นาที ถ้างบหมดระหว่างโฆษณา เพลงค้างท่อนเก่านาน (B269-01) */RX.seeks.push(now);RX.seekT=now;R.seekN++;RX.p.seekTo(Math.max(0,w.pos+.3),true)}catch(e){bad('ไล่ตำแหน่งเพลง',e)}};
 /* ตัวเล่นถูกพักโดยสิ่งอื่น (จอพัก สายเข้า) ทั้งที่เพลงยังควรเล่น: สั่งเล่นต่อที่ตำแหน่งจริง ไม่เกิน 3 ครั้งต่อนาที */
 const resume=(w,now)=>{try{if(now-RX.stT<1000)return;RX.res=RX.res.filter(t=>now-t<60000);if(RX.res.length>=3)return;RX.res.push(now);R.resN++;if(w.pos>=0&&!w.pend)RX.p.seekTo(Math.max(0,w.pos+.3),true);RX.p.playVideo()}catch(e){bad('สั่งเล่นเพลงต่อ',e)}};
 /* ---------- รอบ 269 (ผู้บงการสั่ง 22 ธ.ค. 2569 23:40 "เวลาขึ้นรถ โฆษณามันชอบดัง แทนที่จะดังตอนที่คนอื่นเขาฟังไปถึงล่าสุดแล้ว" และ 23:43 "ไปเช็คดูของเขา แล้วเอามาปรับของเรา"): เข้าท่อนล่าสุดทันทีหลังโหลดทุกครั้ง ----------
    เอกสารของเครื่องเล่น YouTube ไม่ได้บอกว่าตอนโฆษณาเครื่องเล่นรายงานสถานะ เวลา และความยาวอย่างไร จึงทำให้ถูกทุกแบบ ไม่เดา:
    หลังโหลดยังไม่นับว่าเข้าท่อนแล้ว (RX.land 0) จนกว่าเครื่องเล่นเล่นเพลงนั้นจริง (รหัสวิดีโอตรง ความยาวตรงกับแถวข้อมูล) และตำแหน่งต่างจากนาฬิกาเพลงไม่เกิน DRIFT
    ถ้าต่าง สั่งไปท่อนล่าสุดทันที (ไม่รอ 1.5 วินาทีแบบตัวไล่ปกติ) ลองใหม่ทุก LANDGAP จนเข้า ไม่นับในงบ 3 ครั้งต่อนาทีของตัวไล่ปกติ เข้าท่อนแล้วจึงใช้กติกาเดิมของรอบ 268 (กฎข้อ 3.1.3)
    ความยาวไม่ตรงนานเกิน LANDDUR ถือว่าเป็นเพลงแล้วไล่ตามปกติ (กันแถวข้อมูลที่ความยาวคลาดจนไม่มีวันเข้าท่อน) พ้น LANDMAX หลังโหลดเลิกโหมดนี้ */
 const LANDGAP=3000,LANDMAX=180000,LANDDUR=45000,DURTOL=2500,ANCWIN=90000,ANCMAX=3;
 const isSong=(w,now)=>{try{const vd=vdat();if(vd&&typeof vd.video_id==='string'&&vd.video_id&&vd.video_id!==w.v)return false;const d2=durMs();return !(w.d>0&&d2>0&&Math.abs(d2-w.d)>DURTOL&&now-RX.land0<LANDDUR)}catch(e){return true}};
 const landTry=(w,now)=>{try{if(w.pos<0||now-RX.loadT>LANDMAX){RX.land=1;return}if(!RX.land0)RX.land0=now;if(now-RX.playT<400||!isSong(w,now))return;const cur=+RX.p.getCurrentTime();if(!Number.isFinite(cur))return;
   let dd=w.pos-cur;if(w.lp&&w.d>0){const D=w.d/1000;if(dd>D/2)dd-=D;else if(dd<-D/2)dd+=D}if(Math.abs(dd)<=DRIFT||(w.d>0&&w.pos+.3>=w.d/1000-1)){RX.land=1;return}
   if(now-RX.landT<LANDGAP)return;/* ตรวจว่าเข้าท่อนแล้วทุกรอบลูป ส่วนคำสั่งเลื่อนเว้นระยะ LANDGAP */
   RX.landT=now;RX.seekT=now;RX.landN++;R.landN++;R.seekN++;RX.p.seekTo(Math.max(0,w.pos+.3),true)}catch(e){bad('เข้าท่อนล่าสุดของเพลง',e)}};
 /* เจ้าของรถเป็นเจ้าของนาฬิกาเพลง (กฎรอบ 268 ข้อ 3.1.1 นาฬิกาเริ่มตอนเจ้าของได้ยินจริง): ใน ANCWIN หลังเริ่มนาฬิกา ถ้าเครื่องเล่นของเจ้าของบอกความยาวเปลี่ยนไป (ตอนเริ่มนาฬิกายังเป็นโฆษณา)
    หรือท่อนที่เจ้าของได้ยินจริงต่างจากนาฬิกาเกิน DRIFT ให้ตั้งนาฬิกาใหม่ตามที่เจ้าของได้ยินจริง เลขรอบการเล่นเดิม คนอื่นจึงไม่โหลดเพลงใหม่ แค่ไล่ตำแหน่งตาม ไม่เกิน ANCMAX ครั้งต่อเพลง
    พ้นช่วงนี้เจ้าของไล่ตามนาฬิกาเหมือนคนอื่น (เพลงของเจ้าของไม่ถูกข้ามท่อนต้นเพราะโฆษณา และคนอื่นไม่ได้ยินล้ำหน้าเจ้าของ) */
 const anchor=(w,now)=>{try{const o=OW.on;if(!o||!RX.cur||RX.cur.k!==kOf(o)||!OW.aT||now-OW.aT>ANCWIN||OW.reN>=ANCMAX||now-RX.playT<400||now-OW.reT<2000)return false;
   const cur=+RX.p.getCurrentTime();if(!Number.isFinite(cur)||cur<0)return false;const lv1=isLive(),d2=lv1?0:durMs(),dCh=!lv1&&d2>0&&o.d>0&&Math.abs(d2-o.d)>DURTOL;
   let pos=(sNow()-o.t0)/1000;const D=(dCh?d2:o.d)/1000;if(o.lp&&D>0)pos=((pos%D)+D)%D;let dd=pos-cur;if(o.lp&&D>0){if(dd>D/2)dd-=D;else if(dd<-D/2)dd+=D}
   if(!dCh&&Math.abs(dd)<=DRIFT)return false;
   o.t0=Math.round(sNow()-cur*1000);if(dCh){o.d=d2;histDur(o.v,d2)}OW.reN++;OW.reT=now;RX.land=1;R.ancN++;return true}catch(e){bad('ตั้งนาฬิกาเพลงใหม่',e);return false}};
 /* เล่นวน: เพลงจบแล้วเลื่อนกลับไปท่อนตามนาฬิกา (ต้นเพลง) แล้วเล่นต่อ ไม่โหลดเพลงใหม่ทุกรอบ จึงไม่มีโฆษณาก่อนเพลงทุกรอบ สั่งแล้วไม่ติด 2 ครั้งจึงโหลดใหม่แบบเดิม */
 const loopGo=(w,now)=>{try{if(now-RX.loadT<1500||now-RX.loopT<2500)return;if(RX.loopN>=2){RX.loopN=0;RX.loopT=now;load(w,now);return}
   RX.loopT=now;RX.loopN++;R.loopN++;RX.land=0;RX.land0=0;RX.landT=0;const D=w.d>0?w.d/1000:0,t=w.pos>=3&&(!D||w.pos<D-2)?w.pos:0;RX.p.seekTo(t,true);RX.p.playVideo()}catch(e){bad('เล่นวน',e)}};
 const tune=now=>{if(halted()){if(RX.cur||RX.vis)hardStop();return}
   const w=want(now);RX.w=w;
   if(!w){if(RX.cur)hold(now);boxSet(0);return}/* รอบ 324: พักไว้ ไม่หยุด */
   if(RX.p&&RX.rdy&&RX.cur&&RX.vol!==volNow())volSet();/* รอบ 269: ความดังตามสิ่งที่ควรเล่นตอนนี้ทันที ทุกสถานะของตัวเล่น (ลงจากรถตอนเพลงกำลังโหลด ก็ไม่ดังเกินความดังนอกรถ) */
   if(now-RX.failT<3000)return;plUse(kdOf(w.v));/* รอบ 322: คลิปของ TikTok หรือ YouTube ใช้ตัวเล่นของตัวเอง */
   if(RX.kd==='y'&&!apiLoad(now)){const P=OW.pend;if(P&&now-P.t>20000){OW.pend=null;tell('โหลดเครื่องเล่นเพลงไม่ได้ ตรวจอินเทอร์เน็ต',1)}return}
   if(!RX.p&&!plMk(now))return;
   if(!RX.rdy){if(now-RX.mk>20000)plKill();return}
   if(!plOk()){plKill();return}
   boxSet(1);capSet(w);const c=RX.cur;if(c&&RX.hold&&c.k===w.k){back(w,now);return}
   if(!c||c.k!==w.k){if(RX.errK===w.k||(RX.endK===w.k&&!w.lp&&RX.endD===w.d))return;/* รอบ 269: ความยาวในแถวข้อมูลเปลี่ยน (เจ้าของตั้งนาฬิกาใหม่หลังโฆษณา) เครื่องหมายเพลงจบของความยาวเดิมใช้ไม่ได้แล้ว */if(c&&!w.own1&&now-RX.loadT<2500)return;if(again(w,now))return;load(w,now);return}
   const s=pst();
   if(s===1){if(RX.vol!==volNow())volSet();if(w.pend){if(w.tv)tvGo();else ownCommit()}else if(w.own1&&anchor(w,now)){/* ตั้งนาฬิกาเพลงใหม่ตามที่เจ้าของได้ยินจริงแล้ว */}else if(!RX.land)landTry(w,now);else sync(w,now)}
   else if(s===0){if(w.lp&&!w.pend)loopGo(w,now);else if(!w.pend){RX.endK=w.k;RX.endD=w.d}}
   else if(s===2)resume(w,now);
   else if(s===-1)adS(now);
   else if(s===3){if(now-RX.stT>30000&&now-RX.loadT>180000)load(w,now)}/* ค้างนานจริงจึงโหลดใหม่ (บทเรียน: เปิดสตรีมใหม่เร็วเกิน เพลงกระโดดและซ้ำ) รอบ 269: จาก 15 วินาทีและนาทีละครั้ง เป็น 30 วินาทีและ 3 นาทีละครั้ง เพราะถ้าช่วงโฆษณาถูกรายงานเป็นกำลังโหลด การโหลดใหม่จะได้โฆษณาอีกรอบไม่จบ */
   /* สถานะยังไม่เริ่ม: รอ ไม่โหลดซ้ำเอง เพราะอาจมีโฆษณาของ YouTube เล่นอยู่ ถ้าเบราว์เซอร์ห้ามเล่นเองเพราะยังไม่เคยกดปุ่ม ตัวรับการกดปุ่มครั้งแรก (gestOn) สั่งโหลดใหม่ */};
 /* รอบ 269: ก้าวแล้วความดังของเพลงจากรถรอบตัวเปลี่ยนทันที ไม่รอรอบลูป 0.25 วินาที (เช็คลิสต์ข้อ 16 ลงทะเบียนใน HOOK.stepAu) เบา: ทำเฉพาะตอนเพลงของรถรอบตัวเล่นอยู่ และเปลี่ยนแค่ความดัง เปลี่ยนคันหรือเปลี่ยนเพลงปล่อยให้รอบลูปทำ */
 const stepVol=()=>{try{const w0=RX.w;if(!w0||!w0.out||!RX.cur||!RX.p||!RX.rdy||halted())return;NR.stepN++;const w=want(Date.now());if(!w||!w.out||w.k!==w0.k||w.src!==w0.src)return;RX.w=w;if(RX.vol!==volNow())volSet()}catch(e){NR.err++}};
 const stepOn=()=>{try{if(typeof HOOK==='undefined')return false;const L=HOOK.stepAu=HOOK.stepAu||[];if(L.indexOf(stepVol)<0)L.push(stepVol);return true}catch(e){return false}};
 const stepOk=()=>{try{return Array.isArray(HOOK.stepAu)&&HOOK.stepAu.indexOf(stepVol)>=0}catch(e){return false}};
 /* ---------- ค้นหาเพลง ---------- */
 const SR={cap:0,capT:0,capBusy:0,seq:0,t:0,off:0,n:0,hitDev:0,hitShared:0,putN:0,hits:null,hitsT:0};
 const QC={q:{}};
 const qLoad=()=>{try{const j=JSON.parse(localStorage.getItem(LSQ)||'null'),now=Date.now();if(j&&typeof j==='object'&&j.q&&typeof j.q==='object')Object.keys(j.q).slice(0,QMAX*2).forEach(k=>{const c=j.q[k];if(c&&Number.isFinite(c.t)&&now-c.t<QTTL&&Array.isArray(c.i)){const i=c.i.map(itOk).filter(Boolean).slice(0,10);if(i.length&&k===nq(k))QC.q[k]={t:c.t,i}}})}catch(e){}};
 const qPut=(s,it)=>{try{QC.q[s]={t:Date.now(),i:it.slice(0,10)};const ks=Object.keys(QC.q);if(ks.length>QMAX)ks.sort((a,b)=>QC.q[a].t-QC.q[b].t).slice(0,ks.length-QMAX).forEach(k=>{delete QC.q[k]});localStorage.setItem(LSQ,JSON.stringify(QC))}catch(e){}};
 const itOk=x=>x&&typeof x==='object'&&VRE.test(x.v)?{v:x.v,t:clean(x.t),ch:clean(x.ch).slice(0,40)}:null;
 /* รอบ 291 (B291-13): อ่านจากตัวเข้าสู่ระบบ (auth.app) ไม่ใช่จากฐานข้อมูล ฐานข้อมูลเป็นเซิร์ฟเวอร์ไทยแล้วไม่มีช่อง app ค้นหาเพลงกับเพลงฮิตจึงหายจากเมนูทุกเครื่องตั้งแต่วันย้าย ตัวกัน rd_key291 */
 const keyOf=()=>{try{const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP,ap=M&&M.auth&&M.auth.app,k=ap&&ap.options?ap.options.apiKey:'';return typeof k==='string'&&/^[A-Za-z0-9_-]{20,80}$/.test(k)?k:''}catch(e){return ''}};
 const keyOk=()=>!!keyOf()&&SR.cap>=0;
 const getJ=(url,ms)=>new Promise(res=>{let done=0,ac=null;const fin=o=>{if(!done){done=1;res(o)}};try{ac=new AbortController()}catch(e){}
   const tm=setTimeout(()=>{try{if(ac)ac.abort()}catch(e){}fin({ok:0,st:0,j:null})},ms||8000);
   try{fetch(url,{signal:ac?ac.signal:undefined,credentials:'omit',cache:'no-store'}).then(r=>r.json().then(j=>({ok:r.ok?1:0,st:r.status,j}),()=>({ok:r.ok?1:0,st:r.status,j:null}))).then(o=>{clearTimeout(tm);fin(o)},()=>{clearTimeout(tm);fin({ok:0,st:0,j:null})})}catch(e){clearTimeout(tm);fin({ok:0,st:0,j:null})}});
 const FLD=encodeURIComponent('items(id,snippet(title,channelTitle,liveBroadcastContent),status(embeddable))');
 /* ถามครั้งเดียวว่าคีย์ของเกมใช้บริการของ YouTube ได้ไหม (1 หน่วยของโควตาก้อนใหญ่) ใช้ไม่ได้ เมนูไม่ขึ้นรายการค้นหา (บทเรียน: ช่องวางลิงก์ที่ใช้ไม่ได้จริงแต่ยังโชว์) */
 const capProbe=()=>{try{const k=keyOf(),now=Date.now();if(!k||SR.capBusy||SR.cap===1||now-SR.capT<(SR.cap===-1?6*3600000:30000))return;SR.capBusy=1;SR.capT=now;
   getJ(YT3+'videos?part=id&id=M7lc1UVf-VE&fields='+encodeURIComponent('items(id)')+'&key='+encodeURIComponent(k),8000).then(o=>{SR.capBusy=0;SR.capT=Date.now();if(o.ok)SR.cap=1;else if(o.st>=400&&o.st<500&&!isQuota(o.j)){SR.cap=-1;try{bugLog('เพลงในรถ','YouTube ไม่รับการค้นเพลงของเกม ตอบ '+o.st+' '+whyJ(o.j))}catch(e){}}})}catch(e){SR.capBusy=0}};/* รอบ 291: ค้นครบจำนวนของวันไม่ใช่กุญแจใช้ไม่ได้ เมนูต้องอยู่ กดแล้วบอกเหตุ */
 const whyJ=j=>{try{const e=j&&j.error,r=(e&&Array.isArray(e.errors)&&e.errors[0]&&e.errors[0].reason)||(e&&e.status)||'';return /^[A-Za-z_]{1,40}$/.test(r)?r:''}catch(e){return ''}};
 const isQuota=j=>{try{const e=j&&j.error,s=JSON.stringify(e||{});return /quota|rateLimit|dailyLimit/i.test(s)}catch(e){return false}};
 const mapV=x=>{try{const sn=x&&x.snippet,sr=!!(x&&x.id&&typeof x.id==='object'),v=x&&(sr?x.id.videoId:x.id),un=sr?unent:(q=>String(q==null?'':q));if(!sn||!VRE.test(v))return null;if(sn.liveBroadcastContent&&sn.liveBroadcastContent!=='none')return null;if(x.status&&x.status.embeddable===false)return null;
   const t=clean(un(sn.title));return t?{v,t,ch:clean(un(sn.channelTitle)).slice(0,40)}:null}catch(e){return null}};
 const dbGet=path=>{try{const M=net();if(!M)return Promise.resolve(undefined);const rf=M.rt.ref(M.rdb,path);
   if(typeof M.rt.get==='function')return TOx(M.rt.get(rf),6000).then(sn=>sn&&typeof sn.val==='function'?sn.val():null,()=>undefined);
   return new Promise(res=>{let un=null,done=0;const fin=v=>{if(done)return;done=1;try{if(typeof un==='function')un()}catch(e){}res(v)};try{un=M.rt.onValue(rf,sn=>fin(sn&&typeof sn.val==='function'?sn.val():null),()=>fin(undefined));if(done&&typeof un==='function')un()}catch(e){fin(undefined)}setTimeout(()=>fin(undefined),6000)})}catch(e){return Promise.resolve(undefined)}};
 /* ผลค้นที่ผู้เล่นคนอื่นเคยค้นไว้ (อายุไม่เกิน 30 วัน คำค้นตรงกันทุกตัวอักษร) คืนรายการรหัสวิดีโอ หรือ null */
 const shared=s=>dbGet(SCH+qKey(s)).then(v=>{try{if(!v||typeof v!=='object')return null;const now=sNow();let best=null;Object.keys(v).slice(0,50).forEach(k=>{const r=v[k];if(!r||typeof r!=='object'||r.tt!==s||typeof r.m!=='string'||!Number.isFinite(r.t)||now-r.t>STTL)return;const m=SRE.exec(r.m);if(m&&(!best||r.t>best.t))best={t:r.t,ids:m[1].split('|').filter(Boolean)}});return best?best.ids:null}catch(e){return null}});
 const sharedPut=(s,ids)=>{try{const M=net(),u=myId();if(!M||!u9(u)||!ids.length)return;SR.putN++;TOx(M.rt.set(M.rt.ref(M.rdb,SCH+qKey(s)+'/'+u),{n:'เพลง',m:'s1|'+ids.slice(0,10).join('|'),tt:s,t:M.rt.serverTimestamp()}),8000).then(()=>{},()=>{})}catch(e){}};
 const lookup=ids=>getJ(YT3+'videos?part=snippet,status&id='+encodeURIComponent(ids.join(','))+'&fields='+FLD+'&key='+encodeURIComponent(keyOf()),8000).then(o=>{if(!o.ok||!o.j||!Array.isArray(o.j.items))return null;const by={};o.j.items.forEach(x=>{const m=mapV(x);if(m)by[m.v]=m});return ids.map(i=>by[i]).filter(Boolean)});
 const api=(s,x)=>{const now=Date.now();if(now<SR.off)return Promise.resolve({items:null,msg:MQUOTA});SR.t=now;
   return getJ(YT3+'search?part=snippet&type=video&videoEmbeddable=true&videoSyndicated=true&maxResults=10&safeSearch=moderate&regionCode=TH&relevanceLanguage=th'+(x==='long'?'&videoDuration=long':'')+'&fields='+encodeURIComponent('items(id/videoId,snippet(title,channelTitle,liveBroadcastContent))')+'&q='+encodeURIComponent(s)+'&key='+encodeURIComponent(keyOf()),9000).then(o=>{
    if(o.ok&&o.j&&Array.isArray(o.j.items)){SR.n++;const it=o.j.items.map(mapV).filter(Boolean).slice(0,10);if(it.length){qPut(s,it);sharedPut(s,it.map(x=>x.v))}return {items:it}}
    if(o.st===403||o.st===429){if(isQuota(o.j)){SR.off=Date.now()+1800000;return {items:null,msg:MQUOTA}}SR.cap=-1;SR.capT=Date.now();return {items:null,msg:MFAIL}}
    return {items:null,msg:o.st?MFAIL:MNET}})};
 /* ลำดับการค้น: 1 ที่จำไว้ในเครื่อง 2 ที่ผู้เล่นคนอื่นเคยค้น (อ่านชื่อเพลงสดจาก YouTube ใช้โควตาก้อนใหญ่) 3 ค้นจริง (1 ใน 100 ครั้งต่อวัน) */
 const find0=(s,x)=>{/* x = long ขอเรื่องยาวเกิน 20 นาที (รอบ 392 หนังและละครของโทรทัศน์) */try{const c=QC.q[s];if(c&&Date.now()-c.t<QTTL&&c.i.length){SR.hitDev++;return Promise.resolve({items:c.i})}if(!keyOf())return Promise.resolve({items:null,msg:MFAIL});
   return shared(s).then(ids=>ids&&ids.length?lookup(ids).then(it=>{if(it&&it.length){SR.hitShared++;qPut(s,it);return {items:it}}return api(s,x)}):api(s,x)).catch(()=>({items:null,msg:MNET}))}catch(e){return Promise.resolve({items:null,msg:MFAIL})}};
 /* รอบ 323: ค้นในคลังของเกมก่อน (ไม่ใช้โควตา) ไม่พอเซิร์ฟเวอร์ค้นข้างนอกต่อแล้วเก็บเข้าคลัง เซิร์ฟเวอร์ยังไม่มีคลังหรือค้นข้างนอกไม่ได้ จึงใช้ทางเดิมของเครื่องนี้ (find0) far = ขอผลจากข้างนอกเลย */
 const fromL=x=>({v:x.v,ch:x.s==='t'?'':x.c,t:x.t});
 const find=(s,far)=>{const C=LIB();if(!C)return find0(s);return C.find(s,far).then(o=>{if(o&&o.items){const it=o.items.filter(okS).map(fromL);if(it.length)return {items:it,more:o.more}}return o&&(o.w==='net'||o.w==='err'||o.w==='old')?find0(s):{items:null,msg:(o&&o.msg)||'ไม่พบเพลง'}},()=>find0(s))};
 const hits=()=>{const now=Date.now();if(SR.hits&&now-SR.hitsT<HTTL)return Promise.resolve({items:SR.hits});if(!keyOf())return Promise.resolve({items:null,msg:MFAIL});
   return getJ(YT3+'videos?part=snippet,status&chart=mostPopular&videoCategoryId=10&regionCode=TH&maxResults=30&fields='+FLD+'&key='+encodeURIComponent(keyOf()),9000).then(o=>{if(o.ok&&o.j&&Array.isArray(o.j.items)){const it=o.j.items.map(mapV).filter(Boolean).slice(0,30);if(it.length){SR.hits=it;SR.hitsT=Date.now()}return {items:it}}return {items:null,msg:o.st?'โหลดเพลงฮิตไม่ได้ตอนนี้':'โหลดเพลงฮิตไม่ได้ ตรวจอินเทอร์เน็ต'}})};
 const oemb=v=>getJ(OEM+'?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+v),6000).then(o=>o.st===401||o.st===403?{st:'noembed'}:o.st===404||o.st===400?{st:'gone'}:{st:'ok',tt:o.ok&&o.j&&typeof o.j.title==='string'?clean(o.j.title):''});
 /* ข้อมูลของลิงก์ที่วาง: ถามบริการข้อมูลวิดีโอก่อน (คำตอบปกติเสมอแม้เพลงถูกลบหรือห้ามฝัง จึงไม่มีบรรทัดข้อผิดพลาดในคอนโซล) ใช้ไม่ได้จึงถามทางสำรองที่ไม่ใช้คีย์ */
 const info1=v=>{if(!keyOk())return oemb(v);return getJ(YT3+'videos?part=snippet,status&id='+v+'&fields='+FLD+'&key='+encodeURIComponent(keyOf()),7000).then(o=>{if(!o.ok||!o.j||!Array.isArray(o.j.items))return oemb(v);const x=o.j.items[0];if(!x)return {st:'gone'};if(x.status&&x.status.embeddable===false)return {st:'noembed'};return {st:'ok',tt:x.snippet&&typeof x.snippet.title==='string'?clean(x.snippet.title):''}})};
 /* ---------- เมนู (ปุ่มเดียว เมนูเดียว) ---------- */
 const pick=x=>{if(!x)return;shut();if(x.far){const f=x.far;tell('กำลังค้น',1);const id=++SR.seq;find(f,1).then(o=>{try{if(id!==SR.seq||!playing()||!own1())return;if(!o||!o.items||!o.items.length){tell((o&&o.msg)||'ไม่พบเพลง',1);return}resM('ผลค้น '+cut(clean(f),32),o.items)}catch(e){bad('แสดงผลค้นข้างนอก',e)}});return}if(ownStart(x.v,x.tt)){if(x.g!==undefined){NX.ask=0;nxSrc(x.g)}tell('กำลังเปิด '+cut(x.tt||'เพลง',48),1)}};
 /* รอบ 323: คลังเพลง เลือกหมวด แล้วเลือกเพลง หรือเล่นเลยแล้วต่อไปเรื่อยๆ */
 const libO=()=>({skip:['hit','tt'],can:own1,back:()=>openM(),pick:(x,g)=>pick({v:x.v,g,tt:x.t}),go:(g,name)=>{const C=LIB();if(!C)return;C.next(g,1).then(x=>{try{if(!playing()||!own1())return;if(!okS(x)){tell('หมวดนี้ยังว่าง',1);return}pick({v:x.v,g,tt:x.t})}catch(e){bad('เล่นจากคลัง',e)}})}});
 const doLib=()=>{const C=LIB();if(C)C.openCats(libO());else tell('คลังเพลงยังไม่เปิด',1)};
 const nxTxt=()=>CFG.nx?'เล่นต่อเอง เปิดอยู่':'เล่นต่อเอง ปิดอยู่';
 const nxTog=x=>{CFG.nx=CFG.nx?0:1;cfgSave();if(!CFG.nx&&OW.pend&&OW.pend.auto===2)OW.pend=null;if(x)x.t=nxTxt();tell(nxTxt(),1)};
 const resM=(h,items,far)=>{try{menu(cut(h,40),items.map(x=>({t:nm(cut(x.t||'เพลงไม่มีชื่อ',56)+(x.ch?' ช่อง '+cut(x.ch,18):'')),v:x.v,tt:x.t})).concat(far?[{t:'หาเพิ่มจากข้างนอก',far}]:[]),{mw:'rdres',ent:pick})}catch(e){bad('เมนูรายการเพลง',e)}};
 const histM=()=>{try{menu('เพลงที่เคยเปิด',CFG.h.map(x=>({t:nm(cut(x.t,74))||'เพลงไม่มีชื่อ',v:x.v,tt:x.t})),{mw:'rdhist',ent:pick})}catch(e){bad('เมนูเพลงที่เคยเปิด',e)}};
 const own1=()=>{const st=seat();return !!(st&&st.own)};
 const doSearch=()=>{try{ask('พิมพ์ชื่อเพลง',q=>{try{const s=nq(q);if(!s){tell('ยกเลิก',1);return}if(!own1())return;tell('กำลังค้น',1);const id=++SR.seq;
    find(s).then(o=>{try{if(id!==SR.seq)return;if(!o||!o.items||!o.items.length){tell((o&&o.msg)||'ไม่พบเพลง',1);return}if(!playing()||!own1())return;resM('ผลค้น '+cut(clean(s),32),o.items,o.more?s:'')}catch(e){bad('แสดงผลค้น',e)}})}catch(e){bad('ค้นหาเพลง',e)}},{ok:'ค้นหา'})}catch(e){bad('ช่องค้นหาเพลง',e)}};
 const doHits=()=>{try{if(!own1())return;const C9=LIB();if(C9){C9.openCat(Object.assign(libO(),{one:1}),'hit','เพลงฮิตตอนนี้');return}tell('กำลังโหลด',1);const id=++SR.seq;hits().then(o=>{try{if(id!==SR.seq)return;if(!o||!o.items||!o.items.length){tell((o&&o.msg)||'ไม่พบเพลง',1);return}if(!playing()||!own1())return;resM('เพลงฮิตตอนนี้',o.items)}catch(e){bad('แสดงเพลงฮิต',e)}})}catch(e){bad('เพลงฮิตตอนนี้',e)}};
 const openY=v=>{tell('กำลังเปิดเพลง',1);const id=++SR.seq;
    info1(v).then(o=>{try{if(id!==SR.seq)return;if(o.st==='noembed'){tell(ERRT[101],1);return}if(o.st==='gone'){tell(ERRT[100],1);return}if(ownStart(v,o.tt)&&o.tt)tell('เพลง '+cut(o.tt,54))}catch(e){bad('เปิดเพลงจากลิงก์',e)}})};
 const doLink=()=>{try{ask('วางลิงก์ YouTube',x=>{try{const v=vidOf(x);if(!v){const l=TK()&&TK().linkOf(x);if(l){if(own1())TK().openL(l);return}/* รอบ 322: วางลิงก์ TikTok ในช่องนี้ก็เปิดให้ */tell(String(x||'').trim()?'ลิงก์ไม่ถูก ใช้ลิงก์วิดีโอของ YouTube':'ยกเลิก',1);return}if(!own1())return;openY(v)}catch(e){bad('วางลิงก์',e)}},{ok:'เปิดเพลง'})}catch(e){bad('ช่องวางลิงก์',e)}};
 const volStep=d=>{const v=CFG.v+d*VSTEP;if(v<VMIN){tell('เบาสุดแล้ว',1);return}if(v>VMAX){tell('ดังสุดแล้ว',1);return}CFG.v=v;cfgSave();volSet();tell('เสียงเพลง '+v,1)};
 const lpTxt=()=>CFG.lp?'เล่นวน เปิดอยู่':'เล่นวน ปิดอยู่';
 const lpTog=x=>{CFG.lp=CFG.lp?0:1;cfgSave();const o=OW.on;if(o){const w1=lpRow();if(o.lp&&!w1&&o.d>0){const now=sNow(),p=(((now-o.t0)%o.d)+o.d)%o.d;o.t0=Math.round(now-p)}o.lp=w1}if(!CFG.lp&&OW.pend&&OW.pend.auto===1)OW.pend=null;if(x)x.t=lpTxt();tell(lpTxt(),1)};/* รอบ 270: มีหลายเพลงในรายการ แถวข้อมูลไม่ตั้งวนเพลงเดียว เพลงจบแล้วไปเพลงถัดไป */
 const offTog=()=>{CFG.off=CFG.off?0:1;cfgSave();RX.errK='';RX.offSaid=1;tell(CFG.off?'ปิดเพลงเครื่องนี้แล้ว':'เปิดเพลงเครื่องนี้แล้ว',1)};
 const nowTxt=tt=>'กำลังเล่น'+(tt?' '+cut(tt,68):'เพลง');
 const stRow=st=>{if(st.own){if(OW.pend)return 'กำลังเปิด '+cut(OW.pend.tt||'เพลง',68);const o=OW.on;return o&&o.e===st.e&&live(o,1)?nowTxt(o.tt):''}
   const r=RIDE.rec;if(!r||RIDE.u!==st.u||r.e!==st.e||sNow()-r.t>STALE||!live(r,0))return 'คนขับยังไม่ได้เปิดเพลง';if(CFG.off)return 'ปิดเพลงเครื่องนี้อยู่';if(RX.errK===kOf(r))return 'เพลงนี้เล่นในเครื่องนี้ไม่ได้';return nowTxt(r.tt)};
 /* รอบ 269: ปิดหรือเปิดเพลงจากรถรอบตัว (ทั้งเครื่อง จำในเครื่อง) คนเดินเท้าเปิดเมนูเดียวกันนี้ได้ตอนได้ยินเพลงของรถรอบตัว หรือตอนปิดไว้แล้วมีรถของผู้เล่นอยู่ใกล้ (ให้เปิดกลับได้โดยไม่ต้องมีรถ) */
 const xoTxt=()=>CFG.xo?'เปิดเพลงจากรถรอบตัว':'ปิดเพลงจากรถรอบตัว';
 const xoTog=()=>{CFG.xo=CFG.xo?0:1;cfgSave();if(CFG.xo)nearOff();tell(CFG.xo?'ปิดเพลงจากรถรอบตัวแล้ว':'เปิดเพลงจากรถรอบตัวแล้ว',1)};
 const outRow=w=>cut('รถของ'+(w.n?' '+w.n:'คุณ')+' เปิด '+(w.tt||'เพลง'),80);
 const pedOn=()=>{try{if(!outW()||DEV.ios||halted()||seat()||Date.now()-R.tickT>1500)return false;if(CFG.xo)return !!(NR.own||NR.L.length);const w=RX.w;return !!(w&&w.out&&!w.tv)}catch(e){return false}};
 /* รอบ 324: คนเดินเท้าใช้ปุ่ม 9 ได้เฉพาะโลกปัจจุบัน โลกผู้ฝึกตนปุ่ม 9 เป็นช่องวิชา ห้ามแย่ง ปิดหรือปรับเพลงจากรถที่ F6 หมวดเสียง (กฎเหล็กข้อ 40) */
 const ped9=()=>MW.inMw===true&&pedOn();
 const setSong=()=>{let f=0;try{if(HOOK.xoRow!==songT){HOOK.xoRow=songT;f++}if(typeof A!=='undefined'&&A.carsong!==pedM){A.carsong=pedM;f++}}catch(e){bad('ใส่เพลงจากรถในเมนูตั้งค่า',e)}return f},songT=()=>DEV.ios?'':'เพลงจากรถรอบตัว ตอนนี้'+(CFG.xo?'ปิด':'เปิด');
 const pedM=()=>{try{R.openN++;const it=[],w=RX.w;if(CFG.xo)it.push({t:'ปิดเพลงจากรถรอบตัวอยู่',a:'st'});else if(w&&w.out)it.push({t:outRow(w),a:'st'});if(adRow())it.push({t:ADT,a:'ad'});
   it.push({t:xoTxt(),a:'xo'});if(!CFG.xo){it.push({t:'เบาลง',a:'v-'});it.push({t:'ดังขึ้น',a:'v+'})}menu('เพลงในรถ',it,{mw:'rdsong',ent:mEnt});return true}catch(e){bad('เมนูเพลงในรถของคนเดินเท้า',e);return false}};
 const mEnt=x=>{try{if(!x)return;const st=seat(),a=x.a;
   if(a==='st'){tell(x.t,1);return}if(a==='ad'){shut();adGo();return}if(a==='v-'){volStep(-1);return}if(a==='v+'){volStep(1);return}if(a==='xo'){shut();xoTog();return}
   if(!st){shut();return}
   if(a==='off'){shut();offTog()}else if(a==='rep'){shut();doRep()}
   else if(!st.own){shut();tell('คนขับเป็นคนเลือกเพลง',1)}
   else if(a==='s'){shut();doSearch()}else if(a==='hit'){shut();doHits()}else if(a==='l'){shut();doLink()}else if(a==='h')histM();else if(a==='x'){shut();ownStop()}else if(a==='lp')lpTog(x);else if(a==='lib')doLib();else if(a==='nx')nxTog(x);else if(a==='tt'&&TK())TK().openP({rd:1})}catch(e){bad('เลือกในเมนูเพลงในรถ',e)}};
 const openM=o9=>{try{const st=seat();if(!st)return pedOn()?pedM():false;R.openN++;const it=[],s=stRow(st);if(s)it.push({t:s,a:'st'});if(adRow())it.push({t:ADT,a:'ad'});
   if(st.own){capProbe();const L9=!!LIB();if(L9||keyOk()){it.push({t:'ค้นหาเพลง',a:'s'});if(L9)it.push({t:'คลังเพลง',a:'lib'});it.push({t:'เพลงฮิตตอนนี้',a:'hit'})}it.push({t:'วางลิงก์ YouTube',a:'l'});if(CFG.h.length)it.push({t:'เพลงที่เคยเปิด',a:'h'});if(OW.on||OW.pend)it.push({t:'หยุดเพลง',a:'x'});it.push({t:lpTxt(),a:'lp'});if(L9&&!CFG.lp)it.push({t:nxTxt(),a:'nx'});if(L9&&TK()&&TK().noPh())it.push({t:'TikTok',a:'tt'});/* รอบ 322: เปิดจากโทรศัพท์ในเกม ที่ไหนเปิดโทรศัพท์ไม่ได้ (โลกผู้ฝึกตน หรือไม่ได้พก) เปิดจากเมนูนี้ *//* เปิดเล่นวนอยู่ เล่นวนเป็นคนเลือกเพลงถัดไป บรรทัดนี้จึงไม่ขึ้น */}
   else it.push({t:CFG.off?'เปิดเพลงเครื่องนี้':'ปิดเพลงเครื่องนี้',a:'off'});
   if(!DEV.ios&&outW()&&(CFG.xo||(RX.w&&RX.w.out)))it.push({t:xoTxt(),a:'xo'});/* รอบ 269: ขึ้นเฉพาะตอนเกี่ยวข้อง (กำลังได้ยินเพลงของรถข้างนอก หรือปิดไว้) เมนูปกติจึงยาวเท่าเดิม */
   if(DEV.ios)it.push({t:MIOS,a:'st'});else{it.push({t:'เบาลง',a:'v-'});it.push({t:'ดังขึ้น',a:'v+'})}if(LIB()&&RX.cur&&RX.w&&!RX.w.out)it.push({t:'แจ้งว่าเพลงนี้ไม่เหมาะ',a:'rep'});const b9=o9&&typeof o9.back==='function'?{back:o9.back,backT:'กลับหน้า TikTok'}:{};menu('เพลงในรถ',it,Object.assign({mw:b9.back?'phsong':'rdsong',ent:mEnt,i:Math.max(0,it.findIndex(x=>!!o9&&x.a===o9.a))},b9));return true}catch(e){bad('เมนูเพลงในรถ',e);return false}};
 /* รอบ 323: เพลงในคลังมาจากผู้เล่นด้วย ทุกคนในรถแจ้งได้ เซิร์ฟเวอร์เป็นคนตัดสินว่าเอาออกหรือไม่ */
 const doRep=()=>{const C=LIB(),c=RX.cur;if(!C||!c){tell('ไม่มีเพลงเล่น',1);return}C.rep({s:kdOf(c.v),v:c.v}).then(r=>tell(r.w?C.msgOf(r.w):r.x?'เอาออกจากคลังแล้ว':'แจ้งแล้ว ขอบคุณ',1),e=>bad('แจ้งเพลง',e))};
 /* ---------- ปุ่ม (คัดลอกแบบ kd padClk padOn ของ carSystem.js): ปุ่ม 9 ตอนนั่งในรถ ทั้งคนขับและผู้โดยสาร ---------- */
 const gestOn=e=>{try{if(e&&e.isTrusted===false)return;RX.gest=1;RX.gestT=Date.now();if(RX.kick&&RX.cur&&RX.p&&RX.rdy){const s=pst();if(s===-1||s===5){RX.kick=0;R.kickN++;RX.cur=null}else RX.kick=0}}catch(x){}};
 const kd=e=>{try{gestOn(e);if(e.code!=='Digit9'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;if(!playing())return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;if(halted()||!(seat()||ped9()))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;R.keyN++;openM()}catch(x){bad('ปุ่มเพลงในรถ',x)}};
 const padClk=e=>{try{if(!playing())return;const b=e&&e.target&&e.target.closest?e.target.closest('button[data-code]'):null;if(!b||!b.dataset||b.dataset.code!=='Digit9'||halted()||!(seat()||ped9()))return;
   e.preventDefault();e.stopImmediatePropagation();R.padN++;openM();try{if(typeof render==='function')render()}catch(x){}}catch(x){bad('แผงปุ่มสัมผัสของเพลงในรถ',x)}};
 const bind=()=>{let f=0;try{if(!R.kdk){window.addEventListener('keydown',kd,true);window.addEventListener('pointerdown',gestOn,true);window.addEventListener('click',gestOn,true)/* ตัวอ่านหน้าจอบนโทรศัพท์สั่งกดปุ่มเป็น click ไม่มี pointerdown */;R.kdk=1;f++}const pd=document.getElementById('pad');if(pd&&!R.pdk){pd.addEventListener('click',padClk,true);R.pdk=1;f++}}catch(e){bad('ผูกปุ่มเพลงในรถ',e)}return f};
 const ctx=add=>{try{if(!seat()||halted())return;add('เพลงในรถ (ปุ่ม 9)',()=>openM(),'mwcarsong',0)}catch(e){bad('ปุ่มตามสถานการณ์ของเพลงในรถ',e)}};
 /* รอบ 269: ปุ่มตามสถานการณ์ของคนเดินเท้า (ระบบร่างคนธรรมดาเรียกต่อจากปุ่มของรถ) ป้ายและรหัสเดียวกับตอนนั่งในรถ นั่งในรถอยู่ปุ่มมาจาก ctx ทางระบบรถ จึงไม่ขึ้นซ้ำ */
 const ctxOut=add=>{try{if(!pedOn())return;add('เพลงในรถ (ปุ่ม 9)',()=>openM(),'mwcarsong',0)}catch(e){bad('ปุ่มตามสถานการณ์ของเพลงจากรถรอบตัว',e)}};
 /* ---------- ข่าวและคู่มือ (คัดลอกแบบรอบ 262 ของ lifeSystem.js) ---------- */
 const H268='รอบ 268: เปิดเพลงในรถจาก YouTube คนในรถคันเดียวกันได้ยินเพลงเดียวกัน',TT268='เพลงในรถ รอบ 268';
 const NB268=['นั่งในรถ กด 9 เปิดเมนูเพลงในรถ บนโทรศัพท์แตะปุ่ม เพลงในรถ',
  'คนขับเลือกเพลงได้ 5 ทาง ค้นหาเพลง คลังเพลง เพลงฮิตตอนนี้ วางลิงก์ YouTube เพลงที่เคยเปิด',
  'คนในรถคันเดียวกันได้ยินเพลงเดียวกัน ขึ้นรถทีหลังได้ยินต่อจากท่อนที่เล่นอยู่',
  'เบาลง ดังขึ้น อยู่ในเมนูเดียวกัน ปรับเฉพาะเครื่องตัวเอง เกมจำระดับไว้',
  'ตอนเพลงในรถดัง ดนตรีประกอบของเกมหยุดชั่วคราว คนนอกรถได้ยินเบาลงตามระยะ',
  'เพลงเล่นผ่านเครื่องเล่นของ YouTube ที่แถบบนสุดของหน้าเกม บางเพลงมีโฆษณา'];
 const GD268=['ค้นหาเพลง: พิมพ์ชื่อเพลงหรือชื่อนักร้อง แล้วเลือกจากรายการ',
  'เพลงฮิตตอนนี้: เพลงฮิตในไทย 30 เพลง เปลี่ยนตามความนิยม',
  'วางลิงก์: ในแอป YouTube กดแชร์ เลือกคัดลอกลิงก์ แล้ววางในช่องของเกม',
  'เพลงที่เคยเปิด: เครื่องนี้จำ 200 เพลงล่าสุด',
  'ความดัง: เลือก เบาลง หรือ ดังขึ้น ระดับ 10 ถึง 100 ส่วน iPhone ใช้ปุ่มข้างเครื่อง',
  'ผู้โดยสาร: ปรับความดังเองได้ และปิดเพลงเฉพาะเครื่องตัวเองได้',
  'เล่นวน: เปิดไว้ เล่นทุกเพลงที่เคยเปิด วนไปเรื่อยๆ ปิดไว้ เพลงจบแล้วหยุด',
  'ลงจากรถ เพลงเบาลงตามระยะ กลับขึ้นรถได้ยินเต็มเสียงต่อจากท่อนที่เล่นอยู่',
  'เพลงไม่ดัง: ตรวจอินเทอร์เน็ต หรือเลือกเพลงอื่น บางเพลงเจ้าของไม่ให้เปิดนอก YouTube',
  'ค้นชื่อเพลงใหม่ได้จำนวนจำกัดต่อวันทั้งเกม ครบแล้วใช้เพลงฮิตตอนนี้หรือวางลิงก์'];
 const GL268=NB268.concat(GD268);/* คู่มือ = ข่าว + รายละเอียด แบบเดียวกับรอบ 266 */
 const oldR=(n,r)=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<r};
 const nPut268=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd===PREV))return 0;const gd='r268',o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR(n,268)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-22',c:[C_SYS,C_MAP],gd,h:H268,b:NB268.slice()});return 1}catch(e){bad('ข่าวรอบ 268',e);return 0}};
 const newsOk268=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r268');return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR(x,268)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 const gOpen268=()=>{try{menu('คู่มือ '+TT268,GL268.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'r268guide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 268',e)}};
 const gPut268=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r268!==gOpen268){G0.r268=gOpen268;f++}}catch(e){}try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT268);if(!e){GX.push([TT268,GL268.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GL268.length||e[1].some((t,i)=>t!==GL268[i])){e[1]=GL268.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 269 ข่าวและคู่มือ (คัดลอกแบบรอบ 268 ข้างบน) ลงหลังข่าวรอบ 268 ---------- */
 const PREV9='r268',H269='รอบ 269: คนนอกรถได้ยินเพลงในรถ ดังเบาตามระยะ',TT269='เพลงจากรถรอบตัว รอบ 269';
 const NB269=['เพลงที่เปิดในรถ คนนอกรถได้ยินด้วย ยิ่งใกล้ยิ่งดัง ไกลเกิน 40 ก้าวไม่ได้ยิน',
  'ยืนข้างรถดังครึ่งหนึ่งของในรถ ลงจากรถแล้วเพลงเบาลงตามระยะ ไม่ดับทันที',
  'ไม่อยากฟัง กด 9 ตอนได้ยินเพลง เลือก ปิดเพลงจากรถรอบตัว บนโทรศัพท์แตะปุ่ม เพลงในรถ',
  'อยู่ในอาคารไม่ได้ยินเพลงของรถข้างนอก ส่วน iPhone ได้ยินเฉพาะตอนนั่งในรถ'];
 const GD269=['ได้ยินเพลงของรถคันที่ดังที่สุดคันเดียว รถหลายคันเปิดเพลงใกล้กัน เพลงไม่ดังทับกัน',
  'นั่งในรถ ได้ยินเพลงรถคันอื่นเมื่อเปิดกระจก และรถที่นั่งไม่ได้เปิดเพลง',
  'เบาลง ดังขึ้น ในเมนูเพลงในรถ ใช้กับเพลงจากรถรอบตัวด้วย',
  'เพลงจากรถรอบตัวใช้อินเทอร์เน็ตเหมือนเปิด YouTube ปิดไว้ได้ถ้าต้องการประหยัด',
  'ตอนได้ยินเพลงจากรถ ดนตรีประกอบของเกมหยุดชั่วคราว เดินห่างออกมาแล้วกลับมาเอง'];
 const GL269=NB269.concat(GD269);
 const nPut269=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd===PREV9))return 0;const gd='r269',o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR(n,269)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-23',c:[C_SYS,C_MAP],gd,h:H269,b:NB269.slice()});return 1}catch(e){bad('ข่าวรอบ 269',e);return 0}};
 const newsOk269=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r269');return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR(x,269)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 const gOpen269=()=>{try{menu('คู่มือ '+TT269,GL269.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'r269guide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 269',e)}};
 const gPut269=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r269!==gOpen269){G0.r269=gOpen269;f++}}catch(e){}try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT269);if(!e){GX.push([TT269,GL269.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GL269.length||e[1].some((t,i)=>t!==GL269[i])){e[1]=GL269.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 270 ข่าวและคู่มือ (คัดลอกแบบรอบ 269 ข้างบน) ลงหลังข่าวรอบ 269 ---------- */
 const PREV10='r269',H270='รอบ 270: เล่นวน เล่นทุกเพลงที่เคยเปิด วนไปเรื่อยๆ',TT270='เล่นวนทุกเพลง รอบ 270';
 const NB270=['เปิด เล่นวน ไว้ เพลงจบแล้วเล่นเพลงถัดไปที่เคยเปิด ครบทุกเพลงแล้วกลับไปเพลงแรก',
  'เปิดเพลงใหม่เมื่อไร เพลงนั้นเข้ารายการวนเอง เครื่องนี้จำได้ 200 เพลง',
  'เคยเปิดเพลงเดียว เล่นวนเพลงนั้นซ้ำเหมือนเดิม',
  'ดูรายการได้ที่ เพลงที่เคยเปิด ในเมนูเพลงในรถ'];
 const GD270=['เล่นเรียงจากเพลงที่เปิดก่อน ไปถึงเพลงที่เปิดล่าสุด แล้ววนกลับเพลงแรก',
  'เพลงที่เปิดไม่ได้แล้ว เกมข้ามไปเพลงถัดไปเอง',
  'คนขับลงจากรถ รายการวนเล่นต่อ คนขับออกจากเกม เพลงหยุดเมื่อจบเพลงที่เล่นอยู่',
  'ระหว่างเพลงอาจมีโฆษณาของ YouTube คนอื่นในรถเงียบรอจนเพลงของคนขับขึ้น'];
 const GL270=NB270.concat(GD270);
 const nPut270=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd===PREV10))return 0;const gd='r270',o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR(n,270)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-23',c:[C_SYS,C_MAP],gd,h:H270,b:NB270.slice()});return 1}catch(e){bad('ข่าวรอบ 270',e);return 0}};
 const newsOk270=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r270');return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR(x,270)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 const gOpen270=()=>{try{menu('คู่มือ '+TT270,GL270.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'r270guide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 270',e)}};
 const gPut270=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r270!==gOpen270){G0.r270=gOpen270;f++}}catch(e){}try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT270);if(!e){GX.push([TT270,GL270.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GL270.length||e[1].some((t,i)=>t!==GL270[i])){e[1]=GL270.slice();f++}}}catch(e){}return f};
 /* ---------- ตัวตรวจตอนเริ่ม ---------- */
 const ALLT=()=>[H268,TT268,MQUOTA,MFAIL,MNET,MIOS,'เพลงในรถ','ค้นหาเพลง','เพลงฮิตตอนนี้','วางลิงก์ YouTube','เพลงที่เคยเปิด','หยุดเพลง','เล่นวน เปิดอยู่','เล่นวน ปิดอยู่','เปิดเพลงเครื่องนี้','ปิดเพลงเครื่องนี้','เบาลง','ดังขึ้น','เบาสุดแล้ว','ดังสุดแล้ว','หยุดเพลงแล้ว','ไม่มีเพลงเล่น','ปิดเพลงเครื่องนี้แล้ว','เปิดเพลงเครื่องนี้แล้ว','คนขับยังไม่ได้เปิดเพลง','ปิดเพลงเครื่องนี้อยู่','เพลงนี้เล่นในเครื่องนี้ไม่ได้','คนขับเป็นคนเลือกเพลง','ต้องนั่งที่คนขับในรถของคุณก่อน','พิมพ์ชื่อเพลง','กำลังค้น','กำลังโหลด','กำลังเปิดเพลง','ไม่พบเพลง','ยกเลิก','ลิงก์ไม่ถูก ใช้ลิงก์วิดีโอของ YouTube','เพลงยังไม่เริ่ม ถ้าไม่ได้ยินอะไร ให้เลือกเพลงใหม่','โหลดเครื่องเล่นเพลงไม่ได้ ตรวจอินเทอร์เน็ต','เพลงที่คนขับเปิด เล่นในเครื่องนี้ไม่ได้','เปิดเพลงไม่ได้ เลือกเพลงอื่น','เพลงในรถปิดอยู่ในเครื่องนี้','กด 9 เพื่อเปิด','แตะ เพลงในรถ เพื่อเปิด','โหลดเพลงฮิตไม่ได้ตอนนี้','โหลดเพลงฮิตไม่ได้ ตรวจอินเทอร์เน็ต','เพลงในรถ (ปุ่ม 9)','เพลงไม่มีชื่อ',/* รอบ 269 */H270,TT270,H269,TT269,'ปิดเพลงจากรถรอบตัว','เปิดเพลงจากรถรอบตัว','ปิดเพลงจากรถรอบตัวแล้ว','เปิดเพลงจากรถรอบตัวแล้ว','ปิดเพลงจากรถรอบตัวอยู่','เพลงจากรถใกล้ๆ','กด 9 เพื่อปรับหรือปิด','แตะ เพลงในรถ เพื่อปรับหรือปิด',outRow({n:'',tt:''}),outRow({n:'ก',tt:'ข'})].concat(NB268,GD268,NB269,GD269,Object.keys(ERRT).map(k=>ERRT[k]));
 const selfT=()=>{const o=[],T=(c,w)=>{if(!c)o.push(w)};try{
   const a={v:'M7lc1UVf-VE',t0:1797900000123,d:215000,lp:1,e:1797990000,pid:123456,tt:'ทดสอบ'},b=dec({m:enc(a),tt:'ทดสอบ',n:'ก',t:1797900001000});
   T(!!b&&b.v===a.v&&b.t0===a.t0&&b.d===a.d&&b.lp===1&&b.e===a.e&&b.pid===a.pid&&b.tt==='ทดสอบ'&&onOk(Object.assign({},b)),'แถวข้อมูลเพลงเข้ารหัสแล้วถอดกลับไม่ตรง');
   T(enc(a).length<=130&&MRE.test(enc(a)),'แถวข้อมูลเพลงยาวเกินกฎฐานข้อมูล');
   {const c={v:'7324662138297994503',t0:1797900000123,d:15000,lp:0,e:1797990000,pid:7,tt:''},f=dec({m:enc(c),n:'ก',t:1797900001000});T(!!f&&f.v===c.v&&f.t0===c.t0&&f.d===c.d&&f.lp===0&&f.e===c.e&&f.pid===7&&onOk(f)&&enc(c).length<=130&&enc(c).slice(0,3)==='t1|'&&enc(a).slice(0,3)==='y1|'&&dec({m:enc(c).replace('t1|','y1|'),t:1})===null&&dec({m:enc(a).replace('y1|','t1|'),t:1})===null,'แถวข้อมูลของคลิป TikTok เข้ารหัสแล้วถอดกลับไม่ตรง (รอบ 322)');
    T(vOk(a.v)&&vOk(c.v)&&!vOk('12345678901234')&&!vOk('')&&!vOk(null)&&!vOk(12)&&kdOf(a.v)==='y'&&kdOf(c.v)==='t'&&ACKGAP>1000&&GAP>=1000,'ตัวแยกชนิดคลิปหรือระยะห่างของการส่งแถวผิด (รอบ 322)')}
   T(dec({m:'y1|bad',t:1})===null&&dec({m:enc(a)})===null&&dec(null)===null&&dec({m:enc(Object.assign({},a,{d:DMAX+1})),t:1})===null,'แถวข้อมูลเพลงที่เสียไม่ถูกทิ้ง');
   [['https://youtu.be/M7lc1UVf-VE?si=abc','M7lc1UVf-VE'],['https://www.youtube.com/watch?v=M7lc1UVf-VE&t=10s','M7lc1UVf-VE'],['ดูนี่ https://m.youtube.com/watch?v=M7lc1UVf-VE จ้า','M7lc1UVf-VE'],['music.youtube.com/watch?v=M7lc1UVf-VE&si=x','M7lc1UVf-VE'],['https://www.youtube.com/shorts/M7lc1UVf-VE','M7lc1UVf-VE'],['https://www.youtube.com/embed/M7lc1UVf-VE','M7lc1UVf-VE'],['https://www.youtube.com/live/M7lc1UVf-VE?feature=share','M7lc1UVf-VE'],
    ['https://www.youtube.com/playlist?list=PL123',''],['https://example.com/watch?v=M7lc1UVf-VE',''],['https://youtube.com.evil.example/watch?v=M7lc1UVf-VE',''],['https://example.com/?u=youtube.com/watch?v=M7lc1UVf-VE',''],['(https://youtu.be/M7lc1UVf-VE).','M7lc1UVf-VE'],['https://notyoutube.com/watch?v=M7lc1UVf-VE',''],['M7lc1UVf-VE',''],['',''],['https://youtu.be/short','']].forEach(c=>T(vidOf(c[0])===c[1],'อ่านลิงก์ผิด '+c[0]));
   T(!MW.txtBad('เพลง '+clean('a undefined NaN [object null b'))&&clean('  ก\n\tข  ')==='ก ข'&&clean('x'.repeat(200)).length===90,'ตัวทำความสะอาดชื่อเพลงปล่อยค่าเสียผ่าน');
   T(unent('Tom &amp; Jerry &#39;x&#39; &quot;y&quot; &#x41;')==="Tom & Jerry 'x' \"y\" A",'ตัวถอดอักขระพิเศษของชื่อเพลงผิด');
   T(nq('  รักเธอ   ที่สุด!! (Official MV) ')==='รักเธอ ที่สุด official mv'&&qKey('abc')===qKey('abc')&&qKey('abc')!==qKey('abd')&&/^[a-z0-9]{14}$/.test(qKey('ทดสอบ'))&&(SCH+qKey('x')).split('/')[1].length<=40,'ตัวทำคำค้นหรือแฮชของคำค้นผิด');
   T(SRE.test('s1|M7lc1UVf-VE|jNQXAC9IVRw')&&!SRE.test('s1|bad')&&('s1|'+Array(10).fill('M7lc1UVf-VE').join('|')).length<=130,'แถวผลค้นร่วมผิดรูปหรือยาวเกิน');
   ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||MW.txtBad(t))o.push('ข้อความเสีย '+String(t).slice(0,30))});
   T(NB268.length===6&&GD268.length===10&&GL268.length===16&&GL268.every(t=>t.length<=90)&&H268.length<=70,'จำนวนหรือความยาวบรรทัดข่าวและคู่มือรอบ 268 ผิด');
   T(cut('abc',5)==='abc'&&cut('x'.repeat(200),48).length===48&&cut('เพลงรัก ของเรา สองคน',16)==='เพลงรัก ของเรา'&&cut('กินข้าวกับน้ำพริก',4)==='กิน'&&cut(null,5)===''&&nm('1999')==='เพลง 1999'&&nm('17 นาที')==='17 นาที'&&nm('')===''&&cut('ab '+'c'.repeat(50),20).length===20,'ตัวตัดข้อความให้อยู่ในเพดานผิด');
   T(isIos('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15','iPhone',5)&&isIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15','MacIntel',5)&&!isIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)','MacIntel',0)&&!isIos('Mozilla/5.0 (Linux; Android 13; Pixel 7) Chrome/120.0 Mobile','Linux armv81',5)&&!isIos('Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Win32',0)&&(DEV.ios===0||DEV.ios===1),'ตัวดูว่าเป็น iPhone หรือ iPad ผิด');
   T([MQUOTA,MFAIL,MNET,MIOS].concat(Object.keys(ERRT).map(k=>ERRT[k])).every(t=>t.length<=60),'ข้อความของเพลงในรถยาวเกิน 60 ตัวอักษร');
   T(VMIN%VSTEP===0&&VMAX%VSTEP===0&&VMIN>0,'ช่วงความดังผิด');
   /* รอบ 269 */
   T(NB269.length===4&&GD269.length===5&&GL269.length===9&&GL269.every(t=>t.length<=90)&&H269.length<=70,'จำนวนหรือความยาวบรรทัดข่าวและคู่มือรอบ 269 ผิด');
   T(GL270.length===8&&GL270.every(t=>t.length<=90)&&H270.length<=70&&HMAX===200&&ADVGAP>=1500&&ADVGAP<=4000,'จำนวนหรือความยาวบรรทัดข่าวและคู่มือรอบ 270 หรือค่าคงที่ของเล่นวนทุกเพลงผิด');
   {const h0=CFG.h,l0=CFG.lp,b0=PL.bad;try{PL.bad={};CFG.lp=1;CFG.h=[{v:'CCCCCCCCCCC',t:'ค',d:3000},{v:'BBBBBBBBBBB',t:'ข',d:0},{v:'AAAAAAAAAAA',t:'ก',d:1000}];
     const s=[plNext('CCCCCCCCCCC',0),plNext('AAAAAAAAAAA',0),plNext('BBBBBBBBBBB',0),plNext('CCCCCCCCCCC',1),plNext('AAAAAAAAAAA',1),plNext('DDDDDDDDDDD',0)].map(x=>x?x.v[0]:'-').join(''),on=plOn(),r1=lpRow();
     PL.bad={BBBBBBBBBBB:1};const s2=(plNext('CCCCCCCCCCC',0)||{}).v,s3=(plNext('AAAAAAAAAAA',0)||{}).v;PL.bad={BBBBBBBBBBB:1,CCCCCCCCCCC:1};const on2=plOn(),r2=lpRow(),s4=plNext('AAAAAAAAAAA',0);CFG.lp=0;PL.bad={};const on3=plOn(),r3=lpRow();
     T(s==='ABCACA'&&on&&r1===0&&s2==='AAAAAAAAAAA'&&s3==='CCCCCCCCCCC'&&!on2&&r2===1&&s4===null&&!on3&&r3===0,'ลำดับเล่นวนทุกเพลงผิด '+s);
     CFG.h=[{v:'AAAAAAAAAAA',t:'ก'},{v:'BBBBBBBBBBB',t:'ข',d:5000},{v:'AAAAAAAAAAA',t:'ซ้ำ',d:9}];cfgFix();T(CFG.h.length===2&&CFG.h[0].d===0&&CFG.h[1].d===5000&&CFG.h.every(hOk),'เพลงที่เคยเปิดที่เก็บไว้ก่อนรอบ 270 (ไม่มีความยาว) โหลดไม่ได้')}finally{CFG.h=h0;CFG.lp=l0;PL.bad=b0}};
   T(ROUT>=30&&ROUT<=49&&RHOLD>ROUT&&RHOLD<=ROUT+10&&OUTK>0&&OUTK<1&&NSMAX>=1&&NSMAX<=NPOOL&&NPOOL<=8&&NDEB>=500&&NLING>=5000&&NSBUD>=NSMAX&&NLBUD>=2&&GHOLD>0&&GHOLD<.005,'ค่าคงที่ของเพลงจากรถรอบตัวผิด (ระยะ 30 ถึง 49 ก้าว นอกรถเบากว่าในรถ)');
   {const w0=RX.w,v0=CFG.v;try{CFG.v=100;RX.w={out:1,g:OUTK};const a=volNow();RX.w={out:1,g:GHOLD};const b=volNow();RX.w={out:1,g:.123};const c=volNow();CFG.v=10;RX.w={out:1,g:OUTK};const d=volNow();RX.w={out:0,g:1};const e=volNow();RX.w=null;const f=volNow();CFG.v=100;RX.w={out:1,g:9};const h=volNow();
     T(a===Math.round(100*OUTK)&&b===1&&c===12&&d===Math.round(10*OUTK)&&e===10&&f===10&&h===100,'ความดังของเพลงจากรถรอบตัวคิดผิด '+[a,b,c,d,e,f,h].join(' '))}finally{RX.w=w0;CFG.v=v0}}
   T(outRow({n:'สมชาย',tt:'เพลงรัก'})==='รถของ สมชาย เปิด เพลงรัก'&&outRow({n:'',tt:''})==='รถของคุณ เปิด เพลง'&&outRow({n:'ก'.repeat(24),tt:'ข'.repeat(90)}).length<=80&&[xoTxt(),'ปิดเพลงจากรถรอบตัวแล้ว','เปิดเพลงจากรถรอบตัวแล้ว','ปิดเพลงจากรถรอบตัวอยู่','เพลงจากรถใกล้ๆ กด 9 เพื่อปรับหรือปิด','เพลงจากรถใกล้ๆ แตะ เพลงในรถ เพื่อปรับหรือปิด'].every(t=>t.length<=60),'ข้อความของเพลงจากรถรอบตัวผิดหรือยาวเกิน')}catch(e){o.push('ตัวตรวจตอนเริ่มพัง '+e.message)}return o};
 /* ---------- ลูป ---------- */
 const tick=now=>{now=now||Date.now();R.tick++;R.tickT=now;
   if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd===PREV)){if(!NEWS.some(n=>n&&n.gd==='r268'))nPut268();else if(R.tick%4===0&&!newsOk268())nPut268()}/* ข่าวรอบเก่าที่ลงช้าอาจได้เลขทับข่าวรอบนี้ตอนเริ่มเกม เลื่อนเลขของรอบนี้ตามทันที ไม่รอตัวซ่อม */
   if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd===PREV9)){if(!NEWS.some(n=>n&&n.gd==='r269'))nPut269();else if(R.tick%4===0&&!newsOk269())nPut269()}/* รอบ 269: ลงหลังข่าวรอบ 268 และเลื่อนเลขตามทันทีแบบเดียวกัน */
   if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd===PREV10)){if(!NEWS.some(n=>n&&n.gd==='r270'))nPut270();else if(R.tick%4===0&&!newsOk270())nPut270()}/* รอบ 270: ลงหลังข่าวรอบ 269 */
   if(!R.pdk)bind();
   try{tune(now)}catch(e){bad('ตัวคุมตัวเล่น',e)}try{adTick(now)}catch(e){AD.on=0;bad('ตัวพาไปปุ่มข้ามโฆษณา',e)}
   try{ownTick(now)}catch(e){bad('วิทยุของเจ้าของรถ',e)}
   try{subTick()}catch(e){bad('ตัวฟังข้อมูลเพลง',e)}
   nearTick(now);/* รอบ 269: ตัวฟังแถวเพลงของรถรอบตัว */
   pubTick(now);
   {const w=RX.w;/* รอบ 269: คนเดินเท้าได้ยินเพลงของรถรอบตัวจริงแล้ว บอกปุ่มเฉพาะ 3 ครั้งแรกของเครื่อง (MW.hint) หลังจากนั้นเสียงเพลงบอกเอง ไม่พูดอีก */
    if(w&&w.out&&!w.tv&&RX.cur&&RX.cur.k===w.k&&RX.st===1){if(NR.said!==w.src){NR.said=w.src;if(!RX.seat&&!EAR.on){const h=MW.inMw===true?MW.hint('rdout269','กด 9 เพื่อปรับหรือปิด','แตะ เพลงในรถ เพื่อปรับหรือปิด'):MW.hint('rdout324','ปรับหรือปิดที่ F6 หมวดเสียง','ปรับหรือปิดที่ปุ่มตั้งค่า หมวดเสียง');if(h)tell('เพลงจากรถใกล้ๆ'+h)}}}else if(!w||!w.out)NR.said=''}
   const st=RX.seat;if(!st)RX.offSaid=0;else if(st.own){if(SR.cap===0)capProbe()}
   else if(CFG.off&&!RX.offSaid){const r=RIDE.rec;if(r&&RIDE.u===st.u&&r.e===st.e&&sNow()-r.t<=STALE&&live(r,0)){RX.offSaid=1;tell('เพลงในรถปิดอยู่ในเครื่องนี้'+MW.hint('rdoff268','กด 9 เพื่อเปิด','แตะ เพลงในรถ เพื่อเปิด'))}}};
 /* ตัวเฝ้าแยกจากลูปเกม: เกมหยุด (ถูกเตะ ออกจากระบบ) หรือลูปเกมค้าง เพลงต้องหยุด ไม่ค้างดังเป็นเพลงผี */
 const guard=()=>{try{const n=Date.now(),g0=R.gdT;R.gdT=n;if(!(RX.cur||RX.vis))return;if(halted()){hardStop();return}if(n-R.tickT>6000&&n-g0<4000){if(RX.cur)hold(n);boxSet(0)}}catch(e){}};/* รอบ 324 (B324-11): ตัวเฝ้าเองก็เพิ่งตื่น = ทั้งหน้าเกมหยุดไป (จอดับ เครื่องค้าง) รอลูปเกมก่อน เดิมทิ้งเพลงแล้วโหลดใหม่ ได้โฆษณาอีกรอบทุกครั้งที่หน้าเกมค้างเกิน 6 วินาที ลูปเกมหยุดจริง = พักเพลง ไม่ทิ้ง */
 const carSong=()=>{try{if(Date.now()-NR.wT<1500&&Date.now()-R.tickT<3000)return true;/* รอบ 322: ระหว่างรอว่าคนขับหยุดเลื่อนคลิปหรือยัง ดนตรีของเกมไม่โผล่มาคั่น */return !!(RX.cur&&RX.w&&(RX.st===1||RX.st===3||((RX.st===0||RX.st===-1)&&Date.now()-RX.stT<6000)||adLive(Date.now()))&&Date.now()-R.tickT<3000)}catch(e){return false}};/* รอบ 270: ช่วงต่อระหว่างเพลง (จบแล้ว หรือยังไม่เริ่ม ไม่เกิน 6 วินาที และยังมีเพลงที่ควรเล่น) ดนตรีประกอบของเกมยังไม่กลับมา จะได้ไม่โผล่คั่นทุกเพลง */
 MW.reg('radio',{R,CFG,RX,OW,OWNS,RIDE,PB,SR,QC,CH,SCH,seat,want,live,enc,dec,kOf,vidOf,clean,unent,nq,qKey,cfgOk,cfgFix,cfgLoad,cfgSave,histAdd,ownStart,ownStop,ownCommit,openM,find,hits,keyOf,keyOk,volStep,lpTog,offTog,plKill,hardStop,carSong,ctx,bind,cut,nm,DEV,isIos,padOk,padFix,selfT,ALLT,H268,NB268,TT268,GD268,GL268,nPut268,newsOk268,gOpen268,gPut268,
  /* รอบ 269 */guard,NDEB,HDEB,SWGAP,LANDGAP,LANDMAX,ANCWIN,isSong,landTry,anchor,loopGo,NR,ROUT,RHOLD,OUTK,NSMAX,NPOOL,outOk,spG,scan,nearTick,nearOff,nrec,inWant,outWant,cabK,outW,ped9,setSong,songT,HOLDMAX,hold,back,again,idleHold,idleStop,idleLoud,AD,ADT,adRow,adGo,adBack,adTick,volNow,stepVol,stepOn,stepOk,xoTog,xoTxt,outRow,pedOn,pedM,ctxOut,H269,TT269,NB269,GD269,GL269,nPut269,newsOk269,gOpen269,gPut269,
  /* รอบ 392 */net,myId,nm9,tvGo,
  /* รอบ 322 */vOk,kdOf,okS,KP,TK,plUse,plDrop,kBox,idleQ,openY,errTx,GAP,ACKGAP,BUD,NLBUD,SETS,
  /* รอบ 323 */NX,NXOUT,NXIDLE,MNXI,LIB,nxOn,nxPrep,nxSrc,nxTake,nxHeard,nxTog,nxTxt,find0,doLib,doRep,libO,pick,
  /* รอบ 270 */PL,plList,plOn,plNext,plGo,lpRow,histDur,HMAX,ADVGAP,H270,TT270,NB270,GD270,GL270,nPut270,newsOk270,gOpen270,gPut270,
  init:()=>{cfgLoad();qLoad();bind();setSong();gPut268();gPut269();gPut270();stepOn();try{HOOK.carSong=carSong}catch(e){}if(!R.giv)R.giv=setInterval(guard,1000)},
  start:()=>{bind();gPut268();gPut269();gPut270();stepOn();setTimeout(()=>{bind();gPut268();gPut269();gPut270();stepOn()},4000)},
  leave:()=>{},
  ear:tick,tick:now=>{if(!EAR.on)tick(now)},/* รอบ 318: ส่องกล้องดูเพื่อนที่เปิดเพลงในรถ ได้ยินเพลงของเขา (ตอนส่องตัวเองไม่ได้นั่งรถ) */
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน เพลงในรถ: '+w))}catch(e){is.push('โลกปัจจุบัน เพลงในรถ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 /* ---------- ตัวกัน (หนึ่งค่า หนึ่งกฎ หนึ่งตัวซ่อม) ข้อห้ามของแต่ละข้ออยู่ใน docs/rules/modern-world-add-r268.md ---------- */
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'radio',e:1},o||{}));
 R9('rd_cfg','ค่าเพลงในรถของเครื่อง (ความดัง 10 ถึง 100 ปิดเพลงเครื่องนี้ เล่นวน ปิดเพลงจากรถรอบตัว เพลงที่เคยเปิด) ถูกรูป (รอบ 268 เพิ่มรอบ 269)',cfgOk,()=>{cfgFix();cfgSave();volSet()});
 R9('rd_bind','ปุ่ม 9 ของเพลงในรถผูกครบ คีย์บอร์ด และแผงปุ่มสัมผัส (รอบ 268)',()=>{try{return R.kdk===1&&(!document.getElementById('pad')||R.pdk===1)}catch(e){return false}},()=>{bind()},{g:5000});
 R9('rd_one','ตัวเล่นเพลงในรถมีแถบเดียว ชนิดละหนึ่งกรอบ (YouTube กับ TikTok) และเล่นได้ทีละตัว (รอบ 268 แก้รอบ 322)',()=>{try{const F=Array.from(document.querySelectorAll('#carsong268 iframe')),b=kBox('t'),t=b?F.filter(f=>b.contains(f)).length:0;if(document.querySelectorAll('#carsong268').length>1||t>1||F.length-t>1||(RX.box&&!RX.box.isConnected))return false;return !idleLoud()}catch(e){return false}},()=>{if(document.querySelectorAll('#carsong268').length===1&&idleLoud()){idleStop(idleQ());return}plKill(1);try{document.querySelectorAll('#carsong268').forEach(b=>b.remove())}catch(e){}RX.box=null;RX.wrap=null;RX.capEl=null;RX.vis=0;padFix()},{g:2000});
 R9('rd_ghost','ไม่ได้นั่งในรถที่เปิดเพลง และไม่อยู่ในระยะได้ยินเพลงของรถคันไหน ตัวเล่นต้องเงียบและกรอบต้องปิด ไม่มีเพลงผีตามคน (รอบ 268 แก้รอบ 269)',()=>{if(RX.w)return true;const s=pst();if(RX.hold)return !RX.vis&&(s!==1||Date.now()-RX.hold<16000);return s!==1&&s!==3&&!RX.vis},()=>{if(RX.hold&&RX.vis)boxSet(0);else hardStop()},{g:3000});/* รอบ 324: เพลงที่พักไว้ระหว่างโฆษณายังบอกว่ากำลังโหลดได้ ไม่ใช่เพลงผี */
 R9('rd_src','เพลงที่ดังในเครื่องตรงกับเพลงของรถคันที่นั่ง หรือของรถรอบตัวคันที่เลือก ไม่ใช่เพลงของรถคันอื่น (รอบ 268 แก้รอบ 269)',()=>!RX.w||!RX.cur||pst()!==1||RX.cur.v===RX.w.v,()=>{RX.cur=null},{g:4000});
 R9('rd_vol','ความดังของตัวเล่นเท่ากับระดับที่ตั้งไว้ (เพลงของรถรอบตัว เท่ากับระดับที่ตั้งไว้คูณความดังตามระยะ) ปรับแล้วมีผลทันทีทั้งขึ้นและลง (รอบ 268 แก้รอบ 269)',()=>{try{if(!RX.p||!RX.rdy||pst()!==1||Date.now()-RX.volT<1500)return true;const v=+RX.p.getVolume();return !Number.isFinite(v)||Math.round(v)===volNow()}catch(e){return true}},()=>{volSet()},{g:2500});
 R9('rd_acc','กรอบตัวเล่นเพลงไม่อยู่ในลำดับปุ่ม Tab ของเกม มีชื่อให้ตัวอ่านหน้าจอ และไม่ถูกบัง (รอบ 268)',()=>{try{const f=RX.p&&RX.rdy&&typeof RX.p.getIframe==='function'?RX.p.getIframe():null;return !f||(RX.kd==='t'&&f.tagName!=='IFRAME')||(f.getAttribute('tabindex')===(AD.on?'0':'-1')&&!!f.getAttribute('title')&&!!RX.box&&!!RX.box.getAttribute('aria-label'))}catch(e){return true}},()=>{acc();try{if(RX.box)RX.box.setAttribute('aria-label',labOf())}catch(e){}},{g:2000});
 R9('rd_band','แถบตัวเล่นเพลงขึ้นเมื่อไร เนื้อหาของเกมต้องถูกดันลงพ้นแถบ แถบปิดแล้วต้องคืนที่เดิม ไม่มีปุ่มของเกมถูกทับค้าง (รอบ 268)',padOk,padFix,{g:1500});
 R9('rd_sub','ผู้โดยสารฟังข้อมูลเพลงของเจ้าของรถคันที่นั่งเท่านั้น ไม่ได้นั่งรถคนอื่นไม่ฟังของใคร (รอบ 268)',()=>{const st=seat();if(st&&!st.own)return !net()||Date.now()<RIDE.off||RIDE.u===st.u;return !RIDE.un},()=>{RX.seat=seat();subTick()},{g:5000});
 R9('rd_own','วิทยุของเจ้าของรถถูกรูป และดับเมื่อไม่มีรถ (รอบ 268)',()=>{const c=CARS(),C=c&&c.C;if(OW.on&&!onOk(OW.on))return false;if(OW.pend&&(!vOk(OW.pend.v)||typeof OW.pend.tt!=='string'))return false;return !(OW.boot&&(OW.on||OW.pend)&&C&&C.ld&&!C.has)},()=>{if(OW.on&&!onOk(OW.on))OW.on=null;if(OW.pend&&(!vOk(OW.pend.v)||typeof OW.pend.tt!=='string'))OW.pend=null;const c=CARS(),C=c&&c.C;if(C&&C.ld&&!C.has){OW.on=null;OW.pend=null}},{g:3000});
 R9('rd_pub','แถวข้อมูลเพลงของเจ้าของรถในฐานข้อมูลตรงกับวิทยุของรถ (รอบ 268)',()=>{if(!OW.boot||!net()||!OWNS.un||!OWNS.first||Date.now()<PB.off)return true;const o=OW.on,want=o?enc(o):'',raw=OWNS.raw,have=raw&&typeof raw.m==='string'?raw.m:'';return want===have},()=>{if(PB.busy&&Date.now()-PB.busyT>15000)PB.busy=0},{g:30000});
 R9('rd_halt','เกมหยุดหรือออกจากหน้าเกมแล้ว เพลงในรถต้องหยุด (รอบ 268)',()=>!halted()||(!RX.cur&&!RX.vis),()=>{hardStop()},{g:2000});
 R9('rd_bgm','ตอนเพลงในรถดัง ดนตรีประกอบของเกมหยุดชั่วคราว ตัวบอกสถานะอยู่ครบ และตัวเฝ้าทำงาน (รอบ 268)',()=>{try{return HOOK.carSong===carSong&&!!R.giv}catch(e){return false}},()=>{try{HOOK.carSong=carSong}catch(e){}if(!R.giv)R.giv=setInterval(guard,1000)},{g:2000});
 R9('rd_news268','ข่าวรอบ 268 อยู่ใน F5 เหนือข่าวรอบก่อน และคู่มือของรหัส r268 อยู่ในคู่มือ U (รอบ 268)',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd===PREV)||(newsOk268()&&!!window.__GOPEN&&window.__GOPEN.r268===gOpen268),()=>{nPut268();gPut268()},{g:2500});
 /* รอบ 269: เพลงจากรถรอบตัว ข้อห้ามของแต่ละข้ออยู่ใน docs/rules/modern-world-add-r269.md */
 R9('rd_out269','เพลงจากรถรอบตัวดังไม่เกินครึ่งหนึ่งของในรถ และไม่ดังในเครื่องที่ปิดไว้ เครื่อง iPhone หรือนอกโลกปัจจุบัน (รอบ 269)',()=>{const w=RX.w;if(!w||!w.out)return true;if(w.tv)return w.g>0&&w.g<=1+1e-9;/* B392-09: โทรทัศน์ดังได้เต็มระดับของรีโมต ไม่ใช่เพลงจากรถ */if(!outOk()||!(w.g>0)||w.g>OUTK+1e-9)return false;return RX.vol<0||RX.vol<=Math.max(1,Math.round(CFG.v*OUTK))},()=>{RX.w=null;NR.cur='';stopNow();boxSet(0)},{g:1500});
 R9('rd_near269','ตัวฟังข้อมูลเพลงของรถรอบตัวมีไม่เกินเพดาน ฟังเฉพาะรถที่อยู่ในระยะหรือเพิ่งออกนอกระยะ ปิดไว้หรืออยู่นอกโลกปัจจุบันไม่ฟังของใคร (รอบ 269)',()=>{try{if(NR.sub.size>NPOOL)return false;if(!NR.sub.size)return true;if(!outOk()||halted())return false;const now=Date.now();let ok=true;NR.sub.forEach((Sb,u)=>{if(!u9(u)||now-(Sb.seenT||0)>NLING+5000)ok=false});return ok}catch(e){return false}},()=>{scan(Date.now());nearTick(Date.now());if(NR.sub.size>NPOOL)nearOff()},{g:3000});
 R9('rd_step269','ก้าวแล้วความดังของเพลงจากรถรอบตัวเปลี่ยนทันที ตัวปรับตอนก้าวลงทะเบียนอยู่ (รอบ 269)',stepOk,()=>{stepOn()},{g:2000});
 R9('rd_hold324','เพลงที่พักไว้ต้องเงียบ และไม่ถือไว้นานเกินกำหนด (รอบ 324)',()=>{if(!RX.hold)return true;const s=pst();return Date.now()-RX.hold<HOLDMAX+10000&&(Date.now()-RX.hold<16000||s!==1)},()=>{stopNow();boxSet(0)},{g:3000});
 R9('rd_set324','หมวดเสียงของเมนูตั้งค่า F6 มีเพลงจากรถรอบตัว ให้ปิดหรือปรับได้ทุกโลก (รอบ 324)',()=>HOOK.xoRow===songT&&typeof A!=='undefined'&&A.carsong===pedM,()=>{setSong()},{g:2000});
 R9('rd_news269','ข่าวรอบ 269 อยู่ใน F5 เหนือข่าวรอบ 268 และคู่มือของรหัส r269 อยู่ในคู่มือ U (รอบ 269)',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd===PREV9)||(newsOk269()&&!!window.__GOPEN&&window.__GOPEN.r269===gOpen269),()=>{nPut269();gPut269()},{g:2500});
 R9('rd_news270','ข่าวรอบ 270 อยู่ใน F5 เหนือข่าวรอบ 269 และคู่มือของรหัส r270 อยู่ในคู่มือ U (รอบ 270)',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd===PREV10)||(newsOk270()&&!!window.__GOPEN&&window.__GOPEN.r270===gOpen270),()=>{nPut270();gPut270()},{g:2500});
 R9('rd_pl270','เล่นวนทุกเพลง: วิทยุไม่ตั้งวนเพลงเดียวตอนรายการมีหลายเพลง เพลงถัดไปที่รอเริ่มมีเฉพาะตอนเปิดเล่นวน และรายการเพลงไม่เกินเพดาน (รอบ 270)',()=>{const o=OW.on,P=OW.pend;return !(o&&o.lp&&plOn())&&!(P&&P.auto===1&&!CFG.lp)&&!(P&&P.auto===2&&(!CFG.nx||CFG.lp))&&CFG.h.length<=HMAX},()=>{const o=OW.on;if(o&&o.lp&&plOn())o.lp=0;if(OW.pend&&((OW.pend.auto===1&&!CFG.lp)||(OW.pend.auto===2&&(!CFG.nx||CFG.lp))))OW.pend=null;cfgFix()},{g:3000});
 R9('rd_key291','เข้าออนไลน์แล้ว ตัวค้นเพลงอ่านกุญแจของเกมได้ เมนูของคนขับจึงมีค้นหาเพลงกับเพลงฮิตตอนนี้ (รอบ 291)',()=>{const M=net();return !M||!M.auth||!M.auth.currentUser||!!keyOf()},null,{g:5000});
 R9('rd_self','ตัวเข้ารหัสแถวเพลง ตัวอ่านลิงก์ ตัวทำความสะอาดชื่อเพลง และข้อความของเพลงในรถถูกต้อง (รอบ 268)',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R268 radio',e);try{bugLog('รอบ 268','ระบบเพลงในรถตั้งไม่สำเร็จ '+e)}catch(x){}}
