/* ===== รอบ 266 โลกปัจจุบัน ไฟล์ src/modern/systems/weatherSystem.js ฝน ฟ้าร้อง พื้นเปียก ตัวเปียก และร่ม
   คำสั่งผู้บงการ 22 ธ.ค. 2569 13:52 "ฝนก็ต้องมีตกแบบเบาๆ ตกแบบแรงๆ น้ำเปียกถนน เอาเหมือนโลกจริง เดินไปแล้วก็เหยียบน้ำแฉะ ต้องหญ้าอะไรเยอะแยะ แล้วก็ฟ้าร้องฟ้าผ่า"
   หลักการ (แบบเดียวกับจราจร รถไฟ และเรือของเกม): ทุกอย่างคิดจากเวลาเซิร์ฟเวอร์ ทุกเครื่องได้ฝนเม็ดเดียวกัน ฟ้าผ่าครั้งเดียวกัน แอ่งน้ำจุดเดียวกัน โดยไม่ส่งข้อมูลออนไลน์เพิ่มแม้แต่ไบต์เดียว
   1 ฝน: 2 ภาค (กรุงเทพฯ และอยุธยา) โอกาสฝนต่อวันตามจำนวนวันฝนตกเฉลี่ยรายเดือนจริงของกรุงเทพฯ แต่ไม่ต่ำกว่าร้อยละ 25 (เกมตั้งเอง ให้ผู้เล่นเจอฝนได้แม้หน้าหนาว) ส่วนใหญ่ตกบ่ายถึงค่ำ
     3 ระดับ เบา ปานกลาง หนัก ค่อยๆ แรงขึ้น แรงเบาสลับ แล้วค่อยๆ ซา ฝนหนักมีฟ้าร้องฟ้าผ่า
   2 พื้นเปียก: ความเปียกและแอ่งน้ำสะสมตามฝนจริงนาทีต่อนาที แห้งใน 3 นาทีจริงตอนแดดจ้า 5 นาทีเช้าเย็น 10 นาทีกลางคืน เดินบนถนนเปียก แอ่งน้ำ หญ้าแฉะ ได้เสียงเท้าคนละชุด ทั้งของตัวเองและของคนอื่น
   3 ที่กำบัง: กลางแจ้ง ใต้หลังคา ในรถ ในอาคาร ใต้ร่ม เสียงฝนต่างกัน
   4 ร่ม: ซื้อที่ร้านสะดวกซื้อ ใช้จากกระเป๋าที่เดียว เข้าอาคารหุบเอง ออกไปกลางฝนกางเอง
   5 ตัวเปียก: ตากฝนนานตัวเปียก สดชื่นลดเร็วขึ้น เข้าที่ร่มแล้วค่อยๆ แห้ง
   ห้าม: ส่งสภาพอากาศขึ้นฐานข้อมูล / ใช้ Math.random กับสิ่งที่ทุกเครื่องต้องเห็นตรงกัน / พูดชื่อสถานที่ในประกาศ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DAYMS=86400000,TZ=25200000,FLOOR=.25;
 /* จำนวนวันฝนตกเฉลี่ยรายเดือน และอุณหภูมิต่ำสุด สูงสุดเฉลี่ยรายเดือนของกรุงเทพฯ (มกราคมถึงธันวาคม ค่าเฉลี่ย พ.ศ. 2534 ถึง 2563 จาก climatestotravel.com อ่าน 22 ธ.ค. 2569) */
 const RD=[2,2,4,7,16,16,17,20,21,18,6,1],DM=[31,28,31,30,31,30,31,31,30,31,30,31];
 const TMIN=[23.3,24.8,26.3,27.2,26.9,26.4,26.1,25.9,25.4,25.1,24.7,23.1],TMAX=[32.7,33.7,34.7,35.8,35.1,34.1,33.5,33.3,33.2,33,33.1,32.3];
 const WX={err:0,T:0,lv:null,hv:0,sn:0,rg:-1,tst:null,on:0,sh:'',nMsg:0,nTh:0,nStep:0,q:-1,ev:null,wT:0,nwT:0,okT:0};
 const bad=(w,e)=>{WX.err++;MW.er('wx',w,e)};
 const TM=()=>MW.sys.time,AUS=()=>MW.sys.audio,AU=()=>window.__AUDIO,STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world;
 const db=v=>Math.pow(10,v/20),cl=(v,a,b)=>v<a?a:v>b?b:v;
 /* ตัวสุ่มจากเลขจำนวนเต็ม (ไม่ใช้ Math.random): เครื่องไหนก็ได้ผลเดียวกัน */
 const hs=(a,b,c)=>{let h=(Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2246822519))|0;h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^(h>>>16))>>>0)/4294967296};
 /* ---------- เวลา: นาทีของเกมนับจากจุดเริ่มเวลาสากล ตามนาฬิกาไทย ---------- */
 const gms=()=>{const T=TM(),v=T?+T.gNow():Date.now();return Number.isFinite(v)?v:Date.now()},mOf=t=>(t+TZ)/60000,rate=()=>{const T=TM();return T&&+T.RATE>0?+T.RATE:24};
 const AYZ={mw3:1,mw4:1,mwy1:1,mwf1:1,mwk1:1,mwh1:1,mwt1:1},rgOf=id=>AYZ[id]?1:0,rgAt=(x,y)=>{try{const z=MW.zone(x,y);return z?rgOf(z.id):0}catch(e){return 0}},rgMe=()=>rgAt(S.x,S.y);
 /* ---------- ฝนของแต่ละวัน ---------- */
 const SHC=new Map(),capMap=(M,n)=>{while(M.size>n)M.delete(M.keys().next().value)};
 const showers=(r,d)=>{const key=r+':'+d;let L=SHC.get(key);if(L)return L;L=[];const mo=new Date(d*DAYMS).getUTCMonth(),s0=r*7919+11,p=Math.max(FLOOR,RD[mo]/DM[mo]);
  if(hs(s0,d,1)<p){const n=hs(s0,d,2)<.25?2:1,wet=mo>=4&&mo<=9;let last=-1e9;
   for(let i=0;i<n;i++){const q=k=>hs(s0,d,10+i*20+k);let s=q(0)<.7?840+q(1)*420:q(1)*1439;const du=90+q(2)*210;if(s<last+60)s=last+60;
    const u=q(3);let k,pk;if(u<(wet?.3:.38)){k=1;pk=.16+q(4)*.15}else if(u<(wet?.62:.7)){k=2;pk=.45+q(4)*.2}else{k=3;pk=.85+q(4)*.15}
    L.push({a:d*1440+s,b:d*1440+s+du,k,pk,th:k===3?1:k===2&&q(5)<.35?.35:0,ru:k===3?6+q(6)*10:12+q(6)*18,fa:25+q(7)*40,f1:q(8)*6.28,f2:q(9)*6.28});last=s+du}}
  SHC.set(key,L);capMap(SHC,240);return L};
 const inten=(w,m)=>{if(m<=w.a||m>=w.b)return 0;const x=m-w.a,e=Math.min(1,x/w.ru)*Math.min(1,(w.b-m)/w.fa);return w.pk*Math.sin(Math.min(1,e)*Math.PI/2)*(1-.2*(.5+.5*Math.sin(x/17+w.f1))-.12*(.5+.5*Math.sin(x/7.3+w.f2)))};
 /* ฝนที่นาที m: ความแรง 0 ถึง 1 และค่าฟ้าร้องของฝนก้อนที่แรงที่สุด (ฝนข้ามเที่ยงคืนนับจากวันก่อนด้วย) */
 const rainM=(r,m)=>{const d=Math.floor(m/1440);let I=0,th=0;for(let q=d-1;q<=d;q++)for(const w of showers(r,q)){const i=inten(w,m);if(i>I){I=i;th=w.th}}return [I,th]};
 /* ---------- ความเปียกและแอ่งน้ำ: ไล่ทีละนาทีตั้งแต่ 2 วันก่อน (จำไว้ทีละวัน) ---------- */
 const DRY=m=>{const h=(((m%1440)+1440)%1440)/60;return h>=10&&h<16?1/72:h>=6&&h<18?1/120:1/240};/* ต่อนาทีของเกม = แห้งใน 3 5 10 นาทีจริง */
 const DC=new Map();
 const day=(r,d)=>{const key=r+':'+d;let B=DC.get(key);if(B)return B;let W=0,U=0;B={W:new Float32Array(1440),U:new Float32Array(1440)};const any=[d-3,d-2,d-1,d].some(q=>showers(r,q).length>0);
  if(any)for(let m=(d-2)*1440,e=(d+1)*1440,z=d*1440;m<e;m++){const I=rainM(r,m)[0];if(I>=.03){W=Math.min(1,W+.04+I*.35);U=I<.33?Math.max(U,Math.min(.25,U+.006)):Math.min(1,U+(I-.2)*.06)}else{const k=DRY(m);W=Math.max(0,W-k);U=Math.max(0,U-k*.6);if(W<=0)U=0}if(m>=z){B.W[m-z]=W;B.U[m-z]=U}}
  DC.set(key,B);capMap(DC,8);return B};
 const lvOf=I=>I<.03?0:I<.33?1:I<.6?2:3;
 const at=(r,t)=>{const m=mOf(t),q=rainM(r,m),B=day(r,Math.floor(m/1440)),i=cl(Math.floor(((m%1440)+1440)%1440),0,1439);return {m,I:q[0],th:q[1],W:B.W[i],U:B.U[i]}};
 /* ค่าปัจจุบันของภาค (จำไว้ 0.4 วินาที) บัญชีผู้ดูแลสั่งอากาศทดสอบในเครื่องตัวเองได้ (WX.tst) */
 const CU=[null,null];
 const cur=r=>{const n=Date.now();if(WX.tst){const T=WX.tst;return {m:mOf(gms()),I:T.I,th:T.th,W:T.W,U:T.U}}let c=CU[r];if(!c||n-c.n>400||n<c.n){c=at(r,gms());c.n=n;CU[r]=c}return c};
 /* ฝนก้อนถัดไปที่ยังไม่เริ่ม ภายใน lim นาทีของเกม */
 const nextW=(r,m,lim)=>{const d=Math.floor(m/1440);for(let q=d-1;q<=Math.floor((m+lim)/1440);q++)for(const w of showers(r,q))if(w.a>m&&w.a<=m+lim)return w;return null};
 const nowW=(r,m)=>{const d=Math.floor(m/1440);let o=null;for(let q=d-1;q<=d;q++)for(const w of showers(r,q))if(w.a<=m&&w.b>m&&(!o||w.b>o.b))o=w;return o};
 const SOON=24,soon=(r,m)=>!WX.tst&&!!nextW(r,m,SOON);/* 24 นาทีของเกม = 1 นาทีจริง */
 /* ฝนตกครั้งแรกในช่วงเวลาเซิร์ฟเวอร์ t0 ถึง t1 (สวนผักใช้: ฝนรดน้ำให้แปลง) คืนเวลาเซิร์ฟเวอร์ หรือ 0 ถ้าไม่ตก ฝนเบามากไม่นับ */
 const rainFrom=(r,t0,t1)=>{try{if(WX.tst)return 0;/* สั่งอากาศทดสอบอยู่ (ผู้ดูแล หรือชุดทดสอบเรื่องอื่นที่ต้องได้ฟ้าใส) ฝนตามตารางจริงไม่รดน้ำให้ ไม่อย่างนั้นผลผลิตในชุดทดสอบสวนผักเปลี่ยนตามฝน (ด่าน t_farm257 ค9 จับได้) */const T=TM();if(!T||!(t1>t0))return 0;const m0=mOf(T.gOf(t0)),m1=mOf(T.gOf(t1));for(let d=Math.floor(m0/1440)-1;d<=Math.floor(m1/1440);d++)for(const w of showers(r,d)){const a=Math.max(m0,w.a+w.ru),b=Math.min(m1,w.b-w.fa*.6);if(a<b)return Math.round(t0+(a-m0)*60000/rate())}return 0}catch(e){bad('หาฝนย้อนหลัง',e);return 0}};
 /* ---------- อุณหภูมิ: ต่ำสุดราว 6 นาฬิกา สูงสุดราว 14 นาฬิกา ฝนทำให้เย็นลง ---------- */
 const temp=(r,m,I,W)=>{const d=Math.floor(m/1440),mo=new Date(d*DAYMS).getUTCMonth(),h=(m%1440)/60,j=(hs(r*31+5,d,3)-.5)*2.4,f=h>=6&&h<=14?.5-.5*Math.cos(Math.PI*(h-6)/8):.5+.5*Math.cos(Math.PI*((h<6?h+24:h)-14)/16);return Math.round(TMIN[mo]+j+(TMAX[mo]-TMIN[mo])*f-3*I-2.5*W)};
 /* ---------- ข้อความ (สั้น ไม่มีชื่อสถานที่) ---------- */
 const TX={0:'',1:'ฝนตกเบาๆ',2:'ฝนตก',3:'ฝนตกหนัก',soon:'ฟ้าครึ้ม',start:'ฝนเริ่มตก',stop:'ฝนหยุดแล้ว',wet:'พื้นเปียก',day:'ท้องฟ้าโปร่ง',bwet:'ตัวเปียก',bdry:'ตัวแห้งแล้ว',open:'กางร่มแล้ว',shut:'หุบร่มแล้ว',later:'ออกข้างนอกแล้วร่มจะกางเอง',ride:'ขี่รถอยู่ กางร่มไม่ได้'};
 const skyTxt=(r,c)=>{const l=lvOf(c.I);return l?TX[l]+(l>1&&c.th>0?' ฟ้าร้อง':''):soon(r,c.m)?TX.soon:c.W>=.3?TX.wet:TX.day};
 const nowTxt=()=>{try{const r=rgMe(),c=cur(r);return skyTxt(r,c)+' '+temp(r,c.m,c.I,c.W)+' องศา'}catch(e){bad('บอกอากาศ',e);return ''}};
 const hTxt=m=>{const h=Math.floor((m%1440)/60);return h===0?'เที่ยงคืน':h===12?'เที่ยงวัน':h+' นาฬิกา'},realM=q=>Math.max(1,Math.round(q/rate()));
 const foreL=()=>{const o=[];try{const r=rgMe(),c=cur(r),m=c.m,d=Math.floor(m/1440),mo=new Date(d*DAYMS).getUTCMonth(),j=(hs(r*31+5,d,3)-.5)*2.4;o.push('ตอนนี้ '+nowTxt(),'วันนี้ต่ำสุด '+Math.round(TMIN[mo]+j)+' สูงสุด '+Math.round(TMAX[mo]+j)+' องศา');
   const w=nowW(r,m);if(w)o.push('ฝนจะหยุดในอีก '+realM(w.b-m)+' นาที');
   const e=(d+1)*1440,n=nextW(r,m,e-m);o.push(n?TX[n.k]+' ราว '+hTxt(n.a)+' อีก '+realM(n.a-m)+' นาที':w?'หลังจากนี้วันนี้ไม่มีฝนแล้ว':'วันนี้ไม่มีฝน');
   const L=showers(r,d+1);o.push(L.length?'พรุ่งนี้'+TX[L[0].k]+' ราว '+hTxt(L[0].a):'พรุ่งนี้ไม่มีฝน')}catch(e){bad('พยากรณ์อากาศ',e)}return o};
 const fore=bk=>MW.read('พยากรณ์อากาศ',foreL(),'wxfore',bk);
 /* ---------- พื้นเปียก แอ่งน้ำ หญ้าแฉะ: เฉพาะพื้นกลางแจ้ง ตัวต้นฉบับ surfAt ของเกมถาม MW.wetAt ทุกก้าว ทั้งก้าวของตัวเอง ของคนอื่น และของชาวเมือง ---------- */
 const HARD=['m5road_main','m5road_vil','m5cross','m5side_main','m5side_vil','m5plaza_portal','m5path','m5plaza_park','m5fit','m5plaza_store','m5plaza_cafe','m5yard_rental','m5plaza_condo','m5fac_deck','m6road_soi','m6side_soi','m6plaza_sta','m6rs_yard','m6rs_bank','m6rs_trk','m6is_yard','m6is_brick','m8rod','m8sid'],GRASS=['m5grass','m6is_lawn'],GRAV=['m5gravel'];
 const OPEN={};HARD.forEach(k=>{OPEN[k]='m5wet'});GRASS.forEach(k=>{OPEN[k]='m5sog'});GRAV.forEach(k=>{OPEN[k]='m5mud'});/* กรวดและดินเปียกจนแฉะเป็นโคลน */
 const ROOF={m6sta_hall:1,m6sta_plat:1,m6sta_stair:1,m6sky:1,m6rs_hall:1,m6rs_plat:1,m6rs_pier:1,m6is_market:1,m6is_deck:1,m6is_tuk:1,m5room_balc:1,m8rof:1};/* มีหลังคา ไม่มีผนัง: พื้นแห้ง ได้ยินฝนบนหลังคา */
 const IN9=['m5floor_store','m5staff_store','m5door_shop','m5floor_cafe','m5staff_cafe','m5lobby','m5cab','m5hall','m5room_wood','m5room_tile','m5room_bath','m5fac_land','m5fac_gym','m6is_wihan','m6wh_floor','m6rs_coach','m8til','m8mar','m8wod','m8crp','m8con','m8mat'];/* ในอาคารและในตู้รถไฟ */
 /* พื้นทุกแบบของโลกปัจจุบันต้องอยู่ชั้นเดียวพอดี กลางแจ้ง ใต้หลังคา หรือในอาคาร เพิ่มพื้นใหม่แล้วลืมจัดชั้น ตัวตรวจ wx_cls ฟ้อง */
 const clsBad=()=>{const o=[];try{const A9=AUS(),D9=MW.sys.dist,K=Object.keys((A9&&A9.FS)||{}).concat(Object.keys((D9&&D9.SFX)||{}));if(K.length<30)o.push('อ่านตารางพื้นไม่ได้');K.forEach(k=>{if((OPEN[k]?1:0)+(ROOF[k]?1:0)+(IN9.includes(k)?1:0)!==1)o.push(k)})}catch(e){o.push('พัง '+e.message)}return o};
 const PUD=.24,WETAT=.3,low=(x,y)=>hs(77,x>>1,y>>1);/* จุดต่ำของพื้นอยู่ที่เดิมเสมอ (ช่องละ 2 คูณ 2 ก้าว) ฝนยิ่งสะสม แอ่งยิ่งกว้าง มากสุดราว 1 ใน 4 ของพื้น */
 const wetAt=(k,x,y)=>{try{const g=OPEN[k];if(!g)return k;const c=cur(rgAt(x,y));if(c.U>.05&&low(x,y)<c.U*PUD)return k+'_p';if(c.W<(g==='m5mud'?.6:WETAT))return k;return k+'_w'}catch(e){return k}};
 const FTN={m5wet:5,m5pud:5,m5sog:5,m5mud:5},ftL=k=>{const L=[];for(let i=1;i<=FTN[k];i++)L.push('r_'+k+'_'+i);return L};
 const FSG=()=>{const A9=AUS();return A9&&A9.FSG>0?A9.FSG:.58},same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 const sfPut=()=>{let f=0;try{const U=AU(),g=FSG(),N=window.__SURF&&window.__SURF.SURFN;if(U&&U.FT)Object.keys(FTN).forEach(k=>{if(!same(U.FT[k],ftL(k))){U.FT[k]=ftL(k);f++}});
   Object.keys(OPEN).forEach(k=>[['_w',OPEN[k]],['_p','m5pud']].forEach(a=>{const q=k+a[0];if(U&&U.FSURF){const P=U.FSURF[q];if(!P||P.set!==a[1]||P.r!==1||P.g!==g){U.FSURF[q]={set:a[1],r:1,g};f++}}if(N&&N[k]&&N[q]!==N[k]){N[q]=N[k];f++}}))}catch(e){bad('ลงทะเบียนพื้นเปียก',e)}return f};
 const sfOk=()=>{try{const U=AU(),N=window.__SURF&&window.__SURF.SURFN;return !!U&&!!U.FSURF&&!!U.FT&&Object.keys(FTN).every(k=>same(U.FT[k],ftL(k)))&&Object.keys(OPEN).every(k=>['_w','_p'].every(a=>{const P=U.FSURF[k+a];return !!P&&P.set===(a==='_p'?'m5pud':OPEN[k])&&(!N||N[k+a]===N[k])}))}catch(e){return false}};
 /* ---------- ที่กำบัง ---------- */
 const shel=()=>{try{if(!EAR.in){/* รอบ 318: ฟังแทนเพื่อน ดูแต่พื้นที่เขายืน พาหนะของตัวเองไม่เกี่ยว */const C9=MW.sys.car;if(C9){if(C9.C&&C9.C.on)return C9.C.wp>.5?'cabo':'cab';if(C9.RD&&C9.RD.on)return C9.RD.wp>.5?'cabo':'cab'}
   const B9=MW.sys.bike;if(B9&&B9.B&&B9.B.on)return 'ride';const P9=MW.sys.phone;if(P9&&P9.RD&&P9.RD.ph==='ride')return 'ride';
   const T9=MW.sys.train;if(T9&&T9.TR&&T9.TR.on)return 'trn';const R9=MW.sys.rail;if(R9&&R9.on&&R9.on())return 'trn'}
   {const P9=MW.sys.pool,q9=P9?P9.out():null;if(q9!==null)return q9?'':'in'}/* รอบ 389: อยู่ในน้ำ ดูว่าสระกลางแจ้งหรือในอาคาร */const k=MW.surf(S.x,S.y);if(OPEN[k])return '';if(ROOF[k])return 'roof';if(k==='m6rs_coach')return 'trn';return 'in'}catch(e){return 'in'}};
 /* ---------- เสียงฝน: 3 ลูปไล่ตามความแรง และลูปฝนบนหลังคาหรือบนร่ม ผ่านตัวจัดชั้นลูปเดียวกับเสียงจราจร (HOOK.bedSet)
    ความดังของทุกไฟล์ (ค่ากลางช่วง 50 มิลลิวินาที) วัดตอนสร้างเสียง build266 / lvDb ความดังที่ผู้เล่นได้ยินกลางแจ้ง ฝนหนักดังใกล้เคียงเสียงรถชั่วโมงเร่งด่วน (ค่ากลาง -26 เดซิเบล วัดรอบ 265) แต่เบากว่าเสียงเท้า (-22) และรถที่ผ่านหน้า ---------- */
 const BEDS=[['mwwxa','r_wxrna_1',-19.9],['mwwxb','r_wxrnb_1',-20.4],['mwwxc','r_wxrnc_1',-20.2]],BR=['mwwxr','r_wxrof_1',-21.7];
 const LVD=[[0,-60],[.03,-48],[.12,-40],[.33,-35.5],[.6,-31.5],[1,-27]],lvDb=I=>{for(let i=1;i<LVD.length;i++)if(I<=LVD[i][0]){const a=LVD[i-1],b=LVD[i];return a[1]+(b[1]-a[1])*(I-a[0])/(b[0]-a[0])}return LVD[LVD.length-1][1]};
 /* ที่กำบัง: [ตัวคูณเสียงฝน, ตัดเสียงแหลม, ตัวคูณเสียงบนหลังคา, ตัดเสียงแหลมของหลังคา] */
 const SHT={'':[1,20000,0,0],ride:[1,20000,0,0],um:[.8,14000,.75,12000],roof:[.5,5200,.5,6000],cabo:[.5,9000,.45,5000],cab:[.1,900,.6,3500],trn:[.05,700,.3,2500],in:[.2,900,0,0]};
 const mixW=I=>{const p=I<=.2?0:I>=.8?2:(I-.2)/.3,a=Math.min(1,p),b=Math.max(0,p-1);return [Math.cos(a*Math.PI/2),p<=1?Math.sin(a*Math.PI/2):Math.cos(b*Math.PI/2),Math.sin(b*Math.PI/2)]};
 const beds=(I,sh,um)=>{const q=SHT[sh===''&&um?'um':sh]||SHT.in;if(!(I>=.03))return [[0,0],[0,0],[0,0],[0,0]];const L=lvDb(I),w=mixW(I);return BEDS.map((b,i)=>[w[i]*db(L-b[2])*q[0],q[1]]).concat([[db(L-BR[2])*q[2],q[3]]])};
 const off=()=>{if(!WX.on)return;WX.on=0;try{BEDS.concat([BR]).forEach(b=>HOOK.bedSet(b[0],null,0))}catch(e){}};
 /* เตรียมเสียงล่วงหน้า (ชุดทดสอบ t_rain266 ฉ2 จับได้ว่าถ้าเริ่มถอดรหัสตอนเสียงต้องดัง คนข้างๆ ไม่ได้ยินเสียงกางร่มครั้งแรก): ฝนใกล้ตกหรือตกอยู่ = เสียงฝน เท้าเปียก ร่ม และฟ้าร้องถ้าฝนก้อนนี้มีฟ้าร้อง / มีร่มในกระเป๋า = เสียงร่ม */
 const UMF=['r_wxumo_1','r_wxumc_1','r_wxumd_1','r_wxumg_1'],THFL=[1,2,3,4].reduce((a,i)=>a.concat(['r_wxthn_'+i,'r_wxthf_'+i]),[]);
 const want=th=>{try{const U=AU();if(U&&U.knWant){U.knWant(BEDS.map(b=>b[1]).concat([BR[1]]));U.knWant(Object.keys(FTN).reduce((a,k)=>a.concat(ftL(k)),UMF.slice()));if(th)U.knWant(THFL)}}catch(e){}};
 const sndOn=()=>MW.inMw&&typeof ambOn!=='undefined'&&ambOn&&!document.hidden;
 const snd=(c,sh)=>{if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function')return;if(!sndOn()||!(c.I>=.03))return off();const U=AU(),md=U&&U.med?U.med():1,B=beds(c.I,sh,EAR.in?0:UM.up),tc=sh!==WX.sh?.15:.8;
  BEDS.concat([BR]).forEach((b,i)=>{const g=B[i][0]*md;if(g>.003)HOOK.bedSet(b[0],b[1],g,0,B[i][1]||20000,1,tc);else HOOK.bedSet(b[0],null,0)});WX.on=1};
 /* ---------- ฟ้าร้อง ฟ้าผ่า: ช่องละ 2 นาทีของเกม (5 วินาทีจริง) สุ่มจากเลขเวลา ทุกเครื่องได้ยินครั้งเดียวกันทิศเดียวกัน ยิ่งฝนแรงยิ่งถี่และใกล้ ใกล้ = เสียงผ่าแหลมดัง ไกล = เสียงครืนต่ำเบา ---------- */
 const THN=[-8,-6.8,-12,-13.4],THF=[-11.2,-10,-12.6,-9.7];/* ความดังช่วงดังสุดของไฟล์ r_wxthn และ r_wxthf (วัดตอนสร้างเสียง) */
 const strike=(r,q,I,th)=>{if(!(th>0)||!(I>=.3))return null;const s=r*131+31;if(hs(s,q,1)>=th*Math.pow(I,1.6)*.45)return null;const km=.3+12*Math.pow(hs(s,q,3),.6+.6*I);return {m:q*2+2*hs(s,q,2),km,az:hs(s,q,4)*Math.PI*2,v:Math.floor(hs(s,q,5)*4),near:km<1.6}};
 const thSnd=(e,sh)=>{const T=e.near?-12-6*(e.km-.3)/1.3:Math.max(-30,-18-14*Math.log10(e.km/1.6)),wall=sh==='in'||sh==='trn'?.45:sh==='cab'?.6:1,lp=(e.near?20000:3500*Math.exp(-e.km/5)+350);
  return {n:'r_wxth'+(e.near?'n':'f')+'_'+(e.v+1),g:Math.min(1,db(T-(e.near?THN:THF)[e.v])*wall),pan:Math.sin(e.az)*(e.near?.6:.35),lp:wall<1?Math.min(lp,sh==='cab'?2500:900):lp}};
 const thunder=(r,c,sh)=>{const q=Math.floor(c.m/2);if(WX.q!==q){WX.q=q;const a=WX.tst?[c.I,c.th]:rainM(r,q*2);WX.ev=strike(r,q,a[0],a[1]);if(WX.ev&&sndOn()){const o=thSnd(WX.ev,sh);if(HOOK.eng2&&!HOOK.eng2.buf(o.n))HOOK.eng2.want(o.n)}}
  const e=WX.ev;if(!e||c.m<e.m)return;WX.ev=null;if(c.m-e.m>1.2||!sndOn()||!HOOK.eng2)return;const o=thSnd(e,sh),U=AU();if(HOOK.eng2.env(o.n,{g:o.g*(U&&U.med?U.med():1),pan:o.pan,lp:o.lp,att:.004,rel:.3,bus:'amb'}))WX.nTh++};
 /* ---------- ร่ม: รหัสของ umb ในกระเป๋า กด Enter กางหรือหุบ (ที่เดียว) want = ผู้เล่นต้องการกาง up = กางอยู่จริง (เข้าอาคารหรือขึ้นรถหุบเอง ออกมาแล้วกางเอง) rn = กางเพราะฝน ฝนหยุดหุบให้ ---------- */
 const UM={want:0,up:0,rn:0,dryT:0,n:0};
 const hasUm=()=>{try{const s=STM();return !!s&&s.has()&&((s.get('bag')||{}).umb|0)>0}catch(e){return false}};
 const umS=(k,g)=>{try{const A9=AUS();if(A9&&A9.play)A9.play('r_wxum'+k+'_1',{g:g||.6,bus:'sfx',att:.004,rel:.06});if(HOOK.mpAct)HOOK.mpAct(k==='o'?'mwumo':'mwumc')}catch(e){WX.err++}};
 const umSet=on=>{on=on?1:0;if(UM.up===on)return false;UM.up=on;UM.n++;umS(on?'o':'c');return true};
 const umUse=()=>{try{if(!hasUm())return false;const sh=shel();if(UM.want){UM.want=0;UM.rn=0;umSet(0);MW.tell(TX.shut,1);return true}if(sh==='ride'){MW.tell(TX.ride,1);return false}
   UM.want=1;UM.rn=cur(rgMe()).I>=.03?1:0;UM.dryT=0;if(sh===''){umSet(1);MW.tell(TX.open,1)}else MW.tell(TX.later,1);return true}catch(e){bad('ใช้ร่ม',e);return false}};
 const umTick=(now,c,sh)=>{if(!UM.want){if(UM.up)umSet(0);return}if(!hasUm()){UM.want=0;umSet(0);return}if(c.I>=.03){UM.rn=1;UM.dryT=0}else if(UM.rn){if(!UM.dryT)UM.dryT=now;if(now-UM.dryT>15000){UM.want=0;UM.rn=0;umSet(0);return}}umSet(sh==='')};
 const umAct=()=>[{t:UM.want?'หุบร่ม':'กางร่ม',u:1,f:()=>umUse()}];
 /* เสียงเก็บเข้ากระเป๋า (g) และหยิบออกมา (d) ของร่ม คืนความยาว หรือ 0 ให้ผู้เรียกเล่นเสียงกลาง */
 const umSnd=(k,dl)=>{try{const n=k==='d'?'r_wxumd_1':'r_wxumg_1',U=AU(),A9=AUS();if(!U||!U.KN||!U.KN.buf[n]){if(U&&U.knWant)U.knWant(n,1);return 0}const o={g:.6,bus:'sfx',att:.005,rel:.06};if(dl>0)o.at=dl;return A9&&A9.play&&A9.play(n,o)?+U.KN.dur[n]||.5:0}catch(e){WX.err++;return 0}};
 const umPut=()=>{let f=0;try{const I9=MW.IU=MW.IU||{};if(!I9.umb||I9.umb.acts!==umAct){I9.umb={acts:umAct,snd:umSnd,line:()=>UM.up?' กางอยู่':UM.want?' กางเองเมื่อออกข้างนอก':''};f++}}catch(e){}return f};
 /* ---------- ตัวเปียก: ตากฝนตัวเปียก (ฝนเบาราว 3 นาที ฝนหนักราว 40 วินาทีเปียกโชก) ใต้ร่มเปียกช้าลงมาก เข้าที่ร่มแห้งใน 4 นาที เปียกอยู่สดชื่นลดเร็วขึ้น ---------- */
 const BW={w:0,on:0,t:0,eT:0};
 const wetRate=(I,sh,um)=>sh!==''&&sh!=='ride'?0:I<.03?0:(I>=.6?2.5:I>=.33?1.1:.55)*(um&&sh===''?.12:1);/* ต่อวินาที เต็ม 100 */
 const dryRate=(sh,m)=>sh===''||sh==='ride'?DRY(m)*100*.8*rate()/60:100/240;
 const bwTick=(now,c,sh)=>{const dt=cl((now-(BW.t||now))/1000,0,5);BW.t=now;const r=wetRate(c.I,sh,UM.up);BW.w=cl(BW.w+(r>0?r:-dryRate(sh,c.m))*dt,0,100);
  if(!BW.on&&BW.w>=50){BW.on=1;BW.eT=now;MW.tell(TX.bwet)}else if(BW.on&&BW.w<=5){BW.on=0;BW.sw=0;/* รอบ 389: เปียกจากสระ */MW.tell(TX.bdry)}
  if(r>0&&!MW.inWater())BW.sw=0;if(BW.on&&!MW.inWater()/* รอบ 389: อยู่ในสระไม่หนาวแบบตากฝน */&&now-BW.eT>=30000){BW.eT=now;try{const L9=MW.sys.life;if(L9&&L9.add)L9.add({ene:-5})}catch(e){}}};
 const bodyTxt=()=>BW.on?TX.bwet:'';
 /* ---------- ประกาศเมื่ออากาศเปลี่ยน (พูดเฉพาะตอนเปลี่ยน ครั้งละคำสั้นๆ) ---------- */
 const msgOf=(c,r)=>{const l=lvOf(c.I);if(WX.lv===null||WX.rg!==r){WX.rg=r;WX.lv=l;WX.hv=l>=3?1:0;WX.sn=1;return ''}const was=WX.lv;WX.lv=l;let t='';
  if(l>0&&was===0){t=TX.start;WX.sn=0}else if(l===0&&was>0){t=TX.stop;WX.hv=0}else if(l>=3&&!WX.hv){WX.hv=1;t=TX[3]}else if(l===0){const s=soon(r,c.m)?1:0;if(s&&!WX.sn)t=TX.soon;WX.sn=s}if(l===0)WX.hv=0;return t};
 const sndRun=(r,c,sh)=>{snd(c,sh);WX.sh=sh;thunder(r,c,sh)};
 const earT=now=>{if(!MW.inMw){if(WX.on)off();return}if(now-(WX.eT||0)<400)return;WX.eT=now;const r=rgMe(),c=cur(r);if(c.I>=.02)want(c.th>0);sndRun(r,c,shel())};/* รอบ 318: เสียงฝนและฟ้าร้องที่ที่เพื่อนอยู่ ตัวเปียกและประกาศอากาศยังเป็นของตัวเอง */
 const tick=now=>{if(now-(WX.nwT||0)>=2000){WX.nwT=now;nPut266();gPut266()}if(!MW.inMw){if(WX.on&&!EAR.on)off();WX.lv=null;return}if(now-WX.T<400)return;WX.T=now;const r=rgMe(),c=cur(r),sh=shel();
  if(now-WX.wT>5000){WX.wT=now;const nx=WX.tst?null:nextW(r,c.m,SOON);if(c.I>=.03||c.W>0||nx)want(c.th>0||!!(nx&&nx.th>0));else if(hasUm()){const U=AU();if(U&&U.knWant)U.knWant(UMF)}}
  const t=msgOf(c,r);if(t){WX.nMsg++;try{say(t)}catch(e){}}umTick(now,c,sh);if(!EAR.on)sndRun(r,c,sh);bwTick(now,c,sh)};
 /* ---------- บัญชีผู้ดูแล: สั่งอากาศทดสอบเฉพาะเครื่องตัวเอง (เมนู F8 เดิม) ---------- */
 const TST=[['ฝนเบา',{I:.2,th:0,W:1,U:.2}],['ฝนปานกลาง',{I:.5,th:.35,W:1,U:.5}],['ฝนหนัก ฟ้าร้อง ฟ้าผ่า',{I:1,th:1,W:1,U:1}],['ฝนหยุด พื้นยังเปียก',{I:0,th:0,W:1,U:1}],['ฟ้าใส พื้นแห้ง',{I:0,th:0,W:0,U:0}],['กลับเป็นอากาศจริง',null]];
 const set=v=>{WX.tst=v&&typeof v==='object'?{I:cl(+v.I||0,0,1),th:cl(+v.th||0,0,1),W:cl(+v.W||0,0,1),U:cl(+v.U||0,0,1)}:null;WX.T=0;WX.q=-1;WX.ev=null;CU[0]=CU[1]=null;return !!WX.tst};
 const isDv=()=>{try{return !!devAcct()}catch(e){return false}};
 const dvMenu=()=>{try{if(!isDv())return;menu('อากาศทดสอบ เฉพาะเครื่องนี้',TST.map((a,i)=>({t:a[0],i})),{mw:'wxtst',ent:x=>{if(!x||!isDv())return;mode='play';mn=null;set(TST[x.i][1]);MW.tell(TST[x.i][0],1)}})}catch(e){bad('เมนูอากาศทดสอบ',e)}};
 const dvPut=()=>{try{if(typeof GMREG==='undefined'||!Array.isArray(GMREG))return 0;const L=GMREG.filter(x=>x&&x.a==='mwwxts');if(L.length===1&&typeof L[0].f==='function')return 0;for(let i=GMREG.length-1;i>=0;i--)if(GMREG[i]&&GMREG[i].a==='mwwxts')GMREG.splice(i,1);GMREG.push({t:'อากาศทดสอบของโลกปัจจุบัน เฉพาะเครื่องนี้',a:'mwwxts',f:()=>dvMenu()});return 1}catch(e){return 0}};
 /* ---------- ลงทะเบียนเสียง: ป้ายหน้าที่ในคลังเสียง และรหัสเสียงร่มให้คนรอบตัว ---------- */
 const LAB={r_wxrna_1:'ลูปฝนตกเบา',r_wxrnb_1:'ลูปฝนตกปานกลาง',r_wxrnc_1:'ลูปฝนตกหนัก',r_wxrof_1:'ลูปฝนบนหลังคารถ หลังคา และร่ม',r_wxumo_1:'กางร่ม',r_wxumc_1:'หุบร่ม',r_wxumd_1:'หยิบร่มออกมา',r_wxumg_1:'เก็บร่มเข้ากระเป๋า'};
 [1,2,3,4].forEach(i=>{LAB['r_wxthn_'+i]='ฟ้าผ่าใกล้ตัว แบบที่ '+i;LAB['r_wxthf_'+i]='ฟ้าร้องไกล แบบที่ '+i});
 [['m5wet','เท้าบนพื้นแข็งที่เปียก'],['m5pud','เท้าเหยียบแอ่งน้ำ'],['m5sog','เท้าบนหญ้าแฉะ'],['m5mud','เท้าบนดินโคลน']].forEach(a=>ftL(a[0]).forEach((n,i)=>{LAB[n]=a[1]+' ก้าวที่ '+(i+1)}));
 const FILES=Object.keys(LAB),PLU={mwumo:[[['r_wxumo_1'],.6,0]],mwumc:[[['r_wxumc_1'],.6,0]]};
 const sndPut=()=>{let f=0;try{const K=window.__KNUSE=window.__KNUSE||[],s=new Set(K.filter(Boolean).map(a=>a[0]+'\u0001'+a[1]));FILES.forEach(n=>{const t='โลกปัจจุบัน: '+LAB[n];if(!s.has(n+'\u0001'+t)){K.push([n,t]);f++}});
   const U=AU();if(U&&Array.isArray(U.ACTREG)&&U.PLA)Object.keys(PLU).forEach(c=>{if(!U.ACTREG.includes(c)){U.ACTREG.push(c);f++}if(JSON.stringify(U.PLA[c])!==JSON.stringify(PLU[c])){U.PLA[c]=JSON.parse(JSON.stringify(PLU[c]));f++}if(U.PLR&&U.PLR[c]!==20){U.PLR[c]=20;f++}if(U.PLW&&U.PLW[c]!==.6){U.PLW[c]=.6;f++}})}catch(e){bad('ลงทะเบียนเสียง',e)}return f};
 const sndOk=()=>{try{const U=AU();return !!U&&!!U.KN&&(!U.KN.pack||FILES.every(n=>!!U.KN.url[n]))&&Object.keys(PLU).every(c=>U.ACTREG.includes(c)&&JSON.stringify(U.PLA[c])===JSON.stringify(PLU[c]))}catch(e){return false}};
 /* ---------- ข่าว F5 และคู่มือของรอบ 266 (โครงคัดลอกจากรอบ 262 ใน lifeSystem.js) ---------- */
 const H266='รอบ 266: ฝนตกแล้ว ปุ่มเดียวจบ และข้อความสั้นลง',TT266='ฝน ร่ม ปุ่มเดียว และข้อความสั้น รอบ 266';
 const NB266=['ฝนตกในโลกปัจจุบัน มีเบา ปานกลาง หนัก ฝนหนักมีฟ้าร้องฟ้าผ่า ทุกคนได้ยินพร้อมกัน','ฝนตกแล้วพื้นเปียก เดินบนถนน แอ่งน้ำ และหญ้าแฉะ เสียงเท้าต่างกัน หยุดตกแล้วค่อยๆ แห้ง','ซื้อร่มพับที่ร้านสะดวกซื้อ กด Enter ที่ร่มในกระเป๋าเพื่อกาง เข้าอาคารหุบเอง','ดูพยากรณ์อากาศในโทรศัพท์ กด C','หนึ่งการกระทำมีปุ่มเดียว กินจากกระเป๋า ล็อกรถจากเมนูปุ่ม 8 ต่อสัญญารถจากโทรศัพท์','ข้อความสั้นลงทั้งโลกปัจจุบัน วิธีใช้เป็นรายการให้เลื่อนฟังทีละบรรทัด'];
 const GD266=['ฝนตกบ่อยช่วงบ่ายถึงค่ำ หน้าฝนตกบ่อยกว่าหน้าหนาว','ฟ้าครึ้ม แปลว่าฝนจะตกในราว 1 นาที','พื้นแห้งเร็วสุดราว 3 นาทีตอนแดดจ้า ช้าสุดราว 10 นาทีตอนกลางคืน','ตากฝนนานตัวเปียก สดชื่นลดเร็วขึ้น เข้าที่ร่มราว 4 นาทีก็แห้ง','ใต้ร่มเปียกช้าลงมาก ขี่มอเตอร์ไซค์กางร่มไม่ได้','ร่มพับ 129 บาท อยู่หมวดของใช้ส่วนตัว','ฝนรดน้ำแปลงผักให้เอง','กด A ซ้ำ ฟังของรอบตัวทีละอย่างจากใกล้ไปไกล'];
 const old266=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<266};
 function nPut266(){try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r262'))return 0;const o=NEWS.find(n=>n&&n.gd==='r266'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old266(n)?n.id:0));
  if(o){if(o.id<=mx){o.id=mx+100;return 1}return 0}NEWS.push({id:mx+100,d:'2026-12-22',c:[C_MAP,C_SYS],gd:'r266',h:H266,b:NB266.slice()});return 1}catch(e){bad('ข่าวรอบ 266',e);return 0}}
 const newsOk266=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r266');return !!n&&!NEWS.some(x=>x&&x!==n&&old266(x)&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 const gOpen266=()=>{try{menu('คู่มือ '+TT266,NB266.concat(GD266).map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'r266guide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 266',e)}};
 function gPut266(){let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r266!==gOpen266){G0.r266=gOpen266;f++}const X=window.__GDX,L=NB266.concat(GD266);if(Array.isArray(X)){const e=X.find(x=>x&&x[0]===TT266);if(!e){X.push([TT266,L]);f++}else if(!same(e[1],L)){e[1]=L;f++}}}catch(e){}return f}
 /* ---------- ข้อทดสอบตัวเอง ---------- */
 const ALLT=()=>Object.values(TX).filter(t=>!!t).concat(TST.map(a=>a[0]),foreL(),[H266,TT266,nowTxt()],NB266,GD266);
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};
  {let s=0,lo=0;for(let i=0;i<4000;i++){const v=hs(11,i,1);if(!(v>=0&&v<1))F.push('ตัวสุ่มออกนอกช่วง');s+=v;if(v<.1)lo++}T(Math.abs(s/4000-.5)<.03&&Math.abs(lo/4000-.1)<.03,'ตัวสุ่มไม่กระจาย '+(s/4000).toFixed(3)+' '+lo)}
  T(hs(11,20000,1)===hs(11,20000,1)&&hs(11,20000,1)!==hs(11,20001,1),'ตัวสุ่มไม่คงที่');
  {const y0=Math.floor(Date.UTC(2027,0,1)/DAYMS);let n=[0,0],lv=[0,0,0,0],two=0,ov=0;for(let i=0;i<730;i++){const L=showers(0,y0+i),mo=new Date((y0+i)*DAYMS).getUTCMonth();if(L.length)n[mo===8?1:0]++;if(L.length>1){two++;if(L[1].a<L[0].b)ov++}L.forEach(w=>{lv[w.k]++;if(!(w.b>w.a&&w.pk>0&&w.pk<=1&&w.b-w.a>=90&&w.b-w.a<=300))F.push('ฝนผิดช่วง')})}
   T(n[1]>=30&&n[1]<=55&&n[0]>180&&n[0]<400&&lv[1]>30&&lv[2]>30&&lv[3]>30&&two>20&&ov===0,'ฝนต่อปีผิดสัดส่วน กันยายน '+n[1]+' เดือนอื่น '+n[0]+' เบา กลาง หนัก '+lv.slice(1).join(' ')+' ซ้อน '+ov)}
  {const w={a:1000,b:1200,k:3,pk:1,th:1,ru:10,fa:40,f1:0,f2:0};T(inten(w,1000)===0&&inten(w,1200)===0&&inten(w,1005)<inten(w,1015)&&inten(w,1100)>.6&&inten(w,1195)<inten(w,1165),'ฝนไม่ค่อยๆ แรงและซา')}
  {/* วันที่มีฝนหนัก: ก่อนตกพื้นแห้ง ระหว่างตกเปียกและมีแอ่ง หยุดแล้วแห้งภายใน 10 นาทีจริง */const y0=Math.floor(Date.UTC(2027,7,1)/DAYMS);let w=null;for(let i=0;i<60&&!w;i++){const L=showers(0,y0+i);if(L.length===1&&L[0].k===3&&!showers(0,y0+i-1).length&&!showers(0,y0+i+1).length)w=L[0]}
   if(!w)F.push('หาวันฝนหนักไม่เจอ');else{const g=m=>{const d=Math.floor(m/1440),B=day(0,d),i=Math.floor(m-d*1440);return [B.W[i],B.U[i]]};const a=g(w.a-5),b=g((w.a+w.b)/2),c=g(w.b+245);T(a[0]===0&&b[0]>.9&&b[1]>.25&&c[0]<.05,'ความเปียกผิด '+[a,b,c].map(q=>q.map(v=>v.toFixed(2)).join('/')).join(' '))}}
  T(lvOf(0)===0&&lvOf(.1)===1&&lvOf(.5)===2&&lvOf(.9)===3&&lvDb(1)===-27&&lvDb(.2)<lvDb(.5)&&lvDb(.03)===-48,'ระดับฝนผิด');
  {const a=beds(1,'',0),b=beds(1,'cab',0),c=beds(1,'in',0),d=beds(.1,'',0),e=beds(1,'',1);T(a[2][0]>a[1][0]&&a[3][0]===0&&b[3][0]>b[2][0]&&c[2][0]<a[2][0]*.25&&c[2][1]<=900&&d[0][0]>0&&d[2][0]===0&&e[3][0]>0&&[a,b,c,d,e].every(L=>L.every(q=>q[0]>=0&&q[0]<=1)),'ความดังฝนตามที่กำบังผิด')}
  {let n=0,nr=0;for(let q=0;q<2000;q++){const e=strike(0,q,1,1);if(e){n++;if(e.near)nr++;if(!(e.km>=.3&&e.km<=12.3&&e.v>=0&&e.v<4&&e.m>=q*2&&e.m<=q*2+2))F.push('ฟ้าผ่าผิดช่วง')}}T(n>700&&n<1100&&nr>40&&nr<n*.3&&strike(0,5,.2,1)===null&&strike(0,5,1,0)===null,'ฟ้าผ่าถี่หรือใกล้เกินไป '+n+' '+nr)}
  {const a=thSnd({km:.3,az:0,v:0,near:true},''),b=thSnd({km:10,az:0,v:0,near:false},''),c=thSnd({km:.3,az:0,v:0,near:true},'in');T(a.g>b.g*4&&c.g<a.g*.6&&c.lp<=900&&a.g<=1,'ความดังฟ้าร้องผิด')}
  T(wetRate(1,'',0)>wetRate(.2,'',0)&&wetRate(1,'',1)<wetRate(1,'',0)*.2&&wetRate(1,'in',0)===0&&wetRate(1,'ride',1)===wetRate(1,'ride',0),'อัตราตัวเปียกผิด');
  T(TMIN.length===12&&TMAX.length===12&&[0,6,14,20].every(h=>{const t=temp(0,20000*1440+h*60,0,0);return t>=20&&t<=39})&&temp(0,20000*1440+840,0,0)>temp(0,20000*1440+360,0,0)&&temp(0,20000*1440+840,1,1)<temp(0,20000*1440+840,0,0),'อุณหภูมิผิด');
  T(Object.keys(OPEN).every(k=>!ROOF[k]),'พื้นกลางแจ้งซ้ำกับพื้นใต้หลังคา');
  T(Object.values(TX).every(t=>t.length<=28)&&ALLT().every(t=>!MW.txtBad(t)&&!/ในเกม/.test(t)),'ข้อความอากาศยาวเกินหรือเสีย');
  T([TX.start,TX.stop,TX[3],TX.soon].every(t=>!/ย่าน|ถนน|ซอย|รื่นรมย์|อยุธยา|เกาะเมือง|กรุงเทพ/.test(t)),'ประกาศอากาศเอ่ยชื่อสถานที่');
  return F};
 const put=()=>{let f=0;if(MW.wetAt!==wetAt){MW.wetAt=wetAt;f++}f+=sfPut()+umPut()+sndPut()+dvPut();return f};
 MW.reg('wx',{WX,UM,BW,TX,SHT,OPEN,ROOF,TST,LAB,FILES,PLU,hs,showers,inten,rainM,day,at,cur,lvOf,lvDb,beds,mixW,strike,thSnd,shel,wetAt,low,clsBad,IN9,umSnd,temp,nowTxt,foreL,fore,rainFrom,rgOf,rgAt,rgMe,soon,set,msgOf,umUse,umAct,umSet,hasUm,wetRate,dryRate,bodyTxt,put,sfOk,sndOk,dvMenu,selfT,ALLT,H266,TT266,NB266,GD266,nPut266,newsOk266,gOpen266,gPut266,snd,off,
  init:()=>{put()},start:()=>{put();setTimeout(put,3000)},enter:()=>{WX.lv=null;WX.T=0;BW.t=0},leave:()=>{off();WX.lv=null;WX.ev=null;if(UM.up)UM.up=0;UM.want=0;BW.w=0;BW.on=0},tick,ear:earT,
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน อากาศ: '+w))}catch(e){is.push('โลกปัจจุบัน อากาศ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'wx'},o||{}));
 R('wx_self','ข้อทดสอบตัวเองของอากาศ',()=>selfT().length===0,null,{s:1});
 R('wx_now','สภาพอากาศตอนนี้เป็นตัวเลขที่ใช้ได้ทั้งสองภาค',()=>[0,1].every(r=>{const c=cur(r);return [c.I,c.W,c.U,c.m].every(Number.isFinite)&&c.I>=0&&c.I<=1&&c.W>=0&&c.W<=1&&c.U>=0&&c.U<=1})&&!MW.txtBad(nowTxt()),()=>{SHC.clear();DC.clear();CU[0]=CU[1]=null});
 R('wx_wet','ตัวบอกพื้นเปียกผูกกับเสียงเท้าต้นฉบับ',()=>MW.wetAt===wetAt,()=>{MW.wetAt=wetAt});
 R('wx_surf','พื้นเปียก แอ่งน้ำ หญ้าแฉะ โคลน ลงทะเบียนครบ',()=>sfOk(),()=>{sfPut()});
 R('wx_cls','พื้นทุกแบบบอกว่าอยู่กลางแจ้ง ใต้หลังคา หรือในอาคาร',()=>clsBad().length===0,null,{s:1});
 R('wx_snd','ไฟล์เสียงฝน ฟ้าร้อง ร่ม และรหัสเสียงร่มของคนรอบตัวครบ',()=>sndOk(),()=>{sndPut()},{g:3000});
 R('wx_bed','ลูปฝนดังเฉพาะตอนฝนตกในโลกปัจจุบัน',()=>!WX.on||(sndOn()&&cur(rgMe()).I>=.02),()=>{off()},{g:3000,e:1});
 R('wx_on','ฝนตกอยู่ต้องได้ยินเสียงฝน',()=>{if(!sndOn()||cur(rgMe()).I<.06)return true;const U=AU();if(!U||!U.KN||!BEDS.concat([BR]).every(b=>U.KN.buf[b[1]]))return true;return !!WX.on},()=>{WX.T=0;want()},{g:6000,e:1});
 R('wx_um','ร่มกางอยู่ต้องมีร่มในกระเป๋า และมีที่กางหุบที่เดียวในกระเป๋า',()=>(!UM.up||hasUm())&&!!MW.IU&&!!MW.IU.umb&&MW.IU.umb.acts===umAct,()=>{umPut();if(!hasUm()){UM.want=0;UM.up=0}},{g:2000});
 R('wx_body','ค่าตัวเปียกอยู่ในช่วง 0 ถึง 100',()=>Number.isFinite(BW.w)&&BW.w>=0&&BW.w<=100,()=>{BW.w=0;BW.on=0});
 R('wx_news266','ข่าวรอบ 266 อยู่ใน F5 และเปิดคู่มือได้',()=>!MW.started||Date.now()-MW.started<8000||(newsOk266()&&!!window.__GOPEN&&window.__GOPEN.r266===gOpen266),()=>{nPut266();gPut266()},{g:4000});
})()}catch(e){console.error('R266 wx',e);try{bugLog('รอบ 266','อากาศโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('wx','ตั้งไฟล์',e)}catch(x){}}
