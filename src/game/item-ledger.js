// ===== item-ledger.js : สมุดของในกระเป๋า (รอบ 284 กฎเหล็กข้อ 21 เรื่องที่สองต่อจากเงิน) =====
// กระเป๋าโลกผู้ฝึกตน (S.inv) มีทางเข้าออก 3 ฟังก์ชัน add rem remN (item-economy-system.js) ทั้งสามเรียก ilNote จดเองทุกครั้ง  กระเป๋าโลกปัจจุบัน (S.mw.bag) เปลี่ยนใน ST.tx ที่เดียว เรียก ilMw
//   บอกเหตุได้ 3 แบบ: ช่องสุดท้าย add('herb',1,'gath,h12')  /  อยู่ใน mny(เหตุ,คำสั่ง) ใช้เหตุเดียวกับเงิน (money-ledger.js)  /  itx(เหตุ,คำสั่ง) เมื่อหลายชิ้นเปลี่ยนพร้อมกันและไม่มีเงิน (หลอม แลก)
//   ไม่บอกเหตุ = จดเป็น zz ตัวตรวจฟ้อง และชุดทดสอบตก
//   เซิร์ฟเวอร์อ่านจากเซฟ คิดของคู่ไปเงียบๆ (server/src/items.js) ด้วยกติกา server/rules/item-rules.js ยังไม่มีผลกับผู้เล่น (docs/reports/round284.md)
// เพิ่มจุดที่ของเปลี่ยน: รัน node tools/itemscan.js --check ต้องบอกเหตุและมีกติกาครบ

//#region [game 000183] รอบ 284: สมุดของในกระเป๋า จดทุกครั้งที่ของเพิ่มหรือลดพร้อมเหตุ | IL ilNote ilPut ilMw itx ilSync ilMend ilSeal ilBoot
/* รูปของก้อนในเซฟ S.itm284: 1|รอบเปิดเกม|รุ่นเกม|เลขรายการล่าสุด|ลายนิ้วของกระเป๋าสองโลก|รายการ;รายการ ต่อด้วย ~ ก้อนของรอบก่อนไม่เกิน 3 ก้อน
   หนึ่งรายการ: เลข:รหัส,ค่า:ชื่อของ+จำนวน_ชื่อของ-จำนวน:จำนวนครั้งที่รวม  ของในกระเป๋าโลกปัจจุบันขึ้นต้นด้วย m.
   ลายนิ้วของกระเป๋า = จำนวนชนิด.ผลรวมของ FNV-1a(ชื่อ:จำนวน) ทุกชนิด ลำดับในกระเป๋าไม่มีผล เซิร์ฟเวอร์ใช้หาว่ากระเป๋าอยู่ตรงไหนของเซฟและตรงกับสมุดไหม จำนวนของไม่ต้องส่งซ้ำ */
const IL={on:0,ep:'',n:0,sl:0,m:new Map(),q:[],prev:[],sv:[],ak:0,pa:0,fix:0,err:0,unk:0,cut:0,rec:0,re:0,last:'',lastX:'',bld:'',tot:0,fs:[],pn:[],seen:null,dp:0};window.__IL284=IL;
const ILCAP=150,ILKEEP=45000,ILRX=/^1\|[a-z0-9]{6,16}\|\d{0,16}\|\d{1,12}\|\d{1,5}\.[a-z0-9]{1,7},\d{1,5}\.[a-z0-9]{1,7}\|[^|~"\\]*$/;
const ILA=new Set(['drop','pick','gath','fish','mine']);/* เรื่องที่เกิดถี่ รวมเป็นรายการเดียวเมื่อเหตุเหมือนกันทุกตัวอักษรและยังไม่ได้เซฟ */
/* กระเป๋าจริงตอนนี้ทั้งสองโลก ชนิดเดียวกันหลายช่องรวมกัน ช่องที่ข้อมูลเสียไม่นับ (ตัวซ่อมเดิมของกระเป๋าใน game-core.js และ stateManager.js จัดการ) */
const ilOk=q=>typeof q==='number'&&q>0&&q<1e300,ilRd=()=>{const m=new Map();(Array.isArray(S.inv)?S.inv:[]).forEach(a=>{if(a&&typeof a.id==='string'&&ilOk(a.q))m.set(a.id,(m.get(a.id)||0)+a.q)});const b=S.mw&&typeof S.mw==='object'?S.mw.bag:null;if(b&&typeof b==='object'&&!Array.isArray(b))Object.keys(b).forEach(k=>{if(ilOk(b[k]))m.set('m.'+k,b[k])});return m};
const ilFp=(m,w)=>{let t=0,n=0;m.forEach((q,id)=>{const mw=id.startsWith('m.');if(mw!==w)return;n++;const s=(mw?id.slice(2):id)+':'+q;let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}t=(t+(h>>>0))%4294967296});return n+'.'+t.toString(36)};
/* จดหนึ่งเหตุการณ์ L = [[ชื่อของ,จำนวนที่เปลี่ยน],...] ของชนิดเดียวกันรวมกัน หักล้างกันหมดไม่จด */
function ilPut(why,L){const d=[];L.forEach(x=>{const y=d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else d.push([x[0],x[1]])});const D=d.filter(x=>x[1]);if(!D.length)return 0;const w=mlWhy(why),Q=IL.q;IL.rec++;IL.last=w;
 if(w==='zz'){IL.unk++;IL.lastX=D.slice(0,3).map(x=>x[0]+(x[1]<0?'':'+')+x[1]).join(' ')}
 if(ILA.has(mlCode(w)))for(let i=Q.length-1,j=0;i>=0&&j<8&&Q[i].n>IL.sl;i--,j++){const e=Q[i];if(e.w!==w)continue;D.forEach(x=>{const y=e.d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else e.d.push(x)});e.c++;return D.length}
 Q.push({n:++IL.n,w,d:D,c:1,t:Date.now()});ilTrim();return D.length}
