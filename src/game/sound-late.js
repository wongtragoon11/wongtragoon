// ===== sound-late.js : ชุดเสียงที่มาหลังเกมเริ่ม (รอบ 325) =====
// ตัวโหลดอยู่ท้าย audio-engine.js (loader 000030 สถานะอยู่ที่ window.__PK325) ตัวคิดตารางเสียงใหม่คือ knLate ใน audio-engine.js ไฟล์นี้มีตัวกัน ตัวซ่อม คำบอกผู้เล่น ข่าว F5 และคู่มือ
// เพิ่มตารางเสียงใหม่ที่คิดตอนเริ่มจากว่ามีไฟล์เสียงหรือยัง: ต้องคิดซ้ำใน knLate หรือลงด้วย EXT188.bind แล้วรัน tools/tests-r209/r325/t_slow325.js

//#region [game 003070] รอบ 325: ชุดเสียงที่มาหลังเกมเริ่ม ตัวกัน ตัวซ่อม ข่าว และคู่มือ | window.__SL325
/* ตัวกัน: ชุดเสียงมาแล้วแต่เกมไม่ผูก / ตัวโหลดหยุดทั้งที่ยังขาด / ตารางเสียงไม่ครบหลังชุดเสียงมา / ข่าวและคู่มือหาย ซ่อมด้วยการผูกใหม่ เริ่มรอบเก็บตกใหม่ คิดตารางใหม่ ใส่คืน
   ขาดชุดหลักนานเกิน 10 นาทีฟ้องอย่างเดียว (เน็ตของผู้เล่นซ่อมแทนไม่ได้ ตัวโหลดลองเองอยู่แล้ว) ระหว่างรอไม่ถึง 10 นาที ตัวตรวจไฟล์เสียงของระบบอื่นเงียบ (HOOK.sndWait) */
