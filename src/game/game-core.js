// ===== game-core.js : แกนกลางของเกม =====
// เนื้อหา: สถานะตัวละคร S และค่าเริ่มต้น เซฟในเครื่องและเซฟสำรอง ลูปเวลา การเดินและเหาะ นั่งสมาธิ บันทึกบั๊ก ทะเบียนตัวตรวจ CHK และ HOOK ตัวตรวจเบื้องหลัง ตัวตรวจค่าที่ต้องถูกเสมอ ตัวเริ่มเกม (boot) และรีเซ็ตเมื่อมีไฟล์เกมใหม่
// กฎที่ต้องเคารพ: ตัวแปรใหม่ใน S ต้องมีค่าเริ่มต้นรองรับเซฟเก่า ระบบใหม่ต้องเพิ่มตัวตรวจใน CHK ตัวซ่อมใน __R5FXH และตัวตรวจตอนเริ่มใน __R5DGH
// ไฟล์นี้เป็นชิ้นส่วนของเกม แก้เฉพาะจุดแล้วรัน node build.js เพื่อประกอบเข้า index.html ห้ามลบหรือแก้บรรทัด //#region และ //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000020] PETAPI9,ARENA79

var PETAPI9=null,ARENA79=null;
//#endregion [game 000020]

//#region [game 000070] รอบ 209: วันที่ของเช็กอินรายวัน วงล้อ และของประจำวัน ใช้เวลาของเซิร์ฟเวอร์ (เดิมใช้น… | dayKey
const dayKey=()=>{const d=new Date((()=>{try{const v=HOOK.vc&&HOOK.vc(),n=v&&typeof v.srvNow==='function'?+v.srvNow():Date.now();return Number.isFinite(n)&&n>0?n:Date.now()}catch(e){return Date.now()}})());/* รอบ 209: วันที่ของเช็กอินรายวัน วงล้อ และของประจำวัน ใช้เวลาของเซิร์ฟเวอร์ (เดิมใช้นาฬิกาของเครื่อง เลื่อนวันที่ของเครื่องแล้วรับของซ้ำได้) ยังไม่ต่อเซิร์ฟเวอร์ใช้นาฬิกาของเครื่องตามเดิม */return new Date(d.getTime()+25200000).toISOString().slice(0,10)};/* B408-08 วันของเกมคือวันไทยเสมอ ไม่ขึ้นกับเขตเวลาของเครื่อง เซิร์ฟเวอร์ใช้วันเดียวกัน */
const dayN=()=>Math.floor(Date.parse(dayKey())/864e5);/* B408-13 เลขวันของวันเดียวกับ dayKey ห้ามคิดวันจาก Date.now หรือ getDate เองอีก (tools/linecheck.js X6) */ /* ย้ายมาไว้ต้นไฟล์ (รอบที่ 6) เพราะปุ่มทะลวงตามสถานการณ์เรียกใช้ตอนโหลดเกม */

//#endregion [game 000070]

//#region [game 000100] รอบที่ 68: โหมดลื่นสำหรับคอมสเปกต่ำและโทรศัพท์ (เสียงกระตุก แตก สะดุด) เลือกเองอัตโน… | window.__PERF=
/* รอบที่ 68: โหมดลื่นสำหรับคอมสเปกต่ำและโทรศัพท์ (เสียงกระตุก แตก สะดุด) เลือกเองอัตโนมัติจากชนิดเครื่อง หรือเปิดปิดเองด้วย Shift L
   โหมดลื่น: ตัวเล่นเสียงใช้บัฟเฟอร์ใหญ่ขึ้น (latencyHint playback) ไม่ทำเสียงก้องห้อง (วงป้อนกลับ 8 ชุด กินเครื่องมาก) ตัวกันเสียงแตกไม่ทำ oversample จำกัดเสียงสั้นที่ดังพร้อมกัน ตัววัดระดับเสียงทำงานห่างขึ้น */
window.__PERF=(()=>{const P={pref:'auto',low:false,autoLow:false,why:'',lagN:0,run:0};try{const ua=navigator.userAgent||'',mob=/Android|iPhone|iPad|iPod|Mobile/i.test(ua),hc=+navigator.hardwareConcurrency||8,dm=+navigator.deviceMemory||8;let pf='';try{pf=localStorage.getItem('ipo_perf')||''}catch(e){}
 P.pref=pf==='on'||pf==='off'?pf:'auto';P.autoLow=mob||hc<=4||dm<=4;P.why=[mob?'เป็นโทรศัพท์หรือแท็บเล็ต':'',hc<=4?'ซีพียู '+hc+' แกน':'',dm<=4?'หน่วยความจำ '+dm+' GB':''].filter(Boolean).join(' ');P.low=P.pref==='on'||(P.pref==='auto'&&P.autoLow)}catch(e){}return P})();

//#endregion [game 000100]

//#region [game 000130] DX,DY DN
const DX=[0,1,1,1,0,-1,-1,-1],DY=[-1,-1,0,1,1,1,0,-1];
const DN=['ทิศเหนือ','ตะวันออกเฉียงเหนือ','ทิศตะวันออก','ตะวันออกเฉียงใต้','ทิศใต้','ตะวันตกเฉียงใต้','ทิศตะวันตก','ตะวันตกเฉียงเหนือ'];

//#endregion [game 000130]

//#region [game 000150] รอบที่ 6: tribDay วันที่ล้มเหลวทัณฑ์สายฟ้าล่าสุด tribPend กำลังรับทัณฑ์ hideLv ผู้พั… | SP0 S SAVEH,BAK_MAX,BAK_GAP bakPre bakKeys
var SP0=[27,46];let S={x:27,y:46,f:0,step:0,exp:0,hp:100,qi:50,gold:10000,coin:1000,inv:[{id:'sw_wood',q:1},{id:'robe',q:1},{id:'badge',q:1},{id:'pill_hp',q:3},{id:'herb_sp',q:2},{id:'mush_sp',q:2},{id:'jujube',q:2},{id:'talis',q:1}],wpn:null,known:['fist','finger','skysword'],slots:['fist','finger','skysword',null,null,null,null,null,null,null],
med:false,t:Date.now(),q:{k:0,got:0},chat:[[],[],[],[],[],[],[],[]],ground:[],alt:0,bgmLv:5,sfxLv:5,tribDay:'',tribPend:0,tribCd:0,tribPrep:0,hideLv:false,svClrT:0,pvp:1};/* รอบที่ 6: tribDay วันที่ล้มเหลวทัณฑ์สายฟ้าล่าสุด tribPend กำลังรับทัณฑ์ hideLv ผู้พัฒนาซ่อนขั้นพลัง svClrT เวลาคำสั่งล้างพื้นล่าสุดที่รับ เซฟเก่าไม่มีค่าเหล่านี้จึงใช้ค่าเริ่มต้นนี้ *//* alt = ชั้นที่ปีนเขาอยู่ (0 = ยืนบนพื้น) bgmLv = ระดับเสียงดนตรี 0 ถึง 10 เซฟเก่าไม่มีสองค่านี้จึงใช้ค่าเริ่มต้นนี้ */
/* เซฟสำรองอัตโนมัติ (รอบที่ 8): คีย์ ipo_bak2|บัญชี|เวลา|a (อัตโนมัติ) หรือ m (สำรองด้วยมือจากเมนูผู้พัฒนา) เก็บ 5 ชุดล่าสุดต่อบัญชี สำรองทุก 20 นาที ประกาศไว้ก่อนโหลดเซฟเพราะใช้กู้เซฟหลักที่อ่านไม่ได้ */
const SAVEH=window.__SAVEH={fail:0,okT:0,warnT:0,bakT:0,err:'',recov:0},BAK_MAX=5,BAK_GAP=1200000;
const bakPre=()=>'ipo_bak2|'+(window.__KEY||'ipo1')+'|';
function bakKeys(kind){try{const p=bakPre();return Object.keys(localStorage).filter(k=>k.startsWith(p)&&(!kind||k.endsWith('|'+kind))).sort((a,b)=>(parseInt(a.slice(p.length),10)||0)-(parseInt(b.slice(p.length),10)||0))}catch(e){return[]}}
function bakPrune(keep){try{const a=bakKeys('a');a.slice(0,Math.max(0,a.length-keep)).forEach(k=>{try{localStorage.removeItem(k)}catch(e){}})}catch(e){}}
SAVEH.bakT=(()=>{const a=bakKeys('a');return a.length?(parseInt(a[a.length-1].slice(bakPre().length),10)||0):0})();/* เริ่มนับรอบสำรองจากชุดล่าสุดที่มีอยู่ ไม่สำรองซ้ำทุกครั้งที่เข้าเกม */
const okSave=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Number.isFinite(Number(o.step))&&Number.isFinite(Number(o.x))&&Number.isFinite(Number(o.y));
{let l=null,bad=false,raw='';try{raw=localStorage.getItem(window.__KEY||'ipo1')||'';l=JSON.parse(raw||'null')}catch(e){bad=true}
 /* รอบ 168: เซฟหลักหายหรือว่างแต่มีเซฟสำรองของบัญชีนี้ = กู้สำรอง (เดิมเริ่มตัวละครใหม่ ของหายหมด) / เซฟหลักลายเซ็นไม่ตรง: จดบันทึกบั๊กอย่างเดียว ไม่สลับไปเซฟสำรองที่เก่ากว่า (กันเสียความคืบหน้า) โหมดออนไลน์ตัวเลือกเซฟเลือกชุดที่ลายเซ็นตรงบนเซิร์ฟเวอร์ให้แล้ว */
 const sgBad=!bad&&l&&typeof l==='object'&&!Array.isArray(l)&&(()=>{try{return sgSt99(raw)==='bad'}catch(e){return false}})();
 if(sgBad&&!(window.__SAVEPICK&&window.__SAVEPICK.fix))SAVEH.sigBad=Date.now();/* รอบ 289: เซฟที่ผู้ดูแลเพิ่งกู้ให้ ลายเซ็นเป็นของเซฟก่อนกู้ ไม่ใช่ถูกแก้นอกเกม เซฟครั้งแรกเซ็นใหม่เอง (B289-04) */if(bad||(l!=null&&typeof l!=='object')||Array.isArray(l)||l==null){l=null;
  const ks=bakKeys().reverse();for(let i=0;i<ks.length;i++){try{const t=localStorage.getItem(ks[i])||'';const o=JSON.parse(t||'null');if(okSave(o)){l=o;SAVEH.recov=Date.now();SAVEH.why=raw?'bad':'empty';break}}catch(e){}}}
 if(l&&typeof l==='object'){l=ledPick(l)||l;/* รอบ 289: สำเนาล่าสุดในเครื่องที่พิสูจน์ได้ว่าเดินต่อจากเซฟนี้ (money-ledger.js) */S=Object.assign(S,l)}
 /* รอบ 182: ประวัติข้อความ (chat) และรายการเนื้อหาเกมที่เคยเห็น (snap) อยู่คีย์แยกในเครื่อง <KEY>_chat <KEY>_snap เซฟรุ่นใหม่ไม่มีสองอย่างนี้ อ่านจากคีย์ในเครื่อง / เซฟรุ่นเก่ามี ใช้ของในเซฟไปก่อน เซฟครั้งถัดไปย้ายไปคีย์แยกเอง */
 try{['chat','snap'].forEach(k=>{if(l&&typeof l==='object'&&Object.prototype.hasOwnProperty.call(l,k))return;const o=JSON.parse(localStorage.getItem((window.__KEY||'ipo1')+'_'+k)||'null');if(o&&o.d!=null&&typeof o.d==='object'){S[k]=o.d;window.__LOCLD182=(window.__LOCLD182||'')+k.charAt(0)}})}catch(e){}}
const stepFix=()=>{const n=S.step==null?NaN:Math.floor(Number(S.step));if(!Number.isFinite(n))window.__STEP286=1;/* รอบ 286: ขั้นในเซฟหายหรือไม่ใช่ตัวเลข สมุดความก้าวหน้าคืนค่าล่าสุดให้ (rlBoot) เดิมกลายเป็นขั้นแรก */S.step=Number.isFinite(n)?Math.max(0,Math.min(R.length-1,n)):0};stepFix();/* รอบที่ 8: ขั้นพลังในเซฟเสีย (ติดลบ ข้อความ เกินตาราง) เคยทำให้เกมเริ่มไม่ขึ้น เพราะตารางขั้นอ่านก่อน watchdog ทำงาน ปรับเข้าช่วงที่ถูกต้องตั้งแต่โหลด */
if(SAVEH.sigBad)setTimeout(()=>{try{bugLog('บันทึกเซฟ','เซฟในเครื่องลายเซ็นไม่ตรง อาจถูกแก้นอกเกม')}catch(e){}},4000);
if(SAVEH.recov)setTimeout(()=>{try{bugLog('บันทึกเซฟ',SAVEH.why==='empty'?'เซฟหลักหายหรือว่าง กู้จากเซฟสำรองอัตโนมัติ':'เซฟหลักอ่านไม่ได้ กู้จากเซฟสำรองอัตโนมัติ');say('เซฟหลักอ่านไม่ได้ เกมกู้จากเซฟสำรองอัตโนมัติล่าสุดให้แล้ว',1)}catch(e){}},4000);
if(S.pvp!==0&&S.pvp!==1)S.pvp=1;/* รอบที่ 11: โหมดสู้ผู้เล่นนอกสนาม 1 = เปิด (เซฟเก่าไม่มีค่านี้ เริ่มต้นเปิด) */
delete S.fp;/* รอบที่ 5: ยกเลิกพลังเหาะ ใช้ลมปราณหลอดเดียวทุกอย่าง ค่า fp ในเซฟเก่าลบทิ้ง */
let mode='play',mn=null,cbk=null,prevMode='play',tts=false,spd=1,auto=false,lastSlot=-1,goal=null,target=null,buff=0,cd={},warned=0,rl=null,rlT=0,lastTurn=1,ci=0,mi={},MS=[],AC=null;

//#endregion [game 000150]

//#region [game 000180] รอบ 183 (27 พ.ย. 2569): ตัวคูณปราณตอนนั่งสมาธิคิดจากจุดเดียว เดิมแต้มนั่งสมาธิถูกเพิ… | dist CHK,HOOK MED183 medReg183 medAdd183
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* CHK = รายชื่อตัวตรวจเบื้องหลัง (กฎเหล็กหมวด 1) ทุกระบบเพิ่มตัวตรวจของตัวเองด้วย CHK.push(()=>[ข้อความปัญหา]) ถ้าปกติให้คืนรายการว่าง
   ตัวหมุนตรวจ bgRound (ส่วนตัวตรวจเบื้องหลัง) เรียกทีละชุดทุก 4 วินาที กด Shift+F8 ฟังรายงาน
   ประกาศไว้ที่แกนกลางตรงนี้เพื่อให้ทุกส่วนของเกมมองเห็น เดิมประกาศอยู่ในบล็อกย่อย ระบบออนไลน์มองไม่เห็น เกมจึง Error หยุดกลางทางว่า CHK is not defined */
const CHK=[],HOOK={};
/* ===== รอบ 183 (27 พ.ย. 2569): ตัวคูณปราณตอนนั่งสมาธิคิดจากจุดเดียว =====
   เดิมแต้มนั่งสมาธิถูกเพิ่มแยกกัน 12 ที่ (ตัวเดินเวลาหลัก ตาน้ำวิญญาณ ห้องโถงสำนัก สำนักส่วนตัว ห้องบนเรือ แขกบนเรือ แขกคฤหาสน์ โลกใบเล็ก บ่อแช่ แขกบ้านในโลกใบเล็ก ห้องในบ้าน ปราณพุ่งจากใต้ดิน)
   ปุ่ม L นับแค่พื้นที่ บ้าน และเรือ อยู่ในโลกใบเล็กจึงบอก +30% ทั้งที่ได้จริง +930% ขึ้นไป (บั๊กรอบ 145 ที่แจ้งแล้วเกิดซ้ำ)
   ตอนนี้ทุกที่ลงทะเบียนฟังก์ชันโบนัสของตัวเองด้วย medReg183(รหัส, ชื่อหรือฟังก์ชันคืนชื่อ, ฟังก์ชันคืนโบนัส) ตัวเพิ่มแต้มของที่นั้นเรียกฟังก์ชันเดียวกันแล้วเพิ่มแต้มผ่าน medAdd183
   ปุ่ม L อ่านผลรวมจาก medParts183 ตัวเลขที่ได้ยินกับแต้มที่ได้จริงมาจากสูตรเดียวกันเสมอ ที่ใหม่ที่ให้แต้มนั่งสมาธิต้องลงทะเบียนที่นี่ด้วย
   ตัวตรวจ (ส่วนรอบ 183 ท้ายไฟล์): ระหว่างนั่งสมาธิเทียบแต้มที่เพิ่มจริงใน 60 วินาทีกับที่ตัวคิดบอก ห่างเกิน 10% สามรอบติดกันจดบั๊ก */
const MED183={P:[],sum:0,by:{},err:0,w:null,bad:0,flag:null,win:0,lastR:null,why:{}};
function medReg183(k,n,f){try{const o={k:String(k),n,f};const i=MED183.P.findIndex(p=>p.k===o.k);if(i>=0)MED183.P[i]=o;else MED183.P.push(o)}catch(e){MED183.err++}}
function medAdd183(g,k){g=+g;if(!Number.isFinite(g)||g===0)return;try{if(window.__MW&&window.__MW.hw&&window.__MW.hw()){MED183.hwBlk=(MED183.hwBlk||0)+1;return}}catch(e){}/* รอบ 207: ร่างคนธรรมดาในโลกมนุษย์ไม่ได้แต้มฝึกฝนจากสมาธิ ของของโลกผู้ฝึกตนต้องเท่าเดิมตลอดเวลาที่อยู่ในโลกมนุษย์ (กฎหมวด 34) */xpg('med,'+k+','+S.step+','+Math.round(g/medBase()*1000),()=>{S.exp+=g});MED183.sum+=g;MED183.by[k]=(MED183.by[k]||0)+g}
function medZB183(z){const b=z?+z.b:0;return Number.isFinite(b)?b:0}
function medParts183(nm){const o=[];MED183.P.forEach(p=>{let b=0;try{b=+p.f()||0}catch(e){MED183.err++;b=0}if(!Number.isFinite(b)||b===0)return;let n='';if(nm){try{n=String(typeof p.n==='function'?p.n():p.n)}catch(e){n=p.k}}o.push({k:p.k,n,b})});return o}
function medF183(v){return Math.round(v*100).toLocaleString('en-US')}
function medLine183(){const P=medParts183(1),t=P.reduce((a,p)=>a+p.b,0);return 'ตัวคูณปราณตอนนั่งสมาธิตรงนี้ '+(t<0?'':'+')+medF183(t)+'%'+(P.length===1?' จาก'+P[0].n:P.length?' มาจาก '+P.map(p=>p.n+' '+(p.b<0?'':'+')+medF183(p.b)+'%').join(' '):'')}
function medRate183(){const P=medParts183(),t=1+P.reduce((a,p)=>a+p.b,0),sp=typeof spd==='number'&&spd>0?spd:1;let x=0;try{const R9=window.__PRM126;x=R9&&typeof R9.xrate==='function'?(+R9.xrate()||0):0}catch(e){x=0}if(!Number.isFinite(x)||x<0)x=0;const pm=medBase()*t*sp*60*(1+x);if(!Number.isFinite(pm))return '';return 'นั่งสมาธิตรงนี้ได้แต้มฝึกฝนราว '+Math.round(pm).toLocaleString('en-US')+' ต่อนาที'+(x>0?' รวมแต้มเพิ่ม +'+Math.round(x*100)+'% จากตราสมาชิก ระดับเซียนสะสม หรือยาเร่งปราณแล้ว':'')}
function medCut183(){if(!S.med)return;S.med=false;MED183.cut=(MED183.cut||0)+1;MED183.cutT=Date.now();if(!(S.hp>0))return;try{say('ลุกขึ้นจากการนั่งสมาธิ เพราะถูกโจมตี กด Z นั่งใหม่')}catch(e){}}/* รอบ 183: เดิมถูกตีแล้วสมาธิหลุดเงียบ ข้อความขึ้นต้น ลุกขึ้นจากการนั่งสมาธิ ทำให้ตัวเล่นเสียงเล่นเสียงลุกขึ้นและคนรอบตัวได้ยิน (SAYR situp) */
function medWhy183(){const o=[S.med?'ตอนนี้กำลังนั่งสมาธิอยู่':'ตอนนี้ไม่ได้นั่งสมาธิ กด Z เพื่อนั่ง'];Object.keys(MED183.why).forEach(k=>{try{const t=MED183.why[k]();if(t)o.push(String(t))}catch(e){MED183.err++}});return o.join(' ')}
medReg183('z','พื้นที่',()=>medZB183(zoneAt(S.x,S.y)));
const KILLH=[],DIEH=[];/* KILLH = ตะขอหลังสังหารอสูร DIEH = ตะขอก่อนตาย (คืน true = รอดตาย) ระบบในบล็อกย่อยฝากฟังก์ชันไว้ แทนการห่อฟังก์ชันซ้อนกันหลายชั้น (กฎหมวด 6) */
/* บันทึกบั๊กย้อนหลัง (กฎหมวด 9.12): ทุกระบบเรียก bugLog(ระบบ, ข้อความ) เก็บ 200 รายการล่าสุดในเครื่องนี้ ดูได้ที่เมนูผู้พัฒนา F8 หัวข้อ บันทึกบั๊กย้อนหลัง ข้อความซ้ำติดกันนับเป็นครั้ง */
const BUGK='ipo_buglog_'+(window.__KEY||'ipo1');let BUGL=[];try{BUGL=JSON.parse(localStorage.getItem(BUGK)||'[]');if(!Array.isArray(BUGL))BUGL=[]}catch(e){BUGL=[]}
/* งานวนพังต้องรู้ว่างานไหน และต้องดังเท่าเดิม: จดชื่อ แล้วโยนต่อให้ตัวรับข้อผิดพลาดกลาง เซิร์ฟเวอร์กับชุดทดสอบจึงเห็นเป็นข้อผิดพลาดของโปรแกรมเหมือนตอนไม่มีตัวกัน (รอบ 408 กฎเหล็กข้อ 67) */
function loopErr(n,e){bugLog('งานวน',n+' '+(e&&e.message));setTimeout(()=>{throw e},0)}
let bugSaveT=0;function bugLog(sys,msg,data){try{const e={t:Date.now(),s:String(sys).slice(0,30),m:String(msg).slice(0,240)};if(data!=null){try{e.d=JSON.stringify(data).slice(0,300)}catch(x){}}const last=BUGL[BUGL.length-1];if(last&&last.s===e.s&&last.m===e.m){last.n=(last.n||1)+1;last.t=e.t}else BUGL.push(e);if(BUGL.length>200)BUGL.splice(0,BUGL.length-200);if(!bugSaveT)bugSaveT=setTimeout(()=>{bugSaveT=0;try{localStorage.setItem(BUGK,JSON.stringify(BUGL))}catch(x){}},2000)}catch(e){}}

//#endregion [game 000180]

//#region [game 000240] บันทึกเซฟ (รอบที่ 8): ตรวจผลการเขียนจริง ล้มเหลวติดกัน 3 ครั้งแจ้งผู้เล่นและบันทึกบั… | saveWarn saveWrite
/* บันทึกเซฟ (รอบที่ 8): ตรวจผลการเขียนจริง ล้มเหลวติดกัน 3 ครั้งแจ้งผู้เล่นและบันทึกบั๊ก พื้นที่เต็มจะล้างเซฟสำรองอัตโนมัติแล้วเขียนซ้ำ 1 ครั้ง และสำรองอัตโนมัติทุก 20 นาที เก็บ 5 ชุดล่าสุดต่อบัญชี (คีย์ ipo_bak2|บัญชี|เวลา|a หรือ m) ใช้ร่วมกับเมนูกู้คืนในเมนูผู้พัฒนา */
function saveWarn(){if(SAVEH.fail<3||Date.now()-SAVEH.warnT<90000)return;SAVEH.warnT=Date.now();try{bugLog('บันทึกเซฟ','เขียนเซฟในเครื่องล้มเหลวติดกัน '+SAVEH.fail+' ครั้ง '+SAVEH.err)}catch(e){}try{say('เตือน บันทึกเซฟในเครื่องไม่สำเร็จ '+SAVEH.fail+' ครั้ง พื้นที่เก็บข้อมูลอาจเต็ม',1)}catch(e){}}
function saveWrite(K,js){try{localStorage.setItem(K,js);return true}catch(e){SAVEH.err=String((e&&e.name)||e).slice(0,40)}
 for(let i=0;i<4;i++){const a=bakKeys('a');if(a.length<2)break;try{localStorage.removeItem(a[0])}catch(x){}try{localStorage.setItem(K,js);return true}catch(x){}}/* พื้นที่เต็ม: ล้างเซฟสำรองอัตโนมัติชุดเก่าทีละชุดแล้วเขียนซ้ำ เก็บชุดใหม่สุดไว้เสมอ */
 return false}

//#endregion [game 000240]

//#region [game 000260] รอบ 182 (27 พ.ย. 2569): ประวัติข้อความ (chat) และรายการเนื้อหาเกมที่เคยเห็น (snap ขอ… | LOC182 window.__LOC182= locSig182 loc182 CHK.push()
/* ===== รอบ 182 (27 พ.ย. 2569): ประวัติข้อความ (chat) และรายการเนื้อหาเกมที่เคยเห็น (snap ของ autoNew) เก็บแยกในเครื่อง ไม่อยู่ในเซฟตัวละคร =====
   เดิมสองอย่างนี้อยู่ในเซฟ ตัวละครใหม่เซฟยาว 56,000 ตัวอักษร เป็น snap 34,000 และ chat 17,700 ส่งขึ้นเซิร์ฟเวอร์ทั้งก้อนทุกครั้ง และอยู่ในเซฟสำรองบนเซิร์ฟเวอร์ทุกชุด (ถึง 61 ชุดต่อคน) ข้อความทุกข้อความที่เข้ามาก็ทำให้เซฟเปลี่ยน
   ตอนนี้ loc182 ตัดสองอย่างนี้ออกจากเซฟ เขียนลง <KEY>_chat <KEY>_snap เฉพาะตอนเปลี่ยน (snap ดูจากตัววัตถุ chat ดูจากจำนวนและข้อความท้ายของแต่ละหมวด) ที่เก็บเต็มลบเซฟสำรองในเครื่องเหลือ 2 ชุดแล้วลองใหม่
   เปลี่ยนเครื่องแล้วประวัติข้อความเริ่มใหม่ ของ ความคืบหน้า และตำแหน่งตามไปครบเหมือนเดิม */
const LOC182={w:0,fail:0,err:'',sig:{},ref:{}};window.__LOC182=LOC182;
function locSig182(v){try{if(!Array.isArray(v))return 'x';return v.map(L=>Array.isArray(L)?L.length+':'+(L.length?String(L[0]).slice(0,10)+'~'+String(L[L.length-1]).slice(-30):''):'-').join('|')}catch(e){return 'e'+Date.now()}}
function loc182(o){['chat','snap'].forEach(k=>{if(!Object.prototype.hasOwnProperty.call(o,k))return;const v=o[k];delete o[k];if(v==null||typeof v!=='object')return;const sg=k==='chat'?locSig182(v):'';if(k==='snap'?LOC182.ref.snap===v:LOC182.sig.chat===sg)return;
 const K=(window.__KEY||'ipo1')+'_'+k,js=JSON.stringify({v:1,t:Date.now(),d:v});let ok=false;try{localStorage.setItem(K,js);ok=true}catch(e){LOC182.err=String(e&&e.name||e).slice(0,30)}
 if(!ok){try{bakPrune(2);localStorage.setItem(K,js);ok=true}catch(e){LOC182.err=String(e&&e.name||e).slice(0,30)}}
 if(ok){LOC182.w++;LOC182.fail=0;if(k==='snap')LOC182.ref.snap=v;else LOC182.sig.chat=sg}else LOC182.fail++})}
CHK.push(()=>{const o=[];try{if(LOC182.fail>=3)o.push('ประวัติข้อความ (รอบ 182): เก็บลงเครื่องไม่ได้ '+LOC182.fail+' ครั้ง ('+LOC182.err+')');if(SAVEH.okT&&!window.__SAVE_LOCK&&!window.__DUP&&Date.now()-(LOC182.ck||0)>60000){LOC182.ck=Date.now();try{const o9=JSON.parse(localStorage.getItem(window.__KEY||'ipo1')||'null');LOC182.bad=!!(o9&&typeof o9==='object'&&('chat' in o9||'snap' in o9))}catch(e){}}if(LOC182.bad)o.push('เซฟ (รอบ 182): เซฟในเครื่องยังมีประวัติข้อความหรือรายการเนื้อหาเกมอยู่');if(!Array.isArray(S.chat))o.push('ประวัติข้อความ (รอบ 182): S.chat หาย')}catch(e){o.push('ตัวตรวจรอบ 182 พัง '+e.message)}return o});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(!Array.isArray(S.chat)){S.chat=CATS.map(()=>[]);fx.push(['loc182','ประวัติข้อความหาย สร้างใหม่ให้'])}if(LOC182.fail>=3){LOC182.sig={};LOC182.ref={};try{bakPrune(2)}catch(e){}save();fx.push(['loc182b','เก็บประวัติข้อความลงเครื่องใหม่'])}}catch(e){}});
function save(){if(window.__DUP||window.__SAVE_LOCK){if(window.__SAVE_LOCK&&!window.__DUP)ulk181(0);return}/* รอบ 181: ล็อกเซฟอยู่ ห้ามเขียนเซฟหลัก แต่เก็บความคืบหน้าแยกไว้ในเครื่อง (ulk181) ให้มีที่กู้ */try{if(window.__MW)window.__MW.preSave()}catch(e){}/* รอบ 206: ตรวจข้อมูลโลกปัจจุบัน (S.mw) ก่อนบันทึกทุกครั้ง ไม่ขวางการบันทึก */S.t=Date.now();if(typeof window.__SESS==='string'&&window.__SESS)S.ows=window.__SESS;/* รอบ 112: รอบเล่นที่สร้างเซฟนี้ ใช้ตัดสินว่ามีเครื่องอื่นเล่นต่อหลังจากนี้หรือไม่ */S.sv=Math.max(Math.floor(+S.sv)||0,Math.floor(+window.__SVFLOOR)||0)+1;/* รอบ 112: เดินต่อจากเลขสูงสุดที่เคยมีบนเซิร์ฟเวอร์และในเครื่อง *//* รอบที่ 68: เลขลำดับเซฟ เพิ่มทุกครั้งที่เซฟ ใช้เลือกเซฟข้ามเครื่องแทนเวลา (นาฬิกาเครื่องเพี้ยนไม่มีผล) */const K=window.__KEY||'ipo1';let js;try{const BP=window.__BOOTP,_led=(mnySeal(),xpgSeal()),o9=BP?Object.assign({},S,{x:BP.x,y:BP.y,alt:BP.alt}):Object.assign({},S);/* รอบ 278 และ 286: ปิดยอดสมุดบัญชีเงินและสมุดความก้าวหน้าให้ตรงกับเซฟก้อนนี้ก่อนคัดลอก */delete o9.ck;delete o9.dev;loc182(o9);const b9=JSON.stringify(o9);js=b9.length>2&&b9.charAt(b9.length-1)==='}'?b9.slice(0,-1)+',"ck":"'+sg99(b9)+'"}':b9}catch(e){SAVEH.fail++;SAVEH.err='stringify';saveWarn();return}
 if(!saveWrite(K,js)){SAVEH.fail++;saveWarn();return}
 SAVEH.fail=0;SAVEH.okT=S.t;if(ULK181.mine)ulkClr181();/* รอบ 181: ล็อกหายแล้ว เซฟหลักมีความคืบหน้าช่วงล็อกครบ ไม่ต้องเก็บแยกอีก */
 if(S.t-SAVEH.bakT>=BAK_GAP&&js.length<1500000){SAVEH.bakT=S.t;try{localStorage.setItem(bakPre()+S.t+'|a',js);bakPrune(BAK_MAX)}catch(e){}}}

//#endregion [game 000260]

