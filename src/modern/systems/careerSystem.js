/* ===== รอบ 218 ไฟล์ src/modern/systems/careerSystem.js อาชีพในย่านรื่นรมย์ชุดใหญ่ 17 อาชีพ (กฎหมวด 31 ส่วนเพิ่มรอบ 218 เอกสารโปรเจกต์ rules/modern-world-add-r218.md)
   ผู้บงการสั่ง 11 ธ.ค. 2569 11:02 "อาชีพมาเยอะๆ ... ห้ามมีบั๊กใดๆ ทั้งสิ้น ... ศึกษาให้ละเอียด" (ต่อจากคำสั่ง 5 ธ.ค. "ต้องมีหลายอาชีพหลายแบบ และต้องสมเหตุสมผล")
   อาชีพทุกอย่างประกาศในตารางเดียว (JOBS) แล้วใช้ตัวขับ 2 แบบ (แบบทะเบียนงานของเกมระดับโลก: เพิ่มอาชีพ = เพิ่มแถวในตาราง ไม่ต้องเขียนลูปใหม่ ตัวตรวจตอนเริ่มเกมตรวจทั้งตาราง)
     route งานเดินสาย: รับงานแล้วได้รายการจุด ไปทีละจุด กด Enter ทำงาน ได้เงินทันทีต่อชิ้น (บันทึกทันที) ครบรอบได้โบนัสตามระดับความชำนาญ
       ที่มาของจุด src: gate หน้าบ้านในหมู่บ้าน / chk จุดตรวจของพนักงานรักษาความปลอดภัย / tree ต้นไม้ใหญ่ในสวน / leaf กองใบไม้บนทางเดินในสวน / sec ตู้และชั้นในร้าน (ใช้จุดขายเดิมของร้าน ไม่ตั้งจุดซ้อน ร้านถาม hit ก่อนเปิดเมนูขาย)
       quiz งานจดมิเตอร์ ต้องคิดเลขให้ถูกจึงได้เงิน / coll งานเก็บของเก่า ไม่ได้เงินต่อจุด เก็บน้ำหนักใส่กระสอบแล้วไปชั่งขายที่รถรับซื้อของเก่า
     post งานประจำจุด: ยืนที่จุดทำงาน ลูกค้าหรือรถมาเป็นระยะตามช่วงเวลาของวัน กด Enter แล้วเลือกสิ่งที่ถูก ได้เงินต่อราย ปล่อยให้รอนานหรือทำผิดรวม 3 ครั้งต้องพักกะ
       kind: cafe บาริสต้า / hot ตู้อาหารร้อน (รายการสั่งมาจากตารางสินค้ากลาง ของจริงที่ร้านขาย) / gate ไม้กั้นป้อมยาม / vend แผงขายเครื่องดื่มในสวน (ขายของในกระเป๋าของผู้เล่นเอง ได้กำไรจากส่วนต่าง)
   ค่าตอบแทนเป็นรายชิ้น ตั้งให้ใกล้กับงานแคชเชียร์ที่ผู้บงการกำหนดเอง (ลูกค้าคนละ 10 บาท) งานที่เดินไกลหรือใช้แรงมากได้ต่อชิ้นมากกว่า ข้อมูลจริงที่ใช้เทียบและราคารับซื้อของเก่าอยู่ใน PAYSRC และ research/R27-jobs-and-goods.md
     อัตราต่อชิ้นเป็นค่าที่เกมตั้งเอง ไม่ใช่อัตราจริงของอาชีพนั้น (บอกผู้เล่นตรงๆ ใน PAYSRC) ราคารับซื้อของเก่าใช้ช่วงราคาจริง เปลี่ยนทุกวันของเกมด้วยตัวสุ่มที่ทุกเครื่องได้ค่าเดียวกัน
   ทำได้ทีละงานรวมกับงาน 3 อย่างเดิมของ jobSystem.js งานค้างอยู่ในหน่วยความจำของเครื่อง ไม่ลงเซฟ (ปิดเกมกลางงาน = เลิกงานนั้น เงินที่ได้ไปแล้วไม่หาย)
   ช่องเซฟใหม่ช่องเดียว jx (จำนวนงานที่ทำสำเร็จแยกตามอาชีพ ใช้คิดระดับความชำนาญ 4 ระดับ) เซฟเดิมได้ค่าเริ่มต้นว่าง
   จุดชั่วคราวของงานเดินสาย (ชนิด mwcrx) มีได้ทีละจุด อยู่ในเมนู M และปุ่ม Tab ของฝั่งที่ผู้เล่นยืน กด G เลือกเดินอัตโนมัติได้จากทุกที่
   เสียงทุกการกระทำเป็นเสียงบันทึกจริง (ชุดเสียงรอบ 218 เจ้าของ career และชุดเดิมของร้าน) คนรอบตัวได้ยินด้วยรหัสการกระทำ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life,SH=()=>MW.sys.shop,HS=()=>MW.sys.house,JB=()=>MW.sys.job,TM=()=>MW.sys.time,GDS=()=>MW.sys.goods;
 const IDLE=480000,SWAIT=45000,SMISS=3,SIDLE=300000,NEAR=2.6,GAP=6,SACK=150;/* เลิกงานเดินสายเมื่อไม่ทำต่อ 8 นาที / ลูกค้ารอได้ 45 วินาที / พลาดรวม 3 ครั้งพักกะ / ไม่ให้บริการใคร 5 นาทีเลิกกะ / ระยะกด Enter / ระยะห่างจากจุดกด Enter อื่น / กระสอบจุ 15 กิโลกรัม (หน่วยขีด) */
 const LV=[0,20,60,150],LVN=['มือใหม่','คล่องงาน','ชำนาญ','เชี่ยวชาญ'],LVB=[0,5,10,15];/* ระดับความชำนาญ: ทำสำเร็จครบกี่ครั้ง ชื่อระดับ โบนัสร้อยละของเงินทั้งรอบหรือทั้งกะ */
 const C={k:'',z:'',r:null,s:null,n:0,err:0,paid:0,fin:0,nw:0,tT:0};
 const bad=(w,e)=>{C.err++;MW.er('career',w,e)};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const fxi=(g,i,dl,gn)=>{try{const A9=AUS();return A9&&A9.fxi?A9.fxi(g,i,dl,gn):false}catch(e){return false}};
 const seq=q=>{(q||[]).forEach(a=>{if(a[2])fxi(a[0],a[2],a[1]);else fx(a[0],a[1])})};/* ลำดับเสียง [ชุดเสียง หน่วงวินาที ลำดับไฟล์ในชุด (ไม่ใส่ = สุ่ม)] */
 const act=c=>{try{if(c&&HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const want=()=>{try{const A9=AUS();if(A9&&A9.want9)A9.want9()}catch(e){}};/* ขอถอดรหัสชุดเสียงของงานทันทีที่รับงาน ไม่รอรอบตรวจ 2 วินาที */
 const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rnd=(a,b)=>a+Math.random()*(b-a);
 const shuf=L=>{const o=L.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),t=o[i];o[i]=o[j];o[j]=t}return o};
 const cost=a=>{try{const L9=LF();if(L9&&a)L9.add({hun:a[0],thi:a[1],ene:a[2]})}catch(e){}};
 const cashNow=()=>{try{const E=EC();return E&&E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดตอนนี้'):''}catch(e){return ''}};
 const dirTxt=(x,y)=>{try{const W0=Wd(),dx=x-S.x,dy=y-S.y,d=Math.round(Math.hypot(dx,dy));return d<=1?'อยู่ตรงนี้':W0.dirTo(dx,dy)+' '+d+' ก้าว'}catch(e){return ''}};
 const lab=n=>String(n||'').replace(/ \(กด.*$/,'');
 const gp=()=>{try{const T9=TM();return T9&&T9.parts?T9.parts():null}catch(e){return null}};
 const tod=()=>{const p=gp();if(!p)return 'day';const h=p.h;return (h>=11&&h<13)||(h>=17&&h<20)?'peak':(h>=6&&h<22)?'day':'night'};
 const dayNo=()=>{try{const GD=GDS();if(GD&&GD.dayNo)return GD.dayNo()}catch(e){}return Math.floor((Date.now()+25200000)/86400000)};
 const ptOf=t=>{try{const W0=Wd();return W0?W0.jpt(t):null}catch(e){return null}};/* รอบ 373: ของสาขาที่ยืนอยู่ก่อน */
 /* รอบ 384 (กฎเหล็กข้อ 60 ผู้บงการสั่ง 1 ม.ค. 2570 14:57 เมืองใหม่หาเงินได้เหมือนเมืองเก่าทุกอย่าง): ทุกงานทำได้ทุกเมือง จุดของเมืองอื่นมาจาก jobPlaceSystem.js (JZ) งานอยู่กับเมืองที่รับงาน (C.z) ออกจากเมืองนั้นคือเลิกงาน
    okZ = งานนี้ทำในเขตที่ยืนอยู่ได้ (งานในร้านทำได้ทุกสาขา) here9 = อยู่ในโลกปัจจุบันและงานที่ค้างเป็นของเขตนี้ TL mnu rdL = พูด เปิดเมนู และรายการอ่าน ด้วยคำของเมืองที่อยู่ */
 const JZ=()=>MW.sys.jz,zt=t=>{const Z=JZ();return Z?Z.txt(t):t},TL=(t,a)=>MW.tell(zt(t),a),mnu=(n,it,o)=>menu(zt(n),it.map(x=>x&&typeof x.t==='string'?Object.assign(x,{t:zt(x.t)}):x),o),rdL=(n,L,k,bk)=>MW.read(zt(n),L.map(zt),k,bk);
 const jOff=id=>{const Z=MW.sys.biz;return !!(Z&&Z.jobOff&&Z.jobOff(id))};/* ผู้บงการปิดงานนี้จาก F6 */
 const okZ=j=>{try{const Z=JZ();return !!j&&MW.inMw&&(MW.in1||(j.bd==='store'&&(j.area==='store'||j.eng==='post'))||(!!Z&&Z.city(MW.zid)))}catch(e){return false}},here9=()=>MW.inMw&&(!C.k||C.z===MW.zid),storeN=()=>{try{const S9=SH();return S9&&S9.inStore()?'ป้ายรับสมัครงานใน'+Wd().bn(S.x,S.y).s:BDN.store}catch(e){return BDN.store}};
 const nmG=id=>{try{const GD=GDS();return GD&&GD.CAT[id]?GD.CAT[id].n:String(id)}catch(e){return String(id)}};
 const unG=id=>{try{const GD=GDS();return GD&&GD.CAT[id]?GD.CAT[id].u:'ชิ้น'}catch(e){return 'ชิ้น'}};
 /* ---------- ตารางอาชีพ ----------
    ทุกอาชีพ: id รหัส (ใช้เป็นช่องนับในเซฟ jx) / n ชื่องาน / bd ป้ายที่รับสมัคร (store ป้ายในร้าน vill บอร์ดข้างป้อมยาม park ป้ายหน้าสวน) / eng ตัวขับ / d คำอธิบาย / life ผลต่อร่างกายต่อชิ้น [อิ่ม น้ำ สดชื่น] / snd ชุดเสียงที่ต้องถอดรหัสระหว่างทำงาน / ac รหัสเสียงให้คนรอบตัว
    route: src ที่มาของจุด / cnt จำนวนจุดต่อรอบ / pay บาทต่อชิ้น / u ลักษณนามของชิ้นงาน / tq เสียงตอนรับงาน / q เสียงตอนทำงานที่จุด / take คำบอกตอนรับงาน / pn ชื่อจุดนำหน้า / en คำหลังกด Enter / did คำบอกตอนทำเสร็จหนึ่งจุด / fin คำบอกตอนครบรอบ
           area ต้องอยู่ในที่นั้นตลอดงาน (ออกแล้วเลิกงาน) / win รับงานได้เฉพาะช่วงชั่วโมงของนาฬิกาในเกม / fit สมรรถภาพขั้นต่ำ (หนึ่งในสิบของคะแนน) / rand เลือกจุดแบบสุ่มทั้งรายการ (ไม่จัดกลุ่มใกล้กัน) / sec ชนิดจุดขายในร้านที่เป็นจุดงาน
    post: st ชนิดจุดที่ยืนทำงาน / kind แบบของงาน / pay บาทต่อราย / u ลักษณนาม / pu คำบอกหน่วยค่าตอบแทน / gap ช่วงรอรายถัดไป (มิลลิวินาที) ตามช่วงของวัน / on คำบอกตอนเริ่มกะ / come คำบอกตอนมีคนมา */
 const JOBS=[
  {id:'jpost',n:'งานส่งจดหมาย',bd:'vill',eng:'route',src:'gate',cnt:8,pay:5,u:'ฉบับ',life:[-1,-3,-2],snd:['mwpaper'],tq:[['mwpaper',0,2]],q:[['mwpaper',0,1]],ac:'mwjpaper',
   d:'รับจดหมายที่ป้อมยาม เดินไปหย่อนตู้หน้าบ้าน',take:'รับจดหมายแล้ว',pn:'หน้า',en:'หย่อนจดหมาย',did:'หย่อนจดหมายแล้ว',fin:'ครบทุกฉบับ'},
  {id:'jparc',n:'งานส่งพัสดุ',bd:'vill',eng:'route',src:'gate',cnt:5,pay:8,u:'กล่อง',life:[-2,-4,-3],snd:['mwparcel','mwpen','mwknock'],tq:[['mwparcel',0,2]],q:[['mwknock',0],['mwparcel',1.3,1],['mwpen',2.6]],ac:'mwjbox',
   d:'รับพัสดุที่ป้อมยาม เดินไปส่งเจ้าของบ้าน',take:'รับพัสดุแล้ว',pn:'หน้า',en:'ส่งพัสดุ',did:'ส่งกล่องพัสดุแล้ว',fin:'ครบทุกกล่อง'},
  {id:'jnews',n:'งานส่งหนังสือพิมพ์เช้า',bd:'vill',eng:'route',src:'gate',cnt:10,pay:2,u:'ฉบับ',life:[-1,-2,-2],snd:['mwpaper'],tq:[['mwpaper',0,1]],q:[['mwpaper',0,2]],ac:'mwjpaper',win:[4,9],
   d:'ส่งหนังสือพิมพ์ตามบ้าน รับงานได้ 4 ถึง 9 นาฬิกา',take:'รับหนังสือพิมพ์แล้ว',pn:'หน้า',en:'ส่งหนังสือพิมพ์',did:'ส่งหนังสือพิมพ์แล้ว',fin:'ครบทุกฉบับ'},
  {id:'jflyer',n:'งานแจกใบแจ้งข่าวของหมู่บ้าน',bd:'vill',eng:'route',src:'gate',cnt:12,pay:1,u:'ใบ',life:[0,-2,-1],snd:['mwpaper'],tq:[['mwpaper',0,2]],q:[['mwpaper',0,1]],ac:'mwjpaper',
   d:'รับใบแจ้งข่าว เดินไปเสียบตู้จดหมายหน้าบ้าน',take:'รับใบแจ้งข่าวแล้ว',pn:'หน้า',en:'เสียบใบแจ้งข่าว',did:'เสียบใบแจ้งข่าวแล้ว',fin:'ครบทุกใบ'},
  {id:'jmeter',n:'งานจดมิเตอร์น้ำ',bd:'vill',eng:'route',src:'gate',cnt:6,pay:4,u:'มิเตอร์',life:[-1,-3,-2],snd:['mwmeter','mwpen'],tq:[['mwpen',0,1]],q:[['mwpen',0],['mwmeter',1.8,2]],ac:'mwjmeter',quiz:1,
   d:'ฟังเลขมิเตอร์สองเดือน เลือกหน่วยที่ใช้ให้ถูกจึงได้เงิน',take:'รับสมุดจดมิเตอร์แล้ว',pn:'หน้า',en:'เปิดฝาจดมิเตอร์',did:'จดมิเตอร์แล้ว',fin:'ครบทุกหลัง'},
  {id:'jguard',n:'งานเดินตรวจหมู่บ้าน',bd:'vill',eng:'route',src:'chk',cnt:5,pay:14,u:'จุด',life:[-2,-5,-4],snd:['mwflash','mwpen'],tq:[['mwflash',0,1]],q:[['mwflash',0],['mwpen',1]],ac:'mwjpen',
   d:'เดินตรวจตามจุดในหมู่บ้าน แล้วลงเวลา',take:'รับไฟฉายและสมุดตรวจแล้ว',pn:'จุดตรวจ ',en:'ลงเวลาตรวจ',did:'ตรวจจุดนี้แล้ว',fin:'ครบทุกจุด'},
  {id:'jbin',n:'งานเก็บขยะตามบ้าน',bd:'vill',eng:'route',src:'gate',cnt:6,pay:7,u:'ถัง',life:[-2,-5,-4],snd:['mwbinr','mwgarb','mwbinl'],tq:[['mwbinr',0,1]],q:[['mwbinr',0],['mwgarb',2.1],['mwbinl',3.2]],ac:'mwjbin',
   d:'เข็นรถไปเก็บขยะหน้าบ้าน',take:'รับรถเก็บขยะแล้ว',pn:'หน้า',en:'เก็บขยะ',did:'เก็บขยะแล้ว',fin:'ครบทุกถัง'},
  {id:'jgate',n:'งานประจำไม้กั้นป้อมยาม',bd:'vill',eng:'post',st:'mwcrg',kind:'gate',pay:5,u:'คัน',pu:'คันละ',life:[0,-2,-2],snd:['mwlever','mwpen'],ac:'mwjlever',gap:{peak:[8000,16000],day:[15000,30000],night:[35000,70000]},
   d:'ฟังว่ารถอะไรมา เลือกให้ผ่าน จดก่อน หรือไม่ให้เข้า',on:'เข้าประจำไม้กั้นแล้ว',come:'มีรถมาจอดที่ไม้กั้น'},
  {id:'jrecy',n:'งานเก็บของเก่าขาย',bd:'vill',eng:'route',src:'gate',cnt:6,pay:0,u:'ถุง',life:[-2,-4,-3],snd:['mwplast','mwbotl','mwcans','mwparcel','mwpaper','mwsack'],tq:[['mwsack',0,1]],q:[],ac:'mwjsack',coll:1,st:'mwcrt',
   d:'เก็บของเก่าหน้าบ้าน แล้วขายตามน้ำหนัก',take:'รับกระสอบแล้ว',pn:'หน้า',en:'เก็บใส่กระสอบ',did:'เก็บของเก่า',fin:'ขายของเก่าแล้ว'},
  {id:'jstock',n:'งานเติมสินค้าบนชั้น',bd:'store',eng:'route',src:'sec',cnt:5,pay:11,u:'จุด',life:[-1,-3,-3],snd:['mwcrate','mwstock'],tq:[['mwcrate',0,1]],q:[['mwcrate',0],['mwstock',1.7],['mwstock',2.3],['mwstock',2.9]],ac:'mwjstock',area:'store',rand:1,
   sec:['mwcool','mwmeal','mwshelf','mwqfr','mwqsn','mwqic','mwqbk','mwqsa','mwqsb','mwqsc','mwqsd','mwqhh'],
   d:'เข็นลังสินค้าไปเติมตามตู้และชั้น',take:'รับลังสินค้าแล้ว',pn:'',en:'เติมสินค้า',did:'เติมสินค้าแล้ว',fin:'ครบทุกจุด'},
  {id:'jclean',n:'งานเช็ดกระจกตู้แช่',bd:'store',eng:'route',src:'sec',cnt:5,pay:7,u:'ตู้',life:[-1,-2,-2],snd:['mwspray','mwwipe'],tq:[['mwspray',0,1]],q:[['mwspray',0],['mwspray',.5],['mwwipe',1.1],['mwwipe',2.2]],ac:'mwjwipe',area:'store',
   sec:['mwcool','mwmeal','mwqfr','mwqsn','mwqic'],
   d:'เช็ดกระจกตู้แช่ให้ครบทุกตู้',take:'รับสเปรย์และผ้าแล้ว',pn:'',en:'เช็ดกระจก',did:'เช็ดกระจกแล้ว',fin:'ครบทุกตู้'},
  {id:'jjug',n:'งานส่งน้ำดื่มถัง 20 ลิตร',bd:'store',eng:'route',src:'gate',cnt:3,pay:12,u:'ถัง',life:[-4,-8,-8],snd:['mwjug','mwknock'],tq:[['mwjug',0,1]],q:[['mwknock',0],['mwjug',1.3,2]],ac:'mwjjug',fit:400,
   d:'ส่งถังน้ำ 20 ลิตรตามบ้าน ต้องมีสมรรถภาพ 40 ขึ้นไป',take:'รับถังน้ำแล้ว',pn:'หน้า',en:'ส่งถังน้ำ',did:'ส่งถังน้ำแล้ว',fin:'ครบทุกถัง'},
  {id:'jcafe',n:'งานบาริสต้ามุมกาแฟสด',bd:'store',eng:'post',st:'mwcrb',kind:'cafe',pay:10,u:'แก้ว',pu:'แก้วละ',life:[0,-2,-2],snd:['mwpot','mwcupf','mwice','mwstraw','mwsdoor'],ac:'mwjcup',gap:{peak:[9000,18000],day:[14000,28000],night:[30000,60000]},
   d:'ฟังที่ลูกค้าสั่ง แล้วเลือกชงให้ถูก',on:'เข้าประจำมุมกาแฟสดแล้ว',come:'มีลูกค้ามายืนที่มุมกาแฟสด'},
  {id:'jhot',n:'งานพนักงานตู้อาหารร้อน',bd:'store',eng:'post',st:'mwcrh',kind:'hot',pay:10,u:'คน',pu:'ลูกค้าคนละ',life:[0,-2,-2],snd:['mwtray','mwtong','mwtoast','mwbag','mwsdoor'],ac:'mwjtray',gap:{peak:[8000,16000],day:[14000,26000],night:[28000,55000]},
   d:'ฟังที่ลูกค้าสั่ง แล้วเลือกหยิบให้ถูก',on:'เข้าประจำตู้อาหารร้อนแล้ว',come:'มีลูกค้ามายืนที่ตู้อาหารร้อน'},
  {id:'jwater',n:'งานรดน้ำต้นไม้ในสวน',bd:'park',eng:'route',src:'tree',cnt:6,pay:10,u:'ต้น',life:[-1,-4,-3],snd:['mwtapf','mwwater'],tq:[['mwtapf',0,1]],q:[['mwwater',0]],ac:'mwjwater',area:'park',
   d:'เข็นถังน้ำไปรดน้ำต้นไม้ใหญ่ในสวน',take:'เติมน้ำเต็มถังแล้ว',pn:'',en:'รดน้ำ',did:'รดน้ำแล้ว',fin:'ครบทุกต้น'},
  {id:'jleaf',n:'งานกวาดใบไม้แห้งในสวน',bd:'park',eng:'route',src:'leaf',cnt:6,pay:7,u:'กอง',life:[-1,-4,-3],snd:['mwleaf','mwsack'],tq:[['mwsack',0,1]],q:[['mwleaf',0],['mwleaf',.6],['mwsack',1.3,1]],ac:'mwjleaf',area:'park',
   d:'กวาดเก็บใบไม้แห้งบนทางเดินในสวน',take:'รับไม้กวาดและถุงแล้ว',pn:'กองใบไม้ ',en:'กวาดเก็บ',did:'กวาดแล้ว',fin:'ครบทุกกอง'},
  {id:'jvend',n:'งานขายเครื่องดื่มเย็นในสวน',bd:'park',eng:'post',st:'mwcrk',kind:'vend',pay:0,u:'ชิ้น',pu:'',life:[0,-2,-1],snd:['mwice','mwpickb'],ac:'mwjcup',gap:{peak:[12000,22000],day:[18000,35000],night:[60000,120000]},
   d:'ขายเครื่องดื่มเย็นที่ซื้อมา แพงกว่าร้านราวร้อยละ 40',on:'ตั้งแผงแล้ว',come:'มีคนเดินมาที่แผงของคุณ'}];
 const JM={};JOBS.forEach(j=>{JM[j.id]=j});
 const BDN={store:'ป้ายรับสมัครงานในร้านสะดวกซื้อรื่นรมย์',vill:'บอร์ดประกาศรับสมัครงานของหมู่บ้าน ข้างป้อมยาม',park:'ป้ายรับสมัครงานหน้าทางเข้าสวนสาธารณะ'},BDP={store:'mwjob',vill:'mwcrv',park:'mwpark'},BDS={store:'ร้านสะดวกซื้อ',vill:'ป้อมยามหมู่บ้าน',park:'หน้าสวน'};/* รอบ 266: BDS ชื่อที่สั้นสำหรับพูด */
 const BUSY='มีงานค้างอยู่ กด G ดูงาน';
 const HOWR=['ไปตามจุดที่เกมบอก ถึงแล้วกด Enter ทำงาน','กด G เลือก เดินอัตโนมัติ ให้เกมพาไปได้','ได้เงินทันทีทีละชิ้น ครบรอบมีโบนัสตามระดับ','ไม่ทำงานเกิน 8 นาที ถือว่าเลิกงาน'];
 const HOWS=['ยืนที่จุดทำงาน มีคนมาให้กด Enter แล้วเลือกให้ถูก','ได้เงินทันทีทีละราย','ปล่อยรอเกิน 45 วินาทีหรือเลือกผิด ครบ 3 ครั้งต้องพักกะ','เดินออกจากจุดหรือกด G เพื่อเลิกกะ'];
 const HOWC=['รับกระสอบที่รถรับซื้อของเก่า','ไปหน้าบ้านที่เกมบอก กด Enter เก็บ','กระสอบจุ 15 กิโลกรัม','กลับมาที่รถ กด Enter ขาย ราคาเปลี่ยนทุกวัน','กลับมาขายก่อนครบก็ได้'];
 const PAYSRC=['เกมตั้งค่าจ้างต่อชิ้นเอง งานเดินไกลหรือใช้แรงได้มากกว่า','ค่าแรงขั้นต่ำกรุงเทพจริง วันละ 400 บาท','พนักงานรักษาความปลอดภัยจริง วันละ 465 ถึง 545 บาท','แม่บ้านรายชั่วโมงจริง ราว 190 บาท','พนักงานส่งพัสดุจริง ได้ถึงวันละ 1,200 บาท','ราคาของเก่าใช้ราคาจริงปี 2568 เปลี่ยนทุกวันของเกม'];
 const whatOf=j=>j.eng==='route'?'รอบละ '+j.cnt+' '+(j.coll?'หลัง':j.u+' '+j.u+'ละ '+j.pay+' บาท'):(j.pay>0?j.pu+' '+j.pay+' บาท':'ได้กำไรจากการขาย');/* รอบ 266: คำอธิบายงาน (d) ย้ายไปอยู่บรรทัดแรกของ วิธีทำงาน */
 const howOf=j=>[j.d].concat(j.eng==='route'?(j.coll?HOWC:HOWR):HOWS);
 /* ---------- ระดับความชำนาญและการจ่ายเงิน ---------- */
 const done=id=>{try{const ST=STM(),o=ST&&ST.has()?ST.get('jx'):null;return o&&o[id]>0?o[id]|0:0}catch(e){return 0}};
 const lvOf=n=>{let l=0;for(let i=0;i<LV.length;i++)if(n>=LV[i])l=i;return l};
 const lvTxt=id=>{const n=done(id),l=lvOf(n);return 'ระดับ '+(l+1)+' '+LVN[l]+(LVB[l]?' โบนัสร้อยละ '+LVB[l]:'')+(l<LV.length-1?' อีก '+(LV[l+1]-n)+' ครั้งขึ้นระดับ':' สูงสุดแล้ว')};
 const lvUp=(id,n)=>{const a=done(id),l=lvOf(a);return l>lvOf(Math.max(0,a-(n|0)))?' ขึ้นระดับ '+(l+1)+' '+LVN[l]:''};/* รอบ 266: พูดระดับเฉพาะตอนขึ้นระดับ */
 const pay=(id,amt,n)=>{try{const ST=STM();amt=Math.max(0,Math.floor(+amt||0));n=Math.max(0,n|0);if(!ST||!ST.has())return false;
   const ok=ST.tx(d=>{ST.why('mcar,'+id+','+amt+','+n);d.cash=Math.min(1e12,d.cash+amt);d.earn=Math.min(1e12,d.earn+amt);if(n){if(!d.jx||typeof d.jx!=='object'||Array.isArray(d.jx))d.jx={};d.jx[id]=Math.min(9999,(d.jx[id]|0)+n)}},true);
   if(ok){C.paid+=amt;ST.wage2('mcar',amt)/* รอบ 294 เครื่องดื่มขยัน */}else MW.er('career','จ่ายค่าตอบแทนไม่สำเร็จ '+amt);return ok}catch(e){bad('จ่ายค่าตอบแทน',e);return false}};
 const bonus=(id,got)=>{const b=Math.floor(Math.max(0,+got||0)*LVB[lvOf(done(id))]/100);return b>0&&pay(id,b,0)?b:0};
 /* ---------- ของเก่า: ชื่อ ราคารับซื้อต่ำสุดและสูงสุด (สตางค์ต่อกิโลกรัม ช่วงราคาจริง สิงหาคมถึงตุลาคม 2568) น้ำหนักต่อบ้าน (ขีด) เสียงตอนเก็บ ---------- */
 const MAT=[{n:'ขวดพลาสติกใส',lo:900,hi:1050,w:[3,12],s:'mwplast'},{n:'ขวดพลาสติกขุ่น',lo:800,hi:800,w:[3,10],s:'mwbotl'},{n:'กระป๋องอะลูมิเนียม',lo:6000,hi:6700,w:[1,6],s:'mwcans'},
  {n:'กระดาษลัง',lo:245,hi:380,w:[10,35],s:'mwparcel'},{n:'กระดาษขาวดำ',lo:400,hi:530,w:[5,20],s:'mwpaper'},{n:'หนังสือพิมพ์เก่า',lo:180,hi:400,w:[5,25],s:'mwpaper'}];
 const h32=(a,b)=>{let x=(Math.imul(a|0,73856093)^Math.imul(b|0,19349663))>>>0;x=(x^(x>>>13))>>>0;x=Math.imul(x,0x5bd1e995)>>>0;return (x^(x>>>15))>>>0};
 const prc=(i,day)=>{const m=MAT[i];return m?m.lo+(m.hi>m.lo?h32(day,i+1)%(m.hi-m.lo+1):0):0};/* ราคาของวัน (สตางค์ต่อกิโลกรัม) ทุกเครื่องได้ค่าเดียวกัน */
 const bt=s=>{const b=Math.floor(s/100),t=s%100;return b+' บาท'+(t?' '+t+' สตางค์':'')};
 const kgT=hg=>hg>=10?(hg%10?(hg/10).toFixed(1):String(hg/10))+' กิโลกรัม':(hg*100)+' กรัม';
 const priceL=()=>{const d=dayNo();return MAT.map((m,i)=>m.n+' กิโลกรัมละ '+bt(prc(i,d)))};
 const sackVal=r=>{const d=dayNo();let s=0;Object.keys(r.bag).forEach(i=>{s+=(r.bag[i]|0)*prc(+i,d)});return Math.floor(s/1000)};/* ขีด คูณ สตางค์ต่อกิโลกรัม หาร 10 = สตางค์ หาร 100 = บาท ปัดเศษทิ้ง */
 const sackTxt=r=>Object.keys(r.bag).filter(i=>r.bag[i]>0).map(i=>MAT[+i].n+' '+kgT(r.bag[i])).join(' ');
 const adTxt=()=>{const j=JOBS[dayNo()%JOBS.length];return zt('รับสมัคร'+j.n+' '+whatOf(j)+' ที่'+(j.st?lab((ptOf(j.st)||{}).n||'จุดทำงาน'):BDS[j.bd]))};
 /* ---------- แผงขายเครื่องดื่มในสวน: หมวดที่ลูกค้าขอ และของในกระเป๋าที่ขายได้ (ไม่รวมขวดที่เปิดแล้ว) ---------- */
 const VCAT=[['cw','น้ำดื่มเย็น'],['cs','น้ำอัดลมเย็น'],['ct','ชาหรือกาแฟพร้อมดื่มเย็นๆ'],['cj','น้ำผลไม้เย็น'],['cm','นมเย็น'],['ce','เครื่องดื่มเกลือแร่หรือเครื่องดื่มชูกำลัง']];
 const VOLD={water:'cw',milk:'cm',tea:'ct',coffee:'ct',ojuice:'cj',energy:'ce',pepsic:'cs',pepsib:'cs',pepsil:'cs',salt:'ce',cocow:'cj',yogd:'cm'};
 const vcat=id=>{try{if(VOLD[id])return VOLD[id];const S9=SH(),P=S9&&S9.PROD[id];return P&&VCAT.some(a=>a[0]===P.c)?P.c:''}catch(e){return ''}};
 const vcatN=c=>{const a=VCAT.find(q=>q[0]===c);return a?a[1]:'เครื่องดื่ม'};
 const vprice=id=>{try{const S9=SH(),P=S9&&S9.PROD[id];return P?P.p+Math.max(3,Math.round(P.p*.4)):0}catch(e){return 0}};
 const vname=id=>{try{const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:String(id)}catch(e){return String(id)}};
 const vunit=id=>{try{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'}catch(e){return 'ชิ้น'}};
 const vstock=()=>{const o={};try{const ST=STM();if(!ST||!ST.has())return o;const b=ST.get('bag')||{},op=ST.get('op')||{};Object.keys(b).forEach(k=>{if(!vcat(k))return;const n=(b[k]|0)-(op[k]>0?1:0);if(n>0)o[k]=n})}catch(e){}return o};
 /* ---------- ไม้กั้นป้อมยาม: รถที่มาถึง และการตัดสินใจที่ถูก (a ให้ผ่าน b จดแล้วให้ผ่าน c ไม่ให้เข้า) ---------- */
 const VEH=[['รถเก๋งของลูกบ้าน มีสติกเกอร์หมู่บ้านติดกระจกหน้า','a'],['รถมอเตอร์ไซค์ของลูกบ้าน มีสติกเกอร์หมู่บ้านติดหน้ารถ','a'],['รถกระบะของลูกบ้าน มีสติกเกอร์หมู่บ้านติดกระจกหน้า','a'],
  ['รถกระบะส่งพัสดุ ไม่มีสติกเกอร์ คนขับบอกบ้านเลขที่ได้','b'],['รถแท็กซี่ ไม่มีสติกเกอร์ มาส่งลูกบ้าน','b'],['รถเก๋งของแขก ไม่มีสติกเกอร์ คนขับบอกบ้านเลขที่ได้','b'],['รถช่างแอร์ ไม่มีสติกเกอร์ ลูกบ้านแจ้งไว้แล้ว','b'],
  ['รถเร่ขายของ ไม่มีสติกเกอร์หมู่บ้าน ไม่ได้มาติดต่อบ้านไหน','c'],['รถไม่ติดป้ายทะเบียน ไม่มีสติกเกอร์ คนขับไม่บอกว่ามาหาใคร','c']];
 const GDEC={a:'ให้ผ่าน',b:'จดลงสมุด แล้วให้ผ่าน',c:'ไม่ให้เข้า'};
 const GDID={a:'ให้รถผ่านแล้ว',b:'จดลงสมุด ให้รถผ่านแล้ว',c:'ไม่ให้เข้า รถกลับไปแล้ว'};
 const GSND={a:[['mwlever',0,1],['mwlever',2.2,2]],b:[['mwpen',0],['mwlever',2.1,1],['mwlever',4.3,2]],c:[['mwpen',.6]]};
 const ORDT={cafe:'มุมกาแฟสด',hot:'ตู้อาหารร้อน',gate:'ไม้กั้นป้อมยาม',vend:'แผงเครื่องดื่มในสวน'};
 const WHO={cafe:'ลูกค้า',hot:'ลูกค้า',gate:'รถ',vend:'ลูกค้า'};
 const WAITT={cafe:'ยังไม่มีลูกค้า',hot:'ยังไม่มีลูกค้า',gate:'ยังไม่มีรถ',vend:'ยังไม่มีลูกค้า'};
 const GONE={cafe:'ลูกค้ารอนานเกินไป ออกไปแล้ว',hot:'ลูกค้ารอนานเกินไป ออกไปแล้ว',gate:'รถรอนานเกินไป ถอยออกไปแล้ว',vend:'ลูกค้ารอนานเกินไป เดินไปแล้ว'};
 const MISS3={cafe:'พลาดครบ 3 ครั้ง ผู้จัดการให้พักกะ',hot:'พลาดครบ 3 ครั้ง ผู้จัดการให้พักกะ',gate:'พลาดครบ 3 ครั้ง หัวหน้าให้พักกะ',vend:'ลูกค้าไปแล้ว 3 คน เก็บแผงแล้ว'};
 /* ---------- จุดของงานเดินสาย ---------- */
 /* รอบ 344 (B344-01): NP = จุดที่กด Enter ได้ของหมู่บ้านนี้ ไล่จุดทั้งโลก (ราว 4,200 จุด) ครั้งเดียวต่อการเรียก cands เดิมไล่ใหม่ทุกช่องที่ถาม หน้าเกมค้าง 0.14 วินาทีบนเครื่องเร็ว เกิน 1 วินาทีบนเครื่องของผู้เล่น */
 const okSpot=(W0,l,t,NP)=>{if(!(l>=0&&t>=0&&l<W0.N&&t<W0.N)||!W0.WK[W0.tileL(l,t)])return false;const x=W0.X0+l,y=W0.Y0+t;return !NP.some(w=>Math.hypot(w.x-x,w.y-y)<GAP)};
 const CHKP=W0=>{const o=[];W0.SOI.forEach((s,i)=>{o.push([288,s+9,'ปากซอยรื่นรมย์ '+(i+1)],[150,s+9,'กลางซอยรื่นรมย์ '+(i+1)+' ฝั่งตะวันตก'],[450,s+9,'กลางซอยรื่นรมย์ '+(i+1)+' ฝั่งตะวันออก'])});o.push([470,95,'ลานหน้าคอนโด']);return o};
 const cands=(j,og)=>{const o=[];try{const W0=Wd();if(!W0)return o;if(!og&&!MW.in1&&j.src!=='sec'){const Z=JZ();return Z?Z.cands(MW.zid,j.src):o}/* รอบ 384 */const NP=W.filter(w=>w&&w.npc&&w.z===W0.ZID),P=(l,t,n,x)=>o.push(Object.assign({x:W0.X0+l,y:W0.Y0+t,lab:n},x||{}));
   if(j.src==='gate'){const H=HS();if(!H||!H.H)return o;H.H.list.forEach(h=>{const gx=h.gate[0],gy=h.gate[1]+(h.side==='เหนือ'?1:-1);if(okSpot(W0,gx,gy,NP))P(gx,gy,H.label(h.k)+' ซอยรื่นรมย์ '+h.soi+' ฝั่ง'+h.side)})}
   else if(j.src==='chk')CHKP(W0).forEach(c=>{if(okSpot(W0,c[0],c[1],NP))P(c[0],c[1],c[2])});
   else if(j.src==='tree')W0.TREES.forEach((p,i)=>{const q=[[p[0]-1,p[1]],[p[0]+2,p[1]],[p[0],p[1]-1],[p[0],p[1]+2],[p[0]-1,p[1]+1],[p[0]+2,p[1]+1],[p[0]+1,p[1]-1],[p[0]+1,p[1]+2]].find(a=>W0.inR(a[0],a[1],W0.PARK.in)&&okSpot(W0,a[0],a[1],NP));if(q)P(q[0],q[1],'ต้นไม้ใหญ่ต้นที่ '+(i+1))});
   else if(j.src==='leaf')W0.PATHS.forEach(a=>{const hz=(a[2]-a[0])>=(a[3]-a[1]),m=hz?Math.floor((a[1]+a[3])/2):Math.floor((a[0]+a[2])/2);for(let v=(hz?a[0]:a[1])+7;v<=(hz?a[2]:a[3])-3;v+=14){const l=hz?v:m,t=hz?m:v;if(W0.tileL(l,t)===W0.T.PATH&&W0.inR(l,t,W0.PARK.in)&&okSpot(W0,l,t,NP))P(l,t,'')}});
   else if(j.src==='sec')(j.sec||[]).forEach(ty=>{const S9=SH(),p=og?W0.PT.find(q=>q.npc===ty):S9&&S9.inStore()?W0.jpt(ty,1):ptOf(ty);if(p)o.push({x:p.x,y:p.y,lab:lab(p.n),ty,w:p})});/* รอบ 373: เฉพาะในร้านหลังที่ยืนอยู่ มุมที่ปิดไม่นับ */
  }catch(e){bad('หาจุดงาน',e)}return o};
 /* เลือกจุดของรอบ: สุ่มจุดตั้งต้น แล้วเอาจุดที่ใกล้จุดตั้งต้นที่สุดจนครบ (สายงานอยู่ในละแวกเดียวกัน ไม่ต้องเดินข้ามหมู่บ้านทุกจุด) จุดในรอบห่างกันอย่างน้อย gap ก้าว / rand = สุ่มทั้งรายการ */
 const pick=(L,cnt,gap,rand)=>{if(!Array.isArray(L)||L.length<cnt)return null;if(rand)return shuf(L).slice(0,cnt);const s=L[Math.floor(Math.random()*L.length)],d=a=>Math.abs(a.x-s.x)+Math.abs(a.y-s.y),R=L.slice().sort((a,b)=>d(a)-d(b)),o=[];
  for(const a of R){if(o.every(b=>Math.hypot(a.x-b.x,a.y-b.y)>=gap))o.push(a);if(o.length>=cnt)break}return o.length>=cnt?o:null};
 /* เรียงจุด: ไปจุดที่ใกล้ที่สุดก่อนเสมอ เริ่มจากที่ผู้เล่นยืน */
 const order=(L,x0,y0)=>{const o=[],R=L.slice();let x=x0,y=y0;while(R.length){let bi=0,bd=1e9;R.forEach((a,i)=>{const d=Math.hypot(a.x-x,a.y-y);if(d<bd){bd=d;bi=i}});const a=R.splice(bi,1)[0];o.push(a);x=a.x;y=a.y}return o};
 const GAPS={gate:8,leaf:12,chk:1,tree:1,sec:1};
 const mkStops=j=>{try{const P=pick(cands(j),j.cnt,GAPS[j.src]||1,!!j.rand);if(!P)return null;const O=order(P,S.x,S.y).map(a=>Object.assign({},a));if(j.src==='leaf')O.forEach((a,i)=>{a.lab='กองที่ '+(i+1)});return O}catch(e){bad('จัดสายงาน',e);return null}};
 const stopName=(j,st)=>st.ty||st.np?st.lab:(j.pn||'')+st.lab;
 const wRm=w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1);try{if(goal===w){goal=null;walk=false}}catch(e){}};
 const unplace=()=>{const r=C.r;if(r&&r.w){wRm(r.w);r.w=null}W.filter(w=>w&&w.npc==='mwcrx').forEach(wRm)};
 const place=()=>{const r=C.r,j=JM[C.k],W0=Wd();if(!r||!j||!W0||r.sell)return;const st=r.stops[r.i];if(!st||st.ty){r.w=null;return}
  const w={z:C.z,n:stopName(j,st)+' (กด Enter '+j.en+')',x:st.x,y:st.y,npc:'mwcrx',mw:1,fk:1,fid:'mwcrx',obj:1};W.push(w);r.w=w};
 const tgt=()=>{const r=C.r;if(!r)return null;if(r.sell)return ptOf('mwcrt');const st=r.stops[r.i];return st?(st.ty?st.w:r.w):null};
 const tgtName=()=>{const r=C.r,j=JM[C.k];if(!r||!j)return '';if(r.sell)return 'รถรับซื้อของเก่า';const st=r.stops[r.i];return st?stopName(j,st):''};
 const nextTxt=()=>{const r=C.r,j=JM[C.k];if(!r||!j)return '';if(r.sell){const p=ptOf('mwcrt');return 'รถรับซื้อของเก่า'+(p?' '+dirTxt(p.x,p.y):'')}const st=r.stops[r.i];if(!st)return '';return 'ต่อไป '+stopName(j,st)+' '+dirTxt(st.x,st.y)+' เหลือ '+(r.stops.length-r.i)+' '+(j.coll?'หลัง':j.u)};
 /* ---------- เงื่อนไขก่อนรับงาน ---------- */
 const other=()=>{try{const J9=JB(),F=MW.sys.cafe,Z=MW.sys.biz;return !!(J9&&J9.J&&J9.J.k)||!!(F&&F.on&&F.on())||!!(Z&&Z.on&&Z.on())}catch(e){return false}};/* รอบ 221: ทำกะบาริสต้าร้านกาแฟอยู่ก็นับเป็นงานค้าง */
 const rate=()=>{try{const T9=TM();return T9&&T9.RATE>0?T9.RATE:1}catch(e){return 1}};
 const winWait=j=>{const p=gp();if(!p)return '';const gm=((j.win[0]*60-(p.h*60+p.mi))%1440+1440)%1440;return 'อีก '+Math.max(1,Math.ceil(gm/rate()))+' นาที'};
 const hourTxt=()=>{try{const p=gp(),T9=TM();return p&&T9&&T9.hm?T9.hm(p):''}catch(e){return ''}};
 const pre=j=>{try{
   if(j.win){const p=gp();if(p&&!(p.h>=j.win[0]&&p.h<j.win[1]))return j.n+' รับได้ '+j.win[0]+' ถึง '+j.win[1]+' นาฬิกา '+winWait(j)}
   if(j.fit){const L9=LF(),f=L9&&L9.get?L9.get('fit'):null;if(f!==null&&f<j.fit)return 'สมรรถภาพต้องถึง '+(j.fit/10)+' ตอนนี้ '+(f/10)}
   if(j.kind==='vend'&&!Object.keys(vstock()).length)return 'ไม่มีเครื่องดื่มเย็นในกระเป๋า ซื้อที่ร้านสะดวกซื้อก่อน';
   if(j.area==='store'){const S9=SH();if(!S9||!S9.inStore())return 'รับได้ที่'+BDS.store}
   if(j.area==='park'){const J9=JB();if(!J9||!J9.inPark())return 'รับได้ที่'+BDS.park}}catch(e){bad('ตรวจเงื่อนไขก่อนรับงาน',e)}return ''};
 const canStart=j=>{if(!MW.inMw)return 'x';if(!okZ(j))return 'ที่นี่ไม่มีงานนี้ ไปที่ถนนในเมืองก่อน';if(jOff(j.id))return 'งานนี้ปิดรับอยู่';if(C.k||other())return BUSY;try{const HM=MW.sys.home;if(HM&&HM.inB&&HM.inB())return 'ออกจากคอนโดก่อน'}catch(e){}const J9=JB(),why=J9&&J9.canWork?J9.canWork():'';return why||pre(j)};
 const clear=()=>{unplace();C.r=null;C.s=null;C.k='';C.z=''};
 const closeOrd=()=>{try{if(mode==='menu'&&mn&&(mn.mw==='crord'||mn.mw==='crquiz')){mode='play';mn=null}}catch(e){}};
 const stopAll=()=>{closeOrd();clear()};
 /* ---------- ตัวขับ 1: งานเดินสาย ---------- */
 const start=id=>{try{const j=JM[id];if(!j||j.eng!=='route')return false;const why=canStart(j);if(why){if(why!=='x')TL(why);return false}
   const L=mkStops(j);if(!L){TL(j.area==='store'?'ร้านนี้เปิดตู้กับชั้นไม่พอสำหรับงานนี้':'ตอนนี้ยังจัดสายงานไม่ได้ รอสักครู่แล้วลองใหม่');return false}
   const now=Date.now();C.k=id;C.z=MW.zid;C.s=null;C.r={stops:L,i:0,w:null,t0:now,last:now,got:0,cnt:0,kg:0,bag:{},sell:0,qz:null};C.n++;place();seq(j.tq);act(j.ac);want();
   TL(j.take+' '+j.cnt+' '+(j.coll?'หลัง':j.u+' '+j.u+'ละ '+j.pay+' บาท')+' '+nextTxt()+MW.hint('crgo','กด G เลือก เดินอัตโนมัติ','แตะปุ่ม เดินไป'));return true}catch(e){bad('รับงานเดินสาย',e);return false}};
 const finish=txt=>{const r=C.r,j=JM[C.k];if(!r||!j)return false;const b=bonus(j.id,r.got),tot=r.got+b;clear();C.fin++;
  TL(txt+' '+j.fin+' ได้รวม '+tot+' บาท'+(b?' รวมโบนัส '+b+' บาท':'')+lvUp(j.id,r.cnt));return true};
 const advance=txt=>{const r=C.r,j=JM[C.k];if(!r||!j)return false;const st=r.stops[r.i];try{if(st&&st.ty&&goal===st.w){goal=null;walk=false}}catch(e){}unplace();r.i++;r.last=Date.now();r.qz=null;
  if(j.coll&&(r.i>=r.stops.length||r.kg>=SACK)){r.sell=1;TL(txt+' '+(r.kg>=SACK?'กระสอบเต็มแล้ว':'เก็บครบแล้ว')+' ไปขายที่'+nextTxt());return true}
  if(r.i>=r.stops.length)return finish(txt);place();TL(txt+' '+nextTxt());return true};
 const collDo=()=>{const r=C.r,j=JM[C.k],mi=ri(0,MAT.length-1),m=MAT[mi],hg=Math.max(1,Math.min(ri(m.w[0],m.w[1]),SACK-r.kg));r.bag[mi]=(r.bag[mi]|0)+hg;r.kg+=hg;r.cnt++;
  fx(m.s);fxi('mwsack',1,1.2);act(j.ac);cost(j.life);return advance('เก็บ'+m.n+' '+kgT(hg)+' ในกระสอบ '+kgT(r.kg))};
 const quizOpen=()=>{try{const r=C.r,j=JM[C.k];if(!r||!j)return false;
   if(!r.qz){const prev=ri(100,8900),use=ri(6,48),o=shuf([-10,-2,-1,1,2,10].filter(d=>use+d>=1)).slice(0,2).map(d=>use+d);r.qz={prev,cur:prev+use,use,opts:shuf([use].concat(o))};fxi('mwmeter',1);act(j.ac)}
   const q=r.qz,qt='เดือนนี้ '+q.cur+' เดือนที่แล้ว '+q.prev+' ใช้ไปกี่หน่วย';
   mnu('จดมิเตอร์น้ำ',[{t:qt,a:'re'}].concat(q.opts.map(v=>({t:v+' หน่วย',v})),[{t:'ปิดเมนู ยังไม่จด',a:'x'}]),{mw:'crquiz',ent:x=>{if(!x)return;if(x.a==='re')return TL(qt,1);mode='play';mn=null;if(x.a==='x')return TL('ยังไม่ได้จด');quizAns(x.v)}});return true}catch(e){bad('เมนูจดมิเตอร์',e);return false}};
 const quizAns=v=>{try{const r=C.r,j=JM[C.k];if(!r||!j||!j.quiz||!r.qz)return false;const st=r.stops[r.i];if(!st||Math.hypot(S.x-st.x,S.y-st.y)>NEAR){TL('ออกห่างจากมิเตอร์แล้ว');return false}
   const q=r.qz,right=v===q.use;seq(j.q);act(j.ac);cost(j.life);r.cnt++;let ok=false;if(right){ok=pay(j.id,j.pay,1);if(ok)r.got+=j.pay}
   return advance(right?'จดถูก '+(ok?'ได้ '+j.pay+' บาท':'แต่บันทึกค่าจ้างไม่สำเร็จ'):'จดผิด ที่ถูกคือ '+q.use+' หน่วย ไม่ได้เงิน')}catch(e){bad('จดมิเตอร์',e);return false}};
 const stopDo=()=>{try{const r=C.r,j=JM[C.k];if(!r||!j||r.sell)return false;const st=r.stops[r.i];if(!st)return false;
   if(Math.hypot(S.x-st.x,S.y-st.y)>NEAR){TL('ยังไม่ถึง '+dirTxt(st.x,st.y));return false}
   if(j.quiz)return quizOpen();if(j.coll)return collDo();
   seq(j.q);act(j.ac);cost(j.life);const ok=pay(j.id,j.pay,1);if(ok)r.got+=j.pay;r.cnt++;return advance(j.did+' '+(ok?'ได้ '+j.pay+' บาท':'แต่บันทึกค่าจ้างไม่สำเร็จ'))}catch(e){bad('ทำงานที่จุด',e);return false}};
 /* ร้านสะดวกซื้อถามก่อนเปิดเมนูขาย: ถ้าจุดขายนี้เป็นจุดงานที่ต้องทำตอนนี้ ทำงานแทนการเปิดเมนู */
 const hit=t=>{try{const r=C.r;if(!r||r.sell)return false;const st=r.stops[r.i];if(!st||st.ty!==t)return false;stopDo();return true}catch(e){bad('จุดงานในร้าน',e);return false}};
 const routeEnd=why=>{const r=C.r,j=JM[C.k];if(!r||!j)return;const lost=j.coll&&r.kg>0;clear();
  TL((why?why+' ':'')+'เลิก'+j.n+' '+(j.coll?(lost?'ของเก่า '+kgT(r.kg)+' ไม่ได้ขาย':'ยังไม่ได้เก็บของ'):'ทำ '+r.cnt+' '+j.u+' ได้ '+r.got+' บาท'))};
 const recySell=()=>{try{const r=C.r;if(C.k!=='jrecy'||!r){TL('ยังไม่ได้รับกระสอบ');return false}if(!r.kg){TL('กระสอบยังว่าง '+nextTxt());return false}
   const p=ptOf('mwcrt');if(!p||Math.hypot(S.x-p.x,S.y-p.y)>NEAR){TL('ต้องอยู่ที่รถรับซื้อของเก่า '+(p?dirTxt(p.x,p.y):''));return false}
   const amt=sackVal(r);if(amt<1){TL('ของยังไม่ถึง 1 บาท เก็บเพิ่มก่อน '+(r.sell?'':nextTxt()));if(r.sell&&r.i<r.stops.length&&r.kg<SACK){r.sell=0;place()}return false}
   const n=r.cnt,kg=r.kg;fxi('mwsack',2);act('mwjsack');const ok=pay('jrecy',amt,n),b=ok?bonus('jrecy',amt):0;clear();C.fin++;
   TL('ขายแล้ว '+kgT(kg)+' '+(ok?'ได้ '+(amt+b)+' บาท'+(b?' รวมโบนัส '+b+' บาท':''):'แต่บันทึกเงินไม่สำเร็จ')+lvUp('jrecy',n));return ok}catch(e){bad('ขายของเก่า',e);return false}};
 const routeTick=now=>{const r=C.r,j=JM[C.k];if(!r||!j)return;if(now-r.last>IDLE)return routeEnd('ไม่ได้ทำงานเกิน 8 นาที');
  if(j.area==='store'){const S9=SH();if(S9&&!S9.inStore())return routeEnd('ออกจากร้านแล้ว')}
  if(j.area==='park'){const J9=JB();if(J9&&J9.inPark&&!J9.inPark())return routeEnd('ออกจากสวนแล้ว')}};
 /* ---------- ตัวขับ 2: งานประจำจุด ---------- */
 const atPost=j=>{const p=ptOf(j.st);return !!p&&p.z===MW.zid&&okZ(j)&&Math.hypot(S.x-p.x,S.y-p.y)<=NEAR};
 const sGap=j=>{const g=j.gap[tod()]||j.gap.day;return rnd(g[0],g[1])};
 const shift=id=>{try{const j=JM[id];if(!j||j.eng!=='post')return false;const why=canStart(j);if(why){if(why!=='x')TL(why);return false}
   if(!atPost(j)){TL('ต้องยืนที่'+lab((ptOf(j.st)||{}).n||'จุดทำงาน')+'ก่อน');return false}
   const now=Date.now();C.k=id;C.z=MW.zid;C.r=null;C.s={t0:now,last:now,served:0,miss:0,cust:null,next:now+rnd(3000,7000),got:0,profit:0};C.n++;want();
   TL(j.on+(j.pay>0?' '+j.pu+' '+j.pay+' บาท':'')+MW.hint('crpost','มีคนมา กด Enter แล้วเลือก','มีคนมา แตะปุ่ม เลือก'));return true}catch(e){bad('เริ่มกะ',e);return false}};
 const mkCust=j=>{try{const GD=GDS();
   if(j.kind==='cafe'||j.kind==='hot'){if(!GD)return null;const P=j.kind==='cafe'?GD.secIds('cfh').concat(GD.secIds('cfi')):GD.secIds('hf');if(P.length<4)return null;const id=P[ri(0,P.length-1)],o=shuf(P.filter(k=>k!==id)).slice(0,3),q=j.kind==='hot'?ri(1,2):1;
    return {id,q,opts:shuf([id].concat(o)),t:'ลูกค้าสั่ง '+nmG(id)+' '+q+' '+unG(id)}}
   if(j.kind==='gate'){const r=Math.random(),k=r<.5?'a':r<.85?'b':'c',L=VEH.filter(v=>v[1]===k),v=L[ri(0,L.length-1)];return {dec:k,t:v[0]}}
   if(j.kind==='vend'){const st=vstock(),hv=VCAT.filter(c=>Object.keys(st).some(k=>vcat(k)===c[0])),c=hv.length&&Math.random()<.7?hv[ri(0,hv.length-1)]:VCAT[ri(0,VCAT.length-1)];return {cat:c[0],t:'ลูกค้าขอซื้อ'+c[1]}}
  }catch(e){bad('สร้างรายการสั่ง',e)}return null};
 const shiftEnd=why=>{const s=C.s,j=JM[C.k];if(!s||!j)return;closeOrd();const b=bonus(j.id,j.kind==='vend'?s.profit:s.got);clear();
  TL((why?why+' ':'')+'เลิก'+j.n+' '+(j.kind==='vend'?'ขาย '+s.served+' ชิ้น กำไร '+(s.profit+b)+' บาท':s.served+' '+j.u+' ได้ '+(s.got+b)+' บาท')+(b?' รวมโบนัส '+b+' บาท':'')+lvUp(j.id,s.served))};
 const stTick=now=>{const s=C.s,j=JM[C.k];if(!s||!j)return;if(!atPost(j))return shiftEnd('ออกจากจุดทำงานแล้ว');if(now-s.last>SIDLE)return shiftEnd('ไม่ได้ให้บริการเกิน 5 นาที');
  const u=s.cust;if(!u){if(j.kind==='vend'&&!Object.keys(vstock()).length)return shiftEnd('เครื่องดื่มเย็นในกระเป๋าหมดแล้ว');
   if(now>=s.next){const c=mkCust(j);if(!c){s.next=now+5000;return}c.due=now+SWAIT;s.cust=c;try{if(j.kind==='cafe'||j.kind==='hot'){const A9=AUS(),W0=Wd();if(A9&&W0){const o9=W0.bp(S.x,S.y,'s',350,314);A9.fxAt('mwsdoor',o9[0],o9[1],40,.55)}}}catch(e){}TL(c.t)}return}
  if(now>u.due){s.cust=null;s.miss++;s.next=now+sGap(j);closeOrd();if(s.miss>=SMISS)return shiftEnd(GONE[j.kind]+' '+MISS3[j.kind]);TL(GONE[j.kind]+' พลาดได้อีก '+(SMISS-s.miss)+' ครั้ง')}};
 const vendSell=id=>{const s=C.s,j=JM.jvend,ST=STM(),S9=SH(),P=S9&&S9.PROD[id];if(!s||!s.cust||!ST||!ST.has()||!P||vcat(id)!==s.cust.cat){TL('ขายไม่สำเร็จ เลือกใหม่');return false}const sp=vprice(id),gain=sp-P.p,now=Date.now();
  const ok=ST.tx(d=>{const op=d.op&&d.op[id]>0?1:0;if(!((d.bag[id]|0)-op>=1))return false;d.bag[id]--;if(d.bag[id]===0)delete d.bag[id];ST.why('mvend,'+id);d.cash=Math.min(1e12,d.cash+sp);d.earn=Math.min(1e12,d.earn+gain);if(!d.jx||typeof d.jx!=='object'||Array.isArray(d.jx))d.jx={};d.jx.jvend=Math.min(9999,(d.jx.jvend|0)+1)},true);
  if(!ok){TL('ไม่มี'+vname(id)+'แล้ว เลือกใหม่');return false}
  s.cust=null;s.next=now+sGap(j);s.served++;s.got+=sp;s.profit+=gain;C.paid+=gain;fx('mwice');fx('mwpickb',.7);act(j.ac);cost(j.life);
  TL('ขาย'+vname(id)+' '+sp+' บาท กำไร '+gain+' บาท');return true};
 const hotSnd=u=>{const q=[['mwtray',0,1]];let t=.5;for(let i=0;i<(u.q|0);i++){q.push(['mwtong',t]);t+=.7}q.push(['mwtray',t,2]);t+=.7;try{const GD=GDS();if(GD&&GD.CAT[u.pick]&&GD.CAT[u.pick].toast){q.push(['mwtoast',t]);t+=1}}catch(e){}q.push(['mwbag',t]);return q};
 const serve=x=>{try{const s=C.s,j=JM[C.k];if(!s||!j||!s.cust||!x)return false;if(!atPost(j)){TL('ออกจากจุดทำงานแล้ว');return false}const u=s.cust,now=Date.now();s.last=now;
   if(j.kind==='vend'){if(x.a==='no'){s.cust=null;s.next=now+sGap(j);TL(vcatN(u.cat)+'หมด ลูกค้าเดินต่อไป');return true}return vendSell(x.k)}
   const right=j.kind==='gate'?x.k===u.dec:x.k===u.id;s.cust=null;s.next=now+sGap(j);
   if(j.kind==='gate')seq(GSND[x.k]);else if(j.kind==='cafe'){const GD=GDS(),sec=GD&&GD.CAT[x.k]?GD.SEC[GD.CAT[x.k].sec]:null;seq(sec&&sec.ps?sec.ps:[['mwpot',0]])}else{u.pick=x.k;seq(hotSnd(u))}
   act(j.ac);cost(j.life);
   if(!right){s.miss++;const t=j.kind==='gate'?'ผิด คันนี้ต้อง'+GDEC[u.dec]+' ไม่ได้เงิน':'ผิด ลูกค้าสั่ง'+nmG(u.id)+' ไม่ได้เงิน';
    if(s.miss>=SMISS){shiftEnd(t+' '+MISS3[j.kind]);return false}TL(t+' พลาดได้อีก '+(SMISS-s.miss)+' ครั้ง');return false}
   const ok=pay(j.id,j.pay,1);if(ok)s.got+=j.pay;s.served++;
   const t=j.kind==='gate'?GDID[u.dec]:j.kind==='cafe'?'ส่ง'+nmG(u.id)+'แล้ว':'ส่ง'+nmG(u.id)+' '+u.q+' '+unG(u.id)+'แล้ว';
   TL(t+' '+(ok?'ได้ '+j.pay+' บาท':'แต่บันทึกค่าจ้างไม่สำเร็จ'));return ok}catch(e){bad('ให้บริการ',e);return false}};
 const ordOpen=()=>{try{const s=C.s,j=JM[C.k];if(!s||!j)return false;const u=s.cust;if(!u){TL(WAITT[j.kind]);return false}let it;
   if(j.kind==='cafe'||j.kind==='hot')it=u.opts.map(k=>({t:nmG(k),k}));else if(j.kind==='gate')it=['a','b','c'].map(k=>({t:GDEC[k],k}));
   else{const st=vstock();it=Object.keys(st).filter(k=>vcat(k)===u.cat).map(k=>({t:vname(k)+' ขาย '+vprice(k)+' บาท มีอยู่ '+st[k]+' '+vunit(k),k}));it.push({t:'บอกว่าของหมด',a:'no'})}
   mnu(ORDT[j.kind],[{t:u.t,a:'re'}].concat(it,[{t:'ปิดเมนู ยังไม่เลือก',a:'x'}]),{mw:'crord',ent:x=>{if(!x)return;if(x.a==='re')return TL(u.t,1);mode='play';mn=null;if(x.a==='x')return TL('ปิดเมนู '+WHO[j.kind]+'ยังรออยู่ กด Enter เพื่อเลือกใหม่');if(C.s&&C.s.cust===u)serve(x);else TL(GONE[j.kind])}});return true}catch(e){bad('เมนูงานประจำจุด',e);return false}};
 /* ---------- ปุ่ม G ระหว่างทำอาชีพ ป้ายรับสมัคร และรายการอาชีพ ---------- */
 const go=()=>{try{const t=tgt();if(!t){TL('ตอนนี้ไม่มีจุดที่ต้องไป');return false}if(Math.hypot(t.x-S.x,t.y-S.y)<=NEAR){TL('ถึงแล้ว');return true}goal=t;walk=true;TL('เดินไป'+tgtName());return true}catch(e){bad('เดินไปจุดงาน',e);return false}};
 const goTo=p=>{try{if(!p){TL('หาจุดนั้นไม่พบ');return false}const HM=MW.sys.home;if(HM&&HM.inB&&HM.inB()){TL('ออกจากคอนโดก่อน');return false}
   if(Math.hypot(p.x-S.x,p.y-S.y)<=NEAR){TL('ถึงแล้ว');return true}goal=p;walk=true;TL('เดินไป'+lab(p.n));return true}catch(e){bad('เดินไปจุดรับงาน',e);return false}};
 const statTxt=()=>{const j=JM[C.k],now=Date.now();if(!j)return '';if(C.r){const r=C.r;return j.n+' '+(j.coll?'เก็บ '+r.cnt+' หลัง '+(r.kg?kgT(r.kg):'กระสอบว่าง'):'ทำ '+r.cnt+' '+j.u+' ได้ '+r.got+' บาท')+' '+nextTxt()}
  const s=C.s;return j.n+' '+(j.kind==='vend'?'ขาย '+s.served+' ชิ้น กำไร '+s.profit+' บาท':s.served+' '+j.u+' ได้ '+s.got+' บาท')+(s.miss?' พลาด '+s.miss+' ครั้ง':'')+' '+(s.cust?s.cust.t:WAITT[j.kind])};
 const jobMenu=()=>{try{const j=JM[C.k];if(!j)return false;const it=[{t:statTxt(),a:'st'}];
   if(C.r){it.push({t:'เดินอัตโนมัติไป'+tgtName(),a:'go',cx:'mwcrgo'},{t:'วิธีทำงาน',a:'how'},{t:j.coll&&C.r.kg>0?'เลิกงาน ทิ้งของเก่าในกระสอบ':'เลิกงาน',a:'end'})}
   else{if(C.s&&C.s.cust)it.push({t:'เลือกให้'+WHO[j.kind]+'ที่รออยู่',a:'ord'});it.push({t:'วิธีทำงาน',a:'how'},{t:'เลิกกะ',a:'end'})}
   mnu('งานในเมือง',it,{mw:'job',ent:x=>{if(!x)return;if(x.a==='st')return TL(statTxt(),1);if(x.a==='how')return rdL('วิธีทำงาน',howOf(j),'crread',jobMenu);mode='play';mn=null;
    if(x.a==='go')return go();if(x.a==='ord')return ordOpen();if(x.a==='end'){if(C.r)routeEnd('');else if(C.s)shiftEnd('')}}});return true}catch(e){bad('เมนูงาน',e);return false}};
 const choose=id=>{const j=JM[id];if(!j)return false;if(j.st){if(C.k===id)return jobMenu();return goTo(ptOf(j.st))}return start(id)};
 const jobLine=j=>j.n+' '+whatOf(j)+' ระดับ '+(lvOf(done(j.id))+1);
 const board=which=>{try{const L=JOBS.filter(j=>j.bd===which&&okZ(j)&&!jOff(j.id));if(!L.length||!BDN[which])return false;if(C.k)return jobMenu();
   const it=L.map(j=>({t:jobLine(j)+(j.st?' ที่'+lab((ptOf(j.st)||{}).n||'จุดทำงาน'):''),j:j.id}));it.push({t:'ที่มาของค่าจ้าง',a:'src'},{t:'ปิดเมนู',a:'x'});
   mnu(which==='store'?storeN():BDN[which],it,{mw:'crboard',bd:which,ent:x=>{if(!x)return;if(x.a==='src')return rdL('ที่มาของค่าจ้าง',PAYSRC,'crread',()=>board(which));mode='play';mn=null;if(x.j)return choose(x.j);TL('ปิดเมนู')}});return true}catch(e){bad('ป้ายรับสมัครงาน',e);return false}};
 const listMenu=()=>{try{const it=JOBS.filter(j=>!jOff(j.id)).map(j=>({t:jobLine(j)+' ที่'+(j.st?lab((ptOf(j.st)||{}).n||'จุดทำงาน'):BDS[j.bd]),j:j.id}));it.push({t:'ที่มาของค่าจ้าง',a:'src'},{t:'ปิดเมนู',a:'x'});
   mnu('อาชีพในย่านรื่นรมย์'/* เมืองอื่นพูดว่า อาชีพในเมืองนี้ */,it,{mw:'crlist',ent:x=>{if(!x)return;if(x.a==='src')return rdL('ที่มาของค่าจ้าง',PAYSRC,'crread',listMenu);mode='play';mn=null;if(x.j){const j=JM[x.j];return goTo(ptOf(j.st||BDP[j.bd]))}TL('ปิดเมนู')}});return true}catch(e){bad('รายการอาชีพ',e);return false}};
 /* ปุ่มตามสถานการณ์ในเมนูโทรศัพท์ (ระบบร่างคนธรรมดาเรียก) */
 const ctx=add=>{try{if(!here9()||!C.k)return;const j=JM[C.k];if(!j)return;
   if(C.r){const t=tgt();if(t&&!walk&&Math.hypot(t.x-S.x,t.y-S.y)>NEAR)add('เดินไป'+tgtName(),()=>go(),'mwcrgo',1)}
   if(C.s&&C.s.cust)add('เลือกให้'+WHO[j.kind]+'ที่รออยู่',()=>ordOpen(),'mwcrord',1)}catch(e){bad('ปุ่มตามสถานการณ์',e)}};
 const sndNeed=()=>{try{return here9()&&C.k&&JM[C.k]?JM[C.k].snd.slice():[]}catch(e){return []}};
 /* ---------- จุดที่กด Enter ได้ ---------- */
 function villM(){board('vill')}
 function stopM(w){try{const r=C.r;if(!r||!r.w||w!==r.w){if(w&&w.npc==='mwcrx')wRm(w);TL('ตรงนี้ไม่มีงานให้ทำแล้ว');return}stopDo()}catch(e){bad('จุดงาน',e)}}
 const postM=id=>function(){try{const j=JM[id],p=ptOf(j.st);if(C.k===id&&C.s)return ordOpen();if(C.k||other())return TL(BUSY);
   mnu(lab(p?p.n:j.n),[{t:'เริ่ม'+jobLine(j),a:'go'},{t:'วิธีทำงาน',a:'how'},{t:'ปิดเมนู',a:'x'}],{mw:'crpost',ent:x=>{if(!x)return;if(x.a==='how')return rdL('วิธีทำงาน',howOf(j),'crread',postM(id));mode='play';mn=null;if(x.a==='go')shift(id);else TL('ปิดเมนู')}})}catch(e){bad('จุดทำงาน',e)}};
 function truckM(){try{const j=JM.jrecy;
   if(C.k==='jrecy'&&C.r){const r=C.r;return mnu('รถรับซื้อของเก่า',[{t:r.kg?'ขายของเก่า '+kgT(r.kg)+' ได้ราว '+sackVal(r)+' บาท':'กระสอบยังว่าง',a:r.kg?'sell':'i'},{t:'ราคารับซื้อวันนี้',a:'pr'},{t:'ปิดเมนู',a:'x'}],
    {mw:'crtruck',ent:x=>{if(!x)return;if(x.a==='i')return TL(x.t,1);if(x.a==='pr')return rdL('ราคาวันนี้',priceL(),'crread',truckM);mode='play';mn=null;if(x.a==='sell')recySell();else TL('ปิดเมนู')}})}
   if(C.k||other())return TL(BUSY);
   mnu('รถรับซื้อของเก่า',[{t:'เริ่ม'+jobLine(j),a:'go'},{t:'ราคารับซื้อวันนี้',a:'pr'},{t:'วิธีทำงาน',a:'how'},{t:'ปิดเมนู',a:'x'}],{mw:'crtruck',ent:x=>{if(!x)return;if(x.a==='pr')return rdL('ราคาวันนี้',priceL(),'crread',truckM);if(x.a==='how')return rdL('วิธีทำงาน',howOf(j),'crread',truckM);mode='play';mn=null;if(x.a==='go')start('jrecy');else TL('ปิดเมนู')}})}catch(e){bad('รถรับซื้อของเก่า',e)}}
 const HND={mwcrv:villM,mwcrb:postM('jcafe'),mwcrh:postM('jhot'),mwcrg:postM('jgate'),mwcrk:postM('jvend'),mwcrt:truckM,mwcrx:stopM};
 const DO={mwcrv:'ดูงานของหมู่บ้านและรับงาน',mwcrb:'เริ่มกะบาริสต้า หรือชงตามที่ลูกค้าสั่ง',mwcrh:'เริ่มกะตู้อาหารร้อน หรือหยิบตามที่ลูกค้าสั่ง',mwcrg:'เริ่มกะประจำไม้กั้น หรือตัดสินใจเรื่องรถที่มาถึง',mwcrk:'ตั้งแผงขายเครื่องดื่ม หรือขายให้ลูกค้า',mwcrt:'รับกระสอบ ฟังราคา หรือขายของเก่า',mwcrx:'ทำงานที่จุดนี้'};
 const put=()=>MW.npcPut(HND,DO);
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 218 ---------- */
 const NG=(()=>{try{const GD=GDS();return GD&&GD.ORD?GD.ORD.length:0}catch(e){return 0}})();
 const H18='รอบ 218: ปุ่มแผนที่ M แยกข้างในกับข้างนอกอาคาร สินค้าใหม่ '+NG+' อย่าง และอาชีพใหม่ '+JOBS.length+' อาชีพ';
 const NB18=['ปุ่มแผนที่ M ในร้านสะดวกซื้อรื่นรมย์ เห็นเฉพาะจุดในร้านกับประตูทางออก ออกมาข้างนอกแล้วเห็นเฉพาะข้างนอก ร้านเหลือจุดเดียวคือประตูทางเข้า ในคอนโดกด M ได้แล้ว เห็นเฉพาะของในชั้นที่ยืนอยู่',
  'ร้านสะดวกซื้อรื่นรมย์มีสินค้าใหม่ '+NG+' อย่าง ตู้แช่เครื่องดื่มและตู้ข้าวกล่องมีหมวดย่อยให้เลือก มีตู้ผลไม้สด ตู้ของว่าง ตู้ไอศกรีม มุมกาแฟสด ตู้อาหารร้อน ชั้นเบเกอรี่ ชั้นขนม 4 ชั้น และชั้นของใช้ กด Tab ในร้านเพื่อเลือกตู้หรือชั้น',
  'ของใช้ที่ไม่ใช่ของกิน ผ้าเย็น ทิชชู่เปียก สเปรย์น้ำแร่ หนังสือพิมพ์ นิตยสาร และอาหารแมว กด I เปิดกระเป๋า เลือกของแล้วกด Enter เพื่อใช้ ในสวนสาธารณะมีแมวจรสามตัวอยู่ข้างลานกลางสวน ซื้ออาหารแมวจากร้านไปให้ได้',
  'อาชีพใหม่ของหมู่บ้าน รับที่บอร์ดข้างป้อมยาม ส่งจดหมาย ส่งพัสดุ ส่งหนังสือพิมพ์เช้า แจกใบแจ้งข่าว จดมิเตอร์น้ำ เดินตรวจหมู่บ้าน เก็บขยะตามบ้าน ประจำไม้กั้นป้อมยาม และเก็บของเก่าไปขายที่รถรับซื้อของเก่า',
  'อาชีพใหม่ในร้าน รับที่ป้ายรับสมัครงานในร้าน เติมสินค้า เช็ดกระจกตู้แช่ ส่งน้ำดื่มถัง บาริสต้า และพนักงานตู้อาหารร้อน อาชีพใหม่ในสวน รับที่ป้ายหน้าทางเข้าสวน รดน้ำต้นไม้ กวาดใบไม้แห้ง และตั้งแผงขายเครื่องดื่มเย็นที่ลานกลางสวน',
  'กด G ตอนไม่ได้ทำงาน เลือก ดูอาชีพอื่น แล้วเลือกอาชีพ เกมพาเดินไปจุดรับสมัคร ระหว่างทำงานกด G เพื่อฟังจุดต่อไป เดินอัตโนมัติ หรือเลิกงาน ทำงานบ่อยความชำนาญขึ้นระดับ ได้โบนัสเพิ่ม',
  'งานแคชเชียร์ได้เงินตามจำนวนลูกค้าที่คิดเงินให้ คนละ 10 บาท ไม่จ่ายรายชั่วโมงแล้ว',
  'ประกาศโดย รักษ์ขนม'];
 const old18=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<218};
 const nPut18=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r217'))return 0;
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r218'&&Number.isFinite(n.id)&&(old18(n)||!/^r[2-9]\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r218');if(o){if(o.id<=mx&&NEWS.some(n=>old18(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-11',c:[C_MAP,C_SYS],gd:'r218',h:H18,b:NB18.slice()});return 1}catch(e){bad('ข่าวรอบ 218',e)}return 0};
 const newsOk18=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r218');return !!n&&!NEWS.some(x=>x&&x!==n&&old18(x)&&x.id>=n.id)};
 const TT18='แผนที่ในอาคาร สินค้า และอาชีพใหม่ รอบ 218',G18=NB18.slice(0,7);
 const gOpen18=()=>{try{menu('คู่มือ '+TT18,G18.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide18',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 218',e)}};
 const gPut18=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r218!==gOpen18){O.r218=gOpen18;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT18);if(!e){G.push([TT18,G18.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G18.length||e[1].some((t,i)=>t!==G18[i])){e[1]=G18.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง และการลงทะเบียน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[BUSY,...HOWR,...HOWS,...HOWC,...PAYSRC,H18,TT18,'อาชีพในย่านรื่นรมย์','รถรับซื้อของเก่า','จดมิเตอร์น้ำ',...priceL(),adTxt()].concat(NB18,LVN,Object.values(BDN),Object.values(DO),Object.values(GDEC),Object.values(GDID),Object.values(ORDT),Object.values(WAITT),Object.values(GONE),Object.values(MISS3),
  VEH.map(v=>v[0]),VCAT.map(v=>v[1]),MAT.map(m=>m.n),JOBS.map(j=>j.n),JOBS.map(whatOf),JOBS.map(jobLine),JOBS.filter(j=>j.eng==='route').map(j=>j.take),JOBS.filter(j=>j.eng==='route').map(j=>j.did),JOBS.filter(j=>j.eng==='route').map(j=>j.fin),JOBS.filter(j=>j.eng==='post').map(j=>j.on),JOBS.filter(j=>j.eng==='post').map(j=>j.come));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  try{const ST=STM(),A9=AUS(),W0=Wd(),GD=GDS(),S9=SH();
   T(JOBS.length===17&&Object.keys(JM).length===JOBS.length,'จำนวนอาชีพในตารางไม่ใช่ 17 หรือรหัสซ้ำ');
   T(JOBS.every(j=>/^j[a-z]{3,7}$/.test(j.id)&&(!ST||!ST.MWI[j.id])),'รหัสอาชีพผิดรูปแบบ หรือซ้ำกับรหัสของในกระเป๋า');
   T(JOBS.every(j=>typeof j.n==='string'&&/^งาน/.test(j.n)&&typeof j.d==='string'&&j.d.length>10&&!!BDN[j.bd]&&!!BDP[j.bd]&&Array.isArray(j.life)&&j.life.length===3&&j.life.every(v=>Number.isInteger(v)&&v<=0&&v>=-20)&&Array.isArray(j.snd)&&j.snd.length>0&&/^[a-z0-9]{1,10}$/.test(j.ac)),'แถวอาชีพไม่ครบ (ชื่อ คำอธิบาย ป้าย ผลต่อร่างกาย เสียง)');
   T(JOBS.filter(j=>j.eng==='route').every(j=>Number.isInteger(j.cnt)&&j.cnt>=1&&j.cnt<=12&&Number.isInteger(j.pay)&&j.pay>=0&&j.pay<=50&&(j.pay>0||j.coll===1)&&!!j.u&&!!j.take&&typeof j.pn==='string'&&!!j.en&&!!j.did&&!!j.fin&&!!GAPS[j.src]&&Array.isArray(j.tq)&&Array.isArray(j.q)),'แถวงานเดินสายไม่ครบ');
   T(JOBS.filter(j=>j.eng==='post').every(j=>!!ORDT[j.kind]&&!!WHO[j.kind]&&!!WAITT[j.kind]&&!!GONE[j.kind]&&!!MISS3[j.kind]&&!!j.on&&!!j.come&&!!j.gap&&['peak','day','night'].every(k=>Array.isArray(j.gap[k])&&j.gap[k][0]>=3000&&j.gap[k][1]>j.gap[k][0])&&Number.isInteger(j.pay)&&j.pay>=0),'แถวงานประจำจุดไม่ครบ');
   T(JOBS.every(j=>j.eng==='route'||j.eng==='post'),'ตัวขับของอาชีพไม่ถูก');
   if(A9&&A9.GRP9){T(JOBS.every(j=>j.snd.every(g=>!!A9.GRP9[g])&&(j.tq||[]).concat(j.q||[]).every(a=>!!A9.GRP9[a[0]]&&j.snd.indexOf(a[0])>=0&&(!a[2]||a[2]<=A9.GRP9[a[0]][0]))),'อาชีพใช้ชุดเสียงที่ไม่มี หรือไม่ได้ขอถอดรหัสไว้');
    T(MAT.every(m=>!!A9.GRP9[m.s]&&JM.jrecy.snd.indexOf(m.s)>=0)&&Object.keys(GSND).every(k=>GSND[k].every(a=>!!A9.GRP9[a[0]]&&JM.jgate.snd.indexOf(a[0])>=0)),'เสียงของเก่าหรือเสียงไม้กั้นไม่มีในชุดเสียง');
    T(JOBS.every(j=>!!A9.PLA9[j.ac]),'รหัสเสียงให้คนรอบตัวของอาชีพยังไม่ลงทะเบียน')}
   if(W0){T(['mwcrv','mwcrb','mwcrh','mwcrg','mwcrk','mwcrt','mwjob','mwpark'].every(t=>!!ptOf(t)),'จุดรับสมัครหรือจุดทำงานของอาชีพไม่อยู่ในแผนที่');
    T(JOBS.filter(j=>j.st).every(j=>!!ptOf(j.st)),'จุดทำงานของงานประจำจุดไม่อยู่ในแผนที่');
    JOBS.filter(j=>j.eng==='route').forEach(j=>{const n=cands(j,1).length;T(n>=j.cnt+(j.src==='sec'?0:2),j.n+' มีจุดให้เลือกไม่พอ มี '+n+' ต้องใช้ '+j.cnt)});
    T(JOBS.filter(j=>j.src==='sec').every(j=>j.sec.every(t=>!!ptOf(t))&&j.area==='store'),'จุดงานในร้านไม่ครบ')}
   T(LV.length===4&&LVN.length===4&&LVB.length===4&&LV[0]===0&&LV.every((v,i)=>i===0||v>LV[i-1])&&lvOf(0)===0&&lvOf(19)===0&&lvOf(20)===1&&lvOf(59)===1&&lvOf(60)===2&&lvOf(150)===3&&lvOf(9999)===3,'ตารางระดับความชำนาญผิด');
   T(MAT.length===6&&MAT.every((m,i)=>m.lo>0&&m.hi>=m.lo&&m.w[0]>=1&&m.w[1]>=m.w[0]&&m.w[1]<=SACK&&[0,1,7,20450,20451,99999].every(d=>{const p=prc(i,d);return Number.isInteger(p)&&p>=m.lo&&p<=m.hi})),'ราคารับซื้อของเก่าออกนอกช่วงราคาจริง');
   T(MAT[0].lo===900&&MAT[0].hi===1050&&MAT[1].lo===800&&MAT[2].lo===6000&&MAT[2].hi===6700&&MAT[3].lo===245&&MAT[3].hi===380&&MAT[4].lo===400&&MAT[4].hi===530&&MAT[5].lo===180&&MAT[5].hi===400,'ช่วงราคารับซื้อของเก่าไม่ตรงกับข้อมูลที่ศึกษา');
   T(kgT(5)==='500 กรัม'&&kgT(10)==='1 กิโลกรัม'&&kgT(12)==='1.2 กิโลกรัม'&&kgT(150)==='15 กิโลกรัม'&&bt(975)==='9 บาท 75 สตางค์'&&bt(800)==='8 บาท','ตัวแปลงน้ำหนักหรือราคาเป็นคำพูดผิด');
   {const r={bag:{1:10,2:5}},v=sackVal(r);T(v===Math.floor((10*800+5*prc(2,dayNo()))/1000)&&v>=38&&v<=41,'สูตรคิดเงินของเก่าผิด')}
   T(VEH.length>=6&&['a','b','c'].every(k=>VEH.some(v=>v[1]===k)&&!!GDEC[k]&&!!GDID[k]&&Array.isArray(GSND[k])&&GSND[k].length>0)&&VEH.every(v=>/^[abc]$/.test(v[1])),'ตารางรถที่ไม้กั้นผิด');
   if(S9&&S9.PROD){T(Object.keys(VOLD).every(k=>!!S9.PROD[k]&&S9.PROD[k].c==='cool'&&VCAT.some(a=>a[0]===VOLD[k])),'เครื่องดื่มชุดเดิมที่ขายที่แผงได้ ไม่ตรงกับตารางราคาของร้าน');
    T(vprice('water')===S9.PROD.water.p+3&&vprice('tea')===S9.PROD.tea.p+Math.round(S9.PROD.tea.p*.4)&&vprice('zzzz')===0&&vcat('water')==='cw'&&vcat('rice')===''&&vcat('zzzz')==='','ราคาขายที่แผงหรือหมวดของเครื่องดื่มผิด')}
   if(GD&&GD.SEC){T(VCAT.every(a=>!!GD.SEC[a[0]]&&GD.SEC[a[0]].at==='mwcool'),'หมวดเครื่องดื่มของแผงไม่ตรงกับตารางสินค้ากลาง');
    T(GD.secIds('cfh').concat(GD.secIds('cfi')).length>=8&&GD.secIds('hf').length>=8,'รายการสั่งของบาริสต้าหรือตู้อาหารร้อนมีไม่พอ')}
   T(NB18.length===8&&G18.length===7,'ข่าวหรือคู่มือของรอบ 218 ไม่ครบ');
   ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t)||MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))});
  }catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}return F};
 const ok1=()=>{const j=JM[C.k];if(!C.k)return !C.r&&!C.s;if(!j||other())return false;return j.eng==='route'?(!!C.r&&!C.s&&Array.isArray(C.r.stops)&&C.r.i>=0&&(C.r.i<C.r.stops.length||C.r.sell===1)):(!!C.s&&!C.r)};
 const ptsOk=()=>{const L=W.filter(w=>w&&w.npc==='mwcrx');const r=C.r;if(!r||!r.w)return L.length===0;const W0=Wd();const Z=JZ();return L.length===1&&L[0]===r.w&&!!W0&&(Z?Z.walkOk(r.w.x,r.w.y):!!W0.WK[W0.tileAt(r.w.x,r.w.y)])};
 MW.reg('career',{C,JOBS,JM,BDN,BDP,LV,LVN,LVB,MAT,VEH,VCAT,VOLD,GDEC,HOWR,HOWS,HOWC,PAYSRC,H18,NB18,TT18,G18,IDLE,SWAIT,SMISS,SIDLE,SACK,NEAR,
  okZ,here9,on:()=>!!C.k,done,lvOf,lvTxt,pay,bonus,prc,bt,kgT,priceL,adTxt,sackVal,sackTxt,vcat,vprice,vstock,whatOf,cands,pick,order,mkStops,take:start,stopDo,hit,quizOpen,quizAns,recySell,routeEnd,shift,shiftEnd,mkCust,serve,ordOpen,vendSell,
  menu:jobMenu,jobMenu,board,listMenu,choose,go,goTo,tgt,nextTxt,statTxt,ctx,sndNeed,stopAll,clear,place,unplace,selfT,ALLT,ok1,ptsOk,HND,DO,put,nPut18,newsOk18,gOpen18,gPut18,
  init:()=>{put();gPut18()},
  start:()=>{gPut18();setTimeout(()=>{gPut18()},4000)},
  tick:now=>{if(!here9()){if(C.k){if(MW.inMw){const w9='ออกจากเขตงานแล้ว';closeOrd();if(C.r)routeEnd(w9);else if(C.s)shiftEnd(w9);else stopAll()}else stopAll()}}else{try{if(C.r)routeTick(now);else if(C.s)stTick(now)}catch(e){bad('ลูปอาชีพ',e)}}
   if(now-C.tT>=2000){C.tT=now;gPut18();if(!C.nw&&MW.started){nPut18();C.nw=newsOk18()?1:0}}},
  leave:()=>{stopAll()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน อาชีพ: '+w))}catch(e){is.push('โลกปัจจุบัน อาชีพ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'career'},o||{}));
 R('cr_npc','บอร์ดงานของหมู่บ้าน จุดทำงานประจำ รถรับซื้อของเก่า และจุดงานเดินสาย กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('cr_one','ทำอาชีพได้ทีละงาน สถานะตรงกับงานที่ทำอยู่ ไม่ซ้อนกับงานส่งของ แคชเชียร์ และเก็บขยะ',ok1,()=>{stopAll()},{g:1500});
 R('cr_out','ไม่มีอาชีพค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>here9()||!C.k,()=>{stopAll()},{g:1500});
 R('cr_pts','จุดงานเดินสายอยู่ในโลกเฉพาะตอนทำงาน มีได้จุดเดียว อยู่บนช่องที่เดินได้',ptsOk,()=>{unplace();if(C.r)place()},{g:1500});
 R('cr_self','ข้อทดสอบตัวเองของตารางอาชีพ (แถวอาชีพ เสียง จุดงาน ระดับ ราคาของเก่า ข้อความ)',()=>selfT().length===0,null,{s:1});
 R('cr_news','ข่าว F5 ของรอบ 218 อยู่และอยู่เหนือข่าวรอบ 200 ถึง 217',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r217')||newsOk18(),()=>{nPut18()},{g:2500});
 R('cr_guide','คู่มือละเอียดของรอบ 218',()=>!!window.__GOPEN&&window.__GOPEN.r218===gOpen18&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT18&&Array.isArray(x[1])&&x[1].length===G18.length),()=>{gPut18()},{g:5000});
 R('cr_err','ระบบอาชีพไม่ผิดพลาด',()=>C.err===0,null);
})()}catch(e){console.error('R218 career',e);try{bugLog('รอบ 218','อาชีพโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('career','ตั้งไฟล์',e)}catch(x){}}
