/* ===== รอบ 394 ไฟล์ src/modern/systems/bathSystem.js ห้องน้ำจริง อาบน้ำ ชักโครก และอ่างล้างหน้า ทำเองทีละขั้น กฎเหล็กข้อ 64 (ผู้บงการสั่งงาน 44 กลุ่ม 2 เมื่อ 2 ม.ค. 2570 02:20 "อาบน้ำ ห้องน้ำ") =====
   1 ห้องน้ำทุกห้องในบ้านและคอนโดมีสามจุด คิดจากผังเอง ไม่ต้องเขียนเพิ่มในชุดอาคาร: อ่างล้างหน้า = ช่องติดของตั้งที่ชนแล้วเป็นอ่าง ฝักบัว = มุมที่ไกลประตูที่สุด ชักโครก = มุมรองลงมา
   2 Enter ที่จุดไหนคือลงมือกับของจุดนั้น เมนูเปิดค้างและเลื่อนไปขั้นที่คนจริงทำต่อเอง สลับลำดับได้ ลืมได้ ผิดได้ (เปิดน้ำทั้งที่ใส่เสื้อ เสื้อเปียก ฟองไม่ล้างก็ยังติดตัว ลืมปิดน้ำน้ำก็ไหลต่อ) ยืนที่อื่นในห้อง Enter คือเลือกว่าจะเดินไปจุดไหน
   3 ชักโครก: ยกฝา กด Z นั่ง (seatSystem.js ชนิด toil) หยิบกระดาษ ลุก กดน้ำ แล้วไปล้างมือที่อ่าง
   4 ความสดชื่นที่ได้เท่าเดิม: อาบน้ำครบได้ 8 ทุก 30 นาที ล้างหน้าได้ 2 ทุก 10 นาที
   5 คนรอบตัวได้ยินด้วยรหัส hmba.. (ตาราง AC ของ estateSystem.js) น้ำที่เปิดค้างดังตามระยะจากฝักบัวหรือก๊อก ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist,W1=MW.sys.world;if(!DS||!W1)throw new Error('ไม่มีระบบแผนที่');
 const D={err:0,act:0,shw:0},U={R:null,cl:0,w:0,tp:0,sp:0,hr:0,fo:0,ri:0,wet:0,cw:0,lid:{},us:0,pa:0,fl:0,ha:0,tb:0,bz:0,nT:0,wt:0,on:0,sit:0,dn:0,at:'',ls:0,lf:0,lt:0},N4=[[0,-1],[1,0],[0,1],[-1,0]],N8=N4.concat([[1,-1],[1,1],[-1,1],[-1,-1]]);
 const bad=(w,e)=>{D.err++;MW.er('bath',w,e)},tell=(t,i)=>MW.tell(t,i===undefined?1:i),AUS=()=>MW.sys.audio,LF=()=>MW.sys.life,HM=()=>MW.sys.home,ES=()=>MW.sys.estate;
 const fx=(g,at,gn)=>{try{const A=AUS();return !!(A&&A.fx&&A.fx(g,at||0,gn))}catch(e){return false}},net=c=>{try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}},snd=(g,c,gn)=>{fx(g,0,gn);if(c)net(c)};
 /* ---------- ห้องน้ำและสามจุดในห้อง ---------- */
 const RC=new Map(),key9=(x,y)=>x+','+y;
 const build=(id,C,W9,door,kid)=>{if(!C.length)return null;const S9=new Set(C.map(c=>key9(c[0],c[1]))),dist=new Map(),Q=[];(door.length?door:[C[0]]).forEach(c=>{const k=key9(c[0],c[1]);if(!dist.has(k)){dist.set(k,0);Q.push(c)}});for(let h=0;h<Q.length;h++)for(const d of N4){const x=Q[h][0]+d[0],y=Q[h][1]+d[1],k=key9(x,y);if(S9.has(k)&&!dist.has(k)){dist.set(k,dist.get(key9(Q[h][0],Q[h][1]))+1);Q.push([x,y])}}
  const near=c=>Math.max(Math.abs(c[0]-W9[0]),Math.abs(c[1]-W9[1]))<=4,far=C.filter(near).sort((a,b)=>(dist.get(key9(b[0],b[1]))|0)-(dist.get(key9(a[0],a[1]))|0)||a[1]-b[1]||a[0]-b[0]),sh=far[0],rest=far.slice(1),adj=c=>Math.abs(c[0]-W9[0])+Math.abs(c[1]-W9[1])===1;
  const sk=rest.slice().reverse().find(adj)||far.find(adj)||rest[rest.length-1]||sh,to=rest.find(c=>c!==sk&&(!adj(c)||rest.length<4)&&Math.max(Math.abs(c[0]-sh[0]),Math.abs(c[1]-sh[1]))>=(C.length>8?2:1))||rest.find(c=>c!==sk)||sk;return {id,kid,C:S9,show:sh,sink:sk,toil:to,W:W9}};
 const isB=n=>/^ห้องน้ำ/.test(n||'');/* ในโรงแรมชื่อพื้นมีชื่อหลังต่อท้าย */
 const room=(x,y)=>{try{if(!MW.inMw)return null;const h=HM();if(W1.loc(x,y)){if(!h||!h.H||!h.H.in)return null;const z=W1.czAt(x-W1.X0,y-W1.Y0);if(!z||!/^r\d$/.test(z.id)||!z.ar)return null;const a=z.ar.find(q=>q[0]==='bath');if(!a||x-W1.X0<a[1]||x-W1.X0>a[3]||y-W1.Y0<a[2]||y-W1.Y0>a[4])return null;const id='cd'+z.id;if(!RC.has(id)){const C=[];for(let i=a[1];i<=a[3];i++)for(let j=a[2];j<=a[4];j++)if(W1.WK[W1.tileAt(W1.X0+i,W1.Y0+j)])C.push([W1.X0+i,W1.Y0+j]);const f=(z.fx||[]).find(q=>/ล้างหน้า/.test(q[4]));RC.set(id,build(id,C,f?[W1.X0+f[0],W1.Y0+f[1]]:C[0]||[x,y],[],'cd'))}return RC.get(id)}
  const A=DS.arAt(x,y);if(!A||!A.kid||!isB(A.n)||!/^(khs[1-7]|photl)$/.test(A.kit||''))return null;const k0=A.kid+'|'+key9(x,y);if(RC.has(k0))return RC.get(k0);
  const C=[],V=new Set([key9(x,y)]),Q=[[x,y]],door=[];let W9=null;for(let h=0;h<Q.length&&h<400;h++){const c=Q[h];C.push(c);for(const d of N4){const a=c[0]+d[0],b=c[1]+d[1],k=key9(a,b);if(V.has(k))continue;const q=DS.arAt(a,b);if(!q||q.kid!==A.kid)continue;if(isB(q.n)&&DS.walkAt(a,b)){V.add(k);Q.push([a,b])}else if(q.bk==='sink')W9=W9||[a,b];else if(DS.walkAt(a,b))door.push(c)}}
  const R=build(A.kid+'|'+C.map(c=>key9(c[0],c[1])).sort()[0],C,W9||C[0],door,A.kid);if(RC.size>900)RC.clear();C.forEach(c=>RC.set(A.kid+'|'+key9(c[0],c[1]),R));return R}catch(e){bad('หาห้องน้ำ',e);return null}};
 const NM={show:'ฝักบัว',toil:'ชักโครก',sink:'อ่างล้างหน้า'},spot=(x,y)=>{const R=room(x,y);if(!R)return '';for(const k of ['toil','show','sink'])if(R[k][0]===x&&R[k][1]===y)return k;return 'room'};
 const live=R=>{if(R.kid==='cd')return '';const E=ES();return E&&E.liveT?E.liveT(R.kid):''};
 const here=()=>{const R=room(S.x,S.y);return R?{R,k:spot(S.x,S.y)}:null};
 const relT=c=>{const dx=c[0]-S.x,dy=c[1]-S.y;if(!dx&&!dy)return 'ตรงที่ยืน';const n=Math.max(Math.abs(dx),Math.abs(dy)),a=(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)&7;let b=-1;for(let i=0;i<8;i++)if(DX[i]===[0,1,1,1,0,-1,-1,-1][a]&&DY[i]===[-1,-1,0,1,1,1,0,-1][a])b=i;return ['ข้างหน้า','ขวาหน้า','ทางขวา','ขวาหลัง','ข้างหลัง','ซ้ายหลัง','ทางซ้าย','ซ้ายหน้า'][(b-S.f+8)&7]+' '+n+' ก้าว'};
 /* ---------- เมนูที่เปิดค้าง: หัวเมนูคือผลของขั้นที่เพิ่งทำ เลื่อนไปขั้นถัดไปที่คนจริงทำเอง ---------- */
 const shut=()=>{if(mode==='menu'){mode='play';mn=null}};
 const open=(t,it,nx,f)=>{it=it.concat([{t:'พอแค่นี้',a:'x'}]);const i=Math.max(0,it.findIndex(x=>x.a===nx));if(mode==='menu'&&mn&&mn.o&&mn.o.mw==='bath')mn.t=t;menu(t,it,{mw:'bath',i,ent:x=>{if(!x)return;if(x.a==='x'){shut();return}if(Date.now()<U.bz)return tell('ยังทำขั้นก่อนไม่เสร็จ');const q=here();if(!q){shut();return}D.act++;f(x.a)}})};
 const hold=ms=>{U.bz=Date.now()+ms};
 /* ---------- ฝักบัว ---------- */
 const PT3=['แขน','ตัว','ขา'],TMP=['','น้ำเย็น','น้ำอุ่น','น้ำร้อน'];
 const shNext=()=>U.dn&&!U.w?(U.cl?'un':'x'):!U.cl&&!U.w?'un':!U.w&&!(U.ri&&!U.fo)?'on':U.w===1?'up':U.w===3?'dn':U.w&&U.sp<3?'sp':U.w&&!U.hr?'sh':U.w&&U.fo?'ri':U.w?'off':U.wet?'dry':'un';
 const shMenu=t=>{const it=[{t:U.cl?'ใส่เสื้อผ้า':'ถอดเสื้อผ้า',a:'un'},U.w?{t:'ปิดน้ำ',a:'off'}:{t:'เปิดน้ำ',a:'on'}];if(U.w){if(U.w<3)it.push({t:'ปรับให้ร้อนขึ้น',a:'up'});if(U.w>1)it.push({t:'ปรับให้เย็นลง',a:'dn'})}it.push({t:U.sp<3?'ถูสบู่ที่'+PT3[U.sp]:'ถูสบู่ซ้ำ',a:'sp'},{t:'สระผม',a:'sh'},{t:'ล้างฟองออก',a:'ri'},{t:'เช็ดตัว',a:'dry'});open(t||'ฝักบัว '+(U.w?TMP[U.w]+'ไหลอยู่':'น้ำปิดอยู่'),it,shNext(),shDo)};
 const clWet=()=>{if(U.w&&!U.cl){U.cw=1;const X9=MW.sys.wx,B=X9&&X9.BW;if(B){B.w=100;B.on=1;B.sw=1;B.eT=Date.now()}return ' เสื้อผ้าเปียกหมดแล้ว'}return ''};
 const shDo=a=>{let t='';if(a==='un'){if(U.cl){U.cl=0;snd('mwcloth','hmbac');hold(1500);t='ใส่เสื้อผ้าแล้ว'+(U.fo?' ฟองยังติดตัวอยู่':U.wet?' ตัวยังเปียกอยู่':'')+clWet()}else{U.cl=1;snd('mwcloth','hmbac');hold(1500);t='ถอดเสื้อผ้าแล้ว'}}
  else if(a==='on'){U.w=2;U.dn=0;U.wT=Date.now();U.nS=0;U.P=here().R.show.slice();fx('mwclick',0,.5);U.wet=1;hold(700);t='เปิดน้ำแล้ว น้ำอุ่น'+clWet()}
  else if(a==='off'){U.w=0;fx('mwclick',0,.5);hold(500);t='ปิดน้ำแล้ว'+(U.fo?' ฟองยังติดตัวอยู่':'')}
  else if(a==='up'||a==='dn'){U.w=Math.max(1,Math.min(3,U.w+(a==='up'?1:-1)));fx('mwclick',0,.35);hold(300);t=TMP[U.w]+(U.w===3?' ร้อนลวกผิว':U.w===1?' เย็นจนสะดุ้ง':' กำลังดี')}
  else if(a==='sp'){if(!U.cl)t='ถอดเสื้อผ้าก่อน';else if(!U.wet)t='ตัวแห้งอยู่ สบู่ไม่ขึ้นฟอง เปิดน้ำก่อน';else{const p=PT3[U.sp%3];U.sp=Math.min(3,U.sp+1);U.fo=1;U.ri=0;snd('mwqsop','hmbas');hold(1700);t='ถูสบู่ที่'+p+'แล้ว'}}
  else if(a==='sh'){if(!U.wet)t='ผมแห้งอยู่ เปิดน้ำก่อน';else{U.hr=1;U.fo=1;U.ri=0;snd('mwqsop','hmbas');fx('mwqsop',1.1);hold(2400);t='สระผมแล้ว ฟองเต็มหัว'}}
  else if(a==='ri'){if(!U.w)t='น้ำปิดอยู่ เปิดน้ำก่อน';else if(!U.fo)t='ไม่มีฟองให้ล้าง';else{U.fo=0;U.ri=1;fx('mwpplay',0,.6);hold(2600);t='ล้างฟองออกหมดแล้ว'}}
  else if(a==='dry'){if(U.w)t='น้ำยังไหลอยู่ ปิดน้ำก่อน';else if(!U.wet)t='ตัวแห้งอยู่แล้ว';else if(U.fo)t='ฟองยังติดตัวอยู่ เปิดน้ำล้างก่อน';else{U.wet=0;snd('mwqblk','hmbac',.5);hold(2000);const n=Date.now(),L=LF();D.shw++;if(U.sp>=3&&U.ri&&n-U.ls>1800000){U.ls=n;if(L)L.add({ene:80});t='เช็ดตัวแห้งแล้ว สะอาด สดชื่นขึ้น 8'}else t='เช็ดตัวแห้งแล้ว'+(U.sp>=3&&U.ri?'':' ยังไม่ได้ถูสบู่ให้ทั่ว');U.sp=0;U.hr=0;U.ri=0;U.dn=1}}
  shMenu(t)};
 /* ---------- อ่างล้างหน้า ---------- */
 const skNext=()=>!U.tp?'on':U.ha?'ha':U.tb===1?'tb':Date.now()-U.lf>600000?'fa':'off';
 const skMenu=t=>open(t||'อ่างล้างหน้า '+(U.tp?'น้ำไหลอยู่':'ก๊อกปิดอยู่'),[U.tp?{t:'ปิดก๊อก',a:'off'}:{t:'เปิดก๊อก',a:'on'},{t:'ล้างมือ',a:'ha'},{t:'ล้างหน้า',a:'fa'},{t:U.tb===0?'บีบยาสีฟันใส่แปรง':U.tb===1?'แปรงฟัน':'บ้วนปาก',a:'tb'}],skNext(),skDo);
 const skDo=a=>{let t='';const dry=()=>'ก๊อกปิดอยู่ เปิดก๊อกก่อน';if(a==='on'){U.tp=1;U.wT=Date.now();U.nT2=0;U.P2=here().R.W.slice();fx('mwclick',0,.45);hold(400);t='เปิดก๊อกแล้ว'}else if(a==='off'){U.tp=0;fx('mwclick',0,.45);hold(300);t='ปิดก๊อกแล้ว'}
  else if(a==='ha'){if(!U.tp)t=dry();else{U.ha=0;snd('mwqsop','hmbas',.5);hold(1900);t='ล้างมือสะอาดแล้ว'}}
  else if(a==='fa'){if(!U.tp)t=dry();else{fx('mwpplay',0,.5);net('hmbas');hold(1900);const n=Date.now(),L=LF();if(n-U.lf>600000){U.lf=n;if(L)L.add({ene:20});t='ล้างหน้าแล้ว สดชื่นขึ้น 2'}else t='ล้างหน้าแล้ว'}}
  else if(a==='tb'){if(U.tb===0){U.tb=1;U.tk=0;fx('mwqblk',0,.2);hold(700);t='บีบยาสีฟันแล้ว'}else if(U.tb===1){U.tk=(U.tk|0)+1;snd('mwqbru','hmbab');hold(2600);if(U.tk>=3){U.tb=2;t='แปรงครบทุกซี่แล้ว'}else t=U.tk===1?'แปรงฟันบนแล้ว':'แปรงฟันล่างแล้ว'}else{if(!U.tp)t=dry();else{U.tb=0;fx('mwpplay',0,.45);hold(1200);t='บ้วนปากแล้ว ปากสะอาด'}}}
  skMenu(t)};
 /* ---------- ชักโครก ---------- */
 const lidOf=R=>U.lid[R.id]|0,sitT=()=>{const L=LF(),s=L&&L.L?L.L.sit:null;return s&&s.seat==='toil'?s:null};
 const toNext=R=>{const s=sitT();return s?(U.us&&!U.pa?'pa':'x'):!lidOf(R)?'up':U.us&&!U.fl?'fl':'dn'};
 const toMenu=t=>{const q=here();if(!q)return;const s=sitT(),l=lidOf(q.R),it=s?[{t:'หยิบกระดาษเช็ด',a:'pa'}]:[l?{t:'ปิดฝา',a:'dn'}:{t:'ยกฝาขึ้น',a:'up'},{t:'กดน้ำ',a:'fl'}];open(t||(s?'นั่งอยู่บนชักโครก':'ชักโครก '+(l?'ฝาเปิดอยู่ กด Z นั่ง':'ฝาปิดอยู่')),it,toNext(q.R),toDo)};
 const toDo=a=>{const R=here().R;let t='';if(a==='up'||a==='dn'){U.lid[R.id]=a==='up'?1:0;snd('mwqlid','hmbal');hold(500);t=a==='up'?'ยกฝาขึ้นแล้ว'+MW.hint('toil394','กด Z นั่ง','แตะ นั่งลง'):'ปิดฝาแล้ว'}
  else if(a==='pa'){U.pa=1;snd('mwqtpr','hmbap');hold(1500);t='เช็ดสะอาดแล้ว'}
  else if(a==='fl'){U.fl=1;U.us=0;U.pa=0;snd('mwflush','hmbaf');hold(1500);t='กดน้ำแล้ว'+(U.ha?' ไปล้างมือที่อ่าง '+relT(R.sink):'')}
  toMenu(t)};
 /* seatSystem.js ถามตอนกด Z: ยืนตรงชักโครกคืนที่นั่ง  ฝาปิดอยู่ตอบเหตุ */
 const seatQ=(x,y)=>{const R=room(x,y);return R&&R.toil[0]===x&&R.toil[1]===y&&R.toil!==R.show?{c:'toil',n:'ชักโครก',k:'to'+R.id,kid:R.kid==='cd'?'':R.kid,hs:R.kid==='cd'?'':R.kid}:null},noSit=(x,y)=>{const R=room(x,y);return R&&!lidOf(R)?'ฝาชักโครกปิดอยู่ ยกฝาก่อน':''};
 /* ---------- ปุ่ม Enter ในห้องน้ำ ---------- */
 const goTo=(R,k)=>{const c=R[k];try{goal={n:NM[k],x:c[0],y:c[1],z:(zoneAt(c[0],c[1])||{}).id};walk=true}catch(e){bad('เดินไปจุดในห้องน้ำ',e)}};
 const enter=()=>{const q=here();if(!q)return false;const m=live(q.R);if(m){tell(m);return true}if(q.k==='show')shMenu();else if(q.k==='sink')skMenu();else if(q.k==='toil')toMenu();else menu('ห้องน้ำ เดินไปที่ไหน',['show','toil','sink'].map(k=>({t:NM[k]+' '+relT(q.R[k]),a:k})).concat([{t:'อยู่ตรงนี้',a:'x'}]),{mw:'bath',ent:x=>{if(!x)return;shut();if(x.a!=='x')goTo(q.R,x.a)}});return true};
 const key=a=>{try{if(a!=='enter'&&a!=='talk'||!MW.inMw)return false;const L=LF();if(L&&L.L&&L.L.sit)return false;const q=here();if(!q)return false;return enter()}catch(e){bad('Enter ในห้องน้ำ',e);return false}};
 const ctx=add=>{try{const q=here();if(!q)return;const L=LF();if(L&&L.L&&L.L.sit)return;add(q.k==='room'?'ของในห้องน้ำ':'ใช้'+NM[q.k],()=>enter(),'mwba394')}catch(e){bad('ปุ่มห้องน้ำบนโทรศัพท์',e)}};
 const where=(x,y)=>{if(x!==S.x||y!==S.y)return '';const k=spot(x,y);return k&&k!=='room'?'อยู่ที่'+NM[k]+' ในห้องน้ำ':''};
 /* เดินถึงจุดไหนบอกชื่อจุด เข้าห้องครั้งแรกบอกของทั้งห้อง ออกทั้งที่ลืมอะไรก็เตือน */
 const walkS=()=>{try{if(!MW.inMw)return;const c=S.x+','+S.y;if(c===U.at)return;U.at=c;const R=room(S.x,S.y),o=U.R;U.R=R;if(R!==o){if(o){const f=[];if(U.w)f.push('ฝักบัวยังเปิดอยู่');if(U.tp)f.push('ก๊อกน้ำยังเปิดอยู่');if(U.us&&!U.fl)f.push('ยังไม่ได้กดน้ำ');if(U.fo)f.push('ฟองยังติดตัวอยู่');if(U.cl&&!R){U.cl=0;f.push('นุ่งผ้าแล้วออกมา');snd('mwcloth','hmbac')}if(f.length&&!R)tell(f.join(' '))}if(R&&!o){want();tell('ห้องน้ำ '+['show','toil','sink'].map(k=>NM[k]+relT(R[k])).join(' '),0);return}}const k=spot(S.x,S.y);if(k&&k!=='room')tell(NM[k],0)}catch(e){bad('เดินในห้องน้ำ',e)}};
 /* ---------- ลูปน้ำและเวลานั่ง ---------- */
 const SND=['mwqsop','mwqbru','mwqlid','mwqtpr','mwpplay','mwshwr','mwtap','mwflush','mwcloth','mwclick','mwqblk'],want=()=>{try{const A=window.__AUDIO,G=AUS().GRP9,L=[];SND.forEach(g=>{if(G[g])for(let i=1;i<=G[g][0];i++)L.push('r_'+g+'_'+i)});if(A&&A.knWant)A.knWant(L,1)}catch(e){}},sndNeed=()=>MW.inMw&&(U.R||U.w||U.tp)?SND:[];
 const flow=(id,on,P,f,g=0)=>{try{const p=on&&P&&MW.inMw&&HOOK.spAt?HOOK.spAt(P[0],P[1],16):null;HOOK.bedSet(id,p&&p.g>0?f:null,p?p.g*g:0,p?p.pan:0,20000,1,.25)}catch(e){}};
 const nearP=P=>P&&Math.max(Math.abs(P[0]-S.x),Math.abs(P[1]-S.y))<=2;
 const tick=now=>{if(now-U.nT<200)return;U.nT=now;walkS();const k=(U.w?1:0)+(U.tp?2:0);if(k||U.on){flow('mwbs',U.w,U.P,'r_mwshwr_1',.55);flow('mwbt',U.tp,U.P2,'r_mwtap_1',.4);U.on=k}
  if(U.w&&nearP(U.P)&&now-(U.nS||0)>7800){U.nS=now;net('hmbaw')}if(U.tp&&nearP(U.P2)&&now-(U.nT2||0)>6000){U.nT2=now;net('hmbat')}
  if(k&&now-U.wT>600000){U.w=0;U.tp=0;tell('ปิดน้ำที่ลืมไว้แล้ว',0)}
  const s=sitT();if(s&&!U.us&&now-s.t0>5000){U.us=1;U.ha=1;U.fl=0;U.pa=0;tell('เสร็จธุระแล้ว'+MW.hint('tpa394','Enter หยิบกระดาษ','แตะ หยิบกระดาษ'))}};
 const off=()=>{U.w=0;U.tp=0;flow('mwbs',0);flow('mwbt',0);U.on=0;U.R=null;U.at='';U.cl=0;U.fo=0;U.wet=0;U.us=0;U.sp=0;U.hr=0;U.ri=0;U.tb=0;U.dn=0};
 const CODES=['hmbac','hmbas','hmbab','hmbal','hmbap','hmbaf','hmbaw','hmbat'];
 const put=()=>{let f=0;const A9=HOOK.stepAu=Array.isArray(HOOK.stepAu)?HOOK.stepAu:[];if(!A9.includes(walkS)){A9.push(walkS);f++}const Q=MW.SNDQ=Array.isArray(MW.SNDQ)?MW.SNDQ:[];if(!Q.includes(sndNeed)){Q.push(sndNeed);f++}return f},ok=()=>Array.isArray(HOOK.stepAu)&&HOOK.stepAu.includes(walkS)&&Array.isArray(MW.SNDQ)&&MW.SNDQ.includes(sndNeed);
 const ALLT=()=>Object.values(NM).concat(PT3,TMP.slice(1),['ปรับให้ร้อนขึ้น','ล้างฟองออก','บีบยาสีฟันใส่แปรง','หยิบกระดาษเช็ด','ฝาชักโครกปิดอยู่ ยกฝาก่อน']);
 const selfT=()=>{const F=[],A=AUS(),E=ES();if(A&&A.GRP9)SND.forEach(g=>{if(!A.GRP9[g])F.push('ไม่มีชุดเสียง '+g)});if(E&&E.AC)CODES.forEach(c=>{if(!E.AC[c])F.push('ไม่มีรหัสเสียง '+c)});let n=0;if(MW.inMw)/* ห้องน้ำหาได้เฉพาะตอนอยู่โลกปัจจุบัน (B394-05) */for(const w of W)if(w.npc==='mwew'&&w.kid){const R=room(w.x,w.y);if(!R||[R.show,R.sink,R.toil].some(c=>!c||!DS.walkAt(c[0],c[1]))||new Set([R.show,R.toil,R.sink].map(c=>c.join())).size<3){F.push('ห้องน้ำจัดจุดไม่ครบ '+w.kid);break}if(++n>40)break}ALLT().forEach(t=>{if(MW.txtBad(t))F.push('ข้อความเสีย '+t)});return F};
 MW.reg('bath',{D,U,room,spot,here,enter,key,ctx,where,seatQ,noSit,toMenu,shMenu,skMenu,walkS,sndNeed,SND,CODES,put,ok,off,selfT,ALLT,NM,relT,
  init:()=>{put()},start:()=>{put()},leave:()=>{off();RC.clear()},tick:now=>{if(MW.inMw)tick(now)},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ห้องน้ำ: '+w))}catch(e){is.push('โลกปัจจุบัน ห้องน้ำ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 put();
 const R=(id,w,f,fix,o)=>MW.rule(id,w,f,fix,Object.assign({sys:'bath'},o||{}));
 R('ba_api','ตัวบอกจุดในห้องน้ำและเสียงที่ต้องใช้ลงทะเบียนครบ',()=>ok(),()=>{put()},{g:1500});
 R('ba_st','สถานะอาบน้ำถูกรูป น้ำที่เปิดมีตำแหน่ง และไม่มีน้ำไหลตอนอยู่นอกโลกปัจจุบัน',()=>U.w>=0&&U.w<=3&&U.sp>=0&&U.sp<=3&&U.tb>=0&&U.tb<=2&&(!U.w||!!U.P)&&(!U.tp||!!U.P2)&&(MW.inMw||!U.w&&!U.tp),()=>{off()},{g:2000});
 R('ba_self','ห้องน้ำทุกห้องจัดจุดครบสามจุด เดินถึง และเสียงครบ',()=>!selfT().length,null,{s:1});
 R('ba_err','ระบบห้องน้ำไม่ผิดพลาดซ้ำ',()=>D.err<20,()=>{D.err=0;off();put()});
})()}catch(e){console.error('R394 bath',e);try{bugLog('รอบ 394','ห้องน้ำตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('bath','ตั้งไฟล์',e)}catch(x){}}
