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
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const G=PK().G,K=AU().KN;if(!G.length||typeof PK().go!=='function')is.push(N+': ตัวโหลดไม่ได้เริ่มทำงาน');else if(G[0].X!==X9()||G[0].i!==0)is.push(N+': ชุดที่จำเป็นที่สุดไม่ได้โหลดก่อน');const n=K&&K.rk?Object.keys(K.url).filter(k=>!K.rk.has(k)&&k.slice(0,2)!=='v_').length:0/* รอบ 384 (B384-05): เสียงพูดของคนที่ทยอยโหลด (v_) ไม่มีลำดับประจำโดยตั้งใจ ไม่นับ */;if(n)is.push(N+': เสียงไม่มีลำดับประจำ '+n+' เสียง')}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 /* บอกผู้เล่นเฉพาะตอนชุดเสียงหลัก (อสูร ไอเทม การกระทำ) มาไม่ทันเข้าเกม และอีกครั้งเมื่อมาครบ คนเน็ตปกติไม่ได้ยินข้อความนี้ */
 const tell=()=>{F.tk=Date.now();if(!window.__GAME_OK||F.told>1)return;const G=PK().G,no=f=>G.some(q=>!q.ok&&f(q));if(!F.told){if(Date.now()-F.up<6000)return;if(!no(q=>q.X===X9()&&q.i===0)){F.told=3;clearInterval(F.iv);return}F.told=1;say('เสียงบางส่วนยังโหลดอยู่ จะตามมาเอง');return}
  if(!no(q=>q.i===0||q.X===X8())){F.told=2;clearInterval(F.iv);say('เสียงอสูรและไอเทมมาครบแล้ว')}};
 const loop=()=>{clearInterval(F.iv);F.tk=Date.now();F.iv=setInterval(()=>{try{tell()}catch(e){F.err++}},2000)};loop();F.loose=loose;F.thin=thin;
 /* ตัวซ่อม: ตัวบอกผู้เล่นหยุดเดินทั้งที่ยังมีเรื่องต้องบอก (หน้าเกมเพิ่งตื่นไม่นับ) */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const n=wk();if(F.told<2&&n-Math.max(F.tk,wakeT)>12000){loop();fx.push(['sl_tell',N+': ตัวบอกผู้เล่นหยุดเดิน เริ่มใหม่แล้ว'])}}catch(e){F.err++}});
 /* ---------- ข่าว F5 และคู่มือ ---------- */
 const H='รอบ 325: เน็ตช้าก็ได้ยินเสียงครบ ไม่ต้องเข้าเกมใหม่',
  NL=['เน็ตช้าหรือหลุดตอนเข้าเกม เสียงอสูร ไอเทม และการกระทำเคยหายไปทั้งรอบที่เล่น ตอนนี้ตามมาเองระหว่างเล่น','เสียงที่จำเป็นที่สุดโหลดก่อน เน็ตช้าจึงเข้าเกมครั้งแรกพร้อมเสียงได้เร็วขึ้น','โหลดค้างกลางทางแล้วต่อจากจุดเดิม ไม่เริ่มใหม่ ประหยัดเน็ต','เสียงมาไม่ทัน เกมบอกให้รู้ และบอกอีกครั้งเมื่อมาครบ'],
  GL=['เข้าเกมครั้งแรก เกมโหลดชุดเสียงเก็บไว้ในเครื่อง ครั้งต่อไปไม่ต้องโหลดอีก เกมออกรุ่นใหม่ก็โหลดเฉพาะของที่เปลี่ยน','เสียงพื้นฐานต้องครบก่อนเข้าเกม ระหว่างรอเกมบอกเป็นเปอร์เซ็นต์ กรอกอีเมลและรหัสผ่านรอไว้ได้','เน็ตช้า เกมรอชุดเสียงหลักไม่เกิน 45 วินาทีแล้วให้เข้าเล่นก่อน เสียงที่เหลือตามมาเอง','ระหว่างรอ เสียงอสูร ไอเทม หรือการกระทำบางอย่างอาจเงียบหรือเป็นเสียงกลางๆ','ได้ยินว่า เสียงอสูรและไอเทมมาครบแล้ว คือครบแล้ว ไม่ต้องทำอะไร','เน็ตหลุดก็โหลดต่อเองเมื่อเน็ตกลับมา'],
  gOpen=()=>menu('คู่มือเสียงเมื่อเน็ตช้า',GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)}),
  has=()=>NEWS.some(n=>n&&n.gd==='r325'),put=()=>{newsFix();if(!has()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-25',c:[C_SYS],gd:'r325',h:H,b:NL.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r325=gOpen};put();
 grd({id:'snl_news',n:N,chk:()=>has()&&window.__GOPEN&&window.__GOPEN.r325===gOpen?'':'ข่าวหรือคู่มือหาย',fix:put});
})()}catch(e){console.error('SL325',e);try{bugLog('รอบ 325','ตัวกันชุดเสียงไม่สำเร็จ '+(e&&e.message))}catch(x){}}
//#endregion [game 003070]

