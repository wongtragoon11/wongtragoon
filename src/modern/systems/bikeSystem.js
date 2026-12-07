/* ===== รอบ 213 ไฟล์ src/modern/systems/bikeSystem.js รถมอเตอร์ไซค์ไรเดอร์ส่งอาหาร (ผู้บงการสั่ง 7 ธ.ค. 2569 12:25 13:15 13:19 13:20 เอกสารโปรเจกต์ rules/modern-world-add-r212.md)
   บริษัทให้ยืมรถฟรีตอนรับงานส่งของ เลิกงาน (เปลี่ยนไปทำงานอื่น ไม่รับงานส่งของเกิน 15 นาที ออกจากโลกปัจจุบัน หรือเลือกคืนรถ) ต้องคืนรถ
   ปุ่ม: Enter ขึ้นรถและยกขาตั้ง (ขี่อยู่ กด Enter = ดับเครื่อง กางขาตั้ง ลงจากรถ) 3 สตาร์ทหรือดับเครื่อง 1 เกียร์ขึ้น (ถึงเกียร์ 4) 2 เกียร์ลงถึงเกียร์ว่างแล้วเป็นเกียร์ถอยหลัง 4 บีบแตร
   ลูกศรขึ้น ออกรถ (เกียร์ว่าง = บิดเร่งเครื่องเสียงดัง คนรอบตัวได้ยิน) ลูกศรลง เบรก ซ้ายขวา เลี้ยวทีละ 90 องศา
   ขับอัตโนมัติ: ขี่อยู่แล้วกด N เลือกที่หมาย (หรือเมนูไปจุดส่งของ) รถสตาร์ทเอง เข้าเกียร์เอง เร่งเอง รอรถหรือคนผ่าน ข้ามถนนตามทาง แล้วจอดหน้าที่หมายเอง
   มือถือ: ปุ่มคุยเปิดเมนูรถ (ทำได้ทุกอย่างเหมือนปุ่มตัวเลขและลูกศร) ขี่อยู่ไม่มีเสียงเท้า (ฟังก์ชัน move ของเกมถาม window.__MWRIDE)
   รถให้เลือก 3 คัน เสียงต่างกันทุกคัน (ผู้บงการสั่ง 13:20 13:45) เสียงบันทึกจริงทั้งหมด ที่มาอยู่ใน KNBY:
   รถสี่จังหวะ r_mwtmop (เดินเบา) r_mwmoto (สตาร์ท เร่ง) r_mwbkhorn_1 / รถสองจังหวะ r_mwtwost (สตาร์ท) r_mwtwoid (เดินเบา) r_mwtwomv (วิ่ง) r_mwtworv (รอบสูง เร่ง) r_mwbkhorn_2 / บิ๊กไบค์ r_mwbigid (เดินเบาและเร่ง) r_mwthorn / เบรก r_mwtbrk ===== */
