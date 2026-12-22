/* ===== รอบ 233 ไฟล์ src/modern/systems/marketSystem.js ตลาดนัดรื่นรมย์ อาหารริมทางของกรุงเทพมหานคร (ผู้บงการสั่ง 18 ธ.ค. 2569 03:15 "ทำกรุงเทพฯ ให้สมบูรณ์แบบ ... มีอะไรทำเยอะ มีที่ไปเยอะ ... ต้องเป็นความจริง ห้ามมั่ว ... อันไหนที่จะทำให้เกิดบั๊กก็อย่าไปยุ่ง")
   ตลาดนัดตั้งบนลานกรวดของที่ดินว่าง ช่วงระหว่างรั้วร้านกาแฟกับรั้วร้านเช่ารถ ตรงช่องรั้วด้านเหนือหน้าทางม้าลายฝั่งตะวันออก (ผังอยู่ใน worldSystem.js ค่า MKT) ไม่เปลี่ยนกริด แผงเป็นจุดที่กด Enter ได้ 14 จุด
   1 แผง 14 แผง ขายของ 77 อย่าง แต่ละแผงเปิดปิดตามนาฬิกาของโลกปัจจุบัน (ระบบเวลา รอบ 213: 1 ชั่วโมงจริง = 1 วันในเกม) แบบตลาดจริง เช้า กลางวัน เย็น และข้าวต้มโต้รุ่งถึง 4 นาฬิกา ช่วง 4 ถึง 5 นาฬิกาปิดทุกแผง ทุกชั่วโมงจริงตลาดหมุนครบทั้งวัน ผู้เล่นทุกคนจึงได้เจอทุกแผง
   2 ซื้อ: ยืนที่แผง กด Enter เลือกของ จ่ายเงินสดทันที ของเข้ากระเป๋า เมนูไม่ปิดเอง ซื้อซ้ำได้ กินและดื่มจากกระเป๋า ผ่านระบบชีวิตประจำวันเดิม (ไม่เขียนทางกินใหม่)
   3 ของของตลาดอยู่ในตาราง IT ของไฟล์นี้ ไม่อยู่ในตารางสินค้ากลาง เพราะตารางสินค้ากลางผูกกับร้านสะดวกซื้อ (ทุกหมวดต้องมีจุดขายในร้าน งานแคชเชียร์ และงานส่งของสุ่มจากตารางนั้น) ระบบเดิมที่ไม่มีบั๊กจึงไม่ถูกแตะ
     ไฟล์นี้ลงทะเบียนของเข้าตารางเดิม 3 ตารางตอนตั้งระบบ รูปเดียวกับที่ตารางสินค้ากลางใช้: รายการของในกระเป๋า (ST.MWI) ผลต่อร่างกาย (FOOD) และจังหวะการกิน (EATQ) ของระบบชีวิตประจำวัน มีตัวกัน mk_reg คอยตรวจและลงทะเบียนซ้ำ
   4 ไม่มีช่องเซฟใหม่ ของที่ซื้ออยู่ในกระเป๋า (bag) ช่องเดิม เซฟเก่าใช้ได้ทันที รหัสของขึ้นต้นด้วย k ตามด้วยตัวอักษรของแผง ไม่ซ้ำกับตารางสินค้ากลาง (ตรวจตอนเริ่ม)
   5 เสียง: จ่ายเงินใช้เสียงแบงก์และเหรียญตามจำนวนเงินจริง (ชุดเดิม) กินและดื่มใช้เสียงบันทึกจริงชุดเดิมของระบบชีวิตประจำวัน ระบบเสียงถามชุดที่ต้องถอดรหัสจาก sndNeed ของไฟล์นี้ (แก้วน้ำแข็งและเสียงเงิน)
     รอบ 234 (ผู้บงการสั่ง 18 ธ.ค. 2569 06:08 ว่าเสียงมีอยู่แล้วในชุดเสียงที่ส่งมา และ 06:16 ให้ทำต่อ): เพิ่มเสียงบรรยากาศผู้คนของตลาด (ชั้นลูป mwmk ดังตามระยะ) เสียงทำอาหารของแผงที่ตำแหน่งแผง และเสียงทำอาหารตอนซื้อ ดูหัวข้อ เสียงของตลาด ด้านล่าง
     ของปิ้งย่าง ส้มตำ และน้ำผลไม้ปั่น ยังไม่มีเสียงทำอาหาร เพราะชุดเสียงไม่มีไฟล์เตาถ่าน ครก และเครื่องปั่นที่ชื่อตรง ไม่ใช้เสียงอื่นมาแทน
   ราคา: ที่มาอยู่ใน PSRC33 (ผู้เล่นฟังได้จากเมนูของทุกแผง) และ docs/rules/modern-world-add-r233.md
   แถวของ: [รหัส ชื่อ ลักษณนาม ราคาบาท อิ่ม น้ำ สดชื่น ตัวเลือก] หน่วยของค่าร่างกายเท่าตารางสินค้ากลาง (หนึ่งในสิบของคะแนน น้ำติดลบ = ทำให้คอแห้ง)
     ตัวเลือก: sp ใช้ช้อน (เสียงเปิดกล่อง) cr เคี้ยวกรอบ bite กี่คำ dr เครื่องดื่ม cup แก้วน้ำแข็งมีหลอด b1 ขวดดื่มรวดเดียว mx ถือได้กี่ชิ้น ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life,TM=()=>MW.sys.time,GDS=()=>MW.sys.goods;
 /* รอบ 254: จุดตั้งต้นและชื่อของตลาดในเขตที่ยืนอยู่ สาขาตลาดนัดในย่านใหม่ (ตัวสร้างเมือง mkO mkN) ย่านรื่นรมย์และที่อื่นใช้จุดตั้งต้นของระบบแผนที่เหมือนเดิม */
 const MO=()=>{const W0=Wd();try{const D9=MW.sys.dist,q=D9&&D9.mkO?D9.mkO(S.x,S.y):null;if(q)return q}catch(e){}return W0?[W0.X0,W0.Y0]:[0,0]};
 const MN=()=>{try{const D9=MW.sys.dist,n=D9&&D9.mkN?D9.mkN(S.x,S.y):'';if(n)return n}catch(e){}const M=MT();return M&&M.n?M.n:'ตลาดนัด'};
 const NEAR=2.6,KMAX=60,LOCKMAX=4000,ANNGAP=60000,SNDR=40;/* ยืนห่างแผงไม่เกิน 2.6 ก้าวจึงซื้อได้ (เท่าร้านกาแฟ) / กระเป๋าใส่ของได้ 60 ชนิด (เท่าร้านสะดวกซื้อและร้านกาแฟ) / ตัวรอเสียงทอนเงินค้างได้ไม่เกิน 4 วินาที / ประโยคเดินเข้าตลาดไม่ถี่กว่า 1 นาที / ถอดรหัสเสียงเงินเมื่ออยู่ห่างตลาดไม่เกิน 40 ก้าว */
 const MK={err:0,buy:0,spent:0,lock:0,deny:0,in:0,annT:0,tT:0,nw:0,ent:0};
 const bad=(w,e)=>{MK.err++;MW.er('market',w,e)};
 const tell=(t,i)=>MW.tell(t,i);
 /* ---------- ตารางของ ---------- */
 const IT=[
  /* ก แผงหมูปิ้งและข้าวเหนียว */
  ['kamp','หมูปิ้ง','ไม้',10,70,0,0,{bite:2,mx:20}],['kagp','ไก่ปิ้ง','ไม้',10,70,0,0,{bite:2,mx:20}],['katp','ตับไก่ปิ้ง','ไม้',10,60,0,0,{bite:2,mx:20}],['kakn','ข้าวเหนียว','ห่อ',10,150,0,0,{bite:3,mx:20}],
  /* ข แผงโจ๊ก ปาท่องโก๋ และน้ำเต้าหู้ */
  ['kbjk','โจ๊กหมู','ถ้วย',40,320,60,0,{sp:1,bite:5}],['kbje','โจ๊กหมูใส่ไข่','ถ้วย',45,360,60,0,{sp:1,bite:5}],['kbpt','ปาท่องโก๋','ชุด',20,200,-10,0,{bite:4}],['kbtf','น้ำเต้าหู้ร้อน','แก้ว',12,90,150,0,{dr:1}],
  /* ค ร้านข้าวแกง */
  ['kckw','ข้าวราดแกงเขียวหวานไก่','กล่อง',45,460,0,0,{sp:1,bite:5}],['kcpn','ข้าวราดพะแนงหมู','กล่อง',45,470,0,0,{sp:1,bite:5}],['kcpk','ข้าวราดผัดพริกแกงหมู','กล่อง',45,470,-10,0,{sp:1,bite:5}],['kcs2','ข้าวราดแกงสองอย่าง','กล่อง',55,520,0,0,{sp:1,bite:6}],['kckj','ข้าวไข่เจียว','กล่อง',35,400,0,0,{sp:1,bite:5}],
  /* ง ร้านข้าวมันไก่ */
  ['kdmt','ข้าวมันไก่ต้ม','กล่อง',50,470,30,0,{sp:1,bite:5}],['kdmf','ข้าวมันไก่ทอด','กล่อง',50,490,0,0,{sp:1,bite:5}],['kdmm','ข้าวมันไก่ผสม ไก่ต้มและไก่ทอด','กล่อง',55,500,20,0,{sp:1,bite:5}],['kdmx','ข้าวมันไก่พิเศษ','กล่อง',65,560,30,0,{sp:1,bite:6}],
  /* จ ร้านก๋วยเตี๋ยว */
  ['kens','ก๋วยเตี๋ยวหมูน้ำใส','ถ้วย',50,380,70,0,{sp:1,bite:5}],['kety','ก๋วยเตี๋ยวต้มยำหมู','ถ้วย',55,390,40,0,{sp:1,bite:5}],['kebk','บะหมี่เกี๊ยวหมูแดง','ถ้วย',55,420,60,0,{sp:1,bite:5}],['keyt','เย็นตาโฟ','ถ้วย',55,380,60,0,{sp:1,bite:5}],['kenr','ก๋วยเตี๋ยวเรือน้ำตกหมู','ถ้วย',50,370,40,0,{sp:1,bite:5}],
  /* ฉ ร้านอาหารตามสั่ง */
  ['kfkp','ข้าวกะเพราหมูสับไข่ดาว','กล่อง',60,500,-10,0,{sp:1,bite:5}],['kfkf','ข้าวผัดหมู','กล่อง',50,470,0,0,{sp:1,bite:5}],['kfkj','ข้าวไข่เจียวหมูสับ','กล่อง',45,450,0,0,{sp:1,bite:5}],['kfsw','ผัดซีอิ๊วหมู','กล่อง',50,450,0,0,{sp:1,bite:5}],['kfrn','ราดหน้าหมู','กล่อง',50,420,30,0,{sp:1,bite:5}],['kfkt','ข้าวหมูกระเทียม','กล่อง',50,470,0,0,{sp:1,bite:5}],
  /* ช ร้านข้าวขาหมูและข้าวหมูแดง */
  ['kgkm','ข้าวขาหมู','กล่อง',55,480,0,0,{sp:1,bite:5}],['kgkx','ข้าวขาหมูพิเศษ ใส่ไข่พะโล้','กล่อง',70,580,0,0,{sp:1,bite:6}],['kgmd','ข้าวหมูแดง','กล่อง',55,470,0,0,{sp:1,bite:5}],['kgmk','ข้าวหมูกรอบ','กล่อง',60,490,0,0,{sp:1,bite:5}],
  /* ซ รถเข็นผลไม้สด */
  ['khsp','สับปะรดหั่นชิ้น','ถุง',20,90,90,0,{bite:4}],['khtm','แตงโมหั่นชิ้น','ถุง',20,80,130,0,{bite:4}],['khfr','ฝรั่งหั่นชิ้น พริกเกลือ','ถุง',20,110,50,0,{cr:1,bite:4}],['khmm','มะม่วงเปรี้ยว พริกเกลือ','ถุง',25,100,40,0,{cr:1,bite:4}],
  ['khml','มะละกอสุกหั่นชิ้น','ถุง',20,90,80,0,{bite:4}],['khcp','ชมพู่หั่นชิ้น','ถุง',25,70,90,0,{cr:1,bite:4}],['khct','แคนตาลูปหั่นชิ้น','ถุง',25,80,110,0,{bite:4}],['khmp','น้ำมะพร้าวน้ำหอม','ลูก',35,30,250,0,{dr:1}],
  /* ฌ แผงน้ำชงและน้ำผลไม้ปั่น */
  ['kict','ชาไทยเย็น','แก้ว',25,80,170,60,{dr:1,cup:1,mx:5}],['kicd','ชาดำเย็น','แก้ว',20,40,180,60,{dr:1,cup:1,mx:5}],['kicm','ชามะนาว','แก้ว',25,40,190,50,{dr:1,cup:1,mx:5}],['kikf','กาแฟโบราณเย็น','แก้ว',25,70,160,130,{dr:1,cup:1,mx:5}],
  ['kiol','โอเลี้ยง','แก้ว',20,40,170,130,{dr:1,cup:1,mx:5}],['kiny','นมเย็น','แก้ว',25,90,170,0,{dr:1,cup:1,mx:5}],['kikk','โกโก้เย็น','แก้ว',25,100,160,30,{dr:1,cup:1,mx:5}],['kikh','น้ำเก๊กฮวยเย็น','แก้ว',15,30,190,0,{dr:1,cup:1,mx:5}],
  ['kitp','แตงโมปั่น','แก้ว',30,60,220,0,{dr:1,cup:1,mx:5}],['kimp','มะม่วงปั่น','แก้ว',35,90,200,0,{dr:1,cup:1,mx:5}],['kisk','น้ำส้มคั้นสด','ขวด',30,50,200,20,{dr:1,b1:1}],
  /* ญ แผงขนมไทย */
  ['kjkk','ขนมครก','กล่อง',30,200,0,0,{bite:4}],['kjkt','กล้วยทอด','ถุง',20,180,-10,0,{cr:1,bite:4}],['kjkb','ขนมเบื้อง','กล่อง',30,150,0,0,{cr:1,bite:4}],['kjrt','โรตีใส่ไข่ราดนมข้น','ชิ้น',35,260,-10,0,{bite:4}],
  ['kjmm','ข้าวเหนียวมะม่วง','กล่อง',80,350,20,0,{sp:1,bite:5}],['kjbl','บัวลอยไข่หวาน','ถ้วย',35,220,40,0,{sp:1,bite:4}],['kjlc','ลอดช่องน้ำกะทิ','ถ้วย',25,150,100,0,{sp:1,bite:3}],
  /* ฎ ร้านส้มตำไก่ย่าง */
  ['kkst','ส้มตำไทย','กล่อง',50,180,-30,0,{sp:1,bite:4}],['kksp','ส้มตำปูปลาร้า','กล่อง',50,180,-40,0,{sp:1,bite:4}],['kkgy','ไก่ย่าง','ไม้',20,120,0,0,{bite:3,mx:20}],['kkkm','คอหมูย่าง','กล่อง',70,250,0,0,{bite:4}],['kklb','ลาบหมู','กล่อง',60,230,-20,0,{sp:1,bite:4}],
  /* ฏ แผงลูกชิ้นปิ้งและของทอด */
  ['kllp','ลูกชิ้นหมูปิ้ง','ไม้',10,60,0,0,{bite:2,mx:20}],['klsk','ไส้กรอกอีสาน','ไม้',15,90,0,0,{bite:2,mx:20}],['kllt','ลูกชิ้นทอด','ถุง',20,150,-10,0,{bite:4}],['klgt','ไก่ทอด','ชิ้น',25,180,-10,0,{cr:1,bite:4}],['klpp','ปอเปี๊ยะทอด','ถุง',20,140,-10,0,{cr:1,bite:3}],['kltt','เต้าหู้ทอด','ถุง',20,130,0,0,{bite:3}],
  /* ฐ ร้านผัดไทยและหอยทอด */
  ['kmpk','ผัดไทยกุ้งสด','กล่อง',60,450,0,0,{sp:1,bite:5}],['kmpj','ผัดไทยใส่ไข่','กล่อง',50,430,0,0,{sp:1,bite:5}],['kmht','หอยทอด','กล่อง',70,430,-10,0,{sp:1,bite:5}],['kmos','ออส่วน','กล่อง',80,380,0,0,{sp:1,bite:5}],
  /* ฑ ร้านข้าวต้มโต้รุ่ง */
  ['knkm','ข้าวต้มหมู','ถ้วย',45,300,80,0,{sp:1,bite:5}],['knkp','ข้าวต้มปลา','ถ้วย',60,290,80,0,{sp:1,bite:5}],['knlm','ต้มเลือดหมู','ถ้วย',55,330,70,0,{sp:1,bite:5}],['knks','ข้าวต้มทรงเครื่อง','ถ้วย',55,330,80,0,{sp:1,bite:5}],
  /* รอบ 253 ของใหม่ 59 อย่าง แผงละ 1 ถึง 6 อย่างตามชนิดของแผง (ราคาตามช่วงของ PSRC33 แต่ละแผงไม่เกิน 12 อย่าง) */
  ['kamt','หมูทอด','ไม้',15,80,0,0,{bite:2,mx:20}],['kaeg','ไข่ปิ้ง','ไม้',15,70,0,0,{bite:2,mx:20}],['kasp','ไส้กรอกหมูปิ้ง','ไม้',10,60,0,0,{bite:2,mx:20}],
  ['kbjc','โจ๊กไก่','ถ้วย',40,310,60,0,{sp:1,bite:5}],['kbtc','น้ำเต้าหู้เย็น','แก้ว',15,80,170,0,{dr:1,cup:1,mx:5}],['kbps','ปาท่องโก๋จิ้มสังขยา','ถุง',20,170,0,0,{bite:3}],['kbtd','น้ำเต้าหู้ทรงเครื่อง','ถุง',30,180,100,0,{sp:1,bite:4}],
  ['kcgp','ข้าวราดแกงป่าหมู','กล่อง',45,450,0,0,{sp:1,bite:5}],['kcks','ข้าวราดแกงส้มผักรวมกุ้ง','กล่อง',50,430,20,0,{sp:1,bite:5}],['kcpr','ข้าวราดผัดผักรวม','กล่อง',40,400,0,0,{sp:1,bite:5}],['kckp','ข้าวราดแกงเขียวหวานลูกชิ้นปลา','กล่อง',45,450,0,0,{sp:1,bite:5}],['kcpl','ข้าวราดไข่พะโล้','กล่อง',45,440,0,0,{sp:1,bite:5}],
  ['kdnk','ข้าวมันไก่ต้มพิเศษน่อง','กล่อง',60,500,30,0,{sp:1,bite:5}],['kdkr','เครื่องในไก่ต้ม','ถุง',30,180,0,0,{sp:1,bite:4}],['kdkp','ข้าวมันเปล่า','ห่อ',15,250,0,0,{sp:1,bite:4}],
  ['kenk','ก๋วยเตี๋ยวเนื้อน้ำตก','ถ้วย',60,390,70,0,{sp:1,bite:5}],['kebd','บะหมี่หมูแดงแห้ง','ถ้วย',50,400,0,0,{sp:1,bite:5}],['kedt','ก๋วยเตี๋ยวต้มยำแห้ง','ถ้วย',50,400,0,0,{sp:1,bite:5}],['kekl','เกาเหลาหมู','ถ้วย',50,250,100,0,{sp:1,bite:5}],['kegt','ก๋วยเตี๋ยวไก่ตุ๋น','ถ้วย',60,380,80,0,{sp:1,bite:5}],
  ['kfgk','ข้าวกะเพราไก่ไข่ดาว','กล่อง',60,500,-10,0,{sp:1,bite:5}],['kfpk','ข้าวผัดพริกแกงหมู','กล่อง',60,480,-10,0,{sp:1,bite:5}],['kfpb','ผัดผักบุ้งไฟแดงราดข้าว','กล่อง',50,420,0,0,{sp:1,bite:5}],['kfkg','ข้าวผัดกุ้ง','กล่อง',70,480,0,0,{sp:1,bite:5}],['kfty','ต้มยำกุ้งน้ำข้น','ถุง',120,250,100,0,{sp:1,bite:5}],['kfsk','สุกี้น้ำหมู','ถุง',60,330,100,0,{sp:1,bite:5}],
  ['kgmm','ข้าวหมูแดงหมูกรอบ','กล่อง',60,490,0,0,{sp:1,bite:5}],['kgeg','ไข่พะโล้','ถุง',15,90,10,0,{sp:1,bite:2}],['kgsk','ข้าวหมูแดงไข่ต้ม','กล่อง',55,470,0,0,{sp:1,bite:5}],
  ['khmk','มะม่วงน้ำดอกไม้สุกหั่นชิ้น','ถุง',30,100,40,0,{bite:4}],['khmd','แตงไทยหั่นชิ้น','ถุง',20,60,90,0,{bite:4}],['khom','ส้มโอทับทิมสยามแกะเนื้อ','ถุง',40,80,60,0,{bite:4}],['khlg','ลองกอง','ถุง',40,80,60,0,{bite:4}],
  ['kilm','น้ำมะนาวเย็น','แก้ว',25,40,180,0,{dr:1,cup:1,mx:5}],
  ['kjtk','ตะโก','ห่อ',25,120,0,0,{bite:3}],['kjkg','ขนมกล้วย','ห่อ',25,130,0,0,{bite:3}],['kjsy','ข้าวเหนียวสังขยา','ห่อ',30,250,0,0,{bite:4}],['kjbc','กล้วยบวชชี','ถ้วย',25,150,30,0,{sp:1,bite:4}],['kjkh','ขนมถ้วย','ห่อ',25,120,0,0,{bite:3}],
  ['kktk','ตำข้าวโพด','ถุง',50,170,-30,0,{sp:1,bite:4}],['kktt','ตำถั่ว','ถุง',50,150,-30,0,{sp:1,bite:4}],['kknt','น้ำตกหมู','ถุง',60,250,-20,0,{sp:1,bite:5}],['kkpk','ปีกไก่ย่าง','ไม้',25,120,0,0,{bite:3,mx:20}],['kkly','ลาบไก่','ถุง',60,240,-20,0,{sp:1,bite:5}],['kkts','ต้มแซ่บกระดูกอ่อน','ถุง',80,250,100,0,{sp:1,bite:5}],
  ['klps','ลูกชิ้นปลาปิ้ง','ไม้',10,50,0,0,{bite:2,mx:20}],['klkj','ไก่จ๊อทอด','ถุง',20,120,-10,0,{cr:1,bite:3}],['klmt','มันทอด','ถุง',20,130,-10,0,{cr:1,bite:4}],['klsm','ไส้กรอกทอด','ไม้',10,60,0,0,{bite:2,mx:20}],['klnm','แหนมทอด','ถุง',30,120,-10,0,{bite:3}],
  ['kmpv','ผัดไทยวุ้นเส้นกุ้งสด','กล่อง',70,400,0,0,{sp:1,bite:5}],['kmpx','ผัดไทยห่อไข่','กล่อง',70,480,0,0,{sp:1,bite:5}],['kmpt','ผัดไทยเต้าหู้','กล่อง',50,400,0,0,{sp:1,bite:5}],['kmhk','หอยทอดกรอบ','กล่อง',70,420,-10,0,{sp:1,bite:5}],
  ['knkg','ข้าวต้มกุ้ง','ถ้วย',70,290,80,0,{sp:1,bite:5}],['knpd','ผัดผักกาดดองใส่ไข่','ถุง',50,200,0,0,{sp:1,bite:4}],['knpb','ผัดผักบุ้งไฟแดง','ถุง',50,150,0,0,{sp:1,bite:4}],['knkj','ไข่เจียวหมูสับ','ถุง',50,250,0,0,{sp:1,bite:4}],['knpt','ปลาทูทอด','ถุง',60,220,0,0,{sp:1,bite:4}],
  /* รอบ 256 ของใหม่ 28 อย่าง ใส่ถุง ห่อ ไม้ หรือแก้ว ตามที่ขายจริง (ชนิดเสียงกล่องใกล้เพดาน) แผงละไม่เกิน 12 อย่าง */
  ['kanp','หมูหวานปิ้ง','ไม้',10,70,0,0,{bite:2,mx:20}],['kakp','คอหมูปิ้ง','ไม้',15,80,0,0,{bite:2,mx:20}],['kaso','ไส้อั่วปิ้ง','ไม้',20,90,0,0,{bite:3,mx:20}],['kakd','ข้าวเหนียวดำ','ห่อ',10,150,0,0,{bite:3,mx:20}],['kask','ไส้กรอกไก่ปิ้ง','ไม้',10,60,0,0,{bite:2,mx:20}],['kbgc','น้ำเต้าหู้งาดำเย็น','แก้ว',15,80,170,0,{dr:1,cup:1,mx:5}],['kbgh','น้ำเต้าหู้งาดำร้อน','แก้ว',15,90,150,0,{dr:1}],['kbks','ขนมปังจิ้มสังขยา','ถุง',25,200,0,0,{bite:3}],['kbpn','ปาท่องโก๋จิ้มนมข้น','ถุง',20,180,0,0,{bite:3}],['kcgb','แกงเขียวหวานไก่ถุง','ถุง',40,250,60,0,{sp:1,bite:5}],['kcjt','แกงจืดเต้าหู้หมูสับถุง','ถุง',35,150,120,0,{sp:1,bite:4}],['kdks','ไก่ต้มสับ','ถุง',50,250,0,0,{sp:1,bite:4}],['kdts','ไก่ทอดสับ','ถุง',50,280,-10,0,{sp:1,bite:4}],['kdhb','ข้าวมันไก่ห่อใบตอง','ห่อ',50,480,0,0,{sp:1,bite:5}],['kdfs','ซุปฟักต้มกระดูกหมู','ถุง',20,60,150,0,{sp:1,bite:3}],['kekt','เกี๊ยวทอด','ถุง',20,120,-10,0,{cr:1,bite:3}],['kelk','ลูกชิ้นหมูลวกจิ้ม','ถุง',30,150,0,0,{bite:3}],['kgkp','ขาหมูพะโล้ถุง','ถุง',60,300,20,0,{sp:1,bite:5}],['kgms','หมูกรอบสับ','ถุง',60,300,-10,0,{bite:4}],['kgmr','หมูแดงสับ','ถุง',50,250,0,0,{bite:4}],['kgkc','กุนเชียงทอด','ถุง',30,150,-10,0,{bite:3}],['kgks','ข้าวสวยถุง','ถุง',10,200,0,0,{sp:1,bite:4}],['kltm','ทอดมันปลา','ถุง',30,150,-10,0,{bite:3}],['kmps','ปอเปี๊ยะสด','ถุง',35,150,10,0,{bite:3}],['kmmk','หมี่กรอบ','ถุง',30,200,-10,0,{cr:1,bite:4}],['knkk','ผัดคะน้าหมูกรอบ','ถุง',60,200,0,0,{sp:1,bite:4}],['knpk','ปลาเค็มทอด','ถุง',50,180,-20,0,{bite:3}],['knmk','หมูทอดกระเทียม','ถุง',50,250,-10,0,{bite:4}]];
 const ITM={},DUP=[];
 IT.forEach(r=>{const o=r[7]||{},id=r[0];if(ITM[id]){DUP.push(id);return}
  const c={id,n:r[1],u:r[2],p:r[3],h:r[4]|0,t:r[5]|0,e:r[6]|0,dr:o.dr?1:0,cup:o.cup?1:0,b1:o.b1?1:0,sp:o.sp?1:0,cr:o.cr?1:0,bite:o.bite||3,mx:o.mx||10};
  /* รูปเดียวกับตาราง FOOD และ EATQ ของระบบชีวิตประจำวัน (ตัวแปลง foodOf eatqOf ของตารางสินค้ากลาง) ของในถุงใช้เสียงแกะห่อ ของในกล่องที่ใช้ช้อนใช้เสียงเปิดกล่อง ผลไม้กรอบไม่มีเสียงล้วงซองขนม */
  const f={};if(c.dr)f.d=1;if(c.h)f.hun=c.h;if(c.t)f.thi=c.t;if(c.e)f.ene=c.e;f.s=c.dr?(c.b1?'mwdrink':'mwsip'):(c.sp?'mwbox':'mwwrap');if(c.cup)f.cup=1;c.f=f;
  c.q=c.dr?null:{n:c.bite,sp:c.sp,cr:c.cr};ITM[id]=c});
 /* ---------- แผง: รหัสจุดในแผนที่ เวลาเปิด (ชั่วโมง) เวลาปิด คนขาย คำลงท้าย ของที่ขาย ---------- */
 const ST0=[
  ['mwmka',5,10,'แม่ค้า','ค่ะ',['kamp','kagp','katp','kakn','kamt','kaeg','kasp','kanp','kakp','kaso','kakd','kask']],
  ['mwmkb',5,10,'พ่อค้า','ครับ',['kbjk','kbje','kbpt','kbtf','kbjc','kbtc','kbps','kbtd','kbgc','kbgh','kbks','kbpn']],
  ['mwmkc',6,14,'แม่ค้า','ค่ะ',['kckw','kcpn','kcpk','kcs2','kckj','kcgp','kcks','kcpr','kckp','kcpl','kcgb','kcjt']],
  ['mwmkd',6,15,'พ่อค้า','ครับ',['kdmt','kdmf','kdmm','kdmx','kdnk','kdkr','kdkp','kdks','kdts','kdhb','kdfs']],
  ['mwmke',10,21,'พ่อค้า','ครับ',['kens','kety','kebk','keyt','kenr','kenk','kebd','kedt','kekl','kegt','kekt','kelk']],
  ['mwmkf',10,22,'แม่ค้า','ค่ะ',['kfkp','kfkf','kfkj','kfsw','kfrn','kfkt','kfgk','kfpk','kfpb','kfkg','kfty','kfsk']],
  ['mwmkg',10,20,'พ่อค้า','ครับ',['kgkm','kgkx','kgmd','kgmk','kgmm','kgeg','kgsk','kgkp','kgms','kgmr','kgkc','kgks']],
  ['mwmkh',9,20,'แม่ค้า','ค่ะ',['khsp','khtm','khfr','khmm','khml','khcp','khct','khmp','khmk','khmd','khom','khlg']],
  ['mwmki',6,22,'แม่ค้า','ค่ะ',['kict','kicd','kicm','kikf','kiol','kiny','kikk','kikh','kitp','kimp','kisk','kilm']],
  ['mwmkj',10,22,'แม่ค้า','ค่ะ',['kjkk','kjkt','kjkb','kjrt','kjmm','kjbl','kjlc','kjtk','kjkg','kjsy','kjbc','kjkh']],
  ['mwmkk',11,21,'แม่ค้า','ค่ะ',['kkst','kksp','kkgy','kkkm','kklb','kakn','kktk','kktt','kknt','kkpk','kkly','kkts']],
  ['mwmkl',15,22,'พ่อค้า','ครับ',['kllp','klsk','kllt','klgt','klpp','kltt','klps','klkj','klmt','klsm','klnm','kltm']],
  ['mwmkm',16,22,'พ่อค้า','ครับ',['kmpk','kmpj','kmht','kmos','kmpv','kmpx','kmpt','kmhk','kmps','kmmk']],
  ['mwmkn',18,4,'แม่ค้า','ค่ะ',['knkm','knkp','knlm','knks','knkg','knpd','knpb','knkj','knpt','knkk','knpk','knmk']]];
 const SL=ST0.map(a=>({k:a[0],o:a[1],c:a[2],who:a[3],pol:a[4],it:a[5]})),SI={};SL.forEach(s=>{SI[s.k]=s});
 const PSRC33='ราคาของตลาดนัดรื่นรมย์ตั้งจากราคาอาหารริมทางในกรุงเทพฯ ปี 2569 ผลสำรวจอาหารจานเดียวช่วงเมษายนถึงมิถุนายน 2569 พบว่าร้านจำนวนมากปรับราคาขึ้นจานละ 5 ถึง 10 บาท จาก 40 เป็น 50 บาท และจาก 50 เป็น 60 บาท ย่านธุรกิจใจกลางเมืองเฉลี่ยจานละราว 65 บาท ย่านที่คนท้องถิ่นอยู่อาศัยราว 40 ถึง 80 บาท ตลาดนี้อยู่ในย่านที่พักอาศัย อาหารจานเดียวส่วนใหญ่จึงตั้งไว้ 45 ถึง 60 บาท ของปิ้งไม้ละ 10 บาท ราคาขนม ผลไม้ และน้ำ เป็นราคาประมาณของตลาดนัดทั่วไป มีข่าวปี 2568 ว่าร้านรถเข็นของปิ้งยังยืนราคาไม้ละ 10 บาท แต่ยังไม่ได้เทียบป้ายราคาทีละร้านในกรุงเทพฯ';
 const HOW33='ยืนที่แผง กด Enter เลือกของที่ต้องการ จ่ายเงินสดทันที คนขายใส่ถุงให้ ของเข้ากระเป๋า เมนูไม่ปิดเอง กด Enter ซ้ำเพื่อซื้อเพิ่ม กด Esc เพื่อปิดเมนู แล้วกด I เลือกในกระเป๋าเพื่อกินหรือดื่ม';
 /* ---------- ตัวช่วย ---------- */
 const MT=()=>{try{const W0=Wd();return W0&&W0.MKT?W0.MKT:null}catch(e){return null}};
 const stRow=k=>{const M=MT();return M?M.st.find(a=>a[0]===k)||null:null};
 const stName=k=>{const a=stRow(k);return a?a[3]:'แผงในตลาดนัด'};
 const hh=h=>h+' นาฬิกา';
 const hrTxt=s=>'เปิดตั้งแต่ '+hh(s.o)+' ถึง '+hh(s.c)+(s.o>s.c?'ของวันถัดไป':'');
 const tNow=()=>{try{const T9=TM(),p=T9&&T9.parts?T9.parts():null;return p&&Number.isInteger(p.h)&&p.h>=0&&p.h<=23?p:null}catch(e){return null}};
 const openAt=(s,h)=>s.o<s.c?(h>=s.o&&h<s.c):(h>=s.o||h<s.c);
 const isOpen=(s,p)=>!p||openAt(s,p.h);/* p = เวลาที่อ่านจาก tNow() ผู้เรียกส่งมาเสมอ / อ่านนาฬิกาของย่านไม่ได้ (p ว่าง) ถือว่าเปิด ไม่กั้นผู้เล่นเพราะนาฬิกาเสีย */
 const openList=p=>SL.filter(s=>isOpen(s,p));
 const nowTxt=p=>p?'ตอนนี้เวลา '+p.h+' นาฬิกา'+((p.mi|0)?' '+(p.mi|0)+' นาที':'ตรง')+' ตามนาฬิกาของโลกปัจจุบัน':'';
 /* อีกกี่นาทีจริงจะถึงเวลาเปิด (ชั่วโมง o ของนาฬิกาโลกปัจจุบัน) นาฬิกาของโลกปัจจุบันเดินเร็วกว่าเวลาจริง RATE เท่า */
 const rate=()=>{try{const T9=TM(),r=T9?+T9.RATE:1;return r>0&&Number.isFinite(r)?r:1}catch(e){return 1}};
 const waitTxt=(o,p)=>{if(!p)return '';const d=((o*3600-(p.h*3600+(p.mi|0)*60+(p.s|0)))%86400+86400)%86400,r=rate(),m=Math.max(1,Math.ceil(d/r/60));return 'จะเปิดในอีกประมาณ '+(m>=60?Math.floor(m/60)+' ชั่วโมง '+(m%60)+' นาที':m+' นาที')+(r!==1?'ตามเวลาจริง':'')};
 const dirTxt=(l,t)=>{try{const W0=Wd(),O=MO(),dx=O[0]+l-S.x,dy=O[1]+t-S.y,d=Math.round(Math.hypot(dx,dy));return d<=1?'ตรงนี้':'ทาง'+W0.dirTo(dx,dy)+' ห่างประมาณ '+d+' ก้าว'}catch(e){return ''}};
 const dirOf=k=>{const a=stRow(k);return a?dirTxt(a[1],a[2]):''};
 const atSt=k=>{try{const a=stRow(k),W0=Wd();if(!a||!W0||!MW.inMw)return false;const O=MO();return Math.hypot(S.x-(O[0]+a[1]),S.y-(O[1]+a[2]))<=NEAR}catch(e){return false}};
 const inMk=m=>{try{const M=MT(),W0=Wd();if(!M||!W0||!MW.inMw)return false;const O=MO(),l=S.x-O[0],t=S.y-O[1],r=M.r;m=m||0;return l>=r[0]-m&&l<=r[2]+m&&t>=r[1]-m&&t<=r[3]+m}catch(e){return false}};
 const cashNow=()=>{try{const E=EC();return E&&E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดตอนนี้'):''}catch(e){return ''}};
 const effOf=c=>{try{const L9=LF();return L9&&L9.effTxt?L9.effTxt(c.f):''}catch(e){return ''}};
 const lineOf=c=>c.n+' '+c.u+'ละ '+c.p+' บาท';
 const mkMenu=()=>{try{return mode==='menu'&&!!mn&&/^mk/.test(String(mn.mw||''))}catch(e){return false}};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const closeM=()=>{if(mkMenu())shut()};
 const openTxt=p=>{const L=openList(p);return L.length?'แผงที่เปิดอยู่ตอนนี้ '+L.length+' แผง '+L.map(s=>stName(s.k)+' '+dirOf(s.k)).join(' '):'ตอนนี้ปิดทุกแผง แผงแรกของเช้าวันใหม่เปิด 5 นาฬิกา '+waitTxt(5,p)};
 const hoursAll=()=>'เวลาเปิดของแต่ละแผงในตลาดนัดรื่นรมย์ '+SL.map(s=>stName(s.k)+' '+hrTxt(s)).join(' ');
 const priceList=s=>stName(s.k)+' '+s.it.map(id=>lineOf(ITM[id])).join(' ');
 /* ---------- ลงทะเบียนของเข้าตารางเดิม (กระเป๋า ผลต่อร่างกาย จังหวะการกิน) คืนจำนวนที่ต้องซ่อม เรียกซ้ำได้ ---------- */
 const chew=L9=>{let s=null,c=null;try{const E=L9.EATQ;s=E.salapao&&Array.isArray(E.salapao.c)?E.salapao.c:null;c=E.chips&&Array.isArray(E.chips.c)?E.chips.c:null}catch(e){}return{s:s||['r_eat_1','r_eat_2'],c:c||['r_eat_3','r_eat_4','r_eat_5','r_eat_6']}};
 const fSame=(a,b)=>!!a&&['d','hun','thi','ene','s','cup'].every(k=>a[k]===b[k]);
 const clash=id=>{try{const GD=GDS();return !!(GD&&GD.CAT&&GD.CAT[id])}catch(e){return false}};
 const regItems=()=>{let f=0;try{const ST=STM(),L9=LF();if(!ST||!ST.MWI||!L9||!L9.FOOD||!L9.EATQ)return 0;const CH=chew(L9);
   IT.forEach(r=>{const c=ITM[r[0]];if(!c||clash(c.id))return;const m=ST.MWI[c.id];if(!m||m.n!==c.n||m.u!==c.u||m.mx!==c.mx){ST.MWI[c.id]={n:c.n,u:c.u,mx:c.mx};f++}
    if(!fSame(L9.FOOD[c.id],c.f)){L9.FOOD[c.id]=Object.assign({},c.f);f++}
    if(c.q){const q=L9.EATQ[c.id];if(!q||q.n!==c.q.n||q.sp!==c.q.sp||!Array.isArray(q.c)||!q.c.length){L9.EATQ[c.id]={n:c.q.n,sp:c.q.sp,c:c.q.cr?CH.c:CH.s};f++}}})}catch(e){bad('ลงทะเบียนของกินของตลาด',e)}return f};
 const regOk=()=>{try{const ST=STM(),L9=LF();if(!ST||!ST.MWI||!L9||!L9.FOOD||!L9.EATQ)return false;return IT.every(r=>{const c=ITM[r[0]];if(!c)return false;const m=ST.MWI[c.id],q=L9.EATQ[c.id];return !!m&&m.n===c.n&&m.u===c.u&&m.mx===c.mx&&fSame(L9.FOOD[c.id],c.f)&&(!c.q||(!!q&&q.n===c.q.n&&q.sp===c.q.sp&&Array.isArray(q.c)&&q.c.length>0))})}catch(e){return false}};
 /* ---------- ซื้อ ---------- */
 const buy=(k,id)=>{try{const s=SI[k],c=ITM[id],ST=STM(),E=EC();if(!s||!c||s.it.indexOf(id)<0||!ST||!ST.has()||!E)return false;
   if(!atSt(k)){MK.deny++;tell('ต้องยืนที่'+stName(k)+'ก่อนจึงซื้อได้ แผงอยู่'+dirOf(k),1);return false}
   const p=tNow();if(!isOpen(s,p)){MK.deny++;closeM();tell(stName(k)+'เก็บร้านแล้ว '+hrTxt(s)+' '+nowTxt(p)+' ปิดเมนู',1);return false}
   const now=Date.now();if(now<MK.lock){tell(s.who+'กำลังทอนเงินและหยิบของให้อยู่ รอสักครู่แล้วค่อยซื้อเพิ่ม',1);return false}
   const bg=ST.get('bag')||{},have=bg[id]|0,mx=ST.MWI&&ST.MWI[id]?ST.MWI[id].mx:c.mx;
   if(have+1>mx){tell('คุณถือ'+c.n+'ได้ไม่เกิน '+mx+' '+c.u+' ในกระเป๋ามีอยู่แล้ว '+have+' '+c.u+' '+(c.dr?'ดื่ม':'กิน')+'ก่อนแล้วค่อยซื้อเพิ่ม กด I เลือกในกระเป๋า',1);return false}
   if(!(id in bg)&&Object.keys(bg).length>=Math.min(KMAX,ST.BN||KMAX)){tell('กระเป๋าของคุณใส่ของได้ไม่เกิน '+Math.min(KMAX,ST.BN||KMAX)+' ชนิด ตอนนี้ครบแล้ว กินหรือใช้ของเดิมให้หมดสักชนิดก่อน',1);return false}
   const cash=E.cash();if(cash===null||cash<c.p){tell('เงินสดไม่พอ '+c.n+' ราคา '+c.p+' บาท คุณมี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(c.p-(cash||0))+' บาท ไปทำงานหาเงินก่อน กด G ดูงาน',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=c.p))return false;d.cash-=c.p;d.bag[id]=(d.bag[id]|0)+1},true);
   if(!ok){tell('ซื้อไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   MK.buy++;MK.spent+=c.p;let t=0,t0=0;try{const A9=AUS(),g=ckOf(id);if(g&&A9&&typeof A9.fx==='function'){A9.fx(g,0);t0=CKD[g];CK.n++;CK.last=g}/* รอบ 234: คนขายทำของก่อน (ทอด ลวก หั่น เทน้ำ) แล้วจึงรับเงิน เสียงเงินเลื่อนตามความยาวของเสียงทำอาหาร ไม่ดังทับกัน */t=A9&&A9.cash?+A9.cash(c.p,t0)||0:0;{const GD=MW.sys.goods,dg=GD&&GD.isnd?GD.isnd(id,'g',t0+t+.2):0;if(dg>0)t+=dg+.2}/* รอบ 252: รับของจากคนขายแล้วเก็บเข้ากระเป๋า เสียงตามวัสดุ ต่อท้ายเสียงเงิน ไม่ทับกัน */}catch(e){}MK.lock=now+Math.min(LOCKMAX-100,Math.round((t0+t)*1000)+150);LV.next=Math.max(LV.next,MK.lock+1500);
   tell('คุณซื้อ'+c.n+' 1 '+c.u+' จ่ายเงินสด '+c.p+' บาท '+s.who+'ใส่ถุงยื่นให้ กล่าวว่า ขอบคุณ'+s.pol+' ในกระเป๋ามี '+(have+1)+' '+c.u+' '+cashNow()+' กด Enter ซื้อเพิ่ม หรือกด Esc ปิดเมนูแล้วกด I เลือกในกระเป๋าเพื่อ'+(c.dr?'ดื่ม':'กิน'),1);return true}catch(e){bad('ซื้อของที่แผง',e);return false}};
 /* ---------- เมนูของแผง ---------- */
 const title=s=>stName(s.k)+' '+s.who+'ถามว่า รับอะไรดี'+s.pol;
 const stM=k=>{try{const s=SI[k];if(!s)return;const p=tNow();
   if(!isOpen(s,p)){MK.deny++;return tell(stName(k)+'ยังไม่เปิด '+hrTxt(s)+' '+nowTxt(p)+' '+waitTxt(s.o,p)+' '+openTxt(p),1)}
   const it=s.it.map(id=>{const c=ITM[id],e=effOf(c);return{t:lineOf(c)+(e?' '+e:''),id}}).concat([{t:'ฟังรายการและราคาทั้งแผง',a:'pl'},{t:'ฟังเวลาเปิดของทุกแผงในตลาด',a:'hr'},{t:'ฟังวิธีซื้อ '+HOW33,a:'i'},{t:'ฟังที่มาของราคา',a:'src'},{t:'ปิดเมนู',a:'x'}]);
   menu(title(s),it,{mw:'mkst',ent:x=>{if(!x)return;if(x.a==='pl')return tell(priceList(s),1);if(x.a==='hr')return tell(hoursAll(),1);if(x.a==='i')return tell(HOW33,1);if(x.a==='src')return tell(PSRC33,1);if(x.a==='x'){shut();return tell('ปิดเมนู',1)}buy(k,x.id)}})}catch(e){bad('เมนูของแผง',e)}};
 const HND={},DO={};SL.forEach(s=>{HND[s.k]=()=>stM(s.k)});
 const DON={mwmka:'ซื้อหมูปิ้งและข้าวเหนียว',mwmkb:'ซื้อโจ๊ก ปาท่องโก๋ หรือน้ำเต้าหู้',mwmkc:'ซื้อข้าวแกง',mwmkd:'ซื้อข้าวมันไก่',mwmke:'ซื้อก๋วยเตี๋ยว',mwmkf:'สั่งอาหารตามสั่ง',mwmkg:'ซื้อข้าวขาหมูหรือข้าวหมูแดง',mwmkh:'ซื้อผลไม้สด',mwmki:'ซื้อน้ำชงหรือน้ำผลไม้ปั่น',mwmkj:'ซื้อขนมไทย',mwmkk:'ซื้อส้มตำไก่ย่าง',mwmkl:'ซื้อลูกชิ้นปิ้งหรือของทอด',mwmkm:'ซื้อผัดไทยหรือหอยทอด',mwmkn:'ซื้อข้าวต้ม'};
 SL.forEach(s=>{DO[s.k]=DON[s.k]||'ซื้อของที่แผง'});
 const put=()=>MW.npcPut(HND,DO);
 /* ---------- เดินเข้าตลาด: บอกครั้งเดียวต่อการเข้า ไม่ถี่กว่า 1 นาที ไม่บอกตอนนั่งในรถหรือตอนเมนูเปิดอยู่ ---------- */
 const riding=()=>{try{const C9=MW.sys.car,B9=MW.sys.bike;return !!((C9&&typeof C9.on==='function'&&C9.on())||(B9&&typeof B9.on==='function'&&B9.on()))}catch(e){return false}};
 const inTick=now=>{if(mode==='menu'&&!!mn&&mn.mw==='mkst'&&!inMk(3)){closeM();tell('คุณอยู่ห่างจากแผงแล้ว ปิดเมนูของแผง',1)}/* ถูกพาออกจากตลาดตอนเมนูเปิดอยู่ (เพื่อนเรียกไป ขึ้นรถของคนอื่น) เมนูซื้อของไม่ค้าง */
  const s=inMk(0);if(s===!!MK.in)return;MK.in=s?1:0;if(!s||!MW.inMw||riding()||mode!=='play'||now-MK.annT<ANNGAP)return;MK.annT=now;MK.ent++;const p=tNow(),L=openList(p);
  tell('คุณเดินเข้ามาใน'+MN()+' แผงเรียงสองแถวตามทางเดินกลาง '+(L.length?'ตอนนี้เปิดอยู่ '+L.length+' แผง กด Tab เลือกแผง แล้วเดินไปกด Enter':'ตอนนี้ปิดทุกแผง แผงแรกของเช้าวันใหม่เปิด 5 นาฬิกา '+waitTxt(5,p)))};
 /* ---------- ชุดเสียงที่ต้องถอดรหัส (ระบบเสียงถาม ctxFiles): แก้วน้ำแข็งเมื่อถือน้ำแก้วของตลาด เสียงเงินเมื่ออยู่ใกล้ตลาด ---------- */
 const sndNeed=()=>{const o=[];try{const ST=STM();if(!MW.inMw||!ST||!ST.has())return o;const b=ST.get('bag')||{};if(Object.keys(b).some(k=>b[k]>0&&ITM[k]&&ITM[k].cup))o.push('mwice','mwstraw','mwslurp');if(inMk(SNDR))o.push('mwbill','mwcoin')}catch(e){}return o};
 /* ---------- เสียงของตลาด (รอบ 234) เสียงบันทึกจริงจากชุดเสียงที่ผู้บงการส่งมา ตารางชุดเสียงอยู่ใน audioSystem.js (mwmkamb mwmkfry mwmkboil mwmkcut mwmkpour)
    1 เสียงทำอาหารตอนซื้อ ตามของที่ซื้อจริง: ทอดหรือผัดในกระทะ ต้มหรือลวกในหม้อน้ำเดือด หั่นผลไม้ เทน้ำลงแก้ว ของที่ไม่มีเสียงตรง (ปิ้งย่าง ตำ ปั่น ตักข้าวแกง สับไก่) ไม่มีเสียงทำอาหาร
    2 เสียงทำอาหารของแผง: แผงที่เปิดอยู่และมีเสียงตรง ดังจากตำแหน่งของแผงเป็นระยะ ทีละแผง ได้ยินในระยะ LV.R ก้าว ผู้เล่นฟังทิศเพื่อหาแผงได้
    3 บรรยากาศผู้คน: ลูปเดียว ดังตามระยะจากขอบตลาด (0 ที่ AMB.R ก้าว เต็มเมื่ออยู่ในตลาด) และตามจำนวนแผงที่เปิด ในอาคารเบาและทึบตามตัวหรี่ของแผนที่ (MW.ambF) ---------- */
 const AUD=()=>window.__AUDIO;
 const CKS={mwmkfry:['kbpt','kckj','kfkp','kfkf','kfkj','kfsw','kfrn','kfkt','kjkt','kjrt','kllt','klgt','klpp','kltt','kmpk','kmpj','kmht','kmos','kamt','kbps','kfgk','kfpk','kfpb','kfkg','klkj','klmt','klsm','klnm','kmpv','kmpx','kmpt','kmhk','knpd','knpb','knkj','knpt'],
  mwmkboil:['kbjk','kbje','kens','kety','kebk','keyt','kenr','knkm','knkp','knlm','knks','kbjc','kenk','kebd','kedt','kekl','kegt','knkg','kfty','kfsk'],
  mwmkcut:['khsp','khtm','khfr','khmm','khml','khcp','khct','khmk','khmd','khom','khlg'],
  mwmkpour:['kbtf','kict','kicd','kicm','kikf','kiol','kiny','kikk','kikh','kbtc','kilm']};
 const CKD={mwmkfry:1.15,mwmkboil:.75,mwmkcut:.98,mwmkpour:2.56};/* ความยาวของไฟล์ที่ยาวที่สุดในชุด (วินาที) บวกเผื่อ เสียงเงินเริ่มหลังจากนี้ */
 const CKI={};Object.keys(CKS).forEach(g=>CKS[g].forEach(id=>{CKI[id]=CKI[id]?'ซ้ำ':g}));
 const ckOf=id=>{const g=CKI[id];return g&&g!=='ซ้ำ'?g:''};
 const CK={n:0,last:''};
 const LIFE={mwmkb:'mwmkboil',mwmke:'mwmkboil',mwmkf:'mwmkfry',mwmkh:'mwmkcut',mwmki:'mwmkpour',mwmkl:'mwmkfry',mwmkm:'mwmkfry',mwmkn:'mwmkboil'};
 const LV={n:0,err:0,next:0,last:'',R:16,try:0};
 const lifeList=p=>{const W0=Wd();if(!W0)return [];return SL.filter(s=>LIFE[s.k]&&isOpen(s,p)).map(s=>{const a=stRow(s.k);if(!a)return null;const O=MO(),x=O[0]+a[1],y=O[1]+a[2];return{k:s.k,x,y,d:Math.hypot(S.x-x,S.y-y)}}).filter(c=>c&&c.d<=LV.R).sort((a,b)=>a.d-b.d).slice(0,3)};
 const lifeTick=now=>{try{if(now<LV.next)return;LV.next=now+1000;if(!MW.inMw||typeof ambOn==='undefined'||!ambOn||document.hidden||now<MK.lock+400||!inMk(LV.R))return;
   const A9=AUS();if(!A9||typeof A9.fxAt!=='function')return;const C=lifeList(tNow());if(!C.length)return;
   const L=C.length>1?C.filter(c=>c.k!==LV.last):C,c=L[Math.floor(Math.random()*L.length)]||C[0];LV.try++;
   if(A9.fxAt(LIFE[c.k],c.x,c.y,LV.R+2,.45))LV.n++;LV.last=c.k;LV.next=now+3000+Math.floor(Math.random()*2500)}catch(e){LV.err++;bad('เสียงทำอาหารของแผง',e)}};
 const AMB={on:0,g:0,n:0,err:0,T:0,pan:0,d:-1,G:.34,R:45,F:'r_mwmkamb_1'};
 const mkDist=()=>{try{const M=MT(),W0=Wd();if(!M||!W0)return 1e9;const O=MO(),l=S.x-O[0],t=S.y-O[1],r=M.r;return Math.hypot(Math.max(r[0]-l,0,l-r[2]),Math.max(r[1]-t,0,t-r[3]))}catch(e){return 1e9}};
 const ambG=(d,n)=>{if(!(d>=0)||!(n>0))return 0;return (d<=0?1:Math.pow(Math.max(0,1-d/AMB.R),1.6))*(.45+.55*Math.min(1,n/8))};/* d = ระยะจากขอบตลาด (ก้าว) n = จำนวนแผงที่เปิด คืน 0 ถึง 1 */
 const ambPan=d=>{try{if(!(d>.5))return 0;const M=MT(),O=MO(),r=M.r,qx=Math.max(O[0]+r[0],Math.min(O[0]+r[2],S.x)),qy=Math.max(O[1]+r[1],Math.min(O[1]+r[3],S.y)),dx=qx-S.x,dy=qy-S.y,q=Math.hypot(dx,dy);if(!(q>.5))return 0;
   const fx=DX[S.f],fy=DY[S.f],fl=Math.hypot(fx,fy)||1,pn=(dx*-(fy/fl)+dy*(fx/fl))/q*.8*Math.min(1,q/6);return Number.isFinite(pn)?Math.max(-.8,Math.min(.8,pn)):0}catch(e){return 0}};
 const ambOff=()=>{try{if(AMB.on&&typeof HOOK!=='undefined'&&typeof HOOK.bedSet==='function')HOOK.bedSet('mwmk',null,0)}catch(e){}AMB.on=0;AMB.g=0};
 const ambTick=now=>{try{if(now-AMB.T<300)return;AMB.T=now;if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function')return;
   if(!MW.inMw||typeof ambOn==='undefined'||!ambOn||document.hidden)return ambOff();
   const d=mkDist();AMB.d=d;if(!(d<AMB.R))return ambOff();
   let f=1;try{f=typeof MW.ambF==='function'?+MW.ambF():1}catch(e){f=1}if(!(f>=0&&f<=1))f=1;
   const U=AUD(),g=AMB.G*ambG(d,openList(tNow()).length)*f*(U&&U.med?U.med():1);
   if(!(g>.003)||!U||!U.KN||!U.KN.url[AMB.F])return ambOff();
   if(!U.KN.buf[AMB.F]){if(U.knWant)U.knWant(AMB.F,1);return}
   AMB.pan=ambPan(d);HOOK.bedSet('mwmk',AMB.F,g,AMB.pan,f<1?1500:20000,1,.8);AMB.on=1;AMB.n++;AMB.g=g}catch(e){AMB.err++;bad('เสียงบรรยากาศตลาดนัด',e)}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 233 ---------- */
 const H233='รอบ 233: ตลาดนัดรื่นรมย์ อาหารริมทางของกรุงเทพฯ '+SL.length+' แผง '+IT.length+' อย่าง';
 const NB233=['ตลาดนัดรื่นรมย์เปิดแล้ว อยู่บนลานกรวดของที่ดินว่าง ฝั่งใต้ของถนนเลียบเมือง ระหว่างร้านกาแฟรื่นรมย์กับร้านเช่ารถรื่นรมย์ ตรงกับทางม้าลายฝั่งตะวันออก กด M เลือก ทางเข้าตลาดนัดรื่นรมย์ แล้วเดินลงใต้ แผงเรียงสองแถวซ้ายและขวาของทางเดินกลาง กด Tab เลือกแผง',
  'มี '+SL.length+' แผง ขายอาหารริมทางของกรุงเทพฯ '+IT.length+' อย่าง หมูปิ้ง ข้าวเหนียว โจ๊ก ปาท่องโก๋ น้ำเต้าหู้ ข้าวแกง ข้าวมันไก่ ก๋วยเตี๋ยว อาหารตามสั่ง ข้าวขาหมู ผลไม้สด น้ำชงและน้ำผลไม้ปั่น ขนมไทย ส้มตำไก่ย่าง ลูกชิ้นปิ้งและของทอด ผัดไทย หอยทอด และข้าวต้มโต้รุ่ง',
  'วิธีซื้อ '+HOW33,
  'แต่ละแผงเปิดปิดตามนาฬิกาของโลกปัจจุบันเหมือนตลาดจริง 1 ชั่วโมงจริงเท่ากับ 1 วันในเกม ทุกชั่วโมงจริงตลาดจึงหมุนครบทั้งวัน ตอนเช้ามีหมูปิ้งและโจ๊ก กลางวันมีข้าวแกง ข้าวมันไก่ ก๋วยเตี๋ยว และอาหารตามสั่ง ตอนเย็นมีส้มตำ ของทอด และผัดไทย กลางคืนมีข้าวต้มโต้รุ่งถึง 4 นาฬิกา ช่วง 4 ถึง 5 นาฬิกาปิดทุกแผง แผงที่ปิดอยู่ กด Enter แล้วเกมบอกว่าอีกกี่นาทีจะเปิด และแผงไหนเปิดอยู่ตอนนั้น',
  'ราคาตั้งจากราคาอาหารริมทางในกรุงเทพฯ ปี 2569 อาหารจานเดียว 35 ถึง 80 บาท ส่วนใหญ่ 45 ถึง 60 บาท ของปิ้งไม้ละ 10 ถึง 20 บาท น้ำแก้วละ 12 ถึง 35 บาท ฟังที่มาของราคาได้ในเมนูของทุกแผง',
  'เสียงจ่ายเงิน เสียงกิน และเสียงดื่ม เป็นเสียงบันทึกจริงชุดเดิมของเกม เสียงบรรยากาศผู้คนของตลาดและเสียงทำอาหารของแผงเพิ่มในรอบ 234 อ่านรายละเอียดในข่าวรอบ 234',
  'ประกาศโดย รักษ์ขนม'];
 const TT233='ตลาดนัดรื่นรมย์ รอบ 233',GD233=NB233.slice(0,NB233.length-1);
 const old233=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<233};
 const nPut233=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r230'))return 0;/* รอข่าวรอบ 230 ลงก่อน ลำดับข่าวจะไม่สลับ (รอบ 231 และ 232 ไม่มีข่าว) */
   const o=NEWS.find(n=>n&&n.gd==='r233'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old233(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-18',c:[C_MAP,C_ITEM],gd:'r233',h:H233,b:NB233.slice()});return 1}catch(e){bad('ข่าวรอบ 233',e)}return 0};
 const newsOk233=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r233');return !!n&&!NEWS.some(x=>x&&x!==n&&(old233(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen233=()=>{try{menu('คู่มือ '+TT233,GD233.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'mkguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 233',e)}};
 const gPut233=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r233!==gOpen233){G0.r233=gOpen233;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT233);if(!e){G.push([TT233,GD233.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD233.length||e[1].some((t,i)=>t!==GD233[i])){e[1]=GD233.slice();f++}}}catch(e){}return f};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 234 (เสียงของตลาด) ตัวตรวจตอนเริ่มของเกมบังคับว่าข่าวทุกรอบต้องมีคู่มือละเอียดของตัวเอง (window.__GOPEN รหัสรอบ) ---------- */
 const H234='รอบ 234: เสียงของตลาดนัดรื่นรมย์ บรรยากาศผู้คนและเสียงทำอาหารของแผง';
 const NB234=['ตลาดนัดรื่นรมย์มีเสียงบรรยากาศผู้คนแล้ว เริ่มได้ยินเมื่ออยู่ห่างขอบตลาดไม่เกิน '+AMB.R+' ก้าว ยิ่งเดินเข้าใกล้ยิ่งดัง ดังที่สุดเมื่ออยู่ในตลาด แผงเปิดมากเสียงผู้คนยิ่งหนาแน่น ช่วง 4 ถึง 5 นาฬิกาที่ปิดทุกแผง ตลาดเงียบ',
  'แผงที่ทอดหรือผัด แผงที่ต้มหรือลวก รถเข็นผลไม้สด และแผงน้ำชง มีเสียงทำอาหารดังมาจากตำแหน่งของแผงเป็นระยะ เมื่อแผงเปิดอยู่และคุณอยู่ห่างแผงไม่เกิน '+LV.R+' ก้าว ฟังทิศของเสียงเพื่อเดินไปหาแผงได้',
  'ตอนซื้อ ของที่ทอดหรือผัดมีเสียงทอดในกระทะ ของที่ต้มหรือลวกมีเสียงน้ำเดือด ผลไม้หั่นชิ้นมีเสียงมีดหั่น น้ำชงและน้ำเต้าหู้มีเสียงเทน้ำลงแก้ว จบแล้วจึงเป็นเสียงจ่ายเงิน',
  'อยู่ในร้านกาแฟหรือในอาคาร เสียงผู้คนของตลาดจะเบาและทึบลง เมื่อปิดเสียงบรรยากาศของเกม เสียงของตลาดปิดด้วย',
  'เสียงทั้งหมดเป็นเสียงบันทึกจริง ของปิ้งย่าง ส้มตำ และน้ำผลไม้ปั่น ยังไม่มีเสียงทำอาหาร เพราะยังไม่มีเสียงบันทึกจริงของเตาถ่าน ครก และเครื่องปั่นที่ตรงกับของจริง',
  'ประกาศโดย รักษ์ขนม'];
 const old234=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<234};
 const nPut234=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r233'))return 0;/* รอข่าวรอบ 233 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const o=NEWS.find(n=>n&&n.gd==='r234'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old234(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-18',c:[C_MAP,C_FIX],gd:'r234',h:H234,b:NB234.slice()});return 1}catch(e){bad('ข่าวรอบ 234',e)}return 0};
 const newsOk234=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r234');return !!n&&!NEWS.some(x=>x&&x!==n&&(old234(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const TT234='เสียงของตลาดนัดรื่นรมย์ รอบ 234',GD234=NB234.slice(0,NB234.length-1);
 const gOpen234=()=>{try{menu('คู่มือ '+TT234,GD234.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'mkguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 234',e)}};
 const gPut234=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r234!==gOpen234){G0.r234=gOpen234;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT234);if(!e){G.push([TT234,GD234.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD234.length||e[1].some((t,i)=>t!==GD234[i])){e[1]=GD234.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>{const L=[PSRC33,HOW33,H233,TT233,hoursAll(),'ปิดเมนู','คุณอยู่ห่างจากแผงแล้ว ปิดเมนูของแผง',nowTxt({h:12,mi:20,s:0}),waitTxt(5,{h:4,mi:10,s:0}),'ฟังรายการและราคาทั้งแผง','ฟังเวลาเปิดของทุกแผงในตลาด','ฟังที่มาของราคา'].concat(NB233,NB234,[H234,TT234],Object.values(DO));
  SL.forEach(s=>{L.push(title(s),priceList(s),stName(s.k),hrTxt(s))});IT.forEach(r=>{const c=ITM[r[0]];if(c)L.push(c.n,c.u,lineOf(c))});return L};
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  try{const ST=STM(),A9=AUS(),W0=Wd(),GD=GDS(),L9=LF(),M=MT();
   T(DUP.length===0&&IT.length===Object.keys(ITM).length,'รหัสของในตลาดซ้ำกัน '+DUP.join(' '));
   T(IT.every(r=>/^k[a-z][a-z0-9]{2}$/.test(r[0])),'รหัสของในตลาดผิดรูปแบบ');
   T(IT.every(r=>{const c=ITM[r[0]];return !!c&&Number.isInteger(c.p)&&c.p>=5&&c.p<=200&&typeof c.n==='string'&&c.n.length>1&&typeof c.u==='string'&&!!c.u&&Number.isInteger(c.mx)&&c.mx>=1&&c.mx<=20&&Number.isInteger(c.bite)&&c.bite>=1&&c.bite<=8}),'แถวของในตลาดไม่ครบ (ราคา ชื่อ ลักษณนาม จำนวนที่ถือได้ จำนวนคำ)');
   T(IT.every(r=>{const c=ITM[r[0]];return !!c&&c.h>=0&&c.h<=600&&c.t>=-50&&c.t<=800&&c.e>=0&&c.e<=200&&(c.dr?c.t>0:c.h>0)&&(c.cup+c.b1)<=1&&(c.dr||!(c.cup||c.b1))}),'ผลต่อร่างกายของของในตลาดออกนอกช่วง หรือภาชนะของเครื่องดื่มผิด');
   if(GD&&GD.CAT)T(IT.every(r=>!GD.CAT[r[0]]),'รหัสของในตลาดซ้ำกับตารางสินค้ากลาง');
   T(SL.length===14&&new Set(SL.map(s=>s.k)).size===14&&SL.every(s=>Number.isInteger(s.o)&&Number.isInteger(s.c)&&s.o>=0&&s.o<=23&&s.c>=0&&s.c<=23&&s.o!==s.c&&/^(แม่ค้า|พ่อค้า)$/.test(s.who)&&/^(ค่ะ|ครับ)$/.test(s.pol)&&(s.who==='แม่ค้า')===(s.pol==='ค่ะ')),'ตารางแผงผิด (จำนวน รหัส เวลาเปิดปิด คนขาย)');
   T(SL.every(s=>Array.isArray(s.it)&&s.it.length>=3&&s.it.length<=12&&new Set(s.it).size===s.it.length&&s.it.every(id=>!!ITM[id])),'แผงขายของที่ไม่มีในตาราง หรือจำนวนของต่อแผงผิด');
   T(IT.every(r=>SL.some(s=>s.it.indexOf(r[0])>=0)),'มีของในตารางที่ไม่มีแผงไหนขาย');
   {let gap=[];for(let h=0;h<24;h++){if(!SL.some(s=>openAt(s,h)))gap.push(h)}T(gap.length===1&&gap[0]===4,'ช่วงเวลาที่ไม่มีแผงเปิดต้องมีเฉพาะ 4 นาฬิกา พบ '+gap.join(' '))}
   T(openAt(SI.mwmkn,23)&&openAt(SI.mwmkn,0)&&openAt(SI.mwmkn,3)&&!openAt(SI.mwmkn,4)&&!openAt(SI.mwmkn,17)&&openAt(SI.mwmka,5)&&!openAt(SI.mwmka,10)&&isOpen(SI.mwmka,null),'ตัวคิดเวลาเปิดปิดของแผงผิด');
   if(W0){T(!!M&&Array.isArray(M.st)&&M.st.length===SL.length&&SL.every(s=>{const a=stRow(s.k);if(!a)return false;const w=W0.PT.find(q=>q.npc===s.k);return !!w&&w.x===W0.X0+a[1]&&w.y===W0.Y0+a[2]&&W0.tileL(a[1],a[2])===W0.T.GRAVEL&&W0.inR(a[1],a[2],M.r)&&W0.inR(a[1],a[2],W0.LOTA.in)})&&!!M&&W0.tileL(M.ent[0],M.ent[1])===W0.T.GRAVEL,'จุดของแผงในแผนที่ไม่ตรงกับตารางแผง หรือไม่อยู่บนลานกรวดของที่ดินว่าง');
    if(M)T([W0.STO.plot,W0.CAF.plot,W0.RC.plot].every(P=>M.r[2]<P[0]||M.r[0]>P[2]||M.r[3]<P[1]||M.r[1]>P[3]),'กรอบของตลาดทับแปลงของร้านอื่น')}
   if(ST&&ST.MWI&&L9&&L9.FOOD)T(regOk(),'ของในตลาดยังไม่อยู่ในรายการของในกระเป๋า หรือตารางของกิน');
   if(L9&&L9.effTxt)T(IT.every(r=>{const t=effOf(ITM[r[0]]);return typeof t==='string'&&t.length>0}),'ของในตลาดบางอย่างไม่มีคำบอกผลต่อร่างกาย');
   if(A9&&A9.GRP9)T(['mwbill','mwcoin','mwice','mwstraw','mwslurp','mwsip','mwdrink','mwwrap','mwbox','mwspoon','mwgulp'].every(g=>!!A9.GRP9[g]),'ชุดเสียงที่ตลาดใช้ไม่ครบในตารางเสียง');
   T(Object.keys(HND).length===14&&SL.every(s=>typeof HND[s.k]==='function'&&typeof DO[s.k]==='string'&&!!DON[s.k]),'ตัวรับปุ่ม Enter ของแผงไม่ครบ');
   T(NB233.length===7&&GD233.length===6,'ข่าวหรือคู่มือของรอบ 233 ไม่ครบ');
   {const T9=TM();if(T9)T(T9.RATE===24,'ข่าวของตลาดบอกว่า 1 ชั่วโมงจริงเท่ากับ 1 วันในเกม แต่อัตราเร็วของนาฬิกาโลกปัจจุบันไม่ใช่ 24 เท่าแล้ว ต้องแก้ข้อความ')}
   T(waitTxt(5,{h:4,mi:0,s:0})==='จะเปิดในอีกประมาณ '+Math.ceil(60/rate())+' นาที'+(rate()!==1?'ตามเวลาจริง':'')&&waitTxt(5,null)===''&&/^ตอนนี้เวลา 7 นาฬิกาตรง/.test(nowTxt({h:7,mi:0}))&&/^ตอนนี้เวลา 7 นาฬิกา 5 นาที/.test(nowTxt({h:7,mi:5})),'ตัวบอกเวลาและเวลารอเปิดของแผงผิด');
   ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t)||MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))});
   /* รอบ 234: เสียงของตลาด */
   T(Object.keys(CKS).every(g=>CKS[g].length>0&&CKS[g].every(id=>!!ITM[id]&&CKI[id]===g))&&Object.keys(CKS).every(g=>CKD[g]>0&&CKD[g]<3),'ตารางเสียงทำอาหารของของในตลาดผิด (รหัสของไม่มีจริง ซ้ำสองชุด หรือไม่มีความยาว)');
   T(Object.keys(LIFE).every(k=>!!SI[k]&&!!CKS[LIFE[k]]&&SI[k].it.some(id=>ckOf(id)===LIFE[k])),'เสียงทำอาหารของแผงไม่ตรงกับของที่แผงขาย');
   T(IT.every(r=>{const g=ckOf(r[0]),c=ITM[r[0]];return !g||(g==='mwmkpour'?!!c.dr:!c.dr)}),'เสียงเทน้ำต้องเป็นเครื่องดื่ม เสียงทอด ต้ม หั่น ต้องเป็นของกิน');
   T(ambG(0,14)===1&&ambG(AMB.R,14)===0&&ambG(0,0)===0&&ambG(10,14)>ambG(30,14)&&ambG(0,2)<ambG(0,9)&&ambG(5,14)<=1&&ambG(NaN,5)===0,'สูตรความดังของบรรยากาศตลาดผิด');
   T(AMB.G>0&&AMB.G<=.5&&AMB.R>=30&&AMB.R<=49&&LV.R>=10&&LV.R<AMB.R,'ค่าความดังหรือระยะได้ยินของเสียงตลาดออกนอกช่วง');
   if(A9&&A9.GRP9){T(['mwmkamb','mwmkfry','mwmkboil','mwmkcut','mwmkpour'].every(g=>!!A9.GRP9[g])&&A9.GRP9.mwmkamb[0]===1&&A9.GRP9.mwmkfry[0]===3&&A9.GRP9.mwmkboil[0]===4&&A9.GRP9.mwmkcut[0]===3&&A9.GRP9.mwmkpour[0]===1,'ชุดเสียงของตลาดนัดไม่ครบในตารางเสียง');
    T(typeof A9.fx==='function'&&typeof A9.fxAt==='function'&&typeof A9.F34==='function'&&A9.F34().length===12&&A9.F34().includes(AMB.F),'ตัวเล่นเสียงหรือรายการไฟล์เสียงของตลาดนัดไม่ครบ')}
   T(NB234.length===6&&NB234.every(t=>typeof t==='string'&&t.length>8)&&GD234.length===5&&NB234[0].includes('ไม่เกิน '+AMB.R+' ก้าว')&&NB234[1].includes('ไม่เกิน '+LV.R+' ก้าว'),'ข่าวหรือคู่มือเรื่องเสียงของตลาดไม่ครบ หรือระยะในข่าวไม่ตรงค่าจริง');
  }catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}return F};
 MW.reg('market',{MK,IT,ITM,SL,SI,PSRC33,HOW33,H233,NB233,TT233,GD233,NEAR,KMAX,LOCKMAX,
  MO,MN,MT,stRow,stName,hrTxt,tNow,nowTxt,waitTxt,rate,openAt,isOpen,openList,openTxt,hoursAll,priceList,lineOf,title,atSt,inMk,buy,stM,regItems,regOk,sndNeed,inTick,riding,mkMenu,closeM,
  selfT,ALLT,HND,DO,put,nPut233,newsOk233,gOpen233,gPut233,
  CKS,CKD,CKI,ckOf,CK,LIFE,LV,lifeList,lifeTick,AMB,mkDist,ambG,ambPan,ambOff,ambTick,H234,NB234,TT234,GD234,nPut234,newsOk234,gOpen234,gPut234,
  init:()=>{put();regItems();gPut233();gPut234()},
  start:()=>{put();regItems();gPut233();gPut234();setTimeout(()=>{try{regItems();gPut233();gPut234()}catch(e){}},4000)},
  tick:now=>{try{inTick(now)}catch(e){bad('ลูปตลาดนัด',e)}ambTick(now);lifeTick(now);
   if(now-MK.tT>=2000){MK.tT=now;gPut233();gPut234();if(!MK.nw&&MW.started){nPut233();nPut234();MK.nw=newsOk233()&&newsOk234()?1:0}}},
  enter:()=>{MK.in=inMk(0)?1:0},
  leave:()=>{MK.in=0;MK.lock=0;closeM();ambOff();LV.next=0},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ตลาดนัด: '+w))}catch(e){is.push('โลกปัจจุบัน ตลาดนัด: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'market'},o||{}));
 R('mk_npc','แผงทั้ง 14 แผงของตลาดนัดรื่นรมย์ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('mk_reg','ของกินของตลาดนัดอยู่ในรายการของในกระเป๋าและตารางของกินครบ (ซื้อแล้วกินได้จากกระเป๋า)',regOk,()=>{regItems()},{g:500});
 R('mk_lock','ตัวรอเสียงทอนเงินของตลาดนัดไม่ค้างนานเกิน 4 วินาที',()=>!MK.lock||MK.lock-Date.now()<=LOCKMAX,()=>{MK.lock=0},{g:500});
 R('mk_menu','ไม่มีเมนูของแผงค้างเมื่อไม่ได้ยืนอยู่ในตลาดนัดในโลกปัจจุบัน',()=>{try{return !(mode==='menu'&&!!mn&&mn.mw==='mkst')||(MW.inMw&&inMk(3))}catch(e){return true}},()=>{closeM()},{g:1500});
 R('mk_in','สถานะอยู่ในตลาดนัดตรงกับตำแหน่งจริง',()=>!MW.inMw||!!MK.in===inMk(0),()=>{MK.in=inMk(0)?1:0},{g:2000});
 R('mk_news','ข่าว F5 ของรอบ 233 อยู่และอยู่เหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r230')||newsOk233(),()=>{nPut233()},{g:2500});
 R('mk_guide','คู่มือละเอียดของรอบ 233',()=>!!window.__GOPEN&&window.__GOPEN.r233===gOpen233&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT233&&Array.isArray(x[1])&&x[1].length===GD233.length),()=>{gPut233()},{g:2500});
 R('mk_self','ข้อทดสอบตัวเองของตลาดนัด (ของ ราคา แผง เวลาเปิด จุดในแผนที่ เสียง ข้อความ)',()=>selfT().length===0,null,{s:1});
 R('mk_err','ระบบตลาดนัดไม่ผิดพลาด',()=>MK.err===0,null);
 R('mk_amb','ลูปบรรยากาศผู้คนของตลาดนัดดังเฉพาะตอนอยู่ในโลกปัจจุบัน เปิดเสียงบรรยากาศ อยู่ห่างขอบตลาดไม่เกิน 45 ก้าว และมีแผงเปิด',()=>{try{return !AMB.on||(!!MW.inMw&&typeof ambOn!=='undefined'&&!!ambOn&&mkDist()<AMB.R+3&&openList(tNow()).length>0)}catch(e){return true}},()=>{ambOff()},{g:3000});
 R('mk_ambg','ความดังของบรรยากาศตลาดนัดเป็นตัวเลขและไม่เกินเพดาน',()=>Number.isFinite(AMB.g)&&AMB.g>=0&&AMB.g<=AMB.G+.001&&Number.isFinite(AMB.pan)&&Math.abs(AMB.pan)<=.8,()=>{ambOff();AMB.pan=0},{g:1000});
 R('mk_life','ตัวจับจังหวะเสียงทำอาหารของแผงไม่ค้าง (รอบถัดไปไม่ไกลเกิน 12 วินาที)',()=>!(LV.next-Date.now()>12000),()=>{LV.next=0},{g:2000});
 R('mk_snd','เสียงของตลาดนัดไม่ผิดพลาด',()=>AMB.err===0&&LV.err===0,null);
 R('mk_news234','ข่าว F5 ของรอบ 234 อยู่และอยู่เหนือข่าวรอบ 233',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r233')||newsOk234(),()=>{nPut234()},{g:2500});
 R('mk_guide234','คู่มือละเอียดของรอบ 234 (เสียงของตลาดนัด)',()=>!!window.__GOPEN&&window.__GOPEN.r234===gOpen234&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT234&&Array.isArray(x[1])&&x[1].length===GD234.length),()=>{gPut234()},{g:2500});
})()}catch(e){console.error('R233 market',e);try{bugLog('รอบ 233','ตลาดนัดโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('market','ตั้งไฟล์',e)}catch(x){}}