//#region [game 000280] รอบที่ 9: ให้ตัวซิงก์ออนไลน์ (อยู่นอกบล็อกเกม) สั่งบันทึกล่าสุดก่อนส่งขึ้นเซิร์ฟเวอร… | addEventListener() document.addEventListe() window.__SAV
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.__SAVEFN=()=>save();/* รอบที่ 9: ให้ตัวซิงก์ออนไลน์ (อยู่นอกบล็อกเกม) สั่งบันทึกล่าสุดก่อนส่งขึ้นเซิร์ฟเวอร์ตอนปิดหน้า */
SAVEH.step=S.step;setInterval(()=>{try{if(S.step!==SAVEH.step){SAVEH.step=S.step;if(window.__CSYNC)window.__CSYNC.urgent=Date.now();save()}}catch(e){}},500);/* ขั้นพลังเปลี่ยนจากทุกทาง (ทะลวง ทัณฑ์สายฟ้า ผู้พัฒนา) บันทึกและส่งขึ้นเซิร์ฟเวอร์ทันที ไม่รอรอบ 5 วินาที */
CHK.push(()=>{const o=[],C=window.__CSYNC;if(C&&C.on){if(C.pend&&!document.hidden&&Date.now()-C.pendT>150000)o.push('ซิงก์เซฟออนไลน์: ค้างส่งเกิน 2.5 นาที');if(C.fail>=5)o.push('ซิงก์เซฟออนไลน์: ส่งล้มเหลวติดกัน '+C.fail+' ครั้ง');if(C.err&&(C.fail>=2||C.err.indexOf('readback')===0)){o.push('ซิงก์เซฟออนไลน์: เซฟไม่เข้าเซิร์ฟเวอร์ รหัส '+C.err+(C.err==='permission-denied'?' (กฎ Firestore ปฏิเสธ ให้ตรวจกฎตาม reports/status.md)':''));if((!C.warned||Date.now()-C.warned>600000)&&!/timeout|offline|unavailable|network|fetch|disconnect/i.test(C.err)){C.warned=Date.now();try{say('เตือน เซฟไม่เข้าเซิร์ฟเวอร์ รหัส '+C.err+' แจ้งผู้ดูแลเกม',1)}catch(e){}}/* รอบ 182: เน็ตช้าหรือหลุด ด่านตรวจจุดเดียว (NET180) เตือนเองที่ 2 นาที ตรงนี้พูดเฉพาะเซิร์ฟเวอร์ปฏิเสธจริง เดิมเตือนซ้อนสองข้อความ */}}return o});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{const C=window.__CSYNC;if(C&&C.on&&!document.hidden&&((C.pend&&Date.now()-C.pendT>150000)||C.fail>=5)&&typeof window.__CLOUD_FLUSH==='function'){C.pendT=Date.now();C.fail=0;window.__CLOUD_FLUSH(true);fx.push(['csync','ซิงก์เซฟออนไลน์ค้าง ส่งใหม่ให้แล้ว'])}});

//#endregion [game 000280]

//#region [game 000330] รอบ 192: เสียงชนผนังประจำสถานที่ | lastBlockMsg,lastBlockT,moveBlocked blockSay move
var lastBlockMsg='',lastBlockT=0,moveBlocked=false;function blockSay(t){const n=Date.now();if(t===lastBlockMsg&&n-lastBlockT<1500)return;lastBlockMsg=t;lastBlockT=n;say(t)}
function move(f){if(TB.on){moveBlocked=true;walk=false;blockSay(TB.ph==='prep'?'กำลังเตรียมรับทัณฑ์สายฟ้า ขยับออกจากจุดนี้ไม่ได้ กด B เพื่อยกเลิก':'ทัณฑ์สายฟ้ากำลังจะฟาด หนีไม่ได้');return}if(!Number.isInteger(S.x)||!Number.isInteger(S.y)||!zoneAt(S.x,S.y)){bugLog('เดิน','ตำแหน่งผู้เล่นผิดปกติก่อนเดิน '+S.x+','+S.y);return}moveBlocked=false;if(!PASS)PEND=null;const nx=S.x+DX[f],ny=S.y+DY[f];S.med=false;const z=zoneAt(nx,ny);if(!z){const z0=zoneAt(S.x,S.y);wbHit(z0&&z0.id,'edge');/* รอบ 192: เสียงชนผนังประจำสถานที่ */if(Date.now()-lastBump>1500)say(edgeTxt(f));lastBump=Date.now();moveBlocked=true;return}if(noclip.on&&isGM()){S.x=nx;S.y=ny;posNote();sfx('step');render();return}/* เดินทะลุของผู้พัฒนา: ทะลุคน หน้าผา ประตูเขต แต่ไม่หลุดนอกแผนที่ */
 if(altFix()>0){const nh=heightAt(nx,ny);if(nh<S.alt){walk=false;moveBlocked=true;wbCliff();blockSay('ข้างหน้าเป็นหน้าผา '+(nh?'สูงแค่ชั้น '+nh:'ลงถึงพื้น')+' เจ้าเกาะอยู่ชั้นที่ '+S.alt+' กด Page Down ปีนลงก่อน');return}}/* ปีนเขาอยู่: ช่องข้างหน้าเตี้ยกว่าชั้นที่เกาะ = หน้าผา เดินต่อไม่ได้ */
 {const c9=window.__MW&&window.__MW.sys&&window.__MW.sys.car?window.__MW.sys.car.C:null;if(c9&&c9.on&&walk===true){window.__MWWAIT=Date.now();return}}/* รอบ 227: นั่งในรถในโลกปัจจุบัน เดินอัตโนมัติไม่ชนคนหรือสิ่งของข้างรถ รอระบบรถเปลี่ยนเป็นขับอัตโนมัติ */const nb=npcBlk(nx,ny,z);if(nb){walk=false;moveBlocked=true;sfx('pbump');if(nb.vo!=='none')sfx('npc_'+(nb.vo||nb.npc),panOf(nb),1.01);blockSay('ชน '+nb.n+' ตรงนี้'+(objPt(nb)?objHint(nb):' กด Enter คุยได้'));return}{const sb=solidAt(nx,ny);if(sb&&!solidAt(S.x,S.y)){walk=false;moveBlocked=true;wbHit(sb.id,'solid',z.id);blockSay(sb.bt||'ชนผนัง'+sb.n+' เดินอ้อมไปตามผนัง ประตูอยู่ทาง'+solidDoorHint(sb));return}}{const mb=window.__MW?window.__MW.blk(nx,ny,S.x,S.y,1)/* รอบ 389 (B389-06): 1 = ก้าวจริงของผู้เล่น ตัวอื่นที่ถามทางเฉยๆ ไม่ใส่ */:'';if(mb==='\u0001')return;/* รอบ 212: เดินอัตโนมัติรอรถผ่าน ไม่หยุดเดิน */if(mb){walk=false;moveBlocked=true;wbHit((window.__MW.bumpK&&window.__MW.bumpK(nx,ny))||z.id,'solid',z.id);blockSay(mb);return/* รอบ 226: เสียงชนตามสิ่งที่ชนในย่านรื่นรมย์ 44 แบบ (ผู้บงการเลือก) ไม่รู้สิ่งที่ชนใช้เสียงชนของเขต */}}/* รอบ 206: โลกปัจจุบันตรวจกริดของเขตก่อนย้าย (ถนน ทางเท้า รั้ว กำแพง อาคาร เกาะกลางถนน) *//* อาคารตัน: ออกจากในผนังได้เสมอ (กันติดถาวรกรณีโหลดเซฟเก่าที่ยืนอยู่ในรอยเท้า) */const oz=zoneAt(S.x,S.y);if(z!==oz&&!PASS&&!(z.open&&oz.open)&&!(window.__MW&&window.__MW.sys&&window.__MW.sys.dist&&window.__MW.sys.dist.opAt(nx,ny,S.x,S.y))/* รอบ 364: ถนนที่ต่อกันจริงเดินผ่านได้เลย ไม่ถาม */){PEND={f};walk=false;moveBlocked=true;sfx('open');blockSay('ถึงทางเข้า '+z.n+(z.min>S.step?(z.safe?' (ขั้นยังไม่ถึง เข้าไม่ได้)':' (อันตราย เกินระดับของเจ้า)'):'')+' กด Enter เพื่อเข้า');return}if(z!==oz&&z.min>S.step&&!godOn()){moveBlocked=true;walk=false;wbHit(z.id,'gate',oz&&oz.id);blockSay('ยังเข้า '+z.n+' ไม่ได้ ต้องถึง'+realmName(z.min)+'ก่อน (ตอนนี้ '+realmName(S.step)+')');return}S.x=nx;S.y=ny;posNote();try{if(typeof HOOK.stepNet==='function')HOOK.stepNet();/* รอบ 273 (กฎเหล็กข้อ 22): ส่งตำแหน่งให้คนอื่นทุกก้าว ไม่จำกัดจังหวะ เครื่องช้าที่เดินชดเชยหลายก้าวในรอบเดียวก็ส่งครบ */const n9=Date.now(),d9=n9-(HOOK.stepAuT||0);if(Array.isArray(HOOK.stepAu)&&(d9>=60||d9<0)){HOOK.stepAuT=n9;HOOK.stepAu.forEach(f=>{try{f()}catch(e){}})}}catch(e){}/* รอบ 263 (B263-02): ก้าวแล้วเสียงรอบตัวขยับตามทันที ไม่รอรอบตัวจับเวลา */if(!(window.__MWRIDE&&window.__MWRIDE()))sfx('step');climbNote(nx-DX[f],ny-DY[f]);const nd0=ND.find(a=>!a.dead&&a.x===nx&&a.y===ny);if(nd0){nd0.dead=Date.now();add(nd0.id,1,'gath');const g2=HOOK.jdB&&HOOK.jdB('hb');if(g2)add(nd0.id,1,'gth2');/* รอบ 294 เคียวหยก */say('เก็บ '+I[nd0.id].n+(g2?' 2 ต้น':'')+' เข้ากระเป๋า');sfx('pick')}
 if(z!==oz){say('เข้าสู่ '+z.n+(z.safe?' ไม่มีอสูร':''));if(z.min>S.step&&!godOn())die('แรงกดดันปราณในหุบเขาทำให้เจ้าล้มลงทันที')}}

//#endregion [game 000330]

//#region [game 000420] setInterval() setInterval() setInterval(save)
/* ===== ticks ===== */
setInterval(()=>{try{const now=Date.now(),z=zoneAt(S.x,S.y);if(!z)return;altFix();if(HPN317.u!==hpU()||HPN317.s!==S.step)hpNames();/* รอบ 317 กับ 320: ขั้นเปลี่ยน เลขในชื่อยาและชื่อเกราะเปลี่ยนตาม */
 S.hp=Math.min(mhp(),S.hp+mhp()*(S.med||(HOOK.jdRg&&HOOK.jdRg())?.015:.004));/* รอบ 294 น้ำทิพย์ฟื้นฟู: ฟื้นเท่าตอนนั่งสมาธิ */qiRegen();if(S.med)medAdd183(medBase()*(1+medZB183(z))*spd,'z');
 monVoices(z);/* เสียงอสูรตามระยะได้ยินของแต่ละชนิดและทิศรอบตัว (กฎเหล็กหมวด 2) */ND.forEach(n=>{if(n.dead&&now-n.dead>60000)n.dead=0});if(S.step>lastStep)sfx('levelup');lastStep=S.step;if(buff&&now>buff){buff=0;say('เกราะปราณสลายไป')}
 /* การเดิน การไล่ การโจมตี และการเกิดใหม่ของอสูร ย้ายไปที่ระบบ AI อสูร (MAI) ส่วนรอบที่ 5 ท้ายไฟล์ */
 render();/* รอบ 143 ผู้พัฒนาสั่ง: บันทึกทุกวินาที (เครื่องช้าที่บันทึกครั้งละเกิน 25 มิลลิวินาที บันทึกทุก 3 วินาที กันเกมกระตุก) */if(!(SAVEH.cost>25&&now-(SAVEH.l143||0)<3000)){SAVEH.l143=now;const t9=performance.now();save();const d9=performance.now()-t9;SAVEH.cost=SAVEH.cost==null?d9:SAVEH.cost*.8+d9*.2}}catch(e){loopErr('เขตและเลือด',e)}},1000);
setInterval(()=>{try{if(!auto||mode!=='play')return;try{if(window.__AUTO2&&window.__AUTO2())return}catch(e){}const id=S.slots[lastSlot],k=id&&SK[id];if(!k){auto=false;return}if(CAST.on)return;
 if(!k.buff&&!k.heal){const R=effRng(k),z=zoneAt(S.x,S.y);if(!target||target.dead||!z||target.z!==z.id||dist(S,target)>R){target=nearest(R);if(!target){if(!warned){say('ออโต้รอเป้าหมายในระยะ '+R+' ก้าว');warned=1}return}}}
 if(S.qi<qiCost(k)){if(!warned){say('ออโต้หยุดชั่วคราว ลมปราณไม่พอ กด Z นั่งสมาธิ');warned=1}return}useSlot(lastSlot,1)}catch(e){loopErr('เดินและตีเอง',e)}},250);
setInterval(save,5000);

//#endregion [game 000420]

//#region [game 000460] if(!S.v2){S.v2=1;S.gold=Math.max(S.gold,10000)}if(typeof S.c
if(!S.v2){S.v2=1;S.gold=Math.max(S.gold,10000)}if(typeof S.coin!=='number'){S.coin=1000;['sw_wood','robe','badge'].forEach(i=>add(i,1,'newc'))}

//#endregion [game 000460]

//#region [game 000490] รอบ 206: โลกปัจจุบันใช้ตัวหาเส้นทางบนกริดของเขต | awT,awHist setInterval() CHK.push()
let awT=0,awHist=[];/* awHist = ตำแหน่ง 12 ก้าวหลังสุดของการเดินอัตโนมัติ ใช้จับการเดินวนซ้ำ */ /* เดินอัตโนมัติก้าวละ 0.14 วินาที ขั้น 2 ขึ้นไปเร็วขึ้น 10% (0.127 วินาที) */
setInterval(()=>{try{if(!walk){if(awHist.length)awHist.length=0;return}if(mode!=='play')return;const nw=Date.now();if(nw-awT<140/spdMul()-8)return;awT=nw;if(!goal){walk=false;return}
 const gm=goal.mon;if(gm){const z0=zoneAt(S.x,S.y);if(gm.dead||!MS.includes(gm)||!z0||gm.z!==z0.id){walk=false;goal=null;return say(gm.dead?'อสูรที่ติดตามตายแล้ว หยุดติดตาม':'อสูรที่ติดตามออกนอกเขตนี้แล้ว หยุดติดตาม')}
  if(dist(S,gm)<1.6){walk=false;goal=null;target=gm;return say('ถึงตัว '+MD[gm.k].n+' แล้ว ล็อกเป้าไว้ กดทักษะโจมตีได้เลย')}}/* ติดตามอสูร (Shift+A หรือปุ่มติดตามบนโทรศัพท์): เดินตามตำแหน่งปัจจุบันของอสูร ถึงตัวแล้วหยุดและล็อกเป้า */
 if(goal.nd){if(goal.nd.dead||!ND.includes(goal.nd)){const nr=dist(S,goal.nd)<1.5;walk=false;goal=null;return nr?undefined:say('สมุนไพรนี้ถูกเก็บไปแล้ว หยุดเดิน')}goal.x=goal.nd.x;goal.y=goal.nd.y}if(goal.gr&&!S.ground.includes(goal.gr)){const nr=dist(S,goal.gr)<1.5;walk=false;goal=null;return nr?undefined:say('ของชิ้นนี้ไม่อยู่แล้ว หยุดเดิน')}/* เป้าเป็นสมุนไพรหรือของตกพื้น (Shift M) */
 const dx=goal.x-S.x,dy=goal.y-S.y;if(Math.hypot(dx,dy)<1){walk=false;const pk=goal.nd||goal.gr||goal.rd;say('ถึง '+goal.n+' แล้ว'+(/^ทางไป/.test(goal.n)?' เดินข้ามเขตต่อแล้วกด Enter เพื่อเข้า':''));if(pk){goal=null;try{A.enter()}catch(e){bugLog('เก็บของ','เก็บอัตโนมัติผิดพลาด '+(e&&e.message))}}return}
 {const zc=zoneAt(S.x,S.y),dd=Math.hypot(dx,dy);if(goal.npc&&zc&&zc.id===goal.z&&dd<=2){walk=false;say((objPt(goal)?'ถึง ':'ถึงตัว ')+goal.n+' แล้ว'+(objPt(goal)?objHint(goal):' กด Enter คุยได้'));return}}/* เป้าเป็นคน: หยุดในระยะคุย (คุยได้ไม่เกิน 2.5 ก้าว) ไม่เดินเข้าไปชนตัวคน เดิมเดินจนชนแล้วหยุดพร้อมเสียงกระแทก */
 const sx=Math.sign(dx),sy=Math.sign(dy);let ch=null;const free=(ax,ay)=>{const q=zoneAt(S.x+ax,S.y+ay);return !!q&&!npcBlk(S.x+ax,S.y+ay,q)&&(!SOLID.length||!!solidAt(S.x,S.y)||!solidAt(S.x+ax,S.y+ay))&&!(window.__MW&&window.__MW.blk(S.x+ax,S.y+ay,S.x,S.y))};
 if(window.__MW&&window.__MW.here())ch=window.__MW.next(goal);else if(SOLID.length)ch=swNext(goal);/* รอบ 206: โลกปัจจุบันใช้ตัวหาเส้นทางบนกริดของเขต *//* รอบที่ 15: เส้นตรงถึงเป้าทะลุตัวอาคาร = คำนวณทางอ้อมรอบอาคาร (BFS ในเขตเดียวกัน) */
 {const bk=awHist[awHist.length-1];for(const q of [0,1])for(const a of [[sx,sy],[sx,0],[0,sy]]){if(!ch&&(a[0]||a[1])&&(q||(S.x+a[0])+','+(S.y+a[1])!==bk)&&free(a[0],a[1]))ch=a}}/* รอบ 312 (B312-10): อ้อมคนที่ยืนขวางไปข้างหนึ่งก้าวแล้ว ก้าวต่อไปต้องเดินหน้า ห้ามถอยกลับช่องที่เพิ่งออกมาถ้ายังมีช่องอื่นให้เดินหน้า เดิมขึ้นเหนือหรือลงใต้ตรงๆ แล้วมีคนขวางตรงทาง เดินอ้อมแล้วถอยกลับซ้ำจนหยุดทุกครั้ง */
 if(!ch){const sd=sx&&!sy?[[0,1],[0,-1]]:sy&&!sx?[[1,0],[-1,0]]:[];for(const a of sd){if(free(a[0],a[1])){ch=a;break}}}/* ทางตรงมีคนขวาง: ก้าวอ้อมข้างหนึ่งก้าว ไม่หยุดเดินทันที */
 {const key=S.x+','+S.y,wt=!!(window.__MWWAIT&&Date.now()-window.__MWWAIT<600);window.__MWWG=1;if(!wt){if(awHist.filter(k=>k===key).length>=3){walk=false;awHist.length=0;return say('หยุด: เดินวนที่เดิม ไปต่อไม่ได้')}awHist.push(key);if(awHist.length>12)awHist.shift()}}/* รอบ 216: กำลังรอรถผ่านไม่ใช่เดินวนที่เดิม *//* กันเดินวน: ยืนจุดเดิมครบ 3 ครั้งใน 12 ก้าวล่าสุด หยุดเอง */
 if(!ch){walk=false;return say('หยุด: ไม่มีทางไปต่อ')}const zn=zoneAt(S.x+ch[0],S.y+ch[1]);if(zn.min>S.step&&!godOn()){walk=false;return say('หยุด: ข้างหน้าคือ '+zn.n+' อันตรายเกินระดับของเจ้า')}
 const f=DX.findIndex((v,i)=>v===ch[0]&&DY[i]===ch[1]);S.f=f;const px=S.x,py=S.y;move(f);if(walk&&S.x===px&&S.y===py&&!(window.__MWWAIT&&Date.now()-window.__MWWAIT<600)){walk=false;say('หยุด: ก้าวต่อไปไม่ได้')}/* รอบ 212: กำลังรอรถผ่านไม่ใช่ก้าวไม่ได้ *//* move() สั่งหยุดเองเกือบทุกกรณี บรรทัดนี้กันกรณีที่เหลือไม่ให้ค้างวนเดินอยู่กับที่ */render()}catch(e){loopErr('เฝ้าการเดิน',e)}},20);
CHK.push(()=>{const o=[];if(!Array.isArray(awHist)||awHist.length>12)o.push('เดินอัตโนมัติ: ประวัติตำแหน่งผิดปกติ');if(walk&&!goal)o.push('เดินอัตโนมัติ: เปิดเดินอยู่แต่ไม่มีเป้าหมาย');if(walk&&goal&&!(Number.isFinite(goal.x)&&Number.isFinite(goal.y)))o.push('เดินอัตโนมัติ: พิกัดเป้าหมายผิดปกติ');return o});

//#endregion [game 000490]

//#region [game 000520] รอบ 179 (24 พ.ย. 2569 ผู้บงการแจ้ง เปลี่ยนชื่อแล้วชื่อหาย): เลือกชื่อตัวละครตอนเข้าเ… | NAMEOK179 pickName179 CHK.push() (window.__R5FXH=window(
/* ===== รอบ 179 (24 พ.ย. 2569 ผู้บงการแจ้ง เปลี่ยนชื่อแล้วชื่อหาย): เลือกชื่อตัวละครตอนเข้าเกม
   เดิมเขียนทับชื่อในเซฟด้วยชื่อจากหน้าเข้าสู่ระบบทุกครั้ง ถ้าอ่านชื่อจากบัญชีบนเซิร์ฟเวอร์ไม่ได้ (Firestore โควตาเต็ม เน็ตช้าเกิน 6 วินาที) ได้ชื่อ ผู้ฝึกตน แล้วบันทึกทับชื่อจริง
   หรือได้ชื่อที่พิมพ์ตอนเข้าสู่ระบบ (ชื่อเก่าก่อนเปลี่ยน)
   ลำดับใหม่: ชื่อจากบัญชีบนเซิร์ฟเวอร์ (อ่านได้จริง) > ชื่อในเซฟ > ชื่อที่จำไว้ในเครื่องนี้ของอีเมลนี้ > ชื่อที่พิมพ์ > ชื่อในเซฟเดิม ไม่มีทางได้ชื่อว่างหรือชื่อตั้งต้นทับชื่อจริง */
const NAMEOK179=n=>typeof n==='string'&&n.trim().length>=2&&n.trim().length<=24&&n.trim()!=='ผู้ฝึกตน';
function pickName179(sv){try{const src=window.__NAMESRC||'',nw=window.__NAME;if((src==='srv'||src==='new'||src==='local')&&NAMEOK179(nw))return String(nw).trim();if(NAMEOK179(sv))return String(sv).trim();
 try{for(const k of ['ipo_rem','ipo_pre']){const r=JSON.parse(localStorage.getItem(k)||'null');if(r&&String(r.m||'').toLowerCase()===String(window.__EMAIL||'').toLowerCase()&&NAMEOK179(r.n))return String(r.n).trim()}}catch(e){}
 if(NAMEOK179(nw))return String(nw).trim();return String(sv||nw||'ผู้ฝึกตน')}catch(e){return String(sv||window.__NAME||'ผู้ฝึกตน')}}
/* รอบ 277: ชื่อบัญชีที่อ่านได้จริง (หรือที่เพิ่งเปลี่ยนด้วยยันต์) คือชื่อจริงเสมอ ชื่อในเกมต้องตรงกัน ไม่ตรงให้ตัวซ่อมคืน (B277-01 B277-02) */
const accN277=()=>window.__NAMESRC==='srv'&&NAMEOK179(window.__NAME)?String(window.__NAME).trim():'';
const nmChk277=()=>{const o=[];try{const a=accN277();if(typeof S.pname!=='string'||S.pname.trim().length<2)o.push('ชื่อตัวละคร: ชื่อว่างหรือผิดรูป');else if(S.pname==='ผู้ฝึกตน'&&NAMEOK179(pickName179('')))o.push('ชื่อตัวละคร: เป็นชื่อตั้งต้น ทั้งที่มีชื่อจริงอยู่');else if(a&&S.pname!==a)o.push('ชื่อตัวละคร: ไม่ตรงกับชื่อบัญชี')}catch(e){o.push('ชื่อตัวละคร ตัวตรวจพัง '+e.message)}return o};
CHK.push(nmChk277);(window.__R5DGH=window.__R5DGH||[]).push(is=>{nmChk277().forEach(m=>is.push(m))});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const a=accN277();if(typeof S.pname!=='string'||S.pname.trim().length<2||(S.pname==='ผู้ฝึกตน'&&NAMEOK179(pickName179('')))||(a&&S.pname!==a)){const n=pickName179(NAMEOK179(S.pname)?S.pname:'');if(n&&n!==S.pname){S.pname=n;try{save()}catch(e){}fx.push(['name179','คืนชื่อตัวละคร '+n])}}}catch(e){}});

//#endregion [game 000520]

//#region [game 000540] PEND,PASS
let PEND=null,PASS=0;

//#endregion [game 000540]

//#region [game 000650] ขี่กระบี่เหาะ (คำสั่ง 31 ตุลาคม 2569 รอบที่ 5: ยกเลิกพลังเหาะ ใช้ลมปราณหลอดเดียว) ลม… | flyOwn canFly FLYMAX flyDrain flyW
/* ขี่กระบี่เหาะ (คำสั่ง 31 ตุลาคม 2569 รอบที่ 5: ยกเลิกพลังเหาะ ใช้ลมปราณหลอดเดียว) ลมปราณเต็มหลอดเหาะได้ 30 นาทีที่สร้างรากฐานขั้น 1 ขั้นละ +10 นาที
   ขึ้นกระบี่ต้องมีลมปราณอย่างน้อย 10% ระหว่างเหาะลมปราณลดลงเรื่อยๆ และไม่ฟื้นเอง ลมปราณหมด = ลงพื้นเอง เสียงขึ้นลงกระบี่ลงทะเบียนที่ HOOK.flyFx (ระบบเสียง) */
/* รอบที่ 7: ขั้นแก่นทองคำขึ้นไป (ขั้น 20 ถึง 49) บินได้เองด้วยพลังของตน ไม่ต้องเรียนวิชาขี่กระบี่และไม่ต้องใช้กระบี่ (นิยายเซียน: ผู้ฝึกตนระดับก่อตัวทองเหินฟ้าได้เอง)
   ขั้นสร้างรากฐานยังต้องเรียนวิชาขี่กระบี่ ใช้ลมปราณหลอดเดียวเหมือนเดิม ขณะบินยังโจมตีไม่ได้ ต้องลงพื้นก่อน */
const flyOwn=()=>S.step>=20;
const canFly=()=>!(window.__RJ200&&window.__RJ200.at())&&!(window.__MW&&window.__MW.here())&&/* รอบ 206: โลกปัจจุบันไม่มีปราณ เหาะไม่ได้ */(!!(S.boat&&S.fl)||S.step>=20||(Array.isArray(S.known)&&S.known.includes('fly')&&S.step>=10));/* รอบ 200: บนดาวเหรินเจียนปราณเบาบาง เหาะไม่ได้ */
const FLYMAX=()=>30+Math.max(0,S.step-10)*10;const flyDrain=()=>mqi()/(FLYMAX()*60);let flyW=0;
const flyFx=on=>{try{if(HOOK.flyFx)HOOK.flyFx(on)}catch(e){bugLog('เหาะ',e.message)}};
A.fly=function(){if(S.fl){const wb=S.boat;S.boat=0;S.fl=false;if(wb){flyFx(false);snd18('creaktree',.6);if(window.__SHIP&&window.__SHIP.land(wb))return;say('ลงจากเรือเหาะ ยืนบนพื้น');return}say((flyOwn()?'ลงมายืนบนพื้น':'ลงจากกระบี่')+' ลมปราณเหลือ '+Math.floor(S.qi)+' จาก '+mqi());flyFx(false);return}
 if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด ขึ้นฟ้าหนีไม่ได้');
 if(window.__RJ200&&window.__RJ200.at())return say('ร่างคนธรรมดาเหาะไม่ได้ ต้องเดินเท้า');/* รอบ 200 207 */if(window.__MW&&window.__MW.here())return say('ร่างคนธรรมดาเหาะไม่ได้ ต้องเดินเท้า');/* รอบ 206 207 */
  if(!canFly())return say('ต้องเรียนวิชาขี่กระบี่และถึงขั้นสร้างรากฐานก่อน');
 if(CAST.on)castCancel('ขึ้นกระบี่');const need=Math.ceil(mqi()*.1);if(S.qi<need)return say('ลมปราณไม่พอขี่กระบี่ ต้องมี '+need+' ตอนนี้ '+Math.floor(S.qi));
 S.fl=true;S.med=false;S.alt=0;flyW=0;say((flyOwn()?'ลอยขึ้นฟ้า บินได้อีกราว ':'ขี่กระบี่ขึ้นฟ้า เหาะได้อีกราว ')+Math.max(1,Math.round(S.qi/flyDrain()/60))+' นาที');flyFx(true)};
setInterval(()=>{try{if(!S.fl||S.boat)return;S.qi=Math.max(0,S.qi-flyDrain());if(!(S.qi>0)){S.fl=false;say('ลมปราณหมด ลงมายืนบนพื้น');try{if(HOOK.landFx)HOOK.landFx()}catch(e){}return}
 const p=Math.floor(100*S.qi/mqi());if([50,25,10].includes(p)&&p!==flyW){flyW=p;say('ลมปราณเหลือ '+p+'% ระหว่างเหาะ')}}catch(e){loopErr('ลมปราณตอนบิน',e)}},1000);

//#endregion [game 000650]

//#region [game 001030] medHall183 medReg183() setInterval()
const medHall183=()=>{if(!S.sect)return 0;const h=W.find(w=>w.hall&&w.hall===S.sect&&dist(S,w)<=2),z=zoneAt(S.x,S.y);return h&&z?Math.max(0,1-medZB183(z)):0};medReg183('hall','ห้องโถงชีพจรปราณของสำนัก',medHall183);
setInterval(()=>{try{if(!S.med||!S.sect)return;const b=medHall183();if(b>0)medAdd183(medBase()*b*spd,'hall')}catch(e){loopErr('นั่งสมาธิในสำนัก',e)}},1000);

//#endregion [game 001030]

//#region [game 001040] [รวมจากไฟล์แพตช์ 12] PATCH 9 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ระบบตรวจสอบบักอัตโนมัติตลอ…

