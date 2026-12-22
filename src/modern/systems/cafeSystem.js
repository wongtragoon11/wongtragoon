/* ===== รอบ 221 ไฟล์ src/modern/systems/cafeSystem.js ร้านกาแฟรื่นรมย์ (ผู้บงการสั่ง 12 ธ.ค. 2569 09:36 ส่งลิงก์เกมร้านกาแฟต้นแบบ "อันนี้ไปศึกษามาให้ละเอียดแล้วก็ต้องมีร้านพวกนี้ด้วย")
   ร้านกาแฟสดของย่าน เปิด 24 ชั่วโมง เป็นอาคารจริงทางตะวันออกของร้านสะดวกซื้อ (ผังอยู่ใน worldSystem.js ค่า CAF) เดินเข้าทางประตูกระจกที่มีกระดิ่ง ข้างในกับข้างนอกแยกกันแบบร้านสะดวกซื้อ
   1 ลูกค้า: ยืนที่เคาน์เตอร์สั่งเครื่องดื่ม กด Enter เลือกหมวด เมนู และความหวาน จ่ายเงินสด พนักงานชงให้ด้วยเสียงจริงทีละขั้น ได้แก้วเข้ากระเป๋า
     เครื่องดื่มเป็นของในตารางสินค้ากลาง (goodsSystem.js หมวดมุมกาแฟสด) ดื่มจากกระเป๋า ผลต่อร่างกายเท่าเดิม ราคาของร้านนี้ตั้งจากราคาจริงในกรุงเทพฯ (PSRC21)
   2 งานบาริสต้าแบบเกมต้นแบบ (ศึกษาจากการเล่นเกมจริง จดไว้ในเอกสารโปรเจกต์ reports/round200-plan.md หัวข้อ 2.1 และ rules/modern-world-add-r221.md):
     ลูกค้าเข้าร้านมีเสียงกระดิ่ง / รับออเดอร์ ฟังคำที่ลูกค้าพูด เลือก 1 ใน 4 ที่คล้ายกัน จดผิดลูกค้าไม่รับ / ชงตามสูตรทีละขั้น เลขของขั้นตายตัวเสมอ ผิดขั้นดาวลด ผิด 3 ครั้งแก้วเสีย พักแก้วไว้ทำแก้วอื่นได้
     เสิร์ฟได้ค่าแรงแก้วละ WAGE บาท บวกทิปตามดาว 5 ดาวติดกัน 3 แก้วทิปเพิ่ม / ลูกค้ารอนานดาวลด รอเกินเวลาเดินออก พลาดครบ 3 ครั้งผู้จัดการให้พักกะ
     ความหวานคือจำนวนครั้งที่กดหัวปั๊มน้ำเชื่อม (ไม่หวาน 0 หวานน้อย 1 หวานปกติ 2 หวานมาก 3) ตามที่ร้านกาแฟในไทยถามลูกค้าจริง
   ทำได้ทีละงานรวมกับงานของระบบงานและระบบอาชีพ (ระบบงาน ระบบอาชีพ รถ และโทรศัพท์ถาม on() ของระบบนี้) กะค้างอยู่ในหน่วยความจำ ไม่ลงเซฟ ค่าแรงและทิปลงเซฟทันทีทุกแก้ว
   ช่องเซฟใหม่ 2 ช่อง cfn (แก้วที่เสิร์ฟสำเร็จ ใช้คิดระดับความชำนาญ) cfb (แก้วที่ซื้อ) เซฟเดิมได้ค่าเริ่มต้น 0 (ประกาศใน core/stateManager.js)
   เสียงทุกขั้นเป็นเสียงบันทึกจริง (ชุดเสียงรอบ 221 เจ้าของ cafe) คนในร้านได้ยินการกระทำของเจ้าด้วยรหัสเสียง mwcf (ตาราง PLA9 ใน audioSystem.js) ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio,EC=()=>MW.sys.econ,LF=()=>MW.sys.life,GDS=()=>MW.sys.goods,TM=()=>MW.sys.time,JB=()=>MW.sys.job,CRS=()=>MW.sys.career;
 const QMAX=4,PAT=180000,WARN=.6,SMISS=3,IDLE=300000,WAGE=10,NEAR=2.6,KMAX=60,LOCKMAX=15000;/* ลูกค้ารอที่เคาน์เตอร์ได้ไม่เกิน 4 คน / รอได้ 3 นาทีนับจากเข้าร้าน / เกินร้อยละ 60 ดาวลด 1 / พลาด 3 ครั้งพักกะ / ไม่ทำงาน 5 นาทีเลิกกะ / ค่าแรงแก้วละ 10 บาท (เท่างานแคชเชียร์) */
 const TIPS=[0,0,0,2,4,8],STREAKB=5;/* ทิปตามดาว (ลำดับคือจำนวนดาว) และทิปเพิ่มเมื่อเสิร์ฟ 5 ดาวติดกันครบ 3 แก้ว */
 const LV=[0,20,60,150],LVN=['มือใหม่','คล่องงาน','ชำนาญ','เชี่ยวชาญ'],LVB=[0,5,10,15];/* ระดับความชำนาญของบาริสต้า (แก้วที่เสิร์ฟสำเร็จ) โบนัสร้อยละของค่าแรงและทิป แบบเดียวกับระบบอาชีพ */
 const GAP={peak:[35000,60000],day:[50000,90000],night:[90000,170000]};/* ช่วงรอลูกค้าคนถัดไป (มิลลิวินาที) ตามนาฬิกาของย่าน ช่วงเช้า เที่ยง และเย็นลูกค้าเยอะ กลางดึกลูกค้าน้อย */
 const CF={in:0,greet:0,err:0,ent:0,buy:0,spent:0,mkT:0,ready:null,tT:0,nw:0},B={on:0,t0:0,last:0,q:[],sid:0,served:0,got:0,tip:0,miss:0,ruin:0,streak:0,next:0,lock:0,lockN:'',n:0};
 const bad=(w,e)=>{CF.err++;MW.er('cafe',w,e)};
 const tell=(t,i)=>MW.tell(t,i);
 const fx=(g,dl,gn)=>{try{const A9=AUS();return A9?A9.fx(g,dl,gn):false}catch(e){return false}};
 const fxi=(g,i,dl,gn)=>{try{const A9=AUS();return A9&&A9.fxi?A9.fxi(g,i,dl,gn):false}catch(e){return false}};
 const fxAt=(g,x,y,R,gn)=>{try{const A9=AUS();return A9&&A9.fxAt?A9.fxAt(g,x,y,R,gn):false}catch(e){return false}};
 const act=c=>{try{if(c&&HOOK.mpAct)HOOK.mpAct(c)}catch(e){}};
 const dur=(g,i)=>{try{const U=window.__AUDIO,d=U&&U.KN?+U.KN.dur['r_'+g+'_'+i]:NaN;return d>0&&d<30?d:1.5}catch(e){return 1.5}};/* ความยาวจริงของไฟล์เสียง (วินาที) ใช้ต่อเสียงทีละขั้นไม่ให้ทับกัน */
 const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rnd=(a,b)=>a+Math.random()*(b-a);
 const shuf=L=>{const o=L.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),t=o[i];o[i]=o[j];o[j]=t}return o};
 const nm=id=>{try{const GD=GDS();return GD&&GD.CAT[id]?GD.CAT[id].n:String(id)}catch(e){return String(id)}};
 const cashNow=()=>{try{const E=EC();return E&&E.cashTxt()?E.cashTxt().replace(/^เงินสด/,'เงินสดตอนนี้'):''}catch(e){return ''}};
 const CA=()=>{try{const W0=Wd();return W0&&W0.CAF?W0.CAF:null}catch(e){return null}};
 const inCafe=()=>{try{const W0=Wd();return !!(W0&&W0.inCaf&&W0.inCaf())}catch(e){return false}};
 const inLR=r=>{try{const W0=Wd(),q=W0.lq(S.x,S.y);return !!W0&&MW.inMw&&W0.inR(q[0],q[1],r)}catch(e){return false}};/* รอบ 244: รวมสาขาในเขตใหม่ (ระบบแผนที่ lq bo bn) */
 const cfO=()=>{try{const W0=Wd();return W0.bo(S.x,S.y,'f')}catch(e){const W0=Wd();return [W0.X0,W0.Y0]}},cfN=()=>{try{return Wd().bn(S.x,S.y).f}catch(e){return 'ร้านกาแฟ'}};
 const atBar=()=>{const C9=CA();return !!C9&&inLR(C9.staff)};/* หลังเคาน์เตอร์บาร์ ที่ทำงานบาริสต้า */
 const atOrd=()=>{try{const C9=CA(),W0=Wd();return !!C9&&!!W0&&MW.inMw&&(o=>Math.hypot(S.x-(o[0]+C9.ord[0]),S.y-(o[1]+C9.ord[1]))<=NEAR)(cfO())}catch(e){return false}};
 const dirTxt=(l,t)=>{try{const W0=Wd(),o=cfO(),dx=o[0]+l-S.x,dy=o[1]+t-S.y,d=Math.round(Math.hypot(dx,dy));return d<=1?'ตรงนี้':W0.dirTo(dx,dy)+' ห่างประมาณ '+d+' ก้าว'}catch(e){return ''}};
 const gp=()=>{try{const T9=TM();return T9&&T9.parts?T9.parts():null}catch(e){return null}};
 const tod=()=>{const p=gp();if(!p)return 'day';const h=p.h;return (h>=6&&h<9)||(h>=11&&h<13)||(h>=16&&h<19)?'peak':(h>=9&&h<22)?'day':'night'};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 const cfMenu=()=>{try{return mode==='menu'&&!!mn&&/^cf/.test(String(mn.mw||''))}catch(e){return false}};
 const closeM=()=>{if(cfMenu())shut()};
 /* ---------- เมนูของร้าน: [รหัสสินค้าในตารางสินค้ากลาง ราคาบาท ชนิด (h ร้อน i เย็น f ปั่น) ผง (th ชาไทย gt ชาเขียวมัทฉะ co โกโก้) หมวด (0 กาแฟร้อน 1 กาแฟเย็นและปั่น 2 ชา โกโก้ และนมสด) ตระกูล สูตร น้ำหนักที่ลูกค้าสั่ง]
    สูตรเรียงแบบเดียวกันทุกแก้ว: ส่วนฐาน (บด สกัด หรือผง) ความหวาน (S = กดน้ำเชื่อมตามความหวาน) นมหรือน้ำ แล้วปิดฝา ---------- */
 const MN=[
  ['cham',45,'h','',0,'am',[1,2,'S',6,10],1],['chla',50,'h','',0,'la',[1,2,'S',3,10],2],['chcp',50,'h','',0,'cp',[1,2,'S',3,3,10],1],['chmo',55,'h','co',0,'mo',[1,2,5,'S',3,10],1],
  ['ciam',50,'i','',1,'am',[1,2,'S',4,6,10],3],['cies',55,'i','',1,'es',[1,2,2,'S',4,7,10],3],['cila',55,'i','',1,'la',[1,2,'S',4,7,10],4],['cicp',55,'i','',1,'cp',[1,2,'S',4,7,3,10],2],['cimo',60,'i','co',1,'mo',[1,2,5,'S',4,7,10],3],['cifm',65,'f','co',1,'mo',[1,2,5,'S',4,7,9,10],2],
  ['chth',45,'h','th',2,'th',[5,'S',3,10],1],['cith',50,'i','th',2,'th',[5,'S',4,7,10],4],['chgt',50,'h','gt',2,'gt',[5,'S',3,10],1],['cigt',55,'i','gt',2,'gt',[5,'S',4,7,10],3],['cifg',60,'f','gt',2,'gt',[5,'S',4,7,9,10],2],
  ['chco',45,'h','co',2,'co',[5,'S',3,10],1],['cico',50,'i','co',2,'co',[5,'S',4,7,10],3],['cifc',60,'f','co',2,'co',[5,'S',4,7,9,10],2],['chmk',40,'h','',2,'mk',['S',3,10],1],['cimk',45,'i','',2,'mk',['S',4,7,10],2]];
 const MI={};MN.forEach(r=>{MI[r[0]]={id:r[0],p:r[1],t:r[2],pw:r[3],k:r[4],f:r[5],rc:r[6],w:r[7]}});
 const KAT=['กาแฟร้อน','กาแฟเย็นและกาแฟปั่น','ชา โกโก้ และนมสด'];
 const SW=['ไม่หวาน','หวานน้อย','หวานปกติ','หวานมาก'];
 const PWN={th:'ผงชาไทย',gt:'ผงชาเขียวมัทฉะ',co:'ผงโกโก้'};
 const PSRC21='ราคาเครื่องดื่มของร้านกาแฟรื่นรมย์ตั้งจากราคาจริงในกรุงเทพฯ ปี 2568 ถึง 2569 ร้านกาแฟเครือใหญ่ ลาเต้เย็นราว 70 บาท ลาเต้ร้อนแก้วเล็ก 55 บาท อเมริกาโน่ร้อนแก้วเล็ก 50 บาท ร้านกาแฟริมทางในกรุงเทพฯ อเมริกาโน่ 25 ถึง 35 บาท ลาเต้ คาปูชิโน และมอคค่า 30 ถึง 45 บาท เครื่องดื่มเย็นบวก 5 บาท ชา โอวัลติน และโกโก้ราว 20 บาท ร้านนี้เป็นร้านกาแฟสดของย่าน ราคาอยู่ระหว่างสองแบบ ไม่ใช่ราคาของร้านใดร้านหนึ่ง ค่าแรงบาริสต้าแก้วละ '+WAGE+' บาทเป็นค่าที่เกมตั้งเอง เท่ากับงานแคชเชียร์';
 /* ---------- ขั้นการชง เลขตายตัว (แบบปุ่มเลขที่ความหมายไม่เปลี่ยนของเกมต้นแบบ) [ชื่อ ชุดเสียง ลำดับไฟล์ รหัสเสียงให้คนรอบตัว] ขั้น 6 และ 10 ใช้เสียงตามชนิดแก้ว ---------- */
 const STEP=[null,['บดเมล็ดกาแฟ','mwgrind',0,'mwcfgr'],['สกัดช็อตเอสเปรสโซ','mwshot',1,'mwcfsh'],['สตีมนม','mwsteam',0,'mwcfst'],['ตักน้ำแข็งใส่แก้ว','mwice',0,'mwcfic'],['ใส่ผงแล้วคน','mwstir',1,'mwcfsr'],
  ['เติมน้ำ','',0,''],['เทนมสด','mwmilk',1,'mwcfmi'],['กดน้ำเชื่อม 1 ครั้ง','mwpump',1,'mwcfpu'],['ปั่นในเครื่องปั่น','mwblend',1,'mwcfbl'],['ปิดฝาแก้ว','',0,'']];
 const hotOf=id=>!!MI[id]&&MI[id].t==='h';
 const sName=(k,id,pw)=>{const h=hotOf(id);if(k===5)return 'ใส่'+(PWN[pw]||'ผง')+'แล้วคน';if(k===6)return h?'เติมน้ำร้อน':'เติมน้ำเย็น';if(k===10)return h?'ปิดฝาแก้วร้อน':'ปิดฝาโดม เสียบหลอด';return STEP[k]?STEP[k][0]:''};
 const sSnd=(k,id)=>{const h=hotOf(id);if(k===6)return h?['mwhotw',1,'mwcfhw']:['mwmilk',1,'mwcfmi'];if(k===10)return h?['mwlid',1,'mwcfli']:['mwstraw',1,'mwcfsw'];const s=STEP[k];return [s[1],s[2]||ri(1,(()=>{try{return AUS().GRP9[s[1]][0]}catch(e){return 1}})()),s[3]]};
 const expand=(id,sw)=>{const o=[];(MI[id]?MI[id].rc:[]).forEach(k=>{if(k==='S'){for(let i=0;i<sw;i++)o.push(8)}else o.push(k)});return o};
 const recTxt=(id,sw)=>{const m=MI[id];if(!m)return '';const L=[];m.rc.forEach(k=>{if(k==='S')L.push(sw>0?'8 กดน้ำเชื่อม '+sw+' ครั้ง ('+SW[sw]+')':'ไม่กดน้ำเชื่อม ('+SW[sw]+')');else L.push(k+' '+sName(k,id,m.pw))});return 'สูตร'+nm(id)+' '+SW[sw]+' '+L.join(' ต่อด้วย ')};
 const bookTxt=id=>{const m=MI[id];if(!m)return '';const L=[];m.rc.forEach(k=>{if(k==='S')L.push('น้ำเชื่อมตามความหวาน');else L.push(k+' '+sName(k,id,m.pw))});return nm(id)+' '+m.p+' บาท สูตร '+L.join(' ต่อด้วย ')};
 /* ---------- ระดับความชำนาญ ---------- */
 const done=()=>{try{const ST=STM();return ST&&ST.has()?(ST.get('cfn')|0):0}catch(e){return 0}};
 const lvOf=n=>{let l=0;for(let i=0;i<LV.length;i++)if(n>=LV[i])l=i;return l};
 const lvTxt=()=>{const n=done(),l=lvOf(n);return 'ความชำนาญบาริสต้าระดับ '+(l+1)+' '+LVN[l]+(LVB[l]?' โบนัสร้อยละ '+LVB[l]:'')+(l<LV.length-1?' เสิร์ฟสำเร็จอีก '+(LV[l+1]-n)+' แก้วขึ้นระดับถัดไป':' ระดับสูงสุดแล้ว')};
 /* ---------- ลูกค้าเป็นผู้เล่น: สั่งเครื่องดื่มที่เคาน์เตอร์ ---------- */
 const npcSeq=(id,sw)=>{const o=[];let pv=0;expand(id,sw).forEach(k=>{if(k===pv)return;pv=k;const s=sSnd(k,id);o.push([s[0],s[1]])});return o};/* พนักงานชง: ขั้นที่ซ้ำติดกัน (ช็อตคู่ สตีมสองรอบ น้ำเชื่อมหลายครั้ง) เล่นเสียงครั้งเดียว */
 const npcMake=(id,sw,t0)=>{let t=t0>0?t0:0;npcSeq(id,sw).forEach(a=>{fxi(a[0],a[1],t);t+=dur(a[0],a[1])+.15});return t};
 const buy=(id,sw)=>{try{const m=MI[id],ST=STM(),E=EC();sw=sw|0;if(!m||!ST||!ST.has()||!E||sw<0||sw>3)return false;
   if(B.on){tell('คุณกำลังทำกะบาริสต้าอยู่ สั่งเครื่องดื่มเองไม่ได้ เลิกกะก่อน กด G ดูงาน',1);return false}
   if(!inCafe()||!atOrd()){tell('ต้องยืนที่เคาน์เตอร์สั่งเครื่องดื่มใน'+cfN()+'ก่อน',1);return false}
   const now=Date.now();if(now<CF.mkT){tell('พนักงานกำลังชงแก้วก่อนหน้าให้คุณอยู่ รอสักครู่แล้วค่อยสั่งแก้วถัดไป',1);return false}
   const bg=ST.get('bag')||{},have=bg[id]|0,mx=ST.MWI&&ST.MWI[id]?ST.MWI[id].mx:5;
   if(have+1>mx){tell('คุณถือ'+nm(id)+'ได้ไม่เกิน '+mx+' แก้ว ในกระเป๋ามีอยู่แล้ว '+have+' แก้ว ดื่มก่อนแล้วค่อยสั่งเพิ่ม กด I เลือกแก้วในกระเป๋า',1);return false}
   if(!(id in bg)&&Object.keys(bg).length>=KMAX){tell('กระเป๋าของคุณใส่ของได้ไม่เกิน '+KMAX+' ชนิด ตอนนี้ครบแล้ว กินหรือใช้ของเดิมให้หมดสักชนิดก่อน',1);return false}
   const cash=E.cash();if(cash===null||cash<m.p){tell('เงินสดไม่พอ '+nm(id)+' ราคา '+m.p+' บาท คุณมี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(m.p-(cash||0))+' บาท ไปทำงานหาเงินก่อน กด G ดูงาน',1);return false}
   const ok=ST.tx(d=>{if(!(d.cash>=m.p))return false;d.cash-=m.p;d.bag[id]=(d.bag[id]|0)+1;d.cfb=Math.min(1e9,(d.cfb|0)+1)},true);
   if(!ok){tell('สั่งไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   CF.buy++;CF.spent+=m.p;let t=0;try{const A9=AUS();t=A9&&A9.cash?A9.cash(m.p,0):0}catch(e){}act('mwcfsh');
   const end=npcMake(id,sw,t+.3);CF.mkT=now+Math.round(end*1000)+400;CF.ready={id,sw,t:CF.mkT};
   tell('คุณสั่ง'+nm(id)+' '+SW[sw]+' จ่ายเงินสด '+m.p+' บาท พนักงานกล่าวว่า ขอบคุณค่ะ รอสักครู่นะคะ แล้วลงมือชงให้ทีละขั้น',1);return true}catch(e){bad('สั่งเครื่องดื่ม',e);return false}};
 const readyTick=now=>{const r=CF.ready;if(!r||now<r.t)return;CF.ready=null;CF.mkT=0;if(!MW.inMw)return;if(inCafe())try{const GD=MW.sys.goods;if(GD&&GD.isnd)GD.isnd(r.id,'g',0)}catch(e){}/* รอบ 252: รับแก้วจากพนักงาน */tell('พนักงานยื่นแก้วให้ ได้แล้วค่ะ '+nm(r.id)+' '+SW[r.sw]+(inCafe()?'':' คุณเดินออกมาแล้ว พนักงานฝากแก้วไว้ให้ในกระเป๋าตั้งแต่จ่ายเงิน')+' กด I เลือกแล้วดื่มได้')};
 const priceList=()=>KAT.map((k,i)=>k+' '+MN.filter(r=>r[4]===i).map(r=>nm(r[0])+' '+r[1]+' บาท').join(' ')).join(' ')+' ทุกเมนูเลือกความหวานได้ ไม่หวาน หวานน้อย หวานปกติ หรือหวานมาก';
 const HOWO='ยืนที่เคาน์เตอร์สั่งเครื่องดื่ม กด Enter เลือกหมวด เลือกเมนู แล้วเลือกความหวาน จ่ายเงินสด พนักงานชงให้ทีละขั้น ได้ยินเสียงเครื่องบด เครื่องชงกาแฟ สตีมนม และเครื่องปั่น แก้วเข้ากระเป๋าตั้งแต่จ่ายเงิน กด I เลือกแล้วดื่มได้';
 function ordM(){try{if(B.on)return tell('คุณกำลังทำกะบาริสต้าอยู่ สั่งเครื่องดื่มเองไม่ได้ เลิกกะก่อน กด G ดูงาน',1);
   const it=KAT.map((k,i)=>({t:k+' '+MN.filter(r=>r[4]===i).length+' เมนู',k:i})).concat([{t:'ฟังเมนูและราคาทั้งร้าน',a:'pl'},{t:'ฟังวิธีสั่ง '+HOWO,a:'i'},{t:'ฟังที่มาของราคา',a:'src'},{t:'ปิดเมนู',a:'x'}]);
   menu('เคาน์เตอร์สั่งเครื่องดื่ม '+cfN(),it,{mw:'cford',ent:x=>{if(!x)return;if(x.a==='pl')return tell(priceList(),1);if(x.a==='i')return tell(HOWO,1);if(x.a==='src')return tell(PSRC21,1);if(x.a==='x'){shut();return tell('ปิดเมนู',1)}katM(x.k)}})}catch(e){bad('เมนูเคาน์เตอร์',e)}}
 const katM=k=>{try{const L=MN.filter(r=>r[4]===k);if(!L.length)return;
   menu(KAT[k],L.map(r=>({t:nm(r[0])+' '+r[1]+' บาท',id:r[0]})).concat([{t:'กลับ',a:'back'}]),{mw:'cfkat',ent:x=>{if(!x)return;if(x.a==='back')return ordM();swM(x.id)}})}catch(e){bad('เมนูหมวด',e)}};
 const swM=id=>{try{const m=MI[id];if(!m)return;
   menu(nm(id)+' '+m.p+' บาท เลือกความหวาน',SW.map((s,i)=>({t:s,sw:i})).concat([{t:'กลับ',a:'back'}]),{mw:'cfsw',ent:x=>{if(!x)return;if(x.a==='back')return katM(m.k);shut();buy(id,x.sw)}})}catch(e){bad('เมนูความหวาน',e)}};
 /* ---------- งานบาริสต้า ---------- */
 const WHO=[['นักศึกษาสาว','ค่ะ'],['นักศึกษาหนุ่ม','ครับ'],['พนักงานออฟฟิศสาว','ค่ะ'],['พนักงานออฟฟิศหนุ่ม','ครับ'],['คุณป้าข้างบ้าน','จ้ะ'],['คุณลุงวัยเกษียณ','ครับ'],['ไรเดอร์ส่งอาหาร','ครับ'],
  ['ช่างซ่อมแอร์','ครับ'],['คุณแม่ลูกอ่อน','ค่ะ'],['พยาบาลเลิกกะดึก','ค่ะ'],['โปรแกรมเมอร์ที่ทำงานที่บ้าน','ครับ'],['แม่ค้าตลาดเช้า','จ้ะ']];
 const SAYF=[(d,s,e)=>'ขอ'+d+' '+s+' แก้วหนึ่ง'+e,(d,s,e)=>'เอา'+d+' '+s+' ที่หนึ่ง'+e,(d,s,e)=>d+' '+s+' หนึ่งแก้ว'+e];
 const SWW={am:[45,35,15,5],es:[35,40,20,5]},SWD=[10,40,40,10];
 const wpick=W=>{let r=Math.random()*W.reduce((a,b)=>a+b,0);for(let i=0;i<W.length;i++){if((r-=W[i])<0)return i}return W.length-1};
 const opts=(d,sw)=>{const o=[[d,sw]],has=(a,b)=>o.some(q=>q[0]===a&&q[1]===b),put=(a,b)=>{if(o.length<4&&MI[a]&&b>=0&&b<=3&&!has(a,b))o.push([a,b])};
   put(d,sw===0?1:sw===3?2:(Math.random()<.5?sw-1:sw+1));/* แก้วเดียวกัน ความหวานใกล้กัน */
   shuf(MN.filter(r=>r[5]===MI[d].f&&r[0]!==d)).forEach(r=>put(r[0],sw));/* ตระกูลเดียวกัน ต่างชนิดแก้ว */
   if(MI[d].f==='es')put('cila',sw);
   let g=0;while(o.length<4&&g++<60){const r=MN[ri(0,MN.length-1)];put(r[0],r[2]===MI[d].t?sw:ri(0,3))}
   return shuf(o)};
 const mkCust=now=>{const i=wpick(MN.map(r=>r[7])),r=MN[i],sw=wpick(SWW[r[5]]||SWD),w=WHO[ri(0,WHO.length-1)];B.sid++;
   return {id:B.sid,w,d:r[0],sw,t:SAYF[ri(0,SAYF.length-1)](nm(r[0]),SW[sw],w[1]),t0:now,warn:0,st:'w',nd:'',nsw:0,op:opts(r[0],sw),c:null}};
 const nW=()=>B.q.filter(c=>c.st==='w').length,nO=()=>B.q.filter(c=>c.st==='o'&&!(c.c&&c.c.done)).length,nR=()=>B.q.filter(c=>c.c&&c.c.done).length;
 const stars=c=>Math.max(1,5-(c.c?c.c.mis:0)-(c.warn?1:0));
 const progTxt=c=>!c.c?'ยังไม่ได้เริ่มชง':c.c.done?'เสร็จแล้ว พร้อมเสิร์ฟ':'ทำไปแล้ว '+c.c.p+' จาก '+c.c.seq.length+' ขั้น';
 const waitS=c=>Math.max(0,Math.round((Date.now()-c.t0)/1000));
 const shortTxt=()=>'รอสั่ง '+nW()+' คน กำลังชง '+nO()+' แก้ว พร้อมเสิร์ฟ '+nR()+' แก้ว เสิร์ฟแล้ว '+B.served+' แก้ว ได้เงิน '+B.got+' บาท พลาด '+B.miss+' ครั้ง';
 const detTxt=()=>{if(!B.q.length)return 'ยังไม่มีลูกค้าในร้าน '+shortTxt();return B.q.map((c,i)=>'ลูกค้าคนที่ '+(i+1)+' '+c.w[0]+' รอมาแล้ว '+waitS(c)+' วินาที '+(c.st==='w'?'ยังไม่ได้สั่ง':'จดว่า '+nm(c.nd)+' '+SW[c.nsw]+' '+progTxt(c))+(c.warn?' เริ่มรอนาน':'')).join(' ')+' '+shortTxt()};
 const HOWB='ยืนหลังเคาน์เตอร์บาร์ กด Enter หรือ G เปิดเมนูงาน ลูกค้าเข้าร้านได้ยินเสียงกระดิ่ง เลือก 1 รับออเดอร์ ฟังที่ลูกค้าพูดแล้วเลือกให้ตรง จดผิดลูกค้าไม่รับ จดแล้วเกมเปิดเมนูชงให้ เลือกขั้นตามสูตรทีละขั้น '
  +'1 บดเมล็ดกาแฟ 2 สกัดช็อตเอสเปรสโซ 3 สตีมนม 4 ตักน้ำแข็ง 5 ใส่ผงชาไทย ชาเขียวมัทฉะ หรือโกโก้ 6 เติมน้ำ 7 เทนมสด 8 กดน้ำเชื่อม 9 ปั่น 10 ปิดฝา ความหวานคือจำนวนครั้งที่กดน้ำเชื่อม ไม่หวาน 0 หวานน้อย 1 หวานปกติ 2 หวานมาก 3 '
  +'ผิดขั้นดาวลด ผิด 3 ครั้งแก้วเสีย ชงเสร็จแล้วเลือกแก้วเสิร์ฟ ได้ค่าแรงแก้วละ '+WAGE+' บาท ทิปตามดาว ลูกค้ารอเกิน 3 นาทีเดินออก พลาดครบ 3 ครั้งต้องพักกะ เดินออกจากร้านหรือเลือกเลิกกะเพื่อจบกะ';
 const canStart=()=>{if(!MW.inMw)return 'x';try{const C9=CRS();if(C9&&C9.on&&C9.on())return BUSY;const J9=JB();if(J9&&J9.J&&J9.J.k)return BUSY;const why=J9&&J9.canWork?J9.canWork():'';if(why)return why}catch(e){}
   if(!atBar())return 'ต้องยืนหลังเคาน์เตอร์บาร์ ที่ทำงานบาริสต้าก่อนจึงเริ่มกะได้ ทางเข้าหลังเคาน์เตอร์อยู่ด้านเหนือสุดของเคาน์เตอร์';return ''};
 const BUSY='คุณมีงานค้างอยู่ กด G ดูงาน ทำให้เสร็จหรือเลิกก่อนจึงรับงานใหม่ได้';
 const shiftStart=()=>{try{if(B.on)return jobMenu();const why=canStart();if(why){if(why!=='x')tell(why,1);return false}const now=Date.now();
   Object.assign(B,{on:1,t0:now,last:now,q:[],served:0,got:0,tip:0,miss:0,ruin:0,streak:0,next:now+rnd(4000,8000),lock:0,lockN:''});B.n++;CF.mkT=0;CF.ready=null;
   tell('คุณคาดผ้ากันเปื้อน เริ่มกะบาริสต้าที่ร้านกาแฟรื่นรมย์ ค่าแรงแก้วละ '+WAGE+' บาท บวกทิปตามดาว ลูกค้าเข้าร้านจะได้ยินเสียงกระดิ่งประตู กด Enter ที่นี่หรือกด G เปิดเมนูงาน '+lvTxt(),1);return true}catch(e){bad('เริ่มกะ',e);return false}};
 const shiftEnd=(why,quiet)=>{try{if(!B.on)return;const min=Math.floor((Date.now()-B.t0)/60000),left=B.q.length;B.on=0;B.q=[];B.lock=0;B.lockN='';closeM();
   if(!quiet)tell((why?why+' ':'')+'เลิกกะบาริสต้า ทำงาน '+min+' นาที เสิร์ฟ '+B.served+' แก้ว ได้ค่าแรงและทิปรวม '+B.got+' บาท'+(B.ruin?' แก้วเสีย '+B.ruin+' แก้ว':'')+(left?' ลูกค้าที่ยังอยู่ '+left+' คน พนักงานอีกคนรับช่วงต่อ':'')+' '+cashNow()+' '+lvTxt())}catch(e){bad('เลิกกะ',e)}};
 const gap=()=>{const g=GAP[tod()]||GAP.day;return rnd(g[0],g[1])};
 const leaveQ=c=>{const i=B.q.indexOf(c);if(i>=0)B.q.splice(i,1)};
 const barTick=now=>{if(!B.on)return;if(!inCafe())return shiftEnd('คุณเดินออกจากร้าน');if(now-B.last>IDLE)return shiftEnd('คุณไม่ได้ทำงานต่อนานเกิน 5 นาที ผู้จัดการร้านให้เลิกกะ');
   if(B.lock&&now>=B.lock){B.lock=0;B.lockN=''}
   if(now>=B.next){B.next=now+gap();if(B.q.length<QMAX){const c=mkCust(now);B.q.push(c);try{const W0=Wd(),C9=CA();fxAt('mwcfbell',W0.X0+C9.door[0]+1,W0.Y0+C9.door[1],30,.5)}catch(e){}
     if(!(cfMenu()&&mn.mw==='cfstep'))tell('กระดิ่งประตูดัง '+c.w[0]+'เดินเข้าร้านมายืนรอที่เคาน์เตอร์ รอสั่ง '+nW()+' คน')}}
   for(const c of B.q.slice()){const w=now-c.t0;if(w>PAT){leaveQ(c);B.miss++;B.streak=0;try{const W0=Wd(),C9=CA();fxAt('mwcfbell',W0.X0+C9.door[0]+1,W0.Y0+C9.door[1],30,.45)}catch(e){}
     if(B.miss>=SMISS)return shiftEnd(c.w[0]+'รอนานเกินไป เดินออกจากร้าน พลาดครบ 3 ครั้งแล้ว ผู้จัดการร้านให้คุณพักกะ');tell(c.w[0]+'รอนานเกินไป เดินออกจากร้าน พลาดได้อีก '+(SMISS-B.miss)+' ครั้ง');continue}
    if(!c.warn&&w>PAT*WARN){c.warn=1;tell(c.w[0]+'เริ่มรอนาน '+(c.st==='w'?'ยังไม่ได้สั่ง':'รอ'+nm(c.nd))+' แก้วนี้ดาวลดหนึ่งดวง')}}};
 /* เมนูงาน เลขของรายการตายตัว (1 รับออเดอร์ 2 ชง 3 เสิร์ฟ 4 สถานะสั้น 5 สถานะละเอียด 6 สูตร 7 วิธีทำงาน 8 เลิกกะ) */
 const jobMenu=()=>{try{if(!B.on)return postM();B.last=Date.now();
   const it=[{t:'1 รับออเดอร์ '+(nW()?'รอสั่ง '+nW()+' คน':'ยังไม่มีลูกค้ารอสั่ง'),a:'take',cx:'mwcfod'},{t:'2 ชงเครื่องดื่ม '+(nO()?'จดออเดอร์แล้ว '+nO()+' แก้ว':'ยังไม่มีออเดอร์ที่ต้องชง'),a:'make'},
    {t:'3 เสิร์ฟ '+(nR()?'พร้อมเสิร์ฟ '+nR()+' แก้ว':'ยังไม่มีแก้วที่พร้อมเสิร์ฟ'),a:'serve',cx:'mwcfsv'},{t:'4 สถานะสั้น '+shortTxt(),a:'st'},{t:'5 สถานะละเอียด',a:'det'},{t:'6 สูตรเครื่องดื่มทั้งร้าน',a:'book'},{t:'7 วิธีทำงาน',a:'how'},{t:'8 เลิกกะ',a:'end'}];
   menu('งานบาริสต้า ร้านกาแฟรื่นรมย์',it,{mw:'cfjob',ent:x=>{if(!x)return;if(!B.on){shut();return tell('กะจบไปแล้ว',1)}B.last=Date.now();
    if(x.a==='st')return tell(shortTxt(),1);if(x.a==='det')return tell(detTxt(),1);if(x.a==='how')return tell(HOWB,1);if(x.a==='book')return bookM();
    if(x.a==='end'){shut();return shiftEnd('')}if(!atBar())return tell('ต้องอยู่หลังเคาน์เตอร์บาร์จึงทำงานได้ '+lab(),1);if(x.a==='take')return takeM();if(x.a==='make')return makeM();if(x.a==='serve')return serveM(0)}});return true}catch(e){bad('เมนูงาน',e);return false}};
 const lab=()=>{const C9=CA();return C9?'ที่ทำงานบาริสต้าอยู่ทาง'+dirTxt(C9.job[0],C9.job[1]):''};
 const bookM=()=>{try{menu('สูตรเครื่องดื่มทั้งร้าน '+MN.length+' เมนู',MN.map(r=>({t:bookTxt(r[0])})).concat([{t:'ความหวานคือจำนวนครั้งที่กดน้ำเชื่อม ไม่หวาน 0 ครั้ง หวานน้อย 1 ครั้ง หวานปกติ 2 ครั้ง หวานมาก 3 ครั้ง'},{t:'กลับ',a:'back'}]),
   {mw:'cfbook',ent:x=>{if(!x)return;if(x.a==='back')return B.on?jobMenu():postM();tell(x.t,1)}})}catch(e){bad('สูตรเครื่องดื่ม',e)}};
 const takeM=()=>{try{const c=B.q.find(x=>x.st==='w');if(!c)return tell('ยังไม่มีลูกค้ารอสั่ง '+shortTxt(),1);
   const it=[{t:c.w[0]+'พูดว่า '+c.t,a:'re'}].concat(c.op.map(o=>({t:nm(o[0])+' '+SW[o[1]],o})),[{t:'ยังไม่จด ปิดเมนู',a:'x'}]);
   menu('รับออเดอร์',it,{mw:'cftake',ent:x=>{if(!x)return;if(x.a==='re')return tell(c.w[0]+'พูดว่า '+c.t,1);shut();if(x.a==='x')return tell('ปิดเมนู '+c.w[0]+'ยังรอสั่งอยู่',1);note(c,x.o)}})}catch(e){bad('รับออเดอร์',e)}};
 const note=(c,o)=>{try{if(!B.on||!B.q.includes(c)||c.st!=='w'||!o||!MI[o[0]])return tell('ลูกค้าคนนี้ไม่อยู่แล้ว',1);B.last=Date.now();
   c.st='o';c.nd=o[0];c.nsw=o[1]|0;c.c={p:0,seq:expand(c.nd,c.nsw),mis:0,done:0,pump:0};fx('mwpen');act('mwjpen');stepM(c,'จดออเดอร์บนแก้วแล้ว ')}catch(e){bad('จดออเดอร์',e)}};
 const makeM=()=>{try{const L=B.q.filter(c=>c.st==='o'&&c.c&&!c.c.done);if(!L.length)return tell('ยังไม่มีออเดอร์ที่ต้องชง '+(nW()?'รับออเดอร์ก่อน':shortTxt()),1);if(L.length===1)return stepM(L[0],'');
   menu('เลือกแก้วที่จะชง',L.map(c=>({t:nm(c.nd)+' '+SW[c.nsw]+' ของ'+c.w[0]+' '+progTxt(c),c})).concat([{t:'ปิดเมนู',a:'x'}]),{mw:'cfmk',ent:x=>{if(!x)return;shut();if(x.a==='x')return tell('ปิดเมนู',1);if(B.q.includes(x.c))stepM(x.c,'');else tell('ลูกค้าคนนี้ไม่อยู่แล้ว',1)}})}catch(e){bad('เลือกแก้วที่จะชง',e)}};
 /* เมนูชงทีละขั้น: ขั้น 1 ถึง 10 เลขตายตัว ขั้น 5 มี 3 แบบตามชนิดผง เมนูเปิดค้างไว้ระหว่างชง กดขั้นต่อไปได้เมื่อเสียงของขั้นก่อนจบ */
 const stepItems=c=>{const it=[];for(let k=1;k<=10;k++){if(k===5)['th','gt','co'].forEach(p=>it.push({t:'5 '+sName(5,c.nd,p),k,pw:p}));else it.push({t:k+' '+sName(k,c.nd,''),k})}
   return it.concat([{t:'ฟังสูตรของแก้วนี้และขั้นที่ทำแล้ว',a:'rc'},{t:'เทแก้วนี้ทิ้ง เริ่มชงใหม่',a:'dump'},{t:'กลับเมนูงาน พักแก้วนี้ไว้ก่อน',a:'back'}])};
 const stepM=(c,pre)=>{try{if(!c.c)c.c={p:0,seq:expand(c.nd,c.nsw),mis:0,done:0,pump:0};
   menu((pre||'')+'ชง'+nm(c.nd)+' '+SW[c.nsw]+' ของ'+c.w[0],stepItems(c),{mw:'cfstep',cid:c.id,ent:x=>{if(!x)return;
    if(x.a==='rc')return tell(recTxt(c.nd,c.nsw)+' ทำแล้ว '+(c.c?c.c.p:0)+' จาก '+(c.c?c.c.seq.length:0)+' ขั้น',1);if(x.a==='back'){shut();return jobMenu()}if(x.a==='dump')return dump(c);doStep(c,x.k,x.pw)}})}catch(e){bad('เมนูชง',e)}};
 const dump=c=>{try{const now=Date.now();if(!B.on||!B.q.includes(c)||!c.c){shut();return tell('แก้วนี้ไม่มีแล้ว',1)}if(now<B.lock)return tell('กำลัง'+B.lockN+' รอเสียงจบก่อน',1);if(!c.c.p)return tell('แก้วยังว่างอยู่ ยังไม่ต้องเททิ้ง',1);
   B.last=now;fxi('mwsink',1);act('mwcfsk');B.lock=now+Math.max(600,Math.round(dur('mwsink',1)*1000)-200);B.lockN='เททิ้ง';c.c={p:0,seq:expand(c.nd,c.nsw),mis:0,done:0,pump:0};B.ruin++;tell('คุณเทแก้วนี้ทิ้งลงซิงก์ เริ่มชงใหม่ได้ตั้งแต่ขั้นแรก',1)}catch(e){bad('เททิ้ง',e)}};
 const doStep=(c,k,pw)=>{try{const now=Date.now();if(!B.on||!B.q.includes(c)||!c.c||c.c.done){shut();return tell('แก้วนี้ไม่มีแล้ว',1)}if(!atBar())return tell('ต้องอยู่หลังเคาน์เตอร์บาร์จึงชงได้ '+lab(),1);
   if(now<B.lock)return tell('กำลัง'+B.lockN+' รอเสียงจบก่อน',1);if(!(k>=1&&k<=10))return;B.last=now;const cp=c.c,exp=cp.seq[cp.p];
   if(k!==exp||(k===5&&pw!==MI[c.nd].pw)){cp.mis++;const why=k===5&&exp===5?'ใส่ผงผิดชนิด ยังไม่ได้ใส่ลงแก้ว':exp===8?'ยังกดน้ำเชื่อมไม่ครบตามความหวานที่จด':k===8?'ขั้นนี้ไม่ต้องกดน้ำเชื่อมแล้ว':'ขั้นนี้ยังไม่ใช่ ยังไม่ได้ทำ';
    if(cp.mis>=3){fxi('mwsink',1);act('mwcfsk');B.lock=now+Math.max(600,Math.round(dur('mwsink',1)*1000)-200);B.lockN='เททิ้ง';c.c={p:0,seq:expand(c.nd,c.nsw),mis:0,done:0,pump:0};B.ruin++;return tell(why+' ผิดครบ 3 ครั้ง แก้วนี้เสีย เททิ้งลงซิงก์แล้ว เริ่มชงใหม่ได้ตั้งแต่ขั้นแรก',1)}
    return tell(why+' ผิดครั้งที่ '+cp.mis+' จาก 3 ดาวของแก้วนี้ลดลง',1)}
   const s=sSnd(k,c.nd),d=dur(s[0],s[1]);fxi(s[0],s[1],0);act(s[2]);B.lock=now+Math.max(600,Math.round(d*1000)-200);B.lockN=sName(k,c.nd,pw);cp.p++;if(k===8)cp.pump++;
   if(cp.p>=cp.seq.length){cp.done=1;shut();return serveM(c)}
   tell(sName(k,c.nd,pw)+(k===8?' ครั้งที่ '+cp.pump:''),1)}catch(e){bad('ชงทีละขั้น',e)}};
 const serveM=first=>{try{let L=B.q.filter(c=>c.c&&c.c.done);if(!L.length)return tell('ยังไม่มีแก้วที่พร้อมเสิร์ฟ '+shortTxt(),1);if(first&&L.includes(first))L=[first].concat(L.filter(c=>c!==first));
   menu((first?sName(10,first.nd,'')+' '+nm(first.nd)+' เสร็จแล้ว ':'')+'เลือกแก้วที่จะเสิร์ฟ',L.map(c=>({t:nm(c.nd)+' '+SW[c.nsw]+' ให้'+c.w[0]+' '+stars(c)+' ดาว',c})).concat([{t:'ยังไม่เสิร์ฟ ปิดเมนู',a:'x'}]),
    {mw:'cfsv',ent:x=>{if(!x)return;shut();if(x.a==='x')return tell('ปิดเมนู แก้วรอเสิร์ฟอยู่บนเคาน์เตอร์',1);serve(x.c)}})}catch(e){bad('เมนูเสิร์ฟ',e)}};
 const serve=c=>{try{const now=Date.now();if(!B.on||!c||!B.q.includes(c)||!c.c||!c.c.done)return tell('แก้วนี้ไม่มีแล้ว',1);if(!atBar())return tell('ต้องอยู่หลังเคาน์เตอร์บาร์จึงเสิร์ฟได้ '+lab(),1);
   const dl=B.lock>now?(B.lock-now)/1000+.25:0;/* เสียงฝาแก้วของขั้นสุดท้ายยังไม่จบ: เสิร์ฟได้ทันที เสียงวางแก้วและเสียงเงินดังต่อจากเสียงฝาแก้ว ไม่ทับกัน */B.last=now;leaveQ(c);
   if(c.nd!==c.d||c.nsw!==c.sw){B.miss++;B.streak=0;fxi('mwsink',1,dl);act('mwcfsk');const t=c.w[0]+'บอกว่า ไม่ได้สั่ง'+nm(c.nd)+' '+SW[c.nsw]+' ที่สั่งคือ'+nm(c.d)+' '+SW[c.sw]+' ลูกค้าไม่รับ ไม่จ่ายเงิน แล้วเดินออกจากร้าน';
    if(B.miss>=SMISS)return shiftEnd(t+' พลาดครบ 3 ครั้งแล้ว ผู้จัดการร้านให้คุณพักกะ');return tell(t+' พลาดได้อีก '+(SMISS-B.miss)+' ครั้ง',1)}
   const st=stars(c),m=MI[c.d],ST=STM();let tip=TIPS[st],xtra=0;if(st===5){B.streak++;if(B.streak>=3){xtra=STREAKB;B.streak=0}}else B.streak=0;
   const base=WAGE+tip+xtra,lb=LVB[lvOf(done())],bon=Math.floor(base*lb/100),amt=base+bon;
   const ok=!!ST&&ST.has()&&ST.tx(d=>{d.cash=Math.min(1e12,d.cash+amt);d.earn=Math.min(1e12,d.earn+amt);d.cfn=Math.min(1e9,(d.cfn|0)+1)},true);
   fx('mwput',dl);let t=dl+.6;try{const A9=AUS();t+=A9&&A9.cash?A9.cash(m.p,t):0}catch(e){}if(tip+xtra>0)fx('mwcoin',t+.2);act('mwcfsv');try{const L9=LF();if(L9)L9.add({hun:0,thi:-2,ene:-2})}catch(e){}
   if(ok){B.served++;B.got+=amt;B.tip+=tip+xtra}else MW.er('cafe','จ่ายค่าแรงบาริสต้าไม่สำเร็จ '+amt);
   tell('เสิร์ฟ'+nm(c.d)+' '+SW[c.sw]+' ให้'+c.w[0]+' ได้ '+st+' ดาว ลูกค้าจ่ายค่าเครื่องดื่ม '+m.p+' บาทเข้าร้าน '+(ok?'คุณได้ค่าแรง '+WAGE+' บาท'+(tip?' ทิป '+tip+' บาท':' ไม่มีทิป')+(xtra?' เสิร์ฟ 5 ดาวติดกัน 3 แก้ว ลูกค้าชมว่ากาแฟอร่อย ทิปเพิ่ม '+xtra+' บาท':'')+(bon?' โบนัสความชำนาญ '+bon+' บาท':''):'แต่บันทึกค่าแรงไม่สำเร็จ')
    +' กะนี้เสิร์ฟแล้ว '+B.served+' แก้ว ได้รวม '+B.got+' บาท'+(nW()?' รอสั่งอีก '+nW()+' คน':''),1);return ok}catch(e){bad('เสิร์ฟ',e);return false}};
 function postM(){try{if(B.on)return jobMenu();const C9=CRS(),J9=JB();if((C9&&C9.on&&C9.on())||(J9&&J9.J&&J9.J.k))return tell(BUSY,1);
   menu('ที่ทำงานบาริสต้า ร้านกาแฟรื่นรมย์',[{t:'เริ่มกะบาริสต้า ค่าแรงแก้วละ '+WAGE+' บาท บวกทิปตามดาว '+lvTxt(),a:'go'},{t:'ฟังวิธีทำงาน '+HOWB,a:'i'},{t:'ฟังสูตรเครื่องดื่มทั้งร้าน',a:'book'},{t:'ปิดเมนู',a:'x'}],
    {mw:'cfpost',ent:x=>{if(!x)return;if(x.a==='i')return tell(HOWB,1);if(x.a==='book')return bookM();shut();if(x.a==='go')shiftStart();else tell('ปิดเมนู',1)}});return true}catch(e){bad('ที่ทำงานบาริสต้า',e);return false}}
 /* ปุ่มตามสถานการณ์ในเมนูโทรศัพท์ (ระบบร่างคนธรรมดาเรียก) ปุ่มขึ้นเองตอนมีลูกค้ารอสั่งหรือมีแก้วพร้อมเสิร์ฟ */
 const ctx=add=>{try{if(!MW.inMw)return;if(B.on){if(nW())add('รับออเดอร์ รอสั่ง '+nW()+' คน',()=>{if(!atBar())return tell('ต้องอยู่หลังเคาน์เตอร์บาร์จึงทำงานได้ '+lab(),1);takeM()},'mwcfod',1);
    if(nR())add('เสิร์ฟ พร้อมเสิร์ฟ '+nR()+' แก้ว',()=>{if(!atBar())return tell('ต้องอยู่หลังเคาน์เตอร์บาร์จึงเสิร์ฟได้ '+lab(),1);serveM(0)},'mwcfsv',1);return}}catch(e){bad('ปุ่มตามสถานการณ์',e)}};
 const sndNeed=()=>[];/* ระบบเสียงถอดรหัสชุดของร้านกาแฟตามที่อยู่เอง (กลุ่ม cf ใน CTX9) */
 /* ---------- ประตูร้าน: กระดิ่งดังตอนผลักประตูเข้าออก (คนรอบตัวได้ยินด้วยรหัส mwcfbe) ---------- */
 const doorTick=now=>{const s=inCafe();if(s===!!CF.in)return;CF.in=s?1:0;if(!MW.inMw)return;const W0=Wd(),C9=CA();if(!W0||!C9)return;const o9=cfO(),n9=cfN();fxAt('mwcfbell',o9[0]+C9.door[0]+1,o9[1]+C9.door[1],30,.6);act('mwcfbe');
   if(s){CF.ent++;const first=!CF.greet;CF.greet=1;tell('คุณผลักประตูกระจกเข้ามาใน'+n9+' กระดิ่งที่ประตูดัง '+(first?'ได้กลิ่นกาแฟคั่วหอม ได้ยินเสียงลูกค้าคุยกันเบาๆ พนักงานหลังเคาน์เตอร์บาร์กล่าวว่า สวัสดีค่ะ ยินดีต้อนรับค่ะ เคาน์เตอร์สั่งเครื่องดื่มอยู่ทาง'+dirTxt(C9.ord[0],C9.ord[1])+' กด Tab เลือกสิ่งในร้าน':'พนักงานกล่าวว่า สวัสดีค่ะ'))}
   else tell('คุณผลักประตูกระจกออกจาก'+n9+' กระดิ่งที่ประตูดัง')};
 const HND={mwcfo:ordM,mwcfj:postM};
 const DO={mwcfo:'สั่งเครื่องดื่มที่ร้านกาแฟ',mwcfj:'เริ่มกะบาริสต้า หรือเปิดเมนูงานบาริสต้า'};
 const put=()=>MW.npcPut(HND,DO);
 /* ---------- ข่าว F5 และคู่มือ U ของรอบ 221 ---------- */
 const H21='รอบ 221: ร้านกาแฟรื่นรมย์ สั่งเครื่องดื่ม '+MN.length+' เมนู และงานบาริสต้าแบบเกมร้านกาแฟ';
 const NB21=['ร้านกาแฟรื่นรมย์เปิดแล้ว อยู่ฝั่งใต้ของถนนเลียบเมือง ทางตะวันออกของร้านสะดวกซื้อรื่นรมย์ เปิด 24 ชั่วโมง กด M เลือก ประตูทางเข้าร้านกาแฟรื่นรมย์ เดินผ่านประตูกระจกเข้าไปจะได้ยินเสียงกระดิ่ง ในร้านได้ยินบรรยากาศร้านกาแฟ ลูกค้าคุยกันเบาๆ เสียงข้างนอกเงียบลงเหมือนอยู่ในร้านสะดวกซื้อ',
  'สั่งเครื่องดื่ม เดินไปที่เคาน์เตอร์สั่งเครื่องดื่ม กด Enter เลือกหมวด เลือกเมนู แล้วเลือกความหวาน ไม่หวาน หวานน้อย หวานปกติ หรือหวานมาก จ่ายเงินสด พนักงานชงให้ ได้ยินเสียงเครื่องบด เครื่องชงกาแฟ สตีมนม และเครื่องปั่นจริง แก้วเข้ากระเป๋า กด V เพื่อดื่ม มี '+MN.length+' เมนู ราคา 40 ถึง 65 บาท',
  'งานบาริสต้าแบบเกมร้านกาแฟ เดินไปหลังเคาน์เตอร์บาร์ ทางเข้าอยู่ด้านเหนือสุดของเคาน์เตอร์ กด Enter เริ่มกะ ลูกค้าเข้าร้านมีเสียงกระดิ่ง กด Enter หรือ G เปิดเมนูงาน เลือก 1 รับออเดอร์ ฟังที่ลูกค้าพูด แล้วเลือกให้ตรงจาก 4 ตัวเลือกที่คล้ายกัน จดผิดลูกค้าไม่รับ',
  'ชงทีละขั้น เลขของขั้นไม่เปลี่ยน 1 บดเมล็ดกาแฟ 2 สกัดช็อตเอสเปรสโซ 3 สตีมนม 4 ตักน้ำแข็ง 5 ใส่ผงชาไทย ชาเขียวมัทฉะ หรือโกโก้ 6 เติมน้ำ 7 เทนมสด 8 กดน้ำเชื่อม 9 ปั่น 10 ปิดฝา ความหวานคือจำนวนครั้งที่กดน้ำเชื่อม ไม่หวาน 0 หวานน้อย 1 หวานปกติ 2 หวานมาก 3 ผิดขั้นดาวลด ผิด 3 ครั้งแก้วเสีย ฟังสูตรได้ในเมนูชง',
  'เสิร์ฟได้ค่าแรงแก้วละ '+WAGE+' บาท บวกทิปตามดาว 5 ดาวได้ทิป '+TIPS[5]+' บาท เสิร์ฟ 5 ดาวติดกัน 3 แก้วได้ทิปเพิ่ม '+STREAKB+' บาท ลูกค้ารอนานดาวลด รอเกิน 3 นาทีเดินออก พลาดครบ 3 ครั้งต้องพักกะ เดินออกจากร้านหรือเลือก 8 เลิกกะเพื่อจบกะ บนโทรศัพท์มีปุ่มรับออเดอร์และปุ่มเสิร์ฟขึ้นเองตอนมีลูกค้า',
  'เสียงของร้านกาแฟเป็นเสียงบันทึกจริงชุดใหม่ 14 ไฟล์ กระดิ่งประตู เครื่องบด เครื่องชงเอสเปรสโซ ก้านสตีมนม เครื่องปั่น ช้อนคน หัวปั๊มน้ำเชื่อม เทนม รินน้ำร้อน ฝาแก้ว เททิ้ง และบรรยากาศในร้าน หาเสียงร้านกาแฟที่บันทึกในไทยไม่พบ จึงใช้เสียงที่บันทึกต่างประเทศ',
  'ประกาศโดย รักษ์ขนม'];
 const old21=x=>{const m=/^r(2\d\d)$/.exec(String((x&&x.gd)||''));return !!m&&+m[1]<221};
 const nPut21=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r220'))return 0;/* รอข่าวรอบ 220 ลงก่อน ลำดับข่าวจะไม่สลับ */
   const mx=Math.max(0,...NEWS.map(n=>n&&n.gd!=='r221'&&Number.isFinite(n.id)&&(old21(n)||!/^r2\d\d$/.test(String(n.gd||'')))?n.id:0)),o=NEWS.find(n=>n&&n.gd==='r221');if(o){if(o.id<=mx&&NEWS.some(n=>old21(n)&&n.id>=o.id)){o.id=mx+1;return 1}return 0}
   NEWS.push({id:mx+1,d:'2026-12-12',c:[C_MAP,C_SYS],gd:'r221',h:H21,b:NB21.slice()});return 1}catch(e){bad('ข่าวรอบ 221',e)}return 0};
 const newsOk21=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r221');return !!n&&!NEWS.some(x=>x&&x!==n&&old21(x)&&x.id>=n.id)};
 const TT21='ร้านกาแฟรื่นรมย์ รอบ 221',GD21=NB21.slice(0,6).map(t=>t.replace('แก้วเข้ากระเป๋า กด V เพื่อดื่ม','แก้วเข้ากระเป๋า กด I เลือกแล้วดื่มได้'));/* รอบ 266: คู่มือบอกวิธีปัจจุบัน ข่าวรอบ 221 คงเดิม */
 const gOpen21=()=>{try{menu('คู่มือ '+TT21,GD21.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'cfguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}tell(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 221',e)}};
 const gPut21=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r221!==gOpen21){G0.r221=gOpen21;f++}}catch(e){}
  try{const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT21);if(!e){G.push([TT21,GD21.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD21.length||e[1].some((t,i)=>t!==GD21[i])){e[1]=GD21.slice();f++}}}catch(e){}return f};
 /* ---------- ข้อความทั้งหมด ข้อทดสอบตัวเอง การลงทะเบียน และตัวกัน ---------- */
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม|บัตร/;
 const ALLT=()=>{const L=[PSRC21,HOWO,HOWB,BUSY,H21,TT21,priceList(),'เคาน์เตอร์สั่งเครื่องดื่ม ร้านกาแฟรื่นรมย์','งานบาริสต้า ร้านกาแฟรื่นรมย์','ที่ทำงานบาริสต้า ร้านกาแฟรื่นรมย์','สูตรเครื่องดื่มทั้งร้าน '+MN.length+' เมนู'].concat(NB21,KAT,SW,LVN,Object.values(DO),Object.values(PWN),WHO.map(w=>w[0]));
   MN.forEach(r=>{L.push(bookTxt(r[0]),nm(r[0])+' '+r[1]+' บาท');SW.forEach((s,i)=>{L.push(recTxt(r[0],i));SAYF.forEach(f=>L.push(f(nm(r[0]),s,'ค่ะ')))})});for(let k=1;k<=10;k++)L.push(sName(k,'cham','co'),sName(k,'cila','th'));return L};
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  try{const ST=STM(),A9=AUS(),W0=Wd(),GD=GDS();
   T(MN.length===20&&Object.keys(MI).length===MN.length,'เมนูของร้านกาแฟไม่ใช่ 20 เมนู หรือรหัสซ้ำ');
   if(GD&&GD.CAT){T(MN.every(r=>!!GD.CAT[r[0]]&&/^(cfh|cfi)$/.test(GD.CAT[r[0]].sec)&&(r[2]==='h'?!!GD.CAT[r[0]].hotc:!!GD.CAT[r[0]].cup)),'เมนูของร้านกาแฟไม่ตรงกับเครื่องดื่มในตารางสินค้ากลาง (หมวดมุมกาแฟสด แก้วร้อนหรือแก้วเย็น)');
    T(MN.every(r=>Number.isInteger(r[1])&&r[1]>=GD.CAT[r[0]].p&&r[1]>=40&&r[1]<=90),'ราคาของร้านกาแฟต้องเป็นจำนวนเต็ม 40 ถึง 90 บาท และไม่ถูกกว่าราคามุมกาแฟสดของร้านสะดวกซื้อ')}
   if(ST&&ST.MWI)T(MN.every(r=>!!ST.MWI[r[0]]&&ST.MWI[r[0]].mx>=1),'เครื่องดื่มของร้านกาแฟไม่อยู่ในรายการของในกระเป๋า');
   T(MN.every(r=>Array.isArray(r[6])&&r[6].filter(k=>k==='S').length===1&&r[6][r[6].length-1]===10&&r[6].every(k=>k==='S'||(Number.isInteger(k)&&k>=1&&k<=10))&&r[6].indexOf(10)===r[6].length-1&&(r[3]?r[6].includes(5)&&!!PWN[r[3]]:!r[6].includes(5))&&/^[hif]$/.test(r[2])&&(r[2]==='f')===r[6].includes(9)&&(r[2]==='h'?!r[6].includes(4):r[6].includes(4))&&r[4]>=0&&r[4]<KAT.length&&r[7]>=1),'สูตรเครื่องดื่มผิดรูป (ความหวานหนึ่งจุด จบด้วยปิดฝา ผงตรงกับขั้น 5 ปั่นตรงกับเมนูปั่น น้ำแข็งเฉพาะแก้วเย็น)');
   {const sig={};MN.forEach(r=>{sig[r[6].join(',')+'|'+r[3]]=(sig[r[6].join(',')+'|'+r[3]]||0)+1});T(Object.values(sig).every(v=>v===1),'มีสองเมนูที่สูตรเหมือนกันทุกขั้น เล่นแยกไม่ได้')}
   T(MN.every(r=>[0,1,2,3].every(sw=>expand(r[0],sw).length===r[6].length-1+sw&&expand(r[0],sw).filter(k=>k===8).length===sw)),'ตัวกางสูตรตามความหวานผิด');
   T(MN.every(r=>[0,1,2,3].every(sw=>{const o=opts(r[0],sw);return o.length===4&&o.some(q=>q[0]===r[0]&&q[1]===sw)&&new Set(o.map(q=>q[0]+'|'+q[1])).size===4})),'ตัวเลือกตอนรับออเดอร์ไม่ครบ 4 หรือไม่มีคำตอบที่ถูก');
   T(TIPS.length===6&&TIPS.every((v,i)=>Number.isInteger(v)&&v>=0&&(i===0||v>=TIPS[i-1]))&&WAGE>0&&LV.length===4&&lvOf(0)===0&&lvOf(20)===1&&lvOf(150)===3,'ตารางค่าแรง ทิป หรือระดับความชำนาญผิด');
   if(A9&&A9.GRP9){T(['mwcfbell','mwgrind','mwshot','mwsteam','mwblend','mwstir','mwpump','mwmilk','mwhotw','mwlid','mwsink','mwcfamb','mwice','mwstraw','mwput','mwpen','mwcoin'].every(g=>!!A9.GRP9[g]),'ชุดเสียงของร้านกาแฟไม่ครบในตารางเสียง');
    T(['mwcfbe','mwcfgr','mwcfsh','mwcfst','mwcfbl','mwcfic','mwcfmi','mwcfhw','mwcfpu','mwcfsr','mwcfli','mwcfsw','mwcfsk','mwcfsv','mwjpen'].every(c=>!!A9.PLA9[c]),'รหัสเสียงให้คนรอบตัวของร้านกาแฟยังไม่ลงทะเบียน');
    T([1,2,3,4,5,6,7,8,9,10].every(k=>['cham','cila'].every(id=>{const s=sSnd(k,id);return !!A9.GRP9[s[0]]&&s[1]>=1&&s[1]<=A9.GRP9[s[0]][0]&&!!A9.PLA9[s[2]]})),'เสียงของขั้นการชงไม่มีในชุดเสียง')}
   if(W0){const C9=W0.CAF;T(!!C9&&!!W0.PT.find(w=>w.npc==='mwcfo')&&!!W0.PT.find(w=>w.npc==='mwcfj')&&W0.inR(C9.job[0],C9.job[1],C9.staff)&&!W0.inR(C9.ord[0],C9.ord[1],C9.staff),'จุดของร้านกาแฟไม่อยู่ในแผนที่ หรืออยู่ผิดฝั่งของเคาน์เตอร์')}
   T(NB21.length===7&&GD21.length===6,'ข่าวหรือคู่มือของรอบ 221 ไม่ครบ');
   ALLT().forEach(t=>{if(typeof t!=='string'||!t.trim()||BAD.test(t)||MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))});
  }catch(e){F.push('ข้อทดสอบตัวเองพัง '+e.message)}return F};
 const okQ=()=>{if(!B.on)return B.q.length===0&&B.lock===0;return Array.isArray(B.q)&&B.q.length<=QMAX&&B.q.every(c=>!!c&&!!MI[c.d]&&c.sw>=0&&c.sw<=3&&Array.isArray(c.w)&&(c.st==='w'?!c.c:(c.st==='o'&&!!MI[c.nd]&&c.nsw>=0&&c.nsw<=3&&!!c.c&&Array.isArray(c.c.seq)&&c.c.seq.length>0&&c.c.p>=0&&c.c.p<=c.c.seq.length&&c.c.mis>=0&&c.c.mis<3&&(!c.c.done||c.c.p===c.c.seq.length))))};
 MW.reg('cafe',{CF,B,MN,MI,KAT,SW,STEP,WHO,TIPS,WAGE,LV,LVN,LVB,QMAX,PAT,WARN,SMISS,IDLE,GAP,PSRC21,HOWO,HOWB,H21,NB21,TT21,GD21,
  on:()=>!!B.on,inCafe,atBar,atOrd,buy,npcSeq,npcMake,ordM,katM,swM,shiftStart,shiftEnd,jobMenu,postM,takeM,note,makeM,stepM,doStep,dump,serveM,serve,bookM,expand,opts,mkCust,stars,recTxt,bookTxt,sName,sSnd,lvTxt,lvOf,done,shortTxt,detTxt,ctx,sndNeed,doorTick,readyTick,barTick,
  selfT,ALLT,okQ,HND,DO,put,nPut21,newsOk21,gOpen21,gPut21,
  init:()=>{put();gPut21()},
  start:()=>{put();gPut21();setTimeout(()=>{gPut21()},4000)},
  tick:now=>{try{doorTick(now);readyTick(now);if(B.on)barTick(now)}catch(e){bad('ลูปร้านกาแฟ',e)}
   if(now-CF.tT>=2000){CF.tT=now;gPut21();if(!CF.nw&&MW.started){nPut21();CF.nw=newsOk21()?1:0}}},
  enter:()=>{CF.in=inCafe()?1:0},
  leave:()=>{shiftEnd('',1);CF.in=0;CF.ready=null;CF.mkT=0;closeM()},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ร้านกาแฟ: '+w))}catch(e){is.push('โลกปัจจุบัน ร้านกาแฟ: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'cafe'},o||{}));
 R('cf_npc','เคาน์เตอร์สั่งเครื่องดื่มและที่ทำงานบาริสต้าของร้านกาแฟ กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('cf_q','กะบาริสต้า ลูกค้า ออเดอร์ และแก้วที่กำลังชงถูกต้องครบ ลูกค้ารอไม่เกิน 4 คน',okQ,()=>{shiftEnd('ระบบตรวจพบข้อมูลกะผิดปกติ จบกะให้ก่อน เงินที่ได้แล้วไม่หาย')},{g:1500});
 R('cf_out','ไม่มีกะบาริสต้าค้างเมื่อไม่ได้อยู่ในร้านกาแฟในโลกปัจจุบัน',()=>!B.on||(MW.inMw&&inCafe()),()=>{shiftEnd('คุณอยู่นอกร้าน')},{g:3000});
 R('cf_one','ทำกะบาริสต้าได้เมื่อไม่มีงานอื่นค้าง (งานส่งของ แคชเชียร์ เก็บขยะ และอาชีพอื่น)',()=>{if(!B.on)return true;try{const C9=CRS(),J9=JB();return !(C9&&C9.C&&C9.C.k)&&!(J9&&J9.J&&J9.J.k)}catch(e){return true}},()=>{shiftEnd('มีงานอื่นค้างอยู่')},{g:2000});
 R('cf_lock','ตัวรอเสียงของขั้นการชงไม่ค้างนานเกิน 15 วินาที',()=>!B.lock||B.lock-Date.now()<=LOCKMAX,()=>{B.lock=0;B.lockN=''},{g:500});
 R('cf_mk','ตัวรอพนักงานชงแก้วที่ลูกค้าสั่งไม่ค้างนานเกิน 60 วินาที',()=>(!CF.mkT||CF.mkT-Date.now()<=60000)&&(!CF.ready||!!MI[CF.ready.id]),()=>{CF.mkT=0;CF.ready=null},{g:1000});
 R('cf_door','สถานะอยู่ในร้านกาแฟตรงกับตำแหน่งจริง',()=>!!CF.in===inCafe(),()=>{CF.in=inCafe()?1:0},{g:2000});
 R('cf_news','ข่าว F5 ของรอบ 221 อยู่และอยู่เหนือข่าวรอบ 200 ถึง 220',()=>!MW.started||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r220')||newsOk21(),()=>{nPut21()},{g:2500});
 R('cf_guide','คู่มือละเอียดของรอบ 221',()=>!!window.__GOPEN&&window.__GOPEN.r221===gOpen21&&Array.isArray(window.__GDX)&&window.__GDX.some(x=>x&&x[0]===TT21&&Array.isArray(x[1])&&x[1].length===GD21.length),()=>{gPut21()},{g:2500});
 R('cf_self','ข้อทดสอบตัวเองของร้านกาแฟ (เมนู สูตร ราคา ตัวเลือก เสียง จุด ข้อความ)',()=>selfT().length===0,null,{s:1});
 R('cf_err','ระบบร้านกาแฟไม่ผิดพลาด',()=>CF.err===0,null);
})()}catch(e){console.error('R221 cafe',e);try{bugLog('รอบ 221','ร้านกาแฟโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('cafe','ตั้งไฟล์',e)}catch(x){}}
