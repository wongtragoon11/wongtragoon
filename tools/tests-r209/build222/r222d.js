/* ===== รอบ 222 ส่วนที่ 3 (12 ธ.ค. 2569) เสียงเปิดและปิดกระเป๋าที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือก
   ไฟล์ฝังในชุดเสียงหลัก r_lnbo_1 (เปิด) r_lnbc_1 (ปิด) แก้ที่ต้นฉบับ: ลำดับเสียง SEQ.bagopen SEQ.bagclose และหน้าที่สำรอง bagopen bagclose (ข้อมูล knb ของรายการ sfx189) ชี้ไฟล์เดียวกัน
   เสียงเดิม r_bagop_2 r_bagcl_1 r_packopen_1 r_packclose_1 ยังอยู่ในคลังเสียง ไม่ได้ลบ บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};const BO='r_lnbo_1',BC='r_lnbc_1';
 const L=['เสียงเปิดกระเป๋าและเสียงปิดกระเป๋าชุดใหม่ เปิดกระเป๋าด้วยปุ่ม I ได้ยินเสียงเปิดกระเป๋า ปิดกระเป๋าได้ยินเสียงปิดกระเป๋า',
  'เสียงกระเป๋าเป็นเสียงส่วนตัว คนรอบข้างไม่ได้ยินเหมือนเดิม'];
 const TT='เสียงเปิดปิดกระเป๋า รอบ 222',H22='เสียงเปิดและปิดกระเป๋าชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222c=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงเปิดปิดกระเป๋า',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222c!==gOpen){G0.r222c=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[d-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222c');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222c'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222c',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const seq=k=>{const Q=AU().SEQ;return Q&&Array.isArray(Q[k])&&Q[k][0]?Q[k][0][0]:''};
 const bad=()=>{const K=AU().KN;if(!K||!K.pack)return [];const o=[];if(seq('bagopen')!==BO)o.push('SEQ.bagopen');if(seq('bagclose')!==BC)o.push('SEQ.bagclose');
   if(role('bagopen')!==BO)o.push('bagopen');if(role('bagclose')!==BC)o.push('bagclose');if(!K.url[BO]||!K.url[BC])o.push('ไฟล์');return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงเปิดปิดกระเป๋าผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222c===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงกระเป๋าไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงกระเป๋า')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงกระเป๋าพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงกระเป๋าพัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE,Q=U.SEQ;if(!K||!K.pack||!RO||!Q||!K.url[BO]||!K.url[BC])return;let n=0;
   if(seq('bagopen')!==BO){Q.bagopen=[[BO,.85,0]];n++}if(seq('bagclose')!==BC){Q.bagclose=[[BC,.85,0]];n++}
   [['bagopen',BO],['bagclose',BC]].forEach(([r,f])=>{if(role(r)!==f&&RO[r]){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(n)fx.push(['r222d','ผูกเสียงเปิดปิดกระเป๋าคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222dn','ใส่ข่าว F5 เสียงกระเป๋าคืน']);if(gPut())fx.push(['r222dg','ใส่คู่มือเสียงกระเป๋าคืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222D={chk,bad,nPut,nOk,gPut,gOpen,NT};
})()}catch(e){console.error('R222D',e);try{bugLog('รอบ 222','เสียงกระเป๋าชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
