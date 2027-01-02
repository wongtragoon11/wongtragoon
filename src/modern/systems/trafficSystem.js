/* ===== รอบ 210 โลกปัจจุบัน ไฟล์ src/modern/systems/trafficSystem.js จราจร (กฎหมวด 31 ส่วนเพิ่มรอบ 210 ใบออกแบบ J210-1 และสัญญาแกนกลางรอบ 210 ข้อ 7)
   ผู้บงการสั่ง 6 ธ.ค. 2569: "รถต้องมีทุกแบบ ... วิ่งสวน วิ่งผ่าน ค่อยๆ วิ่งออกจากซอย ค่อยๆ จอด บางคันจอดตอนคนจะข้ามถนน ... วิ่งแซงกัน"
   ส่วนที่ 1: รถมีตัวตนจริงบนถนนเดิมของเขต mw1 (กราฟถนน RG ของระบบผังเมือง) ชนิดรถเฉพาะที่มีเสียงบันทึกจริงแล้ว: รถเก๋ง แท็กซี่ จักรยานยนต์ วินมอเตอร์ไซค์ ไรเดอร์ส่งอาหาร
   วิธีจำลอง (รายงานวิจัย R22): ขับตามคันหน้าด้วย IDM สูตรเดียว (Treiber 2000 เขียนเองตามสูตร) สิ่งกีดขวางทุกอย่างเป็นคันหน้าเสมือนความเร็ว 0 (เส้นหยุดทางม้าลาย ปากซอย ไฟแดงนอกเขต คน)
     เปลี่ยนช่องแซงด้วยเกณฑ์ MOBIL (Kesting 2007) ออกจากซอย: หยุด รอคนบนทางเท้า คืบ รอช่องว่าง 4 วินาที (รอนานเกิน 25 วินาทีลดเป็น 2.5) แล้วเลี้ยวซ้าย
     ก้าวเวลาตายตัว 0.125 วินาที 2 ก้าวต่อรอบลูปของแกนกลาง (ไม่มีตัวจับเวลาเพิ่ม) ตามเวลาเซิร์ฟเวอร์ ห่างเกิน 5 วินาที (หน้าเกมซ่อน นาฬิกากระโดด) เริ่มใหม่และอุ่นถนนย้อนหลัง 75 วินาที ไม่วนไล่
   ทุกเครื่องเหมือนกัน: วินาทีที่รถเกิด ชนิดรถ ช่องทาง ปลายทาง การตัดสินใจจอดให้คน และไฟแดงเสมือน คิดจากแฮชของเวลาเซิร์ฟเวอร์ (ไม่ใช้ Math.random ในตัวจำลอง)
     ตำแหน่งย่อยหลังเจอคนบนถนนต่างกันได้เล็กน้อย (แต่ละเครื่องเห็นคนตามความหน่วงของเน็ต)
   ผู้เล่นปลอดภัยเสมอ (ข้อตัดสิน 31.40.2): รถหยุดก่อนถึงตัวผู้เล่นทุกครั้ง เบรกปกติไม่ทันก็หยุดฉุกเฉิน บีบแตร ไม่มีการบาดเจ็บ ไม่เสียเงิน ไม่เสียของ
   ปุ่ม T ในโลกปัจจุบัน: ฟังรถและทางข้าม (listen) ข้อความอัตโนมัติ: รถจอดให้ข้าม และคำเตือนอันตรายเมื่อเดินลงถนนตอนรถมา
   รอบ 220 (11 ธ.ค. 2569 ผู้บงการเปิดสิทธิ์เว็บให้หาเสียงได้แล้ว กฎ rules/modern-world-add-r220.md): เพิ่มรถเมล์และรถบรรทุกหกล้อบนถนนเลียบเมือง (มีเสียงบันทึกจริงของตัวเองแล้ว: ขับผ่าน จอดเดินเบา เบรกลม)
     น้ำหนักเกิด 2 และ 2 จากตาราง R23 ข้อ 5.1 (ผลนับจริง รถโดยสาร 2.0 เปอร์เซ็นต์ของรถบนถนนกรุงเทพฯ) ไม่เข้าซอยและหมู่บ้าน ขนาดและการเร่งตาม R23 ข้อ 5.3 กลุ่มรถใหญ่ โอกาสจอดให้คนข้ามของรถเมล์ 20 เปอร์เซ็นต์ (R23 ข้อ 6)
     เบรกฉุกเฉิน (bmax) เท่ารถเก๋ง ผู้เล่นปลอดภัยเสมอเหมือนเดิม ช่อง big บอกระบบเสียงว่าใช้ไฟล์ของรถใหญ่ชนิดไหน
   รอบ 220 ส่วนที่ 3 (ผู้บงการสั่ง 12 ธ.ค. 2569 02:03 รถพ่วง 18 ล้อ ตุ๊กตุ๊ก สองแถว รถท่อดัง รถเมล์จอดรับผู้โดยสาร รถเมล์และรถบรรทุกมีหลายคัน เสียงดัง):
     ชนิดรถใหม่ 4 ชนิด (รถพ่วงสิบแปดล้อ ตุ๊กตุ๊ก รถสองแถว มอเตอร์ไซค์ท่อดัง) วิ่งเฉพาะถนนเลียบเมือง ทุกชนิดมีเสียงบันทึกจริงของตัวเองแล้ว น้ำหนักเกิดรถเมล์ 6 รถบรรทุก 5 (เดิม 2 และ 2 ผู้บงการสั่งให้มีเยอะ)
     vmax = เพดานความเร็วของชนิดรถ (เมตรต่อวินาที รถคันยาววิ่งช้า) stop = จอดรับผู้โดยสารที่ป้ายรถเมล์ (รถเมล์และสองแถว วิ่งช่องซ้ายตลอด ไม่เปลี่ยนช่อง) stopP = โอกาสจอดที่ป้ายแต่ละป้าย
     ป้ายรถเมล์ 2 ป้าย (BST): ขาไปตะวันออกช่องซ้าย หน้ารถจอดที่คอลัมน์ 380 / ขาไปตะวันตกช่องซ้าย หน้ารถจอดที่คอลัมน์ 240 จอด 12 ถึง 30 วินาที เปิดประตู แล้วออกตัว (เหตุการณ์ bdo bgo ให้ระบบเสียง) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const CY=()=>MW.sys.city,W1d=()=>MW.sys.world,TMs=()=>MW.sys.time;
 /* รอบ 368 (กฎเหล็กข้อ 55 ผู้บงการสั่ง 1 ม.ค. 2570 01:33 รถวิ่งไปทุกเมือง): ตัวจำลองเดียวใช้ได้ทุกเมือง cur กราฟถนนของเมืองที่อยู่ (rgZ ของ citySystem.js สร้างเองจากผิวถนน) ว่าง = ย่านรื่นรมย์ cid รหัสเมือง
    Rg กราฟที่ใช้อยู่ Wd แผนที่ที่ใช้อยู่ hasT เมืองนี้มีรถวิ่งไหม inT ตอนนี้อยู่ในเมืองที่มีรถวิ่ง */
 let cur=null,cid='mw1';const Rg=()=>cur||CY().RG,Wd=()=>cur?cur.V:W1d(),hasT=id=>id==='mw1'||!!id&&!!CY().rgZ(id),inT=()=>MW.inMw===true&&(MW.zid==='mw1'||MW.zid===cid&&!!cur||hasT(MW.zid));
 const DT=.125,WDT=.25,WARM=75,LAG=5000,CAP=220,TRIM=200,U32=4294967296;
 /* ชนิดรถ (R22 5.2 ขนาดและค่าขับตาม R23 3.5 โอกาสจอดให้คนข้าม R23 5.1 น้ำหนักเกิด แบ่งให้เฉพาะชนิดที่มีเสียงจริง) */
 const VT={car:{th:'รถเก๋ง',len:5,wid:1.8,T:1.5,s0:2,a:1.5,b:2,bmax:9,snd:'car',w:{main:38,vil:40},yieldP:.14},
  taxi:{th:'แท็กซี่',len:5,wid:1.8,T:1.5,s0:2,a:1.5,b:2,bmax:9,snd:'car',w:{main:15,vil:0},yieldP:.14},
  moto:{th:'จักรยานยนต์',len:2.2,wid:.9,T:1,s0:1,a:2.5,b:2,bmax:10,snd:'moto',w:{main:30,vil:60},yieldP:.08},
  win:{th:'วินมอเตอร์ไซค์',len:2.2,wid:.9,T:1,s0:1,a:2.5,b:2,bmax:10,snd:'moto',w:{main:7,vil:0},yieldP:.08},
  rider:{th:'ไรเดอร์ส่งอาหาร',len:2.2,wid:.9,T:1,s0:1,a:2.5,b:2,bmax:10,snd:'moto',w:{main:10,vil:0},yieldP:.08},
  /* รอบ 220: รถใหญ่ (เสียงชั้นเดียวกับรถยนต์ ใช้ไฟล์ของตัวเองตามช่อง big) */
  bus:{th:'รถเมล์',len:12,wid:2.5,T:1.8,s0:2.5,a:1,b:2,bmax:9,snd:'car',big:'bus',w:{main:6,vil:0},yieldP:.2,vmax:50/3.6,stop:1,stopP:.85,nw:.25},
  truck:{th:'รถบรรทุกหกล้อ',len:7.5,wid:2.5,T:1.8,s0:2.5,a:1,b:2,bmax:9,snd:'car',big:'truck',w:{main:5,vil:0},yieldP:.14,vmax:50/3.6},
  /* รอบ 220 ส่วนที่ 3: ขนาดและการเร่งตาม R23 ข้อ 3.2 และ 5.3 (รถพ่วงกลุ่ม จ รถหนัก ตุ๊กตุ๊กกลุ่ม ค สามล้อ สองแถวกลุ่ม ข รถเล็ก) */
  semi:{th:'รถพ่วงสิบแปดล้อ',len:16,wid:2.5,T:2,s0:3,a:.6,b:1.5,bmax:9,snd:'car',big:'semi',w:{main:2,vil:0},yieldP:.1,vmax:40/3.6},
  tuk:{th:'ตุ๊กตุ๊ก',len:3,wid:1.5,T:1.2,s0:1.5,a:1.5,b:2.5,bmax:9,snd:'car',big:'tuk',w:{main:3,vil:0},yieldP:.1,vmax:45/3.6,nw:.5},
  song:{th:'รถสองแถว',len:5.5,wid:2,T:1.5,s0:2,a:1.5,b:2.5,bmax:9,snd:'car',big:'song',w:{main:3,vil:0},yieldP:.14,stop:1,stopP:.6,nw:0},
  loud:{th:'มอเตอร์ไซค์ท่อดัง',len:2.2,wid:.9,T:1,s0:1,a:2.5,b:2,bmax:10,snd:'car',big:'loud',w:{main:3,vil:0},yieldP:.05}};
 /* รถเข้าออกหมู่บ้านในส่วนที่ 1 เป็นรถของคนในบ้านเท่านั้น (รถเก๋ง 40 จักรยานยนต์ 60 จาก R23 5.1 คอลัมน์ซอย: สี่ล้อ 24 สองล้อส่วนตัว 36) แท็กซี่ วิน และไรเดอร์ที่มาส่งของแล้วกลับออก ทำในส่วนที่ 3 (ข้อตรวจ V210-1 ข้อ 18) */
 const TK=Object.keys(VT);TK.forEach(k=>{const P=VT[k];P.k=k;P.sab=2*Math.sqrt(P.a*P.b)});
 /* ตามเวลาไทย: [ชั่วโมงเริ่ม ชั่วโมงจบ ความหนาแน่น ความเร็วที่อยากได้ v0 กม./ชม. รถเข้าออกหมู่บ้าน 1 คันต่อกี่วินาที]
    ความหนาแน่น: R23 5.2 (1.0 = เร่งด่วนเช้า) แต่ช่วงเร่งด่วนเต็มใช้นิยามเดียวกับนาฬิกาของเกม (MW.sys.time.rushOf จันทร์ถึงศุกร์ 07:00-08:59 และ 16:30-19:29) ไม่ให้มีสองนิยาม (ข้อตรวจ V210-1 ข้อ 8)
      ช่วงไหล่ก่อนและหลังเร่งด่วนตามตาราง R23 (06-09 16-20) ใช้ 0.85 เสาร์อาทิตย์ไม่มีช่วงเร่งด่วน กลางวันสูงสุด 0.8 (ข้อเสนอของ R23)
    v0 คือความเร็วบนถนนโล่ง ไม่ใช่ความเร็วเฉลี่ย (ความเร็วเฉลี่ยของ R23 รวมเวลาติดไฟแดง ไฟแดงเสมือนนอกเขตทำให้ความเร็วเฉลี่ยต่ำลงเอง) ตัวเลข v0 และรถเข้าออกหมู่บ้านเป็นข้อเสนอ */
 const HR=[[0,5,.15,55,300],[5,6,.5,45,90],[6,9,.85,32,40],[9,11,.75,38,70],[11,13,.8,38,70],[13,16,.7,38,70],[16,20,.85,30,40],[20,24,.6,45,90]];
 const tp=ms=>{try{const T=TMs();return T.parts(T.gOf(ms))}catch(e){const d=new Date(ms+25200000);return{h:d.getUTCHours(),mi:d.getUTCMinutes(),wd:d.getUTCDay()}}};
 const hrow=ms=>{const p=tp(ms);const h=p.h+p.mi/60;for(const r of HR)if(h>=r[0]&&h<r[1])return{r,h,wd:p.wd};return{r:HR[0],h,wd:p.wd}};
 const rushNow=ms=>{try{const T=TMs();return T.rushOf(T.parts(T.gOf(ms)))}catch(e){return ''}};
 const dens=ms=>{const q=hrow(ms),r=q.r,ru=rushNow(ms);if(ru)return ru==='เย็น'?1.15:1;let d=r[2];if(r[0]===20)d=.6-.3*Math.max(0,Math.min(1,(q.h-20)/4));if(q.wd===0||q.wd===6){if(r[0]===6)d=.5;else if(d>.8)d=.8}return d};
 const vMain=ms=>(rushNow(ms)?Math.min(hrow(ms).r[3],30):hrow(ms).r[3])/3.6;
 const hVil=ms=>hrow(ms).r[4];
 const VSEC=25/3.6,VSOI=20/3.6,VTURN=4,VCREEP=1.4;
 /* ไฟแดงเสมือนนอกเขต (ขาไปตะวันออกที่ x 700 ขาไปตะวันตกที่ x -100) และไฟต้นทางที่ทำให้รถมาเป็นกลุ่ม: รอบไฟตามเวลา เขียวครึ่งรอบ เหลือง 3 วินาที (R23 5.3 ข้อเสนอ) */
 const cyc=ms=>{const q=hrow(ms);if(q.h>=22||q.h<5)return 120;if(rushNow(ms))return 300;return 180};/* รอบไฟ 180 และ 300 วินาที (R23 5.3) กลางคืน 120 เป็นข้อเสนอ */
 const OFS={E:0,W:.37,uE:.55,uW:.18};
 const sigOf=(key,ms)=>{const C=cyc(ms),g=C/2,ph=((Math.floor(ms/1000)+Math.floor(OFS[key]*C))%C+C)%C;return ph<g?'g':ph<g+3?'y':'r'};
 const SIGS=770;/* ตำแหน่งไฟแดงเสมือนตามช่องทาง (ขาไปตะวันออก x 620 ขาไปตะวันตก x -20 = 20 เมตรเลยแผงกั้น) แถวรถติดตอนเร่งด่วนจึงยาวเข้ามาในเขตได้จริง (ข้อตรวจ V210-1 ข้อ 24 ข้อเสนอ) */
 /* ---------- สถานะของตัวจำลอง (ตัวจริงหนึ่งชุด ตัวอุ่นถนนในหน่วยความจำแยกได้หลายชุด) ---------- */
 const mkS=()=>({V:[],by:{},simT:0,lastK:0,pend:[],z:{},peds:[],ev:[],idn:0,live:0,stepN:0});
 let LS=mkS();
 const TF={steps:0,ms:0,msMax:0,tickN:0,err:0,born:0,gone:0,yieldN:0,hornN:0,skidN:0,emergN:0,warm:0,reset:0,warnN:0,sayN:0,lcN:0,parkN:0,outN:0,inN:0,lastT:0,warmMs:0,warmMax:0,warmMid:0,msSum:0,msN:0,avg:0,drop:0,trim:0,fixN:0,pedOut:0,dangerN:0,dangerDrop:0};
 const WL=[];/* เวลาอุ่นถนน 5 ครั้งล่าสุด (ข้อตรวจ V210-2 ข้อ 13: ค่าสูงสุดตลอดเซสชันทำให้ตัวตรวจฟ้องไม่รู้จบ) */
 const HOMES=[];/* อาร์เรย์คงที่ (เติมในที่) ระบบอื่นและชุดทดสอบถือตัวเดียวกันได้ */
 const keepIf=(A,f)=>{let j=0;for(let i=0;i<A.length;i++){if(f(A[i]))A[j++]=A[i]}const n=A.length-j;A.length=j;return n};
 /* บ้านปลายทาง: ประตูรั้วของบ้านทุกหลังที่หน้าบ้านติดซอย (จากผังของระบบแผนที่) */
 const mkHomes=()=>{const W0=W1d(),C=CY();if(!W0||!C)return HOMES;const RG=C.RG,o=[];
  W0.ROWS.forEach(r=>{for(let i=0;i<r.n;i++){const u=W0.unit(r,i),gx=(u.g0+u.g1)/2;if(!(r.soi>=1&&r.soi<=4))continue;const t=RG.SOIJ[r.soi-1].t;
    if(gx>=20&&gx<=287){const li=RG.lane['s'+r.soi+'wi'],lo=RG.lane['s'+r.soi+'wo'];o.push({k:o.length,soi:r.soi,side:'w',ln:li.id,s:RG.sAt(li,gx,li.ay),lo:lo.id,so:RG.sAt(lo,gx,lo.ay),x:gx,y:t+5,hk:u.k})}
    else if(gx>=312&&gx<=580){const li=RG.lane['s'+r.soi+'ei'],lo=RG.lane['s'+r.soi+'eo'];o.push({k:o.length,soi:r.soi,side:'e',ln:li.id,s:RG.sAt(li,gx,li.ay),lo:lo.id,so:RG.sAt(lo,gx,lo.ay),x:gx,y:t+5,hk:u.k})}}});HOMES.length=0;o.forEach(h=>HOMES.push(h));return HOMES};
 const rnd=(a,b,c)=>CY().h32(CY().GEN,a+'|'+b,c)/U32;
 const pickT=(cls,u,ms)=>{let nt=false;if(cls==='main'&&ms>0){try{nt=hrow(ms).h<5}catch(e){nt=false}}/* รอบ 220: ตี 0 ถึงก่อนตี 5 รถเมล์และตุ๊กตุ๊กวิ่งน้อย รถสองแถวหยุดวิ่ง (ช่อง nw ตัวคูณน้ำหนักเกิดกลางดึก) */
  const wt=k=>VT[k].w[cls]*(nt&&VT[k].nw>=0?VT[k].nw:1);let tw=0;TK.forEach(k=>{tw+=wt(k)});if(!(tw>0))return 'car';let r=u*tw;for(const k of TK){r-=wt(k);if(r<0)return k}return 'car'};
 /* แผนการเดินทาง: ทางผ่าน / กลับบ้าน (เลี้ยวซ้ายเข้าประตูหมู่บ้าน ขึ้นเหนือ เลี้ยวเข้าซอย จอดหน้าบ้าน) / ออกจากบ้าน (ออกปากซอย ลงใต้ ออกประตูหมู่บ้าน เลี้ยวซ้ายเข้าถนนเลียบเมือง) */
 const planThru=ln=>[{ln,at:'exit'}];
 const planHome=h=>{const RG=CY().RG,j=RG.SOIJ[h.soi-1],t=h.side==='w'?j.wi:j.ei;return[{ln:'mE0',at:'turn',s:RG.GATE.in.sTurn,to:'vN',sIn:RG.GATE.in.sIn,conf:RG.GATE.conf.concat([RG.GATE.in.box])},{ln:'vN',at:'turn',s:t.sTurn,to:t.to,sIn:t.sIn,cross:t.cross,gw:t.gw,box:t.box},{ln:t.to,at:'park',s:h.s}]};
 const planOut=h=>{const RG=CY().RG,j=RG.SOIJ[h.soi-1],o=h.side==='w'?j.wo:j.eo;return[{ln:o.ln,at:'junc',j:o},{ln:'vS',at:'gate'},{ln:'mE0',at:'exit'}]};
 const vNew=(st,t,ln,s,v,mode,plan,id)=>{const P=VT[t];const C=CY();const iid=id||('x'+(++st.idn));return{id:iid,idn:(Number(String(iid).replace(/\D/g,'').slice(-9))||0),t,P,ln,s,v:v||0,a:0,st:'cruise',why:'',v0f:.9+.2*(C.h32(C.GEN,'vf',id||st.idn)/U32),mode,plan,pi:0,j:'',jT:0,stopT:0,born:st.simT,yd:{},hornN:0,hornT:-1e9,warnT:-1e9,lcT:-1e9,ox:0,oy:0,oT:0,x:0,y:0,hx:0,hy:0,gone:0,parkT:0,saidY:{}}};
 /* ---------- ตำแหน่งคนบนถนน (ผู้เล่น และผู้เล่นออนไลน์ในเขต) พิกัดในเขต ---------- */
 const myId=()=>{try{const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.auth&&M.auth.currentUser?M.auth.currentUser.uid:''}catch(e){return ''}};
 /* รอบ 227: แกนกลางของช่องทาง = ช่องที่ห่างเส้นกลางช่องทางไม่เกิน 1.5 ก้าว (ตัวรถจริงกว้าง 1.8 เมตรอยู่กลางช่องทาง) แถวรอยต่อระหว่างช่องซ้ายกับช่องขวาของถนนเลียบเมือง (แถว 293 และ 302) ไม่เป็นของช่องไหน
    รถของผู้เล่นขวางเฉพาะช่องที่ตัวรถอยู่จริง และระบบเบรกฉุกเฉินของรถผู้เล่นเห็นรถในจราจรเฉพาะในแกนกลางช่องทาง (เดิมใช้ทั้งแถบ รถของผู้เล่นที่ทับรอยต่อขวางรถทั้งสองช่องและถูกรถทั้งสองช่องขวาง จนติดยาวทั้งถนน) */
 const inCore=(L,l,t)=>!!L&&CY().RG.inB(L.band,l,t)&&Math.abs(L.dx?t-L.ay:l-L.ax)<=1.5;
 const coreLanes=(l,t,G)=>{const RG=G||Rg();return RG.lanesAtL(l,t).filter(id=>inCore(RG.lane[id],l,t))};
 const pedsNow=()=>{const o=[];try{const W0=Wd();if(!W0)return o;const CR9=MW.sys.car,inCar=!!(CR9&&typeof CR9.on==='function'&&CR9.on());const RI9=MW.sys.ride;if(!inCar&&!(RI9&&RI9.off9())&&MW.zone(S.x,S.y)){/* รอบ 378 388: นั่งรถรับส่งหรืออยู่บนสะพานลอย ไม่ใช่คนบนถนน */const p=W0.loc(S.x,S.y);if(p)o.push({l:p[0],t:p[1],me:1})}/* รอบ 227: นั่งในรถอยู่ (ขับเองหรือเป็นผู้โดยสาร) ไม่ใช่คนเดินถนน (เดิมช่องที่นั่งคนขับถูกนับเป็นคนเดินถนน รถคันอื่นเบรกแตรใส่เหมือนคนเดินลงถนน) */
   const v=HOOK.vc&&HOOK.vc(),L=v&&typeof v.liveList==='function'?v.liveList():[],me=myId(),n0=srv(),RV9=CR9&&typeof CR9.remDrive==='function'?CR9.remDrive():{cells:[],who:new Set()};(L||[]).forEach(q=>{try{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;if(Number.isFinite(q.t)&&q.t<n0-15000)return;/* ตำแหน่งค้างเกิน 15 วินาทีไม่นับ (ข้อตรวจ V210-1 ข้อ 25) */if(me&&String(q.id).split('~')[0]===me)return;if(RV9.who.has(String(q.id).split('~')[0])||RI9&&RI9.up9(String(q.id).split('~')[0]))return;/* รอบ 227: ผู้เล่นคนอื่นที่นั่งรถอยู่ ตัวรถนับเป็นรถข้างล่าง */if(!MW.zone(q.x,q.y))return;const p=W0.loc(q.x,q.y);if(p&&o.length<12)o.push({l:p[0],t:p[1],me:0})}catch(e){}})
   if(CR9&&CR9.cells){const C9=CR9.C||{},mv=!!C9.on,h=(C9.h|0)&7,sg=C9.g<0?-1:1,v9=mv&&Number.isFinite(C9.v)?C9.v:0,DX9=[0,1,1,1,0,-1,-1,-1],DY9=[-1,-1,0,1,1,1,0,-1],w9=mv&&(C9.th||C9.auto)?1:0;
    const put=(cs,cid,vx,vy,mine,w)=>{(cs||[]).forEach(c=>{if(o.length<96)o.push({l:c[0],t:c[1],me:0,car:1,cid,vx,vy,mine,w,ln:coreLanes(c[0],c[1])})})};
    put(CR9.cells(),'me',DX9[h]*sg*v9,DY9[h]*sg*v9,1,w9);put(typeof CR9.remCells==='function'?CR9.remCells():[],'rem',0,0,0,0);put(RV9.cells,'drv',0,0,0,0)}/* รอบ 223: ทุกช่องของรถเช่าของเจ้า (จอดหรือกำลังขับ) ส่วนที่ 2: ช่องบนถนนของรถผู้เล่นคนอื่นที่จอดอยู่ รวมกันไม่เกิน 96 ช่อง
    รอบ 227: ช่องของรถเป็นรถ ไม่ใช่คน มีความเร็ว (vx vy เมตรต่อวินาที) ช่องทางที่ขวาง (ln เฉพาะแกนกลางช่องทาง) รถของเจ้า (mine) และเจ้ากำลังพยายามไปต่อ (w) *//* รอบ 223: ทุกช่องของรถเช่าของเจ้า (จอดหรือกำลังขับ) รถคันอื่นหยุดก่อนถึงเหมือนหยุดให้คน ส่วนที่ 2: รวมช่องบนถนนของรถผู้เล่นคนอื่นที่จอดอยู่ รวมกันไม่เกิน 96 ช่อง */}catch(e){}return o};
 /* สถานะทางม้าลาย: มีคนบนผิวถนนฝั่งนั้นของทางม้าลาย (on) มีคนยืนรอที่จุดรอข้าม (wait) */
 const zebra=(st,peds)=>{const RG=Rg(),z={},inB=RG.inB;Object.keys(RG.xw).forEach(id=>{const q=RG.xw[id];Object.keys(q.z).forEach(c=>{const on9=q.z[c].on,wr=q.z[c].w;/* รอบ 368: กรอบจากกราฟของแต่ละเมือง */
   let on=0,wait=0,me=0;peds.forEach(p=>{if(p.car)return;/* รอบ 227: ตัวรถไม่ใช่คนข้ามทางม้าลาย (เดิมรถของผู้เล่นที่ทับทางม้าลายทำให้รถทั้งฝั่งหยุดรอตลอด) */if(inB(on9,p.l,p.t)){on=1;if(p.me)me=1}else if(wr.some(w=>inB(w,p.l,p.t))){wait=1;if(p.me)me=me||2}});
   const k=id+c,o=st.z[k]||{on:0,wait:0,ws:0,ev:'',w0:0};
   /* เจตนาจะข้าม = ยืนในจุดรอข้ามต่อเนื่องอย่างน้อย 1 วินาที (เดินผ่านทางเท้าเฉยๆ ไม่นับ ข้อตรวจ V210-1 ข้อ 23) */
   if(wait){if(!o.w0)o.w0=st.simT}else o.w0=0;const dwell=wait&&st.simT-o.w0>=1000;
   if(dwell&&!o.wait){o.ws=st.simT;o.ev=k+'@'+Math.floor(st.simT/1000)}if(!dwell&&!on)o.ev='';o.on=on;o.wait=dwell?1:0;o.me=me;z[k]=o})});st.z=z};
 /* ---------- ตัวช่วยคำนวณ ---------- */
 const idm=(P,v,v0,gap,dv)=>{const ss=P.s0+Math.max(0,v*P.T+v*dv/P.sab),g=Math.max(.1,gap),r=v/Math.max(.1,v0);return P.a*(1-r*r*r*r-(ss/g)*(ss/g))};
 const freeA=(P,v,v0)=>{const r=v/Math.max(.1,v0);return P.a*(1-r*r*r*r)};
 const canStop=(u,d)=>u.v<.5||u.v*u.v/(2*u.P.b)+1<=d;/* จอดอยู่แล้วหรือช้ามาก = หยุดต่อได้ */
 const laneOf=id=>Rg().lane[id];
 const v0Of=(u,L,simT)=>{let b=L.cls==='main'?vMain(simT):L.cls==='sec'?VSEC:VSOI;if(u.P.snd==='moto')b=Math.min(b*1.08,60/3.6);if(u.nv&&u.rider&&L.nl>2){if(u.fc&&L.j!==u.want)return Math.max(1.2,Math.min(60/3.6,(u.fs-u.s-12)/(2+6*Math.abs(L.j-u.want))));/* ยังไม่ได้ช่องที่ต้องเลี้ยว ชะลอรอช่องว่าง */return Math.max(b,60/3.6)}/* รอบ 388: แท็กซี่ที่มีผู้โดยสารวิ่ง 60 กิโลเมตรต่อชั่วโมงเมื่อทางโล่ง ยังตามคันหน้าและหยุดไฟแดงเหมือนทุกคัน */return Math.min(b*u.v0f,u.P.vmax>0?u.P.vmax:99)};/* รอบ 220: เพดานความเร็วของชนิดรถ */
 /* ---------- รอบ 220 ส่วนที่ 3: ป้ายรถเมล์ (ตำแหน่งตามช่องทาง คิดครั้งเดียว) ---------- */
 const BST=[{id:'bE',ln:'mE0',x:380,y:291,n:'ป้ายรถเมล์ขาไปตะวันออก ทางเท้าฝั่งเหนือ'},{id:'bW',ln:'mW0',x:240,y:304,n:'ป้ายรถเมล์ขาไปตะวันตก ทางเท้าฝั่งใต้'}],DW0=12000,DW1=18000;
 let BSS=null;/* รอบ 388 RQS: จุดที่มีคนเรียกรถเมล์อยู่ (ศาลา สถานีขนส่ง) ว่างเปล่าเมื่อไม่มีใครเรียก จราจรจึงเหมือนเดิมทุกอย่าง */const RQS=[];const bsOf=(ln,u)=>{try{if(cur){const b0=cur.bs&&cur.bs[ln]||null;if(!u||!RQS.length)return b0;let b=null;for(const q of [b0].concat(RQS)){if(!q||q.z&&(q.z!==cid||q.ln!==ln)||!(q.s>u.s-3.5))continue;const k=(u.bs||{})[q.id];if(k!==2&&k!==0&&(!b||q.s<b.s))b=q}return b||b0}/* รอบ 378: เมืองที่มีถนน 8 ช่องทาง ป้ายมาจากกราฟของเมืองนั้น */if(!BSS){const RG=CY().RG,o={};BST.forEach(b=>{const L=RG.lane[b.ln];if(L)o[b.ln]={id:b.id,s:RG.sAt(L,b.x,b.y),n:b.n}});BSS=o}return BSS[ln]||null}catch(e){return null}};
 const etaTo=(st,ln,sCp,win)=>{let best=Infinity;const A=st.by[ln]||[];for(const w of A){if(w.s>sCp+.5){if(w.s-w.P.len-1<sCp)return 0;continue}/* ตัวรถยังคร่อมจุดตัดอยู่ = ทางยังไม่ว่าง */if(w.s>sCp-(win||120)){const d=sCp-w.s;const t=w.v>.3?d/w.v:(d<6?1.5:Infinity);if(t<best)best=t}}return best};
 /* ตัวรถทับจุด sp ของช่องทาง: ช่วงเดียวกันทุกที่ (ตัวชน occ ตัวจำลอง ตัวตรวจ tf_ped ตัวถอยรถ) ท้ายรถ - 0.4 ถึงหน้ารถ + 0.4 เมตร คนที่อยู่หลังท้ายรถไม่นับว่าทับ (ข้อตรวจ V210-3) */
 const onBody=(u,sp)=>sp>u.s-u.P.len-.4&&sp<u.s+.4;
 const goIn=(st,ln,u)=>(st.by[ln]||[]).some(w=>w!==u&&w.j==='go'),waitIn=(st,ln,u)=>(st.by[ln]||[]).some(w=>w!==u&&w.j==='w2'&&w.jw!=='ped');/* ให้ฝั่งตรงข้ามไปก่อนเฉพาะเมื่อคันนั้นรอช่องว่างของรถ ไม่ใช่รอคน (ข้อตรวจ V210-3 ข้อ 10) */
 const spaceOk=(st,ln,s,P)=>{const A=st.by[ln]||[];for(const w of A){if(w.s>s-P.len-2.5&&w.s-w.P.len<s+P.s0+1)return false}return true};
 const pedS=(L,p)=>Rg().sAt(L,p.l,p.t);
 const ev=(st,kind,u)=>{if(!st.live)return;placeOne(u);st.ev.push({t:Date.now(),kind,id:u.id,type:u.t,x:u.x,y:u.y});if(st.ev.length>40)st.ev.splice(0,st.ev.length-40)};
 /* ---------- รถเกิด (ทุกวินาทีของเวลาเซิร์ฟเวอร์) ---------- */
 /* ---------- รอบ 368: แผนเดินทางและรถเกิดของเมืองอื่น ทุกอย่างมาจากเวลาเซิร์ฟเวอร์และแฮช ทุกเครื่องเห็นรถคันเดียวกัน ----------
    planZ ไล่ช่องทางไปเรื่อยๆ เลี้ยวซ้ายเข้าถนนอื่นได้ จอดหน้าบ้านได้ หรือวิ่งออกปลายถนน รถยาวเกิน 8 เมตรวิ่งตรงอย่างเดียว */
 const planZ=(ln,s,id,big)=>{const G=Rg(),P=[];for(let g=0;g<9;g++){const L=G.lane[ln];if(!L)break;const h=rnd('pz'+g,id,0),n=rnd('pn'+g,id,0);
   const V9=big?[]:(L.ut||[]).filter(x=>x.s>s+40);if(V9.length&&h<.15){const x=V9[Math.floor(n*V9.length)%V9.length];P.push({ln,at:'turn',u:1,s:x.s,to:x.to,sIn:x.sIn,box:x.box,cross:[{ln:x.to,s:x.sIn}],gw:[]});ln=x.to;s=x.sIn;continue}/* รอบ 378: กลับรถที่เกาะกลางเปิด */
   const T=big?[]:L.tn.filter(x=>x.s>s+14);if(T.length&&h<.4){const x=T[Math.floor(n*T.length)%T.length];P.push({ln,at:'turn',s:x.s,to:x.to,sIn:x.sIn,box:x.box,cross:[{ln:x.to,s:x.sIn}],gw:[]});ln=x.to;s=x.sIn;continue}/* เลี้ยวเข้าถนนอื่นต้องรอรถที่กำลังมาในช่องนั้น (เดิมดูแค่ที่ว่าง รถทางตรงมาเร็วจึงซ้อน) */
   const K=big?[]:L.pk.filter(x=>x>s+30);if(K.length&&(h>.8||g>4)){P.push({ln,at:'park',s:K[Math.floor(n*K.length)%K.length]});return P}
   const E=L.end;if(E.kind==='exit'||g===8){P.push({ln,at:'exit'});return P}if(E.kind==='junc'){P.push({ln,at:'junc',j:E.j});ln=E.j.to;s=E.j.sIn}else{P.push({ln,at:'turn',s:E.s,to:E.to,sIn:E.sIn,cross:[],gw:E.gw||[]});ln=E.to;s=E.sIn}}
  return P.length?P:[{ln,at:'exit'}]};
 /* ---------- รอบ 388 (ผู้บงการสั่ง 1 ม.ค. 2570 23:49 รถรับส่งต้องมารับจริง ห้ามวาร์ป): รถเมล์และแท็กซี่ที่มีคนเรียก ----------
   รถพวกนี้เป็นรถคันหนึ่งในจราจร ตามคันหน้า หยุดไฟแดง รอทางแยกเหมือนทุกคัน ต่างแค่รู้ที่หมาย
   planTo ไล่หาทางบนช่องชิดขอบทาง (ไปตรง เลี้ยวซ้าย ตามมุมถนน) คืนแผนรูปเดียวกับ planZ goal(ช่อง,ระยะ) คืนระยะที่เหลือ หรือว่างเมื่อไม่ใช่ที่หมาย
   svcPut เรียกรถมาที่จุดจอด ใช้คันที่วิ่งมาอยู่แล้วก่อน ไม่มีจึงให้คันใหม่เข้ามาจากต้นทางไกลหู   navS พาแท็กซี่ไปทีละผืน เปลี่ยนช่องเองเมื่อทางยาว เข้าซ้ายเมื่อใกล้เลี้ยว */
