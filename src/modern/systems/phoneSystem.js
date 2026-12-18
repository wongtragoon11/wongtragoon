/* ===== รอบ 219 ไฟล์ src/modern/systems/phoneSystem.js โทรศัพท์มือถือของร่างในโลกปัจจุบัน (กฎหมวด 31 ส่วนเพิ่มรอบ 219 เอกสารโปรเจกต์ rules/modern-world-add-r219.md)
   ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "ใช้โทรศัพท์เรียกรถและรับงาน" "เรียกรถและรับงานส่งของต้องใช้โทรศัพท์ โทรศัพท์ต้องมีประโยชน์หลายอย่าง" และ 18:38 "ทำต่อได้เลย ... ศึกษาให้ละเอียดถึงแก่นแท้ อย่ามั่ว ... ห้ามมีข้อผิดพลาดใดๆ"
   ปุ่ม C ในโลกปัจจุบัน = หยิบโทรศัพท์มือถือ (ของติดตัวของร่างนี้ตั้งแต่รอบ 207) เปิดเมนูโทรศัพท์ มีแอป 10 อย่าง
   1) เรียกวินมอเตอร์ไซค์ (รถจักรยานยนต์สาธารณะป้ายเหลือง เรียกผ่านแอป): เลือกที่หมาย ฟังระยะทางและค่าโดยสาร ยืนยัน แอปหาคนขับ 3 ถึง 7 วินาที คนขับขี่จากซุ้มวินหน้าประตูหมู่บ้านมารับ
        ได้ยินเสียงเครื่องเข้ามาใกล้ตามระยะและทิศ ถึงแล้วบีบแตร กด Enter ขึ้นซ้อนท้าย รถพาไปตามเส้นทางที่ตกลง (เส้นทางเดียวกับตัวหาเส้นทางของเกม ข้ามถนนที่ทางม้าลาย รอรถผ่านเอง) ถึงแล้วจ่ายเงินสด
        รถวิ่งได้เฉพาะถนน ทางเท้า ทางม้าลาย และลานหน้าอาคาร ที่หมายที่รถเข้าไม่ถึง (ในสวน ในที่ดินว่าง) คนขับส่งที่ปากทางแล้วเดินต่อเอง เกมบอกก่อนยืนยัน
        ค่าโดยสาร: เพดานตามกฎกระทรวงกำหนดอัตราค่าจ้างบรรทุกคนโดยสารสำหรับรถจักรยานยนต์สาธารณะ พ.ศ. 2559 (2 กิโลเมตรแรกไม่เกิน 25 บาท กิโลเมตรต่อไปถึงกิโลเมตรที่ 5 ไม่เกินกิโลเมตรละ 5 บาท)
          ย่านนี้กว้างยาว 600 เมตร ทุกเที่ยวอยู่ใน 2 กิโลเมตรแรก เกมตั้งราคาเป็นขั้นแบบป้ายราคาวินในซอย 10 15 20 25 บาท (ขั้นที่ต่ำกว่าเพดานเป็นค่าที่เกมตั้ง ไม่ใช่ตัวเลขจากกฎหมาย เกมบอกผู้เล่นในอัตราค่าโดยสาร)
        เสียงเครื่องรถใช้ตัวเล่นเสียงเครื่องของระบบรถ (bikeSystem.js rxEng ไฟล์บันทึกจริงของรถสี่จังหวะหรือสองจังหวะ) ไม่เขียนตัวเล่นเสียงซ้ำ คนรอบตัวได้ยินเสียงเครื่องตามรหัส bk ของระบบรถ
   2) แอปไรเดอร์ส่งอาหาร: งานส่งของรับผ่านแอปเหมือนไรเดอร์จริง เปิดรับงาน (บริษัทให้ยืมรถตั้งแต่ตอนนี้) รอออเดอร์ โทรศัพท์ดัง กดรับใน 30 วินาที ไปรับถุงที่ป้ายในร้านใน 5 นาที แล้วไปส่ง
        ตัวงานส่งของ ค่าส่ง ทิป และการคืนรถยังเป็นของ jobSystem.js และ bikeSystem.js ตามเดิม ไฟล์นี้ดูแลเฉพาะการเปิดปิดรับงาน ออเดอร์ที่เด้งเข้า และออเดอร์ที่กดรับแล้วรอไปรับถุง
   3) ถึง 10) หางานอื่น กระเป๋าเงินและรายได้ สุขภาพของร่างกาย นาฬิกา แผนที่ ห้องเช่า เสียงเรียกเข้า (เลือกได้ 3 แบบ) และวิธีใช้
   เสียงของโทรศัพท์ (ปลดล็อก ล็อก แตะปุ่ม แจ้งเตือน เสียงเรียกเข้า) เป็นไฟล์เสียงระบบของโทรศัพท์แอนดรอยด์จริง (เสียงที่เครื่องจริงเล่น โครงการ Android Open Source Project ใบอนุญาต Apache 2.0)
   สถานะการเรียกรถและออเดอร์อยู่ในหน่วยความจำของเครื่อง ไม่ลงเซฟ (ปิดเกมหรือออกจากโลกปัจจุบัน = ยกเลิก ไม่คิดเงิน) ช่องเซฟใหม่ 3 ช่อง rdN rdB phR เซฟเดิมได้ค่า 0
   รอบ 220 (11 ธ.ค. 2569 กฎ rules/modern-world-add-r220.md): โหมดสั่น รายการเสียงเรียกเข้าวนได้ 4 แบบ (เสียงเรียกเข้า 3 แบบ แล้วโหมดสั่น ช่อง phR เป็น 3) ในโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอปเป็นเสียงโทรศัพท์สั่น (เสียงบันทึกจริง)
     ถือโทรศัพท์อยู่ (หน้าจอเปิด) ใช้ไฟล์สั่นในมือ โทรศัพท์อยู่ในกระเป๋าใช้ไฟล์สั่นในกระเป๋า คนที่ยืนติดกันได้ยินในระยะ 5 ก้าว (รหัส mwphvib) / จ่ายค่าโดยสารวินเป็นเสียงเงินสดตามจำนวนจริง (แบงก์และเหรียญ ตัวเล่น cash ของระบบเสียง) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life,JB=()=>MW.sys.job,BKS=()=>MW.sys.bike,HMS=()=>MW.sys.home,CRS=()=>MW.sys.career,SHS=()=>MW.sys.shop;
 /* ค่าโดยสาร: [ระยะไม่เกินกี่เมตร, บาท] เกิน 2 กิโลเมตรบวกกิโลเมตรละ FKM บาทถึง 5 กิโลเมตร (ย่านนี้ไม่มีเที่ยวที่ยาวถึง) */
 const FARE=[[300,10],[600,15],[1000,20],[2000,25]],FKM=5,FMAXM=5000;
 const MINGO=30,MINRIDE=25,STAND=[310,288],FINDMS=[3000,7000],SLOW=300,MID=220,FAST=170,WAITMAX=60000,BLOCKMAX=25000,LEAVEMS=6000,ESCMS=5000;/* ที่หมายใกล้กว่า 30 ก้าวไม่ลงรายการ / รถวิ่งสั้นกว่า 25 เมตรไม่รับ / ซุ้มวินอยู่ทางเท้าฝั่งเหนือของถนนเลียบเมือง ทางตะวันออกของประตูหมู่บ้าน / ความเร็วรถ มิลลิวินาทีต่อเมตร (170 = ราว 21 กิโลเมตรต่อชั่วโมง) */
 const OFFERMS=30000,PICKMS=300000,MISSMAX=3,FIRST=[6000,15000],RINGS=3;
 const DRV=['พี่เอก','พี่ต้น','พี่หนุ่ม','พี่บอย','พี่โอ๊ต','พี่แจ็ค','ลุงสมชาย','พี่นก','พี่อ๊อด','น้าชัย'];
 const P={err:0,n:0,opn:0,scr:0,iv:0,tT:0,nw:0,sayT:0,escT:0,done:0,canc:0,vib:0,nw20:0};
 const GH={x:NaN,y:NaN};/* กุญแจของเสียงเครื่องรถวินในตัวเล่นเสียงเครื่องของระบบรถ (ตำแหน่งตัวรถ) */
 const R0=()=>({ph:'',t0:0,w:null,dn:'',path:null,ri:0,m:0,rest:0,fare:0,px:0,py:0,drv:'',no:0,bt:0,tF:0,cp:null,ci:0,cT:0,gx:NaN,gy:NaN,wT:0,rem:0,near:0,T:0,w0:0,bw:0,band:0,sb:-1,sT:0,sent:0,eT:0,lT:0,lp:null,li:0});
 let RD=R0();
 const O={on:0,next:0,off:null,acc:null,miss:0,n:0,t0:0,ret:0};
 const bad=(w,e)=>{P.err++;MW.er('phone',w,e)};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const fxi=(g,i,dl,gn)=>{try{const A9=AUS();return A9&&A9.fxi?A9.fxi(g,i,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(c&&HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const cashFx=(amt,dl)=>{try{const A9=AUS();return A9&&A9.cash?A9.cash(amt,dl):0}catch(e){return 0}};/* รอบ 220: เสียงเงินสดตามจำนวนจริง */
 const want=()=>{try{const A9=AUS();if(A9&&A9.want9)A9.want9()}catch(e){}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const tell=(t,s)=>{try{return MW.tell(t,s)}catch(e){return false}};
 const close=()=>{try{mode='play';mn=null}catch(e){}};
 const cash=()=>{try{const E=EC();return E?E.cash():null}catch(e){return null}};
 const cashNow=()=>{try{const E=EC();return E&&E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดตอนนี้'):''}catch(e){return ''}};
 const lab=n=>String(n||'').replace(/\s*\([^)]*\)\s*$/,'');
 const cheb=(x,y)=>Math.max(Math.abs(S.x-x),Math.abs(S.y-y));
 const dirOnly=(x,y)=>{try{return Wd().dirTo(x-S.x,y-S.y)}catch(e){return ''}};
 const dirTxt=(x,y)=>{const d=cheb(x,y);return d<1?'ตรงที่เจ้ายืน':'ทาง'+dirOnly(x,y)+' ห่าง '+d+' ก้าว'};
 const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+' นาที '+(s%60)+' วินาที'};
 const hasPhone=()=>{try{const ST=STM(),b=ST&&ST.has()?ST.get('bag'):null;return !!(b&&b.phone>0)}catch(e){return false}};
 const indoor=()=>{try{const W0=Wd();if(W0&&W0.indoorNow&&W0.indoorNow())return true;const HM=HMS();return !!(HM&&HM.inB&&HM.inB())}catch(e){return false}};
 const inStore=()=>{try{const S9=SHS();return !!(S9&&S9.inStore&&S9.inStore())}catch(e){return false}};
 let RTC=null;const rt=()=>{if(RTC)return RTC;const T=Wd().T,o={};[T.ROAD,T.SIDE,T.CROSS,T.PLAZA].forEach(k=>{o[k]=1});RTC=o;return o};
 const rideOk=(x,y)=>{try{const W0=Wd();return !!W0&&!!rt()[W0.tileAt(x,y)]}catch(e){return false}};
 const btOf=()=>{try{const b=BKS();return b&&b.BT?b.BT[RD.bt]||b.BT[0]:null}catch(e){return null}};
 const btName=()=>{const T=btOf();return T?T.n:'รถมอเตอร์ไซค์'};
 const fare=m=>{m=Math.max(1,Math.ceil(+m||0));for(const a of FARE)if(m<=a[0])return a[1];return FARE[FARE.length-1][1]+FKM*Math.ceil((Math.min(m,FMAXM)-2000)/1000)};
 const RATE='อัตราค่าโดยสารวินมอเตอร์ไซค์ คิดตามระยะทางที่รถวิ่ง ไม่เกิน 300 เมตร 10 บาท ไม่เกิน 600 เมตร 15 บาท ไม่เกิน 1 กิโลเมตร 20 บาท ไม่เกิน 2 กิโลเมตร 25 บาท จ่ายเงินสดเมื่อถึงที่หมาย ราคา 25 บาทสำหรับ 2 กิโลเมตรแรกเป็นเพดานตามกฎกระทรวงกำหนดอัตราค่าจ้างรถจักรยานยนต์สาธารณะ พุทธศักราช 2559 ราคาขั้นที่ต่ำกว่านั้นเป็นราคาที่เกมตั้งตามป้ายราคาวินในซอย';
 const HOW='กด C เพื่อหยิบโทรศัพท์มือถือ เลื่อนลูกศรขึ้นลงเลือกรายการ กด Enter เพื่อใช้ กด Esc เพื่อเก็บโทรศัพท์ เรียกวินมอเตอร์ไซค์ได้เมื่อยืนอยู่ริมถนน ทางเท้า หรือลานหน้าอาคาร เลือกที่หมาย ฟังค่าโดยสาร แล้วยืนยัน รออยู่ที่เดิม วินมาถึงแล้วกด Enter ขึ้นซ้อนท้าย ระหว่างนั่งรถ กด Esc 2 ครั้งเพื่อขอลงกลางทาง งานส่งของรับในแอปไรเดอร์ส่งอาหาร โทรศัพท์ดังเมื่อมีออเดอร์ รายการอื่นใช้ฟังเงิน สุขภาพ เวลา แผนที่ ห้องเช่า และเปลี่ยนเสียงเรียกเข้า เสียงเรียกเข้ามี 3 แบบ เลือกต่ออีกครั้งเป็นโหมดสั่น โทรศัพท์จะสั่นแทนเสียง';
 const jbC=k=>{try{const J9=JB();return J9&&Number.isFinite(J9[k])?J9[k]:(k==='DBASE'?15:5)}catch(e){return k==='DBASE'?15:5}};
 const howRd=()=>'เปิดรับงานแล้วบริษัทให้ยืมรถมอเตอร์ไซค์ รอออเดอร์ ช่วงเที่ยงและช่วงเย็นออเดอร์เข้าถี่กว่า โทรศัพท์ดังเมื่อมีออเดอร์ กด C แล้วกดรับภายใน '+Math.round(OFFERMS/1000)+' วินาที ไปรับถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อรื่นรมย์ภายใน '+Math.round(PICKMS/60000)+' นาที เวลาส่งเริ่มนับตอนได้ถุง ถึงหน้าบ้านลูกค้าแล้วกด Enter ค่าส่งงานละ '+jbC('DBASE')+' บาท บวกค่าระยะทางกิโลเมตรละ '+jbC('DKM')+' บาท และทิปเมื่อส่งทันเวลา ไม่กดรับ '+MISSMAX+' ออเดอร์ติดกันแอปจะปิดรับงานให้ ปิดรับงานแล้วบริษัทเรียกรถคืน';
 /* ---------- เส้นทางของรถ ---------- */
 const route=(x0,y0,x1,y1)=>{try{const W0=Wd(),a=W0.loc(x0,y0),b=W0.loc(x1,y1);if(!a||!b)return null;/* รอบ 220: หาเส้นทางบนพื้นที่รถวิ่งได้ก่อน (เดิมใช้เส้นทางคนเดินซึ่งตัดผ่านช่องประตูร้านสะดวกซื้อ รถจึงปล่อยลงหน้าร้านทุกเที่ยวที่ผ่านลานหน้าร้าน) ไม่พบ (ที่หมายในอาคาร) จึงใช้เส้นทางคนเดินแล้วส่งที่ช่องสุดท้ายที่รถวิ่งได้ */
   let L=null;try{L=W0.path(a[0],a[1],b[0],b[1],rtd())}catch(e){L=null}if(!Array.isArray(L))L=W0.path(a[0],a[1],b[0],b[1]);return Array.isArray(L)?L:null}catch(e){bad('หาเส้นทางรถ',e);return null}};
 /* รอบ 220 (ผู้บงการแจ้ง 12 ธ.ค. 2569 00:38 วินส่งไม่ถึงจุดหมาย ปล่อยลงก่อน): ขาส่ง วินวิ่งได้ทุกพื้นกลางแจ้ง (เพิ่มทางเดินในสวน ลานกรวด สนามหญ้า) ส่งถึงที่หมายเลย ไม่ปล่อยลงที่ปากทาง ที่หมายในอาคารยังส่งที่หน้าประตู จุดรับยังต้องเป็นถนน ทางเท้า ทางม้าลาย หรือลานหน้าอาคารเหมือนเดิม (rideOk) */
 let RTD=null;const rtd=()=>{if(RTD)return RTD;const T=Wd().T,o={};[T.ROAD,T.SIDE,T.CROSS,T.PLAZA,T.PATH,T.GRAVEL,T.GRASS].forEach(k=>{o[k]=1});RTD=o;return o};
 const dropOk=(x,y)=>{try{const W0=Wd();return !!W0&&!!rtd()[W0.tileAt(x,y)]}catch(e){return false}};
 const prefix=(x0,y0,L)=>{let x=x0,y=y0,n=0;for(const d of L){const nx=x+DX[d],ny=y+DY[d];if(!dropOk(nx,ny))break;x=nx;y=ny;n++}return{n,x,y}};/* ช่วงต้นของเส้นทางที่รถวิ่งได้ (ถนน ทางเท้า ทางม้าลาย ลานหน้าอาคาร) */
 const whereTxt=(x,y)=>{try{const W0=Wd();return String(W0.where(x,y)||'').replace(/^อยู่ที่/,'').replace(' '+W0.ZN,'').trim()}catch(e){return ''}};
 const dests=()=>{try{const z=zoneAt(S.x,S.y);if(!z||!z.mw)return [];return mapPlaces(z).filter(w=>w&&Number.isFinite(w.x)&&Number.isFinite(w.y)&&cheb(w.x,w.y)>=MINGO).sort((a,b)=>cheb(a.x,a.y)-cheb(b.x,b.y))}catch(e){bad('รายการที่หมาย',e);return []}};
 const rideTxt=()=>{const r=RD;if(r.ph==='find')return 'แอปกำลังหาคนขับที่ว่างไป'+r.dn;if(r.ph==='come')return r.drv+'กำลังมารับ อีกประมาณ '+Math.max(1,Math.round((r.cp.length-r.ci)*FAST/1000))+' วินาที';
  if(r.ph==='wait')return r.drv+'จอดรออยู่'+dirTxt(r.gx,r.gy);if(r.ph==='ride')return 'เจ้านั่งซ้อนท้ายวินไป'+r.dn+' เหลืออีก '+Math.max(0,r.path.length-r.ri)+' เมตร';return ''};
 const busyR=()=>RD.ph&&RD.ph!=='leave';
 /* เหตุที่เรียกวินไม่ได้ตอนนี้ ('' = เรียกได้) */
 const cant=()=>{try{if(!MW.inMw)return 'ใช้ได้เฉพาะในโลกปัจจุบัน';if(!MW.in1)return 'ย่านนี้ยังไม่มีวินมอเตอร์ไซค์ให้บริการ วินรับส่งเฉพาะในย่านรื่นรมย์';/* รอบ 238 */if(busyR())return 'เจ้าเรียกวินไว้แล้ว '+rideTxt();
   if(indoor())return 'เจ้าอยู่ในอาคาร ออกไปยืนริมถนนหรือทางเท้าก่อน วินเข้ามารับในอาคารไม่ได้';
   {const CR9=MW.sys.car;if(CR9&&CR9.on&&CR9.on())return 'เจ้านั่งอยู่ในรถยนต์เช่า ลงจากรถก่อนจึงเรียกวินได้'}/* รอบ 223 */const b=BKS();if(b&&b.B&&b.B.has)return 'เจ้ามีรถมอเตอร์ไซค์ของบริษัทอยู่แล้ว ขี่ไปเองได้ ถ้าจะนั่งวินให้ปิดรับงานในแอปไรเดอร์และคืนรถก่อน';
   if(O.on)return 'เจ้าเปิดรับงานไรเดอร์อยู่ ปิดรับงานในแอปไรเดอร์ก่อนจึงเรียกวินได้';
   const L9=LF(),bz=L9&&L9.busy?L9.busy():'';if(bz)return bz+' ลุกหรือทำให้เสร็จก่อนจึงเรียกวินได้';
   if(!rideOk(S.x,S.y))return 'ตรงนี้รถเข้ามารับไม่ได้ เดินออกไปยืนบนทางเท้า ริมถนน หรือลานหน้าอาคารก่อน';return ''}catch(e){bad('ตรวจก่อนเรียกวิน',e);return 'เรียกวินไม่ได้ชั่วคราว ลองใหม่อีกครั้ง'}};
 /* ---------- เสียงเครื่องรถวิน (ตัวเล่นของระบบรถ) ---------- */
 const engAt=(band,x,y)=>{try{const b=BKS();if(!b||!b.rxEng)return;if(x===undefined){x=RD.gx;y=RD.gy}if(!Number.isFinite(x)||!Number.isFinite(y))return;GH.x=x;GH.y=y;b.rxEng(GH,'bk'+RD.bt+Math.max(0,Math.min(9,band|0)),x,y)}catch(e){bad('เสียงเครื่องวิน',e)}};
 const engOff=()=>{try{const b=BKS();if(b&&b.rxEng)b.rxEng(GH,'bkx')}catch(e){}GH.x=NaN;GH.y=NaN};
 const tx=band=>{const now=Date.now();if((band!==RD.sb&&now-RD.sT>=250)||now-RD.sT>=900){RD.sb=band;RD.sT=now;RD.sent=1;act('bk'+RD.bt+band)}};/* คนรอบตัวได้ยินเสียงเครื่องที่ตำแหน่งของเจ้า (รหัสเดียวกับรถของระบบรถ) */
 const txOff=()=>{if(RD.sent){RD.sent=0;RD.sb=-1;act('bkx')}};
 const horn=()=>{try{const T=btOf();if(T&&T.hn&&typeof HOOK.sndAt==='function')HOOK.sndAt(T.hn,RD.gx,RD.gy,45,.55);if(cheb(RD.gx,RD.gy)<=3)act(T.hp||'mwthorn')/* รอบ 228: แตรของรถวินคันนั้น */}catch(e){bad('แตรวิน',e)}};
 const warm=()=>{try{const U=window.__AUDIO,T=btOf();if(U&&U.knWant&&T)[T.E,T.hn].forEach(f=>{if(f)U.knWant(f,1)})}catch(e){}};
 const clear=()=>{txOff();engOff();RD=R0()};
 const goLeave=back=>{const now=Date.now(),bt=RD.bt,gx=RD.gx,gy=RD.gy;txOff();RD=R0();if(!Number.isFinite(gx)||!Number.isFinite(gy)){engOff();return}Object.assign(RD,{ph:'leave',bt,lp:back||[],li:0,lT:now+1200,gx,gy,t0:now})};/* คนขับขี่ออกไป เสียงเครื่องค่อยๆ ไกลออก */
 /* ---------- เรียกวิน: เลือกที่หมาย คิดค่าโดยสาร ยืนยัน ---------- */
 const rideMenu=()=>{try{const why=cant();if(why){close();tell(why);return false}const L=dests();if(!L.length){close();tell('ไม่มีที่หมายที่ไกลพอให้นั่งรถ ที่หมายที่ใกล้กว่า '+MINGO+' ก้าวเดินไปเองได้');return false}
   menu('เรียกวินมอเตอร์ไซค์ เลือกที่หมาย',L.map(w=>({t:lab(w.n)+' อยู่'+dirTxt(w.x,w.y),w})).concat([{t:'ฟังอัตราค่าโดยสาร',a:'rate'},{t:'กลับหน้าโทรศัพท์',a:'back'}]),
    {mw:'phride',ent:x=>{if(!x)return;if(x.a==='rate')return tell(RATE,1);if(x.a==='back')return open(1);if(x.w)quote(x.w)}});return true}catch(e){bad('เมนูเรียกวิน',e);return false}};
 const quote=w=>{try{const why=cant();if(why){close();tell(why);return false}
   const L=route(S.x,S.y,w.x,w.y);if(!L||!L.length){tell('หาเส้นทางไป'+lab(w.n)+'ไม่ได้ เลือกที่หมายอื่น',1);return false}
   const r=prefix(S.x,S.y,L),rest=L.length-r.n;
   if(r.n<MINRIDE){tell(rest>0?'รถเข้าไปไม่ถึง'+lab(w.n)+' และจุดที่รถส่งได้อยู่ใกล้แค่ '+r.n+' ก้าว เดินไปเองได้':lab(w.n)+'อยู่ใกล้แค่ '+r.n+' ก้าว เดินไปเองได้',1);return false}
   const q={w,dn:lab(w.n),path:L.slice(0,r.n),m:r.n,rest,fare:fare(r.n),sx:S.x,sy:S.y};
   const t='ยืนยัน เรียกวินไป'+q.dn+' ระยะทางที่รถวิ่ง '+q.m+' เมตร ค่าโดยสาร '+q.fare+' บาท จ่ายเงินสดเมื่อถึง'+(rest>0?' รถส่งได้ถึง'+whereTxt(r.x,r.y)+' จากนั้นเดินต่ออีกประมาณ '+rest+' ก้าว':'');
   menu('ยืนยันเรียกวินมอเตอร์ไซค์',[{t,a:'ok'},{t:'ฟังอัตราค่าโดยสาร',a:'rate'},{t:'ยังไม่เรียก กลับไปเลือกที่หมาย',a:'back'}],
    {mw:'phok',ent:x=>{if(!x)return;if(x.a==='rate')return tell(RATE,1);if(x.a==='back')return rideMenu();if(x.a==='ok')book(q)}});return true}catch(e){bad('คิดค่าโดยสาร',e);return false}};
 const book=q=>{try{close();const why=cant();if(why){tell(why);return false}
   if(!q||!Array.isArray(q.path)||q.path.length<MINRIDE||q.sx!==S.x||q.sy!==S.y){tell('เจ้าขยับจากจุดที่คิดค่าโดยสารไว้ เปิดโทรศัพท์แล้วเรียกใหม่อีกครั้ง');return false}
   const c=cash();if(c===null||c<q.fare){tell('เงินสดไม่พอค่าโดยสาร '+q.fare+' บาท '+cashNow());return false}
   const now=Date.now();RD=R0();Object.assign(RD,{ph:'find',t0:now,w:q.w,dn:q.dn,path:q.path.slice(),m:q.m,rest:q.rest,fare:q.fare,px:S.x,py:S.y,drv:DRV[Math.floor(Math.random()*DRV.length)],no:1+Math.floor(Math.random()*40),bt:Math.random()<.25?1:0,tF:now+rnd(FINDMS[0],FINDMS[1])});
   P.n++;fx('mwphtap',0,.3);want();warm();
   tell('ส่งคำขอเรียกวินไป'+q.dn+'แล้ว ค่าโดยสาร '+q.fare+' บาท แอปกำลังหาคนขับที่ว่าง รออยู่ตรงนี้ โทรศัพท์จะแจ้งเตือนเมื่อได้คนขับ');return true}catch(e){bad('เรียกวิน',e);return false}};
 const cancel=why=>{try{const ph=RD.ph;if(!ph||ph==='ride'||ph==='leave')return false;P.canc++;
   if(ph==='come'||ph==='wait'){const back=[];for(let i=RD.ci-1;i>=0&&back.length<40;i--)back.push((RD.cp[i]+4)%8);goLeave(back)}else clear();
   if(why)tell(why);return true}catch(e){bad('ยกเลิกวิน',e);clear();return false}};
 /* ---------- ลูปของเที่ยวรถ (ทุก 60 มิลลิวินาที) ---------- */
 const findTick=now=>{if(now<RD.tF)return;const W0=Wd(),sx=W0.X0+STAND[0],sy=W0.Y0+STAND[1],cp=route(sx,sy,RD.px,RD.py);
  if(!cp){P.canc++;clear();tell('ตอนนี้ไม่มีวินว่างในย่านนี้ ลองเรียกใหม่อีกครั้ง ไม่คิดเงิน');return}
  RD.cp=cp.slice(0,Math.max(0,cp.length-1));RD.ci=0;RD.cT=now;RD.gx=sx;RD.gy=sy;RD.ph='come';RD.eT=0;
  note();
  tell('แอปได้คนขับแล้ว '+RD.drv+' เสื้อวินหมายเลข '+RD.no+' ขี่'+btName()+' ออกจากซุ้มวินหน้าประตูหมู่บ้าน จะถึงในประมาณ '+Math.max(3,Math.round(RD.cp.length*FAST/1000))+' วินาที รออยู่ที่เดิม')};
 const comeTick=now=>{const n=RD.cp.length,k=Math.min(n,Math.floor((now-RD.cT)/FAST));while(RD.ci<k){const d=RD.cp[RD.ci++];RD.gx+=DX[d];RD.gy+=DY[d]}
  const left=n-RD.ci;if(now-RD.eT>=400){RD.eT=now;engAt(left<6?2:5)}
  if(!RD.near&&n>25&&left<=15&&left>0){RD.near=1;tell('วินใกล้ถึงแล้ว เสียงเครื่องมาทาง'+dirOnly(RD.gx,RD.gy))}
  if(RD.ci>=n){RD.ph='wait';RD.wT=now;RD.rem=0;RD.eT=now;engAt(0);horn();
   tell(RD.drv+'มาถึงแล้ว จอดรออยู่'+dirTxt(RD.gx,RD.gy)+(cheb(RD.gx,RD.gy)<=2?' กด Enter ขึ้นซ้อนท้าย':' เดินไปที่รถแล้วกด Enter ขึ้นซ้อนท้าย'))}};
 const waitTick=now=>{const d=cheb(RD.gx,RD.gy);if(now-RD.eT>=600){RD.eT=now;engAt(0);if(d<=3&&!indoor())tx(0);else txOff()}
  const el=now-RD.wT;if(!RD.rem&&el>WAITMAX/2){RD.rem=1;tell('วินยังจอดรออยู่'+dirTxt(RD.gx,RD.gy)+' ถ้าอีก '+Math.round((WAITMAX-el)/1000)+' วินาทียังไม่ขึ้นรถ คนขับจะยกเลิก')}
  if(el>WAITMAX)cancel('คนขับรอเกิน 1 นาทีแล้วเจ้ายังไม่ขึ้นรถ จึงยกเลิกเที่ยวนี้ ไม่คิดเงิน')};
 const board=()=>{try{if(RD.ph!=='wait'){tell(rideTxt()||'ยังไม่ได้เรียกวิน');return false}
   if(indoor()){tell('เจ้าอยู่ในอาคาร ออกไปหารถข้างนอกก่อน');return false}
   if(cheb(RD.gx,RD.gy)>2){tell('วินจอดรออยู่'+dirTxt(RD.gx,RD.gy)+' เดินเข้าไปให้ถึงรถก่อน');return false}
   const L9=LF(),bz=L9&&L9.busy?L9.busy():'';if(bz){tell(bz+' ลุกก่อนจึงขึ้นรถได้');return false}
   const b=BKS();if(b&&b.B&&(b.B.on||b.B.has)){cancel('เจ้ามีรถของบริษัทอยู่แล้ว คนขับวินจึงยกเลิกเที่ยวนี้ ไม่คิดเงิน');return false}
   const c=cash();if(c===null||c<RD.fare){cancel('เงินสดไม่พอค่าโดยสาร '+RD.fare+' บาท คนขับจึงยกเลิกเที่ยวนี้');return false}
   close();try{posAllow();S.x=RD.px;S.y=RD.py;posNote()}catch(e){bad('ขึ้นซ้อนท้าย',e)}walk=false;
   RD.ph='ride';RD.ri=0;RD.T=Date.now()+1800;RD.w0=0;RD.band=1;RD.gx=S.x;RD.gy=S.y;RD.eT=0;P.escT=0;
   fx('mwstrap');act('mwrdon');
   tell('เจ้ารับหมวกกันน็อกจาก'+RD.drv+' รัดสายรัดคาง แล้วขึ้นซ้อนท้าย รถกำลังออกไป'+RD.dn+' ระยะทาง '+RD.m+' เมตร นั่งไปเฉยๆ ได้เลย ถ้าจะขอลงกลางทาง กด Esc 2 ครั้ง');return true}catch(e){bad('ขึ้นรถ',e);return false}};
 /* ลงจากรถ: amt ค่าโดยสารที่ต้องจ่าย head ประโยคเปิด far บอกทิศของที่หมายที่ยังไปไม่ถึง */
 const finish=(amt,head,far)=>{try{const r=RD,ST=STM();let paid=0,ok=false;amt=Math.max(0,Math.floor(+amt||0));
   if(ST&&ST.has())ok=ST.tx(d=>{paid=Math.min(d.cash,amt);d.cash-=paid;d.rdN=Math.min(1e9,(+d.rdN||0)+1);d.rdB=Math.min(1e12,(+d.rdB||0)+paid)},true);
   if(!ok)paid=0;P.done++;fx('mwstrap',.2);if(paid>0){fx('mwwallet',1.1);cashFx(paid,1.6);act('mwrdpay')}/* รอบ 220: 20 บาทขึ้นไปมีเสียงแบงก์ เศษเป็นเสียงเหรียญ */
   let t=head+' เจ้าลงจากรถ คืนหมวกกันน็อกให้'+r.drv+(paid>0?' จ่ายค่าโดยสาร '+paid+' บาท'+(paid<amt?' เงินไม่พอค่าโดยสารเต็ม '+amt+' บาท คนขับบ่นแล้วก็ยอม':'')+' '+cashNow():(amt>0?' แต่จ่ายค่าโดยสารไม่สำเร็จ คนขับจึงไม่คิดเงิน':' คนขับไม่คิดเงินเที่ยวนี้'));
   if(far&&r.w&&cheb(r.w.x,r.w.y)>1)t+=' '+r.dn+'อยู่'+dirTxt(r.w.x,r.w.y)+' เดินต่อเอง หรือกด M เลือกที่หมายแล้วเดินอัตโนมัติ';
   const back=[];for(let i=r.ri-1;i>=0&&back.length<40;i--)back.push((r.path[i]+4)%8);goLeave(back);tell(t);return true}catch(e){bad('ลงจากรถ',e);clear();return false}};
 const arrive=()=>finish(RD.fare,'ถึง'+(RD.rest>0?(whereTxt(S.x,S.y)||'จุดที่รถส่งได้'):RD.dn)+'แล้ว',RD.rest>0);
 const stopHere=()=>{if(RD.ph!=='ride')return false;return finish(RD.fare,'คนขับจอดให้ตรงนี้ตามที่เจ้าขอ',true)};
 const dropHere=why=>{if(RD.ph!=='ride')return false;return finish(RD.ri<5?0:Math.min(RD.fare,fare(RD.ri)),(why?why+' ':'')+'คนขับขอส่งเจ้าตรงนี้',true)};
 const rideTick=now=>{if(indoor()){dropHere('');return}
  if(typeof walk!=='undefined'&&walk){walk=false;if(now-P.sayT>4000){P.sayT=now;tell('เจ้านั่งซ้อนท้ายวินอยู่ เดินอัตโนมัติไม่ได้')}}
  if(now-RD.eT>=300){RD.eT=now;engAt(RD.band,S.x,S.y);tx(RD.band)}
  const L=RD.path,i=RD.ri;if(i>=L.length){arrive();return}
  if(typeof mode!=='undefined'&&mode!=='play'){RD.band=1;RD.T=now;return}/* เปิดเมนูอยู่ รถจอดรอ (แบบเดียวกับรถของระบบรถ) */
  const gap=(i<4||L.length-i<=3)?SLOW:(i<12?MID:FAST);if(RD.w0){if(now-RD.bw<900)return}else if(now-RD.T<gap)return;
  const d=L[i],px=S.x,py=S.y,nx=px+DX[d],ny=py+DY[d];let mb='';try{mb=MW.blk?MW.blk(nx,ny,px,py):''}catch(e){mb=''}
  if(!mb){try{posAllow();move(d)}catch(e){bad('วินพาไป',e);dropHere('รถไปต่อไม่ได้');return}
   if(S.x===nx&&S.y===ny){RD.ri=i+1;RD.T=now;RD.w0=0;RD.gx=nx;RD.gy=ny;RD.band=L.length-i<=3?2:(gap===SLOW?3+Math.min(3,i):(gap===MID?5:6));return}
   if(S.x!==px||S.y!==py){dropHere('รถออกนอกเส้นทาง');return}}
  if(!RD.w0){RD.w0=now;RD.band=0;if(now-P.sayT>3000){P.sayT=now;tell('คนขับชะลอรอทางว่าง')}}
  RD.bw=now;if(now-RD.w0>BLOCKMAX)dropHere('ทางข้างหน้าไม่ว่างนานเกินไป')};
 const leaveTick=now=>{if(now-RD.eT>=300){RD.eT=now;engAt(now<RD.lT?0:5)}
  if(now>=RD.lT){const k=Math.min(RD.lp.length,Math.floor((now-RD.lT)/FAST));while(RD.li<k){const d=RD.lp[RD.li++];RD.gx+=DX[d];RD.gy+=DY[d]}}
  if(now-RD.t0>1200+LEAVEMS)clear()};
 const drive=()=>{try{const now=Date.now();
   if(P.scr&&!(typeof mode!=='undefined'&&mode==='menu'&&mn&&/^ph/.test(String(mn.mw||'')))){P.scr=0;if(MW.inMw)fx('mwphlk')}/* เมนูโทรศัพท์ปิดแล้ว (ไม่ว่าปิดทางไหน) = ล็อกหน้าจอ */
   const ph=RD.ph;if(!ph)return;if(!MW.in1){clear();return}/* รอบ 238: วินอยู่ในย่านรื่นรมย์เท่านั้น */
   if(ph==='find')findTick(now);else if(ph==='come')comeTick(now);else if(ph==='wait')waitTick(now);else if(ph==='ride')rideTick(now);else if(ph==='leave')leaveTick(now);else clear()}catch(e){bad('ลูปวิน',e);try{clear()}catch(x){}}};
 /* ---------- ปุ่มตอนวินมาจอดรอ และตอนนั่งซ้อนท้าย (ตัวกั้นคำสั่งของร่างถามก่อน) ---------- */
 const MOVE={fwd:1,back:1,left:1,right:1,go:1,enter:1};
 const key=a=>{try{if(!MW.inMw)return false;const ph=RD.ph;
   if(ph==='ride'){if(a==='esc'){const now=Date.now();if(P.escT&&now-P.escT<=ESCMS){P.escT=0;stopHere()}else{P.escT=now;tell('กด Esc อีกครั้งภายใน 5 วินาที เพื่อขอลงจากรถตรงนี้ ค่าโดยสารคิดเต็ม '+RD.fare+' บาทตามที่ตกลงไว้')}return true}
    if(MOVE[a]){const now=Date.now();if(now-P.sayT>2500){P.sayT=now;tell(rideTxt()+' นั่งไปเฉยๆ ได้เลย ถ้าจะขอลงกลางทาง กด Esc 2 ครั้ง')}return true}return false}
   if(ph==='wait'&&a==='enter'&&!indoor()&&cheb(RD.gx,RD.gy)<=2){board();return true}return false}catch(e){bad('ปุ่มตอนนั่งวิน',e);return false}};
 /* ---------- แอปไรเดอร์ส่งอาหาร ---------- */
 const jk=()=>{try{const J9=JB();return J9&&J9.J?J9.J.k:''}catch(e){return ''}};
 const crOn=()=>{try{const C=CRS(),F=MW.sys.cafe;return !!(C&&C.on&&C.on())||!!(F&&F.on&&F.on())}catch(e){return false}};/* รอบ 221: กะบาริสต้าร้านกาแฟนับเป็นงานอื่นด้วย */
 const gap=()=>{try{const J9=JB();if(J9&&J9.delGap){const g=+J9.delGap();if(g>0)return g}}catch(e){}return 60000};
 const ordTxt=o=>!o?'ออเดอร์ส่งของ':'รับของที่ร้านสะดวกซื้อรื่นรมย์ ส่งที่'+o.lab+' ซอยรื่นรมย์ '+o.soi+' ฝั่ง'+o.side+' ระยะจากร้านประมาณ '+o.m+' เมตร ค่าส่ง '+o.pay+' บาท';
 const ringI=()=>{try{const ST=STM(),v=ST&&ST.has()?ST.get('phR'):0;return Number.isInteger(v)&&v>=0&&v<RINGS?v:0}catch(e){return 0}};
 /* รอบ 220: โหมดสั่น (ช่อง phR เท่ากับ RINGS) โทรศัพท์สั่นแทนเสียงเรียกเข้าและเสียงแจ้งเตือน ไฟล์ที่ 1 ตอนถืออยู่ (หน้าจอเปิด) ไฟล์ที่ 2 ตอนอยู่ในกระเป๋า */
 const ringM=()=>{try{const ST=STM(),v=ST&&ST.has()?ST.get('phR'):0;return Number.isInteger(v)&&v>=0&&v<=RINGS?v:0}catch(e){return 0}};
 const vibOn=()=>ringM()===RINGS;
 const vib=()=>{P.vib=(P.vib||0)+1;fxi('mwphvib',P.scr?1:2);act('mwphvib')};
 const ring=()=>{if(vibOn())vib();else{fxi('mwphring',ringI()+1);act('mwphring')}};
 const note=()=>{if(vibOn())vib();else{fx('mwphnote');act('mwphnote')}};
 const rdTxt=()=>jk()==='del'?'กำลังส่งของอยู่':O.acc?'รับออเดอร์ไว้แล้ว รอไปรับถุงที่ร้าน':O.off?'มีออเดอร์รอกดรับ':O.on?'เปิดรับงานอยู่ รอออเดอร์':'ปิดรับงานอยู่';
 const online=()=>{try{if(!MW.inMw)return false;if(!MW.in1){tell('แอปไรเดอร์ยังไม่มีงานส่งของในย่านนี้ เปิดรับงานได้เฉพาะในย่านรื่นรมย์');return false}/* รอบ 238 */if(O.on){tell('เจ้าเปิดรับงานอยู่แล้ว รอออเดอร์เข้า');return false}
   if(busyR()){tell('เจ้าเรียกวินไว้อยู่ ให้เที่ยวนี้จบก่อนจึงเปิดรับงานได้');return false}
   const k=jk();if((k&&k!=='del')||crOn()){tell('เจ้ามีงานอื่นค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อนจึงเปิดรับงานไรเดอร์ได้');return false}
   const L9=LF(),why=L9&&L9.canDo?L9.canDo():'';if(why){tell(why);return false}
   const now=Date.now();O.on=1;O.t0=now;O.off=null;O.acc=null;O.miss=0;O.ret=0;O.next=now+rnd(FIRST[0],FIRST[1]);want();fx('mwphtap',0,.3);
   tell('เปิดรับงานไรเดอร์ส่งอาหารแล้ว บริษัทให้ยืมรถมอเตอร์ไซค์ระหว่างเปิดรับงาน'+(indoor()?' ออกไปนอกอาคารแล้วรถจะมาจอดข้างตัว':'')+' เมื่อมีออเดอร์โทรศัพท์จะดัง กด C เปิดโทรศัพท์เพื่อกดรับ');return true}catch(e){bad('เปิดรับงาน',e);return false}};
 const offline=why=>{try{if(!O.on&&!O.off&&!O.acc)return false;O.on=0;O.off=null;O.acc=null;O.miss=0;let had=false;
   const b=BKS();if(jk()==='del')O.ret=1;else if(b&&b.B&&b.B.has){had=true;b.B.lastDel=0;b.ret((why?why+' ':'')+'ปิดรับงานไรเดอร์แล้ว คืนรถมอเตอร์ไซค์ให้บริษัท')}
   if(!had)tell((why?why+' ':'')+'ปิดรับงานไรเดอร์แล้ว'+(O.ret?' ส่งของงานนี้เสร็จแล้วบริษัทจะเรียกรถคืน':''));return true}catch(e){bad('ปิดรับงาน',e);return false}};
 const accept=()=>{try{if(!O.off){tell('ไม่มีออเดอร์รอกดรับ');return false}
   if(jk()||crOn()){O.off=null;tell('เจ้ามีงานค้างอยู่ รับออเดอร์นี้ไม่ได้');return false}
   const o=O.off.o,J9=JB();if(!o||(J9&&J9.ordOk&&!J9.ordOk(o))){O.off=null;O.next=Date.now()+5000;tell('ออเดอร์นี้ถูกยกเลิกไปแล้ว รอออเดอร์ใหม่');return false}
   const now=Date.now();O.acc={o,by:now+PICKMS};O.off=null;O.miss=0;fx('mwphtap',0,.3);
   tell('กดรับออเดอร์แล้ว '+ordTxt(o)+' ไปรับถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อรื่นรมย์ภายใน '+Math.round(PICKMS/60000)+' นาที'+(inStore()?' ป้ายอยู่ในร้านนี้ เดินไปที่ป้ายแล้วกด Enter':' กด C เลือก แอปไรเดอร์ส่งอาหาร แล้วเลือก เดินไปรับของที่ร้าน ได้'));return true}catch(e){bad('รับออเดอร์',e);return false}};
 const decline=()=>{if(!O.off)return false;O.off=null;O.next=Date.now()+gap();tell('ไม่รับออเดอร์นี้ รอออเดอร์ถัดไป');return true};
 const dropAcc=()=>{if(!O.acc)return false;O.acc=null;O.next=Date.now()+gap();tell('ยกเลิกออเดอร์ที่รับไว้แล้ว ร้านส่งให้ไรเดอร์คนอื่น');return true};
 const accOrd=()=>O.acc?O.acc.o:null;
 const picked=()=>{O.acc=null;O.n++;O.next=0};/* รับถุงที่ป้ายในร้านแล้ว งานส่งของเริ่ม (jobSystem.js) */
 const goStore=()=>{try{const W0=Wd(),p=W0&&W0.PT.find(q=>q.npc==='mwjob');if(!p){tell('หาป้ายรับสมัครงานในร้านไม่พบ');return false}close();goal=p;walk=true;
   const b=BKS();if(!(b&&b.on&&b.on()))tell('ล็อกเป้าหมาย ป้ายรับสมัครงานในร้านสะดวกซื้อรื่นรมย์ เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด');return true}catch(e){bad('ไปรับของที่ร้าน',e);return false}};
 const orderTick=now=>{try{const b=BKS(),k=jk();
   if(O.ret&&k!=='del'){O.ret=0;if(!O.on&&b&&b.B&&b.B.has){b.B.lastDel=0;b.ret('งานส่งของจบแล้ว และเจ้าปิดรับงานไว้ คืนรถมอเตอร์ไซค์ให้บริษัท')}}
   if(!O.on)return;
   if((k&&k!=='del')||crOn()){offline('เจ้าไปทำงานอื่น');return}
   if(k==='del'){O.off=null;O.acc=null;return}
   if(b&&b.B&&b.B.quit){offline('เจ้าคืนรถให้บริษัทแล้ว');return}
   if(O.acc){if(now>O.acc.by){O.acc=null;O.next=now+gap();note();tell('เจ้าไปรับของที่ร้านช้าเกิน '+Math.round(PICKMS/60000)+' นาที ร้านส่งออเดอร์ให้ไรเดอร์คนอื่นแล้ว รอออเดอร์ใหม่')}return}
   if(O.off){if(now>O.off.exp){O.off=null;O.miss++;O.next=now+gap();if(O.miss>=MISSMAX)offline('เจ้าไม่ได้กดรับ '+MISSMAX+' ออเดอร์ติดกัน');else tell('หมดเวลากดรับ แอปส่งออเดอร์ให้ไรเดอร์คนอื่นแล้ว รอออเดอร์ถัดไป')}return}
   const J9=JB();if(now<O.next||now<(J9&&J9.J?+J9.J.nextOrd||0:0))return;
   const L9=LF(),why=L9&&L9.canDo?L9.canDo():'';if(why){offline(why);return}
   if(L9&&L9.busy&&L9.busy()){O.next=now+5000;return}/* นั่งพักหรือออกกำลังกายอยู่ ออเดอร์ยังไม่เด้ง */
   if(typeof mode!=='undefined'&&mode!=='play'){O.next=now+2000;return}/* เปิดเมนูอยู่ ยังไม่เด้งออเดอร์ทับ */
   const o=J9&&J9.delOrder?J9.delOrder():null;if(!o){O.next=now+10000;return}
   O.off={o,exp:now+OFFERMS};ring();try{renderMob()}catch(e){}
   tell('ออเดอร์ใหม่เข้า '+ordTxt(o)+' กด C เปิดโทรศัพท์เพื่อกดรับภายใน '+Math.round(OFFERMS/1000)+' วินาที')}catch(e){bad('ลูปแอปไรเดอร์',e)}};
 const rdMenu=()=>{try{const it=[],k=jk(),now=Date.now();
   if(k==='del')it.push({t:'เจ้ากำลังส่งของอยู่ เลือกเพื่อเปิดเมนูงาน ฟังที่หมายและเดินอัตโนมัติ',a:'job'});
   else if(O.off)it.push({t:'ออเดอร์รอกดรับ '+ordTxt(O.off.o)+' เหลือเวลา '+Math.max(0,Math.ceil((O.off.exp-now)/1000))+' วินาที',a:'i'},{t:'รับออเดอร์นี้',a:'acc'},{t:'ไม่รับออเดอร์นี้',a:'dec'});
   else if(O.acc)it.push({t:'ออเดอร์ที่รับไว้ '+ordTxt(O.acc.o)+' ต้องไปรับถุงที่ร้านภายในอีก '+mmss(O.acc.by-now),a:'i'},{t:'เดินไปรับของที่ร้านสะดวกซื้อ',a:'go'},{t:'ยกเลิกออเดอร์ที่รับไว้',a:'cx'});
   else if(O.on)it.push({t:'เปิดรับงานอยู่ ยังไม่มีออเดอร์ โทรศัพท์จะดังเมื่อมีออเดอร์',a:'i'});
   it.push(O.on?{t:'ปิดรับงาน เลิกงานไรเดอร์ คืนรถให้บริษัท',a:'off'}:{t:'เปิดรับงาน เริ่มงานไรเดอร์ส่งอาหาร บริษัทให้ยืมรถมอเตอร์ไซค์',a:'on'},{t:'ฟังวิธีทำงานและค่าส่ง',a:'how'},{t:'กลับหน้าโทรศัพท์',a:'back'});
   menu('แอปไรเดอร์ส่งอาหาร',it,{mw:'phrd',ent:x=>{if(!x)return;const a=x.a;if(a==='i')return tell(x.t,1);if(a==='how')return tell(howRd(),1);if(a==='back')return open(1);
     close();if(a==='job'){const J9=JB();if(J9&&J9.jobMenu)J9.jobMenu()}else if(a==='acc')accept();else if(a==='dec')decline();else if(a==='go')goStore();else if(a==='cx')dropAcc();else if(a==='off')offline('');else if(a==='on')online()}});return true}catch(e){bad('แอปไรเดอร์',e);return false}};
 /* ---------- หน้าโทรศัพท์ ---------- */
 const moneyTxt=()=>{try{const ST=STM(),E=EC(),g=k=>{const v=ST&&ST.has()?ST.get(k):0;return Number.isFinite(v)?v:0};return (E&&E.cashTxt()?E.cashTxt():'เงินสด 0 บาท')+' รายได้จากการทำงานทั้งหมด '+E.fmtN(g('earn'))+' บาท ส่งของสำเร็จ '+g('jd')+' งาน นั่งวินมาแล้ว '+g('rdN')+' เที่ยว จ่ายค่าโดยสารรวม '+E.fmtN(g('rdB'))+' บาท'}catch(e){bad('สรุปเงิน',e);return 'อ่านยอดเงินไม่ได้ชั่วคราว'}};
 const items=()=>{const it=[],r=RD;
  if(!busyR())it.push({t:'เรียกวินมอเตอร์ไซค์ ไปส่งที่หมายในย่านนี้ ค่าโดยสารเริ่มต้น '+FARE[0][1]+' บาท',a:'ride'});
  else{it.push({t:rideTxt(),a:'rst'});if(r.ph==='wait'&&cheb(r.gx,r.gy)<=2)it.push({t:'ขึ้นซ้อนท้ายวิน',a:'rgo'});it.push(r.ph==='ride'?{t:'ขอลงจากรถตรงนี้ ค่าโดยสารคิดเต็ม '+r.fare+' บาท',a:'rstop'}:{t:'ยกเลิกการเรียกวิน ไม่คิดเงิน',a:'rx'})}
  if(O.off&&O.off.o)it.push({t:'มีออเดอร์รอกดรับ '+ordTxt(O.off.o)+' เลือกเพื่อกดรับ',a:'oacc'});
  it.push({t:'แอปไรเดอร์ส่งอาหาร '+rdTxt(),a:'rd'},{t:'หางานอื่นในย่านนี้',a:'jobs'},{t:'กระเป๋าเงินและรายได้',a:'money'},{t:'สุขภาพของร่างกาย',a:'body'},{t:'นาฬิกาและวันที่',a:'clock'},{t:'แผนที่ของที่ที่เจ้าอยู่',a:'map'},{t:'สมุดสะสมตราประทับสถานที่',a:'stb'},{t:'ห้องเช่าของเจ้า',a:'home'},
   {t:vibOn()?'เสียงเรียกเข้า ตอนนี้โหมดสั่น โทรศัพท์สั่นแทนเสียง เลือกเพื่อกลับไปเสียงเรียกเข้าแบบที่ 1':'เสียงเรียกเข้า ตอนนี้แบบที่ '+(ringI()+1)+' จาก '+RINGS+' แบบ เลือกเพื่อเปลี่ยนและฟัง'+(ringI()===RINGS-1?' ถัดไปเป็นโหมดสั่น':''),a:'ring'},{t:'วิธีใช้โทรศัพท์',a:'how'},{t:'เก็บโทรศัพท์',a:'x'});return it};
 const reItems=()=>{try{if(mode==='menu'&&mn&&mn.mw==='phone'){const i=mn.i|0,L=items();mn.items=L;mn.i=Math.max(0,Math.min(i,L.length-1))}}catch(e){}};
 function open(q){try{if(!MW.inMw)return false;if(!hasPhone()){tell('เจ้าไม่มีโทรศัพท์มือถือติดตัว');return false}
   if(!q&&!P.scr){P.opn++;fx('mwphun');act('mwphone')}P.scr=1;want();/* หน้าจอเปิดอยู่แล้ว (กด C ซ้ำ) ไม่เล่นเสียงปลดล็อกซ้ำ */
   menu('โทรศัพท์มือถือ',items(),{mw:'phone',ent:x=>{if(!x)return;const a=x.a;
     if(a==='ride')return rideMenu();if(a==='rd')return rdMenu();
     if(a==='rst')return tell(rideTxt()||'ไม่มีรถที่เรียกไว้',1);if(a==='money')return tell(moneyTxt(),1);if(a==='how')return tell(HOW,1);
     if(a==='body'){let t='';try{const L9=LF();t=L9&&L9.bodyLine?L9.bodyLine():''}catch(e){}return tell(t||'สุขภาพปกติ',1)}
     if(a==='stb'){try{const I9=MW.sys.isle;if(I9&&I9.book)return I9.book()}catch(e){}return tell('เปิดสมุดสะสมไม่ได้ชั่วคราว ลองใหม่อีกครั้ง',1)}/* รอบ 242 */
     if(a==='home'){let t='';try{const HM=HMS();t=HM&&HM.leaseTxt?HM.leaseTxt():''}catch(e){}return tell(t||'เจ้ายังไม่ได้เช่าห้อง',1)}
     if(a==='clock'){try{MW.sys.act.clock()}catch(e){tell('อ่านเวลาไม่ได้ชั่วคราว ลองใหม่อีกครั้ง',1)}return}
     if(a==='ring'){const ST=STM(),n=(ringM()+1)%(RINGS+1);if(ST&&ST.has()&&ST.set('phR',n)){if(n===RINGS){fxi('mwphvib',1);reItems();tell('เปลี่ยนเป็นโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอป โทรศัพท์จะสั่นแทนเสียง',1)}else{fxi('mwphring',n+1);reItems();tell('เปลี่ยนเสียงเรียกเข้าเป็นแบบที่ '+(n+1),1)}}else tell('เปลี่ยนเสียงเรียกเข้าไม่สำเร็จ ลองใหม่อีกครั้ง',1);return}
     close();
     if(a==='x')tell('เก็บโทรศัพท์แล้ว');else if(a==='rgo')board();else if(a==='rstop')stopHere();else if(a==='rx')cancel('เจ้ายกเลิกการเรียกวินแล้ว ไม่คิดเงิน');else if(a==='oacc')accept();
     else if(a==='jobs'){const J9=JB();if(J9&&J9.jobMenu)J9.jobMenu()}else if(a==='map'){try{A.map()}catch(e){bad('เปิดแผนที่',e)}}}});return true}catch(e){bad('เปิดโทรศัพท์',e);return false}}
 /* ---------- ปุ่มตามสถานการณ์บนมือถือ ---------- */
 const ctx=add=>{try{if(!MW.inMw)return;const r=RD;
   if(r.ph==='wait'&&!indoor()&&cheb(r.gx,r.gy)<=2)add('ขึ้นซ้อนท้ายวินมอเตอร์ไซค์ (Enter)',()=>board(),'mwrdgo',1);
   if(r.ph==='ride')add('ขอลงจากรถตรงนี้',()=>stopHere(),'mwrdstop',0);
   if(r.ph==='find'||r.ph==='come'||r.ph==='wait')add('ยกเลิกการเรียกวิน',()=>cancel('เจ้ายกเลิกการเรียกวินแล้ว ไม่คิดเงิน'),'mwrdx',0);
   if(O.off&&O.off.o){add('รับออเดอร์ส่งของ ค่าส่ง '+O.off.o.pay+' บาท',()=>accept(),'mwodok',1);add('ไม่รับออเดอร์นี้',()=>decline(),'mwodno',0)}
   if(O.acc&&!walk&&!inStore())add('เดินไปรับของที่ร้านสะดวกซื้อ',()=>goStore(),'mwodgo',1)}catch(e){bad('ปุ่มโทรศัพท์',e)}};
 const sndNeed=()=>{try{if(!MW.inMw)return [];const o=['mwphun','mwphlk','mwphtap','mwphnote'],vb=vibOn();if(vb||P.scr)o.push('mwphvib');if((O.on&&!vb)||P.scr)o.push('mwphring');if(RD.ph)o.push('mwstrap','mwwallet','mwcoin','mwbill');return o}catch(e){return []}};
 /* ---------- ข่าว F5 และคู่มือของรอบ 219 ---------- */
 const H19='รอบ 219: โทรศัพท์มือถือ เรียกวินมอเตอร์ไซค์ และรับงานส่งของผ่านแอปไรเดอร์';
 const NB19=['กด C ในโลกปัจจุบันเพื่อหยิบโทรศัพท์มือถือ บนมือถือชื่อปุ่ม โทรศัพท์มือถือ อยู่ในหมวดตัวละครและกระเป๋า เลื่อนเลือกรายการแล้วกด Enter กด Esc เพื่อเก็บโทรศัพท์',
  'เรียกวินมอเตอร์ไซค์: ยืนริมถนน ทางเท้า หรือลานหน้าอาคาร เปิดโทรศัพท์ เลือก เรียกวินมอเตอร์ไซค์ เลือกที่หมาย ฟังระยะทางและค่าโดยสาร แล้วยืนยัน รออยู่ที่เดิม ได้ยินเสียงเครื่องเข้ามาใกล้ วินมาถึงแล้วกด Enter ขึ้นซ้อนท้าย รถพาไปเอง ถึงแล้วจ่ายเงินสด',
  'ค่าโดยสารวิน: ไม่เกิน 300 เมตร 10 บาท ไม่เกิน 600 เมตร 15 บาท ไม่เกิน 1 กิโลเมตร 20 บาท ไม่เกิน 2 กิโลเมตร 25 บาท วินส่งถึงที่หมายกลางแจ้งทุกที่ รวมในสวนและที่ดินว่าง ที่หมายในอาคารคนขับส่งที่หน้าประตูแล้วเดินต่อเอง เกมบอกก่อนยืนยัน',
  'ระหว่างนั่งรถ กด Esc 2 ครั้งเพื่อขอลงกลางทาง ก่อนขึ้นรถยกเลิกได้ในโทรศัพท์ ไม่คิดเงิน วินมาถึงแล้วรอ 1 นาที ไม่ขึ้นรถคนขับยกเลิกเอง',
  'งานส่งของเปลี่ยนมารับผ่านแอปไรเดอร์ในโทรศัพท์ เปิดโทรศัพท์ เลือก แอปไรเดอร์ส่งอาหาร แล้วเปิดรับงาน บริษัทให้ยืมรถมอเตอร์ไซค์ตั้งแต่ตอนเปิดรับงาน โทรศัพท์ดังเมื่อมีออเดอร์ กดรับใน 30 วินาที แล้วไปรับถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อภายใน 5 นาที',
  'ป้ายรับสมัครงานในร้านไม่แจกงานส่งของเองแล้ว ใช้เป็นจุดรับถุงของออเดอร์ที่กดรับไว้ งานอื่นที่ป้ายเหมือนเดิม ปิดรับงานในแอปแล้วบริษัทเรียกรถคืน',
  'โทรศัพท์ยังใช้ฟังเงินและรายได้ สุขภาพของร่างกาย เวลา แผนที่ ห้องเช่า หางานอื่น และเลือกเสียงเรียกเข้าได้ 3 แบบ เสียงของโทรศัพท์เป็นเสียงของเครื่องจริง คนรอบตัวได้ยินโทรศัพท์ของเจ้าดัง',
  'ประกาศโดย รักษ์ขนม'];
 const old19=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<219};
 const nPut19=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r218'))return 0;/* รอข่าวรอบ 218 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r219'&&Number.isFinite(n.id)&&(old19(n)||!/^r2\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r219');if(o){if(o.id<=mx&&NEWS.some(n=>old19(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-11',c:[C_MAP,C_SYS],gd:'r219',h:H19,b:NB19.slice()});return 1}catch(e){bad('ข่าวรอบ 219',e)}return 0};
 const newsOk19=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r219');return !!n&&!NEWS.some(x=>x&&x!==n&&old19(x)&&x.id>=n.id)};
 const TT19='โทรศัพท์มือถือ วินมอเตอร์ไซค์ และแอปไรเดอร์ รอบ 219',G19=NB19.slice(0,7).concat([RATE]);
 const gOpen19=()=>{try{menu('คู่มือ '+TT19,G19.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide19',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 219',e)}};
 const gPut19=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r219!==gOpen19){G0.r219=gOpen19;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT19);if(!e){G.push([TT19,G19.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G19.length||e[1].some((t,i)=>t!==G19[i])){e[1]=G19.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 220: ข่าว F5 และคู่มือละเอียด (โหมดสั่น เสียงแบงก์ รถเมล์ รถบรรทุก แผ่นเหล็กบนถนน ตุ๊กแก) แบบเดียวกับรอบ 219 ---------- */
 const H20='รอบ 220: โหมดสั่นของโทรศัพท์ เสียงแบงก์ รถใหญ่ ตุ๊กตุ๊ก สองแถว ป้ายรถเมล์ และเสียงเมืองกรุงเทพฯ';
 const NB20=['โทรศัพท์มือถือมีโหมดสั่นแล้ว กด C หยิบโทรศัพท์ เลือกรายการ เสียงเรียกเข้า กด Enter วนไปเรื่อยๆ เสียงเรียกเข้าแบบที่ 1 2 3 แล้วเป็นโหมดสั่น ในโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอป โทรศัพท์จะสั่นแทนเสียง เป็นเสียงบันทึกจริงของโทรศัพท์ที่สั่น',
  'ถือโทรศัพท์อยู่ในมือได้ยินเสียงสั่นแบบหนึ่ง โทรศัพท์อยู่ในกระเป๋าได้ยินอีกแบบหนึ่ง คนที่ยืนติดกันไม่เกิน 5 ก้าวได้ยินโทรศัพท์ของเจ้าสั่น',
  'จ่ายเงินสดมีเสียงตามจำนวนเงินจริง 20 บาทขึ้นไปได้ยินเสียงแบงก์ ใบเดียวเสียงหนึ่ง หลายใบเป็นเสียงนับแบงก์ เศษที่เหลือได้ยินเสียงเหรียญ ใช้กับการจ่ายของในร้านสะดวกซื้อ ค่าโดยสารวิน ค่าเช่าห้อง และค่าใช้สระ',
  'ถนนเลียบเมืองมีรถใหญ่วิ่งเยอะขึ้น รถเมล์ รถบรรทุกหกล้อ รถพ่วงสิบแปดล้อ และมีตุ๊กตุ๊ก รถสองแถว มอเตอร์ไซค์ท่อดัง แต่ละชนิดมีเสียงบันทึกจริงของตัวเอง รถใหญ่และมอเตอร์ไซค์ท่อดังเสียงดังกว่ารถเก๋ง ได้ยินจากไกลกว่า รถพ่วงคันยาวจึงวิ่งช้า รถใหญ่จอดสนิทแล้วได้ยินเบรกลม กด T ฟังรถ เกมบอกชนิดรถเหมือนเดิม',
  'ถนนเลียบเมืองมีป้ายรถเมล์ 2 ป้าย ป้ายฝั่งรถไปทิศตะวันออกอยู่ทางตะวันออกของประตูหมู่บ้าน ป้ายฝั่งรถไปทิศตะวันตกอยู่ทางตะวันตกของประตูหมู่บ้าน รถเมล์และรถสองแถวชิดซ้ายจอดที่ป้าย ได้ยินเสียงประตูเปิด จอดรอรับผู้โดยสารครู่หนึ่ง แล้วได้ยินเสียงออกตัว ตอนนี้ผู้เล่นยังขึ้นรถไม่ได้ กำลังทำต่อ',
  'ในร้านสะดวกซื้อได้ยินเสียงตู้แช่ เดินเข้าใกล้แถวตู้แช่ยิ่งดัง ในสวนสาธารณะและที่ดินว่าง ตอนตี 5 ถึงก่อน 1 ทุ่มได้ยินนกร้อง 1 ทุ่มถึงก่อนตี 5 ได้ยินจิ้งหรีด เดินลึกเข้าไปยิ่งดัง ตอนกลางคืนได้ยินตุ๊กแกร้องจากบ้านในหมู่บ้านเป็นระยะ อยู่ในร้านหรือในคอนโดไม่ได้ยิน',
  'บนถนนเลียบเมืองมีแผ่นเหล็กปิดงานท่อ อยู่ระหว่างทางม้าลายฝั่งตะวันตกกับประตูหมู่บ้าน รถวิ่งทับแล้วดังกึงกัง ใช้เป็นจุดสังเกตได้ เสียงเดินบนพื้นคอนกรีต ถนน และทางม้าลาย เปลี่ยนเป็นเสียงคนเดินบนพื้นคอนกรีตจริง วินมอเตอร์ไซค์ส่งถึงที่หมายกลางแจ้งทุกที่แล้ว เสียงใหม่รอบนี้ 33 ไฟล์ เป็นเสียงบันทึกจริงทั้งหมด',
  'ประกาศโดย รักษ์ขนม'];
 const old20=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<220};
 const nPut20=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r219'))return 0;/* รอข่าวรอบ 219 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r220'&&Number.isFinite(n.id)&&(old20(n)||!/^r2\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r220');if(o){if(o.id<=mx&&NEWS.some(n=>old20(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r220',h:H20,b:NB20.slice()});return 1}catch(e){bad('ข่าวรอบ 220',e)}return 0};
 const newsOk20=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r220');return !!n&&!NEWS.some(x=>x&&x!==n&&old20(x)&&x.id>=n.id)};
 const TT20='โหมดสั่น เสียงแบงก์ รถใหญ่ ตุ๊กตุ๊ก สองแถว และเสียงเมือง รอบ 220',GD20=NB20.slice(0,7);
 const gOpen20=()=>{try{menu('คู่มือ '+TT20,GD20.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide20',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 220',e)}};
 const gPut20=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r220!==gOpen20){G0.r220=gOpen20;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT20);if(!e){G.push([TT20,GD20.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD20.length||e[1].some((t,i)=>t!==GD20[i])){e[1]=GD20.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[RATE,HOW,howRd(),H19,TT19,H20,TT20,'เปลี่ยนเป็นโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอป โทรศัพท์จะสั่นแทนเสียง','โทรศัพท์มือถือ','แอปไรเดอร์ส่งอาหาร','เรียกวินมอเตอร์ไซค์ เลือกที่หมาย','ยืนยันเรียกวินมอเตอร์ไซค์'].concat(NB19,G19,NB20,GD20,DRV,items().map(x=>x.t));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};try{
   T(fare(1)===10&&fare(300)===10&&fare(301)===15&&fare(600)===15&&fare(601)===20&&fare(1000)===20&&fare(1001)===25&&fare(2000)===25&&fare(2001)===30&&fare(5000)===40&&fare(99999)===40&&fare(0)===10&&fare(NaN)===10,'ตารางค่าโดยสารผิด');
   T(FARE.every((a,i)=>Number.isInteger(a[0])&&Number.isInteger(a[1])&&a[1]<=25&&(i===0||(a[0]>FARE[i-1][0]&&a[1]>FARE[i-1][1])))&&FARE[FARE.length-1][0]===2000&&FARE[FARE.length-1][1]===25&&FKM===5,'ค่าโดยสารเกินเพดานของกฎกระทรวง (2 กิโลเมตรแรกไม่เกิน 25 บาท กิโลเมตรต่อไปไม่เกิน 5 บาท)');
   T(DRV.length>=8&&new Set(DRV).size===DRV.length&&MINRIDE>=10&&MINGO>=MINRIDE&&FAST>=120&&SLOW>MID&&MID>FAST&&WAITMAX>=30000&&OFFERMS>=15000&&PICKMS>=120000&&RINGS===3,'ค่าคงที่ของโทรศัพท์ผิด');
   const W0=Wd();if(W0){const x=W0.X0+STAND[0],y=W0.Y0+STAND[1];T(!!W0.WK[W0.tileAt(x,y)]&&rideOk(x,y)&&W0.tileAt(x,y)===W0.T.SIDE,'ซุ้มวินไม่ได้อยู่บนทางเท้า');T([W0.T.PATH,W0.T.GRAVEL,W0.T.GRASS,W0.T.ROAD,W0.T.SIDE].every(k=>!!rtd()[k])&&!rtd()[W0.T.FLOOR]&&!rtd()[W0.T.BLDG]&&!rt()[W0.T.GRASS],'ตารางพื้นที่วินวิ่งส่งได้ผิด');T(!!W0.PT.find(q=>q.npc==='mwjob'),'ไม่มีป้ายรับสมัครงานในร้าน (จุดรับถุงของออเดอร์)')}
   const A9=AUS();if(A9&&A9.GRP9){T(['mwphun','mwphlk','mwphtap','mwphnote','mwphring','mwstrap','mwwallet','mwcoin'].every(g=>!!A9.GRP9[g]&&A9.FXU[g]==='phone'),'ชุดเสียงของโทรศัพท์ไม่ครบ');T(A9.GRP9.mwphring&&A9.GRP9.mwphring[0]===RINGS,'จำนวนเสียงเรียกเข้าไม่ตรง');T(!!A9.GRP9.mwphvib&&A9.GRP9.mwphvib[0]===2&&A9.FXU.mwphvib==='phone'&&!!A9.PLA9.mwphvib&&typeof A9.cash==='function','ชุดเสียงโทรศัพท์สั่นหรือตัวเล่นเสียงเงินสดของรอบ 220 ไม่ครบ');T(['mwphone','mwphnote','mwphring','mwrdon','mwrdpay'].every(c=>!!A9.PLA9[c]),'รหัสเสียงให้คนรอบตัวของโทรศัพท์ยังไม่ลงทะเบียน')}
   const b=BKS();if(b&&b.BT)T(b.BT.length>=2&&[0,1].every(i=>!!b.BT[i].E&&!!b.BT[i].hn)&&typeof b.rxEng==='function','ระบบรถไม่มีเสียงเครื่องให้รถวิน');
   const J9=JB();if(J9)T(typeof J9.delOrder==='function'&&typeof J9.ordOk==='function'&&typeof J9.delGap==='function'&&typeof J9.delStart==='function','ระบบงานไม่มีช่องของแอปไรเดอร์');
   T(NB19.length===8&&G19.length===8,'ข่าวหรือคู่มือของรอบ 219 ไม่ครบ');T(NB20.length===8&&GD20.length===7,'ข่าวหรือคู่มือของรอบ 220 ไม่ครบ');
   ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t)||MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))})}catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}return F};
 const PHS=['','find','come','wait','ride','leave'];
 const rideSt=()=>{const r=RD;if(PHS.indexOf(r.ph)<0)return false;if(!r.ph)return true;if(!MW.inMw)return false;
  if(r.ph==='leave')return Array.isArray(r.lp);if(!Array.isArray(r.path)||r.path.length<MINRIDE||!(r.fare>0)||!r.dn)return false;
  if(r.ph==='come'||r.ph==='wait')return Array.isArray(r.cp)&&r.ci>=0&&r.ci<=r.cp.length&&Number.isFinite(r.gx)&&Number.isFinite(r.gy);
  if(r.ph==='ride')return r.ri>=0&&r.ri<=r.path.length&&!indoor();return true};
 const ordSt=()=>{if(!O.on)return !O.off&&!O.acc;if(O.off&&O.acc)return false;if(O.off&&!(O.off.o&&O.off.exp>0))return false;if(O.acc&&!(O.acc.o&&O.acc.by>0))return false;return true};
 const voiceOk=()=>{try{const b=BKS();if(!b||!b.RV)return true;return !!RD.ph||!b.RV.has(GH)}catch(e){return true}};
 MW.reg('phone',{rideBusy:()=>!!busyR(),P,O,GH,FARE,FKM,RATE,HOW,DRV,STAND,MINGO,MINRIDE,FAST,MID,SLOW,WAITMAX,BLOCKMAX,OFFERMS,PICKMS,MISSMAX,RINGS,H19,NB19,TT19,G19,
  ride:()=>RD,riding:()=>RD.ph==='ride',rdOn:()=>!!O.on,fare,route,prefix,rideOk,dropOk,dests,cant,rideTxt,rdTxt,ordTxt,howRd,moneyTxt,items,
  open,rideMenu,quote,book,cancel,board,stopHere,dropHere,finish,clear,key,ctx,drive,online,offline,accept,decline,dropAcc,accOrd,picked,goStore,orderTick,rdMenu,ring,ringI,ringM,vibOn,vib,note,cashFx,sndNeed,hasPhone,
  selfT,ALLT,rideSt,ordSt,voiceOk,nPut19,newsOk19,gOpen19,gPut19,H20,NB20,TT20,GD20,nPut20,newsOk20,gOpen20,gPut20,
  init:()=>{gPut19();gPut20();if(!P.iv)P.iv=setInterval(drive,60)},
  start:()=>{gPut19();gPut20();setTimeout(()=>{gPut19();gPut20()},4000)},
  tick:now=>{if(MW.in1)orderTick(now);if(now-P.tT>=2000){P.tT=now;gPut19();gPut20();if(!P.nw&&MW.started){nPut19();P.nw=newsOk19()?1:0}if(P.nw&&!P.nw20&&MW.started){nPut20();P.nw20=newsOk20()?1:0}}},
  leave:()=>{clear();O.on=0;O.off=null;O.acc=null;O.ret=0;O.miss=0;P.scr=0},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน โทรศัพท์มือถือ: '+w))}catch(e){is.push('โลกปัจจุบัน โทรศัพท์มือถือ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'phone'},o||{}));
 R('ph_iv','ลูปของเที่ยวรถวินทำงาน',()=>!!P.iv,()=>{try{if(P.iv)clearInterval(P.iv)}catch(e){}P.iv=setInterval(drive,60)});
 R('ph_ride','สถานะการเรียกวินถูกต้อง (ขั้นตอน เส้นทาง ค่าโดยสาร ตำแหน่งรถ) และมีได้เฉพาะในโลกปัจจุบัน',rideSt,()=>{clear()},{g:1500});
 R('ph_walk','นั่งซ้อนท้ายวินอยู่ไม่เดินอัตโนมัติ และไม่ได้ขี่รถของตัวเองซ้อน',()=>{try{const b=BKS();return !(RD.ph==='ride'&&(walk||(b&&b.B&&b.B.on)))}catch(e){return true}},()=>{try{walk=false}catch(e){}const b=BKS();if(b&&b.B&&b.B.on)clear()},{g:1500});
 R('ph_eng','เสียงเครื่องรถวินดังเฉพาะตอนมีรถวินอยู่ (ยกเลิกหรือจบเที่ยวแล้วต้องเงียบ)',voiceOk,()=>{engOff()},{g:2000});
 R('ph_ord','สถานะแอปไรเดอร์ถูกต้อง (มีออเดอร์ได้เฉพาะตอนเปิดรับงาน ออเดอร์รอกดรับกับออเดอร์ที่รับแล้วไม่ซ้อนกัน)',ordSt,()=>{O.off=null;O.acc=null},{g:1500});
 R('ph_out','ไม่มีการเรียกวินหรือการเปิดรับงานค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>MW.in1||(!RD.ph&&!O.on&&!O.off&&!O.acc),()=>{clear();O.on=0;O.off=null;O.acc=null;O.ret=0},{g:1500});
 R('ph_have','ร่างในโลกปัจจุบันมีโทรศัพท์มือถือติดตัว (ของติดตัวตั้งต้น ไม่มีระบบไหนเอาออก)',()=>{const ST=STM();return !ST||!ST.has()||hasPhone()},()=>{const ST=STM();if(ST&&ST.has())ST.tx(d=>{if(!d.bag||typeof d.bag!=='object'||Array.isArray(d.bag))d.bag={};if(!(d.bag.phone>0))d.bag.phone=1},true)},{g:3000});
 R('ph_key','ปุ่ม C ในโลกปัจจุบันเปิดโทรศัพท์มือถือ และตัวกั้นคำสั่งถามระบบโทรศัพท์ก่อน',()=>{const B9=MW.sys.body;return !!B9&&B9.KC.equip==='mwx'&&typeof B9.MWR.equip==='function'&&!!B9.MWL.KeyC&&B9.hwKey.toString().includes('MW.sys.phone')},null,{s:1});
 R('ph_ride0','ตัวบอกว่ากำลังนั่งรถ (ปิดเสียงเท้า) รวมตอนนั่งซ้อนท้ายวิน',()=>RD.ph!=='ride'||(typeof window.__MWRIDE==='function'&&window.__MWRIDE()===1),null,{g:2000});
 R('ph_self','ข้อทดสอบตัวเองของโทรศัพท์มือถือ (ค่าโดยสารไม่เกินเพดานของกฎกระทรวง ซุ้มวิน เสียง ข้อความ)',()=>selfT().length===0,null,{s:1});
 R('ph_news','ข่าว F5 ของรอบ 219 อยู่และอยู่เหนือข่าวรอบ 200 ถึง 218',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r218')||newsOk19(),()=>{nPut19()},{g:2500});
 R('ph_guide','คู่มือละเอียดของรอบ 219',()=>!!window.__GOPEN&&window.__GOPEN.r219===gOpen19&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT19&&Array.isArray(x[1])&&x[1].length===G19.length),()=>{gPut19()},{g:5000});
 R('ph_news20','ข่าว F5 ของรอบ 220 อยู่และอยู่เหนือข่าวรอบ 200 ถึง 219',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r219')||newsOk20(),()=>{nPut20()},{g:2500});
 R('ph_guide20','คู่มือละเอียดของรอบ 220',()=>!!window.__GOPEN&&window.__GOPEN.r220===gOpen20&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT20&&Array.isArray(x[1])&&x[1].length===GD20.length),()=>{gPut20()},{g:5000});
 R('ph_vib','โหมดสั่นของโทรศัพท์: ช่องเสียงเรียกเข้าในเซฟอยู่ในช่วง 0 ถึง 3 และโหมดสั่นตรงกับช่องนั้น',()=>{const ST=STM();if(!ST||!ST.has())return true;const v=ST.get('phR');return Number.isInteger(v)&&v>=0&&v<=RINGS&&vibOn()===(v===RINGS)},()=>{try{const ST=STM();if(ST&&ST.has())ST.set('phR',0)}catch(e){}},{g:3000});
 R('ph_err','ระบบโทรศัพท์มือถือไม่ผิดพลาด',()=>P.err===0,null);
})()}catch(e){console.error('R219 phone',e);try{bugLog('รอบ 219','โทรศัพท์มือถือโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('phone','ตั้งไฟล์',e)}catch(x){}}
