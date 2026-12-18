/* ===== รอบ 238 ไฟล์ src/modern/systems/trainSystem.js รถไฟฟ้าสายสีคราม (ผู้บงการสั่ง 18 ธ.ค. 2569 14:13 สถานีรถไฟ รถไฟฟ้าวิ่งผ่าน 14:29 รถไฟยาวผ่านนาน รถไฟสั้นผ่านเร็ว 14:34 คิดแบบมนุษย์ ผู้เล่น ชีวิตจริง และการปฏิบัติจริง)
   สาย: 2 สถานี สถานีรื่นรมย์ (เหนือถนนเลียบเมืองกลางย่านรื่นรมย์) กับสถานีแสงตะวัน (กลางย่านแสงตะวัน) ห่างกัน 601 เมตรเท่าระยะจริงระหว่างสองย่าน ผังสถานีอยู่ในตัวสร้างเมือง (districtSystem.js เขต mwr1)
   ลำดับแบบของจริง: ขึ้นบันไดจากทางเท้า ซื้อเหรียญโดยสารที่ตู้ (จ่ายเงินสด) แตะเหรียญที่ประตูกั้นขาเข้า ขึ้นบันไดไปชานชาลา รอหลังประตูกั้นชานชาลา ขบวนจอดประตูเปิดจึงขึ้นได้ ประตูปิดแล้วขึ้นไม่ได้ รถไม่รอคน
     ถึงสถานีปลายทางทุกคนต้องลง ลงบันไดไปชั้นจำหน่ายเหรียญโดยสาร หยอดเหรียญคืนที่ประตูกั้นขาออก แล้วลงบันไดสู่ทางเท้า
   เกมนี้ห้ามมีระบบบัตรทุกชนิด (กฎผู้บงการ 16 พ.ย. 2569) จึงใช้เหรียญโดยสารเที่ยวเดียวแบบที่รถไฟฟ้าใต้ดินของกรุงเทพฯ ใช้จริง และประตูกั้นเป็นแบบแขนหมุน
   ขบวน: 4 ตู้ ยาว 86.6 เมตร (เอกสารผู้ผลิต ดู docs/reports/round238-plan.md ข้อ 5.6) ปัดเป็น 87 ช่อง 2 ขบวนวิ่งวนตามเวลาเซิร์ฟเวอร์ ผู้เล่นทุกเครื่องจึงเห็นขบวนเดียวกันที่จุดเดียวกัน
     หนึ่งรอบ 220 วินาที: จอดรับคน 20 วิ่ง 55 จอดส่งคน 15 กลับขบวน 20 แล้วทำซ้ำอีกฝั่ง ขบวนออกจากแต่ละสถานีทุก 110 วินาที วิ่ง 601 เมตรใน 55 วินาที เร็วสุดราว 59 กิโลเมตรต่อชั่วโมง (ต่ำกว่าเพดาน 80 ของขบวนจริง)
     เวลาที่ขบวนผ่านจุดหนึ่ง = ความยาวขบวนหารด้วยความเร็วตอนนั้น: เสียงขบวนดังเต็มตลอดช่วงที่ตัวขบวนคร่อมผู้ฟัง แล้วเบาลงตามระยะ จึงไม่ใช้ไฟล์เสียงความยาวตายตัว
   ค่าโดยสาร 17 บาท = ค่าโดยสารเริ่มต้นของรถไฟฟ้าสายหลักในกรุงเทพฯ ปี 2569 (17 ถึง 47 บาทตามจำนวนสถานี แหล่งในแผนข้อ 4.1) สายนี้มี 2 สถานีจึงมีราคาเดียว ในเกมไม่ใช้ชื่อกิจการจริง
   ทางออกเมื่อเงินไม่พอ: ทางเดินลอยฟ้าใต้รางเชื่อมสองสถานี เดินได้ไม่เสียเงิน ไม่มีทางตัน / รอบนี้ให้บริการตลอดวัน ยังไม่มีเวลาปิดสถานี (นาฬิกาของโลกปัจจุบันเดินเร็ว 24 เท่า ช่วงปิดของจริงจะกินเวลา 15 นาทีจริงทุกชั่วโมง รอผู้บงการตัดสิน)
   เสียง 8 ไฟล์ เสียงบันทึกจริงจากชุดเสียงที่ผู้บงการส่งมา: หัวขบวนวิ่งเข้ามา (mwrhd) กลางขบวนผ่านข้างตัว (mwrtrn) ท้ายขบวนวิ่งห่างออกไป (mwrtl) ประตูรถเปิดและปิด (mwrdop mwrdcl) ประตูกั้นแขนหมุน (mwrgate) เครื่องอ่านตอนแตะเหรียญ (mwrtap) หยอดเหรียญคืน (mwrslot)
     เลือกตามชื่อไฟล์ แล้วฟังด้วยโมเดลฟังเสียงทีละวินาทีและวัดคลื่นเสียง คัดไฟล์ที่มีเสียงเครื่องยนต์ หวูด เสียงแตก หรือฟังไม่ชัดออก (ผู้บงการสั่ง 18 ธ.ค. 2569 15:08) จ่ายเงินใช้เสียงแบงก์และเหรียญชุดเดิม ยังไม่มีเสียงบันทึกจริงของเสียงประกาศและเสียงเท้าบนบันได จึงบอกด้วยข้อความ
   ช่องเซฟใหม่ 2 ช่อง (ค่าเริ่มต้น 0 เซฟเก่าใช้ได้): rn จำนวนเที่ยว rsp ค่าโดยสารรวม / ของใหม่ในกระเป๋า 1 ชนิด: rtok เหรียญโดยสาร ถือได้ 1 เหรียญ / ไม่เก็บสถานะการนั่งรถในเซฟ: ออกจากเกมกลางทาง กลับมาจะยืนที่ชานชาลาปลายทาง ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist,W1=MW.sys.world;if(!DS||!DS.STN||!DS.ZM||!DS.ZM.mwr1||!W1)throw new Error('ไม่มีตัวสร้างเมือง');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,EC=()=>MW.sys.econ,AUS=()=>MW.sys.audio,AUD=()=>window.__AUDIO;
 const ZR=DS.ZM.mwr1,STN=DS.STN,SA=STN[0],SB=STN[1],LINE=DS.LINE,TK1=DS.TK1,TK2=DS.TK2,TLEN=DS.TLEN;
 const FARE=17,TOK='rtok',TOKN='เหรียญโดยสารรถไฟฟ้า',TOKU='เหรียญ',KMAX=60;
 /* รอบ 240 (ผู้บงการสั่ง 18 ธ.ค. 2569 18:46 เสียงวิ่งผ่านต้องยาว ต้องคิดว่าตัวเองเป็นคน): เวลาเดินรถเท่าของจริงมากขึ้น วิ่ง 601 เมตรใน 75 วินาที (เดิม 55) เร็วสุดราว 43 กิโลเมตรต่อชั่วโมง ขบวนจึงผ่านจุดหนึ่งนานขึ้น
    กลับขบวนหลังสถานีปลายทางใช้ 30 วินาที วิ่งเลยสถานีไป 95 เมตร (เดิม 20 วินาที 140 เมตร เร็วถึง 79 กิโลเมตรต่อชั่วโมง ซึ่งเร็วเกินจริงและฟังเป็นเสียงวิ่งผ่านสั้นๆ ข้างสถานี) หนึ่งรอบ 280 วินาที ขบวนออกจากแต่ละสถานีทุก 140 วินาที */
 const DOCK=20,RUN=75,ARRD=15,TURN=30,CYC=2*(DOCK+RUN+ARRD+TURN),HEAD=CYC/2,OPEN0=2,SHUT=17,AOPEN=1.5,ASHUT=13,TURNX=95;
 const DIST=SB.bx-SA.bx,cen=s=>s.bx+50,oth=s=>s===SA?SB:SA,byK=k=>STN.find(s=>s.k===k)||null,HALF=TLEN/2;
 const SX=W1.X0+300-cen(SA),SY=W1.Y0+297,HGT=12;/* รางอยู่เหนือเกาะกลางถนนเลียบเมือง: คอลัมน์ c ของชั้นสถานี ตรงกับพิกัดโลก SX + c บนถนน (ใช้ได้ทั้งสองย่านเพราะย่านอยู่ติดกัน) สูงจากถนน 12 เมตร */
 const SG=.5,SR9=260,DR9=60,NEAR=40,GP=1.3,SGIN=.2;/* รอบ 240: ได้ยินขบวนไกล 260 ก้าว (เดิม 140) ความดังลดตามระยะช้าลง (ยกกำลัง GP เดิม 1.6) เสียงล้อกระทบรางดังตั้งแต่หัวขบวนเข้ามาใกล้ NEAR ก้าวจนท้ายขบวนห่างออกไป NEAR ก้าว (เดิมเฉพาะตอนตัวขบวนคร่อมผู้ฟัง) SGIN ความดังของเสียงในตู้ (เดิม .35) *//* ความดังสูงสุดของเสียงขบวน ระยะได้ยินขบวน (ก้าว ไกลกว่าเสียงคนและรถยนต์) ระยะได้ยินเสียงประตูรถ */
 /* เสียงของขบวนแยกตามส่วนของขบวน (ผู้บงการสั่ง 18 ธ.ค. 2569 15:05 ต้องมีเสียงเปิดประตู เสียงตรงข้างหน้า ตรงกลาง และตรงท้าย): head หัวขบวนกำลังวิ่งเข้ามา mid ตัวขบวนอยู่ข้างตัวหรือเหนือหัว tail ท้ายขบวนวิ่งห่างออกไป in ในตู้ตอนนั่ง dop ประตูรถเปิด dcl ประตูรถปิด
    ชุดไหนยังไม่มีไฟล์ในตารางเสียง (audioSystem.js GRP9) ส่วนของขบวนใช้ชุด mid แทน (เสียงขบวนเดียวกัน) ส่วนประตูไม่มีเสียง บอกด้วยข้อความ ไม่ใช้เสียงอื่นมาแทน เพิ่มชุดในตารางเสียงแล้วใช้ได้ทันที ไม่ต้องแก้ไฟล์นี้ */
 const SND={mid:'mwrtrn',head:'mwrhd',tail:'mwrtl',in:'mwrin',dop:'mwrdop',dcl:'mwrdcl'};
 const hasG=g=>{try{const A9=MW.sys.audio;return !!(A9&&A9.GRP9&&A9.GRP9[g])}catch(e){return false}};
 const fileOf=r=>{const g=[SND[r],r==='in'?SND.head:'',SND.mid].find(k=>k&&hasG(k));return g?'r_'+g+'_1':''};/* ในตู้ยังไม่มีเสียงของตัวเอง ใช้เสียงหัวขบวน (เสียงครืนทุ้ม) แบบทึบ */
 const TR={on:0,fr:'',to:'',dep:0,arr:0,off:0,row:0,pre:0,n:0,err:0,lock:0,sayT:0,sndT:0,sg:0,sp:0,sk:-1,sd:-1,sr:'',sf:'',op:[-1,-1],dn:0,rec:0,buy:0,in:0,out:0,free:0,brd:0,miss:0,nw:0,tT:0};
 const bad=(w,e)=>{TR.err++;MW.er('train',w,e)};
 const tell=(t,i)=>MW.tell(t,i);
 const srv=()=>{try{const v=+MW.sys.time.sNow();if(Number.isFinite(v)&&v>1e12)return v}catch(e){}return Date.now()};
 const sm=t=>t*t*(3-2*t),dsm=t=>6*t*(1-t);
 /* สถานะของขบวน k ที่เวลา ms: seg ช่วงของรอบ u เวลาในช่วง (วินาที) c คอลัมน์กลางขบวน row แถวของราง v ความเร็ว (ช่องต่อวินาที) dock สถานีที่จอด plat ชานชาลา board จอดรับคน open ประตูเปิด */
 const SEG=[[DOCK,'A',1,1],[RUN],[ARRD,'B',1,0],[TURN],[DOCK,'B',2,1],[RUN],[ARRD,'A',2,0],[TURN]];
 const SEG0=[];{let a=0;SEG.forEach(s=>{SEG0.push(a);a+=s[0]})}
 const stAt=(k,ms)=>{const t=((ms/1000+k*HEAD)%CYC+CYC)%CYC;let i=7;for(let j=0;j<8;j++)if(t<SEG0[j]+SEG[j][0]){i=j;break}const u=t-SEG0[i],d=SEG[i][0],q=u/d,o={k,seg:i,u,c:0,row:0,v:0,dock:null,plat:0,board:0,open:0,left:d-u};
  if(i===0||i===2||i===4||i===6){const s=byK(SEG[i][1]);o.dock=s;o.plat=SEG[i][2];o.board=SEG[i][3];o.c=cen(s);o.row=o.plat===1?TK1:TK2;o.open=o.board?(u>=OPEN0&&u<SHUT?1:0):(u>=AOPEN&&u<ASHUT?1:0)}
  else if(i===1){o.c=cen(SA)+DIST*sm(q);o.v=DIST*dsm(q)/RUN;o.row=TK1}
  else if(i===5){o.c=cen(SB)-DIST*sm(q);o.v=-DIST*dsm(q)/RUN;o.row=TK2}
  else if(i===3){o.c=cen(SB)+TURNX*Math.sin(Math.PI*q);o.v=TURNX*Math.PI*Math.cos(Math.PI*q)/TURN;o.row=q<.5?TK1:TK2}
  else{o.c=cen(SA)-TURNX*Math.sin(Math.PI*q);o.v=-TURNX*Math.PI*Math.cos(Math.PI*q)/TURN;o.row=q<.5?TK2:TK1}
  return o};
 /* ขบวนที่จอดรับคนที่สถานี s ตอนนี้ (ไม่มีคืน null) และเวลารอขบวนถัดไปเปิดประตูที่สถานี s (วินาที) */
 const docked=(s,ms)=>{for(let k=0;k<2;k++){const q=stAt(k,ms);if(q.dock===s&&q.board)return q}return null};
 const waitS=(s,ms)=>{const b=s===SA?SEG0[0]:SEG0[4];let m=1e9;for(let k=0;k<2;k++){const t=((ms/1000+k*HEAD)%CYC+CYC)%CYC;const w=(((b+OPEN0-t)%CYC)+CYC)%CYC;if(w<m)m=w}return Math.max(1,Math.ceil(m))};
 const secTxt=n=>{n=Math.max(1,Math.round(n));return n>=60?Math.floor(n/60)+' นาที'+(n%60?' '+(n%60)+' วินาที':''):n+' วินาที'};
 /* ---------- เหรียญโดยสารในกระเป๋า ---------- */
 const tokReg=()=>{try{const ST=STM();if(!ST||!ST.MWI)return 0;const m=ST.MWI[TOK];if(!m||m.n!==TOKN||m.u!==TOKU||m.mx!==1){ST.MWI[TOK]={n:TOKN,u:TOKU,mx:1};return 1}}catch(e){bad('ลงทะเบียนเหรียญโดยสาร',e)}return 0};
 const tokOk=()=>{try{const ST=STM();if(!ST||!ST.MWI)return true;const m=ST.MWI[TOK];return !!m&&m.n===TOKN&&m.u===TOKU&&m.mx===1}catch(e){return false}};
 const tokN=()=>{try{const ST=STM();if(!ST||!ST.has())return 0;return ((ST.get('bag')||{})[TOK])|0}catch(e){return 0}};
 const cashNow=()=>{try{const t=EC().cashTxt();return t?'เหลือ'+t:''}catch(e){return ''}};
 const busy=()=>{try{const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return 'เจ้านั่งอยู่ในรถยนต์ ลงจากรถก่อนจึงขึ้นบันไดได้';const B9=MW.sys.bike;if(B9&&B9.on&&B9.on())return 'เจ้าขี่รถมอเตอร์ไซค์อยู่ จอดและลงจากรถก่อนจึงขึ้นบันไดได้';const P9=MW.sys.phone;if(P9&&P9.rideBusy&&P9.rideBusy())return 'เจ้าเรียกวินมอเตอร์ไซค์ไว้ ให้เที่ยวนั้นจบหรือยกเลิกก่อนจึงขึ้นสถานีได้'}catch(e){}return ''};
 const near=w=>!!w&&Math.max(Math.abs(S.x-w.x),Math.abs(S.y-w.y))<=2;
 const locked=()=>{if(Date.now()<TR.lock){tell('รอสักครู่ ขั้นตอนก่อนหน้ายังไม่เสร็จ',1);return true}return false};
 const fx=(g,dl)=>{try{const A9=AUS();return A9&&A9.fx?!!A9.fx(g,dl||0):false}catch(e){return false}};
 const durOf=g=>{try{const U=AUD(),d=U&&U.KN&&U.KN.dur?+U.KN.dur['r_'+g+'_1']:0;return d>0&&d<6?d:0}catch(e){return 0}};
 /* ---------- บันไดระหว่างทางเท้ากับชั้นจำหน่ายเหรียญโดยสาร ---------- */
 const HOW='วิธีนั่ง'+LINE+' ซื้อเหรียญโดยสารที่ตู้จำหน่ายเหรียญโดยสาร ราคา '+FARE+' บาท จ่ายเงินสด ถือเหรียญไปที่ประตูกั้นขาเข้า กด Enter เพื่อแตะเหรียญแล้วเดินผ่าน ขึ้นบันไดไปชานชาลาที่ขบวนไปสถานีปลายทางจอด กด Tab หาประตูขึ้นรถไฟฟ้า ยืนรอที่ประตู เมื่อขบวนจอดและประตูเปิดแล้วกด Enter เพื่อขึ้นรถ ขบวนออกทุก '+secTxt(HEAD)+' วิ่งถึงสถานีถัดไปใน '+RUN+' วินาที ถึงแล้วเกมพาลงจากรถเอง ลงบันไดไปประตูกั้นขาออก กด Enter เพื่อหยอดเหรียญคืนแล้วเดินออก ถ้าไม่อยากเสียเงิน เดินทางเดินลอยฟ้าไปอีกสถานีได้ ระยะทาง 500 ก้าว';
 const PSRC='ค่าโดยสาร '+FARE+' บาท ตั้งจากค่าโดยสารเริ่มต้นของรถไฟฟ้าสายหลักในกรุงเทพมหานคร ปี 2569 ซึ่งคิด 17 ถึง 47 บาทตามจำนวนสถานี สายนี้มี 2 สถานีจึงมีราคาเดียว ขบวนรถยาว 4 ตู้ 87 เมตร วิ่งระหว่างสองสถานีซึ่งห่างกัน 601 เมตรใน '+RUN+' วินาที ความเร็วสูงสุดราว '+Math.round(DIST*1.5/RUN*3.6)+' กิโลเมตรต่อชั่วโมง';
 const up=w=>{try{const s=byK(w&&w.rk);if(!s)return;const b=busy();if(b)return tell(b,1);if(locked())return;const g=s.g,p=w.ex===2?g.up2:g.up1;
   if(!DS.mvTo(ZR.X0+p[0],ZR.Y0+p[1]))return tell('ขึ้นบันไดไม่สำเร็จ ลองใหม่อีกครั้ง',1);TR.lock=Date.now()+600;
   tell('เจ้าเดินขึ้นบันไดจากทางเท้า ถึงชั้นจำหน่ายเหรียญโดยสาร สถานี'+s.n+' '+LINE+' อยู่ที่โถงด้านนอกประตูกั้น กด Tab หาตู้จำหน่ายเหรียญโดยสาร ประตูกั้นขาเข้า บันไดลง และทางเดินลอยฟ้าไปสถานี'+oth(s).n+' ค่าโดยสาร '+FARE+' บาท',1)}catch(e){bad('ขึ้นบันไดสถานี',e)}};
 const down=w=>{try{const s=byK(w&&w.rk);if(!s)return;if(locked())return;const z=DS.ZM[s.zs],X0=z?z.X0:W1.X0,Y0=z?z.Y0:W1.Y0,p=w.ex===2?s.a2:s.a1;
   if(!DS.mvTo(X0+p[0],Y0+p[1]))return tell('ลงบันไดไม่สำเร็จ ลองใหม่อีกครั้ง',1);TR.lock=Date.now()+600;
   tell('เจ้าเดินลงบันไดทางออก '+(w.ex===2?2:1)+' ถึงทางเท้าฝั่ง'+(w.ex===2?'ใต้':'เหนือ')+'ของถนนเลียบเมือง '+s.zn+' กด R ฟังว่ายืนอยู่ตรงไหน',1)}catch(e){bad('ลงบันไดสถานี',e)}};
 /* ---------- ตู้จำหน่ายเหรียญโดยสาร ---------- */
 const buy=s=>{try{const ST=STM(),E=EC();if(!ST||!ST.has()||!E){tell('ตู้จำหน่ายเหรียญโดยสารขัดข้อง ลองใหม่อีกครั้ง',1);return false}if(locked())return false;
   if(tokN()>=1){tell('เจ้ามี'+TOKN+'อยู่แล้ว 1 '+TOKU+' ใช้เหรียญนี้ที่ประตูกั้นขาเข้าก่อน ตู้ขายให้ครั้งละ 1 '+TOKU,1);return false}
   const bg=ST.get('bag')||{};if(!(TOK in bg)&&Object.keys(bg).length>=Math.min(KMAX,ST.BN||KMAX)){tell('กระเป๋าของเจ้าใส่ของได้ไม่เกิน '+Math.min(KMAX,ST.BN||KMAX)+' ชนิด ตอนนี้ครบแล้ว กินหรือใช้ของเดิมให้หมดสักชนิดก่อน',1);return false}
   const c=E.cash();if(c===null||c<FARE){tell('เงินสดไม่พอ '+TOKN+'ราคา '+FARE+' บาท เจ้ามี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(FARE-(c||0))+' บาท เดินทางเดินลอยฟ้าไปสถานี'+oth(s).n+'ได้โดยไม่เสียเงิน',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=FARE)||((d.bag[TOK]|0)>=1))return false;d.cash-=FARE;d.bag[TOK]=1;d.rsp=Math.min(1e12,(Number.isInteger(d.rsp)?d.rsp:0)+FARE)},true);
   if(!ok){tell('ซื้อไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   let t=0;try{const A9=AUS();t=A9&&A9.cash?+A9.cash(FARE,0)||0:0}catch(e){}TR.buy++;TR.lock=Date.now()+Math.min(3500,Math.round(t*1000)+200);
   tell('เจ้าหยอดเงิน '+FARE+' บาทที่ตู้ ตู้ปล่อย'+TOKN+'ลงช่องรับ 1 '+TOKU+' ไปสถานี'+oth(s).n+' '+cashNow()+' ถือเหรียญไปที่ประตูกั้นขาเข้า แล้วกด Enter',1);return true}catch(e){bad('ซื้อเหรียญโดยสาร',e);return false}};
 const machine=w=>{try{const s=byK(w&&w.rk);if(!s)return;
   menu('ตู้จำหน่ายเหรียญโดยสาร สถานี'+s.n,[{t:'ซื้อ'+TOKN+'ไปสถานี'+oth(s).n+' ราคา '+FARE+' บาท',a:'buy'},{t:'ฟังว่าขบวนถัดไปออกเมื่อไร',a:'next'},{t:'ฟังวิธีนั่งรถไฟฟ้า',a:'how'},{t:'ฟังที่มาของค่าโดยสาร',a:'src'},{t:'ปิดเมนู',a:'x'}],
    {mw:'rtm',ent:x=>{if(!x)return;if(x.a==='how')return say(HOW,1);if(x.a==='src')return say(PSRC,1);if(x.a==='next')return say(nextTxt(s),1);mode='play';mn=null;if(x.a==='buy'){if(!near(w))return tell('เจ้าเดินออกห่างจากตู้แล้ว กลับมายืนหน้าตู้ก่อนจึงซื้อได้',1);buy(s)}else tell('ปิดเมนู')}})}catch(e){bad('ตู้จำหน่ายเหรียญโดยสาร',e)}};
 const nextTxt=s=>{const ms=srv(),q=docked(s,ms);if(q&&q.open)return 'ขบวนไปสถานี'+oth(s).n+'จอดอยู่ที่ชานชาลา '+s.g.brd+' ประตูเปิดอยู่ จะปิดในอีก '+secTxt(SHUT-q.u);return 'ขบวนถัดไปไปสถานี'+oth(s).n+' จะเปิดประตูที่ชานชาลา '+s.g.brd+' ในอีก '+secTxt(waitS(s,ms))};
 /* ---------- ประตูกั้นแขนหมุน ---------- */
 const gateIn=w=>{try{const s=byK(w&&w.rk);if(!s)return;if(locked())return;if(DS.paidAt(S.x,S.y))return tell('เจ้าอยู่ด้านในประตูกั้นแล้ว',1);
   if(tokN()<1){TR.miss++;return tell('ประตูกั้นไม่เปิด เจ้าไม่มี'+TOKN+' ซื้อที่ตู้จำหน่ายเหรียญโดยสารในโถงนี้ ราคา '+FARE+' บาท กด Tab หาตู้',1)}
   const g=s.g,d=durOf('mwrtap');fx('mwrtap',0);fx('mwrgate',d>0?d+.05:.4);
   if(!DS.mvTo(ZR.X0+g.gp[0],ZR.Y0+g.gp[1]))return tell('ผ่านประตูกั้นไม่สำเร็จ ลองใหม่อีกครั้ง',1);TR.in++;TR.lock=Date.now()+Math.round((d>0?d:.4)*1000)+700;
   tell('เจ้าแตะ'+TOKN+'ที่เครื่องอ่าน แขนหมุนปลดล็อก เจ้าเดินผ่านประตูกั้นเข้ามาด้านใน เก็บเหรียญไว้ใช้ตอนออก ขบวนไปสถานี'+oth(s).n+'จอดที่ชานชาลา '+g.brd+' บันไดขึ้นชานชาลา '+g.brd+' อยู่ทาง'+(g.brd===1?'เหนือ':'ใต้')+' กด Tab หาบันไดขึ้นชานชาลา ขึ้นไปแล้วกด Tab หาประตูขึ้นรถไฟฟ้า '+nextTxt(s),1)}catch(e){bad('ประตูกั้นขาเข้า',e)}};
 const gateOut=w=>{try{const s=byK(w&&w.rk);if(!s)return;if(locked())return;if(!DS.paidAt(S.x,S.y))return tell('เจ้าอยู่ด้านนอกประตูกั้นแล้ว',1);
   const ST=STM(),g=s.g;let msg='';
   if(tokN()>=1){const ok=ST.tx(d=>{if(!((d.bag[TOK]|0)>=1))return false;d.bag[TOK]=(d.bag[TOK]|0)-1;if(d.bag[TOK]<=0)delete d.bag[TOK]},true);if(!ok)return tell('หยอดเหรียญไม่สำเร็จ ลองใหม่อีกครั้ง',1);
    const d=durOf('mwrslot');fx('mwrslot',0);fx('mwrgate',d>0?d+.05:.4);TR.lock=Date.now()+Math.round((d>0?d:.4)*1000)+700;msg='เจ้าหยอด'+TOKN+'คืนลงช่องของประตูกั้น แขนหมุนปลดล็อก เจ้าเดินผ่านออกมาที่โถงด้านนอก'}
   else{/* อยู่ด้านในโดยไม่มีเหรียญ (เหรียญหายหรือข้อมูลผิด): ของจริงพนักงานเก็บค่าโดยสารแล้วเปิดให้ออก ห้ามมีทางตัน */const E=EC(),c=E?E.cash():null;let paid=0;
    if(c!==null&&c>=FARE)paid=ST.tx(d=>{if(!(d.cash>=FARE))return false;d.cash-=FARE;d.rsp=Math.min(1e12,(Number.isInteger(d.rsp)?d.rsp:0)+FARE)},true)?1:0;
    fx('mwrgate',0);TR.free++;TR.lock=Date.now()+900;msg='เจ้าไม่มี'+TOKN+' พนักงานสถานีมาตรวจ '+(paid?'เก็บค่าโดยสาร '+FARE+' บาท แล้ว':'เห็นว่าเจ้าไม่มีเงินพอ จึง')+'เปิดประตูกั้นให้เจ้าเดินออกมาที่โถงด้านนอก'}
   if(!DS.mvTo(ZR.X0+g.gu[0],ZR.Y0+g.gu[1]))return tell('ผ่านประตูกั้นไม่สำเร็จ ลองใหม่อีกครั้ง',1);TR.out++;
   tell(msg+' สถานี'+s.n+' บันไดลงถนนและทางเดินลอยฟ้าอยู่ในโถงนี้ กด Tab เลือก',1)}catch(e){bad('ประตูกั้นขาออก',e)}};
 /* ---------- ขึ้นรถ นั่งรถ ลงรถ ---------- */
 const board=w=>{try{const s=byK(w&&w.rk);if(!s)return;if(TR.on)return;if(locked())return;const ms=srv(),q=docked(s,ms),d=oth(s);
   if(!q)return tell('ยังไม่มีขบวนจอด ประตูกั้นชานชาลาปิดอยู่ '+nextTxt(s)+' ยืนรอที่นี่ได้',1);
   if(!q.open)return tell(q.u<OPEN0?'ขบวนไปสถานี'+d.n+'เพิ่งจอด ประตูกำลังจะเปิด กด Enter อีกครั้ง':'ประตูปิดแล้ว ขบวนนี้กำลังจะออก รอขบวนถัดไป อีก '+secTxt(waitS(s,ms)),1);
   const off=Math.max(-HALF+2,Math.min(HALF-2,(w.x-ZR.X0)-cen(s)));
   Object.assign(TR,{on:1,fr:s.k,to:d.k,dep:ms+Math.round((DOCK-q.u)*1000),off,row:q.row,pre:0,sayT:0});TR.arr=TR.dep+RUN*1000;TR.brd++;
   DS.mvTo(ZR.X0+cen(s)+off,ZR.Y0+TR.row);
   tell('เจ้าก้าวเข้าตู้รถไฟฟ้า ขบวนไปสถานี'+d.n+' ประตูจะปิดในอีก '+secTxt(SHUT-q.u)+' แล้วรถออก ยืนจับราวไว้ ถ้าจะลงก่อนประตูปิด กด Esc',1)}catch(e){bad('ขึ้นรถไฟฟ้า',e)}};
 const platY=p=>p===1?6:26;
 const alight=(s,plat,msg)=>{const g=s.g,x=Math.max(g.pf[0]+1,Math.min(g.pf[1]-1,cen(s)+Math.round(TR.off||0)));TR.on=0;TR.pre=0;DS.mvTo(ZR.X0+x,ZR.Y0+platY(plat));if(msg)tell(msg,1)};
 const stepOff=()=>{const s=byK(TR.fr);if(!s){TR.on=0;return}alight(s,s.g.brd,'เจ้าก้าวออกจากรถกลับมายืนบนชานชาลา '+s.g.brd+' สถานี'+s.n)};
 const arrive=()=>{const d=byK(TR.to);if(!d){TR.on=0;return}const g=d.g;TR.n++;
  try{const ST=STM();if(ST&&ST.has())ST.tx(q=>{q.rn=Math.min(1e9,(Number.isInteger(q.rn)?q.rn:0)+1)},true)}catch(e){bad('บันทึกจำนวนเที่ยว',e)}
  alight(d,g.arv,'ถึงสถานี'+d.n+' สถานีปลายทาง ประตูเปิด เจ้าก้าวออกจากรถมายืนบนชานชาลา '+g.arv+' บันไดลงชั้นจำหน่ายเหรียญโดยสารอยู่ทาง'+(g.arv===1?'ใต้':'เหนือ')+' กด Tab หาบันไดลง ลงไปแล้วกด Tab หาประตูกั้นขาออก')};
 const rideTxt=()=>{const ms=srv(),d=byK(TR.to);if(!d)return '';if(ms<TR.dep)return 'เจ้ายืนอยู่ในตู้รถไฟฟ้า รถจะออกไปสถานี'+d.n+'ในอีก '+secTxt((TR.dep-ms)/1000);return 'เจ้ายืนอยู่ในตู้รถไฟฟ้า กำลังวิ่งไปสถานี'+d.n+' ถึงในอีก '+secTxt(Math.max(1,(TR.arr-ms)/1000))};
 const whereTxt=()=>TR.on?rideTxt()+' '+LINE:'';
 const rideTick=()=>{if(!TR.on)return;const ms=srv(),s=byK(TR.fr),d=byK(TR.to);if(!s||!d||DS.here()!==ZR){TR.on=0;return}
  if(ms>=TR.arr+AOPEN*1000)return arrive();
  if(ms<TR.dep){if(!TR.pre&&ms>=TR.dep-(DOCK-SHUT)*1000){TR.pre=1;tell('ประตูรถไฟฟ้าปิดแล้ว รถกำลังจะออกไปสถานี'+d.n)}return}
  const q=Math.min(1,(ms-TR.dep)/(RUN*1000)),dir=d.bx>s.bx?1:-1,c=cen(s)+dir*DIST*sm(q)+TR.off;DS.mvTo(ZR.X0+Math.round(c),ZR.Y0+TR.row,1);
  if(TR.pre<2&&q>=.72){TR.pre=2;tell('สถานีต่อไป สถานี'+d.n+' สถานีปลายทาง ผู้โดยสารทุกคนลงที่สถานีนี้')}};
 /* ออกจากเกมหรือหน้าเกมถูกโหลดใหม่ระหว่างนั่งรถ: กลับมาจะยืนบนรางโดยไม่ได้นั่งรถ ให้ถือว่ารถถึงปลายทางของรางนั้นแล้ว (ราง 1 ไปสถานีแสงตะวัน ราง 2 ไปสถานีรื่นรมย์) */
 const onTrack=()=>{if(TR.on||DS.here()!==ZR)return 0;const t=S.y-ZR.Y0;return Math.abs(t-TK1)<=1?1:Math.abs(t-TK2)<=1?2:0};
 const recover=()=>{const r=onTrack();if(!r)return false;const d=r===1?SB:SA;TR.off=0;TR.rec++;alight(d,d.g.arv,'รถไฟฟ้าถึงสถานี'+d.n+'แล้ว เจ้าก้าวออกจากรถมายืนบนชานชาลา '+d.g.arv);return true};
 /* ตัวรับปุ่มระหว่างอยู่ในรถ (ตัวกั้นคำสั่งของร่างคนธรรมดาเรียก): เดินไม่ได้ Esc หรือ Enter ลงได้เฉพาะก่อนประตูปิด */
 const MOVE={fwd:1,back:1,left:1,right:1,go:1,enter:1,esc:1};
 const key=a=>{try{if(!TR.on||!MOVE[a])return false;const ms=srv();
   if((a==='esc'||a==='enter')&&ms<TR.dep-(DOCK-SHUT)*1000){stepOff();return true}
   const now=Date.now();if(now-TR.sayT>2500){TR.sayT=now;tell(rideTxt()+(ms<TR.dep-(DOCK-SHUT)*1000?' กด Esc ถ้าจะลง':' ประตูปิดแล้ว ลงได้เมื่อถึงสถานี'),1)}return true}catch(e){bad('ปุ่มตอนอยู่ในรถไฟฟ้า',e);return false}};
 /* ---------- เสียงขบวนวิ่ง: ลูปเดียว ดังตามระยะจากตัวขบวนทั้งขบวน (ไม่ใช่จุดเดียว) และตามความเร็ว ผู้ฟังบนชั้นสถานี บนทางเดินลอยฟ้า และบนถนนใต้ราง ได้ยินขบวนวิ่งผ่าน ---------- */
 const lis=()=>{const z=DS.here();if(z===ZR)return{c:S.x-ZR.X0,t:S.y-ZR.Y0,h:0};const mz=MW.zone(S.x,S.y);if(!mz||(mz.id!==W1.ZID&&mz.id!=='mw2'))return null;return{c:S.x-SX,t:null,h:HGT,dy:S.y-SY}};
 /* รอบ 240: ขอเสียงของขบวนทุกช่วง (หัว กลาง ท้าย ในตู้) ไว้ล่วงหน้าตอนอยู่ในที่ที่ได้ยินขบวน เดิมขอทีละไฟล์ตอนถึงช่วงนั้น ครั้งแรกที่ขบวนผ่านเสียงจึงขาดเป็นช่วงระหว่างรอถอดไฟล์ */
 const preload=U=>{try{if(!U||!U.KN||!U.knWant)return 0;let n=0;['head','mid','tail','in'].forEach(r=>{const F0=fileOf(r);if(F0&&U.KN.url[F0]&&!U.KN.buf[F0]){U.knWant(F0,1);n++}});return n}catch(e){return 0}};
 /* รอบ 240: ตัวคูณเสียงข้างนอกตอนอยู่ในตู้ (ระบบแผนที่ใช้กับลูปบรรยากาศประจำเขต) ไม่ได้นั่งรถ 1 / ยืนในตู้ตอนประตูยังเปิด .5 / ประตูปิดแล้ว .05 ตู้ปรับอากาศปิดสนิท เสียงถนนข้างล่างแทบไม่เข้า */
 const cabF=()=>{try{return TR.on?.05:1}catch(e){return 1}};/* รอบ 242 (ผู้บงการสั่ง 19 ธ.ค. 2569 02:51): เข้าไปในตู้แล้ว แม้ประตูยังไม่ปิด เสียงข้างนอกต้องหายไป จึงเหลือ .05 ตลอดเวลาที่อยู่ในตู้ (เดิมประตูเปิด .5) */
 const sndOff=()=>{try{if(TR.sg>0&&typeof HOOK!=='undefined'&&typeof HOOK.bedSet==='function')HOOK.bedSet('mwrt',null,0)}catch(e){}TR.sg=0;TR.sk=-1;TR.sd=-1;TR.sr='';TR.sf=''};
 const gainAt=(q,L)=>{const dx=Math.max(0,Math.abs(L.c-q.c)-HALF),dy=L.t===null?L.dy:L.t-q.row,d=Math.hypot(dx,dy,L.h),sp=Math.min(1,Math.abs(q.v)/8);const ah=(L.c-q.c)*(q.v<0?-1:1);/* ผู้ฟังอยู่หน้าขบวน (บวก) หรือหลังขบวน (ลบ) ตามทิศที่ขบวนวิ่ง */return{d,g:d<SR9?Math.pow(1-d/SR9,GP)*sp:0,dx:q.c-L.c,dy:L.t===null?-L.dy:q.row-L.t,r:ah>HALF+NEAR?'head':ah<-(HALF+NEAR)?'tail':'mid'}};
 const sndTick=now=>{try{if(now-TR.sndT<250)return;TR.sndT=now;if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function')return;
   if(!MW.inMw||typeof ambOn==='undefined'||!ambOn||document.hidden)return sndOff();const U=AUD();if(!U||!U.KN)return sndOff();
   const ms=srv();doorTick(ms);
   if(TR.on||lis())preload(U);
   if(TR.on){const F=fileOf('in');if(!F||!U.KN.url[F])return sndOff();const q=Math.min(1,Math.max(0,(ms-TR.dep)/(RUN*1000))),v=ms<TR.dep?0:DIST*dsm(q)/RUN,g=SGIN*Math.min(1,v/8)*(U.med?U.med():1);if(!(g>.003))return sndOff();if(!U.KN.buf[F]){if(U.knWant)U.knWant(F,1);return}HOOK.bedSet('mwrt',F,g,0,hasG(SND.in)?20000:1100,1,.5);/* ยังไม่มีเสียงในตู้ของตัวเอง ใช้เสียงขบวนเดียวกันแบบทึบ (ฟังจากในตู้) */TR.sg=g;TR.sk=9;TR.sd=0;TR.sr='in';TR.sf=F;return}
   const L=lis();if(!L)return sndOff();let best=null,bk=-1;for(let k=0;k<2;k++){const r=gainAt(stAt(k,ms),L);if(!best||r.g>best.g){best=r;bk=k}}
   let f=1;try{f=typeof MW.ambF==='function'?+MW.ambF():1}catch(e){f=1}if(!(f>=0&&f<=1))f=1;
   const F=fileOf(best.r),g=SG*best.g*(L.h?.6:1)*(f<1?0:1)*(U.med?U.med():1);/* รอบ 240 (ผู้บงการสั่ง 18 ธ.ค. 2569 18:46 อยู่ในห้องต้องเงียบ): อยู่ในอาคาร (ร้าน คอนโด บ้าน ร้านกาแฟ) ไม่ได้ยินเสียงขบวน เดิมลอดเข้ามา 15 เปอร์เซ็นต์ */if(!F||!U.KN.url[F]||!(g>.003))return sndOff();if(!U.KN.buf[F]){if(U.knWant)U.knWant(F,1);return}
   let pan=0;const q=Math.hypot(best.dx,best.dy);if(q>.5){const fx0=DX[S.f],fy0=DY[S.f],fl=Math.hypot(fx0,fy0)||1;pan=(best.dx*-(fy0/fl)+best.dy*(fx0/fl))/q*.8*Math.min(1,q/6);if(!Number.isFinite(pan))pan=0;pan=Math.max(-.8,Math.min(.8,pan))}
   HOOK.bedSet('mwrt',F,g,pan,L.h||f<1?2500:20000,1,.4);TR.sg=g;TR.sk=bk;TR.sd=best.d;TR.sr=best.r;TR.sf=F}catch(e){bad('เสียงขบวนรถไฟฟ้า',e)}};
 /* เสียงประตูรถตอนเปิดและปิด: ดังจากจุดของขบวนที่ใกล้ผู้ฟังที่สุด ได้ยินในระยะ DR9 ก้าวบนชั้นสถานี คนในตู้ได้ยินเต็ม ยังไม่มีไฟล์ก็ไม่มีเสียง */
 const doorTick=ms=>{for(let k=0;k<2;k++){const q=stAt(k,ms),o=q.dock&&q.open?1:0,p=TR.op[k];if(p===o)continue;TR.op[k]=o;if(p<0||!q.dock)continue;const g=o?SND.dop:SND.dcl;if(!hasG(g))continue;
   try{const A9=AUS();if(TR.on&&q.row===TR.row&&Math.abs(q.c+TR.off-(S.x-ZR.X0))<3){if(A9.fx(g,0))TR.dn++;continue}if(DS.here()!==ZR)continue;
    const x=ZR.X0+Math.round(Math.max(q.c-HALF,Math.min(q.c+HALF,S.x-ZR.X0))),y=ZR.Y0+(q.row===TK1?5:27);if(Math.hypot(S.x-x,S.y-y)<=DR9&&A9.fxAt(g,x,y,DR9,.6))TR.dn++}catch(e){bad('เสียงประตูรถไฟฟ้า',e)}}};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 238 ---------- */
 const H238='รอบ 238: ย่านแสงตะวัน และ'+LINE+' 2 สถานี';
 const NB238=['กรุงเทพมหานครมีย่านที่สองแล้ว ชื่อย่าน'+DS.SUN+' อยู่ทางตะวันออกของย่าน'+DS.RUEN+' กว้างยาวด้านละ 601 ก้าว มีถนน'+DS.SUN+' ซอย'+DS.SUN+' 1 ถึง 4 บ้านเดี่ยว 112 หลัง ตึกแถว 118 ห้อง ลานหน้าสถานี และสวนหย่อม ช่วงแรกนี้เดินสำรวจได้ทั้งย่าน บ้านและตึกแถวยังไม่มีผู้เช่า ร้าน งาน และรถของย่านนี้จะเปิดในรอบถัดไป',
  LINE+'เปิดแล้ว มี 2 สถานี สถานี'+DS.RUEN+'อยู่เหนือถนนเลียบเมืองกลางย่าน'+DS.RUEN+' สถานี'+DS.SUN+'อยู่กลางย่าน'+DS.SUN+' บันไดขึ้นสถานี'+DS.RUEN+'อยู่บนทางเท้าของถนนเลียบเมือง 2 ฝั่ง ทางออก 1 ฝั่งเหนือ ทางตะวันตกของประตูหมู่บ้าน ทางออก 2 ฝั่งใต้ ระหว่างลานประตูมิติกับร้านสะดวกซื้อ กด M แล้วเลือก บันไดขึ้นสถานีรถไฟฟ้า',
  HOW,
  'รถไม่รอคน ประตูเปิดอยู่ 15 วินาที ประตูปิดแล้วขึ้นไม่ได้ ต้องรอขบวนถัดไป ระหว่างรถวิ่งเดินไม่ได้และลงกลางทางไม่ได้ กด R ฟังว่าเหลืออีกกี่วินาทีถึงสถานี ถ้าออกจากเกมระหว่างนั่งรถ กลับเข้ามาจะยืนอยู่ที่ชานชาลาของสถานีปลายทาง',
  'ทางเดินลอยฟ้าใต้รางรถไฟฟ้าเชื่อมสองสถานี ยาว 500 ก้าว เดินได้ตลอดเวลาโดยไม่เสียเงิน เข้าได้จากโถงด้านนอกประตูกั้นของทั้งสองสถานี คนที่เงินไม่พอค่าโดยสารจึงกลับย่านเดิมได้เสมอ กด R ระหว่างเดิน เกมบอกว่าเหลืออีกกี่ก้าวถึงแต่ละสถานี',
  'เสียงขบวนรถไฟฟ้าได้ยินไกล '+SR9+' ก้าว ทั้งบนสถานี บนทางเดินลอยฟ้า และบนถนนเลียบเมืองใต้ราง ขบวนยาว 87 เมตร เสียงดังเต็มตลอดช่วงที่ตัวขบวนผ่านเหนือหรือข้างตัวเจ้า แล้วค่อยเบาลงตามระยะ ขบวนที่จอดอยู่ไม่มีเสียงวิ่ง',
  PSRC,
  'เสียงของขบวนมี 3 ช่วง หัวขบวนตอนวิ่งเข้ามา กลางขบวนตอนผ่านข้างตัวมีเสียงล้อกระทบราง และท้ายขบวนตอนวิ่งห่างออกไป ประตูรถมีเสียงเปิดและปิด ประตูกั้นแขนหมุน เครื่องอ่านตอนแตะเหรียญ และการหยอดเหรียญคืน มีเสียงของตัวเอง ทั้งหมดเป็นเสียงบันทึกจริง ยังไม่มีเสียงบันทึกจริงของเสียงประกาศและเสียงเท้าบนบันได จึงยังบอกด้วยข้อความ ระบบที่อยู่ในย่าน'+DS.RUEN+' คือวินมอเตอร์ไซค์ แอปไรเดอร์ งาน และรถเช่า ใช้ได้เฉพาะในย่าน'+DS.RUEN+' ออกจากย่านแล้วงานที่ทำค้างจะจบลง',
  'ปรับปรุงเมื่อ 18 ธันวาคม 2569 ขบวนวิ่งช้าลงให้ใกล้ของจริง วิ่งถึงสถานีถัดไปใน '+RUN+' วินาที ขบวนออกทุก '+secTxt(HEAD)+' เสียงขบวนได้ยินไกลขึ้นและวิ่งผ่านนานขึ้น ได้ยินตั้งแต่ขบวนยังอยู่ไกล ดังขึ้นจนผ่านตัว แล้วค่อยห่างออกไป อยู่ในร้าน ในห้อง หรือในอาคาร ไม่ได้ยินเสียงขบวน ตอนนั่งอยู่ในตู้ ประตูปิดแล้วเสียงข้างนอกเงียบลง ปุ่ม Tab บนสถานีเจอเฉพาะของในชั้นที่ยืนอยู่ มีจุดบันไดขึ้นชานชาลาและบันไดลงให้เลือก เมนูแผนที่ M เจอเฉพาะของสถานีที่ยืนอยู่กับปลายทางเดินลอยฟ้า ไม่เจอของอีกสถานี',
  'ประกาศโดย รักษ์ขนม'];
 const TT238='ย่านแสงตะวันและรถไฟฟ้า รอบ 238',GD238=NB238.slice(0,NB238.length-1);
 const old238=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<238};
 const nPut238=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r234'))return 0;/* รอข่าวรอบ 234 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const o=NEWS.find(n=>n&&n.gd==='r238'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old238(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-18',c:[C_MAP,C_ITEM],gd:'r238',h:H238,b:NB238.slice()});return 1}catch(e){bad('ข่าวรอบ 238',e)}return 0};
 const newsOk238=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r238');return !!n&&!NEWS.some(x=>x&&x!==n&&(old238(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen238=()=>{try{menu('คู่มือ '+TT238,GD238.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rtguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 238',e)}};
 const gPut238=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r238!==gOpen238){G0.r238=gOpen238;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT238);if(!e){G.push([TT238,GD238.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD238.length||e[1].some((t,i)=>t!==GD238[i])){e[1]=GD238.slice();f++}}}catch(e){}return f};
 /* ---------- จุดที่กด Enter ได้ ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const HND={mwrup:up,mwrdn:down,mwrtm:machine,mwrgi:gateIn,mwrgo:gateOut,mwrbd:board};
 const DO={mwrup:'ขึ้นบันไดไปสถานีรถไฟฟ้า',mwrdn:'ลงบันไดไปทางเท้า',mwrtm:'ซื้อเหรียญโดยสารรถไฟฟ้า',mwrgi:'แตะเหรียญโดยสารแล้วผ่านประตูกั้นเข้าไป',mwrgo:'หยอดเหรียญโดยสารคืนแล้วผ่านประตูกั้นออกมา',mwrbd:'ขึ้นรถไฟฟ้าเมื่อประตูเปิด'};
 const ALLT=()=>[HOW,PSRC,H238,TT238,TOKN,TOKU,nextTxt(SA),nextTxt(SB),secTxt(5),secTxt(75),secTxt(120)].concat(NB238,Object.values(DO));
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{
   T(CYC===280&&HEAD===140&&SEG0[7]+SEG[7][0]===CYC,'รอบของขบวนไม่ครบ 280 วินาที');
   T(DIST===601&&SX===DS.ZM.mw2.X0+300-cen(SB),'ระยะระหว่างสถานีหรือแนวรางเหนือถนนไม่ตรงกันสองย่าน');
   const a=stAt(0,0),b=stAt(0,DOCK*1000),c=stAt(0,(DOCK+RUN/2)*1000),d=stAt(0,(DOCK+RUN)*1000-1),e=stAt(0,(DOCK+RUN)*1000),f=stAt(1,0),g=stAt(0,HEAD*1000),h=stAt(0,(HEAD+DOCK+RUN)*1000);
   T(a.dock===SA&&a.board===1&&a.plat===1&&a.open===0&&stAt(0,2000).open===1&&stAt(0,17000).open===0,'ช่วงจอดรับคนที่สถานีต้นทางผิด');
   T(b.seg===1&&Math.abs(b.c-cen(SA))<.01&&Math.abs(c.c-(cen(SA)+DIST/2))<.01&&Math.abs(d.c-cen(SB))<.5&&Math.abs(c.v-DIST*1.5/RUN)<.01&&c.v>11&&c.v<13&&TURNX*Math.PI/TURN<10.5&&STN.every(q=>cen(q)+TURNX-HALF>q.g.pf[1]&&cen(q)-TURNX+HALF<q.g.pf[0]),'การวิ่งของขบวนผิด');/* รอบ 240: กลับขบวนช้าแบบของจริง และขบวนพ้นปลายชานชาลาทั้งขบวนก่อนสลับราง */
   T(e.dock===SB&&e.board===0&&e.plat===1&&f.dock===SB&&f.board===1&&f.plat===2&&g.dock===SB&&g.plat===2&&h.dock===SA&&h.plat===2&&h.board===0,'ลำดับชานชาลาผิด');
   T(waitS(SA,0)===2&&waitS(SA,3000)>=HEAD-2&&waitS(SB,0)===2,'เวลารอขบวนถัดไปผิด');
   {const L0={c:cen(SA)+DIST/2,t:16,h:0},q0=stAt(0,(DOCK+RUN/2)*1000),g0=gainAt(q0,L0),gh=gainAt(Object.assign({},q0,{c:q0.c-HALF-NEAR-5}),L0),gt=gainAt(Object.assign({},q0,{c:q0.c+HALF+NEAR+5}),L0),gf=gainAt(Object.assign({},q0,{c:q0.c-HALF-SR9-5}),L0);
    T(g0.r==='mid'&&g0.g>.9&&gh.r==='head'&&gh.g>.6&&gt.r==='tail'&&gt.g>.6&&gf.g===0&&SR9>=200&&NEAR>=20&&cabF()>0&&cabF()<=1,'เสียงขบวนวิ่งผ่านไม่ยาวตามที่ตั้ง (หัว กลาง ท้าย)')}
   for(let ms=0;ms<CYC*1000;ms+=500){const q0=stAt(0,ms),q1=stAt(0,ms+500);if(!Number.isFinite(q0.c)||!Number.isFinite(q0.v)||!(q0.row===TK1||q0.row===TK2)||(q0.row===q1.row&&Math.abs(q1.c-q0.c)>12)){F.push('ตำแหน่งขบวนกระโดดหรือเสีย ที่วินาที '+ms/1000);break}}
   T(ALLT().every(t=>!MW.txtBad(t)),'มีข้อความเสีย');T(MW.npcOk(HND,DO),'จุดของรถไฟฟ้าไม่ได้ลงทะเบียน');T(tokOk(),'เหรียญโดยสารไม่อยู่ในรายการของในกระเป๋า');
   T(DS.PTL.filter(w=>w.npc&&HND[w.npc]).every(w=>!!byK(w.rk)),'จุดของรถไฟฟ้าไม่รู้สถานี');
   T(STN.every(s=>{const g2=s.g;return DS.walkAt(ZR.X0+g2.up1[0],ZR.Y0+g2.up1[1])&&DS.walkAt(ZR.X0+g2.up2[0],ZR.Y0+g2.up2[1])&&DS.paidAt(ZR.X0+g2.gp[0],ZR.Y0+g2.gp[1])&&!DS.paidAt(ZR.X0+g2.gu[0],ZR.Y0+g2.gu[1])&&DS.walkAt(ZR.X0+cen(s),ZR.Y0+platY(1))&&DS.walkAt(ZR.X0+cen(s),ZR.Y0+platY(2))&&!DS.walkAt(ZR.X0+cen(s),ZR.Y0+TK1)&&!DS.walkAt(ZR.X0+cen(s),ZR.Y0+TK2)}),'ผังสถานีไม่ตรงกับระบบรถไฟฟ้า');
   T(STN.every(s=>{const z=DS.ZM[s.zs];return z?DS.walkAt(z.X0+s.a1[0],z.Y0+s.a1[1])&&DS.walkAt(z.X0+s.a2[0],z.Y0+s.a2[1]):W1.tileL(s.a1[0],s.a1[1])===W1.T.SIDE&&W1.tileL(s.a2[0],s.a2[1])===W1.T.SIDE}),'ช่องที่ลงบันไดมาถึงไม่อยู่บนพื้นที่เดินได้');
   const A9=AUS();if(A9&&A9.GRP9)T(['mwrtrn','mwrhd','mwrtl','mwrdop','mwrdcl','mwrgate','mwrtap','mwrslot'].every(k=>!!A9.GRP9[k]&&A9.GRP9[k][0]===1)&&fileOf('head')==='r_mwrhd_1'&&fileOf('mid')==='r_mwrtrn_1'&&fileOf('tail')==='r_mwrtl_1'&&fileOf('in')==='r_mwrhd_1','ชุดเสียงของรถไฟฟ้าไม่ครบในตารางเสียง');
   const ST=STM();if(ST&&ST.SCH)T(!!ST.SCH.rn&&!!ST.SCH.rsp,'ช่องเซฟของรถไฟฟ้าไม่อยู่ในทะเบียนสถานะ')}catch(e){F.push('ตัวตรวจพัง '+e.message)}return F};
 MW.reg('train',{TR,FARE,TOK,TOKN,DOCK,RUN,ARRD,TURN,CYC,HEAD,OPEN0,SHUT,AOPEN,ASHUT,DIST,SX,SY,HGT,SND,hasG,fileOf,doorTick,SG,SR9,DR9,NEAR,GP,SGIN,TURNX,preload,cabF,SEG,SEG0,HOW,PSRC,H238,NB238,TT238,GD238,HND,DO,ALLT,srv,stAt,docked,waitS,secTxt,nextTxt,tokReg,tokOk,tokN,busy,up,down,buy,machine,gateIn,gateOut,board,stepOff,arrive,alight,rideTxt,whereTxt,rideTick,onTrack,recover,key,lis,gainAt,sndTick,sndOff,nPut238,newsOk238,gOpen238,gPut238,selfT,on:()=>TR.on===1,
  init:()=>{tokReg();MW.npcPut(HND,DO);gPut238()},
  tick:now=>{try{if(TR.on)rideTick();else if(MW.inMw&&onTrack())recover();sndTick(now);if(now-TR.tT>=2000){TR.tT=now;gPut238();if(MW.started){nPut238();if(newsOk238())TR.nw=1}}/* ดูแลลำดับข่าวทุก 2 วินาที ไม่ใช่ครั้งเดียว: ระบบอื่นลงข่าวทีหลังได้ ถ้ารอให้ตัวซ่อมจัดลำดับ ตัวตรวจเบื้องหลังจะฟ้องก่อน (บั๊ก B238-04 ชุดทดสอบอาชีพรอบ 218 จับได้) */}catch(e){bad('ลูปรถไฟฟ้า',e)}},
  leave:()=>{TR.on=0;sndOff()},
  dgh:is=>{selfT().forEach(m=>is.push('รถไฟฟ้า: '+m))}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'train'},o||{}));
 R9('t_npc','บันได ตู้จำหน่ายเหรียญโดยสาร ประตูกั้น และประตูขึ้นรถไฟฟ้า กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R9('t_tok','เหรียญโดยสารรถไฟฟ้าอยู่ในรายการของในกระเป๋า ถือได้ 1 เหรียญ',tokOk,()=>{tokReg()});
 R9('t_ride','คนที่นั่งรถไฟฟ้าอยู่ต้องอยู่ในชั้นสถานีและมีเวลาถึงที่ถูกต้อง',()=>!TR.on||(DS.here()===ZR&&!!byK(TR.fr)&&!!byK(TR.to)&&TR.arr-TR.dep===RUN*1000&&srv()<TR.arr+30000),()=>{if(DS.here()===ZR&&byK(TR.to))arrive();else TR.on=0},{g:1500});
 R9('t_trk','ไม่มีคนยืนบนรางโดยไม่ได้นั่งรถไฟฟ้า',()=>!MW.inMw||!onTrack(),()=>{recover()},{g:1500});
 R9('t_news','ข่าวและคู่มือของรอบ 238 อยู่ครบและเรียงถูกลำดับ',()=>!MW.started||!TR.nw||(newsOk238()&&!!window.__GOPEN&&window.__GOPEN.r238===gOpen238),()=>{nPut238();gPut238()},{g:4000});
 R9('t_snd','เสียงขบวนรถไฟฟ้าไม่ดังค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>MW.inMw||TR.sg===0,()=>{sndOff()},{g:1500});
 R9('t_time','ตารางเวลาของขบวนถูกต้อง ตำแหน่งขบวนไม่กระโดด ข้อความไม่เสีย',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R238 train',e);try{bugLog('รอบ 238','ระบบรถไฟฟ้าตั้งไม่สำเร็จ '+e)}catch(x){}}
