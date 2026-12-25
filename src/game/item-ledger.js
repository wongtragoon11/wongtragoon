// ===== item-ledger.js : สมุดของในกระเป๋า (รอบ 284 กฎเหล็กข้อ 21 เรื่องที่สองต่อจากเงิน) =====
// กระเป๋าโลกผู้ฝึกตน (S.inv) มีทางเข้าออก 3 ฟังก์ชัน add rem remN (item-economy-system.js) ทั้งสามเรียก ilNote จดเองทุกครั้ง  กระเป๋าโลกปัจจุบัน (S.mw.bag) เปลี่ยนใน ST.tx ที่เดียว เรียก ilMw
//   บอกเหตุได้ 3 แบบ: ช่องสุดท้าย add('herb',1,'gath')  /  อยู่ใน mny(เหตุ,คำสั่ง) ใช้เหตุเดียวกับเงิน (money-ledger.js)  /  itx(เหตุ,คำสั่ง) เมื่อหลายชิ้นเปลี่ยนพร้อมกันและไม่มีเงิน (หลอม แลก)
//   ไม่บอกเหตุ = จดเป็น zz ตัวตรวจฟ้อง และชุดทดสอบตก
//   เซิร์ฟเวอร์อ่านจากเซฟ คิดของคู่ไปเงียบๆ (server/src/items.js) ด้วยกติกา server/rules/item-rules.js ยังไม่มีผลกับผู้เล่น (docs/reports/round284.md)
// เพิ่มจุดที่ของเปลี่ยน: รัน node tools/itemscan.js --check ต้องบอกเหตุและมีกติกาครบ

//#region [game 000183] รอบ 284: สมุดของในกระเป๋า จดทุกครั้งที่ของเพิ่มหรือลดพร้อมเหตุ | IL ilNote ilPut ilMw itx ilSync ilMend ilSeal ilBoot
/* รูปของก้อนในเซฟ S.itm284: 1|รอบเปิดเกม|รุ่นเกม|เลขรายการล่าสุด|ลายนิ้วของกระเป๋าสองโลก|รายการ;รายการ ต่อด้วย ~ ก้อนของรอบก่อนไม่เกิน 3 ก้อน
   หนึ่งรายการ: เลข:รหัส,ค่า:ชื่อของ+จำนวน/ชื่อของ-จำนวน:จำนวนครั้งที่รวม  ของในกระเป๋าโลกปัจจุบันขึ้นต้นด้วย m.
   ลายนิ้วของกระเป๋า = จำนวนชนิด.ผลรวมของ FNV-1a(ชื่อ:จำนวน) ทุกชนิด ลำดับในกระเป๋าไม่มีผล เซิร์ฟเวอร์ใช้หาว่ากระเป๋าอยู่ตรงไหนของเซฟและตรงกับสมุดไหม จำนวนของไม่ต้องส่งซ้ำ */
