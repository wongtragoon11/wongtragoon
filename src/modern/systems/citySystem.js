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
 const xw={};XWD.forEach(a=>{xw[a[0]]={id:a[0],name:a[1],c0:a[2],c1:a[3]}});
 const sAt=(o,x,y)=>o.dx?(x-o.ax)*o.dx:(y-o.ay)*o.dy;/* ตำแหน่งตามช่องทางของจุด (เมตรจากจุดเริ่ม) */
 ['mE0','mE1'].forEach(id=>{const o=lane[id];XWD.forEach(a=>o.xw.push({id:a[0],s:sAt(o,a[2]-1.5,o.ay),cs:sAt(o,a[2],o.ay),ce:sAt(o,a[3],o.ay)}))});
 ['mW0','mW1'].forEach(id=>{const o=lane[id];XWD.forEach(a=>o.xw.push({id:a[0],s:sAt(o,a[3]+1.5,o.ay),cs:sAt(o,a[3],o.ay),ce:sAt(o,a[2],o.ay)}))});
 Object.keys(lane).forEach(id=>lane[id].xw.sort((a,b)=>a.s-b.s));
 /* ประตูหมู่บ้าน (ทางรถเข้าออกข้ามทางเท้าฝั่งเหนือ แถว 286 ถึง 289 คอลัมน์ 296 ถึง 303) อยู่แนวเดียวกับทางม้าลายกลางพอดี (ข้อตรวจ V210-1 ข้อ 1)
    พื้นที่ขัดแย้ง conf = ทางเท้าหน้าประตู + ครึ่งเหนือของทางม้าลายกลาง (ขาไปตะวันออก) รถออกและรถเข้ารอจนพื้นที่นี้ไม่มีคน
    รถออกเข้าช่องซ้ายขาไปตะวันออกโดยหน้ารถอยู่ที่ x 308 (ท้ายรถยาว 5 เมตรพ้นขอบทางม้าลายที่ 302.5) */
 const GATE={drv:[296,286,303,289],conf:[[296,286,303,289],[297,290,302,296]],out:{ln:'vS',s1:sAt(lane.vS,301.5,285.0),s2:lane.vS.len-0.2,to:'mE0',sIn:sAt(lane.mE0,308,291),box:[300,288,309,292]},in:{ln:'mE0',sTurn:sAt(lane.mE0,294,291),to:'vN',sIn:0.5,box:[293,288,298,292]}};/* box = ทางที่ตัวรถกวาดตอนเลี้ยวซ้ายจาก mE0 เข้า vN (ข้อตรวจ V210-2 ข้อ 7) มีคนอยู่ รถเลี้ยวเข้ารอ */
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
 MW.reg('city',{GEN,h32,rng,RG,rgBad,selfT,SELF,
  init:()=>{},
  dgh:is=>{try{rgBad().forEach(w=>is.push('โลกปัจจุบัน ผังเมือง: '+w));selfT().forEach(w=>is.push('โลกปัจจุบัน ผังเมือง: '+w))}catch(e){is.push('โลกปัจจุบัน ผังเมือง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('cy_rg','กราฟถนนของเขตครบ 22 ช่องทาง ทุกช่องทางอยู่บนผิวถนน ทางม้าลายตรงกริด ปากซอยและประตูหมู่บ้านชี้ช่องทางที่มีจริง',()=>rgBad().length===0,null,{sys:'city',s:1});
 MW.rule('cy_api','ระบบผังเมืองให้กราฟถนน แฮช และตัวสุ่มครบ',()=>{const C=MW.sys.city;return !!C&&C.RG===RG&&typeof C.h32==='function'&&typeof C.rng==='function'&&RG.lane===lane},null,{sys:'city'});
 MW.rule('cy_self','แฮชและตัวสุ่มของผังเมืองให้ค่าเดิมทุกครั้ง',()=>selfT().length===0,null,{sys:'city',s:1});
})()}catch(e){console.error('R210 city',e);try{bugLog('รอบ 210','ผังเมืองโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('city','ตั้งไฟล์',e)}catch(x){}}
