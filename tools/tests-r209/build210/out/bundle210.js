/* ===== รอบ 206 ถึง 210 (5 ถึง 7 ธ.ค. 2569) บล็อกโลกปัจจุบันและโลกมนุษย์ โค้ดต้นฉบับอยู่ในคลัง GitHub ที่ src/modern/ (แก้ที่นั่นแล้วรวมด้วย tools/tests-r209/build210/bundle210.py)
   รอบ 206: โลกปัจจุบัน เฟส 1 (กฎหมวด 31 เอกสารโปรเจกต์ rules/modern-world.md) โครงสร้างไฟล์แยกส่วน ลูปเกม เวลาไทยจริง ย่านที่อยู่อาศัย ประตูมิติ ทะเบียนตัวกัน
   รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ทั้งสองใบ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md ไฟล์ systems/bodySystem.js) เสียงรถบนช่องจราจร เสียงเท้าแยกตามพื้น เงินสดและกระเป๋าของร่าง
   รอบ 208: เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก เปิดโลกปัจจุบันให้ผู้เล่นทุกคน
   รอบ 209: ชีวิตในเมือง (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r209.md) ร้านสะดวกซื้อเดินเข้าได้จริง ค่าของร่างกาย การกินดื่ม งาน 3 อาชีพ การออกกำลังกาย ปุ่มของโลกผู้ฝึกตนเงียบในโลกมนุษย์
     ไฟล์ใหม่ systems/lifeSystem.js shopSystem.js jobSystem.js
   รอบ 210 ส่วนที่ 1 ก: โลกปัจจุบันเป็นเมืองใหญ่ กรุงเทพมหานคร (กฎหมวด 31 ส่วนเพิ่ม rules/modern-world-add-r210.md) เปลี่ยนชื่อ เสียงรถดังขึ้น ข่าวและคู่มือของรอบ
     ฟังก์ชันต้นฉบับที่แก้ (ไม่ห่อทับ) อยู่ในสคริปต์ build206.py build207.py build209.py และ build210.py ===== */
/* ---- src/modern/core/engine.js ---- */
/* ===== รอบ 206 โลกปัจจุบัน เฟส 1 ไฟล์ src/modern/core/engine.js แกนกลาง (กฎหมวด 31 ข้อ 31.4.2 และ 31.7)
   ทะเบียนระบบ 10 ไฟล์ ลูปเกมทุก 250 มิลลิวินาที ตัวเก็บกวาดตอนเข้าออกโลกปัจจุบัน และทะเบียนตัวกัน (หนึ่งค่า หนึ่งกฎ หนึ่งตัวซ่อม)
   ตัวตรวจรวมอยู่ใน CHK (ทุก 4 วินาที) ตัวซ่อมรวมอยู่ใน __R5FXH (ทุก 3 วินาที) ตัวตรวจตอนเริ่มรวมอยู่ใน __R5DGH (ตอนเริ่มเกมและ Shift F8)
   ระบบลงทะเบียนด้วย MW.reg(ชื่อ,ช่อง) ช่องที่มีได้: init() ตอนลงทะเบียน / start() หลังทุกระบบลงทะเบียนครบ / tick(เวลา) ทุกรอบลูป
     enter() leave() ตอนเข้าและออกจากโลกปัจจุบัน (ตัวเก็บกวาดของระบบ) / dgh(is) ตัวตรวจตอนเริ่มของระบบ
   ระบบคุยกันผ่าน MW.sys.ชื่อระบบ เท่านั้น ระบบไหนพัง ฟ้องพร้อมชื่อระบบ ระบบอื่นทำงานต่อ ไม่ล้มทั้งเกม และไม่ปิดตัวเองเงียบๆ
   กฎของทะเบียนตัวกัน MW.rule(รหัส,คำอธิบาย,ตัวตรวจ,ตัวซ่อม,{s:ข้อมูลคงที่ ตรวจเฉพาะตอนเริ่ม,g:ช่วงรอก่อนฟ้องและก่อนซ่อม หน่วยมิลลิวินาที,sys:ระบบเจ้าของ})
     ตัวซ่อมทำงานเมื่อผิดต่อเนื่องนานเกินช่วงรอ (ให้ระบบปกติแก้เองก่อน ไม่แย่งงาน) กฎที่ซ่อมแล้วอาจทำของผู้เล่นหาย ไม่มีตัวซ่อม ฟ้องอย่างเดียว
   รอบ 207: ระบบที่ 11 ร่างคนธรรมดาในโลกมนุษย์ (body ไฟล์ systems/bodySystem.js) ดูแลโลกมนุษย์ทั้ง 2 ใบ (โลกปัจจุบัน และดาวเหรินเจียน)
   รอบ 208: เลขรุ่นของบล็อก (MW.v) เป็น 208 และเปิดโลกปัจจุบันให้ผู้เล่นทุกคน (MW.OPEN จริง)
   รอบ 209: ชีวิตในเมือง ระบบที่ 12 ถึง 14 (life ชีวิตประจำวันและร่างกาย shop ร้านสะดวกซื้อ job งานในเมือง) เลขรุ่นของบล็อกเป็น 209
   รอบ 210 ส่วนที่ 1 ก: โลกปัจจุบันเป็นเมืองใหญ่ กรุงเทพมหานคร (เปลี่ยนชื่อ) เสียงรถดังขึ้น ข่าวและคู่มือของรอบ เลขรุ่นของบล็อกเป็น 210 ===== */
try{(()=>{
 const NEED=['engine','state','world','time','char','house','econ','act','audio','db','body','life','shop','job'];
 const TH={engine:'แกนกลาง',state:'ศูนย์กลางสถานะ',world:'แผนที่และการชน',time:'เวลา',char:'ท่าทางตัวละคร',house:'ที่อยู่อาศัย',econ:'เศรษฐกิจ',act:'การโต้ตอบ',audio:'เสียง',db:'ตรวจข้อมูลก่อนบันทึก',body:'ร่างคนธรรมดาในโลกมนุษย์',life:'ชีวิตประจำวันและร่างกาย',shop:'ร้านสะดวกซื้อ',job:'งานในเมือง'};
 const MW=window.__MW={v:210,ph:2,OPEN:true,/* รอบ 208: ผู้บงการสั่ง 6 ธ.ค. 2569 เปิดโลกปัจจุบันให้ผู้เล่นทุกคนเข้าได้ */sys:{},TH,NEED,err:0,fix:0,last:'',E:{},ticks:0,tickT:0,started:0,inMw:false,zid:'',G:[],log:[],busy:0,iv:0};
 const LT={};
 /* ฟ้องข้อผิดพลาดพร้อมชื่อระบบ บันทึกบั๊กไม่ถี่กว่าเรื่องละ 30 วินาที */
 MW.er=(s,w,e)=>{try{const k=String(s)+'|'+String(w),m=String((e&&e.message)||e||'');MW.err++;MW.E[s]=(MW.E[s]||0)+1;MW.last=(TH[s]||s)+': '+w+' '+m;const n=Date.now();if(n-(LT[k]||0)>30000){LT[k]=n;try{bugLog('รอบ 206','โลกปัจจุบัน ระบบ'+(TH[s]||s)+' '+w+' '+m)}catch(x){}}}catch(x){}};
 MW.note=t=>{try{MW.log.push([Date.now(),String(t)]);if(MW.log.length>60)MW.log.splice(0,MW.log.length-60)}catch(e){}};
 MW.zone=(x,y)=>{try{const z=zoneAt(x,y);return z&&z.mw?z:null}catch(e){return null}};
 /* รอบ 209: ตัวพูดข้อความของชีวิตในเมือง กันสองเรื่อง (1) ข้อความที่มีค่าเสียไม่ถูกพูดออกไป และฟ้อง (2) ข้อความที่ขึ้นต้นตรงรูปแบบที่ระบบเสียงเดิมจับไปเล่นเสียงประกอบของโลกผู้ฝึกตน (เช่น ขึ้นต้นด้วย กิน ดื่ม) เติมคำว่า เจ้า นำหน้า */
 const TBAD=/undefined|NaN|\[object|\bnull\b/;MW.tellN=0;MW.tellBad=0;
 MW.tell=(t,sys)=>{try{t=String(t==null?'':t).trim();if(!t)return false;if(TBAD.test(t)){MW.tellBad++;MW.er('engine','ข้อความเสีย '+t.slice(0,40));return false}const A9=MW.sys.act;if(A9&&A9.SAYRX&&A9.SAYRX.test(t))t='เจ้า'+t;MW.tellN++;say(t,sys);return true}catch(e){MW.er('engine','พูดข้อความ',e);return false}};
 /* ลงทะเบียนจุดที่กด Enter ได้ของระบบชีวิตในเมือง: ตัวรับ ข้อความบอกว่า Enter ทำอะไร คืนจำนวนที่ต้องซ่อม (ตัวซ่อมเรียกซ้ำได้) */
 MW.npcPut=(H,D)=>{let f=0;try{Object.keys(H).forEach(t=>{if(NPC7[t]!==H[t]){NPC7[t]=H[t];f++}if(NPCDO[t]!==D[t]){NPCDO[t]=D[t];f++}if(VD['npc_'+t]!==.4){VD['npc_'+t]=.4;f++}})}catch(e){MW.er('engine','ลงทะเบียนจุดโต้ตอบ',e)}return f};
 /* ข้อความที่เมนูของเกมพูดเอง (หัวเมนูและรายการ ไม่ผ่าน MW.tell) ต้องไม่มีค่าเสีย คำต้องห้าม และไม่ขึ้นต้นตรงรูปแบบที่ระบบเสียงเดิมจับไปเล่นเสียงประกอบ */
 const XBAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 MW.txtBad=t=>{try{if(typeof t!=='string'||!t.trim()||XBAD.test(t))return true;const A9=MW.sys.act;return !!(A9&&A9.SAYRX&&A9.SAYRX.test(t))}catch(e){return true}};
 MW.npcOk=(H,D)=>{try{return Object.keys(H).every(t=>NPC7[t]===H[t]&&NPCDO[t]===D[t])}catch(e){return false}};
 MW.here=()=>!!MW.zone(S.x,S.y);
 MW.ok=()=>{try{return !!(MW.OPEN||devAcct())}catch(e){return false}};
 /* ช่องที่ฟังก์ชันต้นฉบับของเกมเรียก (move เดินอัตโนมัติ surfAt whereTxt save) ค่าตั้งต้นปลอดภัย ระบบแผนที่และระบบตรวจข้อมูลเขียนทับตอนตั้งระบบสำเร็จ */
 MW.blk=()=>'';MW.next=()=>null;MW.surf=()=>'';MW.where=()=>'';MW.preSave=()=>0;
 MW.reg=(n,o)=>{try{if(NEED.indexOf(n)<0)throw new Error('ไม่รู้จักระบบ '+n);if(MW.sys[n])throw new Error('ลงทะเบียนซ้ำ '+n);const s=Object.assign({},o||{},{name:n,th:TH[n],fail:0});MW.sys[n]=s;
   if(typeof s.init==='function'){try{s.init()}catch(e){s.fail=1;MW.er(n,'ตั้งระบบ',e)}}return s}catch(e){MW.er(n,'ลงทะเบียน',e);return null}};
 const each=(f,a,b)=>{for(const n of NEED){const s=MW.sys[n];if(!s||typeof s[f]!=='function')continue;try{s[f](a,b)}catch(e){MW.er(n,f,e)}}};
 /* ทะเบียนตัวกัน */
 MW.rule=(id,w,ok,fix,o)=>{try{o=o||{};if(MW.G.some(r=>r.id===id))throw new Error('รหัสกฎซ้ำ '+id);MW.G.push({id,w,ok,fix:fix||null,s:o.s?1:0,g:+o.g||0,sys:o.sys||'engine',bad:0,nf:0})}catch(e){MW.er(o&&o.sys||'engine','กฎ '+id,e)}};
 const good=r=>{try{return !!r.ok()}catch(e){return false}};
 MW.run=m=>{const now=Date.now(),out=[];for(const r of MW.G){if(r.s&&m!=='all')continue;if(good(r)){r.bad=0;continue}if(!r.bad)r.bad=now;
   if(m==='all'){out.push(r);continue}if(now-r.bad<r.g)continue;
   if(m==='fix'){if(!r.fix)continue;try{r.fix();r.nf++;MW.fix++;MW.note('ซ่อม '+r.w);out.push(r)}catch(e){MW.er(r.sys,'ตัวซ่อม '+r.id,e)}}else out.push(r)}return out};
 /* ลูปเกม: ตรวจการเข้าออกโลกปัจจุบัน แล้วเรียก tick ของทุกระบบ */
 const tick=()=>{if(MW.busy)return;MW.busy=1;try{const now=Date.now();MW.ticks++;MW.tickT=now;let z=null;try{z=MW.zone(S.x,S.y)}catch(e){}const h=!!z,id=z?z.id:'';
   if(h!==MW.inMw){MW.inMw=h;MW.zid=id;each(h?'enter':'leave',id);MW.note(h?'เข้าโลกปัจจุบัน '+id:'ออกจากโลกปัจจุบัน')}
   else if(h&&id!==MW.zid){const o=MW.zid;MW.zid=id;each('zchg',o,id)}
   each('tick',now)}catch(e){MW.er('engine','ลูปเกม',e)}finally{MW.busy=0}};
 MW.tick=tick;
 const loop=()=>{try{if(MW.iv)clearInterval(MW.iv)}catch(e){}MW.busy=0;MW.iv=setInterval(tick,250);tick()};/* เริ่มหรือเริ่มใหม่แล้วทำงานหนึ่งรอบทันที เวลารอบล่าสุดจึงสดตั้งแต่ตอนซ่อม (บทเรียนรอบ 206: เดิมตัวตรวจเบื้องหลังเห็นเวลาเก่าค้างได้อีก 0.25 วินาทีหลังซ่อม) */
 MW.start=()=>{try{if(MW.started)return;MW.started=Date.now();each('start');loop();const b=MW.run('all');if(b.length)MW.note('ตัวกันไม่ผ่านตอนเริ่ม '+b.map(r=>r.id).join(' '))}catch(e){MW.er('engine','เริ่มระบบ',e)}};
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
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   NEED.forEach(n=>{if(!MW.sys[n])is.push('โลกปัจจุบัน: ระบบ'+TH[n]+' ไม่ได้ลงทะเบียน')});
   const ids=MW.G.map(r=>r.id);if(new Set(ids).size!==ids.length)is.push('โลกปัจจุบัน: รหัสกฎในทะเบียนตัวกันซ้ำกัน');
   MW.G.forEach(r=>{if(typeof r.ok!=='function'||typeof r.w!=='string'||!r.w)is.push('โลกปัจจุบัน: กฎ '+r.id+' ไม่ครบ')});
   MW.run('all').forEach(r=>is.push('โลกปัจจุบัน: '+r.w));
   each('dgh',is)}catch(e){is.push('รอบ 206 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 MW.reg('engine',{});
 MW.rule('e_loop','ลูปเกมของโลกปัจจุบันทำงาน',()=>!MW.started||!!MW.iv,()=>loop(),{sys:'engine'});
 MW.rule('e_tell','ข้อความของชีวิตในเมืองไม่มีค่าเสีย',()=>MW.tellBad===0,null,{sys:'engine'});
 setTimeout(MW.start,0);/* เริ่มหลังตัวเกมทั้งไฟล์ทำงานจบ ทุกระบบลงทะเบียนครบแล้ว */
})()}catch(e){console.error('R206 engine',e);try{bugLog('รอบ 206','แกนกลางโลกปัจจุบันตั้งไม่สำเร็จ '+e)}catch(x){}}
/* ---- src/modern/core/stateManager.js ---- */
/* ===== รอบ 206 ถึง 209 โลกปัจจุบัน ไฟล์ src/modern/core/stateManager.js ศูนย์กลางสถานะ (กฎหมวด 31 ข้อ 31.4.3)
   ข้อมูลโลกปัจจุบันของผู้เล่นอยู่ใน S.mw ก้อนเดียว แก้ได้ทางฟังก์ชันของไฟล์นี้เท่านั้น
   ST.set(ช่อง,ค่า) ตั้งค่าทีละช่อง ค่าเสียถูกปฏิเสธและฟ้อง / ST.tx(ฟังก์ชัน,ธุรกรรมใหญ่) ทำบนสำเนา ผ่านตัวตรวจครบทุกช่องจึงแทนของจริง ไม่ผ่านยกเลิกทั้งชุด ธุรกรรมใหญ่สั่งบันทึกทันที
   ทุกช่องมีสคีมา (ชนิด ช่วง ค่าเริ่มต้น) ช่องที่ไม่รู้จัก (มาจากเกมรุ่นใหม่กว่า) ไม่ลบทิ้ง และไม่ตรวจ
   เซฟเก่าที่ไม่มี S.mw = ยังไม่เคยมาโลกปัจจุบัน สร้างให้ตอนมาถึงครั้งแรกเท่านั้น (ST.ensure) ไม่สร้างให้คนที่ไม่เคยมา
   เวลาที่เก็บเป็นเวลาเซิร์ฟเวอร์ (ไม่ขึ้นกับนาฬิกาเครื่อง) ห้ามใช้ |0 กับตัวเลขที่อาจเกินสองพันล้าน
   รอบ 207 (กฎหมวด 34 ร่างคนธรรมดาในโลกมนุษย์): ร่างในโลกปัจจุบันมีเงินสด (cash หน่วยบาท) และของในกระเป๋า (bag) ของตัวเอง แยกจากของโลกผู้ฝึกตนทั้งหมด
     คนที่เกิดในโลกนี้มีของติดตัวอยู่แล้ว ร่างที่เจ้าเข้ามาอยู่จึงมีของตั้งต้นตั้งแต่มาถึงครั้งแรก เซฟรอบ 206 ที่ยังไม่มีสองช่องนี้ได้ของตั้งต้นจากตัวซ่อม (ไม่ใช่ค่าเสีย)
     ของในกระเป๋าที่รหัสยังไม่รู้จัก (มาจากเกมรุ่นใหม่กว่า) ไม่ลบทิ้ง กันของหายตอนเปิดเกมรุ่นเก่าที่ค้างในแคช
   รอบ 209 (ชีวิตในเมือง): ของกินจากร้านสะดวกซื้อ ค่าของร่างกาย (อิ่ม น้ำ ความสดชื่น) สมรรถภาพ และสถิติงาน เป็นช่องใหม่ในสคีมา เซฟเดิมได้ค่าเริ่มต้นจากตัวเติมช่อง (ST.mig) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const DAY=86400000,T0=1e12;/* เวลาที่ถูกต้องต้องหลังปี 2544 และไม่เกินเวลาเซิร์ฟเวอร์บวกหนึ่งวัน */
 /* ของที่มีได้ในกระเป๋าของร่างในโลกปัจจุบัน: รหัส ชื่อ ลักษณนาม จำนวนสูงสุดต่อชนิด / CASH0 เงินสดในกระเป๋าสตางค์ของร่างตอนมาถึงครั้งแรก (บาท) */
 /* กฎของผู้บงการ (16 พ.ย. 2569): ห้ามมีระบบบัตรใดๆ ในเกม ร่างนี้จึงไม่มีบัตรใดๆ ในกระเป๋า */
 const MWI={phone:{n:'โทรศัพท์มือถือ',u:'เครื่อง',mx:3},wallet:{n:'กระเป๋าสตางค์',u:'ใบ',mx:3},
  /* รอบ 209: ของกินและเครื่องดื่มจากร้านสะดวกซื้อ (ราคาและผลต่อร่างกายอยู่ในระบบร้านและระบบชีวิตประจำวัน) */
  water:{n:'น้ำดื่ม 600 มิลลิลิตร',u:'ขวด',mx:20},milk:{n:'นมจืด 225 มิลลิลิตร',u:'กล่อง',mx:20},tea:{n:'ชาเขียว 500 มิลลิลิตร',u:'ขวด',mx:20},coffee:{n:'กาแฟกระป๋อง',u:'กระป๋อง',mx:20},
  ojuice:{n:'น้ำส้ม 350 มิลลิลิตร',u:'ขวด',mx:20},energy:{n:'เครื่องดื่มชูกำลัง',u:'ขวด',mx:20},rice:{n:'ข้าวกะเพราไก่ไข่ดาว อุ่นแล้ว',u:'กล่อง',mx:10},friedrice:{n:'ข้าวผัดหมู อุ่นแล้ว',u:'กล่อง',mx:10},
  noodle:{n:'บะหมี่ถ้วย ยังไม่ได้เติมน้ำร้อน',u:'ถ้วย',mx:20},noodleh:{n:'บะหมี่ถ้วย เติมน้ำร้อนแล้ว',u:'ถ้วย',mx:5},bread:{n:'ขนมปังไส้สังขยา',u:'ชิ้น',mx:20},chips:{n:'มันฝรั่งทอดกรอบ',u:'ซอง',mx:20},fruit:{n:'ฝรั่งตัดแต่งพร้อมทาน',u:'ถ้วย',mx:10}};
 const BAG0=()=>({phone:1,wallet:1}),CASH0=1000,IDRX=/^[a-z][a-z0-9_]{0,23}$/,BQ=9999,BN=64;
 const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const bagOk=v=>isObj(v)&&Object.keys(v).length<=BN&&Object.keys(v).every(k=>IDRX.test(k)&&Number.isInteger(v[k])&&v[k]>=0&&v[k]<=(MWI[k]?MWI[k].mx:BQ));
 /* ซ่อมกระเป๋า: ไม่ใช่ก้อนข้อมูลเลย ใช้ของตั้งต้น / ก้อนข้อมูลที่ถูกบางส่วน เก็บทุกชนิดที่จำนวนเป็นตัวเลข ปัดให้อยู่ในช่วง ทิ้งเฉพาะรหัสเสียและจำนวนที่ไม่ใช่ตัวเลข (ไม่เติมของตั้งต้นให้กระเป๋าที่ผู้เล่นใช้ของหมดเอง) */
 const bagFix=v=>{if(!isObj(v))return BAG0();const o={};Object.keys(v).filter(k=>IDRX.test(k)).slice(0,BN).forEach(k=>{const q=v[k];if(typeof q!=='number'||!Number.isFinite(q))return;o[k]=Math.max(0,Math.min(MWI[k]?MWI[k].mx:BQ,Math.round(q)))});return o};
 const SCH={
  v:{t:'int',min:1,max:9,d:()=>1,n:'รุ่นของข้อมูล',fd:1},/* fd = ค่าเสียใช้ค่าเริ่มต้นเสมอ (ไม่ปัดรุ่นขึ้นเป็นรุ่นที่ยังไม่มี) */
  first:{t:'time',d:()=>sNow(),n:'เวลาที่มาถึงครั้งแรก'},
  last:{t:'time',d:()=>sNow(),n:'เวลาที่มาถึงครั้งล่าสุด'},
  visits:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนครั้งที่มา'},
  steps:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนก้าวที่เดินในโลกปัจจุบัน'},
  cash:{t:'int',min:0,max:1e12,d:()=>CASH0,n:'เงินสดของร่างในโลกปัจจุบัน (บาท)'},/* รอบ 207 */
  bag:{t:'bag',d:BAG0,n:'ของในกระเป๋าของร่างในโลกปัจจุบัน'},/* รอบ 207 */
  /* รอบ 209 ชีวิตในเมือง: ค่าของร่างกายเก็บเป็นหนึ่งในสิบของคะแนน (0 ถึง 1000 = 0 ถึง 100 คะแนน) เป็นจำนวนเต็มเสมอ เซฟเดิมที่ยังไม่มีช่องได้ค่าเริ่มต้นของคนปกติ */
  hun:{t:'int',min:0,max:1000,d:()=>800,n:'ความอิ่มของร่างในโลกปัจจุบัน'},
  thi:{t:'int',min:0,max:1000,d:()=>800,n:'น้ำในร่างกายของร่างในโลกปัจจุบัน'},
  ene:{t:'int',min:0,max:1000,d:()=>900,n:'ความสดชื่นของร่างในโลกปัจจุบัน'},
  nt:{t:'time',d:()=>sNow(),n:'เวลาที่คิดค่าของร่างกายล่าสุด'},
  fit:{t:'int',min:0,max:1000,d:()=>350,n:'สมรรถภาพร่างกายของร่างในโลกปัจจุบัน'},
  fitD:{t:'int',min:0,max:99999,d:()=>0,n:'วันที่ออกกำลังกายล่าสุด'},
  fitG:{t:'int',min:0,max:1000,d:()=>0,n:'สมรรถภาพที่เพิ่มในวันที่ออกกำลังกายล่าสุด'},
  cafD:{t:'int',min:0,max:99999,d:()=>0,n:'วันที่ดื่มเครื่องดื่มชูกำลังล่าสุด'},
  cafN:{t:'int',min:0,max:99,d:()=>0,n:'จำนวนเครื่องดื่มชูกำลังที่ดื่มในวันนั้น'},
  laps:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนรอบที่เดินรอบสวน'},
  exn:{t:'int',min:0,max:1e6,d:()=>0,n:'จำนวนชุดที่ออกกำลังกาย'},
  jd:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนงานส่งของที่ทำสำเร็จ'},
  jc:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนลูกค้าที่คิดเงินให้'},
  jl:{t:'int',min:0,max:1e9,d:()=>0,n:'จำนวนขยะที่เก็บ'},
  earn:{t:'int',min:0,max:1e12,d:()=>0,n:'เงินที่หาได้จากการทำงานทั้งหมด (บาท)'}};
 const KS=Object.keys(SCH);
 const okv=(k,v)=>{const s=SCH[k];if(!s)return false;if(s.t==='bag')return bagOk(v);if(typeof v!=='number'||!Number.isFinite(v))return false;
  if(s.t==='int')return Number.isInteger(v)&&v>=s.min&&v<=s.max;if(s.t==='time')return v>=T0&&v<=sNow()+DAY;return false};
 /* ค่าเสียของช่องตัวเลข: ติดลบหรือเกินเพดาน ใช้ขอบที่ใกล้ที่สุด ไม่ใช่ตัวเลขใช้ค่าเริ่มต้น / เวลาเสียใช้เวลาตอนนี้ */
 const fixv=(k,v)=>{const s=SCH[k];if(s.t==='bag')return bagFix(v);if(s.t==='int'&&!s.fd&&typeof v==='number'&&Number.isFinite(v))return Math.max(s.min,Math.min(s.max,Math.round(v)));return s.d()};
 const auditO=(o,fix)=>{if(!isObj(o))return KS.length;let b=0;KS.forEach(k=>{if(!okv(k,o[k])){b++;if(fix)o[k]=fixv(k,o[k])}});if(fix&&o.first>o.last)o.first=o.last;return b+(o.first>o.last?1:0)};
 const ST={SCH,KS,okv,n:0,rej:0,rb:0};
 ST.has=()=>isObj(S.mw);
 ST.get=k=>ST.has()?S.mw[k]:undefined;
 ST.MWI=MWI;ST.CASH0=CASH0;ST.BAG0=BAG0;
 ST.bagList=()=>{const b=ST.has()?S.mw.bag:null;return bagOk(b)?Object.keys(b).filter(k=>b[k]>0).map(k=>[k,b[k]]):[]};/* อ่านอย่างเดียว แก้ของในกระเป๋าต้องผ่าน ST.tx */
 ST.set=(k,v)=>{if(!SCH[k]){ST.rej++;MW.er('state','ตั้งค่าช่องที่ไม่มีในสคีมา '+k);return false}if(!ST.has()){ST.rej++;return false}
  if(!okv(k,v)){ST.rej++;MW.er('state','ปฏิเสธค่าเสีย '+k+' '+String(v).slice(0,24));return false}S.mw[k]=v;return true};
 ST.tx=(fn,big)=>{if(!ST.has())return false;let d;try{d=JSON.parse(JSON.stringify(S.mw))}catch(e){MW.er('state','คัดลอกสถานะก่อนทำธุรกรรม',e);return false}
  try{if(fn(d)===false){ST.rb++;return false}}catch(e){ST.rb++;MW.er('state','ธุรกรรม',e);return false}
  if(!isObj(d)||auditO(d,false)){ST.rb++;MW.er('state','ธุรกรรมถูกยกเลิกทั้งชุด มีค่าเสีย');return false}
  S.mw=d;ST.n++;if(big){try{save()}catch(e){MW.er('state','บันทึกหลังธุรกรรมใหญ่',e)}}return true};
 /* มาถึงครั้งแรก: สร้างข้อมูลตามค่าเริ่มต้น / ข้อมูลเสียทั้งก้อน (ไม่ใช่วัตถุ) ซ่อมเป็นค่าเริ่มต้น ไม่มีของผู้เล่นที่ถูกต้องอยู่ในก้อนที่เสียแบบนั้น */
 /* รอบ 207: เซฟที่สร้างก่อนมีช่องใหม่ (ช่องยังไม่มีเลย ไม่ใช่ค่าเสีย) เติมค่าเริ่มต้นให้ช่องนั้น คืนจำนวนช่องที่เติม */
 ST.mig=()=>{if(!ST.has())return 0;let f=0;KS.forEach(k=>{if(S.mw[k]===undefined){S.mw[k]=SCH[k].d();f++}});if(f){ST.migN=(ST.migN||0)+f;MW.note('เติมช่องใหม่ของข้อมูลโลกปัจจุบันให้เซฟเดิม '+f+' ช่อง')}return f};
 ST.ensure=()=>{if(S.mw===undefined){const o={};KS.forEach(k=>{o[k]=SCH[k].d()});S.mw=o;return 1}if(!ST.has()){MW.er('state','ข้อมูลโลกปัจจุบันเสียทั้งก้อน ซ่อมเป็นค่าเริ่มต้น');const o={};KS.forEach(k=>{o[k]=SCH[k].d()});S.mw=o;return 2}ST.mig();return 0};
 ST.audit=fix=>{if(S.mw===undefined)return 0;if(!ST.has()){if(fix)ST.ensure();return KS.length}ST.mig();return auditO(S.mw,fix)};
 /* ข้อทดสอบตัวเอง: ไม่แตะเซฟจริง ใช้ก้อนข้อมูลจำลอง */
 ST.selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const BADV=[NaN,-1,1.5,1e99,'x',null,undefined,[],{},true,Infinity,-Infinity];
  const def=()=>{const o={};KS.forEach(k=>{o[k]=SCH[k].d()});return o};T(auditO(def(),false)===0,'ค่าเริ่มต้นไม่ผ่านตัวตรวจ');
  KS.forEach(k=>BADV.forEach((v,j)=>{if(okv(k,v))return;/* รอบ 207: ค่าที่ถูกสำหรับช่องนั้น (กระเป๋าว่าง {}) ไม่นับเป็นค่าเสีย */const o=def();o[k]=v;const f=auditO(o,false);auditO(o,true);T(f>=1&&okv(k,o[k])&&auditO(o,false)===0,'ตัวซ่อม '+k+' กับค่าเสียแบบที่ '+j)}));
  {const o=def();o.zz={a:1};o.extra=5;auditO(o,true);T(o.extra===5&&o.zz&&o.zz.a===1,'ตัวซ่อมลบช่องที่ไม่รู้จัก')}
  {const o=def();o.first=o.last+5000;T(auditO(o,false)===1,'เวลามาครั้งแรกหลังเวลาล่าสุดไม่ถูกฟ้อง');auditO(o,true);T(o.first<=o.last,'ตัวซ่อมเวลามาครั้งแรกไม่ทำงาน')}
  T(okv('steps',0)&&!okv('steps',-1)&&!okv('steps',2.5)&&!okv('visits',1e7)&&!okv('nope',1),'ตัวตรวจค่าทีละช่องผิด');
  /* รอบ 207: กระเป๋าและเงินสดของร่างในโลกปัจจุบัน */
  T(okv('bag',BAG0())&&okv('bag',{})&&okv('bag',{newthing:5})&&!okv('bag',{phone:-1})&&!okv('bag',{phone:1.5})&&!okv('bag',{phone:4})&&!okv('bag',{'Bad Key':1})&&!okv('bag',[])&&!okv('bag',null),'ตัวตรวจกระเป๋าผิด');
  {const f=bagFix({phone:2.6,wallet:9,'Bad Key':1,junk:'x',newthing:7});T(JSON.stringify(f)===JSON.stringify({phone:3,wallet:3,newthing:7})&&bagOk(f),'ตัวซ่อมกระเป๋าผิด (ต้องเก็บของที่รหัสยังไม่รู้จัก ทิ้งเฉพาะรหัสเสีย)')}
  T(!Object.keys(MWI).some(k=>/card|บัตร/.test(k+MWI[k].n)),'มีบัตรในรายการของ (ผู้บงการห้ามมีระบบบัตรใดๆ)');
  T(JSON.stringify(bagFix({}))==='{}'&&JSON.stringify(bagFix(7))===JSON.stringify(BAG0()),'ตัวซ่อมกระเป๋าเติมของให้กระเป๋าที่ว่างเอง หรือไม่คืนของตั้งต้นให้ก้อนที่เสียทั้งก้อน');
  T(okv('cash',0)&&okv('cash',CASH0)&&okv('cash',3e9)&&!okv('cash',-1)&&!okv('cash',0.5),'ตัวตรวจเงินสดผิด (ตัวเลขเกินสองพันล้านต้องผ่าน)');
  {const o=def();delete o.cash;delete o.bag;T(auditO(o,false)===2,'เซฟรอบ 206 ที่ไม่มีเงินสดและกระเป๋าไม่ถูกนับ');auditO(o,true);T(o.cash===CASH0&&JSON.stringify(o.bag)===JSON.stringify(BAG0()),'เซฟรอบ 206 ไม่ได้ของตั้งต้น')}
  return F};
 MW.reg('state',{ST,sNow,tick:()=>{ST.mig()},
  dgh:is=>{try{ST.selfT().forEach(w=>is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: '+w));if(KS.some(k=>!SCH[k].n||typeof SCH[k].d!=='function'||!okv(k,SCH[k].d())))is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: สคีมาไม่ครบ')}catch(e){is.push('โลกปัจจุบัน ศูนย์กลางสถานะ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('sv_obj','ข้อมูลโลกปัจจุบันในเซฟเป็นก้อนข้อมูลที่ถูกต้อง',()=>S.mw===undefined||ST.has(),()=>{ST.ensure()},{sys:'state'});
 KS.forEach(k=>MW.rule('sv_'+k,'ค่า '+SCH[k].n+' ในเซฟของโลกปัจจุบัน',()=>{if(!ST.has())return true;if(S.mw[k]===undefined)ST.mig();/* รอบ 207: ช่องที่ยังไม่มีในเซฟเดิม เติมค่าเริ่มต้น ไม่นับเป็นค่าเสีย */return okv(k,S.mw[k])},()=>{if(ST.has())S.mw[k]=fixv(k,S.mw[k])},{sys:'state'}));
 MW.rule('sv_order','เวลาที่มาครั้งแรกต้องไม่หลังเวลาที่มาครั้งล่าสุด',()=>!ST.has()||!(S.mw.first>S.mw.last),()=>{if(ST.has())S.mw.first=S.mw.last},{sys:'state'});
 MW.rule('sv_self','ข้อทดสอบตัวเองของศูนย์กลางสถานะ',()=>ST.selfT().length===0,null,{sys:'state',s:1});
})()}catch(e){console.error('R206 state',e);try{bugLog('รอบ 206','ศูนย์กลางสถานะโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('state','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/worldSystem.js ---- */
/* ===== รอบ 206 ถึง 209 โลกปัจจุบัน ไฟล์ src/modern/systems/worldSystem.js แผนที่ กริด การชน ตัวหาเส้นทาง พื้น ที่อยู่ และที่หมาย (กฎหมวด 31 ข้อ 31.4.4 และ 31.4.5)
   เขต mw1 หมู่บ้านรื่นรมย์ กว้างยาว 601 ช่อง (1 ช่อง = 1 เมตร = 1 ก้าว) มุมตะวันตกเฉียงเหนืออยู่ที่พิกัดโลก 12000,40000 พิกัดบวกทุกจุด
   กริดของเขต (G) เก็บชนิดของทุกช่อง ช่องที่เดินได้: ถนน ทางเท้า ทางม้าลาย สนามหญ้า ลานกรวด ทางเดินในสวน ลานคอนกรีต ที่เหลือเป็นสิ่งกีดขวาง
   ผัง: ถนนเลียบเมือง 4 ช่องทางวิ่งตะวันตกไปตะวันออกกลางเขต (แถว 286 ถึง 309 นับจาก 0) มีเกาะกลางถนน ข้ามได้ที่ทางม้าลาย 3 แห่ง
     ฝั่งเหนือคือหมู่บ้านรื่นรมย์ มีกำแพงล้อม เข้าทางประตูหมู่บ้านหน้าทางม้าลายกลาง ถนนรื่นรมย์เป็นถนนกลาง ซอยรื่นรมย์ 1 ถึง 4 แยกออกสองฝั่ง
     บ้านเดี่ยว ทาวน์เฮาส์ คอนโด และป้อมยาม / ฝั่งใต้คือสวนสาธารณะ (ตะวันตก) ลานประตูมิติ (กลาง) และที่ดินว่าง (ตะวันออก)
   การชน: ฟังก์ชันต้นฉบับ move เรียก MW.blk ก่อนย้ายทุกก้าว (ตรวจช่องข้างหน้าครั้งเดียว ไม่ค้นทั้งตาราง) เดินเฉียงผ่านมุมสิ่งกีดขวางไม่ได้ ยืนอยู่ในสิ่งกีดขวางออกได้เสมอ
   ตัวหาเส้นทาง MW.next (ค้นกว้างบนกริด กฎเดินเฉียงเดียวกับการชน) ใช้กับการเดินอัตโนมัติ จำเส้นทางไว้ เดินออกนอกเส้นทางจึงคิดใหม่
   ตัวตรวจตอนเริ่มค้นจากจุดมาถึงไปทุกช่องที่เดินได้: ทุกที่หมายต้องไปถึงได้ และต้องไม่มีช่องเดินได้ที่ถูกตัดขาด ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const X0=12000,Y0=40000,N=601,ZID='mw1',ZN='ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน';/* รอบ 210: ผู้บงการสั่งเปลี่ยนชื่อ ที่นี่ไม่ใช่หมู่บ้านแล้ว เป็นเมืองใหญ่ กรุงเทพมหานคร เขต mw1 เป็นย่านรื่นรมย์ หมู่บ้านรื่นรมย์ยังเป็นหมู่บ้านจัดสรรในย่านนี้ (กฎ 31.39 31.40) */
 const T={HEDGE:0,ROAD:1,SIDE:2,CROSS:3,GRASS:4,GRAVEL:5,PATH:6,PLAZA:7,WALL:8,FENCE:9,GATE:10,BLDG:11,MEDIAN:12,LOT:13,TREE:14,BARR:15,DOOR:16,FLOOR:17,SDOOR:18,SHELF:19,COOLER:20,COUNTER:21},NT=22;/* รอบ 209: พื้นในร้าน ประตูอัตโนมัติ (เดินผ่านได้) ชั้นวางสินค้า ตู้แช่ เคาน์เตอร์ */
 const WK=new Uint8Array(NT);[T.ROAD,T.SIDE,T.CROSS,T.GRASS,T.GRAVEL,T.PATH,T.PLAZA,T.FLOOR,T.SDOOR].forEach(t=>{WK[t]=1});
 const SF=['','mwr','mws','mwx','mwg','mwv','mwp','mwq'];SF[T.FLOOR]='mwf';SF[T.SDOOR]='mwf';/* รอบ 209: พื้นกระเบื้องในร้านสะดวกซื้อ (ชุดเสียงเท้ากระเบื้อง ชื่อพื้นของตัวเอง) *//* ชื่อพื้นในตาราง FSURF ของชนิดช่องที่เดินได้ (ตามลำดับรหัสชนิด) */
 const TN=['แนวพุ่มไม้','ถนน','ทางเท้า','ทางม้าลาย','สนามหญ้า','ลานกรวด','ทางเดินในสวน','ลานคอนกรีต','กำแพง','รั้ว','ประตูรั้ว','ผนังอาคาร','เกาะกลางถนน','ที่ดินในรั้วบ้าน','ต้นไม้ใหญ่','แผงกั้นถนน','ประตูกระจก','พื้นในร้าน','ประตูกระจกอัตโนมัติ','ชั้นวางสินค้า','ตู้แช่','เคาน์เตอร์'];
 /* ---------- ผัง (พิกัดในเขต นับจาก 0 ถึง 600) ---------- */
 const RD={sn0:286,sn1:289,w0:290,w1:296,m0:297,m1:298,e0:299,e1:305,ss0:306,ss1:309};/* ทางเท้าเหนือ ผิวถนนฝั่งเหนือ (w0 ถึง w1) เกาะกลาง ผิวถนนฝั่งใต้ (e0 ถึง e1) ทางเท้าใต้
   รอบ 207: ประเทศไทยขับรถชิดซ้าย ฝั่งเหนือจึงเป็นช่องทางขาไปตะวันออก ฝั่งใต้เป็นขาไปตะวันตก (รอบ 206 บอกสลับกัน) ชื่อช่อง w e คงไว้เป็นชื่อตำแหน่งเท่านั้น */
 const XW=[[147,152,'ฝั่งตะวันตก'],[297,302,'กลาง'],[447,452,'ฝั่งตะวันออก']];/* ทางม้าลาย */
 const SOI=[30,100,170,240],SX0=10,SX1=590;/* แถวบนสุดของซอย 1 ถึง 4 ซอยละ 10 แถว (ทางเท้า 2 ถนน 6 ทางเท้า 2) จากคอลัมน์ 10 ถึง 590 */
 const CWX=[292,295],CRX=[296,303],CEX=[304,307],CY0=30,EWY=[284,285],GX=[292,307];/* ถนนรื่นรมย์ ทางเท้าตะวันตก ถนน ทางเท้าตะวันออก / กำแพงหมู่บ้านด้านใต้ / ช่องประตูหมู่บ้าน */
 /* แถวบ้าน: รหัส คอลัมน์แรก แถวแรก คอลัมน์สุดท้าย แถวสุดท้าย กว้างต่อหลัง หน้าบ้านหัน (N เหนือ S ใต้) ซอยที่หน้าบ้านติด ชนิด (h บ้านเดี่ยว t ทาวน์เฮาส์) */
 const ROWS=[['N1w',12,2,291,29,20,'S',1,'h'],['N1e',310,2,589,29,20,'S',1,'h'],['A1w',12,40,291,69,20,'N',1,'h'],['A2w',12,70,291,99,20,'S',2,'h'],
  ['B1w',12,110,291,139,20,'N',2,'h'],['B2w',12,140,291,169,20,'S',3,'h'],['B1e',310,110,585,139,6,'N',2,'t'],['B2e',310,140,585,169,6,'S',3,'t'],
  ['C1w',12,180,291,209,20,'N',3,'h'],['C2w',12,210,291,239,20,'S',4,'h'],['C1e',310,180,589,209,20,'N',3,'h'],['C2e',310,210,589,239,20,'S',4,'h'],
  ['D1w',12,250,291,279,20,'N',4,'h'],['D1e',316,250,595,279,20,'N',4,'h']].map(a=>({id:a[0],x0:a[1],y0:a[2],x1:a[3],y1:a[4],w:a[5],f:a[6],soi:a[7],t:a[8],n:Math.floor((a[3]-a[1]+1)/a[5])}));
 {let b=0;ROWS.forEach(r=>{r.base=b;b+=r.n})}
 const unit=(r,i)=>{const x0=r.x0+i*r.w,x1=x0+r.w-1,fy=r.f==='N'?r.y0:r.y1,g=r.t==='t'?[x0+2,x0+3]:[x0+8,x0+11];
  const hb=r.t==='t'?[x0+1,r.f==='N'?r.y0+5:r.y1-20,x0+4,r.f==='N'?r.y0+20:r.y1-5]:[x0+4,r.f==='N'?r.y0+7:r.y1-18,x0+15,r.f==='N'?r.y0+18:r.y1-7];return{i,k:r.base+i,x0,x1,fy,g0:g[0],g1:g[1],hb}};
 const CONDO={b:[420,46,560,88],d:[486,88,493,88],p:[400,89,580,99],n:'คอนโดรื่นรมย์ เรสซิเดนซ์'};
 const GUARD=[308,270,313,281];
 const PZ=[288,310,311,336];/* ลานประตูมิติ */
 const PARK={in:[2,312,285,598],gN:[140,310,159,311],gE:[286,320,287,327],pl:[125,440,175,480],n:'สวนสาธารณะรื่นรมย์'};
 const PATHS=[[148,312,151,348],[30,346,260,348],[30,568,260,570],[30,346,32,570],[258,322,260,570],[261,322,285,325],[33,459,257,461],[149,349,151,567]];
 const TREES=[[60,330],[230,330],[15,330],[15,450],[15,580],[50,370],[80,410],[115,380],[190,375],[225,410],[50,500],[85,530],[120,555],[195,500],[230,535],[275,360],[275,480],[275,580],[100,585],[200,585]];
 const LOTA={in:[314,312,598,598],gW:[312,320,313,327],gN:[446,310,453,311],n:'ที่ดินว่างรอขาย'};
 /* รอบ 209: ร้านสะดวกซื้อรื่นรมย์ ตัวอาคารจริงเดินเข้าได้ อยู่มุมตะวันตกเฉียงเหนือของที่ดินว่าง หน้าร้านติดทางเท้าฝั่งใต้ของถนนเลียบเมือง เปิด 24 ชั่วโมง
    plot แปลงของร้าน (มีรั้วกั้นจากที่ดินว่าง) fc ลานหน้าร้าน b ตัวอาคาร in พื้นในร้าน door ประตูกระจกอัตโนมัติ (ผนังด้านเหนือ) cnt เคาน์เตอร์คิดเงิน (หลังเคาน์เตอร์เป็นที่ยืนพนักงาน)
    sh ชั้นวางสินค้า 3 แถว cool ตู้แช่ติดผนังตะวันออก hot โต๊ะเตาอุ่นอาหารและน้ำร้อนติดผนังตะวันตก staff ที่ยืนพนักงานหลังเคาน์เตอร์ */
 const STO={plot:[324,310,377,343],fc:[326,310,375,313],b:[326,314,375,341],in:[327,315,374,340],door:[349,314,352,314],cnt:[331,318,341,319],sh:[[345,322,366,323],[345,328,366,329],[345,334,366,335]],cool:[373,316,374,339],hot:[327,331,328,336],staff:[327,315,341,317],n:'ร้านสะดวกซื้อรื่นรมย์'};
 /* รอบ 209: ทางเดินรอบสวน 4 มุม (นับรอบเดินออกกำลังกาย เรียงตามเข็มนาฬิกา) ม้านั่ง และลานออกกำลังกาย */
 const LOOP=[[31,347],[259,347],[259,569],[31,569]];
 const PORTAL=[300,323],ARR=[300,326];/* ประตูมิติกลับหมู่บ้าน และจุดมาถึง (หน้าประตูมิติทางใต้ 3 ก้าว) */
 /* รอบ 207: ช่องจราจรสำหรับเสียงรถวิ่ง (ผู้บงการ: เสียงรถต้องวิ่งอยู่บนถนน) [รหัส จุดเริ่ม จุดจบตามทิศที่รถวิ่ง ชนิด] พิกัดในเขต เส้นกลางของช่องทาง ขับชิดซ้าย
    main ถนนเลียบเมือง (รถมาก เร็ว) / soi ซอยรื่นรมย์ 1 ถึง 4 / vil ถนนรื่นรมย์ ถนนกลางหมู่บ้านแนวเหนือใต้ (ขึ้นเหนือวิ่งฝั่งตะวันตก ลงใต้วิ่งฝั่งตะวันออก) */
 const LANES=[['mainE',[2,RD.w0+3],[598,RD.w0+3],'main'],['mainW',[598,RD.e0+3],[2,RD.e0+3],'main']]
  .concat(...SOI.map((t,i)=>[['soi'+(i+1)+'E',[SX0,t+3],[SX1,t+3],'soi'],['soi'+(i+1)+'W',[SX1,t+6],[SX0,t+6],'soi']]))
  .concat([['vilN',[CRX[0]+1.5,EWY[1]],[CRX[0]+1.5,CY0],'vil'],['vilS',[CRX[1]-1.5,CY0],[CRX[1]-1.5,EWY[1]],'vil']]);
 /* ---------- สร้างกริด ---------- */
 const build=()=>{const G=new Uint8Array(N*N);const R=(x0,y0,x1,y1,t,only)=>{x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(N-1,x1);y1=Math.min(N-1,y1);for(let y=y0;y<=y1;y++){const b=y*N;for(let x=x0;x<=x1;x++){if(only!==undefined&&G[b+x]!==only)continue;G[b+x]=t}}};
  R(2,RD.sn0,598,RD.sn1,T.SIDE);R(2,RD.ss0,598,RD.ss1,T.SIDE);R(2,RD.w0,598,RD.w1,T.ROAD);R(2,RD.e0,598,RD.e1,T.ROAD);R(2,RD.m0,598,RD.m1,T.MEDIAN);
  XW.forEach(c=>R(c[0],RD.w0,c[1],RD.e1,T.CROSS));
  SOI.forEach(t=>{R(SX0,t,SX1,t+1,T.SIDE);R(SX0,t+8,SX1,t+9,T.SIDE)});R(CWX[0],CY0,CWX[1],EWY[1],T.SIDE);R(CEX[0],CY0,CEX[1],EWY[1],T.SIDE);/* ทางเท้าก่อน ถนนทับทีหลัง สี่แยกจึงเป็นถนน */
  SOI.forEach(t=>R(SX0,t+2,SX1,t+7,T.ROAD));R(CRX[0],CY0,CRX[1],EWY[1],T.ROAD);
  R(2,EWY[0],GX[0]-1,EWY[1],T.WALL);R(GX[1]+1,EWY[0],598,EWY[1],T.WALL);
  ROWS.forEach(r=>{for(let i=0;i<r.n;i++){const u=unit(r,i);R(u.x0,r.y0,u.x1,r.y1,T.LOT);R(u.x0,r.y0,u.x1,r.y0,T.FENCE);R(u.x0,r.y1,u.x1,r.y1,T.FENCE);R(u.x0,r.y0,u.x0,r.y1,T.FENCE);R(u.x1,r.y0,u.x1,r.y1,T.FENCE);R(u.hb[0],u.hb[1],u.hb[2],u.hb[3],T.BLDG);R(u.g0,u.fy,u.g1,u.fy,T.GATE)}});
  R(...CONDO.b,T.BLDG);R(...CONDO.d,T.DOOR);R(...CONDO.p,T.PLAZA);R(...GUARD,T.BLDG);
  R(...PZ,T.PLAZA);
  R(2,310,287,311,T.FENCE);R(286,310,287,598,T.FENCE);R(...PARK.in,T.GRASS);R(...PARK.gN,T.PATH);R(...PARK.gE,T.PATH);PATHS.forEach(a=>R(...a,T.PATH));R(...PARK.pl,T.PLAZA);
  TREES.forEach(p=>R(p[0],p[1],p[0]+1,p[1]+1,T.TREE,T.GRASS));
  R(312,310,598,311,T.FENCE);R(312,310,313,598,T.FENCE);R(...LOTA.in,T.GRAVEL);R(...LOTA.gW,T.GRAVEL);R(...LOTA.gN,T.GRAVEL);
  /* รอบ 209: ร้านสะดวกซื้อ รั้วแปลงก่อน แล้วลานหน้าร้าน ตัวอาคาร พื้นในร้าน ประตู เคาน์เตอร์ ชั้นวาง ตู้แช่ */
  {const P=STO.plot;R(P[0],P[1],P[0]+1,P[3],T.FENCE);R(P[2]-1,P[1],P[2],P[3],T.FENCE);R(P[0],P[3]-1,P[2],P[3],T.FENCE);R(...STO.fc,T.PLAZA);R(...STO.b,T.BLDG);R(...STO.in,T.FLOOR);R(...STO.door,T.SDOOR);R(...STO.cnt,T.COUNTER);STO.sh.forEach(a=>R(...a,T.SHELF));R(...STO.cool,T.COOLER);R(...STO.hot,T.COUNTER)}
  R(0,0,600,1,T.WALL);R(0,599,600,600,T.WALL);R(0,0,1,600,T.WALL);R(599,0,600,600,T.WALL);R(0,RD.sn0,1,RD.ss1,T.BARR);R(599,RD.sn0,600,RD.ss1,T.BARR);
  return G};
 const G=build();
 const fnv=a=>{let h=2166136261>>>0;for(let i=0;i<a.length;i+=3){h^=a[i];h=Math.imul(h,16777619)>>>0}return h};
 const SUM=fnv(G);let WALKN=0;for(let i=0;i<G.length;i++)if(WK[G[i]])WALKN++;
 const W9={n:0,fail:0,bfs:0,ms:0,sumT:0,sumOk:1};
 /* ---------- ช่วยอ่านกริด ---------- */
 const loc=(x,y)=>{const l=x-X0,t=y-Y0;return(l>=0&&t>=0&&l<N&&t<N)?[l,t]:null};
 const tileL=(l,t)=>(l>=0&&t>=0&&l<N&&t<N)?G[t*N+l]:T.WALL;
 const tileAt=(x,y)=>{const p=loc(x,y);return p?G[p[1]*N+p[0]]:-1};
 const dirTo=(dx,dy)=>{const i=((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;return DN[i]};
 const nearOf=(l,t,L)=>{let b=null,bd=1e9;L.forEach(p=>{const d=Math.hypot(p[0]-l,p[1]-t);if(d<bd){bd=d;b=p}});return b?'ทาง'+dirTo(b[0]-l,b[1]-t)+' ห่างประมาณ '+Math.max(1,Math.round(bd))+' ก้าว':''};
 const rowAt=(l,t)=>ROWS.find(r=>l>=r.x0&&l<=r.x1&&t>=r.y0&&t<=r.y1)||null;
 const plotAt=(l,t)=>{const r=rowAt(l,t);if(!r)return null;const i=Math.floor((l-r.x0)/r.w);return i<r.n?{r,u:unit(r,i)}:null};
 const hLab=k=>{try{const H=MW.sys.house;return H&&H.label?H.label(k):'บ้านลำดับที่ '+(k+1)}catch(e){return 'บ้าน'}};
 const soiOf=t=>{for(let i=0;i<4;i++){if(t>=SOI[i]&&t<=SOI[i]+9)return i+1}return 0};
 /* บ้านที่หน้าบ้านติดช่องนี้ (ทางเท้าหรือถนนในซอย) ครึ่งบนของซอยดูบ้านฝั่งเหนือ ครึ่งล่างดูบ้านฝั่งใต้ */
 const frontOf=(l,t)=>{const s=soiOf(t);if(!s)return null;const top=SOI[s-1],north=t<=top+4;const r=ROWS.find(q=>q.soi===s&&(north?(q.f==='S'&&q.y1===top-1):(q.f==='N'&&q.y0===top+10))&&l>=q.x0&&l<=q.x1);if(!r)return null;const i=Math.floor((l-r.x0)/r.w);return i<r.n?{r,u:unit(r,i)}:null};
 const inR=(l,t,a)=>l>=a[0]&&l<=a[2]&&t>=a[1]&&t<=a[3];
 /* ---------- ชื่อสิ่งที่ชน ---------- */
 const bumpTxt=(l,t,k,fl,ft)=>{try{const fo=Number.isFinite(fl)&&Number.isFinite(ft);/* fl ft = ช่องที่ยืน ไม่ส่งมาก็ได้ */
   if(k===T.BARR)return 'ชนแผงกั้นถนน ถนนเลียบเมืองช่วงต่อจากนี้ยังไม่เปิด';
   if(k===T.WALL){if(l<=1||l>=599||t<=1||t>=599)return 'ชนกำแพงสุดเขตย่านรื่นรมย์ ไปต่อไม่ได้';return 'ชนกำแพงหมู่บ้านรื่นรมย์ ประตูหมู่บ้านอยู่'+nearOf(l,t,[[299.5,284.5]])}
   if(k===T.MEDIAN){if(fo&&G[ft*N+fl]===T.CROSS)return 'ชนขอบเกาะกลางถนน เจ้ายืนอยู่บนทางม้าลายแล้ว เดินตรงขึ้นเหนือหรือลงใต้ตามทางม้าลายเพื่อข้ามถนน';/* บทเรียนรอบ 206: ยืนบนทางม้าลายแล้วก้าวข้างไปชนเกาะกลาง เดิมบอกให้ไปหาทางม้าลายที่อยู่ใต้เท้า */
    return 'ชนขอบเกาะกลางถนน ข้ามถนนได้ที่ทางม้าลาย ทางม้าลายที่ใกล้ที่สุดอยู่'+nearOf(l,t,XW.map(c=>[(c[0]+c[1])/2,t]))}
   if(k===T.SHELF)return 'ชนชั้นวางสินค้า เดินอ้อมไปตามช่องทางเดินระหว่างชั้น';
   if(k===T.COOLER)return 'ชนตู้แช่เครื่องดื่มและอาหาร';
   if(k===T.COUNTER)return inR(l,t,STO.hot)?'ชนโต๊ะเตาอุ่นอาหารและเครื่องทำน้ำร้อน':'ชนเคาน์เตอร์คิดเงิน';
   if(k===T.FENCE&&inR(l,t,STO.plot))return 'ชนรั้วข้าง'+STO.n;
   if(k===T.BLDG&&inR(l,t,STO.b))return 'ชนผนังกระจก'+STO.n+' ประตูอัตโนมัติอยู่'+nearOf(l,t,[[350.5,314]]);
   if(k===T.FENCE||k===T.GATE||k===T.LOT){const p=plotAt(l,t);if(p){const nm=hLab(p.u.k);if(k===T.GATE)return 'ประตูรั้ว'+nm+' ปิดล็อกอยู่ ยังเข้าไม่ได้';return 'ชนรั้ว'+nm}
    if(t>=310&&l<=287)return 'ชนรั้วเหล็กสวนสาธารณะรื่นรมย์ ทางเข้าสวนอยู่'+nearOf(l,t,[[149.5,310.5],[286.5,323.5]]);
    if(t>=310&&l>=312)return 'ชนรั้วลวดหนามที่ดินว่าง ทางเข้าอยู่'+nearOf(l,t,[[312.5,323.5],[449.5,310.5]]);return 'ชนรั้ว'}
   if(k===T.DOOR)return 'ประตูกระจกล็อบบี้'+CONDO.n+' ล็อกอยู่ ยังไม่เปิดให้เข้า';
   if(k===T.BLDG){if(inR(l,t,CONDO.b))return 'ชนผนังกระจก'+CONDO.n+' ประตูล็อบบี้อยู่'+nearOf(l,t,[[489.5,89]]);if(inR(l,t,GUARD))return 'ชนผนังป้อมยามหมู่บ้านรื่นรมย์';const p=plotAt(l,t);return 'ชนผนัง'+(p?hLab(p.u.k):'อาคาร')}
   if(k===T.TREE)return 'ชนต้นไม้ใหญ่ในสวน เดินอ้อมไป';
   /* แนวพุ่มไม้: บอกตามช่องที่ยืน (fl ft ไม่ส่งมาก็ได้) ตรงที่เป็นทางตันบอกทางกลับ (บทเรียนรอบ 206: เดิมบอก "เดินอ้อมไป" ทุกที่ แต่ท้ายลานประตูมิติ สุดซอย หัวถนนรื่นรมย์ และริมลานคอนโดไม่มีทางอ้อม) */
   if(fo&&inR(fl,ft,PZ)&&t>ft)return 'ชนแนวพุ่มไม้ท้ายลานประตูมิติ ทางใต้ไปต่อไม่ได้ ถนนเลียบเมืองอยู่'+nearOf(fl,ft,[[fl,RD.ss1]]);
   if(fo&&soiOf(ft)&&(l<SX0||l>SX1))return 'สุดซอยรื่นรมย์ '+soiOf(ft)+' ทางตัน ถนนรื่นรมย์อยู่'+nearOf(fl,ft,[[299.5,ft]]);
   if(fo&&t<CY0&&l>=CWX[0]&&l<=CEX[1])return 'สุดถนนรื่นรมย์ทางเหนือ ทางตัน ซอยรื่นรมย์ 1 แยกไปได้ทั้งทางทิศตะวันตกและทางทิศตะวันออก';
   if(fo&&inR(fl,ft,CONDO.p))return 'ชนแนวพุ่มไม้ริมลานหน้าล็อบบี้'+CONDO.n+' ทางออกไปซอยรื่นรมย์ 2 อยู่ทางทิศใต้';
   return 'ชนแนวพุ่มไม้ เดินผ่านไม่ได้ เดินต่อไปตามทาง'}catch(e){MW.er('world','ชื่อสิ่งที่ชน',e);return 'ชนสิ่งกีดขวาง'}};
 /* ---------- การชน (เรียกจาก move ก่อนย้ายทุกก้าว และจากการเดินอัตโนมัติ) คืนข้อความเมื่อเดินไม่ได้ คืนค่าว่างเมื่อเดินได้ ---------- */
 const blk=(nx,ny,fx,fy)=>{try{const p=loc(nx,ny);if(!p)return '';const z=zoneAt(nx,ny);if(!z||!z.mw)return '';const l=p[0],t=p[1],k=G[t*N+l];
   const f=loc(fx,fy);if(f&&!WK[G[f[1]*N+f[0]]])return '';/* ยืนอยู่ในสิ่งกีดขวาง (เซฟเก่าหรือพิกัดผิด) ออกได้เสมอ กันติดถาวร */
   if(!WK[k])return bumpTxt(l,t,k,f?f[0]:NaN,f?f[1]:NaN);
   if(f&&l!==f[0]&&t!==f[1]){const a=G[f[1]*N+l],b=G[t*N+f[0]];if(!WK[a]||!WK[b])return 'ทางแคบ เดินเฉียงผ่านมุม'+TN[!WK[a]?a:b]+'ไม่ได้ เดินตรงก่อน'}
   return ''}catch(e){MW.er('world','ตรวจการชน',e);return ''}};
 /* ---------- ตัวหาเส้นทาง (ค้นกว้างบนกริดทั้งเขต) ---------- */
 const DIR=new Uint8Array(N*N);let QQ=null;
 /* ช่องทางรถของถนนเลียบเมือง (ไม่รวมทางม้าลาย) เดินอัตโนมัติไม่เดินบนช่องนี้ ข้ามถนนบนทางม้าลายเท่านั้น (บทเรียนรอบ 206: เดิมตัดมุมลงช่องทางรถข้างทางม้าลาย) */
 const lane=c=>{const t=(c-c%N)/N;return G[c]===T.ROAD&&t>=RD.w0&&t<=RD.e1};
 const bfs=(si,isT,av)=>{const t0=Date.now();DIR.fill(0);if(!QQ)QQ=new Int32Array(WALKN+16);let h=0,tl=0;QQ[tl++]=si;DIR[si]=9;let hit=-1;
  while(h<tl){const c=QQ[h++];if(isT(c)){hit=c;break}const cx=c%N,cy=(c-cx)/N;
   for(let d=0;d<8;d++){const nx=cx+DX[d],ny=cy+DY[d];if(nx<0||ny<0||nx>=N||ny>=N)continue;const ni=ny*N+nx;if(DIR[ni]||!WK[G[ni]]||(av&&lane(ni)))continue;
    if(DX[d]&&DY[d]&&(!WK[G[cy*N+nx]]||!WK[G[ny*N+cx]]))continue;DIR[ni]=d+1;if(tl<QQ.length)QQ[tl++]=ni}}
  W9.bfs++;W9.ms=Date.now()-t0;return{hit,seen:tl}};
 const back=(si,e)=>{const P=[];let c=e,g=0;while(c!==si&&g++<N*N){const d=DIR[c]-1;if(d<0||d>7)return null;P.push(d);c=c-(DY[d]*N+DX[d])}P.reverse();return P};
 /* หาเส้นทางที่ไม่เหยียบช่องทางรถก่อน ไม่พบ (หรือเริ่มหรือจบบนช่องทางรถ) จึงใช้ทุกช่องที่เดินได้ */
 const path=(sl,st,gl,gt)=>{const si=st*N+sl,gi=gt*N+gl,gw=WK[G[gi]],isT=c=>gw?c===gi:(Math.max(Math.abs(c%N-gl),Math.abs(Math.floor(c/N)-gt))<=1&&c!==si);const av=!lane(si)&&!(gw&&lane(gi));let r=av?bfs(si,isT,1):null;if(!r||r.hit<0)r=bfs(si,isT,0);return r.hit<0?null:back(si,r.hit)};
 const next=g=>{try{if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y)||!MW.zone(S.x,S.y))return null;const gp=loc(g.x,g.y),sp=loc(S.x,S.y);if(!gp||!sp)return null;
   const gk=gp[0]+','+gp[1],pk=sp[0]+','+sp[1];
   if(Array.isArray(g.mwP)&&g.mwG===gk&&g.mwK===pk&&g.mwP.length){const d=g.mwP[0];if(!blk(S.x+DX[d],S.y+DY[d],S.x,S.y)){g.mwP.shift();g.mwK=(sp[0]+DX[d])+','+(sp[1]+DY[d]);return[DX[d],DY[d]]}}
   const P=path(sp[0],sp[1],gp[0],gp[1]);g.mwG=gk;if(!P){g.mwP=null;W9.fail++;return null}g.mwP=P;if(!P.length)return null;const d=P.shift();g.mwK=(sp[0]+DX[d])+','+(sp[1]+DY[d]);W9.n++;return[DX[d],DY[d]]}catch(e){MW.er('world','หาเส้นทาง',e);return null}};
 /* ---------- พื้นใต้เท้า (เรียกจากฟังก์ชันต้นฉบับ surfAt) ---------- */
 const surf=(x,y)=>{try{const p=loc(x,y);if(!p)return '';const k=G[p[1]*N+p[0]];return WK[k]?SF[k]:'mws'}catch(e){return ''}};
 /* ---------- ที่อยู่ (เรียกจากฟังก์ชันต้นฉบับ whereTxt ใช้ตอนกด R) ---------- */
 const where=(x,y)=>{try{const p=loc(x,y);if(!p)return '';const l=p[0],t=p[1],k=G[t*N+l];let d='';
   if(t>=RD.sn0&&t<=RD.ss1){if(k===T.CROSS){const c=XW.find(q=>l>=q[0]&&l<=q[1]);d='บนทางม้าลาย'+(c?c[2]:'')+' ข้ามถนนเลียบเมือง'}
    else if(t<=RD.sn1)d='ทางเท้าฝั่งเหนือของถนนเลียบเมือง'+(l>=GX[0]&&l<=GX[1]?' หน้าประตูหมู่บ้านรื่นรมย์':' ริมกำแพงหมู่บ้านรื่นรมย์');
    else if(t>=RD.ss0)d='ทางเท้าฝั่งใต้ของถนนเลียบเมือง'+(l<=287?' ริมรั้วสวนสาธารณะ':l<=311?' หน้าลานประตูมิติ':' ริมรั้วที่ดินว่าง');
    else d='กลางถนนเลียบเมือง ช่องทางขาไป'+(t<=RD.w1?'ทางตะวันออก':'ทางตะวันตก')+' ระวังรถ'}/* รอบ 207: ชิดซ้ายแบบประเทศไทย */
   else if(t>=EWY[0]&&t<=EWY[1])d='ประตูหมู่บ้านรื่นรมย์';
   else if(t<EWY[0]){const s=soiOf(t),cen=l>=CWX[0]&&l<=CEX[1];
    if(inR(l,t,CONDO.p))d='ลานหน้าล็อบบี้'+CONDO.n;
    else if(s&&cen)d='สี่แยกถนนรื่นรมย์กับซอยรื่นรมย์ '+s;
    else if(s){const top=SOI[s-1],fr=frontOf(l,t);d=(k===T.ROAD?'ถนนในซอยรื่นรมย์ '+s:'ทางเท้าซอยรื่นรมย์ '+s+(t<=top+4?' ฝั่งเหนือ':' ฝั่งใต้'))+(fr?' หน้า'+hLab(fr.u.k):'')}
    else if(cen){let a=0;for(let i=0;i<4;i++)if(t>SOI[i]+9)a=i+1;d='ถนนรื่นรมย์ ถนนกลางหมู่บ้าน'+(l<=CWX[1]?' ทางเท้าฝั่งตะวันตก':l>=CEX[0]?' ทางเท้าฝั่งตะวันออก':'')+(a>=4?' ระหว่างซอยรื่นรมย์ 4 กับประตูหมู่บ้าน':' ระหว่างซอยรื่นรมย์ '+a+' กับซอย '+(a+1))}
    else d='ในหมู่บ้านรื่นรมย์'}
   else if(inR(l,t,PZ))d='ลานประตูมิติ ริมถนนเลียบเมืองฝั่งใต้';
   else if(inR(l,t,STO.fc))d='ลานหน้า'+STO.n+' ริมถนนเลียบเมืองฝั่งใต้ ประตูอัตโนมัติอยู่ทางทิศใต้';
   else if(inR(l,t,STO.b)){const a=STO.sh.findIndex(q=>t>q[3]&&t<=q[3]+4&&l>=q[0]-1&&l<=q[2]+1);
    d=STO.n+' ด้านใน'+(k===T.SDOOR?' ตรงประตูกระจกอัตโนมัติ':inR(l,t,STO.staff)?' หลังเคาน์เตอร์ ที่ยืนของพนักงาน':(t>=320&&t<=321&&l<=343)?' หน้าเคาน์เตอร์คิดเงิน':l>=367?' ทางเดินหน้าตู้แช่':l<=330&&t>=329?' มุมเตาอุ่นอาหารและน้ำร้อน':(t>=324&&t<=327&&l>=344)?' ทางเดินระหว่างชั้นวางสินค้าแถวที่ 1 กับ 2':a>=1?' ทางเดินระหว่างชั้นวางสินค้าแถวที่ '+(a+1)+(a<2?' กับ '+(a+2):' กับผนังหลังร้าน'):' ทางเดินในร้าน')}
   else if(l<=287)d=PARK.n+(k===T.PLAZA?' ลานกลางสวน':k===T.PATH?' บนทางเดินในสวน':' บนสนามหญ้า');
   else if(l>=312)d=LOTA.n;
   return d?'อยู่ที่'+d+' '+ZN:''}catch(e){MW.er('world','บอกที่อยู่',e);return ''}};
 /* ---------- เขต และจุดในโลก ---------- */
 const ZO={id:ZID,n:ZN,r:[X0,Y0,X0+N-1,Y0+N-1],b:0,safe:1,min:0,mw:1};
 const zPut=()=>{const z=Z.find(q=>q.id===ZID);if(!z){Z.push(ZO);return 1}let f=0;if(z.mw!==1){z.mw=1;f++}if(z.safe!==1){z.safe=1;f++}if(z.b!==0){z.b=0;f++}if(z.min!==0){z.min=0;f++}return f};
 const PT=[];const pt=(n,l,t,ty)=>{const w={z:ZID,n,x:X0+l,y:Y0+t,mw:1};if(ty){w.npc=ty;w.fk=1;w.obj=1}PT.push(w);return w};/* fk = เดินผ่านได้ (เป็นสิ่งของบนลาน ไม่ใช่คนยืนขวาง) obj = สิ่งของ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ */
 pt('ประตูมิติกลับหมู่บ้านลำธารใส (กด Enter)',PORTAL[0],PORTAL[1],'mwgc');
 pt('ป้ายแผนที่ย่านรื่นรมย์ (กด Enter ฟังว่าย่านนี้มีอะไร)',306,327,'mwsign');
 pt('ป้ายประกาศขายที่ดินว่าง (กด Enter อ่าน)',449,314,'mwlot');
 /* รอบ 207: เอาโต๊ะแลกเงินตราโลกผู้ฝึกตนออก (ผู้บงการสั่ง 6 ธ.ค. 2569 โลกมนุษย์ไม่มีของที่เกี่ยวกับเทพเซียน ไม่มีตู้หรือโต๊ะแลกเงิน) ตัวตรวจรอบ 100 ไม่นับเขตของโลกมนุษย์แล้ว */
 pt('ทางม้าลายฝั่งตะวันตก ข้ามถนนเลียบเมืองไปสวนสาธารณะ',149,288);
 pt('ทางม้าลายกลาง หน้าประตูหมู่บ้านรื่นรมย์',299,288);
 pt('ทางม้าลายฝั่งตะวันออก ข้ามถนนเลียบเมืองไปที่ดินว่าง',449,288);
 pt('ประตูหมู่บ้านรื่นรมย์และป้อมยาม',306,282);
 SOI.forEach((s,i)=>pt('ปากซอยรื่นรมย์ '+(i+1),290,s+9));
 pt('แถวทาวน์เฮาส์ ซอยรื่นรมย์ 2',450,109);
 pt('ลานหน้าล็อบบี้'+CONDO.n,490,93);
 pt('ทางเข้าสวนสาธารณะรื่นรมย์ ฝั่งถนน',149,312);
 pt('ลานกลางสวนสาธารณะรื่นรมย์',150,455);
 pt('ที่ดินว่างรอขาย ลานกรวด',455,420);
 /* รอบ 209: ร้านสะดวกซื้อ งาน และการออกกำลังกาย (ชนิดจุดลงท้ายด้วยชื่อระบบเจ้าของ: ร้าน งาน ชีวิตประจำวัน) จุดที่กด Enter ได้ห่างกันอย่างน้อย 3.2 ก้าว */
 pt('ลานหน้า'+STO.n+' ประตูอัตโนมัติอยู่ทางทิศใต้',350,312);
 pt('เคาน์เตอร์คิดเงิน '+STO.n+' (กด Enter จ่ายเงิน)',336,320,'mwcash');
 pt('ตู้แช่เครื่องดื่ม (กด Enter เลือกเครื่องดื่ม)',371,324,'mwcool');
 pt('ตู้แช่ข้าวกล่องพร้อมทาน (กด Enter เลือก)',371,334,'mwmeal');
 pt('ชั้นขนมปัง ขนม ผลไม้ และบะหมี่ถ้วย (กด Enter เลือก)',355,325,'mwshelf');
 pt('มุมน้ำร้อนสำหรับบะหมี่ถ้วย (กด Enter)',329,333,'mwhot');
 pt('ป้ายรับสมัครงานและจุดรับงานส่งของ (กด Enter)',346,316,'mwjob');
 pt('หลังเคาน์เตอร์ ที่ยืนพนักงานแคชเชียร์ (กด Enter)',336,316,'mwstaff');
 pt('ป้ายรับคนเก็บขยะ หน้าทางเข้าสวนสาธารณะ (กด Enter)',153,318,'mwpark');
 pt('ทางเดินรอบสวน จุดเริ่มเดินออกกำลังกาย (กด Enter ฟังวิธี)',146,347,'mwlap');
 pt('ม้านั่งในสวน ริมลานกลางสวน (กด Enter นั่งพัก)',130,445,'mwbench');
 [['ตะวันตกเฉียงเหนือ',0],['ตะวันออกเฉียงเหนือ',1],['ตะวันออกเฉียงใต้',2],['ตะวันตกเฉียงใต้',3]].forEach(c=>pt('ทางเดินรอบสวน มุม'+c[0],LOOP[c[1]][0],LOOP[c[1]][1]));
 pt('ลานออกกำลังกายในสวน (กด Enter เลือกท่า)',170,475,'mwfit');
 /* พื้นตั้งต้นของเขต (ตัวตรวจพื้นของรอบ 15 ต้องการชื่อพื้นของทุกเขต) ช่องจริงใช้พื้นตามกริดผ่าน surfAt */
 const fzPut=()=>{try{const F=window.__FZ77=window.__FZ77||{};if(F[ZID]!=='mws'){F[ZID]='mws';return 1}}catch(e){}return 0};
 const PTP=PT.map(w=>[w.x,w.y,w.z,w.n]);/* สำเนาตำแหน่งตอนเริ่ม ให้ตัวซ่อมคืนค่า */
 const ptPut=()=>{let f=0;PT.forEach((w,i)=>{if(!W.includes(w)){W.push(w);f++}const q=PTP[i];if(w.x!==q[0]||w.y!==q[1]||w.z!==q[2]||w.n!==q[3]){w.x=q[0];w.y=q[1];w.z=q[2];w.n=q[3];f++}});return f};
 /* ---------- ค้นทั่วทั้งเขตจากจุดมาถึง (ตัวตรวจตอนเริ่ม) ---------- */
 const reach=()=>{const si=ARR[1]*N+ARR[0];const r=bfs(si,()=>false);const no=PT.filter(w=>{const p=loc(w.x,w.y);return !p||!DIR[p[1]*N+p[0]]}).map(w=>w.n);return{seen:r.seen,walk:WALKN,pocket:WALKN-r.seen,no,ms:W9.ms}};
 /* ยืนในสิ่งกีดขวาง: หาช่องเดินได้ที่ใกล้ที่สุด */
 const unstick=()=>{const sp=loc(S.x,S.y);if(!sp)return false;const si=sp[1]*N+sp[0];if(WK[G[si]])return false;let best=-1,bd=1e9;for(let r=1;r<=12&&best<0;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const l=sp[0]+dx,t=sp[1]+dy;if(l<0||t<0||l>=N||t>=N||!WK[G[t*N+l]])continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=t*N+l}}}
  if(best<0){const r=bfs(si,c=>!!WK[G[c]]&&c!==si);best=r.hit}if(best<0)return false;posAllow();S.x=X0+best%N;S.y=Y0+Math.floor(best/N);posNote();walk=false;try{say('เจ้ายืนติดอยู่ในสิ่งกีดขวาง ย้ายออกมายืนที่ทางเดินใกล้ที่สุดแล้ว')}catch(e){}return true};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;/* กฎหมวด 31 ข้อ 31.7 ข้อ 5 */
 /* รอบ 207: ทุกจุดตลอดช่องจราจร (ทีละ 1 ช่อง) ต้องเป็นผิวถนนหรือทางม้าลาย คืนรายชื่อช่องจราจรที่มีจุดหลุดถนน */
 const laneOk=()=>LANES.filter(L=>{const a=L[1],b=L[2],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let i=0;i<=n;i++){const l=Math.round(a[0]+(b[0]-a[0])*i/n),t=Math.round(a[1]+(b[1]-a[1])*i/n),k=tileL(l,t);if(k!==T.ROAD&&k!==T.CROSS)return true}return false}).map(L=>L[0]);
 let sumT=0;
 MW.reg('world',{X0,Y0,N,ZID,ZN,T,G,WK,SF,TN,RD,XW,SOI,ROWS,unit,LANES,laneOk,CONDO,GUARD,PZ,PARK,LOTA,STO,LOOP,inR,PORTAL,ARR,PT,W9,SUM,WALKN,
  blk,next,path,lane,surf,where,tileAt,tileL,plotAt,frontOf,rowAt,bumpTxt,reach,unstick,loc,build,zPut,ptPut,dirTo,
  init:()=>{zPut();ptPut();fzPut();MW.blk=blk;MW.next=next;MW.surf=surf;MW.where=where},
  enter:()=>{try{if(goal&&goal.mwP)goal.mwP=null}catch(e){}},
  leave:()=>{try{if(goal&&goal.mwP)goal.mwP=null}catch(e){}},
  dgh:is=>{try{const r=reach();if(r.no.length)is.push('โลกปัจจุบัน แผนที่: ที่หมายที่เดินไปไม่ถึงจากจุดมาถึง '+r.no.join(' / '));if(r.pocket)is.push('โลกปัจจุบัน แผนที่: มีช่องที่เดินได้แต่ถูกตัดขาดจากจุดมาถึง '+r.pocket+' ช่อง')}catch(e){is.push('โลกปัจจุบัน แผนที่: ตัวค้นเส้นทางตอนเริ่มพัง '+e.message)}}});
 MW.rule('w_zone','เขตหมู่บ้านรื่นรมย์อยู่ในตารางเขต ป้ายเขตปลอดภัยและป้ายโลกปัจจุบันครบ',()=>{const z=Z.find(q=>q.id===ZID);return !!z&&z.mw===1&&z.safe===1&&z.b===0&&z.min===0&&Array.isArray(z.r)&&z.r.length===4&&z.r.every((v,i)=>v===ZO.r[i])},()=>{zPut()},{sys:'world'});
 MW.rule('w_fz','พื้นตั้งต้นของเขตหมู่บ้านรื่นรมย์',()=>!!window.__FZ77&&window.__FZ77[ZID]==='mws',()=>{fzPut()},{sys:'world'});
 MW.rule('w_api','ช่องการชน ตัวหาเส้นทาง พื้น และที่อยู่ ชี้มาที่ระบบแผนที่',()=>MW.blk===blk&&MW.next===next&&MW.surf===surf&&MW.where===where,()=>{MW.blk=blk;MW.next=next;MW.surf=surf;MW.where=where},{sys:'world'});
 MW.rule('w_grid','กริดของหมู่บ้านรื่นรมย์ไม่เปลี่ยนระหว่างเล่น',()=>{const n=Date.now();if(n-sumT>30000){sumT=n;W9.sumOk=fnv(G)===SUM?1:0}return W9.sumOk===1},()=>{G.set(build());W9.sumOk=fnv(G)===SUM?1:0;sumT=Date.now()},{sys:'world'});
 MW.rule('w_pt','จุดในโลกของหมู่บ้านรื่นรมย์อยู่ครบและอยู่ที่เดิม',()=>PT.every((w,i)=>w.x===PTP[i][0]&&w.y===PTP[i][1]&&w.z===PTP[i][2]&&w.n===PTP[i][3]&&W.includes(w)),()=>{ptPut()},{sys:'world'});
 MW.rule('w_pos','ผู้เล่นยืนบนช่องที่เดินได้ในโลกปัจจุบัน',()=>{const sp=loc(S.x,S.y);return !sp||!MW.zone(S.x,S.y)||!!WK[G[sp[1]*N+sp[0]]]},()=>{unstick()},{sys:'world',g:3000});
 MW.rule('w_size','เขตกว้างยาวไม่ต่ำกว่า 500 ช่อง พิกัดบวกทุกจุด',()=>N>=500&&X0>=0&&Y0>=0&&ZO.r.every(v=>v>=0),null,{sys:'world',s:1});
 MW.rule('w_dest','ที่หมายทุกจุดอยู่บนช่องที่เดินได้ ไม่อยู่ในตัวอาคาร ชื่อถูกต้อง',()=>PT.every(w=>{const p=loc(w.x,w.y);return !!p&&!!WK[G[p[1]*N+p[0]]]&&typeof w.n==='string'&&w.n.trim().length>0&&!BAD.test(w.n)}),null,{sys:'world',s:1});
 MW.rule('w_npcgap','จุดที่คุยได้ไม่ชิดกันเกินไป',()=>PT.filter(w=>w.npc).every((a,i,L)=>L.every((b,j)=>i===j||Math.hypot(a.x-b.x,a.y-b.y)>=3.2)),null,{sys:'world',s:1});
 MW.rule('w_walk','จุดมาถึงและประตูมิติอยู่บนช่องที่เดินได้',()=>!!WK[tileL(ARR[0],ARR[1])]&&!!WK[tileL(PORTAL[0],PORTAL[1])],null,{sys:'world',s:1});
 MW.rule('w_lane','ช่องจราจรของเสียงรถทุกเส้นอยู่บนผิวถนนตลอดเส้น (รถไม่วิ่งในบ้าน สวน หรือที่ดินว่าง)',()=>laneOk().length===0&&LANES.length===12,null,{sys:'world',s:1});
 MW.rule('w_surf','ช่องที่เดินได้ทุกชนิดมีชื่อพื้น',()=>[T.ROAD,T.SIDE,T.CROSS,T.GRASS,T.GRAVEL,T.PATH,T.PLAZA,T.FLOOR,T.SDOOR].every(k=>!!SF[k])&&TN.length===NT&&TN.every(x=>typeof x==='string'&&!!x),null,{sys:'world',s:1});
 /* รอบ 209: ร้านสะดวกซื้อเป็นห้องจริง เข้าได้ทางประตูอัตโนมัติทางเดียว ผนังรอบด้านปิดสนิท พื้นในร้านเดินถึงกันหมด (ตัวค้นตอนเริ่มตรวจช่องที่ถูกตัดขาดอยู่แล้ว) */
 MW.rule('w_store','ร้านสะดวกซื้อมีผนังรอบด้าน เข้าได้ทางประตูอัตโนมัติด้านเหนือทางเดียว',()=>{const b=STO.b;let door=0;for(let x=b[0];x<=b[2];x++){const a=tileL(x,b[1]),c=tileL(x,b[3]);if(a===T.SDOOR)door++;else if(a!==T.BLDG)return false;if(c!==T.BLDG)return false}for(let y=b[1];y<=b[3];y++){if(tileL(b[0],y)!==T.BLDG||tileL(b[2],y)!==T.BLDG)return false}return door===STO.door[2]-STO.door[0]+1&&tileL(STO.door[0],b[1]-1)===T.PLAZA&&tileL(STO.door[0],b[1]+1)===T.FLOOR},null,{sys:'world',s:1});
 MW.rule('w_loop','มุมทางเดินรอบสวนทั้ง 4 มุมอยู่บนทางเดินในสวน',()=>LOOP.length===4&&LOOP.every(p=>tileL(p[0],p[1])===T.PATH),null,{sys:'world',s:1});
 /* ประตูมิติกลับและป้ายบนลานเป็นจุดที่เดินผ่านได้ (fk) ตัวตรวจยืนทับของเกมต้องไม่นับ (บั๊ก B206-08 แก้ที่ตัวตรวจต้นฉบับ) */
 MW.rule('w_ovl','ตัวตรวจยืนทับของเกมไม่นับจุดที่เดินผ่านได้ ประตูมิติกลับ และป้าย',()=>{const f=CHK.find(g=>/ผู้เล่นยืนทับ/.test(String(g)));return !!f&&String(f).indexOf('!w.fk')>=0},null,{sys:'world',s:1});
})()}catch(e){console.error('R206 world',e);try{bugLog('รอบ 206','แผนที่โลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('world','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/timeWeatherSystem.js ---- */
/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/timeWeatherSystem.js เวลา วันที่ ช่วงของวัน ไฟถนน ช่วงเวลาเร่งด่วน (กฎหมวด 31 ข้อ 31.4.6)
   ใช้เวลาจริงของประเทศไทยจากนาฬิกาเซิร์ฟเวอร์ (ทุกเครื่องเห็นเวลาเดียวกัน เลื่อนนาฬิกาเครื่องไม่มีผล) ปีเป็นพุทธศักราช
   ช่วงของวัน 5 ช่วง: ดึก 23:00 ถึง 04:59 / รุ่งเช้า 05:00 ถึง 06:59 / กลางวัน 07:00 ถึง 16:59 / เย็น 17:00 ถึง 18:59 / ค่ำ 19:00 ถึง 22:59
   ไฟถนนเปิด 18:00 ปิด 06:00 / ช่วงเวลาเร่งด่วน วันจันทร์ถึงศุกร์ 07:00 ถึง 08:59 และ 16:30 ถึง 19:29 (ตัวคิดของเฟส 1 ใช้ปรับความถี่ของเสียงรถ)
   อยากให้เวลาในเกมเดินเร็วกว่าจริง แก้ค่าคงที่ RATE ที่เดียว (1 = เท่าเวลาจริง) สภาพอากาศเริ่มในเฟส 3 ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const RATE=1,TZ=25200000,EPOCH=1798736400000;/* TZ = 7 ชั่วโมง / EPOCH ใช้เฉพาะตอน RATE ไม่เท่า 1 */
 const DAYN=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
 const MON=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
 const PH=[['ดึก',0,300],['รุ่งเช้า',300,420],['กลางวัน',420,1020],['เย็น',1020,1140],['ค่ำ',1140,1380],['ดึก',1380,1440]];/* ชื่อ นาทีเริ่ม นาทีจบ (ไม่รวม) */
 const sNow=()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}};
 const gNow=()=>{const n=sNow();return RATE===1?n:EPOCH+(n-EPOCH)*RATE};
 /* แยกส่วนของเวลาไทย จากเวลาสากลบวก 7 ชั่วโมง (ไม่พึ่งเขตเวลาของเครื่อง) */
 const parts=t=>{const d=new Date((Number.isFinite(t)?t:gNow())+TZ);return{y:d.getUTCFullYear(),by:d.getUTCFullYear()+543,mo:d.getUTCMonth()+1,d:d.getUTCDate(),wd:d.getUTCDay(),h:d.getUTCHours(),mi:d.getUTCMinutes(),s:d.getUTCSeconds()}};
 const phaseOf=p=>{const m=p.h*60+p.mi;for(const x of PH)if(m>=x[1]&&m<x[2])return x[0];return 'ดึก'};
 const lightsOn=p=>p.h>=18||p.h<6;
 const rushOf=p=>{if(p.wd===0||p.wd===6)return '';const m=p.h*60+p.mi;if(m>=420&&m<540)return 'เช้า';if(m>=990&&m<1170)return 'เย็น';return ''};
 const hm=p=>p.h+' นาฬิกา'+(p.mi?' '+p.mi+' นาที':'ตรง');
 const dateTxt=p=>'วัน'+DAYN[p.wd]+'ที่ '+p.d+' '+MON[p.mo-1]+' พ.ศ. '+p.by;
 const clockTxt=(t,inMw)=>{const p=parts(t),r=rushOf(p);let s='ตอนนี้เวลา '+hm(p)+' '+dateTxt(p)+' ช่วง'+phaseOf(p)+' เวลาประเทศไทย';
  if(inMw)s+=(lightsOn(p)?' ไฟถนนเปิดอยู่':' ไฟถนนปิดอยู่')+(r?' ช่วงเวลาเร่งด่วนตอน'+r+' รถบนถนนเลียบเมืองหนาแน่น':'');return s};
 const shortTxt=t=>{const p=parts(t);return 'ตอนนี้ '+hm(p)+' ช่วง'+phaseOf(p)+(lightsOn(p)?' ไฟถนนเปิดอยู่':'')};
 /* แจ้งเมื่อไฟถนนเปิดปิด และเมื่อเข้าออกช่วงเวลาเร่งด่วน ระหว่างที่อยู่ในโลกปัจจุบัน (จำค่าล่าสุด แจ้งเฉพาะตอนเปลี่ยน) */
 const TS={lt:null,rush:null,n:0,lastT:0};
 const tick=now=>{if(!MW.inMw){TS.lt=null;TS.rush=null;return}if(now-TS.lastT<1000)return;TS.lastT=now;const p=parts(),l=lightsOn(p),r=rushOf(p);
  if(TS.lt===null){TS.lt=l;TS.rush=r;return}
  if(l!==TS.lt){TS.lt=l;TS.n++;try{say(l?'ฟ้าเริ่มมืด ไฟถนนในย่านรื่นรมย์สว่างขึ้นแล้ว':'ฟ้าสางแล้ว ไฟถนนในย่านรื่นรมย์ดับลง')}catch(e){}}
  if(r!==TS.rush){const was=TS.rush;TS.rush=r;TS.n++;try{say(r?'เข้าช่วงเวลาเร่งด่วนตอน'+r+' รถบนถนนเลียบเมืองเริ่มหนาแน่น':was?'พ้นช่วงเวลาเร่งด่วนแล้ว ถนนเลียบเมืองโล่งขึ้น':'')}catch(e){}}};
 /* ข้อทดสอบตัวเอง: เวลาที่รู้คำตอบแน่นอน */
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const at=(y,mo,d,h,mi)=>Date.UTC(y,mo-1,d,h,mi)-TZ;
  {const p=parts(at(2026,12,5,23,15));T(p.by===2569&&p.mo===12&&p.d===5&&p.wd===6&&p.h===23&&p.mi===15,'แยกส่วนเวลาไทยผิด (วันที่ 5 ธันวาคม 2569 เป็นวันเสาร์)')}
  {const p=parts(at(2027,1,1,0,0));T(p.by===2570&&p.d===1&&p.mo===1&&p.h===0,'ข้ามปีผิด (ห้าทุ่มกว่าของวันที่ 31 ตามเวลาสากลต้องเป็นวันที่ 1 ของไทย)')}
  T(phaseOf(parts(at(2026,12,7,4,59)))==='ดึก'&&phaseOf(parts(at(2026,12,7,5,0)))==='รุ่งเช้า'&&phaseOf(parts(at(2026,12,7,7,0)))==='กลางวัน'&&phaseOf(parts(at(2026,12,7,17,0)))==='เย็น'&&phaseOf(parts(at(2026,12,7,19,0)))==='ค่ำ'&&phaseOf(parts(at(2026,12,7,23,0)))==='ดึก','ช่วงของวันผิด');
  T(lightsOn(parts(at(2026,12,7,18,0)))&&!lightsOn(parts(at(2026,12,7,17,59)))&&lightsOn(parts(at(2026,12,7,5,59)))&&!lightsOn(parts(at(2026,12,7,6,0))),'เวลาเปิดปิดไฟถนนผิด');
  T(rushOf(parts(at(2026,12,7,7,0)))==='เช้า'&&rushOf(parts(at(2026,12,7,9,0)))===''&&rushOf(parts(at(2026,12,7,16,30)))==='เย็น'&&rushOf(parts(at(2026,12,7,19,30)))===''&&rushOf(parts(at(2026,12,5,8,0)))==='','ช่วงเวลาเร่งด่วนผิด (วันที่ 7 ธันวาคม 2569 เป็นวันจันทร์ วันที่ 5 เป็นวันเสาร์)');
  {const t=clockTxt(at(2026,12,7,18,0),true);T(/^ตอนนี้เวลา 18 นาฬิกาตรง วันจันทร์ที่ 7 ธันวาคม พ.ศ. 2569 ช่วงเย็น เวลาประเทศไทย ไฟถนนเปิดอยู่ ช่วงเวลาเร่งด่วนตอนเย็น/.test(t)&&!/undefined|NaN/.test(t),'ข้อความนาฬิกาผิด '+t)}
  return F};
 const TW={RATE,parts,phaseOf,lightsOn,rushOf,clockTxt,shortTxt,dateTxt,hm,sNow,gNow,TS,selfT,DAYN,MON};
 MW.reg('time',Object.assign({},TW,{tick,
  leave:()=>{TS.lt=null;TS.rush=null},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน เวลา: '+w))}catch(e){is.push('โลกปัจจุบัน เวลา: ตัวตรวจตอนเริ่มพัง '+e.message)}}}));
 MW.rule('t_clock','นาฬิกาของโลกปัจจุบันอ่านเวลาได้ (ไม่มีค่าเสีย)',()=>{const p=parts();return [p.by,p.mo,p.d,p.h,p.mi].every(Number.isFinite)&&p.by>=2569&&!/undefined|NaN/.test(clockTxt(undefined,true))},null,{sys:'time'});
 MW.rule('t_self','ข้อทดสอบตัวเองของนาฬิกา',()=>selfT().length===0,null,{sys:'time',s:1});
 MW.rule('t_rate','ความเร็วเวลาในเกมเป็นตัวเลขบวก',()=>RATE>0&&Number.isFinite(RATE),null,{sys:'time',s:1});
})()}catch(e){console.error('R206 time',e);try{bugLog('รอบ 206','เวลาโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('time','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/characterSystem.js ---- */
/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/characterSystem.js ท่าทางของตัวละครแบบสถานะเดียว (Finite State Machine กฎหมวด 31 ข้อ 31.4.13)
   ในโลกปัจจุบันตัวละครมีท่าทางเดียวในเวลาเดียว: ยืน เดิน ใช้ของ นอน ขับรถ เปลี่ยนได้ตามตาราง OK เท่านั้น ขอเปลี่ยนผิดตาราง ถูกปฏิเสธและบันทึกไว้
   เฟส 1 ใช้จริงสองท่า (ยืน เดิน) ลูปเกมเห็นตำแหน่งเปลี่ยนเป็นเดิน หยุดนิ่งเกิน 0.7 วินาทีเป็นยืน นับก้าวลงศูนย์กลางสถานะ (S.mw.steps)
   ท่าใช้ของ นอน ขับรถ เปิดในเฟส 2 และเฟส 6 ออกจากโลกปัจจุบันกลับเป็นท่ายืนเสมอ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STN={stand:'ยืน',walk:'เดิน',use:'ใช้ของ',sleep:'นอน',drive:'ขับรถ'};
 const OK={stand:['walk','use','sleep','drive'],walk:['stand'],use:['stand'],sleep:['stand'],drive:['stand']};
 const PH1=['stand','walk'];/* ท่าที่เปิดในเฟส 1 */
 const C={st:'stand',t:Date.now(),px:null,py:null,mv:0,rej:0,n:0,last:''};
 const can=(a,b)=>!!OK[a]&&OK[a].indexOf(b)>=0;
 const set=(b,why)=>{if(b===C.st)return true;if(!STN[b]||PH1.indexOf(b)<0||!can(C.st,b)){C.rej++;C.last=C.st+'>'+b+' '+(why||'');MW.note('ท่าทางเปลี่ยนไม่ได้ '+C.last);return false}C.st=b;C.t=Date.now();C.n++;return true};
 const reset=()=>{C.st='stand';C.t=Date.now();C.px=null;C.py=null};
 const tick=now=>{if(!MW.inMw)return;const x=S.x,y=S.y;if(C.px===null){C.px=x;C.py=y;return}
  if(x!==C.px||y!==C.py){const d=Math.max(Math.abs(x-C.px),Math.abs(y-C.py));C.px=x;C.py=y;C.mv=now;if(d<=3){set('walk','ก้าว');try{const ST=MW.sys.state&&MW.sys.state.ST;if(ST&&ST.has()){const v=ST.get('steps');ST.set('steps',Math.min(1e9,(Number.isInteger(v)?v:0)+d))}}catch(e){MW.er('char','นับก้าว',e)}}}
  else if(C.st==='walk'&&now-C.mv>700)set('stand','หยุดนิ่ง')};
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};T(Object.keys(OK).every(k=>!!STN[k]&&OK[k].every(b=>!!STN[b])),'ตารางท่าทางมีท่าที่ไม่รู้จัก');T(Object.keys(OK).every(k=>k==='stand'||(OK[k].length===1&&OK[k][0]==='stand')),'ทุกท่าต้องกลับไปยืนก่อนเปลี่ยนเป็นท่าอื่น');
  T(can('stand','walk')&&can('walk','stand')&&!can('walk','sleep')&&!can('sleep','drive')&&!can('drive','walk'),'ตารางเปลี่ยนท่าผิด');return F};
 MW.reg('char',{C,STN,OK,PH1,can,set,reset,selfT,tick,enter:reset,leave:reset,
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ท่าทาง: '+w))}catch(e){is.push('โลกปัจจุบัน ท่าทาง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('c_state','ท่าทางของตัวละครเป็นท่าที่เปิดในเฟส 1',()=>PH1.indexOf(C.st)>=0,()=>{reset()},{sys:'char'});
 MW.rule('c_out','ออกจากโลกปัจจุบันแล้วท่าทางกลับเป็นยืน',()=>MW.inMw||C.st==='stand',()=>{reset()},{sys:'char',g:1500});
 MW.rule('c_self','ข้อทดสอบตัวเองของตารางท่าทาง',()=>selfT().length===0,null,{sys:'char',s:1});
})()}catch(e){console.error('R206 char',e);try{bugLog('รอบ 206','ท่าทางตัวละครโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('char','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/housingSystem.js ---- */
/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/housingSystem.js ทะเบียนที่อยู่อาศัย (กฎหมวด 31 ข้อ 31.4.9 และเฟส 2)
   เฟส 1: ทะเบียนบ้านทุกหลังในหมู่บ้านรื่นรมย์ คิดจากผังของระบบแผนที่ เลขที่บ้านแบบหมู่บ้านจัดสรร 88/ลำดับ (นับตามแถวบ้านในผัง จากตะวันตกไปตะวันออก ห้ามเปลี่ยนลำดับ เฟส 2 ผูกโฉนดกับเลขนี้)
   ทุกหลังยังไม่มีเจ้าของ ประตูรั้วปิดล็อก คอนโดยังไม่เปิด / ตัวตรวจ: เลขที่ไม่ซ้ำ จำนวนตรงกับผัง ประตูรั้วทุกบานหันหน้าออกทางเท้าที่เดินถึงได้ (เฟส 2 เข้าบ้านทางนี้) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const PRE='88/',TYN={h:'บ้าน',t:'ทาวน์เฮาส์'},TYL={h:'บ้านเดี่ยว',t:'ทาวน์เฮาส์'};
 const H={list:[],byNo:{},nH:0,nT:0,ok:0};
 const make=()=>{const Wd=MW.sys.world;H.list=[];H.byNo={};H.nH=0;H.nT=0;if(!Wd)return 0;
  Wd.ROWS.forEach(r=>{for(let i=0;i<r.n;i++){const u=Wd.unit(r,i),no=PRE+(u.k+1),h={k:u.k,no,ty:r.t,row:r.id,soi:r.soi,side:r.f==='S'?'เหนือ':'ใต้',gate:[Math.floor((u.g0+u.g1)/2),u.fy],own:null};H.list.push(h);H.byNo[no]=h;if(r.t==='t')H.nT++;else H.nH++}});
  H.ok=1;return H.list.length};
 const label=k=>{const h=H.list[k];return h?TYN[h.ty]+'เลขที่ '+h.no:'บ้านลำดับที่ '+(k+1)};
 const info=k=>{const h=H.list[k];return h?TYL[h.ty]+'เลขที่ '+h.no+' ซอยรื่นรมย์ '+h.soi+' ฝั่ง'+h.side+' '+(h.own?'มีเจ้าของแล้ว':'ยังไม่มีเจ้าของ'):''};
 /* ประตูรั้วของบ้านหลังนี้ต้องติดช่องที่เดินได้ด้านหน้า (ทางเท้าของซอย) */
 const gateOk=h=>{try{const Wd=MW.sys.world,dy=h.side==='เหนือ'?1:-1;return Wd.tileL(h.gate[0],h.gate[1])===Wd.T.GATE&&!!Wd.WK[Wd.tileL(h.gate[0],h.gate[1]+dy)]}catch(e){return false}};
 const audit=()=>{const o=[];try{const Wd=MW.sys.world;if(!Wd){o.push('ไม่มีระบบแผนที่');return o}const tot=Wd.ROWS.reduce((a,r)=>a+r.n,0);if(H.list.length!==tot)o.push('จำนวนบ้านไม่ตรงกับผัง '+H.list.length+' จาก '+tot);
   if(Object.keys(H.byNo).length!==H.list.length)o.push('เลขที่บ้านซ้ำกัน');const bad=H.list.filter(h=>!gateOk(h));if(bad.length)o.push('ประตูรั้วไม่ติดทางเท้า '+bad.length+' หลัง เช่น '+bad.slice(0,3).map(h=>h.no).join(' '));
   if(H.list.some((h,i)=>h.k!==i||h.no!==PRE+(i+1)))o.push('ลำดับเลขที่บ้านผิด')}catch(e){o.push('ตัวตรวจทะเบียนบ้านพัง '+e.message)}return o};
 MW.reg('house',{H,PRE,label,info,make,audit,gateOk,
  start:()=>{if(!H.ok)make()},
  dgh:is=>{try{audit().forEach(w=>is.push('โลกปัจจุบัน ที่อยู่อาศัย: '+w))}catch(e){is.push('โลกปัจจุบัน ที่อยู่อาศัย: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 make();
 MW.rule('h_reg','ทะเบียนบ้านในหมู่บ้านรื่นรมย์ครบ (บ้านเดี่ยวและทาวน์เฮาส์)',()=>H.ok===1&&H.list.length===H.nH+H.nT&&H.list.length>0&&Object.keys(H.byNo).length===H.list.length,()=>{make()},{sys:'house'});
 MW.rule('h_own','เฟส 1 ยังไม่มีบ้านที่มีเจ้าของ',()=>H.list.every(h=>h.own===null),null,{sys:'house'});
 MW.rule('h_gate','ประตูรั้วของทุกบ้านหันออกทางเท้าที่เดินถึงได้',()=>audit().length===0,null,{sys:'house',s:1});
})()}catch(e){console.error('R206 house',e);try{bugLog('รอบ 206','ทะเบียนบ้านโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('house','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/economySystem.js ---- */
/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/economySystem.js เศรษฐกิจ (กฎหมวด 31 ข้อ 31.4.8 เฟส 4 และเฟส 5)
   เงินของโลกปัจจุบันคือบาท แยกจากเหรียญทอง หินวิญญาณ และอีแปะ แลกข้ามโลกไม่ได้
   รอบ 207 (ผู้บงการสั่ง 6 ธ.ค. 2569 "ตู้แลก...เอาออกไปไม่ว่าจะอยู่โลกไหน"): ไม่มีที่แลกเงินของโลกผู้ฝึกตนในโลกมนุษย์ใบไหนเลย (โต๊ะแลกเงินบนลานประตูมิติถูกเอาออก)
     กฎ m_desk เฝ้าว่าไม่มีผู้แลกเงิน (npc exch หรือ trade) ในเขตของโลกมนุษย์ ถ้ามีโผล่มา ตัวซ่อมเอาออก
   ตัวเลขเงินห้ามใช้ |0 (บทเรียนรอบ 86 และ 116 ตัวเลขเกินสองพันล้านกลายเป็นติดลบ) ใช้ Math.round กับหน่วยสตางค์แทน
   ไฟล์นี้วางหน่วยเงิน ตัวตรวจค่าเงิน ตัวอ่านจำนวนเงินเป็นคำพูด และหน่วยวัดที่ดิน (ใช้กับป้ายประกาศขายที่ดินว่าง)
   รอบ 207: เงินสดของร่างในโลกปัจจุบันอยู่ใน S.mw.cash (หน่วยบาท สคีมาในศูนย์กลางสถานะ) ไฟล์นี้อ่านเงินสดเป็นคำพูด ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const CUR='บาท',MAXM=1e12;
 const isMoney=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=MAXM&&Math.abs(Math.round(v*100)-v*100)<1e-6;
 const fmtN=v=>{const n=Math.round(Math.abs(+v||0)*100)/100,i=Math.floor(n),s=Math.round((n-i)*100);return String(i).replace(/\B(?=(\d{3})+(?!\d))/g,',')+(s?'.'+String(s).padStart(2,'0'):'')};
 const fmt=v=>(+v<0?'ลบ ':'')+fmtN(v)+' '+CUR;
 /* ที่ดิน: 1 ไร่ = 1,600 ตารางเมตร 1 งาน = 400 ตารางเมตร 1 ตารางวา = 4 ตารางเมตร (1 ช่องในเกม = 1 ตารางเมตร) */
 const land=m2=>{m2=Math.max(0,Math.floor(+m2||0));const r=Math.floor(m2/1600),g=Math.floor((m2%1600)/400),w=Math.floor((m2%400)/4);return [r?r+' ไร่':'',g?g+' งาน':'',w?w+' ตารางวา':''].filter(Boolean).join(' ')||'ไม่ถึงหนึ่งตารางวา'};
 /* รอบ 209: มุมตะวันตกเฉียงเหนือของที่ดินว่างเป็นแปลงของร้านสะดวกซื้อแล้ว เนื้อที่ที่ประกาศขายจึงไม่รวมแปลงของร้าน (ส่วนที่ซ้อนกับที่ดินว่าง) */
 const lotArea=()=>{try{const Wd=MW.sys.world,L=Wd.LOTA.in,P=Wd.STO?Wd.STO.plot:null;let a=(L[2]-L[0]+1)*(L[3]-L[1]+1);if(P){const w=Math.min(L[2],P[2])-Math.max(L[0],P[0])+1,h=Math.min(L[3],P[3])-Math.max(L[1],P[1])+1;if(w>0&&h>0)a-=w*h}return a}catch(e){return 0}};
 const lotSign=()=>'ป้ายประกาศขายที่ดินว่าง เนื้อที่ประมาณ '+land(lotArea())+' ติดถนนเลียบเมือง อยู่ถัดจากร้านสะดวกซื้อรื่นรมย์ ขายยกแปลง ราคาตามตกลง ผู้สนใจติดต่อสำนักงานขายที่ดิน ซึ่งยังไม่เปิดทำการ';
 /* เงินสดของร่างในโลกปัจจุบัน (ยังไม่เคยมาโลกปัจจุบัน = ยังไม่มีร่าง คืน null) */
 const cash=()=>{try{const ST=MW.sys.state&&MW.sys.state.ST;if(!ST||!ST.has())return null;const v=ST.get('cash');return Number.isInteger(v)&&v>=0?v:null}catch(e){return null}};
 const cashTxt=()=>{const v=cash();return v===null?'':'เงินสด '+fmt(v)};
 /* ที่แลกเงินของโลกผู้ฝึกตนที่อยู่ในเขตของโลกมนุษย์ (ต้องว่างเสมอ) */
 const desks=()=>{try{return W.filter(w=>{if(!w||(w.npc!=='exch'&&w.npc!=='trade'))return false;const z=Z.find(q=>q.id===w.z);return !!(z&&(z.mw||z.rj))})}catch(e){return []}};
 const deskFix=()=>{const L=desks();L.forEach(w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1)});return L.length};
 /* คู่มือ U ที่ยังบอกว่าโลกมนุษย์มีโต๊ะหรือตู้แลกเงิน (บั๊ก B207-09: เอาโต๊ะออกแล้ว แต่คู่มือดาวเหรินเจียนยังบอกว่ามีโต๊ะแลกเงินข้างลานค่ายกล)
    ดูเฉพาะคู่มือของโลกมนุษย์ (ชื่อเรื่องหรือบรรทัดพูดถึงโลกมนุษย์) โลกผู้ฝึกตนมีผู้แลกเงินและโต๊ะแลกเงินของตัวเองตามกฎเดิม บรรทัดที่พูดถึงต้องบอกว่าไม่มี หรือบอกว่าเอาออกแล้ว */
 const DTX=/โต๊ะแลกเงิน|ตู้แลกเงิน|ที่แลกเงิน|ผู้แลกเงิน/,DNO=/ไม่มี|เอา.{0,60}ออก/,HWT=/เหรินเจียน|หลินเจียง|โลกปัจจุบัน|รื่นรมย์|โลกมนุษย์|โลกของคนธรรมดา|ลานค่ายกล|ลานประตูมิติ/;
 const deskTxt=()=>{const o=[];try{(window.__GDX||[]).forEach(g=>{if(!g||!Array.isArray(g[1]))return;const ht=HWT.test(String(g[0]));g[1].forEach(t=>{if(typeof t==='string'&&DTX.test(t)&&!DNO.test(t)&&(ht||HWT.test(t)))o.push(String(g[0]).slice(0,30)+': '+t.slice(0,60))})})}catch(e){o.push('อ่านคู่มือไม่ได้ '+e.message)}return o};
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(isMoney(0)&&isMoney(12.5)&&isMoney(3e9)&&!isMoney(-1)&&!isMoney(NaN)&&!isMoney('5')&&!isMoney(1.005)&&!isMoney(2e12),'ตัวตรวจค่าเงินผิด');
  T(fmt(3e9)==='3,000,000,000 บาท'&&fmt(1234.5)==='1,234.50 บาท'&&fmt(0)==='0 บาท','ตัวอ่านจำนวนเงินผิด (ตัวเลขเกินสองพันล้านต้องไม่ติดลบ)');
  T(land(1600)==='1 ไร่'&&land(2004)==='1 ไร่ 1 งาน 1 ตารางวา'&&land(3)==='ไม่ถึงหนึ่งตารางวา','หน่วยที่ดินผิด');
  T(!/undefined|NaN/.test(lotSign())&&lotArea()>0,'ป้ายขายที่ดินเสีย');return F};
 MW.reg('econ',{CUR,MAXM,isMoney,fmt,fmtN,land,lotArea,lotSign,selfT,cash,cashTxt,desks,deskFix,deskTxt,
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน เศรษฐกิจ: '+w));deskTxt().forEach(w=>is.push('โลกมนุษย์: คู่มือยังบอกว่ามีโต๊ะหรือตู้แลกเงิน '+w))}catch(e){is.push('โลกปัจจุบัน เศรษฐกิจ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('m_self','ข้อทดสอบตัวเองของหน่วยเงินและหน่วยที่ดิน',()=>selfT().length===0,null,{sys:'econ',s:1});
 MW.rule('m_desk','ไม่มีที่แลกเงินของโลกผู้ฝึกตนในโลกมนุษย์ใบไหนเลย (ผู้บงการสั่ง 6 ธ.ค. 2569)',()=>desks().length===0,()=>{deskFix()},{sys:'econ'});
 MW.rule('m_deskt','คู่มือ U ไม่บอกว่าโลกมนุษย์มีโต๊ะหรือตู้แลกเงิน (เอาออกแล้วทุกใบ)',()=>deskTxt().length===0,null,{sys:'econ',g:8000});
 MW.rule('m_cash','เงินสดของร่างในโลกปัจจุบันเป็นจำนวนเงินที่ถูกต้อง',()=>{const ST=MW.sys.state&&MW.sys.state.ST;return !ST||!ST.has()||isMoney(ST.get('cash'))},null,{sys:'econ'});
})()}catch(e){console.error('R206 econ',e);try{bugLog('รอบ 206','เศรษฐกิจโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('econ','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/interactionSystem.js ---- */
/* ===== รอบ 206 ถึง 209 โลกปัจจุบัน ไฟล์ src/modern/systems/interactionSystem.js การโต้ตอบ: ประตูมิติ ป้าย ด่าน ปุ่มนาฬิกา ข่าว F5 คู่มือ U (กฎหมวด 31 ข้อ 31.4.1 31.4.10 31.4.12)
   ประตูมิติในหมู่บ้านลำธารใส (311,305 ห่างแท่นค่ายกลข้ามโลกไปทางตะวันออก 5 ก้าว) ไปลานประตูมิติของหมู่บ้านรื่นรมย์ และประตูมิติกลับ อยู่บนลานเดียวกัน
   เฟส 1 เปิดเฉพาะบัญชีที่ได้รับอนุญาต (MW.OPEN=false) ผู้เล่นอื่นได้ยินว่าประตูยังปิด ผู้ที่ไม่ได้รับอนุญาตแต่อยู่ในโลกปัจจุบัน (ตรวจสองครั้งติดกันห่าง 2 วินาที) ถูกส่งกลับหมู่บ้าน
     10 วินาทีแรกหลังเข้าเกมยังไม่ส่งกลับ (รอบัญชีโหลดเสร็จ บัญชีที่ได้รับอนุญาตโหลดหน้าใหม่ในโลกปัจจุบันต้องไม่ถูกส่งกลับเพราะตรวจสิทธิ์เร็วเกินไป)
   ข้ามประตูมิติ: ไม่ใช้ tele (tele เล่นเสียงร่ายวิชาของโลกบำเพ็ญเพียร) ทำงานเท่ากับ tele ทุกขั้น เสียงเป็นเสียงประตูมิติชุดใหม่ คนรอบตัวได้ยินด้วยรหัส mwtp (ออกจากที่เดิม) และ mwtpin (มาถึงที่ใหม่)
     ข้ามไม่ได้ตอนรับทัณฑ์สายฟ้า และตอนอยู่บนเรือเหาะ สัตว์อสูรที่ออกมาอยู่ถูกเก็บเข้าแหวน ผู้ติดตามจากสำนักรอที่หมู่บ้าน
   บนโลกปัจจุบัน: เหาะไม่ได้ ใช้วิชาไม่ได้ นั่งสมาธิไม่ได้ สัตว์อสูรออกจากแหวนไม่ได้ (แก้ที่ฟังก์ชันต้นฉบับ canFly A.fly useSlot A.med summon) ด่านคอยเก็บกวาดซ้ำทุก 2 วินาที
   รอบ 207: ข้ามประตูมิติแล้ววิญญาณเข้าร่างคนธรรมดาของโลกปัจจุบัน (กฎหมวด 34 ไฟล์ bodySystem.js) สัตว์อสูรที่ออกมาอยู่ไม่ถูกเก็บเข้าแหวนแล้ว แต่รอในโลกผู้ฝึกตน
     กลับมาแล้วออกมาอยู่ข้างตัวเหมือนเดิม (ขี่อยู่ลงจากหลังก่อนข้าม) ตัวเก็บกวาดเหาะ สมาธิ สัตว์อสูร ย้ายไปอยู่ในระบบร่างคนธรรมดา ใช้กับดาวเหรินเจียนด้วย
   ปุ่มใหม่ Shift เท่ากับ (KEYS S+Equal) นาฬิกา ใช้ได้ทุกที่ บอกเวลาไทย วันที่ และช่วงของวัน ในโลกปัจจุบันบอกไฟถนนและช่วงเวลาเร่งด่วนด้วย ผูกครบ KEYS MAIN หมวดแผนที่ของเมนูโทรศัพท์ และแผงปุ่มสัมผัส ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const Wd=()=>MW.sys.world,TW=()=>MW.sys.time,STM=()=>MW.sys.state&&MW.sys.state.ST,AUS=()=>MW.sys.audio;
 const VP=[311,305],VB=[311,306];/* ประตูมิติในหมู่บ้านลำธารใส และจุดยืนตอนกลับมา (ใต้ประตู 1 ก้าว) */
 const KEY='S+Equal',ACT='mwclock',MAINL='นาฬิกา บอกเวลา วันที่ และช่วงของวัน (Shift ปุ่มเท่ากับ)',PADL='นาฬิกา',PADA='ปุ่ม นาฬิกา บอกเวลาและวันที่ Shift เท่ากับ';
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|กฎฐานข้อมูล/;/* กฎหมวด 31 ข้อ 31.7 ข้อ 5 */
 const SAYRX=/^(เคลื่อนย้ายสู่ |กิน|ดื่ม|ดูดซับ|เรียนรู้ |สวม|ถอด|ทิ้งแล้ว|ลุกขึ้นจากการนั่งสมาธิ|เสียงบรรยากาศ|เสียงพูดของเกม|ได้รับ: |เข้าสู่ (สำนัก|หุบเขาโอสถ|อาราม)|สังหาร )|เกิดใหม่แล้ว$|ฟื้นที่ลานเกิด|แก้ไขอัตโนมัติแล้ว|ยินดีต้อนรับสู่มรรคาเซียนออนไลน์/;/* ข้อความที่ระบบเสียงเดิมจับไปเล่นเสียงประกอบ (SAYR) ข้อความของโลกปัจจุบันห้ามตรงรูปแบบเหล่านี้ */
 const LORE='โลกปัจจุบันคือโลกที่ปราณเหือดแห้งไปนานแล้ว ไม่มีใครฝึกตนได้ ผู้คนจึงคิดค้นเครื่องจักร ไฟฟ้า รถยนต์ และโทรศัพท์ใช้แทนวิชา ใครก้าวผ่านประตูมิติไป วิญญาณจะเข้าไปอยู่ในร่างคนธรรมดาของโลกนั้น ไม่มีวิชา ไม่มีลมปราณ เหาะไม่ได้ นั่งสมาธิไม่ได้ ของ เงิน และสัตว์อสูรของโลกผู้ฝึกตนติดตัวไปไม่ได้ กลับมาแล้วทุกอย่างคืนครบเหมือนเดิม ไม่มีอสูร ทั้งโลกปลอดภัย ประตูมิติบานนี้พาไปลานประตูมิติของย่านรื่นรมย์ กรุงเทพมหานคร';
 const TXT={
  closed:'ประตูมิติสู่โลกปัจจุบัน กรอบประตูเป็นโลหะเรียบเย็นเฉียบ ไม่มีลวดลายแบบค่ายกล ตอนนี้ปิดสนิท ยังใช้เดินทางไม่ได้ ผู้เฒ่าในหมู่บ้านเล่าว่าอีกฟากคือโลกที่ปราณเหือดแห้ง ผู้คนใช้เครื่องจักรแทนวิชา',
  first:'เจ้าก้าวผ่านประตูมิติ ลืมตาขึ้นที่ลานประตูมิติ ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน วิญญาณของเจ้าอยู่ในร่างคนธรรมดาของโลกนี้ ไม่มีวิชา ไม่มีลมปราณ ของของโลกผู้ฝึกตนรออยู่ครบ ร่างนี้มีโทรศัพท์ กระเป๋าสตางค์ และเงินสดติดตัว กด I ดูของในกระเป๋า ข้างหน้าทางเหนือคือประตูมิติ เลยไปคือถนนเลียบเมือง ข้ามทางม้าลายกลางไปถึงประตูหมู่บ้านรื่นรมย์ ป้ายแผนที่ย่านอยู่ทางตะวันออก ห่าง 6 ก้าว ร้านสะดวกซื้อรื่นรมย์อยู่ถัดไปทางตะวันออก ซื้อของกินและหางานทำได้ที่นั่น กด M เลือกที่หมายแล้วเดินไปได้ กด G ดูงาน กด V กินและดื่ม กด H ฟังร่างกาย กด Shift เท่ากับ ฟังเวลา',
  arrive:'เจ้าก้าวผ่านประตูมิติ มายืนที่ลานประตูมิติ ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน ในร่างคนธรรมดา',
  back:'เจ้าก้าวผ่านประตูมิติ กลับมายืนข้างประตูมิติในหมู่บ้านลำธารใส วิญญาณกลับเข้าร่างผู้ฝึกตน ปราณ วิชา และของทุกอย่างกลับมาครบเหมือนเดิม',
  kick:'โลกปัจจุบันยังไม่เปิดรับผู้มาเยือน ประตูมิติส่งเจ้ากลับหมู่บ้านลำธารใส',
  broken:'ประตูมิติยังใช้ไม่ได้ชั่วคราว ลองใหม่อีกครั้ง',
  fol:'ผู้ติดตามจากสำนักรอเจ้าอยู่ที่หมู่บ้านลำธารใส',
  tb:'กำลังรับทัณฑ์สายฟ้า ก้าวผ่านประตูมิติไม่ได้',
  boat:'ลงจากเรือเหาะก่อน ประตูมิติรับเฉพาะผู้ที่เดินเท้า'};
 const XS={n:0,last:'',t:0,pet:0,kick:0,fix:0};
 const folN=()=>{try{const p=S.ps;return p&&Array.isArray(p.npcs)?p.npcs.filter(n=>n&&n.f===1&&n.n&&!n.m).length:0}catch(e){return 0}};
 /* ข้ามประตูมิติ: ทำงานเท่ากับ tele ทุกขั้น (ย้ายตำแหน่ง ยกเลิกการร่าย ลงพื้น เลิกสมาธิ หยุดเดิน) เปลี่ยนเฉพาะเสียง */
 const cross=(dest,dir)=>{try{
   if(typeof TB!=='undefined'&&TB&&TB.on){say(TXT.tb);return false}
   if(S.boat){say(TXT.boat);return false}
   let pet=0;try{if(PETAPI9&&PETAPI9.out())pet=1;if(PETAPI9&&PETAPI9.riding&&PETAPI9.riding())PETAPI9.down()}catch(e){}/* รอบ 207: ลงจากหลังก่อนข้าม สัตว์อสูรไม่เก็บเข้าแหวนแล้ว รอในโลกผู้ฝึกตน (ระบบร่างคนธรรมดาบอกผู้เล่น) */
   if(S.fl){S.fl=false;try{flyFx(false)}catch(e){}}
   const A0=AUS();try{if(A0)A0.xing(0)}catch(e){}
   posAllow();if(CAST.on)castCancel();S.x=dest[0];S.y=dest[1];posNote();S.alt=0;S.med=false;walk=false;PEND=null;goal=null;target=null;auto=false;mode='play';mn=null;
   try{if(HOOK.mpAct)HOOK.mpAct('mwtp')}catch(e){}
   try{if(A0)A0.xing(1)}catch(e){}
   XS.n++;XS.last=dir;XS.t=Date.now();XS.pet=pet;MW.note('ข้ามประตูมิติ '+dir);return true}catch(e){MW.er('act','ข้ามประตูมิติ',e);return false}};
 const tail=()=>folN()?' '+TXT.fol:'';
 const go=()=>{try{if(!MW.ok())return say(TXT.closed);const W0=Wd(),ST=STM();if(!W0||!ST)return say(TXT.broken);const first=!ST.has();
   if(!cross([W0.X0+W0.ARR[0],W0.Y0+W0.ARR[1]],'ไปโลกปัจจุบัน'))return;S.f=0;
   try{ST.ensure();ST.tx(d=>{d.visits=Math.min(1e6,(Number.isInteger(d.visits)?d.visits:0)+1);d.last=MW.sys.state.sNow();if(d.first>d.last)d.first=d.last},true)}catch(e){MW.er('act','บันทึกการมาถึง',e)}
   let tt='';try{tt=' '+TW().shortTxt()}catch(e){}say((first?TXT.first:TXT.arrive+tt)+tail())}catch(e){MW.er('act','ไปโลกปัจจุบัน',e)}};
 const back=msg=>{if(cross(VB,'กลับหมู่บ้าน'))say(msg+tail())};
 /* ---------- จุดที่กด Enter ได้ ---------- */
 function gateV(){try{if(!MW.ok())return say(TXT.closed);
   menu('ประตูมิติสู่โลกปัจจุบัน',[{t:'ก้าวผ่านประตูมิติ ไปกรุงเทพมหานคร โลกปัจจุบัน',a:'go'},{t:'ฟังเรื่องของโลกปัจจุบัน',a:'info'},{t:'ยังไม่ไป ปิดเมนู',a:'x'}],{mw:'gate',ent:x=>{if(!x)return;if(x.a==='info')return say(LORE,1);mode='play';mn=null;if(x.a==='go')go();else say('ปิดเมนู')}})}catch(e){MW.er('act','ประตูมิติในหมู่บ้าน',e)}}
 function gateC(){try{menu('ประตูมิติกลับหมู่บ้านลำธารใส',[{t:'ก้าวผ่านประตูมิติ กลับหมู่บ้านลำธารใส',a:'go'},{t:'ยังไม่กลับ ปิดเมนู',a:'x'}],{mw:'gate',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='go')back(TXT.back);else say('ปิดเมนู')}})}catch(e){MW.er('act','ประตูมิติกลับ',e)}}
 const SIGN=()=>{const H=MW.sys.house&&MW.sys.house.H;let ck='';try{ck=TW().clockTxt(undefined,true)}catch(e){}return[
  'ย่านรื่นรมย์ กว้างยาวด้านละ 601 ก้าว ถนนเลียบเมือง 4 ช่องทางวิ่งผ่านกลางย่านจากตะวันตกไปตะวันออก มีเกาะกลางถนน ข้ามได้ที่ทางม้าลาย 3 แห่ง',
  'ฝั่งเหนือของถนนคือหมู่บ้านรื่นรมย์ มีกำแพงล้อมรอบ เข้าทางประตูหมู่บ้านตรงข้ามลานนี้ ข้ามทางม้าลายกลางขึ้นไปทางเหนือ',
  'ในหมู่บ้านมีถนนรื่นรมย์เป็นถนนกลาง แยกเป็นซอยรื่นรมย์ 1 ถึง 4 ทั้งฝั่งตะวันตกและตะวันออก มีบ้านเดี่ยว '+(H?H.nH:0)+' หลัง ทาวน์เฮาส์ '+(H?H.nT:0)+' ห้อง และคอนโดรื่นรมย์ เรสซิเดนซ์ ระหว่างซอย 1 กับซอย 2 ฝั่งตะวันออก',
  'ฝั่งใต้ของถนน ทางตะวันตกคือสวนสาธารณะรื่นรมย์ มีทางเดินรอบสวน ลานกลางสวน ม้านั่ง และลานออกกำลังกาย ตรงกลางคือลานประตูมิติที่เจ้ายืนอยู่ ถัดไปทางตะวันออกคือร้านสะดวกซื้อรื่นรมย์ เปิด 24 ชั่วโมง เลยร้านไปคือที่ดินว่างรอขาย',
  'ร้านสะดวกซื้อขายน้ำ เครื่องดื่ม ข้าวกล่อง ขนม และบะหมี่ถ้วย จ่ายเงินสดเป็นบาท ในร้านมีป้ายรับสมัครงานส่งของและงานแคชเชียร์ งานเก็บขยะรับได้ที่ป้ายหน้าทางเข้าสวนสาธารณะ',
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
   if(!MW.ok()){if(!MW.started||now-MW.started<GRACE)return 0;if(++gBad<2)return 0;gBad=0;XS.kick++;back(TXT.kick);return 1}gBad=0;return 0}catch(e){MW.er('act','ด่านโลกปัจจุบัน',e);return 0}};/* รอบ 207: การเก็บกวาดเหาะ สมาธิ และสัตว์อสูร ย้ายไปอยู่ในระบบร่างคนธรรมดา (ใช้กับโลกมนุษย์ทั้งสองใบ ไม่ซ้ำกันสองที่) */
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
  'เสียงเท้าบอกพื้น พื้นต่างวัสดุเสียงต่างกัน ถนน ทางม้าลาย และทางเดินในสวนเป็นคอนกรีต เสียงทึบหนัก ทางเท้าเป็นแผ่นหิน เสียงกระทบใสสั้น ลานเป็นกระเบื้อง มีเสียงพื้นรองเท้าเอี๊ยด สนามหญ้าเป็นเสียงหญ้า ที่ดินว่างเป็นเสียงกรวด ก้าวลงถนน ขึ้นทางเท้า หรือขึ้นทางม้าลาย เกมบอกชื่อพื้นใหม่',
  'เสียงรถวิ่งอยู่บนถนนจริง ขับชิดซ้าย บนถนนเลียบเมืองฝั่งเหนือรถวิ่งไปทางตะวันออก ฝั่งใต้วิ่งไปทางตะวันตก ในซอยและถนนกลางหมู่บ้านรถวิ่งช้ากว่า ยิ่งใกล้ถนนเลียบเมืองยิ่งได้ยินเสียงจราจรดัง ฟังทิศของเสียงเพื่อรู้ว่าถนนอยู่ทางไหน เสียงประตูรถและประตูบ้านดังมาจากบ้านจริงที่อยู่ใกล้',
  'กด R ฟังพิกัดและที่อยู่ เช่น ทางเท้าซอยรื่นรมย์ 2 ฝั่งเหนือ หน้าบ้านเลขที่ 88/45',
  'กด Shift เท่ากับ ฟังเวลา โลกปัจจุบันใช้เวลาจริงของประเทศไทย ไฟถนนเปิดหกโมงเย็น ปิดหกโมงเช้า วันจันทร์ถึงศุกร์ เจ็ดโมงถึงเก้าโมงเช้า และสี่โมงครึ่งถึงหนึ่งทุ่มครึ่ง เป็นช่วงเวลาเร่งด่วน ได้ยินรถบนถนนเลียบเมืองถี่ขึ้น',
  'ในโลกปัจจุบันเจ้าอยู่ในร่างคนธรรมดา ไม่มีวิชา ไม่มีลมปราณ เหาะไม่ได้ นั่งสมาธิไม่ได้ สัตว์อสูรและผู้ติดตามจากสำนักรออยู่ในโลกผู้ฝึกตน กด I ดูกระเป๋าของร่างนี้ กด H ฟังร่างกาย กด L ฟังว่าเจ้าเป็นใคร ไม่มีอสูร ทั้งโลกปลอดภัย',
  'กลับหมู่บ้าน กด M เลือก ประตูมิติกลับหมู่บ้านลำธารใส เดินไปแล้วกด Enter',
  'โลกปัจจุบันมีร้านสะดวกซื้อ งาน 3 อาชีพ การกินดื่ม และการออกกำลังกายแล้ว อ่านวิธีเล่นละเอียดในคู่มือ ชีวิตในเมือง โลกปัจจุบัน รอบ 209 บ้านและคอนโดยังเข้าไม่ได้ กำลังสร้างอยู่',
  CRED];
 const GL=()=>MW.ok()?LF:LT;
 const gOpen=()=>{try{menu('คู่มือ '+TT,GL().map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){MW.er('act','คู่มือ',e)}};
 /* รอบ 207: คู่มือร่างคนธรรมดาในโลกมนุษย์ (ทุกคนอ่านได้) */
 const TT7='โลกมนุษย์ ร่างคนธรรมดา รอบ 207';
 const G7=['โลกมนุษย์มี 2 ใบ คือดาวเหรินเจียน ไปทางแท่นค่ายกลข้ามโลกโบราณในหมู่บ้านลำธารใส และโลกปัจจุบัน ไปทางประตูมิติในหมู่บ้านลำธารใส เปิดให้ทุกคนเข้าได้แล้ว',
  'ข้ามไปแล้ววิญญาณของเจ้าเข้าไปอยู่ในร่างคนธรรมดาของโลกนั้น ร่างนั้นไม่มีวิชา ไม่มีลมปราณ ไม่มีขั้นพลัง เหาะไม่ได้ นั่งสมาธิไม่ได้ และเดินด้วยความเร็วของคนธรรมดา',
  'ของ เงิน อุปกรณ์ โอสถ สัตว์อสูร และผู้ติดตามของโลกผู้ฝึกตน ไม่ติดตัวไปโลกมนุษย์ ทุกอย่างรออยู่ครบ ไม่มีอะไรหาย',
  'ร่างในโลกมนุษย์มีของและเงินของโลกนั้นเอง บนดาวเหรินเจียนคือเงินอีแปะและของที่หาได้จากอาชีพ ในโลกปัจจุบันคือเงินบาท โทรศัพท์ และกระเป๋าสตางค์',
  'ในโลกมนุษย์ กด I ดูกระเป๋าของร่างนี้ กด H ฟังร่างกาย กด L ฟังว่าเจ้าเป็นใคร',
  'ปุ่มของโลกผู้ฝึกตน เช่น ปุ่มเลขใช้วิชา C อุปกรณ์ Z นั่งสมาธิ B ทะลวงขั้น X เหาะ และปุ่มสำนัก ใช้ในโลกมนุษย์ไม่ได้ กดแล้วเงียบ ไม่มีเสียงตอบ ในโลกปัจจุบัน ปุ่ม V เป็นกินและดื่ม ปุ่ม G เป็นงานในเมือง ปุ่ม S เป็นทักษะชีวิตและสมรรถภาพ',
  'ปุ่มเดิน M แผนที่ Enter คุย แชท สหาย คู่มือ ข่าว และการตั้งค่า ใช้ได้เหมือนเดิมทุกโลก',
  'กลับโลกผู้ฝึกตนทางค่ายกลกลางเมืองหลินเจียง หรือทางประตูมิติบนลานประตูมิติ กลับแล้ววิญญาณเข้าร่างผู้ฝึกตน ขั้นพลัง วิชา ของ และสัตว์อสูรกลับมาเหมือนเดิมทุกอย่าง สัตว์อสูรที่ออกมาอยู่ก่อนไปจะออกมาอยู่ข้างตัวเอง',
  'โลกมนุษย์ไม่มีที่แลกเงินตราของโลกผู้ฝึกตน เงินของแต่ละโลกใช้ได้ในโลกนั้นเท่านั้น',
  'เช็กอินรายวัน กด J และร้านหยกเซียน กด F7 เป็นของบัญชี ใช้ได้ทุกโลกรวมถึงโลกมนุษย์ ของที่ได้เก็บไว้ในกระเป๋าของโลกผู้ฝึกตน ไม่ได้อยู่ในกระเป๋าของร่างคนธรรมดา กลับไปแล้วใช้ได้'];/* รอบ 208 */
 const gOpen7=()=>{try{menu('คู่มือ '+TT7,G7.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide7',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){MW.er('act','คู่มือรอบ 207',e)}};
 const gPut7=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r207!==gOpen7){O.r207=gOpen7;f++}if(O.r208!==gOpen7){O.r208=gOpen7;f++}/* รอบ 208: ข่าวรอบ 208 เปิดคู่มือร่างคนธรรมดาเล่มเดียวกัน (มีบรรทัดเช็กอินและร้านหยกเซียนแล้ว) */}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT7);if(!e){G.unshift([TT7,G7.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G7.length||e[1].some((t,i)=>t!==G7[i])){e[1]=G7.slice();f++}}}catch(e){}return f};
 const gPut=()=>{let f=gPut7()+gPut9()+gPut10();try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r206!==gOpen){O.r206=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT),want=GL();if(!e){G.unshift([TT,want.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==want.length||e[1].some((t,i)=>t!==want[i])){e[1]=want.slice();f++}}}catch(e){}return f};
 const HEAD='ประตูมิติสู่โลกปัจจุบันปรากฏที่หมู่บ้านลำธารใส และปุ่มนาฬิกา รอบ 206';
 /* รอบ 207: ข่าวของกฎร่างคนธรรมดาในโลกมนุษย์ และเสียงของโลกปัจจุบัน */
 const HEAD7='โลกมนุษย์: วิญญาณเข้าร่างคนธรรมดา ไม่มีของและวิชาของโลกผู้ฝึกตนติดตัว รอบ 207';
 const CRED7='เสียงใหม่รอบนี้ ที่มา Erdie, Ali_6868, swuing และ ceberation จาก freesound (ใบอนุญาต CC-BY และ CC0) ที่ตัดเป็นก้าวสำหรับเกม Minetest Game และ C-Dogs SDL กับ Moodist (Pixabay) ขอบคุณผู้บันทึกเสียงทุกท่าน';
 const NB7=['ข้ามไปโลกมนุษย์ คือดาวเหรินเจียนและโลกปัจจุบัน วิญญาณของเจ้าจะเข้าไปอยู่ในร่างคนธรรมดาของโลกนั้น ไม่มีวิชา ไม่มีลมปราณ เหาะไม่ได้ นั่งสมาธิไม่ได้ ของ เงิน อุปกรณ์ และสัตว์อสูรของโลกผู้ฝึกตนไม่ติดตัวไป',
  'กลับโลกผู้ฝึกตนเมื่อไร ของทุกอย่าง ขั้นพลัง วิชา และสัตว์อสูรกลับมาครบเหมือนเดิม ไม่มีอะไรหาย สัตว์อสูรที่ออกมาอยู่จะรอ แล้วออกมาอยู่ข้างตัวเองเมื่อเจ้ากลับมา',
  'ในโลกมนุษย์ กด I ดูกระเป๋าของร่างคนธรรมดา กด H ฟังร่างกาย กด L ฟังว่าเจ้าเป็นใคร ปุ่มของโลกผู้ฝึกตน เช่น ทักษะ อุปกรณ์ สำนัก เควสต์ และโอสถ จะบอกว่าใช้ในโลกนี้ไม่ได้',
  'เอาโต๊ะแลกเงินตราของโลกผู้ฝึกตนออกจากโลกมนุษย์ทั้งสองใบแล้ว โลกมนุษย์ไม่มีของที่เกี่ยวกับโลกผู้ฝึกตน',
  'โลกปัจจุบันยังปิดอยู่ ระหว่างนี้ปรับเสียงไว้รอ รถวิ่งอยู่บนถนนจริง เสียงเท้าต่างกันตามพื้น ถนนคอนกรีต ทางเท้าแผ่นหิน ลานกระเบื้อง สนามหญ้า และกรวด เสียงเท้าบนกรวดเป็นก้าวเดียวต่อหนึ่งก้าว เสียงบรรยากาศดังขึ้น',
  CRED7];
 /* รอบ 208: ข่าวของการเปิดเช็กอินรายวันและร้านหยกเซียนในโลกมนุษย์ (ผู้บงการสั่ง 6 ธ.ค. 2569) */
 const HEAD8='โลกปัจจุบันเปิดให้ทุกคนเข้าแล้ว เช็กอินรายวันและร้านหยกเซียนใช้ได้ทุกโลก รอบ 208';
 const NB8=['โลกปัจจุบันเปิดให้ผู้เล่นทุกคนเข้าได้แล้ว ไปทางประตูมิติในหมู่บ้านลำธารใส กด M เลือก ประตูมิติสู่โลกปัจจุบัน เดินไปแล้วกด Enter เลือก ก้าวผ่านประตูมิติ ตอนนี้เดินสำรวจหมู่บ้านรื่นรมย์ ถนน สวนสาธารณะ และฟังเสียงของย่านได้ บ้านและคอนโดยังเข้าไม่ได้ กำลังสร้างอยู่',
  'เช็กอินรายวัน กด J และร้านหยกเซียน กด F7 กลับมาใช้ได้บนดาวเหรินเจียนและในโลกปัจจุบันแล้ว ไม่ต้องกลับโลกผู้ฝึกตนก่อน',
  'ของที่ได้จากเช็กอินและร้านหยกเซียนเก็บไว้ในกระเป๋าของโลกผู้ฝึกตน ตอนอยู่ในร่างคนธรรมดา กด I จะเห็นเฉพาะของของโลกนั้น กลับโลกผู้ฝึกตนแล้วของที่ได้อยู่ในกระเป๋า ใช้ได้ทันที',
  'วงล้อโชคชะตา ทีมของผู้ฝึกตน และปุ่มอื่นของโลกผู้ฝึกตน ยังใช้ในโลกมนุษย์ไม่ได้ตามเดิม',
  'เสียงรถบนถนนดังขึ้นอีกเล็กน้อย และแก้เสียงอ่านตอนเปิดกระเป๋าของร่างคนธรรมดา เดิมพูดจำนวนรายการซ้ำสองครั้ง ตอนนี้พูดครั้งเดียว'];
 /* รอบ 209: ข่าวและคู่มือของชีวิตในเมือง (ผู้บงการสั่ง 6 ธ.ค. 2569 "ต้องมีอะไรทำเยอะๆ") */
 const HEAD9='โลกปัจจุบันมีชีวิตในเมืองแล้ว ร้านสะดวกซื้อ งาน 3 อาชีพ การกินดื่ม และการออกกำลังกาย รอบ 209';
 const CRED9='เสียงใหม่รอบนี้ 40 เสียง เป็นเสียงบันทึกจริงทั้งหมด ที่มา FilmCow Royalty Free SFX ของ Jason Steele ขอบคุณผู้บันทึกเสียง';
 const NB9=['โลกปัจจุบันมีร้านสะดวกซื้อรื่นรมย์ เปิด 24 ชั่วโมง อยู่ริมถนนเลียบเมืองฝั่งใต้ ทางตะวันออกของลานประตูมิติ เดินเข้าได้จริงทางประตูกระจกอัตโนมัติ หยิบของจากตู้แช่และชั้นวางใส่ตะกร้า แล้วจ่ายเงินสดที่เคาน์เตอร์',
  'ร่างคนธรรมดามีความอิ่ม น้ำในร่างกาย และความสดชื่น ลดลงตามเวลาจริงระหว่างอยู่ในโลกปัจจุบัน กด V เพื่อกินและดื่มของในกระเป๋า กด H ฟังร่างกาย ไม่มีการตายและไม่เสียเงิน แต่ถ้าหิว กระหาย หรือง่วงมาก จะทำงานและออกกำลังกายไม่ได้จนกว่าจะกิน ดื่ม หรือพัก',
  'มีงาน 3 อาชีพ ได้เงินบาทของร่างนี้ งานส่งของในหมู่บ้าน งานแคชเชียร์ร้านสะดวกซื้อ และงานเก็บขยะในสวนสาธารณะ ค่าจ้างอ้างอิงค่าแรงจริงของประเทศไทย กด G ดูงาน',
  'ออกกำลังกายได้ที่สวนสาธารณะ เดินรอบสวนให้ครบรอบ หรือเลือกท่าที่ลานออกกำลังกาย สมรรถภาพร่างกายเพิ่มขึ้นทีละน้อยทุกวัน กด S ฟังทักษะชีวิตและสมรรถภาพ เหนื่อยแล้วนั่งพักหรืองีบที่ม้านั่งในสวน',
  'ในโลกมนุษย์ ปุ่มของโลกผู้ฝึกตนที่ใช้ไม่ได้ กดแล้วเงียบ ไม่มีเสียงพูดแล้ว ในโลกปัจจุบัน ปุ่ม V G และ S เปลี่ยนเป็นคำสั่งของชีวิตในเมือง ในเมนูโทรศัพท์ชื่อปุ่มเปลี่ยนตาม และมีปุ่มตามสถานการณ์ของงานขึ้นให้เอง',
  'วันที่ของเช็กอินรายวันและวงล้อโชคชะตา อ้างอิงเวลาของเซิร์ฟเวอร์แล้ว',
  CRED9+' บ้านและคอนโดยังเข้าไม่ได้ กำลังสร้างอยู่'];
 const TT9='ชีวิตในเมือง โลกปัจจุบัน รอบ 209';
 const G9=['ร้านสะดวกซื้อรื่นรมย์อยู่ริมถนนเลียบเมืองฝั่งใต้ ทางตะวันออกของลานประตูมิติ กด M เลือก ลานหน้าร้านสะดวกซื้อรื่นรมย์ เดินไปถึงแล้วเดินลงใต้ผ่านประตูกระจกอัตโนมัติ ได้ยินเสียงประตูเลื่อนและเสียงกระดิ่ง ในร้านกด M เลือกจุดในร้านได้ทุกจุด',
  'ซื้อของ เดินไปที่ตู้แช่เครื่องดื่ม ตู้แช่ข้าวกล่อง หรือชั้นขนม กด Enter เลือกของแล้วกด Enter อีกครั้งเพื่อหยิบใส่ตะกร้า หยิบได้หลายชิ้น ตะกร้าใส่ได้ 15 ชิ้น แล้วเดินไปเคาน์เตอร์คิดเงิน กด Enter เลือก จ่ายเงิน ข้าวกล่องพนักงานอุ่นให้ จ่ายเงินสดเป็นบาทเท่านั้น เดินออกจากร้านโดยไม่จ่าย ของในตะกร้ากลับคืนร้าน',
  'บะหมี่ถ้วยต้องเติมน้ำร้อนก่อน จ่ายเงินแล้วเดินไปมุมน้ำร้อนในร้าน กด Enter เลือก เติมน้ำร้อน รอ 3 นาที เกมบอกเมื่อเส้นนุ่ม แล้วกด V กิน',
  'กด V เปิดเมนูกินและดื่ม บรรทัดแรกบอกความอิ่ม น้ำในร่างกาย และความสดชื่น บรรทัดถัดไปคือของกินแต่ละอย่างพร้อมผล กด Enter เพื่อกินหรือดื่มทีละชิ้น อิ่มมากแล้วกินไม่ลง เครื่องดื่มชูกำลังดื่มได้ไม่เกินวันละ 2 ขวดตามฉลาก',
  'ค่าของร่างกาย ความอิ่มลดชั่วโมงละ 8 คะแนน น้ำในร่างกายลดชั่วโมงละ 6 คะแนน ความสดชื่นลดชั่วโมงละ 5 คะแนนครึ่ง ตามเวลาจริงระหว่างที่อยู่ในโลกปัจจุบัน เกมเตือนเมื่อเหลือ 50 30 และ 15 คะแนน ต่ำกว่า 15 ทำงานและออกกำลังกายไม่ได้ ไม่ตายและไม่เสียเงิน ระหว่างที่เจ้าออกจากเกมหรือไปโลกอื่น ร่างนี้ได้พัก ความสดชื่นกลับมาชั่วโมงละ 12 คะแนนครึ่ง',
  'งานส่งของ รับงานที่ป้ายรับสมัครงานในร้านสะดวกซื้อ พนักงานยื่นถุงให้และบอกบ้านเลขที่ กด M เลือก จุดส่งของ เดินไปถึงหน้าบ้านแล้วกด Enter ได้ค่าส่ง 15 บาท บวกค่าระยะทาง ส่งทันเวลาอาจได้ทิป 10 หรือ 20 บาท แล้วกลับไปรับงานใหม่ ช่วงเที่ยงและช่วงเย็นออเดอร์เข้าถี่',
  'งานแคชเชียร์ เดินไปหลังเคาน์เตอร์ในร้าน กด Enter เริ่มกะ เมื่อได้ยินว่าลูกค้าวางของ กด Enter สแกนทีละชิ้นจนครบ ค่าจ้างชั่วโมงละ 54 บาท คิดตามนาทีที่ทำงานจริง ปล่อยลูกค้ารอนานเกิน 45 วินาทีลูกค้าเดินออก ครบ 3 คนผู้จัดการให้พักกะ เดินออกจากหลังเคาน์เตอร์หรือกด G เพื่อเลิกกะและรับค่าจ้าง',
  'งานเก็บขยะในสวน รับงานที่ป้ายหน้าทางเข้าสวนสาธารณะ ฟังเสียงกระดาษและถุงขยับตามลม เดินเข้าไปหา เกมบอกเมื่ออยู่ใกล้ไม่เกิน 4 ก้าว ชิดแล้วกด Enter เก็บ กด G ฟังทิศและระยะของขยะชิ้นที่ใกล้ที่สุด ค่าจ้างชั่วโมงละ 50 บาท เดินออกจากสวนหรือกด G เพื่อเลิกงานและรับค่าจ้าง',
  'กด G ดูงานที่ทำอยู่ เวลาที่เหลือ ทิศของที่หมาย และเลิกงาน ทำได้ทีละงาน ปิดเกมกลางงานเท่ากับเลิกงานนั้น ไม่เสียเงินและไม่เสียของ',
  'เดินรอบสวน กด M เลือก ทางเดินรอบสวน มุมตะวันตกเฉียงเหนือ แล้วเดินต่อไปทีละมุมจนครบ 4 มุม วนกลับมามุมแรก นับเป็น 1 รอบ ระยะประมาณ 900 เมตร สมรรถภาพเพิ่ม 0.3 คะแนนต่อรอบ',
  'ลานออกกำลังกายในสวน กด Enter เลือกท่า ยืดเหยียด วิดพื้น ซิทอัพ สควอต หรือกระโดดตบ อยู่กับที่จนครบชุด เดินออกเท่ากับหยุดกลางคัน สมรรถภาพเพิ่มได้วันละไม่เกิน 1.5 คะแนน ไม่ออกกำลังกายเกิน 3 วันจะค่อยๆ ลดลง สมรรถภาพสูงทำให้เหนื่อยและกระหายช้าลง สูงสุด 100 คือระดับนักกีฬา',
  'ม้านั่งในสวน กด Enter เลือก นั่งพัก หรือ งีบหลับ งีบแล้วความสดชื่นเพิ่มตามเวลาจริง เดินออกเมื่อไรก็ลุกหรือตื่นทันที',
  'กด H ฟังร่างกาย กด S ฟังทักษะชีวิตและสมรรถภาพ กด I ดูกระเป๋าและเงินสด กด R ฟังว่ายืนอยู่ตรงไหนในร้านหรือในสวน ในเมนูโทรศัพท์ ปุ่มของงานที่ทำอยู่ขึ้นเองในหมวดปุ่มตามสถานการณ์',
  'คนรอบตัวได้ยินเสียงของเจ้าทุกอย่าง ประตูร้าน หยิบของ จ่ายเงิน กิน ดื่ม เคาะประตูส่งของ ออกกำลังกาย และเก็บขยะ',
  CRED9];
 /* ---------- รอบ 210 ส่วนที่ 1 ก: ข่าว F5 และคู่มือ U ของเมืองใหญ่ กรุงเทพมหานคร (ผู้บงการสั่ง 6 ธ.ค. 2569 18:39 เปลี่ยนชื่อ ที่นี่ไม่ใช่หมู่บ้านแล้ว และเสียงรถดังขึ้นอีก) ---------- */
 const HEAD10='โลกปัจจุบันเป็นเมืองใหญ่ กรุงเทพมหานคร และเสียงรถดังขึ้น รอบ 210';
 const NB10=['โลกปัจจุบันไม่ใช่หมู่บ้านแล้ว เป็นเมืองใหญ่ กรุงเทพมหานคร ลานประตูมิติ ถนนเลียบเมือง สวนสาธารณะ และร้านสะดวกซื้อ อยู่ในย่านรื่นรมย์ หมู่บ้านรื่นรมย์เป็นหมู่บ้านจัดสรรแห่งหนึ่งในย่านนี้ บ้านทุกหลังอยู่ที่เดิม เลขที่บ้านเดิม',
  'เสียงรถบนถนนเลียบเมืองดังขึ้นอีก และได้ยินจากไกลขึ้น จาก 95 ก้าวเป็น 140 ก้าว เสียงรถในซอยและถนนกลางหมู่บ้านดังขึ้นด้วย ลูปเสียงจราจรต่อเนื่องดังขึ้นเล็กน้อย',
  'กำลังสร้างต่อ ยังไม่เปิดในรอบนี้: รถหลายชนิดที่ค่อยๆ ออกจากซอย ค่อยๆ จอด และหยุดให้คนข้ามทางม้าลาย ย่านใหม่ทั้งสองฝั่งของถนนเลียบเมือง ทางแยก ไฟแดง และชาวเมืองจำนวนมาก'];
 const TT10='กรุงเทพมหานคร โลกปัจจุบัน รอบ 210';
 const G10=['โลกปัจจุบันคือกรุงเทพมหานคร เมืองใหญ่ เข้าทางประตูมิติในหมู่บ้านลำธารใส มาถึงที่ลานประตูมิติของย่านรื่นรมย์',
  'ย่านรื่นรมย์มีถนนเลียบเมือง 4 ช่องทางวิ่ง มีเกาะกลางถนน ข้ามถนนได้ที่ทางม้าลาย 3 แห่ง ฝั่งเหนือคือหมู่บ้านรื่นรมย์ ฝั่งใต้คือสวนสาธารณะ ลานประตูมิติ และร้านสะดวกซื้อ',
  'กด R ฟังว่าอยู่ที่ไหน เกมบอกชื่อที่ ชื่อย่าน และพื้นที่ยืน กด M เลือกที่หมาย แล้วเกมพาเดินไปเอง และข้ามถนนที่ทางม้าลาย',
  'เสียงรถดังขึ้นในรอบนี้ รถบนถนนเลียบเมืองได้ยินไกล 140 ก้าว ฟังทิศของเสียงรถทุกครั้งก่อนข้ามถนน'];
 const gOpen9=()=>{try{menu('คู่มือ '+TT9,G9.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide9',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){MW.er('act','คู่มือรอบ 209',e)}};
 const gPut9=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r209!==gOpen9){O.r209=gOpen9;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT9);if(!e){G.unshift([TT9,G9.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G9.length||e[1].some((t,i)=>t!==G9[i])){e[1]=G9.slice();f++}}}catch(e){}return f};
 const gOpen10=()=>{try{menu('คู่มือ '+TT10,G10.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide10',ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){MW.er('act','คู่มือรอบ 210',e)}};
 const gPut10=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r210!==gOpen10){O.r210=gOpen10;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT10);if(!e){G.unshift([TT10,G10.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==G10.length||e[1].some((t,i)=>t!==G10[i])){e[1]=G10.slice();f++}}}catch(e){}return f};
 let NO=null,NO7=null,NO8=null,NO9=null,NO10=null;/* ข่าวที่ใส่ตอนเริ่ม ตัวซ่อมคืนข่าวชิ้นเดิม ไม่สร้างชิ้นใหม่ (ตัวกวาดข้อมูลรอบ 201 จำข่าวทุกชิ้นตอนเริ่มเกม ชิ้นใหม่ที่หน้าตาเหมือนกันถือว่าข่าวเดิมหาย) */
 const nPut=()=>{try{if(NEWS.some(n=>n&&n.gd==='r206'))return 0;if(NO){NEWS.push(NO);return 1}NO={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-06',c:[C_MAP,C_SYS],gd:'r206',h:HEAD,b:NB.slice()};NEWS.push(NO);return 1}catch(e){MW.er('act','ข่าว',e)}return 0};
 const newsOk=()=>{const n=NEWS.find(x=>x&&x.gd==='r206');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r20[0-5]/.test(String(x.gd||''))&&x.id>=n.id)};
 /* รอบ 207: ข่าวรอบ 207 ใส่หลังข่าวรอบ 206 เสมอ เลขข่าวจึงมากกว่า (เป็นข่าวล่าสุดของรอบ 200 ถึง 207) */
 const nPut7=()=>{try{if(NEWS.some(n=>n&&n.gd==='r207'))return 0;if(!NEWS.some(n=>n&&n.gd==='r206'))nPut();if(NO7){NEWS.push(NO7);return 1}NO7={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-06',c:[C_MAP,C_SYS],gd:'r207',h:HEAD7,b:NB7.slice()};NEWS.push(NO7);return 1}catch(e){MW.er('act','ข่าวรอบ 207',e)}return 0};
 const newsOk7=()=>{const n=NEWS.find(x=>x&&x.gd==='r207');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r20[0-6]/.test(String(x.gd||''))&&x.id>=n.id)};
 /* รอบ 208: ข่าวรอบ 208 ใส่หลังข่าวรอบ 207 เสมอ เลขข่าวจึงมากที่สุด */
 const nPut8=()=>{try{if(NEWS.some(n=>n&&n.gd==='r208'))return 0;if(!NEWS.some(n=>n&&n.gd==='r207'))nPut7();if(NO8){NEWS.push(NO8);return 1}NO8={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-06',c:[C_SYS],gd:'r208',h:HEAD8,b:NB8.slice()};NEWS.push(NO8);return 1}catch(e){MW.er('act','ข่าวรอบ 208',e)}return 0};
 const newsOk8=()=>{const n=NEWS.find(x=>x&&x.gd==='r208');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r20[0-7]/.test(String(x.gd||''))&&x.id>=n.id)};
 /* รอบ 209: ข่าวรอบ 209 ใส่หลังข่าวรอบ 208 เสมอ เลขข่าวจึงมากที่สุด */
 const nPut9=()=>{try{if(NEWS.some(n=>n&&n.gd==='r209'))return 0;if(!NEWS.some(n=>n&&n.gd==='r208'))nPut8();if(NO9){NEWS.push(NO9);return 1}NO9={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-06',c:[C_MAP,C_SYS],gd:'r209',h:HEAD9,b:NB9.slice()};NEWS.push(NO9);return 1}catch(e){MW.er('act','ข่าวรอบ 209',e)}return 0};
 const newsOk9=()=>{const n=NEWS.find(x=>x&&x.gd==='r209');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r20[0-8]/.test(String(x.gd||''))&&x.id>=n.id)};
 const nPut10=()=>{try{if(NEWS.some(n=>n&&n.gd==='r210'))return 0;if(!NEWS.some(n=>n&&n.gd==='r209'))nPut9();if(NO10){NEWS.push(NO10);return 1}NO10={id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-07',c:[C_MAP,C_SYS],gd:'r210',h:HEAD10,b:NB10.slice()};NEWS.push(NO10);return 1}catch(e){MW.er('act','ข่าวรอบ 210',e)}return 0};
 const newsOk10=()=>{const n=NEWS.find(x=>x&&x.gd==='r210');return !!n&&!NEWS.some(x=>x&&x!==n&&/^r20\d$/.test(String(x.gd||''))&&x.id>=n.id)};
 const strOk=t=>typeof t==='string'&&t.trim().length>0&&!BAD.test(t);
 const ALLT=()=>[LORE,TT,CRED,HEAD,HEAD7,HEAD8,HEAD9,HEAD10,MAINL,PADL,PADA].concat(Object.values(TXT),NB,NB7,NB8,NB9,NB10,G7,G9,G10,[TT7,TT9,TT10],LT,LF,SIGN(),Object.values(DO),[VW.n]);
 MW.reg('act',{XS,TXT,LORE,VP,VB,VW,KEY,ACT,cross,go,back,gateV,gateC,sign,lot,clock,bind,gateTick,put,gOpen,gPut,nPut,newsOk,nPut7,newsOk7,nPut8,newsOk8,NB8,HEAD8,nPut9,newsOk9,NB9,HEAD9,TT9,G9,gOpen9,gPut9,nPut10,newsOk10,NB10,HEAD10,TT10,G10,gOpen10,gPut10,NB7,HEAD7,TT7,G7,gOpen7,gPut7,folN,NB,LT,LF,TT,SIGN,ALLT,SAYRX,
  init:()=>{put();bind();gPut();try{renderMob()}catch(e){}},
  start:()=>{nPut();nPut7();nPut8();nPut9();nPut10();gPut();setTimeout(gPut,4000)},
  tick:now=>{gateTick(now);if(now-gpT>=2000){gpT=now;gPut()}},/* คู่มือ U ตามสิทธิ์ล่าสุด (บัญชีที่ได้รับอนุญาตเห็นคู่มือละเอียด) ตรวจทุก 2 วินาที เขียนเฉพาะตอนเนื้อหาไม่ตรง */
  dgh:is=>{try{ALLT().forEach(t=>{if(!strOk(t))is.push('โลกปัจจุบัน การโต้ตอบ: ข้อความเสีย '+String(t).slice(0,40));else if(SAYRX.test(t))is.push('โลกปัจจุบัน การโต้ตอบ: ข้อความไปตรงรูปแบบที่เล่นเสียงประกอบเดิม '+t.slice(0,40))})}catch(e){is.push('โลกปัจจุบัน การโต้ตอบ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 MW.rule('a_vw','ประตูมิติในหมู่บ้านลำธารใสอยู่ในโลกและอยู่ที่เดิม',()=>W.includes(VW)&&VW.x===VP[0]&&VW.y===VP[1]&&VW.z==='v',()=>{put()},{sys:'act'});
 /* สิ่งของได้ประโยคของสิ่งของ (ผู้บงการสั่ง 6 ธ.ค. 2569) ตัวแยกคนกับสิ่งของอยู่ในตัวเกม (objPt) ประตูมิติทั้งสองฝั่ง ป้าย และโต๊ะแลกเงินของโลกปัจจุบันต้องเป็นสิ่งของ ร้านค้าและคนต้องไม่ใช่ */
 MW.rule('a_obj','ประตูมิติและป้ายของโลกปัจจุบันได้ประโยคชนและประโยคเดินถึงของสิ่งของ คนยังได้ประโยคของคน',()=>{const O=window.__OBJPT;if(!O||typeof O.objPt!=='function')return false;const P=(MW.sys.world&&MW.sys.world.PT)||[];return O.objPt(VW)&&P.filter(w=>w.npc).every(w=>O.objPt(w))&&!O.objPt({npc:'gen',n:'ร้านของชำ'})&&!O.objPt({npc:'exch',n:'ผู้แลกเงิน'})},null,{sys:'act',s:1});
 MW.rule('a_npc','บทพูดของประตูมิติและป้ายในโลกปัจจุบัน',()=>Object.keys(HND).every(t=>NPC7[t]===HND[t]&&NPCDO[t]===DO[t]),()=>{put()},{sys:'act'});
 MW.rule('a_key','ปุ่ม Shift เท่ากับ ผูกกับนาฬิกา',()=>KEYS[KEY]===ACT&&A[ACT]===clock,()=>{bind()},{sys:'act'});
 MW.rule('a_main','เมนูโทรศัพท์มีปุ่มนาฬิกาในหมวดแผนที่และเดินทาง',()=>MAIN.some(m=>m&&m[1]===KEY)&&MOBG.some(g=>g&&g[0]==='map'&&Array.isArray(g[2])&&g[2].includes(KEY)),()=>{bind();try{renderMob()}catch(e){}},{sys:'act'});
 MW.rule('a_pad','แผงปุ่มสัมผัสมีปุ่มนาฬิกา',()=>{const P=$('pad');return !P||!!P.querySelector('[data-code="'+KEY+'"]')},()=>{bind()},{sys:'act'});
 MW.rule('a_gate','ผู้ที่ไม่ได้รับอนุญาตไม่ได้อยู่ในโลกปัจจุบัน',()=>!MW.inMw||MW.ok()||!MW.started||Date.now()-MW.started<GRACE,()=>{back(TXT.kick)},{sys:'act',g:6000});
/* รอบ 207: กฎ a_fly a_med a_pet ย้ายไปเป็น b_fly b_med b_pet ของระบบร่างคนธรรมดา (ครอบคลุมดาวเหรินเจียนด้วย) */
 MW.rule('a_news','ข่าว F5 ของรอบ 206 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 206',()=>!MW.started||newsOk(),()=>{nPut()},{sys:'act',g:2000});
 MW.rule('a_news7','ข่าว F5 ของรอบ 207 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 207',()=>!MW.started||newsOk7(),()=>{nPut7()},{sys:'act',g:2000});
 MW.rule('a_news8','ข่าว F5 ของรอบ 208 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 208',()=>!MW.started||newsOk8(),()=>{nPut8()},{sys:'act',g:2000});
 MW.rule('a_news9','ข่าว F5 ของรอบ 209 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 209',()=>!MW.started||newsOk9(),()=>{nPut9()},{sys:'act',g:2000});
 MW.rule('a_guide9','คู่มือละเอียดของชีวิตในเมือง',()=>!!window.__GOPEN&&window.__GOPEN.r209===gOpen9&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT9&&Array.isArray(x[1])&&x[1].length===G9.length),()=>{gPut9()},{sys:'act',g:5000});
 MW.rule('a_news10','ข่าว F5 ของรอบ 210 อยู่และเป็นข่าวล่าสุดของรอบ 200 ถึง 210',()=>!MW.started||newsOk10(),()=>{nPut10()},{sys:'act',g:2000});
 MW.rule('a_guide10','คู่มือละเอียดของเมืองใหญ่ กรุงเทพมหานคร',()=>!!window.__GOPEN&&window.__GOPEN.r210===gOpen10&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT10&&Array.isArray(x[1])&&x[1].length===G10.length),()=>{gPut10()},{sys:'act',g:5000});
 MW.rule('a_guide','คู่มือละเอียดของโลกปัจจุบัน',()=>!!window.__GOPEN&&window.__GOPEN.r206===gOpen&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT&&Array.isArray(x[1])&&x[1].length===GL().length),()=>{gPut()},{sys:'act',g:5000});
 MW.rule('a_guide7','คู่มือละเอียดของร่างคนธรรมดาในโลกมนุษย์',()=>!!window.__GOPEN&&window.__GOPEN.r207===gOpen7&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT7&&Array.isArray(x[1])&&x[1].length===G7.length),()=>{gPut7()},{sys:'act',g:5000});
 MW.rule('a_open','โลกปัจจุบันเปิดให้ผู้เล่นทุกคน (ผู้บงการสั่งเปิด 6 ธ.ค. 2569 รอบ 208 จะปิดได้เมื่อผู้บงการสั่งเท่านั้น)',()=>MW.OPEN===true,()=>{MW.OPEN=true},{sys:'act'});
 MW.rule('a_src','ตัวกันเหาะ นั่งสมาธิ เขตปลอดภัย การชน พื้น และที่อยู่ อยู่ในฟังก์ชันต้นฉบับ (useSlot A.fly save มีตัวห่อของระบบเดิมอยู่ข้างนอก ชุดทดสอบลองกดจริงแทน)',()=>{try{return [canFly,A.med,move,whereTxt].every(f=>typeof f==='function'&&f.toString().includes('__MW'))&&safeAt9.toString().includes('z.mw')&&!!window.__SURF&&window.__SURF.at.toString().includes('__MW')}catch(e){return false}},null,{sys:'act',s:1});
 MW.rule('a_vpos','ประตูมิติในหมู่บ้านและจุดยืนตอนกลับมา อยู่บนพื้นที่เดินได้ ไม่ชิดจุดอื่น',()=>{try{const ok=p=>{const z=zoneAt(p[0],p[1]);return !!z&&z.id==='v'&&!(SOLID.length&&solidAt(p[0],p[1]))&&!W.some(w=>w!==VW&&w.npc&&w.z==='v'&&w.x===p[0]&&w.y===p[1])};return ok(VP)&&ok(VB)&&!W.some(w=>w!==VW&&w.npc&&w.z==='v'&&Math.hypot(w.x-VP[0],w.y-VP[1])<3.2)}catch(e){return false}},null,{sys:'act',s:1});
 MW.rule('a_tele','ฟังก์ชันต้นฉบับ tele ยังทำงานแบบเดิม (ตัวข้ามประตูมิติทำงานเท่ากับ tele ถ้า tele เปลี่ยน ต้องตรวจตัวข้ามประตูมิติด้วย)',()=>{try{return tele.toString().replace(/\s/g,'')==="(x,y,msg)=>{posAllow();if(CAST.on)castCancel();S.x=x;S.y=y;posNote();S.alt=0;S.med=false;walk=false;PEND=null;mode='play';sfx('cast');say(msg)}"}catch(e){return false}},null,{sys:'act',s:1});
})()}catch(e){console.error('R206 act',e);try{bugLog('รอบ 206','การโต้ตอบโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('act','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/audioSystem.js ---- */
/* ===== รอบ 206 ถึง 209 โลกปัจจุบัน ไฟล์ src/modern/systems/audioSystem.js เสียง (กฎหมวด 31 ข้อ 31.6 และกฎเหล็กหมวด 2)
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
       ถนน ทางม้าลาย ทางเดินคอนกรีตในสวน = คอนกรีต (mwconc) / ทางเท้า = แผ่นหิน (mwstone เสียงเดินบนพื้นหินจริง) / ลาน = กระเบื้อง (mwtile) / สนามหญ้า (mwgrass) / ที่ดินว่าง = กรวด (mwgravel ก้าวเดี่ยวชุดใหม่) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const AU=()=>window.__AUDIO,ZID='mw1',BEDN='r_q9bmw1_1',PACK='sfx206a.bin';
 const GRP={mwconc:[8,'เสียงเท้าบนพื้นคอนกรีต ถนน ทางม้าลาย และทางเดินคอนกรีตในสวน'],mwgrass:[8,'เสียงเท้าบนสนามหญ้าในสวนสาธารณะ'],mwgravel:[8,'เสียงเท้าบนกรวดในที่ดินว่าง ก้าวเดี่ยว'],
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
 const SURFT={mwr:'ถนนคอนกรีต',mws:'ทางเท้าปูแผ่นหิน',mwx:'ทางม้าลาย',mwp:'ทางเดินคอนกรีตในสวน',mwq:'ลานปูกระเบื้อง',mwg:'สนามหญ้า',mwv:'ลานกรวด',mwf:'พื้นกระเบื้องในร้านสะดวกซื้อ'};/* ตรงกับ SURFN ในต้นฉบับ (mwf เพิ่มจากไฟล์นี้ รอบ 209) */
 const FSNEW={mwf:{set:'mwtile',r:1,g:.58}};/* รอบ 209: พื้นที่ต้นฉบับยังไม่มี ไฟล์นี้เพิ่มเข้าตารางพื้นของเกมตอนตั้งระบบ ค่าเท่ากับลานปูกระเบื้อง */
 const fsNew=()=>{let f=0;try{const U=AU();if(U&&U.FSURF)Object.keys(FSNEW).forEach(k=>{const q=FSNEW[k],P=U.FSURF[k];if(!P||P.set!==q.set||P.r!==q.r||P.g!==q.g){U.FSURF[k]={set:q.set,r:q.r,g:q.g};f++}});const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(FSNEW).forEach(k=>{if(N[k]!==SURFT[k]){N[k]=SURFT[k];f++}})}catch(e){}return f};
 const SCX={mwcar:['mwcar',.3,60],mwmoto:['mwmoto',.26,90],mwcdoor:['mwcdoor',.3,35],mwlock:['mwlock',.26,35],mwscro:['mwscro',.25,30],mwscrc:['mwscrc',.25,30]};/* ตรงกับ SCNX ในต้นฉบับ (รอบ 207: รถสองแบบแรกเล่นผ่านตัวจัดตารางรถ ไม่ผ่านตัวเล่นเสียงชีวิตแล้ว) */
 const SCB={mwcdoor:.15,mwlock:.1,mwscro:.14,mwscrc:.14};/* น้ำหนักตั้งต้นของ SCN.mw1 รอบ 207 เหลือเสียงบ้าน 4 แบบ (รถย้ายไปตัวจัดตารางรถ) */
 const ZB=['r_mwamb_1',.3,0];/* รอบ 207: ดังขึ้น 10 เดซิเบล (เดิม 0.1) */
 const BEDG=.2985;/* รอบ 207: ความดังลูปประจำเขตในรายการ sfx189 (เดิม 0.0944 ดังขึ้น 10 เดซิเบล) */
 /* ---------- รอบ 207: รถวิ่งบนช่องจราจร ----------
    ชนิดช่องทาง: w น้ำหนักตอนสุ่มช่องทาง v ความเร็ว (ก้าวต่อวินาที 1 ก้าว = 1 เมตร) R ระยะได้ยิน g ความดัง
    ถนนเลียบเมือง 36 ถึง 50 กม./ชม. ซอยและถนนกลางหมู่บ้าน 22 ถึง 30 กม./ชม. (เขตชุมชนต้องขับช้า) */
 const LNP={main:{w:1,v:[10,14],R:140,g:1.52},soi:{w:.5,v:[6,8.5],R:60,g:1},vil:{w:.6,v:[6,8.5],R:60,g:1}};/* รอบ 210: ผู้บงการสั่ง เสียงรถต้องดังขึ้นอีก ถนนเลียบเมืองดังขึ้น 6 เดซิเบล ได้ยินไกลขึ้นจาก 95 เป็น 140 ก้าว ซอยและถนนกลางหมู่บ้านดังขึ้น 4 เดซิเบล (ระยะเดิม) ตัวเล่นเสียงของเกมจำกัดความดังแต่ละจุดไม่เกิน 1.2 และมีตัวจำกัดเสียงแตกที่ปลายทาง *//* รอบ 208: เสียงรถดังขึ้น 2 เดซิเบล (ผู้บงการ: เสียงรถดังขึ้นอีกหน่อย) เดิม .6 .5 .5 */
 const CPK=3.0,NCAR=7;/* ทุกไฟล์รถยนต์ตัดให้ยอดเสียงอยู่ที่วินาทีที่ 3 */
 /* ช่วงห่างระหว่างรถ (วินาที) ตามช่วงเวลา: ถนนเลียบเมือง และถนนในหมู่บ้าน */
 const GAP={main:{rush:[2,4],day:[3,6],eve:[4,7],night:[10,18],late:[18,35]},vil:{rush:[12,22],day:[18,35],eve:[20,40],night:[50,100],late:[90,180]}};/* รอบ 210: ผู้บงการสั่ง รถต้องวิ่งเยอะขึ้น รถผ่านถี่ขึ้นทุกช่วงเวลา (เพดานเสียงของเกมยังกันเสียงทับกันเหมือนเดิม) */
 const TR={nm:0,nv:0,n:0,moto:0,miss:0,far:0,last:'',lane:'',pos:null,bad:0,err:0};
 const HUM={g:0,pan:0,lp:20000,d:-1,on:0,upd:0,err:0,T:0};
 const PLAX={mwtp:[[['r_mwgate_1'],.7,0]],mwtpin:[[['r_mwgate_2'],.7,0]]};/* คนรอบตัวได้ยิน: ออกจากที่เดิม และมาถึงที่ใหม่ */
 /* ---------- รอบ 209: เสียงของชีวิตในเมือง 40 ไฟล์ใหม่ (ชุด FilmCow Recorded เสียงบันทึกจริงทั้งหมด ไม่เคยใช้ในเกม) ----------
    GRP9 ชุดเสียง: [จำนวนไฟล์ หน้าที่ ความดังตอนเจ้าทำเอง] เล่นด้วย fx(ชุด) สุ่มหนึ่งไฟล์ในชุด / fxAt เล่นที่ตำแหน่งในโลก (ขยะในสวน)
    PLA9 รหัสที่คนรอบตัวได้ยิน (ทุกการกระทำของผู้เล่นต้องมีเสียงให้คนอื่นได้ยิน) ส่งด้วย HOOK.mpAct */
 const GRP9={mwsdoor:[2,'ประตูกระจกอัตโนมัติของร้านสะดวกซื้อเลื่อนเปิด',.7],mwchime:[1,'กระดิ่งต้อนรับตอนมีคนเดินผ่านประตูร้านสะดวกซื้อ',.5],mwpickp:[3,'หยิบของห่อพลาสติกจากชั้นวางสินค้า',.75],mwpickb:[3,'หยิบขวดเครื่องดื่มจากชั้นในตู้แช่',.8],
  mwput:[2,'วางของบนเคาน์เตอร์คิดเงิน',.7],mwbeep:[2,'เครื่องอ่านบาร์โค้ดที่เคาน์เตอร์ร้านสะดวกซื้อ',.5],mwrcpt:[1,'รับใบเสร็จและธนบัตรที่เคาน์เตอร์',.7],mwbag:[2,'ถุงพลาสติกใส่ของ',.7],mwmicro:[1,'เตาอุ่นอาหารของร้านดังกริ่งเมื่ออุ่นเสร็จ',.55],
  mwpour:[1,'เทน้ำร้อนใส่บะหมี่ถ้วยที่มุมน้ำร้อน',.7],mwac:[1,'ลูปเสียงเครื่องปรับอากาศในร้านสะดวกซื้อ',.25],mwdrink:[2,'ดื่มน้ำหรือเครื่องดื่มจากขวด',.8],mwgulp:[1,'กลืนอาหารคำสุดท้าย',.7],mwsip:[2,'ดูดเครื่องดื่มจากกล่องหรือกระป๋อง',.75],
  mwwrap:[2,'แกะห่อขนมปังหรือของกิน',.7],mwchips:[2,'ล้วงถุงมันฝรั่งทอดกรอบ',.7],mwbox:[1,'เปิดฝากล่องข้าวหรือถ้วยอาหาร',.75],mwknock:[2,'เคาะประตูรั้วบ้านลูกค้าตอนไปส่งของ',.8],mwrustle:[3,'เก็บขยะใส่ถุงในสวนสาธารณะ',.75],
  mwlitter:[2,'ขยะกระดาษและถุงขยับตามลม บอกตำแหน่งขยะที่ต้องเก็บ',.6],mwcloth:[3,'เสื้อผ้าเสียดสีตอนขยับตัว ออกกำลังกาย หรือนั่งลง',.8],mwgetup:[1,'ลุกขึ้นยืนหลังออกกำลังกายหรือนั่งพัก',.75]};
 const FILES9=[];Object.keys(GRP9).forEach(k=>{for(let i=1;i<=GRP9[k][0];i++)FILES9.push('r_'+k+'_'+i)});
 FILES9.forEach(n=>{const k=/^r_(.+)_\d+$/.exec(n)[1];LAB[n]='โลกปัจจุบัน: '+GRP9[k][1]});
 const g9=k=>{const o=[];for(let i=1;i<=GRP9[k][0];i++)o.push('r_'+k+'_'+i);return o};
 const PLA9={mwsdoor:[[g9('mwsdoor'),.6,0],[g9('mwchime'),.4,.55]],mwpick:[[g9('mwpickp'),.55,0]],mwpay:[[g9('mwbeep'),.4,0],[g9('mwrcpt'),.5,.45],[g9('mwbag'),.5,1.1]],mweat:[[g9('mwwrap').concat(g9('mwbox')),.5,0]],mwdrink:[[g9('mwdrink'),.55,0]],
  mwknock:[[g9('mwknock'),.75,0]],mwfit:[[g9('mwcloth'),.55,0]],mwlitp:[[g9('mwrustle'),.6,0]],mwsit:[[g9('mwcloth'),.5,0]],mwup:[[g9('mwgetup'),.5,0]],mwhot:[[g9('mwpour'),.55,0]]};
 const PLR9={mwsdoor:35,mwknock:40},PLRD=25;/* ระยะที่คนรอบตัวได้ยิน (ก้าว) ประตูร้านและเสียงเคาะประตูดังไกลกว่าเสียงหยิบของ */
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
  return [P1,['r_mwamb_1','r_mwroad_1','r_mwmoto_1'].concat(FILES.filter(n=>/^r_mwcar_/.test(n)))]};/* รอบ 209: เสียงชีวิตในเมือง 40 ไฟล์ไม่อยู่ในรายการนี้ ถอดรหัสตามที่อยู่และสิ่งที่ทำ (want9 ด้านล่าง บั๊ก B209-07) */
 const want=urg=>{try{const U=AU();if(!U||!U.knWant||!U.KN)return 0;const nd=n=>U.KN.url[n]&&!U.KN.buf[n],W2=wantL(),P1=W2[0].filter(nd),P2=W2[1].filter(nd);
   /* ตัวคิวของเกมแทรกเสียงด่วนทีละไฟล์ที่หน้าคิว (ไฟล์ท้ายรายการไปอยู่หน้าสุด) จึงส่งแบบกลับลำดับ ไฟล์ที่จำเป็นที่สุดถูกถอดรหัสก่อน */
   if(P1.length)U.knWant(urg?P1.slice().reverse():P1,urg?1:0);if(P2.length)U.knWant(P2,0);if(P1.length||P2.length)AS.want++;return P1.length+P2.length}catch(e){MW.er('audio','เตรียมเสียง',e);return 0}};
 const ftRdy=()=>{try{const U=AU(),c=curSet();if(!U||!U.KN||!c)return true;return FOOT.some(n=>setOf(n)===c&&!!U.KN.buf[n])}catch(e){return false}};
 /* เล่นเสียงของเจ้าเอง ยังถอดรหัสไม่เสร็จลองใหม่ทุก 0.25 วินาที ไม่เกิน 3 ครั้ง */
 const play=(n,o,tr)=>{try{const r=HOOK.envK(n,o);if(r){AS.xing++;return true}if((tr|0)<3){AS.late++;setTimeout(()=>play(n,o,(tr|0)+1),250)}else AS.miss++;return false}catch(e){MW.er('audio','เล่นเสียง '+n,e);return false}};
 /* รอบ 209: เล่นเสียงชีวิตในเมืองของเจ้าเอง (สุ่มหนึ่งไฟล์ในชุด) dl = หน่วงกี่วินาที gain = ความดัง (ไม่ใส่ใช้ค่าของชุด) */
 const pick9=g=>{const q=GRP9[g];return q?'r_'+g+'_'+(1+Math.floor(Math.random()*q[0])):''};
 const fx=(g,dl,gain)=>{try{const n=pick9(g);if(!n)return false;F9.n++;F9.last=n;const o={g:Math.min(1,gain>0?gain:GRP9[g][2]),bus:'sfx',att:.005,rel:.08};if(dl>0)o.at=dl;return !!play(n,o)}catch(e){F9.err++;MW.er('audio','เสียงชีวิตในเมือง '+g,e);return false}};
 const fxAt=(g,x,y,R,gain)=>{try{const n=pick9(g);if(!n)return false;F9.at++;F9.last=n;return !!HOOK.sndAt(n,x,y,R||30,gain==null?.5:gain)}catch(e){F9.err++;MW.er('audio','เสียงที่ตำแหน่ง '+g,e);return false}};
 /* รอบ 209 (บั๊ก B209-07): ตัวคิวเสียงของเกมเก็บเสียงที่ถอดรหัสแล้วนอกชุดหลักได้รวม 240 วินาที เกินแล้วทิ้งไฟล์ที่ไม่ได้ใช้นานที่สุดก่อน และทิ้งทุกไฟล์ที่ไม่ได้ใช้เกิน 6 นาที
    ไฟล์ที่ถูกขอไว้ตอนเข้าโลกแต่ยังไม่เคยเล่น (ชุดเสียงเท้าของพื้นที่ยังไม่ได้เหยียบ) จึงถูกทิ้งก่อน ก้าวแรกบนพื้นนั้นเงียบ รุ่นแรกของรอบนี้ขอถอดรหัสเสียงชีวิตในเมืองทั้ง 40 ไฟล์ (60 วินาที) ตอนเข้าโลก ทำให้ชนเพดานทันที
    แก้สองทาง: 1) เสียงชีวิตในเมืองถอดรหัสเป็นกลุ่มตามที่อยู่และสิ่งที่ทำ (CTX9) ไม่ถอดทั้งหมดตอนเข้าโลก 2) ระหว่างอยู่ในโลกปัจจุบัน แตะเวลาใช้ล่าสุดของชุดเสียงเท้า เสียงประตูมิติ และกลุ่มที่กำลังใช้ ทุก 2 วินาที ตัวทิ้งเสียงจึงไม่เลือกไฟล์พวกนี้ (ยืนนิ่งทำงานแคชเชียร์หรืองีบบนม้านั่งนานเกิน 6 นาทีแล้วก้าวแรกยังมีเสียง) */
 const CTX9={store:['mwsdoor','mwchime','mwpickp','mwpickb','mwput','mwbeep','mwrcpt','mwbag','mwmicro','mwpour'],instore:['mwac'],eat:['mwdrink','mwgulp','mwsip','mwwrap','mwchips','mwbox'],del:['mwknock','mwbag'],park:['mwrustle','mwlitter'],fit:['mwcloth','mwgetup']};
 const ctx9=()=>{const out=[];try{if(!MW.inMw)return out;const W0=MW.sys.world,JB=MW.sys.job,LF=MW.sys.life;if(!W0||!W0.STO)return out;const lx=S.x-W0.X0,ly=S.y-W0.Y0,nr=(r,m)=>lx>=r[0]-m&&lx<=r[2]+m&&ly>=r[1]-m&&ly<=r[3]+m,np=(t,m)=>W0.PT.some(p=>p.npc===t&&Math.abs(p.x-S.x)<=m&&Math.abs(p.y-S.y)<=m);
   if(nr(W0.STO.plot,30))out.push('store');if(nr(W0.STO.b,8))out.push('instore');
   if(LF&&LF.edible&&LF.edible().length)out.push('eat');
   if(JB&&JB.J&&JB.J.k==='del')out.push('del');
   if((JB&&JB.J&&(JB.J.k==='park'||JB.J.lit.length>0))||np('mwpark',12))out.push('park');
   if((LF&&LF.L&&(LF.L.ex||LF.L.sit))||np('mwfit',30)||np('mwbench',30))out.push('fit')}catch(e){F9.err++;MW.er('audio','กลุ่มเสียงตามที่อยู่',e)}return out};
 const ctxFiles=()=>{const o=[];ctx9().forEach(c=>(CTX9[c]||[]).forEach(g=>g9(g).forEach(n=>{if(!o.includes(n))o.push(n)})));return o};
 const want9=()=>{try{const U=AU();if(!U||!U.knWant||!U.KN||!MW.inMw)return 0;const now=Date.now(),C=ctx9(),L=ctxFiles(),nd=L.filter(n=>U.KN.url[n]&&!U.KN.buf[n]);F9.ctx=C.join(' ');if(nd.length){U.knWant(nd,0);F9.want++}
   if(U.KN.use){wantL()[0].concat(L).forEach(n=>{if(U.KN.buf[n])U.KN.use[n]=now});F9.keep++}return nd.length}catch(e){F9.err++;MW.er('audio','เตรียมเสียงชีวิตในเมือง',e);return 0}};
 const setsRdy=()=>{try{const U=AU();if(!U||!U.KN)return true;return FORD.every(st=>FOOT.some(n=>setOf(n)===st&&!!U.KN.buf[n]))}catch(e){return false}};
 /* ลูปเสียงเครื่องปรับอากาศ ดังเฉพาะตอนอยู่ในร้านสะดวกซื้อ (ชั้นเสียง mwst) เริ่มเมื่อไฟล์ถอดรหัสเสร็จแล้วเท่านั้น (ยังไม่เสร็จขอถอดด่วนแล้วลองใหม่รอบถัดไป 0.3 วินาที) */
 const stAmb=now=>{try{if(now-(F9.T||0)<300)return;F9.T=now;if(typeof HOOK.bedSet!=='function')return;const SH=MW.sys.shop,inS=!!(MW.inMw&&SH&&SH.inStore&&SH.inStore()&&ambOn&&!document.hidden);
   if(inS){const U=AU();if(!U||!U.KN||!U.KN.buf.r_mwac_1){if(U&&U.knWant&&!F9.amb)U.knWant('r_mwac_1',1);if(!F9.amb)return}HOOK.bedSet('mwst','r_mwac_1',GRP9.mwac[2]*(U&&U.med?U.med():1),0,20000,1,.5);if(!F9.amb){F9.amb=1;F9.ambN++}}else if(F9.amb){HOOK.bedSet('mwst',null,0);F9.amb=0}}catch(e){F9.err++;MW.er('audio','ลูปเสียงในร้าน',e)}};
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
 const labels=()=>{let f=0;try{const U=window.__KNUSE=window.__KNUSE||[];Object.keys(LAB).forEach(n=>{if(!U.some(a=>a&&a[0]===n&&a[1]===LAB[n])){U.push([n,LAB[n]]);f++}})}catch(e){}AS.lab+=f;return f};
 /* ระยะจากผู้ฟังถึงเส้นช่องทาง (พิกัดในเขต) s = ระยะตามเส้นของจุดที่ใกล้ที่สุด d = ระยะตั้งฉาก */
 const proj=(L,x,y)=>{const a=L[1],b=L[2],vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy),ux=vx/len,uy=vy/len;let s=(x-a[0])*ux+(y-a[1])*uy;s=Math.max(0,Math.min(len,s));const qx=a[0]+ux*s,qy=a[1]+uy*s;return{s,len,ux,uy,d:Math.hypot(x-qx,y-qy),qx,qy}};
 const todOf=()=>{try{const T0=MW.sys.time,p=T0.parts(),h=p.h;if(T0.rushOf(p))return 'rush';if(h>=0&&h<5)return 'late';if(h>=22||h<6)return 'night';if(h>=17)return 'eve';return 'day'}catch(e){return 'day'}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 /* รถหนึ่งคันบนช่องทาง L: ทาง pos(t) ให้ HOOK.mvEmit คิดความดังและซ้ายขวาทุก 0.1 วินาที รถอยู่นอกปลายช่องทาง = ยังไม่เข้าแผนที่หรือออกไปแล้ว (เงียบ) */
 const carPath=(L,q,v,moto,W0)=>{const a=L[1];if(moto){const s0=Math.max(0,Math.min(q.len,q.s+rnd(-18,18))),vm=v*1.25,ac=3.2;
    return t=>{const tt=Math.max(0,t-1.2),s1=tt<vm/ac?.5*ac*tt*tt:(vm*vm/(2*ac))+vm*(tt-vm/ac),s=s0+s1;return s>q.len?null:[W0.X0+a[0]+q.ux*s,W0.Y0+a[1]+q.uy*s]}}
   return t=>{const s=q.s+v*(t-CPK);return(s<0||s>q.len)?null:[W0.X0+a[0]+q.ux*s,W0.Y0+a[1]+q.uy*s]}};
 const carOne=(kind,now)=>{try{const W0=MW.sys.world;if(!W0||!HOOK.mvEmit)return 0;const lx=S.x-W0.X0,ly=S.y-W0.Y0;
   const C=W0.LANES.filter(L=>(kind==='main')===(L[3]==='main')).map(L=>({L,q:proj(L,lx,ly)})).filter(c=>c.q.d<=LNP[c.L[3]].R*.8);
   if(!C.length){TR.far++;return 0}let tw=0;C.forEach(c=>{c.w=LNP[c.L[3]].w*Math.max(.05,1-c.q.d/LNP[c.L[3]].R);tw+=c.w});let r=Math.random()*tw,c=C[0];for(const x of C){r-=x.w;if(r<=0){c=x;break}}
   const P=LNP[c.L[3]],moto=Math.random()<(kind==='main'?.18:.3),name=moto?'r_mwmoto_1':'r_mwcar_'+(1+Math.floor(Math.random()*NCAR)),v=rnd(P.v[0],P.v[1]);
   const pos=carPath(c.L,c.q,v,moto,W0);const tt=HOOK.mvEmit(name,pos,{g:P.g*(moto?.85:1),R:P.R,bus:'amb'});
   if(tt>0){TR.n++;if(moto)TR.moto++;TR.last=name;TR.lane=c.L[0];TR.pos=pos;return tt}TR.miss++;want(0);return 0}catch(e){TR.err++;MW.er('audio','รถวิ่งบนช่องจราจร',e);return 0}};
 /* ตัวจัดตารางรถ: ถนนเลียบเมืองกับถนนในหมู่บ้านแยกตารางกัน */
 const inSto=()=>{try{const P=MW.sys.shop;return !!(P&&P.inStore&&P.inStore())}catch(e){return false}};/* รอบ 210: ผู้บงการสั่ง เข้าร้านสะดวกซื้อแล้วเสียงข้างนอกต้องเงียบ ในร้านไม่มีรถวิ่งผ่านให้ได้ยิน ลูปจราจรเหลือเบามากแบบเสียงลอดกระจก */
 const traffic=now=>{if(!MW.inMw||!ambOn||document.hidden||inSto())return;let t;try{t=todOf()}catch(e){t='day'}
   if(now>=TR.nm){const g=GAP.main[t]||GAP.main.day,ok=carOne('main',now);TR.nm=now+(ok?rnd(g[0],g[1])*1000:4000)}
   if(now>=TR.nv){const g=GAP.vil[t]||GAP.vil.day,ok=carOne('vil',now);TR.nv=now+(ok?rnd(g[0],g[1])*1000:6000)}};
 /* เสียงบ้าน: ประตูรถและล็อกรถที่ประตูรั้ว ประตูมุ้งลวดที่หน้าตัวบ้าน ของบ้านที่อยู่ห่าง 10 ถึง 40 ก้าว */
 const houseAt=(ev)=>{const W0=MW.sys.world;if(!W0)return null;const lx=S.x-W0.X0,ly=S.y-W0.Y0,L=[];
   W0.ROWS.forEach(r=>{if(ly<r.y0-45||ly>r.y1+45)return;for(let i=0;i<r.n;i++){const u=W0.unit(r,i),gx=u.g0,gy=u.fy,d=Math.hypot(gx-lx,gy-ly);if(d<10||d>40)continue;
     const hx=Math.floor((u.hb[0]+u.hb[2])/2),hy=r.f==='N'?u.hb[1]:u.hb[3];/* พิกัดเป็นจำนวนเต็ม (ช่องจริงในกริด) */L.push(ev==='mwscro'||ev==='mwscrc'?[hx,hy]:[gx,gy+(r.f==='N'?1:-1)])}});
   if(!L.length)return null;const p=L[Math.floor(Math.random()*L.length)];return[W0.X0+p[0],W0.Y0+p[1]]};
 const HS={n:0,none:0,err:0,last:null};
 const scnPlay=ev=>{try{if(!MW.inMw)return false;if(ev==='mwcar'||ev==='mwmoto')return false;const sc=SCX[ev];if(!sc)return false;const p=houseAt(ev);if(!p){HS.none++;return false}
   const ok=!!HOOK.sndAt(sc[0],p[0],p[1],sc[2],sc[1]);if(ok){HS.n++;HS.last=[ev,p[0],p[1]]}return ok}catch(e){HS.err++;MW.er('audio','เสียงบ้าน',e);return false}};
 /* ลูปเสียงจราจรจากถนนเลียบเมือง: ระยะถึงแถบถนน ความดังลดตามระยะยกกำลัง 1.5 ทิศจากจุดบนถนนที่ใกล้ที่สุด ไกลกว่า 20 ก้าวเริ่มทึบ หลังกำแพงหมู่บ้านลดลงอีก */
 const HR=150,HG=.42;/* รอบ 210: ลูปเสียงจราจรดังขึ้น 3 เดซิเบล (เดิม .3) */
 const humOf=()=>{const W0=MW.sys.world,lx=S.x-W0.X0,ly=S.y-W0.Y0,y0=W0.RD.w0,y1=W0.RD.e1,qy=Math.max(y0,Math.min(y1,ly)),qx=Math.max(2,Math.min(598,lx)),d=Math.max(0,Math.abs(ly-qy)+Math.max(0,Math.abs(lx-qx)));
   if(d>=HR)return{g:0,pan:0,lp:20000,d};const t=todOf(),tf=t==='rush'?1.25:t==='day'?1:t==='eve'?.9:t==='night'?.55:.35,wall=ly<W0.RD.sn0-1?.6:1;
   const p=HOOK.spAt?HOOK.spAt(W0.X0+qx,W0.Y0+qy,HR+5):null;const lp=d<20?20000:Math.max(1600,14000*(1-(d-20)/(HR-20))+1600)*(wall<1?.5:1);
   return{g:HG*Math.pow(1-d/HR,1.5)*tf*wall*(inSto()?.12:1),pan:d<2?0:(p?p.pan:0),lp,d}};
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
 const own=()=>{const o=[];try{const U=AU(),M=man(),mine=new Set(FILES.concat([BEDN],FILES9));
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
 const FXU={mwsdoor:'shop',mwchime:'shop',mwpickp:'shop',mwpickb:'shop',mwput:'shop',mwbeep:'shop',mwrcpt:'shop',mwbag:'shop',mwmicro:'shop',mwpour:'shop',mwac:'audio',mwdrink:'life',mwgulp:'life',mwsip:'life',mwwrap:'life',mwchips:'life',mwbox:'life',mwknock:'job',mwrustle:'job',mwlitter:'job',mwcloth:'life',mwgetup:'life'};
 const used9=()=>Object.keys(GRP9).filter(k=>!FXU[k]||!MW.sys[FXU[k]]);
 const fsurfOk=()=>{const U=AU();return !!U&&!!U.FSURF&&!!AS.fsg&&Object.keys(FS).every(k=>{const P=U.FSURF[k],q=AS.fsg[k];return !!P&&!!q&&P.set===FS[k]&&P.set===q.set&&P.r===q.r&&P.g===q.g&&P.r===1&&P.g>0&&P.g<=1})};
 MW.reg('audio',{FILES,LAB,FOOT,FSETS,GRP,FS,SURFT,SCX,SCB,ZB,BEDG,PLAX,AS,BEDN,PACK,FORD,wantL,curSet,ftRdy,want,play,xing,beacon,scnW,scnSet,reg,labels,snap,own,used,fsurfOk,packI,
  GRP9,FILES9,PLA9,PLR9,F9,FXU,fx,fxAt,stAmb,used9,fsNew,FSNEW,CTX9,ctx9,ctxFiles,want9,setsRdy,
  LNP,GAP,CPK,NCAR,TR,HUM,HS,HR,HG,proj,todOf,carPath,carOne,traffic,houseAt,scnPlay,humOf,hum,
  init:()=>{fsNew();snap();reg();labels();MW.scnPlay=scnPlay},
  start:()=>{fsNew();snap();reg();labels();setTimeout(()=>{reg();labels()},3000)},
  enter:()=>{bT=0;AS.inT=Date.now();AS.wT=0;want(1);scnSet();TR.nm=Date.now()+1500;TR.nv=Date.now()+8000},
  leave:()=>{bT=0;AS.scn='';try{if(typeof HOOK.bedSet==='function'){HOOK.bedSet('mwrd',null,0);HOOK.bedSet('mwst',null,0)}}catch(e){}HUM.on=0;HUM.g=0;F9.amb=0},
  tick:now=>{beacon(now);traffic(now);hum(now);stAmb(now);if(now-(AS.wT||0)>2000){AS.wT=now;if(near())want(0);if(MW.inMw){scnSet();want9()}}},
  dgh:is=>{try{own().forEach(w=>is.push('โลกปัจจุบัน เสียง: '+w));const nu=used();if(nu.length)is.push('โลกปัจจุบัน เสียง: ไฟล์ที่ไม่มีที่ใช้ '+nu.join(' '))}catch(e){is.push('โลกปัจจุบัน เสียง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'audio'},o||{}));
 R('au_files','ไฟล์เสียงของโลกปัจจุบันทุกไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 206 หรือรอบ 207 ครบ',()=>{const U=AU();return !!U&&FILES.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 20[67]$/.test(String(U.KNBY[n]||'')))},null,{s:1});
 R('au_ft','ชุดเสียงเท้าของโลกปัจจุบันครบ 5 ชุด จำนวนไฟล์ตามที่ประกาศ',()=>{const U=AU();return !!U&&!!U.FT&&FSETS.every(k=>same(U.FT[k],AS.ft&&AS.ft[k])&&U.FT[k].length===GRP[k][0])},()=>{const U=AU();snap();FSETS.forEach(k=>{if(AS.ft&&AS.ft[k])U.FT[k]=AS.ft[k].slice()})});
 R('au_fdif','พื้นต่างวัสดุของโลกปัจจุบันใช้ชุดเสียงเท้าต่างกัน (ถนนคอนกรีต ทางเท้าแผ่นหิน ลานกระเบื้อง สนามหญ้า ลานกรวด)',()=>new Set(['mwr','mws','mwq','mwg','mwv'].map(k=>FS[k])).size===5&&FS.mwx===FS.mwr&&FS.mwp===FS.mwr,null,{s:1});
 R('au_fsurf','พื้น 8 แบบของโลกปัจจุบันชี้ไปชุดเสียงเท้าที่ถูกต้อง ความดังตามที่ประกาศ',fsurfOk,()=>{const U=AU();fsNew();snap();Object.keys(FS).forEach(k=>{const q=AS.fsg&&AS.fsg[k];if(q)U.FSURF[k]={set:q.set,r:q.r,g:q.g}})});
 R('au_surfn','ชื่อพื้นที่เกมบอกตอนเปลี่ยนพื้นในโลกปัจจุบัน',()=>{const N=window.__SURF&&window.__SURF.SURFN;return !!N&&Object.keys(SURFT).every(k=>N[k]===SURFT[k])},()=>{const N=window.__SURF&&window.__SURF.SURFN;if(N)Object.keys(SURFT).forEach(k=>{N[k]=SURFT[k]})});
 R('au_scnx','เสียงชีวิตในย่านทั้ง 6 แบบอยู่ในตาราง (รถสองแบบใช้ค่าระยะและความดังจากตารางนี้ร่วมกับตัวจัดตารางรถ)',()=>{const U=AU();return !!U&&!!U.SCNX&&Object.keys(SCX).every(k=>same(U.SCNX[k],SCX[k]))},()=>{const U=AU();if(U&&U.SCNX)Object.keys(SCX).forEach(k=>{U.SCNX[k]=SCX[k].slice()})});
 R('au_scn','เขตหมู่บ้านรื่นรมย์มีรายการเสียงชีวิตของบ้านครบ 4 แบบ (เสียงรถอยู่ตัวจัดตารางรถ)',()=>{const U=AU();const L=U&&U.SCN&&U.SCN[ZID];return Array.isArray(L)&&L.length===4&&L.every(e=>Array.isArray(e)&&!!SCB[e[0]]&&e[1]>0)},()=>{const U=AU();AS.scn='';if(!scnSet()&&U&&U.SCN)U.SCN[ZID]=Object.keys(SCB).map(k=>[k,SCB[k]])});
 R('au_zbed','ลูปสำรองบรรยากาศของหมู่บ้านรื่นรมย์ (รอบ 207 ดังขึ้น 10 เดซิเบล)',()=>{const U=AU();return !!U&&!!U.ZBED&&same(U.ZBED[ZID],ZB)},()=>{const U=AU();if(U&&U.ZBED)U.ZBED[ZID]=ZB.slice()});
 R('au_pla','รหัสเสียงข้ามประตูมิติให้คนรอบตัวลงทะเบียนครบ',()=>{const U=AU();return !!U&&U.ACTREG.includes('mwtp')&&U.ACTRX.includes('mwtpin')&&Object.keys(PLAX).every(c=>same(U.PLA[c],PLAX[c]))},()=>{reg()});
 R('au_lab','ป้ายหน้าที่ของไฟล์เสียงใหม่ในคลังเสียง',()=>{const U=window.__KNUSE;return Array.isArray(U)&&Object.keys(LAB).every(n=>U.some(a=>a&&a[0]===n&&a[1]===LAB[n]))},()=>{labels()});
 R('au_role','เสียงประตูมิติในหมู่บ้านลำธารใสเป็นไฟล์ใหม่',()=>{const U=AU();return !!U&&!!U.ROLE.n_mwgv&&same(U.KNB.n_mwgv,['r_mwgate_2'])&&Array.isArray(U.ROLE.n_mwgv.kn)&&U.ROLE.n_mwgv.kn.length===1&&U.ROLE.n_mwgv.kn[0].kn==='r_mwgate_2'},null,{s:1});
 R('au_mus','ทำนองดนตรีของหมู่บ้านรื่นรมย์ (เครื่องดนตรีจีนโบราณ ทำนองของตัวเอง)',()=>{const U=AU();const m=U&&U.MSTY&&U.MSTY.mwres;return !!m&&m.bpm>0&&!['village','city','rjcity','rjtea'].some(k=>same(U.MSTY[k],m))},null,{s:1});
 R('au_man','รายการชุดเสียงมีลูปประจำเขต (ความดังรอบ 207) และเสียงชนผนังของหมู่บ้านรื่นรมย์ ในชุด '+PACK,()=>{const M=man();if(!M)return true;const i=packI(),b=M.beds&&M.beds[ZID];return i>=0&&!!b&&b[0]===BEDN&&b[1]===i&&b[6]===BEDG&&!!(M.wb192&&M.wb192.p&&Array.isArray(M.wb192.p[ZID]))&&!!(M.by&&M.by[BEDN])},null,{s:1});
 R('au_bed','ลูปประจำเขตพร้อมใช้หลังชุดเสียง '+PACK+' โหลดเสร็จ',()=>{const X=window.__SFXX189,i=packI(),U=AU();return i<0||!X||!X.blob||!X.blob[i]||!!(U&&U.KN.url[BEDN])},null,{g:5000});
 /* รอบ 209: เสียงของชีวิตในเมือง */
 R('au_files9','ไฟล์เสียงของชีวิตในเมืองครบ 40 ไฟล์ ฝังในชุดเสียงหลัก มีที่มาและป้ายรอบ 209',()=>{const U=AU();return !!U&&FILES9.length===40&&FILES9.every(n=>U.KN.url[n]&&U.KN.bytes[n]&&/รอบ 209$/.test(String(U.KNBY[n]||'')))},null,{s:1});
 R('au_pla9','รหัสเสียงของชีวิตในเมืองให้คนรอบตัวลงทะเบียนครบ (ประตูร้าน หยิบของ จ่ายเงิน กิน ดื่ม เคาะประตู ออกกำลังกาย เก็บขยะ นั่ง ลุก เทน้ำร้อน)',()=>{const U=AU();return !!U&&Object.keys(PLA9).every(c=>/^[a-z0-9]{1,10}$/.test(c)&&U.ACTREG.includes(c)&&same(U.PLA[c],PLA9[c])&&U.PLR[c]===(PLR9[c]||PLRD))},()=>{reg()});
 R('au_used9','ไฟล์เสียงของชีวิตในเมืองทุกชุดมีที่ใช้ในเกม',()=>used9().length===0&&Object.keys(PLA9).every(c=>PLA9[c].every(a=>a[0].length>0&&a[0].every(x=>FILES9.includes(x)))),null,{s:1});
 R('au_fx9','ตัวเล่นเสียงของชีวิตในเมืองไม่ผิดพลาด',()=>F9.err===0,null);
 R('au_ctx9','เสียงชีวิตในเมืองทุกชุดอยู่ในกลุ่มถอดรหัสตามที่อยู่ ไม่อยู่ในรายการถอดรหัสตอนเข้าโลก ความยาวรวมไม่เกิน 70 วินาที (กันชนเพดานเสียงที่ถอดรหัสแล้วของเกม)',()=>{const U=AU(),A=[].concat(...Object.keys(CTX9).map(c=>CTX9[c]));return !!U&&Object.keys(GRP9).every(g=>A.includes(g))&&A.every(g=>!!GRP9[g])&&!wantL()[1].some(n=>FILES9.includes(n))&&!wantL()[0].some(n=>FILES9.includes(n))&&FILES9.reduce((a,n)=>a+(+U.KN.dur[n]||0),0)<=70},null,{s:1});
 R('au_keep9','อยู่ในโลกปัจจุบันเกิน 20 วินาทีแล้ว ชุดเสียงเท้าทุกพื้นยังถอดรหัสพร้อมเล่น (ไม่ถูกตัวทิ้งเสียงของเกมทิ้ง)',()=>!MW.inMw||document.hidden||Date.now()-(AS.inT||0)<20000||setsRdy(),()=>{want(1)},{g:15000});
 R('au_stamb','ลูปเสียงเครื่องปรับอากาศดังเฉพาะตอนอยู่ในร้านสะดวกซื้อ',()=>{const SH=MW.sys.shop;return !F9.amb||!!(MW.inMw&&SH&&SH.inStore&&SH.inStore())},()=>{try{HOOK.bedSet('mwst',null,0)}catch(e){}F9.amb=0},{g:3000});
 R('au_own','ไฟล์เสียงใหม่มีเจ้าของเดียว และตารางของโลกปัจจุบันใช้แต่ไฟล์ใหม่',()=>own().length===0,null,{s:1});
 R('au_used','ไฟล์เสียงใหม่ทุกไฟล์มีที่ใช้ในเกม',()=>used().length===0,null,{s:1});
 /* รอบ 207: รถบนช่องจราจร ลูปเสียงจราจร และเสียงบ้าน */
 R('au_scp','ตัวเล่นเสียงชีวิตของเกมถามระบบเสียงของโลกปัจจุบัน (เสียงบ้านเกิดที่บ้านจริง)',()=>MW.scnPlay===scnPlay,()=>{MW.scnPlay=scnPlay});
 R('au_mv','ตัวเล่นเสียงเคลื่อนที่และชั้นเสียงลูปของเกม (HOOK.mvEmit HOOK.bedSet) พร้อมใช้',()=>typeof HOOK.mvEmit==='function'&&typeof HOOK.bedSet==='function'&&typeof HOOK.sndAt==='function',null,{s:1});
 R('au_road','เสียงรถที่เล่นล่าสุดอยู่บนผิวถนนตลอดทาง (ตรวจทางทุก 0.5 วินาที)',()=>{if(!TR.pos)return true;const W0=MW.sys.world;for(let t=0;t<=10;t+=.5){const p=TR.pos(t);if(!p)continue;const k=W0.tileAt(Math.round(p[0]),Math.round(p[1]));if(k!==W0.T.ROAD&&k!==W0.T.CROSS){TR.bad++;return false}}return true},()=>{TR.pos=null},{g:500});
 R('au_trerr','ตัวจัดตารางรถ ลูปเสียงจราจร และเสียงบ้านไม่ผิดพลาด',()=>TR.err===0&&HUM.err===0&&HS.err===0,null);
 R('au_hum','ลูปเสียงจราจรดังเฉพาะในโลกปัจจุบันตอนเปิดเสียงบรรยากาศ',()=>MW.inMw||!HUM.on,()=>{try{HOOK.bedSet('mwrd',null,0)}catch(e){}HUM.on=0;HUM.g=0},{g:3000});
 R('au_trq','ตัวจัดตารางรถเดินต่อเนื่อง (เวลานัดรถคันถัดไปไม่ค้างในอดีตนานเกิน 60 วินาที)',()=>!MW.inMw||document.hidden||!ambOn||(Date.now()-TR.nm<60000&&Date.now()-TR.nv<60000),()=>{TR.nm=Date.now()+1000;TR.nv=Date.now()+5000},{g:5000});
 R('au_ftrdy','อยู่ในโลกปัจจุบันเกิน 5 วินาทีแล้ว ชุดเสียงเท้าของพื้นที่ยืนอยู่ถอดรหัสพร้อมเล่น (ไม่มีก้าวเงียบ)',()=>!MW.inMw||Date.now()-(AS.inT||0)<5000||ftRdy(),()=>{want(1)},{g:5000});
})()}catch(e){console.error('R206 audio',e);try{bugLog('รอบ 206','เสียงโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('audio','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/databaseSystem.js ---- */
/* ===== รอบ 206 โลกปัจจุบัน ไฟล์ src/modern/systems/databaseSystem.js ตรวจข้อมูลก่อนบันทึก และบันทึกเหตุการณ์ (กฎหมวด 31 ข้อ 31.4.11 และ 31.4.13)
   ฟังก์ชันต้นฉบับ save เรียก MW.preSave ทุกครั้งก่อนบันทึก (ทุก 1 ถึง 5 วินาทีตามปกติของเกม): ตรวจ S.mw ด้วยตัวตรวจของศูนย์กลางสถานะ ค่าที่ซ่อมได้โดยไม่เสี่ยงซ่อมก่อนบันทึก
     ไม่ขวางการบันทึกเด็ดขาด (ขวางแล้วความคืบหน้าอื่นของผู้เล่นจะหาย) ใช้เวลาน้อยมาก (S.mw มีไม่กี่ช่อง) และไม่พัง (ห่อกันพังทุกขั้น)
   เฟส 1 ไม่มีช่องใหม่ในฐานข้อมูลออนไลน์ ข้อมูลโลกปัจจุบันไปกับเซฟเดิมของผู้เล่นเท่านั้น ไม่ต้องวางกฎฐานข้อมูลใหม่
   ข้อมูลที่ผู้เล่นคนอื่นต้องเห็น (บ้าน ร้าน ธุรกิจ ป้ายราคา) เริ่มเฟส 2 ขึ้นไป ใช้ช่องฐานข้อมูลเดิมก่อนเสมอ ถ้าต้องเพิ่มช่อง ต้องเขียนกฎให้ผู้บงการวางก่อนลงเว็บ
   ขนาดของ S.mw ต้องไม่เกิน 4,000 ตัวอักษร (กันเซฟใหญ่เกินเพดาน 1.9 ล้านตัวอักษร) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const MAXLEN=4000;
 const D={n:0,fix:0,err:0,last:0,ms:0,len:0,big:0};
 const STM=()=>MW.sys.state&&MW.sys.state.ST;
 /* จดเวลาทุกครั้งที่ถูกเรียก รวมถึงผู้เล่นที่ยังไม่เคยมาโลกปัจจุบัน (ไม่มี S.mw) กฎ d_run ดูเวลานี้ (บทเรียนรอบ 206: เดิมผู้เล่นที่ไม่เคยมาไม่ถูกจดเวลา 30 วินาทีหลังเข้าเกมตัวตรวจเบื้องหลังฟ้องทุกคน) */
 const preSave=()=>{const t0=Date.now();let f=0;D.n++;try{const ST=STM();if(ST&&S.mw!==undefined){
   const b=ST.audit(false);if(b){ST.audit(true);f=b;D.fix+=b;MW.note('ซ่อมข้อมูลโลกปัจจุบันก่อนบันทึก '+b+' ค่า')}
   if(D.n%20===1){try{D.len=JSON.stringify(S.mw).length;if(D.len>MAXLEN)D.big++}catch(e){}}}}catch(e){D.err++;MW.er('db','ตรวจก่อนบันทึก',e)}D.last=Date.now();D.ms=Math.max(D.ms*.9,D.last-t0);return f};
 MW.preSave=preSave;
 MW.reg('db',{D,MAXLEN,preSave,
  dgh:is=>{try{if(typeof save!=='function')is.push('โลกปัจจุบัน ตรวจข้อมูลก่อนบันทึก: ไม่พบฟังก์ชันบันทึก')}catch(e){is.push('โลกปัจจุบัน ตรวจข้อมูลก่อนบันทึก: ตัวตรวจตอนเริ่มพัง '+e.message)}}});/* save มีตัวห่อของระบบเดิมอยู่ข้างนอก ตรวจว่าเรียกจริงด้วยตัวนับ (กฎ d_run) */
 MW.rule('d_hook','ช่องตรวจก่อนบันทึกชี้มาที่ระบบตรวจข้อมูล',()=>MW.preSave===preSave,()=>{MW.preSave=preSave},{sys:'db'});
 MW.rule('d_run','ตัวตรวจก่อนบันทึกทำงานอยู่ (เกมบันทึกทุกไม่กี่วินาที)',()=>!MW.started||Date.now()-MW.started<20000||!!window.__DUP||!!window.__SAVE_LOCK||!!window.__HALTED||Date.now()-D.last<20000,null,{sys:'db',g:10000});
 MW.rule('d_err','ตัวตรวจก่อนบันทึกไม่ผิดพลาด',()=>D.err===0,null,{sys:'db'});
 MW.rule('d_len','ข้อมูลโลกปัจจุบันในเซฟมีขนาดไม่เกิน 4,000 ตัวอักษร',()=>{try{return S.mw===undefined||JSON.stringify(S.mw).length<=MAXLEN}catch(e){return false}},null,{sys:'db'});
})()}catch(e){console.error('R206 db',e);try{bugLog('รอบ 206','ตัวตรวจข้อมูลโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('db','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/bodySystem.js ---- */
/* ===== รอบ 207 ถึง 209 ไฟล์ src/modern/systems/bodySystem.js ร่างคนธรรมดาในโลกมนุษย์ (กฎหมวด 34 เอกสารโปรเจกต์ rules/human-worlds.md)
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
 kput('ok','fwd back left right tl tr snap map nav go radar pradar pos enter del esc help guide news updates msgset tts ambT spd musUp musDn sfxUp sfxDn chatW chatM catN catP catF catL msgN msgP msgNew msgOld logRead vmsg voice logout diag gm adm144 svclear acct193 fr196 joinNote joinHist onCount whoOn ptrack perf dmgMode radCat rj200 mwclock climbUp climbDn trackNear npcrank ach14 checkin prem126');/* รอบ 208: เช็กอินรายวันและร้านหยกเซียนเป็นของบัญชี ใช้ได้ทุกโลก */
 kput('bag','inv');kput('body','hp');kput('who','info');kput('navi','navi');
 kput('x','slot give auto med brk hpchk fly party equip insight wheel secrets rumors forbid divine fate sect15 pet pcap pride home75 nljour xp84 vt85 tgstat sgstat prstat soul mradar mradarB herbMenu tgtN tgtP tgtCat pvp shipSit');
 /* รอบ 209 (ผู้บงการสั่ง 6 ธ.ค. 2569 "ปุ่มของโลกเซียน กดในโลกมนุษย์แล้วไม่มีเสียง เพราะปุ่มพวกนั้นจะเอาไว้ใส่อะไรต่างๆ ในโลกมนุษย์"):
    ชนิด mwx = ปุ่มของโลกผู้ฝึกตนที่ในโลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง (V กินและดื่ม G งานในเมือง S ทักษะชีวิตและสมรรถภาพ) บนดาวเหรินเจียนยังปิดเงียบ */
 kput('mwx','eatMenu quest skills');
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
 const bagMw=()=>{const T=ST(),E=MW.sys.econ;if(!T||!T.has())return say(TX.emptyBag);const it=[];const c=E&&E.cashTxt();if(c)it.push({t:c,a:'cash'});
  T.bagList().forEach(([k,q])=>{const d=T.MWI[k];it.push({t:(d?d.n:k)+' '+q+' '+(d?d.u:'ชิ้น'),k})});
  if(!it.length)return say(TX.emptyBag);
  menu('กระเป๋าของ'+TX.body('mw'),it,{mw:'bag',ent:x=>{if(!x)return;if(x.a==='cash')return say(x.t+' อยู่ในกระเป๋าสตางค์',1);
   if(x.k==='phone'){try{MW.sys.act.clock()}catch(e){say(x.t,1)}return}if(x.k==='wallet')return say('กระเป๋าสตางค์ของร่างนี้ มี'+(E?E.cashTxt():'เงินสด'),1);say(x.t,1)}})};
 const bagRj=()=>{const R0=RJ();let L=null;try{L=R0&&typeof R0.bag==='function'?R0.bag():null}catch(e){MW.er('body','อ่านกระเป๋าดาวเหรินเจียน',e)}
  if(!Array.isArray(L)||!L.length)return say(TX.emptyBag);menu('กระเป๋าของ'+TX.body('rj'),L.map(t=>({t})),{mw:'bag',ent:x=>{if(x)say(x.t,1)}})};
 const bodyTxt=w=>{let t=TX.body(w);if(w==='rj'){try{const R0=RJ(),b=R0&&typeof R0.body==='function'?R0.body():'';if(b)t+=' '+b}catch(e){MW.er('body','อ่านแรงกาย',e)}}
  else{let b='';try{const L9=MW.sys.life;b=L9&&L9.bodyLine?L9.bodyLine():''}catch(e){MW.er('body','อ่านค่าของร่างกาย',e)}t+=' '+(b||'สุขภาพปกติ')}return t+' ไม่มีพลังชีวิตและลมปราณแบบผู้ฝึกตน'};/* รอบ 209: ร่างในโลกปัจจุบันบอกความอิ่ม น้ำ ความสดชื่น และสมรรถภาพ */
 const whoTxt=w=>{let m='';try{if(w==='mw'){const E=MW.sys.econ;m=E?E.cashTxt():''}else{const R0=RJ(),b=R0&&typeof R0.bag==='function'?R0.bag():null;m=Array.isArray(b)&&b[0]?b[0]:''}}catch(e){}
  return 'เจ้าอยู่ในร่างคนธรรมดาของ'+WN[w]+' ชื่อ '+String(S.pname||'')+(m?' '+m:'')+' กด I ดูของในกระเป๋าของร่างนี้ '+TX.keep+' '+TX.acct};
 const naviTxt=w=>w==='mw'?'ในโลกปัจจุบัน กด M เลือกที่หมายแล้วกด Enter เดินไปเอง กด V กินและดื่ม กด G ดูงานในเมือง กด S ฟังทักษะชีวิตและสมรรถภาพ กด H ฟังร่างกาย กด Shift เท่ากับ ฟังเวลา กด U อ่านคู่มือโลกปัจจุบัน กลับโลกผู้ฝึกตนทางประตูมิติบนลานประตูมิติ'
  :'บนดาวเหรินเจียน กดขีดกลาง เปิดสมุดอาชีพ กด M เลือกที่หมายแล้วกด Enter เดินไปเอง กด U อ่านคู่มือ กลับโลกผู้ฝึกตนทางลานค่ายกลกลางเมือง';
 const RT={bag:w=>w==='mw'?bagMw():bagRj(),body:w=>say(bodyTxt(w)),who:w=>say(whoTxt(w),1),navi:w=>say(naviTxt(w),1)};
 /* ตัวกั้นคำสั่ง: คืน true = ไฟล์นี้จัดการแล้ว (ปิดหรือใช้คำสั่งของร่างคนธรรมดา) ตัวรับปุ่มต้องไม่ทำคำสั่งเดิม / false = ทำคำสั่งเดิมตามปกติ */
 /* รอบ 209: คำสั่งของชีวิตในเมือง (ชนิด mwx) ในโลกปัจจุบัน */
 const MWR={eatMenu:()=>{const L9=MW.sys.life;if(L9)L9.eatMenu()},quest:()=>{const J9=MW.sys.job;if(J9)J9.jobMenu()},skills:()=>{const L9=MW.sys.life;if(L9)L9.statMenu()}};
 const CLOSERS=['inv','map','help','skills','equip','whoOn','npcrank','msgset','prstat','fr196'];/* คำสั่งที่ตัวรับปุ่มของเกมปิดเมนูที่เปิดอยู่ให้ก่อนทำคำสั่ง */
 /* ตัวกั้นคำสั่ง: คืน true = ไฟล์นี้จัดการแล้ว (ปิดหรือใช้คำสั่งของร่างคนธรรมดา) ตัวรับปุ่มต้องไม่ทำคำสั่งเดิม / false = ทำคำสั่งเดิมตามปกติ
    รอบ 209: คำสั่งของโลกผู้ฝึกตนที่ปิด ไม่พูดอะไรเลย (ผู้บงการสั่ง) เว้นกรณีเดียว: ปุ่มนั้นเพิ่งปิดเมนูที่เปิดค้างอยู่ ต้องบอกว่า ปิดเมนู ไม่อย่างนั้นคนที่ใช้ตัวอ่านหน้าจอจะไม่รู้ว่าเมนูปิดไปแล้ว */
 const hwKey=a=>{let w='';try{w=hw();if(!w)return false;const k=KC[a];if(k==='ok')return false;BS.n++;BS.last=a;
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
  if(j&&j.k==='del'&&j.del&&!walk)add('เดินไปจุดส่งของ '+j.del.lab,()=>{goal=j.del.w;walk=true;MW.tell('ล็อกเป้าหมาย '+j.del.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด')},'mwdel',1);
  if(j&&j.k==='cash'&&j.cash&&j.cash.cust)add('สแกนสินค้าให้ลูกค้า เหลือ '+j.cash.cust.left+' ชิ้น',()=>J9.cashScan(),'mwscan',1);
  if(j&&j.k==='park')add('ฟังทิศของขยะชิ้นที่ใกล้ที่สุด',()=>MW.tell(J9.litTxt(),1),'mwlit',1);
  if(j&&j.k)add('ดูงานที่ทำอยู่',()=>J9.jobMenu(),'mwjob');
  if(L9&&L9.L.sit)add('ลุกจากม้านั่ง',()=>L9.sitEnd(1),'mwsit');
  if(L9&&L9.edible().length&&(L9.get('hun')<=500||L9.get('thi')<=500))add('กินหรือดื่มของในกระเป๋า',()=>L9.eatMenu(),'mweat',1)};
 const hwCtx=L=>{try{const w=hw();if(!w||!Array.isArray(L))return null;const o=L.filter(a=>a&&CTXOK[a[2]]).map(a=>a[2]==='npc'?[String(a[0]).replace(/^คุยกับ /,'ตรงนี้ ').replace(/\s*\(กด Enter[^)]*\)/,''),a[1],a[2],a[3]]:a);if(w==='mw')mwCtx(o);BS.ctx=(BS.ctx||0)+1;return o}catch(e){BS.err++;MW.er('body','ปุ่มตามสถานการณ์',e);return null}};
 /* รอบ 209: ป้ายของปุ่ม V G S ในเมนูโทรศัพท์และแผงปุ่มสัมผัส เปลี่ยนตามโลก (อยู่ในโลกปัจจุบันเป็นชื่อคำสั่งของชีวิตในเมือง ออกแล้วคืนป้ายเดิมของโลกผู้ฝึกตน) */
 const MWL={KeyV:['กินและดื่ม (V)','กินและดื่ม'],KeyG:['งานในเมือง (G)','งานในเมือง'],KeyS:['ทักษะชีวิตและสมรรถภาพ (S)','ทักษะชีวิต']};
 const RL={on:0,n:0,main:new Map(),pad:{}};
 const relabel=on=>{let f=0;try{Object.keys(MWL).forEach(c=>{MAIN.forEach(m=>{if(!m||m[1]!==c)return;if(on&&!RL.main.has(m))RL.main.set(m,m[0]);if(!RL.main.has(m))return;const want=on?MWL[c][0]:RL.main.get(m);if(m[0]!==want){m[0]=want;f++}});
    const P=$('pad'),b=P&&P.querySelector('[data-code="'+c+'"]');if(b){if(on&&!RL.pad[c])RL.pad[c]=[b.textContent,b.getAttribute('aria-label')];if(RL.pad[c]){const t=on?MWL[c][1]:RL.pad[c][0],al=on?'ปุ่ม '+MWL[c][1]:RL.pad[c][1];if(b.textContent!==t){b.textContent=t;f++}if(b.getAttribute('aria-label')!==al){b.setAttribute('aria-label',al);f++}}}});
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
 const ALLT=()=>[TX.keep,TX.pet,TX.emptyBag,TX.acct,TX.body('mw'),TX.body('rj'),TX.med('mw'),TX.med('rj'),TX.sum('mw'),TX.sum('rj'),naviTxt('mw'),naviTxt('rj')].concat(Object.values(LB));
 const srcOk=()=>{const o=[];try{const h=typeof HOOK.handle0==='function'?HOOK.handle0.toString():'';/* handle ถูกห่อด้วยตัวถามรหัสของรอบ 193 อ่านตัวต้นฉบับที่เก็บไว้ */if((h.match(/__MW\.hwKey/g)||[]).length<8)o.push('ตัวรับปุ่ม');if(!spdMul.toString().includes('__MW'))o.push('ความเร็วเดิน');
   if(!(HOOK.hvArm&&HOOK.hvArm.toString().includes('__MW')))o.push('เสียงเกราะ');if(!A.med.toString().includes('__MW.hw'))o.push('นั่งสมาธิ');if(!(typeof medAdd183==='function'&&medAdd183.toString().includes('__MW.hw')))o.push('แต้มจากสมาธิ');
   if(!(PETAPI9&&typeof PETAPI9.hide==='function'&&typeof PETAPI9.vis==='function'&&typeof PETAPI9.down==='function'&&typeof PETAPI9.riding==='function'))o.push('สัตว์อสูร')}catch(e){o.push('อ่านต้นฉบับไม่ได้ '+e.message)}return o};
 MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx;MW.hwTxt=(k,w)=>{w=w||hw()||'mw';const v=TX[k];return typeof v==='function'?v(w):String(v||'')};
 MW.reg('body',{WN,WP,KC,LB,TX,BS,HC,at,hw,hwKey,msg,clean,leak,unk,srcOk,bagMw,bagRj,bodyTxt,whoTxt,naviTxt,ALLT,tick,MWR,MWL,RL,relabel,labOk,hwCtx,mwCtx,CTXOK,CLOSERS,
  init:()=>{MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx},
  dgh:is=>{try{ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t))is.push('ร่างคนธรรมดา: ข้อความเสีย '+String(t).slice(0,40))});unk().forEach(a=>is.push('ร่างคนธรรมดา: คำสั่ง '+a+' ยังไม่ได้จัดชนิดในโลกมนุษย์'));
   srcOk().forEach(w=>is.push('ร่างคนธรรมดา: ฟังก์ชันต้นฉบับไม่ได้ถามโลกมนุษย์ '+w));Object.keys(KC).forEach(a=>{if((KC[a]==='x'||KC[a]==='mwx')&&!LB[a])is.push('ร่างคนธรรมดา: คำสั่งที่ปิด '+a+' ไม่มีชื่อ')})}
   catch(e){is.push('ร่างคนธรรมดา: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'body'},o||{}));
 R('b_api','ช่องถามโลกมนุษย์ (MW.hw MW.hwKey MW.hwCtx) ชี้มาที่ระบบร่างคนธรรมดา',()=>MW.hw===hw&&MW.hwKey===hwKey&&MW.hwAt===at&&MW.hwCtx===hwCtx,()=>{MW.hw=hw;MW.hwAt=at;MW.hwKey=hwKey;MW.hwCtx=hwCtx});
 R('b_lab','ป้ายปุ่ม V G S ในเมนูโทรศัพท์ตรงกับโลกที่อยู่ (โลกปัจจุบันเป็นคำสั่งของชีวิตในเมือง โลกอื่นเป็นป้ายเดิม)',labOk,()=>{relabel(hw()==='mw')},{g:1500});
 R('b_mwx','คำสั่งของชีวิตในเมืองทุกตัว (ชนิด mwx) มีตัวรับในโลกปัจจุบัน และระบบเจ้าของลงทะเบียนแล้ว',()=>Object.keys(KC).filter(a=>KC[a]==='mwx').every(a=>typeof MWR[a]==='function')&&!!MW.sys.life&&!!MW.sys.job,null,{s:1,g:3000});
 R('b_ctx','เมนูโทรศัพท์ถามระบบร่างคนธรรมดาก่อนแสดงปุ่มตามสถานการณ์ (ฟังก์ชันต้นฉบับ mobCtxList)',()=>{try{return typeof mobCtxList==='function'&&mobCtxList.toString().includes('__MW.hwCtx')}catch(e){return false}},null,{s:1});
 R('b_kc','ทุกคำสั่งในตารางปุ่มมีชนิดสำหรับโลกมนุษย์ (คำสั่งใหม่ต้องจัดชนิดก่อนลงเว็บ)',()=>unk().length===0,null,{g:8000});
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
/* ---- src/modern/systems/lifeSystem.js ---- */
/* ===== รอบ 209 ไฟล์ src/modern/systems/lifeSystem.js ชีวิตประจำวันและร่างกายของร่างคนธรรมดาในโลกปัจจุบัน (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.30 ถึง 31.33)
   ผู้บงการสั่ง 6 ธ.ค. 2569: "บางคนเขาเล่นแต่โลกปัจจุบัน จะให้แค่เดินสำรวจไม่ได้ ต้องมีอะไรทำเยอะๆ" และกฎเดิม "ใช้ชีวิตเหมือนมนุษย์ ออกกำลังกายแล้วร่างกายแข็งแรงขึ้น มีคนอ่อนแอและคนแข็งแรงแต่ไม่เกินมนุษย์"
   ค่าของร่างกาย 3 ค่า (เก็บใน S.mw เป็นหนึ่งในสิบของคะแนน 0 ถึง 1000): hun ความอิ่ม thi น้ำในร่างกาย ene ความสดชื่น
     อัตราต่อชั่วโมงจริง (ตามรายงานฝ่ายวิจัย R16 ข้อ 5): ตื่นอยู่ในโลกปัจจุบัน อิ่มลด 8 น้ำลด 6 ความสดชื่นลด 5.5 คะแนน / ระหว่างไม่อยู่ (ออกจากเกม หรือไปโลกอื่น) ร่างได้พัก ความสดชื่นเพิ่ม 12.5 อิ่มลด 4 น้ำลด 3 และไม่ลดต่ำกว่า 30 คะแนน
     ไม่มีการลงโทษ ไม่ตาย ไม่เสียเงิน ค่าต่ำกว่า 15 คะแนนแค่ทำงานและออกกำลังกายไม่ได้จนกว่าจะกิน ดื่ม หรือพัก (R16 ข้อ 5.2)
     เตือนครั้งเดียวตอนข้ามเกณฑ์ 50 30 15 และ 0 ค้างระดับลำบากเตือนซ้ำไม่ถี่กว่า 30 นาที (R16 ข้อ 5.1)
   กินและดื่ม: ปุ่ม V ในโลกปัจจุบัน (เดิมเป็นปุ่มโอสถของโลกผู้ฝึกตน) ของกินซื้อจากร้านสะดวกซื้อ ทุกครั้งมีเสียง และคนรอบตัวได้ยิน
   สมรรถภาพร่างกาย fit (0 ถึง 1000) คนทั่วไปเริ่มที่ 35 คะแนน เพิ่มจากการเดินรอบสวน (รอบละ 0.3) และท่าออกกำลังกายที่ลานในสวน (ชุดละ 0.1 ถึง 0.2) วันละไม่เกิน 1.5 คะแนน
     ไม่ออกกำลังกายเกิน 3 วัน ลดวันละ 0.5 (ไม่ต่ำกว่า 20) สมรรถภาพสูงทำให้เหนื่อยและกระหายช้าลง สูงสุด 100 คะแนน = นักกีฬา ไม่เกินมนุษย์ (ตัวเลขเป็นข้อเสนอของหัวหน้าวิศวกร ปรับได้ที่ค่าคงที่ต้นไฟล์)
   ปุ่ม: V กินและดื่ม / S ทักษะชีวิตและสมรรถภาพ / H ฟังร่างกาย (ระบบร่างคนธรรมดาเรียก bodyLine) ผูกผ่านตัวกั้นคำสั่งของระบบร่างคนธรรมดา ใช้ทางเดียวกันทั้งคีย์บอร์ด แผงปุ่มสัมผัส และเมนูโทรศัพท์ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio;
 const sNow=()=>{try{return MW.sys.state.sNow()}catch(e){return Date.now()}};
 const HRMS=3600000,DAYMS=86400000,TZ=25200000;
 const NK=['hun','thi','ene'],NN={hun:'ความอิ่ม',thi:'น้ำในร่างกาย',ene:'ความสดชื่น'};
 const RATE={awake:{hun:-80,thi:-60,ene:-55},away:{hun:-40,thi:-30,ene:125},nap:{hun:-40,thi:-30,ene:125},sit:{hun:-80,thi:-60,ene:20}};
 const AWAYMIN=300000,AFLOOR=300,CRIT=150,REMIND=1800000,FCAP=15,FIT0=350,FITMIN=200;
 const lvl=v=>v<=0?4:v<=150?3:v<=300?2:v<=500?1:0;
 const NTX={hun:['','เริ่มหิวแล้ว','หิวมาก ท้องร้อง','หิวจนมือสั่น งานและการออกกำลังกายทำไม่ไหวแล้ว หาอะไรกินก่อน กด V ดูของกินในกระเป๋า หรือไปซื้อที่ร้านสะดวกซื้อ','ไม่มีอะไรตกถึงท้องนานเกินไป ร่างกายอ่อนแรงมาก ต้องกินเดี๋ยวนี้'],
  thi:['','เริ่มคอแห้ง','กระหายน้ำมาก','ปากแห้งจนเวียนหัว งานและการออกกำลังกายทำไม่ไหวแล้ว ต้องดื่มน้ำก่อน กด V','ร่างกายขาดน้ำ ต้องดื่มน้ำเดี๋ยวนี้'],
  ene:['','เริ่มเพลีย','ง่วงและเพลียมาก','ง่วงจนตาจะปิด งานและการออกกำลังกายทำไม่ไหวแล้ว ต้องพักก่อน นั่งพักหรืองีบที่ม้านั่งในสวนได้','หมดแรง ร่างกายต้องการพักผ่อนเดี๋ยวนี้']};
 const NOGO={hun:'หิวจนมือสั่น ทำไม่ไหว หาอะไรกินก่อน กด V ดูของกินในกระเป๋า',thi:'กระหายน้ำจนเวียนหัว ทำไม่ไหว ดื่มน้ำก่อน กด V',ene:'ง่วงและเพลียเกินไป ทำไม่ไหว นั่งพักหรืองีบที่ม้านั่งในสวนก่อน'};
 const L={live:0,T:0,acc:{hun:0,thi:0,ene:0},rem:{},n:0,err:0,away:0,eat:0,sit:null,ex:null,exDone:0,noodT:0,lap:{seq:[],dir:0,t0:0,s0:0,last:-1,n:0,rej:0}};
 const get=k=>{try{const ST=STM(),v=ST&&ST.has()?ST.get(k):undefined;return Number.isInteger(v)?v:null}catch(e){return null}};
 const pct=k=>{const v=get(k);return v===null?0:Math.round(v/10)};
 const dayNo=t=>Math.floor(((Number.isFinite(t)?t:sNow())+TZ)/DAYMS);
 /* ---------- สมรรถภาพ ---------- */
 const fitNow=()=>{const f=get('fit');if(f===null)return FIT0;const d=get('fitD')||0;if(!d)return f;const idle=dayNo()-d-3;return idle>0?Math.max(Math.min(f,FITMIN),f-idle*5):f};
 const fitF=()=>Math.max(.8,Math.min(1.2,1.15-fitNow()/1000*.3));/* ตัวคูณความเหนื่อยและความกระหาย: สมรรถภาพ 35 = 1.045 สมรรถภาพ 100 = 0.85 */
 const fitLv=v=>v<250?'อ่อนแอ':v<450?'ปานกลาง':v<650?'แข็งแรง':v<850?'แข็งแรงมาก':'ระดับนักกีฬา';
 const fitTxt=()=>{const v=fitNow();return 'สมรรถภาพร่างกาย '+Math.round(v/10)+' จาก 100 ระดับ'+fitLv(v)};
 const gain=g=>{let got=0;try{const ST=STM();if(!ST||!ST.has()||!(g>0))return 0;ST.tx(d=>{const day=dayNo(),base=fitNow(),G=d.fitD===day?d.fitG:0,a=Math.max(0,Math.min(Math.round(g),FCAP-G));d.fit=Math.max(0,Math.min(1000,base+a));d.fitD=day;d.fitG=G+a;got=a})}catch(e){L.err++;MW.er('life','เพิ่มสมรรถภาพ',e)}return got};
 const gainTxt=g=>g>0?'สมรรถภาพเพิ่มขึ้น '+(g/10)+' คะแนน ตอนนี้ '+Math.round(fitNow()/10)+' จาก 100':'วันนี้ร่างกายพัฒนาเต็มที่แล้ว สมรรถภาพจะเพิ่มอีกในวันพรุ่งนี้ ตอนนี้ '+Math.round(fitNow()/10)+' จาก 100';
 /* ---------- ค่าของร่างกาย ---------- */
 const statusLine=()=>NK.map(k=>NN[k]+' '+pct(k)+' เปอร์เซ็นต์').join(' ');
 const bodyLine=()=>{const w=NK.map(k=>{const v=get(k);return v===null?'':NTX[k][Math.min(2,lvl(v))]}).filter(Boolean);return statusLine()+' '+fitTxt()+(w.length?' '+w.join(' '):'')};
 const canDo=()=>{for(const k of NK){const v=get(k);if(v!==null&&v<=CRIT)return NOGO[k]}return ''};
 const add=c=>{try{const ST=STM();if(!ST||!ST.has())return;NK.forEach(k=>{const d=Math.round(+c[k]||0);if(!d)return;const v0=get(k);if(v0===null)return;const v=Math.max(0,Math.min(1000,v0+d));if(v!==v0)ST.set(k,v)})}catch(e){L.err++;MW.er('life','ปรับค่าของร่างกาย',e)}};
 const step=(dt,md)=>{const ST=STM();if(!ST||!ST.has()||!(dt>0))return;const R0=RATE[md]||RATE.awake,ff=md==='awake'?fitF():1;
  NK.forEach(k=>{let r=R0[k];if(md==='awake'&&k!=='hun')r*=ff;L.acc[k]+=r*dt/HRMS;const d=L.acc[k]<0?Math.ceil(L.acc[k]):Math.floor(L.acc[k]);if(!d)return;L.acc[k]-=d;const v0=get(k);if(v0===null)return;
   let v=v0+d;if(md==='away'&&d<0)v=Math.max(Math.min(v0,AFLOOR),v);v=Math.max(0,Math.min(1000,v));if(v!==v0)ST.set(k,v)})};
 const needTick=now=>{if(now-L.T<1000)return;L.T=now;const ST=STM();if(!MW.inMw||!ST||!ST.has()){L.live=0;return}
  const t=sNow(),nt=ST.get('nt');let dt=Number.isFinite(nt)?t-nt:0;if(!(dt>0))dt=0;const b4=NK.map(k=>lvl(get(k)));let back=0;
  if(!L.live||dt>AWAYMIN){if(dt>60000){step(Math.min(dt,30*DAYMS),'away');L.away++;if(dt>=1800000)back=1}L.live=1;NK.forEach(k=>{L.acc[k]=0})}
  else step(dt,L.sit?(L.sit.nap?'nap':'sit'):'awake');
  ST.set('nt',t);L.n++;
  const out=[];NK.forEach((k,i)=>{const a=lvl(get(k));if(a>b4[i]&&!back){out.push(NTX[k][a]);L.rem[k]=now}else if(a>=3&&now-(L.rem[k]||0)>REMIND&&(L.rem[k]||back)){out.push(NTX[k][a]);L.rem[k]=now}else if(a>=3&&!L.rem[k])L.rem[k]=now;if(a<3)delete L.rem[k]});
  if(back)setTimeout(()=>{try{if(MW.inMw)MW.tell('ระหว่างที่เจ้าไม่อยู่ ร่างนี้ได้พักผ่อน ตอนนี้ '+bodyLine())}catch(e){}},3500);
  else if(out.length&&!L.sit)MW.tell(out.join(' '))};
 /* ---------- กินและดื่ม (ปุ่ม V) ---------- */
 const FOOD={water:{d:1,thi:300,s:'mwdrink'},milk:{d:1,hun:80,thi:100,s:'mwsip'},tea:{d:1,thi:200,ene:30,s:'mwdrink'},coffee:{d:1,thi:80,ene:120,s:'mwsip'},ojuice:{d:1,hun:50,thi:150,s:'mwdrink'},energy:{d:1,thi:60,ene:150,caf:1,s:'mwdrink'},
  rice:{hun:450,s:'mwbox'},friedrice:{hun:400,s:'mwbox'},noodleh:{hun:250,thi:100,s:'mwbox'},bread:{hun:150,s:'mwwrap'},chips:{hun:100,thi:-20,s:'mwchips'},fruit:{hun:80,thi:50,s:'mwbox'}};
 const CAFMAX=2;/* ฉลากเครื่องดื่มชูกำลังในประเทศไทย: ห้ามดื่มเกินวันละ 2 ขวด */
 const effTxt=f=>[f.hun>0?'อิ่มขึ้น '+f.hun/10:'',f.thi>0?'ดับกระหาย '+f.thi/10:(f.thi<0?'ทำให้คอแห้งเล็กน้อย':''),f.ene>0?'สดชื่นขึ้น '+f.ene/10:''].filter(Boolean).join(' ');
 const itemN=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:id},itemU=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const edible=()=>{const ST=STM();return ST?ST.bagList().filter(a=>FOOD[a[0]]||a[0]==='noodle'):[]};
 const eat=id=>{try{const ST=STM();if(!ST||!ST.has())return false;const f=FOOD[id],q=(ST.get('bag')||{})[id]|0;
   if(q<=0){MW.tell('ในกระเป๋าไม่มี'+itemN(id)+'แล้ว');return false}
   if(id==='noodle'){MW.tell('บะหมี่ถ้วยนี้ยังไม่ได้เติมน้ำร้อน ไปเติมที่มุมน้ำร้อนในร้านสะดวกซื้อก่อน');return false}
   if(!f){MW.tell('ของชิ้นนี้กินไม่ได้');return false}
   if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}
   if(!f.d&&get('hun')>=950){MW.tell('อิ่มมากแล้ว ตอนนี้กินไม่ลง เก็บไว้กินทีหลัง');return false}
   if(f.d&&get('thi')>=980&&!(f.ene>0&&get('ene')<700)){MW.tell('ร่างกายมีน้ำเต็มที่แล้ว ตอนนี้ดื่มไม่ลง เก็บไว้ดื่มทีหลัง');return false}
   if(id==='noodleh'&&Date.now()<L.noodT){MW.tell('เส้นยังไม่นุ่ม รออีกประมาณ '+Math.ceil((L.noodT-Date.now())/1000)+' วินาที');return false}
   const day=dayNo();if(f.caf&&(ST.get('cafD')===day?ST.get('cafN'):0)>=CAFMAX){MW.tell('ฉลากข้างขวดเตือนว่าห้ามดื่มเกินวันละ '+CAFMAX+' ขวด วันนี้เจ้าดื่มครบแล้ว เก็บขวดนี้ไว้ก่อน');return false}
   const ok=ST.tx(d=>{if(!(d.bag[id]>0))return false;d.bag[id]--;if(d.bag[id]===0)delete d.bag[id];NK.forEach(k=>{if(f[k])d[k]=Math.max(0,Math.min(1000,d[k]+f[k]))});if(f.caf){d.cafN=(d.cafD===day?d.cafN:0)+1;d.cafD=day}},true);
   if(!ok){MW.tell('กินไม่สำเร็จ ลองใหม่อีกครั้ง');return false}
   L.eat++;const A9=AUS();try{if(A9){A9.fx(f.s);if(!f.d)A9.fx('mwgulp',1.5)}}catch(e){}try{if(HOOK.mpAct)HOOK.mpAct(f.d?'mwdrink':'mweat')}catch(e){}
   /* ของกินหมดกระเป๋า เมนูกินและดื่มปิดเอง ต้องบอกในประโยคเดียวกัน คนที่ใช้ตัวอ่านหน้าจอจะได้รู้ว่าเมนูปิดแล้ว (ไม่กดลูกศรแล้วตัวละครเดิน) */
   const none=edible().length===0,inM=mode==='menu'&&!!mn&&mn.mw==='eat';
   MW.tell('เจ้า'+(f.d?'ดื่ม':'กิน')+itemN(id)+' '+effTxt(f)+' ตอนนี้ '+statusLine()+(none?' ของกินและเครื่องดื่มในกระเป๋าหมดแล้ว'+(inM?' ปิดเมนู':''):''));return true}catch(e){L.err++;MW.er('life','กินและดื่ม',e);return false}};
 const EATT='ของกินและเครื่องดื่ม',STATT='ทักษะชีวิตและสมรรถภาพ',FITT='ลานออกกำลังกายในสวน',BENCHT='ม้านั่งในสวน';/* หัวเมนู (หัวเมนูกินและดื่มห้ามขึ้นต้นด้วยคำว่า กิน ระบบเสียงเดิมจะเล่นเสียงกินโอสถของโลกผู้ฝึกตน) */
 const eatItems=()=>[{t:statusLine(),a:'st'}].concat(edible().map(([k,q])=>({t:itemN(k)+' '+q+' '+itemU(k)+(FOOD[k]?' '+effTxt(FOOD[k]):' ต้องเติมน้ำร้อนก่อนกิน'),k})));
 const eatMenu=()=>{try{const ST=STM();if(!ST||!ST.has())return MW.tell('กระเป๋าของร่างนี้ว่างเปล่า');
   if(!edible().length)return MW.tell('ในกระเป๋าไม่มีของกินหรือเครื่องดื่ม ซื้อได้ที่ร้านสะดวกซื้อรื่นรมย์ ริมถนนเลียบเมืองฝั่งใต้ กด M เลือก ลานหน้าร้านสะดวกซื้อรื่นรมย์ ตอนนี้ '+statusLine());
   /* กินแล้วเมนูยังเปิดอยู่ รายการอัปเดตจำนวนที่เหลือทันที (ไม่เปิดเมนูซ้ำ เสียงอ่านจึงไม่ทับคำบอกผลของการกิน) ของกินหมดกระเป๋าเมนูปิดเอง */
   menu(EATT,eatItems(),{mw:'eat',ent:x=>{if(!x)return;if(x.a==='st')return MW.tell(bodyLine(),1);eat(x.k);if(mode==='menu'&&mn&&mn.mw==='eat'){if(!edible().length){mode='play';mn=null;return}const i=mn.i;mn.items=eatItems();mn.i=Math.max(0,Math.min(i,mn.items.length-1))}}})}catch(e){L.err++;MW.er('life','เมนูกินและดื่ม',e)}};
 /* ---------- ทักษะชีวิตและสมรรถภาพ (ปุ่ม S) ---------- */
 const statMenu=()=>{try{const ST=STM();if(!ST||!ST.has())return MW.tell('ยังไม่มีข้อมูลของร่างนี้');const g=k=>get(k)||0,E=MW.sys.econ;const day=dayNo(),left=Math.max(0,FCAP-(get('fitD')===day?g('fitG'):0));
   const it=[fitTxt()+' คนทั่วไปที่ไม่ออกกำลังกายอยู่ราว 35 นักกีฬาอยู่ที่ 85 ขึ้นไป',
    'วันนี้สมรรถภาพเพิ่มได้อีก '+(left/10)+' คะแนน ร่างกายพัฒนาได้วันละไม่เกิน '+(FCAP/10)+' คะแนน ไม่ออกกำลังกายเกิน 3 วันจะค่อยๆ ลดลง',
    'เดินรอบสวนมาแล้ว '+g('laps')+' รอบ ออกกำลังกายที่ลานในสวนมาแล้ว '+g('exn')+' ชุด',
    'ส่งของสำเร็จ '+g('jd')+' งาน คิดเงินให้ลูกค้า '+g('jc')+' คน เก็บขยะ '+g('jl')+' ชิ้น',
    'เงินที่หาได้จากการทำงานทั้งหมด '+(E?E.fmt(g('earn')):g('earn')+' บาท')+(E&&E.cashTxt()?' ตอนนี้มี'+E.cashTxt():''),
    statusLine(),
    'วิธีเพิ่มสมรรถภาพ เดินรอบสวนสาธารณะให้ครบรอบ หรือไปที่ลานออกกำลังกายในสวนแล้วกด Enter เลือกท่า สมรรถภาพสูงทำให้เหนื่อยและกระหายช้าลง'];
   menu(STATT,it.map(t=>({t})),{mw:'stat',ent:x=>{if(x)MW.tell(x.t,1)}})}catch(e){L.err++;MW.er('life','เมนูสมรรถภาพ',e)}};
 /* ---------- เดินรอบสวน ---------- */
 const LAPM=900,LAPSTEP=700,LAPG=3,LAPC={hun:-20,thi:-60,ene:-40};
 const lapTick=now=>{const W0=Wd(),ST=STM();if(!W0||!ST||!ST.has())return;const lx=S.x-W0.X0,ly=S.y-W0.Y0,P=L.lap;let at=-1;for(let i=0;i<4;i++){if(Math.hypot(lx-W0.LOOP[i][0],ly-W0.LOOP[i][1])<=4){at=i;break}}
  if(at<0){P.last=-1;return}if(at===P.last)return;P.last=at;const st=get('steps')||0;
  if(!P.seq.length){P.seq=[at];P.dir=0;P.t0=now;P.s0=st;return}
  const pv=P.seq[P.seq.length-1],fw=at===(pv+1)%4,bw=at===(pv+3)%4;
  if((fw&&P.dir>=0)||(bw&&P.dir<=0)){P.dir=fw?1:-1;P.seq.push(at)}else{P.seq=[at];P.dir=0;P.t0=now;P.s0=st;return}
  if(P.seq.length<5)return;
  const sec=Math.round((now-P.t0)/1000),walked=st-P.s0;P.seq=[at];P.t0=now;P.s0=st;
  if(walked<LAPSTEP){P.rej++;return}/* ไม่ได้เดินจริงตลอดรอบ ไม่นับ */
  P.n++;const why=canDo();let g=0;try{ST.set('laps',Math.min(1e6,(get('laps')||0)+1))}catch(e){}if(!why)g=gain(LAPG);add(LAPC);
  MW.tell('เดินครบ 1 รอบสวน ระยะประมาณ '+LAPM+' เมตร ใช้เวลา '+Math.floor(sec/60)+' นาที '+(sec%60)+' วินาที '+(why?'แต่ร่างกายอ่อนล้าเกินไป รอบนี้ไม่ช่วยให้แข็งแรงขึ้น '+why:gainTxt(g))+' เดินรอบสวนมาแล้วทั้งหมด '+(get('laps')||0)+' รอบ')};
 const lapInfo=()=>MW.tell('ทางเดินรอบสวนสาธารณะรื่นรมย์ ยาวรอบละประมาณ '+LAPM+' เมตร เดินผ่านมุมสวนให้ครบ 4 มุมตามลำดับ วนไปทางเดียวกันจนกลับมาถึงมุมแรก นับเป็น 1 รอบ เกมบอกเวลาที่ใช้และสมรรถภาพที่เพิ่ม กด M เลือก ทางเดินรอบสวน มุมตะวันตกเฉียงเหนือ แล้วเดินต่อไปมุมตะวันออกเฉียงเหนือ มุมตะวันออกเฉียงใต้ และมุมตะวันตกเฉียงใต้ เดินรอบสวนมาแล้ว '+(get('laps')||0)+' รอบ '+fitTxt(),1);
 /* ---------- ลานออกกำลังกาย ---------- */
 const EX=[{id:'stretch',n:'ยืดเหยียดกล้ามเนื้อ',sec:30,rep:6,g:1,c:{thi:-10,ene:-5},snd:'mwcloth',done:'ยืดเหยียดครบแล้ว กล้ามเนื้อคลายตัว'},
  {id:'pushup',n:'วิดพื้น 10 ครั้ง',sec:25,rep:10,g:2,c:{hun:-5,thi:-20,ene:-20},snd:'mwcloth',done:'วิดพื้นครบ 10 ครั้ง'},
  {id:'situp',n:'ซิทอัพ 15 ครั้ง',sec:30,rep:15,g:2,c:{hun:-5,thi:-20,ene:-20},snd:'mwcloth',done:'ซิทอัพครบ 15 ครั้ง'},
  {id:'squat',n:'สควอต 20 ครั้ง',sec:40,rep:20,g:2,c:{hun:-5,thi:-25,ene:-25},snd:'mwcloth',done:'สควอตครบ 20 ครั้ง'},
  {id:'jack',n:'กระโดดตบ 30 ครั้ง',sec:30,rep:30,g:2,c:{hun:-5,thi:-30,ene:-25},snd:'step',done:'กระโดดตบครบ 30 ครั้ง'}];
 const busy=()=>L.ex?'กำลังออกกำลังกายอยู่':(L.sit?(L.sit.nap?'กำลังงีบอยู่บนม้านั่ง':'กำลังนั่งพักอยู่บนม้านั่ง'):'');
 const exStart=id=>{try{const x=EX.find(q=>q.id===id);if(!x)return false;if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}const J=MW.sys.job;if(J&&J.active&&J.active()){MW.tell('เจ้ากำลังทำงานอยู่ เลิกงานก่อนค่อยมาออกกำลังกาย กด G ดูงาน');return false}
   const why=canDo();if(why){MW.tell(why);return false}if(L.sit)sitEnd(0);const now=Date.now();L.ex={id,x:S.x,y:S.y,t0:now,end:now+x.sec*1000,gap:x.sec*1000/x.rep,next:now+400,i:0};
   try{if(HOOK.mpAct)HOOK.mpAct('mwfit')}catch(e){}MW.tell('เริ่ม'+x.n+' ใช้เวลาประมาณ '+x.sec+' วินาที อยู่กับที่จนครบ ถ้าเดินออกไปเท่ากับหยุดกลางคัน');return true}catch(e){L.err++;MW.er('life','เริ่มออกกำลังกาย',e);return false}};
 const exTick=now=>{const e=L.ex;if(!e)return;const x=EX.find(q=>q.id===e.id);if(!x||!MW.inMw){L.ex=null;return}
  if(S.x!==e.x||S.y!==e.y){L.ex=null;MW.tell('เจ้าเดินออกมากลางคัน '+x.n+' ชุดนี้ไม่นับ');return}
  if(e.i<x.rep&&now>=e.next){e.i++;e.next+=e.gap;try{const A9=AUS();if(A9){if(x.snd==='step')A9.play('r_mwtile_'+(1+Math.floor(Math.random()*8)),{g:.6,bus:'sfx',att:.004,rel:.05});else if(e.i%2===1)A9.fx(x.snd,0,.6)}}catch(er){}
   if(e.i%6===0){try{if(HOOK.mpAct)HOOK.mpAct('mwfit')}catch(er){}}}
  if(now<e.end)return;L.ex=null;L.exDone++;let g=0;try{const ST=STM();ST.set('exn',Math.min(1e6,(get('exn')||0)+1));g=gain(x.g);add(x.c);const A9=AUS();if(A9)A9.fx('mwgetup');if(HOOK.mpAct)HOOK.mpAct('mwup')}catch(er){L.err++;MW.er('life','จบชุดออกกำลังกาย',er)}
  MW.tell(x.done+' '+gainTxt(g)+' '+statusLine())};
 function fitMenu(){try{menu(FITT,EX.map(x=>({t:x.n+' ใช้เวลาประมาณ '+x.sec+' วินาที',k:x.id})).concat([{t:fitTxt(),a:'fit'},{t:'ปิดเมนู',a:'x'}]),{mw:'fit',ent:x=>{if(!x)return;if(x.a==='fit')return MW.tell(bodyLine(),1);mode='play';mn=null;if(x.k)exStart(x.k);else MW.tell('ปิดเมนู')}})}catch(e){L.err++;MW.er('life','เมนูลานออกกำลังกาย',e)}}
 /* ---------- ม้านั่ง ---------- */
 const NAPMAX=1800000;
 const sitStart=nap=>{try{if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}const J=MW.sys.job;if(J&&J.active&&J.active()){MW.tell('เจ้ากำลังทำงานอยู่ เลิกงานก่อนค่อยมานั่งพัก กด G ดูงาน');return false}
   if(nap&&get('ene')>=950){MW.tell('ตอนนี้เจ้ายังสดชื่นอยู่ งีบไม่หลับ ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์');return false}
   const was=!!L.sit;L.sit={x:S.x,y:S.y,nap:!!nap,t0:Date.now()};if(!was){try{const A9=AUS();if(A9)A9.fx('mwcloth');if(HOOK.mpAct)HOOK.mpAct('mwsit')}catch(e){}}
   MW.tell(nap?'เจ้าเอนหลังพิงม้านั่ง หลับตางีบ ร่างกายได้พักจริง ความสดชื่นเพิ่มชั่วโมงละ 12.5 คะแนนตามเวลาจริง เดินออกเมื่อไรก็ตื่น ตอนนี้ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์':'เจ้านั่งลงบนม้านั่งในสวน นั่งพักแล้วไม่เหนื่อยเพิ่ม เดินออกเมื่อไรก็ลุกได้เลย ตอนนี้ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์');return true}catch(e){L.err++;MW.er('life','นั่งม้านั่ง',e);return false}};
 const sitEnd=sayIt=>{const s=L.sit;if(!s)return;L.sit=null;try{const A9=AUS();if(A9)A9.fx('mwgetup');if(HOOK.mpAct)HOOK.mpAct('mwup')}catch(e){}if(sayIt)MW.tell((s.nap?'เจ้าตื่นและลุกจากม้านั่ง':'เจ้าลุกจากม้านั่ง')+' ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์')};
 const sitTick=now=>{const s=L.sit;if(!s)return;if(!MW.inMw){L.sit=null;return}if(S.x!==s.x||S.y!==s.y)return sitEnd(1);
  if(s.nap&&(get('ene')>=950||now-s.t0>NAPMAX)){s.nap=false;MW.tell('เจ้าตื่นจากการงีบ ยังนั่งอยู่บนม้านั่ง ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์')}};
 function benchMenu(){try{menu(BENCHT,[{t:'นั่งพักบนม้านั่ง',a:'sit'},{t:'งีบหลับบนม้านั่ง',a:'nap'},{t:'ฟังร่างกาย '+statusLine(),a:'st'},{t:'ปิดเมนู',a:'x'}],{mw:'bench',ent:x=>{if(!x)return;if(x.a==='st')return MW.tell(bodyLine(),1);mode='play';mn=null;if(x.a==='sit')sitStart(0);else if(x.a==='nap')sitStart(1);else MW.tell('ปิดเมนู')}})}catch(e){L.err++;MW.er('life','เมนูม้านั่ง',e)}}
 function lapPt(){lapInfo()}
 const HND={mwlap:lapPt,mwbench:benchMenu,mwfit:fitMenu};
 const DO={mwlap:'ฟังวิธีเดินออกกำลังกายรอบสวน',mwbench:'นั่งพักหรืองีบบนม้านั่ง',mwfit:'เลือกท่าออกกำลังกาย'};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;
 const ALLT=()=>[EATT,STATT,FITT,BENCHT,'นั่งพักบนม้านั่ง','งีบหลับบนม้านั่ง'].concat(...NK.map(k=>NTX[k].slice(1)),Object.values(NOGO),Object.values(NN),EX.map(x=>x.n),EX.map(x=>x.done),Object.values(DO),[fitLv(0),fitLv(300),fitLv(500),fitLv(700),fitLv(900)]);
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(lvl(1000)===0&&lvl(501)===0&&lvl(500)===1&&lvl(300)===2&&lvl(150)===3&&lvl(1)===3&&lvl(0)===4,'เกณฑ์ของค่าร่างกายผิด');
  T(NK.every(k=>NTX[k].length===5&&NOGO[k]&&RATE.awake[k]<0&&Number.isFinite(RATE.away[k])),'ตารางค่าของร่างกายไม่ครบ');
  T(Object.keys(FOOD).every(k=>{const f=FOOD[k];return NK.some(q=>f[q]>0)&&GRPOK(f.s)&&NK.every(q=>f[q]===undefined||(Number.isInteger(f[q])&&Math.abs(f[q])<=500))}),'ตารางของกินผิด');
  T(EX.every(x=>x.sec>=10&&x.rep>0&&x.g>0&&x.g<=FCAP&&(x.snd==='step'||GRPOK(x.snd))),'ตารางท่าออกกำลังกายผิด');
  T(fitLv(0)==='อ่อนแอ'&&fitLv(350)==='ปานกลาง'&&fitLv(1000)==='ระดับนักกีฬา'&&dayNo(Date.UTC(2026,11,6,17,0)-0)===dayNo(Date.UTC(2026,11,6,17,0))&&dayNo(Date.UTC(2026,11,6,16,59))+1===dayNo(Date.UTC(2026,11,6,17,0)),'ระดับสมรรถภาพหรือการนับวันตามเวลาไทยผิด');
  return F};
 function GRPOK(g){try{const A9=AUS();return !A9||!A9.GRP9||!!A9.GRP9[g]}catch(e){return false}}
 const put=()=>MW.npcPut(HND,DO);
 MW.reg('life',{L,NK,NN,RATE,FOOD,EX,CAFMAX,FCAP,LAPM,LAPSTEP,get,pct,lvl,dayNo,fitNow,fitF,fitLv,fitTxt,gain,gainTxt,statusLine,bodyLine,canDo,add,step,needTick,eat,eatMenu,eatItems,edible,effTxt,statMenu,lapTick,lapInfo,exStart,exTick,fitMenu,sitStart,sitEnd,sitTick,benchMenu,busy,selfT,ALLT,HND,DO,put,
  init:()=>{put()},
  tick:now=>{if(!MW.inMw){if(L.ex)L.ex=null;if(L.sit)L.sit=null;L.live=0;return}try{needTick(now)}catch(e){L.err++;MW.er('life','ค่าของร่างกาย',e)}try{lapTick(now);exTick(now);sitTick(now)}catch(e){L.err++;MW.er('life','ออกกำลังกาย',e)}},
  enter:()=>{L.live=0;L.T=0;L.lap.seq=[];L.lap.last=-1},
  leave:()=>{L.live=0;L.ex=null;L.sit=null;L.lap.seq=[];L.lap.last=-1},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ชีวิตประจำวัน: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน ชีวิตประจำวัน: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน ชีวิตประจำวัน: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'life'},o||{}));
 R('l_npc','จุดออกกำลังกาย ม้านั่ง และทางเดินรอบสวน กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('l_self','ข้อทดสอบตัวเองของค่าร่างกาย ของกิน และท่าออกกำลังกาย',()=>selfT().length===0,null,{s:1});
 R('l_err','ระบบชีวิตประจำวันไม่ผิดพลาด',()=>L.err===0,null);
 R('l_ex','ออกกำลังกายและนั่งม้านั่งได้เฉพาะตอนอยู่ในโลกปัจจุบัน และไม่ทำสองอย่างพร้อมกัน',()=>(MW.inMw||(!L.ex&&!L.sit))&&!(L.ex&&L.sit),()=>{if(!MW.inMw){L.ex=null;L.sit=null}else if(L.ex&&L.sit)L.sit=null},{g:1500});
 R('l_exend','ชุดออกกำลังกายไม่ค้างเกินเวลาของท่า',()=>!L.ex||Date.now()<L.ex.end+15000,()=>{L.ex=null},{g:3000});
 R('l_tick','ค่าของร่างกายถูกคิดต่อเนื่องระหว่างอยู่ในโลกปัจจุบัน',()=>{const ST=STM();return !MW.inMw||!ST||!ST.has()||!MW.started||document.hidden||Date.now()-MW.started<15000||Date.now()-L.T<15000},()=>{L.T=0},{g:5000});
 R('l_food','ของกินทุกอย่างที่กินได้อยู่ในรายการของของร่าง',()=>{const ST=STM();return !ST||Object.keys(FOOD).every(k=>!!ST.MWI[k])&&!!ST.MWI.noodle},null,{s:1});
})()}catch(e){console.error('R209 life',e);try{bugLog('รอบ 209','ชีวิตประจำวันโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('life','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/shopSystem.js ---- */
/* ===== รอบ 209 ไฟล์ src/modern/systems/shopSystem.js ร้านสะดวกซื้อรื่นรมย์ (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.31)
   ร้านเป็นอาคารจริงในกริดของย่าน (ระบบแผนที่ STO) เดินเข้าทางประตูกระจกอัตโนมัติ เปิด 24 ชั่วโมง ในร้านมีเสียงเครื่องปรับอากาศ เสียงเท้าบนพื้นกระเบื้อง
   ซื้อของแบบร้านจริง: หยิบของจากตู้แช่หรือชั้นวางใส่ตะกร้า (ยังไม่เสียเงิน) แล้วไปจ่ายเงินสดที่เคาน์เตอร์ พนักงานสแกนทีละชิ้น ข้าวกล่องพนักงานอุ่นให้ตอนจ่ายเงิน
     เดินออกจากร้านทั้งที่ยังไม่จ่าย ของในตะกร้ากลับคืนร้าน ไม่มีการขโมยของ / ไม่มีบัตรใดๆ จ่ายเงินสดเท่านั้น (กฎของผู้บงการ 16 พ.ย. 2569)
   ราคาเป็นบาท มาจากข้อมูลจริงของร้านสะดวกซื้อในประเทศไทย (ที่มาอยู่ใน PSRC และในเอกสารโปรเจกต์ rules/modern-world-add-r209.md):
     ข้าวกล่องพร้อมทาน กลุ่มราคา 40 ถึง 45 บาท เครื่องดื่ม กลุ่มราคา 15 ถึง 26 บาท ผลไม้ ขนม กลุ่มราคา 20 ถึง 22 บาท (ชุดมื้อของร้านสะดวกซื้อ มีนาคม 2568 ข่าวประชาชาติธุรกิจ)
     บะหมี่ถ้วย ถ้วยละ 14 บาท (ข่าวเปิดตัวสินค้าของผู้ผลิต) น้ำดื่ม 600 มิลลิลิตร ขวดละ 8 บาท (ประมาณจากราคาขายส่งแพ็กละ 21 ถึง 25 บาทหลังปรับราคา มีนาคม 2569 บวกส่วนต่างของร้าน)
   ทุกการกระทำมีเสียงบันทึกจริง และคนรอบตัวได้ยิน (รหัส mwsdoor mwpick mwpay mwhot) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life;
 const PROD={water:{p:8,c:'cool'},milk:{p:15,c:'cool'},tea:{p:20,c:'cool'},coffee:{p:18,c:'cool'},ojuice:{p:20,c:'cool'},energy:{p:15,c:'cool'},
  rice:{p:45,c:'meal',heat:1,sn:'ข้าวกะเพราไก่ไข่ดาว กล่องแช่เย็น'},friedrice:{p:40,c:'meal',heat:1,sn:'ข้าวผัดหมู กล่องแช่เย็น'},
  bread:{p:20,c:'shelf'},chips:{p:20,c:'shelf'},fruit:{p:20,c:'shelf'},noodle:{p:14,c:'shelf',sn:'บะหมี่กึ่งสำเร็จรูปแบบถ้วย'}};
 const PSRC='ราคาสินค้าอ้างอิงร้านสะดวกซื้อในประเทศไทย ข้าวกล่องพร้อมทาน 40 ถึง 45 บาท เครื่องดื่ม 15 ถึง 26 บาท ขนมและผลไม้ 20 ถึง 22 บาท บะหมี่ถ้วย 14 บาท น้ำดื่มขวดเล็ก 8 บาท';
 const CATN={cool:'ตู้แช่เครื่องดื่ม',meal:'ตู้แช่ข้าวกล่องพร้อมทาน',shelf:'ชั้นขนมปัง ขนม ผลไม้ และบะหมี่ถ้วย'};
 const MAXB=15,NOODMS=180000;
 const B={it:{},n:0,sum:0};
 const SS={in:0,doorT:0,ent:0,out:0,buy:0,spent:0,ret:0,err:0,greet:0,nood:0};
 const nm=id=>{const P=PROD[id];if(P&&P.sn)return P.sn;const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:id};
 const un=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const total=()=>{let s=0,n=0;Object.keys(B.it).forEach(k=>{s+=PROD[k].p*B.it[k];n+=B.it[k]});B.n=n;B.sum=s;return s};
 const basketTxt=()=>{total();if(!B.n)return 'ตะกร้าว่าง';return 'ในตะกร้ามี '+Object.keys(B.it).map(k=>nm(k)+' '+B.it[k]+' '+un(k)).join(' ')+' รวม '+B.n+' ชิ้น ราคา '+B.sum+' บาท'};
 const clear=()=>{B.it={};B.n=0;B.sum=0};
 const inStore=()=>{try{const W0=Wd();if(!W0||!MW.inMw)return false;return W0.inR(S.x-W0.X0,S.y-W0.Y0,W0.STO.b)}catch(e){return false}};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 /* ---------- หยิบของใส่ตะกร้า ---------- */
 const pickOne=id=>{try{const P=PROD[id],ST=STM();if(!P||!ST||!ST.has())return false;if(!inStore()){MW.tell('ต้องอยู่ในร้านก่อนจึงหยิบของได้');return false}total();
   if(B.n>=MAXB){MW.tell('ตะกร้าเต็มแล้ว ใส่ได้ไม่เกิน '+MAXB+' ชิ้น ไปจ่ายเงินที่เคาน์เตอร์ก่อน');return false}
   const have=(ST.get('bag')||{})[id]|0,mx=ST.MWI[id]?ST.MWI[id].mx:99;if(have+(B.it[id]|0)+1>mx){MW.tell('เจ้าถือ'+nm(id)+'ได้ไม่เกิน '+mx+' '+un(id)+' ในกระเป๋ามีอยู่แล้ว '+have+' '+un(id));return false}
   B.it[id]=(B.it[id]|0)+1;total();fx(P.c==='cool'?'mwpickb':'mwpickp');act('mwpick');
   MW.tell('หยิบ'+nm(id)+'ใส่ตะกร้า ราคา '+P.p+' บาท ในตะกร้ามี '+B.n+' ชิ้น รวม '+B.sum+' บาท');return true}catch(e){SS.err++;MW.er('shop','หยิบของ',e);return false}};
 const shelfItems=c=>Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>({t:nm(k)+' ราคา '+PROD[k].p+' บาท'+(B.it[k]?' ในตะกร้า '+B.it[k]+' '+un(k):''),k})).concat([{t:'ฟังของในตะกร้า',a:'bk'},{t:'ปิดเมนู',a:'x'}]);
 const shelfMenu=c=>{try{menu(CATN[c],shelfItems(c),{mw:'shelf',cat:c,ent:x=>{if(!x)return;if(x.a==='bk')return MW.tell(basketTxt()+' จ่ายเงินได้ที่เคาน์เตอร์คิดเงิน',1);if(x.a==='x'){mode='play';mn=null;return MW.tell('ปิดเมนู')}
    pickOne(x.k);if(mode==='menu'&&mn&&mn.mw==='shelf'){const i=mn.i;mn.items=shelfItems(c);mn.i=Math.min(i,mn.items.length-1)}}})}catch(e){SS.err++;MW.er('shop','เมนูชั้นวาง',e)}};
 function coolM(){shelfMenu('cool')}function mealM(){shelfMenu('meal')}function shelfM(){shelfMenu('shelf')}
 /* ---------- จ่ายเงิน ---------- */
 const priceList=()=>Object.keys(CATN).map(c=>CATN[c]+' '+Object.keys(PROD).filter(k=>PROD[k].c===c).map(k=>nm(k)+' '+PROD[k].p+' บาท').join(' ')).join(' ');
 const pay=()=>{try{const ST=STM(),E=EC();if(!ST||!ST.has()||!E)return false;total();if(!B.n){MW.tell('ตะกร้าว่าง ยังไม่มีของให้คิดเงิน');return false}
   if(!inStore()){clear();MW.tell('ต้องจ่ายเงินที่เคาน์เตอร์ในร้าน');return false}
   const cash=E.cash();if(cash===null||cash<B.sum){MW.tell('เงินสดไม่พอ ของในตะกร้าราคา '+B.sum+' บาท เจ้ามี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(B.sum-(cash||0))+' บาท วางของคืนบางชิ้น หรือไปทำงานหาเงินก่อน กด G ดูงาน');return false}
   const it=Object.assign({},B.it),sum=B.sum,n=B.n,heat=Object.keys(it).some(k=>PROD[k].heat);
   const ok=ST.tx(d=>{if(!(d.cash>=sum))return false;d.cash-=sum;Object.keys(it).forEach(k=>{d.bag[k]=(d.bag[k]|0)+it[k]})},true);
   if(!ok){MW.tell('คิดเงินไม่สำเร็จ ของยังอยู่ในตะกร้า ลองใหม่อีกครั้ง');return false}
   clear();SS.buy++;SS.spent+=sum;const k=Math.min(n,6);for(let i=0;i<k;i++){fx('mwput',i*.4);fx('mwbeep',i*.4+.2)}let t=k*.4+.2;if(heat){fx('mwmicro',t+.5);t+=1.6}fx('mwrcpt',t+.2);fx('mwbag',t+.9);act('mwpay');
   MW.tell('พนักงานสแกนสินค้า '+n+' ชิ้น รวม '+sum+' บาท '+(heat?'อุ่นข้าวกล่องให้จนร้อน ':'')+'เจ้าจ่ายเงินสด รับของใส่ถุง พนักงานกล่าวว่า ขอบคุณค่ะ '+(E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดคงเหลือ'):'')+' กด V เพื่อกินหรือดื่ม');return true}catch(e){SS.err++;MW.er('shop','จ่ายเงิน',e);return false}};
 const ret=()=>{total();const n=B.n;clear();if(n){SS.ret+=n;fx('mwput')}return n};
 function cashM(){try{total();const E=EC();const it=B.n?[{t:'จ่ายเงิน '+B.sum+' บาท ของ '+B.n+' ชิ้น เจ้ามี'+((E&&E.cashTxt())||'เงินสด 0 บาท'),a:'pay'},{t:'ฟังของในตะกร้า',a:'bk'},{t:'วางของคืนทั้งหมด ไม่ซื้อแล้ว',a:'ret'},{t:'ฟังรายการสินค้าและราคาทั้งร้าน',a:'pl'},{t:'ปิดเมนู',a:'x'}]
    :[{t:'ตะกร้ายังว่าง เลือกของจากตู้แช่หรือชั้นวางก่อน แล้วกลับมาจ่ายเงินที่นี่',a:'i'},{t:'ฟังรายการสินค้าและราคาทั้งร้าน',a:'pl'},{t:'ปิดเมนู',a:'x'}];
   menu('เคาน์เตอร์คิดเงิน',it,{mw:'cash',ent:x=>{if(!x)return;if(x.a==='bk')return MW.tell(basketTxt(),1);if(x.a==='pl')return MW.tell(priceList(),1);if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;
    if(x.a==='pay')pay();else if(x.a==='ret'){const n=ret();MW.tell(n?'เจ้าวางของ '+n+' ชิ้นคืนที่เคาน์เตอร์ ไม่ได้ซื้อ':'ตะกร้าว่างอยู่แล้ว')}else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูเคาน์เตอร์',e)}}
 /* ---------- มุมน้ำร้อน ---------- */
 const fill=()=>{try{const ST=STM(),L9=LF();if(!ST||!ST.has())return false;const b=ST.get('bag')||{};if(!((b.noodle|0)>0)){MW.tell('เจ้าไม่มีบะหมี่ถ้วยที่ยังไม่ได้เติมน้ำร้อน หยิบได้ที่ชั้นขนมกลางร้าน แล้วจ่ายเงินก่อน');return false}
   const mx=ST.MWI.noodleh.mx;if((b.noodleh|0)>=mx){MW.tell('เจ้าถือบะหมี่ที่เติมน้ำร้อนแล้วได้ไม่เกิน '+mx+' ถ้วย กินของเดิมก่อน');return false}
   const ok=ST.tx(d=>{if(!(d.bag.noodle>0))return false;d.bag.noodle--;if(d.bag.noodle===0)delete d.bag.noodle;d.bag.noodleh=(d.bag.noodleh|0)+1},true);if(!ok){MW.tell('เติมน้ำร้อนไม่สำเร็จ ลองใหม่อีกครั้ง');return false}
   SS.nood++;if(L9)L9.L.noodT=Date.now()+NOODMS;fx('mwbox');fx('mwpour',.5);act('mwhot');
   setTimeout(()=>{try{const T2=STM();/* เติมถ้วยใหม่ซ้อนเข้ามาระหว่างรอ เวลาถูกเลื่อนออกไป ตัวจับเวลาของถ้วยก่อนต้องไม่บอกว่าพร้อม (ถ้วยล่าสุดมีตัวจับเวลาของตัวเอง) */if(MW.inMw&&T2&&T2.has()&&((T2.get('bag')||{}).noodleh|0)>0&&(!L9||Date.now()>=L9.L.noodT-800))MW.tell('บะหมี่ถ้วยครบ 3 นาทีแล้ว เส้นนุ่มกำลังดี กด V เลือกกินได้')}catch(e){}},NOODMS+500);
   MW.tell('เจ้าฉีกฝาบะหมี่ถ้วย เติมน้ำร้อนจนถึงขีด ปิดฝาไว้ รอ 3 นาทีให้เส้นนุ่ม แล้วกด V เลือกกิน');return true}catch(e){SS.err++;MW.er('shop','เติมน้ำร้อน',e);return false}};
 function hotM(){try{const ST=STM(),n=ST&&ST.has()?((ST.get('bag')||{}).noodle|0):0;menu('มุมน้ำร้อน',[{t:'เติมน้ำร้อนใส่บะหมี่ถ้วย เจ้ามี '+n+' ถ้วยที่ยังไม่ได้เติม',a:'fill'},{t:'ปิดเมนู',a:'x'}],{mw:'hot',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='fill')fill();else MW.tell('ปิดเมนู')}})}catch(e){SS.err++;MW.er('shop','เมนูน้ำร้อน',e)}}
 /* ---------- ประตูอัตโนมัติ ---------- */
 const GUIDE='ตู้แช่เครื่องดื่มและตู้แช่ข้าวกล่องอยู่ติดผนังด้านตะวันออก ชั้นขนมอยู่กลางร้าน เคาน์เตอร์คิดเงินอยู่ทางตะวันตกของประตู มุมน้ำร้อนอยู่ติดผนังด้านตะวันตก ป้ายรับสมัครงานอยู่ข้างประตู กด M เลือกจุดในร้านแล้วเดินไปได้ หยิบของใส่ตะกร้าก่อน แล้วไปจ่ายเงินที่เคาน์เตอร์';
 const doorTick=now=>{const s=inStore();if(s===!!SS.in)return;SS.in=s?1:0;if(!MW.inMw){clear();return}
  if(now-SS.doorT>1200){SS.doorT=now;fx('mwsdoor');if(s)fx('mwchime',.6);act('mwsdoor')}
  const W0=Wd();
  if(s){SS.ent++;const first=!SS.greet;SS.greet=1;MW.tell('ประตูกระจกอัตโนมัติเลื่อนเปิด เสียงกระดิ่งดัง เจ้าเข้ามาใน'+W0.STO.n+' อากาศเย็นจากเครื่องปรับอากาศ พนักงานกล่าวว่า สวัสดีค่ะ ยินดีต้อนรับค่ะ'+(first?' '+GUIDE:''))}
  else{SS.out++;const n=ret();MW.tell('ประตูกระจกอัตโนมัติเลื่อนเปิด เจ้าออกมาที่ลานหน้าร้าน'+(n?' ของในตะกร้า '+n+' ชิ้นที่ยังไม่ได้จ่ายเงิน เจ้าวางคืนไว้ที่เคาน์เตอร์แล้ว':''))}};
 const HND={mwcash:cashM,mwcool:coolM,mwmeal:mealM,mwshelf:shelfM,mwhot:hotM};
 const DO={mwcash:'จ่ายเงินที่เคาน์เตอร์',mwcool:'เลือกเครื่องดื่มจากตู้แช่',mwmeal:'เลือกข้าวกล่องจากตู้แช่',mwshelf:'เลือกของจากชั้นวาง',mwhot:'เติมน้ำร้อนใส่บะหมี่ถ้วย'};
 const put=()=>MW.npcPut(HND,DO);
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[PSRC,GUIDE,priceList(),'เคาน์เตอร์คิดเงิน','มุมน้ำร้อน','ฟังของในตะกร้า','วางของคืนทั้งหมด ไม่ซื้อแล้ว','ฟังรายการสินค้าและราคาทั้งร้าน'].concat(Object.values(CATN),Object.values(DO),Object.keys(PROD).map(nm));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};const ST=STM(),L9=LF();
  T(Object.keys(PROD).every(k=>{const P=PROD[k];return Number.isInteger(P.p)&&P.p>=1&&P.p<=500&&!!CATN[P.c]&&!!(ST&&ST.MWI[k])}),'ตารางสินค้าผิด (ราคาเป็นจำนวนเต็มบาท ทุกชิ้นอยู่ในรายการของของร่าง)');
  T(!L9||Object.keys(PROD).every(k=>k==='noodle'||!!L9.FOOD[k]),'มีสินค้าที่ซื้อแล้วกินไม่ได้');
  T(Object.keys(CATN).every(c=>Object.keys(PROD).some(k=>PROD[k].c===c)),'มีตู้หรือชั้นที่ไม่มีสินค้า');
  {const o=B.it,n0=B.n,s0=B.sum;B.it={water:2,rice:1};T(total()===61&&B.n===3,'คิดราคารวมผิด');B.it=o;B.n=n0;B.sum=s0}
  return F};
 MW.reg('shop',{PROD,PSRC,CATN,MAXB,B,SS,nm,total,basketTxt,clear,inStore,pickOne,shelfMenu,shelfItems,pay,ret,priceList,fill,doorTick,GUIDE,HND,DO,put,selfT,ALLT,
  init:()=>{put()},
  tick:now=>{try{doorTick(now)}catch(e){SS.err++;MW.er('shop','ประตูร้าน',e)}},
  enter:()=>{SS.in=inStore()?1:0},
  leave:()=>{SS.in=0;clear()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน ร้านสะดวกซื้อ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'shop'},o||{}));
 R('s_npc','เคาน์เตอร์ ตู้แช่ ชั้นวาง และมุมน้ำร้อนของร้านสะดวกซื้อ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('s_self','ข้อทดสอบตัวเองของตารางสินค้าและการคิดราคา',()=>selfT().length===0,null,{s:1});
 R('s_basket','ของในตะกร้ามีได้เฉพาะตอนอยู่ในร้าน จำนวนไม่เกินที่ตะกร้าใส่ได้ ทุกชิ้นเป็นสินค้าของร้าน',()=>{const K=Object.keys(B.it);return (!K.length||inStore())&&K.every(k=>!!PROD[k]&&Number.isInteger(B.it[k])&&B.it[k]>0)&&K.reduce((a,k)=>a+B.it[k],0)<=MAXB},()=>{clear()},{g:1500});
 R('s_door','สถานะอยู่ในร้านตรงกับตำแหน่งจริง',()=>!!SS.in===inStore(),()=>{SS.in=inStore()?1:0},{g:2000});
 R('s_err','ระบบร้านสะดวกซื้อไม่ผิดพลาด',()=>SS.err===0,null);
})()}catch(e){console.error('R209 shop',e);try{bugLog('รอบ 209','ร้านสะดวกซื้อโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('shop','ตั้งไฟล์',e)}catch(x){}}
/* ---- src/modern/systems/jobSystem.js ---- */
/* ===== รอบ 209 ไฟล์ src/modern/systems/jobSystem.js งานในเมือง 3 อาชีพแรกของโลกปัจจุบัน (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.32)
   ผู้บงการสั่ง 5 และ 6 ธ.ค. 2569: "ต้องมีหลายอาชีพหลายแบบ และต้องสมเหตุสมผล" "ให้มีอะไรทำในเมืองได้แล้ว" ทำงานได้เงินบาทจริงของร่างนี้ ไว้ซื้อของกิน
   ค่าจ้างมาจากข้อมูลจริงของประเทศไทย (ที่มาอยู่ใน WAGE และเอกสารโปรเจกต์ rules/modern-world-add-r209.md):
     ส่งของ (เดินส่งในหมู่บ้าน): ค่าส่งงานละ 15 บาท (ค่ารอบขั้นต่ำของแอปส่งอาหารหลังปรับปี 2567) บวกค่าระยะทางกิโลเมตรละ 5 บาท (สูตรราคากลางที่หน่วยงานรัฐเสนอปี 2569) ปัดเศษขึ้นเป็นบาท และทิปตามน้ำใจลูกค้า
     แคชเชียร์ร้านสะดวกซื้อ: วันละ 430 บาท (ประกาศรับพนักงานรายวันของเครือร้านสะดวกซื้อ มิถุนายน 2569) ทำงานวันละ 8 ชั่วโมง = ชั่วโมงละ 54 บาท จ่ายตามนาทีที่ทำงานจริง
     เก็บขยะในสวนสาธารณะ: ค่าแรงขั้นต่ำกรุงเทพมหานคร วันละ 400 บาท (ประกาศคณะกรรมการค่าจ้าง มีผล 1 กรกฎาคม 2568) = ชั่วโมงละ 50 บาท จ่ายตามนาทีที่ทำงานจริง
   ทำได้ทีละงาน งานค้างอยู่ในหน่วยความจำของเครื่อง ไม่ลงเซฟ (ปิดเกมกลางงาน = เลิกงานนั้น ไม่เสียเงิน ไม่เสียของ) เงินที่ได้เข้าเงินสดของร่างทันทีและบันทึกทันที
   ทำงานไม่ได้ตอนหิว กระหาย หรือง่วงถึงขั้นลำบาก (ระบบชีวิตประจำวัน) ปุ่ม G ในโลกปัจจุบัน = งานในเมือง (เดิมเป็นปุ่มเควสต์ของโลกผู้ฝึกตน)
   จุดในโลกที่เกิดระหว่างงาน: จุดส่งของหน้าบ้านลูกค้า (อยู่ในเมนู M เดินอัตโนมัติไปได้) และขยะในสวน (ไม่อยู่ในเมนู M ต้องฟังเสียงแล้วเดินหา เกมบอกเมื่ออยู่ในระยะ 4 ก้าว) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life,SH=()=>MW.sys.shop,HS=()=>MW.sys.house;
 const DBASE=15,DKM=5,DTIP=[[.35,10],[.45,20]],DMIN=60,DSLACK=90000,DPERM=600,DLATE=300000;/* ทิป: โอกาส 35% ได้ 10 บาท อีก 10% ได้ 20 บาท (ส่งทันเวลาเท่านั้น) / เวลาส่ง = 1 นาทีครึ่ง บวก 0.6 วินาทีต่อเมตร (เดินอัตโนมัติได้ราว 5 เมตรครึ่งต่อวินาที เผื่อเวลาไว้ราว 3 เท่า) / เลยกำหนด 5 นาทีลูกค้ายกเลิก */
 const CWAGE=54,CDAY=430,PWAGE=50,PDAY=400,CMISS=3,CWAIT=45000,LMAX=4,LIDLE=300000;
 /* ค่าจ้างรายชั่วโมงจ่ายเป็นงวดระหว่างทำงาน (กันค่าจ้างหายถ้าเกมปิดหรือเน็ตหลุดกลางกะ): แคชเชียร์ทุก 10 นาที 9 บาท เก็บขยะทุก 6 นาที 5 บาท (ตรงกับชั่วโมงละ 54 และ 50 บาทพอดี) เศษนาทีที่เหลือจ่ายตอนเลิกงาน */
 const CCH=[10,9],PCH=[6,5];
 const WAGE='ค่าแรงขั้นต่ำกรุงเทพมหานคร วันละ 400 บาท ตามประกาศคณะกรรมการค่าจ้าง มีผล 1 กรกฎาคม 2568 คิดเป็นชั่วโมงละ 50 บาท งานเก็บขยะในสวนจ่ายตามอัตรานี้ งานแคชเชียร์ร้านสะดวกซื้อจ่ายวันละ 430 บาท ตามประกาศรับพนักงานรายวันปี 2569 คิดเป็นชั่วโมงละ 54 บาท งานส่งของได้ค่าส่งงานละ 15 บาท เท่าค่ารอบขั้นต่ำของแอปส่งอาหาร บวกค่าระยะทางกิโลเมตรละ 5 บาท ตามสูตรราคากลางที่หน่วยงานรัฐเสนอปี 2569 และทิปตามน้ำใจลูกค้า';
 const J={k:'',del:null,cash:null,park:null,nextOrd:0,n:0,err:0,paid:0,lit:[],litId:0,litT:0,bcT:0,canc:0};
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const act=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const active=()=>!!J.k;
 const canWork=()=>{const L9=LF();if(!L9)return '';const b=L9.busy();if(b)return b+' ลุกหรือทำให้เสร็จก่อนค่อยรับงาน';return L9.canDo()};
 const payOut=(amt,key,n)=>{try{const ST=STM();amt=Math.max(0,Math.floor(+amt||0));if(!ST||!ST.has())return false;const ok=ST.tx(d=>{d.cash=Math.min(1e12,d.cash+amt);d.earn=Math.min(1e12,d.earn+amt);if(key)d[key]=Math.min(1e9,d[key]+(n||0))},true);if(ok)J.paid+=amt;else MW.er('job','จ่ายค่าจ้างไม่สำเร็จ '+amt);return ok}catch(e){J.err++;MW.er('job','จ่ายค่าจ้าง',e);return false}};
 const cashNow=()=>{const E=EC();return E&&E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดตอนนี้'):''};
 const dirTxt=(x,y)=>{const W0=Wd(),dx=x-S.x,dy=y-S.y,d=Math.round(Math.hypot(dx,dy));return d<=1?'อยู่ตรงนี้แล้ว':'อยู่ทาง'+W0.dirTo(dx,dy)+' ห่างประมาณ '+d+' ก้าว'};
 const tod=()=>{try{const p=MW.sys.time.parts(),h=p.h;return (h>=11&&h<13)||(h>=17&&h<20)?'peak':(h>=6&&h<22)?'day':'night'}catch(e){return 'day'}};
 const wRm=w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1);try{if(goal===w){goal=null;walk=false}}catch(e){}};
 /* ---------- 1) งานส่งของ ---------- */
 const delPay=m=>DBASE+Math.ceil(DKM*m/1000);
 const delPick=()=>{const W0=Wd(),H=HS();if(!W0||!H||!H.H.list.length)return null;const dx0=350,dy0=313,L=H.H.list;
  for(let i=0;i<60;i++){const h=L[Math.floor(Math.random()*L.length)],dy=h.side==='เหนือ'?1:-1,gx=h.gate[0],gy=h.gate[1]+dy;if(!W0.WK[W0.tileL(gx,gy)])continue;
   const m=Math.abs(gx-dx0)+Math.abs(gy-dy0);if(m<DMIN)continue;const x=W0.X0+gx,y=W0.Y0+gy;if(W.some(w=>w.npc&&w.z===W0.ZID&&Math.hypot(w.x-x,w.y-y)<6))continue;/* ห่างจุดที่กด Enter ได้จุดอื่นอย่างน้อย 6 ก้าว ไม่มีที่ยืนที่ Enter โดนสองจุด (ระยะ Enter 2.5 ก้าว) */return{h,x,y,m}}
  return null};
 const ORD=[['น้ำดื่ม 2 ขวด และข้าวกล่อง 1 กล่อง'],['นมจืด 3 กล่อง และขนมปัง 2 ชิ้น'],['ข้าวผัดหมู 2 กล่อง และชาเขียว 2 ขวด'],['บะหมี่ถ้วย 4 ถ้วย และน้ำดื่ม 1 ขวด'],['กาแฟกระป๋อง 2 กระป๋อง และมันฝรั่งทอดกรอบ 1 ซอง'],['น้ำส้ม 2 ขวด และผลไม้ตัดแต่ง 2 ถ้วย']];
 const delStart=()=>{try{if(J.k){MW.tell('เจ้ามีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อนจึงรับงานใหม่ได้');return false}const S9=SH();if(!S9||!S9.inStore()){MW.tell('รับงานส่งของได้ที่ป้ายรับสมัครงานในร้านสะดวกซื้อ');return false}
   const why=canWork();if(why){MW.tell(why);return false}const now=Date.now();if(now<J.nextOrd){MW.tell('ตอนนี้ยังไม่มีออเดอร์ใหม่เข้ามา รออีกประมาณ '+Math.ceil((J.nextOrd-now)/1000)+' วินาที ช่วงเที่ยงและช่วงเย็นออเดอร์เข้าถี่กว่า');return false}
   const p=delPick();if(!p){MW.tell('ตอนนี้ยังไม่มีออเดอร์ รอสักครู่แล้วลองใหม่');return false}const H=HS(),pay=delPay(p.m),due=now+DSLACK+p.m*DPERM,items=ORD[Math.floor(Math.random()*ORD.length)][0];
   const w={z:Wd().ZID,n:'จุดส่งของ หน้า'+H.label(p.h.k)+' (กด Enter ส่งของ)',x:p.x,y:p.y,npc:'mwdel',mw:1,fk:1,fid:'mwdel',obj:1};W.push(w);
   J.k='del';J.del={w,no:p.h.no,lab:H.label(p.h.k),soi:p.h.soi,side:p.h.side,m:p.m,pay,t0:now,due,items};J.n++;fx('mwbag');act('mwpick');
   MW.tell('พนักงานยื่นถุงให้ ในถุงมี'+items+' ส่งที่'+J.del.lab+' ซอยรื่นรมย์ '+p.h.soi+' ฝั่ง'+p.h.side+' ระยะประมาณ '+p.m+' เมตร ค่าส่ง '+pay+' บาท ต้องถึงภายใน '+Math.ceil((due-now)/60000)+' นาที กด M เลือก จุดส่งของ แล้วเดินไป ถึงหน้าบ้านแล้วกด Enter กด G ดูงาน');return true}catch(e){J.err++;MW.er('job','รับงานส่งของ',e);return false}};
 const delClear=()=>{const d=J.del;if(d&&d.w)wRm(d.w);W.filter(w=>w&&w.npc==='mwdel').forEach(wRm);J.del=null;if(J.k==='del')J.k=''};
 const delGap=()=>{const t=tod();return t==='peak'?rnd(20000,40000):t==='day'?rnd(45000,90000):rnd(120000,240000)};/* ช่วงรอออเดอร์ถัดไป: เที่ยงและเย็นออเดอร์ถี่ กลางวันปานกลาง กลางคืนห่าง (ไรเดอร์จริงต้องรอออเดอร์) */
 const delDone=()=>{try{const d=J.del;if(!d||J.k!=='del'){MW.tell('ตอนนี้ไม่มีของที่ต้องส่งที่นี่');return false}if(Math.hypot(S.x-d.w.x,S.y-d.w.y)>2.6){MW.tell('ยังไม่ถึงหน้าบ้านลูกค้า '+dirTxt(d.w.x,d.w.y));return false}
   const now=Date.now(),late=now>d.due;let tip=0;if(!late){const r=Math.random();for(const a of DTIP){if(r<a[0]){tip=a[1];break}}}const tot=d.pay+tip;
   fx('mwknock');act('mwknock');try{const A9=AUS();if(A9)A9.play('r_mwscro_'+(1+Math.floor(Math.random()*2)),{g:.5,bus:'sfx',att:.01,rel:.1,at:1.3})}catch(e){}fx('mwbag',2);fx('mwrcpt',2.7);
   const lab=d.lab;delClear();J.nextOrd=now+delGap();const ok=payOut(tot,'jd',1);try{const L9=LF();if(L9)L9.add({hun:-5,thi:-10,ene:-8})}catch(e){}
   MW.tell('เจ้าเคาะประตูรั้ว ลูกค้า'+lab+' เปิดประตูออกมารับของ '+(late?'ลูกค้าบ่นว่ามาช้ากว่ากำหนด ':'')+(ok?'ได้ค่าส่ง '+d.pay+' บาท'+(tip?' ลูกค้าให้ทิป '+tip+' บาท รวม '+tot+' บาท':'')+' '+cashNow():'แต่บันทึกค่าส่งไม่สำเร็จ ลองรับงานใหม่อีกครั้ง')+' กลับไปรับงานต่อได้ที่ป้ายรับสมัครงานในร้านสะดวกซื้อ');return ok}catch(e){J.err++;MW.er('job','ส่งของ',e);return false}};
 const delCancel=why=>{if(J.k!=='del')return;delClear();J.canc++;J.nextOrd=Date.now()+delGap();if(why)MW.tell(why)};
 /* ---------- 2) งานแคชเชียร์ ---------- */
 const atStaff=()=>{try{const W0=Wd();return !!W0&&MW.inMw&&W0.inR(S.x-W0.X0,S.y-W0.Y0,W0.STO.staff)}catch(e){return false}};
 const cGap=()=>{const t=tod();return t==='peak'?rnd(6000,14000):t==='day'?rnd(10000,24000):rnd(25000,50000)};
 const cashStart=()=>{try{if(J.k==='cash')return cashScan();if(J.k){MW.tell('เจ้ามีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อน');return false}if(!atStaff()){MW.tell('ต้องยืนหลังเคาน์เตอร์ก่อนจึงเริ่มกะได้');return false}
   const why=canWork();if(why){MW.tell(why);return false}const now=Date.now();J.k='cash';J.cash={t0:now,served:0,miss:0,cust:null,next:now+rnd(3000,7000),pm:0,got:0,pt:0};J.n++;
   MW.tell('เจ้าเริ่มกะแคชเชียร์ ค่าจ้างชั่วโมงละ '+CWAGE+' บาท คิดตามนาทีที่ทำงานจริง เมื่อลูกค้าวางของบนเคาน์เตอร์ กด Enter สแกนทีละชิ้นจนครบ ปล่อยลูกค้ารอนานจะเดินออก เดินออกจากหลังเคาน์เตอร์ หรือกด G เพื่อเลิกกะ');return true}catch(e){J.err++;MW.er('job','เริ่มกะแคชเชียร์',e);return false}};
 const cashScan=()=>{const c=J.cash;if(!c)return false;const u=c.cust;if(!u){MW.tell('ยังไม่มีลูกค้าที่เคาน์เตอร์ รอสักครู่ กด G เพื่อดูงานหรือเลิกกะ');return false}
  fx('mwbeep');u.left--;if(u.left>0){MW.tell('สแกนแล้ว เหลืออีก '+u.left+' ชิ้น',1);return true}
  fx('mwrcpt',.35);fx('mwbag',1);act('mwpay');c.cust=null;c.served++;c.next=Date.now()+cGap();try{const ST=STM();ST.set('jc',Math.min(1e9,(ST.get('jc')||0)+1));const L9=LF();if(L9)L9.add({thi:-3,ene:-3})}catch(e){}
  MW.tell('สแกนครบ รับเงิน ทอนเงิน ใส่ถุงให้ลูกค้า ลูกค้ากล่าวขอบคุณแล้วเดินออกไป กะนี้คิดเงินให้ลูกค้าแล้ว '+c.served+' คน');return true};
 const cashEnd=why=>{const c=J.cash;if(J.k!=='cash'||!c)return;J.k='';J.cash=null;const min=Math.floor((Date.now()-c.t0)/60000),pay=Math.floor(Math.max(0,min-c.pm)*CWAGE/60);let ok=true;if(pay>0)ok=payOut(pay);const tot=c.got+(ok?pay:0);
  MW.tell((why?why+' ':'')+'เลิกกะแคชเชียร์ ทำงาน '+min+' นาที คิดเงินให้ลูกค้า '+c.served+' คน '+(tot>0?'กะนี้ได้ค่าจ้างรวม '+tot+' บาท '+cashNow():'ทำงานยังไม่ครบนาทีที่ได้ค่าจ้าง ชั่วโมงละ '+CWAGE+' บาท')+(ok?'':' ค่าจ้างงวดสุดท้ายบันทึกไม่สำเร็จ'))};
 /* จ่ายค่าจ้างเป็นงวด: s = สถานะกะ (t0 เวลาเริ่ม pm นาทีที่จ่ายแล้ว got เงินที่ได้แล้ว pt เวลาที่ลองจ่ายล่าสุด) CH = [นาทีต่องวด บาทต่องวด] upto = เวลาสิ้นสุดที่นับได้ */
 const chunkPay=(s,CH,upto,now)=>{const min=Math.floor((upto-s.t0)/60000);if(min-s.pm<CH[0]||now-s.pt<5000)return 0;s.pt=now;if(!payOut(CH[1]))return 0;s.pm+=CH[0];s.got+=CH[1];MW.tell('ทำงานครบอีก '+CH[0]+' นาที ได้ค่าจ้าง '+CH[1]+' บาท '+cashNow());return CH[1]};
 const cashTick=now=>{const c=J.cash;if(!c)return;if(!atStaff())return cashEnd('เจ้าเดินออกจากหลังเคาน์เตอร์');chunkPay(c,CCH,now,now);const u=c.cust;
  if(!u){if(now>=c.next){const n=1+Math.floor(Math.random()*4);c.cust={n,left:n,t:now,due:now+CWAIT};try{const A9=AUS(),W0=Wd();if(A9){A9.fxAt('mwsdoor',W0.X0+350,W0.Y0+314,40,.55);for(let i=0;i<n;i++)A9.fx('mwput',1.4+i*.35,.6)}}catch(e){}
    MW.tell('ลูกค้าเดินเข้าร้าน วางของ '+n+' ชิ้นบนเคาน์เตอร์ กด Enter สแกนทีละชิ้น')}return}
  if(now>u.due){c.cust=null;c.miss++;c.next=now+cGap();if(c.miss>=CMISS)return cashEnd('ลูกค้ารอนานจนเดินออกไป '+CMISS+' คนแล้ว ผู้จัดการร้านให้เจ้าพักกะ');MW.tell('ลูกค้ารอนานเกินไป วางของทิ้งไว้แล้วเดินออกจากร้าน')}};
 /* ---------- 3) งานเก็บขยะในสวน ---------- */
 const inPark=(x,y)=>{try{const W0=Wd(),l=(x==null?S.x:x)-W0.X0,t=(y==null?S.y:y)-W0.Y0;return MW.inMw&&l>=2&&l<=287&&t>=310&&t<=598}catch(e){return false}};
 const litSpawn=()=>{const W0=Wd();if(!W0)return null;const P=W0.PARK.in;
  for(let i=0;i<80;i++){const l=P[0]+Math.floor(Math.random()*(P[2]-P[0]+1)),t=P[1]+Math.floor(Math.random()*(P[3]-P[1]+1)),k=W0.tileL(l,t);if(k!==W0.T.PATH&&k!==W0.T.GRASS)continue;const x=W0.X0+l,y=W0.Y0+t,d=Math.hypot(x-S.x,y-S.y);
   if(d<10||d>90)continue;if(J.lit.some(w=>Math.hypot(w.x-x,w.y-y)<8))continue;if(W.some(w=>w.npc&&w.z===W0.ZID&&Math.hypot(w.x-x,w.y-y)<6))continue;
   const id=++J.litId,w={z:W0.ZID,n:'ขยะชิ้นที่ '+id+' (กด Enter เก็บ)',x,y,npc:'mwlit',mw:1,fk:1,fid:'mwlit'+id,obj:1,lm:'มีขยะตกอยู่ใกล้ๆ ไม่เกิน 4 ก้าว เดินเข้าไปชิดแล้วกด Enter เก็บ'};W.push(w);J.lit.push(w);return w}
  return null};
 const litClear=()=>{J.lit.forEach(wRm);J.lit=[];W.filter(w=>w&&w.npc==='mwlit').forEach(wRm)};
 const litNear=()=>{let b=null,bd=1e9;J.lit.forEach(w=>{const d=Math.hypot(w.x-S.x,w.y-S.y);if(d<bd){bd=d;b=w}});return b};
 const litTxt=()=>{const w=litNear();return w?'ขยะชิ้นที่ใกล้ที่สุด'+dirTxt(w.x,w.y):'ยังไม่มีขยะให้เก็บ รอสักครู่'};
 const parkStart=()=>{try{if(J.k==='park'){MW.tell('เจ้ากำลังทำงานเก็บขยะอยู่แล้ว '+litTxt()+' กด G ดูงานหรือเลิกงาน');return false}if(J.k){MW.tell('เจ้ามีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อน');return false}
   const why=canWork();if(why){MW.tell(why);return false}const now=Date.now();J.k='park';J.park={t0:now,picked:0,last:now,pm:0,got:0,pt:0};J.n++;J.litT=0;for(let i=0;i<LMAX;i++)litSpawn();
   MW.tell('เจ้ารับงานเก็บขยะในสวนสาธารณะรื่นรมย์ ได้ถุงขยะมา 1 ใบ ค่าจ้างชั่วโมงละ '+PWAGE+' บาท คิดตามนาทีที่ทำงานจริง ฟังเสียงกระดาษและถุงขยับตามลม เดินเข้าไปหา เกมบอกเมื่ออยู่ใกล้ไม่เกิน 4 ก้าว ชิดแล้วกด Enter เก็บ กด G ฟังทิศของขยะชิ้นที่ใกล้ที่สุด หรือเลิกงาน '+litTxt());return true}catch(e){J.err++;MW.er('job','รับงานเก็บขยะ',e);return false}};
 const parkPick=w=>{try{const p=J.park;if(J.k!=='park'||!p||!w||J.lit.indexOf(w)<0){if(w)wRm(w);MW.tell('ตรงนี้ไม่มีขยะให้เก็บแล้ว');return false}
   fx('mwrustle');act('mwlitp');wRm(w);J.lit.splice(J.lit.indexOf(w),1);p.picked++;p.last=Date.now();try{const ST=STM();ST.set('jl',Math.min(1e9,(ST.get('jl')||0)+1));const L9=LF();if(L9)L9.add({thi:-4,ene:-3})}catch(e){}
   J.litT=Date.now()+1500;MW.tell('เก็บขยะใส่ถุงแล้ว กะนี้เก็บได้ '+p.picked+' ชิ้น '+litTxt());return true}catch(e){J.err++;MW.er('job','เก็บขยะ',e);return false}};
 const parkUpto=p=>p.picked>0?Math.min(Date.now(),p.last+60000):p.t0;/* นับเวลาถึง 1 นาทีหลังเก็บขยะชิ้นล่าสุด (ยืนเฉยๆ ไม่ได้ค่าจ้าง) */
 const parkEnd=why=>{const p=J.park;if(J.k!=='park'||!p)return;J.k='';J.park=null;litClear();const min=Math.max(0,Math.floor((parkUpto(p)-p.t0)/60000)),pay=Math.floor(Math.max(0,min-p.pm)*PWAGE/60);let ok=true;if(pay>0)ok=payOut(pay);const tot=p.got+(ok?pay:0);
  MW.tell((why?why+' ':'')+'เลิกงานเก็บขยะ เก็บได้ '+p.picked+' ชิ้น ทำงาน '+min+' นาที '+(tot>0?'งานนี้ได้ค่าจ้างรวม '+tot+' บาท '+cashNow():'ยังไม่ครบนาทีที่ได้ค่าจ้าง ชั่วโมงละ '+PWAGE+' บาท')+(ok?'':' ค่าจ้างงวดสุดท้ายบันทึกไม่สำเร็จ'))};
 const parkTick=now=>{const p=J.park;if(!p)return;if(!inPark())return parkEnd('เจ้าเดินออกจากสวน');if(now-p.last>LIDLE)return parkEnd('เจ้าไม่ได้เก็บขยะนานเกิน 5 นาที หัวหน้างานให้เลิกงาน');chunkPay(p,PCH,parkUpto(p),now);
  if(J.lit.length<LMAX&&now>=J.litT){litSpawn();J.litT=now+2500}
  if(now>=J.bcT){J.bcT=now+rnd(3000,4500);const w=litNear();if(w&&Math.hypot(w.x-S.x,w.y-S.y)<=45){try{const A9=AUS();if(A9)A9.fxAt('mwlitter',w.x,w.y,45,.75)}catch(e){}}}};
 /* ---------- ปุ่ม G และจุดที่กด Enter ได้ ---------- */
 const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+' นาที '+(s%60)+' วินาที'};
 const idleItems=()=>['ตอนนี้เจ้าไม่ได้ทำงาน งานในย่านรื่นรมย์มี 3 อย่าง ได้เงินบาทเข้ากระเป๋าสตางค์ของร่างนี้',
  'งานส่งของ รับงานที่ป้ายรับสมัครงานในร้านสะดวกซื้อ เดินเอาของไปส่งหน้าบ้านลูกค้าในหมู่บ้าน ค่าส่งงานละ '+DBASE+' บาท บวกค่าระยะทาง และทิปจากลูกค้า',
  'งานแคชเชียร์ เดินไปหลังเคาน์เตอร์ในร้านสะดวกซื้อแล้วกด Enter เริ่มกะ สแกนสินค้าให้ลูกค้า ค่าจ้างชั่วโมงละ '+CWAGE+' บาท',
  'งานเก็บขยะในสวนสาธารณะ รับงานที่ป้ายหน้าทางเข้าสวน ฟังเสียงแล้วเดินไปเก็บ ค่าจ้างชั่วโมงละ '+PWAGE+' บาท',
  WAGE];
 const jobMenu=()=>{try{const now=Date.now();let it;
   if(J.k==='del'&&J.del){const d=J.del;it=[{t:'งานส่งของ ไปส่งที่'+d.lab+' ซอยรื่นรมย์ '+d.soi+' ฝั่ง'+d.side+' จุดส่งของ'+dirTxt(d.w.x,d.w.y)+(now>d.due?' เลยเวลาที่กำหนดแล้ว':' เหลือเวลา '+mmss(d.due-now))+' ค่าส่ง '+d.pay+' บาท',a:'st'},{t:'เดินอัตโนมัติไปจุดส่งของ',a:'go'},{t:'ยกเลิกงานส่งของ เอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง',a:'cancel'}]}
   else if(J.k==='cash'&&J.cash){const c=J.cash;it=[{t:'กะแคชเชียร์ ทำงานมาแล้ว '+Math.floor((now-c.t0)/60000)+' นาที คิดเงินให้ลูกค้า '+c.served+' คน '+(c.cust?'มีลูกค้ารออยู่ เหลือ '+c.cust.left+' ชิ้น กด Enter ที่หลังเคาน์เตอร์เพื่อสแกน':'ยังไม่มีลูกค้า'),a:'st'},{t:'เลิกกะ รับค่าจ้าง',a:'end'}]}
   else if(J.k==='park'&&J.park){const p=J.park;it=[{t:'งานเก็บขยะในสวน เก็บได้ '+p.picked+' ชิ้น ทำงานมาแล้ว '+Math.floor((now-p.t0)/60000)+' นาที '+litTxt(),a:'st'},{t:'เลิกงาน รับค่าจ้าง',a:'end'}]}
   else it=idleItems().map(t=>({t,a:'st'}));
   menu('งานในเมือง',it,{mw:'job',ent:x=>{if(!x)return;if(x.a==='st'){if(J.k==='park')return MW.tell(litTxt(),1);if(J.k==='del'&&J.del)return MW.tell('จุดส่งของ'+dirTxt(J.del.w.x,J.del.w.y)+(Date.now()>J.del.due?' เลยเวลาที่กำหนดแล้ว':' เหลือเวลา '+mmss(J.del.due-Date.now())),1);return MW.tell(x.t,1)}
    mode='play';mn=null;if(x.a==='go'&&J.del){goal=J.del.w;walk=true;MW.tell('ล็อกเป้าหมาย '+J.del.w.n+' เริ่มเดินอัตโนมัติ กดปุ่มใดก็ได้เพื่อหยุด')}
    else if(x.a==='cancel')delCancel('เจ้ายกเลิกงานส่งของ เอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง');else if(x.a==='end'){if(J.k==='cash')cashEnd('');else if(J.k==='park')parkEnd('')}}})}catch(e){J.err++;MW.er('job','เมนูงาน',e)}};
 function boardM(){try{menu('ป้ายรับสมัครงาน',[{t:'รับงานส่งของ เดินส่งในหมู่บ้านรื่นรมย์ ค่าส่งงานละ '+DBASE+' บาท บวกค่าระยะทาง',a:'del'},{t:'งานแคชเชียร์ ชั่วโมงละ '+CWAGE+' บาท เดินไปหลังเคาน์เตอร์แล้วกด Enter เพื่อเริ่มกะ',a:'i'},{t:'งานเก็บขยะในสวนสาธารณะ ชั่วโมงละ '+PWAGE+' บาท รับงานที่ป้ายหน้าทางเข้าสวน ฝั่งตรงข้ามถนนทางทิศตะวันตก',a:'i'},{t:'ฟังที่มาของค่าจ้าง',a:'wage'},{t:'ปิดเมนู',a:'x'}],
   {mw:'board',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);if(x.a==='wage')return MW.tell(WAGE,1);mode='play';mn=null;if(x.a==='del')delStart();else MW.tell('ปิดเมนู')}})}catch(e){J.err++;MW.er('job','ป้ายรับสมัครงาน',e)}}
 function staffM(){cashStart()}
 function parkM(){try{if(J.k==='park')return parkStart();menu('ป้ายรับคนเก็บขยะ',[{t:'รับงานเก็บขยะในสวนสาธารณะรื่นรมย์ ค่าจ้างชั่วโมงละ '+PWAGE+' บาท',a:'go'},{t:'ฟังวิธีทำงาน ฟังเสียงกระดาษและถุงขยับตามลม เดินเข้าไปหา ชิดแล้วกด Enter เก็บ กด G ฟังทิศ เดินออกจากสวนหรือกด G เพื่อเลิกงาน',a:'i'},{t:'ปิดเมนู',a:'x'}],
   {mw:'parkjob',ent:x=>{if(!x)return;if(x.a==='i')return MW.tell(x.t,1);mode='play';mn=null;if(x.a==='go')parkStart();else MW.tell('ปิดเมนู')}})}catch(e){J.err++;MW.er('job','ป้ายเก็บขยะ',e)}}
 function delM(){delDone()}
 function litM(w){parkPick(w)}
 const HND={mwjob:boardM,mwstaff:staffM,mwpark:parkM,mwdel:delM,mwlit:litM};
 const DO={mwjob:'ดูงานและรับงานส่งของ',mwstaff:'เริ่มกะแคชเชียร์ หรือสแกนสินค้าให้ลูกค้า',mwpark:'รับงานเก็บขยะในสวน',mwdel:'ส่งของให้ลูกค้า',mwlit:'เก็บขยะ'};
 const put=()=>MW.npcPut(HND,DO);
 const stopAll=()=>{if(J.del||J.k==='del'){delClear()}if(J.cash){J.cash=null}if(J.park||J.lit.length){J.park=null;litClear()}J.k=''};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>[WAGE,'งานในเมือง','ป้ายรับสมัครงาน','ป้ายรับคนเก็บขยะ','เดินอัตโนมัติไปจุดส่งของ','เลิกกะ รับค่าจ้าง','เลิกงาน รับค่าจ้าง'].concat(idleItems(),Object.values(DO),ORD.map(a=>a[0]));
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(delPay(0)===15&&delPay(1)===16&&delPay(200)===16&&delPay(201)===17&&delPay(1000)===20,'สูตรค่าส่งของผิด (งานละ 15 บาท บวกกิโลเมตรละ 5 บาท ปัดขึ้น)');
  T(Math.floor(60*CWAGE/60)===54&&Math.round(CDAY/8)===CWAGE&&Math.round(PDAY/8)===PWAGE&&Math.floor(30*PWAGE/60)===25,'ค่าจ้างรายชั่วโมงไม่ตรงกับค่าจ้างรายวัน');
  T(DTIP.every(a=>a[0]>0&&a[0]<1&&Number.isInteger(a[1]))&&DTIP[0][0]<DTIP[1][0],'ตารางทิปผิด');
  T(CCH[1]===CCH[0]*CWAGE/60&&PCH[1]===PCH[0]*PWAGE/60,'ค่าจ้างรายงวดไม่ตรงกับค่าจ้างรายชั่วโมง');return F};
 const ok1=()=>{const n=(J.del?1:0)+(J.cash?1:0)+(J.park?1:0);return n<=1&&(J.k===''?n===0:(J.k==='del'?!!J.del:J.k==='cash'?!!J.cash:J.k==='park'?!!J.park:false))};
 MW.reg('job',{J,DBASE,DKM,DTIP,CWAGE,PWAGE,CMISS,CWAIT,LMAX,WAGE,ORD,active,canWork,payOut,delPay,delPick,delStart,delDone,delCancel,delClear,cashStart,cashScan,cashEnd,cashTick,chunkPay,CCH,PCH,parkUpto,atStaff,inPark,litSpawn,litClear,litNear,litTxt,parkStart,parkPick,parkEnd,parkTick,jobMenu,stopAll,selfT,ALLT,HND,DO,put,ok1,
  init:()=>{put()},
  tick:now=>{if(!MW.inMw){if(J.k||J.lit.length)stopAll();return}try{if(J.del&&now>J.del.due+DLATE)delCancel('ลูกค้ารอนานเกินไปจึงยกเลิกออเดอร์ เจ้าเอาของกลับไปคืนร้าน ไม่ได้ค่าส่ง');cashTick(now);parkTick(now)}catch(e){J.err++;MW.er('job','ลูปงาน',e)}},
  leave:()=>{stopAll()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน งานในเมือง: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน งานในเมือง: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน งานในเมือง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'job'},o||{}));
 R('j_npc','ป้ายรับสมัครงาน ที่ยืนแคชเชียร์ ป้ายเก็บขยะ จุดส่งของ และขยะ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('j_one','ทำงานได้ทีละงาน สถานะงานตรงกับงานที่ทำอยู่',ok1,()=>{stopAll()},{g:1500});
 R('j_out','ไม่มีงานค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>MW.inMw||(!J.k&&!J.lit.length),()=>{stopAll()},{g:1500});
 R('j_del','จุดส่งของอยู่ในโลกเฉพาะตอนมีงานส่งของ มีได้จุดเดียว อยู่บนช่องที่เดินได้',()=>{const L=W.filter(w=>w&&w.npc==='mwdel');if(!J.del)return L.length===0;const W0=Wd();return L.length===1&&L[0]===J.del.w&&!!W0&&!!W0.WK[W0.tileAt(L[0].x,L[0].y)]},()=>{if(!J.del)W.filter(w=>w&&w.npc==='mwdel').forEach(wRm);else{delClear()}},{g:1500});
 R('j_lit','ขยะอยู่ในสวนเฉพาะตอนทำงานเก็บขยะ ไม่เกิน '+LMAX+' ชิ้น อยู่บนช่องที่เดินได้ในสวน',()=>{const L=W.filter(w=>w&&w.npc==='mwlit');if(!J.park)return L.length===0&&J.lit.length===0;const W0=Wd();return L.length===J.lit.length&&L.length<=LMAX&&L.every(w=>J.lit.indexOf(w)>=0&&inPark(w.x,w.y)&&!!W0.WK[W0.tileAt(w.x,w.y)])},()=>{if(!J.park)litClear();else{litClear()}},{g:1500});
 R('j_self','ข้อทดสอบตัวเองของค่าจ้าง',()=>selfT().length===0,null,{s:1});
 R('j_err','ระบบงานในเมืองไม่ผิดพลาด',()=>J.err===0,null);
})()}catch(e){console.error('R209 job',e);try{bugLog('รอบ 209','งานในเมืองโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('job','ตั้งไฟล์',e)}catch(x){}}
/* ===== จบบล็อกโลกปัจจุบันและโลกมนุษย์ (รอบ 210) ===== */