const IL={on:0,ep:'',n:0,sl:0,m:new Map(),q:[],prev:[],sv:[],ak:0,pa:0,fix:0,err:0,unk:0,cut:0,rec:0,re:0,last:'',lastX:'',bld:'',tot:0,fs:[],pn:[],seen:null,xs:null,dp:0,fd:'',ix:new Map()};window.__IL284=IL;
const ILCAP=150,ILKEEP=45000,ILRX=/^1\|[a-z0-9]{6,16}\|\d{0,16}\|\d{1,12}\|\d{1,5}\.[a-z0-9]{1,7},\d{1,5}\.[a-z0-9]{1,7}\|[^|~"\\]*$/;
const ILA=new Set(['drop','pick','gath','gth2','fcat','kmon','mjk','pwki','use','nose','swk']);/* เรื่องที่เกิดถี่ รวมเป็นรายการเดียวเมื่อเหตุเหมือนกันทุกตัวอักษรและยังไม่ได้เซฟ (ศิษย์และสัตว์อสูรล่าพร้อมกันหลายตัว ของตกหลายสิบชิ้นต่อวินาที) IL.ix จำรายการล่าสุดของแต่ละเหตุ */
/* กระเป๋าจริงตอนนี้ทั้งสองโลก ชนิดเดียวกันหลายช่องรวมกัน ช่องที่ข้อมูลเสียไม่นับ ใบของโลกปัจจุบันที่เสียหรือหายทั้งใบ ถือตามสมุดไว้ก่อนจนกว่าจะซ่อม (ilMend) ห้ามจดว่าของหาย ไม่อย่างนั้นสมุดลืมของไปพร้อมกับกระเป๋า แล้วซ่อมคืนไม่ได้ (B284-06) */
function ilOk(q){return typeof q==='number'&&q>0&&q<1e300}
function ilMwOk(b){return !!b&&typeof b==='object'&&!Array.isArray(b)&&Object.values(b).every(q=>q===0||ilOk(q))}
function ilBag(o){const m=new Map();(Array.isArray(o.inv)?o.inv:[]).forEach(a=>{if(a&&typeof a.id==='string'&&ilOk(a.q))m.set(a.id,(m.get(a.id)||0)+a.q)});const b=o.mw&&typeof o.mw==='object'?o.mw.bag:null;if(ilMwOk(b))Object.keys(b).forEach(k=>{if(b[k])m.set('m.'+k,b[k])});return m}/* กระเป๋าของเซฟก้อนไหนก็ได้ (รอบ 289 ใช้ตอนเลือกเซฟด้วย จึงเป็น function ทั้งชุด) */
const ilRd=()=>{const m=ilBag(S);if(!ilMwOk(S.mw&&typeof S.mw==='object'?S.mw.bag:null)&&IL.m instanceof Map)IL.m.forEach((q,id)=>{if(id.startsWith('m.')&&ilOk(q))m.set(id,q)});return m};
function ilFp(m,w){let t=0,n=0;m.forEach((q,id)=>{const mw=id.startsWith('m.');if(mw!==w)return;n++;const s=(mw?id.slice(2):id)+':'+q;let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}t=(t+(h>>>0))%4294967296});return n+'.'+t.toString(36)}
/* จดหนึ่งเหตุการณ์ L = [[ชื่อของ,จำนวนที่เปลี่ยน],...] ของชนิดเดียวกันรวมกัน หักล้างกันหมดไม่จด */
function ilPut(why,L){const d=[];L.forEach(x=>{const y=d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else d.push([x[0],x[1]])});const D=d.filter(x=>x[1]);if(!D.length)return 0;const w=mlWhy(why),Q=IL.q;IL.rec++;IL.last=w;
 if(w==='zz'){IL.unk++;IL.lastX=D.slice(0,3).map(x=>x[0]+(x[1]<0?'':'+')+x[1]).join(' ')}
 const A=ILA.has(mlCode(w)),o=A?IL.ix.get(w):null;if(o&&o.n>IL.sl&&o.w===w){D.forEach(x=>{const y=o.d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else o.d.push(x)});o.c++;return D.length}
 const e={n:++IL.n,w,d:D,c:1,t:Date.now()};Q.push(e);if(A){if(IL.ix.size>200)IL.ix.clear();IL.ix.set(w,e)}ilTrim();return D.length}
