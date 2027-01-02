/* ===== รอบ 207 ถึง 210 ไฟล์ src/modern/systems/bodySystem.js ร่างคนธรรมดาในโลกมนุษย์ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md)
   ผู้บงการสั่ง 6 ธ.ค. 2569: "โลกมนุษย์ ของที่เกี่ยวกับเทพเซียนไม่มี ... ใครที่มาจากโลกเซียน เวลาลงมาจะไม่มีอะไรที่เกี่ยวกับโลกเซียนติดตัว
     ร่างกาย ทักษะ จะไม่มีเลย จะไปเป็นร่างกายของคนในโลกใบนั้น เขียนไว้ในกฎ แต่เวลากลับไปโลกเซียน สิ่งของอะไรก็กลับมาเหมือนเดิมทุกอย่าง"
   โลกมนุษย์มี 2 ใบ: โลกปัจจุบัน (เขตที่มีป้าย mw) และดาวเหรินเจียน (เขตที่มีป้าย rj) ข้ามมาแล้ววิญญาณเข้าร่างคนธรรมดาของโลกนั้น
   วิธีทำ (แนวเดียวกับปลั๊กอินแยกกระเป๋าตามโลกของเกมสร้างโลกชื่อดัง แต่ไม่ย้ายของเลย):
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
 kput('ok','carcall fwd back left right tl tr snap map nav go radar pradar pos enter del esc help ping guide news updates msgset tts ambT spd musUp musDn sfxUp sfxDn chatW chatM catN catP catF catL msgN msgP msgNew msgOld logRead vmsg voice logout diag gm adm144 svclear acct193 joinNote joinHist onCount whoOn ptrack perf dmgMode radCat rj200 mwclock climbUp climbDn trackNear npcrank ach14 checkin prem126 fest');/* รอบ 208: เช็กอินรายวันและร้านหยกเซียนเป็นของบัญชี ใช้ได้ทุกโลก รอบ 290 เมนูเทศกาลด้วย */
 kput('bag','inv');kput('body','hp');kput('who','info');kput('navi','navi');
 kput('x','slot give auto brk hpchk insight wheel secrets rumors forbid divine fate sect15 pet pcap pride home75 nljour xp84 vt85 tgstat sgstat prstat soul mradar mradarB herbMenu tgtCat pvp shipSit');
 /* รอบ 209 (ผู้บงการสั่ง 6 ธ.ค. 2569 "ปุ่มของโลกเซียน กดในโลกมนุษย์แล้วไม่มีเสียง เพราะปุ่มพวกนั้นจะเอาไว้ใส่อะไรต่างๆ ในโลกมนุษย์"):
    ชนิด mwx = ปุ่มของโลกผู้ฝึกตนที่ในโลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง (G งานในเมือง S ทักษะชีวิตและสมรรถภาพ) บนดาวเหรินเจียนยังปิดเงียบ */
 kput('mwx','quest skills');kput('x','eatMenu');/* รอบ 266 (ผู้บงการสั่ง 22 ธ.ค. 2569 13:55 กดกินได้อยู่แล้วยังทำเมนูกินขึ้นมาอีก): กินและดื่มจากกระเป๋า (I) ทางเดียว เมนูปุ่ม V ของโลกปัจจุบันเอาออก */
 /* รอบ 210 ส่วนที่ 1 (ใบออกแบบ J210-1 ข้อ 7): ปุ่ม T ในโลกปัจจุบัน = ฟังรถและทางข้าม (คำสั่ง party ของโลกผู้ฝึกตน ทีมของผู้ฝึกตน ใช้ต่อในโลกผู้ฝึกตนเหมือนเดิม บนดาวเหรินเจียนยังเงียบ) */
 kput('mwx','party');
 /* รอบ 216 (ผู้บงการสั่ง 11 ธ.ค. 2569): ปุ่ม Tab และ Shift Tab ในโลกปัจจุบัน = เลื่อนเลือกสิ่งรอบตัวฝั่งเดียวกับผู้เล่น (ในโลกผู้ฝึกตนเป็นการเลือกเป้าอสูรเหมือนเดิม บนดาวเหรินเจียนยังเงียบ) */
 kput('mwx','tgtN tgtP');
 /* รอบ 219 (ผู้บงการสั่ง 11 ธ.ค. 2569 01:01 "ใช้โทรศัพท์เรียกรถและรับงาน" "โทรศัพท์ต้องมีประโยชน์หลายอย่าง"): ปุ่ม C ในโลกปัจจุบัน = หยิบโทรศัพท์มือถือขึ้นมาใช้ (คำสั่ง equip ของโลกผู้ฝึกตน อุปกรณ์ ใช้ต่อในโลกผู้ฝึกตนเหมือนเดิม บนดาวเหรินเจียนยังเงียบ) */
 kput('mwx','equip');  /* รอบ 260 (ผู้บงการสั่ง 21 ธ.ค. 2569 11:15): ปุ่ม Z ในโลกปัจจุบัน = นั่งลงกับพื้นหรือลุกขึ้น (คำสั่ง med นั่งสมาธิของโลกผู้ฝึกตน) ปุ่ม X = เมนูท่าทางและเสียง (คำสั่ง fly ขี่กระบี่ของโลกผู้ฝึกตน) บนดาวเหรินเจียนยังเงียบ */  kput('mwx','med fly');
 /* ชื่อสิ่งที่ปิด (พูดให้ผู้เล่นรู้ว่ากดอะไรไป) */
 const LB={slot:'วิชา',give:'การมอบของให้ผู้เล่นอื่น',auto:'การใช้วิชาอัตโนมัติ',skills:'วิชาและทักษะ',med:'การนั่งสมาธิ',brk:'การทะลวงขั้น',hpchk:'การเช็กเลือดเป้าหมาย',fly:'การขี่กระบี่เหาะ',
  quest:'เควสต์',party:'ทีมของผู้ฝึกตน',equip:'อุปกรณ์',insight:'ใจยุทธ์',wheel:'วงล้อโชคชะตา',secrets:'ตำราลับ',rumors:'ข่าวลือยุทธภพ',forbid:'ศาสตร์ต้องห้าม',
  divine:'พยากรณ์ฟ้าลิขิต',fate:'วาสนาระหว่างเดินทาง',sect15:'สำนัก',eatMenu:'โอสถ',pet:'สัตว์อสูรเลี้ยง',pcap:'การจับอสูร',pride:'การขี่สัตว์อสูร',home75:'การกลับหน้าประตูสำนัก',
  nljour:'บันทึกการสำรวจดินแดนใจกลาง',xp84:'แต้มฝึกฝน',vt85:'การฉีกมิติ',tgstat:'สมาคมพ่อค้าสี่ธาตุ',sgstat:'สมาคมเรือเหาะ',prstat:'ขบวนผู้ยิ่งใหญ่',
  soul:'วิญญาณอุปกรณ์',mradar:'เรดาร์สมุนไพร',mradarB:'การเช็กอสูร',herbMenu:'สมุนไพรและของที่เก็บได้',tgtN:'การเลือกเป้า',tgtP:'การเลือกเป้า',tgtCat:'การเลือกเป้า',pvp:'การสู้ผู้เล่น',shipSit:'เรือเหาะ'};
 const TX={
  keep:'ของและพลังของโลกผู้ฝึกตนรออยู่ครบ',
  body:w=>'ร่างคนธรรมดา'+WP[w],
  pet:w=>'สัตว์อสูรรออยู่ในโลกผู้ฝึกตน',
  med:w=>'นั่งสมาธิไม่ได้',
  sum:w=>'เรียกสัตว์อสูรไม่ได้ รออยู่ในโลกผู้ฝึกตน',
  emptyBag:'กระเป๋าของร่างนี้ว่างเปล่า',
  acct:'ของจากเช็กอินและร้านหยกเซียนอยู่ในโลกผู้ฝึกตน'};/* รอบ 208: ต่อท้ายคำตอบของปุ่ม L */
 const BS={n:0,full:0,short:0,route:0,unk:0,err:0,mute:0,closed:0,last:'',lt:{},cl:0,clN:0,trans:0,w:'',enterT:0,bfb:0};/* รอบ 225: bfb นับครั้งที่ต้องใช้กระเป๋าสำรอง */
 const msg=(a,w)=>{const nm=LB[a]||'คำสั่งนี้',now=Date.now(),t=BS.lt[a]||0;BS.lt[a]=now;
  if(now-t<60000){BS.short++;return nm+' ใช้'+WP[w]+'ไม่ได้'}BS.full++;return nm+' ใช้ได้ในโลกผู้ฝึกตน'};
 /* ---------- คำสั่งของร่างคนธรรมดา ---------- */
 const RJ=()=>window.__RJ200;
 const ST=()=>MW.sys.state&&MW.sys.state.ST;
 /* รอบ 218: ของใช้ที่ไม่ใช่ของกิน (ตารางสินค้ากลาง goodsSystem.js) กด Enter ในกระเป๋าแล้วใช้ได้เลย รายการบอกว่า Enter ทำอะไร ใช้แล้วรายการอัปเดตจำนวนทันที เมนูไม่ปิด */
 const bagIt=()=>{const T=ST(),E=MW.sys.econ,GD=MW.sys.goods,it=[];if(!T||!T.has())return it;const c=E&&E.cashTxt();if(c)it.push({t:c,a:'cash'});
  T.bagList().forEach(([k,q])=>{const d=T.MWI[k];it.push({t:(d?d.n:k)+' '+q+' '+(d?d.u:'ชิ้น')+(GD&&GD.bagTxt?GD.bagTxt(k):''),k,n:d?d.n:k})});return it};/* รอบ 224: n ชื่อของ ให้ค้นของจับเฉพาะชื่อ */
 /* รอบ 225 (ผู้บงการสั่ง 13 ธ.ค. 2569 "ทำกระเป๋าทุกโลกก่อน" ต่อจากคำสั่ง 02:21 กระเป๋าแบบเกมต้นแบบ จัดหมวด ใช้เมนูเดียวกันทุกโลก ไม่ใช้ปุ่มเต็มไปหมด):
    โลกปัจจุบันและดาวเหรินเจียนส่งข้อมูลให้กระเป๋ากลาง (window.__BAGU ในไฟล์เกมหลัก ตัวเดียวกับโลกผู้ฝึกตน) ตามรูปแบบเดียวกัน P = w t empty cats money() all() acts(x)
    หน้าแรก เงิน ของที่ใช้บ่อย ของทั้งหมด หมวดที่มีของ ค้นหา / หน้าหมวด ของในหมวด / Enter ที่ของ เมนูของชิ้นนั้น ของที่ทำได้อย่างเดียวทำเลย / Esc ย้อนทีละหน้า
    ค้นของในกระเป๋าของรอบ 224 ย้ายไปอยู่ในกระเป๋ากลาง ใช้ได้ทุกโลก (กฎเดิม ของตั้งแต่ 5 อย่าง จับเฉพาะชื่อของ) / ของกินและเครื่องดื่มกินจากกระเป๋า (รอบ 266 เป็นทางเดียว ปุ่ม V เอาออก)
    กระเป๋าสำรองแบบรายการเดียว (bagMw0 bagRj0 อ่านอย่างเดียว) ใช้เฉพาะตอนกระเป๋ากลางพัง และตัวตรวจ b_bag225 ฟ้อง */
 const LIF=()=>MW.sys.life,GDS=()=>MW.sys.goods;
 const GVB={wipe:'เช็ดหน้า',mist:'ฉีดหน้า',cat:'ให้แมวกิน ต้องอยู่ที่แมวจรในสวน',news:'อ่าน',mag:'อ่าน'};
 const gUse=k=>{const G=GDS(),c=G&&G.CAT&&G.CAT[k];return c&&c.use?c:null};
 const mwCat=k=>{const L9=LIF(),F=L9&&L9.FOOD&&L9.FOOD[k];if(F)return F.d?'drink':'food';if(k==='noodle')return 'food';if(gUse(k))return 'use';if(k==='phone'||k==='wallet')return 'carry';return 'etc'};
 const mwLine=(k,q)=>{const T=ST(),d=T&&T.MWI[k],c=gUse(k),G=GDS();{const L9=LIF();if(L9&&L9.foodLine){const f9=L9.foodLine(k,q);if(f9)return f9}}/* รอบ 266: ของกินบอกผลของการกินในบรรทัดเดียว กด Enter กินเลย */let t=(d?d.n:k)+' '+q+' '+(d?d.u:'ชิ้น');try{const X9=MW.IU&&MW.IU[k];if(X9&&X9.line)t+=X9.line();if(c&&(c.uses||1)>1&&G.leftOf)t+=' ชิ้นที่เปิดอยู่ใช้ได้อีก '+G.leftOf(k)+' ครั้ง'}catch(e){}return t};
 const jade9=w=>{try{return HOOK.jbag?HOOK.jbag.all(w).map(o=>Object.assign(o,{c:'jade'})):[]}catch(e){MW.er('body','อ่านของร้านหยก',e);return []}};/* รอบ 326: ของร้านหยกตามไปทุกโลก (jade-bag.js) */
 const PVM={w:'mw',t:'กระเป๋าของ'+TX.body('mw'),empty:TX.emptyBag,
  cats:[['jade','ของร้านหยก'],['food','อาหาร'],['drink','เครื่องดื่ม'],['use','ของใช้'],['carry','ของติดตัว'],['etc','ของอื่นๆ']],
  money:()=>{const E=MW.sys.econ,c=E&&E.cashTxt();return c?{t:c}:null},
  all:()=>{const T=ST(),J9=jade9('mw');if(!T||!T.has())return J9;const L=T.bagList(),L9=LIF();try{if(L9&&L9.edible)L9.edible().forEach(a=>{if(!L.some(b=>b[0]===a[0]))L.push(a)})}catch(e){}/* รอบ 266: ขวดที่เปิดแล้วยังดื่มไม่หมดอยู่ในกระเป๋าด้วย แม้ขวดใหม่หมด (เดิมเห็นเฉพาะเมนูปุ่ม V) */return L.map(([k,q])=>{const d=T.MWI[k];return {id:k,n:d?d.n:k,t:mwLine(k,q),c:mwCat(k)}}).concat(J9)},
  acts:x=>{if(x.id.indexOf('$j')===0)return HOOK.jbag?HOOK.jbag.acts('mw',x.id):[];const k=x.id,L9=LIF(),c=gUse(k),E=MW.sys.econ;
   if(x.c==='food'||x.c==='drink'){const F=L9&&L9.FOOD&&L9.FOOD[k];return [{t:F&&F.d?'ดื่ม':'กิน',u:1,f:()=>{if(L9)L9.eat(k)}}]}
   {const X9=MW.IU&&MW.IU[k];if(X9&&typeof X9.acts==='function'){const A9=X9.acts(x);if(Array.isArray(A9)&&A9.length)return A9}}/* รอบ 266: ของที่ระบบอื่นดูแลเอง (เช่น ร่ม) ลงทะเบียนที่ MW.IU[รหัสของ]={acts snd line} */
   if(c){const v=GVB[c.use]||'ใช้';return [{t:v,u:1,f:()=>{const G=GDS();if(G)G.use(k)}},{t:'ฟังรายละเอียด',stay:1,f:()=>say(x.t+' ใช้เพื่อ'+v,1)}]}
   if(k==='phone')return [{t:'ฟังรายละเอียด',f:()=>say(x.t+' กด C เพื่อใช้',1)}];/* รอบ 266: เปิดโทรศัพท์มีปุ่ม C อยู่แล้ว เวลามีปุ่ม Shift เท่ากับ เงินมีหน้าเงินของกระเป๋า ไม่ทำซ้ำในนี้ */
   return [{t:'ฟังรายละเอียด',f:()=>say(x.t,1)}]}};
 const rjB=()=>{const R0=RJ();try{return R0&&typeof R0.bagL==='function'?R0.bagL():null}catch(e){MW.er('body','อ่านกระเป๋าดาวเหรินเจียน',e);return null}};
 const PVR={w:'rj',t:'กระเป๋าของ'+TX.body('rj'),empty:TX.emptyBag,
  cats:[['jade','ของร้านหยก'],['raw','ของที่เก็บหาได้'],['made','ของที่ทำขึ้น'],['shop','ของในร้านน้ำชา'],['wear','เสื้อผ้าที่สวมอยู่']],
  money:()=>{const B=rjB();return B&&B.cash?{t:B.cash}:null},
  all:()=>{const B=rjB();return (B&&Array.isArray(B.L)?B.L:[]).concat(jade9('rj'))},
  acts:x=>x.id.indexOf('$j')===0?HOOK.jbag?HOOK.jbag.acts('rj',x.id):[]:[{t:'ฟังรายละเอียด',f:()=>say(x.t,1)}]};
 const bagOpen=(P,old)=>{const U=window.__BAGU;if(U&&typeof U.open==='function'){try{return U.open(P)}catch(e){MW.er('body','เปิดกระเป๋ากลาง',e)}}BS.bfb++;return old()};
 const bagMw0=()=>{const T=ST();if(!T||!T.has())return say(TX.emptyBag);const it=bagIt();if(!it.length)return say(TX.emptyBag);menu('กระเป๋าของ'+TX.body('mw'),it,{mw:'bag',ent:x=>{if(x)say(x.t,1)}})};
 const bagRj0=()=>{const R0=RJ();let L=null;try{L=R0&&typeof R0.bag==='function'?R0.bag():null}catch(e){MW.er('body','อ่านกระเป๋าดาวเหรินเจียน',e)}
  if(!Array.isArray(L)||!L.length)return say(TX.emptyBag);menu('กระเป๋าของ'+TX.body('rj'),L.map(t=>({t})),{mw:'bag',ent:x=>{if(x)say(x.t,1)}})};
 const bagMw=()=>bagOpen(PVM,bagMw0),bagRj=()=>bagOpen(PVR,bagRj0);
 /* รอบ 225: ข่าว F5 และคู่มือละเอียดของกระเป๋าแบบเดียวกันทุกโลก วางแบบเดียวกับรอบ 224 (carSystem.js) หลังเกมเริ่ม เหนือข่าวรอบก่อน ตรวจทุก 2 วินาที
    บทเรียน: ใส่ข่าวตอนโหลดไฟล์ทำให้เลขของข่าวที่ใส่ทีหลังเลื่อนขึ้น ข่าวเก่าเลยข้ามเกณฑ์เลข 138 ของตัวตรวจคู่มือของใหม่ (B225-04) */
 /* รอบ 250 (ผู้บงการสั่ง 19 ธ.ค. 2569 22:10): ข่าว F5 และคู่มือของกระเป๋าแบบไม่มีหน้าแรก กับภาษาปัจจุบันในโลกปัจจุบัน คัดลอกโครงข่าวรอบ 249 (carSystem.js) วางเหนือข่าวรอบ 249 */
 const H250='รอบ 250: กระเป๋ากด Esc ปิดเลย เมนู M แบ่งหมวด ข้อความอ่านครบ เสียงแชทไม่ถูกตัด และโลกปัจจุบันเรียกผู้เล่นว่า คุณ',TT250='กระเป๋ากด Esc ปิดเลย และภาษาปัจจุบัน รอบ 250';
 const NB250=['กระเป๋าทุกโลก กด I เจอของทั้งหมดเหมือนเดิม กด Esc ในรายการของ ปิดกระเป๋าทันที ไม่มีหน้าเมนูเลือกหมวดด้วยลูกศรอีกแล้ว',
  'กด Tab ไปหมวดถัดไป Shift Tab หมวดก่อนหน้า วนครบทุกหน้า ได้แก่ เงิน ของที่ใช้บ่อย ของทั้งหมด หมวดที่มีของ และค้นหาของในกระเป๋า (เมื่อมีของตั้งแต่ 5 อย่าง) บนโทรศัพท์มีปุ่มหมวดถัดไปและหมวดก่อนหน้า',
  'ในเมนูของชิ้นนั้น เช่น กิน ใช้ ฟังรายละเอียด กด Esc กลับรายการของที่ของชิ้นเดิม',
  'โลกปัจจุบันใช้ภาษาปัจจุบัน เกมเรียกผู้เล่นว่า คุณ แทนคำว่า เจ้า ทั้งข้อความบอกเหตุการณ์ คนในเมือง แอปในโทรศัพท์ ข่าว และคู่มือของโลกปัจจุบัน',
  'กด M สถานที่เยอะ เกมแบ่งเป็นหมวดก่อน เช่น ทางไป การเดินทาง ร้านค้า ผู้คน งาน บ้านและอาคาร กด Enter เข้าหมวด Esc กลับหมวด บรรทัดท้ายสุดคือสถานที่ทั้งหมด',
  'ข้อความเบื้องหลังหลายข้อความ เกมอ่านต่อกันจนครบทุกข้อความ ไม่บอกให้ไปอ่านในบันทึกแล้ว และเสียงแชทที่ดังอยู่ไม่ถูกตัดเมื่อกดปุ่มอื่น'];
 const GD250=NB250.slice();
 const old250=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<250};
 const nPut250=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r249'))return 0;const o=NEWS.find(n=>n&&n.gd==='r250'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old250(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-19',c:[C_SYS],gd:'r250',h:H250,b:NB250.slice()});return 1}catch(e){MW.er('body','ข่าวรอบ 250',e)}return 0};
 const newsOk250=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r250');return !!n&&!NEWS.some(x=>x&&x!==n&&(old250(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const gOpen250=()=>{try{menu('คู่มือ '+TT250,GD250.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide250',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){MW.er('body','คู่มือรอบ 250',e)}};
 const gPut250=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r250!==gOpen250){G0.r250=gOpen250;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT250);if(!e){G.push([TT250,GD250.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD250.length||e[1].some((t,i)=>t!==GD250[i])){e[1]=GD250.slice();f++}}}catch(e){}return f};
 const H225='รอบ 225: กระเป๋าแบบเดียวกันทุกโลก ทั้งโลกผู้ฝึกตน โลกปัจจุบัน และดาวเหรินเจียน',TT225='กระเป๋าแบบเดียวกันทุกโลก รอบ 225';
 const NB225=['กระเป๋าแบบเดียวกันทุกโลก ทั้งโลกผู้ฝึกตน โลกปัจจุบัน และดาวเหรินเจียน กด I เปิดกระเป๋า ใช้แค่ลูกศรขึ้นลง Enter และ Esc ไม่ต้องจำปุ่มอื่น',
  'หน้าแรกของกระเป๋า มี เงิน ของที่ใช้บ่อย ของทั้งหมด หมวดที่มีของพร้อมจำนวน และค้นหาของในกระเป๋า (เมื่อมีของตั้งแต่ 5 อย่าง พิมพ์ชื่อแค่บางส่วนก็ได้)',
  'กด Enter ที่หมวด ฟังของในหมวด บรรทัดละชื่อกับจำนวน สั้นลง ไม่มีคำอธิบายยาวปน',
  'กด Enter ที่ของ เปิดเมนูของชิ้นนั้น เช่น ใช้ กิน ดื่ม สวม ฟังรายละเอียด ส่งให้ผู้เล่นที่ยืนใกล้ ทิ้ง ของที่ทำได้อย่างเดียว กด Enter แล้วทำเลย ทำเสร็จกลับมาที่ของชิ้นเดิม',
  'กด Esc ย้อนกลับทีละหน้า หน้าแรกกด Esc หรือ I ปิดกระเป๋า บนโทรศัพท์มีปุ่มกลับ',
  'ของที่ใช้บ่อย 10 อย่างขึ้นมาให้เลือกก่อน เกมจำแยกแต่ละโลก',
  'โลกปัจจุบันกินและดื่มจากกระเป๋าได้แล้ว ปุ่ม V ยังใช้ได้เหมือนเดิม ของใช้ เช่น ผ้าเย็น หนังสือพิมพ์ ใช้จากกระเป๋าได้เหมือนเดิม',
  'ปุ่มลัดเดิมยังใช้ได้ Tab และ Shift Tab ไปหมวดถัดไปหรือก่อนหน้า กดตัวอักษรตัวแรกของชื่อเพื่อกระโดดไปหา โลกผู้ฝึกตน Delete ทิ้ง Space ส่งให้ผู้เล่นที่ยืนใกล้',
  'ประกาศโดย รักษ์ขนม'];
 const GD225=NB225.slice(0,NB225.length-1).map(t=>/^กระเป๋าแบบเดียวกันทุกโลก/.test(t)?t.replace('ใช้แค่ลูกศรขึ้นลง Enter และ Esc ไม่ต้องจำปุ่มอื่น','ใช้ลูกศรขึ้นลง Enter Esc และ Tab'):/^หน้าแรกของกระเป๋า/.test(t)?NB250[1]:/^กด Esc ย้อน/.test(t)?NB250[0]+' '+NB250[2]:/^โลกปัจจุบันกินและดื่ม/.test(t)?'โลกปัจจุบันกินและดื่มจากกระเป๋าทางเดียว แต่ละบรรทัดบอกผลของการกิน กด Enter กินหรือดื่มเลย ของใช้ เช่น ผ้าเย็น หนังสือพิมพ์ ก็ใช้จากกระเป๋า':/^ปุ่มลัดเดิม/.test(t)?'ปุ่มลัด: กดตัวอักษรตัวแรกของชื่อเพื่อกระโดดไปหา โลกผู้ฝึกตน Delete ทิ้ง Space ส่งให้ผู้เล่นที่ยืนใกล้':t);/* รอบ 250: คู่มือบอกวิธีใช้ปัจจุบัน ข่าว F5 เดิมเก็บไว้ตามจริง */
 const old225=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<225};
 const nPut225=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r224'))return 0;/* วางหลังข่าวรอบ 224 ลงแล้วเท่านั้น (ระบบรถวางข่าวรอบ 224 ในลูปเกม) ลำดับจึงแน่นอน */const o=NEWS.find(n=>n&&n.gd==='r225'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old225(n)||!/^r[2-9]\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-13',c:[C_SYS],gd:'r225',h:H225,b:NB225.slice()});return 1}catch(e){MW.er('body','ข่าวรอบ 225',e)}return 0};
 const newsOk225=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r225');return !!n&&!NEWS.some(x=>x&&x!==n&&(old225(x)||!/^r[2-9]\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen225=()=>{try{menu('คู่มือ '+TT225,GD225.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide225',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){MW.er('body','คู่มือรอบ 225',e)}};
 const gPut225=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r225!==gOpen225){G0.r225=gOpen225;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT225);if(!e){G.push([TT225,GD225.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD225.length||e[1].some((t,i)=>t!==GD225[i])){e[1]=GD225.slice();f++}}}catch(e){}return f};
 const bodyTxt=w=>{let t='';if(w==='rj'){try{const R0=RJ(),b=R0&&typeof R0.body==='function'?R0.body():'';if(b)t+=b}catch(e){MW.er('body','อ่านแรงกาย',e)}}
  else{let b='';try{const L9=MW.sys.life;b=L9&&L9.bodyLine?L9.bodyLine():''}catch(e){MW.er('body','อ่านค่าของร่างกาย',e)}t+=b||'สุขภาพปกติ'}return t};/* รอบ 209: ร่างในโลกปัจจุบันบอกความอิ่ม น้ำ ความสดชื่น และสมรรถภาพ */
 const whoTxt=w=>{let m='';try{if(w==='mw'){const E=MW.sys.econ;m=E?E.cashTxt():''}else{const R0=RJ(),b=R0&&typeof R0.bag==='function'?R0.bag():null;m=Array.isArray(b)&&b[0]?b[0]:''}}catch(e){}
  return String(S.pname||'')+' ร่างคนธรรมดา'+(m?' '+m:'')};
 const naviTxt=w=>w==='mw'?['กด M เลือกที่หมาย กด Enter เดินไปเอง','กด I กระเป๋า กินและดื่มในนั้น','กด C โทรศัพท์ กด G งาน','กด T ฟังรถก่อนข้ามถนน','กด H ฟังร่างกาย กด S ทักษะ','กด R ฟังว่าอยู่ที่ไหน','กลับโลกผู้ฝึกตนทางประตูมิติ']
  :['กดขีดกลาง สมุดอาชีพ','กด M เลือกที่หมาย กด Enter เดินไปเอง','กลับโลกผู้ฝึกตนทางลานค่ายกลกลางเมือง'];
 const RT={bag:w=>w==='mw'?bagMw():bagRj(),body:w=>say(bodyTxt(w)),who:w=>say(whoTxt(w),1),navi:w=>MW.read('ผู้ชี้ทาง',naviTxt(w),'mwnavi')};
 /* ตัวกั้นคำสั่ง: คืน true = ไฟล์นี้จัดการแล้ว (ปิดหรือใช้คำสั่งของร่างคนธรรมดา) ตัวรับปุ่มต้องไม่ทำคำสั่งเดิม / false = ทำคำสั่งเดิมตามปกติ */
 /* รอบ 209: คำสั่งของชีวิตในเมือง (ชนิด mwx) ในโลกปัจจุบัน */
 const MWR={quest:()=>{const J9=MW.sys.job;if(J9)J9.jobMenu()},skills:()=>{const L9=MW.sys.life;if(L9)L9.statMenu()},
  party:()=>{const T9=MW.sys.traffic;if(T9)T9.listen()},
  equip:()=>{const P9=MW.sys.phone;if(P9&&P9.open)P9.open()},/* รอบ 219: C โทรศัพท์มือถือ */
  tgtN:()=>{const W9=MW.sys.world;if(W9&&W9.tab)W9.tab(1)},tgtP:()=>{const W9=MW.sys.world;if(W9&&W9.tab)W9.tab(-1)},   med:()=>{const L9=MW.sys.life;if(L9&&L9.floorSit)L9.floorSit()},fly:()=>{const L9=MW.sys.life;if(L9&&L9.emoMenu)L9.emoMenu()}};/* รอบ 260: Z นั่งพื้น X ท่าทางและเสียง *//* รอบ 210: T ฟังรถและทางข้าม */
 const CLOSERS=['inv','map','help','skills','equip','whoOn','npcrank','msgset','prstat'];/* คำสั่งที่ตัวรับปุ่มของเกมปิดเมนูที่เปิดอยู่ให้ก่อนทำคำสั่ง */
 /* ตัวกั้นคำสั่ง: คืน true = ไฟล์นี้จัดการแล้ว (ปิดหรือใช้คำสั่งของร่างคนธรรมดา) ตัวรับปุ่มต้องไม่ทำคำสั่งเดิม / false = ทำคำสั่งเดิมตามปกติ
    รอบ 209: คำสั่งของโลกผู้ฝึกตนที่ปิด ไม่พูดอะไรเลย (ผู้บงการสั่ง) เว้นกรณีเดียว: ปุ่มนั้นเพิ่งปิดเมนูที่เปิดค้างอยู่ ต้องบอกว่า ปิดเมนู ไม่อย่างนั้นคนที่ใช้ตัวอ่านหน้าจอจะไม่รู้ว่าเมนูปิดไปแล้ว */
 const hwKey=a=>{let w='';try{w=hw();{const CR9=MW.sys.car;if(w!=='mw'&&CR9&&CR9.owKey&&CR9.owKey(a))return true}/* รอบ 230: นอกโลกปัจจุบัน ปุ่มในรถและ Enter ข้างรถเป็นของระบบรถ */if(!w)return false;{const RI9=MW.sys.ride;if(w==='mw'&&RI9&&RI9.key(a))return true}/* รอบ 378 388: นั่งรถเมล์หรือแท็กซี่ หรืออยู่บนสะพานลอย */{const WP9=MW.sys.pool;if(w==='mw'&&WP9&&WP9.key(a))return true}/* รอบ 389: อยู่ในน้ำ */{const KT9=MW.sys.kitchen;if(w==='mw'&&KT9&&KT9.key(a))return true}/* รอบ 394: ถือจานนั่งกิน และใช้ครัว */{const ST9=MW.sys.seat;if(w==='mw'&&ST9&&ST9.key(a))return true}/* รอบ 392: นั่งหรือนอนอยู่บนที่นั่ง */{const SR9=MW.sys.stair;if(w==='mw'&&SR9&&SR9.key(a))return true}/* รอบ 394: บันไดในบ้านทีละขั้น */{const BA9=MW.sys.bath;if(w==='mw'&&BA9&&BA9.key(a))return true}/* รอบ 394: ห้องน้ำ */{const LF9=MW.sys.life;if(w==='mw'&&LF9&&LF9.key&&LF9.key(a))return true}/* รอบ 261: นั่งพื้นอยู่ ปุ่มเดินเป็นของระบบชีวิต (เสียงขยับตัว ไม่ลุก ลุกด้วย Z เท่านั้น) ถามก่อนทุกระบบ */{const TN9=MW.sys.train;if(w==='mw'&&TN9&&TN9.key&&TN9.key(a))return true}{const RL9=MW.sys.rail;if(w==='mw'&&RL9&&RL9.key&&RL9.key(a))return true}{const IS9=MW.sys.isle;if(w==='mw'&&IS9&&IS9.key&&IS9.key(a))return true}/* รอบ 242: นั่งเรือข้ามฟากหรือรถตุ๊กตุ๊ก *//* รอบ 241: นั่งอยู่ในตู้รถไฟทางไกล ปุ่มเดิน Enter และ Esc เป็นของระบบรถไฟทางไกล *//* รอบ 238: อยู่ในตู้รถไฟฟ้า ปุ่มเดิน Enter และ Esc เป็นของระบบรถไฟฟ้า */{const P9=MW.sys.phone;if(w==='mw'&&P9&&P9.key&&P9.key(a))return true}/* รอบ 219: นั่งซ้อนท้ายวินอยู่ หรือวินมาจอดรอ ปุ่มเดินและ Enter เป็นของระบบโทรศัพท์ */{const HM=MW.sys.home;if(w==='mw'&&HM&&HM.key&&HM.key(a))return true}{const CR9=MW.sys.car;if(w==='mw'&&CR9&&CR9.key&&CR9.key(a))return true}/* รอบ 223: นั่งในรถยนต์เช่า หรือยืนข้างรถเช่าแล้วกด Enter */{const BK=MW.sys.bike;if(w==='mw'&&BK&&BK.key&&BK.key(a))return true}/* รอบ 213: ขี่รถมอเตอร์ไซค์ไรเดอร์ *//* รอบ 211: อยู่ในคอนโด ลูกศรและ Enter เปิดเมนูในอาคาร */const k=KC[a];if(k==='ok')return false;BS.n++;BS.last=a;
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
  {const WP9=MW.sys.pool,t8=WP9?WP9.entTxt():'';if(t8){for(let i=o.length-1;i>=0;i--)if(o[i][2]!=='walk')o.splice(i,1);add(t8,()=>WP9.menu(),'pool',0);return}}/* รอบ 389: ในน้ำมีปุ่มเดียว ทำเหมือนปุ่ม Enter */
  {const HM=MW.sys.home;if(HM&&HM.inB&&HM.inB()){o.length=0;const t9=HM.entTxt?HM.entTxt():'';if(t9)add(t9,()=>HM.bMenu(),'mwcondo',0);if(L9&&L9.L.sit)add(L9.L.sit.fl?'ลุกขึ้นยืน':'ลุกจาก'+(L9.L.sit.w||'ที่นั่ง'),()=>L9.sitEnd(1),'mwsit');{const S9=MW.sys.seat;if(S9)S9.ctx(add)}{const B9=MW.sys.bath;if(B9)B9.ctx(add)}{const K9=MW.sys.kitchen;if(K9)K9.ctx(add)}return}}
  {const P9=MW.sys.phone;if(P9&&P9.ctx)P9.ctx(add)}/* รอบ 219: ปุ่มตามสถานการณ์ของโทรศัพท์ (ขึ้นซ้อนท้ายวิน รับออเดอร์ ไปรับของที่ร้าน) */
  {const R9=MW.sys.ride;if(R9)R9.ctx(add)}/* รอบ 388: ปุ่ม นั่ง และ ลุก บนรถเมล์ */{const CR9=MW.sys.car;if(CR9&&CR9.ctx)CR9.ctx(add)}/* รอบ 223: ปุ่มของรถยนต์เช่า */{const RD9=MW.sys.radio;if(RD9&&RD9.ctxOut)RD9.ctxOut(add)}/* รอบ 269: คนเดินเท้าที่ได้ยินเพลงของรถรอบตัว ปุ่ม เพลงในรถ ต่อท้ายปุ่มของรถ (นั่งในรถอยู่ ปุ่มนี้มาจากระบบรถแล้ว ไม่ขึ้นซ้ำ) */{const BK=MW.sys.bike;if(BK&&BK.ctx)BK.ctx(add)}
  {const CR=MW.sys.career;if(CR&&CR.ctx)CR.ctx(add)}{const CF=MW.sys.cafe;if(CF&&CF.ctx)CF.ctx(add)}/* รอบ 221: ปุ่มตามสถานการณ์ของร้านกาแฟ (รับออเดอร์ เสิร์ฟ) *//* รอบ 218: ปุ่มตามสถานการณ์ของอาชีพใหม่ (เดินไปจุดต่อไป ฟังงาน ทำงานตรงนี้) *//* รอบ 213: เมนูรถมอเตอร์ไซค์ (มือถือใช้แทนปุ่มตัวเลขและลูกศร) */
  if(j&&j.k==='del'&&j.del&&!walk){const rd=!!(MW.sys.bike&&MW.sys.bike.on());add((rd?'ขับรถไปจุดส่งของ ':'เดินไปจุดส่งของ ')+j.del.lab,()=>{goal=j.del.w;walk=true;if(!rd)MW.tell('เดินไป'+j.del.w.n)},'mwdel',1)}
  if(j&&j.k==='cash'&&j.cash&&j.cash.cust)add('สแกนสินค้า เหลือ '+j.cash.cust.left+' ชิ้น',()=>J9.cashScan(),'mwscan',1);
  if(j&&j.k==='park')add('ขยะใกล้สุด',()=>MW.tell(J9.litTxt(),1),'mwlit',1);
    if(L9&&L9.L.sit)add(L9.L.sit.fl?'ลุกขึ้นยืน':'ลุกจาก'+(L9.L.sit.w||'ที่นั่ง'),()=>L9.sitEnd(1),'mwsit');{const S9=MW.sys.seat;if(S9)S9.ctx(add)}{const B9=MW.sys.bath;if(B9)B9.ctx(add)}{const K9=MW.sys.kitchen;if(K9)K9.ctx(add)}/* รอบ 392: นั่งลง นอนลง ห่มผ้า รีโมต *//* รอบ 260: นั่งพื้น */
  /* รอบ 210: ยืนห่างผิวถนนไม่เกิน 3 ก้าว ปุ่มฟังรถก่อนข้ามถนนขึ้นเอง (ทางเดียวกับปุ่ม T: ระบบจราจรพูด) */
  const T9=MW.sys.traffic;if(T9&&typeof T9.nearRoad==='function'&&T9.nearRoad())add('ฟังรถก่อนข้ามถนน',()=>T9.listen(),'mwtf',1)};
 /* ---------- รอบ 266 (ผู้บงการสั่ง 22 ธ.ค. 2569 13:55 การกระทำหนึ่งอย่างทำได้จากปุ่มเดียวก็จบ กฎเหล็กข้อ 16): หน้าจอโทรศัพท์ของโลกมนุษย์ ----------
    1 หมวดมีเฉพาะปุ่มที่โลกนั้นใช้ได้ (ชนิดคำสั่งใน KC) ปุ่มของโลกผู้ฝึกตนที่กดแล้วเงียบไม่ขึ้น / 2 ปุ่มหน้าหลัก (เดิน 4 ปุ่มด่วน ข้อความย้อนหลัง) ไม่ขึ้นซ้ำในหมวด
    3 สิ่งที่ปุ่มโต้ตอบ (Enter) จะทำตอนนี้ขึ้นเป็นป้ายของปุ่มโต้ตอบ ไม่ขึ้นเป็นปุ่มตามสถานการณ์อีกปุ่ม (ENT) / 4 คำสั่งที่มีปุ่มตามสถานการณ์อยู่แล้วไม่ขึ้นในหมวด (MCX)
    5 ขับรถอยู่ ปุ่มเดิน 6 ปุ่มเป็นปุ่มขับรถ (ระบบรถบอกป้ายและสิ่งที่ทำทาง drvPad) ไม่มีปุ่มเร่ง เบรก เลี้ยว ซ้ำอีกชุด
    ปุ่มใหม่ใน MAIN ที่ยังไม่ได้จัดหมวดไปอยู่หมวดกิจกรรมเอง ไม่หาย */
 const MG={mw:[['me','ตัวคุณและงาน',['KeyC','KeyG','KeyH','KeyS','KeyZ','KeyX','KeyL','S+KeyK']],['map','เดินทางและหาทาง',['S+KeyN','KeyN','Tab','S+Tab','KeyR','S+Equal','KeyW','S+KeyS']],
   ['chat','พูดคุยและผู้เล่น',['Backslash','Slash','Delete','Semicolon','S+Semicolon','F6','KeyP','S+KeyP','KeyK','S+F1']],['msg','ข้อความและประกาศ',['BracketLeft','BracketRight','Period','F4','F5','S+F4','S+F2']],['etc','กิจกรรมและร้านหยก',['KeyJ','S+KeyJ','F7']],['set','เสียง คู่มือ และบัญชี',null]],
  rj:[['me','ร่างกายและงาน',['Minus','KeyH','KeyL','S+KeyK']],['map','เดินทางและหาทาง',['S+KeyN','KeyN','KeyR','S+Equal','KeyW','S+KeyS']],
   ['chat','พูดคุยและผู้เล่น',['Backslash','Slash','Delete','Semicolon','S+Semicolon','F6','KeyP','S+KeyP','KeyK','S+F1']],['msg','ข้อความและประกาศ',['BracketLeft','BracketRight','Period','F4','F5','S+F4','S+F2']],['etc','กิจกรรมและร้านหยก',['KeyJ','S+KeyJ','F7']],['set','เสียง คู่มือ และบัญชี',null]]};
 const MLB={mw:{KeyH:'ฟังร่างกาย ความอิ่ม น้ำ ความสดชื่น',KeyL:'ข้อมูลของคุณ',Tab:'เลือกสิ่งรอบตัวถัดไป','S+Tab':'เลือกสิ่งรอบตัวก่อนหน้า',KeyR:'ตอนนี้อยู่ที่ไหน','S+KeyN':'เดินไปที่เป้าหมายที่เลือกไว้',KeyN:'ฟังทิศและระยะถึงเป้าหมาย',KeyW:'หันหน้าไปทางทิศเหนือ',KeyZ:'นั่งลงกับพื้น',Enter:'โต้ตอบ',Delete:'ตอบกลับแชทที่เพิ่งอ่าน'},
  rj:{KeyH:'ฟังร่างกาย',KeyL:'ข้อมูลตัวละคร',KeyR:'ตอนนี้อยู่ที่ไหน',Minus:'สมุดอาชีพและกิจการ',KeyW:'หันหน้าไปทางทิศเหนือ',Delete:'ตอบกลับแชทที่เพิ่งอ่าน'}};
 const IRR={climbUp:1,climbDn:1,trackNear:1,dmgMode:1,npcrank:1};/* คำสั่งที่กดได้แต่ไม่มีความหมายในโลกมนุษย์ (ปีนเขา ตามอสูร ความเสียหาย อันดับ) ไม่ขึ้นบนหน้าจอโทรศัพท์ */
 const HOME9=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','Enter','KeyA','KeyM','KeyI','Quote'];/* อยู่หน้าหลักแล้ว (Quote = ปุ่มข้อความย้อนหลัง) */
 const MCX={mw:['KeyT','Backspace'],rj:[]};/* มีปุ่มตามสถานการณ์ขึ้นเองตอนใช้ได้: ฟังรถก่อนข้ามถนน / เรียกรถมาข้างตัว */
 const cmdOf=c=>{try{return KEYS[keyName({code:c.replace('S+',''),shiftKey:c.startsWith('S+')})]||''}catch(e){return ''}};
 const useOk=(c,w)=>{const a=cmdOf(c),k=KC[a];if(!a||IRR[a])return false;if(a==='rj200')return w==='rj';return k==='ok'||k==='bag'||k==='body'||k==='who'||k==='navi'||(k==='mwx'&&w==='mw'&&!!MWR[a])};
 const MP={sig:'',G:null,cx:{},ent:null,entK:'',cueT:0,sit:0};
 const mobW=()=>{const w=hw();if(!w){const CR9=MW.sys.car,p=!MW.inMw&&CR9&&CR9.drvPad?CR9.drvPad():null;if(!p)return null;const lab={},act={};Object.keys(p).forEach(c=>{lab[c]=p[c][0];if(p[c][1])act[c]=p[c][1]});return {G:null,lab,act}}/* ขับรถเช่าอยู่ในโลกผู้ฝึกตน: ปุ่มเดินเป็นปุ่มขับรถเหมือนกัน */const sit=w==='mw'&&MW.sys.life&&MW.sys.life.L&&MW.sys.life.L.sit?1:0,st9=(()=>{const g=MOBG.find(x=>x&&x[0]==='set');return g&&Array.isArray(g[2])?g[2]:[]})(),sg=w+sit+'|'+MAIN.length+'|'+st9.length;
  if(!MP.G||MP.sig!==sg){MP.sig=sg;const put9={};HOME9.concat(MCX[w]).forEach(c=>{put9[c]=1});if(sit)put9.KeyZ=1;/* นั่งอยู่ มีปุ่ม ลุก ขึ้นเอง */
   const G=MG[w].map(g=>[g[0],g[1],(g[2]||st9).filter(c=>{if(put9[c]||!useOk(c,w)||!MAIN.some(m=>m&&m[1]===c))return false;put9[c]=1;return true})]);
   const et=G.find(g=>g[0]==='etc');MAIN.forEach(m=>{if(m&&!put9[m[1]]&&useOk(m[1],w)){put9[m[1]]=1;et[2].push(m[1])}});MP.G=G.filter(g=>g[2].length)}
  const lab=Object.assign({},MLB[w]),act={};
  if(MP.ent){lab.Enter='โต้ตอบ: '+MP.ent[0];act.Enter=()=>{try{mobCtxList()}catch(e){}/* คิดใหม่ตอนกด ป้ายเก่าไม่ทำของที่ผ่านไปแล้ว */const q=MP.ent;if(q)q[1]();else mobDo('Enter')}}
  if(w==='mw'){for(const n of ['car','bike']){const V9=MW.sys[n],p=V9&&V9.drvPad?V9.drvPad():null;if(p){Object.keys(p).forEach(c=>{lab[c]=p[c][0];if(p[c][1])act[c]=p[c][1]});break}}}
  return {G:MP.G,lab,act}};
 const cxOn=k=>MP.cx[k]===1;
 /* ของที่ปุ่มโต้ตอบทำได้ตอนนี้ เลือกอันเดียวขึ้นป้าย: รถหรือวินที่ยืนข้าง (ตัวรับปุ่มถามรถก่อน เว้นยืนทับจุดที่กดได้) แล้วงานที่ทำอยู่ แล้วประตูและคน */
 const ENTV={mwrdgo:1,mwrc13:1,mwrc22:1,mwbk9:1},ENTJ={mwscan:1,mwcrord:1,mwcondo:1},ENTB={pend:1,door:1,npc:1};
 const entPick=o=>{let i=-1;const on=()=>{try{return W.some(q=>q&&q.mw&&!q.crv&&q.x===S.x&&q.y===S.y)}catch(e){return false}},f=T=>o.findIndex(a=>a&&T[a[2]]);
  i=f(ENTJ);if(i<0&&!(f(ENTB)>=0&&on()))i=f(ENTV);if(i<0)i=f(ENTB);if(i<0)i=f(ENTV);const e=i>=0?o[i]:null;if(e)o.splice(i,1);for(let k=o.length-1;k>=0;k--)if(o[k]&&ENTB[o[k][2]])o.splice(k,1);
  MP.ent=e?[String(e[0]).replace(/^ตรงนี้ /,'').replace(/\s*\((?:Enter|กด Enter[^)]*)\)\s*$/,''),e[1]]:null;const kk=e?e[2]:'';if(e&&e[3]&&!MP.entK&&Date.now()-MP.cueT>1500){MP.cueT=Date.now();try{sfx('toggle')}catch(x){}}MP.entK=kk;return o};
 /* ตัวตรวจของกฎเหล็กข้อ 16 (กฎ b_one266): ผังปุ่มโทรศัพท์ของโลกที่ยืนอยู่ ไม่มีปุ่มซ้ำ ไม่มีปุ่มที่กดแล้วไม่ทำอะไร คำสั่งที่ใช้ได้กดได้ครบทุกคำสั่ง และเมนูกินแยกจากกระเป๋าไม่กลับมา */
 const oneBad=()=>{const o=[];try{const w=hw();if(MWR.eatMenu||KC.eatMenu!=='x')o.push('เมนูกินแยกจากกระเป๋ากลับมา');if(!w)return o;const q=mobW();if(!q){o.push('ไม่มีผังปุ่มของโลกนี้');return o}const sn={};HOME9.forEach(c=>{sn[c]=1});
   q.G.forEach(g=>g[2].forEach(c=>{if(sn[c])o.push('ปุ่มซ้ำ '+c);sn[c]=1;if(!useOk(c,w))o.push('ปุ่มที่กดแล้วไม่ทำอะไร '+c)}));const sit=!!(MW.sys.life&&MW.sys.life.L&&MW.sys.life.L.sit);
   MAIN.forEach(m=>{if(m&&useOk(m[1],w)&&!sn[m[1]]&&MCX[w].indexOf(m[1])<0&&!(m[1]==='KeyZ'&&sit))o.push('คำสั่งที่ไม่มีปุ่ม '+m[1])});
   Object.keys(q.lab).forEach(c=>{if(typeof q.lab[c]!=='string'||!q.lab[c].trim()||BAD.test(q.lab[c]))o.push('ป้ายปุ่มเสีย '+c)})}catch(e){o.push('ตัวตรวจพัง '+e.message)}return o};
 const hwCtx=L=>{try{const o=hwCtx0(L);if(!hw()){MP.ent=null;MP.entK='';MP.cx={};return o}if(!Array.isArray(o))return o;entPick(o);MP.cx={};o.forEach(a=>{if(a)MP.cx[a[2]]=1});return o}catch(e){BS.err++;MW.er('body','ปุ่มโต้ตอบบนโทรศัพท์',e);return null}};
 const hwCtx0=L=>{try{const w=hw();if(!Array.isArray(L))return null;if(!w){const CR9=MW.sys.car;return CR9&&CR9.owCtx?CR9.owCtx(L):null}/* รอบ 230: โลกผู้ฝึกตน ปุ่มของรถต่อท้าย นั่งในรถเหลือเฉพาะปุ่มรถ */const o=L.filter(a=>a&&CTXOK[a[2]]).map(a=>a[2]==='npc'?[String(a[0]).replace(/^คุยกับ /,'ตรงนี้ ').replace(/\s*\(กด Enter[^)]*\)/,''),a[1],a[2],a[3]]:a);if(w==='mw')mwCtx(o);else{const CR9=MW.sys.car;if(CR9&&CR9.owCtx){const o2=CR9.owCtx(o);if(Array.isArray(o2)){o.length=0;o2.forEach(a=>o.push(a))}}}/* รอบ 230: ดาวเหรินเจียน ปุ่มของรถ */BS.ctx=(BS.ctx||0)+1;return o}catch(e){BS.err++;MW.er('body','ปุ่มตามสถานการณ์',e);return null}};
 /* รอบ 209: ป้ายของปุ่ม G S ในเมนูโทรศัพท์และแผงปุ่มสัมผัส เปลี่ยนตามโลก (อยู่ในโลกปัจจุบันเป็นชื่อคำสั่งของชีวิตในเมือง ออกแล้วคืนป้ายเดิมของโลกผู้ฝึกตน) */
 const MWL={KeyG:['งานในเมือง (G)','งานในเมือง'],KeyS:['ทักษะชีวิตและสมรรถภาพ (S)','ทักษะชีวิต'],KeyT:['ฟังรถและทางข้าม (T)',''],KeyC:['โทรศัพท์มือถือ (C)','โทรศัพท์'],KeyZ:['นั่งลงหรือลุกขึ้น (Z)','นั่งหรือลุก'],KeyX:['ท่าทางและเสียง (X)','ท่าทาง']};/* รอบ 260 *//* รอบ 219: ปุ่ม C *//* รอบ 210: ปุ่ม T บนแผงปุ่มสัมผัสเป็นของระบบจราจร (มีเฉพาะในโลกปัจจุบัน) ป้ายว่าง = ไม่แตะแผงปุ่ม */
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
    if(p&&!o)setTimeout(()=>{try{if(hw())say(TX.pet(w))}catch(e){}},1600)}relabel(w==='mw');MW.note(w?'เข้าร่างคนธรรมดา'+WP[w]:'กลับร่างผู้ฝึกตน')}
  else if(w&&now-(BS.ck||0)>=1000){BS.ck=now;if(leak().length)clean('ตัวเฝ้า')}
  if(now-(BS.nT||0)>=2000){BS.nT=now;gPut225();gPut250()}if(MW.started&&!newsOk225())nPut225();if(MW.started&&!newsOk250())nPut250()};/* รอบ 250 *//* รอบ 225: คู่มือตรวจทุก 2 วินาที ข่าวตรวจทุกรอบลูป (ข่าวรอบ 224 ลงในรอบลูปไหน ข่าวรอบ 225 ขึ้นไปอยู่เหนือในรอบถัดไปทันที ตัวซ่อมไม่ต้องทำงาน) */
 /* ทุกคำสั่งใน KEYS มีชนิด (คำสั่งที่ตารางรู้จักแต่ไม่มีใน KEYS ตอนนี้ไม่เป็นไร เช่น shipSit มีเฉพาะตอนอยู่บนเรือ) */
 const unk=()=>{try{return Array.from(new Set(Object.values(KEYS))).filter(a=>!KC[a])}catch(e){return ['อ่าน KEYS ไม่ได้']}};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;
 const ALLT=()=>[TX.keep,TX.pet('mw'),TX.pet('rj'),H250,TT250,...NB250,TX.emptyBag,TX.acct,TX.body('mw'),TX.body('rj'),TX.med('mw'),TX.med('rj'),TX.sum('mw'),TX.sum('rj'),...naviTxt('mw'),...naviTxt('rj')].concat(Object.values(LB),['ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน','พิมพ์ชื่อของที่จะหาในกระเป๋า บางส่วนก็ได้ แล้วกด Enter','ยกเลิกการค้นหา','ไม่พบ น้ำ ในกระเป๋า','ผลค้นหา น้ำ พบ 2 อย่าง','ค้นหา']);
 const srcOk=()=>{const o=[];try{const h=typeof HOOK.handle0==='function'?HOOK.handle0.toString():'';/* handle ถูกห่อด้วยตัวถามรหัสของรอบ 193 อ่านตัวต้นฉบับที่เก็บไว้ */if((h.match(/__MW\.hwKey/g)||[]).length<8)o.push('ตัวรับปุ่ม');if(!spdMul.toString().includes('__MW'))o.push('ความเร็วเดิน');
   if(!(HOOK.hvArm&&HOOK.hvArm.toString().includes('__MW')))o.push('เสียงเกราะ');if(!A.med.toString().includes('__MW.hw'))o.push('นั่งสมาธิ');if(!(typeof medAdd183==='function'&&medAdd183.toString().includes('__MW.hw')))o.push('แต้มจากสมาธิ');
   if(!(PETAPI9&&typeof PETAPI9.hide==='function'&&typeof PETAPI9.vis==='function'&&typeof PETAPI9.down==='function'&&typeof PETAPI9.riding==='function'))o.push('สัตว์อสูร')}catch(e){o.push('อ่านต้นฉบับไม่ได้ '+e.message)}return o};
 MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx;MW.mobW=mobW;MW.cxOn=cxOn;MW.IU=MW.IU||{};MW.hwTxt=(k,w)=>{w=w||hw()||'mw';const v=TX[k];return typeof v==='function'?v(w):String(v||'')};
 MW.reg('body',{WN,WP,KC,LB,TX,BS,HC,at,hw,hwKey,msg,clean,leak,unk,srcOk,bagMw,bagIt,bagRj,bagMw0,bagRj0,bagOpen,PVM,PVR,mwCat,mwLine,rjB,H225,TT225,NB225,GD225,nPut225,newsOk225,gOpen225,gPut225,/* รอบ 225 */bodyTxt,whoTxt,naviTxt,ALLT,tick,MWR,MWL,RL,relabel,labOk,hwCtx,mwCtx,CTXOK,CLOSERS,MG,MLB,IRR,HOME9,MCX,MP,mobW,cxOn,cmdOf,useOk,entPick,oneBad,/* รอบ 266 */
  init:()=>{MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx;MW.mobW=mobW;MW.cxOn=cxOn;MW.IU=MW.IU||{};gPut225();gPut250()},start:()=>{gPut225();gPut250();setTimeout(()=>{gPut225();gPut250()},4000)},
  dgh:is=>{try{ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t))is.push('ร่างคนธรรมดา: ข้อความเสีย '+String(t).slice(0,40))});unk().forEach(a=>is.push('ร่างคนธรรมดา: คำสั่ง '+a+' ยังไม่ได้จัดชนิดในโลกมนุษย์'));
   srcOk().forEach(w=>is.push('ร่างคนธรรมดา: ฟังก์ชันต้นฉบับไม่ได้ถามโลกมนุษย์ '+w));Object.keys(KC).forEach(a=>{if((KC[a]==='x'||KC[a]==='mwx')&&!LB[a])is.push('ร่างคนธรรมดา: คำสั่งที่ปิด '+a+' ไม่มีชื่อ')})}
   catch(e){is.push('ร่างคนธรรมดา: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'body'},o||{}));
 R('b_api','ช่องถามโลกมนุษย์ (MW.hw MW.hwKey MW.hwCtx) ชี้มาที่ระบบร่างคนธรรมดา',()=>MW.hw===hw&&MW.hwKey===hwKey&&MW.hwAt===at&&MW.hwCtx===hwCtx,()=>{MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx});
 R('b_one266','หนึ่งการกระทำมีปุ่มเดียว: ผังปุ่มโทรศัพท์ของโลกมนุษย์ไม่มีปุ่มซ้ำ ไม่มีปุ่มที่กดแล้วเงียบ และกินได้จากกระเป๋าทางเดียว (กฎเหล็กข้อ 16)',()=>oneBad().length===0,()=>{MP.G=null;MP.sig=''},{g:3000});
 R('b_lab','ป้ายปุ่ม G S ในเมนูโทรศัพท์ตรงกับโลกที่อยู่ (โลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง โลกอื่นเป็นป้ายเดิม)',labOk,()=>{relabel(hw()==='mw')},{g:1500});
 R('b_mwx','คำสั่งของชีวิตในเมืองทุกตัว (ชนิด mwx) มีตัวรับในโลกปัจจุบัน และระบบเจ้าของลงทะเบียนแล้ว',()=>Object.keys(KC).filter(a=>KC[a]==='mwx').every(a=>typeof MWR[a]==='function')&&!!MW.sys.life&&!!MW.sys.job&&!!MW.sys.traffic&&!!MW.sys.phone,null,{s:1,g:3000});
 R('b_ctx','เมนูโทรศัพท์ถามระบบร่างคนธรรมดาก่อนแสดงปุ่มตามสถานการณ์ (ฟังก์ชันต้นฉบับ mobCtxList)',()=>{try{return typeof mobCtxList==='function'&&mobCtxList.toString().includes('__MW.hwCtx')}catch(e){return false}},null,{s:1});
 R('b_kc','ทุกคำสั่งในตารางปุ่มมีชนิดสำหรับโลกมนุษย์ (คำสั่งใหม่ต้องจัดชนิดก่อนลงเว็บ)',()=>unk().length===0,null,{g:8000});
 R('b_bag225','กระเป๋าโลกปัจจุบันและดาวเหรินเจียนส่งข้อมูลให้กระเป๋ากลางครบ ทุกของมีรหัส ชื่อ หมวดที่มีจริง และเมนูของชิ้นนั้น ไม่ต้องใช้กระเป๋าสำรอง (รอบ 225)',()=>{if(BS.bfb)return false;try{const U=window.__BAGU;return !!U&&typeof U.open==='function'&&typeof U.ok==='function'&&U.ok(PVM)&&U.ok(PVR)}catch(e){return false}},()=>{BS.bfb=0},{g:4000});
 R('b_news225','ข่าว F5 ของรอบ 225 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r224')||newsOk225(),()=>{nPut225()},{g:2500});
 R('b_guide225','คู่มือละเอียดของรอบ 225 (ข่าวเลข 138 ขึ้นไปต้องมีคู่มือละเอียด)',()=>!!window.__GOPEN&&window.__GOPEN.r225===gOpen225&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT225),()=>{gPut225()},{g:2500});
 R('b_news250','ข่าว F5 ของรอบ 250 อยู่บนสุดเหนือข่าวรอบก่อน',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r249')||newsOk250(),()=>{nPut250()},{g:2500});
 R('b_guide250','คู่มือละเอียดของรอบ 250',()=>!!window.__GOPEN&&window.__GOPEN.r250===gOpen250&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT250),()=>{gPut250()},{g:2500});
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
