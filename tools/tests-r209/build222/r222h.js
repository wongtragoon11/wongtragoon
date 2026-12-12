/* ===== รอบ 222 ส่วนที่ 7 (12 ธ.ค. 2569) เสียงล้างขยะทั้งเซิร์ฟเวอร์ ผู้พัฒนาเรียกตัว เคลื่อนย้าย สร้างของ เก็บเกี่ยว ขายปลา ประมูล ได้ปลา ยันต์ 9 เสียงที่ผู้บงการเลือกเองจากหน้าฟังเลือกชุดที่ 5
   แก้ที่ต้นฉบับ: svSound เล่น r_lntr_1 svSummon เล่น r_lngm_1 (คนรอบตัวยังได้ยินเสียงปรากฏตัว) SEQ.teleport เป็น r_lntp_1 SEQ.craft เป็น r_lncf_1 SEQ.fishget เป็น r_lnfg_1
   หน้าที่ teleport craft harvest coinpour gavel fishget sigh ผูกผ่านข้อมูล knb ของรายการ sfx189 เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={teleport:'r_lntp_1',craft:'r_lncf_1',harvest:'r_lnhv_1',coinpour:'r_lncp_1',gavel:'r_lngv_1',fishget:'r_lnfg_1',sigh:'r_lnsg_1'};
 const SQ={teleport:'r_lntp_1',craft:'r_lncf_1',fishget:'r_lnfg_1'},SVF=['r_lntr_1','r_lngm_1'];
 const L=['เสียงตอนผู้พัฒนาเก็บกวาดของตกพื้นทั้งเซิร์ฟเวอร์ และเสียงตอนผู้พัฒนาเรียกตัว เปลี่ยนเป็นชุดใหม่',
  'เสียงเคลื่อนย้ายด้วยยันต์หรือค่ายกล และเสียงสร้างของสำเร็จ เปลี่ยนเป็นเสียงใหม่เสียงเดียว',
  'เสียงเก็บเกี่ยวสวนสมุนไพร เสียงขายปลาและรับค่าชมตู้ปลา เสียงประมูลสำเร็จ เสียงได้ปลา และเสียงยันต์ทำงานหรือรักษาเรียบร้อย เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา รอบ 222',H22='เสียงล้างขยะ เรียกตัว เคลื่อนย้าย สร้างของ และตกปลาชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222g=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222g!==gOpen){G0.r222g=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[h-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222g');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222g'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222g',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const sqOk=k=>{const Q=AU().SEQ;return !!Q&&Array.isArray(Q[k])&&Q[k].length===1&&!!Q[k][0]&&Q[k][0][0]===SQ[k]};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});
   Object.keys(SQ).forEach(k=>{if(!sqOk(k))o.push('SEQ.'+k)});SVF.forEach(f=>{if(!K.url[f])o.push('ไฟล์ '+f)});return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลา ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222g===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงล้างขยะชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงล้างขยะชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงล้างขยะชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงล้างขยะชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE,Q=U.SEQ;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(Q)Object.keys(SQ).forEach(k=>{if(K.url[SQ[k]]&&!sqOk(k)){Q[k]=[[SQ[k],.8,0]];n++}});
   if(n)fx.push(['r222h','ผูกเสียงล้างขยะ เรียกตัว เคลื่อนย้าย และตกปลาคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222hn','ใส่ข่าว F5 เสียงล้างขยะชุดใหม่คืน']);if(gPut())fx.push(['r222hg','ใส่คู่มือเสียงล้างขยะชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222H={chk,bad,nPut,nOk,gPut,gOpen,NT,P,SQ,SVF};
})()}catch(e){console.error('R222H',e);try{bugLog('รอบ 222','เสียงล้างขยะและตกปลาชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