/* ของเปลี่ยนจริงแล้ว d ชิ้น (ลดเป็นลบ): บอกเหตุมาเอง จดเลย / อยู่ในกรอบของ mny หรือ itx รวมไว้จดทีเดียวตอนจบกรอบ / ไม่บอกอะไรเลย พักไว้ให้ ilSync หาเหตุ (ของขวัญจากผู้พัฒนาจดช่อง giftSeen ก่อนใส่ของทีละชิ้น) */
function ilNote(id,d,w){if(!IL.on||!d)return;try{const v=(IL.m.get(id)||0)+d;if(v>0)IL.m.set(id,v);else IL.m.delete(id);IL.tot+=d;if(w!=null)ilPut(w,[[id,d]]);else if(IL.fs.length)IL.fs[IL.fs.length-1].L.push([id,d]);else IL.pn.push([id,d])}catch(e){IL.err++}}
const ilOpen=w=>{const F={w,L:[],t:Date.now()};IL.fs.push(F);return F},ilClose=F=>{const i=IL.fs.lastIndexOf(F);if(i>=0)IL.fs.length=i;if(IL.on&&F.L.length)ilPut(F.w,F.L)};
/* ของหลายชิ้นเปลี่ยนพร้อมกันโดยไม่มีเงิน เช่น หักวัตถุดิบ 3 ชนิดแล้วได้ของ 1 ชิ้น = รายการเดียว */
function itx(why,fn){const F=ilOpen(why);try{return fn()}finally{try{ilClose(F)}catch(e){IL.err++}}}
/* กระเป๋าโลกปัจจุบัน: ST.tx เรียกหลังตรวจผ่านแล้ว a กับ b คือกระเป๋าก่อนและหลัง */
function ilMw(a,b,why){if(!IL.on)return;try{const A=a&&typeof a==='object'?a:{},B=b&&typeof b==='object'?b:{},L=[];Object.keys(Object.assign({},A,B)).forEach(k=>{const d=(ilOk(B[k])?B[k]:0)-(ilOk(A[k])?A[k]:0);if(d)L.push(['m.'+k,d])});if(!L.length)return;L.forEach(([id,d])=>{const v=(IL.m.get(id)||0)+d;if(v>0)IL.m.set(id,v);else IL.m.delete(id);IL.tot+=d});ilPut(why||'zz',L)}catch(e){IL.err++}}
/* กระเป๋าโลกปัจจุบันเสียทั้งใบหรือบางช่อง คืนใบล่าสุดที่ถูกต้องจากสมุด (เดิมช่องที่เสียถูกทิ้ง) ok = ตัวตรวจของ stateManager.js ใบในสมุดไม่ผ่านตัวตรวจ หรือสมุดยังไม่เปิด คืน null ให้ใช้ตัวซ่อมเดิม */
function ilBag9(ok){if(!IL.on||!(IL.m instanceof Map))return null;const o={};let n=0;IL.m.forEach((q,id)=>{if(id.startsWith('m.')){o[id.slice(2)]=q;n++}});return n&&ok(o)?(IL.fix++,o):null}
/* ของเปลี่ยนโดยไม่บอกเหตุ หรือไม่ผ่านทางเข้าออก: ของขวัญจากผู้พัฒนา ตัวกันเสกของ (INVL ใน security-guard.js หักของที่เกินสมุดออก) คำสั่งผู้พัฒนา นอกนั้นเป็น zz */
const ilExt=()=>{const g=S.giftSeen,L=g&&typeof g==='object'?Object.keys(g):[],nw=IL.seen?L.filter(k=>!IL.seen.has(k)):[];IL.seen=new Set(L);if(nw.length)return 'gift,'+nw.slice(-8).join('.');const fx=ledFx(IL);if(fx)return fx;const dp=typeof INVL==='object'&&INVL?INVL.dupe|0:0;if(dp!==IL.dp){IL.dp=dp;return 'dupe'}try{if(isGM())return 'gm'}catch(e){}return 'zz'};
/* ส่งของระหว่างผู้เล่น โค้ดอยู่ในไฟล์หวงห้ามจึงบอกเหตุเองไม่ได้ อ่านจากกล่องของมันในเซฟแทน: xfOut รอส่ง xfGot รับแล้ว (ผู้ส่ง:เลขส่ง) xfCan คืนแล้ว
   xfso ส่งออก  xfin รับเข้า  xfbk ส่งไม่ถึง ของคืน  xfcn คืนแล้วแต่ผู้รับได้จริง หักออก  ต่อท้ายด้วยเลขส่งและรหัสอีกฝ่าย เซิร์ฟเวอร์จึงจับคู่สองฝั่งได้ */
