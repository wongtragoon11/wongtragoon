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
   ช่องเซฟ crT crE crX crY crD crF crK crN crB crQ (core/stateManager.js เซฟเดิมได้ 0 = ไม่ได้เช่า)
   รอบ 224 (ผู้บงการสั่ง 13 ธ.ค. 2569 00:42 และ 00:44 "ทำเหมือนเขา ไปได้ทุกที่ คนขึ้นได้ตามจำนวนเบาะนั่งของรถ" ตามเกมต้นแบบ เอกสารโปรเจกต์ rules/modern-world-add-r224.md):
     รถขับได้ทุกพื้นกลางแจ้ง (worldSystem carL) จำกัดความเร็วนอกถนนตามพื้น บอกเมื่อเปลี่ยนพื้น ชนสิ่งของและคนที่ยืนอยู่ไม่ได้ ห้ามจอดบนทางเท้า ทางม้าลาย หน้าประตู ประตูมิติ และที่ที่ขวางทางเดิน
     ผู้เล่นคนอื่นขึ้นรถได้ตามจำนวนเบาะ (ช่อง mapchat/mwride) ล็อกประตูได้ เชิญทุกคนลงได้ เตือนน้ำมันที่ 20 10 5 ลิตร หลุดหรือรีสตาร์ตแล้วกลับที่นั่งเดิม (ช่องเซฟ crS) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,TMs=()=>MW.sys.time,TFS=()=>MW.sys.traffic,BKS=()=>MW.sys.bike,LFS=()=>MW.sys.life;
 const DIRN=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
 const DXF=[0,1,1,1,0,-1,-1,-1],DYF=[-1,-1,0,1,1,1,0,-1];
 const DAY=86400000,MAXD=30,KMH=3.6;
 /* ราคาน้ำมันจริงหน้าปั๊มในกรุงเทพฯ 3 ถึง 11 ธันวาคม 2569 (ปตท. เชลล์ พีที) */
 const FUEL={g95:['แก๊สโซฮอล์ 95',38.19],dsl:['ดีเซล',39.34]};
 /* ---------- ตารางรถ 17 คัน: 6 คันแรกเรียงตามราคา คันที่ 7 ถึง 9 เพิ่มรอบ 249 คันที่ 10 ถึง 17 เพิ่มรอบ 402 ต่อท้าย (เมนูร้านเรียงตามราคาเองด้วย byPr) ----------
    L ยาว W กว้าง (ช่อง = เมตร ปัดตามขนาดจริง) fr ช่องหน้ารถที่ยื่นเลยที่นั่งคนขับ (คนขับนั่งขวาแบบรถไทย ตัวรถกินไปทางซ้ายของคนขับ)
    V ความเร็วสูงสุดของเกียร์ 1 ถึง 4 (กิโลเมตรต่อชั่วโมง ตัดรอบที่ความเร็วนี้) R เกียร์ถอยหลัง a0 อัตราเร่งสูงสุดเกียร์ 1 (ล้อยึดถนน) P กำลังเครื่อง (กิโลวัตต์) cd พื้นที่หน้าตัดคูณสัมประสิทธิ์ลม (ตารางเมตร)
    ab เบรกปกติ (เมตรต่อวินาทีกำลังสอง) tv ความเร็วสูงสุดที่เลี้ยว 90 องศาได้ ผลที่ได้ (t100) รอบ 245 ผู้บงการสั่ง 19 ธ.ค. 2569 13:42 ให้รถแรงขึ้น เร่งเร็วขึ้น รถบรรทุกกว่าจะถึงความเร็วสูงสุดนานเกินไป (เพิ่ม a0 และ P ทุกคัน ความเร็วสูงสุดของแต่ละเกียร์เท่าเดิม): รถเก๋งเล็ก 0 ถึง 100 ใน 8.9 วินาที (เดิม 12.5) รถเก๋งกลาง 7.5 (เดิม 10.1) รถตู้ 11.5 (เดิม 16.9) รถบรรทุก 0 ถึง 60 ใน 8.5 (เดิม 18.5) ถึงความเร็วสูงสุดใน 20 วินาที (เดิม 60) รถหรู 4.7 (เดิม 5.8) รถสปอร์ต 3.8 (เดิม 4.3)
    tank ลิตร cons ลิตรต่อ 100 กิโลเมตร idl ลิตรต่อชั่วโมงตอนเดินเบา id รอบเดินเบา rd รอบสูงสุด ex เลขยกกำลังของระดับเสียง
    f ไฟล์เสียง [ในรถเดินเบา นอกรถเดินเบา สตาร์ทในรถ สตาร์ทนอกรถ ดับในรถ ดับนอกรถ] sd ความยาวเสียงสตาร์ท (วินาที) g ความดัง [ในรถ นอกรถ สตาร์ทใน สตาร์ทนอก ดับใน ดับนอก]
    ความดังตั้งจากระดับเดิมของไฟล์ต้นฉบับ (ลดส่วนต่างลงครึ่งหนึ่ง) รถหรูเงียบสุด รถสปอร์ตดังสุด เหมือนที่บันทึกมา cab ห้องโดยสารตอนปิดกระจก [ความดังของเสียงข้างนอก ความถี่ตัดเสียงแหลม] rx ระยะที่คนอื่นได้ยินเครื่อง (ก้าว) */
 const CT=[
  {k:'eco',n:'รถเก๋งเล็ก 4 ประตู เครื่อง 1.6 ลิตร',sz:'รถเล็ก',L:4,W:2,fr:1,kg:1050,seat:5,lux:1,V:[40,70,105,150],R:20,a0:6,P:130,cd:.7,ab:7,tv:30,tank:50,cons:7.5,idl:.8,fu:'g95',p:250,id:850,rd:6200,ex:.55,
   dr:['r_mwcdeo_1','r_mwcdec_1','mwrcdoe','mwrcdce'],rr:['r_mwcreo_1','r_mwcrec_1','mwrcreo','mwrcrec'],f:['r_lnc0i_1','r_lnc0e_1','r_lnc0s_1','r_lnc0t_1','r_lnc0o_1','r_lnc0p_1'],sd:[4,4],g:[.34,.45,.62,.9,.52,.35],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.32,1100],rx:45,
   src:'เสียงเครื่องบันทึกจากรถเก๋ง Tofaş Doğan SLX เครื่องสี่สูบ 1.6 ลิตร'},
  {k:'mid',n:'รถเก๋งขนาดกลาง เครื่อง 1.8 ลิตร',sz:'รถขนาดกลาง',L:5,W:2,fr:1,kg:1300,seat:5,lux:3,V:[45,80,120,180],R:22,a0:6.5,P:150,cd:.65,ab:7.5,tv:30,tank:50,cons:7,idl:.8,fu:'g95',p:420,id:800,rd:6500,ex:.55,
   dr:['r_mwcdmo_1','r_mwcdmc_1','mwrcdom','mwrcdcm'],rr:['r_mwcrmo_1','r_mwcrmc_1','mwrcrmo','mwrcrmc'],f:['r_lnc1i_1','r_lnc1e_1','r_lnc1s_1','r_lnc1s_1','r_lnc1o_1','r_lnc1p_1'],sd:[1.509,1.509],g:[.33,.43,.9,.9,.54,.41],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.25,950],rx:45,
   src:'เสียงเครื่องจากชุดรถเก๋งตำรวจรุ่นซูเปอร์ของเกมต้นทาง (ใช้เฉพาะเสียงเครื่อง ไม่มีไซเรน) เสียงสตาร์ทจากชุดรถ BMV'},
  {k:'van',n:'รถตู้ 12 ที่นั่ง เครื่องดีเซล',sz:'รถใหญ่',L:5,W:2,fr:1,kg:2300,seat:12,lux:2,V:[35,65,100,150],R:18,a0:5.5,P:185,cd:1.6,ab:6.5,tv:25,tank:70,cons:10.5,idl:1,fu:'dsl',p:500,id:750,rd:4200,ex:.55,
   dr:['r_mwcdvo_1','r_mwcdvc_1','mwrcdov','mwrcdcv'],ps:['r_mwcsvo_1','r_mwcsvc_1','mwrcsvo','mwrcsvc'],rr:['r_mwcrto_1','r_mwcrvc_1','mwrcrto','mwrcrvc'],f:['r_lnc2i_1','r_lnc2e_1','r_lnc2s_1','r_lnc2t_1','r_lnc2o_1','r_lnc2o_1'],sd:[4,4],g:[.4,.6,.76,.53,.73,.73],hn:'r_lnchn_1',hp:'mwrchb',cab:[.36,1200],rx:70,
   src:'เสียงเครื่องดีเซลจากชุดรถ BMV ของเกมต้นทาง ตัวจำแนกเสียงฟังแล้วเป็นเสียงเครื่องแบบรถบรรทุกหรือรถโดยสาร'},
  {k:'trk',n:'รถบรรทุกหกล้อ เครื่องดีเซล',sz:'รถใหญ่มาก',L:8,W:3,fr:1,kg:6000,seat:3,lux:1,V:[20,40,60,90],R:12,a0:4.5,P:380,cd:4.5,ab:5.5,tv:20,tank:100,cons:20,idl:2,fu:'dsl',p:700,id:650,rd:2800,ex:.55,
   dr:['r_mwcdto_1','r_mwcdtc_1','mwrcdot','mwrcdct'],rr:['r_mwcrto_1','r_mwcrtc_1','mwrcrto','mwrcrtc'],f:['r_lnc5i_1','r_lnc5e_1','r_lnc5s_1','r_lnc5t_1','r_lnc5o_1','r_lnc5o_1'],sd:[4,4],g:[.37,.8,.51,.8,.28,.28],hn:'r_lnchn_1',hp:'mwrchb',cab:[.45,1400],rx:90,
   src:'เสียงเครื่องจากชุดรถบรรทุกของเกมต้นทาง ตัวจำแนกเสียงฟังแล้วเป็นรถบรรทุก เสียงดับเครื่องจากชุดรถ BMV'},
  {k:'lux',n:'รถหรูขนาดใหญ่ 4 ประตู ห้องโดยสารเงียบ',sz:'รถขนาดกลางค่อนใหญ่',L:5,W:2,fr:2,kg:1750,seat:5,lux:5,V:[55,95,145,230],R:25,a0:8.5,P:300,cd:.62,ab:9,tv:30,tank:66,cons:9,idl:.9,fu:'g95',p:900,id:700,rd:6500,ex:.55,
   dr:['r_mwcdlo_1','r_mwcdlc_1','mwrcdol','mwrcdcl'],rr:['r_mwcrlo_1','r_mwcrlc_1','mwrcrlo','mwrcrlc'],f:['r_lnc3i_1','r_lnc3e_1','r_lnc3s_1','r_lnc3t_1','r_lnc3o_1','r_lnc3p_1'],sd:[4,4],g:[.19,.31,.89,.79,.74,.35],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.16,750],rx:45,
   src:'เสียงเครื่องจากชุดรถเก๋งตำรวจของเกมต้นทาง ห้องโดยสารเงียบที่สุดในชุด (ใช้เฉพาะเสียงเครื่อง ไม่มีไซเรน)'},
  {k:'spt',n:'รถสปอร์ต 2 ประตู เสียงเครื่องดังกระหึ่ม',sz:'รถขนาดกลาง',L:5,W:2,fr:2,kg:1700,seat:4,lux:4,V:[70,115,170,250],R:25,a0:9,P:380,cd:.6,ab:10,tv:35,tank:60,cons:14,idl:1.4,fu:'g95',p:1500,id:750,rd:7000,ex:.55,
   dr:['r_mwcdso_1','r_mwcdsc_1','mwrcdos','mwrcdcs'],rr:['r_mwcrso_1','r_mwcrsc_1','mwrcrso','mwrcrsc'],f:['r_lnc4i_1','r_lnc4e_1','r_lnc4s_1','r_lnc4t_1','r_lnc4o_1','r_lnc4p_1'],sd:[1.547,1.582],g:[.69,.9,.8,.9,.74,.9],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.32,1100],rx:70,
   src:'เสียงเครื่องจากชุดรถ ford ของเกมต้นทาง เสียงดังที่สุดในชุดทั้งในและนอกรถ'},
  /* รอบ 249 (ผู้บงการสั่ง 19 ธ.ค. 2569 19:48 "อันไหนไม่มีก็สร้างขึ้นมา ทำเลย" และ 19:51 "ต้องทำงานได้เหมือนคันอื่น มีงานให้ทำ รับออเดอร์ได้"): รถเพิ่ม 3 คันต่อท้ายตาราง (ห้ามแทรกกลาง เซฟและข้อมูลบนเซิร์ฟเวอร์เก็บเลขลำดับคัน)
     ขนาดจริง: รถบัสเล็ก 30 ที่นั่งแบบ Toyota Coaster ยาว 6.99 กว้าง 2.08 เมตร ถังน้ำมัน 95 ลิตร / รถกระบะ 4 ประตูแบบ Toyota Hilux Revo ดีเซล 2.4 ลิตร ยาว 5.3 กว้าง 1.86 เมตร ถัง 80 ลิตร / รถอเนกประสงค์ตามเสียงที่บันทึกจากรถ Ford Edge เครื่อง V6 3.5 ลิตร 209 กิโลวัตต์
     แรงเครื่องของเกมตั้งให้แรงกว่ารถจริงแบบเดียวกับรอบ 245 (ผู้บงการสั่งให้รถเร่งเร็วขึ้น): รถบัสเล็กจากหยุดถึง 100 ใน 19 วินาที รถกระบะ 10.2 วินาที รถอเนกประสงค์ 6 วินาที
     เสียง: ไฟล์ r_mwc ของรอบ 249 (tools/tests-r209/build249) ประตูเปิดของรถบัสคัดลอกเสียงประตูรถเมล์ที่ป้ายของรอบ 220 (r_mwbdo_2 ชุดบันทึกเดียวกับประตูปิด) เสียงดับเครื่องยังหาเสียงจริงของรถชนิดนั้นไม่ได้ ใช้ชุดของรถบรรทุกหกล้อ (รถดีเซล) และรถหรู (รถเบนซิน) */
  {k:'bus',n:'รถบัสเล็ก 30 ที่นั่ง เครื่องดีเซล',sz:'รถใหญ่',L:7,W:2,fr:1,kg:4000,seat:30,lux:3,V:[25,50,75,100],R:12,a0:5,P:180,cd:3.8,ab:5.5,tv:20,tank:95,cons:15,idl:1.5,fu:'dsl',p:1000,id:700,rd:3200,ex:.55,
   dr:['r_mwbdo_2','r_mwcbdc_1','mwrcdob','mwrcdcb'],f:['r_mwcbsi_1','r_mwcbse_1','r_mwcbss_1','r_mwcbss_1','r_lnc5o_1','r_lnc5o_1'],sd:[5.85,5.85],g:[.36,.85,.57,.62,.28,.28],hn:'r_lnchn_1',hp:'mwrchb',cab:[.4,1300],rx:90,
   src:'เสียงเครื่องบันทึกจากรถบัสจริง ในรถฟังผ่านห้องโดยสาร ประตูพับแบบรถบัส มีเบรกลมตอนจอด เสียงดับเครื่องใช้ชุดเดียวกับรถบรรทุกหกล้อ'},
  {k:'pkp',n:'รถกระบะ 4 ประตู เครื่องดีเซล 2.4 ลิตร',sz:'รถขนาดกลาง',L:5,W:2,fr:1,kg:1950,seat:5,lux:2,V:[40,70,110,170],R:18,a0:6,P:110,cd:1.3,ab:7,tv:28,tank:80,cons:8.5,idl:.9,fu:'dsl',p:280,id:800,rd:4200,ex:.55,
   dr:['r_mwcdpo_1','r_mwcdpc_1','mwrcdop','mwrcdcp'],rr:['r_mwcrpo_1','r_mwcrpc_1','mwrcrpo','mwrcrpc'],f:['r_mwcpki_1','r_mwcpke_1','r_mwcpks_1','r_mwcpks_1','r_lnc5o_1','r_lnc5o_1'],sd:[2.4,2.4],g:[.63,.54,.52,.5,.28,.28],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.32,1100],rx:70,
   src:'เสียงเครื่องดีเซลบันทึกจากรถบรรทุกจริง ในรถฟังผ่านห้องโดยสาร เสียงปิดประตูบันทึกจากรถกระบะ Ford ปี 1962 เสียงดับเครื่องใช้ชุดเดียวกับรถบรรทุกหกล้อ'},
  {k:'suv',n:'รถอเนกประสงค์ 7 ที่นั่ง เครื่องเบนซิน 3.5 ลิตร',sz:'รถขนาดกลางค่อนใหญ่',L:5,W:2,fr:1,kg:1950,seat:7,lux:4,V:[50,85,130,200],R:22,a0:7.5,P:209,cd:.95,ab:8,tv:30,tank:72,cons:11,idl:1.1,fu:'g95',p:640,id:700,rd:6500,ex:.55,
   dr:['r_mwcduo_1','r_mwcduc_1','mwrcdou','mwrcdcu'],rr:['r_mwcruo_1','r_mwcruc_1','mwrcruo','mwrcruc'],f:['r_mwcsue_1','r_mwcsue_1','r_mwcsus_1','r_mwcsus_1','r_lnc3o_1','r_lnc3p_1'],sd:[1.1,1.1],g:[.25,.31,.41,.41,.74,.35],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.25,950],rx:45,
   src:'เสียงเครื่องบันทึกจากรถเอสยูวี Ford Edge เครื่อง V6 ในรถและนอกรถใช้เสียงเดียวกัน เสียงดับเครื่องใช้ชุดเดียวกับรถหรู'},
  /* รอบ 402 (ผู้บงการสั่ง 2 ม.ค. 2570 13:51 "เสียงรถบรรทุก 18 ล้อท่อข้างหลังต้องเสียงดังๆ หลายๆ รุ่น" 14:29 "เลือกมาแล้วก็ทำให้มันสมจริง" 14:30 "ทำงานได้ทุกๆ คัน ยิ่งรถบรรทุกยิ่งใส่ของได้เยอะ ได้รับเงินเยอะ"): รถใหม่ 8 รุ่นต่อท้ายตาราง (ห้ามแทรกกลาง)
     ml เสียงเครื่องเป็นชั้นตามรอบจริง [ไฟล์ รอบต่อนาทีของไฟล์] เรียงรอบต่ำไปสูง ตัวเล่น mkSrc เลือกชั้นที่ใกล้รอบเครื่องที่สุด ระดับเสียงตรงรอบเสมอ ดังทีละชั้น ไขว้เฉพาะช่วงแคบระหว่างสองชั้น ic ความถี่ตัดแหลมของห้องโดยสาร (ในรถกับนอกรถใช้ไฟล์เดียวกัน)
     เสียงทุกไฟล์ตัดด้วย tools/tests-r209/build402 ราคาเช่า แรงเครื่อง และขนาดเกมตั้งเองตามรถจริงชนิดเดียวกัน รถพ่วงยาว 12 เมตร (ของจริงยาวกว่านี้ ช่องรับรถของร้านรับได้ 12) เร็วสุดห้ามเกิน 261 เพราะเซิร์ฟเวอร์จับความเร็วเกินที่ 100 เมตรต่อวินาที (server/src/walk.js ชุด t_walk332 ก8) */
  {k:'rig',n:'รถพ่วง 18 ล้อ เครื่องดีเซลหกสูบ ท่อคู่ตั้ง',sz:'รถใหญ่ที่สุด',L:12,W:3,fr:2,kg:15000,seat:3,lux:2,V:[20,40,62,95],R:12,a0:3.4,P:420,cd:6.5,ab:5.2,tv:18,tank:300,cons:32,idl:3,fu:'dsl',p:2000,id:620,rd:2100,ex:.55,ic:1500,ml:[['r_mwcqaa_1',613],['r_mwcqab_1',1260],['r_mwcqac_1',1802]],
   dr:['r_mwcdto_1','r_mwcdtc_1','mwrcdot','mwrcdct'],rr:['r_mwcrto_1','r_mwcrtc_1','mwrcrto','mwrcrtc'],f:['r_mwcqaa_1','r_mwcqaa_1','r_mwcqas_1','r_mwcqas_1','r_lnc5o_1','r_lnc5o_1'],sd:[4.2,4.2],g:[.5,.95,.8,.95,.28,.28],hn:'r_mwcqah_1',hp:'mwrchr',cab:[.42,1300],rx:120,
   src:'เสียงเครื่องบันทึกจากหัวลากต่อหางพ่วงและรถบรรทุกใหญ่จริง แตรลมบันทึกจากรถบรรทุกจริง เสียงสตาร์ทจากรถดีเซล Ford F350'},
  {k:'dmp',n:'รถสิบล้อดัมพ์ เครื่องดีเซล ท่อคำราม',sz:'รถใหญ่มาก',L:10,W:3,fr:1,kg:10000,seat:3,lux:1,V:[22,42,65,95],R:12,a0:4,P:320,cd:5,ab:5.4,tv:20,tank:200,cons:26,idl:2.4,fu:'dsl',p:1200,id:690,rd:2400,ex:.55,ic:1500,ml:[['r_mwcqba_1',690],['r_mwcqbb_1',1091],['r_mwcqbc_1',2091]],
   dr:['r_mwcdto_1','r_mwcdtc_1','mwrcdot','mwrcdct'],rr:['r_mwcrto_1','r_mwcrtc_1','mwrcrto','mwrcrtc'],f:['r_mwcqba_1','r_mwcqba_1','r_mwcbss_1','r_mwcbss_1','r_lnc5o_1','r_lnc5o_1'],sd:[5.85,5.85],g:[.48,.9,.57,.66,.28,.28],hn:'r_lnchn_1',hp:'mwrchb',cab:[.45,1400],rx:105,
   src:'เสียงเครื่องบันทึกจากรถดัมพ์และรถบรรทุกรัสเซียจริง'},
  {k:'v8p',n:'รถกระบะ V8 ท่อคู่ เสียงดัง',sz:'รถขนาดกลางค่อนใหญ่',L:5,W:2,fr:1,kg:2000,seat:5,lux:3,V:[50,85,130,190],R:20,a0:8,P:260,cd:1.2,ab:8,tv:28,tank:98,cons:17,idl:1.8,fu:'g95',p:560,id:800,rd:4900,ex:.55,ic:1300,ml:[['r_mwcqca_1',794],['r_mwcqcb_1',1769],['r_mwcqcc_1',5605]],
   dr:['r_mwcdpo_1','r_mwcdpc_1','mwrcdop','mwrcdcp'],rr:['r_mwcrpo_1','r_mwcrpc_1','mwrcrpo','mwrcrpc'],f:['r_mwcqca_1','r_mwcqca_1','r_mwcqcs_1','r_mwcqcs_1','r_lnc4o_1','r_lnc4p_1'],sd:[2.6,2.6],g:[.48,.9,.8,.9,.5,.5],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.34,1100],rx:85,
   src:'เสียงเครื่องบันทึกจากรถกระบะ Dodge V8 ท่อคู่ รอบสูงจากรถ V8 จริง'},
  {k:'mus',n:'รถซิ่ง V8 2 ประตู ท่อดัง',sz:'รถขนาดกลาง',L:5,W:2,fr:2,kg:1750,seat:4,lux:4,V:[75,120,172,252],R:25,a0:9,P:400,cd:.7,ab:10,tv:33,tank:61,cons:16,idl:1.8,fu:'g95',p:1350,id:950,rd:6300,ex:.55,ic:1500,ml:[['r_mwcqda_1',992],['r_mwcqdb_1',2766],['r_mwcqdc_1',4863]],
   dr:['r_mwcdso_1','r_mwcdsc_1','mwrcdos','mwrcdcs'],rr:['r_mwcrso_1','r_mwcrsc_1','mwrcrso','mwrcrsc'],f:['r_mwcqda_1','r_mwcqda_1','r_mwcqds_1','r_mwcqds_1','r_lnc4o_1','r_lnc4p_1'],sd:[2,2],g:[.48,.92,.9,.95,.5,.6],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.3,1050],rx:95,
   src:'เสียงเครื่องบันทึกจากรถ Mustang GT500 และ Camaro เสียงสตาร์ทจาก Corvette'},
  {k:'sup',n:'ซูเปอร์คาร์ V8 2 ที่นั่ง เสียงแหลมรอบจัด',sz:'รถขนาดกลาง',L:5,W:2,fr:2,kg:1450,seat:2,lux:5,V:[90,140,195,260],R:25,a0:9.8,P:430,cd:.62,ab:11.5,tv:38,tank:95,cons:19,idl:2,fu:'g95',p:2600,id:1150,rd:8200,ex:.55,ic:1700,ml:[['r_mwcqea_1',1186],['r_mwcqeb_1',2110],['r_mwcqec_1',4228],['r_mwcqed_1',6658]],
   dr:['r_mwcdso_1','r_mwcdsc_1','mwrcdos','mwrcdcs'],rr:['r_mwcrso_1','r_mwcrsc_1','mwrcrso','mwrcrsc'],f:['r_mwcqea_1','r_mwcqea_1','r_mwcqes_1','r_mwcqes_1','r_lnc4o_1','r_lnc4p_1'],sd:[2.4,2.4],g:[.46,.9,.7,.85,.5,.6],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.3,1100],rx:95,
   src:'เสียงเครื่องบันทึกที่ปลายท่อรถ Ferrari 360 รอบสูงจากรถ Audi V8'},
  {k:'por',n:'รถสปอร์ตเครื่องหกสูบนอน 2 ที่นั่ง',sz:'รถขนาดกลาง',L:5,W:2,fr:2,kg:1450,seat:2,lux:4,V:[80,130,185,255],R:25,a0:10.5,P:340,cd:.6,ab:11.5,tv:38,tank:64,cons:13,idl:1.3,fu:'g95',p:1800,id:1120,rd:7400,ex:.55,ic:1600,ml:[['r_mwcqfa_1',1168],['r_mwcqfb_1',2528],['r_mwcqfc_1',6886]],
   dr:['r_mwcdso_1','r_mwcdsc_1','mwrcdos','mwrcdcs'],rr:['r_mwcrso_1','r_mwcrsc_1','mwrcrso','mwrcrsc'],f:['r_mwcqfa_1','r_mwcqfa_1','r_mwcqfs_1','r_mwcqfs_1','r_mwcqfp_1','r_mwcqfp_1'],sd:[3.2,3.2],g:[.46,.88,.8,.9,.5,.6],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.28,1000],rx:85,
   src:'เสียงเครื่องบันทึกจากรถ Porsche จริง รอบสูงจาก Porsche ปี 1972'},
  {k:'ast',n:'รถสปอร์ตหรู V12 4 ที่นั่ง เสียงนุ่มลึก',sz:'รถขนาดกลางค่อนใหญ่',L:5,W:2,fr:2,kg:1950,seat:4,lux:5,V:[85,135,190,258],R:25,a0:9.5,P:420,cd:.65,ab:11,tv:34,tank:90,cons:16,idl:1.8,fu:'g95',p:2200,id:960,rd:6200,ex:.55,ic:1000,ml:[['r_mwcqga_1',967],['r_mwcqgb_1',2533],['r_mwcqgc_1',4526]],
   dr:['r_mwcdlo_1','r_mwcdlc_1','mwrcdol','mwrcdcl'],rr:['r_mwcrlo_1','r_mwcrlc_1','mwrcrlo','mwrcrlc'],f:['r_mwcqga_1','r_mwcqga_1','r_mwcqgs_1','r_mwcqgs_1','r_lnc3o_1','r_lnc3p_1'],sd:[2.5,2.5],g:[.36,.8,.6,.8,.74,.4],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.17,760],rx:80,
   src:'เสียงเครื่องบันทึกจากรถ Aston Martin Rapide รอบสูงจาก BMW M3'},
  {k:'tun',n:'รถเก๋งแต่งท่อ เครื่อง 2.3 ลิตร',sz:'รถขนาดกลาง',L:5,W:2,fr:1,kg:1250,seat:5,lux:2,V:[60,100,145,215],R:22,a0:8,P:185,cd:.65,ab:9,tv:33,tank:55,cons:11,idl:1,fu:'g95',p:600,id:1040,rd:7200,ex:.55,ic:1600,ml:[['r_mwcqha_1',1036],['r_mwcqhb_1',2429],['r_mwcqhc_1',5347],['r_mwcqhd_1',6301]],
   dr:['r_mwcdmo_1','r_mwcdmc_1','mwrcdom','mwrcdcm'],rr:['r_mwcrmo_1','r_mwcrmc_1','mwrcrmo','mwrcrmc'],f:['r_mwcqha_1','r_mwcqha_1','r_mwcqhs_1','r_mwcqhs_1','r_lnc1o_1','r_lnc1p_1'],sd:[2.7,2.7],g:[.46,.88,.9,.95,.54,.45],hn:'r_mwthorn_1',hp:'mwthorn',cab:[.3,1050],rx:85,
   src:'เสียงเครื่องบันทึกที่ปลายท่อรถ Mercedes 190E 16 วาล์ว'}];
 const SHARED=['r_lncdo_1','r_lncdc_1','r_lncbl_1','r_lnclf_1','r_lncrf_1','r_lncwd_1','r_lncwu_1','r_mwrevb_1','r_mwtbrk_1','r_mwair_1'];/* รอบ 228: เสียงเตือนถอยหลัง ยางลากตอนเบรกแรง ลมเบรกรถบรรทุก (โหลดพร้อมรถ คนรอบตัวได้ยินด้วย) */
 /* ที่มาของราคาเช่า (อ้างอิงเต็มอยู่ที่ docs/reports/round223.md round224.md round249.md) รอบ 266 ย่อเป็นบรรทัดสั้น */
 const PSRC=['ราคาตั้งจากราคาเช่าจริงในกรุงเทพฯ ปี 2569 แล้วลดตามสัดส่วน','รถสปอร์ตและรถบัสเล็กหาราคาจริงไม่พบ เกมตั้งเอง','น้ำมันตามราคาหน้าปั๊ม 3 ถึง 11 ธันวาคม 2569'];
 const RULE=['1 วันคือ 24 ชั่วโมงจริง นับจากจ่ายเงิน','เช่าได้ทีละคัน ต่อได้ครั้งละ 1 วัน รวมไม่เกิน '+MAXD+' วัน','ต่อสัญญาในโทรศัพท์ กด C','น้ำมันเต็มถัง ตอนคืนไม่ต้องเติม','คืนรถในลานของร้าน ไม่คืนเงินที่เหลือ','หมดเวลาเช่า ร้านรับรถคืนเอง เตือนก่อน 1 ชั่วโมง 10 นาที และ 1 นาที','ไม่มีค่ามัดจำ รถเบรกเอง ไม่ชนใคร'];
 const HOW=['ยืนข้างรถ กด Enter ขึ้นรถ','กด 3 สตาร์ทหรือดับเครื่อง','กด 1 เกียร์ขึ้น กด 2 เกียร์ลง','ลูกศรขึ้นเหยียบคันเร่ง ลูกศรลงเบรก','ลูกศรซ้ายขวาเลี้ยว ตอนวิ่งเร็วคือเปลี่ยนเลน','Shift ลูกศรซ้ายขวา เปลี่ยนเลน','กด 4 แตร กด 5 กระจก กด 6 หน้าปัด','กด 8 ผู้โดยสารและล็อกประตู','กด 9 เพลงในรถ','Enter ในรถ ดับเครื่องแล้วลง Esc ลงโดยเครื่องยังติด','กด M เลือกที่หมายแล้วกด Shift N รถขับไปเอง'];
 /* รอบ 312 ป้ายทะเบียนจากร้านหยก: ของเราอ่านจาก HOOK.jg ของคนอื่นมากับช่อง tt ของแถวรถ ตรวจตัวอักษรซ้ำก่อนพูดเสมอ */
 const plateN=p=>p?' ทะเบียน '+p:'',plateIn=t=>{try{return t&&HOOK.jg&&HOOK.jg.plateOk(t)?t:''}catch(e){return ''}},plateMe=()=>{try{return HOOK.jg?HOOK.jg.plate():''}catch(e){return ''}};
 const SN=T=>String(T&&T.n||'รถ').split(' ')[0];/* รอบ 266: ชื่อสั้นของรถ เช่น รถเก๋งเล็ก รถกระบะ ชื่อเต็มอยู่ใน รายละเอียดรถ */
 /* ---------- สถานะ ---------- */
 const C={has:0,t:0,on:0,eng:0,g:0,h:0,x:0,y:0,tr:[],v:0,acc:0,th:0,br:0,aeb:0,rpm:0,f:0,k:0,e:0,win:0,wp:0,wT:0,wF:0,stU:0,busyU:0,auto:0,path:null,pi:0,goal:null,w0:0,
  rvU:0,iv:0,T:0,sT:0,svT:0,ptw:null,warn:0,lowT:0,limT:0,wrongT:0,aebT:0,expN:0,ex:0,err:0,rent:0,ret:0,fuelN:0,steps:0,aebN:0,turnN:0,laneN:0,hornN:0,doorN:0,winN:0,keyN:0,said:'',ld:0,cabS:'',rxn:0,
  lk:0,lkT:0,lkN:0,ej:0,ejN:0,fw:0,sk:'',skT:0,skN:0,cap:0,capN:0,crpT:0,vpT:0,pkNo:0,seatBk:0,rsN:0,aebH:0,blkS:0,sit0:0,neS:0,nsS:0,rpN:0,padN:0,pdk:0};/* รอบ 224 ตรวจแก้: neS nsS เวลาที่บอกเครื่องยังไม่ติดหรือกำลังติด rpN ปุ่มกดค้างที่ไม่ทำซ้ำ padN ปุ่มบนแผงสัมผัสที่ส่งเข้ารถ pdk ผูกแผงแล้ว *//* รอบ 224: sit0 นั่งที่คนขับแล้วยังไม่ได้ขยับรถ (ส่งสถานะนั่งในรถทันที ผู้โดยสารขึ้นได้เลย ไม่ต้องรอ 10 วินาที) aebH เวลาที่เบรกฉุกเฉินปล่อยคันเร่ง blkS เวลาที่บอกว่าข้างหน้าติด lk ล็อกประตู ej ครั้งที่เชิญผู้โดยสารลง fw เตือนน้ำมันแล้ว sk พื้นที่บอกล่าสุด cap ความเร็วจำกัดตามพื้น seatBk กลับที่นั่งคนขับหลังโหลดเซฟ */
 const SEATR=150;/* รอบ 224 ตรวจแก้: ระยะที่ยังพากลับที่นั่งคนขับหลังหลุดหรือรีสตาร์ต เซฟตำแหน่งรถทุก 2 วินาทีตอนขับ ตำแหน่งตัวผู้เล่นในเซฟจึงห่างตำแหน่งรถได้ถึง 2 วินาทีของความเร็ว รถเร็วสุด 250 กม./ชม. = 139 ก้าว (เดิม 2 ก้าว หลุดตอนรถวิ่งแล้วไม่ได้กลับที่นั่ง ยืนกลางถนนเงียบๆ) */
 const TY=()=>CT[C.t]||CT[0];
 const bad=(w,e)=>{C.err++;MW.er('car',w,e)};
 const tell=(t,f)=>{try{MW.tell(t,f)}catch(e){}};
 const mp=a=>{try{if(typeof HOOK!=='undefined'&&HOOK.mpAct)HOOK.mpAct(a)}catch(e){}};
 const U9=()=>{try{return window.__AUDIO||null}catch(e){return null}};
 const H2=()=>{try{return typeof HOOK!=='undefined'&&HOOK.eng2?HOOK.eng2:null}catch(e){return null}};
 const want=f=>{try{const U=U9();if(f&&U&&U.knWant)U.knWant(f,1)}catch(e){}};
 const RR0=['r_mwcrto_1','r_mwcrtc_1','mwrcrto','mwrcrtc'],dg=f=>{const A=AUS();return A&&A.drG?A.drG(f):1};/* dg ความดังของเสียงประตู (ตาราง DR9 ของ audioSystem.js) */
 const DR0=['r_lncdo_1','r_lncdc_1','mwrcdo','mwrcdc'];/* รอบ 248: เสียงประตูตามรุ่นรถ [เปิด ปิด รหัสคนรอบตัวได้ยินตอนเปิด ตอนปิด] w ว่าง=ประตูคนขับ p=ประตูผู้โดยสาร (รถตู้ใช้ประตูสไลด์) r=ฝาท้ายหรือประตูท้าย (รอบ 370 มีเสียงของตัวเองทุกรุ่น เว้นรถบัสเล็กที่ใช้เสียง RR0) รุ่นที่ไม่มีข้อมูลใช้เสียงเดิม DR0 */const drOf=(t,w)=>{const T=CT[t],A=T?(w==='r'?T.rr:w==='p'?(T.ps||T.dr):T.dr):null;return Array.isArray(A)&&A.length===4&&A.every(x=>typeof x==='string'&&x)?A:(w==='r'?(T?RR0:null):DR0)};/* รอบ 368: รถทุกรุ่นมีเสียงเปิดปิดฝาท้าย รุ่นที่ไม่มีเสียงของตัวเองใช้เสียงประตูท้ายรถจริงชุดเดียวกับรถบรรทุก */const wantAll=t=>{const T=CT[t]||TY();T.f.concat([T.hn],SHARED,(T.dr||[]).slice(0,2),(T.ps||[]).slice(0,2),(T.rr||RR0).slice(0,2),XF[T.k]?[XF[T.k][0]]:[]).forEach(want)};
 const sNow=()=>{try{const v=TMs().sNow();return Number.isFinite(v)?v:Date.now()}catch(e){return Date.now()}};
 const nf=n=>{try{const E=EC();return E&&E.fmtN?E.fmtN(n):String(n)}catch(e){return String(n)}};
 const kmh=v=>Math.round(v*KMH);
 const GN=g=>g<0?'เกียร์ถอยหลัง':g===0?'เกียร์ว่าง':'เกียร์ '+g;
 const stars=n=>'ความหรู '+n+' ดาว';
 const indoor=()=>{try{if(!MW.inMw){const z=typeof zoneAt==='function'?zoneAt(S.x,S.y):null;return !!(z&&z.inn)}/* รอบ 230 */const w=Wd();return !!(w&&w.indoorNow&&w.indoorNow())}catch(e){return false}};
 /* ---------- เล่นเสียง: ในรถเล่นตรงหู (ช่องเสียง skill ไม่ผ่านตัวกรองห้องโดยสาร) นอกรถเล่นที่ตำแหน่งรถ ---------- */
 const pl=(f,g)=>{try{const A=AUS();if(f&&A&&A.play)A.play(f,{g:Math.max(0,Math.min(2,g)),cap:g>1?2:1,bus:'sfx'})}catch(e){}};
 /* รอบ 322: ไฟเลี้ยวเสียงใหม่ที่ผู้บงการเลือก ยาว 2.3 วินาที (ดันก้านแล้วติ๊กต่อเนื่อง) เลี้ยวติดกันตัดเสียงเก่าแล้วเริ่มใหม่ทันที ไม่ดังซ้อน (เช็คลิสต์ข้อ 13) */
 let blkH=null;const blk=g=>{try{const h=HOOK.envK('r_lncbl_1',{g,bus:'sfx',att:.004,rel:.06});if(!h)return pl('r_lncbl_1',g);const o=blkH;blkH=h;if(o&&o.s&&o.g){const T=o.g.context.currentTime;if(o.end>T){o.g.gain.cancelScheduledValues(T);o.g.gain.setTargetAtTime(0,T,.012);o.s.stop(T+.08)}}}catch(e){}};
 const plAt=(f,g,R)=>{try{if(!f||typeof HOOK==='undefined'||!HOOK.sndAt)return false;return HOOK.sndAt(f,C.x,C.y,R||30,g)}catch(e){return false}};
 const plXY=(f,x,y,g,R)=>{try{return !!(f&&typeof HOOK!=='undefined'&&HOOK.sndAt)&&HOOK.sndAt(f,x,y,R||30,g)}catch(e){return false}};/* รอบ 324 (B324-05): เสียงประตูของรถคนอื่นดังที่รถคันนั้น */
 const snd=(f,g,R)=>{if(C.on)pl(f,g);else plAt(f,g,R)};
 /* ---------- พื้นที่และตัวรถ ---------- */
 const Wl=(x,y)=>{try{const W0=Wd(),p=W0?W0.loc(x,y):null;if(p)return p;const D9=MW.sys.dist;return D9&&D9.cv&&D9.cv(x,y)?[x,y]:null}catch(e){return null}};/* รอบ 246: ช่องที่รถยนต์ขับได้ในโลกปัจจุบัน คือย่านรื่นรมย์และย่านใหม่ที่ตัวสร้างเมืองบอกว่าขับได้ (ใช้เป็นจริงหรือเท็จเท่านั้น) */
 /* รอบ 246 (ผู้บงการสั่ง 19 ธ.ค. 2569 รถขับในย่านใหม่): แผนที่ของช่องนั้น ย่านรื่นรมย์ใช้ระบบแผนที่ ย่านใหม่ใช้แผนที่ของตัวสร้างเมืองซึ่งมี loc tileL carL roadL N X0 Y0 RD T TN WK CARK ZID ชื่อเดียวกัน */
 const Gv=(x,y)=>{try{const W0=Wd();if(W0&&W0.loc(x,y))return W0;const D9=MW.sys.dist;return D9&&D9.cv?D9.cv(x,y):null}catch(e){return null}};
 /* ร้านเช่ารถของเขตที่ช่องนั้นอยู่: R ผังร้านต้นฉบับของย่านรื่นรมย์ ox oy จุดเริ่มของผังในพิกัดโลก n ชื่อร้าน zid เขต */
 let M1B=null;const rcB=(x,y)=>{try{const W0=Wd();const D9=MW.sys.dist,q=D9&&D9.rcAt?D9.rcAt(x,y):null;if(q||!W0||!W0.loc(x,y))return q;/* รอบ 354: ร้านที่ใกล้ที่สุดในเขต รวมร้านที่วางเพิ่มในย่านรื่นรมย์ */if(!M1B||M1B.R!==W0.RC)M1B={R:W0.RC,ox:W0.X0,oy:W0.Y0,n:W0.RC.n,zid:W0.ZID};return M1B}catch(e){return null}};
 /* รอบ 230: ขับได้ทุกโลก (ผู้บงการสั่ง 13 ธ.ค. 2569 15:13 "ปุ่มเรียกรถมาไว้ข้างกาย ไม่ว่าจะอยู่โลกไหน ขับได้หมด")
    นอกโลกปัจจุบัน (โลกผู้ฝึกตน ดาวเหรินเจียน) ใช้แผนที่ของเกมหลัก รถเข้าได้ทุกช่องที่มีเขต ยกเว้น ห้อง (เขต inn) ตัวอาคาร (SOLID) เขตโลกปัจจุบัน และเขตที่ขั้นพลังยังไม่ถึง
    ทะลุได้ทุกอย่างนอกจากนี้ (ต้นไม้ รั้ว น้ำ อสูร คน) แบบเดียวกับรอบ 229 ข้ามเขตที่ติดกันได้ (ไม่ต้องกด Enter ที่ทางเข้า) รถข้ามระหว่างโลกปัจจุบันกับโลกอื่นด้วยการขับไม่ได้ ใช้ปุ่ม Backspace เรียกรถ */
 const OWQ=(x,y)=>{try{if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||typeof zoneAt!=='function')return null;const z=zoneAt(x,y);return z&&!z.mw&&!z.inn?z:null}catch(e){return null}};
 const owSol=(x,y)=>{try{return typeof solidAt==='function'?solidAt(x,y)||null:null}catch(e){return null}};
 const owWhy=(x,y)=>{const z=OWQ(x,y);if(!z){let z2=null;try{z2=zoneAt(x,y)}catch(e){}return !z2?'สุดขอบแผนที่':z2.inn?'ผนัง'+z2.n:'ทางเข้าโลกปัจจุบัน'}const b=owSol(x,y);if(b)return b.bt?b.n:'ผนัง'+(b.n||'อาคาร');
   if(z.min>S.step&&!(typeof godOn==='function'&&godOn()))return 'ทางเข้า'+z.n+' ขั้นพลังยังไม่ถึง';return ''};
 const owCar=()=>!!C.has&&!Wl(C.x,C.y)&&!!OWQ(C.x,C.y);/* รถของเจ้าอยู่นอกโลกปัจจุบัน */
 const owHere=()=>!MW.inMw&&!!OWQ(S.x,S.y);/* เจ้ายืนกลางแจ้งนอกโลกปัจจุบัน */
 const inDrv=()=>MW.inMw||owHere();
 const inAny=()=>{if(MW.inMw)return true;try{return !!zoneAt(S.x,S.y)}catch(e){return false}};/* อยู่ในเกม (ทุกโลก) ตัวรับเสียงรถคนอื่นทำงาน */
 const wid=(x,y)=>Wl(x,y)?'mw':OWQ(x,y)?'ow':'';
 /* รอบ 324 (ผู้บงการแจ้ง 25 ธ.ค. 2569 18:36 รถในโลกผู้ฝึกตนไม่ครบ): ระบบประกอบของรถทุกอย่างถาม inDrv() หรือ inAny() ห้ามถาม MW.inMw ว่าใช้ได้ไหม (กฎ docs/rules/car-all-worlds-r324.md) anyZ = ช่องกลางแจ้งของโลกใดก็ได้ whTxt = ชื่อที่ที่ยืนอยู่ cKey = ปุ่มที่ต่อสัญญาและเรียกน้ำมัน (โลกปัจจุบันอยู่ในโทรศัพท์ โลกอื่นไม่มีโทรศัพท์ อยู่ในเมนูประตูรถ) */
 const anyZ=(x,y)=>!!(MW.zone(x,y)||OWQ(x,y));
 const whTxt=()=>{try{if(!MW.inMw){const z=OWQ(S.x,S.y);return z?String(z.n||''):''}const W0=Wd();return W0&&W0.where?W0.where(S.x,S.y):''}catch(e){return ''}};
 const cKey=()=>MW.inMw?'กด C ':'กด 8 ';
 /* เขตที่ขั้นพลังของเจ้ายังไม่ถึง (คนขับถูกกันด้วย owWhy อยู่แล้ว ใช้กับผู้โดยสาร) */
 const owLow=(x,y)=>{try{const z=Wl(x,y)?null:OWQ(x,y);return z&&z.min>S.step&&!(typeof godOn==='function'&&godOn())?z:null}catch(e){return null}};
 const owDir=(dx,dy)=>{try{const i=((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;return typeof DN!=='undefined'&&DN[i]?'ทาง'+DN[i]:''}catch(e){return ''}};
 const ptAt=(x,y)=>{try{return Array.isArray(W)&&W.some(o=>o&&o!==C.ptw&&!o.fo&&(o.npc||o.go)&&o.x===x&&o.y===y)}catch(e){return false}};/* จุดอื่นที่กด Enter ได้ในช่องนั้น (ร้าน ประตู คน สิ่งของ) */
 /* รอบ 333 (B333-01 ผู้บงการแจ้ง 26 ธ.ค. 2569 02:44 รถจอดขวางประตูมิติที่หมู่บ้านลำธารใส ย้ายไม่ได้): ทางเข้าออกของทุกโลก ประตูมิติและวงเวทย์เว้นรอบ 4 ก้าว (เท่ากฎที่จอดรอบ 224) all = นับประตูอาคารและทางไปแผนที่อื่นของโลกผู้ฝึกตนด้วย เว้น 2 ก้าว
    กันสองชั้น: ทุกเครื่องไม่นับตัวรถที่อยู่ในรอบประตูมิติเป็นสิ่งกีดขวาง (เดินผ่านได้ทันที ไม่ต้องรอเครื่องของเจ้าของรถ แม้เจ้าของนั่งอยู่ในรถ) และเครื่องของเจ้าของย้ายรถที่จอดขวางออกเมื่อเกิน 3 นาทีทุกโลก */
 const GTK={mwgv:4,mwgc:4,rjgv:4,rjgc:4,circle:4},GTL={t:0,n:-1,L:[],A:[]};
 const gtL=all=>{const n=Date.now(),wn=Array.isArray(W)?W.length:0;if(!GTL.t||n<GTL.t||n-GTL.t>5000||wn!==GTL.n){GTL.t=n;GTL.n=wn;GTL.A=(wn?W:[]).filter(w=>w&&!w.fo&&!w.fk&&!w.crv&&(GTK[w.npc]||(w.go&&!w.mw))&&Number.isFinite(w.x)&&Number.isFinite(w.y));GTL.L=GTL.A.filter(w=>GTK[w.npc])}return all?GTL.A:GTL.L};
 const gtAt=(x,y,all)=>{try{for(const w of gtL(all)){const r=GTK[w.npc]||2;if(Math.abs(w.x-x)<=r&&Math.abs(w.y-y)<=r)return String(w.n||'ทางเข้า').replace(/ \(.*$/,'')}return ''}catch(e){return ''}};
 const owBusy=()=>{try{if(S.fl)return 'ลงจากกระบี่มายืนบนพื้นก่อน';if(S.alt>0)return 'ปีนลงจากเขามายืนบนพื้นก่อน';if(S.shp)return 'อยู่บนเรือ ลงจากเรือก่อน';if(typeof TB!=='undefined'&&TB.on)return 'ทัณฑ์สายฟ้ากำลังจะฟาด ขยับไม่ได้';
   if(S.med)return 'นั่งสมาธิอยู่ กด Z ลุกก่อน';if(window.__PET&&window.__PET.ride)return 'ขี่สัตว์อสูรอยู่ ลงจากสัตว์อสูรก่อน กด Shift E';if(!(S.hp>0))return 'คุณยังไม่ฟื้น';return ''}catch(e){return ''}};
 const carOk=(x,y)=>{try{const W0=Gv(x,y),p=W0&&W0.loc(x,y);return !!p&&!!W0.carL(p[0],p[1])&&!(MKB.size&&mkSol(x,y))}catch(e){return false}};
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
   (L||[]).forEach(q=>{try{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;if(Number.isFinite(q.t)&&q.t<n0-15000)return;const qu=String(q.id).split('~')[0];if(me&&qu===me)return;if(PAX.L.some(r=>r.u===qu))return;{const vp=VEHP.get(qu);if(vp&&now-vp<4000)return}/* รอบ 224: ผู้โดยสารของรถเจ้าและคนที่นั่งรถคันอื่นอยู่ (รหัส crp) ไม่ใช่คนยืนขวางทาง */if(!anyZ(q.x,q.y))return;m.set(key9(Math.round(q.x),Math.round(q.y)),q.n||q.name||'ผู้เล่นอีกคน')}catch(e){}})}catch(e){}PLY.m=m;return m};
 /* ช่องนี้ขับเข้าไปได้ไหม คืนข้อความบอกว่าติดอะไร ('' = ว่าง) dyn = ตรวจรถและคนด้วย */
 let LU=null,FU=null;/* รอบ 227: รถในจราจรคันที่ cellWhy เจอล่าสุด (LU) และคันที่ขวางตำแหน่งใหม่ของตัวรถ (FU) ใช้ขอให้รถคันนั้นหลบ */
 /* รอบ 229 (ผู้บงการสั่ง 13 ธ.ค. 2569 15:18 รถทะลุได้ทุกอย่าง ยกเว้นห้องและอาคาร): ช่องที่รถของเจ้าเข้าไม่ได้มีแค่นอกเขตย่าน และผนังอาคาร ประตูร้าน พื้นในอาคารหรือห้อง ของในร้านและในห้อง ที่เหลือขับทะลุได้หมด (กำแพง รั้ว ประตูรั้ว พุ่มไม้ ต้นไม้ แผงกั้น เกาะกลาง สนาม สระ รถในจราจร รถคนอื่น คน สิ่งของ ผู้เล่น) ทางเท้าและพื้นนอกถนนยังจำกัดความเร็ว */
 const BLDN=['ผนังอาคาร','ประตูกระจก','พื้นในร้าน','ประตูกระจกอัตโนมัติ','ชั้นวางสินค้า','ตู้แช่','เคาน์เตอร์','พื้นกระเบื้องในคอนโด','พื้นไม้ในห้อง','ของตั้งในคอนโด'];let BLDK=null;
 const bldK=()=>{if(!BLDK||!BLDK.size){const W0=Wd();BLDK=new Set();if(W0&&Array.isArray(W0.TN))W0.TN.forEach((n,i)=>{if(BLDN.indexOf(n)>=0)BLDK.add(i)})}return BLDK};
 const gOk=(x,y)=>{const W0=Gv(x,y),p=W0&&W0.loc(x,y);return !!p&&(W0.carL(p[0],p[1])||!bldK().has(W0.tileL(p[0],p[1])))};
 /* รอบ 229: ช่องที่มีของอยู่ตอนนี้ (รถในจราจร รถคนอื่น คนและสิ่งของประจำจุด ผู้เล่น) รถทะลุได้ แต่ใช้ตอนวางรถ (หาช่องรับรถว่างในลาน ย้ายรถ) ไม่ให้วางทับกัน */
 const occWhy=(x,y)=>{try{const TF=TFS();const u=TF&&TF.occ?TF.occ(x,y,1):null;if(u)return u.P&&u.P.th?u.P.th:'รถคันอื่น'}catch(e){}{const rc=RN.cell.get(key9(x,y));if(rc)return CT[rc.t].n+' ของ '+rc.n}{const pn=ptMap().get(key9(x,y));if(pn)return pn}const n=plyMap(Date.now()).get(key9(x,y));if(n)return 'ผู้เล่นอีกคน';return ''};
 const cellWhy=(x,y,dyn)=>{LU=null;if(owCar())return Wl(x,y)?'ทางเข้าโลกปัจจุบัน':owWhy(x,y);/* รอบ 230 */const W0=Gv(x,y),Wc=C.has?Gv(C.x,C.y):null;if(W0&&Wc&&W0!==Wc&&!MW.sys.dist.opAt(x,y,C.x,C.y))return 'สุดเขตย่าน';/* รอบ 246: นอกถนนข้ามย่านไม่ได้ รอบ 362: ข้ามได้ที่ปลายถนนที่ต่อกัน (stepOne ถาม dist.lkAt ก่อน) */if(gOk(x,y))return '';const p=W0&&W0.loc(x,y);if(!p)return 'สุดเขตย่าน';const k=W0.tileL(p[0],p[1]);return 'ขอบ'+(W0.TN&&W0.TN[k]?W0.TN[k]:'อาคาร')};
 /* ตรวจตัวรถตำแหน่งใหม่ เฉพาะช่องที่ยังไม่ใช่ตัวรถตอนนี้ (รถที่อยู่ในที่แปลกจากเซฟเก่าขยับออกได้) */
 const fitWhy=(nb)=>{FU=null;const cur=new Set(body().map(c=>key9(c[0],c[1])));for(const c of nb){if(cur.has(key9(c[0],c[1])))continue;const w=cellWhy(c[0],c[1],1);if(w){FU=LU;return w}}return ''};
 /* รถในจราจรกำลังทับช่องนี้อยู่ไหม (รอบ 355 B355-04): ลงจากรถต้องเลี่ยงช่องแบบนี้ก่อน เดิมไม่ถามจราจร คนลงกลางถนนจึงไปยืนในตัวรถที่วิ่งผ่าน */
 const inTr=c=>{try{const F=TFS();return !!(F&&F.occ&&(F.occ(c[0],c[1],1)||F.occ(c[0],c[1])))}catch(e){return false}};
 const doorOf=(X,Y,h,T,cells)=>{const L=[[X+RX9(h),Y+RY9(h)],[X-RX9(h)*T.W,Y-RY9(h)*T.W],[X+DXF[h]*(T.fr+1),Y+DYF[h]*(T.fr+1)]],bs=new Set(cells.map(c=>key9(c[0],c[1])));
  const ok=c=>{if(bs.has(key9(c[0],c[1])))return false;try{if(Wl(X,Y)){const W0=Gv(c[0],c[1]),p=W0&&W0.loc(c[0],c[1]);return !!(p&&W0.WK[W0.tileL(p[0],p[1])])}return !!OWQ(X,Y)&&!owWhy(c[0],c[1])}catch(e){return false}};
  if(C.has&&X===C.x&&Y===C.y&&h===C.h)for(const c of L)if(ok(c)&&!ptAt(c[0],c[1])&&!inTr(c))return c;for(const c of L)if(ok(c)&&!inTr(c))return c;for(const c of L)if(ok(c))return c;return null};/* รอบ 230: ช่องลงจากรถเลือกช่องที่ไม่มีร้าน ประตู หรือสิ่งของอื่นก่อน ลงแล้วกด Enter ขึ้นรถได้เลย *//* รอบ 223 ส่วนที่ 2: ใช้ร่วมกับรถของผู้เล่นคนอื่น */
 const doorCell=()=>doorOf(C.x,C.y,C.h,TY(),body());
 const dist=()=>{if(!C.has)return 1e9;let d=1e9;body().forEach(c=>{d=Math.min(d,Math.max(Math.abs(S.x-c[0]),Math.abs(S.y-c[1])))});return d};
 const dirTxt=(x,y)=>{try{const W0=Wd(),d=Math.max(Math.abs(x-S.x),Math.abs(y-S.y));return d<1?'ตรงนี้':((!Wl(x,y)||!MW.inMw?owDir(x-S.x,y-S.y):W0&&W0.dirTo?W0.dirTo(x-S.x,y-S.y):'')+' '+d+' ก้าว')}catch(e){return ''}};
 /* ---------- รอบ 224: พื้นที่รถอยู่และความเร็วตามพื้น (ผู้บงการสั่ง 13 ธ.ค. 2569 รถไปได้ทุกที่แบบเกมต้นแบบ) ----------
    ถนนและทางม้าลายใช้ความเร็วตามเกียร์และกฎหมายเดิม ลานคอนกรีต 20 ทางเท้าและทางเดินในสวน 15 (ทางของคนเดิน) สนามหญ้าและลานกรวด 30 (พื้นขรุขระ ล้อยึดน้อย) กิโลเมตรต่อชั่วโมง
    ล้อข้างใดข้างหนึ่งอยู่บนพื้นช้า ทั้งคันใช้ความเร็วของพื้นนั้น (ช่องตัวรถทุกช่องและแถวข้างหน้า 1 แถว) */
 const SURF={road:['ถนน'],yard:['ลานคอนกรีต'],side:['ทางเท้า'],path:['ทางเดินในสวน'],grass:['สนามหญ้า'],gravel:['ลานกรวด']};/* รอบ 230: บอกพื้นอย่างเดียว ไม่จำกัดความเร็ว */
 const surfK=(x,y)=>{try{const W0=Gv(x,y),p=W0&&W0.loc(x,y);if(!p)return '';const T9=W0.T,k=W0.tileL(p[0],p[1]);return k===T9.ROAD||k===T9.CROSS?'road':k===T9.PLAZA?'yard':k===T9.SIDE?'side':k===T9.PATH?'path':k===T9.GRASS?'grass':k===T9.GRAVEL?'gravel':''}catch(e){return ''}};
  const surfTick=now=>{try{if(owCar()){const U=window.__SURF,k0=U&&U.at?U.at(C.x,C.y):'';if(!k0)return;const k9='o:'+k0;if(k9!==C.skP){C.skP=k9;C.skPT=now;return}if(!C.sk||C.sk.slice(0,2)!=='o:'){C.sk=k9;return}if(k9===C.sk||now-C.skPT<700||now-C.skT<6000)return;C.sk=k9;C.skT=now;C.skN++;tell('รถวิ่งบน'+U.now(),1);return}/* รอบ 324: โลกอื่นใช้ชื่อพื้นของแผนที่นั้น พื้นใหม่ต้องยาวเกิน 0.7 วินาที และเว้น 6 วินาที */const k=surfK(C.x,C.y);if(!k)return;if(!C.sk||C.sk.slice(0,2)==='o:'){C.sk=k;return}if(k===C.sk||now-C.skT<2500)return;C.sk=k;C.skT=now;C.skN++;const q=SURF[k];
   tell(k==='road'?'รถลงถนนแล้ว':'รถขึ้น'+q[0]+(k==='side'||k==='path'?' เป็นทางของคนเดิน ระวังคน':k==='yard'?'':' พื้นขรุขระ'),1)}catch(e){bad('บอกพื้นที่รถอยู่',e)}};
 /* คนประจำจุดและสิ่งของที่กด Enter ได้ (จุดในแผนที่ที่มีชนิด) ที่อยู่นอกผิวถนน รถขับทับไม่ได้ ไม่นับจุดของรถ (crv) และจุดบนผิวถนนกับทางม้าลาย (รอบ 223 รถบนถนนวิ่งได้ตามเดิม) */
 const PTM={t:0,m:new Map()};
 const ptMap=()=>{const now=Date.now();if(now-PTM.t<1000)return PTM.m;PTM.t=now;const m=new Map();try{const W0=Wd(),T9=W0&&W0.T;if(W0&&Array.isArray(W))for(const w of W){if(!w||!w.mw||!w.npc||w.crv||!Number.isFinite(w.x)||!Number.isFinite(w.y))continue;const V=Gv(w.x,w.y),p=V&&V.loc(w.x,w.y);if(!p)continue;const k=V.tileL(p[0],p[1]);if(!V.CARK||!V.CARK[k]||k===T9.ROAD||k===T9.CROSS)continue;/* รอบ 246: จุดของทุกเขตที่รถขับได้ */m.set(key9(w.x,w.y),String(w.n||'สิ่งของ').replace(/ \(.*$/,''))}}catch(e){}PTM.m=m;return m};
 /* กฎที่จอด (ลงจากรถเอง): ห้ามจอดบนทางเท้าและทางม้าลาย (ผิดกฎหมายจราจรไทย ขวางคนเดิน) ห้ามจอดห่างประตูมิติหรือจุดมาถึงไม่เกิน 4 ก้าว (แบบเกมต้นแบบ ที่ลงจากรถใกล้จุดเดินทางไม่ได้)
    ห้ามจอดห่างประตูอาคาร ประตูกระจก ประตูรั้ว หรือจุดที่กด Enter ได้ไม่เกิน 2 ก้าว (ไม่นับตู้จ่ายน้ำมัน) และห้ามจอดที่ที่ตัวรถตัดทางเดินจนคนผ่านไม่ได้ (ตรวจช่องรอบตัวรถว่ายังเดินถึงกันได้)
    ลงจากรถเพราะระบบ (หมดสติ ออกจากโลก หมดสัญญา) ไม่ตรวจ รถลากดูแลตามเดิม */
 const cutsPath=b=>{try{const W0=Wd(),bs=new Set(b.map(c=>key9(c[0],c[1])));let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;b.forEach(c=>{x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1])});const M=4;
   const free=(x,y)=>{if(x<x0-M||x>x1+M||y<y0-M||y>y1+M)return false;const k9=key9(x,y);if(bs.has(k9)||RN.cell.has(k9))return false;const V=Gv(x,y),p=V&&V.loc(x,y);return !!p&&!!V.WK[V.tileL(p[0],p[1])]};
   const ring=[];b.forEach(c=>{for(let d=0;d<8;d++){const x=c[0]+DXF[d],y=c[1]+DYF[d];if(free(x,y))ring.push(key9(x,y))}});if(!ring.length)return false;
   const seen=new Set([ring[0]]),q=[ring[0]];while(q.length){const a=q.pop().split(','),x=+a[0],y=+a[1];for(let d=0;d<8;d+=2){const nx=x+DXF[d],ny=y+DYF[d],nk=key9(nx,ny);if(!seen.has(nk)&&free(nx,ny)){seen.add(nk);q.push(nk)}}}
   return ring.some(k=>!seen.has(k))}catch(e){return false}};
 /* รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 ลงได้ทุกที่): parkWhy คืนคำเตือนของที่จอด ไม่ห้ามลงจากรถแล้ว PKH = 1 เมื่อจอดขวางทางเข้าออก (ทางม้าลาย ประตูมิติ ประตู จุดบริการ ทางเดินขาด) รถลากนำกลับใน 3 นาที ทางเท้าเตือนอย่างเดียว */
 let PKH=0;const PKX=' จอดเกิน 3 นาทีจะถูกลาก';
 const parkHard=()=>{parkWhy();return PKH};
 const parkWhy=()=>{PKH=0;try{if(!C.has)return '';if(owCar()){for(const c of body()){const g=gtAt(c[0],c[1],1);if(g){PKH=1;return 'รถขวาง'+g+PKX}}return ''}/* รอบ 333: โลกอื่นห้ามขวางทางเข้าออก (เดิมรอบ 230 ไม่มีกฎที่จอดเลย) */const W0=Wd(),T9=W0.T,b=body(),cz=(MW.zone(C.x,C.y)||{}).id||'mw1';
   for(const c of b){const V=Gv(c[0],c[1]),p=V&&V.loc(c[0],c[1]);if(!p)continue;const k=V.tileL(p[0],p[1]);if(k===T9.CROSS){PKH=1;return 'รถขวางทางม้าลาย'+PKX}}
   for(const q of [W0.PORTAL,W0.ARR]){if(!Array.isArray(q))continue;const qx=W0.X0+q[0],qy=W0.Y0+q[1];if(b.some(c=>Math.max(Math.abs(c[0]-qx),Math.abs(c[1]-qy))<=4)){PKH=1;return 'รถขวางประตูมิติ'+PKX}}
   for(const c of b){const V=Gv(c[0],c[1]),p=V&&V.loc(c[0],c[1]);if(!p)continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const k=V.tileL(p[0]+dx,p[1]+dy);if(k===T9.DOOR||k===T9.SDOOR||k===T9.GATE){PKH=1;return 'รถขวางประตู'+PKX}}}
   if(Array.isArray(W))for(const w of W){if(!w||!w.mw&&!(w.mk&&w.mk[2]==='n')/* รอบ 362: คนที่สร้างเพิ่มไม่มีช่อง mw (B362-03) */||!w.npc||w.crv||w.npc==='mwrcf'||w.z!==cz||!Number.isFinite(w.x)||!Number.isFinite(w.y))continue;if(b.some(c=>Math.max(Math.abs(c[0]-w.x),Math.abs(c[1]-w.y))<=2)){PKH=1;return 'รถขวาง'+String(w.n||'จุดบริการ').replace(/ \(.*$/,'')+PKX}}
   if(cutsPath(b)){PKH=1;return 'รถขวางทางเดิน'+PKX}
   for(const c of b){const V=Gv(c[0],c[1]),p=V&&V.loc(c[0],c[1]);if(p&&V.tileL(p[0],p[1])===T9.SIDE)return 'รถขวางทางเท้า'}return ''}catch(e){bad('ตรวจที่จอด',e);return ''}};
 const inLot=()=>{try{const b=body();return !b.length||lotHas(b)}catch(e){return false}};/* รอบ 246: ลานของร้านเช่ารถทุกสาขา (ไม่มีรถ = จริง แบบเดิม) */
 /* ---------- จุดของรถในแผนที่ (เมนู M และ Tab หารถเจอ กด Enter ข้างรถขึ้นรถ) ---------- */
 const ptName=()=>'รถเช่าของคุณ '+SN(TY())+plateN(plateMe())+' (กด Enter)';
 const ptSync=()=>{let f=0;try{const want9=ptWant();const i=Array.isArray(W)?W.indexOf(C.ptw):-1;
   if(!want9){if(i>=0){W.splice(i,1);f++}return f}
   const dc=doorCell()||[C.x,C.y];if(!C.ptw)C.ptw={z:'mw1',n:'',x:0,y:0,mw:1,npc:'mwrcv',fk:1,obj:1,crv:1};const w=C.ptw;{const zz=MW.inMw?((MW.zone(dc[0],dc[1])||MW.zone(C.x,C.y)||{}).id||'mw1'):((OWQ(dc[0],dc[1])||OWQ(C.x,C.y)||{}).id||''),m9=MW.inMw?1:0;if(w.z!==zz){w.z=zz;f++}if(w.mw!==m9){w.mw=m9;f++}}/* รอบ 230: นอกโลกปัจจุบัน จุดรถอยู่ในเขตของเกมหลัก กด Enter M Tab เจอรถ */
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
 const enc=()=>{if(!C.has||!CT[C.t])return '';const s=!C.on?0:(C.v<=.05&&!C.th&&!C.auto&&(C.sit0||(C.stopT&&Date.now()-C.stopT>=10000)))?1:2;/* รอบ 224: เพิ่งขึ้นนั่งยังไม่ขยับ = นั่งในรถทันที */return encCore(C.t,s,Math.max(0,Math.floor((+C.e||0)/1000)),C.x,C.y,C.h,C.tr,TY())};
 const RE9=/^c1\|(\d|1[0-6])\|([012])\|(\d{1,11})\|(\d{0,6})\|(\d{0,6})\|([0246]?)\|((?:[0-7][0246]){0,12})$/;
 const dec=(u,v,now)=>{try{if(!v||typeof v!=='object'||typeof v.m!=='string'||typeof v.n!=='string'||typeof v.t!=='number'||!Number.isFinite(v.t))return null;const m=RE9.exec(v.m);if(!m)return null;
   const t=+m[1],s=+m[2],e=+m[3]*1000,T=CT[t];if(!T||!(e>now)||e>now+(MAXD+2)*DAY||v.t>now+120000)return null;/* หมดสัญญาแล้ว หรือเวลาเกินจริง ไม่นับ */
   const n=String(v.n).replace(/[\u0000-\u001f]/g,'').trim().slice(0,24)||'ผู้เล่นอีกคน',o={u,n,t,s,e,rt:v.t,x:0,y:0,h:0,tr:[],cells:[],door:null,lk:0,ej:0,pn:''};
   {const q=typeof v.tt==='string'?TTRE.exec(v.tt):null;if(q){o.lk=+q[1];o.ej=+q[2];o.pn=plateIn(q[3])}}/* รอบ 224: ช่อง tt ล็อกประตูและครั้งที่เชิญผู้โดยสารลง ไม่มีช่องนี้ (เครื่องรุ่นเก่า) = ไม่ล็อก ครั้งที่ 0 */if(s===2)return m[4]===''&&m[5]===''&&m[6]===''&&m[7]===''?o:null;
   if(m[4]===''||m[5]===''||m[6]==='')return null;const x=+m[4],y=+m[5],h=+m[6];const ow9=!Wl(x,y);if(ow9&&!OWQ(x,y))return null;/* รอบ 230: รถของคนอื่นที่จอดนอกโลกปัจจุบัน */
   const tr=[[x,y,h]],q=m[7];for(let i=0;i<q.length;i+=2){const d=+q[i],p=tr[tr.length-1];tr.push([p[0]+DXF[d],p[1]+DYF[d],+q[i+1]])}
   const cs=bodyOf(x,y,h,tr,T);if(!cs.length)return null;let off=0;if(!cs.every(c=>ow9?!!OWQ(c[0],c[1])&&!owSol(c[0],c[1]):carOk(c[0],c[1]))){if(ow9||s!==1||!cs.every(c=>gOk(c[0],c[1])))return null;off=1}/* รอบ 368 (B368-02): เจ้าของนั่งอยู่และหยุดทับเกาะกลางหรือพุ่มไม้ (ขับไปได้ตั้งแต่รอบ 229) เดิมรถคันนี้หายจากเครื่องคนอื่น ผู้โดยสารถูกให้ลงใน 8 วินาที ตอนนี้ยังเห็นรถ แต่ตัวรถไม่กินที่คนเดิน *//* รอบ 230: นอกโลกปัจจุบันใช้กฎช่องของเกมหลัก ในโลกปัจจุบันตรวจทางรถเหมือนเดิม *//* ตัวรถต้องอยู่บนทางรถทุกช่อง ข้อมูลเสียหรือจงใจขวางทางเท้า ไม่นับ */
   o.x=x;o.y=y;o.h=h;o.tr=tr;o.cells=off?[]:cs;o.door=doorOf(x,y,h,T,cs);return o}catch(e){RN.err++;return null}};
 const remName=o=>SN(CT[o.t])+' ของ '+o.n+(o.s===2?' กำลังวิ่งอยู่':o.s===1?' จอดอยู่ เจ้าของนั่งในรถ':' จอดอยู่');
 const ptsSync=()=>{let f=0;try{const keep=new Set(),m9=MW.inMw?1:0;if(inDrv())RN.cars.forEach((o,u)=>{const p=o.s===2?[o.x,o.y]:(o.door||[o.x,o.y]),nm=remName(o)+plateN(o.pn);if((p[0]||p[1])&&!(m9?Wl(p[0],p[1]):OWQ(p[0],p[1])))return;/* รอบ 230: รถที่อยู่โลกอื่นไม่มีจุดในโลกที่ยืนอยู่ รอบ 324: มีจุดในทุกโลก */let w=RN.pts.get(u);
     const zz=m9?(MW.zone(p[0],p[1])||{}).id||'mw1':(OWQ(p[0],p[1])||{}).id||'';/* รอบ 246: เขตที่รถคันนั้นอยู่ */if(!w){w={z:zz,n:nm,x:p[0],y:p[1],mw:m9,npc:'mwrco',fk:1,obj:1,crv:1,rco:u};RN.pts.set(u,w);f++}if(w.x!==p[0]||w.y!==p[1]||w.n!==nm||w.z!==zz||w.mw!==m9){w.x=p[0];w.y=p[1];w.n=nm;w.z=zz;w.mw=m9;f++}keep.add(u);if(W.indexOf(w)<0){W.push(w);f++}});
   RN.pts.forEach((w,u)=>{if(keep.has(u))return;const i=W.indexOf(w);if(i>=0){W.splice(i,1);f++}RN.pts.delete(u)})}catch(e){bad('จุดรถของผู้เล่นคนอื่น',e)}maskSync();return f};
 /* รอบ 324 (B324-12): โลกใบเล็กของทุกคนใช้พิกัดชุดเดียวกัน แถวรถมีแค่พิกัด รถที่จอดในโลกใบเล็กของคนอื่นจึงมาขวางทางในโลกของเรา เห็นเฉพาะรถของคนที่อยู่ในโลกใบเดียวกันตอนนี้ (รายชื่อคนรอบตัวกรองให้แล้ว) หรือของเจ้าของโลกที่เราไปเยี่ยม */
 const carSee=(o,lv)=>{const z=Wl(o.x,o.y)?null:OWQ(o.x,o.y);return !z||!/^bd_/.test(String(z.id))||lv.has(o.u)||!!(S.pwg&&S.pwg.o===o.u)};
 const remBuild=()=>{try{const now=sNow(),lv=liveAll(),me=myId(),cars=new Map(),cell=new Map(),L=[];/* รอบ 224: ตำแหน่งคนขับรถที่กำลังวิ่งใช้รายการออนไลน์ 75 วินาที (คนที่จอดนิ่งส่งตำแหน่งทุก 15 วินาที เดิมตัดที่ 15 วินาทีรถหายแวบ ผู้โดยสารหลุดจากรถ) */
   RN.rows.forEach((v,u)=>{if(u===me)return;const o=dec(u,v,now);if(o)L.push(o)});L.sort((a,b)=>b.rt-a.rt);
   for(const o of L){if(cars.size>=RMAX)break;if(o.s===2){const p=lv.get(o.u);if(!p)continue;o.x=p[0];o.y=p[1];cars.set(o.u,o);continue}/* กำลังขับ เห็นตามตำแหน่งคนขับ คนขับออฟไลน์ไม่เห็น */
    if(now-o.rt>STALE||!carSee(o,lv))continue;if(o.cells.some(c=>cell.has(key9(c[0],c[1])))){if(o.s!==1)continue;o.cells=[]}/* ทับคันที่เขียนทีหลัง ข้อมูลเก่า ไม่นับ รอบ 368: เจ้าของนั่งอยู่คือรถจริง ยังอยู่ในรายการ แค่ไม่กินที่ ผู้โดยสารไม่หลุด */
    cars.set(o.u,o);o.cells.forEach(c=>{if(!gtAt(c[0],c[1]))cell.set(key9(c[0],c[1]),o)})/* รอบ 333: ส่วนที่อยู่รอบประตูมิติเดินผ่านได้ */}
   RN.cars=cars;RN.cell=cell;RN.bT=Date.now()}catch(e){RN.err++;bad('รถของผู้เล่นคนอื่น',e)}return ptsSync()};
 const remClear=()=>{RN.cars=new Map();RN.cell=new Map();return ptsSync()};
 const subOff=()=>{const u=RN.u;RN.u=null;RN.tk=null;RN.mine=null;RN.first=0;RN.lap1=0;RN.rows=new Map();try{if(typeof u==='function')u()}catch(e){}return remClear()};
 const subOn=()=>{try{if(RN.u||!inAny()||Date.now()<RN.subOff)return false;const M=net();if(!M||typeof M.rt.onValue!=='function')return false;RN.mine=null;RN.first=0;
   const tk={};RN.tk=tk;/* ตัวฟังเก่าที่ยกเลิกแล้วแต่ยังส่งข้อมูลมา ไม่นับ (ข้อมูลในเครื่องอาจส่งมาทันทีก่อนได้ตัวยกเลิก) */
   const un=M.rt.onValue(M.rt.ref(M.rdb,'mapchat/mwcar'),sn=>{try{if(RN.tk!==tk)return;RN.rx++;const v=sn&&typeof sn.val==='function'?sn.val():null,me=myId(),rows=new Map();let mine='',mtt='',mt=0;
     if(v&&typeof v==='object'&&!Array.isArray(v))Object.keys(v).slice(0,400).forEach(k=>{if(!u9(k))return;const r=v[k];if(k===me){mine=r&&typeof r.m==='string'?r.m:'';mt=r&&Number.isFinite(r.t)?r.t:0;mtt=r&&typeof r.tt==='string'?r.tt:'';return}if(r&&typeof r==='object')rows.set(k,r)});
     RN.rows=rows;if(!RN.pub.busy){RN.mine=mine;RN.mineTT=mtt;RN.mineT=mt}remBuild();if(!RN.first){RN.first=1;RN.lap1=1}}catch(e){RN.err++;bad('รับรถของผู้เล่นคนอื่น',e)}},
    e=>{if(RN.tk!==tk)return;RN.perm++;RN.subOff=Date.now()+600000;const u=RN.u;RN.u=null;RN.tk=null;RN.mine=null;RN.rows=new Map();remClear();try{if(typeof u==='function')u()}catch(x){}});
   if(RN.tk!==tk){try{if(typeof un==='function')un()}catch(e){}return false}/* ถูกปฏิเสธทันทีระหว่างสมัคร */RN.u=typeof un==='function'?un:null;if(!RN.u)RN.tk=null;return !!RN.u}catch(e){RN.u=null;bad('ฟังรถของผู้เล่นคนอื่น',e);return false}};
 const pubTick=now=>{const P=RN.pub;try{if(P.busy&&now-P.busyT>15000)P.busy=0;if(!C.ld||P.busy||now<P.off)return 0;const M=net();if(!M)return 0;const u=myId();if(!u9(u))return 0;if(mvTake())return 0;/* รอบ 333 */
   if(inDrv()&&RN.u&&(!RN.first||RN.lap1))return 0;/* เพิ่งกลับเข้าโลก รอดูก่อนว่าที่จอดเดิมมีรถคันอื่นไหม ย้ายแล้วจึงส่ง ไม่ให้อีกเครื่องเห็นรถทับกันแล้วย้ายรถของตัวเองด้วย */
   const want=enc(),have=RN.u?RN.mine:P.last;if(have===null&&!want)return 0;/* ไม่รู้ว่ามีแถวเก่าไหม และไม่มีรถ ไม่ต้องลบ */
   const wtt=want?ttEnc():'',htt=RN.u?RN.mineTT:P.lastTT;/* รอบ 224: ช่อง tt (ล็อกประตู เชิญลง) เปลี่ยนก็ต้องเขียน */
   if(want===have&&(!want||wtt===htt)&&!(want&&now-P.t>=HB))return 0;if(now-P.t<GAP)return 0;P.h=P.h.filter(t=>now-t<600000);if(P.h.length>=BUD){P.full++;return 0}
   P.t=now;P.h.push(now);P.busy=1;P.busyT=now;P.n++;const rf=M.rt.ref(M.rdb,'mapchat/mwcar/'+u);
   const pr=want?M.rt.set(rf,{n:nm9(),m:want,tt:wtt,t:M.rt.serverTimestamp()}):M.rt.remove(rf);P.last=want;P.lastTT=wtt;if(RN.u){RN.mine=want;RN.mineTT=wtt}
   TOx(pr,8000).then(()=>{P.busy=0;P.ok++;P.okS=sNow()},e=>{P.busy=0;P.err++;P.last=null;P.lastTT=null;if(RN.u){RN.mine=null;RN.mineTT=null}const m=String(e&&e.message||e);P.lastErr=m.slice(0,120);if(/permission/i.test(m))P.off=Date.now()+600000});return 1}
  catch(e){P.busy=0;bad('ส่งตำแหน่งรถ',e);return 0}};
 const lotHas=cs=>{try{if(!cs.length)return false;const B=rcB(cs[0][0],cs[0][1]),R=B&&B.R.plot;return !!R&&cs.every(c=>{const l=c[0]-B.ox,t=c[1]-B.oy;return l>=R[0]&&l<=R[2]&&t>=R[1]&&t<=R[3]})}catch(e){return false}};/* รอบ 246: ลานของสาขาในเขตเดียวกับตัวรถ */
 /* ช่องรับรถที่ว่าง 10 ช่อง ช่องแรกที่ทุกช่องของตัวรถว่าง (ไม่ทับรถของเจ้าเอง รถคันอื่น คน) */
 const freeBay=(T,quiet)=>{try{const B=(C.has?rcB(C.x,C.y):null)||rcB(S.x,S.y),R=B&&B.R;if(!R||!Array.isArray(R.bays))return null;/* รอบ 246: สาขาในเขตของตัวรถ (ย้ายรถ) หรือของเจ้า (เช่ารถ) */const mine=new Set(C.has?body().map(c=>key9(c[0],c[1])):[]);
   for(const b of R.bays){const bx=B.ox+b[0],by=B.oy+b[1],cs=bodyOf(bx,by,0,[[bx,by,0]],T);if(cs.every(c=>!mine.has(key9(c[0],c[1]))&&!(c[0]===S.x&&c[1]===S.y)&&!cellWhy(c[0],c[1],1)&&!occWhy(c[0],c[1])))return [bx,by]}return null}catch(e){if(!quiet)bad('หาช่องรับรถ',e);return null}};
 const relocate=(why,tw)=>{try{if(!C.has||C.on)return false;const b=freeBay(TY(),1);if(!b){RN.lapN++;return false}C.x=b[0];C.y=b[1];C.h=0;C.tr=[[C.x,C.y,0]];C.pkT=0;C.twW=0;svPut(1);ptSync();if(tw)RN.towN++;
   const t=(tw?'รถถูกลากไปลานร้านเช่ารถแล้ว ไม่มีค่าปรับ':'พนักงานย้ายรถไปลานร้านเช่ารถแล้ว')+(why?' เพราะ'+why:'');
   if(MW.inMw)tell(t+' รถอยู่'+dirTxt(C.x,C.y),1);else C.twMsg=t;return true}catch(e){bad('ย้ายรถ',e);return false}};
 /* รอบ 354: มีร้านวางใหม่ทับที่รถของเจ้าอยู่ พารถออกไปที่ลานร้านเช่ารถใกล้สุด นั่งอยู่ก็ไปพร้อมรถ คืนจริงเมื่อย้าย */
 const evict=why=>{try{if(!C.has||!inDrv()||owCar()||body().every(c=>gOk(c[0],c[1])))return false;if(!C.on)return relocate(why,0);const p=baySpot(C.x,C.y,TY());if(!p)return false;C.v=0;C.th=0;C.auto=0;C.path=null;C.x=p[0];C.y=p[1];C.h=0;C.tr=[p.slice()];posAllow();S.x=C.x;S.y=C.y;S.f=0;posNote();walk=false;svPut(1);ptSync();tell('ย้ายรถไปลานร้านเช่ารถแล้ว เพราะ'+why,1);return true}catch(e){bad('พารถออกจากที่ที่มีร้านใหม่',e);return false}};
 /* รถของเจ้าจอดทับรถคันอื่น: ตอนเพิ่งกลับมา (first) รถของเจ้าเพิ่งออกจากโรงรถ ย้ายรถของเจ้า ตอนอื่น (เช่าพร้อมกันได้ช่องเดียวกัน) คันที่รหัสผู้เล่นมากกว่าย้าย ทุกเครื่องคิดตรงกัน */
 /* รอบ 324: โลกอื่นไม่มีลานร้านเช่า ขยับไปที่ว่างใกล้ที่สุดแทน */
 /* รอบ 333: gate = ชื่อทางเข้าออกที่รถขวาง ที่ใหม่อยู่แผนที่เดิม ไม่ทับใคร และไม่ขวางทางเข้าออกอีก หาไกลสุด 30 ก้าว จำผลทีละช่องเพราะตรวจช่องเดิมซ้ำหลายทิศ */
 const owSpot=(x0,y0,h0,T,u)=>{const z0=(OWQ(x0,y0)||{}).id,pm=plyMap(Date.now()),mine=new Set(C.has&&u!==undefined?body().map(c=>key9(c[0],c[1])):[]),mm=new Map(),ok=(x,y)=>{const k=key9(x,y);let v=mm.get(k);if(v===undefined){const q=RN.cell.get(k);v=!owWhy(x,y)&&(OWQ(x,y)||{}).id===z0&&(!q||q.u===u)&&!mine.has(k)&&!pm.get(k)&&!gtAt(x,y,1)&&!ptAt(x,y)&&!(x===S.x&&y===S.y);mm.set(k,v)}return v};
  for(let r=1;r<=30;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;for(const h of [h0,0,2,4,6]){const x=x0+dx,y=y0+dy;if(bodyOf(x,y,h,[[x,y,h]],T).every(c=>ok(c[0],c[1])))return [x,y,h]}}return null};
 const owShift=(hit,gate)=>{const p=owSpot(C.x,C.y,C.h,TY());if(!p){RN.lapN++;return false}const z0=zkey(C.x,C.y);C.x=p[0];C.y=p[1];C.h=p[2];C.tr=[p.slice()];if(gate){C.pkT=Math.round(sNow());C.pkH=0;RN.towN++}svPut(1);ptSync();const nr=!MW.inMw&&zkey(S.x,S.y)===z0;tell(gate?'รถขวาง'+gate+' ย้ายออกให้แล้ว'+(nr?' อยู่'+dirTxt(p[0],p[1]):''):'ขยับรถแล้ว อยู่'+dirTxt(p[0],p[1]),1);return true};
 /* รอบ 333 (ผู้บงการสั่ง 26 ธ.ค. 2569 02:58 "มอบสิทธิ์มาให้ฉัน ให้ฉันทำได้"): บัญชีเจ้าของเกมย้ายรถที่จอดของผู้เล่นคนอื่นได้จากเมนูของรถคันนั้น ไม่มีช่องใหม่ กฎฐานข้อมูลเดิมให้เขียนแถวรถได้แค่เจ้าของรถกับบัญชีนี้ เซิร์ฟเวอร์จึงเป็นคนบอกว่าใครย้ายได้
    mvTake: เครื่องของเจ้าของรถเห็นแถวของตัวเองใหม่กว่าครั้งล่าสุดที่ส่งสำเร็จ และไม่ตรงกับที่ส่ง = ถูกย้าย ให้ทำตามแถว ไม่เขียนทับกลับ (แถวเก่าที่เซิร์ฟเวอร์ยกคืนหลังเริ่มใหม่มีเวลาเก่ากว่า จึงไม่นับ) */
 const GM9='S8JVZuZeDTMN9pjXIbksw93gT5h1',canMv=()=>{try{return myId()===GM9}catch(e){return false}};
 const baySpot=(x,y,T)=>{const B=rcB(x,y),R=B&&B.R;if(!R||!Array.isArray(R.bays))return null;for(const b of R.bays){const X=B.ox+b[0],Y=B.oy+b[1];if(bodyOf(X,Y,0,[[X,Y,0]],T).every(c=>gOk(c[0],c[1])&&!occWhy(c[0],c[1])&&!(c[0]===S.x&&c[1]===S.y)))return [X,Y,0]}return null};
 const gmMove=u=>{try{const o=u?RN.cars.get(u):null,raw=u?RN.rows.get(u):null,M=net();if(!canMv())return false;if(!o||!raw){tell('รถคันนี้ออกไปแล้ว',1);return false}if(o.s===2){tell('รถคันนี้กำลังวิ่งอยู่',1);return false}if(!M){tell('ยังต่อเซิร์ฟเวอร์ไม่ได้',1);return false}
   const T=CT[o.t],p=Wl(o.x,o.y)?baySpot(o.x,o.y,T):owSpot(o.x,o.y,o.h,T,u);if(!p){tell('ไม่มีที่ว่างให้ย้ายไป',1);return false}const v={n:raw.n,m:encCore(o.t,0,Math.floor(o.e/1000),p[0],p[1],p[2],[p.slice()],T),t:M.rt.serverTimestamp()};if(typeof raw.tt==='string')v.tt=raw.tt;
   TOx(M.rt.set(M.rt.ref(M.rdb,'mapchat/mwcar/'+u),v),8000).then(()=>{RN.gmN=(RN.gmN|0)+1;tell('ย้ายรถของ '+o.n+' แล้ว อยู่'+dirTxt(p[0],p[1]),1)},()=>{tell('ย้ายไม่ได้ ลองอีกครั้ง',1)});return true}catch(e){bad('ย้ายรถของผู้เล่นคนอื่น',e);return false}};
 const mvTake=()=>{const P=RN.pub;if(!C.has||!C.ld||P.busy||!RN.u||!P.last||!RN.mine||RN.mine===P.last||!(RN.mineT>(P.okS||0))||C.v>.05)return 0;const o=dec(myId(),{n:'-',m:RN.mine,t:RN.mineT},sNow());if(!o||o.s===2||o.t!==C.t)return 0;
  const same=zkey(S.x,S.y)===zkey(o.x,o.y);C.x=o.x;C.y=o.y;C.h=o.h;C.tr=o.tr;C.pkT=C.on?0:Math.round(sNow());C.pkHT=0;P.last=RN.mine;C.mvN=(C.mvN|0)+1;if(C.on){C.v=0;C.th=0;C.auto=0;C.path=null;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false}svPut(1);ptSync();tell('รถของคุณถูกย้ายไปที่ว่างแล้ว'+(same&&!C.on?' อยู่'+dirTxt(C.x,C.y):''),1);return 1};
 const lapTick=first=>{try{if(!C.has||C.on||!inDrv()||!RN.u||wid(C.x,C.y)!==wid(S.x,S.y))return false;const me=myId();let hit=null;for(const c of body()){const o=RN.cell.get(key9(c[0],c[1]));if(o){hit=o;break}}if(!hit)return false;
   if(first||!me||me>hit.u)return owCar()?owShift(hit):relocate('มี'+CT[hit.t].n+' ของ '+hit.n+' จอดอยู่ตรงนั้น',0);return false}catch(e){bad('รถจอดทับกัน',e);return false}};
 /* เวลาเริ่มจอดนอกลาน: ลงจากรถทางไหนก็ตาม (ลงเอง ออกจากโลก หมดสติ ตัวซ่อม) จอดในลาน = 0 */
 const pkSet=()=>{if(!C.has||C.on)return;if(lotHas(body()))C.pkT=0;else if(!(C.pkT>0))C.pkT=Math.round(sNow())};
 /* เวลาจอดนอกลาน: เตือนตอน 15 นาที ลากตอน 20 นาที (เจ้าออฟไลน์ ลากตอนกลับมา) */
 const TOWB=180000;/* รอบ 227: จอดขวางทางเข้าออก ลากใน 3 นาที */
 const towTick=()=>{try{if(!C.has||C.on||!C.ld||PAX.L.length)return 0;if(owCar()){const s9=sNow();if(!(C.pkT>0)){C.pkT=Math.round(s9);svPut(1);return 0}if(s9-C.pkT<TOWB)return 0;if(!C.pkHT||s9-C.pkHT>10000||s9<C.pkHT){C.pkHT=s9;C.pkH=parkHard()?1:0;if(C.pkH){const g=body().map(c=>gtAt(c[0],c[1],1)).find(Boolean);C.pkF=owShift(null,g||'ทางเข้า')?0:1;return C.pkF?0:1}C.pkF=0}return 0}/* รอบ 333: จอดขวางทางเข้าออกเกิน 3 นาที ย้ายไปที่ว่างใกล้ที่สุด (โลกอื่นไม่มีลานร้านเช่า) จอดที่อื่นจอดได้นานเท่าที่ต้องการตามรอบ 230 *//* รอบ 224: มีคนนั่งอยู่ในรถ รถลากไม่ลาก */const s0=sNow(),inL=lotHas(body());if(inL){if(C.pkT){C.pkT=0;C.twW=0;svPut(1)}return 0}
   if(!(C.pkT>0)){C.pkT=Math.round(s0);svPut(1);return 0}const age=s0-C.pkT;
   if(!C.pkHT||s0-C.pkHT>10000){C.pkHT=s0;C.pkH=parkHard()?1:0}if(C.pkH&&age>=TOWB)return relocate('จอดขวางทางเข้าออกเกิน 3 นาที',1)?1:0;/* รอบ 227 */
   if(age>=TOW)return relocate('จอดนอกลานร้านเกิน 20 นาที',1)?1:0;
   if(age>=TOW-5*60000&&!C.twW){C.twW=1;if(MW.inMw)tell(SN(TY())+'จอดนอกลานนานแล้ว อีก 5 นาทีรถลากจะนำกลับ',1)}return 0}catch(e){bad('รถลาก',e);return 0}};
 /* ช่องที่รถของคนอื่นจอดอยู่ พิกัดในเขต ให้รถในถนนหยุดก่อนถึง */
 const Tm=()=>{const F=TFS();return F&&F.map?F.map():Wd()};/* รอบ 368: แผนที่ของเมืองที่จราจรวิ่งอยู่ ช่องของรถส่งให้จราจรเป็นพิกัดในเมืองนั้น */
 const remCells=()=>{try{const W0=Tm();if(!W0||!RN.cell.size)return [];const o=[],RD9=W0.T&&W0.T.ROAD;RN.cell.forEach((c,k)=>{if(o.length>=72)return;const a=k.split(','),p=W0.loc(+a[0],+a[1]);if(p&&W0.tileL(p[0],p[1])===RD9)o.push(p)});return o}catch(e){return []}};/* เฉพาะช่องบนผิวถนน รถในลานจอดไม่เกี่ยวกับรถบนถนน */
 /* ช่องที่รถจอดอยู่ทุกคัน (รถของเจ้าที่จอด และรถของผู้เล่นคนอื่น) ส่งให้ตัวหาเส้นทางเดิน เดินอัตโนมัติอ้อมรถ */
 const maskSync=()=>{try{const W9=Wd();if(!W9||typeof W9.carMask!=='function')return 0;const ks=[];if(C.has&&!C.on&&MW.inMw&&!owCar())body().forEach(c=>{if(!gtAt(c[0],c[1]))ks.push(key9(c[0],c[1]))});if(MW.inMw)RN.cell.forEach((o,k)=>{const a=k.split(',');if(Wl(+a[0],+a[1]))ks.push(k)});/* รอบ 230: เฉพาะช่องในโลกปัจจุบัน */
   const sig=ks.join(';');if(sig===RN.mk)return 0;RN.mk=sig;W9.carMask(ks.map(k=>{const a=k.split(',');return W9.loc(+a[0],+a[1])}).filter(Boolean));return 1}catch(e){bad('ช่องรถจอดของตัวหาเส้นทาง',e);return 0}};
 const remInfo=w=>{try{const o=w&&RN.cars.get(w.rco);if(!o){tell('รถคันนี้ออกไปแล้ว',1);return false}const T=CT[o.t];
   tell(remName(o)+' '+freeTxt(o)+(o.lk?' ประตูล็อก':''),1);return true}catch(e){bad('ดูรถของผู้เล่นคนอื่น',e);return false}};
 /* เมนู M: หมวดรถยนต์ในย่าน (รถของเจ้าและรถของผู้เล่นคนอื่น) อยู่บนสุดของเมนูแผนที่ ฟังก์ชัน A.map ของเกมถาม MW.mapCats */
 const zkey=(x,y)=>{const a=MW.zone(x,y)||OWQ(x,y);return a?a.id:''},mapW=()=>MW.inMw?'ย่าน':'แผนที่';/* รอบ 324: รหัสแผนที่ของทุกโลก */
 const carsList=()=>{const L=[];try{if(C.has){if(C.on)L.push({t:'รถเช่าของคุณ '+TY().n+' คุณนั่งอยู่ในรถ'});else if(wid(C.x,C.y)!==wid(S.x,S.y))L.push({t:'รถเช่าของคุณ '+TY().n+' จอดอยู่อีกโลก กด Backspace เรียกมาข้างตัว'});else if(zkey(C.x,C.y)!==zkey(S.x,S.y))L.push({t:'รถเช่าของคุณ '+TY().n+(MW.inMw?' จอดอยู่อีกย่าน กด Backspace เรียกมาข้างตัว':' อยู่แผนที่อื่น กด Backspace เรียก')});/* รอบ 246 */else{const dc=doorCell()||[C.x,C.y];L.push({t:'รถเช่าของคุณ '+TY().n+' จอดอยู่'+dirTxt(dc[0],dc[1]),w:C.ptw&&W.indexOf(C.ptw)>=0?C.ptw:null})}}
   const R9=[],pz9=zkey(S.x,S.y);RN.cars.forEach(o=>{const w=RN.pts.get(o.u);if(w&&w.z===pz9&&W.indexOf(w)>=0)R9.push([Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y)),o,w])});R9.sort((a,b)=>a[0]-b[0]);
   R9.forEach(e=>L.push({t:remName(e[1])+dirTxt(e[2].x,e[2].y),w:e[2]}))}catch(e){bad('รายการรถ',e)}return L};
 const openCars=()=>{try{const L=carsList(),it=L.slice();if(!L.length&&!MW.inMw)it.push({t:'ไม่มีรถในแผนที่นี้'});else if(!L.length){const pz=(MW.zone(S.x,S.y)||{}).id,ct=W.find(w=>w&&w.npc==='mwrcr'&&w.z===pz),cn=ct?String(ct.n).replace(/^เคาน์เตอร์/,'').replace(/ \(.*$/,''):'ร้านเช่ารถ';it.push({t:'ไม่มีรถในย่านนี้ กด Enter เดินไป'+cn,w:ct||null})}
   it.push({t:'กลับเมนูแผนที่',back:1});
   menu('รถยนต์ใน'+mapW()+' '+L.length+' คัน',it,{mw:'rccars',ent:x=>{if(!x)return;if(x.back){try{if(typeof A!=='undefined'&&A.map)return A.map()}catch(e){}return}
     if(!x.w||!Number.isFinite(x.w.x)||W.indexOf(x.w)<0){tell(x.t,1);return}goal=x.w;mode='play';tell('เดินไป'+x.w.n,1);walk=true}})}catch(e){bad('หมวดรถยนต์',e)}};
 const mapCats=()=>{try{if(!inDrv()||(MW.inMw&&!Gv(S.x,S.y))||indoor())return [];if(!MW.inMw){const n1=carsList().length;return n1?[{t:'รถยนต์ในแผนที่ '+n1+' คัน',open:openCars}]:[]}/* รอบ 324: ทุกโลก โลกอื่นขึ้นเมื่อมีรถ *//* รอบ 246: ทุกเขตที่รถยนต์ขับได้ (รอบ 238 เดิมเฉพาะย่านรื่นรมย์) */const n=carsList().length,zs=C.on?farZs():[];return [{t:'รถยนต์ในย่าน '+(n?n+' คัน':'ไม่มี'),open:openCars}].concat(zs.length?[{t:'ขับรถไปย่านอื่น '+zs.length+' แห่ง',open:()=>openFar(0)}]:[])}catch(e){return []}};
 /* รอบ 362: นั่งขับอยู่ กด M เลือกย่านอื่นที่มีถนนไปถึง แล้วเลือกสถานที่ รถขับไปเองข้ามแผนที่ (ขึ้นเฉพาะตอนขับ ลงจากรถแล้วไม่มีบรรทัดนี้) */
 const farZs=()=>{const D9=MW.sys.dist;return D9&&D9.lkZs?D9.lkZs(zid(S.x,S.y)).map(id=>Z.find(z=>z.id===id)).filter(Boolean):[]},znS=z=>String(z.n).replace(/ โลกปัจจุบัน$/,'').replace(/ (กรุงเทพมหานคร|จังหวัดพระนครศรีอยุธยา)$/,'');
 const openFar=i=>{const L=farZs();if(!C.on)return tell('ขึ้นรถก่อน',1);if(!L.length)return tell('ไม่มีถนนไปย่านอื่น',1);menu('ขับรถไปย่านไหน',L.map(z=>({t:znS(z),z})),{i,back:()=>A.map(),backT:'กลับ',ent:x=>openPl(x.z)})};
 const openPl=z=>{const L=MW.sys.world.outs(z.id);menu(znS(z)+' ไปที่ไหน',L.map(w=>({t:nmS(w.n),w})),{back:()=>openFar(Math.max(0,farZs().indexOf(z))),backT:'กลับ',ent:x=>{if(!x||!x.w)return;mode='play';mn=null;if(!C.on)return tell('ขึ้นรถก่อน',1);goal=x.w;autoGo(x.w)}})};
 /* ---------- ห้องโดยสาร: ตัวกรองเสียงข้างนอกของตัวผสมเสียง ---------- */
 const cabWant=()=>{{const u9=MW.sys.pool&&MW.sys.pool.muf();if(u9)return u9}/* รอบ 389: ดำอยู่ใต้น้ำ เสียงข้างบนอับ */if(!inDrv())return null;{const R9=MW.sys.ride,q9=R9&&R9.cab?R9.cab():null;if(q9)return q9}/* รอบ 388: นั่งรถเมล์หรือแท็กซี่ *//* รอบ 324: ทุกโลก */let T=null,o=0;if(C.on){T=TY();o=C.wp}else if(RD.on&&CT[RD.t]){T=CT[RD.t];o=RD.wp}else return null;o=Math.max(0,Math.min(1,+o||0));/* รอบ 224: ผู้โดยสารใช้ห้องโดยสารของรถที่นั่ง กระจกฝั่งตัวเอง */return{g:T.cab[0]+(1-T.cab[0])*o*.9,lp:o>=.98?0:Math.round(T.cab[1]+(14000-T.cab[1])*o*o)}};
 const cabSet=q=>{try{if(typeof HOOK==='undefined'||typeof HOOK.cabin!=='function')return;const w=cabWant(),s=w?w.g.toFixed(2)+'/'+w.lp:'off';if(s===C.cabS&&!q)return;C.cabS=s;HOOK.cabin(!!w,w?w.lp:0,w?w.g:1,.25)}catch(e){bad('ห้องโดยสาร',e)}};
 const cabOk=()=>{try{if(typeof HOOK==='undefined'||typeof HOOK.cabinState!=='function')return true;const st=HOOK.cabinState(),w=cabWant();return w?!!st.on:!st.on}catch(e){return true}};
 /* ---------- รอบ 402 ตัวเล่นเสียงเครื่องหลายชั้นตามรอบจริง (รถที่มีช่อง ml) ใช้แทน createBufferSource ได้ตรงๆ รถรุ่นเดิมได้ตัวเล่นเดิมไม่เปลี่ยน ----------
    playbackRate คืออัตราส่วนของรอบเครื่องต่อรอบเดินเบา (rateT) ชั้นที่ไฟล์ยังไม่มาใช้ชั้นใกล้สุดที่มาแล้ว ชั้นที่เงียบเกิน 2 วินาทีหยุดเล่น ทุกทางที่เปิดเสียงเครื่อง (คนขับ ผู้โดยสาร คนรอบตัว ท่อท้ายรถใหญ่) ผ่านตัวนี้ตัวเดียว */
 const MX={opn:0,cls:0,lay:0,err:0};
 const mlW=(M,r,ok)=>{const W=M.map(()=>0),I=M.map((q,i)=>i).filter(i=>ok(i));if(!I.length)return W;let a=I[0],b=-1;for(const i of I){if(M[i][1]<=r)a=i;else{b=i;break}}if(r<=M[a][1]||b<0){W[a]=1;return W}
   const p=Math.max(0,Math.min(1,(Math.log(r/M[a][1])/Math.log(M[b][1]/M[a][1])-.38)/.24));W[a]=Math.cos(p*Math.PI/2);W[b]=Math.sin(p*Math.PI/2);return W};
 const mkSrc=(c,H,T,inC)=>{if(!T||!T.ml)return c.createBufferSource();const M=T.ml,out=c.createGain(),Y=M.map(()=>null);let nd=out,on=0,dead=0,cur=1,tm=0;if(inC){nd=c.createBiquadFilter();nd.type='lowpass';nd.frequency.value=T.ic||1500;nd.Q.value=.5;out.connect(nd)}
   const drop=(i,t)=>{const y=Y[i];Y[i]=null;if(!y)return;MX.lay--;try{y.s.stop(t||c.currentTime)}catch(e){}};
   const layer=(i,k)=>{const f=M[i][0],b=H.buf(f);if(!b)return null;const s=c.createBufferSource(),g=c.createGain(),lp=H.lp(f);s.buffer=b;s.loop=true;if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}g.gain.value=0;s.playbackRate.value=k;s.connect(g);g.connect(out);s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};MX.lay++;return {s,g,u:0}};
   const set=(v,t,tc)=>{if(!on||dead||!Number.isFinite(v))return;try{const r=v*T.id,W=mlW(M,r,i=>{const b=H.buf(M[i][0]);if(!b)H.want(M[i][0]);return !!b});const first=!Y.some(y=>y);
     for(let i=0;i<M.length;i++){const w=W[i],k=Math.max(.3,Math.min(3.4,r/M[i][1]));let y=Y[i];if(!y){if(w<.01)continue;y=Y[i]=layer(i,k);if(!y)continue;if(first)y.g.gain.value=w}y.s.playbackRate.setTargetAtTime(k,t,tc);y.g.gain.setTargetAtTime(w,t,Math.max(.03,Math.min(.12,tc)));if(w<.01){if(!y.u)y.u=t;else if(t-y.u>2)drop(i)}else y.u=0}}catch(e){MX.err++;bad('เสียงเครื่องหลายชั้น',e)}};
   const X={ml:1,buffer:null,loop:true,loopStart:0,loopEnd:0,onended:null,lays:()=>Y.map((y,i)=>y?i:-1).filter(i=>i>=0),playbackRate:{get value(){return cur},set value(v){cur=v;set(v,c.currentTime,.02)},setTargetAtTime(v,t,tc){cur=v;set(v,t,tc);return this},cancelScheduledValues(){return this}},
     connect(d){nd.connect(d);return d},disconnect(){if(tm){clearTimeout(tm);tm=0}if(!dead){dead=1;MX.cls++}Y.forEach((y,i)=>drop(i));try{out.disconnect();if(nd!==out)nd.disconnect()}catch(e){}},
     start(){if(on||dead)return;on=1;MX.opn++;set(cur,c.currentTime,.02)},stop(t){if(dead)return;dead=1;MX.cls++;const e=Math.max(c.currentTime,+t||0);Y.forEach((y,i)=>drop(i,e));tm=setTimeout(()=>{tm=0;try{if(X.onended)X.onended()}catch(x){}},Math.max(0,(e-c.currentTime)*1000)+60)}};return X};
 /* รหัสเสียงเครื่องที่ส่งให้คนรอบตัว: cr + เลขรถฐาน 36 หนึ่งตัว + ช่วงรอบ รถเดิม 0 ถึง 9 รถหลายชั้นละเอียด 36 ช่วง (0 ถึง z) ถอดแล้วได้ [ตารางรถ ช่วงรอบ 0 ถึง 9] */
 const crEnc=(t,r)=>{const T=CT[t]||CT[0],q=Math.max(0,Math.min(1,((+r||T.id)-T.id)/(T.rd-T.id)));return t.toString(36)+Math.round(q*(T.ml?35:9)).toString(36)};
 const crDec=cd=>{const m=/^cr([0-9a-g])([0-9a-z])$/.exec(cd);if(!m)return null;const T=CT[parseInt(m[1],36)];if(!T)return null;const v=parseInt(m[2],36);if(!T.ml&&v>9)return null;return [T,T.ml?v*9/35:v]};
 /* ---------- เสียงเครื่อง: เสียงเดียว ระดับเสียงตามรอบเครื่อง (กฎ 31.68) ---------- */
 const EV={v:null,opn:0,cls:0,miss:0,sb:-1,st:0,sent:0,tx:0};
 const rateT=(T,r)=>{if(!Number.isFinite(r))r=T.id;if(T.ml)return Math.max(.6,Math.min(T.rd*1.08/T.id,r/T.id));/* รอบ 402: รถที่มีเสียงหลายชั้น ระดับเสียงตรงรอบเครื่องจริง */return Math.max(.8,Math.min(2.6,Math.pow(Math.max(1,r)/T.id,T.ex)))};
 const vClose=q=>{if(EV.x){xStop(EV.x,q);EV.x=null}const v=EV.v;EV.v=null;if(!v)return;EV.cls++;try{const t=v.c.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,q?.03:.08);v.s.stop(t+(q?.15:.5))}catch(e){}};
 const vOpen=(f,bus)=>{const H=H2();if(!H)return null;const c=H.c();if(!c)return null;const b=H.buf(f);if(!b){H.want(f);EV.miss++;return null}
  const s=mkSrc(c,H,TY(),bus==='skill'),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(f);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
  s.playbackRate.value=rateT(TY(),C.rpm||TY().id);g.gain.value=0;s.connect(g);let pn=null,nd=g;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,bus));s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);
  s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};EV.v={s,g,pn,c,n:f,bus};EV.opn++;return EV.v};
 const band=()=>{const T=TY();return Math.max(0,Math.min(9,Math.round((C.rpm-T.id)/(T.rd-T.id)*9)))};
 const sndTick=now=>{try{const T=TY();
   if(!C.has||!C.eng||now<C.stU){if(EV.v&&(!C.eng||!C.has))vClose();if(EV.x&&(!C.eng||!C.has)){xStop(EV.x);EV.x=null}if(!C.eng&&EV.sent){EV.sent=0;EV.sb=-1;mp('crx')}C.rbT=0;return}revBeep(now);/* รอบ 228: เสียงเตือนถอยหลัง */
   const inC=!!C.on,f=inC?T.f[0]:T.f[1],bus=inC?'skill':'amb';let v=EV.v;if(v&&(v.n!==f||v.bus!==bus)){vClose(1);v=null}if(!v)v=vOpen(f,bus);
   if(v){const H=H2(),t=v.c.currentTime;v.s.playbackRate.setTargetAtTime(rateT(T,C.rpm),t,.05);let gg,pp=0;
    if(inC)gg=T.g[0]*(1+.3*C.wp)*(H?H.med():1);else{const q9=nearC(body())||[C.x,C.y],p=!indoor()&&typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(q9[0],q9[1],T.rx):null;/* รอบ 229: เสียงตามความยาวรถ */gg=p?T.g[1]*p.g:0;pp=p?Math.max(-.9,Math.min(.9,p.pan||0)):0}
    v.g.gain.setTargetAtTime(Math.min(1,gg),t,.1);if(v.pn)v.pn.pan.setTargetAtTime(pp,t,.1)}
   {const X9=XOF(T);if(v&&X9&&!inC&&!indoor()){const H=H2(),c=H&&H.c();if(c&&(!EV.x||EV.x.n!==X9[0])){xStop(EV.x,1);EV.x=xOpen(c,H,X9[0],'amb',T)}if(EV.x){const rq=rearOf(T,C.tr),p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(rq[0],rq[1],T.rx):null,t9=EV.x.c.currentTime;
    EV.x.s.playbackRate.setTargetAtTime(rateT(T,C.rpm)*X9[2],t9,.05);EV.x.g.gain.setTargetAtTime(p?Math.min(1,X9[1]*p.g):0,t9,.1);if(EV.x.pn)EV.x.pn.pan.setTargetAtTime(p?Math.max(-.9,Math.min(.9,p.pan||0)):0,t9,.1)}}else if(EV.x){xStop(EV.x,1);EV.x=null}}/* รอบ 230: เสียงท่อไอเสียที่ช่องท้ายรถ ได้ยินตอนอยู่นอกรถ */
   const bd=T.ml?crEnc(C.t,C.rpm):band();if((bd!==EV.sb&&now-EV.st>=250)||now-EV.st>=900){EV.sb=bd;EV.st=now;EV.sent=1;EV.tx++;mp('cr'+crEnc(C.t,C.rpm))}}catch(e){bad('เสียงเครื่องยนต์',e)}};
 /* ---------- เสียงเครื่องรถของผู้เล่นอื่น (รหัส cr คันและช่วงรอบ) ได้ยินตามระยะของขนาดรถ ทิศซ้ายขวา ช่อง pl ผ่านตัวกรองห้องโดยสารของเราเอง ---------- */
 const RXMAX=6,RV=new Map(),RX={rx:0,open:0,stop:0,err:0};
 const rxStop=(o,q)=>{const r=RV.get(o);if(!r)return;RV.delete(o);RX.stop++;xStop(r.x9,q);try{const t=r.c.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,q?.04:.15);r.s.stop(t+.8)}catch(e){}};
 const rxAll=()=>{Array.from(RV.keys()).forEach(o=>rxStop(o,1))};
 /* รอบ 229 (ผู้บงการสั่ง 13 ธ.ค. 2569 16:07 เจ้าของลงจากรถเดินไปไหน เสียงรถตามไปด้วย ให้เสียงติดอยู่ที่รถ ตามความยาวรถ แบบเกมต้นแบบที่เสียงรถทุกอย่างออกจากตัวรถ): ช่องของตัวรถที่ใกล้ผู้ฟังที่สุด ผู้ฟังยืนข้างท้ายรถได้ยินใกล้เท่ายืนข้างหน้ารถ */
 const nearC=cs=>{let b=null,bd=1e9;for(const q of cs){const d=(q[0]-S.x)*(q[0]-S.x)+(q[1]-S.y)*(q[1]-S.y);if(d<bd){bd=d;b=q}}return b};
 const rxPos=(r,o)=>{let x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;try{const ou=o&&typeof o.id==='string'?o.id.split('~')[0]:'',c=ou?RN.cars.get(ou):null;if(c&&c.s===0&&Array.isArray(c.cells)&&c.cells.length)/* เจ้าของลงจากรถแล้วเท่านั้น (นั่งอยู่ใช้ตำแหน่งเจ้าของซึ่งเป็นตำแหน่งรถเสมอ แถวรถจอดอาจยังไม่อัปเดต) */{const q=nearC(c.cells);if(q){x=q[0];y=q[1]}}}catch(e){}/* รถจอดอยู่ (เจ้าของลงแล้ว เครื่องติด) เสียงอยู่ที่ตัวรถ ไม่ตามเจ้าของ */const p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(x,y,r.T?r.T.rx:45):null;return p&&p.g>.02?p:null};
 const rxSet=(r,o,tc)=>{const p=rxPos(r,o);if(!p)return false;const t=r.c.currentTime;r.g.gain.setTargetAtTime(Math.min(1,r.T.g[1]*p.g*.9),t,tc||.2);if(r.pn)r.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,p.pan||0)),t,.2);
  if(r.x9){const q=rxRear(r,o);r.x9.g.gain.setTargetAtTime(q?Math.min(1,r.X9[1]*q.g*.9):0,t,tc||.2);if(r.x9.pn&&q)r.x9.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,q.pan||0)),t,.2)}return true};
 const rxEng=(o,cd,x,y)=>{try{if(!o||typeof o!=='object'||!inAny())return false;RX.rx++;o.vehT=Date.now();/* รอบ 224: เขานั่งรถอยู่ ตัวเล่นเสียงเท้าผู้เล่นอื่นของเกมหลักไม่เล่นเสียงเท้าให้เขา */
   const ou=typeof o.id==='string'?o.id.split('~')[0]:'';if(cd==='crp'){if(u9(ou))VEHP.set(ou,Date.now());return true}/* รอบ 224: รหัสผู้โดยสาร */
   if(RD.on&&ou&&ou===RD.o){rxStop(o,1);pvCode(cd);return true}/* รอบ 224: เครื่องของรถที่เรานั่งอยู่ ได้ยินจากในห้องโดยสาร ไม่ใช่จากข้างนอก */if(cd==='crx'){rxStop(o);return true}
   const q0=crDec(cd);if(!q0)return false;const T=q0[0];if(indoor()){rxStop(o,1);return false}
   let r=RV.get(o);if(r&&r.n!==T.f[1]){rxStop(o,1);r=null}if(r){r.x=x;r.y=y}
   if(!rxPos(r||{x,y,T},o)){if(r)rxStop(o);return false}
   if(!r){if(RV.size>=RXMAX)return false;const H=H2(),c=H&&H.c();if(!c)return false;const b=H.buf(T.f[1]);if(!b){H.want(T.f[1]);return false}
    const s=mkSrc(c,H,T,0),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(T.f[1]);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}g.gain.value=0;s.connect(g);let nd=g,pn=null;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,'pl'));
    s.playbackRate.value=1;s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};
    r={s,g,pn,c,T,n:T.f[1],x,y,t:0,X9:XOF(T),x9:null};RV.set(o,r);RX.open++}
   r.t=Date.now();r.b=q0[1];r.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*r.b/9),r.c.currentTime,.25);
   if(r.X9&&!r.x9){const H=H2();if(H)r.x9=xOpen(r.c,H,r.X9[0],'pl',r.T)}if(r.x9)r.x9.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*r.b/9)*r.X9[2],r.c.currentTime,.25);/* รอบ 230: เสียงท่อไอเสียของรถคนอื่น */rxSet(r,o,.25);return true}catch(e){RX.err++;bad('เสียงรถของผู้เล่นอื่น',e);return false}};
 const rxTick=now=>{if(!RV.size)return;if(!inAny()||indoor())return rxAll();RV.forEach((r,o)=>{if(now-r.t>3000||!rxSet(r,o,.25))rxStop(o)})};
 /* ---------- รอบ 262 (ผู้บงการสั่ง 21 ธ.ค. 2569 19:46 "เข้าไปนั่งรถคันเดียวกัน เสียงมันยังดังอยู่ข้างนอก" บั๊ก B262-01): ใครนั่งรถคันไหน
    เดิมเสียงของผู้เล่นอื่นทุกเสียงเข้าช่อง pl ซึ่งผ่านตัวกรองห้องโดยสาร คนที่นั่งรถคันเดียวกันทำท่าทางหรือพิมพ์ เราได้ยินทึบเหมือนอยู่นอกรถ และคนนอกรถได้ยินคนในรถเต็มเสียงเหมือนไม่มีตัวรถกั้น
    VR.same = คนที่นั่งรถคันเดียวกับเรา (รหัสผู้เล่น ไป เบาะ 0 คนขับ 1 ขึ้นไปผู้โดยสาร) VR.oth = คนที่นั่งอยู่ในรถคันอื่น (รหัส ไป ห้องโดยสาร cab ของรถคันนั้น) คำนวณใหม่ไม่ถี่กว่าทุก 0.5 วินาที
    vehRel(o,code) ตัวเล่นเสียงผู้เล่นอื่นของเกม (plAct ใน audio-engine.js) ถามผ่าน window.__MWVEH: {in:1,pan} = คนในรถคันเดียวกัน ได้ยินในห้องโดยสารเต็มเสียง ช่อง plv ไม่ผ่านตัวกรองเสียงข้างนอก (คนขับนั่งขวา เบาะหน้าข้างคนขับอยู่ซ้าย)
    {mu,lc} = เสียงตัวคนที่นั่งในรถคันอื่นลอดตัวรถออกมา เบาและทึบตามห้องโดยสารของรถคันนั้นตอนปิดกระจก / 0 = ปกติ
    เสียงของตัวรถ (รหัสขึ้นต้น mwrc mwrd ประตู แตร กระจก เติมน้ำมัน และเสียงเครื่อง cr) ไม่ทึบ เพราะดังที่ตัวรถข้างนอก ---------- */
 const VR={t:0,same:new Map(),oth:new Map(),my:-1,n:0,inN:0,muN:0,err:0},VBODY=/^(mwr[cd]|cr)/;
 const vrBuild=now=>{if(now-VR.t<500)return;VR.t=now;const same=new Map(),oth=new Map();let my=-1;
  try{if(inAny()){const me=myId(),sn=sNow();
    if(C.on&&C.has){my=0;PAX.L.forEach(r=>{if(r&&u9(r.u)&&r.u!==me)same.set(r.u,r.seat|0)})}
    else if(RD.on&&u9(RD.o)){my=Math.max(1,RD.seat|0);same.set(RD.o,0);const o=RN.cars.get(RD.o);if(o)seatsOf(o,RW.rows).forEach(r=>{if(r.u!==me)same.set(r.u,r.seat|0)})}
    RN.cars.forEach((o,u)=>{const T=CT[o.t];if(T&&o.s>=1&&u!==me&&!same.has(u))oth.set(u,T.cab)});
    RW.rows.forEach((v,u)=>{if(u===me||same.has(u)||oth.has(u))return;const r=rDec(u,v,sn);if(!r)return;const o=RN.cars.get(r.o);if(o&&o.s>=1&&o.t===r.t&&o.e>=r.e&&((o.ej|0)%100)===r.j&&CT[r.t])oth.set(u,CT[r.t].cab)})}}
  catch(e){VR.err++;bad('ใครนั่งรถคันไหน',e)}VR.same=same;VR.oth=oth;VR.my=my};
 const vehRel=(o,code)=>{try{if(!inAny()||!o||typeof o.id!=='string')return 0;const u=o.id.split('~')[0];if(!u9(u))return 0;vrBuild(Date.now());VR.n++;
   if(VR.my>=0&&VR.same.has(u)){const s=VR.same.get(u);VR.inN++;return{in:1,pan:VR.my===0&&s===1?-.4:(VR.my===1&&s===0?.4:0)}}
   const cb=VR.oth.get(u);if(cb&&!VBODY.test(String(code||''))){VR.muN++;return{mu:cb[0],lc:cb[1]}}return 0}catch(e){VR.err++;return 0}};
 /* ---------- เซฟ ---------- */
 const svPut=(force,big)=>{try{const ST=STM();if(!ST||!ST.has())return false;const now=Date.now();if(!force&&now-C.svT<2000)return false;C.svT=now;
   const fx=Math.round(Math.max(0,Math.min(TY().tank,C.f))*10),k=Math.round(Math.max(0,C.k));
   const pk=C.has&&!C.on&&Number.isFinite(C.pkT)&&C.pkT>0?Math.round(C.pkT):0;
   return !!ST.tx(d=>{if(C.has){d.crT=C.t+1;d.crE=Math.round(C.e);d.crX=C.x;d.crY=C.y;d.crD=C.h;d.crF=fx;d.crK=Math.min(1e12,k);d.crP=pk;d.crS=C.on?1:0}else{d.crT=0;d.crE=0;d.crX=0;d.crY=0;d.crD=0;d.crF=0;d.crK=0;d.crP=0;d.crS=0}},!!big)}catch(e){bad('บันทึกรถ',e);return false}};
 const svLoad=()=>{try{const ST=STM();if(!ST||!ST.has())return false;try{if(typeof ST.mig==='function')ST.mig()}catch(e){}/* รอบ 224 ตรวจแก้: ระบบรถอ่านเซฟก่อนระบบเซฟเติมช่องใหม่ เซฟรอบ 223 ที่สัญญาหมดตอนออฟไลน์ ธุรกรรมคืนรถไม่ผ่านเพราะยังไม่มีช่อง crS ขึ้นข้อผิดพลาด ธุรกรรมถูกยกเลิกทั้งชุด */C.ld=1;/* รอบ 223 ส่วนที่ 2: อ่านเซฟรถแล้ว ตัวส่งตำแหน่งรถเริ่มทำงาน */const t=ST.get('crT')|0;if(!t){if(C.has&&!C.on)drop();return false}
   const e=+ST.get('crE')||0,x=ST.get('crX')|0,y=ST.get('crY')|0,h=ST.get('crD')|0;if(!CT[t-1])return false;
   if(e<=sNow()){C.t=t-1;expire(1);return false}
   if(C.has&&C.t===t-1){if(!C.on&&!C.seatBk&&(ST.get('crS')|0)===1&&Math.max(Math.abs(S.x-C.x),Math.abs(S.y-C.y))<=SEATR)C.seatBk=Date.now();return true}/* รอบ 230: ตรวจการจองที่นั่งทุกครั้ง */C.has=1;C.t=t-1;C.e=e;C.x=x;C.y=y;C.h=[0,2,4,6].indexOf(h)>=0?h:0;C.tr=[[x,y,C.h]];C.pkT=Math.max(0,+ST.get('crP')||0);C.f=Math.min(TY().tank,(ST.get('crF')|0)/10);C.k=ST.get('crK')|0;C.on=0;C.eng=0;C.g=0;C.v=0;C.warn=0;
   if(!Wl(x,y)&&(!OWQ(x,y)||owSol(x,y))){const b=freeBay(TY(),1)||(()=>{const W0=Wd(),R=W0.RC;return [W0.X0+R.bay[0],W0.Y0+R.bay[1]]})();C.x=b[0];C.y=b[1];C.h=0;C.tr=[[C.x,C.y,0]];C.pkT=0}
   if(!C.pkT&&!lotHas(body()))C.pkT=Math.round(sNow());/* เซฟก่อนรอบ 223 ส่วนที่ 2 ไม่มีเวลาจอด เริ่มนับตอนนี้ */
   if((ST.get('crS')|0)===1&&Math.max(Math.abs(S.x-C.x),Math.abs(S.y-C.y))<=SEATR)C.seatBk=Date.now();/* รอบ 224: ตอนเซฟนั่งที่นั่งคนขับอยู่ หลุดหรือรีสตาร์ตแล้วกลับที่นั่งเดิม (ทำในรอบ tick ตอนพร้อม) */wantAll(C.t);ptSync();return true}catch(e){bad('อ่านเซฟรถ',e);return false}};
 /* ---------- ขึ้นลงรถ ---------- */
 const lock=ms=>{C.busyU=Date.now()+ms};
 const busy=()=>Date.now()<C.busyU;
 const otherOn=()=>{try{if(RD.on||MW.sys.ride&&MW.sys.ride.off9())return 'ลงจากรถก่อน';/* รอบ 224 */const b=BKS();if(b&&b.on&&b.on())return 'คุณกำลังขี่รถมอเตอร์ไซค์อยู่ ลงจากรถมอเตอร์ไซค์ก่อน กด Esc';const P9=MW.sys.phone;if(P9&&P9.riding&&P9.riding())return 'คุณนั่งวินมอเตอร์ไซค์อยู่';const L9=LFS(),bz=L9&&L9.busy?L9.busy():'';if(bz)return bz+' ลุกก่อน';return ''}catch(e){return ''}};
 const mount=()=>{try{if(!C.has){tell('ยังไม่ได้เช่ารถ',1);return false}if(C.on||busy())return false;if(!MW.inMw){const b9=owBusy();if(b9){tell(b9,1);return false}}/* รอบ 230 */
   if(indoor()){tell('อยู่ในอาคาร ออกไปข้างนอกก่อน',1);return false}const ob=otherOn();if(ob){tell(ob,1);return false}
   const d=dist();if(d>2){const dc=doorCell()||[C.x,C.y];tell(wid(C.x,C.y)!==wid(S.x,S.y)?'รถอยู่อีกโลก กด Backspace เรียก':'รถอยู่'+dirTxt(dc[0],dc[1]),1);return false}
   lock(900);C.doorN++;wantAll(C.t);{const D9=drOf(C.t);snd(D9[0],dg(D9[0]),55);mp(D9[2])}
   setTimeout(()=>{try{if(!C.has||C.on)return;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();walk=false;C.on=1;C.th=0;C.br=0;C.auto=0;C.v=0;C.pkT=0;C.stopT=Date.now();C.sit0=1;ptSync();cabSet(1);pl(drOf(C.t)[1],dg(drOf(C.t)[1]));mp(drOf(C.t)[3]);
     const T=TY();tell('ขึ้น'+SN(T)+(C.eng?' เครื่องติดอยู่':' เครื่องดับ')+(C.f<T.tank*.25?' น้ำมัน '+fuelPct()+' เปอร์เซ็นต์':'')+(C.hint?'':' กด 3 สตาร์ท วิธีขับอยู่ในคู่มือ กด U'),1);C.hint=1}catch(e){bad('ขึ้นรถ',e)}},450);return true}catch(e){bad('ขึ้นรถ',e);return false}};
 const getOff=(q,why)=>{try{if(!C.on)return false;const dc=doorCell();if(!dc){if(!q)tell('ประตูรถติดสิ่งกีดขวางทั้งสองข้าง ขับออกไปที่โล่งก่อนจึงลงได้',1);return false}
   if(C.v>.5){if(!q)tell('รถยังวิ่งอยู่ กดลูกศรลงเบรกให้หยุดก่อนจึงลงจากรถได้',1);return false}
   const pw9=q?'':parkWhy();if(pw9)C.pkNo++;C.pkHT=0;/* รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 ลงได้ทุกที่): ไม่ห้ามลงจากรถเพราะที่จอดแล้ว บอกเป็นคำเตือนตอนลง (เดิมรอบ 224 ห้ามลง) */
   C.on=0;C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.aeb=0;C.pkT=lotHas(body())?0:Math.round(sNow());svPut(1);posAllow();S.x=dc[0];S.y=dc[1];posNote();walk=false;cabSet(1);C.doorN++;
   {const D9=drOf(C.t);plAt(D9[0],dg(D9[0]),55);mp(D9[2]);setTimeout(()=>{plAt(D9[1],dg(D9[1]),55);mp(D9[3])},500)};ptSync();
   if(!q)tell((why?why+' ':'')+'ลงจากรถ'+(C.eng?' เครื่องยังติด':'')+(pw9?' '+pw9:''),1);return true}catch(e){bad('ลงจากรถ',e);return false}};
 /* ---------- เครื่อง เกียร์ แตร กระจก ---------- */
 /* รอบ 224: เตือนน้ำมันที่ 20 10 และ 5 ลิตรแบบเกมต้นแบบ (ถังเล็กเตือนเฉพาะระดับที่ต่ำกว่าครึ่งถัง) เติมแล้วเตือนใหม่ได้ ได้ยินเสียงเตือนน้ำมันของรถ */
 const fuelWarn=now=>{if(!C.on||!inDrv())return;/* รอบ 224 ตรวจแก้: เตือนเฉพาะตอนนั่งที่คนขับในโลกปัจจุบัน ระดับที่ผ่านไปตอนเจ้าไม่อยู่ บอกครั้งเดียวเมื่อกลับขึ้นนั่ง (เดิมลงจากรถทิ้งเครื่องติดแล้วไปโลกอื่น ยังได้ยินเตือนน้ำมันของรถ) */const T=TY(),FW=[20,10,5].filter(l=>l<T.tank*.5);FW.forEach((l,i)=>{if(C.f>l+1)C.fw&=~(1<<i)});let hit=-1;FW.forEach((l,i)=>{if(C.f<=l&&!(C.fw&(1<<i)))hit=i});if(hit<0)return;FW.forEach((l,i)=>{if(C.f<=l)C.fw|=1<<i});
  C.lowT=now;snd('r_lnclf_1',.6);const L=Math.max(0,C.f),km=Math.round(L/T.cons*100);tell('น้ำมันเหลือ '+fuelPct()+' เปอร์เซ็นต์ วิ่งได้ '+km+' กิโลเมตร',1)};
 const fuelPct=()=>Math.max(0,Math.min(100,Math.round(C.f/TY().tank*100)));
 const eng=()=>{if(!C.on||busy())return;const T=TY();
  if(C.eng){if(C.v>.5){tell('รถยังวิ่งอยู่ หยุดรถก่อนจึงดับเครื่อง',1);return}C.eng=0;C.th=0;C.auto=0;vClose();C.rpm=0;pl(T.f[4],T.g[4]);mp('mwrcp'+C.t);tell('ดับเครื่องแล้ว',1);svPut(1);return}
  if(C.f<=.05){tell('น้ำมันหมด '+cKey()+'โทรเรียกเติม',1);return}
  C.eng=1;C.stU=Date.now()+Math.max(300,(T.sd[0]-.35)*1000);C.rpm=T.id*1.5;wantAll(C.t);pl(T.f[2],T.g[2]);mp('mwrcs'+C.t);tell('สตาร์ทเครื่อง '+GN(C.g),1)};
 const gear=d=>{if(!C.on||busy())return;const T=TY();let g=C.g;
  if(d>0){if(g>=4){tell('เกียร์ 4 สูงสุดแล้ว เร็วสุด '+T.V[3]+' กิโลเมตรต่อชั่วโมง',1);return}if(g<0){if(C.v>.3){tell('รถยังถอยอยู่ หยุดก่อนจึงเปลี่ยนเกียร์',1);return}g=0}else g++}
  else{if(g<0){tell('อยู่เกียร์ถอยหลังแล้ว',1);return}if(g===0){if(C.v>.6){tell('หยุดรถก่อนเข้าเกียร์ถอยหลัง',1);return}g=-1}else{g--;if(g>0&&C.v*KMH>T.V[g-1]+1){tell('เร็วเกินไป '+GN(g)+'ได้ไม่เกิน '+T.V[g-1],1);return}}}
  C.auto=0;C.path=null;if(g===0||(g<0)!==(C.g<0))C.th=0;C.g=g;tell(GN(g)+(g>0?' เร็วสุด '+T.V[g-1]+' กิโลเมตรต่อชั่วโมง':g<0?' ถอยได้ไม่เกิน '+T.R+' กิโลเมตรต่อชั่วโมง':''),1)};
 const horn=()=>{if(!C.has||!C.on)return;const T=TY();if(!(HOOK.jg&&HOOK.jg.horn())){pl(T.hn,.85);mp(T.hp)}/* รอบ 312: แตรจากร้านหยก */C.hornN++};
 const winT=()=>{if(!C.on)return;const now=Date.now();if(now<C.wT){tell('กระจกกำลังเลื่อนอยู่',1);return}C.win=C.win?0:1;const f=C.win?'r_lncwd_1':'r_lncwu_1';C.wF=C.wp;C.wT0=now;
  let d=4000;try{const U=U9();if(U&&U.KN&&U.KN.dur&&U.KN.dur[f])d=Math.round(U.KN.dur[f]*1000)}catch(e){}C.wT=now+d;C.wD=d;pl(f,.55);mp(C.win?'mwrcwd':'mwrcwu');C.winN++;
  tell(C.win?'เปิดกระจก เสียงข้างนอกดังเข้ามา':'ปิดกระจก ในรถเงียบลง',1)};
 const winTick=now=>{const tg=C.win?1:0;if(now>=C.wT){C.wp=tg;return}const k=Math.max(0,Math.min(1,(now-(C.wT0||now))/(C.wD||4000)));C.wp=C.wF+(tg-C.wF)*k};
 const dash=()=>{if(!C.has)return;const T=TY(),L=Math.max(0,C.f),rng=Math.round(L/T.cons*100);
  tell(GN(C.g)+' '+kmh(C.v)+' กิโลเมตรต่อชั่วโมง น้ำมัน '+fuelPct()+' เปอร์เซ็นต์'+(C.eng?'':' เครื่องดับ')+' '+leftTxt(),1)};
 const leftTxt=()=>{const ms=Math.max(0,C.e-sNow()),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000);return 'เวลาเช่าเหลือ '+(h?h+' ชั่วโมง ':'')+m+' นาที'};
 /* ---------- คันเร่ง เบรก เลี้ยว เปลี่ยนเลน ---------- */
 const thr=()=>{if(!C.on||busy())return;/* รอบ 224 ตรวจแก้: ลูกศรขึ้นกดค้าง ตัวรับปุ่มของเกมเรียกซ้ำทุกจังหวะ สองข้อความนี้บอกได้ครั้งเดียวต่อ 2.5 วินาที แยกนาฬิกากัน (เดิมพูดซ้ำราว 30 ครั้งต่อวินาที) */if(!C.eng){const n8=Date.now();if(n8-C.neS>2500){C.neS=n8;tell('เครื่องยังไม่ติด กด 3 สตาร์ทก่อน',1)}return}if(Date.now()<C.stU){const n8=Date.now();if(n8-C.nsS>2500){C.nsS=n8;tell('เครื่องกำลังติด รอสักครู่',1)}return}
  if(C.g===0){C.rvU=Date.now()+600;if(Date.now()-(C.rvS||0)>2500){C.rvS=Date.now();tell('เกียร์ว่าง รถไม่วิ่ง',1)}return}
  /* รอบ 224: รถหยุดอยู่และช่องถัดไปติดของ เหยียบคันเร่งแล้วไม่ไป บอกทุก 2.5 วินาที (ตัวกดค้างของเกมเรียกซ้ำทุกจังหวะ เดิมพูดเหยียบคันเร่งซ้ำรัวและรถขยับไปมาหน้าสิ่งกีดขวาง) */
  if(C.v<=.05){let fa=freeAhead(1,C.g<0);if(fa[1]&&fa[0]===0&&fa[2]){yAsk(fa[2],nxtCells(C.g<0,1),Date.now());if(!YD.u)fa=freeAhead(1,C.g<0)}/* รอบ 227: รถในจราจรขวางอยู่ กดคันเร่งค้าง 1.2 วินาที รถคันนั้นหลบให้แล้วไปต่อ */
   if(fa[1]&&fa[0]===0){C.th=0;const n9=Date.now();if(n9-(C.blkS||0)>2500){C.blkS=n9;tell((C.g<0?'ข้างหลังติด':'ข้างหน้าติด')+fa[1]+(fa[2]?' กดคันเร่งค้างให้หลบ':''),1)}return}}
  C.auto=0;C.path=null;const was=C.th;C.th=1;C.br=0;if(!was&&Date.now()-(C.aebH||0)>3000)tell((C.g<0?'ถอยหลังไปทาง'+DIRN[(C.h+4)%8]:'เหยียบคันเร่ง ไปทาง'+DIRN[C.h])+' '+GN(C.g),1)};/* รอบ 224: เบรกฉุกเฉินเพิ่งปล่อยคันเร่ง กดค้างอยู่ไม่พูดซ้ำ */
 const brake=q=>{const was=C.th||C.auto||C.v>.3;C.th=0;C.auto=0;C.path=null;C.br=1;if(!q)tell(was?'เบรก':'รถจอดอยู่',1)};
 const turnOk=d=>{const T=TY(),nh=(C.h+(d>0?2:6))%8;const nb=bodyOf(C.x,C.y,nh,C.tr,T);const w=fitWhy(nb);return [nh,w]};
 /* รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 11:13 รถถอยหลังต้องเลี้ยวได้): เกียร์ถอยหลังกดซ้ายหรือขวา ท้ายรถหันไปทางซ้ายหรือขวาของคนขับ หัวรถอยู่ที่เดิม ถอยต่อแล้วรถไปทางที่ท้ายรถหัน หัวรถหันกลับด้านกัน
    (หันเหนืออยู่ ถอยเลี้ยวซ้าย ท้ายรถหันไปทางตะวันตก ถอยต่อแล้วหัวรถหันไปทางตะวันออก) ส่วนท้ายของรถต้องมีที่ว่าง ติดรถในจราจร รถคันนั้นหลบให้ (เดิมบอกว่าถอยแล้วเลี้ยวไม่ได้) */
 const rvTr=d=>{const T=TY(),rd=(C.h+(d>0?2:6))%8,nh=(rd+4)%8,o=[[C.x,C.y,C.h]];for(let k=1;k<T.L-T.fr;k++)o.push([C.x-DXF[nh]*k,C.y-DYF[nh]*k,nh]);return {rd,nh,tr:o}};
 const rvTurn=d=>{const T=TY(),q=rvTr(d),nb=bodyOf(C.x,C.y,C.h,q.tr,T);let w=fitWhy(nb),yh='';for(let i9=0;i9<3&&w&&FU;i9++){const u9=FU;if(!yNow(u9,nb,1))break;yh=yTh(u9)+'หลบให้ ';w=fitWhy(nb)}
  if(w){tell('เลี้ยว'+(d>0?'ขวา':'ซ้าย')+'ไม่ได้ ท้ายติด'+w,1);return}C.tr=q.tr;C.turnN++;C.rvTN=(C.rvTN|0)+1;blk(.75);tell(yh+'ถอยเลี้ยว'+(d>0?'ขวา':'ซ้าย')+' หัวรถหันไปทาง'+DIRN[q.nh],1);ptSync()};
 const turn=d=>{if(!C.on||busy())return;const T=TY();if(C.g<0)return rvTurn(d);
  if(C.v*KMH>T.tv)return lane(d);let r=turnOk(d),yh='';for(let i9=0;i9<3&&r[1]&&FU;i9++){const u9=FU;if(!yNow(u9,bodyOf(C.x,C.y,r[0],C.tr,T),1))break;yh=yTh(u9)+'หลบให้ ';r=turnOk(d)}/* รอบ 227: เลี้ยวติดรถในจราจร รถคันนั้นหลบให้ทันที */if(r[1]){tell('เลี้ยว'+(d>0?'ขวา':'ซ้าย')+'ไม่ได้ ติด'+r[1],1);return}
  C.h=r[0];if(C.tr.length)C.tr[0]=[C.x,C.y,C.h];S.f=C.h;C.turnN++;blk(.75);tell(yh+'เลี้ยว'+(d>0?'ขวา':'ซ้าย')+' หันไปทาง'+DIRN[C.h],1);ptSync()};
 const lane=d=>{if(!C.on||busy())return;if(C.v<.8){tell('เปลี่ยนเลนได้ตอนรถวิ่งอยู่ ตอนจอดใช้ซ้ายขวาเลี้ยว',1);return}
  const s=d>0?1:-1,dx=RX9(C.h)*s,dy=RY9(C.h)*s,ntr=C.tr.map(q=>[q[0]+dx,q[1]+dy,q[2]]);const nb=bodyOf(C.x+dx,C.y+dy,C.h,ntr,TY());let w=fitWhy(nb),yh='';for(let i9=0;i9<3&&w&&FU;i9++){const u9=FU;if(!yNow(u9,nb,1))break;yh=yTh(u9)+'หลบให้ ';w=fitWhy(nb)}/* รอบ 227: เปลี่ยนเลนติดรถในจราจร รถคันนั้นหลบให้ทันที */
  if(w){tell('เปลี่ยนเลนไป'+(d>0?'ขวา':'ซ้าย')+'ไม่ได้ ติด'+w,1);return}posAllow();C.x+=dx;C.y+=dy;C.tr=ntr;S.x=C.x;S.y=C.y;posNote();C.laneN++;blk(.68);tell(yh+'เปลี่ยนเลนไป'+(d>0?'ขวา':'ซ้าย')+' 1 ช่อง',1)};
 /* ---------- ฟิสิกส์ ---------- */
 const Vg=g=>{const T=TY();return g<0?T.R/KMH:g>0?T.V[g-1]/KMH:0};
 /* แรงขับ: เกียร์ต่ำแรงบิดคูณมาก (ลดตามอัตราทด V1 ต่อ Vg) จำกัดด้วยกำลังเครื่อง (P ÷ มวล ÷ ความเร็ว) ลบแรงต้านล้อและลม ถึงความเร็วสูงสุดของเกียร์แล้วตัดรอบ เร่งต่อไม่ได้ */
 const resOf=(v,T)=>.15+.6*T.cd*v*v/T.kg;
 const accT=(T,v,g)=>{if(g===0)return 0;const vm=g<0?T.R/KMH:T.V[g-1]/KMH;if(!(vm>0)||v>=vm)return 0;const tq=g<0?T.a0*.6:T.a0*T.V[0]/T.V[g-1],pw=T.P*850/(T.kg*Math.max(v,2));return Math.max(0,Math.min(tq,pw)-resOf(v,T))};
 const accOf=(v,g)=>accT(TY(),v,g);
 const rpmTg=now=>{const T=TY();if(!C.eng)return 0;if(now<C.stU)return T.id*1.4;const rv=(C.rvU||0)>now;if(C.g===0)return rv?T.rd*.85:T.id;
  const vm=Vg(C.g),r=T.id+(T.rd-T.id)*Math.min(1.05,C.v/Math.max(.1,vm));return C.th&&C.v<vm*.25?Math.max(r,T.id*1.8):r};
 /* มองทางข้างหน้า (หรือข้างหลังตอนถอย) นับช่องที่ขอบหน้ารถยังเลื่อนไปได้ก่อนเจอสิ่งกีดขวาง จำกัด K ช่อง */
 /* รอบ 362: รถถึงจุดต่อถนนก่อนถึงของที่ขวางในก้าวที่ k ไหม ถึงก่อนแปลว่าไปโผล่อีกฝั่ง ของนั้นไม่ขวาง ใช้ทั้งตัวเบรกและตัวเตือนล่วงหน้า */
 const lkPast=k=>{const D9=MW.sys.dist,W=TY().W;if(D9&&D9.lkAt)for(let s=1;s<=k;s++)if(D9.lkAt(C.x+DXF[C.h]*s,C.y+DYF[C.h]*s,C.h,0,0,W))return true;return false};
 const freeAhead=(K,rev)=>{const T=TY();if(rev){const tr=trail(T,C.tr),q=tr[tr.length-1];for(let k=1;k<=K;k++){const bx=q[0]-DXF[q[2]]*k,by=q[1]-DYF[q[2]]*k;for(let j=0;j<T.W;j++){const w=cellWhy(bx-RX9(q[2])*j,by-RY9(q[2])*j,k<=12);if(w)return [k-1,w,LU]}}return [K,'',null]}
  for(let k=1;k<=K;k++){const bx=C.x+DXF[C.h]*(T.fr+k),by=C.y+DYF[C.h]*(T.fr+k);for(let j=0;j<T.W;j++){const w=cellWhy(bx-RX9(C.h)*j,by-RY9(C.h)*j,k<=40);if(w)return lkPast(k)?[K,'',null]:[k-1,w,LU]}}return [K,'',null]};
 /* รอบ 356: หัวรถถึงจุดต่อถนน ทั้งคันไปโผล่ที่ปลายถนนอีกฝั่ง ขับต่อได้เลย ความเร็วเดิม ผู้โดยสารตามไปด้วย (rideTick) ปลายทางมีรถขวางให้หยุดรอ */
 const hopTo=(k,T)=>{const tr=[[k.x,k.y,k.h]],W0=Gv(k.x,k.y);if(!W0)return 'สุดเขตย่าน';for(const c of bodyOf(k.x,k.y,k.h,tr,T)){const p=W0.loc(c[0],c[1]);if(!p||!W0.carL(p[0],p[1])||occWhy(c[0],c[1])||MKB.size&&mkSol(c[0],c[1]))return 'ปลายถนนฝั่งโน้นมีรถหรือสิ่งของขวาง'}
  const g9=C.auto?C.goal:null;C.x=k.x;C.y=k.y;C.h=k.h;C.tr=tr;C.auto=0;C.path=null;posAllow();S.x=k.x;S.y=k.y;S.f=k.h;posNote();walk=false;C.steps++;C.hop=(C.hop|0)+1;ptSync();svPut(1);tell('เข้าสู่'+k.n);
  if(g9){const r=way(g9);if(r&&r.p.length){C.path=r.p;C.pi=0;C.prv=0;C.auto=1;C.goal=g9;C.w0=0}else{C.br=1;C.th=0;tell('ไปต่อไม่ได้ ไม่มีถนนไปที่นั่น จอดรถแล้ว',1)}}return ''};/* รอบ 362: ขับอัตโนมัติข้ามแผนที่ ไปต่อเองจนถึงที่หมาย */
 /* รอบ 362: ที่หมายอยู่คนละแผนที่ ขับชิดซ้ายไปสุดถนนของขานี้ (dist.lkWay) ต่อเส้นเลยปลายถนนไป 12 ก้าวให้รถไม่ชะลอ พอข้ามแล้ว hopTo หาเส้นทางของขาถัดไป */
 const zid=(x,y)=>{const z=zoneAt(x,y);return z?z.id:''};
 const way=g=>{const it=wayG(g,0);for(;;){const r=it.next();if(r.done)return r.value}};
 function* wayG(g,sl){const D9=MW.sys.dist,a=zid(C.x,C.y),b=zid(g.x,g.y);if(a===b||owCar()||!D9||!D9.lkWay)return yield* rteG(g.x,g.y,null,sl);const L=D9.lkWay(a,b);if(!L||!L.length)return null;const e=L[0],T=TY(),c=D9.lkLane(e,T.W),dx=D9.DXL[e.h],dy=D9.DYL[e.h],at=q=>(q[0]-e.x)*dx+(q[1]-e.y)*dy;let r=at([C.x,C.y])>=-12&&C.h===e.h?{p:[],rv:0}:yield* rteG(c[0],c[1],null,sl);if(!r)return null;if(r.rst)return r;const q=(r.p.length?r.p[r.p.length-1]:[C.x,C.y]).slice(),v=dx?q[1]-e.y:q[0]-e.x;if(v<-e.w||v>=e.w||at(q)>=0)return null;const P=r.p.slice();while(at(q)<12){q[0]+=dx;q[1]+=dy;P.push(q.slice())}P.lk=[e.x,e.y,e.z];return {p:P,rv:r.rv,far:0,pk:1,hop:L.length}}
 /* รอบ 378 (งาน 36 B378-06 กฎเหล็กข้อ 46): ขับอัตโนมัติหาเส้นทางเป็นช่วงละไม่เกิน 12 มิลลิวินาที หน้าเกมไม่ค้าง ค้นสั้นได้คำตอบทันทีเหมือนเดิม ค้นยาวรถชะลอจอดรอ (ไม่ขับตามทางเก่า) รถขยับระหว่างค้นแล้วค้นใหม่จากที่เดิมล่าสุด ผู้เล่นกดขับเอง เบรก หรือลงรถ = เลิกค้น */
 const FW={k:0,on:0,n:0,multi:0,max:0,ms:0,SL:12};
 const findW=(g,xb,done)=>{const k=++FW.k,t0=Date.now();let it=null,p0=null,tr9=0,said=0;FW.on=0;FW.n++;const start=()=>{p0=[C.x,C.y,C.h];it=xb?rteG(g.x,g.y,xb,FW.SL):wayG(g,FW.SL)};
  const run=()=>{if(FW.k!==k)return;if(FW.on&&(!C.on||!C.auto)){FW.on=0;FW.k++;return}const t=performance.now();let r;try{r=it.next()}catch(e){bad('หาเส้นทางรถ',e);r={done:true,value:null}}FW.max=Math.max(FW.max,performance.now()-t);
   if(!r.done){if(!FW.on){FW.on=1;FW.w9=Date.now();FW.multi++;C.auto=1;C.path=null;C.goal=g;C.th=0;if(C.v>.05)C.br=1}if(!said&&Date.now()-t0>800){said=1;tell('กำลังหาทาง',1)}setTimeout(run,4);return}
   if((r.value&&r.value.rst)||FW.on&&(C.x!==p0[0]||C.y!==p0[1]||C.h!==p0[2])&&tr9<8){tr9++;start();setTimeout(run,4);return}if(FW.on){FW.on=0;C.br=0;FW.ms=Date.now()-t0}done(r.value)};start();run()};
 /* รอบ 364: ขับข้ามเส้นแบ่งย่านบนถนนที่ต่อกันจริง บอกชื่อย่าน ขับอัตโนมัติหาทางของขาถัดไป */
 const cross=()=>{const z=zoneAt(C.x,C.y);C.hop=(C.hop|0)+1;ptSync();svPut(1);tell('เข้าสู่'+znS(z));if(!C.auto||!C.goal)return;findW(C.goal,null,r=>{if(r&&r.p.length){C.path=r.p;C.pi=0;C.prv=0}else{C.auto=0;C.path=null;C.br=1;C.th=0;tell('ไปต่อไม่ได้ ไม่มีถนนไปที่นั่น จอดรถแล้ว',1)}})};
 const stepOne=rev=>{const W0=owCar()?null:Gv(C.x,C.y),h0=C.hop|0,w=stepOn(rev);if(!w&&W0&&!owCar()&&(C.hop|0)===h0&&Gv(C.x,C.y)!==W0)cross();return w};
 const stepOn=rev=>{const T=TY();if(!rev){const nx=C.x+DXF[C.h],ny=C.y+DYF[C.h],lk=MW.sys.dist&&MW.sys.dist.lkAt?MW.sys.dist.lkAt(nx,ny,C.h,T.L+1,0,T.W):null;if(lk)return hopTo(lk,T);const ntr=[[nx,ny,C.h]].concat(C.tr).slice(0,T.L-T.fr+1);const w=fitWhy(bodyOf(nx,ny,C.h,ntr,T));if(w)return w;
   posAllow();C.x=nx;C.y=ny;C.tr=ntr;S.x=nx;S.y=ny;posNote();C.steps++;return ''}
  const tr=trail(T,C.tr),q=tr[1]||[C.x-DXF[C.h],C.y-DYF[C.h],C.h];const ntr=tr.slice(1);const w=fitWhy(bodyOf(q[0],q[1],q[2],ntr,T));if(w)return w;
  posAllow();C.x=q[0];C.y=q[1];C.h=q[2];C.tr=ntr;S.x=C.x;S.y=C.y;S.f=C.h;posNote();C.steps++;return ''};
 /* ---------- ขับอัตโนมัติ: หาเส้นทางบนกริดเฉพาะช่องที่รถคันนี้ผ่านได้ ขับชิดซ้ายตามทิศของถนนเลียบเมือง ---------- */
 /* ตัวหาเส้นทางคิดต้นทุนการเลี้ยว (ไดก์สตราบนสถานะ ช่อง x ทิศ 4 ทิศ ก้าวตรง 1 เลี้ยว 90 องศา TURN) ได้ทางตรงเลี้ยวน้อยแบบคนขับจริง ไม่ซิกแซก
    ช่องบนเส้นทางต้องมีที่ว่างรอบตัวกว้างพอกับตัวรถ (กว้างรถ ลบ 1 ช่องทุกด้าน) ขับชิดซ้ายแบบไทยบนถนนเลียบเมือง (ฝั่งเหนือไปตะวันออก ฝั่งใต้ไปตะวันตก) */
 const TURN=12,RQ={n:0,ms:0};
 /* รอบ 378 (งาน 36 B378-06 กฎเหล็กข้อ 46): ตารางของตัวหาเส้นทางเป็นแถวตัวเลขที่ใช้ซ้ำได้ (เดิมเป็น Map ทุกชั้น ค้นเต็มเพดานหน้าเกมค้าง 0.66 วินาทีบนเครื่องทดสอบ) ลำดับการค้นและคำตอบเหมือนเดิมทุกช่อง ค้นเกินเวลาที่ให้แล้วพักไปทำต่อจังหวะหน้า (routeG) */
 const RB={n:0,D:null,P:null,ok:null,sc:null,hc:new Float64Array(4096),hk:new Int32Array(4096)},rBuf=m=>{if(RB.n!==m){RB.n=m;RB.D=new Int32Array(m*4);RB.P=new Int32Array(m*4);RB.ok=new Int8Array(m);RB.sc=new Int16Array(m*4)}RB.D.fill(-1);RB.ok.fill(0);RB.sc.fill(0);return RB};
 /* รอบ 378 เมืองหลวง: ทิศที่รถวิ่งได้ของทุกช่องถนนในเมืองที่มีถนน 8 ช่องทาง (จากกราฟถนนของเมือง จำไว้กับแผนที่) d บิตทิศ ตะวันออก 2 ฯลฯ  i เลขช่องทาง ทางแยกเป็น 0 */
 const wdOf=W0=>{try{const C9=MW.sys.city,G=C9&&C9.rgZ&&W0.ZID&&W0.ZID!=='mw1'?C9.rgZ(W0.ZID):null;if(!G||!G.cap)return null;if(W0.wd9&&W0.wd9.G===G)return W0.wd9;const N=W0.N,d=new Uint8Array(N*N),i=new Uint8Array(N*N),c=new Uint8Array(N*N);G.order.forEach((id,n)=>{const L=G.lane[id],b=1<<(L.dx===1?1:L.dx===-1?3:L.dy===1?2:0),x0=Math.max(0,Math.ceil(L.band[0])),y0=Math.max(0,Math.ceil(L.band[1])),x1=Math.min(N-1,Math.floor(L.band[2])),y1=Math.min(N-1,Math.floor(L.band[3]));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=y*N+x;d[k]|=b;if(!c[k]){c[k]=1;i[k]=n%250+1}else if(Math.abs(L.dx?y-L.ay:x-L.ax)<=1)i[k]=n%250+1}});return W0.wd9={G,d,i}}catch(e){bad('ทิศของช่องถนน',e);return null}};
 const route=(gx,gy,xb)=>{const g=routeG(gx,gy,xb,0);for(;;){const r=g.next();if(r.done)return r.value}};
 function* routeG(gx,gy,xb,sl){try{let t0=Date.now(),tS=t0;const W0=Gv(C.x,C.y)||Wd(),N=W0.N,T=TY(),rr=T.W-1,p0=W0.loc(C.x,C.y),pg=W0.loc(gx,gy);if(!p0||!pg)return null;const RD=W0.RD,T9=W0.T,DD=[0,2,4,6];
   /* รอบ 224 (รถไปได้ทุกที่): ค้นแบบ A* บนสถานะ ช่อง x ทิศ ระยะแมนฮัตตันถึงที่หมายเป็นตัวประมาณ (ไม่เกินต้นทุนจริง จึงได้ทางที่ถูกที่สุด)
      ต้นทุนต่อก้าวตามพื้น ถนนและทางรถ 1 ลาน 2 หญ้าหรือกรวด 3 ทางเดินในสวน 4 ทางเท้า 10 ห่างทั้งต้นทางและปลายทางเกิน 80 ก้าวบวก 8 (ไม่ตัดผ่านลานหรือสวนเพื่อลัดทาง ยังไปได้ถ้าไม่มีถนน)
      ช่องที่มีสิ่งของหรือคนประจำจุดนอกผิวถนนห้ามทับ จบที่ช่องห่างที่หมายไม่เกิน 30 ก้าวที่จอดแล้วลงจากรถได้ (ตัวรถตรงตามทิศที่มาถึง ไม่ทับทางเท้า ทางม้าลาย ไม่ใกล้ประตู จุดบริการ ประตูมิติ)
      ต้นทุนปิดท้าย 5 ต่อก้าวที่ห่างที่หมาย (ขับบนลาน หญ้า หรือทางเดินในสวนเข้าใกล้ที่หมายคุ้มกว่าจอดไกล ขับยาวบนทางเท้าไม่คุ้ม) ไม่มีที่จอดที่ลงได้เลย ใช้ช่องที่ใกล้ที่สุดที่ไปถึง แล้วบอกคนขับ */
   const gL=(l,t)=>l>=0&&t>=0&&l<N&&t<N&&(W0.carL(l,t)||(!bldK().has(W0.tileL(l,t))&&(Math.abs(l-p0[0])+Math.abs(t-p0[1])<=12||Math.abs(l-pg[0])+Math.abs(t-pg[1])<=30)));/* รอบ 229: ทะลุกำแพง รั้ว พุ่มไม้ ฯลฯ ได้ช่วงใกล้จุดเริ่ม 12 ก้าว (ข้างหน้าติดกำแพงขับทะลุออกได้) และใกล้ที่หมาย 30 ก้าว นอกนั้นตามทางรถ (ทะลุได้ทั้งแผนที่ ตัวค้นหาขยายเกิน 600,000 สถานะ) ยกเว้นอาคารและห้องเสมอ */const PB=new Set();if(Array.isArray(xb))xb.forEach(c=>{const p=Array.isArray(c)?W0.loc(c[0],c[1]):null;if(p)PB.add(p[1]*N+p[0])});/* รอบ 227: ช่องที่ติดอยู่ตอนขับอัตโนมัติ หาทางอ้อม */
   const PN=new Set();if(Array.isArray(W))for(const w of W){if(!w||!w.mw&&!(w.mk&&w.mk[2]==='n')/* รอบ 362: คนที่สร้างเพิ่มไม่มีช่อง mw (B362-03) */||!w.npc||w.crv||w.npc==='mwrcf'||w.z!==W0.ZID||!Number.isFinite(w.x)||!Number.isFinite(w.y))continue;const p=W0.loc(w.x,w.y);if(!p)continue;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const l=p[0]+a,t=p[1]+b;if(l>=0&&t>=0&&l<N&&t<N)PN.add(t*N+l)}}
   const PT=[W0.PORTAL,W0.ARR].filter(q=>Array.isArray(q)),DOORK=k=>k===T9.DOOR||k===T9.SDOOR||k===T9.GATE;
   const farE=(l,t)=>Math.max(Math.abs(l-p0[0]),Math.abs(t-p0[1]))>80&&Math.max(Math.abs(l-pg[0]),Math.abs(t-pg[1]))>80;
   const stepC=(l,t)=>{if(W0.roadL(l,t))return 1;const k=W0.tileL(l,t);return (k===T9.PLAZA?2:(k===T9.GRASS||k===T9.GRAVEL)?3:k===T9.PATH?4:10)+(farE(l,t)?8:0)};
   /* รอบ 227: ต้นทุนต่อก้าวคิดทั้งความกว้างของตัวรถ (เดิมคิดช่องเดียว รถวิ่งเกยทางเท้าข้างถนนแล้วถูกจำกัด 15) วิ่งทับรอยต่อช่องซ้ายกับช่องขวาของถนนเลียบเมืองบวก 3 ขับอัตโนมัติจึงวิ่งกลางช่อง ไม่ขวางรถสองช่อง */
   const WD=wdOf(W0),LB=WD?[-9,-9]:[(RD.w0+RD.w1)>>1,(RD.e0+RD.e1)>>1],B9=rBuf(N*N),scC=B9.sc;B9.run=(B9.run|0)+1;const run9=B9.run;const stepB=(l,t,h)=>{const key=(t*N+l)*4+(h>>1);let v=scC[key],p9=0;if(v)return v-1;v=0;for(let j=0;j<T.W;j++){const a=l-RX9(h)*j,b=t-RY9(h)*j;let q=stepC(a,b);if((h===2||h===6)&&(b===LB[0]||b===LB[1])&&W0.roadL(a,b))q+=3;if(WD&&a>=0&&b>=0&&a<N&&b<N){const k9=b*N+a,w=WD.d[k9],b9=h>>1;if(w&&!(w>>b9&1)&&(w>>(b9^2)&1))q+=7;/* ย้อนศร แพงกว่าอ้อมไปจุดกลับรถ */else if(w>>b9&1){const i9=WD.i[k9];if(j&&i9&&p9&&i9!==p9)q+=2;/* คร่อมสองช่องทาง */p9=i9}}if(q>v)v=q}scC[key]=v+1;return v};
   const okC=B9.ok;const ok=(l,t)=>{const k=t*N+l;let v=okC[k]===1;if(!okC[k]){v=true;for(let a=-rr;a<=rr&&v;a++)for(let b=-rr;b<=rr;b++){if(!gL(l+a,t+b)||PB.has((t+b)*N+l+a)){v=false;break}}okC[k]=v?1:2}return v};
   const pkC=new Map();const parkOk=(cell,d)=>{const key=cell*4+d;let v=pkC.get(key);if(v!==undefined)return v;v=true;const l=cell%N,t=(cell-l)/N,h=DD[d],x=W0.X0+l,y=W0.Y0+t;
     for(const c of bodyOf(x,y,h,[[x,y,h]],T)){const p=W0.loc(c[0],c[1]);if(!p||!W0.carL(p[0],p[1])){v=false;break}const k=W0.tileL(p[0],p[1]);if(k===T9.SIDE||k===T9.CROSS||PN.has(p[1]*N+p[0])||PT.some(q=>Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]))<=4)){v=false;break}
      let dr=false;for(let b=-2;b<=2&&!dr;b++)for(let a=-2;a<=2;a++){if(DOORK(W0.tileL(p[0]+a,p[1]+b))){dr=true;break}}if(dr){v=false;break}}
     pkC.set(key,v);return v};
   /* รอบ 308 (B308-03): ที่หมายเป็นตู้จ่ายน้ำมัน ต้องจบที่ช่องที่เติมได้จริง หน้ารถห่างตู้ไม่เกิน 3 ช่อง เกณฑ์เดียวกับ pumpNear เดิมเลือกจากต้นทุนอย่างเดียว บางจุดเริ่มรถจอดห่าง 4 ช่อง เติมไม่ได้  ไม่มีช่องแบบนั้นเลยจึงใช้ช่องที่ใกล้ที่สุดตามเดิม */
   const PMP=(()=>{const B=rcB(gx,gy);return !!B&&B.R.pump.some(p=>B.ox+p[0]===gx&&B.oy+p[1]===gy)})(),pmpOk=(cell,d)=>{if(!PMP)return true;const l=cell%N,t=(cell-l)/N,h=DD[d];for(let i=0;i<=T.fr;i++)for(let j=0;j<T.W;j++)if(Math.max(Math.abs(W0.X0+l+DXF[h]*i-RX9(h)*j-gx),Math.abs(W0.Y0+t+DYF[h]*i-RY9(h)*j-gy))<=3)return true;return false};
   const cand=cell=>{const l=cell%N,t=(cell-l)/N;return Math.max(Math.abs(l-pg[0]),Math.abs(t-pg[1]))<=30&&ok(l,t)},term=cell=>{const l=cell%N,t=(cell-l)/N;return 5*Math.hypot(l-pg[0],t-pg[1])};
   const si=p0[1]*N+p0[0],D=B9.D,P=B9.P;let hc=B9.hc,hk=B9.hk,hn=0;
   const push=(k,c)=>{if(hn>=hc.length){const a=new Float64Array(hn*2),b=new Int32Array(hn*2);a.set(hc);b.set(hk);B9.hc=hc=a;B9.hk=hk=b}let i=hn++;while(i>0){const q=(i-1)>>1;if(hc[q]<=c)break;hc[i]=hc[q];hk[i]=hk[q];i=q}hc[i]=c;hk[i]=k};
   let pc=0,pk9=0;const pop=()=>{pc=hc[0];pk9=hk[0];hn--;if(hn>0){const c=hc[hn],k=hk[hn];let i=0;for(;;){const a=2*i+1,b=a+1;let m=i,v=c;if(a<hn&&hc[a]<v){m=a;v=hc[a]}if(b<hn&&hc[b]<v)m=b;if(m===i)break;hc[i]=hc[m];hk[i]=hk[m];i=m}hc[i]=c;hk[i]=k}};
   const hh=k=>{const cl=k>>2,cx=cl%N;return Math.abs(cx-pg[0])+Math.abs((cl-cx)/N-pg[1])};
   const rel=(k,c,f)=>{const o=D[k];if(o>=0&&o<=c)return;D[k]=c;P[k]=f;push(k,c+hh(k))};
   const h0=DD.indexOf(C.h);rel(si*4+(h0<0?0:h0),0,-1);let hit=-1,n=0,fb=-1,fbv=1e18,fz=-1,fzd=1e18;
   /* รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 11:13 ข้างหน้าติดรั้วให้ถอยออกแล้วเลี้ยวแล้วตรงไป): ถอยตามแนวตัวรถจากจุดเริ่มได้ไม่เกิน 10 ช่อง (ต้นทุนเปลี่ยนเกียร์ 6 บวกช่องละ 4) ตัวรถทั้งคันต้องอยู่บนพื้นที่รถผ่านได้ทุกช่อง
      หมุนหัวรถที่ช่องไหนต้องมีที่ว่างหน้ารถตามทิศใหม่ (เดิมไม่ตรวจ จุดเริ่มที่จอดชิดของหมุนไม่ได้ รถติดอยู่กับที่) */
   const RVK=new Set(),RVN=10;{const nd=T.L-T.fr+RVN,o=C.tr.slice(0,nd).map(q=>q.slice());if(!o.length)o.push([C.x,C.y,C.h]);while(o.length<nd){const q=o[o.length-1];o.push([q[0]-DXF[q[2]],q[1]-DYF[q[2]],q[2]])}let pk=si*4+(h0<0?0:h0);
    for(let k=1;k<=RVN;k++){const q=o[k],dk=DD.indexOf(q[2]),p=W0.loc(q[0],q[1]);if(dk<0||!p)break;if(!bodyOf(q[0],q[1],q[2],o.slice(k),T).every(c=>{const z=W0.loc(c[0],c[1]);return !!z&&gL(z[0],z[1])&&!PB.has(z[1]*N+z[0])}))break;
     const key=(p[1]*N+p[0])*4+dk,c0=6+4*k,od=D[key];if(od<0||od>c0){rel(key,c0,pk);RVK.add(key)}pk=key}}
   const rotOK=(l,t,h)=>{for(let i=0;i<=T.fr;i++)for(let j=0;j<T.W;j++){const a=l+DXF[h]*i-RX9(h)*j,b=t+DYF[h]*i-RY9(h)*j;if(!gL(a,b)||PB.has(b*N+a))return false}return true};
   while(hn&&n<600000){pop();n++;if(sl&&(n&1023)===0&&Date.now()-tS>=sl){yield n;if(B9.run!==run9)return {rst:1,p:[]};/* มีการค้นอื่นใช้ตารางไปแล้ว เริ่มค้นใหม่ */tS=Date.now()}const k=pk9,qc=pc;if(k<0){hit=-k-1;break}/* ช่องปิดท้าย (จอดได้) ถูกที่สุดแล้ว */const c=D[k];if(c<0||qc!==c+hh(k))continue;const cell=k>>2,d=k&3;{const cx0=cell%N,dz=Math.hypot(cx0-pg[0],(cell-cx0)/N-pg[1]);if(dz<fzd){fzd=dz;fz=k}}/* รอบ 227: ช่องที่ไปถึงได้ใกล้ที่หมายที่สุด (ที่หมายอยู่ในอาคารหรือหลังรั้ว รถไปจอดใกล้สุดได้เสมอ ไปได้ทุกที่) */
    if(fb>=0&&qc>fbv+150)break;/* ไม่มีที่จอดที่ลงได้ในราคาใกล้เคียง ใช้ช่องที่ใกล้ที่สุด */
    {const f=P[k];if(!(f>=0&&(f>>2)===cell)&&cand(cell)){const tv=c+term(cell);if(pmpOk(cell,d)&&parkOk(cell,d))push(-k-1,tv);else if(tv<fbv){fbv=tv;fb=k}}}/* หมุนอยู่กับที่ช่องสุดท้ายรถไม่ได้หมุนจริง นับเฉพาะทิศที่ขับมาถึง */
    const cx=cell%N,cy=(cell-cx)/N,h=DD[d];
    if(!((cy>=RD.w0&&cy<=RD.w1&&h===6)||(cy>=RD.e0&&cy<=RD.e1&&h===2))){const nx=cx+DXF[h],ny=cy+DYF[h];if(nx>=0&&ny>=0&&nx<N&&ny<N){const ni=ny*N+nx;if(ok(nx,ny)||(cell===si&&gL(nx,ny)))rel(ni*4+d,c+stepB(nx,ny,h),k)}}
    if(rotOK(cx,cy,DD[(d+1)&3]))rel(cell*4+((d+1)&3),c+TURN,k);if(rotOK(cx,cy,DD[(d+3)&3]))rel(cell*4+((d+3)&3),c+TURN,k)}
   const pk=hit>=0?1:0;if(hit<0)hit=fb;if(hit<0&&fz>=0&&(fz>>2)!==si)hit=fz;
   RQ.n++;RQ.ms=Date.now()-t0;RQ.nodes=n;if(hit<0)return null;const o=[],fl=[];let k=hit,g9=0;while(k>=0&&g9++<N*N*4){const cell=k>>2;if(P[k]!==-1){const w=[W0.X0+cell%N,W0.Y0+Math.floor(cell/N)];const L=o[o.length-1];if(!L||L[0]!==w[0]||L[1]!==w[1]){o.push(w);fl.push(RVK.has(k)?1:0)}}k=D[k]<0?-1:P[k]}fl.reverse();let rv=0;while(rv<fl.length&&fl[rv])rv++;/* รอบ 227: จำนวนช่องแรกที่ถอย */
   const hc9=hit>>2,hl=hc9%N;o.reverse();return {p:o,far:Math.round(Math.hypot(hl-pg[0],(hc9-hl)/N-pg[1])),pk,rv}}catch(e){bad('หาเส้นทางรถ',e);return null}}
 const autoGo=g=>{if(!C.on)return false;if(!C.eng){tell('สตาร์ทเครื่องก่อน กด 3',1);return false}let ok9=true;findW(g,null,r=>{ok9=autoSet(g,r)});return ok9};
 const autoSet=(g,r)=>{
  if(!r||!r.p.length){if(C.auto&&!C.path)C.auto=0;tell('รถไปไม่ถึง ไม่มีถนนไปที่นั่น',1);return false}
  C.path=r.p;C.pi=0;C.auto=1;C.th=0;C.br=0;C.goal=g;C.w0=0;C.abN=0;C.abT=0;C.prv=r.rv|0;if(C.g<=0)C.g=1;
  if(r.hop){tell('ขับไป'+(g.n?String(g.n).replace(/ \(.*$/,''):'ที่หมาย')+' ข้าม '+r.hop+' แผนที่'+(r.rv?' ถอยออกก่อน':''),1);return true}
  tell('ขับไป'+(g.n?String(g.n).replace(/ \(.*$/,''):'ที่หมาย')+' '+nf(r.p.length)+' เมตร'+(r.rv?' ถอยออกก่อน':'')+(r.far>2?' จอดห่าง '+r.far+' ก้าว':'')+(r.pk?'':' ที่หมายไม่มีที่จอด'),1);return true};
 const autoCtl=(now,dt)=>{const T=TY(),P=C.path;if(!P){C.auto=0;return}
  /* รอบ 362 (B362-05): จุดต่อที่กำลังไปถูกถอนระหว่างขับ หาทางใหม่ ไม่มีแล้วจอดบนถนน เดิมขับเลยปลายถนนแล้วบอกว่าถึงที่หมาย */
  if(P.lk&&!MW.sys.dist.lkAll().some(k=>k.E.some(q=>q.x===P.lk[0]&&q.y===P.lk[1]&&q.z===P.lk[2]))){findW(C.goal,null,r=>{if(!r||!r.p.length){C.auto=0;C.path=null;C.th=0;C.br=1;C.prv=0;tell('ถนนไปที่นั่นปิดแล้ว จอดรถแล้ว',1);return}C.path=r.p;C.pi=0;C.prv=r.rv|0});return}
  while(C.pi<P.length&&P[C.pi][0]===C.x&&P[C.pi][1]===C.y){C.pi++;if(C.prv>0)C.prv--}
  if(C.pi>=P.length){C.auto=0;C.path=null;C.th=0;C.br=1;C.prv=0;if(C.g<0)C.g=1;tell('ถึง'+(C.goal&&C.goal.n?' '+String(C.goal.n).replace(/ \(.*$/,''):'ที่หมาย')+'แล้ว จอดรถ เครื่องยังติดอยู่ กด Esc ลงจากรถ',1);return}
  const nx=P[C.pi],dx=nx[0]-C.x,dy=nx[1]-C.y;if(Math.abs(dx)+Math.abs(dy)!==1){findW(C.goal,null,r=>{if(!r||!r.p.length){C.auto=0;C.path=null;C.br=1;tell('หลุดเส้นทางและหาทางใหม่ไม่ได้ จอดรถแล้ว',1);return}C.path=r.p;C.pi=0;C.prv=r.rv|0});return}
  /* รอบ 227: ช่วงถอยออก (ช่องถัดไปคือช่องตามแนวท้ายรถ) เข้าเกียร์ถอยตอนรถหยุด ถอยช้า 6 กิโลเมตรต่อชั่วโมง ถอยครบแล้วหยุด เข้าเกียร์ 1 เลี้ยวแล้วไปต่อ */
  if(C.prv>0){const tb=trail(T,C.tr)[1]||[C.x-DXF[C.h],C.y-DYF[C.h]];if(nx[0]===tb[0]&&nx[1]===tb[1]){if(C.g>=0){C.th=0;if(C.v>.05){C.br=1;return}C.g=-1}const vr=6/KMH;if(C.v<vr-.2){C.th=1;C.br=0}else{C.th=0;if(C.v>vr+.3)C.acc=-2}return}C.prv=0}
  if(C.g<0){C.th=0;if(C.v>.05){C.br=1;return}C.g=1}
  let d=0;for(let i=0;i<8;i++)if(DXF[i]===dx&&DYF[i]===dy)d=i;
  let st=0;for(let i=C.pi;i<P.length;i++){const a=i?P[i-1]:[C.x,C.y],b=P[i];if(b[0]-a[0]!==DXF[d]||b[1]-a[1]!==DYF[d])break;st++}
  const left=P.length-C.pi;
  let vT=T.V[3]/KMH;/* รอบ 230: ขับอัตโนมัติไม่จำกัดความเร็ว ชะลอก่อนเลี้ยวและก่อนถึงตามแรงเบรกจริง */const vt=Math.min(T.tv,15)/KMH;
  if(st<left)vT=Math.min(vT,Math.sqrt(vt*vt+2*2.5*Math.max(0,st-1)));vT=Math.min(vT,Math.sqrt(2*2.5*Math.max(0,left-1))+.6);
  /* รอบ 378: ไฟแดงข้างหน้าในเมืองที่มีไฟ ขับอัตโนมัติหยุดหลังเส้น เขียวแล้วไปต่อเอง (ไฟดวงเดียวกับรถคันอื่น) */{const S9=MW.sys.sgnl,a9=S9&&S9.redAt?S9.redAt(C.x,C.y,C.h,T.fr,90):null;if(a9&&(a9.c==='r'||a9.c==='y'&&a9.d>C.v*C.v/(2*3.5)+1)){vT=Math.min(vT,a9.d<2?0:Math.sqrt(2*2.5*(a9.d-1.5)));C.w0=0;if(a9.d<2&&C.v<.6){C.th=0;C.br=1;return}}}
  if(d!==C.h){if(C.v*KMH<=T.tv+.5&&C.v<=vt+.3){const nb9=bodyOf(C.x,C.y,d,C.tr,T),r=fitWhy(nb9);if(!r){C.h=d;if(C.tr.length)C.tr[0]=[C.x,C.y,d];S.f=d;blk(.6);C.w0=0}else{C.th=0;C.br=1;if(!C.w0)C.w0=now;if(FU)yAsk(FU,nb9,now);else aBlk(now,nb9)}}/* รอบ 227: เลี้ยวสำเร็จล้างนาฬิการอ (เดิมค้างไว้ ขับอัตโนมัติหยุดเองใน 20 วินาทีทั้งที่วิ่งได้) ติดรถในจราจรขอให้หลบ ติดอย่างอื่นหาทางอ้อม */else{C.th=0;C.acc=-3}return}
  let g=4;for(let i=1;i<=4;i++){if(T.V[i-1]/KMH*.92>=vT){g=i;break}}if(C.g!==g&&!(g<C.g&&C.v*KMH>T.V[g-1]))C.g=g;
  if(C.v<vT-.3){C.th=1;C.br=0}else if(C.v>vT+.4){C.th=0;C.acc=-Math.min(6,(C.v-vT)*2+1)}else C.th=0;
  if(C.w0&&now-C.w0>20000){C.auto=0;C.path=null;C.br=1;C.w0=0;tell('ทางไม่ว่าง จอดรถแล้ว',1)}};
 /* ---------- ลูปหลัก ทุก 50 มิลลิวินาที ---------- */
 const drive=()=>{try{const now=Date.now(),dt=C.T?Math.min(.25,Math.max(0,(now-C.T)/1000)):.05;C.T=now;rTick(now);/* รอบ 224: ผู้โดยสาร */{const Y9=TYR();if(Y9)Y9.tick(now)}/* รอบ 335: เสียงล้อรถของคนอื่นและรถที่เรานั่ง */
   if(!C.has){sndTick(now);if(now-(C.rxT||0)>=250){C.rxT=now;EAR.at(rxTick,now)}return}
   winTick(now);
   if(C.on&&(!inDrv()||indoor())){C.v=0;getOff(1);if(C.on){C.on=0;cabSet(1);pkSet();ptSync()}}
   if(C.on&&owCar()&&(S.x!==C.x||S.y!==C.y||!!owBusy())){C.v=0;C.on=0;C.th=0;C.auto=0;C.path=null;cabSet(1);pkSet();ptSync();svPut(1)}/* รอบ 230: นอกโลกปัจจุบัน เจ้าถูกพาออกจากที่นั่ง (ตาย เคลื่อนย้าย เหาะ ทัณฑ์) รถจอดอยู่ที่เดิม ไม่ดึงเจ้ากลับมาที่รถ */
   if(C.on&&walk&&goal){const g=goal;walk=false;if(g&&Number.isFinite(g.x)&&Number.isFinite(g.y))autoGo(g)}
   const T=TY();
   /* น้ำมัน: เดินเบาตามชั่วโมง วิ่งตามระยะทาง */
   if(C.eng&&now>=C.stU){C.f-=T.idl*dt/3600;if(C.f<=0){C.f=0;C.eng=0;C.th=0;C.auto=0;vClose();if(C.on)tell('น้ำมันหมด เครื่องดับ '+cKey()+'โทรเรียกเติม',1)}/* รอบ 224 ตรวจแก้: ลงจากรถทิ้งเครื่องติดไว้ น้ำมันหมดตอนเจ้าไม่ได้นั่งอยู่ ไม่พูด (กด 3 ตอนกลับขึ้นรถ เกมบอกว่าน้ำมันหมด) */
    else fuelWarn(now)}/* รอบ 224: เตือนที่ 20 10 5 ลิตร แบบเกมต้นแบบ */
   /* หมดเวลาเช่า */
   const ms=C.e-sNow();if(ms<=0){if(C.on&&C.v>.3){C.auto=0;C.th=0;C.br=1;if(!C.ex){C.ex=1;tell('หมดเวลาเช่าแล้ว ชะลอจอดรถก่อน บริษัทจะรับรถคืน',1)}}else expire(0)}
   else{const W9=[[60000,4,'อีก 1 นาที'],[600000,2,'อีก 10 นาที'],[3600000,1,'อีก 1 ชั่วโมง']];const a=W9.find(q=>ms<=q[0]);if(a&&!(C.warn&a[1])){W9.forEach(q=>{if(ms<=q[0])C.warn|=q[1]});if(MW.inMw||C.on)tell('ค่าเช่ารถจะหมดใน'+a[2]+' '+cKey()+'ต่อสัญญา',1)}}/* รอบ 324: นั่งขับอยู่โลกไหนก็เตือน */
   if(!C.has)return;
   /* ควบคุม */
   C.acc=0;let br=0;const vB9=C.v;/* รอบ 228: ความเร็วก่อนเบรกของจังหวะนี้ (ลมเบรกรถบรรทุก) */
   if(C.on){if(typeof mode!=='undefined'&&mode!=='play'&&C.v>.2){br=8;C.th=0}
    if(C.auto&&mode==='play'&&!FW.on)autoCtl(now,dt);
    if(!C.eng&&C.th)C.th=0}
   let a=0;const vm=Vg(C.g);
   if(C.th&&C.eng&&now>=C.stU&&C.g!==0){a=accOf(C.v,C.g)}
   else a=-(resOf(C.v,T)+(C.eng&&C.g!==0?.5:0));
   if(C.g!==0&&C.v>vm+.2&&C.eng)a=Math.min(a,-1.5);
   C.cap=0;/* รอบ 230 (ผู้บงการสั่ง 16:55 "ให้มันวิ่งไม่จำกัดความเร็ว"): ไม่จำกัดความเร็วตามพื้นแล้ว เร็วสุดตามเกียร์และกำลังเครื่องของรถคันนั้น */
   if(C.br){br=Math.max(br,T.ab);if(C.v<=.05){C.br=0;C.v=0}}
   if(C.acc<0)br=Math.max(br,-C.acc);
   /* ระบบเบรกฉุกเฉินอัตโนมัติ */
   if(C.on&&C.v>.05){const rev=C.g<0,K=Math.min(300,Math.ceil(C.v*C.v/(2*Math.min(T.ab,7))+3));const fa=freeAhead(K,rev);const D=fa[0]+.45-(C.prog||0);/* ไม่เจออะไรในระยะมอง (ยาวกว่าระยะเบรกเสมอ) = ทางว่าง ไม่เบรก */
    const vl=leadV(fa[2],rev);/* รอบ 227: รถในจราจรข้างหน้าวิ่งไปทางเดียวกัน ตามด้วยความเร็วของคันหน้า เว้นระยะ 2 เมตร ไม่เบรกฉุกเฉินจนหยุด (เดิมนับเป็นของที่จอดนิ่ง หยุดทุกครั้งที่ตามรถ) */
    if(!fa[1]){}else if(D<=.05&&vl>.3){C.v=Math.min(C.v,vl);C.prog=0}else if(D<=.05){C.v=0;C.prog=0;C.th=0;C.aebH=now;br=Math.max(br,T.ab);if(C.auto){if(fa[2])yAsk(fa[2],nxtCells(rev,1),now);else aBlk(now,nxtCells(rev,1))}/* รอบ 224: หยุดแล้วต้องหยุดจริงในจังหวะนี้ (เดิมอัตราเร่งที่คิดไว้ก่อนยังบวกความเร็วกลับ รถคืบต่อและเบรกฉุกเฉินซ้ำทุก 2.5 วินาที) */if(!C.auto)C.br=0;if(now-C.aebT>2500){C.aebT=now;C.aebN++;fxB();tell('เบรกฉุกเฉินอัตโนมัติ หยุดแล้ว ข้างหน้าติด'+fa[1],1)}}
    else{const need=(C.v*C.v-vl*vl)/(2*Math.max(.15,D-.2-(vl>.3?2:0)));if(need>Math.max(br,.4)&&need>1.2){br=Math.max(br,Math.min(12,need*1.05));C.th=0;C.aebH=now;if(need>T.ab*.8&&now-C.aebT>2500){C.aebT=now;C.aebN++;if(C.v>5)fxB();tell('เบรกฉุกเฉินอัตโนมัติ ข้างหน้ามี'+fa[1]+' ห่าง '+Math.max(1,Math.round(D))+' เมตร',1)}}}}
   if(br>0)a=-br;
   if(C.on&&br>=4&&C.v*KMH>=30&&now-(C.skT||0)>2500)fxB();/* รอบ 228: เบรกแรงตอนวิ่งตั้งแต่ 30 กิโลเมตรต่อชั่วโมง (เหยียบเบรก เบรกฉุกเฉิน ขับอัตโนมัติ) ยางลาก คนรอบตัวได้ยิน เบรกฉุกเฉินเล่นไปแล้วในจังหวะนี้ไม่ซ้ำ */
   C.v=Math.max(0,C.v+a*dt);if(C.g!==0&&C.v>vm*1.25)C.v=vm*1.25;if(!C.on&&C.v>0){C.v=Math.max(0,C.v-6*dt)}
   /* เดินหน้าทีละช่อง */
   if(C.v>0){C.prog=(C.prog||0)+C.v*dt;let n=0;while(C.prog>=1&&n<8){const w=stepOne(C.g<0);n++;if(w){const vl9=FU?leadV(FU,C.g<0):0;if(vl9>.3){C.v=Math.min(C.v,vl9);C.prog=0;break}/* รอบ 227: คันหน้าวิ่งไปทางเดียวกัน ตามไป ไม่หยุด */C.v=0;C.prog=0;C.th=0;if(C.auto){if(FU)yAsk(FU,nxtCells(C.g<0,1),now);else aBlk(now,nxtCells(C.g<0,1))}if(now-C.aebT>2500){C.aebT=now;tell('หยุดรถแล้ว ข้างหน้าติด'+w,1)}break}C.prog-=1;C.k+=1;tyC(n-1);if(C.eng)C.f-=T.cons/100000}
    if(n)ptSync()}else C.prog=0;    brkAir(now,vB9,T);/* รอบ 228 */
   /* รอบเครื่อง */
   const tg=rpmTg(now);C.rpm+=(tg-C.rpm)*(1-Math.exp(-(tg>C.rpm?(C.g===0?4.5:6):3)*dt));if(!Number.isFinite(C.rpm))C.rpm=T.id;
   sndTick(now);{const Y9=TYR();if(Y9)Y9.ownTick(now,br)}/* รอบ 335: เสียงล้อรถของเรา */if(now-(C.rxT||0)>=250){C.rxT=now;EAR.at(rxTick,now)}
   if(C.on){cabSet();warnTick(now);surfTick(now);aheadTick(now);if(C.v>0||C.th)svPut(0);if(C.v>.05||C.th||C.auto){C.stopT=0;C.sit0=0}else if(!C.stopT)C.stopT=now}}catch(e){bad('ขับรถ',e)}};
 /* รอบ 335: เสียงล้อรถตามพื้น (tyreSystem.js) TYR = ระบบเสียงล้อ tyC = รถเลื่อนไปหนึ่งช่องแล้ว บอกช่องของเพลาหลังตามทางที่ผ่านมาจริง */
  const TYR=()=>MW.sys.tyre||null,tyC=i=>{const Y9=TYR();if(!Y9)return;const T=TY(),q=trail(T,C.tr);Y9.ownStep(q[Math.min(q.length-1,Y9.axr(T))],i)};
  const fxB=()=>{C.skT=Date.now();C.skN=(C.skN|0)+1;try{const Y9=TYR();if(!(Y9&&Y9.ownSkid(C.v))){const A=AUS();if(A&&A.fx)A.fx('mwtbrk',0,.55)}}catch(e){}mp('mwrcbk')};/* รอบ 335: ยางลากตามพื้นและความเร็วจนรถหยุด เสียงยังไม่มา ใช้ยางลากเดิมครั้งเดียว *//* รอบ 228: คนรอบตัวได้ยินยางลากด้วย (รหัส mwrcbk ระยะ 90 ก้าว เท่ายางลากของรถในจราจร) */
 /* ---------- รอบ 228 (ผู้บงการสั่ง 13 ธ.ค. 2569 12:03 "ให้มีเสียงไฟถอย" "เสียงเบรคทั้ง 3 อย่างนี้ให้คนอื่นได้ยินด้วย") ---------- */
 /* เสียงเตือนถอยหลัง (ไฟถอยมีเสียง): เครื่องติด นั่งที่คนขับ อยู่เกียร์ถอยหลัง ดังทุก 1 วินาทีตั้งแต่เข้าเกียร์จนออกจากเกียร์ คนรอบตัวได้ยิน (รหัส mwrcrv ระยะ 40 ก้าว) เปิดกระจกได้ยินดังขึ้น */
 const revBeep=now=>{if(!(C.on&&C.g<0)){C.rbT=0;return}if(now-(C.rbT||0)<1000)return;C.rbT=now;C.rbN=(C.rbN|0)+1;pl('r_mwrevb_1',C.win?.5:.35);mp('mwrcrv')};
 /* ลมเบรกรถบรรทุกหกล้อ: รถหยุดหลังวิ่งเร็วสุดตั้งแต่ 10 กิโลเมตรต่อชั่วโมง เครื่องติด ดังฟู่ครั้งเดียว ห่างกันอย่างน้อย 4 วินาที คนรอบตัวได้ยิน (รหัส mwrcab ระยะ 60 ก้าว) v0 ความเร็วก่อนคิดเบรกของจังหวะนี้ */
 const brkAir=(now,v0,T)=>{C.vpk=Math.max(C.vpk||0,v0,C.v);if(!(v0>.05&&C.v<=.05))return;const pk=C.vpk;C.vpk=0;if(T&&/^(trk|bus|rig|dmp)$/.test(T.k)&&C.on&&C.eng&&pk*KMH>=10&&now-(C.arT||0)>=4000){C.arT=now;C.arN=(C.arN|0)+1;snd('r_mwair_1',.55,60);mp('mwrcab')}};
 /* ลำดับข่าว F5: ระบบรถเลื่อนข่าวรอบ 223 หรือ 224 ขึ้น (ข่าวรอบ 222 ส่วนย่อยที่ลงทีหลังได้เลขชนข่าวรอบ 223) ข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน ด้วยตัวซ่อมของแต่ละรอบเอง (b_news225 au_news226 rc_news227 rc_news228 และรอบต่อไป) ไม่คิดเลขข่าวแทน
    เดิมรอลูปถัดไป ข่าวรอบ 224 ได้เลขเท่าข่าวรอบ 225 ชั่วขณะตอนเริ่มเกม กฎ b_news225 ฟ้องเป็นพักๆ เลขข่าวหลังเลื่อนเท่าเดิม ข่าวที่ผู้เล่นอ่านแล้วไม่กลับมาเป็นข่าวใหม่ */
 const NUP=/_news2(2[5-9]|[3-9]\d)$/;
 const newsUp=()=>{let n=0;for(let k=0;k<4;k++){let f=0;MW.G.forEach(r=>{if(!r||!NUP.test(r.id)||typeof r.fix!=='function')return;let ok=true;try{ok=!!r.ok()}catch(e){ok=true}if(ok)return;try{r.fix();f++;n++}catch(e){bad('ลำดับข่าว '+r.id,e)}});if(!f)break}C.nuN=(C.nuN|0)+n;return n};
 /* ตัวตรวจรอบ 228: เสียงเตือนถอยหลังดังตามจังหวะ และรหัสเสียงที่คนรอบตัวต้องได้ยินลงทะเบียนครบ (แตรทุกคันใช้รหัส hp ของคันนั้น) */
 const SND228=['mwrcrv','mwrcbk','mwrcab','mwthorn','mwbkhn1','mwbkhn2'];
 const snd228=()=>{const o=[];try{const now=Date.now();if(C.on&&C.eng&&C.g<0&&now>=C.stU&&C.rbT>0&&now-(C.T||0)<500&&now-C.rbT>3000&&(typeof document==='undefined'||document.visibilityState!=='hidden'))o.push('เสียงเตือนถอยหลังหยุดดังทั้งที่อยู่เกียร์ถอยหลัง');
   const U=U9();if(U&&U.PLA&&Array.isArray(U.ACTREG))SND228.concat(CT.map(t=>t.hp)).forEach(c=>{const L=U.PLA[c];if(!Array.isArray(L)||!L.length||!U.ACTREG.includes(c))o.push('คนรอบตัวไม่ได้ยินรหัส '+c)});
   if(U&&U.KN&&U.KN.pack&&U.KN.url&&!U.KN.url.r_mwrevb_1&&!(U.KN.bytes&&U.KN.bytes.r_mwrevb_1))o.push('ไม่มีไฟล์เสียงเตือนถอยหลัง')}catch(e){o.push('ตรวจเสียงรอบ 228 ไม่ได้')}return o};
 /* ---------- รอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 10:18 รถไปไหนไม่ได้ ติดยาวเป็นหางว่าว ต้องให้รถบนถนนหลบเรา ทั้งขับเอง ขับอัตโนมัติ) ---------- */
 /* ความเร็วของรถในจราจรตามทิศที่รถของเจ้ากำลังไป (ถอยใช้ทิศถอย) เฉพาะคันที่วิ่งไปทางเดียวกัน */
 const leadV=(u,rev)=>{if(!u||!(u.v>0))return 0;const s=rev?-1:1,c=((u.hx||0)*DXF[C.h]+(u.hy||0)*DYF[C.h])*s;return c>.7?u.v*c:0};
 /* ช่องที่รถของเจ้าจะเข้าไปถัดไป 2 แถว (ข้างหน้า หรือข้างหลังตอนถอย) เริ่มที่แถว k0 */
 const nxtCells=(rev,k0)=>{const T=TY(),o=[];k0=Math.max(1,k0|0);if(rev){const tr=trail(T,C.tr),q=tr[tr.length-1];for(let k=k0;k<=k0+1;k++)for(let j=0;j<T.W;j++)o.push([q[0]-DXF[q[2]]*k-RX9(q[2])*j,q[1]-DYF[q[2]]*k-RY9(q[2])*j]);return o}
  for(let k=k0;k<=k0+1;k++)for(let j=0;j<T.W;j++)o.push([C.x+DXF[C.h]*(T.fr+k)-RX9(C.h)*j,C.y+DYF[C.h]*(T.fr+k)-RY9(C.h)*j]);return o};
 /* รถในจราจรคันเดิมขวางรถของเจ้าอยู่ และเจ้ายังพยายามไปต่อ (กดคันเร่งค้าง หรือขับอัตโนมัติ) ครบ 1.2 วินาที รถคันนั้นหลบให้ (เปลี่ยนช่อง ถอย หรือขับเลี่ยงออกไป) เลี้ยวหรือเปลี่ยนเลนติด หลบให้ทันที */
 const YD={u:null,t0:0,t:0};
 const yTh=u=>u&&u.P&&u.P.th?u.P.th:'รถคันนั้น';
 const yTxt=(th,how)=>th+(how==='lane'?'เปลี่ยนช่องหลบให้แล้ว':how==='back'?'ถอยหลบให้แล้ว':'ขับเลี่ยงออกไปแล้ว')+' ไปต่อได้';
 const yNow=(u,cs,q)=>{try{const TF=TFS();if(!u||!TF||typeof TF.yieldTo!=='function')return '';const how=TF.yieldTo(u,cs);if(how){C.yN=(C.yN|0)+1;YD.u=null;YD.t0=0;if(!q)tell(yTxt(yTh(u),how),1)}return how}catch(e){bad('รถหลบให้',e);return ''}};
 const yAsk=(u,cs,now)=>{if(!u)return;if(YD.u!==u||now-YD.t>600){YD.u=u;YD.t0=now}YD.t=now;if(now-YD.t0>=1200)yNow(u,cs)};
 /* ขับอัตโนมัติติดสิ่งที่ไม่ใช่รถในจราจร (คนยืน รถที่จอดอยู่ สิ่งของ) ต่อเนื่อง 3 วินาที หาเส้นทางใหม่อ้อมช่องที่ติด ได้ไม่เกิน 4 ครั้งต่อการขับหนึ่งครั้ง */
 const AR227=['ทางข้างหน้าติด หาเส้นทางใหม่อ้อมไปแล้ว','ทางไปที่หมายติดหลายครั้ง จอดรถแล้ว กด M เลือกที่หมายใหม่ หรือขับเองด้วยลูกศร','ทางข้างหน้าติดและหาทางอ้อมไม่ได้ จอดรถแล้ว ขับเองด้วยลูกศร หรือรอแล้วกด M เลือกที่หมายใหม่'];
 const aBlk=(now,cs)=>{if(!C.auto||!C.goal)return;if(!C.abT||now-(C.abL||0)>800)C.abT=now;C.abL=now;if(now-C.abT<3000)return;C.abT=now;C.abN=(C.abN|0)+1;
  if(C.abN>4){C.auto=0;C.path=null;C.br=1;tell(AR227[1],1);return}
  findW(C.goal,cs||[],r=>{if(r&&r.p.length){C.path=r.p;C.pi=0;C.w0=0;C.prv=r.rv|0;tell(AR227[0],1)}else{C.auto=0;C.path=null;C.br=1;tell(AR227[2],1)}})};
 /* เตือนความเร็วตามกฎหมาย (ในเมือง 80 กิโลเมตรต่อชั่วโมง ในหมู่บ้าน 30) และขับย้อนศรบนถนนเลียบเมือง */
 const warnTick=now=>{try{const W0=Gv(C.x,C.y),p=W0&&W0.loc(C.x,C.y);if(!p||(W0!==Wd()&&!W0.rdOk))return;const RD=W0.RD;/* รอบ 246: เฉพาะย่านที่มีถนนเลียบเมืองแบบเดียวกัน *//* รอบ 230: ไม่เตือนความเร็วตามกฎหมายแล้ว (ไม่จำกัดความเร็ว) เหลือเตือนขับย้อนศร */
   if(C.v>1&&C.g>0&&((p[1]>=RD.w0&&p[1]<=RD.w1&&C.h===6)||(p[1]>=RD.e0&&p[1]<=RD.e1&&C.h===2))&&now-C.wrongT>12000){C.wrongT=now;tell('ขับย้อนศร ฝั่งนี้รถวิ่งไปทาง'+(C.h===6?'ตะวันออก':'ตะวันตก')+' ประเทศไทยขับชิดซ้าย',1)}}catch(e){}};
 /* ---------- เช่า ต่อสัญญา คืนรถ หมดเวลา ---------- */
 const spawn=(t,b)=>{C.t=t;C.x=b[0];C.y=b[1];C.pkT=0;C.h=0;C.tr=[[C.x,C.y,0]];C.g=0;C.v=0;C.on=0;C.eng=0;C.win=0;C.wp=0;C.f=CT[t].tank;C.k=0;C.warn=0;C.ex=0;C.has=1;wantAll(t);ptSync()};
 /* รอบ 294 สิทธิ์ขับรถฟรีจากร้านหยก: ไม่เสียค่าเช่า สัญญายาวถึงวันหมดสิทธิ์ (ไม่เกิน MAXD วัน) ค่าน้ำมันจ่ายเอง */
 const fre=()=>{try{const e=HOOK.jdPass?HOOK.jdPass('car'):0;return e>0?Math.min(e,sNow()+MAXD*DAY):0}catch(e){return 0}};
 const rent=t=>{try{const T=CT[t],ST=STM(),E=EC();if(!T||!ST||!ST.has()||!E)return false;if(C.has){tell('คุณเช่า'+TY().n+'อยู่แล้ว เช่าได้ครั้งละ 1 คัน คืนคันเดิมก่อน',1);return false}
   const F9=fre(),P9=F9?0:T.p,cash=E.cash();if(cash===null||cash<P9){tell('เงินไม่พอ ขาด '+nf(T.p-(cash||0))+' บาท',1);return false}
   const bay=freeBay(T);/* รอบ 223 ส่วนที่ 2: ช่องรับรถ 10 ช่อง ใช้ช่องแรกที่ว่าง */
   if(!bay){tell('ช่องรับรถเต็ม ลองใหม่อีกครั้ง',1);return false}
   const e=Math.round(F9||sNow()+DAY);spawn(t,bay);C.e=e;
   const ok=ST.tx(d=>{if(!(d.cash>=P9))return false;if(P9){ST.why('mcr,'+t);d.cash-=P9}d.crN=Math.min(1e9,(d.crN|0)+1);d.crB=Math.min(1e12,(d.crB|0)+P9);d.crT=t+1;d.crE=e;d.crX=C.x;d.crY=C.y;d.crD=C.h;d.crF=Math.round(T.tank*10);d.crK=0;d.crP=0},true);
   if(!ok){C.has=0;ptSync();tell('เช่าไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   C.rent++;try{const A=AUS();if(P9&&A&&A.cash)A.cash(P9,0)}catch(e){}
   tell('เช่า'+SN(T)+'แล้ว '+(P9?'จ่าย '+nf(P9)+' บาท':'ฟรี')+' รถอยู่'+dirTxt(C.x,C.y),1);return true}catch(e){bad('เช่ารถ',e);return false}};
 const extend=()=>{try{if(!C.has)return false;const T=TY(),ST=STM(),E=EC(),F9=fre();if(F9){if(C.e>=F9-60000){tell('สัญญาถึงวันหมดสิทธิ์แล้ว',1);return false}const n9=Math.round(F9);if(!ST.tx(d=>{d.crE=n9},true)){tell('ต่อสัญญาไม่สำเร็จ ลองใหม่อีกครั้ง',1);return false}C.e=n9;C.warn=0;C.ex=0;tell('ต่อแล้ว ฟรี '+leftTxt(),1);return true}const left=C.e-sNow();if(left+DAY>MAXD*DAY){tell('ต่อสัญญารวมได้ไม่เกิน '+MAXD+' วัน',1);return false}
   const cash=E&&E.cash();if(cash===null||cash<T.p){tell('เงินสดไม่พอต่อสัญญา วันละ '+nf(T.p)+' บาท',1);return false}
   const ne=Math.round(C.e+DAY),ok=ST.tx(d=>{if(!(d.cash>=T.p))return false;ST.why('mcr,'+C.t);d.cash-=T.p;d.crB=Math.min(1e12,(d.crB|0)+T.p);d.crE=ne},true);if(!ok){tell('ต่อสัญญาไม่สำเร็จ เงินยังไม่ถูกหัก',1);return false}
   C.e=ne;C.warn=0;C.ex=0;try{const A=AUS();if(A&&A.cash)A.cash(T.p,0)}catch(e){}tell('ต่อสัญญาแล้ว จ่าย '+nf(T.p)+' บาท '+leftTxt(),1);return true}catch(e){bad('ต่อสัญญา',e);return false}};
 const drop=()=>{if(C.on){C.on=0;cabSet(1)}C.has=0;C.eng=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.v=0;vClose(1);if(EV.sent){EV.sent=0;mp('crx')}ptSync();svPut(1,1)};
 const giveBack=()=>{try{if(!C.has)return false;if(C.on){tell('ลงจากรถก่อน',1);return false}if(PAX.L.length){tell('มีผู้โดยสารในรถ '+PAX.L.length+' คน ให้ลงก่อน',1);return false}/* รอบ 224 */if(!inLot()){tell('จอดรถในลานของร้านก่อน',1);return false}
   const n=TY().n;drop();C.ret++;tell('คืน'+n+'แล้ว',1);return true}catch(e){bad('คืนรถ',e);return false}};
 const expire=q=>{try{const n=TY().n,on9=!!C.on;if(C.on){C.v=0;getOff(1,'')}if(C.has){drop();C.expN++;if(!q&&(MW.inMw||on9))tell('หมดเวลาเช่า รถถูกรับคืนแล้ว',1)}else{const ST=STM();if(ST&&ST.has()&&(ST.get('crT')|0))ST.tx(d=>{d.crT=0;d.crE=0;d.crX=0;d.crY=0;d.crD=0;d.crF=0;d.crK=0;d.crP=0;d.crS=0},false)}}catch(e){bad('หมดเวลาเช่า',e)}};
 /* ---------- เติมน้ำมัน ---------- */
 const pumpNear=()=>{try{const B=rcB(C.x,C.y);return !!B&&B.R.pump.some(p=>body().some(c=>Math.max(Math.abs(c[0]-B.ox-p[0]),Math.abs(c[1]-B.oy-p[1]))<=3))}catch(e){return false}};/* รอบ 246: ตู้จ่ายของสาขาในเขตเดียวกับตัวรถ */
 const fill=(baht)=>{try{if(!C.has){tell('คุณยังไม่มีรถเช่า',1);return false}if(!pumpNear()){tell('จอดรถติดตู้น้ำมันก่อน',1);return false}if(C.eng){tell('ดับเครื่องก่อน',1);return false}if(C.v>.1){tell('หยุดรถก่อน',1);return false}
   const T=TY(),pr=FUEL[T.fu][1],room=Math.max(0,T.tank-C.f);if(room<.1){tell('น้ำมันเต็มถังแล้ว',1);return false}
   let L=baht?Math.min(room,baht/pr):room;let cost=Math.ceil(L*pr);if(baht&&cost>baht)cost=baht;const E=EC(),ST=STM(),cash=E&&E.cash();if(cash===null||cash<cost){tell('เงินสดไม่พอ ต้องจ่าย '+nf(cost)+' บาท',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=cost))return false;ST.why('mfuel,'+T.fu+','+cost);d.cash-=cost;d.crQ=Math.min(1e12,(d.crQ|0)+cost)},true);if(!ok){tell('เติมไม่สำเร็จ เงินยังไม่ถูกหัก',1);return false}
   C.f=Math.min(T.tank,C.f+L);C.lowT=0;C.fuelN++;svPut(1);plAt('r_lncrf_1',.55,20);mp('mwrcfu');try{const A=AUS();if(A&&A.cash)A.cash(cost,0)}catch(e){}
   tell('เติม '+L.toFixed(1)+' ลิตร '+nf(cost)+' บาท น้ำมัน '+fuelPct()+' เปอร์เซ็นต์',1);return true}catch(e){bad('เติมน้ำมัน',e);return false}};
 const fuelM=()=>{try{if(!C.has)return tell('เติมได้เฉพาะรถเช่า',1);const T=TY(),pr=FUEL[T.fu][1],room=Math.max(0,T.tank-C.f);
   const it=[{t:'เติมเต็มถัง อีก '+room.toFixed(1)+' ลิตร ราว '+nf(Math.ceil(room*pr))+' บาท',a:0}].concat([100,200,500].map(b=>({t:'เติม '+b+' บาท',a:b})),[{t:'ฟังราคาน้ำมัน',a:'p'},{t:'ปิด',a:'x'}]);
   menu('ตู้น้ำมัน ลิตรละ '+pr.toFixed(2)+' บาท',it,{mw:'rcfuel',ent:x=>{if(!x)return;if(x.a==='x'){mode='play';mn=null;return tell('ปิดเมนู',1)}if(x.a==='p')return tell('แก๊สโซฮอล์ 95 ลิตรละ 38.19 บาท ดีเซล 39.34 บาท',1);mode='play';mn=null;fill(x.a)}})}catch(e){bad('เมนูน้ำมัน',e)}};
 /* ---------- เมนูเคาน์เตอร์ร้านเช่ารถ ---------- */
 const byPr=()=>CT.map((t,i)=>i).sort((a,b)=>CT[a].p-CT[b].p||a-b);/* รอบ 249: เมนูร้านเรียงจากถูกไปแพง (เลขลำดับคันในตารางคงเดิม) */
 const carLine=(T,i)=>T.n+(fre()?' ฟรี ':' วันละ '+nf(T.p)+' บาท ')+T.seat+' ที่นั่ง เร็วสุด '+T.V[3];
 /* รอบ 266: รายละเอียดรถเป็นรายการสั้นๆ เลื่อนฟังทีละเรื่อง (เดิมอ่านยาวรวดเดียว 485 ตัวอักษร) */
 const carInfo=T=>[T.n,T.sz+' '+T.seat+' ที่นั่ง '+stars(T.lux),'ค่าเช่าวันละ '+nf(T.p)+' บาท','ยาว '+T.L+' เมตร กว้าง '+T.W+' เมตร หนัก '+nf(T.kg)+' กิโลกรัม',
  'เร็วสุด '+T.V[3]+' กิโลเมตรต่อชั่วโมง เกียร์ 1 ถึง 3 ได้ '+T.V[0]+' '+T.V[1]+' '+T.V[2],'ถอยหลังไม่เกิน '+T.R+' กิโลเมตรต่อชั่วโมง','ถึง '+(T.V[3]>=100?'100':'60')+' กิโลเมตรต่อชั่วโมงใน '+t100(T)+' วินาที','เลี้ยว 90 องศาได้ไม่เกิน '+T.tv+' กิโลเมตรต่อชั่วโมง',
  'ถัง '+T.tank+' ลิตร '+FUEL[T.fu][0],'กินน้ำมัน '+T.cons+' ลิตรต่อ 100 กิโลเมตร'];
 const t100=T=>{let v=0,t=0,g=1;const top=(T.V[3]>=100?100:60)/KMH;while(v<top&&t<120){if(v>=T.V[g-1]/KMH*.985&&g<4)g++;v+=accT(T,v,g)*.05;t+=.05}return Math.round(t*10)/10};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const rentM=()=>{try{const it=[];if(C.has)it.push({t:SN(TY())+'ที่เช่าอยู่ '+leftTxt()+' ต่อสัญญากด C',a:'i'},{t:'คืนรถ (ต้องจอดในลานของร้าน)',a:'ret'});
   byPr().forEach(i=>it.push({t:carLine(CT[i],i),i}));it.push({t:'เงื่อนไขการเช่า',a:'r'},{t:'วิธีขับรถ',a:'h'},{t:'ที่มาของราคา',a:'s'},{t:'ปิดเมนู',a:'x'});
   menu('เคาน์เตอร์'+((rcB(S.x,S.y)||{}).n||'ร้านเช่ารถ'),it,{mw:'rcrent',ent:x=>{if(!x)return;if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='r')return MW.read('เงื่อนไขการเช่า',RULE,'rcread',rentM);if(x.a==='h')return MW.read('วิธีขับรถ',HOW,'rcread',rentM);if(x.a==='s')return MW.read('ที่มาของราคา',PSRC,'rcread',rentM);
    if(x.a==='i')return dash();if(x.a==='ret'){shut();return giveBack()}if(Number.isInteger(x.i))carM(x.i)}})}catch(e){bad('เมนูร้านเช่ารถ',e)}};
 const carM=i=>{try{const T=CT[i];if(!T)return;menu(T.n+(fre()?' ฟรี':' วันละ '+nf(T.p)+' บาท'),[{t:'รายละเอียดรถ',a:'d'},{t:fre()?'เช่า ใช้สิทธิ์ขับรถฟรี':'เช่า 1 วัน จ่ายเงินสด '+nf(T.p)+' บาท',a:'y'},{t:'กลับ',a:'b'}],{mw:'rccar',ent:x=>{if(!x)return;if(x.a==='d')return MW.read(SN(T),carInfo(T),'rcread',()=>carM(i));if(x.a==='b')return rentM();if(x.a==='y'){shut();rent(i)}}})}catch(e){bad('เมนูรถ',e)}};
 const HND={mwrcr:rentM,mwrcf:fuelM,mwrcv:()=>{mount()},mwrco:w=>{remMenu(w&&w.rco)}};/* รอบ 224: รถของผู้เล่นคนอื่น กด Enter เปิดเมนูขึ้นรถเป็นผู้โดยสาร */
 const DO={mwrcr:'เช่ารถ หรือคืนรถที่ร้านเช่ารถ',mwrcf:'เติมน้ำมันรถเช่า',mwrcv:'ขึ้นรถเช่าของคุณ',mwrco:'ขึ้นรถเป็นผู้โดยสาร หรือฟังว่าเป็นรถของใคร'};
 const put=()=>MW.npcPut(HND,DO);
 /* ---------- ปุ่ม ---------- */
 const on=()=>!!C.on||!!RD.on;/* รอบ 224: นั่งเป็นผู้โดยสารนับว่าอยู่ในรถด้วย */const drv=()=>!!C.on,riding=()=>!!RD.on;
 const OWNO=['brk','fly','med','climbUp','climbDn','auto','slot','give','pride','pet','pcap'];/* นอกโลกปัจจุบัน นั่งในรถทำสิ่งเหล่านี้ไม่ได้ ใช้ร่วมกันทั้งคนขับและผู้โดยสาร */
 const key=a=>{try{if(!inDrv())return false;if(RD.on){C.keyN++;return rKey(a)}/* รอบ 224: นั่งเป็นผู้โดยสาร */
   if(!C.on&&a==='enter'&&!indoor()&&!otherOn()){let pt=false;try{pt=(typeof PEND!=='undefined'&&!!PEND)||(!MW.inMw&&Array.isArray(S.ground)&&S.ground.some(g=>g&&g.x===S.x&&g.y===S.y))||(Array.isArray(W)&&W.some(o=>o&&!o.crv&&!o.fo&&(MW.inMw?o.mw:(o.npc||o.go))&&o.x===S.x&&o.y===S.y))||gtL(1).some(w=>Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y))<=1)/* รอบ 333 (B333-02): ยืนติดประตูมิติหรือทางเข้า กด Enter ได้ประตูก่อนรถที่จอดอยู่ข้างๆ (ยืนตรงประตูรถของตัวเองยังขึ้นรถเลยตามรอบ 230) */}catch(e){}
     if(pt&&C.has&&!(typeof PEND!=='undefined'&&PEND)){const dc=doorCell();if((dc&&dc[0]===S.x&&dc[1]===S.y)||body().some(c=>c[0]===S.x&&c[1]===S.y))pt=false}/* รอบ 230 (ผู้บงการแจ้ง 16:56): ยืนตรงประตูรถหรือในที่ที่รถจอดทับ กด Enter ขึ้นรถเลย ไม่มีเมนูให้เลือก */
    if(!pt){if(C.has&&dist()<=2){C.keyN++;mount();return true}const rc=remNear(2);if(rc){C.keyN++;remMenu(rc.u);return true}}}/* รอบ 224: ยืนข้างรถของผู้เล่นคนอื่นกด Enter เปิดเมนูขึ้นรถ */
   if(!C.has||!C.on)return false;C.keyN++;
   if(a==='enter'){if(C.v>.5){tell('รถยังวิ่งอยู่ เบรกให้หยุดก่อน',1);return true}/* รอบ 227 (ลงได้ทุกที่): ไม่ห้ามดับเครื่องแล้วลงเพราะที่จอด ตัวลงจากรถบอกคำเตือนของที่จอดเอง */if(C.eng){const T=TY();C.eng=0;vClose();C.rpm=0;pl(T.f[4],T.g[4]);mp('mwrcp'+C.t)}getOff(0,'ดับเครื่องแล้ว');return true}
   if(a==='fwd'||a==='back'||a==='left'||a==='right'){if(C.auto){brake(1);tell('ยกเลิกขับอัตโนมัติ เบรกแล้ว',1);return true}if(a==='fwd')thr();else if(a==='back')brake();else turn(a==='right'?1:-1);return true}
   if(a==='tl'||a==='tr'||a==='snap'){tell('อยู่ในรถ ใช้ลูกศรซ้ายขวาเลี้ยว',1);return true}
    if(!MW.inMw&&OWNO.indexOf(a)>=0){tell('อยู่ในรถ ลงจากรถก่อน กด Esc',1);return true}/* รอบ 230: นอกโลกปัจจุบัน นั่งในรถเหาะ ทะลวงขั้น ปีนเขา ออโต้ ใช้วิชา ไม่ได้ */
   return false}catch(e){bad('ปุ่มในรถ',e);return false}};
 const DK={Digit1:1,Digit2:2,Digit3:3,Digit4:4,Digit5:5,Digit6:6,Digit7:7,Digit8:8,Numpad1:1,Numpad2:2,Numpad3:3,Numpad4:4,Numpad5:5,Numpad6:6};/* รอบ 224: 8 ผู้โดยสารและประตู (รอบ 266 ล็อกประตูอยู่ในเมนูนี้ที่เดียว ปุ่ม 7 เดิมบอกทาง) (ไม่ใช้ปุ่มตัวเลขแป้น 7 8 เพราะแป้น 8 เป็นลูกศรขึ้นตอนปิด Num Lock) */
 const act=n=>{if(n===1)gear(1);else if(n===2)gear(-1);else if(n===3)eng();else if(n===4)horn();else if(n===5)winT();else if(n===6)dash();else if(n===7)tell('ล็อกประตูอยู่ในเมนูผู้โดยสารและประตู กด 8',1);else if(n===8)paxMenu()};
 const laneK=d=>{if(C.auto){brake(1);tell('ยกเลิกขับอัตโนมัติ',1);return}lane(d)};/* รอบ 266: เปลี่ยนเลน ตัวเดียวทั้งคีย์บอร์ดและโทรศัพท์ */
 const kd=e=>{try{if(RD.on&&!C.on)return rKd(e);/* รอบ 224: ผู้โดยสาร */if(!C.on||!inDrv()||e.ctrlKey||e.altKey||e.metaKey)return;if(typeof mode!=='undefined'&&mode!=='play')return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
   if(e.shiftKey){if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();if(e.repeat){C.rpN++;return}laneK(e.code==='ArrowRight'?1:-1)}return}
   if(e.code==='Escape'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.repeat){C.rpN++;return}getOff(0);return}
   const n=DK[e.code];if(!n)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat){C.rpN++;return}/* รอบ 224 ตรวจแก้: กดค้างไม่ทำซ้ำ กดหนึ่งครั้งทำหนึ่งครั้ง (เดิมตัวรับปุ่มของรถดักก่อนตัวกันกดค้างของเกม กด 1 ค้างเกียร์ขึ้นรวดเดียว กด 3 ค้างเครื่องติดดับสลับ กด 4 ค้างแตรดังรัวและส่งให้คนรอบตัว กด 7 ค้างพูดรอสักครู่ท่วม) */act(n)}catch(x){bad('ปุ่มตัวเลขในรถ',x)}};
 const ku=e=>{try{if(e&&(e.code==='ArrowUp'||e.code==='Numpad8')&&(C.rvU||0)>Date.now())C.rvU=Date.now()}catch(x){}};
 /* รอบ 224 ตรวจแก้: แผงปุ่มสัมผัส (#pad) ปุ่ม 1 ถึง 8 และ Esc ส่งเข้ารถเมื่อนั่งในรถ ทั้งคนขับและผู้โดยสาร (เดิมปุ่มบนแผงเรียกตัวรับปุ่มของเกมตรงๆ ไม่ผ่านปุ่มของรถ กดในรถแล้วเงียบ ผิดกฎ ทุกปุ่มต้องใช้ได้ทั้งคีย์บอร์ด แผงปุ่มสัมผัส และเมนูโทรศัพท์)
    ดักตอนเหตุการณ์ผ่านแผงขาลง (capture) ก่อนถึงตัวปุ่ม เฉพาะตอนเล่นอยู่ (ไม่มีเมนูหรือช่องพิมพ์เปิด) ปุ่มอื่นบนแผงทำงานเหมือนเดิม */
 const PADR={Digit5:5,Digit6:6,Digit8:8};
 const padClk=e=>{try{if(!inDrv()||(typeof mode!=='undefined'&&mode!=='play'))return;const b=e&&e.target&&e.target.closest?e.target.closest('button[data-code]'):null,c=b&&b.dataset?b.dataset.code:'';if(!c)return;let f=null;
   if(RD.on&&!C.on){const n=PADR[c];if(c==='Escape')f=()=>rExit();else if(n===5)f=()=>rWin();else if(n===6)f=()=>rInfo();else if(n===8)f=()=>rPax()}
   else if(C.on){if(c==='Escape')f=()=>getOff(0);else if(/^Digit[1-8]$/.test(c)&&DK[c])f=()=>act(DK[c])}
   if(!f)return;e.preventDefault();e.stopImmediatePropagation();C.padN++;f();try{if(typeof render==='function')render()}catch(x){}}catch(x){bad('แผงปุ่มสัมผัสในรถ',x)}};
 const padOn=()=>{try{const pd=typeof document!=='undefined'?document.getElementById('pad'):null;if(pd&&!C.pdk){pd.addEventListener('click',padClk,true);C.pdk=1}return !!C.pdk}catch(e){bad('ผูกแผงปุ่มสัมผัสกับรถ',e);return false}};
 /* ---------- ปุ่มตามสถานการณ์ (มือถือ และคนที่ใช้เมนูแทนปุ่มตัวเลข) รหัสไม่ซ้ำ (กฎ 31.73) ---------- */
 const RS268=add=>{const r=MW.sys.radio;if(r&&r.ctx)r.ctx(add)};/* รอบ 268: ปุ่มเพลงในรถ ต่อท้ายปุ่มของรถ ทั้งคนขับและผู้โดยสาร (ระบบเพลงในรถตัดสินเองว่านั่งในรถอยู่ไหม) */
 const ctx=add=>{try{if(!inDrv()||indoor())return;
  if(RD.on){add('ฟังว่าอยู่ที่ไหน ความเร็ว และเบาะที่นั่ง (ปุ่ม 6)',()=>rInfo(),'mwrc19',0);add((RD.win?'ปิดกระจก':'เปิดกระจก')+'ฝั่งที่นั่งของคุณ (ปุ่ม 5)',()=>rWin(),'mwrc20',0);add('ฟังว่าในรถมีใครบ้าง (ปุ่ม 8)',()=>rPax(),'mwrc21',0);RS268(add);return}/* รอบ 224: ผู้โดยสาร (รอบ 266 ลงจากรถอยู่ที่ปุ่มโต้ตอบปุ่มเดียว ป้ายมาจาก drvPad) */
  if(!C.on){const rc=remNear(2);if(rc)add('ขึ้น'+SN(CT[rc.t])+'ของ '+rc.n+' เป็นผู้โดยสาร (Enter)',()=>remMenu(rc.u),'mwrc22',0)}/* รอบ 224: ยืนข้างรถของผู้เล่นคนอื่น */
  if(!C.has)return;
  if(C.on){add(C.eng?'ดับเครื่อง (ปุ่ม 3)':'สตาร์ทเครื่อง (ปุ่ม 3)',()=>eng(),'mwrc1',0);add('เกียร์ขึ้น ตอนนี้'+GN(C.g)+' (ปุ่ม 1)',()=>gear(1),'mwrc2',0);add('เกียร์ลง (ปุ่ม 2)',()=>gear(-1),'mwrc3',0);
   add('บีบแตร (ปุ่ม 4)',()=>horn(),'mwrc9',0);add((C.win?'ปิดกระจก':'เปิดกระจก')+' (ปุ่ม 5)',()=>winT(),'mwrc10',0);add('ฟังหน้าปัด ความเร็ว น้ำมัน เวลาเช่า (ปุ่ม 6)',()=>dash(),'mwrc11',0);add('ลงจากรถ เครื่องยังติด (Esc)',()=>getOff(0),'mwrc12',0);add('ผู้โดยสาร '+PAX.L.length+' คน และประตู ตอนนี้'+(C.lk?'ล็อกอยู่':'ไม่ได้ล็อก')+' (ปุ่ม 8)',()=>paxMenu(),'mwrc17',0);RS268(add)}
  else if(dist()<=2)add('ขึ้น'+SN(TY())+' (Enter)',()=>mount(),'mwrc13',0);else add('เรียกรถมาข้างตัว (Backspace)',()=>call(),'mwrc30',0);/* รอบ 230 */}catch(e){bad('ปุ่มตามสถานการณ์ของรถ',e)}};
 /* รอบ 266 (ผู้บงการสั่ง 22 ธ.ค. 2569 13:55 ปุ่มเดียวก็จบ): นั่งที่คนขับ ปุ่มเดิน 6 ปุ่มบนโทรศัพท์คือปุ่มขับรถ ไม่มีปุ่มเร่ง เบรก เลี้ยว เปลี่ยนเลน ซ้ำอีกชุดในปุ่มตามสถานการณ์ คืน {รหัสปุ่ม:[ป้าย ฟังก์ชัน]} ไม่มีฟังก์ชัน = ส่งปุ่มนั้นตามปกติ */
 const drvPad=()=>{try{if(!inDrv()||indoor())return null;if(RD.on&&!C.on)return {Enter:['ลงจากรถ ลงได้เมื่อรถจอด']};if(!C.has||!C.on)return null;
   return {ArrowUp:[C.g===0?'เร่งเครื่องอยู่กับที่':'เหยียบคันเร่ง'],ArrowDown:['เบรก'],ArrowLeft:['เลี้ยวซ้าย'],ArrowRight:['เลี้ยวขวา'],KeyQ:['เปลี่ยนเลนไปซ้าย',()=>laneK(-1)],KeyE:['เปลี่ยนเลนไปขวา',()=>laneK(1)],Enter:['ดับเครื่องแล้วลงจากรถ']}}catch(e){bad('ป้ายปุ่มขับรถ',e);return null}};
 /* รอบ 266: เรื่องของรถเช่าที่สั่งทางโทรศัพท์ อยู่ในเมนูโทรศัพท์ (C) ที่เดียว ใช้ได้ทั้งคอมพิวเตอร์และมือถือ (เดิมมือถือเป็นปุ่มตามสถานการณ์ คอมพิวเตอร์ไม่มี) */
 const phIt=()=>{try{if(!C.has)return [];const T=TY(),L=[{t:'ต่อสัญญารถเช่าอีก 1 วัน '+nf(T.p)+' บาท '+leftTxt(),f:()=>extend()}];
   if(C.f<T.tank*.25)L.push({t:'โทรเรียกรถเติมน้ำมันมาเติมถึงที่ ค่าบริการ 300 บาท บวกค่าน้ำมัน',f:()=>callFuel()});return L}catch(e){bad('เมนูโทรศัพท์ของรถเช่า',e);return []}};
 /* น้ำมันหมดกลางทาง: บริการเติมน้ำมันถึงที่ (มีจริงในไทยผ่านแอปและปั๊มบางแห่ง) ค่าบริการ 300 บาท เติม 20 ลิตร */
 const callFuel=()=>{try{if(!C.has)return false;if(C.on&&C.v>.1){tell('หยุดรถก่อน',1);return false}if(C.eng){tell('ดับเครื่องก่อนเติมน้ำมัน',1);return false}const T=TY(),pr=FUEL[T.fu][1],L=Math.min(20,Math.max(0,T.tank-C.f));if(L<1){tell('น้ำมันยังเหลือมาก ไม่ต้องเรียก',1);return false}
   const cost=300+Math.ceil(L*pr),E=EC(),ST=STM(),cash=E&&E.cash();if(cash===null||cash<cost){tell('เงินสดไม่พอ ต้องจ่าย '+nf(cost)+' บาท',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=cost))return false;ST.why('mfcall,'+T.fu+','+cost);d.cash-=cost;d.crQ=Math.min(1e12,(d.crQ|0)+cost)},true);if(!ok){tell('เรียกไม่สำเร็จ เงินยังไม่ถูกหัก',1);return false}
   C.f=Math.min(T.tank,C.f+L);C.fuelN++;svPut(1);plAt('r_lncrf_1',.55,20);mp('mwrcfu');try{const A=AUS();if(A&&A.cash)A.cash(cost,0)}catch(e){}tell('เติม '+L.toFixed(1)+' ลิตร รวมค่าบริการ '+nf(cost)+' บาท',1);return true}catch(e){bad('เรียกเติมน้ำมัน',e);return false}};
  /* ---------- รอบ 224 (ผู้บงการสั่ง 13 ธ.ค. 2569 00:42 "ทำเหมือนเขา ไปได้ทุกที่ คนขึ้นได้ตามจำนวนเบาะนั่งของรถ" และ 00:44 "ศึกษาเกม ln ทุกอย่างให้ละเอียด") ----------
    ผู้โดยสาร: ผู้เล่นคนอื่นขึ้นรถเช่าของเจ้าได้ตามจำนวนเบาะจริงของรถคันนั้น (ตาราง CT ช่อง seat รวมคนขับ) แบบเกมต้นแบบ ที่รถมีที่นั่งตามรุ่น
    ช่อง mapchat/mwride/{uid} ของผู้โดยสาร (กฎแชทแผนที่รอบ 175 ที่มีอยู่แล้ว ไม่ต้องวางกฎใหม่) m = p1|รหัสเจ้าของรถ|เบาะที่ขอ|ชนิดรถ|หมดสัญญา (วินาทีเซิร์ฟเวอร์)|ครั้งที่เชิญลงตอนขึ้นรถ
    แถวรถของเจ้าของ (mapchat/mwcar) มีช่อง tt = r1|ล็อกประตู 0 หรือ 1|ครั้งที่เชิญผู้โดยสารลงทั้งหมด 0 ถึง 99 (เครื่องรุ่นเก่าไม่อ่านช่องนี้ ไม่พัง)
    แบ่งเบาะแบบเดียวกันทุกเครื่อง: เรียงตามเวลาเซิร์ฟเวอร์ที่ขึ้นรถ (เท่ากันเรียงตามรหัส) คนที่ขึ้นก่อนได้เบาะที่ขอ ถ้ามีคนแล้วได้เบาะว่างเบาะแรก เบาะเต็มแล้วคนที่มาทีหลังต้องลง
    คนที่ออฟไลน์หรืออยู่ห่างรถเกิน 40 ก้าวไม่กินเบาะ ผู้โดยสารที่ขึ้นก่อนเจ้าของเชิญทุกคนลงไม่นับ
    ขึ้นได้เมื่อ: เจ้าของนั่งที่นั่งคนขับ ประตูไม่ล็อก รถจอดนิ่ง ยืนห่างตัวรถไม่เกิน 2 ก้าว เบาะยังว่าง / ลงได้เมื่อรถจอดนิ่ง ลงฝั่งซ้าย (ฝั่งผู้โดยสารของรถไทย) ฝั่งที่ไม่ใช่ผิวถนนก่อน
    ผู้โดยสารไปกับรถเอง ตำแหน่งตามรถ (รถกำลังวิ่ง = ตำแหน่งออนไลน์ของคนขับ) ไม่มีเสียงเท้า ได้ยินเสียงเครื่องจากในห้องโดยสาร (รหัส cr ของคนขับ) เสียงข้างนอกผ่านตัวกรองห้องโดยสาร กระจกฝั่งตัวเอง
    ผู้โดยสารส่งรหัส crp ทุก 1.5 วินาทีตอนรถวิ่ง เครื่องอื่นจึงไม่เล่นเสียงเท้าให้เขา และระบบเบรกฉุกเฉินไม่นับเขาเป็นคนยืนขวาง (ตัวรถเป็นของคนขับ)
    หลุดหรือรีสตาร์ต: กลับมาภายใน 30 นาที รถยังอยู่ เบาะยังว่าง ได้กลับขึ้นที่นั่งเดิม (แบบเกมต้นแบบ) ไม่อย่างนั้นลงยืนข้างทางที่ไม่ใช่ผิวถนน ---------- */
 const RRE=/^p1\|([A-Za-z0-9_-]{1,40})\|(\d{1,2})\|(\d|1[0-6])\|(\d{1,11})\|(\d{1,2})$/,TTRE=/^r1\|([01])\|(\d{1,2})(?:\|([^|]{2,12}))?$/;/* รอบ 312: ช่องท้าย = ป้ายทะเบียนจากร้านหยก ไม่มีก็ได้ */
 const RW={u:null,tk:null,rows:new Map(),mine:null,first:0,rx:0,err:0,perm:0,subOff:0,pub:{last:null,t:0,h:[],off:0,n:0,ok:0,err:0,full:0,busy:0,busyT:0,lastErr:''}};
 const RD={on:0,o:'',n:'',t:0,e:0,ej:0,want:0,seat:0,x:0,y:0,h:0,sx:0,sy:0,mvT:0,moving:0,since:0,miss:0,chkT:0,win:0,wp:0,wT:0,wT0:0,wF:0,wD:4000,saidS:0,stopT:0,hist:[],px:0,py:0,lastSay:0,boardN:0,endN:0,rejN:0,restN:0,cutN:0,err:0,why:'',rst:0,rstT:0,rdyT:0,arr:0};
 const PAX={L:[],k:'',first:1,t:0,in:0,out:0};
 const VEHP=new Map(),LVH=new Map();
 const PV={v:null,t:0,b:0,opn:0};
 const RGAP=1500,RBUD=30,RHB=10*60000,RSTALE=12*3600000,RBACK=30*60000;
 const ttEnc=()=>{const p=plateMe();return 'r1|'+(C.lk?1:0)+'|'+(Math.max(0,C.ej|0)%100)+(p?'|'+p:'')};
 const rEnc=()=>RD.on&&u9(RD.o)?'p1|'+RD.o+'|'+Math.max(1,Math.min(11,RD.want|0))+'|'+RD.t+'|'+Math.floor(RD.e/1000)+'|'+(Math.max(0,RD.ej|0)%100):'';
 const rDec=(u,v,now)=>{try{if(!u9(u)||!v||typeof v!=='object'||typeof v.m!=='string'||typeof v.t!=='number'||!Number.isFinite(v.t))return null;const m=RRE.exec(v.m);if(!m||!CT[+m[3]])return null;if(v.t>now+120000||now-v.t>RSTALE)return null;
   const n=String(typeof v.n==='string'?v.n:'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,24)||'ผู้เล่นอีกคน';return {u,n,o:m[1],s:+m[2],t:+m[3],e:+m[4]*1000,j:+m[5],rt:v.t}}catch(e){return null}};
 /* o = รถ {u เจ้าของ t ชนิด e หมดสัญญา (มิลลิวินาที ปัดเป็นวินาที) ej ครั้งที่เชิญลง} rows = แถว mapchat/mwride keep(u) = ยังนับคนนี้ไหม (ออนไลน์และอยู่ใกล้รถ) */
 /* รอบ 324 (B324-14): เจ้าของต่อสัญญาระหว่างขับ เวลาหมดสัญญา (e) ในแถวรถเพิ่มขึ้น แถวของผู้โดยสารยังเป็นเวลาเดิม นับเป็นรถคันเดิม ไม่ใช่คนละคัน */
 const seatsOf=(o,rows,keep)=>{const T=o&&CT[o.t];if(!T||!rows)return [];const cap=Math.max(0,T.seat-1),now=sNow(),L=[];
   rows.forEach((v,u)=>{if(u===o.u)return;const r=rDec(u,v,now);if(!r||r.o!==o.u||r.t!==o.t||r.e>o.e||r.j!==((o.ej|0)%100))return;if(keep&&!keep(u))return;L.push(r)});
   L.sort((a,b)=>a.rt-b.rt||(a.u<b.u?-1:a.u>b.u?1:0));const used=new Set(),out=[];
   for(const r of L){let s=r.s>=1&&r.s<=cap&&!used.has(r.s)?r.s:0;if(!s){for(let i=1;i<=cap;i++)if(!used.has(i)){s=i;break}}if(!s)continue;used.add(s);r.seat=s;out.push(r)}return out};
 const seatName=(t,s)=>{const T=CT[t];if(!T||!(s>=1&&s<T.seat))return 'เบาะที่ '+s;if(s===1)return 'เบาะหน้าข้างคนขับ';if(T.k==='trk'||T.k==='rig'||T.k==='dmp')return 'เบาะหน้าริมประตูซ้าย';if(T.k==='spt')return s===2?'เบาะหลังซ้าย':'เบาะหลังขวา';
   if(T.k==='van'){const r=Math.floor((s-2)/3),c=(s-2)%3;return 'เบาะแถว '+(r+2)+' '+['ซ้าย','กลาง','ขวา'][c]}if(T.k==='bus'){const r=Math.floor((s-2)/4),c=(s-2)%4;return 'เบาะแถว '+(r+2)+' '+['ริมหน้าต่างซ้าย','ริมทางเดินซ้าย','ริมทางเดินขวา','ริมหน้าต่างขวา'][c]}if(T.k==='suv'&&s>=5)return s===5?'เบาะแถวสามซ้าย':'เบาะแถวสามขวา';/* รอบ 249 */return ['','','เบาะหลังซ้าย','เบาะหลังกลาง','เบาะหลังขวา'][s]||('เบาะที่ '+s)};
 /* ตำแหน่งออนไลน์ของทุกคนที่เห็น (ไม่ตัดที่ 15 วินาทีเหมือนตัวรับคนขวางทาง ผู้โดยสารที่นั่งนิ่งส่งตำแหน่งทุก 15 วินาที รายการของเกมเก็บไว้ 75 วินาที) */
 const liveAll=()=>{const m=new Map();try{const v=HOOK.vc&&HOOK.vc(),L=v&&typeof v.liveList==='function'?v.liveList():[];(L||[]).forEach(q=>{try{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;const u=String(q.id||'').split('~')[0];if(u9(u)&&anyZ(q.x,q.y))m.set(u,[Math.round(q.x),Math.round(q.y)])}catch(e){}})}catch(e){}return m};
 const keepOf=o=>{const lv=liveAll(),me=myId();return u=>{if(u===me)return !!RD.on&&RD.o===o.u;const p=lv.get(u);return !!p&&Math.max(Math.abs(p[0]-o.x),Math.abs(p[1]-o.y))<=40}};
 /* รถที่กำลังวิ่ง (สถานะ 2) จำทิศและเวลาที่ขยับล่าสุดของคนขับ ใช้ตัดสินว่ารถจอดนิ่งหรือยังวิ่ง */
 const remMotion=now=>{try{const keep=new Set();RN.cars.forEach((o,u)=>{if(o.s!==2)return;keep.add(u);const q=LVH.get(u);if(!q){LVH.set(u,{x:o.x,y:o.y,h:-1,t:0});return}
     if(q.x!==o.x||q.y!==o.y){const dx=o.x-q.x,dy=o.y-q.y;if(!dx||!dy){const d=stepIx(Math.sign(dx),Math.sign(dy));if(d>=0)q.h=d}q.x=o.x;q.y=o.y;q.t=now}});LVH.forEach((q,u)=>{if(!keep.has(u))LVH.delete(u)})}catch(e){bad('รถของคนอื่นที่กำลังวิ่ง',e)}};
 /* ตำแหน่งรถที่กำลังวิ่ง (สถานะ 2) ตามตำแหน่งออนไลน์ของคนขับทุก 250 มิลลิวินาที (เดิมสร้างรายการรถใหม่ทุก 2 วินาที ผู้โดยสารกระโดดทีละหลายช่อง และช่วงที่ไม่มีข้อมูลใหม่ 1.5 วินาทีเห็นว่ารถจอดแล้ว ลงจากรถที่วิ่งอยู่หรือขึ้นรถที่กำลังวิ่งได้) */
 const remLive=now=>{try{if(now-(RN.lvT||0)<250||!inAny()||!RN.u)return;RN.lvT=now;let lv=null;RN.cars.forEach(o=>{if(o.s!==2)return;if(!lv)lv=liveAll();const p=lv.get(o.u);if(p){o.x=p[0];o.y=p[1]}});if(lv)remMotion(now)}catch(e){bad('ตำแหน่งรถที่กำลังวิ่ง',e)}};
 const movingRem=o=>{if(!o||o.s!==2)return false;const q=LVH.get(o.u);return !q||Date.now()-q.t<1500};
 const headOf=o=>{if(!o)return 0;if(o.s!==2)return [0,2,4,6].indexOf(o.h)>=0?o.h:0;const q=LVH.get(o.u);return q&&q.h>=0?q.h:0};
 const bodyRem=o=>o.s!==2&&o.cells&&o.cells.length?o.cells:bodyOf(o.x,o.y,headOf(o),[[o.x,o.y,headOf(o)]],CT[o.t]);
 /* รอบ 227: รถของผู้เล่นคนอื่นที่กำลังขับอยู่ (ช่องของตัวรถ พิกัดในเขต) และรหัสคนที่นั่งรถอยู่ (คนขับ ผู้โดยสาร) ให้ตัวจำลองจราจรนับเป็นรถ ไม่ใช่คนเดินถนน (เดิมนับคนขับเป็นคนเดินถนน รถในจราจรจอดรอข้างหลังตลอด ไม่แซง) */
 const remDrive=()=>{const o={cells:[],who:new Set()};try{const W0=Tm();if(!W0||!MW.inMw)return o;const now=Date.now();RN.cars.forEach((c,u)=>{if(c.s!==2)return;o.who.add(u);bodyRem(c).forEach(q=>{const p=W0.loc(q[0],q[1]);if(p&&o.cells.length<48)o.cells.push(p)})});VEHP.forEach((t,u)=>{if(now-t<4000)o.who.add(u)})}catch(e){}return o};
 const remDist=o=>{let d=1e9;bodyRem(o).forEach(c=>{d=Math.min(d,Math.max(Math.abs(c[0]-S.x),Math.abs(c[1]-S.y)))});return d};
 const remNear=r=>{let b=null,bd=1e9;try{if(!inDrv()||indoor())return null;RN.cars.forEach(o=>{const d=remDist(o);if(d<=r&&d<bd){bd=d;b=o}})}catch(e){}return b};
 /* ---------- ข้อมูลผู้โดยสารบนเซิร์ฟเวอร์ (ฟัง และส่งแถวของตัวเอง) ---------- */
 const rSubOff=()=>{const u=RW.u;RW.u=null;RW.tk=null;RW.mine=null;RW.first=0;RW.rows=new Map();try{if(typeof u==='function')u()}catch(e){}};
 const rSubOn=()=>{try{if(RW.u||!inAny()||Date.now()<RW.subOff)return false;const M=net();if(!M||typeof M.rt.onValue!=='function')return false;RW.mine=null;RW.first=0;const tk={};RW.tk=tk;
   const un=M.rt.onValue(M.rt.ref(M.rdb,'mapchat/mwride'),sn=>{try{if(RW.tk!==tk)return;RW.rx++;const v=sn&&typeof sn.val==='function'?sn.val():null,me=myId(),rows=new Map();let mine='';
     if(v&&typeof v==='object'&&!Array.isArray(v))Object.keys(v).slice(0,400).forEach(k=>{if(!u9(k))return;const r=v[k];if(!r||typeof r!=='object')return;if(k===me)mine=typeof r.m==='string'?r.m:'';rows.set(k,r)});
     RW.rows=rows;if(!RW.pub.busy)RW.mine=mine;if(!RW.first)RW.first=1}catch(e){RW.err++;bad('รับข้อมูลผู้โดยสาร',e)}},
    e=>{if(RW.tk!==tk)return;RW.perm++;RW.subOff=Date.now()+600000;const u=RW.u;RW.u=null;RW.tk=null;RW.mine=null;RW.rows=new Map();try{if(typeof u==='function')u()}catch(x){}});
   if(RW.tk!==tk){try{if(typeof un==='function')un()}catch(e){}return false}RW.u=typeof un==='function'?un:null;if(!RW.u)RW.tk=null;return !!RW.u}catch(e){RW.u=null;bad('ฟังข้อมูลผู้โดยสาร',e);return false}};
 const rPubTick=now=>{const P=RW.pub;try{if(P.busy&&now-P.busyT>15000)P.busy=0;if(P.busy||now<P.off)return 0;const M=net();if(!M)return 0;const u=myId();if(!u9(u))return 0;
   if(inAny()&&RW.u&&(!RW.first||!RD.rst))return 0;/* ยังไม่รู้ว่ามีแถวเก่าไหม หรือยังไม่ได้ตัดสินว่าจะกลับขึ้นที่นั่งเดิม รอก่อน */
   const want=rEnc(),have=RW.u?RW.mine:P.last;if(have===null&&!want)return 0;
   if(want===have&&!(want&&now-P.t>=RHB))return 0;if(now-P.t<RGAP)return 0;P.h=P.h.filter(t=>now-t<600000);if(P.h.length>=RBUD){P.full++;return 0}
   P.t=now;P.h.push(now);P.busy=1;P.busyT=now;P.n++;const rf=M.rt.ref(M.rdb,'mapchat/mwride/'+u);
   const pr=want?M.rt.set(rf,{n:nm9(),m:want,t:M.rt.serverTimestamp()}):M.rt.remove(rf);P.last=want;if(RW.u)RW.mine=want;
   TOx(pr,8000).then(()=>{P.busy=0;P.ok++},e=>{P.busy=0;P.err++;P.last=null;if(RW.u)RW.mine=null;const m=String(e&&e.message||e);P.lastErr=m.slice(0,120);if(/permission/i.test(m))P.off=Date.now()+600000;if(want&&RD.on&&rEnc()===want)RD.why='net'});return 1}
  catch(e){P.busy=0;bad('ส่งข้อมูลผู้โดยสาร',e);return 0}};
 /* ---------- ขึ้นรถของผู้เล่นคนอื่น ---------- */
 const boardWhy=o=>{if(!o)return 'รถคันนี้ออกไปแล้ว';if(RD.on)return 'คุณนั่งรถอยู่แล้ว';if(C.on)return 'คุณนั่งในรถเช่าของคุณอยู่ ลงจากรถก่อน';if(!inDrv()||indoor())return 'ออกไปข้างนอกก่อน';{const ob=otherOn();if(ob)return ob}if(!MW.inMw){const b=owBusy();if(b)return b}/* รอบ 324: เหาะ ปีนเขา ทัณฑ์สายฟ้า นั่งสมาธิ ขี่สัตว์อสูร ขึ้นรถไม่ได้ แบบเดียวกับคนขับ */
   if(o.s===0)return 'เจ้าของรถไม่ได้นั่งอยู่ในรถ รถล็อกไว้';if(o.lk)return 'เจ้าของรถล็อกประตูไว้ บอกเจ้าของให้กด 8 แล้วเลือกปลดล็อก';if(movingRem(o))return 'รถกำลังวิ่งอยู่ รอให้รถจอดนิ่งก่อน';
   if(remDist(o)>2)return 'ยืนห่างรถเกินไป เดินไปให้ถึงข้างรถก่อน';if(!RW.u||!RW.first)return 'ยังเชื่อมต่อข้อมูลผู้โดยสารไม่ได้ ลองใหม่อีกครั้ง';
   if(seatsOf(o,RW.rows,keepOf(o)).length>=CT[o.t].seat-1)return 'รถเต็มแล้ว รถคันนี้มี '+CT[o.t].seat+' ที่นั่งรวมคนขับ';return ''};
 const freeTxt=o=>{const T=CT[o.t],n=seatsOf(o,RW.rows,keepOf(o)).length;return 'ผู้โดยสาร '+n+' คน ที่ว่าง '+Math.max(0,T.seat-1-n)+' จาก '+(T.seat-1)+' ที่'};
 const remMenu=u=>{try{const o=u?RN.cars.get(u):null;if(!o){tell('รถคันนี้ออกไปแล้ว',1);return false}const T=CT[o.t],why=boardWhy(o);
   const it=[{t:why?'ขึ้นรถไม่ได้ '+why:'ขึ้นรถเป็นผู้โดยสาร '+freeTxt(o),a:'b'},{t:'ฟังข้อมูลรถ ขนาด และที่นั่ง',a:'i'}].concat(canMv()?[{t:'ย้ายรถคันนี้ออก',a:'m'}]:[],[{t:'กลับ',a:'x'}]);/* รอบ 333 */
   menu(remName(o),it,{mw:'rcboard',ent:x=>{if(!x)return;if(x.a==='b'){shut();board(u)}else if(x.a==='m'){shut();gmMove(u)}else if(x.a==='i'){const q=RN.cars.get(u);if(!q){tell('รถคันนี้ออกไปแล้ว',1);return}tell(SN(T)+' '+T.seat+' ที่นั่ง '+freeTxt(q)+(q.lk?' ประตูล็อก':''),1)}else shut()}});return true}catch(e){bad('เมนูขึ้นรถของผู้เล่นคนอื่น',e);return false}};
 const board=u=>{try{const o=u?RN.cars.get(u):null,why=boardWhy(o);if(why){RD.rejN++;tell('ขึ้นรถไม่ได้ '+why,1);return false}
   const T=CT[o.t],L=seatsOf(o,RW.rows,keepOf(o)),used=new Set(L.map(r=>r.seat));let s=0;for(let i=1;i<T.seat;i++)if(!used.has(i)){s=i;break}if(!s){RD.rejN++;tell('ขึ้นรถไม่ได้ รถเต็มแล้ว',1);return false}
   const now=Date.now();Object.assign(RD,{on:1,o:u,n:o.n,t:o.t,e:o.e,ej:(o.ej|0)%100,want:s,seat:s,x:o.x,y:o.y,h:headOf(o),sx:0,sy:0,mvT:0,moving:0,since:now,miss:0,chkT:0,win:0,wp:0,wT:0,saidS:1,stopT:now,hist:[],px:S.x,py:S.y,why:''});RD.boardN++;
   lock(900);try{walk=false}catch(e){}wantAll(o.t);{const q=nearC(bodyRem(o))||[o.x,o.y];plXY(drOf(o.t)[0],q[0],q[1],dg(drOf(o.t)[0]),55)}mp(drOf(o.t)[2]);
   setTimeout(()=>{try{if(!RD.on||RD.o!==u)return;posAllow();S.x=RD.x;S.y=RD.y;S.f=RD.h;posNote();RD.sx=S.x;RD.sy=S.y;cabSet(1);pl(drOf(RD.t)[1],dg(drOf(RD.t)[1]));mp(drOf(RD.t)[3]);
     tell('ขึ้น'+SN(T)+'ของ '+RD.n+' นั่ง'+seatName(RD.t,RD.seat),1)}catch(e){bad('ขึ้นรถของผู้เล่นคนอื่น',e)}},450);return true}catch(e){bad('ขึ้นรถของผู้เล่นคนอื่น',e);return false}};
 /* ช่องที่ลงจากรถ: รอบตัวรถ เดินได้ กลางแจ้ง ไม่มีรถหรือคนอื่น ฝั่งซ้ายก่อน (ฝั่งผู้โดยสารของรถไทย) ฝั่งที่ไม่ใช่ผิวถนนก่อน */
 const exitCell=o=>{try{const W0=Wd(),T9=W0.T,T=CT[RD.t]||CT[0];let cs,h,ax,ay;if(o&&o.s!==2){h=[0,2,4,6].indexOf(o.h)>=0?o.h:0;ax=o.x;ay=o.y;cs=o.cells&&o.cells.length?o.cells:bodyOf(ax,ay,h,[[ax,ay,h]],T)}else{ax=RD.x;ay=RD.y;h=[0,2,4,6].indexOf(RD.h)>=0?RD.h:0;cs=bodyOf(ax,ay,h,[[ax,ay,h]],T)}
   const bs=new Set(cs.map(c=>key9(c[0],c[1]))),occ=new Set(RN.cell.keys());if(C.has&&!C.on)body().forEach(c=>occ.add(key9(c[0],c[1])));const pm=plyMap(Date.now()),seen=new Set(),ow=!Wl(ax,ay);let best=null,bsc=1e9;
   cs.forEach(c=>{for(let d=0;d<8;d++){const x=c[0]+DXF[d],y=c[1]+DYF[d],k9=key9(x,y);if(seen.has(k9)||bs.has(k9))continue;seen.add(k9);let k=-1;if(ow){if(owWhy(x,y)||ptAt(x,y)||occ.has(k9)||pm.has(k9))continue}/* รอบ 324: โลกอื่นใช้แผนที่ของเกมหลัก */else{const V=Gv(x,y),p=V&&V.loc(x,y);if(!p)continue;k=V.tileL(p[0],p[1]);if(!W0.WK[k]||!W0.CARK[k]||occ.has(k9)||pm.has(k9))continue}
     const lat=(x-ax)*RX9(h)+(y-ay)*RY9(h),side=lat<=-T.W?0:lat>=1?4:2,sc=(k===T9.ROAD||k===T9.CROSS?20:0)+side+Math.max(Math.abs(x-ax),Math.abs(y-ay))*.1+(!ow&&inTr([x,y])?60:0);if(sc<bsc){bsc=sc;best=[x,y]}}});return best}catch(e){bad('หาที่ลงจากรถ',e);return null}};
 /* ช่องยืนที่ใกล้ที่สุดที่ไม่ใช่ผิวถนน (ทางเท้า ลาน หญ้า) ไม่ทับรถ ใช้ตอนกลับเข้าเกมแล้วขึ้นรถเดิมไม่ได้ */
 const curbNear=(x,y)=>{try{const W0=Wd(),T9=W0.T,ow=!Wl(x,y)&&!!OWQ(x,y),occ=new Set(RN.cell.keys());if(C.has&&!C.on)body().forEach(c=>occ.add(key9(c[0],c[1])));let best=null,bs=1e9;
   for(let r=0;r<=12;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const cx=x+dx,cy=y+dy;let k=-1;if(ow){if(owWhy(cx,cy)||occ.has(key9(cx,cy)))continue}else{const V=Gv(cx,cy),p=V&&V.loc(cx,cy);if(!p)continue;k=V.tileL(p[0],p[1]);if(!W0.WK[k]||!W0.CARK[k]||occ.has(key9(cx,cy)))continue}
     const sc=(k===T9.ROAD||k===T9.CROSS?100:0)+Math.hypot(dx,dy);if(sc<bs){bs=sc;best=[cx,cy]}}if(best&&bs<100)break}return best}catch(e){return null}};
 /* ลงจากรถ: msg ข้อความนำ forced ลงเพราะระบบ (หาช่องลงไม่ได้ก็ยืนที่เดิม) noPlace ไม่ย้ายตำแหน่ง (ออกจากโลก ถูกย้ายไปแล้ว) rej ขึ้นไม่สำเร็จ (กลับไปยืนที่เดิมก่อนขึ้น) */
 const rEnd=(msg,forced,noPlace,rej)=>{try{if(!RD.on)return false;const o=RN.cars.get(RD.o);let p=null;
   if(!noPlace){p=rej&&Number.isFinite(RD.px)&&RD.px?[RD.px,RD.py]:exitCell(o);if(!p&&!forced){tell('ประตูติด รอรถขยับก่อน',1);return false}if(!p)p=curbNear(RD.x,RD.y)}
   RD.on=0;RD.endN++;RD.moving=0;pvClose(1);cabSet(1);if(p){posAllow();S.x=p[0];S.y=p[1];posNote()}try{walk=false}catch(e){}
   if(!noPlace&&!rej){{const D9=drOf(RD.t),dx9=RD.x,dy9=RD.y;plXY(D9[0],dx9,dy9,dg(D9[0]),55);mp(D9[2]);setTimeout(()=>{plXY(D9[1],dx9,dy9,dg(D9[1]),55);mp(D9[3])},500)}}
   if(!noPlace){tell((msg?msg+' ':'')+(rej?'':'ลงจากรถแล้ว ')+whTxt(),1)}else if(msg)tell(msg,1);return true}catch(e){RD.on=0;bad('ลงจากรถของผู้เล่นคนอื่น',e);return false}};
 const rExit=()=>{if(!RD.on)return false;if(Date.now()-RD.since<1200)return false;if(RD.moving){tell('รถยังวิ่งอยู่ ลงไม่ได้ รอให้รถจอดก่อน',1);return false}return rEnd('',0)};
 const rKey=a=>{if(a==='enter'){rExit();return true}if(['fwd','back','left','right','tl','tr','snap'].indexOf(a)>=0){const now=Date.now();if(now-RD.lastSay>2500){RD.lastSay=now;tell('คุณเป็นผู้โดยสาร กด Esc ลงตอนรถจอด',1)}return true}if(!MW.inMw&&OWNO.indexOf(a)>=0){tell('อยู่ในรถ ลงจากรถก่อน กด Esc',1);return true}/* รอบ 324: แบบเดียวกับคนขับ */return false};
 const rKd=e=>{try{if(!RD.on||!inDrv()||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;if(typeof mode!=='undefined'&&mode!=='play')return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
   const esc=e.code==='Escape'||e.key==='Escape',n={Digit5:5,Digit6:6,Digit8:8,Numpad5:5,Numpad6:6}[e.code];if(!esc&&!n)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat){C.rpN++;return}if(esc)rExit();else if(n===5)rWin();else if(n===6)rInfo();else rPax()}catch(x){bad('ปุ่มของผู้โดยสาร',x)}};
 const rInfo=()=>{try{if(!RD.on)return;const T=CT[RD.t]||CT[0],H=RD.hist;let sp=0;if(H.length>=2){const a=H[0],b=H[H.length-1],dt=(b[0]-a[0])/1000;if(dt>.3)sp=Math.round(Math.hypot(b[1]-a[1],b[2]-a[2])/dt*KMH)}
   const wh=whTxt();
   tell((RD.moving?'รถวิ่ง '+sp+' กิโลเมตรต่อชั่วโมง ไปทาง'+DIRN[RD.h]:'รถจอดอยู่')+' '+(wh||''),1)}catch(e){bad('ฟังว่าอยู่ที่ไหน',e)}};
 const rWin=()=>{if(!RD.on)return;const now=Date.now();if(now<RD.wT){tell('กระจกกำลังเลื่อนอยู่',1);return}RD.win=RD.win?0:1;const f=RD.win?'r_lncwd_1':'r_lncwu_1';RD.wF=RD.wp;RD.wT0=now;let d=4000;try{const U=U9();if(U&&U.KN&&U.KN.dur&&U.KN.dur[f])d=Math.round(U.KN.dur[f]*1000)}catch(e){}
   RD.wT=now+d;RD.wD=d;pl(f,.55);mp(RD.win?'mwrcwd':'mwrcwu');tell(RD.win?'เปิดกระจกฝั่งที่นั่งของคุณ เสียงข้างนอกดังเข้ามา':'ปิดกระจกฝั่งที่นั่งของคุณ',1)};
 const rPax=()=>{try{const o=RN.cars.get(RD.o);if(!RD.on||!o)return;const me=myId(),L=seatsOf(o,RW.rows,keepOf(o));tell('คนขับ '+RD.n+' ผู้โดยสาร '+L.map(r=>r.u===me?'คุณ':r.n).join(' ')+(o.lk?' ประตูล็อก':''),1)}catch(e){bad('ฟังว่าในรถมีใคร',e)}};
 /* ---------- เสียงเครื่องในห้องโดยสารของผู้โดยสาร: ไฟล์ในรถของรถคันนั้น ระดับเสียงตามช่วงรอบเครื่องที่คนขับส่งมา ช่อง skill ไม่ผ่านตัวกรองห้องโดยสาร ---------- */
 const pvClose=q=>{const v=PV.v;PV.v=null;if(!v)return;try{const t=v.c.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,q?.03:.1);v.s.stop(t+(q?.15:.6))}catch(e){}};
 const pvCode=cd=>{try{if(cd==='crx'){pvClose(0);PV.t=0;return}const q0=crDec(cd);if(!q0||!RD.on)return;const T=q0[0];PV.t=Date.now();PV.b=q0[1];const f=T.f[0];let v=PV.v;if(v&&v.n!==f){pvClose(1);v=null}
   if(!v){const H=H2();if(!H)return;const c=H.c();if(!c)return;const b=H.buf(f);if(!b){H.want(f);return}const s=mkSrc(c,H,T,1),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(f);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}g.gain.value=0;s.connect(g);g.connect(H.bus(c,'skill'));
    s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};v=PV.v={s,g,c,n:f};PV.opn++}
   const t=v.c.currentTime,H=H2();v.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.rd-T.id)*PV.b/9),t,.25);v.g.gain.setTargetAtTime(Math.min(1,T.g[0]*(1+.3*RD.wp)*(H&&H.med?H.med():1)),t,.2)}catch(e){bad('เสียงเครื่องในรถของคนอื่น',e)}};
 /* ---------- รอบของผู้โดยสาร (ทุก 50 มิลลิวินาทีในลูปรถ) ---------- */
 const rideTick=now=>{if(!RD.on)return;try{
   if(!inDrv()){rEnd('',1,1);return}if(indoor()){rEnd('',1);return}
   if(!MW.inMw&&owBusy()){rEnd('',1,S.hp>0?0:1);return}/* รอบ 324: ตาย ทัณฑ์สายฟ้า เหาะ ระหว่างนั่ง แบบเดียวกับคนขับ ลงจากรถ ไม่ดึงกลับ */
   if(RD.why==='net'){RD.why='';rEnd('ขึ้นรถไม่สำเร็จ ส่งข้อมูลไปเซิร์ฟเวอร์ไม่ได้',1,0,1);return}
   {const bx=RD.sx||RD.px||0,by=RD.sx?RD.sy:RD.py;if(bx&&Math.max(Math.abs(S.x-bx),Math.abs(S.y-by))>3&&Math.max(Math.abs(S.x-RD.x),Math.abs(S.y-RD.y))>3){RD.cutN++;rEnd('',1,1);return}}/* รอบ 324 (B324-15): ตายแล้วฟื้นที่อื่น หรือถูกย้ายไปที่อื่น ต้องดูก่อนหาแถวรถ เพราะไปไกลแล้วแถวรถที่กำลังวิ่งหายจากรายการพร้อมกัน เดิมค้างเป็นผู้โดยสารเดินไม่ได้ได้ถึง 8 วินาที */
   const o=RN.cars.get(RD.o);
   if(o&&o.t===RD.t&&o.e>RD.e&&Math.max(Math.abs(o.x-RD.x),Math.abs(o.y-RD.y))<=40)RD.e=o.e;/* รอบ 324 (B324-14): ต่อสัญญาระหว่างนั่ง เดิมผู้โดยสารถูกให้ลงใน 8 วินาที */
   /* รอบ 356: รถข้ามจุดต่อถนนไปแล้ว แถวรถหายจากรอบตัว ผู้โดยสารรู้จุดต่อเดียวกัน จึงตามไปโผล่ที่เดียวกันแล้วเจอรถเอง */
   if(!o&&RD.x&&MW.sys.dist&&MW.sys.dist.lkAt&&now-(RD.hopT||0)>9000){const T=CT[RD.t]||CT[0],lk=MW.sys.dist.lkAt(RD.x,RD.y,RD.h,T.L+1,12,T.W);if(lk){RD.hopT=now;RD.miss=now;RD.x=lk.x;RD.y=lk.y;RD.h=lk.h;RD.hist.length=0;posAllow();S.x=lk.x;S.y=lk.y;S.f=lk.h;posNote();RD.sx=S.x;RD.sy=S.y;tell('เข้าสู่'+lk.n);return}}
   if(!o||o.t!==RD.t||o.e!==RD.e){if(!RD.miss)RD.miss=now;if(now-RD.miss>8000)rEnd('รถของ '+RD.n+' ไม่อยู่แล้ว',1);return}RD.miss=0;
   if(((o.ej|0)%100)!==RD.ej){rEnd('เจ้าของรถเชิญผู้โดยสารทุกคนลงจากรถ',1);return}
   if(o.s!==2&&Math.max(Math.abs(o.x-RD.x),Math.abs(o.y-RD.y))>40){rEnd('รถถูกเรียกไปที่อื่นแล้ว คุณยืนอยู่ที่เดิม',1,1);return}/* รอบ 324 (B324-16): เจ้าของลงไปแล้วกดเรียกรถจากอีกโลก เดิมผู้โดยสารถูกพาข้ามโลกไปด้วย เข้าโลกใบเล็กของคนอื่นได้โดยไม่มีป้ายผ่าน */
   if(now-RD.since<450)return;/* ระหว่างเปิดประตูขึ้นรถ */
   {const lz=owLow(o.x,o.y);if(lz){rEnd('ขั้นพลังยังไม่ถึง'+lz.n,1);return}}/* รอบ 324: รถเข้าเขตที่ขั้นพลังของผู้โดยสารยังไม่ถึง ลงที่ช่องล่าสุดก่อนถึงเส้นเขต */
   if(o.x!==RD.x||o.y!==RD.y){const za=zoneAt(RD.x,RD.y),zb=zoneAt(o.x,o.y);if(za&&zb&&za!==zb&&now-(RD.hopT||0)>9000&&/^mw/.test(za.id)&&/^mw|^mkm/.test(zb.id)){RD.hopT=now;tell('เข้าสู่'+znS(zb))}/* รอบ 362: ย่านติดกัน รถที่นั่งไม่หายจากสายตา ผู้โดยสารจึงไม่ได้ยินว่าข้ามย่านแล้ว (B362-04) */RD.x=o.x;RD.y=o.y;RD.mvT=now;RD.hist.push([now,o.x,o.y])}RD.h=headOf(o);if(RD.hist.length&&now-RD.hist[0][0]>4000)RD.hist=RD.hist.filter(q=>now-q[0]<4000);
   if(S.x!==RD.x||S.y!==RD.y){if(RD.sx&&(S.x!==RD.sx||S.y!==RD.sy)&&Math.max(Math.abs(S.x-RD.sx),Math.abs(S.y-RD.sy))>3){RD.cutN++;rEnd('',1,1);return}/* ระบบอื่นย้ายเจ้าไปที่อื่น (ตาย เคลื่อนย้าย) จบการนั่งรถ */
    posAllow();S.x=RD.x;S.y=RD.y;S.f=RD.h;posNote();RD.sx=S.x;RD.sy=S.y}
   const mv=o.s===2&&now-RD.mvT<1500;if(mv&&!RD.moving){RD.moving=1;if(RD.saidS&&now-RD.stopT>2500)tell('รถออกตัว',1);RD.saidS=0}else if(!mv&&RD.moving){RD.moving=0;RD.stopT=now}
   if(!RD.moving&&!RD.saidS&&now-RD.stopT>2000){RD.saidS=1;tell('รถจอดแล้ว ลงได้ กด Esc',1)}
   {const tg=RD.win?1:0;if(now>=RD.wT)RD.wp=tg;else{const k=Math.max(0,Math.min(1,(now-RD.wT0)/(RD.wD||4000)));RD.wp=RD.wF+(tg-RD.wF)*k}}
   cabSet();if(PV.v&&now-PV.t>3000)pvClose(0);
   try{if(walk){walk=false;const n9=Date.now();if(n9-RD.lastSay>2500){RD.lastSay=n9;tell('คุณเป็นผู้โดยสาร บอกคนขับให้พาไป',1)}}}catch(e){}
   if(now-RD.chkT>=500){RD.chkT=now;const me=myId(),L=seatsOf(o,RW.rows,keepOf(o)),mine=L.find(r=>r.u===me);
    if(mine){if(mine.seat!==RD.seat){RD.seat=mine.seat;tell('ย้ายไปนั่ง'+seatName(RD.t,RD.seat),1)}}
    else if(RW.u&&RW.first&&RW.mine&&RW.mine===rEnc()&&RW.rows.has(me)&&!RW.pub.busy){rEnd('รถเต็มแล้ว มีคนขึ้นก่อนคุณ เบาะไม่พอ',1,0,1);return}
    else if(now-RD.since>15000&&!RW.mine){rEnd('ขึ้นรถไม่สำเร็จ ส่งข้อมูลไปเซิร์ฟเวอร์ไม่ได้',1,0,1);return}}
  }catch(e){RD.err++;bad('นั่งรถของผู้เล่นคนอื่น',e)}};
 /* ---------- คนขับ: รายชื่อผู้โดยสารของรถเจ้า บอกตอนมีคนขึ้นลง ล็อกประตู เชิญทุกคนลง ---------- */
 const myCar=()=>({u:myId(),t:C.t,e:Math.floor((+C.e||0)/1000)*1000,ej:(C.ej|0)%100,x:C.x,y:C.y});
 const paxTick=now=>{if(now-PAX.t<1000)return;PAX.t=now;try{if(!C.has||!inDrv()||!RW.u||!RW.first||!u9(myId())){if(PAX.L.length){PAX.L=[];PAX.k=''}PAX.first=1;return}
   const o=myCar(),L=seatsOf(o,RW.rows,keepOf(o)),k=L.map(r=>r.u+':'+r.seat).join(',');if(k===PAX.k){PAX.first=0;return}const was=PAX.L;PAX.k=k;PAX.L=L;if(PAX.first){PAX.first=0;return}
   const inn=L.filter(r=>!was.some(q=>q.u===r.u)),out=was.filter(r=>!L.some(q=>q.u===r.u)),T=TY(),free=Math.max(0,T.seat-1-L.length);
   if(inn.length){PAX.in+=inn.length;tell(inn.map(r=>r.n).join(' ')+' ขึ้นรถ ว่างอีก '+free+' ที่',1)}
   if(out.length){PAX.out+=out.length;tell(out.map(r=>r.n).join(' ')+' ลงจากรถแล้ว ผู้โดยสารเหลือ '+L.length+' คน',1)}}catch(e){bad('ผู้โดยสารในรถ',e)}};
 const lockT=()=>{if(!C.has||!C.on)return;const now=Date.now();if(now-C.lkT<1500){tell('รอสักครู่',1);return}C.lkT=now;C.lk=C.lk?0:1;C.lkN++;
   tell(C.lk?'ล็อกประตูแล้ว':'ปลดล็อกประตูแล้ว',1)};
 const ejectAll=()=>{if(!C.has||!C.on)return false;if(C.v>.5){tell('หยุดรถก่อน จึงเชิญผู้โดยสารลงได้',1);return false}if(!PAX.L.length){tell('ไม่มีผู้โดยสารในรถ',1);return false}C.ej=((C.ej|0)+1)%100;C.ejN++;tell('เชิญผู้โดยสารทุกคนลงจากรถแล้ว '+PAX.L.length+' คน',1);return true};
 const paxMenu=()=>{try{if(!C.has)return;const T=TY(),L=PAX.L,it=[{t:'ผู้โดยสาร '+L.length+' จาก '+(T.seat-1)+' คน ประตู'+(C.lk?'ล็อกอยู่':'ไม่ได้ล็อก')}];L.forEach(r=>it.push({t:r.n+' นั่ง'+seatName(C.t,r.seat)}));if(C.on&&!MW.inMw)phIt().forEach(q=>it.push({t:q.t,a:'ph',f:q.f}));/* รอบ 324: โลกอื่นไม่มีโทรศัพท์ ต่อสัญญาและเรียกน้ำมันจากเมนูนี้ */
   if(C.on){it.push({t:C.lk?'ปลดล็อกประตู':'ล็อกประตู',a:'lk'});if(L.length)it.push({t:'ให้ทุกคนลงจากรถ',a:'ej'})}it.push({t:'กลับ',a:'x'});
   menu('ผู้โดยสารและประตู',it,{mw:'rcpax',ent:x=>{if(!x)return;if(x.a==='lk'){shut();lockT()}else if(x.a==='ph'){shut();x.f()}else if(x.a==='ej'){shut();ejectAll()}else if(x.a==='x')shut();else tell(x.t,1)}})}catch(e){bad('เมนูผู้โดยสาร',e)}};
 /* ---------- หลุดหรือรีสตาร์ต: กลับที่นั่งเดิม (แบบเกมต้นแบบ) ---------- */
 /* เขตที่ต้องมีสิทธิ์เข้า (บ้าน โลกใบเล็ก ดินแดนลับ สงครามสำนัก เกาะ) คืนรหัสเขต เขตบนแผนที่ใหญ่คืนค่าว่าง */
 const spz=(x,y)=>{const z=Wl(x,y)?null:OWQ(x,y),i=z?String(z.id):'';return /^(bd_|mj|sw|nl)/.test(i)?i:''};
 const rRestore=()=>{try{if(RD.rst||!inAny())return;const n9=Date.now();if(!RD.rstT)RD.rstT=n9;if(!RW.u||!RW.first||!RN.u||!RN.first){if(n9-RD.rstT>20000)RD.rst=1;return}/* เชื่อมต่อไม่ได้นานเกินไป ตัดสินว่าไม่มีแถวเก่า */
   if(!RD.rdyT)RD.rdyT=n9;if(n9-RD.rdyT<2500)return;/* รอตำแหน่งออนไลน์ของคนรอบตัวมาครบก่อน */RD.rst=1;
   const me=myId(),r0=RW.rows.get(me);if(!r0||RD.on||C.on)return;const now=sNow(),r=rDec(me,r0,now),o=r?RN.cars.get(r.o):null;
   const back=!!r&&!!o&&o.t===r.t&&o.e>=r.e&&((o.ej|0)%100)===r.j&&now-r.rt<RBACK&&!indoor()&&!otherOn()&&(MW.inMw||!owBusy())&&!owLow(o.x,o.y)&&spz(o.x,o.y)===spz(S.x,S.y)&&wid(o.x,o.y)===wid(S.x,S.y);/* รอบ 324: ระหว่างหลุด รถไปอยู่โลกอื่นหรือเขตพิเศษแล้ว ไม่พาข้ามไป */
   if(back){const L=seatsOf(o,RW.rows,u=>u===me||keepOf(o)(u)),mine=L.find(q=>q.u===me);if(mine){const n0=Date.now();Object.assign(RD,{on:1,o:o.u,n:o.n,t:o.t,e:o.e,ej:r.j,want:r.s,seat:mine.seat,x:o.x,y:o.y,h:headOf(o),sx:0,sy:0,mvT:0,moving:0,since:n0-500,miss:0,chkT:0,win:0,wp:0,wT:0,saidS:1,stopT:n0,hist:[],px:S.x,py:S.y,why:''});RD.restN++;
     posAllow();S.x=RD.x;S.y=RD.y;S.f=RD.h;posNote();RD.sx=S.x;RD.sy=S.y;cabSet(1);tell('กลับขึ้นรถของ '+RD.n+'แล้ว',1);return}}
   const p=curbNear(S.x,S.y);if(p&&(p[0]!==S.x||p[1]!==S.y)){posAllow();S.x=p[0];S.y=p[1];posNote()}tell('ขึ้นรถคันเดิมไม่ได้ ยืนข้างทางแล้ว',1)}catch(e){bad('กลับที่นั่งเดิม',e)}};
 /* คนขับ: ตอนเซฟนั่งที่นั่งคนขับอยู่ (crS) กลับขึ้นที่นั่งเดิมเมื่อพร้อม (อยู่ในโลกปัจจุบัน นอกอาคาร ไม่ได้ทำอย่างอื่นอยู่) เครื่องดับไว้เพื่อความปลอดภัย */
 const seatBack=()=>{try{if(!C.seatBk)return;if(!C.has||C.on||RD.on||!inDrv()||indoor()||otherOn()||(!MW.inMw&&!!owBusy())||wid(C.x,C.y)!==wid(S.x,S.y)||Date.now()-C.seatBk>30000){C.seatBk=0;return}if(Math.max(Math.abs(S.x-C.x),Math.abs(S.y-C.y))>SEATR){C.seatBk=0;return}
   C.seatBk=0;posAllow();S.x=C.x;S.y=C.y;S.f=C.h;posNote();try{walk=false}catch(e){}C.on=1;C.th=0;C.br=0;C.auto=0;C.v=0;C.pkT=0;C.stopT=Date.now();C.sit0=1;C.sk='';C.rsN++;ptSync();cabSet(1);svPut(1);
   tell('กลับขึ้นรถแล้ว '+(C.eng?'เครื่องติดอยู่':'เครื่องดับ'),1)}catch(e){bad('กลับที่นั่งคนขับ',e)}};
 /* รอบรวมทุก 50 มิลลิวินาที: ผู้โดยสาร รหัส crp ตอนรถวิ่ง (ผู้โดยสารรถเช่าและคนซ้อนวิน) รายชื่อผู้โดยสารของคนขับ ล้างตารางเก่า */
 const rTick=now=>{try{remLive(now);rideTick(now);if(now-C.crpT>=1500&&inDrv()){let rd=RD.on&&(RD.moving||now-RD.mvT<3000);if(!rd){try{const P9=MW.sys.phone;rd=!!(P9&&P9.riding&&P9.riding())||!!(MW.sys.ride&&MW.sys.ride.on())}catch(e){}}/* รอบ 378 388: นั่งรถเมล์หรือแท็กซี่ คนอื่นไม่ได้ยินเสียงเท้า */if(rd){C.crpT=now;mp('crp')}}
   paxTick(now);if(!RD.on&&PV.v)pvClose(1);if(now-C.vpT>5000){C.vpT=now;VEHP.forEach((t,u)=>{if(now-t>8000)VEHP.delete(u)})}}catch(e){bad('รอบผู้โดยสาร',e)}};

 /* ---------- รอบ 224: เตือนสิ่งขวางทางล่วงหน้าแบบเกมต้นแบบ (กฎ 224.40 และรายงาน รายงานเกมต้นแบบเรื่องรถ ของ และเสียง (เอกสารใน Project Knowledge) ข้อ 2.7) ----------
    คนขับเดินหน้าเร็วกว่า 1 เมตรต่อวินาที (ไม่ได้ขับอัตโนมัติ) มองทางข้างหน้าเต็มความกว้างรถ 100 ก้าว เจอรถที่จอดอยู่ คนที่ยืนอยู่ สิ่งของ หรือขอบทางที่รถไปต่อไม่ได้ บอกทันทีว่าเป็นอะไร ห่างกี่ก้าว
    เหลือ 20 ก้าวนับถอยหลังทุก 5 ก้าว (20 15 10 5) ไม่เตือนรถที่วิ่งอยู่ในจราจร (รถติดเป็นเรื่องปกติ ระบบเบรกฉุกเฉินดูแลอยู่) ข้อความเตือนพูดเฉพาะคนขับ ผู้โดยสารไม่ได้ยิน (กฎ 224.39) */
 const AH={k:'',bk:9,t:0,sayT:0,n:0};
 const aheadWhy=(x,y)=>{if(owCar()){const w=cellWhy(x,y,0);if(w)return w}else if(!carOk(x,y))return cellWhy(x,y,0);const k9=key9(x,y);{const rc=RN.cell.get(k9);if(rc)return CT[rc.t].n+' ของ '+rc.n+' จอดอยู่'}{const pn=ptMap().get(k9);if(pn)return pn}if(plyMap(Date.now()).get(k9))return 'ผู้เล่นอีกคนยืนอยู่';return ''};
 const aheadTick=now=>{try{if(!C.on||C.auto||C.g<=0||C.v<1){if(C.v<.3){AH.k='';AH.bk=9}return}if(now-AH.t<300)return;AH.t=now;const T=TY();let hit='',dd=0,hk='';
   for(let k=1;k<=100&&!hit;k++){const bx=C.x+DXF[C.h]*(T.fr+k),by=C.y+DYF[C.h]*(T.fr+k);for(let j=0;j<T.W;j++){const x=bx-RX9(C.h)*j,y=by-RY9(C.h)*j,w=aheadWhy(x,y);if(w){hit=w;dd=k;hk=key9(x,y)+'|'+C.h;break}}}
   if(!hit||lkPast(dd)){AH.k='';AH.bk=9;return}const bk=dd<=20?Math.ceil(dd/5):9;
   if(hk!==AH.k){if(now-AH.sayT<1500&&AH.k)return;AH.k=hk;AH.bk=bk;AH.sayT=now;AH.n++;tell('ข้างหน้ามี'+hit+' ห่าง '+dd+' ก้าว',1);return}
   if(bk<AH.bk){AH.bk=bk;AH.sayT=now;AH.n++;tell('เหลือ '+dd+' ก้าว',1)}}catch(e){bad('เตือนสิ่งขวางทางข้างหน้า',e)}};
 /* มาถึงโลกปัจจุบัน (ข้ามประตูมิติหรือเข้าเกม) มีรถจอดอยู่ในระยะ 15 ก้าว บอกทันทีว่าคันไหนอยู่ทางไหน กันเดินชนรถที่ไม่มีทางได้ยินมาก่อน (กฎ 224.40) */
 const arrTick=()=>{try{if(!MW.inMw&&inDrv()){if(RD.arrX===undefined||Math.max(Math.abs(S.x-RD.arrX),Math.abs(S.y-RD.arrY))>60)RD.arr=0;RD.arrX=S.x;RD.arrY=S.y}/* รอบ 324: โลกอื่นไม่มีจังหวะเข้าโลก นับตอนเข้าเกมหรือโผล่มาจากที่ไกล */if(RD.arr||!inDrv()||!RN.u||!RN.first)return;RD.arr=1;if(indoor()||RD.on||C.on)return;const L=[];RN.cars.forEach(o=>{if(o.s===2)return;const d=remDist(o);if(d<=15)L.push([d,o])});
   if(C.has){const d=dist();if(d<=15&&d>2)L.push([d,{t:C.t,n:'คุณ',own:1}])}if(!L.length)return;L.sort((a,b)=>a[0]-b[0]);
   tell('ระวัง มีรถจอดอยู่ใกล้ '+L.slice(0,3).map(e=>(e[1].own?'รถเช่าของคุณ ':CT[e[1].t].n+' ของ '+e[1].n+' ')+'ห่าง '+e[0]+' ก้าว').join(' ')+' เดินชนได้ ต้องเดินอ้อม',1)}catch(e){bad('บอกรถที่จอดใกล้ตอนมาถึง',e)}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 224 ---------- */
 const H224='รอบ 224: รถไปได้ทุกที่นอกอาคาร คนอื่นขึ้นรถได้ตามจำนวนเบาะ ค้นของในกระเป๋า ออกกำลังกายไม่จำกัด และแก้บั๊ก';
 const NB224=['รถเช่าไปได้ทุกที่นอกอาคารแล้ว ทั้งถนน ทางเท้า สนามหญ้าในสวน ทางเดินในสวน ลานกรวดในที่ดินว่าง ลานหน้าร้าน และลานหน้าคอนโด ส่วนในอาคาร กำแพง รั้ว ต้นไม้ และเกาะกลางถนนยังผ่านไม่ได้',
  'นอกถนนรถจำกัดความเร็วเองตามพื้น ทางเท้าและทางเดินในสวน 15 กิโลเมตรต่อชั่วโมง ลานคอนกรีต 20 สนามหญ้าและลานกรวด 30 เกมบอกทุกครั้งที่รถขึ้นพื้นใหม่ ป้าย ม้านั่ง และคนที่ยืนประจำจุดขับทับไม่ได้ ระบบเบรกฉุกเฉินหยุดให้',
  'ห้ามจอดบนทางเท้าและทางม้าลาย ห้ามจอดใกล้ประตูมิติ หน้าประตูอาคาร หรือขวางจุดบริการ และห้ามจอดขวางทางเดินจนคนผ่านไม่ได้ เกมบอกเหตุผลถ้าจอดตรงนั้นไม่ได้',
  'คนอื่นขึ้นรถได้ตามจำนวนเบาะจริง รถเก๋งเล็ก รถเก๋งกลาง และรถหรู 5 ที่นั่ง รถตู้ 12 ที่นั่ง รถสปอร์ต 4 ที่นั่ง รถบรรทุกหกล้อ 3 ที่นั่ง รวมคนขับ เต็มแล้วขึ้นไม่ได้',
  'ขึ้นรถของคนอื่น: เจ้าของต้องนั่งที่นั่งคนขับและจอดรถอยู่ ยืนข้างรถแล้วกด Enter เลือก ขึ้นรถเป็นผู้โดยสาร รถพาไปเอง กด Esc หรือ Enter ลงตอนรถจอด กด 6 ฟังว่าอยู่ที่ไหน กด 5 เปิดปิดกระจกฝั่งตัวเอง กด 8 ฟังว่าในรถมีใคร',
  'เจ้าของรถ: กด 7 ล็อกหรือปลดล็อกประตู กด 8 ดูผู้โดยสารและเชิญทุกคนลง เกมบอกเมื่อมีคนขึ้นหรือลง มีผู้โดยสารอยู่คืนรถไม่ได้ และรถลากไม่ลากรถที่มีคนนั่ง',
  'ผู้โดยสารได้ยินเสียงเครื่องจากในห้องโดยสาร คนข้างนอกไม่ได้ยินเสียงเท้าของคนที่นั่งรถอยู่แล้ว (เดิมได้ยินเสียงเท้าวิ่งรัวตอนรถผ่าน) นั่งรถไม่นับเป็นก้าวเดิน',
  'น้ำมันเตือนที่ 20 10 และ 5 ลิตร บอกว่าวิ่งได้อีกกี่กิโลเมตร หลุดเน็ตหรือปิดเกมตอนนั่งรถ กลับมาภายใน 30 นาทีได้นั่งที่เดิม คนขับก็กลับที่นั่งคนขับ',
  'ขับเดินหน้าอยู่ เกมเตือนล่วงหน้า 100 ก้าวเมื่อข้างหน้ามีรถจอด คนยืนอยู่ สิ่งของ หรือขอบทาง บอกว่าเป็นอะไร ห่างกี่ก้าว เหลือ 20 ก้าวนับถอยหลังทุก 5 ก้าว มาถึงโลกปัจจุบันแล้วมีรถจอดใกล้ในระยะ 15 ก้าว เกมบอกทันที',
  'ปุ่มในรถกดค้างไว้ไม่ทำซ้ำรัวแล้ว กดหนึ่งครั้งทำหนึ่งครั้ง เดิมกด 1 ค้างเกียร์ขึ้นรวดเดียว กด 3 ค้างเครื่องติดดับสลับกัน กด 4 ค้างแตรดังรัว และกดลูกศรขึ้นค้างตอนเครื่องยังไม่ติด เกมบอกครั้งเดียว',
  'แผงปุ่มสัมผัส ปุ่ม 1 ถึง 8 และ Esc ใช้ในรถได้แล้ว ทั้งคนขับและผู้โดยสาร เดิมกดแล้วเงียบ',
  'ลงจากรถโดยไม่ดับเครื่อง เตือนน้ำมันจะบอกตอนกลับขึ้นนั่งรถ ไม่ดังตอนคุณเดินอยู่ข้างนอกหรือไปโลกอื่น',
  'หลุดเน็ตหรือปิดเกมตอนขับรถเร็ว กลับมาแล้วได้นั่งที่คนขับเหมือนเดิม เดิมได้นั่งที่เดิมเฉพาะตอนรถจอดนิ่ง',
  'กระเป๋าในโลกปัจจุบันมีเสียงเปิดกระเป๋าแบบเดียวกับโลกผู้ฝึกตน กระเป๋าที่มีของตั้งแต่ 5 อย่าง รายการสุดท้ายคือ ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วนแล้วได้รายการของที่ชื่อตรง เลือกแล้วใช้ได้เหมือนในกระเป๋า',
  'ออกกำลังกายได้ไม่จำกัดแล้ว สมรรถภาพเพิ่มทุกครั้งจนเต็ม 100 เดิมเพิ่มได้วันละไม่เกิน 1.5 คะแนน ยังต้องกิน ดื่ม และพักตามร่างกายเหมือนเดิม',
  'กด Enter หรือปุ่มคุยบนมือถือ เกมเลือกคนที่ใกล้ที่สุดและจำคนเดิมไว้ ไม่สลับไปมา ศิษย์หรือผู้อาวุโสที่เดินตามไม่แย่งเจ้าของร้าน ซื้อขายที่โรงน้ำชาและทุกร้านได้ตามปกติ เดิมปุ่มคุยบนมือถือเด้งสลับคนจนขายของไม่ได้',
  'เสียงหายใจเฮือกตอนฟื้นดังเฉพาะตอนคุณฟื้นเอง ตามเพศของคุณ เดิมตอนคู่ต่อสู้ตาย เกมเล่นเสียงตามเพศของคุณแทนเพศของคู่ต่อสู้ และส่งเสียงนั้นให้คนรอบตัวด้วย',
  'ประกาศโดย รักษ์ขนม'];
 const PK227='ลงจากรถได้ทุกที่แล้ว (รอบ 227) ต้องหยุดรถก่อน จอดขวางประตู ประตูมิติ จุดบริการ ทางม้าลาย หรือทางเดิน เกมเตือนตอนลง ทิ้งรถไว้ตรงนั้นเกิน 3 นาที รถลากนำกลับลานร้านเช่ารถ ไม่มีค่าปรับ';/* รอบ 227: คู่มือรอบ 224 บรรทัดกฎที่จอดล้าสมัย (ข่าวรอบ 224 คงข้อความเดิม) */
 const TT224='รถไปได้ทุกที่และผู้โดยสาร รอบ 224',GD224=NB224.slice(0,NB224.length-1).map(t=>/^ห้ามจอดบนทางเท้า/.test(t)?PK227:/^เจ้าของรถ: กด 7/.test(t)?t.replace('กด 7 ล็อกหรือปลดล็อกประตู กด 8 ดูผู้โดยสารและเชิญทุกคนลง','กด 8 เปิดเมนูผู้โดยสารและประตู ล็อกหรือปลดล็อกประตู ดูผู้โดยสาร และเชิญทุกคนลง'):t).concat(['ปุ่มของผู้โดยสาร: Esc หรือ Enter ลงจากรถ 5 กระจก 6 ฟังว่าอยู่ที่ไหนและความเร็ว 8 ในรถมีใคร ลูกศรและปุ่มเดินใช้ไม่ได้ระหว่างนั่งรถ มือถือมีปุ่มตามสถานการณ์ครบทุกคำสั่ง',
  'ปุ่มของคนขับเพิ่ม: 8 ผู้โดยสารและประตู ล็อกประตูอยู่ในเมนูนี้ มือถือ: นั่งที่คนขับแล้วปุ่มเดิน 6 ปุ่มเป็นปุ่มขับรถ ปุ่มอื่นอยู่ในปุ่มตามสถานการณ์ ปุ่มเดิม 1 ถึง 6 ใช้ได้เหมือนเดิม']);
 const old224=n=>{const g=String(n&&n.gd||'');const m=/^r(\d{3})/.exec(g);return !!m&&+m[1]<224};
 const nPut224=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&/^r223/.test(String(n.gd||''))))return 0;
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r224'&&Number.isFinite(n.id)&&(old224(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r224');let f=0;
   if(o){if(o.id<=mx){o.id=mx+10;f=1}}else{NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r224',h:H224,b:NB224.slice()});f=1}return f}catch(e){bad('ข่าวรอบ 224',e)}return 0};
 const newsOk224=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r224');return !!n&&!NEWS.some(x=>x&&x!==n&&(old224(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen224=()=>{try{menu('คู่มือ '+TT224,GD224.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide224',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 224',e)}};
 const gPut224=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r224!==gOpen224){G0.r224=gOpen224;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT224);if(!e){G.push([TT224,GD224.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD224.length||e[1].some((t,i)=>t!==GD224[i])){e[1]=GD224.slice();f++}}}catch(e){}return f};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 227 (ผู้บงการสั่ง 13 ธ.ค. 2569 10:18 รถไปได้ทุกที่ ลงได้ทุกที่ รถติดยาว รถบนถนนต้องหลบเรา) ---------- */
 const H227='รอบ 227: รถไม่ติดแล้ว รถบนถนนหลบให้รถของคุณ และลงจากรถได้ทุกที่';
 const NB227=['รถบนถนนหลบให้รถของคุณแล้ว รถที่ตามหลังรถของคุณเปลี่ยนช่องแซงไปเมื่อช่องข้างๆ ว่าง แม้จอดนิ่งอยู่ ไม่ต่อแถวยาวเป็นหางว่าวแล้ว',
  'รถของคุณอยู่ช่องไหน ขวางรถเฉพาะช่องนั้น เดิมรถที่วิ่งทับเส้นแบ่งช่องซ้ายกับช่องขวาขวางรถทั้งสองช่อง และถูกรถทั้งสองช่องขวาง จนติดทั้งถนน',
  'ขับตามรถคันหน้าที่วิ่งไปทางเดียวกัน รถของคุณตามไปด้วยความเร็วของคันหน้า เว้นระยะเอง ไม่เบรกฉุกเฉินจนหยุดทุกครั้งแล้ว รถที่ตามหลังรถของคุณก็ตามด้วยความเร็วของคุณ ไม่เบรกหยุดใส่',
  'รถในจราจรขวางทางอยู่ กดลูกศรขึ้นค้างไว้ราว 1 วินาที หรือขับอัตโนมัติอยู่ รถคันนั้นจะเปลี่ยนช่อง ถอย หรือขับเลี่ยงออกไปให้ เกมบอกเมื่อหลบให้แล้ว',
  'เลี้ยวหรือเปลี่ยนเลนแล้วติดรถในจราจร รถคันนั้นหลบให้ทันที แล้วรถของคุณเลี้ยวหรือเปลี่ยนเลนต่อได้เลย',
  'ขับอัตโนมัติวิ่งกลางช่องทางและอยู่บนถนน ไม่เกยทางเท้า ทางข้างหน้าติดคน รถที่จอดอยู่ หรือสิ่งของนานเกิน 3 วินาที หาเส้นทางใหม่อ้อมไปเอง เดิมเลี้ยวติดครั้งเดียวแล้วรถหยุดเองใน 20 วินาที',
  'ขับอัตโนมัติตอนหัวรถติดรั้วหรือของ เลี้ยวตรงนั้นไม่ได้ รถถอยหลังออกเองช้าๆ แล้วเลี้ยวและไปต่อ (เดิมรถไม่ไปเลย) ที่หมายอยู่ในร้านหรือในรั้ว รถพาไปจอดใกล้ที่สุดที่รถเข้าถึง',
  'เกียร์ถอยหลังเลี้ยวได้แล้ว กดลูกศรซ้ายหรือขวา ท้ายรถหันไปทางซ้ายหรือขวาของคุณ ถอยต่อแล้วรถไปทางที่ท้ายรถหัน หัวรถหันกลับด้าน เกมบอกทิศให้',
  'ลงจากรถได้ทุกที่แล้ว ต้องหยุดรถก่อน จอดขวางประตู ประตูมิติ จุดบริการ ทางม้าลาย หรือทางเดิน เกมเตือนตอนลง ทิ้งรถไว้ตรงนั้นเกิน 3 นาที รถลากนำกลับลานร้านเช่ารถ ไม่มีค่าปรับ',
  'รถที่ต้องรอรถของผู้เล่นที่จอดขวางในซอยหรือถนนเลนเดียว ใช้ฝั่งตรงข้ามแซงไปเมื่อว่าง จอดขวางปากซอยหรือทั้งถนน รถกลับรถออกไป ไม่รอตลอด',
  'ประกาศโดย รักษ์ขนม'];
 const TT227='รถไม่ติดและรถบนถนนหลบให้ รอบ 227',GD227=NB227.slice(0,NB227.length-1).concat(['ปุ่มเหมือนเดิม: ลูกศรขึ้นเหยียบคันเร่ง ติดรถคันอื่นกดค้างไว้แล้วรถคันนั้นหลบให้ ลูกศรซ้ายขวาเลี้ยว (เกียร์ถอยหลังเลี้ยวท้ายรถ) Shift ลูกศรซ้ายขวาเปลี่ยนเลน Esc ลงจากรถ M เลือกที่หมายแล้วรถขับไปเอง']);
 const old227=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<227};
 const nPut227=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r226'))return 0;/* วางหลังข่าวรอบ 226 ลงแล้วเท่านั้น ลำดับจึงแน่นอน */const o=NEWS.find(n=>n&&n.gd==='r227'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old227(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r227',h:H227,b:NB227.slice()});return 1}catch(e){bad('ข่าวรอบ 227',e)}return 0};
 const newsOk227=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r227');return !!n&&!NEWS.some(x=>x&&x!==n&&(old227(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen227=()=>{try{menu('คู่มือ '+TT227,GD227.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide227',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 227',e)}};
 const gPut227=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r227!==gOpen227){G0.r227=gOpen227;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT227);if(!e){G.push([TT227,GD227.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD227.length||e[1].some((t,i)=>t!==GD227[i])){e[1]=GD227.slice();f++}}}catch(e){}return f};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 228 (ผู้บงการสั่ง 13 ธ.ค. 2569 12:03 เสียงไฟถอย แตร เสียงเบรก ให้คนอื่นได้ยินด้วย) ---------- */
 const H228='รอบ 228: เสียงเตือนถอยหลัง เสียงเบรก และคนรอบตัวได้ยินแตรกับเสียงรถของคุณ';
 const NB228=['ใส่เกียร์ถอยหลังตอนเครื่องติด รถมีเสียงเตือนถอยหลังดังติ๊ดทุก 1 วินาที เหมือนไฟถอยที่มีเสียง ดังจนกว่าจะเปลี่ยนเกียร์ ขับอัตโนมัติถอยออกจากรั้วก็มีเสียงนี้',
  'คนรอบตัวได้ยินเสียงเตือนถอยหลังของรถคุณในระยะ 40 ก้าว ยิ่งใกล้ยิ่งดัง',
  'เบรกแรงตอนรถวิ่งตั้งแต่ 30 กิโลเมตรต่อชั่วโมง ทั้งเหยียบเบรกเอง เบรกฉุกเฉินอัตโนมัติ และขับอัตโนมัติ มีเสียงยางลาก คนรอบตัวได้ยินในระยะ 90 ก้าว',
  'รถบรรทุกหกล้อหยุดหลังวิ่งตั้งแต่ 10 กิโลเมตรต่อชั่วโมง มีเสียงลมเบรกดังฟู่ คนรอบตัวได้ยินในระยะ 60 ก้าว',
  'แตรรถเก๋ง รถหรู รถสปอร์ต และบิ๊กไบค์ คนรอบตัวได้ยินแล้วในระยะ 120 ก้าว เดิมได้ยินเฉพาะแตรรถตู้กับรถบรรทุก แตรมอเตอร์ไซค์คันเล็กได้ยินในระยะ 80 ก้าว เป็นเสียงแตรของคันนั้นเอง',
  'ประกาศโดย รักษ์ขนม'];
 const TT228='เสียงเตือนถอยหลังและเสียงเบรก รอบ 228',GD228=NB228.slice(0,NB228.length-1).concat(['ปุ่มเดิม: กด 2 ลดเกียร์จนถึงเกียร์ถอยหลัง ลูกศรลงเบรก 4 บีบแตร']);
 const old228=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<228};
 const nPut228=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r227'))return 0;/* วางหลังข่าวรอบ 227 ลงแล้วเท่านั้น ลำดับจึงแน่นอน */const o=NEWS.find(n=>n&&n.gd==='r228'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old228(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r228',h:H228,b:NB228.slice()});return 1}catch(e){bad('ข่าวรอบ 228',e)}return 0};
 const newsOk228=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r228');return !!n&&!NEWS.some(x=>x&&x!==n&&(old228(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen228=()=>{try{menu('คู่มือ '+TT228,GD228.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide228',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 228',e)}};
 const gPut228=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r228!==gOpen228){G0.r228=gOpen228;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT228);if(!e){G.push([TT228,GD228.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD228.length||e[1].some((t,i)=>t!==GD228[i])){e[1]=GD228.slice();f++}}}catch(e){}return f};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 229 (ผู้บงการสั่ง 13 ธ.ค. 2569 15:18 รถทะลุได้ทุกอย่าง ยกเว้นห้องและอาคาร) ---------- */
 const H229='รอบ 229: รถของคุณขับทะลุได้ทุกอย่าง ยกเว้นอาคารและห้อง';
 const NB229=['รถของคุณขับทะลุกำแพง รั้ว ประตูรั้ว แนวพุ่มไม้ ต้นไม้ แผงกั้นถนน และเกาะกลางถนนได้แล้ว ไม่ติดอีก ทางเท้าและพื้นนอกถนนยังจำกัดความเร็วเหมือนเดิม',
  'รถในจราจร คน สิ่งของ และรถของผู้เล่นคนอื่น รถของคุณขับทะลุผ่านไปได้ ไม่ต้องรอให้หลบ และไม่เบรกฉุกเฉินเพราะสิ่งเหล่านี้แล้ว',
  'ผนังอาคาร ประตูร้าน และพื้นข้างในอาคารหรือห้อง รถยังเข้าไม่ได้ ขับไปถึงแล้วเบรกฉุกเฉินหยุดให้ก่อนชน',
  'ขับอัตโนมัติด้วยปุ่ม M หาทางเองไปที่หมาย ข้างหน้ามีกำแพงหรือรั้วก็ขับทะลุไปได้เลย ทางยาวพอกันเลือกวิ่งบนถนนก่อน',
  'ประกาศโดย รักษ์ขนม'];
 const TT229='รถขับทะลุได้ทุกอย่าง รอบ 229',GD229=NB229.slice(0,NB229.length-1).concat(['ปุ่มเหมือนเดิม: M เลือกที่หมายแล้วรถขับไปเอง ลูกศรขึ้นเหยียบคันเร่ง ลูกศรลงเบรก']);
 const old229=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<229};
 const nPut229=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r228'))return 0;const o=NEWS.find(n=>n&&n.gd==='r229'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old229(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r229',h:H229,b:NB229.slice()});return 1}catch(e){bad('ข่าวรอบ 229',e)}return 0};
 const newsOk229=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r229');return !!n&&!NEWS.some(x=>x&&x!==n&&(old229(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen229=()=>{try{menu('คู่มือ '+TT229,GD229.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide229',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 229',e)}};
 const gPut229=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r229!==gOpen229){G0.r229=gOpen229;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT229);if(!e){G.push([TT229,GD229.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD229.length||e[1].some((t,i)=>t!==GD229[i])){e[1]=GD229.slice();f++}}}catch(e){}return f};
 /* ---------- ให้ระบบอื่นถาม ---------- */
 const cells=()=>{try{const W0=Tm();if(!C.has||!W0)return [];return body().map(c=>W0.loc(c[0],c[1])).filter(Boolean)}catch(e){return []}};
 const blkAt=(nx,ny,fx,fy)=>{try{{const rc=RN.cell.get(key9(nx,ny));if(rc&&rc!==RN.cell.get(key9(fx,fy)))return 'ชน'+CT[rc.t].n+'ของ '+rc.n}/* รอบ 223 ส่วนที่ 2: รถของผู้เล่นคนอื่นที่จอดอยู่เดินทะลุไม่ได้ ยืนติดอยู่ในตัวรถก้าวออกได้ */
  if(!C.has||C.on)return '';const bs=body();const hit=bs.some(c=>c[0]===nx&&c[1]===ny);if(!hit||gtAt(nx,ny))return '';/* รอบ 333 */if(bs.some(c=>c[0]===fx&&c[1]===fy))return '';return 'ชนรถเช่าของคุณ '+TY().n+' ยืนข้างรถแล้วกด Enter ขึ้นรถ'}catch(e){return ''}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 223 ---------- */
 const H23='รอบ 223: ร้านเช่ารถรื่นรมย์ รถยนต์ 6 คัน ขับเองได้ เกียร์ 1 ถึง 4 ห้องโดยสารเงียบ เปิดปิดกระจกได้';
 const NB23=['ร้านเช่ารถรื่นรมย์และปั๊มน้ำมันเปิดแล้ว อยู่ฝั่งใต้ของถนนเลียบเมือง ทางตะวันออกของร้านกาแฟ ตรงข้ามทางม้าลายฝั่งตะวันออก กด M เลือก เคาน์เตอร์ร้านเช่ารถรื่นรมย์ แล้วกด Enter',
  'มีรถ 17 คัน ราคาเช่าตามความหรูและความเร็ว รถเก๋งเล็กวันละ 250 บาท รถกระบะ 280 บาท รถเก๋งขนาดกลาง 420 บาท รถตู้ 12 ที่นั่ง 500 บาท รถอเนกประสงค์ 7 ที่นั่ง 640 บาท รถบรรทุกหกล้อ 700 บาท รถหรู 900 บาท รถบัสเล็ก 30 ที่นั่ง 1,000 บาท รถสปอร์ต 1,500 บาท ฟังรายละเอียดแต่ละคันได้ที่เคาน์เตอร์ ทั้งความเร็วของเกียร์ 1 ถึง 4 ขนาด น้ำหนัก และถังน้ำมัน',
  'ค่าเช่าเป็นวันจริง 1 วันคือ 24 ชั่วโมงจริงนับจากตอนจ่ายเงิน ต่อสัญญาได้ คืนก่อนกำหนดได้ที่เคาน์เตอร์ หมดเวลาบริษัทรับรถคืนเอง เกมเตือนก่อน 1 ชั่วโมง 10 นาที และ 1 นาที',
  'ขับรถ: ยืนข้างรถกด Enter เปิดประตูขึ้นรถ 3 สตาร์ทหรือดับเครื่อง 1 เกียร์ขึ้น 2 เกียร์ลง ลูกศรขึ้นเหยียบคันเร่ง ลงเบรก ซ้ายขวาเลี้ยว ตอนเร็วซ้ายขวาคือเปลี่ยนเลน 4 แตร 5 กระจก 6 หน้าปัด Esc ลงจากรถเครื่องยังติด Enter ในรถดับเครื่องแล้วลง',
  'รถใหญ่คือรถใหญ่ รถบรรทุกยาว 8 เมตร กว้าง 3 เมตร เร่งช้า เลี้ยวช้า ต้องใช้ทางกว้าง รถเล็กคล่องตัว ตัวรถกินที่บนถนนจริง ท้ายรถเดินตามทางของหน้ารถ ขับได้บนถนนเท่านั้น ห้ามขึ้นทางเท้า',
  'เข้าไปในรถแล้วเสียงข้างนอกเบาและทึบลงตามความหรูของรถ รถหรูเงียบที่สุด กด 5 เปิดกระจก เสียงข้างนอกดังเข้ามา เสียงเครื่องในรถและนอกรถเป็นเสียงบันทึกจริงของแต่ละคัน คนรอบตัวได้ยินเครื่อง แตร ประตู และกระจกของคุณ',
  'รถทุกคันมีระบบเบรกฉุกเฉินอัตโนมัติ เจอรถ คน หรือสิ่งกีดขวางข้างหน้า รถเบรกเองให้หยุดก่อนถึง น้ำมันเต็มถังตอนรับรถ เติมได้ที่ตู้จ่ายน้ำมันของร้าน ราคาจริงหน้าปั๊ม',
  'ประกาศโดย รักษ์ขนม'];
 const H23B='รอบ 223 ส่วนที่ 2: เห็นรถของผู้เล่นคนอื่น ปุ่ม Tab หารถเจอ เมนู M มีหมวดรถยนต์ รถที่จอดอยู่เดินชนได้';
 const NB23B=['เห็นรถของผู้เล่นคนอื่นแล้ว รถที่จอดอยู่กินที่ตามขนาดจริง เดินชนได้ ต้องเดินอ้อม รถบนถนนก็หยุดก่อนถึง ส่วนรถที่กำลังวิ่ง เกมบอกตำแหน่งตามคนขับ ไม่กินที่',
  'กด Tab หารถได้ ทั้งรถของคุณและรถของผู้เล่นคนอื่นที่อยู่ไม่เกิน 39 ก้าว ยืนข้างรถของคนอื่นแล้วกด Enter ฟังว่าเป็นรถของใคร ขนาดเท่าไร ขึ้นได้เฉพาะรถของตัวเอง',
  'กด M มีหมวดรถยนต์ในย่านอยู่บนสุด กด Enter เปิดรายการรถ เรียงจากใกล้ไปไกล เลือกคันไหนแล้วกด Enter เกมเดินไปให้ ถ้านั่งในรถอยู่ รถขับไปเอง',
  'ลานร้านเช่ารถมีช่องรับรถ 10 ช่อง เช่ารถแล้วพนักงานจอดให้ในช่องแรกที่ว่าง',
  'จอดรถนอกลานร้านได้ 20 นาที เกมเตือนตอน 15 นาที เกินนั้นรถลากนำกลับไปจอดที่ลานร้าน ไม่มีค่าปรับ ออกจากเกมไปเกิน 25 นาที ร้านเก็บรถเข้าโรงรถ ผู้เล่นคนอื่นไม่เห็น กลับเข้าเกมแล้วรถออกมาจอดให้ ถ้าที่เดิมมีรถคันอื่นจอดอยู่ พนักงานย้ายไปช่องรับรถที่ว่าง',
  'ประกาศโดย รักษ์ขนม'];
 const old23=n=>{const g=String(n&&n.gd||'');const m=/^r(\d{3})/.exec(g);return !!m&&+m[1]<223};
 const nPut23=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&/^r222/.test(String(n.gd||''))))return 0;
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r223'&&Number.isFinite(n.id)&&(old23(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r223');
   let f=0,o2=o;if(o){if(o.id<=mx){o.id=mx+10;f=1}}else{o2={id:mx+10,/* เว้นเลข 9 ช่อง: ข่าวส่วนย่อยของรอบก่อนที่ลงทีหลังได้เลขต่อจากเลขสูงสุดของรอบเก่า จะไม่ชนหรือเลยข่าวรอบ 223 (บั๊กรอบ 223: บัญชีทั่วไป ข่าวรอบ 222 ส่วนที่ลงทีหลังได้เลขเท่ากัน rc_news ฟ้องชั่วคราว) */d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r223',h:H23,b:NB23.slice()};NEWS.push(o2);f=1}
   /* รอบ 223 ส่วนที่ 2 อยู่เหนือข่าวรอบ 223 เสมอ */const q=NEWS.find(n=>n&&n.gd==='r223b');if(!q){NEWS.push({id:o2.id+1,d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r223b',h:H23B,b:NB23B.slice()});f=1}else if(!(q.id>o2.id)){q.id=o2.id+1;f=1}return f}catch(e){bad('ข่าวรอบ 223',e)}return 0};
 const newsOk23=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r223'),q=NEWS.find(x=>x&&x.gd==='r223b');return !!n&&!!q&&q.id>n.id&&!NEWS.some(x=>x&&x!==n&&x!==q&&(old23(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const TT23='ร้านเช่ารถและรถยนต์ รอบ 223',GD23=NB23.slice(0,7).concat(NB23B.slice(0,5),HOW).map(t=>t.replace('ขับได้บนถนนเท่านั้น ห้ามขึ้นทางเท้า','ตั้งแต่รอบ 224 ขับได้ทุกพื้นกลางแจ้ง นอกถนนจำกัดความเร็วตามพื้น').replace('ขนาดเท่าไร ขึ้นได้เฉพาะรถของตัวเอง','ขนาดเท่าไร ตั้งแต่รอบ 224 ขึ้นเป็นผู้โดยสารได้ตามจำนวนเบาะ'));/* รอบ 224: คู่มือไม่บอกกฎเก่าที่เปลี่ยนแล้ว ข่าวรอบ 223 เก็บข้อความเดิมไว้ครบ */
 const gOpen23=()=>{try{menu('คู่มือ '+TT23,GD23.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 223',e)}};
 const gPut23=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r223!==gOpen23){G0.r223=gOpen23;f++}if(G0.r223b!==gOpen23){G0.r223b=gOpen23;f++}/* รอบ 223 ส่วนที่ 2: ข่าว r223b เปิดคู่มือละเอียดเดียวกัน (คู่มือมีเรื่องรถของผู้เล่นคนอื่นแล้ว) ตัวตรวจตอนเริ่มกำหนดให้ข่าวทุกข่าวมีคู่มือ */}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT23);if(!e){G.push([TT23,GD23.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD23.length||e[1].some((t,i)=>t!==GD23[i])){e[1]=GD23.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด และข้อทดสอบตัวเอง ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const BADX=new RegExp(['Li','fe\\s*in\\s*Na','ture|Aud','io\\s*Wan','der'].join(''),'i');/* รอบ 224 ตรวจแก้ (ผู้บงการสั่ง 13 ธ.ค. 2569 ห้ามเอ่ยถึงเกมอื่นในเกมและหน้าเว็บ): ประกอบคำจากชิ้นส่วน ตัวสร้างไฟล์ตรวจว่าทั้งไฟล์ไม่มีชื่อนี้เลย */
 const ALLT=()=>{const F={u:'x',n:'ทดสอบ',t:0,s:0};return [H246,TT246,H402,TT402].concat(NB402,GD402,[H249,TT249,H23,H23B,TT23,H224,TT224,H227,TT227,PK227,PKX,H228,TT228,H229,TT229]).concat(PSRC,HOW,RULE,NB23,NB23B,NB224,GD224,NB227,GD227,NB228,GD228,NB229,GD229,NB246,GD246,NB249,GD249,AR227,['lane','back','gone'].map(h=>yTxt('รถเก๋ง',h)),['ถอยเลี้ยวซ้าย ท้ายรถหันไปทาง'+DIRN[6]+' ถอยต่อแล้วหัวรถจะหันไปทาง'+DIRN[2],'ถอยเลี้ยวขวาไม่ได้ ท้ายรถติดรถเก๋ง',' ข้างหน้าติด ถอยหลังออกก่อน 3 ก้าว แล้วเลี้ยวไปตามทาง'],[].concat(...CT.map(carInfo)),CT.map(carLine),Object.values(DO),[0,1,2].map(k=>remName(Object.assign({},F,{s:k}))),CT.map((t,i)=>remName(Object.assign({},F,{t:i}))))};
 const selfT=()=>{const E=[],T=(c,m)=>{if(!c)E.push(m)};
  T(CT.length===17&&CT.every(t=>t.V.length===4&&t.V.every((v,i)=>v>0&&(i===0||v>t.V[i-1]))&&t.R>0&&t.R<t.V[0]&&t.L>=4&&t.W>=2&&t.fr>=1&&t.fr<t.L&&t.tank>0&&t.cons>0&&t.p>0&&!!FUEL[t.fu]&&t.f.length===6&&t.f.every(f=>/^r_(lnc\d[a-z]|mwc[a-z]+)_1$/.test(f))&&t.g.length===6&&t.g.every(g=>g>0&&g<=1)&&t.cab[0]>0&&t.cab[0]<1&&t.cab[1]>200&&t.rx>=40),'ตารางรถผิด');
  T(CT.slice(0,6).every((t,i)=>i===0||t.p>CT[i-1].p)&&byPr().length===CT.length&&byPr().every((k,i,a)=>i===0||CT[k].p>CT[a[i-1]].p),'ราคาเช่าต้องเรียงจากถูกไปแพง (เมนูร้านเรียงตามราคา)');
  T(CT[13].V[3]===Math.max(...CT.map(t=>t.V[3]))&&CT[4].lux===5&&CT[3].L>CT[0].L&&CT[3].W>CT[0].W&&CT[9].L===Math.max(...CT.map(t=>t.L))&&CT[10].L>CT[3].L,'ซูเปอร์คาร์ต้องเร็วสุด รถหรูหรูสุด รถพ่วงยาวสุด รถบรรทุกใหญ่กว่ารถเล็ก');
  T(CT.every(t=>!t.ml||t.ml.length>=3&&t.ml.every((q,i,a)=>/^r_mwcq[a-h][a-d]_1$/.test(q[0])&&q[1]>300&&(!i||q[1]>a[i-1][1]))&&t.ml[0][1]<=t.id*1.1&&t.rd/t.ml[t.ml.length-1][1]<2.3&&t.ic>=600&&t.f[0]===t.ml[0][0]&&t.f[1]===t.ml[0][0]),'เสียงเครื่องหลายชั้นของรถรุ่นใหม่ผิด');
  T(CT.every((t,i)=>[t.id,(t.id+t.rd)/2,t.rd].every(r=>{const q=crDec('cr'+crEnc(i,r));return !!q&&q[0]===t&&Math.abs(t.id+(t.rd-t.id)*q[1]/9-r)<=(t.rd-t.id)/(t.ml?68:17)}))&&!crDec('crx')&&!crDec('crp')&&!crDec('cr0a')&&!crDec('crh0'),'รหัสเสียงเครื่องเข้าและถอดไม่ตรงกัน');
  T(CT.every(t=>{if(!t.ml)return true;for(let r=t.id;r<=t.rd;r+=50){const W=mlW(t.ml,r,()=>true),n=W.filter(w=>w>.01).length,e=W.reduce((a,w)=>a+w*w,0);if(n<1||n>2||Math.abs(e-1)>.01)return false}return true}),'ชั้นเสียงเครื่องดังซ้อนหรือเงียบ');
  T(CT.every(t=>{const s=t100(t);return s>3&&s<30&&t.P>0&&t.cd>0&&t.kg>0}),'อัตราเร่งไม่สมจริง');
  T(GN(-1)==='เกียร์ถอยหลัง'&&GN(0)==='เกียร์ว่าง'&&GN(4)==='เกียร์ 4','ชื่อเกียร์ผิด');
  T(NB249.length===5&&GD249.length===7,'ข่าวหรือคู่มือรอบ 249 ผิด');
  T(CT.every(t=>Math.abs(rateT(t,t.id)-1)<.01&&(t.ml?Math.abs(rateT(t,t.rd)-t.rd/t.id)<.01:rateT(t,t.rd)<=2.6)&&rateT(t,t.rd)>1.5&&rateT(t,NaN)>=.8),'ระดับเสียงตามรอบเครื่องผิด');
  const t0={x:C.x,y:C.y,h:C.h,tr:C.tr,t:C.t};try{C.x=100;C.y=100;C.h=2;C.tr=[[100,100,2]];CT.forEach((t,i)=>{C.t=i;const b=bodyOf(100,100,2,[[100,100,2]],t);T(b.length===t.L*t.W&&new Set(b.map(c=>key9(c[0],c[1]))).size===b.length,'ขนาดตัวรถบนกริดผิด '+t.k);
    T(b.some(c=>c[0]===101&&c[1]===100)&&b.some(c=>c[0]===100-(t.L-t.fr-1)&&c[1]===100)&&b.some(c=>c[0]===100&&c[1]===100-(t.W-1))&&!b.some(c=>c[1]>100),'ตัวรถต้องอยู่หลังและซ้ายของคนขับ '+t.k)})}finally{Object.assign(C,t0)}
  T(Math.abs(FUEL.g95[1]-38.19)<.001&&Math.abs(FUEL.dsl[1]-39.34)<.001,'ราคาน้ำมันผิด');
  T(ALLT().every(t=>typeof t==='string'&&t.trim()&&!BAD.test(t)&&!BADX.test(t)),'ข้อความเสียหรือมีคำต้องห้าม');
  T(leadV(null,0)===0&&leadV({v:5,hx:DXF[C.h],hy:DYF[C.h]},false)===5&&leadV({v:5,hx:-DXF[C.h],hy:-DYF[C.h]},false)===0&&leadV({v:5,hx:DXF[C.h],hy:DYF[C.h]},true)===0&&TOWB===180000&&GD224.indexOf(PK227)>=0&&!GD224.some(t=>/^ห้ามจอด/.test(t))&&GD227.length===NB227.length&&rvTr(-1).rd===(C.h+6)%8&&rvTr(-1).nh===(C.h+2)%8&&rvTr(1).rd===(C.h+2)%8&&rvTr(1).tr.length===TY().L-TY().fr,'ตัวแก้รอบ 227 (ตามรถคันหน้า รถลาก คู่มือ ถอยเลี้ยว) ผิด');
  T(SHARED.indexOf('r_mwrevb_1')>=0&&SHARED.indexOf('r_mwtbrk_1')>=0&&SHARED.indexOf('r_mwair_1')>=0&&GD228.length===NB228.length&&NUP.test('b_news225')&&NUP.test('au_news226')&&NUP.test('rc_news228')&&!NUP.test('rc_news224')&&!NUP.test('rc_news')&&CT.every(t=>/^(mwthorn|mwrchb|mwrchr)$/.test(t.hp))&&CT.some(t=>t.k==='trk'),'ตัวแก้รอบ 228 (เสียงเตือนถอยหลัง ยางลาก ลมเบรก ลำดับข่าว) ผิด');
  try{const W0=Wd(),kk=W0.TN.indexOf('กำแพง'),kb=W0.TN.indexOf('ผนังอาคาร');let cw=null,cb=null;for(let t=0;t<W0.N&&!(cw&&cb);t++)for(let l=0;l<W0.N&&!(cw&&cb);l++){const k=W0.tileL(l,t);if(k===kk&&!cw)cw=[W0.X0+l,W0.Y0+t];if(k===kb&&!cb)cb=[W0.X0+l,W0.Y0+t]}{const x9=C.x,y9=C.y;let ok9=false;try{if(cw){C.x=cw[0];C.y=cw[1]}/* รอบ 236: ข้อนี้ถามกฎของโลกปัจจุบัน ต้องวางรถไว้ในโลกปัจจุบันชั่วขณะก่อนถาม เดิมถ้ารถของผู้เล่นจอดอยู่โลกอื่น (เรียกรถมาโลกผู้ฝึกตน) ตัวถามตอบตามกฎของโลกนั้น ข้อทดสอบจึงฟ้องผิดทั้งที่เกมถูก */ok9=bldK().size===10&&!!cw&&!!cb&&cellWhy(cw[0],cw[1],1)===''&&/ผนังอาคาร/.test(cellWhy(cb[0],cb[1],1))&&GD229.length===NB229.length}finally{C.x=x9;C.y=y9}T(ok9,'ตัวแก้รอบ 229 (รถทะลุได้ทุกอย่างยกเว้นอาคาร) ผิด')}}catch(e){E.push('ตรวจรอบ 229 ไม่ได้')}
  T(typeof padClk==='function'&&typeof padOn==='function'&&SEATR>=140&&Number.isInteger(C.rpN)&&Number.isInteger(C.padN)&&BADX.test(['li','fe in na','ture'].join(''))&&!BADX.test('เกมต้นแบบ'),'ตัวแก้รอบ 224 (ปุ่มกดค้าง แผงปุ่มสัมผัส ระยะกลับที่นั่ง ตัวกันชื่อเกมอื่น) หาย');
  T(NB23.length===8&&NB23B.length===6&&GD23.length===12+HOW.length,'ข่าวหรือคู่มือรอบ 223 ผิด');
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
   T(['c1|17|0|'+eS+'|'+x0+'|'+y0+'|0|','c1|0|0|'+eS+'|'+x0+'|'+y0+'|1|','c1|0|0|'+(eS-7200)+'|'+x0+'|'+y0+'|0|','c1|0|0|'+eS+'|'+dsk[0]+'|'+dsk[1]+'|0|','c1|0|2|'+eS+'|'+x0+'|'+y0+'|0|','c1|0|0|'+eS+'|'+x0+'|'+y0+'|0|x','x'].every(m=>!dec('t',{n:'ทดสอบ',m,t:now},now))&&!dec('t',{n:5,m:'c1|0|0|'+eS+'|'+x0+'|'+y0+'|0|',t:now},now),'ข้อความรถเสียหรือหมดสัญญาต้องไม่นับ')}catch(e){E.push('ตรวจช่องรับรถและข้อความรถของผู้เล่นคนอื่นไม่ได้ '+e.message)}
  /* รอบ 246: ร้านเช่ารถในย่านใหม่ 3 สาขา ทุกช่องรับรถจอดรถบรรทุกได้ อยู่ในลานของสาขา มีประตูลงได้ แผนที่ของเขตใช้กับตัวหาเส้นทางของรถได้ (กว้างเท่ายาว) */
  try{const D9=MW.sys.dist;if(D9&&Array.isArray(D9.RCB)){const RB=D9.RCB.filter(b=>!b.mk);T(RB.length===3,'ร้านเช่ารถในย่านใหม่ต้องมี 3 สาขา');RB.forEach(b=>{const R=b.R,V=Gv(b.ox+R.bay[0],b.oy+R.bay[1]);T(!!V&&V.ZID===b.zid&&V.N===V.NH&&rcB(b.ox+R.desk[0],b.oy+R.desk[1])===b,b.n+' แผนที่ของเขตหรือสาขาผิด');
    R.bays.forEach((q,i)=>{const bx=b.ox+q[0],by=b.oy+q[1],cs=bodyOf(bx,by,0,[[bx,by,0]],CT[3]);T(cs.every(c=>carOk(c[0],c[1]))&&lotHas(cs)&&!!doorOf(bx,by,0,CT[3],cs),b.n+' ช่องรับรถที่ '+(i+1)+' จอดรถบรรทุกไม่พอ')})})}
   T(NB246.length===5&&GD246.length===6&&!!rcB(Wd().X0+Wd().RC.desk[0],Wd().Y0+Wd().RC.desk[1]),'ข่าวหรือคู่มือรอบ 246 หรือร้านเช่ารถรื่นรมย์ผิด')}catch(e){E.push('ตรวจร้านเช่ารถในย่านใหม่ไม่ได้ '+e.message)}
  /* รอบ 224: แบ่งเบาะแบบเดียวกันทุกเครื่อง ข้อความผู้โดยสาร พื้นและความเร็ว ข่าวและคู่มือ */
  try{const now=sNow(),eS=Math.floor(now/1000)+3600,o={u:'own1',t:3,e:eS*1000,ej:0},rows=new Map(),mk=(u,s,dt,j)=>rows.set(u,{n:'คน'+u,m:'p1|own1|'+s+'|3|'+eS+'|'+(j|0),t:now-dt});
   mk('pa',1,9000);mk('pb',1,8000);mk('pc',2,7000);const L=seatsOf(o,rows,null);T(L.length===2&&L[0].u==='pa'&&L[0].seat===1&&L[1].u==='pb'&&L[1].seat===2&&!L.some(r=>r.u==='pc'),'แบ่งเบาะรถบรรทุก 3 ที่นั่งผิด (คนที่ขึ้นก่อนได้เบาะก่อน เต็มแล้วคนหลังไม่ได้นั่ง)');
   mk('pd',1,6000,5);T(seatsOf(o,rows,null).length===2&&seatsOf(Object.assign({},o,{ej:5}),rows,null).map(r=>r.u).join()==='pd','ผู้โดยสารที่ขึ้นก่อนเจ้าของเชิญลงต้องไม่นับ');
   T(seatsOf(o,rows,u=>u!=='pa').map(r=>r.u+r.seat).join()==='pb1,pc2','คนที่ออฟไลน์แล้วต้องไม่กินเบาะ');
   const r0=rDec('pz',{n:'ทดสอบ',m:'p1|own1|2|3|'+eS+'|0',t:now},now);T(!!r0&&r0.o==='own1'&&r0.s===2&&r0.t===3&&r0.e===eS*1000&&r0.j===0,'ถอดข้อความผู้โดยสารผิด');
   T(['p1|own1|2|17|'+eS+'|0','p1|own 1|2|3|'+eS+'|0','p1|own1|2|3|'+eS,'x'].every(m=>!rDec('pz',{n:'ทดสอบ',m,t:now},now))&&!rDec('pz',{n:'ทดสอบ',m:'p1|own1|2|3|'+eS+'|0',t:now+600000},now),'ข้อความผู้โดยสารเสียต้องไม่นับ');
   T(CT.every((t,i)=>{for(let s=1;s<t.seat;s++){const n=seatName(i,s);if(!n||BAD.test(n))return false}return true})&&seatName(2,11)==='เบาะแถว 5 ซ้าย'&&seatName(0,1)==='เบาะหน้าข้างคนขับ','ชื่อเบาะผิด');
   T(SURF.side[0]==='ทางเท้า'&&SURF.side.length===1&&SURF.grass[0]==='สนามหญ้า'&&!(C.cap>0),'บอกพื้นผิด หรือยังจำกัดความเร็วตามพื้น');
   T(XF.van[0]==='r_mwexb_1'&&XF.trk[1]>XF.van[1]&&XF.trk[2]<1&&CT.every(t=>!!XF[t.k]||!!t.ml),'เสียงท่อไอเสียของรถไม่ครบหรือรถใหญ่ไม่ทุ้มกว่า');
   T(!OWQ(-1,5)&&wid(-3,-3)===''&&!owWhy(-1,-1)===false&&CALLR>=3,'ตัวตรวจโลกนอกโลกปัจจุบันรับพิกัดติดลบ');
   T(ttEnc().length<=90&&TTRE.test(ttEnc()),'ช่องล็อกประตูผิดรูป');
   T(NB224.length>=6&&GD224.length>=10&&NB224.concat(GD224,[H224,TT224]).every(t=>typeof t==='string'&&t.trim()&&!BAD.test(t)),'ข่าวหรือคู่มือรอบ 224 ผิด')}catch(e){E.push('ตรวจระบบผู้โดยสารไม่ได้ '+e.message)}
  return E};
 const fileList=()=>{const o=new Set();CT.forEach(t=>{t.f.forEach(f=>o.add(f));if(t.ml)t.ml.forEach(q=>o.add(q[0]));o.add(t.hn);if(XF[t.k])o.add(XF[t.k][0]);['dr','ps','rr'].forEach(w=>{if(Array.isArray(t[w]))t[w].slice(0,2).forEach(f=>o.add(f))})});SHARED.forEach(f=>o.add(f));['r_mwcbxa_1','r_mwcbxb_1'].forEach(f=>o.add(f));return Array.from(o)};/* รอบ 248: ประตูตามรุ่น ประตูสไลด์ ประตูท้าย และวางกล่องของงานขนของ */
 const eject=()=>{if(RD.on){rEnd('',1);return true}/* รอบ 224: หมดสติตอนนั่งรถคนอื่น ลงข้างรถ */if(!C.on)return false;C.v=0;C.on=0;C.th=0;C.br=0;C.auto=0;C.path=null;cabSet(1);pkSet();ptSync();svPut(1,1);return true};
 /* ---------- รอบ 230: ช่วยของระบบรถนอกโลกปัจจุบัน เรียกรถ เสียงท่อไอเสีย ---------- */
 const ptWant=()=>C.has&&!C.on&&(MW.inMw?!owCar():owHere()&&owCar());/* จุดรถในแผนที่ มีเมื่อรถกับเจ้าอยู่โลกเดียวกัน */
 /* รอบ 324: ปุ่ม Tab นอกโลกปัจจุบัน ไม่มีอสูรให้เลือก = หารถใกล้ตัว แบบเดียวกับ Tab ของโลกปัจจุบัน ไม่มีรถก็เงียบเหมือนเดิม (คำสั่งรอบ 173) */
 const OT={sel:null},owTab=d=>{try{if(MW.inMw||!inDrv()||indoor())return false;const ds=w=>Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y)),L=W.filter(w=>w&&w.crv&&!w.mw&&ds(w)<=30).sort((a,b)=>ds(a)-ds(b));if(!L.length)return false;let i=L.indexOf(OT.sel);i=i<0?(d<0?L.length-1:0):(i+(d<0?-1:1)+L.length)%L.length;const w=L[i];OT.sel=w;goal=w;walk=false;tell(nmS(w.n)+' '+rel(w.x-S.x,w.y-S.y)+' '+(i+1)+' จาก '+L.length+MW.hint('tab','กด Shift N เดินไปเอง','แตะปุ่ม เดินต่อไปที่หมาย'),1);return true}catch(e){bad('ปุ่ม Tab หารถ',e);return false}};
 const owKey=a=>{try{if(MW.inMw||!owHere())return false;return key(a)}catch(e){bad('ปุ่มรถนอกโลกปัจจุบัน',e);return false}};
 const owCtx=L=>{try{if(MW.inMw||!owHere()||(!C.has&&!RD.on&&!remNear(2)))return null;const o=C.on||RD.on?[]:L.slice();/* รอบ 324: ผู้โดยสาร และคนที่ยืนข้างรถของคนอื่นโดยไม่มีรถของตัวเอง */ctx((t,f,k,cue)=>o.push([t,f,k,!!cue]));return o}catch(e){bad('ปุ่มตามสถานการณ์ของรถนอกโลกปัจจุบัน',e);return null}};
 const owBlk=(nx,ny,fx,fy)=>MW.inMw?'':blkAt(nx,ny,fx,fy);/* นอกโลกปัจจุบัน รถที่จอดอยู่กินที่ตามขนาดจริง เดินทะลุไม่ได้ */
 /* ขับอัตโนมัตินอกโลกปัจจุบัน: A* บนสถานะ ช่อง x ทิศ 4 ทิศ ก้าวตรง 1 เลี้ยวกับที่ TURN ตัวรถทั้งความกว้างต้องผ่านได้ จบเมื่อห่างที่หมายไม่เกิน 1 ก้าว
    ที่หมายอยู่ในอาคารหรือห้อง ไปจอดช่องที่ใกล้ที่สุดที่ไปถึงในระยะ 30 ก้าว ค้นไม่เกิน OWRMAX สถานะ (กันค้าง) */
 const OWRMAX=160000;
 const owRoute=(gx,gy)=>{try{if(!Number.isFinite(gx)||!Number.isFinite(gy))return null;const T=TY(),rr=T.W-1;
   const okC=(x,y,h)=>{if(owWhy(x,y))return false;for(let k=1;k<=rr;k++)if(owWhy(x-RX9(h)*k,y-RY9(h)*k))return false;return true};
   const K=(x,y,h)=>(y*65536+x)*8+h,XY=k=>{const h=k%8,r=(k-h)/8,x=r%65536;return [x,(r-x)/65536,h]},hz=(x,y)=>Math.abs(x-gx)+Math.abs(y-gy);
   const g=new Map(),par=new Map(),H=[];
   const push=(f,k)=>{H.push([f,k]);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;const t=H[p];H[p]=H[i];H[i]=t;i=p}};
   const pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===i)break;const q=H[m];H[m]=H[i];H[i]=q;i=m}}return t};
   const s0=K(C.x,C.y,C.h);g.set(s0,0);push(hz(C.x,C.y),s0);let best=s0,bd=hz(C.x,C.y),n=0,end=-1;
   while(H.length&&n<OWRMAX){const e=pop(),k=e[1],q=XY(k),x=q[0],y=q[1],h=q[2],c=g.get(k);if(e[0]>c+hz(x,y)+1e-9)continue;n++;
    if(Math.max(Math.abs(x-gx),Math.abs(y-gy))<=1){end=k;break}const dd=hz(x,y);if(dd<bd){bd=dd;best=k}
    const nx=x+DXF[h],ny=y+DYF[h];if(okC(nx,ny,h)){const k2=K(nx,ny,h),c2=c+1;if(!(g.get(k2)<=c2)){g.set(k2,c2);par.set(k2,k);push(c2+hz(nx,ny),k2)}}
    for(const t of [2,6]){const h2=(h+t)%8;if(!okC(x,y,h2))continue;const k2=K(x,y,h2),c2=c+TURN;if(!(g.get(k2)<=c2)){g.set(k2,c2);par.set(k2,k);push(c2+hz(x,y),k2)}}}
   let k=end;if(k<0){const q=XY(best);if(best===s0||Math.max(Math.abs(q[0]-gx),Math.abs(q[1]-gy))>30)return null;k=best}
   const qe=XY(k),far=Math.max(Math.abs(qe[0]-gx),Math.abs(qe[1]-gy)),p=[];
   while(k!==s0&&k!==undefined){const q=XY(k);if(!p.length||p[0][0]!==q[0]||p[0][1]!==q[1])p.unshift([q[0],q[1]]);k=par.get(k)}
   if(p.length&&p[0][0]===C.x&&p[0][1]===C.y)p.shift();C.owrN=n;return {p,rv:0,far,pk:1,n}}catch(e){bad('หาทางนอกโลกปัจจุบัน',e);return null}};
 const rte=(x,y,xb)=>owCar()?owRoute(x,y):route(x,y,xb);
 function* rteG(x,y,xb,sl){return owCar()?owRoute(x,y):yield* routeG(x,y,xb,sl)}
 /* ปุ่ม Backspace เรียกรถมาข้างตัว ใช้ได้ทุกโลก (ผู้บงการสั่ง 13 ธ.ค. 2569 15:13) รถมาจอดในระยะ 1 ถึง 6 ก้าว หันทางเดียวกับเจ้าก่อน ประตูรถห่างเจ้าไม่เกิน 2 ก้าว
    ไม่จอดทับอาคาร ห้อง รถคันอื่น คน และจุดที่กด Enter ได้ เสียงปิดประตูรถดังที่ตัวรถ (คนรอบตัวได้ยิน) รถเครื่องติดอยู่ที่โลกอื่นดับเครื่องก่อนมา */
 const CALLR=6;
 const callWhy=()=>{if(!C.has)return 'ยังไม่มีรถ เช่าได้ที่ร้านเช่ารถ';if(C.on)return 'คุณนั่งอยู่ในรถแล้ว';if(RD.on)return 'ลงจากรถก่อน';
   if(PAX.L.length)return 'มีผู้โดยสารในรถ '+PAX.L.length+' คน';const ob=otherOn();if(ob)return ob;if(indoor())return 'ออกไปข้างนอกก่อน';
   if(!inDrv()||(MW.inMw&&!Wl(S.x,S.y)))return 'ตรงนี้รถเข้าไม่ได้';/* รอบ 246: ชั้นสถานี ตู้รถไฟ เรือ อุทยาน รถเข้าไม่ได้ */if(!MW.inMw){const b=owBusy();if(b)return b}if(Date.now()<(C.callU||0))return 'รถกำลังมา รอสักครู่';return ''};
 const callSpot=()=>{const T=TY(),mw=MW.inMw,hs=[S.f,0,2,4,6].filter((h,i,a)=>[0,2,4,6].indexOf(h)>=0&&a.indexOf(h)===i);
   const okC=(x,y)=>mw?(!!Wl(x,y)&&Gv(x,y)===Gv(S.x,S.y)&&gOk(x,y)&&!occWhy(x,y)):(!owWhy(x,y)&&!RN.cell.has(key9(x,y))&&!ptAt(x,y));
   for(const q9 of [1,0])/* รอบ 333: หาที่ที่ไม่ขวางทางเข้าออกก่อน */for(let r=1;r<=CALLR;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=S.x+dx,y=S.y+dy;
    for(const h of hs){const cs=bodyOf(x,y,h,[[x,y,h]],T);if(cs.some(c=>c[0]===S.x&&c[1]===S.y)||!cs.every(c=>okC(c[0],c[1])&&!(q9&&gtAt(c[0],c[1],1))))continue;const dc=doorOf(x,y,h,T,cs);if(!dc||Math.max(Math.abs(dc[0]-S.x),Math.abs(dc[1]-S.y))>2)continue;return [x,y,h]}}return null};
 const call=()=>{try{const w=callWhy();if(w){tell(w,1);return false}const T=TY(),sp=callSpot();if(!sp){tell('ไม่มีที่จอด ขยับไปที่โล่งก่อน',1);return false}
   if(C.eng&&wid(C.x,C.y)!==wid(S.x,S.y)){C.eng=0;C.th=0;C.rpm=0;vClose(1);if(EV.sent){EV.sent=0;mp('crx')}}
   C.callU=Date.now()+2500;C.x=sp[0];C.y=sp[1];C.h=sp[2];C.tr=[[sp[0],sp[1],sp[2]]];C.v=0;C.th=0;C.br=0;C.auto=0;C.path=null;C.prog=0;C.pkT=0;C.pkHT=0;C.callN=(C.callN|0)+1;
   pkSet();ptSync();maskSync();svPut(1);wantAll(C.t);pl(drOf(C.t)[1],dg(drOf(C.t)[1]));mp(drOf(C.t)[3]);const dc=doorCell()||[C.x,C.y];
   const pw9=owCar()?parkWhy():'';tell(SN(T)+'มาแล้ว อยู่'+dirTxt(dc[0],dc[1])+(pw9?' '+pw9:''),1);return true}catch(e){bad('เรียกรถ',e);return false}};
 const callA=()=>{call()};
 /* รอบ 324: เสียงชนรถเป็นเสียงเดียวกันทุกโลก (รหัส mw1_car_parked) โลกปัจจุบันระบบเสียงของเมืองเตรียมไว้ให้ โลกอื่นเตรียมเองเมื่อมีรถจอดในระยะ 12 ก้าว เดินชนครั้งแรกจึงดังทันที */
 const BMP={t:0,n:0};const bmpWant=now=>{try{if(now-BMP.t<2000)return;BMP.t=now;if(C.on||RD.on||!(ptWant()&&dist()<=12||remNear(12)))return;const L=window.__WB192&&window.__WB192.PL?window.__WB192.PL.mw1_car_parked:null,U=U9(),K=U&&U.KN;if(!Array.isArray(L)||!K||!U.knWant)return;L.forEach(e=>{if(!K.url[e[0]])return;if(!K.buf[e[0]])BMP.n++;U.knWant(e[0])/* เรียกทุกครั้ง: จดเวลาที่ใช้ล่าสุดด้วย ไม่อย่างนั้นตัวคืนหน่วยความจำทิ้งไฟล์ตอนยืนอยู่ข้างรถนานเกิน 8 วินาที */})}catch(e){bad('เตรียมเสียงชนรถ',e)}};
 /* ตัวกันของ B324-01: เอาช่องของรถที่จอดใกล้ตัวไปถามทางที่การเดินใช้จริง (MW.blk แล้ว MW.bumpK) ต้องได้รหัสเสียงชนรถ ถามจากช่องที่อยู่นอกตัวรถ จึงไม่ขึ้นกับที่ยืน */
 const bmpCell=()=>{if(MW.inMw||C.on||RD.on||!inDrv()||indoor())return null;const f9=L=>L.find(c=>!gtAt(c[0],c[1]))||null;/* รอบ 333: ช่องรอบประตูมิติเดินผ่านได้โดยตั้งใจ */if(ptWant()&&dist()<=12)return f9(body());const o=remNear(12);return o&&o.s!==2?f9(bodyRem(o)):null};
 const bmpOk=()=>{const q=bmpCell();if(!q||!RN.cell.has(key9(q[0],q[1]))&&!(ptWant()&&dist()<=12))return true;return typeof MW.blk==='function'&&!!MW.blk(q[0],q[1],-9,-9)&&typeof MW.bumpK==='function'&&MW.bumpK(q[0],q[1])==='mw1_car_parked'};
 /* ---------- รอบ 324 ข่าว F5 และคู่มือ (คัดลอกแบบรอบ 312 ของ jade-gear.js) ---------- */
 const H324='รถใช้ได้ครบทุกอย่างในโลกผู้ฝึกตนแล้ว',NB324=['เพื่อนขึ้นรถไปด้วยกันได้ ยืนข้างรถแล้วกด Enter บนโทรศัพท์แตะปุ่ม ขึ้นรถ','ปิดกระจกแล้วข้างนอกเงียบลง เปิดกระจกแล้วข้างนอกดังเข้ามา กด 5','เพลงในรถดังออกมานอกรถ คนที่อยู่ใกล้ได้ยินตามระยะ','เดินชนรถได้ยินเสียงชนรถเสียงเดียวกันทุกแผนที่','นั่งขับอยู่กด 8 ต่อสัญญารถหรือเรียกรถเติมน้ำมันได้'];
 const H324B='ออกแล้วเข้ารถ เพลงเดิมเล่นต่อ ไม่มีโฆษณาซ้ำ',NB324B=['ลงจากรถแล้วกลับขึ้นรถ เพลงเดิมเล่นต่อทันที ไม่โหลดใหม่ จึงไม่มีโฆษณาเพิ่ม','เปิดเพลงใหม่แล้วเจอโฆษณา จอดรถ เปิดเมนูเพลงในรถ เลือก ข้ามโฆษณา ไปที่ตัวเล่น YouTube แล้วกดปุ่มข้าม','เมนูแผนที่ กด M มีหมวดรถยนต์ และกด Tab หารถใกล้ตัวได้ทุกโลก','คนขับต่อสัญญารถระหว่างทาง เพื่อนที่นั่งอยู่ไม่ถูกให้ลงจากรถแล้ว'];
 const G324=['ยืนข้างรถของเพื่อนกด Enter เลือกขึ้นรถ เจ้าของรถต้องนั่งอยู่ในรถและรถจอดอยู่','ผู้โดยสารกด 5 เปิดหรือปิดกระจกฝั่งตัวเอง กด 6 ฟังว่าอยู่ที่ไหน กด 8 ฟังว่าในรถมีใคร กด Esc ลงตอนรถจอด','หลุดแล้วกลับเข้าเกมภายใน 30 นาที ได้นั่งเบาะเดิมถ้ารถยังอยู่','รถเข้าเขตที่ขั้นพลังของคุณยังไม่ถึง คุณลงจากรถเองก่อนถึงเส้นเขต','รถของคุณและของเพื่อนอยู่ในเมนูแผนที่ กด M หมวดบนสุด รถยนต์ในแผนที่ เลือกแล้วเดินไปเอง','จอดขวางประตูมิติ วงเวทย์ หรือทางเข้าเกิน 3 นาที รถถูกย้ายไปที่ว่างใกล้ที่สุด ระหว่างนั้นคนอื่นเดินผ่านรถตรงประตูมิติได้','ไม่มีอสูรอยู่ใกล้ กด Tab หารถใกล้ตัวได้ทุกโลก','ลงจากรถแล้วกลับขึ้นรถภายใน 30 นาที เพลงเดิมเล่นต่อ ไม่โหลดใหม่ ไม่มีโฆษณาเพิ่ม','เปิดเพลงใหม่แล้วเจอโฆษณา จอดรถ เปิดเมนูเพลงในรถ เลือก ข้ามโฆษณา ไปที่ตัวเล่น YouTube','แล้วหาปุ่มชื่อ ข้าม ซึ่งขึ้นหลังโฆษณาเล่น 5 วินาที คอมพิวเตอร์กด Tab แล้วกด Enter','โทรศัพท์ปัดหาปุ่ม ข้าม แล้วแตะสองครั้ง บางโฆษณาข้ามไม่ได้ ต้องรอจบ','เพลงมาแล้วเกมพาคุณกลับมาที่เกมเอง','เพลงจากรถของคนอื่น ปิดหรือปรับได้ที่ F6 หมวด เสียง','คนขับกด 8 มีต่อสัญญารถเช่า และเรียกรถเติมน้ำมันเมื่อน้ำมันเหลือน้อย'];
 const gOpen324=()=>menu('คู่มือรถทุกโลกและเพลงในรถ',G324.map(t=>({t})),{ent:x=>{if(x)tell(x.t,1)}});
 const nPut324=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;newsFix();let f=0;[[H324,NB324],[H324B,NB324B]].forEach(q=>{if(NEWS.some(n=>n&&n.gd==='r324'&&n.h===q[0]))return;NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-25',c:[C_SYS],gd:'r324',h:q[0],b:q[1].slice()});f=1});if(!f)return 0;newsFix();return 1}catch(e){bad('ข่าวรอบ 324',e);return 0}};
 const gPut324=()=>{try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r324===gOpen324)return 0;G0.r324=gOpen324;return 1}catch(e){return 0}};
 const bindCall=()=>{let f=0;try{if(typeof KEYS!=='undefined'&&!KEYS.Backspace){KEYS.Backspace='carcall';f++}if(typeof A!=='undefined'&&A.carcall!==callA){A.carcall=callA;f++}
   if(typeof MAIN!=='undefined'&&Array.isArray(MAIN)&&!MAIN.some(m=>m&&m[1]==='Backspace')){MAIN.push(['เรียกรถมาข้างตัว (Backspace)','Backspace']);f++}
   const pd=typeof document!=='undefined'?document.getElementById('pad'):null;if(pd&&!pd.querySelector('[data-code="Backspace"]')){const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=ev=>ev.preventDefault();b.textContent='เรียกรถ';
    b.setAttribute('aria-label','ปุ่ม เรียกรถมาข้างตัว Backspace');b.setAttribute('data-code','Backspace');b.onclick=()=>{try{if(typeof mode!=='undefined'&&mode==='input')return;handle({code:'Backspace',shiftKey:false});if(typeof render==='function')render()}catch(e){bad('ปุ่มเรียกรถบนแผงปุ่ม',e)}};pd.appendChild(b);f++}}catch(e){bad('ผูกปุ่มเรียกรถ',e)}return f};
 /* เสียงท่อไอเสียที่ท้ายรถ (ผู้บงการสั่ง 16:07 "เสียงด้านท้าย เป็นรถใหญ่ก็ต้องเสียงทึ่มๆ เสียงท่อดังๆ") ไฟล์บันทึกจากท่อไอเสียของรถจริง เล่นวนที่ช่องท้ายรถ
    ได้ยินตอนอยู่นอกรถ (ในห้องโดยสารเสียงในรถมีเสียงท่ออยู่แล้ว) [ไฟล์ ความดัง อัตราเล่นฐาน] รถตู้และรถบรรทุกใช้เสียงท่อเครื่องใหญ่ รถบรรทุกเล่นช้าลงให้ทุ้มลึกกว่า */
 const XF={eco:['r_mwexs_1',.32,1],mid:['r_mwexs_1',.34,.94],lux:['r_mwexs_1',.24,.9],spt:['r_mwexp_1',.6,1],van:['r_mwexb_1',.6,1],trk:['r_mwexb_1',.85,.84],bus:['r_mwexb_1',.85,.84],pkp:['r_mwexb_1',.6,1],suv:['r_mwexs_1',.34,.94],rig:['r_mwcqaa_1',.8,1],dmp:['r_mwcqba_1',.75,1]};/* รอบ 402: รถพ่วงกับสิบล้อ เสียงท่อที่ท้ายรถใช้เสียงเครื่องหลายชั้นของตัวเอง รถรุ่นใหม่คันสั้นเสียงบันทึกที่ปลายท่ออยู่แล้ว ไม่ซ้อนอีกเสียง */
 const XOF=T=>T&&XF[T.k]||null;
 const rearOf=(T,tr)=>{const q=trail(T,tr||[]);return q[q.length-1]};
 const xOpen=(c,H,f,bus,T)=>{try{const b=H.buf(f);if(!b){H.want(f);return null}const s=mkSrc(c,H,T,0),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(f);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
   g.gain.value=0;s.connect(g);let pn=null,nd=g;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,bus));s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);
   s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};EV.xo=(EV.xo|0)+1;return {s,g,pn,c,n:f}}catch(e){bad('เปิดเสียงท่อไอเสีย',e);return null}};
 const xStop=(x,q)=>{if(!x)return;try{const t=x.c.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,q?.03:.1);x.s.stop(t+(q?.2:.6))}catch(e){}};
 const rxRear=(r,o)=>{let x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;try{const ou=o&&typeof o.id==='string'?o.id.split('~')[0]:'',c=ou?RN.cars.get(ou):null;
   if(c&&c.s!==2&&Array.isArray(c.tr)&&c.tr.length&&CT[c.t]){const q=rearOf(CT[c.t],c.tr);x=q[0];y=q[1]}}catch(e){}const p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(x,y,r.T?r.T.rx:45):null;return p&&p.g>.02?p:null};
 /* รถกับเจ้าอยู่คนละโลก ดับเครื่องให้ (ไม่มีใครอยู่ฟัง เสียงเครื่องไม่ค้าง น้ำมันไม่หมดเปล่า) / ขับข้ามเขตนอกโลกปัจจุบัน บอกชื่อเขต */
 const owTick=()=>{try{if(C.has&&C.eng&&!C.on&&C.ld){const a=wid(C.x,C.y),b=wid(S.x,S.y);if(a&&b&&a!==b){C.eng=0;C.th=0;C.auto=0;C.rpm=0;vClose(1);if(EV.sent){EV.sent=0;mp('crx')}C.xoffN=(C.xoffN|0)+1}}
   if(C.on&&owCar()){const z=OWQ(C.x,C.y);if(z&&z.id!==C.owz){if(C.owz)tell('รถเข้าสู่ '+z.n+(z.safe?' เขตเมือง':''),1);C.owz=z.id}}else C.owz=''}catch(e){bad('รถนอกโลกปัจจุบัน',e)}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 230 ---------- */
 const H230='รอบ 230: เรียกรถมาข้างตัวและขับได้ทุกโลก รถวิ่งไม่จำกัดความเร็ว';
 const NB230=['กด Backspace เรียกรถเช่าของคุณมาจอดข้างตัวได้ทุกโลก ทั้งโลกปัจจุบัน โลกผู้ฝึกตน และดาวเหรินเจียน บนโทรศัพท์มีปุ่มเรียกรถในแผงปุ่มสัมผัสและในเมนู',
  'ขับรถได้ทุกโลก ปุ่มเหมือนเดิม นอกโลกปัจจุบันรถทะลุต้นไม้ รั้ว น้ำ อสูร และผู้คนได้ เข้าไม่ได้เฉพาะตัวอาคาร ห้อง และเขตที่ขั้นพลังยังไม่ถึง ขับข้ามเขตที่ติดกันได้เลย',
  'รถวิ่งไม่จำกัดความเร็วแล้ว ขึ้นหญ้า ทางเท้า หรือลานกรวด เกมบอกพื้นแต่ไม่บังคับให้ช้า เร็วสุดตามเกียร์และกำลังเครื่องของรถคันนั้น ขับอัตโนมัติก็ไม่จำกัดความเร็ว',
  'ลงจากรถแล้วกด Enter ขึ้นรถได้เลย ไม่มีเมนูให้เลือกแล้ว แม้รถจอดทับร้าน ประตู หรือสิ่งของอยู่ ช่องลงจากรถเลือกที่ว่างที่ไม่มีของอื่นก่อน',
  'ยืนข้างท้ายรถที่เครื่องติดอยู่ ได้ยินเสียงท่อไอเสียจากท้ายรถ รถตู้และรถบรรทุกเสียงท่อทุ้มและดังกว่ารถเก๋ง',
  'ผู้อาวุโสและศิษย์ในสำนักมีเพศแล้ว ตั้งชื่อแล้วเลือกเพศ คนที่มีชื่ออยู่แล้วเลือกได้ที่เมนูเจ้าสำนัก หัวข้อ เพศของผู้อาวุโสและศิษย์ ตอนต่อสู้ร้องเจ็บและร้องตอนตายตามเพศ',
  'ประกาศโดย รักษ์ขนม'];
 const TT230='เรียกรถและขับได้ทุกโลก รอบ 230',GD230=NB230.slice(0,NB230.length-1).concat(['ปุ่ม: Backspace เรียกรถมาข้างตัว Enter ขึ้นรถ 3 สตาร์ท 1 และ 2 เปลี่ยนเกียร์ ลูกศรขึ้นเร่ง ลูกศรลงเบรก ซ้ายขวาเลี้ยว Esc ลงจากรถ M เลือกที่หมายแล้ว Shift N รถขับไปเอง']);
 const old230=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<230};
 const nPut230=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r229'))return 0;const o=NEWS.find(n=>n&&n.gd==='r230'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old230(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_MAP,C_SYS],gd:'r230',h:H230,b:NB230.slice()});return 1}catch(e){bad('ข่าวรอบ 230',e)}return 0};
 const newsOk230=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r230');return !!n&&!NEWS.some(x=>x&&x!==n&&(old230(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen230=()=>{try{menu('คู่มือ '+TT230,GD230.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide230',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 230',e)}};
 const gPut230=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r230!==gOpen230){G0.r230=gOpen230;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT230);if(!e){G.push([TT230,GD230.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD230.length||e[1].some((t,i)=>t!==GD230[i])){e[1]=GD230.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 246 (ผู้บงการสั่ง 19 ธ.ค. 2569): ข่าว F5 และคู่มือ U รถยนต์ขับได้ทุกย่าน ร้านเช่ารถและปั๊มน้ำมันทุกย่าน ---------- */
 const H246='รอบ 246: รถยนต์ขับได้ทุกย่าน ร้านเช่ารถและปั๊มน้ำมันมีทุกย่าน งานขับรถรับได้ทุกย่าน';
 const NB246=['รถยนต์ขับได้ในทุกย่านแล้ว ย่านรื่นรมย์ ย่านแสงตะวัน ย่านสถานีรถไฟอยุธยา และเกาะเมืองอยุธยา',
  'ร้านเช่ารถพร้อมปั๊มน้ำมันเปิดใหม่ 3 สาขา ร้านเช่ารถแสงตะวัน อยู่ฝั่งใต้ของถนนเลียบเมือง ตรงทางม้าลายฝั่งตะวันตก ร้านเช่ารถซอยท่าเรือ อยู่ข้างร้านสะดวกซื้อซอยท่าเรือ และร้านเช่ารถถนนโรจนะ อยู่ข้างร้านกาแฟถนนโรจนะ กด M เลือก เคาน์เตอร์ร้านเช่ารถ แล้วกด Enter',
  'ราคาเช่า ราคาน้ำมัน และเงื่อนไขเหมือนร้านเช่ารถรื่นรมย์ทุกอย่าง เติมน้ำมันได้ที่ตู้จ่ายของทุกสาขา คืนรถได้ทุกสาขา โดยจอดรถในลานของร้านก่อน',
  'ย่านรื่นรมย์กับย่านแสงตะวันขับรถถึงกันได้ทางถนนเลียบเมือง ย่านอื่นไปด้วยรถไฟฟ้า รถไฟ หรือเรือข้ามฟาก แล้วกด Backspace เรียกรถของคุณมาข้างตัว',
  'แอปงานขับรถรับงานได้ทุกย่านที่รถยนต์ขับได้ งานอยู่ในย่านที่เปิดรับงาน ออกนอกย่านนั้นแอปจะปิดรับงานเอง'];
 const TT246='รถยนต์ขับได้ทุกย่าน รอบ 246',GD246=NB246.concat(['ปุ่ม: Enter ที่เคาน์เตอร์ เช่ารถ ต่อสัญญา หรือคืนรถ Enter ที่ตู้จ่ายน้ำมัน เติมน้ำมัน Backspace เรียกรถมาข้างตัว M เลือก หมวดรถยนต์ในย่าน ฟังรถในย่านที่ยืนอยู่']);
 const old246=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<246};
 const nPut246=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r245'))return 0;const o=NEWS.find(n=>n&&n.gd==='r246'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old246(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-19',c:[C_MAP,C_SYS],gd:'r246',h:H246,b:NB246.slice()});return 1}catch(e){bad('ข่าวรอบ 246',e)}return 0};
 const newsOk246=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r246');return !!n&&!NEWS.some(x=>x&&x!==n&&(old246(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const gOpen246=()=>{try{menu('คู่มือ '+TT246,GD246.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide246',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 246',e)}};
 const gPut246=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r246!==gOpen246){G0.r246=gOpen246;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT246);if(!e){G.push([TT246,GD246.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD246.length||e[1].some((t,i)=>t!==GD246[i])){e[1]=GD246.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 249 (ผู้บงการสั่ง 19 ธ.ค. 2569 19:48 และ 19:51): ข่าว F5 และคู่มือ U รถเช่าใหม่ 3 คัน รับงานในแอปงานขับรถได้ (คัดลอกโครงข่าวและคู่มือของรอบ 246) ---------- */
 /* ---------- รอบ 402 ข่าวและคู่มือของรถใหม่ 8 คัน (โครงเดียวกับรอบ 392) ---------- */
 const H402='รอบ 402: รถใหม่ 8 คันที่ร้านเช่ารถทุกสาขา รถพ่วง 18 ล้อ รถสิบล้อ และรถท่อดัง ทุกคันรับงานได้';
 const NB402=['รถใหม่ 8 คัน เช่าได้ทุกสาขา รถพ่วง 18 ล้อ วันละ 2,000 บาท รถสิบล้อดัมพ์ 1,200 บาท รถกระบะ V8 ท่อคู่ 560 บาท รถเก๋งแต่งท่อ 600 บาท',
  'รถซิ่ง V8 วันละ 1,350 บาท รถสปอร์ตหกสูบนอน 1,800 บาท รถสปอร์ตหรู V12 2,200 บาท ซูเปอร์คาร์ V8 2,600 บาท',
  'เสียงเครื่องไต่ตามรอบจริงของรถแต่ละคัน คนรอบตัวได้ยินท่อจากไกล รถพ่วงมีแตรลม',
  'ทุกคันรับงานในแอปงานขับรถได้ รถยิ่งใหญ่ยิ่งขนได้มาก รถพ่วงได้เที่ยวละ 1,100 ถึง 1,500 บาท รถสิบล้อ 600 ถึง 850 บาท ข้ามแผนที่ได้เพิ่มแผนที่ละ 1 เท่า',
  'ประกาศโดย รักษ์ขนม'];
 const TT402='รถใหม่ 8 คัน รอบ 402',GD402=NB402.slice(0,4).concat(['รถพ่วงยาว 12 เมตร รถสิบล้อยาว 10 เมตร กว้าง 3 เมตร เลี้ยวช้าๆ ใช้ทางกว้าง ท้ายรถเดินตามทางของหัวรถ','ซูเปอร์คาร์ รถสปอร์ตหกสูบนอน รับงานส่งพัสดุ รถซิ่ง V8 รถสปอร์ตหรู V12 รถเก๋งแต่งท่อ รับผู้โดยสาร รถกระบะ V8 รถสิบล้อ รถพ่วง ขนของ']);
 const gOpen402=()=>{try{menu('คู่มือ '+TT402,GD402.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide402',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}if(x)tell(x.t,1)}})}catch(e){bad('คู่มือรอบ 402',e)}};
 const nPut402=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r402'))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_MAP,C_SYS],gd:'r402',h:H402,b:NB402.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 402',e);return 0}};
 const gPut402=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r402!==gOpen402){O.r402=gOpen402;f++}const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT402);if(!e){G.push([TT402,GD402.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD402.length){e[1]=GD402.slice();f++}}}catch(e){}return f};
 const gOk402=()=>{try{const G=window.__GDX;return !!window.__GOPEN&&window.__GOPEN.r402===gOpen402&&(!Array.isArray(G)||G.some(x=>x&&x[0]===TT402))}catch(e){return false}};
 const H249='รอบ 249: รถเช่าใหม่ 3 คัน รถบัสเล็ก รถกระบะ และรถอเนกประสงค์ รับงานในแอปงานขับรถได้ และโกดังสินค้าถนนโรจนะ มีงานขับรถยก';
 const NB249=['ร้านเช่ารถทุกย่านมีรถเพิ่ม 3 คัน รถกระบะ 4 ประตู วันละ 280 บาท รถอเนกประสงค์ 7 ที่นั่ง วันละ 640 บาท และรถบัสเล็ก 30 ที่นั่ง วันละ 1,000 บาท เมนูที่เคาน์เตอร์เรียงจากถูกไปแพง',
  'ทั้ง 3 คันมีเสียงเครื่องยนต์ เสียงสตาร์ท และเสียงประตูของตัวเอง ขับเหมือนคันอื่น กด 3 สตาร์ทเครื่อง กด 1 เพิ่มเกียร์ ลูกศรขึ้นเหยียบคันเร่ง ฟังรายละเอียดของแต่ละคันได้ที่เคาน์เตอร์',
  'แอปงานขับรถมีงานให้ทั้ง 3 คัน รถอเนกประสงค์รับส่งผู้โดยสาร รถบัสเล็กรับส่งผู้โดยสารเป็นกลุ่มใหญ่ 8 คนขึ้นไป รถกระบะขนของ เช่น ตู้เย็น ที่นอน ต้นไม้กระถาง น้ำแข็ง',
  'รถบัสเล็กมีประตูพับแบบรถบัสและเสียงเบรกลมตอนจอด ผู้เล่นคนอื่นได้ยินเสียงเครื่อง สตาร์ท ดับเครื่อง และประตูของรถทั้ง 3 คันด้วย',
  'เกาะเมืองอยุธยามีโกดังสินค้าแห่งใหม่ ประตูอยู่ทางเท้าฝั่งเหนือของถนนโรจนะ ข้างในมีงานขับรถยก ยกพาเลทขึ้นรถบรรทุกที่มารับของ ได้เงินพาเลทละ 15 บาท'];/* รอบ 249 ส่วนที่ 2 */
 const TT249='รถเช่าใหม่ 3 คัน และงานขับรถยก รอบ 249',GD249=NB249.concat(['ค่างาน: รถอเนกประสงค์ 100 บาทต่อคัน รถบัสเล็ก 150 บาทต่อคัน เกิน 2 กิโลเมตรบวกกิโลเมตรละ 12 และ 16 บาท อยู่ในช่วงราคารถขนาดใหญ่ของประกาศกระทรวงคมนาคม รถกระบะขนของ 150 ถึง 200 บาทตามของ เกิน 1 กิโลเมตรบวกกิโลเมตรละ 25 บาท','งานขับรถยก: กด M เลือกประตูโกดังสินค้าถนนโรจนะ เข้าโกดังแล้วไปที่รถยกในลานจอดรถยก กด Enter เริ่มกะ รถบรรทุกมาจอดจะได้ยินเสียงเบรกลม กด Enter ยกพาเลททีละพาเลท แต่ละพาเลทได้ยินรถยกเดินหน้า ถอยหลังมีเสียงเตือน วางของ แล้วผ่อนเครื่อง รถบรรทุกรอได้ 45 วินาที ปล่อยรถออกไป 3 คันต้องพักกะ']);
 const old249=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<249};
 const nPut249=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r246'))return 0;const o=NEWS.find(n=>n&&n.gd==='r249'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old249(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-19',c:[C_MAP,C_SYS],gd:'r249',h:H249,b:NB249.slice()});return 1}catch(e){bad('ข่าวรอบ 249',e)}return 0};
 const newsOk249=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r249');return !!n&&!NEWS.some(x=>x&&x!==n&&(old249(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const gOpen249=()=>{try{menu('คู่มือ '+TT249,GD249.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rcguide249',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 249',e)}};
 const gPut249=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r249!==gOpen249){G0.r249=gOpen249;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT249);if(!e){G.push([TT249,GD249.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD249.length||e[1].some((t,i)=>t!==GD249[i])){e[1]=GD249.slice();f++}}}catch(e){}return f};
 MW.reg('car',{evict,carOf:o=>{const u=o&&typeof o.id==='string'?o.id.split('~')[0]:'';return u?RN.cars.get(u)||null:null},/* รอบ 335 */drvPad,phIt,laneK,/* รอบ 266 */eject,C,CT,FUEL,PSRC,RULE,HOW,H23,NB23,TT23,GD23,SHARED,EV,RV,RX,DIRN,GN,TY,bodyOf,body,cells,blkAt,carOk,cellWhy,fitWhy,doorCell,dist,mount,getOff,eng,gear,horn,winT,dash,thr,brake,turn,lane,stepOne,freeAhead,route,routeG,wayG,findW,FW,RQ,TURN,autoGo,drive,
  rent,extend,giveBack,expire,drop,fill,fuelM,rentM,carM,callFuel,pumpNear,inLot,svPut,svLoad,ptSync,cabSet,cabWant,cabOk,rateT,rxEng,rxTick,band,accOf,accT,Vg,t100,carInfo,leftTxt,fuelPct,key,act,ctx,on,selfT,ALLT,fileList,nPut23,newsOk23,gOpen23,gPut23,put,HND,DO,
  RN,drOf,maskSync,enc,encCore,dec,RE9,remBuild,remClear,ptsSync,subOn,subOff,pubTick,lotHas,freeBay,relocate,lapTick,towTick,remCells,remDrive,remInfo,remName,carsList,openCars,mapCats,farZs,openFar,openPl,way,doorOf,TOW,STALE,HB,
  VR,vrBuild,vehRel,VBODY,/* รอบ 262 */SURF,surfK,surfTick,ptMap,parkWhy,gtAt,gtL,/* รอบ 333 */cutsPath,fuelWarn,drv,riding,RW,RD,PAX,VEHP,PV,LVH,RRE,TTRE,ttEnc,rEnc,rDec,seatsOf,seatName,rSubOn,rSubOff,rPubTick,rTick,rideTick,anyZ,whTxt,cKey,owLow,plXY,OWNO,carSee,spz,zkey,owTab,owShift,owSpot,gmMove,mvTake,canMv,/* รอบ 333 */BMP,bmpWant,bmpCell,bmpOk,H324,NB324,H324B,NB324B,G324,gOpen324,nPut324,gPut324,paxTick,board,boardWhy,remMenu,remNear,rEnd,rExit,rKey,rInfo,rWin,rPax,exitCell,curbNear,lockT,ejectAll,paxMenu,pvCode,pvClose,rRestore,seatBack,remMotion,remLive,movingRem,bodyRem,remDist,headOf,keepOf,freeTxt,liveAll,AH,aheadWhy,aheadTick,arrTick,H224,NB224,TT224,GD224,nPut224,newsOk224,gOpen224,gPut224,H227,NB227,TT227,GD227,PK227,rvTr,rvTurn,nPut227,newsOk227,gOpen227,gPut227,YD,yAsk,yNow,yTxt,leadV,nxtCells,aBlk,AR227,parkHard,TOWB,H228,NB228,TT228,GD228,nPut228,newsOk228,gOpen228,gPut228,revBeep,brkAir,newsUp,NUP,SND228,snd228,fxB,BLDN,bldK,gOk,occWhy,rxPos,nearC,H229,NB229,TT229,GD229,nPut229,newsOk229,gOpen229,gPut229,Wl,Gv,rcB,H246,NB246,TT246,GD246,nPut246,newsOk246,gOpen246,gPut246,H249,NB249,TT249,GD249,nPut249,newsOk249,gOpen249,gPut249,byPr,OWQ,owSol,owWhy,owCar,owHere,inDrv,inAny,wid,owDir,ptAt,owBusy,ptWant,owKey,owCtx,owBlk,OWRMAX,owRoute,rte,CALLR,callWhy,callSpot,call,callA,bindCall,XF,XOF,rearOf,xOpen,xStop,rxRear,owTick,H230,NB230,TT230,GD230,nPut230,newsOk230,gOpen230,gPut230,
  init:()=>{window.__MWVEH=vehRel;/* รอบ 262 */put();gPut23();gPut224();gPut227();gPut228();gPut229();gPut230();gPut246();gPut249();gPut402();bindCall();window.__MWCRRX=rxEng;MW.mapCats=mapCats;try{window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);C.kd=1}catch(e){bad('ปุ่มในรถ',e)}padOn();if(!C.iv)C.iv=setInterval(drive,50)},
  start:()=>{put();gPut23();gPut224();gPut227();gPut228();gPut229();gPut230();gPut246();gPut249();gPut402();bindCall();setTimeout(()=>{gPut23();gPut224();gPut227();gPut228();gPut229();gPut230();gPut246();gPut249();gPut402();gPut324();nPut324();bindCall()},4000)},
  enter:()=>{svLoad();ptSync();subOn();rSubOn();RD.rst=0;RD.rstT=0;RD.rdyT=0;RD.arr=0},
  leave:()=>{if(RD.on)rEnd('',1,1);/* รอบ 224 */if(C.on){C.v=0;C.on=0;C.th=0;C.br=0;C.auto=0;C.path=null;cabSet(1)}pkSet();svPut(1);ptSync();subOff();rSubOff();rxAll();pvClose(1);PAX.L=[];PAX.k='';PAX.first=1;if(EV.v)vClose(1);if(EV.sent){EV.sent=0;mp('crx')}},
  MX,mlW,mkSrc,crEnc,crDec,H402,NB402,TT402,GD402,gOpen402,nPut402,gPut402,/* รอบ 402 */
  tick:now=>{now=now||Date.now();if(now-(MX.nN||0)>=2000){MX.nN=now;gPut402();nPut402()}if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r227')&&NEWS.some(n=>n&&n.gd==='r226'))nPut227();if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r228')&&NEWS.some(n=>n&&n.gd==='r227'))nPut228();/* รอบ 228 */if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r229')&&NEWS.some(n=>n&&n.gd==='r228'))nPut229();/* รอบ 229 */if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r230')&&NEWS.some(n=>n&&n.gd==='r229'))nPut230();/* รอบ 230 */if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r246')&&NEWS.some(n=>n&&n.gd==='r245'))nPut246();/* รอบ 246 */if(MW.started&&typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&!NEWS.some(n=>n&&n.gd==='r249')&&NEWS.some(n=>n&&n.gd==='r246'))nPut249();/* รอบ 249 *//* รอบ 227: วางข่าวทันทีในรอบลูปเดียวกับที่ข่าวรอบ 226 ลง (เดิมรอได้ถึง 2 วินาที ตัวตรวจ rc_news227 ฟ้องตอนเริ่มเกม) */if(now-(C.gT||0)>=2000){C.gT=now;gPut23();gPut246();if(MW.started&&!newsOk246())nPut246();gPut249();if(MW.started&&!newsOk249())nPut249();let nb9=0;if(MW.started&&!newsOk23()){nb9|=nPut23()|0}C.nw=newsOk23()?1:0;/* ตรวจทุก 2 วินาทีตลอด ไม่ล็อกว่าลงแล้ว */gPut224();if(MW.started&&!newsOk224())nb9|=nPut224()|0;gPut227();if(MW.started&&!newsOk227())nPut227();/* รอบ 227 */gPut228();if(MW.started&&!newsOk228())nPut228();gPut229();if(MW.started&&!newsOk229())nPut229();gPut230();if(MW.started&&!newsOk230())nPut230();if(nb9)newsUp();/* รอบ 228: เลื่อนข่าวรอบ 223 224 แล้ว ข่าวรอบ 225 ขึ้นไปเลื่อนตามในรอบลูปเดียวกัน */
   if(MW.inMw){if(!C.has)svLoad();ptSync();subOn();rSubOn();if(RN.u){remBuild();remMotion(now);if(RN.lap1){RN.lap1=0;lapTick(1)}else lapTick(0)}rRestore();seatBack();arrTick();/* รอบ 224 */if(C.twMsg){const t=C.twMsg;C.twMsg='';tell(t+(C.has?' รถอยู่'+dirTxt(C.x,C.y):''),1)}}else if(inAny()){if(!C.has&&MW.started&&owHere())svLoad();ptSync();subOn();rSubOn();if(RN.u){remBuild();remMotion(now);if(RN.lap1){RN.lap1=0;lapTick(1)}else lapTick(0)}rRestore();seatBack();arrTick();bmpWant(now)}else{if(RW.u)rSubOff();if(RN.pts.size)ptsSync();if(RN.u)subOff()}/* รอบ 230: นอกโลกปัจจุบันโหลดรถของเจ้าได้ รอบ 324: ฟังรถและผู้โดยสารของคนอื่น กลับที่นั่งเดิม ครบเหมือนโลกปัจจุบัน */
   towTick();owTick();pubTick(now);rPubTick(now)/* รอบ 224: ทำงานทุกโลก ออกจากโลกแล้วลบแถวผู้โดยสารได้ *//* รอบ 223 ส่วนที่ 2: ทำงานทุกโลก ออกไปโลกอื่นแล้วรถหมดสัญญาก็ลบแถวได้ */}},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน รถเช่า: '+w))}catch(e){is.push('โลกปัจจุบัน รถเช่า: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'car'},o||{}));
 R('rc_pad','แผงปุ่มสัมผัส ปุ่ม 1 ถึง 8 และ Esc ส่งเข้ารถเมื่อนั่งในรถ (รอบ 224 ตรวจแก้)',()=>{try{return typeof document==='undefined'||!document.getElementById('pad')||!!C.pdk}catch(e){return true}},()=>{padOn()},{g:5000});
 const okSt=()=>{if(!C.has)return !C.on&&!C.eng&&!C.auto;return !!CT[C.t]&&[-1,0,1,2,3,4].indexOf(C.g)>=0&&[0,2,4,6].indexOf(C.h)>=0&&Number.isInteger(C.x)&&Number.isInteger(C.y)&&Number.isFinite(C.v)&&C.v>=0&&C.v<=80&&Number.isFinite(C.f)&&C.f>=0&&C.f<=TY().tank+.01&&Number.isFinite(C.e)&&C.e>0&&Array.isArray(C.tr)&&(!C.on||C.has)&&(!C.auto||C.on)&&(!C.th||C.on)};
 R('rc_st','สถานะรถเช่าถูกต้อง (ชนิดรถ เกียร์ถอยหลังถึง 4 หันตามทิศหลัก ความเร็ว น้ำมัน เวลาเช่า นั่งในรถต้องมีรถ)',okSt,()=>{if(!C.has){C.on=0;C.eng=0;C.auto=0;cabSet(1);return}if(!CT[C.t])C.t=0;if([-1,0,1,2,3,4].indexOf(C.g)<0)C.g=0;if([0,2,4,6].indexOf(C.h)<0)C.h=0;if(!Number.isFinite(C.v)||C.v<0||C.v>80)C.v=0;if(!Number.isFinite(C.f)||C.f<0)C.f=0;if(C.f>TY().tank)C.f=TY().tank;if(!Array.isArray(C.tr))C.tr=[[C.x,C.y,C.h]];if(!C.on){C.auto=0;C.th=0}if(!(Number.isFinite(C.e)&&C.e>0))expire(1)},{g:1500});
 R('rc_mw','ขับรถได้ทุกโลกเฉพาะกลางแจ้ง นอกอาคารและห้อง',()=>!C.on||(inDrv()&&!indoor()),()=>{C.v=0;if(!getOff(1)){C.on=0;cabSet(1);pkSet();ptSync()}},{g:2000});
 R('rc_seat','นั่งในรถอยู่ ตำแหน่งผู้เล่นคือที่นั่งคนขับ',()=>!C.on||(S.x===C.x&&S.y===C.y),()=>{if(Math.max(Math.abs(S.x-C.x),Math.abs(S.y-C.y))>3){C.on=0;C.v=0;C.th=0;C.auto=0;cabSet(1);pkSet();ptSync()}else{posAllow();S.x=C.x;S.y=C.y;posNote()}},{g:1500});
 R('rc_snd','เสียงเครื่องและเสียงท่อไอเสียของรถเช่ามีอย่างละตัวเดียว ดังเฉพาะตอนเครื่องติด',()=>!C.eng?(!EV.v&&!EV.x):true,()=>{vClose(1)},{g:3000});
 R('rc_find378','กฎเหล็กข้อ 46: ขับอัตโนมัติหาเส้นทางไม่ค้างเกิน 20 วินาที',()=>!FW.on||Date.now()-(FW.w9||(FW.w9=Date.now()))<20000,()=>{FW.on=0;FW.k++;FW.w9=0;C.auto=0;C.path=null;C.br=1},{g:2000});
 R('rc_rpm','รอบเครื่องจำลองอยู่ในช่วงจริงของรถคันนั้น',()=>!C.eng||(Number.isFinite(C.rpm)&&C.rpm>=0&&C.rpm<=TY().rd*1.06),()=>{C.rpm=TY().id});
 R('rc_cab','ตัวกรองห้องโดยสารเปิดเฉพาะตอนนั่งในรถ',cabOk,()=>{cabSet(1)},{g:2000});
 R('rc_pt','จุดรถเช่าในแผนที่มีเฉพาะตอนมีรถและไม่ได้นั่งอยู่ ตำแหน่งตรงข้างรถ',()=>{const i=Array.isArray(W)?W.indexOf(C.ptw):-1;if(!ptWant())return i<0;return i>=0},()=>{ptSync()},{g:2500});
 R('rc_rx','ตัวรับเสียงรถยนต์ของผู้เล่นอื่นพร้อม ไม่เกิน 6 คัน ไม่ค้างนอกโลกปัจจุบัน',()=>window.__MWCRRX===rxEng&&RV.size<=RXMAX&&(RV.size===0||(inAny()&&!indoor())),()=>{window.__MWCRRX=rxEng;if(!inAny()||indoor()||RV.size>RXMAX)rxAll()},{g:2000,e:1});
 R('rc_npc','เคาน์เตอร์ร้านเช่ารถ ตู้จ่ายน้ำมัน และรถเช่า กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('rc_save','ข้อมูลรถเช่าในเซฟตรงกับรถจริง',()=>{try{const ST=STM();if(!ST||!ST.has()||!MW.inMw)return true;const t=ST.get('crT')|0;return C.has?t===C.t+1:t===0||(+ST.get('crE')||0)>sNow()}catch(e){return true}},()=>{svPut(1)},{g:5000});
 R('rc_news','ข่าว F5 ของรอบ 223 อยู่และอยู่เหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&/^r222/.test(String(n.gd||'')))||newsOk23(),()=>{nPut23()},{g:2500});
 R('rc_guide','คู่มือละเอียดของรอบ 223',()=>!!window.__GOPEN&&window.__GOPEN.r223===gOpen23&&window.__GOPEN.r223b===gOpen23&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT23&&Array.isArray(x[1])&&x[1].length===GD23.length),()=>{gPut23()},{g:2500});
 R('rc_files','ไฟล์เสียงรถเช่าครบในชุดเสียงพร้อมที่มา',()=>{try{const U=U9(),KB=U&&U.KNBY;return !KB||fileList().every(f=>!!KB[f]&&(!U.KN||!!U.KN.url[f]))}catch(e){return false}},null,{s:1});
 /* รอบ 223 ส่วนที่ 2: รถของผู้เล่นคนอื่น */
 R('rc_net','รถของผู้เล่นคนอื่น ฟังข้อมูลเฉพาะตอนอยู่ในโลกปัจจุบัน ตัวฟังมีตัวเดียว',()=>(inAny()||(!RN.u&&!RN.pts.size))&&(!RN.u||typeof RN.u==='function')&&(!!RN.u===!!RN.tk),()=>{if(!inAny()||!!RN.u!==!!RN.tk)subOff()},{g:3000});
 R('rc_rem','รถของผู้เล่นคนอื่นถูกต้อง ไม่เกิน 24 คัน ช่องที่กินที่และจุดในแผนที่ตรงกับรถในรายการ',()=>{if(RN.cars.size>RMAX)return false;for(const o of RN.cell.values())if(RN.cars.get(o.u)!==o||o.s===2)return false;for(const [u,w] of RN.pts){if(!RN.cars.has(u)||!inDrv()||w.rco!==u||W.indexOf(w)<0)return false}return true},()=>{if(inAny())remBuild();else remClear()},{g:3000});
 R('rc_pub','ส่งตำแหน่งรถของคุณไม่เกินกำหนด ห่างกันอย่างน้อย 2 วินาที ไม่เกิน 30 ครั้งใน 10 นาที ไม่ค้าง',()=>{const P=RN.pub,n=Date.now(),h=P.h.filter(t=>n-t<600000);return h.length<=BUD&&!(P.busy&&n-P.busyT>15000)&&h.every((t,i)=>i===0||t-h[i-1]>=GAP)},()=>{const P=RN.pub;P.busy=0;P.h=P.h.filter(t=>Date.now()-t<600000)});
 R('rc_tow','เวลาจอดรถนอกลานถูกต้อง จอดในลานไม่นับเวลา จอดนอกลานมีเวลาเริ่มจอด',()=>!C.has||C.on||!C.ld||(Number.isFinite(C.pkT)&&(lotHas(body())?C.pkT===0:C.pkT>0&&C.pkT<=sNow()+60000)),()=>{if(!(C.pkT<=sNow()+60000))C.pkT=0;pkSet();towTick()},{g:3000});
 R('rc_mask','ตัวหาเส้นทางเดินรู้ช่องที่รถจอดอยู่ตรงกับรถจริง',()=>{const W9=Wd();if(!W9||typeof W9.carMaskN!=='function')return true;let n=0;if(MW.inMw)RN.cell.forEach((o,k)=>{const a=k.split(',');if(W9.loc(+a[0],+a[1]))n++});if(C.has&&!C.on&&MW.inMw&&!owCar()){const ks=new Set(RN.cell.keys());body().forEach(c=>{if(!ks.has(key9(c[0],c[1]))&&!gtAt(c[0],c[1])&&W9.loc(c[0],c[1]))n++})}return W9.carMaskN()===n}/* รอบ 246: นับเฉพาะช่องในกริดของย่านรื่นรมย์ (ตัวหาเส้นทางเดินของย่านรื่นรมย์) */,()=>{RN.mk='#';maskSync()},{g:3000});
 R('rc_cats','หมวดรถยนต์ในเมนู M ต่ออยู่กับเกม',()=>MW.mapCats===mapCats,()=>{MW.mapCats=mapCats});
 R('rc_self','ข้อทดสอบตัวเองของรถเช่า (ตารางรถ ขนาด ราคา เสียง ข้อความ ผัง)',()=>selfT().length===0,null,{s:1});
 /* รอบ 224: ผู้โดยสาร ล็อกประตู พื้น และกฎที่จอด */
 R('rc_ride','สถานะผู้โดยสารถูกต้อง (นั่งรถคนอื่นต้องมีเจ้าของ ชนิดรถ เบาะ อยู่กลางแจ้ง ไม่ขับรถตัวเองพร้อมกัน)',()=>!RD.on||(u9(RD.o)&&!!CT[RD.t]&&RD.seat>=1&&RD.seat<CT[RD.t].seat&&inDrv()&&!indoor()&&!C.on),()=>{rEnd('',1,!inDrv())},{g:2000});
 R('rc_rpos','ผู้โดยสารอยู่ที่ตำแหน่งรถ',()=>!RD.on||Date.now()-RD.since<1500||Math.max(Math.abs(S.x-RD.x),Math.abs(S.y-RD.y))<=1,()=>{if(Math.max(Math.abs(S.x-RD.x),Math.abs(S.y-RD.y))>60)rEnd('',1,1);else{posAllow();S.x=RD.x;S.y=RD.y;posNote();RD.sx=S.x;RD.sy=S.y}},{g:2000});
 R('rc_rnet','ข้อมูลผู้โดยสาร ฟังตอนอยู่ในเกมทุกโลก ตัวฟังมีตัวเดียว',()=>(inAny()||!RW.u)&&(!RW.u||typeof RW.u==='function')&&(!!RW.u===!!RW.tk),()=>{if(!inAny()||!!RW.u!==!!RW.tk)rSubOff()},{g:3000});
 R('rc_rpub','ส่งข้อมูลผู้โดยสารไม่เกินกำหนด ห่างกันอย่างน้อย 1.5 วินาที ไม่เกิน 30 ครั้งใน 10 นาที ไม่ค้าง',()=>{const P=RW.pub,n=Date.now(),h=P.h.filter(t=>n-t<600000);return h.length<=RBUD&&!(P.busy&&n-P.busyT>15000)&&h.every((t,i)=>i===0||t-h[i-1]>=RGAP)},()=>{const P=RW.pub;P.busy=0;P.h=P.h.filter(t=>Date.now()-t<600000)});
 R('rc_pax','รายชื่อผู้โดยสารของรถคุณไม่เกินจำนวนเบาะ ไม่มีเบาะซ้ำ',()=>{if(!C.has)return PAX.L.length===0;const cap=TY().seat-1,s=new Set(PAX.L.map(r=>r.seat));return PAX.L.length<=cap&&s.size===PAX.L.length&&PAX.L.every(r=>r.seat>=1&&r.seat<=cap)},()=>{PAX.L=[];PAX.k='';PAX.t=0},{g:3000});
 R('rc_pv','เสียงเครื่องในห้องโดยสารของผู้โดยสารดังเฉพาะตอนนั่งรถคนอื่น',()=>!PV.v||RD.on,()=>{pvClose(1)},{g:2000});
 R('rc_lock','ล็อกประตูและครั้งที่เชิญลงอยู่ในช่วง',()=>(C.lk===0||C.lk===1)&&Number.isInteger(C.ej)&&C.ej>=0&&C.ej<100,()=>{C.lk=C.lk?1:0;C.ej=Math.max(0,Math.min(99,C.ej|0))});
 /* รอบ 324 (B324-01 ถึง B324-04): ระบบประกอบของรถต้องทำงานในทุกโลก ตัวกันถามจากผล ไม่ถามว่าอยู่โลกไหน */
 R('rc_ow324','รถใช้ได้ครบทุกโลก นั่งในรถต้องมีห้องโดยสาร อยู่ในเกมต้องฟังรถและผู้โดยสารของคนอื่น',()=>{const inC=(C.on||RD.on)&&!indoor()&&inDrv();return (!inC||!!cabWant())&&(!inAny()||!net()||((!!RN.u||Date.now()<RN.subOff)&&(!!RW.u||Date.now()<RW.subOff)))},()=>{cabSet(1);if(inAny()){subOn();rSubOn()}},{g:4000});
 R('rc_gate333','รถไม่ขวางประตูมิติทุกโลก เดินผ่านตัวรถรอบประตูได้ และรถของคุณที่จอดขวางทางเข้าออกเกิน 3 นาทีต้องถูกย้าย (รอบ 333)',()=>{for(const k of RN.cell.keys()){const a=k.split(',');if(gtAt(+a[0],+a[1]))return false}if(!C.has||C.on||!C.ld||PAX.L.length||C.pkF||!owCar())return true;return !(sNow()-C.pkT>TOWB+30000&&body().some(c=>gtAt(c[0],c[1],1)))},()=>{GTL.t=0;if(inAny())remBuild();else remClear();C.pkHT=0;towTick()},{g:12000});
 R('rc_news324','ข่าว F5 และคู่มือรถในโลกผู้ฝึกตนอยู่ครบ',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.length||(NEWS.filter(n=>n&&n.gd==='r324').length===2&&!!window.__GOPEN&&window.__GOPEN.r324===gOpen324),()=>{nPut324();gPut324()},{g:2500});
 R('rc_bmp324','โลกผู้ฝึกตน เดินชนรถที่จอดต้องได้เสียงชนรถ ไม่ใช่เสียงผนังของเขตที่ยืนอยู่ (ถามทางเดียวกับที่การเดินใช้)',bmpOk,()=>{const W9=MW.sys.world;if(W9){MW.blk=W9.blk;MW.bumpK=W9.bumpK}},{g:1500});
 R('rc_cap','ความเร็วจำกัดตามพื้นเป็นค่าที่รู้จัก',()=>[0,15,20,30].indexOf(C.cap)>=0,()=>{C.cap=0});
 R('rc_veh262','ตัวบอกว่าใครนั่งรถคันไหนพร้อม เสียงคนในรถคันเดียวกันได้ยินในห้องโดยสาร คนในรถคันอื่นได้ยินทึบตามตัวรถ (รอบ 262)',()=>window.__MWVEH===vehRel&&VR.err===0&&VR.same.size<=12&&VR.oth.size<=400,()=>{window.__MWVEH=vehRel;VR.t=0;VR.same=new Map();VR.oth=new Map();VR.my=-1},{g:3000});
 R('rc_veh','ตารางคนที่นั่งรถคันอื่นไม่ค้างเกิน 200 คน',()=>VEHP.size<=200&&LVH.size<=RMAX,()=>{VEHP.clear();LVH.clear()},{g:3000});
 R('rc_news224','ข่าว F5 ของรอบ 224 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&/^r223/.test(String(n.gd||'')))||newsOk224(),()=>{nPut224()},{g:2500});
 R('rc_guide224','คู่มือละเอียดของรอบ 224',()=>!!window.__GOPEN&&window.__GOPEN.r224===gOpen224&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT224&&Array.isArray(x[1])&&x[1].length===GD224.length),()=>{gPut224()},{g:2500});
 /* รอบ 227 */
 R('rc_news227','ข่าว F5 ของรอบ 227 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r226')||newsOk227(),()=>{nPut227()},{g:2500});
 R('rc_guide227','คู่มือละเอียดของรอบ 227',()=>!!window.__GOPEN&&window.__GOPEN.r227===gOpen227&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT227&&Array.isArray(x[1])&&x[1].length===GD227.length),()=>{gPut227()},{g:2500});
 R('rc_y227','ตัวขอให้รถในจราจรหลบให้ถูกต้อง และขับอัตโนมัติหาทางอ้อมไม่เกิน 5 ครั้ง (รอบ 227)',()=>(YD.u===null||typeof YD.u==='object')&&Number.isFinite(YD.t0)&&Number.isFinite(YD.t)&&(C.abN|0)>=0&&(C.abN|0)<=5,()=>{YD.u=null;YD.t0=0;YD.t=0;C.abN=0},{g:2000});
 /* รอบ 228 */
 R('rc_news228','ข่าว F5 ของรอบ 228 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r227')||newsOk228(),()=>{nPut228()},{g:2500});
 R('rc_guide228','คู่มือละเอียดของรอบ 228',()=>!!window.__GOPEN&&window.__GOPEN.r228===gOpen228&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT228&&Array.isArray(x[1])&&x[1].length===GD228.length),()=>{gPut228()},{g:2500});
 R('rc_snd228','เสียงเตือนถอยหลังดังตามจังหวะ และคนรอบตัวได้ยินแตร ยางลาก ลมเบรก เสียงเตือนถอยหลัง (รอบ 228)',()=>snd228().length===0,()=>{C.rbT=0},{g:3000});
 /* รอบ 229 */
 R('rc_news229','ข่าว F5 ของรอบ 229 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r228')||newsOk229(),()=>{nPut229()},{g:2500});
 R('rc_guide229','คู่มือละเอียดของรอบ 229',()=>!!window.__GOPEN&&window.__GOPEN.r229===gOpen229&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT229&&Array.isArray(x[1])&&x[1].length===GD229.length),()=>{gPut229()},{g:2500});
 R('rc_g229','รถของคุณทะลุได้ทุกอย่างยกเว้นอาคารและห้อง (ชนิดพื้นอาคารครบ 10 ชนิด)',()=>{const W0=Wd();return !W0||!Array.isArray(W0.TN)||bldK().size===BLDN.length},()=>{BLDK=null},{g:3000});
 R('rc_news230','ข่าว F5 ของรอบ 230 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r229')||newsOk230(),()=>{nPut230()},{g:2500});
 R('rc_guide230','คู่มือละเอียดของรอบ 230',()=>!!window.__GOPEN&&window.__GOPEN.r230===gOpen230&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT230&&Array.isArray(x[1])&&x[1].length===GD230.length),()=>{gPut230()},{g:2500});
 R('rc_call','ปุ่ม Backspace เรียกรถมาข้างตัว ผูกครบ คีย์บอร์ด เมนูโทรศัพท์ และแผงปุ่มสัมผัส',()=>{try{const pd=document.getElementById('pad');return KEYS.Backspace==='carcall'&&A.carcall===callA&&MAIN.some(m=>m&&m[1]==='Backspace')&&(!pd||!!pd.querySelector('[data-code="Backspace"]'))}catch(e){return false}},()=>{bindCall()},{g:3000});
 R('rc_x','เสียงท่อไอเสียของรถเช่าดังเฉพาะตอนเครื่องติดและคุณอยู่นอกรถ',()=>!EV.x||(C.has&&C.eng&&!C.on),()=>{xStop(EV.x,1);EV.x=null},{g:3000});
 R('rc_ow','รถนอกโลกปัจจุบันจอดในช่องที่รถเข้าได้ (ไม่ทับอาคารหรือห้อง)',()=>!owCar()||C.on||body().every(c=>!owSol(c[0],c[1])&&!!OWQ(c[0],c[1])),()=>{const sp=owHere()?callSpot():null;if(sp){C.x=sp[0];C.y=sp[1];C.h=sp[2];C.tr=[[sp[0],sp[1],sp[2]]];ptSync();svPut(1)}},{g:5000});
 R('rc_news246','ข่าว F5 ของรอบ 246 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r245')||newsOk246(),()=>{nPut246()},{g:2500});
 R('rc_guide246','คู่มือละเอียดของรอบ 246',()=>!!window.__GOPEN&&window.__GOPEN.r246===gOpen246&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT246&&Array.isArray(x[1])&&x[1].length===GD246.length),()=>{gPut246()},{g:2500});
  R('rc_news249','ข่าว F5 ของรอบ 249 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r246')||newsOk249(),()=>{nPut249()},{g:2500});
  R('rc_guide249','คู่มือละเอียดของรอบ 249 (รถเช่าใหม่ 3 คัน)',()=>!!window.__GOPEN&&window.__GOPEN.r249===gOpen249&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT249&&Array.isArray(x[1])&&x[1].length===GD249.length),()=>{gPut249()},{g:2500});
  R('rc_news402','ข่าวรอบ 402 อยู่ในรายการข่าว',()=>!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length||NEWS.some(n=>n&&n.gd==='r402'),()=>{nPut402()},{g:2500});
  R('rc_guide402','คู่มือละเอียดของรอบ 402 (รถใหม่ 8 คัน)',()=>gOk402(),()=>{gPut402()},{g:2500});
  R('rc_ml402','เสียงเครื่องหลายชั้นเปิดและปิดครบ ดังเฉพาะตอนมีรถติดเครื่อง และไม่มีชั้นค้าง',()=>MX.err===0&&MX.lay>=0&&MX.lay<=(2+RV.size*2+(EV.v?2:0)+(PV.v?1:0))*4&&(!!(EV.v||EV.x||PV.v||RV.size)||MX.lay===0),()=>{MX.err=0;if(!EV.v&&!EV.x&&!PV.v&&!RV.size)MX.lay=0;else{vClose(1);rxAll();pvClose(1)}},{g:3000});
  R('rc_ct249','รอบ 249 และ 402: รถเช่า 17 คันครบ ทุกคันมีงานในแอปงานขับรถ เสียงเครื่อง สตาร์ท ประตู และรหัสเสียงที่คนรอบตัวได้ยิน',()=>{if(CT.length!==17||byPr().length!==17)return false;const U=U9(),P9=U&&U.PLA;return CT.every((T,i)=>(!!XF[T.k]||!!T.ml)&&(!P9||(!!P9['mwrcs'+i]&&!!P9['mwrcp'+i]&&!!P9[T.dr[2]]&&!!P9[T.dr[3]])))},null,{s:1});
 R('rc_zone246','รอบ 246: รถของคุณที่จอดในโลกปัจจุบันอยู่ในเขตที่รถยนต์ขับได้ และทั้งคันอยู่เขตเดียวกัน',()=>{if(!C.has||C.on||!C.ld||owCar())return true;const V=Gv(C.x,C.y);return !!V&&body().every(c=>Gv(c[0],c[1])===V)},()=>{relocate('รถจอดอยู่ในที่ที่รถเข้าไม่ได้',0)},{g:5000});
 R('rc_door248','รอบ 248: เสียงประตูรถเช่าทุกรุ่น ประตูสไลด์รถตู้ ประตูท้ายรถบรรทุก และวางกล่อง มีครบและอยู่ในชุดเสียงพร้อมที่มา',()=>{if(!CT.every(T=>drOf(CT.indexOf(T))!==DR0))return false;const KB=window.__AUDIO&&window.__AUDIO.KNBY;return !KB||CT.every(T=>['dr','ps','rr'].every(w=>!T[w]||(!!KB[T[w][0]]&&!!KB[T[w][1]])))&&['r_mwcbxa_1','r_mwcbxb_1'].every(f=>!!KB[f])},null,{s:1});
 R('rc_err','ระบบรถเช่าไม่ผิดพลาด',()=>C.err===0,null);
})()}catch(e){console.error('R223 car',e);try{if(typeof bugLog==='function')bugLog('รอบ 223','ระบบรถเช่าตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('car','ตั้งไฟล์',e)}catch(x){}}