/* ของเปลี่ยนจริงแล้ว d ชิ้น (ลดเป็นลบ): บอกเหตุมาเอง จดเลย / อยู่ในกรอบของ mny หรือ itx รวมไว้จดทีเดียวตอนจบกรอบ / ไม่บอกอะไรเลย พักไว้ให้ ilSync หาเหตุ (ของขวัญจากผู้พัฒนาจดช่อง giftSeen ก่อนใส่ของทีละชิ้น) */
function ilNote(id,d,w){if(!IL.on||!d)return;try{const v=(IL.m.get(id)||0)+d;if(v>0)IL.m.set(id,v);else IL.m.delete(id);IL.tot+=d;if(w!=null)ilPut(w,[[id,d]]);else if(IL.fs.length)IL.fs[IL.fs.length-1].L.push([id,d]);else IL.pn.push([id,d])}catch(e){IL.err++}}
const ilOpen=w=>{const F={w,L:[],t:Date.now()};IL.fs.push(F);return F},ilClose=F=>{const i=IL.fs.lastIndexOf(F);if(i>=0)IL.fs.length=i;if(IL.on&&F.L.length)ilPut(F.w,F.L)};
/* ของหลายชิ้นเปลี่ยนพร้อมกันโดยไม่มีเงิน เช่น หักวัตถุดิบ 3 ชนิดแล้วได้ของ 1 ชิ้น = รายการเดียว */
function itx(why,fn){const F=ilOpen(why);try{return fn()}finally{try{ilClose(F)}catch(e){IL.err++}}}
/* กระเป๋าโลกปัจจุบัน: ST.tx เรียกหลังตรวจผ่านแล้ว a กับ b คือกระเป๋าก่อนและหลัง */
function ilMw(a,b,why){if(!IL.on)return;try{const A=a&&typeof a==='object'?a:{},B=b&&typeof b==='object'?b:{},L=[];Object.keys(Object.assign({},A,B)).forEach(k=>{const d=(ilOk(B[k])?B[k]:0)-(ilOk(A[k])?A[k]:0);if(d)L.push(['m.'+k,d])});if(!L.length)return;L.forEach(([id,d])=>{const v=(IL.m.get(id)||0)+d;if(v>0)IL.m.set(id,v);else IL.m.delete(id);IL.tot+=d});ilPut(why||'zz',L)}catch(e){IL.err++}}
/* ของเปลี่ยนโดยไม่บอกเหตุ หรือไม่ผ่านทางเข้าออก: ของขวัญจากผู้พัฒนา ตัวกันเสกของ (INVL ใน security-guard.js หักของที่เกินสมุดออก) คำสั่งผู้พัฒนา นอกนั้นเป็น zz */
const ilExt=()=>{const g=S.giftSeen,L=g&&typeof g==='object'?Object.keys(g):[],nw=IL.seen?L.filter(k=>!IL.seen.has(k)):[];IL.seen=new Set(L);if(nw.length)return 'gift,'+nw.slice(-8).join('.');const dp=typeof INVL==='object'&&INVL?INVL.dupe|0:0;if(dp!==IL.dp){IL.dp=dp;return 'dupe'}try{if(isGM())return 'gm'}catch(e){}return 'zz'};
function ilSync(w){if(!IL.on||IL.fs.length)return;if(!w)ilMend();const p=IL.pn.splice(0),d=[];if(p.length)ilPut(ilExt(),p);const m=ilRd();m.forEach((q,id)=>{const o=IL.m.get(id)||0;if(q!==o)d.push([id,q-o])});IL.m.forEach((q,id)=>{if(!m.has(id))d.push([id,-q])});if(!d.length){if(typeof INVL==='object'&&INVL)IL.dp=INVL.dupe|0;return}IL.m=m;IL.tot=0;m.forEach(q=>{IL.tot+=q});ilPut(w||ilExt(),d)}
/* ช่องในกระเป๋าที่เสีย (จำนวนไม่ใช่ตัวเลข ช่องว่าง กระเป๋าหายทั้งใบ) คืนจำนวนล่าสุดที่ถูกต้องจากสมุด ไม่มีในสมุดจึงเอาออก ของที่เกมไม่รู้จักเอาออก คืนจำนวนช่องที่เสีย ตัวซ่อมกระเป๋าใน game-core.js เรียกที่นี่ที่เดียว (เดิมลบทั้งช่อง ของผู้เล่นหาย) */
function ilMend(){const bad=a=>!a||typeof a.id!=='string'||!I[a.id]||!ilOk(a.q)||a.q!==Math.floor(a.q),L=Array.isArray(S.inv)?S.inv:null;if(L&&!L.some(bad))return 0;const g=IL.on&&IL.m instanceof Map?IL.m:new Map(),N=[];let n=0,no=0;
 (L||[...g.keys()].filter(id=>!id.startsWith('m.')).map(id=>({id,q:NaN}))).forEach(a=>{if(!bad(a)){N.push(a);return}n++;if(!a||typeof a.id!=='string'){no++;return}if(!I[a.id])return;const q=ilOk(a.q)?Math.floor(a.q):g.get(a.id);if(q>=1&&!N.some(b=>b.id===a.id)){a.q=q;N.push(a);IL.fix++}});
 if(no)g.forEach((q,id)=>{if(!id.startsWith('m.')&&I[id]&&!N.some(b=>b.id===id)&&!L.some(b=>b&&b.id===id)){N.push({id,q});IL.fix++}});/* ช่องที่ไม่เหลือแม้แต่ชื่อ ของที่อยู่ในสมุดแต่ไม่อยู่ในกระเป๋าคือชิ้นนั้น */
 S.inv=N;try{bugLog('สมุดของ','ซ่อมกระเป๋า '+Math.max(1,n)+' ช่อง')}catch(e){}if(IL.on)try{const p=IL.pn.splice(0);if(p.length)ilPut(ilExt(),p);ilSync('fix')}catch(e){IL.err++}return Math.max(1,n)}
