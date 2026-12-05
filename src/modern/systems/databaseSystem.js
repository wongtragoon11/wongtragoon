/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/databaseSystem.js ตรวจข้อมูลก่อนบันทึก และบันทึกเหตุการณ์ (กฎหมวด 31 ข้อ 31.4.11 และ 31.4.13)
   ฟังก์ชันต้นฉบับ save เรียก MW.preSave ทุกครั้งก่อนบันทึก (ทุก 1 ถึง 5 วินาทีตามปกติของเกม): ตรวจ S.mw ด้วยตัวตรวจของศูนย์กลางสถานะ ค่าที่ซ่อมได้โดยไม่เสี่ยงซ่อมก่อนบันทึก
     ไม่ขวางการบันทึกเด็ดขาด (ขวางแล้วความคืบหน้าอื่นของผู้เล่นจะหาย) ใช้เวลาน้อยมาก (S.mw มีไม่กี่ช่อง) และไม่พัง (ห่อกันพังทุกขั้น)
   เฟส 1 ไม่มีช่องใหม่ในฐานข้อมูลออนไลน์ ข้อมูลโลกปัจจุบันไปกับเซฟเดิมของผู้เล่นเท่านั้น ไม่ต้องวางกฎฐานข้อมูลใหม่
   ข้อมูลที่ผู้เล่นคนอื่นต้องเห็น (บ้าน ร้าน ธุรกิจ ป้ายราคา) เริ่มเฟส 2 ขึ้นไป ใช้ช่องฐานข้อมูลเดิมก่อนเสมอ ถ้าต้องเพิ่มช่อง ต้องเขียนกฎให้ผู้บงการวางก่อนลงเว็บ
   ขนาดของ S.mw ต้องไม่เกิน 4,000 ตัวอักษร (กันเซฟใหญ่เกินเพดาน 1.9 ล้านตัวอักษร) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const MAXLEN=4000;
 const D={n:0,fix:0,err:0,last:0,ms:0,len:0,big:0};
 const STM=()=>MW.sys.state&&MW.sys.state.ST;
 /* จดเวลาทุกครั้งที่ถูกเรียก รวมถึงผู้เล่นที่ยังไม่เคยมาโลกปัจจุบัน (ไม่มี S.mw) กฎ d_run ดูเวลานี้ (บทเรียนรอบ 206: เดิมผู้เล่นที่ไม่เคยมาไม่ถูกจดเวลา 30 วินาทีหลังเข้าเกมตัวตรวจเบื้องหลังฟ้องทุกคน) */
 const preSave=()=>{const t0=Date.now();let f=0;D.n++;try{const ST=STM();if(ST&&S.mw!==undefined){
   const b=ST.audit(false);if(b){ST.audit(true);f=b;D.fix+=b;MW.note('ซ่อมข้อมูลโลกปัจจุบันก่อนบันทึก '+b+' ค่า')}
   if(D.n%20===1){try{D.len=JSON.stringify(S.mw).length;if(D.len>MAXLEN)D.big++}catch(e){}}}}catch(e){D.err++;MW.er('db','ตรวจก่อนบันทึก',e)}D.last=Date.now();D.ms=Math.max(D.ms*.9,D.last-t0);return f};
 MW.preSave=preSave;
 MW.reg('db',{D,MAXLEN,preSave,
  dgh:is=>{try{if(typeof save!=='function')is.push('โลกปัจจุบัน ตรวจข้อมูลก่อนบันทึก: ไม่พบฟังก์ชันบันทึก')}catch(e){is.push('โลกปัจจุบัน ตรวจข้อมูลก่อนบันทึก: ตัวตรวจตอนเริ่มพัง '+e.message)}}});/* save มีตัวห่อของระบบเดิมอยู่ข้างนอก ตรวจว่าเรียกจริงด้วยตัวนับ (กฎ d_run) */
 MW.rule('d_hook','ช่องตรวจก่อนบันทึกชี้มาที่ระบบตรวจข้อมูล',()=>MW.preSave===preSave,()=>{MW.preSave=preSave},{sys:'db'});
 MW.rule('d_run','ตัวตรวจก่อนบันทึกทำงานอยู่ (เกมบันทึกทุกไม่กี่วินาที)',()=>!MW.started||Date.now()-MW.started<20000||!!window.__DUP||!!window.__SAVE_LOCK||!!window.__HALTED||Date.now()-D.last<20000,null,{sys:'db',g:10000});
 MW.rule('d_err','ตัวตรวจก่อนบันทึกไม่ผิดพลาด',()=>D.err===0,null,{sys:'db'});
 MW.rule('d_len','ข้อมูลโลกปัจจุบันในเซฟมีขนาดไม่เกิน 4,000 ตัวอักษร',()=>{try{return S.mw===undefined||JSON.stringify(S.mw).length<=MAXLEN}catch(e){return false}},null,{sys:'db'});
})()}catch(e){console.error('R206 db',e);try{bugLog('รอบ 206','ตัวตรวจข้อมูลโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('db','ตั้งไฟล์',e)}catch(x){}}
