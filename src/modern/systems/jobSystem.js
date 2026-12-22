/* ===== รอบ 209 ไฟล์ src/modern/systems/jobSystem.js งานในเมือง 3 อาชีพแรกของโลกปัจจุบัน (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.32)
   ผู้บงการสั่ง 5 และ 6 ธ.ค. 2569: "ต้องมีหลายอาชีพหลายแบบ และต้องสมเหตุสมผล" "ให้มีอะไรทำในเมืองได้แล้ว" ทำงานได้เงินบาทจริงของร่างนี้ ไว้ซื้อของกิน
   ค่าจ้างมาจากข้อมูลจริงของประเทศไทย (ที่มาอยู่ใน WAGE และเอกสารโปรเจกต์ rules/modern-world-add-r209.md):
     ส่งของ (เดินส่งในหมู่บ้าน): ค่าส่งงานละ 15 บาท (ค่ารอบขั้นต่ำของแอปส่งอาหารหลังปรับปี 2567) บวกค่าระยะทางกิโลเมตรละ 5 บาท (สูตรราคากลางที่หน่วยงานรัฐเสนอปี 2569) ปัดเศษขึ้นเป็นบาท และทิปตามน้ำใจลูกค้า
     แคชเชียร์ร้านสะดวกซื้อ: รอบ 209 ถึง 217 จ่ายชั่วโมงละ 54 บาท (วันละ 430 บาท ตามประกาศรับพนักงานรายวันของเครือร้านสะดวกซื้อ มิถุนายน 2569) รอบ 218 ผู้บงการสั่งเปลี่ยนเป็นได้เงินตามจำนวนลูกค้าที่คิดเงินให้ คนละ 10 บาท
     เก็บขยะในสวนสาธารณะ: ค่าแรงขั้นต่ำกรุงเทพมหานคร วันละ 400 บาท (ประกาศคณะกรรมการค่าจ้าง มีผล 1 กรกฎาคม 2568) = ชั่วโมงละ 50 บาท จ่ายตามนาทีที่ทำงานจริง
   ทำได้ทีละงาน งานค้างอยู่ในหน่วยความจำของเครื่อง ไม่ลงเซฟ (ปิดเกมกลางงาน = เลิกงานนั้น ไม่เสียเงิน ไม่เสียของ) เงินที่ได้เข้าเงินสดของร่างทันทีและบันทึกทันที
   ทำงานไม่ได้ตอนหิว กระหาย หรือง่วงถึงขั้นลำบาก (ระบบชีวิตประจำวัน) ปุ่ม G ในโลกปัจจุบัน = งานในเมือง (เดิมเป็นปุ่มเควสต์ของโลกผู้ฝึกตน)
   จุดในโลกที่เกิดระหว่างงาน: จุดส่งของหน้าบ้านลูกค้า (อยู่ในเมนู M เดินอัตโนมัติไปได้) และขยะในสวน (ไม่อยู่ในเมนู M ต้องฟังเสียงแล้วเดินหา เกมบอกเมื่ออยู่ในระยะ 4 ก้าว) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life,SH=()=>MW.sys.shop,HS=()=>MW.sys.house;
 const DBASE=15,DKM=5,DTIP=[[.35,10],[.45,20]],DMIN=60,DSLACK=90000,DPERM=600,DLATE=300000;/* ทิป: โอกาส 35% ได้ 10 บาท อีก 10% ได้ 20 บาท (ส่งทันเวลาเท่านั้น) / เวลาส่ง = 1 นาทีครึ่ง บวก 0.6 วินาทีต่อเมตร (เดินอัตโนมัติได้ราว 5 เมตรครึ่งต่อวินาที เผื่อเวลาไว้ราว 3 เท่า) / เลยกำหนด 5 นาทีลูกค้ายกเลิก */
 const CPAY=10,PWAGE=50,PDAY=400,CMISS=3,CWAIT=45000,LMAX=4,LIDLE=300000;
 /* รอบ 218 (ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "แคชเชียร์เซเว่นได้เงินตามจำนวนลูกค้า" พูดทั้ง 20 และ 10 บาทต่อคน ใช้ 10 บาทตามที่จดไว้ในกฎรอบ 217): งานแคชเชียร์เลิกจ่ายรายชั่วโมง (เดิมชั่วโมงละ 54 บาท จ่ายงวดละ 10 นาที)
    ได้ค่าบริการทันทีที่คิดเงินให้ลูกค้าครบหนึ่งคน คนละ CPAY บาท บันทึกทันที / ทำงานได้ทีละงานรวมกับอาชีพใหม่ของระบบอาชีพ (careerSystem.js): มีงานของระบบไหนค้างอยู่ อีกระบบรับงานใหม่ไม่ได้ */
 const crS=()=>MW.sys.career,cfOn=()=>{try{const F=MW.sys.cafe;return !!(F&&F.on&&F.on())}catch(e){return false}},crOn=()=>{try{const C=crS();return !!(C&&C.on&&C.on())||cfOn()}catch(e){return false}};/* รอบ 221: กะบาริสต้าร้านกาแฟรื่นรมย์ (cafeSystem.js) นับเป็นงานค้างเหมือนอาชีพ */
 /* ค่าจ้างรายชั่วโมงจ่ายเป็นงวดระหว่างทำงาน (กันค่าจ้างหายถ้าเกมปิดหรือเน็ตหลุดกลางกะ): เก็บขยะทุก 6 นาที 5 บาท (ตรงกับชั่วโมงละ 50 บาทพอดี) เศษนาทีที่เหลือจ่ายตอนเลิกงาน (รอบ 218: แคชเชียร์เปลี่ยนเป็นได้เงินต่อลูกค้า) */
 const PCH=[6,5];
 const WAGE='ค่าแรงขั้นต่ำกรุงเทพมหานคร วันละ 400 บาท ตามประกาศคณะกรรมการค่าจ้าง มีผล 1 กรกฎาคม 2568 คิดเป็นชั่วโมงละ 50 บาท งานเก็บขยะในสวนจ่ายตามอัตรานี้ งานแคชเชียร์ร้านสะดวกซื้อได้ค่าบริการตามจำนวนลูกค้าที่คิดเงินให้ คนละ 10 บาท งานส่งของได้ค่าส่งงานละ 15 บาท เท่าค่ารอบขั้นต่ำของแอปส่งอาหาร บวกค่าระยะทางกิโลเมตรละ 5 บาท ตามสูตรราคากลางที่หน่วยงานรัฐเสนอปี 2569 และทิปตามน้ำใจลูกค้า';
 const J={k:'',del:null,cash:null,park:null,nextOrd:0,n:0,err:0,paid:0,lit:[],litId:0,litT:0,bcT:0,canc:0};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const billFx=(i,dl)=>{try{const A9=AUS();return !!(A9&&A9.fxi&&A9.fxi('mwbill',i,dl))}catch(e){return false}};/* รอบ 220: ลูกค้ายื่นแบงก์ให้แคชเชียร์ */
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const active=()=>!!J.k||crOn();
 const canWork=()=>{const L9=LF();if(!L9)return '';const b=L9.busy();if(b)return b+' ลุกหรือทำให้เสร็จก่อนค่อยรับงาน';return L9.canDo()};
 const payOut=(amt,key,n)=>{try{const ST=STM();amt=Math.max(0,Math.floor(+amt||0));if(!ST||!ST.has())return false;const ok=ST.tx(d=>{d.cash=Math.min(1e12,d.cash+amt);d.earn=Math.min(1e12,d.earn+amt);if(key)d[key]=Math.min(1e9,d[key]+(n||0))},true);if(ok)J.paid+=amt;else MW.er('job','จ่ายค่าจ้างไม่สำเร็จ '+amt);return ok}catch(e){J.err++;MW.er('job','จ่ายค่าจ้าง',e);return false}};
 const cashNow=()=>{const E=EC();return E&&E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดตอนนี้'):''};
 const dirTxt=(x,y)=>{const W0=Wd(),dx=x-S.x,dy=y-S.y,d=Math.round(Math.hypot(dx,dy));return d<=1?'อยู่ตรงนี้แล้ว':'อยู่ทาง'+W0.dirTo(dx,dy)+' ห่างประมาณ '+d+' ก้าว'};
 const tod=()=>{try{const p=MW.sys.time.parts(),h=p.h;return (h>=11&&h<13)||(h>=17&&h<20)?'peak':(h>=6&&h<22)?'day':'night'}catch(e){return 'day'}};
 const wRm=w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1);try{if(goal===w){goal=null;walk=false}}catch(e){}};
 /* ---------- 1) งานส่งของ ---------- */
 const delPay=m=>DBASE+Math.ceil(DKM*m/1000);
 const delPick=()=>{const W0=Wd(),H=HS();if(!W0||!H||!H.H.list.length)return null;const dx0=350,dy0=313,L=H.H.list;
  for(let i=0;i<60;i++){const h=L[Math.floor(Math.random()*L.length)],dy=h.side==='เหนือ'?1:-1,gx=h.gate[0],gy=h.gate[1]+dy;if(!W0.WK[W0.tileL(gx,gy)])continue;
   const m=Math.abs(gx-dx0)+Math.abs(gy-dy0);if(m<DMIN)continue;const x=W0.X0+gx,y=W0.Y0+gy;if(W.some(w=>w.npc&&w.z===W0.ZID&&Math.hypot(w.x-x,w.y-y)<6))continue;/* ห่างจุดที่กด Enter ได้จุดอื่นอย่างน้อย 6 ก้าว ไม่มีที่ยืนที่ Enter โดนสองจุด (ระยะ Enter 2.5 ก้าว) */return{h,x,y,m}}
  return null};
 const ORD=[['น้ำดื่ม 2 ขวด และข้าวกล่อง 1 กล่อง'],['นมจืด 3 กล่อง และขนมปัง 2 ชิ้น'],['ข้าวผัดหมู 2 กล่อง และชาเขียว 2 ขวด'],['บะหมี่ถ้วย 4 ถ้วย และน้ำดื่ม 1 ขวด'],['กาแฟกระป๋อง 2 กระป๋อง และมันฝรั่งทอดกรอบ 1 ซอง'],['น้ำส้ม 2 ขวด และผลไม้ตัดแต่ง 2 ถ้วย']];
 /* รอบ 219 (ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "ใช้โทรศัพท์เรียกรถและรับงาน"): งานส่งของรับผ่านแอปไรเดอร์ในโทรศัพท์ (ระบบโทรศัพท์ phoneSystem.js) เหมือนไรเดอร์จริง
    เปิดรับงานในแอป ออเดอร์เด้งเข้ามา กดรับ แล้วมารับถุงที่ป้ายในร้าน เวลาส่งเริ่มนับตอนได้ถุง ป้ายในร้านไม่แจกงานเองแล้ว (บอกวิธีรับงานผ่านแอป)
    delOrder สร้างออเดอร์ (บ้านปลายทาง ค่าส่ง ของในถุง) ordOk ตรวจว่าออเดอร์ยังส่งได้ delStart(ออเดอร์) = รับถุงที่ป้ายในร้าน */
 const APPT='งานส่งของรับผ่านแอปไรเดอร์ในโทรศัพท์ กด C เปิดโทรศัพท์ เลือก แอปไรเดอร์ส่งอาหาร แล้วเปิดรับงาน เมื่อกดรับออเดอร์แล้วจึงมารับถุงที่ป้ายนี้';
 const delOrder=()=>{try{const p=delPick(),H=HS();if(!p||!H)return null;return{p,pay:delPay(p.m),items:ORD[Math.floor(Math.random()*ORD.length)][0],lab:H.label(p.h.k),soi:p.h.soi,side:p.h.side,m:p.m}}catch(e){J.err++;MW.er('job','สร้างออเดอร์',e);return null}};
 const ordOk=o=>{try{const W0=Wd();return !!(W0&&o&&o.p&&o.p.h&&Number.isFinite(o.p.x)&&Number.isFinite(o.p.y)&&Number.isInteger(o.p.m)&&o.p.m>=DMIN&&Number.isInteger(o.pay)&&o.pay===delPay(o.p.m)&&typeof o.items==='string'&&!!o.items&&W0.WK[W0.tileAt(o.p.x,o.p.y)]&&!W.some(w=>w&&w.npc&&w.z===W0.ZID&&Math.hypot(w.x-o.p.x,w.y-o.p.y)<6))}catch(e){return false}};
 const delStart=o=>{try{if(J.k||crOn()){MW.tell('คุณมีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อนจึงรับงานใหม่ได้');return false}const S9=SH();if(!S9||!S9.inStore()){MW.tell('รับถุงของออเดอร์ได้ที่ป้ายรับสมัครงานในร้านสะดวกซื้อ');return false}
   if(!o){MW.tell(APPT);return false}
   const why=canWork();if(why){MW.tell(why);return false}const now=Date.now();
   if(!ordOk(o)){MW.tell('ออเดอร์นี้ส่งไม่ได้แล้ว ร้านยกเลิกให้ เปิดแอปไรเดอร์รอออเดอร์ใหม่');return false}const p=o.p,H=HS(),pay=o.pay,due=now+DSLACK+p.m*DPERM,items=o.items;
   const w={z:Wd().ZID,n:'จุดส่งของ หน้า'+H.label(p.h.k)+' (กด Enter ส่งของ)',x:p.x,y:p.y,npc:'mwdel',mw:1,fk:1,fid:'mwdel',obj:1};W.push(w);
   J.k='del';J.del={w,no:p.h.no,lab:H.label(p.h.k),soi:p.h.soi,side:p.h.side,m:p.m,pay,t0:now,due,items};J.n++;fx('mwbag');act('mwpick');
   MW.tell('พนักงานยื่นถุงให้ ในถุงมี'+items+' ส่งที่'+J.del.lab+' ซอยรื่นรมย์ '+p.h.soi+' ฝั่ง'+p.h.side+' ระยะประมาณ '+p.m+' เมตร ค่าส่ง '+pay+' บาท ต้องถึงภายใน '+Math.ceil((due-now)/60000)+' นาที กด G เลือก เดินอัตโนมัติไปจุดส่งของ หรือออกจากร้านแล้วกด M เลือก จุดส่งของ ถึงหน้าบ้านแล้วกด Enter');return true}catch(e){J.err++;MW.er('job','รับงานส่งของ',e);return false}};
 const delClear=()=>{const d=J.del;if(d&&d.w)wRm(d.w);W.filter(w=>w&&w.npc==='mwdel').forEach(wRm);J.del=null;if(J.k==='del')J.k=''};
 const delGap=()=>{const t=tod();return t==='peak'?rnd(20000,40000):t==='day'?rnd(45000,90000):rnd(120000,240000)};/* ช่วงรอออเดอร์ถัดไป: เที่ยงและเย็นออเดอร์ถี่ กลางวันปานกลาง กลางคืนห่าง (ไรเดอร์จริงต้องรอออเดอร์) */
 const delDone=()=>{try{const d=J.del;if(!d||J.k!=='del'){MW.tell('ตอนนี้ไม่มีของที่ต้องส่งที่นี่');return false}if(Math.hypot(S.x-d.w.x,S.y-d.w.y)>2.6){MW.tell('ยังไม่ถึงหน้าบ้านลูกค้า '+dirTxt(d.w.x,d.w.y));return false}
   const now=Date.now(),late=now>d.due;let tip=0;if(!late){const r=Math.random();for(const a of DTIP){if(r<a[0]){tip=a[1];break}}}const tot=d.pay+tip;
   fx('mwknock');act('mwknock');try{const A9=AUS();if(A9)A9.play('r_mwscro_'+(1+Math.floor(Math.random()*2)),{g:.5,bus:'sfx',att:.01,rel:.1,at:1.3})}catch(e){}fx('mwbag',2);fx('mwrcpt',2.7);
   const lab=d.lab;delClear();J.nextOrd=now+delGap();const ok=payOut(tot,'jd',1);try{const L9=LF();if(L9)L9.add({hun:-5,thi:-10,ene:-8})}catch(e){}
   MW.tell('คุณเคาะประตูรั้ว ลูกค้า'+lab+' เปิดประตูออกมารับของ '+(late?'ลูกค้าบ่นว่ามาช้ากว่ากำหนด ':'')+(ok?'ได้ค่าส่ง '+d.pay+' บาท'+(tip?' ลูกค้าให้ทิป '+tip+' บาท รวม '+tot+' บาท':'')+' '+cashNow():'แต่บันทึกค่าส่งไม่สำเร็จ ลองรับงานใหม่อีกครั้ง')+' กลับไปรับงานต่อได้ที่ป้ายรับสมัครงานในร้านสะดวกซื้อ');return ok}catch(e){J.err++;MW.er('job','ส่งของ',e);return false}};
 const delCancel=why=>{if(J.k!=='del')return;delClear();J.canc++;J.nextOrd=Date.now()+delGap();if(why)MW.tell(why)};
 /* ---------- 2) งานแคชเชียร์ ---------- */
 const atStaff=()=>{try{const W0=Wd();return !!W0&&MW.in1&&W0.inR(S.x-W0.X0,S.y-W0.Y0,W0.STO.staff)}catch(e){return false}};
 const cGap=()=>{const t=tod();return t==='peak'?rnd(6000,14000):t==='day'?rnd(10000,24000):rnd(25000,50000)};
 const cashStart=()=>{try{if(J.k==='cash')return cashScan();if(J.k||crOn()){MW.tell('คุณมีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อน');return false}if(!atStaff()){MW.tell('ต้องยืนหลังเคาน์เตอร์ก่อนจึงเริ่มกะได้');return false}
   const why=canWork();if(why){MW.tell(why);return false}const now=Date.now();J.k='cash';J.cash={t0:now,served:0,miss:0,cust:null,next:now+rnd(3000,7000),pm:0,got:0,pt:0};J.n++;
   MW.tell('คุณเริ่มกะแคชเชียร์ ได้เงินตามจำนวนลูกค้าที่คิดเงินให้ คนละ '+CPAY+' บาท เมื่อลูกค้าวางของบนเคาน์เตอร์ กด Enter สแกนทีละชิ้นจนครบ ปล่อยลูกค้ารอนานจะเดินออก เดินออกจากหลังเคาน์เตอร์ หรือกด G เพื่อเลิกกะ');return true}catch(e){J.err++;MW.er('job','เริ่มกะแคชเชียร์',e);return false}};
 const cashScan=()=>{const c=J.cash;if(!c)return false;const u=c.cust;if(!u){MW.tell('ยังไม่มีลูกค้าที่เคาน์เตอร์ รอสักครู่ กด G เพื่อดูงานหรือเลิกกะ');return false}
  fx('mwbeep');u.left--;if(u.left>0){MW.tell('สแกนแล้ว เหลืออีก '+u.left+' ชิ้น',1);return true}
  billFx(1,.05);fx('mwcoin',.6);/* รอบ 220: รับแบงก์จากลูกค้า แล้วทอนเหรียญ */fx('mwrcpt',.95);fx('mwbag',1.6);act('mwpay');c.cust=null;c.served++;c.next=Date.now()+cGap();const ok=payOut(CPAY,'jc',1);if(ok)c.got+=CPAY;try{const L9=LF();if(L9)L9.add({thi:-3,ene:-3})}catch(e){}
  MW.tell('สแกนครบ รับเงิน ทอนเงิน ใส่ถุงให้ลูกค้า ลูกค้ากล่าวขอบคุณแล้วเดินออกไป '+(ok?'ได้ค่าบริการ '+CPAY+' บาท ':'แต่บันทึกค่าบริการไม่สำเร็จ ')+'กะนี้คิดเงินให้ลูกค้าแล้ว '+c.served+' คน ได้เงินรวม '+c.got+' บาท');return true};
 const cashEnd=why=>{const c=J.cash;if(J.k!=='cash'||!c)return;J.k='';J.cash=null;const min=Math.floor((Date.now()-c.t0)/60000);
  MW.tell((why?why+' ':'')+'เลิกกะแคชเชียร์ ทำงาน '+min+' นาที คิดเงินให้ลูกค้า '+c.served+' คน '+(c.got>0?'กะนี้ได้เงินรวม '+c.got+' บาท '+cashNow():'กะนี้ยังไม่ได้คิดเงินให้ลูกค้าคนไหน งานนี้ได้เงินตามจำนวนลูกค้า คนละ '+CPAY+' บาท'))};
 /* จ่ายค่าจ้างเป็นงวด: s = สถานะกะ (t0 เวลาเริ่ม pm นาทีที่จ่ายแล้ว got เงินที่ได้แล้ว pt เวลาที่ลองจ่ายล่าสุด) CH = [นาทีต่องวด บาทต่องวด] upto = เวลาสิ้นสุดที่นับได้ */
 const chunkPay=(s,CH,upto,now)=>{const min=Math.floor((upto-s.t0)/60000);if(min-s.pm<CH[0]||now-s.pt<5000)return 0;s.pt=now;if(!payOut(CH[1]))return 0;s.pm+=CH[0];s.got+=CH[1];MW.tell('ทำงานครบอีก '+CH[0]+' นาที ได้ค่าจ้าง '+CH[1]+' บาท '+cashNow());return CH[1]};
 const cashTick=now=>{const c=J.cash;if(!c)return;if(!atStaff())return cashEnd('คุณเดินออกจากหลังเคาน์เตอร์');const u=c.cust;
  if(!u){if(now>=c.next){const n=1+Math.floor(Math.random()*4);c.cust={n,left:n,t:now,due:now+CWAIT};try{const A9=AUS(),W0=Wd();if(A9){A9.fxAt('mwsdoor',W0.X0+350,W0.Y0+314,40,.55);for(let i=0;i<n;i++)A9.fx('mwput',1.4+i*.35,.6)}}catch(e){}
    MW.tell('ลูกค้าเดินเข้าร้าน วางของ '+n+' ชิ้นบนเคาน์เตอร์ กด Enter สแกนทีละชิ้น')}return}
  if(now>u.due){c.cust=null;c.miss++;c.next=now+cGap();if(c.miss>=CMISS)return cashEnd('ลูกค้ารอนานจนเดินออกไป '+CMISS+' คนแล้ว ผู้จัดการร้านให้คุณพักกะ');MW.tell('ลูกค้ารอนานเกินไป วางของทิ้งไว้แล้วเดินออกจากร้าน')}};
 /* ---------- 3) งานเก็บขยะในสวน ---------- */
 const inPark=(x,y)=>{try{const W0=Wd(),l=(x==null?S.x:x)-W0.X0,t=(y==null?S.y:y)-W0.Y0;return MW.in1&&l>=2&&l<=287&&t>=310&&t<=598}catch(e){return false}};
 const litSpawn=()=>{const W0=Wd();if(!W0)return null;const P=W0.PARK.in;
  for(let i=0;i<80;i++){const l=P[0]+Math.floor(Math.random()*(P[2]-P[0]+1)),t=P[1]+Math.floor(Math.random()*(P[3]-P[1]+1)),k=W0.tileL(l,t);if(k!==W0.T.PATH&&k!==W0.T.GRASS)continue;const x=W0.X0+l,y=W0.Y0+t,d=Math.hypot(x-S.x,y-S.y);
   if(d<10||d>90)continue;if(J.lit.some(w=>Math.hypot(w.x-x,w.y-y)<8))continue;if(W.some(w=>w.npc&&w.z===W0.ZID&&Math.hypot(w.x-x,w.y-y)<6))continue;
   const id=++J.litId,w={z:W0.ZID,n:'ขยะชิ้นที่ '+id+' (กด Enter เก็บ)',x,y,npc:'mwlit',mw:1,fk:1,fid:'mwlit'+id,obj:1,lm:'มีขยะตกอยู่ใกล้ๆ ไม่เกิน 4 ก้าว เดินเข้าไปชิดแล้วกด Enter เก็บ'};W.push(w);J.lit.push(w);return w}
  return null};
 const litClear=()=>{J.lit.forEach(wRm);J.lit=[];W.filter(w=>w&&w.npc==='mwlit').forEach(wRm)};
 const litNear=()=>{let b=null,bd=1e9;J.lit.forEach(w=>{const d=Math.hypot(w.x-S.x,w.y-S.y);if(d<bd){bd=d;b=w}});return b};
 const litTxt=()=>{const w=litNear();return w?'ขยะชิ้นที่ใกล้ที่สุด'+dirTxt(w.x,w.y):'ยังไม่มีขยะให้เก็บ รอสักครู่'};
 const parkStart=()=>{try{if(J.k==='park'){MW.tell('คุณกำลังทำงานเก็บขยะอยู่แล้ว '+litTxt()+' กด G ดูงานหรือเลิกงาน');return false}if(J.k||crOn()){MW.tell('คุณมีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อน');return false}
   const why=canWork();if(why){MW.tell(why);return false}const now=Date.now();J.k='park';J.park={t0:now,picked:0,last:now,pm:0,got:0,pt:0};J.n++;J.litT=0;for(let i=0;i<LMAX;i++)litSpawn();
   MW.tell('คุณรับงานเก็บขยะในสวนสาธารณะรื่นรมย์ ได้ถุงขยะมา 1 ใบ ค่าจ้างชั่วโมงละ '+PWAGE+' บาท คิดตามนาทีที่ทำงานจริง ฟังเสียงกระดาษและถุงขยับตามลม เดินเข้าไปหา เกมบอกเมื่ออยู่ใกล้ไม่เกิน 4 ก้าว ชิดแล้วกด Enter เก็บ กด G ฟังทิศของขยะชิ้นที่ใกล้ที่สุด หรือเลิกงาน '+litTxt());return true}catch(e){J.err++;MW.er('job','รับงานเก็บขยะ',e);return false}};
 const parkPick=w=>{try{const p=J.park;if(J.k!=='park'||!p||!w||J.lit.indexOf(w)<0){if(w)wRm(w);MW.tell('ตรงนี้ไม่มีขยะให้เก็บแล้ว');return false}
   fx('mwrustle');act('mwlitp');wRm(w);J.lit.splice(J.lit.indexOf(w),1);p.picked++;p.last=Date.now();try{const ST=STM();ST.set('jl',Math.min(1e9,(ST.get('jl')||0)+1));const L9=LF();if(L9)L9.add({thi:-4,ene:-3})}catch(e){}
   J.litT=Date.now()+1500;MW.tell('เก็บขยะใส่ถุงแล้ว กะนี้เก็บได้ '+p.picked+' ชิ้น '+litTxt());return true}catch(e){J.err++;MW.er('job','เก็บขยะ',e);return false}};
 const parkUpto=p=>p.picked>0?Math.min(Date.now(),p.last+60000):p.t0;/* นับเวลาถึง 1 นาทีหลังเก็บขยะชิ้นล่าสุด (ยืนเฉยๆ ไม่ได้ค่าจ้าง) */
 const parkEnd=why=>{const p=J.park;if(J.k!=='park'||!p)return;J.k='';J.park=null;litClear();const min=Math.max(0,Math.floor((parkUpto(p)-p.t0)/60000)),pay=Math.floor(Math.max(0,min-p.pm)*PWAGE/60);let ok=true;if(pay>0)ok=payOut(pay);const tot=p.got+(ok?pay:0);
  MW.tell((why?why+' ':'')+'เลิกงานเก็บขยะ เก็บได้ '+p.picked+' ชิ้น ทำงาน '+min+' นาที '+(tot>0?'งานนี้ได้ค่าจ้างรวม '+tot+' บาท '+cashNow():'ยังไม่ครบนาทีที่ได้ค่าจ้าง ชั่วโมงละ '+PWAGE+' บาท')+(ok?'':' ค่าจ้างงวดสุดท้ายบันทึกไม่สำเร็จ'))};
 const parkTick=now=>{const p=J.park;if(!p)return;if(!inPark())return parkEnd('คุณเดินออกจากสวน');if(now-p.last>LIDLE)return parkEnd('คุณไม่ได้เก็บขยะนานเกิน 5 นาที หัวหน้างานให้เลิกงาน');chunkPay(p,PCH,parkUpto(p),now);
  if(J.lit.length<LMAX&&now>=J.litT){litSpawn();J.litT=now+2500}
  if(now>=J.bcT){J.bcT=now+rnd(3000,4500);const w=litNear();if(w&&Math.hypot(w.x-S.x,w.y-S.y)<=45){try{const A9=AUS();if(A9)A9.fxAt('mwlitter',w.x,w.y,45,.75)}catch(e){}}}};
 /* ---------- ปุ่ม G และจุดที่กด Enter ได้ ---------- */
 const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+' นาที '+(s%60)+' วินาที'};
 const crN=()=>{try{const C=crS();return C&&C.JOBS?C.JOBS.length:0}catch(e){return 0}};
 const idleItems=()=>['ตอนนี้คุณไม่ได้ทำงาน งานในย่านรื่นรมย์มี '+(3+crN())+' อย่าง ได้เงินบาทเข้ากระเป๋าสตางค์ของร่างนี้',
  'งานส่งของ รับงานผ่านแอปไรเดอร์ในโทรศัพท์ กด C เปิดโทรศัพท์ เปิดรับงานแล้วรอออเดอร์ กดรับแล้วไปรับถุงที่ป้ายในร้านสะดวกซื้อ เอาไปส่งหน้าบ้านลูกค้าในหมู่บ้าน ค่าส่งงานละ '+DBASE+' บาท บวกค่าระยะทาง และทิปจากลูกค้า',
  'งานแคชเชียร์ เดินไปหลังเคาน์เตอร์ในร้านสะดวกซื้อแล้วกด Enter เริ่มกะ สแกนสินค้าให้ลูกค้า ได้เงินตามจำนวนลูกค้า คนละ '+CPAY+' บาท',
  'งานเก็บขยะในสวนสาธารณะ รับงานที่ป้ายหน้าทางเข้าสวน ฟังเสียงแล้วเดินไปเก็บ ค่าจ้างชั่วโมงละ '+PWAGE+' บาท',
  WAGE];
 const jobMenu=()=>{try{{const D9=MW.sys.dist;if(D9&&D9.fkOn&&D9.fkOn())return D9.fkM()}/* รอบ 249: ทำกะขับรถยกในโกดังสินค้าอยู่ เมนูงานเป็นของโกดัง */if(cfOn())return MW.sys.cafe.jobMenu();/* รอบ 221: ทำกะบาริสต้าอยู่ เมนูงานเป็นของร้านกาแฟ */if(crOn())return crS().menu();/* รอบ 218: กำลังทำอาชีพของระบบอาชีพ เมนูงานเป็นของระบบนั้น */const now=Date.now();let it;
   if(J.k==='del'&&J.del){const d=J.del;it=[{t:'งานส่งของ ไปส่งที่'+d.lab+' ซอยรื่นรมย์ '+d.soi+' ฝั่ง'+d.side+' จุดส่งของ'+dirTxt(d.w.x,d.w.y)+(now>d.due?' เลยเวลาที่กำหนดแล้ว':' เหลือเวลา '+mmss(d.due-now))+' ค่าส่ง '+d.pay+' บาท',a:'st'},{t:'เดินอัตโนมัติไปจุดส่งของ',a:'go',cx:'mwdel'},{t:'ยกเลิกงานส่งของ เอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง',a:'cancel'}]}
   else if(J.k==='cash'&&J.cash){const c=J.cash;it=[{t:'กะแคชเชียร์ ทำงานมาแล้ว '+Math.floor((now-c.t0)/60000)+' นาที คิดเงินให้ลูกค้า '+c.served+' คน '+(c.cust?'มีลูกค้ารออยู่ เหลือ '+c.cust.left+' ชิ้น กด Enter ที่หลังเคาน์เตอร์เพื่อสแกน':'ยังไม่มีลูกค้า'),a:'st'},{t:'เลิกกะ รับค่าจ้าง',a:'end'}]}
   else if(J.k==='park'&&J.park){const p=J.park;it=[{t:'งานเก็บขยะในสวน เก็บได้ '+p.picked+' ชิ้น ทำงานมาแล้ว '+Math.floor((now-p.t0)/60000)+' นาที '+litTxt(),a:'st'},{t:'เลิกงาน รับค่าจ้าง',a:'end'}]}
   else{it=idleItems().map(t=>({t,a:'st'}));if(crN())it.splice(1,0,{t:'ดูอาชีพอื่นในย่านรื่นรมย์อีก '+crN()+' อาชีพ เลือกแล้วเกมพาเดินไปจุดรับสมัคร',a:'cr'});try{const BK=MW.sys.bike;if(BK&&BK.B&&BK.B.has)it.unshift({t:'เลิกงานไรเดอร์ คืนรถมอเตอร์ไซค์ให้บริษัท',a:'bkret',cx:'mwbk11'})}catch(e){}}/* รอบ 214: เลิกงานไรเดอร์ได้จากเมนูงาน (เดิมคืนรถได้เฉพาะเมนูรถ) */
   menu('งานในเมือง',it,{mw:'job',ent:x=>{if(!x)return;if(x.a==='st'){if(J.k==='park')return MW.tell(litTxt(),1);if(J.k==='del'&&J.del)return MW.tell('จุดส่งของ'+dirTxt(J.del.w.x,J.del.w.y)+(Date.now()>J.del.due?' เลยเวลาที่กำหนดแล้ว':' เหลือเวลา '+mmss(J.del.due-Date.now())),1);return MW.tell(x.t,1)}
    if(x.a==='cr'){const C=crS();if(C&&C.listMenu)return C.listMenu();return MW.tell(x.t,1)}
    mode='play';mn=null;if(x.a==='go'&&J.del){goal=J.del.w;walk=true;MW.tell('ล็อกเป้าหมาย '+J.del.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด')}
    else if(x.a==='cancel')delCancel('คุณยกเลิกงานส่งของ เอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง');else if(x.a==='bkret'){const BK=MW.sys.bike;if(BK&&BK.B&&BK.B.has){BK.B.quit=1;BK.ret('เลิกงานไรเดอร์ คืนรถมอเตอร์ไซค์ให้บริษัทแล้ว')}else MW.tell('ตอนนี้ไม่มีรถของบริษัทแล้ว')}else if(x.a==='end'){if(J.k==='cash')cashEnd('');else if(J.k==='park')parkEnd('')}}})}catch(e){J.err++;MW.er('job','เมนูงาน',e)}};
 function boardM(){try{const P9=MW.sys.phone,o9=P9&&P9.accOrd?P9.accOrd():null;/* รอบ 219: ออเดอร์ที่กดรับไว้ในแอปไรเดอร์ */
   menu('ป้ายรับสมัครงาน',[o9?{t:'รับถุงของออเดอร์ที่กดรับไว้ ส่งที่'+o9.lab+' ซอยรื่นรมย์ '+o9.soi+' ค่าส่ง '+o9.pay+' บาท',a:'del'}:{t:'งานส่งของ รับผ่านแอปไรเดอร์ในโทรศัพท์ กด C เปิดโทรศัพท์ ค่าส่งงานละ '+DBASE+' บาท บวกค่าระยะทาง',a:'app'},{t:'งานแคชเชียร์ ได้เงินตามจำนวนลูกค้า คนละ '+CPAY+' บาท เดินไปหลังเคาน์เตอร์แล้วกด Enter เพื่อเริ่มกะ',a:'i'},{t:'งานเก็บขยะในสวนสาธารณะ ชั่วโมงละ '+PWAGE+' บาท รับงานที่ป้ายหน้าทางเข้าสวน ฝั่งตรงข้ามถนนทางทิศตะวันตก',a:'i'},{t:'งานอื่นในร้านที่รับสมัครที่ป้ายนี้ เติมสินค้า เช็ดกระจกตู้แช่ ส่งน้ำดื่มถัง บาริสต้า และพนักงานตู้อาหารร้อน',a:'cr'},{t:'ฟังที่มาของค่าจ้าง',a:'wage'},{t:'ปิดเมนู',a:'x'}],
   {mw:'board',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);if(x.a==='app')return MW.tell(APPT,1);if(x.a==='wage')return MW.tell(WAGE,1);if(x.a==='cr'){const C=crS();if(C&&C.board)return C.board('store');return MW.tell(x.t,1)}mode='play';mn=null;if(x.a==='del'){const P8=MW.sys.phone,o=P8&&P8.accOrd?P8.accOrd():null;if(delStart(o)&&P8&&P8.picked)P8.picked()}else MW.tell('ปิดเมนู')}})}catch(e){J.err++;MW.er('job','ป้ายรับสมัครงาน',e)}}
 function staffM(){cashStart()}
 function parkM(){try{if(J.k==='park')return parkStart();menu('ป้ายรับคนเก็บขยะ',[{t:'รับงานเก็บขยะในสวนสาธารณะรื่นรมย์ ค่าจ้างชั่วโมงละ '+PWAGE+' บาท',a:'go'},{t:'ฟังวิธีทำงาน ฟังเสียงกระดาษและถุงขยับตามลม เดินเข้าไปหา ชิดแล้วกด Enter เก็บ กด G ฟังทิศ เดินออกจากสวนหรือกด G เพื่อเลิกงาน',a:'i'},{t:'งานอื่นในสวนที่รับสมัครที่ป้ายนี้ รดน้ำต้นไม้ กวาดใบไม้แห้ง และตั้งแผงขายเครื่องดื่มเย็น',a:'cr'},{t:'ปิดเมนู',a:'x'}],
   {mw:'parkjob',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);if(x.a==='cr'){const C=crS();if(C&&C.board)return C.board('park');return MW.tell(x.t,1)}mode='play';mn=null;if(x.a==='go')parkStart();else MW.tell('ปิดเมนู')}})}catch(e){J.err++;MW.er('job','ป้ายเก็บขยะ',e)}}
 function delM(){delDone()}
 function litM(w){parkPick(w)}
 const HND={mwjob:boardM,mwstaff:staffM,mwpark:parkM,mwdel:delM,mwlit:litM};
 const DO={mwjob:'ดูงานและรับถุงของออเดอร์',mwstaff:'เริ่มกะแคชเชียร์ หรือสแกนสินค้าให้ลูกค้า',mwpark:'รับงานเก็บขยะในสวน',mwdel:'ส่งของให้ลูกค้า',mwlit:'เก็บขยะ'};
 const put=()=>MW.npcPut(HND,DO);
 const stopAll=()=>{if(J.del||J.k==='del'){delClear()}if(J.cash){J.cash=null}if(J.park||J.lit.length){J.park=null;litClear()}J.k=''};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[WAGE,APPT,'งานในเมือง','ป้ายรับสมัครงาน','ป้ายรับคนเก็บขยะ','เดินอัตโนมัติไปจุดส่งของ','เลิกกะ รับค่าจ้าง','เลิกงาน รับค่าจ้าง'].concat(idleItems(),Object.values(DO),ORD.map(a=>a[0]));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(delPay(0)===15&&delPay(1)===16&&delPay(200)===16&&delPay(201)===17&&delPay(1000)===20,'สูตรค่าส่งของผิด (งานละ 15 บาท บวกกิโลเมตรละ 5 บาท ปัดขึ้น)');
  T(CPAY===10&&Math.round(PDAY/8)===PWAGE&&Math.floor(30*PWAGE/60)===25,'ค่าบริการแคชเชียร์ต่อลูกค้า หรือค่าจ้างรายชั่วโมงของงานเก็บขยะ ผิด');
  T(DTIP.every(a=>a[0]>0&&a[0]<1&&Number.isInteger(a[1]))&&DTIP[0][0]<DTIP[1][0],'ตารางทิปผิด');
  T(PCH[1]===PCH[0]*PWAGE/60,'ค่าจ้างรายงวดไม่ตรงกับค่าจ้างรายชั่วโมง');return F};
 const ok1=()=>{const n=(J.del?1:0)+(J.cash?1:0)+(J.park?1:0);return n<=1&&(J.k===''?n===0:(J.k==='del'?!!J.del:J.k==='cash'?!!J.cash:J.k==='park'?!!J.park:false))};
 MW.reg('job',{J,DBASE,DKM,DTIP,CPAY,PWAGE,CMISS,CWAIT,LMAX,WAGE,ORD,APPT,active,canWork,payOut,delPay,delPick,delOrder,ordOk,delGap,delStart,delDone,delCancel,delClear,cashStart,cashScan,cashEnd,cashTick,chunkPay,PCH,crOn,cashNow,dirTxt,parkUpto,atStaff,inPark,litSpawn,litClear,litNear,litTxt,parkStart,parkPick,parkEnd,parkTick,jobMenu,stopAll,selfT,ALLT,HND,DO,put,ok1,
  init:()=>{put()},
  tick:now=>{if(!MW.in1){if(J.k||J.lit.length)stopAll();return}try{if(J.del&&now>J.del.due+DLATE)delCancel('ลูกค้ารอนานเกินไปจึงยกเลิกออเดอร์ คุณเอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง');cashTick(now);parkTick(now)}catch(e){J.err++;MW.er('job','ลูปงาน',e)}},
  leave:()=>{stopAll()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน งานในเมือง: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน งานในเมือง: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน งานในเมือง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'job'},o||{}));
 R('j_npc','ป้ายรับสมัครงาน ที่ยืนแคชเชียร์ ป้ายเก็บขยะ จุดส่งของ และขยะ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('j_one','ทำงานได้ทีละงาน สถานะงานตรงกับงานที่ทำอยู่',ok1,()=>{stopAll()},{g:1500});
 R('j_out','ไม่มีงานค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>MW.in1||(!J.k&&!J.lit.length),()=>{stopAll()},{g:1500});
 R('j_del','จุดส่งของอยู่ในโลกเฉพาะตอนมีงานส่งของ มีได้จุดเดียว อยู่บนช่องที่เดินได้',()=>{const L=W.filter(w=>w&&w.npc==='mwdel');if(!J.del)return L.length===0;const W0=Wd();return L.length===1&&L[0]===J.del.w&&!!W0&&!!W0.WK[W0.tileAt(L[0].x,L[0].y)]},()=>{if(!J.del)W.filter(w=>w&&w.npc==='mwdel').forEach(wRm);else{delClear()}},{g:1500});
 R('j_lit','ขยะอยู่ในสวนเฉพาะตอนทำงานเก็บขยะ ไม่เกิน '+LMAX+' ชิ้น อยู่บนช่องที่เดินได้ในสวน',()=>{const L=W.filter(w=>w&&w.npc==='mwlit');if(!J.park)return L.length===0&&J.lit.length===0;const W0=Wd();return L.length===J.lit.length&&L.length<=LMAX&&L.every(w=>J.lit.indexOf(w)>=0&&inPark(w.x,w.y)&&!!W0.WK[W0.tileAt(w.x,w.y)])},()=>{if(!J.park)litClear();else{litClear()}},{g:1500});
 R('j_self','ข้อทดสอบตัวเองของค่าจ้าง',()=>selfT().length===0,null,{s:1});
 R('j_err','ระบบงานในเมืองไม่ผิดพลาด',()=>J.err===0,null);
})()}catch(e){console.error('R209 job',e);try{bugLog('รอบ 209','งานในเมืองโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('job','ตั้งไฟล์',e)}catch(x){}}
