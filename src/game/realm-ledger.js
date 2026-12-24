// ===== realm-ledger.js : สมุดความก้าวหน้าของผู้เล่น ขั้นพลังและแต้มฝึกฝน (รอบ 286) =====
// เนื้อหา: xpg() ทางเดียวที่ขั้นพลัง (S.step) และแต้มฝึกฝน (S.exp) เปลี่ยนได้ ทุกครั้งที่เปลี่ยนจดหนึ่งรายการ บอกว่าเพราะอะไรและเปลี่ยนเท่าไร รายการติดไปกับเซฟ
//   เซิร์ฟเวอร์ (server/src/realm.js) คิดเองจากกติกาชุดเดียว (server/rules/realm-rules.js) แล้วเทียบ รอบนี้เทียบเงียบๆ ไม่มีผลกับผู้เล่น
//   คัดลอกโครงจากสมุดบัญชีเงินรอบ 278 (money-ledger.js) ต่างกันที่สมาธิและการฆ่าอสูรเกิดถี่ จึงพักรวมไว้ก่อนแล้วจดเป็นช่วงละไม่เกิน 45 วินาที ตัวกันตัวซ่อมลงทะเบียนกลาง grd() ตัวเดียวกัน
// ห้ามลบหรือแก้บรรทัด //#region //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000187] รอบ 286: สมุดความก้าวหน้า xpg() ทางเดียวที่ขั้นพลังและแต้มฝึกฝนเปลี่ยนได้ เปิดทันทีหลังอ่านเซฟ | RL RLN xpg xpgSeal xpgGood rlBoot rlSync
/* ===== รอบ 286 (24 ธ.ค. 2569 ผู้บงการสั่ง 16:30 ให้ทำเรื่องทะลวงขั้นต่อจากเรื่องเงินตามกฎเหล็กข้อ 21) =====
   ใช้: xpg('รหัส,ค่า,ค่า',()=>{บรรทัดที่เปลี่ยน S.step หรือ S.exp}) ห้ามเปลี่ยนสองค่านี้นอก xpg (tools/realmscan.js ตรวจทั้งเกมทุกครั้งก่อนลงเว็บ)
   ค่าคิดที่เดิมทุกแต้ม สมุดดูค่าก่อนและหลังแล้วจดส่วนต่าง จึงไม่มีทางทำให้ค่าเปลี่ยน ยกเว้นค่าเสีย (ไม่ใช่ตัวเลข) ซึ่งคืนเป็นค่าล่าสุดที่ถูกต้อง เดิมกลายเป็น 0
   เปิดก่อนส่วนอื่นของเกม เพราะแต้มเปลี่ยนตั้งแต่ตอนเริ่มได้ (นั่งสมาธิตอนไม่อยู่ ออกจากเกมกลางทัณฑ์สายฟ้า)
   รหัสที่เกิดถี่ (RLA) พักรวมใน RL.pd ก่อน ครบ 45 วินาที หรือมีรายการแบบอื่นเข้ามา จึงให้เลขลำดับ ส่วนที่พักอยู่ติดไปกับเซฟทุกครั้ง ปิดเกมกลางทางไม่หาย เปิดเกมรอบถัดไปให้เลขลำดับแทน (rlClose)
   รูปของก้อนในเซฟ S.led286: 1|รอบเปิดเกม|รุ่นเกม|ขั้น,แต้มตอนเปิด|เลขรายการล่าสุด|ขั้น,แต้มหลังรายการล่าสุด|รายการ;รายการ|ส่วนที่พักอยู่;... แล้วต่อด้วย ~ ก้อนของรอบก่อนหน้าไม่เกิน 3 ก้อน
   หนึ่งรายการ: เลข:รหัส,ค่า:ส่วนต่างขั้น,ส่วนต่างแต้ม:จำนวนครั้งที่รวม   ส่วนที่พักอยู่: รหัส,ค่า:ส่วนต่างขั้น,ส่วนต่างแต้ม:จำนวนครั้ง */