const ilAck=()=>{const C=window.__CSYNC,s=C?(+C.sv||0):Infinity;IL.sv.forEach(x=>{if(x[0]<=s){if(x[1]>IL.ak)IL.ak=x[1];if(!IL.pa)IL.pa=Date.now()}})};
function ilTrim(){ilAck();const now=Date.now(),Q=IL.q;if(IL.prev.length&&IL.pa&&now-IL.pa>ILKEEP)IL.prev=[];while(Q.length>1&&Q[0].n<=IL.ak&&(now-Q[0].t>ILKEEP||Q.length>ILCAP))Q.shift();
 while(Q.length>ILCAP){const a=Q.shift(),b=Q[0],k=(a.k||1)+(b.k||1);b.k=k;b.w='zc,'+k;b.c=1;a.d.forEach(x=>{const y=b.d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else b.d.push(x)});IL.cut++}}
const ilE=e=>e.n+':'+e.w+':'+(e.d.filter(x=>x[1]).map(x=>x[0]+(x[1]<0?'':'+')+x[1]).join('_')||'-')+(e.c>1?':'+e.c:'');
const ilStr=()=>['1',IL.ep,IL.bld,IL.n,ilFp(IL.m,false)+','+ilFp(IL.m,true),IL.q.map(ilE).join(';')].join('|');
/* เรียกจาก mnySeal ทุกครั้งที่เซฟ: ปิดยอดให้ตรงกับกระเป๋าในเซฟก้อนนี้ เซฟถูกสั่งกลางกรอบ จดส่วนที่เกิดแล้วก่อน */
function ilSeal(){if(!IL.on)return;try{const fs=IL.fs;fs.forEach(F=>{if(F.L.length)ilPut(F.w,F.L.splice(0))});IL.fs=[];try{ilSync()}finally{IL.fs=fs}IL.sl=IL.n;IL.sv.push([+S.sv||0,IL.n]);if(IL.sv.length>60)IL.sv.shift();S.itm284=[ilStr()].concat(IL.prev).join('~')}catch(e){IL.err++}}
function ilBoot(re){IL.prev=typeof S.itm284==='string'?S.itm284.split('~').filter(x=>x.length<20000&&ILRX.test(x)).slice(0,3):[];IL.m=ilRd();IL.tot=0;IL.m.forEach(q=>{IL.tot+=q});IL.ep=Date.now().toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0');IL.bld=ML.bld;IL.n=0;IL.sl=0;IL.q=[];IL.sv=[];IL.ak=0;IL.pa=0;IL.fs=[];IL.pn=[];IL.dp=typeof INVL==='object'&&INVL?INVL.dupe|0:0;IL.seen=new Set(S.giftSeen&&typeof S.giftSeen==='object'?Object.keys(S.giftSeen):[]);IL.on=1;if(re)IL.re++}

//#endregion [game 000183]

//#region [game 002860] รอบ 284: เปิดสมุดของหลังเกมตั้งค่าเสร็จ และตัวกันตัวซ่อม 5 ตัว
/* ต่อท้ายสมุดเงิน: ของตั้งต้นและของที่ตัวซ่อมเติมให้เซฟเก่าตอนเริ่ม นับเป็นยอดตั้งต้น ไม่ใช่รายการ */
try{ilBoot(0)}catch(e){IL.err++;IL.on=0;try{bugLog('สมุดของ','เปิดไม่สำเร็จ '+((e&&e.message)||e))}catch(x){}}
{const N='สมุดของ',off=()=>{IL.on=0;IL.fs=[];IL.pn=[]};
 grd({id:'itm_on',n:N,off,chk:()=>!IL.on?'ไม่ได้เปิด':IL.fs.length&&Date.now()-(IL.fs[0].t||0)>5000?'กรอบรายการค้าง':'',fix:()=>{IL.fs.splice(0).forEach(F=>{if(F&&Array.isArray(F.L)&&F.L.length)ilPut(F.w,F.L)});if(!IL.on)ilBoot(1)}});
 grd({id:'itm_form',n:N,off,chk:()=>{if(!IL.on)return '';if(typeof IL.ep!=='string'||!/^[a-z0-9]{6,16}$/.test(IL.ep)||!Number.isInteger(IL.n)||IL.n<0||!(IL.m instanceof Map)||!Array.isArray(IL.q)||!Array.isArray(IL.prev)||!Array.isArray(IL.sv)||!Array.isArray(IL.fs)||!Array.isArray(IL.pn))return 'โครงเสีย';if(IL.q.length>ILCAP+1)return 'รายการค้างเกินเพดาน';let p=0;for(const e of IL.q){if(!e||!Number.isInteger(e.n)||e.n<=p||e.n>IL.n||typeof e.w!=='string'||!Array.isArray(e.d)||!e.d.every(x=>x&&typeof x[0]==='string'&&Number.isFinite(x[1])))return 'รายการเสีย';p=e.n}return ''},fix:()=>ilBoot(1)});
 grd({id:'itm_sum',n:N,off,chk:()=>{if(!IL.on||!(IL.m instanceof Map))return '';let t=0,b='';IL.m.forEach((q,id)=>{t+=q;if(!(q>0))b=id});return b?'จำนวนของ '+b+' ในสมุดผิดปกติ':Math.abs(t-IL.tot)>1e-6*Math.max(1,t)?'จำนวนของรวมไม่ลงตัว':''},fix:()=>ilBoot(1)});
 grd({id:'itm_save',n:N,off,chk:()=>{if(!IL.on||!IL.sv.length)return '';const t=S.itm284;return typeof t==='string'&&ILRX.test(t.split('~')[0])&&t.split('|')[1]===IL.ep&&+t.split('|')[3]===IL.sl?'':'ก้อนในเซฟเสียหรือหาย'},fix:()=>{ilSeal();try{save()}catch(e){}}});
 grd({id:'itm_bag',n:N,chk:()=>!Array.isArray(S.inv)?'กระเป๋าไม่ใช่รายการ':S.inv.some(a=>!a||typeof a.id!=='string'||!ilOk(a.q))?'ช่องในกระเป๋าเสีย':'',fix:()=>{ilMend()}});
 let uk=0,ukT=0;CHK.push(()=>{const o=[];try{const now=Date.now();if(IL.unk>uk){uk=IL.unk;ukT=now}if(ukT&&now-ukT<1800000)o.push(N+': ของเปลี่ยนโดยไม่บอกที่มา ('+IL.lastX+')');if(IL.err>5)o.push(N+': ผิดพลาดสะสม '+IL.err+' ครั้ง');if(IL.cut>0)o.push(N+': รายการล้นจนต้องรวม')}catch(e){o.push(N+': ตัวตรวจพัง')}return o})}

//#endregion [game 002860]
