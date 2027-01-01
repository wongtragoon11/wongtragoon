/* ===== รอบ 376 โลกปัจจุบัน ไฟล์ src/modern/systems/peopleSystem.js ชาวเมืองที่ใช้ชีวิตจริง และเสียงพูดที่ทยอยโหลดทีละประโยค
   ผู้บงการสั่ง 1 ม.ค. 2570 02:26 "npc ทุกคนต้องมีเสียงพูดแล้วเสียงห้ามซ้ำกัน แล้วคำใหม่ต้องโหลดมาตลอดเวลา ... ไม่ต่ำกว่า 10,000 ประโยค แล้วต้องไปตามสถานการณ์ห้ามมั่ว แล้วสนทนากันได้ ไปไหนมาไหนได้
     ใช้ชีวิตทุกอย่างเหมือนพวกเรา ... ขับรถ ... มาจอดหน้าเซเว่น ... ไปซื้อของ ... ล็อคไว้ในแกนกลางห้ามมั่ว" (กฎเหล็กเรื่องคนในเกมมีเสียงของตัวเอง ฉบับเต็ม docs/rules/core-full.md)
   1 เสียงพูด (VX): สารบัญ voice/index.json ถามซ้ำทุก 10 นาที ชุดของแต่ละคนชื่อมีลายนิ้วมือ คำใหม่จึงมาถึงโดยไม่ต้องอัปเดตเกม ประโยคหนึ่งโหลดเฉพาะช่วงไบต์ของมันตอนใกล้จะพูด
     ลงทะเบียนกับเครื่องเสียงเป็นชื่อชั่วคราว (HOOK.voxPut) เล่นตามตำแหน่งด้วย HOOK.voxAt ตัวเดียวกับเสียงผู้คนรอบ 319 เก็บไว้ไม่เกิน 90 ประโยค เกินแล้วคืนประโยคที่ไม่ได้ใช้นานสุด เน็ตล่มหรือไฟล์หาย = เงียบ ไม่ค้าง ไม่ฟ้อง
   2 ชาวเมือง 48 คน (ตาราง CIT เขียนจาก tools/voice/cast376.js) แบ่งอยู่ตามเมืองที่มีร้านสะดวกซื้อและถนน ทุกเมืองได้เองจากตารางร้านและกราฟถนนจริง (กฎเหล็กข้อ 55 ไม่ผูกกับเมืองไหน)
     ใครออกมาตอนไหนคิดจากเวลาเซิร์ฟเวอร์กับแฮช ทุกเครื่องเห็นคนเดียวกันมาร้านในช่องเวลาเดียวกัน คนที่มีรถขับมาในจราจรจริง (trafficSystem.js ช่อง cz) จอดชิดขอบทางหน้าร้าน ลงรถ เดินเข้าร้าน
     หยิบของ จ่ายเงิน คุยกับพนักงาน เดินออก เจอชาวเมืองอีกคนหน้าร้านก็คุยกัน แล้วขึ้นรถขับออกไป คนที่ไม่มีรถเดินมา ไม่มีช่องเซฟใหม่ ไม่ส่งข้อมูลออนไลน์เพิ่ม
   3 พูดตามสถานการณ์จริงเท่านั้น: ป้ายของประโยค (tag) ถูกเลือกจากสภาพจริงตอนนั้น อากาศจาก weatherSystem รถติดจากความหนาแน่นจราจร ช่วงเวลาจากนาฬิกาของย่าน ของที่ซื้อจากตารางสินค้าและราคาจริงของร้าน
     ยอดเงินที่พนักงานบอกคือผลรวมราคาจริง ประโยคที่เอ่ยชื่อของซึ่งเกมไม่มีแล้ว หรือยอดที่ไม่มีเสียง ไม่ถูกพูด
   4 ผู้เล่น: เดินเข้าใกล้ กด Tab หรือ M หาชื่อ กด Enter คุยด้วย เขาตอบว่ากำลังทำอะไร อากาศ งาน ชื่อ ของที่เพิ่งซื้อ ตามจริง เสียงไม่มาใน 2.5 วินาทีอ่านเป็นข้อความแทน ปิดเปิดด้วยตัวเลือกเสียงพูดของผู้คนใน F6 หมวดเสียง (ตัวเดิม)
   ไม่พูดทับเสียงอ่านหน้าจอและไม่ทับเสียงผู้คนรอบ 319: รอข้อความล่าสุดอ่านจบ และรอคิวพูดตรงของระบบชาวเมืองเดิม ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const N='โลกปัจจุบัน ชาวเมือง',Wd=()=>MW.sys.world,DS=()=>MW.sys.dist,CY=()=>MW.sys.city,TFs=()=>MW.sys.traffic,CZs=()=>MW.sys.citizen,SH=()=>MW.sys.shop;
 const PS={err:0,say:0,miss:0,txt:0,vis:0,done:0,chat:0,talk:0,tT:0,lastK:-1,nT:0,ev:[]};
 const bad=(w,e)=>{PS.err++;MW.er('people',w,e)},tell=(t,i)=>MW.tell(t,i);
 const srv=()=>{try{const v=+MW.sys.time.sNow();if(Number.isFinite(v)&&v>1e12)return v}catch(e){}return Date.now()},hr=()=>{try{return MW.sys.time.parts().h}catch(e){return 12}};
 const hs=(a,b)=>{let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x7f4a7c15,0xc2b2ae35);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return (h^h>>>15)>>>0};
 const sh=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h};
 /* ---------- ชาวเมือง [รหัส ชื่อเล่น เพศ อาชีพ พาหนะ] (เขียนด้วย node tools/voice/corpus376.js --js ห้ามแก้ด้วยมือ เพิ่มได้ที่ท้ายรายการ) ---------- */
 const CIT=/*P376[*/[['c01','ต้น','m','ช่างยนต์','car'],['c02','ฝน','f','ครูประถม','car'],['c03','เอก','m','คนขับแท็กซี่','car'],['c04','นุ่น','f','พนักงานธนาคาร','car'],['c05','บอย','m','พนักงานส่งพัสดุ','moto'],['c06','แนน','f','ช่างเสริมสวย','moto'],['c07','โอ๊ต','m','วิศวกร','car'],['c08','มิ้นท์','f','พนักงานโรงแรม','moto'],['c09','ชัย','m','ข้าราชการเกษียณ','walk'],['c10','ศรี','f','แม่บ้าน','walk'],['c11','กอล์ฟ','m','ช่างไฟฟ้า','moto'],['c12','ปุ้ย','f','แม่ค้าออนไลน์','moto'],['c13','เก่ง','m','ครูสอนพละ','moto'],['c14','อ้อม','f','เภสัชกร','car'],['c15','หนุ่ม','m','ช่างตัดผม','walk'],['c16','แก้ว','f','นักบัญชี','car'],['c17','ดำ','m','คนสวน','walk'],['c18','จันทร์','f','แม่ค้าขนมไทย','walk'],['c19','ภูมิใจ','m','ทนายความ','car'],['c20','ใบเตย','f','สัตวแพทย์','car'],['c21','ตี๋','m','เชฟร้านอาหาร','moto'],['c22','ส้ม','f','ช่างภาพ','moto'],['c23','วิทย์','m','บุรุษไปรษณีย์','moto'],['c24','หญิง','f','หมอฟัน','car'],['c25','อาร์ม','m','นักดนตรี','moto'],['c26','ปลา','f','โค้ชฟิตเนส','car'],['c27','สมชาย','m','คนขับรถบรรทุก','car'],['c28','อร','f','เจ้าของร้านขายของชำ','walk'],['c29','นัท','m','พนักงานขายรถ','car'],['c30','พลอย','f','นักข่าว','car'],['c31','โจ้','m','ช่างก่อสร้าง','moto'],['c32','เมย์','f','พนักงานร้านหนังสือ','walk'],['c33','ธง','m','ช่างประปา','moto'],['c34','นิด','f','บรรณารักษ์','walk'],['c35','เบิร์ด','m','ไกด์นำเที่ยว','car'],['c36','กิ๊ฟ','f','พยาบาลผู้ช่วย','moto'],['c37','ป๊อบ','m','ช่างซ่อมคอมพิวเตอร์','moto'],['c38','จอย','f','พนักงานขายเสื้อผ้า','walk'],['c39','เต้','m','โปรแกรมเมอร์','car'],['c40','หมิว','f','นักออกแบบ','car'],['c41','เปี๊ยก','m','ชาวสวนเกษียณ','walk'],['c42','บัว','f','หมอนวดแผนไทย','walk'],['c43','แบงค์','m','พนักงานปั๊มน้ำมัน','moto'],['c44','ออย','f','พนักงานร้านดอกไม้','moto'],['c45','ยุทธ','m','ครูสอนขับรถ','car'],['c46','ตาล','f','พนักงานบริษัท','car'],['c47','กล้า','m','ช่างแอร์รถยนต์','car'],['c48','น้ำ','f','แม่ครัวโรงเรียน','moto'],['c49','วิน','m','นายหน้าอสังหา','car'],['c50','เจน','f','เลขานุการ','walk'],['c51','บาส','m','นักศึกษา','walk'],['c52','พิม','f','นักศึกษาพยาบาล','walk'],['c53','ลุงมี','m','คนกวาดถนน','walk'],['c54','ป้าแดง','f','แม่ค้าผัก','walk'],['c55','ท็อป','m','พนักงานขายคอมพิวเตอร์','moto'],['c56','ฟ้า','f','สถาปนิก','car'],['c57','ทนง','m','เจ้าของโรงงาน','car'],['c58','มุก','f','ช่างทำเล็บ','moto'],['c59','กานต์','m','หมอฝึกหัด','walk'],['c60','เดือน','f','ครูมัธยม','car'],['c61','แจ็ค','m','นักร้องกลางคืน','moto'],['c62','ขวัญ','f','พนักงานขายตั๋ว','walk'],['c63','เสือ','m','วินมอเตอร์ไซค์','moto'],['c64','รุ้ง','f','ล่าม','walk'],['c65','สิงห์','m','นักดับเพลิง','car'],['c66','หลิน','f','เจ้าของร้านชา','walk'],['c67','ปู่แสง','m','ครูเกษียณ','walk'],['c68','เนย','f','คนทำขนมเค้ก','moto'],['c69','นพ','m','ผู้ตรวจบัญชี','car'],['c70','โบว์','f','ผู้จัดการร้านอาหาร','car'],['c71','โอม','m','ช่างสัก','moto'],['c72','ก้อย','f','คนขับรถเมล์','walk'],['c73','ภัทร','m','นักกฎหมายบริษัท','car'],['c74','อิ๋ว','f','แม่บ้านโรงแรม','walk'],['c75','เจมส์','m','พนักงานสนามบิน','car'],['c76','ชมพู่','f','นักแสดงฝึกหัด','walk'],['c77','โต','m','คนขายหมูปิ้ง','moto'],['c78','อุ๊','f','คนร้อยพวงมาลัย','walk'],['c79','นนท์','m','นักวิทยาศาสตร์','car'],['c80','แพร','f','ดีไซเนอร์เสื้อผ้า','car'],['c81','เดช','m','ทหารเกษียณ','walk'],['c82','นา','f','นักจัดรายการวิทยุ','car'],['c83','กุ้ง','f','คนขายอาหารทะเล','moto'],['c84','ไผ่','m','คนเล่นสเก็ตบอร์ด','walk'],['c85','สุดา','f','เจ้าของหอพัก','walk'],['c86','เคน','m','เทรนเนอร์ว่ายน้ำ','moto'],['c87','วรรณ','f','พนักงานประกันภัย','car'],['c88','ศักดิ์','m','ผู้รับเหมา','car'],['c89','มะลิ','f','พนักงานต้อนรับ','walk'],['c90','ยักษ์','m','คนยกของตลาด','walk'],['c91','อรทัย','f','นักวิเคราะห์หุ้น','car'],['c92','พี','m','นักเขียน','walk'],['c93','ติ๊ก','f','คนขายลอตเตอรี่','walk'],['c94','ชาติ','m','นักบิน','car'],['c95','แป้ง','f','ช่างแต่งหน้า','moto'],['c96','สมพร','m','ช่างซ่อมนาฬิกา','walk'],['c97','นิว','f','นักกีฬาแบดมินตัน','walk'],['c98','เฮียหมง','m','เจ้าของร้านอะไหล่','car']]/*]P376*/;
 const CLK={f:['sev_f','ck1','ck3','ck5'],m:['sev_m','ck2','ck4','ck6']},CIX={};CIT.forEach((c,i)=>{CIX[c[0]]=i});
 const nameOf=c=>'คุณ'+c[1]+' '+c[3];
 /* ---------- 1 เสียงพูดทยอยโหลด ---------- */
 const VX={base:'voice/',idx:null,idxT:0,idxBusy:0,man:{},manT:{},lru:[],busy:{},whole:{},err:0,get:0,hit:0,off:0,down:0,MAX:90,IDXMS:600000};
 const vOn=()=>{try{return CZs().on()}catch(e){return false}};
 const jget=async(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||12000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error('สถานะ '+r.status);return await r.json()}finally{clearTimeout(t)}};
 const idxLoad=()=>{const now=Date.now();if(VX.idxBusy||now<VX.down||VX.idx&&now-VX.idxT<VX.IDXMS)return;VX.idxBusy=1;
   jget(VX.base+'index.json?t='+Math.floor(now/60000),10000).then(j=>{if(!j||j.v!==1||!j.people||typeof j.people!=='object')throw new Error('สารบัญผิดรูป');const old=VX.idx;VX.idx=j;VX.idxT=Date.now();
     if(old)Object.keys(VX.man).forEach(p=>{const a=j.people[p];if(!a||a.f!==VX.man[p].f){delete VX.man[p];delete VX.whole[p]}})/* คนนี้มีคำใหม่ โหลดรายการใหม่ตอนใช้ครั้งถัดไป */})
    .catch(()=>{VX.err++;VX.down=Date.now()+30000}).then(()=>{VX.idxBusy=0})};
 const manLoad=p=>{const a=VX.idx&&VX.idx.people[p],now=Date.now();if(!a||VX.man[p]||VX.busy['m'+p]||now<(VX.manT[p]||0)||now<VX.down)return;VX.busy['m'+p]=1;
   jget(VX.base+a.f+'.json',15000).then(j=>{if(!j||j.id!==p||!Array.isArray(j.L))throw new Error('รายการผิดรูป');const T={},I={};j.L.forEach((l,i)=>{if(!Array.isArray(l)||typeof l[0]!=='string'||typeof l[1]!=='string'||typeof l[2]!=='string'||!(l[3]>=0)||!(l[4]>0)||!(l[5]>0))return;(T[l[1]]=T[l[1]]||[]).push(i);I[l[0]]=i});VX.man[p]={f:a.f,b:j.b|0,L:j.L,T,I}})
    .catch(()=>{VX.err++;VX.manT[p]=Date.now()+20000}).then(()=>{delete VX.busy['m'+p]})};
 const man=p=>{const m=VX.man[p];if(!m){idxLoad();manLoad(p)}return m||null};
 const tags=(p,pre)=>{const m=VX.man[p];return m?Object.keys(m.T).filter(t=>t.slice(0,pre.length)===pre):[]};
 /* ประโยคของคน p ที่ป้าย tag ตรงตัว เลือกด้วยแฮชของ key ทุกเครื่องได้ประโยคเดียวกัน คืน {p,i,n ชื่อชั่วคราว,d วินาที,t ข้อความ} หรือ null */
 const line=(p,tag,key)=>{const m=man(p);if(!m)return null;const a=m.T[tag];if(!a||!a.length)return null;const i=a[hs(sh(String(key)),a.length)%a.length],l=m.L[i];return {p,i,n:'v_'+l[0],d:l[5],t:l[2],tag}};
 const drop=n=>{try{if(HOOK.voxDrop)HOOK.voxDrop(n)}catch(e){}},have=n=>VX.lru.indexOf(n)>=0;
 const put=(n,u8,d)=>{if(!HOOK.voxPut||!HOOK.voxPut(n,u8,d))return false;const k=VX.lru.indexOf(n);if(k>=0)VX.lru.splice(k,1);VX.lru.push(n);while(VX.lru.length>VX.MAX)drop(VX.lru.shift());return true};
 const fetchLine=o=>{const m=VX.man[o.p];if(!m||have(o.n)||VX.busy[o.n]||Date.now()<VX.down)return;const l=m.L[o.i],W=VX.whole[o.p];if(W){put(o.n,W.slice(l[3],l[3]+l[4]),l[5]);return}VX.busy[o.n]=1;VX.get++;
   const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);fetch(VX.base+m.f+'.bin',{headers:{Range:'bytes='+l[3]+'-'+(l[3]+l[4]-1)},signal:c.signal}).then(r=>{if(r.status!==206&&r.status!==200)throw new Error('สถานะ '+r.status);return r.arrayBuffer().then(b=>[r.status,new Uint8Array(b)])})
    .then(a=>{let u=a[1];if(a[0]===200&&u.length===m.b&&m.b>l[4]){if(Object.keys(VX.whole).length<3)VX.whole[o.p]=u;/* ที่เก็บไฟล์ไม่ส่งเป็นช่วง ได้ทั้งชุดมาแล้วเก็บไว้ตัดเอง ไม่เกิน 3 คน */u=u.slice(l[3],l[3]+l[4])}if(u.length!==l[4])throw new Error('ความยาวไม่ตรง');put(o.n,u,l[5]);VX.hit++})
    .catch(()=>{VX.err++;VX.down=Date.now()+8000}).then(()=>{clearTimeout(t);delete VX.busy[o.n]})};
 const want=o=>{if(!o||!vOn())return false;if(have(o.n)){try{if(!HOOK.voxBuf(o.n)){const U=window.__AUDIO;if(U&&U.knWant)U.knWant([o.n],1)}}catch(e){}return true}fetchLine(o);return false};
 /* ---------- สภาพจริงที่ใช้เลือกป้าย ---------- */
 const band=()=>{const h=hr();return h>=5&&h<10?'mo':h<16&&h>=10?'dy':h>=16&&h<19?'ev':'nt'},cband=()=>{const h=hr();return h>=5&&h<10?'mo':h>=10&&h<16?'dy':h>=16&&h<22?'ev':'nt'};
 const wxS=()=>{try{const X=MW.sys.wx,r=X.rgMe(),c=X.cur(r),h=hr(),t=X.temp(r,c.m,c.I,c.W);if(c.th>0&&c.I>=.03)return 'thun';if(c.I>=.33)return 'rain';if(c.I>=.03)return 'drz';if(c.W>.15)return 'wet';if(t>=32&&h>=9&&h<17)return 'hot';if(t<=26)return 'cool';return 'fine'}catch(e){return ''}};
 const trS=()=>{try{const d=TFs().dens(srv());return d>=.82?'jam':d<=.5?'clr':''}catch(e){return ''}};
 /* ---------- ร้านสะดวกซื้อของเมืองที่ผู้เล่นอยู่ และช่องทางชิดขอบหน้าร้าน (คิดจากกราฟถนนจริง จำไว้ต่อเมือง) ---------- */
 const SC={};
 /* รอบ 378 (กฎเหล็กข้อ 59): ช่องจอดรถหน้าร้าน หาเองจากพื้นลานจริงหน้าร้านทุกสาขา (m5plaza) ไม่ผูกกับเมืองไหน เว้นหน้าประตูและจุดกดของเดิม ลานไม่มีใช้ไหล่ทางชิดขอบทางเท้า ไม่มีที่เลยคืนรายการว่าง (จอดชิดขอบแบบเดิม)
    a ตามยาวช่องทาง b ลึกจากกลางช่องทางไปทางร้าน (กลางคัน) lip จุดรอก่อนเข้าถนน wb แนวเดินของคนระหว่างรถกับถนน */
 const XY=(st,a,b)=>{const q=st.lane;return q.hz?[st.o[0]+(a*q.dx),st.o[1]+q.sg*b]:[st.o[0]+q.sg*b,st.o[1]+a*q.dy]};
 const mkBays=st=>{const q=st.lane,o=[];try{const S9=window.__SURF;if(!q||!S9)return o;const at=(a,b)=>{const p=XY(st,a,b);return String(S9.at(Math.round(p[0]),Math.round(p[1]))||'')},rows=[];for(let b=2;b<q.d;b++)if(/^m5plaza/.test(at(q.s+6,b)))rows.push(b);
   const pz=rows.length>=3,B=pz?(rows[0]+rows[rows.length-1])/2:2.8,ok9=pz?/^m5plaza/:/^m\d?side|^m\dside|^m5side|^m6side/;st.wb=pz?Math.max(1.9,B-1.8):Math.min(q.d-1,B+1.8);
   const pts=(typeof W!=='undefined'&&Array.isArray(W)?W:[]).filter(w=>w&&!w.pp&&!w.cz&&(w.npc||w.go)&&Math.abs(w.x-st.door[0])<40&&Math.abs(w.y-st.door[1])<20);
   for(const k of [9,-11,17,-19,25,-27]){if(o.length>=4)break;const a=q.s+k;if(a<16||a>q.len-16)continue;let good=true;for(let i=-3;i<=3&&good;i++)for(const j of [-1,0,1])if((pz||j===1||j===0&&B>2)&&!ok9.test(at(a+i,B+j))){good=false;break}
     if(good&&pts.some(w=>{const c=XY(st,a,B),da=q.hz?Math.abs(w.x-c[0]):Math.abs(w.y-c[1]),db=q.hz?Math.abs(w.y-c[1]):Math.abs(w.x-c[0]);return da<5&&db<2.4}))good=false;if(good)o.push({a,b:B,lip:2.8})}}catch(e){bad('ช่องจอดหน้าร้าน',e)}return o};
 const zOrg=id=>{if(id==='mw1'){const W0=Wd();return [W0.X0,W0.Y0]}const z=DS().ZM[id];return z?[z.X0,z.Y0]:null};
 const rgOf=id=>id==='mw1'?CY().RG:CY().rgZ(id);
 const stores=id=>{if(SC[id]&&Date.now()-SC[id].t<60000)return SC[id].a;const a=[];try{const W0=Wd(),O=W0.STO,og=zOrg(id),G=rgOf(id);if(O&&og){const B=id==='mw1'?[{ox:W0.X0,oy:W0.Y0,n:O.n}]:DS().BR.filter(b=>b.k==='s'&&b.z&&b.z.id===id);
     let si=0;const ALL=['mw1'].concat(DS().BR.filter(b=>b.k==='s'&&!(b.z&&b.z.cap)).map(b=>b.z.id+':'+b.ox+':'+b.oy));
     B.forEach(b=>{const dx=b.ox+(O.door[0]+O.door[2])/2,dy=b.oy+O.door[1],l=dx-og[0],t=dy-og[1];let best=null;
       if(G&&G.lane)Object.keys(G.lane).forEach(k=>{const L=G.lane[k],hz=!!L.dx,d=hz?Math.abs(t-L.ay):Math.abs(l-L.ax),s=hz?(l-L.ax)*L.dx:(t-L.ay)*L.dy;if(!(L.len>60)||s<25||s>L.len-25||d>18||d<2)return;if(!best||d<best.d)best={ln:k,s,d,hz,sg:hz?Math.sign(t-L.ay):Math.sign(l-L.ax),dx:L.dx,dy:L.dy,len:L.len}});
       si=id==='mw1'?0:b.z&&b.z.cap?1+sh(id)%3:Math.max(1,ALL.indexOf(id+':'+b.ox+':'+b.oy));
       const curb=best?(best.hz?[dx,og[1]+G.lane[best.ln].ay+best.sg*3]:[og[0]+G.lane[best.ln].ax+best.sg*3,dy]):null;
       const s9={id:id+':'+si,si,z:id,ox:b.ox,oy:b.oy,n:b.n||O.n,door:[Math.round(dx),dy],lane:best,curb,wb:0,bays:[],o:best?[og[0]+G.lane[best.ln].ax,og[1]+G.lane[best.ln].ay]:null};if(best)s9.bays=mkBays(s9);a.push(s9)})}}catch(e){bad('หาร้านของเมือง',e)}SC[id]={t:Date.now(),a};return a};
 const P=(st,l,t)=>[st.ox+l,st.oy+t];/* จุดในร้าน (พิกัดผังร้านต้นแบบ) เป็นพิกัดโลกของสาขานั้น */
 const clerkOf=st=>{const h=hr();return CLK[h>=22||h<6?'m':'f'][st.si%4]};
 /* ---------- ใครมาร้านตอนไหน: ช่องเวลาละ 120 วินาทีของเวลาเซิร์ฟเวอร์ เมืองหนึ่งมีคนมา 1 คน บางช่องมีคนที่สองตามมา 40 วินาที ---------- */
 const SLOT=60,cities=()=>{const o=['mw1'];try{DS().BR.forEach(b=>{if(b.k==='s'&&b.z&&!b.z.cap/* รอบ 379: ผืนเมืองหลวงตื่นไม่พร้อมกันทุกเครื่อง ไม่นับเป็นเมืองเก่า คนของเมืองหลวงเป็นคนละชุด */&&o.indexOf(b.z.id)<0&&rgOf(b.z.id))o.push(b.z.id)})}catch(e){}return o};
 const NOLD=48;/* รอบ 379: แถวที่ 49 เป็นต้นไปคือคนของเมืองหลวง (capitalPeopleSystem.js) ไม่ปนเมืองเก่า */
 const resAll=id=>cities().indexOf(id)<0?[]:CIT.map((c,i)=>i).filter(i=>i<NOLD);/* รอบ 378 (B378-03 ผู้บงการแจ้ง "มีแต่คนเก่าเข้าไป"): ทุกคนของเมืองเก่าไปได้ทุกเมืองเก่า เดิมแบ่งคนไว้เมืองละชุด บางเมืองมีคนแค่ 5 คน จึงเจอคนเดิมซ้ำ */
