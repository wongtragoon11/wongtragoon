/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/housingSystem.js ทะเบียนที่อยู่อาศัย (กฎหมวด 31 ข้อ 31.4.9 และเฟส 2)
   เฟส 1: ทะเบียนบ้านทุกหลังในหมู่บ้านรื่นรมย์ คิดจากผังของระบบแผนที่ เลขที่บ้านแบบหมู่บ้านจัดสรร 88/ลำดับ (นับตามแถวบ้านในผัง จากตะวันตกไปตะวันออก ห้ามเปลี่ยนลำดับ เฟส 2 ผูกโฉนดกับเลขนี้)
   ทุกหลังยังไม่มีเจ้าของ ประตูรั้วปิดล็อก คอนโดยังไม่เปิด / ตัวตรวจ: เลขที่ไม่ซ้ำ จำนวนตรงกับผัง ประตูรั้วทุกบานหันหน้าออกทางเท้าที่เดินถึงได้ (เฟส 2 เข้าบ้านทางนี้) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const PRE='88/',TYN={h:'บ้าน',t:'ทาวน์เฮาส์'},TYL={h:'บ้านเดี่ยว',t:'ทาวน์เฮาส์'};
 const H={list:[],byNo:{},nH:0,nT:0,ok:0};
 const make=()=>{const Wd=MW.sys.world;H.list=[];H.byNo={};H.nH=0;H.nT=0;if(!Wd)return 0;
  Wd.ROWS.forEach(r=>{for(let i=0;i<r.n;i++){const u=Wd.unit(r,i),no=PRE+(u.k+1),h={k:u.k,no,ty:r.t,row:r.id,soi:r.soi,side:r.f==='S'?'เหนือ':'ใต้',gate:[Math.floor((u.g0+u.g1)/2),u.fy],own:null};H.list.push(h);H.byNo[no]=h;if(r.t==='t')H.nT++;else H.nH++}});
  H.ok=1;return H.list.length};
 const label=k=>{const h=H.list[k];return h?TYN[h.ty]+'เลขที่ '+h.no:'บ้านลำดับที่ '+(k+1)};
 const info=k=>{const h=H.list[k];return h?TYL[h.ty]+'เลขที่ '+h.no+' ซอยรื่นรมย์ '+h.soi+' ฝั่ง'+h.side+' '+(h.own?'มีเจ้าของแล้ว':'ยังไม่มีเจ้าของ'):''};
 /* ประตูรั้วของบ้านหลังนี้ต้องติดช่องที่เดินได้ด้านหน้า (ทางเท้าของซอย) */
 const gateOk=h=>{try{const Wd=MW.sys.world,dy=h.side==='เหนือ'?1:-1;return Wd.tileL(h.gate[0],h.gate[1])===Wd.T.GATE&&!!Wd.WK[Wd.tileL(h.gate[0],h.gate[1]+dy)]}catch(e){return false}};
 const audit=()=>{const o=[];try{const Wd=MW.sys.world;if(!Wd){o.push('ไม่มีระบบแผนที่');return o}const tot=Wd.ROWS.reduce((a,r)=>a+r.n,0);if(H.list.length!==tot)o.push('จำนวนบ้านไม่ตรงกับผัง '+H.list.length+' จาก '+tot);
   if(Object.keys(H.byNo).length!==H.list.length)o.push('เลขที่บ้านซ้ำกัน');const bad=H.list.filter(h=>!gateOk(h));if(bad.length)o.push('ประตูรั้วไม่ติดทางเท้า '+bad.length+' หลัง เช่น '+bad.slice(0,3).map(h=>h.no).join(' '));
   if(H.list.some((h,i)=>h.k!==i||h.no!==PRE+(i+1)))o.push('ลำดับเลขที่บ้านผิด')}catch(e){o.push('ตัวตรวจทะเบียนบ้านพัง '+e.message)}return o};
 MW.reg('house',{H,PRE,label,info,make,audit,gateOk,
  start:()=>{if(!H.ok)make()},
  dgh:is=>{try{audit().forEach(w=>is.push('โลกปัจจุบัน ที่อยู่อาศัย: '+w))}catch(e){is.push('โลกปัจจุบัน ที่อยู่อาศัย: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 make();
 MW.rule('h_reg','ทะเบียนบ้านในหมู่บ้านรื่นรมย์ครบ (บ้านเดี่ยวและทาวน์เฮาส์)',()=>H.ok===1&&H.list.length===H.nH+H.nT&&H.list.length>0&&Object.keys(H.byNo).length===H.list.length,()=>{make()},{sys:'house'});
 MW.rule('h_own','เฟส 1 ยังไม่มีบ้านที่มีเจ้าของ',()=>H.list.every(h=>h.own===null),null,{sys:'house'});
 MW.rule('h_gate','ประตูรั้วของทุกบ้านหันออกทางเท้าที่เดินถึงได้',()=>audit().length===0,null,{sys:'house',s:1});
})()}catch(e){console.error('R206 house',e);try{bugLog('รอบ 206','ทะเบียนบ้านโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('house','ตั้งไฟล์',e)}catch(x){}}
