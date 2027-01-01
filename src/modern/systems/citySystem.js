/* ===== รอบ 210 โลกปัจจุบัน ไฟล์ src/modern/systems/citySystem.js ผังเมือง กรุงเทพมหานคร (กฎหมวด 31 ส่วนเพิ่มรอบ 210 และสัญญาแกนกลางรอบ 210 ข้อ 3 ถึง 5)
   ส่วนที่ 1 (จราจรบนถนนเดิม ใบออกแบบ J210-1 ข้อ 3.1): กราฟถนน RG ของเขต mw1 ที่มีอยู่แล้ว ไม่เพิ่มถนน ไม่เปลี่ยนกริด
     ช่องทาง 22 ช่อง: ถนนเลียบเมือง 4 ช่อง (ขาไปตะวันออก ช่องซ้าย mE0 ช่องขวา mE1 / ขาไปตะวันตก ช่องขวา mW1 ช่องซ้าย mW0) ถนนรื่นรมย์ 2 ช่อง (vN ขึ้นเหนือ vS ลงใต้)
     ซอยรื่นรมย์ 1 ถึง 4 ซอยละ 4 ช่อง (ฝั่งตะวันตก ขาออก s?wo ขาเข้า s?wi / ฝั่งตะวันออก ขาออก s?eo ขาเข้า s?ei) ขับชิดซ้ายแบบประเทศไทย
     ถนนเลียบเมืองต่อออกไปนอกเขตข้างละ 150 เมตร (แผงกั้นที่ขอบเขตกันคนเดิน ถนนจริงวิ่งต่อ) ใช้ให้เสียงรถค่อยๆ เข้ามาและค่อยๆ ออกไป และให้แถวรถติดจากไฟแดงนอกเขตยาวเข้ามาได้
     ทางรถเข้าออกหมู่บ้านข้ามทางเท้าฝั่งเหนือของถนนเลียบเมืองหน้าประตูหมู่บ้าน (กริดยังเป็นทางเท้า ตัวตรวจ cy_rg ยอมเฉพาะช่วงนี้)
   ตัวช่วยร่วม: h32 แฮชจำนวนเต็ม 32 บิต (ทุกเครื่องได้ค่าเดียวกัน ใช้ตัดสินว่ารถคันไหนเกิดวินาทีไหน) rng ตัวสุ่มจากเมล็ด GEN เลขรุ่นของตัวสร้าง
   พิกัดในตารางเป็นพิกัดในเขต (0 ถึง 600) แปลงเป็นพิกัดโลกด้วย X0 Y0 ของระบบแผนที่ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const GEN=1;
 /* แฮชผสมบิตแบบ lowbias32 ของ Chris Wellons (hash-prospector สาธารณสมบัติ Unlicense) ข้อความแปลงด้วย FNV-1a ก่อน ใช้เลขจำนวนเต็มล้วน ทุกเครื่องได้ค่าเดียวกัน */
 const mix=x=>{x>>>=0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return x>>>0};
 const fnvS=s=>{let h=2166136261>>>0;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h};
 const num=a=>typeof a==='number'?(Number.isFinite(a)?(a%4294967296+4294967296)%4294967296:0):fnvS(a);
 const h32=(a,b,c)=>mix(mix(mix(num(a)^0x9e3779b9)^num(b===undefined?0:b))^num(c===undefined?0:c));
 /* ตัวสุ่มจากเมล็ด mulberry32 (bryc/code สาธารณสมบัติ) */
 const rng=seed=>{let a=num(seed)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 const Wd=()=>MW.sys.world;
 /* ---------- กราฟถนนของเขต mw1 (ใบออกแบบ J210-1 ข้อ 3.1) ---------- */
 const EXT=150,MX0=-EXT,MX1=600+EXT;/* ช่วงเสมือนนอกเขต */
 const SOIT=[30,100,170,240];
 const lane={};const order=[];
 /* L(รหัส ถนน ชื่อ ชั้นถนน จุดเริ่ม จุดจบ แถบช่องที่ถือว่าอยู่ในช่องทาง [x0,y0,x1,y1] ฝั่งทิศ (carr) ช่องคู่ข้างทิศเดียวกัน ลักษณะปลาย) */
 const L=(id,road,name,cls,ax,ay,bx,by,band,carr,pair,end,kerb)=>{const len=Math.abs(bx-ax)+Math.abs(by-ay),dx=Math.sign(bx-ax),dy=Math.sign(by-ay);
  const o={id,road,name,cls,ax,ay,bx,by,len,dx,dy,band,carr,pair:pair||'',end:end||{kind:'exit'},kerb:kerb?1:0,xw:[]};lane[id]=o;order.push(id);return o};
 L('mE0','main','ถนนเลียบเมือง ขาไปตะวันออก ช่องซ้าย','main',MX0,291,MX1,291,[MX0,290,MX1,293],'E','mE1',{kind:'exit'},1);
 L('mE1','main','ถนนเลียบเมือง ขาไปตะวันออก ช่องขวา','main',MX0,295,MX1,295,[MX0,293,MX1,296],'E','mE0',{kind:'exit'},0);
 L('mW1','main','ถนนเลียบเมือง ขาไปตะวันตก ช่องขวา','main',MX1,300,MX0,300,[MX0,299,MX1,302],'W','mW0',{kind:'exit'},0);
 L('mW0','main','ถนนเลียบเมือง ขาไปตะวันตก ช่องซ้าย','main',MX1,304,MX0,304,[MX0,302,MX1,305],'W','mW1',{kind:'exit'},1);
 L('vN','vil','ถนนรื่นรมย์ ขาขึ้นเหนือ','sec',297.5,289.5,297.5,31.5,[296,31,299,289],'N','',{kind:'dead'},1);
 L('vS','vil','ถนนรื่นรมย์ ขาลงใต้','sec',301.5,31.5,301.5,289.5,[300,31,303,289],'S','',{kind:'gate'},1);
 SOIT.forEach((t,i)=>{const k=i+1,nm='ซอยรื่นรมย์ '+k;
  L('s'+k+'wo','soi'+k,nm+' ฝั่งตะวันตก ขาออก','soi',10.5,t+3,295.5,t+3,[10,t+2,295,t+4],'s'+k+'w','',{kind:'junc'},1);
  L('s'+k+'wi','soi'+k,nm+' ฝั่งตะวันตก ขาเข้า','soi',295.5,t+6,10.5,t+6,[10,t+5,295,t+7],'s'+k+'w','',{kind:'dead'},1);
  L('s'+k+'eo','soi'+k,nm+' ฝั่งตะวันออก ขาออก','soi',589.5,t+6,304.5,t+6,[304,t+5,590,t+7],'s'+k+'e','',{kind:'junc'},1);
  L('s'+k+'ei','soi'+k,nm+' ฝั่งตะวันออก ขาเข้า','soi',304.5,t+3,589.5,t+3,[304,t+2,590,t+4],'s'+k+'e','',{kind:'dead'},1)});
 /* ทางม้าลายของถนนเลียบเมือง: คอลัมน์ ชื่อ / ช่อง c ครอบคลุม c-0.5 ถึง c+0.5 เส้นหยุด (ตำแหน่งหน้ารถ) ห่างขอบทางม้าลาย 1 เมตรทั้งสองฝั่ง: ขาไปตะวันออก x = คอลัมน์แรก - 1.5 ขาไปตะวันตก x = คอลัมน์สุดท้าย + 1.5 (ข้อตรวจ V210-1 ข้อ 27) */
 const XWD=[['xw1','ทางม้าลายฝั่งตะวันตก',147,152],['xw2','ทางม้าลายกลาง หน้าประตูหมู่บ้าน',297,302],['xw3','ทางม้าลายฝั่งตะวันออก',447,452]];
 const xw={};XWD.forEach(a=>{const c=a[2],d=a[3];xw[a[0]]={id:a[0],name:a[1],c0:c,c1:d,z:{E:{on:[c,290,d,296],w:[[c-1,288,d+1,289],[c-1,297,d+1,298]]},W:{on:[c,299,d,305],w:[[c-1,306,d+1,307],[c-1,297,d+1,298]]}}}});/* รอบ 368: z กรอบผิวถนนและจุดรอข้ามของแต่ละฝั่ง */
 const sAt=(o,x,y)=>o.dx?(x-o.ax)*o.dx:(y-o.ay)*o.dy;/* ตำแหน่งตามช่องทางของจุด (เมตรจากจุดเริ่ม) */
 ['mE0','mE1'].forEach(id=>{const o=lane[id];XWD.forEach(a=>o.xw.push({id:a[0],s:sAt(o,a[2]-1.5,o.ay),cs:sAt(o,a[2],o.ay),ce:sAt(o,a[3],o.ay)}))});
 ['mW0','mW1'].forEach(id=>{const o=lane[id];XWD.forEach(a=>o.xw.push({id:a[0],s:sAt(o,a[3]+1.5,o.ay),cs:sAt(o,a[3],o.ay),ce:sAt(o,a[2],o.ay)}))});
 Object.keys(lane).forEach(id=>lane[id].xw.sort((a,b)=>a.s-b.s));
 /* ประตูหมู่บ้าน (ทางรถเข้าออกข้ามทางเท้าฝั่งเหนือ แถว 286 ถึง 289 คอลัมน์ 296 ถึง 303) อยู่แนวเดียวกับทางม้าลายกลางพอดี (ข้อตรวจ V210-1 ข้อ 1)
    พื้นที่ขัดแย้ง conf = ทางเท้าหน้าประตู + ครึ่งเหนือของทางม้าลายกลาง (ขาไปตะวันออก) รถออกและรถเข้ารอจนพื้นที่นี้ไม่มีคน
    รถออกเข้าช่องซ้ายขาไปตะวันออกโดยหน้ารถอยู่ที่ x 308 (ท้ายรถยาว 5 เมตรพ้นขอบทางม้าลายที่ 302.5) */
 const GATE={drv:[296,286,303,289],conf:[[296,286,303,289],[297,290,302,296]],out:{ln:'vS',s1:sAt(lane.vS,301.5,285.0),s2:lane.vS.len-0.2,to:'mE0',sIn:sAt(lane.mE0,308,291),box:[300,289,309,292]},in:{ln:'mE0',sTurn:sAt(lane.mE0,294,291),to:'vN',sIn:0.5,box:[293,288,298,292]}};/* box = ทางที่ตัวรถกวาดตอนเลี้ยวซ้ายจาก mE0 เข้า vN (ข้อตรวจ V210-2 ข้อ 7) มีคนอยู่ รถเลี้ยวเข้ารอ */
 /* ปากซอย: รถออกจากซอยฝั่งตะวันตกเลี้ยวขวาตัดขาขึ้นเหนือไปเข้าขาลงใต้ ฝั่งตะวันออกเลี้ยวซ้ายเข้าขาลงใต้ / รถกลับบ้านจากขาขึ้นเหนือ เลี้ยวซ้ายเข้าฝั่งตะวันตก เลี้ยวขวาตัดขาลงใต้เข้าฝั่งตะวันออก */
 const SOIJ=SOIT.map((t,i)=>{const k=i+1;return{k,t,
  wo:{ln:'s'+k+'wo',to:'vS',sIn:sAt(lane.vS,301.5,t+6),cross:[{ln:'vN',s:sAt(lane.vN,297.5,t+4.5)}],merge:{ln:'vS',s:sAt(lane.vS,301.5,t+6)},gw:['s'+k+'eo'],yw:['s'+k+'eo'],box:[295,t+2,302,t+7]},
  eo:{ln:'s'+k+'eo',to:'vS',sIn:sAt(lane.vS,301.5,t+7),cross:[],merge:{ln:'vS',s:sAt(lane.vS,301.5,t+7)},gw:['s'+k+'wo'],yw:[],box:[300,t+5,305,t+8]},
  wi:{from:'vN',sTurn:sAt(lane.vN,297.5,t+7),to:'s'+k+'wi',sIn:0.5,cross:[],gw:[],box:[294,t+5,298,t+8]},
  ei:{from:'vN',sTurn:sAt(lane.vN,297.5,t+5),to:'s'+k+'ei',sIn:0.5,cross:[{ln:'vS',s:sAt(lane.vS,301.5,t+4.5)}],gw:['s'+k+'wo'],box:[297,t+2,305,t+6]}}});
 /* box = ทางที่ตัวรถกวาดตอนเลี้ยวเข้าหรือออกปากซอย (ข้อตรวจ V210-3) มีคนอยู่ในกล่อง รถรอ */
 /* gw = ช่องทางที่ถ้ามีรถตัดสินใจออกไปแล้ว (go) ยังไม่พ้นปากซอย ต้องรอ (เส้นทางตัดกันหรือเข้าช่องเดียวกัน) / yw = ช่องทางที่ถ้ามีรถรออยู่ที่เส้น ต้องให้ไปก่อน (ออกจากซอยเลี้ยวขวาตัดหน้า ให้คันที่เลี้ยวซ้ายจากฝั่งตรงข้ามไปก่อน) */
 const inB=(b,l,t)=>l>=b[0]&&l<=b[2]&&t>=b[1]&&t<=b[3];
 const loc=(x,y)=>{const W0=Wd();return W0?[x-W0.X0,y-W0.Y0]:[NaN,NaN]};
 const lanesAtL=(l,t)=>{const o=[];for(const id of order){if(inB(lane[id].band,l,t))o.push(id)}return o};
 const lanesAt=(x,y)=>{const p=loc(x,y);return Number.isFinite(p[0])?lanesAtL(p[0],p[1]):[]};
 const laneAt=(x,y)=>{const a=lanesAt(x,y);return a.length?a[0]:''};
 /* จุดในโลกของตำแหน่ง s บนช่องทาง (พิกัดโลก) */
 const ptOf=(id,s)=>{const o=lane[id],W0=Wd();if(!o||!W0)return null;return[W0.X0+o.ax+o.dx*s,W0.Y0+o.ay+o.dy*s]};
 const RG={lane,order,n:order.length,xw,GATE,SOIJ,EXT,laneAt,lanesAt,lanesAtL,sAt,ptOf,inB};
 /* ---------- รอบ 368 (กฎเหล็กข้อ 55 ผู้บงการสั่ง 1 ม.ค. 2570 01:33 รถวิ่งไปทุกเมือง เมืองใหม่ก็ไปเองไม่ต้องทำอีก): กราฟถนนของเมืองอื่นทุกเมือง สร้างเองจากผิวถนนจริงในผัง ----------
    V แผนที่ของเขต (cv ของ districtSystem.js) ends ปลายถนนที่ต่อไปเมืองอื่น (dist.lkAll) nm(l,t) ชื่อพื้นที่  คืนกราฟรูปเดียวกับ RG ตัวจำลองจราจรใช้ได้ทันที
    แถบถนน = ผิวถนนกว้าง 4 ถึง 14 ช่อง ยาว 40 ช่องขึ้นไป (ทางแยกและทางเท้าที่ตัดผ่านนับต่อกัน) ขับชิดซ้าย มีเกาะกลางคือทางเดียว ครึ่งละ 6 ช่องขึ้นไปมีสองช่องทาง
    ปลายถนน: ชนถนนขวาง = เลี้ยวซ้ายเข้า  หักมุม = เลี้ยวตาม  ใกล้ขอบแผนที่หรือมีจุดต่อเมือง = วิ่งออกไป  ถนนตัน = กลับรถ  สี่แยก = สลับกันไปตามรอบเวลาของเซิร์ฟเวอร์ เลี้ยวซ้ายอย่างเดียวจึงไม่มีรถตัดหน้ากัน */
 const LFT={E:'N',N:'W',W:'S',S:'E'},RGT={E:'S',S:'W',W:'N',N:'E'},HV={E:[1,0],W:[-1,0],N:[0,-1],S:[0,1]};
 /* รอบ 380: แยกของถนนกว้าง 8 ช่องทาง (เลข 1000 ขึ้นไป) รอบละ 84 วินาที เขียว 34 เหลือง 3 แดงทุกทาง 5 ให้รถพ้นแยกก่อน */
 const SGC=44,sgx=(g,ph,ms)=>{if(g>=1000){const t=(((Math.floor(ms/1000)+(g-1000)*17)%84)+84-(ph?42:0))%84;return t<34?'g':t<37?'y':'r'}const t=(Math.floor(ms/1000)+g*17)%SGC-(ph?SGC/2:0);return t>=0&&t<19?'g':t>=19&&t<21?'y':'r'};
 const mkRG=(V,ends,nm)=>{const WM=V.wide?28:14,T=Wd().T,NW=V.N,NH=V.NH||V.N,at=V.tileL,R=k=>k===T.ROAD||k===T.CROSS,GR=V.G,ST=[];
  for(const hz of [1,0]){const A=hz?NW:NH,B=hz?NH:NW,ma=hz?1:NW,mb=hz?NW:1,M=new Map();
   for(let a=0;a<A;a++)for(let b=0,q=-1,i=a*ma;b<=B;b++,i+=mb){const r=b<B&&R(GR[i]);if(r){if(q<0)q=b}else if(q>=0){const w=b-q;if(w>=4&&w<=WM){const k=q*4096+b-1,o=M.get(k);if(!o)M.set(k,[[a,a]]);else{const e=o[o.length-1];if(e[1]===a-1)e[1]=a;else o.push([a,a])}}q=-1}}
   M.forEach((q,k)=>{const b0=Math.floor(k/4096),b1=k%4096,o=[];q.forEach(e=>{const p=o[o.length-1];if(p){let ok=true,rd=true;for(let a=p[1]+1;a<e[0]&&ok;a++)for(let b=b0;b<=b1;b++){const t=GR[a*ma+b*mb];if(!R(t)){rd=false;if(t!==T.SIDE){ok=false;break}}}if(ok&&(rd||e[0]-p[1]<=26)){p[1]=e[1];return}}o.push(e.slice())});
    o.forEach(e=>{if(e[1]-e[0]>=39)ST.push({i:ST.length,hz,a0:e[0],a1:e[1],b0,b1,g:{},e:{}})})})}
  const pt=(q,a,b)=>q.hz?[a,b]:[b,a],tl=(q,a,b)=>q.hz?at(a,b):at(b,a),lane={},order=[],xw={},sp=[],hm=[],ps=[];/* ps จุดชิดขอบทางทุกถนน ให้งานขับรถใช้เป็นจุดรับส่ง hm จุดที่รถจอดแล้วออกวิ่งได้ (ถนนใหญ่ไม่มี) */
  /* ปลายถนน */
  for(const q of ST)for(const e of ['lo','hi']){const sg=e==='hi'?1:-1,ae=sg>0?q.a1:q.a0;let r=null;
    for(const o of ST){if(o.hz===q.hz)continue;const gp=sg>0?o.b0-q.a1-1:q.a0-o.b1-1;if(gp<0||gp>6)continue;if(o.a0<=q.b0&&o.a1>=q.b1){r={k:'t',o,gp};break}
     if(R(tl(q,(o.b0+o.b1)>>1,(q.b0+q.b1)>>1))){if(Math.abs(q.b0-1-o.a1)<=6)r={k:'c',o,oe:'hi',gp};else if(Math.abs(o.a0-q.b1-1)<=6)r={k:'c',o,oe:'lo',gp}}}
    /* รอบ 380: ถนนเส้นเดียวกันที่กว้างขึ้นหรือแคบลง ช่องทางไปต่อในช่องที่ตรงที่สุดของช่วงถัดไป */
    if(!r&&V.wide)for(const o of ST){if(o.hz!==q.hz||o===q)continue;const gp=sg>0?o.a0-q.a1:q.a0-o.a1;if(gp>0&&gp<=3&&Math.min(o.b1,q.b1)-Math.max(o.b0,q.b0)>=2){if(!r)r={k:'w',o:[]};r.o.push(o)}}
    if(!r){const lk=(ends||[]).some(n=>{const x=n.x-V.X0,y=n.y-V.Y0,a=q.hz?x:y,b=q.hz?y:x;return Math.abs(a-ae)<=8&&b>=q.b0-2&&b<=q.b1+2});r={k:lk||(sg>0?(q.hz?NW:NH)-1-ae:ae)<=60?'open':'dead'}}q.e[e]=r}
  /* ช่องทาง: ซีกต้น (เหนือหรือตะวันตก) ไปตะวันออกหรือเหนือ ซีกท้ายสวนกลับ */
  for(const q of ST){const m=(b,n)=>{let c=0;for(let j=1;j<=9;j++)if(tl(q,q.a0+Math.round((q.a1-q.a0)*j/10),b)===T.MEDIAN)c++;return c>=n},w=q.b1-q.b0+1,h=w>>1,one=m(q.b1+1,5)?'l':m(q.b0-1,5)?'h':'',len=q.a1-q.a0+1;q.one=one;q.cls=one||w>=12||w>=6&&len>=300?'main':w>=6?'sec':'soi';
   q.n=String(nm(...pt(q,q.a0+20,one==='h'?q.b1-1:q.b0+1))||nm(...pt(q,(q.a0+q.a1)>>1,q.b0+1))||'').replace(/^กลาง/,'').replace(/^ถนนใน/,'').replace(/ ช่องไปทาง.*$/,'').replace(/^ทางม้าลาย/,'')||'ถนน';
   for(const lo of [1,0]){if(one&&(one==='l')!==!!lo)continue;const x0=one?q.b0:lo?q.b0:q.b1-h+1,x1=one?q.b1:lo?q.b0+h-1:q.b1,hh=x1-x0+1,hd=q.hz?(lo?'E':'W'):(lo?'N':'S'),dir=hd==='E'||hd==='S'?1:-1;
    const L2=hh>=12?[1,5,8,12].map((c,j)=>{const e=[[0,3],[4,6],[7,10],[11,hh-1]][j];return lo?[x0+c,[x0+e[0],x0+e[1]]]:[x1-c,[x1-e[1],x1-e[0]]]}):hh>=6?[[lo?x0+1:x1-1,lo?[x0,x0+(hh>>1)-(hh%2?0:1)]:[x1-(hh>>1)+(hh%2?0:1),x1]],[lo?x1-1:x0+1,lo?[x0+(hh>>1),x1]:[x0,x1-(hh>>1)]]]:[[(x0+x1)/2,[x0,x1]]];
    q.g[hd]=L2.map((c,j)=>({id:'z'+q.i+hd+j,q,hd,dir,c:c[0],bd:c[1],j}))}}
  const cor=(q,l,e)=>{const r=q.e[e];if(!r||r.k!=='c')return null;const og=Object.values(r.o.g).find(g=>(g[0].dir>0)===((r.oe==='lo')===((e==='hi')===(l.dir>0))));return og?og[Math.min(l.j,og.length-1)]:null};
  for(const q of ST)for(const hd of Object.keys(q.g))for(const l of q.g[hd]){const s0=l.dir>0?'lo':'hi',s1=l.dir>0?'hi':'lo',ed=(e,o)=>{const r=q.e[e],b=e==='hi'?q.a1:q.a0,g=e==='hi'?1:-1;if(r.k==='open')return b+g*EXT;const c=o||cor(q,l,e);return c?c.c-g*2:b};
    const a=ed(s0),b=ed(s1),A=pt(q,a,l.c),B=pt(q,b,l.c),lo=Math.min(a,b),hi=Math.max(a,b),P=pt(q,lo,l.bd[0]),Q=pt(q,hi,l.bd[1]),v=HV[hd],o={id:l.id,road:'z'+q.i,name:q.n,cls:q.cls,ax:A[0],ay:A[1],bx:B[0],by:B[1],len:Math.abs(b-a),dx:v[0],dy:v[1],band:[P[0],P[1],Q[0],Q[1]],carr:hd,pair:q.g[hd].length>1&&q.g[hd][l.j^1]?q.g[hd][l.j^1].id:'',end:{kind:'exit'},kerb:l.j===0?1:0,xw:[],tn:[],sg:[],pk:[],q};lane[l.id]=o;order.push(l.id);l.L=o}
  /* จุดตัดของแกนกลางสองช่องทาง และกรอบที่ตัวรถกวาดตอนเลี้ยว */
  const xp=(a,b)=>a.dx?[b.ax,a.ay]:[a.ax,b.ay],hull=(p,q,m)=>[Math.min(p[0],q[0])-m,Math.min(p[1],q[1])-m,Math.max(p[0],q[0])+m,Math.max(p[1],q[1])+m];
  const into=(a,b,gp)=>{const p=xp(a,b);return {to:b.id,sIn:Math.max(.5,sAt(b,p[0],p[1])+2),p,box:hull(p,[p[0]+b.dx*(5+gp)-a.dx*(gp+1),p[1]+b.dy*(5+gp)-a.dy*(gp+1)],1.5)}};
  const cX=(h,v)=>h.a0<v.b0-6&&h.a1>v.b1+6&&v.a0<h.b0-6&&v.a1>h.b1+6&&R(at((v.b0+v.b1)>>1,(h.b0+h.b1)>>1));
  for(const id of order){const L=lane[id],q=L.q,hd=L.carr,fin=q.e[L.dx+L.dy>0?'hi':'lo'],op=q.g[hd==='E'?'W':hd==='W'?'E':hd==='N'?'S':'N'];
   const lf=LFT[hd],sgn=lf==='N'||lf==='W'?-1:1;
   for(const o of ST){if(o.hz===q.hz)continue;const H=q.hz?q:o,Vt=q.hz?o:q,x=cX(H,Vt);
    if(x){const ed=L.dx+L.dy>0?o.b0:o.b1,d=L.dx+L.dy;let c=1;while(c<6&&!R(tl(q,ed-d*c,Math.round(q.hz?L.ay:L.ax))))c++;const p=pt(q,ed-d*(c+.5),0);L.sg.push({s:q.hz?sAt(L,p[0],L.ay):sAt(L,L.ax,p[1]),g:Vt.i+(V.wide&&H.b1-H.b0>20&&Vt.b1-Vt.b0>20?1000:0),ph:q.hz?0:1})}
    const t=!x&&(sgn<0?o.e.hi:o.e.lo);if(L.kerb&&(x||t&&t.k==='t'&&t.o===q)&&o.g[lf]){const b=o.g[lf][0].L,f=into(L,b,t?t.gp:0),s=sAt(L,f.p[0],f.p[1])-3;if(s>12&&s<L.len-6)L.tn.push(Object.assign(f,{s}))}}
   if(fin.k==='open')continue;if(fin.k==='w'){const near=M=>{let b=null,d=1e9;fin.o.forEach(o=>(o.g[hd]||[]).forEach(x=>{const e=Math.abs(x.c-M.c);if(e<d){d=e;b=x}}));return b&&[b,d]},me=q.g[hd].find(x=>x.L===L),n=near(me);if(n){L.end={kind:'turn',s:L.len-.5,to:n[0].L.id,sIn:.5,gw:q.g[hd].filter(x=>x!==me).filter(x=>{const o=near(x);return o[0]===n[0]&&(o[1]<n[1]||o[1]===n[1]&&x.j<me.j)}).map(x=>x.L.id)};continue}}let g=null;if(fin.k==='t'){const G=fin.o.g[lf]||(fin.o.one?fin.o.g[RGT[hd]]:null);if(G){const b=G[0].L,f=into(L,b,fin.gp),m=sAt(b,f.p[0],f.p[1]);L.end={kind:'junc',j:{ln:id,to:b.id,sIn:f.sIn,cross:[],merge:{ln:b.id,s:m},gw:L.pair?[L.pair]:[],yw:[],box:hull([L.bx,L.by],f.p,1.5)}};continue}}
   if(fin.k==='c'){g=cor(q,{dir:L.dx+L.dy,j:L.kerb?0:1},L.dx+L.dy>0?'hi':'lo');if(g){L.end={kind:'turn',s:L.len-.5,to:g.L.id,sIn:.5};continue}}
   if(op)L.end={kind:'turn',s:L.len-1,to:(L.kerb?op[0]:op[op.length-1]).L.id,sIn:.5,gw:L.kerb&&L.pair?[L.pair]:[]}}/* ปลายตัน กลับรถ: ช่องขวาเข้าช่องขวา ช่องซ้ายเข้าช่องซ้ายและให้ช่องขวาไปก่อน เดิมสองช่องเข้าช่องเดียวกันพร้อมกันแล้วซ้อนกัน (รอบ 374 ช่วยจับได้) */
  /* ทางม้าลาย */
  for(const q of ST){let c0=-1;for(let a=q.a0;a<=q.a1+1;a++){let k=a<=q.a1;for(let b=q.b0;b<=q.b1&&k;b++)k=tl(q,a,b)===T.CROSS;if(k&&c0<0)c0=a;else if(!k&&c0>=0){const c1=a-1;if(c1-c0>=2&&c1-c0<=11){const id='z'+q.i+'x'+c0,rc=(a0,b0,a1,b1)=>{const p=pt(q,a0,b0),o=pt(q,a1,b1);return [p[0],p[1],o[0],o[1]]},z={};
      Object.keys(q.g).forEach(h=>{z[h]={on:rc(c0,q.b0,c1,q.b1),w:[rc(c0-1,q.b0-2,c1+1,q.b0-1),rc(c0-1,q.b1+1,c1+1,q.b1+2)]};q.g[h].forEach(l=>{const L=l.L,d=L.dx+L.dy>0,n=d?c0:c1,f=d?c1:c0,S=v=>q.hz?sAt(L,v,L.ay):sAt(L,L.ax,v);L.xw.push({id,s:S(n)-1.5,cs:S(n),ce:S(f)})})});
      xw[id]={id,name:'ทางม้าลาย',c0,c1,z,q}}c0=-1}}}
  /* ที่จอดหน้าบ้านริมถนน (รถเริ่มออกและจอด) ห่างทางแยก ทางม้าลาย และจุดเลี้ยว  ถนนที่ไม่มีปลายเปิดเลยใช้ทุกถนน */
  const free=!ST.some(q=>q.e.lo.k==='open'||q.e.hi.k==='open');
  for(const id of order){const L=lane[id];L.xw.sort((a,b)=>a.s-b.s);L.sg.sort((a,b)=>a.s-b.s);L.tn.sort((a,b)=>a.s-b.s);if(L.kerb){const pk9=L.cls!=='main'||free,no=L.tn.map(x=>x.s).concat(L.sg.map(x=>x.s),L.xw.map(x=>x.s)),o0=L.q.e[L.dx+L.dy>0?'lo':'hi'].k==='open'?EXT:0,o1=L.end.kind==='exit'?EXT:0;for(let s=o0+25;s<L.len-o1-25;s+=45)if(!no.some(n=>Math.abs(n-s)<18)){ps.push({ln:id,s});if(pk9){L.pk.push(s);hm.push({ln:id,s})}}}
   if((L.kerb||(L.q.g[L.carr][2]||{}).L===L)&&L.q.e[L.dx+L.dy>0?'lo':'hi'].k==='open')sp.push({ln:id,w:L.pair?1:L.cls==='main'?.4:L.cls==='sec'?.15:.06})}
  const inAt=(l,t)=>{const o=[];for(const id of order)if(inB(lane[id].band,l,t))o.push(id);return o};
  return {zid:V.ZID,V,ST,lane,order,n:order.length,xw,sp,hm,ps,EXT,sAt,inB,sgx,lanesAtL:inAt,lanesAt:(x,y)=>inAt(x-V.X0,y-V.Y0),laneAt:(x,y)=>inAt(x-V.X0,y-V.Y0)[0]||'',ptOf:(id,s)=>{const o=lane[id];return o?[V.X0+o.ax+o.dx*s,V.Y0+o.ay+o.dy*s]:null}}};
 /* กราฟของเขต (จำไว้กับแผนที่ของเขต ผังถนนหรือจุดต่อเปลี่ยนแล้วสร้างใหม่เอง) ไม่มีถนนคืนว่าง */
 const rgZ=id=>{try{const D=MW.sys.dist,V=D&&D.cvOf?D.cvOf(id):null;if(!V)return null;const E=D.lkAll(),k=E.map(e=>e.id).join();if(!V.rg||V.rk!==k){const F=[];E.forEach(q=>q.E.forEach(e=>{if(e.z===id)F.push(e)}));V.rg=mkRG(V,F,(l,t)=>{const a=D.arAt(V.X0+l,V.Y0+t);return a?a.n:''});V.rk=k;V.rb=null}return V.rg.n?V.rg:null}catch(e){MW.er('city','สร้างกราฟถนนของ '+id,e);return null}};
 /* ตัวตรวจ: เมืองที่รถขับได้และมีผิวถนน ต้องมีรถวิ่งได้จริง ทุกช่องทางอยู่บนผิวถนน จุดเลี้ยวชี้ช่องทางที่มีจริง */
 const zBad=id=>{const o=[];try{const D=MW.sys.dist,C9=MW.sys.cap;if(C9&&C9.asleep(id))return o;/* รอบ 380: ผืนที่ยังไม่สร้างไม่ต้องตรวจ */const V=D.cvOf(id);if(!V)return ['ไม่มีแผนที่สำหรับรถ '+id];const G=rgZ(id);if(!G)return D.hasRd(id)?[id+' มีถนนแต่ไม่มีช่องทางให้รถวิ่ง']:[];if(V.rb)return V.rb;const T=V.T;if(!G.sp.length&&!G.hm.length)o.push(id+' ไม่มีที่ให้รถเริ่มวิ่ง');
   G.order.forEach(i=>{const L=G.lane[i];if(!(L.len>10)||(L.dx!==0)===(L.dy!==0))o.push(id+' ช่องทาง '+i+' ยาวหรือทิศผิด');let off=0;for(let s=0;s<=L.len;s+=2){const l=Math.round(L.ax+L.dx*s),t=Math.round(L.ay+L.dy*s);if(l<0||t<0||l>=V.N||t>=V.NH)continue;const k=V.tileL(l,t),q=L.q,a=q.hz?l:t;if(a<q.a0||a>q.a1)continue;if(k!==T.ROAD&&k!==T.CROSS&&k!==T.SIDE)off++}if(off)o.push(id+' ช่องทาง '+i+' หลุดผิวถนน '+off);
    L.tn.concat(L.end.kind==='turn'?[L.end]:L.end.kind==='junc'?[L.end.j]:[]).forEach(x=>{const b=G.lane[x.to];if(!b||!(x.sIn>=0&&x.sIn<b.len))o.push(id+' จุดเลี้ยวของ '+i+' ชี้ช่องทางที่ไม่มี')})});V.rb=o}catch(e){o.push(id+' ตัวตรวจกราฟถนนพัง '+e.message)}return o};
 const zBads=()=>{const D=MW.sys.dist;return D&&D.CARZ?[].concat(...Object.keys(D.CARZ).map(zBad)):[]};
 /* ---------- ตัวตรวจกราฟถนน: ทุกจุดในเขตตลอดเส้นกลางของช่องทางต้องเป็นผิวถนน ทางม้าลาย (หรือแผงกั้นที่ขอบเขต หรือทางเท้าช่วงทางรถเข้าออกหน้าประตูหมู่บ้าน) ---------- */
 const rgBad=()=>{const o=[];try{const W0=Wd();if(!W0)return['ไม่มีระบบแผนที่'];const T=W0.T;if(order.length!==22)o.push('จำนวนช่องทาง '+order.length);
   order.forEach(id=>{const a=lane[id];if(!(a.len>0)||(a.dx!==0)===(a.dy!==0))o.push(id+' ทิศหรือความยาวผิด');
    for(let s=0;s<=a.len;s+=1){const l=Math.round(a.ax+a.dx*s),t=Math.round(a.ay+a.dy*s);if(l<0||l>600||t<0||t>600)continue;const k=W0.tileL(l,t);
     const ok=k===T.ROAD||k===T.CROSS||(k===T.BARR&&a.cls==='main')||(k===T.SIDE&&inB(GATE.drv,l,t)&&(id==='vN'||id==='vS'));if(!ok){o.push(id+' หลุดผิวถนนที่ '+l+','+t);break}}});
   ['vN','vS'].forEach(id=>{const a=lane[id];if(a.ay<0||a.by<0)o.push(id+' พิกัดติดลบ')});
   const xs=Object.keys(xw).map(k=>xw[k]);xs.forEach(z=>{for(let c=z.c0;c<=z.c1;c++){if(W0.tileL(c,291)!==T.CROSS||W0.tileL(c,304)!==T.CROSS)o.push('ทางม้าลาย '+z.id+' ไม่ตรงกริด')}});
   SOIJ.forEach(j=>{if(!lane[j.wo.ln]||!lane[j.eo.ln]||!lane[j.wi.to]||!lane[j.ei.to]||[j.wo,j.eo,j.wi,j.ei].some(m=>!Array.isArray(m.gw)||m.gw.concat(m.yw||[]).some(l=>!lane[l])||!Array.isArray(m.box)||m.box.length!==4))o.push('ปากซอย '+j.k+' ชี้ช่องทางที่ไม่มี')});
   if(!lane[GATE.out.to]||!lane[GATE.in.to]||!Array.isArray(GATE.in.box)||GATE.in.box.length!==4||!Array.isArray(GATE.out.box)||GATE.out.box.length!==4)o.push('ประตูหมู่บ้านชี้ช่องทางที่ไม่มี')}catch(e){o.push('ตัวตรวจกราฟถนนพัง '+e.message)}return o};
 /* ข้อทดสอบตัวเอง: ค่าแฮชที่จดไว้ (ทุกเครื่อง ทุกเบราว์เซอร์ต้องได้ค่านี้) */
 const selfT=()=>{const F=[];try{if(h32(1,2,3)!==h32(1,2,3))F.push('แฮชไม่คงที่');const v=[h32(0),h32('mE0',1796551938),h32(GEN,'E',1800000000)];if(v.some(x=>!Number.isInteger(x)||x<0||x>4294967295))F.push('แฮชเกินช่วง');
   const r=rng(7),a=[r(),r(),r()];if(a.some(x=>!(x>=0&&x<1)))F.push('ตัวสุ่มเกินช่วง');const r2=rng(7);if(r2()!==a[0])F.push('ตัวสุ่มจากเมล็ดเดียวกันไม่ตรงกัน');
   if(v.join(',')!==SELF.h)F.push('ค่าแฮชไม่ตรงค่าที่จดไว้');if(a[0]!==SELF.r7)F.push('ตัวสุ่มไม่ตรงค่าที่จดไว้');if(h32('ไทย',3)!==SELF.th)F.push('แฮชข้อความภาษาไทยไม่ตรงค่าที่จดไว้')}catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}return F};
 /* ค่าที่จดไว้ คำนวณนอกเกมครั้งเดียวด้วย Node 22 (7 ธ.ค. 2569) ทุกเครื่อง ทุกเบราว์เซอร์ต้องได้ค่านี้ ถ้าแก้สูตร h32 rng หรือ GEN ต้องคำนวณใหม่และแก้ที่นี่พร้อมชุดทดสอบ (ข้อตรวจ V210-2 ข้อ 11) */
 const SELF={h:'2488251732,2068425900,2346057013',r7:0.011704753153026104,th:574949459};
 MW.reg('city',{GEN,h32,rng,RG,rgBad,selfT,SELF,mkRG,rgZ,zBad,zBads,sgx,
  init:()=>{},
  dgh:is=>{try{rgBad().concat(zBads()).forEach(w=>is.push('โลกปัจจุบัน ผังเมือง: '+w));selfT().forEach(w=>is.push('โลกปัจจุบัน ผังเมือง: '+w))}catch(e){is.push('โลกปัจจุบัน ผังเมือง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('cy_rg','กราฟถนนของเขตครบ 22 ช่องทาง ทุกช่องทางอยู่บนผิวถนน ทางม้าลายตรงกริด ปากซอยและประตูหมู่บ้านชี้ช่องทางที่มีจริง',()=>rgBad().length===0,null,{sys:'city',s:1});
 MW.rule('cy_city368','กฎเหล็กข้อ 55: ทุกเมืองที่รถขับได้มีกราฟถนนให้รถในจราจรวิ่งเอง รวมเมืองที่สร้างใหม่',()=>zBads().length===0,()=>{const D=MW.sys.dist;Object.keys(D.CARZ).forEach(id=>{const V=D.cvOf(id);if(V){V.rg=null;V.rb=null}})},{sys:'city',g:5000});
 MW.rule('cy_api','ระบบผังเมืองให้กราฟถนน แฮช และตัวสุ่มครบ',()=>{const C=MW.sys.city;return !!C&&C.RG===RG&&typeof C.h32==='function'&&typeof C.rng==='function'&&RG.lane===lane},null,{sys:'city'});
 MW.rule('cy_self','แฮชและตัวสุ่มของผังเมืองให้ค่าเดิมทุกครั้ง',()=>selfT().length===0,null,{sys:'city',s:1});
})()}catch(e){console.error('R210 city',e);try{bugLog('รอบ 210','ผังเมืองโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('city','ตั้งไฟล์',e)}catch(x){}}
