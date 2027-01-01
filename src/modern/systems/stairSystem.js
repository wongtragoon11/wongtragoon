/* ===== รอบ 394 ไฟล์ src/modern/systems/stairSystem.js บันไดในบ้านเดินขึ้นลงทีละขั้น กฎเหล็กข้อ 64 (ผู้บงการสั่งงาน 44 กลุ่ม 2 เมื่อ 2 ม.ค. 2570 02:20 "บันไดเดินทีละขั้น") =====
   1 บันไดหักกลับแบบบ้านจริง 14 ขั้น ชานพักอยู่ตรงกลางหลังขั้นที่ 7 เดินชนเข้าหาผนังของจุดบันได (ทิศเดียวกันทั้งชั้นล่างและชั้นบน คิดจากผังเอง ไม่ต้องบอกในชุดอาคาร) คือก้าวขึ้นหรือลง
   2 ถึงชานพักตัวหันกลับเอง เดินหน้าต่อคือขึ้นหรือลงต่อ จะเปลี่ยนใจให้ก้าวข้างไปอีกฝั่งของชานพัก ถอยหลังได้ทุกขั้น หยุดกลางบันไดได้
   3 ตำแหน่งจริงของตัวอยู่ที่จุดบันไดชั้นล่างตอนอยู่ครึ่งล่าง และจุดบันไดชั้นบนตอนอยู่ครึ่งบน ไม่มีช่องกลางอากาศ เซิร์ฟเวอร์จึงเห็นแต่ช่องที่ยืนได้จริง ไม่จำลงเซฟ
   4 คนรอบตัวได้ยินทุกขั้นด้วยรหัส mwst1 (ขึ้น) และ mwst2 (ลง) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist;if(!DS||!DS.walkAt)throw new Error('ไม่มีระบบแผนที่');
 const D={err:0,step:0,done:0},U={k:'',n:0,ln:0,o:null,t:0,bt:0,at:''},NS=14,MID=7,V4=[[0,-1],[1,0],[0,1],[-1,0]];
 const bad=(w,e)=>{D.err++;MW.er('stair',w,e)},tell=(t,i)=>MW.tell(t,i),AUS=()=>MW.sys.audio,LF=()=>MW.sys.life;
 const net=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 /* ---------- คู่ของบันได: lo จุดชั้นล่าง hi จุดชั้นบน v ทิศเข้าหาผนัง (เข้าบันได) ---------- */
 const PC=new Map(),two=w=>W.find(q=>q!==w&&q.npc==='mweu'&&q.kid===w.kid&&q.st===w.st);
 const pair=w=>{if(!w||w.npc!=='mweu')return null;const k=w.kid+'|'+w.st,c=PC.get(k);if(c&&(c.lo===w||c.hi===w)&&W.includes(c.lo===w?c.hi:c.lo))return c;const o=two(w);if(!o)return null;const up=w.to>o.to,lo=up?w:o,hi=up?o:w,wall=(p,v)=>!DS.walkAt(p.x+v[0],p.y+v[1]),v=V4.find(v=>wall(lo,v)&&wall(hi,v))||V4.find(v=>wall(lo,v))||V4[0];const r={k,lo,hi,v};if(PC.size>60)PC.clear();PC.set(k,r);return r};
 const wAt=(x,y)=>{try{if(!MW.inMw)return null;const a=DS.arAt(x,y);if(!a||!a.kid)return null;return W.find(w=>w.npc==='mweu'&&w.x===x&&w.y===y)||null}catch(e){return null}};
 const on=()=>{if(!U.k||!U.o)return null;const p=U.n>MID||U.n===MID&&U.ps?U.o.hi:U.o.lo;if(!MW.inMw||S.x!==p.x||S.y!==p.y){U.k='';U.o=null;U.n=0;return null}return U.o};
 /* ---------- เสียง: ก้าวบนไม้ชุดเดียวกับพื้นไม้ในอาคาร ขึ้นช้าและหนักกว่าลง ---------- */
 const WOOD=()=>{try{const U9=window.__AUDIO;return U9&&U9.FT&&U9.FT.m5wod||[]}catch(e){return []}};
 const foot=up=>{try{const L=WOOD(),A=AUS();if(A&&L.length)A.play(L[(D.step*3+(D.step>>2))%L.length],{g:up?.62:.55,bus:'sfx',att:.004,rel:.06,r:up?.96:1.03})}catch(e){}if(D.step%2===1)net(up?'mwst1':'mwst2')};/* รหัสหนึ่งครั้งคือสองก้าว ส่งก้าวเว้นก้าว ช่องส่งการกระทำรับได้ไม่ทันทุกก้าว */
 const mv=p=>{try{walk=false;goal=null}catch(e){}if(S.x===p.x&&S.y===p.y)return;posAllow();S.x=p.x;S.y=p.y;posNote();try{if(typeof HOOK.stepNet==='function')HOOK.stepNet()}catch(e){}};
 const face=v=>{const i=DX.findIndex((a,j)=>a===v[0]&&DY[j]===v[1]);if(i>=0)S.f=i};
 const nm=(o,u)=>'ชั้น '+(u?o.lo.to:o.hi.to);
 const rail=()=>{const n=Date.now();if(n-U.bt<1200)return;U.bt=n;try{const A=AUS();if(A)A.fx('mwclick',0,.3)}catch(e){}tell('ราวบันได',1)};
 const MVA={fwd:0,right:2,back:4,left:6};
 /* ปุ่มเดิน: true = บันไดจัดการแล้ว */
 const key=a=>{try{if(MVA[a]===undefined){const o=on();if(o&&(a==='enter'||a==='talk')){tell(txt(),1);return true}return false}const L=LF();if(!MW.inMw||L&&L.L&&L.L.sit)return false;let o=on(),n=U.n;
   if(!o){const w=wAt(S.x,S.y);if(!w)return false;o=pair(w);if(!o)return false;n=w===o.hi?NS:0}
   const f=(S.f+MVA[a])&7,d=DX[f]*o.v[0]+DY[f]*o.v[1],s=DX[f]*o.v[1]-DY[f]*o.v[0];if((n===0||n===NS)&&(d<=0||s!==0))return false;
   try{walk=false;if(goal&&!goal.mon)goal=null;moveBlocked=false}catch(e){}S.med=false;const now=Date.now();if(now-U.t<230)return true;
   if(n===0||n===NS){U.k=o.k;U.o=o;U.ps=n===NS?1:0;U.n=n}
   if(s!==0&&d===0){if(n===MID){const ln=s>0?1:0;if(U.ln!==ln){U.ln=ln;U.t=now;foot(0);tell(ln?'ชานพัก ฝั่งขึ้น'+nm(o,1):'ชานพัก ฝั่งลง'+nm(o,0),1);return true}}moveBlocked=true;rail();return true}
   let m;if(n===MID){if(d>0){moveBlocked=true;if(now-U.bt>1200){U.bt=now;tell('ผนังชานพัก',1)}return true}m=U.ln?MID+1:MID-1}else m=n<MID?n+(d>0?1:-1):n+(d>0?-1:1);
   const up=m>n;U.t=now;U.n=m;D.step++;foot(up);
   if(m===0||m===NS){U.k='';U.o=null;mv(m?o.hi:o.lo);D.done++;tell('ถึง'+nm(o,m?1:0),1);try{const E=MW.sys.estate;if(E&&E.X)E.X.ch='h'}catch(e){}return true}
   if(m===MID){if(a!=='fwd'){U.ln=up?0:1;tell('ชานพัก ถอยกลับมาฝั่ง'+(up?'ลง'+nm(o,0):'ขึ้น'+nm(o,1)),1);return true}U.ln=up?1:0;face([-o.v[0],-o.v[1]]);tell('ชานพัก หันกลับแล้ว เดินหน้า'+(up?'ขึ้น':'ลง')+'ต่อ',1);return true}
   if(m>MID&&!U.ps){U.ps=1;mv(o.hi)}else if(m<MID&&U.ps){U.ps=0;mv(o.lo)}
   if(n===0||n===NS)tell((up?'ขึ้น':'ลง')+'บันได 14 ขั้น',1);return true}catch(e){bad('ก้าวบนบันได',e);return false}};
 const txt=()=>{const o=on();return o?(U.n===MID?'อยู่ที่ชานพักบันได ฝั่ง'+(U.ln?'ขึ้น'+nm(o,1):'ลง'+nm(o,0)):'อยู่บนบันได ขั้นที่ '+U.n+' จาก 14 ระหว่าง'+nm(o,0)+'กับ'+nm(o,1)):''};
 const where=(x,y)=>x===S.x&&y===S.y?txt():'';
 /* บอกทิศของบันไดเทียบกับที่หันอยู่ */
 const dirT=o=>{const i=DX.findIndex((a,j)=>a===o.v[0]&&DY[j]===o.v[1]),r=(i-S.f+8)&7;return ['ข้างหน้า','ขวาหน้า','ทางขวา','ขวาหลัง','ข้างหลัง','ซ้ายหลัง','ทางซ้าย','ซ้ายหน้า'][r]};
 const say=w=>{const o=pair(w);if(!o){bad('บันได',new Error('ไม่มีคู่ '+w.kid));return tell('บันไดนี้ใช้ไม่ได้')}if(S.x!==w.x||S.y!==w.y)return tell('เดินไปที่บันไดก่อน แล้วเดินขึ้นหรือลงทีละขั้น',1);tell('บันได'+(w===o.lo?'ขึ้น':'ลง')+nm(o,w===o.lo?1:0)+' อยู่'+dirT(o)+' เดินไปทางนั้น',1)};
 const walkS=()=>{try{if(!MW.inMw||U.k)return;const c=S.x+','+S.y;if(U.at===c)return;U.at=c;const w=wAt(S.x,S.y);if(w){const U9=window.__AUDIO;if(U9&&U9.knWant)U9.knWant(WOOD(),1);if(!(typeof walk!=='undefined'&&walk))say(w)}}catch(e){bad('บอกบันได',e)}};
 const CODES=['mwst1','mwst2'];
 const put=()=>{let f=0;const A9=HOOK.stepAu=Array.isArray(HOOK.stepAu)?HOOK.stepAu:[];if(!A9.includes(walkS)){A9.push(walkS);f++}return f},ok=()=>Array.isArray(HOOK.stepAu)&&HOOK.stepAu.includes(walkS);
 const ALLT=()=>['ราวบันได','ชานพัก หันกลับแล้ว เดินหน้าขึ้นต่อ','ผนังชานพัก','ขึ้นบันได 14 ขั้น','เดินไปที่บันไดก่อน แล้วเดินขึ้นหรือลงทีละขั้น'];
 /* ข้อทดสอบตัวเอง: บันไดทุกคู่ในเมืองที่ตื่นอยู่มีทิศเข้าเดียวกันทั้งสองชั้น และรหัสให้คนรอบตัวครบ */
 const selfT=()=>{const F=[],E=MW.sys.estate;if(E&&E.AC)CODES.forEach(c=>{if(!E.AC[c])F.push('ไม่มีรหัสเสียง '+c)});if(!WOOD().length)F.push('ไม่มีชุดเสียงก้าวบนไม้');let n=0;for(const w of W)if(w.npc==='mweu'){const o=pair(w);if(!o){F.push('บันไดไม่มีคู่ '+w.kid);break}if(o.lo===w&&++n<40&&(DS.walkAt(o.lo.x+o.v[0],o.lo.y+o.v[1])||DS.walkAt(o.hi.x+o.v[0],o.hi.y+o.v[1]))){F.push('บันไดไม่มีผนังให้เข้า '+w.kid);break}}ALLT().forEach(t=>{if(MW.txtBad(t))F.push('ข้อความเสีย '+t)});return F};
 MW.reg('stair',{D,U,NS,MID,pair,wAt,on,key,where,txt,say,walkS,put,ok,CODES,selfT,ALLT,dirT,
  init:()=>{put()},start:()=>{put()},leave:()=>{U.k='';U.o=null;U.n=0;U.at='';PC.clear()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน บันได: '+w))}catch(e){is.push('โลกปัจจุบัน บันได: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 put();
 const R=(id,w,f,fix,o)=>MW.rule(id,w,f,fix,Object.assign({sys:'stair'},o||{}));
 R('sr_api','ตัวบอกบันไดตอนเดินถึงลงทะเบียนครบ',()=>ok(),()=>{put()},{g:1500});
 R('sr_pos','อยู่บนบันได เลขขั้นอยู่ในช่วง และตัวอยู่ที่จุดบันไดของชั้นที่ตรงกัน',()=>!U.k||!!U.o&&U.n>0&&U.n<NS&&(U.n===MID||(U.n>MID)===!!U.ps)&&!!on(),()=>{U.k='';U.o=null;U.n=0},{g:2000});
 R('sr_self','บันไดทุกคู่มีทิศเข้าเดียวกันสองชั้น และคนรอบตัวได้ยินครบ',()=>!selfT().length,null,{s:1});
 R('sr_err','ระบบบันไดไม่ผิดพลาดซ้ำ',()=>D.err<20,()=>{D.err=0;put()});
})()}catch(e){console.error('R394 stair',e);try{bugLog('รอบ 394','บันไดตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('stair','ตั้งไฟล์',e)}catch(x){}}