const ilXs=()=>{const g=k=>S[k]&&typeof S[k]==='object'&&!Array.isArray(S[k])?S[k]:{},O=g('xfOut'),G=g('xfGot'),C=g('xfCan'),m=new Map();Object.keys(O).forEach(k=>m.set('o'+k,O[k]&&O[k].k!=='claim'?O[k]:0));Object.keys(G).forEach(k=>m.set('g'+k,1));Object.keys(C).forEach(k=>{m.set('c'+k,C[k]);if(C[k]&&C[k].back)m.set('b'+k,C[k])});return m};
const ilXf=p=>{const a=IL.xs||new Map(),b=ilXs(),u=new Set(),L=[],is=(r,id,q)=>r&&r.id===id&&+r.q===q,f=(M,N,t,ok)=>{for(const [k,r] of M)if(k[0]===t&&!N.has(k)&&!u.has(k)&&ok(r)){u.add(k);return k.slice(1)}return ''};IL.xs=b;
 p.forEach(([id,d])=>{let k='',w='';if(d<0){if((k=f(b,a,'o',r=>is(r,id,-d))))w='xfso,'+k+','+b.get('o'+k).to;else if((k=f(b,a,'b',r=>r&&r.id===id)))w='xfcn,'+k+','+b.get('b'+k).to}else if((k=f(a,b,'o',r=>is(r,id,d))))w='xfbk,'+k+','+a.get('o'+k).to;else if((k=f(b,a,'c',r=>is(r,id,d)&&r.k!=='claim')))w='xfbk,'+k+','+b.get('c'+k).to;else if((k=f(b,a,'g',()=>1))){const i=k.lastIndexOf(':');w='xfin,'+k.slice(i+1)+','+k.slice(0,i)}if(w)ilPut(w,[[id,d]]);else L.push([id,d])});return L};
/* รอบ 308 (B308-06): ของขวัญจากผู้พัฒนาที่มีของใช้ร้านหยก บอกระบบเติมเกมว่าได้จากใบไหนกี่ชิ้น ไม่บอกแล้วตัวกันของร้านเห็นเป็นของเกินและถอดออก */
const ilGf=L=>{const w=ilExt();if(w.startsWith('gift,')&&typeof HOOK.pconGf==='function')try{HOOK.pconGf(w.slice(5).split('.'),L)}catch(e){IL.err++}return w};
function ilSync(w){if(!IL.on||IL.fs.length)return;if(!w)ilMend();const p=ilXf(IL.pn.splice(0)),d=[];if(p.length)ilPut(ilGf(p),p);const m=ilRd();m.forEach((q,id)=>{const o=IL.m.get(id)||0;if(q!==o)d.push([id,q-o])});IL.m.forEach((q,id)=>{if(!m.has(id))d.push([id,-q])});if(!d.length){if(typeof INVL==='object'&&INVL)IL.dp=INVL.dupe|0;ledFx(IL);return}IL.m=m;IL.tot=0;m.forEach(q=>{IL.tot+=q});ilPut(w||ilGf(d),d)}
/* ช่องในกระเป๋าที่เสีย (จำนวนไม่ใช่ตัวเลข ช่องว่าง กระเป๋าหายทั้งใบ) คืนจำนวนล่าสุดที่ถูกต้องจากสมุด ไม่มีในสมุดจึงเอาออก ของที่เกมไม่รู้จักเอาออก กระเป๋าโลกปัจจุบันที่เสียคืนทั้งใบ คืนจำนวนช่องที่เสีย ตัวซ่อมกระเป๋าใน game-core.js เรียกที่นี่ที่เดียว (เดิมลบทั้งช่อง ของผู้เล่นหาย) */
function ilMend(){let w=0;if(IL.on&&S.mw&&typeof S.mw==='object'&&!Array.isArray(S.mw)&&!ilMwOk(S.mw.bag)){const b=ilBag9(IL.ok9||(()=>true));if(b){S.mw.bag=b;w=1;try{bugLog('สมุดของ','ซ่อมกระเป๋าโลกปัจจุบัน คืนใบล่าสุดจากสมุด')}catch(e){}}}const bad=a=>!a||typeof a.id!=='string'||!I[a.id]||!ilOk(a.q)||a.q!==Math.floor(a.q),L=Array.isArray(S.inv)?S.inv:null;if(L&&!L.some(bad))return w;const g=IL.on&&IL.m instanceof Map?IL.m:new Map(),N=[],own={};let n=0,no=0;if(L)L.forEach(a=>{if(!bad(a))own[a.id]=(own[a.id]||0)+a.q});/* own ของชนิดเดียวกันที่ยังดีอยู่ในช่องอื่น คืนเฉพาะส่วนที่ขาด (B293-03) */
 (L||[...g.keys()].filter(id=>!id.startsWith('m.')).map(id=>({id,q:NaN}))).forEach(a=>{if(!bad(a)){N.push(a);return}n++;if(!a||typeof a.id!=='string'){no++;return}if(!I[a.id])return;const q=ilOk(a.q)?Math.floor(a.q):Math.floor((g.get(a.id)||0)-(own[a.id]||0));if(q>=1){a.q=q;own[a.id]=(own[a.id]||0)+q;N.push(a);IL.fix++}});
 if(no)g.forEach((q,id)=>{if(!id.startsWith('m.')&&I[id]&&!N.some(b=>b.id===id)&&!L.some(b=>b&&b.id===id)){N.push({id,q});IL.fix++}});/* ช่องที่ไม่เหลือแม้แต่ชื่อ ของที่อยู่ในสมุดแต่ไม่อยู่ในกระเป๋าคือชิ้นนั้น */
 S.inv=N;try{bugLog('สมุดของ','ซ่อมกระเป๋า '+Math.max(1,n)+' ช่อง')}catch(e){}if(IL.on)try{ilSync('fix')}catch(e){IL.err++}return Math.max(1,n)+w}