const kerbL=L=>L.kerb||!L.q?L:laneOf(L.q.g[L.carr][0].id)||L,atStop=(ln,s)=>(L,s0,m)=>L.id===ln&&s0<=s-m?s-s0:null,toExit=d=>(L,s0)=>L.carr===d&&L.end.kind==='exit'&&L.nl>1&&L.q&&(L.nl>2||L.q.one)?L.len-s0:null;
/* iL ช่องที่แท็กซี่อยู่ตอนนี้ ใส่มาแปลว่ากลับรถที่เกาะกลางเปิดได้ (ต้องเผื่อ 90 ก้าวให้เปลี่ยนไปช่องขวาสุด) */
const planTo=(ln,s,goal,m,iL,mi)=>{const G=Rg(),N=new Map(),Q=[],k0=ln+'@';if(!G.lane[ln])return null;N.set(k0,{i:ln,s,c:0,p:null,st:null});Q.push([0,k0]);let best=null;
  while(Q.length){let j=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[j][0])j=i;const k=Q.splice(j,1)[0][1],o=N.get(k);if(o.dn)continue;o.dn=1;if(best&&o.c>=best.c)break;const L=G.lane[o.i];if(!L)continue;const r=goal(L,o.s,o.p?2:m||2);if(r!==null&&(!best||o.c+r<best.c))best={c:o.c+r,k};
   const go=(to,sIn,c,st)=>{const t=G.lane[to];if(!t)return;const q=to+'@'+Math.round(sIn),e=N.get(q),n=o.c+c;if(e&&(e.dn||e.c<=n))return;N.set(q,{i:to,s:sIn,c:n,p:k,st});Q.push([n,q])};
   L.tn.forEach(x=>{if(x.s>o.s+(o.p?14:Math.max(14,(m||2)+6)))go(x.to,x.sIn,x.s-o.s+10,{ln:o.i,at:'turn',s:x.s,to:x.to,sIn:x.sIn,box:x.box,cross:[{ln:x.to,s:x.sIn}],gw:[]})});
   if(iL&&L.kerb&&L.q&&L.nl>2){const A=L.q.g[L.carr],I=G.lane[A[A.length-1].id],d9=ofL(I,L);I.ut.forEach(x=>{const B=G.lane[x.to],K=B&&kerbL(B);if(!K||!(x.s+d9>o.s+(o.p?90:(mi||2)+6)))return;go(K.id,x.sIn+ofL(B,K)+50,x.s+d9-o.s+110,{ln:I.id,at:'turn',u:1,inn:1,s:x.s,to:x.to,sIn:x.sIn,box:x.box,cross:[{ln:x.to,s:x.sIn}],gw:[]})})}
   const E=L.end;if(E.kind==='junc')go(E.j.to,E.j.sIn,L.len-o.s+40,{ln:o.i,at:'junc',j:E.j});else if(E.kind==='turn')go(E.to,E.sIn,L.len-o.s+5,{ln:o.i,at:'turn',s:E.s,to:E.to,sIn:E.sIn,cross:[],gw:E.gw||[]})}
  if(!best)return null;const P=[];let n=N.get(best.k);const z=n;while(n&&n.p){P.unshift(n.st);n=N.get(n.p)}return {plan:P,ln:z.i,s:z.s,c:best.c,n:P.length}};
/* ต้นทางที่ห่างจุดจอด d ก้าวตามถนน */
const upAt=(ln,s,d)=>{const G=Rg(),L=G.lane[ln];if(!L)return null;if(s-d>=2)return {ln,s:s-d};let b=null;for(const i of G.order){const P=G.lane[i];if(!P.kerb||i===ln)continue;const t=(x,sIn,at)=>{if(x!==ln||sIn>s-10)return;const q=at-(d-(s-sIn));if(q>=2&&(!b||P.nl>laneOf(b.ln).nl))b={ln:i,s:q}};P.tn.forEach(x=>t(x.to,x.sIn,x.s));if(P.end.kind==='junc')t(P.end.j.to,P.end.j.sIn,P.len-.3);else if(P.end.kind==='turn')t(P.end.to,P.end.sIn,P.end.s)}return b||(s>70?{ln,s:3}:null)};
const svcCz=(ln,s)=>({ln,s,ph:0,go:0,t0:0,D:150000,k:'c',m:1,th:VT.taxi.th,thr:.45,bays:[],b:-1,eng:1,rpm:900,g:1,stU:0,pos:null,mv:null});
/* คันนี้จะวิ่งผ่านจุด s ของช่องทางที่อยู่ ไม่เลี้ยวหรือจอดที่อื่นก่อน */
const goesTo=(u,s)=>{const c=u.plan[u.pi];return !!c&&(c.at==='exit'||c.at==='junc'||c.s>=s-1)};
const clrTo=(ln,a,b)=>{const L=laneOf(ln);return !!L&&!L.sg.some(x=>x.J&&x.s>a&&x.s<b)};/* ไม่มีเส้นหยุดไฟแดงคั่นระหว่างสองจุด */
const svcOf=id=>LS.V.find(u=>u.svc===id&&!u.gone)||null;
/* o {id ผู้เรียก, t ชนิด, ln s จุดจอด}  คืนรถที่กำลังมา ว่าง = ถนนยังไม่มีที่ว่างให้รถเข้ามา ลองใหม่รอบหน้า */
const svcPut=o=>{try{if(!cur||!inT()||!laneOf(o.ln))return null;const h=svcOf(o.id);if(h&&!o.nr)return h;const P=VT[o.t],tx=o.t==='taxi',rel=u=>{if(h&&h!==u){h.svc='';if(h.cz){h.cz.ph=2;h.cz.go=1}}return u};/* nr = คันจริงของเพื่อนจอดแล้ว ของเราต้องตามให้ทัน คันเดิมที่ติดอยู่ไกลปล่อยไปตามทาง 1 หาที่ไกลหน่อยที่ไม่มีไฟแดงคั่น 2 ที่ใกล้สุดที่ว่าง */
  if(tx){const e=LS.V.filter(u=>u.t==='taxi'&&!u.svc&&!u.cz&&!u.rider&&!u.gone&&u.ln===o.ln&&o.s-u.s>50&&o.s-u.s<(o.nr?120:260)&&!u.j&&(!o.nr||clrTo(u.ln,u.s,o.s))&&(goesTo(u,o.s)||u.plan[u.pi].s-u.s>40)).sort((a,b)=>b.s-a.s)[0];if(e){e.svc=o.id;e.cz=svcCz(o.ln,o.s);if(!goesTo(e,o.s)){e.plan=planZ(o.ln,o.s+8,e.id,false);e.pi=0}return rel(e)}}
  for(const d of o.nr>1?[32,24,16,10]:o.nr?[80,90,70,110,58,46,38]:[190,150,240,110,300,90]){const q=upAt(o.ln,o.s,d),L=q&&laneOf(q.ln);if(!L||o.nr&&(q.ln!==o.ln||!clrTo(q.ln,q.s,o.s))||q.s>L.len-10||L.sg.some(x=>x.J&&q.s>x.s-2&&q.s-P.len<x.e+1)||!spaceOk(LS,q.ln,q.s,P))continue;const p=[L.ax+L.dx*q.s,L.ay+L.dy*q.s];if(o.nr!==2&&LS.peds.some(k=>!k.car&&Math.hypot(k.l-p[0],k.t-p[1])<(o.nr?30:65)))continue;const r=planTo(q.ln,q.s,atStop(o.ln,o.s),o.nr?4:20);if(!r)continue;
   let pl=r.plan;if(tx)pl=pl.concat(planZ(o.ln,o.s+8,o.id,false));else{const T=laneOf(o.ln),x=T.nl>2?null:planTo(o.ln,o.s+4,(L,s0)=>L.nl>2?0:null,4);pl=pl.concat(x?x.plan.concat(planZ(x.ln,x.s,o.id,true)):planZ(o.ln,o.s+4,o.id,true))}
   const u=vNew(LS,o.t,q.ln,q.s,o.nr?Math.min(6,Math.sqrt(2.2*(d-3))):6,'thru',pl,'sv'+o.id+(o.nr?'n'+(TF.svcN|0):''));u.svc=o.id;if(tx)u.cz=svcCz(o.ln,o.s);LS.V.push(u);TF.born++;TF.svcN=(TF.svcN|0)+1;index(LS);place(LS);return rel(u)}return null}catch(e){TF.err++;MW.er('traffic','เรียกรถรับส่ง',e);return null}};
