/* ===== รอบ 219 ไฟล์ src/modern/systems/phoneSystem.js โทรศัพท์มือถือของร่างในโลกปัจจุบัน (กฎหมวด 31 ส่วนเพิ่มรอบ 219 เอกสารโปรเจกต์ rules/modern-world-add-r219.md)
   ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "ใช้โทรศัพท์เรียกรถและรับงาน" "เรียกรถและรับงานส่งของต้องใช้โทรศัพท์ โทรศัพท์ต้องมีประโยชน์หลายอย่าง" และ 18:38 "ทำต่อได้เลย ... ศึกษาให้ละเอียดถึงแก่นแท้ อย่ามั่ว ... ห้ามมีข้อผิดพลาดใดๆ"
   ปุ่ม C ในโลกปัจจุบัน = หยิบโทรศัพท์มือถือ (ของติดตัวของร่างนี้ตั้งแต่รอบ 207) เปิดเมนูโทรศัพท์ มีแอป 10 อย่าง (รอบ 245 เพิ่มแอปที่ 11 แอปงานขับรถ อยู่ต่อจากส่วนแอปไรเดอร์)
   1) เรียกวินมอเตอร์ไซค์ (รถจักรยานยนต์สาธารณะป้ายเหลือง เรียกผ่านแอป): เลือกที่หมาย ฟังระยะทางและค่าโดยสาร ยืนยัน แอปหาคนขับ 3 ถึง 7 วินาที คนขับขี่จากซุ้มวินหน้าประตูหมู่บ้านมารับ
        ได้ยินเสียงเครื่องเข้ามาใกล้ตามระยะและทิศ ถึงแล้วบีบแตร กด Enter ขึ้นซ้อนท้าย รถพาไปตามเส้นทางที่ตกลง (เส้นทางเดียวกับตัวหาเส้นทางของเกม ข้ามถนนที่ทางม้าลาย รอรถผ่านเอง) ถึงแล้วจ่ายเงินสด
        รถวิ่งได้เฉพาะถนน ทางเท้า ทางม้าลาย และลานหน้าอาคาร ที่หมายที่รถเข้าไม่ถึง (ในสวน ในที่ดินว่าง) คนขับส่งที่ปากทางแล้วเดินต่อเอง เกมบอกก่อนยืนยัน
        ค่าโดยสาร: เพดานตามกฎกระทรวงกำหนดอัตราค่าจ้างบรรทุกคนโดยสารสำหรับรถจักรยานยนต์สาธารณะ พ.ศ. 2559 (2 กิโลเมตรแรกไม่เกิน 25 บาท กิโลเมตรต่อไปถึงกิโลเมตรที่ 5 ไม่เกินกิโลเมตรละ 5 บาท)
          ย่านนี้กว้างยาว 600 เมตร ทุกเที่ยวอยู่ใน 2 กิโลเมตรแรก เกมตั้งราคาเป็นขั้นแบบป้ายราคาวินในซอย 10 15 20 25 บาท (ขั้นที่ต่ำกว่าเพดานเป็นค่าที่เกมตั้ง ไม่ใช่ตัวเลขจากกฎหมาย เกมบอกผู้เล่นในอัตราค่าโดยสาร)
        เสียงเครื่องรถใช้ตัวเล่นเสียงเครื่องของระบบรถ (bikeSystem.js rxEng ไฟล์บันทึกจริงของรถสี่จังหวะหรือสองจังหวะ) ไม่เขียนตัวเล่นเสียงซ้ำ คนรอบตัวได้ยินเสียงเครื่องตามรหัส bk ของระบบรถ
   2) แอปไรเดอร์ส่งอาหาร: งานส่งของรับผ่านแอปเหมือนไรเดอร์จริง เปิดรับงาน (บริษัทให้ยืมรถตั้งแต่ตอนนี้) รอออเดอร์ โทรศัพท์ดัง กดรับใน 30 วินาที ไปรับถุงที่ป้ายในร้านใน 5 นาที แล้วไปส่ง
        ตัวงานส่งของ ค่าส่ง ทิป และการคืนรถยังเป็นของ jobSystem.js และ bikeSystem.js ตามเดิม ไฟล์นี้ดูแลเฉพาะการเปิดปิดรับงาน ออเดอร์ที่เด้งเข้า และออเดอร์ที่กดรับแล้วรอไปรับถุง
   3) กระเป๋าเงินและรายได้ สมุดสะสม ห้องเช่า รถเช่า เสียงเรียกเข้า (เลือกได้ 3 แบบ) และวิธีใช้ (รอบ 266: หางานอื่น ร่างกาย นาฬิกา แผนที่ มีปุ่มของตัวเองอยู่แล้ว เอาออก)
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
 const O={on:0,z:'',next:0,off:null,acc:null,miss:0,n:0,t0:0,ret:0};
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
 const dirTxt=(x,y)=>{const d=cheb(x,y);return d<1?'ตรงนี้':'ทาง'+dirOnly(x,y)+' '+d+' ก้าว'};
 const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+' นาที '+(s%60)+' วินาที'};
 const hasPhone=()=>{try{const ST=STM(),b=ST&&ST.has()?ST.get('bag'):null;return !!(b&&b.phone>0)}catch(e){return false}};
 const indoor=()=>{try{const W0=Wd();if(W0&&W0.indoorNow&&W0.indoorNow())return true;const HM=HMS();return !!(HM&&HM.inB&&HM.inB())}catch(e){return false}};
 const inStore=()=>{try{const S9=SHS();return !!(S9&&S9.inStore&&S9.inStore())}catch(e){return false}};
 let RTC=null;const rt=()=>{if(RTC)return RTC;const T=Wd().T,o={};[T.ROAD,T.SIDE,T.CROSS,T.PLAZA].forEach(k=>{o[k]=1});RTC=o;return o};
 const rideOk=(x,y)=>{try{const W0=Wd();return !!W0&&!!rt()[W0.tileAt(x,y)]}catch(e){return false}};
 const btOf=()=>{try{const b=BKS();return b&&b.BT?b.BT[RD.bt]||b.BT[0]:null}catch(e){return null}};
 const btName=()=>{const T=btOf();return T?T.n:'รถมอเตอร์ไซค์'};
 const fare=m=>{m=Math.max(1,Math.ceil(+m||0));for(const a of FARE)if(m<=a[0])return a[1];return FARE[FARE.length-1][1]+FKM*Math.ceil((Math.min(m,FMAXM)-2000)/1000)};
 const RATE=['ไม่เกิน 300 เมตร 10 บาท','ไม่เกิน 600 เมตร 15 บาท','ไม่เกิน 1 กิโลเมตร 20 บาท','ไม่เกิน 2 กิโลเมตร 25 บาท','จ่ายเงินสดเมื่อถึง','25 บาทเป็นเพดานตามกฎกระทรวง พ.ศ. 2559 ต่ำกว่านั้นเกมตั้งเอง'];
 const HOW=['กด C เปิดโทรศัพท์ กด Esc เก็บ','เรียกวิน ยืนริมถนน เลือกที่หมาย แล้วรออยู่ที่เดิม','วินมาถึง กด Enter ขึ้น อยากลงกลางทาง กด Esc 2 ครั้ง','งานส่งอาหาร เปิดแอปไรเดอร์ เลือก เปิดรับงาน','งานขับรถ นั่งที่คนขับ เปิดแอปงานขับรถ เลือก เปิดรับงาน','งานเข้าโทรศัพท์ดัง กด C แล้ว Enter รับงาน','เสียงเรียกเข้ามี 3 แบบ และโหมดสั่น'];
 const jbC=k=>{try{const J9=JB();return J9&&Number.isFinite(J9[k])?J9[k]:(k==='DBASE'?15:5)}catch(e){return k==='DBASE'?15:5}};
 const howRd=()=>['เปิดรับงานแล้วได้ยืมมอเตอร์ไซค์','ออเดอร์เข้าโทรศัพท์ดัง รับภายใน '+Math.round(OFFERMS/1000)+' วินาที','เอาถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อภายใน '+Math.round(PICKMS/60000)+' นาที','ถึงหน้าบ้านลูกค้า กด Enter','ค่าส่งงานละ '+jbC('DBASE')+' บาท บวกกิโลเมตรละ '+jbC('DKM')+' บาท ส่งทันมีทิป','ช่วงเที่ยงและเย็นออเดอร์เข้าถี่กว่า','ไม่รับ '+MISSMAX+' ออเดอร์ติดกัน แอปปิดรับงานเอง'];
 /* ---------- เส้นทางของรถ ---------- */
 const route=(x0,y0,x1,y1)=>{try{const W0=Wd(),a=W0.loc(x0,y0),b=W0.loc(x1,y1);if(!a||!b)return null;/* รอบ 220: หาเส้นทางบนพื้นที่รถวิ่งได้ก่อน (เดิมใช้เส้นทางคนเดินซึ่งตัดผ่านช่องประตูร้านสะดวกซื้อ รถจึงปล่อยลงหน้าร้านทุกเที่ยวที่ผ่านลานหน้าร้าน) ไม่พบ (ที่หมายในอาคาร) จึงใช้เส้นทางคนเดินแล้วส่งที่ช่องสุดท้ายที่รถวิ่งได้ */
   let L=null;try{L=W0.path(a[0],a[1],b[0],b[1],rtd())}catch(e){L=null}if(!Array.isArray(L))L=W0.path(a[0],a[1],b[0],b[1]);return Array.isArray(L)?L:null}catch(e){bad('หาเส้นทางรถ',e);return null}};
 /* รอบ 220 (ผู้บงการแจ้ง 12 ธ.ค. 2569 00:38 วินส่งไม่ถึงจุดหมาย ปล่อยลงก่อน): ขาส่ง วินวิ่งได้ทุกพื้นกลางแจ้ง (เพิ่มทางเดินในสวน ลานกรวด สนามหญ้า) ส่งถึงที่หมายเลย ไม่ปล่อยลงที่ปากทาง ที่หมายในอาคารยังส่งที่หน้าประตู จุดรับยังต้องเป็นถนน ทางเท้า ทางม้าลาย หรือลานหน้าอาคารเหมือนเดิม (rideOk) */
 let RTD=null;const rtd=()=>{if(RTD)return RTD;const T=Wd().T,o={};[T.ROAD,T.SIDE,T.CROSS,T.PLAZA,T.PATH,T.GRAVEL,T.GRASS].forEach(k=>{o[k]=1});RTD=o;return o};
 const dropOk=(x,y)=>{try{const W0=Wd();return !!W0&&!!rtd()[W0.tileAt(x,y)]}catch(e){return false}};
 const prefix=(x0,y0,L)=>{let x=x0,y=y0,n=0;for(const d of L){const nx=x+DX[d],ny=y+DY[d];if(!dropOk(nx,ny))break;x=nx;y=ny;n++}return{n,x,y}};/* ช่วงต้นของเส้นทางที่รถวิ่งได้ (ถนน ทางเท้า ทางม้าลาย ลานหน้าอาคาร) */
 const whereTxt=(x,y)=>{try{const W0=Wd();return String(W0.where(x,y)||'').replace(/^อยู่ที่/,'').replace(' '+W0.ZN,'').trim()}catch(e){return ''}};
 const dests=()=>{try{const z=zoneAt(S.x,S.y);if(!z||!z.mw)return [];return mapPlaces(z).filter(w=>w&&Number.isFinite(w.x)&&Number.isFinite(w.y)&&cheb(w.x,w.y)>=MINGO).sort((a,b)=>cheb(a.x,a.y)-cheb(b.x,b.y))}catch(e){bad('รายการที่หมาย',e);return []}};
 const rideTxt=()=>{const r=RD;if(r.ph==='find')return 'กำลังหาคนขับ';if(r.ph==='come')return r.drv+'กำลังมา อีก '+Math.max(1,Math.round((r.cp.length-r.ci)*FAST/1000))+' วินาที';
  if(r.ph==='wait')return r.drv+'รออยู่'+dirTxt(r.gx,r.gy);if(r.ph==='ride')return 'ไป'+r.dn+' เหลืออีก '+Math.max(0,r.path.length-r.ri)+' เมตร';return ''};
 const busyR=()=>RD.ph&&RD.ph!=='leave';
 /* เหตุที่เรียกวินไม่ได้ตอนนี้ ('' = เรียกได้) */
 const cant=()=>{try{if(!MW.inMw)return 'ใช้ได้เฉพาะในโลกปัจจุบัน';if(!MW.in1)return 'ย่านนี้ไม่มีวิน มีเฉพาะย่านรื่นรมย์';/* รอบ 238 */if(busyR())return 'เรียกวินไว้แล้ว '+rideTxt();
   if(indoor())return 'ออกไปยืนริมถนนก่อน';
   {const CR9=MW.sys.car;if(CR9&&CR9.on&&CR9.on())return 'ลงจากรถก่อน'}/* รอบ 223 */const b=BKS();if(b&&b.B&&b.B.has)return 'มีมอเตอร์ไซค์ของบริษัทอยู่ คืนรถก่อนเรียกวิน';
   if(O.on)return 'ปิดรับงานส่งอาหารก่อนเรียกวิน';
   const L9=LF(),bz=L9&&L9.busy?L9.busy():'';if(bz)return bz;
   if(!rideOk(S.x,S.y))return 'รถเข้ามาตรงนี้ไม่ได้ ไปยืนริมถนนก่อน';return ''}catch(e){bad('ตรวจก่อนเรียกวิน',e);return 'เรียกวินไม่ได้ชั่วคราว ลองใหม่อีกครั้ง'}};
 /* ---------- เสียงเครื่องรถวิน (ตัวเล่นของระบบรถ) ---------- */
 const engAt=(band,x,y)=>{try{const b=BKS();if(!b||!b.rxEng)return;if(x===undefined){x=RD.gx;y=RD.gy}if(!Number.isFinite(x)||!Number.isFinite(y))return;GH.x=x;GH.y=y;b.rxEng(GH,'bk'+RD.bt+Math.max(0,Math.min(9,band|0)),x,y)}catch(e){bad('เสียงเครื่องวิน',e)}};
 const engOff=()=>{try{const b=BKS();if(b&&b.rxEng)b.rxEng(GH,'bkx')}catch(e){}GH.x=NaN;GH.y=NaN};
 const tx=band=>{const now=Date.now();if((band!==RD.sb&&now-RD.sT>=250)||now-RD.sT>=900){RD.sb=band;RD.sT=now;RD.sent=1;act('bk'+RD.bt+band)}};/* คนรอบตัวได้ยินเสียงเครื่องที่ตำแหน่งของเจ้า (รหัสเดียวกับรถของระบบรถ) */
 const txOff=()=>{if(RD.sent){RD.sent=0;RD.sb=-1;act('bkx')}};
 const horn=()=>{try{const T=btOf();if(T&&T.hn&&typeof HOOK.sndAt==='function')HOOK.sndAt(T.hn,RD.gx,RD.gy,45,.55);if(cheb(RD.gx,RD.gy)<=3)act(T.hp||'mwthorn')/* รอบ 228: แตรของรถวินคันนั้น */}catch(e){bad('แตรวิน',e)}};
 const warm=()=>{try{const U=window.__AUDIO,T=btOf();if(U&&U.knWant&&T)[T.E,T.hn].forEach(f=>{if(f)U.knWant(f,1)})}catch(e){}};
 const clear=()=>{txOff();engOff();RD=R0()};
 const goLeave=(back,ms)=>{/* ms = จอดอยู่อีกกี่มิลลิวินาทีก่อนขี่ออกไป */const now=Date.now(),bt=RD.bt,gx=RD.gx,gy=RD.gy;txOff();RD=R0();if(!Number.isFinite(gx)||!Number.isFinite(gy)){engOff();return}Object.assign(RD,{ph:'leave',bt,lp:back||[],li:0,lT:now+(ms>0?ms:1200),gx,gy,t0:now})};/* คนขับขี่ออกไป เสียงเครื่องค่อยๆ ไกลออก */
 /* ---------- เรียกวิน: เลือกที่หมาย คิดค่าโดยสาร ยืนยัน ---------- */
 const rideMenu=()=>{try{const why=cant();if(why){close();tell(why);return false}const L=dests();if(!L.length){close();tell('ไม่มีที่หมายไกลพอ เดินไปได้เลย');return false}
   menu('เลือกที่หมาย',L.map(w=>({t:lab(w.n)+' อยู่'+dirTxt(w.x,w.y),w})).concat([{t:'ค่าโดยสาร',a:'rate'},{t:'กลับ',a:'back'}]),
    {mw:'phride',ent:x=>{if(!x)return;if(x.a==='rate')return MW.read('ค่าโดยสารวิน',RATE,'phread',rideMenu);if(x.a==='back')return open(1);if(x.w)quote(x.w)}});return true}catch(e){bad('เมนูเรียกวิน',e);return false}};
 const fre=()=>{try{return !!(HOOK.jdPass&&HOOK.jdPass('trv')>0)}catch(e){return false}};/* รอบ 294 สิทธิ์เดินทางฟรี */
 const quote=w=>{try{const why=cant();if(why){close();tell(why);return false}
   const L=route(S.x,S.y,w.x,w.y);if(!L||!L.length){tell('หาเส้นทางไป'+lab(w.n)+'ไม่ได้ เลือกที่หมายอื่น',1);return false}
   const r=prefix(S.x,S.y,L),rest=L.length-r.n;
   if(r.n<MINRIDE){tell(rest>0?'รถไปไม่ถึง'+lab(w.n)+' เดินไปเอง':lab(w.n)+'อยู่ใกล้แค่ '+r.n+' ก้าว',1);return false}
   const q={w,dn:lab(w.n),path:L.slice(0,r.n),m:r.n,rest,fare:fare(r.n),sx:S.x,sy:S.y};
   const t='ยืนยัน ไป'+q.dn+' '+q.m+' เมตร '+(fre()?'ฟรี':q.fare+' บาท')+(rest>0?' แล้วเดินต่อ '+rest+' ก้าว':'');
   menu('เรียกวิน',[{t,a:'ok'},{t:'ค่าโดยสาร',a:'rate'},{t:'กลับ',a:'back'}],
    {mw:'phok',ent:x=>{if(!x)return;if(x.a==='rate')return MW.read('ค่าโดยสารวิน',RATE,'phread',()=>quote(w));if(x.a==='back')return rideMenu();if(x.a==='ok')book(q)}});return true}catch(e){bad('คิดค่าโดยสาร',e);return false}};
 const book=q=>{try{close();const why=cant();if(why){tell(why);return false}
   if(!q||!Array.isArray(q.path)||q.path.length<MINRIDE||q.sx!==S.x||q.sy!==S.y){tell('คุณขยับที่แล้ว เรียกใหม่อีกครั้ง');return false}
   const c=cash();if(!fre()&&(c===null||c<q.fare)){tell('เงินสดไม่พอค่าโดยสาร '+q.fare+' บาท '+cashNow());return false}
   const now=Date.now();RD=R0();Object.assign(RD,{ph:'find',t0:now,w:q.w,dn:q.dn,path:q.path.slice(),m:q.m,rest:q.rest,fare:q.fare,px:S.x,py:S.y,drv:DRV[Math.floor(Math.random()*DRV.length)],no:1+Math.floor(Math.random()*40),bt:Math.random()<.25?1:0,tF:now+rnd(FINDMS[0],FINDMS[1])});
   P.n++;fx('mwphtap',0,.3);want();warm();
   tell('เรียกวินไป'+q.dn+'แล้ว '+(fre()?'ฟรี':q.fare+' บาท')+' รออยู่ตรงนี้');return true}catch(e){bad('เรียกวิน',e);return false}};
 const cancel=why=>{try{const ph=RD.ph;if(!ph||ph==='ride'||ph==='leave')return false;P.canc++;
   if(ph==='come'||ph==='wait'){const back=[];for(let i=RD.ci-1;i>=0&&back.length<40;i--)back.push((RD.cp[i]+4)%8);goLeave(back)}else clear();
   if(why)tell(why);return true}catch(e){bad('ยกเลิกวิน',e);clear();return false}};
 /* ---------- ลูปของเที่ยวรถ (ทุก 60 มิลลิวินาที) ---------- */
 const findTick=now=>{if(now<RD.tF)return;const W0=Wd(),sx=W0.X0+STAND[0],sy=W0.Y0+STAND[1],cp=route(sx,sy,RD.px,RD.py);
  if(!cp){P.canc++;clear();tell('ตอนนี้ไม่มีวินว่างในย่านนี้ ลองเรียกใหม่อีกครั้ง ไม่คิดเงิน');return}
  RD.cp=cp.slice(0,Math.max(0,cp.length-1));RD.ci=0;RD.cT=now;RD.gx=sx;RD.gy=sy;RD.ph='come';RD.eT=0;
  note();
  tell(RD.drv+'กำลังมา อีก '+Math.max(3,Math.round(RD.cp.length*FAST/1000))+' วินาที')};
 const comeTick=now=>{const n=RD.cp.length,k=Math.min(n,Math.floor((now-RD.cT)/FAST));while(RD.ci<k){const d=RD.cp[RD.ci++];RD.gx+=DX[d];RD.gy+=DY[d]}
  const left=n-RD.ci;if(now-RD.eT>=400){RD.eT=now;engAt(left<6?2:5)}
  if(!RD.near&&n>25&&left<=15&&left>0){RD.near=1;tell('วินใกล้ถึงแล้ว เสียงเครื่องมาทาง'+dirOnly(RD.gx,RD.gy))}
  if(RD.ci>=n){RD.ph='wait';RD.wT=now;RD.rem=0;RD.eT=now;engAt(0);horn();
   tell(RD.drv+'มาแล้ว อยู่'+dirTxt(RD.gx,RD.gy)+(cheb(RD.gx,RD.gy)<=2?MW.hint('win',how9('กด Enter ขึ้นรถ','แตะปุ่ม โต้ตอบ ขึ้นรถ')):''));MW.vo('mar',{x:RD.gx,y:RD.gy})}};
 const waitTick=now=>{const d=cheb(RD.gx,RD.gy);if(now-RD.eT>=600){RD.eT=now;engAt(0);if(d<=3&&!indoor())tx(0);else txOff()}
  const el=now-RD.wT;if(!RD.rem&&el>WAITMAX/2){RD.rem=1;tell('วินรออยู่'+dirTxt(RD.gx,RD.gy)+' อีก '+Math.round((WAITMAX-el)/1000)+' วินาทีจะไป');MW.vo('mwt',{x:RD.gx,y:RD.gy})}
  if(el>WAITMAX)cancel('วินรอนานเกินไป ยกเลิกแล้ว ไม่คิดเงิน')};
 const board=()=>{try{if(RD.ph!=='wait'){tell(rideTxt()||'ยังไม่ได้เรียกวิน');return false}
   if(indoor()){tell('คุณอยู่ในอาคาร ออกไปหารถข้างนอกก่อน');return false}
   if(cheb(RD.gx,RD.gy)>2){tell('วินรออยู่'+dirTxt(RD.gx,RD.gy));return false}
   const L9=LF(),bz=L9&&L9.busy?L9.busy():'';if(bz){tell(bz+' ลุกก่อนจึงขึ้นรถได้');return false}
   const b=BKS();if(b&&b.B&&(b.B.on||b.B.has)){cancel('มีรถของบริษัทอยู่แล้ว วินยกเลิก ไม่คิดเงิน');return false}
   const c=cash();if(!fre()&&(c===null||c<RD.fare)){cancel('เงินสดไม่พอค่าโดยสาร '+RD.fare+' บาท คนขับจึงยกเลิกเที่ยวนี้');return false}
   close();try{posAllow();S.x=RD.px;S.y=RD.py;posNote()}catch(e){bad('ขึ้นซ้อนท้าย',e)}walk=false;
   RD.ph='ride';RD.ri=0;RD.T=Date.now()+1800;RD.w0=0;RD.band=1;RD.gx=S.x;RD.gy=S.y;RD.eT=0;P.escT=0;
   fx('mwstrap');act('mwrdon');
   tell('ขึ้นซ้อนท้ายแล้ว ไป'+RD.dn+' '+RD.m+' เมตร');MW.vo('mon');return true}catch(e){bad('ขึ้นรถ',e);return false}};
 /* ลงจากรถ: amt ค่าโดยสารที่ต้องจ่าย head ประโยคเปิด far บอกทิศของที่หมายที่ยังไปไม่ถึง */
 const finish=(amt,head,far)=>{try{const r=RD,ST=STM();let paid=0,ok=false;amt=fre()?0:Math.max(0,Math.floor(+amt||0));
   if(ST&&ST.has())ok=ST.tx(d=>{paid=Math.min(d.cash,amt);ST.why('mride,'+amt);d.cash-=paid;d.rdN=Math.min(1e9,(+d.rdN||0)+1);d.rdB=Math.min(1e12,(+d.rdB||0)+paid)},true);
   if(!ok)paid=0;P.done++;fx('mwstrap',.2);if(paid>0){fx('mwwallet',1.1);cashFx(paid,1.6);act('mwrdpay')}/* รอบ 220: 20 บาทขึ้นไปมีเสียงแบงก์ เศษเป็นเสียงเหรียญ */
   let t=head+(paid>0?' จ่าย '+paid+' บาท'+(paid<amt?' เงินไม่พอ คนขับยอมให้':''):' ไม่คิดเงิน');
   if(far&&r.w&&cheb(r.w.x,r.w.y)>1)t+=' '+r.dn+'อยู่'+dirTxt(r.w.x,r.w.y);
   const back=[];for(let i=r.ri-1;i>=0&&back.length<40;i--)back.push((r.path[i]+4)%8);const gx=RD.gx,gy=RD.gy;goLeave(back,3600);/* รอบ 319: รอรับเงินและกล่าวขอบคุณก่อนขี่ออกไป เดิมออกตัวตั้งแต่ยังไม่ได้หยิบเงิน */tell(t);MW.vo('mof',{x:Number.isFinite(gx)?gx:S.x,y:Number.isFinite(gy)?gy:S.y});return true}catch(e){bad('ลงจากรถ',e);clear();return false}};
 const arrive=()=>finish(RD.fare,'ถึง'+(RD.rest>0?(whereTxt(S.x,S.y)||'จุดที่รถส่งได้'):RD.dn)+'แล้ว',RD.rest>0);
 const stopHere=()=>{if(RD.ph!=='ride')return false;return finish(RD.fare,'คนขับจอดให้ตรงนี้ตามที่คุณขอ',true)};
 const dropHere=why=>{if(RD.ph!=='ride')return false;return finish(RD.ri<5?0:Math.min(RD.fare,fare(RD.ri)),(why?why+' ':'')+'คนขับขอส่งคุณตรงนี้',true)};
 const rideTick=now=>{if(indoor()){dropHere('');return}
  if(typeof walk!=='undefined'&&walk){walk=false;if(now-P.sayT>4000){P.sayT=now;tell('คุณนั่งซ้อนท้ายวินอยู่ เดินอัตโนมัติไม่ได้')}}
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
  if(now-RD.lT>LEAVEMS)clear()};
 const drive=()=>{try{const now=Date.now();
   if(P.scr&&!(typeof mode!=='undefined'&&mode==='menu'&&mn&&/^ph/.test(String(mn.mw||'')))&&!(MW.sys.tiktok&&MW.sys.tiktok.busy())){P.scr=0;if(MW.inMw)fx('mwphlk')}/* เมนูโทรศัพท์ปิดแล้ว (ไม่ว่าปิดทางไหน) = ล็อกหน้าจอ */
   const ph=RD.ph;if(!ph)return;if(!MW.in1){clear();return}/* รอบ 238: วินอยู่ในย่านรื่นรมย์เท่านั้น */
   if(ph==='find')findTick(now);else if(ph==='come')comeTick(now);else if(ph==='wait')waitTick(now);else if(ph==='ride')rideTick(now);else if(ph==='leave')leaveTick(now);else clear()}catch(e){bad('ลูปวิน',e);try{clear()}catch(x){}}};
 /* ---------- ปุ่มตอนวินมาจอดรอ และตอนนั่งซ้อนท้าย (ตัวกั้นคำสั่งของร่างถามก่อน) ---------- */
 const MOVE={fwd:1,back:1,left:1,right:1,go:1,enter:1};
 const key=a=>{try{if(!MW.inMw)return false;const ph=RD.ph;
   if(ph==='ride'){if(a==='esc'){const now=Date.now();if(P.escT&&now-P.escT<=ESCMS){P.escT=0;stopHere()}else{P.escT=now;tell('กด Esc อีกครั้งเพื่อลงตรงนี้ '+(fre()?'ฟรี':'จ่ายเต็ม '+RD.fare+' บาท'))}return true}
    if(MOVE[a]){const now=Date.now();if(now-P.sayT>2500){P.sayT=now;tell(rideTxt()+MW.hint('winoff',how9('ขอลงกด Esc 2 ครั้ง','ขอลงแตะปุ่ม ขอลงจากรถตรงนี้')))}return true}return false}
   if(ph==='wait'&&a==='enter'&&!indoor()&&cheb(RD.gx,RD.gy)<=2){board();return true}return false}catch(e){bad('ปุ่มตอนนั่งวิน',e);return false}};
 /* ---------- แอปไรเดอร์ส่งอาหาร ---------- */
 const how9=(pc,mob)=>{try{return isMob?mob:pc}catch(e){return pc}};/* รอบ 266: บอกปุ่มให้ตรงกับเครื่องที่เล่น การกระทำหนึ่งอย่างมีที่เดียวบนแต่ละเครื่อง */
 const jk=()=>{try{const J9=JB();return J9&&J9.J?J9.J.k:''}catch(e){return ''}};
 const crOn=()=>{try{const C=CRS(),F=MW.sys.cafe;return !!(C&&C.on&&C.on())||!!(F&&F.on&&F.on())}catch(e){return false}};/* รอบ 221: กะบาริสต้าร้านกาแฟนับเป็นงานอื่นด้วย */
 const gap=()=>{try{const J9=JB();if(J9&&J9.delGap){const g=+J9.delGap();if(g>0)return g}}catch(e){}return 60000};
 const ordTxt=o=>!o?'ออเดอร์ส่งของ':'ส่ง'+o.lab+(o.soi?' ซอย '+o.soi:'')+' '+o.m+' เมตร ได้ '+o.pay+' บาท';
 const ringI=()=>{try{const ST=STM(),v=ST&&ST.has()?ST.get('phR'):0;return Number.isInteger(v)&&v>=0&&v<RINGS?v:0}catch(e){return 0}};
 /* รอบ 220: โหมดสั่น (ช่อง phR เท่ากับ RINGS) โทรศัพท์สั่นแทนเสียงเรียกเข้าและเสียงแจ้งเตือน ไฟล์ที่ 1 ตอนถืออยู่ (หน้าจอเปิด) ไฟล์ที่ 2 ตอนอยู่ในกระเป๋า */
 const ringM=()=>{try{const ST=STM(),v=ST&&ST.has()?ST.get('phR'):0;return Number.isInteger(v)&&v>=0&&v<=RINGS?v:0}catch(e){return 0}};
 const vibOn=()=>ringM()===RINGS;
 const vib=()=>{P.vib=(P.vib||0)+1;fxi('mwphvib',P.scr?1:2);act('mwphvib')};
 /* รอบ 312: เสียงเรียกเข้าจากร้านหยก (HOOK.jg) ต่อท้าย 3 แบบเดิมในแถวเดิม เลขแบบ 0 ถึง 2 เดิม RINGS สั่น 11 ถึง 13 จากร้านหยก ช่อง phR ยังรับเฉพาะเลขเดิม แบบจากร้านหยกจำใน S.jg */
 const jR=()=>{try{return HOOK.jg?HOOK.jg.ring():0}catch(e){return 0}},rgNow=()=>vibOn()?RINGS:jR()?10+jR():ringI(),rgL=()=>{const L=[];for(let i=0;i<RINGS;i++)L.push(i);try{if(HOOK.jg)HOOK.jg.rings().forEach(i=>L.push(10+i))}catch(e){}L.push(RINGS);return L},rgT=n=>n===RINGS?'แบบสั่น':n>10?HOOK.jg.ringN(n-10):'แบบที่ '+(n+1);
 const ringSet=n=>{try{const ST=STM(),j=n>10?n-10:0;if(!ST||!ST.has()||!rgL().includes(n)||!ST.set('phR',j?0:n))return false;if(HOOK.jg)HOOK.jg.ringPut(j);return true}catch(e){bad('เปลี่ยนเสียงเรียกเข้า',e);return false}};
 const ring=()=>{if(vibOn())vib();else if(!(jR()&&HOOK.jg.ringPlay())){fxi('mwphring',ringI()+1);act('mwphring')}};
 const note=()=>{if(vibOn())vib();else{fx('mwphnote');act('mwphnote')}};
 const dlOk=()=>{try{const J9=JB();return !!(J9&&J9.delOk&&J9.delOk())}catch(e){return false}};/* รอบ 384 (กฎเหล็กข้อ 60): เมืองที่ยืนอยู่มีงานส่งอาหาร ออเดอร์อยู่กับเมืองที่เด้ง (O.z) */
 const rdTxt=()=>jk()==='del'?'กำลังส่งของอยู่':O.acc?'รับออเดอร์ไว้แล้ว รอไปรับถุงที่ร้าน':O.off?'มีออเดอร์รอกดรับ':O.on?'เปิดรับงานอยู่ รอออเดอร์':'ปิดรับงานอยู่';
 const online=()=>{try{if(!MW.inMw)return false;if(!dlOk()){tell('ที่นี่ไม่มีงานส่งอาหาร ไปเมืองที่มีร้านสะดวกซื้อก่อน');return false}if(DV.on){tell('ปิดรับงานขับรถก่อน');return false}/* รอบ 245 */if(O.on){tell('เปิดรับงานอยู่แล้ว');return false}
   if(busyR()){tell('เรียกวินไว้อยู่ ให้จบเที่ยวก่อน');return false}
   const k=jk();if((k&&k!=='del')||crOn()){tell('มีงานอื่นค้างอยู่ กด G ดูงาน');return false}
   const L9=LF(),why=L9&&L9.canDo?L9.canDo():'';if(why){tell(why);return false}
   const now=Date.now();O.on=1;O.z=MW.zid;O.t0=now;O.off=null;O.acc=null;O.miss=0;O.ret=0;O.next=now+rnd(FIRST[0],FIRST[1]);want();fx('mwphtap',0,.3);
   tell('เปิดรับงานส่งอาหารแล้ว'+(indoor()?' มอเตอร์ไซค์รออยู่ข้างนอก':''));return true}catch(e){bad('เปิดรับงาน',e);return false}};
 const offline=why=>{try{if(!O.on&&!O.off&&!O.acc)return false;O.on=0;O.off=null;O.acc=null;O.miss=0;let had=false;
   const b=BKS();if(jk()==='del')O.ret=1;else if(b&&b.B&&b.B.has){had=true;b.B.lastDel=0;b.ret((why?why+' ':'')+'ปิดรับงานไรเดอร์แล้ว คืนรถมอเตอร์ไซค์ให้บริษัท')}
   if(!had)tell((why?why+' ':'')+'ปิดรับงานส่งอาหารแล้ว'+(O.ret?' ส่งงานนี้ให้เสร็จแล้วค่อยคืนรถ':''));return true}catch(e){bad('ปิดรับงาน',e);return false}};
 const accept=()=>{try{if(!O.off){tell('ไม่มีออเดอร์รอกดรับ');return false}
   if(jk()||crOn()){O.off=null;tell('คุณมีงานค้างอยู่ รับออเดอร์นี้ไม่ได้');return false}
   const o=O.off.o,J9=JB();if(!o||(J9&&J9.ordOk&&!J9.ordOk(o))){O.off=null;O.next=Date.now()+5000;tell('ออเดอร์นี้ถูกยกเลิกไปแล้ว รอออเดอร์ใหม่');return false}
   const now=Date.now();O.acc={o,by:now+PICKMS};O.off=null;O.miss=0;fx('mwphtap',0,.3);
   tell('รับออเดอร์แล้ว ไปเอาถุงที่ร้านสะดวกซื้อใน '+Math.round(PICKMS/60000)+' นาที'+(inStore()?'':MW.hint('odgo',how9('กด C แล้ว Enter เดินไปเอง','แตะปุ่ม เดินไปรับของ'))));return true}catch(e){bad('รับออเดอร์',e);return false}};
 const decline=()=>{if(!O.off)return false;O.off=null;O.next=Date.now()+gap();tell('ไม่รับออเดอร์นี้ รอออเดอร์ถัดไป');return true};
 const dropAcc=()=>{if(!O.acc)return false;O.acc=null;O.next=Date.now()+gap();tell('ยกเลิกออเดอร์ที่รับไว้แล้ว ร้านส่งให้ไรเดอร์คนอื่น');return true};
 const accOrd=()=>O.acc?O.acc.o:null;
 const picked=()=>{O.acc=null;O.n++;O.next=0};/* รับถุงที่ป้ายในร้านแล้ว งานส่งของเริ่ม (jobSystem.js) */
 const goStore=()=>{try{const W0=Wd(),p=W0&&W0.jpt('mwjob');if(!p){tell('หาป้ายรับสมัครงานในร้านไม่พบ');return false}close();goal=p;walk=true;
   const b=BKS();if(!(b&&b.on&&b.on()))tell('เดินไปร้านสะดวกซื้อ');return true}catch(e){bad('ไปรับของที่ร้าน',e);return false}};
 const orderTick=now=>{try{const b=BKS(),k=jk();
   if(O.ret&&k!=='del'){O.ret=0;if(!O.on&&b&&b.B&&b.B.has){b.B.lastDel=0;b.ret('งานส่งของจบแล้ว และคุณปิดรับงานไว้ คืนรถมอเตอร์ไซค์ให้บริษัท')}}
   if(!O.on)return;
   if(!O.z)O.z=MW.zid;if(O.z!==MW.zid){if(!dlOk()){if(k==='del'||MW.aboard())return;offline('ที่นี่ไม่มีงานส่งอาหาร');return}if(O.off||O.acc)tell('ออกจากเมืองที่รับออเดอร์ไว้ ออเดอร์ถูกยกเลิก');O.z=MW.zid;O.off=null;O.acc=null;O.next=now+gap()}/* รอบ 384: ข้ามเมืองแล้วรับงานของเมืองใหม่ต่อได้ */
   if((k&&k!=='del')||crOn()){offline('คุณไปทำงานอื่น');return}
   if(k==='del'){O.off=null;O.acc=null;return}
   if(b&&b.B&&b.B.quit){offline('คุณคืนรถให้บริษัทแล้ว');return}
   if(O.acc){if(now>O.acc.by){O.acc=null;O.next=now+gap();note();tell('ไปรับของช้า ออเดอร์ถูกยกเลิก')}return}
   if(O.off){if(now>O.off.exp){O.off=null;O.miss++;O.next=now+gap();if(O.miss>=MISSMAX)offline('คุณไม่ได้กดรับ '+MISSMAX+' ออเดอร์ติดกัน');else tell('หมดเวลารับออเดอร์')}return}
   const J9=JB();if(now<O.next||now<(J9&&J9.J?+J9.J.nextOrd||0:0))return;
   const L9=LF(),why=L9&&L9.canDo?L9.canDo():'';if(why){offline(why);return}
   if(L9&&L9.busy&&L9.busy()){O.next=now+5000;return}/* นั่งพักหรือออกกำลังกายอยู่ ออเดอร์ยังไม่เด้ง */
   if(typeof mode!=='undefined'&&mode!=='play'){O.next=now+2000;return}/* เปิดเมนูอยู่ ยังไม่เด้งออเดอร์ทับ */
   const o=J9&&J9.delOrder?J9.delOrder():null;if(!o){O.next=now+10000;return}
   O.off={o,exp:now+OFFERMS};ring();try{renderMob()}catch(e){}
   tell('ออเดอร์ใหม่ '+ordTxt(o)+MW.hint('odok',how9('กด C แล้ว Enter รับ','แตะปุ่ม รับออเดอร์')))}catch(e){bad('ลูปแอปไรเดอร์',e)}};
 const rdMenu=()=>{try{const it=[],k=jk(),now=Date.now();
   if(k==='del')it.push({t:'คุณกำลังส่งของอยู่ กด G ฟังที่หมายและเดินอัตโนมัติ',a:'i'});
   else if(O.off)it.push({t:'ออเดอร์รอกดรับ '+ordTxt(O.off.o)+' เหลือ '+Math.max(0,Math.ceil((O.off.exp-now)/1000))+' วินาที',a:'i'});
   else if(O.acc)it.push({t:'ออเดอร์ที่รับไว้ '+ordTxt(O.acc.o)+' เหลือ '+mmss(O.acc.by-now),a:'i'},{t:'ยกเลิกออเดอร์ที่รับไว้',a:'cx'});
   else if(O.on)it.push({t:'เปิดรับงานอยู่ ยังไม่มีออเดอร์ โทรศัพท์จะดังเมื่อมีออเดอร์',a:'i'});
   it.push(O.on?{t:'ปิดรับงาน เลิกงานไรเดอร์ คืนรถให้บริษัท',a:'off'}:{t:'เปิดรับงาน เริ่มงานไรเดอร์ส่งอาหาร บริษัทให้ยืมรถมอเตอร์ไซค์',a:'on'},{t:'ฟังวิธีทำงานและค่าส่ง',a:'how'},{t:'กลับหน้าโทรศัพท์',a:'back'});
   menu('แอปไรเดอร์ส่งอาหาร',it,{mw:'phrd',ent:x=>{if(!x)return;const a=x.a;if(a==='i')return tell(x.t,1);if(a==='how')return MW.read('วิธีส่งอาหาร',howRd(),'phread',rdMenu);if(a==='back')return open(1);
     close();if(a==='cx')dropAcc();else if(a==='off')offline('');else if(a==='on')online()}});return true}catch(e){bad('แอปไรเดอร์',e);return false}};
 /* ---------- รอบ 245 แอปงานขับรถ (ผู้บงการสั่ง 19 ธ.ค. 2569 13:18 "เพิ่มอาชีพขับรถ" 13:42 "แยกงานตามประเภทรถ รถบรรทุกขนของ รถอื่นๆ จัดประเภทให้ทำ") ----------
    งานตามชนิดรถเช่าที่นั่งขับ: รถเก๋งเล็ก รถเก๋งขนาดกลาง รถหรู = รับส่งผู้โดยสาร / รถตู้ = รับส่งผู้โดยสารเป็นกลุ่ม / รถบรรทุกหกล้อ = ขนของ (คนงานยกขึ้นลง) / รถสปอร์ต 2 ประตู = ส่งพัสดุและเอกสารด่วน
    คัดลอกโครงจากแอปไรเดอร์ข้างบน (เปิดปิดรับงาน งานเด้งพร้อมเสียงเรียกเข้า กดรับภายใน 30 วินาที ไม่กดรับ 3 งานติดกันแอปปิดรับงานให้ ไปรับช้าเกิน 5 นาทีงานถูกยกเลิก)
    ใช้ของเดิมทั้งหมด: รถเช่าของ carSystem.js (นั่งที่คนขับ drv ขับอัตโนมัติ autoGo เส้นทาง rte ตารางรถ CT ผู้โดยสารจริง PAX) ที่หมายจาก dests และเส้นทาง route ของแอปเรียกวิน
      เสียงประตูรถ r_lncdo_1 r_lncdc_1 กับรหัสคนรอบตัวได้ยิน mwrcdo mwrcdc ของระบบรถ เสียงยกลังสินค้า mwcrate และกล่องพัสดุ mwparcel ของอาชีพในร้าน (คนรอบตัวได้ยินผ่านรหัสเดิม mwjbox) เสียงเงินสด cashFx ตัวจ่ายเงิน payOut ของ jobSystem.js
      ไม่มีไฟล์เสียงใหม่ ไม่มีช่องเซฟใหม่ งานอยู่ในหน่วยความจำของเครื่อง เขียนใหม่เฉพาะขั้นรับและส่ง (ผู้โดยสารขึ้นลง ยกของขึ้นลง) เพราะในเกมยังไม่มี
    ค่าโดยสาร (คน): ประกาศกระทรวงคมนาคม เรื่อง กำหนดอัตราค่าจ้างบรรทุกคนโดยสารและค่าบริการอื่นสำหรับรถยนต์รับจ้างผ่านระบบอิเล็กทรอนิกส์ พ.ศ. 2564 (ราชกิจจานุเบกษา 12 พ.ย. 2564)
      รถขนาดเล็ก 2 กิโลเมตรแรก 40 ถึง 45 บาท ต่อไปกิโลเมตรละ 6 ถึง 10 บาท / ขนาดกลาง 45 ถึง 50 บาท กิโลเมตรละ 7 ถึง 12 บาท / ขนาดใหญ่ 100 ถึง 150 บาท กิโลเมตรละ 12 ถึง 16 บาท
      เกมใช้ราคาต่ำสุดของช่วง ประกาศไม่ได้ให้นิยามขนาดรถ เกมจัดเอง: รถเก๋งเล็กเป็นขนาดเล็ก รถเก๋งขนาดกลางและรถหรูเป็นขนาดกลาง รถตู้เป็นขนาดใหญ่ ราคาเป็นต่อคัน ไม่ใช่ต่อคน
    ค่าขนส่ง (ของ): ราคาที่เกมตั้ง บอกผู้เล่นตรงๆ อ้างอิงราคาเริ่มต้นจริงของรถหกล้อเรียกผ่านแอปขนส่งในกรุงเทพและปริมณฑล 1,950 บาท (รวมคนขับ น้ำมัน และขนขึ้นลง สำหรับเที่ยวไกล)
      งานในย่านระยะไม่ถึง 2 กิโลเมตร เกมตั้ง 350 ถึง 550 บาทตามของ เกิน 1 กิโลเมตรบวกกิโลเมตรละ 50 บาท / พัสดุด่วนด้วยรถยนต์ เกมตั้ง 60 ถึง 90 บาท เกิน 1 กิโลเมตรบวกกิโลเมตรละ 10 บาท
    งานเข้าห่างกัน 20 ถึง 60 วินาที รถตู้และรถบรรทุกงานเข้าช้ากว่า 2.5 เท่า (เกมตั้ง) ราคาคิดตอนงานเด้งจากเส้นทางจริงแล้วไม่เปลี่ยน คนขับได้เต็ม เกมไม่หักส่วนแบ่งของแอป ผู้จ้างจ่ายเงินสด */
 const DVK={eco:'pax',mid:'pax',lux:'pax',van:'grp',trk:'cargo',spt:'parcel',bus:'grp',pkp:'cargo',suv:'pax',rig:'cargo',dmp:'cargo',v8p:'cargo',mus:'pax',sup:'parcel',por:'parcel',ast:'pax',tun:'pax'};/* รอบ 402: รถรุ่นใหม่ทุกคันมีงาน *//* รอบ 249: รถบัสเล็กรับส่งผู้โดยสารเป็นกลุ่มใหญ่ 8 ถึง 29 คน รถกระบะขนของชิ้นใหญ่ (ตาราง CARGOP) รถอเนกประสงค์ 7 ที่นั่งรับส่งผู้โดยสาร ค่าโดยสารใช้ช่วงรถขนาดใหญ่ของประกาศ รถบัสเล็กใหญ่กว่ารถตู้จึงใช้ราคาสูงสุดของช่วง */
 const DVW={pax:['รับส่งผู้โดยสาร','ผู้โดยสาร'],grp:['รับส่งผู้โดยสารเป็นกลุ่ม','ผู้โดยสาร'],cargo:['ขนของ','ของ'],parcel:['ส่งพัสดุและเอกสารด่วน','พัสดุ']};
 const DVF={eco:[40,6,'ขนาดเล็ก'],mid:[45,7,'ขนาดกลาง'],lux:[45,7,'ขนาดกลาง'],van:[100,12,'ขนาดใหญ่'],bus:[150,16,'ขนาดใหญ่'],suv:[100,12,'ขนาดใหญ่'],mus:[45,7,'ขนาดกลาง'],ast:[50,12,'ขนาดกลาง'],tun:[45,7,'ขนาดกลาง']};
 const CARGO=[['น้ำดื่มแพ็ก 60 แพ็ก',350],['ลังผลไม้ 40 ลัง',380],['ข้าวสารกระสอบ 30 กระสอบ',400],['ปูนซีเมนต์ 40 ถุง',420],['ตู้เย็นกับเครื่องซักผ้า 4 เครื่อง',450],['เฟอร์นิเจอร์ย้ายห้อง 1 ห้อง',550]];
 const CARGOP=[['ตู้เย็น 1 เครื่อง',180],['ที่นอน 2 หลัง',160],['ต้นไม้กระถางใหญ่ 10 กระถาง',200],['โต๊ะกับเก้าอี้ 1 ชุด',170],['น้ำแข็ง 10 กระสอบ',150],['ลังผัก 20 ลัง',190]];/* รอบ 249: ของของรถกระบะ ราคาที่เกมตั้งราวครึ่งหนึ่งของรถหกล้อตามขนาดของ เกิน 1 กิโลเมตรบวกกิโลเมตรละ 25 บาท */
 /* รอบ 402 (ผู้บงการสั่ง 2 ม.ค. 2570 14:30 "ยิ่งรถบรรทุกยิ่งใส่ของได้เยอะ แล้วก็วิ่งได้รับเงินเยอะ"): ของและค่าขนส่งตามขนาดรถ [รายการ บาทต่อกิโลเมตรที่เกิน] น้ำหนักตามที่รถชนิดนั้นบรรทุกได้จริง สิบล้อราว 15 ตัน รถพ่วงราว 25 ตัน ราคาที่เกมตั้ง */
 const CARGOV=[['มอเตอร์ไซค์ 2 คัน',240],['ปูนซีเมนต์ 20 ถุง',220],['เครื่องเสียงงานวัด 1 ชุด',290],['ไม้แปรรูป 1 กอง',250],['ตู้แช่น้ำแข็ง 2 ตู้',270]];
 const CARGOD=[['ทราย 10 คิว',650],['หินคลุก 9 คิว',700],['ดินถม 10 คิว',600],['ยางมะตอย 12 ตัน',850],['อิฐบล็อก 1,500 ก้อน',750],['มันสำปะหลัง 15 ตัน',800]];
 const CARGOR=[['ตู้คอนเทนเนอร์ 1 ตู้',1500],['ข้าวสาร 500 กระสอบ',1250],['ปูนซีเมนต์ 500 ถุง',1200],['มอเตอร์ไซค์ใหม่ 40 คัน',1450],['น้ำดื่ม 2,000 แพ็ก',1100],['เหล็กเส้น 25 ตัน',1400]];
 const CGT={trk:[CARGO,50],pkp:[CARGOP,25],v8p:[CARGOV,30],dmp:[CARGOD,90],rig:[CARGOR,160]};
 const PARC=[['ซองเอกสารด่วน',60],['กล่องพัสดุ 2 กล่อง',80],['เค้กวันเกิด 1 ปอนด์',70],['ช่อดอกไม้',70],['โน้ตบุ๊กที่ซ่อมเสร็จแล้ว',90]];
 const fareCar=(k,m)=>{const f=DVF[k];if(!f)return 0;m=Math.max(1,Math.ceil(+m||0));return f[0]+(m>2000?f[1]*Math.ceil((Math.min(m,20000)-2000)/1000):0)};
 const fareGood=(base,per,m,hop)=>{hop=Math.max(0,Math.min(36,Math.floor(+hop||0)));if(hop)return base*(1+hop);m=Math.max(1,Math.ceil(+m||0));return base+(m>1000?per*Math.ceil((Math.min(m,20000)-1000)/1000):0)};/* รอบ 390 (ผู้บงการสั่ง 2 ม.ค. 2570 00:59 "แผนที่นี้ได้ 400 แผนที่ต่อไปได้เป็น 800 ... ไปอีกแผนที่นึงก็ได้เพิ่มอีก"): ส่งของข้ามแผนที่ ข้ามหนึ่งแผนที่ได้เพิ่มหนึ่งเท่าของราคาตั้งต้น 400 800 1,200 1,600 2,000 ในแผนที่เดียวกันคิดตามกิโลเมตรเหมือนเดิม */
 const PXN=['คุณแอน','คุณบี','คุณนุ่น','คุณต่าย','คุณมิว','คุณปอนด์','คุณกิ๊ฟ','คุณเจน','คุณโบ๊ท','คุณป้าศรี','คุณลุงมานพ','คุณน้าแดง'];
 const DVOFF=30000,DVPICK=300000,DVARR=30,DVLEFT=120000,DVGAP=[20000,60000],DVMIN=80,DVMAX=600,DVSTOP=.3,DVLOAD=20000,DVUNL=15000,DVPCL=5000;/* รอบ 368: ส่งพัสดุ เปิดท้าย ยกของ ปิดท้าย 5 วินาที */
 const DV={on:0,next:0,off:null,acc:null,miss:0,n:0,got:0,out:0,bd:0,lf:0,err:0,idn:0,far:-1};/* far ชุดทดสอบบังคับ 1 ข้ามเมือง 0 ในเมือง */
 const DVHOW=['นั่งที่คนขับ กด C เลือก แอปงานขับรถ แล้ว เปิดรับงาน','งานไปได้ทุกเมืองที่ถนนถึงกัน ขับข้ามเมืองงานไม่หลุด','คนฝากของยืนรอที่จุดรับ คนรับของยืนรอที่จุดส่ง','รถเก๋ง รถหรู รถอเนกประสงค์ รับผู้โดยสาร','รถตู้ รถบัสเล็ก รับผู้โดยสารเป็นกลุ่ม','รถบรรทุก รถกระบะ ขนของ รถสปอร์ต ซูเปอร์คาร์ ส่งพัสดุ','รถยิ่งใหญ่ยิ่งขนได้มากและได้เงินมาก รถพ่วง 18 ล้อได้มากสุด','งานเข้า กด C แล้ว Enter รับภายใน 30 วินาที','กด C แล้ว Enter อีกครั้ง รถขับไปจุดรับเอง','ขับเองก็ได้ จอดห่างจุดรับไม่เกิน 30 ก้าว','รับแล้วกด C แล้ว Enter รถขับไปส่งเอง ถึงแล้วได้เงินสด','ไปรับช้าเกิน 5 นาที หรือทิ้งรถเกิน 2 นาที งานถูกยกเลิก','ไม่รับ 3 งานติดกัน แอปปิดรับงานเอง'];
 const DVRATE=['2 กิโลเมตรแรก รถเก๋งเล็ก 40 บาท รถเก๋งขนาดกลางและรถหรู 45 บาท','รถตู้และรถอเนกประสงค์ 100 บาท รถบัสเล็ก 150 บาท','เกินนั้น กิโลเมตรละ 6 ถึง 16 บาทตามรถ','ขนของ รถพ่วง 18 ล้อ 1,100 ถึง 1,500 บาท','ขนของ รถสิบล้อ 600 ถึง 850 บาท','ขนของ รถหกล้อ 350 ถึง 550 บาท รถกระบะ 150 ถึง 200 บาท','ขนของ รถกระบะ V8 220 ถึง 290 บาท','พัสดุ 60 ถึง 90 บาท','ส่งของข้ามแผนที่ ได้เพิ่มแผนที่ละ 1 เท่าของค่าส่ง','ค่าโดยสารตามประกาศกระทรวงคมนาคม พ.ศ. 2564 ค่าขนของและพัสดุเกมตั้งเอง'];
 const CRS9=()=>MW.sys.car;
 const dvCar=()=>{try{const c=CRS9();if(!c||!c.C||!c.C.has||!Array.isArray(c.CT))return null;return c.CT[c.C.t]||null}catch(e){return null}};
 const dvKind=()=>{const T=dvCar();return T&&DVK[T.k]||''};
 const dvDrv=()=>{try{const c=CRS9();return !!(c&&c.drv&&c.drv())}catch(e){return false}};
 const dvSpd=()=>{try{const c=CRS9();const v=c&&c.C?Math.abs(+c.C.v||0):0;return Number.isFinite(v)?v:0}catch(e){return 0}};
 const dvSeat=()=>{try{const c=CRS9(),T=dvCar();if(!c||!T)return 0;const n=c.PAX&&Array.isArray(c.PAX.L)?c.PAX.L.length:0;return Math.max(0,T.seat-1-n)}catch(e){return 0}};
 const dvGap=()=>{const T=dvCar();return rnd(DVGAP[0],DVGAP[1])*(T&&/^(van|trk|bus|pkp|v8p|dmp|rig)$/.test(T.k)?2.5:1)};
 const dvBad=(w,e)=>{DV.err++;bad(w,e)};
 const dvW=j=>(DVW[j&&j.kd]||DVW.pax)[1];
 const dvTxt=()=>DV.acc?(DV.acc.ph==='ride'?'กำลังไปส่ง'+dvW(DV.acc.j):'รับงานไว้แล้ว กำลังไปจุดรับ'):DV.off?'มีงานรอกดรับ':DV.on?'เปิดรับงานอยู่ รองาน':'ปิดรับงานอยู่';
 const dvJob=j=>(j.kd==='cargo'?'ขน'+j.g:j.kd==='parcel'?'ส่ง'+j.g:j.pn)+' จาก'+j.pl+' ไป'+j.dl+(j.hop?' ข้าม '+j.hop+' แผนที่':' '+j.m+' เมตร')+' ได้ '+j.fare+' บาท';
 const dvSnd=f=>{try{const c=CRS9();if(dvDrv()){const A9=AUS();const q=A9&&A9.DR9&&A9.DR9[f]?A9.drG(f):.8;if(A9&&A9.play)A9.play(f,{g:q,cap:q>1?2:1,bus:'sfx'})}else if(c&&c.C&&typeof HOOK!=='undefined'&&HOOK.sndAt){const A9=AUS(),q=A9&&A9.DR9&&A9.DR9[f]?A9.drG(f):.8;HOOK.sndAt(f,c.C.x,c.C.y,q>.8?60:40,q)}}catch(e){}};/* รอบ 368: ประตูและฝาท้ายดังตามตาราง DR9 */
 const dvDoor=()=>{const c=CRS9(),D=c&&c.drOf&&c.C?c.drOf(c.C.t,'p'):['r_lncdo_1','r_lncdc_1','mwrcdo','mwrcdc'];dvSnd(D[0]);act(D[2]);setTimeout(()=>{try{if(!MW.inMw)return;dvSnd(D[1]);act(D[3])}catch(e){}},1200)};/* รอบ 248: ประตูตามรุ่นรถ รถตู้ใช้ประตูสไลด์ */
 const dvLift=p=>{const c=CRS9(),R=c&&c.drOf&&c.C?c.drOf(c.C.t,'r'):null,bx=()=>{try{if(!MW.inMw)return;dvSnd(Math.random()<.5?'r_mwcbxa_1':'r_mwcbxb_1');act('mwcbox')}catch(e){}};if(p===1&&R){dvSnd(R[0]);act(R[2]);setTimeout(bx,1500)}else bx();if(p===2&&R)setTimeout(()=>{try{if(!MW.inMw)return;dvSnd(R[1]);act(R[3])}catch(e){}},1300)};/* รอบ 248: วางกล่องกระดาษ p=1 เปิดประตูท้ายก่อน (ถึงจุดรับและจุดส่ง) p=2 ปิดประตูท้ายหลัง (ขนครบ ส่งเสร็จ) *//* คนรอบตัวได้ยินเสียงวางกล่อง (รหัสเดิมของงานส่งพัสดุ) */
 const dvWarm=()=>{try{const U=window.__AUDIO;if(U&&U.knWant){const c=CRS9(),t=c&&c.C?c.C.t:-1,R=c&&c.drOf?c.drOf(t,'r'):null,P=c&&c.drOf?c.drOf(t,'p'):[];['r_lncdo_1','r_lncdc_1','r_mwcbxa_1','r_mwcbxb_1'].concat(P.slice(0,2),R?R.slice(0,2):[]).forEach(f=>U.knWant(f,1))}}catch(e){}};
 const dvClr=()=>{try{dvOffN()}catch(e){}DV.on=0;DV.off=null;DV.acc=null;DV.miss=0;DV.out=0;DV.bd=0;DV.z=''};
 /* เหตุที่เปิดรับงานไม่ได้ตอนนี้ ('' = เปิดได้) */
 /* รอบ 246: ตรงที่ยืนอยู่รถยนต์ขับได้ไหม (ทุกย่านที่มีร้านเช่ารถ) และระยะทางของงานในย่านใหม่ */
 const dvZ=()=>{try{const c=CRS9();return !!c&&typeof c.wid==='function'&&c.wid(S.x,S.y)==='mw'}catch(e){return false}};
 const dvLen=(p,d)=>{try{const D9=MW.sys.dist;return D9&&D9.plen?D9.plen(p.x,p.y,d.x,d.y):null}catch(e){return null}};
 /* ---------- รอบ 368 (กฎเหล็กข้อ 55 ผู้บงการสั่ง 1 ม.ค. 2570 01:33): งานขับรถไปได้ทุกเมืองที่ถนนถึงกัน เมืองใหม่เข้ารายการเอง ----------
    dvZs เมืองที่ขับไปถึง (ถนนต่อกันจริง dist.lkZs) dvPts จุดรับส่งของเมือง = สถานที่ในเมือง กับจุดริมถนนจากกราฟถนน เมืองที่มีแต่ถนนจึงมีงานด้วย dvRun ระยะทางรวมข้ามเมือง (0 = ไปไม่ถึง)
    คนประจำจุด: คนฝากของหรือผู้โดยสารยืนรอที่จุดรับ คนรับของยืนรอที่จุดส่ง (จุด mwdvn เดินไปคุยได้ เดินผ่านได้) เสร็จแล้วเขาบอกเองทั้งข้อความและเสียงคนจริง แล้วอยู่ต่อ 12 วินาที */
 const dvD=()=>MW.sys.dist,dvZi=(x,y)=>{const z=MW.zone(x,y);return z?z.id:''},dvZn=id=>{try{const z=Z.find(q=>q.id===id);return z?String(z.n).replace(/ โลกปัจจุบัน$/,'').replace(/ (กรุงเทพมหานคร|จังหวัดพระนครศรีอยุธยา)$/,''):''}catch(e){return ''}};
 const dvZs=()=>{const D9=dvD(),a=MW.zid;return [a].concat(D9&&D9.lkZs?D9.lkZs(a):[]).filter(id=>id==='mw1'||D9.CARZ[id])};
 const dvMap=id=>id==='mw1'?Wd():dvD().cvOf(id);
 /* รอบ 374 (B374-01 B374-03): จุดรับส่งทุกจุดของทุกเมืองห่างช่องทางรถไม่เกิน 26 ก้าว จอดบนถนนก็รับส่งได้แน่ จึงไม่ต้องให้ตัวหาทางของรถค้นตอนสุ่มงาน (เดิมค้นจุดกลางสวนครั้งละเกิน 1 วินาที หน้าเกมค้าง และได้จุดที่จอดได้ใกล้สุด 49 ก้าว ส่งไม่ได้) */
 const dvNr=(id,w)=>{const C9=MW.sys.city,G=id==='mw1'?C9.RG:C9.rgZ(id),V=dvMap(id),p=G&&V?V.loc(w.x,w.y):null;return !!p&&Object.values(G.lane).some(L9=>{const b=L9.band;return Math.max(b[0]-p[0],p[0]-b[2],b[1]-p[1],p[1]-b[3])<=26})};
 const dvPts=id=>{try{const z=Z.find(q=>q.id===id);if(!z)return [];const L=mapPlaces(z).filter(w=>w&&Number.isFinite(w.x)&&Number.isFinite(w.y)&&!w.rco&&!w.crv&&!w.obj&&!w.go&&!w.dr6&&!w.cz&&!w.pp/* รอบ 376 (B376-08): ชาวเมืองที่เดินอยู่ก็เป็นคน ไม่ใช่จุดรับส่ง */&&!(w.mk&&w.mk[2]==='n')/* รอบ 374 (B374-02): คนไม่ใช่สถานที่ เดิมได้งานไปส่งที่ คุณตานั่งเล่นในสวน */&&!!lab(w.n)&&!/^(หัวเลี้ยวที่|ปลายถนน)/.test(w.n)&&dvNr(id,w)),G=id==='mw1'?null:MW.sys.city.rgZ(id);
   if(G)G.ps.forEach((h,i)=>{const L9=G.lane[h.ln],p=G.ptOf(h.ln,h.s);if(p&&i<120)L.push({x:Math.round(p[0]),y:Math.round(p[1]),n:'ริม'+L9.name+' จุดที่ '+(i+1),z:id,rd:1})});return L}catch(e){dvBad('จุดรับส่งของเมือง '+id,e);return []}};
 const dvRun=(p,d)=>{const D9=dvD(),a=dvZi(p.x,p.y),b=dvZi(d.x,d.y),one=(x0,y0,x1,y1)=>{const r=route(x0,y0,x1,y1)||dvLen({x:x0,y:y0},{x:x1,y:y1});return Array.isArray(r)?Math.max(1,r.length):0};if(!a||!b)return 0;if(a===b)return one(p.x,p.y,d.x,d.y);
   const L=D9&&D9.lkWay?D9.lkWay(a,b):null;if(!L)return 0;let x=p.x,y=p.y,m=0;for(const e of L){const k=D9.lkAll().find(q=>q.E.includes(e)),o=k.E[0]===e?k.E[1]:k.E[0],c=D9.lkLane(o,1);m+=Math.abs(x-e.x)+Math.abs(y-e.y);x=c[0];y=c[1]}const n=one(x,y,d.x,d.y);return n?m+n:0};
 const dvHop=(a,b)=>{if(!a||!b||a===b)return 0;const D9=dvD(),L=D9&&D9.lkWay?D9.lkWay(a,b):null;return L?L.length:0};/* รอบ 390: ข้ามกี่แผนที่ (ทางที่ผ่านแผนที่น้อยสุด ทุกเครื่องได้เลขเดียวกัน) */
 const dvDir=g=>{const z=dvZi(g.x,g.y);return z===MW.zid?' '+dirTxt(g.x,g.y):''};/* รอบ 374 (B374-05): ที่หมายเมืองอื่นมีชื่อย่านต่อท้ายแล้ว ไม่พูดซ้ำ */
 /* เสียงของแต่ละคน (ประโยคสั้นที่ใช้ได้ทั้งตอนรับและตอนส่ง) */
 const DVV={'คุณป้าศรี':['mkt_f','ty'],'คุณน้าแดง':['mkt_f','ty'],'คุณปอนด์':['stu_m','ty'],'คุณโบ๊ท':['stu_m','ty'],'คุณลุงมานพ':['guard','ot']},dvVo=n=>{const v=DVV[String(n).split('กับเพื่อน')[0]]||['mom','ty'],c=CRS9();try{return MW.vo('dvt',{w:v[0],t:v[1],x:c.C.x+1,y:c.C.y})}catch(e){return false}};/* เขาเดินมาที่รถแล้ว เสียงจึงอยู่ข้างรถ */
 const DVN={w:null,k:'',till:0,n:0,say:''};
 /* ช่องยืนข้างจุดรับส่ง: เดินได้ ไม่อยู่บนผิวถนน ไม่ทับจุดอื่น ใกล้สุดใน 6 ก้าว */
 const dvStand=g=>{const id=dvZi(g.x,g.y),V=dvMap(id);if(!V)return null;const T=V.T,NP=W.filter(w=>w&&w.z===id&&w.npc&&w!==DVN.w&&Math.abs(w.x-g.x)<9&&Math.abs(w.y-g.y)<9),ok=(x,y)=>{const p=V.loc(x,y);if(!p)return false;const k=V.tileL(p[0],p[1]);return !!V.WK[k]&&k!==T.ROAD&&k!==T.CROSS&&!(MKB.size&&mkSol(x,y))&&!NP.some(w=>Math.max(Math.abs(w.x-x),Math.abs(w.y-y))<2)};let b=null,bd=1e9;for(let r=1;r<=6&&!b;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const d=Math.hypot(dx,dy);if(d<bd&&ok(g.x+dx,g.y+dy)){bd=d;b=[g.x+dx,g.y+dy]}}return b?{x:b[0],y:b[1],z:id}:{x:g.x,y:g.y,z:id}};
 const dvOffN=()=>{for(let i=W.length-1;i>=0;i--)if(W[i]&&W[i].dvn)W.splice(i,1);DVN.w=null;DVN.k=''};
 /* คนที่ควรยืนอยู่ตอนนี้ [รหัส ชื่อ จุด คำที่พูดตอนกดคุย] */
 const dvWho=()=>{const a=DV.acc;if(!a)return null;const j=a.j,px=j.kd==='pax'||j.kd==='grp';if(a.ph==='pick')return [j.id+'p',j.pn,j.p,px?'รอรถอยู่ จอดใกล้ๆ ได้เลย':'รอฝาก'+j.g+'อยู่'];return px?null:[j.id+'d',j.rn||'ผู้รับ',j.d,'รอรับ'+j.g+'อยู่']};
 const dvPut=(k,n,at,g,say9)=>{dvOffN();const p=dvStand(g);if(!p)return;DVN.w={z:p.z,n:n+' '+at+' (กด Enter คุยด้วย)',x:p.x,y:p.y,npc:'mwdvn',fid:'mwdvn',mw:1,fk:1,obj:1,dvn:1};DVN.k=k;DVN.say=n+'บอกว่า'+say9;DVN.till=Date.now()+12000;DVN.n++;W.push(DVN.w)};
 const dvNpc=now=>{const q=dvWho();if(!q){if(DVN.w&&now>DVN.till)dvOffN();return}if(DVN.k===q[0]&&DVN.w&&W.includes(DVN.w))return;dvPut(q[0],q[1],DV.acc.ph==='pick'?'ที่จุดรับ':'ที่จุดส่ง',q[2],q[3])};
 const HNDV={mwdvn:()=>{try{tell(DVN.say||'ไม่มีใคร',1)}catch(e){dvBad('คุยกับคนที่จุดรับส่ง',e)}}},DODV={mwdvn:'คุยกับคนที่จุดรับส่ง'};
 const dvWhy=seat=>{try{if(!MW.inMw)return 'ใช้ได้เฉพาะในโลกปัจจุบัน';if(!dvZ())return 'ย่านนี้ยังไม่มีงานขับรถ';
   const T=dvCar();if(!T)return 'ต้องมีรถยนต์ก่อน เช่าได้ที่ร้านเช่ารถ';if(!DVK[T.k])return 'รถคันนี้ยังไม่มีงาน';
   if(seat&&!dvDrv())return 'ขึ้นไปนั่งที่คนขับก่อน';if(O.on)return 'ปิดรับงานส่งอาหารก่อน';if(busyR())return 'เรียกวินไว้อยู่ ให้จบเที่ยวก่อน';
   const k=jk();if(k||crOn())return 'มีงานอื่นค้างอยู่ กด G ดูงาน';const L9=LF(),why=L9&&L9.canDo?L9.canDo():'';if(why)return why;return ''}catch(e){dvBad('ตรวจก่อนรับงานขับรถ',e);return 'เปิดรับงานไม่ได้ชั่วคราว ลองใหม่อีกครั้ง'}};
 const dvOn=()=>{try{if(DV.on){tell('เปิดรับงานอยู่แล้ว');return false}const why=dvWhy(1);if(why){tell(why);return false}
   const now=Date.now(),T=dvCar();dvClr();DV.on=1;DV.z=MW.zid||'';DV.next=now+rnd(6000,15000);want();dvWarm();fx('mwphtap',0,.3);
   tell('เปิดรับงานขับรถแล้ว ได้งาน'+DVW[DVK[T.k]][0]);return true}catch(e){dvBad('เปิดรับงานขับรถ',e);return false}};
 /* งานเลิกกลางคัน: ผู้โดยสารที่นั่งอยู่จะเปิดประตูลง ของที่ขนอยู่ผู้จ้างมารับคืนเอง */
 const dvLose=t=>{const a=DV.acc;DV.acc=null;dvOffN();DV.bd=0;DV.out=0;DV.next=Date.now()+dvGap();if(a&&a.ph==='ride'&&MW.inMw&&(a.j.kd==='pax'||a.j.kd==='grp'))dvDoor();if(t)tell(t)};
 const dvGone=j=>j.kd==='cargo'?'ผู้จ้างมารับของคืนไปแล้ว ไม่ได้ค่าขนส่ง':j.kd==='parcel'?'ผู้ส่งยกเลิกงาน ไม่ได้ค่าส่ง':j.pn+'ลงจากรถไปแล้ว ไม่ได้ค่าโดยสาร';
 const dvOff=why=>{try{if(!DV.on&&!DV.off&&!DV.acc)return false;const a=DV.acc;if(a&&a.ph==='ride'&&!why){tell('มีงานส่งค้างอยู่ ส่งให้ถึงก่อน');return false}
   if(a)dvLose('');const n=DV.n,g=DV.got;dvClr();
   tell((why?why+' ':'')+(a?(a.ph==='ride'?dvGone(a.j)+' ':'งานที่รับไว้ถูกยกเลิก '):'')+'ปิดรับงานขับรถแล้ว'+(n?' ได้ '+n+' เที่ยว '+g+' บาท':''));return true}catch(e){dvBad('ปิดรับงานขับรถ',e);return false}};
 const dvAcc=()=>{try{if(!DV.off){tell('ไม่มีงานรอกดรับ');return false}const j=DV.off.j,now=Date.now();DV.off=null;
   const why=dvWhy(0);if(why){DV.next=now+dvGap();tell('รับงานนี้ไม่ได้ '+why);return false}if(dvKind()!==j.kd){DV.next=now+dvGap();tell('รถไม่ตรงกับงานนี้ รองานใหม่');return false}
   if((j.kd==='pax'||j.kd==='grp')&&dvSeat()<j.np){DV.next=now+dvGap();tell('ที่นั่งว่างไม่พอ รับงานนี้ไม่ได้');return false}
   DV.acc={j,ph:'pick',by:now+DVPICK};DV.miss=0;DV.bd=0;DV.out=0;fx('mwphtap',0,.3);
   dvNpc(now);tell('รับงานแล้ว จุดรับ'+j.pl+' '+dirTxt(j.p.x,j.p.y)+MW.hint('dvnav',how9('กด C แล้ว Enter รถขับไปเอง','แตะปุ่ม นำทางไปจุดรับ')));return true}catch(e){dvBad('รับงานขับรถ',e);return false}};
 const dvDec=()=>{if(!DV.off)return false;DV.off=null;DV.next=Date.now()+dvGap();tell('ไม่รับงานนี้ รองานถัดไป');return true};
 const dvCx=()=>{if(!DV.acc||DV.acc.ph!=='pick')return false;dvLose('ยกเลิกงานที่รับไว้แล้ว แอปส่งงานให้คนขับคนอื่น รองานถัดไป');return true};
 const dvEnd=()=>{if(!DV.acc||DV.acc.ph!=='ride')return false;if(dvSpd()>=DVSTOP){tell('จอดรถให้สนิทก่อน');return false}const j=DV.acc.j;dvLose((j.kd==='pax'||j.kd==='grp'?j.pn+'ลงจากรถตรงนี้ ':'')+'เที่ยวนี้ยกเลิก ไม่ได้เงิน รองานถัดไป');return true};
 const dvNav=()=>{try{close();if(!DV.acc){tell('ยังไม่มีงานที่รับไว้');return false}const c=CRS9(),j=DV.acc.j,g=DV.acc.ph==='ride'?j.d:j.p;
   if(!dvDrv()){tell('ต้องนั่งที่คนขับก่อน');return false}if(cheb(g.x,g.y)<=DVARR){tell('อยู่ในระยะของ'+g.n+'แล้ว จอดรถให้สนิท');return true}
   return !!(c&&c.autoGo&&c.autoGo({x:g.x,y:g.y,n:g.n}))}catch(e){dvBad('นำทางงานขับรถ',e);return false}};
 /* สุ่มงานตามชนิดรถ: จุดรับห่างรถไม่เกิน 600 ก้าว (ไม่มีใช้ทั้งเมือง) รอบ 368: ที่หมายอยู่เมืองไหนก็ได้ที่ถนนถึงกัน ครึ่งหนึ่งเป็นงานข้ามเมือง รถไปถึงได้ทั้งสองจุด ราคาตามระยะทางจริงรวมทุกช่วง */
 const rPick=L=>L[Math.floor(Math.random()*L.length)];
 const dvPick=()=>{try{const c=CRS9(),T=dvCar(),kd=T&&DVK[T.k];if(!c||!c.rte||!kd)return null;const here=MW.zid,L=dvPts(here);if(!L.length)return null;const N0=L.filter(w=>cheb(w.x,w.y)<=DVMAX&&cheb(w.x,w.y)>=MINGO),near=N0.length?N0:L,oth=dvZs().filter(id=>id!==here);
   for(let i=0;i<4;i++){const p=rPick(near),zd=oth.length&&(DV.far>0||DV.far!==0&&Math.random()<.5)?rPick(oth):here,ds=(zd===here?L:dvPts(zd)).filter(w=>w!==p&&lab(w.n)!==lab(p.n)&&(zd!==here||Math.max(Math.abs(w.x-p.x),Math.abs(w.y-p.y))>=DVMIN));if(!ds.length)continue;
    const d=rPick(ds);const m=dvRun(p,d);if(!m&&zd!==here)continue;
    const pn=rPick(PXN),j={id:++DV.idn,kd,k:T.k,pn,rn:rPick(PXN.filter(x=>x!==pn)),np:1,g:'',p:{x:p.x,y:p.y,n:lab(p.n)},d:{x:d.x,y:d.y,n:lab(d.n)},pl:lab(p.n),dl:lab(d.n)+(zd===here?'':' '+dvZn(zd)),m:m||Math.max(1,Math.max(Math.abs(d.x-p.x),Math.abs(d.y-p.y))),hop:dvHop(here,zd),fare:0};const M=j.m;
    if(kd==='cargo'){const c9=CGT[T.k]||CGT.trk,q=rPick(c9[0]);j.g=q[0];j.fare=Math.min(20000,fareGood(q[1],c9[1],M,j.hop))}else if(kd==='parcel'){const q=rPick(PARC);j.g=q[0];j.fare=fareGood(q[1],10,M,j.hop)}
    else{j.fare=fareCar(T.k,M);if(kd==='grp'){const bs=T.k==='bus',lo=bs?8:2,mx=Math.min(bs?29:7,dvSeat());if(mx<lo)return null;j.np=lo+Math.floor(Math.random()*(mx-lo+1));j.pn=j.pn+'กับเพื่อนอีก '+(j.np-1)+' คน'}}
    return j}return null}catch(e){dvBad('สุ่มงานขับรถ',e);return null}};
 const dvPay=j=>{let ok=false;try{const J9=JB();ok=!!(J9&&J9.payOut&&J9.payOut(j.fare,null,0,'mdrv,'+j.fare))}catch(e){dvBad('จ่ายค่างานขับรถ',e)}return ok};
 /* ถึงจุดรับ: ผู้โดยสารเดินมาขึ้นรถ / คนงานยกของขึ้นท้ายรถ / ผู้ส่งยื่นพัสดุ */
 const dvBoard=(a,now)=>{const j=a.j;a.ph='ride';DV.bd=0;dvNpc(now);/* รอบ 374 (B374-04): เปลี่ยนคนประจำจุดพร้อมขั้นของงาน เดิมรอรอบถัดไป ตัวกัน ph_dvn368 จึงฟ้องเท็จ */
   dvVo(j.pn);if(j.kd==='pax'||j.kd==='grp')dvOffN();
   if(j.kd==='cargo'){dvLift(2);tell(j.pn+'บอกว่าของขึ้นครบแล้ว');tell('ไปส่ง'+j.dl+dvDir(j.d)+MW.hint('dvnav2',how9('กด C แล้ว Enter รถขับไปเอง','แตะปุ่ม นำทางไปส่ง')));return}
   if(j.kd==='parcel'){dvLift(2);tell(j.pn+'บอกว่าฝาก'+j.g+'ด้วย');tell('ไปส่ง'+j.dl+dvDir(j.d)+MW.hint('dvnav2',how9('กด C แล้ว Enter รถขับไปเอง','แตะปุ่ม นำทางไปส่ง')));return}
   dvDoor();tell(j.pn+'ขึ้นรถแล้ว ไป'+j.dl+dvDir(j.d)+MW.hint('dvnav2',how9('กด C แล้ว Enter รถขับไปเอง','แตะปุ่ม นำทางไปส่ง')))};
 /* ถึงที่หมาย: จ่ายเงินสด ผู้โดยสารลง / ยกของลง / ส่งพัสดุถึงมือ */
 const dvDone=(a,now)=>{const j=a.j,ok=dvPay(j);DV.acc=null;DV.bd=0;DV.next=now+dvGap();
   const px=j.kd==='pax'||j.kd==='grp',who=px?j.pn:j.rn||'ผู้รับ';if(px)dvDoor();else dvLift(2);DVN.till=now+12000;
   if(!ok){tell('ถึง'+j.dl+'แล้ว แต่บันทึกเงินไม่สำเร็จ ลองใหม่เที่ยวหน้า');return}DV.n++;DV.got+=j.fare;cashFx(j.fare,.3);
   dvVo(who);if(px)dvPut(j.id+'e',who,'ที่จุดส่ง',j.d,'ขอบคุณ');else DVN.say=who+'บอกว่าขอบคุณ';
   tell(px?'ถึง'+j.dl+'แล้ว '+who+'ลงจากรถ ได้ '+j.fare+' บาท':who+'บอกว่าได้รับ'+j.g+'ครบแล้ว ได้ '+j.fare+' บาท')};
 const dvTick=now=>{try{if(!DV.on&&!DV.off&&!DV.acc)return;if(!MW.inMw){dvClr();return}dvNpc(now);if(!dvZ()){dvOff('ตรงนี้รถขับไม่ได้');return}/* รอบ 368: ขับข้ามเมืองงานไม่หลุด */
   if(!dvCar()){dvOff('ไม่มีรถเช่าแล้ว');return}if(jk()||crOn()||O.on){dvOff('คุณไปทำงานอื่น');return}
   const drv=dvDrv(),a=DV.acc;if(drv)DV.out=0;else if(!DV.out){DV.out=now;if(a)tell((a.ph==='ride'?'ยังส่งไม่ถึง':'มีงานค้างอยู่')+' กลับมานั่งที่คนขับใน 2 นาที')}
   if(!drv&&DV.off){DV.off=null;DV.next=now+dvGap()}/* ลงจากรถตอนงานรอกดรับ: งานไปให้คนขับคนอื่น ไม่นับว่าไม่กดรับ */
   if(a){const j=a.j;
    if(!drv){if(now-DV.out>DVLEFT)dvLose(a.ph==='ride'?(j.kd==='pax'||j.kd==='grp'?j.pn+'รอนานเกินไป ลงจากรถแล้ว ไม่ได้เงิน':'ทิ้งรถนานเกินไป '+dvGone(j)):'รอนานเกินไป ผู้จ้างยกเลิกงานแล้ว');DV.bd=0;return}
    const sp=dvSpd(),g=a.ph==='ride'?j.d:j.p,dd=cheb(g.x,g.y);
    if(a.ph==='pick'&&now>a.by){dvLose('ไปรับช้าเกิน '+Math.round(DVPICK/60000)+' นาที งานถูกยกเลิก');note();return}
    if(dd>DVARR||sp>=DVSTOP){if(DV.bd){DV.bd=0;tell(a.ph==='pick'?'ยังรับไม่เสร็จ จอดใกล้จุดรับอีกครั้ง':'ยังขนไม่เสร็จ จอดใกล้ที่หมายอีกครั้ง')}return}
    if(a.ph==='pick'){if(!DV.bd){if((j.kd==='pax'||j.kd==='grp')&&dvSeat()<j.np){dvLose('ที่นั่งว่างไม่พอ ผู้โดยสารขึ้นรถไม่ได้ ยกเลิกงานแล้ว');return}
      DV.bd=now+(j.kd==='cargo'?DVLOAD:Math.min(15000,(j.kd==='parcel'?4500:1500)+dd*700));if(j.kd==='cargo'||j.kd==='parcel')dvLift(1);
      tell('ถึง'+j.pl+'แล้ว '+(j.kd==='cargo'?'กำลังขนของขึ้น '+DVLOAD/1000+' วินาที':j.kd==='parcel'?j.pn+'กำลังยกของใส่ท้ายรถ':j.pn+'กำลังเดินมา'));return}
     if(j.kd==='cargo'&&now<DV.bd&&now-(DV.lf||0)>4000){DV.lf=now;dvLift()}if(now>=DV.bd)dvBoard(a,now);return}
    if(j.kd==='cargo'||j.kd==='parcel'){const cg=j.kd==='cargo';if(!DV.bd){DV.bd=now+(cg?DVUNL:DVPCL);DV.lf=now;dvLift(1);tell('ถึง'+j.dl+'แล้ว '+(cg?'กำลังขนของลง '+DVUNL/1000+' วินาที':j.rn+'กำลังมารับของ'));return}
     if(now<DV.bd){if(cg&&now-(DV.lf||0)>4000){DV.lf=now;dvLift()}return}}
    dvDone(a,now);return}
   if(DV.off){if(now>DV.off.exp){DV.off=null;DV.miss++;DV.next=now+dvGap();if(DV.miss>=MISSMAX)dvOff('ไม่ได้กดรับ '+MISSMAX+' งานติดกัน');else tell('หมดเวลากดรับ รองานถัดไป')}return}
   if(!DV.on||!drv||now<DV.next)return;
   const L9=LF(),why=L9&&L9.canDo?L9.canDo():'';if(why){dvOff(why);return}
   if(typeof mode!=='undefined'&&mode!=='play'){DV.next=now+2000;return}/* เปิดเมนูอยู่ ยังไม่เด้งงานทับ */
   const kd=dvKind();if((kd==='pax'&&dvSeat()<1)||(kd==='grp'&&dvSeat()<2)){DV.next=now+15000;return}
   const j=dvPick();if(!j){DV.next=now+10000;return}
   DV.off={j,exp:now+DVOFF};ring();try{renderMob()}catch(e){}
   tell('งานใหม่ '+dvJob(j)+MW.hint('dvok',how9('กด C แล้ว Enter รับ','แตะปุ่ม รับงานขับรถ')))}catch(e){dvBad('ลูปแอปขับรถ',e)}};
 const dvMenu=()=>{try{const it=[],now=Date.now(),a=DV.acc,T=dvCar();
   if(DV.off)it.push({t:'งานรอกดรับ '+dvJob(DV.off.j)+' เหลือ '+Math.max(0,Math.ceil((DV.off.exp-now)/1000))+' วินาที',a:'i'});
   else if(a&&a.ph==='pick')it.push({t:'งานที่รับไว้ '+dvJob(a.j)+' เหลือ '+mmss(a.by-now),a:'i'},{t:'ยกเลิกงานที่รับไว้',a:'cx'});
   else if(a)it.push({t:'กำลังไปส่ง '+dvJob(a.j),a:'i'},{t:'ยกเลิกเที่ยวนี้ตรงนี้ ไม่ได้เงิน',a:'end'});
   else if(DV.on)it.push({t:'เปิดรับงานอยู่ ยังไม่มีงาน'+(dvDrv()?' โทรศัพท์จะดังเมื่อมีงาน':' งานเข้าเฉพาะตอนนั่งที่คนขับ'),a:'i'});
   if(T&&DVK[T.k])it.push({t:'รถของคุณตอนนี้ '+T.n+' ได้งาน'+DVW[DVK[T.k]][0],a:'i'});
   if(DV.n)it.push({t:'รอบนี้ทำงานสำเร็จ '+DV.n+' เที่ยว ได้เงินรวม '+DV.got+' บาท',a:'i'});
   it.push(DV.on?{t:'ปิดรับงาน',a:'off'}:{t:'เปิดรับงาน เริ่มงานขับรถ งานตามชนิดรถเช่าของคุณ',a:'on'},{t:'ฟังวิธีทำงาน',a:'how'},{t:'ฟังอัตราค่าจ้าง',a:'rate'},{t:'กลับหน้าโทรศัพท์',a:'back'});
   menu('แอปงานขับรถ',it,{mw:'phdv',ent:x=>{if(!x)return;const q=x.a;if(q==='i')return tell(x.t,1);if(q==='how')return MW.read('วิธีทำงานขับรถ',DVHOW,'phread',dvMenu);if(q==='rate')return MW.read('ค่าจ้างขับรถ',DVRATE,'phread',dvMenu);if(q==='back')return open(1);
    close();if(q==='cx')dvCx();else if(q==='end')dvEnd();else if(q==='off')dvOff('');else if(q==='on')dvOn()}});return true}catch(e){dvBad('แอปขับรถ',e);return false}};
 const dvSt=()=>{if(!DV.on)return !DV.off&&!DV.acc;if(DV.off&&DV.acc)return false;const ok=j=>!!j&&!!DVW[j.kd]&&j.fare>0&&j.np>=1&&!!j.pl&&!!j.dl&&!!j.p&&!!j.d&&Number.isFinite(j.p.x)&&Number.isFinite(j.p.y)&&Number.isFinite(j.d.x)&&Number.isFinite(j.d.y)&&(j.kd==='pax'||j.kd==='grp'?!!j.pn:!!j.g);
   if(DV.off&&!(ok(DV.off.j)&&DV.off.exp>0))return false;if(DV.acc&&!(ok(DV.acc.j)&&(DV.acc.ph==='pick'||DV.acc.ph==='ride')&&DV.acc.by>0))return false;return true};
 /* ข่าว F5 และคู่มือ U รอบ 245 (แบบเดียวกับรอบ 244 ใน districtSystem.js) */
 const H245='รอบ 245: อาชีพขับรถตามชนิดรถ รถแรงขึ้น และสมรรถภาพร่างกายไม่ลดอีกแล้ว';
 const NB245=['อาชีพใหม่ งานขับรถผ่านแอปในโทรศัพท์ ใช้รถเช่าของคุณในย่านรื่นรมย์ ขึ้นนั่งที่คนขับ กด C เลือก แอปงานขับรถ แล้วเลือก เปิดรับงาน',
  'งานตามชนิดรถ รถเก๋งเล็ก รถเก๋งขนาดกลาง และรถหรู รับส่งผู้โดยสาร รถตู้รับส่งผู้โดยสารเป็นกลุ่ม รถบรรทุกหกล้อขนของ รถสปอร์ตส่งพัสดุและเอกสารด่วน',
  'งานเข้าแล้วกดรับภายใน 30 วินาที เลือก นำทางไปจุดรับ หรือ นำทางไปส่ง รถจะขับไปเอง หรือขับไปเองก็ได้ ส่งถึงแล้วได้เงินสด ค่าโดยสารคนตามอัตราของกระทรวงคมนาคม',
  'รถเช่าทุกคันแรงขึ้น เร่งเร็วขึ้น รถบรรทุกจากหยุดถึงความเร็วสูงสุดใช้ราว 20 วินาที จากเดิมราว 1 นาที',
  'สมรรถภาพร่างกายที่ได้จากการออกกำลังกายไม่ลดลงอีกแล้ว ฝึกได้เท่าไรก็คงอยู่เท่านั้น ค่าที่ลดไปหลังออกกำลังกายครั้งล่าสุดกลับคืนมาแล้ว'];
 const TT245='งานขับรถตามชนิดรถ รอบ 245',GD245=NB245.slice(0,3).concat(['ของขนาดใหญ่คนงานยกขึ้นราว 20 วินาที ยกลงราว 15 วินาที ระหว่างนั้นจอดรถนิ่งๆ ไปรับไม่ทันใน 5 นาที หรือลงจากรถทิ้งงานไว้เกิน 2 นาที งานจะถูกยกเลิกและไม่ได้เงิน ค่าเช่ารถและค่าน้ำมันคุณจ่ายเอง']);
 const old245=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<245};
 const nPut245=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r244'))return 0;
   const o=NEWS.find(n=>n&&n.gd==='r245'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old245(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-19',c:[C_ITEM,C_FIX],gd:'r245',h:H245,b:NB245.slice()});return 1}catch(e){bad('ข่าวรอบ 245',e);return 0}};
 const newsOk245=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r245');return !!n&&!NEWS.some(x=>x&&x!==n&&(old245(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const gOpen245=()=>{try{menu('คู่มือ '+TT245,GD245.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'dvguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 245',e)}};
 const gPut245=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r245!==gOpen245){G0.r245=gOpen245;f++}}catch(e){}
  try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT245);if(!e){GX.push([TT245,GD245.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD245.length){e[1]=GD245.slice();f++}}}catch(e){}return f};
 /* ---------- หน้าโทรศัพท์ ---------- */
 const moneyTxt=()=>{try{const ST=STM(),E=EC(),g=k=>{const v=ST&&ST.has()?ST.get(k):0;return Number.isFinite(v)?v:0};return (E&&E.cashTxt()?E.cashTxt():'เงินสด 0 บาท')+' หาได้ทั้งหมด '+E.fmtN(g('earn'))+' บาท'}catch(e){bad('สรุปเงิน',e);return 'อ่านยอดเงินไม่ได้ชั่วคราว'}};
 const items=()=>{const it=[],r=RD;
  /* รอบ 266 (ผู้บงการถาม 22 ธ.ค. 2569 14:48 "รับงานต้องไปกดตรงไหน จะยากกว่าเดิมหรือเปล่า"): งานที่รอตอบและงานที่กำลังทำอยู่บรรทัดแรกเสมอ กด C แล้ว Enter รับงานหรือนำทางได้เลย ห้ามย้ายลงไปใต้รายการอื่น (กฎ ph_top266) */
  if(O.off&&O.off.o)it.push({t:'มีออเดอร์รอกดรับ '+ordTxt(O.off.o),a:'oacc',cx:'mwodok'},{t:'ไม่รับออเดอร์นี้',a:'odec',cx:'mwodno'});
  if(DV.off&&DV.off.j)it.push({t:'มีงานขับรถรอกดรับ '+dvJob(DV.off.j),a:'dacc',cx:'mwdvok'},{t:'ไม่รับงานขับรถนี้',a:'ddec',cx:'mwdvno'});
  if(DV.acc)it.push({t:DV.acc.ph==='ride'?'นำทางไปส่ง'+dvW(DV.acc.j)+'ที่'+DV.acc.j.dl:'นำทางไปจุดรับ'+dvW(DV.acc.j)+'ที่'+DV.acc.j.pl,a:'dnav',cx:'mwdvnav'});/* รอบ 245 */
  if(O.acc&&!inStore())it.push({t:'เดินไปรับของที่ร้านสะดวกซื้อ',a:'ogo',cx:'mwodgo'});
  const TK9=MW.sys.tiktok,inC=TK9&&TK9.own9();if(inC)it.push(TK9.phT());/* รอบ 322 (ผู้บงการสั่ง 25 ธ.ค. 2569 17:47 เปิด TikTok ในรถจากโทรศัพท์): นั่งที่คนขับอยู่ขึ้นบนสุดต่อจากงาน ไม่ได้ขับอยู่ไปรวมกับแอปอื่น */
  if(!busyR())it.push({t:'เรียกวินมอเตอร์ไซค์ เริ่ม '+FARE[0][1]+' บาท',a:'ride'});
  else{it.push({t:rideTxt(),a:'rst'});if(r.ph!=='ride')it.push({t:'ยกเลิกการเรียกวิน ไม่คิดเงิน',a:'rx',cx:'mwrdx'})}/* รอบ 266: ขึ้นรถด้วย Enter ขอลงด้วย Esc 2 ครั้ง (มือถือมีปุ่มตามสถานการณ์) ไม่มีรายการซ้ำในโทรศัพท์ */
  {const CR9=MW.sys.car;if(CR9&&CR9.phIt)CR9.phIt().forEach(x=>it.push(x))}/* รอบ 266: รถเช่า ต่อสัญญาและเรียกน้ำมันจากโทรศัพท์ */
  /* รอบ 266 (ผู้บงการสั่ง 22 ธ.ค. 2569 13:55): งาน (G) ร่างกาย (H) นาฬิกา (Shift เท่ากับ) แผนที่ (M) มีปุ่มของตัวเองอยู่แล้ว เอาออกจากโทรศัพท์ ห้ามใส่กลับ (precheck ตรวจ) */
  {const X=MW.sys.wx,w=X&&X.nowTxt?X.nowTxt():'';if(w)it.push({t:'อากาศ '+w,a:'wx'})}/* รอบ 266: พยากรณ์อากาศ */
  it.push({t:'แอปไรเดอร์ส่งอาหาร '+rdTxt(),a:'rd'},{t:'แอปงานขับรถ '+dvTxt(),a:'dv'});if(TK9&&!inC)it.push(TK9.phT());it.push({t:'กระเป๋าเงินและรายได้',a:'money'},{t:'สมุดสะสมตราประทับสถานที่',a:'stb'},{t:'ห้องเช่าของคุณ',a:'home'},
   {t:'เสียงเรียกเข้า '+rgT(rgNow()),a:'ring'},{t:'วิธีใช้โทรศัพท์',a:'how'},{t:'เก็บโทรศัพท์',a:'x'});return it};
 const reItems=()=>{try{if(mode==='menu'&&mn&&mn.mw==='phone'){const i=mn.i|0,L=items();mn.items=L;mn.i=Math.max(0,Math.min(i,L.length-1))}}catch(e){}};
 function open(q,at){try{if(!MW.inMw)return false;if(!hasPhone()){tell('คุณไม่มีโทรศัพท์มือถือติดตัว');return false}
   if(!q&&!P.scr){P.opn++;fx('mwphun');act('mwphone')}P.scr=1;want();/* หน้าจอเปิดอยู่แล้ว (กด C ซ้ำ) ไม่เล่นเสียงปลดล็อกซ้ำ */
   const I0=items();menu('โทรศัพท์มือถือ',I0,{mw:'phone',i:Math.max(0,I0.findIndex(x=>!!at&&x.a===at)),ent:x=>{if(!x)return;const a=x.a;
     if(a==='tt'&&MW.sys.tiktok)return MW.sys.tiktok.openP();/* รอบ 322 */
     if(a==='ride')return rideMenu();if(a==='rd')return rdMenu();if(a==='dv')return dvMenu();
     if(a==='rst')return tell(rideTxt()||'ไม่มีรถที่เรียกไว้',1);if(a==='money')return tell(moneyTxt(),1);if(a==='wx')return MW.sys.wx&&MW.sys.wx.fore(()=>open(1));if(a==='how')return MW.read('วิธีใช้โทรศัพท์',HOW,'phread',()=>open(1));
     if(a==='stb'){try{const I9=MW.sys.isle;if(I9&&I9.book)return I9.book()}catch(e){}return tell('เปิดสมุดสะสมไม่ได้ชั่วคราว ลองใหม่อีกครั้ง',1)}/* รอบ 242 */
     if(a==='home'){let t='';try{const HM=HMS();t=HM&&HM.leaseTxt?HM.leaseTxt():''}catch(e){}return tell(t||'คุณยังไม่ได้เช่าห้อง',1)}
     if(a==='ring'){const L9=rgL(),n=L9[(L9.indexOf(rgNow())+1)%L9.length];if(ringSet(n)){if(n===RINGS)fxi('mwphvib',1);else if(n>10)HOOK.jg.ringPlay(1);else fxi('mwphring',n+1);reItems();tell(n===RINGS?'เปลี่ยนเป็นแบบสั่น':'เปลี่ยนเสียงเรียกเข้าเป็น'+rgT(n),1)}else tell('เปลี่ยนเสียงเรียกเข้าไม่สำเร็จ ลองใหม่อีกครั้ง',1);return}
     close();
     if(a==='x')tell('เก็บโทรศัพท์แล้ว');else if(a==='rx')cancel('ยกเลิกวินแล้ว ไม่คิดเงิน');else if(a==='oacc')accept();else if(a==='odec')decline();else if(a==='ogo')goStore();else if(a==='dacc')dvAcc();else if(a==='ddec')dvDec();else if(a==='dnav')dvNav();else if(typeof x.f==='function')x.f()}});return true}catch(e){bad('เปิดโทรศัพท์',e);return false}}
 /* ---------- ปุ่มตามสถานการณ์บนมือถือ ---------- */
 const ctx=add=>{try{if(!MW.inMw)return;const r=RD;
   if(r.ph==='wait'&&!indoor()&&cheb(r.gx,r.gy)<=2)add('ขึ้นซ้อนท้ายวินมอเตอร์ไซค์ (Enter)',()=>board(),'mwrdgo',1);
   if(r.ph==='ride')add('ขอลงจากรถตรงนี้',()=>stopHere(),'mwrdstop',0);
   if(r.ph==='find'||r.ph==='come'||r.ph==='wait')add('ยกเลิกการเรียกวิน',()=>cancel('ยกเลิกวินแล้ว ไม่คิดเงิน'),'mwrdx',0);
   if(O.off&&O.off.o){add('รับออเดอร์ส่งของ ค่าส่ง '+O.off.o.pay+' บาท',()=>accept(),'mwodok',1);add('ไม่รับออเดอร์นี้',()=>decline(),'mwodno',0)}
   if(O.acc&&!walk&&!inStore())add('เดินไปรับของที่ร้านสะดวกซื้อ',()=>goStore(),'mwodgo',1);
   if(DV.off&&DV.off.j){add('รับงานขับรถ ได้เงิน '+DV.off.j.fare+' บาท',()=>dvAcc(),'mwdvok',1);add('ไม่รับงานขับรถนี้',()=>dvDec(),'mwdvno',0)}if(DV.acc&&dvDrv())add(DV.acc.ph==='ride'?'นำทางไปส่ง'+dvW(DV.acc.j):'นำทางไปจุดรับ'+dvW(DV.acc.j),()=>dvNav(),'mwdvnav',1)/* รอบ 245 */}catch(e){bad('ปุ่มโทรศัพท์',e)}};
 const sndNeed=()=>{try{if(!MW.inMw)return [];const o=['mwphun','mwphlk','mwphtap','mwphnote'],vb=vibOn();if(vb||P.scr)o.push('mwphvib');if(((O.on||DV.on)&&!vb)||P.scr)o.push('mwphring');if(RD.ph)o.push('mwstrap','mwwallet','mwcoin','mwbill');else if(DV.acc)o.push('mwwallet','mwcoin','mwbill');if(DV.on)o.push('mwcrate','mwparcel');return o}catch(e){return []}};
 /* ---------- ข่าว F5 และคู่มือของรอบ 219 ---------- */
 const H19='รอบ 219: โทรศัพท์มือถือ เรียกวินมอเตอร์ไซค์ และรับงานส่งของผ่านแอปไรเดอร์';
 const NB19=['กด C ในโลกปัจจุบันเพื่อหยิบโทรศัพท์มือถือ บนมือถือชื่อปุ่ม โทรศัพท์มือถือ อยู่ในหมวดตัวละครและกระเป๋า เลื่อนเลือกรายการแล้วกด Enter กด Esc เพื่อเก็บโทรศัพท์',
  'เรียกวินมอเตอร์ไซค์: ยืนริมถนน ทางเท้า หรือลานหน้าอาคาร เปิดโทรศัพท์ เลือก เรียกวินมอเตอร์ไซค์ เลือกที่หมาย ฟังระยะทางและค่าโดยสาร แล้วยืนยัน รออยู่ที่เดิม ได้ยินเสียงเครื่องเข้ามาใกล้ วินมาถึงแล้วกด Enter ขึ้นซ้อนท้าย รถพาไปเอง ถึงแล้วจ่ายเงินสด',
  'ค่าโดยสารวิน: ไม่เกิน 300 เมตร 10 บาท ไม่เกิน 600 เมตร 15 บาท ไม่เกิน 1 กิโลเมตร 20 บาท ไม่เกิน 2 กิโลเมตร 25 บาท วินส่งถึงที่หมายกลางแจ้งทุกที่ รวมในสวนและที่ดินว่าง ที่หมายในอาคารคนขับส่งที่หน้าประตูแล้วเดินต่อเอง เกมบอกก่อนยืนยัน',
  'ระหว่างนั่งรถ กด Esc 2 ครั้งเพื่อขอลงกลางทาง ก่อนขึ้นรถยกเลิกได้ในโทรศัพท์ ไม่คิดเงิน วินมาถึงแล้วรอ 1 นาที ไม่ขึ้นรถคนขับยกเลิกเอง',
  'งานส่งของเปลี่ยนมารับผ่านแอปไรเดอร์ในโทรศัพท์ เปิดโทรศัพท์ เลือก แอปไรเดอร์ส่งอาหาร แล้วเปิดรับงาน บริษัทให้ยืมรถมอเตอร์ไซค์ตั้งแต่ตอนเปิดรับงาน โทรศัพท์ดังเมื่อมีออเดอร์ กดรับใน 30 วินาที แล้วไปรับถุงที่ป้ายรับสมัครงานในร้านสะดวกซื้อภายใน 5 นาที',
  'ป้ายรับสมัครงานในร้านไม่แจกงานส่งของเองแล้ว ใช้เป็นจุดรับถุงของออเดอร์ที่กดรับไว้ งานอื่นที่ป้ายเหมือนเดิม ปิดรับงานในแอปแล้วบริษัทเรียกรถคืน',
  'โทรศัพท์ยังใช้ฟังเงินและรายได้ สุขภาพของร่างกาย เวลา แผนที่ ห้องเช่า หางานอื่น และเลือกเสียงเรียกเข้าได้ 3 แบบ เสียงของโทรศัพท์เป็นเสียงของเครื่องจริง คนรอบตัวได้ยินโทรศัพท์ของคุณดัง',
  'ประกาศโดย รักษ์ขนม'];
 const old19=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<219};
 const nPut19=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r218'))return 0;/* รอข่าวรอบ 218 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r219'&&Number.isFinite(n.id)&&(old19(n)||!/^r[2-9]\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r219');if(o){if(o.id<=mx&&NEWS.some(n=>old19(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-11',c:[C_MAP,C_SYS],gd:'r219',h:H19,b:NB19.slice()});return 1}catch(e){bad('ข่าวรอบ 219',e)}return 0};
 const newsOk19=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r219');return !!n&&!NEWS.some(x=>x&&x!==n&&old19(x)&&x.id>=n.id)};
 const TT19='โทรศัพท์มือถือ วินมอเตอร์ไซค์ และแอปไรเดอร์ รอบ 219',G19=NB19.slice(0,7).map(t=>/^โทรศัพท์ยังใช้ฟังเงินและรายได้/.test(t)?'โทรศัพท์ยังใช้ฟังเงินและรายได้ ห้องเช่า สมุดสะสม ต่อสัญญารถเช่า และเลือกเสียงเรียกเข้าได้ ส่วนร่างกาย เวลา แผนที่ และงาน มีปุ่มของตัวเอง คือ H Shift เท่ากับ M และ G เสียงของโทรศัพท์เป็นเสียงของเครื่องจริง คนรอบตัวได้ยินโทรศัพท์ของคุณดัง':t).concat(RATE);/* รอบ 266: คู่มือบอกวิธีปัจจุบัน */
 const gOpen19=()=>{try{menu('คู่มือ '+TT19,G19.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide19',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 219',e)}};
 const gPut19=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r219!==gOpen19){G0.r219=gOpen19;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT19);if(!e){G.push([TT19,G19.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G19.length||e[1].some((t,i)=>t!==G19[i])){e[1]=G19.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 220: ข่าว F5 และคู่มือละเอียด (โหมดสั่น เสียงแบงก์ รถเมล์ รถบรรทุก แผ่นเหล็กบนถนน ตุ๊กแก) แบบเดียวกับรอบ 219 ---------- */
 const H20='รอบ 220: โหมดสั่นของโทรศัพท์ เสียงแบงก์ รถใหญ่ ตุ๊กตุ๊ก สองแถว ป้ายรถเมล์ และเสียงเมืองกรุงเทพฯ';
 const NB20=['โทรศัพท์มือถือมีโหมดสั่นแล้ว กด C หยิบโทรศัพท์ เลือกรายการ เสียงเรียกเข้า กด Enter วนไปเรื่อยๆ เสียงเรียกเข้าแบบที่ 1 2 3 แล้วเป็นโหมดสั่น ในโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอป โทรศัพท์จะสั่นแทนเสียง เป็นเสียงบันทึกจริงของโทรศัพท์ที่สั่น',
  'ถือโทรศัพท์อยู่ในมือได้ยินเสียงสั่นแบบหนึ่ง โทรศัพท์อยู่ในกระเป๋าได้ยินอีกแบบหนึ่ง คนที่ยืนติดกันไม่เกิน 5 ก้าวได้ยินโทรศัพท์ของคุณสั่น',
  'จ่ายเงินสดมีเสียงตามจำนวนเงินจริง 20 บาทขึ้นไปได้ยินเสียงแบงก์ ใบเดียวเสียงหนึ่ง หลายใบเป็นเสียงนับแบงก์ เศษที่เหลือได้ยินเสียงเหรียญ ใช้กับการจ่ายของในร้านสะดวกซื้อ ค่าโดยสารวิน ค่าเช่าห้อง และค่าใช้สระ',
  'ถนนเลียบเมืองมีรถใหญ่วิ่งเยอะขึ้น รถเมล์ รถบรรทุกหกล้อ รถพ่วงสิบแปดล้อ และมีตุ๊กตุ๊ก รถสองแถว มอเตอร์ไซค์ท่อดัง แต่ละชนิดมีเสียงบันทึกจริงของตัวเอง รถใหญ่และมอเตอร์ไซค์ท่อดังเสียงดังกว่ารถเก๋ง ได้ยินจากไกลกว่า รถพ่วงคันยาวจึงวิ่งช้า รถใหญ่จอดสนิทแล้วได้ยินเบรกลม กด T ฟังรถ เกมบอกชนิดรถเหมือนเดิม',
  'ถนนเลียบเมืองมีป้ายรถเมล์ 2 ป้าย ป้ายฝั่งรถไปทิศตะวันออกอยู่ทางตะวันออกของประตูหมู่บ้าน ป้ายฝั่งรถไปทิศตะวันตกอยู่ทางตะวันตกของประตูหมู่บ้าน รถเมล์และรถสองแถวชิดซ้ายจอดที่ป้าย ได้ยินเสียงประตูเปิด จอดรอรับผู้โดยสารครู่หนึ่ง แล้วได้ยินเสียงออกตัว ตอนนี้ผู้เล่นยังขึ้นรถไม่ได้ กำลังทำต่อ',
  'ในร้านสะดวกซื้อได้ยินเสียงตู้แช่ เดินเข้าใกล้แถวตู้แช่ยิ่งดัง ในสวนสาธารณะและที่ดินว่าง ตอนตี 5 ถึงก่อน 1 ทุ่มได้ยินนกร้อง 1 ทุ่มถึงก่อนตี 5 ได้ยินจิ้งหรีด เดินลึกเข้าไปยิ่งดัง ตอนกลางคืนได้ยินตุ๊กแกร้องจากบ้านในหมู่บ้านเป็นระยะ อยู่ในร้านหรือในคอนโดไม่ได้ยิน',
  'บนถนนเลียบเมืองมีแผ่นเหล็กปิดงานท่อ อยู่ระหว่างทางม้าลายฝั่งตะวันตกกับประตูหมู่บ้าน รถวิ่งทับแล้วดังกึงกัง ใช้เป็นจุดสังเกตได้ เสียงเดินบนพื้นคอนกรีต ถนน และทางม้าลาย เปลี่ยนเป็นเสียงคนเดินบนพื้นคอนกรีตจริง วินมอเตอร์ไซค์ส่งถึงที่หมายกลางแจ้งทุกที่แล้ว เสียงใหม่รอบนี้ 33 ไฟล์ เป็นเสียงบันทึกจริงทั้งหมด',
  'ประกาศโดย รักษ์ขนม'];
 const old20=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<220};
 const nPut20=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r219'))return 0;/* รอข่าวรอบ 219 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r220'&&Number.isFinite(n.id)&&(old20(n)||!/^r[2-9]\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r220');if(o){if(o.id<=mx&&NEWS.some(n=>old20(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r220',h:H20,b:NB20.slice()});return 1}catch(e){bad('ข่าวรอบ 220',e)}return 0};
 const newsOk20=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r220');return !!n&&!NEWS.some(x=>x&&x!==n&&old20(x)&&x.id>=n.id)};
 const TT20='โหมดสั่น เสียงแบงก์ รถใหญ่ ตุ๊กตุ๊ก สองแถว และเสียงเมือง รอบ 220',GD20=NB20.slice(0,7);
 const gOpen20=()=>{try{menu('คู่มือ '+TT20,GD20.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide20',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 220',e)}};
 const gPut20=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r220!==gOpen20){G0.r220=gOpen20;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT20);if(!e){G.push([TT20,GD20.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD20.length||e[1].some((t,i)=>t!==GD20[i])){e[1]=GD20.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[...RATE,...HOW,...howRd(),...DVHOW,...DVRATE,H245,TT245,'แอปงานขับรถ',H19,TT19,H20,TT20,'เปลี่ยนเป็นโหมดสั่น ออเดอร์เข้าและการแจ้งเตือนของแอป โทรศัพท์จะสั่นแทนเสียง','โทรศัพท์มือถือ','แอปไรเดอร์ส่งอาหาร','เรียกวินมอเตอร์ไซค์ เลือกที่หมาย','ยืนยันเรียกวินมอเตอร์ไซค์'].concat(NB19,G19,NB20,GD20,DRV,NB245,GD245,PXN,CARGO.map(q=>q[0]),CARGOP.map(q=>q[0]),CARGOV.map(q=>q[0]),CARGOD.map(q=>q[0]),CARGOR.map(q=>q[0]),PARC.map(q=>q[0]),Object.keys(DVW).map(k=>DVW[k][0]),items().map(x=>x.t));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};try{
   T(fare(1)===10&&fare(300)===10&&fare(301)===15&&fare(600)===15&&fare(601)===20&&fare(1000)===20&&fare(1001)===25&&fare(2000)===25&&fare(2001)===30&&fare(5000)===40&&fare(99999)===40&&fare(0)===10&&fare(NaN)===10,'ตารางค่าโดยสารผิด');
   T(fareCar('eco',1)===40&&fareCar('eco',2000)===40&&fareCar('eco',2001)===46&&fareCar('mid',800)===45&&fareCar('lux',3000)===52&&fareCar('van',500)===100&&fareCar('van',3500)===124&&fareCar('trk',500)===0&&fareCar('spt',500)===0&&fareCar('eco',NaN)===40,'ตารางค่าโดยสารงานขับรถผิด (รอบ 245)');
   T(Object.keys(DVF).every(k=>{const f=DVF[k],r=f[2]==='ขนาดเล็ก'?[40,45,6,10]:f[2]==='ขนาดกลาง'?[45,50,7,12]:[100,150,12,16];return f[0]>=r[0]&&f[0]<=r[1]&&f[1]>=r[2]&&f[1]<=r[3]}),'ค่าโดยสารงานขับรถอยู่นอกช่วงของประกาศกระทรวงคมนาคม พ.ศ. 2564');
   T(PXN.length>=10&&new Set(PXN).size===PXN.length&&DVARR<=30&&DVOFF===30000&&DVPICK===300000&&DVLEFT>=60000&&DVLOAD<=30000&&DVUNL<=30000,'รายชื่อผู้โดยสาร ระยะจอด หรือเวลาของงานขับรถผิด');
   T(CARGOP.every(q=>q[0]&&q[1]>=100&&q[1]<300)&&CARGO.every(q=>q[0]&&q[1]>=300&&q[1]<=600)&&PARC.every(q=>q[0]&&q[1]>=50&&q[1]<=100)&&fareGood(350,50,900)===350&&fareGood(350,50,1001)===400&&fareGood(60,10,2500)===80&&fareGood(400,50,900,1)===800&&fareGood(400,50,3900,2)===1200&&fareGood(400,50,9e3,4)===2000&&CARGOV.every(q=>q[0]&&q[1]>=200&&q[1]<300)&&CARGOD.every(q=>q[0]&&q[1]>=600&&q[1]<=900)&&CARGOR.every(q=>q[0]&&q[1]>=1000&&q[1]<=1500)&&Object.keys(DVK).every(k=>DVK[k]!=='cargo'||!!CGT[k])&&CARGO.concat(CARGOP,PARC,CARGOV,CARGOD,CARGOR).every(q=>[1,2,5,12].every(h=>fareGood(q[1],50,(h+1)*900,h)===q[1]*(1+h)&&fareGood(q[1],50,1,h)<=20000))&&Object.keys(DVK).every(k=>DVW[DVK[k]]&&(DVK[k]==='cargo'||DVK[k]==='parcel'||DVF[k])),'ตารางงานตามชนิดรถหรือค่าขนส่งผิด');
   {const c9=MW.sys.car;T(!c9||!Array.isArray(c9.CT)||Object.keys(DVK).every(k=>c9.CT.some(t=>t.k===k))&&c9.CT.every(t=>!!DVK[t.k])&&Object.keys(DVF).every(k=>c9.CT.some(t=>t.k===k&&t.seat>=4)),'ชนิดรถของงานขับรถไม่ตรงตารางรถเช่า')}
   T(FARE.every((a,i)=>Number.isInteger(a[0])&&Number.isInteger(a[1])&&a[1]<=25&&(i===0||(a[0]>FARE[i-1][0]&&a[1]>FARE[i-1][1])))&&FARE[FARE.length-1][0]===2000&&FARE[FARE.length-1][1]===25&&FKM===5,'ค่าโดยสารเกินเพดานของกฎกระทรวง (2 กิโลเมตรแรกไม่เกิน 25 บาท กิโลเมตรต่อไปไม่เกิน 5 บาท)');
   T(DRV.length>=8&&new Set(DRV).size===DRV.length&&MINRIDE>=10&&MINGO>=MINRIDE&&FAST>=120&&SLOW>MID&&MID>FAST&&WAITMAX>=30000&&OFFERMS>=15000&&PICKMS>=120000&&RINGS===3,'ค่าคงที่ของโทรศัพท์ผิด');
   const W0=Wd();if(W0){const x=W0.X0+STAND[0],y=W0.Y0+STAND[1];T(!!W0.WK[W0.tileAt(x,y)]&&rideOk(x,y)&&W0.tileAt(x,y)===W0.T.SIDE,'ซุ้มวินไม่ได้อยู่บนทางเท้า');T([W0.T.PATH,W0.T.GRAVEL,W0.T.GRASS,W0.T.ROAD,W0.T.SIDE].every(k=>!!rtd()[k])&&!rtd()[W0.T.FLOOR]&&!rtd()[W0.T.BLDG]&&!rt()[W0.T.GRASS],'ตารางพื้นที่วินวิ่งส่งได้ผิด');T(!!W0.PT.find(q=>q.npc==='mwjob'),'ไม่มีป้ายรับสมัครงานในร้าน (จุดรับถุงของออเดอร์)')}
   const A9=AUS();if(A9&&A9.GRP9){T(['mwphun','mwphlk','mwphtap','mwphnote','mwphring','mwstrap','mwwallet','mwcoin'].every(g=>!!A9.GRP9[g]&&A9.FXU[g]==='phone'),'ชุดเสียงของโทรศัพท์ไม่ครบ');T(A9.GRP9.mwphring&&A9.GRP9.mwphring[0]===RINGS,'จำนวนเสียงเรียกเข้าไม่ตรง');T(!!A9.GRP9.mwphvib&&A9.GRP9.mwphvib[0]===2&&A9.FXU.mwphvib==='phone'&&!!A9.PLA9.mwphvib&&typeof A9.cash==='function','ชุดเสียงโทรศัพท์สั่นหรือตัวเล่นเสียงเงินสดของรอบ 220 ไม่ครบ');T(['mwphone','mwphnote','mwphring','mwrdon','mwrdpay'].every(c=>!!A9.PLA9[c]),'รหัสเสียงให้คนรอบตัวของโทรศัพท์ยังไม่ลงทะเบียน')}
   const b=BKS();if(b&&b.BT)T(b.BT.length>=2&&[0,1].every(i=>!!b.BT[i].E&&!!b.BT[i].hn)&&typeof b.rxEng==='function','ระบบรถไม่มีเสียงเครื่องให้รถวิน');
   const J9=JB();if(J9)T(typeof J9.delOrder==='function'&&typeof J9.ordOk==='function'&&typeof J9.delGap==='function'&&typeof J9.delStart==='function','ระบบงานไม่มีช่องของแอปไรเดอร์');
   T(NB19.length===8&&G19.length===7+RATE.length,'ข่าวหรือคู่มือของรอบ 219 ไม่ครบ');T(NB20.length===8&&GD20.length===7,'ข่าวหรือคู่มือของรอบ 220 ไม่ครบ');
   ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t)||MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))})}catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}return F};
 const PHS=['','find','come','wait','ride','leave'];
 const rideSt=()=>{const r=RD;if(PHS.indexOf(r.ph)<0)return false;if(!r.ph)return true;if(!MW.inMw)return false;
  if(r.ph==='leave')return Array.isArray(r.lp);if(!Array.isArray(r.path)||r.path.length<MINRIDE||!(r.fare>0)||!r.dn)return false;
  if(r.ph==='come'||r.ph==='wait')return Array.isArray(r.cp)&&r.ci>=0&&r.ci<=r.cp.length&&Number.isFinite(r.gx)&&Number.isFinite(r.gy);
  if(r.ph==='ride')return r.ri>=0&&r.ri<=r.path.length&&!indoor();return true};
 const ordSt=()=>{if(!O.on)return !O.off&&!O.acc;if(O.off&&O.acc)return false;if(O.off&&!(O.off.o&&O.off.exp>0))return false;if(O.acc&&!(O.acc.o&&O.acc.by>0))return false;return true};
 const voiceOk=()=>{try{const b=BKS();if(!b||!b.RV)return true;return !!RD.ph||!b.RV.has(GH)}catch(e){return true}};
 MW.reg('phone',{rideBusy:()=>!!busyR(),RD,/* B408-06 ระบบฝนถามว่านั่งวินอยู่ไหม */P,O,DV,DVF,DVK,DVW,CARGO,PARC,fareGood,dvKind,DVLOAD,DVUNL,DVHOW,DVRATE,PXN,DVOFF,DVPICK,DVARR,DVLEFT,fareCar,dvTxt,dvWhy,dvOn,dvOff,dvAcc,dvDec,dvCx,dvEnd,dvNav,dvPick,dvTick,dvMenu,dvSt,dvClr,dvSeat,dvZ,dvLen,dvHop,dvZs,dvPts,dvNr,dvRun,dvNpc,dvWho,DVN,DVPCL,H245,NB245,TT245,GD245,nPut245,newsOk245,gOpen245,gPut245,GH,FARE,FKM,RATE,HOW,DRV,STAND,MINGO,MINRIDE,FAST,MID,SLOW,WAITMAX,BLOCKMAX,OFFERMS,PICKMS,MISSMAX,RINGS,H19,NB19,TT19,G19,
  ride:()=>RD,riding:()=>RD.ph==='ride',rdOn:()=>!!O.on,fare,route,prefix,rideOk,dropOk,dests,cant,rideTxt,rdTxt,ordTxt,howRd,moneyTxt,items,
  open,rideMenu,quote,book,cancel,board,stopHere,dropHere,finish,clear,key,ctx,drive,online,offline,accept,decline,dropAcc,accOrd,picked,goStore,orderTick,rdMenu,ring,ringI,ringM,ringSet,rgL,rgNow,rgT,vibOn,vib,note,cashFx,sndNeed,hasPhone,
  selfT,ALLT,rideSt,ordSt,voiceOk,nPut19,newsOk19,gOpen19,gPut19,H20,NB20,TT20,GD20,nPut20,newsOk20,gOpen20,gPut20,
  init:()=>{MW.npcPut(HNDV,DODV);gPut19();gPut20();gPut245();if(!P.iv)P.iv=setInterval(drive,60)},
  start:()=>{gPut19();gPut20();gPut245();setTimeout(()=>{gPut19();gPut20();gPut245()},4000)},
  tick:now=>{if(MW.inMw)orderTick(now);dvTick(now);if(now-P.tT>=2000){P.tT=now;gPut19();gPut20();gPut245();if(!P.nw245&&MW.started){nPut245();P.nw245=newsOk245()?1:0}if(!P.nw&&MW.started){nPut19();P.nw=newsOk19()?1:0}if(P.nw&&!P.nw20&&MW.started){nPut20();P.nw20=newsOk20()?1:0}}},
  leave:()=>{clear();O.on=0;O.off=null;O.acc=null;O.ret=0;O.miss=0;dvClr();P.scr=0},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน โทรศัพท์มือถือ: '+w))}catch(e){is.push('โลกปัจจุบัน โทรศัพท์มือถือ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'phone'},o||{}));
 /* รอบ 266 กฎเหล็กข้อ 16: เมนูโทรศัพท์ (C) ไม่มีรายการที่มีปุ่มของตัวเองอยู่แล้ว (งาน G ร่างกาย H นาฬิกา Shift เท่ากับ แผนที่ M) และไม่มีรายการซ้ำกัน */
 R('ph_top266','งานที่รอกดรับและงานที่กำลังทำอยู่ เป็นบรรทัดแรกของเมนูโทรศัพท์ กด C แล้ว Enter ได้เลย',()=>{const L=items(),w=(O.off&&O.off.o)?'oacc':(DV.off&&DV.off.j)?'dacc':DV.acc?'dnav':'';return !w||(!!L[0]&&L[0].a===w)},null,{g:4000});
 R('ph_one266','เมนูโทรศัพท์มือถือไม่มีรายการซ้ำกับปุ่มที่มีอยู่แล้ว',()=>{const a=items().map(x=>x&&x.a).filter(Boolean);return new Set(a).size===a.length&&!a.some(k=>k==='jobs'||k==='body'||k==='clock'||k==='map')},null,{s:1});
 R('ph_iv','ลูปของเที่ยวรถวินทำงาน',()=>!!P.iv,()=>{try{if(P.iv)clearInterval(P.iv)}catch(e){}P.iv=setInterval(drive,60)});
 R('ph_ride','สถานะการเรียกวินถูกต้อง (ขั้นตอน เส้นทาง ค่าโดยสาร ตำแหน่งรถ) และมีได้เฉพาะในโลกปัจจุบัน',rideSt,()=>{clear()},{g:1500});
 R('ph_walk','นั่งซ้อนท้ายวินอยู่ไม่เดินอัตโนมัติ และไม่ได้ขี่รถของตัวเองซ้อน',()=>{try{const b=BKS();return !(RD.ph==='ride'&&(walk||(b&&b.B&&b.B.on)))}catch(e){return true}},()=>{try{walk=false}catch(e){}const b=BKS();if(b&&b.B&&b.B.on)clear()},{g:1500});
 R('ph_eng','เสียงเครื่องรถวินดังเฉพาะตอนมีรถวินอยู่ (ยกเลิกหรือจบเที่ยวแล้วต้องเงียบ)',voiceOk,()=>{engOff()},{g:2000});
 R('ph_ord','สถานะแอปไรเดอร์ถูกต้อง (มีออเดอร์ได้เฉพาะตอนเปิดรับงาน ออเดอร์รอกดรับกับออเดอร์ที่รับแล้วไม่ซ้อนกัน)',ordSt,()=>{O.off=null;O.acc=null},{g:1500});
 R('ph_dv','สถานะแอปงานขับรถถูกต้อง (มีงานได้เฉพาะตอนเปิดรับงาน งานรอกดรับกับงานที่รับแล้วไม่ซ้อนกัน ค่าโดยสารและจุดรับส่งครบ รอบ 245)',dvSt,()=>{dvClr()},{g:1500});
 R('ph_dvout','ไม่มีงานขับรถค้างเมื่ออยู่ในที่ที่รถขับไม่ได้ (รอบ 245 ข้ามเมืองได้รอบ 368)',()=>dvZ()||(!DV.on&&!DV.off&&!DV.acc),()=>{dvClr()},{g:1500});
 R('ph_n245','ข่าว F5 ของรอบ 245 อยู่และอยู่เหนือข่าวรอบก่อนหน้า',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r244')||newsOk245(),()=>{nPut245()},{g:2500});
 R('ph_g245','คู่มือละเอียดของรอบ 245',()=>!!window.__GOPEN&&window.__GOPEN.r245===gOpen245&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT245&&Array.isArray(x[1])&&x[1].length===GD245.length),()=>{gPut245()},{g:5000});
 R('ph_dvn368','คนที่จุดรับส่งของงานขับรถอยู่ครบตามขั้นของงาน ไม่ค้างเมื่อไม่มีงาน (กฎเหล็กข้อ 55)',()=>{const L=W.filter(w=>w&&w.dvn),q=dvWho();return q?L.length===1&&L[0]===DVN.w&&DVN.k===q[0]:!L.length||Date.now()<=DVN.till+3000},()=>{dvOffN();dvNpc(Date.now())},{g:2500});
 R('ph_city368','งานขับรถมีจุดรับส่งในทุกเมืองที่ถนนถึงกัน รวมเมืองที่สร้างใหม่ (กฎเหล็กข้อ 55)',()=>{const c=CRS9(),n=Date.now();if(!MW.inMw||!dvZ()||n-(DV.cT||0)<20000)return DV.cOk!==0;DV.cT=n;const L=dvZs(),id=L[DV.cI=((DV.cI|0)+1)%L.length];DV.cOk=id==='mw1'||!dvD().hasRd(id)||dvPts(id).length>1?1:0;return DV.cOk===1},()=>{DV.cT=0},{g:5000});
 R('ph_npc368','คนที่จุดรับส่งกด Enter คุยได้',()=>MW.npcOk(HNDV,DODV),()=>{MW.npcPut(HNDV,DODV)});
 R('ph_dverr','แอปงานขับรถไม่ผิดพลาด (รอบ 245)',()=>DV.err===0,null);
 R('ph_out','ไม่มีการเรียกวินหรือการเปิดรับงานค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>(MW.in1||!RD.ph)&&(MW.inMw||(!O.on&&!O.off&&!O.acc)),()=>{if(MW.inMw)return clear();clear();O.on=0;O.off=null;O.acc=null;O.ret=0},{g:1500});
 R('ph_have','ร่างในโลกปัจจุบันมีโทรศัพท์มือถือติดตัว (ของติดตัวตั้งต้น ไม่มีระบบไหนเอาออก)',()=>{const ST=STM();return !ST||!ST.has()||hasPhone()},()=>{const ST=STM();if(ST&&ST.has())ST.tx(d=>{if(!d.bag||typeof d.bag!=='object'||Array.isArray(d.bag))d.bag={};if(!(d.bag.phone>0)){d.bag.phone=1;ST.why('mwfx')}},true)},{g:3000});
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