try{(()=>{const N='ชุดเสียง',F={up:Date.now(),told:0,err:0};window.__SL325=F;
 const AU=()=>window.__AUDIO||{},X9=()=>window.__SFXX189||{},X8=()=>window.__SFXX||{},PK=()=>window.__PK325||{G:[]},dead=q=>q.lz||q.ok||q.bad>=3||q.nf>=5;/* รอบ 326 lz = ชุดที่โหลดเมื่อต้องใช้ ไม่นับว่าขาด */let lastG=Date.now(),wakeT=0;
 const wk=()=>{const n=Date.now();if(n-lastG>8000)wakeT=n;lastG=n;return n};
 /* ชื่อเสียงและลูปทุกตัวของชุดประจำแต่ละชุด มีที่อยู่ไฟล์ครบ = เกมผูกชุดนั้นแล้ว */
 const S9={},nm=i=>S9[i]||(S9[i]=(()=>{const M=X9().man||{};return (M.e||[]).filter(a=>a[1]===i).concat(Object.values(M.beds||{}).filter(a=>a[1]===i)).map(a=>a[0])})());
 const loose=()=>{const K=AU().KN;if(!K||!K.pack)return [];const x8=Object.keys(EXT188.has).some(n=>!K.url[n]);return PK().G.filter(q=>q.ok&&(q.X===X8()?x8||!!(X8().buf&&X8().buf[q.i]&&X8().buf[q.i].byteLength>0):nm(q.i).some(n=>!K.url[n])))};
 /* ผูกใหม่: ชุดประจำมีเนื้อไฟล์อยู่แล้ว ชุดเสริมคืนเนื้อไฟล์ไปแล้ว อ่านจากที่เก็บในเครื่องใหม่ */
 const tie=()=>{loose().forEach(q=>{if(q.X===X9()||(X8().buf&&X8().buf[q.i]&&X8().buf[q.i].byteLength>0)){if(q.X.onPack)q.X.onPack(q.i)}else{q.ok=0;q.c=0;q.at=0;q.k=0}});PK().go()};
 /* ชุดที่คัดไว้ในรายการเสียงต้องมีไฟล์ครบทุกไฟล์ที่มาแล้ว ตามลำดับเดียวกัน ทั้งสองตาราง ชุดของการต่อสู้มีตัวกันของรอบ 297 ดูอยู่แล้ว (เรื่องเดียวกันมีตัวซ่อมตัวเดียว) ที่อยู่ไฟล์หายเป็นเรื่องของตัวกันข้อแรก */
 const thin=()=>{const M=X9().man,A=AU(),K=A.KN;if(!M||!M.cur||!K||!K.pack||!A.rs||loose().length)return [];const FM=(window.__FS297&&window.__FS297.M)||{};return Object.keys(M.cur).filter(k=>{if(FM[k])return false;const W=M.cur[k].filter(n=>K.url[n]);if(!W.length)return false;const R=A.rs(k),Q=A.knExp(k);return R.length!==W.length||Q.length!==W.length||W.some((n,i)=>R[i]!==n||Q[i]!==n)})};
 grd({id:'snl_pack',n:N,chk:()=>{const L=loose();return L.length?L[0].p.f+' มาแล้วแต่เกมยังไม่ผูก':''},fix:tie});
 grd({id:'snl_go',n:N,chk:()=>{const n=wk(),P=PK(),L=P.G.filter(q=>!dead(q));if(!L.length)return '';if(!P.bz)return 'ตัวโหลดหยุดทั้งที่ยังขาด '+L[0].p.f;return P.nx&&n-Math.max(P.nx,wakeT)>90000?'ตัวโหลดไม่ตื่นมาลองใหม่':''},fix:()=>{const P=PK();if(P.bz){if(P.wake)P.wake()}else P.go()}});
 grd({id:'snl_tab',n:N,chk:()=>{const L=thin();return L.length?'ตารางเสียงไม่ครบ '+L.length+' ชุด เช่น '+L[0]:''},fix:()=>AU().sndAgain()});
 CHK.push(()=>{const o=[];try{const L=PK().G.filter(q=>!q.ok&&(q.i===0||q.X===X8()));if(L.length&&Date.now()-F.up>600000&&HOOK.sndWait())o.push(N+': ขาด '+L.map(q=>q.p.f).join(' ')+' เกิน 10 นาที '+L[0].m);const T=AU().KN&&AU().KN.late;if((T&&T.err)||F.err||PK().err)o.push(N+': ผิดพลาด '+((T&&T.last)||PK().last||'ตัวบอกผู้เล่น'))}catch(e){o.push(N+': ตัวตรวจพัง '+(e&&e.message))}return o});
 /* ตัวตรวจตอนเริ่ม: ตัวโหลดเริ่มทำงาน ชุดที่จำเป็นที่สุดอยู่หัวแถว และทุกเสียงมีลำดับประจำ (ไม่มีแล้วชุดที่มาทีหลังเรียงไม่เหมือนคนอื่น) */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const G=PK().G,K=AU().KN;if(!G.length||typeof PK().go!=='function')is.push(N+': ตัวโหลดไม่ได้เริ่มทำงาน');else if(G[0].X!==X9()||G[0].i!==0)is.push(N+': ชุดที่จำเป็นที่สุดไม่ได้โหลดก่อน');const n=K&&K.rk?Object.keys(K.url).filter(k=>!K.rk.has(k)).length:0;if(n)is.push(N+': เสียงไม่มีลำดับประจำ '+n+' เสียง')}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 /* บอกผู้เล่นเฉพาะตอนชุดเสียงหลัก (อสูร ไอเทม การกระทำ) มาไม่ทันเข้าเกม และอีกครั้งเมื่อมาครบ คนเน็ตปกติไม่ได้ยินข้อความนี้ */
 const tell=()=>{F.tk=Date.now();if(!window.__GAME_OK||F.told>1)return;const G=PK().G,no=f=>G.some(q=>!q.ok&&f(q));if(!F.told){if(Date.now()-F.up<6000)return;if(!no(q=>q.X===X9()&&q.i===0)){F.told=3;clearInterval(F.iv);return}F.told=1;say('เสียงบางส่วนยังโหลดอยู่ จะตามมาเอง');return}
  if(!no(q=>q.i===0||q.X===X8())){F.told=2;clearInterval(F.iv);say('เสียงอสูรและไอเทมมาครบแล้ว')}};
 const loop=()=>{clearInterval(F.iv);F.tk=Date.now();F.iv=setInterval(()=>{try{tell()}catch(e){F.err++}},2000)};loop();F.loose=loose;F.thin=thin;
 /* ตัวซ่อม: ตัวบอกผู้เล่นหยุดเดินทั้งที่ยังมีเรื่องต้องบอก (หน้าเกมเพิ่งตื่นไม่นับ) */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const n=wk();if(F.told<2&&n-Math.max(F.tk,wakeT)>12000){loop();fx.push(['sl_tell',N+': ตัวบอกผู้เล่นหยุดเดิน เริ่มใหม่แล้ว'])}}catch(e){F.err++}});
 /* ---------- ข่าว F5 และคู่มือ ---------- */
 const H='รอบ 325: เน็ตช้าก็ได้ยินเสียงครบ ไม่ต้องเข้าเกมใหม่',
  NL=['เน็ตช้าหรือหลุดตอนเข้าเกม เสียงอสูร ไอเทม และการกระทำเคยหายไปทั้งรอบที่เล่น ตอนนี้ตามมาเองระหว่างเล่น','เสียงที่จำเป็นที่สุดโหลดก่อน เน็ตช้าจึงเข้าเกมครั้งแรกพร้อมเสียงได้เร็วขึ้น','โหลดค้างกลางทางแล้วต่อจากจุดเดิม ไม่เริ่มใหม่ ประหยัดเน็ต','เสียงมาไม่ทัน เกมบอกให้รู้ และบอกอีกครั้งเมื่อมาครบ'],
  GL=['เข้าเกมครั้งแรก เกมโหลดชุดเสียงเก็บไว้ในเครื่อง ครั้งต่อไปไม่ต้องโหลดอีก','เน็ตช้า เกมรอชุดเสียงหลักไม่เกิน 45 วินาทีแล้วให้เข้าเล่นก่อน เสียงที่เหลือตามมาเอง','ระหว่างรอ เสียงอสูร ไอเทม หรือการกระทำบางอย่างอาจเงียบหรือเป็นเสียงกลางๆ','ได้ยินว่า เสียงอสูรและไอเทมมาครบแล้ว คือครบแล้ว ไม่ต้องทำอะไร','เน็ตหลุดก็โหลดต่อเองเมื่อเน็ตกลับมา'],
  gOpen=()=>menu('คู่มือเสียงเมื่อเน็ตช้า',GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)}),
  has=()=>NEWS.some(n=>n&&n.gd==='r325'),put=()=>{newsFix();if(!has()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-25',c:[C_SYS],gd:'r325',h:H,b:NL.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r325=gOpen};put();
 grd({id:'snl_news',n:N,chk:()=>has()&&window.__GOPEN&&window.__GOPEN.r325===gOpen?'':'ข่าวหรือคู่มือหาย',fix:put});
})()}catch(e){console.error('SL325',e);try{bugLog('รอบ 325','ตัวกันชุดเสียงไม่สำเร็จ '+(e&&e.message))}catch(x){}}
//#endregion [game 003070]
