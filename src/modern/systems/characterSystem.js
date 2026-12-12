/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/characterSystem.js ท่าทางของตัวละครแบบสถานะเดียว (Finite State Machine กฎหมวด 31 ข้อ 31.4.13)
   ในโลกปัจจุบันตัวละครมีท่าทางเดียวในเวลาเดียว: ยืน เดิน ใช้ของ นอน ขับรถ เปลี่ยนได้ตามตาราง OK เท่านั้น ขอเปลี่ยนผิดตาราง ถูกปฏิเสธและบันทึกไว้
   เฟส 1 ใช้จริงสองท่า (ยืน เดิน) ลูปเกมเห็นตำแหน่งเปลี่ยนเป็นเดิน หยุดนิ่งเกิน 0.7 วินาทีเป็นยืน นับก้าวลงศูนย์กลางสถานะ (S.mw.steps)
   ท่าใช้ของ นอน ขับรถ เปิดในเฟส 2 และเฟส 6 ออกจากโลกปัจจุบันกลับเป็นท่ายืนเสมอ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STN={stand:'ยืน',walk:'เดิน',use:'ใช้ของ',sleep:'นอน',drive:'ขับรถ'};
 const OK={stand:['walk','use','sleep','drive'],walk:['stand'],use:['stand'],sleep:['stand'],drive:['stand']};
 const PH1=['stand','walk'];/* ท่าที่เปิดในเฟส 1 */
 const C={st:'stand',t:Date.now(),px:null,py:null,mv:0,rej:0,n:0,last:''};
 const can=(a,b)=>!!OK[a]&&OK[a].indexOf(b)>=0;
 const set=(b,why)=>{if(b===C.st)return true;if(!STN[b]||PH1.indexOf(b)<0||!can(C.st,b)){C.rej++;C.last=C.st+'>'+b+' '+(why||'');MW.note('ท่าทางเปลี่ยนไม่ได้ '+C.last);return false}C.st=b;C.t=Date.now();C.n++;return true};
 const reset=()=>{C.st='stand';C.t=Date.now();C.px=null;C.py=null};
 const tick=now=>{if(!MW.inMw)return;const x=S.x,y=S.y;if(C.px===null){C.px=x;C.py=y;return}
  if(x!==C.px||y!==C.py){const d=Math.max(Math.abs(x-C.px),Math.abs(y-C.py));C.px=x;C.py=y;C.mv=now;let rd9=false;try{rd9=!!(window.__MWRIDE&&window.__MWRIDE())}catch(e){}/* รอบ 224: นั่งรถ (ขับเอง ผู้โดยสาร ขี่รถมอเตอร์ไซค์ ซ้อนวิน) ตำแหน่งเปลี่ยนเพราะรถพาไป ไม่ใช่การเดิน ไม่นับก้าว เดินรอบสวนด้วยรถจึงไม่ได้สมรรถภาพ */if(d<=3&&!rd9){set('walk','ก้าว');try{const ST=MW.sys.state&&MW.sys.state.ST;if(ST&&ST.has()){const v=ST.get('steps');ST.set('steps',Math.min(1e9,(Number.isInteger(v)?v:0)+d))}}catch(e){MW.er('char','นับก้าว',e)}}}
  else if(C.st==='walk'&&now-C.mv>700)set('stand','หยุดนิ่ง')};
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};T(Object.keys(OK).every(k=>!!STN[k]&&OK[k].every(b=>!!STN[b])),'ตารางท่าทางมีท่าที่ไม่รู้จัก');T(Object.keys(OK).every(k=>k==='stand'||(OK[k].length===1&&OK[k][0]==='stand')),'ทุกท่าต้องกลับไปยืนก่อนเปลี่ยนเป็นท่าอื่น');
  T(can('stand','walk')&&can('walk','stand')&&!can('walk','sleep')&&!can('sleep','drive')&&!can('drive','walk'),'ตารางเปลี่ยนท่าผิด');return F};
 MW.reg('char',{C,STN,OK,PH1,can,set,reset,selfT,tick,enter:reset,leave:reset,
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ท่าทาง: '+w))}catch(e){is.push('โลกปัจจุบัน ท่าทาง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('c_state','ท่าทางของตัวละครเป็นท่าที่เปิดในเฟส 1',()=>PH1.indexOf(C.st)>=0,()=>{reset()},{sys:'char'});
 MW.rule('c_out','ออกจากโลกปัจจุบันแล้วท่าทางกลับเป็นยืน',()=>MW.inMw||C.st==='stand',()=>{reset()},{sys:'char',g:1500});
 MW.rule('c_self','ข้อทดสอบตัวเองของตารางท่าทาง',()=>selfT().length===0,null,{sys:'char',s:1});
})()}catch(e){console.error('R206 char',e);try{bugLog('รอบ 206','ท่าทางตัวละครโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('char','ตั้งไฟล์',e)}catch(x){}}
