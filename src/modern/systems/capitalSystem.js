/* ===== รอบ 380 ไฟล์ src/modern/systems/capitalSystem.js แกนเมืองหลวงใจกลางกรุงเทพมหานคร และทางหลวงเข้าเมือง (กฎเหล็กข้อ 60 แผน docs/rules/capital-r380.md)
   ผู้บงการสั่ง 1 ม.ค. 2570 14:57: เมืองหลวงใหญ่กว่าย่านรื่นรมย์ 10 เท่า ถนนกว้างกว่าเดิม ถนนต่อจากแผงกั้นตะวันตกของย่านรื่นรมย์ ยาวราว 2,900 ก้าว คัดลอกได้ให้คัดลอก ของใหม่ผู้พัฒนาต้องวางเองได้
   ผืนดิน 15 ผืน ผืนละ 601 ช่องเท่าเขตเดิม: ทางหลวง mww1 ถึง mww5 และเมือง mwc1 ถึง mwc10 ผืนดินติดกันจริง เดินและขับข้ามได้เลยแบบรอยต่อย่านรื่นรมย์กับย่านแสงตะวัน (dist.LK0 ชนิด op)
   ผังของผืนสร้างเมื่อมีใครถามถึงครั้งแรก (ตัวอ่าน G กับ A) ผืนที่ไม่มีใครไปไม่กินหน่วยความจำ ใช้ตัวลงผัง ตัวชน ตัวหาทาง แผนที่สำหรับรถ และกราฟจราจรเดิมของตัวสร้างเมืองทั้งหมด ไม่เขียนซ้ำ
   ถนนใหญ่ 8 ช่องทาง: ผิวถนนข้างละ 14 เกาะกลาง 4 ทางเท้าข้างละ 5 ขับชิดซ้าย (ไปตะวันออกอยู่ซีกเหนือ ไปเหนืออยู่ซีกตะวันตก) ทางม้าลายกว้าง 6 ตัดเกาะกลาง
   ชุดอาคาร MW.kit(รหัส,ข้อมูล): ผังเป็นข้อความ ตัวอักษรละหนึ่งก้าว วาง หมุน คัดลอก และถอนได้ด้วยตัวเดียวกันทุกอาคาร แชตอื่นลงทะเบียนชุดของตัวเอง แกนเป็นคนลงผัง
   ไม่มีช่องเซฟใหม่ ไม่มีเสียงใหม่ (พื้นและเสียงชนใช้ชุดเดิมของถนนเลียบเมือง) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const W1=MW.sys.world,DS=MW.sys.dist;if(!W1||!DS||!DS.CZS||!DS.LK0)throw new Error('ไม่มีตัวสร้างเมือง');
 const T=W1.T,WK=W1.WK,N=601,CITY='กรุงเทพมหานคร โลกปัจจุบัน',HW='ทางหลวงเข้าเมือง',AV='ถนนมหานคร',BV='ถนนราชดำริห์ใหม่';
 const K={err:0,wake:0,ms:0,put:0,del:0,no:[],mA:0,mS:0,pre:0};
 const bad=(w,e)=>{K.err++;MW.er('capital',w,e)};
 /* ---------- ตารางผืน: รหัส มุมตะวันตกเฉียงเหนือ ชนิด (h ทางหลวงตรง n ทางหลวงช่วงแคบติดย่านรื่นรมย์ t ทางหลวงหัวเลี้ยว c เมือง) ชื่อ คอลัมน์กลางของถนนเหนือใต้ ---------- */
 const CX=[6591,7192,7793,8394,8995],YS=39399,YN=38798;
 const DN=['','ประตูเมือง','การเงิน','บันเทิง','ราชการ','การแพทย์','การศึกษา','ตลาดกลาง','สวนกลางเมือง','หมู่บ้าน','บ้านหรู'];/* ชื่อชุดเดียวกับผังของแชตผังเมือง (รอบ 382) */
 const ZT=[['mww1',11399,40000,'n'],['mww2',10798,40000,'h'],['mww3',10197,40000,'h'],['mww4',9596,40000,'h'],['mww5',8995,40000,'t']]
  .map((a,i)=>({id:a[0],X0:a[1],Y0:a[2],k:a[3],n:HW+' ช่วงที่ '+(i+1)+' โลกปัจจุบัน',sn:HW+' ช่วงที่ '+(i+1),cx:400}))
  .concat([[6,7,8,2,1],[10,9,5,4,3]].flatMap((r,j)=>r.map((d,i)=>({id:'mwc'+d,X0:CX[i],Y0:j?YN:YS,k:'c',d,col:i,row:j,n:'ย่าน'+DN[d]+' '+CITY,sn:'ย่าน'+DN[d],cx:i===4?400:300}))));
 const ZI={};ZT.forEach(o=>{ZI[o.id]=o});
 const at=(col,row)=>ZT.find(o=>o.k==='c'&&o.col===col&&o.row===row)||null;
 /* ขอบไหนของผืนมีถนนต่อไปผืนอื่น: W E ของถนนตะวันออกตะวันตก  N S ของถนนเหนือใต้ */
 const JN=o=>o.k==='c'?{W:o.col>0,E:o.col<4,N:o.row===0,S:o.row===1||o.id==='mwc1'}:o.k==='t'?{E:true,N:true}:{W:true,E:true};
 /* ---------- หน้าตัดถนน ---------- */
 const HC=298,CC=300,RW=14,MH=2,SW=5;/* แถวกลางของทางหลวง (ตรงกับถนนเลียบเมือง) แถวกลางของถนนในเมือง ผิวถนนต่อฝั่ง ครึ่งเกาะกลาง ทางเท้า */
 const RD1=W1.RD;/* หน้าตัดถนนเลียบเมืองของย่านรื่นรมย์ ใช้ที่ช่วงแคบ */
 const uE=(z,c,x)=>{if(x<2||x+9>598)return;for(let u=x;u<x+10;u++)if(z.g[(c-MH)*N+u]!==T.MEDIAN||z.g[(c+MH-1)*N+u]!==T.MEDIAN)return;DS.R(z,x,c-MH,x+9,c+MH-1,T.ROAD,'rE')},uN=(z,c,y)=>{if(y<2||y+9>598)return;for(let v=y;v<y+10;v++)if(z.g[v*N+c-MH]!==T.MEDIAN||z.g[v*N+c+MH-1]!==T.MEDIAN)return;DS.R(z,c-MH,y,c+MH-1,y+9,T.ROAD,'rN')};/* จุดกลับรถ เปิดเฉพาะช่วงที่เป็นเกาะกลางล้วน */
 const H=MH+RW,F=H+SW;/* ครึ่งความกว้างผิวถนนรวมเกาะกลาง 16 และรวมทางเท้า 21 */
 const zones=new Map();
 const mkZ=o=>{const z={id:o.id,n:o.n,X0:o.X0,Y0:o.Y0,NW:N,NH:N,fz:'m5side_main',bed:null,AR:[null],AK:{},PT:[],sum:0,walk:0,arr:o.k==='c'?[o.cx-19,CC-19]:o.k==='t'?[381,300]:[300,HC-19],DIR:null,QQ:null,out:1,dk:'lot',cap:1,big:1,o,g:null,a:null,kits:new Map(),ex:new Map(),up:0,SP:[]};
  {const c=o.cx,l=o.k==='c'?c+F-3:o.k==='t'?500:300,t=o.k==='c'?CC-F+2:HC-F+2;z.SP.push({z:o.id,n:o.k==='c'?'ป้ายแผนที่'+o.sn+' (กด Enter ฟัง)':'ป้ายบอกระยะทางของ'+o.sn+' (กด Enter ฟัง)',x:o.X0+l,y:o.Y0+t,mw:1,npc:'mwcsg',fk:1,obj:1})}
  Object.defineProperty(z,'G',{get:()=>{ens(z);return z.g},set:v=>{z.g=v},enumerable:true});Object.defineProperty(z,'A',{get:()=>{ens(z);return z.a},set:v=>{z.a=v},enumerable:true});return z};
 /* ถนนตะวันออกตะวันตก: c แถวกลาง x0 x1 ช่วงคอลัมน์ rn ชื่อถนน cut ช่วงคอลัมน์ที่เว้น (สี่แยก) */
 const ar=(z,k,o)=>{if(!z.AK[k])DS.area(z,k,o)};
 const roadN=(z,rn)=>{ar(z,'sN',{n:'ทางเท้าฝั่งเหนือของ'+rn,sf:'m5side_main'});ar(z,'sS',{n:'ทางเท้าฝั่งใต้ของ'+rn,sf:'m5side_main'});ar(z,'rE',{n:'กลาง'+rn+' ช่องไปทางตะวันออก',sf:'m5road_main',lane:1});ar(z,'rW',{n:'กลาง'+rn+' ช่องไปทางตะวันตก',sf:'m5road_main',lane:1});
  ar(z,'med',{bk:'median',bt:'ชนเกาะกลางถนน ข้ามถนนได้ที่ทางม้าลาย'});ar(z,'xw',{n:'บนทางม้าลาย',sf:'m5cross'})};
 const ew=(z,c,x0,x1)=>{if(x1<x0)return;DS.R(z,x0,c-MH-RW-SW,x1,c-MH-RW-1,T.SIDE,'sN');DS.R(z,x0,c-MH-RW,x1,c-MH-1,T.ROAD,'rE');DS.R(z,x0,c-MH,x1,c+MH-1,T.MEDIAN,'med');DS.R(z,x0,c+MH,x1,c+MH+RW-1,T.ROAD,'rW');DS.R(z,x0,c+MH+RW,x1,c+MH+RW+SW-1,T.SIDE,'sS')};
 const ns=(z,c,y0,y1)=>{if(y1<y0)return;DS.R(z,c-MH-RW-SW,y0,c-MH-RW-1,y1,T.SIDE,'tW');DS.R(z,c-MH-RW,y0,c-MH-1,y1,T.ROAD,'rN');DS.R(z,c-MH,y0,c+MH-1,y1,T.MEDIAN,'med');DS.R(z,c+MH,y0,c+MH+RW-1,y1,T.ROAD,'rS');DS.R(z,c+MH+RW,y0,c+MH+RW+SW-1,y1,T.SIDE,'tE')};
 const xwE=(z,c,x)=>DS.R(z,x,c-MH-RW,x+5,c+MH+RW-1,T.CROSS,'xw'),xwN=(z,c,y)=>DS.R(z,c-MH-RW,y,c+MH+RW-1,y+5,T.CROSS,'xw');
 const paint=z=>{const o=z.o,J=JN(o),e0=J.W?0:2,e1=J.E?600:598,n0=J.N?0:2,n1=J.S?600:598;
  ar(z,'lot',o.k==='c'?{bk:'fence_lot',bt:'ชนรั้วที่ดิน แปลงนี้ยังไม่เปิดให้เข้า'}:{bk:'fence_lot',bt:'ชนรั้วริมทางหลวง ข้างในเป็นทุ่งนา'});
  ar(z,'edge',{bk:'wall_edge',bt:'ชนกำแพงขอบ'+o.sn+' สุดเขตทางนี้'});ar(z,'barr',{bk:'barrier',bt:'ชนแผงกั้นถนน สุดเขตเมืองทางนี้'});
  DS.R(z,0,0,600,1,T.WALL,'edge');DS.R(z,0,599,600,600,T.WALL,'edge');DS.R(z,0,0,1,600,T.WALL,'edge');DS.R(z,599,0,600,600,T.WALL,'edge');
  if(o.k==='h'||o.k==='n'){roadN(z,HW);const x1=o.k==='n'?560:e1;ew(z,HC,e0,x1);
   if(o.k==='n'){/* ช่วงแคบ 40 ก้าวสุดท้าย หน้าตัดเท่าถนนเลียบเมืองของย่านรื่นรมย์ทุกแถว ทางเท้าหักมุมมาต่อกัน */
    DS.R(z,561,RD1.sn0,600,RD1.sn1,T.SIDE,'sN');DS.R(z,561,RD1.w0,600,RD1.w1,T.ROAD,'rE');DS.R(z,561,RD1.m0,600,RD1.m1,T.MEDIAN,'med');DS.R(z,561,RD1.e0,600,RD1.e1,T.ROAD,'rW');DS.R(z,561,RD1.ss0,600,RD1.ss1,T.SIDE,'sS');
    DS.R(z,561,HC-F,565,RD1.sn0-1,T.SIDE,'sN');DS.R(z,561,RD1.ss1+1,565,HC+F-1,T.SIDE,'sS')}
   [75,225,375,525].forEach(x=>xwE(z,HC,x));[145,445].forEach(x=>uE(z,HC,x))}
  else if(o.k==='t'){const c=o.cx;roadN(z,HW);ar(z,'tW',{n:'ทางเท้าฝั่งตะวันตกของ'+HW,sf:'m5side_main'});ar(z,'tE',{n:'ทางเท้าฝั่งตะวันออกของ'+HW,sf:'m5side_main'});ar(z,'rN',{n:'กลาง'+HW+' ช่องไปทางเหนือ',sf:'m5road_main',lane:1});ar(z,'rS',{n:'กลาง'+HW+' ช่องไปทางใต้',sf:'m5road_main',lane:1});ar(z,'jx',{n:'หัวเลี้ยวของ'+HW,sf:'m5road_main',lane:1});
   ew(z,HC,c+H,600);ns(z,c,0,HC-H-1);DS.R(z,c-H,HC-H,c+H-1,HC+H-1,T.ROAD,'jx');
   DS.R(z,c-F,HC-H,c-H-1,HC+F-1,T.SIDE,'tW');DS.R(z,c-F,HC+H,c+H-1,HC+F-1,T.SIDE,'sS');DS.R(z,c+H,HC-F,c+F-1,HC-H-1,T.SIDE,'sN');
   xwE(z,HC,500);xwN(z,c,120);uE(z,HC,445)}
  else{const c=o.cx,sn=o.sn;roadN(z,AV);ar(z,'tW',{n:'ทางเท้าฝั่งตะวันตกของ'+BV,sf:'m5side_main'});ar(z,'tE',{n:'ทางเท้าฝั่งตะวันออกของ'+BV,sf:'m5side_main'});ar(z,'rN',{n:'กลาง'+BV+' ช่องไปทางเหนือ',sf:'m5road_main',lane:1});ar(z,'rS',{n:'กลาง'+BV+' ช่องไปทางใต้',sf:'m5road_main',lane:1});ar(z,'jx',{n:'กลางสี่แยก'+sn,sf:'m5road_main',lane:1});
   ew(z,CC,e0,c-F-1);ew(z,CC,c+F,e1);ns(z,c,n0,CC-F-1);ns(z,c,CC+F,n1);
   DS.R(z,c-F,CC-H,c+F-1,CC+H-1,T.ROAD,'jx');DS.R(z,c-H,CC-F,c+H-1,CC+F-1,T.ROAD,'jx');
   DS.R(z,c-F,CC-F,c-H-1,CC-H-1,T.SIDE,'sN');DS.R(z,c+H,CC-F,c+F-1,CC-H-1,T.SIDE,'sN');DS.R(z,c-F,CC+H,c-H-1,CC+F-1,T.SIDE,'sS');DS.R(z,c+H,CC+H,c+F-1,CC+F-1,T.SIDE,'sS');
   xwE(z,CC,c-F-6);xwE(z,CC,c+F);xwN(z,c,CC-F-6);xwN(z,c,CC+F);[100,500].forEach(v=>{if(Math.abs(v-c)>60)xwE(z,CC,v);xwN(z,c,v)});
   if(!J.W)DS.R(z,0,CC-F,1,CC+F-1,T.BARR,'barr');if(!J.E)DS.R(z,599,CC-F,600,CC+F-1,T.BARR,'barr');if(!J.N)DS.R(z,c-F,0,c+F-1,1,T.BARR,'barr');if(!J.S)DS.R(z,c-F,599,c+F-1,600,T.BARR,'barr');
   [c-150,c+140].forEach(x=>uE(z,CC,x));[CC-150,CC+140].forEach(y=>uN(z,c,y))}};
 /* ปลุกผืน: ลงผังฐาน แล้วให้แชตผังเมืองลงถนนรองกับอาคารของผืนนี้ (MW.sys.cplan.of) ผืนหนึ่งลงครั้งเดียว */
 /* ปลุกผืนเป็นสองขั้น (กฎเหล็กข้อ 46 หน้าเกมห้ามค้าง): ขั้นฐาน = ผังฐาน ถนนรอง และร้านเดิมที่คัดลอก  ขั้นอาคาร = ลงชุดอาคารทีละก้อน
    ผืนที่อยู่ติดกับผืนที่ผู้เล่นยืนถูกเตรียมล่วงหน้าทีละนิดใน tick เดินข้ามรอยต่อจึงไม่สะดุด ใครถามผังก่อนเตรียมเสร็จ ทำส่วนที่เหลือให้จบทันที ผลเหมือนกันทุกทาง */
 const wakeA=z=>{const t0=performance.now();z.busy=1;z.pend=null;try{z.g=new Uint8Array(N*N);z.a=new Uint16Array(N*N);z.g.fill(T.LOT);z.AR.length=1;z.AK={};z.PT.length=0;z.SP.forEach(w=>z.PT.push(w));z.kits.clear();z.cv=null;z.DIR=null;z.QQ=null;z.bulk=1;K.no=K.no.filter(m=>m.indexOf(z.id+' ')!==0);const Q=[];
   try{paint(z);DS.seal(z)}catch(e){bad('ลงผัง '+z.id,e)}
   try{const P=MW.sys.cplan;if(P&&typeof P.of==='function'){const d=P.of(z.id)||{};if(Array.isArray(d.roads)&&d.roads.length)DS.rdSet(z.id,d.roads.map((r,i)=>({id:z.id+'r'+i,n:r.n,L:r.L===4?4:2,P:r.P.map(p=>[z.X0+p[0],z.Y0+p[1]])})));(d.kits||[]).forEach((q,i)=>Q.push([q[0],z.X0+q[1],z.Y0+q[2],q[3]|0,q[4],q[5]||z.id+'k'+i,0]))/* รหัสหลังมาจากผัง (ตำแหน่ง ไม่ใช่ลำดับ) บ้านที่ซื้อแล้วจึงไม่เลื่อนเมื่อผังเพิ่มอาคาร */}}catch(e){bad('ลงผังของแชตผังเมือง '+z.id,e)}
   z.ex.forEach((q,kid)=>Q.push([q[0],q[1],q[2],q[3],q[4],kid,1]));z.pend=Q;K.wake++}finally{z.busy=0}const d=performance.now()-t0;if(d>K.mA)K.mA=d};
 /* ลงชุดอาคารที่ค้าง ms = งบเวลาของก้อนนี้ (0 = ทำจนจบ) จบแล้วคิดผลรวมของผังครั้งเดียว */
 const slice=(z,ms)=>{const t0=performance.now();z.busy=1;try{while(z.pend&&z.pend.length){const q=z.pend.shift(),w=put(q[0],z.id,q[1],q[2],q[3],q[4],q[5]);if(typeof w==='string')K.no.push(z.id+' '+q[0]+(q[6]?' ที่ผู้บงการวาง ':' ')+w);if(ms&&performance.now()-t0>=ms)break}
   if(z.pend&&!z.pend.length){z.pend=null;z.bulk=0;z.sum=DS.sumNow(z);z.up=Date.now();ptPut()}}catch(e){bad('ลงชุดอาคาร '+z.id,e);z.pend=null;z.bulk=0;z.sum=DS.sumNow(z)}finally{z.busy=0}const d=performance.now()-t0;if(ms&&d>K.mS)K.mS=d;K.ms=Math.round(d)};
 const wake=z=>{if(!z.g)wakeA(z);if(z.pend)slice(z,0)};
 const ens=z=>{if((!z.g||z.pend)&&!z.busy)wake(z)};
 /* เตรียมผืนข้างเคียงของผืนที่ผู้เล่นยืน: tick ละหนึ่งขั้น ขั้นอาคารก้อนละไม่เกิน 8 มิลลิวินาที */
 const NB={},step=id=>{const z=zones.get(id);if(!z||z.busy)return 0;if(!z.g){wakeA(z);return 1}if(z.pend){slice(z,8);return 2}return 0},pre=zid=>{const L=NB[zid];if(!L)return 0;for(const id of L){const r=step(id);if(r)return r}return 0};
 const asleep=id=>{const z=zones.get(id);return !!z&&!z.g};
 const ready=id=>{const z=zones.get(id);return !!z&&!!z.g&&!z.pend};
 const load=id=>{const z=zones.get(id);if(!z)return false;ens(z);return true};
 /* ---------- ชุดอาคาร ---------- */
 const KITS=MW.kits instanceof Map?MW.kits:new Map();MW.kits=KITS;{const st=KITS.set.bind(KITS),dl=KITS.delete.bind(KITS);KITS.set=(k,d)=>{st(k,d);try{Object.defineProperty(KITS,k,{value:d,enumerable:true,configurable:true,writable:true})}catch(e){}return KITS};KITS.delete=k=>{try{delete KITS[k]}catch(e){}return dl(k)}}/* แชตอื่นถามได้ทั้ง MW.kits.get(รหัส) และ MW.kits[รหัส] */
 const TN={};Object.keys(T).forEach(k=>{if(typeof T[k]==='number'&&TN[T[k]]===undefined)TN[T[k]]=k});
 const kitBad=d=>{if(!d||typeof d.n!=='string'||!Array.isArray(d.M)||!d.M.length||!d.L)return 'ข้อมูลไม่ครบ';const w=d.M[0].length;if(!w||w>200||d.M.length>200||d.M.some(r=>typeof r!=='string'||r.length!==w))return 'ผังทุกแถวต้องยาวเท่ากัน ไม่เกิน 200';
  for(const r of d.M)for(const ch of r){if(ch==='.')continue;const q=d.L[ch];if(!Array.isArray(q)||T[q[0]]===undefined||typeof q[1]!=='string'||typeof q[2]!=='string')return 'ตัวอักษร '+ch+' ไม่มีความหมาย';if(!WK[T[q[0]]]&&(W1.BTOP||[]).indexOf(q[2])<0)return 'สิ่งที่ชนของ '+ch+' ไม่อยู่ในรายการเสียงชน'}
  for(const p of d.P||[]){if(!Array.isArray(p)||!Number.isInteger(p[0])||!Number.isInteger(p[1])||p[0]<0||p[1]<0||p[0]>=w||p[1]>=d.M.length||typeof p[2]!=='string')return 'จุดผิด';const q=d.L[d.M[p[1]][p[0]]];if(!q||!WK[T[q[0]]])return 'จุด '+p[2]+' ไม่อยู่บนช่องที่เดินได้'}return ''};
 MW.kit=(k,d)=>{try{if(d&&d.L)Object.keys(d.L).forEach(ch=>{const q=d.L[ch];if(Array.isArray(q)&&typeof q[0]==='number'&&TN[q[0]])q[0]=TN[q[0]]})}catch(x){}/* ชนิดช่องส่งมาเป็นเลขได้ แปลงเป็นชื่อครั้งเดียวตรงนี้ */const e=kitBad(d);if(e){bad('ชุดอาคาร '+k,new Error(e));return false}KITS.set(String(k),d);return true};
 const kitQ=()=>{const Q=MW.KITQ;if(Array.isArray(Q))while(Q.length){const q=Q.shift();MW.kit(q[0],q[1])}};
 const sz=(k,r)=>{const d=KITS.get(k);return d?(r&1?[d.M.length,d.M[0].length]:[d.M[0].length,d.M.length]):null};
 /* วางตรงนี้ได้ไหม ว่าง = ได้ ไม่ได้คืนเหตุ */
 const fit=(k,zid,x0,y0,r)=>{const z=zones.get(zid),d=KITS.get(k);if(!z||!d)return 'ไม่รู้จักชุดอาคารหรือผืน';const w=d.M[0].length,h=d.M.length;ens(z);
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){if(d.M[v][u]==='.')continue;const a=DS.brRot(r,w,h,u,v),l=x0-z.X0+a[0],t=y0-z.Y0+a[1];if(l<2||t<2||l>=N-2||t>=N-2)return 'ล้นขอบผืน';const i=t*N+l;if(z.g[i]!==T.LOT||z.a[i]!==z.AK.lot)return 'ทับของเดิมที่ '+(z.X0+l)+','+(z.Y0+t)}return ''};
 const put=(k,zid,x0,y0,r,n,kid)=>{try{kitQ();const z=zones.get(zid),d=KITS.get(k);r=r|0;const e=fit(k,zid,x0,y0,r);if(e)return e;kid=kid||zid+'u'+(++K.put);if(z.kits.has(kid))return 'มีอยู่แล้ว';n=String(n||d.n);
   const w=d.M[0].length,h=d.M.length,tx=s=>DS.dirR(r,String(s)).split('{n}').join(n),AX={},I=[],B={kid,k,z:zid,x:x0,y:y0,r,n,ar:[],ix:null,pt:[],wd:0};
   for(let v=0;v<h;v++)for(let u=0;u<w;u++){const ch=d.M[v][u];if(ch==='.')continue;const q=d.L[ch],g=T[q[0]],o=q[3]||{};if(!AX[ch]){AX[ch]=DS.arNew(z,Object.assign(WK[g]?{k:kid+'_'+ch,n:tx(q[1]),sf:q[2],bk:'',bt:''}:{k:kid+'_'+ch,n:'',sf:'',bk:q[2],bt:tx(q[1])},{lane:0,paid:0,kid,kit:k,ind:o.ind?1:0,lock:o.lock?1:0,nm:1}));B.ar.push(AX[ch])}
    const a=DS.brRot(r,w,h,u,v),i=(y0-z.Y0+a[1])*N+x0-z.X0+a[0];z.g[i]=g;z.a[i]=AX[ch];I.push(i);if(WK[g])B.wd++}
   B.ix=Int32Array.from(I);z.walk+=B.wd;
   (d.P||[]).forEach(p=>{const a=DS.brRot(r,w,h,p[0],p[1]),o=Object.assign({z:zid,n:tx(p[2]),x:x0+a[0],y:y0+a[1],mw:1,kid,kit:k},p[4]||{});if(p[3]){o.npc=p[3];o.fk=1;o.obj=1;o.vo='none'}B.pt.push(o);W.push(o)});
   {const f=DS.brRot(r,w,h,w>>1,h);B.fx=x0+f[0];B.fy=y0+f[1]}
   z.kits.set(kid,B);if(!z.bulk)z.sum=DS.sumNow(z);z.QQ=null;z.cv=null;return B}catch(e){bad('วางชุดอาคาร '+k,e);return 'วางไม่สำเร็จ'}};
 const del=(zid,kid)=>{const z=zones.get(zid);if(z&&z.g)ens(z);const B=z&&z.kits.get(kid);if(!B)return false;for(const i of B.ix){z.g[i]=T.LOT;z.a[i]=z.AK.lot}z.walk-=B.wd;B.ar.forEach(i=>{z.AR[i]=null});while(z.AR.length>1&&!z.AR[z.AR.length-1])z.AR.pop();B.pt.forEach(o=>{const i=W.indexOf(o);if(i>=0)W.splice(i,1)});z.kits.delete(kid);z.sum=DS.sumNow(z);z.QQ=null;z.cv=null;K.del++;return true};
 const houses=zid=>{const z=zones.get(zid);if(!z)return [];ens(z);return [...z.kits.values()].map(B=>({kid:B.kid,k:B.k,z:B.z,x:B.x,y:B.y,r:B.r,n:B.n,fx:B.fx,fy:B.fy}))};
 /* อาคารที่ผู้บงการวางเองด้วย F6 (เครื่องมือสร้างของชนิด k ไฟล์ src/game/maker-kit.js): จำไว้รายผืน ผืนที่หลับยังไม่ลงผัง ลงตอนผืนตื่น */
 const exPut=(kid,k,zid,x,y,r,n)=>{const z=zones.get(zid);if(!z)return 'ไม่รู้จักผืน';z.ex.set(kid,[String(k),x|0,y|0,r&3,String(n||'')]);if(!z.g)return true;ens(z);if(z.kits.has(kid))del(zid,kid);const w=put(String(k),zid,x|0,y|0,r&3,n,kid);return typeof w==='string'?w:true};
 const exDel=kid=>{let f=false;zones.forEach(z=>{if(z.ex.delete(kid)){f=true;if(z.g){ens(z);if(z.kits.has(kid))del(z.id,kid)}}});return f};
 const exBad=kid=>{for(const z of zones.values())if(z.ex.has(kid))return !z.g||z.pend||z.kits.has(kid)?'':'ลงผังไม่ได้';return 'หาย'};
 const exIds=()=>{const o=[];zones.forEach(z=>z.ex.forEach((q,kid)=>o.push(kid)));return o};
 const kitAt=(x,y)=>{const a=DS.arAt(x,y);if(!a||!a.kid)return null;const z=DS.zAt(x,y);return z&&z.kits?z.kits.get(a.kid)||null:null};
 /* ---------- ลงทะเบียนผืนกับเกม ---------- */
 ZT.forEach(o=>{const z=mkZ(o);zones.set(o.id,z);DS.CZS.push(z);DS.ZM[o.id]=z;DS.CARZ[o.id]=1;DS.LANDK[o.id]=['lot']});
 const zPut=()=>{let f=0;ZT.forEach(o=>{const r=[o.X0,o.Y0,o.X0+N-1,o.Y0+N-1],q=Z.find(a=>a.id===o.id);if(!q){Z.push({id:o.id,n:o.n,r,b:0,safe:1,min:0,mw:1});f++}else if(q.mw!==1||q.n!==o.n||!Array.isArray(q.r)||q.r.some((v,i)=>v!==r[i])){q.mw=1;q.safe=1;q.b=0;q.min=0;q.n=o.n;q.r=r;f++}});if(f)try{ZIX.ok=0}catch(e){}return f};
 const zOk=()=>ZT.every(o=>{const q=Z.find(a=>a.id===o.id);return !!q&&q.mw===1&&q.r[0]===o.X0&&q.r[1]===o.Y0&&q.r[2]===o.X0+N-1});
 const auPut=()=>{let f=0;try{const U=window.__AUDIO,F9=window.__FZ77=window.__FZ77||{};ZT.forEach(o=>{if(F9[o.id]!=='m5side_main'){F9[o.id]='m5side_main';f++}if(typeof MKZ!=='undefined'&&MKZ[o.id]!=='mw2'){MKZ[o.id]='mw2';f++}if(U&&U.ZBED&&U.ZBED.mw2&&U.ZBED[o.id]!==U.ZBED.mw2){U.ZBED[o.id]=U.ZBED.mw2;f++}if(U&&U.SCN&&!Array.isArray(U.SCN[o.id])){U.SCN[o.id]=[];f++}})}catch(e){bad('เสียงประจำผืน',e)}return f};
 const auOk=()=>{try{const U=window.__AUDIO,F9=window.__FZ77||{};return ZT.every(o=>F9[o.id]==='m5side_main'&&(!U||!U.ZBED||!U.ZBED.mw2||U.ZBED[o.id]===U.ZBED.mw2))}catch(e){return false}};
 const ptAll=()=>{const o=[];zones.forEach(z=>{if(z.g){z.PT.forEach(w=>o.push(w));z.kits.forEach(B=>B.pt.forEach(w=>o.push(w)))}else z.SP.forEach(w=>o.push(w))});return o};
 const ptPut=()=>{let f=0;ptAll().forEach(w=>{if(!W.includes(w)){W.push(w);f++}});return f};
 const ptOk=()=>ptAll().every(w=>W.includes(w));
 /* รอยต่อผืนดิน: ทางหลวงกับย่านรื่นรมย์ ทางหลวงต่อกัน หัวเลี้ยวกับประตูเมือง และถนนใหญ่ระหว่างย่านในเมือง */
 const LKS=[];{const E=(id,a,b,w,sw)=>LKS.push({id,op:1,sw,E:[a,b]}),zx=(o,h,v)=>h===2?{x:o.X0+600,y:o.Y0+v,h,w:0,z:o.id,n:o.sn}:h===6?{x:o.X0,y:o.Y0+v,h,w:0,z:o.id,n:o.sn}:h===0?{x:o.X0+v,y:o.Y0,h,w:0,z:o.id,n:o.sn}:{x:o.X0+v,y:o.Y0+600,h,w:0,z:o.id,n:o.sn};
  const J2=(id,a,ha,b,hb,v,w,sw)=>{const p=zx(a,ha,v),q=zx(b,hb,v);p.w=q.w=w;E(id,p,q,w,sw)};
  {const c=(RD1.e0+RD1.w1+1)>>1,w=c-RD1.w0;LKS.push({id:'lkw0',op:1,sw:4,E:[{x:W1.X0,y:W1.Y0+c,h:6,w,z:'mw1',n:'ย่านรื่นรมย์'},{x:ZI.mww1.X0+600,y:ZI.mww1.Y0+c,h:2,w,z:'mww1',n:ZI.mww1.sn}]})}
  for(let i=1;i<5;i++)J2('lkw'+i,ZI['mww'+i],6,ZI['mww'+(i+1)],2,HC,H,SW);
  J2('lkwc',ZI.mww5,0,ZI.mwc1,4,400,H,SW);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)J2('lkc'+j+i,at(i+1,j),6,at(i,j),2,CC,H,SW);
  for(let i=0;i<5;i++){const a=at(i,0),b=at(i,1);J2('lkn'+i,a,0,b,4,a.cx,H,SW)}}
 LKS.forEach(k=>{const a=k.E[0].z,b=k.E[1].z;(NB[a]=NB[a]||[]).push(b);(NB[b]=NB[b]||[]).push(a)});
 const lkPut=()=>{let f=0;LKS.forEach(k=>{if(!DS.LK0.includes(k)){DS.LK0.push(k);f++}});return f};
 const lkOk=()=>LKS.every(k=>DS.LK0.includes(k));
 /* ผืนห้ามทับเขตอื่นของเกม */
 const ovl=()=>{const o=[];ZT.forEach(a=>{Z.forEach(q=>{if(!q||q.id===a.id||!Array.isArray(q.r))return;if(!(q.r[2]<a.X0||q.r[0]>a.X0+N-1||q.r[3]<a.Y0||q.r[1]>a.Y0+N-1))o.push(a.id+' ทับ '+q.id)})});return o};
 /* ป้ายแผนที่ย่าน: บอกถนนและอาคารที่วางอยู่จริงในย่าน */
 const sign=w=>{try{const z=DS.here();if(!z||!z.cap)return;if(z.o.k!=='c'){const e=W1.X0-S.x,g=Math.max(0,S.x-(ZI.mww5.X0+400))+Math.max(0,S.y-ZI.mww5.Y0);return MW.read('ป้ายบอกระยะทางของ'+z.o.sn,[HW+'ยาวราว 2,900 ก้าว','ย่านรื่นรมย์อยู่ทางตะวันออก อีก '+Math.max(0,e)+' ก้าว','ย่านประตูเมืองอยู่ทางตะวันตก อีกราว '+g+' ก้าว','สุดทางหลวงเลี้ยวขึ้นเหนือเข้าเมือง','ถนนแปดช่องทาง ข้ามถนนที่ทางม้าลาย'],'capsign')}const P9=MW.sys.cplace;if(P9&&typeof P9.signM==='function')return P9.signM(w);const L=[z.o.sn+' กว้างยาว 601 ก้าว',AV+'ผ่านกลางย่านแนวตะวันออกตะวันตก',BV+'ผ่านกลางย่านแนวเหนือใต้','ข้ามถนนที่ทางม้าลาย'];const M={};z.kits.forEach(B=>{M[B.n]=(M[B.n]||0)+1});Object.keys(M).slice(0,40).forEach(n=>L.push(M[n]>1?n+' '+M[n]+' แห่ง':n));if(L.length===4)L.push('ย่านนี้ยังไม่มีอาคาร');MW.read('ป้ายแผนที่'+z.o.sn,L,'capsign')}catch(e){bad('ป้ายแผนที่ย่าน',e)}};
 const HND={mwcsg:sign},DO={mwcsg:'ฟังว่าย่านนี้มีอะไร'};
 const selfT=()=>{const o=[];try{ovl().forEach(m=>o.push('ผืนทับกัน '+m));if(!zOk())o.push('ผืนไม่อยู่ในตารางเขต');if(!lkOk())o.push('รอยต่อผืนดินไม่ครบ');
   if(W1.tileL(0,RD1.w0)!==T.ROAD||W1.tileL(0,RD1.sn0)!==T.SIDE)o.push('ฝั่งตะวันตกของย่านรื่นรมย์ยังมีของกั้นถนน');
   const len=(W1.X0-(ZI.mww5.X0+400))+(HC-0);if(len<2850||len>2950)o.push('ทางหลวงยาว '+len+' ก้าว ไม่ใช่ราว 2,900');
   if(ZT.filter(q=>q.k==='c').length!==10)o.push('เมืองไม่ครบสิบย่าน');K.no.slice(0,5).forEach(m=>o.push('ชุดอาคารวางไม่ได้ '+m))}catch(e){o.push('ตัวตรวจพัง '+e.message)}return o};
 /* ผืนที่ตื่นแล้ว ทุกรอยต่อที่เปิด สองฝั่งต้องเป็นพื้นชนิดเดียวกันทุกแถว (ถนนไม่ขาด ไม่มีกำแพงกั้น กฎเหล็กข้อ 52) */
 const seam=()=>{const o=[];LKS.forEach(k=>{const a=k.E[0],b=k.E[1],za=a.z==='mw1'?null:zones.get(a.z),zb=zones.get(b.z);if((za&&!za.g)||!zb||!zb.g)return;const m=a.w+k.sw,V=a.h===0||a.h===4,tl=(z,x,y)=>z?z.g[(y-z.Y0)*N+x-z.X0]:W1.tileL(x-W1.X0,y-W1.Y0);
   for(let v=-m;v<m;v++){const ta=V?tl(za,a.x+v,a.y):tl(za,a.x,a.y+v),tb=V?tl(zb,b.x+v,b.y):tl(zb,b.x,b.y+v);if(ta!==tb||!WK[ta]&&ta!==T.MEDIAN){o.push(k.id+' แถว '+v);break}}});return o};
 /* ---------- รอบ 385 คู่มือเมืองหลวงสำหรับผู้เล่น (ผู้บงการสั่ง 1 ม.ค. 2570 23:19 "เขียนคู่มือของใหม่ทุกอย่าง ... ให้ผู้เล่นได้รู้ว่าใช้ยังไง เมืองนั้นต้องทำอะไรบ้าง ... เขียนให้ละเอียด") ----------
    ทุกบรรทัดเขียนจากโค้ดจริงของระบบนั้น แก้ระบบไหนต้องแก้บรรทัดของระบบนั้นที่นี่ด้วย ห้ามมีเรื่องของผู้พัฒนา ข่าว F5 รหัส r385 เปิดคู่มือนี้ และทุกเรื่องอยู่ในคู่มือเกมด้วย (window.__GDX) */
 const H385='รอบ 385: เมืองหลวงเปิดแล้ว มีคู่มือเมืองหลวงให้อ่าน';
 const NB385=['เมืองหลวงอยู่ทางตะวันตกของย่านรื่นรมย์ ไปตาม'+HW+'ราว 2,900 ก้าว','มี 10 ย่าน ถนน 8 ช่องทาง ไฟแดงมีเสียง รถเมล์ และแท็กซี่','ธนาคาร โรงพยาบาล และสำนักงานราชการ ใช้บัตรคิว','ซื้อบ้านได้ 7 ระดับ ทำตามขั้นตอน 6 ขั้น จนได้กุญแจ','งานเดิมทำได้ในเมืองหลวง และเปิดธุรกิจของตัวเองได้','คู่มือละเอียดของข่าวนี้มี 6 เรื่อง อ่านได้ในคู่มือเกมด้วย'];
 const TT385='คู่มือเมืองหลวง',GT385=['เมืองหลวง ทางไปและย่านทั้งสิบ','เมืองหลวง ถนน ไฟแดง และการเดินทาง','เมืองหลวง บัตรคิวและธนาคาร','เมืองหลวง ซื้อบ้าน 6 ขั้น','เมืองหลวง สำนักงานราชการและโรงพยาบาล','เมืองหลวง ที่เที่ยว ร้านค้า งาน และคนในเมือง'];
 const GD385A=['เมืองหลวงอยู่ทางตะวันตกของย่านรื่นรมย์ ออกจากย่านรื่นรมย์ไปทางตะวันตกจะเข้า'+HW,HW+'ยาวราว 2,900 ก้าว มี 5 ช่วง สุดทางเลี้ยวขึ้นเหนือเข้าย่านประตูเมือง','ขับรถไปเร็วที่สุด เดินไปก็ได้ ไม่มีจุดกด Enter เข้าเมือง เดินหรือขับต่อเนื่องได้เลย','ทุกช่วงของทางหลวงมีป้ายบอกระยะทาง กด Enter ฟังว่าเหลืออีกกี่ก้าว','เมืองมี 10 ย่าน เรียงสองแถว ทุกย่านกว้างยาว 601 ก้าว','แถวใต้ จากตะวันออกไปตะวันตก คือ ประตูเมือง การเงิน สวนกลางเมือง ตลาดกลาง และการศึกษา','แถวเหนือ จากตะวันออกไปตะวันตก คือ บันเทิง ราชการ การแพทย์ หมู่บ้าน และบ้านหรู',AV+'ผ่านกลางย่านแนวตะวันออกตะวันตก '+BV+'ผ่านกลางย่านแนวเหนือใต้','ทุกย่านมีป้ายแผนที่ย่าน กด Enter เลือกที่หมายในย่าน แล้วเกมพาเดินไป','อาคารใหญ่มีผังในอาคาร กด Enter เลือกจุดในอาคาร แล้วเกมพาเดินไป','ร้านและอาคารเปิดปิดตามเวลาของเมือง หนึ่งชั่วโมงจริงเท่ากับหนึ่งวันของเมือง'];
 const GD385B=['ถนนใหญ่มี 8 ช่องทาง ฝั่งละ 4 ช่อง รถหนาแน่น ข้ามถนนที่ทางม้าลาย','ทางข้ามมีเสาสัญญาณเสียง ไฟคนแดงดังต่ำช้าๆ ห้ามข้าม ไฟคนเขียวดังสูงถี่ ข้ามได้','ไฟคนเขียวเหลือ 5 วินาที เสียงจะถี่ขึ้น ให้รีบข้ามให้พ้น','มายืนที่ปากทางข้าม เกมบอกสีไฟและเวลาที่ต้องรอ เขียวเมื่อไรบอกทันที','ตั้งเป้าหมายแล้วเดินอัตโนมัติ ตัวคุณรอไฟเองแล้วข้ามเอง','กด T ฟังรถและทางข้ามรอบตัว','ขับรถหรือมอเตอร์ไซค์ เกมบอกไฟแดงข้างหน้ากี่ก้าว เขียวแล้วบอก ขับอัตโนมัติหยุดหลังเส้นเอง','รถเมล์ ยืนที่ป้าย กด Enter รอรถ เกมบอกว่ารถอยู่ไกลแค่ไหนและไปทางไหน','รถจอดและประตูเปิดแล้ว กด Enter ขึ้นรถ ตัวคุณเดินไปที่ประตูเอง','บนรถ ลูกศรขึ้นลงเดินหาเบาะ ซ้ายหรือขวานั่งเบาะฝั่งนั้น Enter นั่งเบาะว่างใกล้สุด','ไม่กดอะไร ตัวคุณเดินไปนั่งเบาะว่างเอง นั่งแล้วรถค่อยๆ ออก','เกมบอกป้ายหน้าทุกป้าย กด Enter ขอลง ถึงป้ายตัวคุณเดินมาลงที่ประตู นั่งข้ามย่านได้','รถเมล์คิดตามระยะที่นั่ง เริ่ม 8 บาท เกิน 1,000 ก้าวเพิ่ม 2 บาททุก 500 ก้าว ไม่เกิน 25 บาท จ่ายตอนลง','แท็กซี่ กด Enter ที่จุดจอด เลือกย่านและที่หมาย แล้วรอรถมาจอด เริ่มต้น 35 บาท','แท็กซี่วิ่งตามถนนจริง ติดไฟแดงได้ ถึงแล้วค่อยจ่าย เดินออกก่อนรถมาไม่เสียเงิน','บนแท็กซี่ กด Enter ฟังว่าเหลืออีกกี่ก้าว กด Esc สองครั้งลงกลางทาง จ่ายตามระยะ','สะพานลอย กด Enter ตัวคุณเดินขึ้นบันได ข้าม แล้วลง ลูกศรขึ้นลงเดินเองได้ ไม่ต้องรอไฟ'];
 const GD385C=['ธนาคาร โรงพยาบาล และสำนักงานราชการ ใช้บัตรคิวทุกแห่ง','เข้าอาคารแล้วไปที่ตู้กดคิว กด Enter เลือกเรื่องที่จะทำ จะได้หมายเลขคิว','นั่งรอได้ ถึงคิวแล้วเกมประกาศหมายเลขและช่อง ไปที่ช่องบริการนั้นแล้วกด Enter','ที่ตู้กดคิวมีรายการ ดูแถวตอนนี้ ฟังว่าแต่ละช่องเรียกถึงหมายเลขไหน มีคิวแล้วเลือกทิ้งคิวนี้ได้','กด Enter ผิดช่อง เกมบอกว่าคิวของคุณอยู่ช่องไหน','ธนาคารอยู่ย่านการเงิน มี 3 สาขา ใช้สมุดบัญชีกับลายนิ้วมือ ไม่มีบัตรกดเงิน','ช่อง 1 ถึง 3 ฝาก ถอน และโอน ช่อง 4 ถึง 5 เปิดบัญชีและฝากประจำ ช่อง 6 ถึง 7 สินเชื่อ','เปิดบัญชีต้องฝากอย่างน้อย 500 บาท','ฝากประจำมี 3 เดือน 6 เดือน และ 12 เดือน ขั้นต่ำ 1,000 บาท','ถอนฝากประจำก่อนกำหนด ได้เงินต้นคืน ไม่ได้ดอกเบี้ย','ตู้ฝากถอนสแกนนิ้ว ไม่ต้องกดคิว ครั้งละไม่เกิน 20,000 บาท','โอนเงินให้ผู้เล่นอื่นได้ เท่าที่คุณทำงานหาได้ใน 30 วัน','กู้บ้านต้องขึ้นทะเบียนราษฎรที่สำนักงานเขตก่อน กู้ธุรกิจต้องจดทะเบียนธุรกิจก่อน'];
 const GD385D=['บ้านมี 7 ระดับ ทาวน์เฮาส์ บ้านแฝด บ้านเดี่ยว บ้านเดี่ยวหลังใหญ่ บ้านหรู พูลวิลล่า และคฤหาสน์','ระดับ 1 ถึง 4 อยู่ย่านหมู่บ้าน ระดับ 5 ถึง 7 อยู่ย่านบ้านหรู ทั้งสองย่านมีสำนักงานขายบ้าน','ขั้นหนึ่ง เดินเข้าไปดูบ้านที่ยังว่างได้เลย','ขั้นสอง กด Enter หน้าประตู จ่ายเงินจองร้อยละ 1 บ้านเก็บไว้ให้ 3 วัน','ขั้นสาม ทำสัญญา จ่ายรวมให้ครบร้อยละ 10 มีเวลาอีก 14 วัน','ขั้นสี่ จ่ายที่เหลือเป็นเงินสด หรือกู้ธนาคาร หรือวางครบร้อยละ 20 แล้วผ่อนกับโครงการวันละงวด','ขั้นห้า ตรวจรับบ้าน กด Enter หน้าประตู เลือกตรวจรับบ้าน แล้วเดินให้ถึงห้องน้ำ ห้องครัว และห้องนอน','ขั้นหก โอนบ้าน ไปสำนักงานที่ดินในย่านราชการ กดคิวเรื่องโอนกรรมสิทธิ์และจำนอง','ถึงคิวแล้วเลือกบ้านของคุณ แล้วเลือกโอนบ้าน รับกุญแจ','ก่อนโอน เดินดูในบ้านได้ แต่ใช้ของในบ้านยังไม่ได้ โอนแล้วใช้ได้ทุกอย่าง','ผ่อนกับโครงการ โอนบ้านได้เลยหลังตรวจรับ ไม่ต้องรอผ่อนหมด','ค้างค่างวดเกิน 7 วัน เข้าบ้านไม่ได้จนกว่าจะจ่าย','ยกเลิกก่อนโอน ได้เงินคืน ยกเว้นเงินจอง','เป็นเจ้าของแล้ว นอน ใช้ครัว ห้องน้ำ และตู้เก็บของได้ แต่งบ้านได้ไม่เสียเงิน และตั้งชื่อบ้านได้','เจ้าของประกาศขายบ้านหรือให้เช่ารายวันได้ ที่เมนูบ้าน'];
 const GD385E=['ย่านราชการมีสำนักงานเขต สำนักงานที่ดิน สำนักงานขนส่ง และไปรษณีย์ ทุกแห่งต้องกดคิว','สำนักงานเขต ช่อง 1 และ 2 ขึ้นทะเบียนราษฎร ไม่เสียค่าธรรมเนียม ใช้ยื่นกู้บ้าน','สำนักงานเขต ช่อง 3 และ 4 จดทะเบียนธุรกิจ','สำนักงานที่ดิน ช่อง 1 ถึง 3 โอนบ้านและจำนอง และฟังราคาประเมินบ้านได้','สำนักงานขนส่ง ช่อง 1 ถึง 3 ทำใบขับขี่ใหม่ ทดสอบเบรกด้วยการฟังเสียงแล้วกด แล้วสอบข้อเขียน','ข้อเขียนมี 10 ข้อ ต้องถูก 9 ข้อ มีให้ฝึกทำข้อสอบก่อน','ใบขับขี่ชั่วคราวอายุ 2 ปี ต่อเป็น 5 ปีได้ที่ช่อง 4','ไปรษณีย์ ช่อง 1 และ 2 ส่งจดหมายถึงเพื่อน ช่อง 3 ส่งเงินด้วยธนาณัติ ช่อง 4 รับจดหมายและเงิน','โรงพยาบาลอยู่ย่านการแพทย์ กดคิวตรวจรักษา รอเรียกไปช่อง 1 หรือ 2 ให้พยาบาลวัดไข้','พยาบาลต่อคิวห้องตรวจให้เอง หมอตรวจและสั่งยา จ่ายเงินแล้วรับยา','ตากฝนนาน หิวมากนาน ขาดน้ำนาน หรืออดนอนนาน ทำให้ป่วยได้','ป่วยแล้วเพลียเร็วขึ้นเล็กน้อย ไม่ตาย ไม่เสียของ หายเองได้ กินยาจากโรงพยาบาลหายเร็วกว่ามาก','ช่อง 7 ของโรงพยาบาล ตรวจสุขภาพและฉีดวัคซีนไข้หวัดใหญ่'];
 const GD385F=['โรงหนัง ซื้อตั๋วแล้วกด Enter ที่ที่นั่ง หนังเริ่มทันที มีเสียงบรรยายทุกฉาก','เกมฟังเสียง โบว์ลิง ชู้ตบาส ปาลูกโป่ง และเตะจุดโทษ เสียงวิ่งซ้ายขวา กด Enter ตอนเสียงอยู่ตรงกลาง','บริการ ตัดผม นวด ว่ายน้ำ นอนโรงแรม และทำบุญ จ่ายครั้งเดียวตอนเริ่ม','ระหว่างใช้บริการ ขยับตัวออกก่อนจบถือว่าเลิกเอง ไม่คืนเงิน เกมบอกก่อนเริ่ม','ร้านทอง ซื้อทองและขายคืนได้ ราคาขายคืนถูกกว่าราคาซื้อ','หอสมุด พิพิธภัณฑ์ และจุดตอบคำถามห้าข้อ กด Enter ที่จุดนั้น','อู่ซ่อมรถ กด Enter ที่เคาน์เตอร์ให้ช่างเช็กรถของคุณ โชว์รูมรถฟังข้อมูลรถได้','คนในเมืองมีเสียงพูดของตัวเอง พิมพ์แชตแผนที่ใกล้เขาในระยะ 6 ก้าว เขาหยุดแล้วตอบตามเรื่องจริง','เอ่ยชื่อเล่นของเขาในแชตแผนที่ เขาได้ยินไกลถึง 20 ก้าว','ถามพนักงานร้านว่าของราคาเท่าไร จะได้ราคาจริงของร้าน','งานเดิมทุกอย่างทำได้ในเมืองหลวง กด G ดูงาน งานขับรถมีที่หมายข้ามเมืองด้วย','เปิดธุรกิจของตัวเองได้ อ่านคู่มือเรื่อง ธุรกิจของผู้เล่นและงานทุกเมือง'];
 const GL385=()=>[GD385A,GD385B,GD385C,GD385D,GD385E,GD385F].map((L,i)=>[GT385[i],L]);
 const gSub385=i=>{try{const q=GL385()[i];if(!q)return;menu(q[0],q[1].map(t=>({t})).concat([{t:'กลับ'+TT385,back:1}]),{mw:'capguide',ent:x=>{if(!x)return;if(x.back)return gOpen385();MW.tell(x.t,1)}})}catch(e){bad('คู่มือเมืองหลวงรายเรื่อง',e)}};
 const gOpen385=()=>{try{menu(TT385,GL385().map((q,i)=>({t:q[0],i})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'capguide',ent:x=>{if(!x)return;if(x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}gSub385(x.i)}})}catch(e){bad('คู่มือเมืองหลวง',e)}};
 const nPut385=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r385'&&n.h===H385))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-01',c:[C_SYS],gd:'r385',h:H385,b:NB385.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 385',e);return 0}};
 const gdOk385=()=>{try{const G=window.__GDX;if(!Array.isArray(G))return true;return GL385().every(q=>{const e=G.find(x=>x&&x[0]===q[0]);return !!e&&Array.isArray(e[1])&&e[1].length===q[1].length})}catch(e){return true}};
 const gPut385=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r385!==gOpen385){G0.r385=gOpen385;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G))GL385().forEach(q=>{const e=G.find(x=>x&&x[0]===q[0]);if(!e){G.push([q[0],q[1].slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==q[1].length){e[1]=q[1].slice();f++}})}catch(e){}return f};
 const newsOk385=()=>{try{return NEWS.filter(n=>n&&n.gd==='r385').length===1}catch(e){return true}};
 const ALLT=()=>[H385,TT385,...NB385,...GT385,...GD385A,...GD385B,...GD385C,...GD385D,...GD385E,...GD385F];
 MW.reg('capital',{K,ZT,ZI,zones,KITS,LKS,HC,CC,H,F,asleep,ready,load,pre,step,NB,put,del,fit,sz,houses,kitAt,exPut,exDel,exBad,exIds,kitBad,seam,selfT,ovl,sign,H385,NB385,TT385,GT385,GL385,gOpen385,gSub385,nPut385,gPut385,newsOk385,gdOk385,ALLT,
  init:()=>{zPut();lkPut();auPut();MW.npcPut(HND,DO);ptPut();kitQ();gPut385()},start:()=>{auPut();kitQ();nPut385();gPut385();setTimeout(()=>{nPut385();gPut385()},3000)},
  tick:now=>{try{if(MW.inMw&&pre(MW.zid))K.pre++}catch(e){bad('เตรียมผืนข้างเคียง',e)}if(now-(K.t||0)<2000)return;K.t=now;kitQ();if(!auOk())auPut()},
  dgh:is=>{selfT().concat(seam()).forEach(m=>is.push('เมืองหลวง: '+m))}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'capital'},o||{}));
 R9('cp_zone','ผืนของทางหลวงและเมืองหลวงอยู่ในตารางเขตครบ 15 ผืน',zOk,()=>{zPut()});
 R9('cp_link','รอยต่อผืนดินของทางหลวงและเมืองหลวงอยู่ครบ ถนนต่อกันจริงไม่มีจุดกด Enter (กฎเหล็กข้อ 52)',lkOk,()=>{lkPut()});
 R9('cp_au','ผืนของเมืองหลวงมีเสียงบรรยากาศและพื้นตั้งต้น',auOk,()=>{auPut()},{g:2000});
 R9('cp_pt','จุดที่กด Enter ได้ของเมืองหลวงอยู่ครบ',ptOk,()=>{ptPut()});
 R9('cp_npc','ป้ายแผนที่ย่านของเมืองหลวงกด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R9('cp_guide','ข่าวและคู่มือเมืองหลวงอยู่ครบ (รอบ 385)',()=>!MW.started||Date.now()-MW.started<8000||(newsOk385()&&!!window.__GOPEN&&window.__GOPEN.r385===gOpen385&&gdOk385()),()=>{nPut385();gPut385()},{g:4000});
 R9('cp_grid','ผังของผืนที่ตื่นแล้วไม่เปลี่ยนเอง',()=>{for(const z of zones.values())if(z.g&&!z.pend&&!z.busy&&DS.sumNow(z)!==z.sum)return false;return true},()=>{zones.forEach(z=>{if(z.g&&!z.pend&&!z.busy&&DS.sumNow(z)!==z.sum){z.g=null;z.a=null;z.pend=null}})},{g:30000});
 R9('cp_seam','ถนนที่รอยต่อผืนดินตรงกันทุกแถว ไม่มีกำแพงหรือแผงกั้น',()=>seam().length===0,null,{g:10000});
 R9('cp_plan','ผังเมืองหลวง: ไม่ทับเขตอื่น ทางหลวงยาวราว 2,900 ก้าว ครบสิบย่าน ฝั่งตะวันตกของย่านรื่นรมย์เปิดแล้ว',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R380 capital',e);try{bugLog('รอบ 380','แกนเมืองหลวงตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('capital','ตั้งไฟล์',e)}catch(x){}}