/* ===== [รวมจากไฟล์แพตช์ 12] PATCH 9 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ระบบตรวจสอบบักอัตโนมัติตลอดเวลา + ซ่อมแซมข้อมูลเสียอัตโนมัติ (กด Shift+F8 ดูรายงาน) ===== */
{const ER=window.__ERRS=window.__ERRS||[];let lastE=0,nE=0,nF=0;const lastFix={};let SELF=[];
 const rec=m=>{ER.push(new Date().toTimeString().slice(0,8)+' '+m);if(ER.length>50)ER.shift();nE++;bugLog('ข้อผิดพลาด',m);if(Date.now()-lastE>20000){lastE=Date.now();(isGM()&&devNote('ข้อผิดพลาดในเครื่องนี้: '+String(m).slice(0,160)))}};
 if(window.addEventListener){window.addEventListener('error',e=>rec('error: '+(e&&e.message)));window.addEventListener('unhandledrejection',e=>rec('promise: '+((e&&e.reason&&e.reason.message)||(e&&e.reason))))}
 /* รอบ 291 (B291-02): ซ่อมเรื่องเดิมตั้งแต่ 10 รอบในหนึ่งนาที แปลว่าซ่อมไม่หายแต่วนทำอยู่ ตัวตรวจฟ้องให้เห็นว่าเรื่องไหน
    รอบ 389 (B389-05): นับเป็นรอบ (ซ่อมห่างกันไม่ถึง 1 วินาทีคือรอบเดียวกัน) เดิมนับทีละชิ้น ซ่อมของ 10 ชิ้นหายในรอบเดียวก็ถูกฟ้องว่าซ่อมไม่จบ */
 const RP291={L:{},bad:{}};window.__RP291=RP291;const rep291=(k,m)=>{const n=Date.now(),a=RP291.L[k]=(RP291.L[k]||[]).filter(t=>n-t<60000);if(a.length&&Math.abs(n-a[a.length-1])<1000)return;a.push(n);if(a.length>=10)RP291.bad[k]={t:n,m:String(m).slice(0,80)}};
 CHK.push(()=>{const n=Date.now(),o=[];Object.keys(RP291.bad).forEach(k=>{if(n-RP291.bad[k].t<120000)o.push('ตัวซ่อม: ซ่อมเรื่องเดิมซ้ำไม่จบ '+RP291.bad[k].m)});return o});
 const fx=(k,m)=>{nF++;rep291(k,m);if(!lastFix[k]||Date.now()-lastFix[k]>600000){lastFix[k]=Date.now();(isGM()&&devNote('ซ่อมเองแล้วในเครื่องนี้: '+m))}};
 const fin=v=>typeof v==='number'&&isFinite(v);
 const told=m=>{fx('r5_'+m[0],m[1]);bugLog('ซ่อมอัตโนมัติ',m[1])};
 /* one=1 ทำแค่ส่วนหลัก ตัวซ่อมย่อยของทุกระบบให้ตัวแบ่งงาน WDT ข้างล่างทำต่อทีละส่วน (รอบ 331) เรียกเปล่าทำครบทุกตัวทันที */
 function watchdog(one){
  if(!Number.isInteger(S.step)||S.step<0||S.step>=R.length){const g=xpgGood(0);xpg('zf',()=>{S.step=g===null?Math.max(0,Math.min(R.length-1,Math.floor(+S.step)||0)):g});fx('step','ขั้นพลังผิดปกติ')}/* รอบ 286: ขั้นพลังที่เสีย คืนจากสมุดความก้าวหน้า เดิมกลายเป็นขั้นแรก */
  ['exp','gold','coin','sm','sh','sx'].forEach(k=>{if(S[k]!=null&&(!fin(S[k])||S[k]<0)){const g=fin(S[k])?null:k==='exp'?xpgGood(1):mnyGood(MLF.indexOf(k)),v=g===null||g===undefined?0:g;if(k==='exp')xpg('zf',()=>{S.exp=v});else mny('zf',()=>{S[k]=v});fx('num'+k,'ค่า '+k+' ผิดปกติ '+(v>0?'คืนเป็นยอดล่าสุดที่ถูกต้อง':'ตั้งเป็น 0'))}});/* รอบ 278: ยอดเงินที่เสียจนไม่ใช่ตัวเลข คืนจากสมุดบัญชีเงิน เดิมตั้งเป็น 0 เงินหายทั้งกระเป๋า */
  if(!fin(S.hp)){S.hp=mhp();fx('hp','เลือดผิดปกติ')}else if(S.hp>mhp()){S.hp=mhp()}else if(S.hp<=0&&mode!=='dead'){S.hp=1;fx('hp0','เลือดติดลบ')}
  if(!fin(S.qi)){S.qi=mqi();fx('qi','ปราณผิดปกติ')}else if(S.qi>mqi())S.qi=mqi();else if(S.qi<0)S.qi=0;
  if(!fin(S.x)||!fin(S.y)||!zoneAt(S.x,S.y)){posAllow();S.x=SP0[0];S.y=SP0[1];posNote();S.med=false;walk=false;fx('pos','ตำแหน่งอยู่นอกแผนที่ ย้ายกลับหมู่บ้าน')}
  {const n=ilMend();if(n)fx('inv','พบไอเทมผิดปกติในกระเป๋า '+n+' ช่อง ซ่อมแล้ว')}/* รอบ 284: จำนวนที่เสียคืนจากสมุดของ เดิมลบทั้งช่อง */
  if(S.wpn&&!I[S.wpn]){S.wpn=null;fx('wpn','อาวุธที่สวมไม่ถูกต้อง')}if(S.arm&&!I[S.arm]){S.arm=null;fx('arm','เกราะที่สวมไม่ถูกต้อง')}
  if(!Array.isArray(S.known)){S.known=['fist'];fx('kn0','รายการวิชาเสีย')}else{const n=S.known.length;S.known=S.known.filter(k=>SK[k]);if(!S.known.length)S.known=['fist'];if(S.known.length!==n)fx('kn','พบวิชาที่ไม่มีอยู่ นำออกแล้ว')}
  if(!Array.isArray(S.slots)||S.slots.length!==10){S.slots=Array.from({length:10},(_,i)=>(Array.isArray(S.slots)&&S.slots[i])||null);fx('slots0','ช่องทักษะผิดรูปแบบ')}
  S.slots.forEach((k,i)=>{if(k&&(!SK[k]||!S.known.includes(k))){S.slots[i]=null;fx('slot','ช่องทักษะ '+(i+1)+' ผิดปกติ ถอดออก')}});
  if(S.sect&&!SECT[S.sect]){S.sect=undefined;fx('sect','สำนักไม่ถูกต้อง')}
  if(!Array.isArray(S.ground)){S.ground=[];fx('gr0','พื้นที่ของตกเสีย')}else if(S.ground.some(g=>!g||!fin(g.x)||!fin(g.y))){S.ground=S.ground.filter(g=>g&&fin(g.x)&&fin(g.y));fx('gr','ของตกบนพื้นผิดปกติ')}
  if(S.ground.length>300)S.ground.splice(0,S.ground.length-300);
  if(Array.isArray(S.chat))S.chat.forEach(c=>{if(Array.isArray(c)&&c.length>400)c.splice(0,c.length-300)});
  MS.forEach(m=>{if(!fin(m.hp)||!fin(m.x)||!fin(m.y)){m.hp=MD[m.k].hp;m.x=m.home[0];m.y=m.home[1];fx('mon','มอนสเตอร์ผิดปกติ รีเซ็ตแล้ว')}});
  if((mode==='menu'&&(!mn||!mn.items||!mn.items.length))||(mode==='slot'&&(!mn||!mn.pick))||(mode==='confirm'&&typeof cbk!=='function')||(mode==='input'&&$('in').hidden)){mode='play';fx('mode','เมนูค้าง ปิดให้แล้ว')}
  if(walk&&!goal){walk=false;fx('walk','เดินอัตโนมัติค้าง')}
  if(walk&&goal&&!(fin(goal.x)&&fin(goal.y))){walk=false;goal=null;fx('walk2','เป้าเดินอัตโนมัติมีพิกัดผิดปกติ ยกเลิกแล้ว')}
  if(awHist.length>12)awHist.length=0;
  if(walk&&mode==='play'&&goal&&goal.mon&&((goal.mon.dead&&Date.now()-goal.mon.dead>1500)||!MS.includes(goal.mon))){walk=false;goal=null;fx('trk','ยังเดินตามอสูรที่ตายหรือหายไปแล้ว หยุดให้แล้ว')}/* ติดตามอสูร */
  if(mobGrp&&!mobGs().some(x=>x[0]===mobGrp)){mobGrp=null;mobSig='';fx('mobg','หมวดเมนูโทรศัพท์ผิดปกติ กลับหน้าหลักให้แล้ว')}/* เมนูโทรศัพท์ */
  if(auto&&!(S.slots[lastSlot]&&SK[S.slots[lastSlot]])){auto=false;fx('auto','ออโต้ไม่มีทักษะ ปิดให้แล้ว')}
  if(!Array.isArray(S.chat)||S.chat.length<CATS.length||S.chat.some(c=>!Array.isArray(c))){const oc=Array.isArray(S.chat)?S.chat:[];S.chat=Array.from({length:CATS.length},(_,i)=>Array.isArray(oc[i])?oc[i]:[]);fx('chat0','โครงแชทเสีย ซ่อมแล้ว')}
  if(S.giftAllT!=null&&typeof S.giftAllT==='number'&&(!fin(S.giftAllT)||S.giftAllT<0)){S.giftAllT=Date.now();fx('gat','ค่าเวลารับของขวัญผิดปกติ ตั้งใหม่เป็นตอนนี้')}
  if(S.fl&&!canFly()){S.fl=false;fx('fl','สถานะเหาะไม่ตรงกับขั้นพลังหรือวิชา ลงพื้นให้แล้ว')}/* กฎเหล็กหมวด 3: อยู่บนฟ้าได้เฉพาะขั้นสร้างรากฐานที่เรียนวิชาขี่กระบี่แล้ว เสียงเดินจึงตรงกับสถานะจริง */
  if(S.fp!=null){delete S.fp;fx('fp2','พบค่าพลังเหาะเก่า ลบทิ้งแล้ว ใช้ลมปราณหลอดเดียว')}
  if(!Number.isInteger(S.alt)||S.alt<0||S.alt>ALT_MAX){if(S.alt!=null)fx('alt','ชั้นความสูงตอนปีนเขาผิดปกติ ตั้งกลับเป็นยืนบนพื้น');S.alt=0}
  else if(S.alt>0&&(S.fl||S.alt>heightAt(S.x,S.y))){S.alt=S.fl?0:heightAt(S.x,S.y);fx('alt2','ชั้นที่ปีนไม่ตรงกับภูเขาตรงนั้น ปรับให้ตรงแล้ว')}/* กฎเหล็กหมวด 3: อยู่สูงจากพื้นได้เฉพาะตอนเกาะภูเขาที่สูงพอจริง */
  try{const AU=window.__AUDIO;if(AU&&typeof AU.repair==='function')AU.repair().forEach(m=>fx('aud_'+m[0],m[1]))}catch(e){rec('watchdog เสียง: '+e.message)}
  try{if(typeof window.__MPFIX==='function')window.__MPFIX().forEach(m=>fx('mp_'+m[0],m[1]))}catch(e){rec('watchdog ออนไลน์: '+e.message)}
  try{if(typeof window.__R5FIX==='function')window.__R5FIX(one).forEach(told)}catch(e){rec('watchdog รอบที่ 5: '+e.message)}/* รอบที่ 5: อสูรค้างหรือออกนอกเขต รีเซ็ตกลับจุดเกิด / รวมพลังค้าง / หวาดกลัวค้าง / ช่องเสียงเสีย / ตัวเฝ้ากันวาร์ปและกันเสกของ *//* ระบบตำแหน่งเรียลไทม์: แท็บซ้อน การฟังช่องรอบตัว *//* ระบบเสียง: ช่วงห่างเสียงเท้า ดนตรีค้างเสียงเบา ชุดเสียงที่ถอดรหัสไม่ครบ */
 }
 function selfCheck(){const is=[];
  Object.keys(SHOP).forEach(k=>SHOP[k].forEach(id=>{if(!I[id]||typeof I[id].p!=='number')is.push('ร้าน '+k+' ไอเทม '+id)}));
  Object.keys(RECIPES).forEach(k=>RECIPES[k].forEach(r=>{if(!I[r.o])is.push('สูตร '+r.o);Object.keys(r.m).forEach(m=>{if(!I[m])is.push('วัตถุดิบ '+m)})}));
  Object.keys(BOSS_DROP).forEach(k=>{if(!MD[k])is.push('บอส '+k);BOSS_DROP[k].forEach(r=>{if(r.id&&!I[r.id])is.push('ดรอป '+r.id)})});
  Object.keys(MD).forEach(k=>{const d=MD[k];if(!d.n||!fin(d.hp)||!fin(d.atk)||!Array.isArray(d.it))is.push('มอนสเตอร์ '+k);if(d.rng!=null&&!(d.rng>=1.5&&d.rng<=((window.__BC125&&window.__BC125.L&&window.__BC125.L[k])?30:12)))is.push('ระยะโจมตีอสูร '+k)/* รอบ 153: บอสที่ตั้งค่ารอบ 125 ตีไกลได้ถึง 30 ก้าว เดิมตัวตรวจยังใช้เพดาน 12 ผู้พัฒนาได้ยินข้อมูลผิดปกติทุกครั้งที่เข้าเกม */});
  Object.keys(SK).forEach(k=>{const d=SK[k];if(!d.n||!(d.passive||d.heal||d.buff||fin(d.rng)))is.push('ทักษะ '+k)});
  Object.keys(LV).forEach(k=>{if(!I[k])is.push('ระดับไอเทม '+k)});
  W.forEach(w=>{const z=zoneAt(w.x,w.y);if(!z||z.id!==w.z)is.push('จุด '+w.n)});
  if(!Array.isArray(S.chat)||S.chat.length<CATS.length)is.push('โครงแชท S.chat');
  if(S.giftAllT!=null&&typeof S.giftAllT==='number'&&!fin(S.giftAllT))is.push('ค่า S.giftAllT');
  if(typeof window.__BGRUN!=='function')is.push('ตัวตรวจเบื้องหลัง __BGRUN หาย');
  try{const AU=window.__AUDIO,D=AU&&typeof AU.diag==='function'?AU.diag():null;if(!D)is.push('ระบบเสียง: ตัวตรวจ __AUDIO.diag หาย');else D.problems.forEach(p=>is.push(p))}catch(e){is.push('ระบบเสียง: ตรวจไม่ได้ '+e.message)}
  try{if(typeof window.__MPDIAG==='function')window.__MPDIAG().forEach(p=>is.push(p))}catch(e){is.push('ออนไลน์: ตรวจไม่ได้ '+e.message)}
  try{if(typeof window.__R5DIAG==='function')window.__R5DIAG().forEach(p=>is.push(p))}catch(e){is.push('รอบที่ 5: ตรวจไม่ได้ '+e.message)}/* รอบที่ 5: ระยะวิชา บอส x1.5 กระต่ายทุ่งละ 100 อาณาเขตอสูร ช่องเสียง ชุดเสียงใหม่ */
  PEAKS.forEach(p=>{const z=zoneAt(p.x,p.y);if(!z||z.id!==p.z||p.x<0||p.y<0||!(p.h>=1&&p.h<=ALT_MAX)||!(p.r>p.h)||heightAt(p.x,p.y)!==p.h)is.push('ภูเขา '+p.n+' ตั้งค่าผิด')});
  {const kc=k=>{const sh=k.startsWith('S+'),b=sh?k.slice(2):k;return(sh?'S+':'')+(/^[a-z]$/.test(b)?'Key'+b.toUpperCase():/^\d$/.test(b)?'Digit'+b:({'/':'Slash','\\':'Backslash','.':'Period',',':'Comma','[':'BracketLeft',']':'BracketRight',' ':'Space'})[b]||b)};/* ชื่อในตาราง KEYS (เช่น S+a) เป็นรหัสปุ่ม (S+KeyA) */
  ['climbUp','climbDn','musUp','musDn','sfxUp','sfxDn','trackNear','mradarB','herbMenu'].forEach(a=>{if(typeof A[a]!=='function')is.push('ปุ่ม '+a+' ไม่มีคำสั่ง');const k=Object.keys(KEYS).find(x=>KEYS[x]===a);if(!k)is.push('ปุ่ม '+a+' ไม่ได้ผูกคีย์บอร์ด');else{const c=kc(k);if(!MAIN.some(m=>m[1]===c))is.push('ปุ่ม '+a+' ไม่มีในเมนูโทรศัพท์');if(!$('pad').querySelector('[data-code="'+c+'"]'))is.push('ปุ่ม '+a+' ไม่มีในแผงปุ่มสัมผัส')}})}
  {const T1=['smith_1','armor_1','herb_1','talman_1','tgroup_1','healer_1'],cnt={};W.forEach(w=>{if(!w.npc)return;if(w.z==='v'&&(/_[1-9]$/.test(w.npc)||T1.includes(w.npc)))is.push('หมู่บ้านเริ่มต้นมีร้านหรือครูระดับสูง '+w.n);if(w.ps||w.fo)return;/* รอบ 295: คนในสำนักส่วนตัวและผู้ติดตามใช้รหัสชนิดเดียวกันทุกคน มีตัวตรวจคนซ้ำของตัวเอง (chkPS) */const k=w.z+'|'+(w.fk&&w.fid!=null?'fid'+w.fid:w.npc+(w.obj||w.vis104?'|'+w.n:''));/* รอบ 295 (B295-08): ผู้มาเยือน (vis104) คนละคนสุ่มได้เมืองเดียวกันบางวัน นับคนซ้ำจากชื่อ */ /* รอบ 277: สิ่งของ (obj เช่น แปลงผัก ตู้จ่ายน้ำมัน บันได) มีหลายชิ้นในเขตเดียวได้ ฟ้องเมื่อชื่อซ้ำกันเท่านั้น */ /* รอบ 159: ชาวนครที่ออกไปเดินนอกเมืองมีรหัสชนิดซ้ำกันข้ามเมืองได้ ให้นับคนซ้ำจากรหัสตัวคน fid แทน */cnt[k]=(cnt[k]||0)+1;if(cnt[k]===2)is.push('คนซ้ำในเขตเดียวกัน '+w.n)})}/* กฎเหล็กหมวด 7 ข้อ 4 และ 5 */
  R.forEach((r,i)=>{if(r.length<4||r.some(v=>!fin(v)))is.push('ตารางพลัง '+i)});
  return is}
 A.diag=function(){SELF=selfCheck();say('ตรวจระบบ: ข้อผิดพลาดที่ดักได้ '+nE+' ครั้ง แก้ข้อมูลอัตโนมัติ '+nF+' ครั้ง ตรวจข้อมูลเกม '+(SELF.length?SELF.length+' จุดผิดปกติ เช่น '+SELF.slice(0,3).join(', '):'ปกติทั้งหมด')+(ER.length?' ล่าสุด '+ER[ER.length-1]:''),1)};
 KEYS['S+F8']='diag';/* ลบความจำการเข้าสู่ระบบตอนออก ยุบรวมไว้ใน A.logout ต้นฉบับแล้ว */
 /* รอบ 168: จังหวะตัวซ่อม (__WDT) ให้ตัวตรวจเบื้องหลังเห็น ถ้าหยุดเกิน 15 วินาที ตัวตรวจสั่งเริ่มใหม่ และตัวซ่อมก็เริ่มตัวตรวจใหม่ถ้าตัวตรวจหยุด */
 /* รอบ 291 (B291-01): ทั้งหน้าเกมหยุดไปเกิน 9 วินาทีแล้วตื่น (โทรศัพท์พับจอ เครื่องค้าง) ตัวจับเวลาทุกตัวเพิ่งได้เดินพร้อมกัน ให้ระบบอื่นเดินก่อน 8 วินาทีจึงซ่อม ไม่อย่างนั้นเห็นทุกระบบเป็นหยุดทำงาน */
 /* รอบ 331 (ผู้บงการอนุญาต 25 ธ.ค. 2569 03:10): ตัวซ่อมย่อยของทุกระบบราว 140 ตัว เดิมทำรวดเดียวทุก 3 วินาที โทรศัพท์ช้าค้างครั้งละเกือบ 0.3 วินาที ตอนนี้ดูทุก 0.25 วินาที ทำต่อกันทีละส่วน ครบทุกตัวใน 3 วินาทีเท่าเดิม
    ส่วนที่ต้องทำคิดจากเวลาที่ผ่านไปจริง (จอดับ ตัวจับเวลาเหลือวินาทีละครั้ง ก็ยังครบใน 3 วินาที) และจากน้ำหนักของแต่ละตัวที่วัดได้รอบก่อน (C) ตัวหนักจึงไม่กองอยู่ก้อนเดียวกัน
    เวลาในรอบ (t0 done hold) ใช้นาฬิกาที่เดินหน้าอย่างเดียว ผู้เล่นตั้งนาฬิกาเครื่องย้อนหลังตัวซ่อมจึงไม่หยุด last ใช้เวลาจริง เพราะต้องรู้ว่าหน้าเกมหลับไปนานแค่ไหน และตัวตรวจอื่นอ่านอยู่
    i ตัวที่จะทำต่อ (-1 รอรอบใหม่) did ทำไปแล้วกี่หน่วยจาก all / ms เวลารวม top ก้อนที่นานที่สุด ของรอบล่าสุด หน่วยมิลลิวินาที */
 {const pn=()=>performance.now(),WDT=window.__WDT={last:Date.now(),n:0,iv:0,restart:0,hold:0,i:-1,t0:0,done:0,C:[],did:0,all:0,ms:0,top:0,mx:0,sum:0};
  /* ทำตัวซ่อมในรายชื่อ F ต่อจากตัวที่ w.i จนถึงส่วน q ของรอบ (1 ขึ้นไปคือทำให้หมด) ตัวหนักที่เกินโควตาที่เหลือไปมาก เลื่อนไปทำคนเดียวครั้งหน้า ขยับไปตัวถัดไปก่อนเรียกเสมอ ตัวที่พังจึงไม่ขวางตัวอื่น คืนว่าครบหรือยัง */
  const part=(F,w,q,out)=>{for(const s=w.i;w.i<F.length;){const k=w.i,c=w.C[k]||.3,to=w.all*q-w.did;if(q<1&&(!(to>0)||k>s&&c>2*to))break;w.i++;w.did+=c;const a=pn();try{F[k](out)}catch(e){out.push(['hook','ตัวซ่อมย่อยพัง '+e.message])}w.C[k]=(c+pn()-a+.2)/2}return w.i>=F.length};
  const cost=a=>{const d=pn()-a;WDT.sum+=d;if(d>WDT.mx)WDT.mx=d;if(window.__JOB344)window.__JOB344.on('ตัวซ่อม',d)},list=()=>Array.isArray(window.__R5FXH)?window.__R5FXH:[];
  const tick=()=>{const n=Date.now(),p=pn();if(n-WDT.last>9000){WDT.hold=p+8000;WDT.i=-1;WDT.t0=p-3000}WDT.last=n;if(p<WDT.hold)return;
   if(WDT.i>=0){const out=[];if(WDT.part(list(),WDT,(p-WDT.t0)/2500,out)){WDT.i=-1;WDT.done=p}out.forEach(told);cost(p)}
   if(WDT.i>=0||p-WDT.t0<2900)return;
   const a=pn();WDT.ms=WDT.sum;WDT.top=WDT.mx;WDT.sum=WDT.mx=WDT.did=WDT.i=0;WDT.t0=p;WDT.n++;WDT.all=list().reduce((v,f,k)=>v+(WDT.C[k]||.3),0);
   try{watchdog(1)}catch(e){rec('watchdog: '+e.message)}cost(a);
   try{const B=window.__BGT;if(B&&!document.hidden&&Date.now()-B.last>15000&&typeof B.start==='function'){B.start();B.restart++;bugLog('ตัวตรวจเบื้องหลัง','หยุดทำงานเกิน 15 วินาที เริ่มใหม่แล้ว')}}catch(e){}};
  WDT.start=()=>{try{clearInterval(WDT.iv)}catch(e){}WDT.part=part;WDT.C=[];WDT.i=-1;WDT.t0=WDT.done=pn();WDT.last=Date.now();WDT.iv=setInterval(()=>{try{tick()}catch(e){rec('watchdog: '+e.message);WDT.start()}},250)};WDT.start();
  /* ทำไม่ครบรอบนาน s วินาที ทั้งที่ตัวจับเวลายังเดิน (หน้าเกมไม่ได้หลับ) ตัวตรวจฟ้องที่ 15 ตัวตรวจเบื้องหลังเริ่มให้ใหม่ที่ 20 */
  WDT.late=s=>{const p=pn();return Date.now()-WDT.last<5000&&p-WDT.hold>s*1000&&p-WDT.done>s*1000};
  CHK.push(()=>WDT.late(15)?['ตัวซ่อม: ทำไม่ครบทุกตัวเกิน 15 วินาที']:[]);
  (window.__R5DGH=window.__R5DGH||[]).push(is=>{const L=[],o=[],w={i:0,C:[],did:0,all:3},F=Array.from({length:10},(_,k)=>()=>{L.push(k);if(k===4)throw new Error('ทดสอบ')});const a=WDT.part(F,w,.5,o),h=L.length,b=WDT.part(F,w,1,o);if(a||!b||h<4||h>6||L.join('')!=='0123456789'||o.length!==1)is.push('ตัวซ่อม: ตัวแบ่งงานทำไม่ครบทุกตัว')})}
 /* เมนู M เฉพาะสถานที่ที่ไปได้ (รอบ 277 ย้ายจากเนื้อของ selfCheck มาเป็นตัวตรวจย่อย 12 ชิ้น ตรวจครบทุกเขตเหมือนเดิม) */
 for(let k=0;k<12;k++)(window.__R5DGH=window.__R5DGH||[]).push(is=>{Z.forEach((z,i)=>{if(i%12!==k)return;const L=mapPlaces(z);if(L.some(w=>w.lm&&!(window.__MPLM&&window.__MPLM(w))))is.push('แผนที่: เมนู M ของ '+z.n+' มีจุดสังเกตที่ไม่ใช่สถานที่');if(!z.inn&&!z.cabin&&!L.length)is.push('แผนที่: เมนู M ของ '+z.n+' ไม่มีสถานที่ให้ล็อกเป้า')})});
 /* รอบ 277 (B277-05 B277-09): ตัวตรวจตอนเริ่มใช้เวลารวมราว 2.4 วินาทีบนเครื่องช้า เดิมทำรวดเดียวติดกับคำทัก หน้าเกมค้าง คำทักจึงถึงตัวอ่านหน้าจอช้า 2 ถึง 4 วินาที
    ตอนนี้ทำทีละชิ้น (ส่วนหลักก่อน แล้วตัวตรวจย่อย __R5DGH) ตรวจครบทุกชิ้นเหมือนเดิม
    ทำเฉพาะตอนไม่มีข้อความรอพูดและผู้เล่นไม่ได้กดปุ่มมาสักพัก แล้วพักหลายเท่าของเวลาที่เพิ่งใช้
    รอบ 344 (B344-01 ผู้บงการแจ้ง 26 ธ.ค. 2569 16:17 "พอข้อความมามันจะค้าง ขยับไม่ได้"): ตัวตรวจชุดนี้เริ่มพอดีตอนข้อความอ่านจบ บนเครื่องของผู้เล่นซึ่งช้ากว่าเครื่องทดสอบราว 5 ถึง 8 เท่า ชิ้นหนักค้างครั้งละ 0.4 ถึง 1.3 วินาที ติดกันราวครึ่งนาที
    ตอนนี้ชิ้นหนักทุกชิ้นเบาลงที่ต้นเหตุ เริ่มหลังผู้เล่นไม่ได้กดปุ่ม 4 วินาที (รอได้ไม่เกิน 60 วินาที) ทำครั้งละราว 0.016 วินาที พัก 9 เท่าของเวลาที่เพิ่งใช้ และจดชิ้นที่นานที่สุดไว้ (mx mk) ให้ชุดทดสอบเทียบ
    ชิ้นไหนพบของผิดปกติ ตรวจชิ้นนั้นซ้ำหลัง 6 วินาที ฟ้องเฉพาะที่ผิดทั้งสองรอบ ระบบที่ยังเริ่มไม่เสร็จจึงไม่ถูกฟ้องผิด */
 setTimeout(()=>{const G=window.__R5DGH=window.__R5DGH||[],t0=Date.now(),nk=x=>String(x).replace(/\d+/g,'#');let is=[],i=-1,re=[],p1=null,todo=null,mx=0,mk=0;const jb=(n,d)=>{const J=window.__JOB344;if(J)J.on(n,d)},WU=(window.__SCW||[]).slice(),wu=()=>{const b=performance.now();try{WU.shift()()}catch(e){rec('selfcheck: '+e.message)}const d=performance.now()-b;if(d>mx){mx=d;mk=-2}jb('ตัวตรวจตอนเริ่ม',d)};/* WU งานเตรียมของตัวตรวจ (ผลจำไว้ในระบบนั้นเอง) ทำก่อนทีละชิ้น */
  const wait=()=>{try{return Date.now()-t0<60000&&(window.__SR.q().length>0||Date.now()-lastInputT<4000)}catch(e){return false}};window.__SCP=()=>({i,mx,wu:WU.length});/* ทำถึงชิ้นไหนแล้ว */
  const one=k=>{const n=is.length,b=performance.now();if(k<0){const hold=G.splice(0);try{selfCheck().forEach(x=>is.push(x))}finally{G.unshift(...hold)}}else try{G[k](is)}catch(e){is.push('ตัวตรวจย่อยพัง '+e.message)}const d=performance.now()-b;if(d>mx){mx=d;mk=k}jb('ตัวตรวจตอนเริ่ม',d);return is.length>n};
  const step=()=>{try{if(wait()){setTimeout(step,150);return}
    const a=performance.now(),rest=()=>setTimeout(step,Math.max(60,Math.min(4000,9*(performance.now()-a))));
    if(WU.length){do{wu()}while(WU.length&&performance.now()-a<16);rest();return}
    if(!todo){do{if(one(i))re.push(i);i++}while(i<G.length&&performance.now()-a<16);
      if(i<G.length){rest();return}
      if(re.length){p1=is.map(nk);is=[];todo=re.slice();setTimeout(step,6000);return}}
    else{do{one(todo.shift())}while(todo.length&&performance.now()-a<16);if(todo.length){rest();return}is=is.filter(x=>p1.includes(nk(x)))}
    window.__SC277={n:i,of:G.length,mx:Math.round(mx),mk,ms:Date.now()-t0,re:re.length,bad:is.length,top:is.slice(0,3)};SELF=is;if(SELF.length&&isGM())devNote('ตรวจตอนเริ่มเกม พบข้อมูลเกมผิดปกติ '+SELF.length+' จุด เรื่องแรก '+SELF[0])}catch(e){rec('selfcheck: '+e.message)}};step()},1500);
 {let c=0;CHK.push(()=>window.__SC277||++c<=40?[]:['ตัวตรวจตอนเริ่ม: ทำไม่จบหลังตัวตรวจเบื้องหลังวนครบ 40 รอบ'])}/* นับรอบ ไม่นับเวลา หน้าเกมถูกพักจึงไม่ฟ้องเท็จ */
 window.__DIAG=()=>({errors:ER.slice(),nE,nF,self:selfCheck()});window.__WD=watchdog}

//#endregion [game 001040]

//#region [game 001320] PATCH 22 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ความเร็วเดินด้วยแป้นพิมพ์: กดทีละครั้งเดินทันท…

/* ===== PATCH 22 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ความเร็วเดินด้วยแป้นพิมพ์: กดทีละครั้งเดินทันทีตามความเร็วนิ้ว กดค้างเดินคงที่ 10 ก้าวต่อวินาที ไม่ขึ้นกับความเร็วรีพีทของเครื่อง ถ้าต้องการย้อนกลับ ใช้ไฟล์สำรอง index.backup-before-walk-speed.html ===== */
try{
 const MVK=['fwd','back','left','right'],HOLD_DELAY=160,HOLD_STEP=()=>Math.round(100/spdMul());/* ขั้น 2 ขึ้นไปลมปราณหนุนเท้า ก้าวละ 0.091 วินาที (เร็วขึ้น 10%) *//* ค้างเกิน 0.16 วินาทีจึงเริ่มเดินต่อเนื่อง แล้วก้าวละ 0.1 วินาที = 10 ก้าวต่อวินาที */
 let held=[],tDelay=0,tStep=0,hT=0;
 /* รอบ 121: เดินกดค้างคิดก้าวจากเวลาจริง เดิมเดิน 1 ก้าวต่อรอบตัวจับเวลา เครื่องที่ทำงานหนัก (เสียงเยอะ อสูรเยอะ เครื่องสเปกต่ำ) ตัวจับเวลาช้าลง จึงเดินช้ากว่า 10 ก้าวต่อวินาที
    ตอนนี้ตรวจทุก 25 มิลลิวินาที ถึงเวลากี่ก้าวก็เดินชดเชยให้ครบ (สูงสุด 3 ก้าวต่อรอบ กันวาร์ป) ตัวตรวจ HW121 วัดความเร็วจริงทุกครั้งที่กดค้างเกิน 2 วินาที ช้ากว่า 70% ของที่ควรเป็น จดลง bugLog และรายงานรายเครื่อง */
 const HW121={n:0,slow:0,last:null,lastT:0,s0:0,t0:0};window.__HW121=HW121;
 const isMove=e=>{try{return MVK.includes(KEYS[keyName(e)])}catch(x){return false}};
 const hwEnd=()=>{try{if(HW121.t0){const el=performance.now()-HW121.t0;if(el>2000&&!moveBlocked&&mode==='play'){HW121.n++;const want=1000/HOLD_STEP(),got=HW121.s0/(el/1000);if(got<want*.7){HW121.slow++;HW121.last={got:Math.round(got*10)/10,want:Math.round(want*10)/10,low:!!(window.__PERF&&window.__PERF.low)};HW121.lastT=Date.now();try{bugLog('เดินกดค้าง','เดินได้ '+HW121.last.got+' ก้าวต่อวินาที ควรได้ '+HW121.last.want)}catch(e){}}}}}catch(e){}HW121.t0=0;HW121.s0=0};
 const stopHold=()=>{hwEnd();clearTimeout(tDelay);clearInterval(tStep);tDelay=0;tStep=0;hT=0};
 const clearAll=()=>{held=[];stopHold()};
 const tick=()=>{
  if(mode!=='play'||!held.length)return stopHold();
  const now=performance.now(),st=HOLD_STEP();let n=1;
  if(hT){n=Math.floor((now-hT)/st);if(n<1)return;if(n>3){n=3;hT=now}else hT+=n*st}else{hT=now;HW121.t0=now;HW121.s0=0}
  for(let i=0;i<n;i++){handle(held[held.length-1].ev);HW121.s0++;if(moveBlocked){stopHold();return}}};/* ชนสิ่งกีดขวางหรือขอบเขต หยุดเดินต่อเนื่องจนกว่าจะกดใหม่ เหมือนเดิม */
 /* ดักก่อนตัวจัดการเดิม: ตัดสัญญาณรีพีทของระบบ (ความถี่ขึ้นกับเครื่อง) ทิ้ง ใช้ตัวจับเวลาของเกมแทน ส่วนการกดครั้งแรกปล่อยให้ตัวเดิมเดินทันที */
 document.addEventListener('keydown',e=>{
  if(mode==='input'||e.ctrlKey||e.metaKey||e.altKey||!isMove(e)||window.__INLOG(e))return;
  if(e.repeat){e.preventDefault();e.stopImmediatePropagation();return}
  held=held.filter(h=>h.code!==e.code);held.push({code:e.code,ev:e});
  stopHold();tDelay=setTimeout(()=>{tDelay=0;tick();if(held.length&&!tStep)tStep=setInterval(tick,25)},HOLD_DELAY)
 },true);
 document.addEventListener('keyup',e=>{
  held=held.filter(h=>h.code!==e.code);
  if(!held.length)stopHold()});
 window.addEventListener('blur',clearAll);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearAll()});
 CHK.push(()=>{const o=[];try{if(HW121.slow&&Date.now()-HW121.lastT<300000&&HW121.last)o.push('เดินกดค้างช้ากว่าปกติ ได้ '+HW121.last.got+' ก้าวต่อวินาที ควรได้ '+HW121.last.want+(HW121.last.low?' (โหมดลื่นเปิดอยู่)':''))}catch(e){}return o});
 try{TIPS.push('กดปุ่มลูกศรทีละครั้งเดินทันทีตามความเร็วนิ้ว กดค้างเดินต่อเนื่องประมาณ 10 ก้าวต่อวินาที')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-28',c:[C_SYS],h:'ปรับความเร็วเดินด้วยแป้นพิมพ์',t:'กดลูกศรทีละครั้งเดินตามความเร็วนิ้วมือ กดค้างเดินต่อเนื่องประมาณ 10 ก้าวต่อวินาที',x:[
  'กดลูกศรทีละครั้ง เดิน 1 ก้าวทันที ใครกดเร็วแค่ไหนก็เดินได้เร็วเท่านั้น ไม่มีหน่วงเวลา',
  'กดลูกศรค้างไว้ เดินต่อเนื่องประมาณ 10 ก้าวต่อวินาที เท่ากันทุกเครื่อง ไม่ขึ้นกับความเร็วการกดซ้ำของคีย์บอร์ด',
  'ชนสิ่งกีดขวางหรือขอบแผนที่ขณะกดค้าง จะหยุดเดิน ต้องปล่อยแล้วกดใหม่']})}catch(e){}
}catch(e){console.error('PATCH22',e)}

