/* ===== รอบ 222 ส่วนที่ 6 (12 ธ.ค. 2569) เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง เข้าเกม และอินเทอร์เน็ต 13 เสียงที่ผู้บงการฟังแล้วเลือกเองจากหน้าฟังเลือกชุดที่ 4
   ผูกที่ต้นฉบับผ่านข้อมูล knb ของรายการ sfx189 (ตัวผูกเสียงตอนเริ่มเกมและตัวตรวจรอบ 95 อ่านตารางเดียวกัน)
   เลื่อนขั้นเอาออกจาก INSBIND ที่ต้นฉบับ จึงเล่นเสียงที่เลือกแทนทำนองเครื่องดนตรีจีน ลำดับเสียง SEQ.potion แก้ที่ต้นฉบับเป็นเสียงกินโอสถที่เลือก เสียงเดิมทุกไฟล์ยังอยู่ในคลังเสียง
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{};
 const P={equip:'r_lneq_1',unequip:'r_lnuq_1',wear:'r_lnwc_1',wearh:'r_lnwh_1',potion:'r_lnpo_1',absorb:'r_lnab_1',levelup:'r_lnlv_1',brkfail:'r_lnbf_1',situp:'r_lnsu_1',shielddown:'r_lnsd_1',login:'r_lnlg_1',online:'r_lnio_1',offline:'r_lnif_1'};
 const L=['เสียงสวมใส่อาวุธ เสียงถอดอาวุธหรือของ เสียงสวมชุดผ้า และเสียงสวมเกราะ เปลี่ยนเป็นชุดใหม่',
  'เสียงกินโอสถ เสียงดูดซับปราณ เสียงทะลวงขั้นล้มเหลว เสียงลุกจากการนั่งสมาธิ และเสียงเกราะปราณสลาย เปลี่ยนเป็นชุดใหม่',
  'เสียงเลื่อนขั้นเปลี่ยนเป็นเสียงใหม่ แทนทำนองเครื่องดนตรีจีนเดิม',
  'เสียงเข้าเกม เสียงอินเทอร์เน็ตกลับมาเชื่อมต่อ และเสียงอินเทอร์เน็ตหลุด เปลี่ยนเป็นชุดใหม่'];
 const TT='เสียงอาวุธ เครื่องแต่งกาย โอสถ และเข้าเกม รอบ 222',H22='เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง และเข้าเกมชุดใหม่ รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222f=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงอาวุธ เครื่องแต่งกาย โอสถ และเข้าเกม',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222f!==gOpen){G0.r222f=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 const NEWER=g=>/^r222[g-z]$/.test(String(g||''));
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222f');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222f'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222f',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 const role=r=>{const R=(AU().ROLE||{})[r];return R&&Array.isArray(R.kn)?R.kn.map(e=>e&&e.kn).join(','):''};
 const bad=()=>{const U=AU(),K=U.KN;if(!K||!K.pack)return [];const o=[];Object.keys(P).forEach(r=>{if(!K.url[P[r]])o.push('ไฟล์ '+P[r]);else if(role(r)!==P[r])o.push(r)});
   try{const R=(U.ROLE||{}).levelup;if(R&&R.ins)o.push('levelup ยังผูกทำนองเครื่องดนตรี')}catch(e){}
   try{const Q=U.SEQ;if(!(Q&&Array.isArray(Q.potion)&&Q.potion.length===1&&Q.potion[0]&&Q.potion[0][0]===P.potion))o.push('SEQ.potion')}catch(e){}return o};
 let wBad=0;
 const chk=()=>{const o=[];try{const b=bad();if(b.length)o.push('รอบ 222: เสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลัง ผูกผิด '+b.join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222f===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงอาวุธและโอสถชุดใหม่ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงอาวุธและโอสถชุดใหม่')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจเสียงอาวุธและโอสถชุดใหม่พัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจเสียงอาวุธและโอสถชุดใหม่พัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const U=AU(),K=U.KN,RO=U.ROLE;if(!K||!K.pack||!RO)return;let n=0;
   Object.keys(P).forEach(r=>{const f=P[r];if(K.url[f]&&RO[r]&&role(r)!==f){RO[r].kn=[{u:K.url[f],d:K.dur[f],kn:f,kg:.75}];RO[r].urls=[];RO[r].vars=[];n++}});
   if(RO.levelup&&RO.levelup.ins){delete RO.levelup.ins;n++}
   try{const Q=U.SEQ;if(Q&&K.url[P.potion]&&!(Array.isArray(Q.potion)&&Q.potion.length===1&&Q.potion[0]&&Q.potion[0][0]===P.potion)){Q.potion=[[P.potion,.85,0]];n++}}catch(e){}
   if(n)fx.push(['r222g','ผูกเสียงอาวุธ เครื่องแต่งกาย โอสถ ขั้นพลังคืน '+n+' จุด']);if(nPut()==='add')fx.push(['r222gn','ใส่ข่าว F5 เสียงอาวุธและโอสถชุดใหม่คืน']);if(gPut())fx.push(['r222gg','ใส่คู่มือเสียงอาวุธและโอสถชุดใหม่คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222G={chk,bad,nPut,nOk,gPut,gOpen,NT,P};
})()}catch(e){console.error('R222G',e);try{bugLog('รอบ 222','เสียงอาวุธและโอสถชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