//#region [game 003150] รอบ 328: เข้าเกมแล้วขยับได้ทันที ตัวกันและตัวซ่อมของทะเบียนเสียง ข่าว และคู่มือ | window.__EN328
/* ตอนเริ่มเกมห้ามขอที่อยู่จริงของเสียงจากเบราว์เซอร์ทีละไฟล์ทั้งคลัง (KN.src ใน audio-engine.js) เสียงแรกที่ดังตอนเข้าเกมขอได้ เกิน 20 ตัวตรวจตอนเริ่มฟ้อง ขอครบทุกไฟล์รวดเดียวแล้วหน้าเกมค้างหลายวินาทีถึงหลายสิบวินาที (B328-01)
   ตัวกัน: ป้ายเสียงไม่รู้ว่าข้อมูลอยู่ที่ไหน / ที่อยู่จริงค้างเกิน 200 หรือขอไม่ได้ / ข่าวและคู่มือหาย  ตัวซ่อม: หาว่าเสียงอยู่ในแหล่งไหนแล้วลงทะเบียนคืนทันที (KN.src.mend) ไม่โหลดใหม่ และไม่เอาชื่อเสียงออก เพราะตัวซ่อมของระบบเก่าใส่ชื่อคืนเอง สองตัวจะแย่งกันซ่อมไม่จบ (B328-02) */