const ilAck=()=>{const C=window.__CSYNC,s=C?(+C.sv||0):Infinity;IL.sv.forEach(x=>{if(x[0]<=s){if(x[1]>IL.ak)IL.ak=x[1];if(!IL.pa)IL.pa=Date.now()}})};
function ilTrim(){ilAck();const now=Date.now(),Q=IL.q;if(IL.prev.length&&IL.pa&&now-IL.pa>ILKEEP)IL.prev=[];while(Q.length>1&&Q[0].n<=IL.ak&&(now-Q[0].t>ILKEEP||Q.length>ILCAP))Q.shift();
 while(Q.length>ILCAP){const a=Q.shift(),b=Q[0],k=(a.k||1)+(b.k||1);b.k=k;b.w='zc,'+k;b.c=1;a.d.forEach(x=>{const y=b.d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else b.d.push(x)});IL.cut++}}
const ilE=e=>e.n+':'+e.w+':'+(e.d.filter(x=>x[1]).map(x=>x[0]+(x[1]<0?'':'+')+x[1]).join('/')||'-')+(e.c>1?':'+e.c:'');
const ilStr=()=>['1',IL.ep,IL.bld,IL.n,ilFp(IL.m,false)+','+ilFp(IL.m,true),IL.q.map(ilE).join(';')].join('|');
/* ปิดยอดให้ตรงกับกระเป๋าตอนนี้แล้วคืนก้อน ถูกสั่งกลางกรอบ จดส่วนที่เกิดแล้วก่อน ก้อนที่ได้จึงตรงกับกระเป๋าเสมอ (ใช้ทั้งตอนเซฟและตอนเขียนสำเนา B289-02) */
function ilShut(){const fs=IL.fs;fs.forEach(F=>{if(F.L.length)ilPut(F.w,F.L.splice(0))});IL.fs=[];try{ilSync()}finally{IL.fs=fs}return [ilStr()].concat(IL.prev).join('~')}
/* เรียกจาก mnySeal ทุกครั้งที่เซฟ */
function ilSeal(){if(!IL.on)return;try{const s=ilShut();IL.sl=IL.n;IL.sv.push([+S.sv||0,IL.n]);if(IL.sv.length>60)IL.sv.shift();S.itm284=s}catch(e){IL.err++}}
function ilBoot(re){IL.prev=typeof S.itm284==='string'?S.itm284.split('~').filter(x=>x.length<20000&&ILRX.test(x)).slice(0,3):[];IL.m=ilRd();IL.tot=0;IL.m.forEach(q=>{IL.tot+=q});IL.ep=Date.now().toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0');IL.bld=ML.bld;IL.n=0;IL.sl=0;IL.q=[];IL.sv=[];IL.ak=0;IL.pa=0;IL.fs=[];IL.pn=[];IL.ix=new Map();IL.dp=typeof INVL==='object'&&INVL?INVL.dupe|0:0;IL.seen=new Set(S.giftSeen&&typeof S.giftSeen==='object'?Object.keys(S.giftSeen):[]);IL.xs=ilXs();ledFx(IL);IL.on=1;if(re)IL.re++}

//#endregion [game 000183]

//#region [game 002860] รอบ 284: เปิดสมุดของหลังเกมตั้งค่าเสร็จ และตัวกันตัวซ่อม 5 ตัว
/* ต่อท้ายสมุดเงิน: ของตั้งต้นและของที่ตัวซ่อมเติมให้เซฟเก่าตอนเริ่ม นับเป็นยอดตั้งต้น ไม่ใช่รายการ */
try{ilBoot(0)}catch(e){IL.err++;IL.on=0;try{bugLog('สมุดของ','เปิดไม่สำเร็จ '+((e&&e.message)||e))}catch(x){}}
{const N='สมุดของ',off=()=>{IL.on=0;IL.fs=[];IL.pn=[]};
 grd({id:'itm_on',n:N,off,chk:()=>!IL.on?'ไม่ได้เปิด':IL.fs.length&&Date.now()-(IL.fs[0].t||0)>5000?'กรอบรายการค้าง':'',fix:()=>{IL.fs.splice(0).forEach(F=>{if(F&&Array.isArray(F.L)&&F.L.length)ilPut(F.w,F.L)});if(!IL.on)ilBoot(1)}});
 grd({id:'itm_form',n:N,off,chk:()=>{if(!IL.on)return '';if(typeof IL.ep!=='string'||!/^[a-z0-9]{6,16}$/.test(IL.ep)||!Number.isInteger(IL.n)||IL.n<0||!(IL.m instanceof Map)||!Array.isArray(IL.q)||!Array.isArray(IL.prev)||!Array.isArray(IL.sv)||!Array.isArray(IL.fs)||!Array.isArray(IL.pn)||!(IL.ix instanceof Map))return 'โครงเสีย';if(IL.q.length>ILCAP+1)return 'รายการค้างเกินเพดาน';let p=0;for(const e of IL.q){if(!e||!Number.isInteger(e.n)||e.n<=p||e.n>IL.n||typeof e.w!=='string'||!Array.isArray(e.d)||!e.d.every(x=>x&&typeof x[0]==='string'&&Number.isFinite(x[1])))return 'รายการเสีย';p=e.n}return ''},fix:()=>ilBoot(1)});
 grd({id:'itm_sum',n:N,off,chk:()=>{if(!IL.on||!(IL.m instanceof Map))return '';let t=0,b='';IL.m.forEach((q,id)=>{t+=q;if(!(q>0))b=id});return b?'จำนวนของ '+b+' ในสมุดผิดปกติ':Math.abs(t-IL.tot)>1e-6*Math.max(1,t)?'จำนวนของรวมไม่ลงตัว':''},fix:()=>ilBoot(1)});
 grd({id:'itm_save',n:N,off,chk:()=>{if(!IL.on||!IL.sv.length)return '';const t=S.itm284;return typeof t==='string'&&ILRX.test(t.split('~')[0])&&t.split('|')[1]===IL.ep&&+t.split('|')[3]===IL.sl?'':'ก้อนในเซฟเสียหรือหาย'},fix:()=>{ilSeal();try{save()}catch(e){}}});
 grd({id:'itm_bag',n:N,chk:()=>!Array.isArray(S.inv)?'กระเป๋าไม่ใช่รายการ':S.inv.some(a=>!a||typeof a.id!=='string'||!ilOk(a.q))?'ช่องในกระเป๋าเสีย':S.mw&&typeof S.mw==='object'&&!ilMwOk(S.mw.bag)&&ilBag9(IL.ok9||(()=>true))?'กระเป๋าโลกปัจจุบันเสีย':'',fix:()=>{ilMend()}});
 let uk=0,ukT=0;CHK.push(()=>{const o=[];try{const now=Date.now();if(IL.unk>uk){uk=IL.unk;ukT=now}if(ukT&&now-ukT<1800000)o.push(N+': ของเปลี่ยนโดยไม่บอกที่มา ('+IL.lastX+')');if(IL.err>5)o.push(N+': ผิดพลาดสะสม '+IL.err+' ครั้ง');if(IL.cut>0)o.push(N+': รายการล้นจนต้องรวม')}catch(e){o.push(N+': ตัวตรวจพัง')}return o})}

//#endregion [game 002860]
