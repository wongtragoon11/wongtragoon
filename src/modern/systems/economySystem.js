/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/economySystem.js เศรษฐกิจ (กฎหมวด 31 ข้อ 31.4.8 เฟส 4 และเฟส 5)
   เงินของโลกปัจจุบันคือบาท แยกจากเหรียญทอง หินวิญญาณ และอีแปะ แลกข้ามโลกไม่ได้จนกว่าผู้บงการสั่ง (กันเงินเฟ้อและกันโกงข้ามโลก)
   ตัวเลขเงินห้ามใช้ |0 (บทเรียนรอบ 86 และ 116 ตัวเลขเกินสองพันล้านกลายเป็นติดลบ) ใช้ Math.round กับหน่วยสตางค์แทน
   เฟส 1 ยังไม่มีเงินในเซฟ ไฟล์นี้วางหน่วยเงิน ตัวตรวจค่าเงิน ตัวอ่านจำนวนเงินเป็นคำพูด และหน่วยวัดที่ดิน (ใช้กับป้ายประกาศขายที่ดินว่าง) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const CUR='บาท',MAXM=1e12,XCH=false;/* XCH = แลกเงินข้ามโลก ปิดอยู่ */
 const isMoney=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=MAXM&&Math.abs(Math.round(v*100)-v*100)<1e-6;
 const fmtN=v=>{const n=Math.round(Math.abs(+v||0)*100)/100,i=Math.floor(n),s=Math.round((n-i)*100);return String(i).replace(/\B(?=(\d{3})+(?!\d))/g,',')+(s?'.'+String(s).padStart(2,'0'):'')};
 const fmt=v=>(+v<0?'ลบ ':'')+fmtN(v)+' '+CUR;
 /* ที่ดิน: 1 ไร่ = 1,600 ตารางเมตร 1 งาน = 400 ตารางเมตร 1 ตารางวา = 4 ตารางเมตร (1 ช่องในเกม = 1 ตารางเมตร) */
 const land=m2=>{m2=Math.max(0,Math.floor(+m2||0));const r=Math.floor(m2/1600),g=Math.floor((m2%1600)/400),w=Math.floor((m2%400)/4);return [r?r+' ไร่':'',g?g+' งาน':'',w?w+' ตารางวา':''].filter(Boolean).join(' ')||'ไม่ถึงหนึ่งตารางวา'};
 const lotArea=()=>{try{const L=MW.sys.world.LOTA.in;return(L[2]-L[0]+1)*(L[3]-L[1]+1)}catch(e){return 0}};
 const lotSign=()=>'ป้ายประกาศขายที่ดินว่าง เนื้อที่ประมาณ '+land(lotArea())+' ติดถนนเลียบเมือง ขายยกแปลง ราคาตามตกลง ผู้สนใจติดต่อสำนักงานขายที่ดิน ซึ่งยังไม่เปิดทำการ';
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(isMoney(0)&&isMoney(12.5)&&isMoney(3e9)&&!isMoney(-1)&&!isMoney(NaN)&&!isMoney('5')&&!isMoney(1.005)&&!isMoney(2e12),'ตัวตรวจค่าเงินผิด');
  T(fmt(3e9)==='3,000,000,000 บาท'&&fmt(1234.5)==='1,234.50 บาท'&&fmt(0)==='0 บาท','ตัวอ่านจำนวนเงินผิด (ตัวเลขเกินสองพันล้านต้องไม่ติดลบ)');
  T(land(1600)==='1 ไร่'&&land(2004)==='1 ไร่ 1 งาน 1 ตารางวา'&&land(3)==='ไม่ถึงหนึ่งตารางวา','หน่วยที่ดินผิด');
  T(!/undefined|NaN/.test(lotSign())&&lotArea()>0,'ป้ายขายที่ดินเสีย');return F};
 MW.reg('econ',{CUR,MAXM,XCH,isMoney,fmt,fmtN,land,lotArea,lotSign,selfT,
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน เศรษฐกิจ: '+w))}catch(e){is.push('โลกปัจจุบัน เศรษฐกิจ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('m_self','ข้อทดสอบตัวเองของหน่วยเงินและหน่วยที่ดิน',()=>selfT().length===0,null,{sys:'econ',s:1});
 MW.rule('m_xch','แลกเงินข้ามโลกยังปิดอยู่',()=>XCH===false,null,{sys:'econ',s:1});
})()}catch(e){console.error('R206 econ',e);try{bugLog('รอบ 206','เศรษฐกิจโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('econ','ตั้งไฟล์',e)}catch(x){}}