//#endregion [game 001320]

//#region [game 001340] PATCH 26 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ซ่อมประตูสถานพยาบาลที่ตกในทุ่งกระต่าย + ตัวตรว…
/* ===== PATCH 26 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) ซ่อมประตูสถานพยาบาลที่ตกในทุ่งกระต่าย + ตัวตรวจสอบเบื้องหลังตลอดเวลา (อ่านอย่างเดียว ไม่แตะเซฟผู้เล่น) กด Shift+F8 ดูรายงาน ถ้าต้องการย้อนกลับ ใช้ไฟล์สำรอง index.backup-before-bgtest.html ===== */
try{
 /* 1) ประตูทางเข้าที่ตกในโซนซ้อน (ถูกทุ่งกระต่ายบัง) ย้ายไปช่องที่อยู่ในโซนของตัวเองจริง พร้อมแก้ปลายทางประตูทางออกคู่กัน */
 const occ=(x,y)=>W.some(w=>w.x===x&&w.y===y)||ND.some(n=>!n.dead&&n.x===x&&n.y===y);
 W.filter(w=>w.go&&/^ประตูทางเข้า/.test(w.n)).forEach(d=>{const z0=zoneAt(d.x,d.y);if(z0&&z0.id===d.z)return;
  const ex=W.find(w=>w.go&&w.n===d.n.replace('ประตูทางเข้า','ประตูทางออก').replace(/ \(ถึงแล้วกด Enter เพื่อเข้า\)/,' (ถึงแล้วกด Enter เพื่อออก)'));
  let best=null;for(let r=1;r<=30&&!best;r++)for(let dx=-r;dx<=r&&!best;dx++)for(let dy=-r;dy<=r&&!best;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
   const x=d.x+dx,y=d.y+dy,a=zoneAt(x,y),b=zoneAt(x,y+1);if(a&&a.id===d.z&&b&&b.id===d.z&&!occ(x,y)&&!occ(x,y+1)&&!(a.mons))best=[x,y]}
  if(best){d.x=best[0];d.y=best[1];if(ex)ex.go={x:best[0],y:best[1]+1}}else console.error('PATCH26 หาที่วางประตูไม่ได้',d.n)});
 /* 2) ตัวตรวจสอบเบื้องหลัง: หมุนตรวจทีละชุดทุก 4 วินาที อ่านอย่างเดียว ผลเก็บใน window.__BG */
 const BG=window.__BG={rounds:0,issues:{},fixed:0,t0:Date.now()};
 const nm=w=>w.n||w.npc||'?';
 CHK.push(
  ()=>{const o=[];W.forEach(w=>{const z=zoneAt(w.x,w.y);if(!z)o.push('จุดนอกแผนที่: '+nm(w));else if(z.id!==w.z)o.push('จุด "'+nm(w)+'" ถูกโซน '+z.id+' บัง (ควรอยู่ '+w.z+')')});return o},
  ()=>{const o=[];const D=(window.__T11&&window.__T11.DEST)||[];D.forEach(d=>{const z=zoneAt(d.x,d.y);if(!z||z.id!==d.id)o.push('วงเวทย์ปลายทาง '+d.id+' ตกนอกโซน '+d.x+','+d.y);else if(W.some(w=>w.npc&&!w.fo&&!w.fk&&w.z===z.id&&w.x===d.x&&w.y===d.y))o.push('วงเวทย์ปลายทาง '+d.id+' ทับ ผู้คน')/* รอบ 291: ผู้ติดตาม (fo fk) เดินไปมาและเดินทะลุได้ ไม่นับ */});return o},
  ()=>{const o=[];const F=['re','rw','rn','rs'];MS.forEach(m=>{if(m.k==='rab'&&!m.pw&&!F.includes(m.z)&&!MKZ[m.z])o.push('กระต่ายอยู่นอกทุ่ง '+m.z)});F.forEach(id=>{const z=Z.find(a=>a.id===id);if(!z)return o.push('ทุ่ง '+id+' หาย');const n=MS.filter(m=>m.z===id&&m.k==='rab'&&!m.prx).length;if(n!==z.cnt)o.push('ทุ่ง '+id+' กระต่าย '+n+' จาก '+z.cnt);if(z.mons.join()!=='rab')o.push('ทุ่ง '+id+' มีอสูรอื่นปน')});const r=MS.find(m=>m.k==='rab');if(r&&respMs(r)!==20000)o.push('กระต่ายเกิดใหม่ไม่ใช่ 20 วินาที');Z.forEach(z=>{if(z.mons&&z.mons.includes('rab')&&!F.includes(z.id)&&!z.mk)o.push('โซน '+z.id+' มีกระต่าย')});return o},
  ()=>{const o=[];const fin=v=>typeof v==='number'&&isFinite(v);MS.forEach(m=>{if(m&&m.pw&&m.pwoff)return;/* รอบ 183: อสูรโลกใบเล็กที่เก็บพักไว้ (ไม่อยู่บนแผนที่) ไม่นับ */const z=zoneAt(m.x,m.y);if(!fin(m.hp)||!fin(m.x)||!fin(m.y))o.push('อสูร '+m.k+' ค่าเสีย');else if(!z||z.id!==m.z)o.push('อสูร '+m.k+' ('+m.z+') ออกนอกโซนไปอยู่ '+m.x+','+m.y);if(m.home&&(!zoneAt(m.home[0],m.home[1])||zoneAt(m.home[0],m.home[1]).id!==m.z))o.push('จุดเกิดอสูร '+m.k+' ('+m.z+') อยู่นอกโซน')});return o.slice(0,6)},
  ()=>{const o=[],seen={};W.forEach(w=>{if(!w.npc||w.fo||w.fk||w.crv)return;/* รอบ 291: ผู้ติดตามและรถของผู้เล่นขยับได้ ไม่ใช่ผู้คนประจำที่ */const k=w.z+':'+w.x+','+w.y;if(seen[k])o.push('ผู้คน ซ้อนกัน: '+nm(w)+' / '+seen[k]);seen[k]=nm(w)});W.forEach(w=>{if(w.npc&&w.go)o.push('ผู้คน เป็นประตู?')});ND.forEach(n=>{const z=zoneAt(n.x,n.y);if(!z||z.id!==n.z)o.push('สมุนไพร '+n.id+' ออกนอกโซน '+n.z)});return o.slice(0,6)},
  ()=>{const o=[];W.filter(w=>w.go&&/^ประตูทางเข้า/.test(w.n)).forEach(d=>{const ex=W.find(w=>w.go&&w.n===d.n.replace('ประตูทางเข้า','ประตูทางออก').replace('เพื่อเข้า','เพื่อออก'));if(!ex)return o.push('ประตู "'+d.n+'" ไม่มีประตูทางออกคู่');const a=zoneAt(d.go.x,d.go.y),b=zoneAt(ex.go.x,ex.go.y);if(!a||a.id!==ex.z)o.push('ปลายทางประตูเข้า "'+d.n+'" ไม่อยู่ในห้องข้างใน');if(!b||b.id!==d.z)o.push('ปลายทางประตูออก "'+d.n+'" ไม่กลับสู่โซนเดิม')});return o},
  ()=>{const o=[];Z.forEach(z=>{if(z.r.some(v=>!isFinite(v)||v<0))o.push('โซน '+z.id+' พิกัดผิด')});W.forEach(w=>{if(w.x<0||w.y<0)o.push('จุดพิกัดติดลบ: '+nm(w))});if(S.x<0||S.y<0)o.push('ผู้เล่นพิกัดติดลบ');const st=Z.find(z=>z.id==='v');if(!st||zoneAt(SP0[0],SP0[1])!==st)o.push('จุดเกิดไม่อยู่ในหมู่บ้านลำธารใส');return o},
  ()=>{const o=[];const z=zoneAt(S.x,S.y);if(z&&W.some(w=>w.npc&&!w.fo&&!w.fk&&w.z===z.id&&w.x===S.x&&w.y===S.y))o.push('ผู้เล่นยืนทับ ผู้คน '+S.x+','+S.y);/* รอบ 206: ยืนบนคนหรือสิ่งที่เดินผ่านได้ (fo fk ตามกฎการชน npcBlk) ไม่ใช่ความผิด เช่น ประตูมิติกลับ ป้าย และโต๊ะแลกเงินบนลานประตูมิติของโลกปัจจุบัน */if(S.step>0&&Z.some(q=>q.min>S.step)&&z&&z.min>S.step&&!godOn())o.push('ผู้เล่นอยู่ในโซน '+z.id+' ที่ขั้นสูงกว่าตัวเอง');return o});
 let ci=0;
 /* รอบ 168 (ผู้บงการสั่ง ตัวตรวจต้องทำงานตลอดเวลา): เดิมตรวจทีละ 1 ตัวทุก 4 วินาที ตัวตรวจ 178 ตัว แต่ละตัวได้ทำงานราว 12 นาทีครั้ง
    ตอนนี้ทุก 0.25 วินาที ทำต่อกันหลายตัวภายในเวลาที่กำหนด (8 มิลลิวินาที เครื่องช้า 4) ครบทุกตัวภายในไม่กี่วินาที ไม่กระตุก
    BGT จดจังหวะ (ครบกี่รอบ รอบล่าสุดใช้กี่วินาที) ตัวซ่อม (watchdog) กับตัวตรวจเฝ้ากันและกัน ตัวไหนหยุดเกิน 15 วินาที อีกตัวสั่งเริ่มใหม่ */
 window.__BG=BG;const BGT=window.__BGT={t0:Date.now(),sweeps:0,sweepT:Date.now(),lastSweepMs:0,last:Date.now(),iv:0,restart:0,n:0};
 function bgRound(){const n9=Date.now();if(!BGT.go)BGT.go=n9;/* รอบ 291 (B291-01): ตัวตรวจเองไม่ได้เดินเกิน 5 วินาที แปลว่าทั้งหน้าเกมหยุดไป ไม่ใช่ระบบใดระบบหนึ่งเสีย รอให้ทุกระบบเดินก่อน 8 วินาที และไม่นับเวลาที่หยุดเป็นเวลาตรวจครบรอบ */if(n9-BGT.last>5000){BGT.wake=n9;BGT.sweepT=n9;BGT.wakeN=(BGT.wakeN||0)+1}if(n9-BGT.go<4500||n9-(BGT.wake||0)<8000){BGT.last=n9;return}/* รอบ 236: ช่วงรอ 4.5 วินาทีแรกก็ถือว่าตัวตรวจยังทำงานอยู่ เดิมจังหวะล่าสุดถูกจดไว้ตั้งแต่ตอนเริ่มโหลดเกม เครื่องที่โหลดเกมนานเกิน 10 วินาที (โทรศัพท์) จึงถูกฟ้องผิดว่า ตัวตรวจเบื้องหลังหยุดทำงานเกิน 15 วินาที ทุกครั้งที่เข้าเกม *//* รอให้ทุกระบบเริ่มเสร็จก่อน (ตัวซ่อมรอบแรก 3 วินาที) ไม่ฟ้องของที่กำลังสร้างตอนเข้าเกม */const bud=(window.__PERF&&window.__PERF.low)?4:8,t0=performance.now();let k=0;do{bgOne();k++}while(k<CHK.length&&performance.now()-t0<bud);BGT.last=Date.now();BGT.n+=k;
  try{const W=window.__WDT;if(W&&!document.hidden&&typeof W.start==='function'&&(Date.now()-W.last>15000||W.late(20)/* รอบ 331: ตัวจับเวลาเดินแต่ทำไม่ครบรอบ */)){W.start();W.restart++;bugLog('ตัวซ่อมอัตโนมัติ','หยุดทำงานเกิน 15 วินาที เริ่มใหม่แล้ว')}}catch(e){}}
 function bgOne(){if(!CHK.length)return;const L=CHK[ci%CHK.length];ci++;if(ci%CHK.length===0){BGT.sweeps++;BGT.lastSweepMs=Date.now()-BGT.sweepT;BGT.sweepT=Date.now()}BG.rounds++;let o=[];const b9=performance.now();try{o=L()}catch(e){o=['ตัวตรวจ '+(ci-1)%CHK.length+' พัง: '+e.message]}if(window.__JOB344)window.__JOB344.on('ตัวตรวจเบื้องหลัง',performance.now()-b9);
  const fresh=[],sw=BGT.sweeps;o.forEach(m0=>{const m=String(m0).replace(/\d[\d,.]*/g,'#');if(!BG.issues[m]){BG.issues[m]={n:0,t:Date.now(),x:String(m0)};fresh.push(String(m0))}const q9=BG.issues[m];if(q9.s!==sw){q9.k=q9.s===sw-1?(q9.k||1)+1:1;q9.s=sw}/* รอบ 291: เห็นติดกันกี่รอบตรวจแล้ว */BG.issues[m].n++;BG.issues[m].last=Date.now();BG.issues[m].x=String(m0)});
  if(fresh.length){try{(window.__ERRS=window.__ERRS||[]).push(new Date().toTimeString().slice(0,8)+' ตรวจเบื้องหลัง: '+fresh[0]+(fresh.length>1?' และอีก '+(fresh.length-1):''));console.error('BG',fresh.slice(0,3).join(' | '))}catch(e){}
   const now=Date.now();if(!BG.said||now-BG.said>600000){BG.said=now;(isGM()&&devNote('ตรวจเบื้องหลังในเครื่องนี้: '+fresh[0]+(fresh.length>1?' และอีก '+(fresh.length-1)+' เรื่อง':'')))}}}
 /* รอบ 291 (B291-03): เรื่องที่ยังเป็นอยู่จริง คือเห็นตั้งแต่ 2 รอบตรวจติดกันและรอบล่าสุดยังเห็น เรื่องที่เกิดชั่วพริบตาแล้วหายเอง (อสูรเดินสวนกัน ผู้ติดตามกำลังก้าว) ไม่นับ */
 BG.live=()=>{const sw=BGT.sweeps;return Object.values(BG.issues).filter(q=>q.k>=2&&q.s>=sw-1).sort((a,b)=>b.n-a.n).map(q=>q.x)};
 BGT.start=()=>{try{clearInterval(BGT.iv)}catch(e){}BGT.iv=setInterval(()=>{try{bgRound()}catch(e){}},250);BGT.last=Date.now()};BGT.start();
 /* รอบ 168: ไม่ตรวจครบรวดเดียวตอนเริ่ม (เดิมหลัง 2.5 วินาที ฟ้องของที่ระบบอื่นกำลังสร้าง และกระตุก) ตัวตรวจทีละช่วงเริ่มหลังเกมโหลดเสร็จ 4.5 วินาที ครบทุกตัวในไม่กี่วินาที */
 /* รายงาน Shift+F8 ต่อท้ายรายงานเดิม */
 {const _dg=A.diag;A.diag=function(){if(_dg)_dg();const now=Date.now(),k=Object.keys(BG.issues).filter(q=>now-(BG.issues[q].last||0)<120000);say('ตรวจเบื้องหลัง ตัวตรวจ '+CHK.length+' ตัว ตรวจครบทุกตัวแล้ว '+BGT.sweeps+' รอบ รอบละ '+(Math.round(BGT.lastSweepMs/100)/10)+' วินาที ตอนนี้พบความผิดปกติ '+k.length+' จุด'+(k.length?' ได้แก่ '+k.slice(0,5).map(q=>BG.issues[q].x||q).join(' ; '):' ปกติทั้งหมด'),1)}}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-28',c:C_FIX,h:'แก้วงเวทย์เคลื่อนย้ายและประตูสถานพยาบาล',t:'แก้วงเวทย์เคลื่อนย้ายที่พาไปตกนอกแผนที่ และประตูสถานพยาบาลหมอยาหลวงที่กด Enter เข้าไม่ได้',x:['วงเวทย์เคลื่อนย้ายทุกจุดพาไปถึงปลายทางถูกต้องแล้ว เดิมพิกัดถูกบวกซ้ำจนตกนอกแผนที่','ประตูสถานพยาบาลหมอยาหลวงย้ายออกจากทุ่งกระต่ายตะวันออก กด Enter เข้าออกได้ตามปกติ','เกมมีตัวตรวจสอบเบื้องหลังทำงานตลอดเวลา อ่านอย่างเดียว ไม่แตะข้อมูลของผู้เล่น กด Shift F8 ฟังรายงาน']})}catch(e){}
 window.__BGRUN=()=>{const r={};CHK.forEach((f,i)=>{try{r[i]=f()}catch(e){r[i]=['พัง '+e.message]}});return r};
}catch(e){console.error('PATCH26',e)}

//#endregion [game 001340]

//#region [game 001360] say() render() $('app').focus() window.__GAME_OK=
/* ===== boot ===== */
if(S.med){const el=Math.min(28800,(Date.now()-S.t)/1000),z=zoneAt(S.x,S.y)||Z[0];if(el>5){const g=el*medBase()*.5*(1+z.b);xpg('medo,'+S.step+','+Math.floor(el)+','+Math.round((1+z.b)*1000),()=>{S.exp+=g});say('ระหว่างออฟไลน์ นั่งสมาธิได้แต้ม '+Math.floor(g))}}
if(!zoneAt(S.x,S.y)){if(Number.isFinite(S.x)&&Number.isFinite(S.y))window.__BOOTP={x:S.x,y:S.y,alt:S.alt||0,f:S.f,t:Date.now()};S.x=SP0[0];S.y=SP0[1]}/* รอบที่ 54: โซนในเรือ บ้าน ดินแดนลับ สร้างทีหลัง จำตำแหน่งไว้แล้วพากลับเมื่อโซนพร้อม (ดูรอบ 54) เซฟระหว่างรอยังเก็บตำแหน่งเดิม */
/* รอบ 337 (ผู้บงการสั่ง 26 ธ.ค. 2569 04:21): ตอนเข้าเกมไม่มีข้อความบอกชื่อเกมและสถานที่แล้ว น้องสาวต้อนรับเป็นเสียง (HOOK.welc ใน audio-engine.js) เหลือข้อความเดียวคือคำเตือนว่าเซฟอยู่ในเครื่องนี้ */if(!GMV.online)say('ออฟไลน์ เซฟในเครื่องนี้เท่านั้น');if(typeof HOOK!=='undefined'&&typeof HOOK.welc==='function')HOOK.welc();else say('ยินดีต้อนรับ');render();$('app').focus();window.__GAME_OK=1;

//#endregion [game 001360]

//#region [game 001480] ตัวตรวจเบื้องหลัง (CHK ทุก 4 วินาที, selfCheck ผ่าน __R5DGH)