try{(()=>{const N='เข้าเกม',E=window.__EN328={err:0,at:Date.now()},K=()=>(window.__AUDIO||{}).KN||null;{const k=K();if(k&&k.src)k.src.mk0=k.src.mk}
 const lost=()=>{const k=K();if(!k||!k.pack||!k.src||k.src.at.size>=k.src.n)return [];return Object.keys(k.url).filter(n=>/^kn:/.test(k.url[n])&&!k.src.at.has(k.url[n]))};
 const back=()=>{const k=K();if(k&&k.src)new Set(lost().map(n=>k.url[n].slice(3))).forEach(b=>k.src.mend(b))};
 const heap=()=>{const k=K();return k&&k.src?(k.src.real.size>200?'ที่อยู่จริงของเสียงค้าง '+k.src.real.size:k.src.err?'ขอที่อยู่จริงของเสียงไม่ได้ '+k.src.err+' ครั้ง':''):''};
 grd({id:'en_src',n:N,chk:()=>{const L=lost();return L.length?'เสียง '+L.length+' ชื่อไม่รู้ว่าข้อมูลอยู่ที่ไหน เช่น '+L[0]:''},fix:back});
 CHK.push(()=>{const m=heap();return m?[N+': '+m]:[]});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const m=heap();if(!m)return;const q=K().src;q.err=0;[...q.real.keys()].slice(0,Math.max(0,q.real.size-200)).forEach(t=>{try{URL.revokeObjectURL(q.real.get(t))}catch(e){}q.real.delete(t)});fx.push(['en_real',N+': '+m+' คืนแล้ว'])}catch(e){E.err++}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const k=K();if(!k||!k.src||typeof k.src.put!=='function')is.push(N+': ไม่มีทะเบียนที่อยู่ของเสียง');else{if(k.src.mk0>20)is.push(N+': ตอนเริ่มเกมขอที่อยู่จริงของเสียง '+k.src.mk0+' ครั้ง หน้าเกมจะค้าง (B328-01)');const L=lost();if(L.length)is.push(N+': เสียงไม่รู้ที่อยู่ '+L.length)}}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 const H='รอบ 328: เข้าเกมแล้วขยับได้เร็วขึ้น ไม่ค้างนานตอนเริ่ม',NL=['เข้าเกมแล้วเดินได้เร็วขึ้น เดิมเกมหยุดนิ่งนานเพราะเตรียมเสียงหลายพันไฟล์พร้อมกัน','ตอนนี้เกมเตรียมเฉพาะเสียงที่กำลังจะใช้ เสียงทุกเสียงยังอยู่ครบเหมือนเดิม','ใช้หน่วยความจำของเครื่องน้อยลง'],
  GL=['กดเข้าสู่ระบบแล้วรอได้ยินคำทัก ได้ยินแล้วเดินได้เลย','ครั้งแรกหลังอัปเดตช้ากว่าครั้งต่อไป เพราะโหลดเกมรุ่นใหม่','ถ้ายังค้างนาน ปิดแท็บอื่นและแอปอื่น แล้วเข้าใหม่','เครื่องช้าเปิดโหมดลื่นได้ด้วย Shift L'],
  gOpen=()=>menu('คู่มือเข้าเกมให้เร็ว',GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)}),
  has=()=>NEWS.some(n=>n&&n.gd==='r328'),put=()=>{newsFix();if(!has()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2026-12-26',c:[C_SYS],gd:'r328',h:H,b:NL.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r328=gOpen};put();
 grd({id:'en_news',n:N,chk:()=>has()&&window.__GOPEN&&window.__GOPEN.r328===gOpen?'':'ข่าวหรือคู่มือหาย',fix:put});E.lost=lost;
})()}catch(e){console.error('EN328',e);try{bugLog('รอบ 328','ตัวกันตอนเข้าเกมไม่สำเร็จ '+(e&&e.message))}catch(x){}}
//#endregion [game 003150]

//#region [game 003350] รอบ 406: ชุดเสียงหลักเป็นไฟล์แยก ตัวกัน ตัวซ่อม ข่าว และคู่มือ | window.__SM406
/* เนื้อเสียงหลักอยู่ในไฟล์ sfxm*.bin (window.__PKM ใน loader 000030) ทุกเสียงเป็นช่องมองเข้าไปในไฟล์เดียวกัน โค้ดที่ส่งช่องนั้นให้ตัวถอดรหัสโดยไม่คัดลอกก่อน (.slice()) ทำให้เสียงทั้งไฟล์หายพร้อมกัน ราว 300 เสียง
   ตัวกัน: เนื้อเสียงในหน่วยความจำหายหรือสั้นลง / ข่าวและคู่มือหาย  ตัวซ่อม: อ่านไฟล์นั้นจากที่เก็บในเครื่องใหม่แล้วผูกทุกชื่อกลับ ไม่ต้องเข้าเกมใหม่ */
