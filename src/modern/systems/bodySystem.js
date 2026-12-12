/* ===== รอบ 207 ถึง 210 ไฟล์ src/modern/systems/bodySystem.js ร่างคนธรรมดาในโลกมนุษย์ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md)
   ผู้บงการสั่ง 6 ธ.ค. 2569: "โลกมนุษย์ ของที่เกี่ยวกับเทพเซียนไม่มี ... ใครที่มาจากโลกเซียน เวลาลงมาจะไม่มีอะไรที่เกี่ยวกับโลกเซียนติดตัว
     ร่างกาย ทักษะ จะไม่มีเลย จะไปเป็นร่างกายของคนในโลกใบนั้น เขียนไว้ในกฎ แต่เวลากลับไปโลกเซียน สิ่งของอะไรก็กลับมาเหมือนเดิมทุกอย่าง"
   โลกมนุษย์มี 2 ใบ: โลกปัจจุบัน (เขตที่มีป้าย mw) และดาวเหรินเจียน (เขตที่มีป้าย rj) ข้ามมาแล้ววิญญาณเข้าร่างคนธรรมดาของโลกนั้น
   วิธีทำ (แนวเดียวกับปลั๊กอินแยกกระเป๋าตามโลกของ Minecraft แต่ไม่ย้ายของเลย):
     ไม่ย้าย ไม่ลบ ไม่แก้ของโลกผู้ฝึกตนในเซฟ (กระเป๋า เงิน อุปกรณ์ ทักษะ ขั้นพลัง สัตว์อสูร ผู้ติดตาม) แค่ปิดทางใช้ระหว่างอยู่ในโลกมนุษย์
     กลับไปแล้วของจึงครบเหมือนเดิมแน่นอน ไม่มีจังหวะไหนที่ของหายได้ แม้เกมปิดกลางทาง เน็ตหลุด หรือโหลดหน้าใหม่
   ทางปิดทางเดียว: ตัวรับปุ่ม handle ของเกม (คีย์บอร์ด แผงปุ่มสัมผัส และเมนูโทรศัพท์ใช้ทางเดียวกัน) ถาม MW.hwKey(คำสั่ง) ก่อนทำคำสั่งทุกครั้ง
   ตาราง KC: ทุกคำสั่งใน KEYS มีชนิดเดียว ok ใช้ได้ทุกโลก / bag body who navi ใช้คำสั่งของร่างคนธรรมดาแทน / x ปิดในโลกมนุษย์
     คำสั่งใหม่ที่ยังไม่มีในตาราง ปิดในโลกมนุษย์ไว้ก่อน และกฎ b_kc ฟ้องให้รอบถัดไปจัดชนิด (กันลืม: เพิ่มปุ่มใหม่แล้วลืมดูแลโลกมนุษย์)
   ฟังก์ชันต้นฉบับที่ถามไฟล์นี้ (MW.hw): ความเร็วเดิน (ร่างคนธรรมดาไม่มีลมปราณหนุนเท้า) เสียงเกราะโลหะตอนเดิน สัตว์อสูรที่ออกมาอยู่ (รอในโลกผู้ฝึกตน ไม่ตามมา)
     ผู้ติดตามจากสำนัก การเรียกสัตว์อสูร การนั่งสมาธิ ตัวเพิ่มแต้มจากสมาธิ (medAdd183 ไม่เพิ่มแต้มในโลกมนุษย์) เรดาร์ผู้เล่น (ไม่บอกฉายาของคนที่อยู่ในโลกมนุษย์)
   ตัวเก็บกวาดตอนเข้าโลกมนุษย์ และตัวซ่อมทุก 3 วินาที: ลงจากฟ้า เลิกสมาธิ ปิดออโต้ ปล่อยเป้า ลงจากหลังสัตว์อสูร ซ่อนสัตว์อสูร
   รอบ 208 (ผู้บงการสั่ง 6 ธ.ค. 2569 "เช็คอินหยกเซียนได้เหมือนเดิม"): เช็กอินรายวัน (checkin) และร้านหยกเซียน (prem126) เป็นของบัญชี ใช้ได้ทุกโลก ชนิด ok
     ของที่ได้จากสองอย่างนี้เข้ากระเป๋าของโลกผู้ฝึกตนตามเดิม (ไม่เข้ากระเป๋าของร่างคนธรรมดา) ปุ่ม L คู่มือ U และข่าว F5 บอกว่าของพวกนั้นรออยู่ที่ไหน
     รายการในกระเป๋าของร่างมีเฉพาะของจริงของร่างนั้น ไม่แทรกบรรทัดคำอธิบาย จำนวนรายการที่ได้ยินจึงตรงกับของที่มี
     วงล้อโชคชะตาและทีมของผู้ฝึกตนยังปิดในโลกมนุษย์ (ผู้บงการยังไม่ได้สั่งเปิด) / คำบุพบทตามโลก: ในโลกปัจจุบัน บนดาวเหรินเจียน
     แก้บั๊ก B208-01: หัวข้อกระเป๋าของร่างเคยใส่จำนวนรายการเอง แล้วเมนูพูดจำนวนซ้ำอีกครั้ง (ได้ยิน "3 รายการ 3 รายการ") ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const WN={mw:'โลกปัจจุบัน',rj:'ดาวเหรินเจียน'};
 const WP={mw:'ในโลกปัจจุบัน',rj:'บนดาวเหรินเจียน'};/* รอบ 208: ชื่อโลกพร้อมคำบุพบทที่คนพูดจริง (อยู่ในโลก อยู่บนดาว) */
 /* โลกมนุษย์ที่ตำแหน่ง x y ('mw' 'rj' หรือ '' = ไม่ใช่โลกมนุษย์) จำผลของตำแหน่งล่าสุดไว้ ฟังก์ชันต้นฉบับถามทุกก้าวจึงไม่ต้องไล่ตารางเขตซ้ำ */
 const at=(x,y)=>{try{const z=zoneAt(x,y);return z?(z.mw?'mw':(z.rj?'rj':'')):''}catch(e){return ''}};
 const HC={x:NaN,y:NaN,w:'',n:0};
 const hw=()=>{try{if(S.x===HC.x&&S.y===HC.y)return HC.w;HC.x=S.x;HC.y=S.y;HC.w=at(S.x,S.y);HC.n++;return HC.w}catch(e){return ''}};
 /* ---------- ตารางคำสั่ง ---------- */
 const KC={};const kput=(k,L)=>L.split(' ').forEach(a=>{KC[a]=k});
 kput('ok','fwd back left right tl tr snap map nav go radar pradar pos enter del esc help guide news updates msgset tts ambT spd musUp musDn sfxUp sfxDn chatW chatM catN catP catF catL msgN msgP msgNew msgOld logRead vmsg voice logout diag gm adm144 svclear acct193 fr196 joinNote joinHist onCount whoOn ptrack perf dmgMode radCat rj200 mwclock climbUp climbDn trackNear npcrank ach14 checkin prem126');/* รอบ 208: เช็กอินรายวันและร้านหยกเซียนเป็นของบัญชี ใช้ได้ทุกโลก */
 kput('bag','inv');kput('body','hp');kput('who','info');kput('navi','navi');
 kput('x','slot give auto med brk hpchk fly insight wheel secrets rumors forbid divine fate sect15 pet pcap pride home75 nljour xp84 vt85 tgstat sgstat prstat soul mradar mradarB herbMenu tgtCat pvp shipSit');
 /* รอบ 209 (ผู้บงการสั่ง 6 ธ.ค. 2569 "ปุ่มของโลกเซียน กดในโลกมนุษย์แล้วไม่มีเสียง เพราะปุ่มพวกนั้นจะเอาไว้ใส่อะไรต่างๆ ในโลกมนุษย์"):
    ชนิด mwx = ปุ่มของโลกผู้ฝึกตนที่ในโลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง (V กินและดื่ม G งานในเมือง S ทักษะชีวิตและสมรรถภาพ) บนดาวเหรินเจียนยังปิดเงียบ */
 kput('mwx','eatMenu quest skills');
 /* รอบ 210 ส่วนที่ 1 (ใบออกแบบ J210-1 ข้อ 7): ปุ่ม T ในโลกปัจจุบัน = ฟังรถและทางข้าม (คำสั่ง party ของโลกผู้ฝึกตน ทีมของผู้ฝึกตน ใช้ต่อในโลกผู้ฝึกตนเหมือนเดิม บนดาวเหรินเจียนยังเงียบ) */
 kput('mwx','party');
 /* รอบ 216 (ผู้บงการสั่ง 11 ธ.ค. 2569): ปุ่ม Tab และ Shift Tab ในโลกปัจจุบัน = เลื่อนเลือกสิ่งรอบตัวฝั่งเดียวกับผู้เล่น (ในโลกผู้ฝึกตนเป็นการเลือกเป้าอสูรเหมือนเดิม บนดาวเหรินเจียนยังเงียบ) */
 kput('mwx','tgtN tgtP');
 /* รอบ 219 (ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "ใช้โทรศัพท์เรียกรถและรับงาน" "โทรศัพท์ต้องมีประโยชน์หลายอย่าง"): ปุ่ม C ในโลกปัจจุบัน = หยิบโทรศัพท์มือถือขึ้นมาใช้ (คำสั่ง equip ของโลกผู้ฝึกตน อุปกรณ์ ใช้ต่อในโลกผู้ฝึกตนเหมือนเดิม บนดาวเหรินเจียนยังเงียบ) */
 kput('mwx','equip');
 /* ชื่อสิ่งที่ปิด (พูดให้ผู้เล่นรู้ว่ากดอะไรไป) */
 const LB={slot:'วิชา',give:'การมอบของให้ผู้เล่นอื่น',auto:'การใช้วิชาอัตโนมัติ',skills:'วิชาและทักษะ',med:'การนั่งสมาธิ',brk:'การทะลวงขั้น',hpchk:'การเช็กเลือดเป้าหมาย',fly:'การขี่กระบี่เหาะ',
  quest:'เควสต์',party:'ทีมของผู้ฝึกตน',equip:'อุปกรณ์',insight:'ใจยุทธ์',wheel:'วงล้อโชคชะตา',secrets:'ตำราลับ',rumors:'ข่าวลือยุทธภพ',forbid:'ศาสตร์ต้องห้าม',
  divine:'พยากรณ์ฟ้าลิขิต',fate:'วาสนาระหว่างเดินทาง',sect15:'สำนัก',eatMenu:'โอสถ',pet:'สัตว์อสูรเลี้ยง',pcap:'การจับอสูร',pride:'การขี่สัตว์อสูร',home75:'การกลับหน้าประตูสำนัก',
  nljour:'บันทึกการสำรวจดินแดนใจกลาง',xp84:'แต้มฝึกฝน',vt85:'การฉีกมิติ',tgstat:'สมาคมพ่อค้าสี่ธาตุ',sgstat:'สมาคมเรือเหาะ',prstat:'ขบวนผู้ยิ่งใหญ่',
  soul:'วิญญาณอุปกรณ์',mradar:'เรดาร์สมุนไพร',mradarB:'การเช็กอสูร',herbMenu:'สมุนไพรและของที่เก็บได้',tgtN:'การเลือกเป้า',tgtP:'การเลือกเป้า',tgtCat:'การเลือกเป้า',pvp:'การสู้ผู้เล่น',shipSit:'เรือเหาะ'};
 const TX={
  keep:'ของ เงิน วิชา ขั้นพลัง และสัตว์อสูรของโลกผู้ฝึกตนรออยู่ครบ กลับไปแล้วใช้ได้เหมือนเดิม',
  body:w=>'ร่างคนธรรมดา'+WP[w],
  pet:'สัตว์อสูรรอเจ้าอยู่ในโลกผู้ฝึกตน กลับไปแล้วจะออกมาอยู่ข้างตัวเหมือนเดิม',
  med:w=>'ร่างคนธรรมดา'+WP[w]+'ไม่มีลมปราณ นั่งสมาธิไม่ได้',
  sum:w=>'ร่างคนธรรมดา'+WP[w]+'เรียกสัตว์อสูรไม่ได้ '+'สัตว์อสูรรออยู่ในโลกผู้ฝึกตน',
  emptyBag:'กระเป๋าของร่างนี้ว่างเปล่า',
  acct:'ของจากเช็กอินรายวันและร้านหยกเซียนเก็บไว้ในกระเป๋าของโลกผู้ฝึกตน'};/* รอบ 208: ต่อท้ายคำตอบของปุ่ม L */
 const BS={n:0,full:0,short:0,route:0,unk:0,err:0,mute:0,closed:0,last:'',lt:{},cl:0,clN:0,trans:0,w:'',enterT:0};
 const msg=(a,w)=>{const nm=LB[a]||'คำสั่งนี้',now=Date.now(),t=BS.lt[a]||0;BS.lt[a]=now;
  if(now-t<60000){BS.short++;return nm+' ใช้'+WP[w]+'ไม่ได้'}BS.full++;return nm+' เป็นของโลกผู้ฝึกตน '+TX.body(w)+'ไม่มีสิ่งนี้ '+TX.keep};
 /* ---------- คำสั่งของร่างคนธรรมดา ---------- */
 const RJ=()=>window.__RJ200;
 const ST=()=>MW.sys.state&&MW.sys.state.ST;
 /* รอบ 218: ของใช้ที่ไม่ใช่ของกิน (ตารางสินค้ากลาง goodsSystem.js) กด Enter ในกระเป๋าแล้วใช้ได้เลย รายการบอกว่า Enter ทำอะไร ใช้แล้วรายการอัปเดตจำนวนทันที เมนูไม่ปิด (ของกินยังใช้ปุ่ม V ตามเดิม) */
 const bagIt=()=>{const T=ST(),E=MW.sys.econ,GD=MW.sys.goods,it=[];if(!T||!T.has())return it;const c=E&&E.cashTxt();if(c)it.push({t:c,a:'cash'});
  T.bagList().forEach(([k,q])=>{const d=T.MWI[k];it.push({t:(d?d.n:k)+' '+q+' '+(d?d.u:'ชิ้น')+(GD&&GD.bagTxt?GD.bagTxt(k):''),k,n:d?d.n:k})});return it};/* รอบ 224: n ชื่อของ ให้ค้นของจับเฉพาะชื่อ */
 /* รอบ 224 (บทเรียนจากเกมต้นแบบ ค้นของในกระเป๋าด้วยคำ ผู้บงการสั่ง 13 ธ.ค. 2569 ทำระบบของให้ถึงระดับนั้น): กระเป๋าที่มีของตั้งแต่ 5 อย่าง มีรายการ ค้นหาของในกระเป๋า ท้ายสุด (ไม่เลื่อนลำดับของเดิม)
    พิมพ์ชื่อบางส่วน ไม่สนช่องว่างและตัวพิมพ์ จับเฉพาะชื่อของ (ไม่จับจำนวน หน่วย หรือคำแนะนำ กด Enter) ได้เมนูผลค้นหาที่ใช้ของได้เหมือนกระเป๋า ใช้ของแล้วรายการผลค้นหาคิดใหม่จากคำเดิม
    กระเป๋าบอกจำนวนรายการเท่าของที่มี ไม่นับแถวค้นหา (บันทึกรอบ 208) ตัวเลือกในเมนูเดิมแยกเป็น bagEnt ใช้ร่วมกันสองเมนู ไม่เขียนซ้ำ */
 const BAGQN=5,BQ={n:0,q:'',hit:0,err:0};/* BQ ตัวนับให้ตัวตรวจและชุดทดสอบ */
 const bagList=()=>{const it=bagIt();if(it.filter(x=>x.k).length>=BAGQN)it.push({t:'ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน',a:'find'});return it};
 const bagNorm=t=>String(t==null?'':t).replace(/\s+/g,'').toLowerCase();
 const bagHits=q=>{const n=bagNorm(q);return n?bagIt().filter(x=>x.k&&bagNorm(x.n).includes(n)):[]};
 const bagEnt=(x,relist,tag)=>{const E=MW.sys.econ;if(!x)return;if(x.a==='find')return bagFind();if(x.a==='cash')return say(x.t+' อยู่ในกระเป๋าสตางค์',1);
   if(x.k==='phone'){try{MW.sys.act.clock()}catch(e){say(x.t,1)}return}if(x.k==='wallet')return say('กระเป๋าสตางค์ของร่างนี้ มี'+(E?E.cashTxt():'เงินสด'),1);
   {const GD=MW.sys.goods;if(GD&&GD.usable&&GD.usable(x.k)){GD.use(x.k);if(mode==='menu'&&mn&&mn.mw===tag){const i=mn.i|0,L=relist();if(!L.length){mode='play';mn=null}else{mn.items=L;mn.i=Math.max(0,Math.min(i,L.length-1));if(tag==='bag')mn.cnt=L.filter(q=>q.a!=='find').length}}return}}
   say(x.t,1)};
 const bagMw=()=>{const T=ST();if(!T||!T.has())return say(TX.emptyBag);const it=bagList();
  if(!it.length)return say(TX.emptyBag);
  menu('กระเป๋าของ'+TX.body('mw'),it,{mw:'bag',cnt:it.filter(x=>x.a!=='find').length,ent:x=>bagEnt(x,bagList,'bag')})};
 const bagFind=()=>{try{BQ.n++;ask('พิมพ์ชื่อของที่จะหาในกระเป๋า บางส่วนก็ได้ แล้วกด Enter',v=>{try{const q=String(v==null?'':v).trim().slice(0,40);BQ.q=q;
    if(!q){mode='play';mn=null;return say('ยกเลิกการค้นหา',1)}const L=bagHits(q);BQ.hit=L.length;
    if(!L.length){mode='play';mn=null;return say('ไม่พบ '+q+' ในกระเป๋า',1)}
    menu('ผลค้นหา '+q+' พบ '+L.length+' อย่าง',L,{mw:'bagq',ent:x=>bagEnt(x,()=>bagHits(q),'bagq')})}catch(e){BQ.err++;MW.er('body','ผลค้นของในกระเป๋า',e)}},{ok:'ค้นหา'})}catch(e){BQ.err++;MW.er('body','ค้นของในกระเป๋า',e)}};
 const bagRj=()=>{const R0=RJ();let L=null;try{L=R0&&typeof R0.bag==='function'?R0.bag():null}catch(e){MW.er('body','อ่านกระเป๋าดาวเหรินเจียน',e)}
  if(!Array.isArray(L)||!L.length)return say(TX.emptyBag);menu('กระเป๋าของ'+TX.body('rj'),L.map(t=>({t})),{mw:'bag',ent:x=>{if(x)say(x.t,1)}})};
 const bodyTxt=w=>{let t=TX.body(w);if(w==='rj'){try{const R0=RJ(),b=R0&&typeof R0.body==='function'?R0.body():'';if(b)t+=' '+b}catch(e){MW.er('body','อ่านแรงกาย',e)}}
  else{let b='';try{const L9=MW.sys.life;b=L9&&L9.bodyLine?L9.bodyLine():''}catch(e){MW.er('body','อ่านค่าของร่างกาย',e)}t+=' '+(b||'สุขภาพปกติ')}return t+' ไม่มีพลังชีวิตและลมปราณแบบผู้ฝึกตน'};/* รอบ 209: ร่างในโลกปัจจุบันบอกความอิ่ม น้ำ ความสดชื่น และสมรรถภาพ */
 const whoTxt=w=>{let m='';try{if(w==='mw'){const E=MW.sys.econ;m=E?E.cashTxt():''}else{const R0=RJ(),b=R0&&typeof R0.bag==='function'?R0.bag():null;m=Array.isArray(b)&&b[0]?b[0]:''}}catch(e){}
  return 'เจ้าอยู่ในร่างคนธรรมดาของ'+WN[w]+' ชื่อ '+String(S.pname||'')+(m?' '+m:'')+' กด I ดูของในกระเป๋าของร่างนี้ '+TX.keep+' '+TX.acct};
 const naviTxt=w=>w==='mw'?'ในโลกปัจจุบัน กด M เลือกที่หมายแล้วกด Enter เดินไปเอง กด T ฟังรถและทางข้าม กด V กินและดื่ม กด G ดูงานในเมือง กด S ฟังทักษะชีวิตและสมรรถภาพ กด H ฟังร่างกาย กด Shift เท่ากับ ฟังเวลา กด U อ่านคู่มือโลกปัจจุบัน กลับโลกผู้ฝึกตนทางประตูมิติบนลานประตูมิติ'
  :'บนดาวเหรินเจียน กดขีดกลาง เปิดสมุดอาชีพ กด M เลือกที่หมายแล้วกด Enter เดินไปเอง กด U อ่านคู่มือ กลับโลกผู้ฝึกตนทางลานค่ายกลกลางเมือง';
 const RT={bag:w=>w==='mw'?bagMw():bagRj(),body:w=>say(bodyTxt(w)),who:w=>say(whoTxt(w),1),navi:w=>say(naviTxt(w),1)};
 /* ตัวกั้นคำสั่ง: คืน true = ไฟล์นี้จัดการแล้ว (ปิดหรือใช้คำสั่งของร่างคนธรรมดา) ตัวรับปุ่มต้องไม่ทำคำสั่งเดิม / false = ทำคำสั่งเดิมตามปกติ */
 /* รอบ 209: คำสั่งของชีวิตในเมือง (ชนิด mwx) ในโลกปัจจุบัน */
 const MWR={eatMenu:()=>{const L9=MW.sys.life;if(L9)L9.eatMenu()},quest:()=>{const J9=MW.sys.job;if(J9)J9.jobMenu()},skills:()=>{const L9=MW.sys.life;if(L9)L9.statMenu()},
  party:()=>{const T9=MW.sys.traffic;if(T9)T9.listen()},
  equip:()=>{const P9=MW.sys.phone;if(P9&&P9.open)P9.open()},/* รอบ 219: C โทรศัพท์มือถือ */
  tgtN:()=>{const W9=MW.sys.world;if(W9&&W9.tab)W9.tab(1)},tgtP:()=>{const W9=MW.sys.world;if(W9&&W9.tab)W9.tab(-1)}};/* รอบ 210: T ฟังรถและทางข้าม */
 const CLOSERS=['inv','map','help','skills','equip','whoOn','npcrank','msgset','prstat','fr196'];/* คำสั่งที่ตัวรับปุ่มของเกมปิดเมนูที่เปิดอยู่ให้ก่อนทำคำสั่ง */
 /* ตัวกั้นคำสั่ง: คืน true = ไฟล์นี้จัดการแล้ว (ปิดหรือใช้คำสั่งของร่างคนธรรมดา) ตัวรับปุ่มต้องไม่ทำคำสั่งเดิม / false = ทำคำสั่งเดิมตามปกติ
    รอบ 209: คำสั่งของโลกผู้ฝึกตนที่ปิด ไม่พูดอะไรเลย (ผู้บงการสั่ง) เว้นกรณีเดียว: ปุ่มนั้นเพิ่งปิดเมนูที่เปิดค้างอยู่ ต้องบอกว่า ปิดเมนู ไม่อย่างนั้นคนที่ใช้ตัวอ่านหน้าจอจะไม่รู้ว่าเมนูปิดไปแล้ว */
 const hwKey=a=>{let w='';try{w=hw();if(!w)return false;{const P9=MW.sys.phone;if(w==='mw'&&P9&&P9.key&&P9.key(a))return true}/* รอบ 219: นั่งซ้อนท้ายวินอยู่ หรือวินมาจอดรอ ปุ่มเดินและ Enter เป็นของระบบโทรศัพท์ */{const HM=MW.sys.home;if(w==='mw'&&HM&&HM.key&&HM.key(a))return true}{const CR9=MW.sys.car;if(w==='mw'&&CR9&&CR9.key&&CR9.key(a))return true}/* รอบ 223: นั่งในรถยนต์เช่า หรือยืนข้างรถเช่าแล้วกด Enter */{const BK=MW.sys.bike;if(w==='mw'&&BK&&BK.key&&BK.key(a))return true}/* รอบ 213: ขี่รถมอเตอร์ไซค์ไรเดอร์ *//* รอบ 211: อยู่ในคอนโด ลูกศรและ Enter เปิดเมนูในอาคาร */const k=KC[a];if(k==='ok')return false;BS.n++;BS.last=a;
   if(k&&RT[k]){BS.route++;RT[k](w);return true}
   if(k==='mwx'&&w==='mw'&&MWR[a]){BS.route++;MWR[a]();return true}
   if(!k)BS.unk++;BS.mute++;
   try{const m=window.__LMT124;if(CLOSERS.indexOf(a)>=0&&m&&m.t&&Date.now()<m.u&&mode==='play'){m.u=0;BS.closed++;say('ปิดเมนู')}}catch(e){}
   return true}
  catch(e){BS.err++;MW.er('body','ตัวกั้นคำสั่ง '+a,e);return !!w&&KC[a]!=='ok'}};
 /* รอบ 209: ปุ่มตามสถานการณ์ของเมนูโทรศัพท์ในโลกมนุษย์ (ฟังก์ชันต้นฉบับ mobCtxList ถามที่นี่) เหลือเฉพาะปุ่มที่ร่างคนธรรมดาใช้ได้ (หยุดเดิน ประตู จุดที่กด Enter ได้)
    ปุ่มของผู้ฝึกตน (ทะลวงขั้น ใช้วิชา กินโอสถ ติดตามอสูร) ไม่ขึ้นในโลกมนุษย์ (เดิมปุ่มกินโอสถเรียกใช้ของของโลกผู้ฝึกตนได้ตรงๆ ไม่ผ่านตัวกั้นคำสั่ง) และเพิ่มปุ่มของชีวิตในเมืองตามเหตุการณ์ */
 const CTXOK={walk:1,door:1,npc:1,pend:1};
 const mwCtx=o=>{const L9=MW.sys.life,J9=MW.sys.job,add=(t,f,k,cue)=>o.push([t,f,k,!!cue]);const j=J9?J9.J:null;
  /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:46 "คอนโดผมมันเด้งตลอดเวลา ปุ่มมันเด้ง ... เข้าไปคือไม่เกี่ยวกับโลกภายนอก"): ในคอนโดมีเฉพาะปุ่มของข้างใน (เมนูในคอนโด ลุก กิน) ไม่มีปุ่มของโลกข้างนอก ปุ่มไม่ขึ้นเสียงซ้ำ */
  {const HM=MW.sys.home;if(HM&&HM.inB&&HM.inB()){o.length=0;add('เมนูใน'+HM.CN,()=>HM.bMenu(),'mwcondo',0);if(L9&&L9.L.sit)add('ลุกจาก'+(L9.L.sit.w||'ม้านั่ง'),()=>L9.sitEnd(1),'mwsit');if(L9&&L9.edible().length&&(L9.get('hun')<=500||L9.get('thi')<=500))add('กินหรือดื่มของในกระเป๋า',()=>L9.eatMenu(),'mweat',1);return}}
  {const P9=MW.sys.phone;if(P9&&P9.ctx)P9.ctx(add)}/* รอบ 219: ปุ่มตามสถานการณ์ของโทรศัพท์ (ขึ้นซ้อนท้ายวิน รับออเดอร์ ไปรับของที่ร้าน) */
  {const CR9=MW.sys.car;if(CR9&&CR9.ctx)CR9.ctx(add)}/* รอบ 223: ปุ่มของรถยนต์เช่า */{const BK=MW.sys.bike;if(BK&&BK.ctx)BK.ctx(add)}
  {const CR=MW.sys.career;if(CR&&CR.ctx)CR.ctx(add)}{const CF=MW.sys.cafe;if(CF&&CF.ctx)CF.ctx(add)}/* รอบ 221: ปุ่มตามสถานการณ์ของร้านกาแฟ (สั่งเครื่องดื่ม รับออเดอร์ ชง เสิร์ฟ) *//* รอบ 218: ปุ่มตามสถานการณ์ของอาชีพใหม่ (เดินไปจุดต่อไป ฟังงาน ทำงานตรงนี้) *//* รอบ 213: เมนูรถมอเตอร์ไซค์ (มือถือใช้แทนปุ่มตัวเลขและลูกศร) */
  if(j&&j.k==='del'&&j.del&&!walk){const rd=!!(MW.sys.bike&&MW.sys.bike.on());add((rd?'ขับรถไปจุดส่งของ ':'เดินไปจุดส่งของ ')+j.del.lab,()=>{goal=j.del.w;walk=true;if(!rd)MW.tell('ล็อกเป้าหมาย '+j.del.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด')},'mwdel',1)}
  if(j&&j.k==='cash'&&j.cash&&j.cash.cust)add('สแกนสินค้าให้ลูกค้า เหลือ '+j.cash.cust.left+' ชิ้น',()=>J9.cashScan(),'mwscan',1);
  if(j&&j.k==='park')add('ฟังทิศของขยะชิ้นที่ใกล้ที่สุด',()=>MW.tell(J9.litTxt(),1),'mwlit',1);
  if(j&&j.k)add('ดูงานที่ทำอยู่',()=>J9.jobMenu(),'mwjob');
  if(L9&&L9.L.sit)add(L9.L.sit.home?'ลุกจาก'+L9.L.sit.w:'ลุกจากม้านั่ง',()=>L9.sitEnd(1),'mwsit');
  if(L9&&L9.edible().length&&(L9.get('hun')<=500||L9.get('thi')<=500))add('กินหรือดื่มของในกระเป๋า',()=>L9.eatMenu(),'mweat',1);
  /* รอบ 210: ยืนห่างผิวถนนไม่เกิน 3 ก้าว ปุ่มฟังรถก่อนข้ามถนนขึ้นเอง (ทางเดียวกับปุ่ม T: ระบบจราจรพูด) */
  const T9=MW.sys.traffic;if(T9&&typeof T9.nearRoad==='function'&&T9.nearRoad())add('ฟังรถก่อนข้ามถนน',()=>T9.listen(),'mwtf',1)};
 const hwCtx=L=>{try{const w=hw();if(!w||!Array.isArray(L))return null;const o=L.filter(a=>a&&CTXOK[a[2]]).map(a=>a[2]==='npc'?[String(a[0]).replace(/^คุยกับ /,'ตรงนี้ ').replace(/\s*\(กด Enter[^)]*\)/,''),a[1],a[2],a[3]]:a);if(w==='mw')mwCtx(o);BS.ctx=(BS.ctx||0)+1;return o}catch(e){BS.err++;MW.er('body','ปุ่มตามสถานการณ์',e);return null}};
 /* รอบ 209: ป้ายของปุ่ม V G S ในเมนูโทรศัพท์และแผงปุ่มสัมผัส เปลี่ยนตามโลก (อยู่ในโลกปัจจุบันเป็นชื่อคำสั่งของชีวิตในเมือง ออกแล้วคืนป้ายเดิมของโลกผู้ฝึกตน) */
 const MWL={KeyV:['กินและดื่ม (V)','กินและดื่ม'],KeyG:['งานในเมือง (G)','งานในเมือง'],KeyS:['ทักษะชีวิตและสมรรถภาพ (S)','ทักษะชีวิต'],KeyT:['ฟังรถและทางข้าม (T)',''],KeyC:['โทรศัพท์มือถือ (C)','โทรศัพท์']};/* รอบ 219: ปุ่ม C *//* รอบ 210: ปุ่ม T บนแผงปุ่มสัมผัสเป็นของระบบจราจร (มีเฉพาะในโลกปัจจุบัน) ป้ายว่าง = ไม่แตะแผงปุ่ม */
 const RL={on:0,n:0,main:new Map(),pad:{}};
 const relabel=on=>{let f=0;try{Object.keys(MWL).forEach(c=>{MAIN.forEach(m=>{if(!m||m[1]!==c)return;if(on&&!RL.main.has(m))RL.main.set(m,m[0]);if(!RL.main.has(m))return;const want=on?MWL[c][0]:RL.main.get(m);if(m[0]!==want){m[0]=want;f++}});
    const P=$('pad'),b=MWL[c][1]&&P&&P.querySelector('[data-code="'+c+'"]');if(b){if(on&&!RL.pad[c])RL.pad[c]=[b.textContent,b.getAttribute('aria-label')];if(RL.pad[c]){const t=on?MWL[c][1]:RL.pad[c][0],al=on?'ปุ่ม '+MWL[c][1]:RL.pad[c][1];if(b.textContent!==t){b.textContent=t;f++}if(b.getAttribute('aria-label')!==al){b.setAttribute('aria-label',al);f++}}}});
   RL.on=on?1:0;if(f){RL.n++;try{renderMob()}catch(e){}}}catch(e){BS.err++;MW.er('body','เปลี่ยนป้ายปุ่ม',e)}return f};
 const labOk=()=>{try{const on=hw()==='mw';return Object.keys(MWL).every(c=>MAIN.every(m=>{if(!m||m[1]!==c)return true;return on?m[0]===MWL[c][0]:(!RL.main.has(m)||m[0]===RL.main.get(m))}))}catch(e){return false}};
 /* ---------- ตัวเก็บกวาด: สถานะของผู้ฝึกตนที่ต้องไม่ติดมาในร่างคนธรรมดา ---------- */
 const leak=()=>{const o=[];try{if(S.fl)o.push('fl');if(S.med)o.push('med');if(typeof auto!=='undefined'&&auto)o.push('auto');if(typeof target!=='undefined'&&target)o.push('target');
   if(PETAPI9&&typeof PETAPI9.vis==='function'&&PETAPI9.vis())o.push('pet');if(PETAPI9&&typeof PETAPI9.riding==='function'&&PETAPI9.riding())o.push('ride')}catch(e){}return o};
 const clean=why=>{let f=0;try{if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}f++}if(S.med){S.med=false;f++}try{if(auto){auto=false;f++}}catch(e){}try{if(target){target=null;f++}}catch(e){}
   try{if(PETAPI9&&typeof PETAPI9.down==='function'&&PETAPI9.riding&&PETAPI9.riding()){PETAPI9.down();f++}if(PETAPI9&&typeof PETAPI9.hide==='function'&&PETAPI9.vis&&PETAPI9.vis()){PETAPI9.hide();f++}}catch(e){}
   if(f){BS.cl++;BS.clN+=f;MW.note('เก็บกวาดร่างในโลกมนุษย์ '+why+' '+f)}}catch(e){MW.er('body','เก็บกวาด',e)}return f};
 /* ลูปเกม: จับการข้ามเข้าออกโลกมนุษย์ทั้งสองใบ (ลูปของแกนกลางจับเฉพาะโลกปัจจุบัน) */
 const tick=now=>{const w=hw();if(w!==BS.w){const o=BS.w;BS.w=w;BS.trans++;if(w){BS.enterT=now;const p=(()=>{try{return !!(PETAPI9&&PETAPI9.out())}catch(e){return false}})();clean('เข้า'+WN[w]);
    if(p&&!o)setTimeout(()=>{try{if(hw())say(TX.pet)}catch(e){}},1600)}relabel(w==='mw');MW.note(w?'เข้าร่างคนธรรมดา'+WP[w]:'กลับร่างผู้ฝึกตน')}
  else if(w&&now-(BS.ck||0)>=1000){BS.ck=now;if(leak().length)clean('ตัวเฝ้า')}};
 /* ทุกคำสั่งใน KEYS มีชนิด (คำสั่งที่ตารางรู้จักแต่ไม่มีใน KEYS ตอนนี้ไม่เป็นไร เช่น shipSit มีเฉพาะตอนอยู่บนเรือ) */
 const unk=()=>{try{return Array.from(new Set(Object.values(KEYS))).filter(a=>!KC[a])}catch(e){return ['อ่าน KEYS ไม่ได้']}};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;
 const ALLT=()=>[TX.keep,TX.pet,TX.emptyBag,TX.acct,TX.body('mw'),TX.body('rj'),TX.med('mw'),TX.med('rj'),TX.sum('mw'),TX.sum('rj'),naviTxt('mw'),naviTxt('rj')].concat(Object.values(LB),['ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน','พิมพ์ชื่อของที่จะหาในกระเป๋า บางส่วนก็ได้ แล้วกด Enter','ยกเลิกการค้นหา','ไม่พบ น้ำ ในกระเป๋า','ผลค้นหา น้ำ พบ 2 อย่าง','ค้นหา']);
 const srcOk=()=>{const o=[];try{const h=typeof HOOK.handle0==='function'?HOOK.handle0.toString():'';/* handle ถูกห่อด้วยตัวถามรหัสของรอบ 193 อ่านตัวต้นฉบับที่เก็บไว้ */if((h.match(/__MW\.hwKey/g)||[]).length<8)o.push('ตัวรับปุ่ม');if(!spdMul.toString().includes('__MW'))o.push('ความเร็วเดิน');
   if(!(HOOK.hvArm&&HOOK.hvArm.toString().includes('__MW')))o.push('เสียงเกราะ');if(!A.med.toString().includes('__MW.hw'))o.push('นั่งสมาธิ');if(!(typeof medAdd183==='function'&&medAdd183.toString().includes('__MW.hw')))o.push('แต้มจากสมาธิ');
   if(!(PETAPI9&&typeof PETAPI9.hide==='function'&&typeof PETAPI9.vis==='function'&&typeof PETAPI9.down==='function'&&typeof PETAPI9.riding==='function'))o.push('สัตว์อสูร')}catch(e){o.push('อ่านต้นฉบับไม่ได้ '+e.message)}return o};
 MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx;MW.hwTxt=(k,w)=>{w=w||hw()||'mw';const v=TX[k];return typeof v==='function'?v(w):String(v||'')};
 MW.reg('body',{WN,WP,KC,LB,TX,BS,HC,at,hw,hwKey,msg,clean,leak,unk,srcOk,bagMw,bagIt,bagRj,bagList,bagHits,bagNorm,bagEnt,bagFind,BQ,BAGQN,/* รอบ 224 */bodyTxt,whoTxt,naviTxt,ALLT,tick,MWR,MWL,RL,relabel,labOk,hwCtx,mwCtx,CTXOK,CLOSERS,
  init:()=>{MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx},
  dgh:is=>{try{ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t))is.push('ร่างคนธรรมดา: ข้อความเสีย '+String(t).slice(0,40))});unk().forEach(a=>is.push('ร่างคนธรรมดา: คำสั่ง '+a+' ยังไม่ได้จัดชนิดในโลกมนุษย์'));
   srcOk().forEach(w=>is.push('ร่างคนธรรมดา: ฟังก์ชันต้นฉบับไม่ได้ถามโลกมนุษย์ '+w));Object.keys(KC).forEach(a=>{if((KC[a]==='x'||KC[a]==='mwx')&&!LB[a])is.push('ร่างคนธรรมดา: คำสั่งที่ปิด '+a+' ไม่มีชื่อ')})}
   catch(e){is.push('ร่างคนธรรมดา: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'body'},o||{}));
 R('b_api','ช่องถามโลกมนุษย์ (MW.hw MW.hwKey MW.hwCtx) ชี้มาที่ระบบร่างคนธรรมดา',()=>MW.hw===hw&&MW.hwKey===hwKey&&MW.hwAt===at&&MW.hwCtx===hwCtx,()=>{MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx});
 R('b_lab','ป้ายปุ่ม V G S ในเมนูโทรศัพท์ตรงกับโลกที่อยู่ (โลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง โลกอื่นเป็นป้ายเดิม)',labOk,()=>{relabel(hw()==='mw')},{g:1500});
 R('b_mwx','คำสั่งของชีวิตในเมืองทุกตัว (ชนิด mwx) มีตัวรับในโลกปัจจุบัน และระบบเจ้าของลงทะเบียนแล้ว',()=>Object.keys(KC).filter(a=>KC[a]==='mwx').every(a=>typeof MWR[a]==='function')&&!!MW.sys.life&&!!MW.sys.job&&!!MW.sys.traffic&&!!MW.sys.phone,null,{s:1,g:3000});
 R('b_ctx','เมนูโทรศัพท์ถามระบบร่างคนธรรมดาก่อนแสดงปุ่มตามสถานการณ์ (ฟังก์ชันต้นฉบับ mobCtxList)',()=>{try{return typeof mobCtxList==='function'&&mobCtxList.toString().includes('__MW.hwCtx')}catch(e){return false}},null,{s:1});
 R('b_kc','ทุกคำสั่งในตารางปุ่มมีชนิดสำหรับโลกมนุษย์ (คำสั่งใหม่ต้องจัดชนิดก่อนลงเว็บ)',()=>unk().length===0,null,{g:8000});
 R('b_bagq','ค้นของในกระเป๋าโลกปัจจุบันไม่ผิดพลาด รายการค้นหาขึ้นเฉพาะกระเป๋าที่มีของตั้งแต่ 5 อย่างเป็นแถวสุดท้ายแถวเดียว และค้นจับเฉพาะชื่อของ (รอบ 224)',()=>{if(BQ.err)return false;try{const L=bagList(),k=L.filter(x=>x.k).length,f=L.filter(x=>x.a==='find');if(L.some(x=>x.k&&typeof x.n!=='string'))return false;return k>=BAGQN?f.length===1&&L[L.length-1].a==='find':f.length===0}catch(e){return false}},null,{g:3000});
 R('b_src','ฟังก์ชันต้นฉบับถามโลกมนุษย์ครบ (ตัวรับปุ่ม ความเร็วเดิน เสียงเกราะ นั่งสมาธิ แต้มจากสมาธิ สัตว์อสูร)',()=>srcOk().length===0,null,{s:1});
 R('b_fly','ไม่ได้อยู่บนฟ้าในโลกมนุษย์',()=>!(hw()&&S.fl),()=>{clean('บนฟ้า')},{g:1500});
 R('b_med','ไม่ได้นั่งสมาธิในโลกมนุษย์',()=>!(hw()&&S.med),()=>{clean('สมาธิ')},{g:1500});
 R('b_auto','ไม่ได้เปิดใช้วิชาอัตโนมัติหรือล็อกเป้าในโลกมนุษย์',()=>{try{return !(hw()&&(auto||target))}catch(e){return true}},()=>{clean('ออโต้')},{g:1500});
 R('b_pet','สัตว์อสูรไม่โผล่และไม่ถูกขี่ในโลกมนุษย์ (รออยู่ในโลกผู้ฝึกตน)',()=>{try{return !(hw()&&PETAPI9&&((PETAPI9.vis&&PETAPI9.vis())||(PETAPI9.riding&&PETAPI9.riding())))}catch(e){return true}},()=>{clean('สัตว์อสูร')},{g:1500});
 R('b_err','ตัวกั้นคำสั่งของโลกมนุษย์ไม่ผิดพลาด',()=>BS.err===0,null);
 /* รอบ 208 (บั๊ก B208-03): สถานะเช็กอินรายวันย้ายจากช่อง ck ของเซฟ (ชนกับช่องรหัสตรวจเซฟ ถูกลบทุกครั้งที่บันทึก เช็กอินซ้ำได้ไม่จำกัดหลังเปิดเกมใหม่) มาอยู่ที่ S.ckin เซฟเก่าไม่มีช่องนี้ = ยังไม่เคยเช็กอิน */
 R('b_ckin','ข้อมูลเช็กอินรายวันในเซฟถูกรูปแบบ',()=>S.ckin===undefined||(!!S.ckin&&typeof S.ckin==='object'&&!Array.isArray(S.ckin)&&typeof S.ckin.d==='string'&&Number.isInteger(S.ckin.s)&&S.ckin.s>=0),()=>{S.ckin={d:'',s:0}});
 R('b_txt','ข้อความของร่างคนธรรมดาไม่มีคำต้องห้ามหรือค่าเสีย',()=>ALLT().every(t=>typeof t==='string'&&!!t.trim()&&!BAD.test(t)),null,{s:1});
})()}catch(e){console.error('R207 body',e);try{bugLog('รอบ 207','ร่างคนธรรมดาในโลกมนุษย์ตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('body','ตั้งไฟล์',e)}catch(x){}}
