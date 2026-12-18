/* ===== รอบ 241 ไฟล์ src/modern/systems/railSystem.js รถไฟทางไกล สถานีรถไฟกลาง กับสถานีรถไฟอยุธยา (ผู้บงการสั่ง 18 ธ.ค. 2569 18:46 ถึง 18:53 ของใหม่ต้องเยอะ ห้ามผิดพลาด ต้องสมจริง
   19:58 ทำต่อเลย และอย่าลืม เสียงต้องเป็นตู้ ตู้หนึ่งผ่านไปดังต๊อกๆ ตู้ที่สองผ่านไปดังต๊อกๆ ตู้ที่สามผ่านไปดังต๊อกๆ ให้ไปศึกษาเสียงรถไฟจริง)
   ผังของสถานีและย่านอยู่ในตัวสร้างเมือง (districtSystem.js เขต mws1 mw3 mwt1 และตาราง RAIL) ไฟล์นี้คือตัวขับ: ตารางเวลา ตั๋ว ขึ้นรถ นั่งรถ ลงรถ และเสียง
   ลำดับแบบของจริง (รถไฟไทยไม่มีประตูกั้น): ซื้อตั๋วที่ช่องขายตั๋ว (จ่ายเงินสด) เดินไปชานชาลาได้เลย ขบวนจอดจึงขึ้นได้ หัวรถจักรเปิดหวูดแล้วออก รถไม่รอคน
     ระฆังสถานี (รอบ 241 แก้ตามข้อมูลจริง): ตีที่สถานีรถไฟอยุธยาเท่านั้น ตามรหัสของรถไฟไทย ขบวนขึ้นห่างสองสถานีตี 1 ครั้ง ห่างหนึ่งสถานีตี 5 ครั้ง (2 2 1) ขบวนล่องห่างสองสถานีตี 2 ครั้งเร็วๆ ห่างหนึ่งสถานีตี 4 ครั้ง (2 2) ขบวนจะออกตี 3 ครั้งช้าๆ สถานีรถไฟกลางแห่งใหม่ของจริงเก็บระฆังไว้เป็นของจัดแสดง จึงไม่มีระฆัง
     ขบวนออกแล้วนายตรวจเดินตรวจตั๋ว ไม่มีตั๋วนายตรวจออกตั๋วให้บนขบวนในราคาเดียวกัน (ของจริงนายตรวจมีเครื่องออกตั๋วพกพา) เงินไม่พอนายตรวจให้เดินทางต่อ จึงไม่มีทางตัน
     ที่สถานีอยุธยา ขบวนไปกรุงเทพมหานครจอดชานชาลา 2 ซึ่งอยู่ระหว่างราง ต้องข้ามรางที่ทางข้ามราง เจ้าหน้าที่ให้ข้ามเมื่อไม่มีขบวนเข้าหรือจอดขวาง
   ข้อมูลจริง (แหล่งใน docs/rules/modern-world-add-r241.md): ค่าโดยสารชั้น 3 รถธรรมดา 15 บาท อีกขบวน 20 บาท ใช้เวลาจริงราว 2 ชั่วโมง ขบวนรถธรรมดาใช้ตู้โดยสารชั้น 3 ล้วน หัวรถจักรดีเซลยาว 16.26 เมตร
     สถานีที่ขบวนหยุดระหว่างทาง: สามเสน บางซื่อ ดอนเมือง รังสิต เชียงราก เชียงรากน้อย คลองพุทรา บางปะอิน บ้านโพ ในเกมไม่ใช้ชื่อกิจการจริง สถานีต้นทางเรียกว่า สถานีรถไฟกลาง
   ค่าประมาณที่บอกผู้เล่นตรงๆ: จำนวนตู้ 6 ตู้ ตู้ยาว 20 เมตร ระยะแคร่ 14 เมตร ระยะเพลาในแคร่ 2.2 เมตร รางท่อนละ 25 เมตร เวลานั่งย่อจากของจริงตามนาฬิกาของโลกปัจจุบัน (รถธรรมดา 5 นาที รถเร็ว 3 นาทีครึ่ง) และสถานีที่รถเร็วหยุด
   เสียงล้อกระทบราง (ศึกษาจากของจริง): เสียงเกิดตอนล้อแต่ละล้อข้ามรอยต่อราง ตู้หนึ่งมีแคร่หน้ากับแคร่หลัง แคร่ละ 2 เพลา แคร่ท้ายของตู้หน้ากับแคร่หน้าของตู้ถัดไปอยู่ชิดกัน คนยืนข้างรางจึงได้ยิน ต๊อกๆ ต๊อกๆ ทุกครั้งที่รอยต่อระหว่างตู้ผ่าน แล้วเงียบช่วงกลางตู้
     ไฟล์นี้จึงไม่เล่นเสียงล้อกระทบรางเป็นลูป แต่คิดตำแหน่งเพลาทุกเพลาของขบวน (หัวรถจักร 6 เพลา ตู้ละ 4 เพลา รวม 30 เพลา) กับรอยต่อรางทุก 25 เมตร แล้วเล่นเสียงบันทึกจริงของล้อกระทบรอยต่อ 1 ครั้งต่อเพลาต่อรอยต่อ ตรงเวลาที่เพลานั้นข้ามรอยต่อจริง
     ขบวนช้าจังหวะห่าง ขบวนเร็วจังหวะถี่ ขบวนยาว 136 เมตรจึงผ่านนานตามความยาวและความเร็วจริง คนในตู้ได้ยินแคร่ของตู้ตัวเอง
   ช่องเซฟใหม่ 2 ช่อง (ค่าเริ่มต้น 0 เซฟเก่าใช้ได้): ln จำนวนเที่ยว lsp ค่าโดยสารรวม / ของใหม่ในกระเป๋า 2 ชนิด: ltk1 ตั๋วรถธรรมดา ltk2 ตั๋วรถเร็ว ถือได้ชนิดละ 2 ใบ / ไม่เก็บสถานะการนั่งรถในเซฟ: ออกจากเกมกลางทาง กลับมาจะยืนที่ชานชาลาปลายทาง ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist,W1=MW.sys.world;if(!DS||!DS.RAIL||!DS.ZM||!DS.ZM.mws1||!DS.ZM.mw3||!DS.ZM.mwt1||!DS.ZM.mw2||!W1)throw new Error('ไม่มีตัวสร้างเมือง');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,EC=()=>MW.sys.econ,AUS=()=>MW.sys.audio,AUD=()=>window.__AUDIO;
 const G=DS.RAIL,ZC=DS.ZM.mws1,Z3=DS.ZM.mw3,ZT=DS.ZM.mwt1,Z2=DS.ZM.mw2,ZOF={C:ZC,Y:Z3},AYU=G.AYU,TLEN=G.RLEN,HALF=TLEN/2,KMAX=60,BKK='กรุงเทพมหานคร';
 /* ---------- ตารางขบวน ---------- */
 const CYC=600,ACC=.35,JL=25,DW=4,TKT=12;/* รอบของตาราง 10 นาที ความเร่งของขบวน (เมตรต่อวินาทีกำลังสอง) รางท่อนละ 25 เมตร จอดสถานีระหว่างทาง 4 วินาที นายตรวจมาหลังขบวนออก 12 วินาที */
 const ST1=['สามเสน','บางซื่อ','ดอนเมือง','รังสิต','เชียงราก','เชียงรากน้อย','คลองพุทรา','บางปะอิน','บ้านโพ'],ST2=['ดอนเมือง','รังสิต','บางปะอิน'];
 const TY={1:{ty:1,n:'รถธรรมดา',fare:15,tk:'ltk1',tn:'ตั๋วรถไฟรถธรรมดา ชั้น 3',stops:ST1,vmax:22},2:{ty:2,n:'รถเร็ว',fare:20,tk:'ltk2',tn:'ตั๋วรถไฟรถเร็ว ชั้น 3',stops:ST2,vmax:25}},TKU='ใบ',TKMX=2;
 /* ขบวนโดยสาร: i ลำดับ (ตรงกับตู้ในเขตตู้โดยสาร) ty ชนิด fr ต้นทาง to ปลายทาง pf ชานชาลาที่ขึ้น ap ชานชาลาที่ลง dep วินาทีที่ออกในรอบ run เวลานั่ง (วินาที) */
 const SV=[{i:0,ty:1,fr:'C',to:'Y',pf:1,ap:1,dep:60,run:300},{i:1,ty:1,fr:'Y',to:'C',pf:2,ap:1,dep:190,run:300},{i:2,ty:2,fr:'C',to:'Y',pf:2,ap:1,dep:360,run:210},{i:3,ty:2,fr:'Y',to:'C',pf:2,ap:2,dep:480,run:210}];
 /* ขบวนที่เห็นและได้ยินในแต่ละสถานี: z สถานี pf ราง tA วินาทีที่มาถึง tD วินาทีที่ออก dI ทิศตอนเข้า dO ทิศตอนออก (ตามแกนของราง) sb ขบวนที่ขึ้นได้ (-1 ลงอย่างเดียว) b0 ประตูเปิดหลังจอดกี่วินาที b1 ประตูปิดก่อนออกกี่วินาที
    สถานีรถไฟกลางเป็นสถานีปลายทาง ขบวนที่มาถึงจอดพักแล้วเป็นขบวนเที่ยวถัดไป จึงขึ้นไปนั่งรอได้ สถานีอยุธยาขบวนจอดครู่เดียวแล้วไปต่อ */
 const OB=[{z:'C',pf:1,tA:490,tD:660,dI:-1,dO:1,sb:0,b0:40,b1:10},{z:'C',pf:2,tA:90,tD:360,dI:-1,dO:1,sb:2,b0:40,b1:10},{z:'Y',pf:1,tA:360,tD:400,dI:-1,dO:-1,sb:-1,b0:2,b1:8},{z:'Y',pf:1,tA:570,tD:600,dI:-1,dO:-1,sb:-1,b0:2,b1:8},{z:'Y',pf:2,tA:150,tD:190,dI:1,dO:1,sb:1,b0:2,b1:8},{z:'Y',pf:2,tA:450,tD:480,dI:1,dO:1,sb:3,b0:2,b1:8}];
 /* เพลาของขบวน: ระยะจากหัวขบวน (เมตร) หัวรถจักร 2 แคร่ แคร่ละ 3 เพลา แล้วตู้โดยสาร 6 ตู้ ตู้ละ 2 แคร่ แคร่ละ 2 เพลา */
 const LOCO=16.26,CAR=20,NCAR=6,CAX=[1.9,4.1,15.9,18.1],AX=[1.88,3.53,5.18,11.08,12.73,14.38];for(let k=0;k<NCAR;k++)CAX.forEach(a=>AX.push(LOCO+CAR*k+a));
 const SND={clk:'r_mwlclk_1',rol:'r_mwlrol_1',loc:'r_mwlloc_1',inn:'r_mwlin_1',horn:'r_mwlhorn_1',bell:'r_mwlbell_1',riv:'r_mwlriv_1',sta:'r_mwlsta_1',ayu:'r_mwlayu_1',hrl:'r_mwlhrl_1'},FILES=Object.keys(SND).map(k=>SND[k]);
 const SGL=.6,SGR=.7,SGC=.75,SGI=.45,SGIN=.3,SGV=.095,SGRI=.32,SGLI=.22,SGHI=.3,RHO=1400,/* รอบ 242 (ผู้บงการสั่ง 19 ธ.ค. 2569 02:51): เสียงรถไฟดังขึ้น (หัวรถจักร .42 เป็น .6 ตัวขบวน .5 เป็น .7 ล้อกระทบราง .6 เป็น .75 ในตู้ .3 เป็น .45) ในตู้ได้ยินล้อบนราง (SGRI) และเครื่องหัวรถจักรทึบๆ (SGLI) หวูดในตู้ (SGHI) หวูดลากยาวได้ยินไกล RHO เมตร */RLO=230,RRO=200,RCK=60,RRV=110;/* รอบ 242: น้ำไหลริมแม่น้ำ (SGV) เดิม .3 ดังกว่าบรรยากาศย่านราว 14 เดซิเบล ลดเหลือดังกว่าบรรยากาศย่าน 4 เดซิเบลตอนยืนริมตลิ่ง *//* ความดังสูงสุด: เครื่องยนต์หัวรถจักร ตัวขบวน ล้อกระทบราง ล้อกระทบรางในตู้ เสียงในตู้ น้ำ / ระยะได้ยิน (ก้าว): หัวรถจักร ตัวขบวน ล้อกระทบราง แม่น้ำ */
 const RL={on:0,sv:0,dep:0,arr:0,cl:10,dn:2,bx:0,by:0,pre:0,go:0,tkd:0,stp:0,fin:0,n:0,err:0,lock:0,sayT:0,sndT:0,ckE:0,ck:0,cki:0,gl:0,gr:0,gi:0,gv:0,buy:0,brd:0,free:0,pay:0,xg:0,rec:0,bell:0,horn:0,hap:0,hz:-1,nw:0,tT:0,ev:OB.map(()=>({h:-1,ap:-1}))};
 const bad=(w,e)=>{RL.err++;MW.er('rail',w,e)};
 const tell=(t,i)=>MW.tell(t,i);
 const srv=()=>{try{const v=+MW.sys.time.sNow();if(Number.isFinite(v)&&v>1e12)return v}catch(e){}return Date.now()};
 const sm=t=>t*t*(3-2*t),dsm=t=>6*t*(1-t),md=u=>((u%CYC)+CYC)%CYC,cyc=ms=>md(ms/1000);
 const secTxt=n=>{n=Math.max(1,Math.round(n));return n>=60?Math.floor(n/60)+' นาที'+(n%60?' '+(n%60)+' วินาที':''):n+' วินาที'};
 /* สถานะของขบวน o ที่เวลา ms: c จุดกลางขบวนตามแกนของราง v ความเร็ว (มีทิศ) st จอดอยู่ dt วินาทีนับจากมาถึง D เวลาจอด open ประตูเปิดให้ขึ้น dir ทิศที่หัวขบวนหัน */
 const obAt=(o,ms)=>{const u=cyc(ms),D=o.tD-o.tA,dt=md(u-o.tA),S0=G[o.z];let c=S0.cen,v=0,st=1;
  if(dt>D){const a=dt-D,b=CYC-dt;if(a<=b){c=S0.cen+o.dO*.5*ACC*a*a;v=o.dO*ACC*a}else{c=S0.cen-o.dI*.5*ACC*b*b;v=o.dI*ACC*b}st=0}
  return{o,c,v,st,dt,D,left:D-dt,open:st&&o.sb>=0&&dt>=o.b0&&dt<D-o.b1?1:0,dir:st?(o.dI!==o.dO&&dt<D/2?o.dI:o.dO):(v<0?-1:1)}};
 const docked=(k,pf,ms)=>{for(const o of OB){if(o.z!==k||o.sb<0||(pf&&o.pf!==pf))continue;const q=obAt(o,ms);if(q.st)return q}return null};
 /* การวิ่งของขบวนโดยสารตอนผู้เล่นนั่ง: วิ่งเป็นช่วงระหว่างสถานี เร่ง แล่น แล้วเบา จอดสถานีระหว่างทางช่วงสั้น t วินาทีนับจากออก คืน v ความเร็ว s ระยะทางสะสม stp จำนวนสถานีระหว่างทางที่ถึงแล้ว last ช่วงสุดท้าย q ส่วนของช่วง */
 const segT=sv=>{const n=TY[sv.ty].stops.length;return (sv.run-DW*n)/(n+1)};
 const rideAt=(sv,t)=>{const y=TY[sv.ty],n=y.stops.length,T=segT(sv),Dg=y.vmax*T/1.5;t=Math.max(0,Math.min(sv.run,t));const i=Math.min(n,Math.floor(t/(T+DW))),u=t-i*(T+DW);if(u>=T)return i>=n?{v:0,s:(n+1)*Dg,stp:n,last:1,q:1,dw:0}:{v:0,s:(i+1)*Dg,stp:i+1,last:0,q:1,dw:1};const q=u/T;return{v:Dg*dsm(q)/T,s:i*Dg+Dg*sm(q),stp:i,last:i===n?1:0,q,dw:0}};
 const stopsOf=sv=>sv.fr==='C'?TY[sv.ty].stops:TY[sv.ty].stops.slice().reverse();
 /* ---------- ตั๋วในกระเป๋า ---------- */
 const tkReg=()=>{let f=0;try{const ST=STM();if(!ST||!ST.MWI)return 0;[1,2].forEach(t=>{const y=TY[t],m=ST.MWI[y.tk];if(!m||m.n!==y.tn||m.u!==TKU||m.mx!==TKMX){ST.MWI[y.tk]={n:y.tn,u:TKU,mx:TKMX};f++}})}catch(e){bad('ลงทะเบียนตั๋วรถไฟ',e)}return f};
 const tkOk=()=>{try{const ST=STM();if(!ST||!ST.MWI)return true;return [1,2].every(t=>{const y=TY[t],m=ST.MWI[y.tk];return !!m&&m.n===y.tn&&m.u===TKU&&m.mx===TKMX})}catch(e){return false}};
 const tkN=k=>{try{const ST=STM();if(!ST||!ST.has())return 0;return ((ST.get('bag')||{})[k])|0}catch(e){return 0}};
 const cashNow=()=>{try{const t=EC().cashTxt();return t?'เหลือ'+t:''}catch(e){return ''}};
 const busy=()=>{try{const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return 'เจ้านั่งอยู่ในรถยนต์ ลงจากรถก่อนจึงเข้าสถานีได้';const B9=MW.sys.bike;if(B9&&B9.on&&B9.on())return 'เจ้าขี่รถมอเตอร์ไซค์อยู่ จอดและลงจากรถก่อนจึงเข้าสถานีได้';const P9=MW.sys.phone;if(P9&&P9.rideBusy&&P9.rideBusy())return 'เจ้าเรียกวินมอเตอร์ไซค์ไว้ ให้เที่ยวนั้นจบหรือยกเลิกก่อนจึงเข้าสถานีได้'}catch(e){}return ''};
 const near=w=>!!w&&Math.max(Math.abs(S.x-w.x),Math.abs(S.y-w.y))<=2;
 const locked=()=>{if(Date.now()<RL.lock){tell('รอสักครู่ ขั้นตอนก่อนหน้ายังไม่เสร็จ',1);return true}return false};
 const stn=k=>k==='C'||k==='Y'?G[k]:null,oth=k=>k==='C'?'Y':'C',dstN=k=>k==='C'?AYU:BKK;
 /* ---------- ข้อความ ---------- */
 const HOW='วิธีนั่งรถไฟทางไกล ซื้อตั๋วที่ช่องขายตั๋วในโถงสถานี จ่ายเงินสด รถธรรมดาชั้น 3 ราคา '+TY[1].fare+' บาท รถเร็วชั้น 3 ราคา '+TY[2].fare+' บาท สถานีรถไฟไม่มีประตูกั้น ถือตั๋วเดินไปชานชาลาได้เลย กด Tab หาประตูขึ้นรถไฟ ยืนรอที่ประตู เมื่อขบวนจอดให้ขึ้นได้แล้วกด Enter เพื่อขึ้นรถ ขบวนออกตรงเวลา รถไม่รอคน ที่สถานีรถไฟอยุธยามีระฆังสถานี ตีตามรหัสบอกว่าขบวนไหนใกล้ถึงและขบวนไหนจะออก ฟังรหัสได้ที่ป้ายแผนที่ย่านสถานีรถไฟอยุธยา ขบวนออกแล้วนายตรวจมาตรวจตั๋ว ถ้าไม่มีตั๋วนายตรวจออกตั๋วให้บนขบวนในราคาเดียวกัน ถึงสถานีปลายทางเกมพาลงจากรถเอง';
 const PSRC='ค่าโดยสารตั้งตามของจริง รถไฟจาก'+BKK+'ไป'+AYU+' รถธรรมดาชั้น 3 คนละ '+TY[1].fare+' บาท อีกขบวนคนละ '+TY[2].fare+' บาท ของจริงใช้เวลาราว 2 ชั่วโมง ในเกมย่อตามนาฬิกาของโลกปัจจุบัน รถธรรมดานั่ง '+secTxt(SV[0].run)+' รถเร็วนั่ง '+secTxt(SV[2].run)+' ขบวนในเกมมีหัวรถจักรดีเซล 1 คันกับตู้โดยสารชั้น 3 จำนวน '+NCAR+' ตู้ ยาวราว '+TLEN+' เมตร จำนวนตู้ ความยาวตู้ และสถานีที่รถเร็วหยุด เป็นค่าประมาณ';
 const nextOf=(k,ms)=>OB.filter(o=>o.z===k&&o.sb>=0).map(o=>{const q=obAt(o,ms),y=TY[SV[o.sb].ty];return{o,q,y,w:q.open?0:md(o.tA+o.b0-cyc(ms)),dp:md(o.tD-cyc(ms))}}).sort((a,b)=>a.dp-b.dp);
 const nextTxt=k=>{const ms=srv(),s=stn(k);if(!s)return '';return nextOf(k,ms).map(e=>e.y.n+'ไป'+dstN(k)+' ชานชาลา '+e.o.pf+' '+(e.q.open?'จอดอยู่ ขึ้นได้ ออกในอีก '+secTxt(e.dp):e.q.st&&e.q.dt<e.o.b0?'เพิ่งเข้าจอด ผู้โดยสารกำลังลง':e.q.st?'ปิดรับผู้โดยสารแล้ว กำลังจะออก ขบวนถัดไปให้ขึ้นได้ในอีก '+secTxt(e.w):'เข้าจอดและให้ขึ้นได้ในอีก '+secTxt(e.w)+' ออกในอีก '+secTxt(e.dp))).join(' / ')};
 /* ---------- ประตูสถานีรถไฟกลาง ---------- */
 const goIn=()=>{try{const b=busy();if(b)return tell(b,1);if(locked())return;if(!DS.mvTo(ZC.X0+G.C.door[0],ZC.Y0+G.C.door[1]))return tell('เข้าสถานีไม่สำเร็จ ลองใหม่อีกครั้ง',1);RL.lock=Date.now()+600;
   tell('เจ้าเดินผ่านประตูเข้ามาในโถง'+G.CST+' ช่องขายตั๋วอยู่ทางตะวันตก ป้ายบอกเวลาขบวนอยู่กลางโถง ที่นั่งรออยู่ทางตะวันออก ชานชาลาอยู่ทางใต้ กด Tab เลือก รถไฟไป'+AYU+' รถธรรมดา '+TY[1].fare+' บาท รถเร็ว '+TY[2].fare+' บาท',1)}catch(e){bad('เข้าสถานีรถไฟกลาง',e)}};
 const goOut=()=>{try{if(locked())return;if(!DS.mvTo(Z2.X0+460,Z2.Y0+307))return tell('ออกจากสถานีไม่สำเร็จ ลองใหม่อีกครั้ง',1);RL.lock=Date.now()+600;
   tell('เจ้าเดินออกจาก'+G.CST+' มายืนบนทางเท้าฝั่งใต้ของถนนเลียบเมือง ย่าน'+DS.SUN+' กด R ฟังว่ายืนอยู่ตรงไหน',1)}catch(e){bad('ออกจากสถานีรถไฟกลาง',e)}};
 /* ---------- ช่องขายตั๋ว และป้ายบอกเวลาขบวน ---------- */
 const buy=(k,t)=>{try{const ST=STM(),E=EC(),y=TY[t];if(!ST||!ST.has()||!E||!y){tell('ช่องขายตั๋วขัดข้อง ลองใหม่อีกครั้ง',1);return false}if(locked())return false;
   if(tkN(y.tk)>=TKMX){tell('เจ้ามี'+y.tn+'อยู่แล้ว '+TKMX+' '+TKU+' ถือได้ไม่เกิน '+TKMX+' '+TKU+' ใช้ตั๋วที่มีก่อน',1);return false}
   const bg=ST.get('bag')||{},mxk=Math.min(KMAX,ST.BN||KMAX);if(!(y.tk in bg)&&Object.keys(bg).length>=mxk){tell('กระเป๋าของเจ้าใส่ของได้ไม่เกิน '+mxk+' ชนิด ตอนนี้ครบแล้ว กินหรือใช้ของเดิมให้หมดสักชนิดก่อน หรือขึ้นรถไปก่อนแล้วซื้อตั๋วกับนายตรวจบนขบวน',1);return false}
   const c=E.cash();if(c===null||c<y.fare){tell('เงินสดไม่พอ '+y.tn+'ราคา '+y.fare+' บาท เจ้ามี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(y.fare-(c||0))+' บาท ถ้าจำเป็นต้องเดินทาง ขึ้นรถไปก่อนได้ นายตรวจจะเก็บเท่าที่ทำได้',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=y.fare)||((d.bag[y.tk]|0)>=TKMX))return false;d.cash-=y.fare;d.bag[y.tk]=(d.bag[y.tk]|0)+1;d.lsp=Math.min(1e12,(Number.isInteger(d.lsp)?d.lsp:0)+y.fare)},true);
   if(!ok){tell('ซื้อไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   let tt=0;try{const A9=AUS();tt=A9&&A9.cash?+A9.cash(y.fare,0)||0:0}catch(e){}RL.buy++;RL.lock=Date.now()+Math.min(3500,Math.round(tt*1000)+200);
   tell('เจ้าจ่ายเงิน '+y.fare+' บาทที่ช่องขายตั๋ว พนักงานยื่น'+y.tn+'ให้ 1 '+TKU+' ไป'+dstN(k)+' '+cashNow()+' ถือตั๋วไปชานชาลาได้เลย กด Tab หาประตูขึ้นรถไฟ',1);return true}catch(e){bad('ซื้อตั๋วรถไฟ',e);return false}};
 const ticket=w=>{try{const k=w&&w.rk,s=stn(k);if(!s)return;
   menu('ช่องขายตั๋ว '+s.n,[{t:'ซื้อ'+TY[1].tn+' ไป'+dstN(k)+' ราคา '+TY[1].fare+' บาท',a:'b1'},{t:'ซื้อ'+TY[2].tn+' ไป'+dstN(k)+' ราคา '+TY[2].fare+' บาท',a:'b2'},{t:'ฟังว่าขบวนถัดไปออกเมื่อไร',a:'next'},{t:'ฟังวิธีนั่งรถไฟ',a:'how'},{t:'ฟังที่มาของค่าโดยสารและขบวนรถ',a:'src'},{t:'ปิดเมนู',a:'x'}],
    {mw:'rltk',ent:x=>{if(!x)return;if(x.a==='how')return say(HOW,1);if(x.a==='src')return say(PSRC,1);if(x.a==='next')return say(nextTxt(k),1);mode='play';mn=null;if(x.a==='b1'||x.a==='b2'){if(!near(w))return tell('เจ้าเดินออกห่างจากช่องขายตั๋วแล้ว กลับมายืนหน้าช่องก่อนจึงซื้อได้',1);buy(k,x.a==='b1'?1:2)}else tell('ปิดเมนู')}})}catch(e){bad('ช่องขายตั๋ว',e)}};
 const board=w=>{try{const k=w&&w.rk,s=stn(k);if(!s)return;tell('ป้ายบอกเวลาขบวน '+s.n+' '+nextTxt(k),1)}catch(e){bad('ป้ายบอกเวลาขบวน',e)}};
 /* ---------- ทางข้ามรางที่สถานีอยุธยา ---------- */
 const xBlock=ms=>{for(const o of OB){if(o.z!=='Y'||o.pf!==1)continue;const q=obAt(o,ms);if(q.st||q.dt<=q.D+12)return 'ขบวนรถจอดขวางทางข้ามรางอยู่ เจ้าหน้าที่ยังไม่ให้ข้าม รอให้ขบวนออกไปก่อน';if(CYC-q.dt<=25)return 'ขบวนรถกำลังเข้าสถานี เจ้าหน้าที่เป่านกหวีดห้ามข้ามราง รอให้ขบวนจอดและออกไปก่อน'}return ''};
 const cross=w=>{try{if(!w||(w.sd!==1&&w.sd!==2))return;if(locked())return;const b=xBlock(srv());if(b)return tell(b,1);const to=w.sd===1?2:1,p=G.Y.xg[to];
   if(!DS.mvTo(Z3.X0+p[0],Z3.Y0+p[1]))return tell('ข้ามรางไม่สำเร็จ ลองใหม่อีกครั้ง',1);RL.xg++;RL.lock=Date.now()+600;
   tell('เจ้ามองซ้ายมองขวา ไม่มีขบวน แล้วเดินข้ามรางมาถึงชานชาลา '+to+' '+G.YST+(to===2?' ขบวนไป'+BKK+'จอดที่ชานชาลานี้ กด Tab หาประตูขึ้นรถไฟ '+nextTxt('Y'):' อาคารสถานีและทางออกอยู่ทางตะวันตก'),1)}catch(e){bad('ทางข้ามราง',e)}};
 /* ---------- ท่าเรือ และป้ายแผนที่ย่าน ---------- */
 const PIER='ท่าเรือข้ามฟากไปเกาะเมือง'+AYU+' ของจริงค่าเรือคนละ 5 บาท เรือข้ามแม่น้ำป่าสักไปขึ้นฝั่งเกาะเมือง ซึ่งมีตลาด วัด และโบราณสถาน ในเกมเรือข้ามฟากและเกาะเมืองจะเปิดในรอบถัดไป ตอนนี้ยืนฟังเสียงแม่น้ำที่ท่าเรือได้';
 const pier=()=>{try{tell(PIER,1)}catch(e){bad('ท่าเรือ',e)}};
 const SIGN=()=>['ย่าน'+G.YST+' จังหวัดพระนครศรี'+AYU+' กว้างยาวด้านละ 601 ก้าว ระยะในย่านย่อจากของจริง ทางรถไฟทอดเหนือใต้อยู่ฝั่งตะวันออกของย่าน แม่น้ำป่าสักอยู่ฝั่งตะวันตก',
  G.YST+'ของจริงเปิดใช้เมื่อ 26 มีนาคม 2439 มี 3 ชานชาลา ในเกมเปิด 2 ชานชาลา ชานชาลา 1 ติดอาคารสถานี ขบวนจาก'+BKK+'จอด ชานชาลา 2 อยู่ระหว่างราง ขบวนไป'+BKK+'จอด ข้ามไปชานชาลา 2 ที่ทางข้ามราง',
  'ในอาคารสถานีมีช่องขายตั๋ว ป้ายบอกเวลาขบวน และที่นั่งรอ รถธรรมดา '+TY[1].fare+' บาท รถเร็ว '+TY[2].fare+' บาท',
  'ระฆังสถานีแขวนหน้าห้องนายสถานี ตีตามรหัสของรถไฟไทย ขบวนจาก'+BKK+' ห่าง 2 สถานีตี 1 ครั้ง ห่าง 1 สถานีตี 5 ครั้ง ขบวนไป'+BKK+' ห่าง 2 สถานีตี 2 ครั้งเร็วๆ ห่าง 1 สถานีตี 4 ครั้ง ขบวนจะออกตี 3 ครั้งช้าๆ',
  'ออกจากอาคารสถานีทางตะวันตกเป็นลานหน้าสถานี ข้ามถนนหน้าสถานีรถไฟที่ทางม้าลาย แล้วเดินเข้าซอยท่าเรือไปทางตะวันตก ผ่านร้านเช่าจักรยานและมอเตอร์ไซค์ สุดซอยเป็นท่าเรือข้ามฟากริมแม่น้ำป่าสัก',
  'ทางเดินริมแม่น้ำป่าสักทอดเหนือใต้ เชื่อมซอยสถานีรถไฟ 1 ทางเหนือ ซอยท่าเรือตรงกลาง และซอยสถานีรถไฟ 2 ทางใต้ ทุกซอยออกไปถนนหน้าสถานีรถไฟได้',
  'ทางเดินริมทางรถไฟต่อจากชานชาลา 1 ไปทางเหนือและทางใต้ ยืนตรงนั้นฟังขบวนวิ่งผ่านได้ ได้ยินเสียงล้อกระทบรอยต่อรางทีละตู้',
  'ย่านนี้เปิดช่วงแรก เดินสำรวจได้ทั้งย่าน บ้าน ร้านเช่าจักรยาน เรือข้ามฟาก และเกาะเมือง จะเปิดในรอบถัดไป กลับ'+BKK+'ได้ด้วยรถไฟจากชานชาลา 2 ถ้าเงินไม่พอค่าตั๋ว ขึ้นรถได้ นายตรวจจะให้เดินทางต่อ'];
 const sign=()=>{try{menu('ป้ายแผนที่ย่าน'+G.YST,SIGN().map(t=>({t})),{mw:'rlsign',ent:x=>say(x?x.t:'',1)})}catch(e){bad('ป้ายแผนที่ย่าน',e)}};
 /* ---------- ขึ้นรถ นั่งรถ ลงรถ ---------- */
 const getOn=w=>{try{const k=w&&w.rk,s=stn(k);if(!s)return;if(RL.on)return;if(locked())return;const ms=srv(),q=docked(k,k==='C'?w.pf:0,ms);
   if(!q)return tell('ยังไม่มีขบวนจอดที่ชานชาลานี้ '+nextTxt(k)+' ยืนรอที่นี่ได้',1);
   const sv=SV[q.o.sb],y=TY[sv.ty];if(!q.open)return tell(q.dt<q.o.b0?'ขบวน'+y.n+'เพิ่งเข้าจอด ผู้โดยสารขาเข้ากำลังลง รอสักครู่แล้วกด Enter อีกครั้ง':'ขบวนนี้กำลังจะออก พนักงานไม่ให้ขึ้นแล้ว รอขบวนถัดไป '+nextTxt(k),1);
   const p=G.seat(sv.i,w.dn),dep=ms+Math.round(q.left*1000);
   Object.assign(RL,{on:1,sv:sv.i,dep,arr:dep+sv.run*1000,cl:q.o.b1,dn:Math.max(1,Math.min(3,w.dn|0))||2,bx:S.x,by:S.y,pre:0,go:0,tkd:0,stp:0,fin:0,hz:-1,sayT:0,ckE:0});RL.brd++;
   if(!DS.mvTo(ZT.X0+p[0],ZT.Y0+p[1])){RL.on=0;return tell('ขึ้นรถไม่สำเร็จ ลองใหม่อีกครั้ง',1)}
   tell('เจ้าก้าวขึ้นตู้โดยสารชั้น 3 ขบวน'+y.n+'ไป'+dstN(k)+' นั่งลงบนเก้าอี้ริมหน้าต่าง ขบวนจะออกในอีก '+secTxt(q.left)+(tkN(y.tk)>=1?' เจ้ามีตั๋วแล้ว':' เจ้ายังไม่มี'+y.tn+' นายตรวจจะออกตั๋วให้บนขบวน ราคา '+y.fare+' บาท')+' ถ้าจะลงก่อนขบวนออก กด Esc',1)}catch(e){bad('ขึ้นรถไฟ',e)}};
 const landAt=(k,pf,dn)=>{const s=G[k],z=ZOF[k],o=(Math.max(1,Math.min(3,dn|0))-2);return k==='C'?[z.X0+s.cen+o*48,z.Y0+s.pf[pf]]:[z.X0+s.pf[pf],z.Y0+s.cen+o*40]};
 const alight=(k,pf,msg)=>{const p=landAt(k,pf,RL.dn);RL.on=0;RL.pre=0;DS.mvTo(p[0],p[1]);if(msg)tell(msg,1)};
 const stepOff=()=>{const sv=SV[RL.sv];RL.on=0;if(Number.isFinite(RL.bx)&&DS.walkAt(RL.bx,RL.by))DS.mvTo(RL.bx,RL.by);else if(sv)alight(sv.fr,sv.pf,'');tell('เจ้าลุกจากที่นั่ง ก้าวลงจากรถกลับมายืนบนชานชาลา',1)};
 const arrTxt=sv=>sv.to==='Y'?'ถึง'+G.YST+' เจ้าก้าวลงจากรถมายืนบนชานชาลา 1 ขบวนนี้ไปต่อทางเหนือ อาคารสถานีและทางออกอยู่ทางตะวันตก กด Tab หาประตูอาคารสถานี ออกไปลานหน้าสถานี ข้ามถนนแล้วเข้าซอยท่าเรือไปริมแม่น้ำป่าสักได้':'ถึง'+G.CST+' สถานีปลายทาง เจ้าก้าวลงจากรถมายืนบนชานชาลา '+sv.ap+' โถงสถานีและประตูออกถนนเลียบเมืองอยู่ทางเหนือ'+(sv.ap===2?' เดินไปทางตะวันตกอ้อมปลายรางก่อน':'')+' กด M เลือกประตูออกไปถนนเลียบเมือง';
 const arrive=()=>{const sv=SV[RL.sv];if(!sv){RL.on=0;return}RL.n++;
  try{const ST=STM();if(ST&&ST.has())ST.tx(q=>{q.ln=Math.min(1e9,(Number.isInteger(q.ln)?q.ln:0)+1)},true)}catch(e){bad('บันทึกจำนวนเที่ยว',e)}
  alight(sv.to,sv.ap,arrTxt(sv))};
 /* นายตรวจตรวจตั๋ว: มีตั๋วตรงชนิด เจาะแล้วเก็บ / มีตั๋วอีกชนิด ใช้แทนได้ (ตั๋วรถธรรมดาขึ้นรถเร็วเก็บส่วนต่าง) / ไม่มีตั๋ว ออกตั๋วบนขบวนราคาเดียวกัน / เงินไม่พอ ให้เดินทางต่อ ไม่มีทางตัน */
 const conduct=()=>{RL.tkd=1;try{const ST=STM(),E=EC(),sv=SV[RL.sv],y=TY[sv.ty],o=TY[sv.ty===1?2:1];if(!ST||!ST.has())return;const use=k=>ST.tx(d=>{if(!((d.bag[k]|0)>=1))return false;d.bag[k]=(d.bag[k]|0)-1;if(d.bag[k]<=0)delete d.bag[k]},true);
   const pay=n=>{const c=E?E.cash():null;if(c===null||c<n)return false;return !!ST.tx(d=>{if(!(d.cash>=n))return false;d.cash-=n;d.lsp=Math.min(1e12,(Number.isInteger(d.lsp)?d.lsp:0)+n)},true)};
   if(tkN(y.tk)>=1&&use(y.tk))return tell('นายตรวจเดินมาตรวจตั๋ว เจ้ายื่น'+y.tn+' นายตรวจเจาะตั๋วแล้วเก็บไว้ เดินทางได้ถึงปลายทาง');
   if(tkN(o.tk)>=1&&use(o.tk)){const df=y.fare-o.fare;if(df<=0)return tell('นายตรวจเดินมาตรวจตั๋ว เจ้ายื่น'+o.tn+' ตั๋วนี้ใช้กับขบวน'+y.n+'ได้ ไม่มีเงินทอนส่วนต่าง นายตรวจเจาะตั๋วแล้วเก็บไว้');
    if(pay(df)){RL.pay++;return tell('นายตรวจเดินมาตรวจตั๋ว เจ้ายื่น'+o.tn+' ขบวนนี้เป็น'+y.n+' นายตรวจเก็บส่วนต่าง '+df+' บาท '+cashNow())}RL.free++;return tell('นายตรวจเดินมาตรวจตั๋ว เจ้ายื่น'+o.tn+' ขบวนนี้เป็น'+y.n+' ต้องจ่ายส่วนต่าง '+df+' บาท นายตรวจเห็นว่าเจ้าไม่มีเงินพอ จึงให้เดินทางต่อ')}
   if(pay(y.fare)){RL.pay++;try{const A9=AUS();if(A9&&A9.cash)A9.cash(y.fare,0)}catch(e){}return tell('นายตรวจเดินมาตรวจตั๋ว เจ้าไม่มีตั๋ว นายตรวจออกตั๋วให้บนขบวน เก็บค่าโดยสาร '+y.fare+' บาท '+cashNow())}
   RL.free++;tell('นายตรวจเดินมาตรวจตั๋ว เจ้าไม่มีตั๋วและเงินสดไม่พอค่าโดยสาร '+y.fare+' บาท นายตรวจจดชื่อไว้ แล้วให้เดินทางต่อจนถึงปลายทาง')}catch(e){bad('นายตรวจตรวจตั๋ว',e)}};
 const rideTxt=()=>{const sv=SV[RL.sv];if(!RL.on||!sv)return '';const ms=srv(),y=TY[sv.ty],d=sv.to==='Y'?G.YST:G.CST;if(ms<RL.dep)return 'เจ้านั่งอยู่ในตู้โดยสารชั้น 3 ขบวน'+y.n+' จอดอยู่ที่'+G[sv.fr].n+' จะออกในอีก '+secTxt((RL.dep-ms)/1000);
  const r=rideAt(sv,(ms-RL.dep)/1000),L=stopsOf(sv),nx=r.stp<L.length?'สถานี'+L[r.stp]:d;return 'เจ้านั่งอยู่ในตู้โดยสารชั้น 3 ขบวน'+y.n+'ไป'+d+(r.dw?' ขบวนจอดอยู่ที่สถานี'+L[r.stp-1]:' สถานีต่อไป '+nx)+' ถึงปลายทางในอีก '+secTxt(Math.max(1,(RL.arr-ms)/1000))};
 const whereTxt=()=>RL.on?rideTxt():'';
 const rideTick=()=>{if(!RL.on)return;const ms=srv(),sv=SV[RL.sv];if(!sv||DS.here()!==ZT){RL.on=0;return}
  if(ms>=RL.arr+1500)return arrive();const y=TY[sv.ty],d=sv.to==='Y'?G.YST:G.CST;
  if(ms<RL.dep){if(!RL.pre&&ms>=RL.dep-RL.cl*1000){RL.pre=1;tell('ขบวน'+y.n+'กำลังจะออกไป'+d+' ลงไม่ได้แล้ว')}return}
  const t=(ms-RL.dep)/1000,r=rideAt(sv,t),L=stopsOf(sv);
  if(!RL.go){RL.go=1;RL.pre=1;tell('หัวรถจักรเปิดหวูด ขบวน'+y.n+'ออกจาก'+G[sv.fr].n+'แล้ว จอด '+L.length+' สถานีระหว่างทาง ถึง'+d+'ในอีก '+secTxt(sv.run-t))}
  if(!RL.tkd&&t>=TKT)conduct();
  if(r.stp<L.length&&!r.dw&&r.q>=.8&&RL.hz!==r.stp){RL.hz=r.stp;try{const md9=(AUD()&&AUD().med)?AUD().med():1;if(HOOK.envK(SND.horn,{g:SGHI*md9,bus:'amb',att:.005,rel:.2,lp:1800}))RL.hap++}catch(e){}}/* รอบ 242: ใกล้ถึงสถานีระหว่างทาง หัวรถจักรบีบหวูด ในตู้ได้ยินทึบๆ */
 if(r.stp>RL.stp){RL.stp=r.stp;const nm=L[r.stp-1],nx=r.stp<L.length?'สถานี'+L[r.stp]:d;if(nm)tell('ถึงสถานี'+nm+' ขบวนจอดครู่เดียว สถานีต่อไป '+nx)}
  if(!RL.fin&&r.last&&r.q>=.7){RL.fin=1;tell('สถานีต่อไป '+d+(sv.to==='C'?' สถานีปลายทาง':'')+' เตรียมตัวลง')}};
 /* ออกจากเกมหรือหน้าเกมถูกโหลดใหม่ระหว่างนั่งรถ: กลับมาจะยืนในเขตตู้โดยสารโดยไม่ได้นั่งรถ ให้ถือว่าขบวนของตู้นั้นถึงปลายทางแล้ว */
 const inCoach=()=>!RL.on&&DS.here()===ZT;
 const recover=()=>{if(!inCoach())return false;const i=Math.max(0,Math.min(3,Math.floor((S.y-ZT.Y0-1)/5))),sv=SV[i];RL.dn=2;RL.rec++;alight(sv.to,sv.ap,'รถไฟถึง'+(sv.to==='Y'?G.YST:G.CST)+'แล้ว เจ้าก้าวลงจากรถมายืนบนชานชาลา '+sv.ap);return true};
 const MOVE={go:1,enter:1,esc:1};/* รอบ 242 (ผู้บงการสั่ง 02:51 ในรถไฟต้องเดินได้): ปุ่มเดินไม่ถูกจับแล้ว เดินในตู้ของตัวเองได้ (ตู้แต่ละขบวนมีผนังกั้น) Enter และ Esc ยังเป็นปุ่มลงรถก่อนขบวนออก */
 const key=a=>{try{if(!RL.on||!MOVE[a])return false;const ms=srv(),can=ms<RL.dep-RL.cl*1000;
   if((a==='esc'||a==='enter')&&can){stepOff();return true}
   const now=Date.now();if(now-RL.sayT>2500){RL.sayT=now;tell(rideTxt()+(can?' กด Esc ถ้าจะลง':' ลงได้เมื่อถึงสถานีปลายทาง'),1)}return true}catch(e){bad('ปุ่มตอนอยู่ในรถไฟ',e);return false}};
 /* ---------- เสียง ---------- */
 const lis=()=>{const z=DS.here();if(z===ZC)return{k:'C',a:S.x-ZC.X0,p:S.y-ZC.Y0};if(z===Z3)return{k:'Y',a:S.y-Z3.Y0,p:S.x-Z3.X0};return null};
 /* ทิศซ้ายขวาของเสียงที่จุด (ตามแกน, ตั้งฉากแกน) เทียบกับหน้าที่ผู้เล่นหัน */
 const panOf=(L,a,p)=>{const dx=L.k==='C'?a-L.a:p-L.p,dy=L.k==='C'?p-L.p:a-L.a,q=Math.hypot(dx,dy);if(!(q>.5))return 0;const fx0=DX[S.f],fy0=DY[S.f],fl=Math.hypot(fx0,fy0)||1;let pan=(dx*-(fy0/fl)+dy*(fx0/fl))/q*.8*Math.min(1,q/6);if(!Number.isFinite(pan))pan=0;return Math.max(-.8,Math.min(.8,pan))};
 const hearAt=(q,L)=>{const tk=G[L.k].tk[q.o.pf],pp=tk-L.p,dx=Math.max(0,Math.abs(L.a-q.c)-HALF),d=Math.hypot(dx,pp),lc=q.c+q.dir*(HALF-LOCO/2),dl=Math.hypot(L.a-lc,pp),sp=Math.min(1,Math.abs(q.v)/10),tc=q.c-q.dir*HALF,tb=!q.st&&Math.abs(q.v)>3?1+.7*Math.max(0,1-Math.hypot(L.a-tc,pp)/15):1;/* รอบ 242: ท้ายขบวนผ่านดังชัด (ผู้บงการสั่ง 02:51) */
  return{d,dl,lc,tk,gr:d<RRO?Math.pow(1-d/RRO,1.3)*sp*tb:0,gl:dl<RLO?Math.pow(1-dl/RLO,1.3)*(.3+.7*sp):0,near:Math.max(q.c-HALF,Math.min(q.c+HALF,L.a))}};
 const need=()=>{const z=DS.here();if(RL.on||z===ZT)return [SND.inn,SND.clk,SND.rol,SND.loc,SND.bell,SND.horn,SND.hrl];if(z===ZC)return [SND.clk,SND.rol,SND.loc,SND.horn,SND.hrl];if(z===Z3)return [SND.clk,SND.rol,SND.loc,SND.horn,SND.hrl,SND.bell,SND.riv];return []};
 const preload=U=>{try{if(!U||!U.KN||!U.knWant)return 0;let n=0;need().forEach(F=>{if(U.KN.url[F]&&!U.KN.buf[F]){U.knWant(F,1);n++}});return n}catch(e){return 0}};
 const bed=(id,F,g,pan,lp,U)=>{if(!F||!(g>.003)||!U.KN.url[F]){HOOK.bedSet(id,null,0);return 0}if(!U.KN.buf[F]){if(U.knWant)U.knWant(F,1);return 0}HOOK.bedSet(id,F,g,pan||0,lp||20000,1,.4);return g};
 /* รอบ 242 (ผู้บงการสั่ง 02:51 เร่งเครื่องค่อยๆ ออก เสียงเครื่องค่อยๆ ดันขึ้นทีละนิด): เครื่องหัวรถจักรเป็นเสียงเดียว ระดับเสียงตามคันเร่ง (แบบเดียวกับรถยนต์ กฎ 7 ธ.ค. 2569 ไต่ระดับสูงขึ้น ไม่ใช่แค่ดังขึ้น) เปลี่ยนช้าๆ ราว 1 วินาที
    คันเร่ง th 0 ถึง 1: จอดอยู่ 0 เดินเบา / ออกตัวเร่ง .35 แล้วเพิ่มตามความเร็วจนเต็ม / แล่นคงที่ .7 / เบรกเข้าสถานี .12 */
 const EG={v:null,n:0,miss:0,rt:0,t:0};
 const egRate=th=>.82+.36*Math.max(0,Math.min(1,+th||0));
 const egClose=()=>{const v=EG.v;EG.v=null;if(!v)return;try{const t=v.c.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.15);v.s.stop(t+.8)}catch(e){}};
 const egSet=(g,pan,th,lp)=>{try{if(!(g>.003)){egClose();return 0}const H=typeof HOOK!=='undefined'&&HOOK.eng2?HOOK.eng2:null;if(!H)return 0;const c=H.c();if(!c)return 0;
   if(!EG.v){const b=H.buf(SND.loc);if(!b){H.want(SND.loc);EG.miss++;return 0}const s=c.createBufferSource(),f=c.createBiquadFilter(),gg=c.createGain();s.buffer=b;s.loop=true;const lr=H.lp(SND.loc);if(lr&&lr[1]>lr[0]&&lr[1]<=b.duration){s.loopStart=lr[0];s.loopEnd=lr[1]}
    f.type='lowpass';f.frequency.value=lp||20000;gg.gain.value=0;s.connect(f);f.connect(gg);let nd=gg,pn=null;if(c.createStereoPanner){pn=c.createStereoPanner();gg.connect(pn);nd=pn}nd.connect(H.bus(c,'amb'));EG.rt=egRate(th);EG.t=Date.now();s.playbackRate.value=EG.rt;
    s.start(c.currentTime,lr?lr[0]+Math.random()*(lr[1]-lr[0])*.9:0);s.onended=()=>{try{s.disconnect();f.disconnect();gg.disconnect();if(pn)pn.disconnect()}catch(e){}};EG.v={s,f,g:gg,pn,c};EG.n++}
   const v=EG.v,t=v.c.currentTime;v.g.gain.setTargetAtTime(Math.min(1,g),t,.4);{const n=Date.now(),k=Math.min(1,Math.max(0,(n-EG.t)/1000)/1.2);EG.t=n;EG.rt+=(egRate(th)-EG.rt)*k;v.s.playbackRate.value=EG.rt}/* ไต่ระดับเองทีละนิดตามเวลาจริง (ราว 1.2 วินาที) ไม่พึ่งตัวตั้งเวลาของเครื่องเสียง */v.f.frequency.setTargetAtTime(lp||20000,t,.3);if(v.pn)v.pn.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,pan||0)),t,.2);return g}catch(e){bad('เสียงเครื่องหัวรถจักร',e);return 0}};
 const thOut=q=>{if(q.st)return 0;const a=q.dt-q.D;return a<=CYC-q.dt?.35+.65*Math.min(1,ACC*a/12):.12};
 const thRide=(sv,t)=>{const r=rideAt(sv,t);if(r.dw||r.v<.3)return 0;return r.q<.45?.35+.65*Math.min(1,r.v/TY[sv.ty].vmax):r.q<.55?.7:.12};/* ช่วงระหว่างสถานี: ครึ่งแรกเร่ง กลางช่วงแล่น ครึ่งหลังเบรก */
 const sndOff=()=>{egClose();try{if((RL.gl>0||RL.gr>0||RL.gv>0||RL.gi>0)&&typeof HOOK!=='undefined'&&typeof HOOK.bedSet==='function'){HOOK.bedSet('mwl1',null,0);HOOK.bedSet('mwl2',null,0);HOOK.bedSet('mwl3',null,0)}}catch(e){}RL.gl=0;RL.gr=0;RL.gv=0;RL.gi=0};
 const click=(g,pan,at,lp)=>{try{if(!(g>.02))return;if(HOOK.envK(SND.clk,{g:Math.min(1,g),pan,at:Math.max(0,at),att:.003,rel:.15,bus:'amb',lp:lp||0}))RL.ck++}catch(e){bad('เสียงล้อกระทบราง',e)}};
 /* เพลาที่ข้ามรอยต่อรางระหว่างตำแหน่งหัวขบวน h0 กับ h1 (ทิศ dir): คืนรายการ [ตำแหน่งรอยต่อ, ส่วนของช่วงเวลา, ลำดับเพลา] ใช้ทั้งตัวเล่นเสียงและตัวตรวจ */
 const ckG=(d,v)=>SGC*Math.min(1,Math.pow(8/Math.max(1,d),1.3))*Math.max(0,1-d/RCK)*(.5+.5*Math.min(1,Math.abs(v)/10));/* ความดังของล้อกระทบรอยต่อที่ระยะ d เมตร ความเร็ว v */
 const seatAt=()=>{const l=S.x-ZT.X0;return RL.on&&DS.here()===ZT&&l>=2&&l<=27?(l-2)*.8:4+6*(Math.max(1,Math.min(3,RL.dn|0))-1)},/* รอบ 242: เดินในตู้ได้ ตำแหน่งในตู้ (เมตรจากหัวตู้) ตามที่ยืนจริง */ckIn=a=>SGI*Math.min(1,3.5/Math.max(1.5,Math.abs(a-seatAt())));/* ที่นั่งอยู่ห่างหัวตู้ 4 10 หรือ 16 เมตรตามประตูที่ขึ้น แคร่ใกล้ที่นั่งดังกว่า */
 const crossings=(h0,h1,dir)=>{const o=[];if(!(Math.abs(h1-h0)>1e-6)||Math.abs(h1-h0)>JL)return o;for(let i=0;i<AX.length;i++){const a=h0-dir*AX[i],b=h1-dir*AX[i],lo=Math.min(a,b),hi=Math.max(a,b);for(let j=Math.floor(lo/JL)+1;j*JL<=hi;j++)o.push([j*JL,(j*JL-a)/(b-a),i])}return o};
 const LOOK=600;/* มองล่วงหน้า (มิลลิวินาที) มากกว่าสองรอบของลูปเกม ลูปคลาดไปหนึ่งรอบเสียงล้อไม่หาย (ชุดทดสอบรอบ 241 ข้อ ง1) */
 const sndTick=now=>{try{if(now-RL.sndT<200)return;RL.sndT=now;if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function'||typeof HOOK.envK!=='function')return;
   if(!MW.inMw||typeof ambOn==='undefined'||!ambOn||document.hidden)return sndOff();const U=AUD();if(!U||!U.KN)return sndOff();
   const ms=srv(),L=lis(),md0=U.med?U.med():1,t0=Math.max(now,RL.ckE),t1=now+LOOK;if(RL.on||L)preload(U);evTick(ms,L,md0);
   if(RL.on){const sv=SV[RL.sv],t=(ms-RL.dep)/1000;if(!sv){sndOff();RL.ckE=t1;return}
    const r=t<0?{v:0,s:0,dw:0}:rideAt(sv,t),vm=TY[sv.ty].vmax;/* รอบ 242 (ผู้บงการสั่ง 02:51): อยู่ในตู้แล้วเสียงข้างนอกต้องหายไป จึงไม่เล่นเสียงสถานีทางหน้าต่างอีก */
    RL.gi=bed('mwl2',SND.inn,SGIN*Math.min(1,r.v/vm)*md0,0,5000,U);HOOK.bedSet('mwl3',null,0);RL.gv=0;
    {const th=t<0||t>=sv.run?0:thRide(sv,t);RL.gl=egSet(SGLI*(.6+.4*th)*md0,0,th,700);RL.gr=bed('mwl1',SND.rol,SGRI*Math.min(1,r.v/vm)*md0,0,1400,U)}/* รอบ 242: ในตู้ได้ยินล้อบนรางชัดขึ้น และเครื่องหัวรถจักรทึบๆ ข้างหน้า เร่งออกตัวค่อยๆ ไต่ขึ้น */
    if(t>=0&&t1>t0&&r.v>.8){const s0=rideAt(sv,t+(t0-now)/1000).s,s1=rideAt(sv,t+(t1-now)/1000).s;if(s1>s0&&s1-s0<JL)CAX.forEach(a=>{for(let j=Math.floor((s0-a)/JL)+1;j*JL+a<=s1;j++){click(ckIn(a)*md0*(.85+Math.random()*.15),0,(t0-now+(j*JL+a-s0)/(s1-s0)*(t1-t0))/1000,2500);RL.cki++}})}
    RL.ckE=t1;return}
   if(!L){sndOff();RL.ckE=t1;return}
   let bl=null,br=null;for(const o of OB){if(o.z!==L.k)continue;const q=obAt(o,ms),h=hearAt(q,L);if(!bl||h.gl>bl.h.gl)bl={q,h};if(!br||h.gr>br.h.gr)br={q,h};
    if(t1>t0&&Math.abs(q.v)>.8&&h.d<RCK+TLEN){const qa=obAt(o,ms+(t0-now)),qb=obAt(o,ms+(t1-now));if(!qa.st&&!qb.st&&qa.dir===qb.dir)crossings(qa.c+qa.dir*HALF,qb.c+qb.dir*HALF,qa.dir).forEach(c=>{const d=Math.hypot(c[0]-L.a,h.tk-L.p);if(d<RCK)click(ckG(d,q.v)*md0*(.85+Math.random()*.15),panOf(L,c[0],h.tk),(t0-now+c[1]*(t1-t0))/1000)})}}
   RL.ckE=t1;
   HOOK.bedSet('mwl1',null,0);RL.gl=bl&&bl.h.gl>0?egSet(SGL*bl.h.gl*md0*(.6+.4*thOut(bl.q)),panOf(L,bl.h.lc,bl.h.tk),thOut(bl.q),20000):(egClose(),0);RL.gr=br?bed('mwl2',SND.rol,SGR*br.h.gr*md0,panOf(L,br.h.near,br.h.tk),20000,U):0;
   if(L.k==='Y'){const d=Math.max(0,L.p-120),g=d<RRV?SGV*Math.pow(1-d/RRV,1.5)*md0:0;RL.gv=bed('mwl3',SND.riv,g,panOf(L,L.a,L.p-Math.max(4,d)),20000,U)}else{HOOK.bedSet('mwl3',null,0);RL.gv=0}}catch(e){bad('เสียงรถไฟทางไกล',e)}};
 /* ระฆังสถานี (สถานีรถไฟอยุธยาเท่านั้น) ตีทีละครั้งตามรหัสของรถไฟไทย ดังจากหน้าห้องนายสถานี: ขบวนขึ้น (จากกรุงเทพมหานคร ชานชาลา 1) ห่างสองสถานี u2 ห่างหนึ่งสถานี u1 / ขบวนล่อง (ไปกรุงเทพมหานคร ชานชาลา 2) d2 d1 / ขบวนจะออก go
    เวลาห่างหนึ่งสถานี = ขบวนออกจากสถานีก่อนหน้า (ถึงในอีกหนึ่งช่วงของขบวนนั้น) ห่างสองสถานี = ก่อนหน้านั้นอีกหนึ่งช่วงกับเวลาจอด / หวูดตอนขบวนเริ่มออกทั้งสองสถานี ดังจากหัวรถจักร คนในตู้ของขบวนนั้นได้ยินเบาลง */
 const BELLAT=[413,300],BP={u2:[0],u1:[0,.45,1.5,1.95,3],d2:[0,.45],d1:[0,.45,1.5,1.95],go:[0,1.4,2.8]};
 const BT={u2:'ระฆังสถานีดัง 1 ครั้ง ขบวนจาก'+BKK+'อยู่ห่าง 2 สถานี',u1:'ระฆังสถานีดัง 5 ครั้ง ขบวนจาก'+BKK+'อยู่ห่าง 1 สถานี กำลังจะเข้าชานชาลา 1',d2:'ระฆังสถานีดัง 2 ครั้งเร็วๆ ขบวนไป'+BKK+'อยู่ห่าง 2 สถานี',d1:'ระฆังสถานีดัง 4 ครั้ง ขบวนไป'+BKK+'อยู่ห่าง 1 สถานี กำลังจะเข้าชานชาลา 2',go:'ระฆังสถานีดัง 3 ครั้งช้าๆ ขบวนกำลังจะออกจากชานชาลา '};
 const svOfY=o=>o.sb>=0?SV[o.sb]:(SV.find(v=>v.to==='Y'&&md(v.dep+v.run)===md(o.tA))||null);
 const bellAt=o=>{const sv=svOfY(o);if(!sv)return [];const T=segT(sv),up=o.pf===1;return [[up?'u2':'d2',o.tA-2*T-DW],[up?'u1':'d1',o.tA-T],['go',o.tD-12]]};
 const ring=(k,g,pan)=>{let n=0;try{BP[k].forEach(t=>{if(HOOK.envK(SND.bell,{g:Math.min(1,g),pan:pan||0,at:t,att:.003,rel:.4,bus:'amb'}))n++})}catch(e){bad('ระฆังสถานี',e)}RL.bell+=n;return n};
 const evTick=(ms,L,md0)=>{const u=cyc(ms);OB.forEach((o,i)=>{const E=RL.ev[i],z=ZOF[o.z],q=obAt(o,ms),mine=RL.on&&o.sb===RL.sv&&ms<=RL.dep+2500;
   if(o.z==='Y')bellAt(o).forEach(b=>{const k=b[0];if(md(u-b[1])>2)return;const n=Math.floor((ms/1000-b[1])/CYC);if(E[k]===n)return;E[k]=n;
    if(mine){if(k==='go')ring(k,.3*md0,0);return}if(!L||L.k!=='Y')return;const p=HOOK.spAt(z.X0+BELLAT[0],z.Y0+BELLAT[1],200);if(!p||!(p.g>.02))return;ring(k,.8*p.g,p.pan);
    if(Math.hypot(S.x-z.X0-BELLAT[0],S.y-z.Y0-BELLAT[1])<=90)tell(BT[k]+(k==='go'?o.pf:''))});
   const n=Math.floor((ms/1000-o.tA)/CYC);if(!q.st&&q.dt>q.D&&q.dt<q.D+2&&E.h!==n){E.h=n;if(mine){if(HOOK.envK(SND.hrl,{g:SGHI*md0,bus:'amb',att:.005,rel:.3,lp:1800}))RL.horn++}else hornAt(o,q,L,z)}
   /* รอบ 242 (ผู้บงการสั่ง 02:51 ก่อนถึงสถานีบีบแตรลากยาว คนยืนข้างนอกได้ยินมาแต่ไกล): ขบวนบีบหวูดยาวก่อนถึงสถานี 40 วินาที ตอนนั้นยังอยู่ห่างราว 280 เมตร */
   if(o.tA>=0&&md(u-(o.tA-40))<=2&&E.ap!==Math.floor((ms/1000-o.tA+40)/CYC)){E.ap=Math.floor((ms/1000-o.tA+40)/CYC);const sv=RL.on?SV[RL.sv]:null;
    if(sv&&sv.to===o.z&&sv.ap===o.pf&&md(sv.dep+sv.run)===md(o.tA)){if(HOOK.envK(SND.hrl,{g:SGHI*md0,bus:'amb',att:.005,rel:.3,lp:1800}))RL.hap++}else if(hornAt(o,q,L,z))RL.hap++}})};
 const hornAt=(o,q,L,z)=>{if(!L||L.k!==o.z)return false;const h=hearAt(q,L),x=o.z==='C'?z.X0+Math.round(h.lc):z.X0+h.tk,y=o.z==='C'?z.Y0+h.tk:z.Y0+Math.round(h.lc);if(HOOK.sndAt(SND.hrl,x,y,RHO,.9)){RL.horn++;return true}return false};
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 241 ---------- */
 const H241='รอบ 241: '+G.CST+' รถไฟทางไกล และย่าน'+G.YST;
 const NB241=[G.CST+'เปิดแล้ว อยู่ในย่าน'+DS.SUN+' ฝั่งใต้ของถนนเลียบเมือง ประตูทางเข้าอยู่บนทางเท้าฝั่งใต้ ใกล้ทางม้าลายฝั่งตะวันออก กด M แล้วเลือก ประตูทางเข้า'+G.CST+' ในสถานีมีโถง ช่องขายตั๋ว ป้ายบอกเวลาขบวน ที่นั่งรอ และ 2 ชานชาลา',
  'รถไฟทางไกลไป'+AYU+'มี 2 แบบ รถธรรมดาชั้น 3 ราคา '+TY[1].fare+' บาท นั่ง '+secTxt(SV[0].run)+' จอด '+ST1.length+' สถานีระหว่างทาง คือ '+ST1.join(' ')+' และรถเร็วชั้น 3 ราคา '+TY[2].fare+' บาท นั่ง '+secTxt(SV[2].run)+' จอด '+ST2.length+' สถานี คือ '+ST2.join(' ')+' แต่ละแบบออกทุก '+secTxt(CYC),
  HOW,
  'ที่'+G.CST+' ขบวนจอดรอที่ชานชาลาก่อนออก ขึ้นไปนั่งรอได้ รถธรรมดาชานชาลา 1 รถเร็วชานชาลา 2 ซึ่งต้องเดินอ้อมปลายรางทางตะวันตก ระหว่างขบวนวิ่งเดินในตู้ได้ (ตั้งแต่รอบ 242) แต่ลงกลางทางไม่ได้ กด R ฟังว่าสถานีต่อไปคือที่ไหนและเหลืออีกกี่วินาที ถ้าออกจากเกมระหว่างนั่งรถ กลับเข้ามาจะยืนอยู่ที่ชานชาลาของสถานีปลายทาง',
  'ย่าน'+G.YST+' กว้างยาวด้านละ 601 ก้าว มีอาคารสถานี 2 ชานชาลา ลานหน้าสถานี ถนนหน้าสถานีรถไฟ ซอยท่าเรือ ร้านเช่าจักรยานและมอเตอร์ไซค์ ทางเดินริมแม่น้ำป่าสัก และท่าเรือข้ามฟาก ขากลับ'+BKK+'ขึ้นรถที่ชานชาลา 2 ต้องข้ามรางที่ทางข้ามราง เจ้าหน้าที่ให้ข้ามเมื่อไม่มีขบวนเข้าหรือจอดขวาง ขบวนที่อยุธยาจอดไม่นาน ไปรอที่ประตูขึ้นรถไฟก่อนเวลา',
  'เสียงล้อกระทบรางเป็นแบบของจริง ดังทีละตู้ ล้อแต่ละล้อดังตอนข้ามรอยต่อราง ตู้หนึ่งผ่านไปได้ยินต๊อกๆ ต๊อกๆ ตู้ถัดไปผ่านมาก็ดังอีกชุด ขบวนช้าจังหวะห่าง ขบวนเร็วจังหวะถี่ ยืนที่ทางเดินริมทางรถไฟทางเหนือหรือทางใต้ของ'+G.YST+' หรือบนชานชาลา ฟังขบวนเข้าและออกได้ ได้ยินเครื่องยนต์หัวรถจักรก่อน แล้วตู้โดยสารผ่านทีละตู้ ในตู้ก็ได้ยินล้อของตู้ที่นั่งอยู่',
  'ที่'+G.YST+'มีระฆังสถานีแขวนหน้าห้องนายสถานี ตีตามรหัสของรถไฟไทย ขบวนขึ้นจาก'+BKK+' อยู่ห่าง 2 สถานีตี 1 ครั้ง ห่าง 1 สถานีตี 5 ครั้ง เป็นสอง สอง หนึ่ง ขบวนล่องไป'+BKK+' อยู่ห่าง 2 สถานีตี 2 ครั้งเร็วๆ ห่าง 1 สถานีตี 4 ครั้ง เป็นสอง สอง ขบวนจะออกตี 3 ครั้งช้าๆ ฟังระฆังแล้วรู้ว่าขบวนไหนกำลังมา '+G.CST+'เป็นสถานีใหม่ ไม่มีระฆัง หัวรถจักรเปิดหวูดตอนออกทั้งสองสถานี ริมแม่น้ำป่าสักมีเสียงน้ำ ทุกเสียงเป็นเสียงบันทึกจริง ยังไม่มีเสียงบันทึกจริงของลมห้ามล้อ เสียงประกาศ และเสียงพ่อค้าแม่ค้าบนขบวน จึงยังบอกด้วยข้อความ',
  PSRC,
  'ถ้าไม่มีตั๋ว ขึ้นรถได้ นายตรวจออกตั๋วให้บนขบวนในราคาเดียวกัน ตั๋วรถธรรมดาขึ้นรถเร็วได้โดยจ่ายส่วนต่าง 5 บาท ถ้าเงินไม่พอ นายตรวจจดชื่อไว้แล้วให้เดินทางต่อ จึงกลับ'+BKK+'ได้เสมอ เรือข้ามฟากและเกาะเมือง'+AYU+'จะเปิดในรอบถัดไป',
  'ประกาศโดย รักษ์ขนม'];
 const TT241='รถไฟทางไกลและย่านสถานีรถไฟอยุธยา รอบ 241',GD241=NB241.slice(0,NB241.length-1);
 const old241=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<241};
 const nPut241=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r238'))return 0;/* รอข่าวรอบ 238 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const o=NEWS.find(n=>n&&n.gd==='r241'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old241(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-18',c:[C_MAP,C_ITEM],gd:'r241',h:H241,b:NB241.slice()});return 1}catch(e){bad('ข่าวรอบ 241',e)}return 0};
 const newsOk241=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r241');return !!n&&!NEWS.some(x=>x&&x!==n&&(old241(x)||!/^r2\d\d/.test(String(x.gd||'')))&&x.id>=n.id)};
 const gOpen241=()=>{try{menu('คู่มือ '+TT241,GD241.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'rlguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 241',e)}};
 const gPut241=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r241!==gOpen241){G0.r241=gOpen241;f++}}catch(e){}
  try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT241);if(!e){GX.push([TT241,GD241.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD241.length||e[1].some((t,i)=>t!==GD241[i])){e[1]=GD241.slice();f++}}}catch(e){}return f};
 /* ---------- จุดที่กด Enter ได้ ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const HND={mwlen:goIn,mwlex:goOut,mwlti:ticket,mwlbd:board,mwlbo:getOn,mwlxg:cross,mwlfy:pier,mwlsg:sign};
 const DO={mwlen:'เดินเข้าสถานีรถไฟกลาง',mwlex:'เดินออกจากสถานีรถไฟกลางไปถนนเลียบเมือง',mwlti:'ซื้อตั๋วรถไฟ',mwlbd:'ฟังเวลาขบวนรถไฟ',mwlbo:'ขึ้นรถไฟเมื่อขบวนจอด',mwlxg:'ข้ามรางไปอีกชานชาลา',mwlfy:'ฟังข้อมูลท่าเรือข้ามฟาก',mwlsg:'ฟังว่าย่านสถานีรถไฟอยุธยามีอะไร'};
 const ALLT=()=>[HOW,PSRC,PIER,H241,TT241,TY[1].tn,TY[2].tn,nextTxt('C'),nextTxt('Y'),arrTxt(SV[0]),arrTxt(SV[1]),arrTxt(SV[3]),secTxt(5),secTxt(300)].concat(NB241,SIGN(),Object.values(DO));
 const filesOk=()=>{try{const U=AUD();if(!U||!U.KN||!U.KN.pack)return true;return FILES.every(F=>!!U.KN.url[F]&&/ใบอนุญาต (CC0|CC BY 3\.0) .* รอบ 24[12]$/.test(String((U.KNBY||{})[F]||'')))}catch(e){return false}};
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{
   T(SV.every(sv=>OB.some(o=>o.z===sv.to&&o.pf===sv.ap&&md(sv.dep+sv.run)===md(o.tA))&&OB.some(o=>o.z===sv.fr&&o.pf===sv.pf&&o.sb===sv.i&&md(o.tD)===md(sv.dep))),'ตารางขบวนกับเวลาที่ขบวนถึงและออกจากสถานีไม่ตรงกัน');
   T(OB.every((a,i)=>OB.every((b,j)=>i===j||a.z!==b.z||a.pf!==b.pf||(md(b.tA-a.tA)>a.tD-a.tA+60&&md(a.tA-b.tA)>b.tD-b.tA+60))),'มีสองขบวนใช้รางเดียวกันเวลาซ้อนกัน');
   T(OB.every(o=>o.tD>o.tA&&o.tD-o.tA<CYC/2&&(o.sb<0||(o.b0+o.b1<o.tD-o.tA-10))),'เวลาจอดหรือเวลาเปิดประตูผิด');
   T(AX.length===30&&AX.every((a,i)=>a>0&&a<TLEN&&(!i||a>AX[i-1]))&&Math.abs(LOCO+CAR*NCAR-TLEN)<1,'ตำแหน่งเพลาของขบวนผิด');
   /* เสียงทีละตู้: ขบวนวิ่งผ่านรอยต่อรางหนึ่งจุดด้วยความเร็วคงที่ ต้องได้เสียงครบ 30 ครั้ง (ทุกเพลา ครั้งเดียว) เรียงตามเพลา และช่วงเงียบกลางตู้ยาวกว่าช่วงระหว่างสองแคร่ที่ชิดกัน */
   {const ev=[];for(let h=0;h<TLEN+JL;h+=.5)crossings(h+3,h+3.5,1).filter(c=>c[0]===JL).forEach(c=>ev.push([h+c[1]*.5,c[2]]));const tm=ev.map(e=>e[0]),gp=tm.slice(1).map((t,i)=>t-tm[i]);
    T(ev.length===30&&ev.every((e,i)=>e[1]===i)&&Math.abs(gp[6]-2.2)<.01&&Math.abs(gp[7]-11.8)<.01&&Math.abs(gp[9]-3.8)<.01&&gp[7]>gp[9]*2,'เสียงล้อกระทบรางไม่ดังทีละตู้ตามตำแหน่งเพลา')}
   for(const o of OB)for(let u=0;u<CYC;u+=.5){const a=obAt(o,(o.tA+u)*1000),b=obAt(o,(o.tA+u+.5)*1000);if(!Number.isFinite(a.c)||!Number.isFinite(a.v)||(Math.abs(a.c-G[o.z].cen)<400&&Math.abs(b.c-a.c)>12)){F.push('ตำแหน่งขบวนกระโดดหรือเสีย');break}}
   {const a=obAt(OB[0],OB[0].tA*1000+1),b=obAt(OB[0],(OB[0].tD-11)*1000),c=obAt(OB[0],(OB[0].tD-5)*1000),d=obAt(OB[2],(OB[2].tD+20)*1000),e=obAt(OB[2],(OB[2].tA-20)*1000);
    T(a.st===1&&a.open===0&&b.open===1&&c.open===0&&d.st===0&&d.c<G.Y.cen&&d.v<0&&Math.abs(d.c-(G.Y.cen-.5*ACC*400))<.01&&e.st===0&&e.c>G.Y.cen&&e.v<0,'ช่วงจอด เปิดประตู เข้า และออกของขบวนผิด')}
   SV.forEach(sv=>{const a=rideAt(sv,0),b=rideAt(sv,sv.run),m=rideAt(sv,segT(sv)/2),n=TY[sv.ty].stops.length;if(!(a.v===0&&a.s===0&&b.stp===n&&m.v>TY[sv.ty].vmax-.01&&m.v<TY[sv.ty].vmax+.01&&segT(sv)>15&&stopsOf(sv).length===n))F.push('การวิ่งของขบวนโดยสารผิด ขบวน '+sv.i)});
   T(!xBlock(OB[2].tA*1000-60000)&&!!xBlock(OB[2].tA*1000-10000)&&!!xBlock(OB[2].tA*1000+5000)&&!xBlock(OB[4].tA*1000+5000)&&!xBlock(OB[5].tA*1000+5000),'ทางข้ามรางเปิดปิดผิดเวลา (ต้องข้ามได้ตอนขบวนไปกรุงเทพมหานครจอด)');
   T(BP.u2.length===1&&BP.u1.length===5&&BP.d2.length===2&&BP.d1.length===4&&BP.go.length===3&&OB.filter(o=>o.z==='Y').every(o=>{const b=bellAt(o);return b.length===3&&md(o.tA-b[0][1])>md(o.tA-b[1][1])&&md(o.tA-b[1][1])>10&&md(o.tD-b[2][1])===12})&&OB.filter(o=>o.z==='C').every(o=>!RL.ev[OB.indexOf(o)].go),'รหัสระฆังสถานีหรือเวลาตีระฆังผิด');
   T(ALLT().every(t=>!MW.txtBad(t))&&Object.values(BT).every(t=>!MW.txtBad(t)),'มีข้อความเสีย');T(MW.npcOk(HND,DO),'จุดของรถไฟทางไกลไม่ได้ลงทะเบียน');T(tkOk(),'ตั๋วรถไฟไม่อยู่ในรายการของในกระเป๋า');
   T(DS.PTL.filter(w=>w.npc==='mwlti'||w.npc==='mwlbd'||w.npc==='mwlbo').every(w=>!!stn(w.rk))&&DS.PTL.filter(w=>w.npc==='mwlbo').every(w=>w.dn>=1&&w.dn<=3&&(w.pf===1||w.pf===2))&&DS.PTL.filter(w=>w.npc==='mwlbo').length===9&&DS.PTL.filter(w=>w.npc==='mwlxg').length===2,'จุดของรถไฟทางไกลไม่รู้สถานีหรือชานชาลา');
   T(SV.every(sv=>[1,2,3].every(dn=>{RL.dn=dn;const p=landAt(sv.to,sv.ap,dn),q=G.seat(sv.i,dn);return DS.walkAt(p[0],p[1])&&DS.zAt(p[0],p[1])===ZOF[sv.to]&&DS.walkAt(ZT.X0+q[0],ZT.Y0+q[1])}))&&DS.walkAt(ZC.X0+G.C.door[0],ZC.Y0+G.C.door[1])&&DS.walkAt(Z2.X0+460,Z2.Y0+307)&&[1,2].every(i=>DS.walkAt(Z3.X0+G.Y.xg[i][0],Z3.Y0+G.Y.xg[i][1])),'ช่องที่ยืนตอนขึ้นรถ ลงรถ เข้าออกสถานี หรือข้ามราง ไม่อยู่บนพื้นที่เดินได้');RL.dn=2;
   T([1,2].every(pf=>!DS.walkAt(ZC.X0+G.C.cen,ZC.Y0+G.C.tk[pf])&&DS.walkAt(ZC.X0+G.C.cen,ZC.Y0+G.C.tk[pf]-2)&&!DS.walkAt(Z3.X0+G.Y.tk[pf],Z3.Y0+G.Y.cen)),'แนวรางไม่ตรงกับผังสถานี');
   T(filesOk(),'ไฟล์เสียงของรถไฟทางไกลไม่ครบหรือไม่มีที่มา');
   const ST=STM();if(ST&&ST.SCH)T(!!ST.SCH.ln&&!!ST.SCH.lsp,'ช่องเซฟของรถไฟทางไกลไม่อยู่ในทะเบียนสถานะ')}catch(e){F.push('ตัวตรวจพัง '+e.message)}return F};
 MW.reg('rail',{RL,EG,egRate,thOut,thRide,hornAt,G,SV,OB,TY,AX,CAX,CYC,ACC,JL,DW,TKT,LOCO,CAR,NCAR,TLEN,SND,FILES,LOOK,SGL,SGR,SGC,SGI,SGIN,BP,BT,svOfY,bellAt,ring,need,ckG,seatAt,ckIn,RLO,RRO,RCK,RRV,HOW,PSRC,PIER,H241,NB241,TT241,GD241,HND,DO,ALLT,SIGN,srv,cyc,obAt,docked,segT,rideAt,stopsOf,nextOf,nextTxt,secTxt,tkReg,tkOk,tkN,busy,goIn,goOut,buy,ticket,board,xBlock,cross,pier,sign,getOn,landAt,stepOff,arrive,conduct,rideTxt,whereTxt,rideTick,inCoach,recover,key,lis,panOf,hearAt,crossings,preload,sndTick,sndOff,evTick,filesOk,nPut241,newsOk241,gOpen241,gPut241,selfT,on:()=>RL.on===1,
  init:()=>{tkReg();MW.npcPut(HND,DO);gPut241()},
  tick:now=>{try{if(RL.on)rideTick();else if(MW.inMw&&inCoach())recover();sndTick(now);if(now-RL.tT>=2000){RL.tT=now;gPut241();if(MW.started){nPut241();if(newsOk241())RL.nw=1}}}catch(e){bad('ลูปรถไฟทางไกล',e)}},
  leave:()=>{RL.on=0;sndOff()},
  dgh:is=>{selfT().forEach(m=>is.push('รถไฟทางไกล: '+m))}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'rail'},o||{}));
 R9('rl_npc','ประตูสถานี ช่องขายตั๋ว ป้ายบอกเวลาขบวน ประตูขึ้นรถไฟ ทางข้ามราง ท่าเรือ และป้ายแผนที่ย่าน กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R9('rl_tk','ตั๋วรถไฟทั้งสองชนิดอยู่ในรายการของในกระเป๋า ถือได้ชนิดละ 2 ใบ',tkOk,()=>{tkReg()});
 R9('rl_ride','คนที่นั่งรถไฟทางไกลอยู่ต้องอยู่ในเขตตู้โดยสาร และมีเวลาถึงที่ถูกต้อง',()=>!RL.on||(DS.here()===ZT&&!!SV[RL.sv]&&RL.arr-RL.dep===SV[RL.sv].run*1000&&srv()<RL.arr+30000),()=>{if(DS.here()===ZT&&SV[RL.sv])arrive();else RL.on=0},{g:1500});
 R9('rl_coach','ไม่มีคนค้างอยู่ในเขตตู้โดยสารโดยไม่ได้นั่งรถไฟ',()=>!MW.inMw||!inCoach(),()=>{recover()},{g:1500});
 R9('rl_news','ข่าวและคู่มือของรอบ 241 อยู่ครบและเรียงถูกลำดับ',()=>!MW.started||!RL.nw||(newsOk241()&&!!window.__GOPEN&&window.__GOPEN.r241===gOpen241),()=>{nPut241();gPut241()},{g:4000});
 R9('rl_snd','เสียงขบวนรถไฟทางไกลและเสียงแม่น้ำไม่ดังค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>MW.inMw||(RL.gl===0&&RL.gr===0&&RL.gv===0&&RL.gi===0),()=>{sndOff()},{g:1500});
 R9('rl_files','เสียงของรถไฟทางไกลรอบ 241 ครบ 9 ไฟล์ ฝังในชุดเสียงหลัก มีที่มาและใบอนุญาตทุกไฟล์',filesOk,null,{g:8000});
 R9('rl_time','ตารางขบวนถูกต้อง ตำแหน่งขบวนไม่กระโดด เสียงล้อกระทบรางดังทีละตู้ตามตำแหน่งเพลา ข้อความไม่เสีย',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R241 rail',e);try{bugLog('รอบ 241','ระบบรถไฟทางไกลตั้งไม่สำเร็จ '+e)}catch(x){}}
