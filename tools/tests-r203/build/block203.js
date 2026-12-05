/* ===== รอบ 203 (5 ธ.ค. 2569 ผู้บงการสั่ง "จัดเมนูโทรศัพท์ให้เล่นง่ายๆ คุณไปทดสอบเล่นดู มันยากมาก ลองจำลองตัวเองเป็นผู้เล่นพิการทางสายตา ไม่ให้ข้อความต่างๆมันมาขวางการเล่น เกมเราเมนูมันเยอะมาก ต้องทำให้มันเล่นสะอาดมากขึ้นสำหรับโทรศัพท์")
   ตัวโค้ดของเมนูโทรศัพท์แก้ที่ต้นฉบับ ไม่ห่อทับ (หัวข้อ MOBILE MENU UI: MOBMOVE MOBQUICK MOBG mobLab mobItems mobFoc mobTop mobLogSet mobAlwaysSet mobHoldOn renderMob / conf / A.logRead / window.__SR.again)
   บล็อกนี้มีเฉพาะ ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 และคู่มือ U ของเมนูโทรศัพท์แบบใหม่
   ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่บนคีย์บอร์ด ไม่มีคำสั่งใหม่ใน MAIN ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีไฟล์เสียงใหม่ บนคอมพิวเตอร์ไม่มีอะไรเปลี่ยน ===== */
