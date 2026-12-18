/* ===== รอบ 238 ไฟล์ src/modern/systems/districtSystem.js ตัวสร้างเมือง (ผู้บงการสั่ง 18 ธ.ค. 2569 14:13 ย่านใหม่ มีบ้าน สถานีรถไฟ รถไฟฟ้าวิ่งผ่าน 14:16 เพิ่มหลายเมืองและกันบั๊ก 14:36 เริ่มทำเลย)
   หน้าที่: สร้างเขตของโลกปัจจุบันนอกเหนือจากย่านรื่นรมย์ (mw1) จากตารางผัง ตัวสร้างตัวเดียวใช้กับทุกเขต เพิ่มเขตเท่ากับเพิ่มตาราง ไม่แตะกริดและตรรกะของ mw1
   เขตของรอบนี้ 2 เขต
     mw2  ย่านแสงตะวัน กว้างยาว 601 ช่อง อยู่ติดขอบตะวันออกของย่านรื่นรมย์ (ช่องตาข่าย 3,2 ของผังเมือง research/R26) ถนนเลียบเมืองวิ่งต่อมาจากย่านรื่นรมย์ ถนนแสงตะวัน ซอยแสงตะวัน 1 ถึง 4 บ้าน 112 หลัง ตึกแถว 118 ห้อง ลานหน้าสถานี และสวนหย่อม
     mwr1 รถไฟฟ้าสายสีคราม ชั้นสถานีและทางเดินลอยฟ้า ยาว 722 ช่อง กว้าง 33 ช่อง (พื้นที่ในอาคาร ไม่ใช่แผนที่ภายนอก) สถานีรื่นรมย์ ทางเดินลอยฟ้า 500 ก้าว และสถานีแสงตะวัน ศูนย์กลางสองสถานีห่างกัน 601 ก้าว เท่าระยะจริงระหว่างสองย่าน
   ทุกช่องมีชนิดพื้น (กริด G ใช้รหัสชนิดเดียวกับ mw1) และรหัสพื้นที่ (กริด A) พื้นที่หนึ่งบอก 4 อย่าง: ที่อยู่ (ปุ่ม R) พื้นใต้เท้า (เสียงเดิน) สิ่งที่ชน (เสียงชน) และประโยคชน
   เสียงเดินและเสียงชนใช้ชุดเสียงเดิมของ mw1 ที่ผู้บงการเลือกไว้ จับคู่ตามวัสดุของจริง (คอนกรีตกับคอนกรีต กระเบื้องกับกระเบื้อง ราวเหล็กกับราวเหล็ก) พื้นของเขตใหม่มีชื่อพื้นของตัวเอง (ตาราง SFX) ลูปบรรยากาศประจำเขตเป็นไฟล์ใหม่ของเขตเอง (ชุด mwrsun mwrsta ใน audioSystem.js)
   การต่อกับระบบแผนที่: ฟังก์ชันต้นฉบับ blk next surf where ของ worldSystem.js ส่งต่อมาที่ไฟล์นี้เมื่อพิกัดอยู่นอกกริดของ mw1 (แก้ที่ฟังก์ชันต้นฉบับจุดละหนึ่งประโยค ไม่ห่อทับ)
   ระบบที่ผูกตำแหน่งกับ mw1 (จราจร งาน อาชีพ วิน แอปไรเดอร์ หมวดรถในเมนูแผนที่) ใช้ MW.in1 (อยู่ในย่านรื่นรมย์) แทน MW.inMw จึงทำงานเหมือนผู้เล่นอยู่นอกย่าน ซึ่งเป็นทางที่ทดสอบมาแล้ว
   รอบนี้ย่านแสงตะวันเดินเท้าอย่างเดียว ยังไม่มีรถ ร้าน และงาน (แผน docs/reports/round238-plan.md ข้อ 5.2) ไปกลับย่านรื่นรมย์ได้ 2 ทาง: นั่งรถไฟฟ้า หรือเดินทางเดินลอยฟ้า (ไม่เสียเงิน จึงไม่มีทางตันเมื่อเงินหมด)
   ไม่มีช่องเซฟใหม่ในไฟล์นี้ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const W1=MW.sys.world;if(!W1||!W1.T||!W1.WK||!W1.BK)throw new Error('ไม่มีระบบแผนที่');
 const T=W1.T,WK=W1.WK,Z1=W1.ZID,CITY='กรุงเทพมหานคร โลกปัจจุบัน';
 const D={err:0,bfs:0,ms:0,nx:0,fail:0,kick:0,mv:0,sumT:0,sumOk:1,hit:0};
 const bad=(w,e)=>{D.err++;MW.er('dist',w,e)};
 /* พื้นของเขตใหม่: ชื่อพื้น -> [ชุดเสียงเท้าของ mw1 ที่ผู้บงการเลือกไว้ จับคู่ตามวัสดุ, ชื่อที่ปุ่ม R อ่านหลังคำว่า ยืนบน]
    พื้นที่วัสดุและชื่อตรงกับของ mw1 อยู่แล้ว (ถนนเลียบเมือง ทางเท้าริมถนนเลียบเมือง ทางม้าลาย สนามหญ้าในสวน ทางเดินในสวน) ใช้ชื่อพื้นของ mw1 ตรงๆ พื้นอื่นต้องมีชื่อของตัวเอง เพราะชื่อพื้นของ mw1 บอกสถานที่ของ mw1 (ในหมู่บ้าน หน้าคอนโด) บั๊ก B238-02 */
 const SFX={m6road_soi:['m5con4','ถนนคอนกรีตในซอย'],m6side_soi:['m5con1','ทางเท้าคอนกรีต'],m6plaza_sta:['m5con6','ลานคอนกรีตหน้าสถานีรถไฟฟ้า'],m6sta_hall:['m5til3','พื้นกระเบื้องชั้นจำหน่ายเหรียญโดยสาร'],m6sta_plat:['m5til2','พื้นกระเบื้องชานชาลา'],m6sta_stair:['m5til3','บันไดพื้นกระเบื้องในสถานี'],m6sky:['m5con2','พื้นคอนกรีตทางเดินลอยฟ้า']};
 const SF1=['m5road_main','m5side_main','m5cross','m5grass','m5path'];
 /* ---------- ตัวสร้างเขต ---------- */
 const ZS=[],ZM={};
 const zone=(id,n,X0,Y0,NW,NH,fz,bed,dt,dk,out)=>{const z={id,n,X0,Y0,NW,NH,fz,bed,G:new Uint8Array(NW*NH),A:new Uint8Array(NW*NH),AR:[null],AK:{},PT:[],sum:0,walk:0,arr:null,DIR:null,QQ:null,out:out?1:0};/* out = แผนที่ภายนอก (ต้องกว้างยาวไม่ต่ำกว่า 500 ช่อง) ชั้นสถานีและทางเดินลอยฟ้าเป็นสิ่งปลูกสร้าง ไม่นับ */z.G.fill(dt);ZS.push(z);ZM[id]=z;z.dk=dk;return z};
 /* พื้นที่: n ที่อยู่ sf พื้นใต้เท้า (ชื่อพื้นของ mw1) bk สิ่งที่ชน (รายการ BTOP ของ mw1) bt ประโยคชน lane ช่องทางรถของถนนใหญ่ (เดินอัตโนมัติเลี่ยง) paid ด้านในประตูกั้นของสถานี */
 const area=(z,k,o)=>{if(z.AK[k])throw new Error('พื้นที่ซ้ำ '+z.id+' '+k);const i=z.AR.length;if(i>250)throw new Error('พื้นที่เกิน 250 '+z.id);z.AR.push(Object.assign({k,i,n:'',sf:'',bk:'',bt:'',lane:0,paid:0},o));z.AK[k]=i;return i};
 const R=(z,x0,y0,x1,y1,t,k)=>{const a=z.AK[k];if(!a)throw new Error('ไม่รู้จักพื้นที่ '+z.id+' '+k);if(x0>x1||y0>y1||x0<0||y0<0||x1>=z.NW||y1>=z.NH)throw new Error('กรอบนอกเขต '+z.id+' '+k+' '+[x0,y0,x1,y1]);for(let y=y0;y<=y1;y++){const b=y*z.NW;for(let x=x0;x<=x1;x++){z.G[b+x]=t;z.A[b+x]=a}}};
 const fnv=a=>{let h=2166136261>>>0;for(let i=0;i<a.length;i+=3){h^=a[i];h=Math.imul(h,16777619)>>>0}return h};
 const seal=z=>{const da=z.AK[z.dk];for(let i=0;i<z.A.length;i++)if(!z.A[i])z.A[i]=da;z.sum=(fnv(z.G)^Math.imul(fnv(z.A),31))>>>0;let n=0;for(let i=0;i<z.G.length;i++)if(WK[z.G[i]])n++;z.walk=n};
 const pt=(z,n,l,t,ty,ex)=>{const w=Object.assign({z:z.id,n,x:z.X0+l,y:z.Y0+t,mw:1},ex||{});if(ty){w.npc=ty;w.fk=1;w.obj=1}z.PT.push(w);return w};
 /* ---------- เขต mw2 ย่านแสงตะวัน ---------- */
 const SUN='แสงตะวัน',RUEN='รื่นรมย์';
 const RD={sn0:286,sn1:289,w0:290,w1:296,m0:297,m1:298,e0:299,e1:305,ss0:306,ss1:309};/* หน้าตัดถนนเลียบเมือง เท่ากับของ mw1 ทุกแถว ถนนจึงต่อเป็นเส้นเดียวกัน */
 const XW=[[147,152,'ฝั่งตะวันตก'],[297,302,'กลาง'],[447,452,'ฝั่งตะวันออก']];
 const SOI=[[1,200,'W'],[2,150,'E'],[3,100,'W'],[4,50,'E']];/* เลขซอย แถวบนสุดของซอย ฝั่งของถนนแสงตะวัน: เดินขึ้นเหนือจากถนนเลียบเมือง เลขคี่อยู่ซ้ายมือ (ตะวันตก) เลขคู่อยู่ขวามือ (ตะวันออก) แบบเลขซอยของไทย */
 const SW=[12,291],SE=[308,587],HW=20,HD=30;/* ช่วงคอลัมน์ของซอยฝั่งตะวันตกและตะวันออก บ้านกว้าง 20 ลึก 30 ช่อง ฝั่งละ 14 หลัง */
 const PLN=[270,262,330,285],PLS=[270,310,330,327],PK=[200,328,400,440],SHY=[274,285],BLY=[270,273];
 const Z2=zone('mw2','ย่าน'+SUN+' '+CITY,12601,40000,601,601,'m6side_soi',['r_mwrsun_1',.3,0],T.LOT,'lot',1);
 const shopN=(l,side)=>{const u=side==='W'?269-l:l-331;if(u<0||u>255)return 0;const o=u%44;return o<40?Math.floor(u/44)*10+Math.floor(o/4)+1:-1};/* ห้องที่ของตึกแถว นับจากลานหน้าสถานีออกไป แถวละ 10 ห้อง เว้นตรอก 4 ช่อง / -1 = ตรงตรอก 0 = นอกแนวตึกแถว */
 const houseN=(s,l,north)=>{const w=s[2]==='W',i=Math.floor((w?SW[1]-l:l-SE[0])/HW);if(i<0||i>13)return 0;const left=w?!north:north;return 2*i+(left?1:2)};/* บ้านเลขที่ในซอย: เดินเข้าซอยจากถนนแสงตะวัน เลขคี่อยู่ซ้ายมือ เลขคู่อยู่ขวามือ */
 {const z=Z2,st='ถนน'+SUN,mr='ถนนเลียบเมือง';
  area(z,'lot',{bk:'fence_lot',bt:'ชนรั้วที่ดิน แปลงนี้ยังไม่เปิดให้เข้า'});
  area(z,'edge',{bk:'wall_edge',bt:'ชนกำแพงขอบย่าน'+SUN+' สุดเขตย่านทางนี้'});
  area(z,'barr',{bk:'barrier',bt:'ชนแผงกั้นถนน '+mr+'ช่วงต่อจากนี้ปิดไม่ให้คนเดิน'});
  area(z,'mrN',{n:'ทางเท้าฝั่งเหนือของ'+mr,sf:'m5side_main'});area(z,'mrS',{n:'ทางเท้าฝั่งใต้ของ'+mr,sf:'m5side_main'});
  area(z,'mrE',{n:'กลาง'+mr+' ช่องทางขาไปทางตะวันออก ช่วงนี้ยังไม่เปิดให้รถวิ่ง',sf:'m5road_main',lane:1});area(z,'mrW',{n:'กลาง'+mr+' ช่องทางขาไปทางตะวันตก ช่วงนี้ยังไม่เปิดให้รถวิ่ง',sf:'m5road_main',lane:1});
  area(z,'med',{bk:'median',bt:'ชนเกาะกลางถนน ข้าม'+mr+'ได้ที่ทางม้าลาย'});
  area(z,'xw',{n:'บนทางม้าลาย',sf:'m5cross'});
  area(z,'plN',{n:'ลานหน้าสถานีรถไฟฟ้า'+SUN+' ฝั่งเหนือของ'+mr,sf:'m6plaza_sta'});area(z,'plS',{n:'ลานหน้าสถานีรถไฟฟ้า'+SUN+' ฝั่งใต้ของ'+mr,sf:'m6plaza_sta'});
  area(z,'snW',{n:st+' ทางเท้าฝั่งตะวันตก',sf:'m6side_soi'});area(z,'snR',{n:'กลาง'+st,sf:'m6road_soi'});area(z,'snE',{n:st+' ทางเท้าฝั่งตะวันออก',sf:'m6side_soi'});
  SOI.forEach(s=>{const q='ซอย'+SUN+' '+s[0];area(z,'sN'+s[0],{n:'ทางเท้า'+q+' ฝั่งเหนือ',sf:'m6side_soi'});area(z,'sR'+s[0],{n:'ถนนใน'+q,sf:'m6road_soi'});area(z,'sS'+s[0],{n:'ทางเท้า'+q+' ฝั่งใต้',sf:'m6side_soi'})});
  area(z,'hl',{bk:'fence_house',bt:'ชนรั้วบ้าน บ้านหลังนี้ยังไม่มีผู้อยู่อาศัย ประตูรั้วปิดล็อก'});area(z,'hg',{bk:'gate_house',bt:'ชนประตูรั้วบ้าน ปิดล็อกอยู่ บ้านหลังนี้ยังไม่มีผู้อยู่อาศัย'});
  area(z,'shp',{bk:'store_wall',bt:'ชนผนังตึกแถว ห้องนี้ปิดอยู่ ยังไม่มีผู้เช่า'});
  area(z,'bkl',{n:'ตรอกหลังตึกแถว ริม'+mr+'ฝั่งเหนือ',sf:'m6side_soi'});area(z,'gap',{n:'ตรอกระหว่างตึกแถว เชื่อมทางเท้า'+mr+'กับตรอกหลังตึกแถว',sf:'m6side_soi'});
  area(z,'pkf',{bk:'fence_park',bt:'ชนรั้วสวนหย่อม'+SUN+' ทางเข้าอยู่ด้านเหนือ ติดลานหน้าสถานีฝั่งใต้'});area(z,'pkg',{n:'สวนหย่อม'+SUN+' บนสนามหญ้า',sf:'m5grass'});area(z,'pkp',{n:'สวนหย่อม'+SUN+' บนทางเดินในสวน',sf:'m5path'});area(z,'pkt',{bk:'tree',bt:'ชนต้นไม้ในสวนหย่อม'+SUN});
  area(z,'vac',{bk:'fence_lot',bt:'ชนรั้วที่ดินรอการพัฒนา ริม'+mr+'ฝั่งใต้'});
  /* ถนนเลียบเมือง */
  R(z,2,RD.sn0,598,RD.sn1,T.SIDE,'mrN');R(z,2,RD.w0,598,RD.w1,T.ROAD,'mrE');R(z,2,RD.m0,598,RD.m1,T.MEDIAN,'med');R(z,2,RD.e0,598,RD.e1,T.ROAD,'mrW');R(z,2,RD.ss0,598,RD.ss1,T.SIDE,'mrS');
  XW.forEach(c=>R(z,c[0],RD.w0,c[1],RD.e1,T.CROSS,'xw'));
  /* ลานหน้าสถานี ถนนแสงตะวัน ซอย และบ้าน */
  R(z,PLN[0],PLN[1],PLN[2],PLN[3],T.PLAZA,'plN');R(z,PLS[0],PLS[1],PLS[2],PLS[3],T.PLAZA,'plS');
  R(z,292,30,295,261,T.SIDE,'snW');R(z,296,30,303,261,T.ROAD,'snR');R(z,304,30,307,261,T.SIDE,'snE');
  SOI.forEach(s=>{const c=s[2]==='W'?SW:SE,y=s[1],k=s[0];
   R(z,c[0],y-HD,c[1],y-1,T.LOT,'hl');R(z,c[0],y+10,c[1],y+9+HD,T.LOT,'hl');R(z,c[0],y-1,c[1],y-1,T.FENCE,'hl');R(z,c[0],y+10,c[1],y+10,T.FENCE,'hl');
   for(let i=0;i<14;i++){const x=c[0]+i*HW;R(z,x+8,y-1,x+11,y-1,T.GATE,'hg');R(z,x+8,y+10,x+11,y+10,T.GATE,'hg')}
   R(z,c[0],y,c[1],y+1,T.SIDE,'sN'+k);R(z,c[0],y+2,c[1],y+7,T.ROAD,'sR'+k);R(z,c[0],y+8,c[1],y+9,T.SIDE,'sS'+k)});
  /* ตึกแถวริมถนนเลียบเมืองฝั่งเหนือ และตรอก */
  R(z,12,BLY[0],269,BLY[1],T.SIDE,'bkl');R(z,331,BLY[0],588,BLY[1],T.SIDE,'bkl');
  for(let l=14;l<=269;l++){const n=shopN(l,'W');R(z,l,SHY[0],l,SHY[1],n>0?T.BLDG:T.SIDE,n>0?'shp':'gap')}
  for(let l=331;l<=586;l++){const n=shopN(l,'E');R(z,l,SHY[0],l,SHY[1],n>0?T.BLDG:T.SIDE,n>0?'shp':'gap')}
  /* ฝั่งใต้: ที่ดินรอการพัฒนา และสวนหย่อม */
  R(z,2,310,269,312,T.FENCE,'vac');R(z,331,310,598,312,T.FENCE,'vac');R(z,2,313,269,598,T.LOT,'vac');R(z,331,313,598,598,T.LOT,'vac');R(z,270,441,330,598,T.LOT,'vac');
  R(z,PK[0],PK[1],PK[2],PK[3],T.FENCE,'pkf');R(z,PK[0]+1,PK[1]+1,PK[2]-1,PK[3]-1,T.GRASS,'pkg');
  R(z,298,PK[1],301,PK[3]-2,T.PATH,'pkp');R(z,210,340,390,342,T.PATH,'pkp');R(z,210,426,390,428,T.PATH,'pkp');R(z,210,340,212,428,T.PATH,'pkp');R(z,388,340,390,428,T.PATH,'pkp');
  [[230,360],[260,400],[340,360],[370,400],[250,335],[350,335],[230,434],[370,434],[280,385],[320,385]].forEach(p=>R(z,p[0],p[1],p[0],p[1],T.TREE,'pkt'));
  /* ขอบย่าน */
  R(z,0,0,600,1,T.WALL,'edge');R(z,0,599,600,600,T.WALL,'edge');R(z,0,0,1,600,T.WALL,'edge');R(z,599,0,600,600,T.WALL,'edge');R(z,0,RD.sn0,1,RD.ss1,T.BARR,'barr');R(z,599,RD.sn0,600,RD.ss1,T.BARR,'barr');
  seal(z);z.arr=[300,281];
  pt(z,'ลานหน้าสถานีรถไฟฟ้า'+SUN+' ฝั่งเหนือ',300,276);pt(z,'ลานหน้าสถานีรถไฟฟ้า'+SUN+' ฝั่งใต้',300,320);
  SOI.forEach(s=>pt(z,'ปากซอย'+SUN+' '+s[0],s[2]==='W'?293:306,s[1]+4));
  pt(z,'สุด'+st+' ทางเหนือ',300,31);pt(z,'ทางเข้าสวนหย่อม'+SUN,300,329);pt(z,'กลางสวนหย่อม'+SUN,300,385);
  XW.forEach(c=>pt(z,'ทางม้าลาย'+c[2]+' ฝั่งเหนือของ'+mr,c[0]+2,RD.sn1));
  pt(z,'ปลายตรอกหลังตึกแถว ฝั่งตะวันตก',13,272);pt(z,'ปลายตรอกหลังตึกแถว ฝั่งตะวันออก',587,272)}
 /* ---------- เขต mwr1 รถไฟฟ้าสายสีคราม ชั้นสถานีและทางเดินลอยฟ้า ---------- */
 const LINE='รถไฟฟ้าสายสีคราม';
 /* สถานี: k รหัส n ชื่อ bx คอลัมน์แรกของตัวสถานี u ฝั่งของโถงนอกประตูกั้น (E ตะวันออก W ตะวันตก ฝั่งที่ต่อกับทางเดินลอยฟ้า) zs เขตระดับถนน e1 e2 จุดบันไดบนทางเท้า (ทางออก 1 ฝั่งเหนือ ทางออก 2 ฝั่งใต้) a1 a2 ช่องที่ยืนเมื่อลงมาถึง */
 const STN=[{k:'A',n:RUEN,bx:10,u:'E',zs:Z1,zn:'ย่าน'+RUEN,e1:[270,287],a1:[270,288],e2:[330,308],a2:[330,307]},{k:'B',n:SUN,bx:611,u:'W',zs:'mw2',zn:'ย่าน'+SUN,e1:[300,283],a1:[300,281],e2:[300,312],a2:[300,314]}];
 const SKY=[111,610],TK1=3,TK2=29,TLEN=87;/* ทางเดินลอยฟ้า (คอลัมน์) แถวของรางที่ 1 (ขาไปตะวันออก) และรางที่ 2 (ขาไปตะวันตก) ความยาวขบวน 4 ตู้ 86.6 เมตร ปัดเป็น 87 ช่อง */
 const ZR=zone('mwr1',LINE+' ชั้นสถานีและทางเดินลอยฟ้า '+CITY,14000,40280,722,33,'m6sta_hall',['r_mwrsta_1',.25,0],T.WALL,'ew',0);
 const stnAt=l=>STN.find(s=>l>=s.bx&&l<=s.bx+100)||null;
 const geo=s=>{const b=s.bx,E=s.u==='E';return{pf:[b+2,b+98],un:E?[b+86,b+98]:[b+2,b+14],gc:E?b+85:b+15,pd:E?[b+2,b+84]:[b+16,b+98],dr:E?[b+99,b+100]:[b,b+1],st:[[b+20,b+23],[b+76,b+79]],
   gu:[E?b+87:b+13,16],gp:[E?b+83:b+17,16],mf:E?[b+91,b+92]:[b+8,b+9],mp:[E?b+91:b+8,14],x1:[E?b+96:b+4,13],x2:[E?b+96:b+4,19],up1:[E?b+96:b+4,14],up2:[E?b+96:b+4,18],
   bd:[b+25,b+50,b+75],brd:s.k==='A'?1:2,arv:s.k==='A'?2:1,stop:[b+7,b+7+TLEN-1]}};/* brd ชานชาลาที่ขึ้นรถ arv ชานชาลาที่ขบวนปลายทางมาจอด stop ช่วงคอลัมน์ที่ขบวนจอด */
 STN.forEach(s=>{s.g=geo(s)});
 {const z=ZR;
  area(z,'ew',{bk:'wall_vil',bt:'ชนผนังสถานีรถไฟฟ้า'});
  area(z,'tk',{bk:'lift_door',bt:'ชนประตูกั้นชานชาลา'});
  area(z,'sky',{n:'ทางเดินลอยฟ้าใต้ราง'+LINE+' ระหว่างสถานี'+RUEN+'กับสถานี'+SUN,sf:'m6sky'});
  area(z,'skr',{bk:'balcony_rail',bt:'ชนราวกันตกของทางเดินลอยฟ้า ทางเดินทอดยาวไปทางตะวันออกและตะวันตก'});
  STN.forEach(s=>{const g=s.g,q='สถานี'+s.n,k=s.k,oth=STN.find(o=>o!==s).n,hall='ชั้นจำหน่ายเหรียญโดยสาร '+q;
   area(z,k+'1',{n:'ชานชาลา 1 '+q+(g.brd===1?' ขบวนไปสถานี'+oth+'จอดที่นี่':' ขบวนจากสถานี'+oth+'มาสุดทางที่นี่'),sf:'m6sta_plat',paid:1});
   area(z,k+'2',{n:'ชานชาลา 2 '+q+(g.brd===2?' ขบวนไปสถานี'+oth+'จอดที่นี่':' ขบวนจากสถานี'+oth+'มาสุดทางที่นี่'),sf:'m6sta_plat',paid:1});
   area(z,k+'d1',{bk:'lift_door',bt:'ชนประตูกั้นชานชาลา 1 '+q+' ประตูเปิดเมื่อรถไฟฟ้าจอดสนิทเท่านั้น'});area(z,k+'d2',{bk:'lift_door',bt:'ชนประตูกั้นชานชาลา 2 '+q+' ประตูเปิดเมื่อรถไฟฟ้าจอดสนิทเท่านั้น'});
   area(z,k+'s1',{n:'บันไดระหว่าง'+hall+'กับชานชาลา 1',sf:'m6sta_stair',paid:1});area(z,k+'s2',{n:'บันไดระหว่าง'+hall+'กับชานชาลา 2',sf:'m6sta_stair',paid:1});
   area(z,k+'p',{n:hall+' ด้านในประตูกั้น ชำระค่าโดยสารแล้ว บันไดขึ้นชานชาลา 1 อยู่ทางเหนือ ชานชาลา 2 อยู่ทางใต้',sf:'m6sta_hall',paid:1});
   area(z,k+'u',{n:hall+' โถงด้านนอกประตูกั้น มีตู้จำหน่ายเหรียญโดยสาร บันไดลงถนน และทางเดินลอยฟ้า',sf:'m6sta_hall'});
   area(z,k+'g',{bk:'balcony_rail',bt:'ชนประตูกั้นแขนหมุนของ'+q+' กด Tab หาช่องประตูกั้น แล้วกด Enter เพื่อผ่าน'});
   area(z,k+'m',{bk:'mailbox',bt:'ชนตู้จำหน่ายเหรียญโดยสารของ'+q+' ยืนหน้าตู้แล้วกด Enter เพื่อซื้อ'});
   area(z,k+'w',{bk:'wall_vil',bt:'ชนผนัง'+q});
   R(z,s.bx,0,s.bx+100,32,T.WALL,k+'w');R(z,g.pf[0],5,g.pf[1],5,T.DOOR,k+'d1');R(z,g.pf[0],27,g.pf[1],27,T.DOOR,k+'d2');
   R(z,g.pf[0],6,g.pf[1],9,T.FLOOR,k+'1');R(z,g.pf[0],23,g.pf[1],26,T.FLOOR,k+'2');
   g.st.forEach(c=>{R(z,c[0],10,c[1],12,T.FLOOR,k+'s1');R(z,c[0],20,c[1],22,T.FLOOR,k+'s2')});
   R(z,g.pd[0],13,g.pd[1],19,T.FLOOR,k+'p');R(z,g.un[0],13,g.un[1],19,T.FLOOR,k+'u');R(z,g.gc,13,g.gc,19,T.FENCE,k+'g');
   R(z,g.mf[0],13,g.mf[1],13,T.FIXT,k+'m');R(z,g.dr[0],14,g.dr[1],17,T.FLOOR,k+'u')});
  R(z,0,TK1-1,721,TK1+1,T.POOLW,'tk');R(z,0,TK2-1,721,TK2+1,T.POOLW,'tk');/* ราง: เดินไม่ได้ ไม่ติดกับช่องที่เดินได้ (มีประตูกั้นชานชาลาคั่น) */
  R(z,SKY[0],13,SKY[1],18,T.FENCE,'skr');R(z,SKY[0],14,SKY[1],17,T.PLAZA,'sky');
  seal(z);z.arr=[STN[0].g.up1[0],STN[0].g.up1[1]];z.seeds=STN.map(s=>s.g.gp);/* ตัวตรวจการไปถึง: ด้านในประตูกั้นเข้าได้ทางประตูกั้น (กด Enter) จึงเริ่มค้นจากหลังประตูกั้นของทุกสถานีด้วย */
  STN.forEach(s=>{const g=s.g,q='สถานี'+s.n,oth=STN.find(o=>o!==s).n;
   pt(z,'บันไดลงทางออก 1 '+q+' ไปทางเท้าฝั่งเหนือของถนนเลียบเมือง '+s.zn+' (กด Enter ลงบันได)',g.x1[0],g.x1[1],'mwrdn',{rk:s.k,ex:1});
   pt(z,'บันไดลงทางออก 2 '+q+' ไปทางเท้าฝั่งใต้ของถนนเลียบเมือง '+s.zn+' (กด Enter ลงบันได)',g.x2[0],g.x2[1],'mwrdn',{rk:s.k,ex:2});
   pt(z,'ตู้จำหน่ายเหรียญโดยสาร '+q+' (กด Enter ซื้อ)',g.mp[0],g.mp[1],'mwrtm',{rk:s.k});
   pt(z,'ประตูกั้นขาเข้า '+q+' (กด Enter แตะเหรียญโดยสารเข้าไปชานชาลา)',g.gu[0],g.gu[1],'mwrgi',{rk:s.k});
   pt(z,'ประตูกั้นขาออก '+q+' (กด Enter หยอดเหรียญโดยสารคืนแล้วออก)',g.gp[0],g.gp[1],'mwrgo',{rk:s.k});
   g.bd.forEach((c,i)=>pt(z,'ประตูขึ้นรถไฟฟ้า ชานชาลา '+g.brd+' '+q+' ขบวนไปสถานี'+oth+' ประตูที่ '+(i+1)+' (กด Enter ขึ้นรถ)',c,g.brd===1?6:26,'mwrbd',{rk:s.k,dn:i+1}));
   pt(z,'ชานชาลา '+g.arv+' '+q+' ขบวนจากสถานี'+oth+'มาสุดทางที่นี่',s.bx+50,g.arv===1?8:24);
   pt(z,'ปลายทางเดินลอยฟ้า ฝั่ง'+q,s.u==='E'?SKY[0]+1:SKY[1]-1,15);
   /* รอบ 240: จุดบันไดในสถานี ปุ่ม Tab เจอเฉพาะของในชั้นที่ยืนอยู่ จึงต้องมีจุดบันไดให้หาทางขึ้นชานชาลาและทางลงได้ (จุดบอกทาง กด Enter ไม่ได้ เดินขึ้นลงเอง) ชื่อไม่เอ่ยถึงสถานีอื่น */
   g.st.forEach((c,i)=>{const sd=i?'ตะวันออก':'ตะวันตก';[1,2].forEach(p=>{const tt=p===g.brd?'ชานชาลาขึ้นรถ':'ชานชาลาที่ขบวนมาสุดทาง';
     pt(z,'บันไดขึ้นชานชาลา '+p+' '+q+' '+tt+' บันไดฝั่ง'+sd,c[0]+1,p===1?13:19);
     pt(z,'บันไดลงชั้นจำหน่ายเหรียญโดยสาร '+q+' จากชานชาลา '+p+' บันไดฝั่ง'+sd+' ลงไปหาประตูกั้นขาออก',c[0]+1,p===1?9:23)})})})}
 /* จุดบันไดบนทางเท้าของย่าน (อยู่ในเขตระดับถนน) */
 const SPT=[];STN.forEach(s=>{const zz=ZM[s.zs],h={id:s.zs,X0:zz?zz.X0:W1.X0,Y0:zz?zz.Y0:W1.Y0,PT:zz?zz.PT:SPT};[[s.e1,1,'เหนือ'],[s.e2,2,'ใต้']].forEach(a=>{s['w'+a[1]]=pt(h,'บันไดขึ้นสถานีรถไฟฟ้า'+s.n+' ทางออก '+a[1]+' ทางเท้าฝั่ง'+a[2]+'ของถนนเลียบเมือง (กด Enter ขึ้นบันได)',a[0][0],a[0][1],'mwrup',{rk:s.k,ex:a[1]})})});/* ของย่านรื่นรมย์เก็บใน SPT (กริดของ mw1 ไม่ถูกแตะ จุดวางบนทางเท้าเดิม) ของย่านใหม่เก็บในรายการจุดของเขตนั้น */
 pt(Z2,'ป้ายแผนที่ย่าน'+SUN+' (กด Enter ฟัง)',286,280,'mwdsign');
 const ALLPT=()=>SPT.concat(...ZS.map(z=>z.PT));
 /* ---------- อ่านกริด ---------- */
 const zAt=(x,y)=>{for(const z of ZS){const l=x-z.X0,t=y-z.Y0;if(l>=0&&t>=0&&l<z.NW&&t<z.NH)return z}return null};
 const here=()=>zAt(S.x,S.y);
 const arAt=(x,y)=>{const z=zAt(x,y);if(!z)return null;return z.AR[z.A[(y-z.Y0)*z.NW+(x-z.X0)]]||null};
 const walkAt=(x,y)=>{const z=zAt(x,y);return !!z&&!!WK[z.G[(y-z.Y0)*z.NW+(x-z.X0)]]};
 const paidAt=(x,y)=>{const a=arAt(x,y);return !!a&&a.paid===1};
 /* ---------- การชน (ฟังก์ชันต้นฉบับ blk ของระบบแผนที่ส่งต่อมาเมื่อช่องข้างหน้าอยู่นอกกริดของ mw1) ---------- */
 const hit=(z,i,nx,ny,s)=>{const a=z.AR[z.A[i]]||z.AR[z.AK[z.dk]];const B=W1.BK;B.t=a.bk||'';B.x=nx;B.y=ny;B.at=Date.now();D.hit++;return s||a.bt||'ชนสิ่งกีดขวาง'};
 const blk=(nx,ny,fx,fy)=>{try{const z=zAt(nx,ny);if(!z)return '';const NW=z.NW,l=nx-z.X0,t=ny-z.Y0,i=t*NW+l,fl=fx-z.X0,ft=fy-z.Y0,fin=fl>=0&&ft>=0&&fl<NW&&ft<z.NH;
   if(fin&&!WK[z.G[ft*NW+fl]])return '';/* ยืนอยู่ในสิ่งกีดขวาง (พิกัดผิด) ออกได้เสมอ กันติดถาวร */
   if(!WK[z.G[i]])return hit(z,i,nx,ny);
   if(fin&&l!==fl&&t!==ft){const a=ft*NW+l,b=t*NW+fl;if(!WK[z.G[a]]||!WK[z.G[b]])return hit(z,!WK[z.G[a]]?a:b,nx,ny,'ทางแคบ เดินเฉียงผ่านมุมไม่ได้ เดินตรงก่อน')}
   return ''}catch(e){bad('ตรวจการชน',e);return ''}};
 /* ---------- ตัวหาเส้นทาง (ค้นกว้างในเขตเดียว กฎเดินเฉียงเดียวกับการชน เลี่ยงช่องทางรถของถนนใหญ่ก่อน แบบเดียวกับ mw1) ---------- */
 const bfs=(z,si,isT,av,ex)=>{const t0=Date.now(),NW=z.NW,NH=z.NH,G=z.G;if(!z.DIR)z.DIR=new Uint8Array(NW*NH);if(!z.QQ)z.QQ=new Int32Array(z.walk+16);const DIR=z.DIR,QQ=z.QQ,LN=av?z.AR.map(a=>a?a.lane:0):null;DIR.fill(0);let h=0,tl=0;QQ[tl++]=si;DIR[si]=9;if(ex)for(const e of ex){if(!DIR[e]&&WK[G[e]]){DIR[e]=9;QQ[tl++]=e}}let hitC=-1;
  while(h<tl){const c=QQ[h++];if(isT(c)){hitC=c;break}const cx=c%NW,cy=(c-cx)/NW;
   for(let d=0;d<8;d++){const nx=cx+DX[d],ny=cy+DY[d];if(nx<0||ny<0||nx>=NW||ny>=NH)continue;const ni=ny*NW+nx;if(DIR[ni]||!WK[G[ni]]||(LN&&LN[z.A[ni]]))continue;
    if(DX[d]&&DY[d]&&(!WK[G[cy*NW+nx]]||!WK[G[ny*NW+cx]]))continue;DIR[ni]=d+1;if(tl<QQ.length)QQ[tl++]=ni}}
  D.bfs++;D.ms=Date.now()-t0;return{hit:hitC,seen:tl}};
 const back=(z,si,e)=>{const P=[],NW=z.NW;let c=e,g=0;while(c!==si&&g++<z.NW*z.NH){const d=z.DIR[c]-1;if(d<0||d>7)return null;P.push(d);c=c-(DY[d]*NW+DX[d])}P.reverse();return P};
 const path=(z,sl,st,gl,gt)=>{const NW=z.NW,si=st*NW+sl,gi=gt*NW+gl,gw=WK[z.G[gi]],ln=i=>{const a=z.AR[z.A[i]];return !!a&&a.lane===1},isT=c=>gw?c===gi:(Math.max(Math.abs(c%NW-gl),Math.abs(Math.floor(c/NW)-gt))<=1&&c!==si);
  const av=!ln(si)&&!(gw&&ln(gi));let r=av?bfs(z,si,isT,1):null;if(!r||r.hit<0)r=bfs(z,si,isT,0);return r.hit<0?null:back(z,si,r.hit)};
 const next=g=>{try{if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y))return null;const z=here();if(!z||zAt(g.x,g.y)!==z)return null;/* ที่หมายอยู่คนละเขต: เดินอัตโนมัติข้ามเขตไม่ได้ ต้องขึ้นลงบันไดเอง */
   const gl=g.x-z.X0,gt=g.y-z.Y0,sl=S.x-z.X0,st=S.y-z.Y0,gk=z.id+':'+gl+','+gt,pk=sl+','+st;
   if(Array.isArray(g.mwP)&&g.mwG===gk&&g.mwK===pk&&g.mwP.length){const d=g.mwP[0];if(!blk(S.x+DX[d],S.y+DY[d],S.x,S.y)){g.mwP.shift();g.mwK=(sl+DX[d])+','+(st+DY[d]);return[DX[d],DY[d]]}}
   const P=path(z,sl,st,gl,gt);g.mwG=gk;if(!P){g.mwP=null;D.fail++;return null}g.mwP=P;if(!P.length)return null;const d=P.shift();g.mwK=(sl+DX[d])+','+(st+DY[d]);D.nx++;return[DX[d],DY[d]]}catch(e){bad('หาเส้นทาง',e);return null}};
 /* ---------- พื้นใต้เท้า และที่อยู่ ---------- */
 /* อยู่ห่างจุดบันไดขึ้นสถานีบนทางเท้าไม่เกิน m ก้าว (ระบบเสียงใช้ถอดรหัสเสียงของสถานีไว้ก่อนขึ้นไปถึง) */
 const nearUp=m=>{try{const z=MW.zone(S.x,S.y);if(!z)return false;return PTL.some(w=>w.npc==='mwrup'&&w.z===z.id&&Math.abs(w.x-S.x)<=m&&Math.abs(w.y-S.y)<=m)}catch(e){return false}};
 const riding=()=>{try{const TR=MW.sys.train;return !!(TR&&TR.on&&TR.on())}catch(e){return false}};
 /* ---------- รอบ 240 (ผู้บงการสั่ง 18 ธ.ค. 2569 18:46 ปุ่ม Tab ห้ามเจอของสถานีอื่นและทางลงของสถานีอื่น ต้องคิดว่าตัวเองเป็นคน): คนเห็นและเดินไปหาได้เฉพาะของที่อยู่ชั้นเดียวกันและส่วนเดียวกันของสถานีที่ยืนอยู่
    ส่วนของชั้นสถานี (จากรหัสพื้นที่ของช่อง): u โถงด้านนอกประตูกั้น p ด้านในประตูกั้น s1 s2 บันไดไปชานชาลา 1 และ 2 เลข 1 และ 2 คือชานชาลา sky ทางเดินลอยฟ้า ตาราง SEE บอกว่ายืนส่วนไหนเห็นจุดของส่วนไหน
      โถงด้านนอกกับทางเดินลอยฟ้าอยู่ชั้นเดียวกันและต่อกันทางช่องประตู จึงเห็นกัน บันไดเห็นทั้งชั้นล่างและชานชาลาที่บันไดนั้นไปถึง ชานชาลาสองฝั่งมีรางคั่น ไม่เห็นกัน
    ปุ่ม Tab (tab จริง): เจอเฉพาะจุดในส่วนที่เห็นจากส่วนที่ยืน และเป็นสถานีเดียวกัน / เมนูแผนที่ M: เจอทุกจุดของสถานีที่ยืนอยู่ กับปลายทางเดินลอยฟ้าทั้งสองฝั่ง (ทางเดียวที่เดินไปอีกสถานีได้) ไม่เจอของอีกสถานี ยืนบนทางเดินลอยฟ้าเจอปลายทางเดินทั้งสองฝั่งกับของในโถงด้านนอกของสถานีที่ใกล้กว่า
    นั่งอยู่ในตู้รถไฟฟ้า: ไม่เจออะไร (อยู่ในรถ เดินไปไหนไม่ได้) เขตอื่นของตัวสร้างเมืองยังไม่มีการแบ่งส่วน ตอบว่าเจอเหมือนเดิม ระบบแผนที่ (worldSystem.js mapOk) ส่งต่อมาที่ mapOk ของไฟล์นี้ ---------- */
 const SEE={u:['u','sky'],sky:['sky','u'],p:['p'],s1:['p','1'],s2:['p','2'],1:['1'],2:['2']};
 const secAt=(x,y)=>{if(zAt(x,y)!==ZR)return null;const a=arAt(x,y);if(!a||!a.k)return null;if(a.k==='sky')return{s:(x-ZR.X0)*2<=STN[0].bx+STN[1].bx+100?STN[0].k:STN[1].k,f:'sky'};/* บนทางเดินลอยฟ้า สถานีของช่องคือสถานีที่ใกล้กว่า */const s=STN.find(q=>a.k.charAt(0)===q.k),f=s?a.k.slice(1):'';return s&&SEE[f]?{s:s.k,f}:null};
 const see=(me,pw,tab)=>{if(!me||!pw||!SEE[me.f]||!SEE[pw.f])return false;if(tab)return SEE[me.f].includes(pw.f)&&(me.f==='sky'||pw.f==='sky'||me.s===pw.s);return pw.f==='sky'||(me.f==='sky'?pw.f==='u'&&pw.s===me.s:me.s===pw.s)};
 const mapOk=(w,tab)=>{try{if(!w||w.z!==ZR.id||zAt(S.x,S.y)!==ZR)return true;if(riding())return false;return see(secAt(S.x,S.y),secAt(w.x,w.y),!!tab)}catch(e){D.err++;return true}};
 const tabWhy=()=>{try{if(zAt(S.x,S.y)===ZR&&riding()){const t9=String(MW.sys.train.rideTxt()||'');return t9?t9+' อยู่ในรถเลือกเป้าหมายไม่ได้':''}}catch(e){}return ''};
 /* ตัวตรวจ: ส่วนของช่องตัวอย่างถูก ตาราง SEE ตอบถูกทุกคู่ที่สำคัญ ทุกจุดของชั้นสถานีอยู่ในส่วนใดส่วนหนึ่ง ทุกส่วนของทุกสถานีมีจุดให้ปุ่ม Tab อย่างน้อยหนึ่งจุด (ไม่มีชั้นที่กด Tab แล้วหาทางไปต่อไม่ได้) */
 const seeOk=()=>{try{const P=(l,t)=>secAt(ZR.X0+l,ZR.Y0+t),a=STN[0].g,b=STN[1].g,ua=P(a.x1[0],a.x1[1]),pa=P(a.gp[0],a.gp[1]),a1=P(a.bd[0],6),a2=P(STN[0].bx+50,24),ub=P(b.x1[0],b.x1[1]),sk=P(SKY[0]+1,15),st=P(a.st[0][0],11);
   return !!ua&&ua.s==='A'&&ua.f==='u'&&!!pa&&pa.f==='p'&&!!a1&&a1.f==='1'&&!!a2&&a2.f==='2'&&!!ub&&ub.s==='B'&&ub.f==='u'&&!!sk&&sk.f==='sky'&&!!st&&st.f==='s1'&&P(a.bd[0],TK1)===null
    &&see(ua,ua,1)&&see(ua,sk,1)&&!see(ua,pa,1)&&!see(ua,a1,1)&&!see(ua,ub,1)&&!see(pa,ua,1)&&!see(pa,a1,1)&&see(st,pa,1)&&see(st,a1,1)&&!see(st,a2,1)&&!see(a1,a2,1)&&!see(a1,pa,1)&&see(sk,ua,1)&&see(sk,ub,1)&&see(sk,sk,1)
    &&see(ua,a1,0)&&see(ua,pa,0)&&see(ua,sk,0)&&!see(ua,ub,0)&&!see(a1,ub,0)&&sk.s==='A'&&see(sk,ua,0)&&!see(sk,ub,0)&&!see(sk,pa,0)&&!see(sk,a1,0)&&see(sk,sk,0)&&P(SKY[1]-1,15).s==='B'&&!see(null,ua,1)&&!see(ua,null,0)
    &&ZR.PT.every(w=>!!secAt(w.x,w.y))&&STN.every(s=>['u','p','1','2'].every(f=>ZR.PT.some(w=>{const q=secAt(w.x,w.y);return !!q&&q.s===s.k&&q.f===f})))}catch(e){return false}};
 /* ระบบแผนที่ส่งต่อมาจริง: ตอนผู้เล่นยืนบนชั้นสถานี คำตอบของ MW.mapOk ต้องเท่ากับของไฟล์นี้ทุกจุด */
 const fwdOk=()=>{try{if(!MW.inMw||zAt(S.x,S.y)!==ZR)return true;return ZR.PT.every(w=>MW.mapOk(w,'tab')===mapOk(w,1)&&MW.mapOk(w)===mapOk(w,0))}catch(e){return false}};
 const surf=(x,y)=>{try{const z=zAt(x,y);if(!z)return '';const i=(y-z.Y0)*z.NW+(x-z.X0);if(!WK[z.G[i]])return z.fz;const a=z.AR[z.A[i]];return a&&a.sf?a.sf:z.fz}catch(e){return ''}};
 const DIRT=d=>d>0?'ทางตะวันออก':'ทางตะวันตก';
 const more=(z,a,l,t)=>{const k=a.k;
  if(z===Z2){
   if(k==='xw'){const c=XW.find(q=>l>=q[0]&&l<=q[1]);return (c?c[2]:'')+' ข้ามถนนเลียบเมือง'}
   if(k==='mrN'){if(l>=PLN[0]&&l<=PLN[2])return ' หน้าลานหน้าสถานีรถไฟฟ้า'+SUN;const sd=l<PLN[0]?'W':'E',n=shopN(l,sd);return n>0?' หน้าตึกแถวฝั่งตะวัน'+(sd==='W'?'ตก':'ออก')+' ห้องที่ '+n:n<0?' ตรงปากตรอกระหว่างตึกแถว':''}
   if(k==='mrS')return l>=PLS[0]&&l<=PLS[2]?' หน้าลานหน้าสถานีรถไฟฟ้า'+SUN:' ริมรั้วที่ดินรอการพัฒนา';
   if(k==='snW'||k==='snE'||k==='snR'){const s=SOI.find(q=>t>=q[1]&&t<=q[1]+9);if(s)return ' ตรงปากซอย'+SUN+' '+s[0]+(s[2]==='W'?' ซอยอยู่ทางตะวันตก':' ซอยอยู่ทางตะวันออก');return t<=40?' ใกล้สุดถนนทางเหนือ':t>=240?' ใกล้ลานหน้าสถานี':''}
   if(k==='bkl'||k==='gap')return l<PLN[0]?' ฝั่งตะวันตกของลานหน้าสถานี':' ฝั่งตะวันออกของลานหน้าสถานี';
   const m=/^s([NS])(\d)$/.exec(k);if(m){const s=SOI.find(q=>q[0]===+m[2]),n=s?houseN(s,l,m[1]==='N'):0;return n?' หน้าบ้านเลขที่ '+n:''}
   return ''}
  if(z===ZR&&k==='sky'){const a0=l-SKY[0]+1,b0=SKY[1]-l+1;return ' สถานี'+RUEN+'อยู่ทางตะวันตก '+a0+' ก้าว สถานี'+SUN+'อยู่ทางตะวันออก '+b0+' ก้าว'}
  return ''};
 const where=(x,y)=>{try{const z=zAt(x,y);if(!z)return '';if(x===S.x&&y===S.y&&riding()){const t9=MW.sys.train.whereTxt();if(t9)return t9}const l=x-z.X0,t=y-z.Y0,i=t*z.NW+l,a=z.AR[z.A[i]];if(!a||!WK[z.G[i]]||!a.n)return 'อยู่ใน'+z.n;return 'อยู่ที่'+a.n+more(z,a,l,t)+' '+z.n}catch(e){bad('บอกที่อยู่',e);return ''}};
 /* ---------- ย้ายตัวผู้เล่น (ขึ้นลงบันได ผ่านประตูกั้น ขึ้นลงรถไฟฟ้า) ทำงานแบบเดียวกับตัวย้ายในคอนโด แล้วให้แกนกลางรู้เขตใหม่ทันที ---------- */
 const mvTo=(x,y,q)=>{try{if(!Number.isFinite(x)||!Number.isFinite(y))return false;posAllow();S.x=x;S.y=y;posNote();if(q)return true;/* q = เลื่อนตามขบวนรถไฟฟ้า ไม่แจ้งการย้ายและไม่แตะการเดิน */try{walk=false;goal=null}catch(e){}D.mv++;try{if(typeof HOOK!=='undefined'&&HOOK.mpAct)HOOK.mpAct('mwtp')}catch(e){}try{MW.tick()}catch(e){}return true}catch(e){bad('ย้ายตำแหน่ง',e);return false}};
 /* ช่องที่เดินได้ใกล้ที่สุดในเขต (ตัวซ่อมตำแหน่ง) หาไม่พบใช้ช่องมาถึงของเขต */
 const nearWalk=(z,l,t)=>{let best=null,bd=1e9;for(let r=1;r<=12&&!best;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=l+dx,y=t+dy;if(x<0||y<0||x>=z.NW||y>=z.NH||!WK[z.G[y*z.NW+x]])continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=[x,y]}}return best||z.arr};
 const posOk=()=>{const z=here();if(!z||!MW.zone(S.x,S.y))return true;if(riding())return true;return !!WK[z.G[(S.y-z.Y0)*z.NW+(S.x-z.X0)]]};
 const unstick=()=>{const z=here();if(!z||posOk())return false;const p=nearWalk(z,S.x-z.X0,S.y-z.Y0);D.kick++;mvTo(z.X0+p[0],z.Y0+p[1]);MW.tell('เจ้ายืนอยู่ในจุดที่ยืนไม่ได้ กลับมายืนบนพื้นใกล้ที่สุดแล้ว');return true};
 /* ---------- ป้ายแผนที่ย่านแสงตะวัน ---------- */
 const SIGN=()=>['ย่าน'+SUN+' กว้างยาวด้านละ 601 ก้าว อยู่ทางตะวันออกของย่าน'+RUEN+' ถนนเลียบเมืองวิ่งต่อมาจากย่าน'+RUEN+'ผ่านกลางย่านจากตะวันตกไปตะวันออก มีเกาะกลางถนน ข้ามได้ที่ทางม้าลาย 3 แห่ง ถนนช่วงนี้ยังไม่เปิดให้รถวิ่ง',
  'สถานี'+LINE+' สถานี'+SUN+' อยู่เหนือถนนเลียบเมืองตรงกลางย่าน บันไดขึ้นสถานีมี 2 ทาง ทางออก 1 อยู่บนลานหน้าสถานีฝั่งเหนือ ทางออก 2 อยู่บนลานหน้าสถานีฝั่งใต้',
  'จากสถานี'+SUN+' นั่งรถไฟฟ้าไปสถานี'+RUEN+'ได้ ค่าโดยสาร 17 บาท หรือเดินทางเดินลอยฟ้าใต้รางรถไฟฟ้าไปถึงสถานี'+RUEN+'ได้โดยไม่เสียเงิน ระยะทาง 500 ก้าว',
  'ฝั่งเหนือของถนนเลียบเมือง ริมถนนเป็นตึกแถว 118 ห้อง ยังไม่มีผู้เช่า หลังตึกแถวมีตรอกเดินทะลุถึงลานหน้าสถานี',
  'จากลานหน้าสถานีฝั่งเหนือ ถนน'+SUN+'ทอดขึ้นไปทางเหนือ แยกเป็นซอย'+SUN+' 1 และ 3 ทางตะวันตก ซอย 2 และ 4 ทางตะวันออก ทุกซอยเป็นซอยตัน มีบ้านเดี่ยวสองฝั่ง ซอยละ 28 หลัง รวม 112 หลัง บ้านเลขคี่อยู่ซ้ายมือเมื่อเดินเข้าซอย เลขคู่อยู่ขวามือ ทุกหลังยังไม่มีผู้อยู่อาศัย',
  'ฝั่งใต้ของถนนเลียบเมือง ถัดจากลานหน้าสถานีฝั่งใต้ลงไปคือสวนหย่อม'+SUN+' มีสนามหญ้า ต้นไม้ และทางเดินรอบสวน ที่เหลือเป็นที่ดินรอการพัฒนา',
  'ย่านนี้เปิดช่วงแรก เดินสำรวจได้ทั้งย่าน ร้าน งาน และรถ จะเปิดในรอบถัดไป กด M เลือกที่หมายแล้วกด Enter เกมเดินอัตโนมัติไปให้ กด Tab เลือกสิ่งรอบตัว กด R ฟังว่ายืนอยู่ตรงไหน'];
 const sign=()=>{try{menu('ป้ายแผนที่ย่าน'+SUN,SIGN().map(t=>({t})),{mw:'dsign',ent:x=>say(x?x.t:'',1)})}catch(e){bad('ป้ายแผนที่ย่าน',e)}};
 const HND={mwdsign:sign},DO={mwdsign:'ฟังว่าย่าน'+SUN+'มีอะไร'};
 /* ---------- ลงทะเบียนเขต จุด และพื้นตั้งต้น ---------- */
 const zo=z=>({id:z.id,n:z.n,r:[z.X0,z.Y0,z.X0+z.NW-1,z.Y0+z.NH-1],b:0,safe:1,min:0,mw:1});
 const ZO={};ZS.forEach(z=>{ZO[z.id]=zo(z)});
 const zPut=()=>{let f=0;ZS.forEach(z=>{const o=ZO[z.id],q=Z.find(a=>a.id===z.id);if(!q){Z.push(o);f++;return}if(q.mw!==1){q.mw=1;f++}if(q.safe!==1){q.safe=1;f++}if(q.b!==0){q.b=0;f++}if(q.min!==0){q.min=0;f++}if(q.n!==o.n){q.n=o.n;f++}if(!Array.isArray(q.r)||q.r.length!==4||q.r.some((v,i)=>v!==o.r[i])){q.r=o.r.slice();f++}});return f};
 const zOk=()=>ZS.every(z=>{const o=ZO[z.id],q=Z.find(a=>a.id===z.id);return !!q&&q.mw===1&&q.safe===1&&q.b===0&&q.min===0&&q.n===o.n&&Array.isArray(q.r)&&q.r.length===4&&q.r.every((v,i)=>v===o.r[i])&&Z.filter(a=>a.id===z.id).length===1});
 const PTL=ALLPT(),PTP=PTL.map(w=>[w.x,w.y,w.z,w.n,w.npc||'']);
 const ptPut=()=>{let f=0;PTL.forEach((w,i)=>{if(!W.includes(w)){W.push(w);f++}const q=PTP[i];if(w.x!==q[0]||w.y!==q[1]||w.z!==q[2]||w.n!==q[3]||(w.npc||'')!==q[4]||w.mw!==1){w.x=q[0];w.y=q[1];w.z=q[2];w.n=q[3];if(q[4])w.npc=q[4];w.mw=1;f++}});return f};
 const ptOk=()=>PTL.every((w,i)=>{const q=PTP[i];return W.includes(w)&&w.x===q[0]&&w.y===q[1]&&w.z===q[2]&&w.n===q[3]&&(w.npc||'')===q[4]&&w.mw===1});
 const fzPut=()=>{let f=0;try{const F=window.__FZ77=window.__FZ77||{};ZS.forEach(z=>{if(F[z.id]!==z.fz){F[z.id]=z.fz;f++}})}catch(e){}return f};
 const fzOk=()=>{try{const F=window.__FZ77;return !!F&&ZS.every(z=>F[z.id]===z.fz)}catch(e){return false}};
 const AUD=()=>window.__AUDIO;
 const fsg=()=>{try{const g=+MW.sys.audio.FSG;return g>0&&g<=1?g:.58}catch(e){return .58}};
 const sfPut=()=>{let f=0;try{const U=AUD(),G=fsg();if(U&&U.FSURF)Object.keys(SFX).forEach(k=>{const P=U.FSURF[k];if(!P||P.set!==SFX[k][0]||P.r!==1||P.g!==G){U.FSURF[k]={set:SFX[k][0],r:1,g:G};f++}});const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(SFX).forEach(k=>{if(N[k]!==SFX[k][1]){N[k]=SFX[k][1];f++}})}catch(e){bad('ลงทะเบียนพื้นของเขตใหม่',e)}return f};
 const sfOk=()=>{try{const U=AUD(),G=fsg(),N=window.__SURF&&window.__SURF.SURFN;return (!U||!U.FSURF||Object.keys(SFX).every(k=>{const P=U.FSURF[k];return !!P&&P.set===SFX[k][0]&&P.r===1&&P.g===G&&(!U.FT||(Array.isArray(U.FT[P.set])&&U.FT[P.set].length>0))}))&&(!N||Object.keys(SFX).every(k=>N[k]===SFX[k][1]))}catch(e){return false}};
 const bedPut=()=>{let f=0;try{const U=AUD();if(!U||!U.ZBED)return 0;ZS.forEach(z=>{const b=U.ZBED[z.id];if(!Array.isArray(b)||b[0]!==z.bed[0]||b[1]!==z.bed[1]||b[2]!==z.bed[2]){U.ZBED[z.id]=z.bed.slice();f++}})}catch(e){}return f};
 /* รายการชุดเสียงประจำของเกม (ก้อนข้อมูล sfx189 ใน index.html ฝังโดย tools/tests-r209/build238/inject238.py): ทุกเขตต้องมีลูปบรรยากาศของตัวเองไม่ซ้ำเขตอื่น (กฎรอบ 189) และเสียงชนผนังประจำเขตไม่ซ้ำเขตอื่น (กฎรอบ 192)
    ต้องอยู่ในรายการตั้งแต่ก่อนเกมเริ่ม เพราะรหัสเสียงชนของคนรอบตัวคิดจากรายการตอนเริ่ม ห้ามเติมตอนเล่น (บั๊ก B238-01: เติมตอนเล่นแล้วเกิดรหัส undefined ในทะเบียนคนรอบตัว) ไฟล์นี้จึงตรวจอย่างเดียว
    รายการเสียงชีวิตของเขต (SCN) เป็นรายการว่าง: ย่านใหม่ยังไม่มีผู้อยู่อาศัย ชั้นสถานีไม่มีเสียงบ้าน ตัวเล่นเสียงชีวิตของเกมเจอรายการว่างแล้วไม่เล่นอะไร */
 const man=()=>{try{const X=window.__SFXX189;return X&&X.man?X.man:null}catch(e){return null}};
 const scnPut=()=>{let f=0;try{const U=AUD();if(U&&U.SCN)ZS.forEach(z=>{if(!Array.isArray(U.SCN[z.id])||U.SCN[z.id].length){U.SCN[z.id]=[];f++}})}catch(e){bad('รายการเสียงชีวิตของเขตใหม่',e)}return f};
 const scnOk=()=>{try{const U=AUD();return !U||!U.SCN||ZS.every(z=>Array.isArray(U.SCN[z.id])&&U.SCN[z.id].length===0)}catch(e){return false}};
 const manOk=()=>{try{const M=man();if(!M)return true;const P=M.wb192&&M.wb192.p,B=M.beds;return ZS.every(z=>(!B||(Array.isArray(B[z.id])&&B[z.id][0]===z.bed[0]&&B[z.id][6]===z.bed[1]))&&(!P||(Array.isArray(P[z.id])&&P[z.id].length>0&&P[z.id]!==P[Z1])))}catch(e){return false}};
 const bedOk=()=>{try{const U=AUD();if(!U||!U.ZBED)return true;return ZS.every(z=>{const b=U.ZBED[z.id];return Array.isArray(b)&&b[0]===z.bed[0]&&b[1]===z.bed[1]&&b[2]===z.bed[2]})}catch(e){return false}};
 /* ---------- ตรวจผัง (ตอนเริ่ม) ---------- */
 const reach=z=>{const si=z.arr[1]*z.NW+z.arr[0];if(!WK[z.G[si]])return{seen:0,pocket:z.walk,no:['ช่องมาถึง']};const r=bfs(z,si,()=>false,0,(z.seeds||[]).map(p=>p[1]*z.NW+p[0]));const no=z.PT.filter(w=>{const l=w.x-z.X0,t=w.y-z.Y0;return !(l>=0&&t>=0&&l<z.NW&&t<z.NH)||!z.DIR[t*z.NW+l]}).map(w=>w.n);return{seen:r.seen,pocket:z.walk-r.seen,no}};
 const N8=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
 /* ทุกช่องที่เดินได้ต้องมีที่อยู่และพื้นใต้เท้าที่ระบบเสียงรู้จัก ทุกสิ่งกีดขวางที่ติดกับช่องที่เดินได้ต้องมีสิ่งที่ชน (ในรายการของ mw1) และประโยคชน */
 const cover=z=>{let miss=0,bmiss=0;const BT=W1.BTOP||[],okA={},okB={};z.AR.forEach(a=>{if(!a)return;okA[a.i]=!!a.n&&!MW.txtBad('อยู่ที่'+a.n)&&(!!SFX[a.sf]||SF1.indexOf(a.sf)>=0);okB[a.i]=!!a.bt&&!MW.txtBad(a.bt)&&BT.indexOf(a.bk)>=0});
  for(let t=0;t<z.NH;t++)for(let l=0;l<z.NW;l++){const i=t*z.NW+l;if(!WK[z.G[i]])continue;if(!okA[z.A[i]])miss++;for(const d of N8){const x=l+d[0],y=t+d[1];if(x<0||y<0||x>=z.NW||y>=z.NH){bmiss++;continue}const j=y*z.NW+x;if(!WK[z.G[j]]&&!okB[z.A[j]])bmiss++}}return{miss,bmiss}};
 const CK={};const check=z=>{if(CK[z.id])return CK[z.id];const o=[];try{const rc=reach(z),cv=cover(z);
   if(rc.pocket)o.push('มีช่องที่เดินได้ถูกตัดขาด '+rc.pocket+' ช่อง');if(rc.no.length)o.push('ที่หมายไปไม่ถึง '+rc.no.slice(0,3).join(' '));
   if(cv.miss)o.push('ช่องที่เดินได้ไม่มีที่อยู่หรือพื้น '+cv.miss+' ช่อง');if(cv.bmiss)o.push('สิ่งกีดขวางไม่มีสิ่งที่ชนหรือประโยคชน '+cv.bmiss+' จุด');
   z.PT.forEach(w=>{if(!walkAt(w.x,w.y))o.push('จุดไม่อยู่บนช่องที่เดินได้ '+w.n);if(MW.txtBad(w.n))o.push('ชื่อจุดเสีย '+w.n)});
   if(z.out&&(z.NW<500||z.NH<500))o.push('แผนที่ภายนอกเล็กกว่า 500 ช่อง');if(z.X0<0||z.Y0<0)o.push('พิกัดติดลบ');if(z.X0+z.NW>1e6||z.Y0+z.NH>1e6)o.push('พิกัดเกินช่วงของเซฟ')}catch(e){o.push('ตัวตรวจผังพัง '+e.message)}CK[z.id]=o;return o};
 const overlap=()=>{const o=[];ZS.forEach(z=>{const r=ZO[z.id].r;Z.forEach(q=>{if(!q||q.id===z.id||!Array.isArray(q.r))return;if(!(q.r[2]<r[0]||q.r[0]>r[2]||q.r[3]<r[1]||q.r[1]>r[3]))o.push(z.id+' ทับ '+q.id)})});return o};
 /* จุดที่กด Enter ได้ของไฟล์นี้ห่างจากจุดที่กด Enter ได้ทุกจุดในเขตเดียวกันไม่ต่ำกว่า 3.2 ก้าว (รวมจุดเดิมของ mw1) และจุดบันไดบนทางเท้าของ mw1 อยู่บนทางเท้าจริง */
 const gapBad=()=>{const o=[];PTL.filter(w=>w.npc).forEach(a=>{W.forEach(b=>{if(!b||b===a||!b.npc||b.z!==a.z||!Number.isFinite(b.x)||!Number.isFinite(b.y))return;if(Math.hypot(a.x-b.x,a.y-b.y)<3.2)o.push(a.n.slice(0,30)+' ชิด '+String(b.n).slice(0,30))})});
  SPT.forEach(w=>{if(W1.tileL(w.x-W1.X0,w.y-W1.Y0)!==T.SIDE)o.push('จุดบันไดไม่อยู่บนทางเท้า '+w.n.slice(0,40))});return o};
 const sumNow=z=>(fnv(z.G)^Math.imul(fnv(z.A),31))>>>0;
 /* ฟังก์ชันต้นฉบับของระบบแผนที่ส่งต่อมาที่ไฟล์นี้: พื้นและที่อยู่ตรวจได้เสมอ การชนตรวจเมื่ออยู่ในโลกปัจจุบัน (นอกโลกปัจจุบันฟังก์ชันต้นฉบับตอบเรื่องรถที่จอดแทน) */
 /* ตัวตรวจที่ลองเรียกการชน ต้องไม่ทิ้งร่องรอย: การชนจำสิ่งที่ชนครั้งล่าสุดไว้ให้เสียงชน (BK) ถ้าตัวตรวจเบื้องหลังเขียนทับ เสียงชนของผู้เล่นจะผิดหรือหาย (บั๊ก B238-03 ชุดทดสอบจับได้) จึงคืนค่าเดิมทุกครั้ง */
 const pure=f=>{const B=W1.BK,o=[B.t,B.x,B.y,B.at],h=D.hit;try{return f()}finally{B.t=o[0];B.x=o[1];B.y=o[2];B.at=o[3];D.hit=h}};
 const apiOk=()=>pure(apiOk0);
 const apiOk0=()=>{try{return /^อยู่ที่/.test(String(MW.where(Z2.X0+300,Z2.Y0+287)))&&MW.surf(Z2.X0+300,Z2.Y0+287)==='m5side_main'&&MW.surf(ZR.X0+60,ZR.Y0+8)==='m6sta_plat'&&(!MW.inMw||MW.blk(Z2.X0+200,Z2.Y0+297,Z2.X0+200,Z2.Y0+296)!=='')}catch(e){return false}};/* คอลัมน์ 200 แถว 297 คือเกาะกลางถนนที่ไม่ใช่ทางม้าลาย */
 const selfT=()=>{const o=[],Tt=(c,m)=>{if(!c)o.push(m)};try{
   ZS.forEach(z=>check(z).forEach(m=>o.push(z.id+' '+m)));overlap().forEach(m=>o.push('เขตทับกัน '+m));gapBad().forEach(m=>o.push(m));
   Tt(sfOk(),'พื้นของเขตใหม่ไม่ได้ลงทะเบียน');Tt(Object.keys(SFX).every(k=>!MW.txtBad(SFX[k][1])&&!/หมู่บ้าน|คอนโด|รื่นรมย์/.test(SFX[k][1])),'ชื่อพื้นของเขตใหม่เสีย');Tt(ZS.every(z=>!!SFX[z.fz]),'พื้นตั้งต้นของเขตไม่อยู่ในตารางพื้น');
   Tt(zOk(),'เขตไม่อยู่ในตารางเขต');Tt(ptOk(),'จุดในโลกไม่ครบ');Tt(fzOk(),'พื้นตั้งต้นของเขตไม่ครบ');Tt(MW.npcOk(HND,DO),'ป้ายแผนที่ย่านไม่ได้ลงทะเบียน');
   Tt(SIGN().every(t=>!MW.txtBad(t)),'ข้อความป้ายแผนที่ย่านเสีย');
   Tt(pure(()=>blk(Z2.X0,Z2.Y0,Z2.X0+2,Z2.Y0+287)!==''&&blk(Z2.X0+200,Z2.Y0+297,Z2.X0+200,Z2.Y0+296)!==''&&blk(Z2.X0+300,Z2.Y0+297,Z2.X0+300,Z2.Y0+296)===''&&blk(Z2.X0+300,Z2.Y0+287,Z2.X0+300,Z2.Y0+288)===''),'การชนของย่านใหม่ไม่ทำงาน');{const B0=JSON.stringify(W1.BK);apiOk();Tt(JSON.stringify(W1.BK)===B0,'ตัวตรวจการชนทิ้งร่องรอยไว้ในตัวจำสิ่งที่ชน')}
   Tt(apiOk(),'ระบบแผนที่ไม่ส่งต่อมาที่ตัวสร้างเมือง');
   Tt(shopN(269,'W')===1&&shopN(230,'W')===10&&shopN(229,'W')===-1&&shopN(225,'W')===11&&shopN(331,'E')===1&&shopN(14,'W')===59&&shopN(586,'E')===59,'เลขห้องตึกแถวผิด');
   Tt(houseN(SOI[0],291,true)===2&&houseN(SOI[0],291,false)===1&&houseN(SOI[1],308,true)===1&&houseN(SOI[1],587,false)===28,'บ้านเลขที่ผิด');
   Tt(STN.every(s=>{const g=s.g;return g.stop[0]>=g.pf[0]&&g.stop[1]<=g.pf[1]&&g.bd.every(c=>c>=g.stop[0]&&c<=g.stop[1])}),'ช่วงจอดของขบวนไม่อยู่ในชานชาลา');
   Tt(STN[1].bx+50-(STN[0].bx+50)===601,'ระยะระหว่างสองสถานีไม่เท่าระยะระหว่างสองย่าน');Tt(seeOk(),'ส่วนของชั้นสถานีสำหรับปุ่ม Tab และเมนูแผนที่ผิด')}catch(e){o.push('ตัวตรวจพัง '+e.message)}return o};
 MW.reg('dist',{D,ZS,ZM,ZO,STN,SKY,TK1,TK2,TLEN,LINE,SUN,RUEN,RD,XW,SOI,SPT,PTL,PTP,HND,DO,SIGN,zAt,here,arAt,walkAt,paidAt,nearUp,blk,next,surf,where,mvTo,nearWalk,posOk,unstick,pure,apiOk,reach,cover,check,overlap,gapBad,sumNow,shopN,houseN,stnAt,SEE,secAt,see,mapOk,tabWhy,seeOk,fwdOk,selfT,zPut,zOk,ptPut,ptOk,SFX,SF1,sfPut,sfOk,fzPut,fzOk,bedPut,bedOk,man,manOk,scnPut,scnOk,
  init:()=>{zPut();ptPut();sfPut();fzPut();MW.npcPut(HND,DO)},start:()=>{sfPut();bedPut();scnPut()},
  tick:now=>{if(now-D.sumT>30000){D.sumT=now;D.sumOk=ZS.every(z=>sumNow(z)===z.sum)?1:0}},
  dgh:is=>{selfT().forEach(m=>is.push('ตัวสร้างเมือง: '+m))}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'dist'},o||{}));
 R9('d_zone','เขตของย่านใหม่และชั้นสถานีรถไฟฟ้าอยู่ในตารางเขต ป้ายเขตปลอดภัยและป้ายโลกปัจจุบันครบ',zOk,()=>{zPut()});
 R9('d_pt','จุดในโลกของย่านใหม่และสถานีรถไฟฟ้าอยู่ครบและอยู่ที่เดิม',ptOk,()=>{ptPut()});
 R9('d_surf','พื้นของเขตใหม่มีชุดเสียงเท้าและชื่อพื้นของตัวเอง (ปุ่ม R ไม่อ่านชื่อพื้นของย่านรื่นรมย์)',sfOk,()=>{sfPut()});
 R9('d_fz','พื้นตั้งต้นของเขตใหม่ (เสียงเดิน)',fzOk,()=>{fzPut()});
 R9('d_bed','เสียงบรรยากาศประจำเขตของเขตใหม่',bedOk,()=>{bedPut()},{g:2000});
 R9('d_man','เขตใหม่มีลูปบรรยากาศและเสียงชนผนังของตัวเองในรายการชุดเสียงประจำของเกม',manOk,null,{g:8000});
 R9('d_scn','รายการเสียงชีวิตของเขตใหม่เป็นรายการว่าง (ยังไม่มีผู้อยู่อาศัย)',scnOk,()=>{scnPut()},{g:1000});
 R9('d_npc','ป้ายแผนที่ย่านแสงตะวันกด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R9('d_grid','กริดของเขตใหม่ไม่เปลี่ยนระหว่างเล่น',()=>D.sumOk===1,null);
 R9('d_pos','ผู้เล่นในเขตใหม่ยืนบนช่องที่เดินได้ (นั่งรถไฟฟ้าไม่นับ)',posOk,()=>{unstick()},{g:3000});
 R9('d_plan','ผังของเขตใหม่: ทุกช่องเดินถึงกัน ทุกที่หมายไปถึงได้ ทุกช่องมีที่อยู่ พื้น และสิ่งที่ชน ขนาดและพิกัดถูกต้อง',()=>ZS.every(z=>check(z).length===0),null,{s:1});
 R9('d_ovl','เขตใหม่ไม่ทับเขตอื่น',()=>overlap().length===0,null,{s:1});
 R9('d_gap','จุดที่กด Enter ได้ไม่ชิดกันเกินไป และจุดบันไดของย่านรื่นรมย์อยู่บนทางเท้า',()=>gapBad().length===0,null,{s:1});
 R9('d_api','การชน ตัวหาเส้นทาง พื้น และที่อยู่ของเขตใหม่ ต่อกับระบบแผนที่',apiOk,null);
 R9('d_see','ปุ่ม Tab บนชั้นสถานีรถไฟฟ้าเจอเฉพาะของในชั้นและส่วนที่ยืนอยู่ เมนูแผนที่เจอเฉพาะของสถานีที่ยืนอยู่กับปลายทางเดินลอยฟ้า ไม่เจอของอีกสถานี (รอบ 240)',()=>seeOk()&&fwdOk(),null);
})()}catch(e){console.error('R238 district',e);try{bugLog('รอบ 238','ตัวสร้างเมืองตั้งไม่สำเร็จ '+e)}catch(x){}}