/* แท็กซี่ไปที่หมาย u.nv(ผืน,ทิศของช่องทาง) คืน {ln,s} จุดจอดในผืนนี้ หรือ {d ทิศที่ออกจากผืน} หรือว่าง = วิ่งตามถนนไปก่อน */
const navS=(st,u)=>{const L=laneOf(u.ln);if(!L||u.j||!u.cz||u.cz.ph!==2)return;const k=u.ln+'|'+cid+'|'+(u.nvK||'');if(u.nk===k&&(u.nr&&u.plan===u.nP||st.simT-(u.nT||0)<1000))return;const c=u.plan[u.pi];if(u.nk===k&&u.plan===u.nP&&c&&c.at==='turn'&&c.s-u.s<60)return;u.nk=k;u.nT=st.simT;u.nr=0;
  const K=kerbL(L),on=K===L,s=u.s+(on?0:ofL(L,K)),g=u.nv(cid,L.carr,u),m0=Math.max(14,u.v*u.v/3.2+8),m=m0+L.j*6,/* ระยะเบรก บวกที่ว่างสำหรับเปลี่ยนช่องละ 6 ก้าว */r=g?planTo(K.id,s,g.d?toExit(g.d):atStop(g.ln,g.s),m,u.ln,m0+(L.nl-1-L.j)*6):null,f=r?r.n?r.plan[0]:g.d?{s:1e9}:g:null,inn=!!f&&!!f.inn,near=!!f&&(f.s===undefined?L.len:inn?f.s+ofL(laneOf(f.ln),K):f.s)-s<320,lo=L.nl<=2;u.nb=r?0:1;u.fc=near?1:0;u.fs=near?u.s+(f.s===undefined?L.len:inn?f.s+ofL(laneOf(f.ln),K):f.s)-s:0;/* ระยะของจุดเลี้ยวหรือจุดจอดในช่องที่อยู่ตอนนี้ */
  if(inn&&near&&f.ln===u.ln){u.want=L.nl-1;u.pi=0;u.plan=u.nP=[f].concat(planZ(f.to,f.sIn,u.id,true));u.nr=1;return}
  if(on&&r&&!inn&&(near||lo)){u.want=0;u.pi=0;if(!r.n&&!g.d){u.cz.ln=g.ln;u.cz.s=g.s;u.cz.ph=0;u.cz.go=0;u.cz.t0=0;u.plan=u.nP=planZ(g.ln,g.s+8,u.id,false);u.nr=1;return}
   {const i=r.plan.findIndex(x=>x.inn),P=i>=0?r.plan.slice(0,i):r.plan,z=i>=0?[r.plan[i-1].to||r.plan[i-1].j.to,.5]:null;u.plan=u.nP=P.concat(z?planZ(z[0],z[1],u.id,true):g.d?planZ(r.ln,r.s,u.id,true):planZ(g.ln,g.s+8,u.id,false))}u.nr=r.n?1:0;return}
  u.want=near?inn?L.nl-1:0:Math.min(2,L.nl-1);u.pi=0;u.plan=u.nP=planZ(u.ln,u.s,u.id,true)};
