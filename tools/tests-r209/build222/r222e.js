/* ===== รอบ 222 ส่วนที่ 4 (12 ธ.ค. 2569) เสียงเมนู กระเป๋า เงิน แจ้งเตือน และออกจากเกม 11 เสียงที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 2 (เสียงเข้าเกมอยู่ส่วนที่ 6)
   ไฟล์ฝังในชุดเสียงหลัก r_lnmb_1 r_lnmo_1 r_lnmc_1 r_lntg_1 r_lnbm_1 r_lnpk_1 r_lndp_1 r_lnby_1 r_lnsl_1 r_lnnt_1 r_lnlo_1
   ผูกที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเสียงตอนเริ่มเกมอ่านเอง ตัวตรวจรอบ 95 อ่านตารางเดียวกัน) เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง ไม่ได้ลบ
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={button:'r_lnmb_1',open:'r_lnmo_1',close:'r_lnmc_1',toggle:'r_lntg_1',bagmove:'r_lnbm_1',pick:'r_lnpk_1',drop:'r_lndp_1',buy:'r_lnby_1',sell:'r_lnsl_1',notify:'r_lnnt_1',logout:'r_lnlo_1'};
 const L=['เสียงเลื่อนในเมนูและกดเลือก เสียงเปิดเมนูและหน้าต่าง และเสียงปิดเมนู เปลี่ยนเป็นชุดใหม่',
  'เสียงเปิดปิดตัวเลือก เสียงเลื่อนดูของในกระเป๋า เสียงเก็บของเข้ากระเป๋า และเสียงทิ้งของ เปลี่ยนเป็นชุดใหม่',
  'เสียงจ่ายเงินซื้อของและแลกเงิน กับเสียงขายของได้เงิน เปลี่ยนเป็นชุดใหม่',
  'เสียงแจ้งเตือนทั่วไป และเสียงออกจากเกมด้วยปุ่ม F10 เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงเมนู กระเป๋า เงิน และแจ้งเตือน รอบ 222',H22='เสียงเมนู กระเป๋า เงิน แจ้งเตือน และออกจากเกมชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222d=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงเมนู กระเป๋า เงิน และแจ้งเตือน',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222d!==gOpen){G0.r222d=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[e-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222d');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222d'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222d',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงเมนู กระเป๋า เงิน แจ้งเตือน ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222d===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงเมนูชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงเมนูชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงเมนูชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงเมนูชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(n)fx.push(['r222e','ผูกเสียงเมนู กระเป๋า เงิน แจ้งเตือนคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222en','ใส่ข่าว F5 เสียงเมนูชุดใหม่คืน']);if(gPut())fx.push(['r222eg','ใส่คู่มือเสียงเมนูชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222E={chk,bad,nPut,nOk,gPut,gOpen,NT,P};
})()}catch(e){console.error('R222E',e);try{bugLog('รอบ 222','เสียงเมนูและกระเป๋าชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
