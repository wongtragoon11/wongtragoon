/* ===== รอบ 206 โลกปัจจุบัน เฟส 1 ไฟล์ src/modern/core/engine.js แกนกลาง (กฎหมวด 31 ข้อ 31.4.2 และ 31.7)
   ทะเบียนระบบ 10 ไฟล์ ลูปเกมทุก 250 มิลลิวินาที ตัวเก็บกวาดตอนเข้าออกโลกปัจจุบัน และทะเบียนตัวกัน (หนึ่งค่า หนึ่งกฎ หนึ่งตัวซ่อม)
   ตัวตรวจรวมอยู่ใน CHK (ทุก 4 วินาที) ตัวซ่อมรวมอยู่ใน __R5FXH (ทุก 3 วินาที) ตัวตรวจตอนเริ่มรวมอยู่ใน __R5DGH (ตอนเริ่มเกมและ Shift F8)
   ระบบลงทะเบียนด้วย MW.reg(ชื่อ,ช่อง) ช่องที่มีได้: init() ตอนลงทะเบียน / start() หลังทุกระบบลงทะเบียนครบ / tick(เวลา) ทุกรอบลูป
     enter() leave() ตอนเข้าและออกจากโลกปัจจุบัน (ตัวเก็บกวาดของระบบ) / dgh(is) ตัวตรวจตอนเริ่มของระบบ
     ear(เวลา) งานเสียงของระบบ (รอบ 318): เรียกแทนส่วนเสียงใน tick เฉพาะตอนส่องกล้องดูเพื่อน ทำงานเหมือนยืนอยู่ที่เพื่อน (EAR.at) ส่วนอื่นของ tick ยังเป็นของตัวเอง
   ระบบคุยกันผ่าน MW.sys.ชื่อระบบ เท่านั้น ระบบไหนพัง ฟ้องพร้อมชื่อระบบ ระบบอื่นทำงานต่อ ไม่ล้มทั้งเกม และไม่ปิดตัวเองเงียบๆ
   กฎของทะเบียนตัวกัน MW.rule(รหัส,คำอธิบาย,ตัวตรวจ,ตัวซ่อม,{s:ข้อมูลคงที่ ตรวจเฉพาะตอนเริ่ม,g:ช่วงรอก่อนฟ้องและก่อนซ่อม หน่วยมิลลิวินาที,sys:ระบบเจ้าของ,e:1 กฎของเสียง ดูจากหูตอนส่องกล้อง})
     ตัวซ่อมทำงานเมื่อผิดต่อเนื่องนานเกินช่วงรอ (ให้ระบบปกติแก้เองก่อน ไม่แย่งงาน) กฎที่ซ่อมแล้วอาจทำของผู้เล่นหาย ไม่มีตัวซ่อม ฟ้องอย่างเดียว
   รอบ 207: ระบบที่ 11 ร่างคนธรรมดาในโลกมนุษย์ (body ไฟล์ systems/bodySystem.js) ดูแลโลกมนุษย์ทั้ง 2 ใบ (โลกปัจจุบัน และดาวเหรินเจียน)
   รอบ 208: เลขรุ่นของบล็อก (MW.v) เป็น 208 และเปิดโลกปัจจุบันให้ผู้เล่นทุกคน (MW.OPEN จริง)
   รอบ 209: ชีวิตในเมือง ระบบที่ 12 ถึง 14 (life ชีวิตประจำวันและร่างกาย shop ร้านสะดวกซื้อ job งานในเมือง) เลขรุ่นของบล็อกเป็น 209
   รอบ 221: ระบบที่ 23 ร้านกาแฟรื่นรมย์ (cafe ไฟล์ systems/cafeSystem.js ร้านกาแฟสดเดินเข้าได้ สั่งเครื่องดื่ม และงานบาริสต้าแบบเกมร้านกาแฟต้นแบบ) เลขรุ่นของบล็อกเป็น 221
   รอบ 219: ระบบที่ 22 โทรศัพท์มือถือ (phone ไฟล์ systems/phoneSystem.js เรียกวินมอเตอร์ไซค์ แอปไรเดอร์รับงานส่งของ และแอปอื่น) เลขรุ่นของบล็อกเป็น 219
   รอบ 210 ส่วนที่ 1 ก: โลกปัจจุบันเป็นเมืองใหญ่ กรุงเทพมหานคร (เปลี่ยนชื่อ) เสียงรถดังขึ้น ข่าวและคู่มือของรอบ เลขรุ่นของบล็อกเป็น 210 ===== */
