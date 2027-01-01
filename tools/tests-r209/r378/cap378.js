'use strict';
// ผืนเมืองหลวงจำลองสำหรับชุดทดสอบรอบ 378 หน้าตัดถนนตรงกับข้อตกลง docs/rules/capital-plan-r382.md
// paint(id, n, X0, Y0, o) o: v ศูนย์กลางถนนใหญ่แนวเหนือใต้ (300 หรือ 400)  hz 1 มีแนวตะวันออกตะวันตก  cr มุมเลี้ยวของทางหลวง  sc ถนนรองกับซอย
const paint = `((id,n,X0,Y0,o)=>{const D=window.__MW.sys.dist,T=window.__MW.sys.world.T,N=601;if(D.zmOf(id))return id;const z=D.mzAdd({id,n,x0:X0,y0:Y0,w:N,sf:'m5grass'}),G=z.G,ar=(k,n,sf,l)=>{z.AR.push({k,n,sf,bk:'',bt:'',lane:l|0,paid:0});z.AK[k]=z.AR.length-1;return z.AR.length-1};
  const R=(x0,y0,x1,y1,k,a)=>{for(let y=Math.max(0,y0);y<=Math.min(N-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(N-1,x1);x++){G[y*N+x]=k;z.A[y*N+x]=a}};
  const sE=ar('t_sh','ทางเท้าถนนใหญ่','m6side_soi'),rE=ar('t_rh','ถนนหลวงกลาง','m5road_main',1),rN=ar('t_rv','ถนนราชดำเนินจำลอง','m5road_main',1),md=ar('t_md','เกาะกลางถนนใหญ่','m5grass'),xA=ar('t_x','ทางม้าลาย','m5cross'),jA=ar('t_j','สี่แยกใหญ่','m5road_main',1),s4=ar('t_s4','ถนนรองจำลอง','m5road_main',1),s2=ar('t_s2','ซอยจำลอง','m6road_soi',1);
  const c=300,v=o.v|0,H=o.hz!==0;/* cr ทางหลวงมุมเลี้ยว: มาจากตะวันออก ขึ้นเหนือ */
  const roadH=(a,b)=>{R(a,c-21,b,c+20,T.SIDE,sE);R(a,c-16,b,c+15,T.ROAD,rE);R(a,c-2,b,c+1,T.MEDIAN,md)},roadV=(a,b)=>{R(v-21,a,v+20,b,T.SIDE,sE);R(v-16,a,v+15,b,T.ROAD,rN);R(v-2,a,v+1,b,T.MEDIAN,md)};
  if(o.cr){roadH(v+16,N-1);roadV(0,c-17);R(v-21,c-16,v+20,c+20,T.SIDE,sE);R(v-16,c-16,v+15,c+15,T.ROAD,jA);R(v+16,c-16,v+20,c-3,T.ROAD,rE);R(v+16,c-2,v+20,c+1,T.MEDIAN,md);R(v+16,c+2,v+20,c+15,T.ROAD,rE);R(v-16,c-21,v-3,c-17,T.ROAD,rN);R(v+2,c-21,v+15,c-17,T.ROAD,rN)}
  else{if(H)roadH(0,N-1);if(v)roadV(0,N-1);if(H&&v){R(v-16,c-21,v+15,c+20,T.ROAD,rN);R(v-21,c-16,v+20,c+15,T.ROAD,rE);R(v-16,c-16,v+15,c+15,T.ROAD,jA);R(v-2,c-21,v+1,c-17,T.MEDIAN,md);R(v-2,c+16,v+1,c+20,T.MEDIAN,md);R(v-21,c-2,v-17,c+1,T.MEDIAN,md);R(v+16,c-2,v+20,c+1,T.MEDIAN,md)}}
  const U=(a,b)=>{if(H)R(a,c-2,b,c+1,T.ROAD,rE)},UV=(a,b)=>{if(v)R(v-2,a,v+1,b,T.ROAD,rN)};
  if(!o.cr&&o.ut!==0){U(v-150,v-141);U(v+140,Math.min(N-20,v+149));UV(c-150,c-141);UV(c+140,c+149)}else if(o.cr){U(v+100,v+109);UV(c-150,c-141)}
  if(!o.cr&&H&&v){for(const a of [v-26,v+21])R(a,c-16,a+4,c+15,T.CROSS,xA);for(const a of [c-26,c+21])R(v-16,a,v+15,a+4,T.CROSS,xA)}
  if(!o.cr&&H){R(v-90,c-16,v-85,c+15,T.CROSS,xA)}
  if(o.sc){/* ถนนรอง 4 ช่อง y 120 ตัดถนนใหญ่แนวเหนือใต้ ซอย 2 ช่อง x 150 ลงถนนรองกับถนนใหญ่ */R(2,112,N-3,127,T.SIDE,sE);R(2,114,N-3,125,T.ROAD,s4);if(v){R(v-21,114,v+20,125,T.ROAD,s4)}R(144,128,155,c-17,T.SIDE,sE);R(147,126,152,c-17,T.ROAD,s2);R(20,126,25,c-17,T.ROAD,s2)}
  R(0,0,N-1,0,T.BARR,z.AK.edge);R(0,N-1,N-1,N-1,T.BARR,z.AK.edge);R(0,0,0,N-1,T.BARR,z.AK.edge);R(N-1,0,N-1,N-1,T.BARR,z.AK.edge);
  const WK=window.__MW.sys.world.WK;let w=0;for(let i=0;i<G.length;i++)if(WK[G[i]])w++;z.walk=w;z.arr=[40,c-19];z.sum=D.sumNow(z);z.cv=null;z.mk=0;D.ZD.delete(id);/* เป็นเขตถาวรแบบเมืองหลวง ไม่ใช่แผนที่ของเครื่องมือสร้าง */
  if(!Z.some(q=>q.id===id)){Z.push({id,n:n+' โลกปัจจุบัน',r:[X0,Y0,X0+N-1,Y0+N-1],b:0,safe:1,min:0,mw:1});ZIX.ok=0}const AU=window.__AUDIO;if(AU&&AU.ZBED)AU.ZBED[id]=AU.ZBED.mw3.slice();if(AU&&AU.SCN)AU.SCN[id]=[];return id})`;
module.exports = { paint };