const typZ=(L,k,ms,ex)=>{const t=pickT(L.cls==='main'?'main':'vil',rnd('tz',L.id,k),ms);return VT[t].len>8&&!ex?'car':t};
 /* รอบ 378 เมืองหลวง: เมืองที่มีถนน 8 ช่องทางรถหนาแน่นทุกย่านทั้งวัน กลางดึกยังมีเกือบครึ่งของกลางวัน */
 const densZ=(G,ms)=>{const d=dens(ms);return G&&G.cap?.5+.52*d:d};
 const spawnZ=(st,k,add)=>{const G=cur,ms=k*1000,d=densZ(G,ms);
  G.sp.forEach(q=>{const mult=Math.floor(k/20+rnd('pl',G.zid+q.ln,0)*4)%2?1.5:.5;if(!(rnd('sp',G.zid+q.ln,k)<Math.min(.95,d/3.2*q.w*mult)))return;const L0=laneOf(q.ln),ex=L0.end.kind==='exit',t=typZ(L0,k,ms,ex),id=G.zid+q.ln+'_'+k,kerb=!L0.pair||!!VT[t].stop||rnd('lz',q.ln,k)<(L0.nl>2?.3:.6);let ln=kerb?q.ln:L0.pair;if(!kerb&&L0.nl>2){const g9=L0.q.g[L0.carr];ln=g9[1+Math.floor(rnd('lj',id,0)*(g9.length-1))%(g9.length-1)].id}add({id,t,ln,mode:'thru',plan:planZ(ln,0,id,VT[t].len>8),at:st.simT,s:0})});
  if(G.hm.length&&rnd('oz',G.zid,k)<Math.max(.6,Math.min(4,G.hm.length/40))*(G.sp.length?1:2)/hVil(ms)){const h=G.hm[CY().h32(G.zid,'hz',k)%G.hm.length],id=G.zid+'o'+k,t=pickT('vil',rnd('to',G.zid,k),ms);add({id,t,ln:h.ln,mode:'out',plan:planZ(h.ln,h.s,id),at:st.simT,s:h.s})}};
 const outZ=(st,q)=>{const P=VT[q.t],L=laneOf(q.ln);if(!spaceOk(st,q.ln,q.s,P)||etaTo(st,q.ln,q.s-P.len,60)<5||st.peds.some(p=>Rg().inB(L.band,p.l,p.t)&&Math.abs(Rg().sAt(L,p.l,p.t)-(q.s-P.len/2))<P.len/2+1.5)){TF.drop++;return}const u=vNew(st,q.t,q.ln,q.s,0,'out',q.plan,q.id);u.st='stopped';u.why='start';u.stopT=st.simT-3000;st.V.push(u);(st.by[q.ln]=st.by[q.ln]||[]).push(u);TF.born++;TF.outN++;if(P.snd==='car')ev(st,'start',u)};
 /* เข้าเมือง: วางรถที่เกิดใน 90 วินาทีที่แล้วตามทางที่ควรวิ่งมาถึงทันที ไม่จำลองย้อนหลังทีละก้าว หน้าเกมจึงไม่สะดุด (กฎเหล็กข้อ 46) */
 const seedZ=(st,t)=>{const t0=performance.now();clear(st);const K=Math.floor(t/1000)-2;st.simT=t-2000;st.lastK=K;const lv=st.live;st.live=0;
  for(let k=K-90;k<=K;k++)spawnZ(st,k,q=>{let pi=0,s=q.s,d=(K-k)*Math.min(v0Of({v0f:1,P:VT[q.t]},laneOf(q.ln),t),12)*.8;while(pi<q.plan.length){const x=q.plan[pi],L=laneOf(x.ln),e=x.at==='turn'||x.at==='park'?x.s:L.len;if(s+d<e-6)break;if(x.at==='exit'||x.at==='park')return;d-=Math.max(0,e-s)+20;s=x.at==='junc'?x.j.sIn:x.sIn;pi++;if(d<0)d=0}if(pi>=q.plan.length)return;const ln=q.plan[pi].ln;s+=d;if(!spaceOk(st,ln,s,VT[q.t]))return;const u=vNew(st,q.t,ln,s,0,q.mode==='out'?'thru':q.mode,q.plan,q.id);u.pi=pi;u.v=Math.min(v0Of(u,laneOf(ln),t),12)*.8;st.V.push(u);(st.by[ln]=st.by[ln]||[]).push(u)});
  for(let i=0;i<8;i++)step(st,WDT,[]);st.live=lv;st.simT=Math.max(st.simT,t-50);return performance.now()-t0};
 /* รอบ 376 (B376-05): เครื่องช้าจนจราจรต้องสร้างใหม่ รถของชาวเมืองที่กำลังมาหรือจอดอยู่หน้าร้านต้องไม่หาย เก็บไว้ก่อนสร้างใหม่แล้ววางคืนที่เดิม รถที่เพิ่งสร้างซึ่งทับที่กันถูกถอนออก */
 const czSave=st=>{try{return {t:st.simT,V:st.V.filter(u=>!u.gone&&(u.rider||u.svc||u.cz&&u.cz.ph<3)),P:st.pend.filter(q=>q.cz)}}catch(e){return null}};
 const czBack=(st,k)=>{try{if(!k||!(k.V.length+k.P.length))return;const d=st.simT-k.t;k.V.forEach(u=>{if(!laneOf(u.ln)||st.V.some(x=>x.id===u.id))return;if(!u.cz||!u.cz.pos)for(let i=st.V.length-1;i>=0;i--){const x=st.V[i];if(x.ln===u.ln&&Math.abs(x.s-u.s)<(x.P.len+u.P.len)/2+4)st.V.splice(i,1)}if(u.cz)['t0','kT','stU','gt','wt','hT'].forEach(k=>{if(u.cz[k])u.cz[k]+=d});if(u.bsT)u.bsT+=d;if(u.stopT)u.stopT+=d;st.V.push(u)});k.P.forEach(q=>{if(!st.pend.some(x=>x.id===q.id)&&!st.V.some(x=>x.id===q.id)){q.at=st.simT;st.pend.push(q)}});index(st);TF.czKeep=(TF.czKeep|0)+k.V.length}catch(e){TF.err++;MW.er('traffic','คืนรถของชาวเมือง',e)}};
 const czSpawn=(st,k)=>{try{const PP=MW.sys.people;if(!PP||!PP.carsAt||!st.live)return;PP.carsAt(cid,k).forEach(c=>{const L=laneOf(c.ln);if(!L||!VT[c.t]||st.V.some(u=>u.id===c.id)||st.pend.some(q=>q.id===c.id))return;const bike=VT[c.t].snd==='moto',h9=VT[c.t].len/2,bs=(c.bays||(PP.baysOf?PP.baysOf(cid,c.ln):[])).map(B=>({a:B.a,b:B.b,lip:B.lip,in:B.a-9+h9}));L.czn=c.sg||(PP.sgOf?PP.sgOf(cid,c.ln):1)||1;
   const z={ln:c.ln,s:c.s+h9,ph:0,go:0,t0:0,D:150000,k:bike?'b':'c',m:c.m|0,th:c.th||'',thr:c.thr||.65,bays:bs,b:-1,eng:1,rpm:0,g:1,stU:0,pos:null,mv:null};if(!cvT(z))return;if(bs.length){const tmp={P:VT[c.t]};z.b=bs.findIndex((B,i)=>B.in>4&&czFree(st,tmp,z,i));if(z.b<0){TF.czFull=(TF.czFull|0)+1;return}/* ช่องจอดเต็ม คนนี้ไม่มารอบนี้ */z.s=bs[z.b].in}
   const e9=bs.length?Math.max(...bs.map(B=>B.a))+12:z.s+5;st.pend.push({id:c.id,t:c.t,ln:c.ln,mode:'thru',plan:cur?planZ(c.ln,e9,c.id,false):planThru(c.ln),at:st.simT,cz:z})})}catch(e){TF.err++;MW.er('traffic','รถของชาวเมือง',e)}};  const spawnSec=(st,k)=>{czSpawn(st,k);if(cur)return spawnZ(st,k,q=>q.mode==='out'?outZ(st,q):st.pend.push(q));const ms=k*1000,C=CY(),RG=Rg(),d=dens(ms),lam=d/3.2;
  ['E','W'].forEach(dir=>{const mult=sigOf('u'+dir,ms)==='g'?1.6:.4;const p=Math.min(.95,lam*mult);if(rnd('sp',dir,k)<p){const t=pickT('main',rnd('ty',dir,k),ms),moto=VT[t].snd==='moto';
    const kerb=!!VT[t].stop||rnd('ln',dir,k)<(moto?.7:.55);/* รอบ 220: รถที่จอดรับผู้โดยสารเกิดในช่องซ้ายเสมอ */const ln=dir==='E'?(kerb?'mE0':'mE1'):(kerb?'mW0':'mW1');st.pend.push({id:dir+k,t,ln,mode:'thru',plan:planThru(ln),at:st.simT})}});
  if(!HOMES.length)return;const hv=hVil(ms),hh=hrow(ms).h,mo=hh>=5&&hh<10,evn=hh>=16&&hh<21,fo=mo?1.6:evn?.5:1,fi=mo?.5:evn?1.6:1;/* เช้าคนออกจากบ้าน เย็นกลับบ้าน (ข้อเสนอ) */
  if(rnd('out','',k)<fo/hv){const h=HOMES[C.h32(C.GEN,'oh',k)%HOMES.length],t=pickT('vil',rnd('tyo','',k)),Lh=laneOf(h.lo);if(!spaceOk(st,h.lo,h.so,VT[t])||(Lh&&st.peds.some(p=>RG.inB(Lh.band,p.l,p.t)&&Math.abs(RG.sAt(Lh,p.l,p.t)-(h.so-VT[t].len/2))<VT[t].len/2+1.5))){TF.drop++}else{/* มีคนยืนตรงที่รถจะออกจากบ้าน = ไม่เกิดวินาทีนั้น */const u=vNew(st,t,h.lo,h.so,0,'out',planOut(h),'o'+k);u.st='stopped';u.why='start';u.home=h.k;u.stopT=st.simT-3000;/* จอดอยู่หน้าบ้านมาก่อน (ใช้ตัดสินเสียงออกตัวของจักรยานยนต์) */st.V.push(u);(st.by[h.lo]=st.by[h.lo]||[]).push(u);TF.born++;TF.outN++;if(u.P.snd==='car')ev(st,'start',u)}}
  if(rnd('in','',k)<fi/hv){const h=HOMES[C.h32(C.GEN,'ih',k)%HOMES.length],t=pickT('vil',rnd('tyi','',k));st.pend.push({id:'i'+k,t,ln:'mE0',mode:'home',plan:planHome(h),home:h.k,at:st.simT})}};
 const tryPend=st=>{if(!st.pend.length)return;const keep=[];st.pend.forEach(q=>{if(st.simT-q.at>(q.cz?90000:10000)){TF.drop++;return}/* รถของชาวเมืองรอช่องว่างเข้าถนนได้ 90 วินาที รถทั่วไป 10 วินาทีเท่าเดิม */const P=VT[q.t],L=laneOf(q.ln);const A=st.by[q.ln]||[];let ok=true,lv=null;
   for(const w of A){if(w.s-w.P.len<P.s0+4+P.len){ok=false;break}if(!lv||w.s<lv.s)lv=w}
   if(!ok||keep.some(x=>x.ln===q.ln)){keep.push(q);return}const u=vNew(st,q.t,q.ln,0,0,q.mode,q.plan,q.id);if(q.home!==undefined)u.home=q.home;if(q.cz)u.cz=q.cz;u.v=Math.min(v0Of(u,L,st.simT),lv?Math.max(0,lv.v):99);st.V.push(u);TF.born++;if(q.mode==='home')TF.inN++;(st.by[q.ln]=st.by[q.ln]||[]).push(u)});st.pend=keep.slice(-12)};
 const index=st=>{const by={};for(const u of st.V){if(u.cz&&u.cz.pos)continue;/* รอบ 378: อยู่ในลานจอด ไม่อยู่ในแถวของช่องทาง */(by[u.ln]=by[u.ln]||[]).push(u)}Object.keys(by).forEach(k=>by[k].sort((a,b)=>b.s-a.s));st.by=by};
 const jamX=(st,u,L,x)=>{let w=null;for(const q of st.by[L.id]||[])if(q!==u&&q.s>x.s&&(!w||q.s<w.s))w=q;return !!w&&w.v<1.5&&w.s-w.P.len<x.e+u.P.len+2.5};
 /* ---------- ค่าเร่งของหนึ่งคัน (ค่าต่ำสุดของทุกข้อจำกัด) ---------- */
 const accel=(st,u,L,lead,peds)=>{const P=u.cz?cvP(u):u.P,v=u.v;let v0=v0Of(u,L,st.simT),why='',a,hold=0,em=null,hp=null;const step=u.plan[u.pi]||{};
  /* ใกล้จุดเลี้ยว ชะลอเป็นความเร็วเลี้ยว */
  if((step.at==='turn')&&step.s-u.s<25&&step.s-u.s>-1){const vt=L.nl>2&&!step.u&&L.end.kind==='turn'&&step.to===L.end.to?(L.end.w?14:8):VTURN;/* รอบ 378: โค้งของถนน 8 ช่องทางกว้าง เข้าโค้งราว 30 กิโลเมตรต่อชั่วโมง */if(v0>vt)v0=Math.min(v0,vt+Math.max(0,step.s-u.s)/25*(v0-vt))}
  if(step.at==='junc'||step.at==='gate'){if(u.j==='creep')v0=Math.min(v0,VCREEP)}
  if(u.mode==='home'&&step.at==='park'&&step.s-u.s<20)v0=Math.min(v0,3);
  a=lead?idm(P,v,v0,lead.s-lead.P.len-u.s,v-lead.v):freeA(P,v,v0);if(lead&&a<0&&lead.v<.3)why='queue';
  const lim=(gap,w)=>{const b=idm(P,v,v0,gap,v);if(b<a){a=b;why=w}};
  if(u.cyT>st.simT){const b=Math.max(-2,idm(P,v,v0,Math.max(.5,u.cyS-u.s),v-u.cyV));if(b<a)a=b}/* รอบ 388: แท็กซี่เปิดไฟเลี้ยวขอเข้าช่อง คันที่ตามหลังผ่อนให้ทางแบบนุ่ม */
  /* รอบ 378: โค้งของถนน 8 ช่องทาง เห็นท้ายคันหน้าที่เข้าโค้งไปแล้ว ตามกันต่อเนื่อง ไม่พุ่งเข้าโค้งไปซ้อน */
  if(step.at==='turn'&&L.nl>2&&!step.u&&L.end.kind==='turn'&&step.to===L.end.to&&step.s-u.s<50){let w=null;for(const q of st.by[step.to]||[])if(!w||q.s<w.s)w=q;if(w&&!lead){const b=idm(P,v,v0,step.s-u.s+w.s-w.P.len-step.sIn,v-w.v);if(b<a){a=b;if(w.v<.3)why='queue'}}
   /* ถนนแคบลง สองช่องรวมเป็นช่องเดียว: สลับกันเข้าทีละคัน คันที่ใกล้ปากทางกว่าไปก่อน อีกคันตามหลังเหมือนอยู่ช่องเดียวกัน */
   if(L.end.sib)for(const S9 of L.end.sib){const Ls=laneOf(S9),dm=L.len-u.s;let n=null,nd=-1;for(const q of st.by[S9]||[]){const dw=Ls.len-q.s;if((dw<dm||dw===dm&&S9<L.id)&&dw>nd){nd=dw;n=q}}if(n){const b=idm(P,v,v0,Math.max(.1,dm-nd-n.P.len),v-n.v);if(b<a){a=b;if(n.v<.3)why='queue'}}}}
  /* คนบนถนนในแถบของช่องทางนี้ (กันชนต้องห่างตัวคนอย่างน้อย 0.5 เมตร) */
  for(const p of peds){if(p.car){if(!p.ln||p.ln.indexOf(L.id)<0)continue;const sp=pedS(L,p);if(onBody(u,sp)){hold=1;why='car';hp=hp||p;continue}if(sp>u.s&&sp-u.s<90){const vl=Math.max(0,p.vx*L.dx+p.vy*L.dy),b=idm(P,v,v0,Math.max(.1,sp-.5-u.s),v-vl);if(b<a){a=b;why='car';em=p}}continue}
   /* รอบ 227: รถของผู้เล่นเป็นรถคันหน้า ตามด้วยความเร็วของรถผู้เล่นตามทิศของช่องทาง (เดิมนับเป็นคนยืนนิ่ง รถที่ตามหลังเบรกหยุดทั้งที่รถผู้เล่นวิ่งอยู่) */
   if(!Rg().inB(L.band,p.l,p.t))continue;const sp=pedS(L,p);
   if(onBody(u,sp)){hold=1;why='ped';hp=hp||p;continue}/* คนที่ตัวรถทับ (ใช้ถอยรถ) แยกจากคนข้างหน้า (ข้อตรวจ V210-3 ข้อ 8) */
   if(sp>u.s&&sp-u.s<90){const gap=sp-.8-u.s;const b=idm(P,v,v0,gap,v);if(b<a){a=b;why='ped';em=p}}}
  /* ทางม้าลาย (ถนนเลียบเมือง): คนอยู่บนผิวถนนฝั่งนี้ = หยุดถ้าหยุดทัน / คนยืนรอ = บางคันจอดให้ (ตัดสินครั้งเดียวต่อคันต่อการรอ) */
  if(L.cls==='main'||L.xw.length){for(const x of L.xw){const d=x.s-u.s;if(d<-.5||d>70)continue;const z=st.z[x.id+L.carr];if(!z)continue;let stop=0;
    if(z.on){if(u.yd[x.id]===2||canStop(u,d)){u.yd[x.id]=2;stop=1}}
    else if(z.wait&&z.ev&&!(cur&&cur.xw[x.id]&&cur.xw[x.id].sig)){/* รอบ 378: ทางม้าลายที่มีไฟ รถไปตามไฟ ไม่หยุดให้เองตอนไฟเขียว */const key=x.id+z.ev;if(u.yd[key]===undefined){u.yd[key]=canStop(u,d)&&rnd('yield',u.id,key)<P.yieldP?1:0;if(u.yd[key]===1){TF.yieldN++;if(z.me&&st.live)yieldSay(u)}}if(u.yd[key]===1&&u.stopT&&st.simT-u.stopT>12000){u.yd[key]=0}if(u.yd[key]===1)stop=1}
    else if(u.yd[x.id]===2)u.yd[x.id]=0;
    if(stop)lim(Math.max(.1,d)+P.s0-.1,z.on?'ped':'yield')}
   /* รอบ 220: ป้ายรถเมล์ รถที่จอดรับผู้โดยสาร ตัดสินครั้งเดียวต่อคันต่อป้าย (แฮชของรหัสรถ ทุกเครื่องเหมือนกัน) จอดให้หน้ารถตรงป้าย */
   if(P.stop){const B=bsOf(L.id,u);if(B){u.bs=u.bs||{};if(u.bs[B.id]===undefined)u.bs[B.id]=B.rq?(canStop(u,B.s-u.s)?1:0):rnd('bst',u.id,B.id)<P.stopP?1:0;if(u.bs[B.id]===1){const d=B.s-u.s;if(d>-1.5&&d<90)lim(Math.max(.1,d)+P.s0-.1,'park')}}}
   /* ไฟแดงเสมือนนอกเขต */
   const d=cur?-1:SIGS-u.s;if(d>-.5&&d<160){const sg=sigOf(L.carr,st.simT);if(sg==='r'||(sg==='y'&&canStop(u,d)))lim(Math.max(.1,d)+P.s0-.1,'red')}}
  /* รอบ 368: สี่แยกของเมืองอื่น สองทิศสลับกันไปตามรอบเวลาของเซิร์ฟเวอร์ */
  if(L.sg)for(const x of L.sg){const d=x.s-u.s;if(d>-.5&&d<70){const g=x.J?CY().sgB(x,st.simT).c:CY().sgx(x.g,x.ph,st.simT),no=g==='r'||(g==='y'&&canStop(u,d));if(no)lim(Math.max(.1,d)+P.s0-.1,'red');else if(x.J&&d<30&&!(step.at==='turn'&&step.s<x.e)&&canStop(u,d)&&jamX(st,u,L,x))lim(Math.max(.1,d)+P.s0-.1,'queue')}}/* รอบ 378: เขียวแล้วแต่ข้างหน้าเลยแยกไปยังติด รอหลังเส้น ไม่จอดขวางกลางแยก */
  /* ปากซอย ประตูหมู่บ้าน จุดเลี้ยว ที่จอดหน้าบ้าน */
  const jwhy=u.jw==='ped'?'ped':'junc';/* รอเพราะมีคน = จอดรอให้คนข้าม (ข้อตรวจ V210-2 ข้อ 3) */
  if(step.at==='junc'){const sL=L.len-.3,d=sL-u.s;if(u.j!=='go'&&d<60)lim(Math.max(.1,d)+P.s0-.1,jwhy)}
  if(step.at==='gate'){const G=Rg().GATE.out,sL=u.j==='creep'||u.j==='w2'||u.j==='go'?G.s2:G.s1,d=sL-u.s;if(u.j!=='go'&&d<60)lim(Math.max(.1,d)+P.s0-.1,jwhy)}
  if(step.at==='turn'&&u.j==='w1'){const d=step.s-u.s;lim(Math.max(.1,d)+P.s0-.1,jwhy)}/* รอบ 385 (B385-01) รอบ 387 ใช้กับทุกการเลี้ยว (รถที่รอเลี้ยวนานเพราะไฟคนข้ามเคยไหลเลยจุดเลี้ยวไปจนพ้นปลายช่องทาง): รถที่รอกลับรถต้องหยุดรอ แม้เบรกไม่ทันจนเลยจุดกลับไปแล้ว เดิมเลยเกิน 1 ก้าวตัวคุมเลิกคุม รถไหลต่อไปได้ถึง 12 ก้าวทั้งที่ยังรออยู่ */
  if(step.at==='park'){const d=step.s-u.s;lim(Math.max(.1,d)+P.s0-.1,'park')}   if(u.cz&&u.cz.ph<2&&u.ln===u.cz.ln){const d=u.cz.s-u.s;if(d>-1.5&&d<90)lim(Math.max(.1,d+(u.cz.bays&&u.cz.bays.length&&!u.cz.wt?2.5:0))+P.s0-.1,'park')}/* รอบ 376: รถของชาวเมืองจอดชิดขอบทางหน้าร้านสะดวกซื้อ */
  if(a<-P.bmax)a=-P.bmax;return{a,why,hold,em:hold?hp:em}};
 /* ---------- ปากซอยและประตูหมู่บ้าน: ตัดสินใจไปเมื่อปลอดภัย (ล็อกการตัดสินใจ) ---------- */
 /* คนที่ขวางทางของรถคันนี้: 0 = ไม่มี / 1 = มี / 2 = มีผู้เล่นคนนี้อยู่ด้วย (รถจอดรอผู้เล่นเอง ข้อตรวจ V210-3) */
 const pedBlk=(peds,f)=>{let r=0;for(const p of peds){if(f(p)){if(p.me)return 2;if(!p.car)r=1;else if(!r)r=3}}return r};/* รอบ 227: 3 = มีแต่รถของผู้เล่นขวาง (ไม่มีคน) */
 /* รอบ 378: เลี้ยวเข้าช่องที่มีเส้นหยุดไฟแดงติดปากทาง ไฟยังไม่เขียวต้องรอที่ปากซอย เข้าไปแล้วหยุดไม่ทัน */
 /* รอบ 387 (B387-03): เลี้ยวออกจากซอยลงช่องที่มีทางข้ามมีไฟติดปากซอย ไฟคนเขียวอยู่หรือจะเขียวในไม่กี่วินาที ต้องรอที่ปากซอย เดิมไม่ดูไฟคนข้าม ลงถนนแล้วถึงทางข้ามใน 1 วินาที เบรกไม่ทัน */
 const walkIn=(st,to,sIn,P)=>{const T=laneOf(to);return !!T&&!!cur&&(T.xw||[]).some(x=>{const q=cur.xw&&cur.xw[x.id];return !!q&&!!q.sig&&x.ce>sIn-1&&x.s<sIn+P.len+16&&(CY().sgW(q.sig,st.simT).w||CY().sgW(q.sig,st.simT+4500).w)})};
 const redIn=(st,to,sIn,P)=>{const T=laneOf(to);return !!T&&!!T.sg&&T.sg.some(k=>k.J&&k.s>=sIn-1.5&&k.s<sIn+P.len+6&&CY().sgB(k,st.simT).c!=='g')};
 const juncCheck=(st,u,L,peds)=>{const step=u.plan[u.pi];if(!step)return;const RG=Rg(),P=u.P,now=st.simT;
  const thr=()=>now-u.jT>25000?2.5:4;
  const nearIn=(ln,s0,back)=>{const Lt=laneOf(ln);return p=>{if(!Lt||!RG.inB(Lt.band,p.l,p.t))return false;const q=RG.sAt(Lt,p.l,p.t);return q<s0+8&&q>s0-back}};
  const blk=(b,me)=>{if(b==='car'){if(!u.jcT||now-(u.jbT||0)>1500)u.jcT=now;else if(st.live&&now-u.jcT>30000){u.gone=1;TF.uturnN=(TF.uturnN|0)+1}}else u.jcT=0;
   /* รอบ 378 (งาน 37 B378-07): ผู้เล่นยืนนิ่งขวางทางเลี้ยว เดิมรถรอไม่จบ (วัดได้ 58 วินาที) ตอนนี้ 9 วินาทีบีบแตรสั้น 22 วินาทีคนขับเลิกเลี้ยว วิ่งตรงไปต่อ หรือกลับรถถ้าไม่มีทางตรง ผู้เล่นขยับเมื่อไรเริ่มนับใหม่ */
   if(b==='ped'&&me&&st.live){const p=peds.find(q=>q.me);if(p){if(!u.jpT||now-(u.jbT||0)>1500||Math.hypot(p.l-u.jpL,p.t-u.jpY)>1.1){u.jpT=now;u.jpL=p.l;u.jpY=p.t;u.jpH=0}else{if(now-u.jpT>9000&&!u.jpH){u.jpH=1;ev(st,'horn',u)}if(now-u.jpT>22000){u.jpT=0;TF.giveN=(TF.giveN|0)+1;if(step.at==='turn'&&L.len-u.s>40&&!u.cz){u.plan=planThru(u.ln);u.pi=0;u.mode='thru';u.j='';u.jT=0;u.jw='';u.jwMe=0;u.pm=0;return}u.gone=1;TF.uturnN=(TF.uturnN|0)+1}}}}else u.jpT=0;u.jbT=now;u.jw=b;u.jwMe=me?1:0};/* รอบ 227: รอรถของผู้เล่นที่จอดขวางปากซอย ประตู หรือจุดเลี้ยวนานเกิน 30 วินาที กลับรถออกไป ไม่รอตลอด */
  if(step.at==='junc'){const J=step.j,sL=L.len-.3;if(u.j==='go')return;if(u.s>=sL-1.2&&u.v<.4){if(!u.j){u.j='w2';u.jT=now}}
   if(u.j==='w2'&&now-u.jT>=500){const t=thr(),fi=nearIn(J.to,J.sIn,8);const pb=pedBlk(peds,p=>fi(p)||(!!J.box&&RG.inB(J.box,p.l,p.t)));
    const ok=!pb&&!(J.gw||[]).some(l=>goIn(st,l,u))&&!(J.yw||[]).some(l=>waitIn(st,l,u))&&J.cross.every(c=>etaTo(st,c.ln,c.s)>=t)&&etaTo(st,J.merge.ln,J.merge.s)>=t&&spaceOk(st,J.to,J.sIn,P)&&!redIn(st,J.to,J.sIn,P);
    if(ok){u.j='go';u.jw='';u.jwMe=0}else blk(pb===3?'car':pb?'ped':'veh',pb===2)}}
  else if(step.at==='gate'){const G=RG.GATE.out;if(u.j==='go')return;const fi=nearIn(G.to,G.sIn,8);const pd=pedBlk(peds,p=>RG.GATE.conf.some(b=>RG.inB(b,p.l,p.t))||RG.inB(G.box,p.l,p.t)||fi(p));/* ทางเท้าหน้าประตู ทางม้าลายกลาง ทางที่ตัวรถกวาดเข้า mE0 และคนบน mE0 ที่จุดเข้า */
   if(!u.j&&u.s>=G.s1-1.2&&u.v<.4){u.j='w1';u.jT=now}
   if(u.j==='w1'){if(pd)blk('ped',pd===2);else if(now-u.jT>=500){u.j='creep';u.jw='';u.jwMe=0}}
   if(u.j==='creep'&&u.s>=G.s2-1.2&&u.v<.4){u.j='w2';u.jT2=now}
   if(u.j==='w2'){if(pd)blk('ped',pd===2);else if(now-(u.jT2||now)>=500){const t=thr(),fol=followerAt(st,G.to,G.sIn);const ok=etaTo(st,G.to,G.sIn)>=t&&spaceOk(st,G.to,G.sIn,P)&&(!fol||idm(fol.P,fol.v,v0Of(fol,laneOf(G.to),now),G.sIn-P.len-fol.s,fol.v-2)>=-4);if(ok){u.j='go';u.jw='';u.jwMe=0}else blk('veh',0)}}}
  else if(step.at==='turn'){/* จุดเลี้ยวเข้า: คนในพื้นที่ขัดแย้งหน้าประตู ในทางที่ตัวรถกวาด หรือที่ต้นช่องทางที่จะเข้า / เลี้ยวขวาตัดหน้ารถสวน / ช่องทางที่จะเข้าไม่ว่าง ต้องรอ */
   const pd=pedBlk(peds,p=>(!!step.conf&&step.conf.some(b=>RG.inB(b,p.l,p.t)))||(!!step.box&&RG.inB(step.box,p.l,p.t))||nearIn(step.to,step.sIn,P.len+2)(p));
   /* รอบ 378: กลับรถ รอนานเข้าใจกล้าขึ้นทีละน้อย เกิน 75 วินาทีเลิกกลับ วิ่งตรงไปต่อ ไม่จอดขวางช่องขวาจนรถติดทั้งสาย */
   const uw=step.u&&u.j==='w1'?now-u.jT:0;if(uw>75000){u.plan=planZ(u.ln,u.s,u.id,true);u.pi=0;u.j='';u.jT=0;u.jw='';u.jwMe=0;u.pm=0;TF.uGive=(TF.uGive|0)+1;return}
   const ov9=Math.max(0,u.s-step.s);/* รอบ 385 (B385-01): กลับรถ ตรวจที่ว่างตรงจุดที่รถจะไปลงจริง (advance ย้ายไป sIn บวกระยะที่เลยจุดกลับ) เดิมตรวจที่ sIn อย่างเดียว รถที่เลยจุดไปจึงลงทับรถทางตรงที่เพิ่งผ่าน sIn */const blockX=(step.cross||[]).some(c=>etaTo(st,c.ln,c.s+(c.ln===step.to?ov9:0))<(uw>40000?2:uw>15000?2.8:thr()))||(step.gw||[]).some(l=>goIn(st,l,u)),blockIn=!(L.nl>2&&!step.u&&L.end.kind==='turn'&&step.to===L.end.to)&&(!spaceOk(st,step.to,step.sIn+ov9,P)||redIn(st,step.to,step.sIn+ov9,P)||!step.u&&walkIn(st,step.to,step.sIn,P));/* รอบ 378: โค้งและช่วงแคบของถนน 8 ช่องทาง ตามคันหน้าด้วย accel แล้ว ไม่ต้องจอดรอที่ปากโค้ง */
   if(u.j==='w1'){if(!pd&&!blockX&&!blockIn&&now-u.jT>=500){u.j='';u.jw='';u.jwMe=0}}else if(step.s-u.s<12&&(pd||blockX||blockIn)){u.j='w1';u.jT=now}
   if(u.j==='w1'&&(pd||blockX||blockIn))blk(pd===3?'car':pd?'ped':'veh',pd===2)}};
 const followerAt=(st,ln,s)=>{let f=null;for(const w of st.by[ln]||[]){if(w.s<=s&&(!f||w.s>f.s))f=w}return f};
 /* ---------- เปลี่ยนช่อง (MOBIL ถนนเลียบเมือง) ---------- */
 /* รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 รถติดยาวเป็นหางว่าว มีเลนว่างก็ไม่ออก): ค่าเร่งจากรถของผู้เล่นในช่องทาง L ที่ตำแหน่งของคันนี้ (ช่องทางคู่ของถนนเลียบเมืองนับ s แบบเดียวกัน)
    hit = ตัวรถของผู้เล่นอยู่ตรงตัวรถคันนี้ (เปลี่ยนเข้าไม่ได้) blk = รถของผู้เล่นจอดหรือแทบไม่ขยับอยู่ข้างหน้าใกล้ๆ (ติดอยู่) */
 const obsA=(u,L,v0,peds)=>{let a=Infinity,hit=0,blk=0;const P=u.P;for(const p of peds){if(!p.car||!p.ln||p.ln.indexOf(L.id)<0)continue;const sp=pedS(L,p);if(sp>u.s-P.len-1.5&&sp<u.s+P.s0+1){hit=1;continue}
   if(sp>u.s&&sp-u.s<90){const vl=Math.max(0,p.vx*L.dx+p.vy*L.dy),b=idm(P,u.v,v0,Math.max(.1,sp-.5-u.s),u.v-vl);if(b<a)a=b;if(sp-u.s<P.s0+10&&vl<.5)blk=1}}return {a,hit,blk}};
 /* รอบ 227: รถของผู้เล่นตามหลังมาในช่องทางเดียวกัน วิ่งเร็วกว่าคันนี้ หรือรอไปต่ออยู่ข้างหลังใกล้ๆ (กดคันเร่งหรือขับอัตโนมัติ) = คันนี้หลบไปช่องข้างๆ ให้ */
 const yldWant=(u,L,peds)=>{for(const p of peds){if(!p.mine||!p.ln||p.ln.indexOf(L.id)<0)continue;const sp=pedS(L,p),d=u.s-u.P.len-sp;if(d<-.5||d>40)continue;const vl=Math.max(0,p.vx*L.dx+p.vy*L.dy);if(vl>u.v+1.5||(p.w&&d<12&&u.v<3))return 1}return 0};
 const lcOff=(L,T)=>L.dx?[0,L.ay-T.ay]:[L.ax-T.ax,0];/* ตัวรถยังอยู่ที่เดิมตอนเริ่มเปลี่ยนช่อง แล้วค่อยเลื่อนข้าม */
 const lcBad=()=>{const G=Rg();if(!G)return '';for(const i of Object.keys(G.lane)){const L=G.lane[i];for(const k of L.nb||(L.pair?[L.pair]:[])){const T=G.lane[k];if(!T)return i+' คู่ช่องทางไม่มีจริง';const s=L.len/2,o=lcOff(L,T),t=s+ofL(L,T),x=T.ax+T.dx*t+o[0]-(L.ax+L.dx*s),y=T.ay+T.dy*t+o[1]-(L.ay+L.dy*s);if(Math.hypot(x,y)>.1)return i+' ไป '+k+' กระโดด '+Math.hypot(x,y).toFixed(1)}}return ''};
 const lcDo=(st,u,L,T)=>{const A=st.by[L.id]||[],B=st.by[T.id]=st.by[T.id]||[];const o9=ofL(L,T),sp9=u.plan[u.pi];if(sp9.at==='turn'&&T.end.kind==='turn')u.plan=u.plan.slice(0,u.pi).concat([{ln:T.id,at:'turn',s:T.end.s,to:T.end.to,sIn:T.end.sIn,cross:[],gw:T.end.gw||[]}],planZ(T.end.to,T.end.sIn,u.id,u.P.len>8));else sp9.ln=T.id;u.ln=T.id;u.s+=o9;u.lcT=st.simT;u.tl='';{const q9=lcOff(L,T);u.ox=q9[0];u.oy=q9[1]}/* รอบ 378: ถนนแนวเหนือใต้เลื่อนตามแกนที่ถูก และช่องที่เริ่มคนละจุด (หลังมุมเลี้ยว) ตำแหน่งจริงไม่กระโดด */u.oT=2;u.oD=2;u.cwT=0;TF.lcN++;const i=A.indexOf(u);if(i>=0)A.splice(i,1);B.push(u);B.sort((a,b)=>b.s-a.s)};
 /* ---------- เปลี่ยนช่อง (MOBIL ถนนเลียบเมือง) ----------
    รอบ 227: นับรถของผู้เล่นที่อยู่ข้างหน้าในช่องทางด้วย (เดิมไม่นับ รถจึงไม่แซงรถของผู้เล่น) จอดติดอยู่หลังรถของผู้เล่น หลังรถที่จอดรอรถของผู้เล่น หรือหลังรถเมล์ที่จอดป้าย เปลี่ยนช่องได้ตอนจอดนิ่ง
    (เดิมต้องวิ่งเร็วกว่า 1 เมตรต่อวินาที จอดแล้วติดตลอด) ตอนจอดนิ่งต้องมีช่องว่างพอให้คันที่ตามมาในช่องใหม่หยุดทันแบบเบรกปกติ รถที่ออกจากหมู่บ้านมาถึงถนนเลียบเมืองแล้วเปลี่ยนช่องได้ รถที่จะเลี้ยวเข้าหมู่บ้านอยู่ช่องซ้าย
    รถเมล์และสองแถวอยู่ช่องซ้าย ออกช่องขวาเฉพาะตอนติด แล้วกลับช่องซ้าย / รถของผู้เล่นตามหลังมาเร็วกว่าหรือรอไปต่อ คันนี้หลบไปช่องข้างๆ ถ้าปลอดภัย */
 const ofL=(L,T)=>Rg().sAt(T,L.ax,L.ay);/* ระยะต่างของจุดเริ่มสองช่องทางคู่กัน */
 /* รอบ 378 เมืองหลวง: ช่องที่อยากอยู่ของแต่ละคันบนถนนหลายช่อง (แฮชจากรหัสรถ) รถเมล์ สองแถว ชิดซ้าย มอเตอร์ไซค์และรถช้าอยู่ซ้าย รถเร็วอยู่ขวา รถจึงกระจายครบทุกช่อง */
 const wishJ=(u,L)=>{if(!(L.nl>2))return 0;if(u.nv)return Math.min(L.nl-1,u.want|0);if(u.P.stop)return 0;const r=rnd('wj',u.id,0);return u.P.snd==='moto'?(r<.7?0:1):u.P.len>7?(r<.6?1:0):Math.min(L.nl-1,Math.floor((.25+.5*r+(u.v0f-.9)*1.25)*L.nl))};
 const tryLC=(st,u,L,peds)=>{const C9=L.nb&&L.nb.length?L.nb:L.pair?[L.pair]:[];if(C9.length<2)return tryLC1(st,u,L,peds,C9[0]);const w=wishJ(u,L),A=C9.slice().sort((a,b)=>Math.abs(laneOf(a).j-w)-Math.abs(laneOf(b).j-w));for(const c of A){tryLC1(st,u,L,peds,c);if(u.ln!==L.id)return}};
 const tryLC1=(st,u,L,peds,pr9)=>{if(L.cls!=='main'||!pr9||st.simT-u.lcT<3000||u.bsT)return;if(u.rider&&L.kerb&&!(u.nv&&u.want>0))return;/* รถเมล์ที่มีผู้เล่นนั่งอยู่ช่องชิดขอบทางตลอด ไม่แซงรถที่จอดป้าย เดิมแซงไปช่องขวาแล้วเลยป้ายที่ขอลงจนสุดเมือง (B378-15) */if(u.cz&&u.cz.ph<2)return;/* รอบ 376 (B376-06): รถของชาวเมืองที่กำลังไปจอดหน้าร้านอยู่ช่องชิดขอบทางตลอด ไม่เปลี่ยนช่องไปแซง */const step=u.plan[u.pi]||{};const cn9=step.at==='turn'&&!step.u&&L.end.kind==='turn'&&step.to===L.end.to&&Math.abs(step.s-L.end.s)<1&&L.end.s-u.s>60;/* มุมเลี้ยวที่ถนนพาไปเอง เปลี่ยนช่องก่อนถึงได้ */if((step.at!=='exit'&&!cn9)||(u.mode!=='thru'&&u.mode!=='out'))return;if(L.sg&&L.sg.some(x=>x.J&&u.s>x.s-14&&u.s-u.P.len<x.e))return;/* ใกล้เส้นหยุดและในทางแยก เส้นทึบ ห้ามเปลี่ยนช่อง */
  if(L.xw.some(x=>x.s-u.s>-6&&x.s-u.s<25&&(st.z[x.id+L.carr]||{}).on))return;if(Object.keys(u.yd).some(k=>u.yd[k]))return;
  const T=laneOf(pr9);if(!T||(cn9&&T.end.kind!=='turn'))return;const A=st.by[L.id]||[],B=st.by[T.id]||[];const P=u.P,v0=u.nv&&u.fc?Math.max(v0Of(u,L,st.simT),u.v):v0Of(u,L,st.simT),/* เพดานชะลอรอช่องของแท็กซี่ไม่นับเป็นอันตรายของช่องใหม่ */pd=peds||[],o9=ofL(L,T),us=u.s+o9,uT=o9?Object.assign({},u,{s:us}):u;if(us-P.len<0||us>T.len-5)return;
  let ld=null,fo=null;for(const w of B){if(w.s>us){if(!ld||w.s<ld.s)ld=w}else{if(!fo||w.s>fo.s)fo=w}}
  let cur=null;for(const w of A){if(w!==u&&w.s>u.s&&(!cur||w.s<cur.s))cur=w}
  const oO=obsA(u,L,v0,pd),oN=obsA(uT,T,v0,pd);if(oN.hit)return;
  const slow=u.v<1,blocked=!!(oO.blk||oO.hit||(cur&&cur.v<.3&&cur.s-cur.P.len-u.s<P.s0+8&&(cur.bsT||cur.why==='car'||(cur.cz&&cur.cz.ph===1)||(cur.plan[cur.pi]||{}).u||L.nl>2&&cur.why==='queue'&&(!ld||ld.s-ld.P.len-us>18||ld.v>3)))),/* รอบ 378: ถนน 8 ช่องทาง ติดแถวหลังรถเมล์หรือแถวไฟแดงที่ยาวกว่า ทั้งแถวย้ายไปช่องที่โล่งกว่าได้ ไม่ใช่แค่คันแรก */yld=yldWant(u,L,pd);
  const inK=!!u.nv&&!!u.fc&&Math.abs(T.j-u.want)<Math.abs(L.j-u.want);/* รอบ 388: แท็กซี่ใกล้ถึงที่เลี้ยว ที่กลับรถ หรือที่จอด ต้องเข้าช่องนั้น ไม่แซงออกไปช่องอื่นอีก */if(u.nv&&u.fc&&!inK)return;if(slow&&!blocked&&!yld&&!inK)return;if(P.stop&&!blocked&&!T.kerb)return;
  if(ld&&ld.s-ld.P.len-us<P.s0+1)return;
  if(fo){const gf=us-P.len-fo.s;if(gf<fo.P.s0+1)return;if(slow&&gf<fo.P.s0+1+fo.v*fo.P.T+fo.v*fo.v/(2*fo.P.b))return;const af=idm(fo.P,fo.v,v0Of(fo,T,st.simT),gf,fo.v-u.v);if(af<(slow?-2:-4))return}
  const aOld=Math.min(cur?idm(P,u.v,v0,cur.s-cur.P.len-u.s,u.v-cur.v):freeA(P,u.v,v0),oO.a),aNew=Math.min(ld?idm(P,u.v,v0,ld.s-ld.P.len-us,u.v-ld.v):freeA(P,u.v,v0),oN.a);
  const w9=L.nl>2?wishJ(u,L):0,bias=L.nl>2?(Math.abs(T.j-w9)<Math.abs(L.j-w9)?.3:-.3):T.kerb?.3:-.3;if(!((blocked||yld||inK)&&aNew>-3)&&!(aNew-aOld+bias>.2))return;
  lcDo(st,u,L,T);if(yld)TF.yldN=(TF.yldN|0)+1;if(blocked)TF.lcBlk=(TF.lcBlk|0)+1};
 /* ---------- ก้าวเวลาหนึ่งก้าว ---------- */
 /* รอบ 388 (B388-06): แท็กซี่ที่ต้องเข้าช่องอื่นก่อนถึงที่เลี้ยวหรือที่จอด บอกคันหลังในช่องนั้นให้เว้นที่ เดิมช่องชิดขอบทางที่รถแน่นไม่มีวันเข้าได้ รถเลยที่หมายไปเรื่อยๆ */
 const askIn=(st,u)=>{const L=laneOf(u.ln);if(!L||!u.fc||u.j||!(L.nl>2)||L.j===u.want)return;const T=(L.nb||[]).map(laneOf).find(t=>t&&Math.abs(t.j-u.want)<Math.abs(L.j-u.want));if(!T)return;const e=u.s+ofL(L,T)-u.P.len;let f=null;for(const w of st.by[T.id]||[])if(w.s<e-1&&(!f||w.s>f.s))f=w;if(f&&!f.bsT&&!f.rider&&e-f.s<40){f.cyT=st.simT+400;f.cyS=e;f.cyV=u.v}};
 const step=(st,dt,peds)=>{const RG=Rg();index(st);if(st.live||st.lc)for(const u of st.V)if(u.nv&&!u.gone){navS(st,u);askIn(st,u)}tryPend(st);/* tryPend ต่อท้ายรถใหม่ที่ s 0 เข้าแถวของช่องทางเอง (ลำดับยังเรียงถูก) */
  const res=new Map();
  for(const ln of Object.keys(st.by)){const A=st.by[ln],L=RG.lane[ln];for(let i=0;i<A.length;i++){const u=A[i];if(!L){u.gone=1;continue}u.gp=i>0?A[i-1].s-A[i-1].P.len-u.s:999;juncCheck(st,u,L,peds);res.set(u,accel(st,u,L,i>0?A[i-1]:null,peds))}}
  for(const u of st.V){const r=res.get(u);if(!r)continue;const L=RG.lane[u.ln];if(!L){u.gone=1;continue}
   if(r.hold&&u.sq&&r.em&&r.em.me&&u.v<.3){u.v=0;u.a=0;u.st='stopped';u.why='ped';u.pm=1;if(!u.stopT)u.stopT=st.simT;continue}/* ผู้เล่นเดินแทรกผ่านข้างรถที่จอดรอตัวเอง: รถจอดนิ่งรอจนผู้เล่นพ้น ไม่ถอย (กันเดินอัตโนมัติติดค้างหน้ารถที่รอผู้เล่น) */
   if(!r.hold)u.sq=0;
   if(r.hold){if(u.v>2){TF.emergN++;if(r.em&&r.em.me)emerg(st,u,u.v,r.em)}pedOut(st,u,r.em);continue}/* ตัวรถทับคน (ย้ายตำแหน่ง อุ่นถนน ผู้เล่นออนไลน์คนอื่น) = ถอยรถไปหลังคน ถอยไม่ได้ลบคันนั้น ไม่จอดค้างทับตัว (ข้อตรวจ V210-2 ข้อ 2) */
   let a=r.a,v=u.v,nv=v+a*dt,ds;if(nv<0){ds=a<0?v*v/(-2*a):0;nv=0}else ds=v*dt+.5*a*dt*dt;if(ds<0)ds=0;
   /* กันชนคน: ห้ามผ่านจุดหยุดหน้าคน (เบรกปกติไม่ทัน = หยุดฉุกเฉิน) */
   if((r.why==='ped'||r.why==='car')&&r.em){const sp=pedS(L,r.em),lim=sp-(r.em.car?.5:.8)-.1;if(u.s+ds>lim){ds=Math.max(0,lim-u.s);nv=r.em.car?Math.min(nv,Math.max(0,r.em.vx*L.dx+r.em.vy*L.dy)):0;if(v>2&&!r.em.car){TF.emergN++;if(r.em.me)emerg(st,u,v,r.em)}}}/* รอบ 227: รถของผู้เล่นข้างหน้า ห้ามเลยท้ายรถ ตามได้ไม่เร็วกว่ารถผู้เล่น */
   if(r.em&&r.em.me&&a<-4&&v>3)hardBrake(st,u,v,r.em);
   u.s+=ds;u.v=nv;u.a=a;u.why=nv<.3?(r.why||u.why):'';u.st=nv<.3?'stopped':(a<-1?'brake':'cruise');u.pm=nv<.3&&u.why==='ped'&&(!!(r.em&&r.em.me)||(u.jw==='ped'&&!!u.jwMe))?1:0;
   if(nv<.3){if(!u.stopT)u.stopT=st.simT;if(u.pm)dangerHold(st,u)}else{if(u.stopT){u.ls=st.simT-u.stopT;u.goT=st.simT}u.stopT=0}
   if(nv<.3&&u.why==='car'){if(!u.cwT)u.cwT=st.simT;else if(st.live&&st.simT-u.cwT>(L.pair?20000:8000))goAround(st,u,peds)}else u.cwT=0;/* รอบ 227: จอดรอรถของผู้เล่นที่ขวางอยู่ ช่องทางเดียว 8 วินาที ถนนสองช่องที่เปลี่ยนช่องไม่ได้ 20 วินาที แล้วขับอ้อมหรือกลับรถ ไม่รอตลอดจนติดยาว */
   if(u.oT>0)u.oT=Math.max(0,u.oT-dt);
   advance(st,u,L)}
  for(const u of st.V){if(!u.cz||u.gone)continue;try{if(u.cz.pos)czBay(st,u,dt);else if(u.cz.ph===1&&!(u.cz.bays&&u.cz.bays.length)){const c=u.cz,t=st.simT;if(t-Math.max(c.t0,c.kT||0)>25000)c.go=1;if(c.go&&!c.eng)czDoU(st,u,'start');if(c.go&&c.eng&&t>=c.stU)c.ph=2}cvEng(u,u.cz,dt,st.simT)}catch(e){TF.err++;u.gone=1;MW.er('traffic','รถของชาวเมืองในลานจอด',e)}}
  for(const u of st.V){if(u.gone)continue;if(u.parkT&&st.simT-u.parkT>2000){u.gone=1;TF.parkN++}}
  TF.gone+=keepIf(st.V,u=>!u.gone);
  if((st.live||st.lc)&&st.stepN%8===0){index(st);for(const u of st.V){const L=RG.lane[u.ln];if(L)tryLC(st,u,L,peds)}}/* ประเมินการเปลี่ยนช่องทุก 1 วินาที */
  st.stepN++;st.simT+=dt*1000;
  const k=Math.floor(st.simT/1000);if(k>st.lastK){for(let q=st.lastK+1;q<=k;q++)spawnSec(st,q);st.lastK=k}};
 /* ย้ายช่องทางเมื่อถึงจุดเลี้ยว ปลายช่องทาง หรือที่จอด */
 /* รอบ 220: จอดที่ป้ายรถเมล์ ถึงป้าย (จอดสนิทห่างป้ายไม่เกิน 2.5 เมตร) = เริ่มนับเวลาจอด 1.2 วินาทีต่อมาเปิดประตู ครบเวลาจอด = ออกตัว เลยป้ายไปแล้วโดยไม่ได้จอด = นับว่าผ่านป้ายนี้แล้ว */
 const bsTick=(st,u,L)=>{if(!u.P.stop||!u.bs||L.cls!=='main')return;const B=bsOf(L.id,u);if(!B||u.bs[B.id]!==1)return;
  if(!u.bsT){if(u.v<.3&&Math.abs(B.s-u.s)<2.5){u.bsT=st.simT;u.bsD=DW0+rnd('bdw',u.id,B.id)*DW1;u.bdo=0;TF.bsN=(TF.bsN|0)+1}else if(u.s>B.s+3)u.bs[B.id]=2;return}
  if(!u.bdo&&st.simT-u.bsT>=1200){u.bdo=1;ev(st,'bdo',u)}
  if(st.simT-u.bsT>=u.bsD){u.bs[B.id]=2;u.bsT=0;u.bdo=0;ev(st,'bgo',u)}};
 /* ---------- รอบ 378 (กฎเหล็กข้อ 59 ผู้บงการสั่ง 1 ม.ค. 2570 13:58 "รถมันไม่เด้งออกไปเหมือนรถผู้เล่นเลย เปิดปิดประตูก็ไม่มี ขึ้นรถก็ไม่มี รถก็จอดอยู่เฉยๆ"): รถของชาวเมืองเป็นรถจริงแบบเดียวกับรถของผู้เล่น ----------
    เครื่องยนต์ เกียร์ รอบเครื่อง และอัตราเร่งคิดจากตารางรถของผู้เล่นตัวจริง (CT ของ carSystem.js BT ของ bikeSystem.js) ไม่มีตารางที่สอง เสียงประตู สตาร์ท ดับเครื่องเป็นไฟล์ของรุ่นนั้น (audioSystem.js เหตุการณ์ cv)
    จอดในลานหน้าร้าน ไม่จอดขวางช่องทาง: ph 0 กำลังมา (pos ว่าง = อยู่ในช่องทาง มี pos = กำลังหักเข้าช่องจอด) 1 จอดแล้ว รอคนขับ 2 กำลังออก (มี pos = ยังอยู่ในลานหรือรอช่องว่างที่ปากทาง) 3 ไม่ได้จอด ผ่านไป
    pos พิกัดในเมือง [ตามยาวของช่องทาง a, ลึกจากกลางช่องทางไปทางร้าน b] คันที่มี pos ไม่อยู่ในแถวของช่องทาง รถคันอื่นวิ่งผ่านได้ */
 const CVB=[5,9,13,19],cvT=c=>{try{const X=c.k==='b'?MW.sys.bike:MW.sys.car,L=X&&(c.k==='b'?X.BT:X.CT);return L&&L[c.m]||null}catch(e){return null}},cvR=(c,T)=>{try{const X=c.k==='b'?MW.sys.bike:MW.sys.car;return X.rateT(T,c.rpm)}catch(e){return 1}};
 const cvV=(c,T,g)=>c.k==='b'?CVB[g-1]:T.V[g-1]/3.6,cvA=(c,T,v)=>{try{const g=c.g||1;return Math.max(1.2,Math.min(4.2,(c.k==='b'?3.8*Math.pow(CVB[0]/CVB[g-1],.7):MW.sys.car.accT(T,v,g))*(c.thr||.65)))}catch(e){return 1.5}};
 /* รอบเครื่องและเกียร์ของคันนี้ (สูตรเดียวกับ rpmTg ของรถผู้เล่น) เร่งอยู่ลากรอบก่อนเปลี่ยนเกียร์ วิ่งคงที่เปลี่ยนขึ้นเกียร์สูง */
 const cvEng=(u,c,dt,t)=>{const T=cvT(c);if(!T)return;if(!c.eng){c.rpm=0;c.g=1;return}if(t<c.stU){c.rpm=T.id*1.4;return}const top=c.k==='b'?T.mx:T.rd,ac=u.a>.8,g0=c.g;
   while(c.g<4&&u.v>cvV(c,T,c.g)*(ac?.62:c.k==='b'?.46:.3))c.g++;while(c.g>1&&u.v<cvV(c,T,c.g-1)*.2)c.g--;if(c.g!==g0)c.gN=(c.gN|0)+1;
   let r=T.id+(top-T.id)*Math.min(1.05,u.v/cvV(c,T,c.g));if(u.a>.4&&u.v<cvV(c,T,1)*.35)r=Math.max(r,T.id*1.9);c.rpm+=(r-c.rpm)*(1-Math.exp(-(r>c.rpm?6:3)*dt));if(!Number.isFinite(c.rpm))c.rpm=T.id};
 const cvP=u=>{const c=u.cz;if(!c||c.ph!==2||c.pos)return u.P;const T=cvT(c);if(!T)return u.P;const a=cvA(c,T,u.v);return Object.assign({},u.P,{a,sab:2*Math.sqrt(a*u.P.b)})};/* ออกตัวด้วยแรงของเครื่องจริง เกียร์ต่ำแรงกว่า */
 const cvEv=(st,u,w)=>{if(!st.live)return;placeOne(u);st.ev.push({t:Date.now(),kind:'cv',w,k:u.cz.k,m:u.cz.m,id:u.id,type:u.t,x:u.x,y:u.y});if(st.ev.length>40)st.ev.splice(0,st.ev.length-40)};
 const czPed=(st,L,a,b,rl,rw)=>(st.peds||[]).some(p=>{const pa=Rg().sAt(L,p.l,p.t),d=L.dx?p.t-L.ay:p.l-L.ax;return Math.abs(pa-a)<=rl&&Math.abs(d*(L.czn||1)-b)<=rw});
 /* ช่องจอดว่างไหม: ไม่มีรถชาวเมืองคันอื่นจอง ไม่มีคนหรือรถของผู้เล่นอยู่ในช่อง */
 const czFree=(st,u,c,i)=>{const B=c.bays[i],L=laneOf(c.ln);if(!B||!L)return false;if(st.V.some(w=>w!==u&&w.cz&&!w.gone&&w.cz.b===i&&w.cz.ph<3&&w.cz.ln===c.ln&&(w.cz.pos||w.cz.ph===0))||st.pend.some(q=>q.cz&&q.cz!==c&&q.cz.b===i&&q.cz.ln===c.ln))return false;
   if(czPed(st,L,B.a,B.b,u.P.len/2+1.2,1.8))return false;try{const K=MW.sys.car,W0=Wd();if(K&&K.RN&&W0)for(let da=-3;da<=3;da++)for(let db=-1;db<=1;db++){const q=czXY(L,B.a+da,B.b+db),k=Math.round(q[0])+','+Math.round(q[1]);if(K.RN.cell.has(k))return false}if(K&&K.C&&K.C.has&&K.body){const q=czXY(L,B.a,B.b);if(K.body().some(x=>Math.abs(x[0]-q[0])<5&&Math.abs(x[1]-q[1])<5))return false}}catch(e){}return true};
 const czXY=(L,a,b)=>{const W0=Wd(),n=L.czn||1;return L.dx?[W0.X0+L.ax+L.dx*a,W0.Y0+L.ay+n*b]:[W0.X0+L.ax+n*b,W0.Y0+L.ay+L.dy*a]};
 const czMv=(a0,b0,a1,b1,stop)=>{const P=[[a0,b0,0]];let d=0;for(let i=1;i<=24;i++){const t=i/24,e=t*t*(3-2*t),a=a0+(a1-a0)*t,b=b0+(b1-b0)*e,q=P[i-1];d+=Math.hypot(a-q[0],b-q[1]);P.push([a,b,d])}return {P,L:d,q:0,stop}};
 const czAt=(m,q)=>{const P=m.P;let i=1;while(i<P.length-1&&P[i][2]<q)i++;const a=P[i-1],b=P[i],f=b[2]>a[2]?Math.max(0,Math.min(1,(q-a[2])/(b[2]-a[2]))):1,h=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/h,(b[1]-a[1])/h]};
 /* ในช่องทาง: ใกล้ปากทางเข้าช่องจอดและช้าพอ = หักเข้าช่องจอด ช่องที่จองไว้ไม่ว่างแล้วหาช่องอื่น ไม่มีช่องเลย 20 วินาที = ขับผ่านไป ร้านที่ไม่มีลานจอด (bays ว่าง) จอดชิดขอบในช่องทางแบบเดิม */
 const czTick=(st,u)=>{const c=u.cz;if(!c||c.ph!==0||c.pos||u.ln!==c.ln)return;const L=laneOf(c.ln);if(!c.bays||!c.bays.length){if(u.v<.3&&Math.abs(c.s-u.s)<2.5){c.ph=1;c.t0=st.simT;TF.czN=(TF.czN|0)+1}else if(u.s>c.s+3)c.ph=3;else return;if(c.ph===1){u.why='park'}return}
   const d=c.s-u.s;if(d<30&&d>-2&&!czFree(st,u,c,c.b)){const i=c.bays.findIndex((B,j)=>j!==c.b&&B.in-u.s>u.v*u.v/3+1&&czFree(st,u,c,j));if(i>=0){c.b=i;c.s=c.bays[i].in}}
   if(u.s>c.s+3){c.ph=3;return}if(d<4&&u.v<3.8){if(czFree(st,u,c,c.b)){const B=c.bays[c.b],a=u.s-u.P.len/2;c.pos=[a,0,1,0];c.mv=czMv(a,0,B.a,B.b);u.stopT=0;c.wt=0}else if(u.v<.3){if(!c.wt)c.wt=st.simT;else if(st.simT-c.wt>20000)c.ph=3}}};
 const czGap=(st,u,L,s,w)=>spaceOk(st,c0ln(u),s+1,u.P)&&(()=>{const A=st.by[c0ln(u)]||[];let t=99;for(const q of A){if(q.s>s-u.P.len)continue;const g=s-u.P.len-q.s;if(g<1.5)return false;if(q.v>.5)t=Math.min(t,g/q.v)}return t>=(w>20000?1.6:w>8000?2.4:3.6)})(),c0ln=u=>u.cz.ln;
 /* ในลานจอด: เดินตามทางโค้งเข้าออก หยุดเมื่อมีคนขวาง จอดรอคนขับ แล้วรอช่องว่างที่ปากทางก่อนเข้าช่องทาง */
 const czBay=(st,u,dt)=>{const c=u.cz,L=laneOf(c.ln),t=st.simT;if(!L){u.gone=1;return}const go=(vm,ac)=>{const m=c.mv,rem=m.L-m.q,nx=czAt(m,Math.min(m.L,m.q+u.P.len/2+1.6)),hit=czPed(st,L,nx[0],nx[1],1.6,1.6);const vt=hit?0:Math.min(vm,m.stop===0?vm:Math.sqrt(Math.max(0,2*1.6*rem))),v0=u.v;u.v=vt>u.v?Math.min(vt,u.v+ac*dt):Math.max(vt,u.v-3.5*dt);u.a=(u.v-v0)/dt;m.q=Math.min(m.L,m.q+Math.max(hit?0:.08*dt*8,u.v*dt));const p=czAt(m,m.q);c.pos=[p[0],p[1],p[2],p[3]];
     if(hit&&u.v<.1){if(!c.hT)c.hT=t;else if(t-c.hT>7000){c.hT=t;if(st.live)ev(st,'horn',u)}}else c.hT=0;u.st=u.v<.3?'stopped':u.a<-1?'brake':'cruise';u.why=u.v<.3?(hit?'ped':'park'):'';return m.L-m.q<.06};
   if(c.ph===0){if(go(3.4,2)){c.ph=1;c.mv=null;c.t0=t;u.v=0;u.a=0;u.st='stopped';u.why='park';TF.czN=(TF.czN|0)+1}}
   else if(c.ph===1){u.v=0;u.a=0;u.st='stopped';u.why='park';if(!u.stopT)u.stopT=t;const idle=t-Math.max(c.t0,c.kT||0);if(idle>25000)c.go=1;if(c.go&&!c.eng)czDoU(st,u,'start');if(c.go&&c.eng&&t>=c.stU){const B=c.bays[c.b];c.ph=2;c.mv=czMv(c.pos[0],c.pos[1],B.a+6.5,Math.min(c.pos[1],B.lip));c.gt=0;u.stopT=0;u.goT=t}}
   else{const s=c.pos[0]+u.P.len/2,near9=!c.mv||c.mv.L-c.mv.q<2.5;if(near9&&!c.gt)c.gt=t;if(near9&&czGap(st,u,L,s,t-c.gt)&&!czPed(st,L,c.pos[0]+3,c.pos[1]*.4,3,1.6)){const v=czXY(L,c.pos[0],c.pos[1]),p0=czXY(L,c.pos[0],0);u.ln=c.ln;u.s=s;u.ox=v[0]-p0[0];u.oy=v[1]-p0[1];u.oT=2.4;u.oD=2.4;u.v=Math.max(u.v,1.2);u.st='cruise';u.why='';u.stopT=0;u.goT=t;u.lcT=t;u.pi=0;u.j='';c.pos=null;c.mv=null;{const A9=st.by[c.ln]=st.by[c.ln]||[];if(!A9.includes(u)){A9.push(u);A9.sort((a,b)=>b.s-a.s)}}/* เข้าแถวของช่องทางทันที รถอีกคันที่ออกจากช่องจอดข้างกันในก้าวเดียวกันต้องเห็น เดิมไม่เห็นจึงซ้อนกันได้ (B378-11) */TF.czOut=(TF.czOut|0)+1;return}
     if(c.mv){if(go(3.2,2.6))c.mv=null}else{u.v=0;u.a=0;u.st='stopped';u.why='junc';u.jbT=t;if(t-c.gt>90000){u.gone=1;TF.czLost=(TF.czLost|0)+1}}}};
 /* ระบบชาวเมืองสั่งทีละจังหวะของคนจริง: off ดับเครื่อง open close ประตู lock unlock กุญแจรีโมต strap สายหมวกกันน็อก start สตาร์ท คืนเวลาที่เสียงนั้นใช้ (มิลลิวินาที) */
 const czDoU=(st,u,w)=>{const c=u.cz,T=cvT(c);if(!T)return 0;if(w==='off'){if(!c.eng)return 0;c.eng=0;c.rpm=0}if(w==='start'){if(c.eng)return 0;const ms=c.k==='b'?(T.st?3300:350):Math.max(300,(T.sd[1]-.35)*1000);c.eng=1;c.g=1;c.rpm=T.id*1.5;c.stU=st.simT+ms;c.stN=(c.stN|0)+1;cvEv(st,u,w);return ms}c[w+'N']=(c[w+'N']|0)+1;cvEv(st,u,w);return w==='off'?900:600};
 const advance=(st,u,L)=>{bsTick(st,u,L);czTick(st,u);const step=u.plan[u.pi];if(!step){u.gone=1;return}const RG=Rg();
  if(step.at==='exit'){if(u.s>=L.len)u.gone=1;return}
  if(step.at==='park'){if(u.s>=step.s-1.5&&u.v<.3&&!u.parkT){u.parkT=st.simT;u.st='stopped';u.why='park';if(u.P.snd==='car')ev(st,'door',u)}return}/* จักรยานยนต์ไม่มีประตู */
  if(step.at==='turn'){if(u.s>=step.s&&u.j!=='w1'){const over=u.s-step.s;if(hit9(st,u,step.to,step.sIn+over)){u.s=step.s;u.v=0;TF.hit9=(TF.hit9|0)+1;return}/* คันอื่นเพิ่งเปลี่ยนช่องมาอยู่ตรงปากทางในก้าวเดียวกัน รอให้พ้นก่อน (B378-14) */xfer(st,u,step.to,step.sIn+over,Math.max(u.v,2));u.pi++}return}
  if(step.at==='junc'&&u.j==='go'&&u.s>=L.len-1.5){xfer(st,u,step.j.to,step.j.sIn,Math.max(u.v,2));u.pi++;u.j='';return}
  if(step.at==='gate'&&u.j==='go'&&u.s>=RG.GATE.out.s2-1.5){xfer(st,u,RG.GATE.out.to,RG.GATE.out.sIn,Math.max(u.v,2.5));u.pi++;u.j='';return}
  if(u.s>=L.len){u.gone=1}};
 const hit9=(st,u,to,s)=>(st.by[to]||[]).some(w=>w!==u&&!w.gone&&w.s-w.P.len<s+.3&&w.s>s-u.P.len-.3);
 const xfer=(st,u,to,s,v)=>{const RG=Rg(),A=RG.lane[u.ln],B=RG.lane[to];if(!B){u.gone=1;return}const p0=RG.ptOf(u.ln,u.s),p1=RG.ptOf(to,s);u.tl=u.ln;u.ts=u.s;u.se=s;u.ln=to;u.s=s;u.v=v;u.j='';u.jT=0;u.jw='';u.yd={};
  {const A9=st.by[A?A.id:''],B9=st.by[to]=st.by[to]||[],i9=A9?A9.indexOf(u):-1;if(i9>=0)A9.splice(i9,1);if(!B9.includes(u)){B9.push(u);B9.sort((a,b)=>b.s-a.s)}}/* เลี้ยวเข้าช่องใหม่แล้วลงแถวของช่องนั้นทันที รถอีกคันที่เปลี่ยนช่องหรือเลี้ยวเข้าที่เดียวกันในก้าวเดียวกันต้องเห็น เดิมไม่เห็นจึงซ้อนกันได้ (B378-14) */
  if(p0&&p1){u.ox=p0[0]-p1[0];u.oy=p0[1]-p1[1];u.oT=1;u.oD=1}else{u.ox=0;u.oy=0;u.oT=0}if(st.live&&u.mode==='out'&&to==='mE0')ev(st,'pull',u)};
 /* ตำแหน่งในโลกของกลางรถ (หน้ารถถอยครึ่งคัน) และทิศ ใช้กับเสียงและคำพูด การเลี้ยวและเปลี่ยนช่องค่อยๆ เลื่อน */
 const placeOne=u=>{const RG=Rg(),W0=Wd();if(!W0)return;const L=RG.lane[u.ln];if(!L)return;if(u.cz&&u.cz.pos){const p=u.cz.pos,q=czXY(L,p[0],p[1]),n=L.czn||1;u.x=q[0];u.y=q[1];u.hx=L.dx?L.dx*p[2]:n*p[3];u.hy=L.dx?n*p[3]:L.dy*p[2];return}const c=u.s-u.P.len/2;let x=W0.X0+L.ax+L.dx*c,y=W0.Y0+L.ay+L.dy*c;
   if(u.oT>0&&u.oD>0){const f=Math.min(1,u.oT/u.oD);x+=u.ox*f;y+=u.oy*f}u.x=x;u.y=y;u.hx=L.dx;u.hy=L.dy};
 const place=st=>{for(const u of st.V)placeOne(u)};
 /* ตัวรถหลังเลี้ยว: ส่วนท้ายที่ยังไม่พ้นจุดเข้าช่องทางใหม่อยู่บนเส้นต่อระหว่างสองช่องทาง แล้วต่อบนช่องทางเดิม (ข้อตรวจ V210-2 ข้อ 7) คืนจุดในเขตทุก 0.5 เมตร */
 const tailPts=u=>{const o=[];try{if(!u.tl||u.se===undefined)return o;const RG=Rg(),inLn=u.s-u.se;if(inLn>=u.P.len)return o;const A=RG.lane[u.ln],B=RG.lane[u.tl];if(!A||!B)return o;
   const pa=[A.ax+A.dx*u.se,A.ay+A.dy*u.se],pb=[B.ax+B.dx*u.ts,B.ay+B.dy*u.ts],c=Math.hypot(pa[0]-pb[0],pa[1]-pb[1]);
   for(let d=Math.max(0,inLn);d<=u.P.len+.01;d+=.5){const r=d-inLn;if(r<=c){const f=c>0?r/c:0;o.push([pa[0]+(pb[0]-pa[0])*f,pa[1]+(pb[1]-pa[1])*f])}else{const q=u.ts-(r-c);o.push([B.ax+B.dx*q,B.ay+B.dy*q])}}}catch(e){}return o};
 const tailHit=(u,l,t)=>tailPts(u).some(q=>Math.abs(q[0]-l)<=1&&Math.abs(q[1]-t)<=1);
 /* ---------- คำพูดอัตโนมัติ ---------- */
 const TX={yield:(th)=>th+'ชะลอให้คุณข้าม',stopMe:th=>th+'จอดรอให้คุณข้าม',hard:(th,n)=>'อันตราย '+th+'เบรกกะทันหันห่าง '+n+' ก้าว บีบแตรใส่คุณ',
  walk:(d)=>'อันตราย คุณเดินลงถนน รถกำลังมาทาง'+d,none:'ไม่มีรถ',far:'ไม่มีถนนใกล้ตัว',main:'ถนนเลียบเมือง',okX:'ข้ามได้ ไม่มีรถกำลังมาในระยะปลอดภัย',waitX:'รอก่อน รถกำลังมา',
  goX:'ทางม้าลายใกล้สุด',onRoad:'คุณอยู่บนถนน ระวังรถ',vilOk:'ทางสะดวก',vilCar:'มีรถกำลังมา ชิดขอบทาง',outW:'ฟังรถได้เฉพาะในโลกปัจจุบัน',
  wait4me:(th,a,b)=>th+'รอให้คุณหลบ ก้าวไปทาง'+a+'หรือ'+b,
  danger:(w,B)=>'อันตราย '+[w?'คุณเดินลงถนน รถกำลังมาทาง'+w:'',B.length?B.map(b=>b.th+'เบรกกะทันหันห่าง '+b.n+' ก้าว').join(' และ ')+' บีบแตรใส่คุณ':''].filter(Boolean).join(' ')};
 let sayT=0;
 /* ข้อความอัตโนมัติของจราจรทุกข้อความห่างกันอย่างน้อย 3 วินาที (กฎเหล็กข้อ 4 คำพูดไม่ทับกัน ข้อตรวจ V210-2 ข้อ 10) คำเตือนอันตรายในรอบลูปเดียวรวมเป็นข้อความเดียว */
 const tell=t=>{const now=Date.now();if(now-sayT<3000)return false;{const CR9=MW.sys.car;if(CR9&&CR9.on&&CR9.on())return false}/* รอบ 223: นั่งในรถยนต์เช่าอยู่ ไม่พูดคำเตือนของคนเดินถนน (เดินลงถนน จอดให้ข้าม) เสียงแตรและเบรกของรถคันอื่นยังดังตามจริง */sayT=now;TF.sayN++;return MW.tell(t)};
 /* คิวข้อความอัตโนมัติ: คำเตือนอันตรายมาก่อนข้อความจอดให้ข้ามเสมอ (ข้อตรวจ V210-3) คำเตือนรอได้ 6 วินาที เตือนเดินลงถนนทิ้งเมื่อผู้เล่นขึ้นจากผิวถนนแล้ว ข้อความจอดให้ข้ามรอได้ 4 วินาที จำว่าพูดแล้วเมื่อพูดได้จริง */
 const DQ={w:'',wT:0,b:[],y:'',yT:0,yu:null};
 const yieldSay=u=>{if(u.saidY.y)return;DQ.y=TX.yield(u.P.th);DQ.yT=Date.now();DQ.yu=u};
 const dqBrake=(th,n)=>{const now=Date.now();DQ.b=DQ.b.filter(x=>now-x.t<6000&&x.th!==th);DQ.b.push({th,n,t:now});if(DQ.b.length>3)DQ.b.shift()};
 const meOnRoad=()=>{try{const W0=Wd(),RG=Rg(),me=LS.peds.find(p=>p.me);if(!me)return false;return W0.tileL(me.l,me.t)===W0.T.ROAD&&RG.lanesAtL(me.l,me.t).some(id=>RG.lane[id].cls==='main')}catch(e){return false}};
 const dqFlush=()=>{const now=Date.now();const n0=DQ.b.length;DQ.b=DQ.b.filter(x=>now-x.t<6000);TF.dangerDrop+=n0-DQ.b.length;if(DQ.w&&(now-DQ.wT>=6000||!meOnRoad()))DQ.w='';if(DQ.y&&now-DQ.yT>=4000){DQ.y='';DQ.yu=null}
   if(!DQ.w&&!DQ.b.length&&!DQ.y)return;if(now-sayT<3000)return;
   if(DQ.w||DQ.b.length){if(tell(TX.danger(DQ.w,DQ.b.slice(-2)))){DQ.w='';DQ.b.length=0;TF.dangerN++}return}
   if(tell(DQ.y)){if(DQ.yu)DQ.yu.saidY.y=1;DQ.y='';DQ.yu=null}};
 const dqClear=()=>{DQ.w='';DQ.b.length=0;DQ.y='';DQ.yu=null};
 const dirName=(dx,dy)=>{try{return MW.sys.world.dirTo(dx,dy)}catch(e){return ''}};/* ชื่อทิศเหมือนกันทุกเมือง */
 const hardBrake=(st,u,v,p)=>{if(!st.live)return;if(st.simT-u.hornT>6000){u.hornT=st.simT;u.hornN++;TF.hornN++;TF.skidN++;ev(st,'skid',u);ev(st,'horn',u);
   let n=NaN;try{if(p){const L=laneOf(u.ln);n=Math.round(pedS(L,p)-u.s)}}catch(e){}if(!Number.isFinite(n))n=Math.round(Math.hypot(u.x-S.x,u.y-S.y));dqBrake(u.P.th,Math.max(1,n))}};/* ระยะ = หน้ารถถึงตัวผู้เล่นตามช่องทาง (ข้อตรวจ V210-2 ข้อ 25) */
 const emerg=(st,u,v,p)=>{hardBrake(st,u,v,p)};
 /* ถอยรถที่ตัวรถทับคน p ไปไว้หลังคน จอดนิ่ง ถ้าถอยแล้วหลุดต้นช่องทางหรือทับคันหลัง ลบคันนั้น */
 const pedOut=(st,u,p)=>{try{TF.pedOut++;const L=laneOf(u.ln);if(!L||!p){u.gone=1;return}const ns=pedS(L,p)-.45;/* ถอยเท่าที่จำเป็นให้พ้นช่วงทับ (คันหลังที่จอดชิดไม่ถูกลบเพราะถอยมากเกิน) */const A=st.by[u.ln]||[];let fo=null;for(const w of A){if(w!==u&&!w.gone&&w.s<=u.s&&(!fo||w.s>fo.s))fo=w}
   if(ns-u.P.len<0||(fo&&fo.s>ns-u.P.len-.5)){u.gone=1;return}u.s=Math.min(u.s,ns);u.v=0;u.a=0;u.st='stopped';u.why=p.car?'car':'ped';u.pm=p.me?1:0;if(!u.stopT)u.stopT=st.simT}catch(e){u.gone=1}};
 /* ทุกคันที่ตัวรถ (รวมส่วนท้ายหลังเลี้ยว) ทับคนในรายการ: ถอยหรือลบ (หลังอุ่นถนน และตัวซ่อม tf_ped) */
 const pedClear=(st,peds)=>{let n=0;try{const RG=Rg();index(st);for(const p of peds){(p.car?(p.ln||[]):RG.lanesAtL(p.l,p.t)).forEach(ln=>{const L=RG.lane[ln],sp=RG.sAt(L,p.l,p.t);(st.by[ln]||[]).forEach(u=>{if(!u.gone&&onBody(u,sp)){pedOut(st,u,p);n++}})});
   for(const u of st.V){if(!u.gone&&u.tl&&tailHit(u,p.l,p.t)){u.gone=1;n++}}}keepIf(st.V,u=>!u.gone);index(st);place(st)}catch(e){TF.err++;MW.er('traffic','ถอยรถที่ทับคน',e)}return n};
 /* รอบ 227: จอดรอรถของผู้เล่นนานเกินกำหนด (ดู step) ช่องทางเดียว (ถนนรื่นรมย์ ซอย) ใช้ฝั่งตรงข้ามแซงไปจอดหน้ารถของผู้เล่น ถ้าข้างหน้าว่าง
    ถนนเลียบเมือง (เปลี่ยนช่องไม่ได้ทั้งที่รอนาน) หรือข้างหน้าไม่ว่าง กลับรถออกไป (ลบจากตัวจำลองของเครื่องนี้) ไม่จอดรอตลอดจนรถติดยาว */
 const goAround=(st,u,peds)=>{try{const L=laneOf(u.ln);if(!L){u.gone=1;return}let se=-1;for(const p of peds||[]){if(!p.car||!p.ln||p.ln.indexOf(L.id)<0)continue;const sp=pedS(L,p);if(sp>u.s-1&&sp-u.s<30)se=Math.max(se,sp)}if(se<0){u.cwT=0;return}
   if(!L.pair){const ns=se+.5+u.P.len+1.5,A=st.by[u.ln]||[],RG=Rg();const ok=ns<L.len-.5&&!A.some(w=>w!==u&&!w.gone&&w.s>ns-u.P.len-u.P.s0-1&&w.s-w.P.len<ns+u.P.s0+1)&&!(peds||[]).some(p=>{if(!(p.car?(p.ln&&p.ln.indexOf(L.id)>=0):RG.inB(L.band,p.l,p.t)))return false;const q=pedS(L,p);return q>se+.5&&q<ns+3});
    if(ok){const p0=RG.ptOf(u.ln,u.s),p1=RG.ptOf(u.ln,ns);u.s=ns;u.v=Math.min(3,v0Of(u,L,st.simT));u.cwT=0;u.stopT=0;u.why='';u.st='cruise';if(p0&&p1){u.ox=p0[0]-p1[0];u.oy=p0[1]-p1[1];u.oT=3;u.oD=3}TF.aroundN=(TF.aroundN|0)+1;return}}
   u.gone=1;TF.uturnN=(TF.uturnN|0)+1}catch(e){u.gone=1;TF.err++;MW.er('traffic','ขับอ้อมรถของผู้เล่น',e)}};
 const dangerHold=(st,u)=>{if(!st.live)return;if(u.stopT&&st.simT-u.stopT>4000&&u.hornN<2&&st.simT-u.hornT>8000){u.hornT=st.simT;u.hornN++;TF.hornN++;ev(st,'horn',u)}};
 /* ผู้เล่นเดินลงผิวถนนนอกทางม้าลายขณะมีรถมาในระยะ 40 เมตร */
 const warn=st=>{try{const W0=Wd(),RG=Rg();const me=st.peds.find(p=>p.me);if(!me)return;const ls=RG.lanesAtL(me.l,me.t);if(!ls.length)return;const k=W0.tileL(me.l,me.t);if(k!==W0.T.ROAD)return;
   for(const ln of ls){const L=RG.lane[ln];if(L.cls!=='main')continue;/* ในหมู่บ้านคนเดินบนถนนซอยเป็นเรื่องปกติ รถชะลอตามคน ไม่เตือนอันตรายเว้นแต่ต้องเบรกแรง (ข้อตรวจ V210-1 ข้อ 21) */const sp=RG.sAt(L,me.l,me.t);const wr=40;for(const u of st.by[ln]||[]){if(u.s<sp&&sp-u.s<wr&&u.v>2){if(st.simT-(st.warnT||-1e9)>4000){st.warnT=st.simT;TF.warnN++;DQ.w=dirName(-L.dx,-L.dy);DQ.wT=Date.now()}return}}}}catch(e){TF.err++;MW.er('traffic','เตือนเดินลงถนน',e)}};
 /* ---------- งานต่อรอบลูป ---------- */
 const srv=()=>{try{return TMs().sNow()}catch(e){return Date.now()}};
 const clear=st=>{st.V.length=0;st.pend.length=0;st.by={};st.ev.length=0;st.z={}};
 /* อุ่นถนน: คิดย้อนหลัง WARM วินาทีด้วยก้าว 0.25 วินาที (ไม่มีคน) */
 const warm=(st,t)=>{const t0=performance.now();clear(st);st.simT=t-WARM*1000;st.lastK=Math.floor(st.simT/1000);const lv=st.live;st.live=0;const n=Math.round(WARM/WDT);for(let i=0;i<n;i++)step(st,WDT,[]);st.live=lv;st.simT=Math.max(st.simT,t-50);const ms=performance.now()-t0;return ms};
 const warmNote=ms=>{TF.warmMs=ms;TF.warm++;WL.push(ms);if(WL.length>5)WL.shift();TF.warmMax=Math.max(...WL);TF.warmMid=WL.length<3?0:[...WL].sort((a,b)=>a-b)[WL.length>>1]};/* รอบ 277 (B277-06): ตัดสินว่าช้าด้วยค่ากลางของ 3 ถึง 5 ครั้งล่าสุด ครั้งเดียวที่สะดุดไม่นับ */
 /* หน้าเกมซ่อน: เกมรอบ 49 ถือว่าหน้าเกมเปิดอยู่เสมอ (document.hidden เป็นเท็จตลอด เกมเล่นต่อตอนจอดับ) จราจรจึงเดินต่อและมีเสียงต่อเหมือนเสียงอื่น ถ้าเบราว์เซอร์หยุดตัวจับเวลาจริง ทางเวลาห่างเกิน 5 วินาทีสร้างถนนใหม่ */
 /* รอบ 368: เข้าเมืองใหม่หรือถนนเปลี่ยน = สลับกราฟแล้ววางรถใหม่ ย่านที่ผืนดินติดกัน รถที่วิ่งอยู่รอบตัววิ่งต่อคันเดิมที่เดิม ไม่หายตอนข้ามเส้น */
 const zSync=T=>{const id=MW.zid,G=id==='mw1'?null:CY().rgZ(id);if(id===cid&&G===cur)return 0;const o=LS.V.filter(u=>!u.gone),R0=Rg(),W0=Wd(),a=cid,k=MW.sys.dist&&(MW.sys.dist.lkAll?MW.sys.dist.lkAll():MW.sys.dist.LK0),adj=!!k&&k.some(e=>e.op&&e.E.some(q=>q.z===a)&&e.E.some(q=>q.z===id))&&a!==id;cur=G;cid=id;clear(LS);TF.swN=(TF.swN|0)+1;
   if(cur)warmNote(seedZ(LS,T));else warmNote(warm(LS,T));if(!adj||!o.length)return 1;const R=Rg(),W=Wd(),old=(x,y)=>R0.lanesAtL(x-W0.X0,y-W0.Y0).length>0;place(LS);keepIf(LS.V,u=>!old(u.x+u.hx*u.P.len/2,u.y+u.hy*u.P.len/2));index(LS);
   o.sort((a,b)=>(b.rider|0)-(a.rider|0));/* รอบ 378: รถเมล์ที่ผู้เล่นนั่งอยู่ได้ที่ก่อน */o.forEach(u=>{const x=u.x+u.hx*u.P.len/2-W.X0,y=u.y+u.hy*u.P.len/2-W.Y0;let L=null,b=9;R.lanesAtL(x,y).forEach(n=>{const q=R.lane[n],e=Math.abs(q.dx?y-q.ay:x-q.ax);if(q.dx===u.hx&&q.dy===u.hy&&e<b){b=e;L=q}});if(!L||b>2.5||(!cur&&L.end.kind!=='exit'))return;const s=R.sAt(L,x,y);if(s<1||s>L.len-1)return;if(u.rider){for(let i=LS.V.length-1;i>=0;i--){const w=LS.V[i];if(w.ln===L.id&&w.s>s-u.P.len-4&&w.s-w.P.len<s+u.P.s0+2)LS.V.splice(i,1)}index(LS)}if(!spaceOk(LS,L.id,s,u.P))return;const n=vNew(LS,u.t,L.id,s,u.v,'thru',cur?planZ(L.id,s,u.id,u.P.len>8):planThru(L.id),u.id);/* รอบ 378: ผืนที่ถนนหักมุมรับรถต่อได้ด้วย */if(u.rider)n.rider=1;if(u.nv){n.nv=u.nv;n.svc=u.svc;n.cz=u.cz;n.want=0;n.nk='';n.v0f=u.v0f}else if(u.svc)n.svc=u.svc;LS.V.push(n);(LS.by[L.id]=LS.by[L.id]||[]).push(n);TF.carry=(TF.carry|0)+1});index(LS);return 1};
 const tick=now=>{if(!inT()||document.hidden){if(LS.V.length||LS.pend.length)clear(LS);LS.simT=0;LS.live=0;dqClear();return}
  const t0=performance.now();let wd=0;try{if(!HOMES.length)mkHomes();const T=srv();LS.live=1;if(zSync(T))wd=1;
   if(!LS.simT||T-LS.simT>LAG||LS.simT-T>1000){if(LS.simT)TF.reset++;const kz=czSave(LS);warmNote(cur?seedZ(LS,T):warm(LS,T));czBack(LS,kz);wd=1}/* เวลาเซิร์ฟเวอร์ถอยเกิน 1 วินาที = สร้างใหม่ ไม่ค้างรอ (ข้อตรวจ V210-2 ข้อ 21) */
   LS.peds=pedsNow();if(wd)pedClear(LS,LS.peds);zebra(LS,LS.peds);let n=0;while(LS.simT+DT*1000<=T&&n<16){step(LS,DT,LS.peds);n++;TF.steps++}
   place(LS);index(LS);warn(LS);dqFlush();if(LS.V.length>CAP)trim(LS)}catch(e){TF.err++;MW.er('traffic','ตัวจำลอง',e)}
  const ms=performance.now()-t0;TF.ms=ms;TF.tickN++;if(!wd){TF.msSum+=ms;TF.msN++;TF.avg=TF.msN<=5?0:TF.avg*.95+Math.min(ms,20)*.05;/* รอบ 277 (B277-06): หนึ่งรอบที่สะดุดดันค่าเฉลี่ยได้ไม่เกิน 1 มิลลิวินาที เครื่องที่ช้าต่อเนื่องยังฟ้อง *//* รอบ 265 (B265-02): 5 รอบแรกตอนเพิ่งเปิดโลกช้าเป็นปกติ ไม่เอามาตั้งต้นค่าเฉลี่ย (เดิมรอบเดียวที่ช้าทำให้ฟ้องว่าช้าอยู่หลายวินาที) เครื่องที่ช้าจริงยังฟ้องภายในราว 6 วินาที */if(ms>TF.msMax&&TF.msN>4)TF.msMax=ms}TF.lastT=now};
 const trim=st=>{const W0=Wd();if(!W0)return;st.V.sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y));const n=st.V.length-TRIM;if(n>0){st.V.length=TRIM;TF.trim+=n}index(st)};
 /* ---------- ช่องให้ระบบอื่น (สัญญาข้อ 7) ---------- */
 const cvQ=u=>{const c=u.cz,T=cvT(c);return T?{k:c.k,m:c.m,on:!!c.eng&&LS.simT>=(c.stU||0),r:cvR(c,T),f:c.k==='b'?T.E:T.f[1],g:c.k==='b'?T.gv*.9:T.g[1],g9:c.g}:null};/* รอบ 378: เครื่องของรถชาวเมืองให้ระบบเสียง */
 const near=(x,y,R)=>{const o=[];for(const u of LS.V){if(u.rider&&!EAR.on)continue;/* รอบ 388: คันที่เรานั่งอยู่ ได้ยินจากในห้องโดยสาร (rideSystem.js) */const d=Math.hypot(u.x-x,u.y-y);if(d<=R)o.push({id:u.id,t:u.t,th:u.P.th,snd:u.P.snd,big:u.P.big||'',x:u.x,y:u.y,hx:u.hx,hy:u.hy,v:u.v,a:u.a,st:u.st,why:u.why,ln:u.ln,d,len:u.P.len,gp:Number.isFinite(u.gp)?u.gp:999,ls:u.ls||0,mv:u.stopT?0:LS.simT-(u.goT||-1e9),pm:u.pm||0,cv:u.cz?cvQ(u):null})}o.sort((a,b)=>a.d-b.d);return o};
 const take=()=>{const e=LS.ev.splice(0);return e};
 const n=()=>LS.V.length;
 const nMap=()=>{const W0=Wd();if(!W0)return 0;return LS.V.filter(u=>u.x>=W0.X0&&u.x<W0.X0+W0.N).length};
 const ped=()=>LS.peds.slice();
 const add=(t,ln,s,v,o)=>{try{if(!VT[t]||!laneOf(ln))return null;o=o||{};let plan=planThru(ln),mode='thru';if(o.home!==undefined&&HOMES[o.home]){plan=planHome(HOMES[o.home]);mode='home'}
   const u=vNew(LS,t,ln,+s||0,+v||0,mode,plan,o.id);if(o.home!==undefined)u.home=o.home;LS.V.push(u);TF.born++;index(LS);place(LS);return u}catch(e){TF.err++;MW.er('traffic','เพิ่มรถ',e);return null}};
 const out=k=>{try{if(!HOMES.length)mkHomes();const h=HOMES[k];if(!h)return null;const u=vNew(LS,'car',h.lo,h.so,0,'out',planOut(h));u.home=h.k;u.st='stopped';u.why='start';u.stopT=LS.simT-3000;LS.V.push(u);TF.born++;TF.outN++;index(LS);place(LS);ev(LS,'start',u);return u}catch(e){TF.err++;MW.er('traffic','รถออกจากบ้าน',e);return null}};
 /* ---------- ปุ่ม T: ฟังรถและทางข้าม ---------- */
 const thOf=u=>u.cz&&u.cz.th||u.P.th;/* รอบ 378: ชื่อรถของชาวเมืองตามรุ่นจริง */
 const descOf=(u,sp,L,lane2)=>{const d=Math.max(1,Math.round(Math.abs(sp-u.s)));const side=L.cls==='main'&&L.pair?(L.nl>2?[' ช่องซ้ายสุด',' ช่องที่ 2',' ช่องที่ 3',' ช่องขวาสุด'][L.j]:L.kerb?' ช่องซ้าย':' ช่องขวา'):'';
  if(u.v<.3)return thOf(u)+(u.why==='ped'||u.why==='yield'?'จอดรอคนข้าม':'จอดอยู่')+' '+d+' ก้าว'+side;
  return thOf(u)+'จาก'+dirName(-L.dx,-L.dy)+' '+d+' ก้าว'+(u.v>11?' เร็ว':'')+side};
 const scanLanes=(ids,l,t,R)=>{const RG=Rg(),o=[];ids.forEach(id=>{const L=RG.lane[id];const sp=RG.sAt(L,L.dx?l:L.ax,L.dy?t:L.ay);for(const u of LS.by[id]||[]){const d=sp-u.s;if(d>=-u.P.len&&d<=R){const eta=u.v>.3?Math.max(0,d)/u.v:Infinity;o.push({u,L,sp,d,eta})}}});o.sort((a,b)=>a.d-b.d);return o};
 /* รอบ 368: ฟังรถในเมืองอื่น ถนนที่ใกล้ตัวที่สุด (ถนนมีเกาะกลางนับสองฝั่งด้วยกัน) */
 const crossZ=(x,y)=>{const r={road:'',onRoad:false,xw:'',ok:false,list:[],txt:TX.far};try{const RG=Rg(),W0=Wd(),p=W0.loc(x,y);if(!p){r.txt=TX.outW;return r}const l=p[0],t=p[1],D9=RG.ST.map(q=>{const a=q.hz?l:t,b=q.hz?t:l,da=Math.max(0,q.a0-a,a-q.a1),db=Math.max(0,q.b0-b,b-q.b1);return {q,da,db,d:Math.max(da,db)}}).sort((a,b)=>a.d-b.d||a.db-b.db),N0=D9[0];if(!N0)return r;const q=N0.q,far=n=>n.db>0?(q.hz?dirName(0,q.b0>t?1:-1):dirName(q.b0>l?1:-1,0)):(q.hz?dirName(q.a0>l?1:-1,0):dirName(0,q.a0>t?1:-1));
   r.onRoad=RG.lanesAtL(l,t).length>0;if(N0.d>12){r.txt=TX.far+' '+q.n+far(N0)+' '+N0.d+' ก้าว';return r}
   const Q=RG.ST.filter(o=>o===q||o.hz===q.hz&&o.one&&q.one&&o.one!==q.one&&Math.min(Math.abs(o.b0-q.b1),Math.abs(q.b0-o.b1))<=4&&o.a0<=q.a1&&q.a0<=o.a1);let safe=true;const part=[q.n];r.road=q.n;
   Q.forEach(o=>Object.keys(o.g).forEach(h=>{const ids=o.g[h].map(c=>c.id),L=scanLanes(ids,l,t,q.cls==='main'?125:70),v=RG.lane[ids[0]];part.push(two('ขาไป'+dirName(v.dx,v.dy),L));L.forEach(c=>{r.list.push({t:c.u.t,th:c.u.P.th,dir:dirName(-c.L.dx,-c.L.dy),d:Math.round(Math.abs(c.d)),v:c.u.v,stop:c.u.v<.3});if(c.u.v>=.3&&c.eta<7)safe=false})}));
   const X=Object.values(RG.xw).filter(c=>Q.includes(c.q)),z=X.find(c=>Object.values(c.z).some(k=>[k.on].concat(k.w).some(b=>RG.inB(b,l,t))));r.xw=z?z.id:'';r.ok=safe;const S9=MW.sys.sgnl,sg9=S9&&S9.txtAt?S9.txtAt(x,y):null;if(sg9)r.ok=sg9.ok;part.unshift(sg9?sg9.t:z?(safe?TX.okX:TX.waitX):(safe?TX.vilOk:TX.vilCar));/* รอบ 378: ทางข้ามที่มีไฟ บอกไฟคนข้ามก่อน */
   if(!z&&!sg9){if(r.onRoad&&W0.tileL(l,t)!==W0.T.CROSS&&q.cls==='main')part.push(TX.onRoad);const a=q.hz?l:t,g=X.map(c=>({c,d:(c.c0+c.c1)/2-a})).sort((a,b)=>Math.abs(a.d)-Math.abs(b.d))[0];if(g)part.push(TX.goX+' '+(q.hz?dirName(g.d,0):dirName(0,g.d))+' '+Math.max(1,Math.round(Math.abs(g.d)))+' ก้าว')}
   r.txt=fitT(part)}catch(e){TF.err++;MW.er('traffic','ฟังรถในเมืองอื่น',e);r.txt=TX.far}return r};
 /* รอบ 374 (B374-06): ข้อความตอนกด T ยาวเกิน 200 ตัวอักษร (วัดได้ถึง 254) บอกคันที่ใกล้สุดของแต่ละฝั่งคันเดียวแทนสองคัน */
 const fitT=P=>{const a=P.map(q=>q.a||q).join(' ');return a.length>200?P.map(q=>q.b||q).join(' '):a},two=(h,L)=>{const f=n=>h+' '+(L.length?L.slice(0,n).map(q=>descOf(q.u,q.sp,q.L)).join(' '):TX.none);return {a:f(2),b:f(1)}};
 const cross=(x,y)=>{if(cur)return crossZ(x,y);const r={road:'',onRoad:false,xw:'',ok:false,list:[],txt:''};try{const W0=Wd(),C=CY();if(!W0||!C)return r;const RG=Rg(),p=W0.loc(x,y);if(!p||!MW.zone(x,y)){r.txt=TX.outW;return r}const l=p[0],t=p[1];
   const k=W0.tileL(l,t);r.onRoad=RG.lanesAtL(l,t).length>0;const xz=Object.keys(RG.xw).map(i=>RG.xw[i]).find(q=>l>=q.c0-1&&l<=q.c1+1&&t>=286&&t<=309);r.xw=xz?xz.id:'';
   const part=[];
   const vilEnd=l>=292&&l<=307&&t>=278&&t<=285;/* ปลายใต้ของถนนรื่นรมย์: บอกรถในหมู่บ้านก่อน (ข้อตรวจ V210-2 ข้อ 18) */
   if(t>=278&&t<=318&&!vilEnd){r.road=TX.main;part.push(TX.main);let safe=true;
    const CW=[['E','ขาไปตะวันออก',['mE0','mE1']],['W','ขาไปตะวันตก',['mW0','mW1']]];if(t>=298)CW.reverse();/* ฝั่งที่ใกล้ตัวพูดก่อน */
    CW.forEach(c=>{const L=scanLanes(c[2],l,t,125).filter(q=>q.d>=-q.u.P.len);part.push(two(c[1],L));
     L.forEach(q=>{r.list.push({t:q.u.t,th:q.u.P.th,dir:dirName(-q.L.dx,-q.L.dy),d:Math.round(Math.abs(q.d)),v:q.u.v,stop:q.u.v<.3});if(q.u.v>=.3&&q.eta<7)safe=false})});
    if(xz){r.ok=safe;part.unshift(safe?TX.okX:TX.waitX)}/* คำตัดสินพูดก่อน (ข้อตรวจ V210-1 ข้อ 22) */
    else{if(r.onRoad&&k!==W0.T.CROSS)part.push(TX.onRoad);let b=null,bd=1e9;Object.keys(RG.xw).forEach(i=>{const q=RG.xw[i],cx=(q.c0+q.c1)/2,dd=Math.abs(cx-l);if(dd<bd){bd=dd;b=q}});
     if(b)part.push(TX.goX+' '+dirName((b.c0+b.c1)/2-l,0)+' '+Math.max(1,Math.round(bd))+' ก้าว')}}
   else{const ls=[];let nm='';if(l>=292&&l<=307&&t>=26&&t<=285){ls.push('vN','vS');nm='ถนนรื่นรมย์'}else{for(let i=0;i<4;i++){const s0=RG.SOIJ[i].t;if(t>=s0&&t<=s0+9){const w=l<296;ls.push(...(w?['s'+(i+1)+'wo','s'+(i+1)+'wi']:['s'+(i+1)+'eo','s'+(i+1)+'ei']));nm='ซอยรื่นรมย์ '+(i+1)}}}
    if(ls.length){r.road=nm;const L=scanLanes(ls,l,t,70).filter(q=>q.d>=-q.u.P.len);part.push(nm+' '+(L.length?L.slice(0,2).map(q=>descOf(q.u,q.sp,q.L)).join(' '):TX.none));
     L.forEach(q=>r.list.push({t:q.u.t,th:q.u.P.th,dir:dirName(-q.L.dx,-q.L.dy),d:Math.round(Math.abs(q.d)),v:q.u.v,stop:q.u.v<.3}));const mv=L.some(q=>q.u.v>=.3&&q.eta<6);r.ok=!mv;part.unshift(mv?TX.vilCar:TX.vilOk);
     if(vilEnd)part.push(TX.main+dirName(0,1)+' '+Math.max(1,286-t)+' ก้าว')}
    else{const dd=t<286?286-t:t-309;part.push(TX.far+' '+TX.main+dirName(0,t<286?1:-1)+' '+Math.max(1,dd)+' ก้าว')}}
   r.txt=fitT(part)}catch(e){TF.err++;MW.er('traffic','ฟังรถและทางข้าม',e);r.txt=TX.far}return r};
 let lastL='',lastLT=0;
 /* กด T ซ้ำได้ข้อความเดิมภายใน 1.5 วินาที = ไม่พูดซ้ำ (ตัวกรองข้อความซ้ำของเกม) ข้อความเปลี่ยน = พูดทันที (ข้อตรวจ V210-2 ข้อ 9) */
 const listen=()=>{try{const r=cross(S.x,S.y),now=Date.now();if(now-lastLT<700)return r.txt;/* กดถี่กว่า 0.7 วินาที = ไม่พูดซ้อน (ข้อตรวจ V210-3 ข้อ 9) */const dup=r.txt===lastL&&now-lastLT<1500;lastL=r.txt;lastLT=now;MW.tell(r.txt,dup?0:1);return r.txt}catch(e){TF.err++;MW.er('traffic','ปุ่มฟังรถ',e);return ''}};
 /* ช่องนี้มีตัวรถอยู่หรือไม่ (ตัวชนของระบบแผนที่ถามทุกก้าว ข้อตรวจ V210-1 ข้อ 2): ผู้เล่นก้าวเข้าตัวรถไม่ได้ ทั้งรถจอดและรถกำลังวิ่งผ่าน
    ถือว่ารถกินทั้งแถบช่องทางตามขวาง และตามยาวตั้งแต่ท้ายรถ - 0.4 ถึงหน้ารถ + 0.4 เมตร */
 const occ=(x,y,all)=>{try{/* รอบ 223: all = นับรถที่จอดรอคนด้วย (ระบบเบรกฉุกเฉินของรถเช่าใช้ รถยนต์ขับแทรกรถที่จอดรอไม่ได้ ต่างจากคนเดิน) */if(!inT()||!LS.V.length)return null;const W0=Wd(),RG=Rg(),p=W0.loc(x,y);if(!p)return null;const ls=all?coreLanes(p[0],p[1]):RG.lanesAtL(p[0],p[1]);/* รอบ 227: รถของผู้เล่นเห็นรถในจราจรเฉพาะแกนกลางช่องทาง */for(const ln of ls){const L=RG.lane[ln],sp=RG.sAt(L,p[0],p[1]);for(const u of LS.by[ln]||[]){if(onBody(u,sp)){if(!all&&u.v<.3&&u.pm&&u.why==='ped'){u.sq=1;continue}/* รถที่จอดรอผู้เล่นเองไม่ขวางทาง ผู้เล่นเดินแทรกผ่านข้างรถได้ */return u}}}
   for(const u of LS.V){if(u.tl&&tailHit(u,p[0],p[1]))return u}return null}catch(e){TF.err++;MW.er('traffic','ตรวจตัวรถในช่อง',e);return null}};
 /* รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 ให้รถบนถนนหลบเรา ห้ามติดค้าง): รถในจราจรคันที่ขวางรถของผู้เล่น (ขวางการเลี้ยว เปลี่ยนเลน เดินหน้า หรือถอย) หลบให้ทันที cs = ช่องที่รถของผู้เล่นต้องใช้
    1 เปลี่ยนไปช่องข้างๆ ถ้าว่าง 2 ถอยไปหลังช่องที่รถของผู้เล่นต้องใช้ ถ้าข้างหลังว่าง 3 ขับเลี่ยงออกไป (ลบจากตัวจำลองของเครื่องนี้) คืนวิธีที่หลบ lane back gone ('' = ไม่ได้หลบ) */
 const yieldTo=(u,cs)=>{try{if(!u||u.gone||LS.V.indexOf(u)<0)return '';const RG=Rg(),L=laneOf(u.ln),pd=LS.peds||[];index(LS);
   if(L&&L.cls==='main'&&L.pair&&!u.bsT&&!(u.plan[u.pi]||{}).u){const T=laneOf(L.pair),B=LS.by[T.id]||[];let ok=!!T&&!ofL(L,T)&&!obsA(u,T,v0Of(u,T,LS.simT),pd).hit&&!B.some(w=>w.s>u.s-u.P.len-1.5&&w.s-w.P.len<u.s+u.P.s0+1);
    if(ok&&Array.isArray(cs))ok=!cs.some(c=>{if(!inCore(T,c[0],c[1]))return false;const q=RG.sAt(T,c[0],c[1]);return q>u.s-u.P.len-1.5&&q<u.s+1.5});
    if(ok){lcDo(LS,u,L,T);u.v=Math.min(u.v,3);placeOne(u);TF.yN=(TF.yN|0)+1;return 'lane'}}
   if(L&&!u.tl){const sp=(Array.isArray(cs)?cs:[]).filter(c=>RG.inB(L.band,c[0],c[1])).map(c=>RG.sAt(L,c[0],c[1]));if(sp.length){const ns=Math.min(...sp)-1.5;if(ns<u.s&&ns-u.P.len>=0){let fo=null;for(const w of LS.by[u.ln]||[]){if(w!==u&&!w.gone&&w.s<=u.s&&(!fo||w.s>fo.s))fo=w}
     if(!fo||fo.s<ns-u.P.len-.5){const p0=RG.ptOf(u.ln,u.s),p1=RG.ptOf(u.ln,ns);u.s=ns;u.v=Math.min(u.v,4);u.a=0;u.st=u.v<.3?'stopped':'brake';u.why=u.v<.3?'car':'';if(u.v<.3&&!u.stopT)u.stopT=LS.simT;if(p0&&p1){u.ox=p0[0]-p1[0];u.oy=p0[1]-p1[1];u.oT=1;u.oD=1}placeOne(u);TF.yN=(TF.yN|0)+1;return 'back'}/* ถอยไปหลังช่องที่ต้องใช้ ความเร็วไม่เกิน 4 เมตรต่อวินาที (ไม่หยุดกะทันหันให้คันหลังชน) */}}}
   u.gone=1;keepIf(LS.V,w=>!w.gone);index(LS);TF.yN=(TF.yN|0)+1;return 'gone'}catch(e){TF.err++;MW.er('traffic','รถหลบให้รถของผู้เล่น',e);return ''}};
 /* รถจอดรอผู้เล่นอยู่ (ต่างฝ่ายต่างรอ) บอกให้ก้าวออกด้านข้างให้พ้นช่องทาง (ข้อตรวจ V210-2 ข้อ 8) */
 const bumpTxt=u=>{if(u.v>=.3)return 'อันตราย '+u.P.th+'กำลังวิ่งผ่านตรงหน้า ก้าวลงไม่ได้';if(u.pm&&u.why==='ped'){const L=laneOf(u.ln),a=L?dirName(L.dy,-L.dx):'',b=L?dirName(-L.dy,L.dx):'';return a&&b?TX.wait4me(u.P.th,a,b):u.P.th+'จอดรอให้คุณหลบ ก้าวออกด้านข้างให้พ้นช่องทางรถ'}return 'ชน'+u.P.th+'ที่จอดอยู่ตรงหน้า เดินอ้อมหรือรอให้รถไปก่อน'};
 /* ยืนห่างผิวถนนไม่เกิน 3 ก้าว (ปุ่มตามสถานการณ์ของเมนูโทรศัพท์) */
 const nearRoad=()=>{try{if(!inT())return false;const W0=Wd(),RG=Rg(),p=W0.loc(S.x,S.y);if(!p)return false;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){if(RG.lanesAtL(p[0]+dx,p[1]+dy).some(id=>RG.lane[id].cls!=='soi'))return true}return false}/* เฉพาะถนนเลียบเมืองและถนนรื่นรมย์ (ถนนซอยหน้าบ้านไม่ขึ้นปุ่ม ข้อตรวจ V210-2 ข้อ 17) */catch(e){return false}};
 /* ---------- ปุ่ม ฟังรถ บนแผงปุ่มสัมผัส (มีเฉพาะในโลกปัจจุบัน นอกนั้นซ่อน ตัวอ่านหน้าจอไม่เห็น) ปุ่มเรียกตัวรับปุ่มของเกมเหมือนกด T ผ่านตัวกั้นคำสั่งของร่างคนธรรมดา ---------- */
 const PADC='KeyT',PADT='ฟังรถ',PADA='ปุ่ม ฟังรถและทางข้าม T';
 const padBtn=()=>{try{const P=$('pad');return P?P.querySelector('[data-code="'+PADC+'"]'):null}catch(e){return null}};
 const padPut=()=>{let f=0;try{const P=$('pad');if(!P)return 0;let b=padBtn();if(!b){b=document.createElement('button');b.type='button';b.tabIndex=-1;b.dataset.code=PADC;b.onmousedown=e=>e.preventDefault();
    b.onclick=()=>{try{if(mode==='input')return;handle({code:PADC,shiftKey:false});render()}catch(e){}};P.appendChild(b);f++}
   if(b.textContent!==PADT){b.textContent=PADT;f++}if(b.getAttribute('aria-label')!==PADA){b.setAttribute('aria-label',PADA);f++}const hid=!inT();if(b.hidden!==hid){b.hidden=hid;f++}}catch(e){TF.err++;MW.er('traffic','ปุ่มสัมผัสฟังรถ',e)}return f};
 const padOk=()=>{try{const P=$('pad');if(!P)return true;const b=padBtn();return !!b&&b.textContent===PADT&&b.getAttribute('aria-label')===PADA&&b.hidden===!inT()}catch(e){return false}};
 /* ---------- อุ่นถนนในหน่วยความจำแยก (ตัวตรวจตอนเริ่ม และชุดทดสอบ) ---------- */
 const dry=(tMs,sec)=>{const c0=cur;cur=null;/* ถนนย่านรื่นรมย์เสมอ */try{return dry1(tMs,sec)}finally{cur=c0}};
 /* รอบ 368: ลองวิ่งในเมือง id โดยไม่แตะรถจริง (ตัวตรวจ และชุดทดสอบ) */
 const dryZ=(id,tMs,sec,dbg)=>{const c0=cur,G=CY().rgZ(id);if(!G)return null;cur=G;const bak=Object.assign({},TF);try{const st=mkS(),r={lc0:TF.lcN|0,n:0,max:0,bad:0,overlap:0,stuck:0,turn:0,why:{},ol:[]};seedZ(st,+tMs);st.lc=1;/* รอบ 378: ลองวิ่งต้องเปลี่ยนช่องเหมือนของจริงด้วย */const n=Math.round((+sec||60)/WDT);let v9=0,n9=0;for(let i=0;i<n;i++){step(st,WDT,[]);if(i%8===0){for(const u of st.V){v9+=u.v;n9++}index(st);Object.keys(st.by).forEach(k=>{const A=st.by[k];for(let j=1;j<A.length;j++)if(A[j-1].s-A[j-1].P.len-A[j].s<-.5){r.overlap++;if(r.ol.length<4)r.ol.push([k,Math.round(A[j-1].s),Math.round(A[j].s),A[j-1].mode+A[j-1].pi,A[j].mode+A[j].pi,Math.round(laneOf(k).len),i])}})}r.max=Math.max(r.max,st.V.length)}
   place(st);index(st);st.V.forEach(u=>{if(vBad(u)||laneBad(u))r.bad++;if(u.pi>0)r.turn++;if(u.stopT&&st.simT-u.stopT>120000){r.stuck++;r.why[u.why]=(r.why[u.why]|0)+1;const x=u.plan[u.pi]||{},A=st.by[u.ln]||[];if(A.every(w=>w===u||w.s<u.s||w.s-u.s>30))(r.sl=r.sl||[]).push([u.ln,Math.round(u.s),u.why,x.at,x.u|0,Math.round(x.s||0),u.j,u.jw,Math.round((st.simT-u.stopT)/1000)].join())}});r.n=st.V.length;r.avg=+(v9/(n9||1)).toFixed(1);/* ความเร็วเฉลี่ยตลอดช่วงที่ลอง */r.out=TF.gone-bak.gone;r.lc=(TF.lcN|0)-r.lc0;if(dbg)r.V=st.V.map(u=>[u.ln,Math.round(u.s),+u.v.toFixed(1),u.why,u.t]);return r}finally{Object.assign(TF,bak);cur=c0}};
 const dry1=(tMs,sec)=>{const t0=performance.now();const st=mkS(),bak=Object.assign({},TF);let bad=0,overlap=0,maxWait=0;try{if(!HOMES.length)mkHomes();st.simT=+tMs-(+sec||60)*1000;st.lastK=Math.floor(st.simT/1000);const n=Math.round((+sec||60)/WDT);
   for(let i=0;i<n;i++){step(st,WDT,[]);if(i%8===0){index(st);Object.keys(st.by).forEach(k=>{const A=st.by[k];for(let j=1;j<A.length;j++){if(A[j-1].s-A[j-1].P.len-A[j].s<-.5)overlap++}})}}
   place(st);st.V.forEach(u=>{if(![u.s,u.v,u.x,u.y].every(Number.isFinite))bad++;if(u.stopT&&u.why==='junc')maxWait=Math.max(maxWait,(st.simT-u.stopT)/1000)})}catch(e){bad++;bak.err++;MW.er('traffic','อุ่นถนนทดลอง',e)}finally{Object.assign(TF,bak)}/* ตัวนับของถนนจริงไม่นับรถของการอุ่นทดลอง */
  const W0=Wd();return{n:st.V.length,nMap:W0?st.V.filter(u=>u.x>=W0.X0&&u.x<=W0.X0+600).length:0,stopped:st.V.filter(u=>u.v<.3).length,maxWait:Math.round(maxWait),overlap,bad,ms:Math.round(performance.now()-t0)}};
 const ALLT=()=>[PADT,PADA,bumpTxt({v:1,P:VT.car}),bumpTxt({v:0,P:VT.moto}),bumpTxt({v:0,P:VT.car,pm:1,why:'ped',ln:'mE0'}),TX.yield('รถเก๋ง'),TX.stopMe('รถเก๋ง'),TX.hard('รถเก๋ง',5),TX.walk('ทิศตะวันตก'),
  TX.danger('ทิศตะวันตก',[{th:VT.car.th,n:3},{th:VT.moto.th,n:6}]),TX.danger('',[{th:VT.taxi.th,n:2}]),TX.danger('ทิศตะวันออก',[]),TX.main+'อยู่ทางทิศใต้ ห่างประมาณ 3 ก้าว',TX.none,TX.far,TX.main,TX.okX,TX.waitX,TX.goX,TX.onRoad,TX.vilOk,TX.vilCar,TX.outW].concat(TK.map(k=>VT[k].th));
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 /* ---------- ตัวตรวจและตัวซ่อม ---------- */
 const STS=new Set(['cruise','brake','stopped','change']),WHY=new Set(['','red','queue','ped','yield','junc','park','start','car']);
 const vBad=u=>![u.s,u.v,u.x,u.y,u.a].every(Number.isFinite)||!VT[u.t]||u.P!==VT[u.t]||typeof u.id!=='string'||!STS.has(u.st)||!WHY.has(u.why);
 const laneBad=u=>{const L=laneOf(u.ln);return !L||u.s<-1||u.s>L.len+1};
 const overlapList=()=>{const o=[];index(LS);Object.keys(LS.by).forEach(k=>{const A=LS.by[k];for(let j=1;j<A.length;j++){if(A[j-1].s-A[j-1].P.len-A[j].s<-.5)o.push(A[j])}});return o};
 /* รถทุกคันที่ตัวรถทับช่องที่ผู้เล่นยืน ทั้งรถวิ่งและรถจอด รวมส่วนท้ายหลังเลี้ยว (ข้อตรวจ V210-2 ข้อ 2 และ 7) */
 const pedHit=()=>{const o=[];try{const RG=Rg(),me=LS.peds.find(p=>p.me);if(!me)return o;RG.lanesAtL(me.l,me.t).forEach(ln=>{const L=RG.lane[ln],sp=RG.sAt(L,me.l,me.t);(LS.by[ln]||[]).forEach(u=>{if(onBody(u,sp)&&!(u.sq&&u.v<.3))o.push(u)})});LS.V.forEach(u=>{if(u.tl&&!o.includes(u)&&tailHit(u,me.l,me.t))o.push(u)})}catch(e){}return o};
 /* จอดนิ่งเกิน 150 วินาทีโดยไม่มีเหตุ: ไม่นับไฟแดง แถวรถ รอคน ที่จอดหน้าบ้าน และรถที่ยังรอช่องว่างอยู่จริงที่ปากซอย ประตู หรือจุดเลี้ยว (ข้อตรวจ V210-2 ข้อ 3) */
 const stuck=()=>LS.V.filter(u=>u.stopT&&LS.simT-u.stopT>150000&&u.why!=='red'&&u.why!=='queue'&&u.why!=='ped'&&u.why!=='park'&&!(LS.simT-(u.jbT||-1e15)<3000));
 const eTr=()=>EAR.on&&hasT(EAR.z)&&(EAR.in?EAR.bz:MW.zid)!==EAR.z;/* รอบ 318: ส่องกล้องดูเพื่อนในย่านรื่นรมย์โดยตัวเองอยู่ที่อื่น รถในย่านวิ่งให้ได้ยิน ตัวเองอยู่ในย่านอยู่แล้วใช้ตัวจำลองเดิมตัวเดียว */
 const czU=id=>LS.V.find(u=>u.id===id&&u.cz)||null,czOf=id=>{const u=czU(id);if(!u)return null;const c=u.cz,hx=u.hx||0,hy=u.hy||0,w=c.k==='b'?1:1.7;placeOne(u);return {id:u.id,ph:c.ph,x:u.x,y:u.y,t:u.t,hx,hy,k:c.k,m:c.m,len:u.P.len,eng:c.eng,v:u.v,rpm:c.rpm,g:c.g,bay:c.b,inLot:!!c.pos,drv:[u.x+hx*.4-hy*w,u.y+hy*.4+hx*w]}},
  /* drv = ข้างประตูคนขับ (รถไทยคนขับนั่งขวา ฝั่งถนน) */czGo=id=>{const u=czU(id);if(u)u.cz.go=1;return !!u},czDo=(id,w)=>{const u=czU(id);if(!u)return 0;try{return czDoU(LS,u,w)}catch(e){TF.err++;MW.er('traffic','สั่งรถของชาวเมือง',e);return 0}},czKeep=id=>{const u=czU(id);if(u)u.cz.kT=LS.simT;return !!u},czLong=()=>LS.V.filter(u=>u.cz&&u.cz.ph===1&&LS.simT-Math.max(u.cz.t0,u.cz.kT||0)>45000);
 MW.reg('traffic',{lcOff,lcBad,czOf,czGo,czDo,czKeep,czLong,cvT,cvEng,czMv,czAt,VT,TK,HR,TF,TX,DT,CAP,BST,DW0,DW1,bsOf,bsTick,pickT,
  V:LS.V,HOMES,LS:()=>LS,
  dens,vMain,hVil,cyc,sigOf,rushNow,near,take,n,nMap,ped,cross,listen,nearRoad,occ,bumpTxt,yieldTo,inCore,coreLanes,obsA,yldWant,goAround,pedsNow,add,out,dry,ALLT,mkHomes,warm:()=>{TF.warmMs=cur?seedZ(LS,srv()):warm(LS,srv());TF.warm++;return TF.warmMs},
  ear:now=>{if(eTr())tick(now)},map:()=>Wd(),rg:()=>Rg(),cid:()=>cid,hasT,inT,dryZ,/* ตัวลองของชุดทดสอบ (รอบ 388): แท็กซี่หลายคันในผืน id เริ่มเวลา t0 O=[{ln,s,v,g}] g={d ทิศที่ต้องออก} หรือ {ln,s จุดจอด} คืนว่าแต่ละคันจบอย่างไร ไม่แตะจราจรจริง */
  rideTry:(id,t0,O,sec)=>{const c0=cur,i0=cid,G=CY().rgZ(id);if(!G)return null;const bak=Object.assign({},TF);cur=G;cid=id;try{const st=mkS();seedZ(st,+t0);st.lc=1;const A=O.map((o,i)=>{for(let k=st.V.length-1;k>=0;k--){const w=st.V[k];if(w.ln===o.ln&&w.s>o.s-25&&w.s-w.P.len<o.s+12)st.V.splice(k,1)}const u=vNew(st,'taxi',o.ln,o.s,o.v||8,'thru',planZ(o.ln,o.s,'rt'+i,true),'rt'+i);u.rider=1;u.cz=Object.assign(svcCz(o.ln,o.s),{ph:2,go:1});u.nv=()=>o.g;u.r9={end:'',t:0};st.V.push(u);return u});index(st);
    for(let i=0,n=Math.round(sec/DT);i<n&&A.some(u=>!u.r9.end);i++){step(st,DT,[]);for(const u of A){if(u.r9.end)continue;u.r9.t=Math.round(i*DT);const L=G.lane[u.ln];if(u.gone){u.r9.end='exit';u.r9.c=L?L.carr:'?';u.r9.s=Math.round(u.s)}else if(u.cz.ph===1){u.r9.end='stop';u.r9.c=u.ln;u.r9.s=Math.round(u.s);u.gone=1}else if(u.cz.ph===3){u.cz.ph=2;u.nk='';u.r9.ms=(u.r9.ms|0)+1}}}
    return A.map(u=>{const r=u.r9,o=O[A.indexOf(u)];if(!r.end){r.end='time';r.c=u.ln;r.s=Math.round(u.s)}r.ok=o.g.d?r.end==='exit'&&r.c===o.g.d:r.end==='stop'&&r.c===o.g.ln&&Math.abs(r.s-o.g.s)<4;return r})}finally{Object.assign(TF,bak);cur=c0;cid=i0}},
  xwTry:(id,t0,sec,pf)=>{const c0=cur,G=CY().rgZ(id);if(!G)return null;cur=G;const bak=Object.assign({},TF);try{const st=mkS();seedZ(st,+t0);st.lc=1;for(let i=0,n=Math.round(sec/DT);i<n;i++){const p=pf(st.simT);step(st,DT,p?[p]:[])}return [TF.emergN-bak.emergN,TF.pedOut-bak.pedOut]}finally{Object.assign(TF,bak);cur=c0}},/* ตัวลองของชุดทดสอบ: คนหนึ่งคนข้ามถนนตามเวลาที่ให้ คืน [รถเบรกฉุกเฉิน รถทับ] (B387-03) */lcTry:(id,ln,s,rider,a9)=>{a9=a9||17;const c0=cur,G=CY().rgZ(id);if(!G||!G.lane[ln])return null;cur=G;const n0=TF.lcN|0;try{const st=mkS();st.simT=srv();const a=vNew(st,'bus',ln,s+a9,0,'thru',planThru(ln),'lcA'),b=vNew(st,'bus',ln,s,6,'thru',planThru(ln),'lcB');a.bsT=st.simT;b.rider=rider?1:0;st.V.push(a,b);index(st);tryLC(st,b,G.lane[ln],[]);return b.ln}finally{TF.lcN=n0;cur=c0}},/* ตัวลองของชุดทดสอบ (B378-15) */planZ,planTo,atStop,toExit,upAt,goesTo,svcPut,clrTo,svcOf,svcCz,navS,RQS,ofL,kerbL,canStop,ofHail:()=>RQS.length,idx:()=>{index(LS);place(LS)},seedZ,tick:now=>{if(!eTr())tick(now)},padPut,padOk,PADC,
  start:()=>{padPut()},
  zchg:()=>{padPut()},/* รอบ 255 (B255-03): ย้ายเขตในโลกปัจจุบัน (เช่น นั่งรถไฟไปอยุธยา) ปุ่มฟังรถต้องซ่อนหรือขึ้นทันที เดิมรอตัวซ่อม */
  enter:()=>{clear(LS);LS.simT=0;LS.live=1;padPut()},
  leave:()=>{clear(LS);LS.simT=0;LS.live=0;padPut()},
  dgh:is=>{try{ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t)||MW.txtBad(t))is.push('โลกปัจจุบัน จราจร: ข้อความเสีย '+String(t).slice(0,40))});
   const at=(y,mo,d,h,mi)=>Date.UTC(y,mo-1,d,h,mi)-25200000;const r=dry(at(2026,12,7,17,30),30);/* ตอนเริ่มเกมอุ่นสั้น 30 วินาที (ผู้เล่นทุกคนโหลด) แบบยาวและเวลารอปากซอยอยู่ในชุดทดสอบ */
   if(r.bad)is.push('โลกปัจจุบัน จราจร: อุ่นถนนแล้วมีค่าเสีย '+r.bad+' คัน');if(r.overlap)is.push('โลกปัจจุบัน จราจร: อุ่นถนนแล้วมีรถซ้อนกัน '+r.overlap+' ครั้ง');
   if(r.ms>150)is.push('โลกปัจจุบัน จราจร: อุ่นถนนทดลองใช้เวลาเกิน 150 มิลลิวินาที');if(!(r.n>0))is.push('โลกปัจจุบัน จราจร: ช่วงเร่งด่วนไม่มีรถ');
   if(!HOMES.length)is.push('โลกปัจจุบัน จราจร: ไม่มีบ้านปลายทาง')}catch(e){is.push('โลกปัจจุบัน จราจร: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'traffic'},o||{}));
 R('tf_run','ตัวจำลองจราจรเดินต่อเนื่องขณะอยู่ในโลกปัจจุบัน',()=>!inT()||document.hidden||(LS.simT>0&&Math.abs(srv()-LS.simT)<3000),()=>{TF.fixN++;const T=srv();if(!zSync(T)){const kz=czSave(LS);TF.warmMs=cur?seedZ(LS,T):warm(LS,T);czBack(LS,kz)}TF.warm++;LS.live=1},{g:4000,e:eTr});
 R('tf_out','นอกโลกปัจจุบันไม่มีรถค้างในตัวจำลอง',()=>inT()||LS.V.length===0,()=>{TF.fixN++;clear(LS)},{g:2000,e:eTr});
 R('tf_nan','รถทุกคันมีตำแหน่ง ความเร็ว และชนิดถูกต้อง (ไม่มีค่าเสีย)',()=>!LS.V.some(vBad),()=>{TF.fixN++;keepIf(LS.V,u=>!vBad(u));index(LS)});
 R('tf_lane','รถทุกคันอยู่บนช่องทางที่มีจริงและอยู่ในช่วงของช่องทาง',()=>!LS.V.some(laneBad),()=>{TF.fixN++;keepIf(LS.V,u=>!laneBad(u));index(LS)});
 R('tf_gap','ไม่มีรถสองคันซ้อนกันในช่องทางเดียวกัน',()=>overlapList().length===0,()=>{TF.fixN++;const b=new Set(overlapList());keepIf(LS.V,u=>!b.has(u));index(LS)},{g:1000});
 /* ตัวซ่อม (ข้อตรวจ V210-1 ข้อ 3): ย้ายหน้ารถไปหลังตัวผู้เล่น 1 เมตร จอดนิ่ง ถ้าย้ายแล้วหลุดต้นช่องทางหรือทับคันหลัง ลบคันที่ทับผู้เล่นออก */
 const pedFix=()=>{const me=LS.peds.find(p=>p.me);if(!me)return;pedClear(LS,[me])};
 R('tf_ped','ไม่มีรถคันไหนทับตัวผู้เล่น (รถต้องหยุดก่อนถึงตัวเสมอ)',()=>pedHit().length===0,()=>{TF.fixN++;pedFix()},{sf:6000});
 R('tf_stuck','ไม่มีรถจอดค้างโดยไม่มีเหตุนานเกิน 150 วินาที',()=>stuck().length===0,()=>{TF.fixN++;const b=new Set(stuck());keepIf(LS.V,u=>!b.has(u));index(LS)},{g:2000});
 /* รอบ 227: รถจอดรอรถของผู้เล่นไม่เกิน 40 วินาที (ปกติขับอ้อมที่ 8 หรือ 20 วินาที) และแกนกลางช่องทางคู่ของถนนเลียบเมืองไม่ทับกัน */
 const carWait=()=>LS.V.filter(u=>u.cwT&&LS.simT-u.cwT>40000);
 R('tf_car','ไม่มีรถจอดรอรถของผู้เล่นนานเกิน 40 วินาที (รถต้องเปลี่ยนช่อง ขับอ้อม หรือกลับรถ ไม่ติดยาว) รอบ 227',()=>carWait().length===0,()=>{TF.fixN++;carWait().forEach(u=>goAround(LS,u,LS.peds||[]));keepIf(LS.V,u=>!u.gone);index(LS)},{g:3000});
 R('tf_core','แกนกลางช่องทางของถนนเลียบเมืองไม่ทับกัน แถวรอยต่อ 293 และ 302 ไม่เป็นของช่องไหน รอบ 227',()=>{try{const q=t=>coreLanes(200,t,CY().RG).join(',');return q(293)===''&&q(302)===''&&q(290)==='mE0'&&q(292)==='mE0'&&q(294)==='mE1'&&q(296)==='mE1'&&q(299)==='mW1'&&q(301)==='mW1'&&q(303)==='mW0'&&q(305)==='mW0'}catch(e){return false}},null,{s:1});
 R('tf_cap','จำนวนรถในตัวจำลองไม่เกิน '+CAP+' คัน',()=>LS.V.length<=CAP,()=>{TF.fixN++;trim(LS)});
 R('tf_zone368','กฎเหล็กข้อ 55: รถในจราจรใช้ถนนของเมืองที่อยู่จริง ทุกเมืองที่มีถนนมีรถวิ่ง',()=>{if(!inT()||EAR.on||document.hidden)return true;return MW.zid===cid&&(cid==='mw1')===!cur&&(!cur||cur===CY().rgZ(cid))},()=>{TF.fixN++;zSync(srv())},{g:2500});
 R('tf_err','ตัวจำลองจราจรไม่ผิดพลาด',()=>TF.err===0,null);
 R('tf_ms','ตัวจำลองจราจรใช้เวลาเฉลี่ยต่อรอบลูปไม่เกิน 4 มิลลิวินาที (งบ 1.5 เผื่อเครื่องช้า) และอุ่นถนนไม่เกิน 150 มิลลิวินาที',()=>TF.avg<=4&&TF.warmMid<=150,null);/* ค่าสูงสุดรายรอบ (TF.msMax) ขึ้นกับการเก็บขยะของเบราว์เซอร์ จึงเก็บเป็นสถิติ ไม่ใช้ฟ้อง */
 R('tf_txt','ข้อความของจราจรไม่มีคำต้องห้ามและค่าเสีย',()=>ALLT().every(t=>typeof t==='string'&&!!t.trim()&&!BAD.test(t)&&!MW.txtBad(t)),null,{s:1});
 R('tf_pad','แผงปุ่มสัมผัสมีปุ่ม ฟังรถ เฉพาะตอนอยู่ในโลกปัจจุบัน (นอกนั้นซ่อน)',padOk,()=>{padPut()},{g:1500});
 /* รอบ 220: ไม่มีรถจอดที่ป้ายรถเมล์นานเกินเวลาจอดสูงสุดบวก 10 วินาที (ตัวซ่อม: ให้ออกตัว) */
 const bsLong=()=>LS.V.filter(u=>u.bsT&&LS.simT-u.bsT>DW0+DW1+10000);
 R('tf_lc378','เปลี่ยนช่องทางแล้วตัวรถไม่กระโดด ทั้งถนนแนวตะวันออกตะวันตกและแนวเหนือใต้',()=>lcBad()==='',null,{g:2000});
 R('tf_bstop','ไม่มีรถจอดที่ป้ายรถเมล์นานเกิน '+Math.round((DW0+DW1+10000)/1000)+' วินาที และป้ายรถเมล์ทุกป้ายของเมืองที่อยู่ อยู่บนช่องทางจริง',()=>bsLong().length===0&&(cur?Object.keys(cur.bs||{}):BST.map(b=>b.ln)).every(k=>{const q=bsOf(k);return !!q&&!!laneOf(k)&&q.s>0&&q.s<laneOf(k).len}),()=>{TF.fixN++;bsLong().forEach(u=>{Object.keys(u.bs||{}).forEach(k=>{if(u.bs[k]===1)u.bs[k]=2});u.bsT=0;u.bdo=0})},{g:3000});
 R('tf_cz','รถของชาวเมืองไม่จอดหน้าร้านค้างโดยไม่มีคนขับ',()=>czLong().length===0,()=>{TF.fixN++;czLong().forEach(u=>{if(!u.cz.eng)czDoU(LS,u,'start');u.cz.go=1;u.cz.kT=LS.simT-26000})},{g:3000});
 /* รอบ 378 กฎเหล็กข้อ 59 */
 const cvBad=()=>LS.V.filter(u=>{const c=u.cz;if(!c)return false;const T=cvT(c);return !T||!Number.isFinite(c.rpm)||c.rpm<0||c.rpm>(c.k==='b'?T.mx:T.rd)*1.1||c.pos&&!c.pos.every(Number.isFinite)||c.ph===2&&!c.eng||c.ph===1&&u.v>.3});
 R('tf_cv59','กฎเหล็กข้อ 59: รถของชาวเมืองมีเครื่องยนต์ เกียร์ และรอบเครื่องจากตารางรถของผู้เล่น จอดแล้วไม่ไหล ออกตัวต้องติดเครื่อง',()=>cvBad().length===0,()=>{TF.fixN++;cvBad().forEach(u=>{const T=cvT(u.cz);if(!T||u.cz.pos&&!u.cz.pos.every(Number.isFinite)){u.gone=1;return}if(!Number.isFinite(u.cz.rpm)||u.cz.rpm>1)u.cz.rpm=T.id;if(u.cz.ph===2)u.cz.eng=1;if(u.cz.ph===1)u.v=0});keepIf(LS.V,u=>!u.gone);index(LS)},{g:1500});
  R('tf_nw','ตารางชนิดรถมีน้ำหนักเกิดเป็นตัวเลขไม่ติดลบ ตัวคูณกลางดึกอยู่ในช่วง 0 ถึง 1 และถนนเลียบเมืองมีชนิดรถให้เกิดทั้งกลางวันและกลางดึก',()=>TK.every(k=>{const P=VT[k];return Number.isFinite(P.w.main)&&P.w.main>=0&&Number.isFinite(P.w.vil)&&P.w.vil>=0&&(P.nw===undefined||(Number.isFinite(P.nw)&&P.nw>=0&&P.nw<=1))})&&TK.reduce((a,k)=>a+VT[k].w.main*(VT[k].nw>=0?VT[k].nw:1),0)>0,null,{s:1});
 R('tf_home','มีบ้านปลายทางของรถในหมู่บ้าน',()=>{if(!HOMES.length)mkHomes();return HOMES.length>0&&HOMES.every(h=>Number.isFinite(h.s)&&Number.isFinite(h.so)&&h.s>0&&h.so>0)},null,{s:1});
})()}catch(e){console.error('R210 traffic',e);try{bugLog('รอบ 210','จราจรโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('traffic','ตั้งไฟล์',e)}catch(x){}}