try{(()=>{
 const NEED=['engine','goods','state','world','city','time','char','house','econ','act','audio','db','body','life','shop','job','career','traffic','citizen','people','ask'/* รอบ 376: ชาวเมืองที่ใช้ชีวิตจริงและเสียงพูดทยอยโหลด (peopleSystem.js ใช้จราจร ร้าน อากาศ และตัวเปิดปิดเสียงพูดของระบบชาวเมืองเดิม) */,'home','bike','phone','cafe','car','market','dist','train','rail','isle','farm','wx','radio'/* รอบ 268: เพลงในรถ (radioSystem.js ใช้ระบบรถ) */,'capital','cplan','cplace','queue','bank','office','hosp','cpay','estate','biz','cpeople'/* รอบ 380: แกนเมืองหลวงและระบบของเมืองหลวง (capitalSystem.js กับไฟล์ของแชตงาน ข ถึง ช) */,'tiktok'/* รอบ 322: ตัวเล่นและหน้า TikTok (tiktokSystem.js ใช้เพลงในรถกับคลังเพลง) */,'clip'/* รอบ 323: คลังเพลงและคลิป (clipLibSystem.js ใช้ตัวทำความสะอาดชื่อของระบบเพลงในรถ) */,'tyre'/* รอบ 335: เสียงล้อรถตามพื้น (tyreSystem.js ใช้ระบบรถ อากาศ และเสียง) */,'seat','tv'/* รอบ 392: ที่นั่ง ที่นอน และโทรทัศน์ */,'stair','bath','kitchen','serv','sport','film','craft'/* รอบ 396: ร้านบริการจริง *//* รอบ 394: บันไดในบ้าน ห้องน้ำ และครัว */,'sgnl'/* รอบ 378: ไฟแดง เสียงทางข้าม ป้ายรถเมล์ (signalSystem.js ใช้ผังเมือง จราจร รถ) */,'ride'/* รอบ 388: รถเมล์ แท็กซี่ สะพานลอย (rideSystem.js ใช้จราจร ไฟแดง รถ) */,'jz','pool'/* รอบ 389: น้ำที่ลงไปเดิน ว่าย และเล่นได้จริง (poolSystem.js) */,'line'/* รอบ 390: รถไฟสามสายต่อทุกแผนที่ (lineSystem.js ใช้ตัวสร้างเมือง รถไฟฟ้า รถไฟทางไกล และแกนเมืองหลวง) */];/* รอบ 266: อากาศ (weatherSystem.js ใช้เวลา แผนที่ เสียง สถานะ ยานพาหนะ) ต่อท้าย *//* รอบ 257: สวนผักชุมชนบนเกาะเมือง (farmSystem.js) *//* รอบ 242: เกาะเมืองอยุธยา (isleSystem.js ใช้ตัวสร้างเมือง สถานะ เศรษฐกิจ เวลา เสียง) ต่อท้าย *//* รอบ 241: รถไฟทางไกล (railSystem.js ใช้ตัวสร้างเมือง สถานะ เศรษฐกิจ เวลา และเสียง) ต่อท้าย *//* รอบ 238: ตัวสร้างเมือง (districtSystem.js ย่านใหม่และชั้นสถานีรถไฟฟ้า ใช้ระบบแผนที่และเสียง) และรถไฟฟ้า (trainSystem.js ใช้ตัวสร้างเมือง สถานะ เศรษฐกิจ เวลา และเสียง) ต่อท้าย *//* รอบ 233: ระบบตลาดนัดรื่นรมย์ (marketSystem.js) ต่อท้าย ใช้ระบบแผนที่ เวลา สถานะ ชีวิตประจำวัน เศรษฐกิจ และเสียง *//* รอบ 223: ระบบร้านเช่ารถและรถยนต์ (carSystem.js) ต่อท้าย ใช้ระบบแผนที่ จราจร เสียง สถานะ และเวลา *//* รอบ 221: ระบบร้านกาแฟรื่นรมย์ (cafeSystem.js) ต่อท้าย ใช้ระบบแผนที่ เสียง สินค้า สถานะ และงาน *//* รอบ 219: ระบบโทรศัพท์มือถือ (phoneSystem.js) ต่อท้าย ใช้ระบบรถ งาน และแผนที่ที่ลงทะเบียนก่อนแล้ว *//* รอบ 218: ตารางสินค้ากลาง (goodsSystem.js ลงทะเบียนก่อนศูนย์กลางสถานะ เพราะรายการของในกระเป๋าอ่านจากตารางนี้) และอาชีพในย่าน (careerSystem.js ต่อจากงานในเมือง) *//* รอบ 211: ระบบคอนโดและห้องของเจ้า (homeSystem.js) ต่อท้าย */
 const TH={seat:'ที่นั่งและที่นอน',tv:'โทรทัศน์',stair:'บันไดในบ้าน',bath:'ห้องน้ำ',kitchen:'ครัว',serv:'ร้านบริการ',sport:'กีฬา',film:'หนังในโรง',craft:'ลงมือทำเอง',line:'รถไฟทุกแผนที่',pool:'สระว่ายน้ำ',ask:'ถามตอบกับชาวเมือง',ride:'รถรับส่ง',sgnl:'ไฟแดงและป้ายรถเมล์',jz:'ที่ทำงานของทุกเมือง',cpay:'ใบเงินของเมืองหลวง',capital:'แกนเมืองหลวง',cplan:'ผังเมืองหลวง',cplace:'สถานที่ในเมืองหลวง',queue:'คิว',bank:'ธนาคาร',office:'สำนักงานราชการ',hosp:'โรงพยาบาล',estate:'บ้านและที่ดิน',biz:'ธุรกิจของผู้เล่น',cpeople:'คนในเมืองหลวง',radio:'เพลงในรถ',tyre:'เสียงล้อรถ',clip:'คลังเพลงและคลิป',tiktok:'TikTok ในรถ',wx:'อากาศ',dist:'ตัวสร้างเมืองและย่านใหม่',train:'รถไฟฟ้า',rail:'รถไฟทางไกล',isle:'เกาะเมืองอยุธยา',farm:'สวนผักชุมชนทุกย่าน',market:'ตลาดนัดรื่นรมย์',engine:'แกนกลาง',state:'ศูนย์กลางสถานะ',world:'แผนที่และการชน',city:'ผังเมือง',traffic:'จราจร',citizen:'ชาวเมือง',time:'เวลา',char:'ท่าทางตัวละคร',house:'ที่อยู่อาศัย',econ:'เศรษฐกิจ',act:'การโต้ตอบ',audio:'เสียง',db:'ตรวจข้อมูลก่อนบันทึก',body:'ร่างคนธรรมดาในโลกมนุษย์',life:'ชีวิตประจำวันและร่างกาย',shop:'ร้านสะดวกซื้อ',job:'งานในเมือง',home:'คอนโดและห้องของคุณ',bike:'รถมอเตอร์ไซค์ไรเดอร์',goods:'สินค้าและของใช้',career:'อาชีพในย่าน',phone:'โทรศัพท์มือถือ',cafe:'ร้านกาแฟ',car:'ร้านเช่ารถและรถยนต์'};
 const MW=window.__MW={v:221,ph:2,OPEN:true,/* รอบ 208: ผู้บงการสั่ง 6 ธ.ค. 2569 เปิดโลกปัจจุบันให้ผู้เล่นทุกคนเข้าได้ */sys:{},TH,NEED,err:0,fix:0,last:'',E:{},ticks:0,tickT:0,started:0,inMw:false,aIn:false,zid:'',G:[],log:[],busy:0,iv:0};
 /* รอบ 238: โลกปัจจุบันมีมากกว่าหนึ่งเขต MW.inMw = อยู่ในโลกปัจจุบัน (เขตใดก็ได้ ร่าง กระเป๋า เงิน ค่าของร่างกาย นาฬิกา โทรศัพท์) MW.in1 = อยู่ในย่านรื่นรมย์ (mw1) ระบบที่ผูกตำแหน่งกับย่านรื่นรมย์ใช้ค่านี้ จึงทำงานเหมือนผู้เล่นอยู่นอกย่านเมื่อไปเขตอื่น */
 Object.defineProperty(MW,'in1',{get:()=>MW.inMw===true&&MW.zid==='mw1',enumerable:true});
 const LT={};
 /* ฟ้องข้อผิดพลาดพร้อมชื่อระบบ บันทึกบั๊กไม่ถี่กว่าเรื่องละ 30 วินาที */
 MW.er=(s,w,e)=>{try{const k=String(s)+'|'+String(w),m=String((e&&e.message)||e||'');MW.err++;MW.E[s]=(MW.E[s]||0)+1;MW.last=(TH[s]||s)+': '+w+' '+m;const n=Date.now();if(n-(LT[k]||0)>30000){LT[k]=n;try{bugLog('รอบ 206','โลกปัจจุบัน ระบบ'+(TH[s]||s)+' '+w+' '+m)}catch(x){}}}catch(x){}};
 MW.note=t=>{try{MW.log.push([Date.now(),String(t)]);if(MW.log.length>60)MW.log.splice(0,MW.log.length-60)}catch(e){}};
 MW.zone=(x,y)=>{try{const z=zoneAt(x,y);return z&&z.mw?z:null}catch(e){return null}};
 /* รอบ 209: ตัวพูดข้อความของชีวิตในเมือง กันสองเรื่อง (1) ข้อความที่มีค่าเสียไม่ถูกพูดออกไป และฟ้อง (2) ข้อความที่ขึ้นต้นตรงรูปแบบที่ระบบเสียงเดิมจับไปเล่นเสียงประกอบของโลกผู้ฝึกตน (เช่น ขึ้นต้นด้วย กิน ดื่ม) เติมคำว่า เจ้า นำหน้า */
 const TBAD=/undefined|NaN|\[object|\bnull\b/;MW.tellN=0;MW.tellBad=0;
 MW.tell=(t,sys)=>{try{t=String(t==null?'':t).trim();if(!t)return false;if(TBAD.test(t)){MW.tellBad++;MW.er('engine','ข้อความเสีย '+t.slice(0,40));return false}const A9=MW.sys.act;if(A9&&A9.SAYRX&&A9.SAYRX.test(t))t='คุณ'+t;MW.tellN++;MW.tT=Date.now();MW.tL=t.length;/* รอบ 319: เสียงผู้คนรอให้ข้อความนี้อ่านจบก่อน */say(t,sys);return true}catch(e){MW.er('engine','พูดข้อความ',e);return false}};MW.tT=0;MW.tL=0;
 /* รอบ 266 (กฎเหล็กข้อ 19 ข้อความต้องกระชับ): เรื่องยาวที่ผู้เล่นขอฟัง (วิธีใช้ เงื่อนไข ที่มาของราคา) เปิดเป็นรายการสั้นๆ เลื่อนฟังทีละบรรทัด ไม่พูดยาวรวดเดียว */
 MW.read=(t,L,mw,bk)=>{try{menu(t,L.map(x=>({t:x})).concat(typeof bk==='function'?[{t:'กลับ',bk:1}]:[]),{mw:mw||'read',ent:x=>{if(x&&x.bk)return bk();if(x)MW.tell(x.t,1)}});return true}catch(e){MW.er('engine','เปิดรายการอ่าน',e);return false}};
 /* รอบ 266: คำบอกปุ่มต่อท้ายข้อความ พูดเฉพาะ 3 ครั้งแรกของเครื่องนั้น หลังจากนั้นผู้เล่นรู้แล้ว ข้อความเหลือแต่เรื่องที่เกิดขึ้น */
 const HN=(()=>{try{const o=JSON.parse(localStorage.getItem('ipo_mwhint')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return {}}})();
 MW.hint=(k,pc,mob)=>{let t=pc;try{if(isMob&&mob)t=mob}catch(e){}const n=+HN[k]||0;if(n>=3||!t)return '';HN[k]=n+1;try{localStorage.setItem('ipo_mwhint',JSON.stringify(HN))}catch(e){}return ' '+t};MW.HN=HN;
 /* ลงทะเบียนจุดที่กด Enter ได้ของระบบชีวิตในเมือง: ตัวรับ ข้อความบอกว่า Enter ทำอะไร คืนจำนวนที่ต้องซ่อม (ตัวซ่อมเรียกซ้ำได้) */
 MW.npcPut=(H,D)=>{let f=0;try{Object.keys(H).forEach(t=>{if(NPC7[t]!==H[t]){NPC7[t]=H[t];f++}if(NPCDO[t]!==D[t]){NPCDO[t]=D[t];f++}if(VD['npc_'+t]!==.4){VD['npc_'+t]=.4;f++}})}catch(e){MW.er('engine','ลงทะเบียนจุดโต้ตอบ',e)}return f};
 /* ข้อความที่เมนูของเกมพูดเอง (หัวเมนูและรายการ ไม่ผ่าน MW.tell) ต้องไม่มีค่าเสีย คำต้องห้าม และไม่ขึ้นต้นตรงรูปแบบที่ระบบเสียงเดิมจับไปเล่นเสียงประกอบ */
 const XBAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 MW.txtBad=t=>{try{if(typeof t!=='string'||!t.trim()||XBAD.test(t))return true;const A9=MW.sys.act;return !!(A9&&A9.SAYRX&&A9.SAYRX.test(t))}catch(e){return true}};
 MW.npcOk=(H,D)=>{try{return Object.keys(H).every(t=>NPC7[t]===H[t]&&NPCDO[t]===D[t])}catch(e){return false}};
 MW.here=()=>!!MW.zone(S.x,S.y);
 /* รอบ 368 (B368-01 ผู้บงการแจ้ง 1 ม.ค. 2570 01:33 ถูกเอาลงจากรถเอง): ตอนนี้อยู่บนยานพาหนะไหม (ขับเอง นั่งไปกับคนอื่น มอเตอร์ไซค์ วิน รถไฟ รถไฟฟ้า เรือ) ถามที่นี่ที่เดียว
    ตัวซ่อมทุกตัวที่ย้ายคนออกจากช่องที่ยืนไม่ได้ต้องถามก่อนเสมอ รถขับผ่านพุ่มไม้ รั้ว และเกาะกลางได้ ช่องใต้รถจึงไม่ใช่ช่องที่คนยืน */
 MW.aboard=()=>{try{const s=MW.sys;return ['car','bike','train','rail','isle','ride'].some(k=>s[k]&&typeof s[k].on==='function'&&s[k].on())||!!(s.ride&&s.ride.off9())||!!(s.phone&&s.phone.ride&&s.phone.ride()&&s.phone.ride().ph==='ride')}catch(e){return false}};
 MW.ok=()=>{try{return !!(MW.OPEN||devAcct())}catch(e){return false}};
 /* ช่องที่ฟังก์ชันต้นฉบับของเกมเรียก (move เดินอัตโนมัติ surfAt whereTxt save) ค่าตั้งต้นปลอดภัย ระบบแผนที่และระบบตรวจข้อมูลเขียนทับตอนตั้งระบบสำเร็จ */
 MW.blk=()=>'';MW.next=()=>null;MW.surf=()=>'';MW.wetAt=k=>k;/* รอบ 266: พื้นเปียก (ระบบอากาศเขียนทับ) */MW.inWater=()=>false;/* รอบ 389: ตัวผู้เล่นอยู่ในน้ำที่ลงได้ (poolSystem.js เขียนทับ) ตัวซ่อมที่ย้ายคนออกจากช่องที่ยืนไม่ได้ต้องถามก่อน */MW.onSeat=()=>false;/* รอบ 392: ตัวผู้เล่นอยู่บนเตียงหรือที่นั่ง (seatSystem.js เขียนทับ) ตัวซ่อมตำแหน่งต้องถามก่อนเหมือน inWater */MW.where=()=>'';MW.preSave=()=>0;MW.vo=()=>false;/* รอบ 319: ถึงจังหวะที่คนในเมืองพูด MW.vo(เรื่อง,ข้อมูล) (ระบบชาวเมืองเขียนทับ) */
 MW.mapOk=w=>!(w&&w.ci);MW.mapName=()=>'';/* รอบ 218: ช่องที่เมนูแผนที่ M ของเกมถาม (ระบบแผนที่ตั้งตัวจริงตอนลงทะเบียน ค่าตั้งต้นเท่าพฤติกรรมรอบ 217) */
 MW.reg=(n,o)=>{try{if(NEED.indexOf(n)<0)throw new Error('ไม่รู้จักระบบ '+n);if(MW.sys[n])throw new Error('ลงทะเบียนซ้ำ '+n);if(o&&o.fail!==undefined)throw new Error('ชื่อช่อง fail เป็นของแกนกลาง '+n);/* B392-08 */const s=Object.assign({},o||{},{name:n,th:TH[n],fail:0});MW.sys[n]=s;
   if(typeof s.init==='function'){try{s.init()}catch(e){s.fail=1;MW.er(n,'ตั้งระบบ',e)}}return s}catch(e){MW.er(n,'ลงทะเบียน',e);return null}};
 const each=(f,a,b)=>{for(const n of NEED){const s=MW.sys[n];if(!s||typeof s[f]!=='function'||(s.inEar&&(f==='enter'||f==='leave')))continue;try{s[f](a,b)}catch(e){MW.er(n,f,e)}}};
 /* รอบ 318 ส่องกล้อง: ระบบที่ลงทะเบียน inEar (ระบบเสียง) เข้าและออกโลกปัจจุบันตามหู ไม่ใช่ตามตัว ปกติหูอยู่ที่ตัวจึงเหมือนเดิมทุกอย่าง aIn = ตอนนี้ระบบเสียงอยู่ในโลกปัจจุบันหรือไม่ */
 const earRun=now=>{const h=EAR.on?EAR.h:MW.inMw;if(h!==MW.aIn){MW.aIn=h;if(!EAR.on)try{const U=window.__AUDIO;if(U&&U.knWorld)U.knWorld(h&&MW.sys.audio&&MW.sys.audio.keep9?MW.sys.audio.keep9():[])}catch(e){MW.er('engine','คืนเสียงของโลกเดิม',e)}/* B393-03 */for(const n of NEED){const s=MW.sys[n],f=h?'enter':'leave';if(s&&s.inEar&&typeof s[f]==='function')try{EAR.at(s[f],MW.zid)}catch(e){MW.er(n,f,e)}}}
   if(EAR.on)for(const n of NEED){const s=MW.sys[n];if(s&&typeof s.ear==='function')try{EAR.at(s.ear,now)}catch(e){MW.er(n,'ear',e)}}};
 /* ทะเบียนตัวกัน */
 MW.rule=(id,w,ok,fix,o)=>{try{o=o||{};if(MW.G.some(r=>r.id===id))throw new Error('รหัสกฎซ้ำ '+id);MW.G.push({id,w,ok,fix:fix||null,s:o.s?1:0,g:+o.g||0,sys:o.sys||'engine',e:o.e||0,bad:0,nf:0,nw:/news/.test(id)?1:0,nq:0,sf:o.sf||0,ft:0})}catch(e){MW.er(o&&o.sys||'engine','กฎ '+id,e)}};
 const eOn=r=>EAR.on&&!!r.e&&(typeof r.e!=='function'||!!r.e());/* รอบ 318 */
 /* รอบ 320 (B320-08): กฎลำดับข่าว F5 (รหัสมีคำว่า news) เรียงเองเงียบๆ ก่อนฟ้อง ข่าวของแต่ละรอบลงคนละจังหวะ เครื่องช้าเรียงครบช้ากว่าเวลาผ่อน 2.5 วินาทีได้ เรียงเกิน 20 ครั้งแปลว่าแย่งกันเรียงไม่จบ จึงฟ้องตามเดิม */
 const good=r=>{try{const ok=()=>!!(eOn(r)?EAR.at(r.ok):r.ok());if(ok())return true;if(r.sf&&r.fix&&MW.started&&Date.now()-r.ft>r.sf){r.ft=Date.now();r.fix();r.nf++;MW.fix++;return ok()}/* รอบ 355 (B355-04): เรื่องที่เกิดเองได้ตอนเล่นปกติ ซ่อมก่อน แล้วฟ้องเมื่อซ่อมไม่หาย หรือกลับมาเป็นอีกภายใน sf มิลลิวินาที */if(!r.nw||!r.fix||!MW.started||r.nq>=20)return false;r.nq++;r.fix();return ok()}catch(e){return false}};
 /* รอบ 277: k K = รันเฉพาะกฎชิ้นที่ k จาก K ชิ้น ใช้กับตัวตรวจตอนเริ่มที่ทำทีละชิ้น ไม่ใส่ = ทุกข้อเหมือนเดิม */
 MW.run=(m,k,K)=>{const now=Date.now(),out=[];for(let i=0;i<MW.G.length;i++){if(K&&i%K!==k)continue;const r=MW.G[i];if(r.s&&m!=='all')continue;if(good(r)){r.bad=0;continue}if(!r.bad)r.bad=now;
   if(m==='all'){out.push(r);continue}if(now-r.bad<r.g)continue;
   if(m==='fix'){if(!r.fix)continue;try{if(eOn(r))EAR.at(r.fix);else r.fix();r.nf++;MW.fix++;MW.note('ซ่อม '+r.w);out.push(r)}catch(e){MW.er(r.sys,'ตัวซ่อม '+r.id,e)}}else out.push(r)}return out};
 /* ลูปเกม: ตรวจการเข้าออกโลกปัจจุบัน แล้วเรียก tick ของทุกระบบ */
 const tick=()=>{if(MW.busy)return;MW.busy=1;try{const now=Date.now();MW.ticks++;MW.tickT=now;let z=null;try{z=MW.zone(S.x,S.y)}catch(e){}const h=!!z,id=z?z.id:'';
   if(h!==MW.inMw){MW.inMw=h;MW.zid=id;each(h?'enter':'leave',id);MW.note(h?'เข้าโลกปัจจุบัน '+id:'ออกจากโลกปัจจุบัน')}
   else if(h&&id!==MW.zid){const o=MW.zid;MW.zid=id;each('zchg',o,id)}
   earRun(now);each('tick',now)}catch(e){MW.er('engine','ลูปเกม',e)}finally{MW.busy=0}};
 MW.tick=tick;
 const loop=()=>{try{if(MW.iv)clearInterval(MW.iv)}catch(e){}MW.busy=0;MW.iv=setInterval(tick,250);tick()};/* เริ่มหรือเริ่มใหม่แล้วทำงานหนึ่งรอบทันที เวลารอบล่าสุดจึงสดตั้งแต่ตอนซ่อม (บทเรียนรอบ 206: เดิมตัวตรวจเบื้องหลังเห็นเวลาเก่าค้างได้อีก 0.25 วินาทีหลังซ่อม) */
 MW.start=()=>{try{if(MW.started)return;MW.started=Date.now();each('start');loop()}catch(e){MW.er('engine','เริ่มระบบ',e)}};
 const chk=()=>{const o=[];try{
   NEED.forEach(n=>{const s=MW.sys[n];if(!s)o.push('โลกปัจจุบัน: ระบบ'+TH[n]+' ไม่ได้ลงทะเบียน');else if(s.fail)o.push('โลกปัจจุบัน: ระบบ'+TH[n]+' ตั้งไม่สำเร็จ')});
   if(MW.started&&!document.hidden&&Date.now()-MW.tickT>5000)o.push('โลกปัจจุบัน: ลูปเกมหยุดทำงาน');
   if(window.__MW!==MW)o.push('โลกปัจจุบัน: แกนกลางถูกแทนที่');
   NEED.forEach(n=>{if((MW.E[n]||0)>10)o.push('โลกปัจจุบัน: ระบบ'+TH[n]+' ผิดพลาดสะสม '+MW.E[n]+' ครั้ง ล่าสุด '+MW.last)});
   MW.run('chk').forEach(r=>o.push('โลกปัจจุบัน: '+r.w))}catch(e){o.push('รอบ 206 ตัวตรวจพัง '+e.message)}return o};
 MW.chk=chk;CHK.push(chk);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   if(MW.started&&!document.hidden&&Date.now()-MW.tickT>5000){loop();MW.fix++;fx.push(['mw206l','เริ่มลูปเกมของโลกปัจจุบันใหม่'])}
   if(window.__MW!==MW){window.__MW=MW;MW.fix++;fx.push(['mw206w','คืนแกนกลางของโลกปัจจุบัน'])}
   MW.run('fix').forEach(r=>fx.push(['mw206_'+r.id,'โลกปัจจุบัน: '+r.w]))}catch(e){MW.er('engine','ตัวซ่อม',e)}});
 /* รอบ 277 (B277-05): ตัวตรวจตอนเริ่มของโลกปัจจุบันแบ่งเป็นชิ้น (โครงทะเบียน กฎ 24 ชิ้น และของแต่ละระบบ) เดิมก้อนเดียวราว 1.1 วินาที หน้าเกมค้าง ตรวจครบทุกข้อเหมือนเดิม */
 {const D=window.__R5DGH=window.__R5DGH||[],pc=f=>D.push(is=>{try{f(is)}catch(e){is.push('รอบ 206 ตัวตรวจตอนเริ่มพัง '+e.message)}});
  pc(is=>{
   NEED.forEach(n=>{if(!MW.sys[n])is.push('โลกปัจจุบัน: ระบบ'+TH[n]+' ไม่ได้ลงทะเบียน')});
   const ids=MW.G.map(r=>r.id);if(new Set(ids).size!==ids.length)is.push('โลกปัจจุบัน: รหัสกฎในทะเบียนตัวกันซ้ำกัน');
   MW.G.forEach(r=>{if(typeof r.ok!=='function'||typeof r.w!=='string'||!r.w)is.push('โลกปัจจุบัน: กฎ '+r.id+' ไม่ครบ')})});
  /* รอบ 328 (B328-01): เดิมตอนเริ่มเกมรันกฎครบทุกข้อรวดเดียวอีกรอบ (MW.start) หน้าเกมค้างซ้ำทันทีที่เข้าเกม 0.3 วินาทีบนคอมพิวเตอร์ 1.2 วินาทีขึ้นไปบนโทรศัพท์ ทั้งที่ตัวตรวจตอนเริ่มทำครบอยู่แล้วทีละชิ้น จึงให้รอบที่แบ่งชิ้นนี้จดผลแทน */
  let b0=[];for(let k=0;k<24;k++)pc(is=>{const b=MW.run('all',k,24);b.forEach(r=>is.push('โลกปัจจุบัน: '+r.w));if(!b0)return;b.forEach(r=>b0.push(r.id));if(k===23){if(b0.length)MW.note('ตัวกันไม่ผ่านตอนเริ่ม '+b0.join(' '));b0=null}});
  NEED.forEach(n=>pc(is=>{const s=MW.sys[n];if(s&&typeof s.dgh==='function'){try{s.dgh(is)}catch(e){MW.er(n,'dgh',e)}}}))}
 MW.reg('engine',{});
 MW.rule('e_loop','ลูปเกมของโลกปัจจุบันทำงาน',()=>!MW.started||!!MW.iv,()=>loop(),{sys:'engine'});
 MW.rule('e_ear','ระบบเสียงของโลกปัจจุบันเข้าออกตรงกับที่หูอยู่ (รอบ 318)',()=>!MW.started||MW.aIn===(EAR.on?EAR.h:MW.inMw),()=>{MW.aIn=!(EAR.on?EAR.h:MW.inMw);earRun(Date.now())},{sys:'engine',g:1500});
 MW.rule('e_tell','ข้อความของชีวิตในเมืองไม่มีค่าเสีย',()=>MW.tellBad===0,null,{sys:'engine'});
 setTimeout(MW.start,0);/* เริ่มหลังตัวเกมทั้งไฟล์ทำงานจบ ทุกระบบลงทะเบียนครบแล้ว */
})()}catch(e){console.error('R206 engine',e);try{bugLog('รอบ 206','แกนกลางโลกปัจจุบันตั้งไม่สำเร็จ '+e)}catch(x){}}
