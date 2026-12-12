/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/economySystem.js เศรษฐกิจ (กฎหมวด 31 ข้อ 31.4.8 เฟส 4 และเฟส 5)
   เงินของโลกปัจจุบันคือบาท แยกจากเหรียญทอง หินวิญญาณ และอีแปะ แลกข้ามโลกไม่ได้
   รอบ 207 (ผู้บงการสั่ง 6 ธ.ค. 2569 "ตู้แลก...เอาออกไปไม่ว่าจะอยู่โลกไหน"): ไม่มีที่แลกเงินของโลกผู้ฝึกตนในโลกมนุษย์ใบไหนเลย (โต๊ะแลกเงินบนลานประตูมิติถูกเอาออก)
     กฎ m_desk เฝ้าว่าไม่มีผู้แลกเงิน (npc exch หรือ trade) ในเขตของโลกมนุษย์ ถ้ามีโผล่มา ตัวซ่อมเอาออก
   ตัวเลขเงินห้ามใช้ |0 (บทเรียนรอบ 86 และ 116 ตัวเลขเกินสองพันล้านกลายเป็นติดลบ) ใช้ Math.round กับหน่วยสตางค์แทน
   ไฟล์นี้วางหน่วยเงิน ตัวตรวจค่าเงิน ตัวอ่านจำนวนเงินเป็นคำพูด และหน่วยวัดที่ดิน (ใช้กับป้ายประกาศขายที่ดินว่าง)
   รอบ 207: เงินสดของร่างในโลกปัจจุบันอยู่ใน S.mw.cash (หน่วยบาท สคีมาในศูนย์กลางสถานะ) ไฟล์นี้อ่านเงินสดเป็นคำพูด ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const CUR='บาท',MAXM=1e12;
 const isMoney=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=MAXM&&Math.abs(Math.round(v*100)-v*100)<1e-6;
 const fmtN=v=>{const n=Math.round(Math.abs(+v||0)*100)/100,i=Math.floor(n),s=Math.round((n-i)*100);return String(i).replace(/\B(?=(\d{3})+(?!\d))/g,',')+(s?'.'+String(s).padStart(2,'0'):'')};
 const fmt=v=>(+v<0?'ลบ ':'')+fmtN(v)+' '+CUR;
 /* ที่ดิน: 1 ไร่ = 1,600 ตารางเมตร 1 งาน = 400 ตารางเมตร 1 ตารางวา = 4 ตารางเมตร (1 ช่องในเกม = 1 ตารางเมตร) */
 const land=m2=>{m2=Math.max(0,Math.floor(+m2||0));const r=Math.floor(m2/1600),g=Math.floor((m2%1600)/400),w=Math.floor((m2%400)/4);return [r?r+' ไร่':'',g?g+' งาน':'',w?w+' ตารางวา':''].filter(Boolean).join(' ')||'ไม่ถึงหนึ่งตารางวา'};
 /* รอบ 209: มุมตะวันตกเฉียงเหนือของที่ดินว่างเป็นแปลงของร้านสะดวกซื้อแล้ว เนื้อที่ที่ประกาศขายจึงไม่รวมแปลงของร้าน (ส่วนที่ซ้อนกับที่ดินว่าง) */
 const lotArea=()=>{try{const Wd=MW.sys.world,L=Wd.LOTA.in;let a=(L[2]-L[0]+1)*(L[3]-L[1]+1);[Wd.STO?Wd.STO.plot:null,Wd.CAF?Wd.CAF.plot:null,Wd.RC?Wd.RC.plot:null].forEach(P=>{/* รอบ 223: หักแปลงร้านเช่ารถ */if(!P)return;const w=Math.min(L[2],P[2])-Math.max(L[0],P[0])+1,h=Math.min(L[3],P[3])-Math.max(L[1],P[1])+1;if(w>0&&h>0)a-=w*h});return a}catch(e){return 0}};/* รอบ 221: หักแปลงร้านกาแฟรื่นรมย์ด้วย */
 const lotSign=()=>'ป้ายประกาศขายที่ดินว่าง เนื้อที่ประมาณ '+land(lotArea())+' ติดถนนเลียบเมือง อยู่ถัดจากร้านสะดวกซื้อรื่นรมย์ ขายยกแปลง ราคาตามตกลง ผู้สนใจติดต่อสำนักงานขายที่ดิน ซึ่งยังไม่เปิดทำการ';
 /* เงินสดของร่างในโลกปัจจุบัน (ยังไม่เคยมาโลกปัจจุบัน = ยังไม่มีร่าง คืน null) */
 const cash=()=>{try{const ST=MW.sys.state&&MW.sys.state.ST;if(!ST||!ST.has())return null;const v=ST.get('cash');return Number.isInteger(v)&&v>=0?v:null}catch(e){return null}};
 const cashTxt=()=>{const v=cash();return v===null?'':'เงินสด '+fmt(v)};
 /* ที่แลกเงินของโลกผู้ฝึกตนที่อยู่ในเขตของโลกมนุษย์ (ต้องว่างเสมอ) */
 const desks=()=>{try{return W.filter(w=>{if(!w||(w.npc!=='exch'&&w.npc!=='trade'))return false;const z=Z.find(q=>q.id===w.z);return !!(z&&(z.mw||z.rj))})}catch(e){return []}};
 const deskFix=()=>{const L=desks();L.forEach(w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1)});return L.length};
 /* คู่มือ U ที่ยังบอกว่าโลกมนุษย์มีโต๊ะหรือตู้แลกเงิน (บั๊ก B207-09: เอาโต๊ะออกแล้ว แต่คู่มือดาวเหรินเจียนยังบอกว่ามีโต๊ะแลกเงินข้างลานค่ายกล)
    ดูเฉพาะคู่มือของโลกมนุษย์ (ชื่อเรื่องหรือบรรทัดพูดถึงโลกมนุษย์) โลกผู้ฝึกตนมีผู้แลกเงินและโต๊ะแลกเงินของตัวเองตามกฎเดิม บรรทัดที่พูดถึงต้องบอกว่าไม่มี หรือบอกว่าเอาออกแล้ว */
 const DTX=/โต๊ะแลกเงิน|ตู้แลกเงิน|ที่แลกเงิน|ผู้แลกเงิน/,DNO=/ไม่มี|เอา.{0,60}ออก/,HWT=/เหรินเจียน|หลินเจียง|โลกปัจจุบัน|รื่นรมย์|โลกมนุษย์|โลกของคนธรรมดา|ลานค่ายกล|ลานประตูมิติ/;
 const deskTxt=()=>{const o=[];try{(window.__GDX||[]).forEach(g=>{if(!g||!Array.isArray(g[1]))return;const ht=HWT.test(String(g[0]));g[1].forEach(t=>{if(typeof t==='string'&&DTX.test(t)&&!DNO.test(t)&&(ht||HWT.test(t)))o.push(String(g[0]).slice(0,30)+': '+t.slice(0,60))})})}catch(e){o.push('อ่านคู่มือไม่ได้ '+e.message)}return o};
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(isMoney(0)&&isMoney(12.5)&&isMoney(3e9)&&!isMoney(-1)&&!isMoney(NaN)&&!isMoney('5')&&!isMoney(1.005)&&!isMoney(2e12),'ตัวตรวจค่าเงินผิด');
  T(fmt(3e9)==='3,000,000,000 บาท'&&fmt(1234.5)==='1,234.50 บาท'&&fmt(0)==='0 บาท','ตัวอ่านจำนวนเงินผิด (ตัวเลขเกินสองพันล้านต้องไม่ติดลบ)');
  T(land(1600)==='1 ไร่'&&land(2004)==='1 ไร่ 1 งาน 1 ตารางวา'&&land(3)==='ไม่ถึงหนึ่งตารางวา','หน่วยที่ดินผิด');
  T(!/undefined|NaN/.test(lotSign())&&lotArea()>0,'ป้ายขายที่ดินเสีย');return F};
 MW.reg('econ',{CUR,MAXM,isMoney,fmt,fmtN,land,lotArea,lotSign,selfT,cash,cashTxt,desks,deskFix,deskTxt,
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน เศรษฐกิจ: '+w));deskTxt().forEach(w=>is.push('โลกมนุษย์: คู่มือยังบอกว่ามีโต๊ะหรือตู้แลกเงิน '+w))}catch(e){is.push('โลกปัจจุบัน เศรษฐกิจ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('m_self','ข้อทดสอบตัวเองของหน่วยเงินและหน่วยที่ดิน',()=>selfT().length===0,null,{sys:'econ',s:1});
 MW.rule('m_desk','ไม่มีที่แลกเงินของโลกผู้ฝึกตนในโลกมนุษย์ใบไหนเลย (ผู้บงการสั่ง 6 ธ.ค. 2569)',()=>desks().length===0,()=>{deskFix()},{sys:'econ'});
 MW.rule('m_deskt','คู่มือ U ไม่บอกว่าโลกมนุษย์มีโต๊ะหรือตู้แลกเงิน (เอาออกแล้วทุกใบ)',()=>deskTxt().length===0,null,{sys:'econ',g:8000});
 MW.rule('m_cash','เงินสดของร่างในโลกปัจจุบันเป็นจำนวนเงินที่ถูกต้อง',()=>{const ST=MW.sys.state&&MW.sys.state.ST;return !ST||!ST.has()||isMoney(ST.get('cash'))},null,{sys:'econ'});
})()}catch(e){console.error('R206 econ',e);try{bugLog('รอบ 206','เศรษฐกิจโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('econ','ตั้งไฟล์',e)}catch(x){}}