/* ---- ตัวตรวจเบื้องหลัง (CHK ทุก 4 วินาที, selfCheck ผ่าน __R5DGH) ---- */
try{
 const fin12=v=>typeof v==='number'&&isFinite(v);
 const rangeOf=(ids,f,lo,hi)=>ids.filter(i=>LV[i]>=lo&&LV[i]<=hi).map(i=>f(I[i]));
 const chk12Items=()=>{const o=[];
  R12IT.forEach(id=>{const d=I[id];if(!d){o.push('ไอเทมใหม่ '+id+' หาย');return}
   if(typeof d.n!=='string'||!d.n)o.push('ไอเทม '+id+' ไม่มีชื่อ');
   if(d.u==='eq'&&!(fin12(d.atk)&&d.atk>0))o.push('อาวุธ '+id+' ค่าโจมตีผิด');
   if(d.u==='arm'&&!(fin12(d.def)&&d.def>0))o.push('เกราะ '+id+' ค่าป้องกันผิด');
   if((d.u==='hp'||d.u==='qi'||d.u==='xp')&&!(fin12(d.v)&&d.v>0))o.push('ของกิน '+id+' ค่าผิด');
   if(d.u==='m'&&!(SELLP[id]>0))o.push('วัตถุดิบ '+id+' ไม่มีราคารับซื้อ');
   if((d.u==='eq'||d.u==='arm')&&!(Number.isInteger(LV[id])&&LV[id]>=0&&LV[id]<R.length))o.push('ไอเทม '+id+' ระดับขั้นที่ใช้ได้ผิด');
   if(d.p!=null&&!(fin12(d.p)&&d.p>0))o.push('ไอเทม '+id+' ราคาผิด')});
  Object.keys(I).forEach(id=>{if(!IDESC[id])o.push('ไอเทม '+id+' ไม่มีคำอธิบาย');{const nm=I[id]&&I[id].n;if(typeof nm!=='string'||!nm||/undefined|NaN|null/.test(nm))o.push('ไอเทม '+id+' ชื่อผิด')}
   let t='';try{t=descOf(id)}catch(e){o.push('คำอธิบาย '+id+' พัง '+e.message);return}
   if(typeof t!=='string'||!t||/undefined|NaN|null/.test(t))o.push('คำอธิบาย '+id+' มีค่าผิด')});
  /* สมดุลระหว่างขั้นใหญ่: ของที่ใช้ได้ถึงสร้างรากฐานโจมตีไม่เกิน 1000 (ตรงกับตัวตรวจ PATCH 37) และของขั้นสูงกว่าต้องแรงกว่าขั้นต่ำกว่าเสมอ */
  {const eq=Object.keys(I).filter(i=>I[i].u==='eq'&&!I[i].prm&&Number.isInteger(LV[i])),ar=Object.keys(I).filter(i=>I[i].u==='arm'&&!I[i].prm&&Number.isInteger(LV[i]));/* รอบ 160: ของร้านหยกแรงตามขั้นผู้ซื้อ ไม่นับในตัวตรวจสมดุลของในเกม */
   const mx=a=>a.length?Math.max(...a):0,mn=a=>a.length?Math.min(...a):Infinity;
   if(mx(rangeOf(eq,x=>x.atk,0,19))>1000)o.push('สมดุล: อาวุธที่ใช้ได้ถึงสร้างรากฐานแรงเกิน 1000');
   if(mn(rangeOf(eq,x=>x.atk,20,29))<=mx(rangeOf(eq,x=>x.atk,0,19)))o.push('สมดุล: อาวุธแก่นทองคำชิ้นอ่อนสุดไม่แรงกว่าอาวุธสร้างรากฐานชิ้นแรงสุด');
   if(mn(rangeOf(eq,x=>x.atk,30,39))<=mx(rangeOf(eq,x=>x.atk,20,29)))o.push('สมดุล: อาวุธวิญญาณแรกเริ่มชิ้นอ่อนสุดไม่แรงกว่าอาวุธแก่นทองคำชิ้นแรงสุด');
   if(mn(rangeOf(ar,x=>x.def,20,29))<=mx(rangeOf(ar,x=>x.def,0,19)))o.push('สมดุล: เกราะแก่นทองคำชิ้นอ่อนสุดไม่ดีกว่าเกราะสร้างรากฐานชิ้นดีสุด');
   if(mn(rangeOf(ar,x=>x.def,30,39))<=mx(rangeOf(ar,x=>x.def,20,29)))o.push('สมดุล: เกราะวิญญาณแรกเริ่มชิ้นอ่อนสุดไม่ดีกว่าเกราะแก่นทองคำชิ้นดีสุด');
   if(mx(rangeOf(ar,x=>x.def,30,39))>2000)o.push('สมดุล: เกราะวิญญาณแรกเริ่มป้องกันสูงเกินจนอสูรไม่มีพิษภัย')}
  /* ที่มา: ไอเทมใหม่ทุกชิ้นต้องหาได้จริง (ร้าน สูตร ดรอปอสูร หรือสมุนไพร) และวัตถุดิบในสูตรใหม่ต้องหาได้โดยไม่ต้องซื้อ */
  {const shop=new Set(Object.keys(SHOP).flatMap(k=>SHOP[k])),rec=new Set(Object.keys(RECIPES).flatMap(k=>RECIPES[k].map(r=>r.o)));
   const drop=new Set([...Object.keys(BOSS_DROP).flatMap(k=>(BOSS_DROP[k]||[]).map(r=>r.id).filter(Boolean)),...Object.keys(MD).flatMap(k=>MD[k].it||[]),...Object.keys(NP).flatMap(k=>NP[k])]);
   R12IT.forEach(id=>{if(I[id]&&!shop.has(id)&&!rec.has(id)&&!drop.has(id))o.push('ไอเทมใหม่ '+id+' ไม่มีที่มา (ไม่อยู่ในร้าน สูตร หรือดรอป)')});
   Object.keys(RECIPES).forEach(k=>RECIPES[k].forEach(r=>{if(!R12IT.includes(r.o))return;
    if(!fin12(LV[r.o]))o.push('สูตร '+r.o+' ไม่มีระดับขั้น');
    if(!r.m||typeof r.m!=='object'||!Object.keys(r.m).length){o.push('สูตร '+r.o+' ไม่มีวัตถุดิบ');return}
    Object.keys(r.m).forEach(m=>{if(!I[m]||!(r.m[m]>0))o.push('สูตร '+r.o+' วัตถุดิบ '+m+' ผิด');else{if(typeof I[m].p==='number'&&!(window.__PETMAT122&&window.__PETMAT122[m]))o.push('สูตร '+r.o+' ใช้ของที่ซื้อได้ในร้าน '+m);if(!drop.has(m))o.push('สูตร '+r.o+' วัตถุดิบ '+m+' ไม่มีใครตก')}})}))}
  return o};
 const chk12Skills=()=>{const o=[];
  const lab=lv=>lv<5?'ขั้นต้น':lv<11?'ขั้นกลาง':lv<20?'ขั้นสูง':lv<30?'แก่นทองคำ':'วิญญาณแรกเริ่ม';
  R12SK.forEach(id=>{const k=SK[id],T=SKT[id];if(!k||!T){o.push('วิชาใหม่ '+id+' หาย');return}
   if(!k.n)o.push('วิชา '+id+' ไม่มีชื่อ');
   if(!(Number.isInteger(T.lv)&&T.lv>=0&&T.lv<R.length&&fin12(T.pr)&&T.pr>0))o.push('วิชา '+id+' ขั้นหรือราคาผิด');
   if(T.tier!==lab(T.lv)||k.n.indexOf('['+lab(T.lv)+']')<0)o.push('วิชา '+id+' ป้ายระดับไม่ตรงขั้น');
   if(!(fin12(k.cd)&&k.cd>0))o.push('วิชา '+id+' คูลดาวน์ผิด');
   if(!(qiCost(k)>=1))o.push('วิชา '+id+' ไม่เสียลมปราณ');
   if(k.ct!=null&&!(k.ct>0&&k.ct<=3))o.push('วิชา '+id+' เวลารวมพลังผิด');
   if(k.heal!=null){if(!(k.heal>0&&k.heal<=1))o.push('วิชา '+id+' อัตรารักษาผิด')}
   else if(k.buff){if(!(k.dur>0&&k.dur<=120))o.push('วิชา '+id+' เวลาเกราะผิด')}
   else{if(!(fin12(k.m)&&k.m>0))o.push('วิชา '+id+' พลังโจมตีผิด');if(!(k.rng>=1.5&&k.rng<=15))o.push('วิชา '+id+' ระยะผิด');if(T.lv<20&&k.m>6)o.push('สมดุล: วิชา '+id+' ของขั้นสร้างรากฐานลงมาแรงเกิน x6');if(k.aoe!=null&&!(k.aoe>0&&k.aoe<=15))o.push('วิชา '+id+' รัศมีกลุ่มผิด');if(k.stun!=null&&!(k.stun>0&&k.stun<=10))o.push('วิชา '+id+' เวลาตรึงผิด')}
   const ts=Object.keys(TC9).filter(t=>TC9[t].ids&&TC9[t].ids.includes(id));
   if(ts.length!==1)o.push('วิชา '+id+' มีครูสอน '+ts.length+' คน (ต้อง 1)');else{const t=TC9[ts[0]];if(t.tier!==Math.floor(T.lv/10))o.push('วิชา '+id+' อยู่กับครูผิดระดับ ('+ts[0]+')');if(!W.some(w=>w.npc===ts[0]))o.push('ครู '+ts[0]+' ที่สอนวิชา '+id+' ไม่มีตัวตนในแผนที่')}});
  /* ทุกวิชาที่ซื้อเรียนได้ (มี SKT) ต้องมีครูสอนอย่างน้อยหนึ่งคน (เดิม หมัดลมปราณกับพายุหิมะเยือกแข็งไม่มีครูสอน) */
  Object.keys(SKT).forEach(id=>{if(!SK[id])o.push('SKT มีวิชาที่ไม่มีข้อมูล '+id);else if(!Object.keys(TC9).some(t=>TC9[t].ids&&TC9[t].ids.includes(id)))o.push('วิชา '+id+' ไม่มีครูสอน')});
  Object.keys(TC9).forEach(t=>{const T=TC9[t];if(!T.ids)return;if(new Set(T.ids).size!==T.ids.length)o.push('ครู '+t+' มีวิชาซ้ำ');T.ids.forEach(id=>{if(!SK[id]||!SKT[id])o.push('ครู '+t+' สอนวิชาที่ไม่มีอยู่ '+id)})});
  Object.keys(SK).forEach(id=>{if(!SKD[id])o.push('วิชา '+id+' ไม่มีคำอธิบาย');{const nm=SK[id]&&SK[id].n;if(typeof nm!=='string'||!nm||/undefined|NaN|null/.test(nm))o.push('วิชา '+id+' ชื่อผิด')}let t='';try{t=SK[id].passive?'':skInfo(id)}catch(e){o.push('ข้อความวิชา '+id+' พัง '+e.message);return}if(/undefined|NaN|null/.test(t))o.push('ข้อความวิชา '+id+' มีค่าผิด')});
  return o};
 const chk12World=()=>{const o=[];
  R12NPC.forEach(sp=>{const k=sp[0],ws=W.filter(w=>w.npc===k);if(ws.length!==1){o.push('ผู้คนใหม่ '+k+' มี '+ws.length+' คน (ต้อง 1)');return}
   const w=ws[0],z=zoneAt(w.x,w.y);
   if(typeof w.n!=='string'||!w.n||/undefined|NaN|null/.test(w.n))o.push('ผู้คนใหม่ '+k+' ชื่อที่แสดงผิด');
   if(!z||z.id!=='c'||w.z!=='c')o.push('ผู้คนใหม่ '+k+' ไม่อยู่ในเมืองหลวง');
   if(!(w.x>=0&&w.y>=0))o.push('ผู้คนใหม่ '+k+' พิกัดติดลบ');
   if(!NPCDO[k])o.push('ผู้คนใหม่ '+k+' ไม่มีคำบอกหน้าที่');
   if(!SH9[k]&&!TC9[k])o.push('ผู้คนใหม่ '+k+' ไม่เป็นทั้งร้านและครู');
   if(SH9[k]&&!(Array.isArray(SH9[k].list)&&SH9[k].list.length))o.push('ร้าน '+k+' ไม่มีสินค้า');
   if(TC9[k]&&!(Array.isArray(TC9[k].ids)&&TC9[k].ids.length))o.push('ครู '+k+' ไม่มีวิชาสอน');
   if(W.some(v=>v!==w&&v.z==='c'&&Math.hypot(v.x-w.x,v.y-w.y)<3))o.push('ผู้คนใหม่ '+k+' ยืนชิดจุดอื่นเกินไป')});
  R12SHOP.forEach(([k,t])=>{const T=SH9[k];if(!T){o.push('ร้าน '+k+' ไม่ได้ลงทะเบียน');return}
   if(T.tier!==t)o.push('ร้าน '+k+' ระดับไม่ตรง');
   if(!Array.isArray(T.list)){o.push('ร้าน '+k+' รายการสินค้าเสีย');return}
   (SHOP[k]||[]).forEach(id=>{if(!T.list.includes(id))o.push('ร้าน '+k+' ไม่มีสินค้า '+id+' ในรายการขาย (ระดับไอเทมไม่ตรงร้าน)')});
   T.list.forEach(id=>{if(!I[id]||!(I[id].p>0))o.push('ร้าน '+k+' สินค้า '+id+' ไม่มีราคา');else if(itemTier(id)!==t)o.push('ร้าน '+k+' สินค้า '+id+' คนละระดับกับร้าน')})});
  /* ร้านและครูของหมู่บ้านเริ่มต้นห้ามมีของขั้นสูง (กฎเหล็กหมวด 7 ข้อ 4) */
  ['smith','armor','herb','gen','herb2','talman'].forEach(k=>{if(SH9[k]&&Array.isArray(SH9[k].list))SH9[k].list.forEach(id=>{if(itemTier(id)!==0)o.push('ร้านหมู่บ้าน '+k+' มีของขั้นสูง '+id)})});
  W.forEach(w=>{if(w.z==='v'&&w.npc){const T=SH9[w.npc]||TC9[w.npc];if(T&&T.tier>0)o.push('หมู่บ้านเริ่มต้นมีร้านหรือครูระดับ '+T.tier+' '+w.n)}});
  /* ผู้เล่นขั้นสูงเข้าถึงทุกร้านและครูได้: ระดับของร้านต้องมีผู้ขายอย่างน้อยหนึ่งคนในเมืองหลวงหรือหมู่บ้าน */
  [2,3].forEach(t=>{if(!Object.keys(SH9).some(k=>SH9[k].tier===t&&W.some(w=>w.npc===k)))o.push('ไม่มีร้านระดับ '+t+' ในแผนที่')});
  /* สูตรรวม forge/royalarm ต้องรวมสูตรระดับแก่นทองคำ */
  (RECIPES.smith_2||[]).forEach(r=>{if(!(RECIPES.forge||[]).includes(r))o.push('สมาคมนักหลอมอาวุธไม่มีสูตร '+r.o)});(RECIPES.tailor_2||[]).forEach(r=>{if(!(RECIPES.royalarm||[]).includes(r)||!(RECIPES.tailorc||[]).includes(r))o.push('ร้านชุดเกราะหลวงไม่มีสูตร '+r.o)});
  ['smith_2','tailor_2','armor_2','forge','royalarm','tailorc'].forEach(k=>{if(!Array.isArray(RECIPES[k])||!RECIPES[k].length)o.push('ตารางสูตร '+k+' ว่างหรือหาย')});
  /* รายชื่อวิชาของครูทุกคนต้องตรงตารางสอน TEACH9 (ตัวซ่อมตั้งใหม่ด้วยเงื่อนไขเดียวกัน) */
  Object.keys(TEACH9).forEach(k=>{const exp=TEACH9[k].filter(id=>SK[id]&&SKT[id]),T=TC9[k];if(!T||!Array.isArray(T.ids)||T.ids.length!==exp.length||exp.some(id=>!T.ids.includes(id)))o.push('ครู '+k+' รายชื่อวิชาไม่ตรงตารางสอน')});
  return o};
 /* ลงทะเบียนตัวตรวจ: ห่อกันพังเพื่อให้ตัวตรวจเองไม่ล้มเมื่อข้อมูลเสียทั้งก้อน (ผลคือได้ข้อความบอกจุดเสียแทนที่จะเงียบ) */
 const safe12=(f,nm)=>()=>{try{return f()}catch(e){return['ตัวตรวจ'+nm+'ทำงานพลาด: '+e.message]}};
 const c12=[safe12(chk12Items,'ไอเทมใหม่'),safe12(chk12Skills,'วิชาใหม่'),safe12(chk12World,'ผู้คนและร้านใหม่')];
 CHK.push(...c12);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{c12.forEach(f=>f().forEach(m=>is.push(m)))});
 /* ภาพถ่ายตารางข้อมูลตอนเกมเริ่ม (ทุกแพตช์ติดตั้งครบแล้ว) ใช้คืนเฉพาะค่าที่เพี้ยนจริง (หาย ไม่ใช่ตัวเลข ติดลบ ศูนย์ ข้อความว่าง)
    ไม่ทับค่าที่ระบบอื่นปรับอย่างถูกต้อง และไม่เขียนทับแบบเหมารวม */
 const pos12=v=>typeof v==='number'&&isFinite(v)&&v>0;
 const SN12=(()=>{
  const each=(T,f)=>{const r={};Object.keys(T).forEach(k=>{r[k]=f(T[k])});return r};
  const sh=o=>(o&&typeof o==='object')?Object.assign({},o):o;
  const ints=T=>{const r={};Object.keys(T).forEach(k=>{if(Number.isInteger(T[k]))r[k]=T[k]});return r};
  const poss=T=>{const r={};Object.keys(T).forEach(k=>{if(pos12(T[k]))r[k]=T[k]});return r};
  const sn={I:each(I,sh),SK:each(SK,sh),SKT:each(SKT,sh),LV:ints(LV),SELLP:poss(SELLP),SHOP:{},RS:each(RECIPES,a=>Array.isArray(a)?a.slice():[]),RJ:new Map(),IDESC:Object.assign({},IDESC),SKD:Object.assign({},SKD)};
  R12SHOP.forEach(([k])=>{sn.SHOP[k]=Array.isArray(SHOP[k])?SHOP[k].slice():[]});
  Object.keys(sn.RS).forEach(k=>sn.RS[k].forEach(r=>{if(!sn.RJ.has(r))sn.RJ.set(r,JSON.stringify(r))}));
  return sn})();
 /* คืนค่าฟิลด์ที่เพี้ยนจากภาพถ่าย: ตัวเลขที่เคยเป็นบวกต้องยังเป็นบวก, ข้อความต้องไม่ว่าง, ฟิลด์ในรายการ eq ต้องตรงเดิม; คืนรายชื่อฟิลด์ที่แก้ */
 const fixRec12=(cur,snap,eq)=>{const bad=[];Object.keys(snap).forEach(f=>{const a=snap[f],b=cur[f];
  if(typeof a==='number'){if(pos12(a)&&!pos12(b)){cur[f]=a;bad.push(f)}}
  else if(typeof a==='string'){if(typeof b!=='string'||!b||(eq.includes(f)&&b!==a)){cur[f]=a;bad.push(f)}}
  else if(typeof a==='boolean'){if(typeof b!=='boolean'){cur[f]=a;bad.push(f)}}});return bad};
 const recOk12=r=>!!(r&&typeof r==='object'&&typeof r.o==='string'&&I[r.o]&&r.m&&typeof r.m==='object'&&Object.keys(r.m).length>0&&Object.keys(r.m).every(m=>I[m]&&Number.isInteger(r.m[m])&&r.m[m]>0));
 /* ตัวซ่อมอัตโนมัติ (watchdog ทุก 3 วินาที ผ่านทะเบียน __R5FXH ไม่ห่อฟังก์ชันซ้อน) เรียงลำดับ: ข้อมูลพื้นฐานก่อน แล้วร้าน/ครู/ผู้คนที่อาศัยข้อมูลเหล่านั้น
    ทุกข้อมีเงื่อนไขเดียวกับตัวตรวจ (chk12*) เพื่อไม่ให้ตรวจเจอแต่ซ่อมไม่ได้ หรือซ่อมวนซ้ำ */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
  /* 1) ไอเทม ระดับขั้น ราคารับซื้อ */
  Object.keys(SN12.I).forEach(id=>{const s=SN12.I[id];if(!s||typeof s!=='object')return;
   if(!I[id]||typeof I[id]!=='object'){I[id]=Object.assign({},s);fx.push(['r12i_'+id,'ไอเทม '+id+' หายจากตาราง คืนข้อมูลแล้ว']);return}
   const bad=fixRec12(I[id],s,['u']);if(bad.length)fx.push(['r12i_'+id,'ไอเทม '+id+' ค่า '+bad.join(' ')+' เพี้ยน คืนค่าเดิมแล้ว'])});/* รอบ 168: ชื่อไอเทม (n) ไม่ต้องตรงภาพถ่ายรอบ 12 ระบบหลังจากนั้นเติมป้ายระดับและค่าพลังลงในชื่อตามปกติ เดิมทุกครั้งที่เข้าเกมคืนชื่อเก่า 198 ชิ้นแล้วถูกเติมป้ายกลับ บันทึกบั๊กเต็มจนบั๊กจริงหาย ยังซ่อมชื่อที่หายหรือว่างเหมือนเดิม */
  Object.keys(SN12.LV).forEach(id=>{if(!Number.isInteger(LV[id])||LV[id]<0){LV[id]=SN12.LV[id];fx.push(['r12l_'+id,'ระดับขั้นที่ใช้ของ '+id+' เพี้ยน คืนค่าเดิมแล้ว'])}});
  Object.keys(SN12.SELLP).forEach(id=>{if(!pos12(SELLP[id])){SELLP[id]=SN12.SELLP[id];fx.push(['r12p_'+id,'ราคารับซื้อ '+id+' เพี้ยน คืนค่าเดิมแล้ว'])}});
  /* 2) วิชา ตารางเรียนวิชา (ต้องซ่อมก่อนครูกับร้าน) */
  Object.keys(SN12.SK).forEach(id=>{const s=SN12.SK[id];if(!s||typeof s!=='object')return;
   if(!SK[id]||typeof SK[id]!=='object'){SK[id]=Object.assign({},s);fx.push(['r12k_'+id,'วิชา '+id+' หายจากตาราง คืนข้อมูลแล้ว']);return}
   const bad=fixRec12(SK[id],s,['n']);if(bad.length)fx.push(['r12k_'+id,'วิชา '+id+' ค่า '+bad.join(' ')+' เพี้ยน คืนค่าเดิมแล้ว'])});
  Object.keys(SN12.SKT).forEach(id=>{const s=SN12.SKT[id];if(!s||typeof s!=='object')return;
   if(!SKT[id]||typeof SKT[id]!=='object'){SKT[id]=Object.assign({},s);fx.push(['r12u_'+id,'ตารางเรียนวิชา '+id+' หาย คืนข้อมูลแล้ว']);return}
   const bad=fixRec12(SKT[id],s,['tier']);if(bad.length)fx.push(['r12u_'+id,'ตารางเรียนวิชา '+id+' ค่า '+bad.join(' ')+' เพี้ยน คืนค่าเดิมแล้ว'])});
  /* 3) คำอธิบาย: คืนข้อความจริงจากภาพถ่าย ถ้าไม่มีจริงๆ จึงใช้ข้อความสำรอง */
  Object.keys(I).forEach(id=>{if(!IDESC[id]){IDESC[id]=SN12.IDESC[id]||'ของใช้ในโลกบำเพ็ญ';fx.push(['r12d_'+id,'ไอเทม '+id+' ไม่มีคำอธิบาย ใส่คืนแล้ว'])}});
  Object.keys(SK).forEach(id=>{if(!SKD[id]){SKD[id]=SN12.SKD[id]||'วิชาของผู้ฝึกตน';fx.push(['r12s_'+id,'วิชา '+id+' ไม่มีคำอธิบาย ใส่คืนแล้ว'])}});
  /* 4) สูตรสร้างของ: ใส่แถวที่หายกลับตำแหน่งเดิม (ใช้ออบเจ็กต์เดิม forge/royalarm จึงยังใช้แถวเดียวกัน) และคืนแถวที่ข้อมูลเสีย */
  Object.keys(SN12.RS).forEach(k=>{
   if(!Array.isArray(RECIPES[k])){RECIPES[k]=[];fx.push(['r12rl_'+k,'ตารางสูตร '+k+' หาย สร้างใหม่แล้ว'])}
   const L=RECIPES[k];
   SN12.RS[k].forEach((r,i)=>{
    if(!L.includes(r)&&!L.some(x=>x&&x.o===r.o)){L.splice(Math.min(i,L.length),0,r);fx.push(['r12r_'+k+'_'+r.o,'สูตร '+r.o+' หายจาก '+k+' ใส่คืนแล้ว'])}
    if(L.includes(r)&&!recOk12(r)){const j=SN12.RJ.get(r);if(j){const o=JSON.parse(j);r.o=o.o;r.m=o.m;fx.push(['r12rc_'+k+'_'+o.o,'สูตร '+o.o+' ข้อมูลเพี้ยน คืนค่าเดิมแล้ว'])}}})});
  /* 5) ร้านค้าระดับใหม่: รายการขายในตาราง SHOP แล้วลงทะเบียนร้านใหม่ถ้าไม่ตรง (เงื่อนไขเดียวกับที่ regShop9 จะสร้าง) */
  R12SHOP.forEach(([k,t])=>{const s=SN12.SHOP[k]||[];
   if(!Array.isArray(SHOP[k])){SHOP[k]=s.slice();fx.push(['r12sh_'+k,'รายการขายของร้าน '+k+' หาย คืนแล้ว'])}
   else s.forEach(id=>{if(!SHOP[k].includes(id)){SHOP[k].push(id);fx.push(['r12sh_'+k+'_'+id,'ร้าน '+k+' ขาดสินค้า '+id+' ใส่คืนแล้ว'])}});
   const T=SH9[k],exp=[...new Set(SHOP[k])].filter(id=>I[id]&&typeof I[id].p==='number'&&itemTier(id)===t);
   if(!T||T.tier!==t||!Array.isArray(T.list)||T.list.length!==exp.length||exp.some(id=>!T.list.includes(id))){regShop9(k,k,t);fx.push(['r12h_'+k,'ร้าน '+k+' ข้อมูลหรือรายการสินค้าเสีย ลงทะเบียนใหม่แล้ว'])}});
  /* 6) ครู: รายชื่อวิชาให้ตรงตารางสอน TEACH9 */
  Object.keys(TEACH9).forEach(k=>{const exp=TEACH9[k].filter(id=>SK[id]&&SKT[id]),T=TC9[k];
   if(!T||!Array.isArray(T.ids)||T.ids.length!==exp.length||exp.some(id=>!T.ids.includes(id))){mkTC9(k);fx.push(['r12t_'+k,'ครู '+k+' รายชื่อวิชาไม่ตรงตารางสอน ตั้งใหม่แล้ว'])}});
  /* 7) ผู้คน: หายให้วางกลับ ซ้ำให้ตัดตัวเกิน ชื่อเสียให้คืน ออกนอกเมืองหลวงหรือยืนทับคนอื่นให้ย้ายกลับใกล้ตำแหน่งที่ออกแบบ (หาช่องว่างด้วย spot9 เดิม) */
  const cz=Z.find(z=>z.id==='c');
  R12NPC.forEach(sp=>{const k=sp[0],ws=W.filter(w=>w.npc===k);
   if(!ws.length){if(place12(sp))fx.push(['r12n_'+k,'ผู้คน '+k+' หายไปจากเมืองหลวง วางกลับแล้ว']);return}
   if(ws.length>1){ws.slice(1).forEach(x=>{const i=W.indexOf(x);if(i>=0)W.splice(i,1)});fx.push(['r12nd_'+k,'ผู้คน '+k+' ซ้ำกัน นำตัวเกินออกแล้ว'])}
   const w=ws[0],z=zoneAt(w.x,w.y);
   if(typeof w.n!=='string'||!w.n||/undefined|NaN|null/.test(w.n)){w.n=sp[1];fx.push(['r12nn_'+k,'ผู้คน '+k+' ชื่อที่แสดงเสีย คืนชื่อแล้ว'])}
   if(cz&&(!z||z.id!=='c'||w.z!=='c'||!(w.x>=0&&w.y>=0)||W.some(v=>v!==w&&v.z==='c'&&Math.hypot(v.x-w.x,v.y-w.y)<3))){
    const was=w.z+','+w.x+','+w.y;w.z='';const p=spot9('c',cz.r[0]+sp[2],cz.r[1]+sp[3]);w.z='c';w.x=p[0];w.y=p[1];if(was!==w.z+','+w.x+','+w.y)fx.push(['r12np_'+k,'ผู้คน '+k+' ยืนผิดที่หรือทับคนอื่น ย้ายกลับเมืองหลวงแล้ว'])}
   if(!NPCDO[k])NPCDO[k]=sp[4]})});
}catch(e){console.error('R12 ตัวตรวจ',e);bugLog('รอบที่ 12','ติดตั้งตัวตรวจไม่สำเร็จ: '+e)}

//#endregion [game 001480]

//#region [game 001670] รอบที่ 27 (11 พ.ย. 2569): ล้างเป้าหมายที่ค้างอยู่คนละที่

/* ===== รอบที่ 27 (11 พ.ย. 2569): ล้างเป้าหมายที่ค้างอยู่คนละที่ ===== */
try{(()=>{
 for(let t=0;t<5;t++)if(I['lk'+t])IDESC['lk'+t]='ยันต์เพิ่มโอกาสหลอมสำเร็จอีก 15% ใช้กับอุปกรณ์ขั้น'+ACT22[t]+'หรือต่ำกว่าได้ วิธีใช้ ไปที่ช่างหลอมศาสตราหรือห้องหลอมในเรือ เลือกอุปกรณ์ แล้วเลือกข้อแรก เริ่มหลอมพร้อมแปะยันต์ ใช้ครั้งละ 1 แผ่น หลอมสำเร็จหรือล้มเหลวยันต์ก็หมด';
 const inst=z=>!!z&&(z.id==='ps_in'||z.inn||/^bd_/.test(z.id));
 const gZone=g=>{try{return Z.find(q=>q.id===g.z)||zoneAt(g.x,g.y)}catch(e){return null}};
 const away=g=>{if(!g||g.mon)return false;const z=zoneAt(S.x,S.y),gz=gZone(g);if(!z||!gz||gz.id===z.id)return false;if(inst(z)||inst(gz))return true;return !(z.open&&gz.open)};
 const _nav=A.nav;A.nav=function(){try{if(away(goal)){const nm=String(goal.n||'').replace(/ \(.*$/,'');goal=null;walk=false;return say('เป้าหมาย '+nm+' อยู่คนละที่แล้ว ยกเลิกเป้า กด M เลือกใหม่')}}catch(e){}return _nav.apply(this,arguments)};
 let lz='';setInterval(()=>{try{const z=zoneAt(S.x,S.y),id=z?z.id:'';if(id===lz)return;lz=id;if(goal&&!goal.mon&&away(goal)&&(inst(z)||inst(gZone(goal)))){goal=null;walk=false}}catch(e){}},700);
 CHK.push(()=>{const o=[];try{if(typeof whereTxt!=='function'||typeof edgeTxt!=='function')o.push('รอบที่ 27: ตัวบอกที่อยู่หาย')}catch(e){o.push('รอบที่ 27: '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'แก้บั๊กเห็นคนอื่นในสำนักและเรือ ลงจอดแล้วอยู่ในเรือ พิกัดค้าง ยันต์หลอม และแชทยาว',t:'แก้บั๊ก 6 เรื่อง',x:[
  'แก้บั๊ก: อยู่ในสำนักส่วนตัวหรือในเรือเหาะของตัวเอง แล้วเห็นคนที่อยู่สำนักอื่นหรือเรือลำอื่น ตอนนี้ไม่เห็นกันแล้ว และไม่ได้ยินแชทแผนที่ของกัน',
  'ขับเรือเหาะแล้วกด X ลงจอด เรือลงพื้นและเจ้ายังอยู่ในห้องบังคับเรือบนดาดฟ้า ไม่ใช่ลงมายืนบนพื้น',
  'แก้บั๊ก: กด N แล้วบอกเป้าหมายเก่าที่อยู่คนละที่ เช่น ห้องในเรือ ระยะเป็นพันก้าว ตอนนี้ล้างเป้าเก่าให้ และบอกให้เลือกใหม่',
  'กด R บนเรือเหาะบอกว่าอยู่บนเรือ ไม่บอกแผนที่ ชนขอบในเรือบอกว่าชนกราบเรือ ในห้องบอกว่าชนผนัง',
  'แก้บั๊ก: ยันต์ฟ้าประทานโชคต้องเป็นขั้นเดียวกับของพอดีจึงใช้ได้ ตอนนี้ใช้ยันต์ขั้นเดียวกันหรือสูงกว่าได้ ตัวเลือกแปะยันต์ขึ้นเป็นข้อแรก ถ้าไม่มียันต์เมนูจะบอก',
  'แชท: อ่านข้อความเต็มทุกตัวอักษร ไม่ตัดแล้ว ข้อความยาวส่งเป็นหลายท่อนต่อกันอัตโนมัติ']})}catch(e){}
})()}catch(e){console.error('R27',e);try{bugLog('รอบที่ 27','แก้บั๊กไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001670]

//#region [game 001780] รอบที่ 45: รีเซ็ตอัตโนมัติเมื่อมีไฟล์เกมใหม่บนเว็บ ทุกเครื่องตรวจเองทุก 45 วินาที เจ…
try{(()=>{/* รอบที่ 45: รีเซ็ตอัตโนมัติเมื่อมีไฟล์เกมใหม่บนเว็บ ทุกเครื่องตรวจเองทุก 45 วินาที เจอไฟล์ใหม่แล้วประกาศนับถอยหลัง 60 วินาที บันทึกเกม แล้วโหลดหน้าใหม่เอง ไม่ใช้ฐานข้อมูล ไม่ต้องเพิ่มกฎ */
 const UP={base:null,on:false,T:0,fail:0};window.__UPD=UP;
 if(!/^https?:$/.test(location.protocol))return;
 const url=()=>location.origin+location.pathname.replace(/prev\.html$/,'');/* รอบ 395: อยู่รุ่นก่อนหน้า (prev.html) ก็ตามรุ่นล่าสุดที่หน้าแรกเสมอ */
 const sigOf=h=>{const lm=h.get('last-modified')||'',et=(h.get('etag')||'').replace(/^W\//,'').replace(/-gzip|"/g,''),cl=h.get('content-length')||'';return lm||et?(lm+'|'+et):(cl?'len'+cl:'')};
 const myB=()=>{try{return +((document.querySelector('meta[name="ipo-build"]')||{}).content||0)||0}catch(e){return 0}};UP.my=myB();UP.myW=(()=>{try{return String((document.querySelector('meta[name="ipo-why"]')||{}).content||'').slice(0,90)}catch(e){return ''}})();
 /* รอบ 279 ผู้บงการสั่ง 24 ธ.ค. 2569 12:10: ตอนประกาศว่าจะรีเซ็ตในอีก 60 วินาที ต้องบอกด้วยว่ารีเซ็ตเพราะอะไร เหตุผลอยู่ที่หัวไฟล์เกมรุ่นใหม่ (ipo-why วางก่อน ipo-build) build.js ใส่ให้จาก src/game/update-why.txt */
 const whyOf=t=>{const m=/name="ipo-why" content="([^"]*)"/.exec(String(t||''));return m?m[1].replace(/[<>&"\\\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().slice(0,90):''};
 const whyT=()=>UP.whyB>UP.my&&typeof UP.why==='string'&&UP.why?' เพราะ'+UP.why:'';
 async function probe(){try{const r=await fetch(url()+'?upchk='+Date.now(),{cache:'no-store',headers:{Range:'bytes=0-4095'}});if(!(r.ok||r.status===206)||!r.body)return 0;const rd=r.body.getReader(),dec=new TextDecoder();let t='';while(t.length<6000){const x=await rd.read();if(x.done)break;t+=dec.decode(x.value,{stream:true});const m=t.match(/name="ipo-build" content="(\d+)"/);if(m){try{rd.cancel()}catch(e){}UP.why=whyOf(t);UP.whyB=+m[1];return +m[1]}}try{rd.cancel()}catch(e){}return 0}catch(e){return 0}}
 /* ผู้ดูแลสั่งรีเซ็ตเอง (gm) ยังไม่รู้เหตุผล จึงอ่านหัวไฟล์บนเว็บก่อน รอไม่เกิน 2.5 วินาที เว็บไม่มีรุ่นใหม่ = บอกว่าผู้ดูแลสั่ง */
 /* รอบ 293 (B293-02): เครื่องที่หยุดเกมไว้ เพราะบัญชีนี้กำลังเล่นที่เครื่องหรือแท็บอื่น ห้ามโหลดหน้าใหม่เอง เดิมโหลดแล้วเข้าเกมเอง แย่งเกมจากเครื่องที่กำลังเล่นทุกครั้งที่มีอัปเดต กดเล่นที่เครื่องนี้เมื่อไรหน้าโหลดใหม่ได้รุ่นล่าสุดอยู่แล้ว */
 function go(gm){if(UP.on||window.__HALTED)return;UP.on=true;UP.gm=gm?1:0;if(!gm)return run();let done9=0;const r9=()=>{if(!done9){done9=1;run()}};probe().then(r9,r9);setTimeout(r9,2500)}
 /* รอบ 281 (B281-06): เดิมครบ 60 วินาทีแล้วโหลดใหม่ทันทีแม้ผู้เล่นอยู่กลางทัณฑ์สายฟ้า กลับเข้าเกมจึงถูกนับว่าหนีทัณฑ์ แต้มฝึกฝนหาย 80 ส่วนร้อยและท้าซ้ำวันนั้นไม่ได้ ทั้งที่เกมเป็นคนโหลดเอง
    ตอนนี้ครบเวลาแล้วรอเรื่องที่โหลดใหม่แล้วผู้เล่นเสียของให้จบก่อน (ไม่เกิน 90 วินาที): สายฟ้าของเจ้า สายฟ้าของสัตว์อสูรกับศิษย์ การฉีกมิติ และเรือเหาะที่จ่ายหินแล้ว จบแล้วเว้น 4 วินาทีให้ได้ยินผล / ยังเตรียมรับทัณฑ์อยู่หรือรอครบแล้วยังไม่จบ ยกเลิกทัณฑ์ให้โดยไม่เสียอะไรและไม่ต้องรอ 30 นาที */
 const hold=()=>{try{const N=window.__NL77||{},x=N.tx84,v=N.vt85;if(TB.on&&!TB.test&&TB.ph!=='prep'||x&&x.on&&x.ph!=='prep')return 'รอทัณฑ์สายฟ้าจบก่อน';if(v&&v.on)return 'รอฉีกมิติจบก่อน';if(BT18.on)return 'รอเรือเหาะถึงก่อน'}catch(e){UP.he=(UP.he|0)+1}return ''};
 const free=()=>{let f=0;try{if(TB.on&&!TB.test){f=1;tribEnd('abort','ยกเลิกทัณฑ์ให้แล้ว ไม่เสียอะไร')}}catch(e){UP.he=(UP.he|0)+1}try{const x=(window.__NL77||{}).tx84;if(x&&x.on){f=1;x.on=0;delete S.trx84}}catch(e){UP.he=(UP.he|0)+1}return f};
 function run(){const end=UP.end=Date.now()+60000,said={},own=UP.gm&&UP.whyB>0&&UP.whyB<=UP.my;UP.hd=0;UP.fxN=0;
  const tick=()=>{if(window.__HALTED){clearInterval(UP.iv);UP.on=false;UP.hlt=(UP.hlt|0)+1;return}const left=Math.max(0,Math.ceil((end-Date.now())/1000));
   [60,45,30,20,10,5,4,3,2,1].forEach(n=>{if(left<=n&&!said[n]){said[n]=1;if(left===n||n===60){try{if(n===60&&HOOK.eng2)['r_lnuc_1','r_lncl_1','r_lnus_1'].forEach(x=>HOOK.eng2.want(x));snd18(n===60?'r_lnu6_1':n<=5?'r_lncl_1':'r_lnuc_1',n<=5?.6:.7)}catch(e){}/* รอบ 222 ส่วนที่ 8: นับ 5 ถึง 1 เปลี่ยนเป็นเสียงนาฬิกาเดินที่ผู้บงการเลือก (r_lnu5_1 ยังอยู่ในคลัง) *//* รอบ 222: เสียงที่ผู้บงการเลือกเอง ประกาศ 60 วินาที นับ 45 ถึง 10 และนับ 5 ถึง 1 (เดิม gong และ tap ยังอยู่ในคลัง) ถอดรหัสเสียงที่จะใช้ต่อไว้ตั้งแต่ประกาศแรก */say(n===60?(own?'เกมจะรีเซ็ตในอีก 60 วินาที เพราะผู้ดูแลเกมสั่งรีเซ็ต เซฟให้แล้ว':(UP.gm?'ประกาศจากผู้ดูแลเกม ':'ประกาศจากระบบ ')+'มีการอัปเดตเกม รีเซ็ตเองในอีก 60 วินาที'+whyT()+' เซฟให้แล้ว'):'เกมจะรีเซ็ตในอีก '+n+' วินาที'+(n===30?whyT():''),1)}}});
   if(left>0)return;const nw=Date.now(),h=nw-end<90000?hold():'';if(h){UP.hd=nw;if(!said.h){said.h=1;UP.hn=(UP.hn|0)+1;say(h+' แล้วเกมจะรีเซ็ต',1)}return}if(UP.hd&&Math.abs(nw-UP.hd)<4000)return;
   const fr=free();clearInterval(UP.iv);(async()=>{try{snd18('r_lnus_1',.7)}catch(e){}/* รอบ 222: เสียงกำลังบันทึกและรีเซ็ตที่ผู้บงการเลือก (เดิมไม่มีเสียง) */try{say((fr?'ยกเลิกทัณฑ์ให้แล้ว ไม่เสียอะไร ':'')+'กำลังบันทึกและรีเซ็ตเกม',1);save()}catch(e){}try{if(typeof window.__CLOUD_FLUSH==='function')await Promise.race([window.__CLOUD_FLUSH(),new Promise(r=>setTimeout(r,5000))])}catch(e){}
    try{sessionStorage.setItem('ipo_upd',String(Date.now()))}catch(e){}location.replace(url()+'?v='+Date.now())})()};
  UP.tk=()=>{clearInterval(UP.iv);UP.iv=setInterval(tick,250)};UP.tk();tick()}
 async function check(){if(UP.on||!UP.my||window.__HALTED)return;const g=await probe();if(!g){UP.fail++;return}UP.fail=0;UP.srv=g;
  if(g<=UP.my){UP.diff=0;return}/* บนเว็บเป็นรุ่นเดียวกันหรือเก่ากว่า (เซิร์ฟเวอร์บางจุดยังส่งไฟล์เก่า) ไม่รีเซ็ต */
  try{const B9=window.ipoBoot;if(B9&&typeof B9.skip==='function'&&await B9.skip(g)){UP.diff=0;UP.cand=0;UP.skip=g;return}}catch(e){}/* รอบ 395: รุ่นที่เซิร์ฟเวอร์ตัดสินว่าเข้าเกมไม่ได้ หรือเครื่องนี้เปิดไม่ขึ้นมาแล้ว ไม่ย้ายไป รอรุ่นถัดไป */
  if(UP.cand===g)UP.diff=(UP.diff||0)+1;else{UP.cand=g;UP.diff=1}
  let last=0;try{last=+sessionStorage.getItem('ipo_upd')||0}catch(e){}
  if(UP.diff>=2&&Date.now()-last>120000)go()}
 setTimeout(check,20000);setInterval(check,45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(UP.lc||0)>15000){UP.lc=Date.now();check()}});UP.check=check;UP.go=go;
 CHK.push(()=>{const o=[];if(typeof UP.check!=='function')o.push('รีเซ็ตอัตโนมัติ: ตัวตรวจไฟล์ใหม่ไม่พร้อม');if(window.ipoBoot&&window.ipoBoot.b&&typeof window.ipoBoot.skip!=='function')o.push('รีเซ็ตอัตโนมัติ: ตัวถอยรุ่นต้นหน้าไม่พร้อม');if(UP.why!==undefined&&(typeof UP.why!=='string'||UP.why.length>90||/[<>]/.test(UP.why)))o.push('รีเซ็ตอัตโนมัติ: เหตุผลที่จะบอกผู้เล่นผิดรูป');if(UP.my&&!UP.myW)o.push('รีเซ็ตอัตโนมัติ: ไฟล์เกมไม่มีเหตุผลของการอัปเดต (ipo-why)');if(UP.on&&UP.end&&Date.now()-UP.end>110000)o.push('รีเซ็ตอัตโนมัติ: ครบเวลาแล้วเกมยังไม่รีเซ็ต');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(UP.on&&UP.end&&Date.now()-UP.end>110000&&typeof UP.tk==='function'&&(UP.fxN|0)<3){UP.fxN=(UP.fxN|0)+1;UP.tk();fx.push(['uprst281','ครบเวลาแล้วเกมยังไม่รีเซ็ต เริ่มตัวนับใหม่แล้ว'])}});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(UP.why!==undefined&&(typeof UP.why!=='string'||UP.why.length>90||/[<>]/.test(UP.why))){UP.why='';fx.push(['upwhy279','เหตุผลของการรีเซ็ตผิดรูป ใช้ข้อความเดิมที่ไม่มีเหตุผลแทน'])}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'เกมรีเซ็ตเองเมื่อมีอัปเดต',t:'ประกาศนับถอยหลัง 60 วินาที แล้วพากลับเข้าเกมเอง',x:[
  'เมื่อผู้พัฒนาลงไฟล์เกมใหม่ ทุกคนที่ออนไลน์จะได้ยินประกาศว่าเกมจะรีเซ็ตในอีก 60 วินาที เพราะอะไร มีนับถอยหลัง พอครบเวลาเกมบันทึกให้ แล้วโหลดเกมรุ่นใหม่และพาเข้าเกมเองโดยไม่ต้องทำอะไร',
  'ทุกคนจึงได้เล่นรุ่นเดียวกันเสมอ ไม่ต้องรีเฟรชเอง']})}catch(e){}
})()}catch(e){console.error('R45',e)}