/* คนที่ออกมาใช้ชีวิตได้คือคนที่ชุดเสียงของตัวเองขึ้นสารบัญแล้วเท่านั้น (ทุกคนต้องมีเสียงพูด) ชุดเสียงมาเพิ่มเมื่อไรคนนั้นออกมาเองในรอบอ่านสารบัญถัดไป */
const res=id=>{const I=VX.idx&&VX.idx.people;return I?resAll(id).filter(i=>!!I[CIT[i][0]]):[]};
 /* ลำดับคนของวันนั้น สับใหม่ทุกวันจากแฮช ทุกร้านเดินตามลำดับเดียวกันแต่เริ่มคนละจุด คนหนึ่งจึงไม่อยู่สองร้านพร้อมกัน และร้านหนึ่งได้คนครบทุกคนก่อนจะวนมาคนเดิม */
 const OD={k:'',a:[]},ordOf=(R,day)=>{const k=day+'|'+R.length+'|'+R[0]+'|'+R[R.length-1];if(OD.k===k)return OD.a;const a=R.slice();for(let i=a.length-1;i>0;i--){const j=hs(day*131+i,77)%(i+1),x=a[i];a[i]=a[j];a[j]=x}OD.k=k;OD.a=a;return a};
 const SL={t:0,a:[]},stAll=()=>{const n=Date.now();if(SL.a.length&&n-SL.t<30000)return SL.a;SL.t=n;SL.a=[];cities().forEach(id=>stores(id).forEach((s,i)=>{if(i===0||s.lane)SL.a.push(id+'#'+i)}));return SL.a};
 const visits=(id,k)=>{const o=[],h=hr(),R=res(id);if(k<0||!R.length||(h<5&&k%2))return o;const A=stAll(),O=ordOf(R,Math.floor(k*SLOT/86400)),n=O.length,gap=Math.max(1,Math.floor(n/(2*Math.max(1,A.length))));
   A.forEach((key,si)=>{const q=key.split('#');if(q[0]!==id)return;const ix=+q[1],sd=sh(key),off=3+hs(k,sd+3)%22,p0=O[(k+si*gap)%n],nm=id+(ix?'#'+ix:'')+'|'+k+'|';o.push({v:nm+'0',c:p0,t:(k*SLOT+off)*1000,k,s:ix});
     if(hs(k,sd+9)%4===0){const p1=O[(k+si*gap+(n>>1))%n];if(p1!==p0)o.push({v:nm+'1',c:p1,t:(k*SLOT+off+22)*1000,k,s:ix})}});return o};
 const vehT=c=>c[4]==='car'?'car':c[4]==='moto'?'moto':'';
 /* จราจรถามทุกวินาที: วินาทีที่ k ของเมือง id มีรถของชาวเมืองคนไหนเข้าถนน (trafficSystem.js spawnSec) */
 /* รุ่นรถของแต่ละคน: เลขคันในตารางรถของผู้เล่น (CT รถยนต์ BT มอเตอร์ไซค์) คนเดิมขับคันเดิมเสมอ */
 const CARM={c03:0,c24:4,c26:8,c27:7,c29:4,c35:2,c25:2},CARN={0:'รถเก๋ง',1:'รถเก๋ง',2:'รถตู้',4:'รถหรู',5:'รถสปอร์ต',7:'รถกระบะ',8:'รถอเนกประสงค์'};
 const vehM=c=>{const h=sh(c[0]+'รถ'),m=CARM[c[0]];if(c[4]==='moto')return {t:'moto',m:m===undefined?[0,0,0,1][h%4]:m,th:m===2?'บิ๊กไบค์':'',thr:.7+h%25/100};return {t:c[0]==='c03'?'taxi':'car',m:m===undefined?[0,1,7,8,0,1][h%6]:m,th:c[0]==='c03'?'':CARN[m===undefined?[0,1,7,8,0,1][h%6]:m]||'',thr:.68+h%22/100}};
 const baysOf=(id,ln)=>{const s=stores(id).find(x=>x.lane&&x.lane.ln===ln);return s?s.bays:[]},sgOf=(id,ln)=>{const s=stores(id).find(x=>x.lane&&x.lane.ln===ln);return s?s.lane.sg:1};
 const inE=i=>Object.keys(E).some(k=>E[k].c===i);
 const carsAt=(id,k)=>{const o=[];try{if(!CIT.length)return o;const A=stores(id),sl=Math.floor(k/SLOT);[sl-1,sl].forEach(q=>visits(id,q).forEach(v=>{const c=CIT[v.c],st=A[v.s];if(!vehT(c)||!st||!st.lane||Math.floor(v.t/1000)!==k)return;if(!man(c[0])||inE(v.c)){DONE[v.v]=Date.now();return}/* เสียงยังไม่มา หรือยังอยู่ในร้าน = ไม่ส่งรถเปล่ามาจอด (B378-02) */const q9=vehM(c);o.push({id:'cz'+v.v,t:q9.t,m:q9.m,th:q9.th,thr:q9.thr,ln:st.lane.ln,sg:st.lane.sg,s:st.lane.s,bays:st.bays,v:v.v})}))}catch(e){bad('รถของชาวเมือง',e)}return o};
 /* ---------- คิวพูด: คนหนึ่งพูดทีละประโยค เรื่องของผู้เล่นรออ่านข้อความจบ ---------- */
 const Q=[],UN={},R0=30;
 const rdEnd=()=>{const t=+MW.tT||0,n=+MW.tL||0;return t+Math.min(2600,700+30*n)};
 const czBusy=now=>{try{const Z=CZs().CZ;return now<(Z.dirU||0)}catch(e){return false}};
 const sayQ=(o,x,y,opt)=>{opt=opt||{};if(!o){if(opt.done)opt.done(0);return false}want(o);if(Q.length>=16)Q.shift();Q.push({o,x,y,ob:opt.ob||null,own:opt.own?1:0,at:Date.now()+(opt.ms||0),end:Date.now()+(opt.ms||0)+(opt.life||(opt.own?2500:3500))/* life: ประกาศเรียกคิวรอคนอื่นพูดจบได้นานกว่า */,done:opt.done||null,no:opt.no||null,R:opt.R||R0});return true};
 const fin=(q,ok)=>{if(!ok){PS.miss++;if(q.no)try{q.no()}catch(e){bad('อ่านเป็นข้อความแทน',e)}}if(q.done)try{q.done(ok?q.o.d:0)}catch(e){bad('ต่อบทหลังพูด',e)}};
 const cap=q=>{try{const c=CIT[CIX[q.o.p]];if(c&&typeof window.__CHATIN108==='function')window.__CHATIN108('npc','[ผู้คน] '+nameOf(c)+': '+q.o.t,true)}catch(e){}};
 const runQ=now=>{for(let k=0;k<Q.length;k++){const q=Q[k];if(now<q.at)continue;if(!vOn()||document.hidden&&!q.own){Q.splice(k--,1);fin(q,0);continue}if(now>q.end){Q.splice(k--,1);fin(q,0);continue}
    if((UN[q.o.p]||0)>now)continue;if(q.own&&(now<rdEnd()||czBusy(now)))continue;if(!q.own&&(czBusy(now)||now<PS.dirU))continue;if(!want(q.o))continue;
    const p=q.ob?[q.ob.x,q.ob.y]:[q.x,q.y],r=HOOK.voxAt?HOOK.voxAt(q.o.n,p[0],p[1],q.R,.95,'pp'+q.o.p,q.ob):false;if(r===null){if(HOOK.voxFail&&HOOK.voxFail(q.o.n)){Q.splice(k--,1);fin(q,0)}continue}
    Q.splice(k--,1);const e=now+Math.round(q.o.d*1000);if(r){UN[q.o.p]=e+150;if(q.own){PS.dirU=e+150;cap(q)}PS.say++;PS.ev.push([now,q.o.p,q.o.tag,Math.round(p[0]),Math.round(p[1]),q.own?1:0,q.o.t]);if(PS.ev.length>60)PS.ev.shift();const i=VX.lru.indexOf(q.o.n);if(i>=0){VX.lru.splice(i,1);VX.lru.push(q.o.n)}}
    /* ไม่ได้ยิน (ไกลเกินหรือมีผนังกั้น) ถือว่าพูดไปแล้ว บทเดินต่อตามเวลาจริงของประโยค */fin(q,1)}};
 PS.dirU=0;
 /* ---------- ตัวคนบนแผนที่: จุดคุยใน W (ไม่ขวางทาง) เดินตามจุดผ่าน มีเสียงก้าวตามพื้นจริง ---------- */
 const E={},SPD=1.35;
 const wPut=e=>{if(typeof W==='undefined'||!Array.isArray(W))return;const c=CIT[e.c],z=zoneAt(Math.round(e.x),Math.round(e.y));e.w={z:z?z.id:e.z,n:nameOf(c)+' (กด Enter คุยด้วย)',x:Math.round(e.x),y:Math.round(e.y),mw:1,npc:'mwpp'+c[0],fk:1,pp:c[0]};W.push(e.w)};
 const wDel=e=>{if(e.w&&typeof W!=='undefined'&&Array.isArray(W)){const i=W.indexOf(e.w);if(i>=0)W.splice(i,1)}e.w=null};
 const wSweep=()=>{if(typeof W==='undefined'||!Array.isArray(W))return 0;let n=0;const live=new Set(Object.keys(E).map(k=>E[k].w).filter(Boolean));for(let i=W.length-1;i>=0;i--)if(W[i]&&W[i].pp&&!live.has(W[i])){W.splice(i,1);n++}return n};
 const near=(x,y,R)=>Math.hypot(S.x-x,S.y-y)<=R;
 /* จุดคุยและเสียงก้าวตามตัวคน */
 const OFF=[[0,0],[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[0,2],[2,0],[-2,0]];
 const fol=e=>{const rx=Math.round(e.x),ry=Math.round(e.y);if(!e.w||e.fx===rx&&e.fy===ry)return;e.fx=rx;e.fy=ry;/* ช่องใหม่เท่านั้น (B379-05) ยืนชิดเคาน์เตอร์เดิมได้ยินก้าวเท้าซ้ำทุกจังหวะ */
   /* จุดคุยไม่ตามเข้าไปชิดจุดกดของเดิม (ประตูมิติ ร้าน คนอื่น) ในระยะ 3.5 ช่อง เดินพ้นแล้วค่อยตามต่อ คนของเมืองหลวงอยู่ในอาคารที่จุดกดชิดกัน เว้น 1.3 ช่อง ติดแล้วใช้ช่องข้างตัวไม่เกิน 2 ก้าว (B379-04) */
   const fr=e.ext?1.3:3.5,L=W.filter(w=>!w.pp&&w.npc&&Math.abs(w.x-rx)<6&&Math.abs(w.y-ry)<6),a=(e.ext?OFF:[OFF[0]]).find(o=>!L.some(w=>Math.hypot(w.x-rx-o[0],w.y-ry-o[1])<fr));if(a){e.w.x=rx+a[0];e.w.y=ry+a[1];const z=zoneAt(e.w.x,e.w.y);if(z)e.w.z=z.id}
   if(near(rx,ry,34)&&!document.hidden)try{HOOK.npcStep&&HOOK.npcStep(rx,ry)}catch(x){}};
 const mv=(e,dt)=>{const g=e.go;if(!g)return true;const dx=g[0]-e.x,dy=g[1]-e.y,d=Math.hypot(dx,dy),st=SPD*dt;if(d<=st){e.x=g[0];e.y=g[1];e.go=null}else{e.x+=dx/d*st;e.y+=dy/d*st}
   fol(e);return !e.go};
 const snd=(k,x,y,g)=>{try{if(near(x,y,60)&&!document.hidden&&HOOK.sndAt)HOOK.sndAt(k,x,y,60,g==null?.45:g)}catch(e){}};
 /* ---------- บทของการมาร้านหนึ่งครั้ง: รายการขั้น ทำทีละขั้น ['w' มิลลิวินาที] ['g' x y] ['s' คนพูด ป้าย] ['f' ฟังก์ชัน] ['n' เสียง x y ความดัง] ---------- */
 const goodsOf=(c,v)=>{const p=CIT[c][0],PR=SH().PROD,ok=k=>PR[k]&&PR[k].p>0,sf=tags(p,'a.buy.').map(t=>t.slice(6)).filter(ok),ct=tags(p,'sh.ask.').map(t=>t.slice(7)).filter(ok),h=sh(v),o={g:[],ask:'',tot:0,heat:0};
   const shelf=sf.filter(k=>ct.indexOf(k)<0);if(shelf.length){o.g.push(shelf[h%shelf.length]);if(hs(h,2)%2&&shelf.length>1){const b=shelf[hs(h,3)%shelf.length];if(o.g.indexOf(b)<0)o.g.push(b)}}
   if(ct.length&&hs(h,4)%5<2){o.ask=ct[hs(h,5)%ct.length];o.g.push(o.ask)}o.g.forEach(k=>{o.tot+=PR[k].p;if(PR[k].heat)o.heat=1});return o};
 const script=(e,st)=>{const c=CIT[e.c],p=c[0],v=e.v,ck=clerkOf(st),cp=P(st,336,317),B=goodsOf(e.c,v),A=[],cd=(w,ms)=>{A.push(['f',()=>{try{return TFs().czDo(e.car,w)}catch(x){return 0}}]);if(ms)A.push(['w',ms])},me=(tag,k)=>A.push(['s',p,tag,k||v]),cl=tag=>A.push(['s',ck,tag,v,cp]),go=(l,t)=>A.push(['g'].concat(P(st,l,t))),h=sh(v),d=st.door;
   const wx=wxS(),hy=tags(p,'sh.heat.y').length>0;e.buy=B;
   /* รอบ 378 (กฎเหล็กข้อ 59): คนจริงใช้รถ จอด ดับเครื่อง เปิดประตู ลง ปิดประตู ล็อก เดินอ้อมรถเข้าร้าน มอเตอร์ไซค์ดับเครื่อง ถอดหมวก */
   const U=e.car?TFs().czOf(e.car):null,bike=!!U&&U.k==='b',dv=U?U.drv:(st.curb||[e.x,e.y]),row=e.car?XY(st,st.lane.hz?(d[0]-st.o[0])/st.lane.dx:(d[1]-st.o[1])/st.lane.dy,st.wb||4):null,wy=row&&st.lane.hz?row[1]:dv[1];
   if(e.car){e.nc=1;/* กำลังขึ้นหรือลงรถ ไม่มีใครมาชวนคุยแทรกกลางคัน (B378-05) */const put=()=>{e.x=dv[0];e.y=dv[1];wPut(e)};if(bike){A.push(['f',put]);A.push(['w',500]);cd('off',900);cd('strap',900)}else{A.push(['w',600]);cd('off',1000);cd('open',800);A.push(['f',put]);A.push(['w',700]);cd('close',600);cd('lock',300)}
     me(wx==='rain'||wx==='drz'||wx==='thun'?'car.rain':wx==='hot'?'car.hot':'car.park');A.push(['f',()=>{e.nc=0}]);A.push(['g',dv[0],wy]);A.push(['g',d[0],wy])}
   else if(st.lane&&st.lane.hz)A.push(['g',d[0],e.y0]);
   A.push(['g',d[0],d[1]-2]);A.push(['n','mwsdoor',d[0],d[1],.5]);A.push(['n','mwchime',d[0],d[1]+1,.4]);A.push(['g',d[0],d[1]+2]);A.push(['f',()=>{e.act='shop'}]);cl('ck.hi.'+cband());me('sh.in');
   go(343,316);go(343,325);const sx=346+h%18;go(sx,325);A.push(['n','mwpickp',st.ox+sx,st.oy+324,.5]);A.push(['w',1400]);
   if(B.g.length>1&&!B.ask||hs(h,6)%2){go(343,325);go(343,320);go(371,320);go(371,321+h%14);A.push(['n','mwpickb',st.ox+373,st.oy+321+h%14,.5]);A.push(['w',1200]);go(371,320)}else go(343,325);
   go(345,323);A.push(['k',1,st.id]);/* ต่อแถวจ่ายเงินทีละคน */go(343,321);go(338,321);me('sh.put');if(B.ask){me('sh.ask.'+B.ask);cl('ck.ok.'+B.ask)}
   if(B.heat){cl('ck.hq');me('sh.heat.'+(hy?'y':'n'))}
   const cx=st.ox+336,cy=st.oy+318;A.push(['n','mwput',cx,cy,.4]);B.g.forEach(()=>{A.push(['w',800]);A.push(['n','mwbeep',cx,cy,.4])});
   if(B.tot>=5)cl('ck.tot.'+B.tot);me('sh.pay');A.push(['n','mwrcpt',cx,cy,.4]);A.push(['w',900]);A.push(['n','mwbag',cx,cy,.4]);
   if(B.heat&&hy){A.push(['n','mwmicro',st.ox+328,st.oy+333,.4]);A.push(['w',5000]);cl('ck.hd')}
   cl('ck.ty');me('sh.bye');A.push(['k',0,st.id]);A.push(['f',()=>{e.act='fromShop';e.bought=Date.now()}]);
   go(343,321);go(343,316);go(350,316);A.push(['n','mwsdoor',d[0],d[1],.5]);A.push(['g',d[0],d[1]-3]);A.push(['f',()=>chat(e,st)]);
   if(e.car){A.push(['g',d[0],wy]);A.push(['g',dv[0],wy]);A.push(['f',()=>{e.nc=1}]);A.push(['g',dv[0],dv[1]]);me('car.go');const sit=()=>{wDel(e);e.act='drive'};
     if(bike){cd('strap',900);cd('start',700);A.push(['f',sit])}else{cd('unlock',500);cd('open',900);A.push(['f',sit]);A.push(['w',600]);cd('close',1200);cd('start',800)}
     A.push(['f',()=>{PS.drv=(PS.drv|0)+1;try{TFs().czGo(e.car)}catch(x){}}])}
   else{if(st.lane&&st.lane.hz)A.push(['g',d[0],e.y0]);A.push(['g',e.x0,e.y0]);}
   return A};
 /* คุยกันหน้าร้าน: คนที่เพิ่งออกจากร้านเจอชาวเมืองอีกคนอยู่นอกร้านในระยะ 14 ก้าว เรื่องที่คุยเลือกจากสภาพจริง (อากาศ รถ ของที่ซื้อ กินข้าว) แทรกเข้าบทของคนแรก อีกคนหยุดรอจนคุยจบ */
 const chat=(a,st)=>{try{const b=Object.keys(E).map(k=>E[k]).find(x=>x!==a&&x.w&&x.act!=='shop'&&!x.hold&&!x.nc&&Math.hypot(x.x-a.x,x.y-a.y)<=14&&x.z===a.z);if(!b)return;const pa=CIT[a.c][0],pb=CIT[b.c][0],k=a.v+'~'+b.v,h=sh(k),wx=wxS(),tr=trS(),bn=band(),T=[];
   T.push([pa,'gr.'+bn],[pb,'gr.'+bn]);const top=[];if(wx)top.push('wx');if(tr)top.push('tr');if(a.buy&&a.buy.g.length)top.push('buy');top.push('fd');const t=top[h%top.length];
   if(t==='wx')T.push([pa,'wx.'+wx],[pb,'wr.'+wx]);else if(t==='tr')T.push([pa,'tr.'+tr],[pb,'tr.'+tr+'.r']);else if(t==='buy')T.push([pb,'q.buy'],[pa,'a.buy.'+a.buy.g[h%a.buy.g.length]],[pb,'ack']);else T.push([pb,'fd.q'],[pa,'fd.n']);
   T.push([pa,'by'],[pb,'by']);b.hold=Date.now()+45000;const ins=T.map(x=>['s',x[0],x[1],k,null,x[0]===pb?b:a]);ins.push(['f',()=>{b.hold=0}]);a.A.splice(a.i,0,...ins)/* รอบ 379 (B379-01): ขั้นที่เรียกคุยเลื่อนไปแล้วก่อนเรียก แทรกที่ขั้นถัดไปพอดี เดิมแทรกหลังขั้นเดินกลับ จึงเดินไปไกลก่อนแล้วค่อยพูด */;PS.chat++}catch(e){bad('คุยกันหน้าร้าน',e)}};
 const TILL={};/* ใครกำลังจ่ายเงินที่เคาน์เตอร์ของร้านไหน */
 const stepE=(e,now,dt)=>{if(e.ext)return;/* คนของเมืองหลวงเดินตามแผนของตัวเอง */if(e.hold&&now<e.hold||e.talkT&&now<e.talkT||e.wU&&now<e.wU)return;e.hold=0;if(e.busy)return;if(e.go){mv(e,dt);return}const a=e.A[e.i];if(!a){end(e);return}
   if(a[0]==='w'){if(!e.wT)e.wT=now+a[1];if(now>=e.wT){e.wT=0;e.i++}return}if(a[0]==='g'){e.go=[a[1],a[2]];e.i++;return}if(a[0]==='f'){e.i++;try{const r=a[1]();if(typeof r==='number'&&r>0)e.wU=now+r}catch(x){bad('ขั้นของบท',x)}return}if(a[0]==='k'){if(!a[1]){if(TILL[a[2]]===e.v)delete TILL[a[2]];e.i++;return}const h=TILL[a[2]];if(h&&h!==e.v&&E[h])return;TILL[a[2]]=e.v;e.i++;return}if(a[0]==='n'){snd(a[1],a[2],a[3],a[4]);e.i++;return}
   if(a[0]==='s'){e.i++;const who=a[5]||e,pos=a[4]||null,o=line(a[1],a[2],a[3]);if(!o||!near(pos?pos[0]:who.x,pos?pos[1]:who.y,R0+8)){e.wT=0;if(o){e.busy=1;setTimeout(()=>{e.busy=0},Math.round(o.d*1000)+250)}return}/* ไกลเกินได้ยิน เดินบทต่อตามเวลาจริงของประโยค ไม่โหลดเสียง */
     e.busy=1;const ok=sayQ(o,pos?pos[0]:0,pos?pos[1]:0,{ob:pos?null:who,done:d=>{setTimeout(()=>{e.busy=0},d?Math.round(d*1000)+250:60)}});if(!ok)e.busy=0}};
 const end=e=>{wDel(e);delete E[e.v];PS.done++;const c=CIT[e.c];LAST[c[0]]={t:Date.now(),buy:e.buy||null}};
 const LAST={};
 /* เริ่มการมาร้าน: คนมีรถรอจนรถของตัวเองจอดสนิทหน้าร้านในจราจรจริง คนเดินโผล่จากปลายลานหน้าร้านห่างประตู 26 ก้าว */
 const begin=(v,st,car)=>{const c=CIT[v.c];if(E[v.v]||Object.keys(E).some(k=>E[k].c===v.c))return;const e={v:v.v,c:v.c,z:st.z,x:0,y:0,i:0,A:null,act:'toShop',car:car||'',w:null,go:null,t0:Date.now()};
   if(!car){const sg=sh(v.v)%2?1:-1;e.x0=e.x=st.door[0]+sg*30;e.y0=e.y=st.lane&&st.lane.hz&&st.wb?Math.round(XY(st,0,st.wb)[1]):st.door[1]-3;/* เดินมาตามทางเท้า ไม่ตัดผ่านรถที่จอด */wPut(e)}E[v.v]=e;e.A=script(e,st);PS.vis++};
 const tickV=now=>{for(const q in E)if(E[q].car)try{TFs().czKeep(E[q].car)}catch(x){}/* คนขับยังอยู่ รถรอเขา ไม่ออกไปเอง */if(PS.pause)return;/* ชุดทดสอบหยุดตารางจริงไว้ได้ เพื่อดูทีละคน (เช็คลิสต์ข้อ 46) */const id=MW.zid;if(!MW.inMw||!id||!CIT.length)return;const A=stores(id);if(!A.length)return;const ms=srv(),k=Math.floor(ms/1000/SLOT);
   [k-4,k-3,k-2,k-1,k,k+1].forEach(q=>visits(id,q).forEach(v=>{if(E[v.v]||DONE[v.v])return;const c=CIT[v.c],t=vehT(c),st=A[v.s];if(!st)return;if(!man(c[0]))return;/* เสียงของคนนี้ยังไม่มา ยังไม่ออกมา */
     if(t&&st.lane&&st.curb){const u=TFs().czOf('cz'+v.v);if(u&&u.ph===1){DONE[v.v]=now;begin(v,st,'cz'+v.v)}else if(ms-v.t>210000)DONE[v.v]=now}
     else if(ms>=v.t&&ms-v.t<20000&&near(st.door[0],st.door[1],90)){DONE[v.v]=now;begin(v,st,'')}else if(ms-v.t>=20000)DONE[v.v]=now}));
   for(const q in DONE)if(now-DONE[q]>600000)delete DONE[q]};
 const DONE={};
 const clr=()=>{Object.keys(E).forEach(k=>{wDel(E[k]);delete E[k]});for(const k in TILL)delete TILL[k];Q.length=0;wSweep()};
 /* ---------- ผู้เล่นคุยกับชาวเมือง: กด Enter ที่ตัวเขา วนเรื่องตามสภาพจริง ---------- */
 const actOf=e=>e.act||'walk';
 const talk=pid=>{try{const e=Object.keys(E).map(k=>E[k]).find(x=>CIT[x.c][0]===pid&&x.w);if(!e){tell('เขาไปแล้ว',1);return}const c=CIT[e.c];if(Math.hypot(S.x-e.x,S.y-e.y)>3.6){tell('เดินเข้าไปใกล้'+nameOf(c)+'ก่อน',1);return}
   const now=Date.now();if((UN[pid]||0)>now||Q.some(q=>q.o.p===pid)){tell(nameOf(c)+'กำลังพูดอยู่',1);return}
   const wx=wxS(),L=['gr.'+band(),e.tag||'st.'+actOf(e)];if(wx)L.push('wx.'+wx);L.push('job.is','pl.name','job.t');if(e.buy&&e.bought)L.push('a.buy.'+e.buy.g[0]);const r=tags(pid,'rec.');if(r.length)L.push(r[sh(e.v)%r.length]);L.push('job.like','by');
   e.tn=(e.tn|0);let o=null,tg='';for(let k=0;k<L.length&&!o;k++){tg=L[(e.tn+k)%L.length];o=line(pid,tg,e.v+'#'+e.tn);if(o)e.tn=(e.tn+k+1)%L.length}
   if(!o){tell(nameOf(c)+'ยังไม่พร้อมคุย',1);return}e.talkT=now+Math.round(o.d*1000)+3500;PS.talk++;tell(nameOf(c),1);
   sayQ(o,0,0,{own:1,ob:e,ms:200,no:()=>{PS.txt++;tell(nameOf(c)+'พูดว่า '+o.t)}})}catch(x){bad('คุยกับชาวเมือง',x)}};
 const HND={},DO={};CIT.forEach(c=>{HND['mwpp'+c[0]]=()=>talk(c[0]);DO['mwpp'+c[0]]='คุยกับ'+nameOf(c)});
 /* ---------- พนักงานบอกยอดเงินของผู้เล่นเป็นเสียง (ระบบชาวเมืองรอบ 319 เรียกตอนจ่ายเงิน) คืน true เมื่อเข้าคิวพูดแล้ว ---------- */
 const clerkTot=(n,ms)=>{try{n=Math.round(+n);if(!(n>=5)||!MW.inMw)return false;const A=stores(MW.zid);if(!A.length)return false;let st=A[0];A.forEach(s=>{if(Math.hypot(S.x-s.door[0],S.y-s.door[1])<Math.hypot(S.x-st.door[0],S.y-st.door[1]))st=s});
   const ck=clerkOf(st),o=line(ck,'ck.tot.'+n,'me'+Math.floor(Date.now()/60000));if(!o)return false;const p=P(st,336,317);return sayQ(o,p[0],p[1],{own:1,ms:ms||0})}catch(e){bad('บอกยอดเงิน',e);return false}};
 /* ---------- ตัวตรวจตัวเอง ---------- */
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{T(CIT.length>=48&&CIT.every(c=>Array.isArray(c)&&c.length===5&&/^c\d\d$/.test(c[0])&&c[1]&&(c[2]==='m'||c[2]==='f')&&c[3]&&/^(car|moto|walk)$/.test(c[4])),'ตารางชาวเมืองไม่ครบหรือมีช่องเสีย');
   T(new Set(CIT.map(c=>c[0])).size===CIT.length&&new Set(CIT.map(c=>c[1])).size===CIT.length,'ชาวเมืองรหัสซ้ำหรือชื่อซ้ำ');T(CIT.every(c=>!MW.txtBad(nameOf(c))),'ชื่อชาวเมืองมีคำต้องห้าม');
   const C=cities();T(C.length>=1&&C[0]==='mw1','ไม่พบเมืองที่มีร้านสะดวกซื้อ');C.forEach(id=>{const R=resAll(id);T(R.length>=4,'เมือง '+id+' มีชาวเมืองน้อยกว่า 4 คน')});
   const CK=MW.sys.car,BK=MW.sys.bike;if(CK&&BK)CIT.forEach(c=>{if(c[4]==='walk')return;const q=vehM(c);T(!!(q.t==='moto'?BK.BT:CK.CT)[q.m],'รถของ'+c[1]+'ไม่มีในตารางรถของผู้เล่น')});
   T(new Set(CLK.f.concat(CLK.m)).size===8,'เสียงพนักงานร้านซ้ำกัน')}catch(e){F.push('ตัวตรวจชาวเมืองพัง '+e.message)}return F};
 const eOk=()=>{const now=Date.now();return Object.keys(E).every(k=>{const e=E[k];return Number.isFinite(e.x)&&Number.isFinite(e.y)&&now-e.t0<420000&&(!e.w||typeof W!=='undefined'&&W.indexOf(e.w)>=0)})&&(MW.inMw||!Object.keys(E).length)&&Q.length<=16&&!Q.some(q=>now>q.end+6000&&!document.hidden)};
 const eFix=()=>{const now=Date.now();Object.keys(E).forEach(k=>{const e=E[k];if(!Number.isFinite(e.x)||!Number.isFinite(e.y)||now-e.t0>=420000||!MW.inMw){if(e.car)try{TFs().czGo(e.car)}catch(x){}wDel(e);delete E[k]}else if(e.w&&W.indexOf(e.w)<0){e.w=null;wPut(e)}});for(let i=Q.length-1;i>=0;i--)if(now>Q[i].end+6000)Q.splice(i,1);wSweep()};
 MW.reg('people',{wPut,wDel,fol,resAll,XY,vehM,baysOf,sgOf,stAll,ordOf,TILL,PS,VX,CIT,CLK,E,Q,UN,LAST,DONE,HND,DO,line,want,man,tags,sayQ,runQ,stores,cities,res,visits,carsAt,clerkOf,clerkTot,talk,band,cband,wxS,trS,begin,clr,selfT,goodsOf,idxLoad,nameOf,SLOT,
   init:()=>{MW.npcPut(HND,DO)},start:()=>{idxLoad()},enter:()=>{idxLoad()},leave:()=>{clr()},zchg:()=>{clr()},
   tick:now=>{try{if(!MW.inMw){if(Object.keys(E).length)clr();return}const dt=Math.min(.5,(now-(PS.tT||now))/1000);PS.tT=now;if(now-PS.nT>=1000){PS.nT=now;idxLoad();tickV(now)}for(const k in E)stepE(E[k],now,dt);if(Q.length)runQ(now)}catch(e){bad('ลูปชาวเมือง',e)}},
   dgh:is=>{selfT().forEach(t=>is.push(N+': '+t))}});
 const R=(id,w,ok,fx,o)=>MW.rule(id,w,ok,fx,Object.assign({sys:'people'},o||{}));
 R('pp_t','ตารางชาวเมืองครบ ไม่ซ้ำ ทุกเมืองที่มีร้านมีชาวเมือง และเสียงพนักงานแต่ละร้านไม่ซ้ำกัน',()=>!selfT().length,null,{s:1});
 R('pp_npc','จุดคุยกับชาวเมืองกด Enter ได้',()=>MW.npcOk(HND,DO),()=>MW.npcPut(HND,DO));
 R('pp_e','ชาวเมืองที่ออกมาอยู่บนแผนที่จริง ไม่ค้างเกิน 7 นาที ไม่เหลือตอนออกจากโลกปัจจุบัน และคิวพูดไม่ค้าง',eOk,eFix,{g:2500});
 R('pp_w','ไม่มีจุดคุยของชาวเมืองที่ไม่มีเจ้าของค้างบนแผนที่',()=>{if(typeof W==='undefined')return true;const live=new Set(Object.keys(E).map(k=>E[k].w).filter(Boolean));return !W.some(w=>w&&w.pp&&!live.has(w))},wSweep,{g:2500});
 R('pp_vx','เสียงพูดทยอยโหลดเก็บไม่เกินเพดาน และตัวลงทะเบียนของเครื่องเสียงพร้อมใช้',()=>VX.lru.length<=VX.MAX&&typeof HOOK.voxPut==='function'&&typeof HOOK.voxDrop==='function',()=>{while(VX.lru.length>VX.MAX)drop(VX.lru.shift())});
})()}catch(e){try{window.__MW.er('people','โหลดไฟล์',e)}catch(x){}}
