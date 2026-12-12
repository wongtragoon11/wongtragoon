/* ===== รอบ 206 ถึง 210 โลกปัจจุบัน ไฟล์ src/modern/systems/audioSystem.js เสียง (กฎหมวด 31 ข้อ 31.6 และกฎเหล็กหมวด 2)
   เสียงของโลกปัจจุบันเป็นไฟล์ใหม่ทั้งหมด 42 ไฟล์ (ชุด r_mw ฝังในชุดเสียงหลัก) และลูปประจำเขต r_q9bmw1_1 (ชุดเสียง sfx206a.bin) ไม่ยืมเสียงของโลกบำเพ็ญเพียรหรือดาวเหรินเจียน
   ใช้ระบบเสียงเดิมของเกมที่มีครบแล้ว (เล่นพร้อมกันไม่เกิน 48 เสียง ซ้ายขวาตามตำแหน่ง ปลดล็อกเสียงเมื่อกดครั้งแรก) ตารางเสียงอยู่ในต้นฉบับ:
     FT (ชุดเสียงเท้า mwconc mwgrass mwgravel) FSURF และ SURFN (พื้น 7 แบบ) SCNX และ SCN.mw1 (เสียงชีวิตในย่าน) ZBED.mw1 (ลูปสำรอง) ROLE และ KNB n_mwgv (เสียงประตูมิติในหมู่บ้าน)
     MSTY.mwres (ทำนองของย่าน เครื่องดนตรีจีนโบราณตามกฎหมวด 7 ข้อ 10) รายการ sfx189 (ลูปประจำเขต และเสียงชนผนัง wb192.p.mw1)
   ไฟล์นี้: เสียงข้ามประตูมิติ (ของเจ้า และคนรอบตัวด้วยรหัส mwtp mwtpin) เสียงประตูมิติดังเป็นระยะให้เดินหาเจอ เตรียมถอดรหัสก่อนถึง (ก้าวแรกไม่เงียบ)
     น้ำหนักเสียงชีวิตตามเวลาและที่ยืน (ช่วงเร่งด่วนรถถี่ขึ้น กลางคืนเงียบลง ไกลถนนไม่มีเสียงรถ ในสวนและที่ดินว่างไม่มีเสียงประตูบ้าน) ป้ายหน้าที่ในคลังเสียง
     ตัวตรวจและตัวซ่อมของตารางทั้งหมด (ตัวซ่อมคืนค่าตามที่ต้นฉบับประกาศตอนเริ่มเกม)
   รอบ 207 (ผู้บงการสั่ง 6 ธ.ค. 2569 "เสียงรถให้วิ่งอยู่บนถนน บางทีเสียงไปเล่นอยู่ที่อื่น" "เสียงบรรยากาศเอาขึ้นเยอะๆ"):
     เลิกสุ่มตำแหน่งเสียงรถรอบตัว รถวิ่งตามช่องจราจรจริง (worldSystem LANES ขับชิดซ้าย) ด้วยต้นเสียงเคลื่อนที่ HOOK.mvEmit (วิธีเดียวกับม้าวิ่งผ่านของเมืองหลวง)
       จุดที่รถผ่านใกล้ผู้ฟังที่สุดตรงกับวินาทีที่ไฟล์ดังที่สุด (ตัดไฟล์ใหม่ทุกไฟล์ให้ยอดเสียงอยู่ที่วินาทีที่ 3 พอดี) ห่างถนนเกินระยะได้ยินไม่มีรถ
       ความถี่ของรถตามเวลาจริง ช่วงเร่งด่วนถี่ กลางคืนห่าง ถนนเลียบเมืองถี่กว่าซอย (ตัวจัดตารางรถของไฟล์นี้ แทนการสุ่มของตัวเล่นเสียงชีวิต)
     ลูปเสียงจราจรต่อเนื่องจากถนนเลียบเมือง (ชั้นเสียง mwrd ผ่าน HOOK.bedSet) ดังตามระยะจากถนน หันซ้ายขวาตามทิศถนน ไกลแล้วทึบ อยู่หลังกำแพงหมู่บ้านเบาลง
     เสียงประตูรถ ล็อกรถ ประตูมุ้งลวด เกิดที่บ้านจริงที่ใกล้ตัว (ประตูรั้วและหน้าบ้าน) ไม่สุ่มลอยกลางอากาศ
     ลูปบรรยากาศของหมู่บ้านดังขึ้น 10 เดซิเบล (ลูปประจำเขตในรายการ sfx189 และลูปสำรอง)
   รอบ 207 (ผู้บงการสั่ง "เสียงเหยียบพื้นคอนกรีตก็อย่างหนึ่ง พื้นหญ้าก็อย่างหนึ่ง พื้นปูนก็อย่างหนึ่ง" "พื้นกรวดมีเสียงตุ้มตอนสุดท้าย ตัดให้เหลือครั้งเดียว"):
     เสียงเท้า 5 ชุด พื้นต่างวัสดุเสียงต่างกัน พื้นวัสดุเดียวกันเสียงเดียวกัน (แบบตารางวัสดุของเกมมืออาชีพ) ทุกไฟล์เป็นก้าวเดียว
       ถนน ทางม้าลาย ทางเดินคอนกรีตในสวน = คอนกรีต (mwconc) / ทางเท้า = แผ่นหิน (mwstone เสียงเดินบนพื้นหินจริง) / ลาน = กระเบื้อง (mwtile) / สนามหญ้า (mwgrass) / ที่ดินว่าง = กรวด (mwgravel ก้าวเดี่ยวชุดใหม่)
   รอบ 210 ส่วนที่ 1 (ผู้บงการสั่ง 6 ธ.ค. 2569 "รถค่อยๆ วิ่งออกจากซอย ค่อยๆ จอด ... เสียงรถต้องดังขึ้นอีก" ใบออกแบบ J210-1 ข้อ 8):
     ลบตัวจัดตารางรถของรอบ 207 ทั้งหมด (รถไม่มีตัวตน เล่นไฟล์ขับผ่านลอยๆ) เสียงรถมาจากตัวจำลองจราจร (trafficSystem.js) คันต่อคัน ตามสถานะ
       รถยนต์วิ่งเข้าหา = ไฟล์ขับผ่าน เริ่มให้ยอดเสียงวินาทีที่ 3 ตรงจังหวะผ่านหน้า / รถยนต์จอดหรือช้า = ลูปเดินเบา / จักรยานยนต์ออกตัวหรือผ่านใกล้ = ไฟล์เร่งออกตัว
       ความดัง ซ้ายขวา และความทึบตามตำแหน่งจริงของรถทุกรอบลูป (สร้างเสียงเองผ่าน HOOK.eng2 ไม่ใช้ทางเดินตายตัวของ mvEmit เพราะรถเบรกและจอดได้)
       พร้อมกันไม่เกิน 6 คัน (คันที่ใกล้สุด) ที่เหลือรวมเป็นลูปเสียงจราจรที่ดังตามจำนวนรถจริงใกล้ตัว เหตุการณ์ แตร เบรก ประตูรถ เล่นที่ตำแหน่งรถ (เฉพาะชนิดที่มีเสียงจริง)
     เสียงรถดังขึ้น: รถยนต์ 1.0 (รอบ 209 0.76) จักรยานยนต์ 0.9 (0.65) ระยะได้ยินถนนเลียบเมือง 125 ก้าว (95) ลูปจราจร 0.42 (0.3) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const AU=()=>window.__AUDIO,ZID='mw1',BEDN='r_q9bmw1_1',PACK='sfx206a.bin';
 const GRP={mwconc:[8,'เสียงเท้าบนพื้นคอนกรีต ถนน ทางม้าลาย และทางเดินคอนกรีตในสวน (รอบ 220 เสียงคนเดินบนพื้นคอนกรีตจริง)'],mwgrass:[8,'เสียงเท้าบนสนามหญ้าในสวนสาธารณะ'],mwgravel:[8,'เสียงเท้าบนกรวดในที่ดินว่าง ก้าวเดี่ยว'],
  mwstone:[3,'เสียงเท้าบนทางเท้าปูแผ่นหิน'],mwtile:[8,'เสียงเท้าบนลานปูกระเบื้อง'],
  mwwall:[1,'ชนกำแพง รั้ว อาคาร ต้นไม้ และเกาะกลางถนนในย่าน (ชั้นทึบ)'],mwfence:[1,'ชนกำแพง รั้ว อาคาร ต้นไม้ และเกาะกลางถนนในย่าน (ชั้นรั้วเหล็กสั่น)'],
  mwgate:[2,'ประตูมิติ ก้าวเข้าประตู ร่างปรากฏ และเสียงประตูมิติดังเป็นระยะ'],mwcar:[7,'รถยนต์แล่นผ่านบนช่องจราจร'],mwmoto:[1,'มอเตอร์ไซค์เร่งเครื่องออกตัวบนช่องจราจร'],mwcdoor:[3,'เพื่อนบ้านปิดประตูรถหน้าบ้าน'],
  mwlock:[2,'เพื่อนบ้านกดล็อกรถหน้าบ้าน'],mwscro:[2,'เพื่อนบ้านเปิดประตูมุ้งลวดหน้าบ้าน'],mwscrc:[2,'เพื่อนบ้านปิดประตูมุ้งลวดหน้าบ้าน'],mwamb:[1,'ลูปสำรองบรรยากาศชานเมือง เล่นระหว่างรอลูปประจำเขตโหลด'],
  mwroad:[1,'เสียงจราจรต่อเนื่องจากถนนเลียบเมือง ดังตามระยะห่างจากถนน']};/* รอบ 207: mwcar 7 ไฟล์ ตัดใหม่ทุกไฟล์ (ยอดเสียงที่วินาทีที่ 3) mwroad ไฟล์ใหม่ */
 const FILES=[];Object.keys(GRP).forEach(k=>{for(let i=1;i<=GRP[k][0];i++)FILES.push('r_'+k+'_'+i)});
 const LAB={};FILES.forEach(n=>{const k=/^r_(.+)_\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+GRP[k][1]});LAB[BEDN]='โลกปัจจุบัน: บรรยากาศย่านที่อยู่อาศัยชานเมือง ลูปประจำหมู่บ้านรื่นรมย์';
 const FSETS=['mwconc','mwgrass','mwgravel','mwstone','mwtile'];/* ชุดเสียงเท้าของโลกปัจจุบัน (รอบ 207 เพิ่ม mwstone mwtile) */
 const FOOT=FILES.filter(n=>/^r_mw(conc|grass|gravel|stone|tile)_/.test(n));
 const FS={mwr:'mwconc',mws:'mwstone',mwx:'mwconc',mwp:'mwconc',mwq:'mwtile',mwg:'mwgrass',mwv:'mwgravel',mwf:'mwtile'};/* รอบ 209: mwf พื้นกระเบื้องในร้านสะดวกซื้อ ใช้ชุดเสียงเท้ากระเบื้องชุดเดียวกับลาน (วัสดุเดียวกัน เสียงเดียวกัน) *//* พื้น -> ชุดเสียงเท้า (ตรงกับ FSURF ในต้นฉบับ) รอบ 207: ทางเท้าและลานมีชุดของตัวเอง */
 const SURFT={mwr:'ถนนคอนกรีต',mws:'ทางเท้าปูแผ่นหิน',mwx:'ทางม้าลาย',mwp:'ทางเดินคอนกรีตในสวน',mwq:'ลานปูกระเบื้อง',mwg:'สนามหญ้า',mwv:'ลานกรวด',mwf:'พื้นกระเบื้องในร้านสะดวกซื้อ',mwc:'พื้นกระเบื้องในคอนโด',mww:'พื้นไม้ในห้องคอนโด'};/* ตรงกับ SURFN ในต้นฉบับ (mwf เพิ่มจากไฟล์นี้ รอบ 209) */
 const FSNEW={mwf:{set:'mwtile',r:1,g:.58},mwc:{set:'mwtile',r:1,g:.55},mww:{set:'wood',r:1,g:.55}};/* รอบ 217: พื้นในคอนโด กระเบื้อง (ชุดเดียวกับลาน) และพื้นไม้ในห้อง (ชุด wood ของเกม เสียงบันทึกจริง ใช้ในคอนโดมาตั้งแต่รอบ 211) *//* รอบ 209: พื้นที่ต้นฉบับยังไม่มี ไฟล์นี้เพิ่มเข้าตารางพื้นของเกมตอนตั้งระบบ ค่าเท่ากับลานปูกระเบื้อง */
 const fsNew=()=>{let f=0;try{const U=AU();if(U&&U.FSURF)Object.keys(FSNEW).forEach(k=>{const q=FSNEW[k],P=U.FSURF[k];if(!P||P.set!==q.set||P.r!==q.r||P.g!==q.g){U.FSURF[k]={set:q.set,r:q.r,g:q.g};f++}});const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(FSNEW).forEach(k=>{if(N[k]!==SURFT[k]){N[k]=SURFT[k];f++}})}catch(e){}return f};
 const SCX={mwcar:['mwcar',.3,60],mwmoto:['mwmoto',.26,90],mwcdoor:['mwcdoor',.3,35],mwlock:['mwlock',.26,35],mwscro:['mwscro',.25,30],mwscrc:['mwscrc',.25,30]};/* ตรงกับ SCNX ในต้นฉบับ (รอบ 207: รถสองแบบแรกเล่นผ่านตัวจัดตารางรถ ไม่ผ่านตัวเล่นเสียงชีวิตแล้ว) */
 const SCB={mwcdoor:.15,mwlock:.1,mwscro:.14,mwscrc:.14};/* น้ำหนักตั้งต้นของ SCN.mw1 รอบ 207 เหลือเสียงบ้าน 4 แบบ (รถย้ายไปตัวจัดตารางรถ) */
 const ZB=['r_mwamb_1',.3,0];/* รอบ 207: ดังขึ้น 10 เดซิเบล (เดิม 0.1) */
 const BEDG=.2985;/* รอบ 207: ความดังลูปประจำเขตในรายการ sfx189 (เดิม 0.0944 ดังขึ้น 10 เดซิเบล) */
 /* ---------- รอบ 210: เสียงรถตามสถานะจากตัวจำลองจราจร (ใบออกแบบ J210-1 ข้อ 8) ----------
    VMAX เสียงรถพร้อมกันสูงสุด RON เริ่มเสียงในระยะ ROFF เลิกเสียงเมื่อเกิน (ห่างกันกันเสียงดับๆ ติดๆ) RIDLE ระยะได้ยินรถจอดเดินเบา
    VG ความดังฐาน (คูณความดังตามระยะของเกม) CPK วินาทีที่ไฟล์รถยนต์ขับผ่านดังที่สุด (ตัดไว้ตั้งแต่รอบ 207) MPK วินาทีที่ไฟล์จักรยานยนต์ดังที่สุด */
 const VMAX=6,RON=110,ROFF=125,RIDLE=50,RMID=40,CPK=3.0,NCAR=7;
 /* ความดังฐานตั้งจากค่าที่ฝ่ายเสียงวัด (รายงาน S210-3 ข้อ 2 และ 6): ไฟล์รถยนต์ขับผ่านเดิมช่วงดังสุด RMS ราว -24 dB ยอด 0.24 ถึง 0.29 ไฟล์ใหม่ทำยอด 0.85 ถึง 0.89 ไว้แล้ว
    ขับผ่าน 1.6 (รอบ 209 0.76 ดังขึ้น 6.5 เดซิเบล ยอดหลังคูณราว 0.46) มอเตอร์ไซค์เร่งออก 1.8 (รอบ 209 0.65 ยอดหลังคูณ 0.36) มอเตอร์ไซค์ขับผ่าน 0.5
    รถจอดเดินเบาเบากว่ารถขับผ่านราว 6 เดซิเบล (ลูปเดินเบา RMS -14.5 คูณ 0.3) แตรและยางลากดังชัด 0.7 ทุกค่ายังคูณความดังตามระยะและความดังเสียงบรรยากาศของผู้เล่น */
 const VG={pass:1.6,moto:1.8,mop:.5,idle:.3,mid:.25,go:.8,horn:.7,brk:.7,door:.5,air:.6,plate:.75,run:.9,bdoor:.8,bgo:1.1};/* รอบ 220 ส่วนที่ 3: run ลูปเครื่องตามตัวรถ bdoor ประตูรถเมล์ bgo รถเมล์ออกตัวจากป้าย *//* รอบ 220: air เบรกลมของรถใหญ่ plate ล้อรถทับแผ่นเหล็ก */
 const VF={idle:'r_mwtidle_1',mid:'r_mwtmid_1',mop:'r_mwtmop_1'};/* ไฟล์ลูปเดินเบา (ฝ่ายเสียงรอบ 210) ไม่มีไฟล์ = เงียบ ไม่ใช้เสียงแทน */
 let MPK=4.8;/* r_mwmoto_1 ดังสุดช่วง 4.5 ถึง 5.5 วินาที (รายงาน S210-3 ข้อ 2) */
 const VV={on:0,max:VMAX,pass:0,idle:0,moto:0,mop:0,mid:0,go:0,ev:0,evK:{},evMiss:0,evFar:0,evBig:0,stop:0,err:0,miss:0,pre:0,pin:0,last:'',T:0};
 const VO=new Map();/* รหัสรถ -> เสียงที่กำลังดัง */
 const HUM={g:0,pan:0,lp:20000,d:-1,on:0,upd:0,err:0,T:0};
 const PLAX={mwtp:[[['r_mwgate_1'],.7,0]],mwtpin:[[['r_mwgate_2'],.7,0]]};/* คนรอบตัวได้ยิน: ออกจากที่เดิม และมาถึงที่ใหม่ */
 /* ---------- รอบ 209: เสียงของชีวิตในเมือง 40 ไฟล์ใหม่ (ชุด FilmCow Recorded เสียงบันทึกจริงทั้งหมด ไม่เคยใช้ในเกม) ----------
    GRP9 ชุดเสียง: [จำนวนไฟล์ หน้าที่ ความดังตอนเจ้าทำเอง] เล่นด้วย fx(ชุด) สุ่มหนึ่งไฟล์ในชุด / fxAt เล่นที่ตำแหน่งในโลก (ขยะในสวน)
    PLA9 รหัสที่คนรอบตัวได้ยิน (ทุกการกระทำของผู้เล่นต้องมีเสียงให้คนอื่นได้ยิน) ส่งด้วย HOOK.mpAct */
 const GRP9={mwsdoor:[2,'ประตูกระจกอัตโนมัติของร้านสะดวกซื้อเลื่อนเปิด',.7],mwchime:[1,'กระดิ่งต้อนรับตอนมีคนเดินผ่านประตูร้านสะดวกซื้อ',.5],mwpickp:[3,'หยิบของห่อพลาสติกจากชั้นวางสินค้า',.75],mwpickb:[3,'หยิบขวดเครื่องดื่มจากชั้นในตู้แช่',.8],
  mwput:[2,'วางของบนเคาน์เตอร์คิดเงิน',.7],mwbeep:[2,'เครื่องอ่านบาร์โค้ดที่เคาน์เตอร์ร้านสะดวกซื้อ',.5],mwrcpt:[1,'รับใบเสร็จและธนบัตรที่เคาน์เตอร์',.7],mwbag:[2,'ถุงพลาสติกใส่ของ',.7],mwmicro:[1,'เตาอุ่นอาหารของร้านดังกริ่งเมื่ออุ่นเสร็จ',.55],
  mwpour:[1,'เทน้ำร้อนใส่บะหมี่ถ้วยที่มุมน้ำร้อน',.7],mwac:[1,'ลูปเสียงเครื่องปรับอากาศในร้านสะดวกซื้อ',.25],mwdrink:[2,'ดื่มน้ำหรือเครื่องดื่มจากขวด',.8],mwgulp:[1,'กลืนอาหารคำสุดท้าย',.7],mwsip:[2,'ดูดเครื่องดื่มจากกล่องหรือกระป๋อง',.75],
  mwwrap:[2,'แกะห่อขนมปังหรือของกิน',.7],mwchips:[2,'ล้วงถุงมันฝรั่งทอดกรอบ',.7],mwbox:[1,'เปิดฝากล่องข้าวหรือถ้วยอาหาร',.75],mwknock:[2,'เคาะประตูรั้วบ้านลูกค้าตอนไปส่งของ',.8],mwrustle:[3,'เก็บขยะใส่ถุงในสวนสาธารณะ',.75],
  mwlitter:[2,'ขยะกระดาษและถุงขยับตามลม บอกตำแหน่งขยะที่ต้องเก็บ',.6],mwcloth:[3,'เสื้อผ้าเสียดสีตอนขยับตัว ออกกำลังกาย หรือนั่งลง',.8],mwgetup:[1,'ลุกขึ้นยืนหลังออกกำลังกายหรือนั่งพัก',.75],/* รอบ 211: คอนโดรื่นรมย์ เรสซิเดนซ์ 30 ชุด 38 ไฟล์ บันทึกจริง (build211/build_audio211.py) */
  mwfscan:[1,'เครื่องสแกนลายนิ้วมือที่ประตูล็อบบี้คอนโดดังรับลายนิ้วมือ',.5],mwlatch:[2,'กลอนแม่เหล็กประตูล็อบบี้และกลอนประตูดิจิทัลหน้าห้องคอนโดดีดเปิด',.7],mwkey:[3,'กดปุ่มลิฟต์ ปุ่มกริ่ง ปุ่มไมโครเวฟ และปุ่มรหัสกลอนประตูดิจิทัลในคอนโด',.6],mwdopn:[1,'เปิดประตูห้องและประตูกระจกล็อบบี้คอนโด',.75],mwdcls:[2,'ประตูห้องคอนโดและประตูกระจกล็อบบี้ปิดลงกลอน',.75],mwlfto:[1,'ประตูลิฟต์คอนโดเปิด',.7],mwlftc:[1,'ประตูลิฟต์คอนโดปิด',.7],mwding:[1,'กริ่งลิฟต์ดังตอนลิฟต์มาถึงชั้น',.6],mwvent:[1,'ลูปเสียงพัดลมระบายอากาศในล็อบบี้ ทางเดิน ลิฟต์ และห้องฟิตเนสของคอนโด',.3],mwmbox:[1,'เปิดปิดฝาตู้จดหมายเหล็กในล็อบบี้คอนโด',.7],mwshwr:[1,'ลูปเสียงน้ำจากฝักบัวตอนอาบน้ำ',.5],mwtap:[1,'เปิดน้ำที่อ่างล้างหน้าในห้องน้ำ',.6],mwflush:[1,'กดชักโครกในห้องน้ำ',.7],mwfill:[1,'เติมน้ำจากก๊อกใส่กาต้มน้ำในมุมครัว',.6],mwclick:[1,'กดสวิตช์กาต้มน้ำ',.6],mwlton:[1,'กดสวิตช์เปิดไฟในห้อง',.6],mwltof:[1,'กดสวิตช์ปิดไฟในห้อง',.6],mwbed:[2,'ล้มตัวลงนอนบนเตียงสปริงและจัดหมอน',.65],mwrise:[1,'ลุกขึ้นจากเตียง',.7],mwsofa:[1,'นั่งลงบนโซฟา',.7],mwtvon:[1,'เปิดโทรทัศน์',.55],mwtvof:[1,'ปิดโทรทัศน์',.55],mwbalo:[1,'เลื่อนเปิดประตูกระจกบานใหญ่ออกไประเบียง',.65],mwbalc:[1,'เลื่อนปิดประตูกระจกระเบียง',.65],mwpool:[1,'ลูปเสียงน้ำในสระและเครื่องปั๊มน้ำของสระว่ายน้ำกลางแจ้งในคอนโด',.45],mwswim:[4,'เสียงน้ำตอนว่ายน้ำ ลงสระ และขึ้นจากสระ',.6],mwfrdg:[1,'ลูปเสียงคอมเพรสเซอร์และพัดลมของตู้เย็นตอนเปิดตู้',.4],mwmwo:[1,'เปิดประตูไมโครเวฟในห้อง',.7],mwmwc:[1,'ปิดประตูไมโครเวฟ',.7],mwmwh:[1,'ลูปเสียงไมโครเวฟทำงานตอนอุ่นอาหาร',.4],
  /* รอบ 212: เสียงกินชุดใหม่ 3 ชุด 7 ไฟล์ บันทึกจริง (build212/build_audio212.py) */
  mwspoon:[3,'ช้อนตักข้าวกล่องหรือบะหมี่ถ้วย',.6],mwcan:[2,'ดึงฝากระป๋องกาแฟ',.75],mwfizz:[2,'เสียงฟู่ตอนเปิดกระป๋อง',.5],
  /* รอบ 218: เสียงของสินค้าชุดใหม่ 17 ชุด 32 ไฟล์ (เจ้าของ goods) และของอาชีพใหม่ 20 ชุด 40 ไฟล์ (เจ้าของ career) บันทึกจริงทั้งหมด (build218/build_audio218.py) ถอดรหัสเฉพาะตอนถือของชนิดนั้น อยู่ในร้าน หรือทำอาชีพนั้นอยู่ */
  mwice:[2,'น้ำแข็งกระทบแก้วพลาสติกของเครื่องดื่มเย็น',.7],mwstraw:[1,'เสียบหลอดลงฝาแก้ว',.7],mwslurp:[1,'ดูดเครื่องดื่มก้นแก้วผ่านหลอด',.65],mwpop:[3,'กัดไอศกรีมแท่ง',.7],mwbar:[2,'ฉีกซองขนมแท่ง',.7],mwshake:[2,'เขย่าขวดเครื่องดื่มก่อนเปิด',.7],
  mwsauce:[2,'บีบซอสใส่ไส้กรอกหรือฮอตดอก',.6],mwtray:[2,'เปิดและปิดถาดตู้อาหารร้อนหน้าเคาน์เตอร์',.7],mwtong:[2,'ที่คีบอาหารกระทบกัน',.5],mwtoast:[2,'เครื่องอบแซนด์วิชของร้านสะดวกซื้อ',.6],mwspray:[2,'ฉีดสเปรย์จากขวด ทั้งสเปรย์น้ำแร่และสเปรย์เช็ดกระจกของพนักงาน',.6],
  mwpage:[3,'พลิกหน้าหนังสือพิมพ์และนิตยสาร',.7],mwmeow:[3,'แมวจรในสวนร้อง',.6],mwcate:[1,'แมวกินอาหาร',.7],mwpurr:[1,'แมวคราง',.6],mwpot:[2,'เหยือกและเครื่องชงกาแฟที่มุมกาแฟสด',.5],mwcupf:[1,'น้ำไหลลงแก้วที่มุมกาแฟสด',.6],
  mwpaper:[2,'หยิบจดหมาย ใบปลิว และหนังสือพิมพ์',.7],mwparcel:[2,'ยกและส่งกล่องพัสดุ',.75],mwpen:[2,'เขียนปากกาลงสมุดบันทึก',.8],mwflash:[2,'กดสวิตช์ไฟฉาย',.6],mwmeter:[2,'เปิดและปิดฝากล่องมิเตอร์น้ำ',.7],mwlever:[2,'ยกและวางคันไม้กั้นหน้าป้อมยาม',.7],
  mwleaf:[2,'กวาดกองใบไม้แห้ง',.7],mwsack:[2,'ยกและวางกระสอบหรือถุงใบใหญ่',.7],mwtapf:[1,'เปิดก๊อกน้ำเติมบัวรดน้ำ',.6],mwwater:[2,'รดน้ำลงโคนต้นไม้',.7],mwbinl:[2,'ฝาถังขยะปิด',.7],mwbinr:[2,'ลากถังขยะล้อเลื่อน',.6],mwgarb:[2,'เหวี่ยงถุงขยะขึ้นรถ',.7],
  mwcrate:[2,'ยกลังสินค้า',.6],mwstock:[3,'วางสินค้าเรียงบนชั้น',.7],mwwipe:[2,'เช็ดกระจกตู้แช่ด้วยผ้า',.6],mwjug:[2,'ยกและวางถังน้ำดื่ม 20 ลิตร',.7],mwplast:[2,'ขวดพลาสติกเทลงกระสอบ',.65],mwbotl:[2,'ขวดหลายใบกระทบกัน',.6],mwcans:[2,'กระป๋องอะลูมิเนียมกระทบกัน',.55],
  /* รอบ 219 โทรศัพท์มือถือและวินมอเตอร์ไซค์ (phoneSystem.js): เสียงของโทรศัพท์เป็นไฟล์เสียงระบบของโทรศัพท์แอนดรอยด์จริง (โครงการ Android Open Source Project ใบอนุญาต Apache 2.0) ที่เหลือเป็นเสียงบันทึกจริง */
  mwphun:[1,'โทรศัพท์มือถือ ปลดล็อกหน้าจอ',.4],mwphlk:[1,'โทรศัพท์มือถือ ล็อกหน้าจอ',.4],mwphtap:[2,'โทรศัพท์มือถือ แตะปุ่มบนหน้าจอ',.3],mwphnote:[2,'โทรศัพท์มือถือ เสียงแจ้งเตือนของแอป',.5],mwphring:[3,'โทรศัพท์มือถือ เสียงเรียกเข้า 3 แบบ',.6],
  mwstrap:[2,'รัดสายรัดคางหมวกกันน็อก',.65],mwwallet:[2,'หยิบกระเป๋าสตางค์หนังออกมา',.6],mwcoin:[1,'เหรียญกระทบกันตอนจ่ายเงิน',.55],
  /* รอบ 220: โทรศัพท์สั่น (เสียงบันทึกจริงของโทรศัพท์ที่สั่น) และแบงก์ (เสียงบันทึกจริงของการนับแบงก์) ใบอนุญาต CC0 */
  mwphvib:[2,'โทรศัพท์มือถือสั่น ไฟล์ที่ 1 ตอนถืออยู่ในมือ ไฟล์ที่ 2 ตอนอยู่ในกระเป๋า',.5],mwbill:[2,'แบงก์ ไฟล์ที่ 1 หยิบแบงก์ใบเดียว ไฟล์ที่ 2 นับแบงก์หลายใบ',.6],
  /* รอบ 221: ร้านกาแฟรื่นรมย์ (เจ้าของ cafe ไฟล์ cafeSystem.js) เสียงบันทึกจริงจาก Freesound ใบอนุญาต CC0 และ CC BY 3.0 หาเสียงร้านกาแฟที่บันทึกในไทยแล้วไม่พบ จึงใช้ที่บันทึกต่างประเทศ (ผู้บงการอนุญาต) */
  mwcfbell:[1,'กระดิ่งโลหะที่ประตูร้านกาแฟรื่นรมย์ดังตอนมีคนผลักประตู',.6],mwgrind:[2,'เครื่องบดเมล็ดกาแฟของร้านกาแฟ',.7],mwshot:[1,'เครื่องชงเอสเปรสโซกำลังสกัดกาแฟ',.7],mwsteam:[2,'ก้านสตีมของเครื่องชงกาแฟสตีมนมในเหยือก',.62],
  mwblend:[1,'เครื่องปั่นปั่นน้ำแข็งทำเมนูปั่น',.7],mwstir:[1,'ช้อนคนผงชาหรือโกโก้ในแก้ว',.65],mwpump:[1,'กดหัวปั๊มขวดน้ำเชื่อมหนึ่งครั้ง',.7],mwmilk:[1,'เทนมสดหรือน้ำลงแก้ว',.65],mwhotw:[1,'รินน้ำร้อนลงแก้วกระดาษ',.7],
  mwlid:[1,'กดฝาปิดแก้วกระดาษของเครื่องดื่มร้อน',.75],mwsink:[1,'เทเครื่องดื่มที่ทำเสียทิ้งลงซิงก์',.6],mwcfamb:[1,'ลูปบรรยากาศในร้านกาแฟ ลูกค้าคุยกันเบาๆ และบาริสต้าทำงาน',.4]};
 const FILES9=[];Object.keys(GRP9).forEach(k=>{for(let i=1;i<=GRP9[k][0];i++)FILES9.push('r_'+k+'_'+i)});
 FILES9.forEach(n=>{const k=/^r_(.+)_\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+GRP9[k][1]});
 const g9=k=>{const o=[];for(let i=1;i<=GRP9[k][0];i++)o.push('r_'+k+'_'+i);return o};
 /* ---------- รอบ 210: ไฟล์เสียงรถชุดใหม่ (ฝ่ายเสียง ใบสั่งงาน S210-3 เสียงบันทึกจริงทั้งหมด ชื่อขึ้นต้น r_mwt) [จำนวนไฟล์ หน้าที่] ---------- */
 const G10={mwtidle:[1,'รถยนต์จอดเดินเบา ลูปเสียงเครื่องยนต์ตอนรถจอดรอ (จอดให้คนข้าม จอดติด รอออกจากซอยและประตูหมู่บ้าน)'],
  mwthorn:[1,'แตรรถยนต์บีบสั้นครั้งเดียว ตอนคนเดินลงถนนตรงหน้ารถ'],mwtbrk:[1,'ยางลากตอนรถเบรกหยุดกะทันหัน'],
  mwtmid:[1,'มอเตอร์ไซค์จอดเดินเบา ลูป (บันทึกจากรถ 400 ซีซี ใช้แทนรถเล็กไปก่อน)'],mwtmop:[1,'มอเตอร์ไซค์ขับผ่าน']};/* ฝ่ายเสียงหาได้ 7 ไฟล์ ใช้ 5 ไฟล์ แตรไฟล์ที่สองต้นฉบับแตก และเบรกไฟล์ที่สองเป็นเสียงเลี้ยวเบรกมือ เก็บไว้ในโฟลเดอร์ out รอผู้บงการฟัง */
 const FILES10=[];Object.keys(G10).forEach(k=>{for(let i=1;i<=G10[k][0];i++)FILES10.push('r_'+k+'_'+i)});
 FILES10.forEach(n=>{const k=/^r_(.+)_\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+G10[k][1]});
 /* ---------- รอบ 220 (11 ธ.ค. 2569 ผู้บงการเปิดสิทธิ์เว็บให้เครื่องที่ทำงานหาเสียงได้แล้ว กฎ rules/modern-world-add-r220.md): เสียงบันทึกจริงชุดใหม่ 12 ไฟล์ ใบอนุญาต CC0 ทุกไฟล์ (build220/build_audio220.py) ----------
    G20 ไฟล์ของรถใหญ่และเสียงเมือง [จำนวนไฟล์ หน้าที่] ไม่ได้เล่นผ่าน fx:
      รถเมล์และรถบรรทุกหกล้อของตัวจำลองจราจรใช้ไฟล์ของตัวเองตามตาราง BIG (ขับผ่าน ยอดเสียงวินาทีที่ 3 เหมือนไฟล์รถยนต์ / จอดเดินเบา) เบรกลมปล่อยลมตอนรถใหญ่จอดสนิท (เล่นที่ตำแหน่งรถ)
      ล้อรถทับแผ่นเหล็กปิดงานท่อบนถนนเลียบเมือง (เสียงบันทึกในกรุงเทพฯ) เล่นเมื่อรถยนต์ข้ามคอลัมน์ PLT.x จริง ทั้งสองฝั่งถนน / ตุ๊กแกร้องตอนกลางคืนจากบ้านจริง (จุดเดียวกับเสียงบ้านของรอบ 207)
    G220 ชุดของตาราง GRP9 ที่เพิ่มรอบนี้: mwphvib โทรศัพท์สั่น (เจ้าของ phone) mwbill แบงก์ (เจ้าของ audio เล่นด้วย cash ตามจำนวนเงินจริง เป็นเสียงส่วนตัวแบบเสียงเงินของรอบ 213 ไม่ส่งให้คนรอบตัว) */
 const G20={mwbus:[2,'รถเมล์ขับผ่านบนถนนเลียบเมือง'],mwbusid:[1,'รถเมล์จอดเดินเบา ลูปเสียงเครื่องยนต์ตอนรถจอดรอ'],mwtruck:[1,'รถบรรทุกหกล้อขับผ่านบนถนนเลียบเมือง'],mwtruckid:[1,'รถบรรทุกหกล้อจอดเดินเบา ลูปเสียงเครื่องยนต์ตอนรถจอดรอ'],
  mwair:[1,'เบรกลมของรถเมล์และรถบรรทุกปล่อยลมตอนจอดสนิท'],mwplate:[1,'ล้อรถทับแผ่นเหล็กปิดงานท่อบนถนนเลียบเมือง เสียงบันทึกในกรุงเทพฯ'],mwtokay:[1,'ตุ๊กแกร้องตามบ้านตอนกลางคืน'],
  /* รอบ 220 ส่วนที่ 3 (ผู้บงการสั่ง 12 ธ.ค. 2569 02:03): รถชนิดใหม่ ป้ายรถเมล์ เสียงในร้านสะดวกซื้อ และเสียงในสวน */
  mwsemi:[1,'รถพ่วงสิบแปดล้อขับผ่านบนถนนเลียบเมือง'],mwsemiid:[1,'รถพ่วงสิบแปดล้อจอดเดินเบา ลูปเครื่องดีเซลรถบรรทุกหนัก'],mwtuk:[1,'ตุ๊กตุ๊ก ลูปเสียงเครื่องสามล้อเครื่องที่ติดเครื่องอยู่ ใช้ทั้งตอนวิ่งและตอนจอด'],
  mwsong:[1,'รถสองแถว (รถกระบะ) ขับผ่านบนถนนเลียบเมือง'],mwsongid:[1,'รถสองแถวจอดเดินเบา ลูปเครื่องดีเซลของรถตู้ขนาดเล็ก'],mwloud:[2,'มอเตอร์ไซค์ท่อดังขับผ่านบนถนนเลียบเมือง'],
  mwbdo:[2,'ประตูรถเมล์เปิดตอนจอดรับผู้โดยสารที่ป้าย'],mwbgo:[1,'รถเมล์ออกตัวจากป้ายรถเมล์'],mwcool:[1,'ลูปเสียงตู้แช่เย็นในร้านสะดวกซื้อ ดังตามระยะจากแถวตู้แช่'],
  mwbird:[1,'ลูปเสียงนกร้องในสวนสาธารณะและที่ดินว่างตอนกลางวัน'],mwcrick:[1,'ลูปเสียงจิ้งหรีดในสวนสาธารณะและที่ดินว่างตอนกลางคืน']};
 const FILES20=[];Object.keys(G20).forEach(k=>{for(let i=1;i<=G20[k][0];i++)FILES20.push('r_'+k+'_'+i)});
 FILES20.forEach(n=>{const k=/^r_(.+)_\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+G20[k][1]});
 const G220=['mwphvib','mwbill'];
 const BIG={bus:{pass:['r_mwbus_1','r_mwbus_2'],idle:'r_mwbusid_1',g:1.5,air:1,stop:1},truck:{pass:['r_mwtruck_1'],idle:'r_mwtruckid_1',g:1.5,air:1},
  semi:{pass:['r_mwsemi_1'],idle:'r_mwsemiid_1',g:1.7,air:1},tuk:{pass:[],run:'r_mwtuk_1',idle:'r_mwtuk_1',g:1.3},song:{pass:['r_mwsong_1'],idle:'r_mwsongid_1',g:1.2,stop:1},loud:{pass:['r_mwloud_1','r_mwloud_2'],idle:'',g:1.6,bike:1}};
 /* รอบ 220 ส่วนที่ 3: g = ตัวคูณความดังของชนิดรถ (ผู้บงการสั่งให้รถใหญ่เสียงดัง) air = มีเบรกลม stop = จอดรับผู้โดยสารที่ป้าย (มีเสียงประตูและออกตัว) bike = สองล้อ (ไม่มีเสียงทับแผ่นเหล็ก)
    run = ลูปเสียงเครื่องที่เล่นตามตัวรถตอนวิ่ง (ชนิดที่ยังไม่มีเสียงวิ่งผ่านจริง) ไม่มีไฟล์ = เงียบ ไม่ใช้เสียงของรถชนิดอื่นแทน *//* ชนิดรถใหญ่ (ช่อง big ของชนิดรถในตัวจำลองจราจร) -> ไฟล์ของตัวเอง */
 const bigF=(q,k,n)=>{const b=q&&q.big&&BIG[q.big];if(!b)return '';if(k==='pass')return b.pass.length?b.pass[(n||0)%b.pass.length]:'';if(k==='run')return b.run||'';return k==='idle'?(b.idle||''):''};
 const bigOn=q=>!!(q&&q.big&&BIG[q.big]),bigG=q=>{const b=bigOn(q)?BIG[q.big]:null;return b&&b.g>0?b.g:1};
 const COOL={on:0,g:0,n:0,err:0,T:0,R:9,G:.5,F:'r_mwcool_1'};/* ตู้แช่ในร้าน: ได้ยินในระยะ 9 ก้าวจากแถวตู้แช่ (STO.cool) */
 const PKB={on:'',g:0,n:0,err:0,T:0,G:.32,E:15};/* เสียงในสวน: ดังขึ้นตามระยะที่เดินเข้าไปในสวน เต็มที่เมื่อลึก 15 ก้าว เริ่มได้ยินจากนอกรั้ว 12 ก้าว */
 const PLT={x:226,R:70,n:0,miss:0,err:0,pv:new Map(),last:0};/* แผ่นเหล็กขวางถนนเลียบเมืองทั้งสองฝั่งที่คอลัมน์ 226 (ระหว่างทางม้าลายฝั่งตะวันตกกับประตูหมู่บ้าน) ได้ยินในระยะ 70 ก้าว pv = คอลัมน์รอบก่อนของรถแต่ละคัน */
 const AIRS={n:0,err:0,pv:new Map(),R:70};/* เบรกลม: ความเร็วล่าสุดตอนยังวิ่งของรถใหญ่แต่ละคัน */
 const NT={n:0,none:0,err:0,next:0,last:null,R:60,G:.55,GAP:[70000,160000]};/* ตุ๊กแก: 19 นาฬิกาถึงก่อนตี 5 ร้องห่างกัน 70 ถึง 160 วินาที จากหน้าตัวบ้านของบ้านที่ประตูรั้วห่าง 10 ถึง 40 ก้าว ได้ยินในระยะ 60 ก้าว (ตุ๊กแกร้องดัง) */
 const CSH={n:0,err:0,last:null};
 /* ไฟล์เสียงรถทั้งหมดที่ต้องพร้อมเล่นขณะอยู่ในโลกปัจจุบัน (แตะเวลาใช้ทุก 2 วินาที กันตัวทิ้งเสียงของเกมทิ้ง) */
 const VEHF=()=>{const o=['r_mwmoto_1','r_mwroad_1'];for(let i=1;i<=7;i++)o.push('r_mwcar_'+i);FILES10.forEach(n=>o.push(n));FILES20.forEach(n=>{if(/^r_mw(bus|truck|air)/.test(n))o.push(n)});return o};
 const PLA9={mwsdoor:[[g9('mwsdoor'),.6,0],[g9('mwchime'),.4,.55]],mwpick:[[g9('mwpickp'),.55,0]],mwpay:[[g9('mwbeep'),.4,0],[g9('mwrcpt'),.5,.45],[g9('mwbag'),.5,1.1]],mweat:[[g9('mwwrap').concat(g9('mwbox')),.5,0]],mwdrink:[[g9('mwdrink'),.55,0]],
  mwknock:[[g9('mwknock'),.75,0]],mwfit:[[g9('mwcloth'),.55,0]],mwlitp:[[g9('mwrustle'),.6,0]],mwsit:[[g9('mwcloth'),.5,0]],mwup:[[g9('mwgetup'),.5,0]],mwhot:[[g9('mwpour'),.55,0]],
  /* รอบ 218: รหัสที่คนรอบตัวได้ยินของของใช้และอาชีพใหม่ (ทุกการกระทำของผู้เล่นต้องมีเสียงให้คนอื่นได้ยิน) */
  mwspray:[[g9('mwspray'),.5,0]],mwtowel:[[g9('mwwrap'),.5,0],[g9('mwcloth'),.5,.9]],mwpage:[[g9('mwpage'),.5,0]],mwcat:[[g9('mwmeow'),.5,0]],mwjpaper:[[g9('mwpaper'),.55,0]],mwjbox:[[g9('mwparcel'),.6,0]],mwjpen:[[g9('mwpen'),.5,0]],mwjmeter:[[g9('mwmeter'),.55,0]],mwjlever:[[g9('mwlever'),.6,0]],
  mwjleaf:[[g9('mwleaf'),.6,0]],mwjwater:[[g9('mwwater'),.6,0]],mwjbin:[[g9('mwbinl'),.55,0],[g9('mwgarb'),.6,.6]],mwjstock:[[g9('mwstock'),.55,0]],mwjwipe:[[g9('mwspray'),.5,0],[g9('mwwipe'),.5,.6]],mwjjug:[[g9('mwjug'),.6,0]],mwjsack:[[g9('mwsack'),.6,0]],
  mwjcup:[[g9('mwice'),.5,0]],mwjtray:[[g9('mwtray'),.5,0]],
  /* รอบ 219: คนรอบตัวได้ยินโทรศัพท์ของเจ้า (ปลดล็อก เสียงแจ้งเตือน เสียงเรียกเข้า) และการขึ้นลงวินมอเตอร์ไซค์ (รัดสายหมวก จ่ายเงิน) เสียงเครื่องรถใช้รหัส bk ของระบบรถ */
  mwphone:[[g9('mwphun'),.3,0]],mwphnote:[[g9('mwphnote'),.4,0]],mwphring:[[g9('mwphring'),.5,0]],mwrdon:[[g9('mwstrap'),.5,0]],mwrdpay:[[g9('mwwallet'),.5,0],[g9('mwcoin'),.5,.5]],
  /* รอบ 220: คนที่ยืนติดกันได้ยินโทรศัพท์ของเจ้าสั่น (โหมดสั่น) */
  mwphvib:[[g9('mwphvib'),.35,0]],
  /* รอบ 221: ร้านกาแฟรื่นรมย์ คนในร้านได้ยินกระดิ่งประตู บาริสต้าทำงานทีละขั้น และการเสิร์ฟ (ตัวแยกข้างในข้างนอกอาคารใช้กับเสียงเหล่านี้ด้วย) */
  mwcfbe:[[g9('mwcfbell'),.55,0]],mwcfgr:[[g9('mwgrind'),.5,0]],mwcfsh:[[g9('mwshot'),.5,0]],mwcfst:[[g9('mwsteam'),.45,0]],mwcfbl:[[g9('mwblend'),.5,0]],mwcfic:[[g9('mwice'),.45,0]],mwcfmi:[[g9('mwmilk'),.45,0]],
  mwcfhw:[[g9('mwhotw'),.45,0]],mwcfpu:[[g9('mwpump'),.4,0]],mwcfsr:[[g9('mwstir'),.4,0]],mwcfli:[[g9('mwlid'),.45,0]],mwcfsw:[[g9('mwstraw'),.45,0]],mwcfsk:[[g9('mwsink'),.45,0]],mwcfsv:[[g9('mwput'),.45,0],[g9('mwcoin'),.45,.6]],
  /* รอบ 223: รถยนต์เช่า คนรอบตัวได้ยินประตู แตรรถใหญ่ กระจก เติมน้ำมัน เสียงสตาร์ทและดับเครื่องฟังจากนอกรถของแต่ละคัน (เลขตามตารางรถ CT ของ carSystem.js) แตรรถเก๋งใช้รหัส mwthorn เดิม */
  mwrcdo:[[['r_lncdo_1'],.55,0]],mwrcdc:[[['r_lncdc_1'],.6,0]],mwrchb:[[['r_lnchn_1'],.85,0]],mwrcwd:[[['r_lncwd_1'],.3,0]],mwrcwu:[[['r_lncwu_1'],.3,0]],mwrcfu:[[['r_lncrf_1'],.45,0]],
  mwrcs0:[[['r_lnc0t_1'],.6,0]],mwrcs1:[[['r_lnc1s_1'],.6,0]],mwrcs2:[[['r_lnc2t_1'],.55,0]],mwrcs3:[[['r_lnc5t_1'],.7,0]],mwrcs4:[[['r_lnc3t_1'],.55,0]],mwrcs5:[[['r_lnc4t_1'],.75,0]],
  mwrcp0:[[['r_lnc0p_1'],.45,0]],mwrcp1:[[['r_lnc1p_1'],.45,0]],mwrcp2:[[['r_lnc2o_1'],.5,0]],mwrcp3:[[['r_lnc5o_1'],.5,0]],mwrcp4:[[['r_lnc3p_1'],.45,0]],mwrcp5:[[['r_lnc4p_1'],.6,0]]};
 const crF9=x=>{try{const C9=MW.sys.car;return !!C9&&typeof C9.fileList==='function'&&C9.fileList().includes(x)}catch(e){return false}};/* รอบ 223: ไฟล์เสียงของรถยนต์เช่า */
 const PLR9={mwsdoor:35,mwknock:40,mwphone:8,mwphnote:12,mwphring:20,mwrdon:15,mwrdpay:15,mwphvib:5,mwcfbe:35,mwrcdo:30,mwrcdc:35,mwrchb:120,mwrcwd:12,mwrcwu:12,mwrcfu:20,mwrcs0:50,mwrcs1:50,mwrcs2:60,mwrcs3:70,mwrcs4:50,mwrcs5:70,mwrcp0:40,mwrcp1:40,mwrcp2:45,mwrcp3:50,mwrcp4:40,mwrcp5:50},PLRD=25;/* รอบ 223: รถยนต์เช่า แตรรถใหญ่ดังไกล 120 ก้าว รถใหญ่และรถสปอร์ตสตาร์ทได้ยินไกลกว่า *//* ระยะที่คนรอบตัวได้ยิน (ก้าว) ประตูร้านและเสียงเคาะประตูดังไกลกว่าเสียงหยิบของ */
 const F9={n:0,at:0,err:0,amb:0,ambN:0,last:'',want:0,keep:0,ctx:''};
 const AS={xing:0,beacon:0,miss:0,late:0,reg:0,want:0,scn:'',scnN:0,lab:0,fsg:null,ft:null,inT:0};
 const near=()=>{try{const z=zoneAt(S.x,S.y);if(z&&z.mw)return true;const V=MW.sys.act&&MW.sys.act.VP;return !!(z&&z.id==='v'&&V&&Math.hypot(S.x-V[0],S.y-V[1])<=25)}catch(e){return false}};
 /* ลำดับเตรียมเสียง (รอบ 207 แก้บั๊ก: ก้าวแรกหลังข้ามประตูมิติเงียบ เพราะไฟล์รถและลูปจราจรที่ยาวถูกถอดรหัสก่อนเสียงเท้า)
    ชุดที่ 1 ของจำเป็นทันที เรียงตามความจำเป็น: เสียงประตูมิติ ชุดเสียงเท้าของพื้นที่ยืนอยู่ แล้วชุดเสียงเท้าที่เหลือ (ลานประตูมิติปูกระเบื้อง ทางเท้า ถนน หญ้า กรวด) เสียงชน
    ชุดที่ 2 ไฟล์ยาว (บรรยากาศ ลูปจราจร รถ) ต่อท้ายคิวเสมอ ไม่แซงเสียงเท้า */
 const FORD=['mwtile','mwstone','mwconc','mwgrass','mwgravel'];
 const setOf=n=>{const m=/^r_(mw[a-z]+)_/.exec(n);return m?m[1]:''};
 const curSet=()=>{try{const z=zoneAt(S.x,S.y);if(!z||!z.mw)return '';return FS[MW.surf(S.x,S.y)]||''}catch(e){return ''}};
 const wantL=()=>{const c=curSet(),ord=(c?[c]:[]).concat(FORD.filter(x=>x!==c)),P1=['r_mwgate_1','r_mwgate_2'];ord.forEach(st=>FOOT.forEach(n=>{if(setOf(n)===st)P1.push(n)}));P1.push('r_mwwall_1','r_mwfence_1');
  return [P1,['r_mwamb_1','r_mwroad_1','r_mwmoto_1'].concat(FILES.filter(n=>/^r_mwcar_/.test(n)),FILES10.filter(fileOk))]};/* รอบ 210: เสียงรถชุดใหม่ต่อท้ายคิว *//* รอบ 209: เสียงชีวิตในเมือง 40 ไฟล์ไม่อยู่ในรายการนี้ ถอดรหัสตามที่อยู่และสิ่งที่ทำ (want9 ด้านล่าง บั๊ก B209-07) */
 const want=urg=>{try{const U=AU();if(!U||!U.knWant||!U.KN)return 0;const nd=n=>U.KN.url[n]&&!U.KN.buf[n],W2=wantL(),P1=W2[0].filter(nd),P2=W2[1].filter(nd);
   /* ตัวคิวของเกมแทรกเสียงด่วนทีละไฟล์ที่หน้าคิว (ไฟล์ท้ายรายการไปอยู่หน้าสุด) จึงส่งแบบกลับลำดับ ไฟล์ที่จำเป็นที่สุดถูกถอดรหัสก่อน */
   if(P1.length)U.knWant(urg?P1.slice().reverse():P1,urg?1:0);if(P2.length)U.knWant(P2,0);if(P1.length||P2.length)AS.want++;return P1.length+P2.length}catch(e){MW.er('audio','เตรียมเสียง',e);return 0}};
 const ftRdy=()=>{try{const U=AU(),c=curSet();if(!U||!U.KN||!c)return true;return FOOT.some(n=>setOf(n)===c&&!!U.KN.buf[n])}catch(e){return false}};
 /* เล่นเสียงของเจ้าเอง ยังถอดรหัสไม่เสร็จลองใหม่ทุก 0.25 วินาที ไม่เกิน 3 ครั้ง */
 const play=(n,o,tr)=>{try{const r=HOOK.envK(n,o);if(r){AS.xing++;return true}if((tr|0)<3){AS.late++;setTimeout(()=>play(n,o,(tr|0)+1),250)}else AS.miss++;return false}catch(e){MW.er('audio','เล่นเสียง '+n,e);return false}};
 /* รอบ 209: เล่นเสียงชีวิตในเมืองของเจ้าเอง (สุ่มหนึ่งไฟล์ในชุด) dl = หน่วงกี่วินาที gain = ความดัง (ไม่ใส่ใช้ค่าของชุด) */
 const pick9=g=>{const q=GRP9[g];return q?'r_'+g+'_'+(1+Math.floor(Math.random()*q[0])):''};
 const fx=(g,dl,gain)=>{try{const n=pick9(g);if(!n)return false;F9.n++;F9.last=n;const o={g:Math.min(1,gain>0?gain:GRP9[g][2]),bus:'sfx',att:.005,rel:.08};if(dl>0)o.at=dl;return !!play(n,o)}catch(e){F9.err++;MW.er('audio','เสียงชีวิตในเมือง '+g,e);return false}};
 /* รอบ 218: เล่นไฟล์ลำดับที่ i ของชุด (ชุดที่ไฟล์มีหน้าที่ต่างกัน เช่น เปิดถาดกับปิดถาด ยกถังกับวางถัง) */
 const fxi=(g,i,dl,gain)=>{try{const q=GRP9[g];if(!q)return false;const n='r_'+g+'_'+Math.max(1,Math.min(q[0],i|0));F9.n++;F9.last=n;const o={g:Math.min(1,gain>0?gain:q[2]),bus:'sfx',att:.005,rel:.08};if(dl>0)o.at=dl;return !!play(n,o)}catch(e){F9.err++;MW.er('audio','เสียงชีวิตในเมือง '+g,e);return false}};
 const fxAt=(g,x,y,R,gain)=>{try{const n=pick9(g);if(!n)return false;F9.at++;F9.last=n;return !!HOOK.sndAt(n,x,y,R||30,gain==null?.5:gain)}catch(e){F9.err++;MW.er('audio','เสียงที่ตำแหน่ง '+g,e);return false}};
 /* รอบ 209 (บั๊ก B209-07): ตัวคิวเสียงของเกมเก็บเสียงที่ถอดรหัสแล้วนอกชุดหลักได้รวม 240 วินาที เกินแล้วทิ้งไฟล์ที่ไม่ได้ใช้นานที่สุดก่อน และทิ้งทุกไฟล์ที่ไม่ได้ใช้เกิน 6 นาที
    ไฟล์ที่ถูกขอไว้ตอนเข้าโลกแต่ยังไม่เคยเล่น (ชุดเสียงเท้าของพื้นที่ยังไม่ได้เหยียบ) จึงถูกทิ้งก่อน ก้าวแรกบนพื้นนั้นเงียบ รุ่นแรกของรอบนี้ขอถอดรหัสเสียงชีวิตในเมืองทั้ง 40 ไฟล์ (60 วินาที) ตอนเข้าโลก ทำให้ชนเพดานทันที
    แก้สองทาง: 1) เสียงชีวิตในเมืองถอดรหัสเป็นกลุ่มตามที่อยู่และสิ่งที่ทำ (CTX9) ไม่ถอดทั้งหมดตอนเข้าโลก 2) ระหว่างอยู่ในโลกปัจจุบัน แตะเวลาใช้ล่าสุดของชุดเสียงเท้า เสียงประตูมิติ และกลุ่มที่กำลังใช้ ทุก 2 วินาที ตัวทิ้งเสียงจึงไม่เลือกไฟล์พวกนี้ (ยืนนิ่งทำงานแคชเชียร์หรืองีบบนม้านั่งนานเกิน 6 นาทีแล้วก้าวแรกยังมีเสียง) */
 const CTX9={store:['mwsdoor','mwchime','mwpickp','mwpickb','mwput','mwbeep','mwrcpt','mwbag','mwmicro','mwpour','mwbill','mwcoin'],instore:['mwac'],eat:['mwdrink','mwgulp','mwsip','mwwrap','mwchips','mwbox','mwspoon','mwcan','mwfizz'],del:['mwknock','mwbag'],park:['mwrustle','mwlitter'],fit:['mwcloth','mwgetup'],condo:['mwfscan','mwlatch','mwkey','mwdopn','mwdcls','mwlfto','mwlftc','mwding','mwvent','mwmbox','mwshwr','mwtap','mwflush','mwfill','mwclick','mwlton','mwltof','mwbed','mwrise','mwsofa','mwtvon','mwtvof','mwbalo','mwbalc','mwpool','mwswim','mwfrdg','mwmwo','mwmwc','mwmwh','mwac','mwmicro','mwpour','mwbox','mwput','mwpickb','mwrcpt','mwbill','mwcoin'],
  /* รอบ 218: กลุ่มของสินค้าใหม่ (gd) และอาชีพใหม่ (cr) ไม่ถอดรหัสทั้งกลุ่ม ระบบสินค้าและระบบอาชีพบอกชุดที่ต้องใช้จริงตอนนั้น (sndNeed) ดู ctxFiles */
  gd:['mwice','mwstraw','mwslurp','mwpop','mwbar','mwshake','mwsauce','mwtray','mwtong','mwtoast','mwspray','mwpage','mwmeow','mwcate','mwpurr','mwpot','mwcupf'],
  cr:['mwpaper','mwparcel','mwpen','mwflash','mwmeter','mwlever','mwleaf','mwsack','mwtapf','mwwater','mwbinl','mwbinr','mwgarb','mwcrate','mwstock','mwwipe','mwjug','mwplast','mwbotl','mwcans'],
  ph:['mwphun','mwphlk','mwphtap','mwphnote','mwphring','mwstrap','mwwallet','mwcoin','mwphvib','mwbill'],
  /* รอบ 221: ใกล้หรืออยู่ในร้านกาแฟรื่นรมย์ ถอดรหัสเสียงของร้านกาแฟไว้ก่อน (ก้าวแรกในร้านไม่เงียบ) */
  cf:['mwcfbell','mwgrind','mwshot','mwsteam','mwblend','mwstir','mwpump','mwmilk','mwhotw','mwlid','mwsink','mwcfamb','mwice','mwstraw','mwput','mwpen','mwbill','mwcoin']};/* รอบ 219: ระบบโทรศัพท์บอกชุดที่ต้องใช้ตอนนั้น (sndNeed) เหมือนกลุ่ม gd และ cr */
 const ctx9=()=>{const out=[];try{if(!MW.inMw)return out;const W0=MW.sys.world,JB=MW.sys.job,LF=MW.sys.life;if(!W0||!W0.STO)return out;const lx=S.x-W0.X0,ly=S.y-W0.Y0,nr=(r,m)=>lx>=r[0]-m&&lx<=r[2]+m&&ly>=r[1]-m&&ly<=r[3]+m,np=(t,m)=>W0.PT.some(p=>p.npc===t&&Math.abs(p.x-S.x)<=m&&Math.abs(p.y-S.y)<=m);
   if(nr(W0.STO.plot,30))out.push('store');if(nr(W0.STO.b,8))out.push('instore');if(W0.CAF&&nr(W0.CAF.plot,15))out.push('cf');/* รอบ 221 */
   if(LF&&LF.edible&&LF.edible().length)out.push('eat');
   if(JB&&JB.J&&JB.J.k==='del')out.push('del');
   if((JB&&JB.J&&(JB.J.k==='park'||JB.J.lit.length>0))||np('mwpark',12))out.push('park');
   if((LF&&LF.L&&(LF.L.ex||LF.L.sit))||np('mwfit',30)||np('mwbench',30))out.push('fit');
   {const HM=MW.sys.home;if(np('mwcondo',40)||(HM&&HM.inB&&HM.inB()))out.push('condo')}/* รอบ 211 */}catch(e){F9.err++;MW.er('audio','กลุ่มเสียงตามที่อยู่',e)}return out};
 /* รอบ 212: ไฟล์ที่มีในเกมอยู่แล้ว (ไม่ใช่ชุดของโลกปัจจุบัน) ที่ใช้ตามที่อยู่ เสียงเคี้ยว (ชุด eat ของเกม) และเสียงประตูเลื่อนปิด */
 const CTXR={eat:['r_eat_1','r_eat_2','r_eat_3','r_eat_4','r_eat_5','r_eat_6'],store:['r_s5close_1','r_s5close_2']};
 const ctxFiles=()=>{const o=[];ctx9().forEach(c=>{(CTX9[c]||[]).forEach(g=>g9(g).forEach(n=>{if(!o.includes(n))o.push(n)}));(CTXR[c]||[]).forEach(n=>{if(!o.includes(n))o.push(n)})});
  try{const GD=MW.sys.goods,CR=MW.sys.career,PH=MW.sys.phone;[GD&&GD.sndNeed?GD.sndNeed():[],CR&&CR.sndNeed?CR.sndNeed():[],PH&&PH.sndNeed?PH.sndNeed():[]/* รอบ 219 */].forEach(L=>(L||[]).forEach(g=>{if(GRP9[g])g9(g).forEach(n=>{if(!o.includes(n))o.push(n)})}))}catch(e){F9.err++}/* รอบ 218 */return o};
 const want9=()=>{try{const U=AU();if(!U||!U.knWant||!U.KN||!MW.inMw)return 0;const now=Date.now(),C=ctx9(),L=ctxFiles(),nd=L.filter(n=>U.KN.url[n]&&!U.KN.buf[n]);F9.ctx=C.join(' ');if(nd.length){U.knWant(nd,0);F9.want++}
   const vk=vNeed();VV.pin=vk.length;const v20=vk.filter(n=>FILES20.includes(n)&&U.KN.url[n]&&!U.KN.buf[n]);if(v20.length)U.knWant(v20,0);/* รอบ 220: ไฟล์ของรถใหญ่ แผ่นเหล็ก และตุ๊กแก ถอดรหัสล่วงหน้าเมื่อใกล้จะได้ใช้ *//* ไฟล์รถแตะเวลาใช้เฉพาะชนิดเสียงที่ใช้ได้จริงตรงนั้น (ข้อตรวจ V210-1 ข้อ 15 และ V210-2 ข้อ 22) */
   if(U.KN.use){wantL()[0].concat(L,vk).forEach(n=>{if(U.KN.buf[n])U.KN.use[n]=now});F9.keep++}return nd.length}catch(e){F9.err++;MW.er('audio','เตรียมเสียงชีวิตในเมือง',e);return 0}};
 const vNeed=()=>{const o=[];try{VO.forEach(vo=>o.push(vo.name));if(HUM.on)o.push('r_mwroad_1');if(plNear())o.push('r_mwplate_1');if(ntOn())o.push('r_mwtokay_1');/* รอบ 220 */const T=MW.sys.traffic;if(!T||typeof T.near!=='function')return o;const L=T.near(S.x,S.y,ROFF+10);if(!L.length)return o;
   let mc=0,mm=0,sc=0,sm=0;L.forEach(q=>{const b=q.big&&BIG[q.big];if(b)b.pass.concat([b.idle,b.run],b.air?['r_mwair_1']:[],b.stop?['r_mwbdo_1','r_mwbdo_2','r_mwbgo_1']:[]).forEach(n=>{if(n&&!o.includes(n))o.push(n)})});/* รอบ 220: ไฟล์ของรถใหญ่ที่อยู่ใกล้ */L.forEach(q=>{const mv=q.v>=2.5;if(q.snd==='car'){if(mv)mc=1;else if(q.d<=RIDLE+10)sc=1}else{if(mv)mm=1;else if(q.d<=RMID+10)sm=1}});
   if(mc)for(let i=1;i<=NCAR;i++)o.push('r_mwcar_'+i);if(mm)o.push('r_mwmoto_1',VF.mop);if(sc)o.push(VF.idle);if(sm)o.push(VF.mid,'r_mwmoto_1');
   Object.keys(EVF).forEach(k=>{const g=EVF[k][0];if(G10[g])for(let i=1;i<=G10[g][0];i++)o.push('r_'+g+'_'+i)})}catch(e){}if(COOL.on)o.push(COOL.F);if(PKB.on)o.push(PKB.on);return o};
 const setsRdy=()=>{try{const U=AU();if(!U||!U.KN)return true;return FORD.every(st=>FOOT.some(n=>setOf(n)===st&&!!U.KN.buf[n]))}catch(e){return false}};
 /* ลูปเสียงเครื่องปรับอากาศ ดังเฉพาะตอนอยู่ในร้านสะดวกซื้อ (ชั้นเสียง mwst) เริ่มเมื่อไฟล์ถอดรหัสเสร็จแล้วเท่านั้น (ยังไม่เสร็จขอถอดด่วนแล้วลองใหม่รอบถัดไป 0.3 วินาที) */
 const stAmb=now=>{try{if(now-(F9.T||0)<300)return;F9.T=now;if(typeof HOOK.bedSet!=='function')return;const SH=MW.sys.shop,inS=!!(MW.inMw&&SH&&SH.inStore&&SH.inStore()&&ambOn&&!document.hidden);
   const HM=MW.sys.home,hk=!inS&&MW.inMw&&ambOn&&!document.hidden&&HM&&HM.amb?HM.amb():null,wk=inS?['r_mwac_1',GRP9.mwac[2]]:hk;/* รอบ 211: ลูปบรรยากาศในคอนโด (แอร์ในห้อง พัดลมระบายอากาศ สระ) ใช้ชั้นเสียงเดียวกับร้าน */
   if(wk){const U=AU();if(!U||!U.KN||!U.KN.buf[wk[0]]){if(U&&U.knWant&&F9.ambK!==wk[0])U.knWant(wk[0],1);if(F9.ambK!==wk[0])return}HOOK.bedSet('mwst',wk[0],wk[1]*(U&&U.med?U.med():1),0,20000,1,.5);if(F9.ambK!==wk[0]){F9.ambK=wk[0];F9.amb=1;F9.ambN++}}else if(F9.amb){HOOK.bedSet('mwst',null,0);F9.amb=0;F9.ambK=''}}catch(e){F9.err++;MW.er('audio','ลูปเสียงในร้าน',e)}};
 /* ---------- รอบ 210: เสียงชีวิตในร้านสะดวกซื้อ (ผู้บงการสั่ง 7 ธ.ค. 2569 08:48 เข้าร้านแล้วต้องเหมือนร้านจริง) ลูกค้าคนอื่นจ่ายเงินที่เคาน์เตอร์ เดินเข้าออกร้าน หยิบของจากชั้นและตู้แช่ ใช้เตาอุ่น
    ใช้เฉพาะเสียงบันทึกจริงชุดร้านของรอบ 209 ไม่สังเคราะห์ ดังตามตำแหน่งจริงในร้าน เบากว่าเสียงที่ผู้เล่นทำเอง (คูณ 0.6) ผู้เล่นยืนใกล้เคาน์เตอร์ (กำลังซื้อหรือทำงานแคชเชียร์) ไม่มีลูกค้าคนอื่นจ่ายเงินแทรก ---------- */
 const SL={n:0,ev:0,miss:0,skip:0,next:0,q:[],last:'',err:0};
 const SLG=['mwput','mwbeep','mwrcpt','mwbag','mwsdoor','mwchime','mwpickp','mwpickb','mwmicro'];
 const SLW=[['pay',4],['door',2],['pick',3],['micro',1]];
 const slRnd=(a,b)=>a+Math.random()*(b-a);
 const slPlay=e=>{try{const W0=MW.sys.world;const ok=!!HOOK.sndAt(e.k,W0.X0+e.x,W0.Y0+e.y,60,(GRP9[e.k]?GRP9[e.k][2]:.7)*.6);if(ok)SL.ev++;else SL.miss++;SL.last=e.k}catch(err){SL.err++;MW.er('audio','เสียงชีวิตในร้าน',err)}};
 const slIn=()=>{try{const SH=MW.sys.shop,W0=MW.sys.world;return !!(MW.inMw&&ambOn&&!document.hidden&&SH&&SH.inStore&&SH.inStore()&&W0&&W0.STO)}catch(e){return false}};
 const stLife=now=>{try{if(!slIn()){SL.q.length=0;SL.next=0;return}
   while(SL.q.length&&SL.q[0].t<=now)slPlay(SL.q.shift());
   if(!SL.next){SL.next=now+slRnd(3000,7000);return}
   if(now<SL.next||SL.q.length)return;SL.next=now+slRnd(6000,15000);
   const W0=MW.sys.world,O=W0.STO,C=O.cnt,lx=S.x-W0.X0,ly=S.y-W0.Y0;let r=Math.random()*SLW.reduce((a,w)=>a+w[1],0),kind='pay';for(const w of SLW){if((r-=w[1])<0){kind=w[0];break}}
   if(kind==='pay'&&lx>=C[0]-4&&lx<=C[2]+4&&ly>=C[1]-4&&ly<=C[3]+4){SL.skip++;return}
   const Q=[],at=(dt,k,x,y)=>Q.push({t:now+dt,k,x,y});SL.n++;
   if(kind==='pay'){const x=slRnd(C[0]+1,C[2]-1),y=C[1];let t=0;at(t,'mwput',x,y);const nb=2+Math.floor(Math.random()*3);for(let i=0;i<nb;i++){t+=slRnd(700,1200);at(t,'mwbeep',x,y)}t+=slRnd(1500,2500);at(t,'mwrcpt',x,y);t+=slRnd(800,1400);at(t,'mwbag',x,y)}
   else if(kind==='door'){const x=slRnd(O.door[0],O.door[2]),y=O.door[1];at(0,'mwsdoor',x,y);at(250,'mwchime',x,y+1);at(2600,'r_s5close_'+(1+Math.floor(Math.random()*2)),x,y)}/* รอบ 212: ประตูเลื่อนปิดเอง */
   else if(kind==='pick'){if(Math.random()<.4){at(0,'mwpickb',O.cool[0],slRnd(O.cool[1],O.cool[3]))}else{const h=O.sh[Math.floor(Math.random()*O.sh.length)];at(0,'mwpickp',slRnd(h[0],h[2]),h[1])}}
   else{at(0,'mwmicro',O.hot[0],slRnd(O.hot[1],O.hot[3]))}
   Q.sort((a,b)=>a.t-b.t);SL.q.push(...Q)}catch(e){SL.err++;SL.q.length=0;MW.er('audio','เสียงชีวิตในร้าน',e)}};
 /* รอบ 218 (B218-06 เป็นมาก่อนรอบ 218): ตอนข้ามโลก เกมถือเสียงของสองโลกค้างไว้พร้อมกัน (วัดได้ 564 ถึง 671 วินาทีของเสียง เพดานเตือนของเกม 720) โทรศัพท์หน่วยความจำน้อยเสี่ยงเต็ม
    มาถึงโลกปัจจุบัน: คืนเสียงการกระทำของโลกผู้ฝึกตนที่เกมถอดเตรียมไว้ตอนมีคนอยู่ใกล้ (ราว 330 วินาที ในโลกมนุษย์ไม่มีใครใช้วิชา ตัวเตรียมเสียงของเกมจึงไม่ถอดชุดนี้ในโลกมนุษย์แล้ว แก้ที่ฟังก์ชันต้นฉบับใน build218.py)
    ออกจากโลกปัจจุบัน: คืนเสียงของโลกปัจจุบันทั้งหมด ใช้ตัวคืนหน่วยความจำของเกมเอง (knEvict) เสียงที่กำลังดังอยู่ดังต่อจนจบ เสียงที่ต้องใช้อีกเกมถอดใหม่ตอนใช้ */
 const SW={n:0,c:0,err:0};
 const swap=toMw=>{try{const U=AU();if(!U||!U.KN||!U.KN.buf||!U.KN.use||!U.KQ||!U.KQ.eagerSet||typeof U.knEvict!=='function')return 0;const KN=U.KN,E=U.KQ.eagerSet;let c=0;
   if(toMw){const keep=new Set(wantL()[0].concat(ctxFiles(),vNeed()));Object.keys(U.PLA||{}).forEach(k=>{if(/^mw|^bk/.test(k))return;(U.PLA[k]||[]).forEach(a=>{let L=[];try{L=typeof a[0]==='string'&&U.rs?U.rs(a[0])||[]:[]}catch(e){}L.forEach(n=>{if(KN.buf[n]&&KN.use[n]!==0&&!E.has(n)&&!keep.has(n)){KN.use[n]=0;c++}})})})}
   else Object.keys(KN.buf).forEach(n=>{if(/^r_mw/.test(n)&&!E.has(n)){KN.use[n]=0;c++}});
   if(c)U.knEvict();SW.n++;SW.c+=c;return c}catch(e){SW.err++;MW.er('audio','คืนหน่วยความจำเสียงตอนข้ามโลก',e);return 0}};
 const xing=ph=>{if(ph===0){want(1);play('r_mwgate_1',{g:.8,bus:'sfx',att:.005,rel:.08})}else play('r_mwgate_2',{g:.75,bus:'sfx',att:.005,rel:.06,at:.9})};
 /* เสียงประตูมิติกลับหมู่บ้านดังเป็นระยะ จากตำแหน่งของประตู ได้ยินในระยะ 45 ก้าว */
 let bT=0;
 const beacon=now=>{try{if(!MW.inMw||!ambOn||document.hidden||now<bT)return;const W0=MW.sys.world;if(!W0)return;const px=W0.X0+W0.PORTAL[0],py=W0.Y0+W0.PORTAL[1],d=Math.hypot(S.x-px,S.y-py);
   if(d>45){bT=now+3000;return}bT=now+7000+Math.random()*4000;const p=HOOK.spAt(px,py,45);if(!p||!(p.g>0))return;if(HOOK.envK('r_mwgate_2',{g:Math.min(1,.45*p.g),pan:p.pan,bus:'amb',att:.01,rel:.08}))AS.beacon++;else want(0)}catch(e){MW.er('audio','เสียงประตูมิติเป็นระยะ',e)}};
 /* น้ำหนักเสียงชีวิตในย่าน ตามเวลาและตำแหน่ง */
 const scnW=()=>{const T0=MW.sys.time,W0=MW.sys.world;if(!T0||!W0)return null;const p=T0.parts(),h=p.h,night=h>=22||h<5,morn=h>=6&&h<9,eve=h>=17&&h<20;
  const lt=S.y-W0.Y0,south=lt>W0.RD.ss1;
  const w={};Object.keys(SCB).forEach(k=>{let v=SCB[k];if(south)v*=.15;if(night)v*=.25;if(morn&&(k==='mwcdoor'||k==='mwlock'))v*=1.5;if(eve)v*=1.4;w[k]=Math.max(.01,Math.round(v*1000)/1000)});return w};/* รอบ 207: เหลือเสียงบ้าน 4 แบบ เสียงรถไปอยู่ตัวจัดตารางรถ */
 const scnSet=()=>{try{const U=AU();if(!U||!U.SCN)return 0;const w=scnW();if(!w)return 0;const L=Object.keys(SCB).map(k=>[k,w[k]]),key=JSON.stringify(L);if(key===AS.scn&&Array.isArray(U.SCN[ZID])&&JSON.stringify(U.SCN[ZID])===key)return 0;U.SCN[ZID]=L;AS.scn=key;AS.scnN++;return 1}catch(e){MW.er('audio','น้ำหนักเสียงชีวิต',e);return 0}};
 /* รหัสเสียงให้คนรอบตัว */
 const reg=()=>{let f=0;try{const U=AU();if(!U||!Array.isArray(U.ACTREG)||!U.PLA)return 0;if(!U.ACTREG.includes('mwtp')){U.ACTREG.push('mwtp');f++}
   Object.keys(PLAX).forEach(c=>{const s=JSON.stringify(PLAX[c]);if(JSON.stringify(U.PLA[c])!==s){U.PLA[c]=JSON.parse(s);f++}if(U.PLR&&U.PLR[c]!==40){U.PLR[c]=40;f++}if(U.PLW&&U.PLW[c]!==.6){U.PLW[c]=.6;f++}});
   Object.keys(PLA9).forEach(c=>{if(!U.ACTREG.includes(c)){U.ACTREG.push(c);f++}const s=JSON.stringify(PLA9[c]);if(JSON.stringify(U.PLA[c])!==s){U.PLA[c]=JSON.parse(s);f++}const r=PLR9[c]||PLRD;if(U.PLR&&U.PLR[c]!==r){U.PLR[c]=r;f++}if(U.PLW&&U.PLW[c]!==.6){U.PLW[c]=.6;f++}})}catch(e){MW.er('audio','ลงทะเบียนรหัสเสียงคนรอบตัว',e)}AS.reg+=f;return f};
 /* รอบ 218: ตัวตรวจป้ายเดิมไล่รายการป้ายของทั้งเกมซ้ำทุกไฟล์ (ไฟล์เสียงเพิ่มทุกรอบ รอบนี้กินเวลา 4.7 จาก 5.8 มิลลิวินาทีของตัวตรวจโลกปัจจุบัน) ตอนนี้ทำดัชนีครั้งเดียวต่อรอบตรวจ ผลเท่าเดิม */
 const labSet=U=>{const s=new Set();for(const a of U)if(a)s.add(a[0]+'\u0001'+a[1]);return s};
 const labHas=U=>{const s=labSet(U);return Object.keys(LAB).every(n=>s.has(n+'\u0001'+LAB[n]))};
 const labels=()=>{let f=0;try{const U=window.__KNUSE=window.__KNUSE||[],s=labSet(U);Object.keys(LAB).forEach(n=>{if(!s.has(n+'\u0001'+LAB[n])){U.push([n,LAB[n]]);f++}})}catch(e){}AS.lab+=f;return f};
 const todOf=()=>{try{const T0=MW.sys.time,p=T0.parts(),h=p.h;if(T0.rushOf(p))return 'rush';if(h>=0&&h<5)return 'late';if(h>=22||h<6)return 'night';if(h>=17)return 'eve';return 'day'}catch(e){return 'day'}};
 /* ---------- เสียงของรถหนึ่งคัน: ต้นเสียง ตัวกรองความทึบ ความดัง ซ้ายขวา ต่อเข้าชั้นเสียงบรรยากาศของเกม (ปิดด้วย F3 ได้ ไม่หรี่ตอนเปิดเมนู) ---------- */
 const fileOk=n=>{try{const U=AU();return !!(U&&U.KN&&U.KN.url&&U.KN.url[n])}catch(e){return false}};
 const bufOk=n=>{try{const E=HOOK.eng2;return !!(E&&typeof E.buf==='function'&&E.buf(n))}catch(e){return false}};
 const vStart=(name,o)=>{try{const E=HOOK.eng2;if(!E||typeof E.c!=='function')return null;const c=E.c();if(!c)return null;const b=E.buf(name);if(!b){E.want(name);VV.miss++;return null}
   const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;s.buffer=b;
   if(o.loop){s.loop=true;const lr=E.lp(name);if(lr&&lr[1]>lr[0]&&lr[1]<=b.duration){s.loopStart=lr[0];s.loopEnd=lr[1]}}
   f.type='lowpass';f.frequency.value=o.lp||20000;g.gain.value=0;s.connect(f);f.connect(g);let nd=g;if(p){p.pan.value=o.pan||0;g.connect(p);nd=p}nd.connect(E.bus(c,'amb'));
   const off=o.loop?Math.random()*Math.max(0,b.duration-1):Math.max(0,Math.min(b.duration-.05,o.off||0)),T0=c.currentTime+.02;s.start(T0,off);
   const vo={name,s,f,g,p,k:o.k,id:o.id,end:o.loop?Infinity:T0+(b.duration-off),t:Date.now(),dead:0};
   s.onended=()=>{vo.dead=1;try{s.disconnect();f.disconnect();g.disconnect();if(p)p.disconnect()}catch(e){}};
   try{const U=AU();if(U&&U.KN&&U.KN.use)U.KN.use[name]=Date.now()}catch(e){}VV[o.k]=(VV[o.k]||0)+1;VV.last=name;return vo}catch(e){VV.err++;MW.er('audio','เริ่มเสียงรถ',e);return null}};
 const vSet=(vo,g,pan,lp)=>{try{const T=vo.g.context.currentTime;vo.g.gain.setTargetAtTime(Math.max(0,Math.min(1.2,g)),T,.07);if(vo.p)vo.p.pan.setTargetAtTime(Math.max(-.95,Math.min(.95,pan)),T,.07);vo.f.frequency.setTargetAtTime(lp,T,.1);vo.gv=g}catch(e){VV.err++}};
 const vStop=(vo,sec)=>{try{if(vo.dead)return;const T=vo.g.context.currentTime,q=sec||.4;vo.g.gain.cancelScheduledValues(T);vo.g.gain.setValueAtTime(vo.g.gain.value,T);vo.g.gain.linearRampToValueAtTime(0,T+q);vo.s.stop(T+q+.05);vo.dead=1;VV.stop++}catch(e){vo.dead=1}};
 const vehStopAll=sec=>{VO.forEach(vo=>vStop(vo,sec||.3));VO.clear();VV.on=0};
 /* ความดัง ซ้ายขวา ความทึบของจุด x y (สูตรเดียวกับเสียงตามตำแหน่งของเกม: ใกล้ 10 ก้าวดังเต็ม อยู่หลังเบาลงและทึบ ไกลเกิน 60 ก้าวทึบลง) */
 const posOf=(x,y,R)=>{const p=HOOK.spAt?HOOK.spAt(x,y,R):null;if(!p)return null;const dx=x-S.x,dy=y-S.y,d=Math.hypot(dx,dy),fx=DX[S.f]||0,fy=DY[S.f]||0,fl=Math.hypot(fx,fy)||1,fw=d>.5?(dx*fx+dy*fy)/(d*fl):1;
  return{g:p.g,pan:p.pan,lp:fw<-.35?5200:(d>60?Math.max(6000,12000-(d-60)*150):20000),d}};
 /* เสียงที่รถคันนี้ควรมีตอนนี้ (ชนิดรถ ความเร็ว เวลาถึงจุดใกล้ผู้ฟังที่สุด) */
 const kindOf=(q,vo)=>{const tc=((S.x-q.x)*q.hx+(S.y-q.y)*q.hy)/Math.max(.1,q.v);
  /* ไฟล์ขับผ่านคือรถวิ่งผ่านด้วยความเร็วคงที่ (ข้อตรวจ V210-1 ข้อ 5): เริ่มเฉพาะรถที่วิ่งปกติ (ไม่เบรก) เร็วอย่างน้อย 6 ม./วินาที ถ้าเบรกก่อนถึงจังหวะผ่านหน้า ตัดเสียงขับผ่านทิ้ง จอดแล้วเป็นเสียงเดินเบา */
  const brk=q.st==='brake'||q.st==='stopped';
  if(q.snd==='car'){/* เดินเบา: เปิดที่ต่ำกว่า 2.5 ม./วินาทีในระยะ 50 ก้าว ถือไว้จนรถเร็วถึง 6 ม./วินาทีหรือห่างเกิน 55 ก้าว (ยังไม่มีไฟล์รถยนต์ออกตัว แถวรถที่คืบไม่ดับๆ ติดๆ ข้อตรวจ V210-2 ข้อ 5) */
   const b=bigOn(q)?BIG[q.big]:null;/* รอบ 220: รถชนิดที่ใช้ลูปเครื่องตามตัวรถ (run) ไม่ถือเสียงเดินเบาตอนเริ่มวิ่ง รถชนิดที่ไม่มีไฟล์ของสถานะนั้น = เงียบ */
   if(vo&&vo.k==='idle')return q.v<6&&q.d<=RIDLE+5&&!(b&&b.run&&q.v>=2.5)?['idle',0]:['',0];
   if(q.v<2.5){const f=KF.idle(0,q);return q.d<=RIDLE&&!!f&&fileOk(f)?['idle',0]:['',0]}
   if(b&&b.run){if(vo&&vo.k==='run')return q.d<=ROFF?['run',0]:['',0];return q.d<=RON&&fileOk(b.run)?['run',0]:['',0]}
   if(vo&&vo.k==='pass')return brk&&tc>.5?['',0]:['pass',0];if(!brk&&q.v>=6&&tc>0&&tc<=CPK&&q.d<=RON&&!!KF.pass(0,q))return['pass',CPK-tc];return['',0]}
  if(q.snd==='moto'){if(vo&&vo.k==='mop')return brk&&tc>.5?['',0]:['mop',0];
   const go=q.a>.5&&q.v<6&&q.d<=60&&q.ls>=2000&&q.gp>10&&q.mv<2500;/* ออกตัวจริง: จอดมาแล้วอย่างน้อย 2 วินาที ข้างหน้าว่างเกิน 10 เมตร เพิ่งออกตัวไม่เกิน 2.5 วินาที (ไม่ใช่คืบในแถวรถติด ข้อตรวจ V210-2 ข้อ 4) */
   if(vo&&vo.k==='moto')return q.v<1&&brk?(q.d<=RMID&&fileOk(VF.mid)?['mid',0]:['',0]):['moto',0];/* เบรกจนเกือบจอด = หยุดเสียงเร่งออกตัว เป็นเดินเบา */
   if(vo&&vo.k==='mid'&&!go)return q.v<3&&q.d<=RMID+5?['mid',0]:['',0];
   if(go)return['moto',0];
   if(q.v<1)return q.d<=RMID&&fileOk(VF.mid)?['mid',0]:['',0];
   if(!brk&&q.v>=5&&tc>0&&tc<=CPK&&q.d<=RON)return fileOk(VF.mop)?['mop',CPK-tc]:(tc<=MPK?['moto',MPK-tc]:['',0]);return['',0]}return['',0]};
 const KF={pass:(n,q)=>bigOn(q)?bigF(q,'pass',n):'r_mwcar_'+(1+(n||0)%NCAR),moto:()=>'r_mwmoto_1',mop:()=>VF.mop,idle:(n,q)=>bigOn(q)?bigF(q,'idle'):VF.idle,mid:()=>VF.mid,run:(n,q)=>bigF(q,'run')};/* รอบ 220 ส่วนที่ 3: รถชนิดที่มีตาราง BIG ใช้ไฟล์ของตัวเองเท่านั้น ไม่มี = เงียบ *//* รอบ 220: รถใหญ่ (q.big) ใช้ไฟล์ของตัวเอง */
 /* เหตุการณ์ของรถ → ชุดเสียง ชื่อความดังใน VG ระยะได้ยิน (ตารางเดียวที่ตัวเล่นใช้ และตัวตรวจ au_used10 อ่าน ข้อตรวจ V210-2 ข้อ 12) pull (รถออกจากหมู่บ้านเข้าถนนใหญ่) ไม่มีเสียงของตัวเอง เสียงเครื่องยนต์มาจากเสียงรถตามสถานะ */
 const EVF={horn:['mwthorn','horn',120],skid:['mwtbrk','brk',90],door:['mwcdoor','door',35],start:['mwcdoor','door',35],bdo:['mwbdo','bdoor',50],bgo:['mwbgo','bgo',90]};/* รอบ 220: ประตูรถเมล์เปิดที่ป้าย และรถเมล์ออกตัวจากป้าย */
 const bigOf=t=>{try{const T=MW.sys.traffic;return !!(T&&T.VT&&T.VT[t]&&T.VT[t].big)}catch(e){return false}};
 const evPlay=e=>{try{const f=EVF[e.kind];if(!f||(f[0]!=='mwcdoor'&&!G10[f[0]]&&!G20[f[0]])){if(e.kind!=='pull')VV.evMiss++;return false}
   if(e.kind==='horn'&&bigOf(e.type)){VV.evBig++;return false}/* รอบ 220: ยังไม่มีเสียงแตรจริงของรถเมล์และรถบรรทุก รถใหญ่จึงไม่บีบแตรด้วยไฟล์แตรรถยนต์ (กฎไม่ใช้เสียงอื่นแทน) คำเตือนด้วยเสียงพูดของตัวจำลองจราจรยังอยู่ครบ */
   if(!Number.isFinite(e.x)||!Number.isFinite(e.y)){VV.evMiss++;return false}const ok=!!HOOK.sndAt(f[0],e.x,e.y,f[2],VG[f[1]]);if(ok){VV.ev++;VV.evK[e.kind]=(VV.evK[e.kind]|0)+1}else VV.evFar++;return ok}/* รอบ 220: นับแยกชนิดเหตุการณ์ (ประตูรถเมล์ ออกตัวจากป้าย) */catch(err){VV.err++;MW.er('audio','เหตุการณ์ของรถ',err);return false}};
 const inSto=()=>{try{const P=MW.sys.shop,HM=MW.sys.home,CF=MW.sys.cafe;return !!(P&&P.inStore&&P.inStore())||!!(HM&&HM.indoor&&HM.indoor())||!!(CF&&CF.inCafe&&CF.inCafe())}catch(e){return false}};/* รอบ 221: ในร้านกาแฟเป็นในอาคารด้วย (ไม่ได้ยินรถทีละคัน นก จิ้งหรีด ตุ๊กแก ลูปจราจรเบาลง) *//* รอบ 211: ในอาคารคอนโด (ยกเว้นระเบียงและสระกลางแจ้ง) เสียงรถข้างนอกเบาเหมือนในร้าน *//* รอบ 210 ส่วนที่ 1 ก: ผู้บงการสั่ง เข้าร้านสะดวกซื้อแล้วเสียงรถข้างนอกต้องเงียบ เหลือลูปจราจรเบามาก */
 const vehTick=now=>{try{if(now-VV.T<240)return;VV.T=now;
   const T=MW.sys.traffic;if(!MW.inMw||!ambOn||document.hidden||inSto()||!HOOK.eng2||!T||typeof T.near!=='function'){/* ในร้านสะดวกซื้อไม่ได้ยินรถทีละคัน (ส่วนที่ 1 ก) */if(VO.size)vehStopAll(.3);if(T&&T.take)T.take();if(AIRS.pv.size)AIRS.pv.clear();if(PLT.pv.size)PLT.pv.clear();return}
   T.take().forEach(evPlay);
   const L=T.near(S.x,S.y,ROFF+5),byId=new Map();L.forEach(q=>byId.set(q.id,q));bigTick(L);/* รอบ 220 */
   VO.forEach((vo,id)=>{const q=byId.get(id);let ended=false;try{ended=vo.end!==Infinity&&vo.g.context.currentTime>vo.end+.05}catch(e){ended=true}if(vo.dead||!q||q.d>ROFF||ended){vStop(vo,.4);VO.delete(id)}});
   const C=[];
   for(const q of L){let vo=VO.get(q.id);if(!vo&&q.d>RON)continue;const w=kindOf(q,vo);
    if(vo&&vo.k!==w[0]){vStop(vo,vo.k==='idle'||vo.k==='mid'?.8:.6);VO.delete(q.id);vo=null}
    if(vo){const p=posOf(q.x,q.y,ROFF+5);if(!p){vStop(vo,.4);VO.delete(q.id);continue}vSet(vo,VG[vo.k]*p.g*bigG(q),p.pan,p.lp);continue}
    if(w[0])C.push({q,w,lp:w[0]==='idle'||w[0]==='mid'?1:0})}
   /* ช่องเสียง 6 ช่อง (ข้อตรวจ V210-2 ข้อ 1): รถที่กำลังวิ่ง (ขับผ่าน เร่งออกตัว) ได้ก่อนรถจอดเดินเบา แล้วเรียงตามระยะ ช่องเต็มแล้ว รถวิ่งแย่งช่องจากเสียงเดินเบาที่ไกลที่สุด (ถือช่องมาแล้วอย่างน้อย 1 วินาที)
      เสียงเดินเบาแย่งกันเองเมื่อคันใหม่ใกล้กว่าเกิน 10 ก้าว (ถือช่องมาแล้วอย่างน้อย 2 วินาที) เสียงของรถที่กำลังวิ่งไม่ถูกแย่ง */
   C.sort((a,b)=>a.lp-b.lp||a.q.d-b.q.d);
   for(const c of C){const q=c.q;const nm=KF[c.w[0]](Number(String(q.id).replace(/\D/g,'').slice(-6))||0,q);if(!nm||!fileOk(nm))continue;
    if(!bufOk(nm)){try{HOOK.eng2.want(nm)}catch(e){}VV.miss++;continue}/* ไฟล์ยังถอดรหัสไม่เสร็จ: ขอถอดแล้วข้าม ไม่แย่งช่องของใคร (ข้อตรวจ V210-3) */
    if(VO.size>=VMAX){let vic=null,vd=-1;VO.forEach((vo,id)=>{if(vo.k!=='idle'&&vo.k!=='mid')return;const qq=byId.get(id),d=qq?qq.d:1e9;if(d>vd){vd=d;vic=[id,vo]}});
     if(!vic||vd<=q.d)continue;/* แย่งได้เฉพาะเสียงเดินเบาของรถที่ไกลกว่าคันใหม่ รถที่จอดรอใกล้ตัวไม่ถูกแย่ง (ข้อตรวจ V210-3) */
     const age=Date.now()-vic[1].t;if(c.lp?(vd<=q.d+10||age<2000):age<1000)continue;vStop(vic[1],.3);VO.delete(vic[0]);VV.pre++}
    const vo=vStart(nm,{k:c.w[0],id:q.id,off:c.w[1],loop:c.w[0]==='idle'||c.w[0]==='mid'||c.w[0]==='run'});if(!vo)continue;VO.set(q.id,vo);
    const p=posOf(q.x,q.y,ROFF+5);if(!p){vStop(vo,.4);VO.delete(q.id);continue}vSet(vo,VG[vo.k]*p.g*bigG(q),p.pan,p.lp)}
   VV.on=VO.size}catch(e){VV.err++;MW.er('audio','เสียงรถ',e)}};
 /* ตัวตรวจลำดับช่องเสียง: ช่องเต็ม มีรถวิ่งที่ต้องการเสียงในระยะ 30 ก้าวแต่ไม่ได้ช่อง ขณะเสียงเดินเบาที่ไกลกว่าถือช่องเกิน 1.5 วินาที = ผิด */
 const vPri=()=>{try{if(!MW.inMw||!ambOn||VO.size<VMAX)return true;const T=MW.sys.traffic;if(!T||typeof T.near!=='function')return true;const L=T.near(S.x,S.y,ROFF+5),m=new Map(L.map(q=>[q.id,q]));let fi=-1;
   VO.forEach((vo,id)=>{if((vo.k==='idle'||vo.k==='mid')&&Date.now()-vo.t>1500){const q=m.get(id);fi=Math.max(fi,q?q.d:1e9)}});if(fi<0)return true;
   return !L.some(q=>{if(!(q.d<=30&&q.d<fi)||VO.has(q.id))return false;const k=kindOf(q,null)[0];if(!k||k==='idle'||k==='mid')return false;const nm=KF[k](Number(String(q.id).replace(/\D/g,'').slice(-6))||0,q);return !!nm&&fileOk(nm)&&bufOk(nm)})}catch(e){return true}};
 const vehList=()=>{const o=[];VO.forEach((vo,id)=>o.push({id,f:vo.name,k:vo.k,g:vo.gv||0}));return o};
 /* เสียงบ้าน: ประตูรถและล็อกรถที่ประตูรั้ว ประตูมุ้งลวดที่หน้าตัวบ้าน ของบ้านที่อยู่ห่าง 10 ถึง 40 ก้าว */
 const houseAt=(ev)=>{const W0=MW.sys.world;if(!W0)return null;const lx=S.x-W0.X0,ly=S.y-W0.Y0,L=[];
   W0.ROWS.forEach(r=>{if(ly<r.y0-45||ly>r.y1+45)return;for(let i=0;i<r.n;i++){const u=W0.unit(r,i),gx=u.g0,gy=u.fy,d=Math.hypot(gx-lx,gy-ly);if(d<10||d>40)continue;
     const hx=Math.floor((u.hb[0]+u.hb[2])/2),hy=r.f==='N'?u.hb[1]:u.hb[3];/* พิกัดเป็นจำนวนเต็ม (ช่องจริงในกริด) */L.push(ev==='mwscro'||ev==='mwscrc'?[hx,hy]:[gx,gy+(r.f==='N'?1:-1)])}});
   if(!L.length)return null;const p=L[Math.floor(Math.random()*L.length)];return[W0.X0+p[0],W0.Y0+p[1]]};
 const HS={n:0,none:0,err:0,last:null};
 const scnPlay=ev=>{try{if(!MW.inMw)return false;if(ev==='mwcar'||ev==='mwmoto')return false;const sc=SCX[ev];if(!sc)return false;const p=houseAt(ev);if(!p){HS.none++;return false}
   const ok=!!HOOK.sndAt(sc[0],p[0],p[1],sc[2],sc[1]);if(ok){HS.n++;HS.last=[ev,p[0],p[1]]}return ok}catch(e){HS.err++;MW.er('audio','เสียงบ้าน',e);return false}};
 /* ---------- รอบ 220: เบรกลมของรถใหญ่ ล้อรถทับแผ่นเหล็ก ตุ๊กแกกลางคืน และเสียงเงินสด ----------
    เบรกลม: รถใหญ่ที่เคยวิ่งเร็วอย่างน้อย 1.5 เมตรต่อวินาที แล้วจอดสนิท (ต่ำกว่า 0.3) ในระยะ 70 ก้าว ปล่อยลมหนึ่งครั้งที่ตำแหน่งรถ เห็นรถครั้งแรกตอนจอดอยู่แล้วไม่มีเสียง
    แผ่นเหล็ก: รถยนต์ทุกชนิด (ไม่รวมจักรยานยนต์) บนถนนเลียบเมืองที่วิ่งอย่างน้อย 2 เมตรต่อวินาที ข้ามคอลัมน์ PLT.x ระหว่างสองรอบลูป เล่นหนึ่งครั้งที่จุดที่รถข้าม อยู่ในร้านหรือในคอนโดไม่ได้ยิน (vehTick ไม่เรียก) */
 const plNear=()=>{try{const W0=MW.sys.world;if(!W0||!MW.inMw)return false;const ly=S.y-W0.Y0;return Math.abs(S.x-(W0.X0+PLT.x))<=PLT.R+20&&ly>=W0.RD.sn0-PLT.R-20&&ly<=W0.RD.ss1+PLT.R+20}catch(e){return false}};
 const bigTick=L=>{try{const W0=MW.sys.world;if(!W0||!Array.isArray(L))return;const px=W0.X0+PLT.x,ids=new Set();
   for(const q of L){ids.add(q.id);if(!Number.isFinite(q.x)||!Number.isFinite(q.y)||!Number.isFinite(q.v))continue;
    if(q.big&&BIG[q.big]&&BIG[q.big].air){const pv=AIRS.pv.get(q.id);if(pv>=1.5&&q.v<.3&&q.d<=AIRS.R&&HOOK.sndAt('r_mwair_1',q.x,q.y,AIRS.R,VG.air))AIRS.n++;AIRS.pv.set(q.id,q.v<.3?0:(q.v>=1.5?q.v:(pv||0)))}
    if(q.snd==='car'&&!(q.big&&BIG[q.big]&&BIG[q.big].bike)&&/^m[EW]/.test(String(q.ln||''))){const x0=PLT.pv.get(q.id);if(x0!==undefined&&q.v>=2&&(x0-px)*(q.x-px)<0&&Math.abs(q.x-x0)<8){if(HOOK.sndAt('r_mwplate_1',px,q.y,PLT.R,VG.plate)){PLT.n++;PLT.last=Date.now()}else PLT.miss++}PLT.pv.set(q.id,q.x)}}
   AIRS.pv.forEach((v,id)=>{if(!ids.has(id))AIRS.pv.delete(id)});PLT.pv.forEach((v,id)=>{if(!ids.has(id))PLT.pv.delete(id)})}catch(e){AIRS.err++;MW.er('audio','เสียงรถใหญ่และแผ่นเหล็ก',e)}};
 /* ตุ๊กแก: ร้องเฉพาะกลางคืน จากหน้าตัวบ้านจริงที่ห่าง 10 ถึง 40 ก้าว (ตุ๊กแกเกาะผนังบ้าน) อยู่ในร้านหรือในคอนโดไม่ได้ยิน ไม่มีบ้านในระยะ = ไม่ร้อง ไม่สุ่มลอยกลางอากาศ */
 const ntOn=()=>{try{if(!MW.inMw||!ambOn||document.hidden||inSto())return false;const T0=MW.sys.time;if(!T0)return false;const h=T0.parts().h;return h>=19||h<5}catch(e){return false}};
 const night=now=>{try{if(!ntOn()){NT.next=0;return}if(!NT.next){NT.next=now+NT.GAP[0]*(.3+Math.random()*.7);return}if(now<NT.next)return;
   const p=houseAt('mwscro');if(!p){NT.none++;NT.next=now+20000;return}NT.next=now+NT.GAP[0]+Math.random()*(NT.GAP[1]-NT.GAP[0]);
   if(HOOK.sndAt('r_mwtokay_1',p[0],p[1],NT.R,NT.G)){NT.n++;NT.last=[p[0],p[1],now]}else NT.none++}catch(e){NT.err++;MW.er('audio','ตุ๊กแกร้อง',e)}};
 /* รอบ 220 ส่วนที่ 3: ลูปตู้แช่ในร้านสะดวกซื้อ (ชั้นเสียง mwcl) ดังตามระยะจากแถวตู้แช่ ซ้ายขวาตามทิศของตู้ / ลูปเสียงในสวนสาธารณะ (ชั้นเสียง mwpk) นกร้อง 5 ถึงก่อน 19 นาฬิกา จิ้งหรีด 19 ถึงก่อนตี 5 ตามเวลาของเกม
    ทั้งสองชั้นเป็นชั้นเสียงบรรยากาศของเกม ไม่หรี่ตอนเปิดเมนู ปิดเมื่อปิดเสียงบรรยากาศ (F3) หน้าเกมถูกซ่อน หรือออกจากโลกปัจจุบัน ไฟล์ยังถอดรหัสไม่เสร็จ = ขอถอดแล้วลองใหม่รอบถัดไป (ไม่มีก้าวเงียบค้าง) */
 const coolTick=now=>{try{if(now-COOL.T<300)return;COOL.T=now;if(typeof HOOK.bedSet!=='function')return;const SH=MW.sys.shop,W0=MW.sys.world;
   const inS=!!(MW.inMw&&ambOn&&!document.hidden&&SH&&SH.inStore&&SH.inStore()&&W0&&W0.STO&&Array.isArray(W0.STO.cool));
   if(!inS){if(COOL.on){HOOK.bedSet('mwcl',null,0);COOL.on=0}COOL.g=0;return}
   const U=AU();if(!U||!U.KN||!U.KN.url[COOL.F])return;if(!U.KN.buf[COOL.F]){if(U.knWant)U.knWant(COOL.F,1);return}
   const c=W0.STO.cool,lx=S.x-W0.X0,ly=S.y-W0.Y0,cx=Math.max(c[0],Math.min(c[2],lx)),cy=Math.max(c[1],Math.min(c[3],ly)),d=Math.hypot(lx-cx,ly-cy);
   const g=d>=COOL.R?0:COOL.G*Math.pow(1-d/COOL.R,1.2)*(U.med?U.med():1),p=HOOK.spAt?HOOK.spAt(W0.X0+cx,W0.Y0+cy,COOL.R+2):null;
   if(g>.003){HOOK.bedSet('mwcl',COOL.F,g,p?p.pan:0,20000,1,.6);COOL.on=1;COOL.n++}else if(COOL.on){HOOK.bedSet('mwcl',null,0);COOL.on=0}COOL.g=g}catch(e){COOL.err++;MW.er('audio','เสียงตู้แช่',e)}};
 /* พื้นที่เปิดที่มีเสียงธรรมชาติ: สวนสาธารณะ (ดังเต็ม) และที่ดินว่างลานกรวด (0.8 ของสวน ต้นไม้น้อยกว่า) [พื้นที่ ตัวคูณ] */
 /* รอบ 221: ลูปบรรยากาศในร้านกาแฟรื่นรมย์ (ชั้นเสียง mwcf) ดังเฉพาะตอนอยู่ในตัวอาคารร้านกาแฟ เบาลงช่วงกลางดึกของเกม (22 นาฬิกาถึงก่อน 6 นาฬิกา ลูกค้าน้อย) ไม่หรี่ตอนเปิดเมนู ปิดเมื่อปิดเสียงบรรยากาศ หน้าเกมถูกซ่อน หรือออกจากร้าน */
 const CFA={on:0,g:0,n:0,err:0,T:0,G:.42,F:'r_mwcfamb_1'};
 const cfIn=()=>{try{const CF=MW.sys.cafe;return !!(MW.inMw&&CF&&CF.inCafe&&CF.inCafe())}catch(e){return false}};
 const cfTick=now=>{try{if(now-CFA.T<300)return;CFA.T=now;if(typeof HOOK.bedSet!=='function')return;const inC=!!(cfIn()&&ambOn&&!document.hidden);
   if(!inC){if(CFA.on){HOOK.bedSet('mwcf',null,0);CFA.on=0}CFA.g=0;return}
   const U=AU();if(!U||!U.KN||!U.KN.url[CFA.F])return;if(!U.KN.buf[CFA.F]){if(U.knWant)U.knWant(CFA.F,1);return}
   let h=12;try{h=MW.sys.time.parts().h}catch(e){}const g=CFA.G*(h>=22||h<6?.45:1)*(U.med?U.med():1);
   HOOK.bedSet('mwcf',CFA.F,g,0,20000,1,.6);CFA.on=1;CFA.n++;CFA.g=g}catch(e){CFA.err++;MW.er('audio','เสียงบรรยากาศร้านกาแฟ',e)}};
 const pkA=()=>{const W0=MW.sys.world,o=[];if(W0&&W0.PARK&&Array.isArray(W0.PARK.in))o.push([W0.PARK.in,1]);if(W0&&W0.LOTA&&Array.isArray(W0.LOTA.in))o.push([W0.LOTA.in,.8]);return o};
 const pkAt=()=>{try{const W0=MW.sys.world;if(!W0)return [-999,0];const lx=S.x-W0.X0,ly=S.y-W0.Y0;let b=[-999,0];for(const a of pkA()){const R=a[0],d=Math.min(lx-R[0],R[2]-lx,ly-R[1],R[3]-ly);if(d>b[0])b=[d,a[1]]}return b}catch(e){return [-999,0]}};
 const pkDep=()=>pkAt()[0];/* ระยะที่เข้าไปในสวนหรือที่ดินว่างจากขอบ (ที่ลึกที่สุด) ติดลบ = อยู่นอกพื้นที่ */
 const pkFile=()=>{try{const h=MW.sys.time.parts().h;return h>=5&&h<19?'r_mwbird_1':'r_mwcrick_1'}catch(e){return 'r_mwbird_1'}};
 const pkTick=now=>{try{if(now-PKB.T<400)return;PKB.T=now;if(typeof HOOK.bedSet!=='function')return;const U=AU();
   const at=MW.inMw&&ambOn&&!document.hidden&&!inSto()?pkAt():[-999,0],dep=at[0],f=pkFile(),g=dep>-12?PKB.G*at[1]*Math.max(0,Math.min(1,(dep+12)/(PKB.E+12)))*(U&&U.med?U.med():1):0;
   if(g>.003&&U&&U.KN&&U.KN.url[f]){if(!U.KN.buf[f]){if(U.knWant)U.knWant(f,1);return}HOOK.bedSet('mwpk',f,g,0,20000,1,.8);PKB.on=f;PKB.n++}else if(PKB.on){HOOK.bedSet('mwpk',null,0);PKB.on=''}PKB.g=g}catch(e){PKB.err++;MW.er('audio','เสียงในสวน',e)}};
 /* เสียงเงินสดตามจำนวนจริง: จ่ายใบใหญ่ก่อน (แบงก์ไทย 1000 500 100 50 20 บาท) เศษที่เหลือจ่ายเป็นเหรียญ (10 5 2 1 บาท) ไม่มีแบงก์ = เหรียญอย่างเดียว แบงก์ใบเดียว = ไฟล์ที่ 1 หลายใบ = ไฟล์ที่ 2
    dl = หน่วงกี่วินาที คืนค่าจำนวนวินาทีที่เสียงเงินใช้ (ให้เสียงถัดไปของผู้เรียกเลื่อนตาม) จำนวนเงินผิดรูป = ไม่มีเสียง คืน 0 */
 const cashParts=amt=>{amt=Math.floor(+amt||0);if(!(amt>0)||!Number.isFinite(amt))return{n:0,c:0};let r=amt,n=0;[1000,500,100,50,20].forEach(v=>{const k=Math.floor(r/v);n+=k;r-=k*v});return{n,c:r}};
 const cash=(amt,dl)=>{try{const p=cashParts(amt),AX=MW.sys.audio||{},FI=AX.fxi||fxi,FX=AX.fx||fx;/* เล่นผ่านทางเข้าเดียวกับระบบอื่น (ตัวเล่นที่ลงทะเบียนไว้) */let t=dl>0?dl:0;const t0=t;if(p.n>0){FI('mwbill',p.n>1?2:1,t);t+=p.n>1?1.5:.5}if(p.c>0){FX('mwcoin',t);t+=.4}if(p.n||p.c){CSH.n++;CSH.last=[Math.floor(+amt||0),p.n,p.c]}return Math.round((t-t0)*100)/100}catch(e){CSH.err++;MW.er('audio','เสียงเงินสด',e);return 0}};
 /* ลูปเสียงจราจรจากถนนเลียบเมือง: ระยะถึงแถบถนน ความดังลดตามระยะยกกำลัง 1.5 ทิศจากจุดบนถนนที่ใกล้ที่สุด ไกลกว่า 20 ก้าวเริ่มทึบ หลังกำแพงหมู่บ้านลดลงอีก */
 const HR=150,HG=.42;/* รอบ 210: ลูปจราจรดังขึ้น 3 เดซิเบล (เดิม 0.3) */
 /* รอบ 210: ความหนาแน่นของรถจริงใกล้ตัว (ตัวจำลองจราจร) แทนตัวคูณตามช่วงเวลา มีพื้นเสียงเมืองไกลตามเวลาเสมอ (เมืองไม่เคยเงียบสนิท) */
 const densF=()=>{try{const T=MW.sys.traffic;if(!T||typeof T.near!=='function')return 1;const n=T.near(S.x,S.y,220).filter(q=>!VO.has(q.id)).reduce((a,q)=>a+1/(1+q.d/60),0);const t=todOf(),fl=t==='late'?.25:t==='night'?.4:.55;return Math.min(1.3,fl+n*.09)}catch(e){return 1}};
 const humOf=()=>{const W0=MW.sys.world,lx=S.x-W0.X0,ly=S.y-W0.Y0,y0=W0.RD.w0,y1=W0.RD.e1,qy=Math.max(y0,Math.min(y1,ly)),qx=Math.max(2,Math.min(598,lx)),d=Math.max(0,Math.abs(ly-qy)+Math.max(0,Math.abs(lx-qx)));
   if(d>=HR)return{g:0,pan:0,lp:20000,d};const tf=densF(),wall=ly<W0.RD.sn0-1?.6:1;
   const p=HOOK.spAt?HOOK.spAt(W0.X0+qx,W0.Y0+qy,HR+5):null;const lp=d<20?20000:Math.max(1600,14000*(1-(d-20)/(HR-20))+1600)*(wall<1?.5:1);
   return{g:Math.min(HG*1.25,HG*Math.pow(1-d/HR,1.5)*tf*wall)*(inSto()?.12:1),/* เพดานตามใบออกแบบส่วนที่ 1 ก: ไม่เกิน 0.42 คูณ 1.25 */pan:d<2?0:(p?p.pan:0),lp,d}};
 const hum=now=>{try{if(now-HUM.T<250)return;HUM.T=now;if(typeof HOOK.bedSet!=='function')return;
   if(!MW.inMw||!ambOn||document.hidden){if(HUM.on){HOOK.bedSet('mwrd',null,0);HUM.on=0;HUM.g=0}return}
   const h=humOf(),U=AU();HUM.d=h.d;HUM.pan=h.pan;HUM.lp=h.lp;const g=h.g*(U&&U.med?U.med():1);HUM.g=g;
   if(g>.003){HOOK.bedSet('mwrd','r_mwroad_1',g,h.pan,h.lp,1,.6);HUM.on=1;HUM.upd++}else if(HUM.on){HOOK.bedSet('mwrd',null,0);HUM.on=0}}catch(e){HUM.err++;MW.er('audio','ลูปเสียงจราจร',e)}};
 /* สำเนาตารางพื้นตอนเริ่มเกม (ค่าที่ต้นฉบับประกาศ) ให้ตัวซ่อมคืนค่า */
 const snap=()=>{try{const U=AU();if(!U||!U.FSURF||!U.FT)return;if(!AS.fsg){const o={};Object.keys(FS).forEach(k=>{const P=U.FSURF[k];if(P)o[k]={set:P.set,r:P.r,g:P.g}});AS.fsg=o}if(!AS.ft){const o={};FSETS.forEach(k=>{if(Array.isArray(U.FT[k]))o[k]=U.FT[k].slice()});AS.ft=o}}catch(e){}};
 const ftWant=k=>{const n=GRP[k][0],L=[];for(let i=1;i<=n;i++)L.push('r_'+k+'_'+i);return L};
 const man=()=>{try{const X=window.__SFXX189;return X&&X.man?X.man:null}catch(e){return null}};
 const packI=()=>{const M=man();return M&&Array.isArray(M.packs)?M.packs.findIndex(p=>p&&p.f===PACK):-1};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 /* ไฟล์ใหม่มีเจ้าของเดียว และตารางของโลกปัจจุบันใช้แต่ไฟล์ใหม่ */
 const own=()=>{const o=[];try{const U=AU(),M=man(),mine=new Set(FILES.concat([BEDN],FILES9,FILES10,FILES20));
   Object.keys(U.KNB||{}).forEach(r=>{(U.KNB[r]||[]).forEach(x=>{if(mine.has(x)&&r!=='n_mwgv')o.push('หน้าที่เสียง '+r+' ใช้ไฟล์ '+x)})});
   Object.keys(U.FT||{}).forEach(k=>{if(/^mw/.test(k))return;(U.FT[k]||[]).forEach(x=>{if(mine.has(x))o.push('ชุดเสียงเท้า '+k+' ใช้ไฟล์ '+x)})});
   Object.keys(U.SEQ||{}).forEach(k=>(U.SEQ[k]||[]).forEach(a=>{if(a&&mine.has(a[0]))o.push('เสียงต่อกัน '+k)}));
   Object.keys(U.PLA||{}).forEach(c=>{if(PLAX[c]||PLA9[c]||/^wb/.test(c))return;(U.PLA[c]||[]).forEach(a=>{(Array.isArray(a[0])?a[0]:[a[0]]).forEach(x=>{if(mine.has(x))o.push('รหัสคนรอบตัว '+c)})})});
   if(M&&M.al)Object.keys(M.al).forEach(a=>{if(mine.has(M.al[a]))o.push('ชื่อแฝง '+a)});
   const rs=U.rs;FSETS.forEach(k=>{if(!same((U.FT[k]||[]).slice().sort(),ftWant(k).sort()))o.push('ชุดเสียงเท้า '+k+' มีไฟล์อื่นปน')});
   Object.keys(SCX).forEach(k=>{const L=rs?rs(SCX[k][0]):[];if(!L.length||L.some(x=>!mine.has(x)))o.push('เสียงชีวิต '+k+' ไม่ได้ใช้ไฟล์ใหม่')});
   if(U.ZBED&&U.ZBED[ZID]&&!mine.has(U.ZBED[ZID][0]))o.push('ลูปสำรองของเขตไม่ใช่ไฟล์ใหม่');
   if(M&&M.wb192&&M.wb192.p&&M.wb192.p[ZID]&&M.wb192.p[ZID].some(e=>!mine.has(e[0])))o.push('เสียงชนผนังของเขตไม่ใช่ไฟล์ใหม่');
   if(M&&M.beds&&M.beds[ZID]&&M.beds[ZID][0]!==BEDN)o.push('ลูปประจำเขตไม่ใช่ไฟล์ใหม่');
   if(U.KNB&&U.KNB.n_mwgv&&!same(U.KNB.n_mwgv,['r_mwgate_2']))o.push('เสียงประตูมิติในหมู่บ้านไม่ใช่ไฟล์ใหม่')}catch(e){o.push('ตัวตรวจเจ้าของไฟล์พัง '+e.message)}return o};
 /* ทุกไฟล์มีที่ใช้ในเกม (ค่ากำหนดของผู้บงการ) */
 const used=()=>{const U=AU(),M=man(),u=new Set(['r_mwroad_1']);/* r_mwroad_1 = ลูปเสียงจราจร (ชั้นเสียง mwrd) */try{FSETS.forEach(k=>{const sf=Object.keys(FS).some(q=>FS[q]===k&&U.FSURF[q]&&U.FSURF[q].set===k);if(sf)(U.FT[k]||[]).forEach(x=>u.add(x))});Object.keys(SCX).forEach(k=>(U.rs(SCX[k][0])||[]).forEach(x=>u.add(x)));
   if(U.ZBED&&U.ZBED[ZID])u.add(U.ZBED[ZID][0]);Object.keys(PLAX).forEach(c=>PLAX[c].forEach(a=>a[0].forEach(x=>u.add(x))));(U.KNB&&U.KNB.n_mwgv||[]).forEach(x=>u.add(x));
   if(M&&M.wb192&&M.wb192.p&&M.wb192.p[ZID])M.wb192.p[ZID].forEach(e=>u.add(e[0]))}catch(e){}return FILES.filter(n=>!u.has(n))};
 /* รอบ 209: ทุกไฟล์ของชีวิตในเมืองมีที่ใช้ (ทุกชุดมีผู้เล่นเสียง: ระบบร้าน งาน หรือชีวิตประจำวัน เรียก fx หรือ fxAt ด้วยชื่อชุด) */
 const FXU={mwsdoor:'shop',mwchime:'shop',mwpickp:'shop',mwpickb:'shop',mwput:'shop',mwbeep:'shop',mwrcpt:'shop',mwbag:'shop',mwmicro:'shop',mwpour:'shop',mwac:'audio',mwdrink:'life',mwgulp:'life',mwsip:'life',mwwrap:'life',mwchips:'life',mwbox:'life',mwknock:'job',mwrustle:'job',mwlitter:'job',mwcloth:'life',mwgetup:'life',mwspoon:'life',mwcan:'life',mwfizz:'life',mwfscan:'home',mwlatch:'home',mwkey:'home',mwdopn:'home',mwdcls:'home',mwlfto:'home',mwlftc:'home',mwding:'home',mwvent:'home',mwmbox:'home',mwshwr:'home',mwtap:'home',mwflush:'home',mwfill:'home',mwclick:'home',mwlton:'home',mwltof:'home',mwbed:'home',mwrise:'home',mwsofa:'home',mwtvon:'home',mwtvof:'home',mwbalo:'home',mwbalc:'home',mwpool:'home',mwswim:'home',mwfrdg:'home',mwmwo:'home',mwmwc:'home',mwmwh:'home',
  mwice:'goods',mwstraw:'goods',mwslurp:'goods',mwpop:'goods',mwbar:'goods',mwshake:'goods',mwsauce:'goods',mwtray:'goods',mwtong:'goods',mwtoast:'goods',mwspray:'goods',mwpage:'goods',mwmeow:'goods',mwcate:'goods',mwpurr:'goods',mwpot:'goods',mwcupf:'goods',
  mwpaper:'career',mwparcel:'career',mwpen:'career',mwflash:'career',mwmeter:'career',mwlever:'career',mwleaf:'career',mwsack:'career',mwtapf:'career',mwwater:'career',mwbinl:'career',mwbinr:'career',mwgarb:'career',mwcrate:'career',mwstock:'career',mwwipe:'career',mwjug:'career',mwplast:'career',mwbotl:'career',mwcans:'career',mwphun:'phone',mwphlk:'phone',mwphtap:'phone',mwphnote:'phone',mwphring:'phone',mwstrap:'phone',mwwallet:'phone',mwcoin:'phone',mwphvib:'phone',mwbill:'audio',
  mwcfbell:'cafe',mwgrind:'cafe',mwshot:'cafe',mwsteam:'cafe',mwblend:'cafe',mwstir:'cafe',mwpump:'cafe',mwmilk:'cafe',mwhotw:'cafe',mwlid:'cafe',mwsink:'cafe',mwcfamb:'cafe'};/* รอบ 221 *//* รอบ 219 และรอบ 220 (สองชุดท้าย) */
 const G212=['mwspoon','mwcan','mwfizz'],gOf=n=>n.replace(/^r_|_\d+$/g,''),is18=g=>FXU[g]==='goods'||FXU[g]==='career',F18=()=>FILES9.filter(n=>is18(gOf(n))),is20=g=>G220.includes(g),/* รอบ 220: ชุดของรอบ 220 นับแยก (F20 รวมไฟล์ของรถใหญ่และเสียงเมืองในตาราง G20) */is19=g=>FXU[g]==='phone'&&!is20(g),F20=()=>FILES9.filter(n=>is20(gOf(n))).concat(FILES20),F19=()=>FILES9.filter(n=>is19(gOf(n))),/* รอบ 219: ไฟล์ของโทรศัพท์และวินนับแยก *//* รอบ 218: ไฟล์ของสินค้าและอาชีพใหม่นับแยก */is21=g=>FXU[g]==='cafe',F21=()=>FILES9.filter(n=>is21(gOf(n))),/* รอบ 221: ไฟล์ของร้านกาแฟนับแยก */F9R=()=>FILES9.filter(n=>FXU[gOf(n)]!=='home'&&!G212.includes(gOf(n))&&!is18(gOf(n))&&!is19(gOf(n))&&!is20(gOf(n))&&!is21(gOf(n))),F11=()=>FILES9.filter(n=>FXU[gOf(n)]==='home'),F12=()=>FILES9.filter(n=>G212.includes(gOf(n)));/* รอบ 211 212: ไฟล์ของคอนโดและเสียงกินชุดใหม่อยู่ในตาราง GRP9 แต่นับแยกจากชุดชีวิตในเมืองของรอบ 209 */
 const used9=()=>Object.keys(GRP9).filter(k=>!FXU[k]||!MW.sys[FXU[k]]);
 /* รอบ 210: ไฟล์เสียงรถชุดใหม่ทุกไฟล์มีที่ใช้ (ลูปเดินเบาของรถยนต์และจักรยานยนต์ แตร เบรก) */
 const used10=()=>{const play=new Set(['idle','mid','mop'].map(k=>KF[k]()));Object.keys(EVF).forEach(k=>{const g=EVF[k][0];if(G10[g])for(let i=1;i<=G10[g][0];i++)play.add('r_'+g+'_'+i)});return FILES10.filter(n=>!play.has(n))};/* รายการไฟล์ที่ถูกเล่นจริงจากตารางที่ตัวเล่นใช้ (KF และ EVF) */
 /* รอบ 220: ไฟล์ของรถใหญ่และเสียงเมืองทุกไฟล์มีที่ใช้ (ตาราง BIG เบรกลม แผ่นเหล็ก ตุ๊กแก) */
 const used20=()=>{const u=new Set(['r_mwair_1','r_mwplate_1','r_mwtokay_1',COOL.F,'r_mwbird_1','r_mwcrick_1']);Object.keys(BIG).forEach(k=>{BIG[k].pass.forEach(n=>u.add(n));if(BIG[k].idle)u.add(BIG[k].idle);if(BIG[k].run)u.add(BIG[k].run)});Object.keys(EVF).forEach(k=>{const g=EVF[k][0];if(G20[g])for(let i=1;i<=G20[g][0];i++)u.add('r_'+g+'_'+i)});return FILES20.filter(n=>!u.has(n))};
 const fsurfOk=()=>{const U=AU();return !!U&&!!U.FSURF&&!!AS.fsg&&Object.keys(FS).every(k=>{const P=U.FSURF[k],q=AS.fsg[k];return !!P&&!!q&&P.set===FS[k]&&P.set===q.set&&P.r===q.r&&P.g===q.g&&P.r===1&&P.g>0&&P.g<=1})};
 MW.reg('audio',{FILES,LAB,FOOT,FSETS,GRP,FS,SURFT,SCX,SCB,ZB,BEDG,PLAX,AS,BEDN,PACK,FORD,wantL,curSet,ftRdy,want,play,xing,beacon,scnW,scnSet,reg,labels,snap,own,used,fsurfOk,packI,
  GRP9,FILES9,PLA9,PLR9,F9,FXU,fx,fxi,fxAt,G212,F9R,F11,F12,F18,F19,CTXR,F20,G20,FILES20,G220,BIG,bigF,bigOf,bigOn,bigG,COOL,PKB,coolTick,pkTick,CFA,cfTick,cfIn,F21,pkDep,pkAt,pkA,pkFile,PLT,AIRS,NT,CSH,cash,cashParts,bigTick,plNear,ntOn,night,used20,stAmb,used9,fsNew,FSNEW,CTX9,ctx9,ctxFiles,want9,setsRdy,
  NCAR,SL,SLG,stLife,slIn,HUM,HS,HR,HG,todOf,houseAt,scnPlay,humOf,hum,densF,
  SW,swap,VMAX,RON,ROFF,RIDLE,VG,VF,VV,G10,FILES10,VEHF,EVF,vNeed,vPri,used10,kindOf,posOf,vehTick,vehStopAll,veh:vehList,evPlay,setMPK:v=>{if(v>0&&v<12)MPK=v;return MPK},
  init:()=>{fsNew();snap();reg();labels();MW.scnPlay=scnPlay},
  start:()=>{fsNew();snap();reg();labels();setTimeout(()=>{reg();labels()},3000)},
  enter:()=>{bT=0;AS.inT=Date.now();AS.wT=0;swap(1);want(1);scnSet();VV.T=0},
  leave:()=>{bT=0;NT.next=0;AIRS.pv.clear();PLT.pv.clear();try{if(typeof HOOK.bedSet==='function'){HOOK.bedSet('mwcl',null,0);HOOK.bedSet('mwpk',null,0);HOOK.bedSet('mwcf',null,0)}}catch(e){}COOL.on=0;COOL.g=0;CFA.on=0;CFA.g=0;PKB.on='';PKB.g=0;AS.scn='';try{if(typeof HOOK.bedSet==='function'){HOOK.bedSet('mwrd',null,0);HOOK.bedSet('mwst',null,0)}}catch(e){}HUM.on=0;HUM.g=0;F9.amb=0;vehStopAll(.3);swap(0)},
  tick:now=>{beacon(now);vehTick(now);hum(now);stAmb(now);stLife(now);night(now);coolTick(now);cfTick(now);pkTick(now);if(now-(AS.wT||0)>2000){AS.wT=now;if(near())want(0);if(MW.inMw){scnSet();want9()}}},
  dgh:is=>{try{own().forEach(w=>is.push('โลกปัจจุบัน เสียง: '+w));const nu=used();if(nu.length)is.push('โลกปัจจุบัน เสียง: ไฟล์ที่ไม่มีที่ใช้ '+nu.join(' '))}catch(e){is.push('โลกปัจจุบัน เสียง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'audio'},o||{}));
 R('au_files','ไฟล์เสียงของโลกปัจจุบันทุกไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 206 หรือรอบ 207 ครบ (เสียงเท้าคอนกรีต 8 ไฟล์แทนเป็นเสียงบันทึกจริงในรอบ 220 ใบอนุญาต CC0)',()=>{const U=AU();return !!U&&FILES.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&(/^r_mwconc_/.test(n)?/ใบอนุญาต CC0 .* รอบ 220$/:/รอบ 20[67]$/).test(String(U.KNBY[n]||'')))},null,{s:1});
 R('au_ft','ชุดเสียงเท้าของโลกปัจจุบันครบ 5 ชุด จำนวนไฟล์ตามที่ประกาศ',()=>{const U=AU();return !!U&&!!U.FT&&FSETS.every(k=>same(U.FT[k],AS.ft&&AS.ft[k])&&U.FT[k].length===GRP[k][0])},()=>{const U=AU();snap();FSETS.forEach(k=>{if(AS.ft&&AS.ft[k])U.FT[k]=AS.ft[k].slice()})});
 R('au_fdif','พื้นต่างวัสดุของโลกปัจจุบันใช้ชุดเสียงเท้าต่างกัน (ถนนคอนกรีต ทางเท้าแผ่นหิน ลานกระเบื้อง สนามหญ้า ลานกรวด)',()=>new Set(['mwr','mws','mwq','mwg','mwv'].map(k=>FS[k])).size===5&&FS.mwx===FS.mwr&&FS.mwp===FS.mwr,null,{s:1});
 R('au_fsurf','พื้น 8 แบบของโลกปัจจุบันชี้ไปชุดเสียงเท้าที่ถูกต้อง ความดังตามที่ประกาศ',fsurfOk,()=>{const U=AU();fsNew();snap();Object.keys(FS).forEach(k=>{const q=AS.fsg&&AS.fsg[k];if(q)U.FSURF[k]={set:q.set,r:q.r,g:q.g}})});
 R('au_surfn','ชื่อพื้นที่เกมบอกตอนเปลี่ยนพื้นในโลกปัจจุบัน',()=>{const N=window.__SURF&&window.__SURF.SURFN;return !!N&&Object.keys(SURFT).every(k=>N[k]===SURFT[k])},()=>{const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(SURFT).forEach(k=>{N[k]=SURFT[k]})});
 R('au_scnx','เสียงชีวิตในย่านทั้ง 6 แบบอยู่ในตาราง (รถสองแบบใช้ค่าระยะและความดังจากตารางนี้ร่วมกับตัวจัดตารางรถ)',()=>{const U=AU();return !!U&&!!U.SCNX&&Object.keys(SCX).every(k=>same(U.SCNX[k],SCX[k]))},()=>{const U=AU();if(U&&U.SCNX)Object.keys(SCX).forEach(k=>{U.SCNX[k]=SCX[k].slice()})});
 R('au_scn','เขตหมู่บ้านรื่นรมย์มีรายการเสียงชีวิตของบ้านครบ 4 แบบ (เสียงรถอยู่ตัวจัดตารางรถ)',()=>{const U=AU();const L=U&&U.SCN&&U.SCN[ZID];return Array.isArray(L)&&L.length===4&&L.every(e=>Array.isArray(e)&&!!SCB[e[0]]&&e[1]>0)},()=>{const U=AU();AS.scn='';if(!scnSet()&&U&&U.SCN)U.SCN[ZID]=Object.keys(SCB).map(k=>[k,SCB[k]])});
 R('au_zbed','ลูปสำรองบรรยากาศของหมู่บ้านรื่นรมย์ (รอบ 207 ดังขึ้น 10 เดซิเบล)',()=>{const U=AU();return !!U&&!!U.ZBED&&same(U.ZBED[ZID],ZB)},()=>{const U=AU();if(U&&U.ZBED)U.ZBED[ZID]=ZB.slice()});
 R('au_pla','รหัสเสียงข้ามประตูมิติให้คนรอบตัวลงทะเบียนครบ',()=>{const U=AU();return !!U&&U.ACTREG.includes('mwtp')&&U.ACTRX.includes('mwtpin')&&Object.keys(PLAX).every(c=>same(U.PLA[c],PLAX[c]))},()=>{reg()});
 R('au_lab','ป้ายหน้าที่ของไฟล์เสียงใหม่ในคลังเสียง',()=>{const U=window.__KNUSE;return Array.isArray(U)&&labHas(U)},()=>{labels()});
 R('au_role','เสียงประตูมิติในหมู่บ้านลำธารใสเป็นไฟล์ใหม่',()=>{const U=AU();return !!U&&!!U.ROLE.n_mwgv&&same(U.KNB.n_mwgv,['r_mwgate_2'])&&Array.isArray(U.ROLE.n_mwgv.kn)&&U.ROLE.n_mwgv.kn.length===1&&U.ROLE.n_mwgv.kn[0].kn==='r_mwgate_2'},null,{s:1});
 R('au_mus','ทำนองดนตรีของหมู่บ้านรื่นรมย์ (เครื่องดนตรีจีนโบราณ ทำนองของตัวเอง)',()=>{const U=AU();const m=U&&U.MSTY&&U.MSTY.mwres;return !!m&&m.bpm>0&&!['village','city','rjcity','rjtea'].some(k=>same(U.MSTY[k],m))},null,{s:1});
 R('au_man','รายการชุดเสียงมีลูปประจำเขต (ความดังรอบ 207) และเสียงชนผนังของหมู่บ้านรื่นรมย์ ในชุด '+PACK,()=>{const M=man();if(!M)return true;const i=packI(),b=M.beds&&M.beds[ZID];return i>=0&&!!b&&b[0]===BEDN&&b[1]===i&&b[6]===BEDG&&!!(M.wb192&&M.wb192.p&&Array.isArray(M.wb192.p[ZID]))&&!!(M.by&&M.by[BEDN])},null,{s:1});
 R('au_bed','ลูปประจำเขตพร้อมใช้หลังชุดเสียง '+PACK+' โหลดเสร็จ',()=>{const X=window.__SFXX189,i=packI(),U=AU();return i<0||!X||!X.blob||!X.blob[i]||!!(U&&U.KN.url[BEDN])},null,{g:5000});
 /* รอบ 209: เสียงของชีวิตในเมือง */
 R('au_files9','ไฟล์เสียงของชีวิตในเมืองครบ 40 ไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 209',()=>{const U=AU(),L=F9R();return !!U&&L.length===40&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 209$/.test(String(U.KNBY[n]||'')))},null,{s:1});
 R('au_files12','เสียงกินชุดใหม่ 7 ไฟล์ (ช้อน ฝากระป๋อง เสียงฟู่) บันทึกจริง ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 212',()=>{const U=AU(),L=F12();return !!U&&L.length===7&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 212$/.test(String(U.KNBY[n]||'')))&&L.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=10},null,{s:1});
 R('au_files19','เสียงของโทรศัพท์มือถือและวินมอเตอร์ไซค์ 14 ไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 219 ความยาวรวมไม่เกิน 20 วินาที ถอดรหัสเฉพาะชุดที่ใช้ตอนนั้น',()=>{const U=AU(),L=F19();return !!U&&L.length===14&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 219$/.test(String(U.KNBY[n]||'')))&&L.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=20},null,{s:1});
 R('au_files18','เสียงของสินค้าและอาชีพชุดใหม่ 72 ไฟล์ บันทึกจริง ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 218 ความยาวรวมไม่เกิน 110 วินาที ถอดรหัสเฉพาะชุดที่ใช้ตอนนั้น',()=>{const U=AU(),L=F18();return !!U&&L.length===72&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 218$/.test(String(U.KNBY[n]||'')))&&L.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=110},null,{s:1});
 R('au_files11','ไฟล์เสียงคอนโดครบ 38 ไฟล์ บันทึกจริง ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 211 ถอดรหัสเฉพาะตอนอยู่ใกล้หรือในคอนโด ความยาวรวมไม่เกิน 120 วินาที (เพดานเสียงที่ถอดรหัสแล้วของเกม 240 วินาที)',()=>{const U=AU(),L=F11();return !!U&&L.length===38&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 211$/.test(String(U.KNBY[n]||'')))&&L.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=120},null,{s:1});
 R('au_pla9','รหัสเสียงของชีวิตในเมืองให้คนรอบตัวลงทะเบียนครบ (ประตูร้าน หยิบของ จ่ายเงิน กิน ดื่ม เคาะประตู ออกกำลังกาย เก็บขยะ นั่ง ลุก เทน้ำร้อน)',()=>{const U=AU();return !!U&&Object.keys(PLA9).every(c=>/^[a-z0-9]{1,10}$/.test(c)&&U.ACTREG.includes(c)&&same(U.PLA[c],PLA9[c])&&U.PLR[c]===(PLR9[c]||PLRD))},()=>{reg()});
 R('au_used9','ไฟล์เสียงของชีวิตในเมืองทุกชุดมีที่ใช้ในเกม',()=>used9().length===0&&Object.keys(PLA9).every(c=>PLA9[c].every(a=>a[0].length>0&&a[0].every(x=>FILES9.includes(x)||crF9(x)))),null,{s:1});/* รอบ 223: รหัสเสียงของรถยนต์เช่าใช้ไฟล์ในตารางรถของ carSystem.js */
 R('au_fx9','ตัวเล่นเสียงของชีวิตในเมืองไม่ผิดพลาด',()=>F9.err===0,null);
 R('au_ctx9','เสียงชีวิตในเมืองทุกชุดอยู่ในกลุ่มถอดรหัสตามที่อยู่ ไม่อยู่ในรายการถอดรหัสตอนเข้าโลก ความยาวรวมไม่เกิน 70 วินาที (กันชนเพดานเสียงที่ถอดรหัสแล้วของเกม)',()=>{const U=AU(),A=[].concat(...Object.keys(CTX9).map(c=>CTX9[c]));return !!U&&Object.keys(GRP9).every(g=>A.includes(g))&&A.every(g=>!!GRP9[g])&&!wantL()[1].some(n=>FILES9.includes(n))&&!wantL()[0].some(n=>FILES9.includes(n))&&F9R().reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=70},null,{s:1});
 R('au_keep9','อยู่ในโลกปัจจุบันเกิน 20 วินาทีแล้ว ชุดเสียงเท้าทุกพื้นยังถอดรหัสพร้อมเล่น (ไม่ถูกตัวทิ้งเสียงของเกมทิ้ง)',()=>!MW.inMw||document.hidden||Date.now()-(AS.inT||0)<20000||setsRdy(),()=>{want(1)},{g:15000});
 R('au_stamb','ลูปเสียงเครื่องปรับอากาศดังเฉพาะตอนอยู่ในร้านสะดวกซื้อหรือในคอนโด',()=>{const SH=MW.sys.shop,HM=MW.sys.home;return !F9.amb||!!(MW.inMw&&((SH&&SH.inStore&&SH.inStore())||(HM&&HM.amb&&HM.amb())))},()=>{try{HOOK.bedSet('mwst',null,0)}catch(e){}F9.amb=0;F9.ambK=''},{g:3000});
 R('au_own','ไฟล์เสียงใหม่มีเจ้าของเดียว และตารางของโลกปัจจุบันใช้แต่ไฟล์ใหม่',()=>own().length===0,null,{s:1});
 R('au_used','ไฟล์เสียงใหม่ทุกไฟล์มีที่ใช้ในเกม',()=>used().length===0,null,{s:1});
 /* รอบ 207: ลูปเสียงจราจร และเสียงบ้าน / รอบ 210: เสียงรถตามสถานะจากตัวจำลองจราจร (ตัวจัดตารางรถของรอบ 207 และกฎ au_road au_trq ลบแล้ว) */
 R('au_scp','ตัวเล่นเสียงชีวิตของเกมถามระบบเสียงของโลกปัจจุบัน (เสียงบ้านเกิดที่บ้านจริง)',()=>MW.scnPlay===scnPlay,()=>{MW.scnPlay=scnPlay});
 R('au_mv','ตัวเล่นเสียงของเกมที่เสียงรถใช้ (HOOK.eng2 HOOK.bedSet HOOK.sndAt HOOK.spAt) พร้อมใช้',()=>!!HOOK.eng2&&typeof HOOK.eng2.c==='function'&&typeof HOOK.bedSet==='function'&&typeof HOOK.sndAt==='function'&&typeof HOOK.spAt==='function',null,{s:1});
 R('au_trerr','เสียงรถ ลูปเสียงจราจร และเสียงบ้านไม่ผิดพลาด',()=>VV.err===0&&HUM.err===0&&HS.err===0,null);
 R('au_swap','ตัวคืนหน่วยความจำเสียงตอนข้ามโลกไม่ผิดพลาด',()=>SW.err===0&&typeof swap==='function',null);
 R('au_hum','ลูปเสียงจราจรดังเฉพาะในโลกปัจจุบันตอนเปิดเสียงบรรยากาศ',()=>(MW.inMw&&ambOn&&!document.hidden)||!HUM.on,()=>{try{HOOK.bedSet('mwrd',null,0)}catch(e){}HUM.on=0;HUM.g=0},{g:3000});
 R('au_veh','เสียงรถพร้อมกันไม่เกิน '+VMAX+' คัน ดังเฉพาะในโลกปัจจุบันตอนเปิดเสียงบรรยากาศและหน้าเกมเปิดอยู่ ทุกเสียงผูกกับรถที่ยังอยู่',()=>{if(VO.size>VMAX)return false;if(!VO.size)return true;if(!MW.inMw||!ambOn||document.hidden)return false;const T=MW.sys.traffic;if(!T||!T.V)return false;const ids=new Set(T.V.map(u=>u.id));let ok=true;VO.forEach((vo,id)=>{if(!ids.has(id)&&!vo.dead)ok=false});return ok},()=>{vehStopAll(.2)},{g:1500});
 R('au_files10','ไฟล์เสียงรถชุดใหม่ของรอบ 210 ฝังครบ มีที่มาและป้ายรอบ 210',()=>{const U=AU();return !!U&&FILES10.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 210$/.test(String(U.KNBY[n]||'')))},null,{s:1});
 R('au_slife','เสียงชีวิตในร้านสะดวกซื้อดังเฉพาะตอนอยู่ในร้าน คิวเสียงไม่ค้างนอกร้าน',()=>slIn()||SL.q.length===0,()=>{SL.q.length=0;SL.next=0},{g:1500});
 R('au_slg','ชุดเสียงชีวิตในร้านมีครบในตารางเสียงร้าน',()=>SLG.every(k=>Array.isArray(GRP9[k])&&GRP9[k][0]>0&&GRP9[k][2]>0),null,{s:1});
 R('au_used10','ไฟล์เสียงรถชุดใหม่ทุกไฟล์มีที่ใช้ในเกม',()=>used10().length===0,null,{s:1});
 R('au_vpri','ช่องเสียงรถเต็มแล้ว รถที่กำลังวิ่งเข้าหาในระยะ 30 ก้าวได้ช่องเสียงก่อนรถจอดเดินเบาที่ไกลกว่า',vPri,()=>{let vic=null,vd=-1;const T=MW.sys.traffic,m=new Map(((T&&T.near)?T.near(S.x,S.y,ROFF+5):[]).map(q=>[q.id,q]));VO.forEach((vo,id)=>{if(vo.k!=='idle'&&vo.k!=='mid')return;const q=m.get(id),d=q?q.d:1e9;if(d>vd){vd=d;vic=[id,vo]}});if(vic){vStop(vic[1],.3);VO.delete(vic[0])}VV.T=0},{g:2000});
 R('au_ftrdy','อยู่ในโลกปัจจุบันเกิน 5 วินาทีแล้ว ชุดเสียงเท้าของพื้นที่ยืนอยู่ถอดรหัสพร้อมเล่น (ไม่มีก้าวเงียบ)',()=>!MW.inMw||Date.now()-(AS.inT||0)<5000||ftRdy(),()=>{want(1)},{g:5000});
 /* ---------- รอบ 220: ตัวตรวจและตัวซ่อมของเสียงชุดใหม่ ---------- */
 R('au_files20','เสียงชุดใหม่ของรอบ 220 ครบ 25 ไฟล์ (โทรศัพท์สั่น แบงก์ รถเมล์ รถบรรทุก รถพ่วง ตุ๊กตุ๊ก สองแถว มอเตอร์ไซค์ท่อดัง ประตูรถเมล์ เบรกลม แผ่นเหล็กบนถนน ตุ๊กแก ตู้แช่ นก จิ้งหรีด) ฝังในชุดเสียงหลัก มีที่มา ใบอนุญาต (CC0 หรือ CC BY 3.0 พร้อมชื่อผู้บันทึก) และป้ายรอบ 220 ทุกไฟล์ ความยาวรวมไม่เกิน 130 วินาที',()=>{const U=AU(),L=F20();return !!U&&L.length===25&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/ใบอนุญาต (CC0|CC BY 3\.0) .*ผู้บันทึก .* รอบ 220$|ผู้บันทึก .* ใบอนุญาต (CC0|CC BY 3\.0) .* รอบ 220$/.test(String(U.KNBY[n]||'')))&&L.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=130},null,{s:1});
 R('au_used20','ไฟล์เสียงของรถใหญ่และเสียงเมืองของรอบ 220 ทุกไฟล์มีที่ใช้ในเกม รถชนิดใหม่ทุกชนิดของตัวจำลองจราจรมีเสียงตอนวิ่งของตัวเอง (ไฟล์ขับผ่านหรือลูปเครื่องตามตัวรถ) และไฟล์ทุกไฟล์ที่ตารางรถใหญ่อ้างถึงมีอยู่จริง (ชนิดที่ไม่มีไฟล์เดินเบา เช่น มอเตอร์ไซค์ท่อดัง ตอนจอดเงียบ ไม่ใช้เสียงรถอื่นแทน)',()=>{const T=MW.sys.traffic;return used20().length===0&&Object.keys(BIG).every(k=>{const b=BIG[k];return Array.isArray(b.pass)&&(b.pass.length>0||!!b.run)&&b.pass.concat([b.idle,b.run]).filter(n=>!!n).every(n=>FILES20.includes(n))})&&(!T||!T.VT||Object.keys(T.VT).every(k=>!T.VT[k].big||(!!BIG[T.VT[k].big]&&T.VT[k].snd==='car')))},null,{s:1});
 R('au_big','ตัวจำความเร็วของรถใหญ่และตัวจำตำแหน่งของรถที่ข้ามแผ่นเหล็กไม่ค้างนอกโลกปัจจุบัน และไม่โตเกินจำนวนรถในตัวจำลอง',()=>(MW.inMw||(AIRS.pv.size===0&&PLT.pv.size===0))&&AIRS.pv.size<=260&&PLT.pv.size<=260,()=>{AIRS.pv.clear();PLT.pv.clear()},{g:3000});
 R('au_cfamb','ลูปบรรยากาศร้านกาแฟดังเฉพาะตอนอยู่ในร้านกาแฟรื่นรมย์ในโลกปัจจุบัน',()=>!CFA.on||cfIn(),()=>{try{HOOK.bedSet('mwcf',null,0)}catch(e){}CFA.on=0;CFA.g=0},{g:3000});
 R('au_cferr','เสียงบรรยากาศร้านกาแฟไม่ผิดพลาด',()=>CFA.err===0,null);
 R('au_files21','เสียงร้านกาแฟของรอบ 221 ครบ 14 ไฟล์ (กระดิ่งประตู เครื่องบด เครื่องชงเอสเปรสโซ ก้านสตีมนม เครื่องปั่น ช้อนคน หัวปั๊มน้ำเชื่อม เทนม รินน้ำร้อน ฝาแก้ว เททิ้ง บรรยากาศในร้าน) ฝังในชุดเสียงหลัก มีที่มา ใบอนุญาต (CC0 หรือ CC BY 3.0 พร้อมชื่อผู้บันทึก) และป้ายรอบ 221 ทุกไฟล์ ความยาวรวมไม่เกิน 70 วินาที',()=>{const U=AU(),L=F21();return !!U&&L.length===14&&L.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/ผู้บันทึก .* ใบอนุญาต (CC0|CC BY 3\.0) .* รอบ 221$/.test(String(U.KNBY[n]||'')))&&L.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=70},null,{s:1});
 R('au_cool','ลูปตู้แช่ดังเฉพาะตอนอยู่ในร้านสะดวกซื้อในโลกปัจจุบัน',()=>!COOL.on||!!(MW.inMw&&MW.sys.shop&&MW.sys.shop.inStore&&MW.sys.shop.inStore()),()=>{try{HOOK.bedSet('mwcl',null,0)}catch(e){}COOL.on=0;COOL.g=0},{g:3000});
 R('au_park','ลูปเสียงธรรมชาติดังเฉพาะตอนอยู่ในสวนสาธารณะหรือที่ดินว่าง หรือใกล้รั้วของสองที่นี้ในโลกปัจจุบัน และเป็นไฟล์ตามช่วงเวลา (นกกลางวัน จิ้งหรีดกลางคืน)',()=>!PKB.on||(MW.inMw&&pkDep()>-14&&PKB.on===pkFile()),()=>{try{HOOK.bedSet('mwpk',null,0)}catch(e){}PKB.on='';PKB.g=0},{g:3000});
 R('au_night','ตุ๊กแกร้องเฉพาะกลางคืนในโลกปัจจุบัน (19 นาฬิกาถึงก่อนตี 5) ตัวตั้งเวลาไม่ค้างตอนกลางวัน ตอนอยู่ในอาคาร หรือนอกโลกปัจจุบัน',()=>ntOn()||NT.next===0,()=>{NT.next=0},{g:3000});
 R('au_cash','ตัวเล่นเสียงเงินสด เสียงรถใหญ่ แผ่นเหล็ก และตุ๊กแก ไม่ผิดพลาด และตัวแบ่งแบงก์กับเหรียญคิดถูก',()=>CSH.err===0&&AIRS.err===0&&PLT.err===0&&NT.err===0&&COOL.err===0&&PKB.err===0&&same(cashParts(25),{n:1,c:5})&&same(cashParts(10),{n:0,c:10})&&same(cashParts(4500),{n:5,c:0})&&same(cashParts(0),{n:0,c:0})&&same(cashParts(-5),{n:0,c:0})&&same(cashParts(NaN),{n:0,c:0}),null);
})()}catch(e){console.error('R206 audio',e);try{bugLog('รอบ 206','เสียงโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('audio','ตั้งไฟล์',e)}catch(x){}}