//#endregion [game 001780]

//#region [game 001820] รอบที่ 49
try{(()=>{/* ===== รอบที่ 49 ===== */
 /* เกมไม่หลับตอนผู้เล่นไม่ได้แตะปุ่มนานๆ: สาเหตุเดิมคือจอดับเองตามการตั้งค่าประหยัดพลังงาน (หรือล็อกหน้าจอ) เบราว์เซอร์จึงถือว่าหน้าเกมถูกซ่อน
    ระบบเดิมหยุดเสียงบรรยากาศ ดนตรี เสียงคนรอบตัว และเลิกฟังข้อมูลคนรอบตัวตอนหน้าเกมถูกซ่อน พอเงียบสนิทเบราว์เซอร์ก็หน่วงตัวจับเวลาของเกม ข้อความ ของขวัญ และของแจกจึงค้าง จนกดปุ่มให้จอติด
    แก้ 2 ชั้น: 1) ขอให้จอติดไว้ตลอดตอนเปิดเกม (Screen Wake Lock) 2) ถ้าจอดับหรือสลับไปหน้าอื่นจริง เกมยังเล่นต่อทุกอย่าง เสียงและข้อความไม่หยุด (เกมถือว่าหน้าเกมเปิดอยู่เสมอ) */
 const HD=Object.getOwnPropertyDescriptor(Document.prototype,'hidden');
 const realHidden=()=>{try{return !!(HD&&HD.get&&HD.get.call(document))}catch(e){return false}};window.__REALHIDDEN=realHidden;
 const KA={ov:0,wl:0,wlN:0,wlErr:0,wlMsg:'',hidT:0,hidN:0};window.__KEEPAWAKE=KA;
 try{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});KA.ov=1}catch(e){KA.ov=0}
 let WS=null;
 const wl=async()=>{try{if(WS||realHidden()||!navigator.wakeLock||!navigator.wakeLock.request)return;WS=await navigator.wakeLock.request('screen');KA.wl=1;KA.wlN++;WS.addEventListener('release',()=>{WS=null;KA.wl=0;setTimeout(wl,1000)})}catch(e){WS=null;KA.wl=0;KA.wlErr++;KA.wlMsg=String((e&&e.name)||e).slice(0,40)}};
 setTimeout(wl,500);setInterval(wl,5000);
 document.addEventListener('visibilitychange',()=>{if(realHidden()){KA.hidT=Date.now();KA.hidN++}else setTimeout(wl,200)});
 ['keydown','pointerdown','touchend'].forEach(ev=>addEventListener(ev,()=>{if(!WS)wl()},{passive:true,capture:true}));
 CHK.push(()=>{const o=[];if(!KA.ov||document.hidden!==false)o.push('เกมไม่หลับ: ตัวกันเกมหยุดตอนจอดับไม่ทำงาน');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'เกมไม่หลับตอนยืนนิ่งนานๆ เสียงและข้อความมาตลอด',t:'ไม่ต้องกดปุ่มให้ข้อความหรือของแจกเข้า',x:[
  'แก้ปัญหายืนนิ่งหรือตีอสูรค้างไว้นานๆ แล้วเสียงเงียบหาย ข้อความ และของขวัญไม่เข้า จนกว่าจะกดปุ่ม สาเหตุคือจอดับเองตามการตั้งค่าประหยัดพลังงาน เกมเลยหลับไปด้วย',
  'ตอนนี้เกมขอให้จอติดไว้ระหว่างเล่น และถ้าจอดับหรือสลับไปหน้าอื่น เกมก็ยังเล่นต่อ เสียงบรรยากาศ ดนตรี เสียงคนรอบตัว ข้อความ และของแจกมาครบตามเวลาจริง']})}catch(e){}
})()}catch(e){console.error('R49',e);try{bugLog('รอบที่ 49','ระบบรอบ 49 ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001820]

//#region [game 001920] รอบที่ 58 (12 พ.ย. 2569): ตัวตรวจบั๊กรายเครื่อง (รหัสเครื่อง) ปัญหา: บางเครื่องเป็นบ…

try{(()=>{/* ===== รอบที่ 58 (12 พ.ย. 2569): ตัวตรวจบั๊กรายเครื่อง (รหัสเครื่อง) =====
   ปัญหา: บางเครื่องเป็นบั๊ก บางเครื่องไม่เป็น จึงต้องรู้ว่าเครื่องไหน เบราว์เซอร์อะไร เจออาการอะไร
   ทุกเครื่องมีรหัสเครื่อง (ipo_dev ในเครื่อง ตัวเดียวกับที่ระบบเซฟใช้) ตัวตรวจนี้เก็บ: สภาพเครื่อง (เบราว์เซอร์ ระบบ มือถือ หน้าจอ หน่วยความจำ เสียง เสียงพูด พื้นที่เก็บ)
   ปัญหาจากตัวตรวจ CHK ทั้งหมด ข้อผิดพลาด JavaScript ที่เกิดจริง บันทึกบั๊ก (bugLog) ล่าสุด และสถานะเซฟ/ออนไลน์ แล้วส่งขึ้น Realtime Database ที่ devdiag/{uid}/{รหัสเครื่อง}
   ทุก 5 นาทีเมื่อมีอะไรเปลี่ยน (และทันทีราว 20 วินาทีหลังเกิดข้อผิดพลาดใหม่) ผู้พัฒนาเปิดดูรวมทุกเครื่องในเมนู F8 และสรุปว่าอาการไหนเป็นเฉพาะเครื่องไหน
   ต้องเพิ่มกฎ devdiag ใน Realtime Database ถ้าเซิร์ฟเวอร์ปฏิเสธ ส่วนส่งขึ้นเงียบเอง ลองใหม่ทุก 30 นาที ผู้เล่นยังดูรายงานเครื่องตัวเองได้ในป้ายหยกประจำตัวผู้ฝึกตน */
 const DG={sent:0,fail:0,perm:0,permT:0,last:'',lastT:0,errs:[],err:0,due:0};window.__DEVDIAG=DG;
 const devId=()=>{try{let d=localStorage.getItem('ipo_dev');if(!d||d.length<8){d=Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.setItem('ipo_dev',d)}return String(d).replace(/[^a-z0-9]/gi,'').slice(0,32)}catch(e){return 'nostore'}};
 const shortId=d=>String(d||'').slice(-6).toUpperCase();
 /* ข้อผิดพลาดจริงที่เกิดในเครื่องนี้ */
 const pushErr=(m,src)=>{try{const s=String(m||'').slice(0,200);if(!s)return;const last=DG.errs[DG.errs.length-1];if(last&&last.m===s){last.n=(last.n||1)+1;last.t=Date.now()}else DG.errs.push({t:Date.now(),m:s,s:String(src||'').slice(0,80)});if(DG.errs.length>15)DG.errs.splice(0,DG.errs.length-15);DG.err++;DG.due=Date.now()+20000}catch(e){}};
 addEventListener('error',ev=>{try{pushErr((ev&&ev.message)||'error',(ev&&ev.filename?String(ev.filename).split('/').pop():'')+':'+(ev&&ev.lineno||0))}catch(e){}});
 addEventListener('unhandledrejection',ev=>{try{const r=ev&&ev.reason;pushErr('promise: '+((r&&(r.code||r.message))||r),'')}catch(e){}});
 const env=()=>{const n=navigator||{},ua=String(n.userAgent||'');const br=/SamsungBrowser/.test(ua)?'Samsung Internet':/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/CriOS|Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'อื่นๆ';
  const os=/Android/.test(ua)?'Android':/iPhone|iPad|iPod/.test(ua)?'iOS':/Windows/.test(ua)?'Windows':/Mac OS X|Macintosh/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'อื่นๆ';
  const ver=(ua.match(/(?:Chrome|CriOS|Firefox|Version|Edg|SamsungBrowser)\/([\d.]+)/)||[])[1]||'';let ac='ไม่มี';try{const AU=window.__AUDIO;const c=AU&&AU.dbg&&AU.dbg.ctx;ac=c?c.state:(window.AudioContext||window.webkitAudioContext?'มี':'ไม่มี')}catch(e){}
  let ls=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);ls+=(k.length+(localStorage.getItem(k)||'').length)}}catch(e){}
  const bm=document.querySelector('meta[name="ipo-build"]');
  return{br:br+' '+ver.split('.')[0],os,mob:/Mobi|Android|iPhone|iPad/.test(ua)?1:0,sc:(screen&&screen.width||0)+'x'+(screen&&screen.height||0),mem:n.deviceMemory||0,cpu:n.hardwareConcurrency||0,au:String(ac).slice(0,12),tts:window.speechSynthesis?1:0,ls:Math.round(ls/1024),b:bm?bm.content:'',ua:ua.slice(0,180)}};
 const state=()=>{const C=window.__CSYNC||{},SV=window.__SAVEH||{};return{...(()=>{try{return RUN301.rep()}catch(e){return{}}})(),/* รอบ 301: จำนวนครั้งที่เกมปิดไปโดยไม่ได้ออก (src/game/entry-watch.js) */on:(typeof GMV!=='undefined'&&GMV.online)?1:0,dup:window.__DUP?1:0,lock:window.__SAVE_LOCK?1:0,quota:window.__QUOTA_FULL?1:0,sf:SV.fail|0,cf:C.fail|0,ce:String(C.err||'').slice(0,40),st:S.step|0,z:String((zoneAt(S.x,S.y)||{}).id||'').slice(0,16),sz:(()=>{try{return Math.round(new TextEncoder().encode(localStorage.getItem(window.__KEY||'ipo1')||'').length/1024)}catch(e){return -1}})(),/* รอบ 182: ขนาดเซฟตัวละคร KB */...(()=>{try{const r=typeof C.rd==='function'?C.rd():{},w=window.__LOCKWHY||{};return{lb:String(window.__LOCKBY||'').slice(0,4),hw:(C.healWant|0),hb:(C.healBlk|0),hl:String((window.__HALTED||{}).why||'').slice(0,6),bh:(()=>{try{if(!(typeof C.unc==='function'?C.unc():(typeof C.dirty==='function'&&C.dirty())))return 0;const b=Math.max(+window.__DIRT0||Date.now(),+C.okT||0);return Math.max(0,Math.min(99999,Math.round((Date.now()-b)/1000)))}catch(e){return -1}})(),/* รอบ 178: วินาทีที่มีความคืบหน้าค้างส่งจริง 0 = ส่งครบแล้ว */lw:String(w.w||'').slice(0,20),lf:((window.__LKF143||{}).n)|0,un:C.unlockN|0,con:r.con?1:0,rn:r.restN|0,re:String(r.restE||'').slice(0,30),rc:r.reN|0,sk:String(C.skip||'').slice(0,20),ok:C.okT?Math.min(99999,Math.round((Date.now()-C.okT)/1000)):-1,rdn:r.n|0}}catch(e){return{}}})()}};/* รอบ 144: รายละเอียดการเซฟขึ้นเซิร์ฟเวอร์ของแต่ละเครื่อง */
 /* รอบ 291 (B291-03): รายงานเฉพาะเรื่องที่ยังเป็นอยู่จริงจากตัวตรวจเบื้องหลัง เดิมถามตัวตรวจทุกตัวรวดเดียวครั้งเดียว ได้เรื่องที่เกิดชั่วพริบตามาปนกับเรื่องจริง และกระตุกทุก 5 นาที */
 const probs=()=>{try{const B=window.__BG;return(B&&B.live?B.live():[]).slice(0,40).map(x=>String(x).slice(0,140))}catch(e){return['รายงานรายเครื่อง: อ่านผลตัวตรวจไม่ได้ '+String(e&&e.message).slice(0,80)]}};
 const bugs=()=>(Array.isArray(BUGL)?BUGL:[]).slice(-12).map(b=>({t:Math.floor(+b.t||0),s:String(b.s||'').slice(0,30),m:String(b.m||'').slice(0,160),n:b.n|0}));
 function report(){const R={n:String(S.pname||window.__NAME||'ผู้ฝึกตน').slice(0,20),d:devId(),t:Date.now(),e:env(),s:state(),p:probs(),x:DG.errs.slice(-10).map(a=>({t:a.t,m:a.m,s:a.s,n:a.n|0})),g:bugs()};return R}
 window.__DEVREPORT=report;
 setInterval(()=>{try{const C=window.__CSYNC;const d=!!(C&&(typeof C.unc==='function'?C.unc():(typeof C.dirty==='function'&&C.dirty())));if(!d)window.__DIRT0=0;else if(!window.__DIRT0)window.__DIRT0=Date.now()}catch(e){}},5000);/* รอบ 178: เวลาที่เริ่มมีความคืบหน้าค้างส่ง (เดิมนับจากเซฟสำเร็จครั้งล่าสุด ยืนนิ่งนานแล้วขยับนิดเดียวก็ดูเหมือนค้างนาน) */
 const mp=()=>{try{const V=HOOK.vc&&HOOK.vc();return V&&V.MP&&V.MP.ready&&V.MP.rt&&V.MP.rdb&&V.MP.auth&&V.MP.auth.currentUser?V:null}catch(e){return null}};
 const sig=R=>JSON.stringify([R.p,R.x.map(a=>a.m+a.n),R.g.map(a=>a.m+a.n),R.s,R.e.br,R.e.au]);
 async function send(force){const V=mp();if(!V||window.__DUP)return false;if(DG.perm&&Date.now()-DG.permT<1800000)return false;const R=report(),sg=sig(R);if(!force&&sg===DG.last&&Date.now()-DG.lastT<1800000)return false;
  try{R.t=V.srvNow?V.srvNow():Date.now();const u=V.MP.auth.currentUser;let js=JSON.stringify(R);if(js.length>9000){R.p=R.p.slice(0,20);R.g=R.g.slice(-6);R.x=R.x.slice(-5)}
   await V.MP.rt.set(V.MP.rt.ref(V.MP.rdb,'devdiag/'+u.uid+'/'+R.d),R);DG.sent++;DG.last=sg;DG.lastT=Date.now();DG.perm=0;return true}
  catch(e){DG.fail++;if(/permission/i.test(String((e&&(e.code||e.message))||e))){DG.perm=1;DG.permT=Date.now()}return false}}
 window.__DEVSEND=send;
 setTimeout(()=>{try{send(true)}catch(e){}},45000);
 setInterval(()=>{try{const now=Date.now();if(DG.due&&now>=DG.due){DG.due=0;send(true);return}if(now-DG.lastT>=300000)send(false)}catch(e){}},5000);
 /* ----- เมนูผู้เล่น: รายงานเครื่องนี้ (ในป้ายหยกประจำตัวผู้ฝึกตน) ----- */
 const svLine=s=>(typeof s.bh==='number'?(s.bh===0?'ส่งเซฟครบแล้ว ไม่มีค้าง ':s.bh>0?'มีความคืบหน้าค้างส่ง '+(s.bh<60?s.bh+' วินาที ':Math.round(s.bh/60)+' นาที '):'ค้างส่ง ไม่ทราบเวลา '):'(เกมรุ่นเก่า ยังไม่ได้รีเฟรช) ')+'เซฟขึ้นเซิร์ฟเวอร์: '+(s.ok<0?'ยังไม่เคยสำเร็จ':'สำเร็จล่าสุด '+(s.ok<60?s.ok+' วินาที':Math.round(s.ok/60)+' นาที')+'ที่แล้ว')+' ส่งสำเร็จ '+(s.rdn|0)+' ครั้ง'+(s.con?' ช่องสดต่ออยู่':' ช่องสดหลุด')+(s.rn?' ส่งทางสำรอง '+s.rn+' ครั้ง':'')+(s.re?' ทางสำรองพลาด '+s.re:'')+(s.rc?' ต่อใหม่ '+s.rc+' ครั้ง':'')+(s.lock?' ล็อกอยู่ รหัส '+(s.lb||'-')+' '+(s.lw||''):'')+(s.lf?' ล็อกแล้วปลดเอง '+s.lf+' ครั้ง':'')+(s.sk?' ไม่ส่งเพราะ '+s.sk:'')+(s.hb?' โหลดเซฟใหม่เองถูกกั้น '+s.hb+' ครั้ง':'')+(s.hl?' เกมหยุดอยู่ ('+(s.hl==='stuck'?'ส่งเซฟไม่ได้':s.hl==='kick'?'อีกเครื่องเล่นอยู่':'แท็บอื่น')+')':'');
 const svBad=r=>{const s=r.s||{},nw=typeof s.bh==='number';return(s.lock?100:0)+(s.hl==='stuck'?100:0)+(nw?(s.bh>300||s.bh<0?40:0):(s.ok<0?50:s.ok>300?40:0))+(nw?0:(s.lf|0)*5+(s.con===0?10:0)+(s.re?5:0)+((s.cf|0)?5:0))};/* รอบ 178: เครื่องรุ่นใหม่ (มี bh) นับเป็นปัญหาเฉพาะ ล็อกอยู่ หยุดเพราะส่งไม่ได้ หรือมีของค้างส่งเกิน 5 นาที เดิมเครื่องที่ยืนนิ่งไม่มีอะไรต้องส่ง เคยล็อกแล้วปลดเอง หรือเน็ตหลุดตอนรายงาน ถูกนับว่ามีปัญหา */
 const lines=R=>{const e=R.e||{},s=R.s||{},L=[];
  L.push('ผู้เล่น '+R.n+' รหัสเครื่อง '+shortId(R.d)+' ('+R.d+')');
  L.push('เครื่อง: '+e.os+(e.mob?' มือถือ':' คอมพิวเตอร์')+' เบราว์เซอร์ '+e.br+' หน้าจอ '+e.sc+(e.mem?' หน่วยความจำ '+e.mem+' GB':'')+(e.cpu?' หน่วยประมวลผล '+e.cpu+' แกน':''));
  L.push('เสียง '+e.au+' เสียงพูด '+(e.tts?'มี':'ไม่มี')+' พื้นที่เก็บในเครื่องใช้ '+e.ls+' KB รุ่นเกม '+e.b);
  L.push('สถานะ: '+(s.on?'ออนไลน์':'ออฟไลน์')+(s.dup?' ถูกแท็บอื่นแทนที่':'')+(s.lock?' ล็อกเซฟ':'')+(s.quota?' เซิร์ฟเวอร์เต็มชั่วคราว':'')+' เซฟพลาด '+s.sf+' ซิงก์พลาด '+s.cf+(s.ce?' ('+s.ce+')':'')+' ขั้น '+s.st+' เขต '+s.z+(typeof s.sz==='number'&&s.sz>=0?' ขนาดเซฟ '+s.sz+' KB':''));
  if(s.ok!==undefined)L.push(svLine(s));
  if(Array.isArray(s.cr)&&(s.cr[0]||s.cr[1]||s.cr[2]))L.push('เกมปิดไปโดยไม่ได้ออก: ตอนกำลังเล่น '+(s.cr[0]|0)+' ครั้ง ตอนพักจอ '+(s.cr[1]|0)+' ครั้ง ถูกเบราว์เซอร์เก็บ '+(s.cr[2]|0)+' ครั้ง'+(s.cr[3]>=0?' ล่าสุด '+(s.cr[3]<60?s.cr[3]+' นาที':Math.round(s.cr[3]/60)+' ชั่วโมง')+'ที่แล้ว':''));/* รอบ 301 */
  L.push('ปัญหาจากตัวตรวจ '+(R.p||[]).length+' รายการ'+((R.p||[]).length?': '+R.p.slice(0,5).join(' / '):' ปกติดี'));
  (R.p||[]).slice(5,40).forEach(p=>L.push('ปัญหา: '+p));
  (R.x||[]).forEach(a=>L.push('ข้อผิดพลาด '+new Date(a.t).toLocaleTimeString('th-TH')+(a.n>1?' ('+a.n+' ครั้ง)':'')+': '+a.m+(a.s?' ที่ '+a.s:'')));
  (R.g||[]).slice().reverse().forEach(b=>L.push('บันทึกบั๊ก '+new Date(b.t).toLocaleString('th-TH')+' '+b.s+': '+b.m+(b.n>1?' ('+b.n+' ครั้ง)':'')));
  return L};
 function myDevMenu(){const R=report();menu('รายงานเครื่องนี้ รหัสเครื่อง '+shortId(R.d),lines(R).map(t=>({t})).concat([{t:'ส่งรายงานเครื่องนี้ตอนนี้',send:1}]),{ent:x=>{if(x.send){mode='play';mn=null;send(true).then(ok=>say(ok?'ส่งรายงานเครื่องนี้แล้ว รหัสเครื่อง '+shortId(R.d):'ส่งรายงานไม่ได้ ลองใหม่ภายหลัง'));return}say(x.t)}})}
 {const ql=window.__QLOG;if(ql&&typeof ql.questLog==='function'){const oq=A.quest;A.quest=function(){const mm=menu;menu=function(t,items,o){menu=mm;try{if(/^ป้ายหยกประจำตัวผู้ฝึกตน/.test(String(t))&&Array.isArray(items)){const oe=o&&o.ent;items=items.concat([{t:'รายงานเครื่องนี้ (รหัสเครื่อง '+shortId(devId())+') ปัญหาที่เครื่องนี้เจอ',dv58:1}]);o=Object.assign({},o||{},{ent:function(x){if(x&&x.dv58)return myDevMenu();return oe?oe.apply(this,arguments):undefined}})}}catch(e){}return mm.call(this,t,items,o)};try{return oq.apply(this,arguments)}finally{menu=mm}}}}
 {const ou=useItem;useItem=function(id){if(id==='badge'&&S.inv.some(a=>a.id==='badge')){mode='play';mn=null;return A.quest()}return ou.apply(this,arguments)}}
 /* ----- เมนูผู้พัฒนา (F8): ดูทุกเครื่อง และสรุปอาการแยกตามเครื่อง ----- */
 const norm=s=>String(s||'').replace(/[\d,.]+/g,'#').replace(/\s+/g,' ').trim().slice(0,90);
 async function loadAll(){const V=mp();if(!V)throw new Error('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');const sn=await V.MP.rt.get(V.MP.rt.ref(V.MP.rdb,'devdiag'));const L=[];sn.forEach(us=>{us.forEach(ds=>{const v=ds.val();if(v&&typeof v==='object')L.push(Object.assign({uid:us.key},v))})});return L.sort((a,b)=>(b.t||0)-(a.t||0))}
 const ago=t=>{const m=Math.max(0,Math.round((Date.now()-(+t||0))/60000));return m<60?m+' นาทีที่แล้ว':m<1440?Math.round(m/60)+' ชั่วโมงที่แล้ว':Math.round(m/1440)+' วันที่แล้ว'};
 /* รอบ 292 (กฎเหล็กข้อ 32): เซิร์ฟเวอร์เป็นคนตรวจเซฟที่ไม่ขึ้นแล้วซ่อมเอง (server/src/watch.js) ที่นี่เหลือแค่หยิบเรื่องที่เซิร์ฟเวอร์พบแถวเดียว มาเก็บเงียบให้ผู้พัฒนาอ่านเองทุก 3 นาที ไม่พูด
    เดิม (รอบ 177) เครื่องผู้พัฒนาโหลดรายงานของทุกเครื่องทุก 3 นาทีแล้วพูดว่าเซฟมีปัญหา และฟ้องเท็จทุกครั้งที่ผู้เล่นย้ายไปเล่นอีกเครื่อง เพราะรายงานครั้งสุดท้ายของเครื่องเก่าบอกว่าล็อกเสมอ (B292-01) */
 const GMA={seen:{},n:0,err:0,t:0};window.__GMA177=GMA;
 GMA.go=async()=>{try{if(typeof isGM!=='function'||!isGM())return 0;const V=mp();if(!V)return 0;GMA.t=Date.now();const r=(await V.MP.rt.get(V.MP.rt.ref(V.MP.rdb,'devdiag/'+V.MP.auth.currentUser.uid+'/thaiserver'))).val(),now=Date.now();let n=0;
  if(r&&typeof r==='object'&&now-(+r.t||0)<3600000)Object.values(r.p||{}).slice(0,20).forEach(p=>{const m=String(p).slice(0,140),k=m.replace(/[\d.,]+/g,'#');if(now-(GMA.seen[k]||0)<1800000)return;GMA.seen[k]=now;GMA.n++;n++;devNote('เซิร์ฟเวอร์: '+m)});
  Object.keys(GMA.seen).forEach(k=>{if(now-GMA.seen[k]>7200000)delete GMA.seen[k]});return n}catch(e){GMA.err++;return 0}};
 setInterval(()=>{try{GMA.go()}catch(e){loopErr('เรื่องจากเซิร์ฟเวอร์',e)}},180000);
 CHK.push(()=>{const o=[];try{if(GMA.err>20)o.push('เรื่องจากเซิร์ฟเวอร์: อ่านไม่ได้ '+GMA.err+' ครั้ง');if(Object.keys(GMA.seen).length>500)o.push('เรื่องจากเซิร์ฟเวอร์: รายการจำยาวเกิน')}catch(e){}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(GMA.err>20){GMA.err=0;fx.push(['gma177','ล้างตัวนับเรื่องจากเซิร์ฟเวอร์'])}if(Object.keys(GMA.seen).length>500){GMA.seen={};fx.push(['gma177b','ล้างรายการเรื่องจากเซิร์ฟเวอร์'])}}catch(e){}});
 async function gmDevices(){if(!isGM())return say('เฉพาะผู้พัฒนา');say('กำลังโหลดรายงานทุกเครื่อง');let L;try{L=await loadAll()}catch(e){return say('โหลดรายงานไม่ได้ '+((e&&(e.code||e.message))||e)+' ถ้าเป็น permission denied ต้องเพิ่มกฎ devdiag ใน Realtime Database ก่อน')}
  if(!L.length)return say('ยังไม่มีเครื่องไหนส่งรายงาน');const bad=L.filter(r=>(r.p&&r.p.length)||(r.x&&r.x.length));
  menu('รายงานรายเครื่อง '+L.length+' เครื่อง มีปัญหา '+bad.length+' เครื่อง',[{t:'สรุปการเซฟขึ้นเซิร์ฟเวอร์ทุกเครื่อง เครื่องที่มีปัญหาขึ้นก่อน',svs:1},{t:'สรุปอาการ แต่ละอาการเกิดกับกี่เครื่อง เครื่องไหนบ้าง',sum:1}].concat(L.map(r=>{const e=r.e||{};return{t:(r.n||'?')+' เครื่อง '+shortId(r.d)+' '+e.os+(e.mob?' มือถือ ':' ')+e.br+' ปัญหา '+((r.p||[]).length)+' ข้อผิดพลาด '+((r.x||[]).length)+' ส่งเมื่อ '+ago(r.t),r}})),{ent:x=>{
   if(x.svs){const mv=r=>!!(r.s&&r.s.lock&&L.some(q=>q!==r&&q.uid===r.uid&&q.d!==r.d&&q.s&&!q.s.lock&&(+q.t||0)>=(+r.t||0)-60000)),bd=r=>mv(r)?0:svBad(r);/* รอบ 292: ล็อกเพราะผู้เล่นคนเดิมย้ายไปเล่นอีกเครื่อง ไม่ใช่ปัญหา */const R3=L.filter(r=>r.s&&r.s.ok!==undefined&&Date.now()-(+r.t||0)<86400000).sort((a,b)=>bd(b)-bd(a));const nb=R3.filter(r=>bd(r)>0).length;if(!R3.length)return say('ยังไม่มีเครื่องรุ่นใหม่ส่งรายงานการเซฟในวันนี้ รอผู้เล่นเข้าเกมรุ่นใหม่ก่อน');
    return menu('การเซฟ '+R3.length+' เครื่องที่ส่งรายงานใน 24 ชั่วโมง มีปัญหา '+nb+' เครื่อง',R3.map(r=>{const e=r.e||{};return{t:(bd(r)>0?'มีปัญหา ':mv(r)?'ย้ายไปเล่นเครื่องอื่นแล้ว ':'ปกติ ')+(r.n||'?')+' เครื่อง '+shortId(r.d)+' '+e.os+(e.mob?' มือถือ ':' ')+e.br+' '+svLine(r.s||{})+' ส่งรายงาน '+ago(r.t),r}}),{ent:z=>menu('เครื่อง '+shortId(z.r.d),lines(z.r).map(t=>({t})),{ent:w=>say(w.t)})})}
   if(x.sum){const M={};L.forEach(r=>{const k=new Set();(r.p||[]).forEach(p=>k.add('ตรวจ: '+norm(p)));(r.x||[]).forEach(a=>k.add('ผิดพลาด: '+norm(a.m)));k.forEach(q=>{(M[q]=M[q]||[]).push(r)})});
    const K=Object.keys(M).sort((a,b)=>M[b].length-M[a].length);if(!K.length)return say('ทุกเครื่องปกติ ไม่มีอาการซ้ำ');
    return menu('สรุปอาการ '+K.length+' อาการ จาก '+L.length+' เครื่อง',K.map(q=>{const R2=M[q],os={};R2.forEach(r=>{const e=r.e||{},k=e.os+' '+e.br;os[k]=(os[k]||0)+1});return{t:q+' เกิด '+R2.length+' จาก '+L.length+' เครื่อง: '+Object.keys(os).map(k=>k+' '+os[k]).join(', '),R2,q}}),{ent:y=>menu(y.q,y.R2.map(r=>({t:(r.n||'?')+' เครื่อง '+shortId(r.d)+' '+(r.e||{}).os+' '+(r.e||{}).br+' '+ago(r.t),r})),{ent:z=>menu('เครื่อง '+shortId(z.r.d),lines(z.r).map(t=>({t})),{ent:w=>say(w.t)})})})}
   menu((x.r.n||'?')+' เครื่อง '+shortId(x.r.d),lines(x.r).map(t=>({t})),{ent:y=>say(y.t)})}})}
 GMREG.push({t:'ตรวจบั๊กรายเครื่อง ดูรายงานทุกเครื่อง และสรุปว่าอาการไหนเกิดกับเครื่องไหน',a:'dev58',f:()=>{mode='play';mn=null;gmDevices()}});
 GMREG.push({t:'รายงานเครื่องนี้ของผู้พัฒนา',a:'dev58m',f:()=>{myDevMenu()}});
 /* รอบ 292: อ่านเรื่องที่ระบบและเซิร์ฟเวอร์ตรวจพบ ซึ่งไม่ส่งเสียงเตือนแล้ว */
 DVL.menu=()=>{if(!isGM())return say('เฉพาะผู้พัฒนา');const L=DVL.L.slice().reverse();DVL.rd=Date.now();dvlSave();if(!L.length)return say('ไม่มีเรื่องที่ตรวจพบ');
  menu('เรื่องที่ตรวจพบ '+L.length+' เรื่อง ใหม่สุดก่อน',L.map(e=>({t:e.m+(e.n>1?' '+e.n+' ครั้ง ':' ')+ago(e.t)})).concat([{t:'ล้างรายการ',clr:1}]),{ent:x=>{if(!x.clr)return say(x.t);DVL.L=[];dvlSave();mode='play';mn=null;say('ล้างแล้ว')}})};
 DVL.reg=()=>{if(GMREG.some(e=>e&&e.a==='dvl292'))return 0;GMREG.push({t:()=>{const n=DVL.L.filter(e=>e.t>DVL.rd).length;return 'เรื่องที่ตรวจพบเอง ไม่ส่งเสียงเตือน'+(n?' ใหม่ '+n+' เรื่อง':'')},a:'dvl292',f:()=>{mode='play';mn=null;DVL.menu()}});return 1};DVL.reg();
 CHK.push(()=>{const o=[];try{if(!devId()||devId()==='nostore')o.push('รหัสเครื่อง: เครื่องนี้เก็บข้อมูลไม่ได้');if(DG.fail>20&&!DG.perm)o.push('รายงานรายเครื่อง: ส่งไม่สำเร็จ '+DG.fail+' ครั้ง');/* รอบ 291: รายงานอ่านผลจากตัวตรวจเบื้องหลัง ถ้าอ่านไม่ได้หรือเบื้องหลังไม่เดิน รายงานจะว่างโดยไม่มีใครรู้ */if(!window.__BG||typeof window.__BG.live!=='function')o.push('รายงานรายเครื่อง: อ่านผลตัวตรวจเบื้องหลังไม่ได้');if(DG.errs.length>15)o.push('รายงานรายเครื่อง: รายการข้อผิดพลาดยาวเกิน')}catch(e){}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_SYS],h:'ตรวจปัญหารายเครื่อง',t:'แต่ละเครื่องมีรหัสเครื่อง เกมตรวจปัญหาของเครื่องนั้นและส่งรายงานเองเพื่อแก้บั๊กที่เป็นเฉพาะบางเครื่อง',x:[
  'บางบั๊กเป็นแค่บางเครื่อง เกมจึงตรวจแยกทีละเครื่อง เก็บว่าเป็นมือถือหรือคอม เบราว์เซอร์อะไร เสียงทำงานไหม เซฟสำเร็จไหม และข้อผิดพลาดที่เกิดจริง แล้วส่งรายงานเองทุก 5 นาทีเมื่อมีอะไรเปลี่ยน',
  'ดูรายงานเครื่องตัวเองได้ ใช้ป้ายหยกประจำตัวผู้ฝึกตนในกระเป๋าหรือกด G แล้วเลือก รายงานเครื่องนี้ บอกรหัสเครื่อง 6 ตัวท้ายเวลาแจ้งปัญหาในแชทโลก จะได้แก้ตรงเครื่อง',
  'รายงานไม่เก็บรหัสผ่านและอีเมล']})}catch(e){}
})()}catch(e){console.error('R58',e);try{bugLog('รอบที่ 58','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001920]

//#region [game 001930] รอบที่ 59 (12 พ.ย. 2569): ตัวตรวจค่าที่ต้องถูกเสมอ (invariant) และตัวแก้อัตโนมัติ เพ…

try{(()=>{/* ===== รอบที่ 59 (12 พ.ย. 2569): ตัวตรวจค่าที่ต้องถูกเสมอ (invariant) และตัวแก้อัตโนมัติ เพิ่มจากตัวเฝ้าเดิม (PATCH 9 และ R5FXH) =====
   บั๊กเงียบคือค่าผิดแต่เกมไม่พัง ตัวนี้ตรวจกฎที่ค่าต้องเป็นเสมอ ถ้าแก้คืนได้อย่างปลอดภัยจะแก้ให้เลย ถ้าแก้เองไม่ได้ (สูตรผิด) จะจดลงบันทึกบั๊กและรายงานรายเครื่อง
   แก้เอง: ของซ้ำกันในกระเป๋าและหีบ (รวมกอง) อาวุธ/เกราะผิดชนิด เวลารอค้างในอนาคตไกลเกินจริง บัฟเกินเวลาสูงสุด ความคืบหน้าภารกิจเกินเป้า ขั้นพลังลดลงเอง
            สถานะดินแดนลับค้าง เลือดสัตว์อสูรในคอกเกินเลือดสูงสุด เซฟที่เขียนแล้วอ่านกลับไม่ตรง (เขียนซ้ำ)
   จดอย่างเดียว: ค่าพลังต่ำกว่าค่าพื้นฐานของขั้น หลอมหรือจารึกเพิ่มชั้นแล้วค่าไม่ขึ้น ความเสียหายสู้ผู้เล่นผิดสัดส่วนพลังรบ ทรัพย์สินลดฮวบโดยไม่ได้ซื้อขาย */
 const IV={fix:0,warn:0,last:'',runs:0,err:0,by:{}};window.__INV59=IV;
 const fin=v=>typeof v==='number'&&Number.isFinite(v);
 const note=(k,m,fixed)=>{IV.by[k]=(IV.by[k]||0)+1;if(fixed)IV.fix++;else IV.warn++;IV.last=m;try{bugLog(fixed?'ตัวแก้อัตโนมัติ':'ตัวตรวจค่า',m+(fixed?' แก้ให้แล้ว':''))}catch(e){}};
 const WARN={};const warnOnce=(k,m)=>{const n=Date.now();if(WARN[k]&&n-WARN[k]<600000)return;WARN[k]=n;note(k,m,false)};
 let maxStep=S.step|0;(window.__SVLOW296=window.__SVLOW296||[]).push(v=>{maxStep=v});/* เซิร์ฟเวอร์สั่งลดขั้น (money-ledger.js svLow) */const wealth=()=>{try{let w=0;ST9.forEach(x=>{w+=(Number(CUR[x.k][1]())||0)*x.u});return w+(Number(S.coin)||0)}catch(e){return 0}};let wPrev=wealth(),wT=Date.now();
 let lastMenuT=0;
 const merge=L=>{if(!Array.isArray(L))return 0;const seen={};let n=0;for(let i=0;i<L.length;i++){const a=L[i];if(!a||!a.id)continue;if(seen[a.id]){seen[a.id].q+=Math.floor(+a.q||0);L.splice(i,1);i--;n++}else seen[a.id]=a}return n};
 function run(){IV.runs++;const now=Date.now();
  /* 1) ของซ้ำกอง */
  const m1=merge(S.inv);if(m1)note('invdup','ของชนิดเดียวกันแยกเป็นหลายกองในกระเป๋า '+m1+' กอง รวมกองให้',true);
  if(S.hm&&Array.isArray(S.hm.box)){const m2=merge(S.hm.box);if(m2)note('boxdup','ของซ้ำกองในหีบเก็บของ รวมกองให้',true)}
  /* 2) อุปกรณ์ผิดชนิด: ถอดเข้ากระเป๋า */
  if(S.wpn&&I[S.wpn]&&I[S.wpn].u!=='eq'){add(S.wpn,1,'eqfx,'+S.wpn);note('wpnty','ช่องอาวุธมีของที่ไม่ใช่อาวุธ '+S.wpn+' ถอดเข้ากระเป๋า',true);S.wpn=null}
  if(S.arm&&I[S.arm]&&I[S.arm].u!=='arm'){add(S.arm,1,'eqfx,'+S.arm);note('armty','ช่องเกราะมีของที่ไม่ใช่เกราะ '+S.arm+' ถอดเข้ากระเป๋า',true);S.arm=null}
  /* 3) เวลารอและบัฟค้างในอนาคตไกลเกินจริง */
  const fut=(o,max,lbl)=>{if(!o||typeof o!=='object')return;Object.keys(o).forEach(k=>{const v=o[k];if(fin(v)&&v>now+max){o[k]=now;note('fut_'+lbl,lbl+' '+k+' ค้างไกลเกินจริง',true)}})};
  if(S.hm&&S.hm.cd)Object.keys(S.hm.cd).forEach(k=>{const v=S.hm.cd[k];if(!fin(v)||v>now+60000){S.hm.cd[k]=0;note('hmcd','เวลารอห้อง '+k+' ในบ้านผิดปกติ',true)}});
  if(S.hm){if(fin(S.hm.sp)&&S.hm.sp>now+1300000){S.hm.sp=now+1200000;note('hmsp','บัฟตาน้ำวิญญาณเกินเวลาสูงสุด',true)}if(fin(S.hm.wd)&&S.hm.wd>now+1900000){S.hm.wd=now+1800000;note('hmwd','บัฟค่ายกลพิทักษ์เกินเวลาสูงสุด',true)}}
  if(S.food&&typeof S.food==='object')Object.keys(S.food).forEach(k=>{const e=S.food[k];if(e&&fin(e.t)&&e.t>now+3*3600000){e.t=now+3600000;note('food','ผลของกิน '+k+' เกินเวลาสูงสุด',true)}});
  try{if(cd&&typeof cd==='object')Object.keys(cd).forEach(k=>{const v=cd[k];if(fin(v)&&v>now+15*60000){cd[k]=now;note('skcd','เวลารอวิชา '+k+' ค้างเกิน 15 นาที',true)}})}catch(e){}
  try{if(fin(buff)&&buff>now+30*60000){buff=now;note('buff','เกราะปราณค้างเกิน 30 นาที',true)}}catch(e){}
  /* 4) ความคืบหน้าภารกิจ */
  try{const B=window.__BQ54&&window.__BQ54.BQ;if(B&&S.bq&&Array.isArray(S.bq.L))S.bq.L.forEach(q=>{if(!q)return;if(!fin(q.p)||q.p<0){q.p=0;note('bqp','ความคืบหน้าภารกิจค่าหัวผิดรูป',true)}else if(fin(q.n)&&q.p>q.n){q.p=q.n;note('bqn','ความคืบหน้าภารกิจค่าหัวเกินเป้า',true)}})}catch(e){}
  if(Array.isArray(S.rum))S.rum.forEach(r=>{if(r&&fin(r.g)&&fin(r.p)&&r.p>r.g){r.p=r.g;note('rum','ความคืบหน้าข่าวลือเกินเป้า',true)}});
  if(S.q&&typeof S.q==='object'){if(!Number.isInteger(S.q.k)||S.q.k<0){S.q.k=Math.max(0,Math.floor(+S.q.k||0));note('qk','ภารกิจผู้ใหญ่บ้านผิดรูป',true)}}
  /* 5) ขั้นพลังลดลงเอง (ไม่มีอะไรในเกมลดขั้น ยกเว้นผู้พัฒนาตั้งเอง) */
  const st=S.step|0;let gm=false;try{gm=isGM()}catch(e){}
  try{if(!gm&&typeof PCAP==='number'&&maxStep>PCAP)maxStep=PCAP}catch(e){}/* เพดานขั้นของผู้เล่นทั่วไปลดขั้นได้ตามกติกา */
  if(st>maxStep)maxStep=st;else if(st<maxStep){if(gm)maxStep=st;else if(maxStep<R.length&&!window.__SAVE_LOCK&&!window.__DUP){xpg('back',()=>{S.step=maxStep});note('step','ขั้นพลังลดลงเองจาก '+maxStep+' เป็น '+st,true)}}
  /* 6) ดินแดนลับค้าง */
  try{const M=window.__MJ54;const z=zoneAt(S.x,S.y),inMj=z&&/^(mj[1-5]|bd_mr[1-5]_\d+)$/.test(z.id);if(S.mj&&!inMj&&M&&!M.open()){delete S.mj;note('mjst','สถานะดินแดนลับค้างหลังดินแดนปิด',true)}}catch(e){}
  /* 7) สัตว์อสูรในคอก */
  try{const P=PETAPI9;if(P&&Array.isArray(S.pen))S.pen.forEach(p=>{if(!p||!P.ok(p.k))return;const mx=P.mhp(p);if(!fin(p.hp)||p.hp>mx+1||p.hp<0){p.hp=Math.max(0,Math.min(mx,fin(p.hp)?p.hp:mx));note('penhp','เลือดอสูรในคอกผิดปกติ',true)}})}catch(e){}
  /* 8) ค่าพลังต้องไม่ต่ำกว่าค่าพื้นฐานของขั้น (จดอย่างเดียว) */
  try{const r=R[S.step];if(r){const a=atk(),h=mhp0(),q=mqi(),d=defn();if(!(fin(a)&&a>=r[0]*.999))warnOnce('atkbase','พลังโจมตี '+a+' ต่ำกว่าค่าพื้นฐานของขั้น '+r[0]);if(!(fin(h)&&h>=r[1]*.999))warnOnce('hpbase','เลือดสูงสุด '+h+' ต่ำกว่าค่าพื้นฐานของขั้น '+r[1]);if(!(fin(q)&&q>=r[2]*.999))warnOnce('qibase','ลมปราณสูงสุด '+q+' ต่ำกว่าค่าพื้นฐานของขั้น '+r[2]);if(!(fin(d)&&d>=5))warnOnce('defbase','ป้องกัน '+d+' ต่ำกว่า 5')}}catch(e){IV.err++}
  /* 9) หลอมเพิ่มชั้นแล้วค่าต้องขึ้น (ตรวจอุปกรณ์ที่สวมอยู่ทีละชิ้น จดอย่างเดียว) */
  try{const ids=[S.wpn,S.arm].concat(ACSK.map(k=>accOf(k))).filter(id=>id&&I[id]);ids.forEach(id=>{['atk','def'].forEach(k=>{if(!I[id][k])return;const L=enh(id),c=ecap(id);const v0=eStat(id,k,L),v1=L<c?eStat(id,k,L+1):v0;if(!fin(v0)||v0<(+I[id][k]||0))warnOnce('es_'+id+k,'ค่า '+k+' ของ '+id+' ต่ำกว่าค่าเดิมของชิ้น');if(L<c&&!(v1>v0))warnOnce('eu_'+id+k,'หลอม '+id+' เพิ่มชั้นแล้วค่า '+k+' ไม่ขึ้น')})})}catch(e){IV.err++}
  /* 10) ทรัพย์สินลดฮวบโดยไม่ได้อยู่ในเมนูซื้อขาย (จดอย่างเดียว) */
  try{if(mode==='menu'||mode==='input'||mode==='confirm')lastMenuT=now;const w=wealth();if(wPrev>1000&&w<wPrev*.5&&now-lastMenuT>8000)warnOnce('wealth','ทรัพย์สินลดจาก '+Math.round(wPrev)+' เหลือ '+Math.round(w)+' โดยไม่ได้อยู่ในเมนูซื้อขาย');wPrev=w;wT=now}catch(e){}
 }
 setInterval(()=>{try{if(window.__DUP)return;run()}catch(e){IV.err++;try{bugLog('ตัวแก้อัตโนมัติ','ผิดพลาด '+e.message)}catch(x){}}},3000);
 /* 11) เซฟต้องอ่านกลับได้ตรง: หลังเซฟตรวจค่าหลัก ถ้าไม่ตรงเขียนซ้ำ 1 ครั้ง */
 {const os=save;save=function(){const r=os.apply(this,arguments);try{if(window.__DUP||window.__SAVE_LOCK)return r;const K=window.__KEY||'ipo1';const o=JSON.parse(localStorage.getItem(K)||'null');
    const B=window.__BOOTP,x=B?B.x:S.x,y=B?B.y:S.y;const bad=!o||o.step!==S.step||Math.floor(+o.exp||0)!==Math.floor(+S.exp||0)||(o.gold||0)!==(S.gold||0)||o.x!==x||o.y!==y||JSON.stringify(o.enh||{})!==JSON.stringify(S.enh||{})||(Array.isArray(o.inv)?o.inv.length:-1)!==(Array.isArray(S.inv)?S.inv.length:-2);
    if(bad){IV.sv=(IV.sv|0)+1;os.apply(this,arguments);const o2=JSON.parse(localStorage.getItem(K)||'null');if(!o2||o2.step!==S.step)note('save','เซฟเขียนแล้วอ่านกลับไม่ตรง แม้เขียนซ้ำ',false);else note('save1','เซฟเขียนแล้วอ่านกลับไม่ตรง',true)}}catch(e){IV.err++}return r}}
 /* 12) ความเสียหายสู้ผู้เล่นผิดสัดส่วนพลังรบ (เรียกจากตัวรับความเสียหาย) */
 window.__PVPCHK=(dm,att,h)=>{try{const ap=+(att&&att.pw)||0,mp=window.__MYPW?window.__MYPW():0;if(ap>0&&mp>0&&ap<mp*.5&&dm>mhp()*.2)warnOnce('pvpdm','ผู้ตีพลังรบต่ำกว่าครึ่ง ('+Math.round(ap)+' ต่อ '+Math.round(mp)+') แต่ตีแรง '+dm+' จากเลือด '+mhp())}catch(e){}};
 CHK.push(()=>{const o=[];if(IV.err>20)o.push('ตัวแก้อัตโนมัติ: ผิดพลาด '+IV.err+' ครั้ง');if(IV.runs<1&&performance.now()>60000)o.push('ตัวแก้อัตโนมัติ: ไม่ทำงาน');
  Object.keys(WARN).forEach(k=>{if(Date.now()-WARN[k]<600000)o.push('ตัวตรวจค่า: '+k)});return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_FIX],h:'กันสัตว์อสูรหายหลังรีเซ็ตเกม และสำรองตัวละครถี่ขึ้น',t:'สัตว์อสูรที่หายไปโดยไม่ได้ปล่อยเอง เกมคืนให้ทันที สำรองตัวละครทุก 10 นาที ย้อนได้ถึง 2 สัปดาห์',x:['เกมจำสัตว์อสูรทุกตัวทั้งในแหวนและในคอก ตัวไหนหายไปโดยเจ้าไม่ได้ปล่อยคืนป่า เกมคืนให้เองและบอกเจ้า แหวนเต็มเข้าคอกที่บ้าน','สำรองตัวละครขึ้นเซิร์ฟเวอร์ทุก 10 นาที ทุกชั่วโมงย้อนหลัง 1 วัน ทุกวันย้อนหลัง 2 สัปดาห์ ตอนเข้าเกม และก่อนรีเซ็ตเกมทุกครั้ง','ของหาย สัตว์อสูรหาย แจ้งทีมงานพร้อมชื่อตัวละคร กู้คืนได้']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_SYS],h:'หมวดข้อความใหม่ 10 หมวด',t:'กดจุดและจุลภาคเปลี่ยนหมวด แต่ละหมวดเก็บเรื่องของตัวเอง',x:['หมวดเรียงตามนี้ ทั้งหมด โลก แผนที่ ส่วนตัว ระบบ ออนไลน์ ออฟไลน์ การต่อสู้ ฝึกตน รางวัลรายวัน ทั่วไป','ระบบ เก็บเฉพาะประกาศ ของขวัญ กิจกรรม การกู้คืนตัวละคร ข้อความประจำวัน และของใหม่ในเกม','ออนไลน์ ออฟไลน์ เก็บเฉพาะคนเข้าออกเกม การต่อสู้ เก็บการสังหารอสูรและการฆ่ากัน ฝึกตน เก็บการทะลวงขั้นและเรียนวิชา รางวัลรายวัน เก็บเช็กอิน วงล้อ และภารกิจ ทั่วไป เก็บเรื่องอื่น เช่น ซื้อขาย ของที่ได้','เอาหมวดสำนักและปาร์ตี้ออกแล้ว ข้อความเก่าย้ายเข้าหมวดใหม่ให้เอง']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_FIX],h:'สำรองตัวละครบนเซิร์ฟเวอร์ ของหายกู้คืนได้',t:'เกมสำรองตัวละครของเจ้าขึ้นเซิร์ฟเวอร์เอง ถ้าเงิน หินวิญญาณ ระดับหลอม จารึก หรือวิชาหาย กู้คืนได้',x:['สำรองทุกชั่วโมงย้อนหลัง 6 ชั่วโมง และวันละครั้งย้อนหลัง 7 วัน เก็บตอนที่เงินและของมากที่สุดไว้ด้วย','เปลี่ยนเครื่องเล่นแล้วเซฟเครื่องเก่าที่ค่าสูงกว่าไม่ถูกทิ้ง ส่งขึ้นเซิร์ฟเวอร์เก็บไว้ให้กู้คืนได้','ถ้าของหาย แจ้งทีมงานพร้อมชื่อตัวละคร เมื่อกู้คืนแล้วเกมบอกเจ้าเอง ถ้าออฟไลน์อยู่ ได้รับตอนเข้าเกมครั้งถัดไป']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_FIX],h:'แก้เสียงแตกและกระตุกบนคอมทุกเครื่อง',t:'เกมขอบัฟเฟอร์เสียงใหญ่ขึ้นทุกเครื่อง เสียงไม่แตกไม่สะดุดเวลาเครื่องทำงานอื่นพร้อมกัน',x:['คอมปกติใช้บัฟเฟอร์ 0.05 วินาที โทรศัพท์และคอมสเปกต่ำ 0.1 วินาที','ถ้ายังแตกหรือกระตุก กด Shift L เลือก บัฟเฟอร์เสียง แล้วเลือกใหญ่ขึ้น จากนั้นรีเฟรชหน้าเกมหนึ่งครั้ง','เครื่องที่เคยเปิดโหมดลื่น ครั้งหน้าเริ่มด้วยบัฟเฟอร์ใหญ่เลย และเบราว์เซอร์ที่บอกได้ว่าเสียงสะดุด เกมขยายบัฟเฟอร์ให้เอง']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_FIX],h:'แก้บั๊กค่าของลดลงเมื่อเปลี่ยนเครื่อง โหมดลื่น กิจกรรมพิเศษ และเรียกทั้งหมด',t:'เปลี่ยนเครื่องแล้วค่าหลอมไม่ลด เสียงไม่กระตุกในเครื่องสเปกต่ำ',x:['แก้บั๊กเปลี่ยนไปเล่นคอมหรือโทรศัพท์เครื่องอื่นแล้ว ระดับหลอม หลอมกาย หลอมจิต จารึกอักขระ และของต่างๆ ลดลง สาเหตุคือเกมเลือกเซฟด้วยนาฬิกาของเครื่อง เครื่องที่นาฬิกาเพี้ยนหรือมีเซฟเก่าจึงเอาเซฟเก่ามาใช้','ตอนนี้ทุกครั้งที่เซฟมีเลขลำดับ เกมเลือกเซฟที่ใหม่ที่สุดจริงเสมอ เครื่องที่มีเซฟเก่าส่งเซฟทับเซฟใหม่ไม่ได้','ถ้าเซิร์ฟเวอร์ตอบช้าจนต้องใช้เซฟในเครื่อง เกมเตือนทันทีว่าอาจไม่ใช่เซฟล่าสุด ให้รีเฟรชแล้วเข้าใหม่','โหมดลื่น สำหรับคอมสเปกต่ำและโทรศัพท์ เสียงไม่กระตุก ไม่แตก ไม่สะดุด ตัวเล่นเสียงใช้บัฟเฟอร์ใหญ่ขึ้น ตัดเสียงก้องห้อง จำกัดเสียงที่ดังพร้อมกัน','โหมดลื่นเปิดเองในโทรศัพท์และคอมสเปกต่ำ และเปิดเองถ้าเครื่องทำงานไม่ทันระหว่างเล่น กด Shift L ตั้งเป็น อัตโนมัติ เปิดตลอด หรือปิดตลอด','ดินแดนลับและสงครามสำนักมีกิจกรรมพิเศษเปิดเพิ่มตามประกาศ เวลาเดิมยังเปิดตามปกติ มีประกาศเตือนก่อนเปิด 10 นาที 5 นาที และ 1 นาที','Shift U เลือก เรียกทั้งหมด ผู้อาวุโสและศิษย์ทุกคนมาข้างกายทันที ไม่ว่าอยู่ในสำนักหรือที่ไหน คนที่บาดเจ็บสาหัสต้องรอฟื้นก่อน','เสียงคุย (;) ไม่เตือนบ่อยแล้ว บอกเฉพาะตอนเพิ่งกด และถ้าสะดุดชั่วคราวเกมเชื่อมต่อใหม่ให้เองเงียบๆ']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_FIX],h:'แก้บั๊กเรือเหาะ ลงจากเรือแล้วถูกส่งกลับหมู่บ้าน',t:'ลงจากเรือหรือเก็บเรือที่ไหนก็ลงพื้นใกล้เรือ',x:['ขับเรือไปอยู่เหนืออาคาร น้ำ หรือขอบแผนที่ แล้วลงจากเรือ ตอนนี้ลงที่พื้นที่ยืนได้ใกล้ประตูเรือที่สุด ไม่ถูกส่งกลับหมู่บ้าน','เก็บเรือเข้ากระเป๋าตอนอยู่ในห้องในเรือ ตอนนี้พาลงมายืนข้างเรือก่อน','เรือหายหรือเก็บไปแล้วแต่ยังอยู่บนเรือ พาลงที่พื้นตรงที่เรือเคยอยู่','แขกบนเรือลงจากเรือก็ลงที่พื้นที่ยืนได้ใกล้เรือ','เดินทางไกลถึงปลายทางแล้วไม่มีที่จอด ลงที่พื้นที่ยืนได้ใกล้ปลายทาง']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_SYS],h:'วิชากลุ่มโดนทั้งหมดในวง คนละเต็มแรง',t:'อสูร ผู้เล่นศัตรู ผู้ติดตามและสัตว์อสูรของศัตรู โดนหมด',x:['ใช้วิชากลุ่มใส่อสูร ผู้เล่นศัตรูที่ยืนอยู่ในวงก็โดนด้วย','ใช้วิชากลุ่มใส่ผู้เล่น อสูร ผู้ติดตาม และสัตว์อสูรของศัตรูในวงก็โดนด้วย','ทุกเป้าในวงโดนเต็มแรง ใครเลือดหรือป้องกันไม่พอก็ตาย ตั้งทีมต้องระวังคนที่อ่อนแอ','วิชากลุ่มของผู้ติดตามโดนทุกเป้าในวง ไม่จำกัด 4 ตัวแล้ว','พวกเดียวกันตามโหมดสู้ (Shift F3) ไม่โดน ผู้ติดตามและสัตว์อสูรของตัวเองไม่โดน']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_SYS],h:'โหมดสันติภาพ แทนปุ่มเปิดปิดโหมดสู้',t:'Shift F3 เลือก สันติภาพ ทั้งหมด ทีม หรือสำนัก',x:['กด Shift F3 มี 4 โหมด สันติภาพ / ทั้งหมด ไม่ตีทีม / ทีม / สำนัก','โหมดสันติภาพ: ตีใครไม่ได้ และใครก็ตีเจ้าไม่ได้ รวมผู้ติดตามและสัตว์อสูรของเจ้าด้วย','ในดินแดนลับและสงครามสำนักใช้โหมดสันติภาพไม่ได้ ข้างในสู้ได้เสมอ ใช้แบบสู้ที่เลือกไว้ล่าสุด','ปุ่มเปิดปิดโหมดสู้เดิมเปลี่ยนเป็นโหมดสันติภาพแล้ว']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_SYS],h:'ข้อความฆ่ากันบอกชัดว่าใครฆ่าใคร',t:'ฆ่าผู้เล่นบอกว่าเจ้าฆ่าใคร ถูกฆ่าบอกว่าถูกใครฆ่า',x:['ฆ่าผู้เล่นได้ เกมบอกว่า เจ้าฆ่า ชื่อคนนั้น แล้ว พร้อมจำนวนคนที่ฆ่าสะสม','คนที่ถูกฆ่าได้ยินว่า เจ้าถูก ชื่อคนฆ่า ฆ่า','ถ้าศิษย์ ผู้อาวุโส หรือสัตว์อสูรของใครเป็นคนลงมือ นับว่าเจ้าของเป็นคนฆ่า เช่น เจ้าถูก ก ฆ่า โดยศิษย์ในสำนัก ข ของเขา','ฆ่าผู้ติดตามหรือสัตว์อสูรของศัตรูได้ ก็บอกว่าเจ้าฆ่าตัวไหนของใคร','ในสนามประลองเป็นการประลอง ไม่มีใครตาย ยังบอกว่าชนะหรือแพ้เหมือนเดิม']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_SYS],h:'ปุ่ม A แบ่งหมวด กด Shift S เปลี่ยนหมวด',t:'เลือกหมวดแล้วกด A บอกเฉพาะหมวดนั้น',x:['กด Shift S เปลี่ยนหมวดของปุ่ม A ทีละหมวด เกมบอกชื่อหมวด','หมวดที่มี: ผู้คนและร้านค้า / สัตว์อสูรของผู้เล่นอื่น บอกระดับ ค่าพลัง เลือด และตำแหน่ง / สัตว์อสูรของเจ้า','ผู้เล่นและผู้ติดตามดูด้วย P เหมือนเดิม','F เช็คเลือดอสูร Tab และ Shift Tab เลือกอสูรทีละตัว เหมือนเดิม','บนโทรศัพท์มีปุ่ม หมวด A']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-13',c:[C_SYS],h:'สงครามสำนัก แต้มสงครามสำนัก และโหมดสู้ผู้เล่น 3 แบบ',t:'สงครามสำนักเปิดทุกวัน 12 นาฬิกา ล่าแต้มไปอัปตัวเอง ผู้อาวุโส และศิษย์',x:['สงครามสำนักเปิดทุกวันเวลา 12 นาฬิกา นาน 1 ชั่วโมง เตือนล่วงหน้า 10 5 และ 1 นาที ตอนเปิดมีเสียงกลองศึกดังสนั่น','ประตูอยู่ทิศตะวันออกของหมู่บ้านลำธารใส ตอนเปิดกด Shift P เลือกประตูสงครามสำนักแล้วเดินตามเสียง ปิดแล้วสัญญาณหาย','มี 4 ชั้น เข้าได้ทุกชั้น อสูรแต่ละชั้นต่างกัน ฆ่าอสูรได้แต้มตัวละ 10 20 50 100 ตามชั้น ฆ่าผู้เล่นไม่ได้แต้ม','ข้างในฆ่ากันได้ไม่มีกฎ ปิดโหมดสู้ไม่ได้ ตายแล้วฟื้นที่หมู่บ้าน เข้าใหม่ได้จนกว่าจะปิด หมดเวลาถูกผลักออกมาเอง','ตั้งทีมแล้วคนในทีมที่อยู่ชั้นเดียวกันได้แต้มเต็มทุกคน หัวหน้าเข้าชั้นไหนลูกทีมที่ยอมให้หัวหน้าพาไปถูกพาตามมา หัวหน้าเรียกลูกทีมที่ตายกลับมาได้ด้วยเมนูทีม','แต้มอัปได้ในสำนักส่วนตัว กด Shift U เลือก อัปพลังด้วยแต้มสงครามสำนัก ตัวเจ้า ผู้อาวุโสทั้งหมด ศิษย์ทั้งหมด ส่วนละ พละกำลัง เลือด ป้องกัน ค่าละ 100 ขั้น ขั้นละ 2% ขั้นแรก 50 แต้ม ขั้นต่อไปแพงขึ้น 10% กดครั้งละหนึ่งค่าหนึ่งขั้น','ดูพลังรบของเจ้า ผู้อาวุโส และศิษย์ทุกคนได้ในเมนูอัปพลัง','โหมดสู้ผู้เล่น 3 แบบ กด Shift F3: ทั้งหมด ไม่ตีทีม / ทีม ตีเฉพาะคนที่ทำร้ายเจ้าหรือทีมก่อน / สำนัก ทุกคนเป็นศัตรูรวมคนในทีม ใช้ทั้งนอกเมือง ดินแดนลับ และสงครามสำนัก','ผู้อาวุโส ศิษย์ และสัตว์อสูรของศัตรูถูกตีได้แล้ว ของเจ้าก็ถูกเขาตีได้','ผู้อาวุโสหรือศิษย์ของเจ้าตาย เกมบอกทันทีว่าใครตาย รอ 5 นาทีจึงฟื้น ฟื้นแล้วกด Shift U เลือกผู้ติดตาม เรียกมาข้างกายได้เลย ไม่ต้องกลับสำนัก','ปุ่ม A แบ่งหมวด กด Shift S เปลี่ยนหมวด ผู้เล่นและผู้ติดตามดูด้วย P','Shift P ติดตามผู้ติดตามของผู้เล่นอื่นได้ และติดตามประตูดินแดนลับกับประตูสงครามสำนักได้ตอนเปิด','คู่มือละเอียด (U) มีเรื่องสงครามสำนัก แต้ม การอัปพลัง และโหมดสู้ผู้เล่น']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_FIX],h:'ซื้อบ้านได้แล้ว และเมนูบอกชื่อครบทุกรายการ',t:'แก้เมนูซื้อบ้าน จ่ายรวมหินหลายระดับ เมนูที่เคยเป็นตัวเลข',x:['เมนูซื้อบ้านและถ้ำพำนักเปิดไม่ขึ้น แก้แล้ว ซื้อได้ทั้ง 5 แบบ','ถ้าหินระดับเดียวไม่พอ แต่รวมหลายระดับพอ จะมีบรรทัด จ่ายรวมหินหลายระดับ ใช้หินระดับต่ำก่อน ทอนคืนเป็นหินระดับล่าง ใช้ได้กับทุกร้าน','ประตูดินแดนลับ เดิมรายการเป็นเลข 1 ถึง 5 ตอนนี้บอกชื่อดินแดนครบ','หอเครื่องประดับหมื่นสมบัติ และเมนูซื้อวัตถุดิบหลอมของช่างหลอม เดิมรายการเป็นเลข 0 ถึง 4 ตอนนี้บอกระดับครบ','ครูวิชาขั้นเทพแปลงกาย หัวเมนูบอกชื่อขั้นถูกต้องแล้ว','ทุกเมนู ถ้ามีรายการว่างหรือเป็นตัวเลขล้วน เกมจะซ่อมชื่อให้อ่านได้เองทันที']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_FIX],h:'เสียงคุยลองเชื่อมต่อใหม่ได้เอง',t:'พูดไม่ได้ กด ; อีกครั้ง ไม่ต้องรีเฟรช',x:['เดิมถ้าเสียงคุยเชื่อมต่อไม่สำเร็จครั้งเดียว จะใช้ไม่ได้ไปจนกว่าจะรีเฟรชหน้าเกม ตอนนี้กด ; อีกครั้ง เกมลองเชื่อมใหม่ทันที','ระหว่างเล่น เกมลองเชื่อมเสียงคุยใหม่เองเป็นระยะ พอเชื่อมได้ก็ได้ยินคนใกล้ตัวเลย']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_SYS],h:'เมนูผู้ติดตามสั้นลง ตัดรายการซ้ำ',t:'เมนูสั่งงานและเมนูสำนักไม่มีรายการติดตามเจ้าสำนักซ้ำกันแล้ว',x:['รายชื่อในเมนูสั่งงานผู้ติดตาม บอกงานเฉพาะคนที่กำลังทำงานอื่นอยู่ คนที่ตามเจ้าอยู่แล้วไม่ต้องบอกซ้ำ','ในเมนูสั่งงาน ปุ่มเลิกงาน กลับมาข้างกายเจ้า ขึ้นเฉพาะตอนที่ผู้ติดตามมีงานค้างอยู่','คุยกับผู้ติดตาม (Enter) เหลือ สั่งงานคนนั้น เลือกทักษะ และส่งกลับสำนัก ส่วนท่าทีและสั่งงานทุกคนอยู่ในเมนูสำนัก Shift U','เมนูสำนัก Shift U ย้ายสั่งงานผู้ติดตามไปไว้ก่อนปุ่มปิด']})}catch(e){}
