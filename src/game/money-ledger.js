// ===== money-ledger.js : สมุดบัญชีเงินของผู้เล่น และแกนกลางตัวกันตัวซ่อมฝั่งเกม (รอบ 278) =====
// เนื้อหา: mny() ทางเดียวที่เงินเปลี่ยนได้ (เหรียญทอง หินต่ำ หินกลาง หินสูง หินสุดยอด อีแปะ บาท) ทุกครั้งที่เงินเปลี่ยนจดหนึ่งรายการ บอกว่าเพราะอะไรและเปลี่ยนเท่าไร รายการติดไปกับเซฟ
//   เซิร์ฟเวอร์ (server/src/money.js) คิดยอดเองจากกติกาชุดเดียว (server/rules/money-rules.js) แล้วเทียบ รอบนี้เทียบเงียบๆ ไม่มีผลกับผู้เล่น
//   grd() ทะเบียนตัวกันและตัวซ่อมของทุกระบบที่เซิร์ฟเวอร์ตัดสิน ขาดตัวตรวจหรือตัวซ่อมอย่างใดอย่างหนึ่ง เกมไม่รับลงทะเบียนและฟ้องทันที
// ห้ามลบหรือแก้บรรทัด //#region //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000185] รอบ 278: สมุดบัญชีเงิน mny() ทางเดียวที่เงินเปลี่ยนได้ และทะเบียนตัวกันตัวซ่อม grd() | ML MLF MLN mny mnySeal mnyGood mlBoot mlSync GDL grd
/* ===== รอบ 278 (24 ธ.ค. 2569 ผู้บงการสั่งให้เซิร์ฟเวอร์ตัดสินทุกอย่างตามกฎเหล็กข้อ 21 เริ่มจากเงิน และทุกระบบต้องมีตัวกันและตัวซ่อมที่ใช้ได้จริง) =====
   ใช้: mny('รหัส,ค่า,ค่า',()=>{บรรทัดที่เปลี่ยนเงิน}) ห้ามเปลี่ยนเงินนอก mny (tools/moneyscan.js ตรวจทั้งเกมทุกครั้งก่อนลงเว็บ)
   ยอดเงินคิดที่เดิมทุกบาท สมุดบัญชีดูยอดก่อนและหลังแล้วจดส่วนต่าง จึงไม่มีทางทำให้ยอดเปลี่ยน ยกเว้นค่าเสีย (ไม่ใช่ตัวเลข) ซึ่งคืนเป็นยอดล่าสุดที่ถูกต้อง เดิมเงินทั้งกระเป๋ากลายเป็น 0
   รายการหนึ่งอยู่ในเซฟจนกว่าเซิร์ฟเวอร์ยืนยันรับเซฟแล้วอย่างน้อย 45 วินาที เผื่อเซิร์ฟเวอร์ล้มหลังรับเซฟแต่ก่อนลงบัญชี เซิร์ฟเวอร์อ่านซ้ำได้โดยไม่นับซ้ำ (เลขรอบเปิดเกมกับเลขลำดับไม่ซ้ำกัน)
   รูปของก้อนในเซฟ S.led278: 1|รอบเปิดเกม|รุ่นเกม|ยอดตั้งต้น 7 กระเป๋า|เลขรายการล่าสุด|ยอดหลังรายการล่าสุด|รายการ;รายการ แล้วต่อด้วย ~ ก้อนของรอบก่อนหน้าไม่เกิน 3 ก้อน
   หนึ่งรายการ: เลข:รหัส,ค่า:กระเป๋า+จำนวน_กระเป๋า-จำนวน:จำนวนครั้งที่รวม */