try{(()=>{const N='เสียงหลัก',W=window.__SM406={err:0,fix:0},X=()=>window.__PKM||null,K=()=>(window.__AUDIO||{}).KN||null;
 const sick=()=>{const x=X();return x&&x.man?x.G.filter(q=>q.ok&&!q.fx&&(!x.buf[q.i]||x.buf[q.i].length!==q.p.n)).map(q=>q.i):[]};
 const tie=i=>{const k=K();if(!k||!k.src||!k.src.rf)return 0;const al={};Object.keys(k.bytes).forEach(n=>{const t=k.url[n];if(t&&t!=='kn:'+n)(al[t]=al[t]||[]).push(n)});let c=0;k.src.rf.forEach((a,n)=>{if(a[0]!==i)return;const v=k.src.ref(a),t='kn:'+n;if(!v)return;k.bytes[n]=v;if(k.src.at.has(t))k.src.at.set(t,[v]);(al[t]||[]).forEach(m=>{k.bytes[m]=v});c++});return c};
 const heal=()=>sick().forEach(i=>{X().mend(i).then(ok=>{if(ok&&tie(i))W.fix++}).catch(()=>{W.err++})});W.sick=sick;
 grd({id:'snm_hold',n:N,chk:()=>{const L=sick();return L.length?'เนื้อเสียงหายจากหน่วยความจำ '+X().G[L[0]].p.f:''},fix:heal});
 /* ชื่อเสียงหลักหลุดจากทะเบียนทั้งที่เนื้อเสียงยังอยู่ = เสียงนั้นเงียบทั้งเกม ผูกชื่อคืนทันที */
 const gone=()=>{const k=K();return k&&k.src&&k.src.rf?[...k.src.rf.keys()].filter(n=>!k.url[n]&&k.bytes[n]&&k.bytes[n].length):[]};
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const L=gone();if(!L.length)return;const k=K();L.forEach(n=>{k.url[n]=k.src.put(n,[k.bytes[n]])});fx.push(['snm_name',N+': ชื่อเสียงหลุด '+L.length+' ชื่อ ผูกคืนแล้ว'])}catch(e){W.err++}});
 CHK.push(()=>{const o=[];try{const x=X(),g=gone();if(g.length)o.push(N+': ชื่อเสียงหลุด '+g.length+' เช่น '+g[0]);if(x&&x.dead)o.push(N+': โหลดไม่ได้ '+x.dead);if(W.err)o.push(N+': ตัวซ่อมผิดพลาด '+W.err)}catch(e){o.push(N+': ตัวตรวจพัง '+(e&&e.message))}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const x=X(),k=K();if(!x||typeof x.gate!=='function')is.push(N+': ไม่มีตัวโหลด');else if(x.man){if(!x.ok)is.push(N+': เกมเริ่มทั้งที่เสียงหลักยังไม่ครบ '+(x.dead||x.pc()));else if(!k||!k.src.rf||k.src.rf.size<2000)is.push(N+': ผูกเสียงได้ '+(k&&k.src.rf?k.src.rf.size:0)+' ชื่อ');const bad=k&&k.src.rf?[...k.src.rf.keys()].filter(n=>!k.bytes[n]||!k.bytes[n].length):[];if(bad.length)is.push(N+': ไม่มีเนื้อเสียง '+bad.length+' เช่น '+bad[0])}}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 const H='รอบ 406: เกมออกรุ่นใหม่ เปิดได้เร็วขึ้น ไม่ต้องโหลดเสียงเดิมซ้ำ',
  NL=['เกมออกรุ่นใหม่ โหลดเฉพาะของที่เปลี่ยน ใช้เน็ตราว 3 เมกะไบต์ เดิมราว 34','เปิดเกมครั้งแรก พิมพ์อีเมลและรหัสผ่านได้เลยระหว่างเสียงกำลังโหลด','เสียงโหลดอยู่ เกมบอกเป็นเปอร์เซ็นต์ เน็ตหลุดแล้วโหลดต่อจากจุดเดิมเอง','ครั้งแรกหลังอัปเดตนี้ยังโหลดเสียงครบหนึ่งครั้ง หลังจากนั้นจึงเร็ว'],
  has=()=>NEWS.some(n=>n&&n.gd==='r406'),put=()=>{newsFix();if(!has()){NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_SYS],gd:'r406',h:H,b:NL.slice()});newsFix()}(window.__GOPEN=window.__GOPEN||{}).r406=()=>{const f=window.__GOPEN.r325;return f?f():A.guide()}};put();
 grd({id:'snm_news',n:N,chk:()=>has()&&window.__GOPEN&&typeof window.__GOPEN.r406==='function'?'':'ข่าวหรือคู่มือหาย',fix:put});
})()}catch(e){console.error('SM406',e);try{bugLog('รอบ 406','ตัวกันเสียงหลักไม่สำเร็จ '+(e&&e.message))}catch(x){}}
//#endregion [game 003350]