try{(()=>{
 const Q=window.__MOB203={v:203,err:0,fix:0,last:''};
 const er=(w,e)=>{Q.err++;Q.last=w+' '+((e&&e.message)||e);try{bugLog('รอบ 203',Q.last)}catch(x){}};
 const NEED=MOBG0.map(g=>g[0]);
 const SAMP=[['ปีนขึ้นภูเขา (Page Up)','PageUp','ปีนขึ้นภูเขา'],['เพิ่มเสียงดนตรี (Shift+Page Up)','S+PageUp','เพิ่มเสียงดนตรี'],['วิญญาณอุปกรณ์ ฝัง ถอด ล้าง และหลอมเศษหิน (Shift \\)','S+Backslash','วิญญาณอุปกรณ์ ฝัง ถอด ล้าง และหลอมเศษหิน'],['ข้อความเสียง อัดส่ง และฟัง (;)','Semicolon','ข้อความเสียง อัดส่ง และฟัง'],['สลับหมวดเลือกเป้า อสูร ผู้เล่น ศิษย์และผู้ติดตาม (ปุ่มเหนือ Tab)','Backquote','สลับหมวดเลือกเป้า อสูร ผู้เล่น ศิษย์และผู้ติดตาม'],['บัญชีและเปลี่ยนรหัสผ่าน ลืมรหัสส่งลิงก์ทางอีเมล (Shift ขีดกลาง)','S+Minus','บัญชีและเปลี่ยนรหัสผ่าน ลืมรหัสส่งลิงก์ทางอีเมล'],['เมนูผู้ทดสอบ (GM)','F8','เมนูผู้ทดสอบ (GM)'],['⬆ เดินไปข้างหน้า','ArrowUp','เดินหน้า'],['✖ ปิด','x','ปิด'],['ทะลวงขั้น (ไม่มีโอสถสร้างรากฐาน)','x','ทะลวงขั้น (ไม่มีโอสถสร้างรากฐาน)']];
 /* ตัวตรวจ: stat = ข้อมูลคงที่ (ใช้ตอนเริ่มเกมด้วย) ส่วนที่เหลือตรวจหน้าจอโทรศัพท์จริง เฉพาะเมื่อวาดเมนูของโหมดปัจจุบันแล้ว (ระหว่างรอวาดใหม่ 0.7 วินาทีไม่นับ) */
 const bad=stat=>{const o=[];
  try{
   if(!Array.isArray(MOBG)||!Array.isArray(MOBMOVE)||!Array.isArray(MOBQUICK)){o.push('รอบ 203: ตารางเมนูโทรศัพท์เสีย');return o}
   const ids=MOBG.map(g=>g&&g[0]);NEED.forEach(k=>{if(!ids.includes(k))o.push('รอบ 203: เมนูโทรศัพท์ไม่มีหมวด '+k)});
   if(new Set(ids).size!==ids.length)o.push('รอบ 203: หมวดของเมนูโทรศัพท์ซ้ำกัน');
   MOBG.forEach(g=>{if(!Array.isArray(g)||typeof g[0]!=='string'||typeof g[1]!=='string'||!g[1].trim()||(g[2]!==null&&!Array.isArray(g[2])))o.push('รอบ 203: หมวดของเมนูโทรศัพท์ผิดรูปแบบ')});
   if(MOBG.filter(g=>g&&g[2]===null).length!==1)o.push('รอบ 203: ต้องมีหมวดรับปุ่มที่ยังไม่ได้จัดหมวดหนึ่งหมวดพอดี');
   {const seen={};MOBG.forEach(g=>{if(g&&Array.isArray(g[2]))g[2].forEach(c=>{if(typeof c!=='string')o.push('รอบ 203: รหัสปุ่มในหมวด '+g[0]+' ผิดรูปแบบ');else if(seen[c])o.push('รอบ 203: ปุ่ม '+c+' อยู่สองหมวด '+seen[c]+' กับ '+g[0]);else seen[c]=g[0]})})}
   if(MOBMOVE.length!==6||new Set(MOBMOVE).size!==6)o.push('รอบ 203: ปุ่มเดินของเมนูโทรศัพท์ไม่ครบ 6 ปุ่ม');
   MOBMOVE.concat(MOBQUICK).forEach(c=>{if(!MAIN.some(q=>q&&q[1]===c))o.push('รอบ 203: ปุ่มหน้าหลัก '+c+' ไม่มีคำสั่งใน MAIN')});
   {const reach=new Set(MOBMOVE);MOBG.forEach(g=>{try{mobItems(g[0]).forEach(x=>{reach.add(x[1]);if(!Array.isArray(x)||typeof x[0]!=='string'||!x[0].trim()||/undefined|NaN|\[object/.test(x[0]))o.push('รอบ 203: ป้ายปุ่ม '+(x&&x[1])+' ในหมวด '+g[0]+' เสีย')})}catch(e){o.push('รอบ 203: รายการของหมวด '+(g&&g[0])+' พัง '+e.message)}});
    MAIN.forEach(q=>{if(q&&!reach.has(q[1]))o.push('รอบ 203: คำสั่ง '+q[1]+' ไม่มีปุ่มในเมนูโทรศัพท์')})}
   MAIN.forEach(q=>{if(!q)return;const t=mobLab(q[0],q[1]);if(typeof t!=='string'||!t.trim())o.push('รอบ 203: ป้ายปุ่ม '+q[1]+' บนโทรศัพท์ว่าง');else if(/\((?:Shift|F\d|Page|Enter|Tab)[^)]*\)\s*$/.test(t)||/^[✖↩◀⬆⬇⬅➡]/.test(t))o.push('รอบ 203: ป้ายปุ่ม '+q[1]+' บนโทรศัพท์ยังมีชื่อปุ่มคีย์บอร์ดหรือสัญลักษณ์')});
   if(stat)SAMP.forEach(a=>{if(mobLab(a[0],a[1])!==a[2])o.push('รอบ 203: ตัวตัดชื่อปุ่มคีย์บอร์ดให้ผลผิดกับ '+a[0])});
   if(typeof A.logRead!=='function'||KEYS.Quote!=='logRead')o.push('รอบ 203: ปุ่มอ่านบันทึกข้อความหลุด');
   if(!window.__SR||typeof window.__SR.again!=='function')o.push('รอบ 203: ไม่มีตัวอ่านข้อความล่าสุดซ้ำ');
   if(typeof confT!=='string')o.push('รอบ 203: คำถามยืนยันของเมนูโทรศัพท์ผิดรูปแบบ');
   if(!NEWS.some(n=>n&&n.gd==='r203'))o.push('รอบ 203: ข่าวของรอบหาย');if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===GT))o.push('รอบ 203: คู่มือเมนูโทรศัพท์หาย');if(!window.__GOPEN||window.__GOPEN.r203!==gOpen)o.push('รอบ 203: คู่มือละเอียดของข่าวรอบ 203 หาย');
   if(typeof mobLog!=='boolean'||typeof mobAlways!=='boolean'||typeof mobKind!=='string'||typeof mobLast!=='string')o.push('รอบ 203: สถานะของเมนูโทรศัพท์ผิดรูปแบบ');
   if(!Number.isFinite(MOBH.n)||!Number.isFinite(MOBH.cap)||!Number.isFinite(MOBH.at))o.push('รอบ 203: ตัวนับการกดค้างปุ่มเดินเสีย');
   if(!isMob){if(mobLog)o.push('รอบ 203: หน้าข้อความย้อนหลังของโทรศัพท์เปิดบนคอมพิวเตอร์');if($('moblast'))o.push('รอบ 203: บรรทัดข้อความล่าสุดของโทรศัพท์ขึ้นบนคอมพิวเตอร์');return o}
   if(stat)return o;
   const m=$('mob'),t=$('moblast'),mm=$('mobmain');
   if(!m||!t||m.firstElementChild!==t)o.push('รอบ 203: บรรทัดข้อความล่าสุดหายหรืออยู่ผิดที่');
   else if(!/^ข้อความล่าสุด: ./.test(t.textContent))o.push('รอบ 203: บรรทัดข้อความล่าสุดเสีย');
   {const L0=$('log');if(L0&&L0.getAttribute('aria-hidden')!=='true')o.push('รอบ 203: กล่องข้อความเดิมยังขวางทางปัดของตัวอ่านหน้าจอ');if(L0&&L0.getAttribute('aria-live')!=='off')o.push('รอบ 203: กล่องข้อความเดิมเปิดการอ่านอัตโนมัติ')}
   if(MOBH.cap>300)o.push('รอบ 203: การกดค้างปุ่มเดินเกินเพดาน');
   if((MOBH.t||MOBH.iv)&&mode!=='play')o.push('รอบ 203: การกดค้างปุ่มเดินยังทำงานตอนไม่ได้อยู่หน้าเล่น');
   if(mode!==mobMode)return o;
   if(mobLog&&mode!=='play')o.push('รอบ 203: หน้าข้อความย้อนหลังค้างตอนเปิดเมนู');
   {const LA=$('logall');if(LA&&LA.hidden!==!(mobLog||mobAlways))o.push('รอบ 203: กล่องข้อความย้อนหลังแสดงไม่ตรงกับที่ตั้งไว้')}
   if(t&&t.hidden!==(mode==='input'||mobLog))o.push('รอบ 203: บรรทัดข้อความล่าสุดซ่อนหรือแสดงไม่ตรงกับหน้าจอ');
   if(!/^(home|log|menu|menu:sel|slot|confirm|input|grp:[a-z]+)$/.test(mobKind))o.push('รอบ 203: ชนิดหน้าจอของเมนูโทรศัพท์ผิด '+mobKind);
   if(mm&&mobKind==='home'){if(mm.querySelectorAll('button.mv').length!==6)o.push('รอบ 203: ปุ่มเดินบนหน้าหลักไม่ครบ 6 ปุ่ม');if(mm.querySelectorAll('button.qk').length!==MOBQUICK.length)o.push('รอบ 203: ปุ่มด่วนบนหน้าหลักไม่ครบ');if(!mm.querySelector('[data-f="lg"]'))o.push('รอบ 203: หน้าหลักไม่มีปุ่มข้อความย้อนหลัง')}
   if(mm&&mobKind==='log'&&!mm.querySelector('[data-f="lgx"]'))o.push('รอบ 203: หน้าข้อความย้อนหลังไม่มีปุ่มปิด');
   if(mm&&(mobKind==='menu'||mobKind==='menu:sel'||mobKind==='log'||mobKind.indexOf('grp:')===0)&&!mm.querySelector('[data-f="hdr"][role="heading"]'))o.push('รอบ 203: หน้าจอ '+mobKind+' ไม่มีหัวข้อให้ตัวอ่านหน้าจอ');
   if(mm&&(mobKind==='home'||mobKind==='log'||mobKind.indexOf('grp:')===0)&&Array.from(mm.children).some(e=>!e.textContent||/undefined|\[object/.test(e.textContent)))o.push('รอบ 203: มีปุ่มหรือหัวข้อว่างในเมนูโทรศัพท์');
  }catch(e){o.push('รอบ 203 ตัวตรวจพัง '+e.message)}
  return o};
 Q.bad=bad;
 CHK.push(()=>bad(false));
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad(true).forEach(x=>is.push(x))}catch(e){is.push('รอบ 203 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ตัวซ่อม: ซ่อมข้อมูลหมวดก่อน แล้วจึงซ่อมหน้าจอ */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
  let redraw=false;const F=(c,t)=>{Q.fix++;fx.push([c,t])};
  MOBG0.forEach((d,i)=>{const g=MOBG.find(x=>Array.isArray(x)&&x[0]===d[0]);
   if(!g){MOBG.splice(Math.min(i,MOBG.length),0,[d[0],d[1],d[2]?d[2].slice():null]);redraw=true;F('m203g','คืนหมวด '+d[1]+' ของเมนูโทรศัพท์')}
   else{if(typeof g[1]!=='string'||!g[1].trim()){g[1]=d[1];redraw=true;F('m203n','คืนชื่อหมวด '+d[1]+' ของเมนูโทรศัพท์')}
    if(d[2]===null?g[2]!==null:!Array.isArray(g[2])){g[2]=d[2]?d[2].slice():null;redraw=true;F('m203l','คืนรายการปุ่มของหมวด '+d[1])}}});
  for(let i=MOBG.length-1;i>=0;i--){const g=MOBG[i];if(!Array.isArray(g)||typeof g[0]!=='string'||MOBG.findIndex(x=>Array.isArray(x)&&x[0]===g[0])!==i){MOBG.splice(i,1);redraw=true;F('m203d','ตัดหมวดที่เสียหรือซ้ำออกจากเมนูโทรศัพท์')}}
  {const seen={};MOBG.forEach(g=>{if(Array.isArray(g[2])){const n=g[2].length;g[2]=g[2].filter(c=>{if(typeof c!=='string'||seen[c])return false;seen[c]=1;return true});if(g[2].length!==n){redraw=true;F('m203c','ตัดปุ่มที่ซ้ำหรือเสียออกจากหมวด '+g[1])}}})}
  if(typeof mobLog!=='boolean'){mobLog=false;redraw=true;F('m203s','ตั้งสถานะหน้าข้อความย้อนหลังใหม่')}
  if(typeof mobAlways!=='boolean'){mobAlways=false;redraw=true;F('m203w','ตั้งค่าการแสดงกล่องข้อความใหม่')}
  if(typeof mobKind!=='string'){mobKind='';redraw=true;F('m203k','ตั้งชนิดหน้าจอของเมนูโทรศัพท์ใหม่')}
  if(typeof mobLast!=='string'){mobLast='';F('m203p','ล้างปุ่มล่าสุดของเมนูโทรศัพท์')}
  if(typeof confT!=='string'){confT='';F('m203q','ล้างคำถามยืนยันของเมนูโทรศัพท์')}
  if(!Number.isFinite(MOBH.n)||!Number.isFinite(MOBH.cap)||!Number.isFinite(MOBH.at)){mobHoldEnd();MOBH.n=0;MOBH.cap=0;MOBH.at=0;F('m203h','ตั้งตัวนับการกดค้างปุ่มเดินใหม่')}
  if((MOBH.t||MOBH.iv)&&(mode!=='play'||MOBH.cap>300||!isMob)){mobHoldEnd();MOBH.cap=0;F('m203i','หยุดการกดค้างปุ่มเดินที่ค้าง')}
  if(!isMob){if(mobLog){mobLog=false;F('m203o','ปิดหน้าข้อความย้อนหลังของโทรศัพท์บนคอมพิวเตอร์')}return}
  if(mobLog&&mode!=='play'&&mode===mobMode){mobLog=false;redraw=true;F('m203b','ปิดหน้าข้อความย้อนหลังที่ค้างตอนเปิดเมนู')}
  {const m=$('mob'),t=$('moblast'),LA=$('logall'),L0=$('log');
   if(m&&(!t||m.firstElementChild!==t||(L0&&L0.getAttribute('aria-hidden')!=='true')||(mode===mobMode&&((LA&&LA.hidden!==!(mobLog||mobAlways))||(t&&t.hidden!==(mode==='input'||mobLog)))))){mobTop();F('m203a','จัดบรรทัดข้อความล่าสุดและกล่องข้อความของเมนูโทรศัพท์ใหม่')}}
  if(mode===mobMode&&mobKind&&!/^(home|log|menu|menu:sel|slot|confirm|input|grp:[a-z]+)$/.test(mobKind)){mobKind='';redraw=true;F('m203r','วาดเมนูโทรศัพท์ใหม่ทั้งหน้า')}
  if(redraw){mobSig='';try{renderMob()}catch(e){er('วาดใหม่',e)}}
 }catch(e){er('ตัวซ่อม',e)}});
 /* ข่าว F5 */
 const NB=['เมนูบนโทรศัพท์จัดใหม่ทั้งหมด ให้เล่นด้วยตัวอ่านหน้าจอได้ง่ายขึ้น บนคอมพิวเตอร์ไม่มีอะไรเปลี่ยน ปุ่มคีย์บอร์ดเดิมใช้ได้ทุกปุ่ม',
  'ข้อความไม่ขวางปุ่มแล้ว เดิมปัดจากบนสุดต้องผ่านข้อความเก่าหลายร้อยข้อความก่อนถึงปุ่ม ตอนนี้ปัดเจอ ชื่อเกม สถานะ ข้อความล่าสุด แล้วถึงปุ่มเลย',
  'บรรทัด ข้อความล่าสุด อยู่บนสุดของปุ่ม แตะเพื่อฟังข้อความนั้นซ้ำ',
  'อยากอ่านข้อความเก่า แตะปุ่ม ข้อความย้อนหลัง จุดอ่านจะไปอยู่ที่หัวข้อ ปัดย้อนกลับเพื่ออ่านจากข้อความใหม่ไปเก่า ปัดไปข้างหน้าเจอปุ่ม ปิดข้อความย้อนหลัง',
  'ปุ่มเดิน 6 ปุ่มใหญ่ขึ้น เรียงเป็นแผงทิศ แถวบน หันซ้าย เดินหน้า หันขวา แถวล่าง ก้าวซ้าย ถอยหลัง ก้าวขวา',
  'กดค้างที่ปุ่มเดินเพื่อเดินต่อเนื่องจนกว่าจะปล่อย ถ้าเปิด TalkBack ให้ลองแตะสองครั้งแล้วค้างนิ้วไว้ แตะครั้งเดียวเดินหนึ่งก้าวเหมือนเดิม',
  'ปุ่มด่วน 4 ปุ่มอยู่หน้าหลักตลอด โต้ตอบ เช็ครอบตัว แผนที่และจุดหมาย กระเป๋า',
  'หมวดเมนูจัดใหม่เป็น 8 หมวด ปุ่มที่ใช้บ่อยอยู่บนสุดของหมวด ต่อสู้และทักษะ ตัวละครและกระเป๋า แผนที่และเดินทาง พูดคุยและผู้เล่น ข้อความและประกาศ สำนัก สัตว์อสูร และสมาคม กิจกรรมและร้านหยก เสียง คู่มือ และบัญชี',
  'ชื่อปุ่มบนโทรศัพท์สั้นลง ไม่มีชื่อปุ่มคีย์บอร์ดต่อท้าย ไม่มีสัญลักษณ์ลูกศรนำหน้า',
  'เปิดเมนูหรือหมวดแล้ว จุดอ่านของตัวอ่านหน้าจอไปที่หัวข้อของเมนูนั้นเอง ปิดเมนูแล้วกลับมาที่ปุ่มที่กดเปิด เมนูยาวมีปุ่ม ปิดเมนูนี้ ทั้งต้นและท้ายรายการ',
  'ตอนเกมถามให้ยืนยัน คำถามขึ้นเป็นหัวข้อเหนือปุ่ม ยืนยัน และ ยกเลิก',
  'ใครอยากได้กล่องข้อความบนหน้าจอแบบเดิม เปิดได้ที่หมวด ข้อความและประกาศ ปุ่มล่างสุดของหมวด'];
 try{if(!NEWS.some(n=>n&&n.gd==='r203'))NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-05',c:[C_SYS],gd:'r203',h:'เมนูโทรศัพท์จัดใหม่ หน้าจอสะอาด ข้อความไม่ขวางปุ่ม รอบ 203',b:NB.slice()})}catch(e){er('ข่าว',e)}
 /* คู่มือ U */
 const GT='เมนูโทรศัพท์แบบใหม่ รอบ 203',GLN=['หน้าหลักบนโทรศัพท์เรียงจากบนลงล่าง ชื่อเกม สถานะ ข้อความล่าสุด ปุ่มตามสถานการณ์ ปุ่มเดิน 6 ปุ่ม ปุ่มด่วน 4 ปุ่ม หมวดเมนู 8 หมวด และปุ่ม ข้อความย้อนหลัง',
  'ข้อความล่าสุด แตะเพื่อฟังซ้ำ ข้อความที่ยาวมากจะแสดงแค่ต้นข้อความ แตะแล้วได้ฟังทั้งหมด',
  'ปุ่มตามสถานการณ์ขึ้นเองเมื่อใช้ได้ เช่น ติดตามอสูร ใช้ทักษะ เก็บของ คุยกับคน เข้าประตู แล้วหายไปเองเมื่อหมดเหตุการณ์',
  'ปุ่มเดิน ตัวอ่านหน้าจอปัดเจอตามลำดับ เดินหน้า หันซ้าย หันขวา ถอยหลัง ก้าวซ้าย ก้าวขวา บนจอเรียงเป็นแผงทิศ แถวบน หันซ้าย เดินหน้า หันขวา แถวล่าง ก้าวซ้าย ถอยหลัง ก้าวขวา',
  'กดค้างที่ปุ่มเดินเกินครึ่งวินาที ตัวละครเดินต่อเนื่องจนปล่อยนิ้ว หยุดเองเมื่อเปิดเมนู',
  'ปุ่มด่วน โต้ตอบ ใช้เก็บของ เข้าออกประตู คุยกับคนและร้านค้า เช็ครอบตัว บอกสิ่งที่อยู่รอบตัว แผนที่และจุดหมาย เลือกที่หมายแล้วเดินอัตโนมัติได้ กระเป๋า เปิดดูของ',
  'แตะหมวดแล้วจุดอ่านไปที่หัวข้อของหมวด ปัดไปข้างหน้าเจอปุ่ม กลับหน้าหลัก แล้วเป็นปุ่มของหมวด ปุ่มที่ใช้บ่อยอยู่ก่อน ท้ายรายการมีปุ่ม กลับหน้าหลัก อีกปุ่ม',
  'หมวด ต่อสู้และทักษะ มีทักษะที่ติดตั้ง ออโต้ ติดตามอสูร เช็กเลือดเป้า เลือกเป้า เช็กเลือดและปราณ เช็คอสูร สู้ผู้เล่น และการอ่านความเสียหาย',
  'เปิดเมนูใดก็ตาม จุดอ่านไปที่ชื่อเมนู ปัดไปข้างหน้าเจอ ปิดเมนูนี้ แล้วเป็นรายการ ปิดเมนูแล้วจุดอ่านกลับมาที่ปุ่มที่กดเปิด',
  'ปุ่ม ข้อความย้อนหลัง เปิดกล่องข้อความทั้งหมด จุดอ่านอยู่ที่หัวข้อ ปัดย้อนกลับอ่านจากข้อความใหม่ไปเก่า ปัดไปข้างหน้าเจอปุ่ม ปิดข้อความย้อนหลัง กลับไปเล่น ระหว่างเปิดอยู่เกมยังเดินต่อ',
  'ปุ่ม อ่านข้อความเก่า และ อ่านข้อความใหม่ ในหมวด ข้อความและประกาศ ยังใช้ได้เหมือนเดิม',
  'อยากให้กล่องข้อความอยู่บนหน้าจอตลอดแบบเดิม เข้าหมวด ข้อความและประกาศ ปุ่มล่างสุดก่อนปุ่มกลับ แตะเพื่อสลับ ค่านี้จำไว้ในเครื่องนี้'];
 const gOpen=()=>{try{menu('คู่มือ '+GT,GLN.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x&&x.back)return A.guide();say(x?x.t:'',1)}})}catch(e){er('เปิดคู่มือ',e)}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r203!==gOpen){O.r203=gOpen;f++}}catch(e){er('คู่มือละเอียด',e)}try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===GT)){G.unshift([GT,GLN.slice()]);f++}}catch(e){er('คู่มือ',e)}return f};
 gPut();
 CHK.push(()=>{const o=[];try{if(Q.err>5)o.push('รอบ 203: ระบบเมนูโทรศัพท์ผิดพลาด '+Q.err+' ครั้ง ล่าสุด '+Q.last)}catch(e){o.push('รอบ 203 ตัวตรวจข่าวพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(gPut())fx.push(['m203u','คืนคู่มือเมนูโทรศัพท์'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(NB.concat(GLN).some(t=>typeof t!=='string'||!t.trim()||/undefined|NaN/.test(t)))is.push('รอบ 203: ข้อความข่าวหรือคู่มือเสีย');if(/นิยาย/.test(NB.concat(GLN).join(' ')))is.push('รอบ 203: มีคำต้องห้ามในข่าวหรือคู่มือ')}catch(e){is.push('รอบ 203 ตัวตรวจข้อความพัง '+e.message)}});
 try{renderMob()}catch(e){er('วาดครั้งแรก',e)}
})()}catch(e){console.error('R203',e);try{bugLog('รอบ 203','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}
