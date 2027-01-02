/* ===== รอบ 213 ไฟล์ src/modern/systems/bikeSystem.js รถมอเตอร์ไซค์ไรเดอร์ส่งอาหาร (ผู้บงการสั่ง 7 ธ.ค. 2569 12:25 13:15 13:19 13:20 เอกสารโปรเจกต์ rules/modern-world-add-r212.md)
   บริษัทให้ยืมรถฟรีตอนรับงานส่งของ เลิกงาน (เปลี่ยนไปทำงานอื่น ไม่รับงานส่งของเกิน 15 นาที ออกจากโลกปัจจุบัน หรือเลือกคืนรถ) ต้องคืนรถ
   ปุ่ม: Enter ขึ้นรถและยกขาตั้ง (ขี่อยู่ กด Enter = ดับเครื่อง กางขาตั้ง ลงจากรถ) 3 สตาร์ทหรือดับเครื่อง 1 เกียร์ขึ้น (ถึงเกียร์ 4) 2 เกียร์ลงถึงเกียร์ว่างแล้วเป็นเกียร์ถอยหลัง 4 บีบแตร
   ลูกศรขึ้น ออกรถ (เกียร์ว่าง = บิดเร่งเครื่องเสียงดัง คนรอบตัวได้ยิน) ลูกศรลง เบรก ซ้ายขวา เลี้ยวทีละ 90 องศา
   ขับอัตโนมัติ: ขี่อยู่แล้วกด N เลือกที่หมาย (หรือเมนูไปจุดส่งของ) รถสตาร์ทเอง เข้าเกียร์เอง เร่งเอง รอรถหรือคนผ่าน ข้ามถนนตามทาง แล้วจอดหน้าที่หมายเอง
   มือถือ: ปุ่มคุยเปิดเมนูรถ (ทำได้ทุกอย่างเหมือนปุ่มตัวเลขและลูกศร) ขี่อยู่ไม่มีเสียงเท้า (ฟังก์ชัน move ของเกมถาม window.__MWRIDE)
   รถให้เลือก 3 คัน เสียงต่างกันทุกคัน (ผู้บงการสั่ง 13:20 13:45) เสียงบันทึกจริงทั้งหมด ที่มาอยู่ใน KNBY:
   รอบ 214 (ผู้บงการสั่ง 7 ธ.ค. 2569 15:06 15:07 "รถจริงมีเสียงเดียว เร่งเครื่องแล้วเสียงไต่ระดับสูงขึ้น ไม่ใช่ดังขึ้น แล้วค่อยๆ ผ่อนลง" และ "ยกเลิกงานแล้วรถไม่หาย"):
   เสียงเครื่องของรถแต่ละคันเป็นไฟล์บันทึกจริงไฟล์เดียว (ลูปเดินเบา) เล่นต่อเนื่องตัวเดียว ระดับเสียง (ความเร็วการเล่น) ตามรอบเครื่องที่จำลอง ความดังคงที่
   วิธีเดียวกับเกมขับรถโอเพนซอร์ส: yutopia (apps/client/src/world/car/sound.ts ความเร็วการเล่น = รอบเครื่อง ÷ รอบเครื่องของไฟล์บันทึก ปรับแบบนุ่มด้วย setTargetAtTime)
   และ SuperTuxKart (kart.cpp updateEngineSFX ระดับเสียงตามความเร็วและเกียร์ เข้าเกียร์ใหม่แล้วเสียงตกแล้วไต่ขึ้นใหม่) และเครื่องเรือเหาะของเกมนี้เอง (รอบ 30 vSet)
   รอบเครื่อง: เร่งแล้วไต่ขึ้นหาเป้าแบบนุ่มนวล (เกียร์ต่ำไต่เร็ว เกียร์สูงไต่ช้า) ปล่อยคันเร่งหรือเบรกแล้วค่อยๆ ลดลงหาเดินเบา เข้าเกียร์สูงขึ้นตอนวิ่งรอบตกตามอัตราทด ความเร็วรถตามรอบเครื่อง
   ไฟล์: รถสี่จังหวะ r_mwbkid_1 (มอเตอร์ไซค์สูบเดียวเดินเบา Freesound 361407 CC0) แตร r_mwbkhorn_1 / รถสองจังหวะ r_mwtwost (สตาร์ท) r_mwtwoid (เครื่อง) r_mwbkhorn_2 / บิ๊กไบค์ r_mwbigid (เครื่อง) r_mwthorn / เบรก r_mwtbrk
   ไม่ใช้ r_mwtmop (เสียงรถวิ่งผ่าน มีช่วงเงียบ ใช้กับรถบนถนนของระบบจราจรเท่านั้น) r_mwtwomv r_mwtworv (เก็บไว้ ไม่ลบ) ===== */
