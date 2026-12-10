/* ===== รอบ 206 ถึง 210 โลกปัจจุบัน ไฟล์ src/modern/systems/worldSystem.js แผนที่ กริด การชน ตัวหาเส้นทาง พื้น ที่อยู่ และที่หมาย (กฎหมวด 31 ข้อ 31.4.4 และ 31.4.5)
   เขต mw1 หมู่บ้านรื่นรมย์ กว้างยาว 601 ช่อง (1 ช่อง = 1 เมตร = 1 ก้าว) มุมตะวันตกเฉียงเหนืออยู่ที่พิกัดโลก 12000,40000 พิกัดบวกทุกจุด
   กริดของเขต (G) เก็บชนิดของทุกช่อง ช่องที่เดินได้: ถนน ทางเท้า ทางม้าลาย สนามหญ้า ลานกรวด ทางเดินในสวน ลานคอนกรีต ที่เหลือเป็นสิ่งกีดขวาง
   ผัง: ถนนเลียบเมือง 4 ช่องทางวิ่งตะวันตกไปตะวันออกกลางเขต (แถว 286 ถึง 309 นับจาก 0) มีเกาะกลางถนน ข้ามได้ที่ทางม้าลาย 3 แห่ง
     ฝั่งเหนือคือหมู่บ้านรื่นรมย์ มีกำแพงล้อม เข้าทางประตูหมู่บ้านหน้าทางม้าลายกลาง ถนนรื่นรมย์เป็นถนนกลาง ซอยรื่นรมย์ 1 ถึง 4 แยกออกสองฝั่ง
     บ้านเดี่ยว ทาวน์เฮาส์ คอนโด และป้อมยาม / ฝั่งใต้คือสวนสาธารณะ (ตะวันตก) ลานประตูมิติ (กลาง) และที่ดินว่าง (ตะวันออก)
   การชน: ฟังก์ชันต้นฉบับ move เรียก MW.blk ก่อนย้ายทุกก้าว (ตรวจช่องข้างหน้าครั้งเดียว ไม่ค้นทั้งตาราง) เดินเฉียงผ่านมุมสิ่งกีดขวางไม่ได้ ยืนอยู่ในสิ่งกีดขวางออกได้เสมอ
   ตัวหาเส้นทาง MW.next (ค้นกว้างบนกริด กฎเดินเฉียงเดียวกับการชน) ใช้กับการเดินอัตโนมัติ จำเส้นทางไว้ เดินออกนอกเส้นทางจึงคิดใหม่
   ตัวตรวจตอนเริ่มค้นจากจุดมาถึงไปทุกช่องที่เดินได้: ทุกที่หมายต้องไปถึงได้ และต้องไม่มีช่องเดินได้ที่ถูกตัดขาด ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const X0=12000,Y0=40000,N=601,ZID='mw1',ZN='ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน';/* รอบ 210: ผู้บงการสั่งเปลี่ยนชื่อ ที่นี่ไม่ใช่หมู่บ้านแล้ว เป็นเมืองใหญ่ กรุงเทพมหานคร เขต mw1 เป็นย่านรื่นรมย์ หมู่บ้านรื่นรมย์ยังเป็นหมู่บ้านจัดสรรในย่านนี้ (กฎ 31.39 31.40) */
 const T={HEDGE:0,ROAD:1,SIDE:2,CROSS:3,GRASS:4,GRAVEL:5,PATH:6,PLAZA:7,WALL:8,FENCE:9,GATE:10,BLDG:11,MEDIAN:12,LOT:13,TREE:14,BARR:15,DOOR:16,FLOOR:17,SDOOR:18,SHELF:19,COOLER:20,COUNTER:21},NT=22;/* รอบ 209: พื้นในร้าน ประตูอัตโนมัติ (เดินผ่านได้) ชั้นวางสินค้า ตู้แช่ เคาน์เตอร์ */
 const WK=new Uint8Array(NT);[T.ROAD,T.SIDE,T.CROSS,T.GRASS,T.GRAVEL,T.PATH,T.PLAZA,T.FLOOR,T.SDOOR].forEach(t=>{WK[t]=1});
 const SF=['','mwr','mws','mwx','mwg','mwv','mwp','mwq'];SF[T.FLOOR]='mwf';SF[T.SDOOR]='mwf';/* รอบ 209: พื้นกระเบื้องในร้านสะดวกซื้อ (ชุดเสียงเท้ากระเบื้อง ชื่อพื้นของตัวเอง) *//* ชื่อพื้นในตาราง FSURF ของชนิดช่องที่เดินได้ (ตามลำดับรหัสชนิด) */
 const TN=['แนวพุ่มไม้','ถนน','ทางเท้า','ทางม้าลาย','สนามหญ้า','ลานกรวด','ทางเดินในสวน','ลานคอนกรีต','กำแพง','รั้ว','ประตูรั้ว','ผนังอาคาร','เกาะกลางถนน','ที่ดินในรั้วบ้าน','ต้นไม้ใหญ่','แผงกั้นถนน','ประตูกระจก','พื้นในร้าน','ประตูกระจกอัตโนมัติ','ชั้นวางสินค้า','ตู้แช่','เคาน์เตอร์'];
 /* ---------- ผัง (พิกัดในเขต นับจาก 0 ถึง 600) ---------- */
 const RD={sn0:286,sn1:289,w0:290,w1:296,m0:297,m1:298,e0:299,e1:305,ss0:306,ss1:309};/* ทางเท้าเหนือ ผิวถนนฝั่งเหนือ (w0 ถึง w1) เกาะกลาง ผิวถนนฝั่งใต้ (e0 ถึง e1) ทางเท้าใต้
   รอบ 207: ประเทศไทยขับรถชิดซ้าย ฝั่งเหนือจึงเป็นช่องทางขาไปตะวันออก ฝั่งใต้เป็นขาไปตะวันตก (รอบ 206 บอกสลับกัน) ชื่อช่อง w e คงไว้เป็นชื่อตำแหน่งเท่านั้น */
 const XW=[[147,152,'ฝั่งตะวันตก'],[297,302,'กลาง'],[447,452,'ฝั่งตะวันออก']];/* ทางม้าลาย */
 const SOI=[30,100,170,240],SX0=10,SX1=590;/* แถวบนสุดของซอย 1 ถึง 4 ซอยละ 10 แถว (ทางเท้า 2 ถนน 6 ทางเท้า 2) จากคอลัมน์ 10 ถึง 590 */
 const CWX=[292,295],CRX=[296,303],CEX=[304,307],CY0=30,EWY=[284,285],GX=[292,307];/* ถนนรื่นรมย์ ทางเท้าตะวันตก ถนน ทางเท้าตะวันออก / กำแพงหมู่บ้านด้านใต้ / ช่องประตูหมู่บ้าน */
 /* แถวบ้าน: รหัส คอลัมน์แรก แถวแรก คอลัมน์สุดท้าย แถวสุดท้าย กว้างต่อหลัง หน้าบ้านหัน (N เหนือ S ใต้) ซอยที่หน้าบ้านติด ชนิด (h บ้านเดี่ยว t ทาวน์เฮาส์) */
 const ROWS=[['N1w',12,2,291,29,20,'S',1,'h'],['N1e',310,2,589,29,20,'S',1,'h'],['A1w',12,40,291,69,20,'N',1,'h'],['A2w',12,70,291,99,20,'S',2,'h'],
  ['B1w',12,110,291,139,20,'N',2,'h'],['B2w',12,140,291,169,20,'S',3,'h'],['B1e',310,110,585,139,6,'N',2,'t'],['B2e',310,140,585,169,6,'S',3,'t'],
  ['C1w',12,180,291,209,20,'N',3,'h'],['C2w',12,210,291,239,20,'S',4,'h'],['C1e',310,180,589,209,20,'N',3,'h'],['C2e',310,210,589,239,20,'S',4,'h'],
  ['D1w',12,250,291,279,20,'N',4,'h'],['D1e',316,250,595,279,20,'N',4,'h']].map(a=>({id:a[0],x0:a[1],y0:a[2],x1:a[3],y1:a[4],w:a[5],f:a[6],soi:a[7],t:a[8],n:Math.floor((a[3]-a[1]+1)/a[5])}));
 {let b=0;ROWS.forEach(r=>{r.base=b;b+=r.n})}
 const unit=(r,i)=>{const x0=r.x0+i*r.w,x1=x0+r.w-1,fy=r.f==='N'?r.y0:r.y1,g=r.t==='t'?[x0+2,x0+3]:[x0+8,x0+11];
  const hb=r.t==='t'?[x0+1,r.f==='N'?r.y0+5:r.y1-20,x0+4,r.f==='N'?r.y0+20:r.y1-5]:[x0+4,r.f==='N'?r.y0+7:r.y1-18,x0+15,r.f==='N'?r.y0+18:r.y1-7];return{i,k:r.base+i,x0,x1,fy,g0:g[0],g1:g[1],hb}};
 const CONDO={b:[420,46,560,88],d:[486,88,493,88],p:[400,89,580,99],n:'คอนโดรื่นรมย์ เรสซิเดนซ์'};
 const GUARD=[308,270,313,281];
 const PZ=[288,310,311,336];/* ลานประตูมิติ */
 const PARK={in:[2,312,285,598],gN:[140,310,159,311],gE:[286,320,287,327],pl:[125,440,175,480],n:'สวนสาธารณะรื่นรมย์'};
 const PATHS=[[148,312,151,348],[30,346,260,348],[30,568,260,570],[30,346,32,570],[258,322,260,570],[261,322,285,325],[33,459,257,461],[149,349,151,567]];
 const TREES=[[60,330],[230,330],[15,330],[15,450],[15,580],[50,370],[80,410],[115,380],[190,375],[225,410],[50,500],[85,530],[120,555],[195,500],[230,535],[275,360],[275,480],[275,580],[100,585],[200,585]];
 const LOTA={in:[314,312,598,598],gW:[312,320,313,327],gN:[446,310,453,311],n:'ที่ดินว่างรอขาย'};
 /* รอบ 209: ร้านสะดวกซื้อรื่นรมย์ ตัวอาคารจริงเดินเข้าได้ อยู่มุมตะวันตกเฉียงเหนือของที่ดินว่าง หน้าร้านติดทางเท้าฝั่งใต้ของถนนเลียบเมือง เปิด 24 ชั่วโมง
    plot แปลงของร้าน (มีรั้วกั้นจากที่ดินว่าง) fc ลานหน้าร้าน b ตัวอาคาร in พื้นในร้าน door ประตูกระจกอัตโนมัติ (ผนังด้านเหนือ) cnt เคาน์เตอร์คิดเงิน (หลังเคาน์เตอร์เป็นที่ยืนพนักงาน)
    sh ชั้นวางสินค้า 3 แถว cool ตู้แช่ติดผนังตะวันออก hot โต๊ะเตาอุ่นอาหารและน้ำร้อนติดผนังตะวันตก staff ที่ยืนพนักงานหลังเคาน์เตอร์ */
 const STO={plot:[324,310,377,343],fc:[326,310,375,313],b:[326,314,375,341],in:[327,315,374,340],door:[349,314,352,314],cnt:[331,318,341,319],sh:[[345,322,366,323],[345,328,366,329],[345,334,366,335]],cool:[373,316,374,339],hot:[327,331,328,336],staff:[327,315,341,317],n:'ร้านสะดวกซื้อรื่นรมย์'};
 /* รอบ 209: ทางเดินรอบสวน 4 มุม (นับรอบเดินออกกำลังกาย เรียงตามเข็มนาฬิกา) ม้านั่ง และลานออกกำลังกาย */
 const LOOP=[[31,347],[259,347],[259,569],[31,569]];
 const PORTAL=[300,323],ARR=[300,326];/* ประตูมิติกลับหมู่บ้าน และจุดมาถึง (หน้าประตูมิติทางใต้ 3 ก้าว) */
 /* รอบ 210: ตาราง LANES ของเสียงรถ (รอบ 207) ย้ายไปเป็นกราฟถนน RG ของระบบผังเมือง (citySystem.js) ตัวตรวจ cy_rg แทน w_lane */
 /* ---------- สร้างกริด ---------- */
 const build=()=>{const G=new Uint8Array(N*N);const R=(x0,y0,x1,y1,t,only)=>{x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(N-1,x1);y1=Math.min(N-1,y1);for(let y=y0;y<=y1;y++){const b=y*N;for(let x=x0;x<=x1;x++){if(only!==undefined&&G[b+x]!==only)continue;G[b+x]=t}}};
  R(2,RD.sn0,598,RD.sn1,T.SIDE);R(2,RD.ss0,598,RD.ss1,T.SIDE);R(2,RD.w0,598,RD.w1,T.ROAD);R(2,RD.e0,598,RD.e1,T.ROAD);R(2,RD.m0,598,RD.m1,T.MEDIAN);
  XW.forEach(c=>R(c[0],RD.w0,c[1],RD.e1,T.CROSS));
  SOI.forEach(t=>{R(SX0,t,SX1,t+1,T.SIDE);R(SX0,t+8,SX1,t+9,T.SIDE)});R(CWX[0],CY0,CWX[1],EWY[1],T.SIDE);R(CEX[0],CY0,CEX[1],EWY[1],T.SIDE);/* ทางเท้าก่อน ถนนทับทีหลัง สี่แยกจึงเป็นถนน */
  SOI.forEach(t=>R(SX0,t+2,SX1,t+7,T.ROAD));R(CRX[0],CY0,CRX[1],EWY[1],T.ROAD);
  R(2,EWY[0],GX[0]-1,EWY[1],T.WALL);R(GX[1]+1,EWY[0],598,EWY[1],T.WALL);
  ROWS.forEach(r=>{for(let i=0;i<r.n;i++){const u=unit(r,i);R(u.x0,r.y0,u.x1,r.y1,T.LOT);R(u.x0,r.y0,u.x1,r.y0,T.FENCE);R(u.x0,r.y1,u.x1,r.y1,T.FENCE);R(u.x0,r.y0,u.x0,r.y1,T.FENCE);R(u.x1,r.y0,u.x1,r.y1,T.FENCE);R(u.hb[0],u.hb[1],u.hb[2],u.hb[3],T.BLDG);R(u.g0,u.fy,u.g1,u.fy,T.GATE)}});
  R(...CONDO.b,T.BLDG);R(...CONDO.d,T.DOOR);R(...CONDO.p,T.PLAZA);R(...GUARD,T.BLDG);
  R(...PZ,T.PLAZA);
  R(2,310,287,311,T.FENCE);R(286,310,287,598,T.FENCE);R(...PARK.in,T.GRASS);R(...PARK.gN,T.PATH);R(...PARK.gE,T.PATH);PATHS.forEach(a=>R(...a,T.PATH));R(...PARK.pl,T.PLAZA);
  TREES.forEach(p=>R(p[0],p[1],p[0]+1,p[1]+1,T.TREE,T.GRASS));
  R(312,310,598,311,T.FENCE);R(312,310,313,598,T.FENCE);R(...LOTA.in,T.GRAVEL);R(...LOTA.gW,T.GRAVEL);R(...LOTA.gN,T.GRAVEL);
  /* รอบ 209: ร้านสะดวกซื้อ รั้วแปลงก่อน แล้วลานหน้าร้าน ตัวอาคาร พื้นในร้าน ประตู เคาน์เตอร์ ชั้นวาง ตู้แช่ */
  {const P=STO.plot;R(P[0],P[1],P[0]+1,P[3],T.FENCE);R(P[2]-1,P[1],P[2],P[3],T.FENCE);R(P[0],P[3]-1,P[2],P[3],T.FENCE);R(...STO.fc,T.PLAZA);R(...STO.b,T.BLDG);R(...STO.in,T.FLOOR);R(...STO.door,T.SDOOR);R(...STO.cnt,T.COUNTER);STO.sh.forEach(a=>R(...a,T.SHELF));R(...STO.cool,T.COOLER);R(...STO.hot,T.COUNTER)}
  R(0,0,600,1,T.WALL);R(0,599,600,600,T.WALL);R(0,0,1,600,T.WALL);R(599,0,600,600,T.WALL);R(0,RD.sn0,1,RD.ss1,T.BARR);R(599,RD.sn0,600,RD.ss1,T.BARR);
  return G};
 const G=build();
 const fnv=a=>{let h=2166136261>>>0;for(let i=0;i<a.length;i+=3){h^=a[i];h=Math.imul(h,16777619)>>>0}return h};
 const SUM=fnv(G);let WALKN=0;for(let i=0;i<G.length;i++)if(WK[G[i]])WALKN++;
 const W9={n:0,fail:0,bfs:0,ms:0,sumT:0,sumOk:1};
 /* ---------- ช่วยอ่านกริด ---------- */
 const loc=(x,y)=>{const l=x-X0,t=y-Y0;return(l>=0&&t>=0&&l<N&&t<N)?[l,t]:null};
 const tileL=(l,t)=>(l>=0&&t>=0&&l<N&&t<N)?G[t*N+l]:T.WALL;
 const tileAt=(x,y)=>{const p=loc(x,y);return p?G[p[1]*N+p[0]]:-1};
 const dirTo=(dx,dy)=>{const i=((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;return DN[i]};
 const nearOf=(l,t,L)=>{let b=null,bd=1e9;L.forEach(p=>{const d=Math.hypot(p[0]-l,p[1]-t);if(d<bd){bd=d;b=p}});return b?'ทาง'+dirTo(b[0]-l,b[1]-t)+' ห่างประมาณ '+Math.max(1,Math.round(bd))+' ก้าว':''};
 const rowAt=(l,t)=>ROWS.find(r=>l>=r.x0&&l<=r.x1&&t>=r.y0&&t<=r.y1)||null;
 const plotAt=(l,t)=>{const r=rowAt(l,t);if(!r)return null;const i=Math.floor((l-r.x0)/r.w);return i<r.n?{r,u:unit(r,i)}:null};
 const hLab=k=>{try{const H=MW.sys.house;return H&&H.label?H.label(k):'บ้านลำดับที่ '+(k+1)}catch(e){return 'บ้าน'}};
 const soiOf=t=>{for(let i=0;i<4;i++){if(t>=SOI[i]&&t<=SOI[i]+9)return i+1}return 0};
 /* บ้านที่หน้าบ้านติดช่องนี้ (ทางเท้าหรือถนนในซอย) ครึ่งบนของซอยดูบ้านฝั่งเหนือ ครึ่งล่างดูบ้านฝั่งใต้ */
 const frontOf=(l,t)=>{const s=soiOf(t);if(!s)return null;const top=SOI[s-1],north=t<=top+4;const r=ROWS.find(q=>q.soi===s&&(north?(q.f==='S'&&q.y1===top-1):(q.f==='N'&&q.y0===top+10))&&l>=q.x0&&l<=q.x1);if(!r)return null;const i=Math.floor((l-r.x0)/r.w);return i<r.n?{r,u:unit(r,i)}:null};
 const inR=(l,t,a)=>l>=a[0]&&l<=a[2]&&t>=a[1]&&t<=a[3];
 /* ---------- ชื่อสิ่งที่ชน ---------- */
 const bumpTxt=(l,t,k,fl,ft)=>{try{const fo=Number.isFinite(fl)&&Number.isFinite(ft);/* fl ft = ช่องที่ยืน ไม่ส่งมาก็ได้ */
   if(k===T.BARR)return 'ชนแผงกั้นถนน ถนนเลียบเมืองช่วงต่อจากนี้ปิดไม่ให้คนเดิน รถยังวิ่งผ่านได้';/* รอบ 210: รถวิ่งเข้าออกผ่านแผงกั้น (ข้อตรวจ V210-1 ข้อ 7) */
   if(k===T.WALL){if(l<=1||l>=599||t<=1||t>=599)return 'ชนกำแพงสุดเขตย่านรื่นรมย์ ไปต่อไม่ได้';return 'ชนกำแพงหมู่บ้านรื่นรมย์ ประตูหมู่บ้านอยู่'+nearOf(l,t,[[299.5,284.5]])}
   if(k===T.MEDIAN){if(fo&&G[ft*N+fl]===T.CROSS)return 'ชนขอบเกาะกลางถนน เจ้ายืนอยู่บนทางม้าลายแล้ว เดินตรงขึ้นเหนือหรือลงใต้ตามทางม้าลายเพื่อข้ามถนน';/* บทเรียนรอบ 206: ยืนบนทางม้าลายแล้วก้าวข้างไปชนเกาะกลาง เดิมบอกให้ไปหาทางม้าลายที่อยู่ใต้เท้า */
    return 'ชนขอบเกาะกลางถนน ข้ามถนนได้ที่ทางม้าลาย ทางม้าลายที่ใกล้ที่สุดอยู่'+nearOf(l,t,XW.map(c=>[(c[0]+c[1])/2,t]))}
   if(k===T.SHELF)return 'ชนชั้นวางสินค้า เดินอ้อมไปตามช่องทางเดินระหว่างชั้น';
   if(k===T.COOLER)return 'ชนตู้แช่เครื่องดื่มและอาหาร';
   if(k===T.COUNTER)return inR(l,t,STO.hot)?'ชนโต๊ะเตาอุ่นอาหารและเครื่องทำน้ำร้อน':'ชนเคาน์เตอร์คิดเงิน';
   if(k===T.FENCE&&inR(l,t,STO.plot))return 'ชนรั้วข้าง'+STO.n;
   if(k===T.BLDG&&inR(l,t,STO.b))return 'ชนผนังกระจก'+STO.n+' ประตูอัตโนมัติอยู่'+nearOf(l,t,[[350.5,314]]);
   if(k===T.FENCE||k===T.GATE||k===T.LOT){const p=plotAt(l,t);if(p){const nm=hLab(p.u.k);if(k===T.GATE)return 'ประตูรั้ว'+nm+' ปิดล็อกอยู่ ยังเข้าไม่ได้';return 'ชนรั้ว'+nm}
    if(t>=310&&l<=287)return 'ชนรั้วเหล็กสวนสาธารณะรื่นรมย์ ทางเข้าสวนอยู่'+nearOf(l,t,[[149.5,310.5],[286.5,323.5]]);
    if(t>=310&&l>=312)return 'ชนรั้วลวดหนามที่ดินว่าง ทางเข้าอยู่'+nearOf(l,t,[[312.5,323.5],[449.5,310.5]]);return 'ชนรั้ว'}
   if(k===T.DOOR)return 'ประตูกระจกล็อบบี้'+CONDO.n+' ล็อกอยู่ ยืนหน้าประตูแล้วกด Enter สแกนลายนิ้วมือหรือกดกริ่งเรียกนิติบุคคล';
   if(k===T.BLDG){if(inR(l,t,CONDO.b))return 'ชนผนังกระจก'+CONDO.n+' ประตูล็อบบี้อยู่'+nearOf(l,t,[[489.5,89]]);if(inR(l,t,GUARD))return 'ชนผนังป้อมยามหมู่บ้านรื่นรมย์';const p=plotAt(l,t);return 'ชนผนัง'+(p?hLab(p.u.k):'อาคาร')}
   if(k===T.TREE)return 'ชนต้นไม้ใหญ่ในสวน เดินอ้อมไป';
   /* แนวพุ่มไม้: บอกตามช่องที่ยืน (fl ft ไม่ส่งมาก็ได้) ตรงที่เป็นทางตันบอกทางกลับ (บทเรียนรอบ 206: เดิมบอก "เดินอ้อมไป" ทุกที่ แต่ท้ายลานประตูมิติ สุดซอย หัวถนนรื่นรมย์ และริมลานคอนโดไม่มีทางอ้อม) */
   if(fo&&inR(fl,ft,PZ)&&t>ft)return 'ชนแนวพุ่มไม้ท้ายลานประตูมิติ ทางใต้ไปต่อไม่ได้ ถนนเลียบเมืองอยู่'+nearOf(fl,ft,[[fl,RD.ss1]]);
   if(fo&&soiOf(ft)&&(l<SX0||l>SX1))return 'สุดซอยรื่นรมย์ '+soiOf(ft)+' ทางตัน ถนนรื่นรมย์อยู่'+nearOf(fl,ft,[[299.5,ft]]);
   if(fo&&t<CY0&&l>=CWX[0]&&l<=CEX[1])return 'สุดถนนรื่นรมย์ทางเหนือ ทางตัน ซอยรื่นรมย์ 1 แยกไปได้ทั้งทางทิศตะวันตกและทางทิศตะวันออก';
   if(fo&&inR(fl,ft,CONDO.p))return 'ชนแนวพุ่มไม้ริมลานหน้าล็อบบี้'+CONDO.n+' ทางออกไปซอยรื่นรมย์ 2 อยู่ทางทิศใต้';
   return 'ชนแนวพุ่มไม้ เดินผ่านไม่ได้ เดินต่อไปตามทาง'}catch(e){MW.er('world','ชื่อสิ่งที่ชน',e);return 'ชนสิ่งกีดขวาง'}};
 /* ---------- การชน (เรียกจาก move ก่อนย้ายทุกก้าว และจากการเดินอัตโนมัติ) คืนข้อความเมื่อเดินไม่ได้ คืนค่าว่างเมื่อเดินได้ ---------- */
 const WAITM='\u0001',TW={on:0,x:0,y:0,t0:0,last:0,said:0,n:0};/* รอบ 212: ค่าที่ส่งกลับให้ตัวเดินของเกมรู้ว่ารอรถผ่าน (ไม่หยุดเดิน ไม่เล่นเสียงชน) */
 /* ---------- รอบ 212: ข้างในกับข้างนอกอาคารแยกกัน (ผู้บงการสั่ง 7 ธ.ค. 2569 11:34 "ร้านสะดวกซื้อมันมีเสียงภายนอกเข้ามา เสียงบรรยากาศก็เป็นเสียงภายนอก แล้วก็คนภายนอกก็เห็นคนข้างใน คนข้างในก็เห็นคนข้างนอก")
    ฝั่ง s = ในตัวอาคารร้านสะดวกซื้อ (STO.b) / c = ในคอนโด (ร่างของคนในคอนโดยืนบนช่องประตูล็อบบี้ซึ่งอยู่ในตัวอาคาร CONDO.b) / ว่าง = ข้างนอก
    MW.occ(x,y) = 0 เมื่อต้นเสียงอยู่คนละฝั่งกับผู้ฟัง: ตัวคำนวณเสียงตามตำแหน่ง (spOf) ของเกมไม่เล่น (เสียงเท้า เสียงการกระทำของผู้เล่นอื่น ชาวเมือง เสียงรอบตัว) และการแจ้งผู้เล่นเข้ามาใกล้ไม่นับ
    คอนโดเป็นห้องส่วนตัว คนในคอนโดไม่ได้ยินใครและไม่มีใครได้ยิน (ยกเว้นเสียงที่ตำแหน่งตัวเอง) / MW.ambF() ลูปบรรยากาศข้างนอกของเขต ในอาคารเหลือ 0.15 เท่า ทึบเหมือนลอดผนัง ---------- */
 const sideAt=(x,y)=>{const l=x-X0,t=y-Y0;if(inR(l,t,STO.b))return 's';if(inR(l,t,CONDO.b))return 'c';return ''};
 const meSide=()=>{try{const HM=MW.sys.home;if(HM&&HM.inB&&HM.inB())return 'c'}catch(e){}return sideAt(S.x,S.y)};
 const occ=(x,y)=>{try{if(!MW.inMw||!Number.isFinite(x)||!Number.isFinite(y))return 1;if(x===S.x&&y===S.y)return 1;const a=meSide(),b=sideAt(x,y);if(a==='c'||b==='c')return 0;return a===b?1:0}catch(e){return 1}};
 /* ---------- รอบ 216 (ผู้บงการสั่ง 11 ธ.ค. 2569 "เข้าเซเว่นให้แท็บได้แต่ของที่อยู่ในเซเว่น ออกมานอกเซเว่นแท็บได้แต่สิ่งที่อยู่ด้านนอก"):
    ปุ่ม Tab และ Shift Tab ในโลกปัจจุบัน เลื่อนเลือกสิ่งรอบตัวทีละอย่าง (ตู้ เคาน์เตอร์ ป้าย และสถานที่ เช่น ลานหน้าร้าน ทางม้าลาย ปากซอย) ในระยะ 39 ก้าว เรียงจากใกล้ไปไกล เฉพาะฝั่งเดียวกับผู้เล่น (MW.occ)
    เลือกแล้วล็อกเป็นเป้าหมายเดินอัตโนมัติ (ตัวเดียวกับปุ่ม M) กด N ถามทิศ กด Shift N เดินไปเอง / ในคอนโดใช้เมนูของคอนโด (ระบบบ้าน) ---------- */
 const TB={sel:null,n:0,err:0};
 const tabList=()=>{try{const z=zoneAt(S.x,S.y);if(!z)return [];const seen={};return W.filter(w=>{if(!w||!(w.npc||w.mw)||!w.n||w.z!==z.id||!Number.isFinite(w.x)||!Number.isFinite(w.y))return false;if(!(Math.hypot(w.x-S.x,w.y-S.y)<=39)||!(occ(w.x,w.y)>0))return false;const k=w.n+'@'+w.x+','+w.y;if(seen[k])return false;seen[k]=1;return true}).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))}catch(e){return []}};
 const tab=d=>{try{if(!MW.inMw||mode!=='play')return false;const HM=MW.sys.home;if(HM&&HM.inB&&HM.inB())return false;const L=tabList();TB.n++;
   if(!L.length){TB.sel=null;MW.tell('รอบตัวในระยะ 39 ก้าวไม่มีอะไรให้เลือก',1);return true}
   let i=L.indexOf(TB.sel);i=i<0?(d<0?L.length-1:0):(i+(d<0?-1:1)+L.length)%L.length;const w=L[i];TB.sel=w;goal=w;walk=false;
   MW.tell('ที่ '+(i+1)+' จาก '+L.length+' '+String(w.n).replace(/ \(กด.*$/,'')+' '+rel(w.x-S.x,w.y-S.y)+' ล็อกเป็นเป้าหมายแล้ว กด Shift N เดินไปเอง',1);return true}catch(e){TB.err++;MW.er('world','ปุ่ม Tab',e);return false}};
 const indoorNow=()=>{try{if(!MW.inMw)return false;const SH=MW.sys.shop,HM=MW.sys.home;return !!(SH&&SH.inStore&&SH.inStore())||!!(HM&&HM.indoor&&HM.indoor())}catch(e){return false}};
 const ambF=()=>indoorNow()?.15:1;
 const blk=(nx,ny,fx,fy)=>{try{const p=loc(nx,ny);if(!p)return '';const z=zoneAt(nx,ny);if(!z||!z.mw)return '';const l=p[0],t=p[1],k=G[t*N+l];
   const f=loc(fx,fy);if(f&&!WK[G[f[1]*N+f[0]]])return '';/* ยืนอยู่ในสิ่งกีดขวาง (เซฟเก่าหรือพิกัดผิด) ออกได้เสมอ กันติดถาวร */
   if(!WK[k])return bumpTxt(l,t,k,f?f[0]:NaN,f?f[1]:NaN);
   if(f&&l!==f[0]&&t!==f[1]){const a=G[f[1]*N+l],b=G[t*N+f[0]];if(!WK[a]||!WK[b])return 'ทางแคบ เดินเฉียงผ่านมุม'+TN[!WK[a]?a:b]+'ไม่ได้ เดินตรงก่อน'}
   /* รอบ 210: ช่องที่มีตัวรถอยู่ (รถจอดหรือรถกำลังวิ่งผ่าน) ก้าวเข้าไปไม่ได้ ถามระบบจราจร */
   const TF9=MW.sys.traffic;if(TF9&&typeof TF9.occ==='function'){const u=TF9.occ(nx,ny);if(u){
    /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:34 ทำเรื่องค้างของจราจรให้เสร็จ ข้อค้าง 31.45 ข้อ 2): เดินอัตโนมัติ (กด M) แล้วรถวิ่งผ่านช่องข้างหน้า รอรถผ่านแล้วเดินต่อเอง ไม่หยุดเดิน ไม่ชน รอได้ไม่เกิน 20 วินาที เกินแล้วหยุดตามเดิม */
    try{if(typeof walk!=='undefined'&&walk===true&&goal){const now=Date.now();if(!(TW.on&&TW.x===S.x&&TW.y===S.y&&now-TW.last<1500))Object.assign(TW,{on:1,x:S.x,y:S.y,t0:now,said:0});TW.last=now;window.__MWWAIT=now;if(now-TW.t0<20000){if(!TW.said){TW.said=1;TW.n++;MW.tell('รอ'+u.P.th+'ผ่านก่อน แล้วเดินต่อเอง')}return WAITM}TW.on=0}}catch(e){}
    return TF9.bumpTxt(u)}}
   return ''}catch(e){MW.er('world','ตรวจการชน',e);return ''}};
 /* ---------- ตัวหาเส้นทาง (ค้นกว้างบนกริดทั้งเขต) ---------- */
 const DIR=new Uint8Array(N*N);let QQ=null;
 /* ช่องทางรถของถนนเลียบเมือง (ไม่รวมทางม้าลาย) เดินอัตโนมัติไม่เดินบนช่องนี้ ข้ามถนนบนทางม้าลายเท่านั้น (บทเรียนรอบ 206: เดิมตัดมุมลงช่องทางรถข้างทางม้าลาย) */
 const lane=c=>{const t=(c-c%N)/N;return G[c]===T.ROAD&&t>=RD.w0&&t<=RD.e1};
 const bfs=(si,isT,av)=>{const t0=Date.now();DIR.fill(0);if(!QQ)QQ=new Int32Array(WALKN+16);let h=0,tl=0;QQ[tl++]=si;DIR[si]=9;let hit=-1;
  while(h<tl){const c=QQ[h++];if(isT(c)){hit=c;break}const cx=c%N,cy=(c-cx)/N;
   for(let d=0;d<8;d++){const nx=cx+DX[d],ny=cy+DY[d];if(nx<0||ny<0||nx>=N||ny>=N)continue;const ni=ny*N+nx;if(DIR[ni]||!WK[G[ni]]||(av&&lane(ni)))continue;
    if(DX[d]&&DY[d]&&(!WK[G[cy*N+nx]]||!WK[G[ny*N+cx]]))continue;DIR[ni]=d+1;if(tl<QQ.length)QQ[tl++]=ni}}
  W9.bfs++;W9.ms=Date.now()-t0;return{hit,seen:tl}};
 const back=(si,e)=>{const P=[];let c=e,g=0;while(c!==si&&g++<N*N){const d=DIR[c]-1;if(d<0||d>7)return null;P.push(d);c=c-(DY[d]*N+DX[d])}P.reverse();return P};
 /* หาเส้นทางที่ไม่เหยียบช่องทางรถก่อน ไม่พบ (หรือเริ่มหรือจบบนช่องทางรถ) จึงใช้ทุกช่องที่เดินได้ */
 const path=(sl,st,gl,gt)=>{const si=st*N+sl,gi=gt*N+gl,gw=WK[G[gi]],isT=c=>gw?c===gi:(Math.max(Math.abs(c%N-gl),Math.abs(Math.floor(c/N)-gt))<=1&&c!==si);const av=!lane(si)&&!(gw&&lane(gi));let r=av?bfs(si,isT,1):null;if(!r||r.hit<0)r=bfs(si,isT,0);return r.hit<0?null:back(si,r.hit)};
 const next=g=>{try{if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y)||!MW.zone(S.x,S.y))return null;const gp=loc(g.x,g.y),sp=loc(S.x,S.y);if(!gp||!sp)return null;
   const gk=gp[0]+','+gp[1],pk=sp[0]+','+sp[1];
   if(Array.isArray(g.mwP)&&g.mwG===gk&&g.mwK===pk&&g.mwP.length){const d=g.mwP[0];if(!blk(S.x+DX[d],S.y+DY[d],S.x,S.y)){g.mwP.shift();g.mwK=(sp[0]+DX[d])+','+(sp[1]+DY[d]);return[DX[d],DY[d]]}}
   const P=path(sp[0],sp[1],gp[0],gp[1]);g.mwG=gk;if(!P){g.mwP=null;W9.fail++;return null}g.mwP=P;if(!P.length)return null;const d=P.shift();g.mwK=(sp[0]+DX[d])+','+(sp[1]+DY[d]);W9.n++;return[DX[d],DY[d]]}catch(e){MW.er('world','หาเส้นทาง',e);return null}};
 /* ---------- พื้นใต้เท้า (เรียกจากฟังก์ชันต้นฉบับ surfAt) ---------- */
 const surf=(x,y)=>{try{const p=loc(x,y);if(!p)return '';const k=G[p[1]*N+p[0]];return WK[k]?SF[k]:'mws'}catch(e){return ''}};
 /* ---------- ที่อยู่ (เรียกจากฟังก์ชันต้นฉบับ whereTxt ใช้ตอนกด R) ---------- */
 const where=(x,y)=>{try{const p=loc(x,y);if(!p)return '';const l=p[0],t=p[1],k=G[t*N+l];let d='';
   if(t>=RD.sn0&&t<=RD.ss1){if(k===T.CROSS){const c=XW.find(q=>l>=q[0]&&l<=q[1]);d='บนทางม้าลาย'+(c?c[2]:'')+' ข้ามถนนเลียบเมือง'}
    else if(t<=RD.sn1)d='ทางเท้าฝั่งเหนือของถนนเลียบเมือง'+(l>=GX[0]&&l<=GX[1]?' หน้าประตูหมู่บ้านรื่นรมย์':' ริมกำแพงหมู่บ้านรื่นรมย์');
    else if(t>=RD.ss0)d='ทางเท้าฝั่งใต้ของถนนเลียบเมือง'+(l<=287?' ริมรั้วสวนสาธารณะ':l<=311?' หน้าลานประตูมิติ':' ริมรั้วที่ดินว่าง');
    else d='กลางถนนเลียบเมือง ช่องทางขาไป'+(t<=RD.w1?'ทางตะวันออก':'ทางตะวันตก')+' ระวังรถ'}/* รอบ 207: ชิดซ้ายแบบประเทศไทย */
   else if(t>=EWY[0]&&t<=EWY[1])d='ประตูหมู่บ้านรื่นรมย์';
   else if(t<EWY[0]){const s=soiOf(t),cen=l>=CWX[0]&&l<=CEX[1];
    if(inR(l,t,CONDO.p))d='ลานหน้าล็อบบี้'+CONDO.n;
    else if(s&&cen)d='สี่แยกถนนรื่นรมย์กับซอยรื่นรมย์ '+s;
    else if(s){const top=SOI[s-1],fr=frontOf(l,t);d=(k===T.ROAD?'ถนนในซอยรื่นรมย์ '+s:'ทางเท้าซอยรื่นรมย์ '+s+(t<=top+4?' ฝั่งเหนือ':' ฝั่งใต้'))+(fr?' หน้า'+hLab(fr.u.k):'')}
    else if(cen){let a=0;for(let i=0;i<4;i++)if(t>SOI[i]+9)a=i+1;d='ถนนรื่นรมย์ ถนนกลางหมู่บ้าน'+(l<=CWX[1]?' ทางเท้าฝั่งตะวันตก':l>=CEX[0]?' ทางเท้าฝั่งตะวันออก':'')+(a>=4?' ระหว่างซอยรื่นรมย์ 4 กับประตูหมู่บ้าน':' ระหว่างซอยรื่นรมย์ '+a+' กับซอย '+(a+1))}
    else d='ในหมู่บ้านรื่นรมย์'}
   else if(inR(l,t,PZ))d='ลานประตูมิติ ริมถนนเลียบเมืองฝั่งใต้';
   else if(inR(l,t,STO.fc))d='ลานหน้า'+STO.n+' ริมถนนเลียบเมืองฝั่งใต้ ประตูอัตโนมัติอยู่ทางทิศใต้';
   else if(inR(l,t,STO.b)){const a=STO.sh.findIndex(q=>t>q[3]&&t<=q[3]+4&&l>=q[0]-1&&l<=q[2]+1);
    d=STO.n+' ด้านใน'+(k===T.SDOOR?' ตรงประตูกระจกอัตโนมัติ':inR(l,t,STO.staff)?' หลังเคาน์เตอร์ ที่ยืนของพนักงาน':(t>=320&&t<=321&&l<=343)?' หน้าเคาน์เตอร์คิดเงิน':l>=367?' ทางเดินหน้าตู้แช่':l<=330&&t>=329?' มุมเตาอุ่นอาหารและน้ำร้อน':(t>=324&&t<=327&&l>=344)?' ทางเดินระหว่างชั้นวางสินค้าแถวที่ 1 กับ 2':a>=1?' ทางเดินระหว่างชั้นวางสินค้าแถวที่ '+(a+1)+(a<2?' กับ '+(a+2):' กับผนังหลังร้าน'):' ทางเดินในร้าน')}
   else if(l<=287)d=PARK.n+(k===T.PLAZA?' ลานกลางสวน':k===T.PATH?' บนทางเดินในสวน':' บนสนามหญ้า');
   else if(l>=312)d=LOTA.n;
   return d?'อยู่ที่'+d+' '+ZN:''}catch(e){MW.er('world','บอกที่อยู่',e);return ''}};
 /* ---------- เขต และจุดในโลก ---------- */
 const ZO={id:ZID,n:ZN,r:[X0,Y0,X0+N-1,Y0+N-1],b:0,safe:1,min:0,mw:1};
 const zPut=()=>{const z=Z.find(q=>q.id===ZID);if(!z){Z.push(ZO);return 1}let f=0;if(z.mw!==1){z.mw=1;f++}if(z.safe!==1){z.safe=1;f++}if(z.b!==0){z.b=0;f++}if(z.min!==0){z.min=0;f++}return f};
 const PT=[];const pt=(n,l,t,ty)=>{const w={z:ZID,n,x:X0+l,y:Y0+t,mw:1};if(ty){w.npc=ty;w.fk=1;w.obj=1}PT.push(w);return w};/* fk = เดินผ่านได้ (เป็นสิ่งของบนลาน ไม่ใช่คนยืนขวาง) obj = สิ่งของ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ */
 pt('ประตูมิติกลับหมู่บ้านลำธารใส (กด Enter)',PORTAL[0],PORTAL[1],'mwgc');
 pt('ป้ายแผนที่ย่านรื่นรมย์ (กด Enter ฟังว่าย่านนี้มีอะไร)',306,327,'mwsign');
 pt('ป้ายประกาศขายที่ดินว่าง (กด Enter อ่าน)',449,314,'mwlot');
 /* รอบ 207: เอาโต๊ะแลกเงินตราโลกผู้ฝึกตนออก (ผู้บงการสั่ง 6 ธ.ค. 2569 โลกมนุษย์ไม่มีของที่เกี่ยวกับเทพเซียน ไม่มีตู้หรือโต๊ะแลกเงิน) ตัวตรวจรอบ 100 ไม่นับเขตของโลกมนุษย์แล้ว */
 pt('ทางม้าลายฝั่งตะวันตก ข้ามถนนเลียบเมืองไปสวนสาธารณะ',149,288);
 pt('ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์',299,288);
 pt('ทางม้าลายฝั่งตะวันออก ข้ามถนนเลียบเมืองไปที่ดินว่าง',449,288);
 pt('ประตูหมู่บ้านรื่นรมย์และป้อมยาม',306,282);
 SOI.forEach((s,i)=>pt('ปากซอยรื่นรมย์ '+(i+1),290,s+9));
 pt('แถวทาวน์เฮาส์ ซอยรื่นรมย์ 2',450,109);
 pt('ลานหน้าล็อบบี้'+CONDO.n,490,93);
 pt('ประตูล็อบบี้'+CONDO.n+' (กด Enter เข้าคอนโด)',489,89,'mwcondo');/* รอบ 211: คอนโดเปิดให้เช่า (homeSystem.js) */
 pt('ทางเข้าสวนสาธารณะรื่นรมย์ ฝั่งถนน',149,312);
 pt('ลานกลางสวนสาธารณะรื่นรมย์',150,455);
 pt('ที่ดินว่างรอขาย ลานกรวด',455,420);
 /* รอบ 209: ร้านสะดวกซื้อ งาน และการออกกำลังกาย (ชนิดจุดลงท้ายด้วยชื่อระบบเจ้าของ: ร้าน งาน ชีวิตประจำวัน) จุดที่กด Enter ได้ห่างกันอย่างน้อย 3.2 ก้าว */
 pt('ลานหน้า'+STO.n+' ประตูอัตโนมัติอยู่ทางทิศใต้',350,312);
 pt('เคาน์เตอร์คิดเงิน '+STO.n+' (กด Enter จ่ายเงิน)',336,320,'mwcash');
 pt('ตู้แช่เครื่องดื่ม (กด Enter เลือกเครื่องดื่ม)',371,324,'mwcool');
 pt('ตู้แช่ข้าวกล่องพร้อมทาน (กด Enter เลือก)',371,334,'mwmeal');
 pt('ชั้นขนมปัง ขนม ผลไม้ และบะหมี่ถ้วย (กด Enter เลือก)',355,325,'mwshelf');
 pt('มุมน้ำร้อนสำหรับบะหมี่ถ้วย (กด Enter)',329,333,'mwhot');
 pt('ป้ายรับสมัครงานและจุดรับงานส่งของ (กด Enter)',346,316,'mwjob');
 pt('หลังเคาน์เตอร์ ที่ยืนพนักงานแคชเชียร์ (กด Enter)',336,316,'mwstaff');
 pt('ป้ายรับคนเก็บขยะ หน้าทางเข้าสวนสาธารณะ (กด Enter)',153,318,'mwpark');
 pt('ทางเดินรอบสวน จุดเริ่มเดินออกกำลังกาย (กด Enter ฟังวิธี)',146,347,'mwlap');
 pt('ม้านั่งในสวน ริมลานกลางสวน (กด Enter นั่งพัก)',130,445,'mwbench');
 [['ตะวันตกเฉียงเหนือ',0],['ตะวันออกเฉียงเหนือ',1],['ตะวันออกเฉียงใต้',2],['ตะวันตกเฉียงใต้',3]].forEach(c=>pt('ทางเดินรอบสวน มุม'+c[0],LOOP[c[1]][0],LOOP[c[1]][1]));
 pt('ลานออกกำลังกายในสวน (กด Enter เลือกท่า)',170,475,'mwfit');
 /* พื้นตั้งต้นของเขต (ตัวตรวจพื้นของรอบ 15 ต้องการชื่อพื้นของทุกเขต) ช่องจริงใช้พื้นตามกริดผ่าน surfAt */
 const fzPut=()=>{try{const F=window.__FZ77=window.__FZ77||{};if(F[ZID]!=='mws'){F[ZID]='mws';return 1}}catch(e){}return 0};
 const PTP=PT.map(w=>[w.x,w.y,w.z,w.n]);/* สำเนาตำแหน่งตอนเริ่ม ให้ตัวซ่อมคืนค่า */
 const ptPut=()=>{let f=0;PT.forEach((w,i)=>{if(!W.includes(w)){W.push(w);f++}const q=PTP[i];if(w.x!==q[0]||w.y!==q[1]||w.z!==q[2]||w.n!==q[3]){w.x=q[0];w.y=q[1];w.z=q[2];w.n=q[3];f++}});return f};
 /* ---------- ค้นทั่วทั้งเขตจากจุดมาถึง (ตัวตรวจตอนเริ่ม) ---------- */
 const reach=()=>{const si=ARR[1]*N+ARR[0];const r=bfs(si,()=>false);const no=PT.filter(w=>{const p=loc(w.x,w.y);return !p||!DIR[p[1]*N+p[0]]}).map(w=>w.n);return{seen:r.seen,walk:WALKN,pocket:WALKN-r.seen,no,ms:W9.ms}};
 /* ยืนในสิ่งกีดขวาง: หาช่องเดินได้ที่ใกล้ที่สุด */
 const unstick=()=>{const sp=loc(S.x,S.y);if(!sp)return false;const si=sp[1]*N+sp[0];if(WK[G[si]])return false;let best=-1,bd=1e9;for(let r=1;r<=12&&best<0;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const l=sp[0]+dx,t=sp[1]+dy;if(l<0||t<0||l>=N||t>=N||!WK[G[t*N+l]])continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=t*N+l}}}
  if(best<0){const r=bfs(si,c=>!!WK[G[c]]&&c!==si);best=r.hit}if(best<0)return false;posAllow();S.x=X0+best%N;S.y=Y0+Math.floor(best/N);posNote();walk=false;try{say('เจ้ายืนติดอยู่ในสิ่งกีดขวาง ย้ายออกมายืนที่ทางเดินใกล้ที่สุดแล้ว')}catch(e){}return true};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;/* กฎหมวด 31 ข้อ 31.7 ข้อ 5 */
 let sumT=0;
 MW.reg('world',{X0,Y0,N,ZID,ZN,T,G,WK,SF,TN,RD,XW,SOI,ROWS,unit,CONDO,GUARD,PZ,PARK,LOTA,STO,LOOP,inR,PORTAL,ARR,PT,W9,SUM,WALKN,
  blk,next,path,lane,surf,where,tileAt,tileL,plotAt,frontOf,rowAt,bumpTxt,reach,unstick,loc,build,zPut,ptPut,dirTo,
  sideAt,meSide,occ,indoorNow,ambF,TW,WAITM,
  init:()=>{zPut();ptPut();fzPut();MW.blk=blk;MW.next=next;MW.surf=surf;MW.where=where;MW.occ=occ;MW.ambF=ambF;window.__MWTAB=tab},tab,tabList,TB,
  enter:()=>{try{if(goal&&goal.mwP)goal.mwP=null}catch(e){}},
  leave:()=>{try{if(goal&&goal.mwP)goal.mwP=null}catch(e){}},
  dgh:is=>{try{const r=reach();if(r.no.length)is.push('โลกปัจจุบัน แผนที่: ที่หมายที่เดินไปไม่ถึงจากจุดมาถึง '+r.no.join(' / '));if(r.pocket)is.push('โลกปัจจุบัน แผนที่: มีช่องที่เดินได้แต่ถูกตัดขาดจากจุดมาถึง '+r.pocket+' ช่อง')}catch(e){is.push('โลกปัจจุบัน แผนที่: ตัวค้นเส้นทางตอนเริ่มพัง '+e.message)}}});
 MW.rule('w_zone','เขตหมู่บ้านรื่นรมย์อยู่ในตารางเขต ป้ายเขตปลอดภัยและป้ายโลกปัจจุบันครบ',()=>{const z=Z.find(q=>q.id===ZID);return !!z&&z.mw===1&&z.safe===1&&z.b===0&&z.min===0&&Array.isArray(z.r)&&z.r.length===4&&z.r.every((v,i)=>v===ZO.r[i])},()=>{zPut()},{sys:'world'});
 MW.rule('w_fz','พื้นตั้งต้นของเขตหมู่บ้านรื่นรมย์',()=>!!window.__FZ77&&window.__FZ77[ZID]==='mws',()=>{fzPut()},{sys:'world'});
 MW.rule('w_wait','ตัวเดินอัตโนมัติของเกมเป็นรุ่นที่รอรถผ่านได้โดยตัวกันเดินวนไม่สั่งหยุด',()=>typeof awHist==='undefined'||!Array.isArray(awHist)||!awHist.length||window.__MWWG===1,()=>{},{sys:'world'});/* รอบ 216: ตัวเดินต้นฉบับ (แก้ในไฟล์เกมโดยตัวสร้าง) ตั้ง window.__MWWG ก่อนจดตำแหน่งลง awHist ทุกจังหวะ ถ้า awHist มีตำแหน่งแต่ไม่มีเครื่องหมาย แปลว่าไฟล์เกมเป็นตัวเดินรุ่นเก่าที่รอรถเกินครึ่งวินาทีแล้วหยุดกลางทาง (ซ่อมเองไม่ได้ ต้องสร้างเกมใหม่ จึงรายงานอย่างเดียว) */
 MW.rule('w_tab','ปุ่ม Tab ของโลกปัจจุบัน (เลื่อนเลือกสิ่งรอบตัวฝั่งเดียวกับผู้เล่น) ชี้มาที่ระบบแผนที่',()=>window.__MWTAB===tab,()=>{window.__MWTAB=tab},{sys:'world'});/* สิ่งที่เลือกค้างไว้แล้วผู้เล่นเดินข้ามประตูไปอีกฝั่ง: กด Tab ครั้งถัดไปเริ่มนับใหม่จากสิ่งที่ใกล้ที่สุดของฝั่งที่ยืนอยู่ */
 MW.rule('w_occ','ตัวแยกข้างในกับข้างนอกอาคาร (MW.occ) และตัวหรี่บรรยากาศข้างนอกในอาคาร (MW.ambF) ชี้มาที่ระบบแผนที่',()=>MW.occ===occ&&MW.ambF===ambF,()=>{MW.occ=occ;MW.ambF=ambF},{sys:'world'});
 MW.rule('w_api','ช่องการชน ตัวหาเส้นทาง พื้น และที่อยู่ ชี้มาที่ระบบแผนที่',()=>MW.blk===blk&&MW.next===next&&MW.surf===surf&&MW.where===where,()=>{MW.blk=blk;MW.next=next;MW.surf=surf;MW.where=where},{sys:'world'});
 MW.rule('w_grid','กริดของหมู่บ้านรื่นรมย์ไม่เปลี่ยนระหว่างเล่น',()=>{const n=Date.now();if(n-sumT>30000){sumT=n;W9.sumOk=fnv(G)===SUM?1:0}return W9.sumOk===1},()=>{G.set(build());W9.sumOk=fnv(G)===SUM?1:0;sumT=Date.now()},{sys:'world'});
 MW.rule('w_pt','จุดในโลกของหมู่บ้านรื่นรมย์อยู่ครบและอยู่ที่เดิม',()=>PT.every((w,i)=>w.x===PTP[i][0]&&w.y===PTP[i][1]&&w.z===PTP[i][2]&&w.n===PTP[i][3]&&W.includes(w)),()=>{ptPut()},{sys:'world'});
 MW.rule('w_pos','ผู้เล่นยืนบนช่องที่เดินได้ในโลกปัจจุบัน',()=>{const sp=loc(S.x,S.y);return !sp||!MW.zone(S.x,S.y)||!!WK[G[sp[1]*N+sp[0]]]},()=>{unstick()},{sys:'world',g:3000});
 MW.rule('w_size','เขตกว้างยาวไม่ต่ำกว่า 500 ช่อง พิกัดบวกทุกจุด',()=>N>=500&&X0>=0&&Y0>=0&&ZO.r.every(v=>v>=0),null,{sys:'world',s:1});
 MW.rule('w_dest','ที่หมายทุกจุดอยู่บนช่องที่เดินได้ ไม่อยู่ในตัวอาคาร ชื่อถูกต้อง',()=>PT.every(w=>{const p=loc(w.x,w.y);return !!p&&!!WK[G[p[1]*N+p[0]]]&&typeof w.n==='string'&&w.n.trim().length>0&&!BAD.test(w.n)}),null,{sys:'world',s:1});
 MW.rule('w_npcgap','จุดที่คุยได้ไม่ชิดกันเกินไป',()=>PT.filter(w=>w.npc).every((a,i,L)=>L.every((b,j)=>i===j||Math.hypot(a.x-b.x,a.y-b.y)>=3.2)),null,{sys:'world',s:1});
 MW.rule('w_walk','จุดมาถึงและประตูมิติอยู่บนช่องที่เดินได้',()=>!!WK[tileL(ARR[0],ARR[1])]&&!!WK[tileL(PORTAL[0],PORTAL[1])],null,{sys:'world',s:1});
 MW.rule('w_surf','ช่องที่เดินได้ทุกชนิดมีชื่อพื้น',()=>[T.ROAD,T.SIDE,T.CROSS,T.GRASS,T.GRAVEL,T.PATH,T.PLAZA,T.FLOOR,T.SDOOR].every(k=>!!SF[k])&&TN.length===NT&&TN.every(x=>typeof x==='string'&&!!x),null,{sys:'world',s:1});
 /* รอบ 209: ร้านสะดวกซื้อเป็นห้องจริง เข้าได้ทางประตูอัตโนมัติทางเดียว ผนังรอบด้านปิดสนิท พื้นในร้านเดินถึงกันหมด (ตัวค้นตอนเริ่มตรวจช่องที่ถูกตัดขาดอยู่แล้ว) */
 MW.rule('w_store','ร้านสะดวกซื้อมีผนังรอบด้าน เข้าได้ทางประตูอัตโนมัติด้านเหนือทางเดียว',()=>{const b=STO.b;let door=0;for(let x=b[0];x<=b[2];x++){const a=tileL(x,b[1]),c=tileL(x,b[3]);if(a===T.SDOOR)door++;else if(a!==T.BLDG)return false;if(c!==T.BLDG)return false}for(let y=b[1];y<=b[3];y++){if(tileL(b[0],y)!==T.BLDG||tileL(b[2],y)!==T.BLDG)return false}return door===STO.door[2]-STO.door[0]+1&&tileL(STO.door[0],b[1]-1)===T.PLAZA&&tileL(STO.door[0],b[1]+1)===T.FLOOR},null,{sys:'world',s:1});
 MW.rule('w_loop','มุมทางเดินรอบสวนทั้ง 4 มุมอยู่บนทางเดินในสวน',()=>LOOP.length===4&&LOOP.every(p=>tileL(p[0],p[1])===T.PATH),null,{sys:'world',s:1});
 /* ประตูมิติกลับและป้ายบนลานเป็นจุดที่เดินผ่านได้ (fk) ตัวตรวจยืนทับของเกมต้องไม่นับ (บั๊ก B206-08 แก้ที่ตัวตรวจต้นฉบับ) */
 MW.rule('w_ovl','ตัวตรวจยืนทับของเกมไม่นับจุดที่เดินผ่านได้ ประตูมิติกลับ และป้าย',()=>{const f=CHK.find(g=>/ผู้เล่นยืนทับ/.test(String(g)));return !!f&&String(f).indexOf('!w.fk')>=0},null,{sys:'world',s:1});
})()}catch(e){console.error('R206 world',e);try{bugLog('รอบ 206','แผนที่โลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('world','ตั้งไฟล์',e)}catch(x){}}
