// ===== security-guard.js : โซนหวงห้ามสูงสุด (ระบบป้องกันของเกม) =====
// ห้ามแก้ไข ห้ามลบ ห้ามแตะต้องไฟล์นี้เด็ดขาด เว้นแต่ผู้บงการสั่งอนุญาตเฉพาะเจาะจง (อ่านกฎใน CLAUDE.md ที่หน้าแรกของคลัง)
// เนื้อหา: ตรวจสอบค่าพลัง / กันโกง (กันวาร์ป กันเสกของ ลายเซ็นเซฟ ตรวจเซฟถูกแก้นอกเกม ตัวจับพลังเกินจริง) / สิทธิ์ผู้พัฒนาและแอดมิน (GM แบน)
//           การเชื่อมต่อ Firebase ทั้งหมด (ค่าตั้งเซิร์ฟเวอร์ เข้าสู่ระบบ รหัสผ่าน ซิงก์เซฟ cloudStart ระบบออนไลน์ MP ตำแหน่งเรียลไทม์ สำรองเซฟบนเซิร์ฟเวอร์) และด่านหยุดเกมเมื่อเซฟไม่ปลอดภัย
// ส่วนที่ขึ้นต้นด้วย [loader ...] คือโค้ดของตัวเริ่มเกม (สคริปต์ท้ายไฟล์ index.html) ส่วน [game ...] คือโค้ดในตัวเกม
// ไฟล์นี้ถูกตรวจลายนิ้วมือ SHA-256 โดย build.js ถ้าเนื้อหาเปลี่ยนโดยไม่ได้รับอนุญาต ตัวประกอบร่างจะหยุดทันที
// เลขลำดับใน //#region คือลำดับการทำงานจริงในเกม ห้ามลบหรือแก้บรรทัด //#region และ //#endregion

//#region [game 000010] รอบ 123 (20 พ.ย. 2569): พลังรวม เดิม โจมตี + ป้องกัน x2 + เลือด/10 + ลมปราณ/20 ขั้นส… | DREF162 pw162St pw162Ref POW123 window.__POW123=

/* รอบ 123 (20 พ.ย. 2569): พลังรวม เดิม โจมตี + ป้องกัน x2 + เลือด/10 + ลมปราณ/20 ขั้นสูงเลือดเป็นพันล้านแต่เกราะดีที่สุด 4,037 พลังรวมจึงขยับไม่ถึงหนึ่งในแสน ผู้เล่นใส่หรือถอดเกราะแล้วพลังรวมเหมือนไม่เปลี่ยน ทั้งที่เกราะลดความเสียหายจริงตามสูตร 100/(100+ป้องกัน) แก้: ส่วนของเลือดคูณด้วย 1 + สัดส่วนความเสียหายที่เกราะกันได้ ป้องกัน/(100+ป้องกัน) ใช้สูตรเดียวกันทั้งผู้เล่น ผู้คนในเกม และการประลอง */
/* รอบ 162 (ผู้บงการสั่ง: พลังรวมต้องขึ้นตามชุดและค่าพลัง): สูตรรอบ 123 ส่วนของเลือดคูณ 1 + ป้องกัน/(100+ป้องกัน) ซึ่งเต็มเกือบ 2 เท่าตั้งแต่ป้องกันหลักพัน
   ชุดที่ดีกว่า (หลอมสูง ชุดหายาก ชุดร้านหยกสวรรค์ ตำนาน) ป้องกันขึ้นหลายเท่าแต่พลังรวมขึ้นไม่ถึงหนึ่งเปอร์เซ็นต์ (วัดที่ขั้น 59: ป้องกัน 8,608 เป็น 30,000 พลังรวมขึ้น 0.1%)
   แก้: ส่วนของป้องกันใช้ค่าที่มากกว่าระหว่างสูตรเดิม กับ ป้องกัน/(ป้องกันอ้างอิงของขั้น + 100) ป้องกันอ้างอิง = เกราะกับเครื่องประดับดีที่สุดที่หาได้ในขั้นนั้น ค่าเดิมไม่นับการหลอม ไม่นับของร้านหยก (DREF162 คิดจากตารางของจริงทุกชิ้น) เดิมลองใช้แค่ของร้านค้า แต่ร้านค้าทวีปรอบนอกหยุดที่ป้องกัน 1,250 ตั้งแต่ขั้น 40 พลังรวมของทุกคนขั้นสูงจะพองเกินจริง
   ผล: ใส่ชุดดีที่สุดของขั้นแบบยังไม่หลอม พลังรวมเท่าเดิม / ป้องกันมากกว่านั้น พลังรวมขึ้นตามป้องกันไปเรื่อยๆ ไม่มีเพดาน (ป้องกัน 2 เท่าของอ้างอิง ส่วนของเลือดนับ 3 เท่า) / พลังรวมไม่มีวันลดลงจากสูตรเดิม ผู้คนในเกมที่ป้องกันน้อยใช้ค่าเดิม
   st = ขั้นของเจ้าของค่า (ไม่ใส่ = หาจากเลือดสูงสุดในตาราง R) */
var DREF162={len:-1,chk:0,a:[],n:0,err:0};
function pw162St(h){try{let lo=0,hi=R.length-1,r=0;while(lo<=hi){const m=(lo+hi)>>1;if(R[m][1]<=h){r=m;lo=m+1}else hi=m-1}return r}catch(e){return 0}}
function pw162Ref(st){const D=DREF162;try{const now=Date.now();if(!D.a.length||now-D.chk>5000){D.chk=now;const ids=Object.keys(I);if(ids.length!==D.len){const sh=new Set(),put=L=>{if(Array.isArray(L))L.forEach(id=>{if(typeof id==='string')sh.add(id)})};try{Object.keys(SHOP).forEach(k=>put(SHOP[k]))}catch(e){}try{Object.keys(SH9).forEach(k=>put(SH9[k]&&SH9[k].list))}catch(e){}
  const best={};ids.forEach(id=>{const d=I[id];if(!d||d.prm||!(+d.def>0)||(d.u!=='arm'&&d.u!=='acc'))return;const gk=d.u==='acc'?'a_'+String(d.slot||''):'arm';(best[gk]=best[gk]||[]).push([Math.max(0,Number(LV[id])||0),+d.def])});
  const n=R.length,A=new Array(n).fill(0);Object.keys(best).forEach(gk=>{const L=best[gk].sort((x,y)=>x[0]-y[0]);let m=0,j=0;for(let s=0;s<n;s++){while(j<L.length&&L[j][0]<=s){m=Math.max(m,L[j][1]);j++}A[s]+=m}});for(let s=1;s<n;s++)A[s]=Math.max(A[s],A[s-1]);D.a=A;D.len=ids.length;D.n++}}
  const v=D.a[Math.max(0,Math.min(D.a.length-1,Math.floor(+st)||0))];return Number.isFinite(v)&&v>0?v:0}catch(e){D.err++;return 0}}
const POW123=(a,d,h,q,st)=>{a=+a||0;d=Math.max(0,+d||0);h=+h||0;q=+q||0;let k=d/(100+d);try{const s=(st!=null&&Number.isFinite(+st))?+st:pw162St(h),r=pw162Ref(s);if(r>0){const x=d/(r+100);k=Math.max(k,x<=1?x:Math.sqrt(x))}}catch(e){}return Math.round(a+d*2+(h/10)*(1+k)+q/20)};window.__POW123=POW123;/* รอบ 167: ป้องกันที่เกินป้องกันอ้างอิงของขั้น ขึ้นแบบรากที่สอง (ป้องกัน 4 เท่าของอ้างอิง เลือดนับ 3 เท่า / 16 เท่า นับ 5 เท่า) เดิมรอบ 162 ขึ้นเป็นเส้นตรงไม่มีเพดาน ชุดหลอมสูงพลังรวมพองเกินจริงกว่าสองเท่า / ยังไม่มีใครต่ำกว่าสูตรก่อนรอบ 162 */

//#endregion [game 000010]

//#region [game 000090] noclip GMREG
const noclip={on:false};/* โหมดเดินทะลุของผู้พัฒนา ใช้ในฟังก์ชัน move ต้นฉบับ (ไม่ห่อฟังก์ชันซ้อนแล้ว) */
const GMREG=[];/* ทะเบียนรายการเมนูผู้พัฒนาที่ระบบออนไลน์ฝากไว้ (แจกของ ล้างพื้นทั้งเซิร์ฟเวอร์ ผู้เล่นออนไลน์ ซ่อนขั้นพลัง) เมนู F8 ตัวเดียวอ่านรายการจากที่นี่ */

//#endregion [game 000090]

//#region [game 000190] กันวาร์ป (Anti-Teleport): PG = ตำแหน่งที่ถูกต้องล่าสุด การเดินปกติบันทึกผ่าน posNote… | PG posNote posAllow mapCheck INVL
/* กันวาร์ป (Anti-Teleport): PG = ตำแหน่งที่ถูกต้องล่าสุด การเดินปกติบันทึกผ่าน posNote ส่วนการเคลื่อนย้ายที่อนุญาต (ตาย ยันต์ วงเวทย์ ประตู ผู้พัฒนา) เรียก posAllow ก่อน
   ตัวเฝ้าทุก 0.1 วินาที (ส่วนรอบที่ 5 ท้ายไฟล์) เจอตำแหน่งกระโดดเกิน 2 ช่องโดยไม่ได้รับอนุญาต ย้ายกลับตำแหน่งเดิมและบันทึกบั๊ก */
const PG={x:0,y:0,allow:0,rev:0,on:false};
function posNote(){PG.x=S.x;PG.y=S.y;try{mapCheck()}catch(e){bugLog('แผนที่',e.message)}}
function posAllow(ms){PG.allow=Date.now()+(ms||1500)}
let mapCheck=()=>{};/* ส่วนรอบที่ 5 กำหนดภายหลัง: ตรวจว่าเปลี่ยนแผนที่หรือยัง ถ้าเปลี่ยนเรียก onMapChange (หยุดเสียงเก่าทั้งหมดก่อนเล่นเสียงแผนที่ใหม่) */
/* สมุดบัญชีกระเป๋า (Anti-Dupe): add และ rem บันทึกจำนวนของทุกชิ้น ตัวเฝ้าเทียบกับกระเป๋าจริง ของเพิ่มขึ้นเองโดยไม่ผ่าน add = เสกของ ย้อนกลับและบันทึกบั๊ก */
const INVL={m:{},on:false,dupe:0};
function invSync(){const m={};(Array.isArray(S.inv)?S.inv:[]).forEach(a=>{if(a&&a.id)m[a.id]=(m[a.id]||0)+(Number(a.q)||0)});INVL.m=m}/* HOOK = ฟังก์ชันที่ระบบในบล็อกย่อยฝากไว้ให้ระบบอื่นเรียก (เช่น เมนูทดสอบของผู้พัฒนา) */

//#endregion [game 000190]

//#region [game 000250] รอบ 99: ลายเซ็นเซฟ ck คิดจากเนื้อเซฟทั้งก้อน เซฟที่ถูกแก้นอกเกม (แก้ในเครื่องหรือเขี… | sg99 sgSt99
/* รอบ 99: ลายเซ็นเซฟ ck คิดจากเนื้อเซฟทั้งก้อน เซฟที่ถูกแก้นอกเกม (แก้ในเครื่องหรือเขียนตรงขึ้นเซิร์ฟเวอร์) ลายเซ็นจะไม่ตรง ตัวเลือกเซฟตอนเข้าเกมจะใช้ชุดที่ตรงแทน เป็นด่านกั้น ไม่ใช่การป้องกันเต็มรูปแบบ (ดูรายงานรอบ 99) */
function sg99(t){t='มรรคา|'+t+'|เซียน99';let a=0x2f6b1d37^t.length,b=0x6d2b79f5;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(b>>>0).toString(36)+'.'+(a>>>0).toString(36)}
function sgSt99(t){try{const o=JSON.parse(t);if(!o||typeof o!=='object'||Array.isArray(o))return 'bad';if(typeof o.ck!=='string')return 'none';const c=o.ck;delete o.ck;delete o.dev;return sg99(JSON.stringify(o))===c?'ok':'bad'}catch(e){return 'bad'}}

//#endregion [game 000250]

//#region [game 000270] รอบ 181 (24 พ.ย. 2569 ผู้บงการสั่ง): ความคืบหน้าที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์ต้องมีที่… | ULK181 window.__ULK181= ulkKey181 ulk181 ulkClr181
/* ===== รอบ 181 (24 พ.ย. 2569 ผู้บงการสั่ง): ความคืบหน้าที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์ต้องมีที่กู้เสมอ =====
   ปัญหา: ระหว่างล็อกเซฟ save() ไม่เขียนอะไรเลย ความคืบหน้าอยู่แค่ในหน่วยความจำ รีเฟรชแล้วหายหมด และเซฟสำรองบนเซิร์ฟเวอร์ (svbak) ก็ทำจากเซฟเดิม ผู้พัฒนาจึงกู้ได้แค่จุดเก่า
   แก้: ระหว่างล็อกเก็บความคืบหน้าลงคีย์แยก <KEY>_ulk ทุก 10 วินาที ตอนหยุดเกม และตอนปิดหน้า (ไม่แตะเซฟหลัก เพราะอีกเครื่องอาจเป็นเจ้าของเซฟอยู่)
     เข้าเกมครั้งถัดไป ระบบสำรอง (รอบที่ 69) ส่งขึ้น svbak ช่อง x เป็นชุด "ความคืบหน้าระหว่างล็อกเซฟ" แล้วลบคีย์ทิ้ง / ระหว่างล็อกที่ยังต่อเน็ตได้ ส่งขึ้นทันทีด้วย (lockTick)
     ล็อกหายแล้วเซฟหลักบันทึกได้ = ความคืบหน้าอยู่ในเซฟหลักแล้ว ลบคีย์ที่หน้านี้เขียนเอง (mine) ส่วนคีย์ค้างจากหน้าก่อน (has) ต้องรอส่งขึ้นก่อนค่อยลบ */
const ULK181={n:0,fail:0,err:'',t:0,has:0,mine:0,clr:0};window.__ULK181=ULK181;
const ulkKey181=()=>(window.__KEY||'ipo1')+'_ulk';
try{ULK181.has=localStorage.getItem(ulkKey181())?1:0}catch(e){}
function ulk181(force){try{if(window.__DUP||window.__FIXING||!window.__SAVE_LOCK)return;const n=Date.now();if(!force&&n-ULK181.t<10000)return;ULK181.t=n;
 const BP=window.__BOOTP,o=BP?Object.assign({},S,{x:BP.x,y:BP.y,alt:BP.alt}):Object.assign({},S);delete o.ck;delete o.dev;delete o.chat;delete o.snap;o.t=n;const js=JSON.stringify(o);if(!(js.length>2&&js.length<1900000)){ULK181.fail++;ULK181.err='size';return}
 const K=ulkKey181();let ok=false;try{localStorage.setItem(K,js);ok=true}catch(e){ULK181.err=String(e&&e.name||e).slice(0,30)}
 if(!ok){try{bakPrune(2);localStorage.setItem(K,js);ok=true}catch(e){ULK181.err=String(e&&e.name||e).slice(0,30)}}/* ที่เก็บเต็ม: ความคืบหน้าล่าสุดสำคัญกว่าเซฟสำรองในเครื่องชุดเก่า ลบเหลือ 2 ชุดแล้วลองใหม่ */
 if(ok){ULK181.n++;ULK181.fail=0;ULK181.mine=1;ULK181.has=0}else ULK181.fail++}catch(e){ULK181.fail++;ULK181.err=String(e&&e.message||e).slice(0,30)}}
function ulkClr181(){try{localStorage.removeItem(ulkKey181())}catch(e){}ULK181.mine=0;ULK181.clr++}
addEventListener('pagehide',()=>{try{ulk181(1)}catch(e){}});
CHK.push(()=>{const o=[];
 if(SAVEH.fail>=3)o.push('บันทึกเซฟ: เขียนเซฟในเครื่องล้มเหลวติดกัน '+SAVEH.fail+' ครั้ง ('+SAVEH.err+')');
 if(!window.__SAVE_LOCK&&!window.__DUP&&SAVEH.okT&&!document.hidden&&Date.now()-SAVEH.okT>180000)o.push('บันทึกเซฟ: ไม่มีการบันทึกสำเร็จเกิน 3 นาที');
 if(bakKeys('a').length>BAK_MAX)o.push('เซฟสำรอง: สำรองอัตโนมัติเกิน '+BAK_MAX+' ชุด');
 return o});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(bakKeys('a').length>BAK_MAX){bakPrune(BAK_MAX);fx.push(['bakmax','เซฟสำรองอัตโนมัติเกินจำนวน ล้างชุดเก่าให้แล้ว'])}});

//#endregion [game 000270]

//#region [game 000290] รอบ 178 (24 พ.ย. 2569 ผู้บงการสั่ง ห้ามมีการเล่นแบบไม่ถูกบันทึกอีก): หยุดเกม (เตะออก… | HALTM haltShow haltGo window.__HALT= addEventListener()
{const TABID=Math.random().toString(36).slice(2),LK='ipo_lock_'+(window.__KEY||'ipo1');try{localStorage.setItem(LK,TABID)}catch(e){}
addEventListener('storage',e=>{if(e.key===LK&&e.newValue&&e.newValue!==TABID&&!window.__DUP){window.__DUP=1;auto=false;walk=false;try{window.__HALT('tab')}catch(x){}}})}
/* ===== รอบ 178 (24 พ.ย. 2569 ผู้บงการสั่ง ห้ามมีการเล่นแบบไม่ถูกบันทึกอีก): หยุดเกม (เตะออก) แทนการล็อกเซฟแล้วปล่อยเล่นต่อ =====
   เดิมแท็บที่ถูกแท็บอื่นแทนที่ และเครื่องที่ถูกล็อกเซฟ ยังเดินและสู้ต่อได้ แต่ไม่บันทึก ผู้เล่นไม่รู้ตัว ของและขั้นพลังหายเป็นชั่วโมง
   ตอนนี้ __HALT(why) ซ่อนหน้าเกม แสดงหน้าหยุดเกมที่ตัวอ่านหน้าจออ่านทันที (role alertdialog) มีปุ่มเดียว กด Enter หรือแตะ = โหลดหน้าใหม่ เกมโหลดเซฟล่าสุดจากเซิร์ฟเวอร์
   why: tab = เปิดแท็บอื่นในเบราว์เซอร์เดียวกัน / kick = ตัวโหลดยืนยันแล้วว่าอีกเครื่องกำลังเล่นบัญชีนี้ / stuck = โหลดเซฟใหม่เองครบจำนวนแล้วยังล็อก
   tab และ kick ตั้ง __DUP ด้วย ตำแหน่งออนไลน์ เซฟ และรายงานหยุดส่ง ผู้อื่นจึงไม่เห็นตัวละครซ้อนสองที่ / stuck ไม่ตั้ง __DUP รายงานเครื่องยังส่งให้ผู้พัฒนาเห็น
   ไม่มีการเตะกันวน เพราะหน้าหยุดเกมไม่โหลดเอง ต้องให้ผู้เล่นกดเท่านั้น ระหว่างหยุด ปุ่มเกมทุกปุ่มไม่ทำงาน (ตัวกั้นที่ window ระดับ capture) ยกเว้น Tab และปุ่มบนหน้าหยุดเกม */
const HALTM={tab:'เปิดเกมบัญชีนี้ในแท็บอื่นแล้ว แท็บนี้จึงหยุดเกมไว้ เพื่อไม่ให้ความคืบหน้าทับกัน ความคืบหน้าทั้งหมดอยู่ที่แท็บที่เปิดล่าสุด ถ้าจะเล่นที่แท็บนี้ กด Enter หรือแตะปุ่ม เล่นที่แท็บนี้ เกมจะโหลดเซฟล่าสุดมาให้ และแท็บอื่นจะหยุดแทน',
 kick:'บัญชีนี้กำลังเล่นอยู่ที่เครื่องหรือเบราว์เซอร์อื่น เครื่องนี้จึงหยุดเกมไว้ เพื่อไม่ให้ความคืบหน้าทับกัน ความคืบหน้าทั้งหมดอยู่ที่เครื่องที่เล่นล่าสุด ถ้าจะเล่นที่เครื่องนี้ กด Enter หรือแตะปุ่ม เล่นที่เครื่องนี้ เกมจะโหลดเซฟล่าสุดมาให้ และอีกเครื่องจะหยุดแทน',
 net:'อินเทอร์เน็ตหลุด หรือเชื่อมต่อเซิร์ฟเวอร์ไม่ได้นานเกิน 20 วินาที เกมจึงตัดเจ้าออกไว้ก่อน เพื่อไม่ให้เล่นต่อแบบไม่ถูกบันทึก ความคืบหน้าก่อนหลุดยังเก็บอยู่ในเครื่องนี้ ไม่หาย เกมกำลังเชื่อมต่อใหม่ให้เอง พอเชื่อมต่อได้จะพากลับเข้าเกมเอง หรือกด Enter หรือแตะปุ่ม เข้าเกมใหม่เองก็ได้',
 nosave:'เครื่องนี้ส่งเซฟขึ้นเซิร์ฟเวอร์ไม่สำเร็จนานเกิน 5 นาที เกมจึงตัดเจ้าออกไว้ก่อน เพื่อไม่ให้เล่นต่อแบบไม่ถูกบันทึก ความคืบหน้าก่อนหน้านี้ยังเก็บอยู่ในเครื่องนี้ กด Enter หรือแตะปุ่ม เข้าเกมใหม่ ถ้ายังเป็นอีก แจ้งผู้ดูแล',
 stuck:'เครื่องนี้ส่งเซฟขึ้นเซิร์ฟเวอร์ไม่ได้ เกมจึงหยุดไว้ก่อน เพื่อไม่ให้เจ้าเล่นต่อแบบไม่ถูกบันทึก กด Enter หรือแตะปุ่ม โหลดเซฟล่าสุดอีกครั้ง ถ้ายังเป็นอีก แจ้งผู้ดูแล เกมส่งรายงานให้ผู้ดูแลแล้ว'};
const haltShow=()=>{const H=window.__HALTED;if(!H)return;let d=document.getElementById('halt');if(!d){d=document.createElement('section');d.id='halt';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','halt_t');d.setAttribute('aria-describedby','halt_d');d.style.cssText='max-width:520px;margin:12px auto;padding:12px;font-size:18px';
 const h=document.createElement('h2');h.id='halt_t';const p=document.createElement('p');p.id='halt_d';const b=document.createElement('button');b.id='halt_b';b.type='button';b.style.cssText='min-height:56px;min-width:220px;font-size:18px;padding:10px';b.onclick=haltGo;d.appendChild(h);d.appendChild(p);d.appendChild(b);document.body.insertBefore(d,document.body.firstChild)}
 const NT=H.why==='net'||H.why==='nosave';document.getElementById('halt_t').textContent=NT?'ตัดออกจากเกมชั่วคราว':H.why==='stuck'?'เกมหยุดไว้ชั่วคราว':'เกมหยุดที่'+(H.why==='tab'?'แท็บ':'เครื่อง')+'นี้';document.getElementById('halt_d').textContent=H.msg;document.getElementById('halt_b').textContent=NT?'เข้าเกมใหม่':H.why==='stuck'?'โหลดเซฟล่าสุดอีกครั้ง':H.why==='tab'?'เล่นที่แท็บนี้':'เล่นที่เครื่องนี้';
 d.hidden=false;const ap=document.getElementById('app');if(ap)ap.hidden=true;try{const lo=document.getElementById('logall');if(lo)lo.hidden=true}catch(e){}setTimeout(()=>{try{document.getElementById('halt_b').focus()}catch(e){}},60)};
const haltGo=()=>{try{if(!window.__HALTED||window.__HALTED.go)return;window.__HALTED.go=Date.now();try{sessionStorage.setItem('ipo_healmsg','1')}catch(e){}const b=document.getElementById('halt_b');if(b){b.textContent='กำลังโหลดเซฟล่าสุด';b.disabled=true}location.reload()}catch(e){}};
window.__HALT=why=>{try{if(window.__HALTED)return;why=HALTM[why]?why:'stuck';try{ulk181(1)}catch(e){}/* รอบ 181: ล็อกเซฟอยู่ก่อนหยุดเกม เก็บความคืบหน้าแยกไว้ในเครื่องก่อนหยุดบันทึก */window.__HALTED={why,t:Date.now(),msg:HALTM[why],go:0};if(why!=='stuck')window.__DUP=window.__DUP||1;
 try{auto=false;walk=false}catch(e){}try{if(mode==='input'&&typeof endAsk==='function')endAsk()}catch(e){}try{mode='play';mn=null}catch(e){}
 haltShow();say(HALTM[why],1);try{bugLog('หยุดเกม',why+' '+JSON.stringify(window.__LOCKWHY||{}).slice(0,100))}catch(e){}}catch(e){try{console.error('halt',e)}catch(x){}}};
addEventListener('keydown',e=>{try{if(!window.__HALTED)return;const b=document.getElementById('halt_b');if(e.key==='Tab'||e.key==='F5'||e.ctrlKey||e.metaKey||e.altKey){e.stopImmediatePropagation();return}/* ปุ่มของเบราว์เซอร์และตัวอ่านหน้าจอยังใช้ได้ (ไม่กั้นค่าเริ่มต้น) แต่ไม่ส่งต่อให้ปุ่มลัดในเกม เดิม Tab และ F5 ทะลุไปเปิดเมนูในเกม */if(e.target===b&&(e.key===' '||e.key==='Spacebar'))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(e.key==='Enter')return haltGo();if(Date.now()-(window.__HALTED.said|0)>4000){window.__HALTED.said=Date.now();say(window.__HALTED.msg,1)}haltShow()}catch(x){}},true);
CHK.push(()=>{const o=[];try{const H=window.__HALTED;if(window.__DUP&&!H)o.push('หยุดเกม: แท็บนี้ถูกแทนที่แต่เกมยังไม่หยุด เล่นต่อได้แบบไม่ถูกบันทึก');if(H){const d=document.getElementById('halt'),ap=document.getElementById('app');if(!d||d.hidden||!document.getElementById('halt_b'))o.push('หยุดเกม: ไม่มีหน้าหยุดเกมให้ผู้เล่นกด');if(ap&&!ap.hidden)o.push('หยุดเกม: หน้าเกมยังเปิดอยู่ระหว่างหยุด');if(!HALTM[H.why])o.push('หยุดเกม: เหตุผลผิด '+H.why);if(H.go&&Date.now()-H.go>20000)o.push('หยุดเกม: กดเล่นต่อแล้วหน้าไม่โหลดใหม่')}}catch(e){o.push('หยุดเกม ตัวตรวจพัง '+e.message)}return o});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const H=window.__HALTED;if(window.__DUP&&!H){window.__HALT('tab');fx.push(['halt178','หยุดเกมแท็บที่ถูกแทนที่'])}else if(H){const d=document.getElementById('halt'),ap=document.getElementById('app');if(!d||d.hidden||(ap&&!ap.hidden)){haltShow();fx.push(['halt178b','แสดงหน้าหยุดเกมคืน'])}if(!HALTM[H.why]){H.why='stuck';H.msg=HALTM.stuck;haltShow();fx.push(['halt178c','แก้เหตุผลหยุดเกม'])}if(H.go&&Date.now()-H.go>20000){H.go=0;const b=document.getElementById('halt_b');if(b)b.disabled=false;haltShow();fx.push(['halt178d','ให้กดเล่นต่อได้อีกครั้ง'])}}}catch(e){}});
/* รอบ 180 (24 พ.ย. 2569 ผู้บงการสั่ง): ตัดผู้เล่นออกจากเกมเมื่ออินเทอร์เน็ตไม่ดีหรือส่งเซฟขึ้นเซิร์ฟเวอร์ไม่ได้ ไม่ให้เล่นต่อแบบไม่ถูกบันทึก
   net = ฐานข้อมูลหลักหลุดการเชื่อมต่อติดกันเกิน 20 วินาที ขณะหน้าเกมแสดงอยู่ (นับใหม่ทุกครั้งที่กลับมาเปิดหน้าเกม โทรศัพท์พักจอแล้วกลับมาเน็ตกำลังต่อใหม่ จึงไม่โดนตัดผิด)
   nosave = เชื่อมต่ออยู่แต่มีความคืบหน้าค้างส่งเกิน 5 นาที (ไม่นับตอนล็อกเซฟ ซึ่งตัวโหลดจัดการเอง)
   ตัดแล้วหยุดบันทึกด้วย (ตั้ง __DUP) ความคืบหน้าก่อนตัดยังอยู่ในเครื่อง กดเข้าเกมใหม่แล้วตัวโหลดเลือกเซฟในเครื่องที่ใหม่กว่าแล้วส่งขึ้นเซิร์ฟเวอร์
   ไม่ตัด: โหมดเก็บในเครื่อง เซิร์ฟเวอร์ปิดฐานข้อมูลหลัก (ตรวจไม่ได้) หน้าเกมถูกซ่อน */
const NET180={off:0,visT:Date.now(),t:Date.now(),n:0,warn:0,warnT:0,rep:0,back:0,auto:0};window.__NET180=NET180;
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden){NET180.visT=Date.now();NET180.off=0}}catch(e){}});
/* ===== รอบ 182: ด่านตรวจการเชื่อมต่อและเซฟจุดเดียว (ยุบตัวตัดออก NET180 รอบ 180 กับตัวซ่อมค้างส่ง csBehind รอบ 110 เข้าด้วยกัน) =====
   เดิมสองตัวทำงานแยกกัน เกณฑ์ 5 นาทีเท่ากัน ตัวนี้ตรวจทุก 1 วินาทีจึงตัดออกก่อนที่ตัวซ่อม (ตรวจทุก 60 วินาที) จะได้สั่งส่งใหม่และเตือนผู้เล่น
   ลำดับ: ช่องสดหลุด ตัวโหลดสั่งต่อใหม่เองตั้งแต่ 3 วินาที (recon9) / หลุดเกิน 20 วินาที ตัดออก (net ตามคำสั่งรอบ 180) แล้วพากลับเข้าเกมเองเมื่อต่อได้ (haltBack182)
   ความคืบหน้าค้างส่ง 2 นาที สั่งส่งใหม่ สั่งต่อช่องสดใหม่ เตือนผู้เล่นครั้งเดียว / 5 นาที ตัดออก (nosave) / ส่งได้แล้วบอกว่าสำเร็จเฉพาะเมื่อเคยเตือน */
const csCode182=(C,r)=>{try{const e=[C&&C.err,r&&r.err,r&&r.tx,r&&r.skip,r&&r.permE&&('perm '+r.permE),r&&r.con===false?'offline':'',r&&r.perm?'rdoff':'',r&&r.q?'fsquota':'',r&&r.fbE?'fb '+r.fbE:''].filter(Boolean).join(' ');return ' รหัสปัญหา '+(e||'pending')+' แจ้งรหัสนี้กับผู้ดูแลได้'}catch(e){return ''}};
function haltBack182(){try{const H=window.__HALTED;if(!H||H.why!=='net'||H.go||H.auto)return;const C=window.__CSYNC,r=C&&typeof C.rd==='function'?C.rd():null,now=Date.now();
 if(!r||r.con!==true||now-H.t<4000){NET180.back=0;return}if(!NET180.back){NET180.back=now;return}if(now-NET180.back<2000)return;
 const K='ipo_back|'+(window.__KEY||'');let L=[];try{L=JSON.parse(localStorage.getItem(K)||'[]');if(!Array.isArray(L))L=[]}catch(e){L=[]}L=L.filter(t=>Number.isFinite(t)&&now-t<900000);
 if(L.length>=3){if(!H.bk){H.bk=1;say('เชื่อมต่อได้แล้ว กด Enter หรือแตะปุ่ม เข้าเกมใหม่',1)}return}/* กันวน: พากลับเองไม่เกิน 3 ครั้งใน 15 นาที */
 L.push(now);try{localStorage.setItem(K,JSON.stringify(L))}catch(e){}H.auto=1;NET180.auto=(NET180.auto|0)+1;say('เชื่อมต่อได้แล้ว กำลังพากลับเข้าเกม',1);setTimeout(()=>{try{haltGo()}catch(e){try{location.reload()}catch(x){}}},1500)}catch(e){}}
setInterval(()=>{try{NET180.t=Date.now();if(window.__HALTED){haltBack182();return}if(window.__OFFLINE_SAVE||window.__FIXING||!(typeof GMV!=='undefined'&&GMV.online))return;if(document.hidden){NET180.off=0;return}
 const C=window.__CSYNC,r=C&&typeof C.rd==='function'?C.rd():null;if(!r||r.err==='noinit'||r.perm)return;const now=Date.now();
 if(r.con===false){if(!NET180.off)NET180.off=now;if(now-NET180.off>20000&&now-NET180.visT>20000){NET180.n++;return window.__HALT('net')}}else NET180.off=0;
 const dirty=!window.__SAVE_LOCK&&(typeof C.unc==='function'?C.unc():(typeof C.dirty==='function'&&C.dirty())),age=dirty?now-Math.max(+window.__DIRT0||now,+C.okT||0,+NET180.visT||0):0;/* รอบ 182: นับเฉพาะเวลาที่เปิดหน้าเกมอยู่ สลับแอปไปนานแล้วกลับมา ได้เวลาส่งใหม่เต็ม 2 และ 5 นาที ไม่ถูกตัดออกทันที */
 if(dirty&&r.con!==false){if(age>300000){NET180.n++;return window.__HALT('nosave')}
  if(age>120000&&now-(NET180.rep||0)>60000){NET180.rep=now;try{window.__CLOUD_FLUSH&&window.__CLOUD_FLUSH(true)}catch(e){}try{C.recon&&C.recon('stuck')}catch(e){}
   if(!NET180.warn){NET180.warn=1;NET180.warnT=now;say('เตือน เซฟยังขึ้นเซิร์ฟเวอร์ไม่สำเร็จมา '+Math.floor(age/60000)+' นาที เกมกำลังส่งใหม่ให้ อย่าเพิ่งเปลี่ยนไปเล่นเครื่องอื่น'+csCode182(C,r),1)}}}
 if(NET180.warn&&!dirty&&+C.okT>NET180.warnT){NET180.warn=0;say('เซฟขึ้นเซิร์ฟเวอร์สำเร็จแล้ว เปลี่ยนเครื่องได้ตามปกติ',1)}}catch(e){}},1000);
CHK.push(()=>{const o=[];try{const C=window.__CSYNC;if(C&&C.inF&&Date.now()-(+C.inFT||0)>150000)o.push('ซิงก์เซฟ (รอบ 182): ก้อนเซฟค้างส่งเกิน 150 วินาที');if(C&&(C.inStuck|0)>3)o.push('ซิงก์เซฟ (รอบ 182): ปล่อยก้อนค้างไปแล้ว '+C.inStuck+' ครั้ง');if(GMV.online&&C&&typeof C.recon!=='function')o.push('ซิงก์เซฟ (รอบ 182): ไม่พบตัวสั่งต่อช่องสดใหม่ (เกมรุ่นเก่า)');if(GMV.online&&C&&typeof C.unc!=='function')o.push('ซิงก์เซฟ (รอบ 182): ไม่พบตัวนับความคืบหน้าที่ยังไม่ยืนยัน (เกมรุ่นเก่า)')}catch(e){o.push('ด่านตรวจรอบ 182 พัง '+e.message)}return o});
CHK.push(()=>{const o=[];try{if(Date.now()-NET180.t>15000&&!document.hidden)o.push('ตัดเมื่อเน็ตหลุด: ตัวเฝ้าการเชื่อมต่อหยุดทำงาน')}catch(e){o.push('ตัดเมื่อเน็ตหลุด ตัวตรวจพัง '+e.message)}return o});

//#endregion [game 000290]

//#region [game 000310] DA devAcct
/* บัญชีผู้พัฒนา (ตรวจ hash อีเมลของเกมเอง เก็บผล 2 วินาที) ใช้กับเพดานขั้นพลังและการซ่อนขั้นพลัง ไม่ต้องกรอกรหัสซ้ำ */
const DA={t:0,v:false};
const devAcct=()=>{const n=Date.now();if(n-DA.t<2000)return DA.v;DA.t=n;let o=false;try{o=!!GMV.acct()}catch(e){}DA.v=o;return o};

//#endregion [game 000310]

//#region [game 000500] รอบ 143: ล็อกแล้วปลดเองเร็ว ไม่ต้องพูด (เดิมพูดทั้งตอนล็อกและตอนปลด ติดๆ ดับๆ น่ารำค… | saveLockSaid LKF window.__LKF143= window.__LOCKOFF= setI
let saveLockSaid=0;const LKF={n:0,t:[],quiet:0,said:0};window.__LKF143=LKF;window.__LOCKOFF=()=>{const was=saveLockSaid;saveLockSaid=0;const nw=Date.now();LKF.n++;LKF.t=LKF.t.filter(x=>nw-x<600000).concat([nw]);if(LKF.t.length>=3){try{bugLog('เซฟล็อกสลับ',LKF.t.length+' ครั้งใน 10 นาที '+JSON.stringify(window.__LOCKWHY||{}).slice(0,120))}catch(e){}}/* รอบ 143: ล็อกแล้วปลดเองเร็ว ไม่ต้องพูด (เดิมพูดทั้งตอนล็อกและตอนปลด ติดๆ ดับๆ น่ารำคาญ) */if(!was)return;LKF.said++;say('เซฟกลับมาเชื่อมต่อแล้ว ไม่มีเครื่องอื่นเล่นต่อ เกมบันทึกความคืบหน้าล่าสุดของเจ้าและส่งขึ้นเซิร์ฟเวอร์แล้ว เล่นต่อได้ตามปกติ',1)};setInterval(()=>{try{if(window.__SAVE_LOCK&&!window.__HALTED&&Date.now()-(+window.__SAVE_LOCK||0)>65000&&Date.now()-saveLockSaid>(saveLockSaid?600000:0)){saveLockSaid=Date.now();walk=false;say('(รหัส '+(window.__LOCKBY||'-')+') เครื่องนี้หยุดบันทึกชั่วคราว เพราะยังตรวจเซฟกับเซิร์ฟเวอร์ไม่ได้ อินเทอร์เน็ตอาจหลุด เกมตรวจซ้ำให้เองทุก 5 วินาที ต่อได้แล้วจะบันทึกต่อเอง ถ้ามีเครื่องอื่นเล่นบัญชีนี้อยู่ เครื่องนี้จะหยุดเกมแล้วบอกเจ้า',1)}}catch(e){}},2000);/* รอบ 178: ล็อกจริงหยุดเกมภายในราว 15 วินาที ข้อความนี้เหลือไว้สำหรับตอนเน็ตหลุดนานจนตรวจไม่ได้ *//* แจ้งผู้เล่นเมื่อตัวโหลดล็อกเซฟ (เจอเซฟบนเซิร์ฟเวอร์ที่อีกเครื่องเขียนใหม่กว่า) */
CHK.push(()=>{const o=[];if(window.__SAVE_LOCK&&!window.__HALTED&&!saveLockSaid&&Date.now()-(+window.__SAVE_LOCK||0)>75000)o.push('เซฟออนไลน์: ถูกล็อกแต่ยังไม่ได้แจ้งผู้เล่น');return o});
window.__HEALSAY=()=>{try{walk=false;say('กำลังโหลดเซฟล่าสุดจากเซิร์ฟเวอร์ให้เอง รอสักครู่ เกมจะเริ่มใหม่ที่ความคืบหน้าล่าสุด',1)}catch(e){}};/* รอบ 177 */
try{if(sessionStorage.getItem('ipo_healmsg')){sessionStorage.removeItem('ipo_healmsg');setTimeout(()=>{try{if(!window.__HALTED)say(window.__SAVE_LOCK?'โหลดเซฟล่าสุดแล้ว กำลังตรวจเซฟกับเซิร์ฟเวอร์':'โหลดเซฟล่าสุดจากเซิร์ฟเวอร์แล้ว เซฟบันทึกตามปกติ เล่นต่อได้เลย',1)}catch(e){}},5000)}}catch(e){}
CHK.push(()=>{const o=[];try{const L=window.__SAVE_LOCK,H=window.__HALTED;if(L&&!H&&!window.__FIXING&&!window.__FIXPUSH&&Date.now()-(+L||0)>180000){const lb=window.__LOCKBY||'';if(lb!=='ow'&&lb!=='rd'&&lb!=='fs')o.push('เซฟออนไลน์: ล็อกค้างเกิน 3 นาทีโดยไม่มีรหัส ตัวปลดล็อกตรวจไม่ได้');else o.push('เซฟออนไลน์: ล็อกค้างเกิน 3 นาที (รหัส '+lb+') ยังตรวจกับเซิร์ฟเวอร์ไม่ได้')}if(H&&H.why==='stuck')o.push('เซฟออนไลน์: เกมหยุดเพราะส่งเซฟไม่ได้ โหลดเองครบจำนวนแล้ว')}catch(e){o.push('เซฟออนไลน์ ตัวตรวจล็อกพัง '+e.message)}return o});/* รอบ 177-178 */
CHK.push(()=>{const o=[];try{const C=window.__CSYNC,w=C&&typeof C.own==='function'?C.own():null;if(w&&w.lost&&!window.__SAVE_LOCK)o.push('เซฟออนไลน์: อีกเครื่องเป็นเจ้าของเซฟแล้วแต่เครื่องนี้ยังไม่หยุดบันทึก');if(w&&w.owned&&!w.lost&&!w.me&&w.con)o.push('เซฟออนไลน์: เจ้าของเซฟบนเซิร์ฟเวอร์ไม่ตรงกับเครื่องนี้')}catch(e){}return o});/* รอบ 112: ตรวจเจ้าของเซฟ */
/* รอบ 110: เซฟขึ้นเซิร์ฟเวอร์ไม่สำเร็จนานเกิน 5 นาที บอกผู้เล่นว่าอย่าเพิ่งเปลี่ยนเครื่อง และสั่งส่งใหม่ (เดิมเงียบ ผู้เล่นเปลี่ยนเครื่องแล้วความคืบหน้าย้อนไปเป็นชั่วโมง) */
const CSW={t:0,n:0};const csBehind=()=>{try{const C=window.__CSYNC;if(!C||typeof C.dirty!=='function'||window.__SAVE_LOCK||window.__DUP||window.__OFFLINE_SAVE||!(typeof GMV!=='undefined'&&GMV.online))return 0;if(!C.dirty())return 0;const base=Math.max(C.okT||0,C.t0||0);return base?Date.now()-base:0}catch(e){return 0}};
/* รอบ 182: ตัวซ่อมค้างส่งรอบ 110 (สั่งส่งใหม่และเตือนที่ 5 นาที ตรวจทุก 60 วินาที) ยุบเข้าด่านตรวจจุดเดียว NET180 แล้ว (เตือนและสั่งส่งใหม่ที่ 2 นาที) เดิมตัวตัดออกที่ 5 นาทีทำงานก่อนตัวนี้เสมอ */
CHK.push(()=>{const o=[];const b=csBehind();if(b>600000)o.push('เซฟออนไลน์: ส่งขึ้นเซิร์ฟเวอร์ไม่สำเร็จนาน '+Math.floor(b/60000)+' นาที');return o});
CHK.push(()=>{const o=[];try{if(GMV.online&&!window.__OFFLINE_SAVE&&!window.__DUP&&typeof window.__CLOUD_FLUSH!=='function')o.push('เซฟออนไลน์: ไม่พบตัวส่งเซฟล่าสุดก่อนออกจากระบบ')}catch(e){}return o});/* ตัวตรวจ: โหมดออนไลน์ต้องมีตัวส่งเซฟล่าสุดขึ้นเซิร์ฟเวอร์ก่อนออกจากระบบ (ยกเว้นตอนเซิร์ฟเวอร์ฟรีเต็ม) */

//#endregion [game 000500]

//#region [game 000530] PATCH 2 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) | GM_ALLOW S.acct= S.email= S.pname= GM_EMAILS
/* ===== PATCH 2 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ===== */
const GM_ALLOW=[];/* เพิ่มบัญชีทดสอบอื่นที่นี่ */
S.acct=window.__ACC||'';S.email=window.__EMAIL||'';S.pname=pickName179(S.pname);if(S.god==null)S.god=true;
const GM_EMAILS=[]/* ห้ามใส่อีเมลที่นี่ เพราะสมัครบัญชีไม่ต้องยืนยันอีเมล ใครสมัครด้วยอีเมลนั้นก็ได้สิทธิ์ GM */;/* ใส่อีเมลผู้ทดสอบเพิ่ม *//* สิทธิ์ GM: อยู่ใน closure เท่านั้น ต้องผ่านครบ 3 ชั้น (GMV.ok = อีเมลแอดมินตรง hash + ล็อกอินด้วยรหัสผ่านในหน้านี้ / gmOn = กรอกรหัสลับ GM แล้ว) และเช็กซ้ำทุกครั้ง */
let gmOn=false,gmT=0,gmV=false;
const gmValid=f=>{const t=Date.now();if(!f&&t-gmT<400)return gmV;gmT=t;let ok=false;try{ok=gmOn&&!!GMV.ok();if(f&&ok&&GMV.kick)GMV.kick()}catch(e){}if(gmOn&&!ok)gmRevoke();gmV=ok;return ok},
isGM=()=>gmValid(false),godOn=()=>isGM()&&!!S.god;

//#endregion [game 000530]

//#region [game 000560] PATCH14b ซ่อนจากผู้เล่นทั่วไป | setInterval() KEYS.F8=
setInterval(()=>{if(godOn()&&S.hp<mhp())S.hp=mhp()},500);
KEYS.F8='gm';
if(isGM())MAIN.push(['เมนูผู้ทดสอบ (GM)','F8']);/*PATCH14b ซ่อนจากผู้เล่นทั่วไป*/
if(isGM()){const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='GM';b.setAttribute('aria-label','ปุ่ม เมนูผู้ทดสอบ');b.onclick=()=>{if(mode==='input')return;handle({code:'F8',shiftKey:false});render()};$('pad').appendChild(b)}

//#endregion [game 000560]

//#region [game 001100] GMC22 gmCat22
const GMC22=[['อาวุธ',d=>d.u==='eq'],['เกราะ',d=>d.u==='arm'],['เครื่องประดับ (หมวก รองเท้า เข็มขัด กำไล แหวน สร้อยคอ)',d=>d.u==='acc'],['วัตถุดิบหลอมทุกช่อง แก่นหลอมสวรรค์ และยันต์โชค',(d,id)=>/^(r[fc]|lk)\d$/.test(id)||/^es_/.test(id)],['หีบสมบัติลับ',d=>d.u==='box'],['วัตถุดิบ',(d,id)=>d.u==='m'&&!/^(r[fc]|lk)\d$/.test(id)&&!/^es_/.test(id)],
 ['โอสถฟื้นเลือด',d=>d.u==='hp'],['โอสถฟื้นปราณ',d=>d.u==='qi'],['โอสถเพิ่มแต้มฝึกฝน',d=>d.u==='xp'],['คัมภีร์วิชา',d=>d.u==='sk'],['ของกิน',d=>d.u==='fd'],['เรือเหาะ',d=>d.u==='ship'],['ยันต์และของอื่นๆ',d=>!['eq','arm','acc','box','m','hp','qi','xp','sk','fd','ship'].includes(d.u)],['ทั้งหมด',()=>true]];
function gmCat22(cb){menu('เลือกหมวดของ',GMC22.map(c=>({t:c[0]+' '+Object.keys(I).filter(id=>I[id]&&c[1](I[id],id)).length+' ชิ้น',c})),{ent:x=>{const ids=Object.keys(I).filter(id=>I[id]&&x.c[1](I[id],id));if(!ids.length)return say('หมวดนี้ไม่มีของ');cb(ids)}})}

//#endregion [game 001100]

//#region [game 001210] PATCH 15 (เพิ่มต่อท้าย) ปลดล็อกเมนู GM ด้วยรหัสลับ (เก็บเฉพาะค่า Hash) + ปรับบาลานซ์ | MED_HOURS medBase GM_SALT,GM_HASH,GMK gmHash gmBtn

/* ===== PATCH 15 (เพิ่มต่อท้าย) ปลดล็อกเมนู GM ด้วยรหัสลับ (เก็บเฉพาะค่า Hash) + ปรับบาลานซ์ ===== */
const MED_HOURS=5;/* นั่งสมาธิล้วนๆ ใช้เวลากี่ชั่วโมงต่อหนึ่งขั้น (ยังไม่รวมโบนัสพื้นที่) */
const medBase=()=>R[S.step][3]/(MED_HOURS*3600);
const GM_SALT='mxg-28cb56df5d2f',GM_HASH='b49462a40bfdd17410c9cc1a2cb187564769cf065876cd7bbfe6e0bc0852a89c',GMK='ipo_gm_'+(window.__KEY||'ipo1');
async function gmHash(v){let h=await GMV.hs(v,GM_SALT);for(let i=0;i<10000;i++)h=await GMV.hs(h,GM_SALT);return h}
const gmBtn=()=>Array.from($('pad').children).find(b=>b.textContent==='GM');
const gmBtn2=()=>Array.from($('pad').children).find(b=>b.textContent==='ล้างพื้น');
function gmGrant(){gmOn=true;gmT=0;gmV=false;
 if(!MAIN.some(x=>x[1]==='F8'))MAIN.push(['เมนูผู้ทดสอบ (GM)','F8']);[['เร่งแต้มทดสอบ x60','F9'],['ตรวจสอบระบบ (Shift+F8)','S+F8'],['ล้างของตกพื้นทั้งเซิร์ฟเวอร์ (Shift+F9)','S+F9']].forEach(e=>{if(!MAIN.some(x=>x[1]===e[1]))MAIN.push(e)});
 if(!gmBtn()){const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='GM';b.setAttribute('aria-label','ปุ่ม เมนูผู้ทดสอบ');b.onclick=()=>{if(mode==='input')return;handle({code:'F8',shiftKey:false});render()};$('pad').appendChild(b)}
 if(!gmBtn2()){const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='ล้างพื้น';b.setAttribute('aria-label','ปุ่ม ล้างของตกพื้นทั้งเซิร์ฟเวอร์ (ผู้พัฒนา)');b.onclick=()=>{if(mode==='input')return;handle({code:'F9',shiftKey:true});render()};$('pad').appendChild(b)}
 mobSig='';renderMob()}
function gmRevoke(){gmOn=false;gmT=0;gmV=false;spd=1;noclip.on=false;
 for(let i=MAIN.length-1;i>=0;i--)if(['F8','F9','S+F8','S+F9'].includes(MAIN[i][1]))MAIN.splice(i,1);
 {const b=gmBtn();if(b)b.remove()}{const b=gmBtn2();if(b)b.remove()}
 mobSig='';renderMob();say('ล็อกสิทธิ์ผู้พัฒนากลับแล้ว',1)}
let gmFail=0,gmLock=0;
function gmPrompt(){if(!GMV.acct()){const w=GMV.why&&GMV.why();if(w)say(w,1);return}/*ไม่ใช่บัญชีแอดมิน: เงียบ ไม่บอกใบ้*/if(gmValid(true))return say('สิทธิ์ผู้พัฒนาปลดล็อกอยู่แล้ว กด F8 เปิดเมนู');
 if(GMV.ok()){gmGrant();return A.gm()}
 if(Date.now()<gmLock)return say('ใส่รหัสผิดหลายครั้ง รอสักครู่แล้วลองใหม่');
 ask('ใส่รหัสผ่านผู้พัฒนา',async v=>{if(!v)return say('ยกเลิก');let ok=false;try{if(!(await GMV.refresh()))return say('บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้พัฒนาบน Firebase');ok=!!GMV.hs&&!!GMV.ok()&&(await gmHash(v))===GM_HASH&&!!GMV.ok()}catch(e){}
  if(ok){gmFail=0;gmGrant();say('ปลดล็อกสิทธิ์ผู้พัฒนาแล้ว กด F8 เปิดเมนู พิมพ์ /gmoff ในแชทเพื่อล็อกกลับ',1)}
  else{if(++gmFail>=5){gmFail=0;gmLock=Date.now()+60000}say('รหัสไม่ถูกต้อง')}},{pw:'gm'})}/* รอบ 193: ช่องรหัสผ่านตั้งใน ask ตัวเลือก pw (เดิมตั้งหลัง ask แล้วห่อ endAsk ซ้อนอีกชั้น) */
/* รอบ 193: ตัวห่อ endAsk ที่คืนช่องรหัสผ่านเป็นช่องข้อความ ยุบรวมเข้า endAsk ต้นฉบับแล้ว (ต้นฉบับล้างรหัสที่พิมพ์ทิ้งด้วย) */
[['chatW',1,'โลก','พิมพ์แชทโลก'],['chatM',2,'แผนที่','พิมพ์แชทแผนที่']].forEach(([k,c,l,p])=>{A[k]=function(){ask(p,v=>{endAsk();if(v==='/gm')return gmPrompt();if(v==='/gmoff'&&gmOn)return gmRevoke();if(v)msg(c,'['+l+'] คุณ: '+v)})}});
try{localStorage.removeItem(GMK)}catch(e){}/*ไม่จำการปลดล็อกข้ามรอบ ต้องกรอกรหัสลับทุกครั้ง*/
/* บาลานซ์: บอสสู้คนเดียวได้เมื่อมีขั้น ศาสตรา เกราะ และโอสถพร้อม (ระบบปาร์ตี้ยังไม่เปิด) */
MS.forEach(m=>{if(BOSSES.includes(m.k)&&!m.dead)m.hp=MD[m.k].hp});

//#endregion [game 001210]

//#region [game 001350] PATCH 27 (เพิ่มต่อท้าย) กฎเหล็ก: ของฝั่งผู้พัฒนา (ตรวจสอบระบบ ตรวจสอบเสียง เร่งแต้มท… | ['diag','spd'].forEach()
/* ===== PATCH 27 (เพิ่มต่อท้าย) กฎเหล็ก: ของฝั่งผู้พัฒนา (ตรวจสอบระบบ ตรวจสอบเสียง เร่งแต้มทดสอบ) ใช้ได้เฉพาะแอดมิน ผู้เล่นทั่วไปกดแล้วไม่เกิดอะไรขึ้น ===== */
['diag','spd'].forEach(k=>{const f=A[k];if(typeof f==='function')A[k]=function(){if(!isGM())return;return f.apply(this,arguments)}});

//#endregion [game 001350]

//#region [game 001370] PATCH GM FULL - เขียนจากโค้ดจริง ไม่มั่ว

/* ===== PATCH GM FULL - เขียนจากโค้ดจริง ไม่มั่ว ===== */
{
 const isGMOk = ()=>{try{return typeof gmValid==='function'?gmValid(true):true}catch(e){return true}};
 const zAt = ()=>zoneAt(S.x,S.y);
 const full=()=>{S.hp=mhp();S.qi=mqi()};
  /* โหมดเดินทะลุย้ายไปรวมในฟังก์ชัน move ต้นฉบับแล้ว (รอบที่ 6) */


 const DESC={
  god:'ผู้เล่นจะไม่ตาย เลือดไม่ลดเมื่อโดนตี ใช้ทดสอบต่อสู้โดยไม่ต้องกลัวตาย กดอีกครั้งเพื่อปิด',
  all:'ได้ไอเทมทุกชนิด เรียนวิชาครบ ขั้นพลังสูงสุด และเงินจำนวนมากทันที ระวังข้อมูลเซฟจะเปลี่ยนมาก',
  item:'เลือกไอเทมจากรายการ แล้วพิมพ์จำนวนที่ต้องการ',
  skills:'เรียนวิชาต่อสู้ครบทุกวิชาโดยไม่ต้องซื้อหรือฝึก',
  lv:'พิมพ์เลขขั้นพลัง 1 ถึง 50 (1-10 หลอมรวมลมปราณ 11-20 สร้างรากฐาน 21-30 แก่นทองคำ 31-40 วิญญาณแรกเริ่ม 41-50 เทพแปลงกาย) แต้มฝึกฝนจะถูกล้าง เลือดและปราณเต็ม',
  cur:'พิมพ์จำนวน แล้วเพิ่มเงินทุกสกุลในเกมพร้อมกัน เช่น เหรียญทองและหินวิญญาณ',
  warp:'เลือกจุดจากรายการเพื่อวาร์ปไปทันที รวมถึงจุดที่จดไว้ด้วยตัวเอง',
  boss:'ทำให้บอสทุกตัวฟื้นกลับมาเต็มเลือดที่จุดเกิดทันที ไม่ต้องรอเวลาเกิดใหม่',
  mon:'เลือกชนิดสัตว์อสูร แล้วเสก 3 ตัวไว้ข้างหน้าทางตะวันออก ถ้าตรงนั้นอยู่ในแมพเดียวกัน',
  fill:'เลือด ปราณ และพลังบินเต็มทันที',
  errs:'แสดงรายการข้อผิดพลาดล่าสุดที่เกมจับได้เอง ใช้ดูเมื่อเกมแปลกๆ',
  selfcheck:'ให้เกมตรวจข้อมูลของตัวเองว่ามีอะไรผิดพลาดไหม เช่น ร้านค้าขายของที่ไม่มีอยู่จริง สูตรทำยาขาดวัตถุดิบ บอสดรอปของที่ไม่มี ระบบเสียง แล้วอ่านรายงานทันทีเหมือนกด Shift+F8',
  watchdog:'ให้ระบบเฝ้าระวังตรวจและซ่อมค่าที่ผิดปกติในเซฟตอนนี้ เช่น ค่าเป็นลบหรือไม่ใช่ตัวเลข โดยไม่ต้องรอ',
  viewS:'พิมพ์ข้อมูลตัวละครทั้งหมดลงหน้าต่างนักพัฒนา F12 ใช้ตอนต้องส่งให้ผู้พัฒนาดู',
  addWarp:'จดตำแหน่งที่ยืนอยู่ลงในรายการเมนูวาร์ป ไม่มีอะไรปรากฏบนพื้น และรายการจะหายเมื่อโหลดเกมใหม่',
  toggleSafe:'สลับแมพที่ยืนอยู่ระหว่างสถานะปลอดภัยกับอันตราย ตามที่เกมใช้กำหนดแมพ',
  killAll:'สัตว์อสูรทุกตัวในแมพนี้ตายทันที และจะเกิดใหม่ตามเวลาปกติ',
  respawnHerb:'สมุนไพรที่ถูกเก็บไปแล้วในแมพนี้งอกกลับมาทั้งหมดทันที',
  clearGround:'ลบของที่ตกอยู่บนพื้นในแมพนี้ทั้งหมด',
  toggleAI:'ปิดหรือเปิดการเคลื่อนไหวและโจมตีของสัตว์อสูร ใช้ได้เมื่อเกมอ่านตัวแปรนี้ ถ้าไม่มีผลแปลว่าเกมส่วนอื่นยังไม่ได้รองรับ',
  warpXY:'พิมพ์พิกัดเอง ตัวแรกซ้ายขวา ตัวที่สองเหนือใต้ เช่น 27,46 แล้ววาร์ปไปทันที',
  noclip:'เดินทะลุคน หน้าผา และประตูเขตได้ แต่ยังอยู่ในแผนที่ที่มีอยู่เท่านั้น ออกนอกขอบแผนที่ไม่ได้ ปิดเองเมื่อล็อกสิทธิ์ผู้พัฒนา',
  setExp:'พิมพ์ตัวเลขแต้มฝึกฝนที่ต้องการ ใช้ทดสอบการทะลุขั้น',
  setProgress:'เปิดเมนูย่อย ตั้งจำนวนที่ฆ่า เลือกสำนัก หรือปลดตำราลับ',
  skipTime:'ทำให้เช็กอินรายวัน วงล้อ และข่าวลือ ใช้ซ้ำได้อีกครั้งในวันเดียวกัน ไม่ต้องรอพรุ่งนี้',
  breakSave:'จงใจทำให้ข้อมูลเซฟเสีย แล้วดูว่าระบบซ่อมเองทำงานไหม ใช้เพื่อทดสอบเท่านั้น ควรสำรองเซฟก่อน',
  setSpd:'พิมพ์ตัวคูณความเร็วฝึกฝนตอนนั่งสมาธิ 1 คือปกติ 10 คือเร็วขึ้น 10 เท่า (ไม่ใช่ความเร็วเดิน)',
  backup:'บันทึกเซฟตอนนี้เป็นเซฟสำรอง แล้วแสดงรายการเซฟสำรองให้เลือกกู้คืน',
  sndlib:'บรรทัดแรกบอกสถานะระบบเสียง เสียงที่ถอดรหัสพร้อมเล่น และเสียงเดิน ถัดไปเป็นเสียงจริงที่ใช้อยู่ บอกชื่อ ใช้กับเหตุการณ์อะไร และผู้บันทึกเสียง แล้วตามด้วยเสียงสำรองที่ยังไม่ได้ใช้ กด Enter ที่ชื่อเสียงเพื่อฟัง',
  gift:'ส่งไอเทมและเงินให้ผู้เล่นรายบุคคลหรือทั้งเกม ต้องมี gm/UID ของผู้พัฒนาเป็น true ใน Realtime Database',
  svclear:'ผู้เล่นทุกคนที่ออนไลน์ถูกล้างของที่ตกอยู่บนพื้นทุกแผนที่ทันที พร้อมเสียงกวาดและประกาศให้ทุกคนรู้ คนที่ออฟไลน์ถูกล้างตอนเข้าเกมครั้งถัดไป ของที่ผู้เล่นทิ้งไว้ก็หายด้วย สั่งซ้ำได้ทุก 20 วินาที ต้องมีกฎ servercmd ในฐานข้อมูล',
  players:'เปิดรายชื่อผู้เล่นออนไลน์ทุกแมพ บอกระดับขั้น ที่อยู่ และพิกัด เลือกชื่อแล้วดึงตัวมาหาเจ้า หรือวาร์ปไปหาเขา ดึงตัวไม่ได้ถ้าเขากำลังรับทัณฑ์สายฟ้าหรือขั้นพลังยังไม่ถึงเขตของเจ้า ต้องมีกฎ summon ในฐานข้อมูล',
  hideLv:'ซ่อนขั้นพลังของเจ้าจากผู้เล่นอื่น คนอื่นจะเห็นเป็น ไม่ทราบระดับ ในรายชื่อออนไลน์ กดอีกครั้งเพื่อแสดง',
  tribtest:'ซ้อมทัณฑ์สายฟ้า เลือกชนิด 4 สาย 7 สาย หรือ 9 สาย ซ้อมได้ทุกที่ ไม่เสียอะไร ไม่เลื่อนขั้น ถ้าอมตะเปิดอยู่จะไม่เสียเลือดจริง ปิดอมตะก่อนถ้าอยากลองรับสายฟ้าจริง',
  muslib:'บรรทัดแรกบอกสถานะดนตรี ถัดไปเป็นแบบเพลงของแต่ละสถานที่ กด Enter เพื่อฟังแบบนั้น 40 วินาที แล้วตามด้วยเสียงเหตุการณ์จากเครื่องดนตรีจีน เสียงชีวิตในแต่ละเขต เสียงวิชา 3 จังหวะ 5 ธาตุ เสียงอสูรครบ 5 แบบทุกชนิด และเสียงหลายจังหวะ เช่น เปิดกระเป๋า กด Enter เพื่อฟัง ใส่หูฟังฟังซ้ายขวาได้'
 };
 const withDesc=a=>a.map(it=>(it.a&&DESC[it.a])?Object.assign({},it,{t:it.t+' — '+DESC[it.a]}):it);
  A.gm = function(){
   if(!GMV.acct())return;/* ไม่ใช่บัญชีผู้พัฒนา: เงียบ ไม่บอกใบ้ (เดิมพูดว่าไม่มีสิทธิ์ให้ผู้เล่นทุกคนได้ยิน) */
   if(!isGMOk()){mode='play';return gmPrompt()}/* ยังไม่ปลดล็อก: ปลดล็อกให้ถ้าเป็นบัญชีผู้พัฒนา */
   menu('เมนูผู้พัฒนา',withDesc([
   {t:'--- ของเดิม ---'},
   {t:'อมตะ '+(S.god?'เปิด':'ปิด'), a:'god'},
   {t:'รับทุกอย่าง', a:'all'},
   {t:'เสกไอเทม', a:'item'},
   {t:'เรียนทักษะทั้งหมด', a:'skills'},
   {t:'ตั้งระดับขั้น (ตอนนี้ '+realmName(S.step)+')', a:'lv'},
   {t:'เพิ่มเงินทุกระดับ', a:'cur'},
   {t:'วาร์ปไปจุดต่างๆ', a:'warp'},
   {t:'เรียกบอสเกิด', a:'boss'},
   {t:'เสกมอนข้างตัว', a:'mon'},
    {t:'เติมเลือด ปราณ เหาะ', a:'fill'},
    {t:'--- ผู้เล่นและเซิร์ฟเวอร์ ---'},
    ...GMREG.map(e=>({t:typeof e.t==='function'?e.t():e.t,a:e.a,f:e.f})),
    {t:'ซ้อมทัณฑ์สายฟ้า ไม่เสียอะไร ไม่เลื่อนขั้น', a:'tribtest'},
    {t:'--- ใหม่: ตรวจหาข้อผิดพลาด ---'},
   {t:'ดูข้อผิดพลาดล่าสุดที่เกมจับได้', a:'errs'},
   {t:'ตรวจความถูกต้องของร้านค้า สูตร และบอส', a:'selfcheck'},
   {t:'ซ่อมข้อมูลเซฟทันที', a:'watchdog'},
   {t:'ดูข้อมูลตัวละครทั้งหมด (ในหน้าต่างนักพัฒนา F12)', a:'viewS'},
   {t:'--- ใหม่: โลกและแผนที่ ---'},
   {t:'จดที่ยืนอยู่นี้เพิ่มลงรายการวาร์ป', a:'addWarp'},
   {t:'สลับแมพนี้ ปลอดภัย/อันตราย (ตอนนี้ '+(zAt()?.safe?'ปลอดภัย':'อันตราย')+')', a:'toggleSafe'},
   {t:'ฆ่าสัตว์อสูรทั้งหมดในแมพนี้', a:'killAll'},
   {t:'ให้สมุนไพรในแมพนี้งอกใหม่ทั้งหมด', a:'respawnHerb'},
   {t:'เก็บกวาดของที่ตกบนพื้นในแมพนี้', a:'clearGround'},
   {t:'ปิด/เปิดการเคลื่อนไหวของสัตว์อสูร', a:'toggleAI'},
   {t:'--- ใหม่: ผู้เล่นและการทดสอบ ---'},
   {t:'วาร์ปไปตามพิกัด (พิมพ์ตัวเลขเอง)', a:'warpXY'},
   {t:'เปิด/ปิดโหมดเดินทะลุทุกอย่าง', a:'noclip'},
   {t:'ตั้งแต้มฝึกฝนด้วยการพิมพ์ตัวเลข', a:'setExp'},
   {t:'ตั้งจำนวนที่ฆ่า / สำนัก / ตำราลับ', a:'setProgress'},
   {t:'รีเซ็ตของรายวัน (เช็กอิน วงล้อ ข่าวลือ)', a:'skipTime'},
   {t:'ทดสอบทำเซฟเสียเพื่อดูว่าระบบซ่อมเองได้ไหม', a:'breakSave'},
   {t:'--- ใหม่: ความเร็วและการควบคุม ---'},
   {t:'ตั้งตัวคูณความเร็วฝึกฝนตอนนั่งสมาธิ พิมพ์ตัวเลข (ตอนนี้ '+spd+')', a:'setSpd'},
   {t:'สำรอง/กู้คืนเซฟในเกม', a:'backup'},
   {t:'--- ใหม่: เสียง ---'},
   {t:'คลังเสียงจริงทั้งหมด ฟังทีละเสียง', a:'sndlib'},
   {t:'ดนตรีจีนโบราณและเสียงรอบตัว ฟังทีละแบบ', a:'muslib'},
   {t:'--- ใหม่: กันบั๊ก (รอบที่ 5) ---'},
   {t:'บันทึกบั๊กย้อนหลัง '+BUGL.length+' รายการ (ล่าสุดก่อน)', a:'buglog'},
   {t:'ล้างบันทึกบั๊กย้อนหลัง', a:'bugclear'},
  ]),{ent:x=>{
    try{
     if(!isGMOk()){mode='play';return}
     if(typeof x.f==='function'){x.f(x);return}/* รายการที่ระบบออนไลน์ฝากไว้ใน GMREG */
     if(x.a==='tribtest'){menu('ซ้อมทัณฑ์สายฟ้า เลือกชนิด',Object.keys(TRIB).map(k=>({t:TRIB[k].n+' '+TRIB[k].b+' สาย แรงสายละ '+Math.round(TRIB[k].lo*100)+' ถึง '+Math.round(TRIB[k].hi*100)+' เปอร์เซ็นต์ของเลือดสูงสุด รัศมี '+TRIB[k].r+' ก้าว',k})),{ent:y=>{if(!gmValid(true))return;if(TB.on){mode='play';return say('ทัณฑ์สายฟ้ากำลังดำเนินอยู่')}menu('ซ้อม '+TRIB[y.k].n+' เลือกแบบ',[{t:'ซ้อมแบบสั้น ไม่รอเตรียมตัว ไม่ประกาศ',o:{}},{t:'ซ้อมเต็มรูปแบบ เตรียมตัว 30 วินาที และประกาศให้ผู้เล่นอื่นเห็นว่าเป็นการซ้อม ไม่ทำร้ายใคร',o:{prep:30000,net:true}}],{ent:z=>{if(!gmValid(true))return;mode='play';if(TB.on)return say('ทัณฑ์สายฟ้ากำลังดำเนินอยู่');tribGo(TRIB[y.k],true,S.step,z.o)}})}})}
     else if(x.a==='god'){S.god=!S.god;mode='play';say('อมตะ '+(S.god?'เปิด':'ปิด'))}
    else if(x.a==='fill'){full();mode='play';say('เติมเต็มแล้ว')}
    else if(x.a==='skills'){S.known=Object.keys(SK);mode='play';say('เรียนครบ '+S.known.length+' วิชา')}
    else if(x.a==='all'){Object.keys(I).forEach(id=>add(id,I[id].u==='eq'||I[id].u==='arm'?1:99));S.known=Object.keys(SK);S.step=R.length-1;S.exp=0;S.coin+=10000000;S.gold+=1000000000;S.sm+=9999;S.sh+=9999;S.sx+=9999;full();lastStep=S.step;mode='play';say('รับทุกอย่างแล้ว ระดับ '+realmName(S.step))}
    else if(x.a==='boss'){MS.forEach(m=>{if(BOSSES.includes(m.k)){m.dead=0;m.hp=MD[m.k].hp;m.x=m.home[0];m.y=m.home[1]}});S.bd={};mode='play';say('บอสเกิดหมดแล้ว')}
    else if(x.a==='lv'){mode='play';ask('พิมพ์ระดับขั้น 1 ถึง '+R.length+' (1-10 หลอมรวมลมปราณ 11-20 สร้างรากฐาน 21-30 แก่นทองคำ 31-40 วิญญาณแรกเริ่ม 41-50 เทพแปลงกาย)',v=>{if(!gmValid(true))return;const n=parseInt(v);if(!(n>=1&&n<=R.length))return say('ยกเลิก ระดับต้องอยู่ระหว่าง 1 ถึง '+R.length);S.step=n-1;S.exp=0;full();lastStep=S.step;say('ตั้งเป็น '+realmName(S.step));render()})}
    else if(x.a==='cur'){mode='play';ask('จำนวนที่จะเพิ่ม',v=>{const n=parseInt(v);if(!(n>0))return say('ยกเลิก');S.coin+=n;S.gold+=n*100;S.sm+=n;S.sh+=n;S.sx+=n;say('เพิ่มสกุลละ '+n)})}
    else if(x.a==='item'){menu('เสกไอเทม',Object.keys(I).map(id=>({t:I[id].n,id})),{ent:y=>ask('จำนวน',v=>{const n=parseInt(v);if(n>0){add(y.id,n);say('ได้ '+I[y.id].n+' x'+n)}})})}
    else if(x.a==='mon'){menu('เสกมอน',Object.keys(MD).map(k=>({t:MD[k].n+' พลัง '+mpw(k),k})),{ent:y=>{const z=zAt();let c=0;for(let i=0;i<3;i++){const nx=S.x+2+i,ny=S.y;if(zoneAt(nx,ny)===z){spawn(z,y.k,nx,ny);MS[MS.length-1].tmp=1;c++}}mode='play';say('เสก '+MD[y.k].n+' '+c+' ตัว (อยู่ในกรอบรอบจุดเสก)')}})}
    else if(x.a==='warp'){menu('วาร์ป',W.map(w=>({t:Z.find(z=>z.id===w.z).n+' : '+w.n,w})),{ent:y=>{posAllow();S.x=y.w.x;S.y=y.w.y;posNote();S.med=false;target=null;walk=false;PEND=null;mode='play';say('วาร์ปไป '+y.w.n);render()}})}
    // ใหม่
    else if(x.a==='errs'){const L=window.__ERRS||[];if(!L.length)return say('ยังไม่มีข้อผิดพลาด');menu('ข้อผิดพลาด '+L.length+' รายการ',L.slice(-20).map((e,i)=>({t:(e.msg||e).toString().slice(0,80)})))}
    else if(x.a==='selfcheck'){if(typeof A.diag==='function')A.diag();else say('ระบบตรวจยังไม่พร้อม')}/* เดิมเรียก selfCheck ที่อยู่คนละบล็อกจึงไม่เคยทำงาน ตอนนี้เรียกรายงานเดียวกับ Shift+F8 */
    else if(x.a==='watchdog'){if(typeof window.__WD==='function'){window.__WD();say('ตรวจและซ่อมข้อมูลเซฟแล้ว ถ้ามีจุดที่ซ่อมจะแจ้งทีละเรื่อง')}else say('ระบบซ่อมยังไม่พร้อม')}/* เดิมเรียก watchdog ที่อยู่คนละบล็อกจึงไม่เคยทำงาน */
    else if(x.a==='viewS'){console.log('S =',JSON.stringify(S,null,2));say('แสดงข้อมูลตัวละครในหน้าต่างนักพัฒนา F12 แล้ว มี '+Object.keys(S).length+' รายการ')}
    else if(x.a==='addWarp'){const z=zAt();const nm='จุดทดสอบ ซ้ายขวา '+S.x+' เหนือใต้ '+S.y;W.push({z:z.id,n:nm,x:S.x,y:S.y});say('เพิ่ม '+nm+' ลงรายการวาร์ปแล้ว เปิดเมนูวาร์ปไปจุดต่างๆ จะเห็น ตรงนี้ไม่มีอะไรปรากฏบนพื้น และรายการจะหายเมื่อโหลดเกมใหม่');save()}
    else if(x.a==='toggleSafe'){const z=zAt();if(z){z.safe=z.safe?0:1;say('แมพ '+z.n+' ตอนนี้ '+(z.safe?'ปลอดภัย':'อันตราย'));save()} }
    else if(x.a==='killAll'){const z=zAt();let c=0;MS.forEach(m=>{if(!m.dead&&m.z===z.id){m.dead=Date.now();c++}});say('ฆ่ามอนในแมพนี้ '+c+' ตัว')}
    else if(x.a==='respawnHerb'){const z=zAt();let c=0;ND.forEach(n=>{if(n.z===z.id&&n.dead){n.dead=0;c++}});say('รีสมุนไพร '+c+' ต้น')}
    else if(x.a==='clearGround'){const z=zAt();const before=S.ground.length;S.ground=S.ground.filter(g=>zoneAt(g.x,g.y)!==z);say('เคลียร์ของตกพื้น '+(before-S.ground.length)+' ชิ้น')}
    else if(x.a==='toggleAI'){window.__AI_OFF=!window.__AI_OFF;say('AI มอน '+(window.__AI_OFF?'ปิด':'เปิด'))}
    else if(x.a==='warpXY'){mode='play';ask('พิมพ์ตัวเลข 2 ตัวคั่นด้วยจุลภาค ตัวแรกคือซ้ายขวา (ตะวันออกเพิ่ม) ตัวที่สองคือเหนือใต้ (ใต้เพิ่ม) เช่น 27,46',v=>{const m=v.split(',').map(x=>parseInt(x.trim()));if(m.length===2&&!isNaN(m[0])&&!isNaN(m[1])){posAllow();S.x=m[0];S.y=m[1];posNote();say('วาร์ปไปที่ ซ้ายขวา '+S.x+' เหนือใต้ '+S.y);render()}else say('รูปแบบผิด')})}
    else if(x.a==='noclip'){noclip.on=!noclip.on;mode='play';say('โหมดเดินทะลุ '+(noclip.on?'เปิดแล้ว เดินทะลุได้ทุกอย่าง':'ปิดแล้ว'))}
    else if(x.a==='setExp'){mode='play';ask('พิมพ์แต้มฝึกฝน',v=>{const n=parseInt(v);if(n>=0){S.exp=n;say('ตั้งแต้มฝึกฝนเป็น '+n)}})}
    else if(x.a==='setProgress'){menu('ตั้งค่าความคืบหน้า',[{t:'เพิ่มจำนวนที่ฆ่า — พิมพ์จำนวนอสูรที่ถือว่าฆ่าแล้ว ทำให้ความคืบหน้าของข่าวลือนับเพิ่ม',a:'kills'},{t:'ตั้งสำนัก — เลือกสำนักที่จะเข้าร่วมทันทีโดยไม่ต้องไปสมัคร แต่ละสำนักให้โบนัสต่างกัน',a:'sect'},{t:'ปลดตำราลับทั้งหมด — ได้ตำราลับครบทั้ง 4 เล่มทันที',a:'sec'}],{ent:y=>{
      if(y.a==='kills'){mode='play';ask('ใส่จำนวนที่ฆ่าที่จะเพิ่ม',v=>{const n=parseInt(v);if(n>0){try{if(HOOK.rumAdv)HOOK.rumAdv('kill',n)}catch(e){} say('เพิ่มจำนวนที่ฆ่า '+n)}})}
      else if(y.a==='sec'){S.sec=['dbl','sense','rec','deathres'];S.frag={dbl:5,sense:6,rec:10,deathres:12};mode='play';say('ปลดตำราลับครบ 4 อันแล้ว')}
      else if(y.a==='sect'){menu('เลือกสำนัก',Object.keys(SECT).map(k=>({t:SECT[k].n+' — '+SECT[k].d,k})),{ent:q=>{S.sect=q.k;S.sectDone=1;mode='play';say('ตั้งสำนักเป็น '+SECT[q.k].n)}})}
    }})}
    else if(x.a==='skipTime'){S.dly='';S.rumD='';S.whd='';if(S.ckin&&typeof S.ckin==='object'&&HOOK.ydKey){S.ckin.d=HOOK.ydKey()}/* เช็กอินครั้งถัดไปนับต่อเนื่องจากเดิม */mode='play';say('รีเซ็ตแล้ว กด J เช็กอินใหม่ได้ ต่อเนื่องจากเดิม กด Y หมุนวงล้อใหม่ได้ ข่าวลือจะสร้างใหม่เมื่อเปิดดู')}
    else if(x.a==='breakSave'){S.hp=NaN;S.x=-999;S.inv.push({id:'NO_SUCH_ITEM_XXX',q:1});mode='play';say('ทำเซฟเสียแล้ว รอ 3 วินาทีระบบจะซ่อมให้เอง ดูผลที่ Shift+F8')}
    else if(x.a==='setSpd'){mode='play';ask('ใส่ตัวคูณความเร็วฝึกฝนตอนนั่งสมาธิ เช่น 1, 10, 100, 1000',v=>{const n=parseFloat(v);if(n>0){spd=n;say('ตั้งความเร็วฝึกฝนตอนนั่งสมาธิเป็น '+n+' เท่า')}})}
    else if(x.a==='sndlib'){const AU=window.__AUDIO;if(AU&&typeof AU.libMenu==='function')AU.libMenu();else say('ระบบเสียงยังไม่พร้อม')}
    else if(x.a==='buglog'){if(!BUGL.length){mode='play';say('ยังไม่มีบั๊กที่บันทึกไว้')}else menu('บันทึกบั๊กย้อนหลัง '+BUGL.length+' รายการ',BUGL.slice().reverse().map(b=>({t:new Date(b.t).toLocaleString('th-TH')+' ['+b.s+'] '+b.m+(b.n>1?' ซ้ำ '+b.n+' ครั้ง':'')+(b.d?' ข้อมูล '+b.d:'')})))}
    else if(x.a==='bugclear'){BUGL.length=0;try{localStorage.removeItem(BUGK)}catch(e){}mode='play';say('ล้างบันทึกบั๊กย้อนหลังแล้ว')}
    else if(x.a==='muslib'){const AU=window.__AUDIO;if(AU&&typeof AU.musMenu==='function')AU.musMenu();else say('ระบบดนตรียังไม่พร้อม')}
    else if(x.a==='backup'){try{localStorage.setItem(bakPre()+Date.now()+'|m',JSON.stringify(S))}catch(e){say('บันทึกเซฟสำรองด้วยมือไม่สำเร็จ พื้นที่เก็บข้อมูลเต็ม',1)}
     const pl=bakPre().length,own=bakKeys().reverse().map(k=>{const r=k.slice(pl).split('|');return{t:(r[1]==='m'?'สำรองด้วยมือ ':'สำรองอัตโนมัติ ')+new Date(parseInt(r[0])).toLocaleString('th-TH'),k}}),
      old=Object.keys(localStorage).filter(k=>k.startsWith('ipo_backup_')).map(k=>({t:'สำรองรุ่นเก่า ไม่ระบุบัญชี '+new Date(parseInt(k.slice(11))).toLocaleString('th-TH'),k}));
     menu('เลือกเซฟสำรองที่จะกู้คืน',own.concat(old),{ent:y=>{let o=null;try{o=JSON.parse(localStorage.getItem(y.k)||'null')}catch(e){}
      if(!okSave(o)){say('เซฟสำรองชุดนี้เสียหรืออ่านไม่ได้ ไม่กู้คืนให้ ลองเลือกชุดอื่น',1);return}
      S=Object.assign(S,o);stepFix();try{if(typeof window.__WD==='function')window.__WD()}catch(e){}say('กู้คืนเซฟสำรองแล้ว');render();save()}})}
   }catch(e){say('เมนูผู้พัฒนาผิดพลาด '+e.message)}}
 })};
}

//#endregion [game 001370]

//#region [game 001380] PATCH MP1 เรดาร์ผู้เล่นอื่น (กด P) + รายชื่อคนออนไลน์ (Shift+F1) ย้ายมาใช้ Realtime …

/* ===== PATCH MP1 เรดาร์ผู้เล่นอื่น (กด P) + รายชื่อคนออนไลน์ (Shift+F1) =====
   ย้ายมาใช้ Realtime Database ทั้งหมด (presence/{ช่อง}/{uid}) ไม่ใช้ Firestore แล้ว
   ส่งตำแหน่งตัวเองแบบเรียลไทม์ เดินอยู่ส่งทุกครึ่งวินาที ยืนเฉยๆ ส่งทุก 15 วินาที ลบเองอัตโนมัติเมื่อหลุดการเชื่อมต่อ (onDisconnect) ฟังตำแหน่งคนรอบตัว 9 ช่องแบบเรียลไทม์ (onValue)
   ปิดทั้งระบบได้ด้วย window.__MP_OFF=true */
{
 const MP={ready:false,failed:false,err:null,auth:null,rt:null,rdb:null,lastW:0,lx:null,ly:null,lz:null,busy:false,rcell:null,off:0,offT:0,myT:0,odc:'',scanT:0,scanBusy:0,healed:0,dupSeen:0,dupT:0,wt:{},left:{},/* รอบที่ 13: wt[ช่อง] = เวลา t ที่เขียนลงช่องนั้นครั้งหลังสุด left[ช่อง] = เวลาที่เดินออกจากช่องนั้น (ใช้แยกบันทึกของเจ้าเองออกจากอีกเครื่อง) */yieldT:0,lastMove:0,px:null,py:null,fx:{},pwT:0,pwL:0};/* รอบ 180: fx[ช่อง] = เวลาของสำเนาตัวเองที่อื่นที่เห็นล่าสุด pwT/pwL = จำตำแหน่งที่เคยเขียนข้ามการรีเฟรช */
 const RTU='https://wongtragoon-6123-default-rtdb.firebaseio.com';
 const isPerm=e=>/permission/i.test(String((e&&(e.code||''))||'')+' '+String((e&&e.message)||''));
 const DE={};
 const devErr=(tag,e)=>{try{
  const m=tag+': '+String((e&&(e.code||e.message))||e).slice(0,160);
  try{const L=(window.__ERRS=window.__ERRS||[]);L.push(new Date().toTimeString().slice(0,8)+' '+m);if(L.length>50)L.shift()}catch(x){}
  try{console.warn(tag,e)}catch(x){}
  const n=Date.now();if(n-(DE[tag]||0)<60000)return;DE[tag]=n;
  if(isGM())say('[ผู้พัฒนา] '+m,1)
 }catch(x){}};
 const cellOf=(x,y)=>Math.floor(x/40)+'_'+Math.floor(y/40);
 const safeK=s=>String(s||'').replace(/[.#$\[\]\/]/g,'_').slice(0,40);
 const FBU='https://www.gstatic.com/firebasejs/10.14.1/';
 const online=()=>{try{return typeof GMV!=='undefined'&&!!GMV.online}catch(e){return false}};
 const DEVM=t=>{try{return isGM()?t:'ระบบนี้ยังใช้งานไม่ได้ชั่วคราว ลองใหม่ภายหลัง'}catch(e){return 'ระบบนี้ยังใช้งานไม่ได้ชั่วคราว ลองใหม่ภายหลัง'}};
 const errMsg=e=>isPerm(e)
  ?DEVM('Realtime Database ยังไม่อนุญาตให้ใช้ระบบเห็นผู้เล่นอื่น ต้องเพิ่มกฎ presence ในหน้า Realtime Database > Rules ของ Firebase ก่อน')
  :'ระบบเห็นผู้เล่นอื่นเชื่อมต่อไม่ได้ในตอนนี้ ลองใหม่ภายหลัง';
 const zn=(x,y)=>{const z=zoneAt(x,y);return z?z.n:'นอกแผนที่'};
 /* รอบ 137: บ้าน คฤหาสน์ โลกใบเล็ก เรือ สำนักส่วนตัว ของทุกคนใช้แผนที่ชุดเดียวกัน (แยกด้วยตัวกรองความเป็นส่วนตัว) ชื่อแผนที่บ้านเขียนว่า ของเจ้า
    เดิมรายชื่อผู้เล่นอ่านชื่อแผนที่ตรงๆ คนอยู่บ้านตัวเองจึงขึ้นว่าอยู่ในบ้านของเจ้า และบอกทิศระยะเหมือนอยู่ที่เดียวกัน ตอนนี้บอกว่าเป็นของใคร และบอกทิศเฉพาะคนที่อยู่ที่เดียวกับเราจริง */
 const PRIVZ9=id=>/^bd_h[mr]/.test(id)||id==='ps_in'||/^bd_sh/.test(id);
 const whereOf=(v,L)=>{try{if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y))return{t:'ไม่ทราบตำแหน่ง',same:false};const z=zoneAt(v.x,v.y);if(!z)return{t:'นอกแผนที่',same:false};const cz=zoneAt(S.x,S.y),sz=!!cz&&cz.id===z.id;if(!PRIVZ9(z.id))return{t:z.n,same:sz};
   const me=MP.auth&&MP.auth.currentUser?MP.auth.currentUser.uid:'',vid=String(v.id).split('~')[0];let vis=false;try{vis=/^bd_h[mr]/.test(z.id)?!!(window.__HGV&&window.__HGV(v,z.id)):!!(window.__PTY&&window.__PTY.vis(v,z.id))}catch(e){}
   if(/^bd_h[mr]/.test(z.id)){const base=String(z.nb||z.n).replace(/ของเจ้า$/,'').replace(/ของ [^ ]+$/,''),o=(typeof v.pg==='string'&&v.pg)?v.pg:vid;let w;if(o===me)w='ของเจ้า';else if(o===vid)w='ของตัวเอง';else{const g=[S.pwg,S.hgst].find(q=>q&&q.o===o),p=(L||[]).find(q=>q&&q.id===o);w='ของ '+(p?p.n:g?g.n:'ผู้ฝึกตนอีกคน')}return{t:base+w,same:vis&&sz}}
   return{t:vis?z.n:z.n+' คนละแห่งกับเจ้า',same:vis&&sz}}catch(e){return{t:'ไม่ทราบตำแหน่ง',same:false}}};
 HOOK.whereOf=whereOf;
 /* เวลาของเซิร์ฟเวอร์ (แก้ปัญหานาฬิกาเครื่องผู้เล่นเดินไม่ตรงกัน) */
 const srvNow=()=>Date.now()+(MP.off||0);HOOK.srvNow=srvNow;/* ตัวรับเสียงใช้เวลาเซิร์ฟเวอร์เดียวกัน */
 const init=async()=>{
  if(MP.ready)return true;
  if(MP.failed||!online())return false;
  try{
   const a=await import(FBU+'firebase-app.js'),au=await import(FBU+'firebase-auth.js'),rd=await window.__TH267.db();/* รอบ 267: โมดูลฐานข้อมูลมาจากตัวเลือกเซิร์ฟเวอร์ (Firebase ตามเดิม หรือเซิร์ฟเวอร์ไทย) */
   const app=a.getApp();MP.auth=au.getAuth(app);
   try{await MP.auth.authStateReady()}catch(e){}
   if(!MP.auth.currentUser)return false;
   MP.rt=(typeof window.__PRSW123==='function'?window.__PRSW123(rd):rd);MP.rdb=rd.getDatabase(app,RTU);
   await new Promise(res=>{let d=0;const f=()=>{if(!d){d=1;res()}};try{rd.onValue(rd.ref(MP.rdb,'.info/serverTimeOffset'),s=>{const v=s.val();if(typeof v==='number'){MP.off=v;MP.offT=Date.now()}f()},f)}catch(e){f()}setTimeout(f,3000)});
   try{rd.onValue(rd.ref(MP.rdb,'.info/connected'),s=>{if(s.val()===false)MP.odc=''})}catch(e){}/* หลุดแล้วต่อใหม่ ต้องตั้งคำสั่งลบตอนหลุดใหม่ */
   MP.ready=true;return true;
  }catch(e){devErr('MP init',e);return false}
 };
 /* ===== ตำแหน่งผู้เล่นแบบเรียลไทม์ (แก้บั๊กเห็นผู้เล่นคนเดียวเป็น 2 ตำแหน่ง) =====
    ส่งตำแหน่ง: กำลังเดินส่งทุก PUSH_MOVE (ครึ่งวินาที) ข้ามช่องหรือข้ามเขตส่งทันที ยืนเฉยๆ ส่งทุก PUSH_IDLE (15 วินาที) ให้คนอื่นรู้ว่ายังออนไลน์
    ตำแหน่งที่ไม่ได้อัปเดตเกิน FRESH (75 วินาที) ถือว่าหลุดแล้ว ไม่นับ ไม่แสดง
    ต้นเหตุบั๊กเดิม: บัญชีเดียวกันเปิดอยู่ 2 แท็บหรือ 2 เครื่อง (แท็บเก่ายังส่งตำแหน่งต่อ) หรือตำแหน่งเก่าค้างในช่องอื่นหลังปิดเกมไม่ทันลบ
     ตำแหน่งเก่าถือว่าสดอยู่ถึง 3 นาที และตัวอ่านไม่ได้รวมคนเดียวกัน จึงเห็นคนเดียวเป็น 2 พิกัด และนับคนออนไลน์เกินจริง
    แก้แล้ว: 1) แท็บที่ถูกแท็บใหม่ของบัญชีเดียวกันแทนที่ (window.__DUP) หยุดส่งและหยุดฟังทันที
     2) ตัวอ่านทุกตัว (เรดาร์ P รายชื่อ Shift+F1 จำนวน K เลือกผู้รับของขวัญ เสียงฝีเท้า) รวมคนเดียวกันเหลือตำแหน่งที่ใหม่ที่สุดตำแหน่งเดียว (dedupe)
     3) ตำแหน่งเก่าของตัวเองที่ค้างในช่องอื่น ลบทิ้งเอง (ตรวจทั้งโลกครั้งแรกที่ส่งตำแหน่ง และตรวจช่องรอบตัวตลอดเวลา)
     4) บัญชีเดียวกันเปิดอยู่ 2 เครื่อง: เครื่องที่เดินล่าสุดเป็นตัวจริง เครื่องที่ยืนเฉยเกิน 10 วินาทีหยุดแสดงตำแหน่ง (yield) จนกว่าจะเดินอีกครั้ง และแจ้งเตือนผู้เล่น 1 ครั้งทุก 5 นาที */
 const PUSH_MOVE=150,PUSH_FOL=500,PUSH_IDLE=15000,/* รอบ 263 (B263-04 ผู้บงการอนุญาตแก้ไฟล์นี้เรื่องส่งตำแหน่งทุกก้าว 22 ธ.ค. 2569 00:56): กำลังเดินส่งทุกก้าว เร็วสุดทุก 0.15 วินาที (เดิม 0.5 วินาที คนอื่นได้ยินเราเดินเหมือนสโลว์โมชัน ก้าวซ้ายขวาเร็วแล้วหายไป) ก้าวแล้วส่งทันทีผ่าน HOOK.stepNet (รอบ 273) ผู้ติดตามขยับยังส่งทุก 0.5 วินาทีเท่าเดิม */FRESH=75000,STALE_OWN=20000;/* FRESH 75 วินาที (เดิม 45) กันตัวจับเวลาของหน้าที่ถูกซ่อนช้าลงจนคนอื่นเห็นว่าหลุด */
 /* การกระทำของเจ้าให้ผู้เล่นอื่นได้ยิน (คำสั่งผู้บงการ: ทุกการกระทำต้องมีเสียงให้คนอื่นได้ยิน) ส่งในช่อง a ของตำแหน่งออนไลน์ เช่น G kfire.pick:1a = เดินอยู่ ใช้วิชาไฟ แล้วเก็บของ ลำดับที่ 1a
    สถานะ G เดิน F เหาะ M นั่งสมาธิ C ปีนเขา / ส่งทันทีที่มีการกระทำใหม่ (ไม่เกินทุก 0.15 วินาที) ถ้าเซิร์ฟเวอร์ไม่ยอมรับช่อง a (กฎฐานข้อมูลเข้มงวด) ส่งตำแหน่งต่อแบบเดิมไม่มีช่อง a ตำแหน่งจึงไม่พัง
    รอบที่ 13 (7 พ.ย. 2569) แก้ 4 อย่างให้ผู้เล่นอื่นได้ยินครบทุกการกระทำ:
     1) ส่งรหัสล่าสุดสูงสุด 6 อย่าง (เดิม 3) ยาวรวมไม่เกิน 40 ตัวอักษร (ตัวรับรุ่นเก่าอ่านได้ถึง 40) ตัดรหัสเก่าสุดก่อน ทำหลายอย่างติดกันในรอบส่งเดียว ผู้เล่นอื่นจึงได้ยินครบ ไม่หายไปอย่างใดอย่างหนึ่ง
     2) การกระทำเดิมซ้ำถี่ๆ ส่งไม่เกินทุก 0.35 วินาที (เดิม 1.2 วินาที ถูกตีรัวๆ หรือเก็บของรัวๆ ผู้เล่นอื่นจึงได้ยินแค่ครั้งเดียว) ชนทุก 0.7 วินาที วิชาห่างกันอย่างน้อย 0.12 วินาที
     3) ช่อง q = เวลา (เวลาเซิร์ฟเวอร์) ที่ทำการกระทำล่าสุด ตัวรับใช้ตัดสินว่าเสียงสดหรือเก่า (ไม่เล่นย้อนหลังเกิน 4.5 วินาที) และรู้ว่าคนที่เพิ่งเดินเข้าระยะเพิ่งทำอะไร
     4) ลาจากช่องเดิม: ตอนข้ามไปช่องอื่นพร้อมการกระทำที่ยังไม่ได้ส่ง (ตายแล้วกลับลานเกิด เคลื่อนย้าย หรือใช้วิชาตอนก้าวข้ามเส้น) เขียนตำแหน่งเดิมพร้อมรหัสการกระทำลงช่องเก่าอีกครั้งก่อนลบ
        คนที่ยืนอยู่ตรงนั้นจึงได้ยิน (เดิมตำแหน่งย้ายช่องไปทันที เสียงตายและเสียงวาร์ปหายไปจากคนข้างๆ) รหัส tp ในใบลาเปลี่ยนเป็น tpo (เฉพาะเสียงออกไป) */
 const ACT_MAX=6,ACT_LEN=40,ACT_THR=350;
 const ACT={code:'',q:[],seq:0,dirty:false,ok:null,sent:0,rej:0,last:'',ct:{},t:0,fw:0};
 const actState=()=>S.fl?'F':S.med?'M':(S.alt>0?'C':'G');
 const actCodes=fw=>{let q=ACT.q.slice(-ACT_MAX);if(fw)q=q.map(c=>c==='tp'?'tpo':c);let s=q.join('.');while(s.length>ACT_LEN&&q.length>1){q.shift();s=q.join('.')}return s};
 const actStr=fw=>actState()+actCodes(fw)+':'+ACT.seq.toString(36);
 HOOK.mpAct=code=>{if(typeof code!=='string'||!/^[a-z0-9]{1,10}$/.test(code))return;if(window.__ACTPRIV&&window.__ACTPRIV(code))return;if((HOOK.uq|0)>0)return;/* รอบ 222 ส่วนที่ 10: ระหว่างศิษย์ ผู้อาวุโส หรือสัตว์อสูรของเจ้าฆ่าอสูร (ukill) ไม่ส่งรหัสใดเลย ไม่ใช่การกระทำของเจ้า */if((HOOK.lq|0)>0&&/^(pick|buy|cpour|wk[a-z]{2}p)$/.test(code))return;/* รอบ 222 ส่วนที่ 9: ระหว่างเก็บของเข้ากระเป๋าเองหลังตีอสูร (autoLoot) และเก็บของตกค้างในโลกใบเล็ก ไม่ส่งเสียงเก็บของ เงิน และหยิบอาวุธให้คนรอบตัว */const now=Date.now(),gap=code.charAt(0)==='k'?120:((code==='bump'||code==='pbump'||code==='climbno'||/^w[bc][a-z0-9]{6}$/.test(code))?700:ACT_THR);if(now-(ACT.ct[code]||0)<gap)return;ACT.ct[code]=now;MP.lastActT=now;/* ตัวละครทำการกระทำ (ออโต้ ใช้วิชา) นับว่ายังเล่นอยู่ แม้ยืนที่เดิม */
  ACT.code=code;ACT.q.push(code);if(ACT.q.length>ACT_MAX)ACT.q.shift();ACT.seq=(ACT.seq+1)%1679616;ACT.t=srvNow();ACT.dirty=true;try{if(HOOK.boom)HOOK.boom(code)}catch(e){}};/* รอบ 99: เสียงดังไกล (หมัด ทัณฑ์) ส่งเข้าช่อง boom แยกด้วย */
 /* ตัวตรวจ actSender (รอบที่ 13): คิวรหัสการกระทำที่จะส่งต้องถูกรูป ไม่เกิน 6 อย่าง ทุกรหัสเป็น a-z 0-9 ยาว 1 ถึง 10 เลขลำดับเป็นจำนวนเต็มในรอบ เวลา q เป็นตัวเลข และข้อความที่ส่งยาวไม่เกิน 46 ตัวอักษร */
 const chkActSender=()=>{const o=[];
  if(!Array.isArray(ACT.q))o.push('ส่งเสียงการกระทำ: คิวรหัสเสีย');
  else{if(ACT.q.length>ACT_MAX)o.push('ส่งเสียงการกระทำ: คิวรหัสยาวเกิน '+ACT_MAX+' อย่าง');if(ACT.q.some(c=>typeof c!=='string'||!/^[a-z0-9]{1,10}$/.test(c)))o.push('ส่งเสียงการกระทำ: มีรหัสที่รูปแบบผิด')}
  if(!(Number.isInteger(ACT.seq)&&ACT.seq>=0&&ACT.seq<1679616))o.push('ส่งเสียงการกระทำ: เลขลำดับผิด ('+ACT.seq+')');
  if(!(Number.isFinite(ACT.t)&&ACT.t>=0))o.push('ส่งเสียงการกระทำ: เวลาของการกระทำล่าสุดผิด');
  if(!o.length&&actStr().length>46)o.push('ส่งเสียงการกระทำ: ข้อความที่ส่งยาวเกิน 46 ตัวอักษร ('+actStr().length+')');
  return o};
 CHK.push(()=>{try{return chkActSender()}catch(e){return['ตัวตรวจส่งเสียงการกระทำ (actSender) ทำงานพลาด: '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chkActSender().forEach(m=>is.push(m))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(!chkActSender().length)return;
  ACT.q=Array.isArray(ACT.q)?ACT.q.filter(c=>typeof c==='string'&&/^[a-z0-9]{1,10}$/.test(c)).slice(-ACT_MAX):[];
  if(!(Number.isInteger(ACT.seq)&&ACT.seq>=0&&ACT.seq<1679616))ACT.seq=0;
  if(!(Number.isFinite(ACT.t)&&ACT.t>=0))ACT.t=0;
  fx.push(['actsender','คิวส่งเสียงการกระทำผิดรูป จัดรูปใหม่แล้ว'])});
 window.__ACTX={ACT,actStr,actCodes,chkActSender,ACT_MAX,ACT_LEN};
 /* ===== รอบ 273 (กฎเหล็กข้อ 22 ผู้บงการอนุญาตแก้ไฟล์นี้ 24 ธ.ค. 2569 06:01): ส่งทุกก้าวทันที =====
    เดิมก้าวเดินส่งห่างกันอย่างน้อย 0.15 วินาที และต้องรอเซิร์ฟเวอร์ตอบก้าวก่อน (MP.busy) วิ่งเร็วหรือปิงสูงจึงถึงคนอื่นไม่ครบทุกก้าว
    ตอนนี้ก้าวในช่องเรดาร์เดิมและเขตเดิม ส่งเฉพาะช่องที่เปลี่ยนจากครั้งก่อน (ปกติคือตำแหน่งกับเวลา) ทันที ไม่รอคำตอบ ข้อมูลต่อก้าวจึงเล็กกว่าเดิม
    ข้ามช่อง ข้ามเขต ส่งไม่สำเร็จ หรือค้างส่งเกิน 8 ก้าว กลับไปใช้ตัวส่งเต็ม push ซึ่งเขียนทั้งแถวใหม่ */
 const folSg=()=>((window.__PSX&&typeof window.__PSX.folSig==='function')?String(window.__PSX.folSig()):'')+(window.__PTSIG?'|'+String(window.__PTSIG()):'');
 const mkPl=(z,hide)=>{const nm=String(S.pname||'ผู้ฝึกตน').slice(0,20),ch0=String((window.__CS100&&typeof window.__CS100.tt==='function'?window.__CS100.tt():'')||(S.title?'ฉายา'+S.title:'')).slice(0,90);/* รอบ 100: ยศ ตำแหน่งสำนัก และฉายา */
   const pl={n:nm,ch:ch0,x:S.x,y:S.y,z:z?String(z.id).slice(0,20):'',t:srvNow()};if(!hide)pl.lv=S.step|0;pl.pv=S.pvp===1?1:0;try{if(window.__PGOK===false&&Date.now()-(window.__PGOKT||0)>600000)window.__PGOK=true;{const g9=S.pwg||S.hgst||S.hwg;if(g9&&typeof g9.o==='string'&&window.__PGOK!==false)pl.pg=g9.o.slice(0,40)}/* รอบ 137: แขกคฤหาสน์ก็บอกเจ้าของ รายชื่อผู้เล่นจะบอกว่าอยู่คฤหาสน์ของใคร */}catch(e){}/* รอบ 136: แขกในโลกใบเล็กบอกว่าเป็นแขกของใคร เจ้าของจึงเห็น *//* รอบที่ 11: เปิดโหมดสู้ผู้เล่นหรือไม่ */
   try{const FP=window.__PSX&&typeof window.__PSX.folPub==='function'?window.__PSX.folPub():null;if(FP&&Array.isArray(FP.fl)&&FP.fl.length){pl.sn=FP.sn;pl.fl=FP.fl}}catch(e){}    try{const SB=window.__SHIP&&typeof window.__SHIP.pub==='function'?window.__SHIP.pub():null,K=window.__SHB||{};if(SB&&(K.ok!==false||Date.now()-(K.t||0)>600000))pl.sb=SB}catch(e){}/* รอบที่ 23: เรือเหาะที่จอดอยู่ ผู้เล่นอื่นเห็นได้ ถ้าเซิร์ฟเวอร์ไม่รับช่อง sb ส่งแบบเดิมทันที */
   return pl};
 const addPl=pl=>{try{if(window.__PEX)window.__PEX(pl)}catch(e){}try{const BD=window.__BDP?window.__BDP():null;if(BD&&(window.__BDK!==false||Date.now()-(window.__BDKT||0)>600000))pl.bd=BD}catch(e){}return pl};
 const jmPl=p=>{const J={};Object.keys(p).forEach(k=>{J[k]=JSON.stringify(p[k])});return J};
 const lnkN=()=>{try{const T=typeof HOOK.th267==='function'?HOOK.th267():null;return T?T.re|0:0}catch(e){return 0}};/* ต่อเซิร์ฟเวอร์ใหม่มากี่ครั้ง: ต่อใหม่แล้วแถวของเราบนเซิร์ฟเวอร์ถูกลบไปแล้ว ต้องส่งทั้งแถวก่อน (B273-04) */
 const setPl=(rf,p)=>{MP.sent=jmPl(prsSan(p,true));MP.sentN=lnkN();return MP.rt.set(rf,p)};/* จดสิ่งที่ส่งตอนสั่งส่ง ลำดับจึงตรงกับที่เซิร์ฟเวอร์ได้รับ */
 const ALONE_MS=1000,nobody=()=>{try{if(!LV.k||!(Date.now()-LV.okT<3000)||(window.__XLIVE||[]).length)return false;const u=MP.auth&&MP.auth.currentUser;if(!u)return false;let n=0;for(const c in LV.data){n++;for(const id in LV.data[c])if(id!==u.uid&&id.indexOf(u.uid+'~')!==0)return false}return n>=9}catch(e){return false}};/* ไม่มีผู้เล่นอื่นใน 9 ช่องเรดาร์รอบตัว (ไกลกว่าระยะได้ยิน) ไม่มีใครฟังก้าวเราอยู่ ส่งวินาทีละครั้งพอ คนอื่นเข้ามาในระยะเมื่อไรกลับไปส่งทุกก้าวทันที เซิร์ฟเวอร์จึงไม่ทำงานหนักขึ้น (กฎเหล็กข้อ 13) จอดับหรือยังฟังไม่ครบ 9 ช่องถือว่ามีคน */
 const stepFast=()=>{try{
   if(!MP.ready||window.__MP_OFF||window.__DUP||MP.failed||MP.yieldT||!online()||(MP.fly|0)>=8||!MP.sent||MP.sentN!==lnkN()||ACT.ok!==true||(S.hideLv&&devAcct()))return false;
   const u=MP.auth&&MP.auth.currentUser,cell=cellOf(S.x,S.y),z=zoneAt(S.x,S.y);if(!u||cell!==MP.rcell||(z?z.id:'')!==MP.lz)return false;
   if((S.x===MP.lx&&S.y===MP.ly)||(Date.now()-MP.lastW<ALONE_MS&&!ACT.dirty&&nobody()))return true;
   const now=Date.now(),raw=mkPl(z,false),as=actStr(),dq=ACT.dirty;if(PRS.minUntil>now||PRS.noTmUntil>now||PRS.noHlUntil>now)return false;/* ช่วงที่เซิร์ฟเวอร์ปฏิเสธบางช่อง ให้ตัวส่งเต็มจัดการ */raw.a=as;if(ACT.t>0)raw.q=ACT.t;addPl(raw);
   const pl=prsSan(raw,true),J=jmPl(pl),up={};Object.keys(J).forEach(k=>{if(J[k]!==MP.sent[k])up[k]=pl[k]});Object.keys(MP.sent).forEach(k=>{if(!(k in J))up[k]=null});
   MP.sent=J;MP.fsig=folSg();ACT.dirty=false;MP.lx=pl.x;MP.ly=pl.y;MP.lastW=now;MP.stepT=now;MP.myT=pl.t;MP.wt[cell]=pl.t;MP.fly=(MP.fly|0)+1;MP.stepN=(MP.stepN|0)+1;
   MP.rt.update(MP.rt.ref(MP.rdb,'presence/'+cell+'/'+u.uid),up).then(()=>{ACT.sent++;ACT.last=as;PRS.ok++;PRS.okT=Date.now()/* ตัวตรวจ ตำแหน่งไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ดูเวลานี้ */}).catch(e=>{MP.stepE=(MP.stepE|0)+1;MP.sent=null;MP.lastW=0;MP.lx=null;if(dq)ACT.dirty=true;devErr('MP step',e)}).finally(()=>{MP.fly=Math.max(0,(MP.fly|0)-1)});
   return true}catch(e){MP.sent=null;devErr('MP step',e);return false}};
 const push=async()=>{
  if(MP.busy||window.__MP_OFF||window.__DUP||MP.failed||!online())return;/* ไม่เช็ก document.hidden แล้ว: หน้าจอดับหรือสลับแอปแต่เกมยังเล่นอยู่ (ออโต้ นั่งสมาธิ) คนอื่นต้องยังเห็นตัวละคร */
  if(MP.yieldT){if(!(actT()>MP.yieldT))return;MP.yieldT=0}/* หยุดแสดงตำแหน่งเพราะอีกเครื่องเล่นอยู่ เดินแล้วกลับมาแสดง */
  const now=Date.now(),moved=S.x!==MP.lx||S.y!==MP.ly,zz=zoneAt(S.x,S.y),zc=(zz?zz.id:'')!==MP.lz,cc=cellOf(S.x,S.y)!==MP.rcell;
  const st=ACT.ok!==false&&(ACT.dirty||actState()!==(ACT.last||'G:').charAt(0))&&now-MP.lastW>=150;
  const fsg=folSg(),fdirty=fsg!==(MP.fsig||'')&&now-MP.lastW>=PUSH_FOL;/* ผู้ติดตามขยับ ส่งตำแหน่งใหม่ด้วย */
  if(!((moved&&(cc||zc||now-MP.lastW>=PUSH_MOVE&&(now-MP.lastW>=ALONE_MS||!nobody())))||now-MP.lastW>=PUSH_IDLE||st||fdirty))return;
  MP.busy=true;
  try{
   if(!(await init()))return;
   const u=MP.auth.currentUser;if(!u)return;if(!MP.pwL)pwLoad(u.uid);
   const z=zoneAt(S.x,S.y),rd=MP.rt;
   const hide=!!(S.hideLv&&devAcct()),pl=mkPl(z,hide),cell=cellOf(S.x,S.y),rf=rd.ref(MP.rdb,'presence/'+cell+'/'+u.uid);MP.fsig=fsg;
   const as=actStr(),dq=ACT.dirty;if(ACT.ok!==false){pl.a=as;if(ACT.t>0)pl.q=ACT.t}ACT.dirty=false;
   if(MP.rcell&&MP.rcell!==cell){const orf=rd.ref(MP.rdb,'presence/'+MP.rcell+'/'+u.uid),fw=(dq&&pl.a&&Number.isFinite(MP.lx)&&Number.isFinite(MP.ly))?Object.assign({},pl,{x:MP.lx,y:MP.ly,z:MP.lz?String(MP.lz).slice(0,20):'',a:actStr(1)}):null;
    MP.left[MP.rcell]=now;if(fw)MP.wt[MP.rcell]=fw.t;/* จำว่าออกจากช่องเดิมเมื่อไรและใบลาที่เขียนลงช่องนั้นมีเวลาเท่าไร ตัวตรวจเครื่องซ้ำใช้แยกบันทึกของเจ้าเองออกจากอีกเครื่อง */
    if(fw){ACT.fw++;rd.set(orf,fw).catch(()=>{})}/* ลาจากช่องเดิม: เขียนตำแหน่งเดิมพร้อมรหัสการกระทำที่ยังไม่ได้ส่งลงช่องเก่าก่อนลบ คนที่ยืนอยู่ตรงนั้นจึงได้ยินเสียงตาย เสียงวาร์ป หรือวิชาที่ใช้ตอนก้าวข้ามเส้น */
    rd.remove(orf).catch(()=>{})}
   MP.myT=pl.t;MP.rcell=cell;MP.wt[cell]=pl.t;delete MP.left[cell];ownPrune(now);pwSave(u.uid,now,cc);
    addPl(pl);let sent=false;if(pl.sb||pl.bd){try{await setPl(rf,pl);if(pl.a){ACT.ok=true;ACT.sent++;ACT.last=as}sent=true;if(pl.sb)window.__SHB={ok:true};if(pl.bd)window.__BDK=true}catch(es){if(!isPerm(es))throw es;if(pl.sb)window.__SHB={ok:false,t:Date.now()};if(pl.bd){window.__BDK=false;window.__BDKT=Date.now()}delete pl.sb;delete pl.bd}}
    if(hide){/* ซ่อนขั้นพลัง: ไม่ส่งช่อง lv ถ้ากฎฐานข้อมูลไม่ยอม ลองไม่ส่งช่อง a ด้วย ถ้ายังไม่ได้ เลิกซ่อนและแจ้งผู้พัฒนา */
     try{await setPl(rf,pl);if(pl.a){ACT.ok=true;ACT.sent++;ACT.last=as}sent=true}
     catch(eh){if(!isPerm(eh))throw eh;
      if(pl.a){delete pl.a;delete pl.q;try{await setPl(rf,pl);ACT.ok=false;ACT.rej++;sent=true}catch(e2){if(!isPerm(e2))throw e2}}
      if(!sent){S.hideLv=false;pl.lv=S.step|0;say('[ผู้พัฒนา] กฎฐานข้อมูล presence ไม่ยอมให้ส่งตำแหน่งโดยไม่มีช่อง lv จึงเลิกซ่อนขั้นพลังให้ก่อน ให้แก้กฎให้ lv ไม่บังคับ แล้วค่อยสั่งซ่อนใหม่',1)}}}
    if(!sent){/* รอบ 135: เดิมถ้าเซิร์ฟเวอร์ปฏิเสธ (เช่น ขั้นพลังสูงกว่าเซฟบนเซิร์ฟเวอร์เกิน 4 ขั้นเพราะเซฟยังไม่ขึ้น) ระบบออนไลน์ปิดทั้งหมด ผู้เล่นหายจากโลกออนไลน์ ตอนนี้ตัดช่องที่ถูกปฏิเสธทีละชุดแล้วส่งใหม่ และเร่งส่งเซฟขึ้นเซิร์ฟเวอร์ */
     const DR=[[],['a','q'],['a','q','pg'],['a','q','pg','lv']];let okS=false,lastE=null;
     for(const drop of DR){if(drop.length&&!drop.some(k=>k in pl))continue;const p2=Object.assign({},pl);drop.forEach(k=>delete p2[k]);
      try{await setPl(rf,p2);okS=true;if(pl.a){if('a' in p2){ACT.ok=true;ACT.sent++;ACT.last=as}else{ACT.ok=false;ACT.rej++}}if(pl.pg&&!('pg' in p2)){window.__PGOK=false;window.__PGOKT=now}
       if(('lv' in pl)&&!('lv' in p2)){MP.lvRej=(MP.lvRej|0)+1;MP.lvRejT=now;try{if(window.__CSYNC)window.__CSYNC.urgent=Date.now();if(typeof window.__CLOUD_FLUSH==='function')window.__CLOUD_FLUSH(true)}catch(x){}}break}
      catch(e1){lastE=e1;if(!isPerm(e1))throw e1}}
     if(!okS)throw lastE}/* เซิร์ฟเวอร์ไม่รับช่อง a: ส่งใหม่แบบเดิมทันที ไม่ปิดระบบออนไลน์ */
   if(MP.odc!==cell){MP.odc=cell;rd.onDisconnect(rf).remove().catch(()=>{MP.odc=''})}
   if(!(MP.stepT>now)){MP.lastW=now;MP.lx=pl.x;MP.ly=pl.y}MP.lz=z?z.id:'';/* รอบ 273: ระหว่างรอคำตอบ ถ้ามีก้าวใหม่ส่งไปแล้ว ไม่จดตำแหน่งเก่าทับ *//* รอบ 199: จดตำแหน่งที่ส่งไปจริง เดิมจด S.x S.y หลังรอเซิร์ฟเวอร์ตอบ ถ้าระหว่างรอผู้เล่นขยับ ตำแหน่งใหม่ไม่ถูกส่ง (คนอื่นเห็นตำแหน่งเก่าได้ถึง 15 วินาที) ช่องเรดาร์กับตำแหน่งที่จดไม่ตรงกัน และใบลาช่องเก่าเขียนตำแหน่งในช่องใหม่ */
   if(!MP.scanT)ownScan(u.uid);
  }catch(e){MP.sent=null;MP.lx=null;/* รอบ 273: ส่งไม่สำเร็จ ไม่รู้ว่าเซิร์ฟเวอร์มีตำแหน่งไหน รอบหน้าส่งทั้งแถวใหม่ */
   if(isPerm(e)){MP.failed=true;MP.err=e}
   if(!isPerm(e)&&ACT.ok!==false&&ACT.q.length)ACT.dirty=true;/* ส่งไม่สำเร็จชั่วคราว ลองส่งรหัสการกระทำซ้ำในรอบถัดไป ไม่รอจนกว่าจะเดิน */
   devErr('MP1 push',e);
  }finally{MP.busy=false}
 };
 /* ตรวจตำแหน่งของตัวเองทั้งโลก (ตอนเริ่มและทุก 20 วินาที): ตำแหน่งเก่าที่ค้างในช่องอื่นลบทิ้ง ถ้าเป็นอีกเครื่องที่เล่นอยู่ ใช้กติกาเครื่องที่เดินล่าสุดเป็นตัวจริง (ownSeen) */
 const ownScan=async uid=>{if(MP.scanBusy)return;MP.scanBusy=1;MP.scanT=Date.now();try{const snap=await MP.rt.get(MP.rt.ref(MP.rdb,'presence')),n0=srvNow();let fresh=false;snap.forEach(cs=>{if(cs.key===MP.rcell)return;const v=cs.child(uid).val();if(v){if(typeof v.t==='number'&&v.t>n0-STALE_OWN)fresh=true;ownSeen(uid,cs.key,v,n0)}});if(MP.yieldT&&!fresh&&Date.now()-MP.yieldT>STALE_OWN){MP.yieldT=0;MP.lastW=0}/* หยุดแสดงตำแหน่งเพราะเห็นสำเนาของตัวเองที่อื่น แต่ตอนนี้ไม่เหลือสำเนาสดแล้ว (อีกเครื่องปิดไปหรือเป็นสำเนาค้าง) กลับมาแสดงตำแหน่งเอง ไม่ต้องรอให้ผู้เล่นขยับ */}catch(e){devErr('MP scan',e)}finally{MP.scanBusy=0}};
 setTimeout(push,3000);setInterval(()=>{push();liveTick()},250);HOOK.stepNet=()=>{try{if(stepFast())return;const d=(MP.lastW||0)+PUSH_MOVE-Date.now();if(d<=0)push();else if(!MP.stT)MP.stT=setTimeout(()=>{MP.stT=0;try{push()}catch(e){}},d)}catch(e){}};
 addEventListener('pageshow',e=>{if(e&&e.persisted)MP.lastW=0});
 addEventListener('pagehide',()=>{try{const u=MP.auth&&MP.auth.currentUser;if(u&&MP.pwL)pwSave(u.uid,Date.now(),true)}catch(e){}});
 addEventListener('pagehide',()=>{try{if(MP.ready&&!MP.failed&&!window.__MP_OFF&&!window.__DUP&&MP.auth.currentUser&&MP.rcell)MP.rt.remove(MP.rt.ref(MP.rdb,'presence/'+MP.rcell+'/'+MP.auth.currentUser.uid)).catch(()=>{})}catch(e){}});
 /* รายชื่อและจำนวนคนออนไลน์ทั้งหมด: อ่านทั้งโหนด presence ครั้งเดียว เก็บไว้ 10 วินาที เวลาล่าสุดเกิน FRESH (75 วินาที) ถือว่าหลุดแล้ว คนเดียวกันนับครั้งเดียว */
 /* รอบ 123 (20 พ.ย. 2569): ผู้เล่นบางคนออนไลน์และแชทได้ แต่คนอื่นกด Shift F1 ไม่เห็นชื่อ
    สาเหตุที่พบ: การส่งตำแหน่งขึ้นเซิร์ฟเวอร์ (presence) ถ้าข้อมูลช่องใดช่องหนึ่งไม่ผ่านกฎฐานข้อมูล (เช่น ชื่อสัตว์อสูรที่ปล่อยออกมายาวเกิน ขั้นพลังไม่ตรงกับเซฟบนเซิร์ฟเวอร์)
    หรือมีตัวเลขเสีย (NaN) เกมตั้ง MP.failed ถาวร หยุดส่งทั้งตำแหน่งและรายชื่อออนไลน์ แต่แชทโลกยังใช้ได้ คนอื่นจึงคุยกับเขาได้แต่ไม่เห็นเขาในรายชื่อ
    แก้: ตัวคุมการเขียน presence/online ตัดข้อมูลให้อยู่ในกรอบกฎทุกช่องก่อนส่ง ถ้ายังถูกปฏิเสธ ส่งแบบย่อ (ชื่อ ตำแหน่ง เวลา โหมดสู้) แทน ไม่หยุดทั้งระบบ
    ระบบออนไลน์ที่หยุดเพราะถูกปฏิเสธ ลองกลับมาเองทุก 2 นาที การส่งที่ค้าง 30 วินาทีปลดล็อกให้ รายชื่อ Shift F1 รวมคนที่อยู่ในรายชื่อออนไลน์แต่ยังไม่มีตำแหน่งด้วย */
 const PRS={noTm:0,noTmUntil:0,noHl:0,noHlUntil:0,ok:0,perm:0,min:0,nolv:0,san:0,err:0,last:'',lastT:0,okT:0,callT:0,pend:0,minUntil:0,rec:0,recT:0,unstick:0,bootT:Date.now(),seenBad:0};
 window.__PRS123=PRS;
 const prsPerm=e=>/permission/i.test(String((e&&(e.code||''))||'')+' '+String((e&&e.message)||''));
 const prsNum=(v,lo,hi)=>{if(typeof v!=='number')return v;if(!Number.isFinite(v)){PRS.san++;return lo>0?lo:0}if(v<lo){PRS.san++;return lo}if(v>hi){PRS.san++;return hi}return v};
 const prsStr=(v,n)=>{const t=String(v);if(t.length>n){PRS.san++;return t.slice(0,n)}return t};
 const PRSTOP={n:20,ch:90,z:20,sn:40,sh:40,a:48,tm:40};
 const PRSNUM={x:[-1000,1e6],y:[-1000,1e6],t:[0,9e15],lv:[0,100],pv:[0,1],q:[0,4e12],pw:[0,1e13]};
 const prsArr=(k,a)=>{const o=[];for(let i=0;i<a.length;i++){let v=a[i];
   if(v===undefined||v===null||(typeof v==='number'&&!Number.isFinite(v))){PRS.san++;v=0}
   if(typeof v==='boolean'){PRS.san++;v=v?1:0}
   if(typeof v==='object'){PRS.san++;v=''}
   if(typeof v==='string'){const L=k==='sb'?(i===3?20:12):k==='bd'&&i===0?40:40;v=prsStr(v,L);if(k==='bd'&&i===0&&!v)v='?'}
   else if(typeof v==='number'){let lo=-1e6,hi=1e12;
    if(k==='sb'){if(i===0){lo=0;hi=99}else if(i===1||i===2){lo=-1000;hi=1e6}else if(i===4){lo=0;hi=100}else if(i===5){lo=-1e5;hi=1e5}}
    else if(k==='bd'){if(i===1){lo=0;hi=4e8}else if(i===2){lo=0;hi=4e12}}
    else if(k==='fl'){if(i===1){lo=-1e6;hi=1e6}else if(i===2||i===3){lo=-1000;hi=1e6}else if(i===4){lo=-1;hi=100}}
    v=prsNum(v,lo,hi)}
   o.push(v)}return o};
 const prsSan=(o,isP)=>{const r={};Object.keys(o).forEach(k=>{let v=o[k];if(v===undefined)return;
   if(typeof v==='number'){if(!Number.isFinite(v)){PRS.san++;if(k==='x'||k==='y'||k==='t')v=k==='t'?Date.now():0;else return}const R=PRSNUM[k];if(R)v=prsNum(v,R[0],R[1]);if(k==='lv'||k==='pv')v=Math.round(v)}
   else if(typeof v==='string'){if(PRSTOP[k])v=prsStr(v,PRSTOP[k]);if(k==='n'&&!v)v='ผู้ฝึกตน'}
   else if(typeof v==='boolean'){v=v?1:0}
   else if(Array.isArray(v)){if(k==='fl')v=v.slice(0,12).map(f=>Array.isArray(f)?prsArr('fl',f.slice(0,7)):[String(f||'').slice(0,40),0,0,0,-1,'','fol']);else v=prsArr(k,v.slice(0,({hl:6,sb:6,bd:4})[k]||13))}
   else if(v&&typeof v==='object'){if(typeof v['.sv']!=='undefined'){r[k]=v;return}v=prsArr(k,Object.keys(v).sort().map(i=>v[i]))}
   else if(v===null)return;
   r[k]=v});
  if(isP&&r.pv!==0&&r.pv!==1)r.pv=0;return r};
 window.__PRSSAN=prsSan;/* รอบ 198: ตัวตรวจใช้ดูว่าข้อมูลที่เกมพึ่งพาไม่ถูกตัดก่อนส่ง (บั๊กรอบ 46 ถึง 197: sb ช่อง 6 และ 7 ถูกตัดทุกครั้ง) */const prsMin=o=>{const m={n:o.n||'ผู้ฝึกตน',x:o.x,y:o.y,t:o.t};if(typeof o.z==='string')m.z=o.z;if(o.pv===0||o.pv===1)m.pv=o.pv;if(typeof o.lv==='number')m.lv=o.lv;return m};
 window.__PRSW123=rd=>{try{const S0=rd.set,W=Object.assign({},rd);
   W.set=(r,v)=>{let p='';try{p=String(r&&r.toString?r.toString():'').replace(/[?#].*$/,'')}catch(e){}
    const isP=/\/presence\/[^/]+\/[^/]+$/.test(p),isO=/\/online\/[^/]+$/.test(p);
    if(!(isP||isO)||!v||typeof v!=='object')return S0(r,v);
    let o=prsSan(v,isP);const nw=Date.now();if(PRS.noTmUntil>nw&&'tm' in o){o=Object.assign({},o);delete o.tm}if(isP&&PRS.noHlUntil>nw&&'hl' in o){o=Object.assign({},o);delete o.hl}/* รอบ 198 */if(isP&&PRS.minUntil>nw)o=prsMin(o);
    PRS.callT=Date.now();PRS.pend++;
    return S0(r,o).then(x=>{PRS.pend=Math.max(0,PRS.pend-1);PRS.ok++;PRS.okT=Date.now();return x},async e=>{PRS.pend=Math.max(0,PRS.pend-1);
     if(!prsPerm(e)){PRS.err++;PRS.last=(isP?'ตำแหน่ง':'รายชื่อออนไลน์')+' ส่งไม่สำเร็จ '+String((e&&(e.code||e.message))||e).slice(0,80);PRS.lastT=Date.now();throw e}
     PRS.perm++;PRS.last=(isP?'ตำแหน่ง':'รายชื่อออนไลน์')+' ถูกกฎฐานข้อมูลปฏิเสธ';PRS.lastT=Date.now();
     if(isP&&('hl' in o)){const m=Object.assign({},o);delete m.hl;try{await S0(r,m);PRS.noHl++;PRS.noHlUntil=Date.now()+600000;PRS.okT=Date.now();try{if(typeof bugLog==='function')bugLog('ส่งตำแหน่งออนไลน์','ช่องหางเสือเรือเหาะ hl ถูกกฎฐานข้อมูลปฏิเสธ ส่งตำแหน่งต่อโดยไม่มีช่องนี้')}catch(x){}return}catch(e2){if(!prsPerm(e2))throw e2}}/* รอบ 198: ถ้ากฎไม่รับช่องหางเสือ ตัดเฉพาะช่องนี้ ไม่ตกไปส่งแบบย่อทั้งก้อน 10 นาที */
     const noTm=('tm' in o)?(()=>{const m=Object.assign({},o);delete m.tm;return m})():null;
     if(noTm){try{await S0(r,noTm);PRS.noTm++;PRS.noTmUntil=Date.now()+600000;PRS.okT=Date.now();return}catch(e2){if(!prsPerm(e2))throw e2}}/* กฎบนเซิร์ฟเวอร์ยังเป็นชุดเก่าที่ไม่รู้จักช่องทีม tm ตัดเฉพาะช่องนี้ ช่องอื่น (สัตว์อสูร ผู้ติดตาม เสียงการกระทำ) ยังส่งครบ */
     const tries=isP?[prsMin(o),(()=>{const m=prsMin(o);delete m.lv;return m})(),(()=>{const m=prsMin(o);delete m.lv;delete m.z;delete m.pv;return m})()]:[{n:o.n||'ผู้ฝึกตน',t:o.t}];
     for(const m of tries){try{await S0(r,m);PRS.min++;PRS.okT=Date.now();if(isP){PRS.minUntil=Date.now()+600000;if(!('lv' in m))PRS.nolv++}
       try{if(typeof bugLog==='function')bugLog('ส่งตำแหน่งออนไลน์','ข้อมูลเต็มถูกปฏิเสธ ส่งแบบย่อแทน'+(('lv' in m)?'':' (ไม่ส่งขั้นพลัง)'))}catch(x){}return}
      catch(e2){if(!prsPerm(e2))throw e2}}
     throw e})};
   return W}catch(e){return rd}};
 const prsSelf=()=>{try{const n=Date.now(),L=[];
   if(window.__DUP)L.push('แท็บนี้ถูกแท็บอื่นแทนที่ ผู้อื่นไม่เห็นเจ้าจากแท็บนี้ ปิดแท็บอื่นแล้วรีเฟรชแท็บนี้');
   else if(MP.yieldT)L.push('ตอนนี้เครื่องนี้หยุดแสดงตำแหน่ง เพราะบัญชีนี้เปิดอยู่ที่เครื่องหรือแท็บอื่นด้วย เดินหนึ่งก้าว เครื่องนี้จะกลับมาแสดงแทน');
   else if(MP.failed)L.push('การส่งตำแหน่งหยุดชั่วคราว เกมจะลองใหม่เองภายใน 2 นาที');
   else if(PRS.okT&&n-PRS.okT<90000)L.push(PRS.minUntil>n?'ผู้อื่นเห็นเจ้าในรายชื่อ (ส่งแบบย่อ)':'ผู้อื่นเห็นเจ้าในรายชื่อ');
   else if(n-PRS.bootT>60000)L.push('ยังส่งตำแหน่งขึ้นเซิร์ฟเวอร์ไม่สำเร็จ'+(PRS.last?' '+PRS.last:''));
   return L.length?' '+L.join(' '):''}catch(e){return ''}};
 window.__PRSSELF=prsSelf;
 setInterval(()=>{try{const n=Date.now();if(window.__MP_OFF||!online())return;
   if(MP.failed&&MP.err&&prsPerm(MP.err)&&n-PRS.recT>120000){PRS.recT=n;PRS.rec++;MP.failed=false;MP.err=null;MP.lastW=0;try{ONL.wT=0;ONL.wperm=0;ONL.perm=0}catch(e){}PRS.minUntil=n+600000;try{if(typeof bugLog==='function')bugLog('ส่งตำแหน่งออนไลน์','ระบบออนไลน์ถูกปฏิเสธจนหยุด เปิดใหม่และส่งแบบย่อ')}catch(e){}}
   if(MP.busy&&PRS.pend>0&&PRS.callT&&n-PRS.callT>30000){MP.busy=false;PRS.pend=0;PRS.unstick++;MP.lastW=0}
  }catch(e){}},10000);
 CHK.push(()=>{const o=[];try{const n=Date.now();if(window.__MP_OFF||!online()||!MP.ready||window.__DUP||MP.yieldT)return o;
   const last=PRS.okT||PRS.bootT;if(n-last>90000&&n-PRS.bootT>120000)o.push('ตำแหน่งออนไลน์ไม่ได้ส่งขึ้นเซิร์ฟเวอร์ '+Math.round((n-last)/1000)+' วินาที ผู้อื่นไม่เห็นเครื่องนี้ในรายชื่อ'+(MP.failed?' (ระบบออนไลน์หยุด รอเปิดใหม่)':'')+(PRS.last?' '+PRS.last:''));
   if(PRS.noTm&&PRS.noTmUntil>n)o.push('กฎฐานข้อมูลบนเซิร์ฟเวอร์ยังเป็นชุดเก่า ไม่รับช่องทีม tm ระบบทีมข้ามเครื่องจึงยังไม่ทำงานเต็มที่ ให้วางกฎชุดใหม่');if(PRS.min&&PRS.minUntil>n)o.push('ตำแหน่งออนไลน์ส่งแบบย่อ เพราะข้อมูลเต็มถูกกฎฐานข้อมูลปฏิเสธ '+PRS.perm+' ครั้ง'+(PRS.nolv?' (ขั้นพลังไม่ตรงกับเซฟบนเซิร์ฟเวอร์)':''))}catch(e){o.push('ตัวตรวจการส่งตำแหน่งพัง '+e.message)}return o});
 const ON={t:0,L:[],busy:null};
 const fetchOnline=maxAge=>{
  if(Date.now()-ON.t<(maxAge==null?10000:maxAge))return Promise.resolve(ON.L);
  if(ON.busy)return ON.busy;
  ON.busy=(async()=>{try{
   const snap=await MP.rt.get(MP.rt.ref(MP.rdb,'presence')),L=[],n0=srvNow();
   snap.forEach(cs=>{cs.forEach(us=>{const v=us.val();if(v&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.t==='number'&&v.t>n0-FRESH)L.push({id:us.key,n:String(v.n||'ผู้ฝึกตน').slice(0,20),x:v.x,y:v.y,t:v.t,lv:(typeof v.lv==='number'?v.lv:null),ch:String(v.ch||'').slice(0,90),pg:typeof v.pg==='string'?v.pg.slice(0,40):''})})});
   ON.L=dedupe(L);try{const C=ONL.cur||{};Object.keys(C).forEach(id=>{if(!ON.L.some(v=>v.id===id)&&!(window.__BAN93&&window.__BAN93[id]))ON.L.push({id,n:String(C[id].n||'ผู้ฝึกตน').slice(0,20),np:1,lv:typeof C[id].lv==='number'?C[id].lv:null,ch:'',t:0})})}catch(e){}ON.t=Date.now();return ON.L
  }finally{ON.busy=null}})();
  return ON.busy};
 /* รวมรายชื่อ: ตัดตำแหน่งเก่าเกิน FRESH และคนเดียวกัน (uid เดียวกัน) เหลือตำแหน่งที่ใหม่ที่สุดตำแหน่งเดียว */
 /* รอบ 15 ชุดที่ 10: ผู้ติดตามจากสำนักส่วนตัว (fl) ในข้อมูลตำแหน่งของเจ้าสำนัก ขยายเป็นรายการคนเสมือนในรายชื่อคนรอบตัว ตรวจทุกช่องก่อนรับ */
 const psFol=(m,uid,v,c)=>{try{if(!v||!Array.isArray(v.fl)||typeof v.sn!=='string'||typeof v.x!=='number'||typeof v.t!=='number')return;const cl=(t,k)=>String(t).replace(/[^฀-๿a-zA-Z0-9 ]/g,'').trim().slice(0,k);const ow=cl(v.n||'ผู้ฝึกตน',20)||'ผู้ฝึกตน',sn=cl(v.sn,16);if(!sn)return;
  v.fl.slice(0,12).forEach((f,j)=>{if(!Array.isArray(f)||typeof f[0]!=='string'||typeof f[2]!=='number'||typeof f[3]!=='number'||!(f[2]>=0&&f[3]>=0))return;const n=cl(f[0],16);if(!n)return;
   m[uid+'~'+j]={id:uid+'~'+j,n,x:f[2],y:f[3],t:v.t,c,a:'',q:0,lv:typeof f[4]==='number'?f[4]:-1,pv:0,z:typeof f[5]==='string'?f[5].slice(0,20):(typeof v.z==='string'?v.z.slice(0,20):''),md:typeof f[6]==='string'?f[6].slice(0,6):'fol',npc:1,sn,rk:f[1]==='e'?'e':'d',ow,sh:typeof v.sh==='string'?v.sh.slice(0,40):''}})}catch(e){}};
 const dedupe=L=>{const m={};L.forEach(v=>{const o=m[v.id];if(!o||v.t>o.t)m[v.id]=v});return Object.values(m)};
 /* ฟังตำแหน่งคนรอบตัวแบบเรียลไทม์ 9 ช่อง (3x3 ช่อง ช่องละ 40x40 ก้าว) ใครขยับเห็นทันที เดินข้ามช่องแล้วย้ายการฟังตามเอง แท็บที่ซ่อนอยู่เลิกฟังเพื่อประหยัด */
 const LV={subs:{},k:'',data:{},t:0,err:0,okT:0};
 const NR={t:0,k:'',L:[],busy:null};
 const cellsNow=()=>{const cx=Math.floor(S.x/40),cy=Math.floor(S.y/40),c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)c.push((cx+i)+'_'+(cy+j));return c};
 const unsubAll=()=>{Object.keys(LV.subs).forEach(c=>{try{LV.subs[c]()}catch(e){}});LV.subs={};LV.data={};LV.k=''};
 const subNear=()=>{try{const cells=cellsNow(),k=cells.join(',');if(k===LV.k)return;
  Object.keys(LV.subs).forEach(c=>{if(!cells.includes(c)){try{LV.subs[c]()}catch(e){}delete LV.subs[c];delete LV.data[c]}});
  cells.forEach(c=>{if(LV.subs[c])return;LV.subs[c]=MP.rt.onValue(MP.rt.ref(MP.rdb,'presence/'+c),sn=>{const m={};sn.forEach(us=>{const v=us.val();if(v&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.t==='number')m[us.key]={id:us.key,n:String(v.n||'ผู้ฝึกตน').slice(0,20),x:v.x,y:v.y,t:v.t,c,a:typeof v.a==='string'?v.a.slice(0,48):'',q:typeof v.q==='number'&&v.q>0?v.q:0,lv:typeof v.lv==='number'?v.lv:-1,pv:v.pv===1?1:0,z:typeof v.z==='string'?v.z.slice(0,20):'',sb:v.sb||null,bd:v.bd||null,hl:v.hl||null,pw:typeof v.pw==='number'&&v.pw>=0?v.pw:0,sh:typeof v.sh==='string'?v.sh.slice(0,40):'',pg:typeof v.pg==='string'?v.pg.slice(0,40):'',ch:typeof v.ch==='string'?v.ch.slice(0,90):'',pt:Array.isArray(v.pt)?v.pt.slice(0,13):(v.pt&&typeof v.pt==='object'?[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>v.pt[i]):null)};psFol(m,us.key,v,c)});
    if(LV.subs[c]){LV.data[c]=m;LV.t=Date.now();onLive()}},e=>{LV.err++;if(isPerm(e)){MP.failed=true;MP.err=e}devErr('MP live',e)})});
  LV.k=k}catch(e){LV.err++;devErr('MP sub',e)}};
 const privF=L=>{try{const me=MP.auth&&MP.auth.currentUser?MP.auth.currentUser.uid:'';for(let i=L.length-1;i>=0;i--){const z=String(L[i].z||'');if(/^bd_h[mr]/.test(z)&&String(L[i].id).split('~')[0]!==me&&!(window.__HGV&&window.__HGV(L[i],z))){L.splice(i,1);continue}if((z==='ps_in'||/^bd_sh/.test(z))&&String(L[i].id).split('~')[0]!==me&&!(window.__PTY&&window.__PTY.vis(L[i],z)))L.splice(i,1)}}catch(e){}return L};/* รอบที่ 53: ตัวกรองที่ส่วนตัวใช้ร่วมกันทุกทาง */
  const liveAll=()=>{const n0=srvNow(),L=[];Object.keys(LV.data).forEach(c=>{const m=LV.data[c];Object.keys(m).forEach(id=>{if(m[id].t>n0-FRESH)L.push(m[id])})});try{(window.__XLIVE||[]).forEach(v=>{if(v&&v.t>n0-FRESH&&!L.some(q=>q.id===v.id))L.push(v)})}catch(e){}privF(L);/* รอบที่ 27: คนในสำนักส่วนตัวหรือในเรือเหาะของตัวเอง คนอื่นไม่เห็น */return dedupe(L).filter(v=>!(v&&window.__BAN93&&window.__BAN93[v.id]))};HOOK.liveAll=()=>liveAll();
 const liveList=()=>liveAll().filter(v=>!v.npc);HOOK.vc=()=>({MP,liveList,srvNow});/* ผู้เล่นจริงเท่านั้น (ตี้ คนมุงทัณฑ์ สู้ผู้เล่น สนามประลอง) ผู้ติดตามสำนัก (npc) อยู่ใน liveAll ใช้กับเสียงเท้า รายชื่อคนใกล้ตัว และปุ่ม P */
 partyNear=(m,lo)=>{try{const u=MP.auth&&MP.auth.currentUser;if(!u||window.__MP_OFF||window.__DUP)return partyCount([],'',m,lo,0);return partyCount(liveList(),u.uid,m,lo,srvNow())}catch(e){return partyCount([],'',m,lo,0)}};/* รอบที่ 10: นับผู้ฝึกตนใกล้บอสจาก presence ที่ฟังอยู่แล้ว ไม่ต้องแก้กฎ */

 const BS={subs:{},data:{},wT:{},perm:0,permT:0,odc:{}};
 const bidOf=m=>safeK((m.z||'')+'_'+m.k);
 const bsDrop=bid=>{try{if(BS.subs[bid]){BS.subs[bid]();delete BS.subs[bid]}}catch(e){}delete BS.data[bid]};
 const bsTick=()=>{try{
  /* รอบที่ 34: ซิงก์บอสทุกตัว (เดิมซิงก์เฉพาะบอสที่ต้องมีหลายคน) ส่งผ่านข้อมูลตำแหน่งผู้เล่น (ช่อง bd) ด้วย เผื่อฐานข้อมูลไม่รับช่อง bossdmg
     ความเสียหายของตัวเองนับจากเลือดบอสที่ลดจริงในเครื่อง (รวมวิชาและผู้ติดตาม) ไม่พึ่งจุดนับเดิมที่นับไม่ครบ */
  const u=MP.auth&&MP.auth.currentUser,now=Date.now();
  if(!MP.ready||MP.failed||window.__MP_OFF||window.__DUP||!u||!online()){BSH.on=false;return}
  const perm=!!(BS.perm&&now-BS.permT<600000);if(!perm)BS.perm=0;
  const rd=MP.rt,z=zoneAt(S.x,S.y),near={},sn=srvNow();
  let inz=0;MS.forEach(m=>{if((BOSSREQ[m.k]||BOSSES.includes(m.k))&&MD[m.k]&&!m.tmp){near[bidOf(m)]=m;if(z&&m.z===z.id&&dist(m,{x:S.x,y:S.y})<=150)inz++}else if(m&&m.pws&&m.bid&&!m.pwoff&&MD[m.k]&&z&&m.z===z.id&&Math.hypot(m.x-S.x,m.y-S.y)<=90)near[m.bid]=m});/* รอบ 137: อสูรร่วมในโลกใบเล็ก ฟังเฉพาะตัวใกล้ 90 ก้าว *//* รอบที่ 35: ฟังบอสทุกตัวทั้งเกม ทุกคนรู้เวลาตายและเวลาเกิดเดียวกัน */
  const PB={};try{(liveAll()||[]).forEach(v=>{const b=v&&v.bd,a=Array.isArray(b)?b:(b&&typeof b==='object'?[b[0],b[1],b[2],b[3]]:null);if(!a||typeof a[0]!=='string')return;const id=String(v.id).split('~')[0];if(!id||id===u.uid)return;if(+a[3]!==2)return;(PB[a[0]]=PB[a[0]]||{})[id]={d:+a[1]||0,t:+v.t||0,k:+a[2]||0}})}catch(e){}
  try{SM199.tick(near,PB,u.uid,now,sn,liveAll,bid=>{if(!perm)rd.remove(rd.ref(MP.rdb,'bossdmg/'+bid+'/'+u.uid)).catch(()=>{})})}catch(e){SM199.er('ซิงก์',e)}/* รอบ 199: อสูรร่วม อ่านรหัสอสูรจากตำแหน่งของคนรอบตัวก่อน แล้วจึงเลิกฟังตัวที่ไม่อยู่ในรายการ */
  Object.keys(BS.subs).forEach(b=>{if(!near[b]||perm)bsDrop(b)});
  let pub=null;
  Object.keys(near).forEach(bid=>{const m=near[bid],mx=MD[m.k].hp;
   if(!perm&&!BS.subs[bid]&&(!m.sbid||SM199.soc(m,now))){BS.data[bid]={};(BS.ld=BS.ld||{})[bid]=0;BS.subs[bid]=rd.onValue(rd.ref(MP.rdb,'bossdmg/'+bid),sn=>{BS.ld[bid]=1;const o={};sn.forEach(c=>{const v=c.val();if(v&&typeof v.d==='number'&&typeof v.t==='number')o[c.key]={d:v.d,t:v.t,v:v.v}});BS.data[bid]=o},e=>{if(isPerm(e)){BS.perm=1;BS.permT=Date.now()}devErr('MP bossdmg',e);bsDrop(bid)})}
   const ref=rd.ref(MP.rdb,'bossdmg/'+bid+'/'+u.uid),E={},D=BS.data[bid]||{},P=PB[bid]||{};
   const U=mx/1e8,KS2=Math.min(9e8,mx*4);Object.keys(D).forEach(id=>{const x=D[id];if(x.v!==2)return;/* ข้อมูลรุ่นเก่า (ตัวเลขดิบ) ไม่ใช้ */E[id]=x.d>=8e8?{d:KS2,t:x.t,kill:1}:{d:x.d*U,t:x.t}});
   Object.keys(P).forEach(id=>{const p=P[id],e=E[id];if(p.k>sn-respMs(m)){if(!e||!e.kill)E[id]={d:KS2,t:p.k,kill:1};return}if(e&&e.kill)return;const d=Math.min(4e8,p.d)*U,t=p.t;if(!e||d>e.d)E[id]={d,t:Math.max(t,e?e.t:0)};else if(t>e.t)e.t=t});
   const kb0=m.kb,sw=!m.sbid||SM199.soc(m,now),dead=bsStep(m,E,u.uid,now,sn,v=>{if(!perm&&sw){rd.set(ref,v&&v.kill?{d:9e8,t:v.t,v:2}:v).catch(e=>{if(isPerm(e)){BS.perm=1;BS.permT=Date.now()}});if(m.sbid){if(!BS.odc[bid]){BS.odc[bid]=1;try{rd.onDisconnect(ref).remove().catch(()=>{})}catch(e){}}}else{try{const od=rd.onDisconnect(ref);if(od&&typeof od.cancel==='function')od.cancel().catch(()=>{})}catch(e){}BS.odc[bid]=0}}},()=>{if(!perm&&sw)rd.remove(ref).catch(()=>{})},!perm&&sw&&!!(BS.ld&&BS.ld[bid]));/* รอบ 199: อสูรร่วมเขียน bossdmg เฉพาะเมื่อมีคนอื่นร่วมสู้จริง บันทึกการล้มลบเองเมื่อออกจากเกม */
   if(m.kb&&m.kb!==kb0){try{if(window.__ACTX&&window.__ACTX.ACT)window.__ACTX.ACT.dirty=true}catch(e){}}
   if(!m.sbid&&((m.myd||0)>0||m.kb)){const c=[bid.slice(0,40),Math.round(Math.min(4e8,(m.myd||0)/U)),(m.kb&&m.dead>1)?Math.round(sn-(now-m.dead)):0,2];if(!pub||c[2]||(!pub[2]&&c[1]>pub[1]))pub=c}
   if(dead||perm||!sw)return;
   if(m.myd>0&&(m.myd!==m.wd||now-(BS.wT[bid]||0)>40000)&&now-(BS.wT[bid]||0)>=1500){BS.wT[bid]=now;m.wd=m.myd;
    rd.set(ref,{d:Math.round(Math.min(4e8,m.myd/U)),t:srvNow(),v:2}).then(()=>{if(!BS.odc[bid]){BS.odc[bid]=1;rd.onDisconnect(ref).remove().catch(()=>{})}}).catch(e=>{if(isPerm(e)){BS.perm=1;BS.permT=Date.now()}})}});
  if(!pub)pub=SM199.pub(now,sn);window.__BDNOW=pub;
  try{const pk=pub?pub[0]+'|'+(pub[2]?1:0):'';if(pk!==(BS.pk||'')){BS.pk=pk;BS.pkT=sn}if(BS.pkT){if(MP.myT>=BS.pkT)BS.pkT=0;else if(!MP.busy){const A0=window.__ACTX&&window.__ACTX.ACT;if(A0&&A0.ok!==false)A0.dirty=true;else MP.lastW=0}}}catch(e){}/* รอบ 199: อสูรในช่อง bd เปลี่ยน ส่งตำแหน่งทันที คนรอบตัวเห็นอสูรตัวนั้นภายในวินาทีเดียว */
  if(now-(BS.gcT||0)>60000){BS.gcT=now;[BS.wT,BS.odc,BS.ld].forEach(o=>{if(o)Object.keys(o).forEach(b=>{if(/^m~/.test(b)&&!near[b])delete o[b]})})}
  BSH.on=inz>0&&(!perm||window.__BDK!==false);
 }catch(e){BSH.on=false}};
 /* รอบที่ 42: ความเสียหายของตัวเองนับเฉพาะจากการโจมตีของเราจริงๆ (จุดโจมตีทุกจุดแจ้งเข้ามา) ไม่นับจากเลือดบอสที่ลดในเครื่อง ซึ่งรวมเหตุอื่นที่ไม่ใช่เราเข้าไปด้วย */
 BSH.note=(m,d)=>{if(!m||!(d>0))return;m.myd=(m.myd||0)+d;m.myT=Date.now();try{const z=zoneAt(S.x,S.y);m.myZ=z?z.id:''}catch(e){}};window.__BDP=()=>window.__BDNOW||null;
 if(!window.__BSTK)window.__BSTK=setInterval(bsTick,1000);
 CHK.push(()=>{const o=[];try{MS.forEach(m=>{if(!(BOSSREQ[m.k]||BOSSES.includes(m.k))||!MD[m.k])return;const mx=MD[m.k].hp;if(m.dead>1&&m.sdie&&m.hp>mx*.05&&Date.now()-m.dead<3000)o.push('บอส '+MD[m.k].n+' ตายทั้งที่เลือดยังเหลือ '+Math.round(100*m.hp/mx)+'%')})}catch(e){}return o});/* รอบที่ 10: ซิงก์เลือดบอสร่วมกัน ทุก 1 วินาที */
 const onLive=()=>{try{const u=MP.auth&&MP.auth.currentUser;if(!u)return;const L=liveAll().filter(v=>v.id!==u.uid);spOthers(L,u.uid);nbUpdate(L,u.uid);ownCheck(u.uid)}catch(e){}};HOOK.liveRefresh=()=>onLive();
 /* ตำแหน่งของตัวเองในช่องอื่น: เก่าแล้ว (ไม่อัปเดตเกิน 20 วินาที) ลบทิ้งทันที ถ้ายังใหม่แปลว่าบัญชีนี้เปิดเล่นอยู่อีกเครื่อง
    กติกา: เครื่องที่เดินล่าสุดเป็นตัวจริง ถ้าอีกเครื่องเขียนตำแหน่งใหม่กว่า และเครื่องนี้ไม่ได้เดินเกิน 10 วินาที เครื่องนี้หยุดแสดงตำแหน่ง (yieldNow) จนกว่าจะเดิน */
 const actT=()=>Math.max(MP.lastMove||0,lastInputT,MP.lastActT||0);/* เวลาที่ผู้เล่นทำอะไรล่าสุด: ขยับ กดปุ่ม หรือตัวละครทำการกระทำ */
 const idleMe=()=>!(Date.now()-actT()<10000);
 const fxLive=(c,t)=>{try{const n=Date.now();if(!MP.fx||typeof MP.fx!=='object'||Array.isArray(MP.fx))MP.fx={};const F=MP.fx;Object.keys(F).forEach(k=>{if(!(F[k]&&n-F[k].at<120000))delete F[k]});const p=F[c];if(!p||t>p.t)F[c]={t:t,at:n};return!!p&&t>p.t}catch(e){return false}};/* รอบ 180: สำเนาของตัวเองที่อื่นต้องเขียนตำแหน่งใหม่อย่างน้อย 2 ครั้ง (เวลาเปลี่ยน) จึงนับว่าอีกเครื่องเล่นอยู่จริง ตำแหน่งค้างจากหน้าที่รีเฟรชไปแล้วเวลาไม่เปลี่ยน จึงไม่ขึ้นเตือนผิดๆ ว่าเล่นสองเครื่อง (นาฬิกาเครื่องเพี้ยนก็ไม่หลง) */
 const PWK=uid=>'ipo_pw|'+uid;const pwSave=(uid,n,f)=>{try{if(!f&&n-(MP.pwT||0)<2000)return;MP.pwT=n;const o={};Object.keys(MP.wt).forEach(c=>{if(Number.isFinite(MP.wt[c]))o[c]=MP.wt[c]});localStorage.setItem(PWK(uid),JSON.stringify(o))}catch(e){}};
 const pwLoad=uid=>{MP.pwL=1;try{const o=JSON.parse(localStorage.getItem(PWK(uid))||'{}');if(!o||typeof o!=='object'||Array.isArray(o))return;const n0=srvNow(),n=Date.now();Object.keys(o).slice(-40).forEach(c=>{const t=o[c];if(/^-?[0-9]{1,4}_-?[0-9]{1,4}$/.test(c)&&Number.isFinite(t)&&n0-t<600000&&t<n0+60000&&!(MP.wt[c]>=t)){MP.wt[c]=t;if(!MP.left[c])MP.left[c]=n-6000}})}catch(e){}};/* รอบ 180: จำว่าเขียนตำแหน่งลงช่องไหนเวลาเท่าไร เก็บไว้ในเครื่อง รีเฟรชหรือเข้าเกมใหม่แล้วตำแหน่งเก่าของหน้าก่อนยังเป็นของเราเอง ลบทิ้งเงียบๆ ไม่นับเป็นอีกเครื่อง */
 const dupNote=()=>{const n=Date.now();MP.dupSeen=n;if(n-MP.dupT>300000){MP.dupT=n;say('บัญชีนี้กำลังเปิดเล่นอยู่ที่เครื่องหรือแท็บอื่นด้วย ผู้เล่นคนอื่นจะเห็นตำแหน่งของเครื่องที่ขยับล่าสุดเพียงตำแหน่งเดียว ถ้าไม่ได้เล่นที่เครื่องนั้นแล้ว ปิดเกมที่เครื่องนั้นได้เลย',1)}};
 const yieldNow=(sameCell)=>{const n=Date.now();MP.dupSeen=n;if(MP.yieldT)return;MP.yieldT=n;const u=MP.auth&&MP.auth.currentUser;
  if(u&&MP.rcell&&!sameCell)MP.rt.remove(MP.rt.ref(MP.rdb,'presence/'+MP.rcell+'/'+u.uid)).catch(()=>{});/* ช่องเดียวกันใช้ที่เก็บเดียวกัน ห้ามลบ (จะลบของอีกเครื่อง) */
  if(!sameCell&&MP.rcell)MP.left[MP.rcell]=n;MP.rcell=null;MP.odc='';MP.lx=null;MP.ly=null;
  if(n-(MP.yT||0)>300000){MP.yT=n;say('บัญชีนี้กำลังเล่นอยู่ที่เครื่องหรือแท็บอื่น เครื่องนี้หยุดแสดงตำแหน่งไว้ก่อน ผู้เล่นคนอื่นจึงเห็นเจ้าตำแหน่งเดียว เดินเมื่อไรเครื่องนี้จะกลับมาแสดงตำแหน่งแทน',1)}};
 /* รอบที่ 13: จำว่าเขียนอะไรลงช่องไหนล่าสุด เพื่อแยกบันทึกของเจ้าเองออกจากอีกเครื่อง
    ownMine = บันทึกในช่อง c เป็นของเจ้าเอง (เวลาไม่เกินที่เจ้าเขียนลงช่องนั้นครั้งหลังสุด) ownLeaving = และเพิ่งเดินออกจากช่องนั้นไม่เกิน 5 วินาที กำลังลบอยู่
    ownPrune = ลืมช่องที่ออกมานานเกิน 60 วินาที และเก็บไม่เกิน 40 ช่อง ตัวตรวจ ownTrack ตรวจรูปแบบของที่จำไว้ ตัวซ่อมจัดรูปใหม่ */
 const ownMine=(c,v)=>!!v&&typeof v.t==='number'&&typeof MP.wt[c]==='number'&&v.t<=MP.wt[c];
 const ownLeaving=(c,v)=>ownMine(c,v)&&Date.now()-(MP.left[c]||0)<5000;
 const ownPrune=n=>{Object.keys(MP.left).forEach(c=>{if(!(n-MP.left[c]<=60000)){delete MP.left[c];delete MP.wt[c]}});
  const ks=Object.keys(MP.wt);if(ks.length>40)ks.sort((a,b)=>MP.wt[a]-MP.wt[b]).slice(0,ks.length-40).forEach(c=>{if(c!==MP.rcell){delete MP.wt[c];delete MP.left[c]}})};
 const ownTrackBad=()=>{const o=[];
  if(!MP.wt||typeof MP.wt!=='object'||!MP.left||typeof MP.left!=='object'){o.push('ออนไลน์: ตัวจำบันทึกตำแหน่งของตัวเองเสีย');return o}
  Object.keys(MP.wt).forEach(c=>{if(!Number.isFinite(MP.wt[c]))o.push('ออนไลน์: เวลาที่จำไว้ของช่อง '+c+' ผิด')});
  Object.keys(MP.left).forEach(c=>{if(!Number.isFinite(MP.left[c])||MP.left[c]>Date.now()+1000)o.push('ออนไลน์: เวลาออกจากช่อง '+c+' ผิด')});
  if(Object.keys(MP.wt).length>60)o.push('ออนไลน์: ตัวจำบันทึกตำแหน่งสะสมเกิน 60 ช่อง');
  if(!MP.fx||typeof MP.fx!=='object'||Array.isArray(MP.fx))o.push('ออนไลน์: ตัวจำสำเนาตัวเองที่อื่น (fx) เสีย');else{if(Object.keys(MP.fx).length>80)o.push('ออนไลน์: ตัวจำสำเนาตัวเองที่อื่นสะสมเกิน 80 ช่อง');Object.keys(MP.fx).forEach(c=>{const f=MP.fx[c];if(!f||!Number.isFinite(f.t)||!Number.isFinite(f.at))o.push('ออนไลน์: ตัวจำสำเนาตัวเองช่อง '+c+' ผิดรูป')})}
  if(MP.ready&&!MP.failed&&MP.rcell&&!MP.pwL)o.push('ออนไลน์: ส่งตำแหน่งแล้วแต่ยังไม่ได้อ่านตำแหน่งที่จำไว้จากหน้าก่อน');
  if(typeof window.__SESS==='string'&&window.__SESSI&&!window.__SESS.startsWith('d'+window.__SESSI.dev+'.'))o.push('เจ้าของเซฟ: รหัสรอบเล่นไม่มีรหัสเบราว์เซอร์ รีเฟรชแล้วอาจถูกนับเป็นเครื่องอื่น');
  if(MP.rcell&&MP.myT&&MP.wt[MP.rcell]!==MP.myT)o.push('ออนไลน์: เวลาที่เขียนลงช่องปัจจุบันไม่ตรงกับที่จำไว้');
  return o};
 const ownTrackChk=()=>{try{return ownTrackBad()}catch(e){return['ตัวตรวจตัวจำบันทึกตำแหน่ง (ownTrack) ทำงานพลาด: '+e.message]}};
 CHK.push(ownTrackChk);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{ownTrackChk().forEach(m=>is.push(m))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{let n=0;
  if(!MP.wt||typeof MP.wt!=='object'){MP.wt={};n++}if(!MP.left||typeof MP.left!=='object'){MP.left={};n++}
  Object.keys(MP.wt).forEach(c=>{if(!Number.isFinite(MP.wt[c])){delete MP.wt[c];n++}});
  Object.keys(MP.left).forEach(c=>{if(!Number.isFinite(MP.left[c])||MP.left[c]>Date.now()+1000){delete MP.left[c];n++}});
  if(MP.rcell&&MP.myT&&MP.wt[MP.rcell]!==MP.myT){MP.wt[MP.rcell]=MP.myT;n++}
  if(Object.keys(MP.wt).length>60){ownPrune(Date.now());n++}
  if(!MP.fx||typeof MP.fx!=='object'||Array.isArray(MP.fx)||Object.keys(MP.fx).length>80){MP.fx={};n++}else Object.keys(MP.fx).forEach(c=>{const f=MP.fx[c];if(!f||!Number.isFinite(f.t)||!Number.isFinite(f.at)){delete MP.fx[c];n++}});
  if(MP.ready&&!MP.failed&&MP.rcell&&!MP.pwL){const u=MP.auth&&MP.auth.currentUser;if(u){pwLoad(u.uid);n++}}
  if(n)fx.push(['owntrack','ตัวจำบันทึกตำแหน่งของตัวเองผิดปกติ '+n+' อย่าง ซ่อมแล้ว'])});
 window.__OWNX={get wt(){return MP.wt},set wt(v){MP.wt=v},get left(){return MP.left},set left(v){MP.left=v},ownMine,ownLeaving,ownPrune,ownTrackBad};/* ตัวดูและตัวทดสอบ */
 const ownSeen=(uid,c,v,n0)=>{if(c===MP.rcell||v.t===MP.myT)return;
  if(ownMine(c,v)){if(ownLeaving(c,v))return}/* บันทึกของเจ้าเองในช่องที่เพิ่งเดินออกมา (ตำแหน่งเดิมหรือใบลา) กำลังลบอยู่ ภาพที่ได้รับอาจเก่ากว่าสถานะปัจจุบัน ให้เวลา 5 วินาที เกินนั้นยังค้างอยู่ค่อยลบ */
  else if(typeof v.t==='number'&&v.t>n0-STALE_OWN){if(!fxLive(c,v.t))return;if(v.t>MP.myT&&idleMe())yieldNow(false);else dupNote();return}
  MP.rt.remove(MP.rt.ref(MP.rdb,'presence/'+c+'/'+uid)).catch(()=>{});if(LV.data[c])delete LV.data[c][uid];MP.healed++};
 const ownCheck=uid=>{const n0=srvNow();Object.keys(LV.data).forEach(c=>{const v=LV.data[c][uid];if(!v)return;
   if(c===MP.rcell){if(MP.myT&&v.t>Math.max(MP.myT,MP.wt[c]||0)&&(v.x!==MP.lx||v.y!==MP.ly)){if(!fxLive(c,v.t)){MP.lastW=0;return}/* เห็นครั้งแรก: ส่งตำแหน่งจริงของเราทับทันที ถ้าเป็นอีกเครื่องจริงจะเขียนกลับมาอีก */if(idleMe())yieldNow(true);else dupNote()}return}
   ownSeen(uid,c,v,n0)})};
 const liveTick=()=>{try{try{const u1=MP.auth&&MP.auth.currentUser;if(u1&&LV.k)nbUpdate(liveAll().filter(v=>v.id!==u1.uid),u1.uid);onlTick();jnTick();psTick()}catch(e){}if(MP.px!==S.x||MP.py!==S.y){if(MP.px!=null)MP.lastMove=Date.now();MP.px=S.x;MP.py=S.y}/* จำเวลาที่ผู้เล่นขยับล่าสุด */
  if(MP.yieldT&&MP.ready&&!MP.failed&&!window.__MP_OFF&&!window.__DUP&&online()&&MP.scanT&&Date.now()-MP.scanT>20000){const u0=MP.auth&&MP.auth.currentUser;if(u0)ownScan(u0.uid)}/* หยุดแสดงตำแหน่งอยู่: ตรวจหาสำเนาของตัวเองทุก 20 วินาที เพื่อกลับมาแสดงเองเมื่ออีกเครื่องหายไป (ทำแม้หน้าจอดับ) */
  if(window.__MP_OFF||window.__DUP||MP.failed||!MP.ready||!online()||document.hidden){if(LV.k)unsubAll();return}subNear();if(LV.k===cellsNow().join(','))LV.okT=Date.now();
  const u=MP.auth&&MP.auth.currentUser;if(u&&!MP.yieldT&&MP.scanT&&Date.now()-MP.scanT>20000)ownScan(u.uid)}catch(e){}};
 /* อ่านรายชื่อคนรอบตัว: ใช้ข้อมูลเรียลไทม์ถ้าฟังครบทั้ง 9 ช่องแล้ว ไม่งั้นอ่านจากเซิร์ฟเวอร์ (เก็บผลไว้ 3 วินาที) */
 const fetchNear=maxAge=>{
  const cells=cellsNow(),k=cells.join(',');
  if(LV.k===k&&cells.every(c=>LV.data[c]))return Promise.resolve(liveAll());
  if(Date.now()-NR.t<(maxAge==null?3000:maxAge)&&NR.k===k)return Promise.resolve(NR.L);
  if(NR.busy)return NR.busy;
  NR.busy=(async()=>{try{
   const rd=MP.rt,n0=srvNow(),L=[];
   const snaps=await Promise.all(cells.map(c=>rd.get(rd.ref(MP.rdb,'presence/'+c))));
   snaps.forEach(sn=>{sn.forEach(us=>{const v=us.val();if(v&&typeof v.x==='number'&&typeof v.y==='number'&&typeof v.t==='number'&&v.t>n0-FRESH){L.push({id:us.key,n:String(v.n||'ผู้ฝึกตน').slice(0,20),x:v.x,y:v.y,t:v.t,z:typeof v.z==='string'?v.z.slice(0,20):'',sh:typeof v.sh==='string'?v.sh.slice(0,40):''});const mm={};psFol(mm,us.key,v,'');Object.keys(mm).forEach(k=>{if(k!==us.key)L.push(mm[k])})}})});
   NR.L=dedupe(privF(L));NR.t=Date.now();NR.k=k;return NR.L
  }finally{NR.busy=null}})();
  return NR.busy};
 /* ===== รอบที่ 8: แจ้งผู้เล่นเข้า/ออก (เปิดปิดด้วย Shift+F2 หรือปุ่ม แจ้งคนเข้าออก บนแผงสัมผัสและเมนูโทรศัพท์) =====
    ก) ใกล้ตัว: ใครเดินเข้ามาในระยะ 36 ก้าว (บอกทิศและระยะ) หรือออกจากระยะ 44 ก้าว หรือหายไปจากข้อมูลเกิน 9 วินาที ใช้ข้อมูล presence ที่ฟังอยู่แล้ว ไม่ต้องแก้กฎ
       ระยะเข้า 36 น้อยกว่าระยะออก 44 กันแจ้งซ้ำตอนยืนที่ขอบ และฟังข้อมูลครอบคลุมอย่างน้อย 40 ก้าวรอบตัว ข้อมูลยังโหลดไม่ครบหรือหน้าถูกซ่อนจะไม่แจ้งผิด (เริ่มจดรายชื่อใหม่เงียบๆ)
    ข) ทั้งโลก: ใครออนไลน์หรือออฟไลน์ (ไม่ต้องเป็นเพื่อน) ใช้โหนดเบา online/{uid} = {n,t} เขียนตอนออนไลน์ ต่อชีพจรทุก 60 วินาที ลบเองตอนหลุด (onDisconnect)
       ต้องเพิ่มกฎ online ใน Realtime Database (ดู reports/rtdb-rules.json) ถ้าเซิร์ฟเวอร์ปฏิเสธ ส่วนนี้เงียบเอง ลองใหม่ทุก 10 นาที ไม่ปิดระบบออนไลน์ส่วนอื่น
       รอ 8 วินาทีก่อนแจ้งออฟไลน์ ถ้ากลับมาในเวลานั้น (รีเฟรชหน้า) ไม่แจ้งอะไร รายชื่อตอนเข้าเกมจดเงียบๆ ไม่แจ้งทุกคนที่ออนไลน์อยู่แล้ว
    ข้อความหลายรายการรวมเป็นประโยคเดียวทุก 1.5 วินาที ส่งผ่าน say (ช่อง RP เบื้องหลัง) โหมดข้อความเงียบ (V) กดแล้วจะไม่อ่าน */
 if(S.joinNote!==0&&S.joinNote!==1)S.joinNote=1;/* เซฟเก่าไม่มีค่านี้ เริ่มต้นเปิด */
 const NEAR_IN=36,NEAR_OUT=44,HOLD_OUT=9000,HOLD_OFF=8000,REIN=6000,STALE_ON=300000,HB=60000,JQMAX=60;
 const JN={known:{},miss:{},lastOut:{},recentOn:{},recentOff:{},q:[],seeded:0,upT:0,pruneT:0,said:0};
 const ONL={sub:null,attach:0,known:null,cur:null,pend:{},wT:0,odc:'',t:0,err:0,perm:0,permT:0,wperm:0,wpermT:0,conn:0};window.__ONL93=ONL;
 const dirTxt=(dx,dy)=>{const a=Math.atan2(dx,-dy)*180/Math.PI,i=((Math.round(a/45)%8)+8)%8;return DN[i]};/* y น้อยลง = ไปทางเหนือ */
 /* รอบที่ 13 (ข้อ 12.4): jnLine = ข้อความประวัติของคนหนึ่งคนต่อหนึ่งเหตุการณ์ jqPush = จดประวัติรายคนพร้อมเวลาเกิดจริงเสมอ (หมวดผู้เล่น) ส่วนคิวพูดรวมเป็นประโยคเดียวเฉพาะตอนเปิดแจ้งเข้าออก (S.joinNote) */
 const jnLine=(k,n,x)=>{const nm=String(n||'ผู้ฝึกตน').slice(0,20)+((x&&x.fr)?' สหายของเจ้า':''),pf=(x&&x.sx==='f')?'เซียนหญิง ':'ผู้ฝึกตน ';/* รอบ 142 *//* รอบ 196: สหายร่วมมรรคาต่อท้ายชื่อว่า สหายของเจ้า ขึ้นต้นแบบเดิม ตัวเก็บประวัติ (HK) ตัวจัดหมวด ตัวตรวจประวัติผู้เล่น และหมวดปิดเสียงใน F6 จึงรู้จักเหมือนเดิม */
  if(k==='on')return pf+nm+' ออนไลน์แล้ว';
  if(k==='off')return pf+nm+' ออฟไลน์แล้ว';
  if(k==='in')return'ผู้ฝึกตน '+nm+' เข้ามาใกล้'+((x&&x.d<2)?' อยู่ติดตัวเจ้า':(x&&Number.isFinite(x.dx)&&Number.isFinite(x.dy)?' ทาง'+dirTxt(x.dx,x.dy)+' ห่างประมาณ '+x.d+' ก้าว':''))+(x&&x.zn?' ที่'+x.zn:'');
  return'ผู้ฝึกตน '+nm+' ออกจากพื้นที่ใกล้ตัวแล้ว'};
 const frIs196=id=>{try{const F=window.__FR196;return !!(F&&typeof F.is==='function'&&F.is(id))}catch(e){return false}},frNote196=()=>{try{const F=window.__FR196;return !!(F&&typeof F.note==='function'&&F.note())}catch(e){return false}};window.__JN196=1;HOOK.jn196=(k,n,x)=>jnLine(k,n,x);/* รอบ 196: สหายร่วมมรรคา */
 const jqPush=(k,id,n,x)=>{const at=(x&&Number.isFinite(x.at))?x.at:Date.now();const fr=(k==='on'||k==='off')&&frIs196(id);if(fr)x=Object.assign({},x||{},{fr:1});/* รอบ 196: สหายเข้าออก ประวัติบอกว่า สหาย และพูดแม้ปิดแจ้งคนเข้าออก (ปิดแยกได้ในรายชื่อสหาย) */
  histPush(jnLine(k,n,x),at,(k==='on'||k==='off')?[6]:[7]);JN.hist=(JN.hist||0)+1;
  if((S.joinNote||(fr&&frNote196()))&&(k==='on'||k==='off')&&JN.q.length<JQMAX)JN.q.push(/* รอบที่ 54: ไม่พูดชื่อคนเดินเข้าใกล้หรือออกห่าง กด P เช็กเอง ยังจดในประวัติหมวดผู้เล่น */Object.assign({k,id,n:String(n||'ผู้ฝึกตน').slice(0,20)},x||{},{t:Date.now(),at}))};
 const nbUpdate=(L,me)=>{try{
  const now=Date.now(),cells=cellsNow();
  if(document.hidden||!LV.k){JN.seeded=0;return}
  if(!(LV.k===cells.join(',')&&cells.every(c=>LV.data[c])))return;
  if(now-JN.upT<1000)return;JN.upT=now;
  const cur={},all={};
  (L||[]).forEach(v=>{if(!v||v.id===me||!Number.isFinite(v.x)||!Number.isFinite(v.y))return;const d=Math.hypot(v.x-S.x,v.y-S.y);all[v.id]=d;if((d<=NEAR_IN||(JN.known[v.id]&&d<=NEAR_OUT))&&!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(v.x,v.y,1)>0)))cur[v.id]={v,d}/* รอบ 212: คนละฝั่งของผนังอาคารไม่นับว่าอยู่ใกล้ */});
  if(!JN.seeded){JN.known={};JN.miss={};Object.keys(cur).forEach(id=>{JN.known[id]={n:cur[id].v.n}});JN.seeded=1;return}
  Object.keys(cur).forEach(id=>{const c=cur[id];delete JN.miss[id];
   if(!JN.known[id]){JN.known[id]={n:c.v.n};if(now-(JN.lastOut[id]||0)>=REIN&&now-(JN.recentOn[id]||0)>20000){const zo=zoneAt(c.v.x,c.v.y),zm=zoneAt(S.x,S.y);jqPush('in',id,c.v.n,{dx:c.v.x-S.x,dy:c.v.y-S.y,d:Math.round(c.d),zn:(zo&&zm&&zo.id!==zm.id)?zo.n:''})}}
   else JN.known[id].n=c.v.n});
  Object.keys(JN.known).forEach(id=>{if(cur[id])return;
   const far=Object.prototype.hasOwnProperty.call(all,id);/* ยังมีข้อมูลแต่ไกลเกินระยะออก = ออกทันที ถ้าข้อมูลหายไปรอ 9 วินาทีก่อน (อาจแค่เดินข้ามช่อง) */
   if(!far){if(!JN.miss[id]){JN.miss[id]=now;return}if(now-JN.miss[id]<HOLD_OUT)return}
   const n=JN.known[id].n;delete JN.known[id];delete JN.miss[id];JN.lastOut[id]=now;if(now-(JN.recentOff[id]||0)>20000)jqPush('out',id,n)});
  if(now-JN.pruneT>60000){JN.pruneT=now;['lastOut','recentOn','recentOff'].forEach(k=>Object.keys(JN[k]).forEach(id=>{if(now-JN[k][id]>300000)delete JN[k][id]}))}
 }catch(e){}};
 const onlSnap=(sn,me)=>{try{const now=Date.now(),n0=srvNow(),cur={};
  sn.forEach(c=>{const v=c.val();if(v&&typeof v.n==='string'&&typeof v.t==='number'&&v.t>n0-STALE_ON&&!(window.__BAN93&&window.__BAN93[c.key]))cur[c.key]=(t9=>{const f9=typeof t9==='string'&&/~f$/.test(t9);return{n:v.n.slice(0,20),tm:typeof t9==='string'?(f9?t9.slice(0,-2):t9):undefined,lv:typeof v.lv==='number'?v.lv:undefined,sx:f9?'f':''}})(typeof v.tm==='string'?v.tm.slice(0,40):undefined)/* รอบ 142: ท้ายช่อง tm ~f = ตัวละครเพศหญิง ตัดออกก่อนใช้เทียบทีม */});
  ONL.cur=cur;ONL.t=now;
  if(!ONL.known){ONL.known=Object.assign({},cur);return}/* ครั้งแรก: จดรายชื่อเงียบๆ */
  if(me&&!cur[me])ONL.wT=0;/* โหนดของเราหาย (แท็บอื่นของเราปิด) เขียนใหม่ทันที */
  Object.keys(cur).forEach(id=>{if(id===me)return;
   if(ONL.pend[id]){delete ONL.pend[id];ONL.known[id]=cur[id];return}
   if(!ONL.known[id]){ONL.known[id]=cur[id];JN.recentOn[id]=now;jqPush('on',id,cur[id].n,{sx:cur[id].sx})}else ONL.known[id]=cur[id]});
  Object.keys(ONL.known).forEach(id=>{if(id===me||cur[id]||ONL.pend[id])return;ONL.pend[id]={sx:ONL.known[id].sx,n:ONL.known[id].n,t:now}});
 }catch(e){}};
 const onlTick=()=>{
  const now=Date.now();
  if(!(MP.ready&&!MP.failed&&!window.__MP_OFF&&!window.__DUP&&online()))return;
  const u=MP.auth&&MP.auth.currentUser;if(!u)return;const rd=MP.rt;
  if(!ONL.conn){ONL.conn=1;try{rd.onValue(rd.ref(MP.rdb,'.info/connected'),s=>{if(s.val()===false){ONL.odc='';ONL.wT=0}})}catch(e){}}
  if(!ONL.sub&&!ONL.attach&&(!ONL.perm||now-ONL.permT>600000)){ONL.perm=0;ONL.attach=1;
   try{ONL.sub=rd.onValue(rd.ref(MP.rdb,'online'),sn=>onlSnap(sn,u.uid),e=>{ONL.err++;ONL.sub=null;ONL.attach=0;ONL.known=null;if(isPerm(e)){ONL.perm=1;ONL.permT=Date.now()}devErr('MP online',e)})}catch(e){ONL.attach=0;ONL.err++}}
  if(!MP.yieldT&&(now-ONL.wT>=HB||(now-ONL.wT>=5000&&((typeof window.__PTYID==='function'?String(window.__PTYID()||''):'')!==(ONL.ltm||'')||(S.sex==='f'?'~f':'')!==(ONL.lsx||''))))&&(!ONL.wperm||now-ONL.wpermT>600000)){ONL.wT=now;ONL.wperm=0;
   const rf=rd.ref(MP.rdb,'online/'+u.uid);
   rd.set(rf,(o9=>{try{if(!(S.hideLv&&devAcct())&&!(ONL.nolv&&Date.now()-ONL.nolv<600000))o9.lv=S.step|0}catch(e){}ONL.lastLv='lv' in o9;return o9})({n:String(S.pname||'ผู้ฝึกตน').slice(0,20),t:srvNow(),tm:(ONL.ltm=(typeof window.__PTYID==='function'?String(window.__PTYID()||''):'').slice(0,40)).slice(0,38)+(ONL.lsx=(S.sex==='f'?'~f':''))})).then(()=>{if(ONL.odc!==u.uid){ONL.odc=u.uid;rd.onDisconnect(rf).remove().catch(()=>{ONL.odc=''})}}).catch(e=>{ONL.err++;ONL.wT=Date.now();if(isPerm(e)&&ONL.lastLv){ONL.nolv=Date.now();ONL.wT=0;return}/* รอบ 136: กฎยังไม่รับช่อง lv ส่งแบบเดิม ไม่หยุด 10 นาที */if(isPerm(e)){ONL.wperm=1;ONL.wpermT=Date.now()}else devErr('MP online write',e)})}
 };
 const jnFlush=()=>{if(!JN.q.length||Date.now()-JN.q[0].t<1500)return;
  const q=JN.q.splice(0),by={in:[],out:[],on:[],off:[]};q.forEach(x=>{if(by[x.k])by[x.k].push(x)});
  const nm=a=>{const u=[];a.forEach(x=>{if(!u.includes(x.n))u.push(x.n)});return u.length<=2?u.join(' และ '):u.slice(0,2).join(' ')+' และอีก '+(u.length-2)+' คน'};
  const out=[];
  const nmx=a=>{const F=a.every(x=>x.sx==='f');return(F?'เซียนหญิง ':'ผู้ฝึกตน ')+nm(F?a:a.map(x=>x.sx==='f'?Object.assign({},x,{n:'เซียนหญิง '+x.n}):x))};/* รอบ 142: ตัวละครเพศหญิงบอกว่า เซียนหญิง */
  const frs=a=>a.filter(x=>x.fr),oth=a=>a.filter(x=>!x.fr),frN=a=>frs(a).map(x=>Object.assign({},x,{n:x.n+' สหายของเจ้า'}));/* รอบ 196: สหายร่วมมรรคาพูดก่อน ชื่อต่อท้ายว่า สหายของเจ้า ประโยคยังขึ้นต้นด้วย ผู้ฝึกตน หรือ เซียนหญิง เหมือนเดิม */
  if(frs(by.on).length)out.push(nmx(frN(by.on))+' ออนไลน์แล้ว');
  if(oth(by.on).length)out.push(nmx(oth(by.on))+' ออนไลน์แล้ว');
  if(frs(by.off).length)out.push(nmx(frN(by.off))+' ออฟไลน์แล้ว');
  if(oth(by.off).length)out.push(nmx(oth(by.off))+' ออฟไลน์แล้ว');
  if(by.in.length){const a=by.in;out.push(a.length===1?'ผู้ฝึกตน '+a[0].n+' เข้ามาใกล้ '+(a[0].d<2?'อยู่ติดตัวเจ้า':'ทาง'+dirTxt(a[0].dx,a[0].dy)+' ห่างประมาณ '+a[0].d+' ก้าว'):'ผู้ฝึกตน '+nm(a)+' เข้ามาใกล้')}
  if(by.out.length)out.push('ผู้ฝึกตน '+nm(by.out)+' ออกจากพื้นที่ใกล้ตัวแล้ว');
  if(!out.length)return;JN.said=Date.now();
  const tr=[frs(by.on),oth(by.on),frs(by.off),oth(by.off),by.in,by.out].some(a=>new Set(a.map(x=>x.n)).size>2);/* ชื่อเกิน 2 คน ในประโยคมีแค่ 2 ชื่อ ที่เหลืออ่านในประวัติ */
  say(out.join('. ')+(tr?'. กด Shift F4 อ่านชื่อทั้งหมดในประวัติ':''),0,2);/* ประโยครวมลงประวัติเฉพาะหมวดทั้งหมด รายคนลงหมวดผู้เล่นแล้วตอน jqPush */
  try{const AU=window.__AUDIO;if(AU&&typeof AU.play==='function'){if(by.on.length)AU.play('plon',.5);if(by.off.length){if(by.on.length)setTimeout(()=>{try{AU.play('ploff',.6)}catch(e){}},700);else AU.play('ploff',.6)}}}catch(e){}};/* รอบ 138: ผู้พัฒนาสั่ง คนออฟไลน์ใช้เสียงออกจากเกม (F10) เสียงอินเทอร์เน็ตหลุดใช้เฉพาะเน็ตของเราหลุด */
 const jnTick=()=>{const now=Date.now();
  Object.keys(ONL.pend).forEach(id=>{const p=ONL.pend[id];if(now-p.t<HOLD_OFF)return;delete ONL.pend[id];
   if(ONL.cur&&!ONL.cur[id]){if(ONL.known)delete ONL.known[id];JN.recentOff[id]=now;jqPush('off',id,p.n,{at:p.t,sx:p.sx})}});
  jnFlush()};
 /* ===== รอบ 15 ชุดที่ 9: สำนักส่วนตัวที่ผู้เล่นอื่นมองเห็น (โหนด sects/uid) =====
    เจ้าของเขียนโหนดของตัวเองเมื่อสำนักเปลี่ยน (ตั้ง อัปเกรด ยุบ) และทุก 30 นาที ทุกคนฟังโหนด sects ทั้งก้อนแล้วส่งให้ window.__PSX.setForeign สร้างอาคารตันของคนอื่นในโลกของเรา
    ไม่ได้เชื่อมต่อ หรือกฎเซิร์ฟเวอร์ยังไม่เปิดโหนดนี้ ระบบเงียบเอง (รอ 10 นาทีแล้วลองใหม่) เกมเล่นต่อได้ปกติ */
 const PSY={uid:'',sub:null,att:0,perm:0,permT:0,err:0,sig:'',wT:0,wperm:0,wpermT:0,had:false,seen:null,cnt:0};
 const psSync=(rd,rdb,uid,now)=>{
  const X=window.__PSX;if(!X||typeof X.mine!=='function'||typeof X.setForeign!=='function')return;
  if(PSY.uid!==uid){try{if(typeof PSY.sub==='function')PSY.sub()}catch(e){}PSY.uid=uid;PSY.sub=null;PSY.att=0;PSY.sig='';PSY.had=false;PSY.seen=null;PSY.wT=0;try{X.setForeign({},uid)}catch(e){}}
  if(!PSY.sub&&!PSY.att&&(!PSY.perm||now-PSY.permT>600000)){PSY.perm=0;PSY.att=1;
   try{PSY.sub=rd.onValue(rd.ref(rdb,'sects'),sn=>{try{const m={};sn.forEach(c=>{const v=c.val();if(v&&typeof v==='object')m[c.key]=v});PSY.seen=m;PSY.cnt++;
     if(m[uid]&&!X.mine()&&!PSY.had)rd.remove(rd.ref(rdb,'sects/'+uid)).catch(()=>{});/* โหนดค้างของเราทั้งที่ไม่มีสำนักแล้ว */
     X.setForeign(m,uid)}catch(e){PSY.err++}},e=>{PSY.err++;PSY.sub=null;PSY.att=0;if(isPerm(e)){PSY.perm=1;PSY.permT=Date.now()}devErr('MP sects',e)})}catch(e){PSY.att=0;PSY.err++}}
  if(MP.yieldT)return;
  const me=X.mine(),sig=me?JSON.stringify([me.n,me.o,me.x,me.y,me.z,me.l,me.g]):'';
  if((sig!==PSY.sig||(me&&now-PSY.wT>1800000))&&(!PSY.wperm||now-PSY.wpermT>600000)&&now-PSY.wT>=3000){
   PSY.wT=now;const rf=rd.ref(rdb,'sects/'+uid);
   const bad=e=>{PSY.err++;if(isPerm(e)){PSY.wperm=1;PSY.wpermT=Date.now()}else devErr('MP sects write',e)};
   if(me)rd.set(rf,{n:me.n,o:me.o,x:me.x,y:me.y,z:me.z,l:me.l,g:me.g?1:0,t:srvNow()}).then(()=>{PSY.sig=sig;PSY.had=true}).catch(bad);
   else rd.remove(rf).then(()=>{PSY.sig='';PSY.had=false}).catch(bad)}};
 const psTick=()=>{const now=Date.now();if(!(MP.ready&&!MP.failed&&!window.__MP_OFF&&!window.__DUP&&online()))return;const u=MP.auth&&MP.auth.currentUser;if(!u)return;psSync(MP.rt,MP.rdb,u.uid,now)};
 window.__PSY={PSY,sync:psSync,tick:psTick};window.__PSFOL={parse:(v,uid)=>{const m={};psFol(m,uid||'u1',v,'c');return m}};
 window.__JN={JN,ONL,flush:jnFlush};/* ดูสถานะ (ผู้พัฒนาและตัวทดสอบ) */
 addEventListener('pagehide',()=>{try{if(MP.ready&&!MP.failed&&!window.__MP_OFF&&!window.__DUP&&MP.auth.currentUser&&!MP.yieldT)MP.rt.remove(MP.rt.ref(MP.rdb,'online/'+MP.auth.currentUser.uid)).catch(()=>{})}catch(e){}});
 A.joinNote=function(){S.joinNote=S.joinNote?0:1;say('แจ้งผู้เล่นเข้า ออก '+(S.joinNote?'เปิด จะแจ้งเมื่อมีคนเข้ามาใกล้ ออกจากพื้นที่ใกล้ตัว และเมื่อมีผู้เล่นออนไลน์หรือออฟไลน์':'ปิด'));save()};
 if(KEYS['S+F2']&&KEYS['S+F2']!=='joinNote')bugLog('แจ้งผู้เล่นเข้าออก','ปุ่ม Shift+F2 ชนกับคำสั่งอื่น: '+KEYS['S+F2']);
 KEYS['S+F2']='joinNote';
 MAIN.push(['แจ้งผู้เล่นเข้า/ออก เปิด/ปิด (Shift+F2)','S+F2']);
 /* รอบที่ 13 (ข้อ 12.4): อ่านประวัติผู้เล่นเข้า ออก กด Shift+F4 อ่านล่าสุด 5 รายการ (ชื่อ ชนิด เมื่อกี่วินาทีหรือนาทีที่แล้ว) กดซ้ำภายใน 20 วินาทีอ่าน 5 รายการที่เก่ากว่า
    หลังกดแล้วใช้วงเล็บเหลี่ยมอ่านต่อทีละรายการในหมวดผู้เล่นได้ (ปุ่ม [ ถอยไปรายการเก่า ] ไปรายการใหม่) ทุกเหตุการณ์ของทุกคนลงประวัติเสมอ แม้ปิดแจ้งเข้าออก (Shift+F2) หรืออยู่โหมดเงียบ */
 const JH={page:0,t:0};
 A.joinHist=function(){const Lh=Array.isArray(S.chat)&&Array.isArray(S.chat[6])?S.chat[6]:[];ci=6;
  if(!Lh.length)return say('ยังไม่มีประวัติผู้เล่นเข้า ออก เกมจะจดทุกคนที่ออนไลน์ ออฟไลน์ เข้ามาใกล้ หรือออกจากพื้นที่ใกล้ตัว พร้อมเวลา');
  const now=Date.now();if(now-JH.t>20000)JH.page=0;JH.t=now;
  let from=Lh.length-1-JH.page*5;if(from<0){JH.page=0;from=Lh.length-1}
  const it=[];for(let i=from;i>from-5&&i>=0;i--)it.push(histShow(Lh[i]));
  const rest=from-it.length+1;mi[6]=Math.max(0,rest);
  say('ประวัติผู้เล่นเข้า ออก '+(JH.page?'หน้า '+(JH.page+1)+' ':'ล่าสุด ')+it.length+' รายการ จากทั้งหมด '+Lh.length+'. '+it.map((s,k)=>(k+1)+' '+s).join('. ')+(rest>0?'. กดปุ่มนี้ซ้ำอ่านรายการที่เก่ากว่า':'. ถึงรายการเก่าสุดแล้ว'));
  JH.page++};
 if(KEYS['S+F4']&&KEYS['S+F4']!=='joinHist')bugLog('ประวัติผู้เล่นเข้าออก','ปุ่ม Shift+F4 ชนกับคำสั่งอื่น: '+KEYS['S+F4']);
 KEYS['S+F4']='joinHist';
 MAIN.push(['ประวัติผู้เล่นเข้า/ออก อ่านล่าสุด 5 รายการ (Shift+F4)','S+F4']);
 {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='ประวัติคนเข้าออก';b.setAttribute('aria-label','ปุ่ม อ่านประวัติผู้เล่นเข้าออกล่าสุด 5 รายการ พร้อมเวลา');b.setAttribute('data-code','S+F4');b.onclick=()=>{if(mode==='input')return;handle({code:'F4',shiftKey:true});render()};$('pad').appendChild(b)}
 /* ตัวตรวจและตัวซ่อมประวัติผู้เล่น (ข้อ 12.11 ข้อ 3) หมวดผู้เล่นไม่เกิน 100 รายการ รายการที่มีเวลาต้องมีชื่อ ชนิด และเวลาที่ถูกต้อง ปุ่มผูกครบสามทาง */
 const JHOK=s=>{if(typeof s!=='string'||!s)return false;if(s.indexOf('⁣')<0)return true;const at=histAt(s);return !!at&&at<=Date.now()+120000&&/^(?:ผู้ฝึกตน|เซียนหญิง) .+ (ออนไลน์แล้ว|ออฟไลน์แล้ว|เข้ามาใกล้|ออกจากพื้นที่ใกล้ตัวแล้ว)/.test(histPlain(s))};
 const chkJH=()=>{const o=[],Lh=S.chat&&S.chat[6];
  if(!Array.isArray(Lh))return['ประวัติผู้เล่น: หมวดผู้เล่นเสีย'];
  if(Lh.length>100)o.push('ประวัติผู้เล่น: ยาวเกิน 100 รายการ ('+Lh.length+')');
  const bad=Lh.filter(s=>!JHOK(s)).length;if(bad)o.push('ประวัติผู้เล่น: มีรายการเสียหรือเวลาผิด '+bad+' รายการ');
  if(KEYS['S+F4']!=='joinHist')o.push('ประวัติผู้เล่น: ปุ่ม Shift+F4 ไม่ได้ผูกกับคำสั่ง');
  if(typeof A.joinHist!=='function')o.push('ประวัติผู้เล่น: ไม่มีคำสั่งอ่านประวัติ');
  if(!MAIN.some(m=>m[1]==='S+F4'))o.push('ประวัติผู้เล่น: ปุ่ม Shift+F4 ไม่มีในเมนูโทรศัพท์');
  if(!$('pad').querySelector('[data-code="S+F4"]'))o.push('ประวัติผู้เล่น: ปุ่ม Shift+F4 ไม่มีในแผงปุ่มสัมผัส');
  return o};
 CHK.push(()=>{try{return chkJH()}catch(e){return['ตัวตรวจประวัติผู้เล่นทำงานพลาด: '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chkJH().forEach(m=>is.push(m))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{const Lh=S.chat&&S.chat[6];if(!Array.isArray(Lh))return;
  const n=Lh.length,keep=Lh.filter(JHOK);if(keep.length>100)keep.splice(0,keep.length-100);
  if(keep.length!==n){S.chat[6]=keep;fx.push(['jh0','ตัดรายการเสียหรือเกินในประวัติผู้เล่นเข้า ออกแล้ว'])}
  if(KEYS['S+F4']!=='joinHist'){KEYS['S+F4']='joinHist';fx.push(['jh1','ผูกปุ่ม Shift+F4 กับคำสั่งอ่านประวัติผู้เล่นคืนแล้ว'])}});
 {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='แจ้งคนเข้าออก';b.setAttribute('aria-label','ปุ่ม เปิดปิดแจ้งผู้เล่นเข้าออก');b.onclick=()=>{if(mode==='input')return;handle({code:'F2',shiftKey:true});render()};$('pad').appendChild(b)}
 renderMob();
 try{TIPS.push('กด Shift F2 เปิดหรือปิดการแจ้งผู้เล่นเข้า ออก เกมจะบอกเมื่อมีคนเดินเข้ามาใกล้ ออกจากพื้นที่ และเมื่อมีผู้เล่นออนไลน์หรือออฟไลน์')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-06',c:[C_SYS],h:'แจ้งผู้เล่นเข้า ออก',t:'เกมจะบอกเมื่อมีผู้ฝึกตนเดินเข้ามาใกล้ตัว (บอกทิศและระยะ) ออกจากพื้นที่ใกล้ตัว และเมื่อมีผู้เล่นคนใดออนไลน์หรือออฟไลน์ ไม่ต้องเป็นเพื่อนกัน กด Shift F2 หรือปุ่ม แจ้งคนเข้าออก เพื่อเปิดหรือปิด'})}catch(e){}
 CHK.push(()=>{const o=[],now=Date.now();
  if(S.joinNote!==0&&S.joinNote!==1)o.push('แจ้งผู้เล่นเข้าออก: ค่าตั้งใน S ผิดรูป');
  if(JN.q.length>=JQMAX)o.push('แจ้งผู้เล่นเข้าออก: คิวข้อความเต็ม');
  if(JN.q.length&&now-JN.q[0].t>30000)o.push('แจ้งผู้เล่นเข้าออก: ข้อความค้างในคิวเกิน 30 วินาที');
  if(Object.keys(ONL.pend).some(id=>now-ONL.pend[id].t>60000))o.push('แจ้งผู้เล่นเข้าออก: สถานะรอแจ้งออฟไลน์ค้างเกิน 60 วินาที');
  if(Object.keys(JN.known).length>400)o.push('แจ้งผู้เล่นเข้าออก: รายชื่อคนใกล้ตัวยาวผิดปกติ');
  if(KEYS['S+F2']!=='joinNote')o.push('แจ้งผู้เล่นเข้าออก: ปุ่ม Shift+F2 ไม่ได้ผูกกับคำสั่ง');
  return o});
 /* ตัวซ่อมและตัวตรวจของระบบตำแหน่ง ใช้โดย watchdog และ selfCheck */
 window.__MPFIX=()=>{const fx=[];if(window.__DUP&&LV.k){unsubAll();fx.push(['dup','แท็บนี้ถูกแท็บใหม่ของบัญชีเดียวกันแทนที่ หยุดส่งและหยุดฟังตำแหน่งแล้ว'])}
  if(MP.ready&&!MP.failed&&!document.hidden&&!window.__DUP&&online()&&LV.k&&LV.k!==cellsNow().join(',')){LV.k='__';subNear();fx.push(['sub','ย้ายการฟังตำแหน่งคนรอบตัวตามช่องปัจจุบันแล้ว'])}
  if(NR.L.length>500){NR.L=[];fx.push(['nr','ล้างรายชื่อคนรอบตัวที่ยาวผิดปกติ'])}
  if(S.joinNote!==0&&S.joinNote!==1){S.joinNote=1;fx.push(['jn0','ค่าแจ้งผู้เล่นเข้าออกผิดรูป ตั้งเป็นเปิดแล้ว'])}
  if(JN.q.length>=JQMAX){JN.q.length=0;fx.push(['jnq','ล้างคิวข้อความแจ้งผู้เล่นเข้าออกที่เต็ม'])}
  Object.keys(ONL.pend).forEach(id=>{if(Date.now()-ONL.pend[id].t>60000){delete ONL.pend[id];fx.push(['jnp','ล้างสถานะรอแจ้งออฟไลน์ที่ค้างนาน'])}});
  if(Object.keys(JN.known).length>400){JN.known={};JN.miss={};JN.seeded=0;fx.push(['jnk','ล้างรายชื่อคนใกล้ตัวที่ยาวผิดปกติ'])}
  return fx};
 window.__MPDBG=()=>({ready:MP.ready,failed:MP.failed,yieldT:MP.yieldT,lastMove:MP.lastMove,rcell:MP.rcell,subK:LV.k,cells:Object.keys(LV.data),live:liveList(),healed:MP.healed,dupSeen:MP.dupSeen,lastW:MP.lastW,myT:MP.myT,err:LV.err,wt:Object.assign({},MP.wt),left:Object.assign({},MP.left),fx:JSON.parse(JSON.stringify(MP.fx||{})),pwL:MP.pwL});/* ดูสถานะระบบตำแหน่ง (ผู้พัฒนาและตัวทดสอบ) */
 window.__MPDIAG=()=>{const p=[];if(ACT.ok===false)p.push('ออนไลน์: เซิร์ฟเวอร์ไม่รับช่องเสียงการกระทำ (a) ผู้เล่นอื่นจึงไม่ได้ยินเสียงวิชาและการกระทำของเจ้า ให้เพิ่มช่อง a ในกฎฐานข้อมูล presence');if(!(ACT.seq>=0&&ACT.seq<1679616))p.push('ออนไลน์: ลำดับการกระทำผิดปกติ');if(!(PUSH_MOVE<=200))p.push('ออนไลน์: ส่งตำแหน่งตอนเดินช้ากว่า 0.2 วินาที คนอื่นได้ยินเราเดินเหมือนสโลว์โมชัน (B263-04)');if(!(PUSH_MOVE>=100))p.push('ออนไลน์: ส่งตำแหน่งถี่เกิน 10 ครั้งต่อวินาที เปลืองข้อมูล (B263-04)');if(!(FRESH>PUSH_IDLE*2))p.push('ออนไลน์: เวลาหมดอายุตำแหน่งสั้นกว่ารอบส่งตำแหน่ง');
  const t=dedupe([{id:'a',t:1,x:0,y:0},{id:'a',t:2,x:5,y:5},{id:'b',t:1,x:1,y:1}]);if(t.length!==2||t.find(v=>v.id==='a').t!==2)p.push('ออนไลน์: ตัวรวมผู้เล่นซ้อนทำงานผิด');return p};
 A.pradar=async function(){
  if(window.__MP_OFF)return say('ระบบเห็นผู้เล่นอื่นถูกปิดอยู่');
  if(!online())return say('ไม่พบผู้เล่นอื่น เกมอยู่ในโหมดออฟไลน์ ระบบนี้ใช้ได้เฉพาะตอนออนไลน์');
  try{
   if(MP.failed)return say(errMsg(MP.err));
   if(!(await init()))return say(MP.failed?errMsg(MP.err):'ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ รอสักครู่แล้วกด P ใหม่');
   const u=MP.auth.currentUser;
   liveTick();const raw=await fetchNear();/* ข้อมูลเรียลไทม์จาก 9 ช่องรอบตัว รวมคนเดียวกันแล้ว */
   const L=raw.filter(v=>v.id!==u.uid&&Math.abs(v.x-S.x)<=39&&Math.abs(v.y-S.y)<=39&&!(window.__MW&&window.__MW.occ&&!(window.__MW.occ(v.x,v.y,1)>0)));/* รอบ 216 */
   if(!L.length)return say('ไม่มีใคร');
   const zid=(x,y)=>{const z=zoneAt(x,y);return z?z.id:''},me=zid(S.x,S.y),same=L.filter(v=>zid(v.x,v.y)===me).sort((a,b)=>dist(S,a)-dist(S,b)),other=L.filter(v=>zid(v.x,v.y)!==me);
   const who=v=>(v.npc?v.n:(()=>{try{return HOOK.ttlN&&!(window.__MW&&window.__MW.hwAt&&window.__MW.hwAt(v.x,v.y))?HOOK.ttlN(v.id,v.n):v.n}catch(e){return v.n}})())/* รอบ 207: คนที่อยู่ในร่างคนธรรมดาของโลกมนุษย์ไม่มีฉายาของโลกผู้ฝึกตน *//* รอบ 159: ฉายาที่เติมขึ้นก่อนชื่อ */+(v.npc?' '+(v.rk==='e'?'ผู้อาวุโส':'ศิษย์')+' สำนัก'+v.sn+' ของเจ้าสำนัก '+v.ow:'');/* ผู้ติดตามสำนักส่วนตัว บอกตำแหน่ง สำนัก และเจ้าสำนัก */
   same.slice(0,5).forEach(v=>say(who(v)+' '+rel(v.x-S.x,v.y-S.y)));
   other.slice(0,3).forEach(v=>say(who(v)+(v.np?' ออนไลน์อยู่ ยังไม่ทราบตำแหน่ง':' อยู่ที่ '+zn(v.x,v.y))));
   if(other.length>3)say('ยังมีคนในแมพอื่นอีก '+(other.length-3)+' คน');
  }catch(e){
   if(isPerm(e)){MP.failed=true;MP.err=e}
   devErr('MP1 radar',e);
   say(errMsg(e));
  }
 };

  /* ตัวตรวจเบื้องหลัง CHK ของเรดาร์ผู้เล่น (ทำงานผ่าน bgRound ทุก 4 วินาที) */
 {let visAt=Date.now();try{document.addEventListener('visibilitychange',()=>{if(!document.hidden)visAt=Date.now()})}catch(e){}
  CHK.push(()=>{const o=[];
   if(!online()||window.__MP_OFF)return o;
   if(!Number.isFinite(S.x)||!Number.isFinite(S.y))o.push('ออนไลน์: ตำแหน่งผู้เล่นไม่ใช่ตัวเลข');
   if(MP.failed)o.push('ออนไลน์: เรดาร์หยุดทำงาน '+(isPerm(MP.err)?'Realtime Database ไม่อนุญาต ต้องตรวจกฎ':'เกิดข้อผิดพลาด'));
   else if(!document.hidden&&Date.now()-visAt>30000&&performance.now()>90000){
    if(!MP.ready)o.push('ออนไลน์: เรดาร์ยังเชื่อมต่อไม่สำเร็จ');
    else if(MP.yieldT&&!window.__DUP&&Date.now()-MP.yieldT>180000&&!(MP.scanT&&Date.now()-MP.scanT<60000))o.push('ออนไลน์: หยุดแสดงตำแหน่งเกิน 3 นาทีโดยไม่มีการตรวจหาสำเนาของตัวเอง');
    else if(!window.__DUP&&!MP.yieldT){if(Date.now()-MP.lastW>PUSH_IDLE*4&&!(MP.myT&&srvNow()-MP.myT<PUSH_IDLE*4))o.push('ออนไลน์: เรดาร์ไม่ส่งตำแหน่งเกิน 1 นาที')/* รอบ 198: lastW=0 คือขอให้ส่งทันที ไม่ใช่หยุดส่ง ดูเวลาที่ส่งครั้งล่าสุด (myT) ด้วย กันฟ้องผิด */;if(Date.now()-LV.okT>15000)o.push('ออนไลน์: ไม่ได้ฟังตำแหน่งคนรอบตัวแบบเรียลไทม์')}
   }
   if(MP.rcell&&!/^-?\d+_-?\d+$/.test(MP.rcell))o.push('ออนไลน์: ชื่อช่องเรดาร์ผิดรูปแบบ');
   if(MP.rcell&&MP.lx!=null&&!MP.busy&&MP.rcell!==cellOf(MP.lx,MP.ly))o.push('ออนไลน์: ช่องเรดาร์ไม่ตรงกับตำแหน่งที่ส่งล่าสุด');/* รอบ 197: ตอนกำลังส่งตำแหน่ง (MP.busy) ตัวส่งจดช่องเรดาร์ใหม่ก่อนรอเซิร์ฟเวอร์ตอบ แล้วจึงจดตำแหน่งที่ส่งล่าสุด ช่วงรอนั้นสองค่านี้ไม่ตรงกันตามปกติ เดิมตัวตรวจฟ้องผิดเป็นครั้งคราวตอนข้ามช่องเรดาร์ (ขึ้น error ในคอนโซล และผู้พัฒนาได้ยินคำเตือน) ตอนนี้ไม่ตรวจช่วงที่กำลังส่ง ส่งเสร็จแล้วยังไม่ตรงกันก็ยังฟ้องเหมือนเดิม */
   if(typeof MP.off==='number'&&Math.abs(MP.off)>86400000)o.push('ออนไลน์: นาฬิกาเครื่องต่างจากเซิร์ฟเวอร์เกิน 1 วัน');
   {const u=MP.auth&&MP.auth.currentUser;if(u&&MP.rcell&&Date.now()-MP.dupSeen>60000&&Object.keys(LV.data).some(c=>c!==MP.rcell&&LV.data[c][u.uid]&&!ownLeaving(c,LV.data[c][u.uid])))o.push('ออนไลน์: ตำแหน่งของเจ้าค้างซ้อนอยู่ในช่องอื่น')}
   if(window.__DUP&&LV.k)o.push('ออนไลน์: แท็บที่ถูกแทนที่ยังฟังตำแหน่งอยู่');
   if(window.__QUOTA_FULL&&Date.now()-window.__QUOTA_FULL<1800000)o.push('ออนไลน์: โควตา Firestore เต็ม เซฟขึ้นเซิร์ฟเวอร์พักอยู่');
   return o});
 }
/* ===== PATCH 28: รายชื่อคนออนไลน์ (Shift+F1) และข้อความส่วนตัว =====
    แสดงเฉพาะชื่อ ระดับขั้น ฉายา (ถ้ามี) และที่อยู่ อ่านจาก presence (Realtime Database) ครั้งเดียวแล้วเก็บไว้ 10 วินาที
    ข้อความส่วนตัวเขียนลง Realtime Database ที่ pm/{ผู้รับ}/{ผู้ส่ง} ผู้รับฟังเฉพาะกล่องของตัวเอง และลบข้อความทิ้งหลังอ่านแล้ว */
 const isPermX=isPerm;
 const PERM_PM='Realtime Database ยังไม่อนุญาตข้อความส่วนตัว ต้องเพิ่มกฎ pm ในหน้า Realtime Database > Rules ของ Firebase ก่อน';
 const PM={unsubs:[],failed:false,busy:false,lastSend:0,seen:{},on:false,from:new Map()};/* รอบ 263 (ผู้บงการอนุญาตแก้ไฟล์นี้เรื่องตอบกลับข้อความส่วนตัว 21 ธ.ค. 2569 22:54): from จำรหัสผู้ส่งจริงของข้อความส่วนตัวที่เข้ามา บรรทัดในประวัติแชทต่อ id กับชื่อ ไม่เกิน 100 บรรทัด อ่านผ่าน HOOK.pm28.who ให้ปุ่ม Delete ตอบกลับถึงคนส่งจริง ไม่เดาจากชื่อ */
 const pushPriv=(line,id,n)=>{S.chat[4].push(line);S.chat[0].push(line);if(S.chat[4].length>100)S.chat[4].shift();if(S.chat[0].length>100)S.chat[0].shift();if(id){try{PM.from.delete(line);PM.from.set(line,{id:String(id),n:String(n||'')});while(PM.from.size>100)PM.from.delete(PM.from.keys().next().value)}catch(e){}}};
 const lvTxt=v=>v.lv==null?'ไม่ทราบระดับ':realmName(Math.max(0,Math.min(R.length-1,v.lv)));
 /* รอบ 271 (B271-03 ผู้บงการอนุญาตแก้ไฟล์นี้และ firebase.rules เรื่องช่องเก็บข้อความส่วนตัว 24 ธ.ค. 2569 02:18): เดิมหนึ่งคู่มีช่องเดียว pm/{ผู้รับ}/{ผู้ส่ง} ข้อความถัดไปทับข้อความที่ยังไม่อ่าน
    ตอนนี้ข้อความคุยใช้ช่องหมุนเวียน 50 ช่อง pm/{ผู้รับ}/{ผู้ส่ง}_00 ถึง _49 เลขช่องจำในเซฟ S.pmSl ช่องเดิมเหลือไว้ให้ระบบส่งของและคำสั่งสำนัก เซิร์ฟเวอร์ที่ยังใช้กฎเก่าปฏิเสธช่องใหม่ จะถอยไปช่องเดิมเอง */
 const pmFrom=k=>String(k).replace(/_[0-4][0-9]$/,'');
 const pmPut=async(toId,v)=>{const rd=MP.rt,u=MP.auth.currentUser.uid,b='pm/'+toId+'/'+u;let k=Number.isInteger(S.pmSl)&&S.pmSl>=0&&S.pmSl<50?S.pmSl:0;S.pmSl=(k+1)%50;
  try{await rd.set(rd.ref(MP.rdb,b+'_'+String(k).padStart(2,'0')),v);PM.slot=1}catch(e){if(!isPerm(e))throw e;await rd.set(rd.ref(MP.rdb,b),v);PM.slot=0}};
 const sendPM=async(to,text)=>{
  text=String(text||'').trim().slice(0,1000);if(!text)return say('ยกเลิก');
  if(PM.failed)return say(DEVM(PERM_PM),1);
  try{
   if(!(await init()))return say('ส่งไม่สำเร็จ ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ',1);
   if(!MP.auth.currentUser)return;
   for(const p of chatSplit(text,120))await pmPut(to.id,{n:String(S.pname||'ผู้ฝึกตน').slice(0,20),m:p,t:MP.rt.serverTimestamp()});/* ส่งครบทุกท่อนก่อนจึงบอกว่าส่งแล้ว ครั้งเดียว */
   PM.lastSend=Date.now();PM.ok=1;sendBlip();pushPriv('[ส่วนตัว] ถึง '+to.n+': '+text);say('ส่งข้อความส่วนตัวถึง '+to.n+' แล้ว',1);
  }catch(e){
   if(isPerm(e)&&PM.ok){say('ข้อความส่วนตัวไม่ถูกส่ง ลองส่งใหม่',1)}else if(isPerm(e)){PM.failed=true;say(DEVM(PERM_PM),1)}else say('ส่งข้อความส่วนตัวไม่สำเร็จ ลองใหม่ภายหลัง',1);
   devErr('MP pm send',e);
  }};
 const detachPM=()=>{try{PM.unsubs.forEach(f=>f())}catch(e){}PM.unsubs=[];PM.on=false};
  CHK.push(()=>{const o=[];if(S.pmSl!==undefined&&!(Number.isInteger(S.pmSl)&&S.pmSl>=0&&S.pmSl<50)){S.pmSl=0;o.push('ข้อความส่วนตัว: เลขช่องผิด ตั้งใหม่แล้ว')}if(!online()||window.__MP_OFF)return o;
   if(PM.unsubs.length>2)o.push('ออนไลน์: ตัวฟังข้อความส่วนตัวซ้อนกัน '+PM.unsubs.length);
   if(PM.on!==(PM.unsubs.length>0))o.push('ออนไลน์: สถานะข้อความส่วนตัวไม่ตรงตัวฟัง');
   if(PM.failed)o.push('ออนไลน์: ข้อความส่วนตัวหยุดทำงาน');
   if(!Array.isArray(S.chat)||S.chat.length<CATS.length)o.push('ออนไลน์: โครงแชทใน S ผิด');
   return o});
 const attachPM=async()=>{
  if(PM.on||PM.busy||PM.failed||window.__MP_OFF)return;
  PM.busy=true;
  try{
   if(!(await init()))return;
   if(PM.on||document.hidden)return;
   const rd=MP.rt,u=MP.auth.currentUser;if(!u)return;
   const r=rd.ref(MP.rdb,'pm/'+u.uid);
   /* รอบ 271: ข้อความค้างหลายช่องมาพร้อมกัน เก็บ 60 มิลลิวินาทีแล้วเรียงตามเวลาที่ส่ง */
   let buf=[],bt=0;const h=snap=>{const v=snap.val();if(!v||typeof v.m!=='string'||!v.m||typeof v.t!=='number')return;buf.push([snap.key,v]);
    if(!bt)bt=setTimeout(()=>{const L=buf;buf=[];bt=0;L.sort((a,b)=>a[1].t-b[1].t);L.forEach(x=>{try{h1(x[0],x[1])}catch(e){devErr('MP pm recv',e)}})},60)};
   const h1=(key,v)=>{
    const id=pmFrom(key);
    rd.remove(rd.ref(MP.rdb,'pm/'+u.uid+'/'+key)).catch(()=>{});
    if((PM.seen[key]||0)>=v.t)return;PM.seen[key]=v.t;
    try{const xf=window.__XF&&window.__XF.pm;if(xf&&xf(id,v))return}catch(e){bugLog('ส่งของ',(e&&e.message)||String(e))}/* ข้อความระบบส่งของ/ขอเก็บของ ไม่แสดงเป็นแชท (รอบที่ 18: เดิมเรียก XFpm ตรงๆ แต่ XFpm อยู่ในบล็อกแชทแมพ เรียกจากตรงนี้ไม่ถึง ผู้รับจึงไม่เคยได้ของ ตอนนี้เรียกผ่าน window.__XF) */
    if(v.m.charAt(0)==='⁣'&&v.m.charAt(1)==='X')return;/* ข้อความระบบที่ยังจัดการไม่ได้ ไม่อ่านออกเป็นแชท */
    const jm=window.__VMIN?window.__VMIN('p',id,v.n,chatJoin('p',String(v.n||''),v.m),v.t):chatJoin('p',String(v.n||''),v.m);if(jm==null)return;/* รอบ 174: ข้อความเสียง */const age=Math.max(0,srvNow()-v.t),pn=String(v.n||'ผู้ฝึกตน').slice(0,20),base='[ส่วนตัว] '+pn+': '+jm.slice(0,2000);
    if(age>600000){pushPriv(base+' ('+agoTxt(age)+')',id,pn);say('มีข้อความส่วนตัวเก่าจาก '+pn+' ส่งมาตอนเจ้าไม่อยู่ อ่านย้อนหลังได้ในหมวดส่วนตัว');return}/* เก่าเกิน 10 นาที: เก็บเข้าประวัติ ไม่อ่านเต็มข้อความ */
    const line=age>CHAT_FRESH?base+' ('+agoTxt(age)+')':base;/* ข้อความส่วนตัวที่ส่งมาตอนยังไม่ได้ฟัง อ่านพร้อมบอกว่าส่งเมื่อกี่นาทีที่แล้ว */
    pushPriv(line,id,pn);alertIn('pm',line,age)};
   const er=e=>{detachPM();if(isPerm(e)){PM.failed=true;say(DEVM(PERM_PM),1)}devErr('MP pm listen',e);};
   PM.unsubs=[rd.onChildAdded(r,h,er),rd.onChildChanged(r,h,er)];PM.on=true;
  }catch(e){detachPM();devErr('MP pm attach',e);}
  finally{PM.busy=false}
 };
 setInterval(()=>{try{
  if(window.__MP_OFF||!online())return;
  if(document.hidden){detachPM();return}
  if(!PM.failed&&!PM.on&&!PM.busy)attachPM()
 }catch(e){}},3000);
 const playerMenu=(v,back)=>{
  const zid=(x,y)=>{const z=zoneAt(x,y);return z?z.id:''};
  const same=zid(v.x,v.y)===zid(S.x,S.y);
  const fr9=(()=>{try{const F=window.__FR196;return F&&typeof F.item==='function'?F.item(v):null}catch(e){return null}})();/* รอบ 196 */
  menu(v.n,[{t:'ส่งข้อความส่วนตัวหา '+v.n,a:'pm'},{t:'ดูข้อมูลผู้ฝึกตน '+v.n+' ค่าพลัง อุปกรณ์ และฉายา',a:'card'},...(fr9?[{t:fr9,a:'fr'}]:[]),{t:v.n+' '+lvTxt(v)+(v.ch?' '+v.ch:'')+(v.np?' ออนไลน์อยู่ ยังไม่ทราบตำแหน่ง':' อยู่ที่ '+zn(v.x,v.y))+(same?' '+rel(v.x-S.x,v.y-S.y):'')+' ตำแหน่งล่าสุดที่ส่งขึ้นเซิร์ฟเวอร์'},{t:'กลับไปรายชื่อ',a:'back'}],{ent:x=>{
   if(x.a==='back')return back();
   if(x.a==='fr'){try{const r=window.__FR196.act(v);if(r&&r.t)x.t=r.t}catch(e){say('ทำรายการสหายไม่สำเร็จ',1)}return}/* รอบ 196 */
   if(x.a==='card'){mode='play';return HOOK.tg9?HOOK.tg9.info(v):say('ยังดูข้อมูลไม่ได้')}/* รอบ 159 */
   if(x.a==='pm'){ask('พิมพ์ข้อความส่วนตัวถึง '+v.n,txt=>{mode='play';sendPM(v,txt)});return}
   say(x.t,1)}})};
 HOOK.pm28={put:(id,v)=>pmPut(id,v),send:(to,t)=>sendPM(to,t),fetch:m=>fetchOnline(m),who:s=>{const r=PM.from.get(String(s));return r?{id:r.id,n:r.n}:null}};/* รอบ 196: ให้รายชื่อสหายส่งข้อความส่วนตัวและดูตำแหน่งผ่านของเดิม */
 A.whoOn=async function(){
  if(window.__MP_OFF||!online())return say('ตอนนี้ออฟไลน์ มีเจ้าอยู่คนเดียว');
  try{
   if(MP.failed)return say(errMsg(MP.err));
   if(!(await init()))return say(MP.failed?errMsg(MP.err):'ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ รอสักครู่แล้วลองใหม่');
   const u=MP.auth.currentUser;
   const others=(await fetchOnline()).filter(v=>v.id!==u.uid).sort((a,b)=>a.n.localeCompare(b.n,'th'));
   const zid=(x,y)=>{const z=zoneAt(x,y);return z?z.id:''},me=zid(S.x,S.y);
   const show=()=>{
    const it=[{t:String(S.pname||'ผู้ฝึกตน')+' '+realmName(S.step)+((window.__CS100&&window.__CS100.tt&&window.__CS100.tt())?' '+window.__CS100.tt():S.title?' ฉายา'+S.title:'')+' อยู่ที่ '+zn(S.x,S.y)+' (ตัวเจ้าเอง)'+(typeof window.__PRSSELF==='function'?window.__PRSSELF():''),me:1}].concat(others.map(v=>({t:v.n+' '+lvTxt(v)+(v.ch?' '+v.ch:'')+(v.np?' ออนไลน์อยู่ ยังไม่ทราบตำแหน่ง':(()=>{const w=whereOf(v,others);return ' อยู่ที่ '+w.t+(w.same?' '+rel(v.x-S.x,v.y-S.y):'')})()),v})));
    menu('ออนไลน์ '+it.length+' คน เลื่อนดูชื่อ ระดับ และที่อยู่ กด Enter ที่ชื่อเพื่อส่งข้อความส่วนตัว',it,{ent:x=>{if(x.me)return say('นี่คือตัวเจ้าเอง');playerMenu(x.v,show)}})};
   show();
  }catch(e){
   if(isPermX(e)){MP.failed=true;MP.err=e}
   devErr('MP whoOn',e);
   say(errMsg(e));
  }};
 A.onCount=async function(){
  if(window.__MP_OFF||!online())return say('ตอนนี้ออฟไลน์ มีเจ้าอยู่คนเดียว');
  try{
   if(MP.failed)return say(errMsg(MP.err));
   if(!(await init()))return say(MP.failed?errMsg(MP.err):'ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ รอสักครู่แล้วกด K ใหม่');
   const u=MP.auth.currentUser;
   const others=(await fetchOnline(3000)).filter(v=>v.id!==u.uid);
   const zid=(x,y)=>{const z=zoneAt(x,y);return z?z.id:''},me=zid(S.x,S.y);
   const same=others.filter(v=>!v.np&&whereOf(v,others).same).length;
   say('ตอนนี้มีผู้เล่นออนไลน์ '+(others.length+1)+' คน รวมเจ้า'+(others.length?' อยู่แมพเดียวกับเจ้า '+same+' คน':' ตอนนี้มีเจ้าอยู่คนเดียว'));
  }catch(e){
   if(isPerm(e)){MP.failed=true;MP.err=e}
   devErr('MP onCount',e);
   say(errMsg(e));
  }};
 KEYS['k']='onCount';
 KEYS['S+F1']='whoOn';
 {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='ออนไลน์';b.setAttribute('aria-label','ปุ่ม ใครออนไลน์');b.onclick=()=>{if(mode==='input')return;handle({code:'F1',shiftKey:true});render()};$('pad').appendChild(b)}
 try{TIPS.push('กด Shift F1 ดูรายชื่อคนที่ออนไลน์ เลือกชื่อแล้วส่งข้อความส่วนตัวหาได้','กด K เช็กว่าตอนนี้มีผู้เล่นออนไลน์กี่คน และอยู่แมพเดียวกับเจ้ากี่คน')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-28',c:[C_SYS],h:'รายชื่อคนออนไลน์ (Shift F1) ข้อความส่วนตัว และเอาปุ่ม K ออก',t:'กด Shift F1 ดูว่าใครออนไลน์ ระดับอะไร อยู่ตรงไหน และส่งข้อความส่วนตัวหาได้ เอาปุ่ม K ออก เพราะคุยกับร้านด้วย F ซื้อและสร้างของได้เลย',x:[
   'กด Shift F1 เปิดรายชื่อคนที่ออนไลน์ เลื่อนด้วยลูกศร แต่ละบรรทัดบอกชื่อ ระดับขั้น ฉายา (ถ้ามี) และที่อยู่ ถ้าอยู่แมพเดียวกันจะบอกทิศทางด้วย บนมือถือใช้ปุ่มใครออนไลน์ในเมนูหลัก',
   'กด Enter ที่ชื่อ แล้วเลือกส่งข้อความส่วนตัว พิมพ์แล้วกด Enter ได้ครั้งละไม่เกิน 120 ตัวอักษร ส่งได้ตลอดไม่จำกัด ผู้รับได้ยินทันทีในหมวดส่วนตัว',
   'ตำแหน่งของคนอื่นอัพเดตเป็นระยะทุกไม่กี่วินาทีถึงไม่กี่นาที จึงอาจเก่ากว่าตำแหน่งจริงได้เล็กน้อย',
   'เอาปุ่ม K ออกแล้ว เดินไปที่ร้านแล้วกด Enter คุย จะมีรายการสร้างของอยู่บรรทัดแรกในร้านตีเหล็ก ร้านโอสถ และร้านช่างหนัง',
   'ข้อความเรดาร์และรายชื่อ บอกแค่ชื่อและที่อยู่ ไม่มีคำนำหน้าชื่ออีกต่อไป']})}catch(e){}

 /* ===== PATCH 29: แจ้งเตือนข้อความแชท (เสียงดัง + ข้อความเด้ง) และระบบแจกของโดยผู้ดูแลเกม =====
    ข้อความเข้า (แชทโลก แชทแมพ ข้อความส่วนตัว) และของขวัญ จะมีเสียงเตือนชัด กล่องข้อความเด้งบนหน้าจอ และอ่านทันที
    ของขวัญ: gift/{uid}/{id} รายบุคคล (ผู้รับลบเองหลังรับ)  giftall/{id} ทั้งเกม (ผู้เล่นแต่ละคนจำเวลาที่รับล่าสุดไว้ในเซฟ)
    การส่งต้องมี gm/{uid}=true ใน Realtime Database (ตั้งในหน้า Console เท่านั้น) */
 const sendBlip=()=>chSend(4);/* รอบ 95: ส่งข้อความส่วนตัว ใช้เสียงของช่องส่วนตัว */
 try{const AU=window.__AUDIO;if(AU&&AU.ROLE){const RO=AU.ROLE;RO.chat.vol=1;RO.chat.cap=2.5;if(RO.chatin)RO.chatin.cap=2.5;/* รอบ 222 ส่วนที่ 9: ความดังแชทโลกเข้าอยู่ในตาราง ROLE (0.7 ผู้บงการสั่งให้เบาลงนิดหนึ่ง) */if(RO.rare)RO.rare.vol=1}}catch(e){}/* หน้าที่เสียง chatin อยู่ในตารางหลักแล้ว ผูกเสียงจริงในส่วน KN */
 const TOAST=(()=>{const st=document.createElement('style');st.textContent='#toast{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:60;padding:12px;border-radius:8px;border:2px solid var(--fg);background:var(--bg);color:var(--fg);font-size:17px;font-weight:bold;box-shadow:0 2px 10px rgba(0,0,0,.4)}#toast[hidden]{display:none}';document.head.appendChild(st);const d=document.createElement('div');d.id='toast';d.hidden=true;document.body.appendChild(d);return d})();
 let toastT=null;
 window.__CHATIN108=(k,line,quiet)=>{try{const ix=k==='npc'?3:k==='world'?1:2;if(!Array.isArray(S.chat[ix]))S.chat[ix]=[];S.chat[ix].push(line);S.chat[0].push(line);trimC();if(S.chat[3]&&S.chat[3].length>100)S.chat[3].splice(0,S.chat[3].length-100);if(!quiet)alertIn(k==='npc'?'npc':k==='world'?'world':'map',line,0)}catch(e){}};/* รอบ 108: ข้อความตอบของผู้คน ขึ้นช่องแชทเหมือนแชทจริง */
  const alertIn=(kind,line,age)=>{
  if((kind==='world'||kind==='map')&&age>CHAT_FRESH+500)MQ.replayBad++;/* ตัวนับกันถอยหลัง: แชทที่เก่าเกินกำหนดต้องไม่ถึงตรงนี้ */
  try{TOAST.textContent=line;TOAST.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{TOAST.hidden=true},kind==='gift'?9000:7000)}catch(e){}
  try{const d=document.createElement('div');d.textContent=line;const L=$('log');Node.prototype.appendChild.call(L,d);while(L.children.length>60)L.removeChild(L.firstChild);L.scrollTop=L.scrollHeight}catch(e){}
  try{const Rg=window.__SR&&window.__SR.RA;if(Rg){while(Rg.firstChild)Rg.removeChild(Rg.firstChild);const d=document.createElement('div');d.textContent=line;Rg.appendChild(d)}}catch(e){}
  if(kind!=='sv')try{window.__AUDIO&&window.__AUDIO.play(kind==='gift'?'rare':kind==='map'?'chatinm':kind==='pm'?'chatinp':'chatin',1)}catch(e){}/* sv = ประกาศจากผู้พัฒนา มีเสียงของตัวเอง */
 };
 const GMAX179=1e15;/* รอบ 179: เพดานเดียวที่เหลือคือขีดจำกัดตัวเลขที่คอมพิวเตอร์นับได้แม่นยำ (หนึ่งพันล้านล้าน) กันตัวเลขเพี้ยน */
 const GIFT_CUR=[['c','เหรียญทอง'],['l','หินวิญญาณต่ำ'],['m','หินวิญญาณกลาง'],['h','หินวิญญาณสูง'],['x','หินวิญญาณสุดยอด']];
 const GF={on:false,busy:false,failed:false,fT:0,unsubs:[]};
 const claimGift=(gid,v)=>{
  if(!v||typeof v!=='object')return false;
  S.giftSeen=S.giftSeen||{};if(S.giftSeen[gid])return false;
  S.giftSeen[gid]=1;{const ks=Object.keys(S.giftSeen);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete S.giftSeen[k])}
  const parts=[];
  const GQ=v.adm===1?9999:GMAX179,GC=v.adm===1?1e9:GMAX179;/* รอบ 179 (ผู้บงการสั่ง แจกได้ไม่จำกัด): ของจากผู้พัฒนาไม่จำกัดจำนวน (กฎฐานข้อมูลให้เฉพาะผู้พัฒนาเขียนของขวัญที่ไม่มี adm) ของจากผู้ดูแลรองยังจำกัดเหมือนเดิม */
  Object.keys(v.it||{}).forEach(id=>{const q=Math.floor(+v.it[id]);if(I[id]&&q>0&&q<=GQ){add(id,q);parts.push(I[id].n+' '+fmt9(q)+' ชิ้น')}});
  const cv=k=>{const n=Math.floor(+v[k]);return n>0&&n<=(k==='l'?Math.min(GC,GMAX179/100):GC)?n:0};
  const c=cv('c'),l=cv('l'),m=cv('m'),h=cv('h'),x=cv('x');
  if(c){S.coin+=c;parts.push('เหรียญทอง '+fmt9(c))}
  if(l){S.gold+=l*100;parts.push('หินวิญญาณต่ำ '+fmt9(l)+' ก้อน')}
  if(m){S.sm+=m;parts.push('หินวิญญาณกลาง '+fmt9(m)+' ก้อน')}
  if(h){S.sh+=h;parts.push('หินวิญญาณสูง '+fmt9(h)+' ก้อน')}
  if(x){S.sx+=x;parts.push('หินวิญญาณสุดยอด '+fmt9(x)+' ก้อน')}
  /* รอบที่ 73: ผู้พัฒนาแจกสัตว์อสูรทุกชนิดทุกระดับ และตั้งขั้นพลัง ระดับหลอม จารึก หลอมกาย หลอมจิต วิชา (ตั้งได้แค่สูงขึ้น ไม่ลดค่าเดิม) ใช้แทนการกู้เซฟได้ */
  try{const P=PETAPI9;if(Array.isArray(v.pets)&&P){if(!Array.isArray(S.pets))S.pets=[];if(!Array.isArray(S.pen))S.pen=[];let pn=0;
   v.pets.slice(0,20).forEach(q=>{const k=String((q&&q.k)||'');if(!P.ok(k))return;const rm=Math.max(0,Math.min(R.length-1,Math.floor(+q.rm||0))),st=Math.max(0,Math.min(20,Math.floor(+q.st||0)));
    const nm=String((q&&q.n)||(MD[k]&&MD[k].n)||k).replace(/ \(บอส\)$/,'').replace(/[<>]/g,'').trim().slice(0,40)||k;
    const pe={id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+(pn++),k,n:nm,rm,xp:0,st,dt:0,v:2,hp:1};try{pe.hp=P.mhp(pe)}catch(e){}
    const inRing=S.pets.length<(P.cap?P.cap():3);(inRing?S.pets:S.pen).push(pe);parts.push('สัตว์อสูร '+nm+' '+realmName(rm)+(st?' ความแข็งแกร่ง +'+st:'')+(inRing?'':' (แหวนเต็ม อยู่ในคอกที่บ้าน)'))});try{P.pets()}catch(e){}}}catch(e){}
  try{const st=Math.floor(+v.step);if(v.step!=null&&Number.isFinite(st)&&st>=0&&st<R.length&&st>Math.floor(+S.step||0)){S.step=st;parts.push('ขั้นพลัง '+realmName(st));try{S.hp=mhp();S.qi=mqi()}catch(e){}}}catch(e){}
  const own73=id=>(Array.isArray(S.inv)&&S.inv.some(a=>a&&a.id===id&&a.q>0))||S.wpn===id||S.arm===id||(S.acc&&typeof S.acc==='object'&&Object.keys(S.acc).some(k=>S.acc[k]===id))||(S.hm&&Array.isArray(S.hm.box)&&S.hm.box.some(b=>b&&b.id===id));
  const giveIf73=id=>{if(own73(id))return '';try{add(id,1);return ' พร้อมของ 1 ชิ้น'}catch(e){return ''}};/* ระดับหลอมและจารึกใช้ได้เฉพาะของที่มีอยู่ (ไม่มีของ ตัวเฝ้าจะลบจารึกทิ้ง) ผู้รับไม่มีของชิ้นนั้น ให้ของ 1 ชิ้นด้วย */
  try{if(v.enh&&typeof v.enh==='object'){if(!S.enh||typeof S.enh!=='object')S.enh={};Object.keys(v.enh).slice(0,40).forEach(id=>{if(!I[id])return;const n=Math.max(0,Math.min(ecap(id),Math.floor(+v.enh[id]||0)));if(n>Math.floor(+S.enh[id]||0)){S.enh[id]=n;parts.push('ระดับหลอม '+I[id].n+' +'+n+giveIf73(id))}})}}catch(e){}
  try{if(v.ins&&typeof v.ins==='object'){if(!S.ins||typeof S.ins!=='object')S.ins={};Object.keys(v.ins).slice(0,40).forEach(id=>{if(!I[id])return;const n=Math.max(0,Math.min(5+etier(id),Math.floor(+v.ins[id]||0)));if(n>Math.floor(+S.ins[id]||0)){S.ins[id]=n;parts.push('จารึก '+I[id].n+' ขั้น '+n+giveIf73(id))}})}}catch(e){}
  try{if(v.pg&&typeof v.pg==='object'){if(!S.pg||typeof S.pg!=='object')S.pg={};[['body','หลอมกาย'],['mind','หลอมจิต']].forEach(([k,nm])=>{const n=Math.max(0,Math.min(15,Math.floor(+v.pg[k]||0)));if(n>Math.floor(+S.pg[k]||0)){S.pg[k]=n;parts.push(nm+' ชั้น '+n)}})}}catch(e){}
  try{if(Array.isArray(v.sk)){if(!Array.isArray(S.known))S.known=[];v.sk.slice(0,60).forEach(id=>{if(typeof id==='string'&&SK[id]&&!S.known.includes(id)){S.known.push(id);parts.push('วิชา '+SK[id].n)}})}}catch(e){}
  if(!parts.length)return false;
  const line='ได้รับของขวัญจาก'+String(v.f||'ผู้ดูแลเกม').slice(0,30)+': '+parts.join(', ')+(v.msg?' ข้อความ: '+String(v.msg).slice(0,100):'');
  histPush(line);
  alertIn('gift',line);try{save()}catch(e){}return true};
 const detachG=()=>{try{GF.unsubs.forEach(f=>f())}catch(e){}GF.unsubs=[];GF.on=false};
  CHK.push(()=>{const o=[];if(!online()||window.__MP_OFF)return o;
   if(GF.unsubs.length>2)o.push('ออนไลน์: ตัวฟังของขวัญซ้อนกัน '+GF.unsubs.length);
   if(GF.on!==(GF.unsubs.length>0))o.push('ออนไลน์: สถานะของขวัญไม่ตรงตัวฟัง');
   if(GF.failed)o.push('ออนไลน์: ระบบของขวัญหยุดทำงาน');
   return o});
 const attachG=async()=>{
  if(GF.on||GF.busy||GF.failed||window.__MP_OFF)return;
  GF.busy=true;
  try{
   if(!(await init()))return;
   if(GF.on||document.hidden)return;
   const rd=MP.rt,u=MP.auth.currentUser;if(!u)return;
   if(typeof S.giftAllT!=='number')S.giftAllT=srvNow();
   const h1=snap=>{claimGift('i_'+snap.key,snap.val());rd.remove(rd.ref(MP.rdb,'gift/'+u.uid+'/'+snap.key)).catch(()=>{})};
   const q2=rd.query(rd.ref(MP.rdb,'giftall'),rd.orderByChild('t'),rd.startAt(S.giftAllT+1));
   const h2=snap=>{const v=snap.val();if(!v||typeof v.t!=='number'||v.t<=S.giftAllT)return;S.giftAllT=Math.max(S.giftAllT,v.t);if(v.an===1){try{window.__AN71&&window.__AN71.put(snap.key,v)}catch(e){}return}if(v.snd===1){try{if(v.by!==u.uid&&window.__SND75)window.__SND75.recv(v)}catch(e){}return}/* รอบที่ 75: เสียงที่ผู้พัฒนาเปิดให้ทั้งเกมฟัง *//* รอบที่ 71: ประกาศจากผู้พัฒนา ไม่ใช่ของขวัญ */if(v.ev===1||v.evdel){try{window.__EVT&&window.__EVT.put&&window.__EVT.put(snap.key,v)}catch(e){}return}/* รอบที่ 68: กิจกรรมตั้งเวลา ไม่ใช่ของขวัญ */if(v.rs===1){try{const U=window.__UPD;let last=0;try{last=+sessionStorage.getItem('ipo_upd')||0}catch(e){}const same=U&&U.my&&+v.b&&U.my>=+v.b&&Date.now()-last<600000;if(srvNow()-v.t<120000&&U&&U.go&&!same)U.go(1)}catch(e){}return}if(v.by===u.uid)return;claimGift('a_'+snap.key,v)};
   const er=e=>{detachG();if(isPerm(e))GF.failed=true;devErr('MP gift listen',e)};
   GF.unsubs=[rd.onChildAdded(rd.ref(MP.rdb,'gift/'+u.uid),h1,er),rd.onChildAdded(q2,h2,er)];GF.on=true;
  }catch(e){detachG();devErr('MP gift attach',e)}
  finally{GF.busy=false}
 };
 setInterval(()=>{try{
  if(window.__MP_OFF||!online())return;
  if(document.hidden){detachG();return}
  if(GF.failed){if(!GF.fT)GF.fT=Date.now();else if(Date.now()-GF.fT>300000){GF.failed=false;GF.fT=0}return}
  if(!GF.on&&!GF.busy)attachG()
 }catch(e){}},3000);
 /* เมนูแจกของ (เฉพาะแอดมิน เข้าจากเมนูผู้พัฒนา F8) */
 const draftNew=()=>({it:{},cur:{c:0,l:0,m:0,h:0,x:0},msg:'',pets:[],enh:{},ins:{},step:null,pg:{},sk:[]});
 const draftTxt=d=>{const p=Object.keys(d.it).map(id=>I[id].n+' x'+d.it[id]);GIFT_CUR.forEach(([k,n])=>{if(d.cur[k])p.push(n+' '+fmt9(d.cur[k]))});(d.pets||[]).forEach(q=>p.push('สัตว์อสูร '+q.n+' '+realmName(q.rm)+(q.st?' ความแข็งแกร่ง +'+q.st:'')));if(d.step!=null)p.push('ขั้นพลัง '+realmName(d.step));Object.keys(d.enh||{}).forEach(id=>p.push('ระดับหลอม '+I[id].n+' +'+d.enh[id]));Object.keys(d.ins||{}).forEach(id=>p.push('จารึก '+I[id].n+' ขั้น '+d.ins[id]));if(d.pg&&d.pg.body!=null)p.push('หลอมกาย ชั้น '+d.pg.body);if(d.pg&&d.pg.mind!=null)p.push('หลอมจิต ชั้น '+d.pg.mind);(d.sk||[]).forEach(id=>p.push('วิชา '+SK[id].n));return p.length?p.join(', '):'ยังไม่มีของ'};
 const giftStart=()=>{
  if(!gmValid(true))return;
  menu('แจกของ เลือกผู้รับ',[{t:'ทั้งเกม ทุกคนรวมคนที่ออฟไลน์ (คนที่ออฟไลน์ได้ตอนเข้าเกมครั้งถัดไป)',a:'all'},{t:'รายบุคคล เลือกจากคนที่ออนไลน์ตอนนี้',a:'one'},{t:'รายบุคคล ค้นชื่อจากผู้เล่นทั้งหมด รวมคนที่ออฟไลน์ (ได้ตอนเข้าเกมครั้งถัดไป)',a:'q'}],{ent:x=>{
   if(x.a==='all')return giftCompose({all:1},draftNew());if(x.a==='q')return giftFind();
   giftPick()}})};
 const giftPick=async()=>{
  try{
   if(!(await init()))return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่',1);
   const u=MP.auth.currentUser,L=(await fetchOnline(0)).filter(v=>v.id!==u.uid).sort((a,b)=>a.n.localeCompare(b.n,'th'));
   if(!L.length)return say('[ผู้พัฒนา] ตอนนี้ไม่มีใครออนไลน์ ถ้าจะให้คนที่ออฟไลน์ ใช้แจกทั้งเกม',1);
   menu('เลือกผู้รับ',L.map(v=>({t:v.n+' '+lvTxt(v)+(v.np?' ออนไลน์อยู่ ยังไม่ทราบตำแหน่ง':' อยู่ที่ '+whereOf(v,L).t),v})).concat([{t:'ยกเลิก',cancel:1}]),{ent:x=>{if(x.cancel){mode='play';return say('ยกเลิก')}giftCompose({to:x.v},draftNew())}})
  }catch(e){devErr('gift pick',e);say(errMsg(e))}};
 const giftFind=()=>ask('พิมพ์ชื่อผู้เล่นหรือบางส่วนของชื่อ เว้นว่างคือดูทั้งหมด',async v=>{try{if(!(await init()))return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่',1);const rd=MP.rt,f=String(v||'').trim().toLowerCase();
   const o=(await rd.get(rd.ref(MP.rdb,'svidx'))).val()||{};const L=Object.keys(o).map(id=>({id,n:String((o[id]&&o[id].n)||'ไม่มีชื่อ'),st:Math.floor(+(o[id]&&o[id].st)||0),t:+(o[id]&&o[id].t)||0})).filter(x=>!f||x.n.toLowerCase().includes(f)).sort((a,b)=>b.t-a.t).slice(0,200);
   if(!L.length)return say(f?'[ผู้พัฒนา] ไม่พบผู้เล่นชื่อ '+v:'[ผู้พัฒนา] ยังไม่มีรายชื่อผู้เล่น (ผู้เล่นต้องเข้าเกมรุ่นนี้อย่างน้อยครั้งหนึ่ง)',1);
   menu('เลือกผู้รับ '+L.length+' คน',L.map(x=>({t:x.n+' '+realmName(x.st),x})).concat([{t:'ยกเลิก',cancel:1}]),{ent:y=>{if(y.cancel){mode='play';return say('ยกเลิก')}giftCompose({to:{id:y.x.id,n:y.x.n}},draftNew())}})}
  catch(e){devErr('gift find',e);say(isPerm(e)?'[ผู้พัฒนา] ฐานข้อมูลยังไม่อนุญาตให้อ่านรายชื่อ ต้องวางกฎ svidx ก่อน':errMsg(e),1)}});
 const giftPet=(tg,d)=>{const P=PETAPI9;if(!P)return say('ระบบสัตว์อสูรยังไม่พร้อม');const ks=Object.keys(MD).filter(k=>P.ok(k));
  menu('เลือกชนิดสัตว์อสูรที่จะแจก '+ks.length+' ชนิด',ks.map(k=>({t:String(MD[k].n).replace(/ \(บอส\)$/,''),k})),{ent:y=>{
   menu('ระดับขั้นของ'+MD[y.k].n.replace(/ \(บอส\)$/,''),R.map((_,i)=>({t:realmName(i),i})),{ent:z=>ask('ความแข็งแกร่ง 0 ถึง 20 (เว้นว่างคือ 0)',w=>{const st=w===''||w==null?0:Math.floor(+w);if(!(st>=0&&st<=20)){say('ยกเลิก ความแข็งแกร่งต้อง 0 ถึง 20');return giftCompose(tg,d)}
    if(d.pets.length>=20){say('ใส่สัตว์อสูรได้ไม่เกิน 20 ตัวต่อชุด');return giftCompose(tg,d)}d.pets.push({k:y.k,rm:z.i,st,n:MD[y.k].n.replace(/ \(บอส\)$/,'')});say('เพิ่มสัตว์อสูร '+MD[y.k].n.replace(/ \(บอส\)$/,'')+' '+realmName(z.i)+(st?' ความแข็งแกร่ง +'+st:''));giftCompose(tg,d)},{num:1})})}})};
 const giftLv=(tg,d,kind)=>gmCat22(ids=>{const L=ids.filter(id=>I[id]&&(I[id].u==='eq'||I[id].u==='arm'||I[id].u==='acc'||/^(eq|arm|acc|wpn)/.test(String(I[id].u||''))));const use=L.length?L:ids;
  menu('เลือกของที่จะตั้ง'+(kind==='enh'?'ระดับหลอม':'จารึก'),use.map(id=>({t:I[id].n+' ('+(kind==='enh'?'หลอมได้สูงสุด +'+ecap(id):'จารึกได้สูงสุดขั้น '+(5+etier(id)))+')',id})),{ent:y=>{const mx=kind==='enh'?ecap(y.id):5+etier(y.id);
   ask('ตั้ง'+(kind==='enh'?'ระดับหลอม':'จารึก')+'ของ '+I[y.id].n+' เป็นเท่าไร 1 ถึง '+mx+' (ได้แค่สูงขึ้น ไม่ลดของเดิม)',v=>{const n=Math.floor(+v);if(!(n>=1&&n<=mx)){say('ยกเลิก ต้อง 1 ถึง '+mx);return giftCompose(tg,d)}d[kind][y.id]=n;say('ตั้ง'+(kind==='enh'?'ระดับหลอม':'จารึก')+' '+I[y.id].n+' '+n);giftCompose(tg,d)},{num:1})}})});
 const giftStep=(tg,d)=>menu('ตั้งขั้นพลัง (ระดับการฝึก) ของผู้รับ ได้แค่สูงขึ้น ไม่ลดขั้นเดิม',R.map((_,i)=>({t:realmName(i),i})),{ent:y=>{d.step=y.i;say('ตั้งขั้นพลัง '+realmName(y.i));giftCompose(tg,d)}});
 const giftPg=(tg,d)=>menu('ตั้งหลอมกายหรือหลอมจิต',[{t:'หลอมกาย',k:'body'},{t:'หลอมจิต',k:'mind'}],{ent:y=>ask('ตั้ง'+y.t+'เป็นชั้นที่เท่าไร 1 ถึง 15 (ได้แค่สูงขึ้น ไม่ลดของเดิม)',v=>{const n=Math.floor(+v);if(!(n>=1&&n<=15)){say('ยกเลิก ต้อง 1 ถึง 15');return giftCompose(tg,d)}d.pg[y.k]=n;say('ตั้ง'+y.t+' ชั้น '+n);giftCompose(tg,d)},{num:1})});
 const giftSk=(tg,d)=>{const ks=Object.keys(SK).filter(k=>SK[k]&&SK[k].n&&!d.sk.includes(k));if(!ks.length)return say('ใส่วิชาครบทุกวิชาแล้ว');
  menu('เลือกวิชาที่จะแจก '+ks.length+' วิชา',ks.map(k=>({t:SK[k].n,k})),{ent:y=>{if(d.sk.length>=60){say('ใส่วิชาได้ไม่เกิน 60 วิชาต่อชุด');return giftCompose(tg,d)}d.sk.push(y.k);say('เพิ่มวิชา '+SK[y.k].n);giftCompose(tg,d)}})};
 const giftCompose=(tg,d)=>{
  const who=tg.all?'ทั้งเกม':tg.to.n;
  menu('แจกของให้'+who,[{t:'ชุดของขวัญ: '+draftTxt(d)+(d.msg?' ข้อความแนบ: '+d.msg:''),info:1},
   {t:'เพิ่มไอเทม เลือกจากรายการทั้งหมดแล้วระบุจำนวน',a:'item'},
   {t:'เพิ่มเงิน เหรียญทอง และหินวิญญาณทุกระดับ',a:'cur'},
   {t:'เพิ่มสัตว์อสูร ทุกชนิด เลือกระดับขั้นและความแข็งแกร่ง',a:'pet'}].concat(tg.all?[]:[{t:'ตั้งขั้นพลัง (ระดับการฝึก)',a:'step'},{t:'ตั้งระดับหลอมของอาวุธหรือของสวมใส่',a:'enh'},{t:'ตั้งจารึกของอาวุธหรือของสวมใส่',a:'ins'},{t:'ตั้งหลอมกายหรือหลอมจิต',a:'pg'},{t:'เพิ่มวิชา',a:'sk'}]).concat([
   {t:'ตั้งข้อความแนบ ผู้รับเห็นพร้อมของขวัญ',a:'msg'},
   {t:'ล้างของในชุดนี้ทั้งหมด',a:'clear'},
   {t:'ส่งของขวัญนี้ให้'+who,a:'send'}]),{ent:x=>{
   if(x.a==='pet')return giftPet(tg,d);if(x.a==='step')return giftStep(tg,d);if(x.a==='enh'||x.a==='ins')return giftLv(tg,d,x.a);if(x.a==='pg')return giftPg(tg,d);if(x.a==='sk')return giftSk(tg,d);
   if(x.a==='item')return giftItem(tg,d);
   if(x.a==='cur')return giftCur(tg,d);
   if(x.a==='msg')return ask('พิมพ์ข้อความแนบ ไม่เกิน 100 ตัวอักษร เว้นว่างคือไม่แนบ',v=>{d.msg=String(v||'').slice(0,100);giftCompose(tg,d)});
   if(x.a==='clear'){Object.assign(d,draftNew(),{msg:d.msg});say('ล้างแล้ว');return giftCompose(tg,d)}
   if(x.a==='send')return giftSend(tg,d);
   say(x.t,1)}})};
 const giftItem=(tg,d)=>gmCat22(ids=>menu('เลือกไอเทมที่จะแจก',ids.map(id=>({t:I[id].n,id})),{ent:y=>ask('แจก '+I[y.id].n+' กี่ชิ้น พิมพ์จำนวนเท่าไรก็ได้ ไม่จำกัด',v=>{
  const n=numIn(v);if(!(n>=1&&n<=GMAX179)){say('ยกเลิก จำนวนไม่ถูกต้อง พิมพ์เป็นตัวเลข');return giftCompose(tg,d)}
  if(!d.it[y.id]&&Object.keys(d.it).length>=30){say('ใส่ได้ไม่เกิน 30 ชนิดต่อชุด');return giftCompose(tg,d)}
  d.it[y.id]=Math.min(GMAX179,(d.it[y.id]||0)+n);say('เพิ่ม '+I[y.id].n+' '+fmt9(n)+' ชิ้น');giftCompose(tg,d)})}));
 const giftCur=(tg,d)=>menu('เลือกชนิดเงิน',GIFT_CUR.map(([k,n])=>({t:n+' ในชุดตอนนี้ '+fmt9(d.cur[k]),k,n})),{ent:y=>ask('แจก'+y.n+' เท่าไร พิมพ์จำนวนเท่าไรก็ได้ ไม่จำกัด',v=>{
  const mx=y.k==='l'?GMAX179/100:GMAX179,n=numIn(v);if(!(n>=1&&n<=mx)){say('ยกเลิก จำนวนไม่ถูกต้อง พิมพ์เป็นตัวเลข');return giftCompose(tg,d)}
  d.cur[y.k]=Math.min(mx,d.cur[y.k]+n);say('เพิ่ม'+y.n+' '+fmt9(n));giftCompose(tg,d)})});
 const giftSend=(tg,d)=>{
  if(!Object.keys(d.it).length&&!GIFT_CUR.some(([k])=>d.cur[k])&&!d.pets.length&&d.step==null&&!Object.keys(d.enh).length&&!Object.keys(d.ins).length&&d.pg.body==null&&d.pg.mind==null&&!d.sk.length)return say('ยังไม่มีของในชุดนี้');
  conf('ยืนยันส่ง '+draftTxt(d)+' ให้'+(tg.all?'ทุกคนในเกม':tg.to.n),async()=>{
   if(!gmValid(true))return;
   try{
    if(!(await init()))return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่',1);
    const rd=MP.rt,u=MP.auth.currentUser,pl={it:d.it,f:'ผู้ดูแลเกม',by:u.uid,t:rd.serverTimestamp()};
    GIFT_CUR.forEach(([k])=>{if(d.cur[k])pl[k]=d.cur[k]});if(d.msg)pl.msg=d.msg;if(d.pets.length)pl.pets=d.pets;if(!tg.all){if(d.step!=null)pl.step=d.step;if(Object.keys(d.enh).length)pl.enh=d.enh;if(Object.keys(d.ins).length)pl.ins=d.ins;if(d.pg.body!=null||d.pg.mind!=null)pl.pg=d.pg;if(d.sk.length)pl.sk=d.sk}/* รอบที่ 73 */
    const rf=rd.push(rd.ref(MP.rdb,tg.all?'giftall':'gift/'+tg.to.id));
    await rd.set(rf,pl);
    sfx('buyq');say('[ผู้พัฒนา] ส่งของขวัญให้'+(tg.all?'ทั้งเกม':tg.to.n)+' แล้ว: '+draftTxt(d),1);
   }catch(e){
    if(isPerm(e))say('[ผู้พัฒนา] Realtime Database ยังไม่อนุญาตให้ส่งของขวัญ ต้องเพิ่มกฎ gift และ giftall และตั้ง gm/UIDของคุณ เป็น true ก่อน',1);
    else say('[ผู้พัฒนา] ส่งไม่สำเร็จ '+String((e&&e.message)||e).slice(0,100),1);
    devErr('gift send',e)}})};
  /* ===== รอบที่ 7 (1 พ.ย. 2569): ประกาศทัณฑ์สายฟ้าทั่วเกม และสายฟ้าลูกหลงข้ามผู้เล่น (TN) =====
     ค้นคว้าก่อนทำ (กฎหมวด 10.1): ในนิยายฝึกตน (คัมภีร์วิถีเซียน ผนึกสวรรค์สยบมาร) เมฆทัณฑ์ก่อตัวนานและใหญ่ เห็นได้ไกลหลายร้อยลี้ ผู้ฝึกตนแถบนั้นรู้ล่วงหน้าแล้วหนีหรือมาชม
      ผู้ที่อยู่ใกล้ถูกสายฟ้าลูกหลงกระทบ เกมนี้จึงประกาศล่วงหน้า 5 นาทีไปทั่วเกมว่าใคร ที่ไหน พิกัดอะไร และเตือนซ้ำผู้ที่อยู่ในรัศมีทัณฑ์
     ข้อมูลใน Realtime Database: trib/{uid ของผู้รับทัณฑ์} = {n ชื่อ, k ชนิดทัณฑ์ (ขั้นที่ทะลวง 19 29 หรือ 39), x y จุดกลาง, ph ช่วง (prep cloud charge after ok fail cancel),
       i สายที่กำลังรวมพลัง, nb จำนวนสาย, mh เลือดสูงสุดของผู้รับทัณฑ์, te 1 = ซ้อมของผู้พัฒนา (ไม่ทำร้ายใคร), t0 เวลาเริ่ม, tp เวลาเตรียมตัวสิ้นสุด (เวลาของเซิร์ฟเวอร์ ms),
       st นับครั้งที่ฟาด, f ความแรงสายล่าสุด, t เวลาอัปเดตล่าสุด (เวลาเซิร์ฟเวอร์)}
     ผู้รับทัณฑ์เขียนเฉพาะ trib/{uid ของตัวเอง} (ส่งตอนเริ่ม เปลี่ยนช่วง ฟาด และทุก 10 วินาที ลบเองเมื่อหลุดการเชื่อมต่อด้วย onDisconnect) ทุกเครื่องฟังทั้งโหนด trib
     ชื่อเขตคำนวณที่เครื่องผู้รับเอง ไม่ใช้ค่าที่ส่งมา รัศมีใช้ตามชนิดทัณฑ์ของเกมเอง (ใครส่งรัศมีมาก็ไม่เชื่อ)
     สายฟ้าลูกหลงคำนวณที่เครื่องของผู้ที่โดนเอง จากข้อมูลของผู้รับทัณฑ์ ข้อมูลจากเครื่องอื่นตรวจและจำกัดขอบเขตก่อนใช้เสมอ: เลือดสูงสุดไม่เกิน 1.25 เท่าของขั้นนั้น ความแรงไม่เกิน 0.95
       ต้องมีช่วงเตรียมตัวครบ 5 นาที สายฟ้าฟาดห่างกันอย่างน้อย 8 วินาที และกว่าจะโดนจริงต้องผ่านไปอย่างน้อย 20 วินาทีนับจากที่เครื่องนี้รู้เรื่องทัณฑ์ (ได้ยินประกาศก่อนเสมอ) ไม่งั้นไม่ทำร้ายใคร
       ผู้ที่อยู่เขตปลอดภัยไม่โดนลูกหลง การซ้อมของผู้พัฒนา (te) ไม่ทำร้ายใครเด็ดขาด
     ต้องเพิ่มกฎใน Firebase Console > Realtime Database > Rules (ถ้ายังไม่เพิ่ม ทัณฑ์ของผู้เล่นยังทำงานในเครื่องตัวเองตามปกติ แต่ไม่มีประกาศทั่วเกมและไม่มีลูกหลงข้ามผู้เล่น):
      "trib":{".read":"auth != null","$uid":{".write":"auth != null && auth.uid === $uid",
        ".validate":"newData.hasChildren(['n','k','x','y','ph','t0','tp','t'])",
        "n":{".validate":"newData.isString() && newData.val().length <= 20"},
        "k":{".validate":"newData.isNumber() && (newData.val() === 19 || newData.val() === 29 || newData.val() === 39)"},
        "x":{".validate":"newData.isNumber()"},"y":{".validate":"newData.isNumber()"},
        "ph":{".validate":"newData.isString() && newData.val().matches(/^(prep|cloud|charge|after|ok|fail|cancel)$/)"},
        "i":{".validate":"newData.isNumber()"},"nb":{".validate":"newData.isNumber() && newData.val() <= 12"},
        "mh":{".validate":"newData.isNumber() && newData.val() <= 400000000"},"te":{".validate":"newData.isNumber()"},
        "t0":{".validate":"newData.isNumber()"},"tp":{".validate":"newData.isNumber()"},
        "st":{".validate":"newData.isNumber()"},"f":{".validate":"newData.isNumber() && newData.val() <= 1"},
        "t":{".validate":"newData.val() === now"},"$other":{".validate":false}}} */
  const TN={on:false,busy:false,failed:false,fT:0,unsubs:[],data:{},ann:{},st:0,f:0,q:Promise.resolve(),odc:'',n:0,err:0,pubFail:0,pubDead:false,sync:true,cn:false,snaps:0};
  const trnOff=()=>MP.off||0;
  const trnToast=line=>{try{TOAST.textContent=line;TOAST.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{TOAST.hidden=true},9000)}catch(e){}};
  /* ประกาศ: พูดทันที (ขึ้นต้นด้วย ประกาศ จึงเก็บในประวัติ) และขึ้นกล่องข้อความบนหน้าจอสำหรับผู้ที่มองเห็น */
  const trnSay=(line,toast)=>{try{tribSay(line);if(toast)trnToast(line)}catch(e){}};
  const TRN_PH=['prep','cloud','charge','after','ok','fail','cancel'];
  const trnFin=ph=>ph==='ok'||ph==='fail'||ph==='cancel';
  const trnStr=(s,n,d)=>String(s==null?'':s).replace(/[\u0000-\u001f]/g,'').slice(0,n)||d;
  /* ตรวจและจำกัดขอบเขตข้อมูลที่มาจากเครื่องอื่น (ห้ามเชื่อค่าที่ส่งมาตรงๆ) */
  const trnClean=v=>{
   if(!v||typeof v!=='object')return null;
   const k=Math.floor(+v.k),T=TRIB[k];if(!T||!R[k])return null;
   const x=Math.floor(+v.x),y=Math.floor(+v.y);if(!Number.isFinite(x)||!Number.isFinite(y)||x<-5000||y<-5000||x>100000||y>100000)return null;
   if(TRN_PH.indexOf(v.ph)<0)return null;
   const t0=+v.t0,tp=+v.tp,t=+v.t;if(!Number.isFinite(t0)||!Number.isFinite(tp)||!Number.isFinite(t))return null;
   const te=+v.te===1?1:0,mhMax=Math.round(R[k][1]*1.25);
   const o={uid:'',n:trnStr(v.n,20,'ผู้ฝึกตน'),k,T,x,y,r:T.r,ph:v.ph,
    i:Math.max(-1,Math.min(11,Math.floor(+v.i)||0)),nb:Math.max(1,Math.min(12,Math.floor(+v.nb)||T.b)),mh:Math.max(1,Math.min(mhMax,Math.floor(+v.mh)||R[k][1])),te,t0,tp,t,
    st:Math.max(0,Math.min(100000,Math.floor(+v.st)||0)),f:Math.max(0,Math.min(.95,+v.f||0))};
   /* ทัณฑ์จริงต้องมีช่วงเตรียมตัวครบ 5 นาที (เตรียมตัวสั้นกว่านั้นถือว่าไม่ถูกต้อง ไม่ทำร้ายใคร) */
   o.bad=!te&&(tp-t0)<TR_PREP-5000;
   return o};
  /* ข้อมูลทัณฑ์ของตัวเองสำหรับส่ง (ไม่ใส่ t ตรงนี้ ใส่ตอนเขียนจริง) คืน null ถ้าสถานะไม่พร้อม */
  const trnObj=()=>{try{
   const T=TB.T;if(!T||!TB.plan)return null;
   const ks=Object.keys(TRIB).find(q=>TRIB[q]===T||TRIB[q].n===T.n),k=+ks;if(!Number.isFinite(k))return null;
   const off=trnOff(),fi=v=>Number.isFinite(+v)?Math.round(+v):0;
   return{n:trnStr(S.pname,20,'ผู้ฝึกตน'),k,x:fi(TB.x),y:fi(TB.y),ph:TB.ph||'prep',i:Math.max(-1,fi(TB.i)),nb:Math.max(1,Math.min(12,TB.plan.length||T.b)),
    mh:Math.min(400000000,Math.max(1,fi(mhp()))),te:TB.test?1:0,t0:fi(TB.t0+off),tp:fi(TB.tp+off),st:Math.max(0,TN.st|0),f:Math.max(0,Math.min(.95,Math.round(TN.f*1000)/1000||0))}}catch(e){return null}};
  const trnQ=fn=>{TN.q=TN.q.then(fn).catch(e=>{TN.err++;devErr('TN queue',e)})};
  const trnPubFail=e=>{TN.err++;devErr('TN publish',e);
   if(isPerm(e)){TN.pubDead=true;if(!TN.pubFail){TN.pubFail=1;try{tribSay(isGM()?'[ผู้พัฒนา] ประกาศทัณฑ์ทั่วเกมใช้ไม่ได้ ต้องเพิ่มกฎ trib ในหน้า Realtime Database > Rules ของ Firebase (ทัณฑ์ของเจ้ายังทำงานในเครื่องตามปกติ แต่ผู้อื่นไม่ได้รับประกาศ)':'ระบบประกาศทัณฑ์ทั่วเกมใช้ไม่ได้ชั่วคราว ผู้อื่นอาจไม่ได้รับแจ้ง ทัณฑ์ของเจ้ายังดำเนินต่อตามปกติ')}catch(x){}}}};
  /* เขียนสถานะของเรา first = ตอนเริ่ม (ตั้งคำสั่งลบเองตอนหลุดการเชื่อมต่อ) */
  const trnWrite=first=>trnQ(async()=>{
   if(window.__MP_OFF||!online()||!TB.on||!TB.net||TN.pubDead)return;
   if(!(await init()))return;
   const rd=MP.rt,u=MP.auth&&MP.auth.currentUser;if(!u||!TB.on)return;
   const o=trnObj();if(!o)return;
   const rf=rd.ref(MP.rdb,'trib/'+u.uid);
   try{
    if(first||TN.odc!==u.uid){await rd.onDisconnect(rf).remove();TN.odc=u.uid}
    o.t=rd.serverTimestamp();await rd.set(rf,o);TN.n++;TN.pubFail=0;
   }catch(e){trnPubFail(e)}});
  /* จบทัณฑ์: เขียนสถานะสุดท้ายให้คนอื่นอ่าน (ผ่าน ล้มเหลว ยกเลิก) แล้วลบทิ้งหลังจากนั้นไม่กี่วินาที (ถ่ายภาพสถานะทันที ก่อนที่ทัณฑ์จะล้างค่า) */
  const trnEnd=res=>{
   const fin=res==='ok'?'ok':res==='fail'?'fail':'cancel',o=trnObj();if(o)o.ph=fin;
   trnQ(async()=>{
    if(window.__MP_OFF||!online())return;
    if(!(await init()))return;
    const rd=MP.rt,u=MP.auth&&MP.auth.currentUser;if(!u)return;
    const rf=rd.ref(MP.rdb,'trib/'+u.uid);
    try{
     if(o&&!TN.pubDead){o.t=rd.serverTimestamp();await rd.set(rf,o)}
     setTimeout(()=>{try{rd.remove(rf).catch(()=>{})}catch(e){}},fin==='cancel'?4000:9000);
    }catch(e){trnPubFail(e);try{rd.remove(rf).catch(()=>{})}catch(x){}}})};
  HOOK.tribPub=(kind,extra)=>{try{
   if(kind==='strike'){TN.st++;TN.f=(extra&&+extra.f)||0}
   if(kind==='start'){TN.st=0;TN.f=0;TN.pubFail=0;TN.pubDead=false}
   if(kind==='end')trnEnd(extra&&extra.res);else trnWrite(kind==='start')}catch(e){devErr('TN pub',e)}};
  setInterval(()=>{try{if(TB.on&&TB.net&&TB.T&&online()&&!window.__MP_OFF)trnWrite(false)}catch(e){}},10000);/* ใจเต้น ให้คนอื่นรู้ว่ายังอยู่ */
  /* ผู้เล่นอื่นที่ออนไลน์ (นับคนมุงเพิ่มความแรงทัณฑ์): รวมรายชื่อรอบตัวแบบสดกับรายชื่อทั้งเกมที่เพิ่งดึง (ทัณฑ์กินรัศมีกว้างกว่าช่องที่ฟังอยู่) แล้วขอรายชื่อใหม่ไว้ใช้รอบหน้า */
  HOOK.tribOthers=()=>{try{
   const u=MP.auth&&MP.auth.currentUser,me=u?u.uid:'',m={};
   try{if(Date.now()-ON.t<30000)ON.L.forEach(v=>{if(v&&v.id)m[v.id]=v})}catch(e){}
   liveList().forEach(v=>{if(v&&v.id)m[v.id]=v});
   try{fetchOnline(8000).catch(()=>{})}catch(e){}
   return Object.keys(m).map(id=>m[id]).filter(v=>v.id!==me&&Number.isFinite(v.x)&&Number.isFinite(v.y)).map(v=>({id:v.id,n:v.n,x:v.x,y:v.y}))}catch(e){return[]}};
  /* ทัณฑ์ของคนอื่นที่รับทราบอยู่ (ให้ระบบเสียงและฟ้ามืดใช้) ข้อมูลที่เก่าเกินไป (ผู้รับทัณฑ์หลุดไปแล้ว) ไม่นับ */
  HOOK.tribRemote=()=>{try{const off=trnOff(),n=srvNow();
   return Object.keys(TN.data).map(id=>TN.data[id]).filter(v=>!trnFin(v.ph)&&n-v.t<=90000).map(v=>({own:0,uid:v.uid,n:v.n,k:v.T.n,x:v.x,y:v.y,r:v.r,ph:v.ph,i:v.i,nb:v.nb,t0:v.t0-off,tp:v.tp-off,tc:0,t1:0,te:v.te}))}catch(e){return[]}};
  const trnZone=(x,y)=>{const z=zoneAt(x,y);return z?z.n:'นอกแผนที่'};
  const trnDirTxt=v=>{const d=Math.hypot(S.x-v.x,S.y-v.y);return d<=400?' อยู่ห่างจากเจ้า '+Math.round(d)+' ก้าว '+rel(v.x-S.x,v.y-S.y):''};
  const trnFlee=v=>{const d=Math.hypot(S.x-v.x,S.y-v.y),need=Math.max(1,Math.ceil(v.r-d)+3),ux=d>.5?(S.x-v.x)/d:1,uy=d>.5?(S.y-v.y)/d:0;
   return'ต้องออกห่างอีกอย่างน้อย '+need+' ก้าว ทางที่ไกลออกจากจุดกลางคือ '+rel(Math.round(ux*need),Math.round(uy*need))};
  const trnLeft=v=>Math.max(0,Math.ceil((v.tp-trnOff()-Date.now())/1000));
  const trnTime=s=>s>=60?Math.round(s/60)+' นาที':s+' วินาที';
  /* เหตุการณ์จากข้อมูลใหม่ของผู้รับทัณฑ์ uid (o = ข้อมูลครั้งก่อน) sync = ภาพแรกหลังต่อการฟังใหม่ (ไม่ทำตามสายฟ้าที่ฟาดไปแล้วระหว่างที่ไม่ได้ฟัง) */
  const trnEvent=(uid,v,o,sync)=>{
   const T=v.T,d=Math.hypot(S.x-v.x,S.y-v.y),inr=d<=v.r,tag=v.te?'(ซ้อมของผู้พัฒนา ไม่มีอันตราย) ':'',safe=safeXY(S.x,S.y),fin=trnFin(v.ph),danger=inr&&!v.te&&!safe;
   let A0=TN.ann[uid];
   if(!A0||A0.t0!==v.t0){/* ทัณฑ์ใหม่ที่เพิ่งรู้ */
    if(fin)return;/* รู้ตอนจบแล้ว ไม่ต้องประกาศ */
    A0=TN.ann[uid]={t0:v.t0,rem:0,ph:v.ph,st:v.st,t1st:Date.now(),lastStrike:0};
    const zn=trnZone(v.x,v.y);
    if(v.ph==='prep'){
     const left=trnLeft(v);A0.rem=TR_REM.filter(q=>q>=left).length;
     trnSay('ประกาศ '+tag+v.n+' ผู้ฝึกตนระดับ'+realmName(v.k)+' กำลังเตรียมรับ'+T.n+' ที่ '+zn+' พิกัด '+locTxt(v.x,v.y)+' ทัณฑ์จะเริ่มในอีก '+trnTime(left)+' รัศมีทัณฑ์ '+v.r+' ก้าว'+trnDirTxt(v)+
      (inr&&!v.te?(safe?' เจ้าอยู่ในรัศมีแต่อยู่เขตปลอดภัย จึงไม่โดนสายฟ้าลูกหลง':' เจ้าอยู่ในรัศมีทัณฑ์ ถ้าไม่ออกจะโดนสายฟ้าลูกหลงอาจร่างระเบิดตาย '+trnFlee(v)):''),true);
    }else{
     trnSay('ประกาศ '+tag+v.n+' กำลังรับ'+T.n+' ที่ '+zn+' พิกัด '+locTxt(v.x,v.y)+' รัศมี '+v.r+' ก้าว'+trnDirTxt(v)+(danger?' เจ้าอยู่ในรัศมีทัณฑ์ รีบออก '+trnFlee(v):''),true)}
    return}
   /* ช่วงเตรียมตัว: เตือนซ้ำที่ 4 3 2 1 นาที 30 และ 10 วินาที (เฉพาะผู้ที่อยู่ในรัศมีหรือใกล้ขอบ) */
   if(v.ph==='prep'){
    const left=trnLeft(v);let j=A0.rem;while(j<TR_REM.length&&left<=TR_REM[j])j++;
    if(j>A0.rem){A0.rem=j;if(d<=v.r+30&&left>0&&!v.te)trnSay('เตือน '+v.n+' กำลังจะรับทัณฑ์สายฟ้า เหลือเวลา '+trnTime(left)+(inr?(safe?' เจ้าอยู่ในรัศมีแต่อยู่เขตปลอดภัย ไม่โดนลูกหลง':' เจ้ายังอยู่ในรัศมีทัณฑ์ '+trnFlee(v)):' เจ้าอยู่ห่างจากรัศมีอีก '+Math.round(d-v.r)+' ก้าว'),inr&&!safe)}}
   if(v.ph!==A0.ph){
    const prev=A0.ph;A0.ph=v.ph;
    if(v.ph==='cloud'){if(d<=v.r+60)trnSay('เมฆดำของทัณฑ์สายฟ้า '+v.n+' รวมตัวแล้ว สายฟ้าจะเริ่มฟาดในอีกไม่กี่วินาที'+(danger?' เจ้ายังอยู่ในรัศมี! '+trnFlee(v):''),danger)}
    else if(v.ph==='ok')trnSay('ประกาศ '+tag+v.n+' ผ่าน'+T.n+' สำเร็จ ก้าวสู่'+realmName(v.k+1));
    else if(v.ph==='fail')trnSay('ประกาศ '+tag+v.n+' ล้มเหลวต่อ'+T.n+' ทัณฑ์สายฟ้าสลายไป');
    else if(v.ph==='cancel'&&prev==='prep')trnSay('ประกาศ '+tag+v.n+' ยกเลิกการรับทัณฑ์สายฟ้า');
    else if(v.ph==='cancel')trnSay('ประกาศ '+tag+'ทัณฑ์สายฟ้าของ '+v.n+' สิ้นสุดลง')}
   /* สายฟ้าฟาด (ตัวนับ st เพิ่มขึ้น) เสียงและความเสียหายทำเฉพาะข้อมูลสด ไม่ทำตามของเก่า */
   if(v.st>A0.st){
    const nowL=Date.now(),gap=nowL-A0.lastStrike,live=!sync&&!fin&&srvNow()-v.t<=15000;A0.st=v.st;
    if(live){
     A0.lastStrike=nowL;
     try{if(HOOK.tribBolt)HOOK.tribBolt(v.x,v.y,v.f,0,v.r)}catch(e){}
     if(!v.te&&!v.bad&&v.f>0&&gap>=8000&&nowL-A0.t1st>=20000){try{tribApply({x:v.x,y:v.y,r:v.r,f:v.f,mh:v.mh,n:v.n,k:T.n},false)}catch(e){devErr('TN strike',e)}}}}};
  const trnApply=snap=>{try{
   const all=snap.val()||{};if(typeof all!=='object')return;
   const u=MP.auth&&MP.auth.currentUser,me=u?u.uid:'',now=srvNow(),D={},sync=TN.sync;TN.sync=false;TN.snaps++;
   Object.keys(all).slice(0,60).forEach(uid=>{
    if(uid===me)return;/* ของตัวเองจัดการในเครื่องแล้ว */
    const v=trnClean(all[uid]);if(!v)return;
    if(now-v.t>(trnFin(v.ph)?30000:90000))return;/* ข้อมูลค้างเก่า (ผู้รับทัณฑ์หลุดไปก่อนลบ) ไม่นับ */
    v.uid=uid;D[uid]=v});
   Object.keys(D).forEach(uid=>{try{trnEvent(uid,D[uid],TN.data[uid],sync)}catch(e){devErr('TN event',e)}});
   /* ทัณฑ์ที่หายไปโดยไม่มีสถานะจบ (ผู้รับทัณฑ์หลุดจากเกม) */
   Object.keys(TN.data).forEach(uid=>{const o=TN.data[uid];if(D[uid]||!o||trnFin(o.ph))return;
    if(TN.ann[uid]&&now-o.t<=90000)trnSay('ประกาศ ทัณฑ์สายฟ้าของ '+o.n+' สิ้นสุดลงแล้ว (ผู้รับทัณฑ์หลุดจากเกมหรือจบทัณฑ์)')});
   Object.keys(TN.ann).forEach(uid=>{if(!D[uid])delete TN.ann[uid]});
   TN.data=D}catch(e){devErr('TN apply',e)}};
  const trnDetach=()=>{try{TN.unsubs.forEach(f=>f())}catch(e){}TN.unsubs=[];TN.on=false};
  const trnAttach=async()=>{
   if(TN.on||TN.busy||TN.failed||window.__MP_OFF)return;
   TN.busy=true;
   try{
    if(!(await init()))return;
    if(TN.on||document.hidden)return;
    const rd=MP.rt;
    if(!TN.cn){TN.cn=true;try{rd.onValue(rd.ref(MP.rdb,'.info/connected'),s=>{if(s.val()===false)TN.odc=''})}catch(e){}}/* หลุดแล้วต่อใหม่ ต้องตั้งคำสั่งลบตอนหลุดใหม่ */
    const er=e=>{trnDetach();if(isPerm(e))TN.failed=true;devErr('TN listen',e)};
    TN.sync=true;TN.unsubs=[rd.onValue(rd.ref(MP.rdb,'trib'),trnApply,er)];TN.on=true;
   }catch(e){trnDetach();devErr('TN attach',e)}
   finally{TN.busy=false}
  };
  setInterval(()=>{try{
   if(window.__MP_OFF||!online())return;
   if(document.hidden){trnDetach();return}
   if(TN.failed){if(!TN.fT)TN.fT=Date.now();else if(Date.now()-TN.fT>300000){TN.failed=false;TN.fT=0}return}
   if(!TN.on&&!TN.busy)trnAttach()
  }catch(e){}},3000);
  CHK.push(()=>{const o=[];if(!online()||window.__MP_OFF)return o;
   if(TN.unsubs.length>1)o.push('ออนไลน์: ตัวฟังประกาศทัณฑ์ซ้อนกัน '+TN.unsubs.length);
   if(TN.on!==(TN.unsubs.length>0))o.push('ออนไลน์: สถานะประกาศทัณฑ์ไม่ตรงตัวฟัง');
   if(TN.failed)o.push('ออนไลน์: ประกาศทัณฑ์สายฟ้าหยุดทำงาน กฎฐานข้อมูล trib ไม่อนุญาตให้อ่าน');
   if(TB.on&&TB.net&&TN.pubDead)o.push('ออนไลน์: ส่งประกาศทัณฑ์ของตัวเองไม่ได้ กฎฐานข้อมูล trib ไม่อนุญาตให้เขียน');
   return o});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(window.__MPDBG&&TN.unsubs.length>1){trnDetach();fx.push(['trnsub','ตัวฟังประกาศทัณฑ์ซ้อนกัน ล้างให้แล้ว'])}});
  HOOK.tnDbg={TN,trnClean,trnApply,trnEvent,trnObj};
  /* ===== รอบที่ 6 (1 พ.ย. 2569): คำสั่งทั้งเซิร์ฟเวอร์ ดึงตัวผู้เล่น ซ่อนขั้นพลัง (เฉพาะผู้พัฒนา) =====
     ค้นคว้าก่อนทำ (กฎหมวด 10.1): เกมออนไลน์ทั่วไปมีคำสั่งผู้ดูแลเก็บกวาดของตกพื้นทั้งเซิร์ฟเวอร์พร้อมประกาศให้ทุกคนรู้ และคำสั่งเรียกตัวผู้เล่น (summon) ที่ต้องไม่ดึงผู้เล่นในช่วงสำคัญ จึงออกแบบดังนี้
     1) servercmd/clear = {t,by} ของตกพื้นเก็บในเซฟของแต่ละคน จึงให้ทุกเครื่องฟังแล้วล้างของตัวเอง คนออฟไลน์ล้างตอนเข้าเกมครั้งถัดไป (จำเวลาล่าสุดที่ล้างไว้ใน S.svClrT)
     2) summon/{uid} = {x,y,t,by,n} ผู้ถูกเรียกฟังกล่องของตัวเอง รับเฉพาะคำสั่งไม่เกิน 60 วินาที ไม่ทำซ้ำ ไม่ดึงช่วงทัณฑ์สายฟ้า ไม่ดึงไปเขตที่ขั้นพลังยังไม่ถึง แล้วลบคำสั่งทิ้งเสมอ
     3) ซ่อนขั้นพลัง: ไม่ส่งช่อง lv ในตำแหน่งออนไลน์ คนอื่นเห็นเป็น ไม่ทราบระดับ (ถ้ากฎฐานข้อมูลไม่ยอมให้ขาดช่อง lv ระบบเลิกซ่อนเองและแจ้งผู้พัฒนา)
     การเขียนทุกอย่างต้องมี gm/{uid}=true ใน Realtime Database ผู้เล่นทั่วไปเขียนไม่ได้ */
  const SV={on:false,busy:false,failed:false,fT:0,unsubs:[],first:false,cd:0,sum:0,clrN:0};
  /* เสียงกวาดพื้นแล้วตามด้วยเสียงสำเร็จ ใช้เสียงบันทึกจริงที่มีอยู่แล้ว (whoosh = เสียงกวาดอากาศ rare = เสียงแจ้งสำเร็จ) */
  const svSound=()=>{try{snd18('r_lntr_1',.9)}catch(e){}};/* รอบ 222: เสียงล้างขยะที่ผู้บงการเลือกเอง (เดิมลมวูบสองครั้งตามด้วยทำนองของหายาก) */
  /* ล้างของตกพื้นของเครื่องนี้ทุกแมพ live = รับสดตอนออนไลน์อยู่ (มีเสียงกวาด) ไม่ใช่ live = รับตอนเข้าเกมครั้งถัดไป */
  const svClearMine=(t,live)=>{
   let n=0;try{n=Array.isArray(S.ground)?S.ground.length:0}catch(e){}
   S.ground=[];S.svClrT=Math.max(+S.svClrT||0,+t||0);SV.clrN++;
   if(!live&&!n){try{save()}catch(e){}return}/* ตอนเข้าเกมและไม่มีของตกค้าง: ไม่ต้องรบกวนผู้เล่น */
   const line=live?'ประกาศจากผู้พัฒนา ทั้งเซิร์ฟเวอร์ ของที่ตกอยู่บนพื้นทุกแผนที่ถูกเก็บกวาดหมดแล้ว'+(n?' ของที่ตกค้างของเจ้าหายไป '+n+' ชิ้น':' เจ้าไม่มีของตกค้างบนพื้น'):'ระหว่างที่เจ้าไม่อยู่ ผู้พัฒนาสั่งเก็บกวาดของที่ตกอยู่บนพื้นทุกแผนที่ ของที่ตกค้างของเจ้าหายไป '+n+' ชิ้น';
   try{S.chat[5].push(line);S.chat[0].push(line);if(S.chat[5].length>100)S.chat[5].shift();if(S.chat[0].length>100)S.chat[0].shift()}catch(e){}
   if(live)svSound();
   alertIn('sv',line);try{render()}catch(e){}try{save()}catch(e){}};
  const svApply=(snap,first)=>{try{
   const v=snap.val();if(!v||typeof v!=='object'||typeof v.t!=='number')return;
   const u=MP.auth&&MP.auth.currentUser;
   if(u&&v.by===u.uid){S.svClrT=Math.max(+S.svClrT||0,v.t);return}/* คำสั่งที่เครื่องนี้สั่งเอง ล้างของตัวเองไปแล้วตอนสั่ง */
   if(v.t<=(+S.svClrT||0))return;
   svClearMine(v.t,!first&&v.t>srvNow()-120000);
  }catch(e){devErr('SV apply',e)}};
  /* ถูกดึงตัว: ลบคำสั่งทิ้งเสมอ ตรวจเงื่อนไขทั้งหมดก่อนย้ายตำแหน่ง */
  const svSummon=snap=>{try{
   const v=snap.val();if(!v||typeof v!=='object')return;
   const u=MP.auth&&MP.auth.currentUser;
   try{if(u)MP.rt.remove(MP.rt.ref(MP.rdb,'summon/'+u.uid)).catch(()=>{})}catch(e){}
   if(typeof v.t!=='number'||v.t<srvNow()-60000)return;
   if(v.t<=SV.sum)return;SV.sum=v.t;
   const x=Math.floor(+v.x),y=Math.floor(+v.y);
   if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0)return;
   const z=zoneAt(x,y);if(!z)return;
   if(TB.on)return alertIn('sv','ผู้พัฒนาพยายามดึงตัวเจ้า แต่เจ้ากำลังรับทัณฑ์สายฟ้า จึงดึงไม่ได้');
   if(z.min>S.step&&!godOn())return alertIn('sv','ผู้พัฒนาเรียกตัวเจ้าไปที่ '+z.n+' แต่ขั้นพลังของเจ้ายังไม่ถึงเขตนั้น จึงไม่ถูกดึงไป');
   const c=[[x+1,y],[x-1,y],[x,y+1],[x,y-1],[x+1,y+1],[x-1,y-1],[x,y]].find(q=>q[0]>=0&&q[1]>=0&&zoneAt(q[0],q[1])===z&&!npcAt(q[0],q[1],z))||[x,y];
   if(CAST.on)castCancel('ถูกดึงตัว');
   posAllow(5000);S.x=c[0];S.y=c[1];posNote();S.med=false;target=null;walk=false;auto=false;PEND=null;mode='play';
   try{snd18('r_lngm_1',.9);mp18('tpin')}catch(e){}/* รอบ 222: เสียงถูกเรียกตัวที่ผู้บงการเลือกเอง คนรอบตัวยังได้ยินเสียงปรากฏตัวเหมือนเดิม */
   alertIn('sv','ผู้พัฒนาเรียกตัวเจ้า พลังเคลื่อนย้ายดึงเจ้ามาอยู่ที่ '+z.n+' ข้างผู้พัฒนา');
   try{render()}catch(e){}try{save()}catch(e){}
  }catch(e){devErr('SV summon',e)}};
  const svDetach=()=>{try{SV.unsubs.forEach(f=>f())}catch(e){}SV.unsubs=[];SV.on=false};
  const svAttach=async()=>{
   if(SV.on||SV.busy||SV.failed||window.__MP_OFF)return;
   SV.busy=true;
   try{
    if(!(await init()))return;
    if(SV.on||document.hidden)return;
    const rd=MP.rt,u=MP.auth.currentUser;if(!u)return;
    if(!(S.svClrT>0))S.svClrT=srvNow();/* เพิ่งเริ่มเล่น: ไม่ย้อนทำคำสั่งเก่า */
    SV.first=true;
    const er=e=>{svDetach();if(isPerm(e))SV.failed=true;devErr('SV listen',e)};
    const h1=snap=>{const f=SV.first;SV.first=false;svApply(snap,f)};
    SV.unsubs=[rd.onValue(rd.ref(MP.rdb,'servercmd/clear'),h1,er),rd.onValue(rd.ref(MP.rdb,'summon/'+u.uid),svSummon,er)];SV.on=true;
   }catch(e){svDetach();devErr('SV attach',e)}
   finally{SV.busy=false}
  };
  setInterval(()=>{try{
   if(window.__MP_OFF||!online())return;
   if(document.hidden){svDetach();return}
   if(SV.failed){if(!SV.fT)SV.fT=Date.now();else if(Date.now()-SV.fT>300000){SV.failed=false;SV.fT=0}return}
   if(!SV.on&&!SV.busy)svAttach()
  }catch(e){}},3000);
  CHK.push(()=>{const o=[];if(!online()||window.__MP_OFF)return o;
   if(SV.unsubs.length>2)o.push('ออนไลน์: ตัวฟังคำสั่งเซิร์ฟเวอร์ซ้อนกัน '+SV.unsubs.length);
   if(SV.on!==(SV.unsubs.length>0))o.push('ออนไลน์: สถานะคำสั่งเซิร์ฟเวอร์ไม่ตรงตัวฟัง');
   if(SV.failed)o.push('ออนไลน์: คำสั่งเซิร์ฟเวอร์หยุดทำงาน กฎฐานข้อมูล servercmd หรือ summon ไม่อนุญาตให้อ่าน');
   if(!(Number.isFinite(+S.svClrT)&&+S.svClrT>=0))o.push('ออนไลน์: เวลาคำสั่งล้างพื้นใน S ผิดรูป');
   if(!Array.isArray(S.ground))o.push('ออนไลน์: ของตกพื้นไม่ใช่รายการ');
   return o});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
   if(!(Number.isFinite(+S.svClrT)&&+S.svClrT>=0)){S.svClrT=0;fx.push(['svclr','เวลาคำสั่งล้างพื้นในเซฟผิดรูป ตั้งใหม่แล้ว'])}
   if(window.__MPDBG&&SV.unsubs.length>2){svDetach();fx.push(['svsub','ตัวฟังคำสั่งเซิร์ฟเวอร์ซ้อนกัน ล้างให้แล้ว'])}});
  /* ฝั่งผู้พัฒนา: ส่งคำสั่งล้างของตกพื้นทั้งเซิร์ฟเวอร์ */
  const svSendClear=async()=>{
   if(!gmValid(true))return;
   if(window.__MP_OFF||!online())return say('[ผู้พัฒนา] ตอนนี้ออฟไลน์ ส่งคำสั่งทั้งเซิร์ฟเวอร์ไม่ได้',1);
   if(Date.now()-SV.cd<20000)return say('[ผู้พัฒนา] เพิ่งสั่งไปเมื่อสักครู่ รอ 20 วินาทีแล้วค่อยสั่งใหม่',1);
   SV.cd=Date.now();
   try{
    if(!(await init())){SV.cd=0;return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่',1)}
    const rd=MP.rt,u=MP.auth.currentUser;
    await rd.set(rd.ref(MP.rdb,'servercmd/clear'),{t:rd.serverTimestamp(),by:u.uid});
    svClearMine(srvNow(),true);/* เครื่องของผู้สั่งเองล้างและมีเสียงเหมือนทุกคน */
    say('[ผู้พัฒนา] ส่งคำสั่งเก็บกวาดของตกพื้นทุกแผนที่ให้ผู้เล่นทั้งเซิร์ฟเวอร์แล้ว คนที่ออฟไลน์จะถูกล้างตอนเข้าเกมครั้งถัดไป',1);
   }catch(e){
    SV.cd=0;
    if(isPerm(e))say('[ผู้พัฒนา] Realtime Database ยังไม่อนุญาตคำสั่งเซิร์ฟเวอร์ ต้องเพิ่มกฎ servercmd และตั้ง gm/UIDของคุณ เป็น true ก่อน',1);
    else say('[ผู้พัฒนา] ส่งไม่สำเร็จ '+String((e&&e.message)||e).slice(0,100),1);
    devErr('sv clear',e)}};
  A.svclear=function(){if(!GMV.acct())return;if(!gmValid(true))return gmPrompt();svSendClear()};
  KEYS['S+F9']='svclear';
  /* ฝั่งผู้พัฒนา: ส่งคำสั่งดึงตัวผู้เล่นมาหาตัวเอง */
  const svSummonSend=async v=>{
   if(!gmValid(true))return;
   try{
    if(!(await init()))return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่',1);
    const rd=MP.rt,u=MP.auth.currentUser,z=zoneAt(S.x,S.y);
    if(!z){mode='play';return say('[ผู้พัฒนา] ตำแหน่งของเจ้าผิดปกติ ดึงตัวไม่ได้',1)}
    await rd.set(rd.ref(MP.rdb,'summon/'+v.id),{x:S.x,y:S.y,t:rd.serverTimestamp(),by:u.uid,n:'ผู้พัฒนา'});
    mode='play';try{sfx('tp_out')}catch(e){}
    say('[ผู้พัฒนา] ส่งคำสั่งดึงตัว '+v.n+' มาที่ '+z.n+' แล้ว ถ้าเขาออนไลน์และอยู่ในสภาพรับได้ จะถูกดึงมาภายในไม่กี่วินาที ไม่ได้รับเฉพาะคำสั่งที่เกิน 60 วินาที',1);
   }catch(e){
    if(isPerm(e))say('[ผู้พัฒนา] Realtime Database ยังไม่อนุญาตคำสั่งดึงตัว ต้องเพิ่มกฎ summon และตั้ง gm/UIDของคุณ เป็น true ก่อน',1);
    else say('[ผู้พัฒนา] ส่งไม่สำเร็จ '+String((e&&e.message)||e).slice(0,100),1);
    devErr('summon send',e)}};
  /* ผู้เล่นออนไลน์ทุกแมพ (ผู้พัฒนา): ดูที่อยู่ ดึงตัวมาหา หรือวาร์ปไปหา */
  const gmWho=async()=>{
   if(!gmValid(true))return;
   if(window.__MP_OFF||!online())return say('[ผู้พัฒนา] ตอนนี้ออฟไลน์ ไม่มีผู้เล่นอื่นให้ดู',1);
   try{
    if(MP.failed)return say(errMsg(MP.err));
    if(!(await init()))return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่',1);
    const u=MP.auth.currentUser,L=(await fetchOnline(0)).filter(v=>v.id!==u.uid).sort((a,b)=>a.n.localeCompare(b.n,'th'));
    if(!L.length)return say('[ผู้พัฒนา] ตอนนี้ไม่มีผู้เล่นคนอื่นออนไลน์',1);
    const zid=(x,y)=>{const z=zoneAt(x,y);return z?z.id:''},me=zid(S.x,S.y);
    menu('ผู้เล่นออนไลน์ทุกแมพ '+L.length+' คน เลื่อนดูที่อยู่ กด Enter ที่ชื่อเพื่อดึงตัวมาหาเจ้าหรือวาร์ปไปหา',L.map(v=>({t:v.n+' '+lvTxt(v)+(v.ch?' '+v.ch:'')+(v.np?' ออนไลน์อยู่ ยังไม่ทราบตำแหน่ง':(()=>{const w=whereOf(v,L);return ' อยู่ที่ '+w.t+(w.same?' '+rel(v.x-S.x,v.y-S.y):'')})())+' พิกัด '+v.x+','+v.y,v})),{ent:x=>gmWhoMenu(x.v)});
   }catch(e){
    if(isPerm(e)){MP.failed=true;MP.err=e}
    devErr('gm who',e);say(errMsg(e))}};
  const gmWhoMenu=v=>{
   const here=zoneAt(S.x,S.y);
   menu(v.n,[{t:'ดึงตัว '+v.n+' มาหาเจ้า (ตอนนี้เขาอยู่ที่ '+zn(v.x,v.y)+' เจ้าอยู่ที่ '+(here?here.n:'ไม่ทราบ')+')',a:'sum'},
    {t:'วาร์ปไปหา '+v.n+' ที่ '+zn(v.x,v.y)+' พิกัด '+v.x+','+v.y+' (ตำแหน่งล่าสุดที่เขาส่งขึ้นเซิร์ฟเวอร์)',a:'go'},
    {t:'กลับไปรายชื่อผู้เล่น',a:'back'}],{ent:x=>{
     if(!gmValid(true))return;
     if(x.a==='back')return gmWho();
     if(x.a==='sum')return svSummonSend(v);
     if(x.a==='go'){
      const q=zoneAt(v.x,v.y);
      if(!q){mode='play';return say('[ผู้พัฒนา] ตำแหน่งของ '+v.n+' อยู่นอกแผนที่ ไปหาไม่ได้',1)}
      if(TB.on){mode='play';return say('[ผู้พัฒนา] กำลังอยู่ในทัณฑ์สายฟ้า วาร์ปไม่ได้',1)}
      if(CAST.on)castCancel('วาร์ป');
      posAllow();S.x=v.x;S.y=v.y;posNote();S.med=false;target=null;walk=false;PEND=null;mode='play';
      say('[ผู้พัฒนา] วาร์ปไปหา '+v.n+' ที่ '+q.n,1);render()}}})};
  /* ซ่อน/แสดงขั้นพลังของผู้พัฒนา (ส่งผลผ่านฟังก์ชันส่งตำแหน่ง push) */
  const gmHide=()=>{
   if(!gmValid(true))return;
   S.hideLv=!S.hideLv;MP.lastW=0;mode='play';
   say('[ผู้พัฒนา] ขั้นพลังของเจ้า'+(S.hideLv?'ถูกซ่อนจากผู้เล่นอื่นแล้ว คนอื่นจะเห็นเป็น ไม่ทราบระดับ ภายในไม่กี่วินาที':'แสดงให้ผู้เล่นอื่นเห็นตามปกติแล้ว'),1);
   try{save()}catch(e){}};
  /* ลงทะเบียนเมนูผู้พัฒนา (เมนู F8 ตัวเดียวอ่านรายการจาก GMREG ไม่ต้องห่อฟังก์ชันซ้อนกัน) */
  GMREG.push(
   {t:'แจกของให้ผู้เล่น รายบุคคลหรือทั้งเกม เลือกผู้รับ เลือกไอเทมและเงิน แล้วส่ง ผู้รับได้ทันทีถ้าออนไลน์',a:'gift',f:()=>giftStart()},
   {t:'ล้างของตกพื้นทั้งเซิร์ฟเวอร์ ทุกแผนที่ ทุกคน มีเสียงและประกาศถึงทุกคน (ปุ่มลัด Shift F9)',a:'svclear',f:()=>{mode='play';svSendClear()}},
   {t:'ผู้เล่นออนไลน์ทุกแมพ ดูที่อยู่ แล้วดึงตัวมาหาเจ้า หรือวาร์ปไปหา',a:'players',f:()=>gmWho()},
   {t:()=>'ซ่อนขั้นพลังของเจ้าจากผู้เล่นอื่น (ตอนนี้'+(S.hideLv?'ซ่อนอยู่':'แสดงอยู่')+') กด Enter เพื่อสลับ',a:'hideLv',f:()=>gmHide()});
 /*T29*/
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-29',c:[C_SYS],h:'เพิ่มเสียงชุดใหม่ เข้าเกม ออกจากเกม ตาย ปราบบอส ได้ใจยุทธ์',t:'เพิ่มเสียงใหม่ให้เหตุการณ์สำคัญ เข้าเกม ออกจากเกม สร้างบัญชีใหม่ เริ่มนั่งสมาธิ ตาย ปราบบอส และได้ใจยุทธ์หรือปลดล็อกตำราลับ',x:['เข้าเกมและกลับมาออนไลน์ มีเสียงต้อนรับ ออกจากเกมหรือหลุดการเชื่อมต่อ มีเสียงลา','ปราบบอสได้ มีเสียงชัยชนะ ตายมีเสียงพ่ายแพ้','ได้ใจยุทธ์หรือปลดล็อกตำราลับ มีเสียงแสดงความสำเร็จ เริ่มนั่งสมาธิมีเสียงเริ่มต้น']})}catch(e){}
 try{TIPS.push('ข้อความแชทที่เข้ามา มีเสียงเตือนและกล่องข้อความเด้งขึ้นบนหน้าจอ ทั้งแชทโลก แชทแมพ และข้อความส่วนตัว')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-28',c:[C_SYS],h:'เสียงแชทดังขึ้น ข้อความเด้งแจ้งเตือน และของขวัญจากผู้ดูแลเกม',t:'ข้อความแชทโลก แชทแมพ และข้อความส่วนตัวที่เข้ามา มีเสียงเตือนที่ดังขึ้นและกล่องข้อความเด้งขึ้นมา และผู้ดูแลเกมแจกของขวัญให้ผู้เล่นได้',x:[
   'เมื่อมีข้อความเข้าจากแชทโลก แชทแมพ หรือข้อความส่วนตัว จะมีเสียงเตือนชัดเจน กล่องข้อความเด้งขึ้นบนหน้าจอ และอ่านข้อความทันที ไม่ต้องรอ แม้เปิดโหมดข้อความเงียบอยู่ก็ตาม',
   'เสียงตอนส่งข้อความดังขึ้นกว่าเดิม',
   'ผู้ดูแลเกมแจกของขวัญได้ทั้งรายบุคคลและทั้งเกม ของขวัญเข้ากระเป๋าอัตโนมัติ และมีเสียงกับกล่องข้อความแจ้งว่าได้อะไรบ้าง ถ้าแจกทั้งเกมคนที่ออฟไลน์จะได้เมื่อเข้าเกมครั้งถัดไป']})}catch(e){}

 /* ===== แชทแมพ: ผู้เล่นในแมพเดียวกันเห็นข้อความของกันและกัน =====
    ใช้ Realtime Database (mapchat/{แมพ}/{uid}) เขียนทับเมื่อพิมพ์ใหม่ และลบเองเมื่อหลุด จึงไม่มีข้อความสะสมบนเซิร์ฟเวอร์
    ฟังเฉพาะแมพที่ยืนอยู่ ใช้ตัวฟังแบบเรียลไทม์ ได้อ่านเฉพาะข้อความที่เปลี่ยน ไม่วนถามซ้ำ
    ส่งได้ตลอดไม่จำกัด ยาวไม่เกิน 120 ตัวอักษร ปิดทั้งระบบได้ด้วย window.__MP_OFF=true */
 {
  const CM={z:'',unsubs:[],stable:'',stableN:0,seen:{},failed:false,lastSend:0,sentZ:''};
  const trimC=()=>{[1,2].forEach(i=>{if(S.chat[i].length>100)S.chat[i].splice(0,S.chat[i].length-100)});if(S.chat[0].length>100)S.chat[0].splice(0,S.chat[0].length-100)};
  const PERM_MSG='Realtime Database ยังไม่อนุญาตแชทแมพ ต้องเพิ่มกฎ mapchat ในหน้า Realtime Database > Rules ของ Firebase ก่อน';
  const detach=()=>{try{CM.unsubs.forEach(f=>f())}catch(e){}CM.unsubs=[];CM.z=''};
   CHK.push(()=>{const o=[];if(!online()||window.__MP_OFF)return o;
    if(CM.unsubs.length>2)o.push('ออนไลน์: ตัวฟังแชทแมพซ้อนกัน '+CM.unsubs.length);
    if(CM.failed)o.push('ออนไลน์: แชทแมพหยุดทำงาน');
    return o});
  /* แชทแมพ: mapchat/{แมพ}/{uid} เขียนทับเมื่อพิมพ์ใหม่ ฟังเฉพาะแมพที่ยืนอยู่ ได้รับเฉพาะข้อความที่เปลี่ยน ไม่วนถามซ้ำ */
  const attach=async zid=>{
   if(CM.unsubs.length||CM.failed||window.__MP_OFF)return;
   if(!(await init()))return;
   if(CM.unsubs.length||CM.stable!==zid)return;
   const rd=MP.rt,u=MP.auth.currentUser;if(!u)return;
   CM.z=zid;
   try{
    const r=rd.ref(MP.rdb,'mapchat/'+safeK(zid));
    const h=snap=>{
     if(snap.key===u.uid)return;if(zid==='ps_in'||/^bd_(sh|hm|hr)/.test(zid))return;/* ในที่ส่วนตัวไม่ได้ยินแชทแผนที่ของคนอื่น */
     const v=snap.val();if(!v||typeof v.m!=='string'||!v.m||typeof v.t!=='number')return;
     if(v.t<srvNow()-60000)return;
     if((CM.seen[snap.key]||0)>=v.t)return;CM.seen[snap.key]=v.t;
     try{if(XFmap(snap.key,v,zid))return}catch(e){}/* ประกาศของที่ถูกทิ้ง ไม่แสดงเป็นแชทแมพ */
     const jm=window.__VMIN?window.__VMIN('m',snap.key,v.n,chatJoin('m',snap.key,v.m),v.t):chatJoin('m',snap.key,v.m);if(jm==null)return;/* รอบ 174: ข้อความเสียง */const line='[แผนที่] '+String(v.n||'ผู้ฝึกตน').slice(0,20)+(typeof v.tt==='string'&&v.tt&&!S.ttlOff?' ('+v.tt.slice(0,90)+')':'')+': '+jm.slice(0,2000);
     const age=Math.max(0,srvNow()-v.t);
     if(age>600000)return;
     if(age>CHAT_FRESH){const ol=line+' ('+agoTxt(age)+')';S.chat[2].push(ol);S.chat[0].push(ol);trimC();return}/* แชทเก่า ไม่พูด เก็บเข้าประวัติ */
     S.chat[2].push(line);S.chat[0].push(line);trimC();
     alertIn('map',line,age);try{if(window.__FOLCHAT)window.__FOLCHAT(String(v.n||''),jm,zid)}catch(e){}};
    const er=e=>{detach();if(isPerm(e)){CM.failed=true;say(DEVM(PERM_MSG),1)}devErr('MP chat listen',e);};
    CM.unsubs=[rd.onChildAdded(r,h,er),rd.onChildChanged(r,h,er)];
   }catch(e){detach();devErr('MP chat attach',e);}
  };
  /* ตรวจแมพทุก 2 วินาที เปลี่ยนตัวฟังเมื่ออยู่แมพใหม่นิ่งครบ 4 วินาที กันต่อใหม่ถี่ๆ ตอนเดินข้ามเขต หยุดฟังเมื่อซ่อนหน้าจอ */
  setInterval(()=>{try{
   if(window.__MP_OFF||!online())return;
   if(document.hidden){detach();detachW();return}
   if(!W.failed&&!W.on&&!W.busy)attachW();
   if(CM.failed)return;
   const z=zoneAt(S.x,S.y),id=z?z.id:'';
   if(id!==CM.stable){CM.stable=id;CM.stableN=0;return}
   if(CM.stableN<2)CM.stableN++;
   if(CM.stableN<2||CM.z===id)return;
   detach();if(id)attach(id)
  }catch(e){}},2000);
  /* แชทโลก: worldchat/{uid} ทุกคนที่ออนไลน์เห็น ฟังเฉพาะข้อความในช่วง 60 วินาทีล่าสุด ส่งได้ตลอดไม่จำกัด ยาวไม่เกิน 100 ตัวอักษร */
  const W={unsubs:[],on:false,busy:false,failed:false,lastSend:0,seen:{}};
  /* รอบ 147: ประกาศทั่วโลกจากระบบ ส่งในแชทโลกช่องของผู้ส่งเอง (ไม่ต้องวางกฎใหม่) ขึ้นต้นด้วย ANNP และข้อความต้องขึ้นต้นด้วยชื่อผู้ส่ง จึงแอบอ้างชื่อคนอื่นไม่ได้ ผู้คนในเกมไม่ตอบประกาศ */
  const ANNP='ประกาศทั่วโลก: ';HOOK.ANNP=ANNP;
  const PERM_W='Realtime Database ยังไม่อนุญาตแชทโลก ต้องเพิ่มกฎ worldchat ในหน้า Realtime Database > Rules ของ Firebase ก่อน';
  const detachW=()=>{try{W.unsubs.forEach(f=>f())}catch(e){}W.unsubs=[];W.on=false};
   CHK.push(()=>{const o=[];if(!online()||window.__MP_OFF)return o;
    if(W.unsubs.length>2)o.push('ออนไลน์: ตัวฟังแชทโลกซ้อนกัน '+W.unsubs.length);
    if(W.on!==(W.unsubs.length>0))o.push('ออนไลน์: สถานะแชทโลกไม่ตรงตัวฟัง');
    if(W.failed)o.push('ออนไลน์: แชทโลกหยุดทำงาน');
    return o});
  const attachW=async()=>{
   if(W.on||W.busy||W.failed||window.__MP_OFF)return;
   W.busy=true;
   try{
    if(!(await init()))return;
    if(W.on||document.hidden)return;
    const rd=MP.rt,u=MP.auth.currentUser;if(!u)return;
    const q=rd.query(rd.ref(MP.rdb,'worldchat'),rd.orderByChild('t'),rd.startAt(srvNow()-60000));
    const h=snap=>{
     if(snap.key===u.uid){/* รอบ 109: ข้อความของเจ้าเองที่ถึงเซิร์ฟเวอร์แล้ว ให้ผู้คนตอบได้ (ทุกเครื่องได้คำตอบเดียวกัน) */try{const v=snap.val();if(v&&typeof v.m==='string'&&v.m&&!v.m.startsWith(ANNP)&&typeof v.t==='number'&&srvNow()-v.t<CHAT_FRESH&&(W.seenOwn||0)<v.t){W.seenOwn=v.t;if(window.__NPCW108)window.__NPCW108(v.n,v.m,v.t,1)}}catch(e){}return}
     const v=snap.val();if(!v||typeof v.m!=='string'||!v.m||typeof v.t!=='number')return;
     if(v.t<srvNow()-60000)return;
     if((W.seen[snap.key]||0)>=v.t)return;W.seen[snap.key]=v.t;
     const ann=v.m.startsWith(ANNP)&&v.m.length>ANNP.length&&v.m.slice(ANNP.length).startsWith(String(v.n||'ผู้ฝึกตน').slice(0,20));
     const jm=ann?v.m.slice(ANNP.length):(window.__VMIN?window.__VMIN('w',snap.key,v.n,chatJoin('w',snap.key,v.m),v.t):chatJoin('w',snap.key,v.m));if(jm==null)return;/* รอบ 174: ข้อความเสียง */const line=ann?'[ประกาศโลก] '+jm.slice(0,200):'[โลก] '+String(v.n||'ผู้ฝึกตน').slice(0,20)+(typeof v.tt==='string'&&v.tt&&!S.ttlOff?' ('+v.tt.slice(0,90)+')':'')+': '+jm.slice(0,2000);
     const age=Math.max(0,srvNow()-v.t);
     if(age>600000)return;
     if(age>CHAT_FRESH){const ol=line+' ('+agoTxt(age)+')';S.chat[1].push(ol);S.chat[0].push(ol);trimC();return}/* แชทเก่า ไม่พูด เก็บเข้าประวัติ */
     S.chat[1].push(line);S.chat[0].push(line);trimC();
     alertIn('world',line,age);try{if(!ann&&window.__NPCW108)window.__NPCW108(v.n,jm,v.t,0)}catch(e){}};
    const er=e=>{detachW();if(isPerm(e)){W.failed=true;say(DEVM(PERM_W),1)}devErr('MP world listen',e);};
    W.unsubs=[rd.onChildAdded(q,h,er),rd.onChildChanged(q,h,er)];W.on=true;
   }catch(e){detachW();devErr('MP world attach',e);}
   finally{W.busy=false}
  };
  const sendW=async(text,q)=>{
   try{
    if(!(await init()))return say('ส่งแชทโลกไม่สำเร็จ ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ',1);
    const u=MP.auth.currentUser;if(!u)return;
    const rd=MP.rt,rf=rd.ref(MP.rdb,'worldchat/'+u.uid);
    await rd.set(rf,{n:String(S.pname||'ผู้ฝึกตน').slice(0,20),tt:String((window.__CS100&&window.__CS100.tt&&window.__CS100.tt())||(S.title?'ฉายา'+S.title:'')).slice(0,90),m:text,t:rd.serverTimestamp()});W.ok=1;
    rd.onDisconnect(rf).remove().catch(()=>{});return true;
   }catch(e){
    if(q&&isPerm(e)&&W.ok)return 'rate';/* รอบ 271: ส่งผ่านคิว ตัวคิวลองใหม่เอง */
    if(isPerm(e)&&W.ok){say('เซิร์ฟเวอร์ยังจำกัดความถี่แชทโลก ข้อความนี้ไม่ถูกส่ง รอสักครู่แล้วส่งใหม่',1)}else if(isPerm(e)){W.failed=true;say(DEVM(PERM_W),1)}else say('ส่งแชทโลกไม่สำเร็จ ลองใหม่ภายหลัง',1);
    devErr('MP world send',e);
   }
  };
  /* รอบ 147: ส่งประกาศ เงียบเมื่อไม่สำเร็จ (ไม่พูดข้อความเตือนแชทให้สับสน) ติดตัวจำกัดความถี่แชทโลก 1.5 วินาที รอ 2 วินาทีแล้วลองใหม่ได้อีก 2 ครั้ง เก็บสำเนาไว้ในประวัติแชทโลกของผู้ส่งเอง */
  HOOK.wAnn=async(text,tries)=>{try{tries=tries|0;const t=ANNP+String(text||'').slice(0,130-ANNP.length);if(t.length<=ANNP.length)return false;if(window.__MP_OFF||!(await init()))return false;const u=MP.auth.currentUser;if(!u)return false;
    const rd=MP.rt,rf=rd.ref(MP.rdb,'worldchat/'+u.uid);await rd.set(rf,{n:String(S.pname||'ผู้ฝึกตน').slice(0,20),m:t,t:rd.serverTimestamp()});rd.onDisconnect(rf).remove().catch(()=>{});
    const line='[ประกาศโลก] '+t.slice(ANNP.length);S.chat[1].push(line);S.chat[0].push(line);trimC();HOOK.annN=(HOOK.annN|0)+1;return true}
   catch(e){if(tries<2&&isPerm(e)){await new Promise(r=>setTimeout(r,2000));return HOOK.wAnn(text,tries+1)}HOOK.annErr=(HOOK.annErr|0)+1;return false}};
  const send=async(text,q)=>{
   try{
    if(!(await init()))return say('ส่งแชทแมพไม่สำเร็จ ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ',1);
    const u=MP.auth.currentUser;if(!u)return;
    const rd=MP.rt,z=zoneAt(S.x,S.y),zk=safeK(z?z.id:'');
    if(!zk)return say('ตอนนี้อยู่นอกแผนที่ แชทแมพยังไม่ได้',1);
    if(CM.sentZ&&CM.sentZ!==zk)rd.remove(rd.ref(MP.rdb,'mapchat/'+CM.sentZ+'/'+u.uid)).catch(()=>{});
    const rf=rd.ref(MP.rdb,'mapchat/'+zk+'/'+u.uid);
    await rd.set(rf,{n:String(S.pname||'ผู้ฝึกตน').slice(0,20),tt:String((window.__CS100&&window.__CS100.tt&&window.__CS100.tt())||(S.title?'ฉายา'+S.title:'')).slice(0,90),m:text,t:rd.serverTimestamp()});CM.ok=1;
    rd.onDisconnect(rf).remove().catch(()=>{});
    CM.sentZ=zk;try{if(window.__FOLCHAT)window.__FOLCHAT(String(S.pname||''),text,z.id)}catch(e){}try{if(window.__NPCCHAT108)window.__NPCCHAT108('map',text,z.id)}catch(e){}return true;
   }catch(e){
    if(q&&isPerm(e)&&CM.ok)return 'rate';/* รอบ 271 */
    if(isPerm(e)&&CM.ok){say('เซิร์ฟเวอร์ยังจำกัดความถี่แชทแมพ ข้อความนี้ไม่ถูกส่ง รอสักครู่แล้วส่งใหม่',1)}else if(isPerm(e)){CM.failed=true;say(DEVM(PERM_MSG),1)}else say('ส่งแชทแมพไม่สำเร็จ ลองใหม่ภายหลัง',1);
    devErr('MP chat send',e);
   }
  };
  setInterval(()=>{try{[MP,PM,CM,W].forEach(o=>{if(!o.failed){o.fT=0;return}if(!o.fT){o.fT=Date.now();return}if(Date.now()-o.fT>300000){o.failed=false;o.fT=0;if(o===MP)o.err=null}})}catch(e){}},30000);
  /* ===== ส่งของให้ผู้เล่นอื่น และของที่ทิ้งไว้ให้คนอื่นเก็บ (7 พ.ย. 2569 ตามคำสั่งผู้บงการ) =====
     ใช้ช่อง pm และ mapchat ที่มีกฎอยู่แล้ว ไม่ต้องแก้กฎ Realtime Database เพิ่ม ข้อความระบบขึ้นต้นด้วยตัวคั่นล่องหน + X ผู้เล่นไม่เห็นเป็นข้อความแชท
     1) ส่งของ (Shift+Enter): เลือกผู้เล่นที่ยืนอยู่ภายใน 5 ก้าว เลือกของและจำนวน ส่งเป็น pm  XT|รหัส|ของ|จำนวน  ผู้รับเพิ่มเข้ากระเป๋า ส่งไม่สำเร็จคืนของให้ผู้ส่ง
     2) ทิ้งของ (Delete ในกระเป๋า): ของวางที่พื้นตามเดิม (S.ground mine) ถ้าออนไลน์เจ้าของประกาศตำแหน่งผ่าน mapchat ทุก 12 วินาที  XD|รหัส,x,y,ของ,จำนวน;...
        ผู้เล่นอื่นเดินไปยืนที่จุดนั้นกด Enter ส่งคำขอเก็บ  XC|รหัส  ไปหาเจ้าของ เครื่องเจ้าของรับคำขอแรกเท่านั้น (ย้ายของออกจากพื้นก่อนตอบ ของไม่ซ้ำ) แล้วส่ง XT กลับ
        เจ้าของออฟไลน์ ของค้างอยู่ที่พื้นของเจ้าของตามเดิม ไม่หาย ผู้ขอเห็นข้อความว่าไม่ได้รับ */
  const XM='⁣X',XF_R=5,XF={rg:{},pend:{},got:{},annT:0,err:0};
  const xfNum=(v,mx)=>{const n=Math.floor(+v);return Number.isFinite(n)&&n>=1&&n<=mx?n:0};
  const xfMe=()=>{const u=MP.auth&&MP.auth.currentUser;return u?u.uid:''};
  const xfNear=()=>{try{const z=zoneAt(S.x,S.y),me=xfMe();if(!z)return[];
   return liveList().filter(v=>v&&v.id&&v.id!==me&&v.z===z.id&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Math.hypot(v.x-S.x,v.y-S.y)<=XF_R).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))}catch(e){return[]}};
  const xfPm=async(toId,text)=>{try{if(PM.failed||!(await init()))return false;const u=MP.auth.currentUser;if(!u)return false;const rd=MP.rt;
   await rd.set(rd.ref(MP.rdb,'pm/'+toId+'/'+u.uid),{n:String(S.pname||'ผู้ฝึกตน').slice(0,20),m:String(text).slice(0,120),t:rd.serverTimestamp()});return true}
   catch(e){if(isPerm(e)&&!PM.ok){PM.failed=true;say(DEVM(PERM_PM),1)}devErr('MP xfer',e);return false}};/* รอบที่ 18: เคยส่งสำเร็จแล้ว = เซิร์ฟเวอร์จำกัดความถี่ชั่วคราว ไม่ปิดข้อความส่วนตัวทั้งระบบ */
  /* ===== รอบที่ 18 (10 พ.ย. 2569) แก้บั๊กส่งของแล้วของหาย ผู้รับไม่ได้ =====
     สาเหตุ: กล่อง pm/{ผู้รับ}/{ผู้ส่ง} มีช่องเดียว ข้อความใหม่จากผู้ส่งคนเดิม (แชทส่วนตัว ส่งของชิ้นถัดไป) เขียนทับของที่ยังไม่ถูกอ่าน
       ผู้รับซ่อนแท็บหรือข้อความส่วนตัวของผู้รับหยุดทำงาน ข้อความค้างแล้วถูกทับ และผู้รับลบช่องหลังอ่านอาจลบข้อความใหม่ที่เพิ่งมาถึงไปด้วย
       ฝั่งผู้ส่งหักของออกจากกระเป๋าทันทีที่เขียนสำเร็จ โดยไม่มีทางรู้ว่าผู้รับได้จริงไหม ของจึงหายกลางทาง
     แก้: ของที่ส่งถูกฝากไว้ใน S.xfOut (อยู่ในเซฟ ปิดเกมกลางทางไม่หาย) ส่งเป็น XT2 ผู้รับเพิ่มเข้ากระเป๋าแล้วตอบ XA กลับ
       ยังไม่ได้คำตอบ ส่งซ้ำทุก 6 วินาที (ผู้รับกันซ้ำด้วยรหัสที่จำไว้ในเซฟ S.xfGot) ส่งทีละรายการต่อผู้รับหนึ่งคน
       รอครบ 90 วินาที (นับเฉพาะตอนเครื่องนี้ฟังคำตอบอยู่) ลบข้อความที่ค้างแล้วคืนของ ถ้าคำตอบรับมาถึงทีหลังจริง หักของที่คืนกลับออก (S.xfCan)
       เครื่องผู้รับรุ่นเก่าไม่รู้จัก XT2 จึงไม่รับของ ผู้ส่งได้ของคืนเสมอ ไม่มีของซ้ำ ไม่มีของหาย */
  const XF_RS=6000,XF_GIVE=90000;
  const xfObj=k=>{const v=S[k];if(!v||typeof v!=='object'||Array.isArray(v))S[k]={};return S[k]};
  const xo=()=>xfObj('xfOut'),xg=()=>xfObj('xfGot'),xc=()=>xfObj('xfCan');
  const xfPrune=()=>{try{const now=Date.now(),G=xg();Object.keys(G).forEach(k=>{if(!(now-G[k]<1209600000))delete G[k]});const ks=Object.keys(G);if(ks.length>300)ks.sort((a,b)=>G[a]-G[b]).slice(0,ks.length-300).forEach(k=>delete G[k]);
   const C=xc();Object.keys(C).forEach(k=>{if(!(now-(C[k]&&C[k].t||0)<86400000))delete C[k]})}catch(e){XF.err++}};
  const xfDelSlot=async toId=>{try{if(!(await init()))return false;const u=MP.auth.currentUser;if(!u)return false;const rd=MP.rt;await rd.remove(rd.ref(MP.rdb,'pm/'+toId+'/'+u.uid));return true}catch(e){devErr('MP xfer del',e);return false}};
  const xfFire=async did=>{const r=xo()[did];if(!r)return false;r.tl=Date.now();r.n=(r.n||0)+1;const ok=await xfPm(r.to,XM+'T2|'+did+'|'+r.id+'|'+r.q);if(ok&&xo()[did])xo()[did].sent=1;return ok};
  const xfAck=(to,did)=>{xfPm(to,XM+'A|'+did).then(ok=>{if(!ok)setTimeout(()=>{xfPm(to,XM+'A|'+did).catch(()=>{})},2500)}).catch(()=>{})};
  const xfAcked=(from,did)=>{try{const O=xo(),r=O[did];
   if(r&&r.to===from){delete O[did];
    if(r.k==='claim')say('มีผู้เล่นเก็บ '+shortN(r.id)+' '+r.q+' '+unitOf(r.id)+' ที่เจ้าทิ้งไว้ไปแล้ว',1);
    else{const line='ส่งของถึงมือ '+r.tn+' แล้ว: '+shortN(r.id)+' '+r.q+' '+unitOf(r.id);histPush(line);say(line,1)}
    try{save()}catch(x){}return}
   const C=xc(),c=C[did];if(!c||c.to!==from||c.back)return;c.back=1;/* คืนของไปแล้วแต่ผู้รับได้ของจริง: เอาของที่คืนออก */
   if(c.k==='claim'){const i=Array.isArray(S.ground)?S.ground.findIndex(a=>a&&a.mine&&a.did===did):-1;if(i>=0)S.ground.splice(i,1);say('ของที่เจ้าทิ้งไว้ '+shortN(c.id)+' ถูกผู้เล่นอื่นเก็บไปแล้ว',1)}
   else{const n=remN(c.id,c.q);say(c.tn+' ได้รับ '+shortN(c.id)+' ไปแล้วจริง ระบบจึงนำของที่คืนให้เจ้าออก '+n+' '+unitOf(c.id)+(n<c.q?' (ในกระเป๋าเหลือไม่พอ หักได้เท่าที่มี)':''),1)}
   try{save()}catch(x){}}catch(e){XF.err++}};
  const xfGiveUp=async did=>{const O=xo(),r=O[did];if(!r||r.cx)return;r.cx=1;
   const ok=await xfDelSlot(r.to);
   if(!O[did])return;/* คำตอบรับมาถึงระหว่างลบ */
   if(!ok){r.cx=0;r.w=XF_GIVE*.7;return}/* ลบไม่ได้ (หลุดการเชื่อมต่อ) ของยังอยู่ในกล่องรอส่ง ลองใหม่ภายหลัง */
   delete O[did];xc()[did]={to:r.to,tn:r.tn,id:r.id,q:r.q,k:r.k,t:Date.now()};
   if(r.k==='claim'&&r.g){if(!Array.isArray(S.ground))S.ground=[];S.ground.push(r.g)}else add(r.id,r.q);
   xfPrune();try{save()}catch(x){}
   say(r.k==='claim'?'ผู้เล่นที่ขอเก็บของไม่ตอบรับ '+shortN(r.id)+' ยังวางอยู่ที่พื้นตามเดิม':'ส่ง '+shortN(r.id)+' '+r.q+' '+unitOf(r.id)+' ให้ '+r.tn+' ไม่สำเร็จ ผู้รับไม่ได้ตอบรับ คืนของเข้ากระเป๋าแล้ว',1)};
  const xfPump=()=>{try{const O=xo(),ks=Object.keys(O);if(!ks.length)return;const now=Date.now();
   if(window.__MP_OFF||!online()||PM.failed)return;
   const busy={};ks.sort((a,b)=>((O[a]||{}).t0||0)-((O[b]||{}).t0||0)).forEach(did=>{const r=O[did];
    if(!r||!r.to||!I[r.id]||!xfNum(r.q,9999)){if(r&&I[r.id]&&xfNum(r.q,9999))add(r.id,xfNum(r.q,9999));delete O[did];return}
    if(busy[r.to])return;busy[r.to]=1;/* ช่องข้อความของคู่ผู้ส่งกับผู้รับมีช่องเดียว ส่งทีละรายการ */
    if(PM.on&&!document.hidden)r.w=(r.w||0)+Math.max(0,Math.min(5000,now-(r.lt||now)));r.lt=now;/* นับเวลารอเฉพาะตอนที่เครื่องนี้ฟังคำตอบอยู่ */
    if(r.cx)return;
    if(r.w>=XF_GIVE){xfGiveUp(did);return}
    if(now-(r.tl||0)>=XF_RS)xfFire(did)})}catch(e){XF.err++}};
  setInterval(xfPump,1500);
  setTimeout(()=>{try{const O=xo(),ks=Object.keys(O),now=Date.now();ks.forEach(k=>{if(O[k]){O[k].lt=now;O[k].cx=0;O[k].tl=0}});xfPrune();
   if(ks.length)say('มีของรอส่งถึงผู้เล่นอื่น '+ks.length+' รายการ ระบบจะส่งซ้ำจนผู้รับยืนยัน ถ้าไม่สำเร็จจะคืนของให้เอง',1)}catch(e){XF.err++}},6000);
  CHK.push(()=>{const o=[];try{const n=Object.keys(xo()).length;if(n>20)o.push('ส่งของ: กล่องรอส่งค้าง '+n+' รายการ');Object.keys(xo()).forEach(k=>{const r=xo()[k];if(!r||!I[r.id])o.push('ส่งของ: รายการรอส่ง '+k+' ผิดปกติ')})}catch(e){o.push('ส่งของ: ตรวจกล่องรอส่งไม่ได้')}return o});
  const xfCan=()=>{if(!online()||window.__MP_OFF)return 'ส่งของให้ผู้เล่นอื่นต้องเล่นออนไลน์ ตอนนี้ยังไม่ได้เชื่อมต่อ';if(PM.failed)return 'ข้อความส่วนตัวหยุดทำงานอยู่ ส่งของไม่ได้ในตอนนี้';if(!(S.hp>0)||!zoneAt(S.x,S.y))return 'ตอนนี้ส่งของไม่ได้';return ''};
  window.__XFG={bag:function(x){const id=x&&x.id;if(!id||id[0]==='$'||!I[id]||!S.inv.some(a=>a.id===id&&a.q>0))return say('ของชิ้นนี้ส่งให้ผู้อื่นไม่ได้');const e=xfCan();if(e)return say(e);
   const L=xfNear();if(!L.length)return say('ไม่มีผู้เล่นยืนอยู่ภายใน '+XF_R+' ก้าว เดินเข้าไปใกล้กันก่อน แล้วกด Space ที่ของชิ้นนี้ใหม่');
   const go=v=>{const s=S.inv.find(a=>a.id===id);if(!s)return say('ไม่มีของชิ้นนี้แล้ว');const nm=shortN(id),u=unitOf(id);qtyMenu('ส่ง'+nm+' ให้ '+v.n+' กี่'+u+' มี '+s.q+' '+u+' กดตัวเลขใส่จำนวนได้',s.q,u,null,n=>xfSend(v,id,n))};
   if(L.length===1)return go(L[0]);menu('ส่ง'+shortN(id)+'ให้ใคร (ไม่เกิน '+XF_R+' ก้าว)',L.map(v=>({t:String(v.n||'ผู้ฝึกตน')+' ห่าง '+Math.round(Math.hypot(v.x-S.x,v.y-S.y))+' ก้าว',v})),{ent:y=>go(y.v)})}};
  A.give=function(){const e=xfCan();if(e)return say(e);
   const L=xfNear();if(!L.length)return say('ไม่มีผู้เล่นยืนอยู่ใกล้เจ้าภายใน '+XF_R+' ก้าว เดินเข้าไปใกล้กันก่อนแล้วกด Shift Enter ใหม่ กด P ดูผู้เล่นใกล้ตัวได้');
   menu('ส่งของให้ใคร (ไม่เกิน '+XF_R+' ก้าว)',L.map(v=>({t:String(v.n||'ผู้ฝึกตน')+' ห่าง '+Math.round(Math.hypot(v.x-S.x,v.y-S.y))+' ก้าว '+rel(v.x-S.x,v.y-S.y),v})),{ent:x=>xfPick(x.v)})};
  function xfPick(v){const it=(Array.isArray(S.inv)?S.inv:[]).filter(s=>s&&I[s.id]&&s.q>0);if(!it.length)return say('ในกระเป๋าไม่มีของให้ส่ง');
   menu('เลือกของที่จะส่งให้ '+String(v.n||'ผู้ฝึกตน'),it.map(s=>({t:shortN(s.id)+' จำนวน '+s.q,id:s.id})),{ent:x=>{const s=S.inv.find(a=>a.id===x.id);if(!s)return say('ไม่มีของชิ้นนี้แล้ว');const nm=shortN(x.id),u=unitOf(x.id);
    qtyMenu('ส่ง'+nm+' ให้ '+v.n+' กี่'+u+' มี '+s.q+' '+u+' กดตัวเลขใส่จำนวนได้',s.q,u,null,n=>conf('ส่ง'+nm+' '+n+' '+u+' ให้ '+v.n+' ใช่ไหม',()=>xfSend(v,x.id,n)))}})}
  async function xfSend(v,id,n){const e=xfCan();mode='play';mn=null;if(e)return say(e);
   if(!xfNear().some(a=>a.id===v.id))return say('ส่งไม่ได้ '+v.n+' อยู่ห่างเกิน '+XF_R+' ก้าวแล้ว เดินเข้าไปใกล้กันก่อน');
   const s=S.inv.find(a=>a.id===id);if(!s||!I[id])return say('ไม่มีของชิ้นนี้แล้ว');n=Math.min(Math.floor(Number(n)),s.q,9999);if(!(n>=1))return say('ยกเลิก จำนวนไม่ถูกต้อง');
   if(Date.now()-(XF.lastSend||0)<3000)return say('ส่งของถี่เกินไป รอสักครู่');XF.lastSend=Date.now();
   n=remN(id,n);if(!(n>=1))return say('ส่งไม่ได้ ของไม่พอ');
   const did='g'+Math.random().toString(36).slice(2,8),tn=String(v.n||'ผู้ฝึกตน').slice(0,20);
   xo()[did]={to:v.id,tn,id,q:n,t0:Date.now(),tl:0,n:0,w:0,lt:Date.now(),k:'give'};try{save()}catch(x){}/* ฝากไว้ในกล่องรอส่งก่อน (อยู่ในเซฟ) */
   const ok=await xfFire(did);
   if(!ok&&xo()[did]&&!xo()[did].sent){delete xo()[did];add(id,n);try{save()}catch(x){}return say('ส่งไม่สำเร็จ '+shortN(id)+' คืนเข้ากระเป๋าแล้ว',1)}
   try{save()}catch(x){}const line='ส่งของ: '+shortN(id)+' '+n+' '+unitOf(id)+' ให้ '+tn;histPush(line);if(xo()[did])say(line+' แล้ว รอผู้รับยืนยัน',1)}
  /* ผู้รับ: ข้อความ pm ที่เป็นข้อความระบบ (คืนค่าจริง = จัดการแล้ว ไม่แสดงเป็นแชท) */
  const XFpm=(from,v)=>{try{const m=String(v.m||'');if(m.charAt(0)!=='⁣'||m.charAt(1)!=='X')return false;
   const p=m.slice(2).split('|'),k=p[0],pn=String(v.n||'ผู้ฝึกตน').slice(0,20);
   if(k==='T'||k==='T2'){const did=String(p[1]||'').slice(0,16),id=p[2],q=xfNum(p[3],9999);const key=from+':'+did;
    if(!did||!id||!I[id]||!q)return true;/* ของที่เครื่องนี้ไม่รู้จัก ไม่ตอบรับ ผู้ส่งได้ของคืนเอง */
    const G=xg();if(XF.got[key]||G[key]){if(k==='T2')xfAck(from,did);return true}/* ส่งซ้ำ: ไม่เพิ่มของซ้ำ แต่ตอบรับอีกครั้ง */
    XF.got[key]=1;G[key]=Date.now();xfPrune();
    delete XF.pend[did];add(id,q);try{save()}catch(x){}
    if(k==='T2')xfAck(from,did);/* เพิ่มเข้ากระเป๋าและบันทึกก่อน แล้วจึงตอบรับ */
    const line='ได้รับ: '+shortN(id)+' '+q+' '+unitOf(id)+' จาก '+pn;histPush(line);alertIn('gift',line);return true}
   if(k==='A'){xfAcked(from,String(p[1]||'').slice(0,16));return true}
   if(k==='C'){xfClaim(from,String(p[1]||'').slice(0,16),pn);return true}
   return true}catch(e){XF.err++;return true}};
  /* เจ้าของของ: รับคำขอเก็บจากผู้เล่นที่ยืนอยู่ใกล้ของจริง คนแรกเท่านั้น */
  const xfClaim=async(from,did,name)=>{try{if(!did||!Array.isArray(S.ground))return;
   const i=S.ground.findIndex(a=>a&&a.mine&&a.did===did);if(i<0)return;const g=S.ground[i];
   const cl=liveList().find(v=>v&&v.id===from);if(!cl||!(Math.hypot(cl.x-g.x,cl.y-g.y)<=8))return;
   const id=g.id,q=xfNum(g.q,9999);if(!id||!I[id]||!q){S.ground.splice(i,1);return}
   if(xo()[did])return;S.ground.splice(i,1);/* ย้ายออกก่อนส่ง กันคำขอที่สองได้ของซ้ำ */
   xo()[did]={to:from,tn:String(name||'ผู้ฝึกตน').slice(0,20),id,q,t0:Date.now(),tl:0,n:0,w:0,lt:Date.now(),k:'claim',g};try{save()}catch(x){}/* รอบที่ 18: ฝากไว้ในกล่องรอส่ง ผู้ขอไม่ตอบรับ ของกลับไปวางที่พื้นตามเดิม */
   const ok=await xfFire(did);
   if(!ok&&xo()[did]&&!xo()[did].sent){delete xo()[did];S.ground.push(g);try{save()}catch(x){}return}
   try{save()}catch(x){}XF.force=1;xfAnn()}catch(e){XF.err++}};
  /* เจ้าของ: ประกาศตำแหน่งของที่ทิ้งไว้ในแมพที่ยืนอยู่ ทุก 12 วินาที เฉพาะตอนมีผู้เล่นอื่นอยู่ในแมพเดียวกันใกล้ๆ (ไม่เกิน 60 ก้าว) */
  const xfAnn=()=>{try{
   if(window.__MP_OFF||!online()||document.hidden||CM.failed||PM.failed||!Array.isArray(S.ground))return;
   const now=Date.now();if(now-XF.annT<(XF.force?0:5000))return;XF.force=0;const z=zoneAt(S.x,S.y),me=xfMe();if(!z||!me)return;
   const G=S.ground.filter(g=>g&&g.mine&&I[g.id]&&xfNum(g.q,9999)&&Number.isInteger(g.x)&&Number.isInteger(g.y)&&(zoneAt(g.x,g.y)||{}).id===z.id);
   if(!G.length){if(XF.had){XF.had=0;XF.annT=now;send(XM+'E|')}return}/* ของหมดแล้ว: ประกาศรายการว่างครั้งเดียว ให้คนอื่นลบออกจากรายการทันที */
   if(!liveList().some(v=>v&&v.id!==me&&v.z===z.id))return;
   XF.annT=now;G.sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y));
   const full=G.length<=3;let L=G;if(!full){XF.rot=((XF.rot||0)+3)%G.length;L=G.slice(XF.rot).concat(G.slice(0,XF.rot))}/* เกิน 3 ชิ้น หมุนประกาศทีละ 3 ชิ้น */
   let m=XM+(full?'E|':'D|'),n=0;for(const g of L){if(!g.did)g.did=Math.random().toString(36).slice(2,8);const t=[g.did,g.x,g.y,g.id,g.q].join(',');if(m.length+t.length+1>118)break;m+=(n?';':'')+t;n++;if(n>=3)break}
   if(n){XF.had=1;send(m)}}catch(e){XF.err++}};
  /* ผู้เล่นอื่น: รับประกาศของที่ถูกทิ้ง (คืนค่าจริง = ข้อความระบบ ไม่แสดงเป็นแชทแมพ) */
  const XFmap=(from,v,zid)=>{try{const m=String(v.m||'');if(m.charAt(0)!=='⁣'||m.charAt(1)!=='X')return false;
   const kd=m.charAt(2);if((kd!=='D'&&kd!=='E')||m.charAt(3)!=='|')return true;const now=Date.now();
   if(kd==='E')Object.keys(XF.rg).forEach(k=>{if(XF.rg[k]&&XF.rg[k].from===from)delete XF.rg[k]});/* E = รายการครบทั้งหมดของเจ้าของ ของที่ไม่อยู่ในรายการหายไปแล้ว */
   m.slice(4).split(';').slice(0,3).forEach(t=>{const a=t.split(','),did=a[0],x=+a[1],y=+a[2],id=a[3],q=xfNum(a[4],9999);
    if(!/^[a-z0-9]{4,10}$/.test(did)||!Number.isInteger(x)||!Number.isInteger(y)||!I[id]||!q)return;const zz=zoneAt(x,y);if(!zz||zz.id!==zid)return;
    const k=from+':'+did,e=XF.rg[k];XF.rg[k]={k,from,did,x,y,id,q,n:'',t:now,said:e?e.said:0}});
   return true}catch(e){XF.err++;return true}};
  const xfTick=()=>{try{const z=zoneAt(S.x,S.y),now=Date.now();
   Object.keys(XF.rg).forEach(k=>{const r=XF.rg[k];if(!r||now-r.t>40000||!z||(zoneAt(r.x,r.y)||{}).id!==z.id)delete XF.rg[k]});
   Object.keys(XF.rg).forEach(k=>{const r=XF.rg[k],d=Math.hypot(r.x-S.x,r.y-S.y);if(!r.said){r.said=1;
    say('มีของตกในแผนที่ '+shortN(r.id)+' '+r.q+' '+unitOf(r.id)+' ห่าง '+Math.round(d)+' ก้าว กด Shift M ดูรายการของตกแล้วเดินไปเก็บได้เลย',1)}});
      xfAnn()}catch(e){XF.err++}};
  setInterval(xfTick,1500);
  HOOK.xfDrop=()=>{XF.force=1;xfAnn();setTimeout(()=>{XF.force=1;xfAnn()},2500)};/* ทิ้งแล้วประกาศทันที และซ้ำอีกครั้งกันข้อความหลุด */
  /* เดินไปถึงของที่ผู้เล่นอื่นทิ้งไว้ = ส่งคำขอเก็บอัตโนมัติ (กด Enter ตรงจุดก็ได้) เจ้าของรับแล้วของเข้ากระเป๋าทันทีโดยไม่ต้องกดยืนยัน */
  const xfNearest=(lim)=>{let b=null,bd=lim;Object.keys(XF.rg).forEach(k=>{const r=XF.rg[k],d=Math.hypot(r.x-S.x,r.y-S.y);if(r&&d<bd&&!XF.pend[r.did]){bd=d;b=r}});return b};
  const xfAsk=b=>{delete XF.rg[b.k];const did=b.did,nm=shortN(b.id)+' '+b.q+' '+unitOf(b.id);XF.pend[did]=Date.now();
   xfPm(b.from,XM+'C|'+did).then(ok=>{if(!ok&&XF.pend[did]){delete XF.pend[did];say('ส่งคำขอเก็บไม่สำเร็จ ลองใหม่')}});
   setTimeout(()=>{if(XF.pend[did]){delete XF.pend[did];say('ไม่ได้รับ '+nm+' ของถูกคนอื่นเก็บไปก่อน หรือเจ้าของออฟไลน์ไปแล้ว')}},10000)};
  const xfAuto=()=>{try{if(PEND||!(S.hp>0)||mode!=='play'||!online()||PM.failed||window.__MP_OFF)return;const z=zoneAt(S.x,S.y);if(!z)return;
   const b=xfNearest(1.2);if(b&&(zoneAt(b.x,b.y)||{}).id===z.id)xfAsk(b)}catch(e){XF.err++}};
  setInterval(xfAuto,400);
  const _enXF=A.enter;A.enter=function(){try{if(!PEND&&S.hp>0&&mode==='play'&&online()&&!PM.failed){const b=xfNearest(1.5);if(b){xfAsk(b);return say('เก็บ '+shortN(b.id)+' '+b.q+' '+unitOf(b.id)+' กำลังเข้ากระเป๋า')}}}catch(e){XF.err++}
   return _enXF.apply(this,arguments)};
  /* ให้เมนู Shift M แสดงของที่ผู้เล่นอื่นทิ้งไว้ในแมพนี้ (ไม่บอกชื่อเจ้าของ) */
  HOOK.xfItems=()=>{try{const z=zoneAt(S.x,S.y);if(!z)return[];return Object.keys(XF.rg).map(k=>XF.rg[k]).filter(r=>r&&I[r.id]&&(zoneAt(r.x,r.y)||{}).id===z.id).map(r=>({r,x:r.x,y:r.y,n:'ของตกพื้น '+shortN(r.id)+(r.q>1?' x'+r.q:'')}))}catch(e){return[]}};
  HOOK.xfAlive=r=>{try{return !!(r&&XF.rg[r.k])}catch(e){return false}};
  window.__XF={XF,give:()=>A.give(),pm:XFpm,map:XFmap};
  /* รอบ 271: คิวส่งแชทโลก (w) และแชทแมพ (m) กฎฐานข้อมูลมีช่องเดียวต่อคน รับข้อความใหม่ได้เมื่อห่างจากข้อความก่อน 1.5 วินาที (โลก) 1 วินาที (แมพ) */
  const CQ271={w:{q:[],busy:0,last:0,gap:1650,bt:0},m:{q:[],busy:0,last:0,gap:1150,bt:0},sent:0,retry:0,drop:0};window.__CQ271=CQ271;
  const cq271=k=>{const c=CQ271[k];if(!c||c.busy||!c.q.length)return;c.busy=1;c.bt=Date.now();
   setTimeout(async()=>{const it=c.q[0];let r=false;try{r=await (k==='w'?sendW:send)(it.p,1)}catch(e){r=false}
    c.last=Date.now();
    if(r==='rate'&&it.n<3){it.n++;CQ271.retry++}
    else{c.q.shift();if(r===true)CQ271.sent++;else{CQ271.drop++;if(r==='rate')say('ข้อความแชทไม่ถูกส่ง ส่งใหม่อีกครั้ง',1)}}
    c.busy=0;c.bt=0;cq271(k)},Math.max(0,c.last+c.gap-Date.now()))};
  CHK.push(()=>{const o=[];try{['w','m'].forEach(k=>{const c=CQ271[k];if(!c||!Array.isArray(c.q)||!Number.isFinite(c.last)||!Number.isFinite(c.gap))return o.push('คิวแชท: ข้อมูลคิว '+k+' เสีย');if(c.q.length>30)o.push('คิวแชท: คิว '+k+' ยาวเกิน 30');if(c.busy&&c.bt&&Date.now()-c.bt>45000){c.busy=0;c.bt=0;o.push('คิวแชท: คิว '+k+' ค้างเกิน 45 วินาที ปลดให้แล้ว');try{cq271(k)}catch(e){}}})}catch(e){o.push('คิวแชท: ตัวตรวจพัง '+e.message)}return o});
  const _msg=msg;
  msg=function(c,t){
   if(c!==1&&c!==2)return _msg(c,t);
   const w=c===1,st=w?W:CM,max=w?100:120;/* แชทไม่จำกัด: ส่งได้ตลอด ไม่มีเวลารอระหว่างข้อความ */
   const text=String(t).replace(w?/^\[โลก\] คุณ: /:/^\[แผนที่\] คุณ: /,'').slice(0,2000);if(!w){const zz=zoneAt(S.x,S.y),z=zz?zz.id:'';if((z==='ps_in'||/^bd_(sh|hm|hr)/.test(z))){_msg(c,t);trimC();return say('อยู่ในที่ส่วนตัว แชทแผนที่ไม่มีใครได้ยิน ใช้แชทโลก (กด \\) หรือข้อความส่วนตัวแทน',1)}}
   const on=online()&&!window.__MP_OFF&&!st.failed;
   _msg(c,t);trimC();/* รอบ 95: เสียงส่งข้อความเล่นใน msg ตัวหลักแล้ว (chSend) */
   if(on){st.lastSend=Date.now();const c9=CQ271[w?'w':'m'];let f9=0;chatSplit(text,max).forEach(p=>{if(c9.q.length<30)c9.q.push({p,n:0});else{CQ271.drop++;f9=1}});cq271(w?'w':'m');if(f9)say('แชทค้างส่งเต็ม ข้อความนี้ส่งไม่ครบ รอสักครู่',1)}/* รอบ 271 (B271-01): เดิมส่งท่อนห่างกัน 1.2 วินาที แต่กฎฐานข้อมูลรับห่างกัน 1.5 วินาที (แชทโลก) ท่อนถัดไปและข้อความที่ส่งติดกันจึงถูกปฏิเสธ ตอนนี้เข้าคิว ส่งทีละข้อความตามลำดับ ถูกปฏิเสธเพราะถี่ลองใหม่ได้ 3 ครั้ง *//* ข้อความยาวเกินหนึ่งท่อน ส่งต่อกันเป็นท่อนๆ อัตโนมัติ */
   else if(st.failed)say(DEVM(w?PERM_W:PERM_MSG),1);
   else say('ออฟไลน์ ข้อความ'+(w?'แชทโลก':'แชทแมพ')+'เห็นเฉพาะตัวเอง',1)
  };
  try{TIPS.push('กดเครื่องหมายทับ / พิมพ์แชทแมพ ผู้เล่นในแมพเดียวกันเห็นข้อความของเจ้า กดเครื่องหมาย \\ พิมพ์แชทโลก ทุกคนที่ออนไลน์เห็น กด P ดูผู้เล่นใกล้เคียงในระยะ 39 ก้าว')}catch(e){}
  try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-28',c:[C_SYS],h:'แชทโลก แชทแมพ และลดข้อความที่ไม่จำเป็น',t:'แชทโลก (\\) ทุกคนที่ออนไลน์เห็นข้อความ แชทแมพ (/) เห็นเฉพาะในแมพเดียวกัน และประวัติข้อความเก็บเฉพาะเรื่องสำคัญ',x:[
   'กด / พิมพ์แชทแมพ ผู้เล่นออนไลน์ในแมพเดียวกันได้ยินข้อความทันที ส่งได้ตลอดไม่จำกัด ยาวไม่เกิน 120 ตัวอักษร หมู่บ้านลำธารใสกับทุ่งกระต่ายแต่ละทุ่งเป็นคนละแมพ',
   'กดเครื่องหมาย \\ พิมพ์แชทโลก ผู้เล่นทุกคนที่ออนไลน์เห็น ส่งได้ตลอดไม่จำกัด ยาวไม่เกิน 100 ตัวอักษร เมื่อเปิดโหมดข้อความเงียบ แชทโลกจะไม่อ่านออกเสียงแต่ยังเก็บในหมวดโลก',
   'ข้อความแชทแมพจากผู้เล่นอื่นอ่านเสมอแม้เปิดโหมดข้อความเงียบ และเก็บไว้ในหมวดแผนที่ อ่านย้อนหลังด้วยปุ่มวงเล็บเหลี่ยม',
   'ประวัติข้อความหมวดทั้งหมดและหมวดระบบ เก็บเฉพาะเรื่องสำคัญ เช่น สังหารอสูร ของที่ได้ ทะลวงขั้น ตาย บอสเกิดใหม่ รางวัล และประกาศ',
   'การเปิดกระเป๋า เลื่อนเมนู หยิบของ เปลี่ยนทิศ และผลของปุ่มทั่วไป ยังอ่านออกเสียงตามปกติ แต่ไม่เก็บลงประวัติ จึงไม่รกและเซฟเล็กลง',
   'ประวัติเก่าในเซฟถูกล้างให้เหลือเฉพาะเรื่องสำคัญอัตโนมัติตอนเข้าเกม']})}catch(e){}
 }
 /* ===== รอบที่ 11: ผู้เล่นสู้กันเอง และสนามประลองสู้ผู้เล่นจริง =====
    ส่งความเสียหาย: ผู้โจมตีเขียนลง Realtime Database ที่ pvp/{ผู้ถูกตี}/{ผู้โจมตี}/{รหัสครั้งนี้} = {d: พลังโจมตีดิบ, s: ขั้นของผู้โจมตี, n: ชื่อ, t: เวลาเซิร์ฟเวอร์}
    ผู้ถูกตีฟังเฉพาะกล่องของตัวเอง ตรวจเงื่อนไขเอง (อยู่ในสนามทั้งคู่ หรือเปิดโหมดสู้ผู้เล่นทั้งคู่และไม่ได้อยู่เขตปลอดภัย ผู้โจมตีต้องอยู่ใกล้ในข้อมูล presence) แล้วคิดป้องกัน เกราะปราณ และส่วนต่างขั้นพลังเอง แล้วลบรายการทิ้ง
    ตัวใหญ่ตีตัวเล็กได้เต็มแรง (รอบที่ 13 ยกเลิกกติกาห่าง 2 ขั้นใหญ่ ดู PVP_MAJOR_GAP) ตัวเล็กตีตัวใหญ่ดาเมจลดตามส่วนต่างขั้น (สูตรเดียวกับสู้อสูร)
    ในสนามประลอง (ห้องภายในอาคารลานประลองยุทธ์ เมืองหลวง) ทุกคนที่อยู่ในห้องเป็นศัตรูกันหมด แพ้ไม่เสียอะไร ฟื้นเลือดเต็มและเกิดใหม่ในสนาม เข้าได้ไม่จำกัดรอบ
    ต้องเพิ่มกฎ pvp ใน Realtime Database (ดู reports/rtdb-rules.json) ถ้าเซิร์ฟเวอร์ปฏิเสธ ระบบนี้เงียบเอง ลองใหม่ทุก 5 นาที ไม่กระทบระบบออนไลน์อื่น */
 {
  const PERM_PV='Realtime Database ยังไม่อนุญาตการต่อสู้ระหว่างผู้เล่น ต้องเพิ่มกฎ pvp ในหน้า Realtime Database > Rules ของ Firebase ก่อน (ดู reports/rtdb-rules.json)';
  const PVP={in:false,sub:null,busy:false,failed:false,failT:0,seen:{},hits:[],win:0,lose:0,sent:0,got:0,big:0,clamp:0,bad:0,why:{},tip:0};
  const meU=()=>MP.auth&&MP.auth.currentUser;
  const pvpMul=(as,ts)=>{as=Math.max(0,Math.floor(Number(as))||0);ts=Math.max(0,Math.floor(Number(ts))||0);const mg=majorOf(ts)-majorOf(as);if(mg>0)return Math.pow(.01,mg);const g=ts-as;return g<=NEAR_LO?1:Math.max(.02,Math.pow(.6,g-NEAR_LO))};
  /* ===== รอบที่ 13 (7 พ.ย. 2569): ผู้ขั้นสูงกว่าตีผู้ขั้นต่ำกว่าต้องตายได้ =====
     สาเหตุที่ยืนยันจากโค้ดและตัวเลข: 1) พลังโจมตีดิบเกิน 10,000,000 ตั้งแต่ขั้น 30 (วิชาแรงสุด) และขั้น 40 (โจมตีปกติ) หรือเร็วกว่านั้นเมื่อถืออาวุธชั้นสูง ซึ่งกฎ Realtime Database ปฏิเสธ
        พอถูกปฏิเสธ ระบบสู้ผู้เล่นปิดตัวเอง 5 นาที (PVP.failed) ผู้ตีเลยไม่มีเป้า 2) ผู้ตีไม่ตรวจเขตปลอดภัยของเป้า (เขตรอบประตู จุดมาถึง ตาน้ำ) แต่ฝั่งผู้ถูกตีตรวจ จึงตีแล้วไม่เป็นอะไร
        3) กติกาห่าง 2 ขั้นใหญ่ขึ้นไปบล็อกเงียบ ไม่บอกเหตุผล
     แก้: ส่งดาเมจเป็นคู่ d กับ e (ดาเมจจริง = d x 10 ยกกำลัง e, d ไม่เกิน 10,000,000 กฎเดิมใช้ได้ทันทีไม่ต้องแก้ Firebase) ผู้ตีตรวจเขตปลอดภัยของเป้าด้วยเงื่อนไขเดียวกับฝั่งผู้ถูกตี
        (ฟังก์ชันเดียวกันใช้ทั้งเลือกเป้าและพูดเหตุผล สองฝั่งจึงเข้าใจตรงกัน) ยกเลิกการบล็อกห่าง 2 ขั้นใหญ่ (PVP_MAJOR_GAP = 0 ผู้เล่นที่ไม่อยากสู้ปิดโหมดด้วย Shift+F3) และพูดเหตุผลทุกครั้งที่ตีไม่ได้
     ไม่แตะสเกลดาเมจ: pvpMul เดิมทิศถูกอยู่แล้ว ผู้ตีสูงกว่าหรือเท่าได้ 1.0 ผู้ตีต่ำกว่าลดลง ฝั่งผู้ถูกตีลดด้วยป้องกันกับเกราะปราณของตัวเองเท่านั้น ไม่มีเพดานต่อครั้งและไม่มีเลือดเหลือ 1 */
  const PVP_DMAX=1e7,PVP_EMAX=9,PVP_ACC_R=50;
  let PVP_MAJOR_GAP=0;/* 0 = ไม่จำกัดขั้นใหญ่ ตั้งเป็น 2 เพื่อกลับไปกติการอบที่ 11 (ห่างกัน 2 ขั้นใหญ่ขึ้นไปตีไม่ได้) ผู้บงการสั่งเปลี่ยนได้ */
  /* แปลงดาเมจจริงเป็นคู่ที่กฎฐานข้อมูลรับได้: d เป็นจำนวนจริงบวกไม่เกิน 10,000,000 และ e เป็นเลขชี้กำลังของ 10 (ไม่ใส่ e เมื่อเป็น 0) คืน null ถ้าไม่ใช่จำนวนจริงบวก */
  const encDmg=real=>{let m=Number(real);if(!Number.isFinite(m)||m<=0)return null;let e=0;while(m>PVP_DMAX&&e<PVP_EMAX){m/=10;e++}
   if(m>PVP_DMAX)m=PVP_DMAX;m=Math.max(1,Math.round(m));return e>0?{d:m,e}:{d:m}};
  /* ถอดรหัสฝั่งผู้ถูกตี: คืนดาเมจจริง หรือ 0 ถ้าข้อมูลผิดรูป (ฝั่งเก่าที่ไม่ส่ง e ก็ถอดได้เป็น d เดิม) */
  const decDmg=h=>{const d=Number(h&&h.d);if(!Number.isFinite(d)||d<=0||d>PVP_DMAX)return 0;const e=h.e==null?0:Number(h.e);if(!Number.isInteger(e)||e<0||e>PVP_EMAX)return 0;
   const r=d*Math.pow(10,e);return Number.isFinite(r)&&r>0?r:0};
  /* รอบ 125 (20 พ.ย. 2569): ผู้เล่นพลังรวม 4 หมื่นล้าน ตี 5 หมื่นล้าน (และกลับกัน) ไม่ลด ยืนคุยกันได้สบาย
     สาเหตุ: ความเสียหายดิบ (โจมตี x ตัวคูณวิชา) ถูกลดด้วยป้องกันแบบ 100/(100+ป้องกัน) ป้องกันระดับพันเหลือราว 2-3% แล้วผู้ที่พลังรบต่ำกว่าโดนคูณอีก (สัดส่วนพลังรบ)^3
        เลือดระดับแสนล้านกับโจมตีระดับหมื่นล้าน ตีหนึ่งครั้งได้ไม่ถึง 0.2% ของเลือด น้อยกว่าเลือดฟื้นเอง 0.4% ต่อวินาที จึงไม่มีวันตาย
        ขั้นต่ำ 3% ของเลือดต่อครั้ง (รอบ 46) ใช้เฉพาะผู้ตีที่พลังรบเท่าหรือสูงกว่า และขั้นเท่าหรือสูงกว่าเท่านั้น คนพลังสูงกว่าแต่ขั้นย่อยต่ำกว่าจึงตีไม่เข้าเหมือนกัน
     แก้: ทุกการตีผู้เล่น ความเสียหายจริง = ค่าที่มากกว่าระหว่างสูตรเดิม กับ ขั้นต่ำตามพลังรบ
        ขั้นต่ำ = เลือดสูงสุดของผู้ถูกตี x 3% (ผู้ติดตาม/สัตว์อสูร 1%) x ตัวคูณพลังรบ x ความแรงของวิชา x เกราะปราณ
        ตัวคูณพลังรบ: สูงกว่า (สัดส่วน)^2 สูงสุด 4 เท่า / ต่ำกว่า (สัดส่วน)^3 ต่ำสุด 0.5% (กฎ: สูงกว่าได้เปรียบชัด ต่ำกว่าเบาลงตามสัดส่วน)
        ความแรงของวิชา = ความเสียหายดิบที่ส่งมา เทียบกับโจมตีที่ประมาณจากพลังรบของผู้ตี (0.3 ถึง 4 เท่า) วิชาแรงจึงยังแรงกว่าตีธรรมดา
        ผู้ตีขั้นใหญ่ต่ำกว่า: x 0.01 ต่อขั้นใหญ่ (เหมือนเดิม) */
  const PF125={n:0,err:0,last:null};window.__PF125=PF125;
  const pvpFloor125=(d,att,as,base,bf,me)=>{try{const ap=+(att&&att.pw)||0,mp=me?+me.pw||0:(window.__MYPW?+window.__MYPW():0),pr=ap>0&&mp>0?ap/mp:1;/* รอบ 161: me = ค่าของผู้ถูกตีที่บอทจำลองส่งมา (ไม่ใส่ = ตัวเจ้าตอนนี้ เหมือนเดิม) */
    const pf=pr>=1?Math.min(4,pr*pr):Math.max(.005,pr*pr*pr),mg=majorOf(me?me.step:S.step)-majorOf(Math.max(0,Number(as)|0)),sf=mg>0?Math.pow(.01,mg):1;
    let sk=1;const my=me?+me.atk||0:atk();if(ap>0&&mp>0&&my>0){const ae=ap*my/mp;if(ae>0)sk=Math.min(4,Math.max(.3,(+d||0)/ae))}
    const v=(me?+me.mhp||0:mhp())*base*pf*sf*sk*(bf||1)*(.9+Math.random()*.2);PF125.n++;PF125.last={pr:Math.round(pr*1000)/1000,pf,sf,sk:Math.round(sk*100)/100,v:Math.round(v)};return Number.isFinite(v)&&v>0?v:0}catch(e){PF125.err++;return 0}};
  /* รอบ 161: สูตรความเสียหายที่ผู้ถูกตีคิดเอง ย้ายออกจาก applyHit มาเป็นฟังก์ชันเดียว (สูตรเดิมทุกขั้นตอน ลำดับการสุ่มเดิม) ให้บอทประลองจำลองในตัวตรวจ CHK เรียกสูตรเดียวกับของจริง
     รอบที่ 57: แก้บั๊กพลังรบสูงตายให้คนพลังรบต่ำ ดูพลังรบก่อน ผู้ตีพลังรบต่ำกว่า: ไม่ได้ตัวคูณขั้น และแรงลดตามกำลังสามของสัดส่วนพลังรบ (ต่ำสุด 0.5%) / ผู้ตีพลังรบเท่าหรือสูงกว่า: ตัวคูณขั้นและขั้นต่ำความเสียหาย / รอบ 125 ขั้นต่ำตามพลังรบ (pvpFloor125)
     me = ค่าของผู้ถูกตี {step def mhp pw atk bf} ไม่ใส่ = ตัวเจ้าตอนนี้ */
  const pvpDmgIn=(d,h,att,me)=>{const live=!me;if(live)me={step:S.step,def:defn(),mhp:mhp(),pw:window.__MYPW?window.__MYPW():0,atk:atk(),bf:(buff&&Date.now()<buff)?.5:1};
   const bf=me.bf,st=me.step,M=live?undefined:me,as=Math.max(0,h.s|0),ag=Math.max(0,as-st),mg=majorOf(as)-majorOf(st);let v=d*pvpMul(h.s,st)*100/(100+me.def)*bf;
   let ap=0,mp=0;try{ap=+att.pw||0;mp=me.pw}catch(e){}const pr=(ap>0&&mp>0)?ap/mp:1;
   if(pr<1){v*=Math.max(.005,pr*pr*pr);return Math.max(1,Math.round(Math.max(v,pvpFloor125(d,att,as,.03,bf,M))))}
   let up=1;if(mg>0)up=Math.min(1000,Math.pow(10,mg));else if(ag>0)up=Math.min(40,Math.pow(1.35,ag));if(pr>1)up*=Math.min(5,Math.sqrt(pr));v*=up;if(as>=st){const fr=Math.min(.45,.03+.025*ag+(mg>0?.2*mg:0));v=Math.max(v,me.mhp*fr*bf*(.9+Math.random()*.2))}return Math.max(1,Math.round(Math.max(v,pvpFloor125(d,att,as,.03,bf,M))))};
  /* ตำแหน่ง (x,y) ใช้วิชาโจมตีใส่กันไม่ได้ไหม: เงื่อนไขเดียวกับ noFightAt ของฝั่งผู้ถูกตี (เขตปลอดภัย และเขตรอบประตู จุดมาถึง ตาน้ำ ของแผนที่อสูร) แต่ใช้กับตำแหน่งของเป้า */
  const noFightXY=(x,y)=>{try{const z=zoneAt(x,y);if(!z)return true;return typeof safeAt9==='function'&&!!safeAt9(x,y)}catch(e){return true}};
  /* เหตุผลที่ตีผู้เล่น v ไม่ได้ ('' = ตีได้) ใช้ร่วมกันทั้งตัวเลือกเป้า (hostile) และตัวพูดเหตุผล (HOOK.pvpWhy)
     รหัส x = ไม่เกี่ยวข้อง (คนละเขต ข้อมูลเก่า ตัวเองอยู่เขตปลอดภัยซึ่ง strike บอกอยู่แล้ว) ไม่ต้องพูด / off = เราปิดโหมด / toff = เป้าปิดโหมด / safe = เป้าอยู่เขตปลอดภัย / gap = ห่างขั้นใหญ่เกินกำหนด */
  const pvpWhyNot0=(v,u)=>{try{
   if(!v||!u||v.id===u.uid||!Number.isFinite(v.x)||!Number.isFinite(v.y))return 'x';
   const z0=zoneAt(S.x,S.y);if(!z0||v.z!==z0.id)return 'x';
   if(!(v.t>srvNow()-45000))return 'x';/* รอบ 161: เดิม 20 วินาที คนที่ยืนนิ่งรับการตี (ส่งตำแหน่งทุก 15 วินาที หรือหน้าจอโทรศัพท์ดับ ตัวจับเวลาช้าลง) กลายเป็นเป้าที่ตีไม่ได้ชั่วขณะ คู่ต่อสู้เหมือนหายวับ ฝั่งผู้ถูกตีตรวจระยะเองอยู่แล้ว */
   {const q=window.__PWDQ?window.__PWDQ(v):null;if(q!==null)return q}/* รอบ 137: ในโลกใบเล็กสู้ได้เฉพาะคู่ประลองที่ตอบรับแล้วในลานประลอง */
   const ia=inArena(),va=inArenaAt(v.x,v.y);
   if(ia||va)return ia&&va?'':'x';
   if(/^(mj[1-5]|bd_mr[1-5]_\d+|sw[1-4]|sr[1-6][abc])$/.test(z0.id))return '';/* รอบที่ 63: สงครามสำนัก sw1 ถึง sw4 สู้ได้เสมอเหมือนดินแดนลับ *//* รอบที่ 55: ในดินแดนลับสู้ผู้เล่นได้เสมอ ปิดไม่ได้ (v.z ตรงกับเขตเราแล้วข้างบน) *//* ในสนามสู้ได้เฉพาะคนที่อยู่ในสนามด้วยกัน */
   if(noFightAt())return 'x';
   if(S.pvp!==1)return 'off';
   if(v.pv!==1)return 'toff';
   if(noFightXY(v.x,v.y))return 'safe';
   if(PVP_MAJOR_GAP>0&&v.lv>=0&&majorOf(S.step)-majorOf(v.lv)>=PVP_MAJOR_GAP)return 'gap';
   return ''}catch(e){return 'x'}};
  /* v เป็นศัตรูของเราไหม (ตัวผู้โจมตีใช้เลือกเป้า) */
  /* รอบที่ 63: โหมดสู้ 3 แบบ ใช้ทุกที่ยกเว้นสนามประลอง all = ทั้งหมดไม่ตีทีม / team = ตีเฉพาะคนที่ทำร้ายเจ้าหรือทีมก่อน / sect = ทุกคนเป็นศัตรูรวมทีม (ของตัวเองไม่นับเพราะรหัสเป็นของเรา) */
  const pvpWhyNot=(v,u)=>{const r=pvpWhyNot0(v,u);if(r!=='')return r;try{if(inArena()||(window.__PWDQ&&window.__PWDQ(v)===''))return '';const md=S.pvm==='team'||S.pvm==='sect'?S.pvm:'all';if(md==='sect')return '';const tm=!!(S.pty&&Array.isArray(S.pty.m)&&(S.pty.m.some(a=>a&&a.u===v.id)||(S.pty.m.length>1&&typeof v.tm==='string'&&v.tm===S.pty.id)));/* รอบ 122: อีกฝ่ายประกาศว่าอยู่ทีมเดียวกับเรา ถือเป็นเพื่อนร่วมทีมแม้รายชื่อในเครื่องเรายังไม่ครบ */if(tm)return 'x';if(md==='team'&&!(window.__AGGR&&window.__AGGR(v.id)))return 'x';return ''}catch(e){return 'x'}};
  const hostile=(v,u)=>pvpWhyNot(v,u)==='';HOOK.__pvw=pvpWhyNot;/* ใช้ทดสอบโหมดสู้ */
  /* รอบ 163 (ผู้บงการแจ้งบั๊ก: ส่งศิษย์เข้าสงครามสำนัก ตัวเองอยู่ข้างนอกเปิดโหมดสันติภาพ คนอื่นตีศิษย์ไม่เข้า)
     สาเหตุ: การตีผู้ติดตามตรวจที่ตัวเจ้าของ ฝั่งผู้ตีต้องเห็นเจ้าของอยู่เขตเดียวกันและเป็นศัตรู ฝั่งเจ้าของตรวจว่าผู้ตีอยู่ใกล้ตัวเจ้าของ และเจ้าของเปิดโหมดสู้ เจ้าของอยู่ข้างนอกจึงไม่มีใครตีศิษย์ได้ แต่ศิษย์ยังล่าอสูรเก็บแต้มสงครามให้เจ้าของ
     แก้: ผู้ติดตามที่อยู่ในเขตสู้ได้เสมอ (ดินแดนลับ สงครามสำนัก ดินแดนปิดผนึก ลานเลือดมาร) ถูกตีได้เสมอโดยคนที่อยู่เขตเดียวกัน ไม่ดูว่าเจ้าของอยู่ที่ไหนหรือเปิดโหมดอะไร
     ฝั่งเจ้าของตรวจตำแหน่งผู้ตีเทียบกับตัวศิษย์ (ไม่ใช่ตัวเจ้าของ) ผู้ตีที่อยู่ไกลเจ้าของ อ่านจากข้อมูลตำแหน่งทั้งเกมที่อ่านทุก 6 วินาทีอยู่แล้ว (__XPL163) เผื่อระยะอีก 40 ก้าวเพราะข้อมูลเก่ากว่า */
  const FZX163={rx:/^(mj[1-5]|bd_mr[1-5]_\d+|sw[1-4]|sr[1-6][abc])$/,acc:0,rej:0,err:0,
   pl:id=>{try{const X=window.__XPL163,v=X&&X.m&&X.m[id];return v&&srvNow()-v.t<20000?v:null}catch(e){FZX163.err++;return null}},
   ok:(fu,att)=>{try{if(!fu||!att||!FZX163.rx.test(String(fu.z))||String(att.z||'')!==String(fu.z)||![fu.x,fu.y,att.x,att.y].every(Number.isFinite))return false;return Math.hypot(att.x-fu.x,att.y-fu.y)<=PVP_ACC_R+(att.c==='glob'?40:0)}catch(e){FZX163.err++;return false}},
   foe:(zid,ou,u)=>{try{if(!FZX163.rx.test(String(zid||''))||!u||!ou||ou===u.uid||(window.__BAN93&&window.__BAN93[ou])||inArena())return false;const md=S.pvm==='team'||S.pvm==='sect'?S.pvm:'all';if(md==='sect')return true;
    if(S.pty&&Array.isArray(S.pty.m)&&S.pty.m.some(a=>a&&a.u===ou))return false;if(md==='team'&&!(window.__AGGR&&window.__AGGR(ou)))return false;return true}catch(e){FZX163.err++;return false}}};
  HOOK.fzx163=FZX163;
  const hostiles=()=>{const u=meU();if(!u||PVP.failed||window.__MP_OFF||window.__DUP||!online())return[];return liveList().filter(v=>hostile(v,u))};
  const sendTo=(to,body)=>{try{const u=meU(),rd=MP.rt;if(!u||!rd)return;
   /* ด่านสุดท้ายก่อนเขียนขึ้นฐานข้อมูล (รอบที่ 13): d ต้องเป็นจำนวนจริงบวกไม่เกิน 10,000,000 และ e (ถ้ามี) เป็นจำนวนเต็ม 0 ถึง 9
      ไม่ใช่จำนวนจริง = ไม่ส่ง (นับ PVP.bad) เกินเพดาน = บีบแล้วนับ PVP.clamp เพื่อไม่ให้กฎฐานข้อมูลปฏิเสธจนระบบสู้ผู้เล่นปิดตัว */
   if(body&&body.d!==undefined){let d=Number(body.d);const e=body.e;if(!Number.isFinite(d)||d<=0){PVP.bad++;return}
    if(d>PVP_DMAX){PVP.clamp++;d=PVP_DMAX}
    if(e!==undefined&&!(Number.isInteger(e)&&e>=0&&e<=PVP_EMAX)){PVP.bad++;return}
    const xx=body.x;body=e>0?{d,e}:{d};if(typeof xx==='string'&&xx.length<=60)body.x=xx;try{window.__PV184&&window.__PV184.sendChk(body)}catch(x){}}
   const hid=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
   return rd.set(rd.ref(MP.rdb,'pvp/'+safeK(to)+'/'+u.uid+'/'+hid),Object.assign({n:String(S.pname||'ผู้ฝึกตน').slice(0,20),s:S.step|0,t:rd.serverTimestamp()},body)).then(()=>{PVP.sent++}).catch(e=>{if(isPerm(e)){PVP.failed=true;PVP.failT=Date.now();say(DEVM(PERM_PV),1)}devErr('MP pvp send',e)})}catch(e){devErr('MP pvp send2',e)}};
  HOOK.pvpMsg=(to,x)=>{if(typeof x!=='string'||x.length>60)return;return sendTo(to,{k:1,x})};/* รอบ 137: ข้อความลานประลองโลกใบเล็ก (pwd|...) ใช้ช่อง pvp เดิม */
  /* ตัวเลือกเป้า: ศัตรูที่ใกล้ที่สุดในระยะวิชา R (คืน null ถ้าไม่มี) */
  HOOK.pvpPick=R=>{let best=null;hostiles().forEach(v=>{const d=Math.hypot(v.x-S.x,v.y-S.y);if(d<=R&&(!best||d<best.d))best=Object.assign({d},v)});
   /* รอบที่ 63: ผู้ติดตามและสัตว์อสูรของศัตรูเป็นเป้าได้ด้วย (ของตัวเองและของคนที่ไม่ใช่ศัตรูไม่อยู่ในรายการ) */try{if(HOOK.pvpUnits)HOOK.pvpUnits().forEach(T=>{if(!T||T.t==='')return;const d=Math.hypot(T.x-S.x,T.y-S.y);if(d<=R&&(!best||d<best.d))best={d,x:T.x,y:T.y,z:T.z,n:HOOK.unitLbl(T),id:'u:'+T.uid+':'+T.t,unit:T}})}catch(e){PVP.ue=(PVP.ue|0)+1}return best};
  /* คืนข้อความเหตุผล (หรือ '' ถ้าไม่มีผู้เล่นที่ตีไม่ได้อยู่ในระยะ หรือเพิ่งพูดเหตุผลเดียวกับคนเดียวกันไป 3 วินาที) */
  HOOK.pvpWhy=R=>{const u=meU();if(!u||window.__MP_OFF||window.__DUP||!online())return '';
   if(PVP.failed)return 'ระบบต่อสู้ผู้เล่นหยุดชั่วคราว ลองใหม่ภายหลัง';
   let best=null;liveList().forEach(v=>{const r=pvpWhyNot(v,u);if(!r||r==='x')return;const d=Math.hypot(v.x-S.x,v.y-S.y);if(d<=R&&(!best||d<best.d))best={d,v,r}});
   if(!best)return '';
   const n=best.v.n,now=Date.now(),key=best.r+'|'+best.v.id;if(PVP.why[key]&&now-PVP.why[key]<120000)return '';/* รอบ 122: เดิมพูดซ้ำทุก 3 วินาทีทุกครั้งที่ฟันลม ผู้เล่นบอกว่าเป็นข้อความไร้สาระ ตอนนี้บอกเหตุผลเดิมกับคนเดิมครั้งเดียวใน 2 นาที */PVP.why[key]=now;
   Object.keys(PVP.why).forEach(q=>{if(now-PVP.why[q]>60000)delete PVP.why[q]});
   return best.r==='off'?'ตี '+n+' ไม่ได้ เพราะเจ้าอยู่ในโหมดสันติภาพ กด Shift F3 เลือกโหมดสู้'
    :best.r==='toff'?'ตี '+n+' ไม่ได้ เพราะ '+n+' อยู่ในโหมดสันติภาพ'
    :best.r==='safe'?'ตี '+n+' ไม่ได้ เพราะ '+n+' ยืนอยู่ในเขตปลอดภัย'
    :'ตี '+n+' ไม่ได้ เพราะขั้นพลังของ '+n+' ต่ำกว่าเจ้ามากเกินไป'};
  /* โจมตีผู้เล่น: วิชากลุ่ม (aoe) โดนศัตรูรอบเป้าด้วย */
  /* รอบที่ 66: วิชากลุ่มโดนทั้งหมดในวง คนละเต็มแรง (ผู้เล่นศัตรู ผู้ติดตามและสัตว์อสูรของศัตรู และอสูร) ใครเลือดหรือป้องกันไม่พอก็ตาย ของตัวเองและพวกเดียวกันตามโหมดสู้ไม่โดน */
  HOOK.pvpAoe=(x,y,r,id,k,ex,zid,noMon)=>{let n=0;try{const dmg=()=>Math.max(1,Math.round(atk()*(Number(k.m)||1)*(.9+Math.random()*.2)));
    hostiles().forEach(o=>{if(o.id===ex||Math.hypot(o.x-x,o.y-y)>r)return;const b=encDmg(dmg());if(!b){PVP.bad++;return}if(b.e)PVP.big++;sendTo(o.id,b);n++});
    if(HOOK.pvpUnits)HOOK.pvpUnits().forEach(T=>{if(!T||T.t==='')return;if('u:'+T.uid+':'+T.t===ex||Math.hypot(T.x-x,T.y-y)>r)return;if(HOOK.unitSend(T,dmg(),'P',S.pname||'ผู้ฝึกตน'))n++});
    if(!noMon){const z=zid||((zoneAt(x,y)||{}).id),dead=[];MS.forEach(o=>{if(!o.dead&&o.z===z&&Math.hypot(o.x-x,o.y-y)<=r&&hitMon(o,k,1)>0){n++;if(o.hp<=0)dead.push(o)}});dead.forEach(o=>{try{kill(o)}catch(e){}})}}catch(e){PVP.ue=(PVP.ue|0)+1}return n};
  HOOK.pvpHit=(v,id,k)=>{
   const dmg=()=>Math.max(1,Math.round(atk()*(Number(k.m)||1)*(.9+Math.random()*.2)));skFx('air',id,k,{x:v.x,y:v.y});
   let sent=false;if(v&&v.unit)HOOK.unitSend(v.unit,dmg(),'P',S.pname||'ผู้ฝึกตน');else{const b=encDmg(dmg());if(b){if(b.e)PVP.big++;sendTo(v.id,b);sent=true}else PVP.bad++}
   const ex=k.aoe?HOOK.pvpAoe(S.x,S.y,aoeR(k),id,k,v.unit?'u:'+v.unit.uid+':'+v.unit.t:v.id,v.z||((zoneAt(S.x,S.y)||{}).id)):0;
   const ln=k.n+' โจมตี '+(v.unit?HOOK.unitLbl(v.unit):v.n)+(ex>0?' และโดนอีก '+ex+' เป้า':'')+' ห่าง '+Math.round(v.d)+' ก้าว';
   /* รอบ 161: ตีผู้เล่น รอผลจริงจากเครื่องผู้ถูกตี (ความเสียหายและเลือดที่เหลือ) แล้วอ่านตามแบบที่เลือก (Shift Z) ไม่ได้ผลใน 1.5 วินาที (เครื่องเขายังเป็นรุ่นเก่า) อ่านข้อความเดิม / ตีสัตว์อสูรหรือผู้ติดตามอ่านข้อความเดิม */
   if(sent){oppNote(v.id,v.n,v);repWait(v.id,k.n,ex,ln)}else if(dmgMode()!==2)say(ln);
   PVP.last=Date.now()};
  /* รอบที่ 53: หน่วยรบของศัตรูรอบตัว (ตัวผู้เล่น สัตว์อสูรที่ออกมา ผู้ติดตาม) เฉพาะเจ้าของที่เป็นศัตรูกับเราและอยู่เขตเดียวกัน */
  const UC={t:0,L:[]};
  HOOK.pvpUnits=()=>{const now=Date.now();if(now-UC.t<250)return UC.L;UC.t=now;UC.L=[];try{const u=meU();if(!u||PVP.failed||window.__MP_OFF||window.__DUP||!online())return UC.L;const z0=zoneAt(S.x,S.y);if(!z0)return UC.L;const all=HOOK.liveAll?HOOK.liveAll():[],hs={},L=[];
    all.forEach(v=>{if(!v||v.npc||v.id===u.uid||String(v.id).indexOf('~')>=0||!Number.isFinite(v.x)||!Number.isFinite(v.y))return;if(!hostile(v,u))return;hs[v.id]=v;L.push({t:'',uid:v.id,x:v.x,y:v.y,z:z0.id,n:String(v.n||'ผู้ฝึกตน'),ow:String(v.n||'ผู้ฝึกตน'),v});
     if(window.__PWDQ&&window.__PWDQ(v)!==null)return;/* รอบ 137: ประลองในโลกใบเล็กตัวต่อตัว สัตว์อสูรและผู้ติดตามไม่ร่วม */const t=v.pt;if(Array.isArray(t)&&t[6]!==1&&Number.isFinite(t[2])&&Number.isFinite(t[3])&&(t[5]|0)>0&&String(t[7]||'')===z0.id)L.push({t:'p',uid:v.id,x:t[2],y:t[3],z:z0.id,n:String(t[1]||'สัตว์อสูร').replace(/\|/g,'').slice(0,20),ow:String(v.n||'ผู้ฝึกตน'),v})});
    all.forEach(f=>{if(!f||!f.npc||!f.ow||f.z!==z0.id||!Number.isFinite(f.x)||!Number.isFinite(f.y))return;const id=String(f.id),ix=id.indexOf('~');if(ix<0)return;const ou=id.slice(0,ix),j=id.slice(ix+1);let v=hs[ou];if(!v&&FZX163.foe(z0.id,ou,u))v={id:ou,n:String(f.ow||'ผู้ฝึกตน'),fz:1};/* รอบ 163: ในเขตสู้ได้เสมอ ผู้ติดตามเป็นเป้าได้แม้เจ้าของอยู่ข้างนอกหรือเปิดโหมดสันติภาพ */if(!v||(!v.fz&&window.__PWDQ&&window.__PWDQ(v)!==null)||!/^\d{1,2}$/.test(j))return;L.push({t:'f'+j,uid:ou,x:f.x,y:f.y,z:z0.id,n:String(f.n||'ผู้ติดตาม').replace(/\|/g,'').slice(0,20),ow:String(v.n||'ผู้ฝึกตน'),rk:f.rk,v})});
    UC.L=L}catch(e){PVP.ue=(PVP.ue|0)+1}return UC.L};
  /* ส่งความเสียหายจากหน่วยรบของเรา src: p สัตว์อสูร f ผู้ติดตาม */
  HOOK.unitSend=(T,real,src,sn,j)=>{try{if(!T||!T.uid||(src!=='p'&&src!=='f'&&src!=='P'))return false;const b=encDmg(real);if(!b){PVP.bad++;return false}b.x=src+'|'+String(sn||'').replace(/\|/g,'').slice(0,20)+'|'+T.t+'|'+String(T.n||'').replace(/\|/g,'').slice(0,20);sendTo(T.uid,b);PVP.us=(PVP.us|0)+1;PVP.last=Date.now();return true}catch(e){PVP.ue=(PVP.ue|0)+1;return false}};
  /* รอบ 172: รักษาเพื่อนร่วมทีม ส่ง h|ชื่อ ไปให้คนในตี้เดียวกันในระยะ 12 ก้าว d = สัดส่วนที่ฟื้น x 10000 (ไม่เกินครึ่งหนึ่งของเลือด) ฝั่งรับตรวจว่าเป็นตี้เดียวกันและอยู่ใกล้ เกมรุ่นเก่าไม่รู้จัก h| จึงไม่รับ ไม่มีผลเสีย */
  const HL={s:0,r:0,rej:0,last:{}};window.__HL172=HL;
  HOOK.allyHeal=fr=>{const out=[];try{fr=Math.max(0,Math.min(.5,+fr||0));const u=meU(),tm=typeof window.__PTYID==='function'?String(window.__PTYID()||''):'';if(!(fr>0)||!u||!tm||!online()||window.__DUP)return out;const z=zoneAt(S.x,S.y);if(!z)return out;
    liveList().forEach(v=>{if(!v||v.id===u.uid||String(v.tm||'')!==tm||!Number.isFinite(v.x)||!Number.isFinite(v.y)||Math.hypot(v.x-S.x,v.y-S.y)>12)return;const q=zoneAt(v.x,v.y);if(!q||q.id!==z.id)return;sendTo(v.id,{d:Math.max(1,Math.round(fr*10000)),x:'h|'+String(S.pname||'ผู้ฝึกตน').replace(/\|/g,'').slice(0,20)});HL.s++;out.push(String(v.n||'เพื่อน'))})}catch(e){PVP.ue=(PVP.ue|0)+1}return out};
  const hlGot=(from,nm,h)=>{const m=/^h\|([^|]{0,24})$/.exec(String(h.x||''));if(!m){HL.rej++;return}const now=Date.now();if(now-(HL.last[from]||0)<1500){HL.rej++;return}
   const tm=typeof window.__PTYID==='function'?String(window.__PTYID()||''):'';const att=liveList().find(v=>v.id===from);if(!tm||!att||String(att.tm||'')!==tm||Math.hypot(att.x-S.x,att.y-S.y)>15){HL.rej++;return}
   const fr=Math.min(.5,decDmg(h)/10000);if(!(fr>0)||!(S.hp>0)||TB.on||window.__DUP){HL.rej++;return}HL.last[from]=now;HL.r++;
   const mx=mhp(),b=S.hp;S.hp=Math.min(mx,S.hp+Math.max(1,Math.round(mx*fr)));const extra=[];try{if(window.__PETHEAL){const t=window.__PETHEAL(fr);if(t)extra.push(t)}}catch(e){}try{if(window.__FOHEAL)window.__FOHEAL(fr).forEach(t=>extra.push(t))}catch(e){}
   try{sfx('heal')}catch(e){}say(ttl(from,m[1]||nm)+' ใช้วิชารักษาให้เจ้า ฟื้นเลือด '+Math.round(S.hp-b).toLocaleString('en-US')+' เหลือ '+Math.round(100*S.hp/mx)+' เปอร์เซ็นต์'+(extra.length?' และรักษา '+extra.join(' '):''),1)};
  HOOK.unitLbl=T=>T.t===''?T.n:T.t==='p'?'สัตว์อสูร '+T.n+' ของ '+T.ow:(T.rk==='e'?'ผู้อาวุโส ':'ศิษย์ ')+T.n+' ของ '+T.ow;
  /* จุดยืนในสนาม: ฝั่งซ้ายหรือขวาของห้อง เลือกฝั่งที่คนน้อยกว่า หันหน้าเข้าหากัน */
  const arenaSpot=()=>{const a=arenaZone();if(!a)return null;const u=meU(),r=a.r;
   const occ=u&&online()?liveList().filter(v=>v.id!==u.uid&&inArenaAt(v.x,v.y)):[];
   const mid=(r[0]+r[2])/2;let l=0,q=0;occ.forEach(v=>{if(v.x<mid)l++;else q++});
   const left=l<q||(l===q&&Math.random()<.5);
   for(let t=0;t<30;t++){const x=left?r[0]+3+Math.floor(Math.random()*5):r[2]-7+Math.floor(Math.random()*5),y=r[1]+8+Math.floor(Math.random()*7);
    if(!occ.some(v=>v.x===x&&v.y===y))return{x,y,f:left?2:6,occ:occ.length}}
   return{x:left?r[0]+5:r[2]-5,y:r[1]+11,f:left?2:6,occ:occ.length}};
  const placeMe=(x,y,f)=>{if(CAST.on)castCancel('ย้ายตำแหน่ง');posAllow(3000);S.x=x;S.y=y;S.f=f;S.alt=0;S.fl=false;S.med=false;walk=false;target=null;posNote()};
  /* ตัวบอกสถานะเข้า/ออกห้องสนามประลอง (เดินเข้าประตูอาคารก็นับว่าอยู่ในสนาม) */
  const arenaWatch=()=>{try{const now=inArena();if(now&&!PVP.in){PVP.in=true;say('ต่อสู้ผู้เล่น: เจ้าอยู่ในสนามประลอง ทุกคนในห้องนี้เป็นศัตรูกัน ใช้วิชาโจมตีใส่ผู้เล่นที่ใกล้ที่สุดในระยะได้เลย แพ้แล้วฟื้นเลือดเต็มในสนามทันที ไม่เสียอะไร คุยกับผู้ดูแลเพื่อไปยืนประจำตำแหน่งเผชิญหน้าคู่ต่อสู้ หรือออกประตูด้านล่าง')}else if(!now&&PVP.in){PVP.in=false;say('ต่อสู้ผู้เล่น: ออกจากสนามประลองแล้ว')}}catch(e){}};
  setInterval(arenaWatch,500);
  HOOK.arenaEnter=()=>{
   mode='play';
   if(TB.on)return say('ทัณฑ์สายฟ้ากำลังดำเนินอยู่ เข้าสนามประลองไม่ได้');
   if(!(S.hp>0))return say('เลือดหมด เข้าสนามประลองไม่ได้');
   const sp=arenaSpot();if(!sp)return say('ไม่พบสนามประลอง',1);
   PVP.in=true;placeMe(sp.x,sp.y,sp.f);
   say('ต่อสู้ผู้เล่น: เจ้ายืนประจำตำแหน่งในสนามประลอง หันหน้า'+DN[sp.f]+' '+(sp.occ?'ในสนามมีผู้ฝึกตนอีก '+sp.occ+' คน ทุกคนเป็นศัตรูกัน เดินเข้าไปและใช้วิชาโจมตีได้เลย':'ตอนนี้ยังไม่มีคู่ต่อสู้ รอสักครู่หรือชวนเพื่อนเข้ามา')+' แพ้ไม่เสียอะไร เข้าได้ไม่จำกัดรอบ'+(PVP.failed?' (ระบบส่งความเสียหายยังไม่พร้อม)':''));
   sfx('caparena');render()};
  HOOK.arenaExit=()=>{mode='play';
   if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะมา เข้าออกประตูไม่ได้');
   const d=W.find(w=>w.go&&w.z==='bd_arena');if(!d)return say('ไม่พบประตูทางออกสนามประลอง',1);
   if(!inArena())return say('เจ้าไม่ได้อยู่ในสนามประลอง');
   placeMe(d.go.x,d.go.y,4);PVP.in=false;say('ต่อสู้ผู้เล่น: ออกจากสนามประลองแล้ว');render()};
  /* รอบที่ 53: รับความเสียหายจากสัตว์อสูรหรือผู้ติดตามของผู้เล่นอื่น และแจ้งว่าหน่วยรบของเราสังหารได้ */
  const UXR=/^([pfKP])\|([^|]{0,24})\|(p|f\d{1,2}|)\|([^|]{0,24})$/;
  /* รอบ 155: อ่านฉายาก่อนชื่อตอนฆ่ากันและชนะประลอง (แผนเติมเกมข้อ 7) ฉายามาจากช่อง ch ในตำแหน่งออนไลน์ หาคนไม่เจอหรือไม่มีฉายา = ชื่อเดิม */
  const ttl=(id,nm)=>{try{nm=String(nm==null?'':nm);const L=liveList(),v=(id&&L.find(q=>q&&q.id===id))||(nm&&L.find(q=>q&&q.n===nm)),m=v&&/^ฉายา([^\s]{1,30})/.exec(String(v.ch||''));return m?'ฉายา'+m[1]+' '+nm:nm}catch(e){return String(nm==null?'':nm)}};HOOK.ttlN=ttl;
  CHK.push(()=>{const o=[];try{if(typeof HOOK.ttlN!=='function')o.push('รอบ 155: ตัวอ่านฉายาหาย');else{const r=HOOK.ttlN('\u0000ไม่มีคนนี้','ทดสอบ');if(r!=='ทดสอบ')o.push('รอบ 155: ตัวอ่านฉายาคืนค่าผิด '+r)}}catch(e){o.push('รอบ 155 ตัวตรวจพัง '+e.message)}return o});
  const unitHit=(from,h,nm)=>{const m=UXR.exec(h.x);if(!m){PVP.bad++;return}const now=srvNow();
   if(m[1]==='K'){if(h.k!==1)return;PVP.uk=(PVP.uk|0)+1;say('ต่อสู้ผู้เล่น: เจ้าฆ่า'+(m[3]===''?' '+ttl(from,nm):m[3]==='p'?'สัตว์อสูร '+m[2]+' ของ '+ttl(from,nm):'ผู้ติดตาม '+m[2]+' ของ '+ttl(from,nm))+' แล้ว'+(m[4]?' ด้วยมือ'+m[4]+' ของเจ้า':''),1);/* รอบที่ 64: บอกว่าเจ้าฆ่าใคร (หน่วยรบของเจ้าฆ่าก็นับว่าเจ้าฆ่า) */try{sfx('capwin')}catch(e){}return}
   if(h.k===1)return;let d=decDmg(h);if(!(d>0))return;
   /* รอบ 184: ตัวกันรัวหน่วยรบรวมทุกคน (16 ครั้งต่อวินาที นับก่อนตรวจผู้ตี) ย้ายไปนับหลังตรวจ แยกรายเจ้าของ */
   const fu=/^f\d{1,2}$/.test(m[3])&&HOOK.folFZ?HOOK.folFZ(+m[3].slice(1),m[4]):null;/* รอบ 163: ศิษย์ที่ถูกตีอยู่ในเขตสู้ได้เสมอ */
   if(window.__DUP||(TB.on&&!fu))return;
   const ia=inArena();let att=null;
   if(fu){att=liveList().find(v=>v.id===from)||FZX163.pl(from);if(!FZX163.ok(fu,att)){FZX163.rej++;return}FZX163.acc++}/* รอบ 163: ไม่ดูตำแหน่งและโหมดสู้ของเจ้าของ ดูแค่ว่าผู้ตีอยู่เขตเดียวกับศิษย์และใกล้ศิษย์ */
   else{att=liveList().find(v=>v.id===from);if(!att||Math.hypot(att.x-S.x,att.y-S.y)>PVP_ACC_R)return;
   if(window.__PWDQ&&window.__PWDQ(att)!==null)return;/* รอบ 137: ในโลกใบเล็กหน่วยรบไม่ร่วมประลอง */
   const mjz=FZX163.rx.test((zoneAt(S.x,S.y)||{}).id||'');if(mjz){if(((zoneAt(att.x,att.y)||{}).id)!==(zoneAt(S.x,S.y)||{}).id)return}else if(ia){if(!inArenaAt(att.x,att.y))return}else if(inArenaAt(att.x,att.y)||S.pvp!==1||att.pv!==1||noFightAt())return}
   if(m[1]==='P'&&m[3]==='')return;/* รอบที่ 63: P = ผู้เล่นตีหน่วยรบของเรา (ตีตัวเราใช้ทางปกติ) */{const G=window.__PV184;if(G){try{const gr=G.gate(m[3]===''?'u':'v',from,m[3],Date.now());if(gr){if(gr==='r')G.reply(from);return}const c=G.cap(d,h,att,m[1]);d=c.d;att=c.att;if(c.h)h=c.h}catch(e){G.err++}}}/* รอบ 184 */try{window.__AGG&&window.__AGG(from)}catch(e){}
   const src=(m[1]==='P'?'ผู้เล่น '+nm:(m[1]==='p'?'สัตว์อสูร ':'ผู้ติดตาม ')+m[2]+' ของ '+nm),tg=m[3];
   /* รอบที่ 64: คนที่ฆ่าคือเจ้าของหน่วยรบเสมอ บอกว่าถูกใครฆ่า และถ้าบริวารเป็นคนลงมือ บอกว่าโดยศิษย์ ผู้อาวุโส หรือสัตว์อสูรตัวไหนของเขา */
   const urk=m[1]!=='f'?'':(()=>{try{const f=(HOOK.liveAll?HOOK.liveAll():[]).find(q=>q&&q.npc&&String(q.id).split('~')[0]===from&&q.n===m[2]);return f&&f.rk==='e'?'ผู้อาวุโส':'ศิษย์'}catch(e){return 'ศิษย์'}})(),how=m[1]==='P'?'':' โดย'+(m[1]==='p'?'สัตว์อสูร ':urk+'ในสำนัก ')+m[2]+' ของเขา',nmT=ttl(from,nm),kt='ถูก '+nmT+' ฆ่า'+how;PVP.ug=(PVP.ug|0)+1;
   if(tg===''){if(!(S.hp>0))return;const bf=(buff&&Date.now()<buff)?.5:1;let pr=1;try{const ap=+att.pw||0,mp=window.__MYPW?window.__MYPW():0;if(ap>0&&mp>0)pr=ap/mp}catch(e){}const dm=Math.max(1,Math.round(Math.max(d*100/(100+defn())*bf*(pr<1?Math.max(.005,pr*pr*pr):1),pvpFloor125(d,att,h.s,.01,bf))));/* รอบที่ 57: สัตว์อสูรและผู้ติดตามของคนพลังรบต่ำกว่าตีเบาลงตามสัดส่วนพลังรบ */if(!Number.isFinite(dm))return;
    PVP.got++;if(!godOn())S.hp-=dm;medCut183();sfx('hurt');try{if(window.__PTPVP)window.__PTPVP(from,att,dm,src)}catch(e){}try{oppNote(from,nm,att)}catch(e){TRK.err++}
    if(S.hp>0){const k='u'+from;if(!PVP.why[k]||Date.now()-PVP.why[k]>1500){PVP.why[k]=Date.now();say(src+' โจมตีเจ้า '+dm+' เหลือ '+Math.floor(S.hp)+' จาก '+mhp())}return}
    PVP.kby={id:from,t:Date.now()};sendTo(from,{k:1,x:'K|'+String(S.pname||'ผู้ฝึกตน').replace(/\|/g,'').slice(0,20)+'||'+m[2]});
    if(ia){PVP.lose++;S.hp=mhp();S.qi=mqi();S.fear=0;delete S.poison;const sp=arenaSpot();if(sp)placeMe(sp.x,sp.y,sp.f);say('ต่อสู้ผู้เล่น: เจ้าพ่ายแพ้ให้'+(m[1]==='P'?'ผู้เล่น '+nmT:(m[1]==='p'?'สัตว์อสูร ':'ผู้ติดตาม ')+m[2]+' ของ '+nmT)+' ในสนามประลอง ฟื้นเลือดและปราณเต็มทันที ไม่เสียอะไร');sfx('caplose')}
    else die('ต่อสู้ผู้เล่น: เจ้า'+kt);return}
   let r=null;if(tg==='p'){if(window.__PETHIT)r=window.__PETHIT(d,src,from,nm,how)}else if(window.__FOLHIT)r=window.__FOLHIT(+tg.slice(1),m[4],d,src,from,kt);
   if(r&&r.dead)sendTo(from,{k:1,x:'K|'+String(r.n||'').replace(/\|/g,'').slice(0,20)+'|'+tg+'|'+(m[1]==='P'?'':m[2])})};
  /* รับความเสียหายจากผู้เล่น */
  const applyHit=(from,hid,h)=>{
   if(!h||typeof h!=='object'||PVP.seen[hid])return;PVP.seen[hid]=Date.now();
   const now=srvNow(),ht=typeof h.t==='number'?h.t:now;if(ht<now-15000)return;
   const nm=String(h.n||'ผู้ฝึกตน').slice(0,20);
   if(typeof h.x==='string'&&h.x.slice(0,4)==='pwd|'){try{window.__PWDMSG&&window.__PWDMSG(from,nm,h.x)}catch(e){PVP.ue=(PVP.ue|0)+1}return}/* รอบ 137 */
   if(typeof h.x==='string'&&h.x.slice(0,2)==='r|'){try{repGot(from,nm,h.x)}catch(e){REP.err++}return}/* รอบ 161: ผลการตีที่ผู้ถูกตีส่งกลับมา */
   if(typeof h.x==='string'&&h.x.slice(0,2)==='d|'){try{dnGot(from,nm,h.x)}catch(e){REP.err++}return}
   if(typeof h.x==='string'&&h.x.slice(0,2)==='h|'){try{hlGot(from,nm,h)}catch(e){PVP.ue=(PVP.ue|0)+1}return}/* รอบ 172: เพื่อนร่วมทีมรักษาให้ *//* รอบ 161: คู่ต่อสู้ตายด้วยเหตุอื่น */
   if(typeof h.x==='string'&&h.x.slice(0,2)==='q|'){try{window.__PV184&&window.__PV184.qGot(from,nm,h.x,ttl,dmgMode)}catch(e){}return}/* รอบ 184: ผู้ถูกตีแจ้งว่าการตีบางครั้งไม่เข้า */if(typeof h.x==='string'&&h.x){try{unitHit(from,h,nm)}catch(e){PVP.ue=(PVP.ue|0)+1;bugLog('ต่อสู้ผู้เล่น',e.message)}return}
   if(h.k===1&&h.a===1&&window.__PWDWIN&&window.__PWDWIN(from,nm)){try{oppDead(from)}catch(e){TRK.err++}return}/* รอบ 161: ชนะในลานประลองโลกใบเล็ก ตัวติดตามรอบอกว่าคู่ต่อสู้ไปฟื้นที่ไหน *//* รอบ 137: ชนะในลานประลองโลกใบเล็ก */
   if(h.k===1){PVP.win++;try{if(h.a!==1)cryAt(from);oppDead(from)}catch(e){TRK.err++}const nmT=ttl(from,nm),ln=h.a===1?'ต่อสู้ผู้เล่น: เจ้าชนะ '+nmT+' ในสนามประลอง (ชนะสะสม '+PVP.win+' ครั้ง)':'ต่อสู้ผู้เล่น: เจ้าฆ่า '+nmT+' แล้ว (ฆ่าสะสม '+PVP.win+' คน)';say(ln,1);sfx('capwin');return}/* รอบที่ 64: ฆ่าจริงบอกว่าเจ้าฆ่าใคร สนามประลองเป็นการประลองไม่มีใครตาย */
   const d=decDmg(h);if(!(d>0))return;
   /* รอบ 184: ตัวกันตีรัวรวมทุกผู้ตี (8 ครั้งต่อวินาที นับก่อนตรวจผู้ตี) ย้ายไปนับหลังตรวจผู้ตีครบ แยกรายผู้ตี window.__PV184.gate */
   if(!(S.hp>0)||window.__DUP||TB.on)return;
   const att=liveList().find(v=>v.id===from);if(!att||Math.hypot(att.x-S.x,att.y-S.y)>PVP_ACC_R)return;
   const ia=inArena(),mjz=/^(mj[1-5]|bd_mr[1-5]_\d+|sw[1-4]|sr[1-6][abc])$/.test((zoneAt(S.x,S.y)||{}).id||'');
   const pq=window.__PWDQ?window.__PWDQ(att):null;if(pq==='x')return;
   if(pq===''){}else if(mjz){if(((zoneAt(att.x,att.y)||{}).id)!==(zoneAt(S.x,S.y)||{}).id)return}
   else if(ia){if(!inArenaAt(att.x,att.y))return}
   else if(inArenaAt(att.x,att.y)||S.pvp!==1||att.pv!==1||noFightAt())return;
   let d184=d,att184=att,h184=h;{const G=window.__PV184;if(G){try{const gr=G.gate('p',from,'',Date.now());if(gr){if(gr==='r')G.reply(from);return}const c=G.cap(d,h,att,'');d184=c.d;att184=c.att;h184=c.h||h}catch(e){G.err++}}}/* รอบ 184: ถังโควตารายผู้ตี และเพดานตามสูตรเกม */if(!ia&&pq!=='')try{window.__AGG&&window.__AGG(from)}catch(e){}/* รอบที่ 63: จำคนที่ทำร้ายเรา (โหมดทีม) */
   const dm=pvpDmgIn(d184,h184,att184);/* รอบที่ 46: ขั้นหรือพลังห่างกันมาก ผู้ที่ต่ำกว่าโดนหนักจนฟื้นเลือดไม่ทัน */if(!Number.isFinite(dm))return;try{window.__PVPCHK&&window.__PVPCHK(dm,att184,h184)}catch(e){}
   PVP.got++;if(!godOn())S.hp-=dm;medCut183();/* ถูกตีแล้วไม่ตัดเดินอัตโนมัติและไม่ตัดการรวมพลัง */sfx('hurt');try{if(window.__PTPVP)window.__PTPVP(from,att,dm,nm)}catch(e){}
   try{repSend(from,dm);oppNote(from,nm,att)}catch(e){REP.err++}/* รอบ 161 */
   if(S.hp>0)return say(nm+' โจมตีเจ้า '+dm+' เหลือ '+Math.floor(S.hp)+' จาก '+mhp()+(PVP.tip++?'':' ถ้าไม่ต้องการสู้กับผู้เล่น กด Shift F3 เลือกโหมดสันติภาพ (ในดินแดนลับและสงครามสำนักใช้ไม่ได้)'));
   PVP.kby={id:from,t:Date.now()};/* รอบ 161: ผู้ฆ่าได้รับแจ้งแล้ว ตัวแจ้งตาย (onDie) ไม่ส่งซ้ำให้เขา */
   sendTo(from,(ia||pq==='')?{k:1,a:1}:{k:1});/* แจ้งผู้โจมตีว่าฆ่าได้ (a:1 = ชนะในสนามประลอง) */
   if(pq===''){try{window.__PWDLOSE(from,nm)}catch(e){S.hp=mhp()}}else if(ia){PVP.lose++;S.hp=mhp();S.qi=mqi();S.fear=0;delete S.poison;const sp=arenaSpot();if(sp)placeMe(sp.x,sp.y,sp.f);
    say('ต่อสู้ผู้เล่น: เจ้าพ่ายแพ้ให้ '+ttl(from,nm)+' ในสนามประลอง ฟื้นเลือดและปราณเต็มและกลับเข้าสนามได้ทันที ไม่เสียอะไร (แพ้สะสม '+PVP.lose+' ครั้ง)');sfx('caplose')}
   else die('ต่อสู้ผู้เล่น: เจ้าถูก '+ttl(from,nm)+' ฆ่า')};
  HOOK.__ah=applyHit;/* ใช้ทดสอบข้อความฆ่า */
  /* ===== รอบ 161 (22 พ.ย. 2569 ผู้บงการแจ้ง: สู้กันอยู่ดีๆ คู่ต่อสู้หายวับ ไม่รู้ด้วยซ้ำว่าใครตาย และอยากรู้ว่าตีเข้าเท่าไร) =====
     ทดสอบด้วยบอทสองตัวในเกมจริงกับเซิร์ฟเวอร์จำลอง พบ 4 สาเหตุ:
      1) ข้อความแพ้ชนะมาจากเครือข่าย เข้าคิวเบื้องหลังที่ไม่พูดตราบที่ยังกดตีอยู่ แล้วหมดอายุทิ้ง (แก้ที่ตัวพูดข้อความ CRITNOW)
      2) แพ้ในสนามประลอง ผู้แพ้ถูกพาไปยืนอีกจุดทันที ผู้ชนะฟันลมโดยไม่รู้ว่าเขาไปอยู่ไหน
      3) คู่ต่อสู้ตายเพราะอสูรหรือทัณฑ์ ออกจากแผนที่ ออฟไลน์ หรือเคลื่อนย้าย ไม่มีใครบอกอีกฝ่าย
      4) ผู้ตีไม่เคยรู้ความเสียหายจริง เพราะผู้ถูกตีเป็นคนคิดป้องกันเอง
     แก้: ผู้ถูกตีส่งผลกลับ r|ความเสียหายฐาน36|เลือดที่เหลือเปอร์เซ็นต์ / ตายด้วยเหตุอื่นส่ง d|p t m ให้คู่ต่อสู้ที่สู้กันใน 20 วินาที / ตัวติดตามคู่ต่อสู้ทุก 1 วินาที บอกเมื่อคู่ต่อสู้หาย ออกจากแผนที่ ออฟไลน์ เคลื่อนย้าย หรือฟื้น
     ใช้ช่อง pvp เดิม (k:1 พร้อม x ยาวไม่เกิน 60 ตัว) กฎฐานข้อมูลไม่ต้องแก้ เครื่องรุ่นเก่าที่ได้รับรหัสใหม่ไม่ทำอะไร
     ไม่ประกาศชื่อคนเดินเข้าใกล้หรือออกห่างตามกฎเดิม บอกเฉพาะคนที่เพิ่งสู้กับเจ้าใน 30 วินาที */
  const REP={p:{},ok:0,miss:0,orph:0,bad:0,err:0,sent:0};const TRK={t:0,err:0,van:0,said:[]};const OPP={};PVP.opp=OPP;PVP.rep=REP;PVP.trk=TRK;
  const REPX=/^r\|([0-9a-z]{1,12})\|(\d{1,3})$/,DNX=/^d\|([ptm])$/;
  const myZ=()=>{try{const z=zoneAt(S.x,S.y);return z?z.id:''}catch(e){return ''}};
  const oppNote=(id,n,v)=>{if(!id||String(id).indexOf('~')>=0)return;const now=Date.now();let o=OPP[id];if(!o){if(Object.keys(OPP).length>=40)return;o=OPP[id]={n:'',t:0,x:NaN,y:NaN,z:'',seen:0,dead:0,mz:myZ()}}
   o.n=String(n||o.n||'ผู้ฝึกตน').slice(0,24);o.t=now;o.dead=0;o.mz=myZ();if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)){o.x=v.x;o.y=v.y;o.z=String(v.z||((zoneAt(v.x,v.y)||{}).id)||'');o.seen=now}};
  const oppDead=id=>{const o=OPP[id];if(o){o.dead=Date.now();o.t=Date.now()}};
  const repSend=(to,dm)=>{if(!(dm>0)||!Number.isFinite(dm))return;const mh=mhp(),pct=mh>0?Math.max(0,Math.min(100,Math.round(Math.max(0,S.hp)/mh*100))):0;sendTo(to,{k:1,x:'r|'+Math.round(dm).toString(36)+'|'+pct});REP.sent++};
  const repWait=(id,kn,ex,ln)=>{const q=REP.p[id]||(REP.p[id]=[]),e={t:Date.now(),k:kn,ex:ex|0,ln};q.push(e);if(q.length>12)q.shift();
   setTimeout(()=>{try{const L=REP.p[id];if(!L)return;const i=L.indexOf(e);if(i<0)return;L.splice(i,1);if(!L.length)delete REP.p[id];REP.miss++;if(dmgMode()!==2)say(e.ln)}catch(x){REP.err++}},1500)};
  const repGot=(from,nm,x)=>{const m=REPX.exec(x);if(!m){REP.bad++;return}const dm=parseInt(m[1],36),pct=Math.min(100,+m[2]);if(!(dm>0)||!Number.isFinite(dm)){REP.bad++;return}
   const q=REP.p[from];if(!q||!q.length){REP.orph++;return}/* ผลของคนที่โดนวิชากลุ่มทีหลัง ไม่ได้รอไว้ ไม่อ่าน ไม่ให้ตัวเลขท่วม */const e=q.shift();if(!q.length)delete REP.p[from];REP.ok++;
   const o=OPP[from];if(o)o.t=Date.now();const md=dmgMode();if(md===2)return;window.__UIN124=performance.now()+60;
   const full=e.k+' โจมตี '+ttl(from,nm)+' '+dm+' เลือดเหลือ '+pct+' เปอร์เซ็นต์'+(e.ex>0?' และโดนอีก '+e.ex+' เป้า':'');
   if(md===1){try{window.__LOGSWAP161&&window.__LOGSWAP161(String(dm),full)}catch(x){}return say(String(dm),1,1)}
   say(full)};
  /* รอบ 162: คู่ต่อสู้ตายแล้วถูกส่งกลับลานเกิดทันที ตำแหน่งออนไลน์ของเขาย้ายไปช่องอื่น เสียงร้องตายของเขาจึงไม่มาถึงเรา (ทดสอบบอทแล้วได้ยินไม่ทุกครั้ง)
     ได้รับแจ้งว่าฆ่าได้หรือคู่ต่อสู้ตาย รอ 0.7 วินาที ถ้ายังไม่ได้ยินเสียงร้องตายของเขาจากระบบเสียงผู้เล่นอื่น เล่นเสียงชุดเดียวกันที่ตำแหน่งสุดท้ายของเขา แล้วกันไม่ให้ดังซ้ำ */
  const cryAt=id=>{try{const o=OPP[id];if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))return;const ox=o.x,oy=o.y;setTimeout(()=>{try{const SP=window.__AUDIO&&window.__AUDIO.SPA,so=SP&&SP.others&&SP.others[id],now=Date.now();
     if(so&&so.lc&&((so.lc.die||0)>now-4000||(so.lc.fdie||0)>now-4000)){REP.cryHeard=(REP.cryHeard|0)+1;return}const O=window.__ONL93,f=!!(O&&O.cur&&O.cur[id]&&O.cur[id].sx==='f'),cd=f?'fdie':'die';
     if(HOOK.plFar&&HOOK.plFar(cd,ox,oy,0,78,.6)){REP.cry=(REP.cry|0)+1;if(so&&so.lc){so.lc.die=now+5000;so.lc.fdie=now+5000}}}catch(e){TRK.err++}},700)}catch(e){TRK.err++}};
  const DNW={p:'ถูกผู้เล่นคนอื่นฆ่า',t:'ถูกทัณฑ์สายฟ้าสังหาร',m:'ถูกอสูรหรือสิ่งอื่นฆ่า'};
  const dnGot=(from,nm,x)=>{const m=DNX.exec(x);if(!m){REP.bad++;return}cryAt(from);oppDead(from);delete REP.p[from];say('ต่อสู้ผู้เล่น: '+ttl(from,nm)+' ตายแล้ว '+DNW[m[1]]+' ไม่ใช่ฝีมือเจ้า ฟื้นที่ลานเกิดของเขา')};
  HOOK.onDie=msg=>{try{const now=Date.now(),kb=PVP.kby&&now-PVP.kby.t<3000?PVP.kby.id:'',code=/ต่อสู้ผู้เล่น/.test(String(msg))?'p':/ทัณฑ์/.test(String(msg))?'t':'m';PVP.kby=null;
    Object.keys(OPP).forEach(id=>{const o=OPP[id];if(o&&!o.dead&&now-o.t<20000&&id!==kb){sendTo(id,{k:1,x:'d|'+code});REP.dn=(REP.dn|0)+1}delete OPP[id]});
    Object.keys(REP.p).forEach(k=>delete REP.p[k])}catch(e){TRK.err++}};
  const relTxt=v=>{try{const d=Math.round(Math.hypot(v.x-S.x,v.y-S.y));return ' ห่าง '+d+' ก้าว '+rel(v.x-S.x,v.y-S.y)}catch(e){return ''}};
  const trkSay=t=>{TRK.van++;TRK.said.push(t);if(TRK.said.length>20)TRK.said.shift();say(t)};
  const trkTick=()=>{TRK.t=Date.now();const now=TRK.t,zid=myZ();const ids=Object.keys(OPP);if(!ids.length)return;const all=HOOK.liveAll?HOOK.liveAll():[],O=window.__ONL93;
   ids.forEach(id=>{const o=OPP[id];if(!o){delete OPP[id];return}
    if(now-o.t>30000||o.mz!==zid){delete OPP[id];return}/* สู้กันเกิน 30 วินาทีแล้ว หรือเจ้าเองย้ายที่ ไม่ติดตามต่อ */
    const v=all.find(q=>q&&!q.npc&&q.id===id&&Number.isFinite(q.x)&&Number.isFinite(q.y)),nmT=ttl(id,o.n);
    if(o.dead){if(v&&(String(v.z)!==o.z||!Number.isFinite(o.x)||Math.hypot(v.x-o.x,v.y-o.y)>=4)){if(String(v.z)===zid)trkSay('คู่ต่อสู้ '+nmT+' ฟื้นแล้ว อยู่'+relTxt(v));delete OPP[id]}else if(now-o.dead>15000)delete OPP[id];return}/* รอบ 162: รอฟื้นนานขึ้น เครื่องช้าก็ยังบอกได้ */
    if(!v){if(o.seen&&now-o.seen>2500){const known=!!(O&&O.cur),on=!!(known&&O.cur[id]),ar=(()=>{try{return inArena()&&inArenaAt(o.x,o.y)}catch(e){return false}})();
      trkSay('คู่ต่อสู้ '+nmT+(known&&!on?' หายไปจากการเชื่อมต่อ ออกจากเกมหรืออินเทอร์เน็ตหลุด':ar?' ออกจากสนามประลองไปแล้ว':' ออกไปนอกระยะรับรู้ของเจ้าแล้ว'+(on?' ยังออนไลน์อยู่':'')));delete OPP[id]}return}
    const vz=String(v.z||((zoneAt(v.x,v.y)||{}).id)||'');
    if(vz&&vz!==zid){const zz=zoneAt(v.x,v.y);trkSay('คู่ต่อสู้ '+nmT+' ออกจากที่นี่ไปแล้ว ไปอยู่ที่ '+(zz?zz.n:'ที่อื่น'));delete OPP[id];return}
    if(Number.isFinite(o.x)&&Math.hypot(v.x-o.x,v.y-o.y)>=15&&now-o.seen<3500)trkSay('คู่ต่อสู้ '+nmT+' เคลื่อนย้ายพริบตา ตอนนี้อยู่'+relTxt(v));
    o.x=v.x;o.y=v.y;o.z=vz;o.seen=now})};
  TRK.iv=setInterval(()=>{try{trkTick()}catch(e){TRK.err++}},1000);
  /* บอทประลองจำลอง (ตัวตรวจทุก 4 วินาที): สร้างผู้ฝึกตนสมมติตามตารางขั้นพลัง ให้ตีกันด้วยสูตรเดียวกับของจริง (pvpDmgIn) ตรวจว่า ความเสียหายเป็นตัวเลขจริงทุกครั้ง พลังเท่ากันต้องจบได้ ผู้ที่แข็งแกร่งกว่าต้องฆ่าได้เร็วกว่า ผู้ที่อ่อนกว่าต้องไม่ได้เปรียบ */
  const SIM={n:0,bad:0,last:'',duel:0};PVP.sim=SIM;
  const simDuel=(as,ad,mul)=>{const ra=R[Math.min(R.length-1,as)],rd=R[Math.min(R.length-1,ad)];if(!ra||!rd)return{bad:'ไม่มีตารางขั้น'};
   const P=(a,d,h,q)=>{try{return typeof POW123==='function'?POW123(a,d,h,q):a+d*2+h/10}catch(e){return a+d*2+h/10}};
   const fA=Math.max(100,pw162Ref(as)),fD=Math.max(100,pw162Ref(ad)),aA=ra[0]*mul,aD=fA*mul,aH=ra[1]*mul,dA=rd[0],dD=fD,dH=rd[1],pwA=P(aA,aD,aH,ra[2]*mul),pwD=P(dA,dD,dH,rd[2]);/* รอบ 162: ป้องกันของบอทเท่าชุดดีที่สุดในร้านของขั้น (เดิม 0.4 เท่าของโจมตี สูงเกินจริงมาก) */
   const me={step:ad,def:dD,mhp:dH,pw:pwD,atk:dA,bf:1};let hp=dH,n=0;SIM.duel++;
   while(hp>0&&n<400){const d=Math.max(1,Math.round(aA*(.9+Math.random()*.2))),dm=pvpDmgIn(d,{s:as},{pw:pwA},me);if(!Number.isFinite(dm)||dm<1)return{bad:'ความเสียหายผิด '+dm};hp-=dm;n++}
   return{n,dead:hp<=0}};
  const simBot=k=>{const o=[];for(let i=0;i<(k||2);i++){const s=Math.floor(Math.random()*R.length),eq=simDuel(s,s,1),st=simDuel(s,s,3),wk=simDuel(s,s,.3);SIM.n++;
    [eq,st,wk].forEach(r=>{if(r.bad)o.push('บอทประลองจำลอง ขั้น '+s+': '+r.bad)});if(eq.bad||st.bad||wk.bad)continue;
    if(!eq.dead)o.push('บอทประลองจำลอง ขั้น '+s+': พลังเท่ากันตี 400 ครั้งยังไม่ตาย ประลองไม่มีวันจบ');
    else if(st.n>eq.n*1.25+2)o.push('บอทประลองจำลอง ขั้น '+s+': ผู้ที่แข็งแกร่งกว่า 3 เท่าฆ่าช้ากว่าคนพลังเท่ากัน ('+st.n+' กับ '+eq.n+' ครั้ง)');
    if(eq.dead&&wk.dead&&wk.n<eq.n*.8)o.push('บอทประลองจำลอง ขั้น '+s+': ผู้ที่อ่อนกว่าฆ่าได้เร็วกว่าคนพลังเท่ากัน ('+wk.n+' กับ '+eq.n+' ครั้ง)')}
   if(o.length){SIM.bad++;SIM.last=o[0]}return o};
  window.__PVP161={REP,TRK,OPP,SIM,simDuel,simBot,pvpDmgIn,repGot,dnGot,oppNote,trkTick};
  CHK.push(()=>{const o=[];try{
   if(typeof HOOK.onDie!=='function')o.push('รอบ 161 ต่อสู้ผู้เล่น: ตัวแจ้งคู่ต่อสู้ตอนตายหาย');
   if(Object.keys(OPP).length>40)o.push('รอบ 161 ต่อสู้ผู้เล่น: รายชื่อคู่ต่อสู้สะสมเกิน');
   const np=Object.keys(REP.p).reduce((a,k)=>a+((REP.p[k]||[]).length),0);if(np>60)o.push('รอบ 161 ต่อสู้ผู้เล่น: คิวรอผลการตีสะสมเกิน '+np);
   if(!document.hidden&&TRK.t&&Date.now()-TRK.t>6000)o.push('รอบ 161 ต่อสู้ผู้เล่น: ตัวติดตามคู่ต่อสู้หยุดทำงาน');
   if(REP.bad>5)o.push('รอบ 161 ต่อสู้ผู้เล่น: ได้รับผลการตีผิดรูป '+REP.bad+' ครั้ง');
   if(REP.err+TRK.err>5)o.push('รอบ 161 ต่อสู้ผู้เล่น: ตัวส่งผลการตีหรือตัวติดตามผิดพลาด '+(REP.err+TRK.err)+' ครั้ง');
   simBot(1).forEach(m=>o.push(m))}catch(e){o.push('รอบ 161 ตัวตรวจต่อสู้ผู้เล่นพัง '+e.message)}return o});
  (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{simBot(12).forEach(m=>is.push(m));if(typeof HOOK.onDie!=='function')is.push('รอบ 161 ต่อสู้ผู้เล่น: ตัวแจ้งคู่ต่อสู้ตอนตายหาย')}catch(e){is.push('รอบ 161 บอทประลองพัง '+e.message)}});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
   if(Object.keys(OPP).length>40){Object.keys(OPP).forEach(k=>delete OPP[k]);fx.push(['pv161o','รายชื่อคู่ต่อสู้สะสมเกิน ล้างให้แล้ว'])}
   const np=Object.keys(REP.p).reduce((a,k)=>a+((REP.p[k]||[]).length),0);if(np>60){Object.keys(REP.p).forEach(k=>delete REP.p[k]);fx.push(['pv161r','คิวรอผลการตีสะสมเกิน ล้างให้แล้ว'])}
   if(!document.hidden&&TRK.t&&Date.now()-TRK.t>6000){try{clearInterval(TRK.iv)}catch(e){}TRK.iv=setInterval(()=>{try{trkTick()}catch(e){TRK.err++}},1000);TRK.t=Date.now();fx.push(['pv161t','ตัวติดตามคู่ต่อสู้หยุดทำงาน เริ่มใหม่แล้ว'])}
   if(typeof HOOK.onDie!=='function'){fx.push(['pv161d','ตัวแจ้งคู่ต่อสู้ตอนตายหาย (ต้องรีเฟรชเกม)'])}});

  const onSnap=sn=>{try{const L=[];sn.forEach(fs=>{fs.forEach(hs=>{L.push({from:fs.key,hid:hs.key,h:hs.val(),ref:hs.ref})})});
   L.forEach(x=>{try{MP.rt.remove(x.ref).catch(()=>{})}catch(e){}try{applyHit(x.from,x.hid,x.h)}catch(e){bugLog('ต่อสู้ผู้เล่น',e.message)}})}catch(e){}};
  const attach=async()=>{
   if(PVP.sub||PVP.busy||PVP.failed||window.__MP_OFF||window.__DUP)return;PVP.busy=true;
   try{if(!(await init()))return;const u=meU();if(!u||PVP.sub)return;
    PVP.sub=MP.rt.onValue(MP.rt.ref(MP.rdb,'pvp/'+u.uid),onSnap,e=>{PVP.sub=null;if(isPerm(e)){PVP.failed=true;PVP.failT=Date.now();say(DEVM(PERM_PV),1)}devErr('MP pvp listen',e)})}
   catch(e){PVP.sub=null;devErr('MP pvp attach',e)}finally{PVP.busy=false}};
  setInterval(()=>{try{
   const n=Date.now();Object.keys(PVP.seen).forEach(k=>{if(n-PVP.seen[k]>60000)delete PVP.seen[k]});
   if(PVP.failed&&n-PVP.failT>300000){PVP.failed=false}
   if(online()&&!window.__MP_OFF)attach()}catch(e){}},3000);
  /* เปิดปิดโหมดสู้ผู้เล่นนอกสนาม: Shift+F3 */
  A.pvp=function(){S.pvp=S.pvp===1?0:1;MP.lastW=0;say('โหมดสู้ผู้เล่นนอกสนาม '+(S.pvp?'เปิด ผู้เล่นที่เปิดโหมดนี้เหมือนกันโจมตีกันได้ในเขตนอกเมือง ใช้วิชาโจมตีใส่ผู้เล่นที่ใกล้ที่สุดในระยะ ยกเว้นเขตปลอดภัย ผู้ที่ขั้นพลังสูงกว่าตีผู้ที่ต่ำกว่าได้เต็มแรง ผู้ที่ต่ำกว่าตีผู้ที่สูงกว่าได้เบามาก (สนามประลองสู้ได้เสมอ)':'ปิด เจ้าจะไม่ถูกผู้เล่นอื่นโจมตีและโจมตีผู้เล่นอื่นนอกสนามไม่ได้ (สนามประลองยังสู้ได้)'));save()};
  if(KEYS['S+F3']&&KEYS['S+F3']!=='pvp')bugLog('ต่อสู้ผู้เล่น','ปุ่ม Shift+F3 ชนกับคำสั่งอื่น: '+KEYS['S+F3']);
  KEYS['S+F3']='pvp';
  MAIN.push(['สู้ผู้เล่นนอกสนาม เปิด/ปิด (Shift+F3)','S+F3']);
  {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='โหมดสู้ผู้เล่น';b.setAttribute('aria-label','ปุ่ม เปิดปิดโหมดสู้ผู้เล่นนอกสนาม');b.onclick=()=>{if(mode==='input')return;handle({code:'F3',shiftKey:true});render()};$('pad').appendChild(b)}
  renderMob();
  CHK.push(()=>{const o=[];
   if(S.pvp!==0&&S.pvp!==1)o.push('ต่อสู้ผู้เล่น: ค่า S.pvp ผิดรูป');
   if(KEYS['S+F3']!=='pvp')o.push('ต่อสู้ผู้เล่น: ปุ่ม Shift+F3 ไม่ได้ผูกกับคำสั่ง');
   if(typeof HOOK.pvpPick!=='function'||typeof HOOK.pvpHit!=='function'||typeof HOOK.pvpWhy!=='function'||typeof HOOK.arenaEnter!=='function')o.push('ต่อสู้ผู้เล่น: ตัวโจมตีหรือประตูสนามประลองหาย');
   if(!arenaZone())o.push('สนามประลอง: ไม่พบห้องสนามประลอง');
   if(Object.keys(PVP.seen).length>2000)o.push('ต่อสู้ผู้เล่น: รายการกันซ้ำสะสมเกิน');
   if(!online()||window.__MP_OFF)return o;
   if(PVP.failed)o.push('ออนไลน์: ระบบต่อสู้ผู้เล่นหยุดทำงาน');
   return o});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
   if(S.pvp!==0&&S.pvp!==1){S.pvp=1;fx.push(['pvp0','ค่าโหมดสู้ผู้เล่นผิดรูป ตั้งเป็นเปิดแล้ว'])}
   if(Object.keys(PVP.seen).length>2000){PVP.seen={};fx.push(['pvps','รายการกันซ้ำของการต่อสู้ผู้เล่นสะสมเกิน ล้างให้แล้ว'])}
   if(inArena()&&S.fl){S.fl=false;fx.push(['pvfl','ลงจากฟ้าในสนามประลองให้แล้ว'])}});
  /* ===== รอบที่ 13: ตัวตรวจ pvpDirection กับ pvpSend และตัวซ่อม (ลงทะเบียนใน CHK ทุก 4 วินาที, selfCheck/Shift+F8 ผ่าน __R5DGH, watchdog ผ่าน __R5FXH) ===== */
  const PV_HK={pvpPick:HOOK.pvpPick,pvpHit:HOOK.pvpHit,pvpWhy:HOOK.pvpWhy,arenaEnter:HOOK.arenaEnter,arenaExit:HOOK.arenaExit};
  /* pvpDirection: สุ่ม 20 คู่ (ผู้ตี a เป้า b) ผู้ตีสูงกว่าหรือเท่าต้องได้ตัวคูณ 1.0 ผู้ตีต่ำกว่าต้องไม่เกิน 1.0 และไม่ลดลงเมื่อผู้ตีสูงขึ้น ไม่เพิ่มขึ้นเมื่อเป้าสูงขึ้น (monotonic) */
  const chkPvpDir=mulF=>{const o=[],n=R.length,mul=typeof mulF==='function'?mulF:pvpMul;let bad=0;
   for(let i=0;i<20;i++){const a=Math.floor(Math.random()*n),b=Math.floor(Math.random()*n),m=mul(a,b);
    if(!Number.isFinite(m)||m<=0||m>1||(a>=b&&m!==1)||(a<b&&m>1)){bad++;continue}
    if(a+1<n&&mul(a+1,b)<m-1e-12)bad++;
    if(b+1<n&&mul(a,b+1)>m+1e-12)bad++}
   if(bad)o.push('ต่อสู้ผู้เล่น: ตัวคูณส่วนต่างขั้นผิดทิศหรือไม่เป็นลำดับ '+bad+' จุดจาก 20 คู่');
   return o};
  /* pvpSend: การเข้ารหัสดาเมจต้องได้ d เป็นจำนวนจริงบวกไม่เกิน 10,000,000 ถอดกลับได้ใกล้เดิม และไม่เคยมีดาเมจที่ไม่ใช่จำนวนจริงหลุดมาถึงด่านส่ง (PVP.bad) หรือต้องบีบที่ด่านส่ง (PVP.clamp) */
  const chkPvpSend=(encF,decF)=>{const o=[],enc=typeof encF==='function'?encF:encDmg,dec=typeof decF==='function'?decF:decDmg;
   [1,2,999,1e7,1e7+1,2.5e7,10299520,1009352960,3.3e11].forEach(x=>{const b=enc(x);
    if(!b||!(b.d>0&&b.d<=PVP_DMAX)||(b.e!==undefined&&!(Number.isInteger(b.e)&&b.e>=1&&b.e<=PVP_EMAX)))o.push('ต่อสู้ผู้เล่น: เข้ารหัสดาเมจ '+x+' ได้ค่าที่ฐานข้อมูลไม่รับ');
    else{const r=dec(b);if(!(Math.abs(r-x)<=x*1e-6+1))o.push('ต่อสู้ผู้เล่น: ถอดรหัสดาเมจ '+x+' ได้ '+r)}});
   if([NaN,-5,0,Infinity,undefined,'abc'].some(v=>enc(v)!==null))o.push('ต่อสู้ผู้เล่น: ตัวเข้ารหัสดาเมจรับค่าที่ไม่ใช่จำนวนจริงบวก');
   if(PVP.bad>0)o.push('ต่อสู้ผู้เล่น: มีดาเมจที่ไม่ใช่จำนวนจริงถูกกันไว้ไม่ส่ง '+PVP.bad+' ครั้ง');
   if(PVP.clamp>0)o.push('ต่อสู้ผู้เล่น: ต้องบีบดาเมจที่ด่านส่ง '+PVP.clamp+' ครั้ง');
   return o};
  const c13p=[[chkPvpDir,'ทิศดาเมจต่อสู้ผู้เล่น'],[chkPvpSend,'ส่งดาเมจต่อสู้ผู้เล่น']].map(([f,nm])=>()=>{try{return f()}catch(e){return['ตัวตรวจ'+nm+'ทำงานพลาด: '+e.message]}});
  CHK.push(...c13p);
  (window.__R5DGH=window.__R5DGH||[]).push(is=>{c13p.forEach(f=>f().forEach(m=>is.push(m)))});
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
   Object.keys(PV_HK).forEach(k=>{if(typeof HOOK[k]!=='function'&&typeof PV_HK[k]==='function'){HOOK[k]=PV_HK[k];fx.push(['pvhk_'+k,'ตัวต่อสู้ผู้เล่น '+k+' หาย ใส่คืนแล้ว'])}});
   if(Object.keys(PVP.why).length>200){PVP.why={};fx.push(['pvwhy','รายการกันพูดซ้ำของเหตุผลต่อสู้ผู้เล่นสะสมเกิน ล้างให้แล้ว'])}
   if(!(PVP_MAJOR_GAP===0||(Number.isInteger(PVP_MAJOR_GAP)&&PVP_MAJOR_GAP>=1&&PVP_MAJOR_GAP<=5))){PVP_MAJOR_GAP=0;fx.push(['pvgap','ค่ากติกาขั้นใหญ่ของต่อสู้ผู้เล่นผิดรูป ตั้งเป็นไม่จำกัดแล้ว'])}
   ['big','clamp','bad','tip'].forEach(k=>{if(!Number.isFinite(PVP[k])){PVP[k]=0;fx.push(['pvn_'+k,'ตัวนับ '+k+' ของต่อสู้ผู้เล่นผิดรูป ตั้งเป็น 0 แล้ว'])}})});
  window.__PVP={PVP,pvpMul,encDmg,decDmg,pvpWhyNot,hostile,noFightXY,chkDir:chkPvpDir,chkSend:chkPvpSend,gap:v=>{if(v!==undefined)PVP_MAJOR_GAP=v;return PVP_MAJOR_GAP}};
  try{TIPS.push('กด Shift F3 เลือกโหมดสันติภาพ หรือโหมดสู้ 3 แบบ เดินเข้าอาคารลานประลองยุทธ์ในเมืองหลวงเพื่อสู้กับผู้เล่นจริงได้ไม่จำกัดรอบ แพ้ไม่เสียอะไร')}catch(e){}
  try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-06',c:[C_SYS],h:'ผู้เล่นสู้กันเอง สนามประลอง บินแล้วโจมตี',t:'ผู้เล่นโจมตีกันเองได้ สนามประลองเข้าไปสู้ผู้เล่นจริงได้ไม่จำกัด ขี่กระบี่เหาะโจมตีด้วยวิชาระยะไกลได้ อสูรระยะไกลยิงคนบนฟ้าได้',x:[
   'สนามประลอง: เดินเข้าอาคารลานประลองยุทธ์ในเมืองหลวง ทุกคนในห้องเป็นศัตรูกัน คุยกับผู้ดูแลเลือกไปยืนประจำตำแหน่ง ระบบพาไปยืนหันหน้าเข้าหาคู่ต่อสู้ ใช้วิชาโจมตีใส่คนที่ใกล้ที่สุดในระยะ แพ้แล้วฟื้นเลือดเต็มในสนามทันที ไม่เสียอะไร เข้าได้ไม่จำกัดรอบ',
   'สู้ผู้เล่นนอกสนาม: ผู้เล่นที่เปิดโหมดสู้ผู้เล่น (Shift+F3 เริ่มต้นเปิด) โจมตีกันเองได้นอกเขตปลอดภัย ดาเมจลดตามส่วนต่างขั้นพลัง ผู้ที่ขั้นสูงกว่าตีผู้ที่ขั้นต่ำกว่าได้เต็มแรง (รอบที่ 13 ยกเลิกกติกาห่าง 2 ขั้นใหญ่) ถ้าไม่อยากถูกโจมตีกด Shift+F3 ปิดโหมดสู้ผู้เล่น ตายนอกสนามเหมือนตายจากอสูร',
   'ขี่กระบี่เหาะอยู่ใช้วิชาโจมตีระยะไกลตั้งแต่ 3 ก้าวได้ วิชาประชิดตัวต้องลงพื้นก่อน เกาะหน้าผาอยู่ยังโจมตีไม่ได้',
   'อสูรระยะไกล (งูมรกตราชินี ราชสีห์เพลิงสวรรค์ วานร วิหคเพลิง) โจมตีผู้เล่นที่บินอยู่หรือปีนเขาได้จากระยะ 6 ถึง 8 ก้าว อสูรประชิดยังตีคนบนฟ้าไม่ได้',
   'ประวัติข้อความมีหมวดใหม่ ผู้เล่น (ออนไลน์ ออฟไลน์ เข้าใกล้ ผลการต่อสู้) และ ของที่ได้ (ของตก ของขวัญ ซื้อขาย ตกปลา) กดจุดหรือจุลภาคเปลี่ยนหมวด กดวงเล็บเหลี่ยมเลื่อนอ่านย้อนหลัง']})}catch(e){}
 }

}

//#endregion [game 001380]

//#region [game 001390] PATCH QUOTA แจ้งผู้เล่นเมื่อโควตาเซิร์ฟเวอร์ฟรีเต็ม (ตั้งโดยโค้ดล็อกอินหรือระบบเรดาร…

/* ===== PATCH QUOTA แจ้งผู้เล่นเมื่อโควตาเซิร์ฟเวอร์ฟรีเต็ม (ตั้งโดยโค้ดล็อกอินหรือระบบเรดาร์) ===== */
{
 let told=0;
 try{if(window.__OFFLINE_SAVE)say(isGM()?'[ผู้พัฒนา] โควตา Firestore ฟรีเต็มชั่วคราว เข้าเล่นด้วยเซฟในเครื่อง รอบนี้เซฟจะยังไม่ขึ้นเซิร์ฟเวอร์ ปิดแล้วเปิดใหม่หลังโควตารีเซ็ตตอนบ่าย 2 หรือ 3 โมงเวลาไทยเพื่อซิงก์':'รอบนี้เซฟเก็บในเครื่องนี้ก่อน ยังไม่ขึ้นเซิร์ฟเวอร์ ปิดแล้วเปิดใหม่ภายหลังเพื่อซิงก์')}catch(e){}
 setInterval(()=>{try{const q=window.__QUOTA_FULL,on=!!(q&&Date.now()-q<1800000);
  if(on&&!told){told=1;if(isGM())say('[ผู้พัฒนา] โควตา Firestore เซฟตัวละครเต็มชั่วคราว เซฟอยู่ในเครื่องก่อน ส่วนแชทและรายชื่อคนออนไลน์ใช้ Realtime Database ยังใช้ได้ตามปกติ',1)}
  else if(!on&&told){told=0}}catch(e){}},10000);
}

//#endregion [game 001390]

//#region [game 001440] รอบที่ 5 (31 ตุลาคม 2569): ขั้น 2 รวมลมปราณ กันวาร์ป กันเสกของ ตัวซ่อม ตัวตรวจ (กฎหม…

/* ===== รอบที่ 5 (31 ตุลาคม 2569): ขั้น 2 รวมลมปราณ กันวาร์ป กันเสกของ ตัวซ่อม ตัวตรวจ (กฎหมวด 1 และ 9.9 9.12) ===== */
try{
 /* 1) วิชาตามขั้นพลัง: ทุกคนมีดาบเบิกนภา (ขั้น 1 ฟันประชิด ขั้น 2 ขึ้นไปปล่อยคลื่นลมปราณ) / ถึงขั้น 2 รวมลมปราณในตันเถียนได้ ได้วิชาลมปราณกระแทก ระยะ 3 ก้าว */
 const r5Learn=()=>{if(!Array.isArray(S.known)||!Array.isArray(S.slots))return;let msg='';
  const give=(id,why)=>{S.known.push(id);const e=S.slots.indexOf(null);if(e>=0)S.slots[e]=id;msg+=why+(e>=0?' ติดตั้งที่ปุ่ม '+((e+1)%10):' กด S เพื่อติดตั้ง')+' '};
  if(!S.known.includes('skysword'))give('skysword','ได้รับวิชาดาบเบิกนภา ระยะสูงสุด 8 ก้าวเมื่อขั้นพลังสูงพอ');
  if(S.step>=1&&!S.known.includes('qiblast'))give('qiblast','รวมลมปราณในตันเถียนได้แล้ว ลมปราณอุ่นๆ ไหลเวียนมารวมที่ท้องน้อย ร่างกายเบา จิตสัมผัสไวขึ้น ได้วิชาลมปราณกระแทก ระยะ 3 ก้าว');
  if(msg)setTimeout(()=>say(msg.trim()+(S.step>=1?' ขั้น 2 ขึ้นไป เดินเร็วขึ้น 10% นั่งสมาธิฟื้นลมปราณเร็วขึ้น 20% ดาบเบิกนภาปล่อยคลื่นลมปราณได้':'')),1500)};
 r5Learn();let r5Step=S.step;setInterval(()=>{try{if(S.step!==r5Step){const up=S.step>r5Step;r5Step=S.step;if(up)r5Learn()}}catch(e){bugLog('ขั้นพลัง',e.message)}},1000);
 /* 2) กันวาร์ป: ตำแหน่งกระโดดเกิน 2 ช่องโดยไม่ได้รับอนุญาต (ไม่ผ่านการเดิน วงเวทย์ ประตู ตาย ยันต์ ผู้พัฒนา) ย้ายกลับตำแหน่งเดิม บันทึกบั๊ก */
 PG.x=S.x;PG.y=S.y;PG.on=true;
 setInterval(()=>{try{if(!PG.on)return;const dx=Math.abs(S.x-PG.x),dy=Math.abs(S.y-PG.y);if(!dx&&!dy)return;
   const valid=Number.isInteger(S.x)&&Number.isInteger(S.y)&&S.x>=0&&S.y>=0&&!!zoneAt(S.x,S.y);
   if(isGM()||Date.now()<PG.allow||(Math.max(dx,dy)<=2&&valid)){if(valid){PG.x=S.x;PG.y=S.y}return}
   PG.rev++;bugLog('กันวาร์ป','ตำแหน่งกระโดดผิดปกติจาก '+PG.x+','+PG.y+' ไป '+S.x+','+S.y+' ย้ายกลับแล้ว');S.x=PG.x;S.y=PG.y;walk=false;if(CAST.on)castCancel();render()}catch(e){bugLog('กันวาร์ป',e.message)}},100);
 /* 3) กันเสกของ: เทียบกระเป๋ากับสมุดบัญชีทุก 1 วินาที ของเพิ่มขึ้นโดยไม่ผ่าน add = ย้อนกลับ ของลดลงทางอื่น (ตัวซ่อมกระเป๋า) ปรับสมุดตาม ผู้พัฒนาทดสอบได้ */
 invSync();INVL.on=true;let invRef=S.inv;
 setInterval(()=>{try{if(!INVL.on||!Array.isArray(S.inv))return;if(S.inv!==invRef){invRef=S.inv;invSync();return}/* กระเป๋าถูกแทนทั้งใบ (โหลดเซฟ กู้เซฟสำรอง ตัวซ่อมกรองของเสีย) = ระบบทำเอง ตั้งสมุดใหม่ */const cur={};S.inv.forEach(a=>{if(a&&a.id)cur[a.id]=(cur[a.id]||0)+(Number(a.q)||0)});
   if(isGM()){INVL.m=cur;return}
   const bad=[];Object.keys(cur).forEach(id=>{const L=INVL.m[id]||0;if(cur[id]>L)bad.push([id,cur[id]-L])});
   Object.keys(INVL.m).forEach(id=>{if((cur[id]||0)<INVL.m[id])INVL.m[id]=cur[id]||0});
   if(bad.length){INVL.dupe++;bad.forEach(([id,n])=>{const s=S.inv.find(a=>a.id===id);if(s){s.q-=n;if(s.q<=0)S.inv.splice(S.inv.indexOf(s),1)}});bugLog('กันเสกของ','ของเพิ่มขึ้นโดยไม่ผ่านระบบ ย้อนกลับแล้ว',bad)}}catch(e){bugLog('กันเสกของ',e.message)}},1000);
 /* 4) ตัวซ่อมรอบที่ 5: watchdog เรียกทุก 3 วินาที */
 window.__R5FIX=()=>{const fx=[],now=Date.now();
  if(CAST.on&&now>CAST.t1+3000){CAST.on=false;clearTimeout(CAST.tm);fx.push(['cast','การรวมพลังค้างเกินเวลา ยกเลิกให้แล้ว'])}
  if(S.fear!=null&&(!Number.isFinite(S.fear)||S.fear>now+10000)){S.fear=0;fx.push(['fear','สถานะหวาดกลัวผิดปกติ ล้างให้แล้ว'])}
  if(S.poison&&(!Number.isFinite(S.poison.until)||S.poison.until>now+20000||!Number.isFinite(S.poison.dmg)||S.poison.dmg<0)){delete S.poison;fx.push(['poison','สถานะพิษผิดปกติ ล้างให้แล้ว'])}
  if(S.fl&&!S.boat&&!(S.qi>0)){S.fl=false;fx.push(['flq','ลมปราณหมดแต่ยังอยู่บนฟ้า ลงพื้นให้แล้ว'])}
  if(Array.isArray(S.ground)){const bad=g=>!g||(g.coin!=null?!(g.coin>0&&g.coin<1e9):g.gold!=null?!(g.gold>0&&g.gold<1e9):(!I[g.id]||!(Number(g.q==null?1:g.q)>0)));const n=S.ground.length;S.ground=S.ground.filter(g=>!bad(g));if(S.ground.length!==n)fx.push(['ground','ของบนพื้นเสีย '+(n-S.ground.length)+' ชิ้น นำออกแล้ว'])}
  if(!PG.on){PG.x=S.x;PG.y=S.y;PG.on=true;fx.push(['pg','ตัวกันวาร์ปหยุด เปิดใหม่แล้ว'])}
  if(!INVL.on){invSync();INVL.on=true;fx.push(['invl','สมุดบัญชีกระเป๋าหยุด เปิดใหม่แล้ว'])}
  try{const seen=new Map();MS.forEach(m=>{if(m.dead)return;if(!Number.isFinite(m.x)||!Number.isFinite(m.y)||!Number.isFinite(m.hp)){if(HOOK.aiReset)HOOK.aiReset(m,'ค่าตำแหน่งเสีย (ตัวซ่อม)');fx.push(['mon','อสูรค่าเสีย รีเซ็ตกลับจุดเกิดแล้ว']);return}
   const k=m.x+','+m.y;if(seen.has(k)){if(HOOK.aiReset)HOOK.aiReset(m,'ยืนทับตัวอื่น (ตัวซ่อม)');fx.push(['monov','อสูรยืนทับกัน ย้ายแยกแล้ว'])}else seen.set(k,m)})}catch(e){}
  (window.__R5FXH||[]).forEach(h=>{try{h(fx)}catch(e){fx.push(['hook','ตัวซ่อมย่อยพัง '+e.message])}});/* ตัวซ่อมของระบบที่เพิ่มทีหลัง ลงทะเบียนในอาร์เรย์ __R5FXH (ไม่ห่อฟังก์ชันซ้อน) */
  return fx};
 /* 5) ตัวตรวจข้อมูลรอบที่ 5 (selfCheck ตอนเริ่มเกม และ Shift+F8) */
 const BASEB={pboar:[6000,65,20],bsnake:[13000,150,40],king:[26000,400,60],lion:[130000,5300,120]};Object.keys(GV).forEach(k=>{if(GV[k].base)BASEB[k]=GV[k].base});
 window.__R5DIAG=()=>{const is=[];
  if(JSON.stringify(REACH)!==JSON.stringify([1.5,3,5,8,12,13,14,15]))is.push('ระยะโจมตีตามขั้นไม่ตรงคำสั่ง');
  [['qifist',5],['skysword',8],['thpalm',10],['qiblast',3]].forEach(([id,r])=>{if(!SK[id]||SK[id].rng!==r)is.push('วิชา '+id+' ระยะไม่ใช่ '+r+' ก้าว')});
  if(!SK.thpalm||!/^ฝ่ามืออัสนี/.test(SK.thpalm.n))is.push('วิชาฝ่ามืออัสนีชื่อไม่ถูก');
  Object.keys(SK).forEach(id=>{const k=SK[id];if(!k.passive&&qiCost(k)<1)is.push('วิชา '+id+' ไม่เสียลมปราณ');if(k.ct!=null&&!(k.ct>0&&k.ct<=3))is.push('วิชา '+id+' เวลารวมพลังผิด')});
  Object.keys(BASEB).forEach(k=>{const d=MD[k],b=BASEB[k],P=window.__MPOW||1;if(!d)return;const c=window.__BC125&&window.__BC125.L&&window.__BC125.L[k];/* รอบ 153: บอสถูกตั้งป้องกันและโจมตีใหม่ในรอบ 125 ตรวจค่าตั้งต้น (a0 d0) แทน และตรวจว่าค่าที่ตั้งยังอยู่ */if(Math.abs(d.hp-Math.round(b[0]*1.5)*P)>P||Math.abs((c?c.a0:d.atk)-b[1]*1.5*P)>P+1||(c?c.d0:d.def)!==b[2]*1.5||(c&&(d.def!==c.def||d.atk!==c.atk))||d.aspd!==1333)is.push('บอส '+k+' ไม่ใช่ 1.5 เท่า (คูณความเก่ง '+P+' เท่าแล้ว)')});
  ['re','rw','rn','rs'].forEach(id=>{const z=Z.find(a=>a.id===id);if(!z||z.cnt!==100)is.push('ทุ่ง '+id+' ไม่ได้ตั้ง 100 ตัว')});
  const M=window.__MAI;if(!M)is.push('AI อสูร: ไม่ทำงาน');else{if(M.placeFail)is.push('AI อสูร: จัดที่เกิดไม่ได้ '+M.placeFail+' ตัว');Z.forEach(z=>{if(!z.mons)return;const T=M.terr[z.id];if(!T)return is.push('AI อสูร: เขต '+z.id+' ไม่มีอาณาเขต');z.mons.forEach(k=>{if(!T[k]||!T[k].length)is.push('AI อสูร: '+k+' ในเขต '+z.id+' ไม่มีอาณาเขต')});if(z.boss){const B=M.boss[z.id];if(!B||B[2]-B[0]>14||B[3]-B[1]>14)is.push('AI อสูร: ถิ่นบอสเขต '+z.id+' เกิน 15 x 15')}})}
  try{const KN=window.__AUDIO&&window.__AUDIO.KN;if(KN&&KN.pack)['r_throll_1','r_throll_2','r_swell_1','r_swell_2','r_firechg_1','r_firechg_2','r_coldwind_1','r_iceshat_1','r_iceshat_2','r_iceshat_3','r_ring_1','r_whistle_1','r_gong_1','r_gong_2'].forEach(n=>{if(!KN.url[n])is.push('ชุดเสียงใหม่ไม่มีไฟล์ '+n)})}catch(e){is.push('ตรวจชุดเสียงใหม่ไม่ได้')}
  if(typeof HOOK.skFx!=='function')is.push('เสียงวิชา: ตะขอ skFx หาย');if(typeof HOOK.bossFx!=='function')is.push('เสียงบอส: ตะขอ bossFx หาย');
  (window.__R5DGH||[]).forEach(h=>{try{h(is)}catch(e){is.push('ตัวตรวจย่อยพัง '+e.message)}});/* ตัวตรวจของระบบที่เพิ่มทีหลัง ลงทะเบียนในอาร์เรย์ __R5DGH */
  return is};
 /* 6) ตัวตรวจเบื้องหลัง CHK: การต่อสู้ ลมปราณหลอดเดียว ขั้น 2 กันวาร์ป กันเสกของ */
 CHK.push(()=>{const o=[],now=Date.now();
  if(S.fp!=null)o.push('ลมปราณ: ยังมีพลังเหาะเก่าค้าง ต้องใช้ลมปราณหลอดเดียว');
  if(CAST.on&&now>CAST.t1+2000)o.push('ต่อสู้: รวมพลังค้างเกินเวลา');
  (S.slots||[]).forEach(id=>{if(id&&SK[id]&&!SK[id].passive&&qiCost(SK[id])<1)o.push('ต่อสู้: วิชา '+id+' ไม่เสียลมปราณ')});
  {const r=reach();if(!(r>=1.5&&r<=45))o.push('ต่อสู้: ระยะโจมตีพื้นฐานผิดปกติ '+r)}
  if(!PG.on)o.push('กันวาร์ป: ไม่ทำงาน');if(!INVL.on)o.push('กันเสกของ: ไม่ทำงาน');
  if(PG.rev>0)o.push('กันวาร์ป: เคยพบตำแหน่งกระโดดผิดปกติและย้ายกลับแล้ว ดูบันทึกบั๊กย้อนหลังในเมนูผู้พัฒนา');/* ข้อความคงที่ ตัวตรวจรายงานครั้งเดียว ไม่รายงานซ้ำทุกครั้งที่จำนวนเปลี่ยน */
  if(INVL.dupe>0)o.push('กันเสกของ: เคยพบของเพิ่มขึ้นผิดปกติและย้อนกลับแล้ว ดูบันทึกบั๊กย้อนหลังในเมนูผู้พัฒนา');
  if(S.step>=1&&!(S.known||[]).includes('qiblast'))o.push('ขั้น 2: ยังไม่ได้วิชาลมปราณกระแทก');if(!(S.known||[]).includes('skysword'))o.push('วิชา: ไม่มีดาบเบิกนภา');
  if(S.fl&&!S.boat&&!(S.qi>0))o.push('การเหาะ: ลมปราณหมดแต่ยังอยู่บนฟ้า');
  if(Array.isArray(S.ground)&&S.ground.some(g=>!g||(g.coin==null&&g.gold==null&&!I[g.id])))o.push('เก็บของ: มีของบนพื้นที่ไม่มีอยู่จริง');
  if(typeof takeGround!=='function')o.push('เก็บของ: ฟังก์ชันตรวจของก่อนเก็บหาย');return o});
 /* 7) ประกาศอัปเดตและเคล็ดลับ */
 TIPS.push('กดทักษะได้ตลอดเวลาแม้ไม่มีอสูร (ฟันลม) ทุกท่าใช้ลมปราณ ลมปราณหมดกด Z นั่งสมาธิฟื้นฟู','ระยะโจมตีขึ้นกับขั้นพลัง กด L ฟังระยะโจมตีพื้นฐาน กด S ฟังระยะของแต่ละวิชา อสูรอยู่ไกลเกินระยะตีไม่โดน',
  'บอสคำรามแล้วเจ้าจะหวาดกลัว 3 วินาที ใช้วิชาโจมตีไม่ได้ ได้ยินบอสตั้งท่าให้เดินหลบออกไป 3 ก้าว');
 NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-31',c:[C_SYS,C_FIX],h:'รอบที่ 5 เสียงระดับเกมโลก อสูรมีชีวิต บอสเก่งขึ้น และลมปราณหลอดเดียว',t:'เสียงบรรยากาศหลายชั้น เสียงรวมพลังวิชายาวขึ้น เปลี่ยนแผนที่เสียงเก่าหยุดทันที อสูรเดินสุ่มไม่ยืนทับกัน กระต่ายทุ่งละ 100 ตัว บอสเก่งขึ้น 1.5 เท่า ระยะโจมตีตามขั้น และขั้น 2 รวมลมปราณมีความสามารถใหม่',x:[
  'เปลี่ยนแผนที่ (เดินเข้าเขตใหม่ วงเวทย์ ประตู ตาย ยันต์) เสียงบรรยากาศ เสียงอสูร และดนตรีของแผนที่เก่าหยุดทันที แล้วจึงเล่นเสียงของแผนที่ใหม่',
  'แยกช่องเสียง บรรยากาศ 0.7 ทักษะ 0.6 สัตว์อสูร 0.35 เสียงอสูรอยู่ย่านกลาง 300 ถึง 3000 เฮิรตซ์ ไม่แหลมบนหัว ซ้ายขวาชัด ไกลแล้วเบาลงตามโมเดลระยะ inverse',
  'ลมพัดเป็นระลอกยาว 5 ถึง 8 วินาที ค่อยๆ ดังแล้วค่อยๆ จาง ใบไม้ไหวตามลม แมลงร้องเบาๆ หุบเขาหมาป่าพายุพัดแรงก่อนแล้วเหลือใบไผ่เสียดสี ใกล้ต้นพุทราใหญ่ได้ยินลมผ่านกิ่ง ป่าไผ่ก้องนิดๆ',
  'วิชารวมพลัง ฝ่ามืออัสนี สายฟ้าฟาดหมู่ ยันต์เพลิง พายุเพลิง พายุหิมะ มีเสียงรวมพลังค่อยๆ ดังขึ้นจนปล่อย ฟ้าผ่ามี 3 ชั้น ชักกระบี่เช้งงงก่อนฟัน',
  'กดทักษะได้ตลอดแม้ไม่มีอสูร ทุกท่าใช้ลมปราณ ยกเลิกพลังเหาะ ขี่กระบี่ใช้ลมปราณหลอดเดียวกัน ลมปราณหมดต้องนั่งสมาธิฟื้นฟู',
  'ระยะโจมตีตามขั้น ขั้น 1 ประชิด 1.5 ก้าว ขั้น 2 3 ก้าว ขั้น 3 5 ก้าว ขั้น 4 8 ก้าว ขั้น 5 ขึ้นไป 12 ถึง 15 ก้าว หมัดลมปราณ 5 ดาบเบิกนภา 8 ฝ่ามืออัสนี 10 ก้าว เป้าไกลเกินระยะตีไม่โดน',
  'ขั้น 2 รวมลมปราณ ได้วิชาลมปราณกระแทก 3 ก้าว เดินเร็วขึ้น 10% นั่งสมาธิฟื้นลมปราณเร็วขึ้น 20% ดาบเบิกนภาปล่อยคลื่นลมปราณได้',
  'บอสทุกตัวเลือด โจมตี ป้องกัน 1.5 เท่า โจมตีถี่ขึ้น คำรามทำให้หวาดกลัว และมีท่าไม้ตายที่ตั้งท่าเตือนก่อน เดินหลบได้',
  'อสูรทุกตัวเดินสุ่มด้วยตัวจับเวลาของตัวเอง ไม่ยืนทับกัน อยู่ในโซนของชนิดตัวเอง บอสเดินลาดตระเวนในถิ่น 15 x 15 กระต่ายไม่โจมตีและมีทุ่งละ 100 ตัว',
  'ระบบกันบั๊ก ตรวจสถานะก่อนเดิน ตี และเก็บของ กันวาร์ป กันเสกของ อสูรบั๊กรีเซ็ตกลับจุดเกิดเอง และบันทึกบั๊กไว้ดูย้อนหลัง']});
}catch(e){console.error('R5MISC',e);try{bugLog('รอบที่ 5','เริ่มระบบไม่สำเร็จ '+e.message)}catch(x){}}

//#endregion [game 001440]

//#region [game 001950] รอบที่ 68 (13 พ.ย. 2569): ผู้พัฒนาตั้งเวลากิจกรรมเปิดดินแดนลับและสงครามสำนักได้ (เวล…
try{(()=>{/* ===== รอบที่ 68 (13 พ.ย. 2569): ผู้พัฒนาตั้งเวลากิจกรรมเปิดดินแดนลับและสงครามสำนักได้ (เวลาเดิมยังเปิดตามปกติ) / กันค่าของลดลงเมื่อเปลี่ยนเครื่อง =====
   กิจกรรมเก็บในช่อง giftall ของ Realtime Database (ผู้พัฒนาเขียนได้คนเดียว ทุกคนอ่านได้ ไม่ต้องวางกฎใหม่) รายการแบบ {ev:1,k:'mj'|'sw',s:เวลาเริ่ม,d:ระยะเวลา,rp:0|1|7,n:ชื่อ} ยกเลิกด้วย {evdel:รหัส}
   ตัวรับของขวัญข้ามรายการกิจกรรม ไม่นับเป็นของขวัญ */
 const EV={list:{},del:{},err:0,att:false,last:'',ann:{}};window.__EVT=EV;
 const DAY=86400000,MIN=60000,TZ=7*3600000;
 EV.now=()=>{let t=Date.now();try{if(HOOK.srvNow)t=HOOK.srvNow()}catch(e){}return t};/* ชุดแก้รอบ 199: ตัดตัวเลื่อนเวลาทดสอบออก */
 const KN={mj:'ดินแดนลับ',sw:'สงครามสำนัก'};
 const norm=(id,v)=>{if(!v||v.ev!==1)return null;const k=v.k==='mj'||v.k==='sw'?v.k:'';const s=Math.floor(+v.s),d=Math.floor(+v.d),rp=v.rp===1||v.rp===7?v.rp:0;if(!k||!(s>0)||!(d>=MIN&&d<=DAY))return null;return{id:String(id).slice(0,40),k,s,d,rp,n:String(v.n||'').replace(/[<>]/g,'').slice(0,40),t:+v.t||0}};
 const occ=(e,t)=>{if(!e.rp||t<e.s)return e.s;const P=e.rp*DAY;return e.s+Math.floor((t-e.s)/P)*P};
 const actOf=(e,t)=>{const s0=occ(e,t);return t>=s0&&t<s0+e.d?{e,s:s0,end:s0+e.d}:null};
 const nextOf=(e,t)=>{if(!e.rp)return e.s>t?e.s:Infinity;const s0=occ(e,t);return s0>t?s0:s0+e.rp*DAY};
 const live=()=>Object.values(EV.list).filter(e=>e&&!EV.del[e.id]);
 EV.act=k=>{const t=EV.now();let b=null;live().forEach(e=>{if(e.k!==k)return;const a=actOf(e,t);if(a&&(!b||a.end>b.end))b=a});return b};
 EV.next=k=>{const t=EV.now();let m=Infinity,w=null;live().forEach(e=>{if(e.k!==k)return;const n=nextOf(e,t);if(n<m){m=n;w=e}});return m===Infinity?null:{ms:m-t,e:w,s:m}};
 const done=e=>!e.rp&&EV.now()>=e.s+e.d;
 const saveC=()=>{try{const L={};Object.values(EV.list).forEach(e=>{if(!(done(e)&&EV.now()-(e.s+e.d)>2*DAY))L[e.id]=e});localStorage.setItem('ipo_evt',JSON.stringify({list:L,del:EV.del}))}catch(e){}};
 try{const c=JSON.parse(localStorage.getItem('ipo_evt')||'{}');if(c&&c.list)Object.keys(c.list).forEach(k=>{const e=norm(k,Object.assign({ev:1},c.list[k]));if(e)EV.list[e.id]=e});if(c&&c.del&&typeof c.del==='object')Object.keys(c.del).forEach(k=>{EV.del[k]=1})}catch(e){}
 const tmT=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return((d?d+' วัน ':'')+(h?h+' ชั่วโมง ':'')+(m?m+' นาที':'')).trim()||(s+' วินาที')};
 const clk=ms=>{const d=new Date(ms+TZ);const p=n=>String(n).padStart(2,'0');return d.getUTCDate()+'/'+(d.getUTCMonth()+1)+' เวลา '+p(d.getUTCHours())+':'+p(d.getUTCMinutes())+' น.'};
 const evTxt=e=>KN[e.k]+(e.n?' '+e.n:'')+' เริ่ม '+clk(e.s)+' นาน '+tmT(e.d)+(e.rp===1?' ทุกวัน':e.rp===7?' ทุกสัปดาห์':' ครั้งเดียว');
 EV.put=(key,v)=>{try{if(!v)return;if(v.evdel){EV.del[String(v.evdel).slice(0,40)]=1;saveC();return}const e=norm(key,v);if(!e)return;const isNew=!EV.list[e.id];EV.list[e.id]=e;saveC();
   if(isNew&&!EV.del[e.id]&&e.t&&EV.now()-e.t<180000&&!EV.ann[e.id]){EV.ann[e.id]=1;const a=actOf(e,EV.now()),n=nextOf(e,EV.now());setTimeout(()=>{try{if(a)return;if(n!==Infinity)say('ประกาศ กิจกรรมพิเศษ '+KN[e.k]+(e.n?' '+e.n:'')+' จะเปิดในอีก '+tmT(n-EV.now())+' นาน '+tmT(e.d),1)}catch(x){}},800)}}catch(x){EV.err++}};
 setInterval(()=>{try{if(EV.att||window.__MP_OFF)return;const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;if(!M||!M.ready||!M.rt||!M.rdb||!M.auth||!M.auth.currentUser)return;EV.att=true;const rd=M.rt;
   const q=rd.query(rd.ref(M.rdb,'giftall'),rd.orderByChild('t'),rd.startAt(EV.now()-400*DAY));
   rd.onChildAdded(q,sn=>{EV.put(sn.key,sn.val())},e=>{EV.err++;EV.last=String((e&&e.message)||e).slice(0,80);EV.att=false})}catch(e){EV.err++;EV.att=false}},4000);
 /* ---------- เมนูผู้พัฒนา (F8) ---------- */
 const gm=()=>{try{return typeof isGM==='function'&&isGM()}catch(e){return false}};
 async function post(o){const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;if(!M||!M.ready||!M.auth||!M.auth.currentUser)throw new Error('ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');const u=M.auth.currentUser;await M.rt.set(M.rt.push(M.rt.ref(M.rdb,'giftall')),Object.assign({f:'ผู้ดูแลเกม',by:u.uid,t:M.rt.serverTimestamp()},o))}
 const parseT=str=>{let s=String(str||'').trim().replace(/น\.?$/,'').replace(/\s+/g,' ');const nw=EV.now(),L=new Date(nw+TZ);let Y=L.getUTCFullYear(),Mo=L.getUTCMonth()+1,D=L.getUTCDate(),h,mi,dated=false,m;
   if((m=/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2})[:.](\d{2})$/.exec(s))){Y=+m[1];Mo=+m[2];D=+m[3];h=+m[4];mi=+m[5];dated=true}
   else if((m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))? (\d{1,2})[:.](\d{2})$/.exec(s))){D=+m[1];Mo=+m[2];if(m[3]){Y=+m[3];if(Y<100)Y+=2000;if(Y>2400)Y-=543}h=+m[4];mi=+m[5];dated=true}
   else if((m=/^(\d{1,2})[:.](\d{2})$/.exec(s))){h=+m[1];mi=+m[2]}else return null;
   if(!(h>=0&&h<=23&&mi>=0&&mi<=59&&Mo>=1&&Mo<=12&&D>=1&&D<=31))return null;let t=Date.UTC(Y,Mo-1,D,h,mi)-TZ;if(!dated&&t<=nw)t+=DAY;return t};
 EV.parseT=parseT;/* รอบ 158: กิจกรรมเติมหยกใช้ตัวอ่านเวลาชุดเดียวกัน */
 function evAdd(k){if(!gm())return say('เฉพาะผู้พัฒนา');const st={k};
  const pickStart=()=>menu('กิจกรรม'+KN[k]+' เลือกเวลาเริ่ม (เวลาเดิมของ'+KN[k]+'ยังเปิดตามปกติ)',[{t:'เริ่มเดี๋ยวนี้',a:'now'},{t:'เริ่มในอีกกี่นาที พิมพ์ตัวเลข',a:'in'},{t:'ตั้งวันและเวลา (เวลาไทย) เช่น 19:30 หรือ 14/11 19:30 หรือ 2026-11-14 19:30',a:'at'}],{ent:x=>{mode='play';mn=null;
   if(x.a==='now'){st.s=EV.now()+5000;return pickDur()}
   if(x.a==='in')return ask('อีกกี่นาทีจึงเริ่ม (1 ถึง 525600)',v=>{const n=Math.floor(+v);if(!(n>=1&&n<=525600))return say('ตัวเลขไม่ถูกต้อง ต้อง 1 ถึง 525600 นาที');st.s=EV.now()+n*MIN;pickDur()},{num:1});
   return ask('พิมพ์วันและเวลาเริ่ม (เวลาไทย) เช่น 19:30 หรือ 14/11 19:30 หรือ 2026-11-14 19:30',v=>{const t=parseT(v);if(t==null)return say('รูปแบบเวลาไม่ถูกต้อง พิมพ์เช่น 19:30 หรือ 14/11 19:30');if(t<EV.now()-MIN)return say('เวลานั้นผ่านไปแล้ว');if(t>EV.now()+400*DAY)return say('ตั้งล่วงหน้าได้ไม่เกิน 400 วัน');st.s=t;pickDur()})}});
  const pickDur=()=>menu('กิจกรรม'+KN[k]+' เปิดนานเท่าไร',[{t:'30 นาที',m:30},{t:'1 ชั่วโมง',m:60},{t:'2 ชั่วโมง',m:120},{t:'3 ชั่วโมง',m:180},{t:'กำหนดเอง พิมพ์จำนวนนาที (1 ถึง 1440)',m:0}],{ent:x=>{mode='play';mn=null;
   if(x.m){st.d=x.m*MIN;return pickRp()}return ask('เปิดนานกี่นาที (1 ถึง 1440)',v=>{const n=Math.floor(+v);if(!(n>=1&&n<=1440))return say('ตัวเลขไม่ถูกต้อง ต้อง 1 ถึง 1440 นาที');st.d=n*MIN;pickRp()},{num:1})}});
  const pickRp=()=>menu('กิจกรรม'+KN[k]+' ทำซ้ำไหม',[{t:'ครั้งเดียว',r:0},{t:'ทุกวัน เวลาเดิม',r:1},{t:'ทุกสัปดาห์ วันและเวลาเดิม',r:7}],{ent:x=>{mode='play';mn=null;st.rp=x.r;pickName()}});
  const pickName=()=>menu('ตั้งชื่อกิจกรรมไหม (ผู้เล่นได้ยินชื่อตอนประกาศ)',[{t:'ไม่ตั้งชื่อ',a:0},{t:'ตั้งชื่อกิจกรรม พิมพ์ไม่เกิน 40 ตัวอักษร',a:1}],{ent:x=>{mode='play';mn=null;if(!x.a){st.n='';return conf()}
   return ask('ชื่อกิจกรรม (ไม่เกิน 40 ตัวอักษร)',v=>{st.n=String(v||'').replace(/[<>]/g,'').trim().slice(0,40);conf()})}});
  const conf=()=>{const e={k,s:st.s,d:st.d,rp:st.rp,n:st.n};menu('ยืนยันตั้งกิจกรรม '+evTxt(e),[{t:'ยืนยัน ตั้งกิจกรรมนี้ ผู้เล่นทุกคนได้ยินประกาศเตือนก่อนเปิด 10 นาที และตอนเปิด',ok:1},{t:'ยกเลิก',ok:0}],{ent:async x=>{mode='play';mn=null;if(!x.ok)return say('ยกเลิก ไม่ได้ตั้งกิจกรรม');
    try{await post({ev:1,k,s:st.s,d:st.d,rp:st.rp,n:st.n});try{snd18('gong',.7)}catch(e){}say('[ผู้พัฒนา] ตั้งกิจกรรมแล้ว '+evTxt(e)+' ผู้เล่นทุกคนเห็นภายในไม่กี่วินาที')}catch(er){EV.err++;say('[ผู้พัฒนา] ตั้งกิจกรรมไม่สำเร็จ '+String((er&&er.message)||er).slice(0,80))}}})};
  pickStart()}
 function evList(){if(!gm())return say('เฉพาะผู้พัฒนา');const t=EV.now(),L=live().filter(e=>!done(e)).sort((a,b)=>nextOf(a,t)-nextOf(b,t));
  if(!L.length)return say('ยังไม่มีกิจกรรมที่ตั้งไว้ หรือจบหมดแล้ว');
  menu('กิจกรรมที่ตั้งไว้ '+L.length+' รายการ เลือกเพื่อยกเลิก',L.map(e=>{const a=actOf(e,t),n=nextOf(e,t);return{t:evTxt(e)+(a?' (เปิดอยู่ ปิดในอีก '+tmT(a.end-t)+')':n!==Infinity?' (เปิดในอีก '+tmT(n-t)+')':''),e}}),{ent:x=>{mode='play';mn=null;
   menu('ยกเลิกกิจกรรม '+evTxt(x.e)+' ไหม (ถ้าเปิดอยู่ จะปิดทันที เวลาเดิมของเกมไม่เปลี่ยน)',[{t:'ยกเลิกกิจกรรมนี้',ok:1},{t:'ไม่ยกเลิก',ok:0}],{ent:async y=>{mode='play';mn=null;if(!y.ok)return say('ไม่ยกเลิก');try{await post({evdel:x.e.id});EV.del[x.e.id]=1;saveC();say('[ผู้พัฒนา] ยกเลิกกิจกรรมแล้ว')}catch(er){EV.err++;say('[ผู้พัฒนา] ยกเลิกไม่สำเร็จ '+String((er&&er.message)||er).slice(0,80))}}})}})}
 function evStat(){const o=[];['mj','sw'].forEach(k=>{const a=EV.act(k),n=EV.next(k);o.push(KN[k]+': '+(a?'กิจกรรมเปิดอยู่ ปิดในอีก '+tmT(a.end-EV.now()):'ไม่มีกิจกรรมเปิดอยู่')+(n?' กิจกรรมถัดไปในอีก '+tmT(n.ms):''))});try{if(window.__MJ54&&window.__MJ54.stat)o.push(window.__MJ54.stat())}catch(e){}say(o.join(' / '))}
 GMREG.push({t:'ตั้งเวลากิจกรรมเปิดดินแดนลับและสงครามสำนัก (เวลาเดิมยังเปิดตามปกติ)',a:'ev68',f:()=>{if(!gm())return say('เฉพาะผู้พัฒนา');menu('กิจกรรมตั้งเวลา',[{t:'เพิ่มกิจกรรมเปิดดินแดนลับ',a:'mj'},{t:'เพิ่มกิจกรรมเปิดสงครามสำนัก',a:'sw'},{t:'ดูและยกเลิกกิจกรรมที่ตั้งไว้',a:'ls'},{t:'ฟังสถานะกิจกรรมตอนนี้',a:'st'}],{ent:x=>{mode='play';mn=null;if(x.a==='ls')return evList();if(x.a==='st')return evStat();evAdd(x.a)}})}});
 /* ---------- เตือนผู้เล่น: เซฟในเครื่องอาจไม่ใช่ล่าสุด / บันทึกเมื่อเก็บสำรองเซฟที่ค่าของสูงกว่า ---------- */
 setTimeout(()=>{try{if(window.__OFFLINE_OLD)say('เซิร์ฟเวอร์ตอบช้า ตอนนี้ใช้เซฟที่เก็บในเครื่องนี้ ซึ่งอาจไม่ใช่ล่าสุด ถ้าเห็นระดับหลอมหรือของลดลง ให้รีเฟรชหน้าเกมแล้วเข้าใหม่ เซฟบนเซิร์ฟเวอร์ยังอยู่ครบ',1);const B=window.__SAVEBAK;if(B)bugLog('เลือกเซฟ','เก็บสำรองเซฟที่ค่าของสูงกว่าไว้ในเครื่อง ค่าของเซฟที่ใช้ '+B.win+' เซฟสำรอง '+B.lose+' ('+(B.srv?'ใช้เซฟเซิร์ฟเวอร์':'ใช้เซฟในเครื่อง')+')')}catch(e){}},7000);
 /* ---------- ตัวเฝ้าวิชาห้ามหาย: วิชาที่เรียนแล้วไม่มีทางหายตามปกติ ถ้าหายระหว่างเล่น คืนให้และบันทึกบั๊ก ---------- */
 {const KS=new Set();const snap=()=>{try{(Array.isArray(S.known)?S.known:[]).forEach(k=>{if(typeof k==='string'&&SK[k])KS.add(k)})}catch(e){}};snap();
  setInterval(()=>{try{if(window.__DUP||window.__SAVE_LOCK)return;if(!Array.isArray(S.known))return;const have=new Set(S.known),miss=[...KS].filter(k=>!have.has(k)&&SK[k]);if(miss.length){miss.forEach(k=>S.known.push(k));try{bugLog('วิชาหาย','วิชา '+miss.map(k=>SK[k].n||k).join(' ')+' หายไป คืนให้แล้ว')}catch(e){}try{save()}catch(e){}}snap()}catch(e){EV.err++}},3000)}
 /* ---------- โหมดลื่น (Shift L) สำหรับคอมสเปกต่ำและโทรศัพท์ ---------- */
 const PF=window.__PERF||{pref:'auto',low:false};
 const lowOn=why=>{if(PF.low)return;PF.low=true;PF.run=1;try{(window.__RVL||[]).forEach(r=>{try{r.kill&&r.kill()}catch(e){}})}catch(e){}if(/^อัตโนมัติ/.test(why))try{bugLog('โหมดลื่น','เปิด '+why)}catch(e){}};/* บันทึกเฉพาะตอนเกมเปิดเองเพราะเครื่องทำงานไม่ทัน ใช้ดูว่าเครื่องไหนช้า */
 const lowOff=()=>{PF.low=false};
 /* อัตโนมัติ: ถ้าตัวจับเวลาของเกมช้ากว่ากำหนดเกิน 0.25 วินาที 5 ครั้งใน 20 วินาที (เครื่องทำงานไม่ทัน เสียงจะกระตุก) เปิดโหมดลื่นให้เอง */
 {let last=Date.now(),hist=[];const t0=Date.now();setInterval(()=>{try{const nw=Date.now(),lag=nw-last-1000;last=nw;if(document.hidden||nw-t0<30000){hist=[];return}/* ข้ามช่วงโหลดเกม 30 วินาทีแรก */hist.push(lag>250?1:0);if(hist.length>20)hist.shift();PF.lagN=hist.reduce((a,b)=>a+b,0);
   if(PF.pref==='auto'&&!PF.low&&PF.lagN>=5){lowOn('อัตโนมัติ เครื่องทำงานไม่ทัน');say('เครื่องนี้ทำงานหนัก เกมเปิดโหมดลื่นให้เอง ตัดเสียงก้องห้องและจำกัดเสียงที่ดังพร้อมกัน เสียงจะไม่กระตุก รีเฟรชหน้าเกมหนึ่งครั้งเพื่อให้ลื่นเต็มที่ ปรับเองได้ด้วย Shift L',1)}}catch(e){}},1000)}
 const PFN={auto:'อัตโนมัติ (เลือกตามเครื่อง)',on:'เปิดตลอด',off:'ปิดตลอด'};
 A.perf=function(){try{if(mode!=='play')return;const st='โหมดลื่น ตั้งไว้ '+PFN[PF.pref]+' ตอนนี้'+(PF.low?'ทำงานอยู่':'ไม่ได้ทำงาน')+(PF.why?' (เครื่องนี้'+PF.why+')':'');
   menu(st,[{t:'อัตโนมัติ เครื่องสเปกต่ำและโทรศัพท์เปิดให้เอง และเปิดเองถ้าเครื่องทำงานไม่ทัน'+(PF.pref==='auto'?' (ใช้อยู่)':''),v:'auto'},{t:'เปิดตลอด เสียงลื่นที่สุด ไม่มีเสียงก้องห้อง เสียงที่ดังพร้อมกันไม่เกิน 14 เสียง'+(PF.pref==='on'?' (ใช้อยู่)':''),v:'on'},{t:'ปิดตลอด เสียงเต็มที่ มีเสียงก้องห้อง สำหรับคอมแรงๆ'+(PF.pref==='off'?' (ใช้อยู่)':''),v:'off'},{t:'บัฟเฟอร์เสียง ตอนนี้ '+(window.__ABN?window.__ABN():'ปกติ')+' ถ้าเสียงยังแตกหรือกระตุก เลือกให้ใหญ่ขึ้น',v:'buf'}],
    {ent:x=>{mode='play';mn=null;if(x.v==='buf'){try{window.__ABMENU()}catch(e){EV.err++}return}PF.pref=x.v;try{localStorage.setItem('ipo_perf',x.v)}catch(e){}try{sfx('toggle')}catch(e){}
     const want=x.v==='on'||(x.v==='auto'&&(PF.autoLow||PF.run));if(want){lowOn('ผู้เล่นตั้ง '+x.v);say('ตั้งโหมดลื่น '+PFN[x.v]+' ตอนนี้ทำงานแล้ว รีเฟรชหน้าเกมหนึ่งครั้งเพื่อให้ลื่นเต็มที่',1)}else{lowOff();say('ตั้งโหมดลื่น '+PFN[x.v]+' รีเฟรชหน้าเกมหนึ่งครั้งเพื่อให้เสียงก้องห้องกลับมา',1)}}})}catch(e){EV.err++}};
 KEYS['S+l']='perf';{let f=0;MAIN.forEach(m=>{if(m[1]==='S+KeyL')f=1});if(!f)MAIN.push(['โหมดลื่น สำหรับคอมสเปกต่ำและโทรศัพท์ เสียงไม่กระตุก (Shift L)','S+KeyL'])}
 setTimeout(()=>{try{let told='';try{told=localStorage.getItem('ipo_perf_told')||''}catch(e){}if(PF.low&&PF.pref==='auto'&&!told){try{localStorage.setItem('ipo_perf_told','1')}catch(e){}say('เครื่องนี้'+(PF.why||'สเปกต่ำ')+' เกมเปิดโหมดลื่นให้แล้ว เสียงจะไม่กระตุก ปรับได้ด้วย Shift L')}}catch(e){}},9000);
 /* ---------- ตัวตรวจ ---------- */
 CHK.push(()=>{const o=[];try{['mj','sw'].forEach(k=>{const a=EV.act(k);if(a&&!(a.end>a.s))o.push('กิจกรรม: เวลาผิด')});live().forEach(e=>{if(!norm(e.id,Object.assign({ev:1},e)))o.push('กิจกรรม: ข้อมูลผิด '+e.id)});
   if(typeof window.__EVT.act!=='function')o.push('กิจกรรม: ตัวเชื่อมหาย');if(EV.err>30)o.push('กิจกรรม: ผิดพลาด '+EV.err+' ครั้ง');if(!(Math.floor(+S.sv)>=0))o.push('เซฟ: เลขลำดับเซฟผิด')}catch(e){o.push('กิจกรรม: ตัวตรวจพัง '+e.message)}return o});
})()}catch(e){console.error('R68',e);try{bugLog('รอบที่ 68','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001950]

//#region [game 001960] รอบที่ 69 (13 พ.ย. 2569): ระบบสำรองเซฟบนเซิร์ฟเวอร์ + ผู้พัฒนากู้เซฟผู้เล่นคืนได้ (F…
try{(()=>{/* ===== รอบที่ 69 (13 พ.ย. 2569): ระบบสำรองเซฟบนเซิร์ฟเวอร์ + ผู้พัฒนากู้เซฟผู้เล่นคืนได้ (F8 กู้เซฟผู้เล่น) + เสียงแตกกระตุกบนคอมปกติ =====
   ปัญหา: เปลี่ยนเครื่องแล้ว หลอม หลอมกาย หลอมจิต จารึก วิชา เงิน หินวิญญาณ หาย เซิร์ฟเวอร์เก็บแค่เซฟล่าสุด จึงกู้คืนไม่ได้
   แก้: เครื่องผู้เล่นส่งสำเนาเซฟขึ้น Realtime Database ช่อง svbak/{uid}/{ช่อง} (ผู้เล่นเขียนของตัวเองได้ ผู้พัฒนาอ่านได้)
     h0 ถึง h5 = สำรองทุกชั่วโมง ย้อนหลัง 6 ชั่วโมง / d0 ถึง d6 = สำรองวันละครั้ง ย้อนหลัง 7 วัน
     hw = ตอนที่เงินและหินวิญญาณมากที่สุด / hv = ตอนที่ระดับหลอม จารึก หลอมกาย หลอมจิต ขั้นอัป และวิชามากที่สุด
     x0 ถึง x4 = เซฟที่แพ้ตอนเลือกเซฟข้ามเครื่อง และเซฟสำรองในเครื่องที่ค่าของหรือเงินสูงกว่าเซฟที่ใช้อยู่ (ของที่หายตอนเปลี่ยนเครื่องอยู่ในช่องนี้)
     pre = สำเนาก่อนถูกกู้คืนครั้งล่าสุด (ใช้ย้อนการกู้คืนได้)
     svidx/{uid} = ชื่อ ขั้นพลัง เวลาสำรองล่าสุด ให้ผู้พัฒนาค้นชื่อผู้เล่นได้
   กู้คืน: ผู้พัฒนาเลือกผู้เล่นและช่อง แล้วเขียน svfix/{uid} เครื่องผู้เล่นรับทันทีถ้าออนไลน์ ถ้าออฟไลน์รับตอนเข้าเกมครั้งถัดไป
     แบบทั้งเซฟ: ตัวละครกลับไปเหมือนตอนนั้นทุกอย่าง เลขลำดับเซฟสูงกว่าทุกเครื่อง และติดธงบังคับให้เซฟนี้ชนะแม้ขั้นพลังต่ำกว่า แล้วโหลดเกมใหม่
     แบบคืนเฉพาะค่าที่ลดลง: เงิน หินวิญญาณทุกระดับ ระดับหลอม จารึก หลอมกาย หลอมจิต ขั้นอัปสงครามสำนัก เอาค่าที่สูงกว่า วิชารวมกัน ความคืบหน้าอื่นไม่หาย
     คำสั่งที่ทำแล้วจดใน S.fixd ไม่ทำซ้ำ */
 const GMU='S8JVZuZeDTMN9pjXIbksw93gT5h1';
 const SB={err:0,last:'',up:0,perm:0,busy:false,fixing:0,fixN:0,scan:0,att:0,fixPerm:0};window.__SB69=SB;
 const DAY=86400000,HR=3600000,TZ=7*3600000,MIN=60000;
 const MPx=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const now=()=>{let t=Date.now();try{if(HOOK.srvNow)t=HOOK.srvNow()}catch(e){}return t};
 const num=v=>{v=+v;return Number.isFinite(v)&&v>0?v:0};
 const wOf=o=>num(o.gold)/100+num(o.coin)/200+num(o.sm)*100+num(o.sh)*1e4+num(o.sx)*1e6;/* มูลค่าเงินทั้งหมด หน่วยหินวิญญาณต่ำ */
 const ivOf=o=>{let n=0;[o.enh,o.ins].forEach(m=>{if(m&&typeof m==='object')Object.keys(m).forEach(k=>{n+=Math.floor(num(m[k]))})});const g=o.pg&&typeof o.pg==='object'?o.pg:{};n+=Math.floor(num(g.body))+Math.floor(num(g.mind));{const t9=o.tp77;if(t9&&typeof t9==='object')Object.keys(t9).forEach(e9=>{const q9=t9[e9];if(q9&&typeof q9==='object')n+=Math.max(0,Math.min(100,Math.floor(+q9.l||0)))})}const u=o.swu&&typeof o.swu==='object'?o.swu:{};['me','e','d'].forEach(a=>{const q=u[a];if(q&&typeof q==='object')['a','h','d'].forEach(b=>{n+=Math.floor(num(q[b]))})});n+=Math.min(1e7,Math.floor(num(o.slr185)));return n};/* รอบ 185: ตัวนับการล้างวิญญาณ */
 const kOf=o=>Array.isArray(o.known)?new Set(o.known.filter(k=>typeof k==='string')).size:0;
 const petsOf=o=>[...(Array.isArray(o.pets)?o.pets:[]),...(Array.isArray(o.pen)?o.pen:[])].filter(p=>p&&typeof p.id==='string');
 const invV=o=>(Array.isArray(o.inv)?o.inv:[]).reduce((a,it)=>a+(it&&I[it.id]?Math.floor(num(it.q))*Math.max(1,num(I[it.id].p)):0),0);
 const vOf=o=>ivOf(o)+kOf(o)*1000+petsOf(o).reduce((a,p)=>a+500+Math.floor(num(p.rm))*20+Math.floor(num(p.st))*20,0)+Math.floor(invV(o)/50);/* รอบที่ 72: นับสัตว์อสูรและมูลค่าของในกระเป๋าด้วย *//* รอบที่ 72: นับสัตว์อสูรด้วย */
 const fmt=n=>Math.floor(n).toLocaleString('en-US');
 const rName=st=>{try{return realmName(st)}catch(e){return 'ขั้น '+st}};
 const curJs=()=>{const BP=window.__BOOTP,o=BP?Object.assign({},S,{x:BP.x,y:BP.y,alt:BP.alt}):Object.assign({},S);delete o.chat;delete o.snap;return JSON.stringify(o)};/* รอบ 182: เซฟสำรองบนเซิร์ฟเวอร์ไม่พกประวัติข้อความและรายการเนื้อหาเกม */
 const hsh=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'_'+s.length};
 const permE=e=>/permission|PERMISSION/.test(String(e&&(e.code||e.message)||e));
 const eTxt=e=>String((e&&(e.code||e.message))||e).slice(0,80);
 const meta=(o,src)=>({n:String(o.pname||S.pname||'ไม่มีชื่อ').slice(0,24),st:Math.floor(num(o.step)),sv:Math.floor(num(o.sv)),w:Math.floor(wOf(o)),iv:ivOf(o),k:kOf(o),pt:petsOf(o).length,src});
 /* รอบ 181: ct = เวลาของข้อมูลในเซฟ (เวลาที่เซฟนั้นถูกบันทึก) ไม่ใช่เวลาส่งขึ้น t = เวลาส่งขึ้นเซิร์ฟเวอร์ เดิม F8 บอกเวลาส่งขึ้น เซฟเก่าที่เพิ่งส่งขึ้นจึงดูเหมือนเซฟใหม่ กู้แล้วย้อนไปไกลกว่าที่เห็น */
 const ctOf=(o,ct)=>{let v=num(ct);if(!v)v=num(o&&o.t);const n=Date.now();return v>1.5e12&&v<n+DAY?Math.floor(v):n};
 async function up(slot,js,src,ct){const M=MPx();if(!M)throw new Error('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');if(typeof js!=='string'||js.length>1900000)throw new Error('เซฟใหญ่เกิน');let o;try{o=JSON.parse(js)}catch(e){throw new Error('อ่านเซฟไม่ได้')}if(!okSave(o))throw new Error('เซฟเสีย');
  const u=M.auth.currentUser.uid,rd=M.rt,m=meta(o,src);
  await rd.set(rd.ref(M.rdb,'svbak/'+u+'/'+slot),Object.assign({},m,{t:rd.serverTimestamp(),ct:ctOf(o,ct),js}));SB.up++;   try{await rd.set(rd.ref(M.rdb,'svmeta/'+u+'/'+slot),Object.assign(meta120(o,m),{t:rd.serverTimestamp()}))}catch(e){SB.mErr=(SB.mErr|0)+1;SB.mLast=eTxt(e)}/* รอบ 121: ข้อมูลย่อให้ผู้พัฒนาตรวจผู้เล่นผิดปกติ */
  try{await rd.set(rd.ref(M.rdb,'svidx/'+u),{n:m.n,st:m.st,t:rd.serverTimestamp()})}catch(e){}}
 const LK=()=>'ipo_sb69|'+(window.__KEY||'ipo1');
 const ld=()=>{try{const o=JSON.parse(localStorage.getItem(LK())||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}};
 const st=o=>{try{localStorage.setItem(LK(),JSON.stringify(o))}catch(e){}};
 /* ---------- ส่งสำรองขึ้นเซิร์ฟเวอร์ (ตรวจทุก 1 นาที) ---------- */
 async function tick(){if(SB.busy||SB.perm||SB.fixing||window.__DUP||window.__SAVE_LOCK)return;const M=MPx();if(!M)return;SB.busy=true;try{
   const L=ld(),t=now(),hb=Math.floor(t/HR),db=Math.floor((t+TZ)/DAY),js=curJs(),o=JSON.parse(js);if(!okSave(o))return;
   const mb=Math.floor(t/(10*MIN));/* รอบที่ 72: สำรองถี่และย้อนไกลขึ้น ทุก 10 นาที 6 ชุด (ย้อน 1 ชั่วโมง) ทุกชั่วโมง 24 ชุด (ย้อน 1 วัน) ทุกวัน 14 ชุด (ย้อน 2 สัปดาห์) และตอนเข้าเกม 5 ครั้งล่าสุด */
   if(!SB.inDone){SB.inDone=1;await up('in'+(num(L.ini)%5),js,'in');L.ini=num(L.ini)+1;st(L)}
   if(L.m!==mb){await up('m'+(mb%6),js,'m');L.m=mb;st(L)}
   if(L.h!==hb){await up('h'+(hb%24),js,'h');L.h=hb;st(L)}
   if(L.d!==db){await up('d'+(db%14),js,'d');L.d=db;st(L)}
   const w=wOf(o),v=vOf(o);
   if(w>num(L.hw)+.5&&Date.now()-num(L.hwT)>30*MIN){await up('hw',js,'hw');L.hw=w;L.hwT=Date.now();st(L)}
   if(v>num(L.hv)&&Date.now()-num(L.hvT)>30*MIN){await up('hv',js,'hv');L.hv=v;L.hvT=Date.now();st(L)}
   if(!SB.scan){SB.scan=1;SB.scanT=Date.now();try{/* เซฟที่แพ้ตอนเลือกเซฟข้ามเครื่อง และเซฟสำรองในเครื่อง ที่ค่าของหรือเงินสูงกว่าเซฟที่ใช้อยู่ ส่งขึ้นให้ผู้พัฒนากู้คืนได้ (ส่งครั้งเดียวต่อเซฟ)
      รอบ 181: ส่งขึ้นเสมอไม่ต้องดูค่าของหรือเงิน ถ้าเป็นความคืบหน้าที่ยังไม่เคยขึ้นเซิร์ฟเวอร์ ได้แก่ คีย์ _ulk (ความคืบหน้าระหว่างล็อกเซฟ ชุด lock) และเซฟที่แพ้ซึ่งใหม่กว่าเซฟที่ชนะ (ตัวโหลดติดป้าย new ใน _bakm ชุด unsent)
      ถ้าส่งไม่สำเร็จ (เน็ตหลุด) รอบหน้าสแกนใหม่ (เดิมสแกนครั้งเดียวต่อการเข้าเกม ล้มแล้วไม่ลองอีก) ส่งแล้วลบคีย์ _ulk และ _bak2 ทิ้ง คืนที่เก็บในเครื่อง */
    const K=window.__KEY||'ipo1',cand=[],mk=mk181();const add=(k,s0)=>{try{const x=localStorage.getItem(k);if(x)cand.push({c:x,k,s0})}catch(e){}};
    add(K+'_ulk','lock');add(K+'_bak','');add(K+'_bak2','');try{bakKeys().forEach(k=>add(k,''))}catch(e){}
    L.xs=Array.isArray(L.xs)?L.xs:[];let n=0,nl=0;const oC=coreH181(o);
    for(const C of cand){if(n>=4)break;const c=C.c,drop=C.k===K+'_ulk'||C.k===K+'_bak2';let co;try{co=JSON.parse(c)}catch(e){if(drop)rmK181(C.k);continue}if(!okSave(co)){if(drop)rmK181(C.k);continue}const h=hsh(c);
     if(L.xs.includes(h)){if(drop)rmK181(C.k);continue}
     let src=C.s0||(mk[h]==='new'?'unsent':'');
     if(src){const cH=coreH181(co);if(cH===oC||(src==='lock'&&cH===L.lkh)){L.xs.push(h);L.xs=L.xs.slice(-30);st(L);if(drop)rmK181(C.k);continue}}/* เหมือนเซฟที่ใช้อยู่ หรือเหมือนชุดที่ส่งขึ้นตอนล็อกแล้ว ไม่ต้องส่งซ้ำ */
     else{if(!(wOf(co)>w+.5||vOf(co)>v))continue;if(nl>=3)continue;src='lost';nl++}
     await up(await pickX181(L),c,src);L.xs.push(h);L.xs=L.xs.slice(-30);st(L);n++;SB.x181=(SB.x181|0)+(src==='lost'?0:1);
     if(drop)rmK181(C.k)}
    if(n)try{bugLog('สำรองเซฟ','ส่งเซฟที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์หรือค่าสูงกว่าเซฟที่ใช้อยู่ขึ้นเซิร์ฟเวอร์ '+n+' ชุด ผู้ดูแลกู้คืนได้')}catch(e){}
   }catch(e){SB.scan=0;throw e}}
   SB.okT=Date.now()}catch(e){SB.err++;SB.last=eTxt(e);if(permE(e))SB.perm=1}finally{SB.busy=false}}
 setTimeout(()=>{tick();setInterval(tick,MIN)},20000);
 SB.tick=tick;/* ใช้ทดสอบ */
 /* ---------- รอบ 181: ความคืบหน้าที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์ ---------- */
 const VOL181=['t','x','y','f','hp','qi','med','fear','poison','sv','ck','dev','ows','alt'];
 const coreH181=o=>{try{const c=Object.assign({},o);VOL181.forEach(k=>{delete c[k]});return hsh(JSON.stringify(c))}catch(e){return ''}};/* เทียบเฉพาะค่าที่เป็นความคืบหน้า ไม่นับตำแหน่ง เลือด เวลา เลขลำดับ */
 const mk181=()=>{try{const o=JSON.parse(localStorage.getItem((window.__KEY||'ipo1')+'_bakm')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
 const rmK181=k=>{try{localStorage.removeItem(k)}catch(e){}try{if(k===(window.__KEY||'ipo1')+'_ulk'&&window.__ULK181){window.__ULK181.has=0;window.__ULK181.mine=0}}catch(e){}};
 const pend181=()=>{try{const K=window.__KEY||'ipo1',L=ld(),xs=Array.isArray(L.xs)?L.xs:[];const U=window.__ULK181;if(!(U&&U.mine)){const u=localStorage.getItem(K+'_ulk');if(u&&!xs.includes(hsh(u)))return 'ulk'}
   const mk=mk181(),b=localStorage.getItem(K+'_bak');if(b&&mk[hsh(b)]==='new'&&!xs.includes(hsh(b)))return 'bak';return ''}catch(e){return ''}};
 /* ระหว่างล็อกเซฟ (อีกเครื่องหรือแท็บเป็นเจ้าของ หรือตรวจกับเซิร์ฟเวอร์ไม่ได้) ที่ยังต่อฐานข้อมูลได้ ส่งความคืบหน้าขึ้น svbak ทันที ชุดเดียวต่อการล็อกหนึ่งครั้ง เขียนทับชุดเดิมทุก 1 นาทีถ้ามีความคืบหน้าใหม่
    ไม่เขียนเซฟหลัก (saves) จึงไม่ทับเซฟของเครื่องที่เป็นเจ้าของ */
 /* ช่อง x ใช้ร่วมกันทุกเครื่องของบัญชีเดียวกัน เดิมนับลำดับแยกในแต่ละเครื่อง สองเครื่องจึงเขียนทับชุดของกันและกันได้ (เจอจากการทดสอบรอบนี้)
    ตอนนี้อ่านเวลา (ct) ของช่อง x0 ถึง x4 บนเซิร์ฟเวอร์ (อ่านเฉพาะตัวเลขเวลา ไม่โหลดเซฟ) แล้วใช้ช่องที่เก่าที่สุดหรือว่าง อ่านไม่ได้ใช้ลำดับในเครื่องแบบเดิม */
 async function pickX181(L){try{const M=MPx();if(!M)throw 0;const u=M.auth.currentUser.uid;let best='',bt=Infinity;for(let i=0;i<5;i++){const v=num((await M.rt.get(M.rt.ref(M.rdb,'svbak/'+u+'/x'+i+'/ct'))).val());if(v<bt){bt=v;best='x'+i}}if(best){SB.px181=(SB.px181|0)+1;return best}}catch(e){SB.pxErr=(SB.pxErr|0)+1}const s='x'+(num(L.xi)%5);L.xi=num(L.xi)+1;return s}
 const LKS={t:0,ep:0,slot:'',h:'',n:0,err:0,busy:0,last:''};SB.lk=LKS;
 async function lockTick(){if(LKS.busy||SB.perm||SB.fixing||window.__FIXING||window.__DUP||!window.__SAVE_LOCK)return;const M=MPx();if(!M)return;const n=Date.now(),lk=+window.__SAVE_LOCK||0;if(!(lk>0)||n-lk<5000)return;if(LKS.ep===lk&&n-LKS.t<60000)return;
  LKS.busy=1;try{const js=curJs(),o=JSON.parse(js);if(!okSave(o))return;const cH=coreH181(o);if(LKS.ep===lk&&cH===LKS.h){LKS.t=n;return}
   const L=ld();if(LKS.ep!==lk){LKS.slot=await pickX181(L);LKS.ep=lk}
   await up(LKS.slot,js,'lock',n);LKS.t=n;LKS.h=cH;LKS.n++;L.lkh=cH;st(L)}catch(e){LKS.err++;LKS.last=eTxt(e);if(permE(e))SB.perm=1}finally{LKS.busy=0}}
 setInterval(()=>{lockTick().catch(()=>{LKS.busy=0})},5000);
 SB.lockTick=lockTick;/* ใช้ทดสอบ */
 CHK.push(()=>{const o=[];try{const n=Date.now(),M=MPx(),U=window.__ULK181||{};
   if(U.fail>=3)o.push('เซฟค้าง (รอบ 181): เก็บความคืบหน้าระหว่างล็อกเซฟลงเครื่องไม่ได้ '+U.fail+' ครั้ง ('+U.err+')');
   if(M&&!SB.perm&&!SB.busy&&!SB.fixing&&!window.__SAVE_LOCK&&!window.__DUP&&SB.scan&&n-num(SB.scanT)>180000&&pend181())o.push('เซฟค้าง (รอบ 181): มีความคืบหน้าในเครื่องที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ('+pend181()+')');
   const lk=+window.__SAVE_LOCK||0;if(M&&lk>0&&!window.__DUP&&!window.__FIXING&&!SB.fixing&&!SB.perm&&n-lk>120000&&n-num(LKS.t)>120000)o.push('เซฟค้าง (รอบ 181): ล็อกเซฟเกิน 2 นาทีแต่ยังไม่ได้ส่งความคืบหน้าขึ้นสำรอง');
   if(LKS.err>20)o.push('เซฟค้าง (รอบ 181): ส่งความคืบหน้าระหว่างล็อกล้มเหลว '+LKS.err+' ครั้ง ('+LKS.last+')')}catch(e){o.push('เซฟค้าง (รอบ 181) ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const n=Date.now(),U=window.__ULK181||{};
   if(U.fail>=3){try{bakPrune(2)}catch(e){}U.fail=0;U.t=0;fx.push(['ulk181a','คืนที่เก็บในเครื่องให้ความคืบหน้าระหว่างล็อก'])}
   if(!SB.busy&&!SB.perm&&SB.scan&&n-num(SB.scanT)>180000&&pend181()){SB.scan=0;fx.push(['ulk181b','สแกนส่งความคืบหน้าค้างในเครื่องขึ้นเซิร์ฟเวอร์ใหม่'])}
   const lk=+window.__SAVE_LOCK||0;if(lk>0&&n-lk>120000&&n-num(LKS.t)>120000&&!window.__DUP){LKS.busy=0;LKS.t=0;lockTick().catch(()=>{});fx.push(['ulk181c','ส่งความคืบหน้าระหว่างล็อกขึ้นสำรองใหม่'])}
   if(LKS.err>20){LKS.err=0;LKS.busy=0;fx.push(['ulk181d','ล้างตัวนับส่งความคืบหน้าระหว่างล็อก'])}}catch(e){}});
 SB.merge=o=>mergeMax(o);
 SB.snap=async kind=>{if(SB.perm||window.__DUP)return;const L=ld();const i=num(L[kind+'i']);try{await up(kind+(i%3),curJs(),kind);L[kind+'i']=i+1;st(L)}catch(e){SB.err++;SB.last=eTxt(e);if(permE(e))SB.perm=1}};/* rs = ก่อนรีเซ็ตเกม */
 /* ---------- รับคำสั่งกู้คืน ---------- */
 const MERGE_C=['gold','coin','sm','sh','sx','slr185'];/* รอบ 185: ตัวนับการล้างวิญญาณรวม ค่าห้ามลด */
 const mergeMax=o=>{const ch=[];
  MERGE_C.forEach(k=>{const a=num(S[k]),b=num(o[k]);if(b>a){S[k]=Math.floor(b);ch.push(k)}});
  ['enh','ins'].forEach(f=>{const m=o[f];if(!m||typeof m!=='object')return;if(!S[f]||typeof S[f]!=='object')S[f]={};Object.keys(m).forEach(k=>{const b=Math.floor(num(m[k]));if(b>Math.floor(num(S[f][k]))){S[f][k]=b;ch.push(f)}})});
  if(o.pg&&typeof o.pg==='object'){if(!S.pg||typeof S.pg!=='object')S.pg={};Object.keys(o.pg).forEach(k=>{const b=o.pg[k];if(typeof b==='number'&&Number.isFinite(b)&&b>num(S.pg[k])){S.pg[k]=b;ch.push('pg')}})}
  if(o.swu&&typeof o.swu==='object'){if(!S.swu||typeof S.swu!=='object')S.swu={};['me','e','d'].forEach(g=>{const q=o.swu[g];if(!q||typeof q!=='object')return;if(!S.swu[g]||typeof S.swu[g]!=='object')S.swu[g]={a:0,h:0,d:0};['a','h','d'].forEach(k=>{const b=Math.floor(num(q[k]));if(b>Math.floor(num(S.swu[g][k]))){S.swu[g][k]=b;ch.push('swu')}})})}
  {const P=PETAPI9,src=petsOf(o);if(src.length){if(!Array.isArray(S.pets))S.pets=[];if(!Array.isArray(S.pen))S.pen=[];const cap=P&&P.cap?P.cap():3;
   src.forEach(p=>{if(P&&P.ok&&!P.ok(p.k))return;const q=[...S.pets,...S.pen].find(x=>x&&x.id===p.id);
    if(q){if(num(p.rm)>num(q.rm)||(num(p.rm)===num(q.rm)&&num(p.xp)>num(q.xp))){q.rm=p.rm;q.xp=p.xp;ch.push('pets')}if(num(p.st)>num(q.st)){q.st=p.st;ch.push('pets')}return}
    if(Array.isArray(S.petRel)&&S.petRel.includes(p.id))return;const c=JSON.parse(JSON.stringify(p));delete c.pen56;if(S.pets.length<cap)S.pets.push(c);else S.pen.push(c);ch.push('pets')})}}/* รอบที่ 72: คืนสัตว์อสูรที่หาย และระดับอสูรที่ลดลง (ตัวที่เจ้าของปล่อยเองไม่คืน) แหวนเต็มเข้าคอกที่บ้าน */
  {const cnt=L=>{const m={};(Array.isArray(L)?L:[]).forEach(it=>{if(it&&I[it.id])m[it.id]=(m[it.id]||0)+Math.floor(num(it.q))});return m};const a=cnt(S.inv),b=cnt(o.inv);
   ['wpn','arm'].forEach(k=>{const id=o[k];if(typeof id==='string'&&I[id]&&S[k]!==id){b[id]=(b[id]||0)+1}});['wpn','arm'].forEach(k=>{const id=S[k];if(typeof id==='string'&&I[id])a[id]=(a[id]||0)+1});
   Object.keys(b).forEach(id=>{const d=b[id]-(a[id]||0);if(d>0&&d<=1e6){try{add(id,d);ch.push('inv')}catch(e){}}})}/* รอบที่ 72: ของในกระเป๋าที่หาย คืนส่วนที่ขาด (ผ่าน add ตัวกันเสกของยอมรับ) */
  if(Array.isArray(o.known)){if(!Array.isArray(S.known))S.known=[];o.known.forEach(k=>{if(typeof k==='string'&&SK[k]&&!S.known.includes(k)){S.known.push(k);ch.push('known')}})}
  {const B9=o.tp77;if(B9&&typeof B9==='object'&&!Array.isArray(B9)){if(!S.tp77||typeof S.tp77!=='object')S.tp77={};Object.keys(B9).forEach(e9=>{const q9=B9[e9];if(!q9||typeof q9!=='object'||!/^(metal|wood|water|fire|earth|thunder|wind|ice|dark)$/.test(e9))return;const l9=Math.max(0,Math.min(100,Math.floor(num(q9.l))));const c9=S.tp77[e9];if(l9>0&&(!c9||l9>Math.floor(num(c9.l)))){S.tp77[e9]={l:l9,p:0};ch.push('tp77')}})}}/* รอบที่ 81: คืนขั้นชุบร่างกายธาตุที่ลดลง */
  {const src=[];(Array.isArray(o.souls)?o.souls:[]).forEach(q=>src.push(q));if(o.sock&&typeof o.sock==='object'&&!Array.isArray(o.sock))Object.keys(o.sock).forEach(k=>src.push(o.sock[k]));
   src.forEach(q=>{if(!q||typeof q.u!=='string')return;const b=Math.floor(num(q.r));if(!b)return;const f=slFind(q.u);if(f&&f.o&&b>Math.floor(num(f.o.r))){f.o.r=b;ch.push('slr')}})}/* รอบ 185: ตัวนับการล้างของวิญญาณดวงที่ยังอยู่ ลดลงให้คืน (ดวงที่สลายแล้วไม่คืน) */
  return [...new Set(ch)]};
 const CHN={gold:'หินวิญญาณต่ำ',coin:'เหรียญทอง',sm:'หินวิญญาณระดับกลาง',sh:'หินวิญญาณระดับสูง',sx:'หินวิญญาณระดับสุดยอด',enh:'ระดับหลอม',ins:'จารึก',pg:'หลอมกายและหลอมจิต',swu:'ขั้นอัปสงครามสำนัก',tp77:'ขั้นชุบร่างกายธาตุ',known:'วิชา',pets:'สัตว์อสูร',inv:'ของในกระเป๋า',slr185:'จำนวนครั้งที่ล้างวิญญาณ',slr:'ตัวนับการล้างวิญญาณ'};
 async function applyFix(v,M,ref){if(!v||typeof v!=='object')return;const id=String(v.id||'').slice(0,40);if(!id||typeof v.js!=='string')return;
  if(!Array.isArray(S.fixd))S.fixd=[];
  if(S.fixd.includes(id)){try{await M.rt.remove(ref)}catch(e){}return}
  if(SB.fixing)return;let o;try{o=JSON.parse(v.js)}catch(e){SB.err++;SB.last='คำสั่งกู้คืน อ่านเซฟไม่ได้';return}if(!okSave(o)){SB.err++;SB.last='คำสั่งกู้คืน เซฟเสีย';return}
  SB.fixing=1;window.__FIXING=1;
  try{await up('pre',curJs(),'pre')}catch(e){}/* สำเนาก่อนกู้ ใช้ย้อนได้ */
  const fixd=S.fixd.concat(id).slice(-30);
  if(v.mode==='max'){const ch=mergeMax(o);S.fixd=fixd;try{save()}catch(e){}
   try{if(window.__CLOUD_FLUSH)await Promise.race([window.__CLOUD_FLUSH(true),new Promise(r=>setTimeout(r,8000))])}catch(e){}
   try{await M.rt.remove(ref)}catch(e){}SB.fixing=0;window.__FIXING=0;SB.fixN++;
   try{snd18('gong',.7)}catch(e){}say(ch.length?'ข้อมูลตัวละครของเจ้าได้รับการกู้คืนแล้ว ได้คืน '+ch.map(k=>CHN[k]||k).join(' '):'ข้อมูลตัวละครของเจ้าครบอยู่แล้ว ไม่มีค่าใดต้องคืน',1);
   try{bugLog('กู้เซฟ','รับคืนเฉพาะค่าที่ลดลง '+(ch.join(' ')||'ไม่มี'))}catch(e){}return}
  /* กู้ทั้งเซฟ: หยุดเกมเซฟทับ เขียนเซฟที่กู้ลงเครื่อง ส่งขึ้นเซิร์ฟเวอร์ แล้วโหลดใหม่ */
  window.__SAVE_LOCK=window.__SAVE_LOCK||Date.now();
  let C0=0;try{C0=num(window.__CSYNC&&window.__CSYNC.sv)}catch(e){}
  o.sv=Math.max(Math.floor(num(S.sv)),Math.floor(num(o.sv)),Math.floor(C0))+10;o.fixd=fixd;o.t=Date.now();delete o.dev;
  const js2=JSON.stringify(o),K=window.__KEY||'ipo1';
  try{localStorage.setItem('ipo_fixforce',JSON.stringify({k:K,id}))}catch(e){}
  let okW=true;try{localStorage.setItem(K,js2)}catch(e){okW=false}
  window.__FIXPUSH=1;let okP=false;try{if(window.__CLOUD_FLUSH){await Promise.race([window.__CLOUD_FLUSH(true),new Promise(r=>setTimeout(r,10000))]);okP=true}}catch(e){}
  try{await M.rt.remove(ref)}catch(e){}SB.fixN++;
  try{bugLog('กู้เซฟ','รับกู้ทั้งเซฟ '+id+(okW?'':' เขียนในเครื่องไม่สำเร็จ')+(okP?'':' ส่งขึ้นเซิร์ฟเวอร์ยังไม่ยืนยัน'))}catch(e){}
  try{snd18('gong',.7)}catch(e){}say('ข้อมูลตัวละครของเจ้าได้รับการกู้คืนแล้ว เกมจะโหลดใหม่ใน 4 วินาที ถ้าขึ้นหน้าเข้าสู่ระบบ ให้เข้าสู่ระบบอีกครั้ง',1);
  setTimeout(()=>{try{location.reload()}catch(e){}},4000)}
 setInterval(()=>{try{if(SB.att||SB.fixPerm||window.__DUP)return;const M=MPx();if(!M)return;SB.att=1;const u=M.auth.currentUser.uid,rd=M.rt,ref=rd.ref(M.rdb,'svfix/'+u);
   rd.onValue(ref,sn=>{try{const v=sn.val();if(v)applyFix(v,M,ref).catch(e=>{SB.err++;SB.last=eTxt(e);SB.fixing=0;window.__FIXING=0})}catch(e){SB.err++}},e=>{SB.err++;SB.last=eTxt(e);if(permE(e))SB.fixPerm=1;else SB.att=0})}catch(e){SB.err++;SB.att=0}},5000);
 /* ---------- เมนูผู้พัฒนา (F8): กู้เซฟผู้เล่น ---------- */
 const gm=()=>{try{return typeof isGM==='function'&&isGM()}catch(e){return false}};
 const TZc=ms=>{const d=new Date(ms+TZ);const p=n=>String(n).padStart(2,'0');return d.getUTCDate()+'/'+(d.getUTCMonth()+1)+'/'+(d.getUTCFullYear()+543)+' เวลา '+p(d.getUTCHours())+':'+p(d.getUTCMinutes())+' น.'};
 const SLN={m:'สำรองทุก 10 นาที',in:'ตอนเข้าเกม',rs:'ก่อนรีเซ็ตเกม',h:'สำรองรายชั่วโมง',d:'สำรองรายวัน',hw:'ตอนเงินและหินวิญญาณมากที่สุด',hv:'ตอนระดับหลอม จารึก และวิชามากที่สุด',lost:'เซฟที่ค่าสูงกว่าซึ่งแพ้ตอนเปลี่ยนเครื่อง หรือสำรองในเครื่อง',pre:'ก่อนถูกกู้คืนครั้งล่าสุด ใช้ย้อนการกู้คืน',manual:'สำรองด้วยมือ',unsent:'ความคืบหน้าล่าสุดที่ยังไม่ได้ขึ้นเซิร์ฟเวอร์ (เซฟค้างในเครื่อง)',lock:'ความคืบหน้าระหว่างเซฟล็อก ยังไม่ได้ขึ้นเซิร์ฟเวอร์'};/* รอบ 181: unsent lock */
 /* รอบ 181: เวลาของข้อมูลในเซฟ (ct) กับเวลาที่ส่งขึ้นเซิร์ฟเวอร์ (t) ห่างเกิน 5 นาที บอกทั้งสองเวลา ผู้พัฒนาจะได้รู้ว่าเซฟนี้เป็นของเวลาไหนจริง */
 const dT181=x=>num(x&&x.ct)||num(x&&x.t);
 const whenTxt=x=>{const d=dT181(x),u=num(x&&x.t);if(!d)return 'ไม่ทราบเวลา';return 'ข้อมูลเมื่อ '+TZc(d)+(u&&u-d>300000?' (ส่งขึ้นเซิร์ฟเวอร์เมื่อ '+TZc(u)+')':'')};
 const sumTxt=m=>rName(m.st)+' หินวิญญาณรวม '+fmt(m.w)+' ก้อน (คิดเป็นหินต่ำ) ระดับหลอมจารึกรวม '+fmt(m.iv)+' วิชา '+m.k+(m.pt!=null?' สัตว์อสูร '+m.pt+' ตัว':'');
 const gmErr=e=>permE(e)?'ฐานข้อมูลยังไม่อนุญาต ต้องวางกฎ svbak svidx svfix ในหน้า Realtime Database ส่วน Rules ก่อน':'ผิดพลาด '+eTxt(e);
 const detail=o=>['ขั้นพลัง '+rName(Math.floor(num(o.step))),'เหรียญทอง '+fmt(num(o.coin)),'หินวิญญาณต่ำ '+fmt(num(o.gold)/100),'หินวิญญาณระดับกลาง '+fmt(num(o.sm)),'หินวิญญาณระดับสูง '+fmt(num(o.sh)),'หินวิญญาณระดับสุดยอด '+fmt(num(o.sx)),
   'ระดับหลอมและจารึกรวม '+fmt(ivOf(o)),'หลอมกาย '+Math.floor(num(o.pg&&o.pg.body))+' หลอมจิต '+Math.floor(num(o.pg&&o.pg.mind)),'วิชา '+kOf(o),'สัตว์อสูร '+petsOf(o).length+' ตัว'+(petsOf(o).length?' ('+petsOf(o).slice(0,12).map(p=>String(p.n||p.k).slice(0,20)).join(' ')+')':''),'ของในกระเป๋า '+(Array.isArray(o.inv)?o.inv.length:0)+' ชนิด '+(Array.isArray(o.inv)?o.inv.reduce((a,it)=>a+(it?Math.floor(num(it.q)):0),0):0)+' ชิ้น'].join(' / ');
 async function gmPlayers(filter){if(!gm())return say('เฉพาะผู้พัฒนา');const M=MPx();if(!M)return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่อีกครั้ง');
  let v;try{v=(await M.rt.get(M.rt.ref(M.rdb,'svidx'))).val()||{}}catch(e){return say('[ผู้พัฒนา] โหลดรายชื่อไม่ได้ '+gmErr(e))}
  const f=String(filter||'').trim().toLowerCase();let L=Object.keys(v).map(u=>({u,n:String((v[u]&&v[u].n)||'ไม่มีชื่อ'),st:Math.floor(num(v[u]&&v[u].st)),t:num(v[u]&&v[u].t)})).filter(x=>!f||x.n.toLowerCase().includes(f));
  L.sort((a,b)=>b.t-a.t);if(!L.length)return say(f?'[ผู้พัฒนา] ไม่พบผู้เล่นชื่อ '+filter:'[ผู้พัฒนา] ยังไม่มีผู้เล่นที่มีเซฟสำรองบนเซิร์ฟเวอร์ (ผู้เล่นต้องเข้าเกมรุ่นนี้อย่างน้อยครั้งหนึ่ง)');
  menu('เลือกผู้เล่นที่จะกู้เซฟ '+L.length+' คน (สำรองล่าสุดก่อน)',L.slice(0,200).map(x=>({t:x.n+' '+rName(x.st)+' สำรองล่าสุด '+(x.t?TZc(x.t):'ไม่ทราบเวลา'),x})),{ent:it=>{mode='play';mn=null;gmSlots(it.x)}})}
 async function gmSlots(P){if(!gm())return;const M=MPx();if(!M)return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');
  let v,pend=null;try{v=(await M.rt.get(M.rt.ref(M.rdb,'svbak/'+P.u))).val()||{}}catch(e){return say('[ผู้พัฒนา] โหลดเซฟสำรองไม่ได้ '+gmErr(e))}
  try{pend=(await M.rt.get(M.rt.ref(M.rdb,'svfix/'+P.u))).val()}catch(e){}
  const L=Object.keys(v).map(k=>Object.assign({slot:k},v[k])).filter(x=>x&&typeof x.js==='string').sort((a,b)=>dT181(b)-dT181(a));/* รอบ 181: เรียงตามเวลาของข้อมูล */
  if(!L.length)return say('[ผู้พัฒนา] '+P.n+' ยังไม่มีเซฟสำรอง');
  const items=L.map(x=>({t:(SLN[x.src]||x.slot)+' '+whenTxt(x)+' / '+sumTxt(x),x}));
  if(pend&&pend.id)items.unshift({t:'มีคำสั่งกู้คืนค้างอยู่ (ผู้เล่นยังไม่ได้เข้าเกม) เลือกเพื่อยกเลิกคำสั่งนี้',cancel:1});
  menu('เซฟสำรองของ '+P.n+' '+L.length+' ชุด ใหม่สุดก่อน เลือกชุดที่จะกู้',items,{ent:it=>{mode='play';mn=null;
   if(it.cancel)return menu('ยกเลิกคำสั่งกู้คืนที่ค้างของ '+P.n+' ไหม',[{t:'ยกเลิกคำสั่ง',ok:1},{t:'ไม่ยกเลิก',ok:0}],{ent:async y=>{mode='play';mn=null;if(!y.ok)return say('ไม่ยกเลิก');try{await M.rt.remove(M.rt.ref(M.rdb,'svfix/'+P.u));say('[ผู้พัฒนา] ยกเลิกคำสั่งกู้คืนแล้ว')}catch(e){say('[ผู้พัฒนา] ยกเลิกไม่สำเร็จ '+gmErr(e))}}});
   gmPick(P,it.x)}})}
 function gmPick(P,x){if(!gm())return;let o;try{o=JSON.parse(x.js)}catch(e){return say('[ผู้พัฒนา] เซฟชุดนี้อ่านไม่ได้')}if(!okSave(o))return say('[ผู้พัฒนา] เซฟชุดนี้เสีย ใช้กู้ไม่ได้');
  const head=(SLN[x.src]||x.slot)+' '+whenTxt(x)+': '+detail(o);
  menu('เซฟของ '+P.n+' '+head,[{t:'คืนเฉพาะค่าที่ลดลง เงิน หินวิญญาณทุกระดับ ระดับหลอม จารึก หลอมกาย หลอมจิต ขั้นอัป วิชา สัตว์อสูร และของในกระเป๋าที่หาย เอาค่าที่สูงกว่า ความคืบหน้าอื่นไม่หาย (แนะนำ)',m:'max'},{t:'กู้ทั้งเซฟ ตัวละครกลับไปเหมือนตอนนั้นทุกอย่าง รวมของในกระเป๋าและตำแหน่ง ความคืบหน้าหลังจากนั้นหาย',m:'all'},{t:'ยกเลิก ไม่กู้',m:''}],{ent:it=>{mode='play';mn=null;if(!it.m)return say('ยกเลิก ไม่ได้กู้');
   menu('ยืนยัน'+(it.m==='all'?'กู้ทั้งเซฟ':'คืนเฉพาะค่าที่ลดลง')+' ให้ '+P.n+' จากเซฟ '+(SLN[x.src]||x.slot)+' '+whenTxt(x)+' ผู้เล่นออนไลน์จะได้รับทันที ถ้าออฟไลน์ได้รับตอนเข้าเกมครั้งถัดไป',[{t:'ยืนยัน ส่งคำสั่งกู้คืน',ok:1},{t:'ยกเลิก',ok:0}],{ent:async y=>{mode='play';mn=null;if(!y.ok)return say('ยกเลิก ไม่ได้กู้');
    const M=MPx();if(!M)return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');const id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    try{await M.rt.set(M.rt.ref(M.rdb,'svfix/'+P.u),{id,mode:it.m,js:x.js,src:String(x.slot).slice(0,8),by:M.auth.currentUser.uid,t:M.rt.serverTimestamp()});try{snd18('gong',.6)}catch(e){}say('[ผู้พัฒนา] ส่งคำสั่งกู้คืนให้ '+P.n+' แล้ว ผู้เล่นออนไลน์จะได้รับทันที ถ้าออฟไลน์ได้รับตอนเข้าเกมครั้งถัดไป เปิดเมนูนี้ดูได้ว่าคำสั่งยังค้างอยู่ไหม')}
    catch(e){say('[ผู้พัฒนา] ส่งคำสั่งกู้คืนไม่สำเร็จ '+gmErr(e))}}})}})}
 function gmStat(){const L=ld();say('[ผู้พัฒนา] ระบบสำรองเซฟของเครื่องนี้: ส่งขึ้นแล้ว '+SB.up+' ครั้ง'+(SB.okT?' ล่าสุด '+TZc(SB.okT):'')+(SB.perm?' ฐานข้อมูลยังไม่อนุญาต ต้องวางกฎ svbak svidx svfix':'')+(SB.fixPerm?' ช่องรับคำสั่งกู้คืนยังไม่อนุญาต ต้องวางกฎ svfix':'')+(SB.err?' ผิดพลาด '+SB.err+' ครั้ง ล่าสุด '+SB.last:' ไม่มีข้อผิดพลาด')+' รับคำสั่งกู้คืนแล้ว '+SB.fixN+' ครั้ง ส่งเซฟที่ค่าสูงกว่าขึ้นไปแล้ว '+num(L.xi)+' ชุด')}
 /* ---------- รอบ 121: ตรวจผู้เล่นผิดปกติ (F8) ผู้พัฒนาตัดสินเอง ระบบไม่แบนเอง ----------
    ข้อมูล: svmeta/{uid}/{ช่องสำรอง} = ข้อมูลย่อของเซฟสำรองทุกชุด (ขั้น ความคืบหน้ารวม หินรวม หลอมจารึก วิชา สัตว์อสูร ของแจก กู้เซฟ ลายเซ็น และรหัสค่าที่เป็นไปไม่ได้)
     เขียนพร้อม svbak ทุกครั้ง เล็กพอให้ผู้พัฒนาโหลดของทุกคนได้ในครั้งเดียว ตัวเซฟจริงโหลดเฉพาะตอนเลือกดูทีละคน
    ความเร็วฝึก = ความคืบหน้าที่เพิ่ม (แต้มฝึกของทุกขั้นที่ผ่าน + แต้มในขั้น) เทียบกับการนั่งสมาธิล้วน (MED_HOURS ชั่วโมงต่อขั้น) คิดเฉพาะช่วงที่ไม่มีของแจกหรือกู้เซฟ ห่างกันอย่างน้อย 5 นาที
    ไม่ตั้งเกณฑ์ตัดสินเอง เรียงจากน่าสงสัยมากไปน้อยพร้อมตัวเลข ผู้พัฒนาฟังแล้วตัดสินเอง (ผู้พัฒนาเลือก 19 พ.ย.) */
 const AUD120={c:{st:'ขั้นพลังเกินขั้นสูงสุดของเกมหรือไม่ใช่เลขขั้น',mn:'เงินหรือหินวิญญาณติดลบหรือค่าเสีย',ex:'แต้มฝึกติดลบหรือค่าเสีย',iv:'มีของที่ไม่มีในเกมรุ่นนี้ (ของเก่าที่ถอดออก หรือของที่เสกขึ้นเอง)',iq:'จำนวนของในกระเป๋าผิดรูป (ไม่ใช่จำนวนเต็มบวก)',en:'ระดับหลอมเกินเพดานของอุปกรณ์',tm:'เคยมีเซฟถูกแก้จากนอกเกม (ลายเซ็นเซฟไม่ตรง)'}};
 const aud120=o=>{const B=[];try{const ok=v=>typeof v==='number'&&Number.isFinite(v);
   if(!(Number.isInteger(o.step)&&o.step>=0&&o.step<R.length))B.push('st');
   if(['coin','gold','sm','sh','sx'].some(k=>o[k]!=null&&!(ok(o[k])&&o[k]>=0)))B.push('mn');
   if(o.exp!=null&&!(ok(o.exp)&&o.exp>=0))B.push('ex');
   const inv=Array.isArray(o.inv)?o.inv:[];if(inv.some(it=>it&&typeof it.id==='string'&&!I[it.id]))B.push('iv');
   if(inv.some(it=>!it||!(Number.isInteger(it.q)&&it.q>=1)))B.push('iq');
   if(o.enh&&typeof o.enh==='object'&&Object.keys(o.enh).some(id=>I[id]&&Math.floor(+o.enh[id]||0)>ecap(id)))B.push('en');
   if(Array.isArray(o.tmpl)&&o.tmpl.length)B.push('tm')}catch(e){}return B};
 const pp120=o=>{let n=0;const st=Math.max(0,Math.min(R.length,Math.floor(+o.step||0)));for(let i=0;i<st;i++)n+=+(R[i]&&R[i][3])||0;return n+Math.max(0,+o.exp||0)};
 const meta120=(o,m)=>({n:m.n,st:m.st,w:m.w,iv:m.iv,k:m.k,pt:m.pt,src:m.src,pp:Math.floor(pp120(o)),gs:o.giftSeen&&typeof o.giftSeen==='object'?Object.keys(o.giftSeen).length:0,fx:Array.isArray(o.fixd)?o.fixd.length:0,tm:Array.isArray(o.tmpl)?o.tmpl.length:0,bad:aud120(o).join(',').slice(0,60)});
 const medS120=st=>{const r=R[Math.max(0,Math.min(R.length-1,st))];return Math.max(1e-9,(+(r&&r[3])||1)/(MED_HOURS*3600))};
 const dur120=ms=>{const m=Math.round(ms/60000);return m<60?m+' นาที':Math.floor(m/60)+' ชั่วโมง'+(m%60?' '+(m%60)+' นาที':'')};
 const ana120=L=>{const A=L.filter(x=>x&&Number.isFinite(+x.t)).sort((a,b)=>a.t-b.t);const r={bad:new Set(),best:null,wbest:null,n:A.length};
   A.forEach(x=>String(x.bad||'').split(',').filter(c=>AUD120.c[c]).forEach(c=>r.bad.add(c)));
   r.skip=0;for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],dt=b.t-a.t;if(dt<300000)continue;if(+b.gs!==+a.gs||+b.fx!==+a.fx){if((+b.pp||0)>(+a.pp||0)||(+b.w||0)>(+a.w||0))r.skip++;continue}
    const dp=(+b.pp||0)-(+a.pp||0);if(dp>0){const mult=(dp/(dt/1000))/medS120(Math.floor(+a.st||0));if(!r.best||mult>r.best.m)r.best={m:mult,a,b,dt}}
    const dw=(+b.w||0)-(+a.w||0);if(dw>0){const ph=dw/(dt/3600000);if(!r.wbest||ph>r.wbest.ph)r.wbest={ph,a,b,dt,dw}}}
   r.score=r.bad.size*1e9+(r.best?r.best.m:0);return r};
 const why120=r=>{const o=[];r.bad.forEach(c=>o.push(AUD120.c[c]));
   if(r.best)o.push('ฝึกเร็วสุด '+(r.best.m>=10?fmt(r.best.m):r.best.m.toFixed(1))+' เท่าของการนั่งสมาธิล้วน ('+rName(+r.best.a.st||0)+' เป็น '+rName(+r.best.b.st||0)+' ใน '+dur120(r.best.dt)+' ช่วง '+TZc(+r.best.b.t)+')');
   if(r.wbest)o.push('หินวิญญาณรวมเพิ่มเร็วสุด '+fmt(r.wbest.dw)+' ก้อน ใน '+dur120(r.wbest.dt));
   if(r.skip)o.push('มี '+r.skip+' ช่วงที่โตขึ้นพร้อมได้ของแจกหรือถูกกู้เซฟ ไม่นำมาคิดความเร็ว ดูประวัติการเติบโตประกอบ');
   if(!o.length)o.push(r.n<2?'ข้อมูลยังน้อย ต้องมีเซฟสำรองอย่างน้อย 2 ชุดห่างกัน 5 นาทีขึ้นไป':'ไม่พบสิ่งผิดปกติ');return o};
 window.__ADMSCAN=()=>gmScan120();async function gmScan120(){if(!gm()&&!(typeof window.__ADMHAS==='function'&&window.__ADMHAS('b')))return say('เฉพาะผู้พัฒนา');const M=MPx();if(!M)return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ ลองใหม่อีกครั้ง');say('[ผู้พัฒนา] กำลังตรวจผู้เล่นทุกคน รอสักครู่');
  let ix,mt;try{ix=(await M.rt.get(M.rt.ref(M.rdb,'svidx'))).val()||{};mt=(await M.rt.get(M.rt.ref(M.rdb,'svmeta'))).val()||{}}catch(e){return say('[ผู้พัฒนา] โหลดข้อมูลไม่ได้ '+(permE(e)?'ฐานข้อมูลยังไม่อนุญาตช่อง svmeta ต้องวางกฎฐานข้อมูลชุดรอบ 121 ก่อน':gmErr(e)))}
  let BN={};try{BN=window.__BAN93||{}}catch(e){}
  const U=new Set([...Object.keys(ix),...Object.keys(mt)]);const L=[...U].map(u=>{const ms=mt[u]&&typeof mt[u]==='object'?Object.keys(mt[u]).map(k=>mt[u][k]):[];const r=ana120(ms);const last=ms.reduce((a,x)=>x&&+x.t>(a?+a.t:0)?x:a,null);
    return{u,n:String((ix[u]&&ix[u].n)||(last&&last.n)||'ไม่มีชื่อ').slice(0,24),st:Math.floor(+((last&&last.st)!=null?last.st:(ix[u]&&ix[u].st))||0),r,ban:!!BN[u]}});
  if(!L.length)return say('[ผู้พัฒนา] ยังไม่มีข้อมูลผู้เล่น ผู้เล่นต้องเข้าเกมรุ่นนี้และเล่นสักพักก่อน');
  L.sort((a,b)=>b.r.score-a.r.score);const nb=L.filter(x=>x.r.bad.size).length,nd=L.filter(x=>x.r.n>=2).length;
  menu('ตรวจผู้เล่น '+L.length+' คน มีค่าที่เป็นไปไม่ได้ '+nb+' คน มีข้อมูลการเติบโตพอคิดความเร็ว '+nd+' คน เรียงจากน่าสงสัยมากไปน้อย',L.slice(0,200).map(x=>({t:x.n+(x.ban?' (ถูกแบนแล้ว)':'')+' '+rName(x.st)+': '+why120(x.r).join(' / '),x})),{ent:it=>{mode='play';mn=null;gmP120(it.x)}})}
 async function gmP120(P){if(!gm()&&!(typeof window.__ADMHAS==='function'&&window.__ADMHAS('b')))return;/* รอบ 144: ผู้ดูแลที่มีสิทธิ์ตรวจและแบนใช้ได้ ยกเว้นย้อนเซฟ */const M=MPx();if(!M)return say('[ผู้พัฒนา] ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');
  menu('ผู้เล่น '+P.n+' '+rName(P.st),[{t:'ฟังเหตุที่น่าสงสัย',a:'w'},{t:'ดูตัวละครตอนนี้ ขั้นพลัง เงิน หลอม และตรวจลายเซ็นเซฟ',a:'c'},{t:'ดูของในกระเป๋าและอุปกรณ์ที่สวม',a:'i'},{t:'ดูสัตว์อสูร',a:'p'},{t:'ประวัติการเติบโตจากเซฟสำรอง ใหม่สุดก่อน',a:'h'},...(gm()?[{t:'ย้อนเซฟ เลือกเซฟสำรองก่อนเริ่มโกง',a:'r'}]:[]),{t:P.ban?'บัญชีนี้ถูกแบนแล้ว (ยกเลิกแบนได้ที่เมนูผู้เล่นออนไลน์และบอท)':'แบนบัญชีนี้',a:P.ban?'':'b'}],{ent:async x=>{mode='play';mn=null;
   if(x.a==='w')return say('[ผู้พัฒนา] '+P.n+': '+why120(P.r).join(' / '),1);
   if(x.a==='r')return gmSlots(P);
   if(x.a==='h'){let v={};try{v=(await M.rt.get(M.rt.ref(M.rdb,'svmeta/'+P.u))).val()||{}}catch(e){return say('[ผู้พัฒนา] โหลดประวัติไม่ได้ '+gmErr(e))}
    const H=Object.keys(v).map(k=>v[k]).filter(q=>q&&Number.isFinite(+q.t)).sort((a,b)=>b.t-a.t);if(!H.length)return say('[ผู้พัฒนา] '+P.n+' ยังไม่มีประวัติ');
    return menu('ประวัติการเติบโตของ '+P.n+' '+H.length+' ชุด',H.map(q=>({t:TZc(+q.t)+': '+sumTxt(q)+(+q.gs?' ของแจกที่รับแล้ว '+q.gs+' ครั้ง':'')+(+q.fx?' ถูกกู้เซฟ '+q.fx+' ครั้ง':'')+(q.bad?' ค่าที่เป็นไปไม่ได้: '+String(q.bad).split(',').map(c=>AUD120.c[c]||c).join(' และ '):'')})),{ent:()=>{mode='play';mn=null}})}
   if(x.a==='b')return menu('ยืนยันแบน '+P.n+' บัญชีนี้จะเขียนอะไรขึ้นเซิร์ฟเวอร์ไม่ได้อีก ทั้งเซฟ ตำแหน่ง แชท และการโจมตี ชื่อหายจากเกมของทุกคน ยกเลิกแบนได้ภายหลัง',[{t:'ยืนยัน แบน',ok:1},{t:'ยกเลิก ไม่แบน',ok:0}],{ent:y=>{mode='play';mn=null;if(!y.ok)return say('ไม่แบน');
    try{const F=window.__NL77&&window.__NL77.ban93f;if(F&&typeof F.doBan==='function')return F.doBan([{id:P.u,n:P.n}],()=>{P.ban=true})}catch(e){}
    const up9={};up9['ban/'+P.u]=Object.assign({n:P.n.slice(0,24),t:Date.now()},gm()?{}:{by:M.auth.currentUser.uid});up9['online/'+P.u]=null;M.rt.update(M.rt.ref(M.rdb),up9).then(()=>{P.ban=true;try{(window.__BAN93=window.__BAN93||{})[P.u]=1}catch(e){}say('[ผู้พัฒนา] แบน '+P.n+' แล้ว')}).catch(e=>say('[ผู้พัฒนา] แบนไม่สำเร็จ '+gmErr(e)))}});
   let o=null,js='';try{const v=(await M.rt.get(M.rt.ref(M.rdb,'saves/'+P.u))).val();js=v&&typeof v.js==='string'?v.js:'';o=js?JSON.parse(js):null}catch(e){return say('[ผู้พัฒนา] โหลดเซฟของ '+P.n+' ไม่ได้ '+gmErr(e))}
   if(!o||typeof o!=='object')return say('[ผู้พัฒนา] ไม่พบเซฟหลักของ '+P.n+' บนเซิร์ฟเวอร์ ลองดูจากเมนูย้อนเซฟ');
   if(x.a==='c'){const sg=(()=>{try{return sgSt99(js)}catch(e){return 'bad'}})(),B=aud120(o);
    return say('[ผู้พัฒนา] '+P.n+': '+detail(o)+' / ลายเซ็นเซฟ '+(sg==='ok'?'ตรง เซฟนี้เขียนจากในเกม':sg==='none'?'ไม่มี (เซฟรุ่นเก่า)':'ไม่ตรง เซฟนี้ถูกแก้จากนอกเกม')+' / '+(B.length?'ค่าที่เป็นไปไม่ได้: '+B.map(c=>AUD120.c[c]).join(' และ '):'ไม่พบค่าที่เป็นไปไม่ได้'),1)}
   if(x.a==='i'){const en=id=>{const n=o.enh&&Math.floor(+o.enh[id]||0);return n>0?' หลอมขั้น '+n:''},nm=id=>I[id]?I[id].n:'ของที่ไม่มีในเกม รหัส '+String(id).slice(0,20);const Q=[];
    if(o.wpn)Q.push({t:'สวมอาวุธ '+nm(o.wpn)+en(o.wpn)});if(o.arm)Q.push({t:'สวมเกราะ '+nm(o.arm)+en(o.arm)});if(o.acc&&typeof o.acc==='object')Object.keys(o.acc).forEach(k=>{if(o.acc[k])Q.push({t:'สวม'+((typeof ACSL==='object'&&ACSL[k])||'เครื่องประดับ')+' '+nm(o.acc[k])+en(o.acc[k])})});
    (Array.isArray(o.inv)?o.inv:[]).forEach(it=>{if(it)Q.push({t:nm(it.id)+' '+(Number.isFinite(+it.q)?fmt(+it.q):'จำนวนเสีย')+' ชิ้น'+en(it.id)})});
    if(!Q.length)return say('[ผู้พัฒนา] '+P.n+' ไม่มีของ');return menu('ของของ '+P.n+' '+Q.length+' รายการ',Q,{ent:()=>{mode='play';mn=null}})}
   if(x.a==='p'){const T=petsOf(o);if(!T.length)return say('[ผู้พัฒนา] '+P.n+' ไม่มีสัตว์อสูร');
    return menu('สัตว์อสูรของ '+P.n+' '+T.length+' ตัว',T.map(p=>({t:String(p.n||(MD[p.k]&&MD[p.k].n)||p.k||p.id).slice(0,40)+(Number.isFinite(+p.lv)?' ระดับ '+Math.floor(+p.lv):'')})),{ent:()=>{mode='play';mn=null}})}
  }})}
 window.__R120GM={aud120,pp120,ana120,why120,meta120};
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(aud120({step:1,exp:0,coin:1,gold:1,inv:[]}).length)is.push('ตรวจผู้เล่นผิดปกติ: เซฟปกติถูกฟ้องผิด');if(aud120({step:-1,coin:-1,inv:[{id:'zz_none_120',q:0}],tmpl:[{}]}).length<4)is.push('ตรวจผู้เล่นผิดปกติ: เซฟผิดปกติตรวจไม่เจอ');
  const r=ana120([{st:1,pp:pp120({step:1}),t:0,gs:0,fx:0,w:0},{st:3,pp:pp120({step:3}),t:600000,gs:0,fx:0,w:5}]);if(!(r.best&&r.best.m>1))is.push('ตรวจผู้เล่นผิดปกติ: คิดความเร็วฝึกไม่ได้');
  if(!(Number.isFinite(medS120(0))&&medS120(0)>0))is.push('ตรวจผู้เล่นผิดปกติ: อัตรานั่งสมาธิล้วนผิด');if(!GMREG.some(x=>x&&x.a==='scan120'))is.push('ตรวจผู้เล่นผิดปกติ: ไม่มีในเมนู F8');why120(r).forEach(t=>{if(/undefined|NaN/.test(t))is.push('ตรวจผู้เล่นผิดปกติ: ข้อความมีค่าเสีย '+t)})}catch(e){is.push('ตรวจผู้เล่นผิดปกติ: ตัวตรวจพัง '+e.message)}});
 GMREG.push({t:'ตรวจผู้เล่นผิดปกติ ฟังรายชื่อเรียงจากน่าสงสัยมากไปน้อย ดูของในตัว ประวัติการเติบโต ย้อนเซฟ และแบน',a:'scan120',f:()=>{mode='play';mn=null;gmScan120()}});
 GMREG.push({t:'กู้เซฟผู้เล่น (เงิน หินวิญญาณ หลอม จารึก วิชา สัตว์อสูร ที่หาย) จากเซฟสำรองบนเซิร์ฟเวอร์',a:'sb69',f:()=>{if(!gm())return say('เฉพาะผู้พัฒนา');
  menu('กู้เซฟผู้เล่น',[{t:'ค้นหาผู้เล่นตามชื่อ',a:'q'},{t:'รายชื่อผู้เล่นทั้งหมด สำรองล่าสุดก่อน',a:'l'},{t:'สำรองเซฟของเจ้าเดี๋ยวนี้ (ทดสอบระบบ)',a:'u'},{t:'ฟังสถานะระบบสำรองของเครื่องนี้',a:'s'}],{ent:x=>{mode='play';mn=null;
   if(x.a==='q')return ask('พิมพ์ชื่อผู้เล่นหรือบางส่วนของชื่อ',v=>{const f=String(v||'').trim();if(!f)return say('ยังไม่ได้พิมพ์ชื่อ');gmPlayers(f)});
   if(x.a==='l')return gmPlayers('');if(x.a==='s')return gmStat();
   up('manual',curJs(),'manual').then(()=>say('[ผู้พัฒนา] สำรองเซฟของเจ้าขึ้นเซิร์ฟเวอร์แล้ว')).catch(e=>{SB.err++;SB.last=eTxt(e);say('[ผู้พัฒนา] สำรองไม่สำเร็จ '+gmErr(e))})}})}});
 /* ---------- เสียง: บัฟเฟอร์เสียง (Shift L) และตรวจเสียงสะดุดจริงจากเบราว์เซอร์ ---------- */
 const ABN={n:'ปกติ 0.05 วินาที',l:'ใหญ่ 0.1 วินาที',x:'ใหญ่ที่สุด 0.2 วินาที'};
 const abSet=()=>{try{return localStorage.getItem('ipo_abuf')||''}catch(e){return ''}};
 window.__ABN=()=>{let k='n';try{k=window.__ABUFK()}catch(e){}return(ABN[k]||ABN.n)+(abSet()?'':' (เกมเลือกตามเครื่อง)')};
 window.__ABMENU=()=>{if(mode!=='play')return;menu('บัฟเฟอร์เสียง ตอนนี้ '+window.__ABN()+' ยิ่งใหญ่ เสียงยิ่งไม่แตกไม่กระตุก แต่ช้ากว่าการกดเล็กน้อย มีผลหลังรีเฟรชหน้าเกม',[{t:'เลือกตามเครื่อง (อัตโนมัติ)',k:''},{t:'ปกติ 0.05 วินาที',k:'n'},{t:'ใหญ่ 0.1 วินาที แนะนำถ้าเสียงแตกหรือกระตุก',k:'l'},{t:'ใหญ่ที่สุด 0.2 วินาที สำหรับเครื่องที่ยังแตกอยู่',k:'x'}],{ent:x=>{mode='play';mn=null;try{if(x.k)localStorage.setItem('ipo_abuf',x.k);else localStorage.removeItem('ipo_abuf')}catch(e){}
  try{sfx('pickq')}catch(e){}say('ตั้งบัฟเฟอร์เสียง '+window.__ABN()+' รีเฟรชหน้าเกมหนึ่งครั้งเพื่อให้มีผล',1)}})};
 /* เครื่องที่เคยเปิดโหมดลื่น (เพราะทำงานไม่ทัน หรือผู้เล่นเปิดเอง) ครั้งหน้าใช้บัฟเฟอร์ใหญ่ตั้งแต่เริ่ม / เบราว์เซอร์ที่บอกจำนวนครั้งที่เสียงสะดุดได้ (playoutStats) ถ้าสะดุดซ้ำ ขยายบัฟเฟอร์ให้เอง */
 {let last=-1,hist=[],told=0;setInterval(()=>{try{const P=window.__PERF;if(P&&P.run&&!abSet()){try{localStorage.setItem('ipo_abuf','l')}catch(e){}}
   const c=window.__ACNOW,ps=c&&c.playoutStats;if(!ps||document.hidden)return;const ev=+ps.fallbackFramesEvents;if(!Number.isFinite(ev))return;if(last<0){last=ev;return}hist.push(ev-last);last=ev;if(hist.length>6)hist.shift();
   const n=hist.reduce((a,b)=>a+b,0);if(n>=3&&!told){const k=window.__ABUFK(),nx=k==='n'?'l':k==='l'?'x':'';if(nx){try{localStorage.setItem('ipo_abuf',nx)}catch(e){}}told=1;hist=[];try{(window.__RVL||[]).forEach(r=>{try{r.kill&&r.kill()}catch(e){}})}catch(e){}if(P&&!P.low){P.low=true;P.run=1}
    try{bugLog('เสียงสะดุด','เบราว์เซอร์รายงานเสียงสะดุด '+n+' ครั้งใน 1 นาที ขยายบัฟเฟอร์เป็น '+(nx||k))}catch(e){}say('เสียงสะดุด เกมขยายบัฟเฟอร์เสียงและเปิดโหมดลื่นให้แล้ว รีเฟรชหน้าเกมหนึ่งครั้งเพื่อให้ลื่นเต็มที่ ปรับเองได้ด้วย Shift L',1)}}catch(e){}},10000)}
 /* ---------- ตัวตรวจ ---------- */
 CHK.push(()=>{const o=[];try{if(typeof window.__MKAC!=='function'||typeof window.__ABUFK!=='function')o.push('เสียง: ตัวสร้างระบบเสียงหาย');const k=window.__ABUFK();if(!window.__ABUF[k])o.push('เสียง: ขนาดบัฟเฟอร์ผิด '+k);
   const op=window.__ACOPT();if(!op||!(op.latencyHint>=.04&&op.latencyHint<=.25))o.push('เสียง: ค่าบัฟเฟอร์ผิด');
   if(S.fixd!=null&&!Array.isArray(S.fixd))S.fixd=[];if(typeof window.__ABMENU!=='function'||typeof window.__ABN!=='function')o.push('เสียง: เมนูบัฟเฟอร์หาย');
   if(!GMREG.some(g=>g.a==='sb69'))o.push('กู้เซฟ: เมนูผู้พัฒนาหาย');if(SB.err>50&&!SB.perm)o.push('สำรองเซฟ: ผิดพลาด '+SB.err+' ครั้ง '+SB.last)}catch(e){o.push('รอบที่ 69: ตัวตรวจพัง '+e.message)}return o});
})()}catch(e){console.error('R69',e);try{bugLog('รอบที่ 69','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001960]

//#region [game 001970] รอบที่ 71 (13 พ.ย. 2569): ผู้พัฒนาเขียนประกาศถึงผู้เล่นทุกคนได้จาก F8 ส่งในช่อง gift…
try{(()=>{/* ===== รอบที่ 71 (13 พ.ย. 2569): ผู้พัฒนาเขียนประกาศถึงผู้เล่นทุกคนได้จาก F8 =====
   ส่งในช่อง giftall แบบ {an:1,msg:ข้อความ} (ผู้พัฒนาเขียนได้คนเดียว ทุกคนอ่านได้ ไม่ต้องวางกฎใหม่) ตัวรับของขวัญส่งต่อมาที่ AN.put
   คนออนไลน์ได้ยินทันที คนออฟไลน์ได้ยินตอนเข้าเกมครั้งถัดไป (ประกาศเก่าเกิน 7 วันเก็บในประวัติอย่างเดียว) ทุกประกาศอยู่หมวด ระบบ */
 const AN={err:0,n:0,last:''};window.__AN71=AN;
 const now=()=>{let t=Date.now();try{if(HOOK.srvNow)t=HOOK.srvNow()}catch(e){}return t};
 const clean=m=>String(m||'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,300);
 AN.put=(key,v)=>{try{const m=clean(v&&v.msg);if(!m)return;AN.n++;const age=now()-(+v.t||0);
   const by9=v.adm===1?'ประกาศจาก'+String(v.f||'ผู้ดูแลเกม').replace(/[<>]/g,'').slice(0,40):'ประกาศจากผู้พัฒนา';/* รอบ 144: ประกาศของผู้ดูแล */if(v.adm===1){if(age<600000){try{annSnd('r_lnnm_1',.7)}catch(e){}say(by9+': '+m,1);return}if(age<7*86400000){say(by9+' ระหว่างที่เจ้าออฟไลน์ '+agoTxt(age)+': '+m,1);return}histPush(by9+': '+m,+v.t||0);return}
   if(age<600000){try{annSnd('r_lnnm_1',.7)}catch(e){}say('ประกาศจากผู้พัฒนา: '+m,1);return}/* รอบ 222 ส่วนที่ 10: ประกาศจากผู้พัฒนาและผู้ดูแลเกมใช้เสียงที่ผู้บงการเลือก (หน้าฟังเลือกชุดที่ 10 ตัวเลือก 7 เดิมเสียงฆ้อง ไฟล์ฆ้องยังอยู่ในคลัง) */
   if(age<7*86400000){say('ประกาศจากผู้พัฒนา ระหว่างที่เจ้าออฟไลน์ '+agoTxt(age)+': '+m,1);return}
   histPush('ประกาศจากผู้พัฒนา: '+m,+v.t||0)}catch(e){AN.err++}};
 const gm=()=>{try{return typeof isGM==='function'&&isGM()}catch(e){return false}};
 async function post(m){const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;if(!M||!M.ready||!M.auth||!M.auth.currentUser)throw new Error('ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');await M.rt.set(M.rt.push(M.rt.ref(M.rdb,'giftall')),{an:1,msg:m,f:'ผู้พัฒนา',by:M.auth.currentUser.uid,t:M.rt.serverTimestamp()})}
 GMREG.push({t:'เขียนประกาศถึงผู้เล่นทุกคน (ขึ้นหมวดระบบ คนออฟไลน์ได้ยินตอนเข้าเกม)',a:'an71',f:()=>{if(!gm())return say('เฉพาะผู้พัฒนา');
  ask('พิมพ์ประกาศถึงผู้เล่นทุกคน ไม่เกิน 300 ตัวอักษร ผู้เล่นจะได้ยินว่า ประกาศจากผู้พัฒนา ตามด้วยข้อความนี้',v=>{const m=clean(v);if(!m)return say('ยังไม่ได้พิมพ์ประกาศ');
   menu('ยืนยันส่งประกาศ: '+m,[{t:'ยืนยัน ส่งประกาศถึงผู้เล่นทุกคน',ok:1},{t:'ยกเลิก ไม่ส่ง',ok:0}],{ent:async x=>{mode='play';mn=null;if(!x.ok)return say('ยกเลิก ไม่ได้ส่งประกาศ');
    try{await post(m);AN.last=m;say('[ผู้พัฒนา] ส่งประกาศแล้ว ผู้เล่นออนไลน์ได้ยินทันที คนออฟไลน์ได้ยินตอนเข้าเกม')}catch(e){AN.err++;say('[ผู้พัฒนา] ส่งประกาศไม่สำเร็จ '+String((e&&(e.code||e.message))||e).slice(0,80))}}})})}});
 CHK.push(()=>{const o=[];try{if(typeof window.__AN71.put!=='function')o.push('ประกาศผู้พัฒนา: ตัวรับหาย');if(!GMREG.some(g=>g.a==='an71'))o.push('ประกาศผู้พัฒนา: เมนูหาย');if(AN.err>20)o.push('ประกาศผู้พัฒนา: ผิดพลาด '+AN.err+' ครั้ง')}catch(e){o.push('ประกาศผู้พัฒนา: ตัวตรวจพัง')}return o});
})()}catch(e){console.error('R71',e);try{bugLog('รอบที่ 71','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001970]

//#region [game 002020] รอบ 99 (16 พฤศจิกายน 2569): ตรวจเซฟถูกแก้นอกเกม ตัวตรวจ ตัวซ่อม และล้างบันทึกการอัพเ…

/* ===== รอบ 99 (16 พฤศจิกายน 2569): ตรวจเซฟถูกแก้นอกเกม ตัวตรวจ ตัวซ่อม และล้างบันทึกการอัพเดทเก่า ใส่ข่าวงานล่าสุดแทน =====
   1) ตัวเลือกเซฟตอนเข้าเกม (นอกตัวเกม) ตรวจลายเซ็นเซฟ ck แล้วฝากผลไว้ที่ window.__TAMPER เกมอ่านครั้งเดียวแล้วลบทิ้ง บันทึกลง S.tmpl (เก็บ 10 ครั้งล่าสุด ให้ผู้ดูแลดูได้ในเซฟ) และบอกผู้เล่น
   2) CHK ตรวจทุก 60 วินาทีว่าเซฟล่าสุดในเครื่องลายเซ็นตรง ผิด 2 ครั้งติดกันจึงฟ้อง ตัวซ่อมสั่งบันทึกใหม่ให้ลายเซ็นกลับมาตรง
   3) ตัวตรวจตอนเริ่ม ทดสอบสูตรลายเซ็นกับเซฟจำลอง และตรวจว่าทางลัดเสกค่าเดิม (window.__R14 __R15 __R15C __PETAPI __ARENA7) ปิดแล้ว */
try{(()=>{
 const T9=window.__TAMPER;try{delete window.__TAMPER}catch(e){window.__TAMPER=undefined}
 if(S.tmpl!=null&&!Array.isArray(S.tmpl))S.tmpl=[];/* เซฟเก่าไม่มีช่องนี้ ไม่ต้องสร้าง */
 const TP={bad:0,chkT:0,last:'',fix:0};
 if(T9&&typeof T9==='object'){try{if(!Array.isArray(S.tmpl))S.tmpl=[];const n=x=>Number.isFinite(+x)?Math.floor(+x):0;
   S.tmpl.push({t:n(T9.t)||Date.now(),w:String(T9.w||'').slice(0,8),sL:String(T9.sL||'').slice(0,5),sC:String(T9.sC||'').slice(0,5),stL:n(T9.stL),stC:n(T9.stC),wL:n(T9.wL),wC:n(T9.wC)});S.tmpl=S.tmpl.slice(-10);
   bugLog('ตรวจเซฟ','ลายเซ็นเซฟไม่ตรง แบบ '+T9.w+' ขั้นในเครื่อง '+T9.stL+' บนเซิร์ฟเวอร์ '+T9.stC);
   const msg=T9.w==='local'?'เซฟในเครื่องนี้ถูกแก้จากภายนอกเกม เกมจึงใช้เซฟล่าสุดบนเซิร์ฟเวอร์แทน':T9.w==='server'?'เซฟบนเซิร์ฟเวอร์ถูกแก้จากภายนอกเกม เกมจึงใช้เซฟในเครื่องนี้แทน':'เซฟของบัญชีนี้ไม่ตรงกับที่เกมบันทึกไว้ เกมจดเรื่องนี้ไว้ให้ผู้ดูแลตรวจ';
   setTimeout(()=>{try{say(msg,1)}catch(e){}},5000)}catch(e){}}
 CHK.push(()=>{const o=[];try{const now=Date.now();if(now-TP.chkT<60000)return TP.bad>=2?['ลายเซ็นเซฟ: เซฟล่าสุดในเครื่องตรวจลายเซ็นไม่ผ่าน ('+TP.last+')']:o;TP.chkT=now;
   if(window.__DUP||window.__SAVE_LOCK||!SAVEH.okT||now-SAVEH.okT>120000)return o;
   const K=window.__KEY||'ipo1';let t=null;try{t=localStorage.getItem(K)}catch(e){}if(!t)return o;const st=sgSt99(t);
   if(st==='ok')TP.bad=0;else{TP.bad++;TP.last=st}if(TP.bad>=2)o.push('ลายเซ็นเซฟ: เซฟล่าสุดในเครื่องตรวจลายเซ็นไม่ผ่าน ('+st+')');
   if(S.tmpl!=null&&!Array.isArray(S.tmpl))o.push('ตรวจเซฟ: ประวัติเซฟถูกแก้ข้อมูลผิด')}catch(e){o.push('รอบ 99: ตัวตรวจลายเซ็นพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(TP.bad>=2){TP.bad=0;TP.chkT=0;TP.fix++;if(typeof window.__SAVEFN==='function')window.__SAVEFN();fx.push(['sig99','ลายเซ็นเซฟไม่ตรง บันทึกเซฟใหม่ให้แล้ว'])}if(S.tmpl!=null&&!Array.isArray(S.tmpl)){S.tmpl=[];fx.push(['tmpl99','ประวัติเซฟถูกแก้ข้อมูลเสีย ล้างแล้ว'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   const o={a:1,b:'มรรคาเซียน ทดสอบ',c:[1,2.5,-0,1e21,{d:null,e:'ก'}],f:{'2':'x','1':'y',z:true}};const b=JSON.stringify(o),js=b.slice(0,-1)+',"ck":"'+sg99(b)+'"}';
   if(sgSt99(js)!=='ok')is.push('ลายเซ็นเซฟ: สูตรตรวจเซฟจำลองไม่ผ่าน');
   const o2=JSON.parse(js);o2.dev='abc';if(sgSt99(JSON.stringify(o2))!=='ok')is.push('ลายเซ็นเซฟ: เพิ่มรหัสเครื่องแล้วลายเซ็นไม่ผ่าน');
   if(sgSt99(js.replace('"a":1','"a":2'))!=='bad')is.push('ลายเซ็นเซฟ: เซฟที่ถูกแก้ยังตรวจผ่าน');if(sgSt99(b)!=='none')is.push('ลายเซ็นเซฟ: เซฟเก่าไม่มีลายเซ็นตรวจผิด');
   ['__R14','__R15','__R15C','__PETAPI','__ARENA7'].forEach(k=>{if(window[k]!==undefined)is.push('ทางลัดเสกค่า: window.'+k+' ยังเปิดอยู่')});
   if(!PETAPI9||typeof PETAPI9.pets!=='function')is.push('ระบบสัตว์อสูร: ตัวเชื่อม PETAPI9 หาย');if(!ARENA79||typeof ARENA79.act!=='function')is.push('ลานประลอง: ตัวเชื่อม ARENA79 หาย');
   if(!window.__HRUN99)is.push('ม้าวิ่งผ่าน: ระบบไม่ทำงาน')}catch(e){is.push('รอบ 99: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 CHK.push(()=>{const o=[];try{const C9=window.__CSYNC;if(!C9||typeof C9.rd!=='function')return o;const r=C9.rd();if(r.perm)o.push('เซฟหลัก: ฐานข้อมูลยังไม่อนุญาตช่อง saves ตอนนี้ส่งเซฟเข้า Firestore อย่างเดียวแบบเดิม (ต้องวางกฎฉบับเต็ม)');else if(r.ok&&r.err&&r.err!=='noinit'&&!window.__SAVE_LOCK&&!window.__DUP)o.push('เซฟหลัก: ส่งเซฟเข้า Realtime Database ครั้งล่าสุดไม่สำเร็จ ('+r.err+') เกมส่งเข้า Firestore แทนไว้ก่อน')}catch(e){}return o});/* รอบ 99: ตัวตรวจเซฟหลักบน Realtime Database */
 /* ===== รอบ 99: เสียงดังไกล (ช่อง boom ใน Realtime Database) =====
    ปกติเสียงผู้เล่นอื่นมากับข้อมูลตำแหน่ง ซึ่งแต่ละเครื่องฟังแค่ช่อง 3x3 ช่องละ 40 ก้าว จึงได้ยินไกลสุดราว 78 ก้าว
    ช่องนี้แยกต่างหาก ส่งเฉพาะเสียงดังจริงๆ: หมัด (kfist ไม่ถี่กว่า 1.5 วินาที) ฟ้าคำรามก่อนผ่า (trcharge) ฟ้าผ่าทัณฑ์ (trstrike)
    เขียนที่ boom/{ช่องใหญ่ 400 ก้าว}/{uid} = {k รหัส, x, y, l ขั้นพลัง, t เวลาเซิร์ฟเวอร์} ช่องละ 1 แถวต่อคน (เขียนทับของเดิม) ย้ายช่องแล้วลบแถวเก่า หลุดการเชื่อมต่อลบเอง
    แต่ละเครื่องฟังช่องใหญ่ 3x3 รอบตัว (อย่างน้อย 400 ก้าวทุกทิศ) รับเฉพาะแถวที่เปลี่ยน ไม่โหลดทั้งช่อง
    ระยะได้ยิน: หมัด 250 ก้าว (ขั้นใหญ่สูงขึ้นไกลขึ้นทุกขั้นใหญ่ 35% สูงสุด 400) ทัณฑ์ 450 ก้าว ใกล้กว่า 78 ก้าว (ระยะเสียงปกติ) ไม่เล่นซ้ำ ระบบเดิมเล่นให้แล้ว
    ต้องวางกฎ boom (อยู่ในไฟล์กฎฉบับเต็ม reports/rtdb-rules.json) ถ้ายังไม่วาง ช่องนี้เงียบเอง ระบบอื่นไม่กระทบ */
 const BOOMC={kfist:{R:250,G:.28,gap:1500,mul:1},trcharge:{R:450,G:.3,gap:0,mul:0},trstrike:{R:450,G:.35,gap:0,mul:0}},BCS=400;
 const BM={sent:0,got:0,play:0,skipNear:0,old:0,err:0,perm:0,permT:0,cell:'',subs:{},last:{},seen:{},wcell:'',odc:''};HOOK.boomState=()=>BM;
 const bAPI=()=>{try{const a=HOOK.vc&&HOOK.vc(),M=a&&a.MP,u=M&&M.auth&&M.auth.currentUser;if(M&&M.ready&&!M.failed&&M.rt&&M.rdb&&u&&!window.__MP_OFF&&!window.__DUP)return{a,M,rt:M.rt,db:M.rdb,uid:u.uid}}catch(e){}return null};
 const bCell=(x,y)=>Math.floor(Math.max(0,x)/BCS)+'_'+Math.floor(Math.max(0,y)/BCS);
 const bPerm=e=>/permission/i.test(String((e&&(e.code||e.message))||e));
 const bLm=l=>Math.min(4,1+.35*Math.floor((Number.isFinite(+l)&&+l>0?+l:0)/10));
 HOOK.boom=code=>{try{const base=String(code).replace(/^x(?=k)/,''),C=BOOMC[base];if(!C)return;const api=bAPI();if(!api)return;if(BM.perm&&Date.now()-BM.permT<600000)return;
   const now=Date.now();if(C.gap&&now-(BM.last[base]||0)<C.gap)return;BM.last[base]=now;const z=zoneAt(S.x,S.y);if(z&&(/^bd_/.test(z.id)||z.id==='ps_in'))return;/* ในอาคารไม่ส่ง */
   const cell=bCell(S.x,S.y),rt=api.rt,ref=rt.ref(api.db,'boom/'+cell+'/'+api.uid);
   if(BM.wcell&&BM.wcell!==cell){try{const r=rt.remove(rt.ref(api.db,'boom/'+BM.wcell+'/'+api.uid));if(r&&r.catch)r.catch(()=>{})}catch(e){}}BM.wcell=cell;
   const w=rt.set(ref,{k:base,x:Math.round(S.x),y:Math.round(S.y),l:Math.floor(+S.step)||0,t:rt.serverTimestamp()});BM.sent++;
   if(w&&w.catch)w.catch(e=>{BM.err++;if(bPerm(e)){BM.perm=1;BM.permT=Date.now()}});
   if(BM.odc!==cell&&rt.onDisconnect){BM.odc=cell;try{const od=rt.onDisconnect(ref).remove();if(od&&od.catch)od.catch(()=>{BM.odc=''})}catch(e){BM.odc=''}}}catch(e){BM.err++}};
 const bRecv=(uid,v,api)=>{try{BM.got++;if(!v||typeof v!=='object'||uid===api.uid)return;const C=BOOMC[v.k];if(!C)return;if(window.__BAN93&&window.__BAN93[uid])return;
   const x=+v.x,y=+v.y,t=+v.t;if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(t))return;
   let nw=Date.now();try{if(api.a.srvNow)nw=api.a.srvNow()}catch(e){}if(nw-t>4000||t-nw>5000){BM.old++;return}/* ของเก่า (ตอนเริ่มฟังหรือต่อเน็ตใหม่) ไม่เล่น */
   const key=uid+'|'+t+'|'+v.k;if(BM.seen[key])return;BM.seen[key]=nw;
   const lm=bLm(v.l),R=Math.min(400,C.R*(C.mul?lm:1)),d=Math.hypot(S.x-x,S.y-y);if(d>R)return;
   let live=false;try{live=(api.a.liveList()||[]).some(q=>q&&q.id===uid)}catch(e){}if(live&&d<=78*lm){BM.skipNear++;return}/* ใกล้แล้ว ระบบเสียงปกติเล่นให้แล้ว ไม่เล่นซ้ำ */
   if(HOOK.plFar&&HOOK.plFar(v.k,x,y,v.l,R,C.G))BM.play++}catch(e){BM.err++}};
 HOOK.boomRecv=bRecv;
 const bSub=api=>{const want={},c=bCell(S.x,S.y),cx=+c.split('_')[0],cy=+c.split('_')[1];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(cx+i>=0&&cy+j>=0)want[(cx+i)+'_'+(cy+j)]=1}
   Object.keys(BM.subs).forEach(k=>{if(!want[k]){try{BM.subs[k].forEach(f=>{try{f()}catch(e){}})}catch(e){}delete BM.subs[k]}});
   Object.keys(want).forEach(k=>{if(BM.subs[k])return;const rt=api.rt,ref=rt.ref(api.db,'boom/'+k),cb=sn=>{try{bRecv(sn.key,sn.val(),bAPI()||api)}catch(e){BM.err++}},er=e=>{BM.err++;if(bPerm(e)){BM.perm=1;BM.permT=Date.now()}},L=[];
    try{if(rt.onChildChanged)L.push(rt.onChildChanged(ref,cb,er));if(rt.onChildAdded)L.push(rt.onChildAdded(ref,cb,er))}catch(e){BM.err++}BM.subs[k]=L});BM.cell=c};
 setInterval(()=>{try{const api=bAPI();if(!api){Object.keys(BM.subs).forEach(k=>{try{BM.subs[k].forEach(f=>{try{f()}catch(e){}})}catch(e){}delete BM.subs[k]});BM.cell='';return}
   if(!BM.pre){BM.pre=1;try{const A=window.__AUDIO;Object.keys(BOOMC).forEach(k=>(A.PLA[k]||[]).forEach(q=>A.knWant(A.knExp(q[0]))))}catch(e){}}/* เตรียมเสียงหมัดและทัณฑ์ไว้ก่อน เสียงไกลครั้งแรกจึงไม่ช้า */
   if(BM.perm&&Date.now()-BM.permT<600000)return;if(BM.cell!==bCell(S.x,S.y)||!Object.keys(BM.subs).length)bSub(api);
   const now=Date.now();Object.keys(BM.seen).forEach(k=>{if(now-BM.seen[k]>15000)delete BM.seen[k]})}catch(e){BM.err++}},1000);
 CHK.push(()=>{const o=[];try{if(typeof HOOK.boom!=='function'||typeof HOOK.plFar!=='function')o.push('เสียงดังไกล: ตัวส่งหรือตัวเล่นหาย');if(Object.keys(BM.seen).length>500)o.push('เสียงดังไกล: รายการกันเล่นซ้ำยาวผิดปกติ');if(Object.keys(BM.subs).length>9)o.push('เสียงดังไกล: ฟังเกิน 9 ช่อง');if(BM.err>50)o.push('เสียงดังไกล: ผิดพลาด '+BM.err+' ครั้ง');if(BM.perm)o.push('เสียงดังไกล: ฐานข้อมูลยังไม่อนุญาตช่อง boom (ต้องวางกฎฉบับเต็ม)')}catch(e){o.push('เสียงดังไกล: ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(Object.keys(BM.seen).length>500){BM.seen={};fx.push(['boom99s','ล้างรายการกันเล่นซ้ำของเสียงดังไกล'])}if(Object.keys(BM.subs).length>9){Object.keys(BM.subs).forEach(k=>{try{BM.subs[k].forEach(f=>{try{f()}catch(e){}})}catch(e){}});BM.subs={};BM.cell='';fx.push(['boom99c','ฟังช่องเสียงดังไกลใหม่'])}if(BM.err>50)BM.err=0}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const P9=window.__AUDIO&&window.__AUDIO.PLA;if(!P9)is.push('เสียงดังไกล: ไม่พบชุดเสียงผู้เล่นอื่น');else Object.keys(BOOMC).forEach(k=>{if(!P9[k])is.push('เสียงดังไกล: ไม่มีชุดเสียงของรหัส '+k)})}catch(e){is.push('เสียงดังไกล: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* รอบ 100: ที่แลกเงินครบทุกเมืองและหมู่บ้าน ผู้แลกเงิน (npc exch) เปิดเมนูแลกเงินตรง ส่วนหอการค้าและผู้แลกเงินในดินแดนใจกลาง (npc trade) มีข้อแรกเป็นแลกเงินตรา ตัวตรวจข้างล่างฟ้องถ้าเมืองไหนไม่มีที่แลกเงิน */
 const EXT100=z=>!!(z&&z.safe&&!z.inn&&!z.rj&&!z.mw&&/* รอบ 207: โลกมนุษย์ไม่มีที่แลกเงินของโลกผู้ฝึกตน (ผู้บงการสั่ง 6 ธ.ค. 2569) */!/^(bd_|ps_)/.test(z.id||'')&&Array.isArray(z.r)&&z.r.length>=4&&(z.r[2]-z.r[0])>=200&&(z.r[3]-z.r[1])>=200);
 const EXH100=id=>W.some(w=>w&&w.z===id&&(w.npc==='exch'||w.npc==='trade'));
 const EXE1={z:'e1',n:'โต๊ะแลกเงินริมทางเฒ่าจาง',x:2010,y:505,npc:'exch'};
 const EXL100=()=>Z.filter(EXT100).filter(z=>!EXH100(z.id)).map(z=>z.n||z.id);
 CHK.push(()=>{const o=[];try{if(typeof exchMenu!=='function')o.push('ที่แลกเงิน: เมนูแลกเงินหาย');else if(!Array.isArray(EX)||EX.length<8)o.push('ที่แลกเงิน: ตารางอัตราแลกไม่ครบ');const L=EXL100();if(L.length)o.push('ที่แลกเงิน: ไม่มีผู้แลกเงินใน '+L.slice(0,4).join(' '));const e=W.find(w=>w&&w.z==='e1'&&w.npc==='exch');if(Z.some(z=>z.id==='e1')&&e&&(e.x!==EXE1.x||e.y!==EXE1.y))o.push('ที่แลกเงิน: โต๊ะแลกเงินถนนพ่อค้าถูกย้ายผิดที่')}catch(e){o.push('ที่แลกเงิน: ตรวจไม่สำเร็จ '+e)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(Z.some(z=>z.id==='e1')){const e=W.find(w=>w&&w.z==='e1'&&w.npc==='exch');if(!e){W.push(Object.assign({},EXE1));fx.push(['exch100','คืนโต๊ะแลกเงินถนนพ่อค้าตะวันออก'])}else if(e.x!==EXE1.x||e.y!==EXE1.y){e.x=EXE1.x;e.y=EXE1.y;e.n=EXE1.n;fx.push(['exch100p','คืนตำแหน่งโต๊ะแลกเงินถนนพ่อค้า'])}}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof exchMenu!=='function')is.push('ที่แลกเงิน: ไม่พบเมนูแลกเงิน');const L=EXL100();if(L.length)is.push('ที่แลกเงิน: เมืองที่ยังไม่มีผู้แลกเงิน '+L.join(' '));EX.forEach(o=>{if(!CUR[o.f]||!CUR[o.t]||!(o.cost>0)||!(o.gain>0))is.push('ที่แลกเงิน: อัตราแลกผิด '+o.f+' '+o.t)})}catch(e){is.push('ที่แลกเงิน: ตรวจตอนเริ่มไม่สำเร็จ '+e)}});
 /* ข่าวรอบ 99 และประกาศถึงคนโกง ต่อท้ายบันทึกการอัพเดทเดิม เลขข่าวต่อจากเลขเดิมสูงสุด ทุกคนจึงเห็นเป็นข่าวใหม่ */
 try{const old=NEWS.slice(),mx=old.reduce((a,n)=>Math.max(a,+(n&&n.id)||0),0),CF=typeof C_FIX==='string'?C_FIX:C_SYS;let s95=[];try{s95=snd95L().map(x=>x.t)}catch(e){}
  const NW=[
   {d:'2026-11-15',c:[C_SYS],gd:'snd95',h:'เสียงชุดใหม่ รอบ 95',b:s95.length?s95:['เพิ่มเสียงจริงชุดใหม่ 126 เสียง แชทแต่ละช่องมีเสียงของตัวเอง ไม่ซ้ำกัน']},
   {d:'2026-11-15',c:[CF],gd:'snd95',h:'แก้บั๊กและปรับเสียง รอบ 96 และ 97',b:['แก้บั๊ก ทัณฑ์สายฟ้าของสัตว์อสูร ผู้อาวุโส และศิษย์ เดิมถูกยกเลิกเองเพราะเขาเดินออกจากจุดรับทัณฑ์ ตอนนี้เขายืนอยู่กับที่จนทัณฑ์จบ','แก้บั๊ก บอสที่ถึงเวลาเกิดแต่รอบจุดเกิดไม่มีช่องว่าง เดิมค้างไม่เกิด ตอนนี้เกิดที่จุดเกิดภายใน 1 นาที','แก้บั๊ก เสียงส่งข้อความแชทเดิมดังซ้อนสองครั้ง ตอนนี้ดังครั้งเดียว','การอัปเกรดวิชา ระดับหลอม จารึก และหลอมกาย ส่งเซฟขึ้นเซิร์ฟเวอร์ภายใน 2 วินาที เล่นเครื่องอื่นข้อมูลตามไปเร็วขึ้น','กางเกราะปราณมีเสียงพลังครางต่อเนื่องจนเกราะหมดเวลา','ใช้วิชาโดนบอสและอสูรตัวใหญ่ มีเสียงเหล็กปะทะเหล็กหนักซ้อน','รวมพลังวิชาสายฟ้า เปลี่ยนจากเสียงไฟฟ้าแตกเปรี๊ยะเป็นเสียงฟ้าคำรามก่อนผ่า ทัณฑ์สวรรค์ใช้เสียงฟ้าผ่าแรงชุดใหม่ 3 แบบ','เครื่องเรือเหาะระดับสูงสุด เสียงเดินเครื่องเป็นเสียงยาวเรียบ ไม่เร่งขึ้นลงเอง เสียงสตาร์ทสั้นลง เรือเหาะระดับกลางใช้เสียงเดิมของระดับสูงสุด','เสียงเอฟเฟกต์วิชา เสียงอสูร และเสียงผู้เล่นอื่น ดังขึ้นราวร้อยละ 20','เกาะแต่ละกลุ่มมีเสียงทะเลต่างกัน เมืองมีเสียงม้า สถานพยาบาลมีเสียงคนไอ โรงเตี๊ยมมีเสียงเคาะประตู']},
   {d:'2026-11-15',c:[CF],gd:'snd95',h:'ผู้ติดตามรับทัณฑ์เอง เสียงบอสดังสนั่น เสียงเมืองใหม่ รอบ 98',b:['แก้บั๊ก สัตว์อสูร ผู้อาวุโส และศิษย์ รับทัณฑ์สายฟ้าเองได้ เจ้าของเดินไปไหนก็ได้ ทัณฑ์ไม่ถูกยกเลิก (เดิมเจ้าของห่างเกิน 6 ก้าวแล้วทัณฑ์ถูกยกเลิก)','ผู้ติดตามป้องกันสายฟ้าเองได้ร้อยละ 30 ทุกสาย เจ้าของยังช่วยเพิ่มได้ถึงร้อยละ 60 เหมือนเดิม','บอสและอสูรตัวใหญ่ เสียงคำราม ร้องเจ็บ จู่โจม และร้องตาย ดังขึ้นราว 1.5 เท่า อยู่ไกลในระยะได้ยินก็ยังดัง เสียงวิชาและหมัดกระทบร่างบอสดังขึ้นและไม่เบาลงตามระยะ','เมืองหลวงและนครต่างๆ ใช้เสียงเมืองจีนและตลาดจีนจริงเป็นพื้นหลัง เพิ่มระฆังวัด 5 แบบ งานเทศกาล ฝูงชนเดินในย่านหนึ่งของเมือง และฝูงห่านบินผ่านหมู่บ้าน','ทุ่งกระต่ายมีเสียงนกยามเช้าและนกป่า ป่าเงาไร้แสงมีบรรยากาศน่าขนลุก ลานประลองชนะแล้วมีเสียงแตรชัยชนะ เสียงเคลื่อนย้ายเพิ่ม 2 แบบ']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ม้าวิ่งผ่านตัว เสียงต่อสู้ดังตามขั้นพลัง และปิดช่องโกง รอบ 99',b:['ม้าวิ่งผ่านตัวในเมืองหลวงและนครต่างๆ ได้ยินฝีเท้าม้าวิ่งเหยาะหรือวิ่งควบจากไกลด้านหนึ่ง ผ่านข้างตัวเจ้า 3 ถึง 9 ก้าว แล้วไกลออกไปอีกด้าน นานราว 5 วินาที เสียงย้ายซ้ายขวาตามตำแหน่งม้าจริง ม้าอยู่ข้างหลังเสียงอับลงนิดหน่อย บางครั้งม้าร้องตอนผ่านใกล้ที่สุด ทิศที่ม้าวิ่งสุ่มทุกครั้ง','เสียงม้าร้องแบบเดิมยังมี ราว 4 ใน 10 ครั้งของเสียงม้าเป็นม้าร้องจากจุดสุ่มรอบตัว ที่เหลือเป็นม้าวิ่งผ่าน','ตั้งแต่ขั้นหลอมความว่างเปล่าขึ้นไป เสียงต่อสู้ของเจ้าดังสนั่น เสียงรวมพลังและปล่อยวิชา เสียงกระทบร่างอสูร และเสียงตอนอสูรตีโดนเจ้า ดังขึ้น 1.3 เท่า แล้วเพิ่มขั้นละนิดจนถึง 1.5 เท่าที่ขั้นสูงสุด ต่ำกว่าขั้นนี้ดังเท่าเดิม','ขั้นหลอมความว่างเปล่าขึ้นไป ตีอสูรทั่วไปมีเสียงกระทบตัวหนักแน่นซ้อนอีกชั้น ตีบอสมีเสียงเหล็กปะทะซ้อนอยู่แล้ว ใช้เฉพาะเสียงหมัด ฟัน กระทบตัว และกระทบโลหะจริง ไม่มีเสียงแปลกประหลาด','ปิดทางลัดที่คนนอกใช้เสกค่าจากหน้าคอนโซลของเบราว์เซอร์ ได้แก่ ระดับและค่าสัตว์อสูร แต้มคุณูปการสำนัก ตำแหน่งสำนัก วาสนา และสำนักส่วนตัว ผู้เล่นปกติไม่มีอะไรเปลี่ยน','เซฟมีลายเซ็นแล้ว ถ้าเซฟในเครื่องถูกแก้จากนอกเกม เช่นแก้ตัวเลขขั้นพลังหรือเงิน ตอนเข้าเกมจะใช้เซฟบนเซิร์ฟเวอร์ที่ลายเซ็นตรงแทน และบอกผู้เล่น ถ้าเซฟบนเซิร์ฟเวอร์ถูกแก้แต่ในเครื่องตรง ใช้ในเครื่อง เกมจดเรื่องนี้ไว้ในเซฟให้ผู้ดูแลตรวจได้','เซฟเก่าที่ยังไม่มีลายเซ็นเล่นต่อได้ตามปกติ บันทึกครั้งแรกหลังอัปเดตจะได้ลายเซ็นเอง','เสียงเอฟเฟกต์ดังขึ้นอีก เสียงวิชาและอาวุธดังขึ้นราวร้อยละ 25 เสียงอสูร เสียงผู้เล่นอื่น และเสียงโลกดังขึ้นราวร้อยละ 20 ปรับเพิ่มลดเองได้ด้วย Shift Home และ Shift End เหมือนเดิม','เสียงเรือเหาะทั้งหมดดังขึ้น 1.7 เท่า ทั้งเสียงเครื่องเดิน สตาร์ท เร่ง และดับเครื่อง','ทัณฑ์สายฟ้า ก่อนผ่า 3 วินาที (พร้อมคำเตือน) ฟ้าคำรามครืนยาวไล่ดังขึ้นจนถึงตอนผ่า มีไฟฟ้าแตกเปรี๊ยะถี่ขึ้นก่อนฟาด ตอนผ่าเสียงเปรี้ยงยาว ตามด้วยกระแสไฟฟ้าช็อตแตกเปรี๊ยะ แล้วฟ้าคำรามก้องยาวต่ออีกราว 4 วินาที ได้ยินทั้งทัณฑ์ของเจ้า ของผู้ติดตาม และของผู้เล่นอื่น','วิชาสายฟ้า ตอนรวมพลังมีฟ้าคำรามยาวและไฟฟ้าแตกเปรี๊ยะถี่ขึ้นเรื่อยๆ ตอนปล่อยวิชาผ่าเปรี้ยงยาวราว 3 วินาที มีกระแสไฟฟ้าช็อต และฟ้าก้องต่อหลังผ่า','ข้อความประจำวันเปลี่ยนเป็นสรุปงานที่แก้ล่าสุด บันทึกการอัพเดทเก่ายังอยู่ครบ','แก้บั๊ก ในบ้านและถ้ำพำนักของเจ้า เดิมได้ยินเสียงตลาดในเมืองเข้ามา ตอนนี้ในบ้านเงียบสงบ','แก้บั๊กใหญ่ เปลี่ยนเครื่องหรือเปลี่ยนเบราว์เซอร์แล้วตัวละครย้อนกลับ สาเหตุคือที่เก็บเซฟเดิมมีโควตาเขียนต่อวัน พอเต็มเซฟบนเซิร์ฟเวอร์ก็ค้าง ตอนนี้เซฟหลักย้ายไปที่เก็บใหม่ที่ไม่มีโควตาต่อวัน ส่งทุกครั้งที่บันทึก เข้าเครื่องไหนก็ได้ตัวละครล่าสุดเสมอ','ลองเข้าเกมด้วยโทรศัพท์ คอมเครื่องอื่น หรือเบราว์เซอร์อื่นได้เลย ตัวละครต้องเป็นชุดล่าสุด ถ้ายังย้อนกลับ แจ้งผู้ดูแลได้ทันที ตัวละครที่ย้อนไปแล้วก่อนวันนี้ ผู้ดูแลกู้คืนให้ได้','เสียงดังไกล หมัดของผู้เล่นอื่นได้ยินไกลถึงราว 250 ก้าว ขั้นสูงไกลขึ้นจนถึง 400 ก้าว ฟ้าคำรามก่อนผ่าและฟ้าผ่าทัณฑ์ของผู้เล่นอื่นได้ยินไกล 450 ก้าว ไกลแล้วเสียงเบาลงและอับลงตามระยะ ใกล้กว่า 78 ก้าวยังเป็นเสียงแบบเดิม ในอาคารไม่ส่ง','เสียงคุย (ปุ่ม ;) เปิดไมค์แล้ว 7 วินาที เกมบอกว่ามีคนได้ยินเจ้ากี่คน ถ้าไม่มีบอกสาเหตุ เช่นไม่มีใครในระยะ 39 ก้าว หรือเครือข่ายกั้น ถ้าเบราว์เซอร์ไม่ยอมเล่นเสียงคนอื่น เกมบอกให้กดปุ่มใดก็ได้ 1 ครั้งแล้วเล่นให้เอง','หมัดกระแทกหนักแน่นดังสนั่น ใช้วิชาหมัดฝ่ามือโดนเป้ามีเสียงกระแทกร่างหนักซ้อนเสียงกระแทกทุ้มก้อง เสียงเหวี่ยงหมัดดังขึ้น ขั้นหลอมความว่างเปล่าขึ้นไปดังขึ้นอีก','ผู้เล่นอื่นได้ยินหมัดของเจ้าหนักและดังแบบเดียวกัน ไกลถึงราว 80 ก้าว ซึ่งเป็นระยะไกลสุดที่ระบบออนไลน์ส่งข้อมูลถึงตอนนี้','กด F5 เปิดบันทึกการอัพเดท F4 ฟังประกาศล่าสุด']},
   {d:'2026-11-16',c:[C_SYS],gd:'snd95',h:'ถึงผู้ฝึกตนทุกท่าน ขอความร่วมมือเรื่องการโกง',b:['ตอนนี้มีบางคนแก้เซฟหรือแก้ค่าพลังจากนอกเกม เกมตรวจเจอแล้ว ใช้เซฟที่ถูกต้องแทน และจดไว้ให้ผู้ดูแลตรวจ','ขอร้องว่าอย่าทำเลย ถ้าอยากเล่นและอยากมีความสุขไปด้วยกัน อย่าทำให้เราต้องทำให้เกมเข้ายากขึ้น ใครทำก็คงรู้ตัว แต่คนที่ไม่ได้ทำจะพลอยเดือดร้อนไปด้วย 555','ใครเจอบั๊กหรือช่องโหว่ บอกผู้ดูแลได้เลย ขอบคุณทุกคนที่เล่นกันอย่างตรงไปตรงมา']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ที่แลกเงินครบทุกเมือง รอบ 100',b:['แก้บั๊ก ผู้แลกเงินในดินแดนใจกลางทุกเมือง (ท่าเรือ ตลาด เมืองหลวง สมาคมพ่อค้าสี่ธาตุ) มีชื่อว่าผู้แลกเงินแต่เดิมแลกเงินไม่ได้ ขายของได้อย่างเดียว ตอนนี้กด Enter คุยแล้วข้อแรกคือแลกเงินตรา แลกเหรียญทองกับหินวิญญาณได้ทุกระดับ อัตราเดียวกับผู้แลกเงินในหมู่บ้าน','หอการค้าหมื่นสมบัติในเมืองหลวงเมฆาครามก็แลกเงินได้แล้วเช่นกัน','เพิ่มโต๊ะแลกเงินริมทางเฒ่าจาง ที่ถนนพ่อค้าตะวันออก อยู่ถัดจากร้านของชำลุงเป้า ทางทิศตะวันออก','ระบบตรวจเบื้องหลังคอยดูว่าทุกเมืองและหมู่บ้านมีที่แลกเงิน ถ้าหายจะซ่อมคืนเอง']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'สำนักใหญ่ทวีปจูเชว่ พระราชวัง แดนศักดิ์สิทธิ์ ดินแดนปิดผนึก และป้ายย้ายสำนัก รอบ 100',b:['ทวีปจูเชว่มีแถวใหม่ทางใต้สุด 8 แห่ง ไปด้วยเรือเหาะเหมือนดินแดนใจกลางที่อื่น','สำนักใหญ่ 5 สำนัก สำนักเมฆฟ้า (ขั้น 16 ขึ้นไป) หุบเขาโอสถพันปี (ขั้น 18) สำนักหลอมศาสตราอัคนีพิภพ (ขั้น 22) สำนักหมื่นอสูร (ขั้น 26) สำนักเลือดมารนิรันดร์ (ขั้น 30)','คุยกับเจ้าสำนักเพื่อเป็นผู้รับเชิญ เป็นได้หลายสำนักพร้อมกัน ยกเว้นสำนักเมฆฟ้ากับสำนักเลือดมารที่เป็นศัตรูกัน เป็นผู้รับเชิญได้แค่ฝั่งเดียว ไม่ต้องออกจากสำนักเดิมในทวีปรอบนอก','แต่ละสำนักมีหอภารกิจ ภารกิจใหม่วันละ 3 ข้อ นำแก่นอสูร ชิ้นส่วนอสูร สมุนไพรประจำถิ่น หรือแร่ทองคำมาส่ง ได้ชื่อเสียง แต้มสำนัก แต้มฝึกฝน และหินกลาง','ชื่อเสียงเลื่อนตำแหน่ง ผู้มาเยือน ศิษย์นอกสำนัก ศิษย์ในสำนัก ศิษย์สายตรง ผู้รับเชิญอาวุโส ตำแหน่งสูงขึ้นแลกของดีขึ้นที่คลังสมบัติสำนัก และนั่งสมาธิได้แต้มฝึกฝนมากขึ้น','คลังสมบัติสำนักแลกโอสถ วัตถุดิบหายากที่ใช้ตั้งและอัปเกรดสำนักส่วนตัว และป้ายย้ายสำนัก ด้วยแต้มสำนัก ลานนั่งสมาธิวันละครั้ง หอคัมภีร์เล่าเรื่องของสำนัก','พระราชวังศักดิ์สิทธิ์จูเชว่ (ขั้น 28) ชื่อเสียงจากทุกสำนักรวมกันได้ยศราชสำนัก 5 ขั้น รับเบี้ยหวัดหินกลางและหินสูงทุกวัน ถวายแก่นอสูรรับแต้มราชสำนัก แลกของที่หอสมบัติราชวงศ์','แดนศักดิ์สิทธิ์ธารเทพ (ขั้นหลอมความว่างเปล่า) ห้ามต่อสู้ อาบธารเทพวันละครั้ง เลือดและปราณเต็ม ได้แต้มฝึกฝน ถวายสมุนไพรประจำถิ่นที่แท่นบูชา ได้ชื่อเสียงกับทุกสำนักที่เป็นผู้รับเชิญ','ดินแดนปิดผนึกเทพมารโบราณ (ขั้นหลอมความว่างเปล่า ขั้น 6) ทหารมารศิลาเต็มแดน เทพมารโบราณเป็นบอสกลางแดน ต้องรวมทีม ศิลาผนึก 4 ทิศ ใช้แก่นอสูรขั้นที่ 10 สองชิ้นเสริมผนึกได้วันละครั้งต่อศิลา ได้แต้มราชสำนัก ชื่อเสียง และหินสูง','ป้ายย้ายสำนัก ย้ายสำนักส่วนตัวไปตั้งที่ไหนก็ได้ ทั้งทวีปรอบนอกและดินแดนใจกลาง ซื้อที่กระดานสำนักหรือผู้ดูแลทะเบียนในเมืองตลาดมืด ค่าธรรมเนียม 2 ถึง 12 ล้านหินต่ำตามระดับสำนัก หรือแลกที่คลังสมบัติสำนักใหญ่และหอสมบัติราชวงศ์ ไปยืนตรงที่อยากตั้งแล้วใช้ป้ายจากกระเป๋า ระดับสำนัก NPC คลัง แปลงสมุนไพร ย้ายตามมาครบ','แก้บั๊ก ชื่อชาวนครหมดเมื่อมีเมืองเพิ่ม เมืองที่สร้างทีหลังมีคนน้อยกว่าที่ควร ตอนนี้ทุกเมืองมีชาวนครครบ','ระบบตรวจเบื้องหลังคอยดู NPC ทุกคนของสำนักใหญ่ พระราชวัง แดนศักดิ์สิทธิ์ ศิลาผนึก และข้อมูลในเซฟ ถ้าหายหรือเสียจะซ่อมคืนเอง']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ตำแหน่ง ยศ ฉายา คลังสมบัติใหม่ และร้านโอสถประจำถิ่น รอบ 101',b:['ตำแหน่งผู้รับเชิญในสำนักใหญ่เป็น 7 ขั้น ผู้มาเยือน ผู้รับเชิญขึ้นทะเบียน ผู้รับเชิญ ผู้รับเชิญชั้นใน ผู้อาวุโสรับเชิญ ผู้อาวุโสรับเชิญหัวหน้า ผู้อาวุโสสูงสุดรับเชิญ ตำแหน่งสูงต้องมีทั้งชื่อเสียงและขั้นพลัง','ประโยชน์ของตำแหน่ง รางวัลภารกิจเพิ่มขั้นละร้อยละ 10 นั่งสมาธิได้มากขึ้น ภารกิจวันละ 4 ถึง 5 ข้อ ลดราคาคลังสมบัติ เบี้ยหวัดสำนักรายวัน และแลกของระดับสูงขึ้น ดูรายละเอียดได้ที่เมนู ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง ในทุกสำนักและพระราชวัง','ยศราชสำนัก 7 ขั้น ตามยศขุนนางโบราณ ผู้มีเกียรติ หนาน จื่อ ป๋อ โหว กง และอ๋องผู้พิทักษ์ดาว ยศสูงต้องมีขั้นพลังและผลงานเสริมศิลาผนึก ได้เบี้ยหวัดมากขึ้น ลดราคาหอสมบัติ และแลกของระดับสูงขึ้น','ฉายา 7 แบบ ผู้ผ่านร้อยภารกิจ ผู้บำเพ็ญไม่ขาดวัน ผู้แสวงบุญธารเทพ ผู้มีบุญแห่งแท่นเซียน ผู้ภักดีต่อราชสำนัก ผู้พิทักษ์ผนึก ผู้รับเชิญสี่สำนัก แต่ละฉายาให้ผลจริงติดตัวตลอด','ยศ ตำแหน่ง และฉายาแสดงต่อท้ายชื่อในรายชื่อผู้เล่นออนไลน์ (Shift F1) และในแชทโลกกับแชทแผนที่ เลือกเปิดปิดหรือเลือกอันที่แสดงได้ที่ขุนนางทะเบียนยศ','คลังสมบัติสำนักแบ่งหมวด โอสถ ศาสตรา ชุดเกราะ เครื่องประดับ วัตถุดิบ ของหายาก แต่ละสำนักขายของไม่เหมือนกันตามความถนัด สำนักละ 40 ถึง 60 อย่าง หอสมบัติราชวงศ์ 50 อย่าง','แก้บั๊ก ร้านโอสถในแผนที่ป่าขั้นสูงเดิมขายโอสถทวีปรอบนอกที่ใช้ไม่ได้จริงในขั้นเทพแปลงกายและหลอมความว่างเปล่า ตอนนี้เป็นร้านโอสถประจำถิ่น ขายโอสถดินแดนใจกลางตรงระดับของถิ่น','แก้ชื่อร้านในเมืองดินแดนใจกลาง เดิมชื่อบอกว่าระดับวิญญาณแรกเริ่ม แต่ขายของทุกระดับ ตอนนี้ชื่อบอกตรงว่าสินค้าทุกระดับของดินแดนใจกลาง']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'สำนักเคารพฝีมือ และตำแหน่งบรรพชนผู้รับเชิญ รอบ 102',b:['ผู้รับเชิญที่ขั้นพลังสูงได้ตำแหน่งทันทีโดยไม่ต้องรอชื่อเสียง ขั้นพลังต่ำกว่าเจ้าสำนักไม่เกิน 8 ขั้น ได้ผู้อาวุโสรับเชิญ ไม่เกิน 4 ขั้น ได้ผู้อาวุโสรับเชิญหัวหน้า เท่าเจ้าสำนัก ได้ผู้อาวุโสสูงสุดรับเชิญ','ตำแหน่งใหม่ บรรพชนผู้รับเชิญ ได้เมื่อขั้นพลังเกินเจ้าสำนัก เจ้าสำนักลุกขึ้นคำนับ รางวัลภารกิจเพิ่มร้อยละ 70 ภารกิจวันละ 5 ข้อ ลดราคาคลังสมบัติร้อยละ 25 เบี้ยหวัดวันละหินกลาง 600 หินสูง 20 แลกของทุกชิ้นในคลังได้ และแสดงต่อท้ายชื่อ','ขั้นพลังของเจ้าสำนัก ทุกคนอยู่ขั้นหลอมความว่างเปล่า เมฆฟ้า ขั้น 8 หุบเขาโอสถ ขั้น 5 อัคนีพิภพ ขั้น 6 หมื่นอสูร ขั้น 7 เลือดมาร ขั้น 9 คุยกับเจ้าสำนักจะบอกขั้นของเจ้าสำนักและของเจ้าเทียบกัน','ต้องเป็นผู้รับเชิญของสำนักนั้นก่อน ตำแหน่งจากขั้นพลังจึงจะมีผล และสำนักเมฆฟ้ากับสำนักเลือดมารยังเป็นศัตรูกันเหมือนเดิม']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ดินแดนใจกลางแข็งแกร่งขึ้น ขั้นหลอมความว่างเปล่า และคู่มือทุกระบบ รอบ 103',b:['เจ้าสำนักใหญ่ทั้งห้าอยู่ขั้นหลอมความว่างเปล่าทุกคน เมฆฟ้า ขั้น 8 หุบเขาโอสถ ขั้น 5 อัคนีพิภพ ขั้น 6 หมื่นอสูร ขั้น 7 เลือดมาร ขั้น 9 จะเป็นบรรพชนผู้รับเชิญต้องเก่งกว่านี้','พระราชวัง มีจูเชว่ผู้ปกครองดาวอยู่ขั้นรวมกายา เหนือหลอมความว่างเปล่า แข็งแกร่งที่สุดบนดาว ผู้มียศท่านโหวขึ้นไปเข้าเฝ้ารับพระราชทานพรได้วันละครั้ง ได้แต้มฝึกฝนและหินสูง 5','แดนศักดิ์สิทธิ์ธารเทพ เปลี่ยนเป็นต้องถึงขั้นหลอมความว่างเปล่า มีผู้พิทักษ์ธารเทพอยู่ขั้นรวมกายา เหนือหลอมความว่างเปล่า','ดินแดนปิดผนึกเทพมารโบราณ เปลี่ยนเป็นต้องถึงหลอมความว่างเปล่าขั้น 6 ทหารมารศิลาและเทพมารโบราณแข็งแกร่งระดับหลอมความว่างเปล่า ของตกดีขึ้นตามระดับ มีค่ายผู้เฝ้าผนึกใกล้ท่าเรือ','คู่มือใหม่ 12 หัวข้อ กด U ฟังทีละเรื่อง สำนักใหญ่ ตำแหน่ง สำนักเคารพฝีมือ หอภารกิจ คลังสมบัติ พระราชวัง ฉายา การแสดงกับชื่อ แดนศักดิ์สิทธิ์ ดินแดนปิดผนึก ป้ายย้ายสำนัก ที่แลกเงินและร้าน']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ห้องจริง ผู้อาวุโส ชาวเมืองมีชีวิต ผู้ติดตามล่าตอนไม่อยู่ และปุ่ม L C รอบ 104',b:['แก้บั๊ก ผู้ติดตามที่ส่งไปล่าอสูรในดินแดนใจกลาง ตอนเจ้าไม่อยู่ไม่ได้ของ เพราะอสูรเกิดเฉพาะแผนที่ที่เจ้าอยู่ ตอนนี้อสูรเกิดในแผนที่ที่ผู้ติดตามไปล่าด้วย ได้สูงสุด 3 แผนที่','ใหม่ ปิดเกมแล้วผู้ติดตามที่ล่าอสูรอยู่ยังล่าต่อ เข้าเกมใหม่ได้ของ คิดสูงสุด 12 ชั่วโมง ได้ครึ่งหนึ่งของตอนออนไลน์ ผู้ติดตามที่อ่อนกว่าอสูรเกิน 3 ขั้นไม่ได้ของ','แก้บั๊ก กด L ระหว่างเปิดเมนูแล้วเงียบ ตอนนี้ L H R ฟังข้อมูลได้แม้เปิดเมนูอยู่ และกด C ระหว่างเปิดเมนูอื่นจะเปิดอุปกรณ์ให้ทันที เดิมแค่ปิดเมนู','ปุ่ม L บอกชื่อ ยศ ตำแหน่ง พลังรวม เลือด แต้มฝึกฝน โจมตี ป้องกัน ลมปราณ ปุ่ม C หัวเมนูบอกพลังรวม โจมตีรวม ป้องกันรวม เลือดสูงสุด ลมปราณสูงสุด','เจ้าสำนัก ผู้อาวุโส หอภารกิจ คลังสมบัติ หอคัมภีร์ ท้องพระโรง หอทะเบียนยศ หอสมบัติราชวงศ์ และศาลาผู้พิทักษ์ธารเทพ เป็นห้องจริง ต้องเดินเข้าประตู เข้าแล้วเกมบอกรายละเอียดของห้อง','ทุกสำนักใหญ่มีผู้อาวุโสฝ่ายในและฝ่ายนอก อยู่ขั้นหลอมความว่างเปล่าหรือเทพแปลงกายขั้นสูง นั่งในโถงใหญ่กับเจ้าสำนัก ปฏิบัติต่อเจ้าตามตำแหน่ง','ชาวเมืองดินแดนใจกลางมีขั้นพลังของตัวเอง ท่าทีเปลี่ยนตามขั้นพลังเทียบกับเจ้า ผู้สูงกว่าดูแคลนผู้น้อย ผู้ต่ำกว่าคำนับ คนธรรมดาคุกเข่าต่อเซียน คุยถามได้ทั้งงาน ข่าวลือ ทวีปรอบนอก และเรื่องของสถานที่ คำพูดไม่ซ้ำ','สำนักใหญ่ พระราชวัง และแดนศักดิ์สิทธิ์ มีชาวเมืองตามสถานที่ เช่น ศิษย์ฝ่ายนอก ศิษย์เฝ้าประตู องครักษ์วัง ขันที นางกำนัล ขุนนาง ผู้แสวงบุญ นักพรตเฝ้าธาร','คู่มือเพิ่มอีก 4 หัวข้อ ห้องในสำนักและพระราชวัง ชาวเมืองและท่าทีตามขั้นพลัง ผู้ติดตามล่าอสูรเองแม้เจ้าไม่อยู่ ปุ่ม L และปุ่ม C']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ผู้คุมนคร ผู้มาเยือนระดับสูง ขั้นรวมกายา และแก้ข้อความผิดพลาดเบื้องหลัง รอบ 105',b:['ทุกเมืองในดินแดนใจกลางมีผู้คุมนคร คนที่แข็งแกร่งที่สุดของเมือง เช่น ผู้รักษานครหลวงขั้นหลอมความว่างเปล่า ขั้น 8 หัวหน้ากบฏมาร ขั้น 6 เจ้าแคว้นฉู่ ขั้นหลอมความว่างเปล่า ขั้น 1','ทุกวันมีผู้ฝึกตนระดับสูงแวะมาเยือน 3 คน ขั้นหลอมความว่างเปล่าขั้น 6 ถึงขั้นปลาย บางคนเก่งเท่าหรือเหนือกว่าผู้เล่น แต่ไม่มีใครเกินจูเชว่ผู้ปกครองดาวและผู้พิทักษ์ธารเทพ เปลี่ยนเมืองทุกวัน','คุยกับชาวเมืองแล้วถามได้ว่าใครแข็งแกร่งที่สุดที่นี่ เขาบอกผู้แข็งแกร่งที่สุดและผู้มาเยือนวันนี้','จูเชว่ผู้ปกครองดาวและผู้พิทักษ์ธารเทพอยู่ขั้นรวมกายา ขั้นที่อยู่เหนือหลอมความว่างเปล่า ยังไม่มีผู้เล่นไปถึง','แก้ ตัวตรวจเบื้องหลังเดิมพิมพ์ข้อความผิดพลาดลงคอนโซลระหว่างเล่นปกติ สามเรื่อง อสูรค้างที่ตัวซ่อมปลุกให้อยู่แล้ว อสูรที่เพิ่งเกิดยังไม่ทันได้สถานะ และเพดานเสียงที่ตัวตรวจใช้ไม่ตรงกับที่ออกแบบ ตอนนี้ฟ้องเฉพาะเมื่อผิดจริง']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ผู้คนในดินแดนใจกลางใช้กฎเดียวกับผู้เล่น อันดับความแข็งแกร่ง Shift F6 ประลองและเดิมพัน ปิดเสียงแจ้งเตือนทีละอย่าง รอบ 106',b:['กด Shift F6 หรือเลือกในเมนู F6 ดูอันดับความแข็งแกร่งของผู้คนในดินแดนใจกลางกว่า 1,200 คน ดูอันดับรวม แยกตามสถานที่ ผู้ที่เพิ่งทะลวงขั้น และผู้ที่อยู่ใกล้ บอกด้วยว่าเจ้าเทียบได้อันดับเท่าไร','ผู้คนทุกคนใช้ตารางขั้นพลังเดียวกับผู้เล่น พลังรวมคิดสูตรเดียวกับปุ่ม L ทุกคนเลื่อนขั้นได้ ทะลวงล้มเหลวแล้วบาดเจ็บ มีเงินของตัวเอง คนขยันรวยขึ้นซื้อโอสถช่วยทะลวงขั้น คนขี้เกียจยากจนลง ไม่มีเงินซื้อโอสถรักษา','ลำดับชั้นของโลกไม่เปลี่ยน ผู้อาวุโสขึ้นไม่เกินเจ้าสำนัก ชาวเมืองไม่เกินผู้คุมนคร จูเชว่ผู้ปกครองดาวยังแข็งแกร่งที่สุดบนดาว','คุยกับใครก็ได้ในดินแดนใจกลาง เลือก ขอประลองฝีมือ หรือ ท้าศึกเดิมพันเงิน ประลองไม่เอาชีวิต วันละ 10 ครั้ง ต่อคนวันละครั้ง ชนะคนที่ขั้นไม่ต่ำกว่าเจ้าเกิน 4 ขั้นได้แต้มฝึกฝน','อยู่ในนครที่มีคนทะลวงขั้นสำเร็จวันนี้ เจ้าจะได้ยินข่าวลือ','เมนู F6 มีหมวดใหม่ ตั้งค่าเสียงแจ้งเตือน ปิดหรือเปิดเสียงทีละอย่าง 14 อย่าง เช่น เสียงแชทโลกเข้า ข้อความส่วนตัว บอส หัวใจเต้น เก็บของ เข้าออกเกม ข้อความยังอ่านตามปกติ','แก้ ผู้มาเยือนบางคนเคยสุ่มได้ขั้นสูงกว่าจูเชว่ผู้ปกครองดาว ขัดกับเรื่องราวของโลก ตอนนี้ผู้มาเยือนอยู่ไม่เกินขั้นปลายของหลอมความว่างเปล่า']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ผู้คนใช้ชีวิตจริง เดินไปทำงาน ออกล่าอสูรนอกเมือง อัปอุปกรณ์และหลอมได้เหมือนผู้เล่น ประลองเป็นการต่อสู้จริง เขตปลอดภัยเหลือเฉพาะจุดเกิด เสียงแป้นพิมพ์ รอบ 107',b:['ผู้คนทุกคนมีตัวควบคุมการกระทำของตัวเอง มีตารางชีวิตตามเวลาจริงและนิสัย นอนตอนดึก ตื่นเช้าไปทำงาน ฝึกวิชาที่ลานฝึก ซื้อขายที่ตลาด นั่งโรงเตี๊ยมตอนเย็น คนขี้เกียจตื่นสายแล้วนั่งโรงเตี๊ยมทั้งวัน','ผู้ฝึกตนที่ขยันเดินออกประตูเมืองไปล่าอสูรในป่าที่เหมาะกับขั้นของตัวเองจริงๆ เจ้าไปเจอเขาในป่าได้ ถึงเวลาก็กลับเข้าเมืองไปขายของที่ตลาด','ทุกคนมีนิสัยต่างกัน ขยันหรือขี้เกียจ ช่างคุยหรือเงียบขรึม ใจดีหรือถือตัว ใจร้อนหรือใจเย็น และมีพรสวรรค์ต่างกัน','ผู้คนอัปอุปกรณ์และหลอมได้เหมือนผู้เล่น อุปกรณ์ระดับ 1 ถึง 6 หลอมได้ถึง +20 หลอมสูงเสี่ยงล้มเหลว ใครขยันและมีพรสวรรค์ก็แข็งแกร่งจริง ผู้นำของดินแดนหลอมสูงมาก จูเชว่ผู้ปกครองดาวมีพลังรวมราวสี่หมื่นแปดพันล้าน เจ้าสำนักราวแปดพันล้านถึงหนึ่งหมื่นสี่พันล้าน','การประลองเป็นการต่อสู้จริง คู่ประลองปรากฏข้างตัวเจ้า เดินเข้าหา ฟัน และใช้วิชาที่เขาเรียนไว้ มีลมปราณจำกัด บางคนรักษาตัวเองได้ เจ้าใช้ทักษะของเจ้าสู้ได้เลย พลังใกล้กันสู้นาน พลังห่างกันจบเร็ว เลือดเหลือหนึ่งในสิบจบ ไม่มีใครตาย หนีเกิน 15 ก้าวถือว่าแพ้','เขตปลอดภัยเหลือเฉพาะจุดเกิดตอนเข้าแผนที่ ขอบแผนที่หน้าประตู และจุดที่วงเวทย์ ประตู หรือเรือพามาถึง ในรัศมี 9 ก้าว ในเมืองและรอบตาน้ำวิญญาณสู้กันได้แล้ว เปิดหรือปิดโหมดต่อสู้กับผู้เล่นได้เหมือนเดิม การตั้งสำนักยังเหมือนเดิม','พิมพ์ในช่องพิมพ์ทุกช่องมีเสียงแป้นพิมพ์จริงทีละแป้น เดิมเสียงนี้ไปปนอยู่ในเสียงพู่กัน']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ผู้คนตอบแชท แนะนำแต่ที่มีจริง สมาคมพ่อค้าสี่ธาตุค้าขายข้ามเมือง รอบ 108',b:['พิมพ์แชทแผนที่ ผู้คนที่อยู่ใกล้ตอบเหมือนคนจริง ทักทาย ถามทาง ถามร้าน ถามที่ล่าอสูร ถามใครเก่งที่สุด ข่าว เวลา ขั้นพลัง ท้าประลอง หรือด่า เขาตอบตามนิสัยและขั้นพลังเทียบกับเจ้า เรียกชื่อใคร คนนั้นตอบ แชทโลกมีคนช่างคุยตอบบ้างเป็นครั้งคราว ข้อความตอบเห็นเฉพาะเจ้า','คุยกับชาวเมืองแล้วเลือก ถามว่าแถวนี้มีที่ไหนแนะนำบ้าง เขาบอกเฉพาะที่ที่มีอยู่จริง พร้อมทิศและระยะทาง ทั้งป่าล่าอสูรที่เหมาะกับขั้นของเจ้า ร้าน โรงเตี๊ยม จุดค้าขาย และจุดน่าแวะ','แก้คำแนะนำที่พูดถึงของที่ไม่มี คนส่งสารบอกเฉพาะประตูที่มีจริงในนครนั้น คนงานเหมืองและนักล่าสมบัติบอกที่ที่มีจริง นักสำรวจนับจำนวนสถานที่ถูกต้อง เวลาเปิดดินแดนลับแก้เป็นทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง ตรงกับของจริง','สมาคมพ่อค้าสี่ธาตุ สมัครที่หอการค้าสี่ธาตุ เมืองดาวสวรรค์ ค่าสมัคร 50,000 เหรียญทอง ทุกนครในดินแดนใจกลางมีจุดค้าขายของสมาคม','สินค้า 10 อย่าง เมืองที่ผลิตขายถูก เมืองที่ต้องการรับซื้อแพง ราคาขยับทุกวัน ซื้อมากราคาซื้อขึ้น ขายมากราคาขายลง ขายแล้วเสียภาษีให้สมาคม','ตำแหน่ง 5 ขั้น สมาชิกฝึกหัด พ่อค้าสมาคม พ่อค้าชั้นเงิน พ่อค้าชั้นทอง ผู้อาวุโสสมาคม ขั้นสูงบรรทุกได้มากถึง 300 หน่วย ภาษีลดเหลือร้อยละ 2 แต้มได้จากการขายได้กำไรและสัญญาส่งของประจำวัน','กด Shift I ฟังตำแหน่ง สินค้าที่บรรทุก และสัญญาของวันนี้']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'สมาคมเรือเหาะโดยสาร กองเรือ 300 ลำ และเสียงของสำนักแต่ละสำนัก รอบ 108',b:['ทุกนครในดินแดนใจกลางมีท่าเรือสมาคมเรือเหาะโดยสาร กองเรือ 300 ลำแล่นตามตารางเวลาของโลก ทุกคนเห็นเรือลำเดียวกันอยู่ที่เดียวกัน เรือแต่ละลำมีเส้นทางประจำ จอดท่าละ 300 วินาที','เรือ 4 ชั้น ชั้นสาม จุ 60 คน ชั้นสอง 120 ชั้นหนึ่ง 250 เรือเหาะหลวง 400 ชั้นสูงเร็วกว่าและแพงกว่า มีที่ว่างพอรับทุกคนเสมอ','คุยกับท่าเรือ เลือกเรือที่จอดอยู่ จ่ายค่าโดยสาร แล้วขึ้นไปอยู่ในห้องโดยสาร มีผู้โดยสารคนอื่นให้คุยด้วย เรือออกแล้วแล่นจริงจนถึงปลายทาง ลงที่ท่าเรือปลายทาง ลงก่อนเรือออกได้ที่ประตูห้องโดยสารและได้เงินคืน','ปิดเกมกลางทาง เข้าใหม่เรือยังแล่นต่อ ถ้าถึงแล้วลงที่ปลายทางทันที','สมัครสมาคมเรือเหาะที่ท่าเรือ ค่าสมัคร 20,000 เหรียญทอง ลดค่าโดยสารร้อยละ 20 เดินทางมากขึ้นได้ตำแหน่ง นักเดินเรือ นายเรือ ผู้อาวุโสสมาคมเรือ ลดได้ถึงร้อยละ 35 กด Shift Q ฟังตั๋วและเวลาเรือ','อยู่ในนคร ได้ยินเสียงเรือเหาะมาเทียบท่าและออกจากท่าจริงตามตาราง ดังจากทิศของท่าเรือ ใกล้ดัง ไกลเบา','สำนักใหญ่ทุกสำนักมีเสียงของตัวเองแล้ว ไม่ใช่เสียงตลาดเมือง สำนักหมื่นอสูรได้ยินอสูรร้องรอบสำนัก สำนักหลอมศาสตราได้ยินค้อนกระทบทั่งและเตาหลอม หุบเขาโอสถได้ยินหม้อยาเดือดและเสียงนก สำนักเมฆฟ้าได้ยินลมยอดเขาและเสียงฝึกกระบี่ สำนักเลือดมารได้ยินเสียงน่าขนลุกและกลองศึก พระราชวังได้ยินฆ้องและระฆัง แดนศักดิ์สิทธิ์ได้ยินธารน้ำและระฆังลม ดินแดนปิดผนึกได้ยินเสียงทุ้มต่ำและฝีเท้ายักษ์ศิลา ห้องในสำนักได้ยินเสียงของสำนักผ่านผนัง']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ผู้คนตอบแชทโลกของทุกคนตรงคำถาม ชาวเมืองนั่งเรือไปค้าขายต่างเมืองแล้วกลับ รอบ 109',b:['แชทโลก ผู้เล่นคนไหนถามอะไร ผู้คนในดินแดนใจกลางตอบตรงคำถาม ทุกเครื่องเห็นคำตอบเดียวกัน คำถามมีคนตอบเสมอ ไม่เข้าใจไม่ตอบ ไม่พูดลอยๆ','ถามได้ เช่น สถานที่นี้อยู่ที่ไหน ไปยังไง ข้าขั้นนี้ไปล่าอสูรที่ไหนดี ขึ้นเรือที่ไหน สมาคมการค้าอยู่ไหน ใครเก่งที่สุด มีข่าวอะไร กี่โมงแล้ว ใครอยากประลอง เรียกชื่อใคร คนนั้นตอบ','บอกขั้นของตัวเองในข้อความ เช่น ข้าขั้นแก่นทองคำ 3 หรือ ข้าขั้น 45 ผู้คนแนะนำที่ล่าอสูรที่เหมาะกับขั้นนั้นจริง','แชทแผนที่ถามว่าที่ไหนอยู่ไหน ผู้คนรอบตัวตอบจากของจริง ท่าเรือบอกทิศและระยะทาง','ชาวเมืองที่เป็นพ่อค้า นักสำรวจ หมอ บัณฑิต และผู้ฝึกตนอิสระ บางวันนั่งเรือโดยสารไปค้าขายต่างเมือง เช้าเดินไปท่าเรือ สายถึงเมืองปลายทาง บ่ายสี่โมงนั่งเรือกลับบ้าน เป็นคนเดิมทั้งไปและกลับ เจอเขาที่เมืองปลายทางได้','ถามชาวเมืองว่ากำลังทำอะไร เขาตอบตามสภาพจริงของตัวเองตอนนั้น ไม่พูดสิ่งที่ไม่ได้เกิดขึ้น']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'แก้บั๊กเปลี่ยนเครื่องแล้วความคืบหน้าย้อนไปเป็นชั่วโมง รอบ 110',b:['แก้บั๊ก เครื่องที่กำลังเล่นบางครั้งเข้าใจผิดว่ามีเครื่องอื่นเปิดบัญชีเดียวกัน เพราะเซฟสองครั้งติดกันแล้วสัญญาณของครั้งแรกมาถึงช้า เครื่องจึงล็อกตัวเองและหยุดบันทึกเงียบๆ เล่นต่อเป็นชั่วโมงก็ไม่ถูกบันทึก พอเปลี่ยนเครื่องจึงได้เซฟเก่า ตอนนี้เครื่องจำทุกเซฟที่ตัวเองส่ง ไม่ล็อกผิดอีก','ถ้ามีเครื่องที่โหลดเซฟเก่ามาเขียนทับ เครื่องที่กำลังเล่นส่งเซฟล่าสุดกลับขึ้นไปทันที ไม่ล็อกตัวเอง','ถ้าบัญชีถูกเปิดเล่นต่อจากอีกเครื่องจริง เครื่องนี้หยุดบันทึกเพื่อไม่ทับของใหม่ และเตือนซ้ำทุก 2 นาที ไม่ใช่บอกครั้งเดียวแล้วเงียบ กด F10 ออกแล้วเข้าใหม่เพื่อโหลดเซฟล่าสุด','ถ้าเซฟขึ้นเซิร์ฟเวอร์ไม่สำเร็จเกิน 5 นาที เกมเตือนว่าอย่าเพิ่งเปลี่ยนเครื่อง และสั่งส่งใหม่ให้เอง ส่งสำเร็จแล้วบอกว่าเปลี่ยนเครื่องได้']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ขบวนผู้ยิ่งใหญ่ ผู้คุ้มกัน พาหนะ และประลองกับเจ้าสำนักได้ รอบ 111',b:['ผู้ยิ่งใหญ่เดินทางมาเยือนนครและสำนักใหญ่เป็นขบวนจริงตามตารางเวลาของโลก ราชทูตหลวงมาด้วยเรือเหาะธงหลวงและเกี้ยวหาม ท่านโหวนั่งรถเทียมสัตว์วิเศษ คณะเดินทางของสำนักใหญ่มีผู้อาวุโสสองคน ศิษย์ห้าคน ม้าสามตัว รถหนึ่งคัน ผู้ปกครองนครขี่อาชาวิญญาณออกตรวจตลาด','ผู้คุ้มกันขั้นลดหลั่นจากนาย ได้ยินกลอง ฆ้อง ฝีเท้าม้า และเสียงเรือเหาะจากตำแหน่งจริงของขบวน ม้าเร็วนำข่าวมาก่อนหนึ่งนาที','ชาวเมืองหลีกทางให้ขบวน คนธรรมดาคุกเข่า ผู้ฝึกตนประสานมือ ผู้ปกครองถิ่นรับราชทูตชั้นสูงด้วยตนเอง แขกชั้นรองเป็นฝ่ายไปคารวะ','คุยกับทุกคนในขบวนได้ ขอประลองได้ตอนขบวนหยุดพัก กด Shift W ฟังขบวนที่กำลังจะมา','เจ้าสำนักใหญ่ ผู้ปกครองดาว ผู้พิทักษ์ธารเทพ และแม่ทัพเฝ้าผนึก ขอประลองหรือท้าเดิมพันได้แล้ว ผู้ปกครองดาวรับคำท้าเฉพาะผู้มียศท่านโหวขึ้นไป']},
   {d:'2026-11-16',c:[CF],gd:'snd95',h:'ขออภัย และแก้เปลี่ยนเครื่องแล้วขั้นพลังตก ของหาย รอบ 112',b:['ขออภัยผู้เล่นทุกคน ผู้พัฒนาเคยประกาศว่าแก้เรื่องเปลี่ยนเครื่องแล้ว แต่ยังมีคนขั้นพลังตก ของหาย และระดับหลอมลดลงตอนเปลี่ยนคอมพิวเตอร์ โทรศัพท์ หรือเบราว์เซอร์ เป็นความผิดพลาดของผู้พัฒนาที่ตรวจไม่ครบ','สาเหตุที่หนึ่ง เครื่องเก่าที่เปิดเกมค้างไว้ หรือหลุดเน็ตแล้วต่อกลับ ส่งเซฟเก่าขึ้นไปทับเซฟใหม่ของเครื่องที่เล่นอยู่','สาเหตุที่สอง ตอนเข้าเกมเลือกเซฟด้วยเลขลำดับเซฟ เครื่องเก่าเซฟลงเครื่องบ่อยจนเลขสูงกว่า เซฟเก่าจึงชนะแล้วถูกส่งขึ้นไปทับ','สาเหตุที่สาม ที่เก็บเซฟสำรองอีกที่ยังรับเซฟเก่าจากเครื่องที่ถูกปฏิเสธ แล้วตอนเข้าเกมเซฟเก่านั้นชนะ','วิธีแก้ เครื่องที่เข้าเกมล่าสุดเป็นเจ้าของเซฟ เซิร์ฟเวอร์ตรวจเจ้าของก่อนรับเซฟทุกครั้ง เครื่องเก่าส่งทับไม่ได้ หยุดบันทึกทันทีและบอกให้เข้าใหม่','ตอนเข้าเกม ถ้ามีเครื่องอื่นเล่นต่อหลังจากเครื่องนี้ ใช้เซฟบนเซิร์ฟเวอร์เสมอ ความคืบหน้าที่ยังส่งไม่ทันของเครื่องเดียวกันยังเก็บไว้ เซฟสำรองเขียนหลังเซิร์ฟเวอร์ยืนยันแล้วเท่านั้น ไม่ส่งเซฟตอนเน็ตหลุด','ใครขั้นพลังหรือของหายไปแล้ว แจ้งผู้ดูแลเพื่อกู้คืนจากเซฟสำรองได้']}];
  NW.slice(3).forEach((n,i)=>NEWS.push(Object.assign({id:mx+1+i},n)))/* ผู้บงการแก้คำสั่ง 16 พ.ย.: ไม่ล้างบันทึกการอัพเดท (ข่าวรอบ 95 ถึง 98 มีอยู่แล้วในรายการเดิม) เพิ่มเฉพาะข่าวรอบ 99 และประกาศถึงคนโกง สิ่งที่ล้างคือข้อความประจำวัน DAILY_ANN */}catch(e){try{bugLog('รอบ 99','ใส่ข่าวรอบ 99 ไม่สำเร็จ '+e)}catch(x){}}
})()}catch(e){console.error('R99',e);try{bugLog('รอบ 99','ตั้งระบบตรวจเซฟไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002020]

//#region [game 002100] รอบ 127 (20 พ.ย. 2569): ตัวจับพลังเกินจริง (เฉพาะผู้พัฒนา) คนแก้โค้ดในเครื่องตัวเองส…

/* ===== รอบ 127 (20 พ.ย. 2569): ตัวจับพลังเกินจริง (เฉพาะผู้พัฒนา) =====
   คนแก้โค้ดในเครื่องตัวเองส่งพลังรบปลอมขึ้นเซิร์ฟเวอร์ได้ (presence pw ใช้คิดความเสียหายสู้ผู้เล่น)
   ตัวนี้ทำงานเฉพาะเครื่องผู้พัฒนา อ่าน presence ทุกแผนที่ เทียบพลังรบที่ส่งมา (pw = โจมตี + ป้องกัน x3 + เลือด/20) กับเพดานของขั้นนั้น
   เพดาน = ผู้เล่นอัปครบทุกอย่าง (แบบผู้คนรอบ 107/122: อุปกรณ์ชั้นสูงสุดที่ใส่ได้ หลอม 20 ฝึกเสริม 40) x 1.2 (ชุดเกราะเซียน) / เกิน 2 เท่า = ควรดู เกิน 3 เท่า = น่าสงสัยมาก
   ไม่แบนอัตโนมัติ (ผู้พัฒนาเลือก 19 พ.ย.) ไม่ส่งอะไรถึงผู้เล่น ไม่มีผลกับเครื่องผู้เล่นคนอื่นเลย */
try{(()=>{
 const G='S8JVZuZeDTMN9pjXIbksw93gT5h1';
 const C=window.__PWX127={n:0,err:0,last:'',seen:{},list:[],scanT:0,busy:0};
 const MPx=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const gm=()=>{try{const M=MPx();return typeof isGM==='function'&&isGM()&&!!M&&M.auth.currentUser.uid===G}catch(e){return false}};
 const srv=()=>{try{const vc=HOOK.vc&&HOOK.vc();if(vc&&vc.srvNow)return vc.srvNow()}catch(e){}return Date.now()};
 const F=v=>Math.round(+v||0).toLocaleString('en-US');
 const tCap=st=>st<4?1:Math.min(6,2+Math.floor((st-4)/10)),EQ=st=>(1+.22*tCap(st))*(1+.1*20)*3.5*(1+.06*40);/* ตัวคูณพรสวรรค์สูงสุด 1.2 / รอบ 160: ของร้านหยกระดับตำนานแรงกว่าชิ้นดีสุด 3.5 เท่า (เดิม 1.2) คนซื้อของจริงต้องไม่ถูกจับว่าโกง */
 const swK=()=>{try{const U=window.__SWUP,m=(1+(+U.PER)*(+U.MAX))/3;return Number.isFinite(m)&&m>=1?m:5/3}catch(e){return 5/3}};C.swk=swK;/* รอบ 195: แต้มสงครามสำนักอัปได้ 200 ขั้น โจมตี ป้องกัน เลือด ได้สูงสุด 5 เท่า (เดิม 3 เท่า) เพดานส่วนนี้ขยายตามสัดส่วน 5/3 คนที่อัปเกิน 100 ขั้นจริงไม่ถูกขึ้นว่าน่าสงสัย ไม่มีค่า = ใช้ 5/3 */
 const cap=st=>{st=Math.max(0,Math.min(R.length-1,Math.floor(+st)||0));const r=R[st],q=EQ(st)*1.2,w=swK();return POW123(r[0]*q*w,(5+st*3)*q*w,r[1]*q*w,r[2]*q)};/* รอบ 135: สูตรเดียวกับพลังรวม */C.cap=cap;
 const scan=async()=>{const M=MPx();if(!M||!gm()||C.busy)return null;C.busy=1;try{const sn=await M.rt.get(M.rt.ref(M.rdb,'presence'));const v=sn.val()||{},now=srv(),by={};
   Object.keys(v).forEach(c=>{const o=v[c]||{};Object.keys(o).forEach(u=>{const p=o[u];if(!p||u===G||u.indexOf('~')>=0||!(p.t>now-180000))return;const pw=+p.pw,lv=+p.lv;if(!Number.isFinite(pw)||!Number.isFinite(lv)||pw<=0)return;
    if(!by[u]||p.t>by[u].t)by[u]={u,n:String(p.n||u).slice(0,24),lv,pw,t:p.t}})});
   const L=Object.values(by).map(x=>Object.assign(x,{cap:cap(x.lv),r:x.pw/Math.max(1,cap(x.lv))})).sort((a,b)=>b.r-a.r);C.list=L;C.scanT=Date.now();C.n++;return L}catch(e){C.err++;C.last=String(e&&(e.code||e.message)||e).slice(0,80);return null}finally{C.busy=0}};
 const tag=r=>r>=3?'น่าสงสัยมาก':r>=2?'ควรดู':'ปกติ';
 const show=async()=>{if(!gm())return;say('กำลังตรวจพลังผู้เล่นทุกแผนที่');const L=await scan();if(!L)return say(/permission/i.test(C.last)?'ฐานข้อมูลไม่ให้อ่านตำแหน่งผู้เล่น':'ตรวจไม่สำเร็จ ต้องออนไลน์');if(!L.length)return say('ไม่มีผู้เล่นออนไลน์');
  const bad=L.filter(x=>x.r>=2).length;
  menu('ตรวจพลังเกินจริง ออนไลน์ '+L.length+' คน ผิดปกติ '+bad+' คน เรียงจากเกินมากสุด',L.slice(0,60).map(x=>({t:x.n+' '+realmName(x.lv)+' พลังรบ '+F(x.pw)+' เพดานของขั้นนี้ '+F(x.cap)+' เป็น '+(Math.round(x.r*100)/100)+' เท่า '+tag(x.r),x})),{ent:y=>{const x=y.x;
   menu(x.n+' '+tag(x.r),[{t:'อ่านรายละเอียด',a:'r'},{t:'แบนบัญชีนี้ (ถามยืนยันอีกครั้ง)',a:'b'},{t:'กลับ',a:'x'}],{ent:z=>{if(z.a==='x')return show();if(z.a==='r')return say(y.t+' ถ้าผู้เล่นคนนี้อัปครบทุกอย่างจริงและมีชุดเกราะเซียน พลังรบไม่ควรเกินเพดาน ตัวเลขที่เกินหลายเท่ามักมาจากการแก้โค้ดหรือแก้เซฟ',1);
    menu('ยืนยันแบน '+x.n,[{t:'ยืนยัน แบน',ok:1},{t:'ยกเลิก',ok:0}],{ent:w=>{mode='play';if(!w.ok)return say('ไม่แบน');try{const B=window.__NL77&&window.__NL77.ban93f;if(B&&typeof B.doBan==='function')return B.doBan([{id:x.u,n:x.n}])}catch(e){}say('ระบบแบนยังไม่พร้อม')}})}})}})};
 try{GMREG.push({t:'ตรวจพลังเกินจริง ผู้เล่นออนไลน์ทุกแผนที่ เทียบกับเพดานของขั้น หาคนแก้โค้ด',a:'pwx127',f:()=>{mode='play';show()}})}catch(e){C.err++}
 /* เตือนผู้พัฒนาเองทุก 1 นาที เมื่อเจอคนเกิน 3 เท่า (คนเดิมเตือนซ้ำไม่เกินทุก 6 ชั่วโมง) */
 setInterval(async()=>{try{if(!gm()||document.hidden)return;const L=await scan();if(!L)return;const now=Date.now();L.filter(x=>x.r>=3&&!(now-(C.seen[x.u]||0)<21600000)).slice(0,3).forEach(x=>{C.seen[x.u]=now;say('[ผู้พัฒนา] พลังเกินจริง '+x.n+' '+realmName(x.lv)+' พลังรบ '+F(x.pw)+' เกินเพดาน '+(Math.round(x.r*10)/10)+' เท่า ดูที่ F8 ตรวจพลังเกินจริง',1)})}catch(e){C.err++}},60000);
 CHK.push(()=>{const o=[];try{if(C.err>5)o.push('ตรวจพลังเกินจริง: ผิดพลาด '+C.err+' '+C.last);for(const st of [0,9,29,49,56,59]){const v=cap(st);if(!(v>0)||!Number.isFinite(v))o.push('ตรวจพลังเกินจริง: เพดานขั้น '+st+' ผิด')}}catch(e){o.push('ตรวจพลังเกินจริง ตัวตรวจพัง '+e.message)}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{for(let st=1;st<R.length;st++)if(cap(st)<cap(st-1))is.push('ตรวจพลังเกินจริง: เพดานขั้น '+st+' ต่ำกว่าขั้นก่อน')}catch(e){is.push('ตรวจพลังเกินจริง ตัวตรวจพัง')}});
 C.test={scan,cap,show};
})()}catch(e){console.error('R127',e);try{bugLog('รอบ 127','ไม่สำเร็จ: '+e)}catch(x){}}

/* ===== รอบ 133: รหัสผู้พัฒนา ถามทุกครั้งที่กด F8 Shift+F8 F9 Shift+F9 หรือพิมพ์ /gm (ผู้พัฒนาสั่ง กันคนอื่นใช้คอมแล้วเข้าเครื่องมือผู้พัฒนา)
   เก็บเฉพาะค่า hash ไม่มีรหัสตัวจริงในโค้ด / บัญชีที่ไม่ใช่ผู้พัฒนา: ไม่ถาม ไม่บอกใบ้ ทำงานเหมือนเดิม / ผิด 5 ครั้ง รอ 1 นาที ===== */
try{(()=>{
 const PS='pin133-7f3a9c',PH='6ccf3406f8a9cb777ce596c9295065e49977667c8047be72478c73d588a176f9',PN=5000,GK={F8:1,'S+F8':1,F9:1,'S+F9':1};
 const P={fail:0,lock:0,busy:0,pass:0,ok:0,bad:0,err:0};window.__PIN133=P;
 const hx=b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
 const ph=async v=>{const E=new TextEncoder();let h=PS+'|'+v;for(let i=0;i<PN;i++)h=hx(await crypto.subtle.digest('SHA-256',E.encode(h+PS)));return h};
 const acct=()=>{try{return !!(GMV&&GMV.acct())}catch(e){return false}};
 const gate=go=>{if(P.pass)return go();if(Date.now()<P.lock)return say('ใส่รหัสผิดหลายครั้ง รอสักครู่แล้วลองใหม่');if(P.busy)return say('กำลังตรวจรหัส');
  ask('ใส่รหัสผู้พัฒนา',async v=>{if(!v){mode='play';return say('ยกเลิก')}P.busy=1;let ok=false;try{ok=(await ph(String(v)))===PH}catch(e){P.err++}P.busy=0;
   if(!ok){P.bad++;if(++P.fail>=5){P.fail=0;P.lock=Date.now()+60000}mode='play';return say('รหัสไม่ถูกต้อง')}
   P.fail=0;P.ok++;P.pass=1;try{go()}catch(e){P.err++;try{bugLog('รหัสผู้พัฒนา',(e&&e.message)||String(e))}catch(x){}}finally{P.pass=0}},{num:1,pw:'gm'})};/* รอบ 193: ช่องรหัสผ่านตั้งใน ask ตัวเลือก pw */
 P.gate=gate;
 const _h=handle;handle=function(e){try{if(e&&!e.__pin&&mode!=='input'){const k=keyName(e);if(GK[k]&&acct()){const ev={code:e.code,key:e.key,shiftKey:!!e.shiftKey,__pin:1};return gate(()=>{_h(ev);try{render()}catch(x){}})}}}catch(x){P.err++}return _h(e)};
 const _gp=gmPrompt;gmPrompt=function(){if(acct()&&!P.pass)return gate(()=>_gp());return _gp()};
 CHK.push(()=>{const o=[];if(handle===_h)o.push('รหัสผู้พัฒนา: ปุ่ม F8 ไม่ถูกห่อ');if(gmPrompt===_gp)o.push('รหัสผู้พัฒนา: คำสั่ง /gm ไม่ถูกห่อ');if(!/^[0-9a-f]{64}$/.test(PH))o.push('รหัสผู้พัฒนา: ค่า hash ผิดรูป');if(P.err>5)o.push('รหัสผู้พัฒนา: ผิดพลาด '+P.err);return o});
 P.test={ph,acct};
})()}catch(e){console.error('R133',e);try{bugLog('รอบ 133','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002100]

//#region [game 002120] รอบ 144 (21 พ.ย. 2569): แอดมิน (ผู้พัฒนาแต่งตั้ง และกำหนดสิทธิ์ทีละคน) ข้อมูล: admin…

/* ===== รอบ 144 (21 พ.ย. 2569): แอดมิน (ผู้พัฒนาแต่งตั้ง และกำหนดสิทธิ์ทีละคน) =====
   ข้อมูล: admins/{uid} = {n ชื่อ, p:{g ส่งของ, c รหัสเติมหยก, a ประกาศ, b ตรวจผู้เล่นและแบน}, t} เขียนได้เฉพาะผู้พัฒนา
           adminlog/{uid แอดมิน}/{key} = {k ชนิด g c a, to tn ผู้รับ, d รายละเอียด, v มูลค่า, c รหัส, t} แอดมินเขียนเพิ่มได้ แก้หรือลบไม่ได้ ผู้พัฒนาอ่านได้ทุกคน
   กฎฐานข้อมูลบังคับ (คนแก้โค้ดในเครื่องข้ามไม่ได้): ส่งของให้ตัวเองไม่ได้ ส่งได้เฉพาะของและเงิน (ไม่มีขั้นพลัง หลอม จารึก วิชา สัตว์อสูร) ต้องมีบันทึกคู่กัน
     รหัสเติมหยกที่แอดมินสร้าง มูลค่าต้องตรงแพ็กเกจ ผู้สร้างใช้เองไม่ได้ / ประกาศต้องเป็นประกาศอย่างเดียว / แบนผู้พัฒนา แอดมิน หรือตัวเองไม่ได้ ยกเลิกแบนไม่ได้
   เปิดเมนูแอดมิน: Shift F7 (เฉพาะบัญชีที่เป็นแอดมิน) / ผู้พัฒนาแต่งตั้งที่ F8 */
try{(()=>{
 const GMU='S8JVZuZeDTMN9pjXIbksw93gT5h1';
 const PK=[[35,350],[99,1040],[199,2190],[349,4010],[699,8390],[1499,18740]];
 const PN={m:'รับและตอบข้อความที่ผู้เล่นติดต่อผู้ดูแล',g:'เสกของและเงินส่งให้ผู้เล่นอื่น',c:'สร้างรหัสเติมหยกให้คนเติมเกม',a:'เขียนประกาศถึงทุกคน',b:'ตรวจผู้เล่นผิดปกติและแบน'},PKS=['m','g','c','a','b'];
 const CUR=[['c','เหรียญทอง'],['l','หินวิญญาณต่ำ'],['m','หินวิญญาณกลาง'],['h','หินวิญญาณสูง'],['x','หินวิญญาณสุดยอด']];
 const AD={me:null,list:{},err:0,last:'',sub:0,n:0};window.__ADM144=AD;
 const er=(w,e)=>{AD.err++;AD.last=w+' '+((e&&(e.code||e.message))||e);try{bugLog('แอดมิน',AD.last.slice(0,140))}catch(x){}};
 const perm=e=>/permission/i.test(String((e&&(e.code||e.message))||e));
 const MPx=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const gm=()=>{try{return typeof isGM==='function'&&isGM()}catch(e){return false}};
 const myU=()=>{const M=MPx();return M?M.auth.currentUser.uid:''};
 const nm24=v=>String(v||'').replace(/[<>]/g,'').trim().slice(0,24);
 const has=k=>!!(AD.me&&AD.me.p&&AD.me.p[k]===1);
 window.__ADMHAS=k=>{try{return has(k)}catch(e){return false}};
 window.__ADMIDS=()=>Object.keys(AD.list||{});
 const F=n=>Math.round(+n||0).toLocaleString('en-US');
 const ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const genCode=()=>{const r=new Uint32Array(12);crypto.getRandomValues(r);let s='';for(let i=0;i<12;i++)s+=ALPH[r[i]%32];return s};
 const hashOf=async c=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('xian126|'+c));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
 const grp=c=>c.slice(0,4)+'-'+c.slice(4,8)+'-'+c.slice(8,12),spell=c=>c.split('').join(' ');
 /* ฟังสถานะแอดมินของตัวเอง และรายชื่อแอดมินทั้งหมด (ใช้กันแบนแอดมินด้วยกัน) */
 const attach=()=>{if(AD.sub)return;const M=MPx();if(!M)return;AD.sub=1;
  try{M.rt.onValue(M.rt.ref(M.rdb,'admins'),sn=>{const v=sn.val()||{};AD.list=v&&typeof v==='object'?v:{};const me=AD.list[M.auth.currentUser.uid];const was=!!AD.me;AD.me=me&&typeof me==='object'&&me.p?me:null;AD.n++;
    if(AD.me&&!was&&AD.n>1)say('เจ้าได้รับแต่งตั้งเป็นผู้ดูแลเกม กด Shift F7 เปิดเมนูผู้ดูแล',1);if(!AD.me&&was)say('สิทธิ์ผู้ดูแลเกมของเจ้าถูกยกเลิกแล้ว',1)},e=>{AD.sub=0;if(!perm(e))er('ฟังรายชื่อ',e);else AD.perm=1})}catch(e){AD.sub=0;er('ฟังรายชื่อ',e)}};
 setInterval(()=>{try{if(!AD.sub&&!AD.perm)attach()}catch(e){}},3000);
 /* เขียนพร้อมบันทึก (คีย์เดียวกัน) */
 const logW=async(up,key,o)=>{const M=MPx();if(!M)throw new Error('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');const u=M.auth.currentUser.uid;up['adminlog/'+u+'/'+key]=Object.assign({t:M.rt.serverTimestamp()},o);return M.rt.update(M.rt.ref(M.rdb),up)};
 const online=()=>{try{const O=window.__ONL93,c=O&&O.cur||{},me=myU();return Object.keys(c).filter(id=>id!==me).map(id=>({id,n:String(c[id].n||'ผู้ฝึกตน').slice(0,20)})).sort((a,b)=>a.n.localeCompare(b.n,'th'))}catch(e){return []}};
 const pickPlayer=(title,cb)=>{const L=online();if(!L.length)return say('ตอนนี้ไม่มีผู้เล่นคนอื่นออนไลน์ ผู้รับต้องออนไลน์อยู่จึงเลือกได้');
  menu(title+' ออนไลน์ '+L.length+' คน',[{t:'พิมพ์ชื่อค้นหา',q:1}].concat(L.map(p=>({t:p.n,p}))),{ent:x=>{if(x.q)return ask('พิมพ์ชื่อหรือบางส่วนของชื่อ',v=>{const q=String(v||'').trim();const R=L.filter(p=>q&&p.n.indexOf(q)>=0);if(!R.length){mode='play';return say('ไม่พบชื่อนี้ในคนที่ออนไลน์')}if(R.length===1)return cb(R[0]);menu('พบ '+R.length+' คน',R.map(p=>({t:p.n,p})),{ent:y=>cb(y.p)})});cb(x.p)}})};
 /* ---------- g: ส่งของ ---------- */
 const draft=()=>({it:{},cur:{c:0,l:0,m:0,h:0,x:0},msg:''});
 const dTxt=d=>{const a=Object.keys(d.it).map(id=>I[id].n+' '+F(d.it[id]));CUR.forEach(([k,n])=>{if(d.cur[k])a.push(n+' '+F(d.cur[k]))});return a.length?a.join(', '):'ยังว่าง'};
 const giftMenu=(to,d)=>{if(!has('g'))return say('เจ้าไม่มีสิทธิ์ส่งของ');
  menu('ส่งของให้ '+to.n+' ในชุด: '+dTxt(d),[{t:'เพิ่มของ เลือกหมวด',a:'it'},{t:'เพิ่มเงินหรือหินวิญญาณ',a:'cur'},{t:'ข้อความแนบ '+(d.msg?d.msg:'ยังไม่มี'),a:'msg'},{t:'ล้างชุดนี้',a:'clr'},{t:'ส่งให้ '+to.n,a:'send'},{t:'ยกเลิก',a:'x'}],{ent:x=>{
   if(x.a==='x'){mode='play';mn=null;return say('ยกเลิกการส่งของ')}
   if(x.a==='clr'){Object.assign(d,draft());return giftMenu(to,d)}
   if(x.a==='msg')return ask('พิมพ์ข้อความแนบ ไม่เกิน 100 ตัวอักษร',v=>{d.msg=String(v||'').replace(/[<>]/g,'').slice(0,100);giftMenu(to,d)});
   if(x.a==='it')return gmCat22(ids=>menu('เลือกของ',ids.map(id=>({t:I[id].n,id})),{ent:y=>ask('ส่ง '+I[y.id].n+' กี่ชิ้น 1 ถึง 9999',v=>{const n=Math.floor(+v);if(!(n>=1&&n<=9999)){say('จำนวนต้องอยู่ระหว่าง 1 ถึง 9999');return giftMenu(to,d)}if(!d.it[y.id]&&Object.keys(d.it).length>=30){say('ใส่ได้ไม่เกิน 30 ชนิดต่อครั้ง');return giftMenu(to,d)}d.it[y.id]=Math.min(9999,(d.it[y.id]||0)+n);giftMenu(to,d)},{num:1})}));
   if(x.a==='cur')return menu('เลือกชนิดเงิน',CUR.map(([k,n])=>({t:n+' ในชุดตอนนี้ '+F(d.cur[k]),k,n})),{ent:y=>ask('ส่ง'+y.n+' เท่าไร 1 ถึง 1,000,000,000',v=>{const n=Math.floor(+v);if(!(n>=1&&n<=1e9)){say('จำนวนไม่ถูกต้อง');return giftMenu(to,d)}d.cur[y.k]=Math.min(1e9,d.cur[y.k]+n);giftMenu(to,d)},{num:1})});
   if(x.a==='send'){if(!Object.keys(d.it).length&&!CUR.some(([k])=>d.cur[k]))return say('ยังไม่มีของในชุดนี้');
    return conf('ยืนยันส่ง '+dTxt(d)+' ให้ '+to.n,async()=>{try{const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ ลองใหม่');const u=M.auth.currentUser.uid;if(to.id===u)return say('ส่งของให้ตัวเองไม่ได้');
      const key=M.rt.push(M.rt.ref(M.rdb,'gift/'+to.id)).key,pl={it:d.it,f:'ผู้ดูแลเกม '+nm24(AD.me.n||S.pname),by:u,adm:1,t:M.rt.serverTimestamp()};CUR.forEach(([k])=>{if(d.cur[k])pl[k]=d.cur[k]});if(d.msg)pl.msg=d.msg;
      const up={};up['gift/'+to.id+'/'+key]=pl;await logW(up,key,{k:'g',to:to.id,tn:to.n,d:dTxt(d).slice(0,300)});sfx('buy');say('ส่ง '+dTxt(d)+' ให้ '+to.n+' แล้ว',1);Object.assign(d,draft())}
     catch(e){er('ส่งของ',e);say(perm(e)?'เซิร์ฟเวอร์ไม่อนุญาต เจ้าอาจไม่มีสิทธิ์นี้แล้ว หรือผู้พัฒนายังไม่ได้วางกฎชุดผู้ดูแล':'ส่งไม่สำเร็จ ลองใหม่')}})}}})};
 /* ---------- c: รหัสเติมหยก ---------- */
 const codeMenu=()=>{if(!has('c'))return say('เจ้าไม่มีสิทธิ์สร้างรหัส');
  menu('สร้างรหัสเติมหยกให้คนที่โอนเงินแล้ว เลือกแพ็กเกจตามที่เขาโอน',PK.map(([b,v])=>({t:b+' บาท = '+F(v)+' หยก',b,v})),{ent:x=>ask('พิมพ์ชื่อตัวละครของคนที่เติม (บันทึกไว้ให้ผู้พัฒนาตรวจ)',async q=>{mode='play';const who=nm24(q);if(who.length<2)return say('ยกเลิก ต้องใส่ชื่อคนที่เติม');
   if(who===nm24(S.pname))return say('สร้างรหัสให้ตัวเองไม่ได้');
   try{const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ ลองใหม่');const u=M.auth.currentUser.uid,c=genCode(),h=await hashOf(c);const up={};const em=(window.__PEVM&&window.__PEVM())|0;up['premcode/'+h]=Object.assign({v:x.v,t:M.rt.serverTimestamp(),by:u},em>1?{m:em}:{});/* รอบ 158: ฝังโบนัสกิจกรรม */
    await logW(up,'c'+h,{k:'c',tn:who,v:x.v,c,d:x.b+' บาท'});try{await navigator.clipboard.writeText(grp(c))}catch(e){}try{window.__FX54&&window.__FX54('prmcode')}catch(e){}
    menu('สร้างรหัสแล้ว '+F(x.v)+' หยก สำหรับ '+who+' คัดลอกแล้ว ส่งรหัสให้เขา รหัสใช้ได้ครั้งเดียว เจ้าใช้เองไม่ได้',[{t:grp(c)+' สะกด '+spell(c),c}],{ent:y=>{try{navigator.clipboard.writeText(grp(y.c))}catch(e){}say(spell(y.c),1)}})}
   catch(e){er('สร้างรหัส',e);say(perm(e)?'เซิร์ฟเวอร์ไม่อนุญาต เจ้าอาจไม่มีสิทธิ์นี้แล้ว หรือผู้พัฒนายังไม่ได้วางกฎชุดผู้ดูแล':'สร้างรหัสไม่สำเร็จ ลองใหม่')}})})};
 /* ---------- a: ประกาศ ---------- */
 const annMenu=()=>{if(!has('a'))return say('เจ้าไม่มีสิทธิ์ประกาศ');
  ask('พิมพ์ประกาศถึงผู้เล่นทุกคน ไม่เกิน 300 ตัวอักษร ผู้เล่นจะได้ยินว่า ประกาศจากผู้ดูแลเกม ตามด้วยชื่อเจ้า',v=>{const m=String(v||'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,300);mode='play';if(!m)return say('ยกเลิก');
   conf('ยืนยันประกาศ: '+m,async()=>{try{const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');const u=M.auth.currentUser.uid,key=M.rt.push(M.rt.ref(M.rdb,'giftall')).key,up={};
     up['giftall/'+key]={an:1,adm:1,msg:m,f:'ผู้ดูแลเกม '+nm24(AD.me.n||S.pname),by:u,t:M.rt.serverTimestamp()};await logW(up,key,{k:'a',d:m});say('ประกาศแล้ว',1)}catch(e){er('ประกาศ',e);say(perm(e)?'เซิร์ฟเวอร์ไม่อนุญาต':'ประกาศไม่สำเร็จ')}})})};

 /* ---------- ช่องติดต่อผู้ดูแล: ผู้เล่นทุกคนส่งได้ (Shift F7 หรือ G ป้ายหยก) ผู้ดูแลที่มีสิทธิ์ m และผู้พัฒนาได้ยินทันที ตอบกลับเป็นข้อความส่วนตัว ----------
    admchat/{uid ผู้ส่ง}/{key} = {n,m,t} ผู้ส่งเขียนเพิ่มได้ ผู้ดูแลอ่านและลบได้ */
 const CH={last:0,seen:{},sub:0,n:0,err:0,t0:Date.now(),L:[]};AD.ch=CH;
 const contact=()=>{const now=Date.now();if(now-CH.last<15000)return say('เพิ่งส่งข้อความถึงทีมงานไป รอ '+Math.ceil((15000-(now-CH.last))/1000)+' วินาทีแล้วส่งใหม่');
  ask('พิมพ์ข้อความถึงทีมงาน ไม่เกิน 300 ตัวอักษร เช่น แจ้งปัญหา เติมเกม หรือขอความช่วยเหลือ ทีมงานจะตอบกลับเป็นข้อความส่วนตัว',async v=>{mode='play';const m=String(v||'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,300);if(!m)return say('ยกเลิก');
   try{const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ ลองใหม่อีกครั้ง');const u=M.auth.currentUser.uid;await M.rt.set(M.rt.push(M.rt.ref(M.rdb,'admchat/'+u)),{n:nm24(S.pname)||'ผู้ฝึกตน',m,t:M.rt.serverTimestamp()});CH.last=Date.now();
    try{const AU=window.__AUDIO;AU&&AU.play&&AU.play('chatt',1)}catch(e){}try{histPush('[ถึงทีมงาน] '+m)}catch(e){}say('ส่งข้อความถึงทีมงานแล้ว ทีมงานจะตอบกลับเป็นข้อความส่วนตัว',1)}
   catch(e){er('ติดต่อผู้ดูแล',e);say(perm(e)?'ช่องติดต่อทีมงานยังไม่เปิดใช้ ลองใหม่ภายหลัง':'ส่งไม่สำเร็จ ลองใหม่')}})};
 window.__ADMCONTACT=contact;
 const canChat=()=>gm()||has('m');
 const chAttach=()=>{if(CH.sub||!canChat())return;const M=MPx();if(!M)return;CH.sub=1;
  try{CH.off=M.rt.onValue(M.rt.ref(M.rdb,'admchat'),sn=>{const v=sn.val()||{},L=[];Object.keys(v).forEach(u=>{const q=v[u]||{};Object.keys(q).forEach(k=>{const x=q[k];if(x&&typeof x.m==='string'&&typeof x.t==='number')L.push({u,k,n:String(x.n||'ผู้ฝึกตน').slice(0,24),m:x.m.slice(0,300),t:x.t})})});L.sort((a,b)=>b.t-a.t);CH.L=L;
    const nw=L.filter(x=>!CH.seen[x.k]);nw.forEach(x=>CH.seen[x.k]=1);if(!CH.n++)return;/* ครั้งแรกจดเงียบ แล้วบอกจำนวนที่ค้าง */
    nw.slice(0,3).forEach(x=>{say('ข้อความถึงผู้ดูแลจาก '+x.n+': '+x.m+' กด Shift F7 ตอบ',1)});if(nw.length){try{const AU=window.__AUDIO;AU&&AU.play&&AU.play('chatinp',1)}catch(e){}}},e=>{CH.sub=0;CH.err++;if(!perm(e))er('ฟังช่องติดต่อ',e)})}catch(e){CH.sub=0;er('ฟังช่องติดต่อ',e)}};
 setInterval(()=>{try{if(canChat()){chAttach();if(CH.n===1&&!CH.said&&CH.L.length){CH.said=1;say('มีข้อความถึงผู้ดูแลค้างอยู่ '+CH.L.length+' ข้อความ กด Shift F7 เปิดอ่าน',1)}}else if(CH.sub&&CH.off){try{CH.off()}catch(e){}CH.sub=0;CH.n=0}}catch(e){}},4000);
 const reply=x=>ask('พิมพ์คำตอบถึง '+x.n+' ไม่เกิน 120 ตัวอักษร (ส่งเป็นข้อความส่วนตัว)',async v=>{mode='play';const m=String(v||'').replace(/[<>]/g,'').trim().slice(0,120);if(!m)return say('ยกเลิก');
  try{const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');const u=M.auth.currentUser.uid;if(x.u===u)return say('ตอบตัวเองไม่ได้');
   await HOOK.pm28.put(x.u,{n:('ผู้ดูแลเกม '+(gm()?'':nm24(AD.me&&AD.me.n||S.pname))).trim().slice(0,20),m,t:M.rt.serverTimestamp()});
   try{await M.rt.remove(M.rt.ref(M.rdb,'admchat/'+x.u+'/'+x.k))}catch(e){}if(!gm()){try{await logW({},'r'+x.k.slice(-18),{k:'m',to:x.u,tn:x.n,d:('ถาม: '+x.m.slice(0,120)+' ตอบ: '+m).slice(0,300)})}catch(e){}}
   try{const AU=window.__AUDIO;AU&&AU.play&&AU.play('chatp',1)}catch(e){}say('ตอบ '+x.n+' แล้ว',1)}catch(e){er('ตอบ',e);say('ตอบไม่สำเร็จ ลองใหม่')}});
 const inbox=()=>{if(!canChat())return say('เจ้าไม่มีสิทธิ์อ่านข้อความผู้เล่น');chAttach();const L=CH.L;if(!L.length)return say('ไม่มีข้อความจากผู้เล่นค้างอยู่');
  menu('ข้อความถึงผู้ดูแล '+L.length+' ข้อความ ใหม่สุดก่อน กด Enter เลือกตอบหรือลบ',L.slice(0,100).map(x=>({t:TZc(x.t)+' '+x.n+': '+x.m,x})),{ent:y=>menu(y.x.n+': '+y.x.m,[{t:'ตอบกลับเป็นข้อความส่วนตัว (ตอบแล้วข้อความนี้หายจากกล่อง)',a:'r'},{t:'ลบข้อความนี้ ไม่ตอบ',a:'d'},{t:'กลับ',a:'b'}],{ent:async z=>{if(z.a==='b')return inbox();if(z.a==='r')return reply(y.x);
   mode='play';mn=null;try{const M=MPx();await M.rt.remove(M.rt.ref(M.rdb,'admchat/'+y.x.u+'/'+y.x.k));say('ลบแล้ว')}catch(e){say('ลบไม่สำเร็จ')}}})})};
 window.__ADMINBOX=inbox;
 /* ---------- บันทึก ---------- */
 const KN={g:'ส่งของ',c:'สร้างรหัส',a:'ประกาศ',b:'แบน',m:'ตอบข้อความ'};
 const TZc=t=>{const d=new Date((+t||0)+7*3600000),p=n=>String(n).padStart(2,'0');return d.getUTCDate()+'/'+(d.getUTCMonth()+1)+' '+p(d.getUTCHours())+':'+p(d.getUTCMinutes())};
 const logLine=(x,who)=>TZc(x.t)+' '+(who?who+' ':'')+(KN[x.k]||x.k)+(x.tn?' ให้ '+x.tn:'')+(x.v?' '+F(x.v)+' หยก':'')+(x.d?' '+x.d:'')+(x.c?' รหัส '+grp(String(x.c)):'');
 const myLog=async()=>{const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');try{const v=(await M.rt.get(M.rt.ref(M.rdb,'adminlog/'+M.auth.currentUser.uid))).val()||{};const L=Object.keys(v).map(k=>v[k]).filter(x=>x&&x.t).sort((a,b)=>b.t-a.t);if(!L.length)return say('ยังไม่มีบันทึก');
   menu('สิ่งที่เจ้าทำในฐานะผู้ดูแล '+L.length+' รายการ ใหม่สุดก่อน',L.slice(0,150).map(x=>({t:logLine(x)})),{ent:x=>say(x.t,1)})}catch(e){er('บันทึก',e);say('โหลดบันทึกไม่ได้')}};
 const HELP=['เมนูผู้ดูแลเกม กด Shift F7 แสดงเฉพาะสิ่งที่ผู้พัฒนาให้สิทธิ์','ข้อความจากผู้เล่น: ผู้เล่นกด Shift F7 หรือ G แล้วเลือก ติดต่อผู้ดูแลเกม ข้อความมาถึงผู้ดูแลทันทีพร้อมเสียง เลือกข้อความแล้วตอบ คำตอบไปเป็นข้อความส่วนตัว ตอบแล้วข้อความหายจากกล่อง','ส่งของ: เลือกผู้เล่นที่ออนไลน์ เลือกของจากหมวด ใส่จำนวน เพิ่มเงินได้ แล้วกดส่ง ผู้รับได้ทันที ส่งให้ตัวเองไม่ได้ ส่งขั้นพลัง หลอม จารึก วิชา หรือสัตว์อสูรไม่ได้','สร้างรหัสเติมหยก: ใช้เมื่อมีคนโอนเงินเติมเกมแล้ว เลือกแพ็กเกจตรงกับยอดที่โอน พิมพ์ชื่อคนเติม เกมคัดลอกรหัสให้ ส่งรหัสให้เขาไปกรอกที่ F7 รหัสที่เจ้าสร้าง เจ้าใช้เองไม่ได้','ประกาศ: ทุกคนได้ยินว่า ประกาศจากผู้ดูแลเกม ตามด้วยชื่อเจ้า คนออฟไลน์ได้ยินตอนเข้าเกม','ตรวจผู้เล่นและแบน: ฟังรายชื่อเรียงจากน่าสงสัยมากไปน้อย ดูของ ดูประวัติ แล้วแบนได้ แบนผู้พัฒนาและผู้ดูแลด้วยกันไม่ได้ ยกเลิกแบนต้องให้ผู้พัฒนา','ทุกอย่างที่ทำถูกบันทึกไว้ให้ผู้พัฒนาตรวจ แก้หรือลบบันทึกไม่ได้'];
 A.adm144=function(){if(mode!=='play')return;if(!AD.me){if(gm())return menu('ผู้พัฒนา Shift F7',[{t:'ข้อความถึงผู้ดูแลจากผู้เล่น '+CH.L.length+' ข้อความ',f:inbox},{t:'แต่งตั้งผู้ดูแลและกำหนดสิทธิ์',f:gmAdm}],{ent:x=>x&&x.f&&x.f()});return contact()}
  const L=[{t:'ส่งข้อความถึงผู้ดูแลคนอื่น',f:contact}];if(has('m'))L.unshift({t:'ข้อความถึงผู้ดูแลจากผู้เล่น '+CH.L.length+' ข้อความ',f:inbox});if(has('g'))L.push({t:'ส่งของและเงินให้ผู้เล่นอื่น',f:()=>pickPlayer('เลือกผู้รับของ',p=>giftMenu(p,draft()))});
  if(has('c'))L.push({t:'สร้างรหัสเติมหยกให้คนที่เติมเกม',f:codeMenu});if(has('a'))L.push({t:'เขียนประกาศถึงผู้เล่นทุกคน',f:annMenu});
  if(has('b'))L.push({t:'ตรวจผู้เล่นผิดปกติและแบน',f:()=>{mode='play';mn=null;if(typeof window.__ADMSCAN==='function')return window.__ADMSCAN();say('ระบบตรวจผู้เล่นยังไม่พร้อม')}});
  L.push({t:'บันทึกสิ่งที่ข้าทำ',f:myLog},{t:'วิธีใช้เมนูผู้ดูแล',f:()=>menu('วิธีใช้เมนูผู้ดูแล',HELP.map(t=>({t})),{ent:y=>say(y.t,1)})});
  menu('เมนูผู้ดูแลเกม '+nm24(AD.me.n)+' สิทธิ์: '+(PKS.filter(has).map(k=>PN[k]).join(' / ')||'ไม่มี'),L,{ent:x=>x&&x.f&&x.f()})};

 {const oq=A.quest;if(typeof oq==='function')A.quest=function(){const mm=menu;menu=function(t,items,o){menu=mm;try{if(/^ป้ายหยกประจำตัวผู้ฝึกตน/.test(String(t))&&Array.isArray(items)){const oe=o&&o.ent;items=items.concat([{t:'ติดต่อทีมงาน ส่งข้อความแจ้งปัญหาหรือขอความช่วยเหลือ (Shift F7)',ct144:1}]);o=Object.assign({},o||{},{ent:function(x){if(x&&x.ct144){mode='play';mn=null;return contact()}return oe?oe.apply(this,arguments):undefined}})}}catch(e){er('ป้ายหยก',e)}return mm.call(this,t,items,o)};try{return oq.apply(this,arguments)}finally{menu=mm}}}
 try{(window.__GDX=window.__GDX||[]).unshift(['ติดต่อทีมงาน',['กด Shift F7 หรือกด G เปิดป้ายหยกประจำตัวผู้ฝึกตน แล้วเลือก ติดต่อทีมงาน','พิมพ์ข้อความไม่เกิน 300 ตัวอักษร แล้วกด Enter ส่ง','ทีมงานที่ออนไลน์ได้ยินทันที ที่ออฟไลน์เห็นตอนเข้าเกม','ทีมงานตอบกลับเป็นข้อความส่วนตัว ฟังได้ในแชทหมวดส่วนตัว','ส่งได้ทุก 15 วินาที']])}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_SYS],gd:'r144c',h:'ติดต่อทีมงานได้แล้ว กด Shift F7 รอบ 144',b:['กด Shift F7 หรือกด G แล้วเลือก ติดต่อทีมงาน พิมพ์ข้อความแจ้งปัญหา เติมเกม หรือขอความช่วยเหลือ','ทีมงานได้ยินทันที แล้วตอบกลับเป็นข้อความส่วนตัว']})}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r144c=()=>menu('คู่มือติดต่อทีมงาน',[{t:'กด Shift F7 หรือกด G เปิดป้ายหยกประจำตัวผู้ฝึกตน แล้วเลือก ติดต่อทีมงาน'},{t:'พิมพ์ข้อความไม่เกิน 300 ตัวอักษร กด Enter ส่ง ส่งได้ทุก 15 วินาที'},{t:'ทีมงานตอบกลับเป็นข้อความส่วนตัว ฟังได้ในแชทหมวดส่วนตัว'},{t:'ส่งข้อความถึงทีมงานตอนนี้',ct:1},{t:'กลับคู่มือเกม',back:1}],{ent:x=>{if(x.back)return A.guide();if(x.ct){mode='play';mn=null;return contact()}say(x.t,1)}})}catch(e){}
  try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_SYS],gd:'r147',h:'โลกใบเล็ก ราชันอสูรแรงขึ้นมาก ออกมาแล้ว ไม่มีเหรียญค้างพื้น และประกาศเมื่อปราบได้ รอบ 145 ถึง 151',b:['ราชันอสูรประจำโลกอยู่ในถ้ำในป่าตะวันตกของทุ่ง จากกระท่อมไปทางตะวันตกราว 135 ก้าว ทางใต้ราว 80 ก้าว กด M เลือก ถ้ำราชันอสูรประจำโลก แล้วกด Shift N เดินไปเอง กด Enter ที่ป้ายถ้ำฟังว่าราชันออกมาหรือยัง', 'บ้านหรือคฤหาสน์ที่ตั้งใกล้ถ้ำ เดิมทำให้ราชันไม่ออกมาเลยทั้งวัน ตอนนี้ถ้ำย้ายไปที่ว่างใกล้ที่สุดในป่าเอง และตั้งบ้านใหม่ใกล้ถ้ำไม่ได้', 'ราชันออกวันละตัว นับวันตามเวลาไทย ปราบแล้วตัวใหม่ออกมาพรุ่งนี้','ราชันแรงขึ้นมาก ต้นแบบคือบอสโลกขั้นเดียวกับเจ้าของโลก เลือดสิบเท่า โจมตีหนึ่งจุดห้าเท่า ต้องระดมคนหลายคน ได้แต้มสังหารและหินวิญญาณสิบเท่า เหรียญสิบเท่า ของตกห้าเท่าของบอสโลก','สัตว์อสูรที่ปล่อยเดินเล่นไม่ตีราชันแล้ว กด Enter ที่ป้ายถ้ำหรือกด Shift O ฟังว่าราชันถูกปราบเมื่อไรโดยใคร', 'ล่าอสูรในโลกใบเล็ก ส่วนที่ได้เพิ่มครึ่งหนึ่งเข้าตัวทันที ไม่วางเป็นกองเหรียญบนพื้นอีก กองที่ค้างจากก่อนหน้า เกมเก็บเข้าตัวให้และบอกว่าได้อะไร', 'ปราบราชันอสูรได้ ประกาศทั่วโลกในแชทโลก ขึ้นต้นว่า ประกาศโลก ผู้ร่วมปราบทุกคนประกาศของที่ตัวเองได้']})}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r147=()=>menu('คู่มือราชันอสูรและของตกในโลกใบเล็ก',['ราชันอสูรประจำโลกอยู่ในถ้ำในป่าตะวันตกของทุ่ง จากกระท่อมไปทางตะวันตกราว 135 ก้าว ทางใต้ราว 80 ก้าว กด M เลือก ถ้ำราชันอสูรประจำโลก แล้วกด Shift N เดินไปเอง กด Enter ที่ป้ายถ้ำฟังว่าราชันออกมาหรือยัง', 'บ้านหรือคฤหาสน์ที่ตั้งใกล้ถ้ำ เดิมทำให้ราชันไม่ออกมาเลยทั้งวัน ตอนนี้ถ้ำย้ายไปที่ว่างใกล้ที่สุดในป่าเอง และตั้งบ้านใหม่ใกล้ถ้ำไม่ได้', 'ราชันออกวันละตัว นับวันตามเวลาไทย ปราบแล้วตัวใหม่ออกมาพรุ่งนี้','ราชันแรงขึ้นมาก ต้นแบบคือบอสโลกขั้นเดียวกับเจ้าของโลก เลือดสิบเท่า โจมตีหนึ่งจุดห้าเท่า ต้องระดมคนหลายคน ได้แต้มสังหารและหินวิญญาณสิบเท่า เหรียญสิบเท่า ของตกห้าเท่าของบอสโลก','สัตว์อสูรที่ปล่อยเดินเล่นไม่ตีราชันแล้ว กด Enter ที่ป้ายถ้ำหรือกด Shift O ฟังว่าราชันถูกปราบเมื่อไรโดยใคร', 'ล่าอสูรในโลกใบเล็ก ส่วนที่ได้เพิ่มครึ่งหนึ่งเข้าตัวทันที ไม่วางเป็นกองเหรียญบนพื้นอีก กองที่ค้างจากก่อนหน้า เกมเก็บเข้าตัวให้และบอกว่าได้อะไร', 'ปราบราชันอสูรได้ ประกาศทั่วโลกในแชทโลก ขึ้นต้นว่า ประกาศโลก ผู้ร่วมปราบทุกคนประกาศของที่ตัวเองได้'].map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_FIX],gd:'r153',h:'แก้คำอธิบายชุดเกราะเซียน ปุ่ม T ดูความพร้อมสู้บอส และตำนานที่ยังปิดอยู่ รอบ 153',b:['ชุดเกราะเซียนนภาเก้าชั้นทั้งเจ็ดชิ้น เดิมกดฟังคำอธิบายแล้วได้ยินแค่ว่า ของใช้ในโลกบำเพ็ญ ตอนนี้บอกครบว่าเพิ่มโจมตีหรือป้องกัน แรงกว่าชิ้นดีที่สุดในช่องเดียวกันราว 80 ส่วนร้อย แรงขึ้นเองเมื่อทะลวงขั้น หลอมสำเร็จง่ายขึ้น และผูกกับเจ้า', 'กด T แล้วเลือก ดูความพร้อมสู้บอสใกล้ตัว เดิมยังบอกว่าระบบจัดตี้ยังไม่เปิดและบอสสะกดพลัง ซึ่งเลิกไปแล้ว ตอนนี้บอกระยะบอส จำนวนผู้ฝึกตนใกล้บอส และเตือนว่าบอสป้องกันหนาและตีแรง นับราชันอสูรในโลกใบเล็กด้วย', 'ตำนานดินแดนใจกลาง หัวข้อ ที่ยังปิดอยู่ เดิมบอกว่าสุสานจูเชว่ยังไม่เปิด ตอนนี้แก้ให้ตรงแล้ว สุสานจูเชว่และขั้นหลอมความว่างเปล่าเปิดแล้ว ที่ยังปิดคือลานศิลาเทพผู้หลับใหลและขั้นที่สูงกว่าหลอมความว่างเปล่า']})}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r153=()=>menu('คู่มือการแก้ไขรอบ 153',['ชุดเกราะเซียนนภาเก้าชั้นทั้งเจ็ดชิ้น เดิมกดฟังคำอธิบายแล้วได้ยินแค่ว่า ของใช้ในโลกบำเพ็ญ ตอนนี้บอกครบว่าเพิ่มโจมตีหรือป้องกัน แรงกว่าชิ้นดีที่สุดในช่องเดียวกันราว 80 ส่วนร้อย แรงขึ้นเองเมื่อทะลวงขั้น หลอมสำเร็จง่ายขึ้น และผูกกับเจ้า', 'กด T แล้วเลือก ดูความพร้อมสู้บอสใกล้ตัว เดิมยังบอกว่าระบบจัดตี้ยังไม่เปิดและบอสสะกดพลัง ซึ่งเลิกไปแล้ว ตอนนี้บอกระยะบอส จำนวนผู้ฝึกตนใกล้บอส และเตือนว่าบอสป้องกันหนาและตีแรง นับราชันอสูรในโลกใบเล็กด้วย', 'ตำนานดินแดนใจกลาง หัวข้อ ที่ยังปิดอยู่ เดิมบอกว่าสุสานจูเชว่ยังไม่เปิด ตอนนี้แก้ให้ตรงแล้ว สุสานจูเชว่และขั้นหลอมความว่างเปล่าเปิดแล้ว ที่ยังปิดคือลานศิลาเทพผู้หลับใหลและขั้นที่สูงกว่าหลอมความว่างเปล่า'].map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}
 CHK.push(()=>{const o=[];try{const P9=window.__PRM126;((P9&&P9.test&&P9.test.PC)||[]).forEach(c=>{const id=c.id,T=P9.PTR&&P9.PTR[c.t];if(I[id]&&T&&String(IDESC[id]||'').indexOf(T.sn)<0)o.push('รอบ 153: ของร้านหยก '+id+' ไม่มีคำอธิบายของตัวเอง')});/* รอบ 160: ทุกระดับ */const N7=window.__NL77,L=(N7&&N7.loreList)||[];if(N7&&!L.length)o.push('รอบ 153: ไม่พบรายการตำนานดินแดนใจกลาง');const q=L.find(a=>a&&a[0]==='ที่ยังปิดอยู่');if(q&&/สุสานจูเชว่ ลาน/.test(q[1]))o.push('รอบ 153: ตำนานยังบอกว่าสุสานจูเชว่ปิด')}catch(e){o.push('รอบ 153 ตัวตรวจพัง '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_SYS],gd:'r156',h:'ฉายาขึ้นก่อนชื่อตอนฆ่ากันและประลอง ค่ายกลคฤหาสน์ไปได้ทุกวงเวทย์ของทวีปรอบนอก รอบ 154 ถึง 156',b:['ฉายาที่เจ้าใช้อยู่ ตอนนี้ขึ้นก่อนชื่อในข้อความต่อสู้ผู้เล่นด้วย เช่น เจ้าฆ่า ฉายากระบี่ไร้เทียมทาน ตามด้วยชื่อ / เจ้าถูก ฉายา ตามด้วยชื่อ ฆ่า / ชนะหรือพ่ายแพ้ในสนามประลอง และในลานประลองโลกใบเล็ก', 'ทั้งผู้ชนะ ผู้แพ้ และคนในลานประลองที่ได้ยินผลประลอง ได้ยินฉายาเหมือนกัน คนที่ไม่มีฉายาขึ้นแค่ชื่อเหมือนเดิม', 'ค่ายกลเคลื่อนย้ายในคฤหาสน์เซียนนภาเก้าชั้น ไปได้ทุกวงเวทย์ของทวีปรอบนอกโดยไม่เสียหิน ทั้งเมือง หมู่บ้าน สำนัก และแผนที่ล่าอสูร ปลายทางที่ต้องถึงขั้นพลัง เกมบอกไว้ในรายการ', 'ดินแดนใจกลางยังไปได้ด้วยเรือเหาะเท่านั้น จึงไม่อยู่ในค่ายกล', 'ศิลาผนึกสี่ทิศในดินแดนปิดผนึก และผู้อาวุโสฝ่ายในกับฝ่ายนอกของห้าสำนักในดินแดนใจกลาง ใช้งานได้เหมือนเดิม ขั้นพลังเหมือนเดิม จัดระเบียบภายในให้แต่ละคนแยกกันชัดเจน']})}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r156=()=>menu('คู่มือฉายาในการต่อสู้และค่ายกลคฤหาสน์',['ฉายาที่เจ้าใช้อยู่ ตอนนี้ขึ้นก่อนชื่อในข้อความต่อสู้ผู้เล่นด้วย เช่น เจ้าฆ่า ฉายากระบี่ไร้เทียมทาน ตามด้วยชื่อ / เจ้าถูก ฉายา ตามด้วยชื่อ ฆ่า / ชนะหรือพ่ายแพ้ในสนามประลอง และในลานประลองโลกใบเล็ก', 'ทั้งผู้ชนะ ผู้แพ้ และคนในลานประลองที่ได้ยินผลประลอง ได้ยินฉายาเหมือนกัน คนที่ไม่มีฉายาขึ้นแค่ชื่อเหมือนเดิม', 'ค่ายกลเคลื่อนย้ายในคฤหาสน์เซียนนภาเก้าชั้น ไปได้ทุกวงเวทย์ของทวีปรอบนอกโดยไม่เสียหิน ทั้งเมือง หมู่บ้าน สำนัก และแผนที่ล่าอสูร ปลายทางที่ต้องถึงขั้นพลัง เกมบอกไว้ในรายการ', 'ดินแดนใจกลางยังไปได้ด้วยเรือเหาะเท่านั้น จึงไม่อยู่ในค่ายกล', 'ศิลาผนึกสี่ทิศในดินแดนปิดผนึก และผู้อาวุโสฝ่ายในกับฝ่ายนอกของห้าสำนักในดินแดนใจกลาง ใช้งานได้เหมือนเดิม ขั้นพลังเหมือนเดิม จัดระเบียบภายในให้แต่ละคนแยกกันชัดเจน'].map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_FIX],gd:'r157',h:'ตรวจทุกส่วนของเกม ผู้คนทุกคนและของทุกชิ้น แก้ข้อความเก่า รอบ 157',b:['กดใช้วัตถุดิบในกระเป๋า เดิมบอกว่าใช้ได้ในอนาคต ตอนนี้บอกว่าใช้กับช่างหลอม เตาปรุงยา ผู้รับซื้อ หรือขายที่ร้าน', 'นำคำสั่งชุดแรกที่ถูกแทนที่ไปนานแล้วออก (ส่งของ เหาะ สมุดภารกิจ วิชาชีพ) ปุ่มเดิมทำงานเหมือนเดิมทุกปุ่ม', 'ตรวจผู้คนทุกคนในเกม 1,892 คน กดคุยและเลือกทุกรายการในเมนูแรก ตรวจของทุกชิ้นในเกม 1,186 ชิ้น กดใช้ทีละชิ้น ไม่พบข้อความเสียหรือเมนูว่าง']})}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r157=()=>menu('คู่มือการแก้ไขรอบ 157',['กดใช้วัตถุดิบในกระเป๋า เดิมบอกว่าใช้ได้ในอนาคต ตอนนี้บอกว่าใช้กับช่างหลอม เตาปรุงยา ผู้รับซื้อ หรือขายที่ร้าน', 'นำคำสั่งชุดแรกที่ถูกแทนที่ไปนานแล้วออก (ส่งของ เหาะ สมุดภารกิจ วิชาชีพ) ปุ่มเดิมทำงานเหมือนเดิมทุกปุ่ม', 'ตรวจผู้คนทุกคนในเกม 1,892 คน กดคุยและเลือกทุกรายการในเมนูแรก ตรวจของทุกชิ้นในเกม 1,186 ชิ้น กดใช้ทีละชิ้น ไม่พบข้อความเสียหรือเมนูว่าง'].map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_SYS],gd:'r158',h:'กิจกรรมเติมหยกคูณ 2 ถึง 5 เท่า ของใหม่ในร้านหยก 19 อย่าง และอาวุธหนักแรงขึ้น ไกลขึ้น กระแทกรอบตัวกว้างขึ้น รอบ 158',b:['กิจกรรมเติมหยกคูณ: ผู้พัฒนาเปิดกิจกรรมเติมหยกได้ 2 3 4 หรือ 5 เท่า ตั้งเวลาเริ่มและเวลาปิดล่วงหน้าได้ ระหว่างกิจกรรมกรอกรหัสเติมแล้วได้หยกตามตัวคูณทันที', 'ระหว่างกิจกรรม เกมประกาศให้ผู้เล่นทุกคนได้ยินพร้อมกันเป็นระยะตามที่ผู้พัฒนาตั้ง เช่นทุก 10 นาที บอกตัวคูณ เวลาที่เหลือ และเวลาปิด จนกิจกรรมปิด เข้าเกมระหว่างกิจกรรมได้ยินทันที เตือนก่อนเริ่ม 10 นาที และประกาศตอนจบ กด F7 ร้านหยกเซียน บรรทัดแรกบอกสถานะกิจกรรม', 'ตัวคูณกิจกรรมไม่คูณซ้อนกับโบนัสเติมครั้งแรกสองเท่า เกมใช้แบบที่ได้มากกว่า รหัสที่ผู้พัฒนาสร้างระหว่างกิจกรรมได้ตัวคูณนั้นแม้กรอกหลังกิจกรรมจบ ระดับเซียนสะสมนับตามมูลค่ารหัส ทุกขั้นตรวจบนเซิร์ฟเวอร์ ปลอมไม่ได้', 'ร้านหยกเซียนมีของใช้ใหม่ 11 อย่าง ธูปดาวโชคลาภ 1 ชั่วโมง 39 หยก 3 ชั่วโมง 99 หยก ของตกจากอสูรและบอสเพิ่มครึ่งหนึ่ง / ยันต์เทพเหินลม 1 ชั่วโมง 29 หยก 3 ชั่วโมง 69 หยก เดินบนพื้นเร็วขึ้น 30% / ยันต์ซ่อนกลิ่นอาย 1 ชั่วโมง 39 หยก อสูรทั่วไปไม่เข้ามาไล่เอง', 'โอสถพิทักษ์รากฐาน 99 หยก ทัณฑ์สายฟ้าล้มเหลวแล้วแต้มไม่หายและท้าใหม่ได้วันเดียวกัน / ไข่มุกหลบอัสนี 79 หยก สายฟ้าทุกสายของทัณฑ์ครั้งนั้นเบาลง 40% / ผลวิญญาณพันปี 59 หยก ได้แต้มฝึกฝน 15% ของขั้น / ยาถอนพิษร้อยพิษ 19 หยก / โอสถโลหิตอสูร 49 หยก สัตว์อสูรในแหวนได้แต้มตัวละหนึ่งในสี่ของขั้น', 'ห่อของคุ้มค่า 5 แบบ ของครบตามรายการ ไม่มีสุ่ม ถูกกว่าซื้อแยก ห่อเสบียงนักล่าอสูร 249 หยก ห่อข้ามทัณฑ์สวรรค์ 279 หยก ห่อนักเดินทางพันลี้ 219 หยก ห่อช่างหลอมศาสตรา 389 หยก ห่อเลี้ยงสัตว์อสูร 299 หยก', 'ฉายาใหม่ 3 แบบ ผู้ข้ามทัณฑ์สวรรค์ 790 หยก (+4%) เทพยุทธ์ไร้พ่าย 1,290 หยก (+6%) จักรพรรดิอสูรสวรรค์ 1,790 หยก (+8%) เพิ่มโจมตี เลือด และป้องกัน', 'อาวุธหนัก 5 ชนิด ดาบ ขวาน กระบอง ง้าว ค้อน แรงขึ้น ไกลขึ้น และกระแทกรอบตัวกว้างขึ้น พลังโจมตีของตัวอาวุธ ดาบ +25% ขวาน +35% กระบอง +25% ง้าว +30% ค้อน +45% ตีพื้นฐานไกลขึ้น 20 ถึง 40% ทุกครั้งที่ตีโดน แรงกระแทกโดนอสูรรอบตัวพร้อมกันสูงสุด 4 ถึง 8 ตัว รัศมีกว้างขึ้นตามขั้นพลัง ค้อนและง้าวกว้างที่สุด', 'วิชาศาสตราของอาวุธหนักแรงขึ้นด้วย ดาบผ่า ขวานจาม และกระบองสะท้าน ตีได้ไกลขึ้น ง้าวกวาดและค้อนทลายรัศมีกว้างขึ้นทุกขั้นใหญ่ กด L ฟังระยะตีพื้นฐานและรัศมีแรงกระแทกของอาวุธที่ถืออยู่']})}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r158=()=>menu('คู่มือรอบ 158 กิจกรรมเติมหยกคูณ ของใหม่ในร้านหยก และอาวุธหนัก',['ผู้พัฒนา: กด F8 เลือก ระบบเติมเกม กิจกรรมเติมหยกคูณ แล้วเลือก ตั้งกิจกรรมใหม่ เลือกตัวคูณ 2 ถึง 5 เท่า (หรือพิมพ์เอง 2 ถึง 10) เลือกเวลาเริ่ม เดี๋ยวนี้ อีกกี่นาที หรือวันและเวลา เลือกระยะเวลา 1 ชั่วโมงถึง 7 วัน เลือกประกาศทุกกี่นาที ตั้งชื่อหรือไม่ก็ได้ แล้วยืนยัน', 'ผู้พัฒนา: ปิดกิจกรรมก่อนเวลาได้ที่เมนูเดียวกัน เลือก ปิดกิจกรรมทันที ผู้เล่นทุกคนได้ยินว่ากิจกรรมปิดแล้ว', 'ผู้พัฒนา: คนที่โอนช่วงกิจกรรมแต่ได้รหัสหลังกิจกรรมจบ ให้เลือก สร้างรหัสพร้อมโบนัสกิจกรรมย้อนหลัง แล้วเลือกตัวคูณ รหัสที่สร้างระหว่างกิจกรรมเปิดอยู่ฝังโบนัสให้เองทุกรหัส ทั้งของผู้พัฒนาและผู้ดูแล', 'ผู้พัฒนา: ของใหม่ในร้านต้องตั้งราคาบนเซิร์ฟเวอร์ก่อนจึงขายได้ กด F8 ระบบเติมเกม ตั้งราคาร้านบนเซิร์ฟเวอร์ และต้องวางกฎฐานข้อมูลชุดรอบ 158 ก่อนจึงตั้งกิจกรรมได้', 'กิจกรรมเติมหยกคูณ: ผู้พัฒนาเปิดกิจกรรมเติมหยกได้ 2 3 4 หรือ 5 เท่า ตั้งเวลาเริ่มและเวลาปิดล่วงหน้าได้ ระหว่างกิจกรรมกรอกรหัสเติมแล้วได้หยกตามตัวคูณทันที', 'ระหว่างกิจกรรม เกมประกาศให้ผู้เล่นทุกคนได้ยินพร้อมกันเป็นระยะตามที่ผู้พัฒนาตั้ง เช่นทุก 10 นาที บอกตัวคูณ เวลาที่เหลือ และเวลาปิด จนกิจกรรมปิด เข้าเกมระหว่างกิจกรรมได้ยินทันที เตือนก่อนเริ่ม 10 นาที และประกาศตอนจบ กด F7 ร้านหยกเซียน บรรทัดแรกบอกสถานะกิจกรรม', 'ตัวคูณกิจกรรมไม่คูณซ้อนกับโบนัสเติมครั้งแรกสองเท่า เกมใช้แบบที่ได้มากกว่า รหัสที่ผู้พัฒนาสร้างระหว่างกิจกรรมได้ตัวคูณนั้นแม้กรอกหลังกิจกรรมจบ ระดับเซียนสะสมนับตามมูลค่ารหัส ทุกขั้นตรวจบนเซิร์ฟเวอร์ ปลอมไม่ได้', 'ร้านหยกเซียนมีของใช้ใหม่ 11 อย่าง ธูปดาวโชคลาภ 1 ชั่วโมง 39 หยก 3 ชั่วโมง 99 หยก ของตกจากอสูรและบอสเพิ่มครึ่งหนึ่ง / ยันต์เทพเหินลม 1 ชั่วโมง 29 หยก 3 ชั่วโมง 69 หยก เดินบนพื้นเร็วขึ้น 30% / ยันต์ซ่อนกลิ่นอาย 1 ชั่วโมง 39 หยก อสูรทั่วไปไม่เข้ามาไล่เอง', 'โอสถพิทักษ์รากฐาน 99 หยก ทัณฑ์สายฟ้าล้มเหลวแล้วแต้มไม่หายและท้าใหม่ได้วันเดียวกัน / ไข่มุกหลบอัสนี 79 หยก สายฟ้าทุกสายของทัณฑ์ครั้งนั้นเบาลง 40% / ผลวิญญาณพันปี 59 หยก ได้แต้มฝึกฝน 15% ของขั้น / ยาถอนพิษร้อยพิษ 19 หยก / โอสถโลหิตอสูร 49 หยก สัตว์อสูรในแหวนได้แต้มตัวละหนึ่งในสี่ของขั้น', 'ห่อของคุ้มค่า 5 แบบ ของครบตามรายการ ไม่มีสุ่ม ถูกกว่าซื้อแยก ห่อเสบียงนักล่าอสูร 249 หยก ห่อข้ามทัณฑ์สวรรค์ 279 หยก ห่อนักเดินทางพันลี้ 219 หยก ห่อช่างหลอมศาสตรา 389 หยก ห่อเลี้ยงสัตว์อสูร 299 หยก', 'ฉายาใหม่ 3 แบบ ผู้ข้ามทัณฑ์สวรรค์ 790 หยก (+4%) เทพยุทธ์ไร้พ่าย 1,290 หยก (+6%) จักรพรรดิอสูรสวรรค์ 1,790 หยก (+8%) เพิ่มโจมตี เลือด และป้องกัน', 'อาวุธหนัก 5 ชนิด ดาบ ขวาน กระบอง ง้าว ค้อน แรงขึ้น ไกลขึ้น และกระแทกรอบตัวกว้างขึ้น พลังโจมตีของตัวอาวุธ ดาบ +25% ขวาน +35% กระบอง +25% ง้าว +30% ค้อน +45% ตีพื้นฐานไกลขึ้น 20 ถึง 40% ทุกครั้งที่ตีโดน แรงกระแทกโดนอสูรรอบตัวพร้อมกันสูงสุด 4 ถึง 8 ตัว รัศมีกว้างขึ้นตามขั้นพลัง ค้อนและง้าวกว้างที่สุด', 'วิชาศาสตราของอาวุธหนักแรงขึ้นด้วย ดาบผ่า ขวานจาม และกระบองสะท้าน ตีได้ไกลขึ้น ง้าวกวาดและค้อนทลายรัศมีกว้างขึ้นทุกขั้นใหญ่ กด L ฟังระยะตีพื้นฐานและรัศมีแรงกระแทกของอาวุธที่ถืออยู่'].map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}
 if(KEYS['S+F7']&&KEYS['S+F7']!=='adm144')bugLog('แอดมิน','ปุ่ม Shift F7 ชนกับ '+KEYS['S+F7']);else KEYS['S+F7']='adm144';
 /* ---------- ผู้พัฒนา F8: แต่งตั้งและกำหนดสิทธิ์ ---------- */
 const gmW=async(path,val)=>{const M=MPx();if(!M)throw new Error('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');return val==null?M.rt.remove(M.rt.ref(M.rdb,path)):M.rt.set(M.rt.ref(M.rdb,path),val)};
 const gmOne=id=>{if(!gm())return;const a=AD.list[id];if(!a)return say('ไม่พบผู้ดูแลคนนี้แล้ว');const p=a.p||{};
  menu('ผู้ดูแล '+a.n+' กด Enter เพื่อเปิดหรือปิดสิทธิ์',PKS.map(k=>({t:(p[k]===1?'เปิด: ':'ปิด: ')+PN[k],k})).concat([{t:'ปลดออกจากผู้ดูแล',rm:1},{t:'กลับ',bk:1}]),{ent:async x=>{if(x.bk)return gmAdm();
   try{if(x.rm)return conf('ปลด '+a.n+' ออกจากผู้ดูแล',async()=>{try{await gmW('admins/'+id,null);say('ปลด '+a.n+' แล้ว',1)}catch(e){say('ไม่สำเร็จ '+(perm(e)?'ต้องวางกฎชุดผู้ดูแลก่อน':''))}});
    const np=Object.assign({m:0,g:0,c:0,a:0,b:0},p);np[x.k]=np[x.k]===1?0:1;await gmW('admins/'+id+'/p',np);a.p=np;say((np[x.k]?'เปิด':'ปิด')+'สิทธิ์ '+PN[x.k]+' ของ '+a.n);gmOne(id)}catch(e){er('ตั้งสิทธิ์',e);say('ไม่สำเร็จ '+(perm(e)?'ต้องวางกฎชุดผู้ดูแลก่อน':''))}}})};
 const gmAdd=()=>pickPlayer('เลือกผู้เล่นที่จะแต่งตั้งเป็นผู้ดูแล',p=>{if(AD.list[p.id])return gmOne(p.id);if(p.id===GMU)return say('บัญชีนี้เป็นผู้พัฒนาอยู่แล้ว');
  conf('แต่งตั้ง '+p.n+' เป็นผู้ดูแลเกม แล้วเลือกสิทธิ์ต่อ',async()=>{try{const M=MPx();await gmW('admins/'+p.id,{n:nm24(p.n),p:{m:1,g:0,c:0,a:0,b:0},t:M.rt.serverTimestamp()});AD.list[p.id]={n:p.n,p:{m:1,g:0,c:0,a:0,b:0}};say('แต่งตั้ง '+p.n+' แล้ว เปิดสิทธิ์รับข้อความผู้เล่นให้แล้ว สิทธิ์อื่นเลือกเปิดเอง');gmOne(p.id)}catch(e){er('แต่งตั้ง',e);say('ไม่สำเร็จ '+(perm(e)?'ต้องวางกฎชุดผู้ดูแลก่อน':''))}})});
 const gmAdm=()=>{if(!gm())return say('เฉพาะผู้พัฒนา');const ids=Object.keys(AD.list||{});
  menu('ผู้ดูแลเกม '+ids.length+' คน',[{t:'แต่งตั้งผู้ดูแลใหม่ จากคนที่ออนไลน์',add:1}].concat(ids.map(id=>{const a=AD.list[id]||{},p=a.p||{};return{t:(a.n||id)+' สิทธิ์: '+(PKS.filter(k=>p[k]===1).map(k=>PN[k]).join(' / ')||'ไม่มี'),id}}),[{t:'บันทึกการทำงานของผู้ดูแลทุกคน',log:1}]),{ent:x=>{if(x.add)return gmAdd();if(x.log)return gmLog();gmOne(x.id)}})};
 const gmLog=async()=>{if(!gm())return;const M=MPx();if(!M)return say('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');try{const v=(await M.rt.get(M.rt.ref(M.rdb,'adminlog'))).val()||{};const L=[];Object.keys(v).forEach(u=>{const q=v[u]||{};Object.keys(q).forEach(k=>{const x=q[k];if(x&&x.t)L.push({x,who:(AD.list[u]&&AD.list[u].n)||u.slice(0,6)})})});L.sort((a,b)=>b.x.t-a.x.t);
   if(!L.length)return say('ยังไม่มีบันทึก');menu('บันทึกผู้ดูแล '+L.length+' รายการ ใหม่สุดก่อน',L.slice(0,200).map(r=>({t:logLine(r.x,r.who)})),{ent:y=>say(y.t,1)})}catch(e){er('บันทึกทั้งหมด',e);say(perm(e)?'ต้องวางกฎชุดผู้ดูแลก่อน':'โหลดไม่ได้')}};
 GMREG.push({t:'แต่งตั้งผู้ดูแลเกม กำหนดสิทธิ์ทีละคน และดูบันทึกการทำงาน',a:'adm144',f:()=>{mode='play';mn=null;gmAdm()}});
 CHK.push(()=>{const o=[];try{if(KEYS['S+F7']!=='adm144')o.push('ผู้ดูแล: ปุ่ม Shift F7 หาย');if(typeof A.adm144!=='function')o.push('ผู้ดูแล: เมนูหาย');if(AD.err>5)o.push('ผู้ดูแล: ผิดพลาด '+AD.err+' '+AD.last);if(AD.me&&AD.me.p&&Object.keys(AD.me.p).some(k=>!PN[k]))o.push('ผู้ดูแล: สิทธิ์ไม่รู้จัก')}catch(e){o.push('ผู้ดูแล ตัวตรวจพัง')}return o});
 AD.test={has,pickPlayer,giftMenu,codeMenu,annMenu,gmAdm,dTxt,logLine,hashOf};
})()}catch(e){console.error('R144',e);try{bugLog('รอบ 144 ผู้ดูแล','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002120]

//#region [game 002380] รอบ 193 (29 พ.ย. 2569 ผู้บงการสั่ง "ทำให้มันเปลี่ยนรหัสได้ เพราะว่าตอนนี้มีแต่คนรหัส…
/* ===== รอบ 193 (29 พ.ย. 2569 ผู้บงการสั่ง "ทำให้มันเปลี่ยนรหัสได้ เพราะว่าตอนนี้มีแต่คนรหัสตัวเองลืม" และ "ทำให้ซื้อเหมือนบัตรเปลี่ยนชื่อก็ได้"): เปลี่ยนรหัสผ่าน และลืมรหัสผ่าน
   เลือกแบบฟรี ไม่ทำเป็นของที่ต้องซื้อ: 1) คนที่ลืมรหัสเข้าเกมไม่ได้ จึงซื้อของในเกมไม่ได้ ต้องกู้จากหน้าเข้าสู่ระบบ 2) คนที่ยังเข้าเกมได้ ถ้าต้องซื้อ ก็ออกจากระบบแล้วกดลืมรหัสผ่านได้ฟรีอยู่ดี 3) บัญชีที่มีคนอื่นรู้รหัสต้องเปลี่ยนได้ทันที
   หน้าเข้าสู่ระบบ: ปุ่ม ลืมรหัสผ่าน (l_fgt ในตัวเข้าระบบ) ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลในช่องอีเมล
   ในเกม: ปุ่ม Shift ขีดกลาง (KEYS S+Minus) เมนูบัญชีและรหัสผ่าน A.acct193 = เปลี่ยนรหัส 3 ขั้น (รหัสตอนนี้ รหัสใหม่ รหัสใหม่อีกครั้ง) / ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลของบัญชี / วิธีกู้บัญชี
   ช่องพิมพ์ #in เป็นช่องรหัสผ่านเฉพาะตอนถามรหัส: ask ตัวเลือก pw ('cur' หรือ 'new') ตั้ง type=password / raw ส่งค่าตามที่พิมพ์ไม่ตัดช่องว่าง / endAsk คืนเป็นช่องข้อความและล้างค่าทุกครั้ง (แก้ที่ต้นฉบับ ask endAsk ตัวรับปุ่มช่องพิมพ์ ปุ่มยืนยันบนโทรศัพท์)
   ไม่พูดรหัส ไม่เก็บรหัสในเซฟหรือบันทึก เรื่องบัญชีเป็นเรื่องส่วนตัว คนรอบตัวไม่ได้ยิน (แบบเดียวกับเสียงออกจากระบบ) เสียง: เปลี่ยนรหัสสำเร็จ = กลอนโลหะลงช่อง (slotset) ส่งอีเมลสำเร็จ = ม้วนคัมภีร์ (scroll)
   ไม่มีตัวแปรใหม่ใน S เซฟเก่าใช้ได้ตามเดิม ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ===== */
try{(()=>{
 const PG=window.__PWG193={busy:0,bt:0,n:0,ok:0,fail:0,mail:0,late:0,err:0,last:''};
 const CODE='S+Minus',ACT='acct193';
 const api=()=>{const a=window.__PW193;return a&&typeof a.chg==='function'&&typeof a.mail==='function'?a:null};
 const who=()=>{try{const a=window.__PW193,m=a&&typeof a.who==='function'?a.who():'';return String(m||window.__EMAIL||'').trim()}catch(e){return String(window.__EMAIL||'').trim()}};
 const L=['เปลี่ยนรหัสผ่านได้แล้ว ฟรี ไม่ต้องซื้ออะไร ในเกมกด Shift ขีดกลาง เปิดเมนูบัญชีและรหัสผ่าน บนโทรศัพท์อยู่ในหมวด เสียง คู่มือ และระบบ หรือกดปุ่ม รหัสผ่าน ในแผงปุ่มสัมผัส',
  'เปลี่ยนรหัสผ่าน: พิมพ์รหัสที่ใช้อยู่ตอนนี้ แล้วตั้งรหัสใหม่อย่างน้อย 6 ตัว แล้วพิมพ์รหัสใหม่อีกครั้งให้ตรงกัน กด Enter ทีละขั้น กด Escape ยกเลิกได้ทุกขั้น',
  'ตอนถามรหัส ช่องพิมพ์เป็นช่องรหัสผ่าน ตัวอ่านหน้าจออ่านเป็นดอกจันหรือจุด เกมไม่พูดรหัสออกเสียง ไม่เก็บรหัสไว้ในเซฟ และคนรอบตัวไม่ได้ยินอะไรเลย',
  'จำรหัสตอนนี้ไม่ได้ แต่ยังอยู่ในเกม: เลือก ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมล ตั้งรหัสใหม่จากลิงก์ในอีเมล แล้วกด F10 ออกจากระบบ และเข้าสู่ระบบด้วยรหัสใหม่',
  'ลืมรหัสผ่านจนเข้าเกมไม่ได้: ที่หน้าเข้าสู่ระบบ ใส่อีเมลที่ใช้สมัครในช่องอีเมล แล้วกดปุ่ม ลืมรหัสผ่าน ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมล',
  'อีเมลตั้งรหัสใหม่มาจาก noreply@wongtragoon-6123.firebaseapp.com ถ้าไม่เจอให้ดูในจดหมายขยะ กดลิงก์ในอีเมลฉบับล่าสุด (ใช้ได้ 1 ชั่วโมง ใช้ได้ครั้งเดียว) ตั้งรหัสใหม่อย่างน้อย 6 ตัว แล้วเข้าเกมด้วยรหัสใหม่ ห้ามส่งลิงก์นั้นให้ใคร',
  'ส่งอีเมลซ้ำได้หลังรอ 60 วินาที เครื่องเดียวส่งได้ไม่เกิน 5 ครั้งใน 10 นาที กันคนแกล้งส่งอีเมลรบกวนผู้อื่น',
  'เปลี่ยนรหัสแล้ว ตัวละครและของทุกอย่างอยู่ครบ เครื่องที่เปลี่ยนรหัสเล่นต่อได้เลย ส่วนเครื่องอื่นที่เคยจำการเข้าสู่ระบบไว้ต้องเข้าสู่ระบบใหม่ด้วยรหัสใหม่',
  'ลิงก์ตั้งรหัสใหม่ส่งไปที่อีเมลที่ใช้สมัครเท่านั้น ถ้าจำไม่ได้ว่าสมัครด้วยอีเมลไหน แจ้งผู้พัฒนาพร้อมชื่อตัวละคร'];
 const nwErr=(nw,cur)=>{if(nw.length<6)return 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว';if(nw.length>100)return 'รหัสผ่านใหม่ยาวเกินไป ไม่เกิน 100 ตัว';if(nw!==nw.trim())return 'รหัสผ่านใหม่ขึ้นต้นหรือลงท้ายด้วยช่องว่าง ตอนเข้าสู่ระบบจะพิมพ์ให้ตรงยาก';if(nw===cur)return 'รหัสใหม่เหมือนรหัสเดิม';return ''};
 const free=()=>{PG.busy=0;PG.bt=0};
 const run=async(cur,nw)=>{const a=api();if(!a)return say('ระบบเปลี่ยนรหัสผ่านยังไม่พร้อม ลองใหม่อีกครั้ง หรือรีเฟรชหน้า',1);
  if(PG.busy)return say('กำลังทำรายการบัญชีอยู่ รอสักครู่',1);
  PG.busy=1;PG.bt=Date.now();PG.n++;say('กำลังเปลี่ยนรหัสผ่าน รอสักครู่',1);
  let er='';try{er=await a.chg(cur,nw,late=>{try{if(late===''){PG.ok++;try{sfx('slotset')}catch(x){}say('เปลี่ยนรหัสผ่านสำเร็จแล้ว เซิร์ฟเวอร์ตอบช้าไปหน่อย ครั้งหน้าเข้าสู่ระบบด้วยรหัสใหม่',1)}else{PG.fail++;say(String(late||'เปลี่ยนรหัสผ่านไม่สำเร็จ ลองใหม่อีกครั้ง'),1)}}catch(x){PG.err++}})}catch(e){er='เปลี่ยนรหัสผ่านไม่สำเร็จ ลองใหม่อีกครั้ง'}
  free();
  if(typeof er!=='string')er='เปลี่ยนรหัสผ่านไม่สำเร็จ ลองใหม่อีกครั้ง';
  if(er){if(/^เซิร์ฟเวอร์ตอบช้า ยังไม่รู้/.test(er))PG.late++;else PG.fail++;PG.last=er.slice(0,60);return say(er,1)}
  PG.ok++;try{sfx('slotset')}catch(e){}
  say('เปลี่ยนรหัสผ่านสำเร็จ ครั้งหน้าเข้าสู่ระบบด้วยรหัสใหม่ ตัวละครและของอยู่ครบ เครื่องอื่นที่เคยจำการเข้าสู่ระบบไว้ต้องเข้าสู่ระบบใหม่ด้วยรหัสใหม่',1)};
 const chgFlow=()=>{if(!api())return say('ระบบเปลี่ยนรหัสผ่านยังไม่พร้อม ลองใหม่อีกครั้ง หรือรีเฟรชหน้า',1);
  if(PG.busy)return say('กำลังทำรายการบัญชีอยู่ รอสักครู่',1);
  ask('เปลี่ยนรหัสผ่าน ขั้นที่ 1 จาก 3 พิมพ์รหัสผ่านที่ใช้อยู่ตอนนี้ แล้วกด Enter กด Escape ยกเลิก ถ้าจำไม่ได้ ให้ยกเลิกแล้วเลือก ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมล',cur=>{
   if(typeof cur!=='string'||!cur)return say('ยกเลิก ไม่ได้เปลี่ยนรหัสผ่าน',1);
   const step2=pre=>ask((pre?pre+' ':'')+'ขั้นที่ 2 จาก 3 ตั้งรหัสผ่านใหม่ อย่างน้อย 6 ตัว แล้วกด Enter',nw=>{
    if(typeof nw!=='string'||!nw)return say('ยกเลิก ไม่ได้เปลี่ยนรหัสผ่าน',1);
    const er=nwErr(nw,cur);if(er)return step2(er+' ตั้งใหม่อีกครั้ง');
    ask('ขั้นที่ 3 จาก 3 พิมพ์รหัสผ่านใหม่อีกครั้งให้ตรงกัน แล้วกด Enter',nw2=>{
     if(typeof nw2!=='string'||!nw2)return say('ยกเลิก ไม่ได้เปลี่ยนรหัสผ่าน',1);
     if(nw2!==nw)return step2('รหัสใหม่สองครั้งไม่ตรงกัน');
     run(cur,nw)},{pw:'new',raw:1,ok:'ยืนยันรหัสใหม่'})},{pw:'new',raw:1,ok:'ถัดไป'});
   step2('')},{pw:'cur',raw:1,ok:'ถัดไป'})};
 const mailFlow=()=>{const a=api();if(!a)return say('ระบบส่งอีเมลตั้งรหัสใหม่ยังไม่พร้อม ลองใหม่อีกครั้ง หรือรีเฟรชหน้า',1);
  const em=who();if(!em)return say('ไม่รู้อีเมลของบัญชีนี้ กด F10 ออกจากระบบ แล้วใช้ปุ่ม ลืมรหัสผ่าน ที่หน้าเข้าสู่ระบบ',1);
  if(PG.busy)return say('กำลังทำรายการบัญชีอยู่ รอสักครู่',1);
  conf('ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมล '+em+' ใช่ไหม',async()=>{
   if(PG.busy)return say('กำลังทำรายการบัญชีอยู่ รอสักครู่',1);
   PG.busy=1;PG.bt=Date.now();say('กำลังส่งคำขอ รอสักครู่',1);
   let r=null;try{r=await a.mail('')}catch(e){r=null}
   free();
   if(!r||typeof r.msg!=='string'){PG.err++;return say('ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง',1)}
   if(!r.ok){PG.last=r.msg.slice(0,60);return say(r.msg,1)}
   PG.mail++;try{sfx('scroll')}catch(e){}
   say('ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ '+(r.em||em)+' แล้ว อีเมลมาจาก noreply@wongtragoon-6123.firebaseapp.com ภายในไม่กี่นาที ถ้าไม่เจอให้ดูในจดหมายขยะ ตั้งรหัสใหม่จากลิงก์ในอีเมลฉบับล่าสุดภายใน 1 ชั่วโมงแล้ว กด F10 ออกจากระบบ แล้วเข้าสู่ระบบด้วยรหัสใหม่',1)})};
 const howMenu=()=>menu('วิธีกู้บัญชีเมื่อลืมรหัสผ่าน และข้อควรรู้',L.map(t=>({t})).concat([{t:'กลับเมนูบัญชีและรหัสผ่าน',back:1}]),{ent:x=>{if(x&&x.back){mode='play';mn=null;return A.acct193()}if(x)say(x.t,1)}});
 A.acct193=function(){try{if(mode==='input'||mode==='confirm')return;
   const em=who();
   menu('บัญชีและรหัสผ่าน อีเมลของบัญชีนี้ '+(em||'ไม่ทราบ'),[
    {t:'เปลี่ยนรหัสผ่าน ใส่รหัสที่ใช้อยู่ตอนนี้ แล้วตั้งรหัสใหม่ ฟรี',k:'chg'},
    {t:'จำรหัสตอนนี้ไม่ได้ ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมล '+(em||'ของบัญชี'),k:'mail'},
    {t:'วิธีกู้บัญชีเมื่อลืมรหัสผ่าน และข้อควรรู้',k:'how'}],
    {ent:x=>{mode='play';mn=null;if(!x)return;if(x.k==='chg')return chgFlow();if(x.k==='mail')return mailFlow();return howMenu()}})
  }catch(e){PG.err++;try{bugLog('รอบ 193','เปิดเมนูบัญชีไม่สำเร็จ '+(e&&e.message))}catch(x){}try{mode='play';mn=null}catch(x){}say('เปิดเมนูบัญชีไม่สำเร็จ ลองใหม่อีกครั้ง',1)}};
 /* ผูกปุ่ม: คีย์บอร์ด เมนูโทรศัพท์ (หมวด เสียง คู่มือ และระบบ ใส่ไว้ที่ต้นฉบับ MOBG แล้ว) แผงปุ่มสัมผัส */
 if(KEYS[CODE]&&KEYS[CODE]!==ACT)bugLog('รอบ 193','ปุ่ม Shift ขีดกลาง ชนกับ '+KEYS[CODE]);else KEYS[CODE]=ACT;
 const MI=['บัญชีและเปลี่ยนรหัสผ่าน ลืมรหัสส่งลิงก์ทางอีเมล (Shift ขีดกลาง)',CODE];
 if(!MAIN.some(m=>m&&m[1]===CODE))MAIN.push(MI);
 const addPad=()=>{const P=$('pad');if(!P||P.querySelector('[data-code="'+CODE+'"]'))return 0;const b=document.createElement('button');b.tabIndex=-1;b.dataset.code=CODE;b.onmousedown=e=>e.preventDefault();b.textContent='รหัสผ่าน';b.setAttribute('aria-label','ปุ่ม บัญชีและเปลี่ยนรหัสผ่าน ลืมรหัสส่งลิงก์ทางอีเมล Shift ขีดกลาง');b.onclick=()=>{if(mode==='input')return;handle({code:'Minus',shiftKey:true});render()};P.appendChild(b);return 1};
 addPad();try{renderMob()}catch(e){}
 /* ข่าว คู่มือ */
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r193=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r193=()=>{try{menu('คู่มือรอบ 193 เปลี่ยนรหัสผ่าน และลืมรหัสผ่าน',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-29',c:[C_SYS],gd:'r193',h:'เปลี่ยนรหัสผ่านได้แล้ว และลืมรหัสผ่านกู้ได้ทางอีเมล ฟรี รอบ 193',b:L.slice()})}catch(e){}
 const TT='เปลี่ยนรหัสผ่าน และลืมรหัสผ่าน รอบ 193';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 /* ตัวตรวจ */
 const chk=()=>{const o=[];try{
   if(KEYS[CODE]!==ACT)o.push('บัญชี: ปุ่ม Shift ขีดกลาง ไม่ได้ผูกกับเมนูบัญชีและรหัสผ่าน');
   if(typeof A[ACT]!=='function')o.push('บัญชี: ไม่มีคำสั่งเมนูบัญชีและรหัสผ่าน');
   if(!MAIN.some(m=>m&&m[1]===CODE))o.push('บัญชี: เมนูโทรศัพท์ไม่มีปุ่มบัญชีและรหัสผ่าน');
   else{const g=MOBG.find(x=>x&&x[0]==='set');if(!g||!Array.isArray(g[2])||!g[2].includes(CODE))o.push('บัญชี: ปุ่มบัญชีและรหัสผ่านไม่อยู่ในหมวด เสียง คู่มือ และระบบ ของเมนูโทรศัพท์')}
   const P=$('pad');if(P&&!P.querySelector('[data-code="'+CODE+'"]'))o.push('บัญชี: แผงปุ่มสัมผัสไม่มีปุ่มรหัสผ่าน');
   if(!document.getElementById('l_fgt'))o.push('บัญชี: หน้าเข้าสู่ระบบไม่มีปุ่มลืมรหัสผ่าน');
   const a=window.__PW193;if(!a||typeof a.chg!=='function'||typeof a.mail!=='function'||typeof a.who!=='function'||typeof a.st!=='function')o.push('บัญชี: ตัวเข้าระบบไม่มีระบบเปลี่ยนรหัสผ่าน');
   else{const s=a.st()||{},n=Date.now();if(s.busy&&!(n-s.bt<60000))o.push('บัญชี: ตัวเข้าระบบค้างสถานะกำลังเปลี่ยนรหัสผ่าน');if(s.mailBusy&&!(n-s.mbt<60000))o.push('บัญชี: ตัวเข้าระบบค้างสถานะกำลังส่งอีเมล')}
   const i=$('in');if(i){if(mode!=='input'&&i.type!=='text')o.push('บัญชี: ช่องพิมพ์ค้างเป็นช่องรหัสผ่านทั้งที่ไม่ได้ถามรหัส');else if(mode==='input'&&i.type==='password'&&!(askO&&askO.pw))o.push('บัญชี: ช่องพิมพ์เป็นช่องรหัสผ่านทั้งที่ไม่ได้ถามรหัส')}
   if(PG.busy&&!(Date.now()-PG.bt<60000))o.push('บัญชี: เมนูบัญชีค้างสถานะกำลังทำรายการ');
   if(PG.err>10)o.push('บัญชี: เมนูบัญชีผิดพลาดหลายครั้ง '+PG.err);
   const n=NEWS.find(x=>x&&x.gd==='r193'),p=NEWS.find(x=>x&&x.gd==='r192');if(!n)o.push('รอบ 193: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 193: ข่าวรอบ 193 ไม่ได้อยู่หลังข่าวรอบ 192');
   if(!window.__GOPEN||typeof window.__GOPEN.r193!=='function')o.push('รอบ 193: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 193 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 193 ตัวตรวจพัง '+e.message]}});
 /* ตัวซ่อม: ผูกปุ่มคืน ใส่ปุ่มในเมนูโทรศัพท์และแผงปุ่มคืน คืนช่องพิมพ์เป็นช่องข้อความและล้างค่าที่ค้าง ปลดสถานะค้าง ใส่คู่มือคืน */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
   if(!KEYS[CODE]){KEYS[CODE]=ACT;fx.push(['acct193k','ผูกปุ่ม Shift ขีดกลาง กับเมนูบัญชีและรหัสผ่านคืน'])}
   if(!MAIN.some(m=>m&&m[1]===CODE)){MAIN.push(MI);try{renderMob()}catch(e){}fx.push(['acct193m','ใส่ปุ่มบัญชีและรหัสผ่านในเมนูโทรศัพท์คืน'])}
   {const g=MOBG.find(x=>x&&x[0]==='set');if(g&&Array.isArray(g[2])&&!g[2].includes(CODE)){g[2].push(CODE);try{renderMob()}catch(e){}fx.push(['acct193g','จัดปุ่มบัญชีและรหัสผ่านเข้าหมวด เสียง คู่มือ และระบบ คืน'])}}
   if(addPad())fx.push(['acct193p','ใส่ปุ่มรหัสผ่านในแผงปุ่มสัมผัสคืน']);
   const i=$('in');if(i&&mode!=='input'&&i.type!=='text'){i.value='';i.type='text';i.removeAttribute('autocomplete');fx.push(['acct193i','คืนช่องพิมพ์เป็นช่องข้อความและล้างค่าที่ค้าง'])}
   if(PG.busy&&!(Date.now()-PG.bt<60000)){free();fx.push(['acct193b','ปลดสถานะกำลังทำรายการบัญชีที่ค้าง'])}
   const a=window.__PW193;if(a&&typeof a.unstick==='function'&&a.unstick())fx.push(['acct193u','ปลดสถานะค้างของตัวเปลี่ยนรหัสผ่าน']);
   if(PG.err>10)PG.err=0;
   if(put())fx.push(['gd193','ใส่เรื่องรอบ 193 ในคู่มือละเอียดคืน'])}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));
  try{if(!/askO\.pw/.test(String(ask)))is.push('บัญชี: ask ไม่รู้จักช่องรหัสผ่าน');if(!/type/.test(String(endAsk)))is.push('บัญชี: endAsk ไม่คืนช่องพิมพ์เป็นช่องข้อความ')}catch(e){is.push('รอบ 193 ตัวตรวจลึกพัง '+e.message)}});
 window.__ACCT193={PG,chk,L,CODE};
})()}catch(e){console.error('R193',e);try{bugLog('รอบ 193','ระบบบัญชีและรหัสผ่านไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002380]

//#region [game 002390] รอบ 194 (30 พ.ย. 2569 ผู้บงการแจ้ง "ทำรีเซ็ตรหัสผ่านไม่ได้ เพราะเว็บที่ส่งไปไม่ได้เช…
/* ===== รอบ 194 (30 พ.ย. 2569 ผู้บงการแจ้ง "ทำรีเซ็ตรหัสผ่านไม่ได้ เพราะเว็บที่ส่งไปไม่ได้เชื่อมกับเซิร์ฟเวอร์ และเสียงเครื่องเรือก็หาย ห้ามมีบั๊ก")
   1) ลิงก์ตั้งรหัสผ่านใหม่ในอีเมล: หน้าเกมรับลิงก์เอง (ตัวเข้าระบบ window.__PRS194 หน้า #pwrs) ตั้งรหัสเสร็จเข้าเกมให้ทันที ไม่ต้องไปหน้าของ Firebase
   2) เสียงเครื่องเรือในห้องโดยสารของสมาคมเรือ (sgcab0 ถึง sgcab3) กลับมา: ลูปบรรยากาศประจำสถานที่ของรอบ 189 ทับเสียงเครื่องเรือ แก้ที่ต้นฉบับ bedOfZ ให้เสียงเครื่องเรือชนะ และแก้ตัวตรวจสมาคมเรือให้ตรวจเสียงที่เล่นจริง
   บล็อกนี้: ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U ไม่มีตัวแปรใหม่ใน S เซฟเก่าใช้ได้ตามเดิม ไม่มีปุ่มใหม่ในเกม ===== */
try{(()=>{
  const R=window.__R194={cabZ:'',cabT:0,cabBad:0,want:0};
  const ENG=i=>'r_engt'+(i+1)+'_1';
  const L=['ลืมรหัสผ่าน: กดปุ่ม ลืมรหัสผ่าน ที่หน้าเข้าสู่ระบบ แล้วเปิดลิงก์ในอีเมลฉบับล่าสุด ลิงก์ใช้ได้ 1 ชั่วโมงหลังส่ง และใช้ได้ครั้งเดียว',
   'หน้าเกมรับลิงก์ในอีเมลเองได้แล้ว เปิดลิงก์แล้วเจอหัวข้อ ตั้งรหัสผ่านใหม่ มรรคาเซียนออนไลน์ ช่องแรกพิมพ์รหัสผ่านใหม่อย่างน้อย 6 ตัว กด Enter ช่องที่สองพิมพ์ซ้ำให้ตรงกัน กด Enter ตั้งเสร็จแล้วเกมเข้าสู่ระบบด้วยรหัสใหม่และพาเข้าเกมให้ทันที',
   'ถ้าลิงก์ในอีเมลพาไปหน้าของ Firebase ที่ขึ้นหัวข้อ รีเซ็ตรหัสผ่าน ก็ใช้ได้เหมือนกัน พิมพ์รหัสใหม่ในช่อง รหัสผ่านใหม่ แล้วกดปุ่ม บันทึก จากนั้นกลับมาเข้าสู่ระบบด้วยรหัสใหม่',
   'หน้าตั้งรหัสผ่านใหม่มีช่องติ๊ก แสดงรหัสผ่านที่พิมพ์เป็นตัวอักษร ให้ตัวอ่านหน้าจออ่านทวนได้ ทุกผลบอกด้วยข้อความแจ้งเตือนที่ตัวอ่านหน้าจออ่านเอง',
   'ลิงก์หมดอายุหรือถูกใช้ไปแล้ว หน้าตั้งรหัสจะบอก และมีปุ่ม ขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง เน็ตหลุดระหว่างทางมีปุ่ม ลองอีกครั้ง รีเฟรชหน้าแล้วยังทำต่อได้ภายใน 1 ชั่วโมง',
   'แก้บั๊ก: ในห้องโดยสารเรือเหาะของสมาคมเรือ เสียงเครื่องเรือหายไป ได้ยินเสียงฝนหรือเสียงอื่นแทน ตอนนี้กลับมาเป็นเสียงเครื่องเรือจริงตามชั้นเรือทั้ง 4 ชั้น ตอนจอดเครื่องเดินเบา ตอนแล่นเครื่องดังเต็มที่ ใกล้ถึงลดเครื่อง'];
  const IDS=['pwrs','pr_h','pr_msg','pr_form','pr_mail','pr_p1','pr_desc','pr_p2','pr_desc2','pr_show','pr_ok','pr_retry','pr_new','pr_back'];
  const chk=()=>{const o=[];try{
    const P=window.__PRS194;
    if(!P||typeof P.active!=='function'||typeof P.st!=='function'||typeof P.parse!=='function'||typeof P.unstick!=='function')o.push('ลิงก์ตั้งรหัส: ตัวเข้าระบบไม่มีหน้าตั้งรหัสผ่านใหม่จากลิงก์ในอีเมล');
    else{const s=P.st()||{},n=Date.now();if(window.__GAME_OK&&s.on)o.push('ลิงก์ตั้งรหัส: หน้าตั้งรหัสผ่านใหม่ยังทำงานค้างทั้งที่อยู่ในเกมแล้ว');if(s.busy&&!(n-(+s.bt||0)<90000))o.push('ลิงก์ตั้งรหัส: ค้างสถานะกำลังทำรายการเกิน 90 วินาที');
     const a=P.parse('?mode=resetPassword&oobCode=AbC-1_2x&apiKey=k&lang=th'),b=P.parse('?mode=resetPassword'),c=P.parse(''),d=P.parse('?oobCode=x1');if(!a||a.mode!=='resetPassword'||a.code!=='AbC-1_2x'||b||c||d)o.push('ลิงก์ตั้งรหัส: ตัวอ่านลิงก์ในอีเมลอ่านผิด')}
    IDS.forEach(k=>{if(!document.getElementById(k))o.push('ลิงก์ตั้งรหัส: หน้าตั้งรหัสผ่านใหม่ไม่มี '+k)});
    if(window.__GAME_OK){const w=document.getElementById('pwrs');if(w&&!w.hidden)o.push('ลิงก์ตั้งรหัส: หน้าตั้งรหัสผ่านใหม่ยังแสดงทับเกม');if(['pr_p1','pr_p2'].some(k=>{const i=document.getElementById(k);return i&&i.value}))o.push('ลิงก์ตั้งรหัส: ช่องรหัสผ่านในหน้าตั้งรหัสใหม่มีค่าค้าง');try{if(sessionStorage.getItem('ipo_oob194'))o.push('ลิงก์ตั้งรหัส: รหัสในลิงก์อีเมลค้างอยู่ในที่เก็บของแท็บ')}catch(e){}}
    /* เสียงเครื่องเรือที่เล่นจริงตอนอยู่ในห้องโดยสาร (ตารางและลำดับความสำคัญตรวจในตัวตรวจสมาคมเรือ) */
    const z=zoneAt(S.x,S.y),m=z&&/^sgcab([0-3])$/.exec(z.id);
    if(m){const n=Date.now();if(R.cabZ!==z.id){R.cabZ=z.id;R.cabT=n;R.cabBad=0}else if(n-R.cabT>12000&&ambOn&&!document.hidden&&!S.fl){const AU=window.__AUDIO,LZ=AU&&AU.BED&&AU.BED.L&&AU.BED.L.zone;if(!LZ||LZ.name!==ENG(+m[1])){R.cabBad++;o.push('เสียงเครื่องเรือ: อยู่ในห้องโดยสารแล้วยังไม่ได้ยินเสียงเครื่องเรือ ('+((LZ&&LZ.name)||'เงียบ')+')')}else R.cabBad=0}}
    else{R.cabZ='';R.cabT=0;R.cabBad=0}
    const n2=NEWS.find(x=>x&&x.gd==='r194'),p2=NEWS.find(x=>x&&x.gd==='r193');if(!n2)o.push('รอบ 194: ไม่มีข่าว');else if(p2&&n2.id<=p2.id)o.push('รอบ 194: ข่าวรอบ 194 ไม่ได้อยู่หลังข่าวรอบ 193');
    if(!window.__GOPEN||typeof window.__GOPEN.r194!=='function')o.push('รอบ 194: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 194 ตัวตรวจพัง '+e.message)}return o};
  CHK.push(()=>{try{return chk()}catch(e){return['รอบ 194 ตัวตรวจพัง '+e.message]}});
  /* ข่าว คู่มือ */
  const GL=()=>L.map(t=>({t}));
  try{GUIDE.r194=GL}catch(e){}
  try{(window.__GOPEN=window.__GOPEN||{}).r194=()=>{try{menu('คู่มือรอบ 194 ลิงก์ตั้งรหัสผ่านในอีเมล และเสียงเครื่องเรือ',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
  try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-30',c:[C_SYS],gd:'r194',h:'ลิงก์ตั้งรหัสผ่านในอีเมลเปิดหน้าเกมเอง และเสียงเครื่องเรือในห้องโดยสารกลับมา รอบ 194',b:L.slice()})}catch(e){}
  const TT='ลิงก์ตั้งรหัสผ่านในอีเมล และเสียงเครื่องเรือ รอบ 194';
  const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
  /* ตัวซ่อม: ปิดหน้าตั้งรหัสที่ค้างทับเกม ล้างช่องรหัสและรหัสในลิงก์ คืนเสียงเครื่องเรือให้ห้องโดยสาร ขอถอดรหัสเสียงเครื่องเรือด่วนเมื่ออยู่ในห้องแล้วยังเงียบ ใส่คู่มือคืน */
  (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{
    const P=window.__PRS194;if(P&&typeof P.unstick==='function'){const n=P.unstick();if(n)fx.push(['prs194','ปิดหน้าตั้งรหัสผ่านใหม่ที่ค้าง ล้างช่องรหัสและรหัสในลิงก์ '+n+' อย่าง'])}
    const AU=window.__AUDIO;if(AU&&AU.ZBED)for(let i=0;i<4;i++){const id='sgcab'+i,b=AU.ZBED[id];if(Z.some(q=>q.id===id)&&(!b||!/^r_engt[1-4]_1$/.test(String(b[0])))){AU.ZBED[id]=[ENG(i),.24,3200];fx.push(['eng194'+i,'คืนเสียงเครื่องเรือให้ห้องโดยสาร '+id])}}
    if(R.cabBad&&R.cabZ&&AU&&typeof AU.knWant==='function'){const i=+R.cabZ.slice(5);AU.knWant(ENG(i),1);R.want++;fx.push(['eng194w','ขอถอดรหัสเสียงเครื่องเรือห้องโดยสารด่วน'])}
    if(put())fx.push(['gd194','ใส่เรื่องรอบ 194 ในคู่มือละเอียดคืน'])}catch(e){}});
  (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));
   try{const BZ=HOOK.bedOfZ,KN=window.__AUDIO&&window.__AUDIO.KN;if(typeof BZ!=='function')is.push('เสียงเครื่องเรือ: ไม่มี bedOfZ');
    else for(let i=0;i<4;i++){const z=Z.find(q=>q.id==='sgcab'+i);if(!z){is.push('เสียงเครื่องเรือ: ไม่พบห้องโดยสาร sgcab'+i);continue}const p=BZ(z);if(!p||p[0]!==ENG(i))is.push('เสียงเครื่องเรือ: ห้องโดยสาร sgcab'+i+' เล่น '+((p&&p[0])||'ไม่มีเสียง')+' แทนเสียงเครื่องเรือ')}
    if(KN)for(let i=0;i<4;i++)if(!KN.url[ENG(i)])is.push('เสียงเครื่องเรือ: ไม่พบไฟล์เสียง '+ENG(i))}catch(e){is.push('รอบ 194 ตัวตรวจลึกพัง '+e.message)}});
  window.__ACCT194={chk,L,R};
})()}catch(e){console.error('R194',e);try{bugLog('รอบ 194','ลิงก์ในอีเมลและเสียงเครื่องเรือไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002390]

//#region [loader 000010 raw] หัวห่อของตัวเริ่มเกม (เปิดฟังก์ชัน async) ห้ามแก้

(async()=>{
//#endregion [loader 000010]

//#region [loader 000020] E,AK
const E=id=>document.getElementById(id),AK='ipo_acc';
const PV9=Object.create(null);/*ipo-pv9*/ /* รอบ 237 (18 ธ.ค. 2569 ผู้บงการสั่งปิดฟังก์ชันที่เปิดไว้บนหน้าต่างเบราว์เซอร์): ช่องส่วนตัวของเกม ตัวประกอบร่าง build.js เปลี่ยนทุกจุดที่เขียนว่า window.__ชื่อ ให้มาเก็บในกล่องนี้แทน คนพิมพ์คำสั่งในคอนโซลจึงมองไม่เห็นและเรียกไม่ได้ ห้ามวางกล่องนี้บน window */

//#endregion [loader 000020]

//#region [loader 000040] ตั้งค่าเซิร์ฟเวอร์ออนไลน์ (Firebase) : วางค่า firebaseConfig แทน null ด้านล่าง ถ้าเป… | lastErr fatal addEventListener() FIREBASE_CONFIG CLOUD,F

/* ===== ตั้งค่าเซิร์ฟเวอร์ออนไลน์ (Firebase) : วางค่า firebaseConfig แทน null ด้านล่าง ถ้าเป็น null เกมจะทำงานแบบเก็บในเครื่องเหมือนเดิม ===== */
let lastErr='';
const fatal=t=>{let b=document.getElementById('fatal');if(!b){b=document.createElement('div');b.id='fatal';b.setAttribute('role','alert');b.style.cssText='border:2px solid #c00;padding:10px;margin:8px;font-size:16px';document.body.insertBefore(b,document.body.firstChild)}b.textContent=t+(lastErr?' ('+lastErr+')':'')+' ลองรีเฟรชหน้า ถ้ายังไม่หายให้แจ้งผู้พัฒนาพร้อมข้อความในวงเล็บ'};
addEventListener('error',ev=>{lastErr=(ev&&ev.message)||'';if(!window.__GAME_OK&&!E('app').hidden)fatal('เกมเริ่มไม่สำเร็จ')});
/* วางค่า firebaseConfig จาก Firebase Console (Project settings > Your apps > Web) แทน null เช่น {apiKey:"...",authDomain:"xxx.firebaseapp.com",projectId:"xxx",appId:"..."} ค่าชุดนี้ไม่ใช่ความลับ ความปลอดภัยอยู่ที่ Firestore Rules */
const FIREBASE_CONFIG={apiKey:"AIzaSyDdLYB2BEWgFMsKumsutlzYez9d1mG8qh8",authDomain:"wongtragoon-6123.firebaseapp.com",projectId:"wongtragoon-6123",storageBucket:"wongtragoon-6123.firebasestorage.app",messagingSenderId:"161509829672",appId:"1:161509829672:web:a445738afb6c2fcef0d91d"};
const CLOUD=!!FIREBASE_CONFIG,FV='10.14.1',FB_BASE='https://www.gstatic.com/firebasejs/'+FV+'/';
let FB=null;
if(CLOUD){try{const a=await import(FB_BASE+'firebase-app.js'),au=await import(FB_BASE+'firebase-auth.js'),fs=await import(FB_BASE+'firebase-firestore.js');const app=a.initializeApp(FIREBASE_CONFIG);FB={auth:au.getAuth(app),db:fs.getFirestore(app),au,fs}}catch(e){FB=null}}
/* รอบ 267 (22 ธ.ค. 2569 17:43 ผู้บงการอนุญาตแก้ไฟล์นี้เฉพาะจุดที่เกมต่อเซิร์ฟเวอร์): ตัวเลือกเซิร์ฟเวอร์ฐานข้อมูล ถ้าตั้งที่อยู่เซิร์ฟเวอร์ไทยไว้ ใช้ตัวเชื่อม thai-db.js (ชื่อคำสั่งชุดเดียวกับ firebase-database.js) ตัดสินครั้งเดียวต่อการเปิดหน้า ทั้งตัวซิงก์เซฟและระบบออนไลน์ใช้ตัวเดียวกันเสมอ ระบบบัญชีและ Firestore อยู่กับ Firebase เสมอ
   ขั้นที่ 3 ส่วนที่ 2ค (23 ธ.ค. 2569 10:27 ผู้บงการสั่งและอนุญาตแก้เฉพาะตัวเลือกนี้ "ทุกคนใช้เซิร์ฟเวอร์ไทย ถ้าเซิร์ฟเวอร์ไทยล่มให้เกมหยุดรอแล้วกลับเข้าเกมเอง ไม่เด้งกลับ Firebase"): ตั้งที่อยู่ไว้ = ทุกเครื่องใช้เซิร์ฟเวอร์ไทย ไม่มีลิงก์ ?th ไม่มีตัวกดสลับ ไม่มีการจดให้ข้าม ไม่มีทางกลับไปใช้ Firebase
   เชื่อมไม่ได้ตอนเปิดเกม = รออยู่ที่หน้าเข้าสู่ระบบ บอกผู้เล่นทันทีและบอกซ้ำทุก 30 วินาที ลองใหม่เองทุก 3 ถึง 6 วินาทีจนเชื่อมได้ แล้วเข้าเกมต่อเอง ระหว่างรอกันการเริ่มเกมซ้อน (กดเข้าสู่ระบบซ้ำได้คำตอบว่ากำลังเข้าสู่ระบบอยู่) ถ้าบัญชีที่เข้าสู่ระบบเปลี่ยนระหว่างรอ โหลดหน้าใหม่ เซิร์ฟเวอร์ล่มกลางเกมใช้กติกาเดิมรอบ 178 และ 182 (ตัดออกที่ 20 วินาที แล้วพากลับเองเมื่อเชื่อมได้)
   ที่อยู่ว่าง = ปิด (มีเฉพาะในชุดทดสอบโหมดเดิม) ตัวตรวจและตัวซ่อมอยู่ที่ src/game/thai-server.js */
const TH267_URL='https://165-101-65-23.sslip.io';/*ipo-th267*/
const TH267={url:/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(TH267_URL)?TH267_URL:'',on:false,m:null,p:null,err:'',tried:0,wait:0,n:0,sayT:0,fb:'https://wongtragoon-6123-default-rtdb.firebaseio.com',base:''};TH267.base=TH267.url||TH267.fb;/* ทางสำรอง REST ของเซฟชี้เซิร์ฟเวอร์ไทยตั้งแต่เปิดหน้า ไม่มีช่วงที่ชี้ Firebase */window.__TH267=TH267;
TH267.want=()=>!!TH267.url;/* ทุกเครื่อง ไม่มีกลุ่มทดลองและไม่มีการข้ามอีกแล้ว */
TH267.db=()=>TH267.p||(TH267.p=(async()=>{const fbm=()=>import(FB_BASE+'firebase-database.js');if(!TH267.url||!FB)return fbm();await null;try{if(typeof FB.auth.authStateReady==='function')await FB.auth.authStateReady()}catch(e){}
 if(!FB.auth.currentUser){TH267.p=null;return fbm()}/* ยังไม่ได้เข้าสู่ระบบ ยังไม่ตัดสิน (ผู้เรียกก่อนเข้าสู่ระบบไม่เก็บโมดูลไว้ใช้) ตัดสินครั้งเดียวหลังเข้าสู่ระบบ */const u0=FB.auth.currentUser.uid;TH267.tried=Date.now();try{localStorage.removeItem('ipo_th267');localStorage.removeItem('ipo_th267_skip')}catch(e){}/* ค่าที่รุ่นทดลองจดไว้ในเครื่อง ไม่ใช้แล้ว ลบทิ้ง */
 for(let m=null;;){/* วนจนเชื่อมเซิร์ฟเวอร์ไทยได้ ไม่มีทางออกไปใช้ Firebase */
  try{if(!m)m=await import(new URL('thai-db.js?v='+(((document.querySelector('meta[name="ipo-build"]')||{}).content)||'267')+(TH267.n?'&r='+TH267.n:''),location.href).href);/* โหลดตัวเชื่อมไม่สำเร็จ รอบถัดไปขอด้วยที่อยู่ใหม่ เบราว์เซอร์บางตัวจำผลโหลดที่ล้มไว้ */
   await m.thaiConnect({url:TH267.url,token:()=>FB.auth.currentUser?FB.auth.currentUser.getIdToken():Promise.reject(new Error('no-user')),timeoutMs:7000});TH267.m=m;TH267.base=TH267.url;TH267.on=true;TH267.err='';if(TH267.wait){TH267.wait=0;try{msg('เชื่อมต่อได้แล้ว กำลังเข้าเกม')}catch(e){}}try{if(typeof FB.au.onIdTokenChanged==='function')FB.au.onIdTokenChanged(FB.auth,()=>{try{m.thaiReauth()}catch(e){}})}catch(e){}return m}
  catch(e){const t=Date.now();TH267.err=String((e&&e.message)||e).slice(0,160);TH267.n++;if(!TH267.wait)TH267.wait=t;
   if(!FB.auth.currentUser||FB.auth.currentUser.uid!==u0){try{location.reload()}catch(x){}await new Promise(()=>{})}/* บัญชีเปลี่ยนระหว่างรอ การเริ่มเกมที่ค้างอยู่เป็นของบัญชีเดิม เริ่มหน้าใหม่ให้สะอาด */
   if(t-TH267.sayT>=30000){const s=Math.round((t-TH267.wait)/1000),k=/import|module|fetch/i.test(TH267.err)?4:/auth|token|no-user|permission/i.test(TH267.err)?3:/หมดเวลา|timeout/i.test(TH267.err)?2:1;try{msg(TH267.sayT?'ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ รอมาแล้ว '+(s<60?s+' วินาที':Math.floor(s/60)+' นาที')+' เกมยังลองใหม่ให้เอง รหัสปัญหา th'+k:'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ เกมกำลังลองใหม่ให้เอง เชื่อมได้แล้วจะเข้าเกมทันที ไม่ต้องกดอะไร')}catch(x){}TH267.sayT=t}
   try{if(window.__STARTING)window.__STARTING=t}catch(x){}/* กันการเริ่มเกมซ้อนตลอดช่วงรอ (ตัวกันเดิมของ start นับ 20 วินาที) */
   await new Promise(r=>setTimeout(r,3000+Math.floor(Math.random()*3000)))}}})().catch(e=>{TH267.p=null;throw e}));
const accs=()=>{try{return JSON.parse(localStorage.getItem(AK)||'{}')}catch(e){return{}}};
const put=a=>{try{localStorage.setItem(AK,JSON.stringify(a));return true}catch(e){return false}};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const DIG=(()=>{try{return crypto.subtle.digest.bind(crypto.subtle)}catch(e){return null}})();/* จับฟังก์ชัน hash ไว้ตั้งแต่โหลด กันถูกแก้ทับภายหลังจาก Console */
const EM_SALT='em-7f3a91c2d8b4',EM_HASH='c49d10a2c7c1271910519640460a07ff55925a8935def30234945399e138c347';/* SHA-256 ของอีเมลแอดมิน (ไม่เก็บอีเมลตรงๆ) */
let pwAuthed=false,curMail='';
const curEmail=()=>{try{if(CLOUD){const u=FB&&FB.auth.currentUser;return(u&&u.email)||''}}catch(e){}return curMail};
let DBGM=false,gmKick=0,busy=false;/* DBGM = ชั้นที่ 3 อ่านจาก Firestore users/{uid}.isGM ที่ตั้งได้จาก Console เท่านั้น */
const LOCALOK=()=>{try{const m=String(curEmail()).trim().toLowerCase();return !!m&&sha256js(EM_SALT+':'+m)===EM_HASH}catch(e){return false}};
/* สิทธิ์ GM: โหมดออนไลน์ให้เซิร์ฟเวอร์ตัดสิน (บัญชีแอดมิน + ล็อกอินรหัสผ่านใหม่ใน 2 ชั่วโมง + รหัสลับ GM ที่เซิร์ฟเวอร์ตรวจ) */
const GMX={srv:false,
 acct:()=>CLOUD&&!!FB&&LOCALOK(),
 ok:()=>CLOUD&&!!FB&&LOCALOK(),
 hs:(a,b)=>hs(a,b),online:CLOUD,
 why:()=>{try{const m=String(curEmail()).trim().toLowerCase();if(!m||sha256js(EM_SALT+':'+m)!==EM_HASH)return '';if(!CLOUD||!FB)return 'ยังไม่ได้เชื่อม Firebase จึงใช้สิทธิ์ผู้พัฒนาไม่ได้';}catch(e){}return ''},
 refresh:async()=>{try{const u=FB&&FB.auth.currentUser;if(!u)return DBGM=false;const sn=await TO(FB.fs.getDoc(FB.fs.doc(FB.db,'users',u.uid)),6000);DBGM=!!(sn.exists()&&sn.data().isGM===true)}catch(e){}return DBGM},
 kick:()=>{const n=Date.now();if(!CLOUD||!FB||n-gmKick<5000)return;gmKick=n;GMX.refresh()}};
if(CLOUD)setInterval(()=>GMX.kick(),60000);

function sha256js(s){const K=[],H=[];for(let n=2,c=0;c<64;n++){let p=1;for(let i=2;i*i<=n;i++)if(n%i===0){p=0;break}if(p){if(c<8)H.push(Math.floor(Math.pow(n,.5)%1*4294967296));K.push(Math.floor(Math.pow(n,1/3)%1*4294967296));c++}}
const b=new TextEncoder().encode(s),l=b.length,N=((l+9+63)>>6)<<6,m=new Uint8Array(N);m.set(b);m[l]=128;const dv=new DataView(m.buffer);dv.setUint32(N-8,Math.floor(l*8/4294967296));dv.setUint32(N-4,(l*8)>>>0);
const w=new Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));let h=H.slice();
for(let o=0;o<N;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);for(let i=16;i<64;i++){const a1=w[i-15],c1=w[i-2];w[i]=(w[i-16]+(r(a1,7)^r(a1,18)^(a1>>>3))+w[i-7]+(r(c1,17)^r(c1,19)^(c1>>>10)))>>>0}
let a=h[0],b2=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7];for(let i=0;i<64;i++){const t1=(hh+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b2)^(a&c)^(b2&c)))>>>0;hh=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b2;b2=a;a=(t1+t2)>>>0}
h=[h[0]+a,h[1]+b2,h[2]+c,h[3]+d,h[4]+e,h[5]+f,h[6]+g,h[7]+hh].map(x=>x>>>0)}
return h.map(x=>x.toString(16).padStart(8,'0')).join('')}
const hsOld=(pw,salt)=>{let h=5381;const s=salt+':'+pw;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'x'+h};
async function hs(pw,salt){try{return hex(await DIG('SHA-256',new TextEncoder().encode(salt+':'+pw)))}catch(e){return sha256js(salt+':'+pw)}}
async function pwOk(ac,mail,pw){if(ac.hash&&ac.hash[0]==='x'){if(ac.hash!==hsOld(pw,ac.salt))return false;try{const a=accs();a[mail].hash=await hs(pw,ac.salt);put(a)}catch(e){}return true}return ac.hash===await hs(pw,ac.salt)}
const TO=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),ms))]);/* รอเซิร์ฟเวอร์ไม่เกินเวลาที่กำหนด */
const msg=t=>{const el=E('lmsg');el.textContent='';setTimeout(()=>{el.textContent=t},60)};/* ล้างก่อนแล้วค่อยใส่ ตัวอ่านหน้าจออ่านทุกครั้งแม้ข้อความซ้ำ */
const remM=()=>{try{const r=JSON.parse(localStorage.getItem('ipo_rem')||'null');return r&&r.m||null}catch(e){return null}};
try{if(CLOUD){const ps=document.querySelectorAll('#login p.sm');ps[ps.length-1].textContent='ออนไลน์: บัญชีและเซฟเก็บบน Firebase เล่นข้ามเครื่องได้ ใช้รหัสผ่านที่ไม่ซ้ำกับที่อื่น'}}catch(e){}
if(!CLOUD)msg('โหมดเก็บในเครื่อง (ยังไม่ได้ตั้งค่า Firebase) เซฟไม่ข้ามเครื่อง และปิดสิทธิ์ GM');
try{const p=JSON.parse(localStorage.getItem('ipo_pre')||'null');if(p){E('l_name').value=p.n||'';E('l_mail').value=p.m||''}}catch(e){}

//#endregion [loader 000040]

//#region [loader 000050] ซิงก์เซฟกับเซิร์ฟเวอร์ (ไม่แตะโค้ดเกม: ดักเฉพาะการเขียน localStorage ของเซฟตัวเอง) | cloudStart
/* ===== ซิงก์เซฟกับเซิร์ฟเวอร์ (ไม่แตะโค้ดเกม: ดักเฉพาะการเขียน localStorage ของเซฟตัวเอง) ===== */
/* รอบ 277 (ผู้บงการอนุญาต 24 ธ.ค. 2569 05:04): ชื่อบัญชีเปลี่ยนได้ 2 ทางเท่านั้น คือตอนสร้างบัญชี กับยันต์เปลี่ยนชื่อ การเซฟห้ามเขียนชื่อทับ
   เดิมทุกครั้งที่เซฟขึ้นระบบบัญชี (ทุก 10 นาที) เขียนชื่อที่ได้ตอนเริ่มเข้าเกมทับไปด้วย ระบบบัญชีตอบช้าตอนเข้าเกม ชื่อจริงจึงกลายเป็นชื่อสำรอง ผู้ฝึกตน และคนที่ใช้ยันต์เปลี่ยนชื่อได้ชื่อเก่ากลับมา (B277-01 B277-02)
   nmOk9 = ชื่อจริง (สูตรเดียวกับ NAMEOK179 ในตัวเกม precheck เทียบให้) locN9 = ชื่อจริงของอีเมลนี้ที่เครื่องนี้จำไว้ */
const nmOk9=n=>typeof n==='string'&&n.trim().length>=2&&n.trim().length<=24&&n.trim()!=='ผู้ฝึกตน';
const locN9=m=>{try{for(const k of ['ipo_rem','ipo_pre']){const r=JSON.parse(localStorage.getItem(k)||'null');if(r&&String(r.m||'').toLowerCase()===String(m||'').toLowerCase()&&nmOk9(r.n))return r.n.trim()}}catch(e){}return ''};
async function cloudStart(email,name){
 const u=FB.auth.currentUser;if(!u)throw new Error('ยังไม่ได้เข้าสู่ระบบ');
 const ref=FB.fs.doc(FB.db,'users',u.uid),KEY='ipo1_'+email;
 const quotaErr=e=>String((e&&e.code)||'').indexOf('resource-exhausted')>=0;
 /* รอบ 99: เซฟหลักย้ายไป Realtime Database ช่อง saves/{uid} = {js เซฟ, sv เลขลำดับ, st ขั้นพลัง, dv รหัสเครื่อง, t เวลาเซิร์ฟเวอร์} เขียนทุกครั้งที่ส่งเซฟ (ไม่มีโควตาจำนวนครั้งต่อวัน)
    Firestore เขียนแค่ทุก 10 นาที ตอนปิดหน้า ออกจากระบบ และกู้เซฟ เดิมเขียนทุก 30 วินาทีจนโควตาฟรี 20,000 ครั้งต่อวันหมด เซฟบนเซิร์ฟเวอร์จึงค้าง เปลี่ยนเครื่องแล้วตัวละครย้อนกลับ
    ตอนเข้าเกมอ่านทั้งสองที่ ใช้ชุดที่ใหม่กว่า (ขั้นพลัง แล้วเลขลำดับเซฟ แล้วเวลา) ถ้ายังไม่ได้วางกฎ saves ทุกอย่างทำงานแบบเดิม (เขียน Firestore ทุกครั้ง) */
 let R9=null;try{const rdm=await TH267.db()/* รอบ 267 */,am=await import(FB_BASE+'firebase-app.js'),db9=rdm.getDatabase(am.getApp(),'https://wongtragoon-6123-default-rtdb.firebaseio.com');R9={m:rdm,db:db9,ref:rdm.ref(db9,'saves/'+u.uid),perm:0,err:'',okT:0,lastFs:0,mySv:-1,n:0,mine:new Set(),maxMine:0,con:false,ow:null,owned:0,lost:0,hiSv:0,ackSv:0,id:(window.__R9ID=(window.__R9ID|0)+1)}}catch(e){R9=null}
 /* รอบ 112: เจ้าของเซฟ (ow) เครื่องที่เข้าเกมล่าสุดเป็นเจ้าของ เครื่องอื่นส่งเซฟทับไม่ได้ ก่อนส่งทุกครั้งต้องออนไลน์อยู่จริงและยังเป็นเจ้าของ (เดิมเครื่องเก่าที่เปิดค้าง หรือหลุดเน็ตแล้วต่อกลับ ส่งเซฟเก่าทับเซฟใหม่ของอีกเครื่อง ขั้นพลังและระดับของจึงย้อน) */
 const DEV9=(()=>{const mk=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36),okD=d=>typeof d==='string'&&/^[a-z0-9]{8,40}$/.test(d);let d='';try{d=localStorage.getItem('ipo_dev')||''}catch(e){}if(!okD(d)){try{const m=String(document.cookie||'').match(/(?:^|;\s*)ipo_dev=([a-z0-9]{8,40})/);if(m)d=m[1]}catch(e){}}if(!okD(d)){try{d=sessionStorage.getItem('ipo_dev')||''}catch(e){}}if(!okD(d))d=mk();try{if(localStorage.getItem('ipo_dev')!==d)localStorage.setItem('ipo_dev',d)}catch(e){}try{document.cookie='ipo_dev='+d+'; max-age=315360000; path=/; SameSite=Lax'}catch(e){}try{sessionStorage.setItem('ipo_dev',d)}catch(e){}return d})();/* รอบ 180: รหัสเบราว์เซอร์นี้ เก็บ 3 ที่ (ที่เก็บในเครื่อง คุกกี้ และที่เก็บของแท็บ) ที่เก็บในเครื่องเต็มเพราะเซฟก้อนใหญ่ก็ยังจำได้ เดิมเก็บที่เดียว เต็มแล้วได้รหัสใหม่ทุกครั้งที่เปิดเกม เกมจึงคิดว่าเป็นเครื่องอื่น */const T9S=Date.now(),SP9='d'+DEV9+'.';const SESS=SP9+T9S.toString(36).padStart(9,'0')+Math.random().toString(36).slice(2,6);window.__SESS=SESS;window.__SESSI={dev:DEV9,t0:T9S};const sdT9=v=>{if(typeof v!=='string'||!v.startsWith(SP9))return -1;const t=parseInt(v.slice(SP9.length,SP9.length+9),36);return Number.isFinite(t)?t:-1};const sdO9=v=>v!==SESS&&sdT9(v)>=0&&sdT9(v)<=T9S,sdN9=v=>v!==SESS&&sdT9(v)>T9S;/* รอบ 180: รหัสรอบเล่นขึ้นต้นด้วยรหัสเบราว์เซอร์และเวลาเปิดเกม รอบเล่นที่เปิดก่อนในเบราว์เซอร์เดียวกัน (หน้าที่รีเฟรชหรือปิดไปแล้ว) เป็นของเราเองเสมอ ไม่ต้องพึ่งรายชื่อในที่เก็บในเครื่องที่อาจเขียนไม่ได้ รอบเล่นที่เปิดทีหลังในเบราว์เซอร์เดียวกัน = แท็บใหม่ ไม่ใช่เครื่องอื่น */const SHK9='ipo_sesh|'+u.uid;let SESH9=[];try{SESH9=JSON.parse(localStorage.getItem(SHK9)||'[]');if(!Array.isArray(SESH9))SESH9=[]}catch(e){SESH9=[]}try{localStorage.setItem(SHK9,JSON.stringify(SESH9.concat([SESS]).slice(-12)))}catch(e){}
  const mineS9=v=>typeof v==='string'&&v!==SESS&&(SESH9.includes(v)||sdO9(v));/* รอบ 121: รอบเล่นเก่าของเบราว์เซอร์นี้เอง (หน้าที่ปิดหรือรีเฟรชไปแล้ว) ไม่ใช่เครื่องอื่น */
  const reclaim9=()=>{try{R9.rcl=(R9.rcl|0)+1;if(R9.rcl>6)return false;R9.m.update(R9.ref,{ow:SESS}).then(()=>{try{if(typeof window.__CLOUD_FLUSH==='function')window.__CLOUD_FLUSH(true)}catch(e){}}).catch(()=>{});return true}catch(e){return false}};/* รอบ 121: เซฟที่หน้าเก่าส่งตอนปิด (keepalive) มาถึงหลังหน้าใหม่ประกาศเป็นเจ้าของ ทำให้เจ้าของบนเซิร์ฟเวอร์กลายเป็นหน้าเก่า หน้าใหม่จึงล็อกตัวเองผิดๆ ว่ามีเครื่องอื่นเข้าเล่น ตอนนี้ประกาศเป็นเจ้าของใหม่แล้วส่งเซฟล่าสุดกลับขึ้นไป */
 const permE9=e=>/permission/i.test(String((e&&(e.code||e.message))||e));
 let rsv=null;if(R9){try{const sn=await Promise.race([R9.m.get(R9.ref),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),8000))]);const v=sn.val();R9.con=true;if(v&&typeof v.js==='string'&&v.js.length>2){rsv=v.js;R9.ow0=typeof v.ow==='string'?v.ow:'';R9.t0=+v.t||0}}catch(e){R9.err=String((e&&(e.code||e.message))||e).slice(0,60);if(permE9(e))R9.perm=1}}
 /* รอบ 117: ส่งต่อระหว่างเครื่อง เซฟบนเซิร์ฟเวอร์เป็นของรอบเล่นอื่น และเพิ่งเขียนไม่เกิน 10 นาที (เครื่องเก่าอาจยังเปิดเกมอยู่) ขอให้เครื่องเก่าส่งความคืบหน้าล่าสุดขึ้นมาก่อน รอไม่เกิน 9 วินาที แล้วจึงโหลด
    เดิมเครื่องใหม่โหลดเซฟที่เครื่องเก่ายังส่งไม่ทันทันที แล้วเครื่องเก่าก็ถูกล็อก ความคืบหน้าล่าสุดของเครื่องเก่าจึงไม่มาถึงเครื่องใหม่ */
 try{const lsP=(()=>{try{return localStorage.getItem(KEY)}catch(e){return null}})(),owP=(()=>{try{const q=(JSON.parse(lsP||'{}')||{}).ows;return typeof q==='string'?q:''}catch(e){return ''}})();
  if(R9&&!R9.perm&&rsv&&R9.ow0&&R9.ow0!==owP&&R9.t0>0){const off=await new Promise(res=>{let done=0;const tm=setTimeout(()=>{if(!done){done=1;res(0)}},1500);try{R9.m.onValue(R9.m.ref(R9.db,'.info/serverTimeOffset'),sn=>{if(!done){done=1;clearTimeout(tm);res(+sn.val()||0)}},()=>{})}catch(e){}});
   const age=Date.now()+off-R9.t0;window.__HAND={age,got:0};
   if(age<600000){try{msg('กำลังขอความคืบหน้าล่าสุดจากอีกเครื่องที่อาจยังเปิดเกมอยู่ รอไม่เกิน 10 วินาที')}catch(e){}const TOh=(p,ms)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),ms))]);
    const sv0=+((await TOh(R9.m.get(R9.m.child(R9.ref,'sv')),5000)).val())||0;await TOh(R9.m.update(R9.ref,{hand:SESS,t:R9.m.serverTimestamp()}),6000);
    const end=Date.now()+9000;let got=0;while(Date.now()<end){await new Promise(r=>setTimeout(r,800));let v=0;try{v=+((await TOh(R9.m.get(R9.m.child(R9.ref,'sv')),3000)).val())||0}catch(e){}if(v>sv0){got=1;break}}
    if(got){const sn=await TOh(R9.m.get(R9.ref),8000),v=sn.val();if(v&&typeof v.js==='string'&&v.js.length>2){rsv=v.js;R9.ow0=typeof v.ow==='string'?v.ow:'';R9.t0=+v.t||0}}window.__HAND={age,got,sv0};try{msg(got?'ได้ความคืบหน้าล่าสุดจากอีกเครื่องแล้ว กำลังเข้าเกม':'อีกเครื่องไม่ได้เปิดเกมอยู่ ใช้เซฟล่าสุดบนเซิร์ฟเวอร์')}catch(e){}}}}catch(e){window.__HAND={err:String(e&&e.message||e).slice(0,40)}}
 let cd=null,rdA9=false,qf=false;try{const sn=await Promise.race([FB.fs.getDoc(ref),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),12000))]);cd=sn.exists()?sn.data():null;rdA9=true}catch(e){if(quotaErr(e)||String(e&&e.message)==='timeout')qf=true;else if(!rsv){const e9=new Error('โหลดข้อมูลจากเซิร์ฟเวอร์ไม่ได้');e9.retry=1;throw e9}}
 /* รอบ 277: อ่านชื่อบัญชีได้แล้ว ใช้ชื่อนั้นแทนชื่อสำรองหรือชื่อที่พิมพ์ / nmW9 = ชื่อที่ให้เขียนไปกับเซฟ ให้เฉพาะบัญชีที่อ่านได้จริงว่ายังไม่มีชื่อจริง (ว่าง หรือเคยถูกชื่อสำรองทับ) ใช้ชื่อในเซฟ เขียนครั้งเดียวต่อการเข้าเกม นอกนั้นไม่เขียนชื่อ */
 if(cd&&nmOk9(cd.name)){window.__NAME=cd.name.trim();window.__NAMESRC='srv'}
 let nmD9=!rdA9||!!(cd&&nmOk9(cd.name));const nmW9=js=>{if(nmD9||(window.__NAMESRC==='srv'&&nmOk9(window.__NAME)))return {};let n='';try{n=(JSON.parse(js)||{}).pname}catch(e){}if(!nmOk9(n))return {};n=n.trim();nmD9=true;window.__NAME=n;window.__NAMESRC='srv';/* ตั้งแต่นี้เป็นชื่อของบัญชี ตัวตรวจและตัวซ่อมชื่อใช้เทียบได้ */return {name:n}};
 const st9=x=>{try{const n=Math.floor(Number((JSON.parse(x)||{}).step));return Number.isFinite(n)?n:-1}catch(e){return -1}},sv9=x=>{try{const n=Math.floor(Number((JSON.parse(x)||{}).sv));return Number.isFinite(n)&&n>0?n:0}catch(e){return 0}},t9=x=>{try{return +(JSON.parse(x)||{}).t||0}catch(e){return 0}};
 const owsJ0=x=>{try{const q=(JSON.parse(x||'{}')||{}).ows;return typeof q==='string'?q:''}catch(e){return ''}};/* รอบ 118: เซฟใน Firestore ที่เจ้าของเซฟคนเดิมเขียนตอน Realtime Database หลุด และใหม่กว่า ใช้ชุดนั้น */
 const newer9=(a,b)=>{if(!a)return b;if(!b)return a;const sa=st9(a),sb=st9(b);if(sa!==sb)return sa>sb?a:b;if(R9&&R9.ow0&&b===rsv){if(a===fss&&owsJ0(a)===R9.ow0&&sv9(a)>sv9(b))return a;return b}/* รอบ 112: เซฟบน Realtime Database ที่มีเจ้าของเซฟแล้วเป็นของจริงล่าสุดเสมอ Firestore เขียนตามหลังเท่านั้น */const va=sv9(a),vb=sv9(b);if(va!==vb)return va>vb?a:b;return t9(a)>=t9(b)?a:b};
 DBGM=!!(cd&&cd.isGM===true);const fss=cd&&typeof cd.save==='string'?cd.save:null;let cs=newer9(fss,rsv);let ls=null;try{ls=localStorage.getItem(KEY)}catch(e){}
 window.__SAVESRC={fs:fss?1:0,rd:rsv?1:0,use:!cs?'':cs===rsv&&cs!==fss?'rd':'fs',perm:R9&&R9.perm?1:0};
 if(qf&&(rsv||(R9&&R9.con&&!R9.err&&!R9.perm))){qf=false;window.__FS_QUOTA=Date.now()}/* รอบ 182: ฐานข้อมูลหลักอ่านได้แต่ยังไม่มีเซฟของบัญชีนี้ ก็เล่นออนไลน์ต่อได้ *//* Firestore เต็มแต่มีเซฟบน Realtime Database = เล่นต่อแบบออนไลน์ได้ ส่งเซฟเข้า Realtime Database อย่างเดียวไปก่อน */
 if(qf){const e9=new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ตอนนี้');e9.retry=1;throw e9}/* รอบ 182 (เกมออนไลน์มืออาชีพต้องต่อเซิร์ฟเวอร์ได้ก่อนเข้าเล่น): เลิกโหมดเล่นแบบเก็บในเครื่อง เดิมอ่านเซิร์ฟเวอร์ไม่ได้ทั้งสองที่แล้วเข้าโหมดนี้ บอกผู้เล่นให้เปิดใหม่ภายหลังเพื่อซิงก์ แต่ตอนเข้าครั้งถัดไป pickSrv เห็นว่ารอบเล่นในเซฟเครื่องไม่ใช่เจ้าของบนเซิร์ฟเวอร์ ใช้เซฟบนเซิร์ฟเวอร์ ความคืบหน้าทั้งรอบกลายเป็นเซฟสำรอง ตอนนี้ start() ลองเชื่อมต่อใหม่ให้เองจนเข้าได้ *//* รอบที่ 68: เกมเตือนผู้เล่นว่ากำลังใช้เซฟในเครื่อง อาจไม่ใช่ล่าสุด */
 const tOf=s=>{try{return(JSON.parse(s)||{}).t||0}catch(e){return 0}};
 const body=s=>{try{const o=JSON.parse(s);delete o.t;delete o.sv;delete o.ck;delete o.dev;return JSON.stringify(o)}catch(e){return s}};/* รอบ 182: ไม่นับลายเซ็น ck (รอบ 99) ซึ่งคิดจากเนื้อเซฟรวมเวลาและเลขลำดับ จึงเปลี่ยนทุกครั้งที่เซฟ เดิมนับ ยืนนิ่งเฉยๆ ก็ส่งเซฟทั้งก้อนขึ้นเซิร์ฟเวอร์ทุก 4 ถึง 5 วินาทีตลอดเวลาที่เปิดเกม *//* sv เปลี่ยนทุกครั้งที่เซฟ ไม่นับเป็นการเปลี่ยนแปลง ไม่งั้นส่งขึ้นเซิร์ฟเวอร์ทุกครั้ง */
 const DEV=DEV9;/* รหัสเครื่อง (เบราว์เซอร์นี้) เก็บถาวรในเครื่อง ฝังในตัวเซฟบนเซิร์ฟเวอร์ (ข้างใน JSON ของช่อง save จึงไม่ต้องแก้กฎ Firestore) เก็บถาวรเพื่อให้การรีเฟรชหน้าไม่ถูกนับเป็นเครื่องอื่น (เซฟค้างจากหน้าเก่าจะไม่ทำให้ล็อกผิด) */
 const withDev=s=>{try{const o=JSON.parse(s);o.dev=DEV;return JSON.stringify(o)}catch(e){return s}};
 const noDev=s=>{try{const o=JSON.parse(s);delete o.dev;return JSON.stringify(o)}catch(e){return s}};
 const rdOK=()=>{if(R9&&R9.perm&&R9.permT&&Date.now()-R9.permT>300000){R9.perm=0;R9.permT=0}return !!(R9&&!R9.perm)};/* รอบ 117: Realtime Database เคยปฏิเสธระหว่างเล่น ลองใหม่ทุก 5 นาที เดิมปิดไปทั้งรอบเล่น แล้วไปพึ่ง Firestore ที่โควตาเต็ม */
 const lose9=w=>{R9.lost=1;window.__LOCKWHY={w:String(w||'ow'),t:Date.now(),ow:String(R9.ow||'').slice(0,8)};if(!window.__SAVE_LOCK){window.__SAVE_LOCK=Date.now();window.__LOCKBY='ow'}else if(!window.__LOCKBY)window.__LOCKBY='ow'};/* รอบ 177: ล็อกทุกแบบต้องมีรหัส ตัวปลดล็อกจะได้ตรวจได้ */
 const FW9=[],FWT9=Date.now();const fw9=w=>{try{if(Date.now()-FWT9<12000)return;/* ช่วงเข้าเกม 12 วินาทีแรก ค่าเดิมบนเซิร์ฟเวอร์ (ของเก่าค้าง หรือก่อนเครื่องนี้ประกาศเป็นเจ้าของ) ไม่นับ */FW9.push(Date.now());if(FW9.length>20)FW9.splice(0,FW9.length-20);C9F.w=String(w);C9F.n++}catch(e){}};const C9F={w:'',n:0};/* รอบ 178: เวลาที่เห็นรอบเล่นอื่น (ไม่ใช่ของเบราว์เซอร์นี้) ประกาศเป็นเจ้าของหรือเขียนเซฟ ใช้ตัดสินว่าอีกเครื่องกำลังเล่นอยู่จริง */
 const fwN9=()=>FW9.filter(t=>Date.now()-t<120000).length;
 const FA9=[];const fa9=()=>{FA9.push(Date.now());if(FA9.length>20)FA9.splice(0,FA9.length-20)};let FC9=0;const alive9=()=>FA9.some(t=>Date.now()-t<30000)||(FC9&&Date.now()-FC9<60000);/* เพิ่งมีรอบเล่นอื่นประกาศเป็นเจ้าของ ให้เวลาโหลดเกม 60 วินาที (โทรศัพท์โหลดช้า ยังไม่ได้เขียนเซฟ) เดิมเครื่องเก่าแย่งคืนระหว่างนั้น *//* รอบ 178: รอบเล่นอื่นที่เป็นเจ้าของเซฟยังเขียนเซฟอยู่จริง (เลขเซฟบนเซิร์ฟเวอร์เปลี่ยนใน 30 วินาที) */
 const own9=async()=>{const v=(await Promise.race([R9.m.get(R9.m.child(R9.ref,'ow')),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),8000))])).val();if(v==null||v===SESS)return;if(mineS9(v)&&reclaim9())return;lose9('own:'+String(v).slice(0,6));throw new Error('not-owner')};
 /* รอบ 112: เขียนเซฟเข้า Realtime Database แบบธุรกรรม เซิร์ฟเวอร์ตรวจเจ้าของเซฟก่อนรับทุกครั้ง หลุดเน็ตแล้วต่อกลับ ธุรกรรมคิดใหม่จากเซฟล่าสุดบนเซิร์ฟเวอร์ ไม่ส่งของเก่าทับ ถ้าตัวเชื่อมทำธุรกรรมไม่ได้ ตรวจเจ้าของก่อนแล้วค่อยเขียน (ต้องออนไลน์อยู่จริง) */
 const TO9=(p,ms,c)=>Promise.race([p,new Promise((_,rj)=>setTimeout(()=>rj(new Error(c||'timeout')),ms))]);
 /* รอบ 182: ack9 = เซิร์ฟเวอร์ยืนยันรับก้อนเซฟจริงแล้ว (ช่องสด ธุรกรรม หรือทางสำรอง) แม้มาถึงหลังหมดเวลารอ เดิมก้อนที่รับช้านับว่าล้ม เน็ตช้าครบ 5 นาทีโดนตัดออกทั้งที่เซฟเข้าเซิร์ฟเวอร์แล้ว
    และถ้าก้อนที่รับช้าเก่ากว่าก้อนที่เครื่องนี้ส่งขึ้นไปแล้ว (ช่องสดค้างแล้วกลับมา หรือต่อใหม่แล้วตัวเชื่อมส่งของค้างซ้ำ) ส่งก้อนล่าสุดทับคืนทันที เดิมไม่มีใครรู้ เซฟบนเซิร์ฟเวอร์ย้อนไปค้างที่ก้อนเก่า */
 const ack9=val=>{try{const sv=Math.floor(+(val&&val.sv))||0;R9.ackT=Date.now();R9.ackN=(R9.ackN|0)+1;if(sv>(R9.ackSv|0))R9.ackSv=sv;
  if(sv&&sv<(R9.hiSv|0)){R9.lateOld=(R9.lateOld|0)+1;setTimeout(()=>{try{if(!window.__SAVE_LOCK&&!R9.lost&&!window.__DUP)flush('retry')}catch(e){}},300);return}
  if(sv>=(R9.hiSv|0)){R9.hiSv=sv;C.okT=Date.now();C.fail=0;if(C.err&&C.err.indexOf('readback')!==0)C.err='';if(latest!=null&&svOf(latest)===sv){sent=body(latest);sentCore=core(latest)}}}catch(e){}};
 /* รอบ 182: ตรวจเจ้าของผ่านแล้ว (ช่องสดตอบคำถามเล็กได้ ยังดีอยู่) รอก้อนเซฟได้ 40 วินาที เดิม 20 วินาทีแล้วส่งก้อนเดิมซ้ำทางสำรอง เน็ตช้ายิ่งช้า */
 const plain9=(val,claim)=>{if(!R9.con)return Promise.reject(new Error('offline'));R9.gen=(R9.gen||0)+1;return (claim?Promise.resolve():own9()).then(()=>{const w=R9.m.set(R9.ref,val);try{w.then(()=>ack9(val),()=>{})}catch(e){}return TO9(w,claim?20000:40000,'set-timeout')})};
 /* รอบ 113: ธุรกรรมของ Realtime Database บนเซิร์ฟเวอร์จริงค้างหรือล้มได้ (เซฟก้อนใหญ่ ค่าเวลาเซิร์ฟเวอร์ และกฎตรวจเวลา) เดิมไม่มีเวลาหมด การส่งเซฟจึงค้างเงียบจนขึ้นเตือนว่าสำรองไม่ได้
    ตอนนี้ธุรกรรมรอได้ไม่เกิน 10 วินาที ล้มหรือค้างครั้งเดียว เลิกใช้ธุรกรรมทั้งรอบเล่น แล้วใช้วิธีตรวจเจ้าของเซฟจากเซิร์ฟเวอร์ก่อนเขียน (ออนไลน์อยู่จริงเท่านั้น) ทุกขั้นมีเวลาหมด ล้มแล้วส่งใหม่รอบถัดไป
    ธุรกรรมยกเลิกเพราะสำเนาในเครื่องบอกว่าเครื่องอื่นเป็นเจ้าของ ตรวจกับเซิร์ฟเวอร์อีกครั้งก่อนล็อก ไม่ล็อกผิดเพราะสำเนาเก่า */
 /* รอบ 114: ธุรกรรมที่ค้างแล้วมาทำงานทีหลัง ห้ามเขียนเซฟที่เก่ากว่าทับ ถ้ามีการส่งเซฟใหม่กว่าไปแล้ว (เลขรอบ gen) หรือบนเซิร์ฟเวอร์เลขลำดับสูงกว่า ให้ยกเลิกเงียบๆ เดิมรอบ 113 ธุรกรรมแรกที่ค้างยังรออยู่ในตัวเชื่อม พอเขียนแบบใหม่สำเร็จ ธุรกรรมนั้นคิดใหม่แล้วเขียนเซฟตอนต้นรอบเล่นทับ เซฟบนเซิร์ฟเวอร์จึงย้อนไปหลายชั่วโมง */
 const rdW9=(val,claim)=>{const m=R9.m;if(typeof m.runTransaction!=='function'||R9.noTx)return plain9(val,claim);
  const g=R9.gen=(R9.gen||0)+1;let old=0;const tp9=m.runTransaction(R9.ref,cur=>{old=0;if(!claim&&cur&&cur.ow&&cur.ow!==SESS)return;if(g!==R9.gen||(cur&&cur.ow===SESS&&+cur.sv>val.sv)){old=1;return}return val},{applyLocally:false});try{tp9.then(r=>{if(r&&r.committed)ack9(val)},()=>{})}catch(e){}return TO9(tp9,10000,'tx-timeout').then(r=>{if(r&&r.committed)return;if(old)return;return own9().then(()=>plain9(val,true))},e=>{if(String(e&&e.message)==='not-owner')throw e;R9.noTx=1;R9.txErr=String((e&&(e.code||e.message))||e).slice(0,40);return plain9(val,claim)})};
 /* รอบ 118: ทางสำรองเมื่อต่อ Realtime Database ไม่ได้ (รหัส offline disconnect) เช่น เซิร์ฟเวอร์ฟรีรับคนต่อพร้อมกันได้จำกัด หรือโทรศัพท์ตัดการเชื่อมต่อตอนพักหน้าจอ
    เครื่องที่เป็นเจ้าของเซฟอยู่แล้วเขียนเซฟเข้า Firestore แทน แบบธุรกรรม อ่านเซฟใน Firestore ก่อน ถ้าเป็นของรอบเล่นอื่น หรือเลขลำดับสูงกว่า ไม่เขียน และล็อกเครื่องนี้ เครื่องเก่าที่หลุดเน็ตจึงเขียนทับไม่ได้ */
 const owsJ9=x=>{try{const q=(JSON.parse(x||'{}')||{}).ows;return typeof q==='string'?q:''}catch(e){return ''}};
 const fsFb9=async(js,now)=>{if(window.__QUOTA_FULL&&now-window.__QUOTA_FULL<600000)throw new Error('fsquota');const W=Object.assign({email:email,save:js,t:now},nmW9(js));
  const body9=async get=>{const d=await get();const cur=d&&d.exists()?d.data():null,cs0=cur&&typeof cur.save==='string'?cur.save:null;if(cs0){const o=owsJ9(cs0);if((o&&o!==SESS&&!mineS9(o))||sv9(cs0)>sv9(js)){lose9('fs:'+String(o).slice(0,6));throw new Error('not-owner')}}/* รอบ 135: เซฟใน Firestore เขียนทุก 10 นาที ช่วงแรกหลังรีเฟรชยังเป็นรอบเล่นก่อนหน้าของเครื่องนี้เอง เดิมนับเป็นเครื่องอื่น มือถือที่เน็ตหลุดตอนพักจอจึงล็อกเซฟตัวเองผิดๆ */};
  if(typeof FB.fs.runTransaction==='function')return TO9(FB.fs.runTransaction(FB.db,async tx=>{await body9(()=>tx.get(ref));tx.set(ref,W,{merge:true})}),15000,'fb-timeout');
  await TO9(body9(()=>FB.fs.getDoc(ref)),10000,'fb-timeout');return TO9(FB.fs.setDoc(ref,W,{merge:true}),15000,'fb-timeout')};
 /* รอบ 142 (ผู้พัฒนาแจ้งอีกครั้ง บางเครื่องหยุดบันทึกขึ้นเซิร์ฟเวอร์): บางเครื่อง/บางเครือข่ายต่อช่องสด (websocket) ของ Realtime Database ไม่ได้หรือหลุดค้าง (โทรศัพท์พักจอ เน็ตมือถือบางค่าย หรือคนต่อพร้อมกันเกินโควตาฟรี)
    เดิม R9.con=false แล้วการส่งเซฟล้มทุกครั้ง (offline) และถ้าเครื่องนั้นยังไม่เคยประกาศเป็นเจ้าของเซฟ ทางสำรอง Firestore ก็ไม่ทำงาน เซฟจึงไม่ขึ้นเลยจนเข้าเกมใหม่
    ตอนนี้: 1) ส่งผ่าน REST (https ธรรมดา ไม่ต้องใช้ช่องสด) ตรวจเจ้าของเซฟและเลขลำดับก่อนเขียนทุกครั้ง ไม่ทับเซฟของเครื่องอื่นที่เล่นต่อไปไกลกว่า
    2) ช่องสดหลุดเกิน 45 วินาที สั่งต่อใหม่เอง (goOffline/goOnline) ไม่เกินทุก 2 นาที 3) ตัวปลดล็อกผิดทำงานผ่าน REST ได้ด้วยเมื่อช่องสดหลุด */
 const RURL9=TH267.base+'/saves/'+u.uid;/* รอบ 267: ทางสำรอง REST ชี้ไปเซิร์ฟเวอร์เดียวกับช่องสด */
 const tokW9=async()=>{try{if(!R9.tk||Date.now()-(R9.tokT||0)>1500000){R9.tk=await TO9(u.getIdToken(),10000,'tok-timeout');R9.tokT=Date.now()}}catch(e){}if(!R9.tk)throw new Error('no-token');return R9.tk};
 const rget9=async k=>{const t=await tokW9();const r=await TO9(fetch(RURL9+'/'+k+'.json?auth='+encodeURIComponent(t),{cache:'no-store'}),12000,'rest-timeout');if(r.status===401||r.status===403){R9.tk=null;throw new Error('permission_denied')}if(!r.ok)throw new Error('rest-'+r.status);return r.json()};
 const restW9=async(val,claim)=>{R9.restTry=(R9.restTry|0)+1;const ow=await rget9('ow'),sv=Math.floor(+(await rget9('sv'))||0);
  const base=Math.max(Math.floor(+window.__SVFLOOR)||0,R9.maxMine|0,(window.__CSYNC&&window.__CSYNC.sv)|0);
  const mine=ow==null||ow===SESS||mineS9(ow);
  if(!mine&&!(claim||!R9.owned)){lose9('rest:'+String(ow).slice(0,6));throw new Error('not-owner')}
  if(!mine&&sv>base&&sv>val.sv){lose9('rest-sv:'+String(ow).slice(0,6));throw new Error('not-owner')}/* ยังไม่เคยประกาศเป็นเจ้าของ (ช่องสดหลุดตั้งแต่เข้าเกม): ประกาศได้เฉพาะเมื่อยังไม่มีใครเขียนเซฟใหม่กว่าที่เครื่องนี้โหลดมา */
  if(ow===SESS&&sv>val.sv)return;/* เซฟที่ใหม่กว่าของเครื่องนี้ขึ้นไปแล้ว ไม่ส่งของเก่าทับ */
  const t=await tokW9();const body=JSON.stringify(Object.assign({},val,{t:{'.sv':'timestamp'}}));
  const fp9=fetch(RURL9+'.json?auth='+encodeURIComponent(t),{method:'PUT',headers:{'Content-Type':'application/json'},body});try{fp9.then(x=>{if(x&&x.ok)ack9(val)},()=>{})}catch(e){}/* รอบ 182: ทางสำรองที่ตอบช้ากว่า 30 วินาทีก็ยังเข้าเซิร์ฟเวอร์ได้ ตรวจผลจริงด้วย */
  const r=await TO9(fp9,30000,'rest-timeout');
  if(r.status===401||r.status===403){R9.tk=null;throw new Error('permission_denied')}if(!r.ok)throw new Error('rest-'+r.status);
  R9.restN=(R9.restN|0)+1;R9.restT=Date.now();R9.restE='';if(val.sv>(R9.hiSv|0))R9.hiSv=val.sv};
 /* รอบ 182 (เกมออนไลน์มืออาชีพ: หลุดแล้วเชื่อมต่อใหม่อัตโนมัติทันที เว้นระยะห่างขึ้นทีละขั้น): ช่องสดหลุดเกิน 3 วินาทีสั่งต่อใหม่ แล้วเว้น 5 10 20 30 วินาที ต่อได้เริ่มนับใหม่ / เครื่องกลับมาออนไลน์ (online) สั่งต่อทันที
    ช่องสดที่บอกว่าต่ออยู่แต่ไม่ตอบ (ตรวจเจ้าของหรือส่งเซฟหมดเวลา) สั่งต่อใหม่ด้วย (recon9 stall ใน push)
    เดิมรอหลุดครบ 45 วินาทีแล้วเว้น 2 นาที ระหว่างนั้นโดนตัดออกที่ 20 วินาทีไปก่อน (ตัวตัดออกรอบ 180) และช่องที่เงียบไม่เคยถูกสั่งต่อใหม่เลย */
 const recon9=why=>{try{if(!R9||R9.perm||R9.id!==window.__R9ID)return false;const n=Date.now(),gap=[0,5000,10000,20000,30000][Math.min(4,R9.reK|0)];if(n-(R9.reT||0)<Math.max(gap,3000))return false;R9.reT=n;R9.reK=(R9.reK|0)+1;R9.reN=(R9.reN|0)+1;R9.reW=String(why||'').slice(0,8);R9.m.goOffline(R9.db);setTimeout(()=>{try{R9.m.goOnline(R9.db)}catch(e){}},1200);return true}catch(e){return false}};
 setInterval(()=>{try{if(!R9||R9.perm||R9.con||R9.id!==window.__R9ID)return;R9.offT=R9.offT||Date.now();if(Date.now()-R9.offT>=3000)recon9('off')}catch(e){}},2000);
 try{addEventListener('online',()=>{try{if(R9&&!R9.con){R9.reT=0;R9.reK=0;recon9('online')}}catch(e){}})}catch(e){}
 try{R9&&R9.m.onValue(R9.m.ref(R9.db,'.info/connected'),sn=>{if(sn.val()===true){R9.offT=0;R9.reK=0}},()=>{})}catch(e){}
 const push=async(s,claim)=>{if(window.__SAVE_LOCK&&!window.__FIXPUSH)return;if(R9&&R9.lost&&!window.__FIXPUSH)throw new Error('not-owner');claim=!!(claim||window.__FIXPUSH);const js=withDev(s),now=Date.now(),pr=[];let rdDone=false,fbDone=false;
  if(rdOK()){const sv=sv9(s);R9.mySv=sv;R9.mine.add(sv);if(R9.mine.size>600)R9.mine.delete(R9.mine.values().next().value);if(sv>R9.maxMine)R9.maxMine=sv;await rdW9({js,sv,st:Math.max(0,st9(s)),dv:DEV,ow:SESS,t:R9.m.serverTimestamp()},claim).then(()=>{R9.okT=Date.now();R9.err='';R9.n++;R9.owned=1;rdDone=true;if(sv>(R9.hiSv|0))R9.hiSv=sv}).catch(e=>{R9.err=String((e&&(e.code||e.message))||e).slice(0,60);if(permE9(e)){R9.perm=1;R9.permT=Date.now();R9.permE=R9.err;return}if(String(e&&e.message)==='not-owner'||R9.lost)throw e;if(R9.con&&/^(timeout|set-timeout)$/.test(String(e&&e.message)))recon9('stall');/* รอบ 182 */return restW9({js,sv:sv9(s),st:Math.max(0,st9(s)),dv:DEV,ow:SESS},claim).then(()=>{R9.okT=Date.now();R9.err='';R9.n++;R9.owned=1;rdDone=true},e1=>{R9.restE=String((e1&&(e1.code||e1.message))||e1).slice(0,40);if(String(e1&&e1.message)==='not-owner')throw e1;if(permE9(e1)){R9.perm=1;R9.permT=Date.now();R9.permE=R9.restE;return}if(!R9.owned)throw e;return fsFb9(js,now).then(()=>{rdDone=true;fbDone=true;R9.fbN=(R9.fbN||0)+1;R9.fbT=Date.now()},e2=>{R9.fbE=String((e2&&(e2.code||e2.message))||e2).slice(0,40);throw e})})})}/* รอบ 112: เขียน Realtime Database ให้สำเร็จก่อน แล้วจึงเขียน Firestore เดิมเขียนพร้อมกัน เครื่องที่ไม่ใช่เจ้าของถูกปฏิเสธที่ Realtime Database แต่ Firestore ยังรับเซฟเก่าไป แล้วตอนเข้าเกมเซฟเก่านั้นชนะ */
  const fsDue=!fbDone&&(!rdOK()||window.__FIXPUSH||now-(R9.lastFs||0)>600000);if(fsDue&&!(window.__QUOTA_FULL&&now-window.__QUOTA_FULL<1800000)&&!(rdOK()&&window.__FS_QUOTA&&now-window.__FS_QUOTA<1800000)){if(R9)R9.lastFs=now;pr.push(TO9(FB.fs.setDoc(ref,Object.assign({email:email,save:js,t:now},nmW9(js)),{merge:true}),15000,'fs-timeout').catch(e=>{if(rdOK())window.__FS_QUOTA=Date.now();throw e}))}/* รอบ 115: Firestore โควตาเต็มแล้วค้างไม่ตอบ (ตัวเชื่อมพยายามส่งซ้ำเอง) รอได้ไม่เกิน 15 วินาที แล้วพัก Firestore 30 นาที */
  if(!pr.length)return;
  return Promise.allSettled(pr).then(rs=>{const bad=rs.filter(r=>r.status==='rejected');bad.forEach(r=>{if(quotaErr(r.reason)){if(rdOK())window.__FS_QUOTA=Date.now();else window.__QUOTA_FULL=Date.now()}});/* Firestore เต็มแต่ Realtime Database ใช้ได้ = ไม่นับว่าเซิร์ฟเวอร์เต็ม ผู้เล่นไม่ต้องได้ยินคำเตือน */if(bad.length===rs.length&&!rdDone)throw bad[bad.length-1].reason})};/* รอบ 115: เซฟเข้า Realtime Database สำเร็จแล้ว Firestore ล้มไม่นับว่าส่งไม่สำเร็จ เดิมนับ ผู้เล่นจึงได้ยินเตือนว่าเซฟขึ้นไม่สำเร็จทั้งที่เซฟขึ้นแล้ว *//* สำเร็จที่ใดที่หนึ่งถือว่าส่งแล้ว Firestore เต็มไม่ทำให้การส่งเข้า Realtime Database ล้ม */
 const stepOf=s=>{try{const n=Math.floor(Number((JSON.parse(s)||{}).step));return Number.isFinite(n)?n:-1}catch(e){return -1}};
 /* รอบที่ 68: เปลี่ยนเครื่องเล่นแล้วระดับหลอม จารึก และของทุกอย่างลดลง สาเหตุ: เดิมขั้นพลังเท่ากันจะเลือกเซฟด้วยเวลาของนาฬิกาเครื่อง เครื่องที่นาฬิกาเดินเร็ว (หรือเซฟเก่าในเครื่องนั้น) จึงชนะเซฟใหม่บนเซิร์ฟเวอร์ แล้วส่งเซฟเก่าขึ้นไปทับ
    ตอนนี้เลือกด้วย 1) ขั้นพลัง 2) เลขลำดับเซฟ (sv เพิ่มทุกครั้งที่เซฟ ต่อเนื่องข้ามเครื่องเพราะเครื่องใหม่เริ่มจากเซฟบนเซิร์ฟเวอร์) 3) ถ้าเซฟเก่าไม่มีเลข ให้เซฟบนเซิร์ฟเวอร์ที่มาจากเครื่องอื่นชนะเสมอ 4) เวลา
    และเก็บสำรองเซฟที่แพ้ไว้ในเครื่องถ้าค่าของ (หลอม จารึก หลอมกาย จิตสัมผัส) สูงกว่า ไม่ทิ้งไปเฉยๆ */
 const svOf=s=>{try{const n=Math.floor(Number((JSON.parse(s)||{}).sv));return Number.isFinite(n)&&n>0?n:0}catch(e){return 0}};
 const owsOf=s=>{try{const v=(JSON.parse(s)||{}).ows;return typeof v==='string'?v:''}catch(e){return ''}};
 const devOf=s=>{try{return String((JSON.parse(s)||{}).dev||'')}catch(e){return ''}};
 const itemSc=s=>{try{const o=JSON.parse(s)||{};let n=0;[o.enh,o.ins].forEach(m=>{if(m&&typeof m==='object')Object.keys(m).forEach(k=>{const v=Math.floor(+m[k]||0);if(v>0)n+=v})});const g=o.pg&&typeof o.pg==='object'?o.pg:{};n+=(Math.floor(+g.body||0)+Math.floor(+g.mind||0));{const t9=o.tp77;if(t9&&typeof t9==='object')Object.keys(t9).forEach(e9=>{const q9=t9[e9];if(q9&&typeof q9==='object')n+=Math.max(0,Math.min(100,Math.floor(+q9.l||0)))})}const u=o.swu&&typeof o.swu==='object'?o.swu:{};['me','e','d'].forEach(a=>{const q=u[a];if(q&&typeof q==='object')['a','h','d'].forEach(b=>{n+=Math.floor(+q[b]||0)})});[o.pets,o.pen].forEach(L=>{if(Array.isArray(L))n+=L.length*5});n+=Math.max(0,Math.min(1e7,Math.floor(+o.slr185||0)));return n}catch(e){return 0}};/* รอบที่ 72: นับสัตว์อสูรด้วย *//* รอบ 185: ตัวนับการล้างวิญญาณ */
 const pickSrv=()=>{if(!cs)return false;if(!ls)return true;if(DBGM)return stepOf(cs)===stepOf(ls)?tOf(cs)>=tOf(ls):stepOf(cs)>stepOf(ls);const sc=stepOf(cs),sl=stepOf(ls);if(sc!==sl)return sc>sl;
  const vc=svOf(cs),vl=svOf(ls);if(R9&&R9.ow0&&cs===rsv&&owsOf(ls))return R9.ow0!==owsOf(ls)?true:vc>=vl;if(vc&&vl)return vc>=vl;const dc=devOf(cs);if(dc&&dc!==DEV)return true;return tOf(cs)>=tOf(ls)};
 /* รอบ 112: ขั้นเท่ากัน ถ้ามีเครื่องอื่นเข้าเกมเป็นเจ้าของเซฟหลังรอบเล่นที่สร้างเซฟในเครื่องนี้ เซฟบนเซิร์ฟเวอร์ชนะเสมอ ถ้ายังเป็นรอบเล่นเดียวกัน เซฟในเครื่องที่เลขลำดับสูงกว่าคือความคืบหน้าที่ยังส่งไม่ทัน ใช้เซฟในเครื่อง เดิมเทียบแค่เลขลำดับ เครื่องเก่าเซฟในเครื่องบ่อยจนเลขสูงกว่า เซฟเก่าจึงชนะแล้วถูกส่งขึ้นไปทับ ของและระดับหลอมย้อน */
 /* ค่าที่ไม่มีทางลดลงตามปกติ: จำนวนวิชาที่เรียนแล้ว ชั้นหลอมกาย หลอมจิต ขั้นอัปสงครามสำนัก ถ้าเซฟที่ถูกเลือกมีค่าพวกนี้น้อยกว่าอีกชุด แปลว่าเซฟที่เลือกเก่ากว่า ให้ใช้อีกชุด (วิชาหายเมื่อเปลี่ยนเครื่อง) */
 const monoSc=s=>{try{const o=JSON.parse(s)||{};let n=Array.isArray(o.known)?new Set(o.known.filter(k=>typeof k==='string')).size*1000:0;const g=o.pg&&typeof o.pg==='object'?o.pg:{};n+=(Math.floor(+g.body||0)+Math.floor(+g.mind||0))*10;{const m9=n;{const t9=o.tp77;if(t9&&typeof t9==='object')Object.keys(t9).forEach(e9=>{const q9=t9[e9];if(q9&&typeof q9==='object')n+=10*Math.max(0,Math.min(100,Math.floor(+q9.l||0)))})}}const u=o.swu&&typeof o.swu==='object'?o.swu:{};['me','e','d'].forEach(a=>{const q=u[a];if(q&&typeof q==='object')['a','h','d'].forEach(b=>{n+=Math.floor(+q[b]||0)})});n+=Math.max(0,Math.min(1e7,Math.floor(+o.slr185||0)));return n}catch(e){return 0}};/* รอบ 185: ตัวนับการล้างวิญญาณ ค่าห้ามลด */
 const wOf=s=>{try{const o=JSON.parse(s)||{};const f=k=>{const v=+o[k];return Number.isFinite(v)&&v>0?v:0};return f('gold')/100+f('coin')/200+f('sm')*100+f('sh')*1e4+f('sx')*1e6}catch(e){return 0}};/* รอบที่ 69: มูลค่าเงินและหินวิญญาณทั้งหมด (หน่วยหินวิญญาณต่ำ) */
 let FF=null;try{FF=JSON.parse(localStorage.getItem('ipo_fixforce')||'null')}catch(e){FF=null}
 const fixOk=!!(FF&&FF.k===KEY&&FF.id&&ls&&(()=>{try{const o=JSON.parse(ls);return Array.isArray(o.fixd)&&o.fixd.includes(FF.id)}catch(e){return false}})());/* รอบที่ 69: เซฟในเครื่องคือเซฟที่ผู้ดูแลเพิ่งกู้คืนให้ และส่งขึ้นเซิร์ฟเวอร์ยังไม่สำเร็จ ต้องใช้เซฟนี้ ห้ามให้เซฟบนเซิร์ฟเวอร์ทับ */
 const fixdOf=x=>{try{const o=JSON.parse(x)||{};return Array.isArray(o.fixd)?o.fixd.map(String):[]}catch(e){return[]}};
 const srvFix=!fixOk&&!!cs&&!!ls&&(()=>{const fl=fixdOf(ls);return fixdOf(cs).some(id=>!fl.includes(id))})();/* รอบที่ 69: เซฟบนเซิร์ฟเวอร์เพิ่งถูกกู้คืน (มีรหัสกู้คืนที่เครื่องนี้ไม่มี) เครื่องนี้คือเครื่องเก่า ใช้เซฟบนเซิร์ฟเวอร์เสมอ แม้ขั้นพลังในเครื่องสูงกว่า */
 let srvWins=fixOk?false:srvFix?true:pickSrv();
 if(FF&&FF.k===KEY&&!fixOk){try{localStorage.removeItem('ipo_fixforce')}catch(e){}}
 /* รอบ 99: ตรวจลายเซ็นเซฟ (สูตรเดียวกับ sg99 ในตัวเกม) เซฟในเครื่องลายเซ็นไม่ตรงหรือถูกลบลายเซ็น แต่เซฟบนเซิร์ฟเวอร์ตรง = ใช้เซฟบนเซิร์ฟเวอร์ / เซฟบนเซิร์ฟเวอร์ไม่ตรงแต่ในเครื่องตรง = ใช้ในเครื่อง ไม่ยุ่งกับการกู้เซฟของผู้ดูแล (fixd) และบัญชีผู้พัฒนา เซฟเก่าที่ยังไม่มีลายเซ็นทั้งสองฝั่งเลือกแบบเดิม */
 const sg99b=t=>{t='มรรคา|'+t+'|เซียน99';let a=0x2f6b1d37^t.length,b=0x6d2b79f5;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(b>>>0).toString(36)+'.'+(a>>>0).toString(36)};
 const sgSt=t=>{try{const o=JSON.parse(t);if(!o||typeof o!=='object'||Array.isArray(o))return 'bad';if(typeof o.ck!=='string')return 'none';const c=o.ck;delete o.ck;delete o.dev;return sg99b(JSON.stringify(o))===c?'ok':'bad'}catch(e){return 'bad'}};
 try{if(fss&&rsv&&fss!==rsv&&cs===rsv&&sgSt(rsv)==='bad'&&sgSt(fss)!=='bad'){cs=fss;srvWins=fixOk?false:srvFix?true:pickSrv();window.__SAVESRC.use='fs';window.__SAVESRC.rdBad=1}}catch(e){}/* รอบ 99: เซฟบน Realtime Database ลายเซ็นไม่ตรง แต่ Firestore ตรง ใช้ชุดที่ตรง */
 const sgL=ls?sgSt(ls):'',sgC=cs?sgSt(cs):'';let tmp9=null;
 try{if(!fixOk&&!srvFix&&!DBGM){if(cs&&ls&&!srvWins&&sgC==='ok'&&sgL!=='ok'){srvWins=true;tmp9={w:'local'}}else if(cs&&ls&&srvWins&&sgC==='bad'&&sgL==='ok'){srvWins=false;tmp9={w:'server'}}else if((ls&&!cs&&sgL==='bad')||(cs&&!ls&&sgC==='bad')||(cs&&ls&&sgC==='bad'&&sgL==='bad'))tmp9={w:'only'}}}catch(e){tmp9=null}
 if(tmp9){try{tmp9.t=Date.now();tmp9.sL=sgL;tmp9.sC=sgC;tmp9.stL=stepOf(ls);tmp9.stC=stepOf(cs);tmp9.wL=Math.floor(wOf(ls));tmp9.wC=Math.floor(wOf(cs));if(tmp9.w==='local')localStorage.setItem(KEY+'_tmp',ls)}catch(e){}window.__TAMPER=tmp9}
 try{if(!tmp9&&!fixOk&&!srvFix&&!DBGM&&cs&&ls&&stepOf(cs)===stepOf(ls)&&!(svOf(cs)&&svOf(ls))){/* รอบ 112: ใช้เฉพาะเซฟเก่าที่ไม่มีเลขลำดับ เดิมใช้เสมอ เซฟเก่าในเครื่องที่ค่าบางอย่างสูงกว่าจึงชนะเซฟใหม่บนเซิร์ฟเวอร์ แล้วถูกส่งขึ้นไปทับ ของและระดับหลอมจึงย้อน */const mc=monoSc(cs),ml=monoSc(ls);if(srvWins&&ml>mc)srvWins=false;else if(!srvWins&&mc>ml)srvWins=true;window.__SAVEMONO={c:mc,l:ml}}}catch(e){}
 try{const lo=srvWins?ls:cs,wi=srvWins?cs:ls;if(lo&&!fixOk&&!(tmp9&&tmp9.w!=='only')){const a=itemSc(wi),b=itemSc(lo),wa=wOf(wi),wb=wOf(lo),invN=x=>{try{const o=JSON.parse(x)||{};return(Array.isArray(o.inv)?o.inv:[]).reduce((n,it)=>n+(it&&+it.q>0?Math.floor(+it.q):0),0)}catch(e){return 0}};/* รอบ 181: เซฟในเครื่องที่แพ้แต่ใหม่กว่าเซฟที่ชนะเกิน 1 นาที และความคืบหน้าไม่เหมือนกัน = ความคืบหน้าที่ยังไม่เคยขึ้นเซิร์ฟเวอร์ เก็บเสมอแม้ค่าของหรือเงินไม่สูงกว่า (ค่าประสบการณ์ ภารกิจ ของที่ใช้ไป) ติดป้าย new ให้ระบบสำรองส่งขึ้นเป็นชุด unsent
 เดิมเก็บเฉพาะชุดที่ค่าของหรือเงินสูงกว่า ความคืบหน้าแบบอื่นจึงหายทิ้งทั้งหมด / ถ้าชุดเดิมใน _bak ยังไม่เคยส่งขึ้นและไม่เหมือนชุดใหม่ ย้ายไป _bak2 ก่อน ไม่ทับทิ้ง */
const h181=x=>{let h=5381;for(let i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))|0;return (h>>>0).toString(36)+'_'+x.length};/* สูตรเดียวกับ hsh ในระบบสำรอง (รอบที่ 69) */
const cr181=x=>{try{const o=JSON.parse(x)||{};['t','x','y','f','hp','qi','med','fear','poison','sv','ck','dev','ows','alt','chat','snap'].forEach(k=>{delete o[k]});return JSON.stringify(o)}catch(e){return x}};
const nw181=!!(srvWins&&tOf(lo)>tOf(wi)+60000&&cr181(lo)!==cr181(wi));
if(b>a||wb>wa+.5||invN(lo)>invN(wi)||nw181){/* รอบที่ 72: ของในกระเป๋าของเซฟที่แพ้มากกว่า ก็เก็บสำรองด้วย */
 try{const ob=localStorage.getItem(KEY+'_bak');if(ob&&ob!==lo){let xs=[];try{const q=JSON.parse(localStorage.getItem('ipo_sb69|'+KEY)||'{}');xs=q&&Array.isArray(q.xs)?q.xs:[]}catch(e){}if(!xs.includes(h181(ob)))localStorage.setItem(KEY+'_bak2',ob)}}catch(e){}
 localStorage.setItem(KEY+'_bak',lo);
 if(nw181){try{let m={};try{m=JSON.parse(localStorage.getItem(KEY+'_bakm')||'{}')||{}}catch(e){m={}}if(typeof m!=='object'||Array.isArray(m))m={};m[h181(lo)]='new';const ks=Object.keys(m);ks.slice(0,Math.max(0,ks.length-6)).forEach(k=>{delete m[k]});localStorage.setItem(KEY+'_bakm',JSON.stringify(m))}catch(e){}}
 window.__SAVEBAK={t:Date.now(),win:a,lose:b,wWin:Math.floor(wa),wLose:Math.floor(wb),srv:srvWins,nw:nw181?1:0}}}}catch(e){}/* รอบที่ 69: เงินหรือหินวิญญาณของเซฟที่แพ้มากกว่า ก็เก็บสำรองด้วย (ระบบสำรองบนเซิร์ฟเวอร์ส่งขึ้นให้ผู้ดูแลกู้คืนได้) */
 window.__SAVEPICK={fix:fixOk?1:srvFix?2:0,srv:srvWins,svC:svOf(cs),svL:svOf(ls),stC:stepOf(cs),stL:stepOf(ls),devC:devOf(cs)===DEV?'same':devOf(cs)?'other':'none'};
 window.__SVFLOOR=Math.max(sv9(fss||''),sv9(rsv||''),svOf(ls||''),svOf(cs||''));/* รอบ 112: เลขลำดับเซฟเดินต่อจากเลขสูงสุดที่เคยมีทุกที่ เซฟใหม่จึงใหม่กว่าเซฟเก่าทุกชุดเสมอ */
 if(srvWins){ls=noDev(cs);try{localStorage.setItem(KEY,ls)}catch(e){}
  if(rdOK()){try{if(rsv)await Promise.race([R9.m.update(R9.ref,{ow:SESS,t:R9.m.serverTimestamp()}),new Promise((_,rj)=>setTimeout(()=>rj(new Error('timeout')),8000))]).then(()=>{R9.owned=1});else await push(ls,true);R9.lastFs=0}catch(e){}}}/* รอบ 112: ประกาศว่าเครื่องนี้เป็นเจ้าของเซฟ เครื่องเก่าที่เปิดค้างอยู่หยุดบันทึกทันที */
 else if(ls){if(fixOk)window.__FIXPUSH=1;try{await push(ls,true);if(fixOk){try{localStorage.removeItem('ipo_fixforce')}catch(x){}window.__FIXPUSH=0}}catch(e){window.__FIXPUSH=0;const e9=new Error('ส่งข้อมูลขึ้นเซิร์ฟเวอร์ไม่ได้');e9.retry=1;throw e9}}/* รอบ 182: ไม่เข้าโหมดเก็บในเครื่องแม้โควตาเต็ม ลองเชื่อมต่อใหม่แทน */
 const VOL=['x','y','f','hp','qi','med','fear','poison','sv','ck','dev'];
 const core=s=>{try{const o=JSON.parse(s);delete o.t;VOL.forEach(k=>{delete o[k]});return JSON.stringify(o)}catch(e){return s}};
 let latest=null,sent=ls?body(ls):null,timer=null,timerAt=0,sentCore=ls?core(ls):null,tok='';
 const C=window.__CSYNC={on:true,pend:false,pendT:0,fail:0,okT:0,urgent:0,srv:fixOk?Math.max(0,stepOf(ls)):Math.max(0,cs?stepOf(cs):0),sv:fixOk?svOf(ls):srvWins?(cs?svOf(cs):0):svOf(ls)};/* รอบ 112: เครื่องนี้เลือกเซฟในเครื่อง (ขั้นสูงกว่า) ตัวกันส่งเซฟเก่าต้องเทียบกับเซฟที่เลือก ไม่ใช่เซฟบนเซิร์ฟเวอร์ เดิมกันไว้ทุกครั้ง เซฟไม่ขึ้นเลย *//* รอบที่ 69: เซฟที่กู้คืนเป็นตัวตั้งต้น *//* รอบที่ 9: C.srv = ขั้นพลังสูงสุดที่รู้ว่าอยู่บนเซิร์ฟเวอร์ C.urgent = เวลาที่ขั้นพลังเพิ่งเปลี่ยน (เกมตั้งให้) ใช้ให้ CHK และตัวซ่อมของเกมอ่านสถานะซิงก์ */
 const canPush=s=>{const r=canWhy(s);C.skip=r;return !r};
 /* รอบ 117: เหตุผลที่ไม่ส่งเซฟต้องบันทึกเสมอ (C.skip) เดิมไม่ส่งเงียบๆ คำเตือนจึงไม่มีรหัส แล้วซ่อมตัวเอง: เลขลำดับเซฟต่ำกว่าที่รู้ ยกเลขขึ้น / ขั้นพลังต่ำกว่าบนเซิร์ฟเวอร์ แปลว่าเครื่องนี้เก่า ล็อกและบอกให้เข้าใหม่ ไม่เงียบ */
 const canWhy=s=>{if(window.__DUP)return 'dup';if(window.__SAVE_LOCK&&!window.__FIXPUSH)return 'lock';if(window.__QUOTA_FULL&&Date.now()-window.__QUOTA_FULL<1800000&&!rdOK())return 'quota'+(R9&&R9.perm?'-rdperm':'');if(window.__FIXPUSH)return '';
  const st=stepOf(s);if(!DBGM&&st>=0&&st<C.srv){if(R9&&R9.ow===SESS&&!R9.lost){C.srv=st}else return 'step'+st+'<'+C.srv}/* รอบ 120: ขั้นลดลงเองบนเครื่องที่เป็นเจ้าของเซฟ (เช่นทะลวงล้มเหลว) ไม่ใช่อีกเครื่อง ห้ามล็อก */
  const sv=svOf(s);if(!DBGM&&sv>0&&C.sv>0&&sv<C.sv){window.__SVFLOOR=Math.max(Math.floor(+window.__SVFLOOR)||0,C.sv);return 'sv'+sv+'<'+C.sv}return ''};
 const flush=force=>{if(latest==null)return Promise.resolve();
  /* รอบ 182: ส่งทีละก้อน ระหว่างก้อนก่อนยังไม่เสร็จ จำไว้ว่ามีของใหม่ (C.again) พอเสร็จส่งก้อนล่าสุดก้อนเดียว ปิดหน้า (true) ไม่รอ ก้อนค้างเกิน 150 วินาทีปล่อยทิ้ง (C.inStuck)
     เดิมส่งซ้อนกันทุก 3 วินาที เน็ตช้าหรือช่องสดค้าง คำสั่งค้างซ้อนกันได้ถึง 29 คำสั่ง (ทดสอบรอบ 182) */
  if(C.inF&&force!==true){if(Date.now()-(C.inFT||0)<150000){if(force==='retry'||!C.again)C.again=force==='retry'?'retry':'n';return C.inF}C.inF=null;C.inStuck=(C.inStuck|0)+1}
  const s=latest,b=body(s);if(force===true&&R9)R9.lastFs=0;/* ปิดหน้า ออกจากระบบ ส่งเข้า Firestore ด้วยเสมอ */
  if(b===sent&&force!=='retry')return Promise.resolve();
  if(force!==true&&force!=='retry'&&core(s)===sentCore&&Date.now()-(C.posT||0)<120000)return Promise.resolve();/* รอบที่ 54: ตำแหน่งที่เปลี่ยนส่งขึ้นเซิร์ฟเวอร์ทุก 2 นาที เข้าเครื่องอื่นก็อยู่ที่เดิม */
  if(!canPush(s))return Promise.resolve();
  const st=stepOf(s);C.urgent=0;C.posT=Date.now();sent=b;sentCore=core(s);if(!C.pend){C.pend=true;C.pendT=Date.now()}
  const sv0=svOf(s);const p=push(s).then(()=>{C.pend=false;C.fail=0;C.err='';C.okT=Date.now();if(st>C.srv)C.srv=st;if(sv0>C.sv)C.sv=sv0;verify(st)}).catch(e=>{C.pend=false;if(R9&&sv0>0&&(R9.ackSv|0)>=sv0&&String(e&&e.message)!=='not-owner'){C.okT=Math.max(C.okT||0,R9.ackT||0);return}/* รอบ 182: ก้อนนี้เซิร์ฟเวอร์ยืนยันรับแล้วระหว่างรอ ไม่นับว่าล้ม */sent=null;sentCore=null;C.fail++;C.err=String((e&&e.code)||(e&&e.message)||'unknown').slice(0,60);if(quotaErr(e))window.__QUOTA_FULL=Date.now()}).finally(()=>{if(C.inF===p)C.inF=null;const a=C.again;C.again=0;if(a&&!window.__SAVE_LOCK&&!window.__DUP)setTimeout(()=>{try{flush(a==='retry'?'retry':false)}catch(x){}},120)});
  if(force!==true){C.inF=p;C.inFT=Date.now()}return p};
 const verify=st=>{if(C.vT)return;C.vT=setTimeout(async()=>{C.vT=0;try{if(rdOK()&&R9.okT){const v=(await R9.m.get(R9.m.child(R9.ref,'st'))).val();const n=Math.floor(+v);if(Number.isFinite(n)&&n<st&&n<stepOf(latest||''))C.err='readback-low:'+n+'<'+st;else if(C.err&&C.err.indexOf('readback')===0)C.err='';return}/* รอบ 99: อ่านย้อนแค่ขั้นพลังจาก Realtime Database ไม่เปลืองโควตาอ่านของ Firestore */const sn=await FB.fs.getDoc(ref),d=sn.exists()?sn.data():null;if(!d||typeof d.save!=='string'){C.err='readback-empty';return}const n=stepOf(d.save);if(n<st&&n<stepOf(latest||'')){C.err='readback-low:'+n+'<'+st}else if(C.err&&C.err.indexOf('readback')===0)C.err=''}catch(e){}},4000)};/* รอบที่ 12: อ่านย้อนจากเซิร์ฟเวอร์หลังส่งเซฟสำเร็จ ถ้าขั้นพลังบนเซิร์ฟเวอร์ต่ำกว่าที่เพิ่งส่ง = เซฟไม่เข้าจริง (กฎ Firestore หรือเครื่องอื่นทับ) บันทึกรหัสใน C.err ให้ตัวตรวจแจ้ง */
 /* ส่งตอนปิดหน้า: setDoc ของ SDK มักถูกตัดกลางทาง จึงยิงซ้ำด้วย fetch keepalive ไปที่ REST ของ Firestore (เบราว์เซอร์ส่งต่อให้แม้หน้าปิดแล้ว) ใช้โทเคนที่ต่ออายุไว้ล่วงหน้า ตัวเซฟใหญ่เกิน 60KB ข้ามไปใช้ setDoc อย่างเดียว */
 const refreshTok=()=>{try{u.getIdToken().then(t=>{tok=t}).catch(()=>{})}catch(e){}};refreshTok();setInterval(refreshTok,600000);
 const beacon=s=>{try{if(!tok||window.__SAVE_LOCK||(R9&&(R9.lost||(R9.ow&&R9.ow!==SESS)||(rdOK()&&!(Date.now()-(R9.okT||0)<90000)))))return;/* รอบ 112: ยิงตอนปิดหน้าได้เฉพาะเมื่อเซิร์ฟเวอร์เพิ่งยืนยันว่าเครื่องนี้เป็นเจ้าของเซฟไม่เกิน 90 วินาที แท็บเก่าที่ค้างไว้นานจึงยิงทับไม่ได้ *//* รอบ 112: ไม่ใช่เจ้าของเซฟแล้ว ห้ามส่งตอนปิดหน้า */if(rdOK()){const js=withDev(s),rj=JSON.stringify({js,sv:sv9(s),st:Math.max(0,st9(s)),dv:DEV,ow:SESS,t:{'.sv':'timestamp'}});if(new TextEncoder().encode(rj).length<=60000){R9.mySv=sv9(s);R9.mine.add(R9.mySv);if(R9.mySv>R9.maxMine)R9.maxMine=R9.mySv;fetch(TH267.base+'/saves/'+u.uid+'.json?auth='+encodeURIComponent(tok),{method:'PUT',keepalive:true,headers:{'Content-Type':'application/json'},body:rj}).catch(()=>{})}}/* รอบ 99: ปิดหน้าแล้วส่งเข้า Realtime Database ด้วย */if(rdOK())return;/* รอบ 112: ใช้ Realtime Database ได้ ไม่ยิง Firestore ตอนปิดหน้า เพราะตรวจเจ้าของเซฟไม่ได้ */const j=JSON.stringify({fields:{save:{stringValue:withDev(s)},t:{integerValue:String(Date.now())}}});if(new TextEncoder().encode(j).length>60000)return;
  fetch('https://firestore.googleapis.com/v1/projects/'+FIREBASE_CONFIG.projectId+'/databases/(default)/documents/users/'+u.uid+'?updateMask.fieldPaths=save&updateMask.fieldPaths=t',{method:'PATCH',keepalive:true,headers:{'Authorization':'Bearer '+tok,'Content-Type':'application/json'},body:j}).catch(()=>{})}catch(e){}};
 const exitFlush=()=>{try{if(typeof window.__SAVEFN==='function')window.__SAVEFN()}catch(e){}/* สั่งเกมบันทึกค่าล่าสุดก่อนทุกครั้ง (ตัวฟังปิดหน้าของเกมลงทะเบียนทีหลังตัวนี้ เดิมจึงส่งค่าเก่า 5 วินาทีที่แล้วขึ้นไป) */
  if(latest==null)return;const s=latest;if(body(s)===sent||!canPush(s))return;flush(true);beacon(s)};
 const arm=()=>{const d=C.urgent?1500:3000,/* รอบ 143: ความคืบหน้าส่งขึ้นเซิร์ฟเวอร์ภายใน 3 วินาที (เดิม 30) */at=Date.now()+d;if(timer&&timerAt<=at)return;if(timer)clearTimeout(timer);timerAt=at;timer=setTimeout(()=>{timer=null;timerAt=0;flush(false)},d)};/* ขั้นพลังเปลี่ยนส่งภายใน 1.5 วินาที ความคืบหน้าอื่นส่งทุก 30 วินาที (เดิมหน่วง 3 นาที) */
 let seenSave=cs;/* ฟังเอกสารเซฟบนเซิร์ฟเวอร์: ถ้ามีเครื่องอื่นเขียนเซฟใหม่ (รหัสเครื่องไม่ใช่ของเรา) ล็อกเครื่องนี้ไม่ให้เขียนทับ อ่านเพิ่มเฉพาะตอนมีคนเขียน */
 window.__SAVE_LOCK=0;
 try{if(typeof FB.fs.onSnapshot==='function')FB.fs.onSnapshot(ref,sn=>{try{if(sn.metadata&&sn.metadata.hasPendingWrites)return;const d=sn.exists()?sn.data():null,sv=d&&typeof d.save==='string'?d.save:null;if(sv==null||sv===seenSave)return;seenSave=sv;const n=stepOf(sv);if(n>C.srv)C.srv=n;let dv=null;try{dv=JSON.parse(sv).dev}catch(e){}const o1=owsJ9(sv);if(dv&&dv!==DEV&&o1!==SESS&&!mineS9(o1))fw9('fs');if(dv&&dv!==DEV&&!window.__SAVE_LOCK&&!rdOK()&&o1!==SESS&&!mineS9(o1)){window.__SAVE_LOCK=Date.now();window.__LOCKBY='fs';window.__LOCKWHY={w:'fs-snap',t:Date.now(),ow:String(o1).slice(0,8)}}}catch(e){}},()=>{})}catch(e){}/* รอบ 177: ล็อกจาก Firestore ติดรหัส fs (เดิมไม่มีรหัส ตัวปลดล็อกไม่แตะ ค้างจนออกจากเกม) *//* รอบ 112: ใช้ Realtime Database ได้ ให้ตัวตรวจเจ้าของเซฟตัดสินแทน เดิม Firestore ที่ส่งช้ามาถึงทีหลังทำให้เครื่องที่เล่นอยู่ล็อกผิดๆ */
 try{if(R9&&!R9.perm){let first=true;R9.m.onValue(R9.m.child(R9.ref,'sv'),sn=>{try{const v=sn.val();if(first){first=false;return}if(v==null||v===R9.mySv||R9.mine.has(v))return;if(R9.ow&&R9.ow!==SESS&&!mineS9(R9.ow))fa9();/* รอบ 110: เลขที่เครื่องนี้เคยส่งเอง (มาถึงช้า) ไม่นับเป็นเครื่องอื่น เดิมจำแค่เลขล่าสุด ส่งสองครั้งติดกันแล้วล็อกตัวเองผิดๆ เซฟหยุดเป็นชั่วโมง */
   if(typeof v==='number'&&v>R9.maxMine&&R9.ow&&R9.ow!==SESS&&!(mineS9(R9.ow)&&reclaim9())){if(v>C.sv)C.sv=v;if(!mineS9(R9.ow))fw9('rd');if(!window.__SAVE_LOCK){window.__SAVE_LOCK=Date.now();window.__LOCKBY='rd'}}/* รอบ 120: ล็อกเฉพาะเมื่อเจ้าของเซฟบนเซิร์ฟเวอร์เป็นรอบเล่นอื่นจริง *//* เครื่องอื่นเล่นต่อจากเซฟของเราไปไกลกว่า ล็อกเครื่องนี้ */
   else{C.overT=Date.now();setTimeout(()=>{try{if(!window.__SAVE_LOCK)flush('retry')}catch(e){}},1500)}/* เครื่องที่โหลดเซฟเก่าเขียนทับเซฟของเรา ส่งเซฟล่าสุดของเรากลับขึ้นไปทันที ไม่ล็อกตัวเอง */}catch(e){}},e=>{if(permE9(e))R9.perm=1})}}catch(e){}/* รอบ 99: เครื่องอื่นเขียนเซฟเข้า Realtime Database (เลขลำดับไม่ใช่ของเรา) ล็อกเครื่องนี้ไม่ให้เขียนทับ เหมือนตัวฟัง Firestore เดิม */
 try{if(R9&&!R9.perm){R9.m.onValue(R9.m.ref(R9.db,'.info/connected'),sn=>{R9.con=sn.val()===true},()=>{});if(typeof R9.m.runTransaction==='function')R9.m.onValue(R9.ref,()=>{},()=>{});/* เก็บสำเนาเซฟบนเซิร์ฟเวอร์ไว้ในตัวเชื่อม ธุรกรรมจะได้ไม่ต้องโหลดเซฟทั้งก้อนใหม่ทุกครั้ง */R9.m.onValue(R9.m.child(R9.ref,'ow'),sn=>{try{const v=sn.val();R9.ow=v;if(v===SESS){R9.owned=1;return}if(v&&!mineS9(v)){fw9('ow');if(Date.now()-FWT9>=12000)FC9=Date.now()}if(v&&R9.owned&&!R9.lost){if(mineS9(v)&&reclaim9())return;lose9()}}catch(e){}},e=>{if(permE9(e))R9.perm=1})}}catch(e){}/* รอบ 112: เครื่องอื่นเข้าเกมแล้วประกาศเป็นเจ้าของเซฟ เครื่องนี้หยุดบันทึกทันที ไม่ส่งเซฟเก่าทับ */
 C.own=()=>R9?{con:R9.con,owned:R9.owned,lost:R9.lost,me:R9.ow===SESS}:null;
 C.recon=w=>recon9(w);/* รอบ 182: ด่านตรวจในเกมสั่งต่อช่องสดใหม่ได้ */
 /* รอบ 135 (ผู้พัฒนาแจ้ง ผู้เล่นขึ้นล็อกเซฟตลอด ไม่ได้เล่นสองเครื่อง ของ หินวิญญาณ ขั้นพลังหาย): ล็อกแล้วเดิมค้างจนกว่าจะเข้าเกมใหม่ เล่นต่อไปเท่าไรก็ไม่บันทึก
    ตอนนี้ทุก 20 วินาทีระหว่างล็อก อ่านเซฟบนเซิร์ฟเวอร์ ถ้าเจ้าของเป็นเครื่องนี้หรือรอบเล่นก่อนของเบราว์เซอร์นี้ หรือไม่มีใครเขียนเซฟใหม่กว่าที่เครื่องนี้มี (เครื่องอื่นแค่เปิดค้างไว้ ไม่ได้เล่นต่อ)
    = ล็อกผิด ประกาศเป็นเจ้าของคืน ปลดล็อก แล้วส่งเซฟล่าสุดขึ้นทันที ความคืบหน้าในเครื่องที่เล่นอยู่ไม่หาย / ถ้าอีกเครื่องเขียนเซฟใหม่กว่าจริง ยังล็อกต่อ ไม่ทับของอีกเครื่อง */
 const SV0=Math.max(0,srvWins?svOf(cs||''):svOf(ls||''));C.unlockN=0;
 /* รอบ 177 (ผู้บงการแจ้ง: ผู้เล่นเครื่องเดียวออนไลน์อยู่แต่ล็อกเซฟค้าง เล่นต่อไม่ถูกบันทึก): ล็อกทุกแบบต้องหายเองได้
    ล็อกผิด = ปลดเอง (เดิม) / ล็อกจาก Firestore (fs) ตรวจกับ Firestore เมื่อฐานข้อมูลหลักใช้ไม่ได้ (เดิมไม่ตรวจเลย)
    ล็อกจริง (บนเซิร์ฟเวอร์มีเซฟใหม่กว่าจากรอบเล่นอื่น) = ถ้าผู้เล่นกำลังเล่นเครื่องนี้ (กดปุ่มหรือแตะจอใน 2 นาที) โหลดหน้าใหม่ให้เอง เกมจะดึงเซฟล่าสุดจากเซิร์ฟเวอร์แล้วบันทึกต่อได้
    เดิมบอกให้กด F10 ออกเอง ผู้เล่นไม่เข้าใจ เล่นต่อเป็นชั่วโมงโดยไม่ถูกบันทึก / กันโหลดวน: ไม่เกิน 2 ครั้งใน 30 นาที เกินนั้นแจ้งผู้เล่นและผู้พัฒนาแทน */
 /* รอบ 178: ตัดสินล็อกจริงหลังตรวจกับเซิร์ฟเวอร์ 3 ครั้งติดกัน (ทุก 5 วินาที ราว 10 ถึง 15 วินาที) กันเน็ตกระตุกแล้วหยุดเกมผิด
    อีกเครื่องเล่นอยู่จริง (เห็นรอบเล่นอื่นประกาศเป็นเจ้าของหรือเขียนเซฟใน 2 นาที) = หยุดเกมที่เครื่องนี้ (kick) ให้ผู้เล่นกดเลือกเอง ไม่โหลดเอง จึงไม่เตะกันวน
    ไม่มีใครเล่นอยู่แล้ว (เซฟใหม่กว่าเป็นของเก่าค้าง) = โหลดหน้าใหม่ให้เอง ได้เซฟล่าสุด (เดิมรอบ 177 รอให้ผู้เล่นกดปุ่มก่อน ตอนออโต้หรือนั่งสมาธิจึงค้างไม่บันทึก)
    โหลดเองครบ 2 ครั้งใน 30 นาทีแล้วยังล็อก = หยุดเกม (stuck) แจ้งผู้พัฒนา ไม่ปล่อยเล่นต่อแบบไม่ถูกบันทึก */
 const halt9=why=>{try{if(window.__HALTED)return;C.haltWhy=why;C.haltT=Date.now();if(typeof window.__HALT==='function')window.__HALT(why);else C.haltE='nofn'}catch(e){C.haltE=String((e&&e.message)||e).slice(0,40)}};
 const heal9=()=>{try{C.healWant=(C.healWant|0)+1;if(C.healGo||window.__HALTED||window.__FIXING||window.__FIXPUSH)return;
  const K='ipo_heal|'+u.uid;let L=[];try{L=JSON.parse(localStorage.getItem(K)||'[]');if(!Array.isArray(L))L=[]}catch(e){L=[]}L=L.filter(t=>Number.isFinite(t)&&Date.now()-t<1800000);if(L.length>=2){C.healBlk=(C.healBlk|0)+1;halt9('stuck');return}
  L.push(Date.now());try{localStorage.setItem(K,JSON.stringify(L))}catch(e){}C.healGo=Date.now();try{sessionStorage.setItem('ipo_healmsg','1')}catch(e){}try{if(typeof window.__HEALSAY==='function')window.__HEALSAY()}catch(e){}
  setTimeout(()=>{try{location.reload()}catch(e){C.healGo=0}},3500)}catch(e){C.healE=String((e&&e.message)||e).slice(0,40)}};
 const real9=()=>{C.lockReal=(C.lockReal|0)+1;C.realN=(C.realN|0)+1;if(C.realN<3)return;if(fwN9()>0)halt9('kick');else heal9()};/* ทางสำรอง Firestore */
 let last9=null;
 const unlock9=()=>{window.__SAVE_LOCK=0;window.__LOCKBY='';C.realN=0;C.unlockN++;C.unlockT=Date.now();try{if(typeof window.__SAVEFN==='function')window.__SAVEFN()}catch(e){}flush('retry');try{if(typeof window.__LOCKOFF==='function')window.__LOCKOFF()}catch(e){}};
 C.fw=()=>({n:fwN9(),w:C9F.w,all:C9F.n});let chkB9=0;
 const chk9=async()=>{if(chkB9)return;chkB9=Date.now();try{if(!window.__SAVE_LOCK||window.__HALTED||window.__DUP||window.__FIXPUSH||window.__FIXING){C.realN=0;return}if(Date.now()-(+window.__SAVE_LOCK||0)<10000)return;/* รอบ 178: รอ 10 วินาทีหลังล็อก ให้เครื่องที่เพิ่งเข้าเกมส่งเซฟแรกขึ้นไปก่อน เดิมตรวจเร็วแล้วเครื่องเก่าแย่งเจ้าของเซฟคืน เครื่องใหม่จึงถูกล็อกแทน */const lb=window.__LOCKBY;if(lb!=='ow'&&lb!=='rd'&&lb!=='fs')return;
   if(!R9||!rdOK()){if(lb!=='fs')return;const sn=await TO9(FB.fs.getDoc(ref),10000,'fb-timeout'),d=sn&&sn.exists()?sn.data():null,cs1=d&&typeof d.save==='string'?d.save:'',o1=owsJ9(cs1),b1=Math.max(SV0,R9?(R9.maxMine|0):0);
    if(!window.__SAVE_LOCK||window.__HALTED)return;if(cs1&&o1&&o1!==SESS&&!mineS9(o1)&&sv9(cs1)>b1){real9();return}unlock9();return}/* รอบ 177: ล็อก fs ตอนฐานข้อมูลหลักใช้ไม่ได้ */
   if(R9.perm)return;
   const live=!!R9.con;const v=live?((await TO9(R9.m.get(R9.ref),8000)).val()||{}):{ow:await rget9('ow'),sv:await rget9('sv')};const ow=typeof v.ow==='string'?v.ow:'',sv=Math.floor(+v.sv||0),base=Math.max(SV0,R9.maxMine|0);/* รอบ 142: ช่องสดหลุด อ่านผ่าน REST */
   if(!window.__SAVE_LOCK||window.__HALTED)return;const mine=!ow||ow===SESS||mineS9(ow);
   /* รอบ 178: เครื่องที่เข้าเกมล่าสุดเป็นเจ้าของเสมอ ถ้าเจ้าของคนใหม่ยังเขียนเซฟอยู่ เครื่องนี้หยุดเกม ไม่แย่งคืน (เดิมเทียบเลขเซฟของสองเครื่อง ซึ่งนับแยกกัน เครื่องเก่าที่เลขสูงกว่าแย่งเจ้าของคืน เครื่องใหม่ถูกล็อกแทน)
      เจ้าของคนใหม่ไม่เขียนเซฟแล้ว (รอบเล่นค้าง ปิดไปแล้ว) รอดู 20 วินาทีก่อน: ถ้าเซฟบนเซิร์ฟเวอร์ใหม่กว่า โหลดหน้าใหม่ให้ได้เซฟนั้น ถ้าไม่ใหม่กว่า ประกาศเป็นเจ้าของคืนแล้วบันทึกต่อ */
   if(!mine){const key=ow+'|'+sv;if(last9&&last9!==key&&last9.split('|')[0]===ow)fa9();last9=key;const age=Date.now()-(+window.__SAVE_LOCK||0);
    if(alive9()){C.realN=(C.realN|0)+1;C.lockReal=(C.lockReal|0)+1;if(C.realN>=2)halt9(sdN9(ow)?'tab':'kick');return}/* รอบ 180: เจ้าของใหม่เป็นแท็บที่เปิดทีหลังในเบราว์เซอร์เดียวกัน บอกว่าเปิดแท็บอื่น ไม่บอกว่าเครื่องอื่น */
    if(age<20000)return;if(sv>base){C.realN=(C.realN|0)+1;C.lockReal=(C.lockReal|0)+1;if(C.realN>=2)heal9();return}}
   C.realN=0;last9=null;
   if(live)await TO9(R9.m.update(R9.ref,{ow:SESS}),8000);else{const t=await tokW9();const r=await TO9(fetch(RURL9+'/ow.json?auth='+encodeURIComponent(t),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(SESS)}),12000,'rest-timeout');if(!r.ok)throw new Error('rest-'+r.status)}R9.lost=0;R9.owned=1;R9.rcl=0;unlock9()}catch(e){C.unlockE=String((e&&(e.code||e.message))||e).slice(0,40)}finally{chkB9=0}};
 setInterval(chk9,5000);
 try{if(R9&&!R9.perm){let hf=0;R9.m.onValue(R9.m.child(R9.ref,'hand'),sn=>{try{const v=sn.val();if(!hf){hf=1;R9.hand0=v;return}if(!v||v===SESS||v===R9.hand0)return;R9.hand0=v;if(R9.lost||window.__SAVE_LOCK)return;C.handN=(C.handN||0)+1;if(typeof window.__CLOUD_FLUSH==='function')window.__CLOUD_FLUSH(true)}catch(e){}},()=>{})}}catch(e){}/* รอบ 117: อีกเครื่องกำลังเข้าเกมและขอความคืบหน้าล่าสุด ส่งเซฟล่าสุดขึ้นไปทันที */
 C.dirty=()=>{try{return latest!=null&&body(latest)!==sent}catch(e){return false}};C.t0=Date.now();C.unc=()=>{try{return !!C.pend||!!C.inF||(latest!=null&&core(latest)!==sentCore)}catch(e){return false}};/* รอบ 182: ความคืบหน้าที่เซิร์ฟเวอร์ยังไม่ยืนยัน = กำลังส่งอยู่ หรือมีความคืบหน้าจริงที่ยังไม่ได้ส่ง (ไม่นับตำแหน่งเดินที่รอส่งรอบ 2 นาที) เดิมใช้ C.dirty ซึ่งเป็นเท็จระหว่างกำลังส่ง เน็ตช้าจนส่งไม่สำเร็จซ้ำๆ ตัวจับเวลาค้างส่งจึงเริ่มนับใหม่ทุกครั้ง ไม่เคยเตือนและไม่เคยตัดออก */
 C.rd=()=>R9?{ok:!R9.perm,perm:R9.perm,err:R9.err,okT:R9.okT,n:R9.n,lastFs:R9.lastFs,tx:R9.txErr||'',con:R9.con,noTx:R9.noTx||0,ack:R9.ackN||0,late:R9.lateOld||0,hi:R9.hiSv||0,reW:R9.reW||'',permE:R9.permE||'',fbN:R9.fbN||0,fbE:R9.fbE||'',restN:R9.restN||0,restE:R9.restE||'',reN:R9.reN||0,skip:C.skip||'',fq:window.__FS_QUOTA?1:0,q:window.__QUOTA_FULL?1:0}:{ok:false,perm:0,err:'noinit',okT:0,n:0,lastFs:0};
 window.__CLOUD_FLUSH=r=>{try{if(typeof window.__SAVEFN==='function')window.__SAVEFN()}catch(e){}try{return Promise.resolve(flush(r?'retry':true))}catch(e){return Promise.resolve()}};/* ใช้ตอนกดออกจากระบบ (ส่งเซฟล่าสุดให้เสร็จก่อนออก) และตัวซ่อมของเกม (r=true ส่งซ้ำแม้เนื้อเซฟเท่าเดิม) */
 const orig=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){let er=null;try{orig.call(this,k,v)}catch(e){er=e}/* เขียนในเครื่องล้มเหลว (พื้นที่เต็ม) ยังต้องส่งขึ้นเซิร์ฟเวอร์ แล้วค่อยโยนข้อผิดพลาดต่อให้เกมรู้ */if(this===localStorage&&k===KEY){latest=v;try{const n9=Date.now();if(n9-(C.scT||0)>2500){C.scT=n9;const sc9=monoSc(v)+itemSc(v)+wOf(v)/1e6;if(C.sc0!=null&&sc9>C.sc0+.5)C.urgent=n9;C.sc0=sc9}}catch(e){}arm()}/* รอบ 96: วิชา ระดับหลอม จารึก หลอมกาย หรือทรัพย์สินก้อนใหญ่เพิ่มขึ้น ส่งเซฟขึ้นเซิร์ฟเวอร์ภายใน 1.5 วินาที ไม่รอ 30 วินาที */if(er)throw er};
 addEventListener('pagehide',exitFlush);addEventListener('beforeunload',exitFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)exitFlush()});
}

//#endregion [loader 000050]

//#region [loader 000060] รอบ 188: รอชุดเสียงเสริมไม่เกิน 5 วินาที | start vals errTh E('l_new').onclick= E('l_in').onclick=
async function start(email,name){/* กันเกมเริ่มซ้อนสองรอบในหน้าเดียว (เข้าระบบอัตโนมัติกำลังทำงานอยู่ แล้วผู้เล่นกดเข้าสู่ระบบซ้ำ) เดิมทำให้มีเกมสองชุด เสียงพูดซ้อน แชทขึ้นสองครั้ง และขึ้นว่าบัญชีเล่นอยู่เครื่องอื่น */if(window.__STARTING&&Date.now()-window.__STARTING<20000){try{msg('กำลังเข้าสู่ระบบอยู่ รอสักครู่')}catch(e){}return}window.__STARTING=Date.now();const myStart=window.__STARTID=(window.__STARTID||0)+1;try{curMail=String(email||'').trim().toLowerCase();window.__ACC=email;window.__EMAIL=email;window.__NAME=name;window.__NAMESRC=String(window.__NAMESRC0||'typed');window.__NAMESRC0='';window.__KEY='ipo1_'+email;try{sessionStorage.setItem('ipo_sess',email)}catch(e){}try{const rm=E('l_rem'),kn9=/^(srv|new|local)$/.test(window.__NAMESRC)&&nmOk9(name)?name:locN9(email)||name;/* รอบ 277: ชื่อสำรองหรือชื่อที่พิมพ์โดยยังไม่ได้เทียบกับบัญชี ห้ามทับชื่อจริงที่เครื่องนี้จำไว้ */if(!rm||rm.checked)localStorage.setItem('ipo_rem',JSON.stringify({m:email,n:kn9}));else localStorage.removeItem('ipo_rem');localStorage.setItem('ipo_pre',JSON.stringify({m:email,n:kn9}))}catch(e){}
 if(CLOUD)await cloudStart(email,name);if(window.__STARTID!==myStart)return;/* มีการกดเข้าสู่ระบบใหม่ระหว่างรอ รอบเก่าเลิก ไม่เปิดเกมซ้อน */if(window.__GAME_OK)return;
 try{const X=window.__SFXX;if(X&&!X.t1){const t9=Date.now();let said=0;while(!X.t1&&Date.now()-t9<5000){if(!said&&Date.now()-t9>400){said=1;try{msg('กำลังเตรียมชุดเสียงจริงใหม่ รอสักครู่')}catch(e){}}await new Promise(r=>setTimeout(r,100))}}}catch(e){}if(window.__STARTID!==myStart||window.__GAME_OK)return;/* รอบ 188: รอชุดเสียงเสริมไม่เกิน 5 วินาที */try{const X=window.__SFXX189;if(X&&!X.t1){const t9=Date.now();let lt=0;while(!X.t1&&Date.now()-t9<45000){if(Date.now()-lt>4000){lt=Date.now();try{msg('กำลังเตรียมเสียงประจำการกระทำและไอเทม '+(X.pc|0)+' เปอร์เซ็นต์ รอสักครู่')}catch(e){}}await new Promise(r=>setTimeout(r,120))}}}catch(e){}if(window.__STARTID!==myStart||window.__GAME_OK)return;/* รอบ 189: รอชุดเสียงประจำ (กฎหมวด 30) ไม่เกิน 45 วินาที ครั้งต่อไปอ่านจากเครื่อง */

 E('login').hidden=true;E('app').hidden=false;E('l_out').hidden=false;const g=document.createElement('script'),hk9='_ipo'+Math.random().toString(36).slice(2)+Date.now().toString(36);/* รอบ 237: ส่งช่องส่วนตัว PV9 ให้โค้ดเกมผ่านชื่อสุ่มที่ใช้ครั้งเดียวแล้วลบทันที */window.__gmv=GMX;window[hk9]=PV9;g.textContent='(function(){const PV9=window["'+hk9+'"];try{delete window["'+hk9+'"]}catch(e){window["'+hk9+'"]=undefined}const GMV=window.__gmv;try{delete window.__gmv}catch(e){window.__gmv=undefined}\n'+E('game').textContent+'\n})();';document.body.appendChild(g);try{delete window[hk9]}catch(e){}try{delete window.__gmv}catch(e){}setTimeout(()=>{if(!window.__GAME_OK)fatal('เกมโหลดไม่สำเร็จ')},300)}catch(e){window.__STARTING=0;E('login').hidden=false;E('app').hidden=true;
 /* รอบ 182 (เกมออนไลน์มืออาชีพ): เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ตอนเข้าเกม ลองใหม่ให้เอง เว้น 3 5 10 15 20 30 วินาที บอกผู้เล่นทุกครั้ง กดเข้าสู่ระบบเองได้ตลอด */
 if(e&&e.retry&&!window.__GAME_OK){const n9=window.__RETRY9=(window.__RETRY9|0)+1,d9=[3,5,10,15,20,30][Math.min(5,n9-1)];msg('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ เกมจะลองใหม่ให้เองใน '+d9+' วินาที ครั้งที่ '+n9+' หรือกดเข้าสู่ระบบเองก็ได้');clearTimeout(window.__RETRY9T);window.__RETRY9T=setTimeout(()=>{try{if(!window.__GAME_OK&&!(window.__STARTING&&Date.now()-window.__STARTING<20000))start(email,name)}catch(x){}},d9*1000);return}
 msg('เริ่มเกมไม่สำเร็จ '+e.message)}}
const vals=()=>({name:E('l_name').value.trim(),mail:E('l_mail').value.trim().toLowerCase(),pw:E('l_pass').value});
const errTh=e=>{const c=(e&&e.code)||'';if(c==='auth/email-already-in-use')return 'อีเมลนี้มีบัญชีแล้ว กดเข้าสู่ระบบ';if(c==='auth/weak-password')return 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว';if(c==='auth/invalid-email')return 'อีเมลไม่ถูกต้อง';if(c==='auth/network-request-failed')return 'ต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่';if(c==='auth/operation-not-allowed')return 'เซิร์ฟเวอร์ยังไม่เปิดการล็อกอินด้วยอีเมลและรหัสผ่าน';if(c==='auth/too-many-requests')return 'ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่';if(c==='auth/invalid-credential'||c==='auth/wrong-password'||c==='auth/user-not-found')return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';return 'เกิดข้อผิดพลาด '+(c||(e&&e.message)||'')};
E('l_new').onclick=async()=>{const v=vals();if(v.name.length<2)return msg('กรุณาใส่ชื่อตัวละคร อย่างน้อย 2 ตัวอักษร');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.mail))return msg('อีเมลไม่ถูกต้อง');if(v.pw.length<6)return msg('รหัสผ่านต้องมีอย่างน้อย '+6+' ตัว');
 {const sx9=document.querySelector('input[name="l_sex"]:checked');if(!sx9||(sx9.value!=='m'&&sx9.value!=='f'))return msg('กรุณาเลือกเพศของตัวละคร ชายหรือหญิง');window.__NEWSEX=sx9.value}/* รอบ 142: เพศตัวละคร */
 if(CLOUD){if(!FB)return msg('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรีเฟรชหน้า');try{const cr=await FB.au.createUserWithEmailAndPassword(FB.auth,v.mail,v.pw);await FB.fs.setDoc(FB.fs.doc(FB.db,'users',cr.user.uid),{name:v.name,email:v.mail,t:0},{merge:true});msg('สร้างบัญชีสำเร็จ');window.__NEWACC=1;pwAuthed=true;window.__NAMESRC0='new';start(v.mail,v.name)}catch(e){msg(errTh(e))}return}
 const a=accs();if(a[v.mail])return msg('อีเมลนี้มีบัญชีแล้ว กดเข้าสู่ระบบ');const salt=Math.random().toString(36).slice(2)+Date.now().toString(36);a[v.mail]={name:v.name,salt,hash:await hs(v.pw,salt)};if(!put(a))return msg('บันทึกบัญชีไม่ได้ เบราว์เซอร์ปิดการเก็บข้อมูล');msg('สร้างบัญชีสำเร็จ');window.__NEWACC=1;pwAuthed=true;window.__NAMESRC0='new';start(v.mail,v.name)};
/* รอบ 277 (ผู้บงการอนุญาต 24 ธ.ค. 2569 05:04): อีเมลกับรหัสผ่านถูก = เข้าเกมได้ ชื่อเว้นว่างหรือพิมพ์ผิดก็เข้าได้ เกมใช้ชื่อจริงของบัญชีแล้วบอกชื่อที่ถูก
   เดิมชื่อผิดตัวเดียวก็ถูกปฏิเสธ และข้อความไม่บอกว่าผิดที่ชื่อ (B277-03) บัญชีที่ไม่มีชื่อจริง: ใช้ชื่อในเซฟ แล้วชื่อที่พิมพ์ ไม่มีชื่อที่ไหนเลยจึงขอชื่อ */
const enter9=(v,nm,src)=>{try{E('l_name').value=nm}catch(e){}msg(v.name&&nmOk9(nm)&&nm.toLowerCase()!==v.name.toLowerCase()?'ชื่อที่ถูกคือ '+nm+' กำลังเข้าเกม':'');window.__NMTY=v.name;/* คำทักตอนเข้าเกมใช้บอกชื่อที่ถูก เพราะข้อความหน้านี้ถูกแทนหรือถูกซ่อนก่อนอ่านจบ */pwAuthed=true;window.__NAMESRC0=src;start(v.mail,nm)};
E('l_in').onclick=async()=>{const v=vals();if(!v.mail||!v.pw)return msg('กรุณาใส่อีเมลและรหัสผ่านให้ครบ');
 if(CLOUD){if(!FB)return msg('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรีเฟรชหน้า');try{const cr=await TO(FB.au.signInWithEmailAndPassword(FB.auth,v.mail,v.pw),15000);let d=null,rd=0;try{const sn=await TO(FB.fs.getDoc(FB.fs.doc(FB.db,'users',cr.user.uid)),6000);d=sn.exists()?sn.data():null;rd=1}catch(e){}
  if(d&&nmOk9(d.name))return enter9(v,d.name.trim(),'srv');
  let sn9='';try{sn9=d&&typeof d.save==='string'?(JSON.parse(d.save)||{}).pname:''}catch(e){}if(nmOk9(sn9))return enter9(v,sn9.trim(),'typed');if(v.name.length>=2)return enter9(v,v.name,'typed');
  const an9=d&&typeof d.name==='string'?d.name.trim():'';if(!rd||an9.length>=2)return enter9(v,an9||'ผู้ฝึกตน','none');
  try{await FB.au.signOut(FB.auth)}catch(e){}try{E('l_name').focus()}catch(e){}return msg('บัญชีนี้ยังไม่มีชื่อ ใส่ชื่อตัวละคร 2 ตัวอักษรขึ้นไป แล้วกดเข้าสู่ระบบ')}catch(e){msg(errTh(e))}return}
 const ac=accs()[v.mail];if(!ac||!(await pwOk(ac,v.mail,v.pw)))return msg('อีเมลหรือรหัสผ่านไม่ถูกต้อง');enter9(v,String(ac.name||v.name||'ผู้ฝึกตน'),'local')};
window.__RENAME=async nm=>{try{nm=String(nm||'').trim();if(nm.length<2)return 'ชื่อสั้นเกินไป';
 if(CLOUD){const u=FB&&FB.auth&&FB.auth.currentUser;if(!u)return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง';await FB.fs.setDoc(FB.fs.doc(FB.db,'users',u.uid),{name:nm},{merge:true})}
 else{const a=accs(),k=curMail;if(!a[k])return 'ไม่พบบัญชีในเครื่องนี้';a[k].name=nm;if(!put(a))return 'บันทึกไม่ได้ เบราว์เซอร์ปิดการเก็บข้อมูล'}
 window.__NAME=nm;window.__NAMESRC='srv';try{['ipo_rem','ipo_pre'].forEach(k=>{const o=JSON.parse(localStorage.getItem(k)||'null');if(o&&o.m){o.n=nm;localStorage.setItem(k,JSON.stringify(o))}})}catch(e){}
 return ''}catch(e){return 'เปลี่ยนชื่อไม่สำเร็จ '+((e&&e.code)||(e&&e.message)||'')}}; /* รอบ 17: บัตรเปลี่ยนชื่อ เรียกจากตัวเกม คืนข้อความผิดพลาด หรือว่างถ้าสำเร็จ */

//#endregion [loader 000060]

//#region [loader 000070] รอบ 193 (29 พ.ย. 2569): เปลี่ยนรหัสผ่าน และลืมรหัสผ่าน ฟรี ไม่ต้องซื้อ หน้าเข้าสู่ระ…
/* ===== รอบ 193 (29 พ.ย. 2569): เปลี่ยนรหัสผ่าน และลืมรหัสผ่าน ฟรี ไม่ต้องซื้อ =====
   หน้าเข้าสู่ระบบ: ปุ่ม l_fgt ส่งลิงก์ตั้งรหัสผ่านใหม่ (Firebase sendPasswordResetEmail ภาษาไทย) ไปที่อีเมลในช่องอีเมล
   ในเกม (ปุ่ม Shift ขีดกลาง เรียกผ่าน window.__PW193):
     chg(รหัสตอนนี้, รหัสใหม่, เรียกกลับเมื่อผลมาช้า) = ยืนยันตัวตนใหม่ด้วยรหัสตอนนี้ (reauthenticateWithCredential) แล้ว updatePassword คืนข้อความว่างเมื่อสำเร็จ
     mail(อีเมล) ไม่ใส่อีเมล = อีเมลของบัญชีที่เข้าอยู่ คืน {ok, msg} / who() อีเมลของบัญชี / st() สถานะ (ไม่มีรหัสผ่าน) / unstick() ปลดสถานะค้างเกิน 60 วินาที
   กันกดซ้ำ: อีเมลเดียวกันห่างกัน 60 วินาที เครื่องเดียวกันไม่เกิน 5 ครั้งใน 10 นาที (ที่เก็บในเครื่อง ipo_pwr193) ไม่เก็บรหัสผ่านไว้ที่ไหน ไม่จดลงบันทึก
   เปลี่ยนรหัสในเกมแล้ว เครื่องนี้เล่นต่อได้ (เซิร์ฟเวอร์ให้บัตรผ่านชุดใหม่) เครื่องอื่นที่จำการเข้าสู่ระบบไว้ต้องเข้าใหม่ด้วยรหัสใหม่ (Firebase ยกเลิกบัตรผ่านเดิม)
   ลิงก์กลับเข้าเกมหลังตั้งรหัส (continue URL) ใช้เมื่อโดเมนเกมอยู่ในรายชื่อที่ Firebase อนุญาต ไม่อยู่ ส่งแบบไม่มีลิงก์กลับแทนเอง */
try{
 const PW9={busy:0,bt:0,mailBusy:0,mbt:0,ok:0,fail:0,mailOk:0,mailFail:0,late:0,lateOk:0,noCu:0,err:'',t:0,fix:0};
 const RK9='ipo_pwr193',MRE9=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
 const code9=e=>String((e&&(e.code||e.message))||e||'');
 const rl9=()=>{try{const o=JSON.parse(localStorage.getItem(RK9)||'null');if(o&&typeof o==='object'&&o.m&&typeof o.m==='object'&&Array.isArray(o.a))return o}catch(e){}return{m:{},a:[]}};
 const rlPut9=o=>{try{const n=Date.now();o.a=o.a.filter(t=>Number.isFinite(t)&&n-t<600000&&n>=t).slice(-20);Object.keys(o.m).forEach(k=>{const t=+o.m[k]||0;if(!(n-t<86400000&&n>=t))delete o.m[k]});localStorage.setItem(RK9,JSON.stringify(o))}catch(e){}};
 const err9=(e,w)=>{const c=code9(e),M=w==='mail';
  if(c==='timeout')return M?'เซิร์ฟเวอร์ตอบช้า อีเมลอาจส่งไปแล้ว รอดูในกล่องจดหมายและจดหมายขยะสักครู่ก่อนกดส่งใหม่':'เซิร์ฟเวอร์ตอบช้า ยังไม่ได้เปลี่ยนรหัสผ่าน ลองใหม่อีกครั้ง';
  if(/user-mismatch/.test(c))return 'บัญชีที่ยืนยันไม่ตรงกับบัญชีที่เข้าอยู่ กด F10 ออกจากระบบ แล้วเข้าใหม่';
  if(/wrong-password|invalid-credential|invalid-login-credentials/.test(c))return 'รหัสผ่านที่ใช้อยู่ตอนนี้ไม่ถูกต้อง ถ้าจำไม่ได้ ให้เลือก ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมล';
  if(/user-not-found/.test(c))return M?'ไม่พบบัญชีที่ใช้อีเมลนี้ ตรวจตัวสะกดอีเมลอีกครั้ง ต้องเป็นอีเมลเดียวกับตอนสร้างบัญชี':'ไม่พบบัญชีนี้บนเซิร์ฟเวอร์ กด F10 ออกจากระบบ แล้วเข้าใหม่';
  if(/user-disabled/.test(c))return 'บัญชีนี้ถูกระงับ แจ้งผู้พัฒนาเกม';
  if(/too-many-requests/.test(c))return M?'ขอบ่อยเกินไป เซิร์ฟเวอร์พักไว้ชั่วคราว รอสักครู่แล้วลองใหม่':'ใส่รหัสผ่านผิดหลายครั้งเกินไป เซิร์ฟเวอร์พักไว้ชั่วคราว รอสักครู่แล้วลองใหม่';
  if(/quota-exceeded/.test(c))return 'วันนี้เซิร์ฟเวอร์ส่งอีเมลตั้งรหัสใหม่ครบจำนวนแล้ว ลองใหม่พรุ่งนี้';
  if(/invalid-email|missing-email/.test(c))return 'อีเมลไม่ถูกต้อง ตรวจตัวสะกดอีกครั้ง';
  if(/weak-password/.test(c))return 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว';
  if(/password-does-not-meet-requirements/.test(c))return 'รหัสผ่านใหม่ยังไม่ผ่านกฎของเซิร์ฟเวอร์ ลองตั้งให้ยาวขึ้น และผสมตัวอักษรกับตัวเลข';
  if(/requires-recent-login|user-token-expired|invalid-user-token|token-expired/.test(c))return 'การเข้าสู่ระบบในเครื่องนี้หมดอายุ กด F10 ออกจากระบบ แล้วเข้าใหม่ จึงจะเปลี่ยนรหัสได้';
  if(/network-request-failed|offline/.test(c))return 'ต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่';
  if(/operation-not-allowed/.test(c))return 'เซิร์ฟเวอร์ยังไม่เปิดการเข้าสู่ระบบด้วยอีเมลและรหัสผ่าน แจ้งผู้พัฒนาเกม';
  return (M?'ส่งอีเมลไม่สำเร็จ':'เปลี่ยนรหัสผ่านไม่สำเร็จ')+' รหัสข้อผิดพลาด '+(c.replace(/^auth\//,'').slice(0,40)||'ไม่ทราบ')};
 const who9=()=>{try{if(CLOUD){const u=FB&&FB.auth&&FB.auth.currentUser;return u&&u.email?String(u.email).toLowerCase():''}}catch(e){return ''}return String(curMail||'')};
 const mail9=async em=>{let R=null;try{em=String(em==null?'':em).trim().toLowerCase();if(!em)em=who9();
   if(!em)return{ok:0,msg:'ใส่อีเมลที่ใช้สมัครเกมในช่องอีเมลก่อน แล้วกดปุ่ม ลืมรหัสผ่าน อีกครั้ง'};
   if(!MRE9.test(em)||em.length>120)return{ok:0,msg:'อีเมลไม่ถูกต้อง ตรวจตัวสะกดอีกครั้ง'};
   if(!CLOUD)return{ok:0,msg:'โหมดเก็บในเครื่อง ส่งอีเมลตั้งรหัสใหม่ไม่ได้'};
   if(!FB)return{ok:0,msg:'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรีเฟรชหน้า'};
   if(PW9.mailBusy)return{ok:0,msg:'กำลังส่งคำขออยู่ รอสักครู่'};
   R=rl9();const n=Date.now(),l=+R.m[em]||0;
   if(l&&n>=l&&n-l<60000)return{ok:0,msg:'เพิ่งส่งไปที่อีเมลนี้เมื่อ '+Math.max(1,Math.round((n-l)/1000))+' วินาทีก่อน รออีก '+Math.max(1,Math.ceil((60000-(n-l))/1000))+' วินาทีค่อยส่งใหม่ ระหว่างนี้ดูในกล่องจดหมายและจดหมายขยะ'};
   if(R.a.filter(t=>n>=t&&n-t<600000).length>=5)return{ok:0,msg:'เครื่องนี้ขอส่งอีเมลครบ 5 ครั้งใน 10 นาทีแล้ว รอสักครู่แล้วลองใหม่'};
   PW9.mailBusy=1;PW9.mbt=n;
   try{try{FB.auth.languageCode='th'}catch(e){}
    let sent=0;
    if(!PW9.noCu){try{await TO(FB.au.sendPasswordResetEmail(FB.auth,em,{url:String(location.href).split('#')[0].split('?')[0]}),20000);sent=1}catch(e){if(!/continue-uri|unauthorized-domain/.test(code9(e)))throw e;PW9.noCu=1}}/* โดเมนเกมยังไม่อยู่ในรายชื่อที่อนุญาต ส่งแบบไม่มีลิงก์กลับเข้าเกม */
    if(!sent)await TO(FB.au.sendPasswordResetEmail(FB.auth,em),20000);
    R.m[em]=Date.now();R.a.push(Date.now());rlPut9(R);PW9.mailOk++;PW9.t=Date.now();
    return{ok:1,msg:'ส่งคำขอแล้ว ถ้า '+em+' เป็นอีเมลที่ใช้สมัครเกม จะได้รับอีเมลตั้งรหัสผ่านใหม่ภายในไม่กี่นาที จาก noreply@wongtragoon-6123.firebaseapp.com ถ้าไม่เจอให้ดูในจดหมายขยะ เปิดลิงก์ในอีเมลฉบับล่าสุด (ลิงก์ใช้ได้ 1 ชั่วโมง ใช้ได้ครั้งเดียว) ตั้งรหัสผ่านใหม่อย่างน้อย 6 ตัว แล้วเข้าเกมด้วยรหัสใหม่ ห้ามส่งลิงก์นั้นให้ใคร',em}}
   catch(e){PW9.mailFail++;PW9.err=code9(e).slice(0,40);if(code9(e)==='timeout'){R.m[em]=Date.now();R.a.push(Date.now());rlPut9(R)}return{ok:0,msg:err9(e,'mail')}}
   finally{PW9.mailBusy=0}}catch(e){PW9.mailBusy=0;PW9.mailFail++;return{ok:0,msg:'ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง'}}};
 const chg9=async(cur,nw,onLate)=>{try{cur=typeof cur==='string'?cur:'';nw=typeof nw==='string'?nw:'';
   if(!cur)return 'ยังไม่ได้ใส่รหัสผ่านที่ใช้อยู่ตอนนี้';
   if(nw.length<6)return 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว';
   if(nw.length>100)return 'รหัสผ่านใหม่ยาวเกินไป ไม่เกิน 100 ตัว';
   if(nw!==nw.trim())return 'รหัสผ่านใหม่ห้ามขึ้นต้นหรือลงท้ายด้วยช่องว่าง';
   if(nw===cur)return 'รหัสใหม่ต้องไม่เหมือนรหัสเดิม';
   if(PW9.busy)return 'กำลังเปลี่ยนรหัสผ่านอยู่ รอสักครู่';
   PW9.busy=1;PW9.bt=Date.now();
   try{
    if(!CLOUD){const k=curMail,a=accs();if(!a[k])return 'ไม่พบบัญชีในเครื่องนี้';if(!(await pwOk(a[k],k,cur)))return 'รหัสผ่านที่ใช้อยู่ตอนนี้ไม่ถูกต้อง';const b=accs();if(!b[k])return 'ไม่พบบัญชีในเครื่องนี้';b[k].hash=await hs(nw,b[k].salt);if(!put(b))return 'บันทึกรหัสใหม่ไม่ได้ เบราว์เซอร์ปิดการเก็บข้อมูล';PW9.ok++;PW9.t=Date.now();return ''}/* โหมดเก็บในเครื่อง (ไม่ได้ใช้ตอนออนไลน์) */
    if(!FB)return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง';
    const u=FB.auth.currentUser;if(!u||!u.email)return 'ยังไม่ได้เข้าสู่ระบบบนเซิร์ฟเวอร์ กด F10 ออกจากระบบ แล้วเข้าใหม่';
    await TO(FB.au.reauthenticateWithCredential(u,FB.au.EmailAuthProvider.credential(u.email,cur)),20000);
    let late=0;const p=FB.au.updatePassword(u,nw);
    p.then(()=>{if(!late)return;PW9.lateOk++;PW9.ok++;PW9.t=Date.now();try{if(typeof onLate==='function')onLate('')}catch(e){}},e=>{if(!late)return;PW9.fail++;PW9.err=code9(e).slice(0,40);try{if(typeof onLate==='function')onLate(err9(e,'chg'))}catch(x){}});/* ผลมาหลังหมดเวลารอ บอกผู้เล่นทีหลัง ไม่ปล่อยให้เข้าใจผิดว่ารหัสเดิมยังใช้ได้ */
    try{await TO(p,25000)}catch(e){if(code9(e)!=='timeout')throw e;late=1;PW9.late++;return 'เซิร์ฟเวอร์ตอบช้า ยังไม่รู้ว่าเปลี่ยนรหัสสำเร็จไหม ถ้าสำเร็จเกมจะบอกเอง ถ้าไม่มีเสียงบอก ครั้งหน้าลองเข้าสู่ระบบด้วยรหัสใหม่ก่อน ถ้าไม่ได้ให้ใช้รหัสเดิม'}
    PW9.ok++;PW9.t=Date.now();return ''}
   catch(e){PW9.fail++;PW9.err=code9(e).slice(0,40);return err9(e,'chg')}
   finally{PW9.busy=0;PW9.bt=0}}catch(e){PW9.busy=0;PW9.bt=0;PW9.fail++;return 'เปลี่ยนรหัสผ่านไม่สำเร็จ ลองใหม่อีกครั้ง'}};
 const st9=()=>({busy:PW9.busy,bt:PW9.bt,mailBusy:PW9.mailBusy,mbt:PW9.mbt,ok:PW9.ok,fail:PW9.fail,mailOk:PW9.mailOk,mailFail:PW9.mailFail,late:PW9.late,lateOk:PW9.lateOk,noCu:PW9.noCu,err:PW9.err,t:PW9.t,fix:PW9.fix,cloud:CLOUD?1:0,fb:FB?1:0});
 const unstick9=()=>{let n=0;const t=Date.now();if(PW9.busy&&!(t-PW9.bt<60000)){PW9.busy=0;PW9.bt=0;n++}if(PW9.mailBusy&&!(t-PW9.mbt<60000)){PW9.mailBusy=0;n++}PW9.fix+=n;return n};
 window.__PW193=Object.freeze({chg:chg9,mail:mail9,who:who9,st:st9,unstick:unstick9});
 const fg9=E('l_fgt');
 if(fg9)fg9.onclick=async()=>{if(fg9.getAttribute('aria-busy')==='true')return;fg9.setAttribute('aria-busy','true');
  try{const em=String(E('l_mail').value||'').trim().toLowerCase();
   if(!em){msg('ใส่อีเมลที่ใช้สมัครเกมในช่องอีเมลก่อน แล้วกดปุ่ม ลืมรหัสผ่าน อีกครั้ง');try{E('l_mail').focus()}catch(e){}return}
   if(!MRE9.test(em)){msg('อีเมลไม่ถูกต้อง ตรวจตัวสะกดอีกครั้ง');try{E('l_mail').focus()}catch(e){}return}
   msg('กำลังส่งคำขอตั้งรหัสผ่านใหม่ไปที่ '+em+' รอสักครู่');
   const r=await mail9(em);msg(r&&typeof r.msg==='string'?r.msg:'ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง');
   if(r&&r.ok){try{let p=null;try{p=JSON.parse(localStorage.getItem('ipo_pre')||'null')}catch(e){}if(!p||typeof p!=='object')p={};p.m=em;const nm=String(E('l_name').value||'').trim();if(nm)p.n=nm;localStorage.setItem('ipo_pre',JSON.stringify(p))}catch(e){}}/* จำอีเมลไว้ กลับมาหลังตั้งรหัสใหม่ ช่องอีเมลกรอกให้แล้ว */
  }catch(e){msg('ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง')}finally{fg9.removeAttribute('aria-busy')}};
}catch(e){try{console.error('R193 รหัสผ่าน',e)}catch(x){}}

//#endregion [loader 000070]

//#region [loader 000080] รอบ 194 (30 พ.ย. 2569): หน้าเกมรับลิงก์ในอีเมลเอง (ตั้งรหัสผ่านใหม่ ยืนยันอีเมล คืนอ…
/* ===== รอบ 194 (30 พ.ย. 2569): หน้าเกมรับลิงก์ในอีเมลเอง (ตั้งรหัสผ่านใหม่ ยืนยันอีเมล คืนอีเมลเดิม) =====
   ผู้บงการแจ้ง: ทำรีเซ็ตรหัสผ่านไม่ได้ เพราะเว็บที่ส่งไปไม่ได้เชื่อมกับเซิร์ฟเวอร์
   ต้นเหตุ: ลิงก์ในอีเมลรอบ 193 พาไปหน้าตั้งรหัสของ Firebase (wongtragoon-6123.firebaseapp.com) ซึ่งเป็นคนละหน้ากับเกม ผู้บงการใช้ตั้งรหัสไม่ได้ (ทดสอบหน้านั้นด้วยลิงก์ปลอมแล้ว โหลดได้และตอบจากเซิร์ฟเวอร์ แต่ทดสอบด้วยตัวอ่านหน้าจอจริงจากที่นี่ไม่ได้ จึงให้หน้าเกมรับลิงก์เองแทน)
   ทางแก้: หน้าเกมอ่าน ?mode=...&oobCode=... เอง ตั้งรหัสผ่านใหม่ผ่านการเชื่อมต่อ Firebase ชุดเดียวกับเกม (verifyPasswordResetCode แล้ว confirmPasswordReset) แล้วเข้าเกมให้ทันที
   ต้องตั้ง Firebase Console > Authentication > Templates > แก้แม่แบบ > customize action URL = https://wongtragoon11.github.io/wongtragoon/ ลิงก์ในอีเมลทุกฉบับจึงเปิดหน้าเกมนี้ (ยังไม่ตั้ง ลิงก์ยังไปหน้าของ Firebase ซึ่งใช้ได้ตามเดิม)
   รหัสในลิงก์ (oobCode) เก็บในที่เก็บของแท็บนี้ ipo_oob194 ไม่เกิน 1 ชั่วโมง กันรีเฟรชแล้วหาย ลบทันทีที่ใช้เสร็จ ยกเลิก หรือลิงก์ใช้ไม่ได้ และล้างที่อยู่หน้าเว็บไม่ให้รหัสค้าง
   ไม่เก็บรหัสผ่านไว้ที่ไหน ไม่จดลงบันทึก ช่องรหัสผ่านถูกล้างทันทีที่จบหรือยกเลิก ระหว่างหน้านี้ทำงาน ไม่เข้าเกมอัตโนมัติจากการจำการเข้าสู่ระบบ
   ตัวอ่านหน้าจอ: ย้ายโฟกัสก่อน แล้วค่อยใส่ข้อความแจ้งเตือน (role alert) ข้อความจึงต่อท้ายชื่อช่อง ไม่ถูกตัดกลางประโยค */
try{
 const PR9={on:0,mode:'',code:'',em:'',busy:0,bt:0,st:'',ok:0,fail:0,verN:0,setN:0,late:0,err:'',t:0,fix:0,src:''};
 const SK9='ipo_oob194',MODES9=['resetPassword','verifyEmail','recoverEmail','verifyAndChangeEmail','signIn','revertSecondFactorAddition'];
 const cd9=e=>String((e&&(e.code||e.message))||e||'');
 const parse9=q=>{try{const p=new URLSearchParams(String(q==null?'':q).replace(/^[?#]/,''));const m=String(p.get('mode')||''),c=String(p.get('oobCode')||'');if(!m||!c||c.length>2000||!/^\S+$/.test(c))return null;return{mode:MODES9.includes(m)?m:'other',code:c}}catch(e){return null}};
 const pm9=t=>{try{const el=E('pr_msg');el.textContent='';setTimeout(()=>{try{el.textContent=String(t||'')}catch(x){}},60)}catch(e){}};
 const btn9=(id,on)=>{try{const b=E(id);if(b)b.hidden=!on}catch(e){}};
 const ui9=st=>{PR9.st=st;try{E('pr_form').hidden=!(st==='form'||st==='set')}catch(e){}btn9('pr_retry',st==='neterr');btn9('pr_new',st==='bad');try{E('pr_ok').setAttribute('aria-busy',st==='set'?'true':'false')}catch(e){}};
 const wipe9=()=>{try{['pr_p1','pr_p2'].forEach(k=>{const i=E(k);if(i){i.value='';i.type='password';i.removeAttribute('aria-invalid')}});const s=E('pr_show');if(s)s.checked=false}catch(e){}};
 const drop9=()=>{PR9.code='';try{sessionStorage.removeItem(SK9)}catch(e){}};
 const show9=on=>{try{E('pwrs').hidden=!on;if(on)E('login').hidden=true}catch(e){}};
 const preN9=em=>{try{em=String(em||'').toLowerCase();if(!em)return '';for(const k of ['ipo_pre','ipo_rem']){const o=JSON.parse(localStorage.getItem(k)||'null');if(o&&typeof o==='object'&&String(o.m||'').toLowerCase()===em&&typeof o.n==='string'&&o.n.trim().length>=2)return o.n.trim()}}catch(e){}return ''};
 const preM9=()=>{try{const o=JSON.parse(localStorage.getItem('ipo_pre')||'null');return o&&typeof o.m==='string'?o.m:''}catch(e){return ''}};
 /* กลับไปหน้าเข้าสู่ระบบ: ล้างช่องรหัสผ่าน ลบรหัสในลิงก์ กรอกอีเมลและชื่อที่รู้ให้ ย้ายโฟกัสไปช่องที่ต้องทำต่อ แล้วค่อยแจ้งเตือน */
 const toLogin9=(t,f,pw)=>{wipe9();drop9();PR9.on=0;PR9.busy=0;PR9.bt=0;ui9('');show9(false);try{E('login').hidden=false}catch(e){}
  try{const em=PR9.em||preM9();if(em&&!E('l_mail').value)E('l_mail').value=em;const nm=preN9(em);if(nm&&!E('l_name').value)E('l_name').value=nm;if(typeof pw==='string'&&pw)E('l_pass').value=pw}catch(e){}
  try{E(f||'l_mail').focus()}catch(e){}if(t)msg(t)};
 const oobErr9=(e,w)=>{const c=cd9(e),S9=w==='set',again=S9?'กดปุ่ม บันทึกรหัสผ่านใหม่ อีกครั้ง':'กดปุ่ม ลองอีกครั้ง';
  if(c==='timeout')return S9?'เซิร์ฟเวอร์ตอบช้า ยังไม่ได้ตั้งรหัสผ่านใหม่ '+again:'เซิร์ฟเวอร์ตอบช้า ตรวจลิงก์ไม่ทัน '+again;
  if(/expired-action-code/.test(c))return 'ลิงก์นี้หมดอายุแล้ว ลิงก์ตั้งรหัสผ่านใช้ได้ 1 ชั่วโมงหลังส่ง กดปุ่ม ขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง แล้วใช้ลิงก์ในอีเมลฉบับใหม่';
  if(/invalid-action-code/.test(c))return 'ลิงก์นี้ใช้ไม่ได้แล้ว อาจใช้ตั้งรหัสไปแล้ว มีอีเมลฉบับใหม่กว่า หรือลิงก์ไม่ครบ ให้เปิดลิงก์ในอีเมลฉบับล่าสุด หรือกดปุ่ม ขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง';
  if(/user-disabled/.test(c))return 'บัญชีนี้ถูกระงับ แจ้งผู้พัฒนาเกม';
  if(/user-not-found/.test(c))return 'ไม่พบบัญชีของลิงก์นี้ แจ้งผู้พัฒนาเกมพร้อมชื่อตัวละคร';
  if(/weak-password/.test(c))return 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว พิมพ์ใหม่ทั้งสองช่อง';
  if(/password-does-not-meet-requirements/.test(c))return 'รหัสผ่านใหม่ยังไม่ผ่านกฎของเซิร์ฟเวอร์ ตั้งให้ยาวขึ้น และผสมตัวอักษรกับตัวเลข แล้วพิมพ์ใหม่ทั้งสองช่อง';
  if(/too-many-requests/.test(c))return 'ลองบ่อยเกินไป เซิร์ฟเวอร์พักไว้ชั่วคราว รอสักครู่แล้ว'+again;
  if(/network-request-failed|offline/.test(c))return 'ต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ต แล้ว'+again;
  if(/operation-not-allowed/.test(c))return 'เซิร์ฟเวอร์ยังไม่เปิดการเข้าสู่ระบบด้วยอีเมลและรหัสผ่าน แจ้งผู้พัฒนาเกม';
  return (S9?'ตั้งรหัสผ่านใหม่ไม่สำเร็จ':'ตรวจลิงก์ไม่สำเร็จ')+' รหัสข้อผิดพลาด '+(c.replace(/^auth\//,'').slice(0,40)||'ไม่ทราบ')+' '+again};
 const DEAD9=/expired-action-code|invalid-action-code|user-not-found|user-disabled/;
 /* ขั้น 1 ตรวจลิงก์ */
 const verify9=async()=>{if(PR9.busy||!PR9.on)return;
  if(!CLOUD||!FB){ui9('neterr');try{E('pr_retry').focus()}catch(e){}return pm9('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ต แล้วกดปุ่ม ลองอีกครั้ง ถ้ายังไม่ได้ให้รีเฟรชหน้า')}
  PR9.busy=1;PR9.bt=Date.now();PR9.verN++;ui9('chk');pm9(PR9.mode==='resetPassword'?'กำลังตรวจลิงก์ตั้งรหัสผ่านใหม่ รอสักครู่':'กำลังตรวจลิงก์จากอีเมล รอสักครู่');
  try{try{FB.auth.languageCode='th'}catch(e){}
   if(PR9.mode==='resetPassword'){const em=String(await TO(FB.au.verifyPasswordResetCode(FB.auth,PR9.code),20000)||'').trim().toLowerCase();if(!PR9.on)return;
    PR9.em=em;E('pr_mail').value=em;E('pr_desc').textContent='บัญชี '+(em||'ของลิงก์นี้')+' พิมพ์รหัสผ่านใหม่อย่างน้อย 6 ตัว แล้วกด Enter จากนั้นพิมพ์ซ้ำอีกครั้งในช่องถัดไปให้ตรงกัน แล้วกด Enter';
    ui9('form');pm9('');try{E('pr_p1').focus()}catch(e){}return}
   if(PR9.mode==='verifyEmail'||PR9.mode==='verifyAndChangeEmail'||PR9.mode==='recoverEmail'){const info=await TO(FB.au.checkActionCode(FB.auth,PR9.code),20000);if(!PR9.on)return;
    const em=String((info&&info.data&&info.data.email)||'').trim().toLowerCase();await TO(FB.au.applyActionCode(FB.auth,PR9.code),20000);if(!PR9.on)return;
    PR9.ok++;PR9.t=Date.now();PR9.em=em;const md=PR9.mode;
    return toLogin9(md==='verifyEmail'?'ยืนยันอีเมล '+(em||'ของบัญชี')+' สำเร็จแล้ว เข้าสู่ระบบเล่นเกมได้ตามปกติ':md==='verifyAndChangeEmail'?'เปลี่ยนอีเมลของบัญชีเป็น '+(em||'อีเมลใหม่')+' สำเร็จแล้ว ครั้งหน้าเข้าสู่ระบบด้วยอีเมลนี้':'คืนอีเมลของบัญชีเป็น '+(em||'อีเมลเดิม')+' แล้ว ถ้าไม่ได้เป็นคนเปลี่ยนอีเมลเอง ให้กดปุ่ม ลืมรหัสผ่าน เพื่อตั้งรหัสผ่านใหม่ทันที',em?(preN9(em)?'l_pass':'l_name'):'l_mail')}
   return toLogin9('ลิงก์นี้ไม่ใช่ลิงก์ที่เกมนี้ใช้ เข้าสู่ระบบด้วยชื่อตัวละคร อีเมล และรหัสผ่านตามปกติ','l_name')}
  catch(e){if(!PR9.on)return;PR9.fail++;PR9.err=cd9(e).slice(0,40);const c=cd9(e),dead=DEAD9.test(c);if(dead){drop9();ui9('bad')}else ui9('neterr');
   try{E(dead?(/user-/.test(c)?'pr_back':'pr_new'):'pr_retry').focus()}catch(x){}pm9(oobErr9(e,'chk'))}
  finally{PR9.busy=0;PR9.bt=0}};
 /* ขั้น 2 ตั้งรหัสผ่านใหม่ */
 const pwErr9=(a,b)=>{if(!a)return['pr_p1','ยังไม่ได้พิมพ์รหัสผ่านใหม่ พิมพ์รหัสผ่านใหม่อย่างน้อย 6 ตัว'];if(a.length<6)return['pr_p1','รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว พิมพ์ใหม่ทั้งสองช่อง'];if(a.length>100)return['pr_p1','รหัสผ่านใหม่ยาวเกินไป ไม่เกิน 100 ตัว พิมพ์ใหม่ทั้งสองช่อง'];
  if(a!==a.trim())return['pr_p1','รหัสผ่านใหม่ห้ามขึ้นต้นหรือลงท้ายด้วยช่องว่าง ตอนเข้าสู่ระบบจะพิมพ์ให้ตรงยาก พิมพ์ใหม่ทั้งสองช่อง'];if(!b)return['pr_p2','ยังไม่ได้พิมพ์รหัสผ่านใหม่อีกครั้ง พิมพ์ซ้ำให้ตรงกับช่องแรก แล้วกด Enter'];if(a!==b)return['pr_p1','รหัสผ่านใหม่สองช่องไม่ตรงกัน ล้างทั้งสองช่องแล้ว พิมพ์รหัสผ่านใหม่อีกครั้ง'];return null};
 const done9=async pw=>{PR9.ok++;PR9.t=Date.now();drop9();ui9('login');wipe9();const em=PR9.em;try{E('pr_h').focus()}catch(e){}pm9('ตั้งรหัสผ่านใหม่สำเร็จแล้ว กำลังเข้าเกมด้วยรหัสใหม่ รอสักครู่');
  let cr=null,nm=null;try{cr=await TO(FB.au.signInWithEmailAndPassword(FB.auth,em,pw),15000)}catch(e){PR9.err=cd9(e).slice(0,40);return toLogin9('ตั้งรหัสผ่านใหม่สำเร็จแล้ว แต่เข้าเกมให้เองไม่ได้ '+errTh(e)+' ตรวจชื่อตัวละคร แล้วกดปุ่ม เข้าสู่ระบบ',preN9(em)?'l_in':'l_name',pw)}
  try{const sn=await TO(FB.fs.getDoc(FB.fs.doc(FB.db,'users',cr.user.uid)),6000);nm=sn.exists()?sn.data().name:null}catch(e){}
  nm=typeof nm==='string'&&nm.trim()?nm.trim():null;const loc=preN9(em),name=nm||loc;
  if(!name)return toLogin9('ตั้งรหัสผ่านใหม่สำเร็จแล้ว ใส่ชื่อตัวละครในช่อง ชื่อตัวละคร แล้วกดปุ่ม เข้าสู่ระบบ','l_name',pw);
  PR9.on=0;PR9.busy=0;PR9.bt=0;show9(false);try{E('login').hidden=false;E('l_name').value=name;E('l_mail').value=em}catch(e){}
  msg('กำลังเข้าเกม รอสักครู่');pwAuthed=true;window.__NAMESRC0=nm?'srv':'typed';start(em,name)};
 const fail9=e=>{PR9.fail++;PR9.busy=0;PR9.bt=0;const c=cd9(e);PR9.err=c.slice(0,40);
  if(DEAD9.test(c)){drop9();wipe9();ui9('bad');try{E(/user-/.test(c)?'pr_back':'pr_new').focus()}catch(x){}return pm9(oobErr9(e,'set'))}
  ui9('form');if(/weak-password|password-does-not-meet/.test(c)){try{E('pr_p1').value='';E('pr_p2').value='';E('pr_p1').setAttribute('aria-invalid','true');E('pr_p1').focus()}catch(x){}}else{try{E('pr_ok').focus()}catch(x){}}
  pm9(oobErr9(e,'set'))};
 const submit9=async()=>{if(!PR9.on)return;if(PR9.busy){if(PR9.st==='set')pm9('กำลังบันทึกรหัสผ่านใหม่อยู่ รอสักครู่');return}if(PR9.st!=='form')return;
  const a=String(E('pr_p1').value||''),b=String(E('pr_p2').value||''),er=pwErr9(a,b);
  if(er){try{if(er[0]==='pr_p1'){E('pr_p1').value='';E('pr_p2').value=''}const f=E(er[0]);f.setAttribute('aria-invalid','true');f.focus()}catch(e){}return pm9(er[1])}
  ['pr_p1','pr_p2'].forEach(k=>{try{E(k).removeAttribute('aria-invalid')}catch(e){}});
  if(!CLOUD||!FB){try{E('pr_ok').focus()}catch(e){}return pm9('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ต แล้วกดปุ่ม บันทึกรหัสผ่านใหม่ อีกครั้ง ถ้ายังไม่ได้ให้รีเฟรชหน้า')}
  PR9.busy=1;PR9.bt=Date.now();PR9.setN++;ui9('set');pm9('กำลังบันทึกรหัสผ่านใหม่ รอสักครู่');
  let late=0,fin=0,p=null;try{p=Promise.resolve(FB.au.confirmPasswordReset(FB.auth,PR9.code,a))}catch(e){p=Promise.reject(e)}
  p.then(()=>{if(!late||fin||!PR9.on)return;fin=1;PR9.late++;done9(a)},e=>{if(!late||fin||!PR9.on)return;fin=1;fail9(e)});/* ผลมาหลังหมดเวลารอ บอกผลทีหลัง ไม่ปล่อยให้เข้าใจผิด */
  try{await TO(p,30000)}catch(e){if(cd9(e)==='timeout'&&!fin){late=1;pm9('เซิร์ฟเวอร์ตอบช้า ยังไม่รู้ว่าตั้งรหัสผ่านใหม่สำเร็จไหม รอสักครู่ หน้านี้จะบอกผลเอง');
    setTimeout(()=>{if(fin||!PR9.on)return;fin=1;toLogin9('เซิร์ฟเวอร์ยังไม่ตอบ ลองเข้าสู่ระบบด้วยรหัสผ่านใหม่ที่เพิ่งตั้ง ถ้าเข้าไม่ได้ ให้ใช้รหัสเดิม หรือกดปุ่ม ลืมรหัสผ่าน เพื่อขอลิงก์ใหม่','l_pass')},60000);return}
   if(fin)return;fin=1;return fail9(e)}
  if(fin)return;fin=1;return done9(a)};
 E('pr_ok').onclick=()=>{submit9()};
 E('pr_retry').onclick=()=>{if(PR9.busy)return;if(!PR9.code)return toLogin9('ลิงก์นี้ใช้ไม่ได้แล้ว ใส่อีเมลที่ใช้สมัครในช่องอีเมล แล้วกดปุ่ม ลืมรหัสผ่าน เพื่อขอลิงก์ใหม่','l_mail');verify9()};
 E('pr_new').onclick=()=>{toLogin9('ตรวจอีเมลในช่อง อีเมล ให้เป็นอีเมลที่ใช้สมัคร แล้วกดปุ่ม ลืมรหัสผ่าน ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมล','l_mail')};
 E('pr_back').onclick=()=>{if(PR9.busy&&PR9.st==='set')return pm9('กำลังบันทึกรหัสผ่านใหม่อยู่ รอสักครู่');toLogin9('กลับมาหน้าเข้าสู่ระบบแล้ว ยังไม่ได้ตั้งรหัสผ่านใหม่ ถ้าต้องการตั้งรหัสใหม่ ให้เปิดลิงก์ในอีเมลอีกครั้ง หรือกดปุ่ม ลืมรหัสผ่าน','l_mail')};
 E('pr_p1').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();try{E('pr_p2').focus()}catch(x){}}});
 E('pr_p2').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit9()}});
 E('pr_show').onchange=()=>{const t=E('pr_show').checked?'text':'password';['pr_p1','pr_p2'].forEach(k=>{try{E(k).type=t}catch(e){}})};
 const st9=()=>({on:PR9.on,mode:PR9.mode,st:PR9.st,busy:PR9.busy,bt:PR9.bt,ok:PR9.ok,fail:PR9.fail,verN:PR9.verN,setN:PR9.setN,late:PR9.late,err:PR9.err,t:PR9.t,fix:PR9.fix,src:PR9.src,em:PR9.em?1:0,code:PR9.code?1:0});
 const unstick9=()=>{let n=0;const t=Date.now();if(PR9.busy&&!(t-PR9.bt<90000)){PR9.busy=0;PR9.bt=0;n++}
  if(window.__GAME_OK){if(PR9.on){PR9.on=0;n++}const w=E('pwrs');if(w&&!w.hidden){w.hidden=true;n++}if(['pr_p1','pr_p2'].some(k=>E(k)&&E(k).value)){wipe9();n++}try{if(sessionStorage.getItem(SK9)){drop9();n++}}catch(e){}}PR9.fix+=n;return n};
 window.__PRS194=Object.freeze({active:()=>!!PR9.on,st:st9,parse:parse9,unstick:unstick9});
 const init9=()=>{let q=null,u=0;try{q=parse9(location.search)||parse9(location.hash);u=q?1:0}catch(e){}
  if(!q){try{const o=JSON.parse(sessionStorage.getItem(SK9)||'null'),n=Date.now();if(o&&typeof o==='object'&&typeof o.c==='string'&&typeof o.m==='string'&&n>=(+o.t||0)&&n-(+o.t||0)<3600000){q=parse9('?mode='+encodeURIComponent(o.m)+'&oobCode='+encodeURIComponent(o.c));if(q)PR9.src='tab'}else if(o)sessionStorage.removeItem(SK9)}catch(e){}}
  else PR9.src='url';
  if(u){try{sessionStorage.setItem(SK9,JSON.stringify({m:q.mode,c:q.code,t:Date.now()}))}catch(e){}try{history.replaceState(history.state,'',location.pathname)}catch(e){}}/* ล้างรหัสออกจากที่อยู่หน้าเว็บ */
  if(!q)return false;PR9.on=1;PR9.mode=q.mode;PR9.code=q.code;show9(true);ui9('chk');try{E('pr_h').focus()}catch(e){}verify9();return true};
 if(!init9()){try{const w=E('pwrs');if(w&&!w.hidden){w.hidden=true;E('login').hidden=false}}catch(e){}}/* สคริปต์สั้นด้านบนสลับหน้าไว้ แต่ลิงก์อ่านไม่ได้ คืนหน้าเข้าสู่ระบบ */
}catch(e){try{console.error('R194 ลิงก์ในอีเมล',e)}catch(x){}try{const w=document.getElementById('pwrs');if(w&&!w.hidden){w.hidden=true;document.getElementById('login').hidden=false}}catch(x){}}

//#endregion [loader 000080]

//#region [loader 000090] รอบ 194: เปิดจากลิงก์ในอีเมล หน้าตั้งรหัสผ่านใหม่ทำงานอยู่ ไม่เข้าเกมอัตโนมัติ ไม่แย… | E('l_pass').addEventLi() E('l_out').onclick=
 E('l_pass').addEventListener('keydown',e=>{if(e.key==='Enter')E('l_in').onclick()});
E('l_out').onclick=async()=>{try{localStorage.removeItem('ipo_rem');localStorage.removeItem('ipo_tok');sessionStorage.removeItem('ipo_sess')}catch(e){}try{if(typeof window.__CLOUD_FLUSH==='function')await Promise.race([window.__CLOUD_FLUSH(),new Promise(r=>setTimeout(r,4000))])}catch(e){}/* ส่งเซฟล่าสุดขึ้นเซิร์ฟเวอร์ก่อนออกจากบัญชี (เดิมออกก่อนแล้วค่อยส่ง ทำให้ส่งไม่ผ่านเพราะไม่มีสิทธิ์แล้ว ความคืบหน้าล่าสุดหาย) รอไม่เกิน 4 วินาที */try{if(typeof FB!=='undefined'&&FB)await Promise.race([FB.au.signOut(FB.auth),new Promise(r=>setTimeout(r,4000))])}catch(e){}location.reload()};
try{if(!(window.__PRS194&&window.__PRS194.active())){/* รอบ 194: เปิดจากลิงก์ในอีเมล หน้าตั้งรหัสผ่านใหม่ทำงานอยู่ ไม่เข้าเกมอัตโนมัติ ไม่แย่งโฟกัส */const s=sessionStorage.getItem('ipo_sess')||remM();
 if(CLOUD){if(FB){await TO(FB.auth.authStateReady(),8000).catch(()=>{});const u=FB.auth.currentUser;if(window.__PRS194&&window.__PRS194.active())return;if(s&&u&&u.email&&u.email.toLowerCase()===s){let nm=null;try{const sn=await TO(FB.fs.getDoc(FB.fs.doc(FB.db,'users',u.uid)),6000);nm=sn.exists()?sn.data().name:null}catch(e){}window.__NAMESRC0=nm?'srv':'none';start(s,nm||'ผู้ฝึกตน')}else E('l_name').focus()}else{msg('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรีเฟรชหน้า')}}
 else{const a=accs();if(s&&a[s]){window.__NAMESRC0='local';start(s,a[s].name)}else E('l_name').focus()}}}catch(e){}
//#endregion [loader 000090]

//#region [loader 000100 raw] ท้ายห่อของตัวเริ่มเกม (ปิดฟังก์ชันและสั่งทำงาน) ห้ามแก้
})();

//#endregion [loader 000100]