try{(()=>{const MW=window.__MW;if(!MW)return;
 const B={t:0,cn:null,rvT:0,bf:'',has:0,on:0,eng:0,g:0,dir:0,mv:0,auto:0,goal:null,x:0,y:0,T:0,n:0,w0:0,wT:0,wN:0,bed:0,lastDel:0,quit:0,hint:0,err:0,lend:0,back:0,rev:0,horn:0,moved:0,iv:0};
 const GMAX=4,IDLE=900000;
 const BT=[{k:'four',n:'รถสี่จังหวะสูบเดียว 110 ซีซี',E:'r_mwbkid_1',st:'',hn:'r_mwbkhorn_1',hp:'mwbkhn1',id:1500,ref:1520,cr:5000,mx:7000,ex:.62,gv:.56,sp:{'-1':600,'1':330,'2':240,'3':180,'4':140}},
  {k:'two',n:'รถสองจังหวะ เสียงแผดแหลม',E:'r_mwtwoid_1',st:'r_mwtwost_1',hn:'r_mwbkhorn_2',hp:'mwbkhn2',id:1800,ref:1800,cr:6500,mx:8500,ex:.6,gv:.36,sp:{'-1':600,'1':300,'2':210,'3':160,'4':125}},
  {k:'big',n:'บิ๊กไบค์สองสูบ เสียงทุ้มกระหึ่ม',E:'r_mwbigid_1',st:'',hn:'r_mwthorn_1',hp:'mwthorn',id:1000,ref:1000,cr:3800,mx:5500,ex:.55,gv:.73,sp:{'-1':650,'1':280,'2':190,'3':140,'4':110}}];
 /* รอบ 214: id รอบเดินเบา ref รอบเครื่องของไฟล์บันทึก (วัดจากจังหวะจุดระเบิด) cr รอบตอนวิ่ง mx รอบสูงสุดตอนบิดเร่งเกียร์ว่าง ex เลขยกกำลังของระดับเสียง (ช่วงระดับเสียง 0.8 ถึง 2.6 เท่า แบบเกมขับรถ) gv ความดังคงที่ (ปรับให้ 3 คันดังเท่ากัน ราว -20 dBFS) *//* รอบ 213 ส่วนที่ 5 (14:27): เสียงเครื่องเป็นลูปเดินเบา วิ่ง และรอบสูง แยกชั้นกัน สลับด้วยความดังเร็ว ไม่ทับกัน ไม่ใช้เสียงรถวิ่งผ่าน (r_mwmoto) กับรถของผู้เล่น */
 const TY=()=>BT[B.t]||BT[0],SPD=g=>TY().sp[g]||330;
 const DIRN=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
 const DXF=[0,1,1,1,0,-1,-1,-1],DYF=[-1,-1,0,1,1,1,0,-1];
 const GN=g=>g<0?'เกียร์ถอยหลัง':g===0?'เกียร์ว่าง':'เกียร์ '+g;
 const fOf=(dx,dy)=>{for(let i=0;i<8;i++)if(DXF[i]===dx&&DYF[i]===dy)return i;return -1};
 const bad=(w,e)=>{B.err++;MW.er('bike',w,e)};
 const say=(t,s)=>{try{MW.tell(t,s)}catch(e){}};/* B408-12 เดิมทิ้งค่าที่สอง คู่มือรถที่กด Enter ฟังซ้ำจึงไม่ใช่เสียงของระบบเหมือนคู่มืออื่น */
 const fx=(g,d,v)=>{try{const A=MW.sys.audio;if(A&&A.fx)A.fx(g,d||0,v)}catch(e){}};
 const mp=a=>{try{if(typeof HOOK!=='undefined'&&HOOK.mpAct)HOOK.mpAct(a)}catch(e){}};/* คนรอบตัวได้ยินเสียงรถของเจ้าตามระยะ */
 const knw=()=>{try{const U=window.__AUDIO,T=TY();if(U&&U.knWant)[T.E,T.st,T.hn].forEach(f=>{if(f)U.knWant(f,1)})}catch(e){}};
 const pl=(f,v)=>{try{const A=MW.sys.audio;if(f&&A&&A.play)A.play(f,{g:v,bus:'sfx'})}catch(e){}};
 /* ---------- รอบ 214: เสียงเครื่องยนต์ตัวเดียว ระดับเสียงตามรอบเครื่อง ความดังคงที่ ---------- */
 const UPK={'-1':1.6,'1':1.6,'2':1.1,'3':.8,'4':.6},DNK=1.3,RVK=4.5;/* ความเร็วการไต่ของรอบเครื่อง (ต่อวินาที): เกียร์ต่ำไต่เร็ว เกียร์สูงไต่ช้า ปล่อยคันเร่งลดลงช้าๆ (ครึ่งทางใน 0.5 วินาที) บิดเร่งเกียร์ว่างไต่เร็ว */
 const EV={v:null,rpm:0,tg:0,g:0,t:0,opn:0,cls:0,miss:0,sb:-1,st:0,sent:0,tx:0};
 const H2=()=>{try{return typeof HOOK!=='undefined'&&HOOK.eng2?HOOK.eng2:null}catch(e){return null}};
 const rateT=(T,r)=>{if(!Number.isFinite(r))r=T.id;return Math.max(.8,Math.min(2.6,Math.pow(Math.max(1,r)/T.ref,T.ex)))},rate=r=>rateT(TY(),r);
 const cTg=()=>{const T=TY();return B.g<0?T.id*1.8:T.cr};
 const spdK=()=>EV.rpm>0?Math.max(1,Math.min(2.6,cTg()/EV.rpm)):1;/* ความเร็วรถตามรอบเครื่อง: เพิ่งออกรถรอบต่ำรถช้า รอบไต่ขึ้นรถเร็วขึ้นจนเต็มความเร็วของเกียร์ */
 const vClose=q=>{const v=EV.v;EV.v=null;B.bed=0;if(!v)return;EV.cls++;try{const t=v.c.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,q?.03:.08);v.s.stop(t+(q?.15:.5))}catch(e){}};
 const vOpen=()=>{const H=H2();if(!H)return null;const c=H.c();if(!c)return null;const T=TY(),b=H.buf(T.E);if(!b){H.want(T.E);EV.miss++;return null}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(T.E);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}
  s.playbackRate.value=rate(EV.rpm||T.id);g.gain.value=0;s.connect(g);let pn=null,nd=g;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,'amb'));s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);
  s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};g.gain.setTargetAtTime(T.gv*H.med(),c.currentTime,.06);EV.v={s,g,pn,c,n:T.E};EV.opn++;B.bed=1;return EV.v};
 /* ---------- รอบ 336 (ผู้บงการ 26 ธ.ค. 2569 04:05 เสียงรถเหยียบพื้นถนนต่างๆ): เสียงล้อตามพื้นจริง ใช้ตัวกลางของ audioSystem.js (tyre) ตัวเดียวกับรถทุกชนิด ----------
    ของเรา: ความเร็วจากจังหวะก้าวจริงของเกียร์และรอบเครื่อง ดังเฉพาะตอนรถเคลื่อนที่ ดับเครื่องหรือจอดแล้วเงียบ / ของคนอื่น: ความเร็ววัดจากตำแหน่งที่เขาขยับจริงบนเครื่องเรา ไม่ส่งข้อมูลเพิ่ม */
 const TYV={o:null,k:'',v:0,W:.8},TYR=()=>{try{const A=MW.sys.audio;return A&&A.tyre?A.tyre:null}catch(e){return null}},srf=(x,y)=>{try{const q=window.__SURF;return q&&q.at?q.at(Math.round(x),Math.round(y)):''}catch(e){return ''}};
 const tyOwn=(now,go)=>{const v=go?Math.min(30,1000/Math.max(20,SPD(B.g)*spdK())):0;TYV.v=v;if(!v&&!TYV.o)return;const A=TYR();if(!A)return;if(!TYV.o)TYV.o=A.mk({id:'bk',w:TYV.W,hold:0});{const H=H2();TYV.k=TYV.o.set(srf(S.x,S.y),v,{g:H?H.med():1,pan:0,lp:20000},now)}/* ความดังตามแถบเสียงของผู้เล่น เท่าเสียงเครื่อง */;if(!v){TYV.o.stop();TYV.o=null}};
 const tyRx=(r,o,p,now)=>{const x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;if(r.tx===undefined){r.tx=x;r.ty=y;r.tt=now;r.tv=0}
   const d=Math.hypot(x-r.tx,y-r.ty),dt=(now-r.tt)/1000;if(d>=1&&dt>=.2){const q=d>25?0:Math.min(30,d/dt);r.tv=r.tv>0?r.tv+(q-r.tv)*.5:q;r.tx=x;r.ty=y;r.tt=now}else if(dt>.9)r.tv=0;/* ย้ายที่ไกลเกิน 25 ก้าว (วาร์ป) ไม่ใช่การวิ่ง */
   const A=TYR();if(!A)return;if(!r.tz)r.tz=A.mk({id:'bkr',w:TYV.W,hold:0,bus:'pl'});r.tz.set(srf(x,y),r.tv,p?{g:p.g*.9,pan:p.pan||0,lp:20000}:null,now)};
 const rpmTick=now=>{try{const T=TY(),dt=EV.t?Math.min(.3,Math.max(0,(now-EV.t)/1000)):.05;EV.t=now;
   if(!B.eng||!B.has){if(TYV.o)tyOwn(now,false);if(EV.v)vClose();EV.rpm=0;EV.g=B.g;if(EV.sent){EV.sent=0;EV.sb=-1;mp('bkx')}return}
   if(now<(B.stU||0))return;/* รถสองจังหวะ: เสียงสตาร์ทยังเล่นอยู่ เครื่องติดหลังเสียงสตาร์ทจบ */
   if(!(EV.rpm>0))EV.rpm=T.id;
   const go=!!B.on&&(B.mv||B.auto)&&B.g!==0&&!B.w0,rv=!!B.on&&(B.rvU||0)>now;
   if(EV.g!==B.g){if(go&&EV.g>0&&B.g>0)EV.rpm=Math.max(T.id,Math.min(T.mx,EV.rpm*SPD(B.g)/SPD(EV.g)));EV.g=B.g}/* เปลี่ยนเกียร์ตอนวิ่ง: รอบเครื่องเปลี่ยนตามอัตราทด (เกียร์สูงขึ้นรอบตกแล้วไต่ใหม่ เกียร์ต่ำลงรอบพุ่ง) */
   let tg=T.id,k=DNK;if(rv){tg=T.mx;k=RVK}else if(go){tg=cTg();k=tg>EV.rpm?(UPK[B.g]||1):DNK}
   tyOwn(now,go);EV.tg=tg;EV.rpm+=(tg-EV.rpm)*(1-Math.exp(-k*dt));if(!Number.isFinite(EV.rpm))EV.rpm=T.id;
   let v=EV.v;if(v&&v.n!==T.E){vClose(1);v=null}if(!v)v=vOpen();
   if(v){const H=H2(),t=v.c.currentTime;v.s.playbackRate.setTargetAtTime(rate(EV.rpm),t,.05);let gg=T.gv*(H?H.med():1),pp=0;if(!B.on){const p=!indoor()&&typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(B.x,B.y,RXR):null;gg=p?T.gv*p.g:0;pp=p?Math.max(-.9,Math.min(.9,p.pan||0)):0}v.g.gain.setTargetAtTime(gg,t,.1);if(v.pn)v.pn.pan.setTargetAtTime(pp,t,.1)}/* จอดติดเครื่องไว้: ดังตามระยะและทิศจากตัวรถ อยู่ในอาคารไม่ได้ยิน */
   const bd=band();if(!B.on&&dist()>2){if(EV.sent){EV.sent=0;EV.sb=-1;mp('bkx')}}else if((bd!==EV.sb&&now-EV.st>=250)||now-EV.st>=900){EV.sb=bd;EV.st=now;EV.sent=1;EV.tx++;mp('bk'+B.t+bd)}}catch(e){bad('เสียงเครื่องยนต์',e)}};/* รอบ 215: ส่งช่วงรอบเครื่อง (0 ถึง 9) ให้คนรอบตัว รหัส bk ตามด้วยเลขคันและเลขช่วง */
 const band=()=>{const T=TY();return Math.max(0,Math.min(9,Math.round((EV.rpm-T.id)/(T.mx-T.id)*9)))};
 /* ---------- รอบ 215 (ผู้บงการสั่ง 16:19 "ทำให้ผู้เล่นได้ยิน"): เสียงเครื่องรถของผู้เล่นอื่น ได้ยินตามระยะ (45 ก้าว) ตามทิศ ระดับเสียงตามรอบเครื่องของเขา หยุดเมื่อเขาดับเครื่องหรือเงียบเกิน 3 วินาที ---------- */
 const RXR=45,RXMAX=6,RV=new Map(),RX={rx:0,open:0,stop:0,err:0};
 const rxStop=(o,q)=>{const r=RV.get(o);if(!r)return;RV.delete(o);RX.stop++;if(r.tz){r.tz.stop(.3);r.tz=null}try{const t=r.c.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(0,t,q?.04:.15);r.s.stop(t+.8)}catch(e){}};
 const rxAll=()=>{Array.from(RV.keys()).forEach(o=>rxStop(o,1))};
 const rxPos=(r,o)=>{const x=o&&Number.isFinite(o.x)?o.x:r.x,y=o&&Number.isFinite(o.y)?o.y:r.y;const p=typeof HOOK!=='undefined'&&HOOK.spAt?HOOK.spAt(x,y,RXR):null;return p&&p.g>.02?p:null};
 const rxSet=(r,o,tc)=>{const p=rxPos(r,o);if(!p)return false;const t=r.c.currentTime;r.g.gain.setTargetAtTime(Math.min(1,r.T.gv*p.g*.9),t,tc||.2);tyRx(r,o,p,Date.now());if(r.pn)r.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,p.pan||0)),t,.2);return true};
 const rxEng=(o,cd,x,y)=>{try{if(!o||typeof o!=='object'||!MW.inMw)return false;RX.rx++;o.vehT=Date.now();/* รอบ 224: เขาขี่รถอยู่ ตัวเล่นเสียงเท้าผู้เล่นอื่นของเกมหลักไม่เล่นเสียงเท้าให้คนที่อยู่บนรถ */if(cd==='bkx'){rxStop(o);return true}
   const m=/^bk([0-2])([0-9])$/.exec(cd);if(!m)return false;const T=BT[+m[1]];if(!T||indoor()){rxStop(o,1);return false}
   let r=RV.get(o);if(r&&r.n!==T.E){rxStop(o,1);r=null}if(r){r.x=x;r.y=y}
   if(!rxPos(r||{x,y},null)){if(r)rxStop(o);return false}
   if(!r){if(RV.size>=RXMAX)return false;const H=H2(),c=H&&H.c();if(!c)return false;const b=H.buf(T.E);if(!b){H.want(T.E);return false}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;const lp=H.lp(T.E);if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}g.gain.value=0;s.connect(g);let nd=g,pn=null;if(c.createStereoPanner){pn=c.createStereoPanner();g.connect(pn);nd=pn}nd.connect(H.bus(c,'pl'));
    s.playbackRate.value=rateT(T,T.id);s.start(c.currentTime,lp?lp[0]+Math.random()*(lp[1]-lp[0])*.9:0);s.onended=()=>{try{s.disconnect();g.disconnect();if(pn)pn.disconnect()}catch(e){}};
    r={s,g,pn,c,T,n:T.E,x,y,t:0};RV.set(o,r);RX.open++}
   r.t=Date.now();r.b=+m[2];r.s.playbackRate.setTargetAtTime(rateT(T,T.id+(T.mx-T.id)*r.b/9),r.c.currentTime,.25);rxSet(r,o,.25);return true}catch(e){RX.err++;bad('เสียงรถของผู้เล่นอื่น',e);return false}};
 const rxTick=now=>{if(!RV.size)return;if(!MW.inMw||indoor())return rxAll();RV.forEach((r,o)=>{if(now-r.t>3000||!rxSet(r,o,.25))rxStop(o)})};
 const canV=()=>{const H=H2();return !!(H&&H.c()&&H.buf(TY().E))&&Date.now()>(B.stU||0)+1500};
 const W0=()=>MW.sys.world;
 const J9=()=>{const J=MW.sys.job;return J&&J.J?J.J:null};
 const indoor=()=>{try{const w=W0();if(w&&typeof w.indoorNow==='function'&&w.indoorNow())return true;const HM=MW.sys.home;return !!(HM&&HM.inB&&HM.inB())}catch(e){return false}};
 /* รอบ 218: ทำอาชีพของระบบอาชีพ (careerSystem.js) อยู่ = เปลี่ยนไปทำงานอื่น รถของบริษัทต้องคืน เหมือนตอนไปทำงานแคชเชียร์หรือเก็บขยะ */
 const crOn=()=>{try{const C=MW.sys.career,F=MW.sys.cafe;return !!(C&&C.on&&C.on())||!!(F&&F.on&&F.on())}catch(e){return false}};/* รอบ 221: กะบาริสต้าร้านกาแฟนับเป็นงานอื่นด้วย */
 /* รอบ 219 (ผู้บงการสั่ง 11 ธ.ค. 2569 "รับงานส่งของต้องใช้โทรศัพท์"): เปิดรับงานในแอปไรเดอร์อยู่ = เป็นไรเดอร์ บริษัทให้ยืมรถตั้งแต่ตอนเปิดรับงาน (ไรเดอร์จริงมีรถตั้งแต่เริ่มกะ ไม่ใช่ตอนได้ถุง) */
 const rdOn=()=>{try{const P9=MW.sys.phone;return !!(P9&&P9.rdOn&&P9.rdOn())}catch(e){return false}};
 const riderOk=()=>{const j=J9();if(j&&j.k==='del')return true;if((j&&j.k)||crOn())return false;if(rdOn())return true;return !!B.lastDel&&Date.now()-B.lastDel<IDLE};
 const dist=()=>Math.max(Math.abs(S.x-B.x),Math.abs(S.y-B.y));
 const dirTxt=()=>{try{const w=W0(),d=dist();return d<1?'ตรงนี้':((w&&w.dirTo?w.dirTo(B.x-S.x,B.y-S.y):'')+' '+d+' ก้าว')}catch(e){return ''}};
 const isPt=(x,y)=>{try{return typeof W!=='undefined'&&Array.isArray(W)&&W.some(o=>o&&o.mw&&o.x===x&&o.y===y)}catch(e){return false}};
 const ptNear=()=>isPt(S.x,S.y);/* ยืนบนจุดประตู ป้าย หรือจุดส่งของ: Enter ใช้กับจุดนั้น ก้าวไปที่รถแล้วกด Enter ขึ้นรถ */
 const spot=()=>{for(const f of [2,6,4,0]){const x=S.x+DXF[f],y=S.y+DYF[f];let mb='x';try{mb=MW.blk?MW.blk(x,y,S.x,S.y):''}catch(e){}if(!mb&&!isPt(x,y))return [x,y,f]}return [S.x,S.y,-1]};/* รอบ 213 (ผู้บงการถาม 13:54 รถอยู่ไหน): จอดรถช่องว่างติดตัวที่ไม่ใช่จุดป้ายหรือประตู */
 const give=()=>{if(B.has)return;B.has=1;B.on=0;B.eng=0;B.g=0;B.mv=0;B.auto=0;B.goal=null;const sp=spot();B.x=sp[0];B.y=sp[1];B.lastDel=Date.now();B.lend++;knw();
  say('ได้ยืม'+TY().n+' จอดอยู่'+(sp[2]<0?'ตรงนี้':DIRN[sp[2]]+' 1 ก้าว')+MW.hint('bkgv','กด Enter ขึ้นรถ','แตะปุ่ม โต้ตอบ ขึ้นรถ'))};
 const off=q=>{const was=B.on;B.mv=0;B.auto=0;B.goal=null;B.w0=0;B.eng=0;vClose();EV.rpm=0;if(was){B.on=0;B.x=S.x;B.y=S.y;if(!q)say('ดับเครื่อง ลงจากรถแล้ว')}};
 const ret=why=>{if(!B.has)return;off(1);B.has=0;B.g=0;B.dir=0;B.back++;say(why||'คืนรถให้บริษัทแล้ว')};
 const getOff=()=>{if(!B.on)return;B.mv=0;B.auto=0;B.goal=null;B.w0=0;B.rvU=0;B.on=0;B.x=S.x;B.y=S.y;B.gof=(B.gof|0)+1;say(B.eng?'ลงจากรถแล้ว เครื่องยังติด':'ลงจากรถแล้ว')};/* รอบ 215 (ผู้บงการสั่ง 11 ธ.ค. 2569): กด Esc ลงจากรถได้เลย ไม่ต้องดับเครื่องก่อน กด Enter ขึ้นรถ ปุ่ม 3 ดับเครื่อง */
 const mount=()=>{if(!B.has){say('ยังไม่มีรถ เปิดรับงานส่งอาหารก่อน');return}if(B.on)return;if(indoor()){say('อยู่ในอาคาร');return}if(dist()>1){say('รถอยู่ทาง'+dirTxt());return}
  try{posAllow();S.x=B.x;S.y=B.y;posNote()}catch(e){bad('ขึ้นรถ',e)}walk=false;B.on=1;B.mv=0;B.auto=0;B.T=0;
  say('ขึ้น'+TY().n+(B.eng?' เครื่องติดอยู่':'')+MW.hint('bkon','กด 3 สตาร์ท วิธีขับอยู่ในคู่มือ กด U','แตะปุ่ม สตาร์ท'));B.hint=1};
 const eng=()=>{if(!B.on)return;if(B.eng){B.mv=0;B.auto=0;B.goal=null;B.eng=0;vClose();EV.rpm=0;say('ดับเครื่องแล้ว');return}B.eng=1;const T=TY();B.stU=Date.now()+(T.st?3300:0);if(T.st)pl(T.st,.8);EV.rpm=T.id*1.6;EV.g=B.g;knw();say('เครื่องติดแล้ว')};/* รอบ 214: เครื่องติดแล้วรอบพุ่งขึ้นเล็กน้อยแล้วค่อยๆ ลงหาเดินเบา เหมือนรถจริง */
 const gear=d=>{if(!B.on)return;let g=B.g;if(d>0){if(g>=GMAX){say('เกียร์ '+GMAX+' สูงสุดแล้ว');return}g=g<0?0:g+1}else{if(g<0){say('อยู่เกียร์ถอยหลังแล้ว');return}g--}
  B.auto=0;B.goal=null;if(g===0||(g<0)!==(B.g<0))B.mv=0;B.g=g;say(GN(g))};
 const horn=()=>{if(!B.has)return;if(!(HOOK.jg&&HOOK.jg.horn())){pl(TY().hn,.85);mp(TY().hp||'mwthorn')}/* รอบ 312: แตรจากร้านหยก */B.horn++/* รอบ 228: คนรอบตัวได้ยินแตรของคันนั้น */};
 const rev=()=>{const now=Date.now();B.rev++;B.rvU=now+600;if(now-(B.rvS||0)>2500){B.rvS=now;say('บิดคันเร่ง เกียร์ว่าง')}};/* รอบ 214: บิดค้าง (กดลูกศรขึ้นค้าง) รอบไต่ขึ้นเรื่อยๆ ปล่อยแล้วค่อยๆ ผ่อนลง */
 const pick=()=>{if(!B.has){say('ยังไม่มีรถ เปิดรับงานส่งอาหารก่อน');return}if(B.on){say('ลงจากรถก่อน');return}if(indoor()){say('ออกไปข้างนอกก่อน');return}
  try{menu('เลือกรถ',BT.map((b,i)=>({t:b.n+(i===B.t?' คันที่ใช้อยู่':''),i})),{mw:'bike',ent:x=>{if(!x||!Number.isInteger(x.i)||!BT[x.i])return;mode='play';mn=null;if(B.on||!B.has||indoor())return;B.t=x.i;knw();const sp=spot();B.x=sp[0];B.y=sp[1];B.call=(B.call|0)+1;say(BT[x.i].n+'มาแล้ว จอดอยู่'+(sp[2]<0?'ตรงนี้':DIRN[sp[2]]+' 1 ก้าว'))}})}catch(e){bad('เมนูเรียกรถ',e)}};/* รอบ 213 ส่วนที่ 6 (14:32): เรียกรถมาจอดข้างตัวและเลือกคันได้ทุกที่นอกอาคาร ตอนเป็นไรเดอร์ เลิกงานแล้วปุ่มหายเอง */
 const thr=()=>{if(!B.on)return;if(!B.eng){say('เครื่องยังไม่ติด');return}if(B.g===0){rev();return}if(B.mv)return;B.mv=1;B.T=0;say((B.g<0?'ถอยไปทาง'+DIRN[(B.dir+4)%8]:'ออกรถไปทาง'+DIRN[B.dir]))};
 const brake=q=>{const was=B.mv||B.auto;B.mv=0;B.auto=0;B.goal=null;B.w0=0;if(!q)say(was?'เบรก':'รถจอดอยู่')};
 const turn=d=>{B.dir=(B.dir+(d>0?2:6))%8;say('หันไปทาง'+DIRN[B.dir])};
 const act=n=>{if(n===1)gear(1);else if(n===2)gear(-1);else if(n===3)eng();else if(n===4)horn()};
 /* ---------- ปุ่ม: ลูกศรและ Enter ผ่านตัวกั้นคำสั่งของร่าง ปุ่มตัวเลข 1 ถึง 4 ดักเฉพาะตอนขี่อยู่ ---------- */
 const key=a=>{try{if(!MW.inMw||!B.has)return false;
  if(!B.on){if(a==='enter'&&dist()<=1&&!ptNear()&&!indoor()){mount();return true}return false}
  if(a==='enter'){off();return true}
  if(a==='fwd'||a==='back'||a==='left'||a==='right'){if(B.auto){brake(1);say('หยุดขับอัตโนมัติ');return true}if(a==='fwd')thr();else if(a==='back')brake();else turn(a==='right'?1:-1);return true}
  return false}catch(e){bad('ปุ่มบนรถ',e);return false}};
 const ku=e=>{try{if(e&&(e.code==='ArrowUp'||e.code==='Numpad8')&&(B.rvU||0)>Date.now())B.rvU=Date.now()}catch(x){}};/* รอบ 214: ปล่อยลูกศรขึ้น = ปล่อยคันเร่ง รอบเริ่มลงทันที (กดค้างปุ่มซ้ำเองทุกไม่กี่สิบมิลลิวินาที กดครั้งเดียวเป็นการบิดสั้น 0.6 วินาที) */
 const DK={Digit1:1,Digit2:2,Digit3:3,Digit4:4,Numpad1:1,Numpad2:2,Numpad3:3,Numpad4:4};
 const kd=e=>{try{if(!B.has||!MW.inMw||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;try{const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return}catch(x){}/* รอบ 223: นั่งในรถยนต์เช่าอยู่ ปุ่มตัวเลขและ Esc เป็นของรถยนต์ */const esc=e.code==='Escape'||e.key==='Escape',n=DK[e.code];if(!n&&!esc)return;if(typeof mode!=='undefined'&&mode!=='play')return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;if(esc){if(B.on){e.preventDefault();e.stopImmediatePropagation();getOff()}return}if(!B.on){if(indoor())return;e.preventDefault();e.stopImmediatePropagation();pick();return}e.preventDefault();e.stopImmediatePropagation();act(n)}catch(x){bad('ปุ่มตัวเลขบนรถ',x)}};
 /* ---------- วิ่งหนึ่งช่อง: ตรวจกริดของเขตก่อน แล้วใช้ move ของเกม (ชนคน ชนผนัง ประตูเขต) ห้ามขี่เข้าอาคาร ---------- */
 const step=f=>{const px=S.x,py=S.y,nx=px+DXF[f],ny=py+DYF[f];let mb='';try{mb=MW.blk?MW.blk(nx,ny,px,py):''}catch(e){mb=''}
  if(mb)return (typeof mb==='string'&&mb.length>1)?mb:'blk';
  try{posAllow();move(f)}catch(e){bad('ขี่รถไปข้างหน้า',e);return 'err'}
  if(S.x===px&&S.y===py)return 'blk';
  if(indoor()){try{posAllow();S.x=px;S.y=py;posNote()}catch(e){}return 'in'}
  B.moved++;return ''};
 const autoStep=now=>{const g=B.goal;if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y)){brake(1);return}
  if(B.w0&&now-B.wT<1200)return;B.wT=now;
  const d0=Math.max(Math.abs(S.x-g.x),Math.abs(S.y-g.y));let d=null;
  if(d0>0){try{d=MW.next?MW.next(g):null}catch(e){d=null}}
  if(!d){const nm=g.n?' '+g.n:'ที่หมาย';B.auto=0;B.mv=0;B.goal=null;B.w0=0;B.g=0;say(d0<=1?'ถึง'+nm+'แล้ว จอดรถแล้ว':'ขับไป'+nm+'ไม่ได้ จอดรถแล้ว');return}
  const f=fOf(d[0],d[1]);if(f<0){brake(1);return}
  {const S9=MW.sys.sgnl,a9=S9&&S9.redAt?S9.redAt(S.x,S.y,f,1,12):null;if(a9&&a9.c!=='g'&&a9.d<=(a9.c==='y'?4:1.5)){if(f%2===0)B.dir=f;B.n=0;if(B.g!==1)B.g=1;return}}/* รอบ 378: ขี่อัตโนมัติถึงไฟแดง หยุดหลังเส้นรอเขียว */
  const r=step(f);
  if(!r){if(f%2===0)B.dir=f;B.w0=0;B.n++;const want=B.n>12?3:B.n>4?2:1;if(want!==B.g){B.g=want;say(GN(want))}return}
  if(r==='in'){B.auto=0;B.goal=null;B.w0=0;B.g=0;say('ถึงหน้าอาคารแล้ว จอดรถแล้ว');return}
  if(r==='err'){brake(1);say('ขับต่อไม่ได้ จอดรถแล้ว');return}
  if(!B.w0){B.w0=now;B.wN++;B.n=0;if(B.g!==1)B.g=1;say('รอทางว่าง'+(r!=='blk'?' '+r:''))}
  else if(now-B.w0>20000){B.auto=0;B.goal=null;B.w0=0;B.g=0;say('ทางไม่ว่าง จอดรถแล้ว')}};
 const drive=()=>{try{const now=Date.now();rpmTick(now);if(now-(B.rxT||0)>=250){B.rxT=now;EAR.at(rxTick,now)}if(!B.on)return;if(!MW.inMw||indoor()){off(1);return}
  if(walk&&goal){const g=goal;walk=false;if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y))return;B.goal=g;B.auto=1;B.mv=0;B.n=0;B.w0=0;B.T=now;
   if(!B.eng){B.eng=1;B.stU=now+(TY().st?3300:0);if(TY().st)pl(TY().st,.8);EV.rpm=TY().id*1.6;knw()}if(B.g<=0)B.g=1;say('ขับไป'+(g.n?String(g.n).replace(/ \(.*$/,''):'ที่หมาย'));return}
  if(typeof mode!=='undefined'&&mode!=='play')return;
  if(B.auto){if(now-B.T<SPD(B.g)*spdK())return;B.T=now;autoStep(now);return}
  if(!B.mv||!B.eng||B.g===0)return;if(now-B.T<SPD(B.g)*spdK())return;B.T=now;
  const r=step(B.g<0?(B.dir+4)%8:B.dir);
  if(r){B.mv=0;if(B.g>=2)fx('mwtbrk',0,.5);say(r==='in'?'เข้าอาคารไม่ได้ จอดรถแล้ว':(r==='blk'||r==='err')?'หยุดรถแล้ว':r+' หยุดรถแล้ว')}
 }catch(e){bad('ขี่รถ',e)}};
 /* ---------- ยืมและคืนรถตามงานส่งของ ---------- */
 const tick=()=>{try{if(!MW.inMw)return;const j=J9();
  const cn=j?(j.canc|0):0;if(B.cn===null)B.cn=cn;if(cn!==B.cn){B.cn=cn;if(!(j&&j.k==='del')&&!rdOn()){B.lastDel=0;B.quit=0;if(B.has){ret('งานถูกยกเลิก บริษัทเอารถคืนแล้ว');return}}}/* รอบ 214 (ผู้บงการแจ้ง 15:06 ยกเลิกงานแล้วรถไม่หาย): เดิมรถอยู่ต่อ 15 นาทีหลังยกเลิก ตอนนี้คืนทันที ปุ่มเรียกรถหายไปด้วย */
  if((j&&j.k==='del')||rdOn()){B.lastDel=Date.now();if(!B.has&&!B.quit&&!indoor())give()}
  else{B.quit=0;if(B.has&&!riderOk())ret((j&&j.k)||crOn()?'ทำงานอื่นแล้ว คืนรถให้บริษัท':'ไม่ได้ส่งของ 15 นาที บริษัทเอารถคืนแล้ว')}}catch(e){bad('ยืมคืนรถ',e)}};
 /* ---------- เมนูรถในปุ่มคุย (มือถือใช้แทนปุ่มตัวเลขและลูกศร) ---------- */
 const ctx=add=>{try{if(!MW.inMw||!B.has||indoor())return;
  if(B.on){add(B.eng?'ดับเครื่อง (ปุ่ม 3)':'สตาร์ทเครื่อง (ปุ่ม 3)',()=>eng(),'mwbk1',0);add('บีบแตร (ปุ่ม 4)',()=>horn(),'mwbk7',0);add('ลงจากรถ เครื่องยังติด (Esc)',()=>getOff(),'mwbk8',0);return}
  if(dist()<=1)add('ขึ้นขี่'+TY().n+' (Enter)',()=>mount(),'mwbk9',0);
  add('เรียกรถมาจอดข้างตัว เลือกคัน ตอนนี้'+TY().n+' (เลข 1 ถึง 4)',()=>pick(),'mwbk10',0);
  add('คืนรถให้บริษัท',()=>{B.quit=1;ret()},'mwbk11',0)}catch(e){bad('เมนูรถ',e)}};
 /* รอบ 266: ขี่อยู่ ปุ่มเดิน 6 ปุ่มบนโทรศัพท์คือปุ่มขี่รถ (หันซ้ายหันขวาเดิมเป็นเกียร์) ไม่มีชุดซ้ำในปุ่มตามสถานการณ์ */
 const drvPad=()=>{try{if(!MW.inMw||!B.has||!B.on||indoor())return null;return {ArrowUp:[B.g===0?'บิดเร่งเครื่อง':'ออกรถ'],ArrowDown:['เบรก จอดรถ'],ArrowLeft:['เลี้ยวซ้าย'],ArrowRight:['เลี้ยวขวา'],KeyQ:['เกียร์ลง',()=>gear(-1)],KeyE:['เกียร์ขึ้น ตอนนี้'+GN(B.g),()=>gear(1)],Enter:['ดับเครื่องแล้วลงจากรถ']}}catch(e){bad('ป้ายปุ่มขี่รถ',e);return null}};
 /* ---------- ข่าวรอบ 213 (F5) ---------- */
 const H13='รอบ 213: เงินตั้งต้น 15,000 บาท เวลาในเกม 1 ชั่วโมงเท่ากับ 1 วัน และรถมอเตอร์ไซค์ไรเดอร์';
 const NB13=['ทุกคนมีเงินสด 15,000 บาทตอนเข้าโลกปัจจุบัน คนที่มีน้อยกว่าได้รับเติมให้ครบครั้งเดียว',
  'เวลากรุงเทพฯ ในเกมเดินเร็วขึ้น 1 ชั่วโมงจริงเท่ากับ 1 วันในเกม ต้นชั่วโมงจริงคือเที่ยงคืนในเกม วันที่ สัญญาเช่าห้อง บัตรผ่านสระ ไฟถนน รถติด และของรายวันนับตามวันในเกม',
  'เช็คอินรายวันและหยกของโลกผู้ฝึกตนยังนับวันจริงเหมือนเดิม',
  'ไรเดอร์ส่งอาหารได้ยืมรถมอเตอร์ไซค์ของบริษัทฟรีระหว่างทำงาน มีให้เลือก 3 คัน รถสี่จังหวะ รถสองจังหวะ และบิ๊กไบค์ เสียงจริงต่างกันทุกคัน เลิกงานต้องคืนรถ',
  'ปุ่มขี่รถ: Enter ขึ้นรถยกขาตั้ง กดอีกครั้งลงจากรถ 3 สตาร์ทหรือดับเครื่อง 1 เกียร์ขึ้น 2 เกียร์ลงถึงเกียร์ว่างแล้วถอยหลัง 4 บีบแตร ลูกศรขึ้นออกรถ เกียร์ว่างคือบิดเร่งเครื่องเสียงดัง ลูกศรลงเบรก ซ้ายขวาเลี้ยว',
  'ขับอัตโนมัติ: ขี่อยู่แล้วกด N เลือกที่หมาย รถเข้าเกียร์เอง เร่งเอง รอรถผ่าน ข้ามถนนตามทาง แล้วจอดหน้าที่หมายเอง',
  'เรียกรถ: ตอนเป็นไรเดอร์และยังไม่ได้ขี่ กดเลข 1 ถึง 4 หรือปุ่มเรียกรถในปุ่มตามสถานการณ์บนมือถือ เลือกคันแล้วรถมาจอดข้างตัว เลิกงานแล้วปุ่มเรียกรถหายเอง',
  'ประกาศโดย รักษ์ขนม'];
 const newer=(g,x)=>/^r[2-9]\d\d$/.test(x)&&x>g;/* รอบ 215: ข่าวรอบที่ใหม่กว่าไม่นับตอนจัดลำดับข่าวรอบเก่า */
 const nPut13=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r211'))return 0;/* รอข่าวรอบ 206 ถึง 211 ลงครบตามลำดับก่อน ไม่เร่งลงข่าวรอบเก่า (ลำดับข่าวจะสลับ) */
  const mx=Math.max(0,...NEWS.map(n=>n&&!newer('r213',String(n.gd||''))&&Number.isFinite(n.id)?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r213');if(o){if(o.id<mx||NEWS.some(n=>n&&n!==o&&!newer('r213',String(n.gd||''))&&n.id===o.id)){o.id=mx+1;return 1}return 0}
  NEWS.push({id:mx+1,d:'2026-12-07',c:[C_MAP,C_SYS],gd:'r213',h:H13,b:NB13.slice()});return 1}catch(e){bad('ข่าวรอบ 213',e)}return 0};
 const newsOk13=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r213');return !!n&&!NEWS.some(x=>x&&x!==n&&!newer('r213',String(x.gd||''))&&/^r[2-9]\d\d$/.test(String(x.gd||''))&&x.id>=n.id)};
 /* ---------- ข่าวรอบ 214 (F5) ลงหลังข่าวรอบ 213 ---------- */
 const H14='รอบ 214: เสียงเครื่องรถมอเตอร์ไซค์ไต่ระดับตามรอบเครื่อง และแก้บั๊กรถ';
 const NB14=['รถมอเตอร์ไซค์ทุกคันมีเสียงเครื่องเสียงเดียวเหมือนรถจริง บิดเร่งแล้วเสียงไต่ระดับสูงขึ้นเรื่อยๆ ปล่อยคันเร่งหรือเบรกแล้วเสียงค่อยๆ ผ่อนลงจนเดินเบา ความดังเท่าเดิม',
  'ออกรถแล้วรถค่อยๆ เร่งความเร็วตามรอบเครื่อง เข้าเกียร์สูงขึ้นตอนวิ่งรอบเครื่องตกลงแล้วไต่ขึ้นใหม่ เหมือนขี่จริง',
  'รถสี่จังหวะใช้เสียงบันทึกจริงของมอเตอร์ไซค์สูบเดียวตอนเดินเบา แทนเสียงเดิมที่เป็นเสียงรถวิ่งผ่าน ซึ่งเงียบแล้วดังเป็นช่วงๆ',
  'แก้บั๊ก: ยกเลิกงานส่งของแล้ว บริษัทเรียกรถคืนทันที รถและปุ่มเรียกรถหายไป',
  'แก้บั๊ก: บนมือถือ ปุ่มรถในปุ่มตามสถานการณ์ขึ้นครบทุกปุ่ม (เดิมขึ้นแค่ปุ่มแรก) ทั้งสตาร์ท เกียร์ขึ้นลง ออกรถ เบรก เลี้ยว แตร ลงจากรถ เรียกรถ และคืนรถ',
  'เลิกงานไรเดอร์ได้ที่เมนูงานในเมือง ปุ่ม G เลือก เลิกงานไรเดอร์ คืนรถมอเตอร์ไซค์ให้บริษัท',
  'ประกาศโดย รักษ์ขนม'];
 const nPut14=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r213'))return 0;/* รอข่าวรอบ 213 ลงก่อน */
  const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r214'&&!newer('r214',String(n.gd||''))&&Number.isFinite(n.id)?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r214');if(o){if(o.id<=mx){o.id=mx+1;return 1}return 0}
  NEWS.push({id:mx+1,d:'2026-12-07',c:[C_MAP,C_SYS],gd:'r214',h:H14,b:NB14.slice()});return 1}catch(e){bad('ข่าวรอบ 214',e)}return 0};
 const newsOk14=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r214');return !!n&&!NEWS.some(x=>x&&x!==n&&!newer('r214',String(x.gd||''))&&/^r[2-9]\d\d$/.test(String(x.gd||''))&&x.id>=n.id)};
 /* ---------- ข่าวรอบ 215 (F5) ลงหลังข่าวรอบ 214 ---------- */
 const H15='รอบ 215: ได้ยินเสียงเครื่องรถของคนอื่น เป๊ปซี่ และของกินเพิ่ม';
 const NB15=['ผู้เล่นคนอื่นได้ยินเสียงเครื่องรถมอเตอร์ไซค์ของคุณตามระยะ ไกลสุด 45 ก้าว ซ้ายขวาตามทิศ เสียงไต่ขึ้นลงตามรอบเครื่องของคนขี่ ดับเครื่องแล้วเงียบ',
  'ร้านสะดวกซื้อมีเป๊ปซี่กระป๋อง เป๊ปซี่ขวด เป๊ปซี่ขวดใหญ่ เครื่องดื่มเกลือแร่ น้ำมะพร้าว และนมเปรี้ยว',
  'เครื่องดื่มขวดที่มีฝาเกลียวดื่มได้หลายครั้ง เปิดฝา ดื่ม แล้วปิดฝาเก็บไว้ดื่มต่อ เป๊ปซี่ขวดเปิดครั้งแรกมีเสียงซ่า กระป๋องเปิดแล้วดื่มรวดเดียว',
  'ของกินเพิ่ม ข้าวมันไก่ ข้าวไข่เจียวหมูสับ สปาเกตตี ซาลาเปา แซนด์วิช กล้วยหอม ช็อกโกแลต ขนมปังกรอบ ถั่วลิสงอบ และไข่ต้ม',
  'ลงจากรถด้วยปุ่ม Esc ได้เลย ไม่ต้องดับเครื่องก่อน เครื่องยังติดรออยู่ที่รถ ได้ยินตามระยะ กด Enter ขึ้นรถใหม่ ปุ่ม 3 ดับเครื่อง',
  'ประกาศโดย รักษ์ขนม'];
 const nPut15=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r214'))return 0;
  const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r215'&&!newer('r215',String(n.gd||''))&&Number.isFinite(n.id)?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r215');if(o){if(o.id<=mx){o.id=mx+1;return 1}return 0}
  NEWS.push({id:mx+1,d:'2026-12-11',c:[C_MAP,C_SYS],gd:'r215',h:H15,b:NB15.slice()});return 1}catch(e){bad('ข่าวรอบ 215',e)}return 0};
 const newsOk15=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r215');return !!n&&!NEWS.some(x=>x&&x!==n&&!newer('r215',String(x.gd||''))&&/^r[2-9]\d\d$/.test(String(x.gd||''))&&x.id>=n.id)};
 /* ---------- ข่าวรอบ 216 (F5) ลงหลังข่าวรอบ 215 ---------- */
 const H16='รอบ 216: ข้างในข้างนอกอาคารแยกกัน ปุ่ม Tab เลือกสิ่งรอบตัว และหมดสติเมื่ออดอาหาร';
 const NB16=['อยู่ในร้านสะดวกซื้อ กด A บอกเฉพาะของในร้าน อยู่นอกร้าน กด A ไม่บอกของในร้านอีกแล้ว',
  'ปุ่ม Tab ในโลกปัจจุบัน เลื่อนเลือกสิ่งรอบตัวทีละอย่าง เรียงจากใกล้ไปไกล เฉพาะฝั่งเดียวกับคุณ กด Shift Tab ย้อนกลับ เลือกแล้วล็อกเป็นเป้าหมาย กด Shift N เดินไปเอง',
  'คนในร้านกับคนนอกร้านไม่เห็นกัน ทั้งปุ่ม P ผู้เล่นรอบตัว และการเลือกเป้าผู้เล่น',
  'ความอิ่มหรือน้ำในร่างกายหมดจนเหลือศูนย์ คุณจะหมดสติล้มลง แล้วฟื้นที่เดิม ถ้าล้มบนถนนจะฟื้นที่ขอบทาง ค่าที่หมดกลับมาอยู่ระดับกลาง',
  'สมรรถภาพที่ฝึกจนถึงระดับนักกีฬา 85 ขึ้นไป จะไม่ลดลงอีกแม้หยุดออกกำลังกาย',
  'แก้เดินอัตโนมัติ (กด M หรือ Shift N) ตอนรถเยอะ เดิมรอรถเกินครึ่งวินาทีแล้วเกมสั่งหยุดกลางทางพร้อมบอกว่าเดินวนที่เดิม ตอนนี้ยืนรอรถผ่านแล้วเดินต่อเอง รอได้นานสุด 20 วินาที',
  'ประกาศโดย รักษ์ขนม'];
 const nPut16=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r215'))return 0;
  const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r216'&&!newer('r216',String(n.gd||''))&&Number.isFinite(n.id)?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r216');if(o){if(o.id<=mx){o.id=mx+1;return 1}return 0}
  NEWS.push({id:mx+1,d:'2026-12-11',c:[C_MAP,C_SYS],gd:'r216',h:H16,b:NB16.slice()});return 1}catch(e){bad('ข่าวรอบ 216',e)}return 0};
 const newsOk16=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r216');return !!n&&!NEWS.some(x=>x&&x!==n&&!newer('r216',String(x.gd||''))&&/^r[2-9]\d\d$/.test(String(x.gd||''))&&x.id>=n.id)};
 const TT16='ข้างในข้างนอกอาคาร ปุ่ม Tab และการหมดสติ รอบ 216',G16=NB16.slice(0,6);
 const gOpen16=()=>{try{menu('คู่มือ '+TT16,G16.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide16',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 216',e)}};
 const TT15='ได้ยินเสียงรถของคนอื่น เครื่องดื่มขวดดื่มได้หลายครั้ง และของกินเพิ่ม รอบ 215';
 const G15=NB15.slice(0,5).concat(['ดื่มเครื่องดื่มขวด: กด I เปิดกระเป๋า เลือกเครื่องดื่ม กด Enter แต่ละครั้งได้ผลส่วนหนึ่งของทั้งขวด รายการบอกว่ามีขวดที่เปิดแล้วดื่มได้อีกกี่ครั้ง ดื่มครั้งสุดท้ายแล้วทิ้งขวดเปล่า',
  'เสียงเปิดปิดฝาขวดตอนนี้เป็นเสียงบันทึกจริงของฝาพลาสติก กำลังหาเสียงฝาเกลียวขวดน้ำแท้มาแทน']);
 const gOpen15=()=>{try{menu('คู่มือ '+TT15,G15.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide15',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 215',e)}};
 /* ---------- คู่มือละเอียด (คู่มือเกม U หัวข้อคู่มือของใหม่) ของข่าวรอบ 213 และ 214 ---------- */
 const TT13='รถมอเตอร์ไซค์ไรเดอร์ และเสียงเครื่องตามรอบเครื่อง รอบ 213 และ 214';
 const G13=['ไรเดอร์ส่งอาหาร: กด C เปิดโทรศัพท์ เลือกแอปไรเดอร์ส่งอาหาร แล้วเปิดรับงาน บริษัทให้ยืมรถมอเตอร์ไซค์ฟรีระหว่างเปิดรับงาน รถมาจอดช่องว่างข้างตัว เกมบอกทิศ',
  'ขึ้นรถ: ก้าวไปที่รถแล้วกด Enter ลงจากรถ: กด Esc ลงได้เลย ไม่ต้องดับเครื่องก่อน เครื่องยังติดรออยู่ที่รถ หรือกด Enter เพื่อดับเครื่อง กางขาตั้ง แล้วลง',
  'ปุ่มบนรถ: ปุ่ม 3 สตาร์ทหรือดับเครื่อง ปุ่ม 1 เกียร์ขึ้นถึงเกียร์ 4 ปุ่ม 2 เกียร์ลงถึงเกียร์ว่างแล้วเป็นเกียร์ถอยหลัง ปุ่ม 4 บีบแตร',
  'ลูกศรขึ้น ออกรถ ถ้าอยู่เกียร์ว่างคือบิดคันเร่ง กดค้างเสียงเครื่องไต่สูงขึ้นเรื่อยๆ ปล่อยแล้วค่อยๆ ลง ลูกศรลง เบรก ลูกศรซ้ายขวา เลี้ยวทีละ 90 องศา',
  'เสียงเครื่อง: รถจริงมีเสียงเครื่องเสียงเดียว ระดับเสียงขึ้นลงตามรอบเครื่อง ความดังเท่าเดิม ออกรถแล้วรอบไต่ขึ้นและรถค่อยๆ เร็วขึ้น เข้าเกียร์สูงขึ้นรอบตกแล้วไต่ใหม่ เบรกแล้วรอบค่อยๆ ลงจนเดินเบา',
  'รถ 3 คันเสียงจริงต่างกัน: รถสี่จังหวะสูบเดียว รถสองจังหวะ และบิ๊กไบค์สองสูบ เปลี่ยนคันตอนยังไม่ได้ขี่ ด้วยปุ่มเลข 1 ถึง 4 หรือปุ่มเรียกรถ เลือกคันแล้วรถมาจอดข้างตัว',
  'ขับอัตโนมัติ: ขี่อยู่แล้วกด N เลือกที่หมาย รถสตาร์ทเอง เข้าเกียร์เอง รอรถหรือคนผ่านเอง แล้วจอดหน้าที่หมาย กดลูกศรเพื่อยกเลิก',
  'คืนรถ: ปิดรับงานในแอปไรเดอร์แล้วบริษัทเรียกรถคืน ระหว่างเปิดรับงานรถอยู่กับคุณตลอด ส่งของเสร็จแล้วขี่กลับไปรอออเดอร์ต่อได้ เลิกงานเองได้ที่แอปไรเดอร์ในโทรศัพท์ หรือปุ่ม G เลือก เลิกงานไรเดอร์',
  'มือถือ: ปุ่มตามสถานการณ์มีปุ่มรถครบ สตาร์ท เกียร์ขึ้น เกียร์ลง ออกรถหรือเบรก เลี้ยวซ้าย เลี้ยวขวา บีบแตร ลงจากรถ เรียกรถ และคืนรถ',
  'ขี่รถเข้าอาคารไม่ได้ จอดหน้าประตูแล้วเดินเข้า ขี่อยู่ไม่มีเสียงเท้า'];
 const gOpen13=()=>{try{menu('คู่มือ '+TT13,G13.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide13',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรถ',e)}};
 const gPut13=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r213!==gOpen13){O.r213=gOpen13;f++}if(O.r214!==gOpen13){O.r214=gOpen13;f++}if(O.r215!==gOpen15){O.r215=gOpen15;f++}if(O.r216!==gOpen16){O.r216=gOpen16;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT16)){G.push([TT16,G16.slice()]);f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT15)){G.push([TT15,G15.slice()]);f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT13);if(!e){G.push([TT13,G13.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G13.length||e[1].some((t,i)=>t!==G13[i])){e[1]=G13.slice();f++}}}catch(e){}return f};
 const ride=()=>{if(B.on)return 1;try{if(MW.sys.ride&&MW.sys.ride.on())return 1}catch(e){}/* รอบ 378 388: นั่งรถรับส่ง */try{const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return 1}catch(e){}/* รอบ 223: นั่งในรถยนต์เช่าก็ไม่มีเสียงเท้า */try{const P9=MW.sys.phone;return P9&&P9.riding&&P9.riding()?1:0}catch(e){return 0}};/* รอบ 219: นั่งซ้อนท้ายวินมอเตอร์ไซค์อยู่ก็ไม่มีเสียงเท้า */
 const selfT=()=>{const E=[],T=(c,m)=>{if(!c)E.push(m)};
  T(DIRN.length===8&&BT.length===3&&BT.every(b=>[-1,1,2,3,4].every(g=>b.sp[g]>0)&&b.sp[4]<b.sp[1]&&!!b.E&&!!b.hn&&!!b.n),'ตารางรถ ความเร็ว หรือทิศผิด');
  T(fOf(0,-1)===0&&fOf(1,0)===2&&fOf(0,1)===4&&fOf(-1,0)===6&&fOf(2,2)===-1,'แปลงทิศผิด');
  T(GN(-1)==='เกียร์ถอยหลัง'&&GN(0)==='เกียร์ว่าง'&&GN(3)==='เกียร์ 3','ชื่อเกียร์ผิด');
  T(NB13.length===8&&!NB13.some(t=>/undefined|NaN/.test(t)),'ข่าวรอบ 213 ผิด');
  T(NB14.length===7&&!NB14.some(t=>/undefined|NaN/.test(t)),'ข่าวรอบ 214 ผิด');T(NB16.length===7&&G16.length===6&&!NB16.some(t=>!t||/undefined|NaN|นิยาย/.test(t)),'ข่าวรอบ 216 ผิด');T(NB15.length===6&&G15.length===7&&!NB15.concat(G15).some(t=>!t||/undefined|NaN|นิยาย/.test(t)),'ข่าวหรือคู่มือรอบ 215 ผิด');T(G13.length===10&&!G13.some(t=>!t||/undefined|NaN|นิยาย/.test(t)),'คู่มือรถผิด');
  T(BT.every(b=>!!b.E&&b.id>0&&b.ref>0&&b.cr>b.id&&b.mx>b.cr&&b.ex>0&&b.ex<1&&b.gv>0&&b.gv<1),'ตารางรอบเครื่องผิด');
  const t0=B.t;try{for(let i=0;i<BT.length;i++){B.t=i;const b=BT[i],r0=rate(b.id),r1=rate(b.cr),r2=rate(b.mx);T(Math.abs(r0-1)<.2&&r1>r0+.5&&r2>=r1&&r2<=2.6&&rate(NaN)>=.8,'ระดับเสียงตามรอบเครื่องผิด '+b.k);
   T(SPD(2)/SPD(1)<1&&SPD(4)/SPD(3)<1,'อัตราทดเกียร์ผิด '+b.k)}}finally{B.t=t0}return E};
 MW.reg('bike',{TYV,tyOwn,tyRx,/* รอบ 336 */drvPad,/* รอบ 266 */nPut16,newsOk16,gOpen16,getOff,nPut15,newsOk15,gOpen15,TT15,G15,B,BT,TY,EV,RV,RX,rxEng,rxTick,band,rateT,TT13,G13,gOpen13,gPut13,rate,spdK,rpmTick,nPut14,newsOk14,pick,SPD,DIRN,GN,give,ret,mount,off,eng,gear,horn,thr,brake,turn,act,key,ctx,step,selfT,riderOk,nPut13,newsOk13,on:()=>!!B.on,
  init:()=>{gPut13();window.__MWRIDE=ride;window.__MWBKRX=rxEng;try{window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true)}catch(e){bad('ปุ่มตัวเลข',e)}if(!B.iv)B.iv=setInterval(drive,50)},
  leave:()=>{off(1);B.has=0;B.quit=0;rxAll()},
  start:()=>{try{nPut13();nPut14();nPut15();nPut16();gPut13();setTimeout(gPut13,4000)}catch(e){}},/* รอบ 214: ลงข่าวรอบ 213 และ 214 ตอนเริ่มโลก (ต่อจากข่าวรอบ 211 ของระบบบ้าน) ไม่รอตัวซ่อม */
  tick:()=>{const t9=Date.now();if(t9-(B.gT||0)>=2000){B.gT=t9;gPut13()}if(!B.nw&&MW.started&&typeof NEWS!=='undefined'){try{nPut13();nPut14();nPut15();nPut16();B.nw=newsOk16()?1:0}catch(e){}}tick()}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'bike'},o||{}));
 const okSt=()=>[-1,0,1,2,3,4].indexOf(B.g)>=0&&Number.isInteger(B.dir)&&B.dir>=0&&B.dir<8&&B.dir%2===0&&(!B.on||!!B.has)&&(!B.eng||!!B.has)&&(!B.mv||(!!B.on&&!!B.eng&&B.g!==0))&&(!B.auto||!!B.on)&&Number.isFinite(B.x)&&Number.isFinite(B.y);
 R('bk_st','สถานะรถมอเตอร์ไซค์ถูกต้อง (ขี่อยู่ต้องมีรถ เครื่องติดต้องมีรถ วิ่งต้องขี่อยู่ เครื่องติดและเข้าเกียร์ เกียร์ถอยหลังถึง 4 หันตามทิศหลัก)',okSt,()=>{if([-1,0,1,2,3,4].indexOf(B.g)<0)B.g=0;if(!(Number.isInteger(B.dir)&&B.dir>=0&&B.dir<8&&B.dir%2===0))B.dir=0;if(!B.has){B.on=0;B.eng=0;vClose()}if(!B.on){B.mv=0;B.auto=0}if(!B.eng||B.g===0)B.mv=0;if(!Number.isFinite(B.x)||!Number.isFinite(B.y)){B.x=S.x;B.y=S.y}});
 R('bk_mw','ขี่รถได้เฉพาะในโลกปัจจุบันนอกอาคาร',()=>!B.on||(MW.inMw&&!indoor()),()=>{off(1)},{g:2000});
 R('bk_job','มีรถของบริษัทได้เฉพาะตอนเป็นไรเดอร์ส่งของ เลิกงานต้องคืนรถ',()=>!B.has||riderOk(),()=>{ret()},{g:3000});
 R('bk_snd','เสียงเครื่องยนต์มอเตอร์ไซค์มีตัวเดียว ดังเฉพาะตอนเครื่องติด (เครื่องติดแล้วต้องมีเสียง ดับแล้วต้องเงียบ)',()=>!B.eng?!EV.v:(!!EV.v||!canV()),()=>{if(!B.eng)vClose();else rpmTick(Date.now())},{g:3000});
 R('bk_rpm','รอบเครื่องจำลองเป็นตัวเลขในช่วงจริง (0 ถึงรอบสูงสุดของรถ) ระดับเสียงอยู่ในช่วง 0.8 ถึง 2.6 เท่า',()=>!B.eng||(Number.isFinite(EV.rpm)&&EV.rpm>=0&&EV.rpm<=TY().mx*1.05),()=>{EV.rpm=TY().id});
 R('bk_rx','ตัวรับเสียงรถของผู้เล่นอื่นพร้อม เสียงรถคนอื่นไม่เกิน 6 คัน และไม่ค้างตอนอยู่ในอาคารหรือนอกโลกปัจจุบัน',()=>window.__MWBKRX===rxEng&&RV.size<=RXMAX&&(RV.size===0||(MW.inMw&&!indoor())),()=>{window.__MWBKRX=rxEng;if(!MW.inMw||indoor()||RV.size>RXMAX)rxAll()},{g:2000,e:1});
 R('bk_one','เสียงเครื่องที่เล่นอยู่เป็นไฟล์ของรถคันที่ใช้อยู่',()=>!EV.v||EV.v.n===TY().E,()=>{if(EV.v&&EV.v.n!==TY().E)vClose(1)});
 R('bk_ride','ตัวบอกว่ากำลังขี่รถ (ปิดเสียงเท้าตอนขี่) พร้อมใช้',()=>typeof window.__MWRIDE==='function',()=>{window.__MWRIDE=ride});
 R('bk_news16','ข่าวรอบ 216 อยู่ในข่าวและอยู่เหนือข่าวรอบ 200 ถึง 215',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r215')||newsOk16(),()=>{nPut16()},{g:2500});
 R('bk_news15','ข่าวรอบ 215 อยู่ในข่าวและอยู่เหนือข่าวรอบ 200 ถึง 214',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r214')||newsOk15(),()=>{nPut15()},{g:2500});
 R('bk_news14','ข่าวรอบ 214 อยู่ในข่าวและอยู่เหนือข่าวรอบ 200 ถึง 213',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r213')||newsOk14(),()=>{nPut14()},{g:2500});
 R('bk_guide','คู่มือละเอียดของรถมอเตอร์ไซค์ (ข่าวรอบ 213 และ 214) อยู่ในคู่มือของใหม่',()=>!!window.__GOPEN&&window.__GOPEN.r213===gOpen13&&window.__GOPEN.r214===gOpen13&&window.__GOPEN.r215===gOpen15&&window.__GOPEN.r216===gOpen16&&(!Array.isArray(window.__GDX)||window.__GDX.some(x=>x&&x[0]===TT13&&Array.isArray(x[1])&&x[1].length===G13.length)),()=>{gPut13()},{g:5000});
 R('bk_news','ข่าวรอบ 213 อยู่ในข่าวและอยู่เหนือข่าวรอบ 200 ถึง 212',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r211')||newsOk13(),()=>{nPut13()},{g:2000});
 R('bk_ty336','เสียงล้อมอเตอร์ไซค์ของเราดังเฉพาะตอนขี่อยู่ เครื่องติด และรถเคลื่อนที่ ความเร็วเป็นตัวเลข',()=>{const z=TYV.o;if(!z)return true;return !!(MW.inMw&&B.has&&B.on&&B.eng)&&Number.isFinite(TYV.v)&&(!z.vo||Number.isFinite(z.vo.gv))},()=>{if(TYV.o)TYV.o.stop(.2);TYV.o=null},{g:1500});
 R('bk_files','ไฟล์เสียงรถทั้ง 3 คันอยู่ในชุดเสียงพร้อมที่มา',()=>{const KB=window.__AUDIO&&window.__AUDIO.KNBY;return !KB||BT.every(b=>[b.E,b.st,b.hn].every(f=>!f||!!KB[f]))},null,{s:1});
 R('bk_self','ข้อทดสอบตัวเองของรถมอเตอร์ไซค์',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R213 bike',e);try{if(window.__MW)window.__MW.er('bike','ตั้งไฟล์',e)}catch(x){}}
