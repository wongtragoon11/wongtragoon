/* ===== รอบ 222 ส่วนที่ 8 (12 ธ.ค. 2569) เสียง 14 หัวข้อที่ผู้บงการเลือกเองจากหน้าฟังเลือกชุดที่ 6 และ 7
   เรียนวิชาสำเร็จ กินของ ดื่ม ปรุงโอสถสำเร็จ ทิ้งเบ็ด ใส่ปลาลงตู้ หันซ้ายขวา ได้ของหายาก เข้าเขตสำนัก ปีนถึงยอดเขา เรียนรู้วิชาจากคัมภีร์ ปีนขึ้น ปีนลง ฟื้นที่ลานเกิด (ตามเพศ)
   ฟื้นที่ลานเกิดส่งรหัส rsp (ชาย) frsp (หญิง) ให้คนรอบตัว รหัส rev เดิม (นอนพักตื่น ทารกวิญญาณหนี) ตรึงเสียงเดิม ผ่านประตูที่ไม่มีเสียงประจำสถานที่ใช้เสียงเปิดประตูจริงแทนเสียงเปิดเมนู
   แก้ที่ต้นฉบับ: SEQ.eat SEQ.sip SEQ.brew SEQ.rod SEQ.tankput เหลือเสียงที่เลือกเสียงเดียว INSBIND ไม่มี learn sectenter summit rare แล้ว (เล่นไฟล์ที่เลือกแทนทำนอง)
   หน้าที่ learn eat sip brew rod tankput whoosh (เสียงหันตัว) rare sectenter summit ผูกผ่านข้อมูล knb ของรายการ sfx189 เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง
   หน้าฟังเลือกชุดที่ 8 (เสียงที่ลงเว็บแล้วแต่ผิดประเภท): ถอดอาวุธ (getsword) แยกจากถอดเกราะ เสื้อผ้า เครื่องประดับ (SEQ.unwear ตัวแยกคือ window.__UQW222 ดูจากชื่อของที่ถอด)
   สวมเกราะหนัก กินโอสถ (SEQ.potion) หน้าหนังสือ ปิดคู่มือ ติดตั้งวิชา (ฝังวิญญาณแยกไป SEQ.soulset เสียงกลอนโลหะเดิม) เปิดปิดตัวเลือก ทิ้งของ ส่งแชทแผนที่ นับ 5 ถึง 1
   ทะลวงล้มเหลวและส่งข้อความส่วนตัวคืนเสียงก่อนรอบ 222 ตามที่ผู้บงการเลือก ตารางของบล็อกส่วนที่ 1 4 5 6 แก้ที่ต้นฉบับให้ตรงกัน
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH และตัวแยกถอดอาวุธ ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={learn:'r_lnle_1',eat:'r_lnea_1',sip:'r_lndw_1',brew:'r_lnbw_1',rod:'r_lnrc_1',tankput:'r_lnft_1',whoosh:'r_lntn_1',rare:'r_lnra_1',sectenter:'r_lnse_1',summit:'r_lnmt_1',scroll:'r_lnsc_1',climbup:'r_lncu_1',climbdn:'r_lncd_1',revive:'r_lnrv_1',
  unequip:'r_lngs_1',wearh:'r_lnvh_1',potion:'r_lnpl_1',pageflip:'r_lnpp_1',bookclose:'r_lnbb_1',slotset:'r_lnsx_1',toggle:'r_lntt_1',drop:'r_lndd_1',chatm:'r_lncm_1',brkfail:'r_fizzle_1',chatp:'r_chs_p_1'};
 const SQ={eat:['r_lnea_1',.85],sip:['r_lndw_1',.85],brew:['r_lnbw_1',.8],rod:['r_lnrc_1',.8],tankput:['r_lnft_1',.8],revive:['r_lnrv_1',.85],revivef:['r_lnrf_1',.85],potion:['r_lnpl_1',.85],unwear:['r_lnrj_1',.85],soulset:['MetalLatch',.85]},NOINS=['learn','sectenter','summit','rare','revive'];
 /* คนรอบตัวได้ยินเสียงเดียวกับเจ้าของการกระทำ (กฎรอบ 21 ผู้บงการย้ำ 17:44) รหัสใหม่ของการกระทำที่เปลี่ยนเสียงในส่วนนี้ rev (นอนพักตื่น ทารกวิญญาณหนี) ตรึงเสียงเดิม */
 const PLX={rsp:'r_lnrv_1',frsp:'r_lnrf_1',rev:'r_q9n44x_1',eat:'r_lnea_1',sip:'r_lndw_1',pill:'r_lnpl_1',brew:'r_lnbw_1',cft:'r_lncf_1',rod:'r_lnrc_1',tank:'r_lnft_1',fish:'r_lnfg_1',climb:'r_lncu_1',climbd:'r_lncd_1',summit:'r_lnmt_1'},NEWC=['rsp','frsp','climbd','eat','sip','pill','brew','cft','rod','tank'];
 /* ถอดอาวุธหรือถอดของอื่น: ดูจากชื่อของที่ถอดในข้อความ ของที่เป็นอาวุธคือ I[id].u==='eq' (ชื่อเต็มและชื่อสั้น) หรือคำนำหน้าชนิดอาวุธ */
 const WK=/^(อาวุธ|กระบี่|ดาบ|ทวน|หอก|ง้าว|พัด|แส้|ขวาน|ค้อน|กระบอง|ธนู|มีด)/;let WC=null,WN=-1;
 const wpnNames=()=>{try{const ks=Object.keys(I);if(WC&&WN===ks.length)return WC;const L=[];ks.forEach(k=>{const d=I[k];if(d&&d.u==='eq'){const a=String(d.n||'');if(a){L.push(a);const b=a.replace(/ \(.*\)$/,'');if(b!==a)L.push(b)}}});L.sort((x,y)=>y.length-x.length);WC=L;WN=ks.length;return L}catch(e){return []}};
 const isWpn=t=>{t=String(t||'');if(t.indexOf('ถอด')!==0)return false;const r=t.slice(3).replace(/^\s+/,'');return WK.test(r)||wpnNames().some(n=>r.indexOf(n)===0)};
 window.__UQW222=isWpn;
 const L=['เสียงเรียนวิชาสำเร็จ เสียงได้ของหายาก เสียงเข้าเขตสำนัก หุบเขาโอสถ หรืออาราม และเสียงปีนถึงยอดเขา เปลี่ยนเป็นเสียงใหม่',
  'เสียงกินผลไม้ สมุนไพร และของกิน เสียงดื่มน้ำค้างวิญญาณและเครื่องดื่มอื่น เสียงปรุงโอสถสำเร็จ เสียงทิ้งเบ็ดลงน้ำ และเสียงใส่ปลาลงตู้ปลา เปลี่ยนเป็นเสียงใหม่เสียงเดียว',
  'เสียงหันซ้ายขวา เปลี่ยนเป็นเสียงใหม่',
  'เสียงเรียนรู้วิชาจากคัมภีร์และรับส่งภารกิจ เสียงปีนขึ้นเขาและปีนลงเขา เปลี่ยนเป็นเสียงใหม่',
  'ฟื้นที่ลานเกิด มีเสียงหายใจเฮือกตามเพศของตัวละคร ผู้เล่นที่อยู่ใกล้ได้ยินเสียงเดียวกัน',
  'ผ่านประตูที่ไม่มีเสียงประตูเฉพาะของสถานที่ ได้ยินเสียงเปิดประตูจริง แทนเสียงเปิดเมนู',
  'เสียงถอดอาวุธแยกจากเสียงถอดเกราะ เสื้อผ้า และเครื่องประดับ เสียงสวมเกราะเหล็ก หยก เกล็ด หรือศิลา และเสียงกินโอสถ เปลี่ยนเป็นเสียงใหม่ที่ตรงกับสิ่งของ',
  'เสียงเปิดหมวดในบันทึกการอัพเดท ปิดคู่มือ ติดตั้งวิชาลงปุ่ม เปิดปิดตัวเลือก ทิ้งของ ส่งแชทแผนที่ และนับถอยหลังก่อนรีเซ็ต เปลี่ยนเป็นเสียงใหม่',
  'เสียงทะลวงขั้นล้มเหลวและเสียงส่งข้อความส่วนตัว กลับเป็นเสียงเดิม ฝังวิญญาณใช้เสียงกลอนโลหะลงช่องของตัวเอง',
  'ผู้เล่นที่อยู่ใกล้ได้ยินเสียงเดียวกับที่เจ้าตัวได้ยิน เวลามีคนกิน ดื่ม กินโอสถ ปรุงโอสถ สร้างของ ทิ้งเบ็ด ใส่ปลาลงตู้ ได้ปลา ปีนขึ้นและปีนลงเขา ถึงยอดเขา และฟื้นที่ลานเกิด'];
 const TT='เสียงวิชา ของกิน ตกปลา ปีนเขา อุปกรณ์ และเมนู รอบ 222',H22='เสียงวิชา ของกิน ตกปลา ปีนเขา ฟื้นที่ลานเกิด อุปกรณ์ และเมนูชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222h=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงวิชา ของกิน ตกปลา ปีนเขา อุปกรณ์ และเมนู',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222h!==gOpen){G0.r222h=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[i-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222h');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222h'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222h',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const sqOk=k=>{const Q=AU().SEQ;return !!Q&&Array.isArray(Q[k])&&Q[k].length===1&&!!Q[k][0]&&Q[k][0][0]===SQ[k][0]};
 const insOk=r=>{const R=(AU().ROLE||{})[r];return !!R&&!R.ins};
 const plOk=c=>{const L=(AU().PLA||{})[c];try{return JSON.stringify(L||null).indexOf('"'+PLX[c]+'"')>=0}catch(e){return false}};
 const arOk=()=>{const R=AU().ACTREG;return !Array.isArray(R)||(R.includes('rev')&&NEWC.every(c=>R.includes(c)))};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});
   Object.keys(SQ).forEach(k=>{if(!sqOk(k))o.push('SEQ.'+k)});NOINS.forEach(r=>{if(!insOk(r))o.push('ทำนอง '+r)});Object.keys(PLX).forEach(c=>{if(K.url[PLX[c]]&&!plOk(c))o.push('เสียงคนรอบตัว '+c)});if(!arOk())o.push('รหัสการกระทำใหม่');if(window.__UQW222!==isWpn)o.push('ตัวแยกถอดอาวุธ');return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงชุดที่ 6 ที่ผู้บงการเลือก ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222h===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงวิชา ของกิน และตกปลาชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงวิชา ของกิน และตกปลาชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงชุดที่ 6 พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงชุดที่ 6 พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE,Q=U.SEQ;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(Q)Object.keys(SQ).forEach(k=>{if(K.url[SQ[k][0]]&&!sqOk(k)){Q[k]=[[SQ[k][0],SQ[k][1],0]];n++}});
   NOINS.forEach(r=>{if(RO[r]&&RO[r].ins){delete RO[r].ins;n++}});
   const PL=U.PLA;if(PL)Object.keys(PLX).forEach(c=>{if(K.url[PLX[c]]&&!plOk(c)){PL[c]=[[PLX[c],c==='rev'?.55:.85,0]];n++}});
   const AR=U.ACTREG;if(Array.isArray(AR))NEWC.forEach(c=>{if(!AR.includes(c)){AR.push(c);n++}});
   if(window.__UQW222!==isWpn){window.__UQW222=isWpn;n++}
   if(n)fx.push(['r222i','ผูกเสียงวิชา ของกิน ตกปลา หันตัว และเหตุการณ์สำคัญคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222in','ใส่ข่าว F5 เสียงวิชาและตกปลาชุดใหม่คืน']);if(gPut())fx.push(['r222ig','ใส่คู่มือเสียงวิชาและตกปลาชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222I={chk,bad,nPut,nOk,gPut,gOpen,NT,P,SQ,NOINS,PLX,NEWC,isWpn,wpnNames};
})()}catch(e){console.error('R222I',e);try{bugLog('รอบ 222','เสียงวิชา ของกิน และตกปลาชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