try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_FIX],h:'ตัวแก้ข้อมูลผิดปกติอัตโนมัติ',t:'เกมตรวจค่าที่ต้องถูกเสมอทุก 3 วินาที เจอค่าผิดแก้คืนให้เอง',x:['ของชนิดเดียวกันแยกกองรวมให้เอง ช่องอาวุธเกราะที่ใส่ของผิดชนิดถอดให้ เวลารอที่ค้างนานเกินจริงล้างให้ ความคืบหน้าภารกิจเกินเป้าปรับให้ ขั้นพลังลดลงเองคืนให้','เซฟทุกครั้งตรวจว่าอ่านกลับได้ตรง ถ้าไม่ตรงเขียนใหม่ทันที','ค่าที่แก้เองไม่ได้ เช่น ค่าพลังผิดสูตร จะถูกจดในรายงานเครื่องนี้ เพื่อแก้ให้ตรงจุด']})}catch(e){}
 GMREG.push({t:'สรุปตัวแก้อัตโนมัติ แก้ไปกี่ครั้ง เรื่องอะไร',a:'inv59',f:()=>{mode='play';mn=null;const K=Object.keys(IV.by);say('ตัวแก้อัตโนมัติ ตรวจ '+IV.runs+' รอบ แก้ให้ '+IV.fix+' ครั้ง จดเตือน '+IV.warn+' ครั้ง'+(K.length?' เรื่อง '+K.map(k=>k+' '+IV.by[k]).join(' '):' ไม่มีอะไรผิดปกติ')+(IV.last?' ล่าสุด '+IV.last:''),1)}});
})()}catch(e){console.error('R59',e);try{bugLog('รอบที่ 59','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001930]

//#region [game 002110] รอบ 142 (21 พ.ย. 2569): เพศตัวละคร ชาย / หญิง (ผู้พัฒนาสั่ง) S.sex = 'm' ชาย / 'f' ห…

/* ===== รอบ 142 (21 พ.ย. 2569): เพศตัวละคร ชาย / หญิง (ผู้พัฒนาสั่ง)
   S.sex = 'm' ชาย / 'f' หญิง  S.sexLk = 1 เลือกแล้ว เปลี่ยนอีกไม่ได้
   บัญชีใหม่: เลือกที่หน้าสร้างบัญชี (window.__NEWSEX) ล็อกทันที
   ตัวละครเดิม: ยังไม่เลือก = ชาย (เสียงเดิม) เกมประกาศและเปิดเมนูให้เลือกตอนเข้าเกม (ครั้งเดียวต่อการเข้าเกม รอให้เสียงอ่านเงียบก่อน)
     หรือกด G ป้ายหยกประจำตัวผู้ฝึกตน เลือกแล้วรายการเลือกหายไป เหลือบรรทัดบอกเพศ
   เสียง: เพศหญิงร้องเจ็บด้วยไฟล์ r_fhurt_1 ส่งรหัส fhurt ให้คนรอบข้าง / ตายส่งรหัส fdie (ร่างล้ม ยังไม่มีไฟล์ผู้หญิงร้องตอนตาย รอไฟล์จากผู้พัฒนา)
   ไม่เพิ่มช่องใหม่ใน presence (กฎฐานข้อมูลไม่ต้องแก้) ใช้รหัสการกระทำแยกแทน
   กันค่าถอยหลัง: จำเพศที่เลือกไว้ในเครื่อง (ipo_sx142_อีเมล) ถ้าเซฟเก่ามาทับ ใส่คืนให้เอง */
try{(()=>{
 const G={err:0,fix:0,set:0,ask:0,rest:0,last:''};window.__SEX142=G;
 const ok=v=>v==='m'||v==='f';
 const NM=v=>v==='f'?'หญิง':'ชาย';
 const LK=()=>'ipo_sx142_'+String(window.__ACC||window.__EMAIL||'').toLowerCase();
 const lsGet=()=>{try{const v=localStorage.getItem(LK());return ok(v)?v:''}catch(e){return ''}};
 const lsPut=v=>{try{localStorage.setItem(LK(),v)}catch(e){}};
 const er=(w,e)=>{G.err++;G.last=w+' '+((e&&e.message)||e);try{bugLog('เพศตัวละคร',G.last)}catch(x){}};
 /* ซ่อมค่าเสีย / ค่าถอยหลัง คืนจำนวนที่ซ่อม */
 const norm=()=>{let f=0;
  if(S.sex!==undefined&&!ok(S.sex)){delete S.sex;f++}
  if(S.sexLk!==undefined&&S.sexLk!==1){delete S.sexLk;f++}
  if(S.sexLk===1&&!ok(S.sex)){delete S.sexLk;f++}
  if(ok(S.sex)&&S.sexLk!==1){S.sexLk=1;f++}
  const m=lsGet();if(m&&S.sexLk!==1){S.sex=m;S.sexLk=1;G.rest++;f++}/* เซฟเก่าที่ยังไม่ได้เลือกมาทับ ใส่เพศที่เคยเลือกคืน */
  if(S.sexLk===1&&!m)lsPut(S.sex);
  if(f)G.fix+=f;return f};
 const lock=v=>{S.sex=v;S.sexLk=1;lsPut(v);G.set++;try{save()}catch(e){er('เซฟ',e)}};
 /* บัญชีใหม่ที่เลือกเพศตอนสมัคร */
 try{norm();if(window.__NEWACC&&ok(window.__NEWSEX)&&S.sexLk!==1){lock(window.__NEWSEX)}}catch(e){er('เริ่มเกม',e)}
 /* ฟังตัวอย่างเสียงร้อง */
 const demo=(v,d)=>{try{const AU=window.__AUDIO;if(!AU||typeof AU.knPlay!=='function')return false;return !!AU.knPlay(d?(v==='f'?'r_fdie_1':'r_hum_die_1'):(v==='f'?'r_fhurt_301':'r_hum_hurt_301'))}catch(e){return false}};
 const pick=v=>{if(S.sexLk===1){mode='play';mn=null;return say('เลือกเพศตัวละครไปแล้ว เป็นเพศ'+NM(S.sex)+' เปลี่ยนอีกไม่ได้')}
  conf('เลือกเพศ'+NM(v)+' เลือกแล้วเปลี่ยนอีกไม่ได้',()=>{try{if(S.sexLk===1)return say('เลือกเพศตัวละครไปแล้ว เป็นเพศ'+NM(S.sex));lock(v);
   say('ตัวละครของเจ้าเป็นเพศ'+NM(v)+'แล้ว เปลี่ยนอีกไม่ได้');setTimeout(()=>demo(v),600)}catch(e){er('เลือกเพศ',e)}})};
 const sexMenu=()=>{try{if(S.sexLk===1)return say('ตัวละครของเจ้าเป็นเพศ'+NM(S.sex)+' เลือกไปแล้ว เปลี่ยนอีกไม่ได้');G.ask++;
  menu('เลือกเพศตัวละคร เลือกได้ครั้งเดียว',[{t:'ชาย เสียงร้องเป็นเสียงผู้ชาย',v:'m'},{t:'หญิง เสียงร้องเป็นเสียงผู้หญิง',v:'f'},{t:'ฟังเสียงร้องเจ็บผู้ชาย',p:'m'},{t:'ฟังเสียงร้องเจ็บผู้หญิง',p:'f'},{t:'ฟังเสียงร้องตอนตายผู้ชาย',p:'m',d:1},{t:'ฟังเสียงร้องตอนตายผู้หญิง',p:'f',d:1},{t:'ไว้ทีหลัง เลือกได้ที่ป้ายหยกประจำตัวผู้ฝึกตน กด G',x:1}],
   {ent:x=>{if(!x)return;if(x.x){mode='play';mn=null;return say('ยังไม่ได้เลือกเพศ ใช้เสียงผู้ชายไปก่อน กด G เลือกได้')}if(x.p){if(!demo(x.p,x.d))say('เสียงยังโหลดไม่เสร็จ ลองใหม่อีกครั้ง');return}if(ok(x.v))return pick(x.v)}})}catch(e){er('เมนู',e)}};
 G.menu=sexMenu;
 /* ป้ายหยกประจำตัวผู้ฝึกตน (G): ยังไม่เลือก มีรายการเลือกเพศ / เลือกแล้ว เหลือบรรทัดบอกเพศ */
 {const oq=A.quest;if(typeof oq==='function')A.quest=function(){const mm=menu;menu=function(t,items,o){menu=mm;try{if(/^ป้ายหยกประจำตัวผู้ฝึกตน/.test(String(t))&&Array.isArray(items)){const oe=o&&o.ent;
   items=[S.sexLk===1?{t:'เพศตัวละคร: '+NM(S.sex),sx142i:1}:{t:'เลือกเพศตัวละคร ยังไม่ได้เลือก เลือกได้ครั้งเดียว กด Enter',sx142:1}].concat(items);
   o=Object.assign({},o||{},{ent:function(x){if(x&&x.sx142)return sexMenu();if(x&&x.sx142i)return say(x.t);return oe?oe.apply(this,arguments):undefined}})}}catch(e){er('ป้ายหยก',e)}return mm.call(this,t,items,o)};
  try{return oq.apply(this,arguments)}finally{menu=mm}}}
 /* ประกาศให้ตัวละครเดิมเลือกเพศ: ครั้งเดียวต่อการเข้าเกม รอเข้าเกม 12 วินาที ไม่อยู่ในเมนู และเสียงอ่านเงียบ */
 const T0=Date.now();let asked=0;
 const iv=setInterval(()=>{try{if(asked||S.sexLk===1){clearInterval(iv);return}
  if(Date.now()-T0<12000||mode!=='play')return;if(window.speechSynthesis&&speechSynthesis.speaking)return;
  asked=1;clearInterval(iv);say('ประกาศ ตอนนี้เลือกเพศตัวละครได้แล้ว เลือกได้ครั้งเดียว');setTimeout(()=>{try{if(mode==='play'&&S.sexLk!==1)sexMenu()}catch(e){er('ประกาศ',e)}},2500)}catch(e){clearInterval(iv);er('ประกาศ',e)}},2000);
 /* ตัวเฝ้า: ค่าเพศเสียหรือถูกเซฟเก่าทับระหว่างเล่น ซ่อมทันที */
 setInterval(()=>{try{if(norm())try{save()}catch(e){}}catch(e){er('ตัวเฝ้า',e)}},5000);
 /* ตัวตรวจ */
 CHK.push(()=>{const o=[];try{
  if(S.sex!==undefined&&!ok(S.sex))o.push('เพศตัวละคร: ค่าเพศผิด');if(S.sexLk===1&&!ok(S.sex))o.push('เพศตัวละคร: ล็อกแล้วแต่ไม่มีเพศ');
  if(typeof window.__VXF142!=='function')o.push('เพศตัวละคร: ตัวเลือกเสียงตามเพศหาย');
  const AU=window.__AUDIO;if(AU){if(AU.PLA&&(!AU.PLA.fhurt||!AU.PLA.fdie))o.push('เพศตัวละคร: ไม่มีเสียงฝั่งรับ fhurt หรือ fdie');if(AU.ACTREG&&(!AU.ACTREG.includes('fhurt')||!AU.ACTREG.includes('fdie')))o.push('เพศตัวละคร: รหัส fhurt fdie ไม่อยู่ในทะเบียน');
   if(AU.KN&&AU.KN.pack&&(!AU.KN.url.r_fhurt_301||!AU.KN.url.r_fdie_1))o.push('เพศตัวละคร: ไม่มีไฟล์เสียงผู้หญิงร้องเจ็บหรือร้องตอนตาย');if(AU.SEQ&&!AU.SEQ.fdie)o.push('เพศตัวละคร: ไม่มีลำดับเสียงตายเพศหญิง')}
  if(G.err>5)o.push('เพศตัวละคร: ผิดพลาด '+G.err+' '+G.last)}catch(e){o.push('เพศตัวละคร ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(norm()){fx.push('เพศตัวละคร: ซ่อมค่าเพศ');try{save()}catch(e){}}}catch(e){}});
 /* คู่มือ และข่าว */
 const Gd=()=>[{t:'เพศตัวละคร ชายและหญิง รอบ 142'},{t:'1 คนสร้างบัญชีใหม่: ที่หน้าสร้างบัญชี เลือก ชาย หรือ หญิง ก่อนกดสร้างบัญชีใหม่ ไม่เลือกสร้างบัญชีไม่ได้'},
  {t:'2 คนที่มีตัวละครอยู่แล้ว: เข้าเกมแล้วเกมประกาศและเปิดเมนูเลือกเพศให้ หรือกด G เปิดป้ายหยกประจำตัวผู้ฝึกตน รายการแรกคือ เลือกเพศตัวละคร'},
  {t:'3 ในเมนูเลือกเพศ ฟังตัวอย่างเสียงร้องเจ็บของผู้ชายและผู้หญิงได้ก่อน เลือกแล้วเกมถามยืนยัน กด Enter ยืนยัน'},
  {t:'4 เลือกได้ครั้งเดียว เลือกแล้วเปลี่ยนอีกไม่ได้ รายการเลือกเพศหายไป ป้ายหยกบอกเพศของเจ้าแทน เกมบันทึกทันที เปลี่ยนเครื่องก็ไม่หาย'},
  {t:'5 ยังไม่เลือก ตัวละครใช้เสียงผู้ชายเหมือนเดิม'},
  {t:'6 เพศหญิง: ถูกตีร้องเจ็บเป็นเสียงผู้หญิง ทั้งถูกอสูรตีและถูกผู้เล่นตี ตอนตายร้องเป็นเสียงผู้หญิงแล้วร่างล้มลง คนรอบข้างได้ยินเสียงเดียวกับที่เจ้าได้ยิน'},{t:'7 เพศหญิงออนไลน์หรือออฟไลน์ เกมบอกคนอื่นว่า เซียนหญิง ตามด้วยชื่อ เช่น เซียนหญิง หลิงเอ๋อร์ ออนไลน์แล้ว'}];
 try{GUIDE.r142=Gd}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r142=()=>{try{menu('คู่มือเพศตัวละคร รอบ 142',Gd().concat([{t:'เปิดเมนูเลือกเพศ',sx:1},{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();if(x.sx)return sexMenu();say(x.t,1)}})}catch(e){er('คู่มือ',e)}}}catch(e){}
 try{if(Array.isArray(window.__GDX))window.__GDX.unshift(['เพศตัวละคร ชายและหญิง',Gd().slice(1).map(x=>x.t.replace(/^\d+ /,''))])}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-21',c:[C_SYS],gd:'r142',h:'เลือกเพศตัวละครได้แล้ว ชายหรือหญิง รอบ 142',b:['คนสร้างบัญชีใหม่เลือกเพศที่หน้าสร้างบัญชี','คนที่มีตัวละครอยู่แล้ว เกมถามให้เลือกตอนเข้าเกม หรือกด G เปิดป้ายหยกประจำตัวผู้ฝึกตน แล้วเลือก เลือกเพศตัวละคร','เลือกได้ครั้งเดียว เลือกแล้วเปลี่ยนอีกไม่ได้ ยังไม่เลือกใช้เสียงผู้ชายเหมือนเดิม','ตัวละครเพศหญิงร้องเจ็บและร้องตอนตายเป็นเสียงผู้หญิง คนรอบข้างได้ยินเสียงเดียวกัน','เพศหญิงออนไลน์หรือออฟไลน์ เกมบอกว่า เซียนหญิง ตามด้วยชื่อ']})}catch(e){}
 G.test={norm,lock,pick,sexMenu,demo,NM,lsGet};
})()}catch(e){console.error('R142',e);try{bugLog('รอบ 142','ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002110]

//#region [game 002770] รอบ 236 (18 ธ.ค. 2569 ผู้บงการสั่งตรวจบั๊กทั้งระบบ): ตัวซ่อมค่าพื้นฐานของตัวละครที่ตัวซ่อมเดิมยังไม่ครอบคลุม (ทิศที่หัน สมุดภารกิจ) | r236Core CHK.push
try{(()=>{/* ===== รอบ 236: ค่าพื้นฐานในเซฟที่เสียแล้วไม่มีใครซ่อม =====
   ทดสอบโดยทำค่าในเซฟให้เสียทีละช่อง 60 แบบ พบ 2 ช่องที่เสียแล้วค้างตลอด เซฟแล้วโหลดใหม่ก็ยังเสีย:
   1) ทิศที่หัน S.f นอกช่วง 0 ถึง 7: ตัวคำนวณตำแหน่งเสียงฟ้องผิดพลาดไม่หยุด เดินไม่ได้
   2) สมุดภารกิจ S.q ไม่ใช่ข้อมูลภารกิจ: เปิดสมุดภารกิจไม่ได้
   ตัวซ่อมคืนค่าตั้งต้น (ทิศ 0 ภารกิจข้อแรก) ไม่แตะค่าที่ถูกอยู่แล้ว ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ */
 const fBad=()=>!Number.isInteger(S.f)||S.f<0||S.f>7;
 const qBad=()=>!S.q||typeof S.q!=='object'||Array.isArray(S.q)||!Number.isFinite(+S.q.k)||!Number.isFinite(+S.q.got);
 const SHP=[['sec',1],['garden',1],['bd',0],['tank',0],['frag',0]];/* ช่องที่ต้องเป็นรายการ (1) หรือตารางข้อมูล (0) ถ้ามีอยู่แต่ผิดรูป เดิมค้างจนกว่าจะโหลดเกมใหม่ ช่องที่ยังไม่ถูกสร้างไม่แตะ ปล่อยให้ระบบเจ้าของสร้างเอง */
 const shpBad=()=>SHP.filter(a=>{const v=S[a[0]];if(v===undefined)return false;return a[1]?!Array.isArray(v):(!v||typeof v!=='object'||Array.isArray(v))}).map(a=>a[0]);
 const r236Core=fx=>{try{
   {const b=shpBad();if(b.length){b.forEach(k=>{S[k]=SHP.find(a=>a[0]===k)[1]?[]:{}});fx.push(['shape236','ช่องข้อมูลในเซฟผิดรูป ตั้งใหม่แล้ว ('+b.join(' ')+')'])}}
   if(fBad()){const v=Math.floor(+S.f);S.f=Number.isFinite(v)?((v%8)+8)%8:0;fx.push(['face236','ทิศที่หันในเซฟผิดรูป ตั้งใหม่แล้ว'])}
   if(qBad()){const o=(S.q&&typeof S.q==='object'&&!Array.isArray(S.q))?S.q:{};S.q=Object.assign(o,{k:Number.isFinite(+o.k)?Math.max(0,Math.floor(+o.k)):0,got:Number.isFinite(+o.got)?Math.max(0,Math.floor(+o.got)):0});fx.push(['quest236','สมุดภารกิจในเซฟผิดรูป ตั้งใหม่แล้ว'])}
  }catch(e){}};
 CHK.push(()=>{const o=[];try{if(fBad())o.push('ตัวละคร: ทิศที่หันผิดรูป '+S.f);if(qBad())o.push('ตัวละคร: สมุดภารกิจผิดรูป');const b=shpBad();if(b.length)o.push('ตัวละคร: ช่องข้อมูลในเซฟผิดรูป '+b.join(' '))}catch(e){o.push('ตัวตรวจรอบ 236 (ค่าพื้นฐาน) ทำงานพลาด: '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(r236Core);
 {const f0=[];r236Core(f0);f0.forEach(m=>{try{bugLog('ซ่อมอัตโนมัติ',m[1])}catch(e){}})}/* ซ่อมทันทีตอนเข้าเกม */
 window.__R236C={fBad,qBad,shpBad};
})()}catch(e){console.error('R236C',e);try{bugLog('รอบ 236','ตัวซ่อมค่าพื้นฐานเริ่มไม่สำเร็จ: '+e)}catch(x){}}
//#endregion [game 002770]

//#region [game 002780] รอบ 237 (18 ธ.ค. 2569 ผู้บงการสั่งปิดฟังก์ชันที่เปิดไว้บนหน้าต่างเบราว์เซอร์): ตัวตรวจและตัวซ่อมของช่องส่วนตัว PV9 | r237Fix CHK.push
try{(()=>{/* ===== รอบ 237: ช่องส่วนตัว PV9 =====
   เดิมบล็อกโค้ดของเกมคุยกันผ่านชื่อบนหน้าต่างของเบราว์เซอร์ (window.__ชื่อ) กว่า 450 ชื่อ คนพิมพ์คำสั่งในคอนโซลจึงเรียกฟังก์ชันของเกมได้
   รอบนี้ตัวประกอบร่าง build.js ย้ายทุกชื่อเข้ากล่องส่วนตัว PV9 ที่ตัวเริ่มเกมสร้างไว้ บนหน้าต่างต้องไม่มีชื่อของเกมเหลือ
   ตัวตรวจ: ดูชื่อหลักของเกมบนหน้าต่างจริง ถ้าพบ แปลว่ามีโค้ดวางของบนหน้าต่างด้วยทางที่ตัวประกอบร่างไม่เห็น หรือมีคนวางเองจากคอนโซล ตัวซ่อมลบทิ้ง (เกมไม่ได้อ่านจากตรงนั้นอยู่แล้ว)
   ทำงานเฉพาะเมื่อช่องส่วนตัวเปิดใช้จริง (กล่องมีของ และไม่ใช่หน้าต่างเอง) ถ้าปิดช่องส่วนตัวใน build.js หรือเป็นชุดทดสอบแบบเข้ากันได้ ตัวตรวจข้าม
   ไม่มีช่องใหม่ในเซฟ ไม่มีปุ่มใหม่ ไม่มีเสียงใหม่ */
 const NM=['__GAME_OK','__SAVEFN','__WD','__XF','__AUDIO','__SHIP','__PTY','__R5FXH','__R5DGH','__MPFIX','__R5FIX','__HALT','__KEY','__ACC','__NAME','__RENAME','__PCON','__BOX'];
 const on=()=>{try{return typeof PV9==='object'&&!!PV9&&PV9!==window&&Array.isArray(PV9.__R5FXH)}catch(e){return false}};
 const leak=()=>{if(!on())return [];return NM.filter(k=>{try{return window[k]!==undefined}catch(e){return false}})};
 const r237Fix=fx=>{try{const L=leak();if(L.length){L.forEach(k=>{try{delete window[k]}catch(e){}try{if(window[k]!==undefined)window[k]=undefined}catch(e){}});fx.push(['priv237','พบชื่อของเกมบนหน้าต่างของเบราว์เซอร์ ลบออกแล้ว ('+L.join(' ')+')'])}}catch(e){}};
 CHK.push(()=>{const o=[];try{const L=leak();if(L.length)o.push('ช่องส่วนตัว: พบชื่อของเกมบนหน้าต่างของเบราว์เซอร์ '+L.join(' '))}catch(e){o.push('ตัวตรวจรอบ 237 (ช่องส่วนตัว) ทำงานพลาด: '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(r237Fix);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof PV9!=='object'||!PV9)is.push('ช่องส่วนตัว: ตัวเริ่มเกมไม่ได้ส่งกล่องส่วนตัวมา');leak().forEach(k=>is.push('ช่องส่วนตัว: ชื่อ '+k+' ยังอยู่บนหน้าต่างของเบราว์เซอร์'))}catch(e){is.push('ตัวตรวจตอนเริ่มรอบ 237 ทำงานพลาด: '+e.message)}});
 window.__R237={on,leak};
})()}catch(e){console.error('R237',e);try{bugLog('รอบ 237','ตัวตรวจช่องส่วนตัวเริ่มไม่สำเร็จ: '+e)}catch(x){}}
//#endregion [game 002780]

//#region [game 002900] รอบ 288 กฎเหล็กข้อ 30: ตัวกันและตัวซ่อมห้ามหายระหว่างเล่น | KP288
/* ผู้บงการสั่ง 24 ธ.ค. 2569 17:35 ให้เป็นกฎหลักของทุกอย่าง: ต้องกันบั๊ก พังแล้วต้องซ่อม และใครก็ทำอะไรกับสิ่งนี้ไม่ได้
   จำทุกตัวที่ลงทะเบียนแล้ว: ตัวตรวจ (CHK) ตัวซ่อม (__R5FXH) ตัวตรวจตอนเริ่ม (__R5DGH) กฎของโลกปัจจุบัน (MW.G) และตัวกันของสมุดเงินกับสมุดของ (__GDL278) ทุก 5 วินาทีดูว่าอยู่ครบ
   ตัวไหนหาย รายชื่อถูกล้าง หรือกฎถูกเปลี่ยนไส้ ใส่คืนทันทีแล้วจดบั๊ก ตัวเฝ้านี้หยุดเมื่อไร ตัวตรวจฟ้องและตัวซ่อมปลุก ฝั่งโค้ดล็อกด้วย tools/guards.js */
{const KP288={at:Date.now(),back:0,err:0,last:'',iv:0};window.__KP288=KP288;/* เริ่มนับจากตอนโหลด ตัวเฝ้าเริ่มทำงานวินาทีที่ 8 ช่วงก่อนหน้านั้นไม่ใช่หยุดทำงาน (B288-06) */const C288=[new Set(),new Set(),new Set()],G288=new Map(),L288=new Map();
 const list288=k=>k===0?CHK:k===1?(Array.isArray(window.__R5FXH)?window.__R5FXH:(window.__R5FXH=[])):(Array.isArray(window.__R5DGH)?window.__R5DGH:(window.__R5DGH=[]));
 /* คืนตัวที่หายก่อน แล้วค่อยจำตัวใหม่ คืนจำนวนที่ใส่คืน */
 const hold288=(L,C)=>{let n=0;const s=new Set(L);C.forEach(f=>{if(!s.has(f)){L.push(f);n++}});L.forEach(f=>{if(typeof f==='function')C.add(f)});return n};
 /* a คือชื่อช่องของตัวตรวจในรายชื่อนั้น */ const rules288=(L,M,a)=>{let n=0;const s=new Map(L.map(r=>[r&&r.id,r]));M.forEach((q,id)=>{let r=s.get(id);if(!r){L.push(r=q.r);n++}if(r[a]!==q.chk||r.fix!==q.fix){r[a]=q.chk;r.fix=q.fix;n++}});L.forEach(r=>{if(r&&typeof r.id==='string'&&typeof r[a]==='function'&&!M.has(r.id))M.set(r.id,{r,chk:r[a],fix:r.fix})});return n};
 const run288=()=>{try{KP288.at=Date.now();let n=0;for(let k=0;k<3;k++)n+=hold288(list288(k),C288[k]);const V=window.__MW;if(V&&Array.isArray(V.G))n+=rules288(V.G,G288,'ok');if(Array.isArray(window.__GDL278))n+=rules288(window.__GDL278,L288,'chk');
  if(n){KP288.back+=n;KP288.last='ใส่คืน '+n+' ตัว';bugLog('ตัวกัน','ตัวกันหรือตัวซ่อมหายไประหว่างเล่น ใส่คืนแล้ว '+n+' ตัว')}return n}catch(e){KP288.err++;KP288.last=String(e&&e.message||e).slice(0,80);return 0}};
 const go288=()=>{clearInterval(KP288.iv);KP288.iv=setInterval(run288,5000);run288()};
 KP288.run=run288;KP288.go=go288;KP288.n=()=>C288.map(c=>c.size).concat(G288.size,L288.size);
 /* หน้าเกมหลับหรือค้าง ตัวตรวจนี้เองก็ไม่ได้เดิน จึงดูช่วงห่างจากการเรียกครั้งก่อนของตัวเอง เกิน 20 วินาทีไม่ฟ้อง (เช็คลิสต์ข้อ 42) */
 let seen288=0;const dead288=()=>{const n=Date.now(),a=n-seen288;seen288=n;return a<2000&&n-KP288.at>30000};let bt288=0;setInterval(()=>{try{bt288=dead288()?bt288+1:0}catch(e){loopErr('เฝ้าหัวใจเกม',e)}},1000);
 /* ตัวตรวจกับตัวซ่อมใช้เกณฑ์เดียวกัน (เช็คลิสต์ข้อ 69) */ CHK.push(()=>{const o=[];if(bt288>2)o.push('ตัวกัน: ตัวเฝ้าตัวกันหยุดทำงาน');if(KP288.err>5)o.push('ตัวกัน: ตัวเฝ้าผิดพลาด '+KP288.err+' ครั้ง '+KP288.last);if(CHK.length<C288[0].size)o.push('ตัวกัน: ตัวตรวจหายไป '+(C288[0].size-CHK.length)+' ตัว');return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(bt288>2){go288();bt288=0;fx.push(['kp288','ปลุกตัวเฝ้าตัวกันและตัวซ่อม'])}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const f=()=>1,g=()=>2,L=[f,g],C=new Set();hold288(L,C);L.length=0;if(hold288(L,C)!==2||L.length!==2)is.push('ตัวกัน: ตัวเฝ้าใส่ตัวที่หายคืนไม่ครบ');const r={id:'a',ok:f,fix:g},Q=[r],M=new Map();rules288(Q,M,'ok');r.ok=()=>true;if(rules288(Q,M,'ok')!==1||r.ok!==f)is.push('ตัวกัน: ตัวเฝ้าคืนกฎที่ถูกเปลี่ยนไส้ไม่ได้');Q.length=0;if(rules288(Q,M,'ok')!==1||Q[0]!==r)is.push('ตัวกัน: ตัวเฝ้าคืนกฎที่หายไม่ได้')}catch(e){is.push('ตัวกัน: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 setTimeout(go288,8000);/* หลังทุกระบบลงทะเบียนครบ ตัวที่มาทีหลังจำเพิ่มทุก 5 วินาที */
}
//#endregion [game 002900]
