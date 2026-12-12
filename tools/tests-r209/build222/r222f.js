/* ===== รอบ 222 ส่วนที่ 5 (12 ธ.ค. 2569) เสียงอัปเดตเกม คู่มือ และระบบ 10 เสียงที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 3
   ตัวรีเซ็ตอัตโนมัติ (รอบ 45) แก้ที่ต้นฉบับ: ประกาศ 60 วินาที r_lnu6_1 นับ 45 30 20 10 r_lnuc_1 นับ 5 ถึง 1 r_lnu5_1 กำลังบันทึกและรีเซ็ต r_lnus_1 (เดิมไม่มีเสียง)
   หน้าที่เสียง page pageflip bookclose slotset purge register ผูกที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 สร้างบัญชีใหม่เอาออกจาก KN_LOCAL จึงไม่เล่นไฟล์ sounds/sounds/start ก่อนแล้ว (ไฟล์ยังอยู่ ไม่ได้ลบ)
   เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={page:'r_lnpg_1',pageflip:'r_lnpf_1',bookclose:'r_lnbk_1',slotset:'r_lnss_1',purge:'r_lnpu_1',register:'r_lnrg_1'};
 const UF=['r_lnu6_1','r_lnuc_1','r_lnu5_1','r_lnus_1'];
 const L=['เสียงประกาศอัปเดตเกม เสียงนับถอยหลังก่อนรีเซ็ต และเสียงตอนกำลังบันทึกและรีเซ็ตเกม เปลี่ยนเป็นชุดใหม่ นับถอยหลัง 5 ถึง 1 วินาทีมีเสียงสั้นของตัวเอง',
  'เสียงเปิดคู่มือและบันทึกการอัพเดท เสียงเปิดหมวดและรายละเอียด และเสียงปิดคู่มือ เปลี่ยนเป็นชุดใหม่',
  'เสียงติดตั้งวิชาลงปุ่มตัวเลข เสียงระบบแก้ไขอัตโนมัติ และเสียงสร้างบัญชีใหม่ เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงอัปเดตเกม คู่มือ และระบบ รอบ 222',H22='เสียงอัปเดตเกม คู่มือ และระบบชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222e=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงอัปเดตเกม คู่มือ และระบบ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222e!==gOpen){G0.r222e=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[f-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222e');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222e'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222e',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});UF.forEach(f=>{if(!K.url[f])o.push('ไฟล์ '+f)});return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงอัปเดตเกม คู่มือ และระบบ ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222e===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงอัปเดตเกมชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงอัปเดตเกมชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงอัปเดตเกมชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงอัปเดตเกมชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];delete RO[r].knf;n++}});
   if(n)fx.push(['r222f','ผูกเสียงอัปเดตเกม คู่มือ และระบบคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222fn','ใส่ข่าว F5 เสียงอัปเดตเกมชุดใหม่คืน']);if(gPut())fx.push(['r222fg','ใส่คู่มือเสียงอัปเดตเกมชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222F={chk,bad,nPut,nOk,gPut,gOpen,NT,P,UF};
})()}catch(e){console.error('R222F',e);try{bugLog('รอบ 222','เสียงอัปเดตเกมและระบบชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
