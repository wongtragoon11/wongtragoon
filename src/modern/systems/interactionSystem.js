/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/interactionSystem.js การโต้ตอบ: ประตูมิติ ป้าย ด่าน ปุ่มนาฬิกา ข่าว F5 คู่มือ U (กฎหมวด 31 ข้อ 31.4.1 31.4.10 31.4.12)
   ประตูมิติในหมู่บ้านลำธารใส (311,305 ห่างแท่นค่ายกลข้ามโลกไปทางตะวันออก 5 ก้าว) ไปลานประตูมิติของหมู่บ้านรื่นรมย์ และประตูมิติกลับ อยู่บนลานเดียวกัน
   เฟส 1 เปิดเฉพาะบัญชีที่ได้รับอนุญาต (MW.OPEN=false) ผู้เล่นอื่นได้ยินว่าประตูยังปิด ผู้ที่ไม่ได้รับอนุญาตแต่อยู่ในโลกปัจจุบัน (ตรวจสองครั้งติดกันห่าง 2 วินาที) ถูกส่งกลับหมู่บ้าน
     10 วินาทีแรกหลังเข้าเกมยังไม่ส่งกลับ (รอบัญชีโหลดเสร็จ บัญชีที่ได้รับอนุญาตโหลดหน้าใหม่ในโลกปัจจุบันต้องไม่ถูกส่งกลับเพราะตรวจสิทธิ์เร็วเกินไป)
   ข้ามประตูมิติ: ไม่ใช้ tele (tele เล่นเสียงร่ายวิชาของโลกบำเพ็ญเพียร) ทำงานเท่ากับ tele ทุกขั้น เสียงเป็นเสียงประตูมิติชุดใหม่ คนรอบตัวได้ยินด้วยรหัส mwtp (ออกจากที่เดิม) และ mwtpin (มาถึงที่ใหม่)
     ข้ามไม่ได้ตอนรับทัณฑ์สายฟ้า และตอนอยู่บนเรือเหาะ สัตว์อสูรที่ออกมาอยู่ถูกเก็บเข้าแหวน ผู้ติดตามจากสำนักรอที่หมู่บ้าน
   บนโลกปัจจุบัน: เหาะไม่ได้ ใช้วิชาไม่ได้ นั่งสมาธิไม่ได้ สัตว์อสูรออกจากแหวนไม่ได้ (แก้ที่ฟังก์ชันต้นฉบับ canFly A.fly useSlot A.med summon) ด่านคอยเก็บกวาดซ้ำทุก 2 วินาที
   ปุ่มใหม่ Shift เท่ากับ (KEYS S+Equal) นาฬิกา ใช้ได้ทุกที่ บอกเวลาไทย วันที่ และช่วงของวัน ในโลกปัจจุบันบอกไฟถนนและช่วงเวลาเร่งด่วนด้วย ผูกครบ KEYS MAIN หมวดแผนที่ของเมนูโทรศัพท์ และแผงปุ่มสัมผัส ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const Wd=()=>MW.sys.world,TW=()=>MW.sys.time,STM=()=>MW.sys.state&&MW.sys.state.ST,AUS=()=>MW.sys.audio;
 const VP=[311,305],VB=[311,306];/* ประตูมิติในหมู่บ้านลำธารใส และจุดยืนตอนกลับมา (ใต้ประตู 1 ก้าว) */
 const KEY='S+Equal',ACT='mwclock',MAINL='นาฬิกา บอกเวลา วันที่ และช่วงของวัน (Shift ปุ่มเท่ากับ)',PADL='นาฬิกา',PADA='ปุ่ม นาฬิกา บอกเวลาและวันที่ Shift เท่ากับ';
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|กฎฐานข้อมูล/;/* กฎหมวด 31 ข้อ 31.7 ข้อ 5 */
 const SAYRX=/^(เคลื่อนย้ายสู่ |กิน|ดื่ม|ดูดซับ|เรียนรู้ |สวม|ถอด|ทิ้งแล้ว|ลุกขึ้นจากการนั่งสมาธิ|เสียงบรรยากาศ|เสียงพูดของเกม|ได้รับ: |เข้าสู่ (สำนัก|หุบเขาโอสถ|อาราม)|สังหาร )|เกิดใหม่แล้ว$|ฟื้นที่ลานเกิด|แก้ไขอัตโนมัติแล้ว|ยินดีต้อนรับสู่มรรคาเซียนออนไลน์/;/* ข้อความที่ระบบเสียงเดิมจับไปเล่นเสียงประกอบ (SAYR) ข้อความของโลกปัจจุบันห้ามตรงรูปแบบเหล่านี้ */
 const LORE='โลกปัจจุบันคือโลกที่ปราณเหือดแห้งไปนานแล้ว ไม่มีใครฝึกตนได้ ผู้คนจึงคิดค้นเครื่องจักร ไฟฟ้า รถยนต์ และโทรศัพท์ใช้แทนวิชา บนโลกนั้นเหาะไม่ได้ ใช้วิชาไม่ได้ นั่งสมาธิไม่ได้ ไม่มีอสูร ทั้งโลกปลอดภัย ประตูมิติบานนี้พาไปลานประตูมิติของหมู่บ้านรื่นรมย์';
 const TXT={
  closed:'ประตูมิติสู่โลกปัจจุบัน กรอบประตูเป็นโลหะเรียบเย็นเฉียบ ไม่มีลวดลายแบบค่ายกล ตอนนี้ปิดสนิท ยังใช้เดินทางไม่ได้ ผู้เฒ่าในหมู่บ้านเล่าว่าอีกฟากคือโลกที่ปราณเหือดแห้ง ผู้คนใช้เครื่องจักรแทนวิชา',
  first:'เจ้าก้าวผ่านประตูมิติ ลืมตาขึ้นที่ลานประตูมิติ หมู่บ้านรื่นรมย์ โลกปัจจุบัน ปราณรอบตัวเหือดแห้ง ใช้วิชาไม่ได้ เหาะไม่ได้ ข้างหน้าทางเหนือคือประตูมิติ เลยไปคือถนนเลียบเมือง ข้ามทางม้าลายกลางไปถึงประตูหมู่บ้านรื่นรมย์ ป้ายแผนที่ย่านอยู่ทางตะวันออก ห่าง 6 ก้าว กด M เลือกที่หมายแล้วเดินไปได้ กด Shift เท่ากับ ฟังเวลา',
  arrive:'เจ้าก้าวผ่านประตูมิติ มายืนที่ลานประตูมิติ หมู่บ้านรื่นรมย์ โลกปัจจุบัน',
  back:'เจ้าก้าวผ่านประตูมิติ กลับมายืนข้างประตูมิติในหมู่บ้านลำธารใส ปราณกลับมาไหลเวียนตามเดิม',
  kick:'โลกปัจจุบันยังไม่เปิดรับผู้มาเยือน ประตูมิติส่งเจ้ากลับหมู่บ้านลำธารใส',
  broken:'ประตูมิติยังใช้ไม่ได้ชั่วคราว ลองใหม่อีกครั้ง',
  pet:'สัตว์อสูรข้ามประตูมิติไม่ได้ เกมเก็บเข้าแหวนให้แล้ว',
  petIn:'สัตว์อสูรออกมาในโลกปัจจุบันไม่ได้ เกมเก็บเข้าแหวนให้แล้ว',
  fol:'ผู้ติดตามจากสำนักรอเจ้าอยู่ที่หมู่บ้านลำธารใส',
  tb:'กำลังรับทัณฑ์สายฟ้า ก้าวผ่านประตูมิติไม่ได้',
  boat:'ลงจากเรือเหาะก่อน ประตูมิติรับเฉพาะผู้ที่เดินเท้า'};
 const XS={n:0,last:'',t:0,pet:0,kick:0,fix:0};
 const folN=()=>{try{const p=S.ps;return p&&Array.isArray(p.npcs)?p.npcs.filter(n=>n&&n.f===1&&n.n&&!n.m).length:0}catch(e){return 0}};
 /* ข้ามประตูมิติ: ทำงานเท่ากับ tele ทุกขั้น (ย้ายตำแหน่ง ยกเลิกการร่าย ลงพื้น เลิกสมาธิ หยุดเดิน) เปลี่ยนเฉพาะเสียง */
 const cross=(dest,dir)=>{try{
   if(typeof TB!=='undefined'&&TB&&TB.on){say(TXT.tb);return false}
   if(S.boat){say(TXT.boat);return false}
   let pet=0;try{if(PETAPI9&&PETAPI9.out()){PETAPI9.put();pet=1}}catch(e){}
   if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}}
   const A0=AUS();try{if(A0)A0.xing(0)}catch(e){}
   posAllow();if(CAST.on)castCancel();S.x=dest[0];S.y=dest[1];posNote();S.alt=0;S.med=false;walk=false;PEND=null;goal=null;target=null;auto=false;mode='play';mn=null;
   try{if(HOOK.mpAct)HOOK.mpAct('mwtp')}catch(e){}
   try{if(A0)A0.xing(1)}catch(e){}
   XS.n++;XS.last=dir;XS.t=Date.now();XS.pet=pet;MW.note('ข้ามประตูมิติ '+dir);return true}catch(e){MW.er('act','ข้ามประตูมิติ',e);return false}};
 const tail=()=>(XS.pet?' '+TXT.pet:'')+(folN()?' '+TXT.fol:'');
 const go=()=>{try{if(!MW.ok())return say(TXT.closed);const W0=Wd(),ST=STM();if(!W0||!ST)return say(TXT.broken);const first=!ST.has();
   if(!cross([W0.X0+W0.ARR[0],W0.Y0+W0.ARR[1]],'ไปโลกปัจจุบัน'))return;S.f=0;
   try{ST.ensure();ST.tx(d=>{d.visits=Math.min(1e6,(Number.isInteger(d.visits)?d.visits:0)+1);d.last=MW.sys.state.sNow();if(d.first>d.last)d.first=d.last},true)}catch(e){MW.er('act','บันทึกการมาถึง',e)}
   let tt='';try{tt=' '+TW().shortTxt()}catch(e){}say((first?TXT.first:TXT.arrive+tt)+tail())}catch(e){MW.er('act','ไปโลกปัจจุบัน',e)}};
 const back=msg=>{if(cross(VB,'กลับหมู่บ้าน'))say(msg+tail())};
 /* ---------- จุดที่กด Enter ได้ ---------- */
 function gateV(){try{if(!MW.ok())return say(TXT.closed);
   menu('ประตูมิติสู่โลกปัจจุบัน',[{t:'ก้าวผ่านประตูมิติ ไปหมู่บ้านรื่นรมย์ โลกปัจจุบัน',a:'go'},{t:'ฟังเรื่องของโลกปัจจุบัน',a:'info'},{t:'ยังไม่ไป ปิดเมนู',a:'x'}],{mw:'gate',ent:x=>{if(!x)return;if(x.a==='info')return say(LORE,1);mode='play';mn=null;if(x.a==='go')go();else say('ปิดเมนู')}})}catch(e){MW.er('act','ประตูมิติในหมู่บ้าน',e)}}
 function gateC(){try{menu('ประตูมิติกลับหมู่บ้านลำธารใส',[{t:'ก้าวผ่านประตูมิติ กลับหมู่บ้านลำธารใส',a:'go'},{t:'ยังไม่กลับ ปิดเมนู',a:'x'}],{mw:'gate',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='go')back(TXT.back);else say('ปิดเมนู')}})}catch(e){MW.er('act','ประตูมิติกลับ',e)}}
 const SIGN=()=>{const H=MW.sys.house&&MW.sys.house.H;let ck='';try{ck=TW().clockTxt(undefined,true)}catch(e){}return[
  'ย่านรื่นรมย์ กว้างยาวด้านละ 601 ก้าว ถนนเลียบเมือง 4 ช่องทางวิ่งผ่านกลางย่านจากตะวันตกไปตะวันออก มีเกาะกลางถนน ข้ามได้ที่ทางม้าลาย 3 แห่ง',
  'ฝั่งเหนือของถนนคือหมู่บ้านรื่นรมย์ มีกำแพงล้อมรอบ เข้าทางประตูหมู่บ้านตรงข้ามลานนี้ ข้ามทางม้าลายกลางขึ้นไปทางเหนือ',
  'ในหมู่บ้านมีถนนรื่นรมย์เป็นถนนกลาง แยกเป็นซอยรื่นรมย์ 1 ถึง 4 ทั้งฝั่งตะวันตกและตะวันออก มีบ้านเดี่ยว '+(H?H.nH:0)+' หลัง ทาวน์เฮาส์ '+(H?H.nT:0)+' ห้อง และคอนโดรื่นรมย์ เรสซิเดนซ์ ระหว่างซอย 1 กับซอย 2 ฝั่งตะวันออก',
  'ฝั่งใต้ของถนน ทางตะวันตกคือสวนสาธารณะรื่นรมย์ มีทางเดินรอบสวนและลานกลางสวน ตรงกลางคือลานประตูมิติที่เจ้ายืนอยู่ ทางตะวันออกคือที่ดินว่างรอขาย',
  'บ้านทุกหลังยังไม่มีเจ้าของ ประตูรั้วปิดล็อก คอนโดยังไม่เปิด',
  'กด M เลือกที่หมายแล้วกด Enter เกมเดินอัตโนมัติไปให้ทันที เดินอ้อมรั้วและเกาะกลางถนน และข้ามถนนตรงทางม้าลาย กดปุ่มใดก็ได้เพื่อหยุด กด Shift N เดินต่อไปที่หมายเดิม กด R ฟังว่ายืนอยู่ตรงไหน',
  ck].filter(Boolean)};
 function sign(){try{menu('ป้ายแผนที่ย่านรื่นรมย์',SIGN().map(t=>({t})),{mw:'sign',ent:x=>say(x?x.t:'',1)})}catch(e){MW.er('act','ป้ายแผนที่ย่าน',e)}}
 function lot(){try{say(MW.sys.econ.lotSign(),1)}catch(e){MW.er('act','ป้ายขายที่ดิน',e)}}
 const VW={z:'v',n:'ประตูมิติสู่โลกปัจจุบัน (กด Enter)',x:VP[0],y:VP[1],npc:'mwgv',mw:1,obj:1};/* obj = สิ่งของ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ */
 const HND={mwgv:gateV,mwgc:gateC,mwsign:sign,mwlot:lot};
 const DO={mwgv:'ประตูมิติสู่โลกปัจจุบัน',mwgc:'ประตูมิติกลับหมู่บ้านลำธารใส',mwsign:'ฟังว่าย่านรื่นรมย์มีอะไร',mwlot:'อ่านป้ายประกาศขายที่ดิน'};
 const put=()=>{let f=0;if(!W.includes(VW)){W.push(VW);f++}if(VW.x!==VP[0]||VW.y!==VP[1]||VW.z!=='v'){VW.x=VP[0];VW.y=VP[1];VW.z='v';f++}
  Object.keys(HND).forEach(t=>{if(NPC7[t]!==HND[t]){NPC7[t]=HND[t];f++}if(NPCDO[t]!==DO[t]){NPCDO[t]=DO[t];f++}if(VD['npc_'+t]!==.4){VD['npc_'+t]=.4;f++}});return f};
 /* ---------- ด่าน (ทุก 2 วินาที) ---------- */
 let gBad=0,gT=0,gpT=0;const GRACE=10000;
 const gateTick=now=>{if(now-gT<2000)return 0;gT=now;try{if(!MW.inMw){gBad=0;return 0}
   if(!MW.ok()){if(!MW.started||now-MW.started<GRACE)return 0;if(++gBad<2)return 0;gBad=0;XS.kick++;back(TXT.kick);return 1}gBad=0;let f=0;
   if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}f=2}if(S.med){S.med=false;f=3}
   try{if(PETAPI9&&PETAPI9.out()){PETAPI9.put();f=4;say(TXT.petIn)}}catch(e){}
   if(f){XS.fix++;MW.note('ด่านเก็บกวาด '+f)}return f}catch(e){MW.er('act','ด่านโลกปัจจุบัน',e);return 0}};
 /* ---------- ปุ่มนาฬิกา ---------- */
 const clock=()=>{try{say(TW().clockTxt(undefined,MW.inMw))}catch(e){MW.er('act','นาฬิกา',e);say('อ่านเวลาไม่ได้ชั่วคราว ลองใหม่อีกครั้ง')}};
 const bind=()=>{let f=0;if(KEYS[KEY]!==ACT){if(KEYS[KEY])MW.er('act','ปุ่ม Shift เท่ากับ ชนกับ '+KEYS[KEY]);KEYS[KEY]=ACT;f++}if(A[ACT]!==clock){A[ACT]=clock;f++}
  if(!MAIN.some(m=>m&&m[1]===KEY)){MAIN.push([MAINL,KEY]);f++}
  try{const g=MOBG.find(x=>x&&x[0]==='map');if(g&&Array.isArray(g[2])&&!g[2].includes(KEY)){g[2].push(KEY);f++}}catch(e){}
  try{const P=$('pad');if(P&&!P.querySelector('[data-code="'+KEY+'"]')){const b=document.createElement('button');b.tabIndex=-1;b.dataset.code=KEY;b.onmousedown=e=>e.preventDefault();b.textContent=PADL;b.setAttribute('aria-label',PADA);b.onclick=()=>{if(mode==='input')return;handle({code:'Equal',shiftKey:true});render()};P.appendChild(b);f++}}catch(e){}
  return f};
 /* ---------- ข่าว F5 คู่มือ U ---------- */
 const TT='โลกปัจจุบัน ประตูมิติ และนาฬิกา รอบ 206';
 const CRED='เสียงของโลกปัจจุบันเป็นเสียงชุดใหม่ทั้งหมด ไม่ซ้ำกับเสียงเดิมในเกม ที่มา FilmCow, Moodist (Pixabay), Kenney, rubberduck และเสียงเท้าบนคอนกรีตของ swuing จาก freesound ที่ congusbongus ตัดเป็นก้าวสำหรับเกม C-Dogs SDL ใบอนุญาต CC-BY 3.0 ขอบคุณผู้บันทึกเสียงทุกท่าน';
 const NB=['ประตูมิติบานใหม่ปรากฏที่หมู่บ้านลำธารใส ห่างแท่นค่ายกลข้ามโลกไปทางตะวันออก 5 ก้าว กด M เลือก ประตูมิติสู่โลกปัจจุบัน แล้วเดินไปกด Enter ฟังได้',
  'ประตูมิติยังปิดสนิท ผู้เฒ่าเล่าว่าอีกฟากคือโลกปัจจุบัน โลกที่ปราณเหือดแห้ง ผู้คนใช้เครื่องจักร ไฟฟ้า รถยนต์ และโทรศัพท์แทนวิชา โลกนี้กำลังสร้างอยู่ เปิดเมื่อไรจะแจ้งในบันทึกการอัพเดท',
  'เดินไปใกล้ประตูมิติ จะได้ยินเสียงประตูมิติดังเป็นระยะ ช่วยให้เดินหาเจอ',
  'ปุ่มใหม่ Shift เท่ากับ เป็นนาฬิกา บอกเวลาประเทศไทยตอนนี้ วัน วันที่ เดือน ปีพุทธศักราช และช่วงของวัน ใช้ได้ทุกที่ ในเมนูโทรศัพท์อยู่หมวดแผนที่และเดินทาง ชื่อปุ่ม นาฬิกา',
  CRED];
 const LT=[NB[0],NB[1],NB[2],NB[3]];
 const LF=['ไปโลกปัจจุบัน กด M ในหมู่บ้านลำธารใส เลือก ประตูมิติสู่โลกปัจจุบัน เดินไปแล้วกด Enter เลือก ก้าวผ่านประตูมิติ',
  'มาถึงที่ลานประตูมิติ ริมถนนเลียบเมืองฝั่งใต้ ทางเหนือข้ามทางม้าลายกลางคือประตูหมู่บ้านรื่นรมย์ ทางตะวันตกคือสวนสาธารณะ ทางตะวันออกคือที่ดินว่าง ป้ายแผนที่ย่านอยู่ข้างประตูมิติ กด Enter ที่ป้ายฟังว่าย่านนี้มีอะไร',
  'กด M เลือกที่หมายแล้วกด Enter เกมเดินอัตโนมัติไปให้ทันที เดินอ้อมรั้ว กำแพง และเกาะกลางถนน และข้ามถนนตรงทางม้าลาย กดปุ่มใดก็ได้เพื่อหยุด กด Shift N เดินต่อไปที่หมายเดิม',
  'เดินชนสิ่งกีดขวาง เกมบอกว่าชนอะไร เช่น รั้วบ้านเลขที่เท่าไร เกาะกลางถนน หรือแผงกั้นถนน และบอกทางไปทางม้าลายหรือประตูที่ใกล้ที่สุด เดินเฉียงผ่านมุมรั้วหรือมุมกำแพงไม่ได้ ต้องเดินตรง',
  'เสียงเท้าบอกพื้น ถนน ทางเท้า ทางม้าลาย และลานเป็นพื้นคอนกรีต สนามหญ้าในสวนเป็นเสียงหญ้า ที่ดินว่างเป็นเสียงกรวด ก้าวลงถนน ขึ้นทางเท้า หรือขึ้นทางม้าลาย เกมบอกชื่อพื้นใหม่',
  'กด R ฟังพิกัดและที่อยู่ เช่น ทางเท้าซอยรื่นรมย์ 2 ฝั่งเหนือ หน้าบ้านเลขที่ 88/45',
  'กด Shift เท่ากับ ฟังเวลา โลกปัจจุบันใช้เวลาจริงของประเทศไทย ไฟถนนเปิดหกโมงเย็น ปิดหกโมงเช้า วันจันทร์ถึงศุกร์ เจ็ดโมงถึงเก้าโมงเช้า และสี่โมงครึ่งถึงหนึ่งทุ่มครึ่ง เป็นช่วงเวลาเร่งด่วน ได้ยินรถบนถนนเลียบเมืองถี่ขึ้น',
  'บนโลกปัจจุบันไม่มีปราณ ใช้วิชาไม่ได้ เหาะไม่ได้ นั่งสมาธิไม่ได้ สัตว์อสูรออกจากแหวนไม่ได้ ผู้ติดตามจากสำนักรอที่หมู่บ้าน ไม่มีอสูร ทั้งโลกปลอดภัย',
  'กลับหมู่บ้าน กด M เลือก ประตูมิติกลับหมู่บ้านลำธารใส เดินไปแล้วกด Enter',
  'ตอนนี้เป็นช่วงแรกของโลกปัจจุบัน มีถนน ทางเท้า บ้าน คอนโด สวน และที่ดินให้เดินสำรวจ บ้านยังเข้าไม่ได้ จะเปิดในช่วงถัดไป',
  CRED];
 const GL=()=>MW.ok()?LF:LT;
 const gOpen=()=>{try{menu('คู่มือ '+TT,GL().map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){MW.er('act','คู่มือ',e)}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r206!==gOpen){O.r206=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT),want=GL();if(!e){G.unshift([TT,want.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==want.length||e[1].some((t,i)=>t!==want[i])){e[1]=want.slice();f++}}}catch(e){}return f};
 const HEAD='ประตูมิติสู่โลกปัจจุบันปรากฏที่หมู่บ้านลำธารใส และปุ่มนาฬิกา รอบ 206';
 let NO=null;/* ข่าวที่ใส่ตอนเริ่ม ตัวซ่อมคืนข่าวชิ้นเดิม ไม่สร้างชิ้นใหม่ (ตัวกวาดข้อมูลรอบ 201 จำข่าวทุกชิ้นตอนเริ่มเกม ชิ้นใหม่ที่หน้าตาเหมือนกันถือว่าข่าวเดิมหาย) */
 const nPut=()=>{try{if(NEWS.some(n=>n&&n.gd==='r206'))return 0;if(NO){NEWS.push(NO);return 1}NO={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-06',c:[C_MAP,C_SYS],gd:'r206',h:HEAD,b:NB.slice()};NEWS.push(NO);return 1}catch(e){MW.er('act','ข่าว',e)}return 0};
 const newsOk=()=>{const n=NEWS.find(x=>x&&x.gd==='r206');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r20[0-5]/.test(String(x.gd||''))&&x.id>=n.id)};
 const strOk=t=>typeof t==='string'&&t.trim().length>0&&!BAD.test(t);
 const ALLT=()=>[LORE,TT,CRED,HEAD,MAINL,PADL,PADA].concat(Object.values(TXT),NB,LT,LF,SIGN(),Object.values(DO),[VW.n]);
 MW.reg('act',{XS,TXT,LORE,VP,VB,VW,KEY,ACT,cross,go,back,gateV,gateC,sign,lot,clock,bind,gateTick,put,gOpen,gPut,nPut,newsOk,folN,NB,LT,LF,TT,SIGN,ALLT,SAYRX,
  init:()=>{put();bind();gPut();try{renderMob()}catch(e){}},
  start:()=>{nPut();gPut();setTimeout(gPut,4000)},
  tick:now=>{gateTick(now);if(now-gpT>=2000){gpT=now;gPut()}},/* คู่มือ U ตามสิทธิ์ล่าสุด (บัญชีที่ได้รับอนุญาตเห็นคู่มือละเอียด) ตรวจทุก 2 วินาที เขียนเฉพาะตอนเนื้อหาไม่ตรง */
  dgh:is=>{try{ALLT().forEach(t=>{if(!strOk(t))is.push('โลกปัจจุบัน การโต้ตอบ: ข้อความเสีย '+String(t).slice(0,40));else if(SAYRX.test(t))is.push('โลกปัจจุบัน การโต้ตอบ: ข้อความไปตรงรูปแบบที่เล่นเสียงประกอบเดิม '+t.slice(0,40))})}catch(e){is.push('โลกปัจจุบัน การโต้ตอบ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('a_vw','ประตูมิติในหมู่บ้านลำธารใสอยู่ในโลกและอยู่ที่เดิม',()=>W.includes(VW)&&VW.x===VP[0]&&VW.y===VP[1]&&VW.z==='v',()=>{put()},{sys:'act'});
 /* สิ่งของได้ประโยคของสิ่งของ (ผู้บงการสั่ง 6 ธ.ค. 2569) ตัวแยกคนกับสิ่งของอยู่ในตัวเกม (objPt) ประตูมิติทั้งสองฝั่ง ป้าย และโต๊ะแลกเงินของโลกปัจจุบันต้องเป็นสิ่งของ ร้านค้าและคนต้องไม่ใช่ */
 MW.rule('a_obj','ประตูมิติ ป้าย และโต๊ะแลกเงินของโลกปัจจุบันได้ประโยคชนและประโยคเดินถึงของสิ่งของ คนยังได้ประโยคของคน',()=>{const O=window.__OBJPT;if(!O||typeof O.objPt!=='function')return false;const P=(MW.sys.world&&MW.sys.world.PT)||[];return O.objPt(VW)&&P.filter(w=>w.npc).every(w=>O.objPt(w))&&!O.objPt({npc:'gen',n:'ร้านของชำ'})&&!O.objPt({npc:'exch',n:'ผู้แลกเงิน'})},null,{sys:'act',s:1});
 MW.rule('a_npc','บทพูดของประตูมิติและป้ายในโลกปัจจุบัน',()=>Object.keys(HND).every(t=>NPC7[t]===HND[t]&&NPCDO[t]===DO[t]),()=>{put()},{sys:'act'});
 MW.rule('a_key','ปุ่ม Shift เท่ากับ ผูกกับนาฬิกา',()=>KEYS[KEY]===ACT&&A[ACT]===clock,()=>{bind()},{sys:'act'});
 MW.rule('a_main','เมนูโทรศัพท์มีปุ่มนาฬิกาในหมวดแผนที่และเดินทาง',()=>MAIN.some(m=>m&&m[1]===KEY)&&MOBG.some(g=>g&&g[0]==='map'&&Array.isArray(g[2])&&g[2].includes(KEY)),()=>{bind();try{renderMob()}catch(e){}},{sys:'act'});
 MW.rule('a_pad','แผงปุ่มสัมผัสมีปุ่มนาฬิกา',()=>{const P=$('pad');return !P||!!P.querySelector('[data-code="'+KEY+'"]')},()=>{bind()},{sys:'act'});
 MW.rule('a_gate','ผู้ที่ไม่ได้รับอนุญาตไม่ได้อยู่ในโลกปัจจุบัน',()=>!MW.inMw||MW.ok()||!MW.started||Date.now()-MW.started<GRACE,()=>{back(TXT.kick)},{sys:'act',g:6000});
 MW.rule('a_fly','ไม่ได้อยู่บนฟ้าในโลกปัจจุบัน',()=>!(MW.inMw&&S.fl),()=>{S.fl=false;try{flyFx(false)}catch(e){}},{sys:'act',g:4000});
 MW.rule('a_med','ไม่ได้นั่งสมาธิในโลกปัจจุบัน',()=>!(MW.inMw&&S.med),()=>{S.med=false},{sys:'act',g:4000});
 MW.rule('a_pet','ไม่มีสัตว์อสูรออกมาในโลกปัจจุบัน',()=>{try{return !(MW.inMw&&PETAPI9&&PETAPI9.out())}catch(e){return true}},()=>{try{PETAPI9.put()}catch(e){}},{sys:'act',g:4000});
 MW.rule('a_news','ข่าว F5 ของรอบ 206 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 206',()=>!MW.started||newsOk(),()=>{nPut()},{sys:'act',g:2000});
 MW.rule('a_guide','คู่มือละเอียดของโลกปัจจุบัน',()=>!!window.__GOPEN&&window.__GOPEN.r206===gOpen&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT&&Array.isArray(x[1])&&x[1].length===GL().length),()=>{gPut()},{sys:'act',g:5000});
 MW.rule('a_open','เฟส 1 เปิดเฉพาะบัญชีที่ได้รับอนุญาต (เปิดให้ทุกคนเมื่อผู้บงการสั่งเท่านั้น)',()=>MW.OPEN===false,null,{sys:'act',s:1});
 MW.rule('a_src','ตัวกันเหาะ นั่งสมาธิ เขตปลอดภัย การชน พื้น และที่อยู่ อยู่ในฟังก์ชันต้นฉบับ (useSlot A.fly save มีตัวห่อของระบบเดิมอยู่ข้างนอก ชุดทดสอบลองกดจริงแทน)',()=>{try{return [canFly,A.med,move,whereTxt].every(f=>typeof f==='function'&&f.toString().includes('__MW'))&&safeAt9.toString().includes('z.mw')&&!!window.__SURF&&window.__SURF.at.toString().includes('__MW')}catch(e){return false}},null,{sys:'act',s:1});
 MW.rule('a_vpos','ประตูมิติในหมู่บ้านและจุดยืนตอนกลับมา อยู่บนพื้นที่เดินได้ ไม่ชิดจุดอื่น',()=>{try{const ok=p=>{const z=zoneAt(p[0],p[1]);return !!z&&z.id==='v'&&!(SOLID.length&&solidAt(p[0],p[1]))&&!W.some(w=>w!==VW&&w.npc&&w.z==='v'&&w.x===p[0]&&w.y===p[1])};return ok(VP)&&ok(VB)&&!W.some(w=>w!==VW&&w.npc&&w.z==='v'&&Math.hypot(w.x-VP[0],w.y-VP[1])<3.2)}catch(e){return false}},null,{sys:'act',s:1});
 MW.rule('a_tele','ฟังก์ชันต้นฉบับ tele ยังทำงานแบบเดิม (ตัวข้ามประตูมิติทำงานเท่ากับ tele ถ้า tele เปลี่ยน ต้องตรวจตัวข้ามประตูมิติด้วย)',()=>{try{return tele.toString().replace(/\s/g,'')==="(x,y,msg)=>{posAllow();if(CAST.on)castCancel();S.x=x;S.y=y;posNote();S.alt=0;S.med=false;walk=false;PEND=null;mode='play';sfx('cast');say(msg)}"}catch(e){return false}},null,{sys:'act',s:1});
})()}catch(e){console.error('R206 act',e);try{bugLog('รอบ 206','การโต้ตอบโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('act','ตั้งไฟล์',e)}catch(x){}}
