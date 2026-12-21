/* ===== รอบ 209 ไฟล์ src/modern/systems/lifeSystem.js ชีวิตประจำวันและร่างกายของร่างคนธรรมดาในโลกปัจจุบัน (กฎหมวด 31 ส่วนเพิ่มรอบ 209 ข้อ 31.30 ถึง 31.33)
   ผู้บงการสั่ง 6 ธ.ค. 2569: "บางคนเขาเล่นแต่โลกปัจจุบัน จะให้แค่เดินสำรวจไม่ได้ ต้องมีอะไรทำเยอะๆ" และกฎเดิม "ใช้ชีวิตเหมือนมนุษย์ ออกกำลังกายแล้วร่างกายแข็งแรงขึ้น มีคนอ่อนแอและคนแข็งแรงแต่ไม่เกินมนุษย์"
   ค่าของร่างกาย 3 ค่า (เก็บใน S.mw เป็นหนึ่งในสิบของคะแนน 0 ถึง 1000): hun ความอิ่ม thi น้ำในร่างกาย ene ความสดชื่น
     อัตราต่อชั่วโมงจริง (ตามรายงานฝ่ายวิจัย R16 ข้อ 5): ตื่นอยู่ในโลกปัจจุบัน อิ่มลด 8 น้ำลด 6 ความสดชื่นลด 5.5 คะแนน / ระหว่างไม่อยู่ (ออกจากเกม หรือไปโลกอื่น) ร่างได้พัก ความสดชื่นเพิ่ม 12.5 อิ่มลด 4 น้ำลด 3 และไม่ลดต่ำกว่า 30 คะแนน
     ไม่มีการลงโทษ ไม่ตาย ไม่เสียเงิน ค่าต่ำกว่า 15 คะแนนแค่ทำงานและออกกำลังกายไม่ได้จนกว่าจะกิน ดื่ม หรือพัก (R16 ข้อ 5.2)
     เตือนครั้งเดียวตอนข้ามเกณฑ์ 50 30 15 และ 0 ค้างระดับลำบากเตือนซ้ำไม่ถี่กว่า 30 นาที (R16 ข้อ 5.1)
   กินและดื่ม: ปุ่ม V ในโลกปัจจุบัน (เดิมเป็นปุ่มโอสถของโลกผู้ฝึกตน) ของกินซื้อจากร้านสะดวกซื้อ ทุกครั้งมีเสียง และคนรอบตัวได้ยิน
   สมรรถภาพร่างกาย fit (0 ถึง 1000) คนทั่วไปเริ่มที่ 35 คะแนน เพิ่มจากการเดินรอบสวน (รอบละ 0.3) และท่าออกกำลังกายที่ลานในสวน (ชุดละ 0.1 ถึง 0.2) ไม่จำกัดจำนวนครั้ง (รอบ 224 ผู้บงการสั่งเลิกจำกัดรายวัน เพดานเหลือแค่สมรรถภาพเต็ม 100 กับความหิว กระหาย และความเหนื่อยของร่างกาย)
     รอบ 245 ไม่ลดลงอีกเลย (เดิมไม่ออกกำลังกายเกิน 3 วัน ลดวันละ 0.5 ไม่ต่ำกว่า 20) สมรรถภาพสูงทำให้เหนื่อยและกระหายช้าลง สูงสุด 100 คะแนน = นักกีฬา ไม่เกินมนุษย์ (ตัวเลขเป็นข้อเสนอของหัวหน้าวิศวกร ปรับได้ที่ค่าคงที่ต้นไฟล์)
   ปุ่ม: V กินและดื่ม / S ทักษะชีวิตและสมรรถภาพ / H ฟังร่างกาย (ระบบร่างคนธรรมดาเรียก bodyLine) ผูกผ่านตัวกั้นคำสั่งของระบบร่างคนธรรมดา ใช้ทางเดียวกันทั้งคีย์บอร์ด แผงปุ่มสัมผัส และเมนูโทรศัพท์ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const STM=()=>MW.sys.state&&MW.sys.state.ST,Wd=()=>MW.sys.world,AUS=()=>MW.sys.audio;
 const mpA=a=>{try{const HM=MW.sys.home;if(HM&&HM.quiet&&HM.quiet())return;/* รอบ 217: เฉพาะโซนส่วนตัวของคอนโด ล็อบบี้และชั้น 8 คนในโซนเดียวกันได้ยินกัน */if(HOOK.mpAct)HOOK.mpAct(a)}catch(e){}};/* รอบ 211: อยู่ในคอนโด (ห้องส่วนตัว) ไม่ส่งเสียงให้คนข้างนอกได้ยิน */
 const sNow=()=>{try{return MW.sys.state.sNow()}catch(e){return Date.now()}};
 const HRMS=3600000,DAYMS=86400000,TZ=25200000;
 const NK=['hun','thi','ene'],NN={hun:'ความอิ่ม',thi:'น้ำในร่างกาย',ene:'ความสดชื่น'};
 const RATE={awake:{hun:-80,thi:-60,ene:-55},away:{hun:-40,thi:-30,ene:125},nap:{hun:-40,thi:-30,ene:125},sit:{hun:-80,thi:-60,ene:20},bed:{hun:-40,thi:-30,ene:200}};/* รอบ 211: นอนหลับบนเตียงในห้องคอนโด ฟื้นความสดชื่นเร็วกว่างีบบนม้านั่ง (ข้อเสนอของหัวหน้าวิศวกร) */
 const AWAYMIN=300000,AFLOOR=300,CRIT=150,REMIND=1800000,FCAP=15,FIT0=350,FITKEEP=850,REVIVE=500,FALLS='r_mwfall_1';/* รอบ 216: FITKEEP สมรรถภาพถึงระดับนักกีฬาแล้วไม่ลดลงอีก REVIVE ค่าหลังฟื้นจากหมดสติ */
 const lvl=v=>v<=0?4:v<=150?3:v<=300?2:v<=500?1:0;
 const NTX={hun:['','เริ่มหิวแล้ว','หิวมาก ท้องร้อง','หิวจนมือสั่น งานและการออกกำลังกายทำไม่ไหวแล้ว หาอะไรกินก่อน กด V ดูของกินในกระเป๋า หรือไปซื้อที่ร้านสะดวกซื้อ','ไม่มีอะไรตกถึงท้องนานเกินไป ร่างกายอ่อนแรงมาก ต้องกินเดี๋ยวนี้'],
  thi:['','เริ่มคอแห้ง','กระหายน้ำมาก','ปากแห้งจนเวียนหัว งานและการออกกำลังกายทำไม่ไหวแล้ว ต้องดื่มน้ำก่อน กด V','ร่างกายขาดน้ำ ต้องดื่มน้ำเดี๋ยวนี้'],
  ene:['','เริ่มเพลีย','ง่วงและเพลียมาก','ง่วงจนตาจะปิด งานและการออกกำลังกายทำไม่ไหวแล้ว ต้องพักก่อน นั่งพักหรืองีบที่ม้านั่งในสวนได้','หมดแรง ร่างกายต้องการพักผ่อนเดี๋ยวนี้']};
 const NOGO={hun:'หิวจนมือสั่น ทำไม่ไหว หาอะไรกินก่อน กด V ดูของกินในกระเป๋า',thi:'กระหายน้ำจนเวียนหัว ทำไม่ไหว ดื่มน้ำก่อน กด V',ene:'ง่วงและเพลียเกินไป ทำไม่ไหว นั่งพักหรืองีบที่ม้านั่งในสวนก่อน'};
 const L={live:0,T:0,acc:{hun:0,thi:0,ene:0},rem:{},n:0,err:0,away:0,eat:0,sit:null,ex:null,exDone:0,noodT:0,lap:{seq:[],dir:0,t0:0,s0:0,last:-1,n:0,rej:0}};
 const get=k=>{try{const ST=STM(),v=ST&&ST.has()?ST.get(k):undefined;return Number.isInteger(v)?v:null}catch(e){return null}};
 const pct=k=>{const v=get(k);return v===null?0:Math.round(v/10)};
 const dayNo=t=>{if(Number.isFinite(t))return Math.floor((t+TZ)/DAYMS);let n=sNow();try{const T9=MW.sys.time;if(T9&&typeof T9.gOf==='function')n=T9.gOf(n)}catch(e){}return Math.floor((n+TZ)/DAYMS)};/* รอบ 213 (ผู้บงการสั่ง 13:15): วันของร่างกาย (สมรรถภาพ กาแฟ) และวันของสัญญาเช่าคอนโดนับวันในเกม เวลาที่ส่งมาตรงๆ ใช้ตามที่ส่ง */
 /* ---------- สมรรถภาพ ---------- */
 const fitNow=()=>{const f=get('fit');return f===null?FIT0:f};/* รอบ 245 (ผู้บงการสั่ง 19 ธ.ค. 2569 13:18 "พลังกายไม่ลดอีกต่อไป" 13:23 ยืนยันว่าหมายถึงสมรรถภาพที่ได้จากการออกกำลังกาย): สมรรถภาพไม่ลดตามเวลาอีกเลย ค่าในเซฟคือค่าจริง (เดิมไม่ออกกำลังกายเกิน 3 วันในเกม = 3 ชั่วโมงจริง ลดวันละ 0.5 คะแนน รอบ 216 ยกเว้นระดับ 85 ขึ้นไป) */
 const fitF=()=>Math.max(.8,Math.min(1.2,1.15-fitNow()/1000*.3));/* ตัวคูณความเหนื่อยและความกระหาย: สมรรถภาพ 35 = 1.045 สมรรถภาพ 100 = 0.85 */
 const fitLv=v=>v<250?'อ่อนแอ':v<450?'ปานกลาง':v<650?'แข็งแรง':v<850?'แข็งแรงมาก':'ระดับนักกีฬา';
 const fitTxt=()=>{const v=fitNow();return 'สมรรถภาพร่างกาย '+Math.round(v/10)+' จาก 100 ระดับ'+fitLv(v)};
 const gain=g=>{let got=0;try{const ST=STM();if(!ST||!ST.has()||!(g>0))return 0;ST.tx(d=>{const day=dayNo(),base=fitNow(),G=d.fitD===day?d.fitG:0,a=Math.max(0,Math.min(Math.round(g),1000-base));/* รอบ 224: ไม่จำกัดรายวัน (เดิมหักยอดของวันออกจากเพดานรายวัน) ยังไม่ให้เกินเต็ม 100 fitG ยังจดยอดของวันไว้ดูเฉยๆ */d.fit=Math.max(0,Math.min(1000,base+a));d.fitD=day;d.fitG=G+a;got=a})}catch(e){L.err++;MW.er('life','เพิ่มสมรรถภาพ',e)}return got};
 const gainTxt=g=>g>0?'สมรรถภาพเพิ่มขึ้น '+(g/10)+' คะแนน ตอนนี้ '+Math.round(fitNow()/10)+' จาก 100':'สมรรถภาพร่างกายเต็มที่แล้ว ระดับนักกีฬา ตอนนี้ '+Math.round(fitNow()/10)+' จาก 100';
 /* ---------- ค่าของร่างกาย ---------- */
 const statusLine=()=>NK.map(k=>NN[k]+' '+pct(k)+' เปอร์เซ็นต์').join(' ');
 const bodyLine=()=>{const w=NK.map(k=>{const v=get(k);return v===null?'':NTX[k][Math.min(2,lvl(v))]}).filter(Boolean);return statusLine()+' '+fitTxt()+(w.length?' '+w.join(' '):'')};
 const canDo=()=>{for(const k of NK){const v=get(k);if(v!==null&&v<=CRIT)return NOGO[k]}return ''};
 const add=c=>{try{const ST=STM();if(!ST||!ST.has())return;NK.forEach(k=>{const d=Math.round(+c[k]||0);if(!d)return;const v0=get(k);if(v0===null)return;const v=Math.max(0,Math.min(1000,v0+d));if(v!==v0)ST.set(k,v)})}catch(e){L.err++;MW.er('life','ปรับค่าของร่างกาย',e)}};
 const step=(dt,md)=>{const ST=STM();if(!ST||!ST.has()||!(dt>0))return;const R0=RATE[md]||RATE.awake,ff=md==='awake'?fitF():1;
  NK.forEach(k=>{let r=R0[k];if(md==='awake'&&k!=='hun')r*=ff;L.acc[k]+=r*dt/HRMS;const d=L.acc[k]<0?Math.ceil(L.acc[k]):Math.floor(L.acc[k]);if(!d)return;L.acc[k]-=d;const v0=get(k);if(v0===null)return;
   let v=v0+d;if(md==='away'&&d<0)v=Math.max(Math.min(v0,AFLOOR),v);v=Math.max(0,Math.min(1000,v));if(v!==v0)ST.set(k,v)})};
 /* ---------- รอบ 216 (ผู้บงการสั่ง 11 ธ.ค. 2569 "ความหิวเหลือศูนย์ก็มีการตาย ตายอยู่ตรงไหนเกิดอยู่ตรงขอบตรงนั้น ตายในห้องคอนโดก็เกิดที่เดิม ค่าความหิวกลับมาอยู่ระดับกลางๆ"):
    ความอิ่มหรือน้ำในร่างกายเหลือศูนย์ = หมดสติล้มลง (เสียงร่างล้มจริง) ฟื้นที่เดิม ถ้าล้มบนผิวถนนฟื้นที่ขอบทางใกล้ที่สุด ค่าที่หมดกลับมาอยู่ระดับกลาง 50 ---------- */
 const edge=()=>{try{const T9=MW.sys.traffic;if(!T9||!T9.cross||!T9.cross(S.x,S.y).onRoad)return null;for(let r=1;r<=14;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=S.x+dx,y=S.y+dy;if(MW.zone(x,y)&&!T9.cross(x,y).onRoad&&MW.occ(x,y)>0&&!(MW.blk&&MW.blk(x,y,S.x,S.y)))return [x,y]}}catch(e){}return null};
 const die=k=>{try{const ST=STM();if(!ST||!ST.has())return false;L.dead=(L.dead|0)+1;L.ex=null;L.sit=null;walk=false;
   try{const BK=MW.sys.bike;if(BK&&BK.B&&BK.B.on)BK.off(1)}catch(e){}try{const CR9=MW.sys.car;if(CR9&&CR9.eject)CR9.eject()}catch(e){}/* รอบ 223: หมดสติในรถเช่า ออกจากที่นั่ง รถจอดอยู่ที่เดิม */
   if(typeof mode!=='undefined'&&mode==='menu'){mode='play';mn=null}
   try{const U=window.__AUDIO,A9=AUS();if(U&&U.knWant)U.knWant(FALLS,1);if(A9)A9.play(FALLS,{g:.8,bus:'sfx',att:.005,rel:.1})}catch(e){}
   const e=edge();if(e){try{posAllow()}catch(x){}S.x=e[0];S.y=e[1];try{posNote()}catch(x){}}
   ST.tx(d=>{NK.forEach(q=>{if(q!=='ene'&&d[q]<=0)d[q]=REVIVE});return true});
   MW.tell((k==='thi'?'คุณขาดน้ำจนหมดสติ ล้มลงกับพื้น':'คุณอดอาหารจนหมดสติ ล้มลงกับพื้น')+' ครู่หนึ่งก็ฟื้นขึ้นมา'+(e?'ที่ขอบทาง พ้นจากผิวถนน':'ที่เดิม')+' ร่างกายยังอ่อนแรง ตอนนี้ '+statusLine()+' รีบหาอะไรกินและดื่ม',1);return true}catch(e){L.err++;MW.er('life','หมดสติ',e);return false}};
 const needTick=now=>{if(now-L.T<1000)return;L.T=now;const ST=STM();if(!MW.inMw||!ST||!ST.has()){L.live=0;return}
  const t=sNow(),nt=ST.get('nt');let dt=Number.isFinite(nt)?t-nt:0;if(!(dt>0))dt=0;const b4=NK.map(k=>lvl(get(k)));let back=0;
  if(!L.live||dt>AWAYMIN){if(dt>60000){step(Math.min(dt,30*DAYMS),'away');L.away++;if(dt>=1800000)back=1}L.live=1;NK.forEach(k=>{L.acc[k]=0})}
  else step(dt,L.sit?(L.sit.bed&&L.sit.nap?'bed':(L.sit.nap?'nap':'sit')):'awake');
  ST.set('nt',t);L.n++;
  if(!back){const z0=NK.find(k=>k!=='ene'&&get(k)<=0);if(z0){die(z0);return}}/* รอบ 216: ความอิ่มหรือน้ำในร่างกายหมด = หมดสติ */
  const out=[];NK.forEach((k,i)=>{const a=lvl(get(k));if(a>b4[i]&&!back){out.push(NTX[k][a]);L.rem[k]=now}else if(a>=3&&now-(L.rem[k]||0)>REMIND&&(L.rem[k]||back)){out.push(NTX[k][a]);L.rem[k]=now}else if(a>=3&&!L.rem[k])L.rem[k]=now;if(a<3)delete L.rem[k]});
  if(back)setTimeout(()=>{try{if(MW.inMw)MW.tell('ระหว่างที่คุณไม่อยู่ ร่างนี้ได้พักผ่อน ตอนนี้ '+bodyLine())}catch(e){}},3500);
  else if(out.length&&!L.sit)MW.tell(out.join(' '))};
 /* ---------- กินและดื่ม (ปุ่ม V) ---------- */
 const FOOD={water:{d:1,thi:300,s:'mwdrink'},milk:{d:1,hun:80,thi:100,s:'mwsip'},tea:{d:1,thi:200,ene:30,s:'mwdrink'},coffee:{d:1,thi:80,ene:120,s:'mwsip'},ojuice:{d:1,hun:50,thi:150,s:'mwdrink'},energy:{d:1,thi:60,ene:150,caf:1,s:'mwdrink'},
  pepsic:{d:1,hun:30,thi:130,ene:40,s:'mwsip',can:3,co:1},pepsib:{d:1,hun:50,thi:220,ene:60,s:'mwdrink',co:1},pepsil:{d:1,hun:130,thi:500,ene:150,s:'mwdrink',co:1},salt:{d:1,thi:320,ene:30,s:'mwdrink'},cocow:{d:1,hun:30,thi:200,s:'mwdrink'},yogd:{d:1,hun:30,thi:40,s:'mwsip'},
  kmk:{hun:450,s:'mwbox'},omelet:{hun:420,s:'mwbox'},spag:{hun:380,s:'mwbox'},salapao:{hun:180,s:'mwwrap'},sandw:{hun:200,s:'mwwrap'},banana:{hun:100,thi:10,s:'mwwrap'},choco:{hun:90,ene:20,s:'mwwrap'},cracker:{hun:120,thi:-20,s:'mwchips'},nuts:{hun:110,thi:-20,s:'mwchips'},egg:{hun:140,s:'mwwrap'},
  rice:{hun:450,s:'mwbox'},friedrice:{hun:400,s:'mwbox'},noodleh:{hun:250,thi:100,s:'mwbox'},bread:{hun:150,s:'mwwrap'},chips:{hun:100,thi:-20,s:'mwchips'},fruit:{hun:80,thi:50,s:'mwbox'}};
 const CAFMAX=2;/* ฉลากเครื่องดื่มชูกำลังในประเทศไทย: ห้ามดื่มเกินวันละ 2 ขวด */
 const effTxt=f=>[f.hun>0?'อิ่มขึ้น '+f.hun/10:'',f.thi>0?'ดับกระหาย '+f.thi/10:(f.thi<0?'ทำให้คอแห้งเล็กน้อย':''),f.ene>0?'สดชื่นขึ้น '+f.ene/10:''].filter(Boolean).join(' ');
 const itemN=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.n:id},itemU=id=>{const ST=STM(),d=ST&&ST.MWI[id];return d?d.u:'ชิ้น'};
 const edible=()=>{const ST=STM();if(!ST)return [];const L9=ST.bagList().filter(a=>FOOD[a[0]]||a[0]==='noodle');Object.keys(SIPS).forEach(k=>{if(opN(k)>0&&!L9.some(a=>a[0]===k))L9.push([k,0])});return L9};/* รอบ 215: ขวดที่เปิดแล้วยังดื่มได้แม้ขวดใหม่ในกระเป๋าหมด */
 /* รอบ 212 (ผู้บงการสั่ง 7 ธ.ค. 2569 11:34 "เสียงกินเสียงเคี้ยว ให้มันเคี้ยวเยอะๆหน่อย ข้าวกล่องแล้วก็ตักหลายๆครั้งหน่อย กาแฟกระป๋องก็มีเสียงเปิดเป็นเสียงฟู่"):
    ข้าวกล่อง ข้าวผัด บะหมี่ถ้วย: เปิดฝา แล้วตักด้วยช้อนทีละคำ คำละเคี้ยว 2 ครั้ง (ข้าว 5 คำ บะหมี่ 4 คำ) แล้วกลืน / ขนมปัง: แกะห่อ กัดเคี้ยว 4 คำ / มันฝรั่งทอด ฝรั่ง: เคี้ยวกรอบ 5 และ 4 คำ
    กาแฟกระป๋อง: ดึงฝากระป๋อง เสียงฟู่ แล้วดูด 2 ครั้ง / เครื่องดื่มอื่น: ดื่ม 2 ครั้ง ทุกเสียงเรียงต่อกันไม่ทับกัน
    เสียงเคี้ยวเป็นเสียงบันทึกจริงที่มีในเกมแล้ว (r_eat_1 r_eat_2 เคี้ยวนุ่ม r_eat_3 ถึง r_eat_6 เคี้ยวกรอบ) เสียงช้อน ฝากระป๋อง และเสียงฟู่ เป็นไฟล์บันทึกจริงใหม่ */
 const CHS=['r_eat_1','r_eat_2'],CHC=['r_eat_3','r_eat_4','r_eat_5','r_eat_6'];
 /* รอบ 215: ขวดมีฝาเกลียว ดื่มได้หลายครั้ง (จำนวนครั้งตามขนาดขวด ครั้งละราว 120 ถึง 200 มิลลิลิตร) แต่ละครั้งได้ผลส่วนหนึ่งของทั้งขวด เปิดฝา ดื่ม แล้วปิดฝาเก็บ / กระป๋องเปิดแล้วปิดไม่ได้ ดื่มรวดเดียว */
 const CAPO='r_mwcapo_1',CAPC='r_mwcapc_1';/* เสียงเปิดและปิดฝาขวดพลาสติก (ไฟล์เดี่ยว เล่นตรง ไม่อยู่ในชุดเสียงรอบ 209 ที่ล็อกจำนวนไว้ 40 ไฟล์) */
 const capWant=()=>{try{const U=window.__AUDIO;if(U&&U.knWant){U.knWant(CAPO,1);U.knWant(CAPC,1)}}catch(e){}};
 const cap=(A9,n,dl)=>{try{const o={g:.7,bus:'sfx',att:.005,rel:.08};if(dl>0)o.at=dl;L.cap=(L.cap|0)+1;return A9.play(n,o)}catch(e){return false}};
 const SIPS={water:3,tea:4,ojuice:3,pepsib:4,pepsil:10,salt:4,cocow:3};
 const part=(id,f)=>{const n=SIPS[id];if(!n)return f;const o={};Object.keys(f).forEach(k=>{o[k]=NK.indexOf(k)>=0&&f[k]>0?Math.max(10,Math.round(f[k]/n/10)*10):f[k]});return o};/* ผลต่อครั้งปัดเป็นคะแนนเต็ม (หน่วยในเกมคือ 10 ต่อ 1 คะแนน) */
 const opN=id=>{const ST=STM(),o=ST?ST.get('op'):null;return o&&o[id]>0?o[id]|0:0};
 const EATQ={kmk:{n:5,sp:1,c:CHS},omelet:{n:5,sp:1,c:CHS},spag:{n:5,sp:1,c:CHS},salapao:{n:4,sp:0,c:CHS},sandw:{n:4,sp:0,c:CHS},banana:{n:3,sp:0,c:CHS},choco:{n:3,sp:0,c:CHS},cracker:{n:5,sp:0,c:CHC,rs:'mwchips'},nuts:{n:5,sp:0,c:CHC,rs:'mwchips'},egg:{n:2,sp:0,c:CHS},rice:{n:5,sp:1,c:CHS},friedrice:{n:5,sp:1,c:CHS},noodleh:{n:4,sp:1,c:CHS},bread:{n:4,sp:0,c:CHS},chips:{n:5,sp:0,c:CHC,rs:'mwchips'},fruit:{n:4,sp:0,c:CHC}};
 /* รอบ 218 (ผู้บงการสั่ง 11 ธ.ค. 2569 "ต้องมีของมาเยอะๆ"): ของกินและเครื่องดื่มชุดใหม่มาจากตารางสินค้ากลาง (goodsSystem.js) เติมเข้าตารางเดิม 3 ตาราง ของเดิมไม่ถูกแทน
    เสียงใหม่ของการกิน: แก้วน้ำแข็งมีหลอด (cup) เขย่าขวดก่อนดื่ม (sh) กัดไอศกรีม (pop) ซองขนมแท่ง (mwbar) บีบซอส (mwsauce) ทุกเสียงเป็นเสียงบันทึกจริง เรียงต่อกันไม่ทับกัน */
 try{const GD=MW.sys.goods;if(GD&&GD.ORD)GD.ORD.forEach(k=>{const f=GD.foodOf(k);if(f&&!FOOD[k])FOOD[k]=f;const q=GD.eatqOf(k);if(q&&!EATQ[k])EATQ[k]={n:q.n,sp:q.sp,c:q.c==='C'?CHC:CHS,rs:q.rs,pop:q.pop};const s=GD.sipOf(k);if(s&&!SIPS[k])SIPS[k]=s})}catch(e){L.err++;MW.er('life','รับของกินจากตารางสินค้ากลาง',e)}
 const eatSnd=(A9,id,f)=>{try{const o=(n,t)=>A9.play(n,{g:.65,bus:'sfx',att:.005,rel:.08,at:t});
   if(f.d){const z=f.sh&&(!SIPS[id]||f.fresh)?1.7:0;if(z)A9.fx('mwshake');/* รอบ 218: เขย่าขวดก่อนดื่ม ขวดที่เปิดแล้วไม่เขย่าซ้ำ */
    if(f.cup){A9.fx('mwice');A9.fx('mwstraw',1.4);A9.fx('mwsip',2.1);A9.fx('mwsip',3.5);A9.fx('mwslurp',4.9)}/* รอบ 218: แก้วน้ำแข็งมีหลอด น้ำแข็งกระทบแก้ว เสียบหลอด ดูด 2 ครั้ง แล้วดูดก้นแก้ว */
    else if(id==='coffee'||f.can){A9.fx('mwcan');A9.fx('mwfizz',.35);const n=f.can||2;for(let i=0;i<n;i++)A9.fx(f.s,1.2+i*1.4)}else if(SIPS[id]){cap(A9,CAPO,z);if(f.co&&f.fresh)A9.fx('mwfizz',z+.45);A9.fx(f.s,z+1.1);A9.fx(f.s,z+2.5);if(f.left>0)cap(A9,CAPC,z+3.8)}else{A9.fx(f.s,z);A9.fx(f.s,z+1.6)}return 1}
   A9.fx(f.s);const q=EATQ[id];if(!q){A9.fx('mwgulp',1.5);return 1}let qc=null;try{const GD=MW.sys.goods;qc=GD&&GD.chewOf?GD.chewOf(id):null}catch(e){}if(!qc||!qc.length)qc=q.c;/* รอบ 252: เสียงเคี้ยวตามชนิดของกิน (ขนมกรุบกรอบ แครกเกอร์ ช็อกโกแลต ถั่ว ป๊อปคอร์น ลูกอม ผลไม้ ขนมปัง เนื้อ) ยังไม่พร้อมใช้เสียงเคี้ยวกลางเดิม */let t=f.s==='mwsauce'?1.9:.8;
   for(let i=0;i<q.n;i++){if(q.pop){A9.fx('mwpop',t);t+=1.45;continue}/* รอบ 218: ไอศกรีม กัดทีละคำ */if(q.sp){A9.fx('mwspoon',t);t+=.55}else if(q.rs&&i===2){A9.fx(q.rs,t);t+=.45}for(let k=0;k<2;k++){o(qc[Math.floor(Math.random()*qc.length)],t);t+=.6}t+=.2}
   A9.fx('mwgulp',t);return q.n}catch(e){L.err++;return 0}};
 const eat=id=>{try{const ST=STM();if(!ST||!ST.has())return false;const f0=FOOD[id],q=(ST.get('bag')||{})[id]|0,o0=opN(id),f=f0?part(id,f0):f0;
   if(q<=0&&o0<=0){MW.tell('ในกระเป๋าไม่มี'+itemN(id)+'แล้ว');return false}
   if(id==='noodle'){MW.tell('บะหมี่ถ้วยนี้ยังไม่ได้เติมน้ำร้อน ไปเติมที่มุมน้ำร้อนในร้านสะดวกซื้อก่อน');return false}
   if(!f){MW.tell('ของชิ้นนี้กินไม่ได้');return false}
   if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}
   if(!f.d&&get('hun')>=950){MW.tell('อิ่มมากแล้ว ตอนนี้กินไม่ลง เก็บไว้กินทีหลัง');return false}
   if(f.d&&get('thi')>=980&&!(f.ene>0&&get('ene')<700)){MW.tell('ร่างกายมีน้ำเต็มที่แล้ว ตอนนี้ดื่มไม่ลง เก็บไว้ดื่มทีหลัง');return false}
   if(id==='noodleh'&&Date.now()<L.noodT){MW.tell('เส้นยังไม่นุ่ม รออีกประมาณ '+Math.ceil((L.noodT-Date.now())/1000)+' วินาที');return false}
   const day=dayNo();if(f.caf&&(ST.get('cafD')===day?ST.get('cafN'):0)>=CAFMAX){MW.tell('ฉลากข้างขวดเตือนว่าห้ามดื่มเกินวันละ '+CAFMAX+' ขวด วันนี้คุณดื่มครบแล้ว เก็บขวดนี้ไว้ก่อน');return false}
   let fresh=0,left=0;const ok=ST.tx(d=>{if(SIPS[id]){const op=d.op&&typeof d.op==='object'?d.op:(d.op={});if(op[id]>0){left=op[id]-1}else{if(!(d.bag[id]>0))return false;d.bag[id]--;if(d.bag[id]===0)delete d.bag[id];fresh=1;left=SIPS[id]-1}if(left>0)op[id]=left;else delete op[id]}
    else{if(!(d.bag[id]>0))return false;d.bag[id]--;if(d.bag[id]===0)delete d.bag[id]}NK.forEach(k=>{if(f[k])d[k]=Math.max(0,Math.min(1000,d[k]+f[k]))});if(f.caf){d.cafN=(d.cafD===day?d.cafN:0)+1;d.cafD=day}},true);
   if(!ok){MW.tell('กินไม่สำเร็จ ลองใหม่อีกครั้ง');return false}
   L.eat++;capWant();const A9=AUS();try{if(A9){let B=A9;try{const GD=MW.sys.goods,d0=GD&&GD.isnd?GD.isnd(id,'d',0):0;if(d0>0){const sh=d0+.15;B={play:(n,o)=>A9.play(n,Object.assign({},o,{at:(o&&o.at>0?o.at:0)+sh})),fx:(g,dl,gn)=>A9.fx(g,(dl>0?dl:0)+sh,gn)}}}catch(e){}/* รอบ 252: หยิบของออกจากกระเป๋าก่อน (เสียงตามวัสดุ) แล้วเสียงเปิด กิน ดื่ม เดิมเลื่อนไปต่อท้าย ไม่ดังทับกัน */eatSnd(B,id,SIPS[id]?Object.assign({},f,{fresh,left}):f)}}catch(e){}try{mpA(f.d?'mwdrink':'mweat')}catch(e){}
   /* ของกินหมดกระเป๋า เมนูกินและดื่มปิดเอง ต้องบอกในประโยคเดียวกัน คนที่ใช้ตัวอ่านหน้าจอจะได้รู้ว่าเมนูปิดแล้ว (ไม่กดลูกศรแล้วตัวละครเดิน) */
   const none=edible().length===0,inM=mode==='menu'&&!!mn&&mn.mw==='eat';
   const how=SIPS[id]?(fresh?'บิดเปิดฝาขวดใหม่'+(f0.co?' ได้ยินเสียงซ่า':'')+' ':'เปิดฝาขวดเดิม ')+'ดื่มไป 1 ใน '+SIPS[id]+' ครั้งของขวด '+(left>0?'ปิดฝาเก็บไว้ ดื่มได้อีก '+left+' ครั้ง ':'ดื่มหมดขวดแล้ว ทิ้งขวดเปล่า '):'';
   MW.tell(how+'คุณ'+(f.d?'ดื่ม':'กิน')+itemN(id)+' '+effTxt(f)+' ตอนนี้ '+statusLine()+(none?' ของกินและเครื่องดื่มในกระเป๋าหมดแล้ว'+(inM?' ปิดเมนู':''):''));return true}catch(e){L.err++;MW.er('life','กินและดื่ม',e);return false}};
 const EATT='ของกินและเครื่องดื่ม',STATT='ทักษะชีวิตและสมรรถภาพ',FITT='ลานออกกำลังกายในสวน',BENCHT='ม้านั่งในสวน';/* หัวเมนู (หัวเมนูกินและดื่มห้ามขึ้นต้นด้วยคำว่า กิน ระบบเสียงเดิมจะเล่นเสียงกินโอสถของโลกผู้ฝึกตน) */
 const eatItems=()=>[{t:statusLine(),a:'st'}].concat(edible().map(([k,q])=>({t:itemN(k)+' '+q+' '+itemU(k)+(opN(k)>0?' มีขวดที่เปิดแล้ว ดื่มได้อีก '+opN(k)+' ครั้ง':'')+(SIPS[k]?' ขวดละ '+SIPS[k]+' ครั้ง':'')+(FOOD[k]?' '+effTxt(part(k,FOOD[k])):' ต้องเติมน้ำร้อนก่อนกิน'),k})));
 const eatMenu=()=>{try{const ST=STM();if(!ST||!ST.has())return MW.tell('กระเป๋าของร่างนี้ว่างเปล่า');
   if(!edible().length)return MW.tell('ในกระเป๋าไม่มีของกินหรือเครื่องดื่ม '+(()=>{try{const n=Wd().bn(S.x,S.y).s;return 'ซื้อได้ที่'+n+(MW.in1?' ริมถนนเลียบเมืองฝั่งใต้':'')+' กด M เลือก ประตูทางเข้า'+n}catch(e){return 'ซื้อได้ที่ร้านสะดวกซื้อ'}})()+' ตอนนี้ '+statusLine());
   /* กินแล้วเมนูยังเปิดอยู่ รายการอัปเดตจำนวนที่เหลือทันที (ไม่เปิดเมนูซ้ำ เสียงอ่านจึงไม่ทับคำบอกผลของการกิน) ของกินหมดกระเป๋าเมนูปิดเอง */
   capWant();menu(EATT,eatItems(),{mw:'eat',ent:x=>{if(!x)return;if(x.a==='st')return MW.tell(bodyLine(),1);eat(x.k);if(mode==='menu'&&mn&&mn.mw==='eat'){if(!edible().length){mode='play';mn=null;return}const i=mn.i;mn.items=eatItems();mn.i=Math.max(0,Math.min(i,mn.items.length-1))}}})}catch(e){L.err++;MW.er('life','เมนูกินและดื่ม',e)}};
 /* ---------- ทักษะชีวิตและสมรรถภาพ (ปุ่ม S) ---------- */
 const statMenu=()=>{try{const ST=STM();if(!ST||!ST.has())return MW.tell('ยังไม่มีข้อมูลของร่างนี้');const g=k=>get(k)||0,E=MW.sys.econ;const day=dayNo(),left=Math.max(0,FCAP-(get('fitD')===day?g('fitG'):0));
   const it=[fitTxt()+' คนทั่วไปที่ไม่ออกกำลังกายอยู่ราว 35 นักกีฬาอยู่ที่ 85 ขึ้นไป',
    'ออกกำลังกายได้ไม่จำกัดจำนวนครั้ง สมรรถภาพเพิ่มทุกครั้งจนเต็ม 100 ฝึกได้เท่าไรก็คงอยู่เท่านั้น ไม่ลดลง',
    'เดินรอบสวนมาแล้ว '+g('laps')+' รอบ ออกกำลังกายที่ลานในสวนมาแล้ว '+g('exn')+' ชุด',
    'ส่งของสำเร็จ '+g('jd')+' งาน คิดเงินให้ลูกค้า '+g('jc')+' คน เก็บขยะ '+g('jl')+' ชิ้น',
    'เงินที่หาได้จากการทำงานทั้งหมด '+(E?E.fmt(g('earn')):g('earn')+' บาท')+(E&&E.cashTxt()?' ตอนนี้มี'+E.cashTxt():''),
    statusLine(),
    'วิธีเพิ่มสมรรถภาพ เดินรอบสวนสาธารณะให้ครบรอบ หรือไปที่ลานออกกำลังกายในสวนแล้วกด Enter เลือกท่า สมรรถภาพสูงทำให้เหนื่อยและกระหายช้าลง'];
   menu(STATT,it.map(t=>({t})),{mw:'stat',ent:x=>{if(x)MW.tell(x.t,1)}})}catch(e){L.err++;MW.er('life','เมนูสมรรถภาพ',e)}};
 /* ---------- เดินรอบสวน ---------- */
 const LAPM=900,LAPSTEP=700,LAPG=3,LAPC={hun:-20,thi:-60,ene:-40};
 const lapTick=now=>{const W0=Wd(),ST=STM();if(!W0||!ST||!ST.has())return;const lx=S.x-W0.X0,ly=S.y-W0.Y0,P=L.lap;let at=-1;for(let i=0;i<4;i++){if(Math.hypot(lx-W0.LOOP[i][0],ly-W0.LOOP[i][1])<=4){at=i;break}}
  if(at<0){P.last=-1;return}if(at===P.last)return;P.last=at;const st=get('steps')||0;
  if(!P.seq.length){P.seq=[at];P.dir=0;P.t0=now;P.s0=st;return}
  const pv=P.seq[P.seq.length-1],fw=at===(pv+1)%4,bw=at===(pv+3)%4;
  if((fw&&P.dir>=0)||(bw&&P.dir<=0)){P.dir=fw?1:-1;P.seq.push(at)}else{P.seq=[at];P.dir=0;P.t0=now;P.s0=st;return}
  if(P.seq.length<5)return;
  const sec=Math.round((now-P.t0)/1000),walked=st-P.s0;P.seq=[at];P.t0=now;P.s0=st;
  if(walked<LAPSTEP){P.rej++;return}/* ไม่ได้เดินจริงตลอดรอบ ไม่นับ */
  P.n++;const why=canDo();let g=0;try{ST.set('laps',Math.min(1e6,(get('laps')||0)+1))}catch(e){}if(!why)g=gain(LAPG);add(LAPC);
  MW.tell('เดินครบ 1 รอบสวน ระยะประมาณ '+LAPM+' เมตร ใช้เวลา '+Math.floor(sec/60)+' นาที '+(sec%60)+' วินาที '+(why?'แต่ร่างกายอ่อนล้าเกินไป รอบนี้ไม่ช่วยให้แข็งแรงขึ้น '+why:gainTxt(g))+' เดินรอบสวนมาแล้วทั้งหมด '+(get('laps')||0)+' รอบ')};
 const lapInfo=()=>MW.tell('ทางเดินรอบสวนสาธารณะรื่นรมย์ ยาวรอบละประมาณ '+LAPM+' เมตร เดินผ่านมุมสวนให้ครบ 4 มุมตามลำดับ วนไปทางเดียวกันจนกลับมาถึงมุมแรก นับเป็น 1 รอบ เกมบอกเวลาที่ใช้และสมรรถภาพที่เพิ่ม กด M เลือก ทางเดินรอบสวน มุมตะวันตกเฉียงเหนือ แล้วเดินต่อไปมุมตะวันออกเฉียงเหนือ มุมตะวันออกเฉียงใต้ และมุมตะวันตกเฉียงใต้ เดินรอบสวนมาแล้ว '+(get('laps')||0)+' รอบ '+fitTxt(),1);
 /* ---------- ลานออกกำลังกาย ---------- */
 const EX=[{id:'stretch',n:'ยืดเหยียดกล้ามเนื้อ',sec:30,rep:6,g:1,c:{thi:-10,ene:-5},snd:'mwcloth',done:'ยืดเหยียดครบแล้ว กล้ามเนื้อคลายตัว'},
  {id:'pushup',n:'วิดพื้น 10 ครั้ง',sec:25,rep:10,g:2,c:{hun:-5,thi:-20,ene:-20},snd:'mwcloth',done:'วิดพื้นครบ 10 ครั้ง'},
  {id:'situp',n:'ซิทอัพ 15 ครั้ง',sec:30,rep:15,g:2,c:{hun:-5,thi:-20,ene:-20},snd:'mwcloth',done:'ซิทอัพครบ 15 ครั้ง'},
  {id:'squat',n:'สควอต 20 ครั้ง',sec:40,rep:20,g:2,c:{hun:-5,thi:-25,ene:-25},snd:'mwcloth',done:'สควอตครบ 20 ครั้ง'},
  {id:'jack',n:'กระโดดตบ 30 ครั้ง',sec:30,rep:30,g:2,c:{hun:-5,thi:-30,ene:-25},snd:'step',done:'กระโดดตบครบ 30 ครั้ง'}];
 const busy=()=>L.ex?'กำลังออกกำลังกายอยู่':(L.sit?(L.sit.fl?'กำลังนั่งพักอยู่บนพื้น':L.sit.home?(L.sit.nap?'กำลังนอนหลับอยู่บน':'กำลังนั่งพักอยู่บน')+L.sit.w:(L.sit.nap?'กำลังงีบอยู่บนม้านั่ง':'กำลังนั่งพักอยู่บนม้านั่ง')):'');
 const exStart=id=>{try{const x=EX.find(q=>q.id===id);if(!x)return false;if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}const J=MW.sys.job;if(J&&J.active&&J.active()){MW.tell('คุณกำลังทำงานอยู่ เลิกงานก่อนค่อยมาออกกำลังกาย กด G ดูงาน');return false}
   const why=canDo();if(why){MW.tell(why);return false}if(L.sit)sitEnd(0);const now=Date.now();L.ex={id,x:S.x,y:S.y,t0:now,end:now+x.sec*1000,gap:x.sec*1000/x.rep,next:now+400,i:0};
   try{mpA('mwfit')}catch(e){}MW.tell('เริ่ม'+x.n+' ใช้เวลาประมาณ '+x.sec+' วินาที อยู่กับที่จนครบ ถ้าเดินออกไปเท่ากับหยุดกลางคัน');return true}catch(e){L.err++;MW.er('life','เริ่มออกกำลังกาย',e);return false}};
 const exTick=now=>{const e=L.ex;if(!e)return;const x=EX.find(q=>q.id===e.id);if(!x||!MW.inMw){L.ex=null;return}
  if(S.x!==e.x||S.y!==e.y){L.ex=null;MW.tell('คุณเดินออกมากลางคัน '+x.n+' ชุดนี้ไม่นับ');return}
  if(e.i<x.rep&&now>=e.next){e.i++;e.next+=e.gap;try{const A9=AUS();if(A9){if(x.snd==='step')A9.stepNow(.6)/* รอบ 226: ก้าวตามพื้นที่ยืนอยู่ */;else if(e.i%2===1)A9.fx(x.snd,0,.6)}}catch(er){}
   if(e.i%6===0){try{mpA('mwfit')}catch(er){}}}
  if(now<e.end)return;L.ex=null;L.exDone++;let g=0;try{const ST=STM();ST.set('exn',Math.min(1e6,(get('exn')||0)+1));g=gain(x.g);add(x.c);const A9=AUS();if(A9)A9.fx('mwgetup');mpA('mwup')}catch(er){L.err++;MW.er('life','จบชุดออกกำลังกาย',er)}
  MW.tell(x.done+' '+gainTxt(g)+' '+statusLine())};
 function fitMenu(){try{menu(FITT,EX.map(x=>({t:x.n+' ใช้เวลาประมาณ '+x.sec+' วินาที',k:x.id})).concat([{t:fitTxt(),a:'fit'},{t:'ปิดเมนู',a:'x'}]),{mw:'fit',ent:x=>{if(!x)return;if(x.a==='fit')return MW.tell(bodyLine(),1);mode='play';mn=null;if(x.k)exStart(x.k);else MW.tell('ปิดเมนู')}})}catch(e){L.err++;MW.er('life','เมนูลานออกกำลังกาย',e)}}
 /* ---------- ม้านั่ง ---------- */
 const NAPMAX=1800000;
 const sitStart=(nap,o)=>{try{o=o||{};if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}const J=MW.sys.job;if(J&&J.active&&J.active()){MW.tell('คุณกำลังทำงานอยู่ เลิกงานก่อนค่อยมา'+(o.w?(nap?'นอนบน':'นั่งบน')+o.w:'นั่งพัก')+' กด G ดูงาน');return false}
   if(nap&&get('ene')>=950){MW.tell('ตอนนี้คุณยังสดชื่นอยู่ '+(o.bed?'นอนไม่หลับ':'งีบไม่หลับ')+' ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์');return false}
   const was=!!L.sit;L.sit={x:S.x,y:S.y,nap:!!nap,t0:Date.now()};if(o.w){L.sit.w=o.w;L.sit.home=1;L.sit.bed=o.bed?1:0;return true}/* รอบ 211: เตียงและโซฟาในห้องคอนโด ระบบคอนโดเล่นเสียงและพูดเอง */if(!was){try{const A9=AUS();if(A9)A9.fx('mwcloth');mpA('mwsit')}catch(e){}}
   MW.tell(nap?'คุณเอนหลังพิงม้านั่ง หลับตางีบ ร่างกายได้พักจริง ความสดชื่นเพิ่มชั่วโมงละ 12.5 คะแนนตามเวลาจริง เดินออกเมื่อไรก็ตื่น ตอนนี้ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์':'คุณนั่งลงบนม้านั่งในสวน นั่งพักแล้วไม่เหนื่อยเพิ่ม เดินออกเมื่อไรก็ลุกได้เลย ตอนนี้ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์');return true}catch(e){L.err++;MW.er('life','นั่งม้านั่ง',e);return false}};
 const sitEnd=sayIt=>{const s=L.sit;if(!s)return;L.sit=null;if(s.home){try{const HM=MW.sys.home;if(HM&&HM.rose)HM.rose(s)}catch(e){}if(sayIt)MW.tell('คุณลุกจาก'+s.w+' ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์');return}if(s.fl){flUp(s,sayIt);return}/* รอบ 260: ลุกจากพื้น */try{const A9=AUS();if(A9)A9.fx('mwgetup');mpA('mwup')}catch(e){}if(sayIt)MW.tell((s.nap?'คุณตื่นและลุกจากม้านั่ง':'คุณลุกจากม้านั่ง')+' ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์')};
 const sitTick=now=>{const s=L.sit;if(!s)return;if(!MW.inMw){L.sit=null;return}if(S.x!==s.x||S.y!==s.y)return sitEnd(s.fl?0:1);/* รอบ 261: นั่งพื้นแล้วถูกพาย้ายที่ (เดินอัตโนมัติ ประตู) ลุกพร้อมเสียงลุก ไม่มีเสียงพูด */
  if(s.home){if(s.nap&&s.bed&&get('ene')>=1000){s.nap=false;MW.tell('คุณหลับเต็มอิ่มแล้ว ตื่นขึ้นมา ยังนอนอยู่บนเตียง ความสดชื่น 100 เปอร์เซ็นต์ เลือก ลุกจากเตียง ในเมนูห้อง')}return}
  if(s.nap&&(get('ene')>=950||now-s.t0>NAPMAX)){s.nap=false;MW.tell('คุณตื่นจากการงีบ ยังนั่งอยู่บนม้านั่ง ความสดชื่น '+pct('ene')+' เปอร์เซ็นต์')}};
 /* ---------- รอบ 260 ปรับรอบ 261 (ผู้บงการสั่ง 21 ธ.ค. 2569 15:29 ถึง 15:50 ให้ทำแบบเกมต้นแบบรอบ 222 ห้ามมั่ว): นั่งพื้นด้วยปุ่ม Z และเมนูท่าทางด้วยปุ่ม X ในโลกปัจจุบัน ----------
    กด Z นั่งลง ได้ยินเสียงตัวทรุดลงบนพื้นตรงนั้น (ไฟล์ fall ของแต่ละพื้นในชุดเสียงที่ผู้บงการส่งมา ตาราง ZSIT ใน audioSystem.js) กด Z อีกครั้งลุก ได้ยินเสียงลุก (levantar) ไม่มีเสียงพูดทั้งนั่งและลุก
    นั่งอยู่แล้วกดลูกศร ไม่ลุก ไม่ขยับ ได้ยินเสียงขยับตัว (bodymove) จะลุกต้องกด Z เท่านั้น (ตัวกั้นคำสั่งถาม key ของไฟล์นี้ก่อนระบบอื่น)
    นั่งพื้นใช้สถานะนั่งพักเดียวกับม้านั่ง (L.sit ช่อง fl = 1 และ st = เลขชุดเสียงเท้า) คนรอบตัวได้ยินเสียงเดียวกัน รหัส mwfd mwfu ตามด้วยเลขชุด และ mwzbm */
 const flIx=()=>{try{const A9=AUS();if(!A9||!A9.FSETS||!A9.fsetNow)return 0;const i=A9.FSETS.indexOf(A9.fsetNow());return i>=0?i:0}catch(e){return 0}};/* ชุดเสียงเท้าจริงของพื้นตรงที่ยืน ครอบคลุมพื้นของทุกย่าน (รอบ 260 ดูเฉพาะพื้นย่านรื่นรมย์) */
 const flName=()=>{try{const N=window.__SURF&&window.__SURF.SURFN,n=N?N[MW.surf(S.x,S.y)]:'';return typeof n==='string'&&n?n:'พื้น'}catch(e){return 'พื้น'}};
 const pubRide=()=>{try{const TN=MW.sys.train,RL=MW.sys.rail,IS=MW.sys.isle;return !!((TN&&TN.on&&TN.on())||(RL&&RL.on&&RL.on())||(IS&&IS.on&&IS.on()))}catch(e){return false}};/* อยู่บนรถไฟฟ้า รถไฟ เรือข้ามฟาก หรือรถตุ๊กตุ๊ก */
 const flUp=s=>{try{const A9=AUS(),i=s&&Number.isInteger(s.st)&&s.st>=0?s.st:flIx();if(A9)A9.fx('mwzup');mpA('mwfu'+i)}catch(e){L.err++;MW.er('life','ลุกจากพื้น',e)}L.flUpN=(L.flUpN||0)+1};
 const BMG=300,BMNET=1500;/* เสียงขยับตัวของตัวเองห่างกันอย่างน้อย 0.3 วินาที ส่งให้คนรอบตัวไม่เกินทุก 1.5 วินาทีและเฉพาะตอนมีคนอยู่ในระยะ 10 ก้าว (กฎเหล็กข้อ 13) */
 const bodyMove=()=>{try{const now=Date.now();if(now-(L.bmT||0)<BMG)return false;L.bmT=now;L.bmN=(L.bmN||0)+1;const A9=AUS(),q=A9&&A9.GRP9&&A9.GRP9.mwzbm?A9.GRP9.mwzbm[0]:0;
   if(q>0){let i=1+Math.floor(Math.random()*q);if(q>1&&i===L.bmI)i=i%q+1;L.bmI=i;A9.fxi('mwzbm',i)}if(now-(L.bmNT||0)>=BMNET&&A9&&A9.tyNear&&A9.tyNear()){L.bmNT=now;mpA('mwzbm')}return true}catch(e){L.err++;MW.er('life','ขยับตัวตอนนั่ง',e);return false}};
 const MVA={fwd:1,back:1,left:1,right:1};
 const key=a=>{try{const s=L.sit;if(!s||!s.fl||!MW.inMw||!MVA[a])return false;try{walk=false;goal=null;moveBlocked=true}catch(e){}bodyMove();return true}catch(e){L.err++;MW.er('life','ปุ่มตอนนั่งพื้น',e);return false}};/* moveBlocked = หยุดการเดินกดค้างของเกม กดค้างจึงได้ยินเสียงขยับตัวครั้งเดียว */
 const floorSit=()=>{try{if(!MW.inMw)return false;if(L.sit){sitEnd(0);return true}/* นั่งอยู่แล้ว (พื้น ม้านั่ง โซฟา เตียง) กด Z แล้วลุก มีเสียงลุก ไม่มีเสียงพูด */
   let rd=false;try{rd=!!(window.__MWRIDE&&window.__MWRIDE())}catch(e){}if(rd){MW.tell('คุณอยู่บนรถ ลงจากรถก่อนค่อยนั่งพื้น');return false}
   if(pubRide()){MW.tell('คุณอยู่บนรถหรือเรือ ลงก่อนค่อยนั่งพื้น');return false}
   if(L.ex){MW.tell('กำลังออกกำลังกายอยู่ ทำให้ครบชุดก่อน');return false}
   const J=MW.sys.job;if(J&&J.active&&J.active()){MW.tell('คุณกำลังทำงานอยู่ เลิกงานก่อนค่อยนั่งพัก กด G ดูงาน');return false}
   const i=flIx();L.sit={x:S.x,y:S.y,nap:false,t0:Date.now(),fl:1,w:'พื้น',st:i};try{walk=false;goal=null}catch(e){}L.flN=(L.flN||0)+1;
   try{const A9=AUS();if(A9){A9.fxi('mwzsit',(A9.ZSIT&&A9.ZSIT[A9.FSETS[i]])||1);if(A9.want9)A9.want9()}}catch(e){}mpA('mwfd'+i);return true}catch(e){L.err++;MW.er('life','นั่งพื้น',e);return false}};
 /* รอบ 261: ท่าของตัวละครที่ปุ่ม R บอก (ผู้บงการสั่ง 15:46 นั่งรถอยู่ห้ามบอกว่ายืนบนพื้น) คืน null = ยืนอยู่ ให้เกมบอกว่ายืนบนพื้นตามเดิม คืนข้อความว่าง = ที่อยู่บอกท่าแล้ว (รถไฟฟ้า รถไฟ เรือ รถตุ๊กตุ๊ก) */
 const postTxt=()=>{try{if(!MW.inMw)return null;const s=L.sit;
   if(s){if(s.fl)return 'นั่งอยู่บน'+flName();if(s.home)return (s.bed?'นอนอยู่บน':'นั่งอยู่บน')+(s.w||'ที่นั่ง');return s.nap?'งีบอยู่บนม้านั่ง':'นั่งอยู่บนม้านั่ง'}
   const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return 'นั่งอยู่ในรถ';const B9=MW.sys.bike;if(B9&&B9.on&&B9.on())return 'ขี่รถมอเตอร์ไซค์อยู่';const P9=MW.sys.phone;if(P9&&P9.riding&&P9.riding())return 'นั่งซ้อนท้ายวินมอเตอร์ไซค์อยู่';
   if(pubRide())return '';return null}catch(e){L.err++;MW.er('life','ท่าของตัวละคร',e);return null}};
 /* เมนูท่าทางและเสียง: เสียงในชุดเสียงที่ผู้บงการส่งมา (รอบ 261 แทนชุดรอบ 260) ชุดเสียง mwso ท่า เพศ รหัสคนรอบตัว mws ท่า เพศ ทุกท่าดังเท่ากัน คนรอบตัวได้ยิน 30 ก้าวเท่ากัน
    ท่าที่มีหลายไฟล์ (ตด จูบ กรน) สุ่มไฟล์ทุกครั้ง ทำท่าถัดไปได้เมื่อเสียงท่าก่อนจบแล้ว (อย่างน้อย 1.5 วินาที) เสียงไม่ทับกัน ไม่มีเสียงพูดหลังทำท่า */
 const EMOT='ท่าทางและเสียง';
 const EMO=[{k:'01',n:'บิดขี้เกียจ',s:'n'},{k:'02',n:'เรอ',s:'mf'},{k:'03',n:'ครางออกแรง',s:'mf'},{k:'04',n:'กระแอม',s:'mf'},{k:'05',n:'สูดหายใจเฮือก',s:'mf'},{k:'06',n:'เกาหัว',s:'n'},{k:'07',n:'ตบเบาๆ',s:'n'},{k:'08',n:'จุ๊ๆ ให้เงียบ',s:'mf'},{k:'09',n:'หาว',s:'mf'},{k:'10',n:'ถอนหายใจ',s:'mf'},{k:'11',n:'ไอติดๆ กัน',s:'mf'},{k:'12',n:'ทำเสียงขยะแขยง',s:'mf'},{k:'13',n:'ผิวปาก',s:'n'},{k:'15',n:'ตกใจ',s:'mf'},{k:'16',n:'ตบตัว',s:'n'},{k:'17',n:'หัวเราะ แบบ 1',s:'mf'},{k:'18',n:'หัวเราะ แบบ 2',s:'mf'},{k:'19',n:'หัวเราะ แบบ 3',s:'mf'},{k:'20',n:'ฮึดฮัด',s:'mf'},{k:'21',n:'หอบเหนื่อย',s:'mf'},{k:'22',n:'กัดฟันโกรธ',s:'mf'},{k:'23',n:'ครางเจ็บปวด',s:'mf'},{k:'24',n:'ถอนหายใจโล่งอก',s:'mf'},{k:'25',n:'หัวเราะชั่วร้าย',s:'mf'},{k:'26',n:'หัวเราะ แบบ 4',s:'f'},{k:'27',n:'หัวเราะ แบบ 5',s:'f'},{k:'28',n:'ตด',s:'n'},{k:'29',n:'ดีดนิ้ว',s:'n'},{k:'30',n:'จูบ',s:'n'},{k:'31',n:'ตบหน้า',s:'n'},{k:'32',n:'กรน',s:'n'}];/* s = เพศที่มีเสียง n เสียงเดียวทั้งสองเพศ mf แยกผู้ชายผู้หญิง f มีเฉพาะผู้หญิง (เมนูของตัวละครผู้ชายไม่มีท่านี้) */
 const EMOCD=1500;
 const fem=()=>{try{return S.sex==='f'}catch(e){return false}};
 const emoX=(e,f)=>e.s==='n'?'n':(f?(e.s.indexOf('f')>=0?'f':''):(e.s.indexOf('m')>=0?'m':''));
 const emoG=(e,f)=>{const x=emoX(e,f);return x?'mwso'+e.k+x:''};
 const emoC=(e,f)=>{const x=emoX(e,f);return x?'mws'+e.k+x:''};
 const emoL=f=>EMO.filter(e=>!!emoX(e,f===undefined?fem():f));
 const emoFiles=g=>{const A9=AUS(),q=A9&&A9.GRP9?A9.GRP9[g]:null,o=[];if(q)for(let i=1;i<=q[0];i++)o.push('r_'+g+'_'+i);return o};
 const emoWant=k=>{try{const U=window.__AUDIO,e=EMO.find(q=>q.k===k),g=e?emoG(e,fem()):'';if(!U||!U.knWant||!U.KN||!g)return 0;const nd=emoFiles(g).filter(n=>U.KN.url[n]&&!U.KN.buf[n]);if(nd.length)U.knWant(nd,1);return nd.length}catch(e){return 0}};/* ถอดรหัสเฉพาะท่าที่เลือก (หน่วยความจำเสียง B260-01) */
 const emoDur=g=>{try{const U=window.__AUDIO;return Math.max(0,...emoFiles(g).map(n=>+(U.KN.dur[n])||0))}catch(e){return 0}};
 const emoOn=()=>!!(L.emT0&&Date.now()-L.emT0<120000);
 const emote=k=>{try{const e=EMO.find(q=>q.k===k);if(!e||!MW.inMw)return false;const now=Date.now(),f=fem(),g=emoG(e,f);if(!g)return false;
   if(L.sit&&L.sit.nap){MW.tell('คุณกำลังหลับอยู่ ลุกก่อนค่อยทำท่า');return false}
   const A9=AUS();if(now<(L.emU||0))L.emCut=(L.emCut|0)+1;L.emT=now;L.emT0=now;L.emN=(L.emN||0)+1;L.emK=k;L.emU=now+Math.max(EMOCD,Math.round(emoDur(g)*1000)+200);emoWant(k);if(A9)(A9.fxc?A9.fxc(g,'emo'):A9.fx(g));mpA(emoC(e,f));return true}/* รอบ 262 (ผู้บงการสั่ง 21 ธ.ค. 2569 19:49 กดซ้ำๆ ได้เลย อยากทำเร็วๆ ก็ทำเลย บั๊ก B262-05): ไม่ให้รอเสียงท่าก่อนจบแล้ว ท่าใหม่ตัดเสียงท่าก่อนหน้า (fxc) เสียงไม่ทับกัน คนรอบตัวก็ตัดแบบเดียวกัน (ช่อง pe ของ plAct) emU เหลือไว้นับว่ากดก่อนเสียงเดิมจบกี่ครั้ง (emCut) */catch(er){L.err++;MW.er('life','ท่าทาง '+k,er);return false}};
 function emoMenu(){try{if(!MW.inMw)return;L.emT0=Date.now();const it9=emoL().map(e=>({t:e.n,k:e.k})).concat([{t:'ปิดเมนู',a:'x'}]),i9=Math.max(0,it9.findIndex(x=>x.k&&x.k===L.emK));/* รอบ 262: เปิดเมนูที่ท่าล่าสุด กด X แล้ว Enter ทำท่าเดิมซ้ำได้เร็ว */menu(EMOT+' เลือกแล้วกด Enter คนรอบตัวได้ยิน',it9,{i:i9,mw:'emo',ent:x=>{if(!x)return;mode='play';mn=null;if(x.k)emote(x.k);else MW.tell('ปิดเมนู')}})}catch(e){L.err++;MW.er('life','เมนูท่าทาง',e)}}
 /* ข่าว F5 และคู่มือ U ของรอบ 260 (คัดลอกตัววางข่าวของรอบ 257 ใน farmSystem.js) */
 const H260='รอบ 260: นั่งพื้น ท่าทางและเสียง และเสียงพิมพ์ในโลกปัจจุบัน',TT260='นั่งพื้นและท่าทางในโลกปัจจุบัน รอบ 260';
 const NB260=['กด Z ในโลกปัจจุบัน นั่งลงกับพื้นตรงที่ยืนอยู่ ได้ยินเสียงของพื้นตรงนั้น นั่งพักแล้วไม่เหนื่อยเพิ่ม กด Z อีกครั้งหรือเดินแล้วลุกขึ้น','กด X เปิดเมนูท่าทางและเสียง เลือกหัวเราะ ปรบมือ ดีดนิ้ว หาว ถอนหายใจ ไอ จาม เรอ หรือตด แล้วกด Enter เสียงคนตรงตามเพศของตัวละคร','คนรอบตัวได้ยินเสียงนั่ง เสียงลุก และเสียงท่าทางของคุณตามระยะจริง','พิมพ์แชทอยู่ คนที่ยืนข้างคุณได้ยินเสียงแป้นพิมพ์ ตอนพิมพ์รหัสผ่านไม่มีเสียงให้คนอื่นได้ยิน','บนโทรศัพท์ ใช้ปุ่ม นั่งลงหรือลุกขึ้น และปุ่ม ท่าทางและเสียง ในเมนูโทรศัพท์','ประกาศโดย รักษ์ขนม'];
 const GD260=['นั่งพื้น: กด Z ในโลกปัจจุบัน ตัวละครทรุดลงนั่งกับพื้นตรงที่ยืนอยู่ ได้ยินเสียงตัวทรุดลงบนพื้นนั้น เช่น หญ้า กรวด คอนกรีต ปูน กระเบื้อง ไม้ โลหะ หรือพรม ไม่มีเสียงพูด','นั่งอยู่แล้วกดลูกศร ตัวละครไม่ลุกและไม่ขยับไปไหน ได้ยินเสียงขยับตัว จะลุกต้องกด Z อีกครั้งเท่านั้น ได้ยินเสียงลุกขึ้นยืน ระหว่างนั่งพักความสดชื่นไม่ลด','กด R ตอนนั่งอยู่ เกมบอกว่านั่งอยู่บนพื้นไหน ตอนอยู่ในรถหรือบนมอเตอร์ไซค์บอกว่านั่งอยู่ในรถหรือขี่รถอยู่ ไม่บอกว่ายืน','นั่งพื้นไม่ได้ตอนอยู่บนรถ เรือ รถไฟ ตอนออกกำลังกาย และตอนกำลังทำงาน','ท่าทางและเสียง: กด X เลือกท่าด้วยลูกศรขึ้นลง แล้วกด Enter ตัวละครผู้ชายมี 29 ท่า ผู้หญิงมี 31 ท่า เช่น หัวเราะหลายแบบ หาว ถอนหายใจ ไอ ผิวปาก ตกใจ เกาหัว กรน จูบ ดีดนิ้ว และตด เสียงคนเป็นเสียงผู้ชายหรือผู้หญิงตามเพศของตัวละคร ทุกท่าดังเท่ากัน','ท่าที่มีหลายเสียง เช่น ตด จูบ และกรน ได้ยินเสียงไม่ซ้ำกันทุกครั้ง ทำท่าถัดไปได้เมื่อเสียงท่าก่อนจบแล้ว','คนรอบตัวได้ยินเสียงนั่ง ลุก ขยับตัว และท่าทางเป็นเสียงเดียวกับที่คุณได้ยิน ได้ยินไกล 30 ก้าวเท่ากันทุกท่า ในห้องพักคอนโดคนข้างนอกไม่ได้ยิน','เสียงพิมพ์: พิมพ์ในช่องพิมพ์ได้ยินเสียงกดแป้นพิมพ์จริงทีละแป้น แป้นเว้นวรรคและแป้นลบมีเสียงของตัวเอง ในโลกปัจจุบันคนที่ยืนห่างไม่เกิน 10 ก้าวได้ยินเสียงพิมพ์ของคุณ ช่องรหัสผ่านไม่มีเสียงให้คนอื่นได้ยิน','โทรศัพท์: เมนูโทรศัพท์มีปุ่ม นั่งลงหรือลุกขึ้น (Z) และปุ่ม ท่าทางและเสียง (X) แผงปุ่มสัมผัสมีปุ่ม นั่งหรือลุก และปุ่ม ท่าทาง'];/* รอบ 261: คู่มือบอกวิธีใช้ปัจจุบัน ข่าว F5 ของรอบ 260 เก็บไว้ตามจริง */
 const H261='รอบ 261: นั่งพื้น ลุก ขยับตัว ท่าทาง และเสียงพิมพ์ ใช้เสียงจริงชุดใหม่ทั้งหมด';
 const NB261=['กด Z นั่งลงกับพื้น ได้ยินเสียงตัวทรุดลงบนพื้นตรงนั้น กด Z อีกครั้งลุกขึ้น ไม่มีเสียงพูด','นั่งอยู่แล้วกดลูกศร ได้ยินเสียงขยับตัว ไม่ลุก จะลุกต้องกด Z','กด X ท่าทางและเสียง มีท่าใหม่หลายสิบท่า ทุกท่าดังเท่ากันและคนรอบตัวได้ยินไกลเท่ากัน รวมตด','เสียงผู้เล่นคนอื่นไม่อับแล้ว คนรอบตัวได้ยินเสียงเดียวกับที่คุณได้ยิน','เสียงพิมพ์เป็นเสียงกดแป้นพิมพ์จริงทีละแป้น','กด R ตอนนั่งอยู่หรืออยู่ในรถ เกมบอกว่านั่งอยู่ ไม่บอกว่ายืน','ประกาศโดย รักษ์ขนม'];
 const oldR260=(n,r)=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<r};
 const nPut260=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r243'))return 0;const gd='r260',o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR260(n,260)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-21',c:[C_MAP,C_ITEM],gd,h:H260,b:NB260.slice()});return 1}catch(e){L.err++;MW.er('life','ข่าวรอบ 260',e);return 0}};
 const newsOk260=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r260');return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR260(x,260)||!/^r2\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 const nPut261=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r260'))return 0;const gd='r261',o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR260(n,261)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-21',c:[C_MAP,C_ITEM],gd,h:H261,b:NB261.slice()});return 1}catch(e){L.err++;MW.er('life','ข่าวรอบ 261',e);return 0}};/* รอบ 261: วางหลังข่าวรอบ 260 */
 const newsOk261=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r261');return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR260(x,261)||!/^r2\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 /* รอบ 262: ข่าว F5 และคู่มือ U (คัดลอกตัววางข่าวรอบ 261) */
 /* รอบ 263 (B263-07): กฎ l_news260 ถึง 262 ไม่ตัดสินใน 15 วินาทีแรกหลังเข้าโลกปัจจุบัน เพราะตัววางข่าวแต่ละรอบเลื่อนลำดับต่อกันเป็นทอดทุก 2 วินาที วัดจริงเรียงเสร็จราว 11 วินาที ตรวจตอนเข้าจึงฟ้องเท็จ (ด่านรถไฟสองชุดไม่ผ่านเท็จ) หลังจากนั้นตัดสินเข้มเหมือนเดิม */
 const H262='รอบ 262: เสียงอ่านไม่ช้า เสียงในรถคันเดียวกัน เสียงคนอื่นขยับตามจริง กดตัวอักษรได้ทุกเมนู',TT262='เสียงอ่าน เสียงในรถ และการกดตัวอักษร รอบ 262';
 const NB262=['ข้อความที่เกมอ่านให้ฟังมาทันเหตุการณ์ ไม่ค้างแล้วมาพูดทีหลัง ระหว่างเดินหรือกดปุ่มต่อเนื่องก็ได้ยินภายในไม่กี่วินาที ข้อความที่เก่าเกินไปไม่พูดซ้ำทีหลัง ยังเลื่อนอ่านในประวัติข้อความได้','นั่งรถคันเดียวกับเพื่อน เสียงท่าทางและเสียงพิมพ์ของเพื่อนดังอยู่ในรถกับคุณ ไม่ทึบเหมือนอยู่ข้างนอก คนที่อยู่นอกรถได้ยินเสียงคนในรถทึบลงตามตัวรถ','คนอื่นทำเสียงยาวแล้วคุณเดินหรือวิ่งผ่าน เสียงย้ายซ้ายขวาและดังเบาตามตำแหน่งจริงตลอดเวลา ไม่ค้างอยู่ที่เดิม เสียงอสูรก็ตามตัวอสูร','ทุกเมนูกดตัวอักษรตัวแรกของรายการเพื่อกระโดดไปรายการนั้นได้ เหมือนในกระเป๋า กดตัวเดิมซ้ำไปรายการถัดไป','กด X ทำท่าทางซ้ำได้ทันทีไม่ต้องรอ เมนูเปิดที่ท่าล่าสุด เสียงท่าทางดังขึ้น เสียงนั่งและลุกดังขึ้น','เปิดปิดกระเป๋ารัวๆ ได้ยินเสียงครบทุกครั้ง','ตอบกลับแชทได้แล้ว อ่านแชทด้วยปุ่มวงเล็บเหลี่ยม แล้วกด Delete เลือกตอบกลับ คนอื่นได้ยินว่าคุณตอบใคร พร้อมข้อความของเขาและข้อความของคุณ ข้อความส่วนตัวที่เข้ามาก็ตอบกลับได้แล้ว ส่งกลับถึงคนนั้นคนเดียว','ข้อความประจำวันที่ F4 เปลี่ยนเป็นเรื่องที่อัปเดตรอบนี้ ข่าวเก่าอยู่ใน F5 ครบ','ประกาศโดย รักษ์ขนม'];
 const GD262=['เสียงอ่าน: ข้อความเบื้องหลังพูดภายในราว 2.5 วินาทีหลังเกิดเหตุการณ์ แม้คุณกำลังเดินหรือกดปุ่มอยู่ ข้อความที่รอนานเกินอายุของมันไม่พูดทีหลัง ยังอยู่ในประวัติข้อความ กดวงเล็บเหลี่ยมเลื่อนอ่านได้','รถคันเดียวกัน: คนขับและผู้โดยสารได้ยินเสียงของกันและกันเต็มเสียงในห้องโดยสาร ผู้โดยสารเบาะหน้าอยู่ซ้ายมือคนขับ เสียงประตู แตร กระจก และเครื่องยนต์ยังดังที่ตัวรถ','คนนอกรถ: ได้ยินเสียงตัวคนที่นั่งในรถทึบและเบาลงตามตัวรถ ถ้าคุณนั่งอยู่ในรถอีกคัน ก็ได้ยินทึบลงอีกชั้นตามรถของคุณ','เสียงตามตำแหน่ง: เสียงยาวของคนอื่นและเสียงร้องของอสูรปรับซ้ายขวา ความดัง และความทึบตามตำแหน่งจริงทุก 0.1 วินาทีจนเสียงจบ ถ้าเขาเดิน เสียงก็ตามตัวเขาไป','กดตัวอักษร: เปิดเมนูไหนก็ได้ กดตัวอักษรไทยตัวแรกของรายการ ตัวชี้กระโดดไปรายการนั้นและอ่านให้ฟัง ชื่อที่ขึ้นต้นด้วยสระนำค้นด้วยสระหรือพยัญชนะตัวถัดไปได้ ไม่มีรายการที่ขึ้นต้นด้วยตัวนั้นเกมบอกว่าไม่มี หน้าต่างพิมพ์จำนวน แป้นแถวตัวเลขยังเป็นตัวเลข','ท่าทาง: กด X แล้ว Enter ทำท่าซ้ำได้ทันที ท่าใหม่ตัดเสียงท่าก่อนหน้า เสียงไม่ทับกัน คนรอบตัวได้ยินแบบเดียวกัน','ตอบกลับแชท: เลื่อนอ่านแชทด้วยปุ่มวงเล็บเหลี่ยม ภายใน 5 นาทีหลังอ่านกด Delete (บนโทรศัพท์ใช้ปุ่ม Del หรือเมนู ตอบกลับแชทที่เพิ่งอ่าน) เมนูเด้งขึ้น เลือก ตอบกลับ แล้ว Enter พิมพ์ข้อความแล้ว Enter ส่งในแชทเดียวกับข้อความเดิม คนอื่นได้ยินว่า ตอบกลับ ชื่อ พร้อมข้อความเดิมของเขาและข้อความของคุณ ข้อความส่วนตัวที่เข้ามาก็ตอบกลับได้ (รอบ 263) เมนูมี ตอบกลับ ชื่อ ทางข้อความส่วนตัว ข้อความส่งถึงคนนั้นคนเดียว ข้อความส่วนตัวที่มาก่อนเข้าเกมครั้งนี้ตอบกลับไม่ได้ ส่งใหม่ได้ที่ Shift F1'];
 const nPut262=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r261'))return 0;const gd='r262',o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR260(n,262)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
   if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-21',c:[C_SYS,C_MAP],gd,h:H262,b:NB262.slice()});return 1}catch(e){L.err++;MW.er('life','ข่าวรอบ 262',e);return 0}};
 const newsOk262=()=>{try{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;const n=NEWS.find(x=>x&&x.gd==='r262');return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR260(x,262)||!/^r2\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)}catch(e){return false}};
 const gOpen262=()=>{try{menu('คู่มือ '+TT262,GD262.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'r262guide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){L.err++;MW.er('life','คู่มือรอบ 262',e)}};
 const gPut262=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r262!==gOpen262){G0.r262=gOpen262;f++}}catch(e){}try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT262);if(!e){GX.push([TT262,GD262.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD262.length||e[1].some((t,i)=>t!==GD262[i])){e[1]=GD262.slice();f++}}}catch(e){}return f};
 const gOpen260=()=>{try{menu('คู่มือ '+TT260,GD260.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'emoguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){L.err++;MW.er('life','คู่มือรอบ 260',e)}};
 const gPut260=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r260!==gOpen260){G0.r260=gOpen260;f++}if(G0.r261!==gOpen260){G0.r261=gOpen260;f++}/* รอบ 261: ข่าวรหัส gd r261 เปิดคู่มือเดียวกัน (คู่มือ GD260 เขียนใหม่ตามพฤติกรรมรอบ 261 แล้ว) บั๊ก B261-10 */}catch(e){}try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT260);if(!e){GX.push([TT260,GD260.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD260.length||e[1].some((t,i)=>t!==GD260[i])){e[1]=GD260.slice();f++}}}catch(e){}return f};
 function benchMenu(){try{menu(BENCHT,[{t:'นั่งพักบนม้านั่ง',a:'sit'},{t:'งีบหลับบนม้านั่ง',a:'nap'},{t:'ฟังร่างกาย '+statusLine(),a:'st'},{t:'ปิดเมนู',a:'x'}],{mw:'bench',ent:x=>{if(!x)return;if(x.a==='st')return MW.tell(bodyLine(),1);mode='play';mn=null;if(x.a==='sit')sitStart(0);else if(x.a==='nap')sitStart(1);else MW.tell('ปิดเมนู')}})}catch(e){L.err++;MW.er('life','เมนูม้านั่ง',e)}}
 function lapPt(){lapInfo()}
 const HND={mwlap:lapPt,mwbench:benchMenu,mwfit:fitMenu};
 const DO={mwlap:'ฟังวิธีเดินออกกำลังกายรอบสวน',mwbench:'นั่งพักหรืองีบบนม้านั่ง',mwfit:'เลือกท่าออกกำลังกาย'};
 const BAD=/undefined|NaN|\[object|\bnull\b|นิยาย|ผู้พัฒนา|ผู้ดูแลเกม/;
 const ALLT=()=>[EATT,STATT,FITT,BENCHT,'นั่งพักบนม้านั่ง','งีบหลับบนม้านั่ง',EMOT,'กำลังนั่งพักอยู่บนพื้น',H260,TT260,H261,'คุณอยู่บนรถหรือเรือ ลงก่อนค่อยนั่งพื้น','นั่งอยู่บนม้านั่ง','งีบอยู่บนม้านั่ง','นั่งอยู่ในรถ','ขี่รถมอเตอร์ไซค์อยู่','นั่งซ้อนท้ายวินมอเตอร์ไซค์อยู่'].concat(EMO.map(e=>e.n),NB260,GD260,NB261,[H262,TT262],NB262,GD262).concat(...NK.map(k=>NTX[k].slice(1)),Object.values(NOGO),Object.values(NN),EX.map(x=>x.n),EX.map(x=>x.done),Object.values(DO),[fitLv(0),fitLv(300),fitLv(500),fitLv(700),fitLv(900)]);
 const selfT=()=>{const F=[];const T=(c,w)=>{if(!c)F.push(w)};
  T(lvl(1000)===0&&lvl(501)===0&&lvl(500)===1&&lvl(300)===2&&lvl(150)===3&&lvl(1)===3&&lvl(0)===4,'เกณฑ์ของค่าร่างกายผิด');
  T(NK.every(k=>NTX[k].length===5&&NOGO[k]&&RATE.awake[k]<0&&Number.isFinite(RATE.away[k])),'ตารางค่าของร่างกายไม่ครบ');
  T(Object.keys(FOOD).every(k=>{const f=FOOD[k];return NK.some(q=>f[q]>0)&&GRPOK(f.s)&&NK.every(q=>f[q]===undefined||(Number.isInteger(f[q])&&Math.abs(f[q])<=800))}),'ตารางของกินผิด');/* รอบ 218: เพดานต่อชิ้น 80 คะแนน (น้ำดื่มขวด 1.5 ลิตร 75 คะแนน แบ่งดื่ม 8 ครั้ง) เดิม 50 */
  T(Object.keys(SIPS).every(k=>FOOD[k]&&FOOD[k].d&&SIPS[k]>=2&&SIPS[k]<=10&&NK.some(q=>part(k,FOOD[k])[q]>0))&&part('rice',FOOD.rice)===FOOD.rice,'ตารางขวดที่ดื่มได้หลายครั้งผิด');
  T(EX.every(x=>x.sec>=10&&x.rep>0&&x.g>0&&x.g<=FCAP&&(x.snd==='step'||GRPOK(x.snd))),'ตารางท่าออกกำลังกายผิด');
  T(fitLv(0)==='อ่อนแอ'&&fitLv(350)==='ปานกลาง'&&fitLv(1000)==='ระดับนักกีฬา'&&dayNo(Date.UTC(2026,11,6,17,0)-0)===dayNo(Date.UTC(2026,11,6,17,0))&&dayNo(Date.UTC(2026,11,6,16,59))+1===dayNo(Date.UTC(2026,11,6,17,0)),'ระดับสมรรถภาพหรือการนับวันตามเวลาไทยผิด');
  return F};
 function GRPOK(g){try{const A9=AUS();return !A9||!A9.GRP9||!!A9.GRP9[g]}catch(e){return false}}
 const put=()=>MW.npcPut(HND,DO);
 MW.reg('life',{die,edge,FITKEEP,REVIVE,eatSnd,EATQ,L,NK,NN,RATE,FOOD,EX,CAFMAX,FCAP,LAPM,LAPSTEP,get,pct,lvl,dayNo,fitNow,fitF,fitLv,fitTxt,gain,gainTxt,statusLine,bodyLine,canDo,add,step,needTick,eat,eatMenu,eatItems,edible,effTxt,statMenu,lapTick,lapInfo,exStart,exTick,fitMenu,sitStart,sitEnd,sitTick,benchMenu,busy,floorSit,flUp,flIx,flName,EMO,EMOT,EMOCD,emote,emoMenu,emoOn,emoWant,emoG,emoC,H260,NB260,TT260,GD260,nPut260,newsOk260,gOpen260,gPut260,/* รอบ 260 */key,bodyMove,postTxt,pubRide,MVA,BMG,BMNET,emoX,emoL,emoFiles,emoDur,H261,NB261,nPut261,newsOk261,/* รอบ 261 */H262,TT262,NB262,GD262,nPut262,newsOk262,gOpen262,gPut262,/* รอบ 262 */selfT,ALLT,HND,DO,put,
  init:()=>{put();gPut260();gPut262();window.__MWPOST=postTxt},
  tick:now=>{try{if(now-(L.nwT||0)>=2000){L.nwT=now;gPut260();gPut262();if(MW.started){nPut260();nPut261();nPut262()}}}catch(e){}/* รอบ 260: ข่าวและคู่มือ */if(!MW.inMw){if(L.ex)L.ex=null;if(L.sit)L.sit=null;L.live=0;return}try{needTick(now)}catch(e){L.err++;MW.er('life','ค่าของร่างกาย',e)}try{lapTick(now);exTick(now);sitTick(now)}catch(e){L.err++;MW.er('life','ออกกำลังกาย',e)}},
  enter:()=>{L.live=0;L.T=0;L.lap.seq=[];L.lap.last=-1},
  leave:()=>{L.live=0;L.ex=null;L.sit=null;L.lap.seq=[];L.lap.last=-1},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ชีวิตประจำวัน: '+w));ALLT().forEach(t=>{if(MW.txtBad(t)||BAD.test(t))is.push('โลกปัจจุบัน ชีวิตประจำวัน: ข้อความเสีย '+String(t).slice(0,40))})}catch(e){is.push('โลกปัจจุบัน ชีวิตประจำวัน: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'life'},o||{}));
 R('l_npc','จุดออกกำลังกาย ม้านั่ง และทางเดินรอบสวน กด Enter ได้',()=>MW.npcOk(HND,DO),()=>{put()});
 R('l_self','ข้อทดสอบตัวเองของค่าร่างกาย ของกิน และท่าออกกำลังกาย',()=>selfT().length===0,null,{s:1});
 R('l_op','เครื่องดื่มขวดที่เปิดแล้ว: เป็นชนิดที่ดื่มได้หลายครั้ง และจำนวนครั้งที่เหลือน้อยกว่าจำนวนครั้งของขวด (รอบ 215)',()=>{const ST=STM();if(!ST||!ST.has())return true;const o=ST.get('op');return !o||Object.keys(o).every(k=>SIPS[k]>0&&o[k]>0&&o[k]<SIPS[k])},()=>{const ST=STM();if(ST&&ST.has())ST.tx(d=>{const o=d.op&&typeof d.op==='object'?d.op:(d.op={});Object.keys(o).forEach(k=>{if(!(SIPS[k]>0)||!(o[k]>0))delete o[k];else if(o[k]>=SIPS[k])o[k]=SIPS[k]-1});return true})},{g:1500});
 R('l_cap','ไฟล์เสียงเปิดปิดฝาขวดอยู่ในชุดเสียงพร้อมที่มา',()=>{const KB=window.__AUDIO&&window.__AUDIO.KNBY;return !KB||(!!KB[CAPO]&&!!KB[CAPC]&&!!KB[FALLS])},null,{s:1});
 R('l_dead','ความอิ่มและน้ำในร่างกายไม่ค้างที่ศูนย์ (หมดแล้วต้องหมดสติและฟื้นที่ระดับกลาง รอบ 216)',()=>{const ST=STM();return !MW.inMw||!ST||!ST.has()||!(get('hun')<=0||get('thi')<=0)},()=>{die(get('thi')<=0?'thi':'hun')},{g:6000});
 R('l_err','ระบบชีวิตประจำวันไม่ผิดพลาด',()=>L.err===0,null);
 R('l_fit','สมรรถภาพร่างกายไม่ลดตามเวลา ค่าที่ได้ยินตรงกับค่าในเซฟ (รอบ 245 ผู้บงการสั่งให้กำลังกายไม่ลดอีก)',()=>{const f=get('fit');return f===null||fitNow()===f},null);
 R('l_ex','ออกกำลังกายและนั่งม้านั่งได้เฉพาะตอนอยู่ในโลกปัจจุบัน และไม่ทำสองอย่างพร้อมกัน',()=>(MW.inMw||(!L.ex&&!L.sit))&&!(L.ex&&L.sit),()=>{if(!MW.inMw){L.ex=null;L.sit=null}else if(L.ex&&L.sit)L.sit=null},{g:1500});
 R('l_fl260','นั่งพื้นอยู่ ตำแหน่งตรงกับที่นั่งและอยู่ในโลกปัจจุบัน เลขชุดพื้นถูกรูป (รอบ 260)',()=>!L.sit||!L.sit.fl||(MW.inMw&&L.sit.x===S.x&&L.sit.y===S.y&&Number.isInteger(L.sit.st)&&L.sit.st>=-1),()=>{L.sit=null},{g:1500});  R('l_emo260','ท่าทางทุกท่ามีชุดเสียงของทุกเพศที่ท่านั้นมี รหัสคนรอบตัวลงทะเบียนแล้ว ชุดเสียงที่เมนูใช้ตรงกับชุดเสียงท่าทางทั้งหมด ผู้ชาย 29 ท่า ผู้หญิง 31 ท่า และเวลาทำท่าไม่อยู่ในอนาคต (รอบ 260 ปรับรอบ 261)',()=>{const A9=AUS(),U=window.__AUDIO;return !!A9&&!!A9.GRP9&&!!U&&!!U.PLA&&EMO.every(e=>[0,1].every(f=>{const g=emoG(e,f);return !g||(!!A9.GRP9[g]&&!!U.PLA[emoC(e,f)])}))&&emoL(false).length===29&&emoL(true).length===31&&(!A9.EG||new Set([].concat(...EMO.map(e=>[emoG(e,0),emoG(e,1)].filter(Boolean)))).size===A9.EG().length)&&!(L.emT>Date.now()+1000)&&!(L.emU>Date.now()+60000)},()=>{if(L.emT>Date.now()+1000)L.emT=0;if(L.emU>Date.now()+60000)L.emU=0;try{const A9=AUS();if(A9&&A9.reg)A9.reg()}catch(e){}},{g:3000});  R('l_key261','ตัวกั้นคำสั่งถามระบบชีวิตก่อน (นั่งพื้นอยู่แล้วกดลูกศรไม่ลุก ได้ยินเสียงขยับตัว) และปุ่ม R ถามท่าของตัวละครจากระบบชีวิต (รอบ 261)',()=>window.__MWPOST===postTxt&&MW.hwKey===(MW.sys.body&&MW.sys.body.hwKey)&&/LF9\.key\(a\)/.test(String(MW.hwKey)),()=>{window.__MWPOST=postTxt},{g:3000});  R('l_news262','ข่าวรอบ 262 อยู่ใน F5 เหนือข่าวรอบก่อน และคู่มือของรหัส r262 อยู่ในคู่มือ U (รอบ 262)',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r261')||(newsOk262()&&!!window.__GOPEN&&window.__GOPEN.r262===gOpen262),()=>{nPut262();gPut262()},{g:2500});  R('l_news261','ข่าวรอบ 261 อยู่ใน F5 เหนือข่าวรอบก่อน และคู่มือของรหัส r261 อยู่ในคู่มือ U (รอบ 261)',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r260')||(newsOk261()&&!!window.__GOPEN&&window.__GOPEN.r261===gOpen260),()=>{nPut261();gPut260()},{g:2500});  R('l_news260','ข่าวรอบ 260 อยู่ใน F5 เหนือข่าวรอบก่อน และคู่มือรอบ 260 อยู่ในคู่มือ U (รอบ 260)',()=>!MW.started||Date.now()-MW.started<15000||typeof NEWS==='undefined'||!NEWS.some(n=>n&&n.gd==='r243')||(newsOk260()&&!!window.__GOPEN&&window.__GOPEN.r260===gOpen260),()=>{nPut260();gPut260()},{g:2500});  R('l_exend','ชุดออกกำลังกายไม่ค้างเกินเวลาของท่า',()=>!L.ex||Date.now()<L.ex.end+15000,()=>{L.ex=null},{g:3000});
 R('l_tick','ค่าของร่างกายถูกคิดต่อเนื่องระหว่างอยู่ในโลกปัจจุบัน',()=>{const ST=STM();return !MW.inMw||!ST||!ST.has()||!MW.started||document.hidden||Date.now()-MW.started<15000||Date.now()-L.T<15000},()=>{L.T=0},{g:5000});
 R('l_food','ของกินทุกอย่างที่กินได้อยู่ในรายการของของร่าง',()=>{const ST=STM();return !ST||Object.keys(FOOD).every(k=>!!ST.MWI[k])&&!!ST.MWI.noodle},null,{s:1});
})()}catch(e){console.error('R209 life',e);try{bugLog('รอบ 209','ชีวิตประจำวันโลกปัจจุบันตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('life','ตั้งไฟล์',e)}catch(x){}}
