/* ===== รอบ 242 ไฟล์ src/modern/systems/isleSystem.js เกาะเมืองอยุธยา (ผู้บงการสั่ง 19 ธ.ค. 2569 01:55 ทำแล้วลงเว็บ ต่อจากแผนรอบ 241 ข้อ 3: เรือข้ามฟาก 5 บาท เกาะเมือง วัด ตลาด สมุดสะสม รถตุ๊กตุ๊ก)
   ผังอยู่ในตัวสร้างเมือง (districtSystem.js เขต mw4 mwy1 mwf1 mwk1 และตาราง ISLE) ไฟล์นี้คือตัวขับ ข้อมูลจริงและแหล่งอยู่ใน docs/rules/modern-world-add-r242.md ข้อ 242.3
   1 เรือข้ามฟาก: ค่าเรือ 5 บาท จ่ายที่ช่องเก็บเงินก่อนลงเรือ เปิด 5 ถึง 20 นาฬิกาตามนาฬิกาของโลกปัจจุบัน เรือลำเดียววิ่งไปกลับตามเวลาเซิร์ฟเวอร์ (ทุกเครื่องเห็นเรือลำเดียวกัน) รอบละ 40 วินาที จอดฝั่งละ 10 วินาที ข้าม 10 วินาที (ของจริงข้ามไม่ถึง 5 นาที ย่อตามนาฬิกาของเกม)
   2 โบราณสถาน 4 แห่งเก็บค่าเข้าชมคนไทย 10 บาท ขายตั๋ว 8 ถึง 17 นาฬิกา เปิดให้อยู่ถึง 18 นาฬิกา (กรมศิลปากร) วิหารพระมงคลบพิตรเข้าฟรี ในเกมเปิด 8 ถึง 18 นาฬิกา เวลาปิดเจ้าหน้าที่เชิญออก ไม่มีทางติดอยู่ข้างใน
   3 สมุดสะสมตราประทับในโทรศัพท์: สแกนป้ายที่สถานที่ ได้ตราประทับดิจิทัล 7 แห่ง ดูได้จากเมนูโทรศัพท์และที่ป้ายสแกน (ไม่มีโทรศัพท์สแกนไม่ได้ บอกตรงๆ)
   4 รถตุ๊กตุ๊กเหมาชั่วโมงละ 200 บาท (ชั่วโมงของนาฬิกาเกม = 2 นาทีครึ่งจริง) จุดจอดหน้าทุกที่หมาย เหมาแล้วกด Enter ที่จุดจอดใดก็ได้ เลือกที่หมาย คนขับพาไปส่ง ข้ามสะพานไปสถานีรถไฟได้
   5 สะพานปรีดี-ธำรง: เดินข้ามระหว่างเกาะเมืองกับฝั่งสถานีได้ทุกเวลา ไม่เสียเงิน (ไม่มีทางตันตอนเรือหยุดหรือเงินหมด)
   ช่องเซฟใหม่ (ค่าเริ่มต้น 0 เซฟเก่าใช้ได้): ist ตราประทับ (บิต) ifee ค่าเข้าชมรวม idon ทำบุญรวม iwor ไหว้พระ ify เที่ยวเรือ ifsp ค่าเรือรวม itk ชั่วโมงที่เหมารถ ikx เวลาหมดเหมา (เวลาเซิร์ฟเวอร์) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist,IS=DS&&DS.ISLE;if(!IS||!DS.ZM||!DS.ZM.mw3||!DS.ZM.mw4||!DS.ZM.mwy1||!DS.ZM.mwf1||!DS.ZM.mwk1||!IS.KT)throw new Error('ไม่มีผังเกาะเมือง');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,EC=()=>MW.sys.econ,AUS=()=>MW.sys.audio,AUD=()=>window.__AUDIO;
 const Z3=DS.ZM.mw3,Z4=IS.Z4,ZY=IS.ZY,ZF=IS.ZF,ZK=IS.ZK,KT=IS.KT,YC=IS.YC,ISN=IS.ISN,PSK=IS.PSK,BR9='สะพานปรีดี-ธำรง';
 const IL={on:0,md:'',to:'',dep:0,arr:0,go:0,dst:'',bx:0,by:0,lock:0,err:0,sayT:0,fy:0,kr:0,buy:0,stp:0,wor:0,don:0,br:0,ex:0,kick:0,warn:0,rec:0,sndT:0,gf:0,tT:0,nw:0,kend:0,cab:0,cs:-1,cpb:0,cpd:0,cpl:0,cpx:0,nw3:0};
 const bad=(w,e)=>{IL.err++;MW.er('isle',w,e)};
 const tell=(t,i)=>MW.tell(t,i);
 const srv=()=>{try{const v=+MW.sys.time.sNow();if(Number.isFinite(v)&&v>1e12)return v}catch(e){}return Date.now()};
 const mins=()=>{try{const p=MW.sys.time.parts();if(Number.isFinite(p.h)&&Number.isFinite(p.mi))return p.h*60+p.mi}catch(e){}return 720};
 const secTxt=n=>{n=Math.max(1,Math.round(n));return n>=60?Math.floor(n/60)+' นาที'+(n%60?' '+(n%60)+' วินาที':''):n+' วินาที'};
 const locked=()=>{if(Date.now()<IL.lock){tell('รอสักครู่ ขั้นตอนก่อนหน้ายังไม่เสร็จ',1);return true}return false};
 const busy=()=>{try{const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return 'เจ้านั่งอยู่ในรถยนต์ ลงจากรถก่อน';const B9=MW.sys.bike;if(B9&&B9.on&&B9.on())return 'เจ้าขี่รถมอเตอร์ไซค์อยู่ จอดและลงจากรถก่อน';const R9=MW.sys.rail;if(R9&&R9.on&&R9.on())return 'เจ้านั่งรถไฟอยู่'}catch(e){}return ''};
 const ST=()=>{const s=STM();return s&&s.has()?s:null};
 const num=k=>{try{const s=ST();const v=s?s.get(k):0;return Number.isInteger(v)?v:0}catch(e){return 0}};
 const cashTxt=()=>{try{const t=EC().cashTxt();return t?' เหลือ'+t:''}catch(e){return ''}};
 const fx=(g,dl)=>{try{const A9=AUS();return A9&&A9.fx?A9.fx(g,dl||0):false}catch(e){return false}};
 const cashFx=n=>{try{const A9=AUS();return A9&&A9.cash?+A9.cash(n,0)||0:0}catch(e){return 0}};
 /* จ่ายเงินสด n บาท และบวกช่องสถิติ k (ทำในธุรกรรมเดียว เงินไม่พอไม่หัก) */
 const pay=(n,k)=>{try{const s=ST(),E=EC();if(!s||!E)return false;const c=E.cash();if(c===null||c<n)return false;return !!s.tx(d=>{if(!(d.cash>=n))return false;d.cash-=n;if(k)d[k]=Math.min(1e12,(Number.isInteger(d[k])?d[k]:0)+n)},true)}catch(e){bad('จ่ายเงิน',e);return false}};
 const addN=(k,n,mx)=>{try{const s=ST();if(s)s.tx(d=>{d[k]=Math.min(mx||1e9,(Number.isInteger(d[k])?d[k]:0)+n)},true)}catch(e){bad('บันทึกสถิติ',e)}};
 const lack=n=>{let c=0;try{c=EC().cash()||0}catch(e){}return 'เงินสดไม่พอ ต้องใช้ '+n+' บาท เจ้ามี '+c+' บาท'};
 const mv=(z,l,t)=>{if(!DS.mvTo(z.X0+l,z.Y0+t)){tell('ไปไม่สำเร็จ ลองใหม่อีกครั้ง',1);return false}IL.lock=Date.now()+600;return true};
 const lines=(n,L,mw)=>{try{menu(n,L.map(t=>({t})),{mw,ent:x=>say(x?x.t:'',1)})}catch(e){bad('เมนู '+n,e)}};
 /* ---------- เรือข้ามฟาก ---------- */
 const FC=40,FDK=10,FRN=10,FOPEN=[300,1200],FARE=5,FW=160,FG=.102,FR=190;
 const fOpen=()=>{const m=mins();return m>=FOPEN[0]&&m<FOPEN[1]};
 const fAt=ms=>{const u=((ms/1000)%FC+FC)%FC;if(u<FDK)return{st:'Y',dock:1,left:FDK-u,pp:0};if(u<FDK+FRN)return{st:'YI',dock:0,left:FDK+FRN-u,pp:(u-FDK)/FRN};if(u<2*FDK+FRN)return{st:'I',dock:1,left:2*FDK+FRN-u,pp:1};return{st:'IY',dock:0,left:FC-u,pp:1-(u-2*FDK-FRN)/FRN}};
 const fWait=(sd,ms)=>{const u=((ms/1000)%FC+FC)%FC,a=sd==='Y'?0:FDK+FRN;if(u>=a&&u<a+FDK-2)return 0;return ((a-u)%FC+FC)%FC};
 const SIDE={Y:'ฝั่งสถานีรถไฟ'+'อยุธยา',I:'ฝั่ง'+ISN};
 const fInfo=sd=>{if(!fOpen())return 'เรือข้ามฟากหยุดให้บริการแล้ว เรือวิ่ง 5 นาฬิกาถึง 20 นาฬิกา ไปอีกฝั่งได้ทาง'+BR9+' หรือเหมารถตุ๊กตุ๊ก';const ms=srv(),f=fAt(ms),w=fWait(sd,ms);
  return w===0?'เรือจอดอยู่ที่ท่า'+SIDE[sd]+' ลงเรือได้ ออกในอีก '+secTxt(f.left):'เรืออยู่'+(f.dock?'ที่ท่า'+SIDE[f.st]:'กลางแม่น้ำ')+' จะมาเทียบท่า'+SIDE[sd]+'ในอีก '+secTxt(w)+' ยืนรอที่ท่าได้'};
 const ferry=w=>{try{const sd=w&&w.sd;if(sd!=='Y'&&sd!=='I')return;if(IL.on)return;if(locked())return;const b=busy();if(b)return tell(b,1);
   if(!fOpen())return tell(fInfo(sd),1);const ms=srv(),f=fAt(ms);if(f.st!==sd||f.left<=2)return tell(fInfo(sd),1);
   if(!pay(FARE,'ifsp'))return tell(lack(FARE)+' ค่าเรือคนละ '+FARE+' บาท ไปอีกฝั่งได้ฟรีทาง'+BR9,1);cashFx(FARE);
   Object.assign(IL,{on:1,md:'f',to:sd==='Y'?'I':'Y',dep:ms+Math.round(f.left*1000),go:0,bx:S.x,by:S.y});IL.arr=IL.dep+FRN*1000;
   if(!mv(ZF,6,3)){IL.on=0;return}tell('เจ้าจ่ายค่าเรือ '+FARE+' บาทที่ช่องเก็บเงินหน้าท่า แล้วก้าวลงเรือข้ามฟาก นั่งบนม้านั่งไม้ เรือออกในอีก '+secTxt(f.left)+' ข้าม'+PSK+'ไป'+SIDE[IL.to]+cashTxt()+' ก่อนเรือออกกด Esc ขึ้นจากเรือได้ ค่าเรือไม่คืน',1)}catch(e){bad('ลงเรือ',e)}};
 const fLand=()=>{const to=IL.to,p=to==='Y'?IS.LAND.Y:IS.LAND.I;IL.on=0;IL.fy++;addN('ify',1);mv(to==='Y'?Z3:Z4,p[0],p[1]);
  tell(to==='I'?'เรือเทียบท่าฝั่ง'+ISN+' เจ้าก้าวขึ้นมายืนบนทางเดินริม'+PSK+' ถนนอู่ทองอยู่ทางตะวันตก ตลาดเจ้าพรหมอยู่ทางตะวันตกเฉียงเหนือ ป้ายแผนที่'+ISN+'อยู่ริมถนนอู่ทอง กด Tab หรือกด M เลือกที่หมาย':'เรือเทียบท่าฝั่งสถานีรถไฟ เจ้าก้าวขึ้นมายืนบนท่าเรือ เดินไปทางตะวันออกตามซอยท่าเรือ ข้ามถนนหน้าสถานีรถไฟที่ทางม้าลาย ถึงสถานีรถไฟ'+'อยุธยา',1)};
 /* ---------- รถตุ๊กตุ๊ก ---------- */
 const KH=200,KHR=150000;/* 1 ชั่วโมงของนาฬิกาเกม = 150 วินาทีจริง (1 ชั่วโมงจริง = 1 วันในเกม) */
 const kLeft=()=>Math.max(0,num('ikx')-srv());
 const kOn=()=>kLeft()>0;
 const kMenu=w=>{try{const k=w&&w.tk;if(!KT[k])return;if(IL.on)return;const b=busy();if(b)return tell(b,1);
   if(!kOn())return menu('จุดจอดรถตุ๊กตุ๊ก '+KT[k][3],[{t:'เหมารถตุ๊กตุ๊ก 1 ชั่วโมง '+KH+' บาท (ชั่วโมงตามนาฬิกาของเกม ราว 2 นาทีครึ่ง)',a:'hire'},{t:'ฟังราคาและวิธีใช้',a:'how'}],{mw:'iktk',ent:x=>{if(!x)return;if(x.a==='how')return say(KHOW,1);mode='play';mn=null;hire(k)}});
   const it=Object.keys(KT).filter(q=>q!==k).map(q=>({t:'ไป'+KT[q][3],a:q}));
   menu('รถตุ๊กตุ๊กที่เจ้าเหมาไว้ เหลือเวลาอีก '+secTxt(kLeft()/1000),it.concat([{t:'เหมาต่ออีก 1 ชั่วโมง '+KH+' บาท',a:'more'},{t:'คืนรถ จบการเหมา (เวลาที่เหลือไม่คืนเงิน)',a:'end'}]),{mw:'iktk',ent:x=>{if(!x)return;mode='play';mn=null;if(x.a==='more')return hire(k);if(x.a==='end'){endHire('เจ้าบอกคนขับว่าพอแล้ว คนขับรับทราบ ขับรถออกไปรับลูกค้าคนอื่น');return}ride(k,x.a)}})}catch(e){bad('จุดจอดรถตุ๊กตุ๊ก',e)}};
 const hire=k=>{try{if(locked())return;if(!pay(KH,''))return tell(lack(KH)+' เหมารถตุ๊กตุ๊กชั่วโมงละ '+KH+' บาท ไปที่ต่างๆ เดินไปได้ หรือนั่งเรือข้ามฟาก',1);cashFx(KH);
   const s=ST(),n=Math.max(srv(),num('ikx'))+KHR;if(s)s.tx(d=>{d.ikx=n;d.itk=Math.min(1e9,(Number.isInteger(d.itk)?d.itk:0)+1)},true);IL.kend=0;IL.lock=Date.now()+800;
   tell('เจ้าจ่าย '+KH+' บาท เหมารถตุ๊กตุ๊กหน้ากบ 1 ชั่วโมง'+cashTxt()+' คนขับถามว่าจะไปไหน กด Enter ที่จุดจอดรถตุ๊กตุ๊กอีกครั้งแล้วเลือกที่หมาย ทุกที่หมายมีจุดจอด คนขับจะตามไปรับ',1)}catch(e){bad('เหมารถตุ๊กตุ๊ก',e)}};
 const endHire=t=>{try{const s=ST();if(s)s.tx(d=>{d.ikx=0},true);IL.kend=1;if(t)tell(t,1)}catch(e){bad('จบการเหมา',e)}};
 const kDur=(a,b)=>{const p=KT[a],q=KT[b];if(p[0]!==q[0])return 30;return Math.max(6,Math.min(25,Math.round(Math.hypot(p[1]-q[1],p[2]-q[2])/14)))};
 const ride=(from,to)=>{try{if(!KT[to]||!KT[from])return;if(!kOn())return tell('ครบเวลาเหมาแล้ว เหมาใหม่ได้ที่จุดจอดรถตุ๊กตุ๊ก',1);if(locked())return;const ms=srv(),d=kDur(from,to);
   IL.cab=(IL.cab+1)%8;Object.assign(IL,{on:1,md:'k',to,dep:ms,arr:ms+d*1000,go:1,bx:S.x,by:S.y,dst:to});if(!mv(ZK,4,1+3*IL.cab)){IL.on=0;return}IL.kr++;
   tell('เจ้าขึ้นนั่งเบาะหลังรถตุ๊กตุ๊ก คนขับออกรถไป'+KT[to][3]+(KT[from][0]!==KT[to][0]?' ข้าม'+BR9:'')+' ถึงในอีก '+secTxt(d),1)}catch(e){bad('นั่งรถตุ๊กตุ๊ก',e)}};
 const kLand=()=>{const q=KT[IL.to];IL.on=0;if(!q)return;mv(q[0],q[1],q[2]);tell('รถตุ๊กตุ๊กจอดที่จุดจอดหน้า'+q[3]+' เจ้าลงจากรถ คนขับจอดรอ เหมาเหลืออีก '+secTxt(kLeft()/1000)+' จะไปต่อกด Enter ที่จุดจอดรถตุ๊กตุ๊ก',1)};
 const KHOW='รถตุ๊กตุ๊กหน้ากบเป็นรถสามล้อเครื่องของอยุธยา จุดบริการหลักอยู่ที่สถานีรถไฟและหน้าโบราณสถาน ของจริงเหมาได้ชั่วโมงละ 200 ถึง 300 บาท ในเกมชั่วโมงละ '+KH+' บาท นับตามนาฬิกาของเกม 1 ชั่วโมงเท่ากับราว 2 นาทีครึ่ง เหมาแล้วกด Enter ที่จุดจอดรถตุ๊กตุ๊กไหนก็ได้ เลือกที่หมาย คนขับพาไปส่งที่จุดจอดหน้าที่หมาย ไปสถานีรถไฟได้ทาง'+BR9+' เวลาหมด คนขับขอตัว เหมาต่อได้';
 /* ---------- โบราณสถาน ---------- */
 const FEE=10,TK0=480,TK1=1020,OP1=1080;
 const sOpen=()=>{const m=mins();return m>=TK0&&m<OP1};
 const booth=w=>{try{const k=w&&w.sk;if(!(k>=0&&k<5))return;if(IL.on)return;const b=busy();if(b)return tell(b,1);const n=YC[k][1];
   if(k===4){if(!sOpen())return tell(n+'ปิดแล้ว ในเกมเปิด 8 ถึง 18 นาฬิกา',1);if(!mv(ZY,IS.YGATE[4][0],IS.YGATE[4][1]))return;IL.ex++;return tell('เจ้าถอดรองเท้า เดินผ่านประตูเข้ามาใน'+n+' ข้างในเงียบและเย็น หันหน้าไปทางเหนือคือพระมงคลบพิตร พระพุทธรูปสำริดองค์ใหญ่ กด Tab หาจุดสักการะ',1)}
   const m=mins();menu('ช่องขายตั๋วเข้าชม'+n,[{t:'ซื้อตั๋วเข้าชม '+FEE+' บาท แล้วเดินเข้า'+n,a:'buy'},{t:'ฟังเวลาเปิดปิดและค่าเข้าชม',a:'how'}],{mw:'iyti',ent:x=>{if(!x)return;if(x.a==='how')return say(SHOW,1);mode='play';mn=null;
    if(m<TK0||m>=TK1)return tell('ช่องขายตั๋วปิดแล้ว ขายตั๋ว 8 นาฬิกาถึง 17 นาฬิกา เปิดให้ชมถึง 18 นาฬิกา',1);if(locked())return;
    if(!pay(FEE,'ifee'))return tell(lack(FEE)+' ค่าเข้าชมคนไทย '+FEE+' บาท',1);cashFx(FEE);IL.buy++;if(!mv(ZY,IS.YGATE[k][0],IS.YGATE[k][1]))return;
    tell('เจ้าจ่ายค่าเข้าชม '+FEE+' บาท เจ้าหน้าที่ยื่นตั๋วเข้าชมให้'+cashTxt()+' เจ้าเดินผ่านประตูเข้ามาใน'+n+' เป็นลานกว้าง สนามหญ้าและทางเดินอิฐ กด Tab ฟังจุดสำคัญ ทางออกอยู่ทางใต้ ด้านหลังเจ้า',1)}})}catch(e){bad('ช่องขายตั๋วเข้าชม',e)}};
 const SHOW='โบราณสถานในอุทยานประวัติศาสตร์พระนครศรีอยุธยาบนเกาะเมือง วัดมหาธาตุ วัดราชบูรณะ วัดพระราม และวัดพระศรีสรรเพชญ์กับพระราชวังโบราณ เก็บค่าเข้าชมคนไทยแห่งละ '+FEE+' บาท ขายตั๋ว 8 นาฬิกาถึง 17 นาฬิกา เปิดให้ชมถึง 18 นาฬิกา นักเรียนนักศึกษาของจริงเข้าฟรี วิหารพระมงคลบพิตรไม่เก็บค่าเข้าชม เวลาในเกมเป็นนาฬิกาของโลกปัจจุบัน';
 const leave=w=>{try{const k=w&&Number.isInteger(w.sk)?w.sk:IS.ycOf(S.x);if(!(k>=0&&k<5))return;const o=IS.OUT[k];if(!mv(Z4,o[0],o[1]))return;IL.ex++;tell('เจ้าเดินออกจาก'+YC[k][1]+' มายืนบนทางเท้าหน้าทางเข้า กด R ฟังว่ายืนอยู่ตรงไหน',1)}catch(e){bad('ออกจากโบราณสถาน',e)}};
 /* ประวัติ (ข้อเท็จจริงที่ยืนยันได้เท่านั้น แหล่งอยู่ในข้อ 242.3) */
 const HIS={'0,0':['ฐานพระปรางค์ประธานวัดมหาธาตุ วัดนี้เป็นที่ประดิษฐานพระบรมสารีริกธาตุของพระนคร บรรจุไว้ใต้ฐานพระปรางค์ประธานเมื่อ พ.ศ. 1927','วัดมหาธาตุเป็นที่พำนักของสมเด็จพระสังฆราชฝ่ายคามวาสี องค์พระปรางค์ประธานพังลงมาหลายครั้ง ที่เห็นตอนนี้เหลือเพียงฐาน','ทองคำและของมีค่าจากกรุใต้ฐานพระปรางค์ จัดแสดงที่พิพิธภัณฑสถานแห่งชาติ เจ้าสามพระยา ริมถนนโรจนะ'],
  '0,1':['ซากพระวิหารหลวงวัดมหาธาตุ เหลือแนวกำแพงอิฐและฐานเสา','วัดถูกทำลายและทิ้งร้างหลังเสียกรุงครั้งที่ 2 พ.ศ. 2310 ปัจจุบันกรมศิลปากรดูแลเป็นส่วนหนึ่งของอุทยานประวัติศาสตร์พระนครศรีอยุธยา'],
  '1,0':['พระปรางค์ประธานวัดราชบูรณะ สมเด็จพระบรมราชาธิราชที่ 2 หรือเจ้าสามพระยา โปรดให้สร้างวัดนี้เมื่อ พ.ศ. 1967 ตรงที่ถวายพระเพลิงเจ้าอ้ายพระยาและเจ้ายี่พระยา พระเชษฐาทั้งสองที่ชนช้างกันจนสิ้นพระชนม์ทั้งคู่','ใต้องค์ปรางค์มีกรุ พบเครื่องทองจำนวนมากเมื่อ พ.ศ. 2500 ปัจจุบันจัดแสดงที่พิพิธภัณฑสถานแห่งชาติ เจ้าสามพระยา ผนังกรุมีภาพจิตรกรรมเก่าแก่'],
  '1,1':['เจดีย์ที่เชื่อกันว่าสร้างตรงที่ถวายพระเพลิงเจ้าอ้ายพระยาและเจ้ายี่พระยา ทั้งสองพระองค์ชนช้างกันแย่งราชสมบัติจนสิ้นพระชนม์ทั้งคู่ เจ้าสามพระยาพระอนุชาจึงได้ครองราชย์'],
  '2,0':['พระปรางค์ประธานวัดพระราม สมเด็จพระราเมศวรโปรดให้สร้างวัดนี้ตรงที่ถวายพระเพลิงพระบรมศพสมเด็จพระรามาธิบดีที่ 1 หรือพระเจ้าอู่ทอง ผู้สถาปนากรุงศรีอยุธยาเมื่อ พ.ศ. 1893'],
  '2,1':['ทางตะวันออกของวัดคือบึงพระราม บึงใหญ่กลางเกาะเมือง เชื่อกันว่าเป็นที่เดียวกับหนองโสนในพงศาวดาร ซึ่งเป็นที่ตั้งเมืองตอนสถาปนากรุงศรีอยุธยา'],
  '3,0':['พระเจดีย์ทรงระฆัง 3 องค์ของวัดพระศรีสรรเพชญ์ องค์ตะวันออกสมเด็จพระรามาธิบดีที่ 2 สร้างเมื่อ พ.ศ. 2035 บรรจุพระอัฐิสมเด็จพระบรมไตรโลกนาถพระราชบิดา','องค์กลางสร้างเมื่อ พ.ศ. 2042 บรรจุพระอัฐิสมเด็จพระบรมราชาธิราชที่ 3 พระเชษฐา องค์ตะวันตกสร้างในรัชกาลต่อมา บรรจุพระอัฐิสมเด็จพระรามาธิบดีที่ 2','วัดนี้เป็นวัดในเขตพระราชวังหลวง ไม่มีพระสงฆ์จำพรรษา ใช้ประกอบพระราชพิธี'],
  '3,1':['ฐานพระวิหารหลวง พ.ศ. 2043 สมเด็จพระรามาธิบดีที่ 2 โปรดให้หล่อพระพุทธรูปยืนสูง 8 วา หุ้มทองคำ ประดิษฐานในพระวิหารนี้ ถวายพระนามว่าพระศรีสรรเพชญดาญาณ','เมื่อเสียกรุง พ.ศ. 2310 พระพุทธรูปองค์นี้ถูกเผาลอกทองไป เหลือเพียงฐานพระวิหารที่เห็นอยู่'],
  '3,2':['เขตพระราชวังหลวงเดิมของกรุงศรีอยุธยา อยู่ทางเหนือและตะวันตกของวัดพระศรีสรรเพชญ์ ตอนนี้เหลือแนวฐานพระที่นั่งและกำแพง'],
  '4,0':['วิหารพระมงคลบพิตร ประดิษฐานพระมงคลบพิตร พระพุทธรูปสำริดองค์ใหญ่ ปางมารวิชัย','เดิมพระมงคลบพิตรประดิษฐานกลางแจ้งทางตะวันออกของพระราชวังหลวง สมเด็จพระเจ้าทรงธรรมโปรดให้ย้ายมาไว้ทางตะวันตกและสร้างมณฑปครอบ ต่อมายอดมณฑปถูกฟ้าผ่า สมเด็จพระเจ้าเสือจึงโปรดให้ซ่อมเป็นพระวิหาร','เมื่อเสียกรุง พ.ศ. 2310 พระวิหารถูกไฟไหม้ องค์พระชำรุด ได้รับการบูรณะหลายครั้งในสมัยต่อมา ทุกวันนี้คนไทยมาไหว้ขอพรไม่ขาด']};
 const hist=w=>{try{const L=HIS[(w&&w.sk)+','+(w&&w.i)];if(!L)return;lines(String(w.n||'').replace(/ \(กด Enter.*$/,''),L,'iyhis')}catch(e){bad('ฟังประวัติ',e)}};
 /* ---------- ไหว้พระ ทำบุญ ---------- */
 const WO={H:['พระเศียรพระพุทธรูปในรากต้นโพธิ์','นั่งลงพนมมือไหว้พระเศียร ให้ศีรษะต่ำกว่าพระเศียร','เจ้าย่อตัวลงนั่ง พนมมือไหว้ ศีรษะต่ำกว่าพระเศียรตามที่วัดขอให้นักท่องเที่ยวทุกคนทำ เจ้าหน้าที่ที่ยืนดูอยู่พยักหน้า'],
  V:['พระมงคลบพิตร','กราบพระมงคลบพิตร 3 ครั้ง','เจ้านั่งพับเพียบ พนมมือ กราบพระมงคลบพิตร 3 ครั้ง ขอพรให้ตัวเองและครอบครัว'],
  L:['ศาลหลักเมือง','สักการะศาลหลักเมือง','เจ้ายืนสงบหน้าศาลหลักเมือง พนมมือไหว้ ขอพรให้บ้านเมืองสงบสุข']};
 const LHOW='ศาลหลักเมืองพระนครศรีอยุธยา สร้างใหม่และเปิดเมื่อ พ.ศ. 2527 บนที่ตั้งเทวสถานหรือศาลพระกาฬสมัยอยุธยา ย่านกลางเมืองเดิม องค์เสาหลักเมืองเป็นไม้ชัยพฤกษ์ ยอดแกะสลักเป็นดอกบัวซ้อน 7 ชั้น มีกระจกครอบ มองเห็นได้จากข้างนอก';
 const worship=w=>{try{const k=w&&w.wk,q=WO[k];if(!q)return;const it=[{t:q[1],a:'w'},{t:'ทำบุญใส่ตู้บริจาค 20 บาท',a:20},{t:'ทำบุญใส่ตู้บริจาค 100 บาท',a:100}];if(k==='L')it.push({t:'ฟังประวัติศาลหลักเมือง',a:'h'});
   menu(q[0],it,{mw:'iywo',ent:x=>{if(!x)return;if(x.a==='h')return say(LHOW,1);mode='play';mn=null;if(locked())return;
    if(x.a==='w'){fx('mwcloth',0);IL.wor++;addN('iwor',1);IL.lock=Date.now()+900;return tell(q[2],1)}
    const n=+x.a;if(!pay(n,'idon'))return tell(lack(n),1);cashFx(n);IL.don++;IL.lock=Date.now()+900;tell('เจ้าหย่อนเงิน '+n+' บาทลงตู้บริจาค ทำบุญบำรุงศาสนสถาน'+cashTxt(),1)}})}catch(e){bad('ไหว้พระ',e)}};
 /* ---------- สมุดสะสมตราประทับ ---------- */
 const PL=['วัดมหาธาตุ','วัดราชบูรณะ','วัดพระราม','วัดพระศรีสรรเพชญ์และพระราชวังโบราณ','วิหารพระมงคลบพิตร','ศาลหลักเมือง','ตลาดเจ้าพรหม'],PMASK=(1<<PL.length)-1;
 const hasPh=()=>{try{const s=ST(),b=s?s.get('bag'):null;return !!(b&&b.phone>0)}catch(e){return false}};
 const nSt=v=>{let c=0;for(let i=0;i<PL.length;i++)if(v&(1<<i))c++;return c};
 const bookL=()=>{const v=num('ist')&PMASK;return ['สมุดสะสมตราประทับ'+ISN+' สะสมแล้ว '+nSt(v)+' จาก '+PL.length+' แห่ง'].concat(PL.map((n,i)=>(v&(1<<i)?'ได้ตราประทับแล้ว ':'ยังไม่ได้ ')+n),
  ['ค่าเข้าชมโบราณสถานที่จ่ายไปทั้งหมด '+num('ifee')+' บาท','ทำบุญรวม '+num('idon')+' บาท','ไหว้พระและสักการะ '+num('iwor')+' ครั้ง','นั่งเรือข้ามฟาก '+num('ify')+' เที่ยว ค่าเรือรวม '+num('ifsp')+' บาท','เหมารถตุ๊กตุ๊กรวม '+num('itk')+' ชั่วโมง'])};
 const book=()=>lines('สมุดสะสมตราประทับ',bookL(),'iybook');
 const qr=w=>{try{const k=w&&w.pk;if(!(k>=0&&k<PL.length))return;if(!hasPh())return tell('ป้ายนี้ต้องใช้โทรศัพท์มือถือสแกนเพื่อเก็บตราประทับ เจ้าไม่มีโทรศัพท์ติดตัว',1);if(locked())return;
   const v=num('ist');IL.lock=Date.now()+900;fx('mwphtap',0);if(v&(1<<k)){fx('mwphnote',.3);return tell('เจ้าสแกนป้าย โทรศัพท์แจ้งว่ามีตราประทับ'+PL[k]+'อยู่แล้ว สะสมแล้ว '+nSt(v)+' จาก '+PL.length+' แห่ง ดูสมุดได้ที่เมนูโทรศัพท์ กด C',1)}
   const s=ST();if(!s||!s.tx(d=>{d.ist=((Number.isInteger(d.ist)?d.ist:0)|(1<<k))&PMASK},true))return tell('เก็บตราประทับไม่สำเร็จ ลองใหม่อีกครั้ง',1);IL.stp++;fx('mwphnote',.4);
   const n=nSt(num('ist'));tell('เจ้ายกโทรศัพท์สแกนป้าย ได้ตราประทับ'+PL[k]+'ลงสมุดสะสมในโทรศัพท์ สะสมแล้ว '+n+' จาก '+PL.length+' แห่ง'+(n===PL.length?' ครบทุกแห่งแล้ว':''),1)}catch(e){bad('สแกนตราประทับ',e)}};
 /* ---------- สะพาน ป้าย ตลาด ---------- */
 const bridge=w=>{try{const to=w&&w.to;if(to!=='Y'&&to!=='I')return;if(IL.on)return;const b=busy();if(b)return tell(b,1);if(locked())return;const p=IS.BR[to];if(!mv(to==='Y'?Z3:Z4,p[0],p[1]))return;IL.br++;
   tell(to==='Y'?'เจ้าเดินข้าม'+BR9+'ข้าม'+PSK+' มาถึงเชิงสะพานฝั่งสถานีรถไฟ สุดถนนหน้าสถานีรถไฟทางใต้ สถานีรถไฟอยู่ทางเหนือ (ระยะย่อจากของจริง)':'เจ้าเดินข้าม'+BR9+'ข้าม'+PSK+' มาถึงเชิงสะพานฝั่ง'+ISN+' ปลายถนนโรจนะ ถนนอู่ทองอยู่ทางตะวันออก (ระยะย่อจากของจริง)',1)}catch(e){bad('สะพาน',e)}};
 const SIGN=()=>[ISN+' กว้างยาวด้านละ 601 ก้าว ระยะและตำแหน่งย่อจากของจริง ทิศหลักตามของจริง แม่น้ำป่าสักอยู่ทางตะวันออก ท่าเรือข้ามฟากอยู่ตรงข้ามสถานีรถไฟ',
  'ถนนอู่ทองเลียบริมแม่น้ำเหนือใต้ ถนนนเรศวรวิ่งจากถนนอู่ทองไปทางตะวันตก ตลาดเจ้าพรหมอยู่หัวมุมถนนนเรศวรกับถนนอู่ทอง',
  'ทางเหนือของถนนนเรศวร วัดมหาธาตุอยู่ฝั่งตะวันออกของถนนชีกุน วัดราชบูรณะอยู่ฝั่งตะวันตก ทางเข้าทั้งสองวัดอยู่ริมถนนนเรศวร',
  'สุดทางตะวันตกเป็นถนนศรีสรรเพชญ์ ฝั่งตะวันตกของถนนคือวัดพระศรีสรรเพชญ์กับพระราชวังโบราณ และวิหารพระมงคลบพิตรที่อยู่ทางใต้ถัดลงมา',
  'ทางใต้ของถนนนเรศวรคือบึงพระราม วัดพระรามอยู่ริมบึงฝั่งตะวันตก ทางเข้าริมถนนศรีสรรเพชญ์ ศาลหลักเมืองอยู่ริมถนนนเรศวรฝั่งใต้',
  'ถนนโรจนะอยู่ทางใต้ มีอาคารพิพิธภัณฑสถานแห่งชาติ เจ้าสามพระยา ปลายถนนทางตะวันออกคือเชิง'+BR9+' เดินข้ามไปฝั่งสถานีรถไฟได้ทุกเวลา',
  'โบราณสถาน 4 แห่งเก็บค่าเข้าชมคนไทยแห่งละ '+FEE+' บาท วิหารพระมงคลบพิตรเข้าฟรี เรือข้ามฟาก '+FARE+' บาท วิ่ง 5 ถึง 20 นาฬิกา รถตุ๊กตุ๊กเหมาชั่วโมงละ '+KH+' บาท',
  'รถยังไม่วิ่งบนถนนของเกาะเมืองในรอบนี้ กด M เลือกที่หมายแล้วกด Enter เกมเดินอัตโนมัติไปให้ กด Tab เลือกสิ่งรอบตัว กด R ฟังว่ายืนอยู่ตรงไหน'];
 const MKT=['ตลาดเจ้าพรหม ตลาดเก่าแก่ของเกาะเมืองอยุธยา อยู่ตรงที่ถนนนเรศวรมาบรรจบถนนอู่ทอง ชื่อตลาดมาจากศาลพระพรหมริมถนนนเรศวร','เป็นตลาดเช้า คึกคักที่สุดตั้งแต่เช้ามืดถึงก่อนเที่ยง มีอาหาร ขนมไทย ผัก ปลา เนื้อสัตว์ เสื้อผ้า ร้านทอง และร้านก๋วยเตี๋ยวขึ้นชื่อ','ของจริงไม่มีเวลาเปิดปิดทางการ แต่ละร้านเปิดปิดไม่พร้อมกัน ในเกมมีแผงขายของกิน 7 แผง เปิดตั้งแต่เช้ามืด ส่วนใหญ่เก็บร้านก่อนบ่าย กด Tab หาแผง ยืนที่แผงแล้วกด Enter ซื้อ ราคาเท่ากับของชนิดเดียวกันที่ตลาดนัดรื่นรมย์','ร้านหมูปิ้งเจ้าดังและร้านชาของตลาดจริงอยู่ฝั่งตรงข้ามท่าเรือข้ามฟาก ในเกมแผงหมูปิ้งและแผงชาจึงอยู่มุมตลาดด้านท่าเรือ ริมถนนนเรศวร'];
 /* ---------- นั่งเรือ นั่งรถ ปุ่ม และที่อยู่ ---------- */
 const rideTxt=()=>{if(!IL.on)return '';const ms=srv();if(IL.md==='f')return ms<IL.dep?'เจ้านั่งอยู่บนเรือข้ามฟาก เรือออกในอีก '+secTxt((IL.dep-ms)/1000)+' ไป'+SIDE[IL.to]:'เจ้านั่งอยู่บนเรือข้ามฟาก กลาง'+PSK+' ถึง'+SIDE[IL.to]+'ในอีก '+secTxt((IL.arr-ms)/1000);
  const q=KT[IL.to];return 'เจ้านั่งอยู่บนรถตุ๊กตุ๊ก ไป'+(q?q[3]:'')+' ถึงในอีก '+secTxt((IL.arr-ms)/1000)};
 const MOVE={fwd:1,back:1,left:1,right:1,go:1,enter:1,esc:1};
 const key=a=>{try{if(!IL.on||!MOVE[a])return false;const ms=srv();
   if(IL.md==='f'&&ms<IL.dep-2000){if(a==='esc'||a==='enter'){IL.on=0;if(!DS.walkAt(IL.bx,IL.by)||!DS.mvTo(IL.bx,IL.by)){const p=IS.PIER[IL.to==='I'?'Y':'I'];DS.mvTo((IL.to==='I'?Z3:Z4).X0+p[0],(IL.to==='I'?Z3:Z4).Y0+p[1])}tell('เจ้าขึ้นจากเรือกลับมายืนบนท่า ค่าเรือไม่คืน',1);return true}return false}
   if(IL.md==='f'&&a!=='enter'&&a!=='esc')return false;/* บนเรือเดินบนพื้นเรือได้ */
   const n=Date.now();if(n-IL.sayT>2500){IL.sayT=n;tell(rideTxt()+(IL.md==='k'?' นั่งอยู่บนรถลงกลางทางไม่ได้':' ลงได้เมื่อถึงท่า'),1)}return true}catch(e){bad('ปุ่มตอนนั่งเรือหรือรถ',e);return false}};
 const rideTick=()=>{if(!IL.on)return;const z=DS.here(),ms=srv();if(z!==(IL.md==='f'?ZF:ZK)){IL.on=0;return}
  if(IL.md==='f'){if(ms>=IL.arr)return fLand();if(!IL.go&&ms>=IL.dep){IL.go=1;tell('เรือออกจากท่าแล้ว ข้าม'+PSK+' ถึง'+SIDE[IL.to]+'ในอีก '+secTxt(FRN))}return}
  if(ms>=IL.arr)kLand()};
 /* ออกจากเกมหรือโหลดหน้าใหม่ระหว่างนั่ง: กลับมายืนบนเรือหรือในรถโดยไม่ได้นั่ง ให้ถือว่าถึงแล้ว (เรือถึงฝั่งเกาะเมือง รถถึงจุดจอดหน้าท่าเรือ) */
 const recover=()=>{const z=DS.here();if(IL.on||(z!==ZF&&z!==ZK))return false;IL.rec++;if(z===ZF){const p=IS.LAND.I;mv(Z4,p[0],p[1]);tell('เรือข้ามฟากเทียบท่าฝั่ง'+ISN+'แล้ว เจ้าขึ้นจากเรือ',1)}else{const q=KT.I;mv(Z4,q[1],q[2]);tell('รถตุ๊กตุ๊กจอดที่จุดจอดหน้าท่าเรือข้ามฟาก เจ้าลงจากรถ',1)}return true};
 /* เวลาปิด: อยู่ในโบราณสถานตอนปิด เจ้าหน้าที่เชิญออก 20 วินาทีแล้วพาออกมาส่งที่ทางออก */
 const closeTick=now=>{if(DS.here()!==ZY||sOpen()){IL.warn=0;return}if(!IL.warn){IL.warn=now;tell('ถึงเวลาปิดแล้ว เจ้าหน้าที่ขอให้นักท่องเที่ยวทุกคนออกทางประตู กด Tab หาทางออก',1);return}if(now-IL.warn>=20000){IL.warn=0;IL.kick++;leave(null)}};
 const kTick=()=>{const s=ST();if(!s)return;const x=num('ikx');if(x>0&&x<=srv()&&!IL.on){endHire('ครบเวลาเหมารถตุ๊กตุ๊กแล้ว คนขับขอตัวไปรับลูกค้าคนอื่น เหมาใหม่ได้ที่จุดจอดรถตุ๊กตุ๊ก')}};
 /* ---------- เสียงเรือที่ท่า: เครื่องเรือดังตามตำแหน่งเรือจริง (เรือจอดเดินเครื่องรอ แล่นออกเบาลง แล่นเข้าดังขึ้น) ---------- */
 const fPos=()=>{const f=fAt(srv());return f.pp};
 const fEar=()=>{const z=DS.here();if(IL.on||!MW.inMw)return null;const pp=fPos();if(z===Z3){const p=IS.PIER.Y;return{dx:p[0]-FW*pp-(S.x-Z3.X0),dy:p[1]-(S.y-Z3.Y0)}}if(z===Z4){const p=IS.PIER.I;return{dx:p[0]+FW*(1-pp)-(S.x-Z4.X0),dy:p[1]-(S.y-Z4.Y0)}}return null};
 const sndOff=()=>{try{if(IL.gf>0&&typeof HOOK!=='undefined'&&HOOK.bedSet)HOOK.bedSet('mwi1',null,0)}catch(e){}IL.gf=0};
 const sndTick=now=>{try{if(now-IL.sndT<250)return;IL.sndT=now;if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function')return;if(!MW.inMw||typeof ambOn==='undefined'||!ambOn||document.hidden)return sndOff();
   const e=fEar(),U=AUD();if(!e||!U||!U.KN||!fOpen())return sndOff();const d=Math.hypot(e.dx,e.dy);if(d>=FR)return sndOff();const F='r_mwfeng_1';if(!U.KN.url[F])return sndOff();if(!U.KN.buf[F]){if(U.knWant)U.knWant(F,1);return}
   const fx0=DX[S.f]||0,fy0=DY[S.f]||-1,fl=Math.hypot(fx0,fy0)||1,pan=Math.max(-.9,Math.min(.9,(e.dx*(-fy0/fl)+e.dy*(fx0/fl))/Math.max(1,d))),md0=U.med?U.med():1;
   IL.gf=FG*Math.pow(1-d/FR,1.5)*md0;HOOK.bedSet('mwi1',F,IL.gf,pan,20000,1,.5)}catch(e){bad('เสียงเรือข้ามฟาก',e)}};
 /* ---------- ข่าว F5 และคู่มือ U รอบ 242 ---------- */
 const FHOW='เรือข้ามฟาก ท่าอยู่สุดซอยท่าเรือของย่านสถานีรถไฟอยุธยา และริมถนนอู่ทองฝั่งเกาะเมือง ค่าเรือคนละ '+FARE+' บาท จ่ายก่อนลงเรือ เรือวิ่ง 5 ถึง 20 นาฬิกา เรือลำเดียววิ่งไปกลับ จอดฝั่งละ 10 วินาที ข้ามแม่น้ำ 10 วินาที กด Enter ที่ท่าเรือ ถ้าเรืออยู่อีกฝั่ง เกมบอกว่าอีกนานเท่าไรเรือมา บนเรือเดินได้ ก่อนเรือออกกด Esc ขึ้นจากเรือได้';
 const H242='รอบ 242: '+ISN+' เรือข้ามฟาก วัด ตลาด สมุดสะสม และรถตุ๊กตุ๊ก';
 const NB242=[ISN+'เปิดแล้ว ไปจากย่านสถานีรถไฟอยุธยาได้ 3 ทาง ลงเรือข้ามฟากที่สุดซอยท่าเรือ '+FARE+' บาท เดินข้าม'+BR9+'ที่สุดถนนหน้าสถานีรถไฟทางใต้ ไม่เสียเงิน หรือเหมารถตุ๊กตุ๊กที่ลานหน้าสถานี',FHOW,
  'บนเกาะเมืองมีตลาดเจ้าพรหม วัดมหาธาตุ วัดราชบูรณะ วัดพระราม วัดพระศรีสรรเพชญ์และพระราชวังโบราณ วิหารพระมงคลบพิตร บึงพระราม ศาลหลักเมือง และพิพิธภัณฑสถานแห่งชาติ เจ้าสามพระยา (ยังไม่เปิดให้เข้า) ฟังผังได้ที่ป้ายแผนที่'+ISN+'ริมถนนอู่ทองหน้าท่าเรือ',
  SHOW,'ในโบราณสถานกด Tab ฟังจุดสำคัญ กด Enter ฟังประวัติจริงของแต่ละที่ ที่พระเศียรในรากต้นโพธิ์ วิหารพระมงคลบพิตร และศาลหลักเมือง ไหว้พระและทำบุญใส่ตู้ได้ ถึงเวลาปิด 18 นาฬิกา เจ้าหน้าที่เชิญออก',
  'สมุดสะสมตราประทับอยู่ในโทรศัพท์มือถือ สแกนป้ายสะสมตราประทับที่สถานที่ 7 แห่ง (โบราณสถาน 4 แห่ง วิหารพระมงคลบพิตร ศาลหลักเมือง ตลาดเจ้าพรหม) เปิดดูสมุดและสถิติของตัวเองได้ที่เมนูโทรศัพท์ กด C เลือก สมุดสะสมตราประทับสถานที่',KHOW,
  'เสียงใหม่: เครื่องเรือข้ามฟากกับน้ำ เครื่องรถตุ๊กตุ๊ก บรรยากาศเกาะเมือง และบรรยากาศในโบราณสถาน เป็นเสียงบันทึกจริงทุกไฟล์ ความดังเทียบกับย่านรื่นรมย์','ประกาศโดย รักษ์ขนม'];
 const TT242=ISN+' เรือข้ามฟาก วัด สมุดสะสม รถตุ๊กตุ๊ก รอบ 242',GD242=NB242.slice(0,NB242.length-1);
 const old242=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<242};
 const nPut242=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r241'))return 0;
   const o=NEWS.find(n=>n&&n.gd==='r242'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old242(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-19',c:[C_MAP,C_ITEM],gd:'r242',h:H242,b:NB242.slice()});return 1}catch(e){bad('ข่าวรอบ 242',e);return 0}};
 const newsOk242=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r242');return !!n&&!NEWS.some(x=>x&&x!==n&&(old242(x)||!/^r2\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const gOpen242=()=>{try{menu('คู่มือ '+TT242,GD242.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'iyguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 242',e)}};
 const gPut242=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r242!==gOpen242){G0.r242=gOpen242;f++}}catch(e){}
  try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT242);if(!e){GX.push([TT242,GD242.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD242.length){e[1]=GD242.slice();f++}}}catch(e){}return f};
 /* ---------- รอบ 243 แผงขายของกินในตลาดเจ้าพรหม 7 แผง (ผู้บงการสั่ง 19 ธ.ค. 2569 05:10 ทำต่อ ข้อมูลจริงและแหล่ง docs/rules/modern-world-add-r243.md)
    ชื่อแผงและที่ตั้งอยู่ในตัวสร้างเมือง (ISLE.CPP) ของที่ขายใช้รหัสและราคาเดียวกับตลาดนัดรื่นรมย์ (marketSystem.js ตาราง IT) จึงไม่มีของใหม่และไม่มีช่องเซฟใหม่
    ตลาดเช้า เวลาเปิดปิดตามนาฬิกาของโลกปัจจุบัน แผงเปิดเช้ามืด ปิดไม่เกิน 18 นาฬิกา คนขายทำของก่อนแล้วจึงรับเงิน (เสียงชุดเดิมของตลาดนัด ไม่ดังทับกัน) ---------- */
 const MKS=()=>MW.sys.market,CPR=2.6;
 const CPS=[[5,10,'พ่อค้า','ครับ',['kbjk','kbje','kbpt','kbtf']],[6,13,'แม่ค้า','ค่ะ',['kckw','kcpn','kcpk','kcs2','kckj']],[7,18,'พ่อค้า','ครับ',['kens','kety','kenr']],[6,18,'แม่ค้า','ค่ะ',['khsp','khtm','khfr','khmm','khml','khcp']],
  [6,14,'แม่ค้า','ค่ะ',['kjkk','kjkt','kjkb','kjbl','kjlc']],[5,14,'แม่ค้า','ค่ะ',['kict','kicd','kikf','kiol','kiny']],[5,11,'พ่อค้า','ครับ',['kamp','kakn']]].map((a,k)=>({k,n:IS.CPP&&IS.CPP[k]?IS.CPP[k][0]:'แผงในตลาดเจ้าพรหม',o:a[0],c:a[1],who:a[2],pol:a[3],it:a[4]}));
 const shutCs=()=>{try{mode='play';mn=null}catch(e){}};
 const cpAt=(k,r)=>{try{if(!MW.inMw||DS.here()!==Z4)return false;const w=DS.PTL.find(q=>q.npc==='mwics'&&q.sk===k);return !!w&&Math.hypot(S.x-w.x,S.y-w.y)<=(r||CPR)}catch(e){return false}};
 const cpHours=()=>'เวลาเปิดของแผงในตลาดเจ้าพรหม '+CPS.map(s=>s.n+' '+s.o+' ถึง '+s.c+' นาฬิกา').join(' ');
 const cpPrice=s=>{try{const M=MKS();return s.n+' '+s.it.map(id=>M.lineOf(M.ITM[id])).join(' ')}catch(e){return s.n}};
 const cpEff=c=>{try{const L9=MW.sys.life;return L9&&L9.effTxt?L9.effTxt(c.f)||'':''}catch(e){return ''}};
 const cpOpenTxt=p=>{try{const M=MKS(),L=CPS.filter(s=>M.isOpen(s,p));return L.length?'แผงที่เปิดอยู่ตอนนี้ '+L.map(s=>s.n).join(' '):'ตอนนี้ทุกแผงในตลาดเจ้าพรหมยังไม่เปิดหรือเก็บร้านแล้ว'}catch(e){return ''}};
 const cpBuy=(k,id)=>{try{const s=CPS[k],M=MKS(),c=M&&M.ITM?M.ITM[id]:null,st=ST(),E=EC();if(!s||!c||s.it.indexOf(id)<0||!st||!E)return false;
   if(!cpAt(k)){IL.cpd++;tell('ต้องยืนที่'+s.n+'ก่อนจึงซื้อได้ กด Tab หา'+s.n,1);return false}
   const p=M.tNow();if(!M.isOpen(s,p)){IL.cpd++;shutCs();tell(s.n+'เก็บร้านแล้ว '+M.hrTxt(s)+' '+M.nowTxt(p)+' ปิดเมนู',1);return false}
   const now=Date.now();if(now<IL.cpl){tell(s.who+'กำลังทอนเงินและหยิบของให้อยู่ รอสักครู่แล้วค่อยซื้อเพิ่ม',1);return false}
   const bg=st.get('bag')||{},have=bg[id]|0,mx=st.MWI&&st.MWI[id]?st.MWI[id].mx:c.mx,KM=Math.min(M.KMAX||60,st.BN||M.KMAX||60);
   if(have+1>mx){tell('เจ้าถือ'+c.n+'ได้ไม่เกิน '+mx+' '+c.u+' ในกระเป๋ามีอยู่แล้ว '+have+' '+c.u+' '+(c.dr?'ดื่ม':'กิน')+'ก่อนแล้วค่อยซื้อเพิ่ม กด V',1);return false}
   if(!(id in bg)&&Object.keys(bg).length>=KM){tell('กระเป๋าของเจ้าใส่ของได้ไม่เกิน '+KM+' ชนิด ตอนนี้ครบแล้ว กินหรือใช้ของเดิมให้หมดสักชนิดก่อน',1);return false}
   const cash=E.cash();if(cash===null||cash<c.p){tell('เงินสดไม่พอ '+c.n+' ราคา '+c.p+' บาท เจ้ามี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(c.p-(cash||0))+' บาท',1);return false}
   if(!st.tx(d=>{if(!(d.cash>=c.p))return false;d.cash-=c.p;d.bag[id]=(d.bag[id]|0)+1},true)){tell('ซื้อไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   IL.cpb++;let t0=0,t=0;try{const A9=AUS(),g=M.ckOf(id);if(g&&A9&&typeof A9.fx==='function'){A9.fx(g,0);t0=+M.CKD[g]||0}t=A9&&A9.cash?+A9.cash(c.p,t0)||0:0}catch(e){}
   IL.cpl=now+Math.min(3900,Math.round((t0+t)*1000)+150);
   tell('เจ้าซื้อ'+c.n+' 1 '+c.u+' จ่ายเงินสด '+c.p+' บาท '+s.who+'ใส่ถุงยื่นให้ กล่าวว่า ขอบคุณ'+s.pol+' ในกระเป๋ามี '+(have+1)+' '+c.u+cashTxt()+' กด Enter ซื้อเพิ่ม หรือกด Esc ปิดเมนูแล้วกด V เพื่อ'+(c.dr?'ดื่ม':'กิน'),1);return true}catch(e){bad('ซื้อของในตลาดเจ้าพรหม',e);return false}};
 const cpM=w=>{try{const k=w?w.sk:-1,s=CPS[k],M=MKS();if(!s)return;if(!M||!M.ITM||typeof M.tNow!=='function')return tell(s.n+'ยังขายไม่ได้ตอนนี้ ระบบตลาดยังไม่พร้อม ลองใหม่อีกครั้ง',1);
   const p=M.tNow();if(!M.isOpen(s,p)){IL.cpd++;return tell(s.n+'ยังไม่เปิด '+M.hrTxt(s)+' '+M.nowTxt(p)+' '+M.waitTxt(s.o,p)+' '+cpOpenTxt(p),1)}
   IL.cs=k;const it=s.it.map(id=>{const c=M.ITM[id],e=cpEff(c);return{t:M.lineOf(c)+(e?' '+e:''),id}}).concat([{t:'ฟังรายการและราคาทั้งแผง',a:'pl'},{t:'ฟังเวลาเปิดของทุกแผงในตลาดเจ้าพรหม',a:'hr'},{t:'ฟังวิธีซื้อ '+M.HOW33,a:'i'},{t:'ปิดเมนู',a:'x'}]);
   menu(s.n+' '+s.who+'ถามว่า รับอะไรดี'+s.pol,it,{mw:'iycs',ent:x=>{if(!x)return;if(x.a==='pl')return tell(cpPrice(s),1);if(x.a==='hr')return tell(cpHours(),1);if(x.a==='i')return tell(M.HOW33,1);if(x.a==='x'){shutCs();return tell('ปิดเมนู',1)}cpBuy(k,x.id)}})}catch(e){bad('เมนูแผงในตลาดเจ้าพรหม',e)}};
 const cpTick=()=>{try{if(mode==='menu'&&!!mn&&mn.mw==='iycs'&&!cpAt(IL.cs,5)){IL.cpx++;shutCs();tell('เจ้าอยู่ห่างจากแผงแล้ว ปิดเมนูของแผง',1)}}catch(e){bad('ปิดเมนูแผงในตลาดเจ้าพรหม',e)}};
 /* ข่าว F5 และคู่มือ U รอบ 243 */
 const H243='รอบ 243: แผงขายของกินในตลาดเจ้าพรหมเปิดแล้ว 7 แผง';
 const NB243=['ตลาดเจ้าพรหมบน'+ISN+'มีแผงขายของกินแล้ว 7 แผง '+CPS.map(s=>s.n).join(' '),'กด Tab หาแผง ยืนที่แผงแล้วกด Enter เลือกของ จ่ายเงินสด ของเข้ากระเป๋า กด Esc ปิดเมนู แล้วกด V เพื่อกินหรือดื่ม เดินห่างจากแผงเมนูปิดเอง',
  'ตลาดเจ้าพรหมเป็นตลาดเช้า ของจริงไม่มีเวลาเปิดปิดทางการ แต่ละร้านเปิดปิดไม่พร้อมกัน ในเกมเปิดปิดตามนาฬิกาของโลกปัจจุบัน '+cpHours(),
  'ร้านหมูปิ้งเจ้าดังและร้านชาของตลาดจริงอยู่ฝั่งตรงข้ามท่าเรือข้ามฟาก ในเกมแผงหมูปิ้งและแผงชาจึงอยู่มุมตลาดด้านท่าเรือ ริมถนนนเรศวร',
  'ราคาเท่ากับของชนิดเดียวกันที่ตลาดนัดรื่นรมย์ คนขายทำของให้ก่อนแล้วจึงรับเงิน ใช้เสียงทอด ลวก หั่น และเทน้ำชุดเดิมที่เป็นเสียงบันทึกจริง','ประกาศโดย รักษ์ขนม'];
 const TT243='ตลาดเจ้าพรหม แผงขายของกิน 7 แผง รอบ 243',GD243=NB243.slice(0,NB243.length-1);
 const old243=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<243};
 const nPut243=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r242'))return 0;
   const o=NEWS.find(n=>n&&n.gd==='r243'),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(old243(n)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-19',c:[C_MAP,C_ITEM],gd:'r243',h:H243,b:NB243.slice()});return 1}catch(e){bad('ข่าวรอบ 243',e);return 0}};
 const newsOk243=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r243');return !!n&&!NEWS.some(x=>x&&x!==n&&(old243(x)||!/^r2\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const gOpen243=()=>{try{menu('คู่มือ '+TT243,GD243.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'iyguide3',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 243',e)}};
 const gPut243=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r243!==gOpen243){G0.r243=gOpen243;f++}}catch(e){}
  try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT243);if(!e){GX.push([TT243,GD243.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD243.length){e[1]=GD243.slice();f++}}}catch(e){}return f};
 /* ---------- จุดที่กด Enter ได้ ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const HND={mwifb:ferry,mwisg:()=>lines('ป้ายแผนที่'+ISN,SIGN(),'iysign'),mwitk:kMenu,mwiti:booth,mwiwo:worship,mwiqr:qr,mwimk:()=>lines('ป้ายตลาดเจ้าพรหม',MKT.concat([cpHours()]),'iymkt'),mwics:cpM,mwibr:bridge,mwiex:leave,mwiin:hist};
 const DO={mwifb:'ลงเรือข้ามฟาก',mwisg:'ฟังป้ายแผนที่เกาะเมือง',mwitk:'เหมาหรือเรียกรถตุ๊กตุ๊ก',mwiti:'ซื้อตั๋วเข้าชมหรือเข้าวิหาร',mwiwo:'ไหว้พระและทำบุญ',mwiqr:'สแกนเก็บตราประทับ',mwimk:'ฟังป้ายตลาดเจ้าพรหม',mwics:'ซื้อของกินที่แผงในตลาดเจ้าพรหม',mwibr:'เดินข้ามสะพานปรีดี-ธำรง',mwiex:'ออกจากโบราณสถาน',mwiin:'ฟังประวัติ'};
 const ALLT=()=>[FHOW,H242,TT242,KHOW,SHOW,LHOW,fInfo('Y'),fInfo('I'),secTxt(5),secTxt(150)].concat(NB242,NB243,[H243,TT243,cpHours()],CPS.map(s=>cpPrice(s)),SIGN(),MKT,bookL(),Object.values(HIS).flat(),Object.values(WO).flat(),PL);
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{
   T([0,5,9.9,10,15,19.9,20,25,30,39.9].every(u=>{const f=fAt(u*1000);return Number.isFinite(f.left)&&f.left>0&&f.left<=FDK&&f.pp>=0&&f.pp<=1})&&fAt(0).st==='Y'&&fAt(12000).st==='YI'&&fAt(22000).st==='I'&&fAt(32000).st==='IY','ตารางเรือข้ามฟากผิด');
   T(fWait('Y',1000)===0&&fWait('Y',9000)>0&&fWait('I',21000)===0&&Math.abs(fWait('I',5000)-15)<1e-6&&fWait('Y',35000)>0,'เวลารอเรือผิด');
   T(ALLT().every(t=>!MW.txtBad(t)),'มีข้อความเสีย');T(MW.npcOk(HND,DO),'จุดของเกาะเมืองไม่ได้ลงทะเบียน');
   T(DS.PTL.filter(w=>/^mwi/.test(w.npc||'')).every(w=>!!HND[w.npc]&&DS.walkAt(w.x,w.y)),'จุดของเกาะเมืองไม่อยู่บนช่องที่เดินได้หรือไม่มีตัวรับ');
   T(Object.keys(KT).every(k=>{const q=KT[k];return DS.walkAt(q[0].X0+q[1],q[0].Y0+q[2])&&DS.PTL.some(w=>w.npc==='mwitk'&&w.tk===k)}),'จุดจอดรถตุ๊กตุ๊กไม่ครบ');
   T(YC.every((c,k)=>DS.walkAt(ZY.X0+IS.YGATE[k][0],ZY.Y0+IS.YGATE[k][1])&&DS.walkAt(Z4.X0+IS.OUT[k][0],Z4.Y0+IS.OUT[k][1])&&IS.ycOf(ZY.X0+IS.YGATE[k][0])===k),'ทางเข้าออกโบราณสถานผิด');
   T(['Y','I'].every(s=>DS.walkAt((s==='Y'?Z3:Z4).X0+IS.LAND[s][0],(s==='Y'?Z3:Z4).Y0+IS.LAND[s][1])&&DS.walkAt((s==='Y'?Z3:Z4).X0+IS.BR[s][0],(s==='Y'?Z3:Z4).Y0+IS.BR[s][1])),'ท่าเรือหรือเชิงสะพานไม่อยู่บนช่องที่เดินได้');
   T(DS.walkAt(ZF.X0+6,ZF.Y0+3)&&[...Array(8)].every((v,i)=>DS.walkAt(ZK.X0+4,ZK.Y0+1+3*i)),'ที่นั่งบนเรือหรือในรถตุ๊กตุ๊กไม่อยู่บนช่องที่เดินได้');
   T(Object.keys(HIS).every(k=>DS.PTL.some(w=>w.npc==='mwiin'&&(w.sk+','+w.i)===k))&&DS.PTL.filter(w=>w.npc==='mwiin').every(w=>!!HIS[w.sk+','+w.i]),'ประวัติกับจุดในโบราณสถานไม่ตรงกัน');
   T(kDur('I','Y')===30&&kDur('H','R')>=6&&kDur('H','R')<=25,'เวลานั่งรถตุ๊กตุ๊กผิด');
   T(CPS.length===7&&CPS.length===(IS.CPP||[]).length&&CPS.every(s=>!!s.n&&Number.isInteger(s.o)&&Number.isInteger(s.c)&&s.o>=0&&s.o<s.c&&s.c<=18&&s.it.length>0&&s.it.every(id=>!!(MKS()&&MKS().ITM&&MKS().ITM[id]))&&DS.PTL.filter(w=>w.npc==='mwics'&&w.sk===s.k&&DS.walkAt(w.x,w.y)).length===1),'แผงในตลาดเจ้าพรหมผิด เวลา ของ หรือจุดไม่ครบ');
   T(IS.CPP.every((a,i)=>IS.CPP.every((b,j)=>i>=j||Math.hypot(a[1]-b[1],a[2]-b[2])>=6)),'แผงในตลาดเจ้าพรหมอยู่ชิดกันเกินไป');
   const s=STM();if(s&&s.SCH)T(['ist','ifee','idon','iwor','ify','ifsp','itk','ikx'].every(k=>!!s.SCH[k]),'ช่องเซฟของเกาะเมืองไม่อยู่ในทะเบียนสถานะ')}catch(e){F.push('ตัวตรวจพัง '+e.message)}return F};
 MW.reg('isle',{IL,CPS,cpAt,cpM,cpBuy,cpHours,cpPrice,cpTick,H243,NB243,TT243,nPut243,newsOk243,gOpen243,gPut243,IS,FC,FDK,FRN,FOPEN,FARE,FW,FG,FR,KH,KHR,FEE,TK0,TK1,OP1,PL,HIS,WO,KT,fAt,fWait,fOpen,sOpen,kLeft,kOn,kDur,srv,mins,bookL,book,rideTxt,key,recover,selfT,ALLT,HND,DO,H242,NB242,TT242,
  on:()=>!!IL.on,whereTxt:()=>IL.on?rideTxt():'',
  init:()=>{MW.npcPut(HND,DO);gPut242();gPut243()},
  tick:now=>{try{if(IL.on)rideTick();else if(MW.inMw)recover();if(MW.inMw){closeTick(now);kTick();cpTick()}sndTick(now);if(now-IL.tT>=2000){IL.tT=now;gPut242();gPut243();if(MW.started){nPut242();nPut243();if(newsOk242())IL.nw=1;if(newsOk243())IL.nw3=1}}}catch(e){bad('ลูปเกาะเมือง',e)}},
  leave:()=>{IL.on=0;sndOff()},
  dgh:is=>{selfT().forEach(m=>is.push('เกาะเมืองอยุธยา: '+m))}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'isle'},o||{}));
 R9('is_npc','ท่าเรือ จุดจอดรถตุ๊กตุ๊ก ช่องขายตั๋ว ประตูวิหาร จุดไหว้พระ ป้ายสแกน ป้าย สะพาน ทางออก และจุดประวัติ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R9('is_ride','คนที่นั่งเรือหรือรถตุ๊กตุ๊กอยู่ต้องอยู่บนเรือหรือในรถ และเวลาถึงไม่เกิน 40 วินาที',()=>!IL.on||(DS.here()===(IL.md==='f'?ZF:ZK)&&IL.arr>=IL.dep&&IL.arr-srv()<=40000),()=>{IL.on=0;recover()});
 R9('is_stuck','ไม่มีคนค้างอยู่บนเรือหรือในรถตุ๊กตุ๊กโดยไม่ได้นั่ง',()=>!MW.inMw||IL.on||(DS.here()!==ZF&&DS.here()!==ZK),()=>{recover()},{g:1500});
 R9('is_hire','เวลาเหมารถตุ๊กตุ๊กไม่เกิน 24 ชั่วโมงของเกม',()=>kLeft()<=KHR*24,()=>{endHire('')});
 R9('is_news','ข่าวและคู่มือของรอบ 242 อยู่ครบและเรียงถูกลำดับ',()=>!MW.started||!IL.nw||(newsOk242()&&!!window.__GOPEN&&window.__GOPEN.r242===gOpen242),()=>{nPut242();gPut242()});
 R9('is_news243','ข่าวและคู่มือของรอบ 243 แผงในตลาดเจ้าพรหมอยู่ครบและเรียงถูกลำดับ',()=>!MW.started||!IL.nw3||(newsOk243()&&!!window.__GOPEN&&window.__GOPEN.r243===gOpen243),()=>{nPut243();gPut243()});
 R9('is_cpmenu','เมนูของแผงในตลาดเจ้าพรหมไม่ค้างเปิดเมื่อเดินห่างจากแผง',()=>!(mode==='menu'&&!!mn&&mn.mw==='iycs')||cpAt(IL.cs,5),()=>{shutCs()},{g:1500});
 R9('is_snd','เสียงเรือข้ามฟากไม่ดังค้างเมื่อไม่ได้อยู่ในโลกปัจจุบัน',()=>MW.inMw||IL.gf===0,()=>{sndOff()},{g:1500});
 R9('is_self','ตารางเรือ ผัง จุด ประวัติ และข้อความของเกาะเมืองถูกต้อง',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R242 isle',e);try{bugLog('รอบ 242','ระบบเกาะเมืองอยุธยาตั้งไม่สำเร็จ '+e)}catch(x){}}
