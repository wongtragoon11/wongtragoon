/* ===== รอบ 222 ส่วนที่ 1 (12 ธ.ค. 2569) เสียงแชทและเสียงผู้เล่นเข้าออกชุดใหม่ 9 เสียง ผู้บงการฟังแล้วเลือกเองทุกเสียงจากหน้าฟังเลือก
   ไฟล์ฝังในชุดเสียงหลัก (r_lnon_1 r_lnoff_1 r_lnsw_1 r_lnrw_1 r_lnsm_1 r_lnrm_1 r_lnsp_1 r_lnrp_1 r_lnst_1) ผูกหน้าที่ผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเดิมของรอบ 189 อ่านเอง)
   หน้าที่ใหม่ chatt = ส่งข้อความติดต่อทีมงาน (เดิมใช้ chatp ร่วมกับส่งข้อความส่วนตัว) / plon ploff = ผู้เล่นคนอื่นเข้าและออกจากเกม (เดิมใช้ online ร่วมกับอินเทอร์เน็ตกลับมา และ logout ร่วมกับออกจากเกม F10 ของเราเอง)
   online offline logout คงเสียงเดิม หน้าที่ใหม่อยู่ในตาราง ROLE KNB NCAT ACT_EXEMPT และป้ายคลังเสียงแล้ว
   ทุกหน้าที่ใช้เสียงไม่ซ้ำกัน (กฎเสียงแชท 15 พ.ย. 2569) บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};const EXP=__ROLES__;
 const L=['เสียงแจ้งเตือนชุดใหม่ 9 เสียง: ผู้เล่นคนอื่นเข้าเกม ผู้เล่นคนอื่นออกจากเกม ส่งและได้รับข้อความแชทโลก ส่งและได้รับข้อความแชทแผนที่ ส่งและได้รับข้อความส่วนตัว และส่งข้อความติดต่อทีมงาน',
  'ทุกช่องใช้เสียงไม่ซ้ำกัน ฟังแล้วรู้ทันทีว่าข้อความมาจากช่องไหน',
  'การส่งข้อความติดต่อทีมงานมีเสียงของตัวเองแล้ว เดิมใช้เสียงเดียวกับการส่งข้อความส่วนตัว ทีมงานตอบกลับเป็นข้อความส่วนตัวเหมือนเดิม',
  'ปิดเสียงแจ้งเตือนรายอย่างได้ที่ F6 แล้วเลือกตั้งค่าเสียงแจ้งเตือน'];
 const TT='เสียงแชทและเสียงผู้เล่นเข้าออก รอบ 222',H22='เสียงแชทและเสียงผู้เล่นเข้าออกชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงแชทและเสียงผู้เล่นเข้าออก',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222!==gOpen){G0.r222=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 /* ข่าว F5 อยู่บนสุด: ข่าวของโลกปัจจุบันลงทีหลังได้ จึงเลื่อนข่าวรอบ 222 ขึ้นเองเงียบๆ ทุก 3 วินาที ไม่นับเป็นการซ่อม (ข่าวรอบใหม่กว่าที่ขึ้นต้น r222 อยู่เหนือได้) */
 const NEWER=g=>/^r222[a-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const got=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn):null};
 const badR=()=>{const K=AU().KN;if(!K||!K.pack)return [];return Object.keys(EXP).filter(r=>{const g=got(r);return !g||g.length!==1||g[0]!==EXP[r]||!K.url[EXP[r]]})};
 let wBad=0;
 const chk=()=>{const o=[];try{const K=AU().KN;if(!K||!K.pack)return o;
   const b=badR();if(b.length)o.push('รอบ 222: เสียงแชทหรือเสียงผู้เล่นเข้าออกผูกผิด '+b.length+' หน้าที่ เช่น '+b.slice(0,3).join(' '));
   const fs=Object.values(EXP);if(new Set(fs).size!==fs.length)o.push('รอบ 222: เสียงแชทซ้ำกันเอง');
   const gok=!!window.__GOPEN&&window.__GOPEN.r222===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 ของรอบ 222 ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงแชท')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงแชทพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงแชทพัง '+e.message]}});
 /* ตัวซ่อม: หน้าที่ที่ผูกเสียงผิดไปจากที่ผู้บงการเลือก ผูกคืน (แบบเดียวกับตัวซ่อมรอบ 95) ใส่ข่าวและคู่มือคืนเมื่อหาย */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;const b=badR();let n=0;
   b.forEach(r=>{const f=EXP[r],R=RO[r];if(!R||!K.url[f])return;R.kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:1}];R.urls=[];R.vars=[];n++});
   if(n)fx.push(['r222c','ผูกเสียงแชทและเสียงผู้เล่นเข้าออกคืน '+n+' หน้าที่']);if(nPut()==='add')fx.push(['r222n','ใส่ข่าว F5 รอบ 222 คืน']);if(gPut())fx.push(['r222g','ใส่คู่มือรอบ 222 คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222C={chk,badR,nPut,nOk,gPut,gOpen,EXP,NT};
})()}catch(e){console.error('R222C',e);try{bugLog('รอบ 222','เสียงแชทชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
