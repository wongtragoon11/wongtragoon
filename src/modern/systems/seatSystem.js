
/* ===== รอบ 392 ไฟล์ src/modern/systems/seatSystem.js ที่นั่งและที่นอนจริง กฎเหล็กข้อ 64 (ผู้บงการสั่ง 2 ม.ค. 2570 02:12 และ 02:20 "การนอนและการนั่งให้เอาปุ่ม Enter ออก ต้องขึ้นไปบนเตียงก่อน แล้วกดปุ่มนั่งลง ... พื้นเก้าอี้มันก็มีพื้นต่างๆ ... โดนเหยียบเก้าอี้อะไรมันก็มี")
   1 ปุ่ม Z ปุ่มเดียวของทุกท่านั่ง นอน ลุก (lifeSystem.js floorSit ถามไฟล์นี้ก่อนนั่งพื้น) Enter ใช้กับสิ่งที่มือทำเท่านั้น (ห่มผ้า หยิบรีโมต)
   2 เตียง: ก้าวขึ้นไปบนที่นอนได้เลย มีเสียงที่นอนยุบและเสียงก้าวของที่นอน กด Z นอน นอนนิ่งแล้วหลับเอง กด Z ลุก นั่งขอบเตียงแล้วเท้าลงพื้น ยืนข้างเตียงแล้วกด Z คือนั่งพื้น
     โซฟา เก้าอี้ ม้านั่ง เก้าอี้โรงหนัง: เดินไปถึงแล้วกด Z ตัวไปอยู่บนที่นั่งนั้นจริง ลุกแล้วกลับมายืนหน้าที่นั่ง กดเดินชนซ้ำคือเหยียบขึ้นไป มีเสียงเหยียบของผิวนั้น
   3 ของใหม่ไม่ต้องเขียนเพิ่ม: ช่องที่ชุดอาคารบอกว่าชนแล้วเป็น bed หรือ sofa (ช่องที่สามของ L) เป็นที่นอนหรือที่นั่งเองทุกชุด จุด mwbench ที่ไม่มีของตั้งคือเก้าอี้ตรงนั้น ม้านั่งและเตียงที่ผู้บงการสร้างเองใช้ทางเดียวกัน (HOOK.mkSeatXY)
   4 คนรอบตัวได้ยินเสียงเดียวกัน รหัส mwqs0 ถึง 4 นั่ง mwqu0 ถึง 4 ลุก mwqb1 mwqb2 ห่มผ้าและเลิกผ้าห่ม mwqo0 mwqo1 เหยียบขึ้น เสียงก้าวบนที่นั่งทุกเครื่องคิดจากพิกัดเอง
   5 เลขที่นั่งของโรงหนังคิดจากผังจริง (cineAt) แถว A อยู่หน้าสุด เลข 1 ถึง 14 จากซ้ายของจอ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const W1=MW.sys.world,DS=MW.sys.dist;if(!W1||!DS||!DS.zAt||!DS.arAt)throw new Error('ไม่มีระบบแผนที่');
 const T=W1.T,WK=W1.WK,D={err:0,sit:0,up:0,bed:0,step:0,doze:0};
 const bad=(w,e)=>{D.err++;MW.er('seat',w,e)},tell=(t,i)=>MW.tell(t,i);
 const LF=()=>MW.sys.life,AUS=()=>MW.sys.audio,HM=()=>MW.sys.home,ES=()=>MW.sys.estate,CPL=()=>MW.sys.cplace,TV=()=>MW.sys.tv;
 const fx=(g,at,gn)=>{try{const A=AUS();return !!(A&&A.fx&&A.fx(g,at||0,gn))}catch(e){return false}},fxi=(g,i,at,gn)=>{try{const A=AUS();return !!(A&&A.fxi&&A.fxi(g,i,at||0,gn))}catch(e){return false}},net=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 /* ---------- ชนิดของที่นั่ง: n ชื่อ  i เลขรหัสเสียงให้คนรอบตัว  sf รหัสพื้นตอนเหยียบ  pn ชื่อพื้น  set ชุดเสียงก้าว  r อัตรา  g ความดัง  s เสียงนั่ง  u เสียงลุก ([ชุดเสียง, เริ่มวินาที, ความดัง]) ---------- */
 const CL={
  bed:{n:'เตียง',i:0,sf:'mwqbd',pn:'ที่นอน',set:'mwqstb',r:1,g:.2,s:[['mwbed',0],['mwbed',.7]],u:[['mwrise',0],['mwzup',.75]]},
  sofa:{n:'โซฟา',i:1,sf:'mwqsf',pn:'เบาะโซฟา',set:'mwqstb',r:.92,g:.2,s:[['mwqsof',0]],u:[['mwqsou',0]]},
  chair:{n:'เก้าอี้',i:2,sf:'mwqch',pn:'เก้าอี้',set:'mwqstc',r:1,g:.23,s:[['mwqchl',0],['mwqchc',.16]],u:[['mwqchu',0]]},
  bench:{n:'ม้านั่ง',i:3,sf:'mwqbn',pn:'ม้านั่ง',set:'m5wod',r:1,g:.5,s:[['mwzsit',0,0,12]],u:[['mwzup',0]]},
  cine:{n:'เก้าอี้โรงหนัง',i:4,sf:'mwqcn',pn:'เบาะเก้าอี้โรงหนัง',set:'mwqstb',r:1.06,g:.2,s:[['mwqfol',0]],u:[['mwqfou',0]]},/* รอบ 394: ชักโครก นั่งได้เฉพาะตอนยืนตรงนั้น ไม่มีผิวให้เหยียบ */toil:{n:'ชักโครก',i:3,sf:'mwqcn',pn:'เบาะเก้าอี้โรงหนัง',set:'mwqstb',r:1.06,g:.2,s:[['mwzsit',0]],u:[['mwzup',0]]}};
 const ups=q=>q.c==='bed'?'mwqbon':'mwqchl';
 /* U สถานะของเรา  e ขอบที่เพิ่งแตะ  ed กำลังนั่งขอบเตียงก่อนลงพื้น  kt กดปุ่มล่าสุด  lst ที่นั่งที่เหยียบอยู่ล่าสุด  rn เลขที่นั่งที่เพิ่งบอก */
 const U={e:{k:'',t:0},ed:null,kt:0,lst:'',rn:'',hT:0};
 const two=k=>{const n=Date.now(),e=U.e,ok=e.k===k&&n-e.t>=250&&n-e.t<=6000;e.k=ok?'':k;e.t=n;return ok};
 const land=(x,y)=>{try{return W1.loc(x,y)?!!WK[W1.tileAt(x,y)]:!!DS.walkAt(x,y)}catch(e){return false}},free=(x,y)=>{try{return land(x,y)&&!(MW.zone(x,y)&&npcBlk(x,y,zoneAt(x,y)))}catch(e){return land(x,y)}};
 const N8=[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
 /* ---------- ช่องนี้เป็นที่นั่งหรือที่นอนไหม ---------- */
 const inAt=(x,y)=>{for(const d of N8){const a=DS.arAt(x+d[0],y+d[1]);if(a&&DS.walkAt(x+d[0],y+d[1]))return a.ind===1}return false};
 const at=(x,y)=>{try{if(!Number.isInteger(x)||!Number.isInteger(y))return null;if(HOOK.mkSeatXY){const k=HOOK.mkSeatXY(x,y);if(k)return {c:k.bed?'bed':'bench',n:k.bed?'เตียง':'ม้านั่ง',k:'mk'+k.w.mk+'_'+k.w.pi,mk:1}}const p=W1.loc(x,y);
   if(p){if(W1.tileAt(x,y)!==T.FIXT)return null;for(const z of W1.CZ){const f=(z.fx||[]).find(a=>p[0]>=a[0]&&p[0]<=a[2]&&p[1]>=a[1]&&p[1]<=a[3]);if(f)return f[4]==='เตียง'?{c:'bed',n:f[4],k:'c'+z.id+'b',co:1}:f[4]==='โซฟา'?{c:'sofa',n:f[4],k:'c'+z.id+'s',co:1}:null}return null}
   const z=DS.zAt(x,y);if(!z||!z.G||z.G[(y-z.Y0)*z.NW+x-z.X0]!==T.FIXT)return null;const a=DS.arAt(x,y);if(!a||a.bk!=='bed'&&a.bk!=='sofa')return null;
   const hs=/^khs[1-7]$/.test(a.kit||''),c=a.bk==='bed'?'bed':hs?(W.some(w=>w&&w.kid===a.kid&&w.npc==='mwes'&&w.v&&Math.abs(w.x-x)<=4&&Math.abs(w.y-y)<=4)?'cine':'sofa'):a.kit==='pcine'&&W.some(w=>w&&w.kid===a.kid&&w.npc==='mwpst'&&Math.abs(w.x-x)<=5&&Math.abs(w.y-y)<=5)?'cine':inAt(x,y)?'chair':'bench';
   const sv=/^(p(hair|dent)|khosp)$/.test(a.kit||'')&&/_e$/.test(a.k||'')?1:0;/* รอบ 396: เก้าอี้ช่างและเก้าอี้ทำฟัน */return {c,sv,n:hs&&c==='cine'?'เก้าอี้ห้องหนัง':sv?(a.kit==='phair'?'เก้าอี้ช่าง':a.kit==='khosp'?'เก้าอี้ตรวจ':'เก้าอี้ทำฟัน'):CL[c].n,k:(a.kid||z.id)+(a.bk==='bed'?'b':'s')+(a.k||''),kid:a.kid||'',kit:a.kit||'',hs:hs?1:0}}catch(e){bad('ดูที่นั่ง',e);return null}};
 const on=()=>MW.inMw===true&&!!at(S.x,S.y);
 /* จุดที่นั่งซึ่งไม่มีของตั้งให้ชน (ที่นั่งรอในสำนักงาน ม้านั่งในสวน) ตรงจุดนั้นคือที่นั่ง */
 const ptAt=()=>{let b=null,bd=2;const z=zoneAt(S.x,S.y);if(!z)return null;for(const w of W)if(w&&w.npc==='mwbench'&&w.z===z.id){const d=Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y));if(d<bd){bd=d;b=w}}if(!b||N8.some(d=>{const q=at(b.x+d[0],b.y+d[1]);return q&&q.c!=='bed'}))return null;const ind=(()=>{try{return !!(DS.indoorAt(b.x,b.y))}catch(e){return false}})();return {x:b.x,y:b.y,q:{c:ind?'chair':'bench',n:ind?'เก้าอี้':'ม้านั่ง',k:'p'+b.x+','+b.y,pt:1}}};
 /* มีคนนั่งตรงนั้นอยู่แล้วไหม (ผู้เล่นคนอื่นที่เครื่องนี้เห็น) */
 const busyC=(x,y)=>{try{const U9=window.__AUDIO,O=U9&&U9.SPA&&U9.SPA.others,n=Date.now();return !!O&&Object.keys(O).some(k=>{const o=O[k];return !!o&&!o.ab&&n-(o.seenT||0)<15000&&o.x===x&&o.y===y})}catch(e){return false}};
 /* ที่นั่งที่กด Z แล้วนั่งได้ตอนนี้ [x,y,ข้อมูล] หรือ null  อยู่บนของนั้นก่อน แล้วที่นั่งที่ติดตัว (เตียงต้องขึ้นไปก่อน) ตั๋วหนังเลขตรงได้ก่อน */
 const find=()=>{try{const c=at(S.x,S.y);if(c)return [S.x,S.y,c];{const B9=MW.sys.bath,t9=B9&&B9.seatQ?B9.seatQ(S.x,S.y):null;if(t9)return [S.x,S.y,t9]}/* รอบ 394 */{const V9=MW.sys.serv,v9=V9?V9.seatQ():null;if(v9)return v9}{const X9=MW.sys.sport,v9=X9?X9.seatQ():null;if(v9)return v9}/* รอบ 396: เก้าอี้ของร้านที่ไม่มีเก้าอี้ตั้งในผัง */let b=null,bs=9;const tk=CPL()&&CPL().TKT?CPL().TKT():null;N8.forEach((d,i)=>{const x=S.x+d[0],y=S.y+d[1],q=at(x,y);if(!q||q.c==='bed')return;let s=i<4?1:2;if(q.c==='cine'&&tk){const m=cineAt(x,y,q);if(m&&m.hl===tk.hl&&m.row===tk.row&&m.no===tk.no)s=0}if(s<bs){bs=s;b=[x,y,q]}});if(b)return b;{const N9=MW.sys.line,w9=N9&&N9.seatAt?N9.seatAt():null;if(w9)return [w9.x,w9.y,{c:'chair',n:w9.cs?'เบาะ':'ม้านั่ง',k:'ln'+w9.x+','+w9.y,pt:1}]}/* เบาะและม้านั่งของรถไฟ lineSystem.js */const p=ptAt();return p?[p.x,p.y,p.q]:null}catch(e){bad('หาที่นั่ง',e);return null}};
 const bedBy=()=>N8.map(d=>{const q=at(S.x+d[0],S.y+d[1]);return q&&q.c==='bed'?{x:S.x+d[0],y:S.y+d[1]}:null}).find(Boolean)||null;
 const can=()=>{try{const L=LF();if(!MW.inMw||L&&L.L&&L.L.sit||MW.aboard())return '';const f=find();return f?(f[2].c==='bed'?'นอนลง':'นั่งลง'):''}catch(e){return ''}};
 /* ---------- โรงหนัง: แถวและเลขที่นั่งจากผังจริง หมุนอาคารแล้วยังถูก ---------- */
 const RW=['A','B','C','D','E','F'];
 const cineAt=(x,y,q)=>{try{q=q||at(x,y);if(!q||q.kit!=='pcine')return null;const P=W.filter(w=>w&&w.kid===q.kid&&w.npc==='mwpst'&&Number.isInteger(w.rw));let b=null,bd=99;for(const w of P){const d=Math.hypot(w.x-x,w.y-y);if(d<bd){bd=d;b=w}}if(!b)return null;
   const m=P.find(w=>w!==b&&w.hl===b.hl&&w.rw===b.rw);if(!m)return null;const s=b.bl?-1:1,ux=Math.sign(m.x-b.x)*s,uy=Math.sign(m.y-b.y)*s,no=(b.bl?11:4)+(x-b.x)*ux+(y-b.y)*uy;return no>=1&&no<=14?{hl:b.hl|0,row:b.rw,no,t:'แถว '+RW[b.rw]+' ที่ '+no}:null}catch(e){bad('เลขที่นั่ง',e);return null}};
 const myT=(x,y,q)=>{const t=CPL()&&CPL().TKT?CPL().TKT():null,m=cineAt(x,y,q);return {t,m,ok:!!(t&&m&&t.kid===(q||at(x,y)).kid&&m.hl===t.hl&&m.row===t.row&&m.no===t.no)}};
 /* ---------- นั่งหรือนอน ---------- */
 const whyNo=q=>{try{const L=LF();if(L.L.ex)return 'กำลังออกกำลังกายอยู่';const J=MW.sys.job;if(J&&J.active&&J.active())return 'เลิกงานก่อน กด G ดูงาน';if(q.c==='toil'&&q.sv){const n=MW.sys.serv.noSit();if(n)return n}else if(q.c==='toil'){const B9=MW.sys.bath,n=B9?B9.noSit(q.x,q.y):'';if(n)return n}if(q.hs){const E=ES();return E&&E.liveT?E.liveT(q.kid):''}if(q.kit==='pcine'&&q.c==='cine'){const m=myT(q.x,q.y,q);if(!m.t||m.t.kid!==q.kid)return 'ซื้อตั๋วที่เคาน์เตอร์ก่อน';if(!m.ok)return m.m&&m.m.hl!==m.t.hl?'ตั๋วของคุณอยู่โรง '+(m.t.hl+1):'ที่นั่งของคุณคือ'+m.t.st}return ''}catch(e){bad('ตรวจก่อนนั่ง',e);return ''}};
 const ring=(L,mk)=>{for(const a of L){if(a[3])fxi(a[0],a[3],a[1],a[2]||undefined);else fx(a[0],a[1],a[2]||undefined)}net(mk)};
 const mv=(x,y)=>{try{walk=false;goal=null}catch(e){}if(S.x===x&&S.y===y)return;posAllow();S.x=x;S.y=y;posNote();try{if(typeof HOOK.stepNet==='function')HOOK.stepNet()}catch(e){}};
 const sitOn=(x,y,q)=>{const L=LF();q=Object.assign({x,y},q);const no=whyNo(q);if(no){tell(no,1);return true}if((x!==S.x||y!==S.y)&&busyC(x,y)){tell('มีคนนั่งอยู่แล้ว',1);return true}const C=CL[q.c],f=x===S.x&&y===S.y?null:[S.x,S.y];mv(x,y);
   L.L.sit=Object.assign({x,y,nap:false,t0:Date.now(),seat:q.c,w:q.n,k:q.k,kid:q.kid||'',bed:q.c==='bed'&&!q.mk?1:0,fr:f},q.co?{home:1}:{});U.kt=Date.now();U.ed=null;D.sit++;if(q.c==='bed')D.bed++;ring(C.s,'mwqs'+C.i);if(q.co&&q.c==='bed')fx('mwltof',1.6);
   const h=q.c==='bed'?MW.hint('bed392','Enter ห่มผ้า Z ลุก','แตะ ห่มผ้า หรือ ลุกจากเตียง'):q.c==='sofa'||q.hs?MW.hint('sofa392','Enter หยิบรีโมต Z ลุก','แตะ รีโมตโทรทัศน์ หรือ ลุกจากโซฟา'):MW.hint('seat392','Z ลุก','แตะ ลุก');if(q.kit==='pcine'&&q.c==='cine'){const C9=CPL();if(C9&&C9.onSeat)C9.onSeat()}else if(h)tell(h.trim());return true};
 /* lifeSystem.js เรียกตอนกด Z ขณะยืน: true = จัดการแล้ว  false = ไม่มีที่นั่ง ให้นั่งพื้น */
 const down=()=>{try{const f=find();if(f)return sitOn(f[0],f[1],f[2]);const b=bedBy();if(b){const h=MW.hint('bedby392','เดินขึ้นเตียง'+rel(b.x-S.x,b.y-S.y)+'ก่อน แล้วกด Z','เดินขึ้นเตียง'+rel(b.x-S.x,b.y-S.y)+'ก่อน แล้วแตะ นอนลง');if(h)tell(h.trim())}return false}catch(e){bad('นั่งลง',e);return false}};
 /* ระบบอื่นพาไปถึงที่นั่งแล้วให้นั่งตรงที่ยืน (รถไฟพาไปนั่งเบาะเอง) */
 const sitHere=n=>{try{sitOn(S.x,S.y,{c:'chair',n,k:'h'+S.x+','+S.y,pt:1});const L=LF(),s=L&&L.L?L.L.sit:null;if(s&&s.seat)tell('นั่งแล้ว',1);return !!s}catch(e){bad('นั่งตรงที่ยืน',e);return false}};
 /* ลุก: เตียงนั่งขอบเตียงก่อนแล้วเท้าลงพื้น ที่นั่งอื่นยืนหน้าที่นั่ง  s ท่านั่งที่เพิ่งเลิก  q 1 = ถูกพาย้ายที่ไปแล้ว ไม่ต้องย้ายซ้ำ */
 const spot=s=>{if(s.fr&&free(s.fr[0],s.fr[1])&&Math.max(Math.abs(s.fr[0]-s.x),Math.abs(s.fr[1]-s.y))<=1)return s.fr;if(!at(s.x,s.y))return null;for(const d of N8)if(free(s.x+d[0],s.y+d[1]))return [s.x+d[0],s.y+d[1]];const V=new Set([s.x+','+s.y]),Q=[[s.x,s.y]];for(let h=0;h<Q.length&&h<80;h++)for(const d of N8){const x=Q[h][0]+d[0],y=Q[h][1]+d[1];if(V.has(x+','+y))continue;V.add(x+','+y);if(free(x,y))return [x,y];if(at(x,y))Q.push([x,y])}return null};
 const rise=(s,q)=>{try{const C=CL[s.seat]||CL.chair;D.up++;U.kt=Date.now();ring(C.u,'mwqu'+C.i);if(s.bl)fxi('mwqblk',2,0,.5);if(s.home&&s.seat==='bed'&&HM()&&HM().H&&HM().H.in)fx('mwlton',.9);if(q||S.x!==s.x||S.y!==s.y)return;const go=()=>{U.ed=null;if(S.x!==s.x||S.y!==s.y||!MW.inMw)return;const p=spot(s);if(p)mv(p[0],p[1])};if(s.seat==='bed'){const k=U.ed={t:Date.now(),x:s.x,y:s.y};setTimeout(()=>{if(U.ed===k)go()},750)}else go()}catch(e){bad('ลุก',e)}};
 const bodyM=()=>{const L=LF();if(L&&L.bodyMove)L.bodyMove()};
 const wake=s=>{s.nap=false;s.t0=Date.now();tell('ตื่นแล้ว')};
 const blanket=s=>{s.bl=s.bl?0:1;fxi('mwqblk',s.bl?1:2);net(s.bl?'mwqb1':'mwqb2');if(s.nap&&!s.bl)wake(s);else s.t0=Date.now()};
 /* ปุ่มระหว่างนั่งหรือนอนบนที่นั่ง คืน true = จัดการแล้ว  ลูกศรคือขยับตัว ไม่ลุก (ลุกด้วย Z เท่านั้น) */
 const key=a=>{try{const L=LF(),s=L&&L.L?L.L.sit:null;if(!MW.inMw)return false;{const V9=MW.sys.serv;if(V9&&V9.key(a))return true}{const X9=MW.sys.sport;if(X9&&(X9.key(a)||X9.exKey(a)))return true}/* รอบ 398: กีฬาและท่าบนเสื่อ *//* รอบ 396: ระหว่างรับบริการ */if(U.ed&&MVA[a])return true;if(!s||!s.seat)return false;U.kt=Date.now();
   if(MVA[a]){try{walk=false;goal=null;moveBlocked=true}catch(e){}if(s.nap)wake(s);bodyM();return true}
   if(a==='enter'||a==='talk'){if(s.seat==='bed'){blanket(s);return true}if(s.seat==='toil'&&MW.sys.bath){MW.sys.bath.toMenu();return true}const t=TV();if(t&&t.near&&t.near()&&t.remote())return true;if(s.seat==='cine'&&s.kid&&CPL()&&CPL().seatTxt){tell(CPL().seatTxt(),1);return true}}}catch(e){bad('ปุ่มตอนนั่ง',e)}return false};
 const MVA={fwd:1,back:1,left:1,right:1};
 /* ปุ่มตามสถานการณ์บนโทรศัพท์ */
 const ctx=add=>{try{const L=LF(),s=L&&L.L?L.L.sit:null;{const V9=MW.sys.serv;if(V9)V9.ctx(add)}{const X9=MW.sys.sport;if(X9)X9.ctx(add)}if(s&&s.seat){if(s.seat==='bed')add(s.bl?'เลิกผ้าห่ม':'ห่มผ้า',()=>key('enter'),'mwqblk');else if(s.seat==='toil')add('หยิบกระดาษ',()=>key('enter'),'mwqtpr');else if(TV()&&TV().near&&TV().near())add('รีโมตโทรทัศน์',()=>TV().remote(),'mwtv392');return}const t=can();if(t)add(t,()=>L.floorSit(),'mwsit')}catch(e){bad('ปุ่มตามสถานการณ์',e)}};
 /* ---------- ตัวเดินของเกมถามก่อนก้าวทุกครั้ง: null = ไม่เกี่ยวกับที่นั่ง  ว่าง = ก้าวได้  ข้อความ = ก้าวไม่ได้  go = ก้าวจริงของผู้เล่น ---------- */
 const bmp=(x,y,k,t)=>{const B=W1.BK;if(B){B.t=k;B.x=x;B.y=y;B.at=Date.now()}return t};
 const gate=(nx,ny,fx0,fy0,go)=>{try{if(fx0!==S.x||fy0!==S.y||Math.abs(nx-fx0)>1||Math.abs(ny-fy0)>1)return null;const fr=at(fx0,fy0),to=at(nx,ny);if(!fr&&!to||MW.aboard())return null;if(!fr&&go!==1)return null;const au=typeof walk!=='undefined'&&walk===true;
   if(!fr){if(au)return null;if(to.hs){const a=DS.arAt(fx0,fy0);if(!a||a.kid!==to.kid)return null}const dg=nx!==fx0&&ny!==fy0;if(dg&&!(land(nx,fy0)||at(nx,fy0))&&!(land(fx0,ny)||at(fx0,ny)))return null;
    if(to.c==='bed'){setTimeout(()=>{if(S.x===nx&&S.y===ny)stepUp(to)},0);return ''}
    const m=to.c==='cine'?cineAt(nx,ny,to):null;if(!two('s'+to.k+nx+','+ny))return bmp(nx,ny,'sofa','ชน'+to.n+(m?' '+m.t:'')+(myT(nx,ny,to).ok?' ที่ของคุณ':'')+(MW.hint?MW.hint('seatb392','กด Z นั่ง','แตะ นั่งลง'):''));setTimeout(()=>{if(S.x===nx&&S.y===ny)stepUp(to)},0);return ''}
   if(to)return '';if(land(nx,ny)){const b=npcBlk(nx,ny,zoneAt(nx,ny));return b?null:''}const a=W1.loc(nx,ny)?null:DS.arAt(nx,ny);return bmp(nx,ny,a&&a.bk||(fr.c==='bed'?'bed':'sofa'),a&&a.bt||'ชนสิ่งกีดขวาง')}catch(e){bad('ก้าวบนที่นั่ง',e);return null}};
 const stepUp=q=>{try{D.step++;fx(ups(q),0,.5);net(q.c==='bed'?'mwqo0':'mwqo1');const h=q.c==='bed'?MW.hint('onbed392','กด Z นอน','แตะ นอนลง'):'';tell('อยู่บน'+q.n+h)}catch(e){bad('เหยียบขึ้น',e)}};
 /* ---------- พื้นและที่อยู่ (ทุกเครื่องคิดเหมือนกันจากพิกัด) ---------- */
 const surf=(x,y)=>{const q=at(x,y);return q?CL[q.c].sf:''};
 const where=(x,y)=>{const q=at(x,y);if(!q)return '';const m=q.c==='cine'?cineAt(x,y,q):null;let r='';try{if(!q.co)for(const d of N8){const a=DS.arAt(x+d[0],y+d[1]);if(a&&a.n&&DS.walkAt(x+d[0],y+d[1])){r=a.n;break}}}catch(e){}return 'อยู่บน'+q.n+(m?' '+m.t+' โรง '+(m.hl+1):'')+(r?' '+r:'')};
 const posT=s=>(s.seat==='bed'?(s.nap?'นอนหลับอยู่บน':'นอนอยู่บน'):(s.nap?'งีบอยู่บน':'นั่งอยู่บน'))+(s.w||'ที่นั่ง')+(s.bl?' ห่มผ้าอยู่':'');
 /* ---------- ร้านที่มีโต๊ะให้นั่ง: กินของในร้านต้องนั่งก่อน ---------- */
 const EATK=/^(prs[a-f]|pfood)$/,eatNo=()=>{try{const L=LF();if(L&&L.L&&L.L.sit)return '';const a=DS.arAt(S.x,S.y);return a&&EATK.test(a.kit||'')&&a.ind===1?'หาที่นั่งก่อน แล้วค่อยกิน':''}catch(e){return ''}};
 /* ---------- ทุกก้าว: เดินตามแถวในโรงหนัง บอกเลขที่นั่งที่อยู่ติดตัว (คนจริงก้มดูเลขที่เบาะ) ---------- */
 const walkS=()=>{try{const t=CPL()&&CPL().TKT?CPL().TKT():null;if(!t||!MW.inMw)return;for(let i=0;i<4;i++){const x=S.x+N8[i][0],y=S.y+N8[i][1],q=at(x,y);if(!q||q.kit!=='pcine'||q.kid!==t.kid)continue;const m=cineAt(x,y,q);if(!m)continue;const k=m.hl+'|'+m.row+'|'+m.no;if(U.rn===k)return;const p=U.rn.split('|');U.rn=k;const ok=m.hl===t.hl&&m.row===t.row&&m.no===t.no;tell((p[0]===String(m.hl)&&p[1]===String(m.row)?'ที่ '+m.no:m.t)+(ok?' ที่นั่งของคุณ':''));return}U.rn=''}catch(e){bad('เลขที่นั่งตามแถว',e)}};walkS.ear=0;
 /* ---------- ลูป: นอนนิ่งแล้วหลับ นั่งนิ่งนานแล้วงีบ ---------- */
 const SLP=6000,SLPB=3000,DOZE=60000,NAPMAX=1800000;
 const tick=now=>{try{const L=LF(),s=L&&L.L?L.L.sit:null;if(!s||!s.seat)return;if(S.x!==s.x||S.y!==s.y){L.L.sit=null;rise(s,1);return}const e=L.get('ene');if(e===null)return;
   if(s.nap){if(s.bed?e>=1000:e>=950||now-s.t0>NAPMAX){s.nap=false;s.t0=now;s.full=1;tell(s.bed?'หลับเต็มอิ่มแล้ว':'ตื่นแล้ว ความสดชื่น '+L.pct('ene'))}return}
   if(s.full||e>=950||s.seat==='cine')return;if(s.seat!=='bed'&&TV()&&TV().onNow&&TV().onNow())return;if(now-Math.max(s.t0,U.kt)<(s.seat==='bed'?(s.bl?SLPB:SLP):DOZE))return;if(mode!=='play')return;s.nap=true;s.t0=now;D.doze++;tell(s.seat==='bed'?'หลับแล้ว':'งีบหลับไป')}catch(e){bad('ลูปที่นั่ง',e)}};
 /* Enter ที่จุดเตียง ม้านั่ง และแถวที่นั่ง: ไม่เริ่มนั่งหรือนอน บอกปุ่มเท่านั้น */
 const Z9=t=>typeof isMob!=='undefined'&&isMob?'แตะ '+t:'กด Z';
 const hintB=w=>tell(w&&w.npc==='mweb'?'เดินขึ้นเตียงก่อน แล้ว'+Z9('นอนลง'):Z9('นั่งลง')+' เพื่อนั่ง',1),hintC=w=>{const C=CPL();tell(C&&C.seatTxt?C.seatTxt():Z9('นั่งลง')+' เพื่อนั่ง',1)};
 const HND={mwbench:hintB,mwpst:hintC},DO={mwbench:'กด Z นั่งลงหรือลุก',mwpst:'ดูตั๋วและที่นั่งของคุณ'};
 /* ---------- ลงทะเบียน ---------- */
 const SETS={mwqstb:[1,2,3,4,5].map(i=>'r_mwqbed_'+i),mwqstc:[1,2,3,4,5].map(i=>'r_mwqcha_'+i)},SND=['mwqbed','mwqcha','mwqbon','mwqblk','mwqsof','mwqsou','mwqchl','mwqchc','mwqchu','mwqfol','mwqfou','mwbed','mwrise','mwzup','mwzsit'];
 const nearS=()=>{try{for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(at(S.x+a,S.y+b))return true;const z=zoneAt(S.x,S.y);return !!z&&W.some(w=>w&&w.npc==='mwbench'&&w.z===z.id&&Math.abs(w.x-S.x)<=8&&Math.abs(w.y-S.y)<=8)}catch(e){return false}};
 let nT=0,nV=false;const sndNeed=()=>{if(!MW.inMw)return [];const n=Date.now();if(n-nT>1500){nT=n;nV=nearS()}return nV?SND:[]};
 const CODES=[0,1,2,3,4].map(i=>'mwqs'+i).concat([0,1,2,3,4].map(i=>'mwqu'+i),['mwqb1','mwqb2','mwqo0','mwqo1']);
 const put=()=>{let f=MW.npcPut(HND,DO);try{const A=window.__AUDIO;if(A&&A.FT&&A.FSURF){for(const k in SETS){const s=A.FT[k];if(!Array.isArray(s)||s.length!==5||s.some((n,i)=>n!==SETS[k][i])){A.FT[k]=SETS[k].slice();f++}}for(const c in CL){const q=CL[c],P=A.FSURF[q.sf];if(!P||P.set!==q.set||P.g!==q.g||P.r!==q.r){A.FSURF[q.sf]={set:q.set,r:q.r,g:q.g};f++}}}const N=window.__SURF&&window.__SURF.SURFN;if(N)for(const c in CL)if(N[CL[c].sf]!==CL[c].pn){N[CL[c].sf]=CL[c].pn;f++}}catch(e){bad('ลงทะเบียนพื้นที่นั่ง',e)}
  const Q=MW.SNDQ=Array.isArray(MW.SNDQ)?MW.SNDQ:[];if(!Q.includes(sndNeed)){Q.push(sndNeed);f++}const A9=HOOK.stepAu=Array.isArray(HOOK.stepAu)?HOOK.stepAu:[];if(!A9.includes(walkS)){A9.push(walkS);f++}if(MW.onSeat!==on){MW.onSeat=on;f++}return f};
 const ok=()=>{try{const A=window.__AUDIO,N=window.__SURF&&window.__SURF.SURFN;return MW.npcOk(HND,DO)&&MW.onSeat===on&&Array.isArray(MW.SNDQ)&&MW.SNDQ.includes(sndNeed)&&Array.isArray(HOOK.stepAu)&&HOOK.stepAu.includes(walkS)&&(!A||!A.FT||!A.FSURF||Object.keys(SETS).every(k=>Array.isArray(A.FT[k])&&A.FT[k].length===5)&&Object.values(CL).every(q=>A.FSURF[q.sf]&&A.FSURF[q.sf].set===q.set))&&(!N||Object.values(CL).every(q=>N[q.sf]===q.pn))}catch(e){return false}};
 /* ---------- คู่มือและข่าว ---------- */
 const H392='รอบ 392: เตียง โซฟา เก้าอี้ และโรงหนัง ใช้เหมือนของจริง โทรทัศน์เปิดเพลงและหนังได้',TT392='นั่ง นอน โทรทัศน์ และโรงหนัง';
 const GD392=['นั่ง นอน และลุก ใช้ปุ่ม Z ปุ่มเดียว บนโทรศัพท์ใช้ปุ่ม นั่งลง นอนลง หรือลุก','เตียง เดินขึ้นไปบนที่นอนก่อน แล้วกด Z นอน นอนนิ่งๆ แล้วหลับเอง','นอนอยู่กด Enter ห่มผ้าหรือเลิกผ้าห่ม กด Z ลุก ตัวละครนั่งขอบเตียงแล้วเท้าลงพื้น','โซฟา เก้าอี้ ม้านั่ง เดินไปถึงแล้วกด Z นั่ง กดเดินชนซ้ำคือเหยียบขึ้นไป','นั่งอยู่กดลูกศรคือขยับตัว ไม่ลุก นั่งนิ่งหนึ่งนาทีตอนเพลียจะงีบเอง','โทรทัศน์ เข้าไปใกล้หรือนั่งโซฟา กด Enter หยิบรีโมต เลือกช่อง ค้นหาหนังหรือเพลง เพิ่มลดเสียง','คนในบ้านหลังเดียวกันได้ยินโทรทัศน์เครื่องเดียวกันตรงกัน ห่างออกไปเสียงเบาลง','ร้านอาหารและศูนย์อาหาร ซื้อแล้วหาที่นั่งก่อนจึงกินได้','โรงหนัง ซื้อตั๋วเลือกเรื่องและแถว เดินหาแถวกับเลขที่นั่งตามตั๋ว กด Z นั่ง หนังเริ่มตามรอบ','ลุกไปแล้วกลับมาดูต่อได้จนกว่ารอบนั้นจะจบ'];
 const NB392=['นั่ง นอน ลุก ใช้ปุ่ม Z ปุ่มเดียว เตียงต้องเดินขึ้นไปก่อน แต่ละที่นั่งมีเสียงนั่งและเสียงเหยียบของตัวเอง','โทรทัศน์ในบ้านและคอนโดมีรีโมตจริง เลือกช่อง ค้นหาหนังไทย เพลงไทย หรือรายการที่อยากดู','โรงหนังมีแถวและเลขที่นั่งตามตั๋ว หนังเริ่มตามรอบ','ร้านอาหารต้องนั่งก่อนจึงกินได้'];
 const gOpen=()=>{try{menu('คู่มือ '+TT392,GD392.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide392',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}if(x)tell(x.t,1)}})}catch(e){bad('คู่มือที่นั่ง',e)}};
 const nPut=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r392'))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_SYS],gd:'r392',h:H392,b:NB392.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 392',e);return 0}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r392!==gOpen){O.r392=gOpen;f++}const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT392);if(!e){G.push([TT392,GD392.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD392.length){e[1]=GD392.slice();f++}}}catch(e){}return f};
 const gOk=()=>{try{const G=window.__GDX;return !!window.__GOPEN&&window.__GOPEN.r392===gOpen&&(!Array.isArray(G)||G.some(x=>x&&x[0]===TT392))}catch(e){return false}};
 const ALLT=()=>[H392,TT392,...NB392,...GD392,...Object.values(CL).map(q=>q.n+' '+q.pn)];
 /* ข้อทดสอบตัวเอง: ทุกชนิดที่นั่งมีเสียงนั่ง ลุก เหยียบ และรหัสให้คนรอบตัว ทุกชุดอาคารที่ตั้งเตียงหรือที่นั่งบอกว่าอยู่ในอาคารตรงกับพื้นรอบตัว */
 const selfT=()=>{const F=[],Q=(c,w)=>{if(!c)F.push(w)};try{const A=AUS();for(const c in CL){const q=CL[c];Q(q.s.length&&q.u.length&&q.sf&&q.pn,'ชนิดที่นั่งไม่ครบ '+c);if(A&&A.GRP9)q.s.concat(q.u).forEach(a=>Q(!!A.GRP9[a[0]],'ไม่มีชุดเสียง '+a[0]))}if(A&&A.PLA9)CODES.forEach(c=>Q(!!A.PLA9[c],'รหัสเสียงให้คนรอบตัวไม่ครบ '+c));
   const P=MW.sys.cplan;if(P&&P.K)Object.keys(P.K).forEach(k=>{const d=P.K[k],wall=d.M.some(r=>r.includes('%'));if(!wall)return;Object.keys(d.L).forEach(ch=>{const l=d.L[ch];if((l[2]==='bed'||l[2]==='sofa')&&d.M.some(r=>r.includes(ch)))Q(l[3]&&l[3].ind===1,'ชุด '+k+' ที่นั่งในอาคารไม่บอกว่าอยู่ในอาคาร')})});
   ALLT().forEach(t=>{if(MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))})}catch(e){F.push('ข้อทดสอบพัง '+e.message)}return F};
 MW.reg('seat',{D,U,CL,at,on,find,can,cineAt,myT,down,sitHere,rise,key,ctx,gate,surf,where,posT,eatNo,nap9:tick,walkS,sndNeed,SND,SETS,CODES,put,ok,spot,bedBy,whyNo,hintB,selfT,ALLT,GD392,NB392,TT392,H392,nPut,gPut,gOk,
  init:()=>{put();gPut()},start:()=>{put()},leave:()=>{U.ed=null;U.rn='';U.e.k=''},
  tick:now=>{if(now-(U.nT||0)>=2000){U.nT=now;gPut();nPut()}if(MW.inMw)tick(now)},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ที่นั่ง: '+w))}catch(e){is.push('โลกปัจจุบัน ที่นั่ง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 put();
 const R=(id,w,f,fix,o)=>MW.rule(id,w,f,fix,Object.assign({sys:'seat'},o||{}));
 R('st_api','ที่นั่ง เตียง พื้นเหยียบ และปุ่ม Z ลงทะเบียนครบ',()=>ok()&&gOk(),()=>{put();gPut()},{g:1500});
 R('st_pos','นั่งหรือนอนอยู่ ตัวต้องอยู่บนที่นั่งนั้น และนั่งอยู่ในโลกปัจจุบัน',()=>{const L=LF(),s=L&&L.L?L.L.sit:null;return !s||!s.seat||MW.inMw&&!!CL[s.seat]&&s.x===S.x&&s.y===S.y},()=>{const L=LF();if(L&&L.L)L.L.sit=null},{g:2500});
 R('st_nap','หลับอยู่บนที่นั่งไม่เกินเวลา เตียงหลับได้จนเต็มอิ่ม',()=>{const L=LF(),s=L&&L.L?L.L.sit:null;return !s||!s.seat||!s.nap||!!s.bed||Date.now()-s.t0<NAPMAX+60000},()=>{const L=LF();if(L&&L.L&&L.L.sit)L.L.sit.nap=false});
 R('st_ed','ลุกจากเตียงแล้วเท้าลงพื้นภายในสองวินาที',()=>!U.ed||Date.now()-U.ed.t<3000,()=>{U.ed=null});
 R('st_self','ทุกชนิดที่นั่งมีเสียงครบ และที่นั่งในอาคารทุกชุดรู้ว่าอยู่ในอาคาร',()=>!selfT().length,null,{s:1});
 R('st_err','ระบบที่นั่งไม่ผิดพลาดซ้ำ',()=>D.err<20,()=>{D.err=0;put()});
})()}catch(e){console.error('R392 seat',e);try{bugLog('รอบ 392','ที่นั่งและที่นอนตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('seat','ตั้งไฟล์',e)}catch(x){}}
