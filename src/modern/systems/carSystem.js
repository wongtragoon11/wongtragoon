/* ===== รอบ 223 ไฟล์ src/modern/systems/carSystem.js ร้านเช่ารถรื่นรมย์ ปั๊มน้ำมัน และรถยนต์ที่ผู้เล่นขับเอง (ผู้บงการสั่ง 12 ธ.ค. 2569 17:31 เอกสารโปรเจกต์ rules/modern-world-add-r223.md)
   คำสั่ง: มีร้านเช่ารถ รถแต่ละคันความเร็วไม่เท่ากัน เกียร์ 1 ถึง 4 เร็วเท่านี้ ค่าเช่าเป็น 1 วันในโลกจริง ราคาแล้วแต่ความหรูหราและความเร็ว ใช้เสียงในชุดเสียงที่ส่งมา
     รถใหญ่คือรถใหญ่ รถเล็กคือรถเล็ก เหมือนโลกจริง เข้าไปในรถแล้วเงียบ เปิดปิดกระจกได้ ห้ามมีบั๊ก ประหยัด
   1 ร้าน: ลานคอนกรีตฝั่งใต้ของถนนเลียบเมือง ทางตะวันออกของร้านกาแฟ (ผังอยู่ใน worldSystem.js ค่า RC) มีเคาน์เตอร์ร้านเช่ารถ ตู้จ่ายน้ำมัน 2 ตู้ และจุดรับรถ ทางรถเข้าออก 2 ทาง
   2 รถ 6 คัน (ตาราง CT) แต่ละคันมีขนาดบนกริดจริง (ยาว x กว้าง เมตร 1 ช่อง = 1 เมตร) น้ำหนัก ที่นั่ง ความหรู (ดาว) ความเร็วสูงสุดของเกียร์ 1 ถึง 4 อัตราเร่ง เบรก ถังน้ำมัน อัตรากินน้ำมัน และราคาเช่าต่อวัน
     เสียงเครื่องของแต่ละคันเป็นไฟล์บันทึกจริงของคันนั้น ฟังจากในรถใช้ไฟล์ในห้องโดยสาร ฟังจากนอกรถใช้ไฟล์นอกรถ ระดับเสียงไต่ตามรอบเครื่องแบบรถมอเตอร์ไซค์ (กฎ 31.68 เสียงเดียว ไม่ซ้อนชั้น)
   3 ขับ: ปุ่มเหมือนรถมอเตอร์ไซค์ (คำสั่ง 11 ธ.ค. 2569 รถใหม่ควบคุมคล้ายกันหมด Esc ลงจากรถไม่ต้องดับเครื่อง Enter ขึ้นรถ 3 ดับเครื่อง)
     Enter ขึ้นรถ (ในรถ กด Enter = ดับเครื่องแล้วลง) 3 สตาร์ทหรือดับเครื่อง 1 เกียร์ขึ้น 2 เกียร์ลง 4 แตร 5 เปิดปิดกระจก 6 หน้าปัด Esc ลงจากรถ เครื่องยังติด
     ลูกศรขึ้นเหยียบคันเร่ง (เกียร์ว่าง = เร่งเครื่องอยู่กับที่) ลูกศรลงเบรกจนหยุด ซ้ายขวาเลี้ยว (เร็วเกินความเร็วเลี้ยวของคันนั้น = เปลี่ยนเลนทีละ 1 ช่อง) Shift ซ้ายขวาเปลี่ยนเลน N หรือ Shift N ขับอัตโนมัติไปที่หมาย
     ฟิสิกส์: ความเร็วเป็นเมตรต่อวินาที เร่งตามเกียร์ ใกล้ความเร็วสูงสุดของเกียร์แล้วเร่งช้าลง รอบเครื่องตามความเร็วและอัตราทด เปลี่ยนเกียร์ขึ้นรอบตก ลงเกียร์ต่ำตอนเร็วเกินเกียร์นั้นไม่ได้
     ตัวรถตามทางที่ขับมาแบบรถจริง (ท้ายรถเดินตามทางของหน้ารถ) ทุกช่องของตัวรถต้องอยู่บนถนน ทางม้าลาย ทางรถข้ามทางเท้า หรือลานของร้าน ห้ามขึ้นทางเท้า สนามหญ้า หรือเข้าอาคาร
     ระบบเบรกฉุกเฉินอัตโนมัติ: มองทางข้างหน้าตามระยะเบรก เจอสิ่งกีดขวาง รถ คน หรือผู้เล่นอื่น รถเบรกเองให้หยุดก่อนถึง ไม่มีการชน (กฎ 31.43 ข้อ 1 รถไม่ทำร้ายใคร)
   4 ห้องโดยสาร: อยู่ในรถ เสียงข้างนอก (บรรยากาศ รถคันอื่น ผู้เล่นอื่น) ผ่านตัวกรองห้องโดยสารของตัวผสมเสียง (HOOK.cabin) เบาและทึบตามความหรูของรถ เปิดกระจกแล้วกลับมาเกือบเท่าข้างนอก
   5 เช่า: ค่าเช่าเป็นวันจริง 24 ชั่วโมงตามเวลาเซิร์ฟเวอร์ ต่อสัญญาได้ คืนก่อนกำหนดไม่คืนเงิน หมดเวลาบริษัทรับรถคืนเอง เติมน้ำมันเต็มถังให้ทุกครั้ง น้ำมันหมดเครื่องดับ เติมที่ตู้จ่ายน้ำมันราคาจริง
   6 คนรอบตัวได้ยิน: เสียงเครื่อง (รหัส cr ตามด้วยเลขคันและช่วงรอบเครื่อง ระยะตามขนาดรถ) สตาร์ท ดับเครื่อง ประตู แตร กระจก และเติมน้ำมัน (ตาราง PLA9 ของ audioSystem.js)
   ช่องเซฟ crT crE crX crY crD crF crK crN crB crQ (core/stateManager.js เซฟเดิมได้ 0 = ไม่ได้เช่า) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,TMs=()=>MW.sys.time,TFS=()=>MW.sys.traffic,BKS=()=>MW.sys.bike,LFS=()=>MW.sys.life;
 const DIRN=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
 const DXF=[0,1,1,1,0,-1,-1,-1],DYF=[-1,-1,0,1,1,1,0,-1];
 const DAY=86400000,MAXD=30,KMH=3.6;
 /* ราคาน้ำมันจริงหน้าปั๊มในกรุงเทพฯ 3 ถึง 11 ธันวาคม 2569 (ปตท. เชลล์ พีที) */
 const FUEL={g95:['แก๊สโซฮอล์ 95',38.19],dsl:['ดีเซล',39.34]};
 /* ---------- ตารางรถ 6 คัน: เรียงตามราคา ----------
    L ยาว W กว้าง (ช่อง = เมตร ปัดตามขนาดจริง) fr ช่องหน้ารถที่ยื่นเลยที่นั่งคนขับ (คนขับนั่งขวาแบบรถไทย ตัวรถกินไปทางซ้ายของคนขับ)
    V ความเร็วสูงสุดของเกียร์ 1 ถึง 4 (กิโลเมตรต่อชั่วโมง ตัดรอบที่ความเร็วนี้) R เกียร์ถอยหลัง a0 อัตราเร่งสูงสุดเกียร์ 1 (ล้อยึดถนน) P กำลังเครื่อง (กิโลวัตต์) cd พื้นที่หน้าตัดคูณสัมประสิทธิ์ลม (ตารางเมตร)
    ab เบรกปกติ (เมตรต่อวินาทีกำลังสอง) tv ความเร็วสูงสุดที่เลี้ยว 90 องศาได้ ผลที่ได้ (t100): รถเก๋งเล็ก 0 ถึง 100 ใน 12.5 วินาที รถเก๋งกลาง 10.1 รถตู้ 16.9 รถบรรทุก 0 ถึง 60 ใน 18.5 รถหรู 5.8 รถสปอร์ต 4.3
    tank ลิตร cons ลิตรต่อ 100 กิโลเมตร idl ลิตรต่อชั่วโมงตอนเดินเบา id รอบเดินเบา rd รอบสูงสุด ex เลขยกกำลังของระดับเสียง
    f ไฟล์เสียง [ในรถเดินเบา นอกรถเดินเบา สตาร์ทในรถ สตาร์ทนอกรถ ดับในรถ ดับนอกรถ] sd ความยาวเสียงสตาร์ท (วินาที) g ความดัง [ในรถ นอกรถ สตาร์ทใน สตาร์ทนอก ดับใน ดับนอก]
    ความดังตั้งจากระดับเดิมของไฟล์ต้นฉบับ (ลดส่วนต่างลงครึ่งหนึ่ง) รถหรูเงียบสุด รถสปอร์ตดังสุด เหมือนที่บันทึกมา cab ห้องโดยสารตอนปิดกระจก [ความดังของเสียงข้างนอก ความถี่ตัดเสียงแหลม] rx ระยะที่คนอื่นได้ยินเครื่อง (ก้าว) */
 const CT=[
  {k:'eco',n:'รถเก๋งเล็ก 4 ประตู เครื่อง 1.6 ลิตร',sz:'รถเล็ก',L:4,W:2,fr:1,kg:1050,seat:5,lux:1,V:[40,70,105,150],R:20,a0:4.5,P:92,cd:.7,ab:7,tv:30,tank:50,cons:7.5,idl:.8,fu:'g95',p:1200,id:850,rd:6200,ex:.55,
   f:['r_lnc0i_1','r_lnc0e_1','r_lnc0s_1','r_lnc0t_1','r_lnc0o_1','r_lnc0p_1'],sd:[4,4],g:[.34,.45,.62,.9,.52,.35],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.32,1100],rx:45,
   src:'เสียงเครื่องบันทึกจากรถเก๋ง Tofaş Doğan SLX เครื่องสี่สูบ 1.6 ลิตร'},
  {k:'mid',n:'รถเก๋งขนาดกลาง เครื่อง 1.8 ลิตร',sz:'รถขนาดกลาง',L:5,W:2,fr:1,kg:1300,seat:5,lux:3,V:[45,80,120,180],R:22,a0:5,P:103,cd:.65,ab:7.5,tv:30,tank:50,cons:7,idl:.8,fu:'g95',p:2100,id:800,rd:6500,ex:.55,
   f:['r_lnc1i_1','r_lnc1e_1','r_lnc1s_1','r_lnc1s_1','r_lnc1o_1','r_lnc1p_1'],sd:[1.509,1.509],g:[.33,.43,.9,.9,.54,.41],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.25,950],rx:45,
   src:'เสียงเครื่องจากชุดรถเก๋งตำรวจรุ่นซูเปอร์ของเกมต้นทาง (ใช้เฉพาะเสียงเครื่อง ไม่มีไซเรน) เสียงสตาร์ทจากชุดรถ BMV'},
  {k:'van',n:'รถตู้ 12 ที่นั่ง เครื่องดีเซล',sz:'รถใหญ่',L:5,W:2,fr:1,kg:2300,seat:12,lux:2,V:[35,65,100,150],R:18,a0:4,P:120,cd:1.6,ab:6.5,tv:25,tank:70,cons:10.5,idl:1,fu:'dsl',p:2500,id:750,rd:4200,ex:.55,
   f:['r_lnc2i_1','r_lnc2e_1','r_lnc2s_1','r_lnc2t_1','r_lnc2o_1','r_lnc2o_1'],sd:[4,4],g:[.4,.45,.76,.53,.73,.73],hn:'r_lnchn_1',hp:'mwrchb',cab:[.36,1200],rx:55,
   src:'เสียงเครื่องดีเซลจากชุดรถ BMV ของเกมต้นทาง ตัวจำแนกเสียงฟังแล้วเป็นเสียงเครื่องแบบรถบรรทุกหรือรถโดยสาร'},
  {k:'trk',n:'รถบรรทุกหกล้อ เครื่องดีเซล',sz:'รถใหญ่มาก',L:8,W:3,fr:1,kg:6000,seat:3,lux:1,V:[20,40,60,90],R:12,a0:2.4,P:160,cd:4.5,ab:5.5,tv:20,tank:100,cons:20,idl:2,fu:'dsl',p:3500,id:650,rd:2800,ex:.55,
   f:['r_lnc5i_1','r_lnc5e_1','r_lnc5s_1','r_lnc5t_1','r_lnc5o_1','r_lnc5o_1'],sd:[4,4],g:[.37,.63,.51,.8,.28,.28],hn:'r_lnchn_1',hp:'mwrchb',cab:[.45,1400],rx:70,
   src:'เสียงเครื่องจากชุดรถบรรทุกของเกมต้นทาง ตัวจำแนกเสียงฟังแล้วเป็นรถบรรทุก เสียงดับเครื่องจากชุดรถ BMV'},
  {k:'lux',n:'รถหรูขนาดใหญ่ 4 ประตู ห้องโดยสารเงียบ',sz:'รถขนาดกลางค่อนใหญ่',L:5,W:2,fr:2,kg:1750,seat:5,lux:5,V:[55,95,145,230],R:25,a0:7,P:250,cd:.62,ab:9,tv:30,tank:66,cons:9,idl:.9,fu:'g95',p:4300,id:700,rd:6500,ex:.55,
   f:['r_lnc3i_1','r_lnc3e_1','r_lnc3s_1','r_lnc3t_1','r_lnc3o_1','r_lnc3p_1'],sd:[4,4],g:[.19,.31,.89,.79,.74,.35],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.16,750],rx:45,
   src:'เสียงเครื่องจากชุดรถเก๋งตำรวจของเกมต้นทาง ห้องโดยสารเงียบที่สุดในชุด (ใช้เฉพาะเสียงเครื่อง ไม่มีไซเรน)'},
  {k:'spt',n:'รถสปอร์ต 2 ประตู เสียงเครื่องดังกระหึ่ม',sz:'รถขนาดกลาง',L:5,W:2,fr:2,kg:1700,seat:4,lux:4,V:[70,115,170,250],R:25,a0:8,P:330,cd:.6,ab:10,tv:35,tank:60,cons:14,idl:1.4,fu:'g95',p:7500,id:750,rd:7000,ex:.55,
   f:['r_lnc4i_1','r_lnc4e_1','r_lnc4s_1','r_lnc4t_1','r_lnc4o_1','r_lnc4p_1'],sd:[1.547,1.582],g:[.69,.9,.8,.9,.74,.9],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.32,1100],rx:70,
   src:'เสียงเครื่องจากชุดรถ ford ของเกมต้นทาง เสียงดังที่สุดในชุดทั้งในและนอกรถ'}];
 const SHARED=['r_lncdo_1','r_lncdc_1','r_lncbl_1','r_lnclf_1','r_lncrf_1','r_lncwd_1','r_lncwu_1'];
 const PSRC='ราคาเช่าตั้งจากราคาเช่ารถขับเองรายวันในกรุงเทพฯ ปี 2569 Toyota Yaris วันละ 1,200 บาท Yaris Ativ 1,284 บาท Corolla Altis 2,140 บาท Camry และเอสยูวี 7 ที่นั่ง 3,210 บาท Mercedes-Benz C 220d 4,280 บาท'+
  ' รถหกล้อพร้อมคนขับเต็มวัน 4,250 ถึง 4,350 บาท รถเช่าขับเองของเกมไม่มีค่าคนขับจึงตั้ง 3,500 บาท รถตู้ตั้งระหว่างรถครอบครัว 7 ที่นั่ง (1,926 บาท) กับเอสยูวี 7 ที่นั่ง'+
  ' รถสปอร์ตยังหาราคาเช่ารายวันจริงในไทยที่ตรวจสอบได้ไม่พบ เกมตั้งเองให้แพงที่สุดตามความเร็วและความหรู ราคาน้ำมันจริงหน้าปั๊ม 3 ถึง 11 ธันวาคม 2569 แก๊สโซฮอล์ 95 ลิตรละ 38.19 บาท ดีเซลลิตรละ 39.34 บาท';
 const RULE=['ค่าเช่าคิดเป็นวัน 1 วันคือ 24 ชั่วโมงจริงตามเวลาเซิร์ฟเวอร์ นับตั้งแต่จ่ายเงิน ไม่ใช่วันในเกม',
  'เช่าได้ครั้งละ 1 คัน ต่อสัญญาได้ครั้งละ 1 วัน รวมแล้วไม่เกิน '+MAXD+' วัน ที่เคาน์เตอร์ หรือโทรต่อสัญญาจากเมนูรถในปุ่มตามสถานการณ์',
  'รับรถน้ำมันเต็มถัง คืนรถไม่ต้องเติมคืน น้ำมันหมดเครื่องดับ เติมได้ที่ตู้จ่ายน้ำมันของร้าน ราคาตามหน้าปั๊มจริง',
  'คืนรถก่อนกำหนดได้ที่เคาน์เตอร์ ต้องจอดรถในลานของร้าน ไม่คืนเงินค่าเช่าที่เหลือ',
  'หมดเวลาเช่า บริษัทรับรถคืนเองทันทีไม่ว่ารถจอดอยู่ที่ไหน ถ้ากำลังขับอยู่ รถจะชะลอจอดแล้วให้ลงก่อน เกมเตือนล่วงหน้า 1 ชั่วโมง 10 นาที และ 1 นาที',
  'ไม่เก็บเงินมัดจำ รถทุกคันมีระบบเบรกฉุกเฉินอัตโนมัติ ไม่มีการชน'];
 const HOW='เดินไปที่รถ ยืนข้างรถแล้วกด Enter เปิดประตูขึ้นรถ กด 3 สตาร์ทเครื่อง กด 1 เข้าเกียร์ 1 กดลูกศรขึ้นเหยียบคันเร่ง รถเร่งจนถึงความเร็วสูงสุดของเกียร์แล้ววิ่งคงที่ กด 1 เพิ่มเกียร์เพื่อเร็วขึ้น 2 ลดเกียร์ ลูกศรลงเบรกจนหยุด ซ้ายขวาเลี้ยว 90 องศา ตอนเร็วเกินความเร็วเลี้ยว ซ้ายขวาคือเปลี่ยนเลนทีละ 1 ช่อง Shift ซ้ายขวาเปลี่ยนเลนได้ทุกความเร็ว 4 แตร 5 เปิดปิดกระจก 6 ฟังหน้าปัด Esc ลงจากรถโดยเครื่องยังติด Enter ในรถคือดับเครื่องแล้วลง กด M เลือกที่หมายแล้วกด Shift N รถขับไปเอง';
 /* ---------- สถานะ ---------- */
 const C={has:0,t:0,on:0,eng:0,g:0,h:0,x:0,y:0,tr:[],v:0,acc:0,th:0,br:0,aeb:0,rpm:0,f:0,k:0,e:0,win:0,wp:0,wT:0,wF:0,stU:0,busyU:0,auto:0,path:null,pi:0,goal:null,w0:0,
  rvU:0,iv:0,T:0,sT:0,svT:0,ptw:null,warn:0,lowT:0,limT:0,wrongT:0,aebT:0,expN:0,ex:0,err:0,rent:0,ret:0,fuelN:0,steps:0,aebN:0,turnN:0,laneN:0,hornN:0,doorN:0,winN:0,keyN:0,said:'',ld:0,cabS:'',rxn:0};
 const TY=()=>CT[C.t]||CT[0];
 const bad=(w,e)=>{C.err++;MW.er('car',w,e)};
 const tell=(t,f)=>{try{MW.tell(t,f)}catch(e){}};
 const mp=a=>{try{if(typeof HOOK!=='undefined'&&HOOK.mpAct)HOOK.mpAct(a)}catch(e){}};
 const U9=()=>{try{return window.__AUDIO||null}catch(e){return null}};
 const H2=()=>{try{return typeof HOOK!=='undefined'&&HOOK.eng2?HOOK.eng2:null}catch(e){return null}};
 const want=f=>{try{const U=U9();if(f&&U&&U.knWant)U.knWant(f,1)}catch(e){}};
 const wantAll=t=>{const T=CT[t]||TY();T.f.concat([T.hn],SHARED).forEach(want)};
 const sNow=()=>{try{const v=TMs().sNow();return Number.isFinite(v)?v:Date.now()}catch(e){return Date.now()}};
 const nf=n=>{try{const E=EC();return E&&E.fmtN?E.fmtN(n):String(n)}catch(e){return String(n)}};
 const kmh=v=>Math.round(v*KMH);
 const GN=g=>g<0?'เกียร์ถอยหลัง':g===0?'เกียร์ว่าง':'เกียร์ '+g;
 const stars=n=>'ความหรู '+n+' ดาว';
 const indoor=()=>{try{const w=Wd();return !!(w&&w.indoorNow&&w.indoorNow())}catch(e){return false}};
 /* ---------- เล่นเสียง: ในรถเล่นตรงหู (ช่องเสียง skill ไม่ผ่านตัวกรองห้องโดยสาร) นอกรถเล่นที่ตำแหน่งรถ ---------- */
 const pl=(f,g)=>{try{const A=AUS();if(f&&A&&A.play)A.play(f,{g:Math.max(0,Math.min(1,g)),bus:'sfx'})}catch(e){}};
 const plAt=(f,g,R)=>{try{if(!f||typeof HOOK==='undefined'||!HOOK.sndAt)return false;return HOOK.sndAt(f,C.x,C.y,R||30,g)}catch(e){return false}};
 const snd=(f,g,R)=>{if(C.on)pl(f,g);else plAt(f,g,R)};
 /* ---------- พื้นที่และตัวรถ ---------- */
 const Wl=(x,y)=>{try{const W0=Wd();return W0?W0.loc(x,y):null}catch(e){return null}};
 const carOk=(x,y)=>{try{const W0=Wd(),p=W0&&W0.loc(x,y);return !!p&&!!W0.carL(p[0],p[1])}catch(e){return false}};
 const RX9=h=>-DYF[h],RY9=h=>DXF[h];/* ทิศขวาของหัวรถ (คนขับนั่งขวา ตัวรถกินไปทางซ้าย) */
 /* ทางที่ขับมา: tr[0] ช่องคนขับ ช่องถัดไปคือช่องที่ผ่านมาแล้ว [x,y,ทิศ] ยาวไม่พอ = ต่อตรงไปข้างหลังตามทิศของช่องสุดท้าย */
 const trail=(T,tr)=>{const need=T.L-T.fr;const o=tr.slice(0,need);if(!o.length)o.push([C.x,C.y,C.h]);while(o.length<need){const q=o[o.length-1];o.push([q[0]-DXF[q[2]],q[1]-DYF[q[2]],q[2]])}return o};
 const bodyOf=(x,y,h,tr,T)=>{T=T||TY();const o=[];const put=(a,b,d)=>{for(let j=0;j<T.W;j++)o.push([a-RX9(d)*j,b-RY9(d)*j])};
  for(let i=T.fr;i>=1;i--)put(x+DXF[h]*i,y+DYF[h]*i,h);
  const t2=trail(T,[[x,y,h]].concat(tr.slice(1)));t2.forEach(q=>put(q[0],q[1],q[2]));return o};
 const body=()=>C.has?bodyOf(C.x,C.y,C.h,C.tr,TY()):[];
 const key9=(x,y)=>x+','+y;
 /* ผู้เล่นอื่นในเขต (คนยืนหรือขับรถอยู่) อัปเดตทุก 250 มิลลิวินาที */
 const PLY={t:0,m:new Map()};
 /* รอบ 223 ส่วนที่ 2: รถของผู้เล่นคนอื่น (rows ข้อมูลดิบจากเซิร์ฟเวอร์ cars รถที่เห็นได้ cell ช่องที่รถจอดอยู่กิน pts จุดในแผนที่ mine แถวของเจ้าบนเซิร์ฟเวอร์ null = ยังไม่รู้) */
 const RN={mk:'',u:null,tk:null,subOff:0,first:0,lap1:0,rows:new Map(),cars:new Map(),cell:new Map(),pts:new Map(),mine:null,rx:0,bad:0,err:0,perm:0,lapN:0,towN:0,bT:0,pub:{last:null,t:0,h:[],off:0,n:0,ok:0,err:0,full:0,busy:0,busyT:0,lastErr:''}};
 const myId=()=>{try{const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.auth&&M.auth.currentUser?M.auth.currentUser.uid:''}catch(e){return ''}};
 const plyMap=now=>{if(now-PLY.t<250)return PLY.m;PLY.t=now;const m=new Map();try{const v=HOOK.vc&&HOOK.vc(),L=v&&typeof v.liveList==='function'?v.liveList():[],me=myId(),n0=sNow();
   (L||[]).forEach(q=>{try{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;if(Number.isFinite(q.t)&&q.t<n0-15000)return;if(me&&String(q.id).split('~')[0]===me)return;if(!MW.zone(q.x,q.y))return;m.set(key9(Math.round(q.x),Math.round(q.y)),q.n||q.name||'ผู้เล่นอีกคน')}catch(e){}})}catch(e){}PLY.m=m;return m};
 /* ช่องนี้ขับเข้าไปได้ไหม คืนข้อความบอกว่าติดอะไร ('' = ว่าง) dyn = ตรวจรถและคนด้วย */
 const cellWhy=(x,y,dyn)=>{if(!carOk(x,y)){const W0=Wd(),p=W0&&W0.loc(x,y);if(!p)return 'สุดเขตย่าน';const k=W0.tileL(p[0],p[1]);return 'ขอบ'+(W0.TN&&W0.TN[k]?W0.TN[k]:'ทาง')}
  if(!dyn)return '';try{const TF=TFS();const u=TF&&TF.occ?TF.occ(x,y,1):null;if(u)return u.P&&u.P.th?u.P.th:'รถคันอื่น'}catch(e){}
  {const rc=RN.cell.get(key9(x,y));if(rc)return CT[rc.t].n+' ของ '+rc.n}/* รอบ 223 ส่วนที่ 2: รถของผู้เล่นคนอื่นที่จอดอยู่ */
  const n=plyMap(Date.now()).get(key9(x,y));if(n)return 'ผู้เล่นอีกคน';return ''};
 /* ตรวจตัวรถตำแหน่งใหม่ เฉพาะช่องที่ยังไม่ใช่ตัวรถตอนนี้ (รถที่อยู่ในที่แปลกจากเซฟเก่าขยับออกได้) */
 const fitWhy=(nb)=>{const cur=new Set(body().map(c=>key9(c[0],c[1])));for(const c of nb){if(cur.has(key9(c[0],c[1])))continue;const w=cellWhy(c[0],c[1],1);if(w)return w}return ''};
 const doorOf=(X,Y,h,T,cells)=>{const L=[[X+RX9(h),Y+RY9(h)],[X-RX9(h)*T.W,Y-RY9(h)*T.W],[X+DXF[h]*(T.fr+1),Y+DYF[h]*(T.fr+1)]],bs=new Set(cells.map(c=>key9(c[0],c[1])));
  for(const c of L){if(bs.has(key9(c[0],c[1])))continue;let mb='x';try{const W0=Wd(),p=W0&&W0.loc(c[0],c[1]);mb=p&&W0.WK[W0.tileL(p[0],p[1])]?'':'x'}catch(e){}if(!mb)return c}return null};/* รอบ 223 ส่วนที่ 2: ใช้ร่วมกับรถของผู้เล่นคนอื่น */
 const doorCell=()=>doorOf(C.x,C.y,C.h,TY(),body());
 const dist=()=>{if(!C.has)return 1e9;let d=1e9;body().forEach(c=>{d=Math.min(d,Math.max(Math.abs(S.x-c[0]),Math.abs(S.y-c[1])))});return d};
 const dirTxt=(x,y)=>{try{const W0=Wd(),d=Math.max(Math.abs(x-S.x),Math.abs(y-S.y));return d<1?'ตรงนี้':((W0&&W0.dirTo?W0.dirTo(x-S.x,y-S.y):'')+' ห่าง '+d+' ก้าว')}catch(e){return ''}};
 const inLot=()=>{try{const W0=Wd(),R=W0.RC.plot;return body().every(c=>{const p=W0.loc(c[0],c[1]);return !!p&&p[0]>=R[0]&&p[0]<=R[2]&&p[1]>=R[1]&&p[1]<=R[3]})}catch(e){return false}};
 /* ---------- จุดของรถในแผนที่ (เมนู M และ Tab หารถเจอ กด Enter ข้างรถขึ้นรถ) ---------- */
 const ptName=()=>'รถเช่าของเจ้า '+TY().n+' (ยืนข้างรถแล้วกด Enter ขึ้นรถ)';
 const ptSync=()=>{let f=0;try{const want9=C.has&&!C.on&&MW.inMw;const i=Array.isArray(W)?W.indexOf(C.ptw):-1;
   if(!want9){if(i>=0){W.splice(i,1);f++}return f}
   const dc=doorCell()||[C.x,C.y];if(!C.ptw)C.ptw={z:'mw1',n:'',x:0,y:0,mw:1,npc:'mwrcv',fk:1,obj:1,crv:1};const w=C.ptw;
   if(w.x!==dc[0]||w.y!==dc[1]||w.n!==ptName()){w.x=dc[0];w.y=dc[1];w.n=ptName();f++}if(i<0){W.push(w);f++}}catch(e){bad('จุดของรถ',e)}finally{maskSync()}return f};
 /* ---------- รอบ 223 ส่วนที่ 2 (ผู้บงการสั่ง 12 ธ.ค. 2569 21:49): เห็นรถของผู้เล่นคนอื่น ปุ่ม Tab หารถเจอ เมนู M มีหมวดรถยนต์ รถที่จอดอยู่เดินชนได้
    ช่อง mapchat/mwcar/{uid} ใช้กฎแชทแผนที่รอบ 175 ที่มีอยู่แล้ว ไม่ต้องวางกฎใหม่ (n ชื่อไม่เกิน 24 ตัว m ข้อความไม่เกิน 130 ตัว t เวลาเซิร์ฟเวอร์ เขียนห่างกันเกิน 1 วินาที)
    m = c1|ชนิดรถ|สถานะ|หมดสัญญา (วินาทีเซิร์ฟเวอร์)|x|y|ทิศหัวรถ|ทางที่ผ่านมา
    สถานะ 0 จอด ไม่มีคนในรถ  1 คนขับนั่งในรถ จอดนิ่งเกิน 10 วินาที  2 กำลังขับ ไม่ส่งตำแหน่ง (ผู้เล่นคนอื่นเห็นรถตามตำแหน่งออนไลน์ของคนขับ ไม่กินที่)
    ทางที่ผ่านมา ช่องละ 2 ตัวเลข: ทิศที่ก้าวจากช่องก่อนหน้า 0 ถึง 7 และทิศหัวรถตรงช่องนั้น 0 2 4 6
    เขียนเฉพาะตอนสถานะเปลี่ยน ห่างกันอย่างน้อย 2 วินาที ไม่เกิน 30 ครั้งใน 10 นาที มีรถอยู่เขียนซ้ำทุก 10 นาที
    แถวที่ไม่ได้เขียนเกิน 25 นาที = เจ้าของออฟไลน์ ร้านเก็บรถเข้าโรงรถ คนอื่นไม่เห็น ไม่กินที่ เจ้าของกลับมาแล้วรถออกมาจอดที่เดิม ถ้าที่เดิมมีรถคันอื่นจอดอยู่ พนักงานย้ายไปช่องรับรถที่ว่าง
    จอดนอกลานร้านเกิน 20 นาที รถลากนำกลับไปจอดที่ช่องรับรถในลาน ไม่มีค่าปรับ ปฏิเสธสิทธิ์ (ยังไม่ล็อกอิน ถูกแบน) พัก 10 นาที ---------- */
 const RMAX=24,STALE=25*60000,HB=10*60000,TOW=20*60000,GAP=2000,BUD=30;
 const u9=u=>typeof u==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(u);
 const net=()=>{try{if(window.__MP_OFF||window.__HALTED)return null;const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser&&typeof M.rt.ref==='function'?M:null}catch(e){return null}};
 const TOx=(p,ms)=>new Promise((res,rej)=>{let d=0;const t=setTimeout(()=>{if(!d){d=1;rej(new Error('หมดเวลารอเซิร์ฟเวอร์'))}},ms);Promise.resolve(p).then(v=>{if(!d){d=1;clearTimeout(t);res(v)}},e=>{if(!d){d=1;clearTimeout(t);rej(e)}})});
 const nm9=()=>{const n=String((typeof S!=='undefined'&&S&&S.pname)||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,24);return n||'ผู้เล่น'};
 const stepIx=(dx,dy)=>{for(let d=0;d<8;d++)if(DXF[d]===dx&&DYF[d]===dy)return d;return -1};
 const encCore=(t,s,eS,x,y,h,tr,T)=>{const hd='c1|'+t+'|'+s+'|'+eS+'|';if(s===2)return hd+'|||';const need=T.L-T.fr,q=trail(T,[[x,y,h]].concat((tr||[]).slice(1)));let w='';
   for(let i=1;i<need&&i<q.length;i++){const d=stepIx(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);if(d<0||[0,2,4,6].indexOf(q[i][2])<0){w='';break}w+=d+''+q[i][2]}return hd+x+'|'+y+'|'+h+'|'+w};
 const enc=()=>{if(!C.has||!CT[C.t])return '';const s=!C.on?0:(C.stopT&&Date.now()-C.stopT>=10000&&C.v<=.05&&!C.th&&!C.auto)?1:2;return encCore(C.t,s,Math.max(0,Math.floor((+C.e||0)/1000)),C.x,C.y,C.h,C.tr,TY())};
 const RE9=/^c1\|([0-5])\|([012])\|(\d{1,11})\|(\d{0,6})\|(\d{0,6})\|([0246]?)\|((?:[0-7][0246]){0,12})$/;
 const dec=(u,v,now)=>{try{if(!v||typeof v!=='object'||typeof v.m!=='string'||typeof v.n!=='string'||typeof v.t!=='number'||!Number.isFinite(v.t))return null;const m=RE9.exec(v.m);if(!m)return null;
   const t=+m[1],s=+m[2],e=+m[3]*1000,T=CT[t];if(!T||!(e>now)||e>now+(MAXD+2)*DAY||v.t>now+120000)return null;/* หมดสัญญาแล้ว หรือเวลาเกินจริง ไม่นับ */
   const n=String(v.n).replace(/[\u0000-\u001f]/g,'').trim().slice(0,24)||'ผู้เล่นอีกคน',o={u,n,t,s,e,rt:v.t,x:0,y:0,h:0,tr:[],cells:[],door:null};if(s===2)return m[4]===''&&m[5]===''&&m[6]===''&&m[7]===''?o:null;
   if(m[4]===''||m[5]===''||m[6]==='')return null;const x=+m[4],y=+m[5],h=+m[6];if(!Wl(x,y))return null;
   const tr=[[x,y,h]],q=m[7];for(let i=0;i<q.length;i+=2){const d=+q[i],p=tr[tr.length-1];tr.push([p[0]+DXF[d],p[1]+DYF[d],+q[i+1]])}
   const cs=bodyOf(x,y,h,tr,T);if(!cs.length||!cs.every(c=>carOk(c[0],c[1])))return null;/* ตัวรถต้องอยู่บนทางรถทุกช่อง ข้อมูลเสียหรือจงใจขวางทางเท้า ไม่นับ */
   o.x=x;o.y=y;o.h=h;o.tr=tr;o.cells=cs;o.door=doorOf(x,y,h,T,cs);return o}catch(e){RN.err++;return null}};
 const liveMap=()=>{const m=new Map();try{const v=HOOK.vc&&HOOK.vc(),L=v&&typeof v.liveList==='function'?v.liveList():[],n0=sNow();(L||[]).forEach(q=>{try{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;if(Number.isFinite(q.t)&&q.t<n0-15000)return;const u=String(q.id||'').split('~')[0];if(u9(u)&&MW.zone(q.x,q.y))m.set(u,[Math.round(q.x),Math.round(q.y)])}catch(e){}})}catch(e){}return m};
 const remName=o=>CT[o.t].n+' ของ '+o.n+(o.s===2?' กำลังวิ่งอยู่':o.s===1?' จอดอยู่ เจ้าของนั่งในรถ':' จอดอยู่');
 const ptsSync=()=>{let f=0;try{const keep=new Set();if(MW.inMw)RN.cars.forEach((o,u)=>{const p=o.s===2?[o.x,o.y]:(o.door||[o.x,o.y]),nm=remName(o);let w=RN.pts.get(u);
     if(!w){w={z:'mw1',n:nm,x:p[0],y:p[1],mw:1,npc:'mwrco',fk:1,obj:1,crv:1,rco:u};RN.pts.set(u,w);f++}if(w.x!==p[0]||w.y!==p[1]||w.n!==nm){w.x=p[0];w.y=p[1];w.n=nm;f++}keep.add(u);if(W.indexOf(w)<0){W.push(w);f++}});
   RN.pts.forEach((w,u)=>{if(keep.has(u))return;const i=W.indexOf(w);if(i>=0){W.splice(i,1);f++}RN.pts.delete(u)})}catch(e){bad('จุดรถของผู้เล่นคนอื่น',e)}maskSync();return f};
 const remBuild=()=>{try{const now=sNow(),lv=liveMap(),me=myId(),cars=new Map(),cell=new Map(),L=[];
   RN.rows.forEach((v,u)=>{if(u===me)return;const o=dec(u,v,now);if(o)L.push(o)});L.sort((a,b)=>b.rt-a.rt);
   for(const o of L){if(cars.size>=RMAX)break;if(o.s===2){const p=lv.get(o.u);if(!p)continue;o.x=p[0];o.y=p[1];cars.set(o.u,o);continue}/* กำลังขับ เห็นตามตำแหน่งคนขับ คนขับออฟไลน์ไม่เห็น */
    if(now-o.rt>STALE)continue;if(o.cells.some(c=>cell.has(key9(c[0],c[1]))))continue;/* ทับคันที่เขียนทีหลัง ข้อมูลเก่า ไม่นับ */
    cars.set(o.u,o);o.cells.forEach(c=>cell.set(key9(c[0],c[1]),o))}
   RN.cars=cars;RN.cell=cell;RN.bT=Date.now()}catch(e){RN.err++;bad('รถของผู้เล่นคนอื่น',e)}return ptsSync()};
 const remClear=()=>{RN.cars=new Map();RN.cell=new Map();return ptsSync()};
 const subOff=()=>{const u=RN.u;RN.u=null;RN.tk=null;RN.mine=null;RN.first=0;RN.lap1=0;RN.rows=new Map();try{if(typeof u==='function')u()}catch(e){}return remClear()};
 const subOn=()=>{try{if(RN.u||!MW.inMw||Date.now()<RN.subOff)return false;const M=net();if(!M||typeof M.rt.onValue!=='function')return false;RN.mine=null;RN.first=0;
   const tk={};RN.tk=tk;/* ตัวฟังเก่าที่ยกเลิกแล้วแต่ยังส่งข้อมูลมา ไม่นับ (ข้อมูลในเครื่องอาจส่งมาทันทีก่อนได้ตัวยกเลิก) */
   const un=M.rt.onValue(M.rt.ref(M.rdb,'mapchat/mwcar'),sn=>{try{if(RN.tk!==tk)return;RN.rx++;const v=sn&&typeof sn.val==='function'?sn.val():null,me=myId(),rows=new Map();let mine='';
     if(v&&typeof v==='object'&&!Array.isArray(v))Object.keys(v).slice(0,400).forEach(k=>{if(!u9(k))return;const r=v[k];if(k===me){mine=r&&typeof r.m==='string'?r.m:'';return}if(r&&typeof r==='object')rows.set(k,r)});
     RN.rows=rows;if(!RN.pub.busy)RN.mine=mine;remBuild();if(!RN.first){RN.first=1;RN.lap1=1}}catch(e){RN.err++;bad('รับรถของผู้เล่นคนอื่น',e)}},
    e=>{if(RN.tk!==tk)return;RN.perm++;RN.subOff=Date.now()+600000;const u=RN.u;RN.u=null;RN.tk=null;RN.mine=null;RN.rows=new Map();remClear();try{if(typeof u==='function')u()}catch(x){}});
   if(RN.tk!==tk){try{if(typeof un==='function')un()}catch(e){}return false}/* ถูกปฏิเสธทันทีระหว่างสมัคร */RN.u=typeof un==='function'?un:null;if(!RN.u)RN.tk=null;return !!RN.u}catch(e){RN.u=null;bad('ฟังรถของผู้เล่นคนอื่น',e);return false}};
 const pubTick=now=>{const P=RN.pub;try{if(P.busy&&now-P.busyT>15000)P.busy=0;if(!C.ld||P.busy||now<P.off)return 0;const M=net();if(!M)return 0;const u=myId();if(!u9(u))return 0;
   if(MW.inMw&&RN.u&&(!RN.first||RN.lap1))return 0;/* เพิ่งกลับเข้าโลก รอดูก่อนว่าที่จอดเดิมมีรถคันอื่นไหม ย้ายแล้วจึงส่ง ไม่ให้อีกเครื่องเห็นรถทับกันแล้วย้ายรถของตัวเองด้วย */
   const want=enc(),have=RN.u?RN.mine:P.last;if(have===null&&!want)return 0;/* ไม่รู้ว่ามีแถวเก่าไหม และไม่มีรถ ไม่ต้องลบ */
   if(want===have&&!(want&&now-P.t>=HB))return 0;if(now-P.t<GAP)return 0;P.h=P.h.filter(t=>now-t<600000);if(P.h.length>=BUD){P.full++;return 0}
   P.t=now;P.h.push(now);P.busy=1;P.busyT=now;P.n++;const rf=M.rt.ref(M.rdb,'mapchat/mwcar/'+u);
   const pr=want?M.rt.set(rf,{n:nm9(),m:want,t:M.rt.serverTimestamp()}):M.rt.remove(rf);P.last=want;if(RN.u)RN.mine=want;
   TOx(pr,8000).then(()=>{P.busy=0;P.ok++},e=>{P.busy=0;P.err++;P.last=null;if(RN.u)RN.mine=null;const m=String(e&&e.message||e);P.lastErr=m.slice(0,120);if(/permission/i.test(m))P.off=Date.now()+600000});return 1}
  catch(e){P.busy=0;bad('ส่งตำแหน่งรถ',e);return 0}};
 const lotHas=cs=>{try{const W0=Wd(),R=W0.RC.plot;return cs.length>0&&cs.every(c=>{const p=W0.loc(c[0],c[1]);return !!p&&p[0]>=R[0]&&p[0]<=R[2]&&p[1]>=R[1]&&p[1]<=R[3]})}catch(e){return false}};
 /* ช่องรับรถที่ว่าง 10 ช่อง ช่องแรกที่ทุกช่องของตัวรถว่าง (ไม่ทับรถของเจ้าเอง รถคันอื่น คน) */
 const freeBay=(T,quiet)=>{try{const W0=Wd(),R=W0&&W0.RC;if(!R||!Array.isArray(R.bays))return null;const mine=new Set(C.has?body().map(c=>key9(c[0],c[1])):[]);
   for(const b of R.bays){const bx=W0.X0+b[0],by=W0.Y0+b[1],cs=bodyOf(bx,by,0,[[bx,by,0]],T);if(cs.every(c=>!mine.has(key9(c[0],c[1]))&&!(c[0]===S.x&&c[1]===S.y)&&!cellWhy(c[0],c[1],1)))return [bx,by]}return null}catch(e){if(!quiet)bad('หาช่องรับรถ',e);return null}};
 const relocate=(why,tw)=>{try{if(!C.has||C.on)return false;const b=freeBay(TY(),1);if(!b){RN.lapN++;return false}C.x=b[0];C.y=b[1];C.h=0;C.tr=[[C.x,C.y,0]];C.pkT=0;C.twW=0;svPut(1);ptSync();if(tw)RN.towN++;
   const t=(tw?'รถลากนำ'+TY().n+'ของเจ้ากลับไปจอดที่ช่องรับรถในลานร้านเช่ารถแล้ว ไม่มีค่าปรับ':'พนักงานร้านเช่ารถย้าย'+TY().n+'ของเจ้าไปจอดที่ช่องรับรถในลานร้านเช่ารถ')+(why?' เพราะ'+why:'');
   if(MW.inMw)tell(t+' รถอยู่'+dirTxt(C.x,C.y)+' กด M เลือก หมวดรถยนต์ในย่าน',1);else C.twMsg=t;return true}catch(e){bad('ย้ายรถ',e);return false}};
 /* รถของเจ้าจอดทับรถคันอื่น: ตอนเพิ่งกลับมา (first) รถของเจ้าเพิ่งออกจากโรงรถ ย้ายรถของเจ้า ตอนอื่น (เช่าพร้อมกันได้ช่องเดียวกัน) คันที่รหัสผู้เล่นมากกว่าย้าย ทุกเครื่องคิดตรงกัน */
 const lapTick=first=>{try{if(!C.has||C.on||!MW.inMw||!RN.u)return false;const me=myId();let hit=null;for(const c of body()){const o=RN.cell.get(key9(c[0],c[1]));if(o){hit=o;break}}if(!hit)return false;
   if(first||!me||me>hit.u)return relocate('มี'+CT[hit.t].n+' ของ '+hit.n+' จอดอยู่ตรงนั้น',0);return false}catch(e){bad('รถจอดทับกัน',e);return false}};
 /* เวลาเริ่มจอดนอกลาน: ลงจากรถทางไหนก็ตาม (ลงเอง ออกจากโลก หมดสติ ตัวซ่อม) จอดในลาน = 0 */
 const pkSet=()=>{if(!C.has||C.on)return;if(lotHas(body()))C.pkT=0;else if(!(C.pkT>0))C.pkT=Math.round(sNow())};
 /* เวลาจอดนอกลาน: เตือนตอน 15 นาที ลากตอน 20 นาที (เจ้าออฟไลน์ ลากตอนกลับมา) */
 const towTick=()=>{try{if(!C.has||C.on||!C.ld)return 0;const s0=sNow(),inL=lotHas(body());if(inL){if(C.pkT){C.pkT=0;C.twW=0;svPut(1)}return 0}
   if(!(C.pkT>0)){C.pkT=Math.round(s0);svPut(1);return 0}const age=s0-C.pkT;
   if(age>=TOW)return relocate('จอดนอกลานร้านเกิน 20 นาที',1)?1:0;
   if(age>=TOW-5*60000&&!C.twW){C.twW=1;if(MW.inMw)tell(TY().n+'ของเจ้าจอดนอกลานร้านเช่ารถมา 15 นาทีแล้ว อีก 5 นาทีรถลากจะนำกลับไปจอดที่ลานร้าน ถ้ายังใช้อยู่ให้ขึ้นรถ หรือขับกลับไปจอดในลาน',1)}return 0}catch(e){bad('รถลาก',e);return 0}};
 /* ช่องที่รถของคนอื่นจอดอยู่ พิกัดในเขต ให้รถในถนนหยุดก่อนถึง */
 const remCells=()=>{try{const W0=Wd();if(!W0||!RN.cell.size)return [];const o=[],RD9=W0.T&&W0.T.ROAD;RN.cell.forEach((c,k)=>{if(o.length>=72)return;const a=k.split(','),p=W0.loc(+a[0],+a[1]);if(p&&W0.tileL(p[0],p[1])===RD9)o.push(p)});return o}catch(e){return []}};/* เฉพาะช่องบนผิวถนน รถในลานจอดไม่เกี่ยวกับรถบนถนน */
 /* ช่องที่รถจอดอยู่ทุกคัน (รถของเจ้าที่จอด และรถของผู้เล่นคนอื่น) ส่งให้ตัวหาเส้นทางเดิน เดินอัตโนมัติอ้อมรถ */
 const maskSync=()=>{try{const W9=Wd();if(!W9||typeof W9.carMask!=='function')return 0;const ks=[];if(C.has&&!C.on&&MW.inMw)body().forEach(c=>ks.push(key9(c[0],c[1])));if(MW.inMw)RN.cell.forEach((o,k)=>ks.push(k));
   const sig=ks.join(';');if(sig===RN.mk)return 0;RN.mk=sig;W9.carMask(ks.map(k=>{const a=k.split(',');return W9.loc(+a[0],+a[1])}).filter(Boolean));return 1}catch(e){bad('ช่องรถจอดของตัวหาเส้นทาง',e);return 0}};
 const remInfo=w=>{try{const o=w&&RN.cars.get(w.rco);if(!o){tell('รถคันนี้ออกไปแล้ว',1);return false}const T=CT[o.t];
   tell(remName(o)+' ขนาดยาว '+T.L+' ก้าว กว้าง '+T.W+' ก้าว'+(o.s===2?' ':' ตัวรถกินที่ เดินชนได้ เดินอ้อมไป ')+'รถของผู้เล่นคนอื่น ขึ้นได้เฉพาะเจ้าของ เช่ารถของเจ้าเองได้ที่ร้านเช่ารถรื่นรมย์',1);return true}catch(e){bad('ดูรถของผู้เล่นคนอื่น',e);return false}};
 /* เมนู M: หมวดรถยนต์ในย่าน (รถของเจ้าและรถของผู้เล่นคนอื่น) อยู่บนสุดของเมนูแผนที่ ฟังก์ชัน A.map ของเกมถาม MW.mapCats */
 const carsList=()=>{const L=[];try{if(C.has){if(C.on)L.push({t:'รถเช่าของเจ้า '+TY().n+' เจ้านั่งอยู่ในรถ'});else{const dc=doorCell()||[C.x,C.y];L.push({t:'รถเช่าของเจ้า '+TY().n+' จอดอยู่'+dirTxt(dc[0],dc[1]),w:C.ptw&&W.indexOf(C.ptw)>=0?C.ptw:null})}}
   const R9=[];RN.cars.forEach(o=>{const w=RN.pts.get(o.u);if(w&&W.indexOf(w)>=0)R9.push([Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y)),o,w])});R9.sort((a,b)=>a[0]-b[0]);
   R9.forEach(e=>L.push({t:remName(e[1])+dirTxt(e[2].x,e[2].y),w:e[2]}))}catch(e){bad('รายการรถ',e)}return L};
 const openCars=()=>{try{const L=carsList(),it=L.slice();if(!L.length){const ct=W.find(w=>w&&w.npc==='mwrcr');it.push({t:'ตอนนี้ไม่มีรถในย่าน เช่ารถได้ที่ร้านเช่ารถรื่นรมย์ กด Enter ที่นี่เพื่อเดินไปเคาน์เตอร์',w:ct||null})}
   it.push({t:'กลับเมนูแผนที่',back:1});
   menu('หมวดรถยนต์ในย่าน มี '+L.length+' คัน',it,{mw:'rccars',ent:x=>{if(!x)return;if(x.back){try{if(typeof A!=='undefined'&&A.map)return A.map()}catch(e){}return}
     if(!x.w||!Number.isFinite(x.w.x)||W.indexOf(x.w)<0){tell(x.t,1);return}goal=x.w;mode='play';tell('ล็อกเป้าหมาย '+x.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด',1);walk=true}})}catch(e){bad('หมวดรถยนต์',e)}};
 const mapCats=()=>{try{if(!MW.inMw||indoor())return [];const n=(C.has?1:0)+RN.cars.size;return [{t:'หมวดรถยนต์ในย่าน '+(n?'มีรถ '+n+' คัน':'ตอนนี้ไม่มีรถ')+' กด Enter ดูรายการรถ',open:openCars}]}catch(e){return []}};
 /* ---------- ห้องโดยสาร: ตัวกรองเสียงข้างนอกของตัวผสมเสียง ---------- */
 const cabWant=()=>{if(!C.on||!MW.inMw)return null;const T=TY(),o=Math.max(0,Math.min(1,C.wp));return{g:T.cab[0]+(1-T.cab[0])*o*.9,lp:o>=.98?0:Math.round(T.cab[1]+(14000-T.cab[1])*o*o)}};
 const cabSet=q=>{try{if(typeof HOOK==='undefined'||typeof HOOK.cabin!=='function')return;const w=cabWant(),s=w?w.g.toFixed(2)+'/'+w.lp:'off';if(s===C.cabS&&!q)return;C.cabS=s;HOOK.cabin(!!w,w?w.lp:0,w?w.g:1,.25)}catch(e){bad('ห้องโดยสาร',e)}};
 const cabOk=()=>{try{if(typeof HOOK==='undefined'||typeof HOOK.cabinState!=='function')return true;const st=HOOK.cabinState(),w=cabWant();return w?!!st.on:!st.on}catch(e){return true}};
 /* ---------- เสียงเครื่อง: เสียงเดียว ระดับเสียงตามรอบเครื่อง (กฎ 31.68) ---------- */
 const EV={v:null,opn:0,cls:0,miss:0,sb:-1,st:0,sent:0,tx:0};
 const rateT=(T,r)=>{if(!Number.isFinite(r))r=T.id;return Math.max(.8,Math.min(2.6,Math.pow(Math.max(1,r)/T.id,T.ex)))};
 const vClose=q=>{const v=EV.v;EV.v=null;if(!v)return;EV.cls++;try{const t=v.c.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,q?.03:.08);v.s.stop(t+(q?.15:.5))}catch(e){}};
 const vOpen=(f,bus)=>{const H=H2();if(!H)return null;const c=H.c();if(!c)return null;const b=H.buf(f);if(!b){H.want(f);EV.miss++;return null}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(f);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
  s.playbackRate.value=rateT(TY(),C.rpm||TY().id);g.gain.value=0;s.connect(g);let pn=null,nd=g;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,bus));s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);
  s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};EV.v={s,g,pn,c,n:f,bus};EV.opn++;return EV.v};
 const band=()=>{const T=TY();return Math.max(0,Math.min(9,Math.round((C.rpm-T.id)/(T.rd-T.id)*9)))};
 const sndTick=now=>{try{const T=TY();
   if(!C.has||!C.eng||now<C.stU){if(EV.v&&(!C.eng||!C.has))vClose();if(!C.eng&&EV.sent){EV.sent=0;EV.sb=-1;mp('crx')}return}
   const inC=!!C.on,f=inC?T.f[0]:T.f[1],bus=inC?'skill':'amb';let v=EV.v;if(v&&(v.n!==f||v.bus!==bus)){vClose(1);v=null}if(!v)v=vOpen(f,bus);
   if(v){const H=H2(),t=v.c.currentTime;v.s.playbackRate.setTargetAtTime(rateT(T,C.rpm),t,.05);let gg,pp=0;
    if(inC)gg=T.g[0]*(1+.3*C.wp)*(H?H.med():1);else{const p=!indoor()&&typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(C.x,C.y,T.rx):null;gg=p?T.g[1]*p.g:0;pp=p?Math.max(-.9,Math.min(.9,p.pan||0)):0}
    v.g.gain.setTargetAtTime(Math.min(1,gg),t,.1);if(v.pn)v.pn.pan.setTargetAtTime(pp,t,.1)}
   const bd=band();if(!inC&&dist()>2){if(EV.sent){EV.sent=0;EV.sb=-1;mp('crx')}}else if((bd!==EV.sb&&now-EV.st>=250)||now-EV.st>=900){EV.sb=bd;EV.st=now;EV.sent=1;EV.tx++;mp('cr'+C.t+bd)}}catch(e){bad('เสียงเครื่องยนต์',e)}};
 /* ---------- เสียงเครื่องรถของผู้เล่นอื่น (รหัส cr คันและช่วงรอบ) ได้ยินตามระยะของขนาดรถ ทิศซ้ายขวา ช่อง pl ผ่านตัวกรองห้องโดยสารของเราเอง ---------- */
 const RXMAX=6,RV=new Map(),RX={rx:0,open:0,stop:0,err:0};
 const rxStop=(o,q)=>{const r=RV.get(o);if(!r)return;RV.delete(o);RX.stop++;try{const t=r.c.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,q?.04:.15);r.s.stop(t+.8)}catch(e){}};
 const rxAll=()=>{Array.from(RV.keys()).forEach(o=>rxStop(o,1))};
 const rxPos=(r,o)=>{const x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;const p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(x,y,r.T?r.T.rx:45):null;return p&&p.g>.02?p:null};
 const rxSet=(r,o,tc)=>{const p=rxPos(r,o);if(!p)return false;const t=r.c.currentTime;r.g.gain.setTargetAtTime(Math.min(1,r.T.g[1]*p.g*.9),t,tc||.2);if(r.pn)r.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,p.pan||0)),t,.2);return true};
 const rxEng=(o,cd,x,y)=>{try{if(!o||typeof o!=='object'||!MW.inMw)return false;RX.rx++;if(cd==='crx'){rxStop(o);return true}
   const m=/^cr([0-5])([0-9])$/.exec(cd);if(!m)return false;const T=CT[+m[1]];if(!T||indoor()){rxStop(o,1);return false}
   let r=RV.get(o);if(r&&r.n!==T.f[1]){rxStop(o,1);r=null}if(r){r.x=x;r.y=y}
   if(!rxPos(r||{x,y,T},null)){if(r)rxStop(o);return false}
   if(!r){if(RV.size>=RXMAX)return false;const H=H2(),c=H&&H.c();if(!c)return false;const b=H.buf(T.f[1]);if(!b){H.want(T.f[1]);return false}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(T.f[1]);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}g.gain.value=0;s.connect(g);let nd=g,pn=null;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,'pl'));
    s.playbackRate.value=1;s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};
    r={s,g,pn,c,T,n:T.f[1],x,y,t:0};RV.set(o,r);RX.open++}
   r.t=Date.now();r.b=+m[2];r.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*r.b/9),r.c.currentTime,.25);rxSet(r,o,.25);return true}catch(e){RX.err++;bad('เสียงรถของผู้เล่นอื่น',e);return false}};
 const rxTick=now=>{if(!RV.size)return;if(!MW.inMw||indoor())return rxAll();RV.forEach((r,o)=>{if(now-r.t>3000||!rxSet(r,o,.25))rxStop(o)})};
 /* ---------- เซฟ ---------- */
 const svPut=(force,big)=>{try{const ST=STM();if(!ST||!ST.has())return false;const now=Date.now();if(!force&&now-C.svT<2000)return false;C.svT=now;
   const fx=Math.round(Math.max(0,Math.min(TY().tank,C.f))*10),k=Math.round(Math.max(0,C.k));
   const pk=C.has&&!C.on&&Number.isFinite(C.pkT)&&C.pkT>0?Math.round(C.pkT):0;
   return !!ST.tx(d=>{if(C.has){d.crT=C.t+1;d.crE=Math.round(C.e);d.crX=C.x;d.crY=C.y;d.crD=C.h;d.crF=fx;d.crK=Math.min(1e12,k);d.crP=pk}else{d.crT=0;d.crE=0;d.crX=0;d.crY=0;d.crD=0;d.crF=0;d.crK=0;d.crP=0}},!!big)}catch(e){bad('บันทึกรถ',e);return false}};
 const svLoad=()=>{try{const ST=STM();if(!ST||!ST.has())return false;C.ld=1;/* รอบ 223 ส่วนที่ 2: อ่านเซฟรถแล้ว ตัวส่งตำแหน่งรถเริ่มทำงาน */const t=ST.get('crT')|0;if(!t){if(C.has&&!C.on)drop();return false}
   const e=+ST.get('crE')||0,x=ST.get('crX')|0,y=ST.get('crY')|0,h=ST.get('crD')|0;if(!CT[t-1])return false;
   if(e<=sNow()){C.t=t-1;expire(1);return false}
   if(C.has&&C.t===t-1)return true;C.has=1;C.t=t-1;C.e=e;C.x=x;C.y=y;C.h=[0,2,4,6].indexOf(h)>=0?h:0;C.tr=[[x,y,C.h]];C.pkT=Math.max(0,+ST.get('crP')||0);C.f=Math.min(TY().tank,(ST.get('crF')|0)/10);C.k=ST.get('crK')|0;C.on=0;C.eng=0;C.g=0;C.v=0;C.warn=0;
   if(!Wl(x,y)){const b=freeBay(TY(),1)||(()=>{const W0=Wd(),R=W0.RC;return [W0.X0+R.bay[0],W0.Y0+R.bay[1]]})();C.x=b[0];C.y=b[1];C.h=0;C.tr=[[C.x,C.y,0]];C.pkT=0}
   if(!C.pkT&&!lotHas(body()))C.pkT=Math.round(sNow());/* เซฟก่อนรอบ 223 ส่วนที่ 2 ไม่มีเวลาจอด เริ่มนับตอนนี้ */wantAll(C.t);ptSync();return true}catch(e){bad('อ่านเซฟรถ',e);return false}};
 /* ---------- ขึ้นลงรถ ---------- */
 const lock=ms=>{C.busyU=Date.now()+ms};
 const busy=()=>Date.now()<C.busyU;
 const otherOn=()=>{try{const b=BKS();if(b&&b.on&&b.on())return 'เจ้ากำลังขี่รถมอเตอร์ไซค์อยู่ ลงจากรถมอเตอร์ไซค์ก่อน กด Esc';const P9=MW.sys.phone;if(P9&&P9.riding&&P9.riding())return 'เจ้านั่งวินมอเตอร์ไซค์อยู่';const L9=LFS(),bz=L9&&L9.busy?L9.busy():'';if(bz)return bz+' ลุกก่อน';return ''}catch(e){return ''}};
 const mount=()=>{try{if(!C.has){tell('เจ้ายังไม่ได้เช่ารถ ไปที่เคาน์เตอร์ร้านเช่ารถรื่นรมย์ กด M เลือกเคาน์เตอร์ร้านเช่ารถ',1);return false}if(C.on||busy())return false;
   if(indoor()){tell('อยู่ในอาคาร ออกไปข้างนอกก่อน',1);return false}const ob=otherOn();if(ob){tell(ob,1);return false}
   const d=dist();if(d>2){const dc=doorCell()||[C.x,C.y];tell('รถของเจ้าอยู่'+dirTxt(dc[0],dc[1])+' เดินไปให้ถึงข้างรถก่อน หรือกด M เลือก หมวดรถยนต์ในย่าน แล้วเลือก รถเช่าของเจ้า',1);return false}
   lock(900);C.doorN++;snd('r_lncdo_1',.6);mp('mwrcdo');wantAll(C.t);
   setTimeout(()=>{try{if(!C.has||C.on)return;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;C.on=1;C.th=0;C.br=0;C.auto=0;C.v=0;C.pkT=0;C.stopT=Date.now();ptSync();cabSet(1);pl('r_lncdc_1',.6);mp('mwrcdc');
     const T=TY();tell('นั่งในที่นั่งคนขับ '+T.n+' ปิดประตูแล้ว หันหน้าไปทาง'+DIRN[C.h]+' '+GN(C.g)+(C.eng?' เครื่องติดอยู่':' เครื่องยังไม่ติด กด 3 สตาร์ท')+' กระจก'+(C.win?'เปิด':'ปิด')+' น้ำมัน '+fuelPct()+' เปอร์เซ็นต์'+(C.hint?'':' '+HOW),1);C.hint=1}catch(e){bad('ขึ้นรถ',e)}},450);return true}catch(e){bad('ขึ้นรถ',e);return false}};
 const getOff=(q,why)=>{try{if(!C.on)return false;const dc=doorCell();if(!dc){if(!q)tell('ประตูรถติดสิ่งกีดขวางทั้งสองข้าง ขับออกไปที่โล่งก่อนจึงลงได้',1);return false}
   if(C.v>.5){if(!q)tell('รถยังวิ่งอยู่ กดลูกศรลงเบรกให้หยุดก่อนจึงลงจากรถได้',1);return false}
   C.on=0;C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.aeb=0;C.pkT=lotHas(body())?0:Math.round(sNow());svPut(1);posAllow();S.x=dc[0];S.y=dc[1];posNote();walk=false;cabSet(1);C.doorN++;
   plAt('r_lncdo_1',.6,30);mp('mwrcdo');setTimeout(()=>{plAt('r_lncdc_1',.65,35);mp('mwrcdc')},500);ptSync();
   if(!q)tell((why?why+' ':'')+(C.eng?'ลงจากรถแล้ว เครื่องยังติดอยู่ ':'ลงจากรถแล้ว ')+'รถจอดอยู่'+dirTxt(C.x,C.y)+' กด Enter ข้างรถเพื่อขึ้น',1);return true}catch(e){bad('ลงจากรถ',e);return false}};
 /* ---------- เครื่อง เกียร์ แตร กระจก ---------- */
 const fuelPct=()=>Math.max(0,Math.min(100,Math.round(C.f/TY().tank*100)));
 const eng=()=>{if(!C.on||busy())return;const T=TY();
  if(C.eng){if(C.v>.5){tell('รถยังวิ่งอยู่ หยุดรถก่อนจึงดับเครื่อง',1);return}C.eng=0;C.th=0;C.auto=0;vClose();C.rpm=0;pl(T.f[4],T.g[4]);mp('mwrcp'+C.t);tell('ดับเครื่องแล้ว',1);svPut(1);return}
  if(C.f<=.05){tell('น้ำมันหมด สตาร์ทไม่ติด ลงจากรถแล้วโทรเรียกร้านมาเติมน้ำมันได้จากเมนูรถ หรือเข็นไปไม่ได้ ต้องเติมก่อน',1);return}
  C.eng=1;C.stU=Date.now()+Math.max(300,(T.sd[0]-.35)*1000);C.rpm=T.id*1.5;wantAll(C.t);pl(T.f[2],T.g[2]);mp('mwrcs'+C.t);tell('สตาร์ทเครื่อง '+GN(C.g),1)};
 const gear=d=>{if(!C.on||busy())return;const T=TY();let g=C.g;
  if(d>0){if(g>=4){tell('เกียร์ 4 สูงสุดแล้ว เร็วสุด '+T.V[3]+' กิโลเมตรต่อชั่วโมง',1);return}if(g<0){if(C.v>.3){tell('รถยังถอยอยู่ หยุดก่อนจึงเปลี่ยนเกียร์',1);return}g=0}else g++}
  else{if(g<0){tell('อยู่เกียร์ถอยหลังแล้ว',1);return}if(g===0){if(C.v>.6){tell('รถยังวิ่งอยู่ หยุดรถก่อนจึงเข้าเกียร์ถอยหลังได้',1);return}g=-1}else{g--;if(g>0&&C.v*KMH>T.V[g-1]+1){tell('ตอนนี้วิ่ง '+kmh(C.v)+' กิโลเมตรต่อชั่วโมง เร็วเกินกว่า'+GN(g)+'จะรับได้ ('+GN(g)+'ได้ไม่เกิน '+T.V[g-1]+') ชะลอก่อน',1);return}}}
  C.auto=0;C.path=null;if(g===0||(g<0)!==(C.g<0))C.th=0;C.g=g;tell(GN(g)+(g>0?' เร็วสุด '+T.V[g-1]+' กิโลเมตรต่อชั่วโมง':g<0?' ถอยได้ไม่เกิน '+T.R+' กิโลเมตรต่อชั่วโมง':''),1)};
 const horn=()=>{if(!C.has||!C.on)return;const T=TY();pl(T.hn,.85);mp(T.hp);C.hornN++};
 const winT=()=>{if(!C.on)return;const now=Date.now();if(now<C.wT){tell('กระจกกำลังเลื่อนอยู่',1);return}C.win=C.win?0:1;const f=C.win?'r_lncwd_1':'r_lncwu_1';C.wF=C.wp;C.wT0=now;
  let d=4000;try{const U=U9();if(U&&U.KN&&U.KN.dur&&U.KN.dur[f])d=Math.round(U.KN.dur[f]*1000)}catch(e){}C.wT=now+d;C.wD=d;pl(f,.55);mp(C.win?'mwrcwd':'mwrcwu');C.winN++;
  tell(C.win?'เปิดกระจก เสียงข้างนอกดังเข้ามา':'ปิดกระจก ในรถเงียบลง',1)};
 const winTick=now=>{const tg=C.win?1:0;if(now>=C.wT){C.wp=tg;return}const k=Math.max(0,Math.min(1,(now-(C.wT0||now))/(C.wD||4000)));C.wp=C.wF+(tg-C.wF)*k};
 const dash=()=>{if(!C.has)return;const T=TY(),L=Math.max(0,C.f),rng=Math.round(L/T.cons*100);
  tell(T.n+' '+GN(C.g)+' ความเร็ว '+kmh(C.v)+' กิโลเมตรต่อชั่วโมง รอบเครื่อง '+nf(Math.round(C.eng?C.rpm:0))+' รอบต่อนาที เครื่อง'+(C.eng?'ติด':'ดับ')+' น้ำมัน'+FUEL[T.fu][0]+' '+fuelPct()+' เปอร์เซ็นต์ ราว '+L.toFixed(1)+' ลิตร วิ่งได้อีกราว '+nf(rng)+' กิโลเมตร กระจก'+(C.win?'เปิด':'ปิด')+' หันไปทาง'+DIRN[C.h]+' ขับมาแล้ว '+(C.k/1000).toFixed(1)+' กิโลเมตร '+leftTxt(),1)};
 const leftTxt=()=>{const ms=Math.max(0,C.e-sNow()),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000);return 'เวลาเช่าเหลือ '+(h?h+' ชั่วโมง ':'')+m+' นาที'};
 /* ---------- คันเร่ง เบรก เลี้ยว เปลี่ยนเลน ---------- */
 const thr=()=>{if(!C.on||busy())return;if(!C.eng){tell('เครื่องยังไม่ติด กด 3 สตาร์ทก่อน',1);return}if(Date.now()<C.stU){tell('เครื่องกำลังติด รอสักครู่',1);return}
  if(C.g===0){C.rvU=Date.now()+600;if(Date.now()-(C.rvS||0)>2500){C.rvS=Date.now();tell('เกียร์ว่าง เหยียบคันเร่ง เสียงเครื่องไต่ขึ้น รถไม่วิ่ง เข้าเกียร์ก่อน',1)}return}
  C.auto=0;C.path=null;const was=C.th;C.th=1;C.br=0;if(!was)tell((C.g<0?'ถอยหลังไปทาง'+DIRN[(C.h+4)%8]:'เหยียบคันเร่ง ไปทาง'+DIRN[C.h])+' '+GN(C.g),1)};
 const brake=q=>{const was=C.th||C.auto||C.v>.3;C.th=0;C.auto=0;C.path=null;C.br=1;if(!q)tell(was?'เบรก':'รถจอดอยู่',1)};
 const turnOk=d=>{const T=TY(),nh=(C.h+(d>0?2:6))%8;const nb=bodyOf(C.x,C.y,nh,C.tr,T);const w=fitWhy(nb);return [nh,w]};
 const turn=d=>{if(!C.on||busy())return;const T=TY();if(C.g<0){tell('ถอยหลังอยู่ หมุนพวงมาลัยถอยไม่ได้ในเกมนี้ เปลี่ยนเป็นเกียร์เดินหน้าก่อน',1);return}
  if(C.v*KMH>T.tv)return lane(d);const r=turnOk(d);if(r[1]){tell('เลี้ยว'+(d>0?'ขวา':'ซ้าย')+'ไม่ได้ ติด'+r[1]+' ตัวรถยาว '+T.L+' เมตร กว้าง '+T.W+' เมตร',1);return}
  C.h=r[0];if(C.tr.length)C.tr[0]=[C.x,C.y,C.h];S.f=C.h;C.turnN++;pl('r_lncbl_1',.45);tell('เลี้ยว'+(d>0?'ขวา':'ซ้าย')+' หันไปทาง'+DIRN[C.h],1);ptSync()};
 const lane=d=>{if(!C.on||busy())return;if(C.v<.8){tell('เปลี่ยนเลนได้ตอนรถวิ่งอยู่ ตอนจอดใช้ซ้ายขวาเลี้ยว',1);return}
  const s=d>0?1:-1,dx=RX9(C.h)*s,dy=RY9(C.h)*s,ntr=C.tr.map(q=>[q[0]+dx,q[1]+dy,q[2]]);const nb=bodyOf(C.x+dx,C.y+dy,C.h,ntr,TY()),w=fitWhy(nb);
  if(w){tell('เปลี่ยนเลนไป'+(d>0?'ขวา':'ซ้าย')+'ไม่ได้ ติด'+w,1);return}posAllow();C.x+=dx;C.y+=dy;C.tr=ntr;S.x=C.x;S.y=C.y;posNote();C.laneN++;pl('r_lncbl_1',.4);tell('เปลี่ยนเลนไป'+(d>0?'ขวา':'ซ้าย')+' 1 ช่อง',1)};
 /* ---------- ฟิสิกส์ ---------- */
 const Vg=g=>{const T=TY();return g<0?T.R/KMH:g>0?T.V[g-1]/KMH:0};
 /* แรงขับ: เกียร์ต่ำแรงบิดคูณมาก (ลดตามอัตราทด V1 ต่อ Vg) จำกัดด้วยกำลังเครื่อง (P ÷ มวล ÷ ความเร็ว) ลบแรงต้านล้อและลม ถึงความเร็วสูงสุดของเกียร์แล้วตัดรอบ เร่งต่อไม่ได้ */
 const resOf=(v,T)=>.15+.6*T.cd*v*v/T.kg;
 const accT=(T,v,g)=>{if(g===0)return 0;const vm=g<0?T.R/KMH:T.V[g-1]/KMH;if(!(vm>0)||v>=vm)return 0;const tq=g<0?T.a0*.6:T.a0*T.V[0]/T.V[g-1],pw=T.P*850/(T.kg*Math.max(v,2));return Math.max(0,Math.min(tq,pw)-resOf(v,T))};
 const accOf=(v,g)=>accT(TY(),v,g);
 const rpmTg=now=>{const T=TY();if(!C.eng)return 0;if(now<C.stU)return T.id*1.4;const rv=(C.rvU||0)>now;if(C.g===0)return rv?T.rd*.85:T.id;
  const vm=Vg(C.g),r=T.id+(T.rd-T.id)*Math.min(1.05,C.v/Math.max(.1,vm));return C.th&&C.v<vm*.25?Math.max(r,T.id*1.8):r};
 /* มองทางข้างหน้า (หรือข้างหลังตอนถอย) นับช่องที่ขอบหน้ารถยังเลื่อนไปได้ก่อนเจอสิ่งกีดขวาง จำกัด K ช่อง */
 const freeAhead=(K,rev)=>{const T=TY();if(rev){const tr=trail(T,C.tr),q=tr[tr.length-1];for(let k=1;k<=K;k++){const bx=q[0]-DXF[q[2]]*k,by=q[1]-DYF[q[2]]*k;for(let j=0;j<T.W;j++){const w=cellWhy(bx-RX9(q[2])*j,by-RY9(q[2])*j,k<=12);if(w)return [k-1,w]}}return [K,'']}
  for(let k=1;k<=K;k++){const bx=C.x+DXF[C.h]*(T.fr+k),by=C.y+DYF[C.h]*(T.fr+k);for(let j=0;j<T.W;j++){const w=cellWhy(bx-RX9(C.h)*j,by-RY9(C.h)*j,k<=40);if(w)return [k-1,w]}}return [K,'']};
 const stepOne=rev=>{const T=TY();if(!rev){const nx=C.x+DXF[C.h],ny=C.y+DYF[C.h],ntr=[[nx,ny,C.h]].concat(C.tr).slice(0,T.L-T.fr+1);const w=fitWhy(bodyOf(nx,ny,C.h,ntr,T));if(w)return w;
   posAllow();C.x=nx;C.y=ny;C.tr=ntr;S.x=nx;S.y=ny;posNote();C.steps++;return ''}
  const tr=trail(T,C.tr),q=tr[1]||[C.x-DXF[C.h],C.y-DYF[C.h],C.h];const ntr=tr.slice(1);const w=fitWhy(bodyOf(q[0],q[1],q[2],ntr,T));if(w)return w;
  posAllow();C.x=q[0];C.y=q[1];C.h=q[2];C.tr=ntr;S.x=C.x;S.y=C.y;S.f=C.h;posNote();C.steps++;return ''};
 /* ---------- ขับอัตโนมัติ: หาเส้นทางบนกริดเฉพาะช่องที่รถคันนี้ผ่านได้ ขับชิดซ้ายตามทิศของถนนเลียบเมือง ---------- */
 /* ตัวหาเส้นทางคิดต้นทุนการเลี้ยว (ไดก์สตราบนสถานะ ช่อง x ทิศ 4 ทิศ ก้าวตรง 1 เลี้ยว 90 องศา TURN) ได้ทางตรงเลี้ยวน้อยแบบคนขับจริง ไม่ซิกแซก
    ช่องบนเส้นทางต้องมีที่ว่างรอบตัวกว้างพอกับตัวรถ (กว้างรถ ลบ 1 ช่องทุกด้าน) ขับชิดซ้ายแบบไทยบนถนนเลียบเมือง (ฝั่งเหนือไปตะวันออก ฝั่งใต้ไปตะวันตก) */
 const TURN=12,RQ={n:0,ms:0};
 const route=(gx,gy)=>{try{const t0=Date.now(),W0=Wd(),N=W0.N,T=TY(),rr=T.W-1,p0=W0.loc(C.x,C.y),pg=W0.loc(gx,gy);if(!p0||!pg)return null;const RD=W0.RD;
   const okC=new Map();const ok=(l,t)=>{const k=t*N+l;let v=okC.get(k);if(v===undefined){v=true;for(let a=-rr;a<=rr&&v;a++)for(let b=-rr;b<=rr;b++){if(!W0.carL(l+a,t+b)){v=false;break}}okC.set(k,v)}return v};
   let best=-1,bd=1e9;for(let r=0;r<=30&&best<0;r++){for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const l=pg[0]+a,t=pg[1]+b;if(l<0||t<0||l>=N||t>=N||!ok(l,t))continue;const d=Math.hypot(a,b);if(d<bd){bd=d;best=t*N+l}}}
   if(best<0)return null;const si=p0[1]*N+p0[0],D=new Map(),P=new Map(),H=[];const DD=[0,2,4,6];
   const push=(k,c)=>{H.push([c,k]);let i=H.length-1;while(i>0){const q=(i-1)>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}};
   const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return top};
   const rel=(k,c,f)=>{const o=D.get(k);if(o!==undefined&&o<=c)return;D.set(k,c);P.set(k,f);push(k,c)};
   const h0=DD.indexOf(C.h);rel(si*4+(h0<0?0:h0),0,-1);let hit=-1,n=0;
   while(H.length&&n<600000){const q=pop();n++;const c=q[0],k=q[1];if(D.get(k)!==c)continue;const cell=k>>2,d=k&3;if(cell===best){hit=k;break}
    const cx=cell%N,cy=(cell-cx)/N,h=DD[d];
    if(!((cy>=RD.w0&&cy<=RD.w1&&h===6)||(cy>=RD.e0&&cy<=RD.e1&&h===2))){const nx=cx+DXF[h],ny=cy+DYF[h];if(nx>=0&&ny>=0&&nx<N&&ny<N){const ni=ny*N+nx;if(ni===best||ok(nx,ny)||(cell===si&&W0.carL(nx,ny)))rel(ni*4+d,c+1,k)}}
    rel(cell*4+((d+1)&3),c+TURN,k);rel(cell*4+((d+3)&3),c+TURN,k)}
   RQ.n++;RQ.ms=Date.now()-t0;if(hit<0)return null;const o=[];let k=hit,g9=0;while(k>=0&&g9++<N*N*4){const cell=k>>2;if(cell!==si){const w=[W0.X0+cell%N,W0.Y0+Math.floor(cell/N)];const L=o[o.length-1];if(!L||L[0]!==w[0]||L[1]!==w[1])o.push(w)}k=P.get(k);if(k===undefined)break}
   o.reverse();return {p:o,far:Math.round(bd)}}catch(e){bad('หาเส้นทางรถ',e);return null}};
 const autoGo=g=>{if(!C.on)return false;if(!C.eng){tell('สตาร์ทเครื่องก่อน กด 3',1);return false}const r=route(g.x,g.y);
  if(!r||!r.p.length){tell('รถไปถึง'+(g.n?' '+String(g.n).replace(/ \(.*$/,''):'ที่หมาย')+'ไม่ได้ ไม่มีถนนที่รถคันนี้ผ่านได้ ลงจากรถแล้วเดินไป',1);return false}
  C.path=r.p;C.pi=0;C.auto=1;C.th=0;C.br=0;C.goal=g;C.w0=0;if(C.g<=0)C.g=1;
  tell('ขับอัตโนมัติไป'+(g.n?' '+String(g.n).replace(/ \(.*$/,''):'ที่หมาย')+' ระยะทางราว '+nf(r.p.length)+' เมตร'+(r.far>2?' จอดได้ใกล้สุดห่างที่หมาย '+r.far+' ก้าว':'')+' กดลูกศรเพื่อหยุด',1);return true};
 const autoCtl=(now,dt)=>{const T=TY(),P=C.path;if(!P){C.auto=0;return}
  while(C.pi<P.length&&P[C.pi][0]===C.x&&P[C.pi][1]===C.y)C.pi++;
  if(C.pi>=P.length){C.auto=0;C.path=null;C.th=0;C.br=1;tell('ถึง'+(C.goal&&C.goal.n?' '+String(C.goal.n).replace(/ \(.*$/,''):'ที่หมาย')+'แล้ว จอดรถ เครื่องยังติดอยู่ กด Esc ลงจากรถ',1);return}
  const nx=P[C.pi],dx=nx[0]-C.x,dy=nx[1]-C.y;if(Math.abs(dx)+Math.abs(dy)!==1){const r=route(C.goal.x,C.goal.y);if(!r||!r.p.length){C.auto=0;C.path=null;C.br=1;tell('หลุดเส้นทางและหาทางใหม่ไม่ได้ จอดรถแล้ว',1);return}C.path=r.p;C.pi=0;return}
  let d=0;for(let i=0;i<8;i++)if(DXF[i]===dx&&DYF[i]===dy)d=i;
  let st=0;for(let i=C.pi;i<P.length;i++){const a=i?P[i-1]:[C.x,C.y],b=P[i];if(b[0]-a[0]!==DXF[d]||b[1]-a[1]!==DYF[d])break;st++}
  const left=P.length-C.pi,W0=Wd(),p=W0.loc(C.x,C.y),main=p&&p[1]>=W0.RD.w0&&p[1]<=W0.RD.e1;
  let vT=Math.min(T.V[3]/KMH,(main?50:30)/KMH);const vt=Math.min(T.tv,15)/KMH;
  if(st<left)vT=Math.min(vT,Math.sqrt(vt*vt+2*2.5*Math.max(0,st-1)));vT=Math.min(vT,Math.sqrt(2*2.5*Math.max(0,left-1))+.6);
  if(d!==C.h){if(C.v*KMH<=T.tv+.5&&C.v<=vt+.3){const r=fitWhy(bodyOf(C.x,C.y,d,C.tr,T));if(!r){C.h=d;if(C.tr.length)C.tr[0]=[C.x,C.y,d];S.f=d;pl('r_lncbl_1',.35)}else{C.th=0;C.br=1;if(!C.w0)C.w0=now}}else{C.th=0;C.acc=-3}return}
  let g=4;for(let i=1;i<=4;i++){if(T.V[i-1]/KMH*.92>=vT){g=i;break}}if(C.g!==g&&!(g<C.g&&C.v*KMH>T.V[g-1]))C.g=g;
  if(C.v<vT-.3){C.th=1;C.br=0}else if(C.v>vT+.4){C.th=0;C.acc=-Math.min(6,(C.v-vT)*2+1)}else C.th=0;
  if(C.w0&&now-C.w0>20000){C.auto=0;C.path=null;C.br=1;C.w0=0;tell('ทางข้างหน้ายังไม่ว่างนานเกินไป จอดรถแล้ว กด M เลือกที่หมายใหม่ หรือขับเองด้วยลูกศร',1)}};
 /* ---------- ลูปหลัก ทุก 50 มิลลิวินาที ---------- */
 const drive=()=>{try{const now=Date.now(),dt=C.T?Math.min(.25,Math.max(0,(now-C.T)/1000)):.05;C.T=now;
   if(!C.has){sndTick(now);if(now-(C.rxT||0)>=250){C.rxT=now;rxTick(now)}return}
   winTick(now);
   if(C.on&&(!MW.inMw||indoor())){C.v=0;getOff(1);if(C.on){C.on=0;cabSet(1);pkSet();ptSync()}}
   if(C.on&&walk&&goal){const g=goal;walk=false;if(g&&Number.isFinite(g.x)&&Number.isFinite(g.y))autoGo(g)}
   const T=TY();
   /* น้ำมัน: เดินเบาตามชั่วโมง วิ่งตามระยะทาง */
   if(C.eng&&now>=C.stU){C.f-=T.idl*dt/3600;if(C.f<=0){C.f=0;C.eng=0;C.th=0;C.auto=0;vClose();tell('น้ำมันหมด เครื่องดับ รถไหลจนหยุด เติมน้ำมันที่ตู้จ่ายน้ำมันของร้าน หรือโทรเรียกรถเติมน้ำมันจากเมนูรถ',1)}
    else if(fuelPct()<=10&&now-C.lowT>120000){C.lowT=now;snd('r_lnclf_1',.6);tell('น้ำมันใกล้หมด เหลือ '+fuelPct()+' เปอร์เซ็นต์',1)}}
   /* หมดเวลาเช่า */
   const ms=C.e-sNow();if(ms<=0){if(C.on&&C.v>.3){C.auto=0;C.th=0;C.br=1;if(!C.ex){C.ex=1;tell('หมดเวลาเช่าแล้ว ชะลอจอดรถก่อน บริษัทจะรับรถคืน',1)}}else expire(0)}
   else{const W9=[[60000,4,'อีก 1 นาที'],[600000,2,'อีก 10 นาที'],[3600000,1,'อีก 1 ชั่วโมง']];const a=W9.find(q=>ms<=q[0]);if(a&&!(C.warn&a[1])){W9.forEach(q=>{if(ms<=q[0])C.warn|=q[1]});if(MW.inMw)tell('สัญญาเช่า'+T.n+'จะหมดใน'+a[2]+' ต่อสัญญาได้จากเมนูรถหรือที่เคาน์เตอร์',1)}}
   if(!C.has)return;
   /* ควบคุม */
   C.acc=0;let br=0;
   if(C.on){if(typeof mode!=='undefined'&&mode!=='play'&&C.v>.2){br=8;C.th=0}
    if(C.auto&&mode==='play')autoCtl(now,dt);
    if(!C.eng&&C.th)C.th=0}
   let a=0;const vm=Vg(C.g);
   if(C.th&&C.eng&&now>=C.stU&&C.g!==0){a=accOf(C.v,C.g)}
   else a=-(resOf(C.v,T)+(C.eng&&C.g!==0?.5:0));
   if(C.g!==0&&C.v>vm+.2&&C.eng)a=Math.min(a,-1.5);
   if(C.br){br=Math.max(br,T.ab);if(C.v<=.05){C.br=0;C.v=0}}
   if(C.acc<0)br=Math.max(br,-C.acc);
   /* ระบบเบรกฉุกเฉินอัตโนมัติ */
   if(C.on&&C.v>.05){const rev=C.g<0,K=Math.min(300,Math.ceil(C.v*C.v/(2*Math.min(T.ab,7))+3));const fa=freeAhead(K,rev);const D=fa[0]+.45-(C.prog||0);/* ไม่เจออะไรในระยะมอง (ยาวกว่าระยะเบรกเสมอ) = ทางว่าง ไม่เบรก */
    if(!fa[1]){}else if(D<=.05){C.v=0;C.prog=0;C.th=0;if(!C.auto)C.br=0;if(now-C.aebT>2500){C.aebT=now;C.aebN++;fxB();tell('เบรกฉุกเฉินอัตโนมัติ หยุดแล้ว ข้างหน้าติด'+fa[1],1)}}
    else{const need=C.v*C.v/(2*Math.max(.15,D-.2));if(need>Math.max(br,.4)&&need>1.2){br=Math.max(br,Math.min(12,need*1.05));C.th=0;if(need>T.ab*.8&&now-C.aebT>2500){C.aebT=now;C.aebN++;if(C.v>5)fxB();tell('เบรกฉุกเฉินอัตโนมัติ ข้างหน้ามี'+fa[1]+' ห่าง '+Math.max(1,Math.round(D))+' เมตร',1)}}}}
   if(br>0)a=-br;
   C.v=Math.max(0,C.v+a*dt);if(C.g!==0&&C.v>vm*1.25)C.v=vm*1.25;if(!C.on&&C.v>0){C.v=Math.max(0,C.v-6*dt)}
   /* เดินหน้าทีละช่อง */
   if(C.v>0){C.prog=(C.prog||0)+C.v*dt;let n=0;while(C.prog>=1&&n<8){const w=stepOne(C.g<0);n++;if(w){C.v=0;C.prog=0;C.th=0;if(now-C.aebT>2500){C.aebT=now;tell('หยุดรถแล้ว ข้างหน้าติด'+w,1)}break}C.prog-=1;C.k+=1;if(C.eng)C.f-=T.cons/100000}
    if(n)ptSync()}else C.prog=0;
   /* รอบเครื่อง */
   const tg=rpmTg(now);C.rpm+=(tg-C.rpm)*(1-Math.exp(-(tg>C.rpm?(C.g===0?4.5:6):3)*dt));if(!Number.isFinite(C.rpm))C.rpm=T.id;
   sndTick(now);if(now-(C.rxT||0)>=250){C.rxT=now;rxTick(now)}
   if(C.on){cabSet();warnTick(now);if(C.v>0||C.th)svPut(0);if(C.v>.05||C.th||C.auto)C.stopT=0;else if(!C.stopT)C.stopT=now}}catch(e){bad('ขับรถ',e)}};
 const fxB=()=>{try{const A=AUS();if(A&&A.fx)A.fx('mwtbrk',0,.55)}catch(e){}};
 /* เตือนความเร็วตามกฎหมาย (ในเมือง 80 กิโลเมตรต่อชั่วโมง ในหมู่บ้าน 30) และขับย้อนศรบนถนนเลียบเมือง */
 const warnTick=now=>{try{const W0=Wd(),p=W0.loc(C.x,C.y);if(!p)return;const RD=W0.RD,main=p[1]>=RD.sn0&&p[1]<=RD.ss1,lim=main?80:30,k=kmh(C.v);
   if(k>lim+3&&now-C.limT>15000){C.limT=now;tell('เร็วเกินกฎหมาย '+k+' กิโลเมตรต่อชั่วโมง '+(main?'ถนนในเมือง':'ในหมู่บ้านและซอย')+'จำกัด '+lim,1)}
   if(C.v>1&&C.g>0&&((p[1]>=RD.w0&&p[1]<=RD.w1&&C.h===6)||(p[1]>=RD.e0&&p[1]<=RD.e1&&C.h===2))&&now-C.wrongT>12000){C.wrongT=now;tell('ขับย้อนศร ฝั่งนี้รถวิ่งไปทาง'+(C.h===6?'ตะวันออก':'ตะวันตก')+' ประเทศไทยขับชิดซ้าย',1)}}catch(e){}};
 /* ---------- เช่า ต่อสัญญา คืนรถ หมดเวลา ---------- */
 const spawn=(t,b)=>{C.t=t;C.x=b[0];C.y=b[1];C.pkT=0;C.h=0;C.tr=[[C.x,C.y,0]];C.g=0;C.v=0;C.on=0;C.eng=0;C.win=0;C.wp=0;C.f=CT[t].tank;C.k=0;C.warn=0;C.ex=0;C.has=1;wantAll(t);ptSync()};
 const rent=t=>{try{const T=CT[t],ST=STM(),E=EC();if(!T||!ST||!ST.has()||!E)return false;if(C.has){tell('เจ้าเช่า'+TY().n+'อยู่แล้ว เช่าได้ครั้งละ 1 คัน คืนคันเดิมก่อน',1);return false}
   const cash=E.cash();if(cash===null||cash<T.p){tell('เงินสดไม่พอ ค่าเช่า'+T.n+' วันละ '+nf(T.p)+' บาท เจ้ามี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+nf(T.p-(cash||0))+' บาท',1);return false}
   const bay=freeBay(T);/* รอบ 223 ส่วนที่ 2: ช่องรับรถ 10 ช่อง ใช้ช่องแรกที่ว่าง */
   if(!bay){tell('ช่องรับรถในลานเต็มทุกช่อง มีรถหรือคนขวางอยู่ รอสักครู่แล้วลองใหม่',1);return false}
   const e=Math.round(sNow()+DAY);spawn(t,bay);C.e=e;
   const ok=ST.tx(d=>{if(!(d.cash>=T.p))return false;d.cash-=T.p;d.crN=Math.min(1e9,(d.crN|0)+1);d.crB=Math.min(1e12,(d.crB|0)+T.p);d.crT=t+1;d.crE=e;d.crX=C.x;d.crY=C.y;d.crD=C.h;d.crF=Math.round(T.tank*10);d.crK=0;d.crP=0},true);
   if(!ok){C.has=0;ptSync();tell('เช่าไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   C.rent++;try{const A=AUS();if(A&&A.cash)A.cash(T.p,0)}catch(e){}
   tell('เช่า'+T.n+' 1 วัน จ่ายเงินสด '+nf(T.p)+' บาท พนักงานขับรถมาจอดที่ช่องรับรถในลาน'+dirTxt(C.x,C.y)+' น้ำมันเต็มถัง '+T.tank+' ลิตร กด M เลือก หมวดรถยนต์ในย่าน แล้วเลือก รถเช่าของเจ้า เพื่อเดินไปที่รถ แล้วกด Enter ข้างรถ',1);return true}catch(e){bad('เช่ารถ',e);return false}};
 const extend=()=>{try{if(!C.has)return false;const T=TY(),ST=STM(),E=EC();const left=C.e-sNow();if(left+DAY>MAXD*DAY){tell('ต่อสัญญารวมได้ไม่เกิน '+MAXD+' วัน',1);return false}
   const cash=E&&E.cash();if(cash===null||cash<T.p){tell('เงินสดไม่พอต่อสัญญา วันละ '+nf(T.p)+' บาท',1);return false}
   const ne=Math.round(C.e+DAY),ok=ST.tx(d=>{if(!(d.cash>=T.p))return false;d.cash-=T.p;d.crB=Math.min(1e12,(d.crB|0)+T.p);d.crE=ne},true);if(!ok){tell('ต่อสัญญาไม่สำเร็จ เงินยังไม่ถูกหัก',1);return false}
   C.e=ne;C.warn=0;C.ex=0;try{const A=AUS();if(A&&A.cash)A.cash(T.p,0)}catch(e){}tell('ต่อสัญญาเช่าอีก 1 วัน จ่าย '+nf(T.p)+' บาท '+leftTxt(),1);return true}catch(e){bad('ต่อสัญญา',e);return false}};
 const drop=()=>{if(C.on){C.on=0;cabSet(1)}C.has=0;C.eng=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.v=0;vClose(1);if(EV.sent){EV.sent=0;mp('crx')}ptSync();svPut(1,1)};
 const giveBack=()=>{try{if(!C.has)return false;if(C.on){tell('ลงจากรถก่อน กด Esc แล้วมาคืนที่เคาน์เตอร์',1);return false}if(!inLot()){tell('ต้องจอดรถในลานของร้านเช่ารถก่อนจึงคืนได้ ตอนนี้รถอยู่'+dirTxt(C.x,C.y),1);return false}
   const n=TY().n;drop();C.ret++;tell('คืน'+n+'แล้ว ขอบคุณที่ใช้บริการ ค่าเช่าที่เหลือไม่คืนเงิน',1);return true}catch(e){bad('คืนรถ',e);return false}};
 const expire=q=>{try{const n=TY().n;if(C.on){C.v=0;getOff(1,'')}if(C.has){drop();C.expN++;if(!q&&MW.inMw)tell('หมดเวลาเช่า'+n+'แล้ว บริษัทรับรถคืนเรียบร้อย ขอบคุณที่ใช้บริการ',1)}else{const ST=STM();if(ST&&ST.has()&&(ST.get('crT')|0))ST.tx(d=>{d.crT=0;d.crE=0;d.crX=0;d.crY=0;d.crD=0;d.crF=0;d.crK=0;d.crP=0},false)}}catch(e){bad('หมดเวลาเช่า',e)}};
 /* ---------- เติมน้ำมัน ---------- */
 const pumpNear=()=>{try{const W0=Wd();return W0.RC.pump.some(p=>body().some(c=>Math.max(Math.abs(c[0]-W0.X0-p[0]),Math.abs(c[1]-W0.Y0-p[1]))<=3))}catch(e){return false}};
 const fill=(baht)=>{try{if(!C.has){tell('เจ้ายังไม่มีรถเช่า',1);return false}if(!pumpNear()){tell('รถต้องจอดติดตู้จ่ายน้ำมันก่อน ตอนนี้รถอยู่'+dirTxt(C.x,C.y),1);return false}if(C.eng){tell('ดับเครื่องก่อนเติมน้ำมัน กด 3 ในรถ',1);return false}if(C.v>.1){tell('หยุดรถก่อน',1);return false}
   const T=TY(),pr=FUEL[T.fu][1],room=Math.max(0,T.tank-C.f);if(room<.1){tell('น้ำมันเต็มถังแล้ว',1);return false}
   let L=baht?Math.min(room,baht/pr):room;let cost=Math.ceil(L*pr);if(baht&&cost>baht)cost=baht;const E=EC(),ST=STM(),cash=E&&E.cash();if(cash===null||cash<cost){tell('เงินสดไม่พอ ต้องจ่าย '+nf(cost)+' บาท',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=cost))return false;d.cash-=cost;d.crQ=Math.min(1e12,(d.crQ|0)+cost)},true);if(!ok){tell('เติมไม่สำเร็จ เงินยังไม่ถูกหัก',1);return false}
   C.f=Math.min(T.tank,C.f+L);C.lowT=0;C.fuelN++;svPut(1);plAt('r_lncrf_1',.55,20);mp('mwrcfu');try{const A=AUS();if(A&&A.cash)A.cash(cost,0)}catch(e){}
   tell('พนักงานเติม'+FUEL[T.fu][0]+' '+L.toFixed(1)+' ลิตร ลิตรละ '+pr.toFixed(2)+' บาท รวม '+nf(cost)+' บาท น้ำมันตอนนี้ '+fuelPct()+' เปอร์เซ็นต์',1);return true}catch(e){bad('เติมน้ำมัน',e);return false}};
 const fuelM=()=>{try{if(!C.has)return tell('ตู้จ่ายน้ำมันของร้านเช่ารถ เติมให้เฉพาะรถเช่าของร้าน เจ้ายังไม่ได้เช่ารถ',1);const T=TY(),pr=FUEL[T.fu][1],room=Math.max(0,T.tank-C.f);
   const it=[{t:'เติมเต็มถัง อีก '+room.toFixed(1)+' ลิตร ราว '+nf(Math.ceil(room*pr))+' บาท',a:0}].concat([100,200,500].map(b=>({t:'เติม '+b+' บาท',a:b})),[{t:'ฟังราคาน้ำมัน',a:'p'},{t:'ปิด',a:'x'}]);
   menu('ตู้จ่ายน้ำมัน '+FUEL[T.fu][0]+' ลิตรละ '+pr.toFixed(2)+' บาท',it,{mw:'rcfuel',ent:x=>{if(!x)return;if(x.a==='x'){mode='play';mn=null;return tell('ปิดเมนู',1)}if(x.a==='p')return tell('แก๊สโซฮอล์ 95 ลิตรละ 38.19 บาท ดีเซลลิตรละ 39.34 บาท ราคาจริงหน้าปั๊มในกรุงเทพฯ 3 ถึง 11 ธันวาคม 2569',1);mode='play';mn=null;fill(x.a)}})}catch(e){bad('เมนูน้ำมัน',e)}};
 /* ---------- เมนูเคาน์เตอร์ร้านเช่ารถ ---------- */
 const carLine=(T,i)=>T.n+' วันละ '+nf(T.p)+' บาท '+stars(T.lux)+' เร็วสุด '+T.V[3]+' กิโลเมตรต่อชั่วโมง';
 const carInfo=T=>T.n+' '+T.sz+' ยาว '+T.L+' เมตร กว้าง '+T.W+' เมตร หนัก '+nf(T.kg)+' กิโลกรัม '+T.seat+' ที่นั่ง '+stars(T.lux)+' ค่าเช่าวันละ '+nf(T.p)+' บาท'+
  ' เกียร์ 1 เร็วสุด '+T.V[0]+' เกียร์ 2 เร็วสุด '+T.V[1]+' เกียร์ 3 เร็วสุด '+T.V[2]+' เกียร์ 4 เร็วสุด '+T.V[3]+' กิโลเมตรต่อชั่วโมง ถอยหลังไม่เกิน '+T.R+
  ' ออกตัวจากหยุดถึง '+(T.V[3]>=100?'100':'60')+' กิโลเมตรต่อชั่วโมงราว '+t100(T)+' วินาที เลี้ยว 90 องศาได้ไม่เกิน '+T.tv+' กิโลเมตรต่อชั่วโมง ถังน้ำมัน '+T.tank+' ลิตร '+FUEL[T.fu][0]+' กินน้ำมัน '+T.cons+' ลิตรต่อ 100 กิโลเมตร '+T.src;
 const t100=T=>{let v=0,t=0,g=1;const top=(T.V[3]>=100?100:60)/KMH;while(v<top&&t<120){if(v>=T.V[g-1]/KMH*.985&&g<4)g++;v+=accT(T,v,g)*.05;t+=.05}return Math.round(t*10)/10};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const rentM=()=>{try{const it=[];if(C.has)it.push({t:'รถที่เช่าอยู่ '+TY().n+' '+leftTxt(),a:'i'},{t:'ต่อสัญญาอีก 1 วัน '+nf(TY().p)+' บาท',a:'ext'},{t:'คืนรถ (ต้องจอดในลานของร้าน)',a:'ret'});
   CT.forEach((T,i)=>it.push({t:carLine(T,i),i}));it.push({t:'ฟังเงื่อนไขการเช่า',a:'r'},{t:'ฟังวิธีขับรถ',a:'h'},{t:'ฟังที่มาของราคา',a:'s'},{t:'ปิดเมนู',a:'x'});
   menu('เคาน์เตอร์ร้านเช่ารถรื่นรมย์ เช่าเป็นวัน วันละ 24 ชั่วโมงจริง',it,{mw:'rcrent',ent:x=>{if(!x)return;if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='r')return tell(RULE.join(' '),1);if(x.a==='h')return tell(HOW,1);if(x.a==='s')return tell(PSRC,1);
    if(x.a==='i')return dash();if(x.a==='ext'){shut();return extend()}if(x.a==='ret'){shut();return giveBack()}if(Number.isInteger(x.i))carM(x.i)}})}catch(e){bad('เมนูร้านเช่ารถ',e)}};
 const carM=i=>{try{const T=CT[i];if(!T)return;menu(T.n+' วันละ '+nf(T.p)+' บาท',[{t:'ฟังรายละเอียดรถ',a:'d'},{t:'เช่า 1 วัน จ่ายเงินสด '+nf(T.p)+' บาท',a:'y'},{t:'กลับ',a:'b'}],{mw:'rccar',ent:x=>{if(!x)return;if(x.a==='d')return tell(carInfo(T),1);if(x.a==='b')return rentM();if(x.a==='y'){shut();rent(i)}}})}catch(e){bad('เมนูรถ',e)}};
 const HND={mwrcr:rentM,mwrcf:fuelM,mwrcv:()=>{mount()},mwrco:w=>{remInfo(w)}};
 const DO={mwrcr:'เช่ารถ ต่อสัญญา หรือคืนรถที่ร้านเช่ารถ',mwrcf:'เติมน้ำมันรถเช่า',mwrcv:'ขึ้นรถเช่าของเจ้า',mwrco:'ฟังว่าเป็นรถของใคร'};
 const put=()=>MW.npcPut(HND,DO);
 /* ---------- ปุ่ม ---------- */
 const on=()=>!!C.on;
 const key=a=>{try{if(!MW.inMw||!C.has)return false;C.keyN++;
   if(!C.on){if(a==='enter'&&dist()<=2&&!indoor()&&!otherOn()){let pt=false;try{pt=Array.isArray(W)&&W.some(o=>o&&o.mw&&!o.crv&&o.x===S.x&&o.y===S.y)}catch(e){}if(!pt){mount();return true}}return false}
   if(a==='enter'){if(C.v>.5){tell('รถยังวิ่งอยู่ เบรกให้หยุดก่อน',1);return true}if(C.eng){const T=TY();C.eng=0;vClose();C.rpm=0;pl(T.f[4],T.g[4]);mp('mwrcp'+C.t)}getOff(0,'ดับเครื่องแล้ว');return true}
   if(a==='fwd'||a==='back'||a==='left'||a==='right'){if(C.auto){brake(1);tell('ยกเลิกขับอัตโนมัติ เบรกแล้ว',1);return true}if(a==='fwd')thr();else if(a==='back')brake();else turn(a==='right'?1:-1);return true}
   if(a==='tl'||a==='tr'||a==='snap'){tell('อยู่ในรถ ใช้ลูกศรซ้ายขวาเลี้ยว',1);return true}
   return false}catch(e){bad('ปุ่มในรถ',e);return false}};
 const DK={Digit1:1,Digit2:2,Digit3:3,Digit4:4,Digit5:5,Digit6:6,Numpad1:1,Numpad2:2,Numpad3:3,Numpad4:4,Numpad5:5,Numpad6:6};
 const act=n=>{if(n===1)gear(1);else if(n===2)gear(-1);else if(n===3)eng();else if(n===4)horn();else if(n===5)winT();else if(n===6)dash()};
 const kd=e=>{try{if(!C.on||!MW.inMw||e.ctrlKey||e.altKey||e.metaKey)return;if(typeof mode!=='undefined'&&mode!=='play')return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
   if(e.shiftKey){if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();if(C.auto){brake(1);tell('ยกเลิกขับอัตโนมัติ',1);return}lane(e.code==='ArrowRight'?1:-1)}return}
   if(e.code==='Escape'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();getOff(0);return}
   const n=DK[e.code];if(!n)return;e.preventDefault();e.stopImmediatePropagation();act(n)}catch(x){bad('ปุ่มตัวเลขในรถ',x)}};
 const ku=e=>{try{if(e&&(e.code==='ArrowUp'||e.code==='Numpad8')&&(C.rvU||0)>Date.now())C.rvU=Date.now()}catch(x){}};
 /* ---------- ปุ่มตามสถานการณ์ (มือถือ และคนที่ใช้เมนูแทนปุ่มตัวเลข) รหัสไม่ซ้ำ (กฎ 31.73) ---------- */
 const ctx=add=>{try{if(!MW.inMw||!C.has||indoor())return;
  if(C.on){add(C.eng?'ดับเครื่อง (ปุ่ม 3)':'สตาร์ทเครื่อง (ปุ่ม 3)',()=>eng(),'mwrc1',0);add('เกียร์ขึ้น ตอนนี้'+GN(C.g)+' (ปุ่ม 1)',()=>gear(1),'mwrc2',0);add('เกียร์ลง (ปุ่ม 2)',()=>gear(-1),'mwrc3',0);
   add(C.th||C.auto?'เบรก (ลูกศรลง)':C.g===0?'เร่งเครื่องอยู่กับที่ (ลูกศรขึ้น)':'เหยียบคันเร่ง (ลูกศรขึ้น)',()=>{if(C.th||C.auto)brake();else thr()},'mwrc4',0);
   add('เลี้ยวซ้าย (ลูกศรซ้าย)',()=>turn(-1),'mwrc5',0);add('เลี้ยวขวา (ลูกศรขวา)',()=>turn(1),'mwrc6',0);add('เปลี่ยนเลนไปซ้าย (Shift ลูกศรซ้าย)',()=>lane(-1),'mwrc7',0);add('เปลี่ยนเลนไปขวา (Shift ลูกศรขวา)',()=>lane(1),'mwrc8',0);
   add('บีบแตร (ปุ่ม 4)',()=>horn(),'mwrc9',0);add((C.win?'ปิดกระจก':'เปิดกระจก')+' (ปุ่ม 5)',()=>winT(),'mwrc10',0);add('ฟังหน้าปัด ความเร็ว น้ำมัน เวลาเช่า (ปุ่ม 6)',()=>dash(),'mwrc11',0);add('ลงจากรถ เครื่องยังติด (Esc)',()=>getOff(0),'mwrc12',0)}
  else if(dist()<=2)add('ขึ้นรถ'+TY().n+' (Enter)',()=>mount(),'mwrc13',0);
  add('ต่อสัญญาเช่าอีก 1 วัน โทรหาร้าน '+nf(TY().p)+' บาท',()=>extend(),'mwrc14',0);
  if(C.f<TY().tank*.25)add('โทรเรียกรถเติมน้ำมันมาเติมถึงที่ ค่าบริการ 300 บาท บวกค่าน้ำมัน',()=>callFuel(),'mwrc15',0)}catch(e){bad('ปุ่มตามสถานการณ์ของรถ',e)}};
 /* น้ำมันหมดกลางทาง: บริการเติมน้ำมันถึงที่ (มีจริงในไทยผ่านแอปและปั๊มบางแห่ง) ค่าบริการ 300 บาท เติม 20 ลิตร */
 const callFuel=()=>{try{if(!C.has)return false;if(C.on&&C.v>.1){tell('หยุดรถก่อน',1);return false}if(C.eng){tell('ดับเครื่องก่อนเติมน้ำมัน',1);return false}const T=TY(),pr=FUEL[T.fu][1],L=Math.min(20,Math.max(0,T.tank-C.f));if(L<1){tell('น้ำมันยังเหลือมาก ไม่ต้องเรียก',1);return false}
   const cost=300+Math.ceil(L*pr),E=EC(),ST=STM(),cash=E&&E.cash();if(cash===null||cash<cost){tell('เงินสดไม่พอ ต้องจ่าย '+nf(cost)+' บาท',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=cost))return false;d.cash-=cost;d.crQ=Math.min(1e12,(d.crQ|0)+cost)},true);if(!ok){tell('เรียกไม่สำเร็จ เงินยังไม่ถูกหัก',1);return false}
   C.f=Math.min(T.tank,C.f+L);C.fuelN++;svPut(1);plAt('r_lncrf_1',.55,20);mp('mwrcfu');try{const A=AUS();if(A&&A.cash)A.cash(cost,0)}catch(e){}tell('รถบริการมาเติม'+FUEL[T.fu][0]+' '+L.toFixed(1)+' ลิตร ค่าน้ำมันรวมค่าบริการ '+nf(cost)+' บาท',1);return true}catch(e){bad('เรียกเติมน้ำมัน',e);return false}};
 /* ---------- ให้ระบบอื่นถาม ---------- */
 const cells=()=>{try{const W0=Wd();if(!C.has||!W0)return [];return body().map(c=>W0.loc(c[0],c[1])).filter(Boolean)}catch(e){return []}};
 const blkAt=(nx,ny,fx,fy)=>{try{{const rc=RN.cell.get(key9(nx,ny));if(rc&&rc!==RN.cell.get(key9(fx,fy)))return 'ชน'+CT[rc.t].n+' ของ '+rc.n+(rc.s===1?' ที่จอดอยู่ เจ้าของนั่งอยู่ในรถ':' ที่จอดอยู่')+' เดินอ้อมไป'}/* รอบ 223 ส่วนที่ 2: รถของผู้เล่นคนอื่นที่จอดอยู่เดินทะลุไม่ได้ ยืนติดอยู่ในตัวรถก้าวออกได้ */
  if(!C.has||C.on)return '';const bs=body();const hit=bs.some(c=>c[0]===nx&&c[1]===ny);if(!hit)return '';if(bs.some(c=>c[0]===fx&&c[1]===fy))return '';return 'ชนรถเช่าของเจ้า '+TY().n+' ยืนข้างรถแล้วกด Enter ขึ้นรถ'}catch(e){return ''}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 223 ---------- */
 const H23='รอบ 223: ร้านเช่ารถรื่นรมย์ รถยนต์ 6 คัน ขับเองได้ เกียร์ 1 ถึง 4 ห้องโดยสารเงียบ เปิดปิดกระจกได้';
 const NB23=['ร้านเช่ารถรื่นรมย์และปั๊มน้ำมันเปิดแล้ว อยู่ฝั่งใต้ของถนนเลียบเมือง ทางตะวันออกของร้านกาแฟ ตรงข้ามทางม้าลายฝั่งตะวันออก กด M เลือก เคาน์เตอร์ร้านเช่ารถรื่นรมย์ แล้วกด Enter',
  'มีรถ 6 คัน ราคาเช่าตามความหรูและความเร็ว รถเก๋งเล็กวันละ 1,200 บาท รถเก๋งขนาดกลาง 2,100 บาท รถตู้ 12 ที่นั่ง 2,500 บาท รถบรรทุกหกล้อ 3,500 บาท รถหรู 4,300 บาท รถสปอร์ต 7,500 บาท ฟังรายละเอียดแต่ละคันได้ที่เคาน์เตอร์ ทั้งความเร็วของเกียร์ 1 ถึง 4 ขนาด น้ำหนัก และถังน้ำมัน',
  'ค่าเช่าเป็นวันจริง 1 วันคือ 24 ชั่วโมงจริงนับจากตอนจ่ายเงิน ต่อสัญญาได้ คืนก่อนกำหนดได้ที่เคาน์เตอร์ หมดเวลาบริษัทรับรถคืนเอง เกมเตือนก่อน 1 ชั่วโมง 10 นาที และ 1 นาที',
  'ขับรถ: ยืนข้างรถกด Enter เปิดประตูขึ้นรถ 3 สตาร์ทหรือดับเครื่อง 1 เกียร์ขึ้น 2 เกียร์ลง ลูกศรขึ้นเหยียบคันเร่ง ลงเบรก ซ้ายขวาเลี้ยว ตอนเร็วซ้ายขวาคือเปลี่ยนเลน 4 แตร 5 กระจก 6 หน้าปัด Esc ลงจากรถเครื่องยังติด Enter ในรถดับเครื่องแล้วลง',
  'รถใหญ่คือรถใหญ่ รถบรรทุกยาว 8 เมตร กว้าง 3 เมตร เร่งช้า เลี้ยวช้า ต้องใช้ทางกว้าง รถเล็กคล่องตัว ตัวรถกินที่บนถนนจริง ท้ายรถเดินตามทางของหน้ารถ ขับได้บนถนนเท่านั้น ห้ามขึ้นทางเท้า',
  'เข้าไปในรถแล้วเสียงข้างนอกเบาและทึบลงตามความหรูของรถ รถหรูเงียบที่สุด กด 5 เปิดกระจก เสียงข้างนอกดังเข้ามา เสียงเครื่องในรถและนอกรถเป็นเสียงบันทึกจริงของแต่ละคัน คนรอบตัวได้ยินเครื่อง แตร ประตู และกระจกของเจ้า',
  'รถทุกคันมีระบบเบรกฉุกเฉินอัตโนมัติ เจอรถ คน หรือสิ่งกีดขวางข้างหน้า รถเบรกเองให้หยุดก่อนถึง น้ำมันเต็มถังตอนรับรถ เติมได้ที่ตู้จ่ายน้ำมันของร้าน ราคาจริงหน้าปั๊ม',
  'ประกาศโดย รักษ์ขนม'];
 const H23B='รอบ 223 ส่วนที่ 2: เห็นรถของผู้เล่นคนอื่น ปุ่ม Tab หารถเจอ เมนู M มีหมวดรถยนต์ รถที่จอดอยู่เดินชนได้';
 const NB23B=['เห็นรถของผู้เล่นคนอื่นแล้ว รถที่จอดอยู่กินที่ตามขนาดจริง เดินชนได้ ต้องเดินอ้อม รถบนถนนก็หยุดก่อนถึง ส่วนรถที่กำลังวิ่ง เกมบอกตำแหน่งตามคนขับ ไม่กินที่',
  'กด Tab หารถได้ ทั้งรถของเจ้าและรถของผู้เล่นคนอื่นที่อยู่ไม่เกิน 39 ก้าว ยืนข้างรถของคนอื่นแล้วกด Enter ฟังว่าเป็นรถของใคร ขนาดเท่าไร ขึ้นได้เฉพาะรถของตัวเอง',
  'กด M มีหมวดรถยนต์ในย่านอยู่บนสุด กด Enter เปิดรายการรถ เรียงจากใกล้ไปไกล เลือกคันไหนแล้วกด Enter เกมเดินไปให้ ถ้านั่งในรถอยู่ รถขับไปเอง',
  'ลานร้านเช่ารถมีช่องรับรถ 10 ช่อง เช่ารถแล้วพนักงานจอดให้ในช่องแรกที่ว่าง',
  'จอดรถนอกลานร้านได้ 20 นาที เกมเตือนตอน 15 นาที เกินนั้นรถลากนำกลับไปจอดที่ลานร้าน ไม่มีค่าปรับ ออกจากเกมไปเกิน 25 นาที ร้านเก็บรถเข้าโรงรถ ผู้เล่นคนอื่นไม่เห็น กลับเข้าเกมแล้วรถออกมาจอดให้ ถ้าที่เดิมมีรถคันอื่นจอดอยู่ พนักงานย้ายไปช่องรับรถที่ว่าง',
  'ประกาศโดย รักษ์ขนม'];
 const old23=n=>{const g=String(n&&n.gd||'');const m=/^r(\d{3})/.exec(g);return !!m&&+m[1]<223};
 const nPut23=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&/^r222/.test(String(n.gd||''))))return 0;
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r223'&&Number.isFinite(n.id)&&(old23(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r223');
   let f=0,o2=o;if(o){if(o.id<=mx){o.id=mx+10;f=1}}else{o2={id:mx+10,/* เว้นเลข 9 ช่อง: ข่าวส่วนย่อยของรอบก่อนที่ลงทีหลังได้เลขต่อจากเลขสูงสุดของรอบเก่า จะไม่ชนหรือเลยข่าวรอบ 223 (บั๊กรอบ 223: บัญชีทั่วไป ข่าวรอบ 222 ส่วนที่ลงทีหลังได้เลขเท่ากัน rc_news ฟ้องชั่วคราว) */d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r223',h:H23,b:NB23.slice()};NEWS.push(o2);f=1}
   /* รอบ 223 ส่วนที่ 2 อยู่เหนือข่าวรอบ 223 เสมอ */const q=NEWS.find(n=>n&&n.gd==='r223b');if(!q){NEWS.push({id:o2.id+1,d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r223b',h:H23B,b:NB23B.slice()});f=1}else if(!(q.id>o2.id)){q.id=o2.id+1;f=1}return f}catch(e){bad('ข่าวรอบ 223',e)}return 0};
 const newsOk23=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r223'),q=NEWS.find(x=>x&&x.gd==='r223b');return !!n&&!!q&&q.id>n.id&&!NEWS.some(x=>x&&x!==n&&x!==q&&(old23(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const TT23='ร้านเช่ารถและรถยนต์ รอบ 223',GD23=NB23.slice(0,7).concat(NB23B.slice(0,5),[HOW]);
 const gOpen23=()=>{try{menu('คู่มือ '+TT23,GD23.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 223',e)}};
 const gPut23=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r223!==gOpen23){G0.r223=gOpen23;f++}if(G0.r223b!==gOpen23){G0.r223b=gOpen23;f++}/* รอบ 223 ส่วนที่ 2: ข่าว r223b เปิดคู่มือละเอียดเดียวกัน (คู่มือมีเรื่องรถของผู้เล่นคนอื่นแล้ว) ตัวตรวจตอนเริ่มกำหนดให้ข่าวทุกข่าวมีคู่มือ */}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT23);if(!e){G.push([TT23,GD23.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD23.length||e[1].some((t,i)=>t!==GD23[i])){e[1]=GD23.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด และข้อทดสอบตัวเอง ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>{const F={u:'x',n:'ทดสอบ',t:0,s:0};return [PSRC,HOW,H23,H23B,TT23].concat(RULE,NB23,NB23B,CT.map(carInfo),CT.map(carLine),Object.values(DO),[0,1,2].map(k=>remName(Object.assign({},F,{s:k}))),CT.map((t,i)=>remName(Object.assign({},F,{t:i}))))};
 const selfT=()=>{const E=[],T=(c,m)=>{if(!c)E.push(m)};
  T(CT.length===6&&CT.every(t=>t.V.length===4&&t.V.every((v,i)=>v>0&&(i===0||v>t.V[i-1]))&&t.R>0&&t.R<t.V[0]&&t.L>=4&&t.W>=2&&t.fr>=1&&t.fr<t.L&&t.tank>0&&t.cons>0&&t.p>0&&!!FUEL[t.fu]&&t.f.length===6&&t.f.every(f=>/^r_lnc\d[a-z]_1$/.test(f))&&t.g.length===6&&t.g.every(g=>g>0&&g<=1)&&t.cab[0]>0&&t.cab[0]<1&&t.cab[1]>200&&t.rx>=40),'ตารางรถผิด');
  T(CT.every((t,i)=>i===0||t.p>CT[i-1].p),'ราคาเช่าต้องเรียงจากถูกไปแพง');
  T(CT[5].V[3]===Math.max(...CT.map(t=>t.V[3]))&&CT[4].lux===5&&CT[3].L>CT[0].L&&CT[3].W>CT[0].W,'รถสปอร์ตต้องเร็วสุด รถหรูหรูสุด รถบรรทุกใหญ่กว่ารถเล็ก');
  T(CT.every(t=>{const s=t100(t);return s>3&&s<30&&t.P>0&&t.cd>0&&t.kg>0}),'อัตราเร่งไม่สมจริง');
  T(GN(-1)==='เกียร์ถอยหลัง'&&GN(0)==='เกียร์ว่าง'&&GN(4)==='เกียร์ 4','ชื่อเกียร์ผิด');
  T(CT.every(t=>Math.abs(rateT(t,t.id)-1)<.01&&rateT(t,t.rd)<=2.6&&rateT(t,t.rd)>1.5&&rateT(t,NaN)>=.8),'ระดับเสียงตามรอบเครื่องผิด');
  const t0={x:C.x,y:C.y,h:C.h,tr:C.tr,t:C.t};try{C.x=100;C.y=100;C.h=2;C.tr=[[100,100,2]];CT.forEach((t,i)=>{C.t=i;const b=bodyOf(100,100,2,[[100,100,2]],t);T(b.length===t.L*t.W&&new Set(b.map(c=>key9(c[0],c[1]))).size===b.length,'ขนาดตัวรถบนกริดผิด '+t.k);
    T(b.some(c=>c[0]===101&&c[1]===100)&&b.some(c=>c[0]===100-(t.L-t.fr-1)&&c[1]===100)&&b.some(c=>c[0]===100&&c[1]===100-(t.W-1))&&!b.some(c=>c[1]>100),'ตัวรถต้องอยู่หลังและซ้ายของคนขับ '+t.k)})}finally{Object.assign(C,t0)}
  T(Math.abs(FUEL.g95[1]-38.19)<.001&&Math.abs(FUEL.dsl[1]-39.34)<.001,'ราคาน้ำมันผิด');
  T(ALLT().every(t=>typeof t==='string'&&t.trim()&&!BAD.test(t)),'ข้อความเสียหรือมีคำต้องห้าม');
  T(NB23.length===8&&NB23B.length===6&&GD23.length===13,'ข่าวหรือคู่มือรอบ 223 ผิด');
  try{const W0=Wd(),R=W0.RC;T(!!R&&W0.carL(R.bay[0],R.bay[1])&&bodyOf(W0.X0+R.bay[0],W0.Y0+R.bay[1],0,[[W0.X0+R.bay[0],W0.Y0+R.bay[1],0]],CT[3]).every(c=>{const p=W0.loc(c[0],c[1]);return !!p&&W0.carL(p[0],p[1])}),'จุดรับรถจอดรถบรรทุกไม่พอ')}catch(e){E.push('ผังร้านเช่ารถอ่านไม่ได้')}
  /* รอบ 223 ส่วนที่ 2: ช่องรับรถ 10 ช่อง ทุกช่องจอดรถบรรทุกได้ อยู่ในลาน ไม่ทับกัน มีประตูลงได้ และข้อความรถของผู้เล่นคนอื่นถอดกลับได้ตรงทุกคันทุกทิศ */
  try{const W0=Wd(),R=W0.RC,seen=new Set();T(Array.isArray(R.bays)&&R.bays.length===10,'ช่องรับรถต้องมี 10 ช่อง');
   (R.bays||[]).forEach((b,i)=>{const bx=W0.X0+b[0],by=W0.Y0+b[1];const cs=bodyOf(bx,by,0,[[bx,by,0]],CT[3]);
    T(cs.every(c=>carOk(c[0],c[1])&&!seen.has(key9(c[0],c[1])))&&lotHas(cs)&&!!doorOf(bx,by,0,CT[3],cs),'ช่องรับรถที่ '+(i+1)+' จอดรถบรรทุกไม่พอ หรือทับช่องอื่น');cs.forEach(c=>seen.add(key9(c[0],c[1])))});
   const now=sNow(),eS=Math.floor(now/1000)+3600,b0=R.bays[0],x0=W0.X0+b0[0],y0=W0.Y0+b0[1],x1=W0.X0+500,y1=W0.Y0+330;
   CT.forEach((t,i)=>{const m0=encCore(i,0,eS,x0,y0,0,[[x0,y0,0]],t),o0=dec('t'+i,{n:'ทดสอบ',m:m0,t:now},now);
     T(!!o0&&o0.t===i&&o0.s===0&&m0.length<=130&&o0.cells.length===t.L*t.W&&o0.cells.every(c=>bodyOf(x0,y0,0,[[x0,y0,0]],t).some(d=>d[0]===c[0]&&d[1]===c[1])),'ถอดข้อความรถจอดตรงไม่ได้ '+t.k);
     const tr=[[x1,y1,2],[x1-1,y1,2],[x1-1,y1+1,0],[x1-1,y1+2,0]],m1=encCore(i,1,eS,x1,y1,2,tr,t),o1=dec('t'+i,{n:'ทดสอบ',m:m1,t:now},now),b1=bodyOf(x1,y1,2,tr,t);
     T(!!o1&&o1.s===1&&o1.cells.length===b1.length&&o1.cells.every((c,j)=>c[0]===b1[j][0]&&c[1]===b1[j][1]),'ถอดข้อความรถเลี้ยวตรงไม่ได้ '+t.k);
     const o2=dec('t'+i,{n:'ทดสอบ',m:encCore(i,2,eS,0,0,0,[],t),t:now},now);T(!!o2&&o2.s===2&&!o2.cells.length,'ถอดข้อความรถกำลังวิ่งไม่ได้ '+t.k)});
   const dsk=[W0.X0+R.desk[0],W0.Y0+R.desk[1]];
   T(['c1|9|0|'+eS+'|'+x0+'|'+y0+'|0|','c1|0|0|'+eS+'|'+x0+'|'+y0+'|1|','c1|0|0|'+(eS-7200)+'|'+x0+'|'+y0+'|0|','c1|0|0|'+eS+'|'+dsk[0]+'|'+dsk[1]+'|0|','c1|0|2|'+eS+'|'+x0+'|'+y0+'|0|','c1|0|0|'+eS+'|'+x0+'|'+y0+'|0|x','x'].every(m=>!dec('t',{n:'ทดสอบ',m,t:now},now))&&!dec('t',{n:5,m:'c1|0|0|'+eS+'|'+x0+'|'+y0+'|0|',t:now},now),'ข้อความรถเสียหรือหมดสัญญาต้องไม่นับ')}catch(e){E.push('ตรวจช่องรับรถและข้อความรถของผู้เล่นคนอื่นไม่ได้ '+e.message)}
  return E};
 const fileList=()=>{const o=new Set();CT.forEach(t=>{t.f.forEach(f=>o.add(f));o.add(t.hn)});SHARED.forEach(f=>o.add(f));return Array.from(o)};
 const eject=()=>{if(!C.on)return false;C.v=0;C.on=0;C.th=0;C.br=0;C.auto=0;C.path=null;cabSet(1);pkSet();ptSync();svPut(1,1);return true};
 MW.reg('car',{eject,C,CT,FUEL,PSRC,RULE,HOW,H23,NB23,TT23,GD23,SHARED,EV,RV,RX,DIRN,GN,TY,bodyOf,body,cells,blkAt,carOk,cellWhy,fitWhy,doorCell,dist,mount,getOff,eng,gear,horn,winT,dash,thr,brake,turn,lane,stepOne,freeAhead,route,RQ,TURN,autoGo,drive,
  rent,extend,giveBack,expire,drop,fill,fuelM,rentM,carM,callFuel,pumpNear,inLot,svPut,svLoad,ptSync,cabSet,cabWant,cabOk,rateT,rxEng,rxTick,band,accOf,Vg,t100,carInfo,leftTxt,fuelPct,key,act,ctx,on,selfT,ALLT,fileList,nPut23,newsOk23,gOpen23,gPut23,put,HND,DO,
  RN,maskSync,enc,encCore,dec,RE9,remBuild,remClear,ptsSync,subOn,subOff,pubTick,lotHas,freeBay,relocate,lapTick,towTick,remCells,remInfo,remName,carsList,openCars,mapCats,doorOf,TOW,STALE,HB,
  init:()=>{put();gPut23();window.__MWCRRX=rxEng;MW.mapCats=mapCats;try{window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);C.kd=1}catch(e){bad('ปุ่มในรถ',e)}if(!C.iv)C.iv=setInterval(drive,50)},
  start:()=>{put();gPut23();setTimeout(gPut23,4000)},
  enter:()=>{svLoad();ptSync();subOn()},
  leave:()=>{if(C.on){C.v=0;C.on=0;C.th=0;C.br=0;C.auto=0;C.path=null;cabSet(1)}pkSet();svPut(1);ptSync();subOff();rxAll();if(EV.v)vClose(1);if(EV.sent){EV.sent=0;mp('crx')}},
  tick:now=>{now=now||Date.now();if(now-(C.gT||0)>=2000){C.gT=now;gPut23();if(MW.started&&!newsOk23()){nPut23()}C.nw=newsOk23()?1:0;/* ตรวจทุก 2 วินาทีตลอด ไม่ล็อกว่าลงแล้ว */
   if(MW.inMw){if(!C.has)svLoad();ptSync();subOn();if(RN.u){remBuild();if(RN.lap1){RN.lap1=0;lapTick(1)}else lapTick(0)}if(C.twMsg){const t=C.twMsg;C.twMsg='';tell(t+(C.has?' รถอยู่'+dirTxt(C.x,C.y):''),1)}}else if(RN.u||RN.pts.size)subOff();
   towTick();pubTick(now)/* รอบ 223 ส่วนที่ 2: ทำงานทุกโลก ออกไปโลกอื่นแล้วรถหมดสัญญาก็ลบแถวได้ */}},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน รถเช่า: '+w))}catch(e){is.push('โลกปัจจุบัน รถเช่า: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'car'},o||{}));
 const okSt=()=>{if(!C.has)return !C.on&&!C.eng&&!C.auto;return !!CT[C.t]&&[-1,0,1,2,3,4].indexOf(C.g)>=0&&[0,2,4,6].indexOf(C.h)>=0&&Number.isInteger(C.x)&&Number.isInteger(C.y)&&Number.isFinite(C.v)&&C.v>=0&&C.v<=80&&Number.isFinite(C.f)&&C.f>=0&&C.f<=TY().tank+.01&&Number.isFinite(C.e)&&C.e>0&&Array.isArray(C.tr)&&(!C.on||C.has)&&(!C.auto||C.on)&&(!C.th||C.on)};
 R('rc_st','สถานะรถเช่าถูกต้อง (ชนิดรถ เกียร์ถอยหลังถึง 4 หันตามทิศหลัก ความเร็ว น้ำมัน เวลาเช่า นั่งในรถต้องมีรถ)',okSt,()=>{if(!C.has){C.on=0;C.eng=0;C.auto=0;cabSet(1);return}if(!CT[C.t])C.t=0;if([-1,0,1,2,3,4].indexOf(C.g)<0)C.g=0;if([0,2,4,6].indexOf(C.h)<0)C.h=0;if(!Number.isFinite(C.v)||C.v<0||C.v>80)C.v=0;if(!Number.isFinite(C.f)||C.f<0)C.f=0;if(C.f>TY().tank)C.f=TY().tank;if(!Array.isArray(C.tr))C.tr=[[C.x,C.y,C.h]];if(!C.on){C.auto=0;C.th=0}if(!(Number.isFinite(C.e)&&C.e>0))expire(1)},{g:1500});
 R('rc_mw','ขับรถได้เฉพาะในโลกปัจจุบันนอกอาคาร',()=>!C.on||(MW.inMw&&!indoor()),()=>{C.v=0;if(!getOff(1)){C.on=0;cabSet(1);pkSet();ptSync()}},{g:2000});
 R('rc_seat','นั่งในรถอยู่ ตำแหน่งผู้เล่นคือที่นั่งคนขับ',()=>!C.on||(S.x===C.x&&S.y===C.y),()=>{if(Math.max(Math.abs(S.x-C.x),Math.abs(S.y-C.y))>3){C.on=0;C.v=0;C.th=0;C.auto=0;cabSet(1);pkSet();ptSync()}else{posAllow();S.x=C.x;S.y=C.y;posNote()}},{g:1500});
 R('rc_snd','เสียงเครื่องรถเช่ามีตัวเดียว ดังเฉพาะตอนเครื่องติด',()=>!C.eng?!EV.v:true,()=>{vClose(1)},{g:3000});
 R('rc_rpm','รอบเครื่องจำลองอยู่ในช่วงจริงของรถคันนั้น',()=>!C.eng||(Number.isFinite(C.rpm)&&C.rpm>=0&&C.rpm<=TY().rd*1.06),()=>{C.rpm=TY().id});
 R('rc_cab','ตัวกรองห้องโดยสารเปิดเฉพาะตอนนั่งในรถ',cabOk,()=>{cabSet(1)},{g:2000});
 R('rc_pt','จุดรถเช่าในแผนที่มีเฉพาะตอนมีรถและไม่ได้นั่งอยู่ ตำแหน่งตรงข้างรถ',()=>{const i=Array.isArray(W)?W.indexOf(C.ptw):-1;if(!(C.has&&!C.on&&MW.inMw))return i<0;return i>=0},()=>{ptSync()},{g:2500});
 R('rc_rx','ตัวรับเสียงรถยนต์ของผู้เล่นอื่นพร้อม ไม่เกิน 6 คัน ไม่ค้างนอกโลกปัจจุบัน',()=>window.__MWCRRX===rxEng&&RV.size<=RXMAX&&(RV.size===0||(MW.inMw&&!indoor())),()=>{window.__MWCRRX=rxEng;if(!MW.inMw||indoor()||RV.size>RXMAX)rxAll()},{g:2000});
 R('rc_npc','เคาน์เตอร์ร้านเช่ารถ ตู้จ่ายน้ำมัน และรถเช่า กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('rc_save','ข้อมูลรถเช่าในเซฟตรงกับรถจริง',()=>{try{const ST=STM();if(!ST||!ST.has()||!MW.inMw)return true;const t=ST.get('crT')|0;return C.has?t===C.t+1:t===0||(+ST.get('crE')||0)>sNow()}catch(e){return true}},()=>{svPut(1)},{g:5000});
 R('rc_news','ข่าว F5 ของรอบ 223 อยู่และอยู่เหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&/^r222/.test(String(n.gd||'')))||newsOk23(),()=>{nPut23()},{g:2500});
 R('rc_guide','คู่มือละเอียดของรอบ 223',()=>!!window.__GOPEN&&window.__GOPEN.r223===gOpen23&&window.__GOPEN.r223b===gOpen23&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT23&&Array.isArray(x[1])&&x[1].length===GD23.length),()=>{gPut23()},{g:2500});
 R('rc_files','ไฟล์เสียงรถเช่าครบในชุดเสียงพร้อมที่มา',()=>{try{const U=U9();return typeof KNBY==='undefined'||fileList().every(f=>!!KNBY[f]&&(!U||!U.KN||!!U.KN.url[f]))}catch(e){return false}},null,{s:1});
 /* รอบ 223 ส่วนที่ 2: รถของผู้เล่นคนอื่น */
 R('rc_net','รถของผู้เล่นคนอื่น ฟังข้อมูลเฉพาะตอนอยู่ในโลกปัจจุบัน ตัวฟังมีตัวเดียว',()=>(MW.inMw||(!RN.u&&!RN.pts.size))&&(!RN.u||typeof RN.u==='function')&&(!!RN.u===!!RN.tk),()=>{if(!MW.inMw||!!RN.u!==!!RN.tk)subOff()},{g:3000});
 R('rc_rem','รถของผู้เล่นคนอื่นถูกต้อง ไม่เกิน 24 คัน ช่องที่กินที่และจุดในแผนที่ตรงกับรถในรายการ',()=>{if(RN.cars.size>RMAX)return false;for(const o of RN.cell.values())if(RN.cars.get(o.u)!==o||o.s===2)return false;for(const [u,w] of RN.pts){if(!RN.cars.has(u)||!MW.inMw||w.rco!==u||W.indexOf(w)<0)return false}return true},()=>{if(MW.inMw)remBuild();else remClear()},{g:3000});
 R('rc_pub','ส่งตำแหน่งรถของเจ้าไม่เกินกำหนด ห่างกันอย่างน้อย 2 วินาที ไม่เกิน 30 ครั้งใน 10 นาที ไม่ค้าง',()=>{const P=RN.pub,n=Date.now(),h=P.h.filter(t=>n-t<600000);return h.length<=BUD&&!(P.busy&&n-P.busyT>15000)&&h.every((t,i)=>i===0||t-h[i-1]>=GAP)},()=>{const P=RN.pub;P.busy=0;P.h=P.h.filter(t=>Date.now()-t<600000)});
 R('rc_tow','เวลาจอดรถนอกลานถูกต้อง จอดในลานไม่นับเวลา จอดนอกลานมีเวลาเริ่มจอด',()=>!C.has||C.on||!C.ld||(Number.isFinite(C.pkT)&&(lotHas(body())?C.pkT===0:C.pkT>0&&C.pkT<=sNow()+60000)),()=>{if(!(C.pkT<=sNow()+60000))C.pkT=0;pkSet();towTick()},{g:3000});
 R('rc_mask','ตัวหาเส้นทางเดินรู้ช่องที่รถจอดอยู่ตรงกับรถจริง',()=>{const W9=Wd();if(!W9||typeof W9.carMaskN!=='function')return true;let n=MW.inMw?RN.cell.size:0;if(C.has&&!C.on&&MW.inMw){const ks=new Set(RN.cell.keys());body().forEach(c=>{if(!ks.has(key9(c[0],c[1])))n++})}return W9.carMaskN()===n},()=>{RN.mk='#';maskSync()},{g:3000});
 R('rc_cats','หมวดรถยนต์ในเมนู M ต่ออยู่กับเกม',()=>MW.mapCats===mapCats,()=>{MW.mapCats=mapCats});
 R('rc_self','ข้อทดสอบตัวเองของรถเช่า (ตารางรถ ขนาด ราคา เสียง ข้อความ ผัง)',()=>selfT().length===0,null,{s:1});
 R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);
})()}catch(e){console.error('R223 car',e);try{if(typeof bugLog==='function')bugLog('รอบ 223','ระบบรถเช่าตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('car','ตั้งไฟล์',e)}catch(x){}}