try{(()=>{const MW=window.__MW;if(!MW)return;
 const B={t:0,rvT:0,bf:'',has:0,on:0,eng:0,g:0,dir:0,mv:0,auto:0,goal:null,x:0,y:0,T:0,n:0,w0:0,wT:0,wN:0,bed:0,lastDel:0,quit:0,hint:0,err:0,lend:0,back:0,rev:0,horn:0,moved:0,iv:0};
 const GMAX=4,IDLE=900000;
 const BT=[{k:'four',n:'รถสี่จังหวะ 110 ซีซี เสียงเรียบ',I:'r_mwtmop_1',D:'',R:'',st:'',hn:'r_mwbkhorn_1',sp:{'-1':600,'1':330,'2':240,'3':180,'4':140}},
  {k:'two',n:'รถสองจังหวะ เสียงแผดแหลม',I:'r_mwtwoid_1',D:'r_mwtwomv_1',R:'r_mwtworv_1',st:'r_mwtwost_1',hn:'r_mwbkhorn_2',sp:{'-1':600,'1':300,'2':210,'3':160,'4':125}},
  {k:'big',n:'บิ๊กไบค์สองสูบ เสียงทุ้มกระหึ่ม',I:'r_mwbigid_1',D:'',R:'',st:'',hn:'r_mwthorn_1',sp:{'-1':650,'1':280,'2':190,'3':140,'4':110}}];/* รอบ 213 ส่วนที่ 5 (14:27): เสียงเครื่องเป็นลูปเดินเบา วิ่ง และรอบสูง แยกชั้นกัน สลับด้วยความดังเร็ว ไม่ทับกัน ไม่ใช้เสียงรถวิ่งผ่าน (r_mwmoto) กับรถของผู้เล่น */
 const TY=()=>BT[B.t]||BT[0],SPD=g=>TY().sp[g]||330;
 const DIRN=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
 const DXF=[0,1,1,1,0,-1,-1,-1],DYF=[-1,-1,0,1,1,1,0,-1];
 const GN=g=>g<0?'เกียร์ถอยหลัง':g===0?'เกียร์ว่าง':'เกียร์ '+g;
 const fOf=(dx,dy)=>{for(let i=0;i<8;i++)if(DXF[i]===dx&&DYF[i]===dy)return i;return -1};
 const bad=(w,e)=>{B.err++;MW.er('bike',w,e)};
 const say=t=>{try{MW.tell(t)}catch(e){}};
 const fx=(g,d,v)=>{try{const A=MW.sys.audio;if(A&&A.fx)A.fx(g,d||0,v)}catch(e){}};
 const mp=a=>{try{if(typeof HOOK!=='undefined'&&HOOK.mpAct)HOOK.mpAct(a)}catch(e){}};/* คนรอบตัวได้ยินเสียงรถของเจ้าตามระยะ */
 const knw=()=>{try{const U=window.__AUDIO,T=TY();if(U&&U.knWant)[T.I,T.D,T.R,T.st,T.hn].forEach(f=>{if(f)U.knWant(f,1)})}catch(e){}};
 const pl=(f,v)=>{try{const A=MW.sys.audio;if(f&&A&&A.play)A.play(f,{g:v,bus:'sfx'})}catch(e){}};
 const LV=.004;/* ชั้นที่ไม่ได้ใช้เบาจนไม่ได้ยินแต่ยังเล่นอยู่ สลับชั้นได้ทันที (ตัวจัดลูปไม่เปลี่ยนความเร็วเสียง และเปลี่ยนชื่อลูปในชั้นเดียวจะจางทับกัน 1.4 วินาที) */
 const bedOn=()=>{try{if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function'||!B.eng)return;const T=TY(),go=B.mv||B.auto,rv=(B.rvU||0)>Date.now();knw();
  let gI=go?(T.D?LV:.6):(rv&&!T.R?.9:.42);const gD=go&&T.D?.62:LV,gR=rv&&T.R?.85:LV;if(rv&&T.R)gI=LV;
  HOOK.bedSet('mwbkI',T.I,gI,0,20000,1,.08);if(T.D)HOOK.bedSet('mwbkD',T.D,gD,0,20000,1,.08);if(T.R)HOOK.bedSet('mwbkR',T.R,gR,0,20000,1,.08);B.bed=1}catch(e){bad('เสียงเครื่องยนต์',e)}};
 const bedOff=()=>{try{if(typeof HOOK!=='undefined'&&typeof HOOK.bedSet==='function')['mwbkI','mwbkD','mwbkR'].forEach(id=>HOOK.bedSet(id,null,0))}catch(e){}B.bed=0};
 const W0=()=>MW.sys.world;
 const J9=()=>{const J=MW.sys.job;return J&&J.J?J.J:null};
 const indoor=()=>{try{const w=W0();if(w&&typeof w.indoorNow==='function'&&w.indoorNow())return true;const HM=MW.sys.home;return !!(HM&&HM.inB&&HM.inB())}catch(e){return false}};
 const riderOk=()=>{const j=J9();if(j&&j.k==='del')return true;if(j&&j.k)return false;return !!B.lastDel&&Date.now()-B.lastDel<IDLE};
 const dist=()=>Math.max(Math.abs(S.x-B.x),Math.abs(S.y-B.y));
 const dirTxt=()=>{try{const w=W0(),d=dist();return d<1?'ตรงนี้':((w&&w.dirTo?w.dirTo(B.x-S.x,B.y-S.y):'')+' ห่าง '+d+' ก้าว')}catch(e){return ''}};
 const isPt=(x,y)=>{try{return typeof W!=='undefined'&&Array.isArray(W)&&W.some(o=>o&&o.mw&&o.x===x&&o.y===y)}catch(e){return false}};
 const ptNear=()=>isPt(S.x,S.y);/* ยืนบนจุดประตู ป้าย หรือจุดส่งของ: Enter ใช้กับจุดนั้น ก้าวไปที่รถแล้วกด Enter ขึ้นรถ */
 const spot=()=>{for(const f of [2,6,4,0]){const x=S.x+DXF[f],y=S.y+DYF[f];let mb='x';try{mb=MW.blk?MW.blk(x,y,S.x,S.y):''}catch(e){}if(!mb&&!isPt(x,y))return [x,y,f]}return [S.x,S.y,-1]};/* รอบ 213 (ผู้บงการถาม 13:54 รถอยู่ไหน): จอดรถช่องว่างติดตัวที่ไม่ใช่จุดป้ายหรือประตู */
 const give=()=>{if(B.has)return;B.has=1;B.on=0;B.eng=0;B.g=0;B.mv=0;B.auto=0;B.goal=null;const sp=spot();B.x=sp[0];B.y=sp[1];B.lastDel=Date.now();B.lend++;knw();
  say('บริษัทให้ยืมรถมอเตอร์ไซค์ส่งอาหารฟรีระหว่างทำงาน มีให้เลือก 3 คัน ตอนนี้เป็น'+TY().n+' จอดอยู่'+(sp[2]<0?'ตรงที่เจ้ายืน':'ทางทิศ'+DIRN[sp[2]]+'ของเจ้า ห่าง 1 ก้าว ก้าวไปที่รถ')+' แล้วกด Enter ขึ้นรถ หรือกดปุ่มคุยเปิดเมนูรถเพื่อเปลี่ยนรถ เลิกงานแล้วต้องคืนรถ')};
 const off=q=>{const was=B.on;B.mv=0;B.auto=0;B.goal=null;B.w0=0;B.eng=0;bedOff();if(was){B.on=0;B.x=S.x;B.y=S.y;if(!q)say('ดับเครื่อง กางขาตั้ง ลงจากรถแล้ว รถจอดอยู่ตรงนี้')}};
 const ret=why=>{if(!B.has)return;off(1);B.has=0;B.g=0;B.dir=0;B.back++;say(why||'คืนรถมอเตอร์ไซค์ให้บริษัทแล้ว')};
 const mount=()=>{if(!B.has){say('ยังไม่มีรถ ต้องรับงานส่งของก่อน บริษัทจึงให้ยืมรถ');return}if(B.on)return;if(indoor()){say('อยู่ในอาคาร ขี่รถไม่ได้');return}if(dist()>1){say('รถอยู่ทาง'+dirTxt()+' ต้องเดินไปที่รถก่อน');return}
  try{posAllow();S.x=B.x;S.y=B.y;posNote()}catch(e){bad('ขึ้นรถ',e)}walk=false;B.on=1;B.mv=0;B.auto=0;B.T=0;
  say('นั่งบน'+TY().n+' ยกขาตั้งขึ้นแล้ว หันหน้าไปทางทิศ'+DIRN[B.dir]+' '+GN(B.g)+(B.hint?'':' กด 3 สตาร์ท 1 เกียร์ขึ้น 2 เกียร์ลง 4 บีบแตร ลูกศรขึ้นออกรถ ลงเบรก ซ้ายขวาเลี้ยว กด N เลือกที่หมายแล้วรถขับไปเอง Enter ลงจากรถ'));B.hint=1};
 const eng=()=>{if(!B.on)return;if(B.eng){B.mv=0;B.auto=0;B.goal=null;B.eng=0;bedOff();say('ดับเครื่องแล้ว');return}B.eng=1;const T=TY();B.stU=Date.now()+(T.st?3300:0);if(T.st)pl(T.st,.8);setTimeout(()=>{try{if(B.eng)bedOn()}catch(e){}},T.st?3300:50);say('สตาร์ทเครื่องติดแล้ว '+GN(B.g))};
 const gear=d=>{if(!B.on)return;let g=B.g;if(d>0){if(g>=GMAX){say('เกียร์ '+GMAX+' สูงสุดแล้ว');return}g=g<0?0:g+1}else{if(g<0){say('อยู่เกียร์ถอยหลังแล้ว');return}g--}
  B.auto=0;B.goal=null;if(g===0||(g<0)!==(B.g<0))B.mv=0;B.g=g;if(B.eng)bedOn();say(GN(g))};
 const horn=()=>{if(!B.has)return;pl(TY().hn,.85);mp('mwthorn');B.horn++};
 const rev=()=>{const T=TY(),now=Date.now(),d=T.R?900:700;B.rev++;B.rvU=now+d;bedOn();clearTimeout(B.rvT);B.rvT=setTimeout(()=>{try{bedOn()}catch(e){}},d+40);if(now-(B.rvS||0)>2500){B.rvS=now;say('บิดคันเร่ง เครื่องคำราม')}};
 const pick=()=>{if(!B.has){say('ยังไม่มีรถ ต้องรับงานส่งของที่ป้ายรับสมัครงานก่อน');return}if(B.on){say('ลงจากรถก่อนจึงเรียกหรือเปลี่ยนรถได้');return}if(indoor()){say('ออกไปข้างนอกก่อน รถเข้ามาในอาคารไม่ได้');return}
  try{menu('เรียกรถมอเตอร์ไซค์ของบริษัท เลือกคัน',BT.map((b,i)=>({t:b.n+(i===B.t?' คันที่ใช้อยู่':''),i})),{mw:'bike',ent:x=>{if(!x||!Number.isInteger(x.i)||!BT[x.i])return;mode='play';mn=null;if(B.on||!B.has||indoor())return;B.t=x.i;knw();const sp=spot();B.x=sp[0];B.y=sp[1];B.call=(B.call|0)+1;say('บริษัทส่ง'+BT[x.i].n+'มาจอด'+(sp[2]<0?'ตรงที่เจ้ายืน':'ทางทิศ'+DIRN[sp[2]]+'ของเจ้า ห่าง 1 ก้าว ก้าวไปที่รถ')+' แล้วกด Enter ขึ้นรถ')}})}catch(e){bad('เมนูเรียกรถ',e)}};/* รอบ 213 ส่วนที่ 6 (14:32): เรียกรถมาจอดข้างตัวและเลือกคันได้ทุกที่นอกอาคาร ตอนเป็นไรเดอร์ เลิกงานแล้วปุ่มหายเอง */
 const thr=()=>{if(!B.on)return;if(!B.eng){say('เครื่องยังไม่ติด กด 3 สตาร์ทก่อน');return}if(B.g===0){rev();return}if(B.mv)return;B.mv=1;B.T=0;bedOn();say((B.g<0?'ถอยรถไปทางทิศ'+DIRN[(B.dir+4)%8]:'ออกรถไปทางทิศ'+DIRN[B.dir])+' '+GN(B.g))};
 const brake=q=>{const was=B.mv||B.auto;B.mv=0;B.auto=0;B.goal=null;B.w0=0;if(B.eng)bedOn();if(!q)say(was?'เบรก จอดรถแล้ว':'รถจอดอยู่')};
 const turn=d=>{B.dir=(B.dir+(d>0?2:6))%8;say('เลี้ยว'+(d>0?'ขวา':'ซ้าย')+' หันไปทางทิศ'+DIRN[B.dir])};
 const act=n=>{if(n===1)gear(1);else if(n===2)gear(-1);else if(n===3)eng();else if(n===4)horn()};
 /* ---------- ปุ่ม: ลูกศรและ Enter ผ่านตัวกั้นคำสั่งของร่าง ปุ่มตัวเลข 1 ถึง 4 ดักเฉพาะตอนขี่อยู่ ---------- */
 const key=a=>{try{if(!MW.inMw||!B.has)return false;
  if(!B.on){if(a==='enter'&&dist()<=1&&!ptNear()&&!indoor()){mount();return true}return false}
  if(a==='enter'){off();return true}
  if(a==='fwd'||a==='back'||a==='left'||a==='right'){if(B.auto){brake(1);say('ยกเลิกขับอัตโนมัติ จอดรถแล้ว');return true}if(a==='fwd')thr();else if(a==='back')brake();else turn(a==='right'?1:-1);return true}
  return false}catch(e){bad('ปุ่มบนรถ',e);return false}};
 const DK={Digit1:1,Digit2:2,Digit3:3,Digit4:4,Numpad1:1,Numpad2:2,Numpad3:3,Numpad4:4};
 const kd=e=>{try{if(!B.has||!MW.inMw||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;const n=DK[e.code];if(!n)return;if(typeof mode!=='undefined'&&mode!=='play')return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;if(!B.on){if(indoor())return;e.preventDefault();e.stopImmediatePropagation();pick();return}e.preventDefault();e.stopImmediatePropagation();act(n)}catch(x){bad('ปุ่มตัวเลขบนรถ',x)}};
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
  if(!d){const nm=g.n?' '+g.n:'ที่หมาย';B.auto=0;B.mv=0;B.goal=null;B.w0=0;B.g=0;if(B.eng)bedOn();say(d0<=1?'ถึง'+nm+'แล้ว จอดรถให้ เกียร์ว่าง เครื่องยังติดอยู่ กด Enter ลงจากรถ':'หาทางขับไป'+nm+'ไม่ได้ จอดรถแล้ว');return}
  const f=fOf(d[0],d[1]);if(f<0){brake(1);return}
  const r=step(f);
  if(!r){if(f%2===0)B.dir=f;B.w0=0;B.n++;const want=B.n>12?3:B.n>4?2:1;if(want!==B.g){B.g=want;bedOn();say(GN(want))}return}
  if(r==='in'){B.auto=0;B.goal=null;B.w0=0;B.g=0;if(B.eng)bedOn();say('ถึงหน้าอาคารแล้ว จอดรถ เกียร์ว่าง กด Enter ลงจากรถแล้วเดินเข้าไป');return}
  if(r==='err'){brake(1);say('ขับต่อไม่ได้ จอดรถแล้ว');return}
  if(!B.w0){B.w0=now;B.wN++;B.n=0;if(B.g!==1){B.g=1;bedOn()}say('รอทางว่าง'+(r!=='blk'?' '+r:'')+' แล้วขับต่อเอง')}
  else if(now-B.w0>20000){B.auto=0;B.goal=null;B.w0=0;B.g=0;if(B.eng)bedOn();say('ทางยังไม่ว่างนานเกินไป จอดรถแล้ว กด N เลือกที่หมายใหม่ หรือขับเองด้วยลูกศร')}};
 const drive=()=>{try{if(!B.on)return;if(!MW.inMw||indoor()){off(1);return}const now=Date.now();if(B.eng&&now>(B.stU||0)&&now-(B.mxT||0)>700){B.mxT=now;bedOn()}
  if(walk&&goal){const g=goal;walk=false;if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y))return;B.goal=g;B.auto=1;B.mv=0;B.n=0;B.w0=0;B.T=now;
   if(!B.eng){B.eng=1;B.stU=now+(TY().st?3300:0);if(TY().st)pl(TY().st,.8)}if(B.g<=0)B.g=1;bedOn();say('ขับอัตโนมัติไป'+(g.n?' '+g.n:'ที่หมาย')+' รถเข้าเกียร์เอง รอรถผ่านเอง กดลูกศรเพื่อหยุด');return}
  if(typeof mode!=='undefined'&&mode!=='play')return;
  if(B.auto){if(now-B.T<SPD(B.g))return;B.T=now;autoStep(now);return}
  if(!B.mv||!B.eng||B.g===0)return;if(now-B.T<SPD(B.g))return;B.T=now;
  const r=step(B.g<0?(B.dir+4)%8:B.dir);
  if(r){B.mv=0;if(B.g>=2)fx('mwtbrk',0,.5);if(B.eng)bedOn();say(r==='in'?'ขี่รถเข้าในอาคารไม่ได้ จอดรถหน้าประตูแล้ว':(r==='blk'||r==='err')?'หยุดรถแล้ว':r+' หยุดรถแล้ว')}
 }catch(e){bad('ขี่รถ',e)}};
 /* ---------- ยืมและคืนรถตามงานส่งของ ---------- */
 const tick=()=>{try{if(!MW.inMw)return;const j=J9();
  if(j&&j.k==='del'){B.lastDel=Date.now();if(!B.has&&!B.quit&&!indoor())give()}
  else{B.quit=0;if(B.has&&!riderOk())ret(j&&j.k?'เปลี่ยนไปทำงานอื่น คืนรถมอเตอร์ไซค์ให้บริษัทแล้ว':'ไม่ได้รับงานส่งของนานเกิน 15 นาที บริษัทเรียกรถมอเตอร์ไซค์คืนแล้ว')}}catch(e){bad('ยืมคืนรถ',e)}};
 /* ---------- เมนูรถในปุ่มคุย (มือถือใช้แทนปุ่มตัวเลขและลูกศร) ---------- */
 const ctx=add=>{try{if(!MW.inMw||!B.has||indoor())return;
  if(B.on){add(B.eng?'ดับเครื่อง (ปุ่ม 3)':'สตาร์ทเครื่อง (ปุ่ม 3)',()=>eng(),'mwmoto',0);add('เกียร์ขึ้น ตอนนี้'+GN(B.g)+' (ปุ่ม 1)',()=>gear(1),'mwmoto',0);add('เกียร์ลง (ปุ่ม 2)',()=>gear(-1),'mwmoto',0);
   add(B.mv||B.auto?'เบรก จอดรถ (ลูกศรลง)':B.g===0?'บิดเร่งเครื่อง (ลูกศรขึ้น)':'ออกรถ (ลูกศรขึ้น)',()=>{if(B.mv||B.auto)brake();else thr()},'mwmoto',0);
   add('เลี้ยวซ้าย (ลูกศรซ้าย)',()=>turn(-1),'mwmoto',0);add('เลี้ยวขวา (ลูกศรขวา)',()=>turn(1),'mwmoto',0);add('บีบแตร (ปุ่ม 4)',()=>horn(),'mwthorn',0);add('ลงจากรถ (Enter)',()=>off(),'mwmoto',0);return}
  if(dist()<=1)add('ขึ้นขี่'+TY().n+' (Enter)',()=>mount(),'mwmoto',0);
  add('เรียกรถมาจอดข้างตัว เลือกคัน ตอนนี้'+TY().n+' (เลข 1 ถึง 4)',()=>pick(),'mwmoto',0);
  add('คืนรถให้บริษัท',()=>{B.quit=1;ret()},'mwmoto',0)}catch(e){bad('เมนูรถ',e)}};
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
 const nPut13=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r211'))return 0;/* รอข่าวรอบ 206 ถึง 211 ลงครบตามลำดับก่อน ไม่เร่งลงข่าวรอบเก่า (ลำดับข่าวจะสลับ) */
  const mx=Math.max(0,...NEWS.map(n=>n&&Number.isFinite(n.id)?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r213');if(o){if(o.id<mx||NEWS.some(n=>n&&n!==o&&n.id===o.id)){o.id=mx+1;return 1}return 0}
  NEWS.push({id:mx+1,d:'2026-12-07',c:[C_MAP,C_SYS],gd:'r213',h:H13,b:NB13.slice()});return 1}catch(e){bad('ข่าวรอบ 213',e)}return 0};
 const newsOk13=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r213');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r2\d\d$/.test(String(x.gd||''))&&x.id>=n.id)};
 const ride=()=>B.on?1:0;
 const selfT=()=>{const E=[],T=(c,m)=>{if(!c)E.push(m)};
  T(DIRN.length===8&&BT.length===3&&BT.every(b=>[-1,1,2,3,4].every(g=>b.sp[g]>0)&&b.sp[4]<b.sp[1]&&!!b.I&&!!b.hn&&!!b.n),'ตารางรถ ความเร็ว หรือทิศผิด');
  T(fOf(0,-1)===0&&fOf(1,0)===2&&fOf(0,1)===4&&fOf(-1,0)===6&&fOf(2,2)===-1,'แปลงทิศผิด');
  T(GN(-1)==='เกียร์ถอยหลัง'&&GN(0)==='เกียร์ว่าง'&&GN(3)==='เกียร์ 3','ชื่อเกียร์ผิด');
  T(NB13.length===8&&!NB13.some(t=>/undefined|NaN/.test(t)),'ข่าวรอบ 213 ผิด');return E};
 MW.reg('bike',{B,BT,TY,pick,SPD,DIRN,GN,give,ret,mount,off,eng,gear,horn,thr,brake,turn,act,key,ctx,step,selfT,riderOk,nPut13,newsOk13,on:()=>!!B.on,
  init:()=>{window.__MWRIDE=ride;try{window.addEventListener('keydown',kd,true)}catch(e){bad('ปุ่มตัวเลข',e)}if(!B.iv)B.iv=setInterval(drive,50)},
  leave:()=>{off(1);B.has=0;B.quit=0},
  tick});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'bike'},o||{}));
 const okSt=()=>[-1,0,1,2,3,4].indexOf(B.g)>=0&&Number.isInteger(B.dir)&&B.dir>=0&&B.dir<8&&B.dir%2===0&&(!B.on||!!B.has)&&(!B.eng||!!B.on)&&(!B.mv||(!!B.on&&!!B.eng&&B.g!==0))&&(!B.auto||!!B.on)&&Number.isFinite(B.x)&&Number.isFinite(B.y);
 R('bk_st','สถานะรถมอเตอร์ไซค์ถูกต้อง (ขี่อยู่ต้องมีรถ เครื่องติดต้องขี่อยู่ วิ่งต้องเครื่องติดและเข้าเกียร์ เกียร์ถอยหลังถึง 4 หันตามทิศหลัก)',okSt,()=>{if([-1,0,1,2,3,4].indexOf(B.g)<0)B.g=0;if(!(Number.isInteger(B.dir)&&B.dir>=0&&B.dir<8&&B.dir%2===0))B.dir=0;if(!B.has)B.on=0;if(!B.on){B.eng=0;B.mv=0;B.auto=0;bedOff()}if(!B.eng||B.g===0)B.mv=0;if(!Number.isFinite(B.x)||!Number.isFinite(B.y)){B.x=S.x;B.y=S.y}});
 R('bk_mw','ขี่รถได้เฉพาะในโลกปัจจุบันนอกอาคาร',()=>!B.on||(MW.inMw&&!indoor()),()=>{off(1)},{g:2000});
 R('bk_job','มีรถของบริษัทได้เฉพาะตอนเป็นไรเดอร์ส่งของ เลิกงานต้องคืนรถ',()=>!B.has||riderOk(),()=>{ret()},{g:3000});
 R('bk_snd','เสียงเครื่องยนต์มอเตอร์ไซค์ดังเฉพาะตอนเครื่องติด',()=>!!B.bed===!!B.eng,()=>{if(B.eng)bedOn();else bedOff()},{g:6000});
 R('bk_ride','ตัวบอกว่ากำลังขี่รถ (ปิดเสียงเท้าตอนขี่) พร้อมใช้',()=>typeof window.__MWRIDE==='function',()=>{window.__MWRIDE=ride});
 R('bk_news','ข่าวรอบ 213 อยู่ในข่าวและเป็นข่าวล่าสุดของรอบ 200 ขึ้นไป',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r211')||newsOk13(),()=>{nPut13()},{g:2000});
 R('bk_files','ไฟล์เสียงรถทั้ง 3 คันอยู่ในชุดเสียงพร้อมที่มา',()=>typeof KNBY==='undefined'||BT.every(b=>[b.I,b.D,b.R,b.st,b.hn].every(f=>!f||!!KNBY[f])),null,{s:1});
 R('bk_self','ข้อทดสอบตัวเองของรถมอเตอร์ไซค์',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R213 bike',e);try{if(window.__MW)window.__MW.er('bike','ตั้งไฟล์',e)}catch(x){}}
