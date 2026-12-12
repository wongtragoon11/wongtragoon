/* ===== รอบ 222 ส่วนที่ 2 (12 ธ.ค. 2569) เสียงร้องของอสูร ชุดที่ 1 จากชุดเสียงที่ผู้บงการส่งมา: อสูร __N_KIND__ ชนิดได้เสียงของตัวเองเพิ่ม __N_FILE__ เสียง
   ไฟล์เสียงอยู่ท้ายชุดเสียงประจำ sfx222a.bin (= sfx189a.bin ทุกไบต์ ต่อท้ายด้วยเสียงใหม่ โหลดก่อนเข้าเกมเหมือนเดิม)
   ข้อมูลอยู่ในรายการ sfx189: mv (อสูร หน้าที่ รหัส) al (ชื่อแฝง เสียงจริง) vok (หน้าที่ ต้นฉบับ) by (ที่มา) v222 (รายการที่รอบนี้ใส่ [อสูร, หน้าที่, รหัส, เสียงจริง])
   หน้าที่ตามชื่อไฟล์ต้นฉบับ: voice noise rosnando = ร้องประจำตัว / attack bater bash = จู่โจม / pain hurt apanhando = ร้องเจ็บ / death morreu = ร้องตอนตาย ชนิดสัตว์ตรงกับชื่ออสูร
   ไม่แตะหน้าที่ที่มีเสียงประจำอยู่แล้ว ไม่แก้ฟังก์ชันเดิม (mvPlay mvWant badMv fixMv ของรอบ 189 ถึง 191 ใช้ข้อมูลชุดใหม่ได้เอง)
   บล็อกนี้มีแค่ ข่าว F5 คู่มือ U ตัวตรวจ CHK ตัวซ่อม __R5FXH และตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{const AU=()=>window.__AUDIO||{},X=()=>window.__SFXX189||{};
 const L=['อสูร __N_KIND__ ชนิดได้เสียงร้องของตัวเองเพิ่ม __N_FILE__ เสียง ทุกเสียงเป็นเสียงสัตว์จริงที่ตรงกับชนิดของอสูร เช่น สิงโตร้องเป็นเสียงสิงโต เสือดาวร้องเป็นเสียงเสือดาว หมีน้ำแข็งร้องเป็นเสียงหมีขั้วโลก',
  'อสูรที่ได้เสียงใหม่ ได้แก่ หมาป่า ราชาหมาป่ากลายพันธุ์ หมาป่าโลหิต หมี หมีน้ำแข็ง ราชสีห์ สิงโต เสือดาว งู หมูป่า วานร มังกร หุ่นศิลา ทหารและขุนพลวิญญาณ กระต่ายเขาเดียว และวิหคเพลิง แต่ละตัวได้เสียงร้อง เสียงจู่โจม เสียงร้องเจ็บ หรือเสียงร้องตอนตาย ฟังแล้วแยกได้ว่าตัวไหนอยู่ใกล้',
  'อสูรที่มีเสียงประจำของตัวเองอยู่แล้วยังใช้เสียงเดิม การกระทำที่ยังไม่มีเสียงของตัวเองใช้เสียงเดิมของตระกูลอสูรนั้น',
  'เสียงชุดนี้อยู่ในชุดเสียงที่โหลดก่อนเข้าเกม ครั้งแรกหลังอัปเดตเกมจะโหลดนานขึ้นเล็กน้อย ครั้งต่อไปเครื่องจำไว้แล้ว'];
 const TT='เสียงร้องของอสูร รอบ 222',H22='อสูร __N_KIND__ ชนิดได้เสียงร้องของตัวเองเพิ่ม รอบ 222';
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r222b=GL}catch(e){}
 const gOpen=()=>{try{menu('คู่มือรอบ 222 เสียงร้องของอสูร',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r222b!==gOpen){G0.r222b=gOpen;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)&&!G.some(x=>x&&x[0]===TT)){G.unshift([TT,L.slice()]);f++}}catch(e){}return f};
 /* ข่าว F5 อยู่บนสุดเสมอ: ข่าวของโลกปัจจุบันลงทีหลังได้ (รอบ 200 ถึง 221 คิดเลขข่าวของตัวเองเมื่อเริ่มโลกปัจจุบัน) จึงเลื่อนข่าวรอบ 222 ขึ้นเองเงียบๆ ทุก 3 วินาที ไม่นับเป็นการซ่อม */
 const NEWER=g=>/^r222[c-z]$/.test(String(g||''));/* ข่าวส่วนถัดไปของรอบ 222 อยู่เหนือได้ */
 const nOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const o=NEWS.find(n=>n&&n.gd==='r222b');return !!o&&!NEWS.some(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)&&n.id>=o.id)};
 const nPut=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return 0;const o=NEWS.find(n=>n&&n.gd==='r222b'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&!NEWER(n.gd)&&Number.isFinite(n.id)?n.id:0));
   if(!o){NEWS.push({id:mx+1,d:'2026-12-12',c:[C_SYS],gd:'r222b',h:H22,b:L.slice()});return 'add'}if(!(o.id>mx)){o.id=mx+1;return 'up'}return 0}catch(e){return 0}};
 gPut();nPut();setTimeout(()=>{try{gPut()}catch(e){}},4000);const NT=setInterval(()=>{try{nPut()}catch(e){}},3000);
 let wBad=0;
 const chk=()=>{const o=[];try{const x=X(),M=x.man;if(!M)return o;const K=AU().KN||{},Q=window.__Q9MV||{},al=M.al||{},V=M.vok||{},E=(M.v222&&M.v222.a)||[],MX=window.__MVOX||{};
   if(!E.length){o.push('รอบ 222: ไม่มีรายการเสียงร้องอสูรชุดใหม่ในรายการเสียง');return o}
   if(!M.packs||!M.packs[0]||M.packs[0].f!=='sfx222a.bin')o.push('รอบ 222: ชุดเสียงประจำไม่ใช่ไฟล์ sfx222a.bin');
   const bad=[],lost=[],miss=[];
   E.forEach(r=>{const k=r[0],t=r[1],c=r[2],f=r[3];if(!MX[k]||al['r_'+c+'_1']!==f||!V[f]||V[f][0]!==t)bad.push(k+'.'+t);else if(!Q[k]||Q[k][t]!==c)lost.push(k+'.'+t);
    if(x.ok&&K.url&&(!K.url[f]||!K.url['r_'+c+'_1']))miss.push(k+'.'+t)});
   if(bad.length)o.push('รอบ 222: ข้อมูลเสียงร้องอสูรผิด '+bad.length+' เสียง เช่น '+bad.slice(0,3).join(' '));
   if(lost.length)o.push('รอบ 222: เสียงร้องอสูรชุดใหม่หายจากตาราง '+lost.length+' เสียง เช่น '+lost.slice(0,3).join(' '));
   if(miss.length)o.push('รอบ 222: ไฟล์เสียงร้องอสูรชุดใหม่ไม่อยู่ในคลังเสียง '+miss.length+' เสียง เช่น '+miss.slice(0,3).join(' '));
   const gok=!!window.__GOPEN&&window.__GOPEN.r222b===gOpen&&(!Array.isArray(window.__GDX)||window.__GDX.some(y=>y&&y[0]===TT));
   const nok=typeof NEWS==='undefined'||!Array.isArray(NEWS)||nOk();
   if(gok&&nok)wBad=0;else{if(!wBad)wBad=Date.now();if(Date.now()-wBad>10000){if(!nok)o.push('รอบ 222: ข่าว F5 เสียงร้องอสูรรอบ 222 ไม่อยู่บนสุด');if(!gok)o.push('รอบ 222: ไม่มีคู่มือละเอียดเสียงร้องอสูร')}}
  }catch(e){o.push('รอบ 222 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 222 ตัวตรวจพัง '+e.message]}});
 /* ตัวซ่อม: ใส่เสียงที่หายจากตารางคืน (เฉพาะเมื่อชื่อแฝงและหน้าที่ยังถูก) ใส่ข่าวและคู่มือคืนเมื่อหาย การเลื่อนข่าวขึ้นบนสุดตามปกติไม่นับเป็นการซ่อม */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const M=X().man;if(!M)return;const Q=window.__Q9MV,al=M.al||{},V=M.vok||{},E=(M.v222&&M.v222.a)||[];let n=0;
   if(Q&&typeof Q==='object')E.forEach(r=>{const k=r[0],t=r[1],c=r[2],f=r[3];if(al['r_'+c+'_1']===f&&V[f]&&V[f][0]===t&&(!Q[k]||Q[k][t]!==c)){(Q[k]=Q[k]||{})[t]=c;n++}});
   if(n)fx.push(['r222bmv','ใส่เสียงร้องอสูรชุดรอบ 222 คืน '+n+' เสียง']);if(nPut()==='add')fx.push(['r222bn','ใส่ข่าว F5 เสียงร้องอสูรรอบ 222 คืน']);if(gPut())fx.push(['r222bg','ใส่คู่มือเสียงร้องอสูรรอบ 222 คืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m))});
 window.__R222={chk,nPut,nOk,gPut,gOpen,NT};
})()}catch(e){console.error('R222',e);try{bugLog('รอบ 222','เสียงร้องอสูรชุดใหม่ไม่สำเร็จ: '+e)}catch(x){}}
