/* ===== รอบ 222 ส่วนที่ 9 (12 ธ.ค. 2569) คนรอบตัวได้ยินการกระทำทุกอย่าง (ผู้บงการสั่ง 18:27 แทนรายการได้ยินคนเดียวของรอบ 213)
   ได้ยินคนเดียวเฉพาะสิ่งที่ไม่ใช่การกระทำ: ของ เงิน แต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ ผู้อาวุโสตีอสูร (HOOK.lq และ sfx ชื่อ pickq buyq cpourq)
   เสียงแจ้งได้ของหายาก (rare) เสียงหายใจ (pb) และเสียงร้องเล่นของสัตว์อสูร เสียงสำเร็จทั่วไปในเมนู (levelup ส่งรหัส lvl เฉพาะตอนทะลวงขั้นสำเร็จ)
   แก้ที่ต้นฉบับ: window.__ACTPRIV เหลือ rare และ pb / SAYM แยกรหัสที่เดิมใช้ร่วมกัน (eq coin scroll pick lvl door) คนรอบตัวได้ยินเสียงเดียวกับเจ้าของ (กฎ 222.14)
   รหัสเก็บของ (pick) และซื้อ (buy) ของ sfx รอ 0.12 วินาที ถ้าข้อความเหตุการณ์ที่มีเสียงของตัวเองตามมา (ขาย เก็บเกี่ยว ได้ปลา สร้างของ) ส่งรหัสของเหตุการณ์นั้นแทน
   รหัสใหม่: หันตัว (turn) ฝังวิญญาณ (soulset) ฝากเบิกของในคลังและถอดวิญญาณ (stow) ปิดประตู (doorc) เสียงมีข้อความแชทโลกเข้าเบาลง (ROLE.chatin.vol 0.7)
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const PUB=['pick','bag','bagc','buy','sell','cpour','gavel','equip','wear','wearh','uneq','unwear','scroll','learn','lvl','absorb','door','doorc','tp','tpo','tpin','sect','join',
  'capdone','capinn','captea','caplib','capshop','cappoi','caparena','capwin','caplose','mwtp','mwtpin','psum','pret','pcap','pcapf','pmount','harv','drop','soulset','stow','turn'],PRIV=['rare','pbwolf'];
 const NEWC=['buy','sell','cpour','gavel','learn','absorb','equip','wear','wearh','uneq','unwear','harv','drop','doorc','soulset','stow','turn'];
 const SAYJ={equip:'equip',wear:'wear',wearh:'wearh',unequip:'uneq',unwear:'unwear',learn:'learn',scroll:'scroll',sell:'sell',coinpour:'cpour',gavel:'gavel',harvest:'harv',drop:'drop',absorb:'absorb',door:'door',doorclose:'doorc',bagclose:'bagc'};
 /* รหัส -> หน้าที่เสียงของเจ้าของ (เสียงที่คนรอบตัวได้ยินต้องเป็นไฟล์เดียวกัน) เข้าสังกัด (join) ใช้ทำนองเครื่องดนตรีจีน ไม่อยู่ในรายการนี้ */
 const MAPJ={bag:'bagopen',bagc:'bagclose',pick:'pick',buy:'buy',sell:'sell',cpour:'coinpour',gavel:'gavel',equip:'equip',wear:'wear',wearh:'wearh',uneq:'unequip',unwear:'unwear',
  scroll:'scroll',learn:'learn',lvl:'levelup',absorb:'absorb',door:'door',doorc:'doorclose',sect:'sectenter',harv:'harvest',drop:'drop',soulset:'soulset',stow:'bagmove',turn:'whoosh',tp:'teleport'};
 const CHATV=.7,AP0=window.__ACTPRIV;
 const APF=c=>typeof c==='string'&&(c==='rare'||/^pb/.test(c));
 const nm=a=>Array.isArray(a)?a.map(String):[String(a)];
 const setOf=L=>Array.from(new Set(L)).sort().join(',');
 const files=r=>{const U=AU(),Q=U.SEQ||{},R=(U.ROLE||{})[r];if(Array.isArray(Q[r])&&Q[r].length)return setOf([].concat(...Q[r].map(a=>nm(a[0]))));if(R&&Array.isArray(R.kn)&&R.kn.length)return setOf(R.kn.map(e=>e&&e.kn).filter(Boolean));return ''};
 const plaFiles=c=>{const L=(AU().PLA||{})[c];if(!Array.isArray(L)||!L.length)return '';try{return setOf([].concat(...L.map(a=>nm(a[0]))))}catch(e){return ''}};
 const apOk=()=>{const f=window.__ACTPRIV;if(typeof f!=='function')return false;try{const PA=AU().PLA||{},ks=Object.keys(PA);return PUB.every(c=>!f(c))&&PRIV.every(c=>f(c))&&ks.filter(k=>/^(dz|pc)/.test(k)).every(k=>!f(k))&&ks.filter(k=>/^pb/.test(k)).every(k=>f(k))}catch(e){return false}};
 let lqT=0,wBad=0;
 const L=['ผู้เล่นที่อยู่ใกล้ได้ยินการกระทำของเจ้าทุกอย่างแล้ว เปิดและปิดกระเป๋า สวมและถอดอาวุธ เกราะ เสื้อผ้า และเครื่องประดับ อ่านคัมภีร์ เรียนวิชา ทะลวงขั้นสำเร็จ และดูดซับหินวิญญาณ',
  'ซื้อ ขาย ประมูล รับเงิน เก็บของจากพื้น เก็บสมุนไพร เก็บเกี่ยว ทิ้งของ ฝากและเบิกของในคลัง ฝังและถอดวิญญาณ คนรอบตัวได้ยินด้วย',
  'เปิดและปิดประตู ประตูประจำสถานที่ ประตูสำนัก แดนลับ ประตูมิติ เคลื่อนย้าย เข้าเขตสำนัก เข้าสังกัด และกิจกรรมในเมืองหลวง คนรอบตัวได้ยิน',
  'เรียกสัตว์อสูรออกจากแหวน เก็บเข้าแหวน ขึ้นขี่ และจับสัตว์อสูร คนรอบตัวได้ยิน ส่วนเสียงหายใจและเสียงร้องเล่นของสัตว์อสูรได้ยินคนเดียว',
  'หันซ้ายขวาด้วยปุ่ม Q และ E คนรอบตัวได้ยินเสียงหันตัวเบาๆ',
  'คนรอบตัวได้ยินเสียงเดียวกับที่เจ้าได้ยิน เช่น ขายของได้ยินเสียงขาย ไม่ใช่เสียงซื้อ เก็บเกี่ยวได้ยินเสียงเก็บเกี่ยว',
  'ของ เงิน และแต้มที่เข้ากระเป๋าเองตอนเจ้า สัตว์อสูร ศิษย์ หรือผู้อาวุโสตีอสูร ได้ยินคนเดียว ไม่รบกวนคนรอบตัว',
  'เสียงได้ของหายาก และเสียงสำเร็จทั่วไปในเมนู ได้ยินคนเดียว',
  'เสียงมีข้อความแชทโลกเข้า ตอนผู้เล่นคนอื่นพิมพ์ในแชทโลก เบาลงนิดหนึ่ง'];
 const TT='เสียงการกระทำที่คนรอบตัวได้ยิน รอบ 222',H22='คนรอบตัวได้ยินการกระทำของเจ้าทุกอย่าง และเสียงแชทโลกเบาลง รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222i=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงการกระทำที่คนรอบตัวได้ยิน',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222i!==gOpen){G0.r222i=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[j-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222i');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222i'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222i',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const bad=()=>{const U=AU(),K=U.KN,o=[];if(!U.ROLE)return o;
  if(!apOk())o.push('รายการเสียงได้ยินคนเดียว');
  const R=U.ACTREG;if(Array.isArray(R)){const m=NEWC.filter(c=>!R.includes(c));if(m.length)o.push('ทะเบียนรหัส '+m.join(' '))}
  const S9=U.SAYM||{};Object.keys(SAYJ).forEach(r=>{if(S9[r]!==SAYJ[r])o.push('รหัสของ '+r)});
  if(K&&K.pack)Object.keys(MAPJ).forEach(c=>{const f=files(MAPJ[c]);if(f&&plaFiles(c)!==f)o.push('เสียงคนรอบตัว '+c)});
  const C=U.ROLE.chatin;if(C&&C.vol!==CHATV)o.push('ความดังแชทโลกเข้า');return o};
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงการกระทำที่คนรอบตัวได้ยิน ผิด '+b.join(' / '));
   const q=(typeof HOOK!=='undefined'&&HOOK)?HOOK.lq|0:0;if(q>0){if(!lqT)lqT=Date.now();else if(Date.now()-lqT>5000)o.push('รอบ 222: ตัวกันเสียงเก็บของตอนตีอสูรค้าง '+q)}else lqT=0;
   const gok=!!window.__GOPEN&&window.__GOPEN.r222i===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงการกระทำที่คนรอบตัวได้ยินไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือเสียงการกระทำที่คนรอบตัวได้ยิน')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงการกระทำพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงการกระทำพัง '+e.message]}});
 const fix=fx=>{try{const U=AU(),K=U.KN;if(!U.ROLE)return;let n=0;
   if(!apOk()){window.__ACTPRIV=(typeof AP0==='function'&&(()=>{try{return PUB.every(c=>!AP0(c))&&PRIV.every(c=>AP0(c))}catch(e){return false}})())?AP0:APF;n++}
   const R=U.ACTREG;if(Array.isArray(R))NEWC.forEach(c=>{if(!R.includes(c)){R.push(c);n++}});
   const S9=U.SAYM;if(S9)Object.keys(SAYJ).forEach(r=>{if(S9[r]!==SAYJ[r]){S9[r]=SAYJ[r];n++}});
   const PL=U.PLA,Q=U.SEQ||{};if(PL&&K&&K.pack)Object.keys(MAPJ).forEach(c=>{const r=MAPJ[c],f=files(r);if(!f||plaFiles(c)===f)return;
    if(Array.isArray(Q[r])&&Q[r].length)PL[c]=Q[r].map(a=>[a[0],a[1],a[2]]);else{const v=(PL[c]&&PL[c][0]&&PL[c][0][1])||.6;PL[c]=[[U.ROLE[r].kn.map(e=>e.kn),v,0]]}n++});
   const C=U.ROLE.chatin;if(C&&C.vol!==CHATV){C.vol=CHATV;n++}
   if(typeof HOOK!=='undefined'&&HOOK&&(HOOK.lq|0)>0&&lqT&&Date.now()-lqT>5000){HOOK.lq=0;lqT=0;n++}
   if(n)fx.push(['r222j','ผูกเสียงการกระทำที่คนรอบตัวได้ยินคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222jn','ใส่ข่าว F5 เสียงการกระทำที่คนรอบตัวได้ยินคืน']);if(gPut())fx.push(['r222jg','ใส่คู่มือเสียงการกระทำที่คนรอบตัวได้ยินคืน'])}catch(e){}};
 (window.__R5FXH=window.__R5FXH||[]).push(fix);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222J={chk,fix,bad,nPut,nOk,gPut,gOpen,NT,PUB,PRIV,NEWC,SAYJ,MAPJ,files,plaFiles,apOk,CHATV};
})()}catch(e){console.error('R222J',e);try{bugLog('รอบ 222','เสียงการกระทำที่คนรอบตัวได้ยินไม่สำเร็จ: '+e)}catch(x){}}
