// ===== combat-system.js : ระบบต่อสู้และการคำนวณค่าสถานะ =====
// เนื้อหา: พลังโจมตี ป้องกัน เลือด ลมปราณ ระยะโจมตี การฟันและใช้วิชา (strike useSlot hitMon kill) อสูรและปัญญาอสูร (MAI) บอส ทัณฑ์สายฟ้า เพดานขั้นพลัง ต่อสู้ผู้เล่น ตำหนักเทพ และตัวตรวจของการต่อสู้
// ไฟล์นี้เป็นชิ้นส่วนของเกม แก้เฉพาะจุดแล้วรัน node build.js เพื่อประกอบเข้า index.html ห้ามลบหรือแก้บรรทัด //#region และ //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000080] TB
const TB={on:0,test:false,T:null,plan:null,i:-1,ph:'',t0:0,t1:0,x:0,y:0,from:-1,warn:0,tp:0,tc:0,guard:0,rem:0,net:false,sk:0,wb:0,ab:0,crowd:0};/* สถานะทัณฑ์สายฟ้า ประกาศต้นไฟล์เพราะปุ่มตามสถานการณ์เรียกตอนโหลดเกม */

//#endregion [game 000080]

//#region [game 000170] รอบ 164: + เลือดของวิญญาณที่ฝัง | mhp,mqi,atk
/* รอบ 317 (ส่วนที่ 2 ของรอบ 304 กฎเหล็กข้อ 36): เลือดของผู้เล่นใหญ่ขึ้นตามขั้น ตัวเลขที่โดนตีจึงใหญ่เท่าพลังโจมตี (เดิมเอาตัวหารนี้ไปหารความเสียหาย เลขที่เข้าจึงเล็กกว่าโจมตีราว 40 เท่า) ผลแพ้ชนะเท่าเดิม
   hpU(ขั้น) = ตัวคูณเลือด (ช่องแรกของตาราง PWT304)   mhp0() = เลือดสูงสุดก่อนคูณ ใช้กับพลังรวม POW123 และการเทียบกับตารางขั้นเท่านั้น   mhp() = เลือดสูงสุดจริง หน่วยเดียวกับ S.hp
   ทุกอย่างที่ลดหรือเพิ่มเลือดผู้เล่นเป็นตัวเลขตรง ไม่ใช่ส่วนของ mhp() ต้องคูณ hpU() (อสูรทั่วไป ผู้คนที่ประลอง ลูกหลงทัณฑ์ ยา) สูตรกลาง PW304.hit คืนค่าหน่วยใหม่อยู่แล้ว ห้ามคูณซ้ำ
   ตารางอยู่ต้นไฟล์เพราะ mhp ถูกเรียกตั้งแต่เปิดเกม สร้างด้วย node --no-warnings tools/power-tables.js ห้ามแก้ด้วยมือ คำอธิบายช่องอยู่ที่ส่วน 003020 */
/*PW304-TABLE-BEGIN*/const PWT304=[
[1.998,63,25911,32970,14.28],
[2.775,100,26245,33596,14.28],
[3.2111,137,28338,37603,14.28],
[3.4965,175,44580,81257,14.28],
[3.6327,250,54486,105880,14.28],
[3.7296,294,56049,113893,14.28],
[3.7962,338,65537,129084,14.96],
[3.8423,382,65537,147364,14.96],
[3.8423,426,81918,181627,14.96],
[3.8423,471,81918,184966,14.96],
[3.8423,515,123045,372510,14.96],
[3.8423,583,123045,382179,14.96],
[3.8528,666,145824,394649,15.64],
[4.0772,775,197906,502358,15.64],
[4.4019,1028,287992,641016,15.64],
[4.6602,1154,287992,775879,15.64],
[4.9651,1286,287992,791963,15.64],
[5.2829,1425,287992,809674,15.64],
[5.6009,1581,297115,829011,16.32],
[5.9462,1733,297115,851149,16.32],
[6.1392,2128,437916,6467077,16.32],
[6.5171,2339,437916,6717890,16.32],
[6.9173,2577,445720,7495713,16.32],
[7.3417,3120,520502,9295074,16.32],
[8.2584,4253,764196,13810882,17],
[8.8035,4675,764196,14330063,17],
[9.3831,5123,764196,15812479,17],
[10.001,5644,775868,17207270,17],
[10.661,6415,836897,21316175,17],
[11.362,6989,836897,22173842,17],
[11.447,9331,1183787,222667927,17.68],
[12.167,10220,1183787,230179632,17.68],
[12.932,11168,1183787,238813073,20.28],
[13.745,12615,1194267,369107275,20.28],
[15.961,17863,1608883,507664737,20.28],
[17.028,19549,1608883,520773562,20.28],
[18.165,21352,1608883,633992455,21.6],
[19.378,23277,1608883,651308077,21.6],
[20.673,26904,1727683,705853856,25.65],
[22.054,29291,1727683,896166349,25.65],
[22.054,60791,3391080,9503487636,25.65],
[22.054,60791,3391080,9889188152,40.5],
[22.054,60791,3391080,10332493005,50.96],
[22.054,62849,3391080,13943593904,50.96],
[24.043,88741,4892329,24201746447,50.96],
[24.043,88741,4892329,24874811672,50.96],
[24.043,88741,4892329,25648400019,50.96],
[24.043,88741,4892329,26537523620,50.96],
[24.043,94692,5260510,36706991817,52.78],
[24.043,94692,5260510,37881526764,52.78],
[24.043,94692,5260510,101153744887,65.25],
[24.043,94692,5260510,111953352648,65.25],
[24.043,94692,5260510,124365871921,79.17],
[24.043,94692,5260510,138632192357,79.17],
[24.043,135310,7797831,547004282463,81.9],
[24.043,135310,7797831,565850143128,81.9],
[24.043,135310,7797831,587510618571,81.9],
[24.043,135310,7797831,612406068318,97.5],
[24.043,145612,8434880,828814957269,97.5],
[24.043,145612,8434880,861701937118,97.5]];/*PW304-TABLE-END*/
const hpU=st=>{const r=PWT304[Math.max(0,Math.min(PWT304.length-1,Math.floor(st==null?+S.step:+st)||0))],u=r?+r[0]:1;return u>0&&u<1e6?u:1};
/* รอบ 313: อ่านเลขใหญ่แบบย่อ ต่ำกว่าหนึ่งล้านอ่านเต็ม (cm = ใส่จุลภาคคั่นหลัก) ตั้งแต่หนึ่งล้านเหลือสามหลักสำคัญ ปัดลง เช่น 35.2 พันล้าน 2.12 พันล้านล้าน */
const NSU=['ล้าน','พันล้าน','ล้านล้าน','พันล้านล้าน','ล้านล้านล้าน','พันล้านล้านล้าน'],nShort=(v,cm)=>{v=Math.round(+v);if(!Number.isFinite(v))return '0';if(Math.abs(v)<1e6)return cm?v.toLocaleString('en-US'):String(v);const a=Math.abs(v);let i=0;while(i<NSU.length-1&&a>=Math.pow(10,9+3*i))i++;const q=a/Math.pow(10,6+3*i),p=q>=100?1:q>=10?10:100;return (v<0?'ลบ ':'')+Math.floor(q*p+1e-9)/p+' '+NSU[i]};
const mhp0=()=>Math.round((R[S.step][1]+(typeof slSum==='function'?slSum('h'):0))*sectB('hp')),/* รอบ 164: + เลือดของวิญญาณที่ฝัง */mhp=()=>Math.round(mhp0()*hpU()),mqi=()=>Math.round(R[S.step][2]*sectB('qi')),atk=()=>Math.round((R[S.step][0]+gearAtk()+fdB('atk'))*sectB('atk')*palB(.08));
/* เลือดตอนนี้ (hpN) และเลือดสูงสุด (hpX) แบบอ่านย่อ ใช้ในทุกข้อความที่บอกเลือดผู้เล่น */
const hpN=()=>nShort(Math.floor(S.hp)),hpX=()=>nShort(mhp());
/* เซฟก่อนรอบ 317 เก็บเลือดหน่วยเดิม คูณครั้งเดียวตอนโหลด S.hq = สำเนาของ S.hp ที่ตามกันเสมอ เซฟที่ hq ไม่เท่า hp หรือไม่มี hq คือเซฟที่เกมรุ่นเก่าเขียน (เปิดสองเครื่องคนละรุ่นก็ไม่คูณซ้ำและไม่ขาด) */
const HPS317=window.__HPS317={cv:0,un:hpU(),err:0};
try{if(typeof S.hp==='number'&&isFinite(S.hp)&&S.hq!==S.hp){S.hp*=HPS317.un;HPS317.cv=1}delete S.hq;Object.defineProperty(S,'hq',{enumerable:true,configurable:true,get:()=>S.hp,set(){}})}catch(e){HPS317.err++}

//#endregion [game 000170]

//#region [game 000300] spawn Z.forEach() PCAP
/* ===== world ===== */
function spawn(z,k,x,y){if(x==null){x=z.r[0]+1+Math.floor(Math.random()*(z.r[2]-z.r[0]-1));y=z.r[1]+1+Math.floor(Math.random()*(z.r[3]-z.r[1]-1))}MS.push({k,z:z.id,x,y,hp:MD[k].hp,dead:0,at:0,ag:0,home:[x,y]})}
Z.forEach(z=>{if(z.mons){for(let i=0;i<z.cnt;i++)spawn(z,z.mons[i%z.mons.length])}if(z.boss)spawn(z,z.boss[0],z.boss[1],z.boss[2])});
/* ===== รอบที่ 6 และ 7 (1 พ.ย. 2569): เพดานขั้นพลัง ตารางขั้นใหญ่ และทัณฑ์สายฟ้าสวรรค์ (กฎหมวด 10) =====
   ค้นคว้านิยายก่อนทำ (กฎหมวด 10.1):
   คัมภีร์วิถีเซียน (凡人修仙传): ขั้นใหญ่ห่างกันหลายเท่าถึงหลายร้อยเท่า แก่นทองคำ (结丹) ควบคุมแก่นทองและบินได้เอง วิญญาณแรกเริ่ม (元婴) มีทารกวิญญาณ ร่างแตกแล้ววิญญาณรอด
   ทัณฑ์สายฟ้า: เมฆดำก่อตัวก่อน แล้วสายฟ้าฟาดทีละสาย แต่ละสายแรงไม่เท่ากัน สายท้ายหนักสุด ผู้ฝึกตนรอดด้วยเกราะวิเศษ ศาสตราป้องกัน โอสถ และการเตรียมร่างกาย
   ผนึกสวรรค์สยบมาร (仙逆): เมฆดำหมุน สายฟ้าฟาดหลายสายรวด สีแดงดำเพิ่มเขียว เสียงสะเทือนแผ่นดิน
   กติกาในเกม: (เดิมผู้เล่นทั่วไปสูงสุดวิญญาณแรกเริ่มขั้นสูงสุด ขั้น 40 ตอนนี้เปิดถึงขั้น 50 แล้ว) ทะลวงเข้าแก่นทองคำ (4 สาย) และวิญญาณแรกเริ่ม (7 สาย) ต้องผ่านทัณฑ์สายฟ้า
   (รอบ 161) สายฟ้าไม่ต้องรวมพลังแล้ว ฟาดต่อกันทุก 4 วินาที แรงไม่เท่ากัน ล้มเหลว = แต้มฝึกฝนหาย 80 เปอร์เซ็นต์ และท้าซ้ำวันเดียวกันไม่ได้ ปิดเกมหนีทัณฑ์ = ล้มเหลว
   (ปรับใหม่: ขั้นเทพแปลงกาย 41 ถึง 50 เปิดให้ผู้เล่นทุกคนแล้ว เพดานผู้เล่นทั่วไปคือขั้น 50)
   ค้นคว้าเพิ่มรอบที่ 7 (แนวเดียวกับคัมภีร์วิถีเซียน ผนึกสวรรค์สยบมาร และนิยายฝึกตนทั่วไป) แล้ววางเป็นกติกาในโค้ดนี้:
   - ก่อนทัณฑ์ลงมีสัญญาณนานพอให้ผู้คนรอบข้างรู้และหนี เมฆทัณฑ์ก่อตัวช้าๆ ฟ้าคำรามครืนๆ เหมือนฝนจะตก ท้องฟ้ามืดลง ผู้ฝึกตนมักเลือกที่ห่างไกลผู้คน
     (เกมจึงมีเวลาเตรียมตัว 5 นาที ประกาศทั่วเกมว่าใคร ที่ไหน ห้ามรับทัณฑ์ในเขตปลอดภัย เสียงฟ้าคำรามไกลเท่ารัศมีทัณฑ์ ท้องฟ้ามืดเท่ารัศมีทัณฑ์)
   - เมฆทัณฑ์ใหญ่หลายสิบถึงหลายร้อยลี้ ผู้ฝึกตนอื่นที่อยู่ใกล้โดนสายฟ้าลูกหลง ระดับต่ำอาจร่างแตกตาย และคนที่มาชมอยู่ใกล้ทำให้ฟ้าลงโทษหนักขึ้น
     (เกมใช้รัศมี แก่นทองคำ 29 วิญญาณแรกเริ่ม 59 เทพแปลงกาย 99 ก้าว ทุกคนในรัศมีนอกเขตปลอดภัยโดนลูกหลง อสูรทั่วไปตาย บอสไม่ตาย คนมุงเพิ่มความแรงสูงสุด 60 เปอร์เซ็นต์)
   - ผู้ฝึกตนใช้ศาสตราวิญญาณและเกราะวิเศษรับสายฟ้าได้ แต่ของเกรดต่ำรับสายฟ้าสวรรค์ไม่ไหวแตกสลาย (เกมมีเกณฑ์อาวุธและเกราะของแต่ละทัณฑ์ ใช้วิชาโจมตีสู้สายฟ้าลดความแรงได้)
   - แก่นทองคำขึ้นไปเหินฟ้าได้เองไม่ต้องใช้กระบี่ ขั้นใหญ่ห่างกันหลายเท่าตัว (เกมใช้ พลังโจมตี เลือด ลมปราณ x8 และแต้มฝึกฝน x10 ต่อขั้นใหญ่ ระยะโจมตีไกลขึ้น 24 33 45 ก้าว) */
const PCAP=59;/* รอบที่ 83: เปิดหลอมความว่างเปล่า *//* เปิดขั้นเทพแปลงกาย (41 ถึง 50) ให้ผู้เล่นทุกคนแล้ว เดิมเพดานคือ 39 */

//#endregion [game 000300]

//#region [game 000320] lo hi = สัดส่วนเลือดสูงสุดต่อสายถ้าไม่ป้องกัน (แรงกว่ารอบที่ 6 อีก 1.5 เท่า) r = รัศ… | stepCap TRIB trLvl tribPlan tribSay
/* เพดานขั้นพลังที่เล่นได้ (ดัชนีขั้น) ผู้เล่นทั่วไป 49 (เดิม 39) ผู้พัฒนาตลอดตาราง ไม่เกินความยาวตารางขั้น R ที่มีอยู่ตอนนั้น (ตอนโหลดต้นไฟล์ R ยังสั้น) */
const stepCap=()=>Math.min(R.length-1,devAcct()?R.length-1:PCAP);
const TRIB={
 19:{n:'ทัณฑ์หลอมแก่นทองคำ',b:4,lo:.30,hi:.63,col:'ม่วงจาง',r:29,gw:200,ga:120},
 29:{n:'ทัณฑ์กำเนิดวิญญาณแรกเริ่ม',b:7,lo:.21,hi:.675,col:'ม่วงเข้มปนแดง',r:59,gw:600,ga:220},
 39:{n:'ทัณฑ์เทพแปลงกาย',b:9,lo:.18,hi:.75,col:'แดงดำปนเขียว',r:99,gw:1000,ga:380}};/* lo hi = สัดส่วนเลือดสูงสุดต่อสายถ้าไม่ป้องกัน (แรงกว่ารอบที่ 6 อีก 1.5 เท่า) r = รัศมีทัณฑ์ (ก้าว) gw = โจมตีอาวุธขั้นต่ำที่ไม่พัง ga = ป้องกันเกราะขั้นต่ำที่ไม่แตก */
/* ค่าเวลาของทัณฑ์ (TR_PREP TR_CLOUD TR_CHARGE TR_GAP) ประกาศไว้ที่ต้นบล็อกฟังก์ชันทัณฑ์ด้านล่าง */
const trLvl=f=>f<.2?'เบา':f<.3?'ปานกลาง':f<.45?'หนัก':f<.65?'รุนแรงมาก':'แรงขั้นสุด';
/* แผนสายฟ้า: แต่ละสายแรงไม่เท่ากัน (สัดส่วนของเลือดสูงสุดถ้าไม่ป้องกันเลย) ไล่แรงขึ้นเรื่อยๆ สุ่มขึ้นลงได้เล็กน้อย สายท้ายหนักสุดเสมอ */
function tribPlan(T,rnd){rnd=rnd||Math.random;const n=T.b,a=[];
 for(let i=0;i<n;i++){const base=T.lo+(T.hi-T.lo)*(n>1?i/(n-1):1);a.push(base*(.78+rnd()*.44))}
 const mx=n>1?Math.max.apply(null,a.slice(0,n-1)):0;if(a[n-1]<mx*1.08)a[n-1]=mx*1.08;
 return a.map(v=>Math.round(Math.min(.95,v)*1000)/1000)}
/* พูดทันที (ข้ามตัวรวมสรุปเบื้องหลัง เพราะเรื่องนี้ผู้เล่นต้องตอบสนองภายในไม่กี่วินาที) ใช้ทางเดียวกับกล่องแจ้งเตือนแชท (alertIn) ไม่อ่านซ้ำสองรอบ */
function tribSay(t){
 try{const L=$('log'),d=document.createElement('div');d.textContent=t;Node.prototype.appendChild.call(L,d);while(L.children.length>60)L.removeChild(L.firstChild);L.scrollTop=L.scrollHeight}catch(e){}
 try{const Rg=window.__SR&&window.__SR.RA;if(Rg){while(Rg.firstChild)Rg.removeChild(Rg.firstChild);const d=document.createElement('div');d.textContent=t;Rg.appendChild(d)}else say(t,1)}catch(e){}
 try{if(histKeep(t))histPush(t)}catch(e){}
 try{if(tts&&window.speechSynthesis&&!window.__NOTTS){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='th-TH';speechSynthesis.speak(u)}}catch(e){}}
/* แสงวาบตอนสายฟ้าฟาด (ผู้เล่นที่มองเห็น) วาบครั้งเดียวต่อสาย ห่างกันอย่างน้อย 12 วินาที ปิดเองถ้าเครื่องตั้งลดการเคลื่อนไหว */
function trFlash(){try{
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let d=document.getElementById('trflash');if(!d){d=document.createElement('div');d.id='trflash';d.setAttribute('aria-hidden','true');d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;pointer-events:none;z-index:70';document.body.appendChild(d)}
 d.style.transition='none';d.style.opacity='.6';void d.offsetWidth;d.style.transition='opacity .5s';d.style.opacity='0';
 if(navigator.vibrate)navigator.vibrate([120,60,220])}catch(e){}}
/* (tribHit ย้ายไปอยู่ในบล็อกฟังก์ชันทัณฑ์ด้านล่าง ตอนรอบที่ 7) */

/* ===== รอบที่ 7 (1 พ.ย. 2569): ยกเครื่องทัณฑ์สายฟ้า (กฎหมวด 10) =====
   ขั้นตอน: เตรียมตัว 5 นาที (prep) -> เมฆดำรวมตัว 6 วินาที (cloud) -> สายฟ้าทีละสาย (charge 10 วินาที แล้วฟาด after 2.2 วินาที) -> ผ่านหรือล้มเหลว
   1) ตอนเริ่มเตรียมตัว ผู้รับทัณฑ์ยืนอยู่กับที่ (จุดรับทัณฑ์ = จุดที่ยืน) ส่งประกาศไปทั่วเกมว่าใคร ที่ไหน พิกัดอะไร ภายในกี่นาที (ระบบ TN ในบล็อกออนไลน์)
      ระหว่างเตรียมตัวยังกินโอสถ เปลี่ยนเกราะ จัดวิชา นั่งสมาธิฟื้นลมปราณได้ แต่หนีไม่ได้ (เดิน ยันต์ วาร์ป เข้าประตู ขึ้นฟ้าไม่ได้) กด B ยกเลิกได้ (ไม่เสียแต้มแต่รอ 30 นาที)
      ปิดเกมระหว่างเตรียมตัว = ยกเลิกเอง รอ 30 นาทีเช่นกัน ปิดเกมหลังเมฆดำรวมตัวแล้ว = ล้มเหลว (เหมือนเดิม)
   2) รัศมีทัณฑ์ แก่นทองคำ 29 ก้าว วิญญาณแรกเริ่ม 59 ก้าว เทพแปลงกาย 99 ก้าว (วงกลมรอบจุดรับทัณฑ์) เสียงฟ้าคำราม ท้องฟ้ามืด และสายฟ้าลูกหลง ใช้รัศมีเดียวกันทั้งหมด
      ทุกคนในรัศมีที่ไม่ได้อยู่ในเขตปลอดภัยโดนสายฟ้าลูกหลงทุกสาย ไม่ละเว้น (ใกล้จุดกลางโดนแรงสุด ขอบรัศมีเบาสุด) คนที่อ่อนกว่าโดนแรงจนเลือดหมด = ร่างระเบิดตาย (ฟื้นที่ลานเกิด)
      อสูรทั่วไปในรัศมีตายทั้งหมด (ไม่ได้แต้มไม่ได้ของ) บอสโดนลดเลือด 8 เปอร์เซ็นต์ต่อสาย ไม่ตาย คนมุงอยู่ในรัศมีทำให้ทัณฑ์แรงขึ้นคนละ 10 เปอร์เซ็นต์ (สูงสุด 60)
   3) ทัณฑ์แรงขึ้นกว่ารอบที่ 6 ประมาณ 1.5 เท่า (lo hi x1.5) ต้องเตรียมมาก ถึงจะผ่าน
   4) สู้สายฟ้าได้: ระหว่างสายฟ้ารวมพลัง (charge) ใช้วิชาโจมตีปะทะ ลดความแรงของสายนั้น (สูงสุด 60 เปอร์เซ็นต์ต่อสาย) ถ้าอาวุธโจมตีต่ำกว่าเกณฑ์ (T.gw) แตกสลายทันที
      เกราะที่ป้องกันต่ำกว่าเกณฑ์ (T.ga) รับสายฟ้าสายแรกแล้วแตกสลาย (ตามนิยาย: ศาสตราและเกราะวิเศษระดับต่ำรับสายฟ้าสวรรค์ไม่ไหว)
   ข้อกำหนดผู้เล่นฝั่งอื่น: ลูกหลงคำนวณที่เครื่องของผู้ที่โดนเอง จากข้อมูลที่ผู้รับทัณฑ์ประกาศ (เลือดสูงสุด ความแรง จุดกลาง รัศมี) เครื่องที่ได้รับข้อมูลต้องตรวจขอบเขตก่อนใช้เสมอ */
const TR_PREP=300000,TR_CLOUD=6000,TR_CHARGE=0,TR_GAP=4000,TR_CD=1800000;/* รอบ 161 (ผู้บงการสั่ง): สายฟ้าไม่ต้องรวมพลังแล้ว TR_CHARGE 0 แต่ละสายฟาดทันทีเมื่อถึงคิว เว้นระหว่างสาย TR_GAP 4 วินาที (เดิมรวมพลัง 10 วินาทีแล้วเว้น 2.2 วินาที) ช่วงเว้นใช้วิชาโจมตีสู้ลดความแรงสายถัดไปได้ กินโอสถ เปิดโล่ปราณได้ */
const TR_FIGHT_CAP=.6,TR_STRAY=[.42,.15],TR_CROWD=[.10,.60],TR_REM=[240,180,120,60,30,10];
/* ในเขตปลอดภัย (หมู่บ้าน เมือง สำนัก ในอาคาร) ไม่โดนสายฟ้าลูกหลง ตามกฎเขตปลอดภัยของเกม */
const safeXY=(x,y)=>{const z=zoneAt(x,y);return !z||!!z.safe||!!z.inn};
const trBoss=m=>{const d=MD[m.k];return !!d&&(/บอส/.test(d.n||'')||Z.some(z=>z.boss&&z.boss[0]===m.k))};
/* ผู้เล่นอื่นที่ยืนอยู่ในรัศมีทัณฑ์ของเรา (นอกเขตปลอดภัย) ข้อมูลมาจากรายชื่อออนไลน์ ถ้าออฟไลน์ก็ไม่มี */
function tribOthers(){try{if(!TB.on||!TB.T)return[];const a=HOOK.tribOthers?HOOK.tribOthers():[];return(Array.isArray(a)?a:[]).filter(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Math.hypot(v.x-TB.x,v.y-TB.y)<=TB.T.r&&!safeXY(v.x,v.y))}catch(e){return[]}}
const tribCrowd=()=>Math.min(TR_CROWD[1],TR_CROWD[0]*tribOthers().length);
/* ทัณฑ์ที่เกี่ยวข้องกับผู้เล่นตอนนี้ (ของเราเองและของคนอื่นที่รับทราบจากเครือข่าย) ระบบเสียงกับหน้าจอมืดใช้ร่วมกัน */
function tribList(){const L=[];
 try{if(TB.on&&TB.T)L.push({own:1,uid:'',n:S.pname||'ผู้ฝึกตน',k:TB.T.n,x:TB.x,y:TB.y,r:TB.T.r,ph:TB.ph,i:TB.i,nb:TB.plan?TB.plan.length:0,t0:TB.t0,tp:TB.tp,tc:TB.tc,t1:TB.t1,te:TB.test?1:0})}catch(e){}
 try{const a=HOOK.tribRemote?HOOK.tribRemote():[];if(Array.isArray(a))a.forEach(v=>{if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.r>0)L.push(v)})}catch(e){}
 return L}
/* ท้องฟ้ามืดลงเมื่ออยู่ในรัศมีทัณฑ์ (ของใครก็ตาม) เฉพาะผู้ที่มองเห็น ไม่รบกวนโปรแกรมอ่านจอ */
function trDark(){try{
 const L=tribList(),now=Date.now();let op=0;
 L.forEach(v=>{if(Math.hypot(S.x-v.x,S.y-v.y)>v.r)return;
  const prog=v.ph==='prep'?Math.max(0,Math.min(1,1-(v.tp-now)/Math.max(1,v.tp-v.t0))):1;
  op=Math.max(op,v.ph==='prep'?.12+.30*prog:v.ph==='after'?.40:.50)});
 let el=document.getElementById('trdark');
 if(!op){if(el&&el.style.opacity!=='0')el.style.opacity='0';return}
 if(!el){el=document.createElement('div');el.id='trdark';el.setAttribute('aria-hidden','true');el.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;pointer-events:none;z-index:69;transition:opacity 1.5s';document.body.appendChild(el)}
 el.style.opacity=String(Math.round(op*100)/100)}catch(e){}}
/* ความเสียหายของสายฟ้า 1 สาย (สัดส่วน f ของเลือดสูงสุด): โล่ปราณลดครึ่งหนึ่ง เกราะลดตามค่าป้องกัน การสู้สายฟ้า (guard 0 ถึง 0.6) ลดตามสัดส่วน */
function tribHit(f,guard){const sh=(buff&&Date.now()<buff)?.5:1,ar=100/(100+defn()/3),g=1-Math.max(0,Math.min(TR_FIGHT_CAP,+guard||0));let rm=1;try{const z=zoneAt(S.x,S.y);if(z&&window.__HMROOM&&window.__HMROOM(z.id)==='trib')rm=.7}catch(e){}/* รอบ 131: ห้องทะลวงขั้นคฤหาสน์เซียน -30% */const pe=TB.pearl?.6:1;/* รอบ 158 ไข่มุกหลบอัสนี -40% */return{dm:Math.max(1,Math.round(mhp()*f*sh*ar*g*rm*pe)),sh,g,rm,pe}}
/* ผลของสายฟ้าลูกหลง 1 สาย ต่ออสูรและผู้เล่นคนนี้ (own = ทัณฑ์ของตัวเอง ไม่ทำร้ายตัวเอง)
   ev = {x,y,r,f,mh,n,k} จุดกลาง รัศมี ความแรง เลือดสูงสุดของผู้รับทัณฑ์ ชื่อ ชนิดทัณฑ์ (ค่าจากคนอื่นต้องตรวจขอบเขตก่อนเข้าฟังก์ชันนี้) */
/* รอบ 317: เลือดก่อนคูณของผู้รับทัณฑ์ที่ประกาศมา (เพดาน 4e8 ของกฎฐานข้อมูล ชนเพดานแล้วใช้เลือดของคนอัปครบขั้นนั้นแทน) k = ชื่อทัณฑ์ */
const trMh0=ev=>{const v=+ev.mh||1000;try{const q=Object.keys(TRIB).find(k=>TRIB[k]===ev.k||TRIB[k].n===ev.k);if(q==null)return v;const u=hpU(+q);return v>=4e8?Math.min(4e8,Math.max(v/u,+window.__BC125.ref(+q).hp||0)):v/u}catch(e){return v}};
function tribApply(ev,own){
 let km=0,kb=0,hurt=0,died=0;const dd=[];
 try{MS.forEach(m=>{if(m.dead||!(m.hp>0)||!MD[m.k])return;if(Math.hypot(m.x-ev.x,m.y-ev.y)>ev.r)return;
  if(trBoss(m)){m.hp=Math.max(1,m.hp-Math.round((MD[m.k].hp||0)*.08));m.ag=1;kb++;return}
  m.dead=Date.now();m.hp=0;if(m.ai)m.ai.st='dead';km++;dd.push(m)});
  /* เสียงอสูรตายเล่นเฉพาะ 3 ตัวที่ใกล้ผู้เล่นที่สุด (ทุ่งกระต่ายมีอสูรในรัศมีเป็นสิบๆ ตัว ถ้าเล่นหมดเสียงจะซ้อนเกินขีดจำกัดและกลบเสียงฟ้าร้อง) */
  dd.sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y)).slice(0,3).forEach(m=>{try{posCue('mdie',m.x,m.y,{mon:m,k:m.k})}catch(e){}})}catch(e){bugLog('ทัณฑ์สายฟ้า','ลูกหลงใส่อสูรผิดพลาด '+e.message)}
 if(!own&&S.hp>0&&!godOn()){
  const d=Math.hypot(S.x-ev.x,S.y-ev.y);
  if(d<=ev.r&&!safeXY(S.x,S.y)){
   const kf=TR_STRAY[0]-(TR_STRAY[0]-TR_STRAY[1])*Math.min(1,d/ev.r),sh=(buff&&Date.now()<buff)?.5:1,ar=100/(100+defn()/3);
   const dm=Math.max(1,Math.round(trMh0(ev)*ev.f*kf*sh*ar*hpU()));hurt=dm;trFlash();
   if(dm>=S.hp){died=1;die('ร่างระเบิดตายเพราะสายฟ้าลูกหลงจากทัณฑ์สายฟ้าของ '+ev.n)}
   else{S.hp-=dm;tribSay('สายฟ้าลูกหลงจากทัณฑ์ของ '+ev.n+' ฟาดโดนเจ้า เสียเลือด '+nShort(dm)+' เลือดเหลือ '+hpN()+' จาก '+hpX()+' รีบหนีออกจากรัศมี')}}}
 return{km,kb,hurt,died}}
/* ถามยืนยันก่อนรับทัณฑ์ (ตรวจเงื่อนไขทั้งหมดก่อน) */
function tribAsk(T){
 if(TB.on)return say('ทัณฑ์สายฟ้ากำลังดำเนินอยู่แล้ว');
 if(S.tribDay===dayKey())return say('วันนี้ล้มเหลวต่อทัณฑ์สายฟ้าไปแล้ว รอพรุ่งนี้');
 const cdl=(+S.tribCd||0)-Date.now();if(cdl>0)return say('เพิ่งยกเลิกทัณฑ์สายฟ้า ท้าใหม่ได้ในอีก '+Math.ceil(cdl/60000)+' นาที');
 const z=zoneAt(S.x,S.y);if(!z)return say('ตำแหน่งผิดปกติ ลองใหม่อีกครั้ง');
 if(z.inn)return say('รับทัณฑ์สายฟ้าในอาคารไม่ได้ ออกไปที่โล่งแจ้งก่อน');
 if(z.safe||noFightAt())return say('รับทัณฑ์สายฟ้าในเขตปลอดภัยไม่ได้ ออกไปที่โล่งก่อน');
 if(S.fl||S.alt>0)return say('ต้องยืนบนพื้นก่อนรับทัณฑ์สายฟ้า ลงจากฟ้าหรือปีนลงมาก่อน');
 if(S.hp<mhp()*.9)return say('เลือดต้องถึง 90 เปอร์เซ็นต์ก่อน ตอนนี้ '+hpN()+' จาก '+hpX());
 if(MS.some(m=>!m.dead&&m.k!=='rab'&&dist(S,m)<=15))return say('มีอสูรใกล้เกินไป ต้องห่างอย่างน้อย 15 ก้าว');
 const from=S.step,w=S.wpn&&I[S.wpn],a=S.arm&&I[S.arm];
 conf(T.n+' ฟาดลงมา '+T.b+' สาย สายละราว '+Math.round(T.lo*100)+' ถึง '+Math.round(T.hi*100)+' เปอร์เซ็นต์ของเลือดสูงสุดถ้าไม่ป้องกัน สายท้ายแรงที่สุด '
  +'เมื่อยืนยัน มีเวลาเตรียมตัว 5 นาที ขยับหนีไม่ได้ และมีประกาศไปทั่วเกมว่าเจ้ารับทัณฑ์ที่ไหน '
  +'ทัณฑ์กินรัศมี '+T.r+' ก้าวรอบตัว ทุกคนในรัศมีนอกเขตปลอดภัยโดนสายฟ้าลูกหลง คนอ่อนกว่าอาจร่างระเบิดตาย อสูรทั่วไปในรัศมีตายหมด และยิ่งมีคนมุงทัณฑ์ยิ่งแรงขึ้นสูงสุด 60 เปอร์เซ็นต์ '
  +'สายฟ้าฟาดต่อกันทุก '+Math.round(TR_GAP/1000)+' วินาที ไม่มีช่วงรวมพลัง ระหว่างรอสายถัดไปใช้วิชาโจมตีสู้สายฟ้าได้ ลดความแรงลงสูงสุด 60 เปอร์เซ็นต์ แต่อาวุธโจมตีต่ำกว่า '+T.gw+' จะแตกสลาย และเกราะป้องกันต่ำกว่า '+T.ga+' จะแตกหลังรับสายแรก '
  +(w?'ตอนนี้ถืออาวุธโจมตี '+eStat(S.wpn,'atk')+(eStat(S.wpn,'atk')<T.gw?' ไม่ถึงเกณฑ์':' ผ่านเกณฑ์'):'ตอนนี้ไม่ได้ถืออาวุธ สู้ได้ผลครึ่งเดียว')+' '
  +(a?'สวมเกราะป้องกัน '+eStat(S.arm,'def')+(eStat(S.arm,'def')<T.ga?' ไม่ถึงเกณฑ์':' ผ่านเกณฑ์'):'ไม่ได้สวมเกราะ')+' '
  +'เตรียมเลือดเต็ม โอสถฟื้นเลือดหลายเม็ด และวิชาโล่ปราณ ถ้าล้มเหลวแต้มฝึกฝนหาย 80 เปอร์เซ็นต์และท้าซ้ำวันเดียวกันไม่ได้ ปิดเกมหนีตอนรับทัณฑ์ถือว่าล้มเหลว',()=>tribGo(T,false,from))}
/* เริ่มรับทัณฑ์: test = ซ้อมของผู้พัฒนา ไม่เสียอะไรและไม่เลื่อนขั้น opt = {prep: มิลลิวินาทีที่รอ, net: ประกาศให้ผู้เล่นอื่นเห็น (ซ้อมจะติดป้าย ซ้อม ไม่ทำร้ายใคร)} */
function tribGo(T,test,from,opt){
 opt=opt||{};
 if(TB.on||!T)return;
 if(!test&&S.step!==from)return say('สถานะเปลี่ยนไปแล้ว กด B ใหม่อีกครั้ง');
 const z=zoneAt(S.x,S.y);if(!z)return say('ตำแหน่งผิดปกติ ลองใหม่อีกครั้ง');
 if(!test&&S.tribDay===dayKey())return say('วันนี้ท้าทัณฑ์สายฟ้าซ้ำไม่ได้ ต้องรอวันพรุ่งนี้');
 if(!test&&(+S.tribCd||0)>Date.now())return say('ฟ้ายังไม่เปิดให้ท้าใหม่ รอสักครู่');
 if(!test&&(z.inn||z.safe||noFightAt()))return say('รับทัณฑ์สายฟ้าในเขตปลอดภัยหรือในอาคารไม่ได้');
 const plan=tribPlan(T),now=Date.now(),pm=test?Math.max(0,+(opt.prep!=null?opt.prep:(window.__TRIB_PREP_TEST||0))||0):TR_PREP;
 if(CAST.on)castCancel('ทัณฑ์สายฟ้า');
 Object.assign(TB,{on:1,pearl:0,test:!!test,T,plan,i:-1,ph:'prep',t0:now,t1:0,x:S.x,y:S.y,from:(test?-1:S.step),warn:0,tp:now+pm,tc:0,guard:0,rem:0,net:!test||!!opt.net,sk:0,wb:0,ab:0,crowd:0});
 S.med=false;walk=false;auto=false;target=null;goal=null;PEND=null;
 if(!test){S.tribPrep=now;try{save()}catch(e){}}
 try{if(TB.net&&HOOK.tribPub)HOOK.tribPub('start')}catch(e){}
 if(pm<=0){tribCloud();return}
 tribSay((test?'ซ้อม ':'ประกาศ ')+'เริ่มเตรียมรับ'+T.n+' ที่ '+z.n+' พิกัด '+locTxt(S.x,S.y)+' ทัณฑ์เริ่มในอีก '+(pm>=60000?Math.round(pm/60000)+' นาที':Math.round(pm/1000)+' วินาที')+' มี '+T.b+' สาย รัศมี '+T.r+' ก้าว ระหว่างนี้ขยับไม่ได้ แต่กินโอสถ เปลี่ยนเกราะ จัดวิชา นั่งสมาธิฟื้นลมปราณได้ กด B ยกเลิกได้')}
function tribPrepSay(left){const o=tribOthers().length;
 tribSay('เหลือเวลาเตรียมตัวอีก '+(left>=60?Math.round(left/60)+' นาที':left+' วินาที')+(o?' มีผู้อื่นอยู่ในรัศมี '+o+' คน ทัณฑ์จะแรงขึ้นถ้าพวกเขายังไม่หนี':'')+' กินโอสถ ใส่เกราะ และจัดวิชาโล่ปราณให้พร้อม')}
/* หมดเวลาเตรียมตัว: เมฆดำรวมตัว 6 วินาที ตั้งแต่ตรงนี้ปิดเกมหนี = ล้มเหลว */
function tribCloud(){
 TB.ph='cloud';TB.tc=Date.now()+TR_CLOUD;S.med=false;
 if(!TB.test){S.tribPend=S.step+1;S.tribPrep=0;try{save()}catch(e){}}
 tribSay((TB.test?'ซ้อม ':'')+'หมดเวลาเตรียมตัว เมฆดำหมุนเหนือศีรษะ ลมหยุดนิ่ง ฟ้าคำรามครืนๆ สี'+TB.T.col+' '+TB.T.n+' เริ่มแล้ว มี '+TB.T.b+' สาย อีก 6 วินาทีสายแรกจะฟาด สายฟ้าฟาดต่อกันทุก '+Math.round(TR_GAP/1000)+' วินาที ไม่มีช่วงรวมพลัง ใช้วิชาโจมตีสู้ลดความแรงได้ตั้งแต่ตอนนี้');
 /* รอบที่ 7: เลิกใช้เสียงสังเคราะห์ charge ของวิชา (จองช่องเสียงล่วงหน้า 28 เสียงตลอดช่วงรวมพลังจนเต็มขีดจำกัดและเสียงอื่นถูกตัด) ใช้ฟ้าร้องจริงครืนๆ ลมและฝนจาก HOOK.tribSnd แทน */
    try{HOOK.mpAct&&HOOK.mpAct('trcloud')}catch(e){}/* รวมไฟล์: ส่งรหัสเสียงทัณฑ์ให้ผู้เล่นใกล้เคียงได้ยิน (ตะขอจากไฟล์เมืองหลวงขยาย) */
 try{if(TB.net&&HOOK.tribPub)HOOK.tribPub('phase')}catch(e){}}
/* เริ่มสายที่ i (นับจาก 0): รอบ 161 ไม่มีช่วงรวมพลังแล้ว สายฟ้าฟาดทันที ความแรงที่สู้ไว้ระหว่างรอ (TB.guard) ใช้กับสายนี้ แล้วเริ่มนับใหม่ */
function tribCharge(i){
 TB.i=i;TB.t1=Date.now();TB.warn=1;
 tribStrike()}
/* สู้สายฟ้า: ใช้วิชาโจมตีปะทะสายที่กำลังรวมพลัง ลดความแรงสายนั้น 10 ถึง 30 เปอร์เซ็นต์ต่อครั้งตามตัวคูณวิชา รวมกันไม่เกิน 60 เปอร์เซ็นต์
   มือเปล่าได้ผลครึ่งเดียว อาวุธที่โจมตีต่ำกว่าเกณฑ์ของทัณฑ์ (T.gw) แตกสลายทันที (ครั้งนั้นยังนับผล) ซ้อมของผู้พัฒนาและโหมดอมตะไม่ทำให้ของแตก */
function tribFight(id,k){
 const T=TB.T,now=Date.now(),cost=qiCost(k);
 S.qi-=cost;cd[id]=now+120;S.med=false;
 let p=Math.max(.10,Math.min(.30,.08+.05*(Number(k.m)||1))),msg='';
 const w=S.wpn&&I[S.wpn]?I[S.wpn]:null;
 if(!w){p*=.5;msg=' มือเปล่า ผลลดลงครึ่งหนึ่ง'}
 else if(eStat(S.wpn,'atk')<T.gw&&!TB.test&&!godOn()){msg=' '+w.n+' ไม่ทนพลังสายฟ้า แตกสลายเป็นเสี่ยงๆ';S.wpn=null;TB.wb++;try{if(HOOK.tribBreak)HOOK.tribBreak()}catch(e){}}
 const b=TB.guard;TB.guard=Math.min(TR_FIGHT_CAP,TB.guard+p);
 try{skFx('cast',id,k)}catch(e){}
 try{if(HOOK.tribClash)HOOK.tribClash(TB.x,TB.y)}catch(e){}
 tribSay(k.n.replace(/ \(.*$/,'')+' ปะทะสายฟ้า ลดความแรงสายถัดไปอีก '+Math.round((TB.guard-b)*100)+' เปอร์เซ็นต์ รวมลดแล้ว '+Math.round(TB.guard*100)+(TB.guard>=TR_FIGHT_CAP?' เต็มขีดสูงสุดแล้ว':'')+' เปอร์เซ็นต์'+msg);
 return 1}
/* ทางเข้าของ useSlot เมื่อกำลังรับทัณฑ์: ช่วงเตรียมตัวสู้อสูรได้ตามปกติ ช่วงสายฟ้ารวมพลังคือสู้สายฟ้า ช่วงอื่นไม่มีอะไรให้ตี */
function tribFightGate(id,k,quiet){
 if(TB.ph==='cloud'||TB.ph==='after'||TB.ph==='charge')return tribFight(id,k);/* รอบ 161: ไม่มีช่วงรวมพลัง ใช้วิชาโจมตีสู้สายถัดไประหว่างรอได้ */
 if(!quiet)say('ตอนนี้ยังไม่มีสายฟ้าให้ต่อกร');return 0}
/* สายฟ้าฟาด: เสียง 3 ชั้น (แสบแหลม กระแทกหนัก ฟ้าร้องก้องตามหลัง) สายแรงหนักฟาดซ้ำเสียงอีกครั้ง */
function tribStrike(){
 const T=TB.T,n=TB.plan.length,i=TB.i;
 if(i===0&&!TB.test&&!TB.pearl){try{if(typeof window.__PCPEARL==='function'&&window.__PCPEARL())TB.pearl=1}catch(e){}}/* รอบ 158 */
 const crowd=tribCrowd(),f=Math.min(.95,TB.plan[i]*(1+crowd)),h=tribHit(f,TB.guard);TB.crowd=crowd;
 /* เสียงฟ้าร้องจริงเล่นก่อน แล้วค่อยเล่นเสียงสังเคราะห์ของวิชา (เสียงสังเคราะห์กินช่องเสียงเกือบเต็มตอนฟาด ถ้าเล่นทีหลังฟ้าร้องจริงจะไม่ได้ช่องเสียง) */
 try{if(HOOK.tribBolt)HOOK.tribBolt(TB.x,TB.y,f,1,T.r)}catch(e){}
    try{HOOK.mpAct&&HOOK.mpAct('trstrike')}catch(e){}
 /* รอบที่ 7: เลิกเล่นเสียงสังเคราะห์ thunderfall ตอนฟาด (รอบที่ 6 เล่นสองครั้ง แต่ละครั้งกินช่องเสียงเกือบเต็ม 30 เสียงจนเสียงอื่นถูกตัด และตัวตรวจเสียงซ้อนแจ้งเตือน) ใช้ฟ้าร้องจริงสี่ชั้นของ HOOK.tribBolt แทน ซึ่งดังและก้องไกลกว่า */
 trFlash();
 if(!godOn())S.hp-=h.dm;
 let gear='';
 if(!TB.test&&!godOn()&&S.arm&&I[S.arm]&&eStat(S.arm,'def')<T.ga){gear=' เกราะ '+I[S.arm].n+' ไม่ทนพลังสายฟ้า รับแทนไว้แล้วแตกสลาย';S.arm=null;TB.ab++;try{if(HOOK.tribBreak)HOOK.tribBreak()}catch(e){}}
 const st=tribApply({x:TB.x,y:TB.y,r:T.r,f,mh:mhp(),n:S.pname||'ผู้ฝึกตน',k:T.n},true);TB.sk+=st.km;
 try{if(TB.net&&HOOK.tribPub)HOOK.tribPub('strike',{f,i})}catch(e){}
 if(S.hp<=0){tribEnd('fail');return}
 tribSay('สายฟ้าสายที่ '+(i+1)+' จาก '+n+' ฟาดลงมา เสียเลือด '+nShort(h.dm)+(h.sh<1?' โล่ปราณช่วยลดไปครึ่งหนึ่ง':'')+(TB.guard>0?' ที่สู้ไว้ลดไป '+Math.round(TB.guard*100)+' เปอร์เซ็นต์':'')+gear+' เลือดเหลือ '+hpN()+' จาก '+hpX()+(st.km?' อสูรรอบตัวตาย '+st.km+' ตัว':'')+(S.hp<mhp()*.35&&i+1<n?' อันตราย เลือดเหลือน้อย รีบกินโอสถฟื้นเลือด':'')+(i+1<n?' สายที่ '+(i+2)+' ฟาดในอีก '+Math.round(TR_GAP/1000)+' วินาที ใช้วิชาโจมตีสู้ลดความแรงได้':''));
 TB.ph='after';TB.t1=Date.now()+TR_GAP;TB.guard=0}
/* จบทัณฑ์: ok = ผ่าน, fail = ล้มเหลว, cancel = ยกเลิกช่วงเตรียมตัว (ไม่เสียแต้ม แต่รอ 30 นาที), abort = ยกเลิกเพราะระบบขัดข้อง (ไม่ลงโทษผู้เล่น) */
function tribEnd(kind,why){
 if(!TB.on)return;
 const test=!!TB.test,n=TB.plan?TB.plan.length:0,from=TB.from,ph0=TB.ph;
 try{if(TB.net&&HOOK.tribPub)HOOK.tribPub('end',{res:kind})}catch(e){}
 TB.on=0;TB.ph='';S.tribPrep=0;
 try{if(ph0==='cloud'||ph0==='charge')skFx('cancel','thunderfall',SK.thunderfall,{})}catch(e){}/* หยุดเสียงรวมพลังที่ยังค้าง */
 try{if(CAST.on)castCancel('ทัณฑ์สายฟ้า')}catch(e){}
 if(kind==='ok'){
  if(test){S.hp=mhp();S.qi=mqi();tribSay('ซ้อมทัณฑ์สายฟ้าผ่านครบ '+n+' สาย ไม่มีผลต่อขั้นพลังและแต้มฝึกฝน');return}
  if(!R[from]||!R[from+1]){S.tribPend=0;return tribSay('ทัณฑ์สายฟ้าขัดข้อง ข้อมูลขั้นพลังผิดปกติ ไม่เสียอะไร')}
  xpg('trok,'+from,()=>{S.exp=Math.max(0,S.exp-R[from][3]);S.step=from+1});if(from>=49)S.trb83=dayKey();S.tribPend=0;S.hp=mhp();S.qi=mqi();try{HOOK.mpAct&&HOOK.mpAct('lvl')}catch(e){}
  tribSay('ทะลวงสำเร็จ ผ่านทัณฑ์สายฟ้าครบ '+n+' สาย ร่างกายถูกสายฟ้าหลอมใหม่ เจ้าก้าวสู่'+realmName(S.step)+' เลือดและลมปราณเต็ม');
  try{save()}catch(e){}return}
 if(kind==='fail'){
  if(test){S.hp=Math.max(1,Math.round(mhp()*.5));tribSay('ซ้อมทัณฑ์สายฟ้าล้มเหลว ไม่มีผลต่อขั้นพลังและแต้มฝึกฝน');try{sfx('die')}catch(e){}return}
  let gd=false;try{gd=typeof window.__PCGUARD==='function'&&!!window.__PCGUARD()}catch(e){gd=false}/* รอบ 158 โอสถพิทักษ์รากฐาน: แต้มไม่หาย ท้าใหม่ได้วันเดียวกัน */
  if(!gd){xpg('trno,'+S.step,()=>{S.exp=S.step>=49?Math.max(0,Math.floor((+S.exp||0)-((R[S.step]||[0,0,0,0])[3]))):Math.floor((+S.exp||0)*.2)});S.tribDay=dayKey()}S.tribPend=0;S.hp=S.step>=49?1:Math.max(1,Math.round(mhp()*.1));S.qi=Math.round(mqi()*.1);
  if(gd)tribSay('ทะลวงล้มเหลว ทัณฑ์สายฟ้าสลายร่างกาย แต่โอสถพิทักษ์รากฐานแตกออกคุ้มครองรากฐานไว้ แต้มฝึกฝนไม่หายแม้แต่แต้มเดียว เหลือแต้มฝึกฝน '+Math.floor(S.exp)+' พักฟื้นแล้วท้าทัณฑ์ใหม่ได้ในวันนี้');
  else tribSay('ทะลวงล้มเหลว ทัณฑ์สายฟ้าสลายร่างกาย '+(S.step>=49?'แต้มฝึกฝนที่ใช้รับทัณฑ์รอบนี้หายไป เลือดเหลือ 1 ':'แต้มฝึกฝนหายไป 80 เปอร์เซ็นต์ ')+'เหลือแต้มฝึกฝน '+Math.floor(S.exp)+' วันนี้ท้าซ้ำไม่ได้ ต้องรอวันพรุ่งนี้');
  try{sfx('die')}catch(e){}
  try{save()}catch(e){}return}
 if(kind==='cancel'){
  if(!test){S.tribCd=Date.now()+TR_CD;try{save()}catch(e){}}
  return tribSay(why||(test?'ซ้อมทัณฑ์สายฟ้าถูกยกเลิก':'ยกเลิกการเตรียมรับทัณฑ์สายฟ้า ไม่เสียแต้มฝึกฝน ต้องรอ 30 นาทีจึงจะท้าใหม่ได้'))}
 if(!test){S.tribPend=0;try{save()}catch(e){}}
 tribSay(why||'ทัณฑ์สายฟ้าถูกยกเลิก')}
function tribTick(){
 if(!TB.on)return;
 if(!TB.plan||!TB.T){tribEnd('abort','ทัณฑ์สายฟ้าขัดข้อง ข้อมูลหาย ยกเลิกให้แล้ว ไม่เสียอะไร');return}
 const now=Date.now();
 if(S.x!==TB.x||S.y!==TB.y){posAllow();S.x=TB.x;S.y=TB.y;posNote();render();blockSay(TB.ph==='prep'?'กำลังเตรียมรับทัณฑ์สายฟ้า ขยับออกจากจุดนี้ไม่ได้':'ทัณฑ์สายฟ้ากำลังจะฟาด หนีไม่ได้')}
 if(S.fl||S.alt>0){S.fl=false;S.alt=0}
 if(TB.ph==='prep'){
  const left=Math.max(0,Math.ceil((TB.tp-now)/1000));let j=TB.rem;while(j<TR_REM.length&&left<=TR_REM[j])j++;
  if(j>TB.rem&&left>0){TB.rem=j;tribPrepSay(left)}else if(j>TB.rem)TB.rem=j;
  if(now>=TB.tp)tribCloud();return}
 if(S.med)S.med=false;
 if(TB.ph==='cloud'){if(now>=TB.tc)tribCharge(0);return}
 if(TB.ph==='charge'){tribStrike();return}/* รอบ 161: ไม่มีช่วงรวมพลังแล้ว ถ้าเจอสถานะเก่าค้างให้ฟาดทันที */
 if(TB.ph==='after'&&now>=TB.t1){if(TB.i+1>=TB.plan.length)tribEnd('ok');else tribCharge(TB.i+1)}}
setInterval(()=>{try{tribTick()}catch(e){try{bugLog('ทัณฑ์สายฟ้า',e.message)}catch(x){}try{tribEnd('abort','ทัณฑ์สายฟ้าขัดข้อง ยกเลิกให้แล้ว ไม่เสียอะไร')}catch(x){}}},250);
/* ความมืดและเสียงของทัณฑ์ (ทั้งของเราและของคนอื่นที่รับทราบจากเครือข่าย) ตรวจทุกครึ่งวินาที */
setInterval(()=>{try{trDark()}catch(e){}try{if(HOOK.tribSnd)HOOK.tribSnd(tribList())}catch(e){}},500);
/* ตายระหว่างทัณฑ์ (ถูกอสูรรุม) = ล้มเหลวของทัณฑ์ ไม่เด้งกลับลานเกิดทั้งที่ทัณฑ์ยังค้าง ใช้ตะขอ DIEH ของระบบเดิม
   ตายระหว่างเตรียมตัว = ยกเลิกทัณฑ์ (ไม่เสียแต้ม รอ 30 นาที) แล้วตายตามปกติ */
DIEH.push(()=>{if(TB.on){if(TB.ph==='prep'){tribEnd('cancel','ตายระหว่างเตรียมรับทัณฑ์สายฟ้า ทัณฑ์ถูกยกเลิก ไม่เสียแต้มฝึกฝน ต้องรอ 30 นาทีจึงจะท้าใหม่ได้');return false}tribEnd('fail');return true}return false});
function die(m){if(DIEH.some(h=>{try{return h(m)===true}catch(e){bugLog('ตาย',e.message);return false}}))return;/* ตะขอรอดตาย เช่น ตำรากายาอมตะ */
 try{if(typeof HOOK.onDie==='function')HOOK.onDie(m)}catch(e){bugLog('ตาย','แจ้งคู่ต่อสู้ไม่สำเร็จ '+e.message)}/* รอบ 161: ตายจริงแล้ว แจ้งคู่ต่อสู้ที่เพิ่งสู้กันว่าเจ้าตาย (ไม่ให้เขาเห็นเจ้าหายวับ) */
 if(CAST.on)castCancel();posAllow();S.hp=mhp();S.qi=mqi();S.x=SP0[0];S.y=SP0[1];S.med=false;S.alt=0;S.fl=false;S.fear=0;auto=false;walk=false;target=null;mode='play';posNote();window.__RSP9=Date.now();say(m+' ฟื้นที่ลานเกิดหมู่บ้านลำธารใส');sfx('die')}

//#endregion [game 000320]

//#region [game 000360] nearest REACH REACH_BIG reachTier reach
/* ===== combat ===== */
function nearest(r){const z=zoneAt(S.x,S.y);if(!z)return null;let b=null,bd=r;MS.forEach(m=>{if(!m.dead&&m.z===z.id){const d=dist(S,m);if(d<=bd){bd=d;b=m}}});return b}
/* ===== การต่อสู้ (คำสั่งผู้บงการ 31 ตุลาคม 2569 รอบที่ 5) ยุบรวมตัวห่อ useSlot 5 ชั้นเดิม (แกน PATCH 6 ตรึงศัตรู PATCH 7 รักษาและโจมตีกลุ่ม PATCH 11 เขตปลอดภัย ระบบเสียง ตำราลับ) ไว้ที่ต้นฉบับนี้ที่เดียว =====
   1) ระยะโจมตีตามขั้นพลัง (กฎหมวด 9.8) 1 เมตร = 1 ก้าว: ขั้น 1 ประชิด 1.5 / ขั้น 2 3 / ขั้น 3 5 / ขั้น 4 8 / ขั้น 5 12 / ขั้น 6 13 / ขั้น 7 14 / ขั้น 8 ขึ้นไป 15 ก้าว
      วิชาพื้นฐาน (basic: หมัดทะลวงหิน ดัชนีปราณ) ไกลเท่าระยะของขั้น วิชาอื่นไกลได้ไม่เกินระยะของวิชาเอง และไม่เกินระยะของขั้น (ขั้นต่ำยังปล่อยปราณไปไกลไม่ได้)
      เช่น ดาบเบิกนภา (สูงสุด 8) ขั้น 1 ฟันประชิด 1.5 ขั้น 2 ปล่อยคลื่นลมปราณเล็กๆ 3 ขั้น 3 คลื่นดาบ 5 ขั้น 4 ขึ้นไป 8 ก้าว
   2) กดโจมตีได้ตลอดเวลาแม้ไม่มีอสูร (ฟันลม) ทุกการโจมตีและทุกวิชาเสียลมปราณ ลมปราณหลอดเดียวใช้ทุกอย่างรวมทั้งขี่กระบี่ หมดแล้วนั่งสมาธิ (Z) ฟื้นฟู
   3) ระบบหลบ: เป้าอยู่ไกลเกินระยะ = ตีไม่โดน คำนวณระยะจริงตอนปล่อยพลัง วิชารวมพลัง (ct) ถ้าเป้าเดินออกนอกระยะระหว่างรวมพลัง = เป้าหลบได้
   4) วิชารวมพลัง ct วินาที (ฝ่ามืออัสนี ยันต์เพลิง พายุหิมะ ฯลฯ) ระหว่างรวมพลังเดินและโจมตีด้วยวิชาอื่นได้ (รวมพลังซ้อนกันสองวิชาไม่ได้) นั่งสมาธิ = ยกเลิก ไม่เสียลมปราณ ถูกโจมตีไม่ตัดการรวมพลัง
   5) ตรวจสถานะก่อนตีทุกครั้ง (กฎหมวด 9.12): เลือด ช่อง วิชา เขต เป้า ระยะ ลมปราณ คูลดาวน์ หวาดกลัว ขี่กระบี่ ปีนเขา เขตปลอดภัย (ในเขตปลอดภัยฝึกท่าฟันลมได้ แต่ไม่มีผู้ใดบาดเจ็บ)
   เสียง: ระบบเสียงลงทะเบียน HOOK.skFx(จังหวะ, วิชา, ข้อมูล) จังหวะ charge รวมพลัง / hit ปล่อยพลังแล้วโดนเป้า / air ปล่อยพลังไม่โดนอะไร / cast รักษาหรือเกราะ / cancel ยกเลิกรวมพลัง */
const REACH=[1.5,3,5,8,12,13,14,15];
/* รอบที่ 7: ขั้นใหญ่ตั้งแต่แก่นทองคำ ระยะโจมตีไกลขึ้นตามขั้น [ขั้นเริ่มต้น, ระยะโจมตีพื้นฐาน, ตัวคูณระยะวิชาและรัศมีโจมตีกลุ่ม]
   แก่นทองคำ 24 ก้าว (x1.6) วิญญาณแรกเริ่ม 33 ก้าว (x2.2) เทพแปลงกาย 45 ก้าว (x3) ตามนิยายเซียน ยิ่งขั้นสูงยิ่งสะกดศัตรูได้ไกลโดยไม่ต้องเข้าใกล้ */
const REACH_BIG=[[40,45,3],[30,33,2.2],[20,24,1.6]];
const reachTier=()=>{const s=Number.isInteger(S.step)?S.step:0;for(const t of REACH_BIG)if(s>=t[0])return t;return null};
function reach(){const s=Number.isInteger(S.step)?S.step:0;const t=reachTier();if(t)return t[1];return s>=REACH.length?15:REACH[Math.max(0,s)]}
const rngMul=()=>{const t=reachTier();return t?t[2]:1};
const aoeR=k=>Math.round((Number(k&&k.aoe)||0)*rngMul()*10)/10;
/* รอบ 158 (21 พ.ย. 2569 ผู้บงการสั่ง): อาวุธหนักห้าชนิด ดาบ ขวาน กระบอง ง้าว ค้อน แรงกว่า ตีไกลกว่า และแรงกระแทกรอบตัวกว้างกว่าอาวุธเบา (นิยายเซียน: กระบี่หนักไร้คม ใช้น้ำหนักทลายทุกสิ่ง)
   a ตัวคูณพลังโจมตีของตัวอาวุธ / r ตัวคูณระยะตีพื้นฐาน / รัศมีแรงกระแทกรอบตัว = b + f x ระยะตีพื้นฐานของอาวุธนั้น (ขั้นยิ่งสูงยิ่งกว้าง) / p ส่วนแรงที่อสูรรอบตัวโดน / n จำนวนอสูรรอบตัวสูงสุด
   อาวุธเบา (กระบี่ ทวน พัด แส้ กรงเล็บ ขลุ่ย ระฆัง กระจก) ใช้ค่าเดิม ทักษะประจำอาวุธเดิมของทุกชนิดยังทำงานครบ */
const HVW={saber:{a:1.25,r:1.2,b:2.5,f:.2,p:.3,n:4},axe:{a:1.35,r:1.2,b:3,f:.22,p:.35,n:5},staff:{a:1.25,r:1.35,b:3,f:.25,p:.3,n:6},halb:{a:1.3,r:1.4,b:3.5,f:.3,p:.45,n:8},hammer:{a:1.45,r:1.25,b:4,f:.32,p:.5,n:8}};
let HVC={id:null,k:''};
const hvKind=()=>{try{const id=S.wpn;if(!id||!I[id])return '';if(HVC.id!==id&&typeof window.__WKOF==='function')HVC={id,k:String(window.__WKOF(id)||'')};return HVC.id===id?HVC.k:''}catch(e){return ''}};
const hvW=()=>HVW[hvKind()]||null;
/* รอบ 168: ตัวคูณอาวุธหนักของอาวุธชิ้นใดก็ได้ (ไม่ต้องสวมอยู่) ใช้บอกโจมตีที่นับจริงในข้อความของ และตัวตรวจสวมอุปกรณ์ เดิมบอกแต่ค่าดิบ ของใหม่ฟังดูแรงกว่าแต่ใส่แล้วโจมตีรวมลด */
const hvMulOf=id=>{try{const d=I[id];if(!d||d.u!=='eq'||typeof window.__WKOF!=='function')return 1;const h=HVW[String(window.__WKOF(id)||'')];return h&&h.a>0?h.a:1}catch(e){return 1}};
const hvRad=h=>h?Math.round((h.b+h.f*reach()*h.r)*10)/10:0;
const hvTxt=k=>{const h=HVW[k];if(!h)return '';return ' อาวุธหนัก: พลังโจมตีของตัวอาวุธ +'+Math.round((h.a-1)*100)+' เปอร์เซ็นต์ ตีพื้นฐานไกลขึ้น '+Math.round((h.r-1)*100)+' เปอร์เซ็นต์ ทุกครั้งที่ตีโดน แรงกระแทกโดนอสูรรอบตัวตัวละ '+Math.round(h.p*100)+' เปอร์เซ็นต์ สูงสุด '+h.n+' ตัว รัศมี '+h.b+' ก้าว บวก '+Math.round(h.f*100)+' ส่วนร้อยของระยะตี ขั้นยิ่งสูงยิ่งกว้าง'};
function effRng(k){if(!k||k.heal||k.buff||k.passive)return 0;if(k.basic){const h=hvW();return h?Math.round(reach()*h.r*10)/10:reach()}return Math.min(Math.round((Number(k.rng)||1.5)*rngMul()*10)/10,reach())}
const qiCost=k=>Math.max(1,Math.round(Number(k&&k.c)||0));
const CAST={on:false,id:null,slot:-1,t0:0,t1:0,x:0,y:0,z:'',tg:null,tm:0};
const skFx=(ph,id,k,o)=>{try{if(HOOK.skFx)HOOK.skFx(ph,id,k,o||{})}catch(e){bugLog('เสียงวิชา',e.message)}};
const noFightAt=()=>{if(inArena())return false;/* สนามประลอง: สู้กันได้แม้อยู่ในเมืองหลวง */try{if(typeof noFight9==='function')return noFight9()}catch(e){}return false};
const monDef=m=>{const d=MD[m.k];return d&&Number.isFinite(d.def)?d.def:0};
/* รอบ 313: ส่วนที่ป้องกันของอสูรกันไม่อยู่ ใช้หลักของสูตรกลาง PW304 (กันได้ไม่เกิน 85 ส่วนร้อย) st = ขั้นของผู้ตี ทุกจุดที่ตีอสูรเรียกตัวนี้ตัวเดียว คู่ประลองเป็นผู้คน ยังคิดแบบเดิม */
const monThr=(m,st)=>m&&m.duel?100/(100+monDef(m)):PW304.thr(monDef(m),st==null?S.step:st);
/* ===== รอบที่ 10 (6 พ.ย. 2569): ระดับพลังของผู้เล่นต้องสัมพันธ์กับอสูรและบอสจริง =====
   1) ช่องว่างขั้นใหญ่ (gapMulAt): ผู้เล่นขั้นใหญ่ต่ำกว่าอสูร (เช่น สร้างรากฐานสู้แก่นทองคำ) ความเสียหายที่ทำได้เหลือ 1 ใน 100 ต่อหนึ่งขั้นใหญ่ที่ต่ำกว่า (นิยายเซียน: ข้ามขั้นใหญ่สู้ไม่ได้)
      ขั้นใหญ่เดียวกันแต่ต่ำกว่าอสูรเกิน 3 ขั้น ความเสียหายลดลงขั้นละ 40% (ขั้นต่ำเหลือ 2%) ผู้เล่นขั้นเท่ากับขั้นที่โซนรับเข้าไม่โดนลด
   2) บอสทุกตัว (BOSSREQ = จำนวนผู้ฝึกตนที่ต้องมี): ต้องมีผู้ฝึกตนระดับใกล้เคียงบอส (ไม่ต่ำกว่าระดับบอส 3 ขั้น) อยู่ใกล้ตัวบอสภายใน 30 ก้าวตามจำนวนที่กำหนด
      ไม่ครบ = ปราณคุ้มกันบอสสะกด ความเสียหายเหลือ 0.2% (ล้มไม่ได้) ครบ = พลังรวมตี้คูณตามจำนวนคน (สูงสุด 5) แทนการแบ่งเลือดบอสร่วมกันบนเซิร์ฟเวอร์ที่ยังไม่เปิด
      ผู้เล่นที่ระดับต่ำกว่าบอสเกิน 3 ขั้นเองก็โดนปราณคุ้มกันเช่นกัน ไม่นับเป็นสมาชิกตี้ ผู้พัฒนาที่เปิดโหมดเทพ (godOn) ข้ามเงื่อนไขนี้เพื่อทดสอบ */
/* รอบที่ 10 ส่วนที่ 2: เลือดบอสใช้ร่วมกันบน Realtime Database (bossdmg/{โซน_บอส}/{uid} = {d ความเสียหายสะสมของผู้เล่นคนนั้น, t เวลา}) เลือดบอสของแต่ละเครื่อง = เลือดเต็ม - ความเสียหายตัวเอง - ผลรวมของคนอื่นที่สดไม่เกิน 120 วินาที
   เซิร์ฟเวอร์ปฏิเสธหรือยังไม่ต่อ (BSH.on เป็นเท็จ) จะถอยไปใช้พลังรวมตี้คูณตามจำนวนคนแทน ต้องเพิ่มกฎ bossdmg ใน Realtime Database (ดู reports/rtdb-rules.json) */
const BSH={on:false,note:(m,d)=>{m.myd=(m.myd||0)+d}};
const sharedSum=(E,me,now)=>{let s=0;if(E&&typeof E==='object')Object.keys(E).forEach(id=>{const v=E[id];if(id===me||!v||!Number.isFinite(v.d)||v.d<0||!(v.t>now-120000))return;s+=Math.min(v.d,1e19)});return s};/* รอบ 313: เลือดบอสขั้นสูงเกิน 1e16 แล้ว เพดานเดิมตัดความเสียหายของเพื่อนร่วมตี */
const applyShare=(m,sum)=>{const d=MD[m.k];if(!d||!(sum>=0))return false;const mx=d.hp,prev=m.shr||0;m.shr=sum;m.hp=Math.min(mx,m.hp-(sum-prev));if(m.hp<=0){if((m.myd||0)>=mx*.02)return true;m.hp=1}return false};

/* รอบที่ 33 (11 พ.ย. 2569): แก้บั๊กบอสออนไลน์ ใช้ช่อง bossdmg เดิม ไม่เพิ่มกฎฐานข้อมูล
   1) เลือดบอสไม่คืนเองเมื่อบันทึกของคนอื่นหมดอายุหรือถูกลบ (เดิมคิดจากผลรวม ผลรวมลดเลือดก็เด้งคืน) ตอนนี้จำว่าได้หักของแต่ละคนไปเท่าไรแล้ว หักเฉพาะส่วนที่เพิ่ม
   2) ใครล้มบอสได้ ส่งสัญญาณบอสตาย (d = 4 เท่าของเลือดเต็ม) ไว้ 20 วินาที ทุกเครื่องที่อยู่ใกล้เห็นบอสตายพร้อมกัน ได้รางวัลถ้าตีไปแล้วอย่างน้อย 2% ไม่ค้างเลือด 1 อีก
   3) บอสในเครื่องเราตายอยู่ (รอเกิดใหม่) แต่มีคนอื่นกำลังสู้ตัวนี้อยู่ บอสในเครื่องเราเกิดใหม่ทันที พร้อมเลือดที่ถูกตีไปแล้ว จะได้เห็นบอสและเข้าช่วยได้ */
/* รอบที่ 36: อสูรและบอสตีแรงขึ้น อสูรธรรมดา 1.3 เท่า บอส 1.6 เท่า และอสูรที่ขั้นใกล้ผู้เล่น (ต่ำกว่าไม่เกิน 3 ขั้น) ตีทะลุเกราะได้ขั้นต่ำเป็นสัดส่วนของเลือดสูงสุด
   อสูรธรรมดาอย่างน้อย 2.5% บอสตีปกติ 7% ท่าพิเศษของบอส 12% (โล่ปราณลดครึ่ง) อุปกรณ์หลอมสูงจึงไม่ทำให้บอสตีไม่เข้าอีก */
function hard36(m,dm,sk){try{const boss=BOSSES.includes(m.k)||!!BOSSREQ[m.k];let d=dm*(boss?1.6:1.3);const mr=MRM[m.k]!=null?MRM[m.k]:Math.max(0,((MD[m.k]&&MD[m.k].lv)||1)-1);
 if(!boss&&Number.isFinite(mr)&&mr>=(S.step|0)-3){const fl=mhp()*(boss?(sk?.12:.07):.025)*(buff>Date.now()?.5:1)*(.9+Math.random()*.2);if(fl>d)d=fl}
 if(m&&m.duel&&Number.isFinite(d)&&Number.isFinite(m.duel.rr)){const f2=mhp()*Math.min(.45,.07*m.duel.rr)*(.85+Math.random()*.3);if(f2>d)d=f2}/* รอบ 119: ผู้คนที่พลังรวมสูงกว่าตีแรงตามอัตราส่วน */
 if(m&&m.duel&&Number.isFinite(d)){const fl=Math.ceil(mhp()*.1);if(S.hp-d<=fl){d=Math.max(1,Math.min(d,S.hp-fl));m.duel.lose=1}}/* รอบ 107: ประลองไม่เอาชีวิต เลือดเหลือหนึ่งในสิบจบการประลอง */

 return Number.isFinite(d)?Math.max(1,Math.round(d)):dm}catch(e){return dm}}
function bsStep(m,E,me,now,sn,put,del,ld){/* ได้รางวัลเมื่อคนอื่นล้มบอส ต้องตีเองอย่างน้อย 2% ภายใน 3 นาทีที่ผ่านมา และยังอยู่แผนที่เดียวกับบอส */const share=()=>{try{const z=zoneAt(S.x,S.y);let fol=false;try{const F=window.__FOCMD&&window.__FOCMD.FO,L=typeof F==='function'?F():F;fol=Array.isArray(L)&&L.some(o=>o&&o.z===m.z&&Math.hypot(o.x-m.x,o.y-m.y)<20)}catch(e){}try{const P=window.__PET;if(P&&P.o&&!P.o.hid&&P.o.z===m.z)fol=true}catch(e){}return (m.pws?(m.myd||0)>0:(m.myd||0)>=MD[m.k].hp*(m.sbid?0.1:0.02))&&now-(m.myT||0)<180000&&((!!z&&z.id===m.z)||fol)}catch(e){return false}};const mx=MD[m.k].hp,RM=respMs(m),KS=Math.min(9e8,mx*4),isK=v=>!!v&&v.kill===1;
 /* รอบที่ 35: การตายของบอสเป็นข้อมูลกลาง ทุกคนในเกมใช้เวลาตายเดียวกัน (บันทึกการตายเก็บไว้จนบอสเกิดใหม่) บอสจึงตายและเกิดใหม่พร้อมกันทุกเครื่อง */
 let dT=0;Object.keys(E).forEach(id=>{const v=E[id];if(isK(v)&&v.t>sn-RM&&(!dT||v.t<dT)&&(!m.sbid||SM199.seen(id)))dT=v.t});/* รอบ 199: อสูรร่วม นับบันทึกการล้มเฉพาะคนที่อยู่รอบตัวในตำแหน่งที่เราเห็น */
 if(dT){const T=Math.max(2,Math.round(now-(sn-dT)));
  if(!m.dead){const fresh=sn-dT<20000;if(fresh&&share()){if(m.sbid)m.rk=1;kill(m)}else{m.sdie=1;m.hp=0;if(m.ai)m.ai.st='dead';if(target===m)target=null;if(m.sbid){if(fresh)SM199.odie(m)}else if(fresh&&(!m.pws||Math.hypot(m.x-S.x,m.y-S.y)<=20))try{say(MD[m.k].n+' ถูกผู้ฝึกตนคนอื่นล้มแล้ว'+(m.pws?'':' เกิดใหม่ในอีก '+Math.round(RM/60000)+' นาที'))}catch(e){}}m.dead=T}
  if(Math.abs(m.dead-T)>1500)m.dead=T;try{if(S.bd&&BOSSES.includes(m.k))S.bd[m.k]=m.dead}catch(e){}}
 if(m.dead){m._dd=1;
  if(!dT&&m.kb!==m.dead&&!m.sdie&&now-m.dead<15000){m.kb=m.dead;put({kill:1,d:Math.round(KS),t:Math.round(sn-(now-m.dead))})}
  else if(!m.sbid&&!dT&&ld&&m.kb!==m.dead&&now-m.dead>30000&&m.dead>1){m.dead=1;m.sdie=0;m._nb=1;try{if(S.bd)delete S.bd[m.k]}catch(e){}}/* เซิร์ฟเวอร์ไม่มีบันทึกว่าบอสตาย: บอสยังอยู่ ให้ตรงกับทุกคน */
  if(now-m.dead>20000&&(m.myd||m.wd)){m.myd=0;m.wd=0;m.shr=0;if(!isK(E[me]))del()}
  if(m.sbid&&now-m.dead>25000&&E[me]&&!m._kx){m._kx=1;del()}/* รอบ 199: อสูรร่วมรหัสใช้ครั้งเดียว ลบบันทึกการล้มของเราทิ้ง ไม่ค้างในฐานข้อมูล */
  return true}
 if(m._dd){m._dd=0;m.sdie=0;m.kb=0;m.bsv={};if(m._nb)m._nb=0;else Object.keys(E).forEach(id=>{if(E[id]&&Number.isFinite(E[id].d))m.bsv[id]=isK(E[id])?-1:E[id].d})}m.bornS=sn-5000;
 if(isK(E[me])&&now-(m._kd||0)>15000){m._kd=now;del()}
 if(!m.bsv||typeof m.bsv!=='object')m.bsv={};
 let dmg=0;Object.keys(E).forEach(id=>{if(id===me)return;if(m.sbid&&!SM199.seen(id))return;const v=E[id];if(!v||!Number.isFinite(v.d)||v.d<0)return;
  if(isK(v)){m.bsv[id]=-1;return}if(m.bornS&&v.t<m.bornS)return;/* ความเสียหายจากรอบก่อนที่บอสจะเกิดใหม่ ไม่นับ */
  if(!(v.t>sn-120000))return;const pv=m.bsv[id]<0?0:(m.bsv[id]||0);if(v.d>pv){dmg+=v.d-pv;m.bsv[id]=v.d;(m.lw=m.lw||{})[id]=now}});
 if(dmg>0){m.hp=Math.min(mx,m.hp-dmg);m.shr=(m.shr||0)+dmg}
 if(m.hp<=0){if(share()){if(m.sbid)m.rk=1;kill(m)}else{m.sdie=1;m.dead=Date.now();m.hp=0;if(m.ai)m.ai.st='dead';if(target===m)target=null;if(m.sbid)SM199.odie(m)}return true}
 /* 4) ตำแหน่งบอสตรงกัน: ถ้าเราไม่ได้สู้กับบอสเอง แต่มีคนอื่นกำลังตีอยู่ บอสในเครื่องเราย้ายไปอยู่ติดตัวคนที่กำลังสู้ (บอสไล่ตามคนที่ตีมันอยู่แล้ว) ได้ยินและเห็นบอสที่เดียวกัน
    รอบ 284 (B284-11): คนที่สู้ยืนตีจากนอกถิ่นของมันได้ ในเครื่องของเขาอสูรไล่มาได้แค่ขอบถิ่น เครื่องเราจึงวางที่ขอบถิ่นด้านที่ใกล้เขาที่สุด เดิมวางนอกถิ่น ตัวกันดึงกลับ แล้ววางใหม่วนทุกวินาที เสียงอสูรกระโดดไปมา */
 try{
  const mine=now-(m.myT||0)<10000||(m.ag&&Math.hypot(S.x-m.x,S.y-m.y)<15);
  if(!m.sbid&&!mine&&m.lw&&HOOK.liveAll&&Array.isArray(m.home)){/* อสูรร่วมย้ายตามคนที่สู้ด้วย SM199.reloc */let fid=null,ft=now-8000;Object.keys(m.lw).forEach(id=>{if(m.lw[id]>ft){ft=m.lw[id];fid=id}});
   const p=fid&&(HOOK.liveAll()||[]).find(v=>v&&String(v.id).split('~')[0]===fid&&v.z===m.z&&Number.isFinite(v.x)&&Number.isFinite(v.y));
   if(p&&HOOK.aiTerr&&HOOK.aiCanStand&&Math.hypot(p.x-m.home[0],p.y-m.home[1])<=30){const O=window.__MAI&&window.__MAI.occ,TR=HOOK.aiTerr(m),px=Math.round(p.x),py=Math.round(p.y);let gx=px,gy=py,bd=1e9;
    if(!TR.some(r=>px>=r[0]&&px<=r[2]&&py>=r[1]&&py<=r[3]))TR.forEach(r=>{const x=Math.max(r[0],Math.min(r[2],px)),y=Math.max(r[1],Math.min(r[3],py)),d=Math.hypot(x-px,y-py);if(d<bd){bd=d;gx=x;gy=y}});
    if(Math.hypot(gx-m.x,gy-m.y)>2.5)for(const [dx,dy] of (bd<1e9?[[0,0]]:[]).concat([[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[1,1],[-1,1],[0,-2],[2,0],[-2,0],[0,2]])){const x=gx+dx,y=gy+dy;
     if(!HOOK.aiCanStand(m,x,y)||solidAt(x,y))continue;
     if(O){const k0=m.x+','+m.y;if(O.get(k0)===m)O.delete(k0);O.set(x+','+y,m)}m.x=x;m.y=y;if(m.ai&&m.ai.st!=='dead'){m.ai.st='idle';m.ai.t=now+900}break}}}}catch(e){}
 return false}
const BOSSREQ={pboar:2,bsnake:2,king:3,lion:3,king2:3,bsnake2:4,lion2:4,sqn3:3,bkb3:3},NEAR_LO=3,PARTY_R=30,PARTY_CAP=5,BARRIER=.002;

//#endregion [game 000360]

//#region [game 000370] รอบ 199 (4 ธ.ค. 2569 ผู้บงการ: "ตอนที่ตัวละครอื่นยืนอยู่ แล้วเราได้ยินเสียงเหมือนเขา… | SM199
/* ===== รอบ 199 (4 ธ.ค. 2569 ผู้บงการ: "ตอนที่ตัวละครอื่นยืนอยู่ แล้วเราได้ยินเสียงเหมือนเขาโดนตี แต่พอเราเข้าไปตีช่วย ก็ตีสนับสนุนตัวนั้นไม่ได้ แล้วก็ไม่เห็น ต้องให้เขาเป็นคนกดตีเอง มันถึงจะตาย" และ "สัตว์อสูรไง")
   อสูรร่วมกัน (SM199)
   ต้นเหตุ: อสูรในโลกเกิดแยกในเครื่องของแต่ละคน (spawn สุ่มตำแหน่งด้วย Math.random) อสูรตีได้เฉพาะผู้เล่นในเครื่องตัวเอง (monAttack)
     รอบ 173 ส่งแค่เสียงอสูรตีออกไปให้คนรอบตัว อสูรตัวที่ไล่ตีเพื่อนจึงมีอยู่ในเครื่องของเพื่อนคนเดียว เครื่องเราไม่มีตัวนั้น มองไม่เห็น เลือกเป้าไม่ได้ ตีไม่ได้
   แก้โดยไม่วางกฎฐานข้อมูลใหม่ (ใช้ช่อง bd ของตำแหน่ง และ bossdmg ของระบบร่วมล้มบอสเดิม):
     1) อสูรที่เรากำลังสู้ (เราหรือศิษย์ ผู้ติดตาม สัตว์อสูรของเราตีมัน หรือมันตีเรา) ได้รหัสร่วม sbid = m~ชนิด~รหัสเครื่อง~ลำดับ (ยาวไม่เกิน 30 ตัวอักษร ไม่ขึ้นต้นด้วย wb)
     2) เมื่อมีผู้เล่นอื่นในแผนที่เดียวกันในระยะ 45 ก้าว ส่งรหัสอสูรที่สู้อยู่ในช่อง bd ของตำแหน่งทีละตัว หมุนเวียนทุกวินาที บันทึกการล้มส่งก่อน
     3) เครื่องคนรอบตัวที่ไม่มีอสูรตัวนั้น สร้างตัวแทน (prx) ยืนข้างผู้เล่นที่สู้อยู่ ตัวแทนตามคนที่สู้กับมันอยู่ เมื่อเราไม่ได้สู้กับมันเอง
     4) เลือดลดร่วมกันด้วยระบบร่วมล้มบอส (bsStep) เขียน bossdmg เฉพาะอสูรที่มีคนอื่นร่วมสู้จริง สู้คนเดียวไม่เขียนอะไรเพิ่ม
     5) รางวัล (ผู้บงการเลือก "ทุกคนที่ตีถึง 10%"): ใครตีถึง 10% ของเลือดได้แต้มและของตกเต็ม ไม่ถึงไม่ได้ (เกมบอกเหตุผล) สู้คนเดียวได้เต็มเหมือนเดิม
   กันโกง: บันทึกการล้มและความเสียหายใน bossdmg นับเฉพาะผู้เล่นที่อยู่รอบตัวในตำแหน่งที่เราเห็นภายใน 60 วินาที ชนิดอสูรต้องเกิดในแผนที่นั้นจริง
     ตัวแทนทั้งหมดไม่เกิน 24 ตัว ต่อผู้เล่นหนึ่งคนไม่เกิน 8 ตัว สร้างได้ไม่เกิน 40 ตัวต่อ 5 นาที
   ไม่แตะบอส (ใช้ระบบร่วมล้มบอสเดิม) อสูรโลกใบเล็ก (ใช้ร่วมกันเองแล้ว) อสูรประลอง อสูรที่เสกชั่วคราว และพื้นที่ส่วนตัว (คฤหาสน์ สำนักส่วนตัว เรือเหาะ) ===== */
const SM199=(()=>{
 const Q={err:0,last:'',eng:0,mk:0,rm:0,nrw:0,odie:0,rel:0,ann:0,rej:0,seq:0,tk:0,me:'',oth:0,annT:0,rot:0,rotT:0,pubN:0,gcT:0,tkMs:0};
 const SID=(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g,'').slice(0,6).padEnd(6,'0');
 const RX=/^m~([a-z0-9_]{1,12})~([a-z0-9]{6})~([a-z0-9]{1,12})$/,MAX=24,PER=8,CRN=40;
 const MAP=new Map(),EG=new Set(),PX=new Set(),SEEN={},KZ={},CR={},RMQ=[];/* ชุดแก้รอบ 199: RMQ คิวรหัสอสูรร่วมที่ต้องลบบันทึกของเราใน bossdmg */
 const er=(w,e)=>{Q.err++;Q.last=w+': '+String(e&&(e.message||e)).slice(0,90);if(Q.err<=5)try{bugLog('อสูรร่วม',Q.last)}catch(x){}};
 const bossK=k=>BOSSES.includes(k)||!!BOSSREQ[k]||/^nlb|^sr\d[abc]b/.test(String(k));
 const privZ=z=>/^bd_h[mr]/.test(z)||z==='ps_in'||/^bd_sh/.test(z)||/^sw[1-4]$/.test(z);/* ชุดแก้รอบ 199 ครั้งที่สอง (ผู้บงการสั่ง 5 ธ.ค.): สงครามสำนัก (เขต sw1 ถึง sw4) กลับเป็นแบบเดิม ต่างคนต่างมีอสูรของตัวเอง ไม่ใช้อสูรร่วม เดิมรอบ 199 คนอื่นตีปิดอสูรของเราแล้วแต้มสงครามไปตกที่คนตีปิด ถ้าคนตีปิดตีไม่ถึง 10% ไม่มีใครได้แต้มสงครามเลย */
 const kindOK=k=>typeof k==='string'&&/^[a-z0-9_]{1,12}$/.test(k)&&!!MD[k]&&!bossK(k);
 /* อสูรที่ใช้ร่วมกันได้ */
 const ok=m=>!!m&&kindOK(m.k)&&!m.pw&&!m.pws&&!m.pwb&&!m.duel&&!m.pwoff&&(!m.tmp||!!m.prx)&&!privZ(String(m.z||''));
 const newId=k=>{Q.seq=(Q.seq+1)%1296;return 'm~'+k+'~'+SID+'~'+(Date.now()%2176782336).toString(36)+Q.seq.toString(36).padStart(2,'0')};
 const F=['myd','wd','shr','bsv','kb','sdie','_dd','_nb','lw','bornS','_kd','myT','myZ','sbid','egT','soc','rg','nrw','rk','_kx','pvT','rlT','pu','mkT'];
 /* อสูรเกิดใหม่: ชีวิตใหม่ รหัสร่วมใหม่ ความเสียหายของชีวิตก่อนไม่นับ (บอสและอสูรโลกใบเล็กไม่แตะ) */
 const clr=m=>{try{if(!m||bossK(m.k)||m.pws||m.pw||m.prx)return;if(m.sbid&&!m._kx&&((m.wd||0)>0||m.kb)){RMQ.push(m.sbid);if(RMQ.length>200)RMQ.shift()}/* ชุดแก้รอบ 199: อสูรที่เกิดใหม่เร็วกว่า 25 วินาที (กระต่าย 20 วินาที) ถูกล้างรหัสก่อนถึงเวลาลบบันทึก บันทึกจึงค้างในฐานข้อมูลจนกว่าจะออกจากเกม ตอนนี้เข้าคิวลบในรอบซิงก์ถัดไป */if(m.sbid&&MAP.get(m.sbid)===m)MAP.delete(m.sbid);EG.delete(m);for(const f of F)if(m[f]!==undefined)m[f]=undefined}catch(e){er('ล้างค่า',e)}};/* ตั้งเป็น undefined แทนการลบช่อง (ลบช่องทำให้วัตถุอสูรช้าลงทั้งตัว) */
 /* เริ่มสู้: เราหรือพวกของเราตีมัน หรือมันตีเรา คืนค่า true ถ้าอสูรตัวนี้ใช้ร่วมกัน (ให้นับความเสียหายของเรา) */
 const eng=m=>{try{if(!m||m.dead||!MD[m.k])return false;const now=Date.now();
   if(m.sbid){m.egT=now;EG.add(m);return true}
   if(m.prx||!ok(m))return false;
   const z=zoneAt(S.x,S.y);if(!z||z.id!==m.z||!(Math.hypot(m.x-S.x,m.y-S.y)<=20))return false;/* ศิษย์หรือผู้ติดตามล่าอสูรไกลตัว ไม่ใช่การสู้ที่คนรอบตัวเห็น */
   m.sbid=newId(m.k);m.egT=now;MAP.set(m.sbid,m);EG.add(m);Q.eng++;return true}catch(e){er('เริ่มสู้',e);return false}};
 const seen=uid=>{if(!uid)return false;if(uid===Q.me)return true;const s=SEEN[uid];return !!s&&Date.now()-s.t<60000};
 const soc=(m,now)=>!!(m&&m.sbid&&(m.prx||(m.soc>0&&now-m.soc<60000)));
 /* ชนิดอสูรที่เกิดในแผนที่นั้นจริง (กันเครื่องโกงเสกอสูรแรงมาลงทุ่งมือใหม่) */
 const kOK=(zid,k)=>{try{if(privZ(String(zid)))return false;const now=Date.now();let c=KZ[zid];if(!c||now-c.t>60000){const ks=new Set(),z=Z.find(q=>q.id===zid);let pw=false;if(z&&Array.isArray(z.mons))z.mons.forEach(x=>ks.add(x));for(const q of MS)if(q&&q.z===zid){if(q.pw)pw=true;if(!q.tmp)ks.add(q.k)}c=KZ[zid]={t:now,ks,pw}}return !c.pw&&c.ks.has(k)}catch(e){return false}};/* โลกใบเล็กใช้อสูรร่วมของมันเอง และที่ส่วนตัว ไม่สร้างตัวแทน */
 /* ช่องว่างข้างผู้เล่น (ยืนได้จริงตามกติกาอสูร ไม่ทับตัวอื่น ไม่ทับตัวเรา ไม่ลงน้ำ ไม่เข้าเขตปลอดภัย) */
 const spot=(m,x0,y0)=>{const CS=HOOK.aiCanStand;x0=Math.round(x0);y0=Math.round(y0);
  for(let r=1;r<=3;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=x0+dx,y=y0+dy;
   let can=false;try{if(typeof CS==='function')can=CS(m,x,y);else{const z=zoneAt(x,y);can=!!z&&z.id===m.z&&!solidAt(x,y)&&!(x===S.x&&y===S.y)}}catch(e){can=false}
   if(can)return[x,y]}return null};
 const ann=(m,s)=>{try{const now=Date.now(),d=Math.hypot(m.x-S.x,m.y-S.y);if(d>25||now-Q.annT<10000||!(S.hp>0))return;Q.annT=now;Q.ann++;
   say(MD[m.k].n+' กำลังสู้กับ '+String(s.n||'ผู้ฝึกตน').slice(0,20)+' '+rel(m.x-S.x,m.y-S.y))}catch(e){er('บอกอสูร',e)}};
 /* ตัวแทนของอสูรที่คนอื่นกำลังสู้ */
 const mkPx=(bid,k,uid,s,now,zo)=>{try{if(PX.size>=MAX)return null;let n=0;PX.forEach(q=>{if(q.pu===uid)n++});if(n>=PER){Q.rej++;return null}
   const c0=CR[uid]||(CR[uid]=[]);while(c0.length&&now-c0[0]>300000)c0.shift();if(c0.length>=CRN){Q.rej++;return null}
   const z=zo;if(!z||String(z.id).slice(0,20)!==s.z||!kOK(z.id,k)){Q.rej++;return null}/* ตำแหน่งในฐานข้อมูลเก็บชื่อเขตไม่เกิน 20 ตัวอักษร */
   const c=spot({k,z:z.id,tmp:1,prx:1,home:[s.x,s.y]},s.x,s.y);if(!c)return null;
   spawn(z,k,c[0],c[1]);const m=MS[MS.length-1];if(!m||m.k!==k||m.x!==c[0]||m.y!==c[1])return null;
   m.tmp=1;m.prx=1;m.sbid=bid;m.pu=uid;m.pvT=now;m.mkT=now;m.home=[c[0],c[1]];m.egT=0;
   try{const O=window.__MAI&&window.__MAI.occ;if(O)O.set(c[0]+','+c[1],m)}catch(e){}
   MAP.set(bid,m);PX.add(m);c0.push(now);Q.mk++;ann(m,s);return m}catch(e){er('สร้างตัวแทน',e);return null}};
 const rmPx=(m,rm)=>{try{PX.delete(m);EG.delete(m);if(m.sbid&&MAP.get(m.sbid)===m)MAP.delete(m.sbid);
   const i=MS.indexOf(m);if(i>=0){try{const O=window.__MAI&&window.__MAI.occ,kk=m.x+','+m.y;if(O&&O.get(kk)===m)O.delete(kk)}catch(e){}MS.splice(i,1)}
   if(target===m)target=null;if(goal&&goal.mon===m)goal=null;
   const wrote=(m.wd||0)>0||!!m.kb;if(!m.dead){m.dead=Date.now();m.hp=0}if(m.ai)m.ai.st='dead';m.gone=1;Q.rm++;
   if(wrote&&typeof rm==='function'&&m.sbid)rm(m.sbid)}catch(e){er('ลบตัวแทน',e)}};
 /* คนที่สู้กับอสูรตัวนี้ล่าสุด: ตีล่าสุดภายใน 8 วินาที หรือส่งรหัสอสูรตัวนี้ล่าสุดภายใน 10 วินาที */
 const fighter=(m,now)=>{let fid=null,ft=now-8000;if(m.lw)Object.keys(m.lw).forEach(id=>{if(m.lw[id]>ft&&SEEN[id]){ft=m.lw[id];fid=id}});
  if(!fid&&m.rg){let rt=now-10000;Object.keys(m.rg).forEach(id=>{if(m.rg[id]>rt&&SEEN[id]){rt=m.rg[id];fid=id}})}return fid};
 /* อสูรร่วมที่เราไม่ได้สู้เอง ย้ายไปยืนข้างคนที่สู้กับมันอยู่ (ทุกคนเห็นและได้ยินที่เดียวกัน) */
 const reloc=(m,now)=>{try{if(m.dead||!m.ai||m.ai.st==='dead'||(m.stun&&m.stun>now))return;
   if(now-(m.myT||0)<10000||now-(m.egT||0)<6000||m.ai.st==='chase'||m.ai.st==='flee')return;
   const fid=fighter(m,now);if(!fid)return;const s=SEEN[fid];if(!s||s.z!==String(m.z).slice(0,20))return;
   if(Math.hypot(s.x-m.x,s.y-m.y)<=2.5)return;
   const c=spot(m.prx?{k:m.k,z:m.z,tmp:1,prx:1,home:[s.x,s.y]}:m,s.x,s.y);if(!c)return;
   try{const O=window.__MAI&&window.__MAI.occ;if(O){const k0=m.x+','+m.y;if(O.get(k0)===m)O.delete(k0);O.set(c[0]+','+c[1],m)}}catch(e){}
   m.x=c[0];m.y=c[1];if(m.prx)m.home=[c[0],c[1]];m.rlT=now;m.ai.st='idle';m.ai.t=now+900;m.ai.tgt=null;m.ai.wp=null;Q.rel++}catch(e){er('ย้ายอสูร',e)}};
 /* ทุก 1 วินาทีจาก bsTick: ผู้เล่นรอบตัว รหัสอสูรในตำแหน่งของคนอื่น ตัวแทน และอสูรของเราที่มีคนร่วมสู้ ใส่ในรายการ near ให้ระบบร่วมล้มบอสซิงก์ */
 const tick=(near,PB,me,now,sn,LA,rm)=>{const t0=performance.now();Q.tk++;Q.tkT=Date.now();Q.me=me||'';if(RMQ.length&&typeof rm==='function'){for(let i=0;i<10&&RMQ.length;i++){try{rm(RMQ.shift());Q.rmq=(Q.rmq||0)+1}catch(e){er('ลบบันทึกค้าง',e)}}}const z=zoneAt(S.x,S.y),zid=z?z.id:'',z20=String(zid).slice(0,20);let oth=0,L=[];
  try{L=(typeof LA==='function'?LA():LA)||[]}catch(e){L=[]}
  L.forEach(v=>{try{if(!v||v.npc)return;const id=String(v.id||'');if(!id||id.indexOf('~')>=0||id===me||!Number.isFinite(v.x)||!Number.isFinite(v.y))return;
    const s=SEEN[id]={t:now,x:Math.round(v.x),y:Math.round(v.y),z:String(v.z||''),n:String(v.n||'ผู้ฝึกตน')};
    if(zid&&s.z===z20&&Math.hypot(s.x-S.x,s.y-S.y)<=45)oth++}catch(e){}});
  Q.oth=oth;
  if(now-Q.gcT>10000){Q.gcT=now;Object.keys(SEEN).forEach(id=>{if(now-SEEN[id].t>120000)delete SEEN[id]});Object.keys(CR).forEach(id=>{const c=CR[id];if(!c.length||now-c[c.length-1]>300000)delete CR[id]});
   MAP.forEach((m,bid)=>{if(!m||m.sbid!==bid||m.gone||!MS.includes(m)){MAP.delete(bid);EG.delete(m);if(m&&m.prx){PX.delete(m);m.gone=1}return}
    if(!m.prx&&!m.dead&&now-(m.egT||0)>600000&&!soc(m,now))clr(m)})}
  /* 1) อสูรที่คนรอบตัวกำลังสู้ อ่านจากช่อง bd ในตำแหน่งของเขา */
  Object.keys(PB).forEach(bid=>{try{const x=RX.exec(bid);if(!x)return;const k=x[1],own=x[2]===SID;if(!kindOK(k))return;const P=PB[bid];let m=MAP.get(bid);if(m&&(m.sbid!==bid||m.gone))m=null;
    Object.keys(P).forEach(uid=>{const s=SEEN[uid];if(!s)return;const p=P[uid];
     if(!m){if(own||p.k>0||!zid||s.z!==z20||Math.hypot(s.x-S.x,s.y-S.y)>45)return;/* รหัสของเครื่องเราเอง (ชีวิตก่อนของอสูรที่เกิดใหม่แล้ว) ไม่สร้างตัวแทนซ้ำ */m=mkPx(bid,k,uid,s,now,z);if(!m)return}
     (m.rg=m.rg||{})[uid]=now;m.pvT=now;if(!m.prx)m.soc=now});
    if(m)near[bid]=m}catch(e){er('อ่านตำแหน่ง',e)}});
  /* 2) ตัวแทน: เก็บกวาดตัวที่ล้มแล้ว 12 วินาที หรือไม่มีใครสู้กับมันแล้ว แล้วย้ายตามคนที่สู้อยู่ */
  PX.forEach(m=>{try{if(m.gone||!MS.includes(m)){PX.delete(m);EG.delete(m);if(MAP.get(m.sbid)===m)MAP.delete(m.sbid);m.gone=1;return}
    const idle=now-(m.pvT||0)>25000&&now-(m.myT||0)>15000&&now-(m.egT||0)>15000&&!(m.ai&&m.ai.st==='chase'&&m.z===zid&&Math.hypot(m.x-S.x,m.y-S.y)<=30);/* ไล่เราอยู่จริงเฉพาะตอนเราอยู่ใกล้ (ตัวคิดอสูรไม่คิดตัวที่ไกล สถานะไล่จึงค้าง) */
    if((m.dead&&now-m.dead>12000)||(!m.dead&&idle)||now-(m.mkT||now)>900000){rmPx(m,rm);return}
    near[m.sbid]=m;reloc(m,now)}catch(e){er('ตัวแทน',e)}});
  /* 3) อสูรที่เรากำลังสู้ ตอนมีคนอยู่รอบตัว หรือมีคนร่วมสู้ */
  EG.forEach(m=>{try{if(!m||!m.sbid||m.gone||(m.dead&&now-m.dead>30000)||(!m.dead&&now-(m.egT||0)>60000&&!soc(m,now))){EG.delete(m);return}
    if(oth||soc(m,now))near[m.sbid]=m}catch(e){}});
  MAP.forEach((m,bid)=>{if(m&&!m.prx&&!m.gone&&m.sbid===bid&&soc(m,now)){near[bid]=m;reloc(m,now)}});
  Q.tkMs=performance.now()-t0};
 /* อสูรที่ส่งในช่อง bd ของตำแหน่งเรา (ตอนไม่มีบอส): อสูรที่เพิ่งล้มภายใน 3 วินาทีส่งก่อน (คนรอบตัวล้มตามทันที)
    จากนั้นหมุนเวียนทุกวินาที ทั้งตัวที่สู้อยู่ในระยะ 15 ก้าวและบันทึกการล้มภายใน 12 วินาที (ตัวที่ล้มไม่บังตัวที่ยังสู้อยู่) ไม่มีใครอยู่รอบตัว ส่งเฉพาะตัวที่มีคนร่วมสู้ */
 const pub=(now,sn)=>{try{let kr=null;const L=[],z=zoneAt(S.x,S.y),zid=z?z.id:'';
   EG.forEach(m=>{if(!m||!m.sbid||m.gone||!MD[m.k])return;if(!Q.oth&&!soc(m,now))return;const U=MD[m.k].hp/1e8,d=Math.round(Math.min(4e8,Math.max(0,(m.myd||0)/U)));if(!Number.isFinite(d))return;
    if(m.dead){if(m.kb&&m.dead>1&&now-m.dead<12000){const c=[m.sbid,d,Math.round(sn-(now-m.dead)),2];if(now-m.dead<3000&&(!kr||c[2]>kr[2]))kr=c;L.push(c)}return}
    if(now-(m.egT||0)<15000&&m.z===zid&&Math.hypot(m.x-S.x,m.y-S.y)<=15)L.push([m.sbid,d,0,2])});/* ตัวที่ทิ้งไว้ไกลแล้ว (หนีมา หรือวาร์ปไป) ไม่ได้สู้กับเราแล้ว ไม่ส่ง คนรอบตัวจึงไม่เห็นมันตามเรามา */
   if(kr){Q.pubN++;return kr}if(!L.length)return null;L.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
   if(now-Q.rotT>=900){Q.rotT=now;Q.rot=(Q.rot+1)%1000000}Q.pubN++;return L[Q.rot%L.length]}catch(e){er('ส่งอสูร',e);return null}};
 /* เราตีปิดเอง แต่มีคนอื่นร่วมตีด้วย และเราตีไม่ถึง 10% ของเลือด: อสูรล้ม (ส่งบันทึกการล้มให้ทุกคน) แต่เราไม่ได้แต้มและของตก */
 const nrw=m=>{try{if(!m||!m.sbid||m.dead||!MD[m.k])return false;const mx=MD[m.k].hp;if(!((m.shr||0)>0)||(m.myd||0)>=mx*.1)return false;
   m.dead=Date.now();m.hp=0;m.nrw=1;if(m.ai)m.ai.st='dead';if(target===m)target=null;Q.nrw++;
   try{posCue('mdie',m.x,m.y,{mon:m,k:m.k})}catch(e){}try{const z=zoneAt(S.x,S.y);if(HOOK.mpAct&&z&&z.id===m.z&&Math.hypot(m.x-S.x,m.y-S.y)<=30)HOOK.mpAct('mkill')}catch(e){}/* เสียงสังหารส่งให้คนรอบตัวเฉพาะเมื่ออสูรอยู่ใกล้เรา (แบบเดียวกับ kill) */
   say(MD[m.k].n+' ล้มแล้ว เจ้าตีไม่ถึง 10 เปอร์เซ็นต์ ไม่ได้รางวัล');
   return true}catch(e){er('ล้มไม่ได้รางวัล',e);return false}};
 /* คนอื่นล้มอสูรร่วม และเราไม่ได้รางวัล: ได้ยินเสียงอสูรล้มที่ตัวมัน ถ้าเราร่วมสู้อยู่ บอกเหตุผล */
 const odie=m=>{try{const now=Date.now(),z=zoneAt(S.x,S.y),here=!!z&&z.id===m.z&&Math.hypot(m.x-S.x,m.y-S.y)<=30;Q.odie++;
   if(here)try{posCue('mdie',m.x,m.y,{mon:m,k:m.k})}catch(e){}
   const md=m.myd||0;if(!(md>0)&&!(now-(m.egT||0)<30000))return;const mx=MD[m.k].hp;
   say(MD[m.k].n+' ถูกผู้ฝึกตนคนอื่นล้มแล้ว'+(md>0&&md<mx*.1?' เจ้าตีไม่ถึง 10 เปอร์เซ็นต์ ไม่ได้รางวัล':md>0&&now-(m.myT||0)>=180000?' เจ้าหยุดตีเกิน 3 นาที ไม่ได้รางวัล':md>0?' เจ้าอยู่คนละแผนที่ ไม่ได้รางวัล':''))}catch(e){er('อสูรล้ม',e)}};
 const api={Q,MAP,EG,PX,SEEN,RMQ,RX,MAX,PER,SID,F,ok,kindOK,bossK,privZ,newId,eng,clr,seen,soc,kOK,spot,mkPx,rmPx,reloc,tick,pub,nrw,odie,er};
 window.__SM199=api;return api})();

//#endregion [game 000370]

//#region [game 000380] รอบ 125: ผู้พัฒนาสั่ง บอสไม่กดพลังผู้เล่น (เดิมไม่ครบตี้เหลือ 0.2% ครบตี้คูณตามจำนวน… | majorOf gapMulAt partyMulAt partyCount partyNear
const majorOf=s=>Math.floor((Number(s)||0)/10);
const gapMulAt=(k,ps)=>{const mr=MRM[k];if(!Number.isFinite(mr))return 1;ps=Math.max(0,Number(ps)||0);const mg=majorOf(mr)-majorOf(ps);if(mg>0)return Math.pow(.01,mg);const g=mr-ps;return g<=NEAR_LO?1:Math.max(.02,Math.pow(.6,g-NEAR_LO))};
const partyMulAt=(k,selfOk,n,over)=>1;/* รอบ 125: ผู้พัฒนาสั่ง บอสไม่กดพลังผู้เล่น (เดิมไม่ครบตี้เหลือ 0.2% ครบตี้คูณตามจำนวนคน) บอสเหนียวด้วยป้องกันของมันเอง ทีมช่วยด้วยความเสียหายรวมที่ใช้ร่วมกันจริง */
const partyCount=(L,me,m,lo,now)=>{let n=(S.step|0)>=lo?1:0;if(!m||!Array.isArray(L))return n;L.forEach(v=>{if(!v||v.id===me||v.z!==m.z||!(v.lv>=lo)||!(v.t>now-40000))return;if(Math.hypot(v.x-m.x,v.y-m.y)<=PARTY_R)n++});return n};
let partyNear=(m,lo)=>partyCount([],'',m,lo,Date.now());/* ระบบออนไลน์ตั้งตัวนับจริงทับตรงนี้ (อ่านผู้เล่นใกล้บอสจาก presence) ออฟไลน์นับได้แค่ตัวเอง จึงล้มบอสไม่ได้ */
const partyInfo=m=>{const need=BOSSREQ[m.k];if(!need)return null;const lo=Math.max(0,MRM[m.k]-NEAR_LO);let n=0;try{n=Number(partyNear(m,lo))||0}catch(e){n=0}return{need,lo,n,selfOk:(S.step|0)>=lo,over:majorOf(S.step)>majorOf(MRM[m.k])}};
const BSAY={};
const barrierSay=(m,p)=>{const t=Date.now();if(t-(BSAY[m.k]||0)<8000)return;BSAY[m.k]=t;const nm=MD[m.k].n;
 say(p.selfOk?'ปราณคุ้มกันของ '+nm+' สะกดเจ้าไว้ ต้องมีขั้น '+realmName(p.lo)+' ขึ้นไป '+p.need+' คนใกล้บอส ตอนนี้ '+p.n+' คน':nm+' เหนือขั้นเจ้ามาก ต้องถึง '+realmName(p.lo)+' ขึ้นไป')};
const monMul=m=>{try{if(!m||godOn())return 1;let u=(BOSSREQ[m.k]||BOSSES.includes(m.k))?1:gapMulAt(m.k,S.step);const p=partyInfo(m);if(p){const q=partyMulAt(m.k,p.selfOk,p.n,p.over);if(q<=BARRIER)barrierSay(m,p);u*=q}return Number.isFinite(u)&&u>0?u:1}catch(e){return 1}};
/* ===== รอบที่ 13 ข้อ 10 (7 พ.ย. 2569): บอสเป็นเนื้อหาของทีม แต่ผู้เล่นคนเดียวเดินเข้าไปได้ ไม่มีอะไรกั้น (ผู้บงการ: ถ้าคนเดียวเข้าไปเจอ ก็สู้ไม่ได้หรือโดนทุบตายก็ว่ากันไป เพราะไม่มีเพื่อนช่วยรับความเสียหาย) =====
   กติกาเดิมของรอบที่ 10 คงไว้ทั้งหมด: ไม่ครบตี้ ความเสียหายต่อบอสเหลือ 0.2% ส่วนบอสตีเจ้าได้เต็มแรง ไม่มีใครช่วยรับ ตายแล้วเกิดใหม่ตามปกติ ไม่มีการกั้นทางเข้า
   สิ่งที่เพิ่ม: ผู้เล่นตาบอดไม่เห็นบอส จึงเตือนเป็นเสียงพูดหนึ่งครั้งเมื่อเดินเข้าใกล้บอสที่ยังมีชีวิตในระยะ BWN_R ก้าวโดยตี้ยังไม่ครบ (ไม่เกินหนึ่งครั้งต่อบอสชนิดเดียวกันทุก 30 วินาที)
   ข้อความขึ้นต้นด้วยคำว่า เตือน จึงเข้าหมวดอันตรายของคิวข้อความ (พูดก่อนข้อความอื่น) ไม่เตือนถ้าตี้ครบแล้ว หรือขั้นใหญ่ของเจ้าสูงกว่าบอส (สู้คนเดียวได้) หรืออยู่ในเขตปลอดภัย */
const BWN={t:{},n:0,err:0,last:'',tickT:0,iv:0},BWN_R=40,BWN_GAP=30000;
const bossWarnText=(nm,p,d)=>{const dd=Math.max(0,Math.round(Number(d)||0));
 return 'เตือน '+nm+' อยู่ห่าง '+dd+' ก้าว บอสป้องกันหนาและตีแรง ยิ่งเข้าใกล้ยิ่งโดนหนัก สู้คนเดียวได้ถ้าแกร่งพอ รวมทีมจะล้มได้เร็วกว่า ตอนนี้ใกล้บอสมี '+p.n+' คน'};/* รอบ 125: ไม่มีปราณคุ้มกันสะกดพลังแล้ว */
const bossSoloTick=()=>{try{BWN.tickT=Date.now();
 if(!(S.hp>0)||godOn()||safeXY(S.x,S.y))return;const z=zoneAt(S.x,S.y);if(!z)return;/* เขตปลอดภัยหรือในอาคารพัก ไม่เตือน */
 let b=null,bd=1e9;MS.forEach(m=>{if(!m||m.dead||!BOSSREQ[m.k]||!MD[m.k]||m.z!==z.id)return;const d=dist(m,{x:S.x,y:S.y});if(d<bd){bd=d;b=m}});
 if(!b||bd>BWN_R)return;
 const p=partyInfo(b);if(!p||p.over||p.n>=p.need)return;/* ตี้ครบ หรือขั้นใหญ่สูงกว่าบอส ไม่ต้องเตือน */
 const now=Date.now();if(now-(BWN.t[b.k]||0)<BWN_GAP||now-(BSAY[b.k]||0)<20000)return;BWN.t[b.k]=now;BWN.n++;/* กำลังสู้อยู่และเพิ่งมีข้อความปราณคุ้มกันของบอสแล้ว (BSAY) ไม่เตือนซ้อน */
 const t=bossWarnText(MD[b.k].n,p,bd);BWN.last=t;say(t)}catch(e){BWN.err++}};
BWN.iv=setInterval(bossSoloTick,1000);
/* ตัวตรวจ bossSolo: ข้อความเตือนของบอสทุกชนิดต้องสมบูรณ์ (ไม่มี undefined หรือ NaN ขึ้นต้นด้วย เตือน ไม่ยาวเกิน 220 ตัวอักษร) ตัวนับเวลาเป็นตัวเลข ตัวจับเวลายังทำงาน (ตอนหน้าจอไม่ซ่อน) และทุกบอสมีเงื่อนไขตี้ */
const bossSoloBad=()=>{const o=[];
 Object.keys(BOSSREQ).forEach(k=>{if(!MD[k]){o.push('คำเตือนบอส: '+k+' ไม่มีข้อมูลอสูร');return}
  [true,false].forEach(sOk=>{const p={need:BOSSREQ[k],lo:Math.max(0,(MRM[k]|0)-NEAR_LO),n:1,selfOk:sOk,over:false},t=bossWarnText(MD[k].n,p,25);
   if(!/^เตือน /.test(t)||/undefined|NaN|null|\[object/.test(t)||t.length>220)o.push('คำเตือนบอส: ข้อความของ '+k+' ผิดรูป ('+t.slice(0,60)+')')})});
 if(!(Number.isFinite(BWN.n)&&BWN.n>=0&&Number.isFinite(BWN.err)&&BWN.err>=0))o.push('คำเตือนบอส: ตัวนับเสีย');
 const now=Date.now();Object.keys(BWN.t).forEach(k=>{if(!(Number.isFinite(BWN.t[k])&&BWN.t[k]<=now+1000))o.push('คำเตือนบอส: เวลาเตือนล่าสุดของ '+k+' ผิด')});
 if(!document.hidden&&BWN.tickT&&now-BWN.tickT>15000)o.push('คำเตือนบอส: ตัวจับเวลาหยุดทำงานเกิน 15 วินาที');
 if(BWN.err>20)o.push('คำเตือนบอส: เคยผิดพลาด '+BWN.err+' ครั้ง');
 return o};
const bossSoloChk=()=>{try{return bossSoloBad()}catch(e){return['ตัวตรวจคำเตือนบอส (bossSolo) ทำงานพลาด: '+e.message]}};
CHK.push(bossSoloChk);
(window.__R5DGH=window.__R5DGH||[]).push(is=>{bossSoloChk().forEach(m=>is.push(m))});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{let n=0;
 Object.keys(BWN.t).forEach(k=>{if(!(Number.isFinite(BWN.t[k])&&BWN.t[k]<=Date.now()+1000)){delete BWN.t[k];n++}});
 if(!(Number.isFinite(BWN.n)&&BWN.n>=0)){BWN.n=0;n++}if(!(Number.isFinite(BWN.err)&&BWN.err>=0)){BWN.err=0;n++}
 if(!document.hidden&&BWN.tickT&&Date.now()-BWN.tickT>15000){clearInterval(BWN.iv);BWN.iv=setInterval(bossSoloTick,1000);BWN.tickT=Date.now();n++}
 if(n)fx.push(['bwarn','ระบบเตือนบอสเมื่อเดินคนเดียวผิดปกติ '+n+' อย่าง ซ่อมแล้ว'])});
window.__BWN={BWN,bossWarnText,bossSoloTick,bossSoloBad};
/* ความเสียหายต่ออสูร 1 ตัว = พลังโจมตี x ตัวคูณวิชา x สุ่ม 0.9 ถึง 1.1 x ส่วนที่ป้องกันของอสูรกันไม่อยู่ (monThr) อย่างน้อย 1 */
function hitMon(m,k,mul){if(!m||m.dead||!(m.hp>0))return 0;const d=Math.max(1,Math.round(atk()*(Number(k.m)||1)*(mul||1)*(.9+Math.random()*.2)*monThr(m)*monMul(m)*(window.__TPO?window.__TPO(m):1)));if(!Number.isFinite(d)){bugLog('ต่อสู้','ความเสียหายคำนวณผิด',{k:m.k});return 0}m.hp-=d;if(m.pws||BOSSREQ[m.k]||BOSSES.includes(m.k)||(window.__SM199&&window.__SM199.eng(m)))BSH.note(m,d);/* รอบ 281 (B281-02): อสูรร่วมในโลกใบเล็ก (m.pws) นับความเสียหายของเราด้วย คนช่วยตีจึงได้รางวัลและเลือดลดตรงกันทุกเครื่อง */m.ag=1;m.hitT=Date.now();return d}
function useSlot(i,quiet){
 if(window.__RJ200&&window.__RJ200.at()){if(!quiet)say('ร่างคนธรรมดาบนดาวเหรินเจียนไม่มีวิชา');return 0}/* รอบ 200 207 */if(window.__MW&&window.__MW.here()){if(!quiet)say('ร่างคนธรรมดาในโลกปัจจุบันไม่มีวิชา');return 0}/* รอบ 206 207 */
 const id=S.slots[i];if(!id){say('ช่อง '+(i+1)+' ว่าง');return 0}
 const k=SK[id];if(!k){S.slots[i]=null;bugLog('ต่อสู้','ช่อง '+(i+1)+' มีวิชาที่ไม่มีอยู่ '+id+' ถอดออกแล้ว');return 0}
 const now=Date.now();
 if(k.sp)return spSkill(id,k,quiet);/* รอบที่ 19 */
 if(k.passive){if(id==='fly')A.fly();return 0}
 if(!(S.hp>0)||!zoneAt(S.x,S.y))return 0;
 if(CAST.on&&k.ct>0){if(!quiet)say('กำลังรวมพลัง '+((SK[CAST.id]||{}).n||'')+' อยู่ รอปล่อยพลังก่อน');return 0}
 const atkSk=!k.buff&&!k.heal;
 if(atkSk&&S.fear>now){if(!quiet)say('หวาดกลัวอยู่ ใช้วิชาโจมตีไม่ได้อีก '+Math.ceil((S.fear-now)/1000)+' วินาที');return 0}
 if(altFix()>0&&atkSk){if(!quiet)say('ปีนลงถึงพื้นก่อน (กด Page Down) จึงจะโจมตีได้');return 0}if(S.fl&&atkSk&&effRng(k)<3){if(!quiet)say('บินอยู่ ใช้วิชาประชิดตัวไม่ได้ กด X ลง');return 0}/* รอบที่ 11: เกาะหน้าผาอยู่ใช้วิชาโจมตีไม่ได้ ส่วนขี่กระบี่เหาะอยู่โจมตีได้ด้วยวิชาระยะไกล (ตั้งแต่ 3 ก้าว) วิชาประชิดใช้ไม่ได้ วิชารักษาและเกราะปราณใช้ได้เสมอ */
 if(cd[id]&&now<cd[id])return 0;
 const cost=qiCost(k);
 if(S.qi<cost){if(!quiet||!warned){say('ลมปราณไม่พอ '+k.n+' ใช้ '+cost+' มี '+Math.floor(S.qi));warned=1}return 0}
 if(k.heal){/* รอบ 172: วิชารักษาฟื้นเลือดเจ้า ผู้อาวุโสและศิษย์ข้างกาย สัตว์อสูรที่ปล่อยออกมา (10 ก้าว) และเพื่อนร่วมทีมในระยะ 12 ก้าว สัดส่วนเดียวกับวิชา */
  const fr=Math.max(0,Math.min(.5,+k.heal||0));let ex=[];const self=S.hp<mhp();
  try{if(window.__FOHEAL)ex=ex.concat(window.__FOHEAL(fr))}catch(e){}try{if(window.__PETHEAL){const t=window.__PETHEAL(fr);if(t)ex.push(t)}}catch(e){}let al=[];try{if(HOOK.allyHeal)al=HOOK.allyHeal(fr)}catch(e){}
  if(!self&&!ex.length&&!al.length){if(!quiet)say('เลือดเต็มอยู่แล้ว ไม่มีใครข้างกายบาดเจ็บ');return 0}
  S.qi-=cost;cd[id]=now+k.cd*1000;const h=Math.round(mhp()*k.heal);const b=S.hp;S.hp=Math.min(mhp(),S.hp+h);
  say(k.n+(self?' ฟื้นเลือด '+nShort(S.hp-b)+' เหลือ '+Math.round(100*S.hp/mhp())+'%':' เลือดเต็มอยู่แล้ว')+(ex.length?' รักษา '+ex.join(' '):'')+(al.length?' รักษาเพื่อน '+al.join(' '):''));skFx('cast',id,k);return 1}
 if(k.buff){S.qi-=cost;cd[id]=now+k.cd*1000;const dur=k.dur||10;buff=Math.max(buff,now+dur*1000);say(k.n.replace(/ \(.*$/,'')+' ลดความเสียหาย 50% นาน '+dur+' วินาที');skFx('cast',id,k);return 1}
 if(TB.on&&TB.ph!=='prep')return tribFightGate(id,k,quiet);/* รอบที่ 7: ระหว่างทัณฑ์ วิชาโจมตีใช้สู้สายฟ้า */
 warned=0;S.med=false;
 const z=zoneAt(S.x,S.y);
 if(k.ct>0){/* วิชารวมพลัง: เริ่มรวมพลัง ct วินาที แล้วปล่อยพลัง (castRelease) */
  CAST.on=true;CAST.id=id;CAST.slot=i;CAST.t0=now;CAST.t1=now+k.ct*1000;CAST.x=S.x;CAST.y=S.y;CAST.z=z.id;CAST.tg=(target&&!target.dead&&target.z===z.id)?target:null;
  skFx('charge',id,k,{dur:k.ct});if(!quiet)say('รวมพลัง '+k.n+' '+k.ct+' วินาที');CAST.tm=setTimeout(castRelease,Math.round(k.ct*1000));return 1}
 return strike(id,k,quiet)}
/* ปล่อยพลังโจมตี (วิชาทันทีเรียกตรงนี้ วิชารวมพลังเรียกตอนรวมพลังเสร็จ) */
/* รอบ 161 (ผู้บงการสั่ง): การอ่านความเสียหายที่เจ้าตี 3 แบบ สลับด้วย Shift Z หรือ F6 หมวดอ่านข้อความ
   1 ตัวเลขล้วน (ค่าเริ่มต้น) ตีโดนแล้วอ่านแค่ตัวเลขความเสียหาย ไม่บอกชื่อวิชาและชื่อเป้า ตีรัวก็ได้ยินตัวเลขต่อกัน รู้ทันทีว่าเป้าป้องกันสูงหรือต่ำ ใช้ทั้งตีอสูรและตีผู้เล่น
   0 แบบเดิม บอกชื่อวิชา เป้า ความเสียหาย และเลือดที่เหลือ / 2 ปิด ไม่อ่านความเสียหายที่เจ้าตี (การสังหาร ของที่ได้ การโดนตี ยังอ่านตามปกติ)
   เซฟเก่าไม่มี S.dmgN นับเป็นแบบตัวเลข ตอนออโต้ (quiet) ใช้ข้อความเต็มให้ตัวสรุปออโต้รวมเหมือนเดิม */
const dmgMode=()=>S.dmgN===0||S.dmgN===2?S.dmgN:1;
const DMGM=['แบบเดิม บอกชื่อวิชา เป้า ความเสียหาย และเลือดที่เหลือ','ตัวเลขล้วน อ่านแค่ตัวเลขความเสียหาย','ปิด ไม่อ่านความเสียหายที่เจ้าตี'];
const DMGN={n:0,err:0,last:''};
function dmgSay(d,full,q){try{const m=dmgMode();if(m===2)return;if(m===1&&!(q&&auto)){const v=Math.round(+d);if(!Number.isFinite(v)||v<0){DMGN.err++;DMGN.last=String(d);return}DMGN.n++;const s=nShort(v);try{window.__LOGSWAP161&&window.__LOGSWAP161(s,full)}catch(e){}window.__UIN124=performance.now()+60;return say(s,1,1)}return say(full)}catch(e){DMGN.err++;DMGN.last=String(e&&e.message||e)}}
const ATKCD=120;/* รอบที่ 51: วิชาโจมตีไม่มีเวลารอ */
function strike(id,k,quiet){const now=Date.now(),z=zoneAt(S.x,S.y);if(!z||!k)return 0;const cost=qiCost(k);
 if(S.qi<cost){if(!quiet)say('ลมปราณไม่พอ');return 0}
 S.qi-=cost;cd[id]=now+ATKCD;S.med=false;
 if(noFightAt()){skFx('air',id,k);if(!quiet)say('ฝึกท่า '+k.n+' ในเขตปลอดภัย ไม่มีผู้ใดบาดเจ็บ');return 1}
 const R=effRng(k);
 const t=(target&&!target.dead&&target.z===z.id&&dist(S,target)<=R)?target:nearest(R);
 let pv=null;try{if(HOOK.pvpPick)pv=HOOK.pvpPick(R)}catch(e){bugLog('ต่อสู้ผู้เล่น',e.message)}/* รอบที่ 11: ผู้เล่นที่เป็นศัตรูอยู่ในระยะและใกล้กว่าอสูร = โจมตีผู้เล่นแทน */
 if(pv&&(!t||pv.d<dist(S,t)||target!==t||Date.now()-(window.__PVPHT||0)<10000)){try{HOOK.pvpHit(pv,id,k)}catch(e){bugLog('ต่อสู้ผู้เล่น',e.message)}return 1}
 if(!t){const lk=(target&&!target.dead&&target.z===z.id)?target:null;skFx('air',id,k,lk?{x:lk.x,y:lk.y}:{});
  if(!quiet){let pw='';try{if(HOOK.pvpWhy)pw=HOOK.pvpWhy(R)||''}catch(e){bugLog('ต่อสู้ผู้เล่น',e.message)}/* รอบที่ 13: บอกเหตุผลที่ตีผู้เล่นไม่ได้ ไม่เงียบ */
   say((lk?'พลาด '+MD[lk.k].n+' อยู่ห่าง '+Math.round(dist(S,lk))+' ก้าว เกินระยะ '+R+' ก้าว':k.n+' ฟันลม')+(pw?' '+pw:''))}return 1}
 target=t;const d=hitMon(t,k,1);try{if(d>0&&window.__WFX)window.__WFX(t,d,k)}catch(e){}skFx('hit',id,k,{mon:t});
 const dead=[];let n=0;
 if(k.aoe){MS.forEach(o=>{if(o!==t&&!o.dead&&o.z===t.z&&dist(o,S)<=aoeR(k)){if(hitMon(o,k,1)>0){n++;if(o.hp<=0)dead.push(o)}}});try{if(HOOK.pvpAoe)n+=HOOK.pvpAoe(S.x,S.y,aoeR(k),id,k,'',t.z,1)|0}catch(e){bugLog('ต่อสู้ผู้เล่น',e.message)}}/* โจมตีกลุ่ม รอบตัวเป้าหลัก (รอบที่ 66: โดนทั้งหมดในวง อสูร ผู้เล่นศัตรู ผู้ติดตามและสัตว์อสูรของศัตรู คนละเต็มแรง) */
 if(k.stun&&!t.dead)t.stun=now+k.stun*1000;/* ค่ายกลกักขัง ตรึงศัตรู */
 try{if(HOOK.secHit)HOOK.secHit(t)}catch(e){bugLog('ตำราลับ',e.message)}/* ตำราลับฟันซ้ำ */
 const md=MD[t.k];if(t.hp<=0)kill(t);else if(!quiet||n)dmgSay(d,k.n+' โจมตี '+md.n+' '+nShort(d)+' เหลือ '+nShort(Math.floor(t.hp))+(n?' และโดนอีก '+n+' ตัว':''),quiet);
 dead.forEach(o=>kill(o));return 1}
/* รวมพลังเสร็จ: ตรวจสถานะอีกครั้ง แล้วปล่อยพลัง เป้าเดิมเดินออกนอกระยะ = หลบได้ */
function castRelease(){const c=CAST;if(!c.on)return;c.on=false;clearTimeout(c.tm);const k=SK[c.id];if(!k)return;
 const z=zoneAt(S.x,S.y);
 if(!(S.hp>0)||!z||z.id!==c.z||S.alt>0){skFx('cancel',c.id,k);return}
 if(S.fear>Date.now()){skFx('cancel',c.id,k);say('หวาดกลัวจนพลังสลาย '+k.n+' ล้มเหลว');return}
 const R=effRng(k),tg=c.tg;
 if(tg&&!tg.dead&&tg.z===z.id){if(dist(S,tg)>R){const cost=qiCost(k);if(S.qi>=cost){S.qi-=cost;cd[c.id]=Date.now()+k.cd*1000}skFx('air',c.id,k,{x:tg.x,y:tg.y});say(MD[tg.k].n+' หลบได้ อยู่ห่าง '+Math.round(dist(S,tg))+' เกินระยะ '+R+' ก้าว');return}target=tg}
 strike(c.id,k,false)}
function castCancel(why){if(!CAST.on)return;const k=SK[CAST.id];CAST.on=false;clearTimeout(CAST.tm);skFx('cancel',CAST.id,k||{});say('ยกเลิกการรวมพลัง'+(k?' '+k.n:'')+(why?' เพราะ'+why:'')+' ไม่เสียลมปราณ')}
/* ลมปราณ: นั่งสมาธิฟื้นเร็ว 3% ต่อวินาที (ขั้น 2 ขึ้นไปเร็วขึ้น 20% เป็น 3.6%) ไม่นั่งสมาธิร่างกายดูดซับปราณฟ้าดินเองช้ามาก 0.2% ต่อวินาที ขี่กระบี่อยู่ไม่ฟื้น (ลมปราณถูกใช้ประคองกระบี่) */
function qiRegen(){if(S.fl)return;const q=mqi();if(!(q>0))return;S.qi=Math.min(q,S.qi+q*(S.med||(HOOK.jdRg&&HOOK.jdRg())?.03*(S.step>=1?1.2:1):.002))}
/* ความเร็วเดิน: ขั้น 2 ขึ้นไป มีลมปราณหนุนเท้า เดินเร็วขึ้น 10% (กดค้าง และเดินอัตโนมัติ) */
/* รอบ 158: ของใช้ร้านหยกที่มีเวลา (ธูปดาวโชคลาภ lk ยันต์เทพเหินลม sp ยันต์ซ่อนกลิ่นอาย hd) ร้านหยกเป็นผู้ตอบว่ายังมีฤทธิ์อยู่ไหม */
const pcOn=k=>{try{const f=window.__PCBUF;return typeof f==='function'&&f(k)>0}catch(e){return false}};
const spdMul=()=>(window.__MW&&window.__MW.hw&&window.__MW.hw())?1:/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่มีลมปราณหนุนเท้า ไม่มียันต์ เดินความเร็วปกติ */(S.boat&&S.fl&&I[S.boat]&&I[S.boat].spd)?Math.max(1,I[S.boat].spd*([.75,.9,1][((window.__SHENG||{}).lv||3)-1]||1)):(S.step>=1?1.1:1)*(!S.fl&&pcOn('sp')?1.3:1);/* ยันต์เทพเหินลม เดินบนพื้นเร็วขึ้น 30% */
/* ===== รอบที่ 13 (7 พ.ย. 2569): ของตกจากอสูรเพิ่มเป็น 2 เท่า (คำสั่งผู้บงการ: อสูรระดับต่ำได้แต่เศษหินวิญญาณ ให้ไอเทมและอุปกรณ์ตกเพิ่มเป็น 2 เท่า) =====
   วิธี: ของแต่ละรายการ (วัตถุดิบ โอสถ ตำรา อุปกรณ์ ทั้งของอสูรทั่วไป MD.it และของบอสกับอสูรแก่นทอง BOSS_DROP) ทอยโอกาสตก DROP_ROLLS ครั้งแยกกัน (เดิม 1 ครั้ง) ได้กี่ครั้งรวมจำนวนเป็นกองเดียว
   ผล: อสูรทั่วไปที่เดิมตกของแต่ละอย่าง 50% ได้เฉลี่ย 1 ชิ้นต่อตัว (เดิม 0.5) และมีโอกาส 75% ที่จะได้อย่างน้อยหนึ่งชิ้น (เดิม 50%) ของบอสที่ตกแน่นอน (โอกาส 100%) ได้จำนวนเป็น 2 เท่า
   ของที่โอกาสตกต่ำ เช่นกระบี่ขนนกเพลิง 25% ได้เฉลี่ย 0.5 ชิ้น (เดิม 0.25) โอกาสได้อย่างน้อยหนึ่งชิ้น 43.75% และมีโอกาส 6.25% ที่จะได้ 2 ชิ้นในครั้งเดียว
   ไม่รวม: หินวิญญาณ (เศษหิน หินกลาง หินสูง หินสุดยอด) และเหรียญทอง ซึ่งเป็นค่าเศรษฐกิจ ไม่เพิ่มเกรดของ ไม่มีกลไกการันตี (กฎหมวด 12 ข้อ 12.8)
   ของที่ตก 100% ในตารางอสูรทั่วไป (กระบี่ขนนกเพลิงรุ่นเก่า) ยังได้ชิ้นเดียว กันได้อุปกรณ์ซ้ำโดยไม่ตั้งใจ ตัวตรวจ dropTable ตรวจตารางทั้งหมดและตัวทอยทุก 4 วินาที */
const DROP_ROLLS=2;
const dropRolls=(p,qf)=>{p=Number(p);if(!(p>0))return 0;/* โอกาสไม่ใช่จำนวนบวก (ตารางเสีย) ไม่ตกเลย ไม่ใช่ตกทุกครั้ง */if(pcOn('lk'))p=Math.min(1,p*1.5);/* รอบ 158 ธูปดาวโชคลาภ */let n=0;for(let i=0;i<DROP_ROLLS;i++){if(Math.random()>=p)continue;const v=Number(qf());if(Number.isFinite(v)&&v>0)n+=Math.floor(v)}return n};
function kill(m){if(m&&m.duel&&!m.dead){try{if(window.__DL106&&window.__DL106.clamp){window.__DL106.clamp(m);if(m.hp>0)return}}catch(e){}try{window.__DL106&&window.__DL106.end(m)}catch(e){}return}if(!m||m.dead||!MD[m.k])return;/* กันสังหารซ้ำได้รางวัลซ้ำ (Anti-Dupe) */if(m.sbid&&window.__SM199&&window.__SM199.nrw(m))return;/* รอบ 199: อสูรร่วม ตีไม่ถึง 10% ไม่ได้รางวัล */const d=MD[m.k];m.dead=Date.now();m.hp=0;if(m.ai)m.ai.st='dead';xpg('kill,'+m.k,()=>{S.exp+=d.xp});say('สังหาร '+d.n+(m.rk?' ร่วมกับผู้ฝึกตนคนอื่น':'')+' ได้แต้ม '+d.xp);/* ชุดแก้รอบ 199: ต้องขึ้นต้นด้วย สังหาร เสมอ ระบบเดิม 5 จุดอ่านจากคำขึ้นต้น (ตัวเก็บประวัติ HK หมวดประวัติ histCats ตัวรวมข้อความตอนออโต้ ลำดับการพูด msgKind หมวดปิดเสียง F6) เดิมรอบ 199 ขึ้นต้นว่า ร่วมล้ม จึงไม่ถูกนับเป็นการสังหาร */let sh=0;if(d.sh)sh=d.sh[0]+Math.floor(Math.random()*(d.sh[1]-d.sh[0]+1));
 if(d.lo)sh=100*(Array.isArray(d.lo)?d.lo[0]+Math.floor(Math.random()*(d.lo[1]-d.lo[0]+1)):d.lo);if(sh)S.ground.push({x:S.x,y:S.y,gold:sh,k:m.k});{const cr=COIN[m.k];if(cr)S.ground.push({x:S.x,y:S.y,coin:cr[0]+Math.floor(Math.random()*(cr[1]-cr[0]+1)),k:m.k})}/* รอบ 278: k = ชนิดอสูรที่ทำเงินกองนี้ตก สมุดบัญชีเงินใช้ตรวจว่ายอดอยู่ในช่วงที่อสูรชนิดนั้นให้ได้ */
 d.it.forEach(i=>{const n=i==='wpn_hi'?1:dropRolls(.5,()=>1);if(n>0)S.ground.push({x:S.x,y:S.y,id:i,q:n,k:m.k})});if(m.k==='rab')S.q.k++;target=null;try{posCue('mdie',m.x,m.y,{mon:m,k:m.k})}catch(e){}const nr124=(()=>{try{const z=zoneAt(S.x,S.y);return !!z&&m.z===z.id&&Math.hypot(m.x-S.x,m.y-S.y)<=30}catch(e){return true}})();if(!nr124)window.__FAR124=(window.__FAR124|0)+1;try{if(nr124&&!isBossK(m.k)&&!m.rk&&HOOK.mpAct)HOOK.mpAct('mkill')}catch(e){}autoLoot(m);if(nr124)setTimeout(()=>{try{sfx('pickq')}catch(e){}},700);/* รอบ 124: อสูรที่ผู้ติดตามฆ่าในแผนที่อื่นหรือไกลเกิน 30 ก้าว ไม่มีเสียงเก็บของดังกลางหัว และไม่ส่งเสียงสังหารจากตัวเจ้าให้คนรอบตัว ของยังเข้ากระเป๋าเหมือนเดิม */KILLH.forEach(h=>{try{h(m)}catch(e){bugLog('สังหาร',e.message)}})}/* อสูรตาย: ร้องตายแล้วร่างล้ม ตามด้วยเสียงเก็บของ ไม่ดังทับกัน */
function uqRun(f){HOOK.uq=(HOOK.uq|0)+1;try{return f()}finally{HOOK.uq=Math.max(0,(HOOK.uq|0)-1)}}function ukill(m){return uqRun(()=>kill(m))}/* รอบ 222 ส่วนที่ 10 (ผู้บงการแจ้ง 12 ธ.ค. 2569 20:24 ถึง 20:26): อสูรที่ศิษย์ ผู้อาวุโส หรือสัตว์อสูรฆ่า ของและแต้มเข้ากระเป๋าเหมือนเดิม แต่ไม่ส่งเสียงใดเป็นการกระทำของเจ้า (เดิมคนรอบตัวได้ยินเสียงร่างอสูรล้มดังปึ๊บๆ จากตัวเจ้าที่ยืนเฉยๆ) */

//#endregion [game 000380]

//#region [game 000580] PATCH 3 (เพิ่มต่อท้าย) บอส ของตก เงิน ช่างฝีมือ เหาะ | BOSSES,BOSS_MS,respMs S.sm= S.sh= S.sx= S.bd=
/* ===== PATCH 3 (เพิ่มต่อท้าย) บอส ของตก เงิน ช่างฝีมือ เหาะ ===== */
const BOSSES=['king','bsnake','pboar'],BOSS_MS=1800000,respMs=m=>BOSSES.includes(m.k)?BOSS_MS:/^sw[1-4]$/.test(String(m.z||''))?90000:m.k==='rab'?20000:60000;/* รอบที่ 75: อสูรในสงครามสำนักเกิดใหม่ช้าลง 90 วินาที */
S.sm=S.sm||0;S.sh=S.sh||0;S.sx=S.sx||0;S.bd=S.bd||{};
const defn=()=>Math.round((5+gearDef()+fdB('def'))*sectB('def')*palB(.05));

//#endregion [game 000580]

//#region [game 000640] A.skills=
A.skills=function(){menu('ทักษะ',S.known.map(k=>SK[k].passive?{t:SK[k].n+' ไม่ต้องติดตั้ง กด X ใช้งาน'+skDesc(k),p:1}:{t:SK[k].n+(S.slots.includes(k)?' ติดตั้งช่อง '+(S.slots.indexOf(k)+1):'')+' — '+skInfo(k)+skDesc(k),k}),{ent:x=>{if(x.p)return say('วิชานี้ไม่ต้องติดตั้ง กด X เพื่อใช้');mode='slot';mn.pick=x.k;say('ติดตั้ง '+SK[x.k].n+' ที่ปุ่มหมายเลขใด 1 ถึง 0')}})};

//#endregion [game 000640]

//#region [game 000660] การจัดที่เกิดอสูรให้ห่างถิ่นบอส ยุบรวมไว้ที่ระบบ AI อสูร (MAI) ส่วนรอบที่ 5 ท้ายไฟล์ | MS.forEach()
// boss lairs: clear normal monsters from boss area, restore boss death timers across reloads
/* การจัดที่เกิดอสูรให้ห่างถิ่นบอส ยุบรวมไว้ที่ระบบ AI อสูร (MAI) ส่วนรอบที่ 5 ท้ายไฟล์ */
MS.forEach(m=>{if(BOSSES.includes(m.k)&&S.bd[m.k]&&Date.now()-S.bd[m.k]<BOSS_MS)m.dead=S.bd[m.k]});

//#endregion [game 000660]

//#region [game 000880] mp18 spInfo SPF18 spSkill
function mp18(c){try{if(HOOK.mpAct)HOOK.mpAct(c)}catch(e){}}
function spInfo(k){const c=' ลมปราณ '+qiCost(k)+skCd(k);switch(k.sp){
 case 'levit':return 'ลอยตัวเหนือพื้น '+k.dur+' วินาที อสูรประชิดตีไม่ถึง'+c;
 case 'cleanse':return 'ขับพิษและความหวาดกลัวออกจากร่าง ฟื้นเลือด '+Math.round(k.hp*100)+'%'+c;
 case 'dash':return 'พุ่งไปข้างหน้า '+k.len+' ก้าวในพริบตา'+c;
 case 'regen':return 'ฟื้นเลือด '+Math.round(k.v*100)+'% ทุกวินาที นาน '+k.dur+' วินาที'+c;
 case 'awe':return 'ปล่อยแรงกดดันปราณ อสูรในรัศมี '+k.r+' ก้าวขยับไม่ได้ '+k.st+' วินาที (บอสครู่เดียว)'+c;
 case 'qifill':return 'ดูดปราณฟ้าดิน ฟื้นลมปราณ '+Math.round(k.q*100)+'%'+(k.h?' และเลือด '+Math.round(k.h*100)+'%':'')+c;
 case 'blink':return 'เคลื่อนย้ายพริบตาไปข้างหน้าไกลสุด '+k.len+' ก้าว ผ่านสิ่งกีดขวางได้'+c;
 case 'soulflee':return 'วิชาติดตัว ไม่ต้องติดตั้ง เมื่อร่างกายจะตาย ทารกวิญญาณหนีออกจากร่างได้ทัน รอดด้วยเลือด '+Math.round(k.hp*100)+'% ทำงานได้ทุก '+Math.round(k.rcd/60)+' นาที';
 case 'domain':return 'กางอาณาเขตเทพ อสูรในรัศมี '+k.r+' ก้าวขยับไม่ได้ '+k.st+' วินาที และลดความเสียหายที่ได้รับ 50% นาน '+k.dur+' วินาที'+c}
 return 'วิชาพิเศษ'+c}
const SPF18={
 levit:(id,k,now)=>{if(S.fl)return say('บินอยู่บนฟ้าแล้ว'),false;if(altFix()>0)return say('เกาะหน้าผาอยู่ ใช้วิชาลอยตัวไม่ได้'),false;LEV18=now+k.dur*1000;snd18('levit',.9);snd18('whoosh',.45,.05);mp18('fly');
  say('ลอยตัวขึ้นเหนือพื้น '+k.dur+' วินาที อสูรประชิดตีไม่ถึง');setTimeout(()=>{if(Date.now()>=LEV18-60){snd18('whoosh',.35);mp18('land');say('ลงถึงพื้นแล้ว')}},k.dur*1000);return true},
 cleanse:(id,k)=>{const had=!!S.poison||S.fear>Date.now();delete S.poison;S.fear=0;const h=Math.round(mhp()*k.hp);S.hp=Math.min(mhp(),S.hp+h);snd18('cast_heal',.8);snd18('imp_heal',.5,.25);mp18('kheal');
  say((had?'ขับพิษออกจากร่างแล้ว ':'ไม่มีพิษในร่าง ')+'ฟื้นเลือด '+nShort(h)+' เหลือ '+hpN());return true},
 dash:(id,k)=>{if(altFix()>0)return say('เกาะหน้าผาอยู่ พุ่งตัวไม่ได้'),false;posAllow(1500);let n=0;for(let i=0;i<k.len;i++){const x0=S.x,y0=S.y;move(S.f);if((S.x===x0&&S.y===y0)||!(S.hp>0))break;n++}
  if(!n)return false;snd18('whoosh',.9);snd18('swish',.5,.05);mp18('kfist');say('ก้าวลมพุ่งไปข้างหน้า '+n+' ก้าว');return true},
 regen:(id,k,now)=>{SPT18.rg={until:now+k.dur*1000,v:k.v};snd18('cast_heal',.7);snd18('buff',.4,.2);mp18('kheal');say('ปราณฟื้นฟู ฟื้นเลือดต่อเนื่อง '+k.dur+' วินาที');return true},
 awe:(id,k,now)=>{const z=zoneAt(S.x,S.y);let n=0;MS.forEach(m=>{if(m.dead||!z||m.z!==z.id||Math.hypot(m.x-S.x,m.y-S.y)>k.r)return;m.stun=now+(BOSSES.includes(m.k)?1500:k.st*1000);n++});
  if(!n)return say('ไม่มีอสูรในรัศมี '+k.r+' ก้าว'),false;snd18('gong',.7);snd18('throll',.6,.1);mp18('kbuff');say('ปล่อยแรงกดดัน อสูร '+n+' ตัวขยับไม่ได้');return true},
 qifill:(id,k)=>{const mq=mqi(),mh=mhp();if(S.qi>=mq-1&&(!k.h||S.hp>=mh))return say('ลมปราณเต็มอยู่แล้ว'),false;S.qi=Math.min(mq,S.qi+mq*k.q+qiCost(k));if(k.h)S.hp=Math.min(mh,S.hp+mh*k.h);snd18('swell',.7);snd18('buff',.55,.3);mp18('kbuff');
  say('ลมปราณ '+nShort(Math.floor(S.qi))+' จาก '+nShort(mq)+(k.h?' เลือด '+hpN()+' จาก '+nShort(mh):''));return true},
 blink:(id,k)=>{if(altFix()>0&&!S.fl)return say('เกาะหน้าผาอยู่ เคลื่อนย้ายไม่ได้'),false;const z=zoneAt(S.x,S.y);let p=null;
  for(let d=k.len;d>=2&&!p;d--){const nx=S.x+DX[S.f]*d,ny=S.y+DY[S.f]*d;if(zoneAt(nx,ny)===z&&!npcBlk(nx,ny,z)&&!solidAt(nx,ny)&&(S.fl||heightAt(nx,ny)===0))p=[nx,ny,d]}
  if(!p)return say('ข้างหน้าไม่มีที่ว่างให้เคลื่อนย้าย'),false;posAllow(2000);S.x=p[0];S.y=p[1];walk=false;PEND=null;posNote();snd18('blink',.9);mp18('tp');say('ทารกวิญญาณพาร่างเคลื่อนย้ายพริบตาไปข้างหน้า '+p[2]+' ก้าว');return true},
 domain:(id,k,now)=>{const z=zoneAt(S.x,S.y);let n=0;MS.forEach(m=>{if(m.dead||!z||m.z!==z.id||Math.hypot(m.x-S.x,m.y-S.y)>k.r)return;m.stun=now+(BOSSES.includes(m.k)?2000:k.st*1000);n++});buff=Math.max(buff,now+k.dur*1000);
  snd18('gong',.8);snd18('throll',.7,.1);snd18('ward',.6,.4);mp18('kbuff');say('กางอาณาเขต อสูร '+n+' ตัวขยับไม่ได้ ลดความเสียหาย 50% นาน '+k.dur+' วินาที');return true}};
function spSkill(id,k,quiet){const now=Date.now();if(!(S.hp>0)||!zoneAt(S.x,S.y))return 0;
 if(k.passive){if(!quiet)say(k.n+' เป็นวิชาติดตัว ทำงานเองเมื่อร่างกายจะตาย');return 0}
 if(TB.on&&TB.ph!=='prep'&&(k.sp==='blink'||k.sp==='dash'||k.sp==='levit')){if(!quiet)say('ทัณฑ์สายฟ้ากำลังจะฟาด หนีไม่ได้');return 0}
 if(cd[id]&&now<cd[id]){if(!quiet)say(k.n+' ยังใช้ไม่ได้อีก '+Math.ceil((cd[id]-now)/1000)+' วินาที');return 0}
 const cost=qiCost(k);if(S.qi<cost){if(!quiet)say('ลมปราณไม่พอ '+k.n+' ใช้ '+cost+' มี '+Math.floor(S.qi));return 0}
 const f=SPF18[k.sp];let ok=false;try{ok=!!(f&&f(id,k,now))}catch(e){bugLog('วิชาพิเศษ',id+': '+e.message)}if(!ok)return 0;
 S.qi=Math.max(0,S.qi-cost);cd[id]=now+k.cd*1000;S.med=false;return 1}

//#endregion [game 000880]

//#region [game 000930] skCd skInfo rngTxt teachMenu
const skCd=k=>' ใช้ซ้ำได้ทุก '+k.cd+' วินาที';
const skInfo=id=>{const k=SK[id];if(k.sp)return spInfo(k);if(k.passive)return 'วิชาติดตัว ไม่ต้องติดตั้ง กด X ใช้งาน';return k.heal?'รักษา '+Math.round(k.heal*100)+'% ของเลือดสูงสุด ลมปราณ '+qiCost(k)+skCd(k):k.buff?'ลดความเสียหาย 50% นาน '+(k.dur||10)+' วินาที ลมปราณ '+qiCost(k)+skCd(k):(k.aoe?'โจมตีทุกเป้าในรัศมี '+aoeR(k)+' ก้าวรอบตัว ':'โจมตีเดี่ยว ')+(k.wk?'ต้องถือ'+(window.__WKTN91&&window.__WKTN91(k.wk)||'อาวุธชนิดนี้')+'จึงใช้ได้ ':'')+'ตีได้ทั้งอสูรและผู้เล่นฝ่ายตรงข้าม พลังโจมตี '+k.m+' เท่า '+(k.multi?'ฟาดติดกัน '+k.multi+' ครั้ง ':'')+rngTxt(k)+' ลมปราณ '+qiCost(k)+(k.ct?' รวมพลัง '+k.ct+' วินาที':'')+(k.stun?' ตรึงศัตรู '+k.stun+' วินาที':'')+' กดใช้ซ้ำได้ทันที ไม่มีเวลารอ'};
/* ระยะของวิชาบอกชัดเจน: ระยะตอนนี้ตามขั้นพลัง และระยะสูงสุดของวิชา */
function rngTxt(k){const r=effRng(k),T=REACH_BIG.find(t=>stepCap()>=t[0]),top=T?T[1]:15,mul=T?T[2]:1,mx=k.basic?top:Math.min(Math.round((Number(k.rng)||1.5)*mul*10)/10,top);return 'ไกล '+r+' ก้าว'+(r<mx?' (สูงสุด '+mx+' ก้าวเมื่อขั้นพลังสูงพอ)':'')}
function teachMenu(n,ids,svc,need){const it=(svc||[]).map(s=>({t:s.t,s})).concat(ids.map(id=>({t:SK[id].n+' — '+skInfo(id)+' ราคา '+SKT[id].pr+' หินต่ำ ต้องถึง '+realmName(SKT[id].lv)+(S.known.includes(id)?' (เรียนแล้ว)':'')+skDesc(id),id})));
 menu(n.n+' (มีหินวิญญาณ '+Math.floor(S.gold/100)+' ก้อน)',it,{ent:x=>{if(x.s)return x.s.f();const id=x.id,T=SKT[id];if(need&&S.sect!==need)return say('ศิษย์ของสำนักนี้เท่านั้นที่เรียนวิชานี้ได้');if(S.known.includes(id))return say('เรียนวิชานี้แล้ว');if(S.step<T.lv)return say('ต้องถึง '+realmName(T.lv)+' จึงเรียนได้');const T9=window.__HMDISC?window.__HMDISC(T.pr):T.pr,c=T9*100;if(S.gold<c)return say('หินวิญญาณไม่พอ ต้องใช้ '+T9+' ก้อน มี '+Math.floor(S.gold/100));mny('learn,'+id+','+(T9<T.pr?1:0),()=>{S.gold-=c});S.known.push(id);sfx('buy');say('เรียน '+SK[id].n+' สำเร็จ กด S เพื่อติดตั้งที่ปุ่มตัวเลข');const ix=mn.i;teachMenu(n,ids,svc,need);mn.i=ix;say(mn.items[ix].t,1)}})}

//#endregion [game 000930]

//#region [game 001250] PATCH 19 (เพิ่มต่อท้าย) ศาสตร์ต้องห้าม และพยากรณ์ฟ้าลิขิต

/* ===== PATCH 19 (เพิ่มต่อท้าย) ศาสตร์ต้องห้าม และพยากรณ์ฟ้าลิขิต ===== */
{
 const nowT=()=>Date.now();
 if(!S.fbCd)S.fbCd={};if(S.permAtk==null)S.permAtk=0;if(!S.fbDone)S.fbDone={};if(S.luck==null)S.luck=0;
 const _sB19=sectB;sectB=function(k){let v=_sB19(k);
  if(k==='atk'){v*=1+Math.min(.1,Math.max(0,+S.permAtk||0));/* รอบ 236: ศาสตร์ฝืนลิขิตฟ้าใช้ได้ครั้งเดียวตลอดชีพ ได้ +10% ค่าที่เกินนี้คือค่าที่ถูกแก้จากนอกเกม ไม่นำมาคิดพลัง */if((S.fbA||0)>nowT())v*=S.fbAm||1}
  if(k==='def'&&(S.fbD||0)>nowT())v*=S.fbDm||1;
  return v};
 const FB=[
  {id:'burn',n:'เผาโลหิต',d:'เสียเลือด 20% ของเลือดที่มี พลังโจมตี +50% นาน 60 วินาที ต้องมีเลือดเกิน 30%',lv:4,cd:300,
   f:()=>{if(S.hp<=mhp()*.3){say('เลือดน้อยเกินไป ใช้ไม่ได้');return false}
    S.hp-=Math.floor(S.hp*.2);S.fbA=nowT()+60000;S.fbAm=1.5;say('เผาโลหิต พลังโจมตี +50% นาน 60 วินาที เลือดเหลือ '+hpN())}},
  {id:'soul',n:'ฟาดวิญญาณ',d:'เสียปราณ 50% ของปราณสูงสุด โจมตีอสูรที่ใกล้ที่สุดในระยะ 10 ก้าว ดาเมจ 4 เท่าของพลังโจมตี',lv:8,cd:120,
   f:()=>{if(noFight9()){say('เขตปลอดภัย ใช้ไม่ได้');return false}
    const c=Math.round(mqi()*.5);if(S.qi<c){say('ปราณไม่พอ ต้องใช้ '+c);return false}
    const t=nearest(10);if(!t){say('ไม่มีอสูรในระยะ 10 ก้าว');return false}
    S.qi-=c;const d=hitMon(t,{m:4,n:'ฟาดวิญญาณ'},1);/* รอบ 313: เดิมไม่คิดป้องกันของเป้า ใช้ตัวตีอสูรตัวเดียวกับทุกวิชา */S.med=false;
    say('ฟาดวิญญาณ ใส่ '+MD[t.k].n+' '+nShort(d)+' เหลือ '+nShort(Math.max(0,Math.floor(t.hp))));sfx('cast');if(t.hp<=0)kill(t)}},
  {id:'chaos',n:'กายาจ้าวโกลาหล',d:'เสียปราณ 40% ของปราณสูงสุด พลังโจมตีและป้องกัน +30% นาน 45 วินาที',lv:12,cd:200,
   f:()=>{const c=Math.round(mqi()*.4);if(S.qi<c){say('ปราณไม่พอ ต้องใช้ '+c);return false}
    S.qi-=c;S.fbA=S.fbD=nowT()+45000;S.fbAm=S.fbDm=1.3;say('กายาจ้าวโกลาหล โจมตีและป้องกัน +30% นาน 45 วินาที');sfx('cast')}},
  {id:'defy',n:'ฝืนลิขิตฟ้า',d:'ใช้ได้ครั้งเดียวตลอดชีพ เสียเลือด 50% และปราณทั้งหมด พลังโจมตี +10% ถาวร ต้องมีเลือดเกิน 60%',lv:16,cd:0,once:1,
   f:()=>{if(S.hp<=mhp()*.6){say('เลือดต้องเกิน 60% จึงใช้ได้');return false}
    S.hp-=Math.floor(S.hp*.5);S.qi=0;S.permAtk=(S.permAtk||0)+.1;say('ฝืนลิขิตฟ้า พลังโจมตีถาวร +10% รวมตอนนี้ +'+Math.round(S.permAtk*100)+'%');sfx('levelup')}}];
 function fbUse(x){
  if(S.step<x.lv)return say('ต้องถึง'+realmName(x.lv)+'ก่อน ตอนนี้ '+realmName(S.step));
  if(x.once&&S.fbDone[x.id])return say('ศาสตร์นี้ใช้ได้ครั้งเดียวตลอดชีพ และใช้ไปแล้ว');
  const w=(S.fbCd[x.id]||0)-nowT();if(w>0)return say('ยังไม่พร้อม รออีก '+Math.ceil(w/1000)+' วินาที');
  conf('ใช้ศาสตร์ต้องห้าม '+x.n+' '+x.d,()=>{
   const w2=(S.fbCd[x.id]||0)-nowT();if(w2>0||(x.once&&S.fbDone[x.id])||S.step<x.lv)return;
   if(x.f()===false)return;
   if(x.cd)S.fbCd[x.id]=nowT()+x.cd*1000;if(x.once)S.fbDone[x.id]=1})}
 A.forbid=function(){
  menu('ศาสตร์ต้องห้าม ใช้แล้วมีราคาที่ต้องจ่าย',FB.map(x=>{
   const w=Math.ceil(((S.fbCd[x.id]||0)-nowT())/1000);
   const st=S.step<x.lv?' ต้องถึง'+realmName(x.lv):(x.once&&S.fbDone[x.id])?' ใช้ไปแล้ว':w>0?' คูลดาวน์อีก '+w+' วินาที':' พร้อมใช้';
   return{t:x.n+' '+x.d+st,x}}),{ent:y=>fbUse(y.x)})};
 const DV=[
  {n:'พยากรณ์โชค',d:'สังหารอสูร 10 ตัวถัดไปได้เหรียญทองเพิ่ม',c:()=>2+S.step,
   f:()=>{S.luck=10;say('ฟ้าเปิดทาง อสูร 10 ตัวถัดไปที่สังหารจะให้เหรียญทองเพิ่ม')}},
  {n:'ดูดวงทะลวงขั้น',d:'ตรวจความพร้อมทะลวงขั้นถัดไป',c:()=>1,
   f:()=>{const r=R[S.step];
    if(S.step>=stepCap())say('เจ้าอยู่ขั้นสูงสุดแล้ว');
    else if(S.exp<r[3])say('ยังไม่พร้อม แต้มฝึกฝนขาดอีก '+Math.ceil(r[3]-S.exp));
    else if(S.step===9)say(S.inv.find(a=>a.id==='pill_f')?'พร้อมทะลวง กด B':'แต้มพอแล้ว ไม่มีโอสถสร้างรากฐาน โอกาส 30% พลาดเสียแต้ม 20%');
    else if(TRIB[S.step])say('แต้มพอแล้ว ต้องผ่าน'+TRIB[S.step].n+' สายฟ้า '+TRIB[S.step].b+' สาย เตรียมเลือดให้เต็มแล้วกด B'+(S.tribDay===dayKey()?' วันนี้ล้มเหลวไปแล้ว รอพรุ่งนี้':''));
    else say('พร้อมทะลวง กด B ได้เลย')}},
  {n:'ตรวจบอส',d:'ดูสถานะบอสทุกตัว',c:()=>1,
   f:()=>MS.filter(m=>BOSSES.includes(m.k)).forEach(m=>say(MD[m.k].n+(m.dead?' เกิดอีกประมาณ '+Math.max(1,Math.ceil((respMs(m)-(nowT()-m.dead))/60000))+' นาที':' พร้อมท้า')))},
  {n:'ชะตาลิขิต',d:'สุ่มพรจากฟ้า',c:()=>3+S.step,
   f:()=>{const o=[()=>{add('pill_hp',2,'fati');say('ชะตาให้โอสถสมานแผล 2 เม็ด')},
     ()=>{const v=100*(1+S.step);mny('fate,'+S.step,()=>{S.coin+=v});say('ชะตาให้เหรียญทอง '+v)},
     ()=>{const v=200*(1+S.step);xpg('fatx,'+S.step,()=>{S.exp+=v});say('ชะตาให้แต้มฝึกฝน '+v)},
     ()=>say('ฟ้าเงียบ ไม่ได้อะไร')];o[Math.floor(Math.random()*o.length)]()}}];
 A.divine=function(){
  menu('พยากรณ์ฟ้าลิขิต มีหินต่ำ '+Math.floor(S.gold/100)+' ก้อน',DV.map(x=>({t:x.n+' ราคา '+x.c()+' หินต่ำ '+x.d,x})),
   {ent:y=>{const c=y.x.c();if(S.gold<c*100)return say('หินวิญญาณไม่พอ ต้องใช้ '+c+' ก้อน');
    mny('div,'+DV.indexOf(y.x)+','+S.step,()=>{S.gold-=c*100});mode='play';sfx('cast');y.x.f()}})};
 KILLH.push(m=>{if((S.luck||0)>0){S.luck--;const v=20*(1+S.step);mny('luck,'+S.step,()=>{S.coin+=v});say('พรโชค ได้เหรียญทองเพิ่ม '+v+' เหลืออีก '+S.luck+' ตัว')}});/* พรโชค: ตะขอหลังสังหาร (เดิมห่อ kill) */
 Object.assign(KEYS,{'S+f':'forbid','S+d':'divine'});
 MAIN.push(['ศาสตร์ต้องห้าม (Shift+F)','S+KeyF'],['พยากรณ์ฟ้าลิขิต (Shift+D)','S+KeyD']);
 [['ต้องห้าม','KeyF','ปุ่ม ศาสตร์ต้องห้าม'],['พยากรณ์','KeyD','ปุ่ม พยากรณ์ฟ้าลิขิต']].forEach(([l,c,a])=>{
  const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent=l;
  b.setAttribute('aria-label',a);b.onclick=()=>{if(mode==='input')return;handle({code:c,shiftKey:true});render()};$('pad').appendChild(b)});
 TIPS.push('กด Shift+F ใช้ศาสตร์ต้องห้าม แรงมากแต่มีราคาที่ต้องจ่าย','กด Shift+D พยากรณ์ฟ้าลิขิต ตรวจบอสและความพร้อมทะลวงขั้น');
 NEWS.push({id:24,d:'2026-10-27',c:[C_SKILL,C_SYS],h:'ศาสตร์ต้องห้าม และพยากรณ์ฟ้าลิขิต',t:'เพิ่มศาสตร์ต้องห้าม 4 ชนิด (Shift+F) และพยากรณ์ฟ้าลิขิต (Shift+D)',x:[
  'ศาสตร์ต้องห้าม ได้แก่ เผาโลหิต (ขั้น 5) ฟาดวิญญาณ (ขั้น 9) กายาจ้าวโกลาหล (ขั้น 13) และฝืนลิขิตฟ้า (ขั้น 17 ใช้ได้ครั้งเดียว เพิ่มพลังโจมตีถาวร 10%) ทุกอย่างมีคูลดาวน์และต้องกดยืนยันก่อนใช้',
  'พยากรณ์ฟ้าลิขิต จ่ายหินวิญญาณต่ำเพื่อรับพรโชค ดูความพร้อมทะลวงขั้น ตรวจเวลาเกิดของบอส หรือสุ่มพรจากฟ้า']});
 mobSig='';renderMob()}

//#endregion [game 001250]

//#region [game 001310] PATCH 38 (รอบที่ 10e, 6 พ.ย. 2569) ตรวจ: ความเร็วอสูร Shift O / Shift M

/* ===== PATCH 38 (รอบที่ 10e, 6 พ.ย. 2569) ตรวจ: ความเร็วอสูร Shift O / Shift M ===== */
try{
 CHK.push(()=>{const o=[];
  Object.keys(MD).forEach(k=>{const v=window.__MAI&&window.__MAI.MSPD&&window.__MAI.MSPD[k];if(!(Number.isFinite(v)&&v>=150&&v<=900))o.push('ความเร็วเดิน '+k+' ผิดปกติ '+v)});
  if(typeof A.mradarB!=='function')o.push('Shift O ไม่มีคำสั่ง');if(typeof A.herbMenu!=='function')o.push('Shift M ไม่มีคำสั่ง');
  if(KEYS['S+o']!=='mradarB')o.push('Shift O ไม่ได้ผูกคีย์');if(KEYS['S+m']!=='herbMenu')o.push('Shift M ไม่ได้ผูกคีย์');
  if(!MAIN.some(m=>m[1]==='S+KeyO')||!MAIN.some(m=>m[1]==='S+KeyM'))o.push('Shift O หรือ M ไม่มีในเมนูโทรศัพท์');
  if(goal&&(goal.nd||goal.gr)&&!(Number.isFinite(goal.x)&&Number.isFinite(goal.y)))o.push('เป้าหมายสมุนไพรพิกัดผิด');
  return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(goal&&(goal.nd||goal.gr)&&!(Number.isFinite(goal.x)&&Number.isFinite(goal.y))){goal=null;walk=false;fx.push(['goal','เป้าหมายเก็บของพิกัดผิด ล้างแล้ว'])}});
 NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-06',c:[C_SYS],h:'อสูรเดินเร็วขึ้น เสียงเท้าดังขึ้น Shift O Shift M',t:'อสูรเดินเร็วขึ้นราว 30% และเสียงเท้าได้ยินไกลและดังขึ้น กด Shift O เช็คอสูรโดยบอสอยู่ลำดับแรกและบอกตำแหน่งแม้ไกล กด O เหลือเฉพาะสมุนไพร กด Shift M เปิดเมนูสมุนไพรและของที่เก็บได้ กดลูกศรลงเลือก Enter เดินไปเก็บให้เอง'});
 TIPS.push('กด Shift M เลือกสมุนไพรจากเมนู แล้วเดินไปเก็บให้อัตโนมัติ กด Shift O ดูว่าบอสอยู่ทางไหน');
}catch(e){try{bugLog('PATCH 38',e&&e.message)}catch(_){}}
/* ===== PATCH 37 (รอบที่ 10, 6 พ.ย. 2569) ระบบตรวจ: ช่องว่างระดับพลังและบอสต้องรวมตี้ (ตัวคำนวณอยู่ที่ต้นฉบับ hitMon / monMul ไม่ได้ห่อทับ) ===== */
try{
 CHK.push(()=>{const o=[];
  BOSSES.forEach(k=>{if(!(BOSSREQ[k]>=2))o.push('บอส '+k+' ไม่มีเงื่อนไขรวมตี้ (ต้องอย่างน้อย 2 คน)');if(!Number.isFinite(MRM[k]))o.push('บอส '+k+' ไม่มีระดับพลัง')});
  Object.keys(BOSSREQ).forEach(k=>{if(!MD[k])o.push('BOSSREQ มีบอสที่ไม่มีข้อมูล '+k)});
  if(typeof partyNear!=='function')o.push('ตัวนับตี้หาย');if(typeof BSH.note!=='function')o.push('ตัวบันทึกความเสียหายบอสหาย');
  const t=monMul({k:'rab',hp:1});if(!Number.isFinite(t)||t<=0)o.push('ตัวคูณความเสียหายต่ออสูรผิดปกติ '+t);
  return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(typeof partyNear!=='function'){partyNear=(m,lo)=>partyCount([],'',m,lo,0);fx.push(['party','ตัวนับตี้หาย ตั้งใหม่แล้ว'])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{
  Object.keys(MD).forEach(k=>{const mr=MRM[k];if(!Number.isFinite(mr))return;
   for(let ps=0;ps<R.length;ps++){const mg=majorOf(mr)-majorOf(ps),u=gapMulAt(k,ps);if(mg>0&&u>.01+1e-12){is.push('ช่องว่างระดับพลัง: ผู้เล่นขั้น '+(ps+1)+' ต่ำกว่าขั้นใหญ่ของ '+k+' แต่ยังทำความเสียหายเต็ม '+u);break}if(mg<=0&&ps>=mr&&u!==1){is.push('ช่องว่างระดับพลัง: ผู้เล่นระดับเท่าหรือสูงกว่า '+k+' ไม่ควรถูกลดความเสียหาย');break}}
   if(mr>=20){const d=MD[k],best=(R[19][0]+1000)*6*gapMulAt(k,19),h=d.hp/best;if(!(h>=500))is.push('สมดุล: ผู้เล่นสร้างรากฐานขั้นสูงสุดสวมอาวุธดีที่สุดฟัน '+k+' ได้ในราว '+h.toFixed(0)+' ครั้ง ต้องไม่ต่ำกว่า 500')}});
  {const now=1e6,E={a:{d:1000,t:now-1000},me:{d:5e6,t:now},old:{d:9e6,t:now-200000},bad:{d:-5,t:now},nan:{d:NaN,t:now}};if(sharedSum(E,'me',now)!==1000)is.push('เลือดบอสร่วม: ผลรวมความเสียหายของคนอื่นผิด '+sharedSum(E,'me',now));
   const mm={k:'king2',hp:MD.king2.hp,myd:0};if(applyShare(mm,5000)||mm.hp!==MD.king2.hp-5000)is.push('เลือดบอสร่วม: หักเลือดผิด');applyShare(mm,0);if(mm.hp!==MD.king2.hp)is.push('เลือดบอสร่วม: คืนเลือดผิด');
   const m2={k:'king2',hp:100,myd:0};if(applyShare(m2,1e7)||m2.hp!==1)is.push('เลือดบอสร่วม: คนไม่ได้ร่วมสู้ไม่ควรได้ฆ่าบอส');const m3={k:'king2',hp:100,myd:MD.king2.hp*.05};if(!applyShare(m3,1e7))is.push('เลือดบอสร่วม: คนที่ร่วมสู้ต้องฆ่าบอสได้')}
  BOSSES.forEach(k=>{const q=BOSSREQ[k];if(!q)return;if(partyMulAt(k,true,0,true)!==1)is.push('บอส '+k+': ผู้เล่นขั้นใหญ่สูงกว่าบอสต้องสู้คนเดียวได้');for(let ps=0;ps<R.length;ps++){const ov=majorOf(ps)>majorOf(MRM[k]);if(ov&&gapMulAt(k,ps)!==1){is.push('บอส '+k+': ผู้เล่นขั้น '+(ps+1)+' สูงกว่าขั้นใหญ่ของบอสแต่ถูกลดความเสียหาย');break}}[q-1,q,q+3].forEach(n=>{[true,false].forEach(ok=>{if(partyMulAt(k,ok,n)!==1)is.push('บอส '+k+': ยังกดพลังผู้เล่น (รอบ 125 ห้ามกด)')})});
   if(!(MRM[k]-NEAR_LO>=0))is.push('บอส '+k+': เกณฑ์ระดับใกล้เคียงบอสผิด')})});

 /* รอบที่ 10 (ตรวจอสูรไม่เดิน อสูรหาย): อสูรใกล้ผู้เล่น (70 ก้าว) ต้องมีตัวคิดทำงาน ถ้าเวลาคิดครั้งถัดไปค้างเกิน 8 วินาทีถือว่าไม่ขยับ watchdog ปลุกให้ใหม่ และจำนวนอสูรต่อโซนต้องไม่หายเกิน 10% (เดิม 50%) */
 CHK.push(()=>{const o=[],now=Date.now();if(document.hidden||!zoneAt(S.x,S.y))return o;let bad=0;
  MS.forEach(m=>{if(m.dead||!m.ai||Math.abs(m.x-S.x)>70||Math.abs(m.y-S.y)>70)return;if(m.ai.seen&&now-m.ai.seen<1500&&now-(m.ai.t||0)>8000)bad++});
  if(bad)o.push('อสูร '+bad+' ตัวใกล้ผู้เล่นไม่ขยับ (ตัวคิดไม่ทำงานกับมัน)');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const now=Date.now();let n=0;if(document.hidden)return;
  MS.forEach(m=>{if(m.dead||!m.ai||Math.abs(m.x-S.x)>70||Math.abs(m.y-S.y)>70)return;if(m.ai.seen&&now-m.ai.seen<1500&&now-(m.ai.t||0)>8000){m.ai.st='idle';m.ai.t=now+200+Math.floor(Math.random()*1801);m.ai.tgt=null;n++}});
  if(n)fx.push(['mobstuck','ปลุกอสูร '+n+' ตัวที่ไม่ขยับให้เดินต่อแล้ว'])});
 try{TIPS.push('บอสไม่สะกดพลังผู้ฝึกตน แต่ป้องกันหนามากและตีแรง ผู้ฝึกตนอัปเต็มขั้นเดียวกับบอสสู้คนเดียวใช้เวลาอย่างน้อยราว 5 นาที รวมทีม ผู้ติดตาม และสัตว์อสูรช่วยกันจะล้มได้เร็วขึ้นตามพลังของทุกคน เกราะและป้องกันยิ่งหนายิ่งรับไหว')}catch(e){}
 try{TIPS.push('ผู้ฝึกตนขั้นใหญ่ต่ำกว่าอสูร เช่น สร้างรากฐานสู้อสูรแก่นทองคำ ทำความเสียหายได้แค่ 1 ใน 100 ไม่มีทางชนะ ต้องฝึกให้ถึงขั้นของโซนก่อนจึงเข้าสู้ได้')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-06',c:[C_MAP],h:'บอสทุกตัวต้องรวมตี้ และข้ามขั้นใหญ่สู้อสูรไม่ได้',t:'ผู้ฝึกตนขั้นใหญ่ต่ำกว่าอสูรทำความเสียหายได้น้อยมาก และบอสทุกตัวต้องรวมตี้ผู้ฝึกตนระดับใกล้เคียงบอสจึงล้มได้',x:[
   'ขั้นใหญ่ที่ต่ำกว่าอสูร (เช่น สร้างรากฐานสู้แก่นทองคำ) ความเสียหายเหลือ 1 ใน 100 ต่อหนึ่งขั้นใหญ่ ขั้นใหญ่เดียวกันแต่ต่ำกว่าอสูรเกิน 3 ขั้น ความเสียหายลดลงตามช่องว่าง',
   'บอสทุกตัวต้องมีผู้ฝึกตนที่ขั้นไม่ต่ำกว่าบอส 3 ขั้นอยู่ใกล้ตัวบอสภายใน 30 ก้าว (ผู้ที่อยู่เหนือขั้นใหญ่ของบอสสู้คนเดียวได้) บอสต้น 2 คน ราชาหมาป่า ราชสีห์ และบอสแก่นทองคำ 3 ถึง 4 คน ตี้ไม่ครบ ปราณคุ้มกันบอสสะกดพลังโจมตี',
   'ตี้ครบ เลือดบอสใช้ร่วมกันทุกคนในตี้ผ่านเซิร์ฟเวอร์ (ถ้าซิงก์ไม่ได้ จะได้พลังรวมตี้คูณตามจำนวนคน สูงสุด 5 เท่าแทน) กด T ใกล้บอสเพื่อฟังว่าตี้พร้อมหรือยัง ผู้เล่นขั้นต่ำกว่าเกณฑ์ตีบอสไม่เข้าและไม่นับเป็นสมาชิกตี้']})}catch(e){}
}catch(e){console.error('PATCH37',e)}

//#endregion [game 001310]

//#region [game 001430] รอบที่ 5 (31 ตุลาคม 2569) ระบบ AI อสูร (MAI): State Machine ของอสูรทุกตัว ตามคำสั่งผ…

/* ===== รอบที่ 5 (31 ตุลาคม 2569) ระบบ AI อสูร (MAI): State Machine ของอสูรทุกตัว ตามคำสั่งผู้บงการ (กฎหมวด 9.10 และ 9.11) =====
   สถานะ (ai.st): idle ยืนพัก / walk เดินสุ่มทีละก้าว / turn หันซ้ายหันขวา / chase ไล่ผู้เล่น / ret เดินกลับถิ่น / flee หนี (กระต่ายถูกตี) / dead ตาย
   1) อสูรแต่ละตัวมีตัวจับเวลาของตัวเอง สุ่มตัดสินใจใหม่ทุก 2 ถึง 5 วินาที บางตัวหยุด บางตัวเดิน 1 ถึง 4 ก้าว บางตัวหันซ้ายขวา จึงไม่เดินพร้อมกันเป็นแถว
   2) เจอผู้เล่นในระยะ 6 ก้าว (ถูกตีแล้ว 12 ก้าว) ไล่และโจมตี ยกเว้นกระต่าย กระต่ายไม่โจมตีเลย ถูกตีแล้ววิ่งหนี แต่เดินไปมาในทุ่งของตัวเองตลอด
   3) กันชน: ห้ามยืนทับกัน ห้ามเหยียบช่องผู้เล่นและผู้คน ช่องข้างหน้ามีตัวอื่นอยู่ หันไปทางอื่นที่ว่าง
   4) อาณาเขต: แบ่งแผนที่เป็นโซนของแต่ละชนิด (หมูป่าโซนหมูป่า งูโซนงู หมาป่าโซนหมาป่า หมีโซนหมี) ไม่ปนกัน ห้ามเข้าถิ่นบอส ห้ามเข้าเขตปลอดภัยหน้าประตู จุดมาถึงวงเวทย์ และตาน้ำ
      บอสอยู่ในถิ่นตัวเอง 15 x 15 ช่อง ห้ามออกนอกเด็ดขาด เดินลาดตระเวนวนไปมาในถิ่นตลอด ไล่ได้เฉพาะในถิ่น
   5) ประมวลผลละเอียดทีละก้าวเฉพาะอสูรในแผนที่เดียวกับผู้เล่นและอยู่ในระยะ 70 ก้าว ส่วนตัวที่ไกลกว่านั้นหรืออยู่ต่างแผนที่ยังเดินเตร่ทั่วถิ่นของมันแบบคำนวณหยาบทุก 4 ถึง 8 วินาที (รอบที่ 13 เดิมหยุดนิ่ง) ตัวที่ตายเกิดใหม่ตามเวลาเสมอ
   6) กันบั๊ก: ตำแหน่งเสีย ออกนอกเขต ออกนอกอาณาเขตเกิน 2 ช่อง ไล่นานเกิน 45 วินาที หรือเดินค้างเกิน 12 วินาที รีเซ็ตกลับจุดเกิดเองทันที บันทึกบั๊กไว้ดูย้อนหลัง
   7) บอส (เก่งขึ้น 1.5 เท่า): คำรามก้องทุก 14 ถึง 20 วินาที ผู้เล่นในระยะ 10 ก้าวติดสถานะหวาดกลัว 3 วินาที (มีเกราะปราณเหลือครึ่งเดียว) ใช้วิชาโจมตีไม่ได้ แต่ยังเดินหนีได้
      ทักษะพิเศษทุก 9 ถึง 13 วินาที ตั้งท่าเตือนก่อน 1.2 วินาที แล้วฟาดลงจุดที่ผู้เล่นยืนตอนเริ่มตั้งท่า รัศมี 2.5 ก้าว เดินหลบออกไป 3 ก้าวก็พ้น (ระบบหลบ) */
try{
 const MAI={tick:0,steps:0,blk:0,resets:0,err:0,atk:0,roar:0,sk:0,proc:0,last:0,occ:new Map(),terr:{},boss:{},npcC:new Set(),npcT:0,
  far:0,farFail:0,farDue:0,farN:0,legs:0,lat:[],latI:0,latMax:0,
  /* ค่าตั้งการเดินเตร่ (รอบที่ 13): roam เปิดปิด, min/max ระยะช่วงเดินไกลเป็นก้าว (กระต่ายใช้ rabMax), duty สัดส่วนเวลาที่เดินจริง, farMin/farMax คาบคิดหยาบของตัวไกล (มิลลิวินาที), farBudget จำนวนตัวสูงสุดที่คิดหยาบต่อรอบ, hop ก้าวสูงสุดต่อครั้ง, slow ตัวคูณคาบเมื่อเครื่องช้า */
  cfg:{roam:true,min:20,max:140,rabMax:70,duty:.55,farMin:4000,farMax:8000,farBudget:150,hop:40,slow:1}};
 const ok2=(x,y)=>x+','+y;
 const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 /* ความเร็ว (มิลลิวินาทีต่อก้าวตอนไล่) ตามชนิด เดินเล่นช้ากว่า 1.7 เท่า */
 const MSPD={rab:420,fox:295,boar:336,snake:434,wolf:252,bear:392,king:266,leo:266,ape:364,phx:294,lion:294,bsnake:364,pboar:336};/* ความเร็วเดินอสูร (มิลลิวินาทีต่อก้าว) เร็วขึ้น 30% รอบ 10e */Object.keys(GV).forEach(k=>{MSPD[k]=MSPD[GV[k].b]});MAI.MSPD=MSPD;
 const isBoss=k=>BOSSES.includes(k);
 const passiveMon=k=>k==='rab';
 /* อาณาเขตของแต่ละชนิด: แบ่งตามแนวยาวของแผนที่ ตัดถิ่นบอส (ห่างบอส 11 ช่อง) ออก */
 function buildTerr(){MAI.terr={};MAI.boss={};
  Z.forEach(z=>{if(!z.mons||!z.mons.length)return;const box=[z.r[0]+1,z.r[1]+1,z.r[2]-1,z.r[3]-1];if(box[2]<box[0]||box[3]<box[1])return;
   let lair=null;if(z.boss){const bx=z.boss[1],by=z.boss[2];MAI.boss[z.id]=[Math.max(box[0],bx-7),Math.max(box[1],by-7),Math.min(box[2],bx+7),Math.min(box[3],by+7)];lair=[bx-11,by-11,bx+11,by+11]}
   const horiz=(box[2]-box[0])>=(box[3]-box[1]),lo=horiz?box[0]:box[1],hi=horiz?box[2]:box[3];
   const free=[];for(let v=lo;v<=hi;v++){if(lair&&v>=(horiz?lair[0]:lair[1])&&v<=(horiz?lair[2]:lair[3]))continue;free.push(v)}
   const sp=z.mons.slice(),n=sp.length,T={};
   sp.forEach((k,i)=>{const a=free[Math.floor(free.length*i/n)],b=free[Math.max(0,Math.floor(free.length*(i+1)/n)-1)];if(a==null||b==null)return;
    const rects=[];let s0=null,p=null;free.filter(v=>v>=a&&v<=b).forEach(v=>{if(s0==null){s0=v;p=v;return}if(v===p+1){p=v;return}rects.push([s0,p]);s0=v;p=v});if(s0!=null)rects.push([s0,p]);
    T[k]=rects.filter(r=>r[1]-r[0]>=2).map(r=>horiz?[r[0],box[1],r[1],box[3]]:[box[0],r[0],box[2],r[1]])});
   MAI.terr[z.id]=T})}
 const inR=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
 const rMinus=(b,a)=>{if(!a||a[2]<b[0]||a[0]>b[2]||a[3]<b[1]||a[1]>b[3])return[b];const o=[[b[0],b[1],b[2],a[1]-1],[b[0],a[3]+1,b[2],b[3]],[b[0],Math.max(b[1],a[1]),a[0]-1,Math.min(b[3],a[3])],[a[2]+1,Math.max(b[1],a[1]),b[2],Math.min(b[3],a[3])]];return o.filter(r=>r[0]<=r[2]&&r[1]<=r[3])};
 const terrOf=m=>{if(m.pw){const z=Z.find(q=>q.id===m.z);if(!z)return[];let b=[z.r[0]+1,z.r[1]+1,z.r[2]-1,z.r[3]-1];if(m.pws&&Array.isArray(m.home))b=[Math.max(b[0],m.home[0]-20),Math.max(b[1],m.home[1]-20),Math.min(b[2],m.home[0]+20),Math.min(b[3],m.home[1]+20)];const A=window.__PWPAB;return rMinus(b,A?[A[0]-1,A[1]-1,A[2]+1,A[3]+1]:null)}/* รอบ 137: อสูรร่วมเดินรอบถิ่น 20 ก้าว ทุกเครื่องได้ยินที่ใกล้กัน ไม่เข้าลานประลอง *//* รอบ 135: อสูรโลกใบเล็กเดินได้ทั้งทุ่ง */if(m.tmp){const h=m.home||[m.x,m.y],R=m.prx?26:10;return[[Math.max(0,h[0]-R),Math.max(0,h[1]-R),h[0]+R,h[1]+R]]}/* รอบ 199: ตัวแทนอสูรร่วม กรอบ 53 x 53 ไล่ได้ 24 ก้าวแล้วถอยกลับก่อนออกนอกเขต *//* อสูรที่ผู้พัฒนาเสกชั่วคราว: อาณาเขตเป็นกรอบ 21 x 21 รอบจุดเสก */if(isBoss(m.k)){const b=MAI.boss[m.z];return b?[b]:[]}const T=MAI.terr[m.z];return(T&&T[m.k])||[]};
 const inTerr=(m,x,y)=>terrOf(m).some(r=>inR(r,x,y)),nearTerr=m=>terrOf(m).some(r=>m.x>=r[0]-2&&m.x<=r[2]+2&&m.y>=r[1]-2&&m.y<=r[3]+2);/* เลยเขตได้ไม่เกิน 2 ช่อง (ข้อ 6 ข้างบน) เกณฑ์เดียวกันทั้งตัวรีเซ็ตและตัวตรวจ */
 const eyeC={};const eyesOf=zid=>eyeC[zid]||(eyeC[zid]=W.filter(w=>w.eye&&w.z===zid));
 const safeCell=(zid,x,y)=>{try{return typeof homeOK9==='function'?!homeOK9(zid,x,y):false}catch(e){return false}};
 const npcCells=()=>{const n=Date.now();if(n-MAI.npcT>10000){MAI.npcT=n;MAI.npcC=new Set(W.filter(w=>w.npc).map(w=>ok2(w.x,w.y)))}return MAI.npcC};
 const waterCell=(x,y)=>{try{const A=window.__AUDIO;return !!(A&&A.waterSurf&&A.waterSurf(x,y)==='water')}catch(e){return false}};
 /* ช่องนี้อสูรตัว m ยืนได้ไหม: อยู่ในเขตและอาณาเขตของตัวเอง ไม่ทับอสูรตัวอื่น ผู้เล่น ผู้คน น้ำลึก และเขตปลอดภัย */
 function canStand(m,x,y,chase){if(!Number.isInteger(x)||!Number.isInteger(y))return false;const z=zoneAt(x,y);if(!z||z.id!==m.z)return false;
  if(!inTerr(m,x,y))return false;const o=MAI.occ.get(ok2(x,y));if(o&&o!==m)return false;if(x===S.x&&y===S.y)return false;
  if(npcCells().has(ok2(x,y)))return false;if(!MD[m.k].fly&&waterCell(x,y))return false;if(!isBoss(m.k)&&safeCell(m.z,x,y))return false;return true}
 const occSet=m=>{MAI.occ.set(ok2(m.x,m.y),m)},occDel=m=>{const k=ok2(m.x,m.y);if(MAI.occ.get(k)===m)MAI.occ.delete(k)};
 function freeCell(m,near){const R=terrOf(m);if(!R.length)return null;
  if(near){for(let r=0;r<=6;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=near[0]+dx,y=near[1]+dy;if(canStand(m,x,y))return[x,y]}}
  for(let t=0;t<300;t++){const r=R[Math.floor(Math.random()*R.length)],x=ri(r[0],r[2]),y=ri(r[1],r[3]);if(canStand(m,x,y))return[x,y]}return null}
 /* รอบ 183: อสูรที่เพิ่งเกิด (spawn) หรือถูกย้ายที่ ถ้าช่องนั้นมีอสูรตัวอื่นยืนอยู่ ย้ายไปช่องว่างใกล้ที่สุด เดิมโลกใบเล็กเกิดทับกัน (ช่องเกิดซ้ำ และย้ายอสูรโดยไม่แก้ตารางช่อง) ตัวตรวจฟ้อง ยืนทับ */
 const placeFree=m=>{const o=MAI.occ.get(ok2(m.x,m.y));if(o&&o!==m&&!o.dead&&o.x===m.x&&o.y===m.y){const c=freeCell(m,[m.x,m.y]);if(c){m.x=c[0];m.y=c[1];MAI.unstack=(MAI.unstack||0)+1}}};
 const aiMove=(m,x,y)=>{try{occDel(m);m.x=x;m.y=y;if(!m.dead&&m.ai){placeFree(m);occSet(m)}}catch(e){MAI.err++}};
 /* รอบ 291 (B291-08): อาคารหรือเรือมาตั้งทับที่ที่อสูรยืนอยู่ ดันทีละตัวไปช่องว่างที่ใกล้ตัวมันที่สุดนอกกำแพง อยู่ในอาณาเขตของชนิดนั้น ไม่ทับกัน และไม่กองหน้าประตู (เว้นรอบประตู 3 ช่อง)
    เดิมระบบสำนักและเรือ 4 จุดเขียนตำแหน่งเอง ทุกตัวไปอยู่ช่องเดียวกันหรือกองเดียวกันหน้าประตู บางตัวพ้นอาณาเขต และตารางช่อง (occ) ไม่รู้ ตัวซ่อมจึงดึงอสูรที่ผู้เล่นกำลังสู้กลับจุดเกิด
    x0 y0 x1 y1 = กรอบกำแพงรวมขอบ dr = [x,y] ประตู คืนจำนวนตัวที่ย้าย */
 const aiEvict=(zid,x0,y0,x1,y1,dr)=>{let n=0;try{const hit=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1,bad=(x,y)=>hit(x,y)||(Array.isArray(dr)&&Math.max(Math.abs(x-dr[0]),Math.abs(y-dr[1]))<=3)||!!solidAt(x,y);
  MS.forEach(m=>{if(!m||m.z!==zid||m.pwoff||!Number.isInteger(m.x)||!Number.isInteger(m.y))return;const inM=hit(m.x,m.y);if(!inM&&!(Array.isArray(m.home)&&hit(m.home[0],m.home[1])))return;
   let c=null;for(let r=1;r<=45&&!c;r++)for(let a=-r;a<=r&&!c;a++)for(let b=-r;b<=r;b+=Math.abs(a)===r?1:2*r){const x=m.x+a,y=m.y+b;if(!bad(x,y)&&canStand(m,x,y)){c=[x,y];break}}
   for(let t=0;t<30&&!c;t++){const q=freeCell(m,null);if(q&&!bad(q[0],q[1]))c=q}
   if(!c)return;if(Array.isArray(m.home))m.home=[c[0],c[1]];if(!inM)return;
   aiMove(m,c[0],c[1]);if(m.ai&&!m.dead){m.ai.wp=null;m.ai.tgt=null;m.ai.moved=Date.now()}n++})}catch(e){MAI.err++}MAI.evict=(MAI.evict||0)+n;return n};
 const newAI=m=>({st:'idle',t:Date.now()+ri(200,4000),tgt:null,left:0,f:ri(0,7),since:Date.now(),moved:Date.now(),chaseT:0,flee:0,wp:null,bk:0,ft:Date.now()+ri(500,6000),fl:0,acc:0});
 /* จัดที่อสูรทุกตัวใหม่ตามอาณาเขต (ตอนเริ่มเกม) ไม่ทับกัน ห่างเขตปลอดภัย บอสอยู่กลางถิ่นตัวเอง */
 function placeAll(){MAI.occ.clear();let fails=0;
  MS.forEach(m=>{m.ai=newAI(m);if(isBoss(m.k)){const z=Z.find(a=>a.id===m.z);if(z&&z.boss){m.home=[z.boss[1],z.boss[2]];if(!m.dead){m.x=m.home[0];m.y=m.home[1]}}if(!m.dead)occSet(m);return}
   const c=freeCell(m,null);if(!c){fails++;bugLog('อสูร','หาที่เกิดไม่ได้ '+m.k+' ในเขต '+m.z);return}m.home=[c[0],c[1]];if(!m.dead){m.x=c[0];m.y=c[1];occSet(m)}else{m.x=c[0];m.y=c[1]}});
  MAI.placeFail=fails}
 /* ผู้เล่นอยู่ในแผนที่เดียวกันไหม (หมู่บ้านกับทุ่งกระต่ายทั้ง 4 ที่เดินถึงกันได้ นับเป็นแผนที่เดียวกัน) */
 const GRPC={};const grpOf=id=>{let g=GRPC[id];if(g!==undefined)return g;const z=Z.find(a=>a.id===id);if(!z)return id;g=z.open?'v':id;GRPC[id]=g;return g};
 /* ผู้เล่นโดนอสูรตีได้ไหม */
 /* รอบที่ 11: อสูรระยะไกล (rng > 1.5) ยิงใส่ผู้เล่นได้จากระยะ rng ก้าว รวมถึงผู้เล่นที่บินอยู่บนฟ้าหรือปีนเขา อสูรประชิดตีคนบนฟ้าไม่ได้เหมือนเดิม */
 const MONRNG={bsnake:7,lion:8,ape:6,phx:6};Object.keys(MONRNG).forEach(k=>{if(MD[k])MD[k].rng=MONRNG[k]});
 /* รอบที่ 18: บอสทุกตัวโจมตีระยะไกล อสูรธาตุ (สายฟ้า ไฟ น้ำแข็ง พิษ) ยิงพลังธาตุใส่ได้จากที่ไกล อสูรบิน (fly) บินข้ามน้ำได้ ตีคนที่ขี่กระบี่อยู่บนฟ้าได้ และมีเสียงบิน
    el = ธาตุของการโจมตีและทักษะ ใช้เลือกเสียงพลังธาตุที่กระทบตัวผู้เล่น (HOOK.monFx ในระบบเสียง) */
 Object.assign(MONRNG,{pboar:6,king:8,king2:8,bsnake2:8,lion2:9,sqn3:8,bkb3:7,leo:4,leo2:5,phx2:6,ape2:6,snake2:5,spd3:4,nleo:6,nking:9,nphx:7,ndrag:10,dbear:5,dsnake:7,dsnq:10,dphx:8,ddrag:11});Object.keys(MONRNG).forEach(k=>{if(MD[k])MD[k].rng=MONRNG[k]});
 const MEL={king:'wind',pboar:'earth',bsnake:'poison',lion:'fire',leo:'thunder',ape:'earth',phx:'fire',king2:'thunder',bsnake2:'poison',lion2:'fire',leo2:'thunder',wolf2:'thunder',ape2:'earth',bear2:'earth',snake2:'poison',phx2:'fire',sqn3:'dark',spd3:'dark',bkb3:'earth',
  nleo:'thunder',nwolf:'wind',nking:'wind',nphx:'fire',ndrag:'fire',dbear:'ice',dsnake:'poison',dsnq:'poison',dphx:'thunder',ddrag:'thunder'};Object.keys(MEL).forEach(k=>{if(MD[k])MD[k].el=MEL[k]});
 ['phx','phx2','nphx','ndrag','dphx','ddrag'].forEach(k=>{if(MD[k])MD[k].fly=1});MAI.MEL=MEL;
 const monRng=m=>{const r=Number(MD[m.k]&&MD[m.k].rng);return Number.isFinite(r)&&r>1.5?Math.min(r,(BOSSREQ[m.k]||BOSSES.includes(m.k))?30:12):1.5};/* รอบ 125: บอสตีไกล 15 ถึง 30 ก้าว อสูรธรรมดาไม่เกิน 12 */
 const playerHittable=m=>!(S.fl||S.alt>0||LEV18>Date.now())||!!MD[m.k].fly||monRng(m)>1.5;
 const playerSafeFrom=m=>{try{if(gateSafe())return true}catch(e){}return false};/* รอบ 107: ยืนข้าง NPC ไม่ใช่เขตปลอดภัยแล้ว เหลือเฉพาะจุดเกิด */
 /* ก้าว 1 ช่องไปทางเป้า (กันชน: ถ้าช่องตรงมีตัวอื่น ลองทางเฉียงอื่น เรียงตามระยะถึงเป้า) */
 function stepToward(m,tx,ty,away,chase){const opts=[];for(let f=0;f<8;f++){const x=m.x+DX[f],y=m.y+DY[f],d=Math.hypot(tx-x,ty-y);opts.push({f,x,y,d:away?-d:d})}
  opts.sort((a,b)=>a.d-b.d);const cur=away?-Math.hypot(tx-m.x,ty-m.y):Math.hypot(tx-m.x,ty-m.y);
  for(const o of opts){if(!away&&o.d>cur+.01&&!chase)break;if(canStand(m,o.x,o.y,chase)){occDel(m);m.x=o.x;m.y=o.y;occSet(m);m.ai.f=o.f;m.ai.moved=Date.now();MAI.steps++;return true}}
  MAI.blk++;return false}
 /* ===== รอบที่ 13 (7 พ.ย. 2569): อสูรเดินเตร่ไปทั่วถิ่นของตัวเอง ไม่ใช่แค่ขยับใกล้ที่เดิม =====
    สาเหตุที่เจอจากโค้ดเดิม: 1) ทุกการตัดสินใจเดินแค่ 1 ถึง 4 ก้าวในทิศสุ่ม พอสุ่มทิศไปมาจึงเขยิบห่างจุดเกิดเพียงราว 20 ก้าวใน 10 นาที
       2) อสูรที่อยู่ไกลผู้เล่นเกิน 70 ก้าวหรือต่างแผนที่ถูกหยุดคิดไว้เลย จึงไม่เคยเดินมาหาเลยตลอดที่ผู้เล่นยืนอยู่กับที่ และกลับมาทีไรก็ยืนที่เดิม
    แก้: อสูรทั่วไปเลือกจุดหมายไกล 20 ถึง 140 ก้าว (กระต่าย 20 ถึง 70) แล้วเดินเป็นช่วงครั้งละ 5 ถึง 14 ก้าว พักสั้นๆ แล้วเดินต่อจนถึงจุดหมาย จึงเลือกจุดใหม่ ชนขอบอาณาเขตให้สะท้อนกลับ
       ตัวที่อยู่ไกลก็เดินเตร่เหมือนกันแต่คำนวณหยาบ (farSim) ทุก 4 ถึง 8 วินาทีตามเวลาจริงที่ผ่านไป ไม่เกิน 40 ก้าวต่อครั้ง และตรวจช่องปลายทางทุกครั้ง
       จุดตั้งหลัก (m.home) ตามตัวอสูรที่เดินเตร่ เพื่อกฎเดิมยังใช้ได้เหมือนเดิม: ไล่ผู้เล่นได้ไม่เกิน 24 ก้าวจากจุดที่เริ่มไล่ แล้วถอยกลับ เกิดใหม่ใกล้ที่ตาย
       บอสกับอสูรที่ผู้พัฒนาเสกชั่วคราวไม่เปลี่ยน (บอสอยู่ในถิ่น 15 x 15 ของมัน) ปิดการเดินเตร่ทั้งหมดได้ด้วย MAI.cfg.roam = false */
 /* สะท้อนค่ากลับเมื่อพ้นขอบ [a,b] (คลื่นสามเหลี่ยม รองรับการกระดอนหลายรอบ) */
 const rflc=(v,a,b)=>{if(!(b>a))return a;const p=b-a;let t=(v-a)%(2*p);if(t<0)t+=2*p;return a+(t>p?2*p-t:t)};
 /* เลือกจุดหมายเดินไกลของอสูร: ระยะ min ถึง max ก้าวในทิศสุ่ม ชนขอบอาณาเขตให้สะท้อนกลับ ต้องเป็นช่องที่ยืนได้จริง ลอง 8 ครั้ง ไม่ได้คืน null */
 function roamPick(m){const R=terrOf(m);if(!R.length)return null;const C=MAI.cfg,r=R.find(q=>inR(q,m.x,m.y))||R[0];
  const lo=Math.max(5,Number(C.min)||20),hi=Math.max(lo+1,Number(m.k==='rab'?C.rabMax:C.max)||140);
  for(let i=0;i<8;i++){const ang=Math.random()*Math.PI*2,d=lo+Math.random()*(hi-lo);
   const tx=Math.round(rflc(m.x+Math.cos(ang)*d,r[0],r[2])),ty=Math.round(rflc(m.y+Math.sin(ang)*d,r[1],r[3]));
   if(Math.max(Math.abs(tx-m.x),Math.abs(ty-m.y))>=Math.min(lo,8,Math.max(2,Math.floor(Math.max(r[2]-r[0],r[3]-r[1])/3)))&&canStand(m,tx,ty))return[tx,ty]}/* รอบ 236: ห้องเล็กในดินแดนลับ (กว้าง 12 ช่อง) ระยะเดินขั้นต่ำ 8 ช่องทำให้อสูรกลางห้องเลือกทางไม่ได้เลย ตัวซ่อมจึงปลุกและย้ายอสูร 38 ตัววนไม่หยุด ระยะขั้นต่ำจึงย่อตามขนาดอาณาเขต (หนึ่งในสามของด้านยาว ไม่ต่ำกว่า 2) อาณาเขตกว้าง 24 ช่องขึ้นไปได้ค่า 8 เท่าเดิม */
  return null}
 /* เดินเตร่แบบหยาบของอสูรที่อยู่ไกลผู้เล่น (นอกระยะ 70 ก้าวหรือต่างแผนที่): ทุก 4 ถึง 8 วินาที (คูณ MAI.cfg.slow) กระโดดตามเส้นตรงไปทางจุดหมายครั้งละไม่เกิน 40 ก้าว
    จำนวนก้าวคิดจากเวลาที่ผ่านไปจริงตามความเร็วของชนิดนั้นคูณสัดส่วนเวลาที่เดินจริง (duty) ตรวจเฉพาะช่องปลายทาง (ไม่ทับตัวอื่น ไม่เข้าเขตปลอดภัย ไม่ลงน้ำ ไม่ออกนอกอาณาเขต ไม่ใช่ช่องผู้เล่น) ถอยหลังได้ไม่เกิน 3 ก้าว */
 /* รอบ 291 (B291-12): เครื่องผู้เล่น 15 จาก 19 เครื่องฟ้องว่าตัวคิดอสูรหนักเกิน เพราะคิดอสูรทั้งโลกราว 7,400 ตัวทุก 0.1 วินาที ทั้งที่แผนที่อื่นไม่มีใครเห็นหรือได้ยิน
    ตอนนี้อสูรในแผนที่ที่ผู้เล่นไม่ได้อยู่ ผลัดกันคิดวินาทีละรอบ (OZ9 = 10 กลุ่ม) และเดินหยาบทุก 16 ถึง 32 วินาทีด้วยจำนวนก้าวเท่าเดิมต่อเวลา ไปไหนได้ไกลเท่าเดิม ในแผนที่ที่ผู้เล่นอยู่ทุกอย่างเหมือนเดิม
    away(m) = อยู่คนละแผนที่กับผู้เล่น MAI.g = กลุ่มแผนที่ของผู้เล่น MAI.gT = เวลาที่เพิ่งย้ายแผนที่ */
 const OZ9=10,away=m=>MAI.g!=null&&grpOf(m.z)!==MAI.g;
 function farSim(m,now){const a=m.ai,C=MAI.cfg,spd=MSPD[m.k]||500,sl=Math.min(4,Math.max(away(m)?4:1,Number(C.slow)||1));
  a.ft=now+Math.round(ri(Number(C.farMin)||4000,Number(C.farMax)||8000)*sl);
  const dt=Math.min(60000,Math.max(0,now-(a.fl||now-4000)));a.fl=now;
  a.st='idle';a.tgt=null;a.tele=null;a.flee=0;if(m.ag)m.ag=0;/* อยู่ไกลแล้ว เลิกไล่ เลิกหนี เลิกเดินทีละก้าว */
  if(!sanity(m,now))return;
  a.acc=Math.min(60,(Number(a.acc)||0)+dt*(Number(C.duty)||.55)/(spd*1.7));
  const n=Math.min(Math.floor(a.acc),Math.max(1,Number(C.hop)||40));if(n<1)return;a.acc-=n;
  if(!a.wp||!inTerr(m,a.wp[0],a.wp[1])){a.wp=roamPick(m);if(a.wp)MAI.legs++}
  if(!a.wp){MAI.farFail++;return}
  const dx=a.wp[0]-m.x,dy=a.wp[1]-m.y,dist=Math.max(Math.abs(dx),Math.abs(dy));
  if(dist<=2){a.wp=null;return}
  const k=Math.min(n,dist);let hit=null;
  for(let b=0;b<=3&&k-b>=1;b++){const s=k-b,tx=m.x+Math.round(dx*s/dist),ty=m.y+Math.round(dy*s/dist);if(canStand(m,tx,ty)){hit=[tx,ty];break}}
  if(!hit){MAI.farFail++;
   /* ปลายทางตรงถูกขวาง: ก้าวเดียวไปช่องข้างตัวที่ว่างจริงและอยู่ใกล้จุดหมายที่สุด กันอสูรเข้าซอกสิ่งกีดขวางแล้วนิ่งเกิน 60 วินาที (ชุดจำลองเวลาเจอเป็นบางช่วงในโซนแก่นทอง) ตัวนับ bk นับต่อ ครบ 3 ครั้งทิ้งจุดหมายแล้วเลือกใหม่ */
   let bd=1e9;for(let f=0;f<8;f++){const x=m.x+DX[f],y=m.y+DY[f],d=Math.hypot(a.wp[0]-x,a.wp[1]-y);if(d<bd&&canStand(m,x,y)){bd=d;hit=[x,y]}}
   if(((a.bk|0)+1)>=3){a.wp=null;a.bk=0}else a.bk=(a.bk|0)+1;
   if(!hit)return;
   occDel(m);m.x=hit[0];m.y=hit[1];occSet(m);a.moved=now;MAI.far++;
   if(!m.pws&&Array.isArray(m.home)){m.home[0]=m.x;m.home[1]=m.y}
   return}
  occDel(m);m.x=hit[0];m.y=hit[1];occSet(m);a.moved=now;a.bk=0;MAI.far++;
  if(!m.pws&&Array.isArray(m.home)){m.home[0]=m.x;m.home[1]=m.y}/* รอบ 281 (B281-03): ถิ่นของอสูรร่วมในโลกใบเล็กอยู่กับที่ ทุกเครื่องเห็นที่เดียวกัน เดิมถิ่นเลื่อนตามตัว ราชันจึงเดินห่างถ้ำไปเรื่อยๆ */
  if(Math.max(Math.abs(a.wp[0]-m.x),Math.abs(a.wp[1]-m.y))<=2)a.wp=null}
 /* ตัดสินใจใหม่ (ตัวจับเวลาของแต่ละตัว) อสูรทั่วไปเลือกจุดหมายไกลก่อน ประมาณ 3 ใน 4 ของการตัดสินใจ (รอบที่ 13) ที่เหลือเดินเล็ม 1 ถึง 4 ก้าว ยืนพัก หรือหันซ้ายขวาแบบเดิม */
 function decide(m,now){const a=m.ai,boss=isBoss(m.k),r=Math.random(),C=MAI.cfg;a.since=now;
  if(C.roam===true&&!boss&&!m.tmp){
   if(a.wp&&!inTerr(m,a.wp[0],a.wp[1])){a.wp=null;a.bk=0}
   if(!a.wp&&Math.random()<.75){a.wp=roamPick(m);if(a.wp){MAI.legs++;a.bk=0}}/* ตัวนับถูกขวาง bk ล้างเฉพาะตอนได้จุดหมายใหม่ (ล้างทุกครั้งที่ตัดสินใจใหม่ ตัวที่ชนสิ่งกีดขวางซ้ำจะไม่มีวันนับถึง 3 ไม่ทิ้งจุดหมาย และเดินชนที่เดิมตลอดไป ซึ่งชุดทดสอบกดมั่วจับได้ตอนทดสอบรอบที่ 13) */
   if(a.wp){a.st='walk';a.tgt=a.wp;a.left=ri(5,14);a.ws=now;a.t=now+ri(120,500);return}}/* ช่วงเดินยาว 5 ถึง 14 ก้าว แล้วพักสั้นๆ เดินต่อจนถึงจุดหมาย */
  if(r<(boss?.6:.45)){const R=terrOf(m);if(!R.length){a.st='idle';a.t=now+ri(2000,5000);return}
   const n=boss?ri(2,5):(m.k==='rab'?ri(1,3):ri(1,4)),f=ri(0,7);let tx=m.x+DX[f]*n,ty=m.y+DY[f]*n;
   if(!inTerr(m,tx,ty)){const rr=R[Math.floor(Math.random()*R.length)];tx=ri(rr[0],rr[2]);ty=ri(rr[1],rr[3]);if(Math.hypot(tx-m.x,ty-m.y)>6){const k=4/Math.hypot(tx-m.x,ty-m.y);tx=Math.round(m.x+(tx-m.x)*k);ty=Math.round(m.y+(ty-m.y)*k)}}
   a.st='walk';a.tgt=[tx,ty];a.left=n+2;a.ws=now;a.t=now+ri(150,600)}/* a.ws = เวลาเริ่มเดินรอบนี้ ใช้ตรวจเดินค้าง */
  else if(r<(boss?.9:.8)){a.st='idle';a.t=now+ri(2000,5000)}
  else{a.st='turn';a.f=(a.f+(Math.random()<.5?-1:1)*ri(1,2)+8)%8;a.t=now+ri(2000,5000)}}
 /* รอบ 313: บอสตีผู้เล่นด้วยสูตรกลาง PW304 ตัวเดียวกับผู้เล่นตีผู้เล่น ป้องกันสูงแค่ไหนก็กันได้ไม่หมด (เดิมคนเต็มเพดานโดน 0.003% ของเลือด) อสูรทั่วไปยังตีเท่าเดิม x = ความแรงของท่า bf = เกราะปราณ */
 const bossHit=(m,x,bf)=>PW304.hit(MD[m.k].atk*x,MRM[m.k]!=null?MRM[m.k]:Math.max(0,(MD[m.k].lv||1)-1),S.step,defn(),bf,0),isBz=k=>!!(BOSSREQ[k]||BOSSES.includes(k)||(MD[k]&&MD[k].pwboss));
 function monAttack(m,now){const d0=MD[m.k],bz=!!(BOSSREQ[m.k]||BOSSES.includes(m.k)),asp=bz?(m.asj||3500):(d0.aspd||2000);if(now-(m.at||0)<asp)return;m.at=now;if(bz)m.asj=3000+Math.round(Math.random()*1000);/* รอบ 125: บอสตีเป็นจังหวะ 3 ถึง 4 วินาทีต่อครั้ง ตีแรงกว่าเดิม */if(gateSafe()){MAI.safeHit=(MAI.safeHit|0)+1;return}/* รอบ 187: ด่านสุดท้าย คนยืนในเขตปลอดภัย (จุดเกิด บ่อแช่น้ำวิญญาณ) อสูรทำความเสียหายไม่ได้ ปกติ think กันไว้ก่อนแล้ว ตัวนับ safeHit ต้องเป็นศูนย์ */MAI.atk++;try{if(window.__SM199)window.__SM199.eng(m)}catch(e){}/* รอบ 199: อสูรตีเรา = กำลังสู้กับเรา คนรอบตัวเห็นตัวนี้ */
  const dm=hard36(m,isBz(m.k)?bossHit(m,.8+Math.random()*.4,buff>Date.now()?.5:1):Math.max(1,Math.round(d0.atk*(.8+Math.random()*.4)*(buff>Date.now()?.5:1)*100/(100+defn())*hpU())),0);if(!godOn())S.hp-=dm;medCut183();/* ถูกตีแล้วไม่ตัดเดินอัตโนมัติและไม่ตัดการรวมพลัง */try{const c='pa'+m.k,AU0=window.__AUDIO;if(HOOK.mpAct&&AU0&&Array.isArray(AU0.ACTREG)&&AU0.ACTREG.includes(c))HOOK.mpAct(c)}catch(e){}/* รอบ 173 (ผู้บงการ: คนยืนเฉยๆ เหมือนโดนอะไรกัด): อสูรอยู่เฉพาะในเครื่องของแต่ละคน คนรอบตัวได้ยินแค่เสียงเจ็บ ตอนนี้ส่งเสียงโจมตีของอสูรชนิดนั้นก่อน คนรอบตัวรู้ว่าโดนอสูรอะไรตี รอบ 297: รหัสโดนตีหรือเกราะปราณกันไว้ได้ ส่งจาก posCue mhit ซึ่งรู้ว่าเกราะเปิดอยู่ไหม */
  const rg=monRng(m)>1.5,el=d0.el2&&Math.floor(Date.now()/4000)%2?d0.el2:d0.el;/* รอบที่ 18: อสูรธาตุ เสียงพลังธาตุกระทบตัวเจ้า แบบเดียวกับตอนผู้เล่นใช้วิชาใส่กัน รอบ 297: อสูรสองธาตุใช้ธาตุเดียวกับที่คิดความเสียหาย (elOf ใน world-system.js) เดิมส่งธาตุหลักเสมอ ธาตุรองจึงไม่เคยมีเสียง */
  if(el&&HOOK.monFx){try{HOOK.monFx(rg?'shot':'melee',m,{el,buff:buff>Date.now(),boss:isBoss(m.k)})}catch(e){}}posCue('mhit',m.x,m.y,{k:m.k,buff:buff>Date.now(),mon:m,el:el||'',rg,me:1});/* รอบ 297: อสูรธาตุก็มีเสียงกระทบตัวทุกครั้ง เดิมมีแต่เสียงธาตุ */
  if(S.hp<=0)die('เจ้าถูก'+d0.n+'สังหาร');else say(d0.n+(rg?' '+(MELTH[el]||'โจมตีระยะไกล')+' ':el?' '+(MELTM[el]||'โจมตี')+' ':' โจมตี ')+nShort(dm)+' เหลือ '+hpN())}
 const MELTH={thunder:'ปล่อยสายฟ้าใส่เจ้า',fire:'พ่นเพลิงใส่เจ้า',ice:'ยิงหอกน้ำแข็งใส่เจ้า',earth:'ซัดศิลาใส่เจ้า',poison:'พ่นพิษใส่เจ้า',wind:'ปล่อยคมลมใส่เจ้า',dark:'ปล่อยปราณมืดใส่เจ้า'};
 const MELTM={thunder:'ตะปบสายฟ้า',fire:'ฟาดเพลิง',ice:'ตบน้ำแข็ง',earth:'ทุบศิลา',poison:'ฉกพิษ',wind:'ฟันคมลม',dark:'ฟาดปราณมืด'};
 /* ทักษะบอส: คำราม (หวาดกลัว) และท่าไม้ตายที่ตั้งท่าเตือนก่อน */
 const BSK={king:{n:'พายุวายุคลั่ง',warn:'ราชาหมาป่าวายุตั้งท่า ลมพายุหมุนรอบตัวมัน ถอยออกไป 3 ก้าว',hit:'พายุวายุคลั่งฟาดโดนเจ้า',m:1.8},
  bsnake:{n:'พ่นพิษมรกต',warn:'งูมรกตราชินีชูคอพองแม่เบี้ย เตรียมพ่นพิษ ถอยออกไป 3 ก้าว',hit:'พิษมรกตโดนเจ้า ติดพิษ 5 วินาที',m:1.4,poison:1},
  pboar:{n:'พุ่งชนเขี้ยวทอง',warn:'หมูป่าเขี้ยวทองตะกุยดิน เตรียมพุ่งชน หลบออกไป 3 ก้าว',hit:'เขี้ยวทองพุ่งชนเจ้า',m:1.8},
  lion:{n:'เพลิงสวรรค์',warn:'ราชสีห์เพลิงสวรรค์สูดลมหายใจ ไฟลุกในปาก ถอยออกไป 3 ก้าว',hit:'เพลิงสวรรค์เผาเจ้า',m:1.9}};Object.keys(GV).forEach(k=>{if(GV[k].sk)BSK[k]=GV[k].sk});
 const bossFx=(k,m,o)=>{try{if(HOOK.bossFx)HOOK.bossFx(k,m,o||{})}catch(e){bugLog('เสียงบอส',e.message)}};
 function bossAbilities(m,now,d){const a=m.ai;if(a.st!=='chase')return;const B=BSK[m.k]||BSK.king;
  if(!a.roarT)a.roarT=now+ri(4000,8000);if(!a.skT)a.skT=now+ri(6000,10000);
  if(now>=a.roarT&&d<=Math.max(10,monRng(m)+1)){a.roarT=now+ri(14000,20000);MAI.roar++;bossFx('roar',m);const dur=buff>now?1500:3000;S.fear=Math.max(S.fear||0,now+dur);if(CAST.on)castCancel('หวาดกลัว');
   say(MD[m.k].n+' คำราม เจ้าหวาดกลัว '+(dur/1000)+' วินาที ใช้วิชาโจมตีไม่ได้');return}
  if(!a.tele&&now>=a.skT&&d<=Math.max(6,monRng(m)+1)){/* รอบที่ 18: บอสระยะไกลใช้ทักษะได้จากระยะโจมตีของมัน */a.skT=now+ri(9000,13000);a.tele={x:S.x,y:S.y,t:now+1200};MAI.sk++;bossFx('tele',m,{x:S.x,y:S.y});say(B.warn);return}
  if(a.tele&&now>=a.tele.t){const T=a.tele;a.tele=null;const dd=Math.hypot(S.x-T.x,S.y-T.y),z=zoneAt(S.x,S.y),sf187=dd<=2.5&&gateSafe(),hp0=!!(dd<=2.5&&z&&z.id===m.z&&playerHittable(m)&&!sf187);if(sf187)MAI.safeHit=(MAI.safeHit|0)+1;bossFx('slam',m,{x:T.x,y:T.y,hit:hp0});
   if(hp0){const dm=hard36(m,bossHit(m,B.m,buff>Date.now()?.5:1),1);if(!godOn())S.hp-=dm;medCut183();posCue('mhit',m.x,m.y,{k:m.k,buff:buff>Date.now(),mon:m,slam:1,me:1});/* รอบ 297: ท่าไม้ตายฟาดโดนเกราะปราณ ได้ยินเสียงกันไว้ได้ โดนตัวได้ยินเจ้าร้อง คนรอบตัวได้ยินเหมือนกัน *//* ถูกตีแล้วไม่ตัดเดินอัตโนมัติและไม่ตัดการรวมพลัง */
    if(B.poison)S.poison={until:now+5000,dmg:Math.max(1,bossHit(m,.08,1)),src:MD[m.k].n};
    if(S.hp<=0)die('เจ้าถูก'+MD[m.k].n+'สังหาร');else say(B.hit+' '+nShort(dm)+' เหลือ '+hpN())}
   else say('หลบ'+B.n+'พ้น')}}
 /* รีเซ็ตอสูรที่บั๊กกลับจุดเกิด (State Machine กันค้าง) */
 function resetMon(m,why){occDel(m);const c=freeCell(m,m.home)||m.home;m.x=c[0];m.y=c[1];m.hp=((isBoss(m.k)||m.sbid||m.pws)&&Number.isFinite(m.hp)&&m.hp>0&&((m.myd||0)>0||(m.shr||0)>0))?m.hp:MD[m.k].hp;m.ag=0;m.ai=newAI(m);occSet(m);MAI.resets++;bugLog('อสูร','รีเซ็ต '+MD[m.k].n+' กลับจุดเกิด เพราะ'+why,{z:m.z})}
 function sanity(m,now){const a=m.ai;if(!Number.isFinite(m.x)||!Number.isFinite(m.y)||!Number.isInteger(m.x)||!Number.isInteger(m.y)||!Number.isFinite(m.hp))return resetMon(m,'ค่าตำแหน่งหรือเลือดเสีย'),false;
  const z=zoneAt(m.x,m.y);if(!z||z.id!==m.z)return resetMon(m,'ออกนอกเขตแผนที่'),false;
  if(a.st!=='ret'&&!nearTerr(m))return resetMon(m,'ออกนอกอาณาเขตของตัวเอง'),false;
  if(a.st==='chase'&&a.chaseT&&now-a.chaseT>45000&&now-(m.at||0)>45000)return resetMon(m,'ไล่นานเกินไปโดยไม่ได้ตี'),false;
  if(a.st==='walk'&&now-Math.max(a.moved||0,a.ws||0)>12000)return resetMon(m,'เดินค้างอยู่กับที่'),false;/* นับจากก้าวล่าสุดหรือตอนเริ่มเดินรอบนี้ ตัวที่ยืนพักนานแล้วเพิ่งเริ่มเดินไม่ถูกรีเซ็ตผิด */
  if(!['idle','walk','turn','chase','ret','flee','dead'].includes(a.st))return resetMon(m,'สถานะไม่ถูกต้อง '+a.st),false;return true}
 function think(m,now){const a=m.ai,d0=MD[m.k],boss=isBoss(m.k),spd=MSPD[m.k]||500;
  if(m.stun&&now<m.stun){a.t=m.stun;return}
  if(!boss&&!m.tmp&&!m.pws&&a.st!=='chase'&&a.st!=='ret'&&a.st!=='flee'&&Array.isArray(m.home)){m.home[0]=m.x;m.home[1]=m.y}/* จุดตั้งหลักตามตัวอสูรที่เดินเตร่ (รอบที่ 13) ไล่ได้ไม่เกิน 24 ก้าวจากจุดที่เริ่มไล่แล้วถอยกลับ เกิดใหม่ใกล้ที่ตาย */
  const zp=zoneAt(S.x,S.y),same=zp&&zp.id===m.z&&S.hp>0,d=same?Math.hypot(S.x-m.x,S.y-m.y):1e9;
  /* กระต่าย: ถูกตีแล้วหนี */
  if(passiveMon(m.k)){if(m.hitT&&now-m.hitT<1500&&a.st!=='flee'){a.st='flee';a.flee=ri(3,5)}
   if(a.st==='flee'){if(a.flee>0&&same){a.flee--;stepToward(m,S.x,S.y,true);a.t=now+Math.round(spd*.6);return}a.st='idle';a.t=now+ri(2000,5000);m.ag=0;return}}
  else if(same){/* เห็นผู้เล่น: ไล่ */
   const B=boss?MAI.boss[m.z]:null,inBox=!B||inR([B[0]-2,B[1]-2,B[2]+2,B[3]+2],S.x,S.y),aggR=boss?Math.max(8,monRng(m)):(m.ag?12:(pcOn('hd')?-1:6));/* รอบ 158 ยันต์ซ่อนกลิ่นอาย */
   const can=!playerSafeFrom(m)&&playerHittable(m)&&inBox;
   if(a.st==='chase'){if(!can||d>(boss?Math.max(14,monRng(m)+6):16)||(!boss&&Math.hypot(m.x-m.home[0],m.y-m.home[1])>24)){a.st='ret';a.rs=now;a.tele=null;a.t=now+300;m.ag=boss?0:m.ag}}
   else if(can&&d<=aggR&&a.st!=='ret'){a.st='chase';a.chaseT=now;m.ag=1;a.t=now+100;if(d0.fly&&HOOK.monFx)try{HOOK.monFx('takeoff',m)}catch(e){}}}
  if(a.st==='chase'){
   if(d<=monRng(m)){if(playerHittable(m))monAttack(m,now);a.t=now+250;/* รอบ 125: บอสยิงไกลแล้วยังไล่เข้าหาผู้เล่นต่อ (ยิ่งใกล้ยิ่งแรง) ก้าวตามความเร็วปกติของมัน */if(boss&&d>2&&now-(a.bst||0)>=spd){a.bst=now;if(stepToward(m,S.x,S.y,false,true))posCue('mstep',m.x,m.y,{k:m.k,m})}}
   else{if(!stepToward(m,S.x,S.y,false,true)){a.t=now+Math.round(spd*.8)}else{a.t=now+spd;posCue('mstep',m.x,m.y,{k:m.k,m})}}
   if(boss)bossAbilities(m,now,d);return}
  if(a.st==='ret'){if(inTerr(m,m.x,m.y)&&Math.hypot(m.x-m.home[0],m.y-m.home[1])<=6){a.st='idle';a.t=now+ri(2000,5000);m.ag=0;return}
   if(!stepToward(m,m.home[0],m.home[1])){if(now-Math.max(a.moved||0,a.rs||0)>6000)return resetMon(m,'กลับถิ่นไม่ได้');a.t=now+spd}else a.t=now+Math.round(spd*1.2);return}
  if(a.st==='walk'){const lg=!!a.wp&&a.tgt===a.wp,dd=a.tgt?Math.max(Math.abs(m.x-a.tgt[0]),Math.abs(m.y-a.tgt[1])):0;
   if(!a.tgt||a.left<=0||dd<=(lg?2:0)){const arr=lg&&dd<=2;if(arr)a.wp=null;/* ถึงจุดหมายไกลแล้ว */
    a.st='idle';a.t=now+(a.wp?ri(700,3500):(arr&&Math.random()<.2)?ri(6000,14000):ri(2000,5000));return}/* จบช่วงเดิน: ยังไม่ถึงจุดหมายพักสั้นๆ แล้วเดินต่อ ถึงแล้วบางตัวพักนาน */
   a.left--;if(!stepToward(m,a.tgt[0],a.tgt[1])){if(((a.bk|0)+1)>=3){a.wp=null;a.bk=0}else a.bk=(a.bk|0)+1;a.st='turn';a.f=(a.f+4)%8;a.t=now+ri(800,2000);return}/* ข้างหน้ามีตัวอื่นหรือสุดเขต หันไปทางอื่น ติดซ้ำ 3 ครั้งทิ้งจุดหมายเดิม */
   a.bk=0;a.t=now+Math.round(spd*1.7);if(d<=20)MAI.nearSteps.push(m);return}
  decide(m,now)}
 MAI.nearSteps=[];
 /* อสูรที่ตาย: เกิดใหม่ตามเวลา ที่จุดเกิด (ถ้ามีตัวอื่นยืนอยู่ ใช้ช่องว่างใกล้ที่สุด) */
 function respawn(m,now){if(m.prx)return;/* รอบ 199: ตัวแทนอสูรร่วมไม่เกิดใหม่ ตัวจริงเกิดในเครื่องเจ้าของ */if(now-m.dead<=respMs(m))return;const zp=zoneAt(S.x,S.y);const c=freeCell(m,m.home)||(isBoss(m.k)&&Array.isArray(m.home)&&now-m.dead>respMs(m)+60000?[m.home[0],m.home[1]]:null);if(!c)return;/* รอบ 96: บอสที่หาช่องว่างเกิดไม่ได้เกิน 1 นาที ให้เกิดที่จุดเกิดเลย ไม่ค้างตายถาวร */
  m.dead=0;m.hp=MD[m.k].hp;m.ag=0;m.stun=0;m.hitT=0;m.x=c[0];m.y=c[1];m.ai=newAI(m);occSet(m);try{if(window.__SM199)window.__SM199.clr(m)}catch(e){}if(isBoss(m.k)&&zp&&zp.id===m.z)say(MD[m.k].n+' เกิดใหม่แล้ว')}
 CHK.push(()=>{const o=[],now=Date.now();try{MS.forEach(m=>{if(m&&m.dead&&isBoss(m.k)&&now-m.dead>respMs(m)+180000)o.push('บอส: '+((MD[m.k]&&MD[m.k].n)||m.k)+' ถึงเวลาเกิดแล้วแต่ยังไม่เกิด')})}catch(e){o.push('ตัวตรวจบอสเกิดทำงานพลาด: '+e.message)}return o.slice(0,5)});
 function aiTick(){const t0=performance.now(),now=Date.now(),C=MAI.cfg,fb=Math.max(10,Number(C.farBudget)||150);MAI.tick++;MAI.nearSteps=[];MAI.farDue=0;let proc=0,farN=0;
  const zp=zoneAt(S.x,S.y),g=zp?grpOf(zp.id):'';if(MAI.g!==g){MAI.g=g;MAI.gT=now}let oi=0;const os=MAI.tick%OZ9,fmx=(Number(C.farMax)||8000)*Math.max(1,Number(C.slow)||1);
  for(const m of MS){try{
   if(grpOf(m.z)!==g){if(oi++%OZ9!==os)continue}else if(m.ai&&m.ai.ft-now>fmx)m.ai.ft=now;/* รอบ 291: เพิ่งเข้าแผนที่นี้ ตัวที่นัดคิดไว้นานแบบแผนที่อื่น คิดเลย */
   if(m.dead){const k=ok2(m.x,m.y);if(MAI.occ.get(k)===m)MAI.occ.delete(k);respawn(m,now);continue}
   if(!m.ai){m.ai=newAI(m);placeFree(m);occSet(m)}
   if(grpOf(m.z)!==g||Math.abs(m.x-S.x)>70||Math.abs(m.y-S.y)>70){/* ไกลเกิน 70 ก้าวหรือต่างแผนที่: ไม่คิดทีละก้าว แต่ยังเดินเตร่แบบหยาบ (รอบที่ 13 เดิมหยุดนิ่ง) */
    if(C.roam===true&&!m.tmp&&now>=(m.ai.ft||0)&&!isBoss(m.k)){if(farN<fb){farN++;farSim(m,now)}else MAI.farDue++}continue}
   proc++;const a=m.ai;a.ft=now+4000;a.fl=now;/* ตัวใกล้ผู้เล่นเลื่อนเวลาคิดหยาบไว้ ถ้าผู้เล่นไปไกลจะเริ่มเดินเตร่แบบหยาบหลังจากนั้น 4 วินาที */if(a.seen&&now-a.seen>1500&&!m.dead){a.st='idle';a.t=now+ri(200,2000);a.tgt=null;a.tele=null;a.moved=now;a.flee=0;m.ag=0;a.seen=now;if(!sanity(m,now))continue}a.seen=now;/* ตื่นจากการหยุดคิด (ผู้เล่นไปไกลหรือต่างแผนที่ หรือแท็บถูกพัก) ล้างสถานะและตัวจับเวลาเก่า กันรีเซ็ตผิด รอบ 284: ตัวที่ไล่ค้างอยู่ไกลเขตของมัน พากลับทันที เดิมยืนพักอยู่นอกเขตได้ถึง 2 วินาที (B284-09) */
   if(now<a.t)continue;if(!sanity(m,now))continue;think(m,now)}catch(e){MAI.err++;bugLog('AI อสูร',e.message,{k:m&&m.k})}}
  MAI.proc=proc;MAI.farN=farN;MAI.last=now;
  /* เสียงเท้าอสูรเดินเล่นใกล้ตัว: ได้ยินแค่ 2 ตัวที่ใกล้ที่สุดในระยะ 12 ก้าว ทุ่งจึงมีชีวิตแต่ไม่รก */
  if(MAI.nearSteps.length){MAI.nearSteps.sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y)).slice(0,3).forEach(m=>{try{posCue('mstep',m.x,m.y,{k:m.k,m,soft:1})}catch(e){}})}
  /* พิษจากบอส */
  if(S.poison&&S.poison.until>now&&S.hp>0){if(!S.poison.nt||now>=S.poison.nt){S.poison.nt=now+1000;if(!godOn())S.hp-=S.poison.dmg;if(S.hp<=0)die('เจ้าถูกพิษของ'+S.poison.src+'สังหาร')}}else if(S.poison)delete S.poison;
  const dtm=performance.now()-t0;MAI.lat[MAI.latI]=dtm;MAI.latI=(MAI.latI+1)%100;if(dtm>MAI.latMax)MAI.latMax=dtm}/* เวลาต่อรอบของตัวคิด 100 รอบล่าสุด ให้ตัวตรวจ roamBudget */
 buildTerr();placeAll();
 setInterval(aiTick,100);
 /* ตัวตรวจเบื้องหลัง CHK ของ AI อสูร (กฎหมวด 1) */
 CHK.push(()=>{const o=[],seen=new Map();let walkers=0,stand=0;
  MS.forEach(m=>{if(m.dead)return;const k=ok2(m.x,m.y);if(seen.has(k))o.push('AI อสูร: '+m.k+' ยืนทับ '+seen.get(k).k+' ที่ '+k);else seen.set(k,m);
   if(!m.ai){/* รอบ 105: อสูรที่เพิ่งเกิด (เช่นในสุสานจูเชว่) ได้สถานะจากตัวคิดรอบถัดไปภายใน 0.1 วินาที เดิมตัวตรวจฟ้องทันทีถ้าตรวจก่อนตัวคิด ตอนนี้ฟ้องเฉพาะเมื่อยังไม่มีสถานะเกิน 20 รอบ */if(m.ai0==null)m.ai0=MAI.tick;else if(MAI.tick-m.ai0>20)o.push('AI อสูร: '+m.k+' ไม่มีสถานะ')}else if(!['idle','walk','turn','chase','ret','flee','dead'].includes(m.ai.st))o.push('AI อสูร: สถานะผิด '+m.ai.st);
   if(isBoss(m.k)){const B=MAI.boss[m.z];if(B&&!inR(B,m.x,m.y))o.push('บอส '+m.k+' ออกนอกถิ่น 15x15')}
   else if(m.ai&&m.ai.st!=='ret'&&m.ai.st!=='chase'&&!nearTerr(m))o.push('AI อสูร: '+m.k+' อยู่นอกอาณาเขตของชนิดตัวเอง');/* รอบ 284: อสูรที่ไล่ออกมาแล้วผู้เล่นย้ายไปไกล ยืนพักเลยเขต 1 ถึง 2 ช่องได้จนเดินกลับรอบถัดไป เดิมตัวตรวจไม่ยอมแม้ช่องเดียวจึงฟ้องเท็จ (B284-09) */
   if(m.ai&&m.ai.st==='walk')walkers++;else stand++});
  ['re','rw','rn','rs'].forEach(id=>{const n=MS.filter(m=>m.z===id&&m.k==='rab'&&!m.prx).length;if(n!==100)o.push('ทุ่ง '+id+' มีกระต่าย '+n+' ตัว ต้องมี 100')});
  if(MAI.err)o.push('AI อสูร: เคยผิดพลาด '+MAI.err+' ครั้ง');if(Date.now()-MAI.last>3000)o.push('AI อสูร: ตัวคิดหยุดทำงาน');
  MS.forEach(m=>{const r=MD[m.k]&&MD[m.k].rng;if(r!=null&&!(r>=1.5&&r<=((BOSSREQ[m.k]||BOSSES.includes(m.k)||MD[m.k].pwboss)?30:12)))o.push('AI อสูร: ระยะโจมตีผิดปกติ '+m.k)});
  if(S.fear&&S.fear-Date.now()>5000)o.push('หวาดกลัว: ค้างนานผิดปกติ');return o.slice(0,8)});
 /* ===== รอบที่ 13: ตัวตรวจ roamSpread (อสูรเดินเตร่จริง ไม่ค้าง จุดหมายถูกต้อง) กับ roamBudget (ตัวคิดไม่กินเครื่อง ไม่ตกค้างงาน)
    ลงทะเบียนใน CHK (ทุก 4 วินาทีวนทีละตัว), selfCheck และ Shift+F8 ผ่าน __R5DGH, watchdog ผ่าน __R5FXH ===== */
 const roamEligible=m=>!m.dead&&m.ai&&!isBoss(m.k)&&!m.tmp;
 const ROAM_DEF={roam:true,min:20,max:140,rabMax:70,duty:.55,farMin:4000,farMax:8000,farBudget:150,hop:40,slow:1};
 /* รอบ 291: เวลาที่ถือว่าค้างยืดตามคาบคิด แผนที่อื่น 4 นาที แผนที่ที่อยู่ 1 นาทีคูณค่ายืดของเครื่องช้า เพิ่งย้ายแผนที่ให้เวลา 20 วินาที */
 const roamLim=m=>away(m)?240000:60000*Math.max(1,Number(MAI.cfg.slow)||1);
 const roamStuck=(m,t)=>{const a=m.ai;return MAI.cfg.roam===true&&t-(MAI.gT||0)>20000&&!['chase','ret','flee'].includes(a.st)&&!(m.stun&&m.stun>t)&&t-(Number(a.moved)||0)>roamLim(m)};
 const wpBad=a=>!!a.wp&&!(Array.isArray(a.wp)&&a.wp.length===2&&Number.isInteger(a.wp[0])&&Number.isInteger(a.wp[1]));
 const cfgBad=()=>{const C=MAI.cfg,b=[];
  if(typeof C.roam!=='boolean')b.push('roam');
  [['min',5,60],['max',21,400],['rabMax',21,200],['duty',.05,1],['farMin',500,60000],['farMax',1000,120000],['farBudget',10,2000],['hop',2,100],['slow',1,4]].forEach(([k,lo,hi])=>{if(!(Number.isFinite(C[k])&&C[k]>=lo&&C[k]<=hi))b.push(k)});
  if(Number.isFinite(C.farMin)&&Number.isFinite(C.farMax)&&C.farMin>C.farMax)b.push('farMin>farMax');return b};
 /* roamSpread: ไม่ค้างกับที่เกิน 60 วินาที (ไม่นับตอนไล่ ถอย หนี มึนงง) จุดหมายถูกรูปและอยู่ในอาณาเขต ค่าตั้งถูกต้อง */
 const chkRoamSpread=()=>{const o=[],t=MAI.last||Date.now();let stuck=0,wb=0,wo=0;
  MS.forEach(m=>{if(!roamEligible(m))return;const a=m.ai;if(roamStuck(m,t)&&t-(Number(a.moved)||0)>2*roamLim(m))stuck++;/* รอบ 105: ตัวซ่อมปลุกอสูรที่ค้างเกิน 60 วินาทีอยู่แล้ว ตัวตรวจฟ้องเฉพาะตัวที่ค้างเกิน 120 วินาที คือตัวซ่อมช่วยไม่สำเร็จจริง เดิมฟ้องก่อนตัวซ่อมทำงาน เกิดข้อความผิดพลาดในคอนโซลระหว่างเล่นปกติ */if(wpBad(a))wb++;else if(a.wp&&!inTerr(m,a.wp[0],a.wp[1]))wo++});
  const cb=cfgBad();if(cb.length)o.push('อสูรเดินเตร่: ค่าตั้งผิดรูป '+cb.join(', '));
  if(stuck)o.push('อสูรเดินเตร่: '+stuck+' ตัวไม่ขยับเกิน 60 วินาที');
  if(wb)o.push('อสูรเดินเตร่: จุดหมายผิดรูป '+wb+' ตัว');
  if(wo)o.push('อสูรเดินเตร่: จุดหมายอยู่นอกอาณาเขต '+wo+' ตัว');
  return o};
 /* roamBudget: เวลาต่อรอบของตัวคิด (p95 ของ 100 รอบล่าสุด) ไม่เกิน 6 มิลลิวินาที และอสูรที่อยู่ไกลต้องไม่ตกค้างเกินกำหนดคิดหยาบเกิน 20 วินาทีเกิน 10% */
 const latP95=()=>{const L=MAI.lat.filter(Number.isFinite).sort((x,y)=>x-y);return L.length?L[Math.min(L.length-1,Math.floor(L.length*.95))]:0};
 const farOverdue=()=>{const t=MAI.last||Date.now(),zp=zoneAt(S.x,S.y),g=zp?grpOf(zp.id):'';let tot=0,od=0;
  MS.forEach(m=>{if(!roamEligible(m))return;if(grpOf(m.z)===g&&Math.abs(m.x-S.x)<=70&&Math.abs(m.y-S.y)<=70)return;tot++;if(t-(Number(m.ai.ft)||0)>20000)od++});return{tot,od}};
 const ROAM_T0=Date.now();/* 30 วินาทีแรกหลังเปิดเกมไม่ตัดสินงบเวลา: อสูรทุกตัวเดินหยาบครั้งแรกพร้อมกัน เสียงกำลังถอดรหัส เครื่องช้ากว่าปกติชั่วคราว */
 const latWarm=()=>MAI.lat.length>=100&&Date.now()-ROAM_T0>=30000;
 const chkRoamBudget=()=>{const o=[],p=latP95();
  if(latWarm()&&p>6)o.push('อสูรเดินเตร่: ตัวคิดใช้เวลาเกิน 6 มิลลิวินาทีต่อรอบ (p95 '+(Math.round(p*10)/10)+')');
  if(MAI.lat.some(v=>!Number.isFinite(v)))o.push('อสูรเดินเตร่: เวลาต่อรอบของตัวคิดมีค่าเสีย');
  if(!(Number.isInteger(MAI.latI)&&MAI.latI>=0&&MAI.latI<100))o.push('อสูรเดินเตร่: ตัวชี้ตำแหน่งบันทึกเวลาของตัวคิดผิด');
  const f=farOverdue();if(f.od>Math.max(20,f.tot*.1))o.push('อสูรเดินเตร่: อสูรไกลผู้เล่นตกค้างงานคิดหยาบ '+f.od+' จาก '+f.tot+' ตัว');
  return o};
 const c13r=[[chkRoamSpread,'อสูรเดินเตร่ (roamSpread)'],[chkRoamBudget,'งบเวลาอสูรเดินเตร่ (roamBudget)']].map(([f,nm])=>()=>{try{return f()}catch(e){return['ตัวตรวจ'+nm+'ทำงานพลาด: '+e.message]}});
 CHK.push(...c13r);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{c13r.forEach(f=>f().forEach(m=>is.push(m)))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const t=MAI.last||Date.now();let nw=0,ns=0,nr=0;
  /* ค่าตั้งผิดรูป: คืนเฉพาะค่าที่ผิดเป็นค่ามาตรฐาน */
  const cb=cfgBad();if(cb.length){cb.forEach(k=>{if(k in ROAM_DEF)MAI.cfg[k]=ROAM_DEF[k]});if(MAI.cfg.farMin>MAI.cfg.farMax){MAI.cfg.farMin=ROAM_DEF.farMin;MAI.cfg.farMax=ROAM_DEF.farMax}fx.push(['roamcfg','ค่าตั้งการเดินเตร่ของอสูรผิดรูป คืนค่ามาตรฐานแล้ว ('+cb.join(', ')+')'])}
  MS.forEach(m=>{if(!roamEligible(m))return;const a=m.ai;
   if(wpBad(a)||(a.wp&&!inTerr(m,a.wp[0],a.wp[1]))){a.wp=null;a.tgt=null;a.st='idle';a.t=0;nw++}
   if(roamStuck(m,t)){if((a.fix|0)>=1){HOOK.aiReset&&HOOK.aiReset(m,'ไม่ขยับเกิน 60 วินาที (ตัวซ่อม)');nr++}
    else{a.fix=(a.fix|0)+1;a.wp=null;a.tgt=null;a.st='idle';a.t=0;a.ft=0;a.acc=0;a.moved=t-roamLim(m)+15000;ns++}}/* ครั้งแรกปลุกให้เลือกทางใหม่และให้เวลา 15 วินาที ถ้ายังไม่ขยับค่อยย้ายกลับจุดตั้งหลัก */
   else if(a.fix&&t-(Number(a.moved)||0)<5000)a.fix=0});
  if(nw)fx.push(['roamwp','ล้างจุดหมายเดินเตร่ที่ผิด '+nw+' ตัวแล้ว']);
  if(ns)fx.push(['roamstuck','ปลุกอสูร '+ns+' ตัวที่ไม่ขยับเกิน 60 วินาทีให้เลือกทางเดินใหม่แล้ว']);
  if(nr)fx.push(['roamreset','ย้ายอสูร '+nr+' ตัวที่ยังไม่ขยับกลับจุดตั้งหลักแล้ว']);
  if(MAI.lat.some(v=>!Number.isFinite(v))){for(let i=0;i<MAI.lat.length;i++)if(!Number.isFinite(MAI.lat[i]))MAI.lat[i]=0;fx.push(['roamlat','เวลาต่อรอบของตัวคิดอสูรมีค่าเสีย ตั้งเป็น 0 แล้ว'])}
  if(!(Number.isInteger(MAI.latI)&&MAI.latI>=0&&MAI.latI<100)){MAI.latI=0;fx.push(['roamlati','ตัวชี้ตำแหน่งบันทึกเวลาของตัวคิดอสูรผิด ตั้งเป็น 0 แล้ว'])}
  const p=latP95();if(latWarm()&&p>6&&MAI.cfg.slow<4){MAI.cfg.slow=Math.min(4,MAI.cfg.slow*2);MAI.cfg.farBudget=Math.max(40,Math.round(MAI.cfg.farBudget*.7));MAI.lat.length=0;MAI.latI=0;fx.push(['roamslow','ตัวคิดอสูรหนักเกิน (p95 '+(Math.round(p*10)/10)+' มิลลิวินาที) ยืดคาบคิดหยาบของอสูรไกลเป็น '+MAI.cfg.slow+' เท่าแล้ว'])}
  const f=farOverdue();if(f.od>Math.max(20,f.tot*.1)){MAI.cfg.farBudget=Math.min(600,Math.round(MAI.cfg.farBudget*1.5));MS.forEach(m=>{if(roamEligible(m)&&t-(Number(m.ai.ft)||0)>20000)m.ai.ft=t+ri(0,4000)});fx.push(['roamdue','อสูรไกลผู้เล่นตกค้างงานคิดหยาบ '+f.od+' ตัว เพิ่มงบต่อรอบและจัดคิวใหม่แล้ว'])}});
 MAI.aiTick=aiTick;MAI.farSim=farSim;MAI.roamPick=roamPick;MAI.think=think;MAI.decide=decide;MAI.isBoss=isBoss;MAI.inTerr=inTerr;MAI.chkSpread=chkRoamSpread;MAI.chkBudget=chkRoamBudget;MAI.latP95=latP95;MAI.def=ROAM_DEF;
 HOOK.MAI=MAI;HOOK.aiMove=aiMove;HOOK.aiEvict=aiEvict;HOOK.aiReset=resetMon;HOOK.aiCanStand=canStand;HOOK.aiTerr=terrOf;HOOK.aiGrp=grpOf;
 window.__MAI=MAI;
}catch(e){console.error('MAI',e);try{bugLog('AI อสูร','เริ่มระบบไม่สำเร็จ '+e.message)}catch(x){}}

//#endregion [game 001430]

//#region [game 001460] รอบที่ 6 (1 พ.ย. 2569): ตัวตรวจ ตัวซ่อม และข้อความของเพดานขั้นพลังกับทัณฑ์สายฟ้า (กฎ…
/* ===== รอบที่ 6 (1 พ.ย. 2569): ตัวตรวจ ตัวซ่อม และข้อความของเพดานขั้นพลังกับทัณฑ์สายฟ้า (กฎหมวด 1 และหมวด 10) ===== */
try{
 /* ปิดเกมหนีทัณฑ์: เซฟค้างสถานะกำลังรับทัณฑ์ = ล้มเหลว (กันปิดเกมแล้วเปิดใหม่เพื่อเลี่ยงบทลงโทษ) */
 if(S.tribPend&&!TB.on){
  xpg('trex,'+S.step,()=>{S.exp=S.step>=49?Math.max(0,Math.floor((+S.exp||0)-((R[S.step]||[0,0,0,0])[3]))):Math.floor((+S.exp||0)*.2)});S.tribDay=dayKey();S.tribPend=0;S.hp=S.step>=49?1:Math.max(1,Math.round(mhp()*.1));S.qi=Math.round(mqi()*.1);
  setTimeout(()=>{try{tribSay('เจ้าออกจากเกมระหว่างรับทัณฑ์สายฟ้า ถือว่าล้มเหลว '+(S.step>=49?'แต้มฝึกฝนที่ใช้รับทัณฑ์รอบนี้หายไป เลือดเหลือ 1 ':'แต้มฝึกฝนหายไป 80 เปอร์เซ็นต์ ')+'เหลือแต้มฝึกฝน '+Math.floor(S.exp)+' วันนี้ท้าซ้ำไม่ได้ ต้องรอวันพรุ่งนี้')}catch(e){}try{save()}catch(e){}},2500)}
 /* รอบที่ 7: ออกจากเกมระหว่างช่วงเตรียมตัว 5 นาที (ก่อนเมฆดำรวมตัว) = ยกเลิกทัณฑ์เอง ไม่เสียแต้มฝึกฝน แต่ต้องรอ 30 นาทีจึงท้าใหม่ได้ */
 if(S.tribPrep&&!TB.on){const t0=+S.tribPrep||Date.now();S.tribCd=Math.max(+S.tribCd||0,t0+TR_CD);S.tribPrep=0;
  setTimeout(()=>{try{tribSay('เจ้าออกจากเกมระหว่างเตรียมรับทัณฑ์สายฟ้า ทัณฑ์ถูกยกเลิก ไม่เสียแต้มฝึกฝน แต่ต้องรอ 30 นาทีจึงจะท้าใหม่ได้')}catch(e){}try{save()}catch(e){}},3200)}
 /* ตัวตรวจเบื้องหลัง CHK (ทุก 4 วินาที) ของเพดานขั้นพลังและทัณฑ์สายฟ้า */
 CHK.push(()=>{const o=[];
  if(R.length!==60)o.push('ขั้นพลัง: ตารางขั้นไม่ครบ 60 ขั้น มี '+R.length);
  else{for(let i=1;i<R.length;i++){const a=R[i],b=R[i-1];if(!a||a.length!==4||a.some(v=>!Number.isFinite(v)||v<=0)||a[3]<b[3]||a[1]<b[1]){o.push('ขั้นพลัง: ตารางขั้นที่ '+(i+1)+' ผิดปกติ');break}}}
  if(!Number.isInteger(S.step)||S.step<0||S.step>=R.length)o.push('ขั้นพลัง: ค่าขั้นของผู้เล่นอยู่นอกตาราง');
  else if(!devAcct()&&GMV.online&&S.step>PCAP)o.push('ขั้นพลัง: ผู้เล่นทั่วไปเกินเพดาน'+realmName(PCAP));
  Object.keys(TRIB).forEach(k=>{const T=TRIB[k];if(!(T.b>=1&&T.b<=12&&T.lo>0&&T.hi<=.95&&T.lo<=T.hi&&T.r>=1&&T.r<=200&&T.gw>0&&T.ga>0))o.push('ทัณฑ์สายฟ้า: ค่าตั้งของขั้น '+k+' ผิด')});
  if(TB.on){
   if(!TB.plan||!TB.T)o.push('ทัณฑ์สายฟ้า: กำลังทำงานแต่ไม่มีแผน');
   else{if(TB.ph==='charge'&&TB.t1-Date.now()>TR_CHARGE+2000)o.push('ทัณฑ์สายฟ้า: เวลารวมพลังผิดปกติ');
    if(TB.ph==='prep'&&TB.tp-TB.t0>TR_PREP+1000)o.push('ทัณฑ์สายฟ้า: เวลาเตรียมตัวผิดปกติ');if(Date.now()-TB.t0>TR_PREP+TR_CLOUD+TB.plan.length*(TR_CHARGE+TR_GAP)+60000)o.push('ทัณฑ์สายฟ้า: ค้างนานผิดปกติ')}}
  else if(S.tribPend)o.push('ทัณฑ์สายฟ้า: มีสถานะค้างแต่ไม่ได้อยู่ในทัณฑ์');
  if(!TB.on&&S.tribPrep)o.push('ทัณฑ์สายฟ้า: มีสถานะเตรียมตัวค้างแต่ไม่ได้อยู่ในทัณฑ์');
  if(!Number.isFinite(+S.tribCd)||!Number.isFinite(+S.tribPrep))o.push('ทัณฑ์สายฟ้า: ค่าเวลารอหรือเตรียมตัวใน S ผิดรูป');
  if(typeof S.tribDay!=='string')o.push('ทัณฑ์สายฟ้า: ค่าวันล้มเหลวใน S ผิดรูป');
  if(S.hideLv&&!devAcct())o.push('ซ่อนขั้นพลัง: ผู้เล่นทั่วไปไม่ควรซ่อนขั้นพลัง');
  return o});
 /* ตัวซ่อมของ watchdog (ทุก 3 วินาที) ผ่านทะเบียน __R5FXH ไม่ห่อฟังก์ชันซ้อน */
 {let capN=0;
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
   if(typeof S.tribDay!=='string'){S.tribDay='';fx.push(['tribday','วันล้มเหลวทัณฑ์ในเซฟผิดรูป ตั้งใหม่แล้ว'])}
   if(!Number.isFinite(+S.tribPend)){S.tribPend=0;fx.push(['tribpend','สถานะทัณฑ์ค้างผิดรูป ล้างให้แล้ว'])}
   else if(S.tribPend&&!TB.on){S.tribPend=0;fx.push(['tribpend2','สถานะทัณฑ์ค้างทั้งที่ไม่ได้อยู่ในทัณฑ์ ล้างให้แล้ว'])}
   if(!Number.isFinite(+S.tribCd)){S.tribCd=0;fx.push(['tribcd','เวลารอทัณฑ์ในเซฟผิดรูป ล้างให้แล้ว'])}
   if(!Number.isFinite(+S.tribPrep)){S.tribPrep=0;fx.push(['tribprep','เวลาเตรียมทัณฑ์ในเซฟผิดรูป ล้างให้แล้ว'])}
   else if(S.tribPrep&&!TB.on){S.tribPrep=0;fx.push(['tribprep2','สถานะเตรียมทัณฑ์ค้างทั้งที่ไม่ได้อยู่ในทัณฑ์ ล้างให้แล้ว'])}
   if(TB.on&&(!TB.plan||!TB.T)){TB.on=0;TB.ph='';fx.push(['tribplan','ทัณฑ์สายฟ้าไม่มีแผน ยกเลิกให้แล้ว ไม่เสียอะไร'])}
   if(S.hideLv&&!devAcct()){S.hideLv=false;fx.push(['hidelv','ซ่อนขั้นพลังใช้ได้เฉพาะผู้พัฒนา ปิดให้แล้ว'])}
   /* เพดานขั้นพลัง: ต้องเห็นว่าไม่ใช่ผู้พัฒนาติดต่อกัน 3 รอบ (ราว 9 วินาที) และออนไลน์อยู่ จึงลดลงมาเพดาน กันซ่อมผิดตอนเชื่อมต่อสะดุด */
   if(GMV.online&&!devAcct()&&Number.isInteger(S.step)&&S.step>PCAP){if(++capN>=3){capN=0;xpg('cap',()=>{S.step=PCAP;S.exp=0});S.hp=Math.min(S.hp,mhp());S.qi=Math.min(S.qi,mqi());lastStep=S.step;fx.push(['stepcap','ขั้นพลังเกินเพดานของผู้เล่นทั่วไป ปรับลงเป็น'+realmName(PCAP)+'แล้ว'])}}else capN=0});}
 /* ตัวตรวจข้อมูลตอนเริ่มเกมและ Shift+F8 ผ่านทะเบียน __R5DGH */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{
  if(R.length!==60)is.push('ขั้นพลัง: ตารางขั้นไม่ครบ 60 ขั้น');
  if(realmName(0)!=='หลอมรวมลมปราณ ขั้น 1'||realmName(9)!=='หลอมรวมลมปราณ ขั้นสูงสุด'||realmName(10)!=='สร้างรากฐาน ขั้น 1'||realmName(19)!=='สร้างรากฐาน ขั้นสูงสุด'||realmName(20)!=='แก่นทองคำ ขั้น 1'||realmName(39)!=='วิญญาณแรกเริ่ม ขั้นสูงสุด'||realmName(49)!=='เทพแปลงกาย ขั้นสูงสุด')is.push('ชื่อขั้นพลังไม่ตรงตาราง');
  if(PCAP!==59)is.push('เพดานขั้นพลังผู้เล่นทั่วไปไม่ใช่ขั้นที่ 60');
  [19,29,39].forEach(k=>{const T=TRIB[k];if(!T){is.push('ทัณฑ์สายฟ้า: ไม่มีข้อมูลของขั้น '+k);return}
   const p=tribPlan(T,()=>.5);
   if(p.length!==T.b||p.some(v=>!(v>0&&v<=.95))||p[p.length-1]<Math.max.apply(null,p.slice(0,-1).concat([0]))||new Set(p).size!==p.length)is.push('ทัณฑ์สายฟ้า: แผนสายฟ้าของขั้น '+k+' ผิด (ต้องแรงไม่เท่ากัน และสายท้ายแรงสุด)')});
  if(TR_CHARGE!==0)is.push('ทัณฑ์สายฟ้า: รอบ 161 สายฟ้าต้องไม่มีเวลารวมพลัง');
  if(TR_PREP!==300000)is.push('ทัณฑ์สายฟ้า: เวลาเตรียมตัวก่อนทัณฑ์ไม่ใช่ 5 นาที');
  if(TRIB[19].r!==29||!(TRIB[29].r>TRIB[19].r)||!(TRIB[39].r>TRIB[29].r))is.push('ทัณฑ์สายฟ้า: รัศมีทัณฑ์ต้องแก่นทองคำ 29 ก้าว และกว้างขึ้นตามขั้น');
  if(!(TRIB[19].gw<TRIB[29].gw&&TRIB[29].gw<TRIB[39].gw&&TRIB[19].ga<TRIB[29].ga&&TRIB[29].ga<TRIB[39].ga))is.push('ทัณฑ์สายฟ้า: เกณฑ์อาวุธและเกราะต้องสูงขึ้นตามขั้นทัณฑ์');
  {const OLD={19:[.20,.42],29:[.14,.45],39:[.12,.50]};Object.keys(OLD).forEach(k=>{const T=TRIB[k];if(T&&!(T.lo>=OLD[k][0]*1.5-.001&&T.hi>=OLD[k][1]*1.5-.001))is.push('ทัณฑ์สายฟ้า: ขั้น '+k+' ต้องแรงกว่าของรอบที่ 6 อย่างน้อย 1.5 เท่า')})}
  if(R.length===50)[[19,20],[29,30],[39,40]].forEach(([a,b])=>{const u=R[a],v=R[b];if(!(v[0]>=u[0]*5&&v[1]>=u[1]*5&&v[2]>=u[2]*5&&v[3]>=u[3]*10))is.push('ขั้นพลัง: ขั้นใหญ่ที่ '+(b/10+1)+' ต้องแรงกว่าขั้นใหญ่ก่อนหน้าอย่างน้อย 5 เท่า และใช้แต้มฝึกฝนอย่างน้อย 10 เท่า')});
  if(JSON.stringify(REACH_BIG)!==JSON.stringify([[40,45,3],[30,33,2.2],[20,24,1.6]]))is.push('ระยะโจมตี: ระยะของขั้นใหญ่แก่นทองคำขึ้นไปไม่ตรงคำสั่ง (24 33 45 ก้าว)');
  if(typeof A.brk!=='function'||typeof tribAsk!=='function')is.push('ทัณฑ์สายฟ้า: ฟังก์ชันหาย');
  if(!DIEH.length)is.push('ทัณฑ์สายฟ้า: ตะขอตายระหว่างทัณฑ์หาย');
  if(!Array.isArray(GMREG)||GMREG.length<4)is.push('เมนูผู้พัฒนา: รายการจากระบบออนไลน์ลงทะเบียนไม่ครบ');
  if(typeof A.svclear!=='function'||KEYS['S+F9']!=='svclear')is.push('คำสั่งเซิร์ฟเวอร์: ปุ่มล้างของตกพื้นไม่ได้ผูก')});
 /* ข้อความสำหรับผู้เล่น (ไม่มีเรื่องของผู้พัฒนา) */
 TIPS.push('ทะลวงขั้นด้วยปุ่ม B ที่ขั้นสร้างรากฐานสูงสุดและขั้นแก่นทองคำสูงสุด ต้องผ่านทัณฑ์สายฟ้า เตรียมเลือดเต็ม เกราะดี โอสถฟื้นเลือด และวิชาโล่ปราณให้พร้อมก่อนกด');
 NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-01',c:[C_SKILL],h:'ขั้นแก่นทองคำ วิญญาณแรกเริ่ม และทัณฑ์สายฟ้าสวรรค์',t:'เปิดขั้นฝึกตนเพิ่มจนถึงวิญญาณแรกเริ่ม ทะลวงเข้าแก่นทองคำและวิญญาณแรกเริ่มต้องผ่านทัณฑ์สายฟ้า แต่ละสายรวมพลัง 10 วินาทีแล้วฟาด แรงไม่เท่ากัน',x:[
  'ขั้นฝึกตนเพิ่มเป็น หลอมรวมลมปราณ สร้างรากฐาน แก่นทองคำ และวิญญาณแรกเริ่ม ขั้นละ 10 ขั้น ผู้เล่นฝึกได้สูงสุดวิญญาณแรกเริ่ม ขั้นสูงสุด',
  'ที่สร้างรากฐานขั้นสูงสุด กด B เมื่อแต้มพอ จะเจอทัณฑ์หลอมแก่นทองคำ 4 สาย ที่แก่นทองคำขั้นสูงสุดเจอทัณฑ์กำเนิดวิญญาณแรกเริ่ม 7 สาย',
  'เมฆดำก่อตัว 6 วินาที แล้วสายฟ้าแต่ละสายรวมพลัง 10 วินาทีจึงฟาด แต่ละสายแรงไม่เท่ากัน สายท้ายแรงที่สุด ระบบแจ้งความแรงและบอกก่อนฟาด 3 วินาที',
  'วิธีรอด คือ เลือดเต็ม ใส่เกราะที่ดีที่สุด พกโอสถฟื้นเลือดหลายเม็ดแล้วกินระหว่างพักระหว่างสาย และเปิดวิชาโล่ปราณก่อนสายฟ้าฟาด ลดความเสียหายลงครึ่งหนึ่ง',
  'ระหว่างทัณฑ์ขยับหนีไม่ได้ นั่งสมาธิไม่ได้ ใช้ยันต์หนีไม่ได้ ต้องอยู่ห่างอสูร 15 ก้าว และยืนกลางแจ้งบนพื้น',
  'ถ้าล้มเหลว แต้มฝึกฝนหาย 80 เปอร์เซ็นต์ และท้าทัณฑ์ซ้ำในวันเดียวกันไม่ได้ ต้องรอวันพรุ่งนี้ ถ้าปิดเกมหนีทัณฑ์ถือว่าล้มเหลวเช่นกัน',
  'ผ่านครบทุกสาย แต้มฝึกฝนหักเท่าที่ใช้ทะลวงตามปกติ เลือดและลมปราณเต็ม']});
 TIPS.push('ก่อนทัณฑ์สายฟ้าลงมี เวลาเตรียมตัว 5 นาที ระหว่างนั้นทั่วเกมได้ประกาศว่าใครรับทัณฑ์ที่ไหน ถ้าได้ยินประกาศให้ออกห่างจากผู้รับทัณฑ์เกินรัศมี แก่นทองคำ 29 ก้าว วิญญาณแรกเริ่ม 59 ก้าว เทพแปลงกาย 99 ก้าว ไม่งั้นโดนสายฟ้าลูกหลง');
 TIPS.push('ระหว่างสายฟ้ารวมพลัง ใช้วิชาโจมตีสู้สายฟ้าลดความแรงได้ แต่อาวุธและเกราะที่ต่ำกว่าเกณฑ์ของทัณฑ์จะแตกสลาย');
 TIPS.push('ตั้งแต่ขั้นแก่นทองคำขึ้นไป บินได้เองด้วยพลังของตนเอง ไม่ต้องใช้กระบี่ กด X ขึ้นหรือลง และระยะโจมตีไกลขึ้น 24 ก้าว 33 ก้าว 45 ก้าวตามขั้น');
 NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-01',c:[C_SKILL],h:'ขั้นใหญ่แข็งแกร่งขึ้นหลายเท่า ทัณฑ์สายฟ้ารัศมีกว้าง และบินเองได้',t:'ขั้นแก่นทองคำ วิญญาณแรกเริ่ม และเทพแปลงกาย แข็งแกร่งกว่าขั้นก่อนหน้าหลายเท่าตัว ทัณฑ์สายฟ้ามีเวลาเตรียมตัว 5 นาที ประกาศทั่วเกม รัศมีกว้าง และแรงขึ้นมาก',x:[
  'ขั้นใหญ่ตั้งแต่แก่นทองคำขึ้นไป ค่าโจมตี เลือด และลมปราณ แข็งแกร่งกว่าขั้นใหญ่ก่อนหน้า 8 เท่า และแต้มฝึกฝนที่ต้องใช้มากกว่า 10 เท่า ผู้ฝึกตนระดับนี้เป็นผู้อาวุโสของแวดวง',
  'ทัณฑ์สายฟ้าแรงขึ้นกว่าเดิมอย่างน้อยครึ่งหนึ่ง ก่อนเริ่มมีเวลาเตรียมตัว 5 นาที ระหว่างนั้นทั่วเกมได้รับประกาศว่าใครรับทัณฑ์ที่ไหน พิกัดอะไร และไม่สามารถรับทัณฑ์ในเขตปลอดภัยได้',
  'รัศมีทัณฑ์ แก่นทองคำ 29 ก้าว วิญญาณแรกเริ่ม 59 ก้าว เทพแปลงกาย 99 ก้าว ในรัศมีนี้ฟ้ามืด และทุกคนที่ไม่ได้อยู่ในเขตปลอดภัยโดนสายฟ้าลูกหลง ผู้ที่อ่อนกว่าอาจร่างระเบิดตาย อสูรทั่วไปในรัศมีตายหมด บอสเสียเลือดแต่ไม่ตาย',
  'ยิ่งมีคนมาอยู่มุงในรัศมี ทัณฑ์ยิ่งแรงขึ้น คนละ 10 เปอร์เซ็นต์ สูงสุด 60 เปอร์เซ็นต์',
  'ระหว่างสายฟ้ารวมพลัง ใช้วิชาโจมตีสู้สายฟ้าลดความแรงของสายนั้นได้ แต่อาวุธที่โจมตีต่ำกว่าเกณฑ์จะแตกสลาย และเกราะที่ป้องกันต่ำกว่าเกณฑ์จะแตกหลังรับสายแรก เกณฑ์อาวุธและเกราะบอกในหน้าถามยืนยันก่อนรับทัณฑ์',
  'ช่วงเตรียมตัวขยับออกจากจุดไม่ได้ ใช้ยันต์หนีหรือวาร์ปไม่ได้ แต่กินโอสถ เปลี่ยนเกราะ จัดวิชา นั่งสมาธิได้ กด B เพื่อยกเลิก ยกเลิกหรือออกจากเกมช่วงเตรียมตัวไม่เสียแต้ม แต่ต้องรอ 30 นาทีจึงท้าใหม่ได้',
  'ตั้งแต่ขั้นแก่นทองคำขึ้นไป บินได้เองด้วยพลังของตน ไม่ต้องเรียนวิชาขี่กระบี่ กด X เหมือนเดิม ขณะบินยังโจมตีไม่ได้',
  'ระยะโจมตีไกลขึ้น แก่นทองคำ 24 ก้าว วิญญาณแรกเริ่ม 33 ก้าว เทพแปลงกาย 45 ก้าว และวิชาโจมตีไกลขึ้นกับรัศมีโจมตีกลุ่มกว้างขึ้นตามขั้น']});
}catch(e){console.error('R6TRIB',e);try{bugLog('รอบที่ 6','ตัวตรวจทัณฑ์สายฟ้าเริ่มไม่สำเร็จ '+e.message)}catch(x){}}

//#endregion [game 001460]

//#region [game 001570] รอบที่ 18 (10 พ.ย. 2569): อสูรทุกชนิดทุกระดับขั้นเก่งขึ้นอีก 1 เท่าตัว (MPOW = 2) ผู…
/* ===== รอบที่ 18 (10 พ.ย. 2569): อสูรทุกชนิดทุกระดับขั้นเก่งขึ้นอีก 1 เท่าตัว (MPOW = 2) =====
   ผู้เล่นใส่อาวุธเต็มที่แล้วฆ่าอสูรเร็วเกินไป จึงคูณเลือดและพลังโจมตีของอสูรทุกตัว (รวมบอสและอสูรขั้นใหม่) ด้วย 2 ค่าป้องกันคงเดิม (ถ้าคูณค่าป้องกันด้วย อสูรจะทนกว่า 2 เท่ามาก)
   ทำครั้งเดียวตอนโหลดเกม หลังตารางอสูรทุกชุดถูกสร้างครบแล้ว อสูรที่เกิดอยู่แล้วปรับเลือดตามสัดส่วน ตัวตรวจค่าบอสและสมดุลแผนที่หารค่านี้ออกก่อนเทียบ (window.__MPOW) */
try{if(!window.__MPOW){const MPOW=2;
 Object.keys(MD).forEach(k=>{const d=MD[k];if(!d)return;if(Number.isFinite(d.hp)&&d.hp>0)d.hp=Math.round(d.hp*MPOW);if(Number.isFinite(d.atk)&&d.atk>0)d.atk=Math.round(d.atk*MPOW)});
 MS.forEach(m=>{if(m&&!m.dead&&Number.isFinite(m.hp)&&m.hp>0)m.hp=Math.min(MD[m.k]?MD[m.k].hp:m.hp*MPOW,Math.round(m.hp*MPOW))});
 window.__MPOW=MPOW;
 CHK.push(()=>{const o=[];if(window.__MPOW!==2)o.push('ความเก่งอสูร: ตัวคูณ MPOW ไม่ใช่ 2');Object.keys(MD).forEach(k=>{const d=MD[k];if(!d||!(d.hp>0)||!(d.atk>=0)||!Number.isFinite(d.hp))o.push('ความเก่งอสูร: ค่า '+k+' ผิดปกติ')});
  ['nleo','nwolf','nking','nphx','ndrag','dbear','dsnake','dsnq','dphx','ddrag'].forEach(k=>{if(!MD[k])o.push('อสูรขั้นใหม่: ไม่พบ '+k)});
  ['n1','n2','n3','d1','d2','d3'].forEach(id=>{if(!Z.some(z=>z.id===id))o.push('แผนที่ขั้นใหม่: ไม่พบโซน '+id)});return o});
 try{TIPS.push('แผนที่วิญญาณแรกเริ่ม 3 แห่ง (ขั้น 31 ขึ้นไป) และเทพแปลงกาย 3 แห่ง (ขั้น 41 ขึ้นไป) อยู่ถัดจากแผนที่แก่นทองคำไปทางตะวันออก ใช้วงเวทย์วาร์ปไปได้','บอสทุกตัวและอสูรธาตุโจมตีได้จากที่ไกล ฟังเสียงพลังธาตุที่พุ่งมาแล้วรีบหลบหรือเข้าประชิด')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-10',c:[C_SYS,C_MAP],h:'แก้บั๊กส่งของหาย อสูรเก่งขึ้นเท่าตัว และเปิดแผนที่วิญญาณแรกเริ่มกับเทพแปลงกาย',t:'ส่งของให้ผู้เล่นอื่นไม่หายอีกแล้ว อสูรทุกตัวเก่งขึ้นเท่าตัว บอสและอสูรธาตุโจมตีได้ไกลพร้อมเสียงพลังธาตุ อสูรบินมีเสียงบิน และมีแผนที่ใหม่ 6 แห่งสำหรับขั้น 31 ถึง 50',x:[
  'ส่งของ (Shift Enter): ของจะถูกฝากไว้ในกล่องรอส่งจนกว่าผู้รับยืนยันว่าได้รับแล้ว ถ้าผู้รับไม่ตอบรับภายในราว 90 วินาที ระบบคืนของเข้ากระเป๋าให้เอง ปิดเกมกลางทางของก็ไม่หาย',
  'อสูรทุกชนิดทุกระดับขั้นเลือดและพลังโจมตีเพิ่มขึ้นเท่าตัว ต้องใช้อาวุธและวิชาเต็มที่และรวมตี้มากขึ้น',
  'บอสทุกตัวและอสูรธาตุ เช่น เสือดาวสายฟ้า วิหคเพลิง งูพิษ โจมตีได้จากระยะไกล ได้ยินเสียงพลังธาตุพุ่งออกจากตัวมันแล้วกระทบตัวเจ้า เหมือนตอนโดนผู้เล่นใช้วิชาใส่',
  'อสูรบิน (วิหคและมังกร) ไม่มีเสียงเท้า ได้ยินเสียงกระพือปีกและเสียงลมผ่านเหมือนตอนผู้เล่นขี่กระบี่เหาะ และบินข้ามน้ำได้',
  'แผนที่วิญญาณแรกเริ่ม: ทุ่งอสนีวิญญาณม่วง หุบเขาวายุทารกวิญญาณ (บอสราชาหมาป่าวายุทารกวิญญาณ) ฟ้าเพลิงทารกวิญญาณ (บอสมังกรเพลิงทารกวิญญาณ)',
  'แผนที่เทพแปลงกาย: ทะเลน้ำแข็งเทพแปลงกาย บึงพิษเก้าเศียรเทพแปลงกาย (บอสพญางูเก้าเศียร) นภาอสนีมังกรเทพ (บอสมังกรอสนีเทพแปลงกาย)']})}catch(e){}
}}catch(e){console.error('R18 ความเก่งอสูร',e);try{bugLog('รอบที่ 18','คูณความเก่งอสูรไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001570]

//#region [game 001620] palN palB palTxt
function palN(){try{return S&&S.step>=40?Math.max(0,Math.min(9,Math.floor(Number(S.pal)||0))):0}catch(e){return 0}}
function palB(r){return 1+r*palN()}
function palTxt(){const p=palN();return p?' มีตำหนักเทพ '+p+' หลังลอยอยู่เบื้องหลัง พลังโจมตีเพิ่ม '+p*8+'% ป้องกันเพิ่ม '+p*5+'%':''}

//#endregion [game 001620]

//#region [game 001690] รอบที่ 29 (11 พ.ย. 2569): คนรอบตัวรู้ว่าใครโยนตำหนักเทพกี่หลัง วิชาใหม่ 3 วิชา ผู้ติ…

/* ===== รอบที่ 29 (11 พ.ย. 2569): คนรอบตัวรู้ว่าใครโยนตำหนักเทพกี่หลัง วิชาใหม่ 3 วิชา ผู้ติดตามไปซื้อของ เสียงการกระทำซ้ำได้ยินครบ ===== */
try{(()=>{const AU=window.__AUDIO;
 try{if(AU&&AU.PLA&&AU.ACTREG)for(let p=1;p<=9;p++){const c='pal'+p;AU.PLA[c]=[['swell',.5,0],['gong',.6,.25],['thud_b',.7,.45]];if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}}catch(e){}
 const lastS={};window.__ACTSAY=(cd,v)=>{const m=/^pal([1-9])$/.exec(cd);if(!m||!v)return;const z=zoneAt(S.x,S.y),zv=zoneAt(v.x,v.y);if(!z||!zv||z.id!==zv.id||Math.hypot(v.x-S.x,v.y-S.y)>40)return;const nm=String(v.n||'ผู้ฝึกตน').replace(/[^฀-๿a-zA-Z0-9 ]/g,'').slice(0,20)||'ผู้ฝึกตน',now=Date.now();if(now-(lastS[nm]||0)<1500)return;lastS[nm]=now;
  say(nm+' โยนตำหนักเทพ '+m[1]+' หลังลงมาทับศัตรู '+rel(v.x-S.x,v.y-S.y))};
 CHK.push(()=>{const o=[];['palm28','goldray28','soulsw28'].forEach(id=>{if(!SK[id]||!SKT[id]||!SKD[id])o.push('วิชารอบ 29: '+id+' ข้อมูลไม่ครบ');else if(!Object.keys(TEACH9).some(k=>TEACH9[k].includes(id)))o.push('วิชารอบ 29: '+id+' ไม่มีครูสอน')});return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'วิชาใหม่ 3 วิชา เห็นคนอื่นโยนตำหนักเทพ ผู้ติดตามไปซื้อของ และเสียงซ้ำได้ยินครบ',t:'เพิ่มวิชา แก้เสียงการกระทำซ้ำ',x:[
  'วิชาใหม่: ฝ่ามือปราณทะลวงศิลา (ขั้น 10 ของหลอมรวมลมปราณ) เรียนที่ครูฝึกวิชาต่อสู้เดี่ยวในหมู่บ้าน ลำแสงแก่นทองทะลวงฟ้า เรียนที่ครูวิชาเดี่ยวระดับแก่นทองคำในเมืองหลวง กระบี่ทารกวิญญาณพันเงา เรียนที่ครูวิชากลุ่มระดับวิญญาณแรกเริ่มในเมืองหลวง',
  'ตำหนักเทพ: ไปหาผู้เฒ่าเฝ้าตำหนักเทพ ท่านเสวียน ทางเหนือของเมืองหลวง กด M ในเมืองหลวงแล้วเลือกชื่อท่าน เมื่อมีคนโยนตำหนักเทพ คนรอบตัวได้ยินเสียงและเกมบอกว่าใครโยนกี่หลัง',
  'ผู้ติดตามสำนัก: สั่งไปซื้อโอสถที่ร้านในหมู่บ้านหรือเมืองหลวงได้ เขาเดินไปร้าน จ่ายจากหินวิญญาณของเจ้า ของเข้ากระเป๋าเจ้า แล้วเดินกลับมา',
  'เดินทางไกลด้วยเรือเหาะ: ใช้เวลาตามระยะทางจริงเทียบกับการเดิน เดินเอง 6 ส่วน เรือระดับต่ำ 4 ส่วน ระดับกลาง 3 ส่วน ระดับสูง 2 ส่วน ระดับสูงสุด 1 ส่วน (สั้นสุด 8 วินาที นานสุด 6 นาที) เมนูบอกเวลาของแต่ละปลายทาง เรือหายจากจุดจอดให้คนอื่นเห็นว่าออกไปแล้ว และบอกเวลาที่เหลือเป็นระยะ',
  'แก้บั๊กเสียง: คนอื่นทำการกระทำเดิมหลายครั้งติดกัน เดิมได้ยินครั้งเดียว ตอนนี้ได้ยินครบทุกครั้ง']})}catch(e){}
})()}catch(e){console.error('R29',e);try{bugLog('รอบที่ 29','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001690]

//#region [game 001720] try{(()=>{CHK.push(()=>{const o=[];if(typeof bsStep!=='funct
try{(()=>{CHK.push(()=>{const o=[];if(typeof bsStep!=='function')o.push('บอสออนไลน์: ไม่พบตัวซิงก์เลือดบอส');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'แก้บั๊กบอสออนไลน์ เลือดเด้งคืน บอสไม่ตาย และอีกคนมองไม่เห็นบอส',t:'สู้บอสด้วยกันแล้วเห็นบอสตัวเดียวกัน ตายพร้อมกัน',x:[
  'แก้บั๊ก: ตีบอสแล้วเลือดลดแต่เด้งคืนมา เพราะความเสียหายของคนที่ออกไปหรือหมดเวลา ถูกคืนกลับเป็นเลือดบอส ตอนนี้เลือดที่ถูกตีไปแล้วไม่คืน',
  'แก้บั๊ก: บอสที่ไล่ตามนานแล้วกลับจุดเกิด เดิมเลือดเต็มใหม่ ตอนนี้กลับจุดเกิดแต่เลือดเท่าเดิม',
  'แก้บั๊ก: เลือดบอสค้างที่ 1 ไม่ตายสักที ตอนนี้ใครล้มบอสได้ ทุกคนที่อยู่ใกล้เห็นบอสตายพร้อมกัน คนที่ตีไปแล้วอย่างน้อย 2 เปอร์เซ็นต์ได้รางวัล',
  'แก้บั๊ก: มีคนกำลังสู้บอสอยู่ แต่อีกคนเดินเข้าไปใกล้แล้วไม่เห็นบอส เพราะบอสในเครื่องนั้นยังรอเกิดใหม่ ตอนนี้บอสปรากฏให้เห็นทันทีพร้อมเลือดที่ถูกตีไปแล้ว เข้าช่วยกันได้','ตำแหน่งบอสตรงกันทุกเครื่อง: บอสอยู่ติดตัวคนที่กำลังสู้กับมัน เดินเข้าไปช่วยเจอบอสที่เดียวกัน']})}catch(e){}
})()}catch(e){console.error('R33',e)}

//#endregion [game 001720]

//#region [game 001790] รอบที่ 46
try{(()=>{/* ===== รอบที่ 46 ===== */
 const snd=(k,g,at)=>{try{return snd18(k,g,at)}catch(e){return false}};
 /* ---------- พลังรบ ---------- */
 const myPw=()=>{try{return Math.max(0,POW123(atk(),defn(),mhp0(),mqi(),S.step))}catch(e){return 0}};window.__MYPW=myPw;/* รอบ 135: ใช้สูตรเดียวกับปุ่ม L และ C (POW123) เดิม โจมตี+ป้องกันx3+เลือด/20 อันดับ F6 จึงต่ำกว่าที่ L และ C บอก */
 {const op=window.__PEX;window.__PEX=pl=>{try{if(op)op(pl)}catch(e){}pl.pw=myPw();try{const t=typeof window.__PTYID==='function'?String(window.__PTYID()||''):'';if(t)pl.tm=t.slice(0,40)}catch(e){}}}
 A.rank=async function(){say('กำลังดูอันดับพลังรบ');try{const V=HOOK.vc(),M=V.MP;if(!M||!M.rt||!M.ready)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ ดูอันดับไม่ได้');const n0=V.srvNow(),u=M.auth.currentUser?M.auth.currentUser.uid:'',F={};
   const snap=await M.rt.get(M.rt.ref(M.rdb,'presence'));snap.forEach(cs=>{cs.forEach(us=>{const v=us.val();if(!v||typeof v.t!=='number'||v.t<n0-120000)return;const o=F[us.key];if(o&&o.t>=v.t)return;F[us.key]={n:String(v.n||'ผู้ฝึกตน').slice(0,20),lv:typeof v.lv==='number'?v.lv:-1,pw:typeof v.pw==='number'?v.pw:0,t:v.t}})});
   if(u)F[u]={n:String(S.pname||'ผู้ฝึกตน').slice(0,20),lv:S.step|0,pw:myPw(),t:n0};
   const L=Object.keys(F).map(k=>Object.assign({u:k},F[k])).sort((a,b)=>b.pw-a.pw),mi=L.findIndex(o=>o.u===u);
   menu('อันดับพลังรวม '+L.length+' คน เจ้าอันดับ '+(mi+1)+' พลังรวม '+myPw().toLocaleString('en-US'),L.slice(0,30).map((o,i)=>({t:'อันดับ '+(i+1)+' '+o.n+(o.u===u?' (เจ้า)':'')+' ขั้น'+(o.lv>=0?realmName(o.lv):'ไม่เปิดเผย')+' พลังรวม '+(o.pw?o.pw.toLocaleString('en-US'):'ยังไม่ทราบ (ใช้เกมรุ่นเก่า)')})),{ent:x=>say(x.t)});snd('pageturn',.6)}
  catch(e){say('ดูอันดับไม่สำเร็จ ลองใหม่อีกครั้ง')}};
 /* รายการอันดับพลังรบรวมอยู่ในเมนู F6 ต้นฉบับแล้ว (รอบ 106 ยุบตัวห่อเดิม) */
 /* ---------- ออโต้ใช้ทักษะทุกช่องอย่างเป็นระบบ ----------
    ลำดับ: ขับพิษ > เลือดต่ำกว่า 45% ใช้วิชารักษา > ปราณต่ำกว่า 25% ดูดปราณ > มีอสูรใกล้และเกราะปราณหมด ใช้เกราะ > วิชาโจมตีที่แรงที่สุดที่พร้อมและถึงเป้า (บอสใช้วิชารวมพลังได้ อสูรเลือดน้อยใช้วิชาเร็ว) */
 const ready=(id,k,now)=>!(cd[id]&&now<cd[id])&&S.qi>=qiCost(k);
 window.__AUTO2=function(){if(S.auto2===0)return false;const now=Date.now();if(CAST.on)return true;const L=[];S.slots.forEach((id,i)=>{const k=id&&SK[id];if(k&&!k.passive)L.push({i,id,k})});if(!L.length)return false;
  const z=zoneAt(S.x,S.y),hpf=S.hp/mhp(),qf=S.qi/mqi(),use=o=>{const r=useSlot(o.i,1);if(r)lastSlot=o.i;return !!r};
  for(const o of L){if(o.k.sp==='cleanse'&&(S.poison||S.fear>now)&&ready(o.id,o.k,now)&&use(o))return true}
  if(hpf<.45){for(const o of L.filter(o=>o.k.heal||o.k.sp==='regen').sort((a,b)=>(b.k.heal||b.k.v||0)-(a.k.heal||a.k.v||0)))if(ready(o.id,o.k,now)&&use(o))return true}
  if(qf<.25){for(const o of L.filter(o=>o.k.sp==='qifill'))if(ready(o.id,o.k,now)&&use(o))return true}
  const near=nearest(6);if(near&&!(buff>now)){for(const o of L.filter(o=>o.k.buff))if(ready(o.id,o.k,now)&&use(o))return true}
  const atks=L.filter(o=>!o.k.heal&&!o.k.buff&&!o.k.sp);if(!atks.length)return false;
  const maxR=Math.max.apply(null,atks.map(o=>effRng(o.k)||1));if(!target||target.dead||!z||target.z!==z.id||dist(S,target)>maxR){target=nearest(maxR);if(!target){if(!warned){say('ออโต้รอเป้าหมายในระยะ '+maxR+' ก้าว');warned=1}return true}}
  const d=dist(S,target),boss=BOSSES.includes(target.k),low=target.hp<MD[target.k].hp*.15;
  const C=atks.filter(o=>effRng(o.k)>=d&&ready(o.id,o.k,now)&&!(o.k.ct>0&&!boss&&low)).sort((a,b)=>((Number(b.k.m)||1)*(b.k.aoe?1.2:1))-((Number(a.k.m)||1)*(a.k.aoe?1.2:1)));
  if(C.length){if(use(C[0]))return true}
  if(!atks.some(o=>ready(o.id,o.k,now))&&S.qi<Math.min.apply(null,atks.map(o=>qiCost(o.k)))&&!warned){say('ออโต้หยุดชั่วคราว ลมปราณไม่พอ กด Z นั่งสมาธิ');warned=1}
  return true};
 {const oa=A.auto;A.auto=function(){if(!auto&&lastSlot<0){const i=S.slots.findIndex(id=>id&&SK[id]&&!SK[id].passive);if(i>=0)lastSlot=i}const r=oa.apply(this,arguments);if(auto&&S.auto2!==0)say('ออโต้ใช้ทักษะทุกช่องและรักษาตัวให้เอง',1);return r}}
 /* ---------- สิทธิ์แขกบนเรือ ---------- */
 const GP=[['drive',1,'ขับเรือ'],['rest',2,'ห้องพักผ่อน'],['med',4,'ห้องสมาธิและค่ายกลรวมปราณ'],['ward',8,'ค่ายกลป้องกัน'],['alch',16,'ห้องปรุงยา'],['forge',32,'ห้องหลอมศาสตรา'],['spring',64,'บ่อน้ำวิญญาณ'],['garden',128,'แปลงสมุนไพร']];
 const SP=()=>{if(!S.shpm||typeof S.shpm!=='object')S.shpm={};if(!Number.isInteger(S.shpm.p))S.shpm.p=0;return S.shpm};
 window.__GMASK=()=>{const m=SP();return (m.drive?1:0)|(m.p&~1)};
 window.__GPTXT=m=>{m=(+m|0)&255;const on=GP.filter(g=>m&g[1]).map(g=>g[2]);return on.length===GP.length?'เจ้าของอนุญาตให้แขกขับเรือและใช้ทุกห้อง':on.length?'เจ้าของอนุญาตให้แขก '+on.join(' '):'เจ้าของยังไม่อนุญาตให้แขกขับเรือหรือใช้ห้องใด'};/* รอบ 198: ข้อความสิทธิ์แขกที่ได้ยินตอนขึ้นเรือและตอนเจ้าของเปลี่ยนสิทธิ์ */
 window.__GPERM=function(){const m=SP(),mk=window.__GMASK();menu('สิทธิ์ของแขกบนเรือ',GP.map(g=>({t:g[2]+' '+((mk&g[1])?'อนุญาต':'ไม่อนุญาต'),g})).concat([{t:'อนุญาตทั้งหมด',all:1},{t:'ไม่อนุญาตทั้งหมด',none:1}]),{ent:x=>{const m=SP();const ix=mn.i;
   if(x.all){m.drive=1;m.p=255}else if(x.none){m.drive=0;m.p=0}else if(x.g[0]==='drive')m.drive=m.drive?0:1;else m.p^=x.g[1];
   try{save()}catch(e){}try{HOOK.vc().MP.lastW=0}catch(e){}snd('tap',.5);window.__GPERM();try{mn.i=ix}catch(e){}const k=window.__GMASK();say(x.all?'อนุญาตแขกทุกอย่างแล้ว':x.none?'ไม่อนุญาตแขกทุกอย่างแล้ว':x.g[2]+' '+((k&x.g[1])?'อนุญาตแขกแล้ว':'ไม่อนุญาตแขกแล้ว'),1)}})};
 const ownMask=()=>{try{{const s=window.__GSTST?window.__GSTST():null;if(s)return s.m}/* รอบ 198: สิทธิ์แขกมาจากข้อมูลเรือที่เจ้าของส่งในช่องหางเสือ (sb ช่อง 6 ไม่เคยถึงเครื่องแขก) */const o=(HOOK.liveAll()||[]).find(v=>v&&S.gst&&String(v.id)===S.gst.o);const a=o&&o.sb;const v=a?a[6]:null;if(v!=null&&Number.isFinite(+v))return +v|0;const f=(window.__SHF.list()||[]).find(q=>S.gst&&q.uid===S.gst.o);const b=f&&f.sb;return b&&b[6]!=null&&Number.isFinite(+b[6])?+b[6]|0:0}catch(e){return 0}};
 const BIT={ctl:1,rest:2,med:4,gath:4,ward:8,alch:16,forge:32,spring:64,garden:128};
 const gcd=(k,sec)=>{if(!S.shc||typeof S.shc!=='object'||Array.isArray(S.shc))S.shc={};const c=S.shc,now=Date.now(),kk='g_'+k;if(now<(c[kk]||0)){say('ยังใช้ไม่ได้อีก '+Math.ceil((c[kk]-now)/60000)+' นาที');return false}c[kk]=now+sec*1000;return true};
 window.__GROOM=function(k){const g=S.gst;if(!g)return;const RM=window.__SHRM||{},nm=(RM[k]&&RM[k].n)||'ห้องนี้',mk=ownMask();
  const kn=!!(window.__GSTST&&window.__GSTST()),UK=' ยังไม่ได้รับข้อมูลสิทธิ์จากเครื่องของเจ้าของเรือ เจ้าของเรือต้องออนไลน์อยู่ ลองใหม่อีกครั้ง';/* รอบ 198 */
  if(k==='ctl')return say((mk&1)?nm+' เจ้าของเรือให้เจ้าขับได้ กด D นั่งที่หางเสือ':kn?'เจ้าของเรือยังไม่ให้แขกขับ':nm+UK);
  if(!(mk&(BIT[k]||0))){snd('tap',.5);return say(nm+(kn?' เจ้าของเรือยังไม่ให้แขกใช้':UK))}
  if(k==='rest'){if(S.hp>=mhp()&&S.qi>=mqi())return say('ห้องพักผ่อนเงียบสงบ เลือดและลมปราณเต็มอยู่แล้ว');if(!gcd('rest',300))return;S.hp=mhp();S.qi=mqi();delete S.poison;S.fear=0;snd('cloth',.5);snd('wake',.5,1.2);mp18('rev');return say('นอนพักแล้ว เลือดและลมปราณเต็ม ใช้ได้อีกใน 5 นาที')}
  if(k==='med'||k==='gath'){const b=(window.__SHMEDB&&window.__SHMEDB[k]||[])[g.t]||0;return say(nm+' กด Z นั่งสมาธิ ได้แต้มเพิ่ม '+Math.round(b*100)+'%')}
  if(k==='ward'){if(!gcd('ward',300))return;buff=Math.max(buff,Date.now()+90000);snd('ward',.8);snd('buff',.5,.3);mp18('kbuff');return say('เปิดค่ายกลแล้ว ลดความเสียหาย 50% นาน 90 วินาที ใช้ได้อีกใน 5 นาที')}
  if(k==='alch'){snd('boil',.5);snd('crackle',.35,.2);mp18('craft');return craftMenu('herb',{n:'ห้องปรุงยาในเรือเหาะ'})}
  if(k==='forge'){snd('anvil',.5);mp18('craft');return menu('ห้องหลอมศาสตราในเรือเหาะ',[{t:'หลอมยกระดับอุปกรณ์ที่สวมอยู่',a:'up'},{t:'สร้างศาสตราจากวัตถุดิบ',a:'cr'},{t:'ย้ายระดับหลอมจากชิ้นเก่าไปชิ้นใหม่ ใช้หินเคลื่อนย้ายความเข้ม 1 ก้อน',a:'xf'}],{ent:x=>{if(x.a==='xf'&&window.__XFER)return window.__XFER.xfer();if(x.a==='up'&&window.__ENH)return window.__ENH.menu({n:'ห้องหลอมศาสตราในเรือเหาะ'});return craftMenu(RECIPES.shipforge?'shipforge':'forge',{n:'ห้องหลอมศาสตราในเรือเหาะ'})}})}
  if(k==='spring'){if(!gcd('spring',600))return;S.hp=mhp();S.qi=mqi();delete S.poison;if(!S.food||typeof S.food!=='object')S.food={};const until=Date.now()+600000;['rg','rq'].forEach(q=>{const e=S.food[q];S.food[q]={v:Math.max(e&&e.t>Date.now()?e.v:0,2),t:Math.max(e&&e.t>Date.now()?e.t:0,until)}});
   snd('spring',.7);snd('splash',.5,.3);snd('cast_heal',.6,.6);mp18('heal');return say('แช่บ่อน้ำวิญญาณแล้ว เลือดและลมปราณเต็ม ฟื้นต่ออีก 10 นาที')}
  if(k==='garden'){if(!gcd('garden',1800))return;const L=(typeof NP!=='undefined'&&NP&&(NP.g&&NP.g.length?NP.g:NP.m))||[];const got=[];itx('grdn',()=>{for(let i=0;i<2+Math.floor(Math.random()*3);i++){const h=L[Math.floor(Math.random()*L.length)];if(h&&I[h]){add(h,1);got.push(shortN(h))}}});snd('rustle',.6);snd('pickup',.5,.4);mp18('pick');try{save()}catch(e){}
   return say('ได้สมุนไพร '+(got.join(' ')||'ไม่มี')+' เก็บได้อีกในครึ่งชั่วโมง')}
  return say(nm)};
 /* กด Enter ข้างห้องในเรือของผู้อื่น: เดิมไปเปิดห้องของเรือตัวเอง (บั๊ก) ตอนนี้ใช้สิทธิ์แขก */
 {const ot=A.talk;A.talk=function(){try{const z=zoneAt(S.x,S.y);if(S.gst&&z&&/^bd_sh/.test(z.id)){const r=window.__SHNEAR&&window.__SHNEAR();if(r)return window.__GROOM(r.shr)}}catch(e){bugLog('เรือเหาะ',e.message)}return ot.apply(this,arguments)}}
 const medShg183=()=>{if(!S.gst)return 0;const z=zoneAt(S.x,S.y);if(!z||!/^bd_sh/.test(z.id))return 0;const r=/^bd_shr/.test(z.id)?W.find(w=>w.shr&&w.z===z.id&&!w.shrback):(window.__SHNEAR&&window.__SHNEAR());if(!r||!(ownMask()&4))return 0;const b=+(((window.__SHMEDB||{})[r.shr]||[])[S.gst.t])||0;return b>0?b:0};medReg183('shg','ห้องบนเรือเหาะที่เจ้าเป็นแขก',medShg183);
 setInterval(()=>{try{if(!S.med||!S.gst)return;const b=medShg183();if(b>0)medAdd183(medBase()*b*spd,'shg')/* รอบที่ 76: แขกนั่งตรงไหนในห้องก็ได้โบนัส */}catch(e){}},1000);
 /* ---------- ตัวตรวจอัตโนมัติ (ทำงานทุกครั้งที่เข้าเกมและเมื่อเรียกตรวจ) ---------- */
 CHK.push(()=>{const o=[];
  if(typeof window.__AUTO2!=='function')o.push('ออโต้: ระบบใช้ทักษะทุกช่องไม่พร้อม');
  if(typeof A.rank!=='function')o.push('อันดับพลังรบ: เมนูไม่พร้อม');
  if(!(myPw()>=0))o.push('อันดับพลังรบ: คำนวณพลังรบผิด');try{if(myPw()!==Math.max(0,POW123(atk(),defn(),mhp0(),mqi(),S.step)))o.push('อันดับพลังรวม: ค่าใน F6 ไม่ตรงกับปุ่ม L และ C')}catch(e){}
  if(typeof window.__GROOM!=='function'||typeof window.__GPERM!=='function')o.push('เรือเหาะ: ระบบสิทธิ์แขกไม่พร้อม');
  if(!window.__SPAS)o.push('เสียงผู้เล่นอื่น: ตัวนับเสียงไม่พร้อม');
  const mk=window.__GMASK?window.__GMASK():0;if(!(Number.isInteger(mk)&&mk>=0&&mk<=255))o.push('เรือเหาะ: ค่าสิทธิ์แขกผิด '+mk);
  ['send','pickup'].forEach(()=>{});if(!window.__XFG)o.push('ส่งของ: ระบบไม่พร้อม');
  return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'ออโต้ใช้ทักษะทุกช่อง อันดับพลังรบ เสียงต่อสู้ดังตามขั้น ผู้เล่นสู้กันตามพลังจริง สิทธิ์แขกบนเรือ',t:'ระบบต่อสู้และเรือเหาะชุดใหญ่',x:[
  'ออโต้ (Space) ใช้ทักษะทุกช่องที่ติดตั้งอย่างเป็นระบบ ขับพิษเมื่อติดพิษ รักษาตัวเมื่อเลือดต่ำกว่า 45 เปอร์เซ็นต์ ดูดปราณเมื่อปราณต่ำ ใช้เกราะปราณเมื่ออสูรเข้าใกล้ และเลือกวิชาโจมตีที่แรงที่สุดที่พร้อมและถึงเป้า ใช้วิชารวมพลังกับบอส อสูรเลือดน้อยใช้วิชาเร็ว',
  'กด F6 หมวดอันดับ บันทึก และสวน เลือกอันดับพลังรบ ดูผู้ฝึกตนที่แข็งแกร่งที่สุดในบรรดาผู้ที่ออนไลน์อยู่ พร้อมขั้นและพลังรบ และบอกว่าเจ้าอยู่อันดับเท่าไร',
  'เสียงต่อสู้ของผู้ขั้นสูงดังไกลขึ้นตามขั้นใหญ่ ทุกขั้นใหญ่ได้ยินไกลขึ้น 35 เปอร์เซ็นต์และดังขึ้น ผู้ขั้นสูงมากออกวิชาแล้วฟ้าดินสะเทือนคำราม',
  'แก้บั๊ก: เสียงออกวิชาของคนใกล้ๆ ดังไม่ครบตอนเขาใช้วิชารัว เดิมรับได้คนละ 6 เสียงใน 1.5 วินาที ตอนนี้ 12 เสียง',
  'ผู้เล่นสู้กัน: ขั้นหรือพลังรบห่างกันมาก ผู้ที่ต่ำกว่าโดนหนักขึ้นตามช่องว่าง ห่างขั้นใหญ่โดนหนักขึ้นมาก และมีความเสียหายขั้นต่ำต่อครั้งเป็นสัดส่วนของเลือด ฟื้นเลือดไม่ทัน',
  'เรือเหาะ: เจ้าของตั้งสิทธิ์แขกได้ทีละอย่างในเมนู T ขับเรือ ห้องพักผ่อน ห้องสมาธิ ค่ายกลป้องกัน ห้องปรุงยา ห้องหลอม บ่อน้ำวิญญาณ แปลงสมุนไพร แขกใช้ห้องที่ได้รับอนุญาตได้ มีเสียงให้คนรอบข้างได้ยิน',
  'แก้บั๊ก: แขกบนเรือของผู้อื่นกด Enter ข้างห้อง เดิมไปเปิดห้องของเรือตัวเองแทน ตอนนี้ใช้ตามสิทธิ์แขก']})}catch(e){}
})()}catch(e){console.error('R46',e);try{bugLog('รอบที่ 46','ระบบรอบ 46 ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001790]

//#region [game 001800] รอบที่ 47
try{(()=>{/* ===== รอบที่ 47 ===== */
 /* ปุ่มเลขทักษะ: กดเองได้เสมอแม้เปิดออโต้ (ออโต้หลบให้ 1.5 วินาที) ถ้ายังไม่พร้อมบอกชื่อวิชาและเวลาที่เหลือ Shift กับเลข ฟังว่าช่องนั้นมีวิชาอะไรโดยไม่ใช้ */
 const nm=k=>String(k.n||'').replace(/ \(.*$/,'').replace(/ \[.*$/,'');
 const slotTxt=i=>{const id=S.slots[i],k=id&&SK[id];if(!k)return 'ช่อง '+((i+1)%10)+' ว่าง';const now=Date.now(),w=cd[id]&&now<cd[id]?Math.ceil((cd[id]-now)/1000):0;
  return 'ช่อง '+((i+1)%10)+' '+nm(k)+(k.heal?' วิชารักษา':k.buff?' วิชาเกราะ':k.sp?' วิชาพิเศษ':k.passive?' วิชาติดตัว':' วิชาโจมตี')+(k.passive?'':' ใช้ลมปราณ '+qiCost(k).toLocaleString('en-US'))+(k.passive?'':w?' ยังไม่พร้อม อีก '+w+' วินาที':' พร้อมใช้')};
 window.__SLOTTXT=slotTxt;
 window.__SLOTKEY=function(i){window.__MANT=Date.now();const id=S.slots[i],k=id&&SK[id];if(!k)return false;const now=Date.now();
  if(!k.passive&&cd[id]&&now<cd[id]){lastSlot=i;say(nm(k)+' ยังไม่พร้อม อีก '+Math.ceil((cd[id]-now)/1000)+' วินาที (ช่อง '+((i+1)%10)+')');return true}
  if(!k.passive&&S.qi<qiCost(k)){lastSlot=i;say(nm(k)+' ลมปราณไม่พอ ใช้ '+qiCost(k).toLocaleString('en-US')+' มี '+Math.floor(S.qi).toLocaleString('en-US'));return true}
  if(k.heal&&S.hp>=mhp()){say(nm(k)+' เลือดเต็มอยู่แล้ว (ช่อง '+((i+1)%10)+')');return true}
  return false};
 addEventListener('keydown',e=>{try{if(mode!=='play'||!e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||window.__INLOG(e))return;const m=/^Digit([0-9])$/.exec(e.code);if(!m)return;const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const n=+m[1],i=n===0?9:n-1;say(slotTxt(i),1)}catch(x){}},true);
 {const a2=window.__AUTO2;if(typeof a2==='function')window.__AUTO2=function(){if(Date.now()-(window.__MANT||0)<1500)return true;return a2.apply(this,arguments)}}
 /* ผู้ดูแลเกม: สั่งรีเซ็ตทุกเครื่องเดี๋ยวนี้ (ใช้หลังลงไฟล์ใหม่ ถ้าไม่อยากรอให้เครื่องผู้เล่นตรวจเจอเอง) */
 A.gmReset=async function(){if(!isGM())return say('เฉพาะผู้ดูแลเกม');try{const M=HOOK.vc().MP,u=M.auth&&M.auth.currentUser;if(!u||!M.rt)return say('[ผู้พัฒนา] ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์',1);
   await M.rt.set(M.rt.push(M.rt.ref(M.rdb,'giftall')),{f:'ผู้ดูแลเกม',by:u.uid,rs:1,b:(window.__UPD&&window.__UPD.my)||0,t:M.rt.serverTimestamp()});say('[ผู้พัฒนา] สั่งรีเซ็ตแล้ว ทุกเครื่องโหลดรุ่นใหม่ในอีก 60 วินาที',1)}
  catch(e){say('[ผู้พัฒนา] สั่งรีเซ็ตไม่สำเร็จ '+String((e&&e.message)||e).slice(0,80),1)}};
 GMREG.push({t:'รีเซ็ตเกมทุกเครื่องเดี๋ยวนี้ ใช้หลังลงไฟล์ใหม่ (ทุกคนได้ยินนับถอยหลัง 60 วินาที)',a:'gmreset',f:()=>{mode='play';mn=null;conf('รีเซ็ตเกมทุกเครื่องเดี๋ยวนี้ ผู้เล่นทุกคนที่ออนไลน์จะถูกโหลดเกมใหม่',()=>{A.gmReset()})}});/* ลงทะเบียนในเมนู F8 ตัวเดียว ไม่ห่อ A.gm ซ้อน และถามยืนยันก่อน */
 CHK.push(()=>{const o=[];if(typeof window.__SLOTKEY!=='function')o.push('ปุ่มเลขทักษะ: ตัวบอกชื่อวิชาไม่พร้อม');for(let i=0;i<10;i++){try{if(typeof slotTxt(i)!=='string')o.push('ปุ่มเลขทักษะ: ช่อง '+(i+1)+' อ่านไม่ได้')}catch(e){o.push('ปุ่มเลขทักษะ: ช่อง '+(i+1)+' ผิดพลาด '+e.message)}}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'กดเลขทักษะเองได้แม้เปิดออโต้ และบอกชื่อวิชาในช่อง',t:'Shift กับเลข ฟังว่าช่องนั้นมีวิชาอะไร',x:[
  'กดเลข 1 ถึง 0 ใช้วิชาเองได้ทุกเมื่อ แม้เปิดออโต้อยู่ ออโต้จะหลบให้วิชาที่เจ้ากดก่อน ถ้าวิชายังไม่พร้อม ลมปราณไม่พอ หรือเลือดเต็ม เกมบอกชื่อวิชาและเหตุผล',
  'กด Shift กับเลข ฟังว่าช่องนั้นติดตั้งวิชาอะไร เป็นวิชาโจมตี รักษา หรือเกราะ ใช้ลมปราณเท่าไร และพร้อมใช้หรือยัง โดยไม่ใช้วิชา',
  'เกมรีเซ็ตเองเมื่อมีอัปเดตทำงานแน่นขึ้น ตรวจทันทีเมื่อกลับมาที่หน้าเกม']})}catch(e){}
})()}catch(e){console.error('R47',e);try{bugLog('รอบที่ 47','ระบบรอบ 47 ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001800]

//#region [game 001870] รอบที่ 51: วิชาหมัดพายุสิบทิศ ฟาด 10 ระลอกภายใน 1 วินาที (ห่างกัน 95 มิลลิวินาที) แต…

try{(()=>{/* ===== รอบที่ 51: วิชาหมัดพายุสิบทิศ =====
 ฟาด 10 ระลอกภายใน 1 วินาที (ห่างกัน 95 มิลลิวินาที) แต่ละระลอกโดนเป้าหมายทุกตัวในระยะ สูงสุด 3 ตัว ตัวที่ล็อกเป้าอยู่ก่อน แรงต่อครั้ง 0.35 เท่า รวม 3.5 เท่าต่อเป้า
 สู้ผู้เล่น: รวม 10 ครั้งเป็นการโจมตีเดียว (ฝั่งรับรับได้ไม่เกิน 8 ครั้งต่อวินาที จะได้ไม่ตกหล่น) เสียงฟาดทุกระลอก ผู้เล่นรอบตัวได้ยิน */
 const ID='tenstrike';
 sk7(ID,'หมัดพายุสิบทิศ',8,5000,{rng:3,m:.35,c:14,cd:1,multi:10,mt:3});
 SKD[ID]='ปล่อยหมัดปราณรัวสิบระลอกภายในหนึ่งวินาที โดนเป้าหมายรอบตัวได้สูงสุด 3 ตัว ทุกตัวโดนครบ 10 ครั้ง ระยะ 3 ก้าว';
 try{if(!TEACH9.tsword.includes(ID))TEACH9.tsword.push(ID);if(TC9.tsword&&!TC9.tsword.ids.includes(ID)){TC9.tsword.ids.push(ID);TC9.tsword.ids.sort((a,b)=>SKT[a].lv-SKT[b].lv)}}catch(e){}
 const MT={n:0,hit:0,err:0};window.__MT=MT;
 function multiStrike(id,k,quiet){const now=Date.now(),z=zoneAt(S.x,S.y);if(!z)return 0;const cost=qiCost(k);if(S.qi<cost){if(!quiet)say('ลมปราณไม่พอ');return 0}
  S.qi-=cost;cd[id]=now+1000;S.med=false;MT.n++;
  if(noFightAt()){skFx('air',id,k);if(!quiet)say('ฝึกท่า '+k.n+' ในเขตปลอดภัย ไม่มีผู้ใดบาดเจ็บ');return 1}
  const R=effRng(k),T=[];const t0=(target&&!target.dead&&target.z===z.id&&dist(S,target)<=R)?target:null;if(t0)T.push(t0);
  MS.filter(m=>m!==t0&&!m.dead&&m.hp>0&&m.z===z.id&&dist(S,m)<=R).sort((a,b)=>dist(S,a)-dist(S,b)).forEach(m=>{if(T.length<(k.mt||3))T.push(m)});
  let pv=null;try{if(HOOK.pvpPick)pv=HOOK.pvpPick(R)}catch(e){}
  if(pv&&(!T.length||pv.d<dist(S,T[0])||!t0||Date.now()-(window.__PVPHT||0)<10000)){try{try{window.__BURST10&&window.__BURST10()}catch(e){}HOOK.pvpHit(pv,id,Object.assign({},k,{m:k.m*(k.multi||10)}));for(let w=1;w<(k.multi||10);w++)setTimeout(()=>{try{skFx('hit',id,k,{})}catch(e){}},w*95)}catch(e){MT.err++}return 1}
  if(!T.length){skFx('air',id,k,{});if(!quiet)say(k.n+' ฟันลม ไม่มีเป้าหมายในระยะ '+R+' ก้าว');return 1}
  target=T[0];const tot=new Map(),N=k.multi||10;try{window.__BURST10&&window.__BURST10()}catch(e){}/* รอบที่ 54: ส่งเสียงฟาด 10 ระลอกเป็นชุดเดียว */
  for(let w=0;w<N;w++)setTimeout(()=>{try{let snd=null;T.forEach(m=>{if(m.dead||!(m.hp>0)||m.z!==z.id)return;const d=hitMon(m,k,1);if(d>0){MT.hit++;tot.set(m,(tot.get(m)||0)+d);if(!snd)snd=m;if(m.hp<=0)kill(m)}});if(snd)skFx('hit',id,k,{mon:snd});
    if(w===N-1){const L=[];tot.forEach((d,m)=>L.push(MD[m.k].n+' '+nShort(d)+(m.dead||!(m.hp>0)?' ล้มแล้ว':' เหลือ '+nShort(Math.floor(m.hp)))));if(L.length)say(k.n+' ฟาด '+N+' ครั้ง ใส่ '+L.join(' และ '))}}catch(e){MT.err++}},w*95);
  return 1}
 {const os=strike;strike=function(id,k,quiet){if(k&&k.multi)return multiStrike(id,k,quiet);return os.apply(this,arguments)}}
 CHK.push(()=>{const o=[];if(!SK[ID]||!SKT[ID])o.push('วิชาหมัดพายุสิบทิศ: ไม่มีข้อมูลวิชา');if(!TC9.tsword||!TC9.tsword.ids.includes(ID))o.push('วิชาหมัดพายุสิบทิศ: ไม่มีครูสอน');if(MT.err>20)o.push('วิชาหมัดพายุสิบทิศ: ผิดพลาด '+MT.err+' ครั้ง');return o});
})()}catch(e){console.error('R51',e);try{bugLog('รอบที่ 51','วิชาหมัดพายุสิบทิศไม่สำเร็จ: '+e)}catch(x){}}
try{(()=>{/* ===== รอบที่ 52: ตำหนักเทพโจมตีผู้เล่นด้วย =====
 เดิมโยนตำหนักเทพทับซ้ำได้แค่อสูร ตอนนี้วิชาโจมตีโดนผู้เล่นศัตรู ตำหนักเทพทุกหลังทับซ้ำผู้เล่นด้วย (ทุก 6 วินาที แรง 1.2 เท่าต่อหลัง) เสียงเดียวกับตอนทับอสูร ผู้เล่นรอบตัวได้ยิน */
 const PP={cd:0,n:0,err:0};window.__PALPVP=PP;
 const oh=HOOK.pvpHit;if(typeof oh==='function')HOOK.pvpHit=function(v,id,k){const r=oh.apply(this,arguments);try{const p=palN(),now=Date.now();if(p>0&&v&&k&&!k.heal&&!k.buff&&id!=='pal'&&now>=PP.cd){PP.cd=now+6000;PP.n++;
   setTimeout(()=>{try{oh(v,'pal',{n:'โยนตำหนักเทพ '+p+' หลัง',m:1.2*p});snd18('swell',.5);snd18('gong',.65,.2);snd18('thud_b',.8,.4);snd18('bossimp',.5,.45);mp18('pal'+p)}catch(e){PP.err++}},250)}}catch(e){PP.err++}return r};
 CHK.push(()=>{const o=[];if(PP.err>10)o.push('ตำหนักเทพสู้ผู้เล่น: ผิดพลาด '+PP.err+' ครั้ง');if(typeof HOOK.pvpHit!=='function')o.push('สู้ผู้เล่น: ตัวโจมตีผู้เล่นหาย');return o});
})()}catch(e){console.error('R52',e)}

//#endregion [game 001870]

//#region [game 002070] รอบ 125 ต่อ (20 พ.ย. 2569): บอส ผู้พัฒนาสั่ง บอสไม่กดพลังผู้เล่น ป้องกันหนา ตีแรง ผู…
/* รอบ 125 ต่อ (20 พ.ย. 2569): บอส ผู้พัฒนาสั่ง บอสไม่กดพลังผู้เล่น ป้องกันหนา ตีแรง ผู้เล่นอัปเต็มขั้นเดียวกับบอสสู้คนเดียวอย่างน้อย 5 นาที ทีมเร็วขึ้นตามพลังทุกคน
   วัดก่อนแก้ (ผู้เล่นอัปเต็มตามแบบผู้คนรอบ 107/122: อุปกรณ์ชั้นสูงสุดที่ใส่ได้ หลอม 20 ฝึกเสริม 40 ขั้น วิชาตัวคูณ 1 ถึง 3 ตีได้ 8 ครั้งต่อวินาที):
     คนเดียวล้มบอสขั้นเดียวกันได้ใน 2 ถึง 32 วินาที / บอสตีผู้เล่นขั้นเดียวกัน 7% ของเลือดทุกครั้งไม่ว่าเกราะดีแค่ไหน / ผู้เล่นสูงกว่าบอสเกิน 3 ขั้น บอสตีแทบไม่เข้า (0.01% ถึง 0.16%)
     ตี้ไม่ครบความเสียหายเหลือ 0.2% / ตี้ครบออนไลน์ เลือดร่วมนับความเสียหายคนอื่นได้ไม่เกิน 1 พันล้านต่อคน (บอสระดับแสนล้านทีมแทบไม่ช่วย)
   แก้: partyMulAt = 1 และบอสไม่ใช้ gapMulAt / sharedSum เพดาน 1e16 / ป้องกันบอส = ให้เวลาล้มคนเดียวของผู้เล่นอัปเต็มขั้นเดียวกัน = 300 วินาที x (ความเหนียวเดิมเทียบบอสทวีปรอบนอก 3.1 วินาที ไม่ต่ำกว่า 1)
     บอสแดนใจกลางที่เหนียวกว่าเดิม 3 เท่าจึงยังเหนียวกว่า 3 เท่าตามตำนาน / โจมตีบอส = ตีผู้เล่นอัปเต็มขั้นเดียวกัน (ป้องกันมาตรฐาน) 1.8% ต่อครั้งที่ระยะกลาง ทุก 3 ถึง 4 วินาที ติดตัว x1.3 สุดระยะ x0.4 ท่าพิเศษ (ตั้งท่าเตือน หลบได้) แรงขึ้นอีก x1.6 รวมราว 4 ถึง 5% ไม่กดเกราะไม่รักษาตัวจะเกือบตายหรือตายก่อนบอสล้ม
     ผ่านสูตรป้องกัน 100/(100+ป้องกันผู้เล่น) ป้องกันยิ่งหนายิ่งรับไหว ไม่มีขั้นต่ำเป็นสัดส่วนของเลือดผู้เล่นสำหรับบอสอีก / พิษบอสหักป้องกันด้วย / สัตว์อสูรที่จับมาใช้โจมตีเดิม (atk0) */
try{(()=>{
 const tCap=st=>st<4?1:Math.min(6,2+Math.floor((st-4)/10)),EQ=st=>(1+.22*tCap(st))*(1+.1*20)*(1+.06*40);
 const ref0=st=>{const r=R[st],q=EQ(st);return{atk:r[0]*q,hp:r[1]*q,def:(5+st*3)*q,m:1+Math.min(2,st/30)}};
 /* รอบ 168 (ผู้บงการ: บอสอ่อนอีกแล้ว ทำให้เทพขึ้น): ผู้เล่นอัปเต็มแบบรอบ 125 ป้องกันแค่ราว 4 พัน (ขั้น 59) แต่ผู้เล่นจริงตอนนี้มีอาวุธหนัก หลอม +25 ชุดสมบูรณ์ วิญญาณอุปกรณ์ ตำหนักเทพ หลอมกาย จิตสัมผัส แต้มสงครามสำนัก
    ป้องกันสูงกว่า 70 เท่า บอสตีเข้าแค่ 0.09% ต่อครั้ง จึงคิดผู้เล่นอัปเต็มใหม่จากของจริงในเกม (ไม่นับของร้านหยก): ชิ้นดีสุดของขั้นทุกช่องหลอมเต็ม อาวุธนับตัวคูณอาวุธหนัก ชุดสมบูรณ์ +20%
    วิญญาณยอดเยี่ยมค่ากลาง 8 ช่อง หลอมกายและจิตสัมผัสเต็มขั้นใหญ่ แต้มสงครามสำนักขั้น 30 ทุกค่า (+60%) ตำหนักเทพ 9 หลัง (ขั้น 40 ขึ้นไป) / ใช้ค่าที่มากกว่าระหว่างแบบเดิมกับแบบใหม่ทุกค่า บอสไม่มีวันอ่อนกว่าเดิม
    เป้าใหม่ เทพขึ้น: คนเดียวล้มบอสขั้นเดียวกัน 6 นาที (เดิม 5) / บอสตีผู้เล่นอัปเต็ม 2.2% ต่อครั้งที่ระยะกลาง (เดิม 1.8%) ยังผ่านสูตรป้องกันจริง ป้องกันยิ่งหนายิ่งรับไหว */
 const RM={};const refM=st=>{if(RM[st])return RM[st];const r=R[st],okSl=(d,s)=>s==='wpn'?d.u==='eq':s==='arm'?d.u==='arm':(d.u==='acc'&&d.slot===s);let gA=0,gD=0;
   ['wpn','arm'].concat(ACSK).forEach(s=>{let b=null,bv=-1;Object.keys(I).forEach(id=>{const d=I[id];if(!d||d.prm||(+LV[id]||0)>st||!okSl(d,s))return;const v=(+d.atk||0)*(s==='wpn'?hvMulOf(id):1)+(+d.def||0)*1000;if(v>bv){bv=v;b=id}});
    if(!b)return;const L=ecap(b);if(I[b].atk)gA+=eStat(b,'atk',L)*(s==='wpn'?hvMulOf(b):1);if(I[b].def)gD+=eStat(b,'def',L)});
   let sa=0,sd=0,sh=0;try{const g=slRng(st,4);sa=(g.a[0]+g.a[1])/2;sd=(g.d[0]+g.d[1])/2;sh=(g.h[0]+g.h[1])/2}catch(e){}
   const mj=Math.min(4,Math.floor(st/10)),pgc=3*(mj+1),u=[3,10,25,50,90][mj],sw=1.6,pal=st>=40?9:0;
   const o={atk:(r[0]+gA+8*sa)*(1+.03*pgc)*1.2*sw*(1+.08*pal),def:(5+gD+8*sd+pgc*u*1.5+5*u*3)*(1+.03*pgc)*1.2*sw*(1+.05*pal),hp:(r[1]+8*sh)*(1+.04*pgc)*sw,m:1+Math.min(2,st/30)};
   if(!(o.atk>0&&o.def>0&&o.hp>0))return ref0(st);const a=ref0(st),w=Math.max(0,Math.min(1,(st-10)/30));/* ขั้น 10 ลงมาใช้แบบเดิม ผู้เล่นใหม่ไม่โดนบอสต้นเกมทุบทีเดียว ขั้น 40 ขึ้นไปใช้แบบใหม่เต็ม ระหว่างนั้นค่อยๆ เปลี่ยน */['atk','def'].forEach(k=>{o[k]=Math.max(a[k],Math.pow(a[k],1-w)*Math.pow(Math.max(o[k],a[k]),w))});o.hp=Math.pow(a.hp,1-w)*Math.pow(o.hp,w);/* เลือด: แบบเดิมคูณเลือดด้วยค่าอุปกรณ์ทั้งที่อุปกรณ์ไม่เพิ่มเลือด สูงเกินจริงราว 8 เท่า ขั้น 40 ขึ้นไปใช้เลือดจริง */if(Object.keys(I).length>500)RM[st]=o;return o};
 const ref=refM;
 /* ===== รอบ 313 (25 ธ.ค. 2569 กฎเหล็กข้อ 36 ส่วนที่ 3): อสูรและบอสใช้หลักป้องกันเดียวกับสูตรกลาง PW304 =====
    วัดก่อนแก้ (ขั้น 59): ตีธรรมดาใส่บอสเข้า 1 ใน 888 ของพลังโจมตี / บอสตั้งเป้าล้มคนเดียว 6 นาที คนอัปครบล้มได้ใน 53 วินาที เพราะตัวตั้งคิดวิชาแค่คูณ 3 ของจริงถึงคูณ 65 / บอสตีคนเต็มเพดานเข้า 0.006% ของเลือด
    หนึ่ง ป้องกันของอสูร = ชุดอัปครบของขั้นมัน (ตาราง PWT304 ช่องที่ 2) ผู้เล่นขั้นเดียวกันตีเข้าราว 60 ส่วนร้อยของพลังโจมตี ตัวเลขที่ได้ยินใหญ่สมพลัง
         แล้วตั้งเลือดใหม่ อสูรทั่วไปล้มในจำนวนครั้งเท่าเดิม บอสล้มตรงเป้าเวลา ไม่มีตัวไหนเหนียวน้อยกว่าเดิม
    สอง เวลาล้มบอสคิดจากวิชาจริงในเกมที่ลมปราณพอใช้ต่อเนื่องได้ (mps) ไม่ใช้ค่าเดา บอสดินแดนใจกลางเป้าราว 6 นาที บอสผู้เฝ้าดินแดนที่เคยเหนียวกว่ายังเหนียวกว่าตามสัดส่วนเดิม (TGC = เป้าเดิมของบอสดินแดนใจกลาง)
    สาม บอสตีผู้เล่นด้วยสูตรกลาง ของครบแค่ไหนก็กันได้ไม่หมด คนเต็มเพดานโดน 0.13% ต่อครั้ง (เดิม 0.003%) สูตรกลางทำให้คนที่ของยังไม่ครบโดนเบาลงจากเพดาน 25% จึงยกเป้าของคนอัปครบจาก 2.2% เป็น 4% (FR)
         บอสจะได้ไม่อ่อนลงสำหรับคนส่วนใหญ่ ของครึ่งทางโดนราว 10% สู้ 6 นาทีต้องกดเกราะและรักษาตัว
    ค่าตั้งต้นเก็บใน hp0 def0 atk0 ไม่คิดซ้อน atkp = แรงที่บอสตีสัตว์อสูรของผู้เล่น เท่าเดิมทุกตัว (FRP สูตรเดิมของสัตว์อสูร) */
 const rw=st=>PWT304[Math.max(0,Math.min(PWT304.length-1,st|0))];
 /* กำลังตีต่อเนื่องจริงของผู้เล่นอัปครบขั้น st ตลอด t วินาที เป็นจำนวนเท่าของพลังโจมตีต่อวินาที: ตีวินาทีละ HPS ครั้งด้วยวิชาแรงสุดเท่าที่ลมปราณพอ (เต็มถัง บวกฟื้นเอง 0.2% ต่อวินาที) วิชาแรงแต่แพงใช้สลับกับวิชาถูก
    ไม่นับการฝึกวิชา (แรงขึ้นได้ถึง 1.5 เท่า) เพราะหักกับช่วงที่ตีไม่ได้ในการสู้จริง (บอสคำราม หลบท่า รักษาตัว) */
 const mps=(st,t)=>{const q=R[st][2]*(1+.09*(Math.min(4,Math.floor(st/10))+1)),b=q*(1+.002*t)/(C.HPS*t),lo=[[0,0]],hi=[];let v=0;
   Object.keys(SK).forEach(id=>{const k=SK[id];if(!k||k.sp||k.passive||k.buff||k.heal)return;const c=qiCost(k);if(c>q||(SKT[id]?+SKT[id].lv||0:0)>st)return;(c<=b?lo:hi).push([c,(+k.m||1)*(+k.multi||1)*(k.ct>0?Math.min(1,1/(C.HPS*k.ct)):1)])});
   lo.forEach(a=>{if(a[1]>v)v=a[1];hi.forEach(h=>{const x=a[1]+(h[1]-a[1])*(b-a[0])/(h[0]-a[0]);if(x>v)v=x})});return v*C.HPS};
 /* ใส่ค่าที่คิดแล้วลงตารางอสูร เลือดเปลี่ยนเมื่อไร ตัวที่มีชีวิตอยู่และความเสียหายที่ทำไปแล้วปรับตามสัดส่วนเดียวกัน (ch = อสูรชนิดไหนเลือดเปลี่ยนกี่เท่า) */
 const put=(k,c,ch)=>{const d=MD[k];if(d.def!==c.def)d.def=c.def;if(d.atk!==c.atk)d.atk=c.atk;if(c.ap&&d.atkp!==c.ap)d.atkp=c.ap;if(d.hp!==c.hp){const q=c.hp/d.hp;d.hp=c.hp;if(Number.isFinite(q)&&q>0)ch[k]=q}};
 const live=ch=>{if(!Object.keys(ch).length)return;MS.forEach(m=>{const q=m&&ch[m.k];if(!q||m.dead||!(m.hp>0))return;m.hp=Math.max(1,Math.min(MD[m.k].hp,Math.round(m.hp*q)));['myd','shr','wd'].forEach(x=>{if(m[x]>0)m[x]*=q})})};
 const C=window.__BC125={n:0,err:0,L:{},HPS:8,T:360,TGC:950,mps,STD:3.1,FR:.04,FRP:.022,SKB:1.6,CAPN:.25,CAPS:.4,ref,ref0,LN:{},TN:5,FRN:.012,CAPM:.2,W0:5,W1:30};/* รอบ 171: อสูรธรรมดา LN เป้าล้ม TN วินาที ตี FRN ต่อครั้ง เพดาน CAPM ต่อครั้ง เริ่มโหดขั้น W0 เต็มที่ขั้น W1 */
 const cal=()=>{try{const ch={},ks=new Set(BOSSES.concat(Object.keys(BOSSREQ)));ks.forEach(k=>{const d=MD[k];if(!d||!(C.L[k]||d.hp>0))return;
   let c=C.L[k];if(!c){if(d.def0==null)d.def0=Math.max(0,+d.def||0);if(d.hp0==null)d.hp0=d.hp;const mr=Math.max(0,Math.min(R.length-1,(MRM[k]!=null?MRM[k]:((d.lv||1)-1))|0)),p=ref(mr),raw=C.HPS*p.atk*p.m,d0=Math.max(0,+d.def0||0),a0=Math.max(1,+(d.atk0!=null?d.atk0:d.atk)||1),ttk0=d.hp0*(100+d0)/100/raw,tg=C.T*Math.max(1,ttk0/C.STD),t2=Math.round(C.T*Math.max(1,tg/C.TGC)),T9=rw(mr),def=Math.max(d0,T9[1]),u0=tg*C.HPS*p.m,u=Math.max(u0,t2*mps(mr,t2)),av=f=>Math.max(a0,Math.round(f*p.hp*(100+p.def)/100/1.6)),ap=av(C.FRP);
    /* u = ต้องตีเข้ากี่เท่าของพลังโจมตีจึงล้ม (เดิม tg วินาที x HPS x p.m) av = โจมตีที่ทำให้ผู้เล่นอัปครบขั้นเดียวกันโดนส่วน f ของเลือดต่อครั้งในสูตรเดิม (ไม่ต่ำกว่าค่าตั้งต้นของบอส) atk = ค่าเดียวกันแปลงเข้าสูตรกลาง */
    c=C.L[k]={mr,d0,a0,ttk0:Math.round(ttk0*10)/10,tg:Math.round(tg),t2,u:Math.round(u),def,hp:Math.max(d.hp0,Math.round(u*p.atk*PW304.thr(def,mr))),hk:Math.round(Math.max(10*u0,2*u)*p.atk*PW304.thr(def,mr)),ap,atk:Math.max(1,Math.round(av(C.FR)*100/(100+p.def)*T9[0]/PW304.thr(p.def,mr)))};if(d.atk0==null)d.atk0=a0}
   if(c.rng==null)c.rng=Math.min(30,15+Math.round(c.mr*14/59)+(c.tg>=C.T*4?1:0));if(d.rng!==c.rng)d.rng=c.rng;put(k,c,ch)});
   /* รอบ 171 (ผู้บงการ 23 พ.ย.: อสูรธรรมดาโหดๆ ให้ผู้เล่นรู้จักความลำบาก รีบพัฒนาตัวเอง): เดิมขั้น 20 ขึ้นไป ผู้เล่นอัปครบฟันตาย 1 ถึง 2 ครั้ง โดนตีไม่ถึง 1% / ตอนนี้ผู้เล่นอัปครบขั้นเดียวกันใช้ราว 5 วินาที โดนตีราว 1.2% ทุก 2 วินาที
      ผู้ที่อุปกรณ์ด้อยกว่าโดนหนักกว่ามาก ขั้น 5 ลงมาเท่าเดิม (ผู้เล่นใหม่) ค่อยๆ โหดขึ้นจนเต็มที่ขั้น 30 / ค่าเดิมเก็บใน def0 atk0 ไม่คิดซ้อน ไม่ต่ำกว่าเดิม / รอบ 313: ความเหนียวเท่าเดิมทุกตัว (df) แต่ย้ายจากป้องกันมาอยู่ที่เลือด */
   Object.keys(MD).forEach(k=>{const d=MD[k];if(!d||ks.has(k)||d.pwboss||d.duel/* รอบ 255 (B255-01): คู่ประลองไม่ใช่อสูร ห้ามปรับค่าให้โหด */||!(C.LN[k]||d.hp>0)||!Number.isFinite(MRM[k]))return;let c=C.LN[k];
    if(!c){if(d.def0==null)d.def0=Math.max(0,+d.def||0);if(d.hp0==null)d.hp0=d.hp;if(d.atk0==null)d.atk0=Math.max(1,+d.atk||1);const mr=Math.max(0,Math.min(R.length-1,MRM[k]|0)),p=ref(mr),raw=C.HPS*p.atk*p.m,d0=d.def0,a0=d.atk0,w=Math.max(0,Math.min(1,(mr-C.W0)/(C.W1-C.W0)));
     const dT=Math.max(d0,100*C.TN*raw/d.hp0-100),aT=Math.max(a0,C.FRN*p.hp*(100+p.def)/100),df=Math.round(Math.pow(100+d0,1-w)*Math.pow(100+dT,w)-100),ak=Math.round(Math.pow(a0,1-w)*Math.pow(aT,w));
     const def=w>0?Math.max(d0,Math.ceil(5*Math.pow(rw(mr)[1]/5,w))):d0;
     c=C.LN[k]={mr,d0,a0,w:Math.round(w*100)/100,def,hp:Math.max(1,Math.round(d.hp0*(100+Math.max(d0,Number.isFinite(df)?df:d0))/100*PW304.thr(def,mr))),atk:Math.max(a0,Number.isFinite(ak)?ak:a0)}}
    put(k,c,ch)});
   Object.keys(MD).forEach(k=>{if(MD[k]&&MD[k].pwboss)C.pw(k,ch)});live(ch);C.n++}catch(e){C.err++;C.last=String(e&&e.message||e).slice(0,90)}};
 /* ราชันอสูรโลกใบเล็กตามบอสต้นแบบทุกครั้งที่คิดใหม่ ป้องกันเท่ากัน / รอบ 313: ต้องตีเข้ากี่ครั้งเท่าก่อนรอบ 313 ทุกตัว (hk = 10 เท่าของความเหนียวเดิมของต้นแบบ ไม่ต่ำกว่า 2 เท่าของบอสตอนนี้) เพราะบอสเองเหนียวขึ้น ถ้าคง 10 เท่า คนอัปครบต้องสู้ราชัน 60 นาที
    ตีแรงเท่าบอสแต่ถี่กว่า (1.3 วินาทีต่อครั้ง) คนอัปครบโดนต่อวินาทีใกล้เดิม แรงที่ตีสัตว์อสูร (ap) เท่าเดิม */
 C.pw=(k,ch)=>{const d=MD[k],c=C.L[String(k).replace(/^pwboss_/,'')];if(!d||!d.pwboss||!c)return;const X=ch||{};put(k,{def:Math.round(c.def),atk:c.atk,ap:Math.round(c.ap*1.5),hp:c.hk},X);if(c.rng&&d.rng!==c.rng)d.rng=c.rng;if(!ch)live(X)};
 /* ยิ่งใกล้ยิ่งแรง: ติดตัว (2 ก้าว) x1.3 ลดลงเป็นเส้นตรงจนสุดระยะ x0.4 ผู้เล่นวิ่งอ้อมรักษาระยะจะโดนเบาลง (ท่าพิเศษที่ตั้งท่าเตือนตกตรงจุดที่ยืน หลบออก 3 ก้าวได้เหมือนเดิม) */
 C.fall=(m)=>{try{const r=(MD[m.k]&&MD[m.k].rng)||15,dd=Math.hypot(S.x-m.x,S.y-m.y);return 1.3-.9*Math.max(0,Math.min(1,(dd-2)/Math.max(1,r-2)))}catch(e){return 1}};
 {const oh=hard36;hard36=function(m){let r=oh.apply(this,arguments);try{if(m&&!m.duel&&!(BOSSREQ[m.k]||BOSSES.includes(m.k)||(MD[m.k]&&MD[m.k].pwboss))&&C.LN[m.k]&&Number.isFinite(r)&&r>0){/* รอบ 171: อสูรธรรมดาตีครั้งเดียวไม่เกิน 20% ของเลือดสูงสุด รอดอย่างน้อย 5 ครั้ง */const cp=Math.ceil(mhp()*C.CAPM);if(cp>0&&r>cp){r=cp;C.capM=(C.capM|0)+1}}
  else if(m&&!m.duel&&(BOSSREQ[m.k]||BOSSES.includes(m.k)||(MD[m.k]&&MD[m.k].pwboss))&&Number.isFinite(r)&&r>0){const f=C.fall(m)*(arguments[2]?C.SKB:1);C.lf=Math.round(f*100)/100;r=Math.max(1,Math.round(r*f));/* รอบ 168: ครั้งเดียวไม่เกิน 25% ของเลือดสูงสุด ท่าพิเศษ 40% รอดอย่างน้อย 4 ครั้ง ผู้เล่นที่ฟังเสียงมีเวลาวิ่งหนีหรือรักษา */const cp=Math.ceil(mhp()*(arguments[2]?C.CAPS:C.CAPN));if(cp>0&&r>cp){r=cp;C.capN=(C.capN|0)+1}}if(r>1&&!(m&&m.duel)&&HOOK.jdB&&HOOK.jdB('dg'))r=Math.max(1,Math.round(r*.75))/* รอบ 294 ยันต์เกราะเพชร: อสูรและบอสตีเบาลงหนึ่งในสี่ คิดหลังเพดาน ตีแรงแค่ไหนก็เห็นผล */}catch(e){C.err++}return r}}
 C.cal=cal;/* คิดครั้งแรกท้ายส่วน 003020 หลังสูตรกลางพร้อม */setTimeout(cal,3000);setInterval(cal,15000);/* รอบ 168: คิดใหม่ทั้งหมดหลังเกมโหลดของครบ (ของดินแดนใจกลางและระบบอื่นเพิ่มทีหลัง) ค่าเดิมของบอสเก็บใน def0 atk0 ไม่คิดซ้อน */setTimeout(()=>{try{Object.keys(RM).forEach(k=>delete RM[k]);C.L={};C.LN={};cal();C.ready=1}catch(e){C.err++}},9000);
 /* วัดซ้ำด้วยสูตรเดียวกับที่ใช้ตีจริง: เวลาล้มคนเดียว และเปอร์เซ็นต์ที่บอสตีผู้เล่นอัปเต็มขั้นเดียวกัน */
 C.sim=k=>{const d=MD[k],c=C.L[k];if(!d||!c)return null;const p=ref(c.mr),dps=p.atk*Math.max(C.HPS*p.m,mps(c.mr,c.t2))*PW304.thr(d.def,c.mr),hit=PW304.hit(d.atk*1.6,c.mr,c.mr,p.def,1,0)/(p.hp*hpU(c.mr));return{ttk:Math.round(d.hp/dps),hit:Math.round(hit*1000)/10}};
 C.simN=k=>{const d=MD[k],c=C.LN[k];if(!d||!c)return null;const p=ref(c.mr),dps=C.HPS*p.atk*p.m*PW304.thr(d.def,c.mr),hit=d.atk*100/(100+p.def)/p.hp;return{ttk:Math.round(d.hp/dps*10)/10,hit:Math.round(hit*10000)/100,w:c.w}};
 /* รอบ 171: ตัวตรวจอสูรธรรมดา ค่าต่ำกว่าเดิม ถูกเปลี่ยนกลับ ไม่ใช่ตัวเลข / ตัวซ่อม คิดใหม่ */
 const badN=()=>{const o=[];try{if(!(C.TN>=5&&C.FRN>=.012))o.push('รอบ 171 อสูร: เป้าความโหดถูกลดลง');if(!(C.CAPM>0&&C.CAPM<=.34))o.push('รอบ 171 อสูร: เพดานต่อครั้งผิด');
   if(C.ready){let n=0;Object.keys(C.LN).forEach(k=>{const d=MD[k],c=C.LN[k];if(!d||n>=6)return;if(!Number.isFinite(d.atk)||!Number.isFinite(d.def)){o.push('รอบ 171 อสูร '+k+': ค่าไม่ใช่ตัวเลข');n++}else if(d.def!==c.def||d.atk!==c.atk||d.hp!==c.hp){o.push('รอบ 171 อสูร '+k+': ค่าถูกเปลี่ยนกลับ');n++}else if(d.atk<d.atk0||d.def<d.def0){o.push('รอบ 171 อสูร '+k+': อ่อนกว่าค่าเดิม');n++}});
    if(!Object.keys(C.LN).length)o.push('รอบ 171 อสูร: ยังไม่ได้ตั้งค่าอสูรธรรมดา')}}catch(e){o.push('รอบ 171 อสูร ตัวตรวจพัง '+e.message)}return o};C.badN=badN;
 CHK.push(()=>{try{return badN()}catch(e){return['รอบ 171 อสูร ตัวตรวจพัง '+e.message]}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(!(C.TN>=5)){C.TN=5;C.LN={}}if(!(C.FRN>=.012)){C.FRN=.012;C.LN={}}if(!(C.CAPM>0&&C.CAPM<=.34))C.CAPM=.2;if(C.ready&&badN().length){C.LN={};cal();fx.push(['mn171','ตั้งค่าอสูรธรรมดาใหม่'])}if(C.ready&&Object.keys(C.L).some(k=>{const d=MD[k],c=C.L[k];return d&&(d.hp!==c.hp||d.def!==c.def||d.atk!==c.atk)})){cal();fx.push(['bc313','ค่าของบอสถูกเปลี่ยนกลับ ตั้งใหม่แล้ว'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!C.ready)return;Object.keys(C.LN).forEach(k=>{const r=C.simN(k);if(!r||r.w<1)return;if(r.ttk<C.TN-.2)is.push('อสูร '+k+': ผู้เล่นอัปครบล้มได้ใน '+r.ttk+' วินาที');if(r.hit<C.FRN*100-.05)is.push('อสูร '+k+': ตีผู้เล่นขั้นเดียวกันแค่ '+r.hit+'%')})}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{Object.keys(C.L).forEach(k=>{const r=C.sim(k);if(!r)return;if(r.ttk<C.T-1)is.push('บอส '+k+': ผู้เล่นอัปเต็มล้มคนเดียวได้ใน '+r.ttk+' วินาที ต่ำกว่า 6 นาที');if(r.hit<C.FR*100-.1)is.push('บอส '+k+': ตีผู้เล่นขั้นเดียวกันแค่ '+r.hit+'%')})});
 CHK.push(()=>{const o=[];try{if(C.err>3)o.push('รอบ 125 บอส: ตัวตั้งค่าผิดพลาด '+C.err+' '+(C.last||''));Object.keys(C.L).forEach(k=>{const d=MD[k];if(d&&d.def<C.L[k].def)o.push('รอบ 125 บอส: ป้องกัน '+k+' ถูกเปลี่ยนกลับ');if(d&&d.hp!==C.L[k].hp)o.push('รอบ 313 บอส: เลือด '+k+' ถูกเปลี่ยนกลับ')})}catch(e){o.push('รอบ 125 บอส ตัวตรวจพัง '+e.message)}return o});
})()}catch(e){console.error('R125B',e);try{bugLog('รอบ 125 บอส','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002070]

//#region [game 002080] รอบ 125 (20 พ.ย. 2569): ผู้เล่นพลังใกล้กันตีกันไม่ตาย (ตัวคำนวณอยู่ที่ pvpFloor125 ใ…
/* รอบ 125 (20 พ.ย. 2569): ผู้เล่นพลังใกล้กันตีกันไม่ตาย (ตัวคำนวณอยู่ที่ pvpFloor125 ในระบบต่อสู้ผู้เล่น) ข่าว คู่มือ ตัวตรวจ */
try{(()=>{
 CHK.push(()=>{const o=[];try{/* รอบ 304: ขั้นต่ำความเสียหายรอบ 125 (pvpFloor125) ถูกแทนด้วยสูตรเดียว PW304 ส่วน 003020 ตัวตรวจนี้เฝ้าเรื่องเดิม: ผู้เล่นพลังเท่ากันต้องตีกันตายได้ */const t=PWT304[Math.min(S.step|0,PWT304.length-1)];if(typeof pw304In!=='function'||!t)o.push('รอบ 125: ตัวคิดความเสียหายสู้ผู้เล่นหาย');else{const v=PW304.hit(mhp()/33.3/.6,S.step,S.step,t[1],1,0);if(!(v>=mhp()*.005))o.push('รอบ 125: ผู้เล่นพลังเท่ากันตีกันแทบไม่ลด '+v)}}catch(e){o.push('รอบ 125 ตัวตรวจพัง '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-20',c:[C_FIX],gd:'r125',h:'สู้ผู้เล่น พลังใกล้กันตีกันตายได้จริงแล้ว ผู้ที่พลังสูงกว่าได้เปรียบชัด รอบ 125',b:[
  'เดิมผู้ฝึกตนพลังรวมหลายหมื่นล้านตีกันแทบไม่ลด เพราะความเสียหายถูกป้องกันหักเหลือไม่กี่ส่วนร้อย แล้วผู้ที่พลังต่ำกว่าถูกหักอีกชั้น ตีหนึ่งครั้งได้น้อยกว่าเลือดที่ฟื้นเอง จึงยืนคุยกันได้สบาย',
  'ตอนนี้ทุกการตีผู้เล่นมีขั้นต่ำตามเลือดสูงสุดของผู้ถูกตี พลังเท่ากัน ตีธรรมดาครั้งละราว 3 ส่วนร้อยของเลือด วิชาแรงได้มากกว่าตามความแรงของวิชา สูงสุด 4 เท่า',
  'พลังรวมสูงกว่า ตีแรงขึ้นตามสัดส่วนยกกำลังสอง สูงสุด 4 เท่า พลังต่ำกว่า ตีเบาลงตามสัดส่วนยกกำลังสาม เช่น 4 หมื่นล้าน ตี 5 หมื่นล้าน ได้ราวครึ่งหนึ่ง ส่วน 5 หมื่นล้านตี 4 หมื่นล้าน แรงขึ้นราวหนึ่งเท่าครึ่ง',
  'สัตว์อสูรและผู้ติดตามที่ตีผู้เล่น มีขั้นต่ำครั้งละราว 1 ส่วนร้อยของเลือด คิดตามพลังรวมของเจ้าของแบบเดียวกัน','เกราะปราณยังลดความเสียหายครึ่งหนึ่งเหมือนเดิม ขั้นใหญ่ต่ำกว่ายังตีผู้ที่ขั้นใหญ่สูงกว่าได้เบามากเหมือนเดิม']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-20',c:[C_MAP],gd:'r125',h:'บอสทุกตัวไม่สะกดพลังผู้ฝึกตนแล้ว แต่ป้องกันหนา ตีไกล ตีแรง ไล่ตาม และมีท่าพิเศษที่แรงกว่าเดิม รอบ 125',b:[
  'เดิมไม่ครบตี้ ปราณคุ้มกันบอสสะกดพลังโจมตีเหลือสองในพัน ครบตี้กลับคูณแรงตามจำนวนคน ผู้ฝึกตนที่อัปครบล้มบอสได้ในไม่กี่วินาที ส่วนผู้ที่ขั้นสูงกว่าบอสเกินสามขั้นบอสตีแทบไม่เข้า ตอนนี้แก้ทั้งหมดแล้ว',
  'บอสไม่สะกดพลังใครอีก ใครตีก็เข้าเต็มแรงของตน แต่บอสมีป้องกันหนามาก ผู้ฝึกตนที่อัปครบทุกอย่างขั้นเดียวกับบอส สู้คนเดียวใช้เวลาอย่างน้อยราว 5 นาที บอสดินแดนใจกลางเหนียวกว่าราว 3 เท่า บอสใจกลางดินแดนลับเหนียวกว่านั้นอีก',
  'รวมทีม ผู้ติดตาม และสัตว์อสูร ช่วยกันตี ความเสียหายของทุกคนนับรวมกันจริง (เดิมนับของเพื่อนได้ไม่เกินพันล้าน) ยิ่งทีมแกร่งยิ่งล้มเร็ว',
  'บอสตีเป็นจังหวะ 3 ถึง 4 วินาทีต่อครั้ง ตีไกลได้ 15 ถึง 30 ก้าวตามความเก่ง ยิ่งใกล้ยิ่งแรง ติดตัวแรงที่สุด สุดระยะเบาลงเหลือราวหนึ่งในสาม บอสยิงไปพลางไล่ตามเข้าหาไปพลาง วิ่งอ้อมซ้ายขวารักษาระยะจะโดนเบาลง',
  'ท่าพิเศษของบอสแรงขึ้นอีกราว 1.6 เท่า บอสตั้งท่าเตือนก่อนเสมอ ถอยออกจากจุดที่ยืน 3 ก้าวจะหลบพ้น ผู้ที่อัปครบขั้นเดียวกับบอสถ้าไม่หลบ ไม่กดเกราะปราณ และไม่รักษาตัว จะเกือบตายหรือตายก่อนบอสล้ม',
  'ป้องกันของบอสคิดตามสูตรป้องกันจริง เกราะและป้องกันของเจ้ายิ่งหนายิ่งโดนเบา พิษของบอสก็ลดตามป้องกันด้วย']})}catch(e){}
 try{const G=()=>[{t:'สู้ผู้เล่น รอบ 125 วันที่ 20 พฤศจิกายน'},{t:'พลังรวมเท่ากัน ตีธรรมดาครั้งละราว 3 ส่วนร้อยของเลือดคู่ต่อสู้ ราว 30 ครั้งล้มกันได้ วิชาแรงล้มเร็วกว่า'},{t:'พลังรวมสูงกว่า ได้เปรียบชัด ตีแรงขึ้นสูงสุด 4 เท่า พลังต่ำกว่า ตีเบาลงตามสัดส่วน ครึ่งหนึ่งของคู่ต่อสู้ตีได้ราวหนึ่งในแปด'},{t:'อัปพลังทุกทาง หลอม จารึก ชุบร่าง สำนัก ทำให้พลังรวมขึ้น จึงตีแรงขึ้นและโดนเบาลงในการสู้ผู้เล่นจริง'},{t:'ไม่อยากสู้ กด Shift F3 เลือกโหมดสันติภาพ ใช้ไม่ได้ในดินแดนลับและสงครามสำนัก'},{t:'บอส รอบ 125: บอสไม่สะกดพลัง แต่ป้องกันหนา อัปครบขั้นเดียวกับบอสสู้คนเดียวอย่างน้อยราว 5 นาที รวมทีม ผู้ติดตาม สัตว์อสูร ล้มเร็วขึ้น'},{t:'บอสตีทุก 3 ถึง 4 วินาที ตีไกล 15 ถึง 30 ก้าว ยิ่งใกล้ยิ่งแรง บอสไล่ตามเข้าหา วิ่งอ้อมซ้ายขวารักษาระยะจะโดนเบาลง'},{t:'บอสตั้งท่าเตือนก่อนใช้ท่าพิเศษที่แรงกว่าปกติ ถอยออก 3 ก้าวหลบได้ กดเกราะปราณลดความเสียหายครึ่งหนึ่ง และใช้วิชารักษาตัว ไม่อย่างนั้นอาจตายก่อนบอสล้ม'}];
  try{GUIDE.r125=G}catch(e){}try{window.__GOPEN.r125=()=>{try{menu('คู่มือสู้ผู้เล่นและบอส รอบ 125',G().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}}catch(e){}
})()}catch(e){console.error('R125',e);try{bugLog('รอบ 125','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002080]

//#region [game 002150] รอบ 161 (22 พ.ย. 2569): ตรวจและแก้การต่อสู้ทั้งหมด (ผู้บงการสั่ง โปรเจกต์ใหญ่ที่สุด)…

/* ===== รอบ 161 (22 พ.ย. 2569): ตรวจและแก้การต่อสู้ทั้งหมด (ผู้บงการสั่ง โปรเจกต์ใหญ่ที่สุด) =====
   ส่วนที่แก้ในฟังก์ชันต้นฉบับ: ตัวพูดข้อความ (CRITNOW สรุปการโดนตี) / strike และฟันซ้ำ (dmgSay) / die (HOOK.onDie) / ระบบต่อสู้ผู้เล่นรอบ 11 (pvpDmgIn ผลการตี แจ้งตาย ตัวติดตามคู่ต่อสู้ บอทประลองจำลอง)
   ทัณฑ์สายฟ้าของผู้เล่นและผู้ติดตาม (ไม่ต้องรวมพลัง) / วิชาสายฟ้า 9 วิชา (ไม่มี ct) / บันทึกข้อความรอบ 37 (ย้ายออกนอกส่วนเกม อ่านแบบเลื่อน)
   บล็อกนี้: ผูกปุ่ม Shift Z และอัญประกาศ ครบทั้งคีย์บอร์ด แผงปุ่มสัมผัส เมนูโทรศัพท์ / ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH / คู่มือ U และข่าว F5 */
try{(()=>{
 const LIGHT161=['thunder_deity18','thpalm','thunderfall','thunder_chain','thunder_lance','thunder_judgment','thunder_soul','thunder_realm','void_thunder'];
 A.dmgMode=function(){const n=(dmgMode()+1)%3;S.dmgN=n;try{save()}catch(e){}say('การอ่านความเสียหายที่เจ้าตี '+DMGM[n]+' กด Shift Z เปลี่ยน',1)};
 if(KEYS['S+z']&&KEYS['S+z']!=='dmgMode')bugLog('รอบ 161','ปุ่ม Shift Z ชนกับ '+KEYS['S+z']);KEYS['S+z']='dmgMode';
 if(KEYS.Quote&&KEYS.Quote!=='logRead')bugLog('รอบ 161','ปุ่มอัญประกาศชนกับ '+KEYS.Quote);KEYS.Quote='logRead';KEYS["'"]='logRead';
 MAIN.push(['อ่านบันทึกข้อความแบบเลื่อน ทีละข้อความ (ปุ่มอัญประกาศ)','Quote'],['การอ่านความเสียหาย ตัวเลข ปิด หรือแบบเดิม (Shift Z)','S+KeyZ']);
 const pb=(txt,lab,code)=>{const P=$('pad');if(!P||P.querySelector('[data-code="'+code+'"]'))return;const b=document.createElement('button');b.tabIndex=-1;b.dataset.code=code;b.onmousedown=e=>e.preventDefault();b.textContent=txt;b.setAttribute('aria-label',lab);b.onclick=()=>{if(mode==='input')return;handle({code:code.replace('S+',''),shiftKey:code.startsWith('S+')});render()};P.appendChild(b)};
 pb('อ่านบันทึก','ปุ่ม อ่านบันทึกข้อความแบบเลื่อน ลูกศรขึ้นลงทีละข้อความ','Quote');pb('อ่านดาเมจ','ปุ่ม เปลี่ยนการอ่านความเสียหาย ตัวเลข ปิด หรือแบบเดิม','S+KeyZ');
 try{renderMob()}catch(e){}
 const bad161=()=>{const o=[];
  LIGHT161.forEach(id=>{const k=SK[id];if(!k)o.push('รอบ 161: ไม่พบวิชาสายฟ้า '+id);else if(k.ct>0)o.push('รอบ 161: วิชาสายฟ้า '+id+' ยังต้องรวมพลัง')});
  if(TR_CHARGE!==0)o.push('รอบ 161: ทัณฑ์สายฟ้ายังมีเวลารวมพลัง');if(!(TR_GAP>=2000&&TR_GAP<=8000))o.push('รอบ 161: ช่วงเว้นระหว่างสายฟ้าผิด '+TR_GAP);
  if(TB.on&&TB.ph==='charge')o.push('รอบ 161: ทัณฑ์สายฟ้าค้างในช่วงรวมพลัง');
  try{const N7=window.__NL77,TX=N7&&N7.tx84;if(TX&&TX.on&&TX.ph==='charge')o.push('รอบ 161: ทัณฑ์ผู้ติดตามค้างในช่วงรวมพลัง')}catch(e){}
  if(S.dmgN!=null&&S.dmgN!==0&&S.dmgN!==1&&S.dmgN!==2)o.push('รอบ 161: ค่าการอ่านความเสียหายผิดรูป');
  if(KEYS['S+z']!=='dmgMode'||typeof A.dmgMode!=='function')o.push('รอบ 161: ปุ่ม Shift Z ไม่ได้ผูกกับการอ่านความเสียหาย');
  if(KEYS.Quote!=='logRead'||KEYS["'"]!=='logRead'||typeof A.logRead!=='function')o.push('รอบ 161: ปุ่มอัญประกาศไม่ได้ผูกกับการอ่านบันทึก');
  const L=document.getElementById('logall'),ap=$('app');if(!L)o.push('รอบ 161: ไม่พบบันทึกข้อความ');else{if(ap&&ap.getAttribute('role')==='application'&&ap.contains(L))o.push('รอบ 161: บันทึกข้อความอยู่ในส่วนเกม โปรแกรมอ่านหน้าจอเลื่อนอ่านไม่ได้');if(L.getAttribute('aria-live')!=='off')o.push('รอบ 161: บันทึกข้อความเปิดการอ่านอัตโนมัติอยู่ จะพูดทับกัน')}
  if(!MAIN.some(m=>m[1]==='Quote')||!MAIN.some(m=>m[1]==='S+KeyZ'))o.push('รอบ 161: เมนูโทรศัพท์ไม่มีปุ่มใหม่');
  const P=$('pad');if(!P||!P.querySelector('[data-code="Quote"][aria-label]')||!P.querySelector('[data-code="S+KeyZ"][aria-label]'))o.push('รอบ 161: แผงปุ่มสัมผัสไม่มีปุ่มใหม่');
  if(DMGN.err>5)o.push('รอบ 161: ตัวอ่านความเสียหายผิดพลาด '+DMGN.err+' ครั้ง ล่าสุด '+DMGN.last);
  const LR=window.__LR161;if(!LR)o.push('รอบ 161: ตัวอ่านบันทึกแบบเลื่อนหาย');else if(LR.err>5)o.push('รอบ 161: ตัวอ่านบันทึกผิดพลาด '+LR.err+' ครั้ง');
  if(!(window.__CRITNOW instanceof RegExp))o.push('รอบ 161: ตัวเลือกข้อความด่วนหาย');else{['ต่อสู้ผู้เล่น: เจ้าฆ่า ก แล้ว','ต่อสู้ผู้เล่น: เจ้าถูก ก ฆ่า ฟื้นที่ลานเกิดหมู่บ้านลำธารใส','คู่ต่อสู้ ก หายไปจากการเชื่อมต่อ'].forEach(t=>{if(!window.__CRITNOW.test(t))o.push('รอบ 161: ข้อความด่วนไม่ถูกพูดทันที '+t)})}
  if(typeof window.__PVP161!=='object')o.push('รอบ 161: ระบบติดตามคู่ต่อสู้หาย');
  return o};
 CHK.push(()=>{try{return bad161()}catch(e){return['รอบ 161 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{bad161().forEach(m=>is.push(m))}catch(e){is.push('รอบ 161 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
  if(S.dmgN!=null&&S.dmgN!==0&&S.dmgN!==1&&S.dmgN!==2){delete S.dmgN;fx.push(['dm161','ค่าการอ่านความเสียหายผิดรูป ตั้งเป็นตัวเลขล้วนแล้ว'])}
  if(KEYS['S+z']!=='dmgMode'){KEYS['S+z']='dmgMode';fx.push(['dk161','ผูกปุ่ม Shift Z กับการอ่านความเสียหายใหม่แล้ว'])}
  if(KEYS.Quote!=='logRead'||KEYS["'"]!=='logRead'){KEYS.Quote='logRead';KEYS["'"]='logRead';fx.push(['lk161','ผูกปุ่มอัญประกาศกับการอ่านบันทึกใหม่แล้ว'])}
  try{const L=document.getElementById('logall'),ap=$('app');if(L&&ap&&ap.getAttribute('role')==='application'&&ap.contains(L)&&ap.parentNode){const h=L.previousSibling;ap.parentNode.insertBefore(L,ap.nextSibling);if(h&&h.nodeType===1&&h.getAttribute('aria-hidden')==='true')ap.parentNode.insertBefore(h,L);fx.push(['lm161','ย้ายบันทึกข้อความออกนอกส่วนเกมแล้ว'])}if(L&&L.getAttribute('aria-live')!=='off'){L.setAttribute('aria-live','off');fx.push(['la161','ปิดการอ่านอัตโนมัติของบันทึกแล้ว'])}}catch(e){}
  try{if(TB.on&&TB.ph==='charge'){tribStrike();fx.push(['tb161','ทัณฑ์สายฟ้าค้างในช่วงรวมพลัง ฟาดต่อให้แล้ว'])}}catch(e){}});
 const GL=()=>[{t:'ของใหม่และที่แก้วันที่ 22 พฤศจิกายน รอบ 161 ตรวจและแก้การต่อสู้ทั้งหมด'},
  {t:'สู้กันแล้วคู่ต่อสู้หายวับ ไม่รู้ว่าใครตาย: สาเหตุคือข้อความแพ้ชนะมาจากเครือข่าย และถูกเก็บไว้รอจนกว่าเจ้าจะหยุดกดปุ่ม ถ้ายังกดตีอยู่ข้อความหมดอายุก่อนได้พูด ตอนนี้ผลแพ้ชนะ การตาย และคู่ต่อสู้หายไป พูดทันทีเสมอ'},
  {t:'คู่ต่อสู้ที่เพิ่งสู้กับเจ้าใน 30 วินาที ถ้าหายไป เกมบอกว่าเกิดอะไร ตายเพราะอสูร ทัณฑ์ หรือผู้เล่นคนอื่น ออกจากที่นี่ไปที่ไหน ออฟไลน์หรือเน็ตหลุด ไปไกลเกินระยะ เคลื่อนย้ายพริบตา หรือแพ้ในสนามประลองแล้วไปฟื้นอยู่ทางไหนห่างกี่ก้าว คนที่ไม่ได้สู้กับเจ้าไม่ถูกประกาศ'},
  {t:'ตีผู้เล่นแล้วรู้ความเสียหายจริง เครื่องของผู้ถูกตีคิดป้องกันเสร็จแล้วส่งตัวเลขกลับมา แบบเดิมบอกเลือดที่เหลือของเขาเป็นเปอร์เซ็นต์ด้วย ถ้าเขายังใช้เกมรุ่นเก่า เกมอ่านข้อความแบบเดิม'},
  {t:'การอ่านความเสียหายที่เจ้าตีมี 3 แบบ กด Shift Z เปลี่ยน หรือเลือกในเมนู F6 / ตัวเลขล้วน (ค่าเริ่มต้น) อ่านแค่ตัวเลข ไม่บอกชื่อวิชาและเป้า ตีรัวก็ได้ยินตัวเลขต่อกัน เทียบได้ทันทีว่าเป้าไหนป้องกันสูงหรือต่ำ / แบบเดิม บอกชื่อวิชา เป้า ความเสียหาย เลือดที่เหลือ / ปิด ไม่อ่านความเสียหาย การสังหารและของที่ได้ยังอ่านตามปกติ'},
  {t:'ระหว่างกดตีรัวๆ ทุก 3 วินาทีเกมต่อท้ายว่าโดนตีกี่ครั้งและเลือดเหลือเท่าไร เดิมไม่ได้ยินเลยจนกว่าจะหยุดกด'},
  {t:'คนที่ยืนนิ่งรับการตี หรือหน้าจอโทรศัพท์ดับ เดิมกลายเป็นเป้าที่ตีไม่ได้ชั่วขณะ ตีแล้วฟันลม ตอนนี้ตีได้ตามปกติ'},
  {t:'วิชาสายฟ้าทุกวิชาปล่อยได้ทันทีไม่ต้องรวมพลัง ฝ่ามืออัสนี สายฟ้าฟาดหมู่ โซ่อัสนีพันลี้ หอกอัสนีทองคำ อัสนีพิพากษาแก่นทอง อัสนีวิญญาณสลายภพ อาณาเขตอัสนีวิญญาณ อัสนีเทพแปลงกายถล่มภพ ฉีกฟ้าแยกดิน'},
  {t:'ทัณฑ์สายฟ้าไม่ต้องรวมพลังแล้ว หลังเมฆรวม 6 วินาที สายฟ้าฟาดต่อกันทุก 4 วินาที ระหว่างรอแต่ละสายใช้วิชาโจมตีสู้ลดความแรงสายถัดไปได้ กินโอสถ เปิดโล่ปราณได้ ผู้ติดตามและสัตว์อสูรรับทัณฑ์แบบเดียวกัน'},
  {t:'บันทึกข้อความเลื่อนอ่านได้ตรงๆ กดปุ่มอัญประกาศ (ตัว ง บนแป้นไทย ข้างปุ่ม Enter) ไปข้อความล่าสุด ลูกศรขึ้นลงทีละข้อความ Home End ไปต้นท้าย Page Up Page Down ทีละ 10 ข้อความ กด Escape หรืออัญประกาศอีกครั้งกลับเข้าเกม บนคอมพิวเตอร์ผู้ใช้ NVDA เลื่อนอ่านด้วยโหมดอ่านเอกสารได้เลย บนโทรศัพท์กดปุ่ม อ่านบันทึก แล้วปัดอ่านต่อ ข้อความใหม่อยู่ล่างสุด เวลาอยู่ท้ายข้อความ ปุ่มวงเล็บเหลี่ยมแบบเดิมยังใช้ได้'},
  {t:'บอทประลองจำลองทำงานเบื้องหลังทุก 4 วินาที สร้างผู้ฝึกตนสมมติทุกขั้นให้ตีกันด้วยสูตรเดียวกับของจริง ตรวจว่าความเสียหายเป็นตัวเลขจริงทุกครั้ง พลังเท่ากันต้องจบได้ ผู้ที่แข็งแกร่งกว่าต้องฆ่าได้เร็วกว่า ผู้ที่อ่อนกว่าต้องไม่ได้เปรียบ ถ้าผิดเกมบันทึกบั๊กเอง'}];
 try{GUIDE.r161=GL}catch(e){}try{(window.__GOPEN=window.__GOPEN||{}).r161=()=>{try{menu('คู่มือรอบ 161 การต่อสู้ การอ่านความเสียหาย สายฟ้า และบันทึกข้อความ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-22',c:[C_FIX],gd:'r161',h:'ตรวจและแก้การต่อสู้ทั้งหมด คู่ต่อสู้หายวับ อ่านความเสียหายเป็นตัวเลข สายฟ้าไม่ต้องรวมพลัง บันทึกข้อความเลื่อนอ่านได้ รอบ 161',b:GL().map(x=>x.t)})}catch(e){}
 try{TIPS.push('กด Shift Z เลือกการอ่านความเสียหาย ตัวเลขล้วน ปิด หรือแบบเดิม กดปุ่มอัญประกาศเลื่อนอ่านบันทึกข้อความทีละข้อความ')}catch(e){}
})()}catch(e){console.error('R161',e);try{bugLog('รอบ 161','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002150]

//#region [game 002240] รอบ 171 (23 พ.ย. 2569 ผู้บงการสั่ง): อสูรธรรมดาโหดขึ้น (ตัวตั้งค่าอยู่ใน __BC125 cal…
/* ===== รอบ 171 (23 พ.ย. 2569 ผู้บงการสั่ง): อสูรธรรมดาโหดขึ้น (ตัวตั้งค่าอยู่ใน __BC125 cal ส่วน LN) / ข่าว F5 คู่มือ U ประกาศ F4 ===== */
try{(()=>{
 const GL=()=>[{t:'ของใหม่วันที่ 23 พฤศจิกายน รอบ 171 อสูรโหดขึ้น'},
  {t:'อสูรทั่วไปทุกชนิดตีหนักขึ้นและเหนียวขึ้นตามขั้นพลังของแผนที่ ผู้ฝึกตนต้องรีบพัฒนาตนเอง เดิมขั้นสูงฟันอสูรตายในหนึ่งหรือสองครั้ง และแทบไม่โดนตี'},
  {t:'ผู้ที่อัปครบทุกอย่างขั้นเดียวกับอสูร ใช้เวลาราว 5 วินาทีต่อตัว โดนตีราว 1 ส่วนร้อยของเลือดทุก 2 วินาที ผู้ที่อุปกรณ์และพลังราวครึ่งหนึ่ง ใช้ราว 10 วินาที โดนราว 3 ส่วนร้อย ผู้ที่อัปไว้ราวหนึ่งในสี่ ใช้ราว 20 วินาที โดนราว 10 ส่วนร้อยต่อครั้ง'},
  {t:'โดนหลายตัวพร้อมกันอันตรายมาก ฟังเสียงอสูรรอบตัว ใช้เกราะปราณ โอสถ และถอยออกเมื่อเลือดลด'},
  {t:'อสูรตีครั้งเดียวไม่เกิน 20 ส่วนร้อยของเลือดสูงสุด รอดอย่างน้อย 5 ครั้งเสมอ ไม่มีใครตายทีเดียว'},
  {t:'ผู้เริ่มเล่นใหม่ แผนที่ขั้น 5 ลงมาเท่าเดิม ค่อยๆ โหดขึ้นจนเต็มที่ที่แผนที่ขั้น 30 ขึ้นไป เลือดอสูรเท่าเดิม ความเหนียวมาจากป้องกันของอสูร พลังโจมตีของเจ้าสูงขึ้นเท่าไร ฟันเข้ามากเท่านั้น'},
  {t:'สัตว์อสูรคู่กายสู้อสูรด้วยค่าเดิม ไม่โดนตีหนักขึ้น บอสยังเหมือนรอบ 168'}];
 try{GUIDE.r171=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r171=()=>{try{menu('คู่มือรอบ 171 อสูรโหดขึ้น',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-23',c:[C_MAP],gd:'r171',h:'อสูรทั่วไปโหดขึ้นมาก ตีหนักและเหนียวตามขั้นพลัง รีบพัฒนาตนเอง รอบ 171',b:GL().map(x=>x.t)})}catch(e){}
 const TT='อสูรทั่วไปโหดขึ้น รอบ 171';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,GL().map(x=>x.t).filter(t=>!/^ของใหม่วันที่/.test(t))]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 CHK.push(()=>{const o=[];try{const C=window.__BC125;if(!C||typeof C.simN!=='function')o.push('รอบ 171: ไม่พบตัวตั้งค่าอสูรธรรมดา')}catch(e){o.push('รอบ 171 ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd171','ใส่เรื่องรอบ 171 ในคู่มือละเอียดคืน'])}catch(e){}});
})()}catch(e){console.error('R171',e);try{bugLog('รอบ 171','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002240]

//#region [game 002280] รอบ 184 ส่วน B (27 พ.ย. 2569 ผู้บงการสั่ง: ทำเรื่องที่ค้างไว้ต่อ ทำตามเกมระดับโลก ตร…

/* ===== รอบ 184 ส่วน B (27 พ.ย. 2569 ผู้บงการสั่ง: ทำเรื่องที่ค้างไว้ต่อ ทำตามเกมระดับโลก ตรวจสอบดีๆ ห้ามมั่ว): ต่อสู้ผู้เล่น =====
   รายงานตรวจ claude/round-183-audit.md ส่วน ข
   2.1 ตัวกันตีรัวเดิม (applyHit รับ 8 ครั้งต่อวินาทีรวมทุกผู้ตี / unitHit 16 ครั้งรวมทุกคน) นับก่อนตรวจว่าผู้ตีมีตัวตนและอยู่ใกล้จริง
       สองคนรุมการตีหายครึ่งหนึ่ง สามคนรุมหายสองในสาม บัญชีที่อยู่ไกลส่งการตีปลอมแทรกจนการตีจริงหายหมดได้
       แก้: นับหลังตรวจผู้ตีครบแล้วเท่านั้น และนับแยกรายผู้ตีแบบถังโควตา (token bucket แบบเกมออนไลน์ทั่วไป)
        ผู้เล่นตีเจ้า คนละ 10 ครั้งต่อวินาที สะสมได้ 20 ครั้ง (ใช้วิชาเร็วสุดจริง 8.3 ครั้งต่อวินาที เผื่อเน็ตส่งมาเป็นชุดราว 2 วินาที)
        หน่วยรบของคนหนึ่ง (ศิษย์ สัตว์อสูร) ตีเจ้า 30 ครั้งต่อวินาที สะสม 60 (ศิษย์ 25 คนตีคนละราว 0.8 ครั้งต่อวินาที)
        ตีหน่วยรบของเจ้าแต่ละตัว ต่อคนตี 40 ครั้งต่อวินาที สะสม 80 (วิชากลุ่มโดนศิษย์ของเจ้าหลายคนพร้อมกัน แต่ละตัวโดนไม่เกิน 1 ครั้งต่อการตี)
        เพดานรวมกันเครื่องค้าง 500 ครั้งต่อวินาที สะสม 1000 แยกกองผู้เล่นกับกองหน่วยรบ (สูงกว่าการเล่นจริงมาก ใช้เฉพาะตอนมีคนยิงขยะท่วม)
       เกินแล้วไม่โดน ไม่แบน ไม่ล็อก นับไว้ในตัวตรวจ และตอบผู้ตีว่าการตีไม่เข้า (คนละไม่เกิน 1 ครั้งต่อ 5 วินาที กันเขียนฐานข้อมูลถี่)
   2.2 ไม่มีเพดานความเสียหาย ฝั่งผู้ถูกตีเชื่อตัวเลขของผู้ตีทั้งหมด ส่งค่าที่แก้โค้ดครั้งเดียวตายทันทีไม่ว่าขั้นไหน
       แก้: เพดานต่อครั้ง = ความเสียหายสูงสุดที่เป็นไปได้จริงตามสูตรเกม ของผู้เล่นขั้นที่ผู้ตีอ้าง ที่อัปทุกอย่างเต็มพร้อมกัน
        (อุปกรณ์ดีสุดทุกช่องหลอมเต็มจารึกเต็ม ชุดร้านหยกระดับตำนาน อาวุธหนัก วิญญาณตำนานค่าเต็ม 8 ช่อง อาหาร สำนักและตำแหน่งดีสุด ใจยุทธ์ทุกขั้น
         ฝืนลิขิตฟ้า เผาโลหิต หลอมกายจิตสัมผัสเต็มตามขั้น ชุดสมบูรณ์ ตาน้ำวิญญาณบ้านระดับ 6 แต้มสงครามสำนักเต็ม ชุบร่างทุกธาตุเต็ม ฉายาแรงสุด คฤหาสน์
         ตำหนักเทพ 9 หลัง วิชาแรงสุดที่ขั้นนั้นใช้ได้ ฝึกวิชาเต็มตามขั้น หมัดรัวหลายระลอก สุ่มสูงสุด) x 1.25 กันพลาดเผื่อสูตรเกมเปลี่ยน
        พลังรวมที่ผู้ตีอ้าง (ใช้คิดตัวคูณพลังรบ) มีเพดานแบบเดียวกัน / สัตว์อสูรและศิษย์มีเพดานตามสูตรของตัวเอง
        เกินเพดาน = นับเท่าเพดาน (คนแรงกว่ายังตีเต็มแรงตามกติกา ไม่ได้ลดใคร) / ทุกเครื่องเทียบค่าจริงของตัวเองกับเพดานตลอด ถ้าสูตรพลาด ตัวตรวจฟ้องก่อนผู้เล่นจริงชนเพดาน
        ขั้นที่อ้าง (h.s) ไม่เกินขั้นสูงสุดของเกม และไม่เกินขั้นที่ตำแหน่งของผู้ตีแสดง + 1 (เพิ่งทะลวงขั้น) ใช้ทั้งเพดานและสูตร pvpDmgIn
        ยังเหลือ: คนที่แก้ขั้นในเซฟตัวเอง (saves/uid/st เขียนเองได้) อ้างขั้นสูงได้ทั้งในการตีและตำแหน่ง ต้องปิดที่กฎฐานข้อมูล (กลุ่ม 3) ฝั่งเครื่องทำได้แค่นี้
   ไม่แก้กฎฐานข้อมูล ไม่เพิ่มช่องใหม่ในการตี (กฎ pvp ห้ามช่องอื่น) ข้อความตอบผู้ตีใช้ช่อง k:1 x เดิม เกมรุ่นเก่าที่ได้รับไม่ทำอะไร */
try{(()=>{
 const X=window.__PV184={n:0,err:0,last:'',drop:{p:0,u:0,v:0,g:0},capN:{d:0,pw:0,P:0,p:0,f:0,s:0,lv:0},rep:0,qs:0,trip:0,tripT:0,tripMsg:'',ev:[],B:{p:{},u:{},v:{}},G:{tk:1000,t:0},GU:{tk:1000,t:0},RT:{},QT:{},sig:'',c:{},MG:1.25,self:null,W:[]};
 const er=(w,e)=>{X.err++;X.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog('รอบ 184',X.last)}catch(x){}};
 const F=v=>Math.round(+v||0).toLocaleString('en-US');
 /* ---------- ตัวคิดค่าสูงสุดที่เป็นไปได้ตามสูตรเกม (ทุกขั้น เก็บผลไว้ คิดใหม่เมื่อตารางไอเทม วิชา หรือขั้นเปลี่ยน) ---------- */
 const cl=st=>Math.max(0,Math.min(R.length-1,Math.floor(+st)||0));
 const tierOf=st=>Math.max(0,Math.min(4,Math.floor(st/10)));
 const pgOf=st=>Math.min(15,3*(Math.min(4,Math.floor(st/10))+1));/* หลอมกาย จิตสัมผัส ฝึกได้ถึง pgCap ของขั้นใหญ่ (สูงสุด 15) */
 const trOf=st=>1+.05*Math.min(10,1+Math.floor(st/6));/* ฝึกวิชา skCap ขั้นละ 5% สูงสุด 10 ขั้น */
 const ecapT=t=>(Array.isArray(ECAP)&&+ECAP[t])||25;
 const refV=(b,k,t,L)=>Math.round(b+Math.max(b*.1,(EMIN[k]&&EMIN[k][t])||0)*L);/* สูตรเดียวกับ eStat */
 const insV=(v,k,t)=>{const mn=(EMIN[k]&&EMIN[k][t])||0;return Math.round(v+(5+t)*Math.max(v*.04,mn*.6))};/* จารึกเต็ม insCap = 5 + ระดับของ */
 const full=(b,k,t)=>b>0?insV(refV(b,k,t,ecapT(t)),k,t):0;
 const okSl=(d,sl)=>sl==='wpn'?d.u==='eq':sl==='arm'?d.u==='arm':(d.u==='acc'&&d.slot===sl);
 const PK={arm:['def'],head:['def'],feet:['def'],belt:['def'],wrist:['atk'],ring:['atk'],neck:['atk','def'],wpn:['atk']};/* ค่าของชุดร้านหยกแต่ละช่อง (PSL) */
 const prmM=()=>{try{const T=window.__PRM126&&window.__PRM126.PTR;let m=0;(Array.isArray(T)?T:[]).forEach(x=>{if(x&&+x.m>m)m=+x.m});return m>0?m:3.5}catch(e){return 3.5}};
 const isPrm=id=>{try{const P=window.__PRM126;return !!(I[id]&&I[id].prm)||!!(P&&typeof P.isP==='function'&&P.isP(id))}catch(e){return !!(I[id]&&I[id].prm)}};
 const best=(st,sl,k)=>{let v=0,b=0;Object.keys(I).forEach(id=>{const d=I[id];if(!d||typeof d!=='object'||!okSl(d,sl)||isPrm(id))return;const L=+LV[id]||0;if(L>st)return;const base=+d[k]||0;if(!(base>0))return;
   let f=full(base,k,Math.max(0,Math.min(4,Math.floor(L/10))));if(sl==='wpn'&&k==='atk'){try{const h=+hvMulOf(id);if(h>1)f*=h}catch(e){}}if(f>v)v=f;if(base>b)b=base});
  if(b>0&&(PK[sl]||[]).includes(k)){const pv=full(Math.round(b*prmM()),k,tierOf(st));if(pv>v)v=pv}return v};
 const soulMx=(st,k)=>{let m=0;for(let s=0;s<=st;s++){try{const r=slRng(s,6),v=+(r&&r[k]&&r[k][1])||0;if(v>m)m=v}catch(e){}}return m};
 const foodMx=k=>{let m=0;Object.keys(I).forEach(id=>{const d=I[id],v=d&&d.fx&&+d.fx[k];if(v>m)m=v});return m};
 const ACS=()=>(Array.isArray(ACSK)?ACSK:[]);
 const pal=(st,r)=>st>=40?1+r*9:1;/* palB ตำหนักเทพ 9 หลัง ขั้น 40 ขึ้นไป */
 /* ตัวคูณสูงสุดของ sectB ทุกชั้นที่ห่อไว้ (ค่าคัดลอกจากโค้ดเดิม เลขบรรทัดดูบันทึกรอบ 184) */
 /* รอบ 195: ตัวคูณสงครามสำนักเต็มขั้น SWM = 1 + 0.02 x 200 = 5 (เดิมเขียนตายตัว 3) ป้องกันบวกขั้นละ 1 SWX = 200 (เดิม 100) อ่านจาก window.__SWUP ค่าเดียวกับระบบอัป
    ไม่มีค่าหรือค่าเสีย = ใช้ค่าของรอบ 195 (5 และ 200) ไม่ใช้ค่าที่ต่ำกว่า เพดานต่ำเกินจะตัดการตีของคนที่อัปจริง */
 const SWM=()=>{try{const U=window.__SWUP,m=1+(+U.PER)*(+U.MAX);return Number.isFinite(m)&&m>=3?m:5}catch(e){return 5}},SWX=()=>{try{const v=Math.floor(+window.__SWUP.MAX);return Number.isFinite(v)&&v>=100?v:200}catch(e){return 200}};X.swm=SWM;X.swx=SWX;
 const SBM={
  atk:st=>1.21*1.11*1.1*1.5*(1+.03*pgOf(st))*1.2*1.17*SWM()*1.98*1.13*1.1,/* สำนักกระบี่ตำแหน่งสูงสุด ใจยุทธ์ ฝืนลิขิตฟ้า เผาโลหิต จิตสัมผัส ชุดสมบูรณ์ ตาน้ำบ้าน 6 สงครามสำนัก ชุบร่าง ฉายา (ร้านหยก .10 บวกเทศกาล .03 รอบ 294) คฤหาสน์ */
  def:st=>1.35*1.1*1.3*(1+.03*pgOf(st))*1.2*1.2*SWM()*1.63*1.13,
  hp:st=>1.28*1.08*(1+.04*pgOf(st))*SWM()*1.68*1.13,
  qi:st=>1.28*1.05*(1+.03*pgOf(st))*1.68};
 const DBF=[3,10,25,50,90];
 const skAll=()=>{let m=0,ma=0;const by={};Object.keys(SK).forEach(id=>{const k=SK[id];if(!k||k.sp||k.passive||k.buff||k.heal)return;const v=(+k.m||1)*(+k.multi||1);if(v>ma)ma=v;const lv=SKT[id]?(+SKT[id].lv||0):0;by[id]=[lv,v]});return{ma,by}};
 const sigOf=()=>R.length+'|'+Object.keys(I).length+'|'+Object.keys(SK).length+'|'+prmM()+'|'+SWM()+'|'+SWX();/* รอบ 195: ตัวคูณสงครามสำนักเปลี่ยน = คิดเพดานใหม่ */
 let sigT=0;const fresh=()=>{const n=Date.now();if(n-sigT<5000&&X.sig)return;sigT=n;const s=sigOf();if(s!==X.sig){X.sig=s;X.c={};X.skA=null}};
 const skInfo=()=>{if(!X.skA)X.skA=skAll();return X.skA};
 const calc=st=>{st=cl(st);fresh();const c=X.c[st];if(c)return c;const r=R[st];
  const sa=soulMx(st,'a'),sd=soulMx(st,'d'),sh=soulMx(st,'h'),u=DBF[tierOf(st)],pg=pgOf(st);
  let gA=best(st,'wpn','atk')+8*sa,gD=best(st,'arm','def')+8*sd;ACS().forEach(sl=>{gA+=best(st,sl,'atk');gD+=best(st,sl,'def')});
  const atk=Math.round((r[0]+gA+foodMx('atk'))*SBM.atk(st)*pal(st,.08));
  const def=Math.round((5+gD+foodMx('def')+u*(1.5*pg+3*5+2*6+5)+SWX())*SBM.def(st)*pal(st,.05));/* fdB('def'): หลอมกาย ชุดสมบูรณ์ ตาน้ำ ห้องยุทธ์ แต้มสงครามป้องกันขั้นละ 1 (เต็ม 200 รอบ 195 เดิม 100) */
  const hp=Math.round((r[1]+8*sh)*SBM.hp(st)),qi=Math.round(r[2]*SBM.qi(st));
  const K=skInfo();let km=1;Object.keys(K.by).forEach(id=>{const q=K.by[id];if(q[0]<=st&&q[1]>km)km=q[1]});
  const sk=Math.max(km*trOf(st),st>=40?1.2*9:0,1);/* ตำหนักเทพทับซ้ำ 1.2 x 9 หลัง (ไม่ผ่านการฝึกวิชา) */
  let pet=0;try{const A=PETAPI9;if(A&&typeof A.atk==='function')Object.keys(MD).forEach(k=>{try{if(typeof A.ok==='function'&&!A.ok(k))return;const r0=MRM&&MRM[k]!=null?+MRM[k]:((MD[k]&&MD[k].lv)||1)-1;if(r0>st)return;const v=+A.atk({k,rm:st,st:20})||0;if(v>pet)pet=v}catch(e){}})}catch(e){}
  let pw=0;try{pw=POW123(atk,def,hp,qi,st)}catch(e){pw=atk+def*2+hp+qi}
  const MG=X.MG,o={st,atk,def,hp,qi,sk,pw,pet,
   capD:Math.round(atk*sk*1.1*MG)+1,/* ผู้เล่นตี (รวมวิชากลุ่ม หมัดรัว ตำหนักเทพ) */
   capF:Math.round(atk*K.ma*.6*SWM()*1.48*1.1*MG)+1,/* ศิษย์ผู้อาวุโส: โจมตีเจ้าสำนัก x วิชาแรงสุด x 0.6 x แต้มสงครามสำนักเต็ม (SWM 5 เท่า รอบ 195 เดิม 3) x ชุดร้านหยก 4 ชิ้น */
   capP:Math.round(Math.max(1,pet)*1.1*MG)+1,/* สัตว์อสูร ความแข็งแกร่ง +20 ขั้นเท่าเจ้าของ */
   capW:Math.round(pw*MG)+1};
  if(![o.capD,o.capF,o.capP,o.capW].every(v=>Number.isFinite(v)&&v>0))throw new Error('เพดานขั้น '+st+' ไม่ใช่ตัวเลข');
  X.c[st]=o;X.n++;return o};
 X.calc=calc;
 /* ---------- ถังโควตา ---------- */
 const take=(M,id,rate,burst,now)=>{let q=M[id];if(!q)q=M[id]={tk:burst,t:now};else{q.tk=Math.min(burst,q.tk+Math.max(0,now-q.t)*rate/1000);q.t=now}if(q.tk<1)return false;q.tk-=1;return true};
 const LIM={p:[10,20],u:[30,60],v:[40,80],g:[500,1000]};X.LIM=LIM;
 /* นับเหตุการณ์เป็นช่องละ 1 นาที เก็บ 10 ช่อง ตัวตรวจรายงานยอดจริงของ 10 นาทีล่าสุด (เดิมนับจากรายการ 40 เรื่องล่าสุด ยอดจึงขาด) */
 const bump=(k,f)=>{const m=Math.floor(Date.now()/60000),W=X.W;let b=W[W.length-1];if(!b||b.m!==m){b={m,c:{},f:{}};W.push(b);while(W.length&&W[0].m<=m-10)W.shift()}b.c[k]=(b.c[k]|0)+1;if(k!=='g'&&f){const q=String(f).slice(0,40);b.f[q]=(b.f[q]|0)+1}};
 /* ผู้ตีที่เกินบ่อยสุดไม่นับเครื่องรับไม่ไหว (g) เพราะคนที่ตีจังหวะนั้นอาจไม่ได้ส่งถี่เอง */
 const wsum=()=>{const m=Math.floor(Date.now()/60000),o={},F={};X.W.forEach(b=>{if(b.m>m-10){Object.keys(b.c).forEach(k=>{o[k]=(o[k]|0)+b.c[k]});Object.keys(b.f||{}).forEach(q=>{F[q]=(F[q]|0)+b.f[q]})}});let top='',tn=0;Object.keys(F).forEach(q=>{if(F[q]>tn){tn=F[q];top=q}});o.top=top;o.topN=tn;return o};X.wsum=wsum;
 const ev=(k,from,w)=>{const now=Date.now();try{bump(k,from)}catch(e){}X.ev.push({t:now,k,f:String(from||'').slice(0,40),w:String(w||'').slice(0,80)});if(X.ev.length>40)X.ev.shift()};
 /* kind p ผู้เล่นตีเจ้า / u หน่วยรบตีเจ้า / v ตีหน่วยรบของเจ้า (tg = รหัสหน่วยรบ) คืน '' = รับ / 'r' = ผู้ตีส่งถี่เกิน / 'g' = เครื่องรับไม่ไหว */
 X.gate=(kind,from,tg,now)=>{now=Number.isFinite(now)?now:Date.now();const L=LIM[kind]||LIM.p,M=X.B[kind]||X.B.p,key=kind==='v'?String(from)+'|'+String(tg||''):String(from);
  if(!take(M,key,L[0],L[1],now)){X.drop[kind]=(X.drop[kind]|0)+1;ev('r'+kind,from,tg);return 'r'}
  if(!take(X,kind==='p'?'G':'GU',LIM.g[0],LIM.g[1],now)){X.drop.g++;ev('g',from,tg);return 'g'}/* เพดานรวมแยกสองกอง ผู้เล่นตีเจ้า / หน่วยรบ (เหมือนเดิมที่แยกกัน) หน่วยรบจำนวนมากในสงครามจึงไม่แย่งโควตาการตีของผู้เล่น */
  return ''};
 /* ตอบผู้ตีว่าการตีไม่เข้า คนละไม่เกิน 1 ครั้งต่อ 5 วินาที */
 X.reply=from=>{try{const now=Date.now();if(now-(X.RT[from]||0)<5000)return;X.RT[from]=now;if(typeof HOOK.pvpMsg==='function'){HOOK.pvpMsg(from,'q|r');X.rep++}}catch(e){er('ตอบผู้ตี',e)}};
 /* ฝั่งผู้ตี: ได้รับแจ้งว่าการตีไม่เข้า */
 X.qGot=(from,nm,x,ttlF,dmF)=>{try{if(!/^q\|r$/.test(String(x)))return;const now=Date.now();if(now-(X.QT[from]||0)<5000)return;X.QT[from]=now;X.qs++;
   if(typeof dmF==='function'&&dmF()===2)return;const n=typeof ttlF==='function'?ttlF(from,nm):nm;say('การโจมตีบางครั้งไม่เข้า '+n+' เพราะส่งถี่เกินกำหนด',1)}catch(e){er('รับแจ้งตีไม่เข้า',e)}};
 /* เพดาน: src '' ผู้เล่นตีเจ้า / P ผู้เล่นตีหน่วยรบ / p สัตว์อสูร / f ศิษย์ผู้อาวุโส คืน {d,att} ค่าใหม่ (ไม่แก้ของเดิม) */
 /* ขั้นที่ใช้คิด = ขั้นที่ผู้ตีอ้าง แต่ไม่เกินขั้นสูงสุดของเกม และไม่เกินขั้นที่ตำแหน่งของผู้ตีแสดงอยู่ + 1 (เผื่อเพิ่งทะลวงขั้นก่อนตำแหน่งส่งรอบใหม่)
    ไม่มีขั้นในตำแหน่ง (ซ่อนไว้ หรือข้อมูลตำแหน่งทั้งเกมที่ไม่มีขั้น) = ใช้ขั้นที่อ้างอย่างเดียว / ใช้ทั้งเพดานและสูตรความเสียหาย (h ชุดใหม่ ไม่แก้ของเดิม) */
 X.cap=(d,h,att,src)=>{const o={d,att,h};try{const mx=R.length-1,s0=Math.max(0,Math.floor(+(h&&h.s))||0);let se=Math.min(mx,s0);
   const lv=att?+att.lv:NaN;if(Number.isFinite(lv)&&lv>=0&&se>Math.floor(lv)+1){se=Math.floor(lv)+1;X.capN.lv++;ev('cl',att&&att.id,'อ้างขั้น '+s0+' ตำแหน่งแสดงขั้น '+Math.floor(lv))}else if(s0>mx){X.capN.s++;ev('cs',att&&att.id,'อ้างขั้น '+s0+' เกินขั้นสูงสุด')}
   if(h&&typeof h==='object'&&se!==(+h.s))o.h=Object.assign({},h,{s:se});const c=calc(se);const cd=src==='p'?c.capP:src==='f'?c.capF:c.capD;
   if(Number.isFinite(cd)&&cd>0&&d>cd){o.d=cd;const k=src||'d';X.capN[k]=(X.capN[k]|0)+1;ev('c'+k,att&&att.id,'ขั้น '+c.st+' '+F(d)+' > '+F(cd))}
   const pw=+(att&&att.pw)||0;if(Number.isFinite(c.capW)&&pw>c.capW){o.att=Object.assign({},att,{pw:c.capW});X.capN.pw++;ev('cw',att&&att.id,'ขั้น '+c.st+' พลัง '+F(pw)+' > '+F(c.capW))}}catch(e){er('คิดเพดาน',e)}pw304See(o,h,att,src);/* รอบ 317 */return o};
 /* ตัวเตือนล่วงหน้า (ฝั่งผู้ตี): ความเสียหายจริงของเครื่องนี้เกินค่าสูงสุดตามสูตร (ยังไม่คูณกันพลาด) แปลว่าตัวคิดเพดานตามสูตรเกมไม่ทัน */
 const trip=(w)=>{X.trip++;X.tripMsg=w;const now=Date.now();if(now-X.tripT>600000){X.tripT=now;try{bugLog('รอบ 184',w)}catch(e){}}};
 X.sendChk=body=>{try{if(!body||body.d===undefined)return;const x=typeof body.x==='string'?body.x:'';if(/^[hr]\|/.test(x))return;const v=(+body.d||0)*Math.pow(10,+body.e||0),c=calc(S.step|0),src=x.charAt(0)==='p'?'p':x.charAt(0)==='f'?'f':'';
   const lim=(src==='p'?c.capP:src==='f'?c.capF:c.capD)/X.MG;if(v>lim*1.000001+1)trip('ความเสียหายที่เครื่องนี้ส่ง '+F(v)+' เกินค่าสูงสุดตามสูตรของขั้น '+c.st+' ('+F(lim)+') ต้องปรับตัวคิดเพดานรอบ 184')}catch(e){er('ตรวจตอนส่ง',e)}};
 const selfChk=()=>{try{const st=S.step|0,c=calc(st),a=atk(),d=defn(),h=mhp0(),q=mqi(),L=[];if(a>c.atk*1.000001+1)L.push('โจมตี '+F(a)+' > '+F(c.atk));if(d>c.def*1.000001+1)L.push('ป้องกัน '+F(d)+' > '+F(c.def));if(h>c.hp*1.000001+1)L.push('เลือด '+F(h)+' > '+F(c.hp));if(q>c.qi*1.000001+1)L.push('ลมปราณ '+F(q)+' > '+F(c.qi));
   const pw=window.__MYPW?+window.__MYPW():0;if(pw>c.capW/X.MG*1.000001+1)L.push('พลังรวม '+F(pw)+' > '+F(c.capW/X.MG));if(L.length)trip('ค่าจริงของเครื่องนี้เกินค่าสูงสุดตามสูตร ขั้น '+st+': '+L.join(' / '))}catch(e){er('ตรวจค่าตัวเอง',e)}};
 setInterval(()=>{try{if(!document.hidden)selfChk();const now=Date.now();['p','u','v'].forEach(k=>{const M=X.B[k];Object.keys(M).forEach(id=>{if(now-M[id].t>60000)delete M[id]})});[X.RT,X.QT].forEach(M=>Object.keys(M).forEach(id=>{if(now-M[id]>60000)delete M[id]}))}catch(e){er('ล้างถัง',e)}},30000);
 setTimeout(()=>{try{selfChk()}catch(e){}},20000);
 /* ---------- ตัวทดสอบในตัว: จำลองการตีตามจังหวะจริงผ่านถังโควตาชุดแยก (ไม่แตะของจริง) ---------- */
 const sim=()=>{const o=[];try{const B={},G={},tk=(M,id,L,now)=>take(M,id,L[0],L[1],now);let now=1e6;const got={a:0,b:0,c:0,j:0};
   for(let t=0;t<3000;t+=120){now=1e6+t;['a','b','c'].forEach(id=>{if(tk(B,id,LIM.p,now)&&tk(G,'g',LIM.g,now))got[id]++});for(let j=0;j<8;j++)if(tk(B,'junk',LIM.p,now)&&tk(G,'g',LIM.g,now))got.j++}
   if(got.a<25||got.b<25||got.c<25)o.push('รอบ 184 ตัวทดสอบ: สามคนรุมตีเร็วสุด 3 วินาที การตีจริงหาย ('+got.a+' '+got.b+' '+got.c+' จาก 25)');
   if(got.j>20+30+2)o.push('รอบ 184 ตัวทดสอบ: บัญชีส่งขยะ 8 ครั้งทุก 120 มิลลิวินาที ผ่านถังได้ '+got.j+' ครั้ง เกินเพดาน');
   const B2={};let n2=0;for(let i=0;i<30;i++)if(tk(B2,'x',LIM.p,5e6))n2++;if(n2!==LIM.p[1])o.push('รอบ 184 ตัวทดสอบ: เน็ตส่งมาเป็นชุด 30 ครั้งพร้อมกัน รับ '+n2+' (ต้อง '+LIM.p[1]+')');
   const B3={};let n3=0;for(let i=0;i<25;i++)for(let k=0;k<27;k++)if(tk(B3,'own|f'+k,LIM.v,7e6))n3++;if(n3!==25*27)o.push('รอบ 184 ตัวทดสอบ: ศิษย์ 25 คนใช้วิชากลุ่มโดนหน่วยรบ 27 ตัว รับ '+n3+' จาก '+25*27)}catch(e){o.push('รอบ 184 ตัวทดสอบพัง '+e.message)}return o};
 X.sim=sim;
 CHK.push(()=>{const o=[];try{
   if(typeof HOOK.pvpMsg!=='function')o.push('รอบ 184: ช่องตอบผู้ตีหาย');
   for(const st of [0,9,19,29,39,40,49,59,R.length-1]){const c=calc(st);if(!(c.capD>c.atk))o.push('รอบ 184: เพดานความเสียหายขั้น '+st+' ผิด')}
   if(X.err>20)o.push('รอบ 184 ต่อสู้ผู้เล่น: ผิดพลาด '+X.err+' ครั้ง ล่าสุด '+X.last);
   const now=Date.now();if(X.trip&&now-X.tripT<600000)o.push('รอบ 184: '+X.tripMsg);
   const W=wsum(),n=k=>W[k]|0,tot=['rp','ru','rv','g','cd','cP','cp','cf','cw','cl','cs'].reduce((a,k)=>a+n(k),0);if(tot>0){o.push('รอบ 184 ต่อสู้ผู้เล่น 10 นาทีล่าสุด: ตีถี่เกินถูกปัดทิ้ง '+(n('rp')+n('ru')+n('rv'))+' ครั้ง เครื่องรับไม่ไหว '+n('g')+' ครั้ง ความเสียหายเกินเพดาน '+(n('cd')+n('cP')+n('cp')+n('cf'))+' ครั้ง พลังรวมเกินเพดาน '+n('cw')+' ครั้ง อ้างขั้นเกินจริง '+(n('cl')+n('cs'))+' ครั้ง'+(W.top?' ผู้ตีที่เกินบ่อยสุด '+W.top+' '+W.topN+' ครั้ง':''))}/* ไม่ใส่ข้อความเหตุการณ์ล่าสุด ตัวตรวจเบื้องหลังจำข้อความแยกตามตัวอักษร ถ้าเปลี่ยนทุกครั้งจะนับเป็นเรื่องใหม่ไม่หยุด */
   const nb=Object.keys(X.B.p).length+Object.keys(X.B.u).length+Object.keys(X.B.v).length;if(nb>3000)o.push('รอบ 184: ถังโควตาสะสมเกิน '+nb)
  }catch(e){o.push('รอบ 184 ตัวตรวจพัง '+e.message)}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{sim().forEach(m=>is.push(m));let p=null;for(let st=0;st<R.length;st++){const c=calc(st);if(p&&(c.capD<p.capD*.999||c.capW<p.capW*.999))is.push('รอบ 184: เพดานขั้น '+st+' ต่ำกว่าขั้นก่อน');p=c}
   const t=window.__PRM126&&window.__PRM126.TPW;if(t){const m=Math.max(0,...Object.values(t).map(v=>+v||0));if(m>.1+1e-9)is.push('รอบ 184: ฉายาแรงสุดเกิน 10% ตัวคิดเพดานต้องปรับ')}
   if(typeof hvMulOf!=='function'||typeof slRng!=='function'||typeof POW123!=='function')is.push('รอบ 184: ฟังก์ชันที่ตัวคิดเพดานใช้หาย')}catch(e){is.push('รอบ 184 ตัวตรวจตอนเริ่มพัง '+e.message)}});
})()}catch(e){console.error('R184b',e);try{bugLog('รอบ 184','ต่อสู้ผู้เล่นไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002280]

//#region [game 002760] รอบ 236 (18 ธ.ค. 2569 ผู้บงการสั่งตรวจบั๊กทั้งระบบ): ตัวกันอสูรในห้องเล็กเลือกทางเดินไม่ได้ | r236Pick CHK.push
try{(()=>{/* ===== รอบ 236: ตัวกันของบั๊กที่ตรวจเจอ =====
   บั๊กเดิม: ห้องปิดในดินแดนลับกว้าง 12 ช่อง แต่ตัวเลือกทางเดินเตร่ (roamPick) บังคับระยะขั้นต่ำ 8 ช่อง อสูรที่ยืนกลางห้อง 38 ตัวจึงเลือกทางไม่ได้ตลอดไป
   ตัวซ่อมปลุกและย้ายอสูรชุดนี้วนทุกไม่กี่วินาทีในเครื่องของผู้เล่นทุกคน เปลืองเครื่องและทำให้บันทึกบั๊กเต็มไปด้วยข้อความซ้ำ
   แก้ที่ต้นเหตุแล้วใน roamPick (ระยะขั้นต่ำย่อตามขนาดอาณาเขต) ตัวกันนี้เฝ้าไม่ให้กลับมา: สุ่มถามตัวเลือกทางของอสูรในเขตเล็กทุกตัว ถ้าเลือกไม่ได้เกิน 3 ตัวให้ฟ้อง
   ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่แตะไฟล์หวงห้าม */
 const r236Pick=()=>{const M=window.__MAI;if(!M||typeof M.roamPick!=='function'||!M.cfg||M.cfg.roam!==true)return 0;
  const SM={};Z.forEach(z=>{if(z&&Array.isArray(z.r)&&Math.max(z.r[2]-z.r[0],z.r[3]-z.r[1])<24)SM[z.id]=1});let bad=0;
  for(let i=0;i<MS.length;i++){const m=MS[i];if(!m||m.dead||!m.ai||m.tmp||!SM[m.z])continue;try{if(typeof M.isBoss==='function'&&M.isBoss(m.k))continue}catch(e){continue}
   let ok=false;for(let k=0;k<12&&!ok;k++){try{ok=!!M.roamPick(m)}catch(e){ok=false;break}}if(!ok)bad++}
  return bad};
 const r236Chk=()=>{try{const n=r236Pick();return n>3?['อสูรเดินเตร่: อสูรในเขตเล็ก '+n+' ตัวเลือกทางเดินไม่ได้ (ตัวซ่อมจะปลุกวนไม่หยุด)']:[]}catch(e){return['ตัวตรวจรอบ 236 ทำงานพลาด: '+e.message]}};
 CHK.push(r236Chk);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{r236Chk().forEach(m=>is.push(m))});
 /* พลังโจมตีถาวร (ศาสตร์ฝืนลิขิตฟ้า ใช้ได้ครั้งเดียวตลอดชีพ +10%) และพรโชค (ครั้งละ 10 ตัว) ต้องไม่เกินที่เกมให้ได้
    บั๊กเดิม: ไม่มีเพดาน ค่าที่ถูกแก้จากนอกเกม (เช่น 1,000,000,000,000) ถูกนำไปคูณพลังโจมตีตรงๆ ตัวตรวจไม่ฟ้อง เซฟแล้วโหลดใหม่ก็ยังอยู่
    ตัวคิดพลัง (sectB) จำกัดค่าที่นำมาคิดไว้แล้ว ตัวซ่อมนี้ปรับค่าในเซฟกลับด้วย */
 const permBad=()=>{const v=S.permAtk;return typeof v!=='number'||!Number.isFinite(v)||v<0||v>.1+1e-9};
 const luckBad=()=>{const v=S.luck;return typeof v!=='number'||!Number.isFinite(v)||v<0||v>10};
 const r236Fix=fx=>{try{
   if(permBad()){const v=+S.permAtk;S.permAtk=(Number.isFinite(v)&&v>0)?.1:0;fx.push(['perm236','พลังโจมตีถาวรผิดจากที่เกมให้ได้ ปรับกลับเป็น '+Math.round(S.permAtk*100)+' เปอร์เซ็นต์แล้ว'])}
   if(luckBad()){const v=Math.floor(+S.luck);S.luck=Number.isFinite(v)?Math.max(0,Math.min(10,v)):0;fx.push(['luck236','จำนวนพรโชคที่เหลือผิดจากที่เกมให้ได้ ปรับกลับเป็น '+S.luck+' แล้ว'])}
  }catch(e){}};
 CHK.push(()=>{const o=[];try{if(permBad())o.push('ศาสตร์ต้องห้าม: พลังโจมตีถาวรผิดปกติ '+S.permAtk);if(luckBad())o.push('พรโชค: จำนวนที่เหลือผิดปกติ '+S.luck)}catch(e){o.push('ตัวตรวจรอบ 236 (พลังถาวร) ทำงานพลาด: '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(r236Fix);
 {const f0=[];r236Fix(f0);f0.forEach(m=>{try{bugLog('ซ่อมอัตโนมัติ',m[1])}catch(e){}})}/* ซ่อมทันทีตอนเข้าเกม ไม่รอรอบตัวซ่อม 3 วินาที */
 window.__R236={pick:r236Pick,chk:r236Chk,permBad,luckBad};
})()}catch(e){console.error('R236',e);try{bugLog('รอบ 236','ตัวกันอสูรในห้องเล็กเริ่มไม่สำเร็จ: '+e)}catch(x){}}
//#endregion [game 002760]

//#region [game 003020] รอบ 304 (25 ธ.ค. 2569 ผู้บงการสั่ง พลังห้ามมั่ว): สูตรความเสียหายผู้เล่นตีผู้เล่น สูตรเดียวทั้งเกม | PW304
/* รอบ 304 สูตรเดียวของความเสียหายที่ผู้เล่นได้รับจากผู้เล่น ศิษย์ ผู้อาวุโส และสัตว์อสูรของผู้เล่นอื่น แทนสูตรเก่าทั้งหมด (ป้องกัน 100/(100+ป้องกัน) ตัวคูณขั้นแบบขั้นบันได ขั้นต่ำ 3% ของเลือดรอบ 125 และสัดส่วนพลังรวม)
   หลัก (แบบเกมระดับโลก): ป้องกันหักเป็นส่วน ไม่มีวันกันได้หมด / ความต่างขั้นเป็นเส้นเรียบ ไม่มีขอบกระโดด / ผลขึ้นกับพลังโจมตีของผู้ตีกับป้องกันและเลือดของผู้ถูกตีเท่านั้น ไม่ใช้พลังรวม
   ฝั่งผู้ตี   ส่ง = พลังโจมตี x ตัวคูณวิชาแบบบีบ (วิชาแรงสุดของขั้น = 4 เท่า ตีธรรมดา = 1 เท่า ไล่ตามลอการิทึมของตัวคูณวิชา)
   ฝั่งผู้ถูกตี เข้า = ที่ส่งมา x ส่วนที่ป้องกันกันไม่อยู่ x ความต่างขั้น x เกราะปราณ
     ส่วนที่ป้องกันกันไม่อยู่ (คิดจากป้องกันของผู้ถูกตี เทียบตารางของขั้นผู้ตี): ป้องกัน 5 = 100% / เท่าชุดอัปครบของขั้น = 60% / เท่าเต็มเพดานของขั้น = 25% / สูงกว่านั้นลดเข้าหา 15% ไม่ต่ำกว่านั้น
     ความต่างขั้น = 4 ยกกำลัง (ขั้นผู้ตี - ขั้นผู้ถูกตี)/10 ต่ำสุด 0.0001 สูงสุด 16
     ตัวคูณเลือด: คูณเลือดสูงสุดของผู้เล่น (hpU ในส่วน 000170) ตั้งให้คนอัปครบพลังเท่ากันตีธรรมดาราว 33 ครั้ง (รอบ 317 ย้ายจากตัวหารความเสียหายมาคูณเลือด ผลแพ้ชนะเท่าเดิม ตัวเลขที่เข้าใหญ่เท่าพลังโจมตี)
   ตาราง T ทีละขั้น (PWT304 อยู่ที่ส่วน 000170) [ตัวคูณเลือด ป้องกันอัปครบ ป้องกันเต็มเพดาน โจมตีเต็มเพดาน ตัวคูณวิชาแรงสุด] ทุกช่องไม่ลดเมื่อขั้นสูงขึ้น สร้างจากสูตรจริงของเกมด้วย node --no-warnings tools/power-tables.js (ห้ามแก้ด้วยมือ ด่านเทียบให้)
   เซิร์ฟเวอร์ใช้สูตรและตารางชุดเดียวกัน server/src/power.js กับ server/rules/power-tables.json (ชุด t_pw304 ล็อกว่าได้เลขเท่ากันทุกตัว) */
/*PW304-CORE-BEGIN*/const pw304Core=T=>{const n=T.length,ix=s=>{s=Math.floor(+s);return s>=0?(s<n?s:n-1):0},fin=v=>typeof v==='number'&&v===v&&v!==Infinity&&v!==-Infinity,L5=Math.log(5);
 const thr=(def,sa)=>{const r=T[ix(sa)],x=Math.log(Math.max(1,fin(+def)?+def:0)),b=Math.log(r[1]),c=Math.log(r[2]);if(x<=L5)return 1;if(x<=b)return 1-.4*(x-L5)/(b-L5);if(x<=c)return .6-.35*(x-b)/(c-b);return .15+.1*Math.exp(-(x-c)*.5)};
 const skf=(m,sa)=>{m=+m;if(!fin(m)||m<=0)return 1;if(m<=1)return m;return 1+3*Math.min(1,Math.log(m)/Math.log(Math.max(2,T[ix(sa)][4])))};
 const rlm=(sa,sd)=>Math.max(1e-4,Math.min(16,Math.pow(4,(ix(sa)-ix(sd))/10)));
 const out=(atk,m,sa)=>{atk=+atk;return fin(atk)&&atk>0?atk*skf(m,sa):0};
 const cap=sa=>T[ix(sa)][3]*4.4;
 const hit=(d,sa,sd,def,bf,lim)=>{d=+d;if(!fin(d)||d<=0)return 0;if(lim){const c=cap(sa);if(d>c)d=c}bf=+bf;if(!fin(bf)||bf<=0||bf>1)bf=1;const v=d*thr(def,sa)*rlm(sa,sd)*bf;return fin(v)?Math.max(1,Math.round(v)):0};
 return{thr,skf,rlm,out,cap,hit,n}};/*PW304-CORE-END*/
const pw304Ok=T=>Array.isArray(T)&&T.length>=R.length&&T.every((r,i)=>Array.isArray(r)&&r.length===5&&r.every(v=>typeof v==='number'&&Number.isFinite(v)&&v>0)&&r[1]>5&&r[2]>r[1]&&r[4]>=2&&(!i||r.every((v,j)=>v>=T[i-1][j])));
const PW304=Object.assign({err:0,last:'',bad:0,n:0,sv:null,svn:0,un:null,unN:0,unS:0,ok:pw304Ok(PWT304)},pw304Core(PWT304.length?PWT304:[[1,6,12,1,2]]));
PWT304.forEach(r=>Object.freeze(r));Object.freeze(PWT304);
/* รอบ 317 กฎสูงสุดข้อสอง (ผู้บงการสั่ง 25 ธ.ค. 2569 12:06 เรื่องนี้เซิร์ฟเวอร์ต้องตัดสินด้วย เซิร์ฟเวอร์เริ่มส่งเลขเองเมื่อหลักฐานครบ server/src/tally.js): การตีที่เซิร์ฟเวอร์คิดความเสียหายให้แล้ว แถว pvp มีช่อง r (กฎฐานข้อมูลไม่ให้เครื่องผู้เล่นเขียนช่องนี้) ใช้เลขของเซิร์ฟเวอร์ ไม่คิดเอง
   ตัวตรวจเพดานรอบ 184 (X.cap) เห็นการตีทุกครั้งก่อนคิดเสมอ จึงฝากเลขไว้ที่ PW304.sv แล้ว pw304In ที่ถูกเรียกต่อทันทีหยิบไปใช้ครั้งเดียว ไม่มี r (เซิร์ฟเวอร์ยังคิดคู่ไปเงียบๆ หรือข้อมูลไม่ครบ) = คิดเองตามเดิม
   un = ศิษย์หรือสัตว์อสูรของผู้เล่นอื่นตีตัวเจ้า รอรายงานผลให้เซิร์ฟเวอร์เทียบ (pw304Rep) */
const pw304See=(o,h,att,src)=>{try{const r=h&&h.r,t=performance.now();PW304.sv=typeof r==='number'&&r>=1&&r<=1e18?{d:o.d,r:Math.round(r),t}:null;PW304.un=(src==='p'||src==='f')&&att&&/^[pf]\|[^|]{0,24}\|\|/.test(String(h&&h.x))?{from:att.id,src,t}:null}catch(e){PW304.sv=null;PW304.un=null;PW304.err++;PW304.last=String(e&&e.message||e)}};
/* ส่งหนึ่งในสี่ครั้ง (ข้อความละราว 120 ไบต์) q|u|ชนิดผู้ตี|ความเสียหายฐาน36|เลือดที่เหลือเปอร์เซ็นต์ เครื่องผู้ตีทุกรุ่นไม่ทำอะไรกับข้อความนี้ เรียกจาก __PTPVP หลังหักเลือดแล้ว */
const pw304Rep=(from,dm)=>{try{const q=PW304.un;PW304.un=null;if(!q||q.from!==from||performance.now()-q.t>50||!(dm>=1)||!Number.isFinite(dm)||typeof HOOK.pvpMsg!=='function')return;if(PW304.unN++%4)return;PW304.unS++;HOOK.pvpMsg(from,'q|u|'+q.src+'|'+Math.round(dm).toString(36)+'|'+Math.max(0,Math.min(100,Math.round(Math.max(0,S.hp)/mhp()*100))))}catch(e){PW304.err++;PW304.last=String(e&&e.message||e)}};
/* ความเสียหายที่ตัวเจ้า (หรือผู้ถูกตีจำลอง me) ได้รับ d = ค่าที่ผู้ตีส่งมา sa = ขั้นผู้ตี lim = ตัดค่าที่เกินกว่าผู้เล่นขั้นนั้นส่งได้ (กันเกมรุ่นเก่าที่ยังส่งค่าไม่บีบ) คืน 0 = ไม่นับการตีนี้ */
const pw304In=(d,sa,me,lim)=>{try{PW304.n++;const q=PW304.sv;PW304.sv=null;if(q&&q.d===d&&performance.now()-q.t<50){PW304.svn++;return q.r}if(!PW304.ok){PW304.err++;PW304.last='ตารางเสีย';return 0}const v=PW304.hit(d,sa,me.step,me.def,me.bf,lim);if(!(v>=1)){PW304.bad++;PW304.last='ค่าเข้า '+d+' ขั้น '+sa+' ได้ '+v}return v}catch(e){PW304.err++;PW304.last=String(e&&e.message||e);return 0}};
/* ค่าที่ผู้ตีส่ง (ยังไม่สุ่มแกว่ง) a = พลังโจมตี m = ตัวคูณวิชารวม st = ขั้นผู้ตี */
const pw304Out=(a,m,st)=>{try{const v=PW304.out(a,m,st);if(v>0)return v;PW304.bad++}catch(e){PW304.err++;PW304.last=String(e&&e.message||e)}return Math.max(1,+a||1)};
/* ตัวตรวจคุณสมบัติ: สุ่มคู่ต่อสู้ k คู่ อัปแล้วต้องไม่อ่อนลง ไม่มีค่ากระโดด ทุกค่าเป็นตัวเลขจริง คืนข้อความของข้อที่ผิด */
const pw304Chk=k=>{const o=[],n=R.length,E=1e-9,rnd=Math.random;let bad=0,why='';
 for(let i=0;i<k;i++){const sa=Math.floor(rnd()*n),sd=Math.max(0,Math.min(n-1,sa+Math.floor((rnd()-.5)*24))),t=PWT304[sa],a=t[3]*Math.pow(10,-3+rnd()*4),m=rnd()<.5?1:1+rnd()*t[4]*1.2,def=5*Math.pow(PWT304[sd][2]*20/5,rnd()),bf=rnd()<.2?.5:1;
  const f=(a1,m1,d1,s1,s2)=>PW304.hit(PW304.out(a1,m1,s1)*1e6,s1,s2,d1,bf,0),v=f(a,m,def,sa,sd),W=[f(a*2,m,def,sa,sd),f(a,m*1.5,def,sa,sd),f(a,m,def*2,sa,sd),f(a*1.02,m,def,sa,sd),sa+1<n?f(a,m,def,sa+1,sd):v,sd+1<n?f(a,m,def,sa,sd+1):v];
  if(![v].concat(W).every(x=>Number.isFinite(x)&&x>=1)){bad++;why='ไม่ใช่ตัวเลข';continue}
  if(W[0]<v*(1-E)){bad++;why='โจมตีเพิ่มแล้วเบาลง'}else if(W[1]<v*(1-E)){bad++;why='วิชาแรงขึ้นแล้วเบาลง'}else if(W[2]>v*(1+E)){bad++;why='ป้องกันเพิ่มแล้วโดนหนักขึ้น'}else if(W[3]>v*1.05+2){bad++;why='โจมตีเพิ่ม 2 ส่วนร้อยแล้วค่ากระโดด'}else if(W[4]<v*(1-E)){bad++;why='ผู้ตีขั้นสูงขึ้นแล้วเบาลง'}else if(W[4]>v*1.6+2){bad++;why='ผู้ตีขึ้นหนึ่งขั้นแล้วค่ากระโดด'}else if(W[5]>v*(1+E)){bad++;why='ผู้ถูกตีขั้นสูงขึ้นแล้วโดนหนักขึ้น'}}
 if(bad)o.push('รอบ 304 สูตรพลังต่อสู้ผิดหลัก '+bad+' จาก '+k+' คู่: '+why);return o};
CHK.push(()=>{const o=[];try{if(!PW304.ok||!pw304Ok(PWT304))o.push('รอบ 304: ตารางสูตรพลังต่อสู้เสียหรือสั้นกว่าตารางขั้น');else{pw304Chk(6).forEach(m=>o.push(m));if(PW304.err>3)o.push('รอบ 304: สูตรพลังต่อสู้ผิดพลาด '+PW304.err+' ครั้ง '+PW304.last);if(PW304.bad>3)o.push('รอบ 304: สูตรพลังต่อสู้ได้ค่าที่ใช้ไม่ได้ '+PW304.bad+' ครั้ง '+PW304.last)}
 if(typeof pw304In!=='function'||typeof pw304Out!=='function')o.push('รอบ 304: ตัวคิดความเสียหายหาย')}catch(e){o.push('รอบ 304 ตัวตรวจพัง '+e.message)}return o});
(window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!PW304.ok)is.push('รอบ 304: ตารางสูตรพลังต่อสู้เสีย');else pw304Chk(300).forEach(m=>is.push(m))}catch(e){is.push('รอบ 304 ตัวตรวจตอนเริ่มพัง '+e.message)}});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const ok=pw304Ok(PWT304);if(PW304.ok!==ok){PW304.ok=ok;fx.push(['pw304t','สถานะตารางสูตรพลังต่อสู้ไม่ตรง ตั้งใหม่ให้แล้ว'])}if(ok&&PW304.err+PW304.bad>3&&!pw304Chk(40).length){PW304.err=0;PW304.bad=0;fx.push(['pw304e','สูตรพลังต่อสู้ตรวจซ้ำแล้วปกติ ล้างตัวนับความผิดพลาดให้แล้ว'])}}catch(e){}});
window.__PW304={PW:PW304,T:PWT304,In:pw304In,Out:pw304Out,chk:pw304Chk};
try{window.__BC125.cal()}catch(e){console.error('BC313',e)}/* รอบ 313: ตั้งค่าอสูรและบอสครั้งแรก ต้องอยู่หลังตาราง PWT304 กับ PW304 */
//#endregion [game 003020]
//#region [game 003030] รอบ 313: อสูร บอส และฟาดวิญญาณใช้สูตรกลาง ตัวกัน ตัวซ่อม ข่าว และคู่มือ | window.__MB313
/* รอบ 313 (ส่วนที่ 3 ของรอบ 304 กฎเหล็กข้อ 36 พลังห้ามมั่ว): ค่าของบอสและอสูรตั้งที่ส่วน 002070 (ตัวกัน badBoss badN ตัวซ่อม bc313 mn171)
   ส่วนนี้ดูปลายทาง: อสูรที่มีชีวิตเลือดต้องไม่เกินค่าใหม่และเป็นตัวเลข เลขย่อต้องอ่านถูก แล้วลงข่าวกับคู่มือ (คัดลอกแบบข่าวจากส่วน 003000) */
{const Q=window.__MB313={err:0,fx:0,up:Date.now()},N='รอบ 313',TT='พลังต่อสู้กับอสูรและบอส';
 const over=()=>MS.filter(m=>m&&!m.dead&&MD[m.k]&&!m.duel&&(!Number.isFinite(m.hp)||m.hp>MD[m.k].hp*1.0001));
 const nsOk=()=>[[999999,'999999'],[1e6,'1 ล้าน'],[35218456123,'35.2 พันล้าน'],[2.12e15,'2.12 พันล้านล้าน']].every(x=>nShort(x[0])===x[1]);
 Q.over=over;Q.nsOk=nsOk;
 const fix=()=>{const L=over();L.forEach(m=>{m.hp=MD[m.k].hp});return L.length};
 const GL=['ตีอสูรหรือบอสขั้นเดียวกัน เข้าราว 60 ส่วนร้อยของพลังโจมตี','อัปพลังโจมตีเท่าไร ตัวเลขที่เข้าก็เพิ่มเท่านั้น','อสูรทั่วไปล้มในจำนวนครั้งเท่าเดิม','บอสเลือดมากขึ้น คนอัปครบขั้นเดียวกันสู้คนเดียวราว 6 นาที','ของยังไม่ครบสู้คนเดียวนานกว่านั้นมาก ควรรวมทีม','บอสตีคนอัปครบเข้าราว 4 ถึง 6 ส่วนร้อยของเลือดเมื่อยืนติดตัว ยืนไกลโดนเบาลง','ป้องกันสูงกว่านั้นโดนเบาลงอีก แต่ไม่มีใครกันได้หมด','ฟาดวิญญาณตีแรงสี่เท่า และคิดป้องกันของเป้าเหมือนวิชาอื่น','ตัวเลขตั้งแต่ 1 ล้านขึ้นไปอ่านย่อ เช่น 35.2 พันล้าน'];
 const NL=['ตีบอสเข้าตามพลังโจมตีจริงแล้ว เดิมบอสขั้นสูงกันไว้เกือบหมด','บอสเลือดมากขึ้น คนอัปครบสู้คนเดียวราว 6 นาที ของยังไม่ครบควรรวมทีม','คนป้องกันสูงมาก บอสตีแล้วรู้สึกได้ เดิมแทบไม่เข้า','ฟาดวิญญาณคิดป้องกันของเป้าเหมือนวิชาอื่น','อสูรทั่วไปล้มในจำนวนครั้งเท่าเดิม','ตัวเลขใหญ่อ่านย่อ เช่น 35.2 พันล้าน','รายละเอียดอยู่ในคู่มือเกม'];
 const old=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<313},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),get=()=>NEWS.find(n=>n&&n.gd==='r313'),top=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old(n)?n.id:0));
 const nPut=()=>{if(!rdy())return 0;newsFix();/* ใส่ชิ้นเดิมคืนและเรียงก่อนเสมอ (B294-08) */const o=get(),mx=top(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-25',c:[C_SYS],gd:'r313',h:N+': บอสและอสูรใช้สูตรพลังเดียวกับผู้เล่น',b:NL.slice()});return 1};
 const gOpen=()=>menu('คู่มือ '+TT,GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r313!==gOpen){G0.r313=gOpen;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT)){GX.push([TT,GL.slice()]);f++}return f};
 gPut();setTimeout(()=>{try{nPut();gPut()}catch(e){Q.err++}},9000);Q.nPut=nPut;Q.gPut=gPut;Q.gOpen=gOpen;
 const nBad=()=>{if(!rdy()||Date.now()-Q.up<20000)return '';newsFix();const n=get();if(!n||n.id<=top(n))return 'ข่าวหายหรือไม่อยู่บนสุดของรอบเก่า';return !window.__GOPEN||window.__GOPEN.r313!==gOpen?'คู่มือหาย':''};Q.nBad=nBad;
 CHK.push(()=>{const o=[];try{const n=over().length;if(n)o.push(N+': อสูรเลือดเกินค่าที่ตั้งหรือไม่ใช่ตัวเลข '+n+' ตัว');if(!nsOk())o.push(N+': อ่านเลขย่อผิด');const m=nBad();if(m)o.push(N+': '+m);if(Q.err>3)o.push(N+': ตัวดูแลผิดพลาด '+Q.err+' ครั้ง')}catch(e){o.push(N+': ตัวตรวจพัง '+(e&&e.message))}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!nsOk())is.push(N+': อ่านเลขย่อผิด')}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const n=fix();if(n){Q.fx+=n;fx.push(['mb313',N+': ตั้งเลือดอสูรให้ไม่เกินค่าจริง '+n+' ตัว'])}if(Q.err>3&&!nBad())Q.err=0;if(Date.now()-Q.up<12000)return;if(nPut())fx.push(['mb_news',N+': ใส่ข่าวคืน']);if(gPut())fx.push(['mb_guide',N+': ใส่คู่มือคืน'])}catch(e){Q.err++}});
}
//#endregion [game 003030]
//#region [game 003050] รอบ 317: เลือดผู้เล่นใหญ่ขึ้นตามขั้น ตัวเลขที่โดนใหญ่เท่าพลังโจมตี ตัวกัน ตัวซ่อม ข่าว และคู่มือ | window.__HP317
/* รอบ 317 (ส่วนที่ 2 ของรอบ 304 กฎเหล็กข้อ 36): ตัวคูณ hpU กับ mhp0 mhp อยู่ที่ส่วน 000170 ยาและชื่อยาอยู่ที่ item-economy-system.js (hpv hpNames) สูตรกลาง PW304.hit ไม่หารแล้ว
   ตัวกันดูสี่เรื่อง: เลือดสูงสุดต้องเท่ากับเลือดก่อนคูณคูณตัวคูณของขั้นเสมอ / สูตรกลางต้องเป็นหน่วยเดียวกัน (คนอัปครบพลังเท่ากันโดนตีธรรมดาครั้งละราว 3 ส่วนร้อย) / ตัวเลขในชื่อยาตรงกับที่ฟื้นจริง / เครื่องหมายหน่วยเลือดในเซฟยังตามเลือดอยู่ */
{const Q=window.__HP317={err:0,fx:0,up:Date.now()},N='รอบ 317',TT='เลือดและตัวเลขความเสียหาย';
 const hqOk=()=>{const d=Object.getOwnPropertyDescriptor(S,'hq');return !!d&&typeof d.get==='function'&&(S.hq===S.hp||(S.hp!==S.hp&&S.hq!==S.hq))},hqFix=()=>{delete S.hq;Object.defineProperty(S,'hq',{enumerable:true,configurable:true,get:()=>S.hp,set(){}})};
 /* ส่วนของเลือดสูงสุดที่คนอัปครบโดนตีธรรมดาหนึ่งครั้งจากคนอัปครบขั้นเดียวกัน ต้องอยู่ราว 1/33 ทุกขั้น */
 const share=st=>{const p=window.__BC125.ref(st);return PW304.hit(p.atk,st,st,PWT304[st][1],1,0)/(p.hp*hpU(st))};
 const why=()=>{const a=mhp0(),b=mhp();if(!(Number.isFinite(b)&&b>=1)||Math.abs(b-a*hpU())>1)return 'เลือดสูงสุดไม่ตรงกับตัวคูณของขั้น '+a+' '+b;const st=Math.floor(Math.random()*PWT304.length),v=share(st);if(!(v>.02&&v<.05))return 'ความเสียหายกับเลือดคนละหน่วย ขั้น '+st+' ได้ '+v;return ''};
 const nmBad=()=>Object.keys(I).filter(id=>I[id]&&I[id].u==='hp'&&hpName(I[id])!==I[id].n).length;
 Q.hqOk=hqOk;Q.why=why;Q.share=share;Q.nmBad=nmBad;
 const GL=['เลือดสูงสุดใหญ่ขึ้นตามขั้น ขั้นแรก 2 เท่า ขั้นสูงสุด 24 เท่า','ตัวเลขที่โดนตีใหญ่ขึ้นเท่ากัน จำนวนครั้งที่ล้มเท่าเดิม','คนอัปครบขั้นเดียวกันตีธรรมดา เข้าราว 60 ส่วนร้อยของพลังโจมตี','ยาและอาหารฟื้นตามขั้นของคนกิน ชื่อยาบอกเลขที่เจ้าได้จริงตอนนี้','เลือดของวิญญาณที่ฝัง บอกเลขที่เจ้าได้จริงตามขั้นเหมือนกัน','พลังรวมไม่เปลี่ยน','เลือดของศิษย์ ผู้อาวุโส และสัตว์อสูร ยังเป็นเลขเดิม','เลขตั้งแต่ 1 ล้านขึ้นไปอ่านย่อ เช่น 639 พันล้าน','ผู้เล่นตีกัน เซิร์ฟเวอร์คิดความเสียหายเทียบทุกครั้ง เทียบตรงครบแล้วเซิร์ฟเวอร์เป็นคนตัดสินเอง'];
 const NL=['เลือดผู้เล่นใหญ่ขึ้นตามขั้น ตัวเลขที่โดนตีจึงใหญ่เท่าพลังโจมตี','สู้กันแพ้ชนะเท่าเดิม พลังรวมเท่าเดิม','ยาฟื้นเลือดมากขึ้นเท่ากัน ชื่อยาบอกเลขที่เจ้าได้จริงตามขั้น','เลือดและความเสียหายตั้งแต่ 1 ล้านขึ้นไปอ่านย่อ','ผู้เล่นตีกัน เซิร์ฟเวอร์เทียบทุกครั้ง เทียบตรงครบแล้วเซิร์ฟเวอร์ตัดสินเอง แก้เครื่องให้โดนเบาลงไม่ได้','รายละเอียดอยู่ในคู่มือเกม'];
 const old=n=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !m||+m[1]<317},rdy=()=>typeof NEWS!=='undefined'&&Array.isArray(NEWS)&&NEWS.some(n=>n&&n.gd==='r273'),get=()=>NEWS.find(n=>n&&n.gd==='r317'),top=o=>Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&old(n)?n.id:0));
 const nPut=()=>{if(!rdy())return 0;newsFix();/* ใส่ชิ้นเดิมคืนและเรียงก่อนเสมอ (B294-08) */const o=get(),mx=top(o);if(o){if(o.id>mx)return 0;o.id=mx+10;return 1}NEWS.push({id:mx+10,d:'2026-12-25',c:[C_SYS],gd:'r317',h:N+': ตัวเลขที่โดนตีใหญ่เท่าพลังโจมตี',b:NL.slice()});return 1};
 const gOpen=()=>menu('คู่มือ '+TT,GL.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>x&&x.back?A.guide():say(x?x.t:'',1)});
 const gPut=()=>{let f=0;const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r317!==gOpen){G0.r317=gOpen;f++}const GX=window.__GDX;if(Array.isArray(GX)&&!GX.some(x=>x&&x[0]===TT)){GX.push([TT,GL.slice()]);f++}return f};
 hpNames();gPut();setTimeout(()=>{try{nPut();gPut()}catch(e){Q.err++}},9000);Q.nPut=nPut;Q.gPut=gPut;Q.gOpen=gOpen;
 const nBad=()=>{if(!rdy()||Date.now()-Q.up<20000)return '';newsFix();const n=get();if(!n||n.id<=top(n))return 'ข่าวหายหรือไม่อยู่บนสุดของรอบเก่า';return !window.__GOPEN||window.__GOPEN.r317!==gOpen?'คู่มือหาย':''};Q.nBad=nBad;
 CHK.push(()=>{const o=[];try{const w=why();if(w)o.push(N+': '+w);if(!hqOk())o.push(N+': เครื่องหมายหน่วยเลือดในเซฟหาย');if(HPN317.u===hpU()){const n=nmBad();if(n)o.push(N+': ตัวเลขในชื่อยาไม่ตรง '+n+' ชิ้น')}const m=nBad();if(m)o.push(N+': '+m);if(Q.err+HPS317.err+HPN317.err>3)o.push(N+': ตัวดูแลผิดพลาด '+(Q.err+HPS317.err+HPN317.err)+' ครั้ง')}catch(e){o.push(N+': ตัวตรวจพัง '+(e&&e.message))}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{for(let st=0;st<PWT304.length;st++){const v=share(st);if(!(v>.02&&v<.05)){is.push(N+': ความเสียหายกับเลือดคนละหน่วย ขั้น '+st);break}}const w=why();if(w)is.push(N+': '+w)}catch(e){is.push(N+': ตัวตรวจตอนเริ่มพัง '+(e&&e.message))}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(!hqOk()){hqFix();if(hqOk()){Q.fx++;fx.push(['hq317',N+': ใส่เครื่องหมายหน่วยเลือดในเซฟคืน'])}}if(HPN317.u===hpU()&&nmBad()){hpNames();if(!nmBad()){Q.fx++;fx.push(['hpn317',N+': เขียนตัวเลขในชื่อยาใหม่ให้ตรง'])}}if(Q.err+HPS317.err+HPN317.err>3&&!why()&&hqOk()){Q.err=0;HPS317.err=0;HPN317.err=0}if(Date.now()-Q.up<12000)return;if(nPut())fx.push(['hp_news',N+': ใส่ข่าวคืน']);if(gPut())fx.push(['hp_guide',N+': ใส่คู่มือคืน'])}catch(e){Q.err++}});
}
//#endregion [game 003050]
