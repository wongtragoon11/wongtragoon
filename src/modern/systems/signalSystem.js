/* ===== รอบ 378 ไฟล์ src/modern/systems/signalSystem.js ไฟแดง เสียงทางข้าม และป้ายรถเมล์ของเมืองที่มีถนน 8 ช่องทาง (งาน ฉ ของเมืองหลวง)
   คำสั่งผู้บงการ 1 ม.ค. 2570 15:15: ถนน 8 ช่องทาง ไฟแดงมีเสียง รถหนาแน่นทุกย่าน รถเมล์ในเมือง
   ไฟทุกดวงคิดจากเวลาเซิร์ฟเวอร์ (sgB sgW ของ citySystem.js) ทุกเครื่องเห็นและได้ยินตรงกัน ไม่ส่งข้อมูลออนไลน์เพิ่ม รถในจราจรใช้ไฟดวงเดียวกัน (trafficSystem.js)
   1 เสียงทางข้าม: เสาที่ขอบทางสองฝั่งและบนเกาะกลาง ไฟคนแดงดังต่ำช้าๆ 2 วินาทีครั้ง ไฟคนเขียวดังสูงวินาทีละ 2 ครั้ง เหลือ 5 วินาทีถี่เป็น 4 ครั้ง ดังเบาตามระยะ
   2 คนเดิน: มายืนที่ปากทางข้ามเกมบอกไฟครั้งเดียว เขียวเมื่อไรบอกทันที อยู่กลางถนนแล้วไฟใกล้หมดเตือน เดินอัตโนมัติรอไฟเองแล้วข้ามเอง
   3 คนขับรถและมอเตอร์ไซค์: บอกไฟแดงข้างหน้ากี่ก้าว เขียวแล้วบอก ขับอัตโนมัติหยุดหลังเส้นเอง
   4 ป้ายรถเมล์: จุดบนทางเท้า กด Enter ฟังว่ารถเมล์คันต่อไปอยู่ไกลแค่ไหน รถเมล์เข้าป้ายแล้วบอก ประตูเปิดอยู่กด Enter ขึ้นนั่งได้ (ไม่คิดเงิน ราคาต้องรอผู้บงการสั่ง)
   5 นั่งรถเมล์: คันจริงในจราจร ตัวเราไปกับรถ บอกป้ายหน้าทุกป้าย กด Enter ขอลง ถึงป้ายแล้วลงที่ทางเท้า ข้ามผืนได้ รถหายกลางทางหรือสุดสายลงที่ทางเท้าใกล้สุดเสมอ
   ห้าม: ตั้งไฟจากเวลาในเครื่อง / เล่นเสียงเองนอก HOOK.sndAt / ทำงานในเมืองที่ไม่มีถนน 8 ช่องทาง (G.cap ว่าง) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const CY=()=>MW.sys.city,TF=()=>MW.sys.traffic,DS=()=>MW.sys.dist,CS=()=>MW.sys.car,BK=()=>MW.sys.bike;
 const SG={err:0,bp:0,say:0,run:0,hold:0,z:'',bsN:0,hear:null,nowF:null};
 const bad=(w,e)=>{SG.err++;MW.er('sgnl',w,e)},srv=()=>{if(SG.nowF)return SG.nowF();try{return MW.sys.time.sNow()}catch(e){return Date.now()}};
 /* เสียงเสาสัญญาณ [ชุดเสียง ความดัง] เสียงติ๊ดบันทึกจริงที่เกมมีอยู่แล้ว ต่ำคือห้ามข้าม สูงคือข้ามได้ */
 const BP={r:['r_mwbeep_1',.5],w:['r_mwbeep_2',.55]},RNG=34,STEP=.14;
 const gOf=()=>{try{const D=DS(),z=MW.zone(S.x,S.y),id=z?z.id:'',V=id&&id!=='mw1'&&D&&D.cvOf?D.cvOf(id):null,G=V?CY().rgZ(id):null;return G&&G.cap?{G,V,id}:null}catch(e){return null}};/* เขตตามตำแหน่งที่หูอยู่ (ส่องกล้องดูเพื่อนได้ยินไฟของที่นั่น) */
 const loc=(q,x,y)=>[x-q.V.X0,y-q.V.Y0];
 const riding=()=>{try{if(BU.on)return 3;const C=CS();if(C&&((C.C&&C.C.on)||(C.RD&&C.RD.on)))return 1;const B=BK();return B&&B.B&&B.B.on?2:0}catch(e){return 0}};
 const indoor=()=>{try{return !!MW.sys.world.indoorNow()}catch(e){return false}};
 const pDist=(g,l,t)=>Math.min(...g.pl.map(p=>Math.hypot(p[0]-l,p[1]-t))),nrP=(g,l,t)=>g.pl.reduce((a,p)=>Math.hypot(p[0]-l,p[1]-t)<Math.hypot(a[0]-l,a[1]-t)?p:a);
 /* ---------- ทางข้ามที่ยืนอยู่: on ยืนบนผิวถนนของทางข้าม  kb ยืนที่ปากทางข้ามหรือบนเกาะกลาง ---------- */
 const atX=(q,l,t)=>{for(const g of q.G.XG){const a=g.hz?l:t,b=g.hz?t:l;if(a<g.c0-2||a>g.c1+2||b<g.b0-4||b>g.b1+4)continue;const md=g.md&&b>=g.md[0]&&b<=g.md[1];const on=b>=g.b0&&b<=g.b1&&!md;if(on&&(a<g.c0||a>g.c1))continue;return {g,on,kb:!on,a,b}}return null};
 /* เวลาที่ต้องใช้ข้ามจากฝั่งหนึ่งไปอีกฝั่ง (วินาที เดินอัตโนมัติก้าวละ 0.14 วินาที) */
 const need=g=>(g.b1-g.b0+1)*STEP+1,okGo=(g,ms)=>{const s=CY().sgW(g.sig,ms);return s.w&&s.left>=1};
 const waitS=(g,ms)=>{for(let k=0;k<=110;k++)if(okGo(g,ms+k*1000))return k;return 0};
 const sec=n=>Math.max(1,Math.round(n))+' วินาที';
 const walkTxt=(g,ms)=>{const s=CY().sgW(g.sig,ms);return s.w?'ไฟเขียว ข้ามได้ เหลือ '+sec(s.left):'ไฟแดง รอ '+sec(waitS(g,ms))};
 /* ข้อความของปุ่มฟังรถ T ที่ทางข้ามมีไฟ ว่าง = ไม่ได้ยืนที่ทางข้ามมีไฟ */
 const txtAt=(x,y)=>{try{const q=gOf();if(!q)return null;const p=loc(q,x,y),o=atX(q,p[0],p[1]);return o?{ok:okGo(o.g,srv()),t:walkTxt(o.g,srv())}:null}catch(e){bad('อ่านไฟทางข้าม',e);return null}};
 /* เดินอัตโนมัติจะก้าวลงทางข้ามที่ไฟยังแดงหรือเหลือเวลาไม่พอ คืนวินาทีที่ต้องรอ 0 = ก้าวได้ */
 const walkHold=(nx,ny,fx,fy)=>{try{const q=gOf();if(!q)return 0;const a=loc(q,nx,ny),b=loc(q,fx,fy);const o=atX(q,a[0],a[1]);if(!o||!o.on)return 0;const f=atX(q,b[0],b[1]);if(f&&f.on)return 0;const ms=srv();if(okGo(o.g,ms))return 0;SG.hold++;return Math.max(1,waitS(o.g,ms))}catch(e){bad('รอไฟข้ามถนน',e);return 0}};
 /* ---------- ไฟของรถ: ไฟดวงถัดไปข้างหน้าในช่องทางที่รถอยู่ (หันตามช่องทางเท่านั้น) fr ระยะหน้ารถจากที่นั่ง ---------- */
 const redAt=(x,y,h,fr,max)=>{try{const q=gOf();if(!q||h%2)return null;const p=loc(q,x,y),dx=h===2?1:h===6?-1:0,dy=h===0?-1:h===4?1:0;let best=null;for(const id of q.G.lanesAtL(p[0],p[1])){const L=q.G.lane[id];if(L.dx!==dx||L.dy!==dy)continue;const s=q.G.sAt(L,p[0],p[1])+(fr||0);for(const k of L.sg){if(!k.J)continue;const d=k.s-s;if(d<-1||d>(max||60)||(best&&best.d<=d))continue;best={d,k}}}
   if(!best)return null;const c=CY().sgB(best.k,srv());return {d:Math.max(0,best.d),c:c.c,left:c.left,k:best.k.g+'/'+(best.k.ph||0)}}catch(e){bad('ไฟข้างหน้ารถ',e);return null}};
 /* ---------- เสียงเสา: ทางข้ามใกล้สุด 2 เส้น เสาที่ใกล้ตัวสุดของแต่ละเส้น ---------- */
 const LB=new Map();
 const beep=(q,l,t)=>{const ms=srv(),L=q.G.XG.map(g=>({g,d:pDist(g,l,t)})).filter(o=>o.d<=RNG).sort((a,b)=>a.d-b.d).slice(0,2);for(const o of L){const s=CY().sgW(o.g.sig,ms),cad=s.w?(s.left<=5?250:500):2000,k=(s.w?'w':'r')+Math.floor(ms/cad);if(LB.get(o.g.id)===k)continue;LB.set(o.g.id,k);const p=nrP(o.g,l,t),f=BP[s.w?'w':'r'];
   if(SG.hear)SG.hear.push([Date.now(),o.g.id,s.w?'w':'r',Math.round(o.d),cad]);if(HOOK.sndAt(f[0],q.V.X0+p[0],q.V.Y0+p[1],RNG,f[1]))SG.bp++}if(LB.size>60)LB.clear()};
 /* ---------- คนเดิน ---------- */
 const PW={id:'',w:-1,warn:0,t:0};
 const ped=(q,l,t,now)=>{const o=atX(q,l,t);if(!o){if(PW.id&&now-PW.t>6000){PW.id='';PW.w=-1}return}const ms=srv(),s=CY().sgW(o.g.sig,ms),w=okGo(o.g,ms)?1:0,nw=PW.id!==o.g.id;PW.t=now;
   if(nw){PW.id=o.g.id;PW.w=w;PW.warn=0;if(o.kb&&!walk){MW.tell('ทางม้าลาย '+walkTxt(o.g,ms));SG.say++}return}
   if(w!==PW.w){PW.w=w;PW.warn=0;if(w&&o.kb&&!walk){MW.tell('ไฟเขียว ข้ามได้ '+sec(s.left),1);SG.say++}}
   if(o.on&&!PW.warn&&(!s.w||s.left<=4)){PW.warn=1;MW.tell(s.w?'ไฟใกล้หมด รีบข้าม':'ไฟคนข้ามแดงแล้ว รีบขึ้นทางเท้า',1);SG.say++}if(o.kb)PW.warn=0};
 /* ---------- คนขับ ---------- */
 const DR={k:'',red:0,d:-1,x:0,c:''};
 const drv=(now,m)=>{const C=CS(),B=BK(),car=m===1;if(car&&!(C.C&&C.C.on)){DR.k='';return}/* ผู้โดยสารไม่ต้องฟังไฟ */const h=car?C.C.h:B.B.dir,v=car?C.C.v:B.B.mv||B.B.auto?4:0,fr=car?C.TY().fr:1,a=redAt(S.x,S.y,h,fr,60);
   if(!a){if(DR.red&&DR.c==='r'&&DR.d>=0&&DR.d<8&&v>1){SG.run++;MW.tell('ฝ่าไฟแดง ระวังรถ',1);SG.say++}DR.k='';DR.red=0;DR.d=-1;DR.c='';return}
   if(a.k!==DR.k){DR.k=a.k;DR.red=0}const r=a.c==='r'||a.c==='y'&&a.d>v*v/6;
   if(r&&!DR.red&&a.d<=50){DR.red=1;MW.tell('ไฟแดงข้างหน้า '+Math.max(1,Math.round(a.d))+' ก้าว รอ '+sec(a.left+(a.c==='y'?45:0)),1);SG.say++}
   else if(DR.red&&a.c==='g'){DR.red=0;MW.tell('ไฟเขียว ไปได้',1);SG.say++}DR.d=a.d;DR.c=a.c};
 /* ---------- ป้ายรถเมล์ ---------- */
 const BN='mwbus',stops=q=>Object.values(q.G.bs||{});
 const stopPut=q=>{let f=0;const id=q.id,V=q.V,T=V.T;for(const b of stops(q)){const nm=b.n;if(W.some(w=>w&&w.npc===BN&&w.bs===b.id&&w.z===id))continue;const hz=!!q.G.lane[b.ln].dx;let p=null;for(let k=0;k<=12&&!p;k++)for(const e of k?[k,-k]:[0]){const l=b.l+(hz?e:0),t=b.t+(hz?0:e);if(V.tileL(l,t)===T.SIDE&&!W.some(w=>w&&w.x===V.X0+l&&w.y===V.Y0+t)){p=[l,t];break}}if(!p)continue;W.push({z:id,n:nm,x:V.X0+p[0],y:V.Y0+p[1],mw:1,npc:BN,fk:1,obj:1,bs:b.id,bln:b.ln});f++}if(f)SG.bsN+=f;return f};
 const stopOk=q=>stops(q).every(b=>W.filter(w=>w&&w.npc===BN&&w.bs===b.id&&w.z===q.id).length===1);
 const busNext=(ln,s)=>{try{const A=(TF().LS().by[ln]||[]).filter(u=>u.P.stop&&!u.gone&&u.s<=s+3&&!((u.bs||{})['b'+ln]===2||(u.bs||{})['b'+ln]===0)).sort((a,b)=>b.s-a.s);return A[0]||null}catch(e){return null}};
 const open=w=>{try{const q=gOf();if(!q||!w){MW.tell('ป้ายนี้ยังไม่มีรถเมล์',1);return}const b=(q.G.bs||{})[w.bln];if(!b){MW.tell('ป้ายนี้ยังไม่มีรถเมล์',1);return}const u=busNext(w.bln,b.s);if(u&&u.bsT&&u.bdo)return board(u,b);MW.tell(!u?'ยังไม่มีรถเมล์มา รออีกสักครู่':u.bsT?u.P.th+'จอดที่ป้ายแล้ว ประตูกำลังเปิด':u.P.th+'กำลังมา อีก '+Math.max(1,Math.round(b.s-u.s))+' ก้าว',1)}catch(e){bad('ป้ายรถเมล์',e)}};
 const HND={[BN]:open},DO={[BN]:'ดูรถเมล์คันต่อไป หรือขึ้นรถที่จอดอยู่'};
 const BW={id:'',t:0};const busTick=(q,now)=>{const w=W.find(w=>w&&w.npc===BN&&w.z===q.id&&Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y))<=8);if(!w)return;const b=(q.G.bs||{})[w.bln];if(!b)return;const u=busNext(w.bln,b.s);if(u&&u.bsT&&u.bdo&&u.id!==BW.id){BW.id=u.id;MW.tell(u.P.th+'จอดที่ป้าย'+MW.hint('busup','กด Enter ที่ป้ายเพื่อขึ้น','แตะปุ่ม โต้ตอบ ที่ป้ายเพื่อขึ้น'));SG.say++}};
 /* ---------- นั่งรถเมล์ ---------- */
 const BU={on:0,id:'',u:null,x:0,y:0,off:0,k:'',ann:'',miss:0,n:0,sT:0};const onBus=()=>!!BU.on;
 const mapAt=(x,y)=>{const z=MW.zone(x,y);if(!z)return null;const V=z.id==='mw1'?MW.sys.world:DS().cvOf(z.id);if(!V)return null;const p=V.loc(x,y);return p?{k:V.tileL(p[0],p[1]),T:MW.sys.world.T,z:z.id}:null};
 /* ช่องทางเท้าข้างประตูรถ (ซ้ายมือของรถ) ไม่มีค้นรอบตัวรถ ไม่เจอเลยยืนที่เดิม */
 const kerbAt=(u,x,y)=>{const ok=(a,b)=>{const q=mapAt(a,b);return !!q&&(q.k===q.T.SIDE||q.k===q.T.PLAZA||q.k===q.T.PATH)&&!W.some(w=>w&&w.x===a&&w.y===b)},hx=u?Math.round(u.hx):0,hy=u?Math.round(u.hy):0;if(hx||hy)for(let k=1;k<=22;k++)for(const e of [0,2,-2,4,-4]){const a=x+hy*k+hx*e,b=y-hx*k+hy*e;if(ok(a,b))return [a,b]}for(let r=1;r<=30;r++)for(let k=-r;k<=r;k++)for(const q of [[k,-r],[k,r],[-r,k],[r,k]])if(ok(x+q[0],y+q[1]))return [x+q[0],y+q[1]];return [x,y]};
 const goTo=(x,y,f)=>{posAllow();S.x=x;S.y=y;if(f>=0)S.f=f;posNote();BU.x=x;BU.y=y};
 const alight=why=>{try{const u=BU.u,p=kerbAt(u,BU.x,BU.y);BU.on=0;if(u)u.rider=0;BU.u=null;BU.off=0;goTo(p[0],p[1]);BU.n++;try{MW.sys.audio.fx('mwgetup')}catch(e){}MW.tell(why,1);return true}catch(e){BU.on=0;bad('ลงรถเมล์',e);return false}};
 const board=(u,b)=>{try{if(BU.on)return false;const m=riding(),P9=MW.sys.phone,L9=MW.sys.life,bz=L9&&L9.busy?L9.busy():'';if(m){MW.tell('ลงจากรถก่อนจึงขึ้นรถเมล์ได้',1);return false}if(P9&&P9.rideBusy&&P9.rideBusy()){MW.tell('เรียกรถไว้อยู่ ยกเลิกก่อนจึงขึ้นรถเมล์ได้',1);return false}if(bz){MW.tell(bz+' ลุกก่อนจึงขึ้นรถเมล์ได้',1);return false}
   walk=false;goal=null;Object.assign(BU,{on:1,id:u.id,u,off:0,k:b.id+'@'+u.bsT,ann:'',miss:0,sT:0});u.rider=1;goTo(Math.round(u.x),Math.round(u.y),u.hx>.5?2:u.hx<-.5?6:u.hy>0?4:0);try{MW.sys.audio.fx('mwgetup')}catch(e){}MW.tell('ขึ้น'+u.P.th+'แล้ว '+b.n.replace(/^.*ขาไปทาง/,'ไปทาง')+MW.hint('busoff','กด Enter ขอลงป้ายหน้า','แตะปุ่ม โต้ตอบ ขอลงป้ายหน้า'),1);return true}catch(e){bad('ขึ้นรถเมล์',e);return false}};
 const ahead=u=>{const b=TF().bsOf(u.ln);return b&&b.s>u.s-4?b:null};
 const rideT=now=>{const V=TF().LS().V,u=BU.u&&V.includes(BU.u)&&!BU.u.gone?BU.u:V.find(v=>v.id===BU.id&&!v.gone);
   if(Math.max(Math.abs(S.x-BU.x),Math.abs(S.y-BU.y))>3){BU.on=0;BU.off=0;if(u)u.rider=0;BU.u=null;return}/* ถูกพาไปที่อื่น (หมดสติ วาร์ป) ไม่ดึงกลับ */
   if(!u){if(!BU.miss)BU.miss=now;if(now-BU.miss>2500)alight('รถเมล์คันนี้หมดระยะแล้ว คุณลงที่ทางเท้าใกล้สุด');return}
   BU.miss=0;BU.u=u;u.rider=1;u.bs=u.bs||{};if(walk){walk=false;goal=null;if(now-BU.sT>3000){BU.sT=now;MW.tell('คุณนั่งรถเมล์อยู่ กด Enter ขอลงก่อน')}}
   const b=ahead(u);if(b&&u.bs[b.id]!==1&&u.bs[b.id]!==2)u.bs[b.id]=1;/* มีคนนั่งอยู่ จอดทุกป้าย */
   const x=Math.round(u.x),y=Math.round(u.y),q=mapAt(x,y);if(!q){alight('สุดสายแล้ว คุณลงที่ทางเท้าใกล้สุด');return}if(x!==S.x||y!==S.y)goTo(x,y,u.hx>.5?2:u.hx<-.5?6:u.hy>0?4:0);
   if(u.bsT&&u.bdo&&b){const k=b.id+'@'+u.bsT;if(BU.k!==k){BU.k=k;u.bsD=Math.max(u.bsD||0,12000);if(BU.off){alight('ลงแล้ว '+b.n);return}MW.tell('ถึง'+b.n+' กด Enter ลง',1);SG.say++}return}
   if(b&&!u.bsT&&b.s-u.s<130&&b.s-u.s>6&&BU.ann!==b.id+q.z){BU.ann=b.id+q.z;MW.tell('ป้ายหน้า '+b.n+(BU.off?' จะลงป้ายนี้':''));SG.say++}};
 const MV={fwd:1,back:1,left:1,right:1,go:1};
 const key=a=>{try{if(!BU.on)return false;if(a==='enter'||a==='esc'){const u=BU.u,b=u&&ahead(u);if(u&&u.bsT&&u.bdo&&b){alight('ลงแล้ว '+b.n);return true}BU.off=BU.off?0:1;MW.tell(BU.off?'ขอลงแล้ว '+(b?b.n+' อีก '+Math.max(1,Math.round(b.s-u.s))+' ก้าว':'รถจะจอดป้ายหน้า'):'ไม่ลงแล้ว นั่งต่อ',1);return true}
   if(MV[a]){const now=Date.now();if(now-BU.sT>2500){BU.sT=now;MW.tell('คุณนั่งรถเมล์อยู่ กด Enter ขอลง',1)}return true}return false}catch(e){bad('ปุ่มบนรถเมล์',e);return false}};
 let zT=0,bT=0;
 const tick=now=>{try{if(BU.on){PW.id='';DR.k='';rideT(now);return}const q=gOf();SG.z=q?q.id:'';if(!EAR.on)ear();if(!q){PW.id='';DR.k='';return}if(now-zT>2000){zT=now;stopPut(q)}const m=riding(),p=loc(q,S.x,S.y);if(m){PW.id='';drv(now,m);return}DR.k='';if(indoor())return;ped(q,p[0],p[1],now);if(now-bT>1000){bT=now;busTick(q,now)}}catch(e){bad('ลูปไฟแดง',e)}};
 const ear=()=>{try{if(riding()||indoor())return;const q=gOf();if(!q)return;const p=loc(q,S.x,S.y);beep(q,p[0],p[1])}catch(e){bad('เสียงทางข้าม',e)}};
 const want=()=>{try{const U=window.__AUDIO;if(U&&U.knWant)U.knWant([BP.r[0],BP.w[0]])}catch(e){}};
 /* ---------- ทดสอบตัวเอง ---------- */
 const selfT=()=>{const o=[],T=(c,w)=>{if(!c)o.push(w)};try{const C=CY(),N=Date.now();
   for(const x of [{g:0,ph:0},{g:3,ph:1},{g:41,mid:1},{g:42,mid:1,hw:1}]){let w=0,bad9=0,g=0,y=0;const P=C.sgP(x);for(let k=0;k<P;k++){const ms=N+k*1000,a=C.sgB(x,ms),b=C.sgW(x,ms);if(!(a.left>0)||!(b.left>0))bad9++;if(b.w&&a.c!=='r')bad9++;if(b.w)w++;if(a.c==='g')g++;if(a.c==='y')y++;
      /* คนเริ่มข้ามได้ถึงวินาทีสุดท้าย ต้องข้ามถนน 32 ก้าวพ้นก่อนรถได้ไฟเขียว */if(b.w)for(let j=0;j<=5;j++)if(C.sgB(x,ms+j*1000).c==='g')bad9++}
     T(!bad9,'ไฟรถกับไฟคนข้ามเขียวพร้อมกันหรือเวลาไม่พอข้าม');T(w>=12,'ไฟคนข้ามเขียวสั้นเกินไป');T(g>=30&&y===3,'ไฟรถเขียวสั้นเกินไปหรือไม่มีไฟเหลือง')}
   for(let k=0;k<C.SGB;k++)T(!(C.sgB({g:5,ph:0},N+k*1000).c!=='r'&&C.sgB({g:5,ph:1},N+k*1000).c!=='r'),'สี่แยกเขียวพร้อมกันสองทิศ');T(!MW.txtBad('ไฟแดงข้างหน้า'),'ข้อความเสีย')}catch(e){o.push('ตัวตรวจไฟแดงพัง '+e.message)}return o};
 MW.reg('sgnl',{SG,BP,RNG,gOf,atX,txtAt,walkHold,redAt,walkTxt,waitS,need,beep,ped,drv,PW,DR,BU,onBus,board,alight,rideT,key,kerbAt,stops,stopPut,stopOk,busNext,open,HND,DO,selfT,tick,ear,
  init:()=>{MW.npcPut(HND,DO)},start:()=>{want()},enter:()=>{want()},zchg:()=>{PW.id='';DR.k='';LB.clear();zT=0;want()},leave:()=>{if(BU.on){BU.on=0;if(BU.u)BU.u.rider=0;BU.u=null}PW.id='';DR.k='';LB.clear()},dgh:is=>{selfT().slice(0,3).forEach(w=>is.push('ไฟแดง: '+w))}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'sgnl'},o||{}));
 R('sg_self','ไฟรถกับไฟคนข้ามไม่เขียวพร้อมกัน สี่แยกไม่เขียวสองทิศ คนข้ามพ้นทันเวลา',()=>selfT().length===0,null,{s:1});
 R('sg_npc','ป้ายรถเมล์กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R('sg_stop','ป้ายรถเมล์อยู่ครบทุกป้ายของเขตที่ยืนอยู่ ไม่ซ้ำ',()=>{const q=gOf();return !q||stopOk(q)},()=>{const q=gOf();if(!q)return;const s=new Set();for(let i=W.length-1;i>=0;i--){const w=W[i];if(w&&w.npc===BN){const k=w.z+w.bs;if(s.has(k))W.splice(i,1);else s.add(k)}}stopPut(q)},{g:4000});
 R('sg_bus','นั่งรถเมล์อยู่ ตัวเราอยู่ที่ตัวรถ รถคันนั้นยังวิ่งอยู่',()=>!BU.on||!!BU.u&&TF().LS().V.includes(BU.u)||BU.miss>0&&Date.now()-BU.miss<5000,()=>{alight('รถเมล์คันนี้หมดระยะแล้ว คุณลงที่ทางเท้าใกล้สุด')},{g:4000});
 R('sg_beep','ยืนใกล้ทางข้ามมีไฟ เสียงเสาต้องเดินอยู่',()=>{const q=gOf();if(!q||riding()||indoor()||document.hidden)return true;const p=loc(q,S.x,S.y);return !q.G.XG.some(g=>pDist(g,p[0],p[1])<RNG-2)||LB.size>0},()=>{LB.clear();want()},{g:5000});
})()}catch(e){console.error('R378 sgnl',e);try{bugLog('รอบ 378','ไฟแดงตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('sgnl','ตั้งไฟล์',e)}catch(x){}}