const MLF=['coin','gold','sm','sh','sx'],MLN=['เหรียญทอง','หินต่ำ','หินกลาง','หินสูง','หินสุดยอด','อีแปะ','บาท'],MLA=new Set(['pkc','pkg','pwkc','pwkg','luck']),MLCAP=150,MLKEEP=45000,MLRX=/^1\|[a-z0-9]{6,16}\|\d{0,16}\|[^|~"\\]{13,240}\|\d{1,12}\|[^|~"\\]{13,240}\|[^|~"\\]*$/;
const ML={on:0,ep:'',n:0,op:[0,0,0,0,0,0,0],b:[0,0,0,0,0,0,0],s:[0,0,0,0,0,0,0],q:[],prev:[],pa:0,sl:0,sv:[],ak:0,seen:null,tick:0,iv:0,fix:0,err:0,unk:0,cut:0,re:0,rec:0,last:'',lastX:'',bld:'',fd:'',w:[0,0,0,0,0,0,0]},MLS=[];window.__ML278=ML;
const mlOk=v=>typeof v==='number'&&v>=0&&v<1e300;/* NaN และ Infinity ไม่ผ่าน */
const mlRd=()=>{const z=(v,i)=>v==null?(ML.w[i]?NaN:0):v,w=(q,i)=>q&&typeof q==='object'&&!Array.isArray(q)?z(q.cash,i):null;return[z(S.coin,0),z(S.gold,1),z(S.sm,2),z(S.sh,3),z(S.sx,4),w(S.rj200,5),w(S.mw,6)]};/* null = ยังไม่มีกระเป๋านั้น / ช่องที่เคยมียอดแล้วหายไป นับเป็นค่าเสีย ไม่ใช่ 0 จะได้คืนยอดเดิม */
const mlHas=i=>{const o=i<5?S:i===5?S.rj200:S.mw;return !!o&&typeof o==='object'&&mlOk(o[i<5?MLF[i]:'cash'])};/* กระเป๋านี้มียอดจริงอยู่ในเซฟ ไม่ใช่ช่องว่างที่นับเป็น 0 */
const mlPut=(i,v)=>{if(i<5)S[MLF[i]]=v;else{const o=i===5?S.rj200:S.mw;if(o&&typeof o==='object')o.cash=v}};
const mlWhy=w=>{let t='';try{t=String(typeof w==='function'?w():w)}catch(e){ML.err++}t=t.replace(/[^A-Za-z0-9_.,@#+-]/g,'').slice(0,220);return /^[a-z][a-z0-9]{1,7}(,|$)/.test(t)?t:'zz'};
const mlCode=w=>w.split(',')[0];
/* จดหนึ่งรายการจากส่วนต่างของยอดก่อนและหลัง คืนจำนวนกระเป๋าที่เปลี่ยน */
function mlRec(why){const a=mlRd(),d=[];let w='';for(let i=0;i<7;i++){let v=a[i];if(!ML.w[i]&&mlHas(i))ML.w[i]=1;if(v===null||v===ML.b[i])continue;
  if(!mlOk(v)){const neg=typeof v==='number'&&v<0&&v>-1e300,g=neg?0:ML.b[i];w=w||mlWhy(why);mlPut(i,g);ML.fix++;try{bugLog('สมุดบัญชีเงิน','ยอด'+MLN[i]+(neg?'ติดลบ ปรับเป็น 0':'เสีย คืนเป็นยอดล่าสุดที่ถูกต้อง')+' รายการ '+mlCode(w))}catch(e){}v=g;if(v===ML.b[i])continue}
  d.push([i,v-ML.b[i]]);ML.b[i]=v}
 if(!d.length)return 0;w=w||mlWhy(why);d.forEach(x=>{ML.s[x[0]]+=x[1]});ML.rec++;ML.last=w;if(w==='zz'){ML.unk++;ML.lastX=d.map(x=>MLN[x[0]]).join(' ')}
 const Q=ML.q;if(MLA.has(mlCode(w)))for(let i=Q.length-1,j=0;i>=0&&j<8&&Q[i].n>ML.sl;i--,j++){const e=Q[i];if(e.w!==w)continue;d.forEach(x=>{const y=e.d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else e.d.push(x)});e.c++;return d.length}
 Q.push({n:++ML.n,w,d,c:1,t:Date.now()});mlTrim();return d.length}
/* เงินเปลี่ยนโดยไม่ผ่าน mny: ของขวัญจากผู้พัฒนา (ช่อง S.giftSeen บอกว่าเพิ่งรับใบไหน) คำสั่งผู้พัฒนา นอกนั้นจดเป็น zz และนับไว้ให้ตัวตรวจฟ้อง */
const mlExt=()=>{const g=S.giftSeen,L=g&&typeof g==='object'?Object.keys(g):[],nw=ML.seen?L.filter(k=>!ML.seen.has(k)):[];ML.seen=new Set(L);if(nw.length)return 'gift,'+nw.slice(-8).join('.');const fx=ledFx(ML);if(fx)return fx;try{if(isGM())return 'gm'}catch(e){}return 'zz'};
/* ผู้ดูแลกู้เซฟให้ (รอบ 289): เกมจดรหัสคำสั่งกู้ไว้ท้ายช่อง S.fixd ทันทีหลังคืนค่า รหัสใหม่ = เงินหรือของที่เพิ่งเปลี่ยนมาจากคำสั่งนั้น เซิร์ฟเวอร์จดไว้ตอนผู้ดูแลสั่งว่าคืนได้ไม่เกินเท่าไร (rules เหตุ sfx) L คือ ML หรือ IL */
function ledFx(L){const a=Array.isArray(S.fixd)?S.fixd:[],k=a.length?String(a[a.length-1]):'',o=L.fd;L.fd=k;return k&&k!==o?'sfx,'+k:''}
function mlSync(){if(ML.on&&!mlRec(MLS.length?MLS[MLS.length-1]:mlExt))ledFx(ML)}
/* รอบ 284: ของที่เข้าออกกระเป๋าระหว่างคำสั่งนี้ จดเป็นรายการเดียวด้วยเหตุเดียวกับเงิน (กรอบ ilOpen ilClose ใน item-ledger.js) */
function mny(why,fn){const F=ilOpen(why);if(ML.on)try{mlSync()}catch(e){ML.err++}MLS.push(why);try{return fn()}finally{MLS.pop();if(ML.on)try{mlRec(why)}catch(e){ML.err++}try{ilClose(F)}catch(e){IL.err++}}}
const mnyGood=i=>ML.on&&ML.w[i]&&mlOk(ML.b[i])?ML.b[i]:null;/* ยอดล่าสุดที่ถูกต้องของกระเป๋าที่ i ใช้กู้ค่าเสีย สมุดบัญชียังไม่เปิด หรือไม่เคยเห็นยอดจริงของกระเป๋านี้ คืน null */
/* เซิร์ฟเวอร์ยืนยันรับเซฟเลขไหนแล้ว (__CSYNC.sv) = ได้รับทุกรายการที่ติดไปกับเซฟนั้น ไม่มีตัวซิงก์ (เล่นไม่ออนไลน์) ถือว่ารับแล้ว */
const mlAck=()=>{const C=window.__CSYNC,s=C?(+C.sv||0):Infinity;ML.sv.forEach(x=>{if(x[0]<=s){if(x[1]>ML.ak)ML.ak=x[1];if(!ML.pa)ML.pa=Date.now()}})};
function mlTrim(){mlAck();const now=Date.now(),Q=ML.q;if(ML.prev.length&&ML.pa&&now-ML.pa>MLKEEP)ML.prev=[];while(Q.length>1&&Q[0].n<=ML.ak&&(now-Q[0].t>MLKEEP||Q.length>MLCAP))Q.shift();
 while(Q.length>MLCAP){const a=Q.shift(),b=Q[0],k=(a.k||1)+(b.k||1);b.k=k;b.w='zc,'+k;b.c=1;a.d.forEach(x=>{const y=b.d.find(z=>z[0]===x[0]);if(y)y[1]+=x[1];else b.d.push(x)});ML.cut++}}/* เกินเพดาน: รวมสองรายการเก่าสุดเป็นรายการเดียว ยอดยังลงตัว รายละเอียดหายจึงนับไว้ */
const mlE=e=>e.n+':'+e.w+':'+e.d.map(x=>x[0]+(x[1]<0?'':'+')+x[1]).join('_')+(e.c>1?':'+e.c:'');
const mlStr=()=>['1',ML.ep,ML.bld,ML.op.join(','),ML.n,ML.b.join(','),ML.q.map(mlE).join(';')].join('|');
/* เรียกจาก save() ก่อนแปลงเซฟเป็นข้อความทุกครั้ง: ปิดยอดให้ตรงกับเซฟก้อนนี้ */
function mnySeal(){ilSeal();if(!ML.on)return;try{mlSync();ML.sl=ML.n;ML.sv.push([+S.sv||0,ML.n]);if(ML.sv.length>60)ML.sv.shift();S.led278=[mlStr()].concat(ML.prev).join('~')}catch(e){ML.err++}}
/* เปิดสมุดบัญชีรอบใหม่ ยอดตั้งต้น = ยอดตอนนี้ ก้อนของรอบก่อนติดไปด้วยจนเซิร์ฟเวอร์รับแล้ว / เซฟที่ยอดเงินเสีย (กลายเป็นค่าว่าง) แต่ก้อนเก่าในเซฟเดียวกันบอกยอดล่าสุดไว้ กู้คืนจากก้อนนั้น */
function mlBoot(re){const old=typeof S.led278==='string'?S.led278.split('~').filter(x=>x.length<20000&&MLRX.test(x)).slice(0,3):[],lb=old.length?old[0].split('|')[5].split(',').map(Number):null;
 const raw=[S.coin,S.gold,S.sm,S.sh,S.sx];raw.forEach((v,i)=>{if(mlOk(v))return;const g=re&&mlOk(ML.b[i])?ML.b[i]:lb&&lb.length===7&&mlOk(lb[i])?lb[i]:0;S[MLF[i]]=g;if(g>0){ML.fix++;try{bugLog('สมุดบัญชีเงิน','เปิดเกมแล้วยอด'+MLN[i]+'เสีย คืนจากยอดล่าสุดในสมุดบัญชี')}catch(e){}}});
 try{ML.bld=String(+((document.querySelector('meta[name="ipo-build"]')||{}).content||0)||'')}catch(e){ML.bld=''}
 const a=mlRd().map((v,i)=>v===null?0:mlOk(v)?v:(re&&mlOk(ML.b[i])?ML.b[i]:0));
 ML.ep=Date.now().toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0');ML.op=a.slice();ML.b=a.slice();ML.s=[0,0,0,0,0,0,0];ML.n=0;ML.sl=0;ML.q=[];ML.sv=[];ML.ak=0;ML.pa=0;ML.prev=old;ML.seen=new Set(S.giftSeen&&typeof S.giftSeen==='object'?Object.keys(S.giftSeen):[]);ledFx(ML);ML.on=1;ML.t0=Date.now();if(re)ML.re++;for(let i=0;i<7;i++)if(mlHas(i))ML.w[i]=1}
const mlTimer=()=>{try{clearInterval(ML.iv)}catch(e){}ML.tick=Date.now();ML.iv=setInterval(()=>{ML.tick=Date.now();try{mlSync()}catch(e){ML.err++}try{ilSync()}catch(e){IL.err++}},1000)};
/* ===== รอบ 289: ความคืบหน้าล่าสุดที่อยู่แค่ในเครื่องนี้ =====
   เกมเก็บสำเนาทั้งเซฟไว้ในเครื่องทุก 15 วินาที (คีย์ ipo_ug75 พร้อมลายเซ็น และสมุดที่ปิดยอดตรงกับตอนนั้น) เซฟที่โหลดมาเก่ากว่าสำเนาได้ เช่นเซฟหลักในเครื่องหาย หรือเซฟท้ายๆ ไปไม่ถึงเซิร์ฟเวอร์
   ใช้สำเนาแทนได้เมื่อพิสูจน์ได้ครบ: ลายเซ็นถูก  สมุดเงินและสมุดของในสำเนาเดินต่อจากสมุดในเซฟที่โหลดมาครบทุกเลขลำดับ  เงินและกระเป๋าของสำเนาเท่ากับเซฟที่โหลดมาบวกรายการเหล่านั้นพอดี
   ใช้ทั้งก้อนหรือไม่ใช้เลย ไม่เอาสองเซฟมาผสมกัน ของที่จ่ายไปแล้วจึงไม่กลับมา ของที่ได้มาแล้วไม่หาย และเซิร์ฟเวอร์ตรวจรายการที่ขาดไปได้ทุกรายการ (ก้อนของรอบก่อนติดไปกับเซฟแรก)
   ประกาศแบบ function และไม่ใช้ค่าคงที่ของไฟล์นี้ เพราะ game-core.js เรียกตอนอ่านเซฟ ก่อนส่วนนี้ทำงาน */
function ledNext(h,t,ni,li){/* ก้อนใน t ต่อจากก้อน h ครบทุกเลขไหม คืนรายการที่เพิ่มมา ไม่ครบคืน null  ni ช่องเลขล่าสุด li ช่องรายการ */
 const H=String(h||'').split('~')[0].split('|'),P=String(t||'').split('~').slice(0,4).map(x=>x.split('|')),j=P.findIndex(p=>p[1]===H[1]),L=[];if(H.length<=li||j<0)return null;
 for(let i=j;i>=0;i--){let n=i===j?+H[ni]:0;if(P[i].length<=li||!(+P[i][ni]>=n))return null;for(const e of P[i][li]?P[i][li].split(';'):[]){const k=parseInt(e);if(i===j&&k<=+H[ni])continue;if(k!==n+1)return null;n=k;L.push(e.split(':'))}if(n!==+P[i][ni])return null}return L}
function ledWal(o){const z=v=>v==null?0:+v,w=q=>q&&typeof q==='object'?z(q.cash):0;return[z(o.coin),z(o.gold),z(o.sm),z(o.sh),z(o.sx),w(o.rj200),w(o.mw)]}
function ledWhy(l,o){/* คืนข้อความว่างเมื่อสำเนา o เดินต่อจากเซฟ l จริง */
 const near=(a,b)=>Math.abs(a-b)<=1e-3+Math.abs(a)*1e-9,M=ledNext(l.led278,o.led278,4,6),T=ledNext(l.itm284,o.itm284,3,5);if(!M)return 'สมุดเงินไม่ต่อกัน';if(!T)return 'สมุดของไม่ต่อกัน';
 const w=ledWal(l),v=ledWal(o),b=String(o.led278).split('|')[5].split(',').map(Number);for(const e of M)for(const x of (e[2]||'').split('_'))w[+x[0]]+=Number(x.slice(1));if(!w.every((q,i)=>near(q,v[i])&&near(q,b[i])))return 'เงินไม่เท่ากับสมุด';
 const g=ilBag(l),h=ilBag(o);for(const e of T)for(const x of e[2]==='-'?[]:e[2].split('/')){const i=x.search(/[+-]/),k=x.slice(0,i);g.set(k,(g.get(k)||0)+Number(x.slice(i)))}for(const k of new Set([...g.keys(),...h.keys()]))if(!near(g.get(k)||0,h.get(k)||0))return 'กระเป๋าไม่เท่ากับสมุด';
 return ilFp(h,false)+','+ilFp(h,true)===String(o.itm284).split('|')[4]?'':'ลายนิ้วกระเป๋าไม่ตรง'}
function ledPick(l){const R=window.__LPK289={use:0,why:'',sv:0,to:0};try{const K=window.__KEY||'ipo1',raw=localStorage.getItem('ipo_ug75|'+K);if(!raw)return null;const o=JSON.parse(raw);if(!okSave(o))return null;R.sv=Math.floor(+l.sv||0);R.to=Math.floor(+o.sv||0);if(!(R.to>R.sv))return null;
  const F=q=>Array.isArray(q.fixd)?q.fixd:[];if(F(l).some(id=>!F(o).includes(id)))return null;/* เซฟที่โหลดมาเพิ่งถูกผู้ดูแลกู้ให้ */if(Math.floor(+o.step||0)<Math.floor(+l.step||0)){R.why='ขั้นพลังต่ำกว่า';return null}
  if(sgSt99(raw)!=='ok'){R.why='ลายเซ็นไม่ตรง';return null}R.why=ledWhy(l,o);if(!R.why){R.use=1;return o}try{if(!localStorage.getItem(K+'_bak2'))localStorage.setItem(K+'_bak2',raw)}catch(e){}/* ต่อกันไม่ได้ เก็บไว้ให้ระบบสำรองส่งขึ้นเซิร์ฟเวอร์ ผู้ดูแลกู้ได้ */return null}catch(e){R.why='อ่านสำเนาไม่ได้ '+((e&&e.message)||e);return null}}
/* เขียนสำเนา: ปิดยอดสมุดให้ตรงกับตอนนี้โดยไม่จดว่าเซิร์ฟเวอร์ได้รับแล้ว (ต่างจาก mnySeal) */
function ledCopy(){const z={};if(ML.on){mlSync();z.led278=[mlStr()].concat(ML.prev).join('~')}if(IL.on)z.itm284=ilShut();const o=Object.assign({},S,z);delete o.ck;delete o.dev;delete o.chat;delete o.snap;const b=JSON.stringify(o);return b.slice(0,-1)+',"ck":"'+sg99(b)+'"}'}
/* ===== ทะเบียนตัวกันและตัวซ่อมของระบบที่เซิร์ฟเวอร์ตัดสิน (ผู้บงการสั่ง 24 ธ.ค. 2569 "ทุกอย่างเลย ต้องมีตัวกันตัวซ่อม แล้วต้องรัดกุมด้วย") =====
   grd({id,n,chk,fix,off}) chk คืนข้อความว่างเมื่อปกติ คืนข้อความเมื่อเสีย / fix ซ่อม แล้วระบบตรวจซ้ำเองว่าหายจริง / off (ไม่มีก็ได้) ปิดระบบนั้นอย่างปลอดภัยเมื่อซ่อมไม่หาย 3 ครั้งติดกัน เกมเล่นต่อได้
   ทุกตัวต้องมีข้อทดสอบที่แกล้งทำให้เสียแล้วดูว่าจับได้และซ่อมหายจริงใน tools/tests-r209/r278/t_led278.js (ชุดทดสอบไล่รายชื่อจากทะเบียนนี้เอง ขาดตัวไหนตก) */
const GDL=[];window.__GDL278=GDL;
function grd(o){if(!o||!/^[a-z0-9_]{3,16}$/.test(o.id||'')||!o.n||typeof o.chk!=='function'||typeof o.fix!=='function'||GDL.some(g=>g.id===o.id)){GDL.badReg=(GDL.badReg||0)+1;try{bugLog('ตัวกันตัวซ่อม','ลงทะเบียนไม่ครบหรือซ้ำ '+(o&&o.id))}catch(e){}return false}GDL.push(Object.assign({bad:0,hit:0,ok:0,offT:0},o));return true}
const gdMsg=g=>{try{return String(g.chk()||'')}catch(e){return 'ตัวตรวจพัง '+((e&&e.message)||e)}};
function gdRun(fx){GDL.forEach(g=>{if(g.offT)return;const m=gdMsg(g);if(!m){g.bad=0;return}g.hit++;g.lastM=m;try{g.fix()}catch(e){}const m2=gdMsg(g);if(!m2){g.ok++;g.bad=0;if(fx)fx.push(['gd_'+g.id,g.n+': '+m+' ซ่อมแล้ว']);return}
  if(++g.bad>=3){g.offT=Date.now();try{if(g.off)g.off()}catch(e){}try{bugLog('ตัวกันตัวซ่อม',g.n+' ซ่อมไม่หาย 3 ครั้ง '+(g.off?'ปิดระบบนี้ให้เกมเล่นต่อได้':'หยุดซ่อม')+': '+m2)}catch(e){}}})}
CHK.push(()=>{const o=[];try{if(GDL.badReg)o.push('ตัวกันตัวซ่อม: ลงทะเบียนไม่ครบ '+GDL.badReg+' ตัว');GDL.forEach(g=>{if(g.offT)o.push(g.n+': ปิดอยู่เพราะซ่อมไม่หาย');else{const m=gdMsg(g);if(m)o.push(g.n+': '+m)}})}catch(e){o.push('ตัวกันตัวซ่อม: ตัวตรวจพัง')}return o});
(window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{gdRun(fx)}catch(e){}});
(window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!GDL.length)is.push('ตัวกันตัวซ่อม: ไม่มีระบบไหนลงทะเบียน');GDL.forEach(g=>{const m=gdMsg(g);if(m)is.push(g.n+': '+m)})}catch(e){is.push('ตัวกันตัวซ่อม: ตรวจตอนเริ่มไม่สำเร็จ')}});

//#endregion [game 000185]

//#region [game 002850] รอบ 278: เปิดสมุดบัญชีเงินหลังเกมตั้งค่าเสร็จ และตัวกันตัวซ่อม 5 ตัวของสมุดบัญชี
/* ต้องเป็นส่วนท้ายของเกม: ค่าเงินที่ระบบอื่นตั้งตอนเริ่ม (เงินตั้งต้น เติมช่องให้เซฟเก่า) นับเป็นยอดตั้งต้น ไม่ใช่รายการ */
try{mlBoot(0);mlTimer()}catch(e){ML.err++;ML.on=0;try{bugLog('สมุดบัญชีเงิน','เปิดไม่สำเร็จ '+((e&&e.message)||e))}catch(x){}}
{const tol=v=>1e-6+Math.abs(v)*1e-9,N='สมุดบัญชีเงิน',off=()=>{ML.on=0;try{clearInterval(ML.iv)}catch(e){}};let lastG=Date.now(),wakeT=0;
 /* ทั้งหน้าเกมหยุดไปพร้อมกัน (เช็คลิสต์ข้อ 42) ไม่ใช่ตัวนับของสมุดบัญชีเสีย พับจอแล้วเบราว์เซอร์ปลุกนาทีละครั้ง ตัวตรวจถูกเรียกหลายครั้งในการปลุกครั้งเดียวก่อนตัวนับได้เดิน จึงเริ่มนับ 12 วินาทีใหม่จากตอนที่หน้าเกมตื่น (B284-08) */
 grd({id:'led_on',n:N,off,chk:()=>{const now=Date.now();if(now-lastG>8000)wakeT=now;lastG=now;return !ML.on?'ไม่ได้เปิด':now-Math.max(ML.tick,wakeT)>12000?'ตัวนับหยุดเดิน':''},fix:()=>{if(!ML.on)mlBoot(1);mlTimer()}});
 grd({id:'led_form',n:N,off,chk:()=>{const ok7=a=>Array.isArray(a)&&a.length===7&&a.every(mlOk);if(!ML.on)return '';if(typeof ML.ep!=='string'||!/^[a-z0-9]{6,16}$/.test(ML.ep)||!Number.isInteger(ML.n)||ML.n<0||!ok7(ML.op)||!ok7(ML.b)||!Array.isArray(ML.q)||!Array.isArray(ML.prev)||!Array.isArray(ML.sv)||!Array.isArray(ML.s)||ML.s.length!==7)return 'โครงเสีย';
   if(ML.q.length>MLCAP+1)return 'รายการค้างเกินเพดาน';let p=0;for(const e of ML.q){if(!e||!Number.isInteger(e.n)||e.n<=p||e.n>ML.n||typeof e.w!=='string'||!Array.isArray(e.d)||!e.d.every(x=>x&&x[0]>=0&&x[0]<7&&Number.isFinite(x[1])))return 'รายการเสีย';p=e.n}return ''},fix:()=>{if(!Array.isArray(ML.b)||ML.b.length!==7)ML.b=[0,0,0,0,0,0,0];mlBoot(1)}});
 grd({id:'led_sum',n:N,off,chk:()=>{if(!ML.on)return '';const i=ML.b.findIndex((v,k)=>Math.abs(ML.op[k]+ML.s[k]-v)>tol(v)*Math.max(1,ML.rec));return i<0?'':'ยอด'+MLN[i]+'ไม่ลงตัว'},fix:()=>mlBoot(1)});
 grd({id:'led_save',n:N,off,chk:()=>{if(!ML.on||!ML.sv.length)return '';const t=S.led278;return typeof t==='string'&&MLRX.test(t.split('~')[0])&&t.split('|')[1]===ML.ep&&+t.split('|')[4]===ML.sl?'':'ก้อนในเซฟเสียหรือหาย'},fix:()=>{mnySeal();try{save()}catch(e){}}});
 grd({id:'led_wal',n:N,chk:()=>{const a=mlRd(),i=a.findIndex(v=>v!==null&&!mlOk(v));return i<0?'':'ยอด'+MLN[i]+'ไม่ใช่ตัวเลขที่ถูกต้อง'},fix:()=>{if(ML.on)mlRec('zf');else mlRd().forEach((v,i)=>{if(v!==null&&!mlOk(v))mlPut(i,0)})}});
 let uk=0,ukT=0;CHK.push(()=>{const o=[];try{const now=Date.now();if(ML.unk>uk){uk=ML.unk;ukT=now}if(ukT&&now-ukT<1800000)o.push(N+': เงินเปลี่ยนโดยไม่บอกที่มา ('+ML.lastX+')');if(ML.err>5)o.push(N+': ผิดพลาดสะสม '+ML.err+' ครั้ง');if(ML.cut>0)o.push(N+': รายการล้นจนต้องรวม')}catch(e){o.push(N+': ตัวตรวจพัง')}return o})}

//#endregion [game 002850]
