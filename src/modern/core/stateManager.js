/* ===== รอบ 206 ถึง 209 โลกปัจจุบัน ไฟล์ src/modern/core/stateManager.js ศูนย์กลางสถานะ (กฎหมวด 31 ข้อ 31.4.3)
   ข้อมูลโลกปัจจุบันของผู้เล่นอยู่ใน S.mw ก้อนเดียว แก้ได้ทางฟังก์ชันของไฟล์นี้เท่านั้น
   ST.set(ช่อง,ค่า) ตั้งค่าทีละช่อง ค่าเสียถูกปฏิเสธและฟ้อง / ST.tx(ฟังก์ชัน,ธุรกรรมใหญ่) ทำบนสำเนา ผ่านตัวตรวจครบทุกช่องจึงแทนของจริง ไม่ผ่านยกเลิกทั้งชุด ธุรกรรมใหญ่สั่งบันทึกทันที
   ทุกช่องมีสคีมา (ชนิด ช่วง ค่าเริ่มต้น) ช่องที่ไม่รู้จัก (มาจากเกมรุ่นใหม่กว่า) ไม่ลบทิ้ง และไม่ตรวจ
   เซฟเก่าที่ไม่มี S.mw = ยังไม่เคยมาโลกปัจจุบัน สร้างให้ตอนมาถึงครั้งแรกเท่านั้น (ST.ensure) ไม่สร้างให้คนที่ไม่เคยมา
   เวลาที่เก็บเป็นเวลาเซิร์ฟเวอร์ (ไม่ขึ้นกับนาฬิกาเครื่อง) ห้ามใช้ |0 กับตัวเลขที่อาจเกินสองพันล้าน
   รอบ 207 (กฎหมวด 34 ร่างคนธรรมดาในโลกมนุษย์): ร่างในโลกปัจจุบันมีเงินสด (cash หน่วยบาท) และของในกระเป๋า (bag) ของตัวเอง แยกจากของโลกผู้ฝึกตนทั้งหมด
     คนที่เกิดในโลกนี้มีของติดตัวอยู่แล้ว ร่างที่เจ้าเข้ามาอยู่จึงมีของตั้งต้นตั้งแต่มาถึงครั้งแรก เซฟรอบ 206 ที่ยังไม่มีสองช่องนี้ได้ของตั้งต้นจากตัวซ่อม (ไม่ใช่ค่าเสีย)
     ของในกระเป๋าที่รหัสยังไม่รู้จัก (มาจากเกมรุ่นใหม่กว่า) ไม่ลบทิ้ง กันของหายตอนเปิดเกมรุ่นเก่าที่ค้างในแคช
   รอบ 209 (ชีวิตในเมือง): ของกินจากร้านสะดวกซื้อ ค่าของร่างกาย (อิ่ม น้ำ ความสดชื่น) สมรรถภาพ และสถิติงาน เป็นช่องใหม่ในสคีมา เซฟเดิมได้ค่าเริ่มต้นจากตัวเติมช่อง (ST.mig) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const DAY=86400000,T0=1e12;/* เวลาที่ถูกต้องต้องหลังปี 2544 และไม่เกินเวลาเซิร์ฟเวอร์บวกหนึ่งวัน */
 /* ของที่มีได้ในกระเป๋าของร่างในโลกปัจจุบัน: รหัส ชื่อ ลักษณนาม จำนวนสูงสุดต่อชนิด / CASH0 เงินสดในกระเป๋าสตางค์ของร่างตอนมาถึงครั้งแรก (บาท) */
 /* กฎของผู้บงการ (16 พ.ย. 2569): ห้ามมีระบบบัตรใดๆ ในเกม ร่างนี้จึงไม่มีบัตรใดๆ ในกระเป๋า */
 const MWI={phone:{n:'โทรศัพท์มือถือ',u:'เครื่อง',mx:3},wallet:{n:'กระเป๋าสตางค์',u:'ใบ',mx:3},
  /* รอบ 209: ของกินและเครื่องดื่มจากร้านสะดวกซื้อ (ราคาและผลต่อร่างกายอยู่ในระบบร้านและระบบชีวิตประจำวัน) */
  water:{n:'น้ำดื่ม 600 มิลลิลิตร',u:'ขวด',mx:20},milk:{n:'นมจืด 225 มิลลิลิตร',u:'กล่อง',mx:20},tea:{n:'ชาเขียว 500 มิลลิลิตร',u:'ขวด',mx:20},coffee:{n:'กาแฟกระป๋อง',u:'กระป๋อง',mx:20},
  ojuice:{n:'น้ำส้ม 350 มิลลิลิตร',u:'ขวด',mx:20},energy:{n:'เครื่องดื่มชูกำลัง',u:'ขวด',mx:20},rice:{n:'ข้าวกะเพราไก่ไข่ดาว อุ่นแล้ว',u:'กล่อง',mx:10},friedrice:{n:'ข้าวผัดหมู อุ่นแล้ว',u:'กล่อง',mx:10},
  noodle:{n:'บะหมี่ถ้วย ยังไม่ได้เติมน้ำร้อน',u:'ถ้วย',mx:20},noodleh:{n:'บะหมี่ถ้วย เติมน้ำร้อนแล้ว',u:'ถ้วย',mx:5},bread:{n:'ขนมปังไส้สังขยา',u:'ชิ้น',mx:20},chips:{n:'มันฝรั่งทอดกรอบ',u:'ซอง',mx:20},fruit:{n:'ฝรั่งตัดแต่งพร้อมทาน',u:'ถ้วย',mx:10}};
 const BAG0=()=>({phone:1,wallet:1}),CASH0=15000,/* รอบ 213: ผู้บงการสั่ง 7 ธ.ค. 2569 12:25 เงินตั้งต้น 15,000 บาท (เดิม 1,000) */IDRX=/^[a-z][a-z0-9_]{0,23}$/,BQ=9999,BN=64;
 const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const bagOk=v=>isObj(v)&&Object.keys(v).length<=BN&&Object.keys(v).every(k=>IDRX.test(k)&&Number.isInteger(v[k])&&v[k]>=0&&v[k]<=(MWI[k]?MWI[k].mx:BQ));
 /* ซ่อมกระเป๋า: ไม่ใช่ก้อนข้อมูลเลย ใช้ของตั้งต้น / ก้อนข้อมูลที่ถูกบางส่วน เก็บทุกชนิดที่จำนวนเป็นตัวเลข ปัดให้อยู่ในช่วง ทิ้งเฉพาะรหัสเสียและจำนวนที่ไม่ใช่ตัวเลข (ไม่เติมของตั้งต้นให้กระเป๋าที่ผู้เล่นใช้ของหมดเอง) */
 const bagFix=v=>{if(!isObj(v))return BAG0();const o={};Object.keys(v).filter(k=>IDRX.test(k)).slice(0,BN).forEach(k=>{const q=v[k];if(typeof q!=='number'||!Number.isFinite(q))return;o[k]=Math.max(0,Math.min(MWI[k]?MWI[k].mx:BQ,Math.round(q)))});return o};
 const SCH={
  v:{t:'int',min:1,max:9,d:()=>1,n:'รุ่นของข้อมูล',fd:1},/* fd = ค่าเสียใช้ค่าเริ่มต้นเสมอ (ไม่ปัดรุ่นขึ้นเป็นรุ่นที่ยังไม่มี) */
  first:{t:'time',d:()=>sNow(),n:'เวลาที่มาถึงครั้งแรก'},
  last:{t:'time',d:()=>sNow(),n:'เวลาที่มาถึงครั้งล่าสุด'},
  visits:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนครั้งที่มา'},
  steps:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนก้าวที่เดินในโลกปัจจุบัน'},
  cash:{t:'int',min:0,max:1e12,d:()=>CASH0,n:'เงินสดของร่างในโลกปัจจุบัน (บาท)'},/* รอบ 207 */
  bag:{t:'bag',d:BAG0,n:'ของในกระเป๋าของร่างในโลกปัจจุบัน'},/* รอบ 207 */
  /* รอบ 209 ชีวิตในเมือง: ค่าของร่างกายเก็บเป็นหนึ่งในสิบของคะแนน (0 ถึง 1000 = 0 ถึง 100 คะแนน) เป็นจำนวนเต็มเสมอ เซฟเดิมที่ยังไม่มีช่องได้ค่าเริ่มต้นของคนปกติ */
  hun:{t:'int',min:0,max:1000,d:()=>800,n:'ความอิ่มของร่างในโลกปัจจุบัน'},
  thi:{t:'int',min:0,max:1000,d:()=>800,n:'น้ำในร่างกายของร่างในโลกปัจจุบัน'},
  ene:{t:'int',min:0,max:1000,d:()=>900,n:'ความสดชื่นของร่างในโลกปัจจุบัน'},
  nt:{t:'time',d:()=>sNow(),n:'เวลาที่คิดค่าของร่างกายล่าสุด'},
  fit:{t:'int',min:0,max:1000,d:()=>350,n:'สมรรถภาพร่างกายของร่างในโลกปัจจุบัน'},
  fitD:{t:'int',min:0,max:99999,d:()=>0,n:'วันที่ออกกำลังกายล่าสุด'},
  fitG:{t:'int',min:0,max:1000,d:()=>0,n:'สมรรถภาพที่เพิ่มในวันที่ออกกำลังกายล่าสุด'},
  cafD:{t:'int',min:0,max:99999,d:()=>0,n:'วันที่ดื่มเครื่องดื่มชูกำลังล่าสุด'},
  cafN:{t:'int',min:0,max:99,d:()=>0,n:'จำนวนเครื่องดื่มชูกำลังที่ดื่มในวันนั้น'},
  laps:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนรอบที่เดินรอบสวน'},
  exn:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนชุดที่ออกกำลังกาย'},
  jd:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนงานส่งของที่ทำสำเร็จ'},
  jc:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนลูกค้าที่คิดเงินให้'},
  jl:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนขยะที่เก็บ'},
  earn:{t:'int',min:0,max:1e12,d:()=>0,n:'เงินที่หาได้จากการทำงานทั้งหมด (บาท)'},
  /* รอบ 211 คอนโดรื่นรมย์ เรสซิเดนซ์ (homeSystem.js): เซฟเดิมได้ค่าเริ่มต้น 0 = ยังไม่ได้เช่า ตู้เย็นว่าง */
  hmT:{t:'int',min:0,max:2,d:()=>0,n:'ชนิดห้องเช่าในคอนโด (0 ไม่ได้เช่า 1 สตูดิโอ 2 หนึ่งห้องนอน)'},
  hmN:{t:'int',min:0,max:9999,d:()=>0,n:'เลขห้องคอนโด'},
  hmD:{t:'int',min:0,max:99999,d:()=>0,n:'วันสุดท้ายของสัญญาเช่า (นับวันตามเวลาไทย)'},
  hmP:{t:'int',min:0,max:99999,d:()=>0,n:'วันที่ซื้อสิทธิ์ใช้สระว่ายน้ำและห้องฟิตเนส'},
  fr:{t:'bag',e:1,d:()=>({}),n:'ของในตู้เย็นห้องคอนโด'},
  c15:{t:'int',min:0,max:1,d:()=>0,n:'ได้รับเงินตั้งต้นใหม่ 15,000 บาทแล้ว (รอบ 213 ครั้งเดียวต่อเซฟ)'}};
 const KS=Object.keys(SCH);
 const okv=(k,v)=>{const s=SCH[k];if(!s)return false;if(s.t==='bag')return bagOk(v);if(typeof v!=='number'||!Number.isFinite(v))return false;
  if(s.t==='int')return Number.isInteger(v)&&v>=s.min&&v<=s.max;if(s.t==='time')return v>=T0&&v<=sNow()+DAY;return false};
 /* ค่าเสียของช่องตัวเลข: ติดลบหรือเกินเพดาน ใช้ขอบที่ใกล้ที่สุด ไม่ใช่ตัวเลขใช้ค่าเริ่มต้น / เวลาเสียใช้เวลาตอนนี้ */
 const fixv=(k,v)=>{const s=SCH[k];if(s.t==='bag')return s.e&&!isObj(v)?{}:bagFix(v);/* รอบ 211: ตู้เย็นที่เสียทั้งก้อนเป็นตู้ว่าง ไม่ใส่โทรศัพท์และกระเป๋าสตางค์ */if(s.t==='int'&&!s.fd&&typeof v==='number'&&Number.isFinite(v))return Math.max(s.min,Math.min(s.max,Math.round(v)));return s.d()};
 const auditO=(o,fix)=>{if(!isObj(o))return KS.length;let b=0;KS.forEach(k=>{if(!okv(k,o[k])){b++;if(fix)o[k]=fixv(k,o[k])}});if(fix&&o.first>o.last)o.first=o.last;return b+(o.first>o.last?1:0)};
 const ST={SCH,KS,okv,n:0,rej:0,rb:0};
 ST.has=()=>isObj(S.mw);
 ST.get=k=>ST.has()?S.mw[k]:undefined;
 ST.MWI=MWI;ST.CASH0=CASH0;ST.BAG0=BAG0;
 ST.bagList=()=>{const b=ST.has()?S.mw.bag:null;return bagOk(b)?Object.keys(b).filter(k=>b[k]>0).map(k=>[k,b[k]]):[]};/* อ่านอย่างเดียว แก้ของในกระเป๋าต้องผ่าน ST.tx */
 ST.set=(k,v)=>{if(!SCH[k]){ST.rej++;MW.er('state','ตั้งค่าช่องที่ไม่มีในสคีมา '+k);return false}if(!ST.has()){ST.rej++;return false}
  if(!okv(k,v)){ST.rej++;MW.er('state','ปฏิเสธค่าเสีย '+k+' '+String(v).slice(0,24));return false}S.mw[k]=v;return true};
 ST.tx=(fn,big)=>{if(!ST.has())return false;let d;try{d=JSON.parse(JSON.stringify(S.mw))}catch(e){MW.er('state','คัดลอกสถานะก่อนทำธุรกรรม',e);return false}
  try{if(fn(d)===false){ST.rb++;return false}}catch(e){ST.rb++;MW.er('state','ธุรกรรม',e);return false}
  if(!isObj(d)||auditO(d,false)){ST.rb++;MW.er('state','ธุรกรรมถูกยกเลิกทั้งชุด มีค่าเสีย');return false}
  S.mw=d;ST.n++;if(big){try{save()}catch(e){MW.er('state','บันทึกหลังธุรกรรมใหญ่',e)}}return true};
 /* มาถึงครั้งแรก: สร้างข้อมูลตามค่าเริ่มต้น / ข้อมูลเสียทั้งก้อน (ไม่ใช่วัตถุ) ซ่อมเป็นค่าเริ่มต้น ไม่มีของผู้เล่นที่ถูกต้องอยู่ในก้อนที่เสียแบบนั้น */
 /* รอบ 207: เซฟที่สร้างก่อนมีช่องใหม่ (ช่องยังไม่มีเลย ไม่ใช่ค่าเสีย) เติมค่าเริ่มต้นให้ช่องนั้น คืนจำนวนช่องที่เติม */
 ST.mig=()=>{if(!ST.has())return 0;let f=0;KS.forEach(k=>{if(S.mw[k]===undefined){S.mw[k]=SCH[k].d();f++}});if(f){ST.migN=(ST.migN||0)+f;MW.note('เติมช่องใหม่ของข้อมูลโลกปัจจุบันให้เซฟเดิม '+f+' ช่อง')}return f};
 ST.ensure=()=>{if(S.mw===undefined){const o={};KS.forEach(k=>{o[k]=SCH[k].d()});S.mw=o;return 1}if(!ST.has()){MW.er('state','ข้อมูลโลกปัจจุบันเสียทั้งก้อน ซ่อมเป็นค่าเริ่มต้น');const o={};KS.forEach(k=>{o[k]=SCH[k].d()});S.mw=o;return 2}ST.mig();return 0};
 ST.audit=fix=>{if(S.mw===undefined)return 0;if(!ST.has()){if(fix)ST.ensure();return KS.length}ST.mig();return auditO(S.mw,fix)};
 /* ข้อทดสอบตัวเอง: ไม่แตะเซฟจริง ใช้ก้อนข้อมูลจำลอง */
 ST.selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const BADV=[NaN,-1,1.5,1e99,'x',null,undefined,[],{},true,Infinity,-Infinity];
  const def=()=>{const o={};KS.forEach(k=>{o[k]=SCH[k].d()});return o};T(auditO(def(),false)===0,'ค่าเริ่มต้นไม่ผ่านตัวตรวจ');
  KS.forEach(k=>BADV.forEach((v,j)=>{if(okv(k,v))return;/* รอบ 207: ค่าที่ถูกสำหรับช่องนั้น (กระเป๋าว่าง {}) ไม่นับเป็นค่าเสีย */const o=def();o[k]=v;const f=auditO(o,false);auditO(o,true);T(f>=1&&okv(k,o[k])&&auditO(o,false)===0,'ตัวซ่อม '+k+' กับค่าเสียแบบที่ '+j)}));
  {const o=def();o.zz={a:1};o.extra=5;auditO(o,true);T(o.extra===5&&o.zz&&o.zz.a===1,'ตัวซ่อมลบช่องที่ไม่รู้จัก')}
  {const o=def();o.first=o.last+5000;T(auditO(o,false)===1,'เวลามาครั้งแรกหลังเวลาล่าสุดไม่ถูกฟ้อง');auditO(o,true);T(o.first<=o.last,'ตัวซ่อมเวลามาครั้งแรกไม่ทำงาน')}
  T(okv('steps',0)&&!okv('steps',-1)&&!okv('steps',2.5)&&!okv('visits',1e7)&&!okv('nope',1),'ตัวตรวจค่าทีละช่องผิด');
  /* รอบ 207: กระเป๋าและเงินสดของร่างในโลกปัจจุบัน */
  T(okv('bag',BAG0())&&okv('bag',{})&&okv('bag',{newthing:5})&&!okv('bag',{phone:-1})&&!okv('bag',{phone:1.5})&&!okv('bag',{phone:4})&&!okv('bag',{'Bad Key':1})&&!okv('bag',[])&&!okv('bag',null),'ตัวตรวจกระเป๋าผิด');
  {const f=bagFix({phone:2.6,wallet:9,'Bad Key':1,junk:'x',newthing:7});T(JSON.stringify(f)===JSON.stringify({phone:3,wallet:3,newthing:7})&&bagOk(f),'ตัวซ่อมกระเป๋าผิด (ต้องเก็บของที่รหัสยังไม่รู้จัก ทิ้งเฉพาะรหัสเสีย)')}
  T(!Object.keys(MWI).some(k=>/card|บัตร/.test(k+MWI[k].n)),'มีบัตรในรายการของ (ผู้บงการห้ามมีระบบบัตรใดๆ)');
  T(JSON.stringify(bagFix({}))==='{}'&&JSON.stringify(bagFix(7))===JSON.stringify(BAG0()),'ตัวซ่อมกระเป๋าเติมของให้กระเป๋าที่ว่างเอง หรือไม่คืนของตั้งต้นให้ก้อนที่เสียทั้งก้อน');
  T(CASH0===15000&&!!SCH.c15&&SCH.c15.d()===0,'เงินตั้งต้นของรอบ 213 ไม่ใช่ 15,000 บาท');
  T(okv('cash',0)&&okv('cash',CASH0)&&okv('cash',3e9)&&!okv('cash',-1)&&!okv('cash',0.5),'ตัวตรวจเงินสดผิด (ตัวเลขเกินสองพันล้านต้องผ่าน)');
  {const o=def();delete o.cash;delete o.bag;T(auditO(o,false)===2,'เซฟรอบ 206 ที่ไม่มีเงินสดและกระเป๋าไม่ถูกนับ');auditO(o,true);T(o.cash===CASH0&&JSON.stringify(o.bag)===JSON.stringify(BAG0()),'เซฟรอบ 206 ไม่ได้ของตั้งต้น')}
  {const o=def();o.fr=7;auditO(o,true);const q=def();delete q.hmT;delete q.fr;T(JSON.stringify(o.fr)==='{}'&&auditO(q,false)===2&&okv('fr',{water:2})&&!okv('hmT',3),'ตัวซ่อมช่องคอนโดของรอบ 211 ผิด')}
  return F};
 /* รอบ 213 (ผู้บงการสั่ง 7 ธ.ค. 2569 12:25 "ตังค์ปรับขึ้นให้อยู่ในกระเป๋าทุกคนตอนเข้ามาในโลก 15,000 บาท"): คนมาใหม่ได้ 15,000 บาท (CASH0)
    คนที่เคยมาแล้วเงินสดน้อยกว่า 15,000 บาท เติมให้เป็น 15,000 บาท ครั้งเดียวต่อเซฟ (ช่อง c15) เข้าออกโลกซ้ำไม่เติมอีก กันปั๊มเงิน คนที่มีมากกว่าอยู่แล้วไม่ลด */
 const G15=15000;let g15T=0;
 const g15=()=>{try{if(!ST.has()||S.mw.c15===1)return 0;const now=Date.now();if(now-g15T<5000)return 0;g15T=now;let up=0;const ok=ST.tx(d=>{if(!(d.cash>=G15)){d.cash=G15;up=1}d.c15=1},true);if(ok&&up&&MW.inMw)MW.tell('ได้รับเงินตั้งต้นใหม่ของโลกปัจจุบัน เงินสดในกระเป๋าตอนนี้ 15,000 บาท');return ok?1:0}catch(e){MW.er('state','เติมเงินตั้งต้น 15,000 บาท',e);return 0}};
 MW.reg('state',{ST,sNow,G15,g15,tick:()=>{ST.mig();g15()},
  dgh:is=>{try{ST.selfT().forEach(w=>is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: '+w));if(KS.some(k=>!SCH[k].n||typeof SCH[k].d!=='function'||!okv(k,SCH[k].d())))is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: สคีมาไม่ครบ')}catch(e){is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('st_c15','ทุกเซฟที่เคยมาโลกปัจจุบันได้รับเงินตั้งต้นใหม่ 15,000 บาทแล้ว (ครั้งเดียว)',()=>!ST.has()||S.mw.c15===1,()=>{g15()},{sys:'state',g:15000});
 MW.rule('sv_obj','ข้อมูลโลกปัจจุบันในเซฟเป็นก้อนข้อมูลที่ถูกต้อง',()=>S.mw===undefined||ST.has(),()=>{ST.ensure()},{sys:'state'});
 KS.forEach(k=>MW.rule('sv_'+k,'ค่า '+SCH[k].n+' ในเซฟของโลกปัจจุบัน',()=>{if(!ST.has())return true;if(S.mw[k]===undefined)ST.mig();/* รอบ 207: ช่องที่ยังไม่มีในเซฟเดิม เติมค่าเริ่มต้น ไม่นับเป็นค่าเสีย */return okv(k,S.mw[k])},()=>{if(ST.has())S.mw[k]=fixv(k,S.mw[k])},{sys:'state'}));
 MW.rule('sv_order','เวลาที่มาครั้งแรกต้องไม่หลังเวลาที่มาครั้งล่าสุด',()=>!ST.has()||!(S.mw.first>S.mw.last),()=>{if(ST.has())S.mw.first=S.mw.last},{sys:'state'});
 MW.rule('sv_self','ข้อทดสอบตัวเองของศูนย์กลางสถานะ',()=>ST.selfT().length===0,null,{sys:'state',s:1});
})()}catch(e){console.error('R206 state',e);try{bugLog('รอบ 206','ศูนย์กลางสถานะโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('state','ตั้งไฟล์',e)}catch(x){}}
