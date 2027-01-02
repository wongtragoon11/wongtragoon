/* ===== รอบ 388 ไฟล์ src/modern/systems/rideSystem.js รถรับส่งของเมือง รถเมล์ แท็กซี่ และสะพานลอย (งาน 43)
   ผู้บงการสั่ง 1 ม.ค. 2570 23:49: รถรับส่งต้องมารับจริง มาจอด เราขึ้นไป เดินไปนั่งตรงเบาะ แล้วรถค่อยๆ ออกตัว ไปส่งที่ป้ายต่างๆ ห้ามกดปุ๊บแล้ววาร์ป
   รถทุกคันเป็นคันจริงในจราจร (trafficSystem.js svcPut planTo navS) ติดไฟแดง ตามคันหน้า ข้ามผืนต่อเนื่อง ตัวเราอยู่ที่ตัวรถตลอดทาง ไม่มีการย้ายตัวไปปลายทาง
   1 รถเมล์: ป้ายบนถนนใหญ่ (mwbus) ศาลาของย่านและสถานีขนส่ง (mwpbs) กด Enter = รอรถ คันถัดไปจอดรับที่ป้ายนั้น ไม่มีรถใกล้ รถเมล์คันใหม่เข้ามาจากต้นถนน
     จอดแล้วกด Enter เดินไปที่ประตู ขึ้นแล้วยืนที่ประตู ลูกศรขึ้นลงเดินตามทางเดินในรถ ซ้ายขวานั่งเบาะฝั่งนั้น Enter นั่งเบาะว่างใกล้สุด ไม่กดอะไรตัวละครเดินไปนั่งเอง
     รถรอจนนั่งหรือครบ 20 วินาทีแล้วออก นั่งอยู่กด Enter ขอลง ถึงป้ายตัวละครลุกเดินมาที่ประตูแล้วลง จ่ายตอนลงตามระยะที่นั่งจริงทุกป้าย (ผู้บงการสั่ง 2 ม.ค. 2570 00:24 รถเมล์และแท็กซี่แล้วแต่ระยะทาง) เริ่ม 8 บาท
   2 แท็กซี่ (mwptx): เลือกที่หมายแล้วคันจริงขับมาจอด ขึ้นนั่งเบาะหลัง วิ่งตามถนนจริง ถึงแล้วค่อยจ่าย สูตรราคาเดิม (fare ใน capitalPlaceSystem.js) กด Enter ฟังระยะที่เหลือ กด Esc สองครั้งลงกลางทาง จ่ายตามระยะ
   3 สะพานลอย (mwpov): ขึ้นบันได ข้าม ลง ทีละก้าวมีเสียงเท้า เดินเองหรือให้เดินเองก็ได้ รถข้างล่างไม่นับว่าเป็นคนบนถนน
   ทุกคนใกล้เคียงได้ยินตรงกัน (กฎเหล็กข้อ 45): รหัสการกระทำ rdb รอรถเมล์ rdt รอแท็กซี่ rdg ขึ้นรถแล้ว rdl รถเมล์ออก rdo ลงจากแท็กซี่ rdv อยู่บนสะพาน rds ก้าวบนบันได เครื่องของคนอื่นเรียกรถคันเดียวกันมาที่จุดเดียวกัน เครื่องแท็กซี่ตอนวิ่งใช้รหัส cr ของรถยนต์
   ห้าม: ย้ายตัวผู้เล่นเกินหนึ่งคันรถต่อจังหวะ / ตั้งราคาใหม่เอง / ผูกกับเมืองเดียว ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const TF=()=>MW.sys.traffic,CY=()=>MW.sys.city,DS=()=>MW.sys.dist,CS=()=>MW.sys.car,AUS=()=>MW.sys.audio,CAP=()=>MW.sys.capital,CPL=()=>MW.sys.cplace,STM=()=>MW.sys.state&&MW.sys.state.ST;
 const R={err:0,bus:0,taxi:0,over:0,jump:0,mx:0,rx:0,fin:0,miss:0},bad=(w,e)=>{R.err++;MW.er('ride',w,e)},tell=(t,i)=>MW.tell(t,i);
 const fx=(g,d)=>{try{const A=AUS();return !!(A&&A.fx&&A.GRP9[g]&&A.fx(g,d||0))}catch(e){return false}},mp=a=>{try{if(HOOK.mpAct)HOOK.mpAct(a)}catch(e){}},foot=sf=>{try{const A=AUS();if(A&&A.stepNow)A.stepNow(.55,sf)}catch(e){}};
 const myId=()=>{try{const v=HOOK.vc&&HOOK.vc(),M=v&&v.MP;return M&&M.auth&&M.auth.currentUser?M.auth.currentUser.uid:'me'}catch(e){return 'me'}},uOf=o=>o&&typeof o.id==='string'?o.id.split('~')[0]:'';
 const ttl=w=>String(w&&w.n||'').replace(/ \(กด .*$/,''),dst=(x,y)=>Math.max(Math.abs(S.x-x),Math.abs(S.y-y)),DN={E:'ตะวันออก',W:'ตะวันตก',N:'เหนือ',S:'ใต้'},DIR8=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
 const way=(x,y)=>{const dx=x-S.x,dy=y-S.y,d=Math.round(Math.max(Math.abs(dx),Math.abs(dy)));return d<3?'':'อยู่ทาง'+DIR8[((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8]+' '+d+' ก้าว'};
 const SIT=420,HOLD=20000,CAPD=38000,RW=1.05,UPN=10,BF=8,DECK='m8con',STAIR='m6sta_stair',FLOOR='m8mat';/* ก้าวในรถ รถเมล์รอคนนั่ง เพดานเวลาจอดป้าย (ตัวกัน tf_bstop ไล่ที่ 40 วินาที) ระยะแถวเบาะ ขั้นบันไดสะพานลอย ค่ารถเมล์เริ่มต้น พื้นสามชนิด */
 /* ---------- จุดจอด: จากจุดกดไปหาช่องทางชิดขอบทางที่ใกล้สุดฝั่งเดียวกัน ตัวรถไม่ทับทางม้าลายและทางแยก ---------- */
 const gz=z=>{try{const D=DS(),V=D&&D.cvOf?D.cvOf(z):null,G=V?CY().rgZ(z):null;return G?{G,V,z}:null}catch(e){return null}};
 const clr=(L,s,len)=>s>len+2&&s<L.len-6&&!L.xw.some(x=>s>x.cs-2&&s-len<x.ce+1)&&!L.sg.some(x=>x.J&&s>x.s-1&&s-len<x.e+1),snap=(L,s,len)=>{for(let k=0;k<=70;k++)for(const q of k?[s+k,s-k]:[s])if(clr(L,q,len))return Math.round(q*10)/10;return null};
 const walkT=(q,l,t)=>{const c=q.V.tileL(l,t),T=q.V.T;return c===T.SIDE||c===T.PLAZA||c===T.PATH};
 const kerbPt=(q,L,s)=>{for(const e of [0,1,-1,2,-2,3,-3])for(let k=1;k<=8;k++){const l=Math.round(L.ax+L.dx*(s+e)+L.dy*k),t=Math.round(L.ay+L.dy*(s+e)-L.dx*k);if(!walkT(q,l,t))continue;const x=q.V.X0+l,y=q.V.Y0+t;if(!W.some(w=>w&&w.x===x&&w.y===y))return [x,y]}return null};
 const stopOf=w=>{const q=w&&gz(w.z);if(!q)return null;const bus=w.npc!=='mwptx',len=bus?12:5,dr=bus?1.5:2.5,mk=(b,L,e)=>({z:w.z,ln:b.ln||L.id,s:b.s,id:b.id,n:b.n,d:kerbPt(q,L,b.s-dr),L,e});
   if(w.npc==='mwbus'){const b=(q.G.bs||{})[w.bln],L=b&&q.G.lane[w.bln];return L?mk(b,L,3):null}
   const l=w.x-q.V.X0,t=w.y-q.V.Y0;let a=null;for(const i of q.G.order){const L=q.G.lane[i];if(!L.kerb)continue;const s=q.G.sAt(L,l,t),e=(l-L.ax-L.dx*s)*L.dy-(t-L.ay-L.dy*s)*L.dx;if(s<20||s>L.len-12||e<1||e>60)continue;if(!a||e<a.e)a={L,s,e}}
   if(!a)return null;const b=bus?(q.G.bs||{})[a.L.id]:null;if(b&&Math.abs(b.s-a.s)<45&&a.e<14)return mk(b,a.L,a.e);const s=snap(a.L,a.s+dr,len);return s===null?null:mk({s,id:'rq'+a.L.id+'_'+Math.round(s),n:ttl(w)},a.L,a.e)};
 /* ---------- ทำอย่างอื่นอยู่ไหม ---------- */
 const busy=()=>{try{const C=CS();if(C&&(C.C&&C.C.on||C.RD&&C.RD.on))return 'ลงจากรถก่อน';const B=MW.sys.bike;if(B&&B.B&&B.B.on)return 'ลงจากรถก่อน';const P=MW.sys.phone;if(P&&P.rideBusy&&P.rideBusy())return 'เรียกวินไว้อยู่ ยกเลิกก่อน';const L=MW.sys.life,b=L&&L.busy?L.busy():'';if(b)return b+' ลุกก่อน';const q=CPL();return q&&q.busyT?q.busyT():''}catch(e){return ''}};
 const cash=()=>{try{const E=MW.sys.econ,c=E&&E.cash?E.cash():0;return Number.isFinite(c)?c:0}catch(e){return 0}},poor=p=>{const c=cash();if(c>=p)return false;tell('เงินสดไม่พอ ขาดอีก '+(p-c)+' บาท',1);return true};
 const pay=(p,low)=>{try{const T=STM();if(!(p>0))return 0;if(!T||!T.has())return -1;let n=0;const ok=T.tx(d=>{const c=+d.cash||0;n=low?Math.min(c,p):p;if(c<n)return false;T.why('mride,'+p);d.cash=c-n},true);if(!ok)return -1;if(n>0){const A=AUS();if(A&&A.cash)A.cash(n,0)}return n}catch(e){bad('จ่ายค่ารถ',e);return -1}};
 /* ---------- รอรถ HL: k ชนิด w จุดที่กด st จุดจอด p ค่ารถ de ที่หมายของแท็กซี่ u คันที่กำลังมา arr จอดแล้ว go กำลังเดินไปที่ประตู ---------- */
 const H0=()=>({on:0,k:'',w:null,st:null,p:0,de:null,u:null,arr:0,go:0,t0:0,at:0,sT:0,lf:0,dk:0}),HL=H0(),RH=new Map();
 const simT=()=>TF().LS().simT,hid=()=>myId(),canS=(u,s)=>u.v<.5||u.v*u.v/(2*u.P.b)+1<=s-u.s;
 const freeU=u=>{if(u&&u.svc){u.svc='';if(u.cz&&!u.rider){u.cz.go=1;if(u.cz.ph===0)u.cz.ph=2;u.nv=null}}};
 const dropH=t=>{if(!HL.on)return;freeU(HL.u);freeU(TF().svcOf((HL.k==='bus'?'b':'t')+hid()));Object.assign(HL,H0());rqSync();if(t)tell(t,1)};
 const rqSync=()=>{try{const A=TF().RQS,L=[];if(HL.on&&HL.k==='bus'&&/^rq/.test(HL.st.id))L.push(HL.st);RH.forEach(h=>{if(h.k==='bus'&&h.st&&/^rq/.test(h.st.id))L.push(h.st)});for(let i=A.length-1;i>=0;i--){const q=A[i];if(!L.some(s=>s.id===q.id&&s.z===q.z)&&!TF().LS().V.some(u=>u.bsT&&(u.bs||{})[q.id]===1))A.splice(i,1)}L.forEach(s=>{if(!A.some(q=>q.id===s.id&&q.z===s.z))A.push({id:s.id,z:s.z,ln:s.ln,s:s.s,n:s.n,rq:1})})}catch(e){bad('จุดจอดที่มีคนเรียก',e)}};
 const dockAt=(u,st)=>!!u&&!u.gone&&u.ln===st.ln&&!!u.bsT&&!!u.bdo&&(u.bs||{})[st.id]===1&&Math.abs(u.s-st.s)<4,hold=(u,ms)=>{const t=simT()-u.bsT;u.bsD=Math.min(CAPD,Math.max(u.bsD||0,t+ms))};
 /* เรียกรถหนึ่งคันมาที่จุดจอด ใช้ทั้งของเราและของผู้เล่นคนอื่น id ผู้เรียก คืนคันที่กำลังมา */
 const fetch9=(k,st,id,t0)=>{const T=TF();if(T.cid()!==st.z)return null;
   if(k==='bus'){const A=(T.LS().by[st.ln]||[]).filter(u=>u.P.stop&&!u.gone&&!u.rider&&T.goesTo(u,st.s)&&u.s<=st.s+3&&st.s-u.s<320&&(u.bs||{})[st.id]!==2&&((u.bs||{})[st.id]===1||canS(u,st.s))).sort((a,b)=>b.s-a.s);let u=A[0]||null;if(u){u.bs=u.bs||{};if(u.bs[st.id]!==1&&!u.bsT)u.bs[st.id]=1;const q=T.svcOf('b'+id);if(q&&q!==u)q.svc='';return u}
    u=T.svcOf('b'+id);if(u){if((u.bs||{})[st.id]===2)u.svc='';else return u}return Date.now()-t0>1500?T.svcPut({id:'b'+id,t:'bus',ln:st.ln,s:st.s}):null}
   const u=T.svcOf('t'+id);if(u){const c=u.cz;if(!c||c.ph>1&&!u.rider){u.svc='';return null}return u}return T.svcPut({id:'t'+id,t:'taxi',ln:st.ln,s:st.s})};
 const stTxt=()=>{const st=HL.st,u=HL.u,nm=u?u.P.th:HL.k==='bus'?'รถเมล์':'แท็กซี่';if(HL.arr)return nm+'จอดรออยู่';if(!u)return HL.k==='bus'?'ยังไม่มีรถเมล์มา รออีกสักครู่':'กำลังเรียกแท็กซี่';return nm+'กำลังมา'+(u.ln===st.ln?' อีก '+Math.max(1,Math.round(st.s-u.s))+' ก้าว':'')};
 const goDoor=()=>{const d=HL.st.d;try{goal={n:HL.k==='bus'?'ป้ายรถเมล์':'จุดจอดแท็กซี่',x:d[0],y:d[1],z:HL.st.z};walk=true}catch(e){}};
 const wait=(k,w,p,de)=>{const b=busy();if(b){tell(b,1);return false}const st=stopOf(w);if(!st||!st.d){tell(k==='bus'?'ป้ายนี้ยังไม่มีรถเมล์':'ที่นี่ยังไม่มีแท็กซี่',1);return false}if(p>0&&poor(p))return false;dropH('');
   Object.assign(HL,H0(),{on:1,k,w,st,p,de,t0:Date.now()});rqSync();HL.u=fetch9(k,st,hid(),k==='bus'?HL.t0:0);if(k==='bus'&&dockAt(HL.u,st))HL.arr=1;if(st.e>14){HL.lf=1;goDoor()}mp(k==='bus'?'rdb':'rdt');return true};
 const bus=w=>{try{if(!w||RI.on)return true;if(HL.on&&HL.k==='bus'&&HL.w===w){if(HL.arr)getIn();else tell(stTxt(),1);return true}if(!wait('bus',w,BF))return true;if(HL.arr){getIn();return true}
   tell((HL.lf?'เดินไปริมถนน รถ':stTxt()+' ')+'ไป'+DN[HL.st.L.carr]+' เริ่ม '+BF+' บาท',1);return true}catch(e){bad('รอรถเมล์',e);return true}};
 const taxi=(w,de,p)=>{try{if(!w||RI.on)return true;{const s=stopOf(w);if(s&&s.z!==de.z&&!nextDir(s.z,s.L.carr,de)){tell('แท็กซี่จากที่นี่ไปไม่ถึง'+de.n,1);return true}}if(!wait('taxi',w,p,de))return true;tell('เรียกแท็กซี่ไป'+de.n+' แล้ว '+p+' บาท '+(HL.lf?'เดินไปริมถนน':'รอที่จุดจอด'),1);return true}catch(e){bad('เรียกแท็กซี่',e);return true}};
 const waiting=w=>HL.on&&HL.w===w;
 const getIn=()=>{const d=HL.st.d;HL.go=Date.now();if(dst(d[0],d[1])>1)goDoor();else doIn()};
 const doIn=()=>{HL.go=0;const b=busy();if(b)return tell(b,1);return HL.k==='bus'?inBus():inTaxi()};
 const waitT=now=>{const st=HL.st,d=HL.w&&dst(HL.w.x,HL.w.y),e=dst(st.d[0],st.d[1]);if(MW.zid!==st.z||(d>14&&e>14&&!(HL.lf&&walk)))return dropH(HL.k==='bus'?'เลิกรอรถเมล์แล้ว':'ยกเลิกแท็กซี่แล้ว ไม่เสียเงิน');if(HL.lf&&!walk&&e<=2)HL.lf=0;
   const u0=HL.u,was=HL.arr;HL.u=fetch9(HL.k,st,hid(),HL.t0);const u=HL.u;if(now-HL.sT>(HL.arr&&!HL.dk?300:1600)){HL.sT=now;HL.dk=HL.arr&&!HL.dk?1:0;mp(HL.dk?'rdk':HL.k==='bus'?'rdb':'rdt')}/* รถจอดแล้ว ส่งรหัสรอรถสลับกับรหัส จอดแล้ว */
   HL.arr=HL.k==='bus'?dockAt(u,st)?1:0:u&&u.cz&&u.cz.ph===1?1:0;
   if(HL.arr&&!was){HL.at=now;if(HL.k==='bus')hold(u,16000);tell(u.P.th+(HL.k==='bus'?'จอดที่ป้ายแล้ว ไปทาง'+DN[st.L.carr]:'มาถึงแล้ว')+MW.hint('rdup','กด Enter ขึ้นรถ','แตะปุ่ม โต้ตอบ ขึ้นรถ'),1)}
   if(!HL.arr&&was&&HL.k==='bus'){HL.go=0;tell((u0?u0.P.th:'รถเมล์')+'ออกไปแล้ว รอคันต่อไป',1)}
   if(HL.arr&&HL.k==='taxi'){if(now-HL.at>60000)return dropH('แท็กซี่รอนานเกินไป ออกไปแล้ว ไม่เสียเงิน');u.cz.kT=simT()}
   if(HL.go){if(!HL.arr){HL.go=0;return}if(HL.k==='bus')hold(u,5000);if(e<=1){try{walk=false;goal=null}catch(x){}return doIn()}if(!walk){if(now-HL.go>15000||e<=3){if(e<=3)return doIn();HL.go=0;return tell('ไปที่ประตูรถไม่ได้ เข้าใกล้ขอบทางแล้วกด Enter',1)}goDoor()}}
   if(!u&&now-HL.t0>150000)dropH('ตอนนี้ยังไม่มีรถว่าง ลองเรียกใหม่อีกครั้ง')};
 /* ---------- นั่งอยู่ในรถ RI: r แถว (0 หน้าประตู) sit 0 ยืน 1 ซ้าย 2 ขวา oc เบาะที่มีคนนั่ง off ขอลง out กำลังเดินออก ---------- */
 const I0=()=>({on:0,k:'',u:null,id:'',x:0,y:0,r:0,rn:0,sit:0,sd:0,oc:[],off:0,t0:0,kT:0,bk:'',ann:'',ms:0,sT:0,dep:0,ph:'',pT:0,de:null,p:0,x0:0,y0:0,dp:null,dd:0,eT:0,e:null,cT:0,mT:0,pay:0}),RI=I0();
 const on=()=>!!RI.on,off9=()=>!!(RI.on||OV.on),goTo=(x,y,f)=>{posAllow();S.x=x;S.y=y;if(f>=0)S.f=f;posNote();RI.x=x;RI.y=y},hd=u=>u.hx>.5?2:u.hx<-.5?6:u.hy>0?4:0;
 const seatW=u=>{const a=RI.k==='bus'?u.P.len/2-1.5-RI.r*RW:-.5;return [Math.round(u.x+u.hx*a),Math.round(u.y+u.hy*a)]};
 const follow=(u,now)=>{const p=seatW(u);if(!MW.zone(p[0],p[1]))return false;/* นอกแผนที่ ห้ามพาตัวผู้เล่นออกไป (B388-05 เกมส่งกลับหมู่บ้านเริ่มต้น) */if(p[0]!==S.x||p[1]!==S.y){const d=Math.hypot(p[0]-S.x,p[1]-S.y),dt=Math.max(.25,(now-(RI.mT||now))/1000);R.mx=Math.max(R.mx,d);RI.dd+=d;if(d>13+25*dt)R.jump++;goTo(p[0],p[1],hd(u))}RI.mT=now;return true};
 const kerbAt=(u,x,y)=>{const z=MW.zone(x,y),mapA=(a,b)=>{const q=MW.zone(a,b);if(!q)return false;const V=q.id==='mw1'?MW.sys.world:DS().cvOf(q.id);if(!V)return false;const p=V.loc(a,b),T=MW.sys.world.T,c=p?V.tileL(p[0],p[1]):-1;return (c===T.SIDE||c===T.PLAZA||c===T.PATH)&&!W.some(w=>w&&w.x===a&&w.y===b)},hx=u?Math.round(u.hx):0,hy=u?Math.round(u.hy):0;if(!z)return [x,y];
   if(hx||hy)for(let k=1;k<=22;k++)for(const e of [0,2,-2,4,-4]){const a=x+hy*k+hx*e,b=y-hx*k+hy*e;if(mapA(a,b))return [a,b]}for(let r=1;r<=30;r++)for(let k=-r;k<=r;k++)for(const q of [[k,-r],[k,r],[-r,k],[r,k]])if(mapA(x+q[0],y+q[1]))return [x+q[0],y+q[1]];return [x,y]};/* ช่องทางเท้าข้างประตู (ซ้ายมือของรถ) ไม่มีค้นรอบตัวรถ */
 const memo=q=>{try{if(q)localStorage.setItem('ipo_mwride',JSON.stringify([S.x,S.y,Date.now()]));else localStorage.removeItem('ipo_mwride')}catch(e){}};
 const endIn=()=>{const u=RI.u;if(u){u.rider=0;u.nv=null}Object.assign(RI,I0());vOff(0);memo(0);try{CS().cabSet(1)}catch(e){}};
 const alight=why=>{try{const u=RI.u,x=RI.x,y=RI.y,p=kerbAt(u,x,y);if(RI.k==='taxi')mp('crx');endIn();goTo(p[0],p[1]);R.fin++;if(why)tell(why,1);return true}catch(e){RI.on=0;bad('ลงจากรถ',e);return false}};
 const enter9=(k,u)=>{const r=RI;try{walk=false;goal=null}catch(e){}Object.assign(r,I0(),{on:1,k,u,id:u.id,t0:Date.now(),kT:Date.now(),mT:Date.now(),x0:S.x,y0:S.y,x:S.x,y:S.y});u.rider=1;r.e={k:'c',m:0,eng:1,rpm:900,g:1,stU:0,thr:.5};follow(u,Date.now());try{CS().cabSet(1)}catch(e){}memo(1);mp('rdg')};
 /* เบาะ: แถวละสองฝั่ง คนที่นั่งอยู่ก่อนคิดจากรหัสรถ คันเดิมกลับขึ้นมาอีกคนเดิมยังนั่งที่เดิม เหลือเบาะว่างอย่างน้อยสามเสมอ */
 const seats=u=>{const n=Math.max(2,Math.floor((u.P.len-2.5)/RW)),o=[];let pc=40;try{if(TF().rushNow(simT()))pc=70}catch(e){}for(let i=0;i<n*2;i++)o.push(CY().h32('seat',u.id,i)%100<pc?1:0);let f=o.filter(x=>!x).length;for(let i=3;f<3&&i<o.length;i+=3)if(o[i]){o[i]=0;f++}return {n,o}};
 const ocp=(r,sd)=>!!RI.oc[(r-1)*2+sd-1],rowTx=r=>r<1?'หน้าประตู':'แถว '+r+(ocp(r,1)&&ocp(r,2)?' มีคนทั้งสองฝั่ง':!ocp(r,1)&&!ocp(r,2)?' ว่างทั้งสองฝั่ง':ocp(r,1)?' ขวาว่าง':' ซ้ายว่าง');
 /* กฎเหล็กข้อ 64: เดินหาเบาะเอง หันข้างที่ว่าง แล้วกด Z นั่ง กด Z อีกครั้งลุก ไม่มีการนั่งหรือลุกให้เอง นั่งและลุกไม่มีเสียงพูด ใช้เสียงผ้ากับเสียงลุก */
 const sdN=s=>'เบาะ'+(s===1?'ซ้าย':'ขวา');
 const docked=u=>!!(u&&u.bsT&&u.bdo&&u.v<.3),ahead=u=>{const b=TF().bsOf(u.ln,u);return b&&b.s>u.s-4?b:null};
 const inBus=()=>{const u=HL.u,st=HL.st,p=HL.p;if(!dockAt(u,st))return tell(stTxt(),1);if(poor(p))return;
   Object.assign(HL,H0());u.svc='';enter9('bus',u);const q=seats(u);RI.rn=q.n;RI.oc=q.o;RI.bk=st.id+'@'+u.bsT;rqSync();R.bus++;hold(u,HOLD);foot(FLOOR);setTimeout(()=>{if(RI.on)foot(FLOOR)},280);
   tell('ขึ้น'+u.P.th+'แล้ว ไปทาง'+DN[st.L.carr]+' แถว 1 ถึง '+RI.rn+MW.hint('rdseat','ลูกศรขึ้นเดินหาเบาะ ซ้ายขวาฟังเบาะข้างนั้น กด Z นั่ง','ปุ่มเดินหน้าเดินหาเบาะ ซ้ายขวาฟังเบาะข้างนั้น แตะปุ่ม นั่ง'),1)};
 const side=sd=>{if(RI.r<1)return tell('ตรงประตูไม่มีเบาะ เดินเข้าไปก่อน',1);RI.sd=sd;tell(sdN(sd)+(ocp(RI.r,sd)?'มีคนนั่ง':'ว่าง'+MW.hint('rdz','กด Z นั่ง','แตะปุ่ม นั่ง')),1)};
 const zKey=()=>{try{if(OV.on){tell('อยู่บนสะพานลอย เดินลงก่อน',1);return true}if(!RI.on)return false;if(RI.k!=='bus'){tell('คุณนั่งแท็กซี่อยู่',1);return true}const u=RI.u;if(docked(u))hold(u,9000);if(RI.sit){RI.sd=RI.sit;RI.sit=0;fx('mwgetup');mp('mwup');return true}
   if(RI.r<1){tell('ตรงประตูไม่มีเบาะ เดินเข้าไปก่อน',1);return true}const s=RI.sd||(!ocp(RI.r,1)?1:!ocp(RI.r,2)?2:0);if(!s||ocp(RI.r,s)){tell(s?sdN(s)+'มีคนนั่ง':'แถวนี้ไม่มีเบาะว่าง',1);return true}RI.sd=s;RI.sit=s;fx('mwcloth');mp('mwsit');return true}catch(e){bad('นั่งลุกบนรถ',e);return true}};
 const ctx=add=>{if(RI.on&&RI.k==='bus'){if(RI.sit)add('ลุกขึ้นยืน',()=>zKey(),'rdz');else if(RI.r>0&&(!ocp(RI.r,1)||!ocp(RI.r,2)))add('นั่งเบาะแถว '+RI.r,()=>zKey(),'rdz')}};/* ปุ่มตามสถานการณ์บนโทรศัพท์ ทางเดียวกับปุ่ม Z */
 const stepR=d=>{const u=RI.u,n=RI.r+d;if(n<0){if(docked(u))return offBus();return tell('ประตูปิดอยู่',1)}if(n>RI.rn)return tell('ท้ายรถแล้ว',1);RI.r=n;RI.sd=0;foot(FLOOR);follow(u,Date.now());tell(rowTx(n),1)};
 const offBus=()=>{const u=RI.u,b=u&&ahead(u),n=b?b.n:'';try{MW.sys.sgnl.BW.id=u.id}catch(e){}/* คันที่เพิ่งลง ไม่ต้องชวนขึ้นอีก */const t=busFee();alight('ลงแล้ว '+(n||'ที่ทางเท้า')+t)},busFee=()=>{const q=CPL(),f=q&&q.fare?q.fare('bus',RI.dd):BF,g=pay(f,1);return g>0?' จ่าย '+g+' บาท':''};/* ค่ารถเมล์ตามระยะที่นั่งจริง */
 /* ถึงป้าย: รถรอคนที่กำลังเดินลง ทุกปุ่มที่กดต่อเวลาให้ ไม่เกินเพดานของป้าย */
 const busT=(u,now)=>{const b=ahead(u);u.bs=u.bs||{};if(b&&!b.rq&&u.bs[b.id]!==1&&u.bs[b.id]!==2)u.bs[b.id]=1;/* มีคนนั่งอยู่ จอดทุกป้าย */
   const q=MW.zone(Math.round(u.x),Math.round(u.y));if(!q)return alight('สุดสายแล้ว คุณลงที่ทางเท้าใกล้สุด'+busFee());follow(u,now);const dk=docked(u);
   if(dk&&b){const k=b.id+'@'+u.bsT;if(RI.bk!==k){RI.bk=k;RI.dep=0;hold(u,RI.off?18000:12000);tell('ถึง'+b.n+(RI.sit?MW.hint('rdout','กด Z ลุก แล้วลูกศรลงเดินไปลงที่ประตู','แตะปุ่ม ลุกขึ้นยืน แล้วถอยหลังไปลงที่ประตู'):MW.hint('rdoff','ลูกศรลงเดินไปที่ประตูแล้วลง','ถอยหลังไปที่ประตูแล้วลง')),1);return}if(RI.sit&&!RI.dep){RI.dep=now;const t=simT()-u.bsT;if(!RI.ann)u.bsD=Math.min(u.bsD,Math.max(9000,t+1500))}return}/* นั่งแล้วรถออก */
   if(!dk&&!u.bsT&&RI.dep!==-1&&u.v>.5){RI.dep=-1;mp('rdl');if(RI.off&&RI.ann&&RI.ann!=='-'){RI.off=0;tell('รถออกแล้ว คุณยังอยู่บนรถ')}if(!RI.ann){RI.ann='-';tell('รถออกแล้ว'+(RI.sit?MW.hint('busoff','กด Enter ขอลงป้ายหน้า','แตะปุ่ม โต้ตอบ ขอลงป้ายหน้า'):''))}}
   if(b&&!b.rq&&!u.bsT&&b.s-u.s<130&&b.s-u.s>6&&RI.ann!==b.id+q.id){RI.ann=b.id+q.id;tell('ป้ายหน้า '+b.n+(RI.off?' จะลงป้ายนี้':''))}};
 const busK=a=>{const u=RI.u,now=Date.now(),dk=docked(u);RI.kT=now;if(dk)hold(u,9000);if(a==='enter'||a==='esc'){if(dk&&RI.r<1&&!RI.sit){if(now-RI.t0>1500)offBus();return true}const b=u&&ahead(u);if(dk){tell('รถจอดอยู่'+(b?'ที่'+b.n:'')+(RI.sit?' กด Z ลุก':' ลูกศรลงเดินไปที่ประตู'),1);return true}RI.off=RI.off?0:1;tell(RI.off?'ขอลงแล้ว '+(b&&!b.rq?b.n+' อีก '+Math.max(1,Math.round(b.s-u.s))+' ก้าว':'รถจะจอดป้ายหน้า'):'ไม่ลงแล้ว',1);return true}
   if(RI.sit){if(now-RI.sT>2500){RI.sT=now;tell('คุณนั่งอยู่ กด Z ลุก',1)}return true}
   if(now-RI.cT<170)return true;RI.cT=now;if(a==='left')side(1);else if(a==='right')side(2);else stepR(a==='back'?-1:1);return true};
 /* ---------- แท็กซี่ ---------- */
 const LF={E:'N',N:'W',W:'S',S:'E'},RT={E:'S',S:'W',W:'N',N:'E'};let AJ=null,AJk='';
 /* ผืนไหนต่อกับผืนไหนทางทิศใด จากรอยต่อถนนจริงของตัวสร้างเมือง ไม่เขียนด้วยมือ */
 const adj=()=>{const D=DS(),E=D.lkAll().filter(e=>e.op&&e.E.length===2),k=E.map(e=>e.id).join();if(AJ&&AJk===k)return AJ;const M={},V=z=>{const c=CAP()&&CAP().zones&&CAP().zones.get(z);return c||null};E.forEach(e=>{const a=V(e.E[0].z),b=V(e.E[1].z);if(!a||!b)return;const dx=b.X0-a.X0,dy=b.Y0-a.Y0,h=Math.abs(e.E[1].x-e.E[0].x)>=Math.abs(e.E[1].y-e.E[0].y)?(dx>0?'E':'W'):(dy>0?'S':'N'),o={E:'W',W:'E',N:'S',S:'N'}[h];(M[a.id]=M[a.id]||{})[h]=b.id;(M[b.id]=M[b.id]||{})[o]=a.id});AJ=M;AJk=k;return M};
 const exitsOf=(z,h)=>{const o=CAP().zones.get(z),k=o&&o.o?o.o.k:'c';const O=RT[RT[h]];return k==='t'?(h==='W'?[['N',600],['E',850]]:[[h==='S'?'E':h,600]]):k==='c'?[[h,600],[LF[h],620],[RT[h],1300],[O,950]]:[[h,600],[O,800]]};/* เลี้ยวขวาคืออ้อมสามซ้าย กลับรถที่เกาะกลางเปิด */
 const sideOf=d=>{const o=CAP().zones.get(d.z),k=o&&o.o?o.o.k:'c';return k==='h'||k==='n'?(d.y-o.Y0<298?'E':'W'):''};
 const nextDir=(z,h,d)=>{const M=adj(),N=new Map(),Q=[],need=sideOf(d);const put=(c,k,f)=>{const e=N.get(k);if(!e||c<e.c){N.set(k,{c,f});Q.push([c,k])}};exitsOf(z,h).forEach(q=>{const t=(M[z]||{})[q[0]];if(t)put(q[1],t+'|'+q[0],q[0])});
   while(Q.length){let j=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[j][0])j=i;const [c,k]=Q.splice(j,1)[0],e=N.get(k);if(e.c<c)continue;const [a,b]=k.split('|');if(a===d.z&&(!need||need===b))return e.f;exitsOf(a,b).forEach(q=>{const t=(M[a]||{})[q[0]];if(t)put(c+q[1],t+'|'+q[0],e.f)})}return ''};
 /* จุดจอดในผืนปลายทาง ขอบทางที่ใกล้ที่หมายสุดซึ่งรถไปถึงได้จากตรงนี้ */
 const dropOf=(u,d)=>{const q=gz(d.z);if(!q)return null;const l=d.x-q.V.X0,t=d.y-q.V.Y0,C=[];for(const i of q.G.order){const L=q.G.lane[i];if(!L.kerb)continue;const s0=Math.max(30,Math.min(L.len-20,q.G.sAt(L,l,t))),s=snap(L,s0,5);if(s===null)continue;const px=L.ax+L.dx*s,py=L.ay+L.dy*s,x=q.V.X0+px,y=q.V.Y0+py;if(!MW.zone(Math.round(x),Math.round(y)))continue;const e=(l-px)*L.dy-(t-py)*L.dx;C.push({ln:i,s,w:Math.hypot(l-px,t-py)+(e<0?30:0)})}
   C.sort((a,b)=>a.w-b.w);const T=TF(),L=T.rg().lane[u.ln];if(!L)return null;const K=T.kerbL(L),s=u.s+(K===L?0:T.ofL(L,K)),m=Math.max(14,u.v*u.v/3.2+8);let b=null;for(const c of C.slice(0,10)){if(b&&c.w>b.w+60)break;const r=T.planTo(K.id,s,T.atStop(c.ln,c.s),m,u.ln);if(r&&r.c<3600&&kerbPt(q,q.G.lane[c.ln],c.s-2.5)&&(!b||c.w*4+r.c<b.v))b=Object.assign(c,{v:c.w*4+r.c})}return b};
 const inTaxi=()=>{const u=HL.u,de=HL.de,p=HL.p;if(!HL.arr||!u)return tell(stTxt(),1);if(poor(p))return;const now=Date.now(),T=TF();Object.assign(HL,H0());T.czDo(u.id,'open');const C=CS(),D=C&&C.CT&&C.CT[u.cz.m]&&C.CT[u.cz.m].dr;if(D)mp(D[2]);
   enter9('taxi',u);Object.assign(RI,{de,p,ph:'in',pT:now+900,dr:D});R.taxi++;fx('mwcloth',.5)};
 const nvT=(z,h,u)=>{const d=RI.de;if(!RI.on||!d||!u)return null;/* u คันที่ถาม ตอนข้ามผืนเป็นคันเดิมบนกราฟใหม่ RI.u ยังไม่ทันเปลี่ยน */if(z===d.z){if(!RI.dp||RI.dp.z!==z||RI.dp.h!==h+u.ln){const g=dropOf(u,d);RI.dp=g?Object.assign(g,{z,h:h+u.ln}):null}if(RI.dp)return RI.dp}const e=nextDir(z,h,d);return e?{d:e}:null};
 const left9=()=>{const d=RI.de;return Math.round(Math.hypot(d.x-S.x,d.y-S.y))},fareT=()=>{const q=CPL(),f=q&&q.fare?q.fare('taxi',Math.hypot(S.x-RI.x0,S.y-RI.y0)):RI.p;return Math.min(RI.p,f)};
 const taxiT=(u,now)=>{const c=u.cz,T=TF();if(!c)return alight('ลงจากแท็กซี่แล้ว');if(!follow(u,now))return alight('แท็กซี่ไปต่อไม่ได้ คุณลงที่ทางเท้าใกล้สุด ไม่เสียเงิน');c.kT=simT();
   if(RI.ph==='in'){if(now<RI.pT)return;T.czDo(u.id,'close');if(RI.dr)mp(RI.dr[3]);RI.ph='set';RI.pT=now+900;tell('ขึ้นแท็กซี่แล้ว ไป'+RI.de.n,1);return}
   if(RI.ph==='set'){if(now<RI.pT)return;RI.ph='ride';c.ph=2;c.go=1;u.stopT=0;u.goT=simT();u.nv=nvT;u.nk='';u.want=0;return}
   if(RI.ph==='ride'){if(c.ph===3){c.ph=2;u.nk='';RI.dp=null}const b=Math.max(0,Math.min(9,Math.round((c.rpm-800)/620)));if(now-RI.cT>900){RI.cT=now;mp('cr'+c.m+b)}if(c.ph===1){RI.ph='pay';RI.pT=now+700;return}if(now-RI.t0>1500000)return alight('แท็กซี่ไปต่อไม่ได้ คุณลงที่ทางเท้าใกล้สุด ไม่เสียเงิน');return}
   if(RI.ph==='pay'){if(now<RI.pT)return;const n=RI.de.here?fareT():RI.p,g=pay(n,1),d=RI.de,dr=RI.dr;T.czDo(u.id,'open');if(dr)mp(dr[2]);alight('');fx('mwgetup');mp('rdo');setTimeout(()=>{try{T.czDo(u.id,'close');u.cz.go=1;u.svc=''}catch(e){}},900);tell((d.here?'ลงแล้ว':'ถึง'+d.n)+(g>0?' จ่าย '+g+' บาท':'')+(d.here?'':' '+way(d.x,d.y)),1)}};
 const taxiK=a=>{const now=Date.now(),u=RI.u;if(a==='esc'){if(RI.ph!=='ride')return true;if(now-RI.eT<5000){RI.eT=0;const T=TF(),L=T.rg().lane[u.ln],K=L&&T.kerbL(L),q=gz(MW.zid);if(!K||!q)return true;const s=u.s+(K===L?0:T.ofL(L,K)),s9=snap(K,Math.min(K.len-12,s+u.v*u.v/3.2+(K===L?30:90)),5);if(s9===null||s9<s+10){tell('ตรงนี้จอดไม่ได้ ลองอีกครั้ง',1);return true}RI.de={n:'ตรงนี้',here:1,z:MW.zid,x:Math.round(q.V.X0+K.ax+K.dx*s9),y:Math.round(q.V.Y0+K.ay+K.dy*s9)};RI.dp=null;u.nk='';tell('แท็กซี่กำลังหาที่จอดข้างหน้า',1);return true}RI.eT=now;tell('กด Esc อีกครั้งเพื่อลงแถวนี้ จ่าย '+fareT()+' บาท',1);return true}
   if(a==='enter'||now-RI.sT>2500){RI.sT=now;tell('ไป'+RI.de.n+' อีกราว '+left9()+' ก้าว'+(u.v<.5&&RI.ph==='ride'?u.why==='red'?' ติดไฟแดง':' รถติด':'')+MW.hint('txoff','กด Esc ลงกลางทาง',''),1)}return true};
 /* ---------- เสียงเครื่องในห้องโดยสาร: ไฟล์ในรถของรถชนิดนั้น ระดับเสียงตามรอบเครื่องจริงของคัน ช่อง skill ไม่ผ่านตัวกรองห้องโดยสาร ---------- */
 const VO={v:null,n:0};const vOff=q=>{const v=VO.v;VO.v=null;if(!v)return;try{const t=v.c.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,q?.03:.1);v.s.stop(t+.6)}catch(e){}};
 const carT=()=>{const C=CS(),A=C&&C.CT;if(!A)return null;const i=RI.k==='taxi'?RI.u.cz?RI.u.cz.m:1:A.findIndex(t=>t.k==='bus');return A[i]?{T:A[i],i}:null};
 const vTick=()=>{try{const u=RI.u,q=u&&carT(),H=typeof HOOK!=='undefined'&&HOOK.eng2;if(!q||!H)return vOff(1);const c=H.c();if(!c)return;const T=q.T,f=T.f[0];let r=RI.e.rpm;if(RI.k==='taxi')r=u.cz.rpm;else{RI.e.m=q.i;TF().cvEng(u,RI.e,.25,simT());r=RI.e.rpm}let v=VO.v;if(v&&v.n!==f){vOff(1);v=null}
   if(!v){const b=H.buf(f);if(!b){H.want(f);return}const s=c.createBufferSource(),g=c.createGain(),lp=H.lp(f);s.buffer=b;s.loop=true;if(lp&&lp[1]>lp[0]&&lp[1]<=b.duration){s.loopStart=lp[0];s.loopEnd=lp[1]}g.gain.value=0;s.connect(g);g.connect(H.bus(c,'skill'));s.start(c.currentTime,lp?lp[0]:0);s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}};v=VO.v={s,g,c,n:f};VO.n++}
   const t=c.currentTime;v.s.playbackRate.setTargetAtTime(CS().rateT(T,r),t,.25);v.g.gain.setTargetAtTime(Math.min(1,T.g[0]*(H.med?H.med():1)),t,.2)}catch(e){bad('เสียงเครื่องในรถ',e)}};
 const cab=()=>{if(!RI.on)return null;const q=carT();return RI.k==='bus'?{g:.5,lp:1700}:q?{g:q.T.cab[0],lp:q.T.cab[1]}:null};
 const rideT=now=>{const V=TF().LS().V,u=RI.u&&V.includes(RI.u)&&!RI.u.gone?RI.u:V.find(v=>v.id===RI.id&&!v.gone);
   if(dst(RI.x,RI.y)>3){if(u)u.rider=0;endIn();return}/* ถูกพาไปที่อื่น (หมดสติ วาร์ปกลับบ้าน) ไม่ดึงกลับ */
   if(!u){if(!RI.ms)RI.ms=now;if(now-RI.ms>2500){R.miss++;alight(RI.k==='bus'?'รถคันนี้หมดระยะแล้ว คุณลงที่ทางเท้าใกล้สุด':'แท็กซี่ไปต่อไม่ได้ คุณลงที่ทางเท้าใกล้สุด ไม่เสียเงิน')}return}
   RI.ms=0;RI.u=u;u.rider=1;if(walk){walk=false;goal=null}if(now-RI.pay>3000){RI.pay=now;memo(1)}vTick();if(RI.k==='bus')busT(u,now);else taxiT(u,now)};
 /* ---------- สะพานลอย OV: p ก้าวที่เท่าไร (บันไดขึ้น UPN ขั้น พื้นสะพาน n บันไดลง UPN ขั้น) au เดินเอง ---------- */
 const O0=()=>({on:0,a:null,b:null,n:0,p:0,au:0,t:0,cT:0,z:'',d:''}),OV=O0();let oi=0;
 const ovC=p=>{const k=Math.max(0,Math.min(OV.n,p-UPN))/Math.max(1,OV.n);return [Math.round(OV.a[0]+(OV.b[0]-OV.a[0])*k),Math.round(OV.a[1]+(OV.b[1]-OV.a[1])*k)]},onSt=()=>OV.p<=UPN||OV.p>UPN+OV.n;
 const ovEnd=t=>{const q=OV.p>UPN?OV.b:OV.a;if(oi){clearInterval(oi);oi=0}const was=OV.on;Object.assign(OV,O0());if(was&&t!==null){if(S.x!==q[0]||S.y!==q[1])goTo(q[0],q[1]);if(t)tell(t,1)}};
 const ovS=d=>{if(!OV.on)return;const p=OV.p+d,top=UPN*2+OV.n;if(p<=0)return ovEnd('ลงบันไดกลับมาที่เดิมแล้ว');if(p>=top){R.over++;OV.p=top;foot(STAIR);return ovEnd('ถึงอีกฝั่งของถนนแล้ว')}OV.p=p;OV.t=Date.now();const c=ovC(p),f=OV.b[1]>OV.a[1]?4:OV.b[1]<OV.a[1]?0:OV.b[0]>OV.a[0]?2:6,g=d>0?f:(f+4)%8;if(c[0]!==S.x||c[1]!==S.y)goTo(c[0],c[1],g);foot(onSt()?STAIR:DECK);
   if(OV.t-OV.cT>(onSt()?330:1200)){OV.cT=OV.t;mp(onSt()?'rds':'rdv')}if(d>0&&p===UPN+1)tell('บนสะพานลอย ข้ามไปทาง'+OV.d+' '+OV.n+' ก้าว');if(d>0&&p===UPN+OV.n+1)tell('ลงบันได')};
 const ovGo=()=>{if(oi)clearInterval(oi);oi=setInterval(()=>{try{if(!OV.on){clearInterval(oi);oi=0;return}if(dst(...ovC(OV.p))>2||MW.zid!==OV.z)return ovEnd(null);if(OV.au)ovS(1);else OV.t=Date.now()}catch(e){bad('เดินบนสะพานลอย',e);ovEnd('')}},170)};
 const over=(w,o)=>{try{if(OV.on||RI.on)return true;const b=busy();if(b){tell(b,1);return true}dropH('');try{walk=false;goal=null}catch(e){}const n=Math.max(Math.abs(o.x-w.x),Math.abs(o.y-w.y));Object.assign(OV,O0(),{on:1,a:[w.x,w.y],b:[o.x,o.y],n,au:1,t:Date.now(),z:MW.zid,d:Math.abs(o.y-w.y)>=Math.abs(o.x-w.x)?(o.y>w.y?'ใต้':'เหนือ'):(o.x>w.x?'ตะวันออก':'ตะวันตก')});goTo(w.x,w.y);ovGo();mp('rdv');tell('ขึ้นบันไดสะพานลอย'+MW.hint('ovgo','ลูกศรขึ้นลงเดินเอง Enter เดินต่ออัตโนมัติ',''),1);return true}catch(e){bad('สะพานลอย',e);return true}};
 const ovK=a=>{if(a==='enter'||a==='go'){OV.au=OV.au?0:1;tell(OV.au?'เดินต่อ':'หยุด',1);return true}if(a==='fwd'||a==='back'){OV.au=0;ovS(a==='fwd'?1:-1);return true}if(a==='esc'){OV.au=0;tell('หยุด อีก '+(UPN*2+OV.n-OV.p)+' ก้าวถึงพื้น',1);return true}return a==='left'||a==='right'};
 /* ---------- ปุ่ม: ตัวกั้นคำสั่งของร่างคนธรรมดาเรียกก่อนระบบอื่น ---------- */
 const MV={fwd:1,back:1,left:1,right:1,go:1,enter:1,esc:1};
 const key=a=>{try{if(!MV[a])return false;if(OV.on)return ovK(a);if(RI.on)return RI.k==='bus'?busK(a):taxiK(a);if(HL.on&&HL.arr&&a==='enter'&&!HL.go&&(dst(HL.st.d[0],HL.st.d[1])<=6||dst(HL.w.x,HL.w.y)<=3)){getIn();return true}return false}catch(e){bad('ปุ่มบนรถรับส่ง',e);return false}};
 /* ---------- ผู้เล่นคนอื่น: รหัสที่ส่งมา เรียกรถคันเดียวกันมาที่จุดเดียวกันบนเครื่องของเรา ---------- */
 const OVP=new Map(),up9=u=>{const q=OVP.get(u);return !!q&&Date.now()-q.t<3500};
 const stNear=(k,x,y)=>{let b=null,d=99;for(const w of W){if(!w||!(k==='bus'?w.npc==='mwpbs'||w.npc==='mwbus':w.npc==='mwptx')||Math.abs(w.x-x)>70||Math.abs(w.y-y)>70)continue;const s=stopOf(w);if(!s||!s.d)continue;const e=Math.min(Math.hypot(w.x-x,w.y-y),Math.hypot(s.d[0]-x,s.d[1]-y));if(e<14&&e<d){d=e;b=s}}return b};
 const rx=(o,cd,x,y)=>{try{const u=uOf(o);if(!u||!MW.inMw)return true;R.rx++;const now=Date.now();
   if(cd==='rdv'||cd==='rds'){OVP.set(u,{x,y,t:now});if(cd==='rds'){const A=AUS(),f=A&&A.stepF?A.stepF(STAIR):'';if(f){HOOK.sndAt(f,x,y,30,.5);setTimeout(()=>{try{HOOK.sndAt(A.stepF(STAIR),x,y,30,.5)}catch(e){}},170)}}return true}
   if(cd==='rdb'||cd==='rdt'){const k=cd==='rdb'?'bus':'taxi',h=RH.get(u);if(h&&h.k===k&&Math.hypot(h.x-x,h.y-y)<9){h.t=now;h.x=x;h.y=y;return true}const z=MW.zone(x,y),st=z&&z.id===MW.zid?stNear(k,x,y):null;if(st&&RH.size<12)RH.set(u,{k,x,y,t:now,t0:now,st,b:0});rqSync();return true}
   if(cd==='rdk'){const h=RH.get(u),T=TF();if(h&&!h.b){h.t=now;const v=h.v,near=v&&!v.gone&&(h.k==='bus'?dockAt(v,h.st):v.cz&&v.cz.ph===1)||v&&!v.gone&&now-(h.nT||h.kT||now)<9000/* B402-06: คันที่ถนนโล่งแต่ไม่ขยับ 9 วินาที นับว่าติด เปลี่ยนคัน */&&v.ln===h.st.ln&&h.st.s-v.s>-3&&h.st.s-v.s<110&&T.clrTo(v.ln,v.s,h.st.s);if(!h.kT)h.kT=now;if(!near&&now-(h.nT||0)>6000&&MW.zid===T.cid()){const q=T.svcPut({id:(h.k==='bus'?'b':'t')+u,t:h.k,ln:h.st.ln,s:h.st.s,nr:now-h.kT>3500?2:1});if(q){h.v=q;h.nT=now}}}return true}/* รอบ 388: รถของเขาจอดแล้ว ของเรายังติดอยู่ไกล ให้คันที่ใกล้กว่าและไม่ติดไฟแดงมาถึงทันกัน (B388-09) */
   const h=RH.get(u);if(cd==='rdg'&&h){if(h.k==='taxi'){const q=TF().svcOf('t'+u);if(q&&!q.rider)q.gone=1;RH.delete(u)}else{h.b=now;h.t=now}rqSync()}
   if(cd==='rdl'&&h){const q=h.v;if(q&&q.bsT&&!q.rider)q.bsD=Math.max(1500,simT()-q.bsT);RH.delete(u);rqSync()}
   if(cd==='rdo'&&MW.zid===TF().cid()){const q=gz(MW.zid);if(q){const l=x-q.V.X0,t=y-q.V.Y0;let b=null;for(const i of q.G.order){const L=q.G.lane[i],s=q.G.sAt(L,l,t),d=Math.hypot(l-L.ax-L.dx*s,t-L.ay-L.dy*s);if(L.kerb&&s>8&&s<L.len-20&&d<8&&(!b||d<b.d))b={i,s,d}}if(b&&TF().LS().by&&!(TF().LS().by[b.i]||[]).some(v=>Math.abs(v.s-b.s)<9))TF().add('taxi',b.i,b.s+2,0)}}return true}catch(e){bad('รถรับส่งของผู้เล่นคนอื่น',e);return true}};
 window.__MWRDRX=rx;
 const othT=now=>{RH.forEach((h,u)=>{if(now-h.t>(h.b?26000:5000)||h.st.z!==MW.zid){freeU(TF().svcOf((h.k==='bus'?'b':'t')+u));RH.delete(u);rqSync();return}if(h.b){if(h.v&&h.v.bsT&&!h.v.gone)hold(h.v,1500);return}h.v=fetch9(h.k,h.st,u,h.t0);if(h.v&&h.k==='taxi'&&h.v.cz&&h.v.cz.ph===1)h.v.cz.kT=simT()});OVP.forEach((q,u)=>{if(now-q.t>6000)OVP.delete(u)})};
 /* พื้นที่เหยียบ: ในรถเมล์ บนสะพานลอย ทั้งของเราและของคนอื่น (MW.surf ของ worldSystem.js ถามก่อน) */
 const sfAt=(x,y)=>{if(x===S.x&&y===S.y){if(OV.on)return onSt()?STAIR:DECK;if(RI.on)return FLOOR}if(OVP.size){const now=Date.now();for(const q of OVP.values())if(now-q.t<3000&&Math.abs(q.x-x)<=12&&Math.abs(q.y-y)<=12){const z=MW.zone(x,y),V=z&&z.id!=='mw1'?DS().cvOf(z.id):null,p=V&&V.loc(x,y);if(p&&!walkT({V},p[0],p[1]))return DECK}}return ''};
 /* ---------- ลูป ---------- */
 let rT=0;const tick=now=>{try{if(!MW.inMw)return;if(now-rT>2000){rT=now;if(TF().RQS.length)rqSync()}if(RH.size||OVP.size)othT(now);if(RI.on)return rideT(now);if(VO.v)vOff(1);if(HL.on)waitT(now)}catch(e){bad('ลูปรถรับส่ง',e)}};
 const reset=()=>{if(RI.on){if(RI.u)RI.u.rider=0;endIn()}Object.assign(HL,H0());ovEnd(null);RH.clear();OVP.clear();vOff(1);try{TF().RQS.length=0}catch(e){}};
 /* ปิดเกมตอนอยู่บนรถ กลับมาจะยืนกลางถนน ให้ขึ้นทางเท้าข้างทางก่อน */
 const back=()=>{try{const q=JSON.parse(localStorage.getItem('ipo_mwride')||'null');if(!q)return;memo(0);if(Array.isArray(q)&&Date.now()-q[2]<864e5&&Math.hypot(S.x-q[0],S.y-q[1])<60&&MW.zone(S.x,S.y)){const p=kerbAt(null,S.x,S.y);if(p[0]!==S.x||p[1]!==S.y){goTo(p[0],p[1]);tell('ลงจากรถแล้ว ยืนที่ทางเท้าข้างทาง')}}}catch(e){}};
 /* ---------- ทดสอบตัวเอง ---------- */
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{const M=adj(),Z=CAP()&&CAP().zones?Array.from(CAP().zones.keys()):[];if(Z.length){let no=0;Z.forEach(a=>Z.filter((b,i)=>i%5===0).forEach(b=>{if(a===b)return;const o=CAP().zones.get(b),d={z:b,x:o.X0+300,y:o.Y0+250},k=CAP().zones.get(a).o.k;(k==='c'?['E','W','N','S']:k==='t'?['W','S']:['E','W']).forEach(h=>{if(!Object.values(M[a]||{}).length||!nextDir(a,h,d))no++})}));T(no===0,'แท็กซี่หาทางไปบางย่านไม่ได้ '+no)}
    {const f=CPL()&&CPL().fare;T(!f||f('bus',0)===BF,'ค่ารถเมล์เริ่มต้นสองไฟล์ไม่ตรงกัน')}T(CAPD<(TF().DW0+TF().DW1+10000),'เวลารอคนขึ้นนานกว่าที่ตัวกันยอม');for(let i=0;i<40;i++){const q=seats({id:'t'+i,P:{len:12}});T(q.n===9&&q.o.length===18&&q.o.filter(x=>!x).length>=3,'เบาะในรถเมล์ผิด '+i)}
    ['ถึงอีกฝั่งของถนนแล้ว','ขึ้นบันไดสะพานลอย','รถเมล์จอดที่ป้ายแล้ว ไปทางเหนือ','ขึ้นแท็กซี่แล้ว ไปวัด','ลงแล้ว ที่ทางเท้า','นั่งเบาะซ้ายแถว 2','รถออกแล้ว','ถึงป้ายรถเมล์ กด Enter ลง'].forEach(t=>T(!MW.txtBad(t),'ข้อความเสีย '+t))}catch(e){F.push('ตัวตรวจรถรับส่งพัง '+e.message)}return F};
 /* ---------- ข่าว F5 รอบ 388 เปิดคู่มือเมืองหลวงเรื่องการเดินทาง (ข้อความอยู่ที่ GD391 ใน capitalSystem.js ที่เดียว) ---------- */
 const H388='รอบ 388: รถเมล์ แท็กซี่ และสะพานลอยเป็นของจริง',NB388=['รถเมล์มาจอดรับที่ป้าย ขึ้นไปเดินหาเบาะ กด Z นั่ง แล้วรถค่อยๆ ออก จอดตามป้าย','แท็กซี่ขับมารับถึงจุดจอด วิ่งตามถนนจริงไปส่ง ลงกลางทางได้','ค่ารถคิดตามระยะทาง รถเมล์เริ่ม 8 บาท แท็กซี่เริ่ม 35 บาท','สะพานลอยเดินข้ามทีละก้าว ไม่ต้องรอไฟ'];
 const gOpen388=()=>{try{const C=CAP();C.gSub385(C.GL385().findIndex(q=>/การเดินทาง$/.test(q[0])))}catch(e){bad('เปิดคู่มือการเดินทาง',e)}},newsOk388=()=>{try{return NEWS.filter(n=>n&&n.gd==='r388').length===1&&!!window.__GOPEN&&window.__GOPEN.r388===gOpen388}catch(e){return true}};
 const nPut388=()=>{try{const G=window.__GOPEN=window.__GOPEN||{};G.r388=gOpen388;if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r388'&&n.h===H388))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_SYS],gd:'r388',h:H388,b:NB388.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 388',e);return 0}};
 MW.reg('ride',{R,HL,RI,OV,RH,OVP,VO,zKey,ctx,on,off9,up9,sfAt,cab,bus,taxi,over,waiting,stTxt,key,tick,rx,stopOf,kerbPt,kerbAt,snap,seats,ocp,adj,nextDir,dropOf,docked,ahead,getIn,alight,dropH,rqSync,ovS,reset,back,selfT,
  H388,NB388,gOpen388,nPut388,newsOk388,ALLT:()=>[H388,...NB388],
  start:()=>{setTimeout(back,2500);nPut388();setTimeout(nPut388,3400)},leave:reset,dgh:is=>{selfT().slice(0,3).forEach(w=>is.push('รถรับส่ง: '+w))}});
 const Q=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'ride'},o||{}));
 Q('rsv_self','แท็กซี่ไปได้ทุกย่าน เบาะรถเมล์และข้อความถูกต้อง',()=>selfT().length===0,null,{s:1});
 const onOk=()=>!RI.on||!!RI.u&&TF().LS().V.includes(RI.u)||RI.ms>0&&Date.now()-RI.ms<5000,lost=()=>{alight('รถคันนี้หมดระยะแล้ว คุณลงที่ทางเท้าใกล้สุด')};
 Q('rsv_on','นั่งแท็กซี่อยู่ คันนั้นต้องยังวิ่งอยู่จริง',()=>RI.k!=='taxi'||onOk(),lost,{g:4000});/* ของรถเมล์คือ sg_bus ใน signalSystem.js */
 MW.sys.ride.onOk=onOk;MW.sys.ride.lost=lost;
 Q('rsv_warp','กฎเหล็กข้อ 62: นั่งรถรับส่งตำแหน่งต้องไม่กระโดด',()=>R.jump===0,()=>{R.jump=0},{g:500});
 Q('rsv_rider','ไม่มีรถในจราจรที่ค้างว่ามีเรานั่งอยู่ทั้งที่ลงแล้ว',()=>RI.on||!TF().LS().V.some(u=>u.rider),()=>{TF().LS().V.forEach(u=>{u.rider=0;u.nv=null})},{g:1500});
 Q('rsv_rq','จุดจอดที่มีคนเรียกต้องมีคนรออยู่จริง',()=>TF().RQS.every(q=>HL.on&&HL.st&&HL.st.id===q.id&&HL.st.z===q.z||Array.from(RH.values()).some(h=>h.st&&h.st.id===q.id)||TF().LS().V.some(u=>u.bsT&&(u.bs||{})[q.id]===1)),()=>{rqSync()},{g:3000});
 Q('rsv_wait','รอรถรับส่งไม่ค้างเกินสี่นาที',()=>!HL.on||Date.now()-HL.t0<240000||HL.arr===1,()=>{dropH('ตอนนี้ยังไม่มีรถว่าง ลองเรียกใหม่อีกครั้ง')},{g:1000});
 Q('rsv_over','เดินบนสะพานลอยไม่ค้างกลางทาง',()=>!OV.on||Date.now()-OV.t<4000,()=>{OV.t=Date.now();ovGo()},{g:1000});
 Q('rsv_rx','เครื่องนี้ได้ยินรถรับส่งที่ผู้เล่นคนอื่นเรียก',()=>window.__MWRDRX===rx,()=>{window.__MWRDRX=rx});
 Q('rsv_vo','เสียงเครื่องในรถรับส่งหยุดเมื่อลงจากรถ',()=>RI.on||!VO.v,()=>{vOff(1)},{g:1500});
 Q('rsv_news','ข่าวรอบ 388 อยู่ครบและเปิดคู่มือได้',()=>!MW.started||Date.now()-MW.started<9000||newsOk388(),()=>{nPut388()},{g:4000});
})()}catch(e){console.error('R388 ride',e);try{bugLog('รอบ 388','รถรับส่งตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('ride','ตั้งไฟล์',e)}catch(x){}}