const RLN=['ขั้นพลัง','แต้มฝึกฝน'],RLK=['step','exp'],RLA=new Set(['med','kill','kpet','kfol','kfor','kpw','xpb','hms']),RLCAP=120,RLKEEP=45000,RLGAP=45000,RLPMAX=12,RLRX=/^1\|[a-z0-9]{6,16}\|\d{0,16}\|[^|~"\\;:]{3,60}\|\d{1,12}\|[^|~"\\;:]{3,60}\|[^|~"\\]*\|[^|~"\\]*$/;
const RL={on:0,ep:'',n:0,op:[0,0],b:[0,0],c:[0,0],s:[0,0],q:[],pd:[],pt:0,prev:[],pa:0,sl:0,sv:[],ak:0,seen:null,tick:0,iv:0,fix:0,err:0,unk:0,cut:0,re:0,rec:0,last:'',lastX:'',bld:'',w:[0,0],mx:[0,0]},RLS=[];window.__RL286=RL;
const rlOk=(v,i)=>typeof v==='number'&&v>=0&&v<1e300&&(i===1||(Number.isInteger(v)&&v<R.length));/* NaN Infinity และขั้นนอกตารางไม่ผ่าน */
const rlRd=()=>RLK.map((k,i)=>S[k]==null?(RL.w[i]?NaN:0):S[k]);/* ช่องที่เคยมีค่าแล้วหายไป นับเป็นค่าเสีย ไม่ใช่ 0 จะได้คืนค่าเดิม */
const rlWhy=w=>{let t='';try{t=String(typeof w==='function'?w():w)}catch(e){RL.err++}t=t.replace(/[^A-Za-z0-9_.,@#+-]/g,'').slice(0,120);return /^[a-z][a-z0-9]{1,7}(,|$)/.test(t)?t:'zz'};
const rlCode=w=>w.split(',')[0];
/* ให้เลขลำดับส่วนที่พักอยู่ เรียงตามที่เกิดก่อน แล้วจึงเป็นรายการจริง */
function rlFlush(){if(!RL.pd.length)return;const now=Date.now();RL.pd.forEach(e=>{RL.q.push({n:++RL.n,w:e.w,d:e.d,c:e.c,t:now})});RL.pd=[]}
function rlAdd(w,d){if(RLA.has(rlCode(w))){const e=RL.pd.find(z=>z.w===w);if(e){e.d[0]+=d[0];e.d[1]+=d[1];e.c++;return}if(!RL.pd.length)RL.pt=Date.now();RL.pd.push({w,d:d.slice(),c:1});return}
 rlFlush();RL.q.push({n:++RL.n,w,d,c:1,t:Date.now()});RL.c=RL.b.slice();rlTrim()}
/* จดหนึ่งรายการจากส่วนต่างของค่าก่อนและหลัง คืน 1 เมื่อมีอะไรเปลี่ยน */
function rlRec(why){const a=rlRd(),d=[0,0];let w='',ch=0;for(let i=0;i<2;i++){let v=a[i];if(!RL.w[i]&&rlOk(S[RLK[i]],i))RL.w[i]=1;if(v===RL.b[i])continue;
  if(!rlOk(v,i)){const neg=i===1&&typeof v==='number'&&v<0&&v>-1e300,g=neg?0:RL.b[i];w=w||rlWhy(why);S[RLK[i]]=g;RL.fix++;try{bugLog('สมุดความก้าวหน้า',RLN[i]+(neg?'ติดลบ ปรับเป็น 0':'เสีย คืนเป็นค่าล่าสุดที่ถูกต้อง')+' รายการ '+rlCode(w))}catch(e){}v=g;if(v===RL.b[i])continue}
  d[i]=v-RL.b[i];ch=1}
 if(!ch)return 0;w=w||rlWhy(why);for(let i=0;i<2;i++)if(d[i]){RL.b[i]=S[RLK[i]];RL.s[i]+=d[i];RL.mx[i]=Math.max(RL.mx[i],Math.abs(RL.b[i]),Math.abs(d[i]))}RL.rec++;RL.last=w;if(w==='zz'){RL.unk++;RL.lastX=RLN.filter((x,i)=>d[i]).join(' ')}
 rlAdd(w,d);return 1}
/* เปลี่ยนโดยไม่ผ่าน xpg: ของขวัญจากผู้พัฒนา (ช่อง S.giftSeen บอกว่าเพิ่งรับใบไหน) คำสั่งผู้พัฒนา (สองทางนี้อยู่ในไฟล์หวงห้าม) นอกนั้นจดเป็น zz และนับไว้ให้ตัวตรวจฟ้อง */
const rlExt=()=>{const g=S.giftSeen,L=g&&typeof g==='object'?Object.keys(g):[],nw=RL.seen?L.filter(k=>!RL.seen.has(k)):[];RL.seen=new Set(L);if(nw.length)return 'gift,'+nw.slice(-4).join('.');try{if(isGM())return 'gm'}catch(e){}return 'zz'};
function rlSync(){if(RL.on)rlRec(RLS.length?RLS[RLS.length-1]:rlExt)}
function xpg(why,fn){if(!RL.on)return fn();try{rlSync()}catch(e){RL.err++}RLS.push(why);try{return fn()}finally{RLS.pop();try{rlRec(why)}catch(e){RL.err++}}}
const xpgGood=i=>RL.on&&RL.w[i]&&rlOk(RL.b[i],i)?RL.b[i]:null;/* ค่าล่าสุดที่ถูกต้อง 0 ขั้นพลัง 1 แต้มฝึกฝน ใช้กู้ค่าเสีย สมุดยังไม่เปิดหรือไม่เคยเห็นค่าจริง คืน null */
/* เซิร์ฟเวอร์ยืนยันรับเซฟเลขไหนแล้ว (__CSYNC.sv) = ได้รับทุกรายการที่ติดไปกับเซฟนั้น เก็บต่ออีก 45 วินาทีเผื่อเซิร์ฟเวอร์ล้มหลังรับเซฟแต่ก่อนลงสมุด */
const rlAck=()=>{const C=window.__CSYNC,s=C?(+C.sv||0):Infinity;RL.sv.forEach(x=>{if(x[0]<=s){if(x[1]>RL.ak)RL.ak=x[1];if(!RL.pa)RL.pa=Date.now()}})};
function rlTrim(){rlAck();const now=Date.now(),Q=RL.q;if(RL.prev.length&&RL.pa&&now-RL.pa>RLKEEP)RL.prev=[];while(Q.length>1&&Q[0].n<=RL.ak&&(now-Q[0].t>RLKEEP||Q.length>RLCAP))Q.shift();
 while(Q.length>RLCAP){const a=Q.shift(),b=Q[0],k=(a.k||1)+(b.k||1);b.k=k;b.w='zc,'+k;b.c=1;b.d=[a.d[0]+b.d[0],a.d[1]+b.d[1]];RL.cut++}}/* เกินเพดาน: รวมสองรายการเก่าสุดเป็นรายการเดียว ผลรวมยังลงตัว */
const rlE=e=>e.w+':'+e.d.join(',')+(e.c>1?':'+e.c:''),rlStr=()=>['1',RL.ep,RL.bld,RL.op.join(','),RL.n,(RL.pd.length?RL.c:RL.b).join(','),RL.q.map(e=>e.n+':'+rlE(e)).join(';'),RL.pd.map(rlE).join(';')].join('|');
/* เรียกจาก save() ก่อนแปลงเซฟเป็นข้อความทุกครั้ง: ปิดค่าให้ตรงกับเซฟก้อนนี้ */
function xpgSeal(){if(!RL.on)return;try{rlSync();RL.sl=RL.n;RL.sv.push([+S.sv||0,RL.n]);if(RL.sv.length>60)RL.sv.shift();S.led286=[rlStr()].concat(RL.prev).join('~')}catch(e){RL.err++}}
/* ก้อนของรอบก่อนที่ยังมีส่วนพักค้างอยู่: ให้เลขลำดับแทน แล้วปิดค่าให้ตรง รูปผิดคืนก้อนเดิม */
function rlClose(t){const f=t.split('|');if(f.length!==8||!f[7])return t;const c=f[5].split(',').map(Number);let n=+f[4];const o=[];for(const e of f[7].split(';')){const a=e.split(':'),d=(a[1]||'').split(',').map(Number);if(a.length<2||d.length!==2||!d.every(Number.isFinite))return t;o.push((++n)+':'+e);c[0]+=d[0];c[1]+=d[1]}
 f[4]=String(n);f[5]=c.join(',');f[6]=(f[6]?f[6]+';':'')+o.join(';');f[7]='';return f.join('|')}
/* เปิดสมุดรอบใหม่ ค่าตั้งต้น = ค่าตอนนี้ ก้อนของรอบก่อนติดไปด้วยจนเซิร์ฟเวอร์รับแล้ว / เซฟที่ค่าเสียแต่ก้อนในเซฟเดียวกันบอกค่าล่าสุดไว้ กู้คืนจากก้อนนั้น */
function rlBoot(re){const old=typeof S.led286==='string'?S.led286.split('~').filter(x=>x.length<12000&&RLRX.test(x)).slice(0,3):[];if(old.length)old[0]=rlClose(old[0]);
 const lb=old.length?old[0].split('|')[5].split(',').map(Number):null;RLK.forEach((k,i)=>{const bad=i===0&&!re&&window.__STEP286===1;if(rlOk(S[k],i)&&!bad)return;const g=re&&rlOk(RL.b[i],i)?RL.b[i]:lb&&lb.length===2&&rlOk(lb[i],i)?lb[i]:0;S[k]=g;if(g>0){RL.fix++;setTimeout(()=>{try{bugLog('สมุดความก้าวหน้า','เปิดเกมแล้ว'+RLN[i]+'เสีย คืนจากค่าล่าสุดในสมุด')}catch(e){}},4000)}});
 try{RL.bld=String(+((document.querySelector('meta[name="ipo-build"]')||{}).content||0)||'')}catch(e){RL.bld=''}
 const a=[S.step,S.exp];RL.ep=Date.now().toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0');RL.op=a.slice();RL.b=a.slice();RL.c=a.slice();RL.s=[0,0];RL.mx=a.slice();RL.rec=0;RL.n=0;RL.sl=0;RL.q=[];RL.pd=[];RL.pt=0;RL.sv=[];RL.ak=0;RL.pa=0;RL.prev=old;RL.seen=new Set(S.giftSeen&&typeof S.giftSeen==='object'?Object.keys(S.giftSeen):[]);RL.on=1;RL.t0=Date.now();RL.w=[1,1];if(re)RL.re++}
const rlTimer=()=>{try{clearInterval(RL.iv)}catch(e){}RL.tick=Date.now();RL.iv=setInterval(()=>{RL.tick=Date.now();try{rlSync();if(RL.pd.length&&(RL.tick-RL.pt>=RLGAP||RL.pd.length>RLPMAX)){rlFlush();RL.c=RL.b.slice();rlTrim()}}catch(e){RL.err++}},1000)};
try{rlBoot(0)}catch(e){RL.err++;RL.on=0;try{bugLog('สมุดความก้าวหน้า','เปิดไม่สำเร็จ '+((e&&e.message)||e))}catch(x){}}

//#endregion [game 000187]

//#region [game 002870] รอบ 286: ตัวจับเวลาของสมุดความก้าวหน้า และตัวกันตัวซ่อม 5 ตัว
if(RL.on)rlTimer();
{const N='สมุดความก้าวหน้า',tol=i=>(1e-6+RL.mx[i]*2e-15)*Math.max(1,RL.rec),/* เศษทศนิยมโตตามแต้มสูงสุดที่เคยมีในรอบนี้ ไม่ใช่แต้มตอนนี้ */two=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite),off=()=>{RL.on=0;try{clearInterval(RL.iv)}catch(e){}},wOk=w=>typeof w==='string'&&/^[a-z][a-z0-9]{1,7}(,|$)/.test(w);let lastG=Date.now(),frzG=0;
 grd({id:'rlm_on',n:N,off,chk:()=>{const now=Date.now(),gap=now-lastG;lastG=now;if(!RL.on)return 'ไม่ได้เปิด';if(gap>8000||gap<0)frzG=now;if(frzG&&now-frzG<15000)return '';/* ทั้งหน้าเกมหยุดไปพร้อมกัน (เช็คลิสต์ข้อ 42) */return now-RL.tick>12000?'ตัวนับหยุดเดิน':''},fix:()=>{if(!RL.on)rlBoot(1);rlTimer()}});
 grd({id:'rlm_form',n:N,off,chk:()=>{if(!RL.on)return '';if(typeof RL.ep!=='string'||!/^[a-z0-9]{6,16}$/.test(RL.ep)||!Number.isInteger(RL.n)||RL.n<0||![RL.op,RL.b,RL.c,RL.s,RL.mx].every(two)||!Array.isArray(RL.q)||!Array.isArray(RL.pd)||!Array.isArray(RL.prev)||!Array.isArray(RL.sv))return 'โครงเสีย';if(RL.q.length>RLCAP+1||RL.pd.length>RLPMAX*4)return 'รายการค้างเกินเพดาน';
   let p=0;for(const e of RL.q){if(!e||!Number.isInteger(e.n)||e.n<=p||e.n>RL.n||!wOk(e.w)||!two(e.d))return 'รายการเสีย';p=e.n}return RL.pd.every(e=>e&&wOk(e.w)&&two(e.d)&&e.c>=1)?'':'ส่วนที่พักอยู่เสีย'},fix:()=>{if(!two(RL.b))RL.b=[rlOk(S.step,0)?S.step:0,rlOk(S.exp,1)?S.exp:0];rlBoot(1)}});
 grd({id:'rlm_sum',n:N,off,chk:()=>{if(!RL.on)return '';for(let i=0;i<2;i++){if(!(Math.abs(RL.op[i]+RL.s[i]-RL.b[i])<=tol(i)))return RLN[i]+'ไม่ลงตัว';if(RL.pd.length&&Math.abs(RL.pd.reduce((a,e)=>a+e.d[i],RL.c[i])-RL.b[i])>tol(i))return RLN[i]+'ส่วนที่พักอยู่ไม่ลงตัว'}return ''},fix:()=>rlBoot(1)});
 grd({id:'rlm_save',n:N,off,chk:()=>{if(!RL.on||!RL.sv.length)return '';const t=S.led286,f=typeof t==='string'?t.split('~')[0].split('|'):[];return RLRX.test(String(t).split('~')[0])&&f[1]===RL.ep&&+f[4]===RL.sl?'':'ก้อนในเซฟเสียหรือหาย'},fix:()=>{xpgSeal();try{save()}catch(e){}}});
 grd({id:'rlm_val',n:N,chk:()=>{const a=rlRd(),i=a.findIndex((v,k)=>!rlOk(v,k));return i<0?'':RLN[i]+'ไม่ใช่ค่าที่ถูกต้อง'},fix:()=>{if(RL.on)rlRec('zf');else RLK.forEach((k,i)=>{if(!rlOk(S[k],i))S[k]=0})}});
 let uk=0,ukT=0,eb=0,en=0;/* eb ผิดพลาดที่ซ่อมไปแล้ว en จำนวนครั้งที่เปิดสมุดใหม่เพราะผิดพลาดสะสม */const erN=()=>RL.err-eb;CHK.push(()=>{const o=[];try{const now=Date.now();if(RL.unk>uk){uk=RL.unk;ukT=now}if(ukT&&now-ukT<1800000)o.push(N+': เปลี่ยนโดยไม่บอกที่มา ('+RL.lastX+')');if(erN()>5)o.push(N+': ผิดพลาดสะสม '+erN()+' ครั้ง');if(RL.cut>0)o.push(N+': รายการล้นจนต้องรวม')}catch(e){o.push(N+': ตัวตรวจพัง')}return o});
 /* ผิดพลาดสะสม: ปิดยอดลงเซฟแล้วเปิดสมุดรอบใหม่ ไม่เกิน 3 ครั้งต่อการเปิดเกม เกินนั้นตัวตรวจฟ้องค้างไว้ ไม่วนซ่อม */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(!RL.on||erN()<=5||en>=3)return;en++;xpgSeal();rlBoot(1);rlTimer();eb=RL.err;fx.push(['rlm_err',N+': ผิดพลาดสะสม เปิดสมุดรอบใหม่แล้ว'])}catch(e){}});
 /* ตอนเริ่ม: ก้อนที่จะส่งต้องอ่านกลับได้ ส่วนที่พักของรอบก่อนต้องปิดยอดได้ ค่าเสียต้องไม่ผ่าน */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const t='1|abcdef12|1|3,100|2|3,160|1:gm:3,0;2:eatx,jujube,1:0,60|med,z,3,60:0,5:2',c=rlClose(t),f=c.split('|');if(!RLRX.test(t)||!RLRX.test(c)||f[4]!=='3'||f[5]!=='3,165'||f[7]!=='')is.push(N+': ปิดยอดก้อนของรอบก่อนไม่ได้');if(rlOk(NaN,1)||rlOk(-1,0)||rlOk(R.length,0)||rlOk(1.5,0)||!rlOk(0,0)||!rlOk(0.5,1))is.push(N+': แยกค่าเสียไม่ถูก');if(RL.on&&!RLRX.test(rlStr()))is.push(N+': ก้อนที่จะส่งเสียรูป')}catch(e){is.push(N+': ตรวจตอนเริ่มพัง '+((e&&e.message)||e))}})}

//#endregion [game 002870]
