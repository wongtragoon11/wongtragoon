// ===== world-system.js : โลก แผนที่ และการเดินทาง =====
// เนื้อหา: การหาเขต zoneAt ปีนเขา สิ่งกีดขวางและทางเดิน วงเวทย์เคลื่อนย้าย เขตปลอดภัย การขยายแผนที่ เมืองหลวง ดินแดนใจกลาง สำนักใหญ่ทวีปจูเชว่ ถ้ำพำนักและคฤหาสน์ เรือและเรือเหาะ ประตู ดาวเหรินเจียน
// กฎที่ต้องเคารพ: แผนที่นอกอาคารกว้างยาวไม่ต่ำกว่า 400 ถึง 500 ช่อง พิกัดเป็นบวกทั้งหมด
// ไฟล์นี้เป็นชิ้นส่วนของเกม แก้เฉพาะจุดแล้วรัน node build.js เพื่อประกอบเข้า index.html ห้ามลบหรือแก้บรรทัด //#region และ //#endregion เลขลำดับคือลำดับการทำงานจริงในเกม

//#region [game 000030] PWSAFE187
var PWSAFE187=null;
//#endregion [game 000030]

//#region [game 000160] รอบที่ 77: ดินแดนใจกลาง 62 โซนอยู่ท้ายตาราง Z ไกลจากแผนที่เดิม (x และ y ตั้งแต่ 2900… | zIn zoneAt arenaZone inArenaAt inArena
/* รอบที่ 77: ดินแดนใจกลาง 62 โซนอยู่ท้ายตาราง Z ไกลจากแผนที่เดิม (x และ y ตั้งแต่ 29000) หาโซนแบบข้ามช่วงนั้นเมื่อจุดอยู่แผนที่เดิม และหาในช่วงนั้นก่อนเมื่อจุดอยู่ไกล ผลเหมือนหาเรียงทั้งตารางทุกประการ (โซนห้ามทับกัน) แต่เร็วขึ้น */
const zIn=(z,x,y)=>x>=z.r[0]&&x<=z.r[2]&&y>=z.r[1]&&y<=z.r[3];
const zoneAt=(x,y)=>{const N=window.__NLZ;if(!N||!N.length)return Z.find(z=>zIn(z,x,y));const L=N.length;let i0=N.i0;if(Z[i0]!==N[0]||Z[i0+L-1]!==N[L-1]){i0=N.i0=Z.indexOf(N[0]);if(i0<0||Z[i0+L-1]!==N[L-1])return Z.find(z=>zIn(z,x,y))}
 if(x>=N.x0&&y>=N.y0)for(let i=0;i<L;i++){if(zIn(N[i],x,y))return N[i]}
 for(let i=0;i<i0;i++){if(zIn(Z[i],x,y))return Z[i]}for(let i=i0+L;i<Z.length;i++){if(zIn(Z[i],x,y))return Z[i]}return undefined};
/* รอบที่ 11: สนามประลองผู้เล่นจริง = ห้องภายในอาคาร ลานประลองยุทธ์ (โซน bd_arena กว้าง 40 ยาว 22 สร้างตอนเริ่มเกมโดยระบบอาคาร) ใครอยู่ในห้องนี้เป็นศัตรูกันหมด */
const arenaZone=()=>Z.find(z=>z.id==='bd_arena')||null;
const inArenaAt=(x,y)=>{try{const a=arenaZone();return !!a&&zoneAt(x,y)===a}catch(e){return false}};
const inArena=()=>inArenaAt(S.x,S.y);

//#endregion [game 000160]

//#region [game 000220] ปีนเขา: Page Up ปีนขึ้น Page Down ปีนลง (ปุ่มเดียวกันกด Shift ค้างไว้ = เพิ่มลดเสียง… | PEAKS WALLH,ALT_MAX heightAt peakAt altFix
/* ===== ปีนเขา: Page Up ปีนขึ้น Page Down ปีนลง (ปุ่มเดียวกันกด Shift ค้างไว้ = เพิ่มลดเสียงดนตรี) =====
   S.alt = ชั้นที่ปีนอยู่ 0 = ยืนบนพื้น (เซฟเก่าไม่มีค่านี้ เริ่มที่ 0)
   heightAt(x,y) = ภูเขาหรือหน้าผาตรงช่องนั้นสูงกี่ชั้น 0 = พื้นราบ ปีนไม่ได้
   PEAKS = ภูเขารูปกรวย {z โซน, n ชื่อ, x y ช่องยอดเขา, h ความสูงที่ยอด (ชั้น), r รัศมีตีนเขา (ก้าว)} ยอดเขาเป็นช่องเดียวตรงกลาง ห่างยอดออกไปยิ่งเตี้ยลง
    เนินเขาหินครามหลังหมู่บ้าน = ที่ฝึกปีนเขาของผู้เล่นใหม่ (เขตปลอดภัย) / เทือกเขาอสูรบรรพกาลมี 3 ยอด
   หุบเขาหมาป่าวายุ: สองแถวริมเหนือและริมใต้เป็นผาหินสูง WALLH ชั้น
   พื้นราบเสมอ: รอบจุดเชื่อมโยง ร้าน ผู้คน ตาน้ำวิญญาณ 3 ก้าว, รอบถิ่นบอส 8 ก้าว, ริมขอบเทือกเขา 3 ก้าว
   ขณะเกาะอยู่สูงกว่าพื้น (S.alt>0)
    เดินไปช่องที่ภูเขาเตี้ยกว่าชั้นที่อยู่ไม่ได้ (หน้าผา) ต้องปีนลงก่อน เดินอัตโนมัติหยุด
    อสูรบนพื้นโจมตีไม่ถึง อสูรที่บินได้ยังโจมตีได้ ใช้วิชาโจมตีไม่ได้เพราะมือต้องเกาะหิน (รักษาตัวและเกราะปราณใช้ได้)
   ขี่กระบี่เหาะ ตาย หรือถูกย้ายไปที่อื่น ชั้นที่ปีนจะปรับตามภูเขาตรงนั้นทันที (altFix) ไม่มีทางค้างลอยกลางอากาศ ตามกฎเหล็กหมวด 3 */
const PEAKS=[{z:'v',n:'เนินเขาหินคราม',x:240,y:232,h:3,r:9},
 {z:'m',n:'เขาตะวันตก',x:3283,y:272,h:4,r:9},{z:'m',n:'เขาอสูรบรรพกาล',x:3305,y:264,h:6,r:11},{z:'m',n:'เขาตะวันออก',x:3318,y:278,h:5,r:9}];
const WALLH=2,ALT_MAX=9;
function heightAt(x,y){const z=zoneAt(x,y);if(!z||z.inn)return 0;const id=z.id;
 if(W.some(w=>w.z===id&&!w.hill&&Math.abs(w.x-x)<=3&&Math.abs(w.y-y)<=3))return 0;/* w.hill = จุดเชิงเขาสำหรับเดินไปฝึกปีน ไม่ทำให้พื้นรอบตัวราบ */
 if(z.boss&&Math.hypot(z.boss[1]-x,z.boss[2]-y)<8)return 0;
 let h=0;if(id==='w'&&(x<=z.r[0]+1||x>=z.r[2]-1))h=WALLH;/* รอบที่ 9: หุบเขากว้าง 500 ผาสูงอยู่ริมตะวันตกและตะวันออก ทางเหนือใต้เปิดโล่ง */
 for(const p of PEAKS){if(p.z!==id)continue;const d=Math.hypot(p.x-x,p.y-y);if(d<p.r){const v=Math.floor(p.h*(1-d/p.r)+1e-9);if(v>h)h=v}}
 if(h&&/^(m|ma|mp)$/.test(id)&&(x-z.r[0]<3||z.r[2]-x<3||y-z.r[1]<3||z.r[3]-y<3))return 0;
 return Math.min(ALT_MAX,h)}
/* ภูเขาที่ช่องนี้เป็นส่วนหนึ่ง (ลูกที่สูงที่สุดตรงนั้น) ผาหินริมหุบเขาคืนค่า wall:1 */
function peakAt(x,y){const z=zoneAt(x,y);if(!z)return null;let b=null,bh=0;
 for(const p of PEAKS){if(p.z!==z.id)continue;const d=Math.hypot(p.x-x,p.y-y);if(d<p.r){const v=Math.floor(p.h*(1-d/p.r)+1e-9);if(v>bh){bh=v;b=p}}}
 if(!b&&heightAt(x,y)>0)return{n:'ผาหินริมหุบเขา',h:WALLH,wall:1};return b}
/* ปรับชั้นที่ปีนให้ตรงกับภูเขาตรงที่ยืนจริง (หลังวาร์ป ตาย ขี่กระบี่) คืนค่าชั้นปัจจุบัน */
function altFix(){if(!(S.alt>0))return 0;if(S.fl){S.alt=0;return 0}const h=heightAt(S.x,S.y);if(S.alt>h)S.alt=h;return S.alt}
/* บอกทางไปทางขึ้นเขาที่ใกล้ที่สุด (ค้นรอบตัว 12 ก้าว ถ้าไม่เจอบอกภูเขาที่ใกล้ที่สุดในโลก) */
function slopeHint(){let b=null,bd=1e9;for(let dy=-12;dy<=12;dy++)for(let dx=-12;dx<=12;dx++){const d=Math.hypot(dx,dy);if(d<bd&&heightAt(S.x+dx,S.y+dy)>0){bd=d;b=[dx,dy]}}
 if(b){const p=peakAt(S.x+b[0],S.y+b[1]);return 'ทางขึ้น'+(p?p.n:'เขา')+'ที่ใกล้ที่สุดอยู่ '+rel(b[0],b[1])}
 let q=null,qd=1e9;PEAKS.forEach(p=>{const d=Math.hypot(p.x-S.x,p.y-S.y);if(d<qd){qd=d;q=p}});if(!q)return '';
 const zc=zoneAt(S.x,S.y),w=W.find(x=>x.hill===q.n);
 if(zc&&zc.id===q.z)return 'ภูเขาที่ใกล้ที่สุดคือ'+q.n+' ยอดเขาอยู่ '+rel(q.x-S.x,q.y-S.y)+(w?' กด M แล้วเลือก '+w.n+' เพื่อเดินไปอัตโนมัติ':'');
 return 'ภูเขาที่ใกล้ที่สุดคือ'+q.n+' ใน'+((Z.find(z=>z.id===q.z)||{}).n||'')+' ห่างประมาณ '+Math.round(qd)+' ก้าว'}
let climbT=0;
/* ปีน 1 ชั้นต่อการกด 1 ครั้ง (กดซ้ำได้ทุก 0.25 วินาที) d=1 ขึ้น d=-1 ลง */
function climbStep(d){const n=Date.now();if(n-climbT<250)return;climbT=n;
 if(S.fl)return say(d>0?'ขี่กระบี่เหาะอยู่ ไม่ต้องปีน กด X ลงก่อน':'ขี่กระบี่เหาะอยู่ กด X ลงก่อน');
 const a=altFix(),h=heightAt(S.x,S.y),p=peakAt(S.x,S.y);
 if(d<0){if(a<=0){sfx('climbno');return say('ยืนอยู่บนพื้นแล้ว'+(h>0?' ตรงนี้ปีนขึ้นได้ กด Page Up':''))}
  S.alt=a-1;S.med=false;walk=false;sfx('climbdn');return say(S.alt?'ปีนลง ชั้นที่ '+S.alt:'ปีนลงถึงพื้นแล้ว')}
 if(h<=0){sfx('climbno');return say('ตรงนี้เป็นพื้นราบ ไม่มีอะไรให้ปีน '+slopeHint())}
 if(a>=h){sfx('climbno');if(p&&!p.wall&&a===p.h)return say('อยู่บนยอด'+p.n+'แล้ว สูง '+p.h+' ชั้น');
  return say('ตรงนี้ปีนได้สูงสุดชั้นที่ '+h+(p&&!p.wall?' ยอด'+p.n+' สูง '+p.h+' ชั้น '+rel(p.x-S.x,p.y-S.y):''))}
 S.alt=a+1;S.med=false;walk=false;sfx('climbup');
 if(p&&!p.wall&&S.alt===p.h&&S.x===p.x&&S.y===p.y){sfx('summit');return say('ถึงยอด'+p.n+' สูง '+p.h+' ชั้น')}
 say('ปีนขึ้น ชั้นที่ '+S.alt+(S.alt<h?' ปีนต่อได้อีก '+(h-S.alt)+' ชั้น':' สุดทางปีนแล้ว'))}
/* บอกเมื่อเดินถึงเชิงเขา (บนพื้น ไม่เกิน 1 ครั้งต่อ 30 วินาทีต่อภูเขาหนึ่งลูก) และเมื่อเดินบนเขาแล้วถึงช่องที่ปีนสูงขึ้นได้อีก px py = ช่องก่อนก้าว */
const CLN={};
function climbNote(px,py){try{const h=heightAt(S.x,S.y),h0=heightAt(px,py),p=peakAt(S.x,S.y);
 if(S.alt>0){if(h>S.alt&&h0<=S.alt)say(p&&!p.wall&&S.x===p.x&&S.y===p.y?'ยอด'+p.n+'อยู่ตรงนี้ กด Page Up ปีนขึ้นยอด':'ตรงนี้ปีนสูงขึ้นได้อีก '+(h-S.alt)+' ชั้น กด Page Up');return}
 if(h>0&&h0<=0){const k=p?p.n:'',n=Date.now();if(n-(CLN[k]||0)>30000){CLN[k]=n;say('ถึงเชิง'+(p?p.n:'เขา')+' ปีนขึ้นได้ กด Page Up')}}}catch(e){}}
/* ตัวตรวจเบื้องหลัง CHK ของการปีนเขา */
CHK.push(()=>{const o=[];
 if(S.alt!=null&&(!Number.isInteger(S.alt)||S.alt<0||S.alt>ALT_MAX))o.push('ปีนเขา: ค่าชั้นความสูงผิดปกติ');
 else if(S.alt>0){if(S.fl)o.push('ปีนเขา: ปีนเขาอยู่พร้อมกับขี่กระบี่เหาะ');if(S.alt>heightAt(S.x,S.y))o.push('ปีนเขา: ชั้นที่ปีนสูงกว่าภูเขาตรงนั้น')}
 PEAKS.forEach(p=>{const z=zoneAt(p.x,p.y);if(!z||z.id!==p.z)o.push('ปีนเขา: ยอด'+p.n+' อยู่นอกเขต');else if(heightAt(p.x,p.y)!==p.h)o.push('ปีนเขา: ความสูงยอด'+p.n+' ไม่ตรงกับที่ตั้งไว้')});
 return o});

//#endregion [game 000220]

//#region [game 000390] window.__MPLM= mapPlaces
/* ===== actions ===== */
/* สถานที่ที่ล็อกเป้าได้ในเมนู M ของเขต z: ไม่รวมจุดสังเกต (lm) เขตที่เดินต่อเนื่องกัน (open) รวมสถานที่ของทุกเขตที่ต่อกัน */
window.__MPLM=w=>!!(w&&(w.pso||w.pwact==='lair'||(/^(mj\d|bd_mr)/.test(String(w.z))&&(w.mja!=null||w.mjt!=null||w.mjc))));/* รอบ 149: ถ้ำราชันอสูรโลกใบเล็กมีคำบรรยาย lm แต่เป็นสถานที่ที่ต้องไปได้ เดิมเมนู M จึงไม่มีถ้ำให้ล็อกเป้า *//* รอบที่ 82: ในดินแดนลับ ย่าน จุดสมบัติ และใจกลาง เป็นสถานที่ ล็อกเป้าด้วย M ได้ */function mapPlaces(z){if(!z)return[];const op=!!z.open;return W.filter(w=>(z.mw&&window.__MW&&window.__MW.mapOk?window.__MW.mapOk(w):!w.ci)&&/* รอบ 218: ในโลกปัจจุบันแยกข้างในกับข้างนอกอาคาร (รอบ 217 ไม่รวมของในคอนโด) */(!w.lm||window.__MPLM(w))&&(w.z===z.id||(op&&Z.some(a=>a.id===w.z&&a.open))))}/* สำนักส่วนตัวของผู้เล่นอื่น (pso) เป็นสถานที่ ล็อกเป้าได้ แม้มีข้อความจุดสังเกตติดอยู่ด้วย */

//#endregion [game 000390]

//#region [game 000720] รอบ 206: สิ่งของหรือสถานที่ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ ไม่ใช่ของคน (ผู้บง… | OBJRX objPt objHint window.__OBJPT= mkSolid
const OBJRX=/^(poi_|zb_|csseal)|^(nlquest|sr82|cstask|csshop|csmed|cslib|paltreas|paltrib|hlaltar|sgdoor|rjgv|rjgc|rjwell|rjleaf|rjwood|rjfish|rjclay|rjpeach|rjbloom|rjcocoon|rjherb|rjmkt|rjtea)$/; const objPt=w=>!!w&&(w.obj===1||OBJRX.test(String(w.npc||''))); const objHint=w=>/\(กด Enter/.test(String(w.n||''))?'':' กด Enter เพื่อดูหรือใช้งาน'; window.__OBJPT={objPt,objHint,OBJRX};/* รอบ 206: สิ่งของหรือสถานที่ ได้ประโยคชนและประโยคเดินถึงของสิ่งของ ไม่ใช่ของคน (ผู้บงการสั่ง) *//* รอบที่ 83: ชาวนคร (fk) หลีกทางให้ เดินผ่านได้ เดินอัตโนมัติไม่หยุดเพราะชาวนครเดินมาขวาง *//* รอบที่ 75: ผู้อาวุโสและศิษย์ (fo) ไม่ขวางทางเดิน เดินทะลุได้ ส่วน Enter คุยยังใช้ npcAt */
/* รอบที่ 15: ตัวอาคารตัน — ทุกอาคารที่เข้าด้วย Enter มีรอยเท้า (SOLID) กว้างยาวเท่าห้องข้างใน เดินทะลุไม่ได้ ต้องเดินอ้อมไปที่ประตู พิกัดโลกไม่ซ้ำกันระหว่างโซน จึงตรวจด้วย x y อย่างเดียว */
const mkSolid=(n,d,w,h,fc,id)=>({n,d,w,h,fc,id,get x0(){return this.d.x-(this.w>>1)},get x1(){return this.x0+this.w-1},get y0(){return this.fc==='S'?this.d.y-this.h:this.d.y+1},get y1(){return this.fc==='S'?this.d.y-1:this.d.y+this.h},get door(){return[this.d.x,this.d.y]}});/* รอยเท้าอาคารผูกกับตัวประตู (W) ประตูเลื่อนไปไหนรอยเท้าเลื่อนตาม */
const SOLID=[];const solidAt=(x,y)=>SOLID.find(s=>x>=s.x0&&x<=s.x1&&y>=s.y0&&y<=s.y1);
function segHitsSolid(ax,ay,bx,by){return SOLID.some(s=>{let t0=0,t1=1;const dx=bx-ax,dy=by-ay,X0=s.x0-.5,X1=s.x1+.5,Y0=s.y0-.5,Y1=s.y1+.5;for(const [p,q] of [[-dx,ax-X0],[dx,X1-ax],[-dy,ay-Y0],[dy,Y1-ay]]){if(p===0){if(q<0)return false}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return true})}
function swPath(tx,ty,z0){const m=60,bx0=Math.min(S.x,tx)-m,bx1=Math.max(S.x,tx)+m,by0=Math.min(S.y,ty)-m,by1=Math.max(S.y,ty)+m,W2=bx1-bx0+1;if(W2*(by1-by0+1)>200000)return null;
 const sol9=SOLID.filter(s=>!(s.x1<bx0||s.x0>bx1||s.y1<by0||s.y0>by1)),np9=new Set();W.forEach(w=>{if(w&&w.npc&&!w.fo&&!w.fk&&w.z===z0.id&&w.x>=bx0&&w.x<=bx1&&w.y>=by0&&w.y<=by1)np9.add(w.x+','+w.y)});const ok=(x,y)=>{if(x<bx0||x>bx1||y<by0||y>by1||x<0||y<0)return false;const q=zoneAt(x,y);if(q!==z0)return false;for(const s of sol9)if(x>=s.x0&&x<=s.x1&&y>=s.y0&&y<=s.y1)return false;return!np9.has(x+','+y)};/* รอบที่ 83: เดิมตรวจทุกช่องด้วยการค้นทั้งตาราง SOLID และ W ทำให้เกมค้างจนเสียงดับตอนเริ่มเดินอัตโนมัติ ตอนนี้กรองเฉพาะในกรอบครั้งเดียว */
 const key=(x,y)=>(y-by0)*W2+(x-bx0),prev=new Map(),sk=key(S.x,S.y),tOK=ok(tx,ty);prev.set(sk,-1);const qu=[[S.x,S.y]];let hd=0,end=null;
 while(hd<qu.length&&hd<120000){const [x,y]=qu[hd++];if(tOK?(x===tx&&y===ty):Math.max(Math.abs(x-tx),Math.abs(y-ty))<=1){end=key(x,y);break}
  for(let i=0;i<8;i++){const nx=x+DX[i],ny=y+DY[i];if(!ok(nx,ny))continue;const k=key(nx,ny);if(prev.has(k))continue;prev.set(k,key(x,y));qu.push([nx,ny])}}
 if(end===null)return null;const ks=[];for(let k=end;k!==sk&&k!==-1&&k!==undefined;k=prev.get(k))ks.push(k);ks.reverse();const out=[];let px=S.x,py=S.y;
 for(const k of ks){const x=bx0+(k%W2),y=by0+Math.floor(k/W2);out.push([x-px,y-py]);px=x;py=y}return out}
function swNext(g){try{const z0=zoneAt(S.x,S.y);if(!z0||!g||solidAt(S.x,S.y))return null;
 if(g.pth&&g.pth.length){const st=g.pth[0];if(g.pthAt===S.x+','+S.y){const nx=S.x+st[0],ny=S.y+st[1],q=zoneAt(nx,ny);if(q===z0&&!solidAt(nx,ny)&&!npcBlk(nx,ny,q)){g.pth.shift();g.pthAt=nx+','+ny;return st}}g.pth=null}
 if(!Number.isFinite(g.x)||!Number.isFinite(g.y)||zoneAt(g.x,g.y)!==z0||!segHitsSolid(S.x,S.y,g.x,g.y))return null;
 const p=swPath(g.x,g.y,z0);if(!p||!p.length)return null;g.pth=p;const st=g.pth.shift();g.pthAt=(S.x+st[0])+','+(S.y+st[1]);return st}catch(e){return null}}
function solidDoorHint(sb){try{const dx=sb.door[0]-S.x,dy=sb.door[1]-S.y,i=((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8;return DN[i]+' ห่าง '+Math.max(Math.abs(dx),Math.abs(dy))+' ก้าว'}catch(e){return 'ไม่ทราบ'}}

//#endregion [game 000720]

//#region [game 000900] boatTrip boatUse
function boatTrip(id){const d=I[id],now=Date.now();if(BT18.on)return say('เรือเหาะกำลังเดินทางอยู่');if(now<BT18.cd)return say('เรือเหาะเพิ่งเดินทางมา พักเครื่องอีก '+Math.ceil((BT18.cd-now)/1000)+' วินาที');
 const here=zoneAt(S.x,S.y),L=((window.__T11&&window.__T11.DEST)||[]).filter(e=>{const z=zoneAt(e.x,e.y);return z&&z.id===e.id&&(z.min||0)<=d.far&&(z.min||0)<=S.step&&(!here||z.id!==here.id)});
 if(!L.length)return say('ไม่มีปลายทางที่เรือลำนี้ไปได้');
 menu('เดินทางด้วย'+shortN(id)+' ไปที่ไหน',L.map(e=>({t:e.t,e})),{ent:x=>{mode='play';mn=null;const e=x.e;
  if(!(S.boat===id&&S.fl))return say('ต้องอยู่บนเรือเหาะก่อน');const need=d.burn*d.tt*10;if(bfOf(id)<need)return say('หินวิญญาณในเรือไม่พอ ต้องใช้ '+priceTxt(need)+' มี '+priceTxt(bfOf(id)));bfSet(id,bfOf(id)-need);BT18.on=1;walk=false;snd18('whoosh',.8);snd18('creaktree',.6,.3);mp18('tpo');say('เรือเหาะออกเดินทางไป '+e.t+' ใช้เวลา '+d.tt+' วินาที');
  setTimeout(()=>{BT18.on=0;if(!(S.hp>0)||TB.on||!(S.boat===id&&S.fl))return say('การเดินทางด้วยเรือเหาะถูกยกเลิก');
   posAllow(3000);if(CAST.on)castCancel('เดินทางด้วยเรือเหาะ');S.x=e.x;S.y=e.y;S.alt=0;walk=false;PEND=null;target=null;posNote();BT18.cd=Date.now()+30000;snd18('creaktree',.7);snd18('tp_in',.5,.2);mp18('tpin');say('เรือเหาะถึง '+e.t+' แล้ว กด X ลงจากเรือ');try{render()}catch(x){}},d.tt*1000)}})}
function boatUse(id){const d=I[id];if(!d)return;if(!(S.boat===id&&S.fl)&&window.__SHIP)return window.__SHIP.menu(id);
 if(S.boat===id&&S.fl)return menu(shortN(id)+' หินวิญญาณในเรือ '+priceTxt(bfOf(id))+' บินได้อีก '+bfTime(id),[{t:'เดินทางไกลด้วยเรือเหาะ ใช้หิน '+priceTxt(d.burn*d.tt*10),a:'go'},{t:'เติมหินวิญญาณ',a:'fill'},{t:'นั่งหรือลุกจากหางเสือ (ปุ่ม D)',a:'sit'},{t:'ลงจอด',a:'off'}],{ent:x=>{mode='play';mn=null;if(x.a==='sit'&&window.__DRV)return window.__DRV.sit();if(x.a==='thr'&&window.__SHIP&&window.__SHIP.thr)return window.__SHIP.thr();if(x.a==='off')return A.fly();if(x.a==='fill')return bfFill(id);return boatTrip(id)}});
 if(!(S.boat===id&&S.fl)&&!d._pick){return menu(shortN(id)+' หินวิญญาณในเรือ '+priceTxt(bfOf(id))+' บินได้อีก '+bfTime(id),[{t:'ขึ้นเรือเหาะ',a:'on'},{t:'เติมหินวิญญาณ',a:'fill'}],{ent:x=>{mode='play';mn=null;if(x.a==='fill')return bfFill(id);d._pick=1;try{boatUse(id)}finally{d._pick=0}}})}
 if(!(bfOf(id)>0))return menu('ในเรือไม่มีหินวิญญาณ ต้องเติมก่อน',[{t:'เติมหินวิญญาณ',a:'fill'},{t:'ยกเลิก',a:'x'}],{ent:x=>{mode='play';mn=null;if(x.a==='fill')return bfFill(id)}});
 if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด ขึ้นเรือเหาะหนีไม่ได้');if(!(S.hp>0))return;
 const z=zoneAt(S.x,S.y);if(!z||/^bd_/.test(z.id)||z.id==='ps_in'||z.inn)return say('ในอาคารปล่อยเรือเหาะไม่ได้ ออกไปที่โล่งก่อน');
 if(altFix()>0)return say('เกาะหน้าผาอยู่ ลงถึงพื้นก่อนจึงปล่อยเรือเหาะได้');
 if(CAST.on)castCancel('ขึ้นเรือเหาะ');S.boat=id;S.fl=true;S.alt=0;S.med=false;walk=false;LEV18=0;flyFx(true);snd18('creaktree',.75,.1);snd18('whoosh',.5);
 say('ขึ้น'+shortN(id)+'แล้ว บินได้อีก '+bfTime(id)+hintS('boat1','กด X ลงจากเรือ ใช้เรือจากกระเป๋าอีกครั้งเพื่อเติมหินหรือเดินทางไกล',''))}

//#endregion [game 000900]

//#region [game 001000] tele warpTo
const tele=(x,y,msg)=>{posAllow();if(CAST.on)castCancel();S.x=x;S.y=y;posNote();S.alt=0;S.med=false;walk=false;PEND=null;mode='play';sfx('cast');say(msg)};
const warpTo=(label,x,y,cost,minStep)=>({t:label+(cost?' ค่าตั๋ว '+cost+' หินกลาง':' (ฟรี)'),f:()=>{if(TB.on)return say('กำลังรับทัณฑ์สายฟ้า เคลื่อนย้ายไม่ได้');if(S.step<minStep)return say('ระดับยังไม่ถึง ต้องถึง '+realmName(minStep));const go=()=>{const _d=(zoneAt(x,y)||!window.__SH16)?[0,0]:window.__SH16(x,y),X=x+_d[0],Y=y+_d[1];tele(X,Y,'เคลื่อนย้ายสู่ '+(zoneAt(X,Y)||{n:''}).n)};if(!cost)return go();const pv=mn;payMenu(cost*100,'ตั๋วเคลื่อนย้าย',go,()=>{if(mode==='menu'&&pv){mn=pv;say(pv.t+' '+pv.items[pv.i].t,1)}},'warp,'+cost)}});

//#endregion [game 001000]

//#region [game 001060] [รวมจากไฟล์แพตช์ 12] PATCH 11 (เพิ่มต่อท้าย) วงเวทย์เคลื่อนย้ายทุกเมืองใกล้จุดมาถึง,… | nsT,nsV npcSafe

/* ===== [รวมจากไฟล์แพตช์ 12] PATCH 11 (เพิ่มต่อท้าย) วงเวทย์เคลื่อนย้ายทุกเมืองใกล้จุดมาถึง, ผู้แลกเงินทุกเมือง, ป้ายทางออก, อสูรไม่ตีใกล้ ผู้คน รัศมี 29, หอการค้ารับซื้อของ, โรงประมูลจริง ===== */
let nsT=0,nsV=false;
function npcSafe(){const t=Date.now();if(t-nsT>300){nsT=t;const z=zoneAt(S.x,S.y);nsV=!!z&&W.some(w=>w.npc&&w.z===z.id&&dist(S,w)<=29)}return nsV}
{
 /* 1) วงเวทย์เคลื่อนย้าย: อยู่ติดจุดที่เคลื่อนย้ายมาถึง ทุกเมืองมีครบ */
 const fw=(npc,o)=>Object.assign(W.find(w=>w.npc===npc),o);
 fw('vwarp',{x:28,y:41,n:'วงเวทย์เคลื่อนย้ายหมู่บ้านลำธารใส'});
 fw('warp',{x:55,y:72,n:'วงเวทย์เคลื่อนย้ายเมืองหลวง'});
 const DEST=[{id:'v',t:'หมู่บ้านลำธารใส',x:29,y:43,min:0,c:0},{id:'c',t:'เมืองหลวงเมฆาคราม',x:54,y:70,min:4,c:0},{id:'k1',t:'สำนักกระบี่ชิงหยุน',x:17,y:92,min:4,c:0},{id:'k2',t:'หุบเขาโอสถพฤกษา',x:54,y:92,min:4,c:0},{id:'k3',t:'อารามวัชระกายา',x:90,y:92,min:4,c:0},{id:'m',t:'เทือกเขาอสูรบรรพกาล',x:110,y:20,min:10,c:10}];
 /* รอบ 15 ชุดที่ 3: จุดไกลใหม่ (FARZ) คิดค่าตั๋วตามระยะจริง Chebyshev ฐาน 10 + ระยะ/85 หินกลาง คู่ที่เดินเองไม่ถึง 1,300 ก้าวไม่เปิดวงเวทย์ (เดินคุ้มกว่า) ชั้น 1 ถึง 2,000 ชั้น 2 ถึง 3,000 ชั้น 3 ไกลกว่า คู่ของเก่าคงค่าเดิมทุกค่า */
 const FARZ=new Set(),WALKS=.127;
 const circPair=(n,d)=>{if(!FARZ.has(n.z)&&!FARZ.has(d.id))return{c:d.c+(n.z==='v'?5:0)};const L=Math.max(Math.abs(n.x-d.x),Math.abs(n.y-d.y));if(!(L>=1300))return null;return{c:10+Math.ceil(L/85),tier:L<2000?1:L<3000?2:3,L}};
 const walkTxt=L=>{const t=Math.round(L*WALKS),m=Math.floor(t/60),sc=t%60;return(m?m+' นาที ':'')+sc+' วินาที'};
 const circleMenu=n=>{const rows=[];DEST.forEach(d=>{if(d.id===n.z)return;const q=circPair(n,d);if(!q)return;rows.push({t:'ไป'+d.t+(q.c?' ค่าใช้ '+q.c+' หินกลาง':' (ฟรี)')+(q.tier?' วงเวทย์ชั้น '+q.tier+' ระยะ '+q.L+' ก้าว เดินเองใช้ราว '+walkTxt(q.L):'')+(d.min?' ต้องถึง'+realmName(d.min):''),s:warpTo('',d.x,d.y,q.c,d.min)})});
  menu(n.n+' (มีหินกลาง '+S.sm+' ก้อน)',rows,{ent:x=>x.s.f()})};
 NPC7.vwarp=NPC7.warp=NPC7.circle=circleMenu;
 W.push({z:'k1',n:'วงเวทย์เคลื่อนย้ายสำนักกระบี่ชิงหยุน',x:18,y:93,npc:'circle'},{z:'k2',n:'วงเวทย์เคลื่อนย้ายหุบเขาโอสถพฤกษา',x:55,y:93,npc:'circle'},{z:'k3',n:'วงเวทย์เคลื่อนย้ายอารามวัชระกายา',x:91,y:93,npc:'circle'});
 /* 2) ผู้แลกเงินทุกเมือง (ตลาดชายป่ามีอยู่แล้ว) */
 [['c',58,75,'เมืองหลวง'],['k1',23,96,'สำนักกระบี่ชิงหยุน'],['k2',60,96,'หุบเขาโอสถพฤกษา'],['k3',96,96,'อารามวัชระกายา']].forEach(([z,x,y,t])=>W.push({z,n:'ผู้แลกเงินเศรษฐีเฉียน (สาขา'+t+')',x,y,npc:'exch'}));
 /* 3) ป้ายทางออก/ทางเข้าที่ขาด */
 W.push({z:'f',n:'ทางไปเมืองหลวงเมฆาคราม (ต้องถึงหลอมรวมขั้น 5)',x:54,y:63},{z:'c',n:'ทางไปสำนักกระบี่ชิงหยุน',x:17,y:89},{z:'c',n:'ทางไปอารามวัชระกายา',x:90,y:89},
  {z:'k1',n:'ทางไปเมืองหลวงเมฆาคราม (ทางออกสำนัก)',x:17,y:91},{z:'k2',n:'ทางไปเมืองหลวงเมฆาคราม (ทางออกสำนัก)',x:54,y:91},{z:'k3',n:'ทางไปเมืองหลวงเมฆาคราม (ทางออกสำนัก)',x:90,y:91});
 /* 4) หอการค้า = ซื้อของทั่วไป + รับซื้อของจากกระเป๋า */
 const buyCb=id=>v=>{const q=parseInt(v);if(!(q>0)){mode='menu';return say('ยกเลิก')}const ix=mn.i,nn=npcNear()||W.find(w=>w.npc==='trade');payMenu(q*I[id].p,I[id].n+' '+q+' ชิ้น',()=>{add(id,q);say('ซื้อแล้ว '+q+' ชิ้น')},()=>{NPC7.trade(nn);mn.i=ix;say(mn.items[ix].t,1)},'shop,'+id+','+q)};
 const tradeSell=()=>{const L=S.inv.filter(a=>I[a.id]&&typeof I[a.id].p==='number'&&I[a.id].p>0&&I[a.id].u!=='m').map(a=>({t:I[a.id].n+' มี '+a.q+' ชิ้น รับชิ้นละ '+I[a.id].p*.5+' หินต่ำ',id:a.id}));if(!L.length)return say('ไม่มีของที่ขายได้ในกระเป๋า วัตถุดิบขายที่ผู้แลกเงิน');
  menu('ขายของ',L,{ent:y=>ask('ขาย '+I[y.id].n+' กี่ชิ้น',v=>{const q=parseInt(v),h=(S.inv.find(a=>a.id===y.id)||{q:0}).q;if(!(q>0)||q>h){mode='menu';return say('ยกเลิก หรือมีไม่พอ')}mny('sell,'+y.id+','+q,()=>{remN(y.id,q);S.gold+=Math.floor(q*I[y.id].p*50)});sfx('buy');say('ขายแล้ว '+q+' ชิ้น ได้ '+q*I[y.id].p*.5+' หินต่ำ');mode='play'})})};
 NPC7.trade=n=>menu(n.n+' (มี '+wallet9()+')',[{t:'แลกเงินตรา เหรียญทองกับหินวิญญาณทุกระดับ',ex:1},{t:'ขายของจากกระเป๋า รับ 50 เปอร์เซ็นต์ของราคาซื้อ',sell:1}].concat(SHOP.trade.map(id=>({t:I[id].n+' ราคา '+priceFull(I[id].p)+reqNP9(id),id}))),{ent:x=>{if(x.ex)return exchMenu();if(x.sell)return tradeSell();if(lvOk(x.id,1))ask('ซื้อ '+I[x.id].n+' กี่ชิ้น',buyCb(x.id))}});
 /* 5) โรงประมูลจริง: ของหายาก 5 ล็อต เปลี่ยนทุก 30 นาที ต้องเสนอราคาชนะผู้ประมูลคนอื่น เสนอได้ล็อตละ 3 ครั้ง */
 const AUCP=1800000,AUCI=['pill_xp3','pill_xp4','pill_xp5','pill_hp4','pill_hp5','pill_qi3','pill_qi5','sw_wind','sw_flame','sw_dragon','sw_thunder','arm_jade','arm_scale','sc_flysword','sc_firetal','sc_trap','sc_wshield','sc_fly'];
 const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const aucLots=()=>{const per=Math.floor(Date.now()/AUCP),r=rng(per*7919+13),pool=AUCI.filter(id=>I[id]&&typeof I[id].p==='number'),L=[];for(let i=0;i<5&&pool.length;i++){const id=pool.splice(Math.floor(r()*pool.length),1)[0],p=I[id].p;L.push({k:per+':'+i,id,res:Math.max(1,Math.ceil(p*.6)),riv:Math.ceil(p*(.85+r()*.65))})}return{per,L}};
 const aucMenu=(n,keep)=>{const{per,L}=aucLots();S.aucS=S.aucS||{};S.aucT=S.aucT||{};[...Object.keys(S.aucS),...Object.keys(S.aucT)].forEach(k=>{if(k.split(':')[0]!==String(per)){delete S.aucS[k];delete S.aucT[k]}});
  const mins=Math.max(1,Math.ceil((AUCP-Date.now()%AUCP)/60000));
  menu(n.n+' หมดเวลาใน '+mins+' นาที มี '+wallet9(),L.map(l=>({t:I[l.id].n+' ราคาเริ่มต้น '+priceTxt(l.res)+' ราคาตลาด '+priceTxt(I[l.id].p)+(S.aucS[l.k]?' (ประมูลได้แล้ว)':(S.aucT[l.k]||0)>=3?' (ปิดรับเจ้าแล้ว)':' เสนอราคาได้อีก '+(3-(S.aucT[l.k]||0))+' ครั้ง')+(LV[l.id]?' ต้องถึง'+realmName(LV[l.id]):''),l})),{ent:x=>{const l=x.l,ix=mn.i;
   if(S.aucS[l.k])return say('ล็อตนี้ประมูลได้แล้ว');if((S.aucT[l.k]||0)>=3)return say('ล็อตนี้ปิดรับเจ้าแล้ว');if(!lvOk(l.id,1))return;
   ask('ให้ราคา '+I[l.id].n+' กี่หินต่ำ ขั้นต่ำ '+l.res,v=>{const b=parseInt(v);if(!(b>0)){mode='menu';return say('ยกเลิก')}if(b<l.res){mode='menu';return say('ต่ำกว่าราคาเริ่มต้น '+l.res+' หินต่ำ')}if(totalLow9()<b){mode='menu';return say('หินวิญญาณไม่พอ มีรวม '+fmt9(totalLow9())+' หินต่ำ')}
    S.aucT[l.k]=(S.aucT[l.k]||0)+1;if(b>=l.riv){payMenu(b,'ประมูล '+I[l.id].n,()=>{add(l.id,1);S.aucS[l.k]=1;say('ประมูลสำเร็จ ได้ '+I[l.id].n+' จ่าย '+priceTxt(b))},()=>aucMenu(n,ix),'auc,'+l.id+','+b);return}
    say('มีผู้ให้ราคาสูงกว่า เจ้ายังไม่เสียเงิน');aucMenu(n,ix)})}});
  if(keep!=null&&mn&&mn.items[keep]){mn.i=keep;say(mn.items[keep].t,1)}};
 NPC7.auction=n=>aucMenu(n);
 window.__T11={circleMenu,aucLots,DEST,FARZ,circPair,walkTxt};
 Object.assign(NPCDO,{vwarp:'เคลื่อนย้ายไปเมืองหลวง สำนัก หมู่บ้าน เทือกเขา',warp:'เคลื่อนย้ายไปเมืองหลวง สำนัก หมู่บ้าน เทือกเขา',circle:'เคลื่อนย้ายไปเมืองหลวง สำนัก หมู่บ้าน เทือกเขา',trade:'ซื้อของทั่วไป และขายของจากกระเป๋า รับ 50 เปอร์เซ็นต์',auction:'ประมูลของหายาก 5 ล็อต เปลี่ยนทุก 30 นาที'});
 VD.npc_circle=.8;
 TIPS.push('วงเวทย์เคลื่อนย้ายอยู่ติดจุดที่เคลื่อนย้ายมาถึง กด Enter คุย');
 renderMob()}

//#endregion [game 001060]

//#region [game 001070] [รวมจากไฟล์แพตช์ 12] PATCH 12 (เพิ่มต่อท้าย) ย้ายบอสหมูป่า, ร้านค้า/สมาคมเป็นอาคารมี…

/* ===== [รวมจากไฟล์แพตช์ 12] PATCH 12 (เพิ่มต่อท้าย) ย้ายบอสหมูป่า, ร้านค้า/สมาคมเป็นอาคารมีประตูเข้า-ออกและเจ้าของร้านเป็นชื่อคน, ผู้คน ตกปลา ตู้ปลา ร้านตัดเย็บทุกเมือง ===== */
{
 S.tank=S.tank||{};
 const has12=id=>(S.inv.find(a=>a.id===id)||{q:0}).q;
 const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 /* 1) ย้ายบอสหมูป่าเขี้ยวทองคำไปปลายป่าด้านตะวันออก ห่างตลาดและ ผู้คน */
 {const BX=95,BY=57,zf=Z.find(z=>z.id==='f');if(zf)zf.boss=['pboar',BX,BY];
  const b=MS.find(m=>m.k==='pboar');if(b){b.x=BX;b.y=BY;b.home=[BX,BY]}
  const bw=W.find(w=>/^ถิ่นหมูป่า/.test(w.n));if(bw){bw.x=BX;bw.y=BY}
  }
 /* 2) เปลี่ยนชื่อ ผู้คน ที่ยังเป็นแค่ตำแหน่ง ให้เป็นชื่อคน */
 const ren=(npc,n)=>{const w=W.find(w=>w.npc===npc);if(w)w.n=n;return w};
 ren('elder1','ผู้อาวุโสเฉิงอวิ๋น แห่งสำนักกระบี่ชิงหยุน');ren('elder2','เจ้าสำนักเหยาหวัง แห่งหุบเขาโอสถพฤกษา');ren('elder3','อาจารย์ใหญ่ฟ่านกัง แห่งอารามวัชระกายา');
 ren('guide','ผู้ตรวจการหลัวหยง แห่งเมืองหลวง');ren('tailor','ร้านตัดเย็บป้าหลิว (ตลาดหมู่บ้าน)');
 /* 3) ร้านค้า/สมาคมที่ไม่ใช่ชื่อคน = อาคาร มีประตูทางเข้า ห้องข้างใน ประตูทางออก และเจ้าของร้านเป็นชื่อคน */
 const BLD=[{id:'bd_trade',dx:28,dy:235,fc:'S',z:'c',npc:'trade',nm:'หอการค้าหมื่นสมบัติ',ow:'เถ้าแก่เฉียนหมิง เจ้าของหอการค้า',w:32,h:18},
  {id:'bd_auc',dx:68,dy:235,fc:'S',z:'c',npc:'auction',nm:'โรงประมูลกลาง',ow:'ผู้ประมูลหลี่เจิน เจ้าของโรงประมูล',w:36,h:20},
  {id:'bd_alch',dx:106,dy:235,fc:'S',z:'c',npc:'alch',nm:'สมาคมนักปรุงยา',ow:'ประมุขสมาคมเฒ่าเฟิง',w:28,h:16},
  {id:'bd_forge',dx:140,dy:235,fc:'S',z:'c',npc:'forge',nm:'สมาคมนักหลอมอาวุธ',ow:'ประมุขสมาคมช่างเหยียน',w:28,h:16},
  {id:'bd_rarm',dx:173,dy:235,fc:'S',z:'c',npc:'royalarm',nm:'ร้านชุดเกราะหลวง',ow:'ช่างเกราะหลวงจ้าว เจ้าของร้าน',w:26,h:14},
  {id:'bd_arena',dx:212,dy:235,fc:'S',z:'c',npc:'arena',nm:'ลานประลองยุทธ์',ow:'ผู้ดูแลลานประลองกัวเสียง',w:40,h:22},
  {id:'bd_herb2',dx:27,dy:52,fc:'N',z:'v',npc:'herb2',nm:'ร้านวัตถุดิบและโอสถระดับสูง',ow:'เภสัชกรหญิงเสวี่ย เจ้าของร้าน',w:26,h:14},
  {id:'bd_heal',dx:84,dy:52,fc:'N',z:'v',npc:'healer',nm:'สถานพยาบาลหมอยาหลวง',ow:'หมอยาหลวงจางซู่',w:26,h:14}];
 BLD.forEach((b,i)=>{const o=W.find(w=>w.npc===b.npc);if(!o)return;const X0=6000+(i%4)*45,Y0=6000+Math.floor(i/4)*30,cx=X0+(b.w>>1),dx=b.dx,dy=b.dy,ry=b.fc==='S'?dy+1:dy-1;/* รอบที่ 15: ประตูย้ายไปจุดที่มีที่ว่างพอสำหรับตัวอาคารตันขนาดเท่าห้องข้างใน (ประตูอยู่กึ่งกลางผนังด้านหนึ่ง ผู้เล่นออกมายืนหน้าประตู) พิกัดตรงนี้เป็นพิกัดก่อนย้ายโซน ระบบย้ายโซนด้านล่างจะเลื่อนประตูให้เอง รอยเท้าตัวอาคารผูกกับตัวประตูจึงเลื่อนตามเสมอ */

  Z.push({id:b.id,n:'ภายใน'+b.nm,r:[X0,Y0,X0+b.w,Y0+b.h],b:.3,safe:1,min:0,inn:1});
  o.z=b.id;o.x=cx;o.y=Y0+3;o.n=b.ow;
  const dw={z:b.z,n:'ประตูทางเข้า'+b.nm+' (ถึงแล้วกด Enter เพื่อเข้า)',x:dx,y:dy,go:{x:cx,y:Y0+b.h-1}};W.push(dw);SOLID.push(mkSolid(b.nm,dw,b.w,b.h,b.fc,b.id));const ew={z:b.id,n:'ประตูทางออก'+b.nm+' (ถึงแล้วกด Enter เพื่อออก)',x:cx,y:Y0+b.h};Object.defineProperty(ew,'go',{enumerable:true,configurable:true,get(){return{x:dw.x,y:dw.y+(b.fc==='S'?1:-1)}},set(v){}});W.push(ew)});/* ทางออกชี้ไปหน้าประตูทางเข้าเสมอ (คำนวณจากตำแหน่งประตูจริงหลังย้ายโซนทุกขั้น) ตัวเก่าใช้ตัวเลขตายตัวซึ่งต้องพึ่งกรอบโซนเก่า */
 const _en12=A.enter;A.enter=function(){if(!PEND){const z=zoneAt(S.x,S.y),d=z&&W.find(w=>w.go&&w.z===z.id&&dist(S,w)<=1.5);
   if(d){if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะมา เข้าออกประตูไม่ได้');const was=z,st9=/^บันได/.test(String(d.n||''));posAllow();if(CAST.on)castCancel();S.x=d.go.x;S.y=d.go.y;posNote();S.f=was.inn?4:0;S.med=false;target=null;walk=false;const nz=zoneAt(S.x,S.y);
    if(st9){try{snd18('st_stairs',.6);setTimeout(()=>{try{snd18('st_stairs',.55)}catch(e){}},280);mp18('stairs')}catch(e){}}else if(!drD(was.id,nz?nz.id:''))sfx('door');/* รอบ 222 ส่วนที่ 8: ประตูที่ไม่มีเสียงประจำสถานที่ใช้เสียงเปิดประตูจริง ไม่ใช่เสียงเปิดเมนู *//* รอบ 186: ผ่านประตู = เสียงเปิดแล้วตามด้วยเสียงปิดของสถานที่นั้น คนรอบตัวได้ยินชุดเดียวกัน บันไดเป็นเสียงเดินบันได ไม่ใช่เสียงประตู */
    if(S.fl&&nz&&nz.id==='bd_arena'){S.fl=false;flyFx(false)}
    if(st9)return say((/^บันไดลง/.test(String(d.n))?'ลงบันไดมาที่ ':'ขึ้นบันไดมาที่ ')+(nz?nz.n:''));
    if(!was.inn&&!(nz&&nz.inn))return say(drO(was.id,nz?nz.id:'')===was.id?'ออกจาก'+was.n+'แล้ว อยู่ที่ '+(nz?nz.n:'')+' ประตูอยู่ด้านหลังเจ้า':'เข้าสู่ '+(nz?nz.n:''));/* รอบ 186: ประตูสำนักมารเงาโลหิต เดิมออกแล้วบอกว่าเข้าเมืองไปพบเจ้าของร้าน */
    return say(was.inn?'ออกจากร้านแล้ว อยู่ที่ '+nz.n:'เข้าสู่ '+nz.n+hintS('shopin','กด M เลือกเจ้าของร้านแล้วกด Enter เดินไปหา',''))}}return _en12()};
 {const r=MAIN.find(x=>x[1]==='Enter');if(r)r[0]='เก็บของ เข้าออกประตู คุยกับคนและร้านค้า (Enter)'}
 const _gm12=GUIDE.maps;GUIDE.maps=()=>_gm12().filter((_,i)=>!Z[i].inn);
 /* 4) ปลา ตู้ปลา คันเบ็ด */
 const FISH=[{id:'fish1',n:'ปลาซิวใส',w:40,sell:5},{id:'fish2',n:'ปลาตะเพียนเงิน',w:28,sell:15},{id:'fish3',n:'ปลาไหลหยก',w:16,sell:60},{id:'fish4',n:'ปลาคาร์ฟทองคำ',w:9,sell:250},{id:'fish5',n:'ปลาหิมะน้ำแข็ง',w:5,sell:900},{id:'fish6',n:'ปลามังกรเมฆา',w:2,sell:4000}];
 FISH.forEach(f=>{I[f.id]={n:f.n,u:'m'};SELLP[f.id]=f.sell;MUSE[f.id]='ใช้ใส่ตู้ปลาเพื่อรับรางวัล หรือขายได้ที่ผู้แลกเงินหรือคนตกปลา'});
 I.rod={n:'คันเบ็ดไม้ไผ่หยก',u:'m',p:10};MUSE.rod='ใช้ตกปลาที่ลุงตกปลาในเมือง';
 const fishRoll=()=>{const ws=FISH.map((f,i)=>f.w*(i>=3?1+S.step/8:1));let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<FISH.length;i++){r-=ws[i];if(r<=0)return FISH[i]}return FISH[0]};
 let castT=null;
 const cast=n=>{if(castT)return say('เบ็ดอยู่ในน้ำแล้ว รอสักครู่');if(!has12('rod'))return say('ต้องมีคันเบ็ดก่อน ซื้อได้ที่นี่ ราคา 10 หินต่ำ');
  say('ทิ้งเบ็ดลงน้ำ รอปลากิน อย่าเดินห่างเกิน 6 ก้าว');sfx('cast');castT=setTimeout(()=>{castT=null;const z=zoneAt(S.x,S.y);if(!z||z.id!==n.z||dist(S,n)>6)return say('เจ้าเดินห่างเกินไป เบ็ดหลุด ไม่ได้ปลา');const f=fishRoll();add(f.id,1,'fcat');sfx('pick');say('ได้ปลา '+f.n+' เข้ากระเป๋า')},rnd(4000,8000))};
 NPC7.fisher=n=>menu(n.n,[{t:'ตกปลา ทิ้งเบ็ดรอประมาณ 4 ถึง 8 วินาที ต้องมีคันเบ็ด (มี '+has12('rod')+' คัน)',a:'cast'},{t:'ซื้อคันเบ็ดไม้ไผ่หยก ราคา 10 หินต่ำ',a:'rod'},{t:'ขายปลาทั้งหมดในกระเป๋าเป็นเหรียญทอง',a:'sell'},{t:'คำแนะนำ: ขั้นสูงขึ้นตกปลาหายากได้บ่อยขึ้น นำปลาไปใส่ตู้ปลาเพื่อรับรางวัล',a:'tip'}],{ent:x=>{
  if(x.a==='cast'){mode='play';return cast(n)}
  if(x.a==='rod'){const ix=mn.i;return payMenu(10,'คันเบ็ดไม้ไผ่หยก',()=>{add('rod',1);say('ซื้อคันเบ็ดแล้ว')},()=>{NPC7.fisher(n);mn.i=ix;say(mn.items[ix].t,1)},'rod')}
  if(x.a==='sell'){let c=0,k=0;const wy=[];FISH.forEach(f=>{const q=has12(f.id);c+=q*f.sell;k+=q;wy.push(q)});if(!k)return say('ไม่มีปลาในกระเป๋า');mny('fish,'+wy.join('.'),()=>{FISH.forEach((f,i)=>{if(wy[i]>0)remN(f.id,wy[i])});S.coin+=c});sfx('buy');return say('ขายปลา '+k+' ตัว ได้ '+c+' เหรียญทอง')}
  say('ตกปลาครั้งละตัว ปลาทั้งหมด '+FISH.length+' ชนิด ปลามังกรเมฆาหายากที่สุด')}});
 NPC7.tank=n=>{const got=FISH.filter(f=>S.tank[f.id]).length;
  menu(n.n+' ตู้ปลามี '+got+' จาก '+FISH.length+' ชนิด',FISH.map(f=>({t:f.n+(S.tank[f.id]?' (อยู่ในตู้แล้ว)':' ในกระเป๋า '+has12(f.id)+' ตัว กดเพื่อใส่ตู้ รับแต้มฝึกฝน '+f.sell*2),f})).concat([{t:'รับค่าชมตู้ปลาประจำวัน เหรียญทองตามปลาในตู้ วันละครั้ง',a:'daily'}]),{ent:x=>{const ix=mn.i;
   if(x.a==='daily'){const key=new Date().toISOString().slice(0,10),sum=Math.round(FISH.filter(f=>S.tank[f.id]).reduce((a,f)=>a+f.sell,0)*.1);if(S.tankDay===key)return say('วันนี้รับค่าชมตู้ปลาไปแล้ว');if(!sum)return say('ยังไม่มีปลาในตู้');S.tankDay=key;mny('tank,'+FISH.map(f=>S.tank[f.id]?1:0).join('')+','+key,()=>{S.coin+=sum});sfx('buy');return say('รับค่าชมตู้ปลา '+sum+' เหรียญทอง')}
   const f=x.f;if(S.tank[f.id])return say('ปลาชนิดนี้อยู่ในตู้แล้ว');if(!has12(f.id))return say('ไม่มี '+f.n+' ในกระเป๋า');rem(f.id,'tnk,'+f.id);S.tank[f.id]=1;xpg('ftnk,'+f.id,()=>{S.exp+=f.sell*2});sfx('levelup');say('ใส่ '+f.n+' ลงตู้ปลา ได้แต้มฝึกฝน '+f.sell*2);
   if(FISH.every(g=>S.tank[g.id])&&!S.tankDone){S.tankDone=1;add('pill_xp3',1,'tankb');say('ตู้ปลาครบทุกชนิด รับรางวัลโอสถเพิ่มปราณระดับสูง 1 เม็ด')}
   NPC7.tank(n);if(mn&&mn.items[ix]){mn.i=ix;say(mn.items[ix].t,1)}}})};
 /* 5) ผู้คน ตกปลา ตู้ปลา ร้านตัดเย็บ ทุกเมือง */
 [['v','หมู่บ้านลำธารใส',[16,43],[62,46],[46,41],'ลุงเฉินหลง','ป้าหยูเหม่ย'],['c','เมืองหลวง',[35,76],[70,76],[20,76],'ลุงเฉินเป่า','ป้าหยูหลาน'],['k1','สำนักกระบี่ชิงหยุน',[6,98],[28,98],[17,101],'ลุงโหวเจียง','ป้าซูเจิน'],['k2','หุบเขาโอสถพฤกษา',[42,98],[66,98],[54,101],'ลุงหมาจวิน','ป้าเมิ่งเฉียน'],['k3','อารามวัชระกายา',[79,98],[103,98],[90,101],'ลุงเซียวหลี่','ป้าตงหยิง']].forEach(([z,t,f,a,s,fn,an])=>{
  W.push({z,n:fn+' ผู้ตกปลา',x:f[0],y:f[1],npc:'fisher'},{z,n:an+' ผู้ดูแลตู้ปลา',x:a[0],y:a[1],npc:'tank'});
  if(z!=='v'&&z!=='c')W.push({z,n:'ร้านตัดเย็บป้าหลิว (สาขา'+t+')',x:s[0],y:s[1],npc:'tailorc'})});/* หมู่บ้านมีร้านตัดเย็บป้าหลิวที่ตลาดอยู่แล้ว เมืองหลวงมีร้านชุดเกราะหลวงอยู่แล้ว จึงไม่ตั้งสาขาซ้ำ */
 Object.assign(NPCDO,{fisher:'ตกปลา ซื้อคันเบ็ด ขายปลา',tank:'ใส่ปลาลงตู้ปลาเพื่อรับแต้มและรางวัล รับค่าชมตู้ปลา',tailor:'สร้างเกราะ (K หรือคุย F)'});
 VD.npc_fisher=.7;VD.npc_tank=.5;
 /* 6) เสียงบรรยากาศเมือง/ในร้าน: เดิมเมืองหลวงและสำนักมีเสียงหมาป่าหอน เปลี่ยนเป็นเสียงนกเบาๆ */
 
 TIPS.push('เข้าร้านค้าในเมืองหลวงที่ประตูทางเข้า กด M เลือกเจ้าของร้านแล้ว Shift N เดินไปหา');
 renderMob()}

//#endregion [game 001070]

//#region [game 001180] PATCH 11 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) เขตปลอดภัยหน้าประตูแผนที่ จุดมาถึงของวงเวทย์เค… | ARR9 ARR_IMM,ARR_HOME,EYE_IMM,EYE_HOME nearB9 EYC9,ARC9

/* ===== PATCH 11 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) เขตปลอดภัยหน้าประตูแผนที่ จุดมาถึงของวงเวทย์เคลื่อนย้าย และตาน้ำวิญญาณ ===== */
// อสูรไม่ไล่และไม่โจมตีผู้เล่นที่อยู่ในเขตปลอดภัย (รวมบอส) และจุดเกิดของอสูรถูกย้ายให้อยู่ไกลจากเขตเหล่านี้
// เขตปลอดภัย 3 แบบ: 1) ริมขอบแผนที่ที่ต่อกับแผนที่อื่น (หน้าประตู) 2) รอบจุดที่วงเวทย์เคลื่อนย้ายพามาถึง 3) รอบตาน้ำวิญญาณที่นั่งสมาธิได้แต้มเพิ่ม
const ARR9=(window.__T11&&window.__T11.DEST||[]).filter(d=>{const z=Z.find(a=>a.id===d.id);return z&&z.mons}).map(d=>({z:d.id,x:d.x,y:d.y}));
const ARR_IMM=9,ARR_HOME=12,EYE_IMM=7,EYE_HOME=9;
function nearB9(x,y,d){const z=zoneAt(x,y);if(!z)return false;return[[d,0],[-d,0],[0,d],[0,-d]].some(([dx,dy])=>{const n=zoneAt(x+dx,y+dy);return n&&n.id!==z.id&&!n.inn&&!(n.open&&z.open)})}
/* รอบที่ 77: เก็บรายการตาน้ำและจุดมาถึงของแต่ละโซนไว้ (ล้างเมื่อจำนวนจุดเปลี่ยนหรือทุก 2 วินาที) เดิมกรองทั้งตาราง W และ ARR9 ทุกครั้งที่อสูรขยับ ผลเหมือนเดิมแต่เร็วขึ้น */
const EYC9={n:-1,t:0,m:{}},ARC9={n:-1,t:0,m:{}};
const eyes9=zid=>{const now=Date.now();if(EYC9.n!==W.length||now-EYC9.t>2000){EYC9.n=W.length;EYC9.t=now;EYC9.m={}}return EYC9.m[zid]||(EYC9.m[zid]=W.filter(w=>w.eye&&w.z===zid))};
const arr9=zid=>{const now=Date.now();if(ARC9.n!==ARR9.length||now-ARC9.t>2000){ARC9.n=ARR9.length;ARC9.t=now;ARC9.m={}}return ARC9.m[zid]||(ARC9.m[zid]=ARR9.filter(a=>a.z===zid))};
// ระยะห่างจากขอบที่จุดเกิดอสูรควรมี เลือกมากที่สุดเท่าที่ยังเหลือพื้นที่อย่างน้อย 40 เปอร์เซ็นต์ของแผนที่
const ZM9={};
Z.filter(z=>z.mons).forEach(z=>{let tot=0;const cnt={};for(let x=z.r[0]+1;x<z.r[2];x++)for(let y=z.r[1]+1;y<z.r[3];y++){tot++;for(let M=6;M>=3;M--)if(!nearB9(x,y,M)&&!ARR9.some(a=>a.z===z.id&&Math.hypot(x-a.x,y-a.y)<=ARR_HOME)&&!eyes9(z.id).some(e=>Math.hypot(x-e.x,y-e.y)<=EYE_HOME))cnt[M]=(cnt[M]||0)+1}
 ZM9[z.id]=[6,5,4,3].find(M=>(cnt[M]||0)>=tot*.4)||3});
const homeOK9=(zid,x,y)=>!nearB9(x,y,ZM9[zid])&&!arr9(zid).some(a=>Math.hypot(x-a.x,y-a.y)<=ARR_HOME)&&!eyes9(zid).some(e=>Math.hypot(x-e.x,y-e.y)<=EYE_HOME);
/* รอบ 107 (ผู้บงการสั่ง 16 พ.ย.): เขตปลอดภัยเหลือเฉพาะจุดเกิดตอนเข้าแผนที่ คือ ขอบแผนที่หน้าประตู จุดที่วงเวทย์ ประตู เรือ หรือทางเข้าห้องพามาถึง เมืองและตาน้ำวิญญาณสู้กันได้ (ผู้เล่นเปิดหรือปิดโหมดต่อสู้เองได้) */
const ENC9={n:-1,t:0,m:{}};const ent9=zid=>{const now=Date.now();if(ENC9.n!==W.length||now-ENC9.t>5000){ENC9.n=W.length;ENC9.t=now;ENC9.m={}}if(ENC9.m[zid])return ENC9.m[zid];const L=[];W.forEach(w=>{const g=w.go;if(g&&Number.isFinite(g.x)&&Number.isFinite(g.y)){const q=zoneAt(g.x,g.y);if(q&&q.id===zid)L.push({x:g.x,y:g.y})}});try{(window.__T11&&window.__T11.DEST||[]).forEach(d=>{if(d&&(d.id===zid||d.z===zid)&&Number.isFinite(d.x))L.push({x:d.x,y:d.y})})}catch(e){}return ENC9.m[zid]=L};
function safeAt9(x,y){const z=zoneAt(x,y);if(!z)return false;if(z.rj||z.mw)return true;/* รอบ 206: ทั้งโลกปัจจุบันเป็นเขตปลอดภัย *//* รอบ 200: ทั้งดาวเหรินเจียนเป็นเขตปลอดภัย */return (!!z.mons&&nearB9(x,y,ZM9[z.id]?ZM9[z.id]-1:5))||(Array.isArray(SP0)&&(()=>{const q=zoneAt(SP0[0],SP0[1]);return !!q&&q.id===z.id&&Math.hypot(x-SP0[0],y-SP0[1])<=ARR_IMM})())||/* รอบ 122 (ผู้พัฒนาสั่ง): เขตปลอดภัยเหลือเฉพาะจุดเกิด จุดมาถึง และหน้าประตูแผนที่อสูร ในเมือง หมู่บ้าน และขอบแผนที่ทั่วไปสู้กันได้ (แต่ละคนเปิดปิดโหมดสู้เอง) */arr9(z.id).some(a=>Math.hypot(x-a.x,y-a.y)<=ARR_IMM)||ent9(z.id).some(a=>Math.hypot(x-a.x,y-a.y)<=ARR_IMM)||/* รอบ 187 (ผู้บงการสั่ง): บ่อแช่น้ำวิญญาณในโลกใบเล็กเป็นเขตปลอดภัย ตัวเช็กมาจากโมดูลโลกใบเล็ก รัศมีเดียวกับ inSoak */(typeof PWSAFE187==='function'&&PWSAFE187(z.id,x,y)===true)}
let gsT=0,gsK='',gsV=false;
function gateSafe(){const t=Date.now(),k=S.x+','+S.y;if(t-gsT>300||k!==gsK){gsT=t;gsK=k;gsV=safeAt9(S.x,S.y)}return gsV}
// ย้ายจุดเกิดของอสูรที่อยู่ใกล้ประตู จุดมาถึง หรือตาน้ำ ไปจุดที่ไกลกว่า (บอสที่อยู่ไกลอยู่แล้วไม่ถูกย้าย)
let moved9=0;
/* การย้ายจุดเกิดของอสูรให้ห่างประตู จุดมาถึง และตาน้ำ ยุบรวมไว้ที่ระบบ AI อสูร (MAI) ส่วนรอบที่ 5 ใช้ homeOK9 ตัวเดียวกัน */
window.__SAFE9={ZM9,ARR9,moved9,safeAt9,homeOK9};
// เขตปลอดภัย (หมู่บ้าน เมืองหลวง สำนัก ในอาคาร และเขตปลอดภัยของแผนที่อสูร) ใช้วิชาโจมตีและต่อสู้ไม่ได้ ส่วนรักษา เกราะปราณ และขี่กระบี่ใช้ได้ตามปกติ
let nfT=0;const noFight9=()=>{const z=zoneAt(S.x,S.y);return !!z&&gateSafe()};
/* เขตปลอดภัย: ใช้วิชาโจมตีได้แค่ฝึกท่าฟันลม ไม่มีผู้ใดบาดเจ็บ ยุบรวมไว้ที่ useSlot ต้นฉบับแล้ว (noFightAt) */
window.__SAFE9.noFight9=noFight9;

//#endregion [game 001180]

//#region [game 001270] PATCH 15 เฟส 1 ส่วนหมู่บ้าน: ย้ายแผนที่เก่าออกไปไกล ลบป่าชายหมู่บ้าน ทุ่งกระต่ายสี่ท…

/* ===== PATCH 15 เฟส 1 ส่วนหมู่บ้าน: ย้ายแผนที่เก่าออกไปไกล ลบป่าชายหมู่บ้าน ทุ่งกระต่ายสี่ทิศต่อเนื่องกับหมู่บ้าน ===== */
try{
 const OLD={};Z.forEach(z=>{OLD[z.id]=z.r.slice()});
 const MV={b:[0,830],w:[-1100,0],c:[1000,-65],k1:[1500,-91],k2:[0,1409],k3:[0,-1700],m:[2900,0]};
 const inOld=(id,x,y)=>{const r=OLD[id];return !!r&&x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]};
 const which=(x,y)=>Object.keys(MV).find(id=>inOld(id,x,y));
 /* ลบป่าชายหมู่บ้าน (f) และจุดทางผ่านที่ไม่มีทางไปแล้ว */
 for(let i=W.length-1;i>=0;i--){const w=W[i];if(w.npc||w.go||w.eye||w.lm)continue;
  if(w.z==='f'||/ป่าชายหมู่บ้าน/.test(w.n)||(w.z==='v'&&/^ทางไป/.test(w.n))||(MV[w.z]&&/^(ทางไป|ทางกลับ|ทางออกสู่)/.test(w.n)&&!/วงเวทย์/.test(w.n)))W.splice(i,1)}
 W.forEach(w=>{const m=MV[w.z];if(m){w.x+=m[0];w.y+=m[1]}if(w.go){const id=which(w.go.x,w.go.y);if(id){w.go.x+=MV[id][0];w.go.y+=MV[id][1]}}});
 Z.forEach(z=>{const m=MV[z.id];if(!m)return;z.r=[z.r[0]+m[0],z.r[1]+m[1],z.r[2]+m[0],z.r[3]+m[1]];if(z.boss)z.boss=[z.boss[0],z.boss[1]+m[0],z.boss[2]+m[1]]});
 for(let i=Z.length-1;i>=0;i--)if(Z[i].id==='f')Z.splice(i,1);
 for(let i=MS.length-1;i>=0;i--){const m=MS[i];if(m.z==='f'){MS.splice(i,1);continue}const mv=MV[m.z];if(mv){m.x+=mv[0];m.y+=mv[1];if(m.home)m.home=[m.home[0]+mv[0],m.home[1]+mv[1]]}}
 for(let i=ND.length-1;i>=0;i--){const n=ND[i];if(n.z==='f'){ND.splice(i,1);continue}const mv=MV[n.z];if(mv){n.x+=mv[0];n.y+=mv[1]}}
 try{(window.__T11&&window.__T11.DEST||[]).forEach(d=>{const mv=MV[d.id];if(mv){d.x+=mv[0];d.y+=mv[1]}})}catch(e){}
 try{if(typeof ARR9!=='undefined')ARR9.forEach(a=>{const mv=MV[a.z];if(mv){a.x+=mv[0];a.y+=mv[1]}})}catch(e){}
 /* สมุนไพรเล็กน้อยในทุ่งกระต่าย */
 const sprinkle=(zid,item,n)=>{const z=Z.find(a=>a.id===zid);if(!z)return;for(let i=0;i<n;i++)ND.push({z:zid,id:item,x:z.r[0]+1+Math.floor(Math.random()*(z.r[2]-z.r[0]-1)),y:z.r[1]+1+Math.floor(Math.random()*(z.r[3]-z.r[1]-1)),dead:0})};
 sprinkle('rn','shoot',14);sprinkle('rs','mush_sp',10);
 /* เสียงฝีเท้ากับเสียงบรรยากาศของทุ่ง ใช้เสียงที่มีอยู่แล้ว */
 window.__FZ={re:'f',rw:'b',rn:'w',rs:'f'};window.__FA={re:'v',rw:'b',rn:'v',rs:'f'};
 /* เมนู M ของหมู่บ้านและทุ่งที่ต่อกัน ยุบรวมไว้ในฟังก์ชันต้นฉบับ map() แล้ว */
 /* บรรยากาศ: อธิบายทุ่งครั้งแรกที่เข้า ป่าย่อยในทุ่ง และจุดสังเกตเมื่อเดินเข้าใกล้ */
 const ZD={re:'ทุ่งหญ้าสูงครึ่งแข้ง มีทางเดินดินเล็กๆที่ชาวบ้านเหยียบไว้ เหยียบหญ้าแห้งมีเสียงกรอบแกรบ กระต่ายกระโดดซ่อนหลังพุ่มหญ้า ต้องเดินเข้าไปใกล้ๆถึงจะเห็นหูกระต่ายโผล่มา',
  rw:'ดงหญ้าคาและต้นอ้อริมบึงเล็กๆ ดินแฉะ เหยียบแล้วมีเสียงน้ำแฉะ มีกลิ่นดินหลังฝน กระต่ายอยู่ตามโพรงดินริมบึง',
  rn:'ลานริมลำธารใส มีก้อนหินกลมๆเต็มพื้น ได้ยินเสียงน้ำไหลซ่า ใบไม้แห้งหล่นเต็มพื้นเหยียบแล้วกรอบแหบ กระต่ายมากินน้ำและทิ้งรอยเท้าไว้บนทรายเปียก',
  rs:'ป่าโปร่งใต้ต้นมะขามใหญ่ พื้นมีใบมะขามแห้งหนา เหยียบแล้วเสียงซ่านุ่มๆ มีแสงแดดลอดใบไม้เป็นจุดๆ กระต่ายนอนขดใต้พุ่มใบไม้ ย่องเข้าไปใกล้ๆได้'};
 const GR=[{z:'re',n:'ป่าละเมาะริมทุ่งตะวันออก',r:[440,150,500,205]},{z:'rw',n:'ป่าไผ่ริมบึงตะวันตก',r:[0,290,55,350]},
  {z:'rn',n:'ป่าริมลำธารเหนือ',r:[150,0,205,55]},{z:'rs',n:'ป่ามะขามทึบใต้',r:[205,405,295,500]}];
 const seenZ={},near={};let lastZ='',lastG=null;
 setInterval(()=>{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z)return;
  if(z.id!==lastZ){lastZ=z.id;if(ZD[z.id]&&!seenZ[z.id]){seenZ[z.id]=1;setTimeout(()=>{if(zoneAt(S.x,S.y)===z)say(ZD[z.id])},1200)}}
  const g=GR.find(a=>a.z===z.id&&S.x>=a.r[0]&&S.x<=a.r[2]&&S.y>=a.r[1]&&S.y<=a.r[3])||null;
  if(g!==lastG){if(g)say('เข้าสู่'+g.n+' ต้นไม้หนาแน่นขึ้น ร่มเงาเย็น');else if(lastG)say('ออกจาก'+lastG.n+' กลับสู่'+z.n);lastG=g}
  W.forEach(w=>{if(!w.lm||w.z!==z.id)return;const d=dist(S,w);if(d<=4&&!near[w.n]){near[w.n]=1;say(w.lm)}else if(d>9)near[w.n]=0})},700);
}catch(e){console.error('PATCH15',e)}

/* ===== PATCH 16 กฎเหล็ก: พิกัดทั้งโลกห้ามติดลบ ย้ายโลกทั้งใบ +250,+250 หมู่บ้านอยู่กลางแผนที่ 0 ถึง 500 ===== */
try{
 const SH=[250,250],PLACE={w:[250,1400],k3:[323,2100]},MV16={b:[0,830],w:[-1100,0],c:[1000,-65],k1:[1500,-91],k2:[0,1409],k3:[0,-1700],m:[2900,0]};
 const cur={},ord=Z.map(z=>z.id);Z.forEach(z=>{cur[z.id]=z.r.slice()});
 const inR=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
 const zOf=(x,y)=>ord.find(id=>inR(cur[id],x,y))||null;
 const dl={};Z.forEach(z=>{const r=z.r;if(r[0]+SH[0]<0||r[1]+SH[1]<0){const q=PLACE[z.id];dl[z.id]=q?[q[0]-r[0],q[1]-r[1]]:[Math.max(SH[0],-r[0]),Math.max(SH[1],-r[1])]}});
 const dOf=id=>(id&&dl[id])||SH;
 W.forEach(w=>{const d=dOf(w.z);w.x+=d[0];w.y+=d[1];if(w.go){const dd=dOf(zOf(w.go.x,w.go.y));w.go.x+=dd[0];w.go.y+=dd[1]}});
 MS.forEach(m=>{const d=dOf(m.z);m.x+=d[0];m.y+=d[1];if(m.home)m.home=[m.home[0]+d[0],m.home[1]+d[1]]});
 ND.forEach(n=>{const d=dOf(n.z);n.x+=d[0];n.y+=d[1]});
 try{(window.__T11&&window.__T11.DEST||[]).forEach(e=>{const d=dOf(e.id);e.x+=d[0];e.y+=d[1]})}catch(e){}
 /* เซฟเดิม: ย้ายตำแหน่งผู้เล่นและของตกพื้นครั้งเดียว */
 if(!S.sh16){const f=v=>typeof v==='number'&&isFinite(v),id=f(S.x)&&f(S.y)?zOf(S.x,S.y):null;
  if(id){const d=dOf(id);S.x+=d[0];S.y+=d[1]}else{S.x=27+SH[0];S.y=46+SH[1]}
  S.ground=(S.ground||[]).filter(g=>f(g.x)&&f(g.y)).map(g=>{const d=dOf(zOf(g.x,g.y));g.x+=d[0];g.y+=d[1];return g});S.sh16=1}
 Z.forEach(z=>{const d=dOf(z.id);z.r=[z.r[0]+d[0],z.r[1]+d[1],z.r[2]+d[0],z.r[3]+d[1]];if(z.boss)z.boss=[z.boss[0],z.boss[1]+d[0],z.boss[2]+d[1]]});
 SP0[0]=27+SH[0];SP0[1]=46+SH[1];
 /* ตัวแปลงพิกัดเก่าที่เขียนตายตัวในโค้ดวาร์ป (พิกัดก่อนย้ายแผนที่) ให้เป็นพิกัดใหม่ */
 window.__SH16=(x,y)=>{for(const id in MV16){const m=MV16[id],r=cur[id];if(r&&inR([r[0]-m[0],r[1]-m[1],r[2]-m[0],r[3]-m[1]],x,y)){const d=dOf(id);return[m[0]+d[0],m[1]+d[1]]}}return dOf(zOf(x,y))};
 /* ตรวจครั้งเดียวตอนเปิดเกม: ถ้ายังมีพิกัดติดลบ ให้แจ้งใน console */
 const neg=[];Z.forEach(z=>{if(z.r.some(v=>v<0))neg.push('โซน '+z.id)});W.forEach(w=>{if(w.x<0||w.y<0)neg.push('จุด '+w.n)});MS.forEach(m=>{if(m.x<0||m.y<0)neg.push('อสูร '+m.k)});ND.forEach(n=>{if(n.x<0||n.y<0)neg.push('สมุนไพร')});if(S.x<0||S.y<0)neg.push('ผู้เล่น');
 if(neg.length)console.error('PATCH16 พิกัดติดลบ',neg.slice(0,20))
}catch(e){console.error('PATCH16',e)}

/* ===== PATCH 21 (เพิ่มต่อท้าย ไม่ลบโค้ดเดิม) เฟส 2 ส่วนแรก: ทางหมาป่าเชื่อมหมู่บ้านไปเมืองหลวง หมาป่าวายุครามขั้น 5 พอดีกับขั้นที่เมืองหลวงรับ พิกัดบวกทั้งหมด ถ้าต้องการย้อนกลับ ใช้ไฟล์สำรอง index.backup-before-wolf-road.html ===== */
try{
 const east=Z.find(a=>a.id==='re'),cap=Z.find(a=>a.id==='c');
 if(Z.some(a=>a.id==='rd')){/* มีทางนี้อยู่แล้ว ไม่สร้างซ้ำ */}
 else if(!east||!cap)console.error('PATCH21 ไม่พบทุ่งตะวันออกหรือเมืองหลวง');
 else{
  /* ทางแคบเริ่มต่อจากขอบทุ่งกระต่ายตะวันออก (ตะวันออก = x เพิ่มขึ้น) ไปสิ้นสุดที่ขอบตะวันตกของเมืองหลวง ความสูงเท่าเมืองหลวง */
  const x1=east.r[2]+1,x2=cap.r[0]-1,y1=cap.r[1],y2=cap.r[3],mid=Math.round((y1+y2)/2);
  const hit=Z.filter(a=>!(x2<a.r[0]||x1>a.r[2]||y2<a.r[1]||y1>a.r[3])).map(a=>a.id);
  if(x2-x1<40||y1<east.r[1]||y2>east.r[3]||x1<0||y1<0)console.error('PATCH21 รูปทรงทางไม่ถูกต้อง',[x1,y1,x2,y2]);
  else if(hit.length)console.error('PATCH21 ทางทับโซนอื่น ยกเลิกการสร้าง',hit);
  else{
   const rd={id:'rd',n:'ทางหมาป่าสู่เมืองหลวง',r:[x1,y1,x2,y2],b:.15,min:4,mons:['wolf'],cnt:40};
   Z.push(rd);
   /* ระยะกันชนหน้าประตูทั้งสองด้าน ใช้ระบบเขตปลอดภัยหน้าประตูเดิมของแพตช์ 11 */
   const S9=window.__SAFE9;if(S9&&S9.ZM9)S9.ZM9.rd=5;
   let made=0;
   for(let i=0;i<rd.cnt;i++){for(let t=0;t<400;t++){
    const x=x1+1+Math.floor(Math.random()*(x2-x1-1)),y=y1+1+Math.floor(Math.random()*(y2-y1-1));
    if(!S9||S9.homeOK9('rd',x,y)){spawn(rd,'wolf',x,y);made++;break}}}
   /* จุดสังเกต ชื่อไม่ซ้ำกัน อยู่ในโซนของตัวเองทุกจุด */
   const q=n=>x1+Math.round((x2-x1)*n);
   W.push(
    {z:'re',n:'ทางไปเมืองหลวงเมฆาคราม ผ่านทางหมาป่า (ต้องถึงหลอมรวมขั้น 5)',x:x1-4,y:mid},
    {z:'rd',n:'ทางกลับหมู่บ้านลำธารใส',x:x1+3,y:mid},
    {z:'rd',n:'ศิลาเตือนภัยหมาป่า',x:q(.2),y:mid,lm:'ก้อนศิลาสูงเท่าอก สลักคำเตือนว่าหมาป่าวายุครามชุกชุมตั้งแต่ตรงนี้ไปจนถึงเมืองหลวง'},
    {z:'rd',n:'ป้ายไม้ครึ่งทางหมาป่า',x:q(.5),y:mid,lm:'ป้ายไม้เก่าตั้งอยู่กลางทาง ดินรอบๆมีรอยเล็บและรอยเท้าหมาป่าเต็มไปหมด เดินมาได้ครึ่งทางแล้ว'},
    {z:'rd',n:'ลำธารตื้นกลางทางหมาป่า',x:q(.75),y:mid,lm:'ลำธารตื้นไหลตัดผ่านทาง น้ำเย็นใส ริมตลิ่งมีรอยเท้าหมาป่ามากินน้ำ'},
    {z:'rd',n:'ทางเข้าเมืองหลวงเมฆาคราม',x:x2-3,y:mid},
    {z:'c',n:'ทางออกสู่ทางหมาป่า กลับหมู่บ้าน',x:cap.r[0]+3,y:mid});
   /* เสียงฝีเท้ากับเสียงบรรยากาศ ใช้ชุดเดียวกับหุบเขาหมาป่า (ถ้าไม่มีชุดเสียง เกมจะใช้เสียงปกติเอง) */
   (window.__FZ=window.__FZ||{}).rd='w';(window.__FA=window.__FA||{}).rd='w';
   /* อธิบายทางครั้งแรกที่เดินเข้า */
   let seenRd=0;setInterval(()=>{if(mode!=='play'||seenRd)return;const z=zoneAt(S.x,S.y);if(z&&z.id==='rd'){seenRd=1;setTimeout(()=>{if(zoneAt(S.x,S.y)===z)say('ทุ่งดินแห้งไปทางตะวันออกจนถึงเมืองหลวง มีหมาป่าวายุครามขั้น 5 ระวังตัว')},1200)}},700);
   try{TIPS.push('ทางจากหมู่บ้านไปเมืองหลวงมีหมาป่าวายุครามชุกชุม ควรถึงหลอมรวมขั้น 5 และพกโอสถสมานแผล')}catch(e){}
   /* บันทึกการอัพเดท (F5) */
   try{const nx=()=>Math.max(...NEWS.map(n=>n.id))+1;
    if(!NEWS.some(n=>n.h==='หมู่บ้านใหม่ และทุ่งกระต่ายสี่ทิศ'))NEWS.push({id:nx(),d:'2026-10-28',c:[C_MAP],h:'หมู่บ้านใหม่ และทุ่งกระต่ายสี่ทิศ',t:'ทุ่งกระต่ายอยู่รอบหมู่บ้านทั้งสี่ทิศ เดินต่อเนื่องจากหมู่บ้านได้เลย และลบป่าชายหมู่บ้านออก',x:[
     'ทุ่งกระต่ายมี 4 ทุ่ง ตะวันออก ตะวันตก เหนือ และใต้ ล้อมหมู่บ้านลำธารใส แต่ละทุ่งมีกระต่าย 25 ตัว เกิดใหม่ใน 20 วินาที กระต่ายไม่ไล่และไม่โจมตี',
     'ลบป่าชายหมู่บ้านออกแล้ว แผนที่เก่า คือ ป่าไผ่ หุบเขาหมาป่า เมืองหลวง และสำนัก ถูกย้ายไปอยู่ไกลออกไป',
     'เมนูแผนที่ (M) ในหมู่บ้านและทุ่งกระต่าย แสดงจุดหมายของทุกเขตที่เดินต่อเนื่องกันได้ เลือกแล้วเดินอัตโนมัติ',
     'ทุ่งกระต่ายแต่ละทุ่งมีบรรยากาศและจุดสังเกตของตัวเอง มีป่าย่อย และมีสมุนไพรเล็กน้อยในทุ่งเหนือและทุ่งใต้']});
    if(!NEWS.some(n=>n.h==='พิกัดทั้งโลกเป็นบวก'))NEWS.push({id:nx(),d:'2026-10-28',c:[C_MAP,C_SYS],h:'พิกัดทั้งโลกเป็นบวก',t:'ย้ายแผนที่ทั้งหมดให้พิกัดไม่ติดลบ หมู่บ้านอยู่กลางแผนที่ พิกัด 0 ถึง 500',x:[
     'หมู่บ้านลำธารใสอยู่พิกัด x 0 ถึง 500 และ y 0 ถึง 500 ตัวละครเกิดที่กลางหมู่บ้าน',
     'ทิศ เหนือคือ y ลดลง ใต้คือ y เพิ่มขึ้น ตะวันออกคือ x เพิ่มขึ้น ตะวันตกคือ x ลดลง',
     'เซฟเก่าถูกย้ายตำแหน่งให้อัตโนมัติหนึ่งครั้ง ทั้งตำแหน่งตัวละครและของที่ตกอยู่บนพื้น ไม่ต้องทำอะไรเพิ่ม']})}catch(e){}
   try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-10-28',c:[C_MAP],h:'ทางหมาป่าสู่เมืองหลวง',t:'เพิ่มทางหมาป่าเชื่อมหมู่บ้านลำธารใสไปเมืองหลวงเมฆาคราม มีหมาป่าวายุคราม ขั้น 5 ตลอดทาง',x:[
    'ทางเริ่มจากขอบตะวันออกของทุ่งกระต่ายตะวันออก เดินไปทางตะวันออกจนถึงเมืองหลวงเมฆาคราม',
    'ต้องถึงหลอมรวมลมปราณ ขั้น 5 จึงเข้าทางนี้ได้ ตรงกับขั้นที่เมืองหลวงรับ ขั้นต่ำกว่าจะถูกผลักกลับพร้อมข้อความ',
    'มีหมาป่าวายุคราม ขั้น 5 ประมาณ 40 ตัวเดินวนตลอดทาง ตายแล้วเกิดใหม่ใน 1 นาที ใกล้ประตูทั้งสองฝั่งเป็นเขตปลอดภัย',
    'มีจุดสังเกตตลอดทาง คือ ศิลาเตือนภัยหมาป่า ป้ายไม้ครึ่งทาง และลำธารตื้น กด M ดูจุดหมายของแผนที่']})}catch(e){}
   console.log('PATCH21 ทางหมาป่า',rd.r,'หมาป่า',made,'ตัว')
  }
 }
}catch(e){console.error('PATCH21',e)}

//#endregion [game 001270]

//#region [game 001280] PATCH 32 เมืองหลวงขยาย ขั้นที่ 1 (รอบที่ 7 วันที่ 1 พ.ย. 2569) พิกัดบวกทั้งหมด ไม่ลบ…
/* ===== PATCH 32 เมืองหลวงขยาย ขั้นที่ 1 (รอบที่ 7 วันที่ 1 พ.ย. 2569) พิกัดบวกทั้งหมด ไม่ลบโค้ดเดิม =====
 ผลค้นคว้านิยายเซียน (กฎข้อ 10.1) จดซ้ำไว้ใน reports/status.md:
 1) ตลาดเซียน เช่นตลาดเจี่ยเฉิน ใน Sect Master's Immortal Journey: ผู้ฝึกตนมาเตรียมเสบียงก่อนออกเดินทางและมาพักฟื้นหลังกลับ ในตลาดมีค่ายกลห้ามบิน
 2) ตลาดมืดแลกวัตถุดิบอสูร พืชวิญญาณ ยันต์ โอสถ ด้วยการแลกของกัน
 3) หอประมูลและงานประลองการปรุงยา โอสถที่ปรุงในงานถูกนำออกประมูลต่อทันที (Battle Through the Heavens และเรื่องอื่น)
 4) หอภารกิจ: เก็บสมุนไพร ล่าอสูร ตามหาสัตว์เลี้ยงที่หายไป รางวัลเป็นแต้มผลงานและหินวิญญาณ แนะนำตามขั้นพลัง (Who Let Him Cultivate)
 5) ลานประลองและตารางอันดับ ท้าชิงเพื่อแทนที่อันดับ (I Am Overlord) เก็บไว้ทำรอบถัดไป
 6) หอคัมภีร์และศาลาอ่านตำราของสำนัก โรงเตี๊ยมและร้านน้ำชาเป็นที่แลกข่าวลือของผู้ฝึกตน
 การขยาย: ต่อจากแถบเดิมไปทางตะวันออกและใต้ เป็น 491 x 491 ช่อง ตรวจแล้วไม่ทับโซนอื่น ทางหมาป่าสร้างจากแถบเดิมแล้ว (PATCH 21) จึงไม่ถูกกระทบ */
try{
 const cap=Z.find(a=>a.id==='c');
 if(!cap){console.error('CAP7 ไม่พบเมืองหลวง')}
 else if(!cap.big7){
  const nr=[cap.r[0],cap.r[1],cap.r[0]+490,cap.r[1]+490];
  const hit=Z.filter(a=>a!==cap&&!(nr[2]<a.r[0]||nr[0]>a.r[2]||nr[3]<a.r[1]||nr[1]>a.r[3])).map(a=>a.id);
  if(nr.some(v=>!Number.isFinite(v)||v<0))console.error('CAP7 พิกัดเมืองหลวงผิด',nr);
  else if(hit.length)console.error('CAP7 ขยายทับโซนอื่น ยกเลิก',hit);
  else{
   cap.r=nr;cap.big7=1;
   const X=nr[0],Y=nr[1];
   const addW=o=>{if(W.some(a=>a.n===o.n))return null;const w=Object.assign({z:'c',cap7:1},o);w.x=Math.max(nr[0]+1,Math.min(nr[2]-1,X+o.x));w.y=Math.max(nr[1]+1,Math.min(nr[3]-1,Y+o.y));W.push(w);return w};
   const has7=id=>(S.inv.find(a=>a&&a.id===id)||{q:0}).q;
   const pk=L=>L[Math.floor(Math.random()*L.length)];
   const dn=()=>Math.floor(Date.now()/864e5);
   const st7=()=>{const k=new Date().toISOString().slice(0,10);if(!S.cq7||typeof S.cq7!=='object'||S.cq7.d!==k)S.cq7={d:k,done:{}};if(!S.cq7.done||typeof S.cq7.done!=='object')S.cq7.done={};return S.cq7};
   const re7=(f,n,ix)=>{f(n);if(mn&&mn.items&&mn.items[ix]){mn.i=ix;say(mn.items[ix].t,1)}};
   const fee7=()=>{try{const f=hfee();return Number.isFinite(f)&&f>0?f:50}catch(e){return 50}};
   /* ย่าน: ชื่อ ช่วงพิกัดสัมพัทธ์ (x1,y1,x2,y2) และคำบรรยายตอนเดินเข้า */
   const DS7=[
    {k:'cm',n:'ย่านตลาดเซียน',r:[112,0,300,75],t:'แผงลอยเรียงสองฝั่งถนน เสียงต่อราคาดังไม่ขาด กลิ่นยาสมุนไพรปนควันธูป'},
    {k:'cl',n:'ย่านหอคัมภีร์',r:[310,0,490,75],t:'ถนนหินเงียบกว่าที่อื่น มีศาลาอ่านตำราและแท่นศิลาจารึกเรียงเป็นแถว'},
    {k:'ci',n:'ย่านโรงเตี๊ยมและร้านน้ำชา',r:[0,30,108,110],t:'ป้ายผ้าโรงเตี๊ยมปลิวตามลม ผู้ฝึกตนเพิ่งกลับจากป่านั่งพักและเล่าเรื่องกันเสียงเบาๆ'},
    {k:'cq',n:'ลานภารกิจเมืองหลวง',r:[112,85,300,160],t:'ลานโล่งหน้าหอภารกิจ ผู้ฝึกตนยืนอ่านกระดานประกาศและรวมกลุ่มก่อนออกเดินทาง'},
    {k:'cg',n:'สวนศิลาและสระบัวทอง',r:[310,85,490,160],t:'ลมเย็น มีเสียงน้ำไหลในคลองเล็ก ก้อนศิลาประหลาดตั้งอยู่ท่ามกลางดอกบัว'},
    {k:'cs',n:'ลานกว้างใต้เมืองหลวง',r:[0,170,490,490],t:'ลานหินกว้างสุดสายตา ลมโกรกจากประตูใต้ ใช้จัดงานเทศกาลและชุมนุมของเมือง'}];
   /* จุดสังเกตเดิม 14 แห่งถูกยกระดับเป็นจุดติดต่อ (กด F) ใน PATCH 34 ด้านล่าง */
   /* บทพูดและข้อมูลกิจกรรม */
   const MS7=[
    {id:'a1',s:'เภสัชกรเฒ่าในตลาดเซียนเก็บยาไม่ทัน ขอขนกระต่ายไปรองห่อยา',i:'fur',q:10,k:1},
    {id:'a2',s:'ช่างหลอมอาวุธต้องการเขี้ยวหมูป่าไปทำด้ามกระบี่ฝึกหัด',i:'tusk',q:6,k:1.5},
    {id:'a3',s:'หมอยาหลวงกำลังปรุงยาแก้พิษ ต้องใช้พิษงูเป็นตัวตั้ง',i:'venom',q:5,k:2},
    {id:'a4',s:'ช่างเกราะหลวงรับงานเกราะหนังไว้เต็มมือ แต่หนังสัตว์ในคลังหมดแล้ว',i:'hide',q:6,k:2},
    {id:'a5',s:'กำแพงเมืองทรุดตัวหลังฝนหนัก ช่างก่อหินขาดศิลาหยาบมาซ่อม',i:'rock',q:8,k:2},
    {id:'a6',s:'นักปรุงยาหญิงหมกมุ่นกับตำรับใหม่จนลืมหาวัตถุดิบ ขาดหญ้าปราณวิญญาณ',i:'herb_sp',q:8,k:1.5}];
   const RUM7=['เขาว่าตลาดเซียนใหญ่ๆ มีค่ายกลห้ามบินคุมอยู่ ใครเหาะเข้ามาโดนค่ายกลโจมตีทันที',
    'หอประมูลจัดงานประลองการปรุงยาเป็นรอบๆ โอสถที่ปรุงได้ในงานจะถูกนำออกประมูลต่อทันที',
    'ตลาดมืดใต้ถนนมักมีวัตถุดิบจากอสูร พืชวิญญาณ ยันต์ และโอสถ แลกกันด้วยของมากกว่าเงิน',
    'ผู้ฝึกตนที่กลับจากป่าลึกมักแวะโรงเตี๊ยมก่อนเสมอ เล่าสิ่งที่พบให้คนอื่นฟังแลกกับเหล้าหนึ่งจอก',
    'หอภารกิจมีทั้งงานเก็บสมุนไพร ล่าอสูร และตามหาสัตว์เลี้ยงที่หายไป ยิ่งขั้นสูงรางวัลยิ่งงาม'];
   const TALE7=['นักเดินทางผู้หนึ่งเล่าว่า ทางหมาป่าสายลมแรงช่วงเย็น หมาป่าจะออกหากินเป็นฝูง ควรพกโอสถสมานแผลไว้เสมอ',
    'พ่อค้าเกวียนเล่าว่าเขาเห็นแสงฟ้าแลบเหนือยอดเขาอสูรทั้งที่ไร้เมฆ ชาวบ้านว่ามีผู้ฝึกตนกำลังเผชิญทัณฑ์สายฟ้า',
    'ศิษย์สำนักหนุ่มเล่าว่า ผู้ที่ตั้งใจฝึกทุกวันแม้เพียงเล็กน้อย จะเหนือกว่าผู้ที่ฝึกหนักแต่หยุดบ่อย'];
   const TIP7=['บรรณารักษ์บอกว่า ผู้จะเข้าสู่แก่นทองคำต้องผ่านทัณฑ์สายฟ้า ควรเตรียมเกราะดี โอสถฟื้นเลือดหลายเม็ด และเปิดวิชาโล่ปราณก่อนฟ้าฟาด',
    'บรรณารักษ์บอกว่า ลมปราณหมดแล้วควรนั่งสมาธิในที่ปลอดภัย อย่าฝืนสู้ต่อ',
    'บรรณารักษ์บอกว่า หอภารกิจจะเปลี่ยนงานทุกวัน ผู้ที่ส่งของครบจะได้ทั้งเหรียญทองและแต้มฝึกฝน'];
   const RID7=[{q:'ไร้รูปร่าง แต่เซียนทุกคนต้องดูดซับทุกวัน คืออะไร',o:['ลมปราณ','ฝุ่นดิน','หมอกเช้า'],a:0},
    {q:'สิ่งที่ผู้ฝึกตนต้องผ่านแต่ไม่มีใครอยากผ่าน คืออะไร',o:['ประตูเมือง','ทัณฑ์สายฟ้า','ตลาดเช้า'],a:1},
    {q:'ยิ่งขัดยิ่งคม ยิ่งปล่อยทิ้งยิ่งขึ้นสนิม คืออะไร',o:['กระบี่','ก้อนหิน','ผ้าไหม'],a:0}];
   const SP7=['pill_hp','pill_qi','pill_hp2','pill_qi2'];
   /* กิจกรรม 1: หอภารกิจ (3 งานต่อวัน เปลี่ยนทุกวัน) */
   NPC7.cmis=n=>{const s=st7(),d=dn(),pick=[d%6,(d+2)%6,(d+4)%6].map(i=>MS7[i]);
    menu(n.n+' ภารกิจวันนี้',pick.map(m=>({t:(s.done[m.id]?'ส่งแล้ว ':'')+I[m.i].n+' '+m.q+' ชิ้น (มี '+has7(m.i)+') รางวัล '+Math.round(40*(S.step+1)*m.k)+' เหรียญทอง และแต้มฝึกฝน '+Math.round(60*(S.step+1)*m.k),m})),{ent:x=>{const m=x.m,ix=mn.i;
     if(s.done[m.id])return say('ภารกิจนี้ส่งแล้ว รอพรุ่งนี้');
     say(m.s);const b=has7(m.i);if(b<m.q)return say('ยังขาด '+I[m.i].n+' อีก '+(m.q-b)+' ชิ้น');
     remN(m.i,m.q,'cmis,'+m.id+','+S.step+','+d);if(b-has7(m.i)<m.q)return say('ส่งของไม่สำเร็จ ลองใหม่');
     const c=Math.round(40*(S.step+1)*m.k),e=Math.round(60*(S.step+1)*m.k);s.done[m.id]=1;mny('cmis,'+m.id+','+S.step+','+d,()=>{S.coin=(S.coin||0)+c});xpg('cmx,'+m.id+','+S.step+','+d,()=>{S.exp+=e});sfx('capdone');say('ส่งภารกิจสำเร็จ ได้ '+c+' เหรียญทอง และแต้มฝึกฝน '+e);re7(NPC7.cmis,n,ix)}})};
   /* กิจกรรม 2: โรงเตี๊ยม พักฟื้นและฟังเรื่องเล่า */
   NPC7.cinn=n=>menu(n.n+' (มี '+wallet9()+')',[{t:'พักห้องชั้นดี ฟื้นเลือดและปราณจนเต็ม ราคา '+priceFull(fee7()),a:'rest'},{t:'ฟังเรื่องเล่าของนักเดินทาง ฟรี',a:'tale'}],{ent:x=>{const ix=mn.i;
    if(x.a==='rest')return payMenu(fee7(),'พักห้องชั้นดี',()=>{S.hp=mhp();S.qi=mqi();sfx('capinn');say('หลับสบายตลอดคืน เลือดและปราณเต็มแล้ว')},()=>re7(NPC7.cinn,n,ix),'heal,'+S.step);
    say(pk(TALE7))}});
   /* กิจกรรม 3: ร้านน้ำชา ข่าวลือ ปริศนารายวัน ชาฟื้นปราณ */
   NPC7.ctea=n=>{const s=st7();menu(n.n,[{t:'ฟังข่าวลือยุทธภพ ฟรี',a:'rum'},{t:'ทายปริศนาประจำวัน ถูกได้รางวัล'+(s.rid?' (วันนี้ทายแล้ว)':''),a:'rid'},{t:'ดื่มชาหอมลมปราณ ฟื้นปราณ 30 เปอร์เซ็นต์ ราคา 5 หินต่ำ',a:'tea'}],{ent:x=>{const ix=mn.i;
     if(x.a==='rum')return say(pk(RUM7));
     if(x.a==='tea')return payMenu(5,'ชาหอมลมปราณ',()=>{S.qi=Math.min(mqi(),S.qi+Math.round(mqi()*.3));sfx('captea');say('ชาอุ่นกลิ่นหอม ลมปราณฟื้นขึ้น')},()=>re7(NPC7.ctea,n,ix),'tea');
     if(s.rid)return say('วันนี้ทายปริศนาไปแล้ว พรุ่งนี้มาใหม่');
     const q=RID7[dn()%RID7.length];
     menu('ปริศนา '+q.q,q.o.map((t,i)=>({t,ok:i===q.a})),{ent:y=>{s.rid=1;
      if(y.ok){const c=10*(S.step+1),e=40*(S.step+1);mny('ridl,'+S.step+','+dayKey(),()=>{S.coin=(S.coin||0)+c});xpg('rdx,'+S.step+','+dayKey(),()=>{S.exp+=e});sfx('capwin');say('ตอบถูก ได้ '+c+' เหรียญทอง และแต้มฝึกฝน '+e)}else{sfx('caplose');say('ตอบผิด เสี่ยวเอ้อร์ยิ้มแล้วบอกให้มาลองใหม่พรุ่งนี้')}
      NPC7.ctea(n)}})}})};
   /* กิจกรรม 4: หอคัมภีร์ อ่านตำรารายวัน */
   NPC7.clib=n=>{const s=st7();menu(n.n,[{t:'อ่านคัมภีร์ประจำวัน รับแต้มฝึกฝน '+80*(S.step+1)+(s.lib?' (วันนี้อ่านแล้ว)':''),a:'rd'},{t:'ขอคำแนะนำเรื่องการฝึกตน ฟรี',a:'tp'}],{ent:x=>{const ix=mn.i;
     if(x.a==='tp')return say(pk(TIP7));
     if(s.lib)return say('วันนี้อ่านครบแล้ว จิตใจต้องพักให้ซึมซับ มาใหม่พรุ่งนี้');
     s.lib=1;const e=80*(S.step+1);xpg('clx,'+S.step+','+dayKey(),()=>{S.exp+=e});sfx('caplib');say('อ่านคัมภีร์แล้ว ได้แต้มฝึกฝน '+e);re7(NPC7.clib,n,ix)}})};
   /* กิจกรรม 5: แผงลอยตลาดเซียน ขายโอสถพื้นฐาน (เคารพขั้นที่ต้องถึงของของเดิม) */
   NPC7.cstall=n=>{const L=SP7.filter(id=>I[id]&&I[id].p>0);menu(n.n+' (มี '+wallet9()+')',L.map(id=>({t:I[id].n+' ราคา '+priceFull(I[id].p),id})),{ent:x=>{const ix=mn.i;
     if(typeof lvOk==='function'&&!lvOk(x.id,1))return;
     payMenu(I[x.id].p,I[x.id].n,()=>{add(x.id,1);sfx('capshop');say('ซื้อ '+I[x.id].n+' 1 เม็ด')},()=>re7(NPC7.cstall,n,ix),'shop,'+x.id+',1')}})};
   addW({n:'ผู้ดูแลหอภารกิจหลัวเฟิง',x:200,y:122,npc:'cmis'});
   addW({n:'เถ้าแก่เนี้ยหลิวชุนเหม่ย แห่งโรงเตี๊ยมเมฆาพักใจ',x:32,y:62,npc:'cinn'});
   addW({n:'เสี่ยวเอ้อร์จางไป๋ แห่งร้านน้ำชาลมฟ้า',x:82,y:72,npc:'ctea'});
   addW({n:'บรรณารักษ์เฒ่าสวี่หมิง แห่งหอคัมภีร์ฟ้าลิขิต',x:400,y:38,npc:'clib'});
   addW({n:'พ่อค้าแผงลอยโหยวต้ากง',x:200,y:38,npc:'cstall'});
   Object.assign(NPCDO,{cmis:'รับภารกิจส่งวัตถุดิบประจำวัน แลกเหรียญทองและแต้มฝึกฝน',cinn:'พักฟื้นเลือดและปราณ ฟังเรื่องเล่านักเดินทาง',ctea:'ฟังข่าวลือ ทายปริศนา ดื่มชาฟื้นปราณ',clib:'อ่านคัมภีร์ประจำวันรับแต้มฝึกฝน',cstall:'ซื้อโอสถพื้นฐานจากแผงลอย'});
   ['cmis','cinn','ctea','clib','cstall'].forEach(k=>{VD['npc_'+k]=.5});
   /* บอกชื่อย่านตอนเดินเข้า (ไม่พูดซ้ำถ้ายังอยู่ย่านเดิม) */
   let last7='';
   setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||z.id!=='c'){last7='';return}
    const d=DS7.find(a=>S.x>=X+a.r[0]&&S.x<=X+a.r[2]&&S.y>=Y+a.r[1]&&S.y<=Y+a.r[3]),k=d?d.n:'';
    if(k!==last7){last7=k;if(d)say('เข้าสู่'+d.n+' '+d.t)}}catch(e){}},900);
   /* ตัวตรวจเบื้องหลัง (CHK ทำงานทุก 4 วินาที) และซ่อมสถานะภารกิจที่เสีย */
   CHK.push(()=>{const o=[],c=Z.find(a=>a.id==='c');if(!c||!c.big7)return o;
    if(c.r[2]-c.r[0]<400||c.r[3]-c.r[1]<400)o.push('เมืองหลวงเล็กกว่า 400 ช่อง');
    if(c.r.some(v=>!Number.isFinite(v)||v<0))o.push('พิกัดเมืองหลวงผิดปกติ');
    const seen={};W.forEach(w=>{if(!w.cap7)return;if(seen[w.n])o.push('ชื่อซ้ำ '+w.n);seen[w.n]=1;const z=zoneAt(w.x,w.y);if(!z||z.id!=='c')o.push('จุดอยู่นอกเมืองหลวง '+w.n);if(w.npc&&!NPC7[w.npc])o.push('NPC ไม่มีบทพูด '+w.n)});
    try{st7()}catch(e){S.cq7={d:'',done:{}};o.push('สถานะภารกิจเมืองหลวงเสีย ซ่อมแล้ว')}
    return o});
   /* ประกาศและเคล็ดลับสำหรับผู้เล่น */
   try{TIPS.push('เมืองหลวงขยายใหญ่แล้ว มีหอภารกิจ โรงเตี๊ยม ร้านน้ำชา หอคัมภีร์ และแผงลอย กด M เลือกผู้ดูแลแล้ว Shift N เดินไปหา กด Enter คุย')}catch(e){}
   try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-01',c:[C_MAP],h:'เมืองหลวงขยายใหญ่ และกิจกรรมใหม่',t:'ขยายเมืองหลวงเมฆาครามเป็น 491 x 491 ช่อง แบ่งเป็น 6 ย่าน และเพิ่มกิจกรรมใหม่ 5 อย่าง',x:[
     'ย่านใหม่ คือ ตลาดเซียน หอคัมภีร์ โรงเตี๊ยมและร้านน้ำชา ลานภารกิจ สวนศิลาและสระบัวทอง และลานกว้างใต้เมือง เดินเข้าแล้วระบบจะบอกชื่อย่าน',
     'หอภารกิจ ให้งานส่งวัตถุดิบ 3 งานต่อวัน เปลี่ยนทุกวัน ได้เหรียญทองและแต้มฝึกฝนตามขั้นพลัง',
     'โรงเตี๊ยมพักฟื้นเลือดและปราณ ร้านน้ำชามีข่าวลือ ปริศนารายวัน และชาฟื้นปราณ',
     'หอคัมภีร์อ่านตำราได้วันละครั้งรับแต้มฝึกฝน แผงลอยตลาดเซียนขายโอสถพื้นฐาน',
     'มีจุดสังเกต 14 แห่งให้เดินสำรวจ ทางหมาป่ายังเข้าเมืองที่ประตูตะวันตกเหมือนเดิม']})}catch(e){}
   /* ===== PATCH 34 (รอบที่ 7) จุดติดต่อทุกพื้นที่ น้ำเฉพาะย่าน และลานประลองท้าชิงอันดับ =====
    ผลค้นคว้า (กฎ 10.1): ตลาดเซียนในนิยายเป็นที่แลกของและรับข่าว ศาลาและโรงเตี๊ยมเป็นที่พักฟื้นของผู้ฝึกตน หอภารกิจให้งานตามขั้น ลานประลองมีตารางอันดับ ท้าชิงผู้ครองอันดับเพื่อแทนที่ (I Am Overlord)
    ทุกจุดติดต่อ: กด Enter ใกล้ตัว (ปุ่มเดิมที่มีครบทั้งคีย์บอร์ด แผงปุ่มสัมผัส และเมนูโทรศัพท์) มีคำอธิบาย ประโยชน์ และการใช้งานจริงอย่างน้อย 1 อย่าง */
   cap.poi7=1;window.__CAPD=(x,y)=>{const d=DS7.find(a=>x>=X+a.r[0]&&x<=X+a.r[2]&&y>=Y+a.r[1]&&y<=Y+a.r[3]);return d?d.k:null};
   try{if(window.__ADDWATER){
    window.__ADDWATER({id:'cgpond',n:'สระดอกบัวทอง',t:'pond',c:[X+400,Y+130],r:4,mud:1.2,loop:'r_lp_lake_1',R:26,g:.28,frogs:1});
    window.__ADDWATER({id:'cgcanal',n:'คลองเล็กชมจันทร์',t:'stream',w:1.2,mud:1.5,pts:[[X+312,Y+150],[X+345,Y+140],[X+380,Y+144],[X+420,Y+151],[X+488,Y+148]],bridge:[[X+340,Y+138,X+340,Y+145]],loop:'r_lp_stream_1',R:42,g:.4})}}catch(e){console.error('CAP7 น้ำ',e)}
   const dir7=()=>{const L=W.filter(w=>w.cap7&&w.npc&&!/^poi_/.test(w.npc));menu('ถามทางในเมืองหลวง',L.map(w=>({t:w.n+' อยู่ '+rel(w.x-S.x,w.y-S.y)+' ประมาณ '+Math.round(dist(S,w))+' ก้าว',w})),{ent:x=>{goal=x.w;mode='play';say('เดินไป'+nmS(x.w.n));walk=true}})};
   const sell7=(p,n)=>{const L=Object.keys(SELLP).map(id=>({id,q:has7(id)})).filter(a=>a.q>0&&I[a.id]);if(!L.length)return say('ยังไม่มีวัตถุดิบจะขาย');
    menu('ขายวัตถุดิบให้พ่อค้าตลาดนัด บวก 10%',L.map(a=>({t:I[a.id].n+' '+a.q+' ชิ้น ขายรวม '+Math.round(a.q*SELLP[a.id]*1.1)+' เหรียญทอง',a})),{ent:x=>{const id=x.a.id,b=has7(id);if(b<1)return say('ไม่มีของนี้แล้ว');remN(id,b,'sell7,'+id+','+b);if(has7(id)>=b)return say('ขายไม่สำเร็จ');const g=Math.round(b*SELLP[id]*1.1);mny('sell7,'+id+','+b,()=>{S.coin=(S.coin||0)+g});sfx('capshop');say('ขาย '+I[id].n+' '+b+' ชิ้น ได้ '+g+' เหรียญทอง');sell7(p,n)}})};
   const prog7=()=>{const nm=typeof realmName==='function'?realmName(S.step):'ขั้น '+(S.step+1),need=R[S.step]?R[S.step][3]:0;say('ขั้นพลัง '+nm+' แต้มฝึกฝน '+Math.floor(S.exp)+' จาก '+need+(S.exp>=need?' พอแล้ว กด B ทะลวงขั้น':' ขาด '+Math.ceil(need-S.exp)))};
   const rest7=(p)=>{const s=st7();s.rest=s.rest&&typeof s.rest==='object'?s.rest:{};const c=s.rest[p.k]|0;if(c>=3)return say('วันนี้ใช้ที่นี่ครบ 3 ครั้งแล้ว พรุ่งนี้มาใหม่');
    const h0=S.hp,q0=S.qi;S.hp=Math.min(mhp(),S.hp+Math.round(mhp()*(p.e.h||0)));S.qi=Math.min(mqi(),S.qi+Math.round(mqi()*(p.e.q||0)));
    if(S.hp===h0&&S.qi===q0)return say('เลือดและลมปราณเต็มอยู่แล้ว ยังไม่ต้องใช้');s.rest[p.k]=c+1;say('นั่งพักแล้ว '+(S.hp>h0?'เลือดฟื้น ':'')+(S.qi>q0?'ลมปราณฟื้น ':'')+(c+1)+' จาก 3 ครั้งวันนี้')};
   const tip7=()=>{const T=[];if(S.hp<mhp()*.4)T.push('เลือดเจ้าต่ำ กินโอสถฟื้นเลือดหรือไปโรงเตี๊ยมก่อนออกล่า');if(S.qi<mqi()*.3)T.push('ลมปราณเหลือน้อย นั่งสมาธิ กด Z ในที่ปลอดภัย');if(!S.wpn)T.push('เจ้ายังไม่ได้สวมอาวุธ ไปซื้อที่ร้านหลอมอาวุธ แล้วกด C สวมใส่');if(!S.arm)T.push('เจ้ายังไม่ได้สวมเกราะ เกราะลดความเสียหายจากอสูรและสายฟ้า');
    if([17,18,19,27,28,29,37,38,39].includes(S.step))T.push('ใกล้ขั้นสูงสุดของขั้นใหญ่แล้ว การทะลวงต้องผ่านทัณฑ์สายฟ้า เตรียมเกราะดี โอสถฟื้นเลือดหลายเม็ด และวิชาโล่ปราณก่อนกด B');T.push('กด R เช็คพิกัดและพื้นที่ที่ยืนอยู่ กด A ฟังอสูรรอบตัว กด P ฟังผู้เล่นรอบตัว');say(T.slice(0,2).join(' '))};
   const board7=()=>{const s=st7(),d=dn(),L=[d%6,(d+2)%6,(d+4)%6].map(i=>MS7[i]);say('ภารกิจวันนี้ '+L.map(m=>(s.done[m.id]?'ส่งแล้ว ':'ยังไม่ส่ง ')+I[m.i].n+' '+m.q+' ชิ้น มีอยู่ '+has7(m.i)).join(' ต่อไป ')+' ส่งได้ที่ผู้ดูแลหอภารกิจ')};
   const players7=()=>{if(typeof A.pradar==='function')A.pradar();else say('ยังไม่พบผู้เล่นอื่นใกล้ตัว')};
   const zones7=()=>{const L=Z.filter(z=>!z.inn&&!/^bd_/.test(z.id)&&z.mons&&z.mons.length).map(z=>{const cx=(z.r[0]+z.r[2])/2,cy=(z.r[1]+z.r[3])/2;return{t:z.n+' เหมาะกับขั้น '+((z.min|0)+1)+' ขึ้นไป อสูร '+z.mons.map(k=>MD[k]?MD[k].n:k).join(' ')+' อยู่ '+rel(cx-S.x,cy-S.y)+' ประมาณ '+Math.round(Math.hypot(cx-S.x,cy-S.y))+' ก้าว'}});if(!L.length)return say('ยังไม่มีข้อมูลเขตผจญภัย');menu('ยามเมืองแนะนำเขตผจญภัย',L)};
   const news7=()=>{const L=(typeof NEWS!=='undefined'?NEWS:[]).slice(-3).reverse().map(n=>n.h);say(L.length?'ข่าวล่าสุด '+L.join(' ต่อไป ')+' กด F5 อ่านรายละเอียด':'ยังไม่มีข่าว')};
   const help7=()=>{readL('ปุ่มพื้นฐาน',['กด M เลือกสถานที่ กด Enter เดินไปเอง','กด N ถามทิศของเป้าหมาย','กด Enter คุยหรือใช้สิ่งที่อยู่ข้างตัว','กด R ฟังตำแหน่ง','กด A ฟังรอบตัว กด P ฟังผู้เล่นใกล้ตัว','กด L ดูสถานะ'])};
   const scout7=()=>{const L=Z.filter(z=>z.mons&&z.mons.length).map(z=>{const a=MS.filter(m=>!m.dead&&m.z===z.id);let d=1e9;a.forEach(m=>{d=Math.min(d,Math.hypot(m.x-S.x,m.y-S.y))});return a.length?z.n+' มี '+a.length+' ตัว ตัวที่ใกล้ที่สุดห่าง '+Math.round(d)+' ก้าว':null}).filter(Boolean);say(L.length?'ผู้เฝ้าหอรายงาน '+L.slice(0,8).join(' ต่อไป '):'ผู้เฝ้าหอมองไม่เห็นอสูรตัวใด')};
   const PO7=[
    ['gate','ซุ้มประตูตลาดเซียน',120,38,'ซุ้มไม้ทาชาดแดง แขวนโคมกระดาษเรียงเป็นแถว ใต้ซุ้มมีป้ายห้ามเหาะเหินในเขตตลาด','ถามทางไปแผงลอย หอภารกิจ โรงเตี๊ยม ร้านน้ำชา หอคัมภีร์ แล้วให้เดินไปให้เอง','dir'],
    ['stall','ลานแผงลอยเรียงราย',165,20,'แผงผ้าใบเรียงกันยาว มีทั้งยันต์ ผลึกหิน และหนังสัตว์วางขายคละกัน','ขายวัตถุดิบจากอสูรให้พ่อค้าตลาดนัด ได้ราคาสูงกว่าปกติ 10 เปอร์เซ็นต์','sell'],
    ['stele','ศิลาจารึกวิถีเซียน',330,38,'ศิลาสูงเท่าสองคนยืน สลักขั้นพลังเรียงลงมา ตัวอักษรลึกจนคลำได้ด้วยมือ','อ่านขั้นพลัง แต้มฝึกฝนที่มี และแต้มที่ต้องใช้ขึ้นขั้นถัดไป','prog'],
    ['read','ศาลาอ่านตำราริมคลอง',455,20,'ศาลาไม้ไผ่ริมคลองเล็ก ผู้อ่านนั่งพิงเสากันเงียบๆ มีกลิ่นกระดาษเก่าและหมึกจีน','นั่งพักอ่านตำรา ฟื้นลมปราณ 25 เปอร์เซ็นต์ วันละ 3 ครั้ง','rest',{h:0,q:.25}],
    ['sign','ป้ายผ้าโรงเตี๊ยมเมฆาพักใจ',30,45,'ป้ายผ้าสีเขียวหม่น ปักอักษรเป็นลายเมฆ ปลิวตามลมหน้าประตูโรงเตี๊ยม','ขอชาร้อนฟรี ฟื้นเลือด 15 เปอร์เซ็นต์ วันละ 3 ถ้วย','rest',{h:.15,q:0}],
    ['chess','โต๊ะหมากรุกริมถนน',60,100,'โต๊ะหินสลักกระดานหมากรุก ชายชรานั่งคิดนานจนชากลายเป็นน้ำแข็ง','ขอคำแนะนำจากชายชราตามสภาพตัวเจ้าตอนนี้ เช่น เลือดต่ำ ไม่มีอาวุธ ใกล้ทัณฑ์สายฟ้า','tip'],
    ['flag','เสาธงเมืองหลวงเมฆาคราม',150,100,'เสาไม้สูงลิ่ว ธงสีฟ้าครามปักลายเมฆโบกสะบัด เสียงผ้าฟาดลมได้ยินไกล','ฟังสรุปภารกิจวันนี้ว่าส่งแล้วหรือยัง และของที่มีอยู่เท่าไร ไม่ต้องเดินไปหอภารกิจ','board'],
    ['plaza','ลานรวมพลนักผจญภัย',260,140,'ลานปูหินกว้าง ผู้ฝึกตนนัดหมายรวมกลุ่มก่อนออกล่าอสูรที่นี่ รอยเท้าสึกเป็นร่อง','ฟังว่ามีผู้เล่นอื่นอยู่ใกล้ตรงไหน ใช้นัดรวมกลุ่มก่อนไปล่าอสูร','players'],
    ['lotus','สระดอกบัวทอง',400,117,'สระน้ำใสมีดอกบัวสีทองแซมอยู่ ปลาตัวเล็กว่ายตามเงาคนเดินผ่าน','ชมดอกบัวทอง ฟื้นเลือดและลมปราณอย่างละ 10 เปอร์เซ็นต์ วันละ 3 ครั้ง','rest',{h:.1,q:.1}],
    ['moon','ศาลาชมจันทร์',440,100,'ศาลาหลังคาโค้งบนเนินเล็ก ยามค่ำเห็นทั้งเมืองหลวงและแสงโคมเรียงเป็นสาย','นั่งพักชมจันทร์ ฟื้นเลือดและลมปราณอย่างละ 20 เปอร์เซ็นต์ วันละ 3 ครั้ง','rest',{h:.2,q:.2}],
    ['bridge','สะพานไม้โค้งข้ามคลอง',340,131,'สะพานไม้โค้งสูงเหนือคลองเล็ก เหยียบแล้วไม้ลั่นเอี๊ยดเบาๆ ใต้สะพานมีน้ำไหลรินตลอดเวลา','ฟังวิธีกดปุ่มเดินทาง ถามทาง ติดต่อ และเช็คพิกัดว่ายืนอยู่บนพื้นอะไร','help'],
    ['south','ประตูเมืองทิศใต้',245,485,'ประตูหินสูงใหญ่ สลักรูปมังกรเมฆา ยามเมืองยืนเฝ้า ค่ายกลคุ้มกันเมืองเรืองแสงจางๆ','ถามยามเมืองว่าเขตผจญภัยไหนเหมาะกับขั้นเท่าไร มีอสูรอะไร และอยู่ทิศไหน','zones'],
    ['yard','ลานกว้างหน้าประตูใต้',245,440,'ลานโล่งกว้างพอให้ขบวนม้าหลายสิบตัวผ่านพร้อมกัน มีรอยล้อเกวียนสึกพื้นหิน','ฟังข่าวเมืองล่าสุดโดยไม่ต้องเปิดเมนู','news'],
    ['tower','หอสังเกตการณ์ยามเมือง',60,300,'หอไม้สามชั้นสูงเหนือหลังคาบ้าน ยามบนหอตีกลองบอกเวลาเป็นระยะ','ฟังรายงานว่าเขตไหนมีอสูรกี่ตัว และตัวที่ใกล้ที่สุดห่างเท่าไร','scout']];
   const LAB={dir:'ถามทางไปสถานที่ในเมืองหลวง',sell:'ขายวัตถุดิบ',prog:'อ่านความก้าวหน้าขั้นพลัง',rest:'นั่งพักฟื้นตัว',tip:'ขอคำแนะนำจากชายชรา',board:'ฟังสรุปภารกิจวันนี้',players:'ฟังผู้เล่นอื่นรอบตัว',zones:'ถามเขตผจญภัยที่เหมาะกับเจ้า',news:'ฟังข่าวเมือง',help:'ฟังวิธีกดปุ่มและเช็คพื้นที่',scout:'ฟังรายงานอสูรทั่วแผนที่'};
   const ACT7={dir:dir7,sell:sell7,prog:prog7,rest:rest7,tip:tip7,board:board7,players:players7,zones:zones7,news:news7,help:help7,scout:scout7};
   PO7.forEach(a=>{const p={k:a[0],n:a[1],d:a[4],u:a[5],a:a[6],e:a[7]||{},lab:LAB[a[6]]},ty='poi_'+p.k;
    NPC7[ty]=n=>menu(n.n,[{t:'ฟังคำอธิบายและประโยชน์',a:'info'},{t:p.lab,a:'use'}],{ent:x=>{if(x.a==='info')return say(p.d+' ประโยชน์ '+p.u);sfx('cappoi');ACT7[p.a](p,n)}});
    NPCDO[ty]=p.u;VD['npc_'+ty]=.5;const w=addW({n:p.n,x:a[2],y:a[3],npc:ty,poi7:1});if(w)w.d7=p.d});
   const near7={};
   setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||z.id!=='c')return;W.forEach(w=>{if(!w.poi7)return;const d=Math.hypot(w.x-S.x,w.y-S.y);if(d<=4&&!near7[w.n]){near7[w.n]=1;say(w.n+' อยู่ใกล้ตรงนี้ '+w.d7+' กด Enter เพื่อติดต่อ')}else if(d>12)near7[w.n]=0})}catch(e){}},800);
   /* ป้ายบอกเขตนอกเมือง: กด Enter อ่านเขต ระดับที่เหมาะ อสูร ของที่ได้ และประโยชน์ (ข้อมูลดึงจากตารางเกมจริง) */
   const ZU={re:'ล่ากระต่ายได้ขนกระต่ายไปส่งภารกิจเภสัชกรที่หอภารกิจเมืองหลวง เหมาะฝึกมือของผู้เริ่มต้น',rw:'ล่ากระต่ายได้ขนกระต่ายและแต้มฝึกฝนแรกเริ่ม ริมบึงมีเสียงน้ำให้ฝึกฟังทิศทาง',rn:'ล่ากระต่ายได้ขนกระต่ายและแต้มฝึกฝน ใกล้ต้นลำธารใส',rs:'ล่ากระต่ายได้ขนกระต่ายและแต้มฝึกฝน เป็นทางไปป่าหมูป่าทางใต้',rd:'ทางไปเมืองหลวง ล่าหมาป่าได้แต้มฝึกฝนมากกว่าทุ่งกระต่าย ต้องพกโอสถฟื้นเลือด',fb:'ล่าหมูป่าได้เขี้ยวหมูป่าไปส่งภารกิจช่างหลอมอาวุธ และแต้มฝึกฝนขั้นต้น ลึกเข้าไปทางใต้มีถิ่นหมูป่าเขี้ยวทองคำ บอสประจำป่า ล้มได้แล้วอาจได้เขี้ยวทองคำ ขายได้ราคาดี',fs:'ล่างูเขียวได้พิษงูไปส่งภารกิจหมอยาหลวง ระวังพิษ พกโอสถไว้'};
   window.__ZB7=(zid,x,y)=>{try{const z=Z.find(a=>a.id===zid);if(!z)return;const ty='zb_'+zid,nm='ป้ายบอกเขต'+z.n;if(W.some(a=>a.n===nm))return;
    for(let i=0;i<6&&window.__SURF&&['water','mud','sand','bridge'].includes(window.__SURF.at(x,y));i++)x+=6;
    NPC7[ty]=n=>{const ms=(z.mons||[]).map(k=>MD[k]).filter(Boolean),it=[...new Set(ms.flatMap(m=>m.it||[]))].filter(id=>I[id]).map(id=>I[id].n+(SELLP[id]?' ขายได้ '+SELLP[id]+' เหรียญทอง':''));
     menu(n.n,[{t:'อ่านป้าย',a:1},{t:'ประโยชน์ของเขตนี้',a:2}],{ent:q=>{sfx('cappoi');say(q.a===1?'เขต '+z.n+' เหมาะกับขั้น '+((z.min|0)+1)+' ขึ้นไป อสูร '+ms.map(m=>m.n+' ระดับ '+m.lv).join(' ')+(z.boss&&MD[z.boss[0]]?' บอสประจำเขต '+String(MD[z.boss[0]].n||'').replace(/ \(บอส\)$/,'')+(Number.isFinite(+MD[z.boss[0]].lv)?' ระดับ '+MD[z.boss[0]].lv:''):'')+(z.safe?' เขตเมือง ไม่มีอสูร':' อันตราย')+' ของที่ได้ '+(it.join(' ')||'ไม่มี'):'ประโยชน์ '+(ZU[zid]||'เขตผจญภัย'))}})};
    NPCDO[ty]=ZU[zid]||'ป้ายบอกเขต';VD['npc_'+ty]=.4;W.push({z:zid,n:nm,x,y,npc:ty,zb7:1})}catch(e){console.error('ZB7',zid,e)}};
   [['re',420,220],['rw',30,180],['rn',180,40],['rs',300,380],['rd',700,262]].forEach(a=>window.__ZB7(a[0],a[1],a[2]));
   /* ===== ลานประลองท้าชิงอันดับ: ผู้ครองอันดับ 10 คน ท้าชิงได้วันละ 5 ครั้ง ผลคำนวณจากพลังโจมตี ป้องกัน เลือด และวิชาที่เรียนไว้จริง ===== */
   const AR7=[['หลี่เสี่ยวหู่',4],['จางเถี่ยจู้',7],['เฉินหรูเยว่',10],['อู๋จิ้นหลง',13],['ซุนหมิงเจ๋อ',17],['หลิวซิ่วอิง',21],['หวงเทียนปา',26],['เซียวหลิงเฟิง',31],['เจียงอวี๋เซียน',36],['จวินหวู่จี๋ ราชันกระบี่ไร้เงา',39]];/* ลำดับที่ 0 คืออันดับ 10 ลำดับที่ 9 คืออันดับ 1 ตัวเลขคือขั้นพลังที่เทียบเท่า */
   const ast=()=>{if(!S.arena||typeof S.arena!=='object')S.arena={};const a=S.arena,k=new Date().toISOString().slice(0,10);a.r=Number.isFinite(a.r)&&a.r>=1&&a.r<=11?a.r:11;a.n=a.n|0;a.c=typeof a.c==='string'?a.c:'';if(a.d!==k){a.d=k;a.n=0}return a};
   const RR7=i=>R[Math.max(0,Math.min(R.length-1,i|0))];
   const duel7=L=>{const F=RR7(L),fa=F[0]*1.15,fd=5+L*3;let ph=Math.max(1,S.hp),fh=F[1],bm=1,rd=0;(S.known||[]).forEach(id=>{const k=SK[id];if(k&&!k.passive&&!k.heal&&!k.buff&&k.m>bm)bm=k.m});bm=Math.min(bm,3);
    const pa=atk()*(1+(bm-1)*.5),pd=defn();while(ph>0&&fh>0&&rd<40){rd++;fh-=pa*(.8+Math.random()*.4)*100/(100+fd/3);if(fh<=0)break;ph-=fa*(.8+Math.random()*.4)*100/(100+pd/3)}return{win:fh<=0&&ph>0,rd}};
   let busy7=0;
   ARENA79={
    items:()=>{const a=ast(),tr=a.r-1,f=tr>=1?AR7[10-tr]:null,cost=Math.round(mqi()*.1);return[{t:'ป้ายอันดับลานประลอง ฟังผู้ครองอันดับ 1 ถึง 10',a7:'board'},f?{t:'ท้าชิงอันดับ '+tr+' กับ '+f[0]+' เทียบเท่าขั้น '+(f[1]+1)+' ใช้ลมปราณ '+cost+' วันนี้ท้าแล้ว '+a.n+' จาก 5 ครั้ง',a7:'fight'}:{t:'เจ้าครองอันดับ 1 แล้ว ไม่มีผู้ใดให้ท้าชิง',a7:'none'},{t:'รับเงินรางวัลประจำวันตามอันดับ'+(a.r<=10?' (เจ้าอยู่อันดับ '+a.r+')':' (ยังไม่มีอันดับ ต้องชนะอันดับ 10 ก่อน)'),a7:'claim'}]},
    act:(c)=>{const a=ast(),td=new Date().toISOString().slice(0,10);
     if(c==='board'){const L=[];for(let rk=1;rk<=10;rk++){const f=AR7[10-rk];L.push({t:'อันดับ '+rk+' '+f[0]+' เทียบเท่าขั้น '+(f[1]+1)+(a.r===rk?' (เจ้าครองอันดับนี้)':'')})}L.push({t:a.r<=10?'เจ้าอยู่อันดับ '+a.r+' ชนะ '+(a.w|0)+' แพ้ '+(a.l|0):'เจ้ายังไม่มีอันดับ ชนะอันดับ 10 ก่อน'});menu('ป้ายอันดับลานประลอง',L);return}
     if(c==='claim'){if(a.r>10)return say('เจ้ายังไม่มีอันดับ ต้องชนะผู้ครองอันดับ 10 ก่อน');if(a.c===td)return say('วันนี้รับเงินรางวัลไปแล้ว');const g=20*(11-a.r)*(S.step+1);a.c=td;mny('arnd,'+a.r+','+S.step+','+dayKey(),()=>{S.coin=(S.coin||0)+g});sfx('capshop');say('รับเงินรางวัลประจำวันของอันดับ '+a.r+' ได้ '+g+' เหรียญทอง');return}
     if(c!=='fight'||a.r<=1)return;if(busy7)return;const tr=a.r-1,f=AR7[10-tr],cost=Math.round(mqi()*.1);
     if(a.n>=5)return say('วันนี้ท้าชิงครบ 5 ครั้งแล้ว พรุ่งนี้มาใหม่');if(S.hp<mhp()*.5)return say('ร่างกายยังไม่พร้อมประลอง เลือดต้องเกินครึ่ง');if(S.qi<cost)return say('ลมปราณไม่พอ ต้องใช้ '+cost);
     S.qi-=cost;a.n++;busy7=1;mode='play';sfx('caparena');say('ลานประลอง ขึ้นเวทีสู้กับ '+f[0]+' ขั้น '+(f[1]+1));
     const r=duel7(f[1]);setTimeout(()=>{try{if(r.win){a.w=(a.w|0)+1;const first=tr<a.r;a.r=Math.min(a.r,tr);sfx('capwin');if(first){const g=100*(11-tr),e=100*(11-tr)*(S.step+1);mny('arnw,'+tr,()=>{S.coin=(S.coin||0)+g});xpg('arx,'+tr+','+S.step,()=>{S.exp+=e});say('เจ้าชนะ '+f[0]+' ใน '+r.rd+' ยก ขึ้นอันดับ '+tr+' ได้ '+g+' เหรียญทอง แต้มฝึกฝน '+e)}else say('เจ้าชนะ '+f[0]+' ในศึก '+r.rd+' ยก')}
      else{a.l=(a.l|0)+1;sfx('caplose');say('เจ้าพ่ายแพ้ให้ '+f[0]+' ใน '+r.rd+' ยก ไม่บาดเจ็บ ฝึกแล้วกลับมาท้าใหม่ได้')}}catch(e){console.error('ARENA7',e)}busy7=0},2600)}};
   CHK.push(()=>{const o=[];if(!cap.poi7)return o;PO7.forEach(p=>{const w=W.find(a=>a.npc==='poi_'+p[0]);if(!w)o.push('จุดติดต่อหาย '+p[1]);else if(typeof NPC7['poi_'+p[0]]!=='function')o.push('จุดติดต่อไม่มีบทพูด '+p[1])});
    if(!window.__SURF||typeof window.__SURF.now!=='function')o.push('ตัวบอกพื้นที่เหยียบหาย');if(!ARENA79)o.push('ลานประลองท้าชิงหาย');else{try{ast()}catch(e){S.arena={};o.push('สถานะลานประลองเสีย ซ่อมแล้ว')}}
    W.forEach(w=>{if(w.zb7&&typeof NPC7[w.npc]!=='function')o.push('ป้ายบอกเขตไม่มีบทพูด '+w.n)});return o});
   try{TIPS.push('ทุกจุดสำคัญในเมืองหลวงกด Enter ติดต่อได้ มีคำอธิบายและประโยชน์ เช่นขายวัตถุดิบ ถามทาง พักฟื้น ฟังรายงานอสูร กด R เช็คพิกัดจะบอกด้วยว่ายืนอยู่บนพื้นอะไร ลานประลองท้าชิงอันดับได้ที่ผู้ดูแลลานประลอง')}catch(e){}
   try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-01',c:[C_MAP],h:'จุดติดต่อทุกพื้นที่ บอกพื้นที่เหยียบ และลานประลองท้าชิงอันดับ',t:'เพิ่มจุดติดต่อพร้อมประโยชน์ในเมืองหลวงและป้ายบอกเขตนอกเมือง ระบบบอกพื้นที่ที่เหยียบทุกครั้งที่พื้นเปลี่ยน และลานประลองมีอันดับให้ท้าชิง',x:[
     'จุดสำคัญในเมืองหลวง 14 แห่งกด Enter ติดต่อได้ ฟังคำอธิบายและประโยชน์ได้ทุกแห่ง บางแห่งขายของ ถามทาง พักฟื้น หรือฟังรายงานอสูร',
     'ป้ายบอกเขตที่ทุ่งกระต่ายทั้งสี่ทิศ ทางหมาป่า ป่าหมูป่า และป่างูเขียว บอกระดับที่เหมาะ อสูร และของที่ได้',
     'เดินเหยียบอะไร ระบบบอกชื่อพื้นทันทีที่พื้นเปลี่ยน เช่น หญ้า โคลน น้ำตื้น สะพานไม้ กด R เช็คพิกัดจะบอกว่ายืนอยู่บนพื้นอะไรด้วย',
     'ลานประลองมีผู้ครองอันดับ 10 คน ท้าชิงได้วันละ 5 ครั้ง ชนะแล้วขึ้นอันดับและรับรางวัล รับเงินรางวัลประจำวันได้ตามอันดับ',
     'ย่านต่างๆ ในเมืองหลวงมีเสียงเฉพาะของตัวเอง สวนศิลามีสระบัวและคลองน้ำไหล']})}catch(e){}
   console.log('CAP7 เมืองหลวงขยาย',cap.r,'จุด',W.filter(w=>w.cap7).length)
  }
 }
}catch(e){console.error('CAP7',e)}

//#endregion [game 001280]

//#region [game 001290] PATCH 33 ป่าชายหมู่บ้านใต้ คืนสัตว์อสูรระดับต่ำให้เชื่อมกับหมู่บ้าน (รอบที่ 7 วันที่…
/* ===== PATCH 33 ป่าชายหมู่บ้านใต้ คืนสัตว์อสูรระดับต่ำให้เชื่อมกับหมู่บ้าน (รอบที่ 7 วันที่ 1 พ.ย. 2569) =====
 ผลค้นคว้า (กฎข้อ 10.1): นิยายเซียนแนวเริ่มต้นให้ผู้ฝึกตนขั้นต้นล่าอสูรขั้นต่ำใกล้หมู่บ้านเพื่อเก็บวัตถุดิบ (เขี้ยว พิษ หนัง) และแต้มแรกเริ่ม แล้วนำไปส่งหอภารกิจหรือขายตลาด
 ก่อนไปป่าลึกที่อันตรายกว่า ผูกกับหอภารกิจเมืองหลวงที่ขอเขี้ยวหมูป่าและพิษงู (PATCH 32)
 โครงสร้าง: ต่อจากขอบใต้ของหมู่บ้าน (open ทั้งคู่ เดินต่อเนื่อง) หมูป่าอยู่โซนของตัวเอง งูอยู่โซนของตัวเอง (กฎ 9.11) โซนละ 501 x 500 ช่อง พิกัดบวก ตรวจแล้วไม่ทับโซนอื่น
 จุดเกิดเว้นห่างขอบเหนือ 30 ก้าว กันอสูรประชิดหมู่บ้าน เกิดใหม่ใช้ระบบกลาง respawn() ตามจุดเกิด (home) */
try{
 const vil=Z.find(a=>a.id==='v');
 if(!vil)console.error('FOR7 ไม่พบหมู่บ้าน');
 else if(!Z.some(a=>a.id==='fb'||a.id==='fs')){
  const rb=[vil.r[0],vil.r[3]+1,vil.r[2],vil.r[3]+500],rn2=[vil.r[2]+1,vil.r[3]+1,vil.r[2]+500,vil.r[3]+500];
  const hitR=r=>Z.filter(a=>!(r[2]<a.r[0]||r[0]>a.r[2]||r[3]<a.r[1]||r[1]>a.r[3])).map(a=>a.id);
  const h1=hitR(rb),h2=hitR(rn2);
  if(rb.concat(rn2).some(v=>!Number.isFinite(v)||v<0))console.error('FOR7 พิกัดผิด',rb,rn2);
  else if(h1.length||h2.length)console.error('FOR7 ทับโซนอื่น ยกเลิกการสร้าง',h1,h2);
  else{
   const fb={id:'fb',n:'ป่าหมูป่าชายหมู่บ้านใต้',r:rb,b:.1,min:0,open:1,mons:['boar'],cnt:250,boss:['pboar',rb[0]+320,rb[1]+440]};/* รอบ 196: หมูป่าเขี้ยวทองคำกลับมาเป็นบอสประจำป่า */
   const fs={id:'fs',n:'ป่าชื้นงูเขียวชายหมู่บ้าน',r:rn2,b:.1,min:1,open:1,mons:['snake'],cnt:250};
   Z.push(fb,fs);window.__BOAR7={lair:[fb.boss[1],fb.boss[2]],k:'pboar'};
   const S9=window.__SAFE9;
   const mk=(z,k,n)=>{let made=0;for(let i=0;i<n;i++){for(let t=0;t<400;t++){const x=z.r[0]+1+Math.floor(Math.random()*(z.r[2]-z.r[0]-1)),y=z.r[1]+30+Math.floor(Math.random()*(z.r[3]-z.r[1]-31));if(!S9||S9.homeOK9(z.id,x,y)){spawn(z,k,x,y);made++;break}}}return made};
   const m1=mk(fb,'boar',fb.cnt),m2=mk(fs,'snake',fs.cnt);
   let mb=0;try{if(fb.boss&&MD[fb.boss[0]]&&!MS.some(m=>m&&m.k===fb.boss[0])){spawn(fb,fb.boss[0],fb.boss[1],fb.boss[2]);const b=MS[MS.length-1];if(b&&b.k===fb.boss[0]){mb=1;if(S.bd&&S.bd[b.k]&&Date.now()-S.bd[b.k]<BOSS_MS)b.dead=S.bd[b.k]}}}catch(e){console.error('FOR7 บอสหมูป่า',e)}/* รอบ 196: บอสเกิดตอนสร้างเขต ตายอยู่ก็รอเกิดตามเวลาเดิม */
   const X1=rb[0],Y1=rb[1],X2=rn2[0],Y2=rn2[1];
   const addF=o=>{if(!W.some(a=>a.n===o.n))W.push(Object.assign({for7:1},o))};
   addF({z:'rs',n:'ทางลงใต้สู่ป่าหมูป่าชายหมู่บ้าน',x:250,y:490});
   addF({z:'fb',n:'ชายป่าหมูป่า (ทางกลับหมู่บ้านลำธารใส)',x:X1+250,y:Y1+4});
   addF({z:'fb',n:'ปากทางป่าชื้นงูเขียว',x:X1+496,y:Y1+250});
   addF({z:'fs',n:'ทางกลับป่าหมูป่า',x:X2+4,y:Y2+250});
   addF({z:'fb',n:'ตอไม้ใหญ่หน้าป่าหมูป่า',x:X1+230,y:Y1+40,lm:'ตอไม้ใหญ่ถูกถากเป็นที่นั่ง ดินรอบๆมีรอยกีบหมูป่าและรอยดุนรากไม้ใหม่ๆ'});
   addF({z:'fb',n:'โคลนแฉะที่หมูป่าลงเกลือก',x:X1+120,y:Y1+200,lm:'แอ่งโคลนแฉะกลางป่า มีรอยกลิ้งตัวของหมูป่าและกลิ่นสาบฉุนลอยอยู่'});
   addF({z:'fb',n:'ต้นไทรเก่าแก่ในป่าหมูป่า',x:X1+380,y:Y1+380,lm:'ต้นไทรใหญ่รากห้อยเป็นม่าน ใต้ต้นมีเปลือกผลไม้ที่หมูป่ากินทิ้งไว้เต็มพื้น'});
   addF({z:'fb',n:'ถิ่นหมูป่าเขี้ยวทองคำ (บอส)',x:fb.boss[1],y:fb.boss[2]});/* รอบ 196: จุดถิ่นบอส เลือกในเมนู M แล้ว Shift N เดินไปได้ */
   addF({z:'fs',n:'ลำห้วยชื้นแฉะของงูเขียว',x:X2+250,y:Y2+200,lm:'ลำห้วยน้ำนิ่งเต็มไปด้วยใบไม้เน่า มีรอยลากตัวยาวของงูบนโคลนริมตลิ่ง'});
   addF({z:'fs',n:'ซากต้นไม้ล้มปกคลุมด้วยมอส',x:X2+120,y:Y2+360,lm:'ลำต้นไม้ล้มคลุมด้วยมอสหนา มีเปลือกงูลอกเกลี่ยอยู่ตามรอยแตก ระวังให้ดีก่อนก้าวข้าม'});
   (window.__FZ=window.__FZ||{}).fb='f';window.__FZ.fs='f';(window.__FA=window.__FA||{}).fb='f';window.__FA.fs='b';
   /* อธิบายเขตครั้งแรกที่เดินเข้า */
   const ZD7={fb:'ป่าโปร่งใต้หมู่บ้าน พื้นเต็มไปด้วยรากไม้และรอยกีบ หมูป่าเขี้ยวเหล็กออกหากินเป็นกลุ่ม ขั้นต้นก็สู้ได้ถ้าระวังตัว ลึกเข้าไปทางใต้คือถิ่นของหมูป่าเขี้ยวทองคำ บอสประจำป่า แรงกว่าหมูป่าทั่วไปมาก ควรฝึกให้แกร่งหรือรวมทีมก่อนเข้าไป',fs:'ป่าชื้นทึบแสง หญ้าสูงและใบไม้เน่าทับกัน งูเขียวหางไหม้ซ่อนอยู่ตามพุ่มไม้ พิษแรง เตรียมโอสถไว้'};
   const seen7={};let last7='';
   setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||z.id===last7)return;last7=z.id;if(ZD7[z.id]&&!seen7[z.id]){seen7[z.id]=1;setTimeout(()=>{if(zoneAt(S.x,S.y)===z)say(ZD7[z.id])},1200)}}catch(e){}},700);
   /* ตัวตรวจเบื้องหลัง: โซนต้องมี พิกัดบวก ไม่มีอสูรปนชนิด จำนวนไม่หาย */
   CHK.push(()=>{const o=[];[fb,fs].forEach(z0=>{const z=Z.find(a=>a.id===z0.id);if(!z){o.push('ป่าชายหมู่บ้าน: ไม่พบโซน '+z0.id);return}
    if(z.r.some(v=>!Number.isFinite(v)||v<0))o.push('พิกัดโซน '+z.id+' ผิดปกติ');
    if(z.r[2]-z.r[0]<400||z.r[3]-z.r[1]<400)o.push('โซน '+z.id+' เล็กกว่า 400 ช่อง');
    const L=MS.filter(m=>m.z===z.id&&!(z.boss&&m.k===z.boss[0]));if(L.length<z.cnt*.9)o.push('อสูรในโซน '+z.id+' เหลือน้อยผิดปกติ '+L.length);
    if(L.some(m=>m.k!==z.mons[0]))o.push('อสูรปนชนิดในโซน '+z.id);if(z.boss&&!MS.some(m=>m.z===z.id&&m.k===z.boss[0]))o.push('ไม่พบบอส '+z.boss[0]+' ในโซน '+z.id)});return o});/* รอบ 196: บอสประจำเขตไม่นับเป็นอสูรปนชนิด */
   try{TIPS.push('ป่าหมูป่าและป่างูเขียวอยู่ทางใต้ของหมู่บ้าน เดินต่อจากทุ่งกระต่ายใต้ ได้เขี้ยวหมูป่ากับพิษงูไปส่งหอภารกิจเมืองหลวง')}catch(e){}
   try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-01',c:[C_MAP],h:'คืนสัตว์อสูรระดับต่ำให้หมู่บ้าน',t:'เพิ่มป่าหมูป่าและป่างูเขียวต่อจากทางใต้ของหมู่บ้าน สำหรับผู้ฝึกตนขั้นต้น',x:[
     'ป่าหมูป่าชายหมู่บ้านใต้ มีหมูป่าเขี้ยวเหล็ก 60 ตัว ป่าชื้นงูเขียวชายหมู่บ้าน มีงูเขียวหางไหม้ 60 ตัว แต่ละป่ามีขนาด 500 x 500 ช่อง',
     'เดินลงใต้จากทุ่งกระต่ายใต้ได้เลย ไม่ต้องกดยืนยัน อสูรแต่ละชนิดอยู่โซนของตัวเอง ไม่ปนกัน',
     'เขี้ยวหมูป่ากับพิษงูใช้ส่งภารกิจที่หอภารกิจเมืองหลวง หรือขายได้ กด M ดูจุดหมายของป่าทั้งสอง']})}catch(e){}
   try{if(window.__ZB7){window.__ZB7('fb',250,540);window.__ZB7('fs',700,540)}}catch(e){}
   console.log('FOR7 ป่าชายหมู่บ้าน หมูป่า',m1,'งู',m2)
  }
 }
}catch(e){console.error('FOR7',e)}

//#endregion [game 001290]

//#region [game 001300] PATCH 36 (รอบที่ 9, 6 พ.ย. 2569) ขยายและเปิดแผนที่ทั้งหมด + แผนที่แก่นทองคำ 6 แห่ง ป…

/* ===== PATCH 36 (รอบที่ 9, 6 พ.ย. 2569) ขยายและเปิดแผนที่ทั้งหมด + แผนที่แก่นทองคำ 6 แห่ง =====
 ปัญหาเดิม: ป่าไผ่ (b) หุบเขาหมาป่า (w) เทือกเขา (m) เป็นแถบเล็ก 109 x 16 / 92 x 31 และไม่มีทางเข้าเลย (ไม่อยู่ในรายการวาร์ป ทางเดินถูกลบไปตั้งแต่ PATCH 15) อสูรสองถึงสามชนิดปนกันในโซนเดียว ผิดกฎ 9.11
 สิ่งที่ทำ:
  1) b w m ถูกสร้างใหม่เป็นโซน 500 x 500 ช่อง วางต่อเนื่องจากป่างูเขียว (fs) ลงใต้: ป่าไผ่ -> หุบเขาหมาป่า -> หุบเขาหมี และเทือกเขา 3 ตอน (เสือดาว วานร วิหคเพลิง) แต่ละโซนอสูรชนิดเดียว
     เดินต่อกันได้จริง ถึงขอบกด Enter เข้า (ต้องถึงขั้นที่โซนรับ) และวาร์ปจากวงเวทย์ได้ทุกแห่ง
  2) แผนที่แก่นทองคำ 6 แห่ง (ขั้น 21 ถึง 29) ใช้เฉพาะอสูรที่มีเสียงในคลังเสียงอยู่แล้ว (ตัวแปร GV ด้านบน)
  3) ทางหมาป่าสู่เมืองหลวง (rd) จากแถบ 749 x 26 ขยายเป็น 749 x 501
  4) ผู้เล่นที่เซฟไว้ในแผนที่เก่าถูกย้ายมาที่ทางเข้าโซนใหม่ (หรือกลับหมู่บ้านถ้าขั้นยังไม่ถึง) ของที่ตกพื้นย้ายตามไปด้วย
 ไม่มีตัวแปรใหม่ใน S จึงไม่กระทบเซฟเก่า */
try{(()=>{
 const S9=window.__SAFE9,inR9=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3],OLD9=['b','w','m'],f9=v=>typeof v==='number'&&isFinite(v);
 const ov9=(a,b)=>!(a[2]<b[0]||a[0]>b[2]||a[3]<b[1]||a[1]>b[3]);
 if(Z.some(a=>a.id==='g1'))return;
 const mkZ=g=>{const z={id:g.id,n:g.n,r:g.r.slice(),b:g.b,min:g.min,mons:g.mons.slice(),cnt:g.cnt};if(g.boss)z.boss=[g.boss,g.r[0]+250,g.r[1]+250];return z};
 const arr9=g=>[g.r[0]+8,g.r[1]+250];
 /* ตรวจก่อนทำอะไร: ห้ามทับโซนอื่น พิกัดต้องบวก ขนาดไม่ต่ำกว่า 400 */
 const hit=[];G9.forEach((g,i)=>{if(g.r.some(v=>!Number.isFinite(v)||v<0))hit.push(g.id+' พิกัด');if(g.r[2]-g.r[0]<400||g.r[3]-g.r[1]<400)hit.push(g.id+' เล็ก');
  Z.forEach(a=>{if(!OLD9.includes(a.id)&&ov9(g.r,a.r))hit.push(g.id+'/'+a.id)});G9.forEach((h,j)=>{if(j>i&&ov9(g.r,h.r))hit.push(g.id+'/'+h.id)})});
 if(hit.length){console.error('MAP9 ยกเลิกการสร้างแผนที่',hit);return}
 const oldR={};OLD9.forEach(id=>{const z=Z.find(a=>a.id===id);if(z)oldR[id]=z.r.slice()});
 const zOld=(x,y)=>OLD9.find(id=>oldR[id]&&inR9(oldR[id],x,y));
 /* 1) ย้ายผู้เล่นและของตกพื้นที่อยู่ในแผนที่เก่า */
 const dstOf=id=>{const g=G9.find(a=>a.id===id);return(g&&S.step>=g.min)?arr9(g):[SP0[0],SP0[1]]};
 let mig=0;
 if(f9(S.x)&&f9(S.y)){const o=zOld(S.x,S.y);if(o){const t=dstOf(o);S.x=t[0];S.y=t[1];S.alt=0;mig=1}}
 if(Array.isArray(S.ground))S.ground.forEach(g=>{if(g&&f9(g.x)&&f9(g.y)){const o=zOld(g.x,g.y);if(o){const t=dstOf(o);g.x=t[0];g.y=t[1]}}});
 /* 2) ลบของเก่าของ b w m */
 for(let i=Z.length-1;i>=0;i--)if(OLD9.includes(Z[i].id))Z.splice(i,1);
 for(let i=MS.length-1;i>=0;i--)if(OLD9.includes(MS[i].z))MS.splice(i,1);
 for(let i=ND.length-1;i>=0;i--)if(OLD9.includes(ND[i].z))ND.splice(i,1);
 for(let i=W.length-1;i>=0;i--)if(OLD9.includes(W[i].z))W.splice(i,1);
 for(let i=PEAKS.length-1;i>=0;i--)if(OLD9.includes(PEAKS[i].z))PEAKS.splice(i,1);
 for(let i=ARR9.length-1;i>=0;i--)if(OLD9.includes(ARR9[i].z))ARR9.splice(i,1);
 const DST=(window.__T11&&window.__T11.DEST)||[];for(let i=DST.length-1;i>=0;i--)if(DST[i].id==='m')DST.splice(i,1);
 /* 3) สร้างโซนใหม่ */
 const addW=o=>{if(!W.some(a=>a.z===o.z&&a.n===o.n))W.push(o)};
 const mk=(z,k,n,lairX)=>{let made=0;for(let i=0;i<n;i++){for(let t=0;t<500;t++){const x=z.r[0]+8+Math.floor(Math.random()*(z.r[2]-z.r[0]-15)),y=z.r[1]+8+Math.floor(Math.random()*(z.r[3]-z.r[1]-15));
   if(lairX!=null&&Math.abs(x-lairX)<=12)continue;/* ถิ่นบอสถูกตัดออกจากอาณาเขตอสูรทั้งแถบ (buildTerr) ห้ามเกิดในแถบนั้น */
   if(!S9||S9.homeOK9(z.id,x,y)){spawn(z,k,x,y);made++;break}}}return made};
 const bsp=z=>{if(!z.boss)return;spawn(z,z.boss[0],z.boss[1],z.boss[2]);const m=MS[MS.length-1];if(S.bd&&S.bd[z.boss[0]]&&Date.now()-S.bd[z.boss[0]]<BOSS_MS)m.dead=S.bd[z.boss[0]]};
 const made9={};
 G9.forEach(g=>{const z=mkZ(g);Z.push(z);if(S9&&S9.ZM9)S9.ZM9[g.id]=5;
  NP[g.id]=NP[g.npk].slice();
  const ax=arr9(g);ARR9.push({z:g.id,x:ax[0],y:ax[1]});
  DST.push({id:g.id,t:g.n,x:ax[0],y:ax[1],min:g.min,c:g.c});
  if(g.eyes)g.eyes.forEach((e,i)=>addW({z:g.id,n:'ตาน้ำวิญญาณจุดที่ '+(i+1)+' (นั่งสมาธิ +120%)',x:e[0],y:e[1],eye:1}));
  (g.peaks||[]).forEach(p=>PEAKS.push({z:g.id,n:p[0],x:g.r[0]+p[1],y:g.r[1]+p[2],h:p[3],r:p[4]}));
  (g.lm||[]).forEach(l=>addW({z:g.id,n:l[0],x:g.r[0]+l[1],y:g.r[1]+l[2],lm:l[3]}));
  if(z.boss)addW({z:g.id,n:'ถิ่น'+MD[z.boss[0]].n.replace(/ \(บอส\)$/,'')+' (บอส)',x:z.boss[1],y:z.boss[2]});
  if(g.circle)addW({z:g.id,n:'วงเวทย์เคลื่อนย้าย'+g.n,x:ax[0],y:ax[1]+4,npc:'circle'});
  try{if(window.__ZB7)window.__ZB7(g.id,ax[0]+4,ax[1]-4)}catch(e){}
  for(let i=0;i<g.herb;i++)ND.push({z:g.id,id:NP[g.id][i%NP[g.id].length],x:z.r[0]+3+Math.floor(Math.random()*(z.r[2]-z.r[0]-5)),y:z.r[1]+3+Math.floor(Math.random()*(z.r[3]-z.r[1]-5)),dead:0});
  made9[g.id]=mk(z,g.mons[0],g.cnt,z.boss?z.boss[1]:null);bsp(z)});
 /* ทางเดินต่อระหว่างโซน: จุดทางไปที่ขอบที่ติดกัน (เดินต่อได้เลย ถึงขอบกด Enter เข้า) */
 const edge9=(A,B)=>{const a=A.r,b=B.r,ox0=Math.max(a[0],b[0]),ox1=Math.min(a[2],b[2]),oy0=Math.max(a[1],b[1]),oy1=Math.min(a[3],b[3]);
  if(a[3]+1===b[1]&&ox1-ox0>=20)return[Math.round((ox0+ox1)/2),a[3]-4];
  if(b[3]+1===a[1]&&ox1-ox0>=20)return[Math.round((ox0+ox1)/2),a[1]+4];
  if(a[2]+1===b[0]&&oy1-oy0>=20)return[a[2]-4,Math.round((oy0+oy1)/2)];
  if(b[2]+1===a[0]&&oy1-oy0>=20)return[a[0]+4,Math.round((oy0+oy1)/2)];
  return null};
 G9.forEach(g=>{const A=Z.find(a=>a.id===g.id);Z.forEach(B=>{if(B===A||/^bd_/.test(B.id)||/^k\d$/.test(B.id))return;
   if(!G9.some(h=>h.id===B.id)&&B.id!=='fs'&&B.id!=='rd')return;const p=edge9(A,B);if(p)addW({z:A.id,n:'ทางไป'+B.n+(B.min?' (ต้องถึง'+realmName(B.min)+')':''),x:p[0],y:p[1]});if(!G9.some(h=>h.id===B.id)){const q=edge9(B,A);if(q)addW({z:B.id,n:'ทางไป'+A.n+(A.min?' (ต้องถึง'+realmName(A.min)+')':''),x:q[0],y:q[1]})}})});
 /* ทางหมาป่าสู่เมืองหลวง ขยายจากแถบ 26 ช่องเป็นทุ่งกว้าง 501 ช่อง (ขอบเหนือสุดแผนที่ y 0 ถึงขอบบนของป่าหมูป่า) ถ้าทับโซนอื่นไม่ขยาย */
 let rdN=0;const rd=Z.find(a=>a.id==='rd');
 if(rd){const nr=[501,0,1249,500],bad=Z.filter(a=>a!==rd&&ov9(nr,a.r)).map(a=>a.id);
  if(bad.length)console.error('MAP9 ขยายทางหมาป่าไม่ได้ ทับ',bad);
  else{rd.r=nr;rd.cnt=350;for(let i=MS.length-1;i>=0;i--)if(MS[i].z==='rd')MS.splice(i,1);rdN=mk(rd,'wolf',rd.cnt,null)}}
 /* เสียงเท้าและดนตรี (ตารางหลักอยู่ที่ FZ musWant ZBED ในระบบเสียง) */
 (window.__FA=window.__FA||{});window.__FA.wb='w';window.__FA.g3='w';window.__FA.g4='b';window.__FA.g5='b';window.__FA.ew1='b';window.__FA.ew2='w';window.__FA.n2='w';window.__FA.d1='w';window.__FA.d2='b';
 /* อธิบายเขตครั้งแรกที่เดินเข้า */
 const seen9={};let last9='';
 setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||z.id===last9)return;last9=z.id;const g=G9.find(a=>a.id===z.id);if(g&&!seen9[z.id]){seen9[z.id]=1;setTimeout(()=>{if(zoneAt(S.x,S.y)===z)say(g.intro)},1200)}}catch(e){}},700);
 if(mig)setTimeout(()=>{try{say('แผนที่เก่าถูกขยาย เจ้าถูกย้ายมาที่ทางเข้า '+(zoneAt(S.x,S.y)||{n:'หมู่บ้าน'}).n)}catch(e){}},4000);
 /* ตัวตรวจเบื้องหลัง (ทุก 4 วินาที) */
 CHK.push(()=>{const o=[];
  G9.forEach(g=>{const z=Z.find(a=>a.id===g.id);if(!z){o.push('แผนที่รอบ 9: ไม่พบโซน '+g.id);return}
   if(z.r.some(v=>!Number.isFinite(v)||v<0))o.push('พิกัดโซน '+z.id+' ผิดปกติ');
   if(z.r[2]-z.r[0]<400||z.r[3]-z.r[1]<400)o.push('โซน '+z.id+' เล็กกว่า 400 ช่อง');
   const L=MS.filter(m=>m.z===z.id&&!(z.boss&&m.k===z.boss[0]));if(L.length<z.cnt*.9)o.push('อสูรในโซน '+z.id+' เหลือน้อยผิดปกติ '+L.length);
   if(L.some(m=>m.k!==z.mons[0]))o.push('อสูรปนชนิดในโซน '+z.id);
   if(z.boss&&!MS.some(m=>m.z===z.id&&m.k===z.boss[0]))o.push('ไม่พบบอส '+z.boss[0]+' ในโซน '+z.id);
   if(!DST.some(d=>d.id===z.id))o.push('วงเวทย์ไม่มีปลายทาง '+z.id);
   if(g.eyes&&W.filter(w=>w.eye&&w.z===z.id).length!==3)o.push('ตาน้ำวิญญาณในโซน '+z.id+' ไม่ครบ 3 จุด')});
  const rz=Z.find(a=>a.id==='rd');if(rz&&rz.r[3]-rz.r[1]>=400&&MS.filter(m=>m.z==='rd').length<rz.cnt*.9)o.push('หมาป่าในทางหมาป่าเหลือน้อยผิดปกติ');
  Z.forEach((a,i)=>{for(let j=i+1;j<Z.length;j++){const b=Z[j];if(!/^bd_/.test(a.id)&&!/^bd_/.test(b.id)&&(G9.some(g=>g.id===a.id)||G9.some(g=>g.id===b.id)||a.id==='rd'||b.id==='rd')&&ov9(a.r,b.r))o.push('โซน '+a.id+' ทับ '+b.id)}});
  return o});
 /* ตัวซ่อมของ watchdog: เติมอสูรและบอสที่หายไป */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{G9.forEach(g=>{const z=Z.find(a=>a.id===g.id);if(!z)return;
   const n=MS.filter(m=>m.z===z.id&&m.k===z.mons[0]).length;if(n<z.cnt*.9){mk(z,z.mons[0],z.cnt-n,z.boss?z.boss[1]:null);fx.push(['map9','อสูรในโซน '+z.id+' หายไป เติมใหม่แล้ว'])}
   if(z.boss&&!MS.some(m=>m.z===z.id&&m.k===z.boss[0])){bsp(z);fx.push(['map9','บอสในโซน '+z.id+' หายไป เติมใหม่แล้ว'])}})});
 /* ตัวตรวจข้อมูลตอนเริ่มเกม (selfCheck / Shift+F8): ความสมดุลของอสูรเทียบขั้นพลังที่โซนรับเข้า */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{
  G9.forEach(g=>{const z=Z.find(a=>a.id===g.id),p=R[g.min];if(!z||!p)return is.push('แผนที่รอบ 9: ไม่พบโซนหรือขั้นพลัง '+g.id);
   g.mons.forEach(k=>{const d=MD[k];if(!d)return is.push('แผนที่รอบ 9: ไม่พบอสูร '+k);
    if(GV[k]){const P=window.__MPOW||1,kh=d.hp/P/p[0],dh=p[1]*P/(d.atk0||d.atk);/* รอบ 171: เทียบค่าออกแบบเดิม */if(!(kh>=5&&kh<=18))is.push('สมดุล '+g.id+': ผู้เล่นต้องฟัน '+kh.toFixed(1)+' ครั้งจึงล้ม '+k+' (ควร 5 ถึง 18)');if(!(dh>=3&&dh<=9))is.push('สมดุล '+g.id+': '+k+' ตีผู้เล่นล้มใน '+dh.toFixed(1)+' ครั้ง (ควร 3 ถึง 9)')}});
   if(z.boss&&GV[z.boss[0]]){const P=window.__MPOW||1,d=MD[z.boss[0]],kh=d.hp/P/p[0],dh=p[1]*P/(d.atk0||d.atk);/* รอบ 125: เทียบค่าออกแบบเดิม ค่าจริงของบอสตั้งโดยตัวปรับบอสรอบ 125 */if(!(kh>=60&&kh<=150))is.push('สมดุลบอส '+g.id+': เลือดบอส '+kh.toFixed(0)+' เท่าของพลังโจมตี (ควร 60 ถึง 150)');if(!(dh>=2.5))is.push('สมดุลบอส '+g.id+': บอสตีผู้เล่นล้มเร็วเกินไป '+dh.toFixed(1)+' ครั้ง')}
   if(g.min!==(g.mons.map(k=>MRM[k]).reduce((a,b)=>Math.max(a,b),0))&&GV[g.mons[0]])is.push('โซน '+g.id+': ขั้นที่รับเข้าไม่ตรงระดับอสูร')});
  Object.keys(GV).forEach(k=>{if(!MD[k]||MRM[k]==null||!BOSS_DROP[k]||!COIN[k])is.push('อสูรแก่นทอง '+k+' ข้อมูลไม่ครบ');if(!GV[k].hear||(GV[k].base&&GV[k].hear<100))is.push('อสูรแก่นทอง '+k+' ระยะได้ยินไม่ถูกต้อง')})});
 try{TIPS.push('แผนที่ป่าไผ่ หุบเขาหมาป่า หุบเขาหมี และเทือกเขาสามตอน อยู่ใต้ป่างูเขียว เดินต่อกันลงไปได้ ส่วนแผนที่แก่นทองคำ 6 แห่งอยู่ถัดจากเทือกเขาไปทางตะวันออก ใช้วงเวทย์ในหมู่บ้านหรือเมืองหลวงวาร์ปไปได้')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-06',c:[C_MAP],h:'เปิดและขยายแผนที่ทั้งหมด พร้อมแผนที่แก่นทองคำ 6 แห่ง',t:'ป่าไผ่ หุบเขาหมาป่า และเทือกเขาอสูรบรรพกาล ขยายเป็น 500 x 500 ช่อง เดินเข้าได้แล้ว และเพิ่มแผนที่แก่นทองคำ 6 แห่งสำหรับขั้น 21 ถึง 30',x:[
   'ป่าไผ่เขียวขจี (ขั้น 3 ขึ้นไป) หุบเขาหมาป่าวายุ (ขั้น 4) หุบเขาหมีเกราะศิลา (ขั้น 7) เรียงต่อกันลงไปทางใต้ของป่างูเขียว เดินต่อได้ ถึงขอบกด Enter เข้า',
   'เทือกเขาอสูรบรรพกาลแยกเป็น 3 ตอน เสือดาวสายฟ้า (ขั้น 11) วานรแขนเหล็ก (ขั้น 13) วิหคเพลิงและราชสีห์เพลิงสวรรค์ (ขั้น 15) แต่ละตอนมีอสูรชนิดเดียวและมีตาน้ำวิญญาณ 3 จุด',
   'แผนที่แก่นทองคำ 6 แห่ง ขั้น 21 ทุ่งสายฟ้าแก่นทอง ขั้น 23 ธารผลึกหมีศิลาทอง ขั้น 25 หุบเขาอสนีหมาป่าทอง ขั้น 26 ป่าวานรพันชั่ง ขั้น 28 บึงมรกตพญางูพันปี ขั้น 29 ลานเพลิงสวรรค์ผู้อมตะ อสูรธรรมดาตกหินวิญญาณระดับกลางและมีโอกาสตกหินสูง ส่วนบอสสามตัวต้องรวมตี้จึงล้มได้',
   'ทางหมาป่าสู่เมืองหลวงขยายเป็นทุ่งกว้าง วงเวทย์ในหมู่บ้านและเมืองหลวงวาร์ปไปได้ทุกแผนที่ใหม่ ค่าวาร์ปเป็นหินกลาง ผู้เล่นที่ออกเกมในแผนที่เก่าถูกย้ายมาที่ทางเข้าแผนที่ใหม่แล้ว']})}catch(e){}
 console.log('MAP9 สร้างแผนที่',JSON.stringify(made9),'ทางหมาป่า',rdN)
})()}catch(e){console.error('MAP9',e)}

//#endregion [game 001300]

//#region [game 001500] รอบที่ 14 (ชุดที่ 1) วาสนาระหว่างเดินทาง สมุดจารึก ผู้ชี้ทาง วิเคราะห์ก่อนทำ (กฎหมวด…



/* ===== รอบที่ 14 (ชุดที่ 1) วาสนาระหว่างเดินทาง สมุดจารึก ผู้ชี้ทาง =====
   วิเคราะห์ก่อนทำ (กฎหมวด 1): ระบบนี้ไม่แตะฟังก์ชันเดิม ใช้ตัวนับก้าวจากตำแหน่ง S.x S.y ทุก 1 วินาที (ไม่ห่อ move)
   เหตุการณ์เปิดเฉพาะตอน mode เป็น play ไม่เดินอัตโนมัติ ไม่สู้ ไม่นั่งสมาธิ ไม่บิน ไม่ปีน ไม่อยู่สนามประลอง ไม่ใกล้อสูร ไม่ใช่เขตปลอดภัย
   เหตุการณ์ค้างเก็บใน S.r14.pend เปิดซ้ำได้ด้วย Shift+Y ถ้าปิดเมนูไปก่อน หมดอายุ 15 นาที
   ผลลัพธ์ทุกทางไม่ฆ่าผู้เล่น (เลือดต่ำสุด 1) ล้างเหตุการณ์ค้างก่อนแจกรางวัลเสมอ กันกดซ้ำได้รางวัลซ้ำ
   ปุ่มใหม่ Shift+Y วาสนา Shift+J สมุดจารึก Shift+K ผู้ชี้ทาง ผูกครบ KEYS แผงสัมผัส #pad เมนูโทรศัพท์ MAIN
   เซฟเก่า: S.r14 ไม่มีอยู่ norm() สร้างค่าเริ่มต้นให้ ความสำเร็จเก่าที่ทำได้แล้วรับครั้งเดียวตอนเปิดครั้งแรก */
try{
{
 const R14V=1,EVMS=15*60*1000,CDMS=4*60*1000;
 const fin=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
 const clampN=(v,a,b,d)=>Math.min(b,Math.max(a,Math.floor(fin(v,d))));
 const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const pickOf=a=>a[Math.floor(Math.random()*a.length)];
 const shuf=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 const num=n=>Number(n).toLocaleString('en-US');
 /* ---------- สถานะ ---------- */
 const D14={px:null,py:null,hb:Date.now(),t0:Date.now(),iv:0,annT:0,annQ:[],ver:R14V};
 function norm(){let r=S.r14;if(!r||typeof r!=='object'||Array.isArray(r))r=S.r14={};
  r.v=R14V;r.steps=clampN(r.steps,0,100000,0);r.walk=clampN(r.walk,0,1e9,0);
  r.next=clampN(r.next,100,600,ri(160,300));
  const now=Date.now();r.last=fin(r.last,0);if(r.last>now+3600000||r.last<0)r.last=now;
  r.cnt=clampN(r.cnt,0,1e6,0);r.rd=clampN(r.rd,0,1e6,0);r.boss=clampN(r.boss,0,1e6,0);r.merit=clampN(r.merit,0,999,0);
  r.lastId=typeof r.lastId==='string'?r.lastId.slice(0,20):'';
  if(!Array.isArray(r.days))r.days=[];r.days=r.days.filter(x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)).slice(-400);
  if(!r.ach||typeof r.ach!=='object'||Array.isArray(r.ach))r.ach={};
  Object.keys(r.ach).forEach(k=>{if(!ACH.some(a=>a.id===k)||!Number.isFinite(Number(r.ach[k])))delete r.ach[k]});
  const p=r.pend;if(p!=null){if(typeof p!=='object'||Array.isArray(p)||!EV.some(e=>e.id===p.id)||!Number.isFinite(Number(p.t))||!p.d||typeof p.d!=='object')r.pend=null;else p.t=Number(p.t)}
  if(r.pend===undefined)r.pend=null;
  r.init=r.init?1:0;return r}
 const r14=()=>{const r=S.r14;return(r&&typeof r==='object'&&r.v===R14V)?r:norm()};
 /* ---------- ตัวช่วยรางวัล ---------- */
 const needExp=()=>{const v=R[S.step]&&R[S.step][3];return Number.isFinite(v)&&v>0?v:1000};
 const xpOf=p=>Math.max(40+30*S.step,Math.round(needExp()*p));
 const coinOf=()=>30+10*S.step,goldOf=()=>(2+S.step)*60;
 const gXp=p=>{const v=xpOf(p);xpg('encx,'+Math.round(p*1000)+','+S.step,()=>{S.exp+=v});return 'แต้มฝึกฝน '+num(v)};
 const gCoin=m=>{const v=Math.max(1,Math.round(coinOf()*m));mny('enc,c,'+S.step,()=>{S.coin+=v});return 'เหรียญทอง '+num(v)};
 const gGold=m=>{const v=Math.max(1,Math.round(goldOf()*m));mny('enc,g,'+S.step,()=>{S.gold+=v});return 'หินวิญญาณ '+num(v)};
 const gIt=(id,q)=>{if(!I[id])return gCoin(1);add(id,q,'enci,'+id);return I[id].n+' '+q};
 const nameIt=id=>I[id]?I[id].n:id;
 const have=(id,q)=>!!I[id]&&(S.inv.find(a=>a.id===id)||{q:0}).q>=(q||1);
 const merit=n=>{const r=r14();r.merit=clampN(r.merit+n,0,999,0)};
 const luckP=p=>Math.min(.95,p+Math.min(.2,r14().merit*.002));
 const luck=p=>Math.random()<luckP(p);
 const hurt=f=>{const b=S.hp,v=Math.max(1,Math.round(mhp()*f));S.hp=Math.max(1,b-v);return 'เสียเลือด '+num(Math.max(0,Math.round(b-S.hp)))};
 const healHp=f=>{const b=S.hp;S.hp=Math.min(mhp(),S.hp+Math.round(mhp()*f));return 'ฟื้นเลือด '+num(Math.max(0,Math.round(S.hp-b)))};
 const healQi=f=>{const b=S.qi;S.qi=Math.min(mqi(),S.qi+Math.round(mqi()*f));return 'ฟื้นปราณ '+num(Math.max(0,Math.round(S.qi-b)))};
 const useQi=f=>{const v=Math.round(mqi()*f);S.qi=Math.max(0,S.qi-v);return 'ใช้ปราณ '+num(v)};
 const qiOk=f=>S.qi>=Math.round(mqi()*f);
 const FOODS=['jujube','shoot','dew','mush_sp'];
 /* ---------- เหตุการณ์ 13 แบบ ---------- */
 const RID=[
  {q:'ขั้นแรกสุดของผู้ฝึกตนในมรรคาเซียนคือขั้นใด',a:()=>realmName(0),w:()=>[realmName(10),realmName(25)]},
  {q:'หนึ่งขั้นใหญ่ของมรรคาเซียนแบ่งเป็นกี่ขั้นย่อย',a:()=>'สิบขั้นย่อย',w:()=>['ห้าขั้นย่อย','สิบสองขั้นย่อย']},
  {q:'ยิ่งแจกจ่ายให้ผู้อื่น ยิ่งงอกเงยในใจ สิ่งนี้คืออะไร',a:()=>'ปัญญา',w:()=>['หินวิญญาณ','โอสถ']},
  {q:'ศัตรูที่ผู้ฝึกตนเอาชนะได้ยากที่สุดคือผู้ใด',a:()=>'ใจของตนเอง',w:()=>['อสูรบอส','ผู้ฝึกตนอื่น']},
  {q:'ผู้ฝึกตนสามคนแบ่งหินวิญญาณสิบสองก้อนเท่ากัน แต่ละคนได้กี่ก้อน',a:()=>'สี่ก้อน',w:()=>['สามก้อน','ห้าก้อน']},
  {q:'ผู้ฝึกตนที่ไม่หยุดฝึก แม้ก้าวช้า ย่อมถึงจุดหมาย เปรียบกับสัตว์ชนิดใดในนิทานโบราณ',a:()=>'เต่า',w:()=>['กระต่าย','นกกระเรียน']}];
 const mkRiddle=()=>{let q,a,w;
  if(Math.random()<.3){const x=ri(3,9),y=ri(3,9),p=x*y;q='นักพรตวางกระบี่แถวละ '+x+' เล่ม จำนวน '+y+' แถว รวมทั้งหมดกี่เล่ม';a=String(p)+' เล่ม';w=shuf([p+x,Math.max(1,p-y)].filter((v,i,s)=>v!==p&&s.indexOf(v)===i)).map(v=>v+' เล่ม');while(w.length<2)w.push((p+w.length+1)+' เล่ม')}
  else{const it=pickOf(RID);q=it.q;a=it.a();w=it.w()}
  const o=shuf([{t:a,ok:1},{t:w[0],ok:0},{t:w[1],ok:0}]);return{q,o,ans:a}};
 const EV=[
  {id:'old',n:'ผู้เฒ่าพเนจร',init:()=>({}),mk:d=>{const ch=[];const f=FOODS.find(x=>have(x,1));
    if(f)ch.push({t:'มอบ'+nameIt(f)+' 1 ชิ้นให้ท่านผู้เฒ่า',f:()=>{if(!have(f,1))return'ของในกระเป๋าหายไปแล้ว ผู้เฒ่าได้แต่ยิ้ม';remN(f,1,'encg,'+f);merit(3);
      if(luck(.65)){return'ผู้เฒ่ารับไว้ด้วยรอยยิ้ม สอนวิธีหายใจให้ลมปราณไหลเรียบ ได้ '+gXp(.022)+' และ '+gIt('pill_qi',1)}return'ผู้เฒ่าขอบคุณและเล่าเรื่องเก่า ได้ '+gXp(.012)}});
    if(S.coin>=coinOf())ch.push({t:'ให้ค่าเดินทางเหรียญทอง '+num(coinOf()),f:()=>{if(S.coin<coinOf())return'เหรียญทองไม่พอแล้ว';mny('encp,o,'+S.step,()=>{S.coin-=coinOf()});merit(2);return'ผู้เฒ่าประคองมือขอบคุณ ได้ '+gXp(.012)}});
    ch.push({t:'ประคองผู้เฒ่าไปพักใต้ร่มไม้',f:()=>{merit(1);return'ผู้เฒ่าพักจนมีแรง ขอบคุณเจ้ามาก ได้ '+gXp(.006)}});
    ch.push({t:'เดินผ่านไป',f:()=>'เจ้าเดินผ่านไป ผู้เฒ่าถอนหายใจเบาๆ'});
    return{s:'ผู้เฒ่าพเนจรนั่งพิงต้นไม้ริมทาง ใบหน้าซีดเซียว ร้องขอน้ำและอาหารพอประทังชีวิต',ch}}},
  {id:'cave',n:'ปากถ้ำซ่อนเร้น',init:()=>({}),mk:()=>{const ch=[
    {t:'เข้าไปสำรวจ',f:()=>{const x=Math.random();
      if(x<.5)return'พบสมุนไพรงอกในซอกถ้ำ ได้ '+gIt(pickOf(['herb_sp','mush_sp']),ri(2,3));
      if(x<.72)return'พบแร่เปล่งประกายที่ผนังถ้ำ ได้ '+gIt('ore',ri(1,2));
      if(x<.9||luck(.5))return'พบถุงเงินของนักเดินทางที่ตกค้างไว้ ได้ '+gCoin(ri(2,4));
      return'เหยียบหินลื่นล้มหัวฟาด '+hurt(.06)+' แต่ได้ '+gXp(.006)}},
    {t:'ปักป้ายจำตำแหน่งไว้แล้วไปต่อ',f:()=>'เจ้าจดจำตำแหน่งถ้ำไว้ ได้ '+gXp(.006)}];
    if(qiOk(.2))ch.push({t:'นั่งสมาธิหน้าถ้ำ ใช้ปราณ 20 เปอร์เซ็นต์',f:()=>{if(!qiOk(.2))return'ปราณไม่พอ';const u=useQi(.2);return u+' ลมเย็นจากถ้ำช่วยให้จิตนิ่ง ได้ '+gXp(.018)}});
    return{s:'พบปากถ้ำซ่อนอยู่หลังพุ่มไม้ ลมเย็นพัดออกมาพร้อมกลิ่นสมุนไพรจางๆ',ch}}},
  {id:'tab',n:'ศิลาจารึกโบราณ',init:()=>({}),mk:()=>{const ch=[];
    if(qiOk(.3))ch.push({t:'ใช้ปราณอ่านจารึก ใช้ปราณ 30 เปอร์เซ็นต์',f:()=>{if(!qiOk(.3))return'ปราณไม่พอ';const u=useQi(.3);merit(1);return u+' อักษรเรืองแสงไหลเข้าสู่จิต ได้ '+gXp(.032)+(luck(.15)?' และ '+gIt('pill_xp',1):'')}});
    ch.push({t:'คัดลอกลายจารึกคร่าวๆ',f:()=>'เจ้าคัดลอกลายไว้ได้บางส่วน ได้ '+gXp(.01)});
    ch.push({t:'ทำความเคารพแล้วจากไป',f:()=>{merit(2);return'เจ้าคารวะศิลาจารึกโบราณ รู้สึกใจสงบ'}});
    return{s:'ศิลาจารึกโบราณโผล่พ้นดิน ลายอักษรเลือนรางแต่ยังมีไอปราณจางๆ',ch}}},
  {id:'ped',n:'พ่อค้าเร่ลึกลับ',init:()=>({}),mk:()=>{const cost=Math.max(10,coinOf()*3);const ch=[];
    const buy=(price)=>{if(S.coin<price)return'เหรียญทองไม่พอ พ่อค้าเก็บถุงแล้วจากไป';mny('encp,p,'+S.step,()=>{S.coin-=price});
      const pool=['pill_hp','pill_qi','herb_sp','mush_sp','ginseng','lotus','lingzhi','pill_xp','talis'];if(luck(.12))pool.push('pill_hp2','pill_qi2');
      if(Math.random()<.08)return'เปิดถุงออกมาเป็นก้อนหินธรรมดา พ่อค้าหัวเราะแล้วหายไป ได้ '+gIt('rock',1);
      return'เปิดถุงออกมา ได้ '+gIt(pickOf(pool),1)};
    if(S.coin>=cost)ch.push({t:'ซื้อถุงปริศนา ราคาเหรียญทอง '+num(cost),f:()=>buy(cost)});
    if(S.coin>=Math.ceil(cost/2))ch.push({t:'ต่อราคา เสี่ยงให้เขาไม่ขาย',f:()=>{if(luck(.4))return buy(Math.ceil(cost/2));return'พ่อค้าส่ายหน้าเก็บของจากไป'}});
    ch.push({t:'ชมของและพูดคุยกับพ่อค้า',f:()=>'พ่อค้าเล่าเรื่องแดนไกลให้ฟังเพลินๆ ได้ '+gXp(.004)});
    ch.push({t:'ปฏิเสธ',f:()=>'พ่อค้ายักไหล่แล้วเดินจากไป'});
    return{s:'พ่อค้าเร่หน้าตาลึกลับเปิดถุงผ้าให้ดูของแปลกๆ บอกว่าในถุงปริศนามีของดีซ่อนอยู่',ch}}},
  {id:'beast',n:'ลูกสัตว์อสูรบาดเจ็บ',init:()=>({}),mk:()=>{const ch=[];
    if(have('pill_hp',1))ch.push({t:'รักษาด้วยโอสถสมานแผล 1 เม็ด',f:()=>{if(!have('pill_hp',1))return'โอสถหายไปจากกระเป๋าแล้ว';remN('pill_hp',1,'encg,pill_hp');merit(4);
      return'ลูกอสูรฟื้นตัวและเอาหัวถูมือเจ้า ก่อนจะวิ่งไปทิ้งของขวัญไว้ ได้ '+gIt(pickOf(['fur','feather','scale']),1)+' และ '+gXp(.015)}});
    if(qiOk(.1))ch.push({t:'เฝ้าดูแลมัน ใช้ปราณ 10 เปอร์เซ็นต์',f:()=>{if(!qiOk(.1))return'ปราณไม่พอ';const u=useQi(.1);merit(2);return u+' ลูกอสูรหลับสนิท เจ้าได้ '+gXp(.008)}});
    ch.push({t:'ปล่อยให้มันพักแล้วเดินต่อ',f:()=>'เจ้าปล่อยให้ลูกอสูรพักตามลำพัง'});
    ch.push({t:'ล่าเอาหนังและขน',f:()=>{merit(-2);const a=gIt('hide',1)+' และ '+gIt('fur',1);if(luck(.2))return'ได้ '+a+' แต่แม่อสูรกลับมา '+hurt(.05);return'ได้ '+a}});
    return{s:'ลูกสัตว์อสูรตัวหนึ่งนอนบาดเจ็บอยู่ริมทาง ส่งเสียงร้องเบาๆ แม่ของมันไม่อยู่ใกล้ๆ',ch}}},
  {id:'pool',n:'สระน้ำวิญญาณ',init:()=>({}),mk:()=>({s:'สระน้ำเล็กๆ ส่องแสงเรืองจางๆ ไอปราณลอยขึ้นจากผิวน้ำใสเย็น',ch:[
    {t:'ดื่มน้ำสระ',f:()=>healHp(.5)+' '+healQi(.5)+' ได้ '+gXp(.006)},
    {t:'แช่ตัวนั่งสมาธิ',f:()=>healQi(1)+' ได้ '+gXp(.02)},
    {t:'เก็บน้ำใสใส่ขวด',f:()=>'ได้ '+gIt('dew',2)}]})},
  {id:'rid',n:'ปริศนานักพรต',init:()=>mkRiddle(),mk:d=>{const o=Array.isArray(d.o)?d.o:[];return{s:'นักพรตชราขวางทางเอาไว้ บอกว่าตอบปริศนาข้อเดียวให้ถูกจึงจะให้ผ่าน ปริศนาคือ '+String(d.q||''),
    ch:o.map(x=>({t:String(x.t),f:()=>{const r=r14();if(x.ok){r.rd++;merit(2);return'ถูกต้อง นักพรตหัวเราะชอบใจ ได้ '+gXp(.032)+(luck(.35)?' และ '+gIt(pickOf(['pill_qi','pill_xp']),1):'')}
      return'ยังไม่ถูก นักพรตยิ้มบอกว่าคำตอบคือ '+String(d.ans||'')+' ให้เจ้าจำไว้ ได้ '+gXp(.006)}}))}}},
  {id:'storm',n:'พายุลมปราณ',init:()=>({}),mk:()=>({s:'พายุลมปราณพัดโหมมาจากเบื้องหน้า ปราณในกายปั่นป่วน เจ้าต้องตัดสินใจเร็ว',ch:[
    {t:'ตั้งสมาธิดูดซับพายุ เสี่ยงบาดเจ็บ',f:()=>{if(luck(.55))return healQi(1)+' ปราณไหลเวียนแรงกล้า ได้ '+gXp(.026);const a=hurt(.1);return'พายุแรงเกินไป '+a+' แต่ยังได้ '+gXp(.008)}},
    {t:'หลบหลังก้อนหิน',f:()=>'เจ้ารอจนพายุสงบ '+healQi(.3)},
    {t:'ถอยกลับไปหลายก้าว',f:()=>'เจ้าถอยหลบจนพ้นพายุ ไม่เป็นอะไร'}]})},
  {id:'ruin',n:'ซากสำนักโบราณ',init:()=>({}),mk:()=>({s:'ซากสำนักโบราณถูกเถาวัลย์ปกคลุม ป้ายนามผุพังแทบอ่านไม่ออก',ch:[
    {t:'ค้นหาในซากปรักหักพัง',f:()=>{const x=Math.random();
      if(x<.35)return'พบยันต์เก่ายังใช้ได้ ได้ '+gIt('talis',1);
      if(x<.65)return'พบหีบเล็กใต้เศษไม้ ได้ '+gCoin(ri(3,5));
      if(x<.85)return'พบแร่ที่ศิษย์รุ่นก่อนซ่อนไว้ ได้ '+gIt('ore',ri(1,2));
      return luck(.5)?'พบห้องลับเล็กๆ ได้ '+gXp(.02):'เหยียบกับดักเก่า '+hurt(.08)}},
    {t:'จุดธูปคารวะศิษย์ผู้ล่วงลับ',f:()=>{merit(4);return'ควันธูปลอยขึ้นอย่างสงบ ได้ '+gXp(.012)+(luck(.25)?' และ '+gIt('pill_hp',1):'')}},
    {t:'อ่านบันทึกบนผนังหิน',f:()=>'ข้อความเลือนรางแต่ยังพอได้ใจความ ได้ '+gXp(.016)}]})},
  {id:'jun',n:'ศิษย์น้อยหลงทาง',init:()=>({}),mk:()=>({s:'ศิษย์น้อยจากสำนักเล็กๆ หลงทางมาอย่างตื่นตระหนก ขอให้ช่วยพาออกจากป่า',ch:[
    {t:'พาไปส่งถึงทางออก',f:()=>{merit(3);return'ศิษย์น้อยซาบซึ้งมาก ให้ของขอบคุณ ได้ '+gCoin(2)+' '+gIt('jujube',1)+' และ '+gXp(.012)}},
    {t:'ชี้ทางให้แล้วไปต่อ',f:()=>{merit(1);return'ศิษย์น้อยโค้งคำนับขอบคุณ ได้ '+gCoin(.5)}},
    {t:'ขอค่าตอบแทนก่อนช่วย',f:()=>{merit(-1);return'ศิษย์น้อยจำใจยื่นถุงเงินให้ ได้ '+gGold(1)}}]})},
  {id:'tree',n:'ต้นไม้พันปี',init:()=>({}),mk:()=>({s:'ต้นไม้ใหญ่อายุนับพันปี มีสมุนไพรงอกอยู่ที่รากเต็มไปหมด',ch:[
    {t:'เก็บอย่างทะนุถนอม',f:()=>{merit(1);return'ได้ '+gIt(luck(.4)?'ginseng':'herb_sp',ri(1,2))}},
    {t:'ขุดเอาทั้งราก',f:()=>{merit(-2);const a=gIt('ginseng',1)+' และ '+gIt('herb_sp',3);if(luck(.3))return'ได้ '+a+' แต่วิญญาณพิทักษ์ต้นไม้สะบัดกิ่งใส่ '+hurt(.06);return'ได้ '+a}},
    {t:'ดื่มน้ำค้างบนใบ',f:()=>healHp(.3)+' '+healQi(.2)}]})},
  {id:'dem',n:'เสียงกระซิบในใจ',init:()=>({}),mk:()=>{const ch=[];
    if(qiOk(.15))ch.push({t:'ตั้งสติ ท่องใจมรรคา ใช้ปราณ 15 เปอร์เซ็นต์',f:()=>{if(!qiOk(.15))return'ปราณไม่พอ';const u=useQi(.15);merit(2);return u+' เสียงกระซิบจางหายไป จิตใสสว่าง ได้ '+gXp(.03)}});
    ch.push({t:'หัวเราะรับแล้วเดินต่อ',f:()=>'เจ้าหัวเราะแล้วเดินต่อ เสียงนั้นเงียบลง ได้ '+gXp(.01)});
    ch.push({t:'นั่งพักปล่อยวาง',f:()=>healHp(.1)+' ใจเบาลง'});
    if(S.coin>=Math.ceil(coinOf()/2))ch.push({t:'ฟังเสียงนั้นแล้วยอมตาม',f:()=>{const v=Math.ceil(coinOf()/2);if(S.coin<v)return'เสียงนั้นหายไปเอง';mny('encp,d,'+S.step,()=>{S.coin-=v});merit(-1);return'เจ้าหลงเชื่อจนทำเหรียญทองหล่นหาย '+num(v)+' เหรียญ'}});
    return{s:'เสียงกระซิบในใจดังขึ้นว่า ฝึกไปทำไมให้เหนื่อย ล้มเหลวมาแล้วกี่ครั้ง',ch}}},
  {id:'chest',n:'หีบสมบัติฝังดิน',init:()=>({}),mk:()=>{const ch=[];
    if(have('talis',1))ch.push({t:'แกะผนึกด้วยยันต์ 1 ใบ',f:()=>{if(!have('talis',1))return'ยันต์หายไปจากกระเป๋าแล้ว';remN('talis',1,'encg,talis');return'ผนึกคลายออกอย่างนุ่มนวล ได้ '+gGold(3)+' และ '+gIt(luck(.5)?'lingzhi':'pill_hp2',1)}});
    ch.push({t:'งัดด้วยแรงเปล่า',f:()=>{if(luck(.5))return'หีบแตกออก ได้ '+gCoin(3);return'ผนึกระเบิดใส่ '+hurt(.1)+' ได้เศษเหรียญ '+gCoin(.5)}});
    ch.push({t:'ปล่อยไว้ตามเดิม',f:()=>'เจ้าตัดสินใจไม่แตะต้องหีบ'});
    return{s:'หีบไม้เก่าครึ่งจมดิน ตะปูสนิมเกาะ มีรอยยันต์ผนึกจางๆ อยู่บนฝา',ch}}}];
 /* ---------- เปิดและเลือกเหตุการณ์ ---------- */
 const inWild=()=>{const z=zoneAt(S.x,S.y);return!!z&&!z.safe&&!z.inn&&!/^bd_/.test(String(z.id))};
 const busy=()=>{try{
  if(mode!=='play'||window.__DUP||S.med||S.fl||(S.alt|0)!==0)return true;
  if(typeof walk!=='undefined'&&walk)return true;if(typeof auto!=='undefined'&&auto)return true;
  if(typeof TB!=='undefined'&&TB&&TB.on)return true;if(typeof CAST!=='undefined'&&CAST&&CAST.on)return true;
  if(typeof inArena==='function'&&inArena())return true;if(S.hp<=0)return true;
  if(target)return true;if(nearest(14))return true;return false}catch(e){return true}};
 function closeMy(){if(mode==='menu'&&mn&&mn.r14){mode='play';mn=null}}
 function openEnc(){const r=r14(),p=r.pend;if(!p)return false;const ev=EV.find(e=>e.id===p.id);if(!ev){r.pend=null;return false}
  let b;try{b=ev.mk(p.d)}catch(e){bugLog('วาสนา','สร้างเหตุการณ์ '+p.id+' ไม่ได้: '+e.message);r.pend=null;return false}
  if(!b||!Array.isArray(b.ch)||b.ch.length<2){bugLog('วาสนา','เหตุการณ์ '+p.id+' ไม่มีตัวเลือก');r.pend=null;return false}
  const ch=b.ch,done=x=>{
   if(mode!=='menu'||!mn||!mn.r14)return;const rr=r14();if(!rr.pend||rr.pend.id!==ev.id){closeMy();return say('เหตุการณ์นี้จบไปแล้ว')}
   rr.pend=null;rr.last=Date.now();rr.cnt++;rr.lastId=ev.id;mode='play';mn=null;
   let res='';try{res=String(x.f()||'')}catch(e){bugLog('วาสนา','ผลลัพธ์ '+ev.id+' พลาด: '+e.message);res='เหตุการณ์ขัดข้อง ไม่มีอะไรเกิดขึ้น'}
   sfx('pick');say(ev.n+' : '+res)};
  menu('วาสนา '+ev.n+'. '+b.s+'. มีให้เลือก',ch.map((x,i)=>({t:(i+1)+' '+x.t,f:x.f})),{r14:1,ent:done});return true}
 function newEnc(){const r=r14();if(r.pend)return false;
  const L=EV.filter(e=>e.id!==r.lastId);const ev=pickOf(L.length?L:EV);let d={};try{d=ev.init()||{}}catch(e){d={}}
  r.pend={id:ev.id,t:Date.now(),d};r.last=Date.now();r.steps=0;r.next=ri(160,300);
  if(!openEnc()){r.pend=null;return false}return true}
 /* ---------- สมุดจารึก 37 รายการ ---------- */
 const kls=()=>fin(S.kills,0),dys=()=>r14().days.length,cks=()=>S.ckin&&Number.isFinite(S.ckin.s)?S.ckin.s:0;/* รอบ 208: อ่านจากช่องใหม่ */
 const tankN=()=>S.tank&&typeof S.tank==='object'?Object.keys(S.tank).filter(k=>S.tank[k]).length:0;
 const ACH=[
  {id:'w1',n:'ก้าวแรกของมรรคา',d:'เดินสะสม 500 ก้าว',p:()=>[r14().walk,500],r:{c:3}},
  {id:'w2',n:'นักเดินทาง',d:'เดินสะสม 5,000 ก้าว',p:()=>[r14().walk,5000],r:{c:8}},
  {id:'w3',n:'ผู้ท่องยุทธภพ',d:'เดินสะสม 30,000 ก้าว',p:()=>[r14().walk,30000],r:{c:25,x:.02}},
  {id:'k1',n:'ลิ้มรสเลือด',d:'สังหารอสูรครบ 10 ตัว',p:()=>[kls(),10],r:{c:3}},
  {id:'k2',n:'นักล่าอสูร',d:'สังหารอสูรครบ 100 ตัว',p:()=>[kls(),100],r:{c:10}},
  {id:'k3',n:'ฆาตกรป่าเขา',d:'สังหารอสูรครบ 500 ตัว',p:()=>[kls(),500],r:{c:30,x:.02}},
  {id:'k4',n:'ตำนานแห่งการล่า',d:'สังหารอสูรครบ 2,000 ตัว',p:()=>[kls(),2000],r:{c:80,x:.04}},
  {id:'s1',n:'ก้าวข้ามรั้ว',d:'ทะลวงขึ้นขั้นที่ 2',p:()=>[S.step+1,2],r:{c:4}},
  {id:'s2',n:'รากฐานมั่นคง',d:'ถึงขั้นที่ 4',p:()=>[S.step+1,4],r:{c:8}},
  {id:'s3',n:'ผู้สร้างรากฐาน',d:'ถึงขั้นที่ 7',p:()=>[S.step+1,7],r:{c:15}},
  {id:'s4',n:'ขั้นใหญ่แรก',d:'ถึงขั้นที่ 11',p:()=>[S.step+1,11],r:{c:25,i:['pill_hp2',2]}},
  {id:'s5',n:'เหนือสามัญ',d:'ถึงขั้นที่ 21',p:()=>[S.step+1,21],r:{c:50,i:['pill_qi2',2]}},
  {id:'s6',n:'ยอดผู้ฝึกตน',d:'ถึงขั้นที่ 31',p:()=>[S.step+1,31],r:{c:90,i:['pill_xp2',1]}},
  {id:'s7',n:'จุดสูงสุดของยุค',d:'ถึงขั้นที่ 40',p:()=>[S.step+1,40],r:{c:150,i:['pill_xp2',2]}},
  {id:'a1',n:'หลายวิชา',d:'เรียนวิชาครบ 5 อย่าง',p:()=>[Array.isArray(S.known)?S.known.length:0,5],r:{c:6}},
  {id:'a2',n:'ตำราเต็มอก',d:'เรียนวิชาครบ 10 อย่าง',p:()=>[Array.isArray(S.known)?S.known.length:0,10],r:{c:20}},
  {id:'a3',n:'ตำราลับเล่มแรก',d:'ปลดล็อกตำราลับ 1 เล่ม',p:()=>[Array.isArray(S.sec)?S.sec.length:0,1],r:{c:15,x:.02}},
  {id:'a4',n:'นักสะสมตำราลับ',d:'ปลดล็อกตำราลับ 3 เล่ม',p:()=>[Array.isArray(S.sec)?S.sec.length:0,3],r:{c:40,x:.03}},
  {id:'g1',n:'ศิษย์สำนัก',d:'เข้าร่วมสำนักใดสำนักหนึ่ง',p:()=>[S.sect?1:0,1],r:{c:10}},
  {id:'g2',n:'ผู้ท้าทายบอส',d:'สังหารบอสครบ 1 ตัว',p:()=>[r14().boss,1],r:{c:20,x:.03}},
  {id:'g3',n:'ผู้สยบอสูรใหญ่',d:'สังหารบอสครบ 5 ตัว',p:()=>[r14().boss,5],r:{c:70,x:.05}},
  {id:'g4',n:'งานแรกของผู้ใหญ่บ้าน',d:'รับรางวัลเควสต์กระต่ายเขาเดียว',p:()=>[S.q&&S.q.got?1:0,1],r:{c:3}},
  {id:'d1',n:'เช็กอินสามวัน',d:'เช็กอินต่อเนื่อง 3 วัน',p:()=>[cks(),3],r:{c:5}},
  {id:'d2',n:'เช็กอินเจ็ดวัน',d:'เช็กอินต่อเนื่อง 7 วัน',p:()=>[cks(),7],r:{c:15}},
  {id:'d3',n:'ใจมั่นสามสิบวัน',d:'เช็กอินต่อเนื่อง 30 วัน',p:()=>[cks(),30],r:{c:60,i:['pill_xp',1]}},
  {id:'p1',n:'กลับมาอีกครั้ง',d:'เล่นสะสม 3 วันที่ต่างกัน',p:()=>[dys(),3],r:{c:5}},
  {id:'p2',n:'ผู้อยู่ยาว',d:'เล่นสะสม 7 วันที่ต่างกัน',p:()=>[dys(),7],r:{c:15}},
  {id:'p3',n:'ผู้ฝึกตนตลอดกาล',d:'เล่นสะสม 30 วันที่ต่างกัน',p:()=>[dys(),30],r:{c:60,i:['pill_xp2',1]}},
  {id:'f1',n:'พบวาสนาครั้งแรก',d:'พบเหตุการณ์วาสนาระหว่างเดินทาง 1 ครั้ง',p:()=>[r14().cnt,1],r:{c:4}},
  {id:'f2',n:'วาสนาตามติด',d:'พบเหตุการณ์วาสนา 10 ครั้ง',p:()=>[r14().cnt,10],r:{c:18}},
  {id:'f3',n:'บุตรแห่งโชคชะตา',d:'พบเหตุการณ์วาสนา 40 ครั้ง',p:()=>[r14().cnt,40],r:{c:60,x:.04}},
  {id:'f4',n:'ผู้รู้ปริศนา',d:'ตอบปริศนานักพรตถูก 1 ครั้ง',p:()=>[r14().rd,1],r:{c:8}},
  {id:'f5',n:'ปราชญ์ปริศนา',d:'ตอบปริศนานักพรตถูก 5 ครั้ง',p:()=>[r14().rd,5],r:{c:30,i:['pill_qi',2]}},
  {id:'f6',n:'ใจบุญ',d:'สะสมบุญครบ 10',p:()=>[r14().merit,10],r:{c:10}},
  {id:'f7',n:'บุญหนุนนำ',d:'สะสมบุญครบ 40',p:()=>[r14().merit,40],r:{c:40,i:['pill_hp2',2]}},
  {id:'m1',n:'เศรษฐีหินวิญญาณ',d:'มีหินวิญญาณครบ 100,000',p:()=>[fin(S.gold,0),100000],r:{c:15}},
  {id:'m2',n:'นักเลี้ยงปลา',d:'มีปลาในตู้ปลาครบ 3 ชนิด',p:()=>[tankN(),3],r:{c:12}}];
 const ACHN=ACH.length;
 const rwCoin=rw=>Math.max(20,Math.round(coinOf()*rw.c/10));
 const rwText=rw=>{const o=[];if(rw.c)o.push('เหรียญทอง '+num(rwCoin(rw)));if(rw.g)o.push('หินวิญญาณ '+num(Math.round(goldOf()*rw.g)));if(rw.x)o.push('แต้มฝึกฝน '+num(xpOf(rw.x)));if(rw.i&&I[rw.i[0]])o.push(I[rw.i[0]].n+' '+rw.i[1]);return o.join(' ')||'ไม่มีรางวัล'};
 const rwGive=(rw,id)=>{if(rw.c||rw.g)mny('ach,'+S.step+','+(rw.c||0)+','+(rw.g||0),()=>{if(rw.c)S.coin+=rwCoin(rw);if(rw.g)S.gold+=Math.max(1,Math.round(goldOf()*rw.g))});if(rw.x)xpg('achx,'+Math.round(rw.x*1000)+','+S.step,()=>{S.exp+=xpOf(rw.x)});if(rw.i&&I[rw.i[0]])add(rw.i[0],rw.i[1],'achi,'+(id||''))};
 const achDone=a=>{try{const p=a.p();return fin(p[0],0)>=p[1]}catch(e){return false}};
 function achScan(){const r=r14(),got=[];
  ACH.forEach(a=>{if(r.ach[a.id])return;if(achDone(a)){r.ach[a.id]=Date.now();try{rwGive(a.r,a.id)}catch(e){bugLog('สมุดจารึก','แจกรางวัล '+a.id+' พลาด: '+e.message)}got.push(a)}});
  if(got.length){D14.annQ=D14.annQ.concat(got.map(a=>a.id))}return got.length}
 function achAnnounce(){if(!D14.annQ.length||mode!=='play')return;const ids=D14.annQ.splice(0),L=ids.map(id=>ACH.find(a=>a.id===id)).filter(Boolean);if(!L.length)return;
  sfx('levelup');
  if(L.length<=2)say('สมุดจารึก ปลดล็อก '+L.map(a=>a.n+' ได้ '+rwText(a.r)).join(' และ '));
  else say('สมุดจารึก ปลดล็อก '+L.length+' รายการ '+L.slice(0,4).map(a=>a.n).join(' ')+(L.length>4?' และอื่นๆ':'')+' รางวัลเข้ากระเป๋าแล้ว')}
 A.ach14=function(){const r=r14();achScan();const n=ACH.filter(a=>r.ach[a.id]).length;
  const rat=a=>{const p=a.p();return Math.min(1,fin(p[0],0)/p[1])};
  const L=ACH.filter(a=>!r.ach[a.id]).sort((a,b)=>rat(b)-rat(a)).concat(ACH.filter(a=>r.ach[a.id]));
  menu('สมุดจารึก ปลดล็อกแล้ว '+n+' จาก '+ACHN,L.map(a=>{const p=a.p(),c=Math.min(fin(p[0],0),p[1]);
   return{t:a.n+' '+(r.ach[a.id]?'ปลดล็อกแล้ว':'ยังไม่ปลด '+num(c)+' จาก '+num(p[1])),a}}),{ent:x=>{const a=x.a;say(a.n+' : '+a.d+' รางวัล '+rwText(a.r)+(r.ach[a.id]?' ได้รับแล้ว':' ยังไม่ได้รับ'))}})};
 /* ---------- ผู้ชี้ทาง ---------- */
 const NAVK={j:'KeyJ',g:'KeyG',s:'KeyS',y:'KeyY'};
 function bestZone(){let b=null;Z.forEach(z=>{if(z.safe||z.inn||/^bd_/.test(String(z.id))||!z.mons||!z.mons.length||z.nl77)return;const m=z.min|0;if(m>S.step)return;if(!b||m>(b.min|0))b=z});return b}
 A.navi=function(){const r=r14(),L=[],today=dayKey();
  if(r.pend)L.push({t:'มีเหตุการณ์วาสนารออยู่ กดเพื่อเปิดอ่านต่อ',k:['KeyY',1]});
  if(S.step<stepCap()&&S.exp>=needExp())L.push({t:'แต้มฝึกฝนพอแล้ว กด B เพื่อทะลวงขั้น'});
  if(S.hp<mhp()*.35)L.push({t:'เลือดเหลือน้อย ดื่มโอสถสมานแผล หรือกด Z นั่งสมาธิในที่ปลอดภัย'});
  if(!S.ckin||S.ckin.d!==today)L.push({t:'ยังไม่ได้เช็กอินวันนี้ กดเพื่อเช็กอินรับรางวัล',k:['KeyJ',0]});
  if(S.whd!==today)L.push({t:'วงล้อโชคชะตาวันนี้ยังไม่ได้หมุน กด Y',k:null});
  if(Array.isArray(S.rum)&&S.rum.some(x=>x&&!x.done)&&S.rumD===today)L.push({t:'ข่าวลือยุทธภพวันนี้ยังทำไม่ครบ กดเพื่อดูภารกิจ',k:['KeyG',1]});
  if(Array.isArray(S.known)&&Array.isArray(S.slots)&&S.known.some(k=>!S.slots.includes(k)))L.push({t:'มีวิชาที่เรียนแล้วแต่ยังไม่ได้ติดปุ่ม กดเพื่อเปิดเมนูทักษะ',k:['KeyS',0]});
  if(!S.sect)L.push({t:'ยังไม่ได้เข้าสำนัก สำนักให้โบนัสถาวรและวิชาเฉพาะ คุยกับผู้อาวุโสสำนักด้วยปุ่ม Enter'});
  const bz=bestZone();if(bz){const cz=zoneAt(S.x,S.y);L.push({t:'ถิ่นล่าที่เหมาะกับขั้นเจ้าตอนนี้คือ '+bz.n+' เหมาะกับขั้น '+((bz.min|0)+1)+' ขึ้นไป'+(cz&&cz===bz?' เจ้าอยู่ที่นี่แล้ว':' กด N นำทาง')})}
  const near=ACH.filter(a=>!r.ach[a.id]).map(a=>({a,q:Math.min(1,fin(a.p()[0],0)/a.p()[1])})).sort((x,y)=>y.q-x.q)[0];
  if(near)L.push({t:'สมุดจารึกใกล้ปลด '+near.a.n+' '+near.a.d+' ตอนนี้ '+Math.round(near.q*100)+' เปอร์เซ็นต์',k:['KeyJ',1]});
  L.push({t:'ไม่มีอะไรด่วน ลองเดินสำรวจถิ่นป่าเขา วาสนาจะมาเอง หรือนั่งสมาธิ กด Z ที่จุดปราณเข้มข้น'});
  const top=L.slice(0,7);
  menu('ผู้ชี้ทาง มี '+top.length+' คำแนะนำ',top,{ent:x=>{if(!x.k)return say(x.t);
   mode='play';mn=null;const c=x.k[0],sh=!!x.k[1];setTimeout(()=>{try{if(mode==='play')handle({code:c,shiftKey:sh});render()}catch(e){bugLog('ผู้ชี้ทาง','ทำคำแนะนำพลาด: '+e.message)}},0)}})};
 A.fate=function(){const r=r14();
  if(r.pend){if(!openEnc())say('เหตุการณ์ค้างเสีย ล้างให้แล้ว');return}
  const left=Math.max(0,r.next-r.steps),cdl=Math.max(0,Math.ceil((CDMS-(Date.now()-r.last))/1000));
  say('วาสนา พบเหตุการณ์แล้ว '+r.cnt+' ครั้ง ตอบปริศนาถูก '+r.rd+' บุญ '+r.merit+' เหตุการณ์ต่อไปอีกราว '+left+' ก้าวในป่าเขา'+(cdl>0?' และรออีก '+cdl+' วินาที':''))};
 /* ---------- ตัวเดินเวลาหลัก ---------- */
 function tick(){D14.hb=Date.now();const r=r14();
  if(window.__DUP)return;
  const today=dayKey();if(!r.days.includes(today)){r.days.push(today);if(r.days.length>400)r.days.splice(0,r.days.length-400)}
  const x=fin(S.x,NaN),y=fin(S.y,NaN);if(!Number.isFinite(x)||!Number.isFinite(y))return;
  if(D14.px==null){D14.px=x;D14.py=y}
  const d=Math.round(Math.abs(x-D14.px)+Math.abs(y-D14.py));D14.px=x;D14.py=y;
  if(d>0&&d<=60){r.walk=Math.min(1e9,r.walk+d);if(inWild()&&mode==='play')r.steps=Math.min(100000,r.steps+d)}
  if(r.pend&&Date.now()-r.pend.t>EVMS){if(mode==='play'){r.pend=null;r.last=Date.now();say('โอกาสวาสนาที่พบผ่านไปแล้ว')}else if(mode==='menu'&&mn&&mn.r14){r.pend=null;r.last=Date.now();mode='play';mn=null;say('โอกาสวาสนาที่พบผ่านไปแล้ว')}}
  if(achScan())D14.annT=0;
  const nowt=Date.now();if(D14.annQ.length&&nowt-D14.annT>4000&&mode==='play'&&!(window.__MW&&window.__MW.hw&&window.__MW.hw())){D14.annT=nowt;achAnnounce()}/* รอบ 218: อยู่ในโลกมนุษย์ยังไม่ประกาศ กลับโลกผู้ฝึกตนแล้วค่อยประกาศ */
  if(!r.pend&&r.steps>=r.next&&nowt-r.last>=CDMS&&inWild()&&!busy())newEnc()}
 D14.tick=tick;
 const startTick=()=>{if(D14.iv)clearInterval(D14.iv);D14.iv=setInterval(()=>{try{tick()}catch(e){bugLog('วาสนา','ตัวเดินเวลาพลาด: '+e.message)}},1000);D14.hb=Date.now()};
 norm();startTick();
 KILLH.push(m=>{try{if(typeof isBossK==='function'&&isBossK(m.k)){const r=r14();r.boss=Math.min(1e6,r.boss+1)}}catch(e){}});
 /* ---------- ปุ่ม KEYS #pad MAIN ---------- */
 const BTN=[['S+y','S+KeyY','KeyY','fate','วาสนา','ปุ่ม วาสนา เปิดเหตุการณ์ค้างหรืออ่านสถานะ','วาสนาระหว่างเดินทาง (Shift+Y)'],
  ['S+j','S+KeyJ','KeyJ','ach14','สมุดจารึก','ปุ่ม สมุดจารึกความสำเร็จ','สมุดจารึกความสำเร็จ (Shift+J)'],
  ['S+k','S+KeyK','KeyK','navi','ผู้ชี้ทาง','ปุ่ม ผู้ชี้ทาง บอกว่าควรทำอะไรต่อ','ผู้ชี้ทาง ควรทำอะไรต่อ (Shift+K)']];
 const addBtn=b=>{if(!$('pad').querySelector('[data-code="'+b[1]+'"]')){const e=document.createElement('button');e.tabIndex=-1;e.onmousedown=ev=>ev.preventDefault();e.textContent=b[4];e.setAttribute('aria-label',b[5]);e.setAttribute('data-code',b[1]);e.onclick=()=>{if(mode==='input')return;handle({code:b[2],shiftKey:true});render()};$('pad').appendChild(e)}};
 BTN.forEach(b=>{if(KEYS[b[0]]&&KEYS[b[0]]!==b[3])bugLog('รอบที่ 14','ปุ่ม '+b[0]+' ชนกับคำสั่งอื่น: '+KEYS[b[0]]);KEYS[b[0]]=b[3];if(!MAIN.some(m=>m[1]===b[1]))MAIN.push([b[6],b[1]]);addBtn(b)});
 /* ---------- คู่มือ ---------- */
 GUIDE.r14=()=>[
  {t:'วาสนาระหว่างเดินทาง : เดินในถิ่นป่าเขา ราวทุก 160 ถึง 300 ก้าว จะพบเหตุการณ์สุ่ม 13 แบบ เช่น ผู้เฒ่าพเนจร ปากถ้ำ ศิลาจารึก พ่อค้าลึกลับ ปริศนานักพรต เมนูจะเปิดเองให้เลือกว่าทำอย่างไร ผลลัพธ์ไม่ทำให้ตาย เลือกใจดีสะสมบุญทำให้โชคดีขึ้น ปิดเมนูไปแล้วกด Shift Y เปิดต่อได้ภายใน 15 นาที'},
  {t:'เหตุการณ์ไม่ขัดจังหวะ : ไม่เกิดในเขตปลอดภัย ขณะสู้ ใกล้อสูร นั่งสมาธิ บิน ปีน เดินอัตโนมัติ หรืออยู่สนามประลอง และห่างกันอย่างน้อย 4 นาที'},
  {t:'สมุดจารึก : กด Shift J ดูความสำเร็จ 37 รายการ ทั้งเดินทาง ล่าอสูร ขั้นพลัง วิชา สำนัก บอส เช็กอิน และวาสนา ปลดแล้วได้รางวัลทันที รายการที่ใกล้สำเร็จอยู่ด้านบน กด Enter ฟังเงื่อนไขและรางวัล'},
  {t:'ผู้ชี้ทาง : กด Shift K เมื่อไม่รู้ว่าจะทำอะไร เกมดูสถานะของเจ้าแล้วบอกสิ่งที่ควรทำต่อ เช่น เช็กอิน ทะลวงขั้น ติดวิชา ถิ่นล่าที่เหมาะ กด Enter ที่บางรายการเพื่อไปทำเลย'},
  {t:'ทำอะไรได้บ้าง ระยะ 1 นาที : เช็กอิน J หมุนวงล้อ Y ฟังข่าวลือ Shift G คุยผู้คน F ตกปลา'},
  {t:'ทำอะไรได้บ้าง ระยะ 10 นาที : ล่าอสูรถิ่นที่เหมาะ ทำภารกิจข่าวลือ สำรวจเก็บสมุนไพร นั่งสมาธิ Z ปลูกสมุนไพร Shift P ค้นหาเศษตำราลับ Shift R'},
  {t:'ทำอะไรได้บ้าง ระยะยาว : ทะลวงขั้นพลัง เข้าสำนัก ท้าบอสกับตี้ T เก็บสมุดจารึกให้ครบ สร้างชื่อบนโลกออนไลน์ แข่งในลานประลอง'}];
 /* ---------- ตัวตรวจ CHK ตัวตรวจเข้มข้น SelfCheck ตัวซ่อมคู่กัน ---------- */
 const REWARD_IDS=['pill_hp','pill_qi','pill_xp','pill_hp2','pill_qi2','pill_xp2','herb_sp','mush_sp','jujube','shoot','dew','ginseng','lotus','lingzhi','fur','hide','scale','feather','ore','rock','talis'];
 const chk14=()=>{const o=[],r=S.r14;
  if(!r||typeof r!=='object'||r.v!==R14V)return['วาสนา: ข้อมูลสถานะเสียหรือหาย'];
  ['steps','walk','next','last','cnt','rd','boss','merit'].forEach(k=>{if(!Number.isFinite(r[k]))o.push('วาสนา: ค่า '+k+' ไม่ใช่ตัวเลข')});
  if(r.next<100||r.next>600)o.push('วาสนา: ระยะก้าวถึงเหตุการณ์ผิดช่วง '+r.next);
  if(r.merit<0||r.merit>999)o.push('วาสนา: บุญผิดช่วง '+r.merit);
  if(r.pend){const p=r.pend;if(!EV.some(e=>e.id===p.id)||!Number.isFinite(p.t)||!p.d||typeof p.d!=='object')o.push('วาสนา: เหตุการณ์ค้างเสีย');else if(Date.now()-p.t>EVMS+120000)o.push('วาสนา: เหตุการณ์ค้างเกินเวลา')}
  if(mode==='menu'&&mn&&mn.r14&&!r.pend)o.push('วาสนา: เมนูเหตุการณ์ค้างอยู่ทั้งที่จบแล้ว');
  if(!r.ach||typeof r.ach!=='object')o.push('สมุดจารึก: ข้อมูลเสีย');
  else Object.keys(r.ach).forEach(k=>{if(!ACH.some(a=>a.id===k))o.push('สมุดจารึก: มีรหัสที่ไม่รู้จัก '+k)});
  if(ACH.length!==37||new Set(ACH.map(a=>a.id)).size!==ACH.length)o.push('สมุดจารึก: ตารางความสำเร็จไม่ครบ 37 หรือรหัสซ้ำ');
  if(EV.length!==13||new Set(EV.map(e=>e.id)).size!==EV.length)o.push('วาสนา: ตารางเหตุการณ์ไม่ครบ 13 หรือรหัสซ้ำ');
  REWARD_IDS.forEach(id=>{if(!I[id])o.push('วาสนา: ไอเทมรางวัล '+id+' ไม่มีในตารางไอเทม')});
  BTN.forEach(b=>{if(KEYS[b[0]]!==b[3])o.push('รอบที่ 14: ปุ่ม '+b[0]+' ไม่ได้ผูกกับ '+b[3]);if(typeof A[b[3]]!=='function')o.push('รอบที่ 14: ไม่มีคำสั่ง '+b[3]);if(!MAIN.some(m=>m[1]===b[1]))o.push('รอบที่ 14: ปุ่ม '+b[0]+' ไม่มีในเมนูโทรศัพท์');if(!$('pad').querySelector('[data-code="'+b[1]+'"]'))o.push('รอบที่ 14: ปุ่ม '+b[0]+' ไม่มีในแผงปุ่มสัมผัส')});
  if(typeof GUIDE.r14!=='function')o.push('รอบที่ 14: ไม่มีหัวข้อคู่มือ');
  if(!document.hidden&&Date.now()-D14.t0>30000&&Date.now()-D14.hb>30000)o.push('วาสนา: ตัวเดินเวลาหยุดทำงาน');
  return o};
 CHK.push(()=>{try{return chk14()}catch(e){return['ตัวตรวจรอบที่ 14 ทำงานพลาด: '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk14().forEach(m=>is.push(m))});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{
  const r=S.r14;if(!r||typeof r!=='object'||r.v!==R14V||['steps','walk','next','last','cnt','rd','boss','merit'].some(k=>!Number.isFinite(r[k]))||r.next<100||r.next>600||r.merit<0||r.merit>999||(r.pend&&(!EV.some(e=>e.id===r.pend.id)||!Number.isFinite(r.pend.t)||!r.pend.d||typeof r.pend.d!=='object'))||(r.ach&&Object.keys(r.ach).some(k=>!ACH.some(a=>a.id===k)))||!r.ach){norm();fx.push(['r14a','ซ่อมข้อมูลวาสนาและสมุดจารึกที่เสียแล้ว'])}
  const q=S.r14;if(q&&q.pend&&Date.now()-q.pend.t>EVMS+120000){q.pend=null;fx.push(['r14b','ล้างเหตุการณ์วาสนาค้างเกินเวลาแล้ว'])}
  if(mode==='menu'&&mn&&mn.r14&&!(S.r14&&S.r14.pend)){mode='play';mn=null;fx.push(['r14c','ปิดเมนูเหตุการณ์วาสนาที่ค้างอยู่แล้ว'])}
  BTN.forEach(b=>{if(KEYS[b[0]]!==b[3]){KEYS[b[0]]=b[3];fx.push(['r14k'+b[3],'ผูกปุ่ม '+b[0]+' คืนแล้ว'])}
   if(!MAIN.some(m=>m[1]===b[1])){MAIN.push([b[6],b[1]]);mobSig='';fx.push(['r14m'+b[3],'ใส่ปุ่ม '+b[0]+' ในเมนูโทรศัพท์คืนแล้ว'])}
   if(!$('pad').querySelector('[data-code="'+b[1]+'"]')){addBtn(b);fx.push(['r14p'+b[3],'ใส่ปุ่ม '+b[0]+' ในแผงสัมผัสคืนแล้ว'])}});
  if(!document.hidden&&Date.now()-D14.t0>30000&&Date.now()-D14.hb>30000){startTick();fx.push(['r14t','เริ่มตัวเดินเวลาวาสนาใหม่แล้ว'])}});
 const R14L99={EV,ACH,D14,norm,tick,openEnc,newEnc,chk:chk14,achScan,state:()=>S.r14,REWARD_IDS};
 /* ---------- คำแนะนำและประกาศ ---------- */
 try{TIPS.push('กด Shift K เมื่อไม่รู้ว่าจะทำอะไรต่อ ผู้ชี้ทางจะดูสถานะของเจ้าแล้วบอกสิ่งที่ควรทำ',
  'เดินในถิ่นป่าเขา จะพบวาสนาเป็นเหตุการณ์สุ่มให้เลือกทางเอง เลือกใจดีสะสมบุญทำให้โชคดีขึ้น กด Shift Y เปิดเหตุการณ์ที่ปิดไปก่อน',
  'กด Shift J เปิดสมุดจารึก 37 รายการ ปลดล็อกแล้วได้รางวัลทันที')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-07',c:[C_SYS,C_SKILL,C_MAP],h:'วาสนาระหว่างเดินทาง สมุดจารึก 37 รายการ และผู้ชี้ทาง',
  t:'เพิ่มเหตุการณ์วาสนาสุ่ม 13 แบบเมื่อเดินในถิ่นป่าเขา สมุดจารึกความสำเร็จ 37 รายการ และผู้ชี้ทางที่บอกว่าควรทำอะไรต่อ เพื่อให้มีอะไรทำตลอดและไม่เบื่อ',
  x:['วาสนาระหว่างเดินทาง เดินในถิ่นป่าเขาราวทุก 160 ถึง 300 ก้าว จะเจอเหตุการณ์ เช่น ผู้เฒ่าพเนจร ปากถ้ำ ศิลาจารึก พ่อค้าลึกลับ ปริศนานักพรต เมนูเปิดเองให้เลือกทางเอง ผลไม่ทำให้ตาย เลือกใจดีสะสมบุญทำให้โชคดี กด Shift Y เปิดเหตุการณ์ที่ปิดไปก่อน',
   'สมุดจารึก กด Shift J ดูความสำเร็จ 37 รายการ ปลดล็อกแล้วได้เหรียญทอง แต้มฝึกฝน หรือโอสถทันที ความสำเร็จที่เคยทำได้แล้วจะนับให้เมื่อเข้าเกมครั้งนี้',
   'ผู้ชี้ทาง กด Shift K ฟังคำแนะนำว่าควรทำอะไรต่อ เช่น เช็กอิน ทะลวงขั้น ติดวิชา ถิ่นล่าที่เหมาะกับขั้น กด Enter ที่บางรายการเพื่อไปทำเลย',
   'เพิ่มตัวตรวจเบื้องหลังและตัวซ่อมคู่กันให้ระบบใหม่ทั้งสาม และเพิ่มหัวข้อในคู่มือเกม']})}catch(e){bugLog('รอบที่ 14','ใส่ประกาศไม่สำเร็จ: '+e.message)}
 mobSig='';renderMob()
}
}catch(e){console.error('R14 ชุดที่ 1',e);bugLog('รอบที่ 14','เริ่มระบบไม่สำเร็จ: '+e)}

//#endregion [game 001500]

//#region [game 001590] รอบที่ 21 (10 พ.ย. 2569): เรือเหาะวางบนพื้น เดินเข้าไปข้างในได้ มีห้องตามระดับเรือ (…

/* ===== รอบที่ 21 (10 พ.ย. 2569): เรือเหาะวางบนพื้น เดินเข้าไปข้างในได้ มีห้องตามระดับเรือ (กฎหมวด 14) =====
   ค้นคว้า: ในนิยายฝึกตน เรือเหาะ (飞舟 灵舟) ขับด้วยหินวิญญาณที่ใส่ในแท่นค่ายกล (阵盘) มีค่ายกลป้องกันเป็นม่านแสงคลุมทั้งลำ ผู้ฝึกตนพักและบำเพ็ญเพียรในห้องเงียบ (静室)
     เรือของผู้มีฐานะมีห้องปรุงยา (丹房) ค่ายกลรวมปราณ (聚灵阵) บ่อน้ำวิญญาณ (灵泉) และแปลงสมุนไพรวิญญาณ (灵田) เหมือนถ้ำพำนักเคลื่อนที่
   ในเกม: ใช้เรือจากกระเป๋า "วางเรือลงบนพื้น" เรือเป็นสิ่งก่อสร้างตัน มีประตู เดินไปที่ประตูกด Enter เข้า ข้างในเป็นห้องเงียบ ได้ยินลมข้างนอกแผ่วๆ
     ห้องบังคับเรือ: ขับเรือออกบิน (ยืนบนดาดฟ้า) เดินทางไกลโดยนั่งอยู่ในเรือ เติมหินวิญญาณ ลงจอดแล้วเรือวางที่พื้นตรงนั้น วางไม่ได้เรือเก็บเข้ากระเป๋า
     ระดับต่ำ: ดาดฟ้า ห้องบังคับเรือ ห้องพักผ่อน / ระดับกลาง: + ห้องบำเพ็ญเพียร ค่ายกลป้องกัน / ระดับสูง: + ห้องปรุงยา ค่ายกลรวมปราณ / ระดับสูงสุด: + บ่อน้ำวิญญาณ แปลงสมุนไพรวิญญาณ ห้องหลอมศาสตรา
   ห้องภายในเป็นโซนคงที่ bd_sh1 ถึง bd_sh4 (เรือหนึ่งระดับต่อหนึ่งโซน) ข้อมูลเรือที่วางอยู่ S.shp = {id,x,y,z} คูลดาวน์ห้อง S.shc */
try{(()=>{
 const T={s18_1:1,s18_2:2,s18_3:3,s18_4:4},SZ=[null,[20,10,5,3],[28,12,7,3],[36,14,9,4],[44,16,11,5]];/* [กว้างข้างใน, สูงข้างใน, กว้างลำเรือ, ยาวลำเรือ] */
 const IN=t=>{const X0=7100+(t-1)*70,Y0=7000,s=SZ[t];return{X0,Y0,w:s[0],h:s[1],cx:X0+(s[0]>>1),ex:[X0+(s[0]>>1),Y0+s[1]]}};
 const RM={ctl:{n:'ห้องบังคับเรือ แท่นค่ายกลขับเคลื่อน',lm:'แท่นหยกสลักค่ายกล มีช่องใส่หินวิญญาณเรียงเป็นวง แสงปราณไหลเวียนตามลายสลัก'},
  rest:{n:'ห้องพักผ่อน',lm:'ห้องเล็กปูเสื่อไผ่ มีเตียงไม้หอมและโต๊ะน้ำชา เงียบสงบ'},
  med:{n:'ห้องบำเพ็ญเพียร (ห้องเงียบ)',lm:'ห้องเงียบผนังสลักค่ายกลกันเสียง มีเบาะนั่งสมาธิกลางห้อง นั่งสมาธิตรงนี้ได้แต้มฝึกฝนเพิ่ม'},
  ward:{n:'ค่ายกลป้องกันเรือ',lm:'แผ่นค่ายกลฝังอยู่ที่กระดูกงูเรือ เปิดแล้วม่านแสงคลุมทั้งร่าง'},
  alch:{n:'ห้องปรุงยา',lm:'เตาปรุงยาทองแดงสามขา ไฟใต้เตาเป็นไฟปราณ กลิ่นสมุนไพรหอมฟุ้ง'},
  gath:{n:'ค่ายกลรวมปราณ',lm:'ค่ายกลรวมปราณดึงปราณฟ้าดินมารวมกลางห้อง นั่งสมาธิตรงนี้ได้แต้มฝึกฝนมาก'},
  spring:{n:'บ่อน้ำวิญญาณ',lm:'บ่อหินเล็กมีน้ำวิญญาณใสเย็น ไอปราณลอยเหนือผิวน้ำ'},
  garden:{n:'แปลงสมุนไพรวิญญาณ',lm:'แปลงดินวิญญาณปลูกโสมและบัวปราณ เก็บสมุนไพรที่โตแล้วได้ทุกครึ่งชั่วโมง'},
  forge:{n:'ห้องหลอมศาสตรา',lm:'เตาหลอมไฟปราณและทั่งเหล็กดำ ใช้หลอมอาวุธจากวัตถุดิบอสูร'}};
 const ROOMS=[null,['ctl','rest'],['ctl','rest','med','ward'],['ctl','rest','med','ward','alch','gath'],['ctl','rest','med','ward','alch','gath','spring','garden','forge']];
 const MEDB={med:[0,0,.8,1.2,1.6],gath:[0,0,0,2,3]};window.__SHMEDB=MEDB;window.__SHRM=RM;/* โบนัสนั่งสมาธิ x แต้มพื้นฐานต่อวินาที ตามระดับเรือ */
 const shc=()=>{if(!S.shc||typeof S.shc!=='object'||Array.isArray(S.shc))S.shc={};return S.shc};
 const sd=(k,g,at)=>{try{return HOOK.snd18&&HOOK.snd18(k,g,at)}catch(e){return false}};
 const tOf=id=>T[id]||0,shipZ=t=>'bd_sh'+t;
 /* รอบที่ 23: เรือหลายชั้น แต่ละชั้นเป็นโซนของตัวเอง ชั้น 1 คือดาดฟ้า (ประตูทางออกอยู่กลางด้านใต้) ชั้นอื่นต่อกันด้วยบันได ห้องเป็นสถานที่ล็อกเป้าได้ในเมนู M */
 const DECK={1:[['ctl'],['rest']],2:[['ctl','ward'],['med'],['rest']],3:[['ctl','ward'],['med','gath'],['rest','alch']],4:[['ctl','ward'],['med','gath'],['rest','alch','forge'],['spring','garden']]};
 const DKN={2:['ดาดฟ้าเรือ (ชั้นบนสุด)','ท้องเรือ (ชั้นล่างสุด)'],3:['ดาดฟ้าเรือ (ชั้นบนสุด)','ชั้นกลางลำเรือ','ท้องเรือ (ชั้นล่างสุด)'],4:['ดาดฟ้าเรือ (ชั้นบนสุด)','ชั้นกลางลำเรือ','ชั้นล่าง','ท้องเรือ (ชั้นล่างสุด)']};
 const dkN=(t,k)=>DKN[DECK[t].length][k-1],dkZ=(t,k)=>k===1?shipZ(t):shipZ(t)+'d'+k,DR=(t,k)=>{const R=IN(t);return{X0:R.X0,Y0:R.Y0+(k-1)*30,w:R.w,h:R.h,cx:R.cx}};
 const deckOf=zid=>{const m=/^bd_sh([1-4])(?:d([2-4]))?$/.exec(String(zid||''));return m?{t:+m[1],k:m[2]?+m[2]:1}:null};
 const DPOS={},itN=o=>o.r?RM[o.r].n:o.up?'บันไดขึ้นชั้น '+o.up:o.dn?'บันไดลงชั้น '+o.dn:'ป้ายแผนผังเรือ';
 const deckTxt=(t,k)=>'ชั้นนี้มี จากตะวันตกไปตะวันออก '+DPOS[t+'_'+k].map(itN).join(' ถัดไป ')+(k===1?' และประตูทางออกอยู่กลางด้านใต้':'');
 const planTxt=t=>DECK[t].map((L,i)=>'ชั้น '+(i+1)+' '+dkN(t,i+1)+' มี '+L.map(r=>RM[r].n).join(' และ ')).join(' / ');
 for(let t=1;t<=4;t++){const D=DECK[t],n=D.length;
  for(let k=1;k<=n;k++){const R=DR(t,k),zid=dkZ(t,k);if(!Z.some(z=>z.id===zid))Z.push({id:zid,n:shortN('s18_'+t)+' ชั้น '+k+' '+dkN(t,k),r:[R.X0,R.Y0,R.X0+R.w,R.Y0+R.h],b:.3,safe:1,min:0,inn:1});
   const it=[];if(k>1)it.push({up:k-1});if(k===1)it.push({plan:1});D[k-1].forEach(r=>it.push({r}));if(k<n)it.push({dn:k+1});
   const y=k===1?R.Y0+3:R.Y0+(R.h>>1);it.forEach((o,i)=>{o.x=it.length===1?R.cx:R.X0+3+Math.round(i*(R.w-6)/(it.length-1));o.y=y});DPOS[t+'_'+k]=it}
  for(let k=1;k<=n;k++){const zid=dkZ(t,k);DPOS[t+'_'+k].forEach(o=>{
   if(o.r)W.push({z:zid,n:RM[o.r].n+' (กด Enter)',x:o.x,y:o.y,shr:o.r,rmd:RM[o.r].lm,sh:1});
   else if(o.plan)W.push({z:zid,n:'ป้ายแผนผังเรือ (กด Enter ฟังว่าห้องไหนอยู่ชั้นไหน)',x:o.x,y:o.y,shplan:t,sh:1});
   else{const to=o.up||o.dn,tg=DPOS[t+'_'+to].find(q=>o.up?q.dn===k:q.up===k);W.push({z:zid,n:(o.up?'บันไดขึ้นไปชั้น ':'บันไดลงไปชั้น ')+to+' '+dkN(t,to)+' (ถึงแล้วกด Enter)',x:o.x,y:o.y,shst:[t,to],go:{x:tg.x,y:tg.y+1},sh:1})}})}}
 /* ----- วางเรือในโลก ----- */
 let doorW=null,exitW=[],sol=null;
 /* รอบที่ 67: ลงจากเรือหรือเก็บเรือที่ไหนก็ได้ ต้องลงที่พื้นใกล้ตำแหน่งเรือเสมอ ห้ามส่งกลับหมู่บ้าน (เดิมเรือแล่นข้ามน้ำ อาคาร ขอบแผนที่ได้ ลงแล้วยืนในจุดที่ยืนไม่ได้ ตัวแก้ตำแหน่งจึงส่งกลับลานเกิด
    และเก็บเรือตอนอยู่ในห้องในเรือ ไม่ได้พาออกมาก่อน ตัวดูแลห้องเรือจึงส่งกลับลานเกิด) หาจุดยืนได้ที่ใกล้ที่สุดรอบตำแหน่งเรือ ไม่ใช่อาคาร ไม่ใช่น้ำ ไม่ใช่ในอาคารปิด */
 const okStand=(a,b,zid)=>{const q=zoneAt(a,b);if(!q||q.inn||/^(bd_|ps_)/.test(q.id))return false;if(zid&&q.id!==zid)return false;if(solidAt(a,b))return false;try{const ws=window.__AUDIO&&window.__AUDIO.waterSurf;if(ws&&ws(a,b))return false}catch(e){}return true};
 function safeNear(x,y,zid){x=Math.round(+x);y=Math.round(+y);if(!Number.isFinite(x)||!Number.isFinite(y))return null;for(let r=0;r<=80;r++){for(let a=-r;a<=r;a++){const B=r===0?[0]:[-r,r];for(const b of B){if(okStand(x+a,y+b,zid))return[x+a,y+b];if(r&&okStand(x+b,y+a,zid))return[x+b,y+a]}}}return zid?safeNear(x,y,''):null}
 const shpLast=()=>{const p=S.shp||S.shpL;return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null};
 window.__SHNEAR=safeNear;window.__SHSAFE=()=>{const p=shpLast();return p?safeNear(p.x,p.y+1,p.z):null};
 function clearShip(){for(let i=W.length-1;i>=0;i--)if(W[i].shd)W.splice(i,1);for(let i=SOLID.length-1;i>=0;i--)if(SOLID[i].shd)SOLID.splice(i,1);doorW=null;exitW=[];sol=null}
 const outside=(z)=>!z||z.inn||/^bd_/.test(z.id)||z.id==='ps_in';
 function fitAt(t,x,y){const z=zoneAt(x,y);if(outside(z))return 'ต้องวางเรือกลางแจ้ง ในอาคารวางไม่ได้';if(!Number.isInteger(x)||!Number.isInteger(y))return 'ตำแหน่งผิด';
  const s=SZ[t],x0=x-(s[2]>>1)-2,x1=x0+s[2]+3,y0=y-s[3]-2,y1=y+2;const ws=window.__AUDIO&&window.__AUDIO.waterSurf;
  for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const zz=zoneAt(a,b);if(!zz||zz.id!==z.id)return 'ใกล้ขอบแผนที่เกินไป';const so=solidAt(a,b);if(so&&!so.shd)return 'มีอาคาร'+so.n+'อยู่ใกล้ ต้องมีที่ว่างรอบตัว';if(heightAt(a,b)>0)return 'พื้นตรงนี้เป็นเนินเขา หาที่ราบวางเรือ';if(ws&&ws(a,b))return 'มีน้ำอยู่ ตรงนี้วางเรือไม่ได้'}
  const w=W.find(q=>q.z===z.id&&!q.shd&&(q.npc||q.go||q.eye)&&q.x>=x0-1&&q.x<=x1+1&&q.y>=y0-1&&q.y<=y1+1);if(w)return 'มีผู้คนหรือจุดสำคัญอยู่ใกล้ ('+String(w.n).slice(0,30)+')';return ''}
 function mkShip(){clearShip();const p=S.shp;if(!p||!I[p.id]||!tOf(p.id)||!S.inv.some(a=>a&&a.id===p.id)){if(p)S.shp=null;return false}
  const t=tOf(p.id),s=SZ[t],R=IN(t),nm=shortN(p.id);
  doorW={z:p.z,n:'ประตูขึ้น'+nm+'ของเจ้า (ถึงแล้วกด Enter เพื่อเข้า)',x:p.x,y:p.y,shd:1,shipIn:t};Object.defineProperty(doorW,'go',{enumerable:true,configurable:true,get(){return{x:R.ex[0],y:R.ex[1]-1}},set(v){}});W.push(doorW);
  sol=mkSolid(nm+'ของเจ้าที่จอดอยู่',doorW,s[2],s[3],'S',shipZ(t));sol.shd=1;SOLID.push(sol);
  const ew={z:shipZ(t),n:'ประตูทางออก ลงจากเรือ (ถึงแล้วกด Enter เพื่อออก)',x:R.ex[0],y:R.ex[1],shd:1,shipOut:1};Object.defineProperty(ew,'go',{enumerable:true,configurable:true,get(){const q=doorW?safeNear(doorW.x,doorW.y+1,doorW.z):window.__SHSAFE();return q?{x:q[0],y:q[1]}:{x:SP0[0],y:SP0[1]}},set(v){}});W.push(ew);exitW=[ew];return true}/* รอบที่ 67: ลงจากเรือที่ประตูทางออก ลงพื้นที่ยืนได้ใกล้ประตูเรือเสมอ */
 function clearFoot(){const p=S.shp;if(!p||!sol)return;MS.forEach(m=>{if(m.z===p.z&&m.x>=sol.x0-1&&m.x<=sol.x1+1&&m.y>=sol.y0-1&&m.y<=sol.y1+1){m.y=p.y+3;m.x=p.x;if(m.home)m.home=[m.x,m.y]}})}
 function deploy(id,x,y,quiet){const t=tOf(id),e=fitAt(t,x,y);if(e){if(!quiet)say('วางเรือตรงนี้ไม่ได้ '+e+' ลองที่โล่งกว้างๆ');return false}const z=zoneAt(x,y);S.shp={id,x,y,z:z.id};mkShip();clearFoot();try{save()}catch(x){}return true}
 function stow(quiet){if(!S.shp)return false;const z=zoneAt(S.x,S.y),t=tOf(S.shp.id),dk=z&&deckOf(z.id);if((dk&&dk.t===t)||(z&&/^bd_shr\d+$/.test(z.id)&&z.sht===t))out();/* รอบที่ 67: อยู่ในห้องในเรือก็พาลงมาก่อน */S.shp=null;clearShip();try{save()}catch(x){}if(!quiet){sd('creaktree',.6);say('เก็บเรือเหาะเข้ากระเป๋าแล้ว')}return true}
 function out(){const p=shpLast();posAllow(2500);if(CAST.on)castCancel('ลงจากเรือ');const q=p?safeNear(p.x,p.y+1,p.z):null;if(q){S.x=q[0];S.y=q[1]}else{S.x=SP0[0];S.y=SP0[1]}S.f=4;S.med=false;walk=false;target=null;PEND=null;posNote()}
 function land(id,forced){/* ลงจอดจากการบินบนดาดฟ้า: วางเรือที่พื้นตรงนั้น ถ้าวางไม่ได้ เรือเก็บเข้ากระเป๋า */
  let ok=deploy(id,S.x,S.y-1,true)||deploy(id,S.x,S.y+4,true)||deploy(id,S.x+6,S.y,true)||deploy(id,S.x-6,S.y,true);for(let r=2;!ok&&r<=16;r+=2)for(let a=-r;a<=r&&!ok;a+=2)for(const b of [-r,r]){if(ok)break;ok=deploy(id,S.x+a,S.y+b,true)||deploy(id,S.x+b,S.y+a,true)}/* รอบที่ 27: หาที่จอดรอบตัวกว้างขึ้น */
  if(ok){const t=tOf(id),cw=W.find(w=>w.shr==='ctl'&&w.z===shipZ(t));posAllow(2500);if(cw){S.x=cw.x;S.y=cw.y+1}else{const R=IN(t);S.x=R.ex[0];S.y=R.ex[1]-1}S.f=4;S.med=false;walk=false;target=null;posNote();try{window.__SHSND&&window.__SHSND.land()}catch(e){}say((forced?'':'นำเรือลงจอด ')+shortN(id)+' ลงจอดแล้ว เจ้ายังอยู่ในห้องบังคับเรือ');return true}
  say('ลงจากเรือแล้ว ไม่มีที่วางเรือ เก็บเข้ากระเป๋าให้แล้ว');return true}
 /* ----- เมนูเรือจากกระเป๋า ----- */
 function menuOf(id){const here=S.shp&&S.shp.id===id,o=here?[{t:'เก็บเรือเหาะที่จอดไว้กลับเข้ากระเป๋า',a:'stow'},{t:'ย้ายเรือมาวางตรงหน้า',a:'put'}]:[{t:'วางเรือเหาะลงบนพื้นตรงหน้า',a:'put'}];o.push({t:'เติมหินวิญญาณ',a:'fill'},{t:'ฟังแผนผังเรือ ห้องไหนอยู่ชั้นไหน',a:'plan'});
  menu(shortN(id)+(here?' จอดที่ '+(Z.find(z=>z.id===S.shp.z)||{n:''}).n:' ยังไม่ได้วาง')+' บินได้อีก '+bfTime(id),o,{ent:x=>{mode='play';mn=null;
   if(S.voy77&&(x.a==='stow'||x.a==='put'))return say('เรือกำลังเดินทางไกล ทำไม่ได้จนกว่าจะถึงที่หมาย');if(x.a==='fill')return bfFill(id);if(x.a==='stow')return stow();if(x.a==='plan'){sd('pageturn',.6);return say('แผนผัง'+shortN(id)+' มี '+DECK[tOf(id)].length+' ชั้น '+planTxt(tOf(id)))}
   if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด วางเรือไม่ได้');if(S.fl)return say('ลงถึงพื้นก่อนจึงวางเรือได้');if(altFix()>0)return say('ลงจากหน้าผาก่อนจึงวางเรือได้');
   const dx=DX[S.f],dy=DY[S.f],x0=S.x+dx*4,y0=S.y+dy*4;const prev=S.shp;if(prev)clearShip();
   let okp=deploy(id,x0,y0,true)||deploy(id,S.x,S.y-2,true);/* รอบที่ 22: เรือใหญ่ต้องการที่ว่างมากกว่า หาที่ว่างรอบตัวไกลสุด 12 ก้าวให้เอง */
   for(let r=2;!okp&&r<=12;r+=2)for(let a=-r;a<=r&&!okp;a+=2)for(const b of [-r,r]){if(okp)break;okp=deploy(id,S.x+a,S.y+b,true)||deploy(id,S.x+b,S.y+a,true)}
   if(!okp)deploy(id,x0,y0);
   if(okp){sd('creaktree',.8);sd('thud_b',.6,.4);mp18('shput');/* รอบ 186: เดิมคนรอบตัวได้ยินเสียงประตู */say('วาง'+shortN(id)+'แล้ว ประตูขึ้นเรือห่าง '+Math.round(Math.hypot(S.shp.x-S.x,S.shp.y-S.y))+' ก้าว'+hintS('shpdoor','กด M เลือกประตูขึ้นเรือ',''))}
   else if(prev){S.shp=prev;mkShip()}}})}
 /* ----- เดินทางไกลโดยนั่งอยู่ในเรือ ----- */
 let trv=0;window.__SHTRVSET=v=>{trv=v?1:0;window.__SHTRV=trv};/* รอบที่ 77: ระบบเดินทางข้ามทะเลตั้งสถานะเดินทางของเรือ */
 function travel(id){const d=I[id],t=tOf(id);if(trv){if(S.voy77&&window.__NL77)return window.__NL77.voyMenu();return say('เรือกำลังเดินทางอยู่')}const here=Z.find(z=>z.id===S.shp.z);if(window.__NL77&&window.__NL77.inLand(here))return window.__NL77.menu(id,here);
  const L=((window.__T11&&window.__T11.DEST)||[]).filter(e=>{const z=zoneAt(e.x,e.y);return z&&z.id===e.id&&(z.min||0)<=d.far&&(z.min||0)<=S.step&&(!here||z.id!==here.id)&&!outside(z)});
  /* รอบที่ 77: ปลายทางข้ามทะเลไปดินแดนใจกลาง */try{if(window.__NL77){L.unshift(...window.__NL77.extra([],id));window.__NL77.chart()}}catch(e){}
  if(!L.length)return say('ไม่มีปลายทางที่เรือลำนี้ไปได้');
  const tvS=e=>{const wk=Math.hypot(e.x-S.shp.x,e.y-S.shp.y)/10;return Math.max(8,Math.min(360,Math.round(wk*[1,4/6,3/6,2/6,1/6][t])))},tvT=v=>v>=60?Math.floor(v/60)+' นาที'+(v%60?' '+v%60+' วินาที':''):v+' วินาที';
  menu('เดินทางไกลด้วย'+shortN(id)+' ใช้หิน '+priceTxt(d.burn*d.tt*10)+' มี '+priceTxt(bfOf(id)),L.map(e=>({t:e.nl77?e.t:e.t+' ใช้เวลา '+tvT(tvS(e))+' (เดินเองราว '+tvT(Math.round(tvS(e)/[1,4/6,3/6,2/6,1/6][t]))+')',e})),{ent:x=>{mode='play';mn=null;if(x.e&&x.e.nl77)return window.__NL77.go(id,x.e);const e=x.e,need=d.burn*d.tt*10,TS=tvS(e);
   if(bfOf(id)<need)return say('หินวิญญาณในเรือไม่พอ ต้องใช้ '+priceTxt(need)+' เติมหินวิญญาณก่อน');bfSet(id,bfOf(id)-need);trv=1;window.__SHTRV=1;S.trv80={id,e:{x:e.x,y:e.y,t:e.t,id:e.id},t0:Date.now(),end:Date.now()+TS*1000,fx:S.shp.x,fy:S.shp.y};
   try{window.__SHSND&&window.__SHSND.start()}catch(e){}say('เรือออกแล่นไป '+e.t+' ใช้เวลา '+tvT(TS)+' เดินในเรือได้ระหว่างทาง');const t0=Date.now();window.__SHMOV={fx:S.shp.x,fy:S.shp.y,tx:e.x,ty:e.y,t0,end:t0+TS*1000,n:e.t};const pg=setInterval(()=>{try{const left=Math.round(TS-(Date.now()-t0)/1000);if(left>6)say('เรือเหาะกำลังมุ่งหน้าไป '+e.t+' อีก '+tvT(left)+' ถึง')}catch(x){}},Math.max(15000,TS*250));
   const cr=0;ENG.on=true;try{mp18('shiprev')}catch(x){}
   setTimeout(()=>{clearInterval(cr);clearInterval(pg);trv=0;window.__SHTRV=0;window.__SHMOV=null;delete S.trv80;let ok=false;const tries=[[6,0],[-6,0],[0,6],[0,-6],[10,5],[-10,5],[12,-8],[-12,-8],[16,0],[-16,0]];
    for(const q of tries){if(deploy(id,e.x+q[0],e.y+q[1],true)){ok=true;break}}
    try{window.__SHSND&&window.__SHSND.land()}catch(e){}
    const z=zoneAt(S.x,S.y);if(ok){if(z&&deckOf(z.id))say('เรือลงจอดที่ '+e.t+' แล้ว');else say('เรือเหาะของเจ้าจอดที่ '+e.t+' แล้ว')}
    else{const inShip=!!(z&&(deckOf(z.id)||/^bd_shr\d+$/.test(z.id)));S.shp=null;clearShip();if(inShip){const q=safeNear(e.x,e.y,e.id)||[e.x,e.y];posAllow(3000);S.x=q[0];S.y=q[1];posNote()}say('ถึง '+e.t+' แล้ว ไม่มีที่จอดเรือ เก็บเข้ากระเป๋าให้แล้ว')}
    try{save()}catch(x){}try{render()}catch(x){}},TS*1000)}})}
 window.__SHRES=(id,e,ms)=>{if(trv||!S.shp||S.shp.id!==id)return false;trv=1;window.__SHTRV=1;const cr=0,pg=0;ENG.on=true;try{window.__SHSND&&window.__SHSND.start()}catch(x){}setTimeout(()=>{clearInterval(cr);clearInterval(pg);trv=0;window.__SHTRV=0;window.__SHMOV=null;delete S.trv80;let ok=false;const tries=[[6,0],[-6,0],[0,6],[0,-6],[10,5],[-10,5],[12,-8],[-12,-8],[16,0],[-16,0]];
    for(const q of tries){if(deploy(id,e.x+q[0],e.y+q[1],true)){ok=true;break}}
    try{window.__SHSND&&window.__SHSND.land()}catch(e){}
    const z=zoneAt(S.x,S.y);if(ok){if(z&&deckOf(z.id))say('เรือลงจอดที่ '+e.t+' แล้ว');else say('เรือเหาะของเจ้าจอดที่ '+e.t+' แล้ว')}
    else{const inShip=!!(z&&(deckOf(z.id)||/^bd_shr\d+$/.test(z.id)));S.shp=null;clearShip();if(inShip){const q=safeNear(e.x,e.y,e.id)||[e.x,e.y];posAllow(3000);S.x=q[0];S.y=q[1];posNote()}say('ถึง '+e.t+' แล้ว ไม่มีที่จอดเรือ เก็บเข้ากระเป๋าให้แล้ว')}
    try{save()}catch(x){}try{render()}catch(x){}},ms);return true};/* รอบที่ 81: เดินทางไกลต่อหลังรีเฟรช */
 /* ----- ห้องในเรือ ----- */
 const cdOk=(k,sec)=>{const c=shc(),now=Date.now();if(now<(c[k]||0)){say('ยังใช้ไม่ได้อีก '+Math.ceil((c[k]-now)/60000)+' นาที');return false}c[k]=now+sec*1000;return true};
 const ENG=window.__SHENG={on:false,lv:2,rev:0};const THN=['','ขั้น 1 เดินเบา','ขั้น 2 ปานกลาง','ขั้น 3 เต็มกำลัง'];
 function thr(back){menu('ตั้งคันเร่ง ตอนนี้ '+THN[ENG.lv],[1,2,3].map(v=>({t:THN[v]+(v===1?' ช้า ประหยัดหินครึ่งหนึ่ง':v===2?' เร็วปานกลาง ใช้หินสามในสี่':' เร็วที่สุด ใช้หินเต็มอัตรา'),v})),{ent:x=>{mode='play';mn=null;ENG.lv=x.v;ENG.rev=Math.floor(Date.now()/1000);try{window.__SHSND.rev(x.v)}catch(e){}mp18('shiprev');say('ตั้งคันเร่ง'+THN[x.v]+' เสียงเครื่องเร่งตามระดับ')}})}
 function room(k){const p=S.shp,id=p&&p.id,t=tOf(id),d=I[id];if(!p||!d)return say('เรือลำนี้ไม่ได้จอดอยู่');
  if(k==='ctl')return menu('ห้องบังคับเรือ '+shortN(id)+' บินได้อีก '+bfTime(id),[{t:'นั่งที่หางเสือ ขับเรือ (กด D ได้ทุกห้องในเรือ)',a:'sit'},{t:ENG.on?'ดับเครื่องเรือ (ตอนนี้เครื่องติดอยู่)':'สตาร์ทเครื่องเรือ (นั่งที่หางเสือก็สตาร์ทให้เอง)',a:'eng'},{t:'เดินทางไกล (นั่งอยู่ในเรือ)',a:'go'},{t:'เติมหินวิญญาณ',a:'fill'},{t:'ฟังสถานะเรือ',a:'st'},{t:'ฟังแผนผังเรือ ห้องไหนอยู่ชั้นไหน',a:'plan'},{t:'ลงจากเรือแล้วเก็บเรือเข้ากระเป๋า',a:'stow'}].concat((window.__PWSKYMI&&window.__PWSKYMI())||[]),{ent:x=>{mode='play';mn=null;if(x.a==='pwsky')return window.__PWSKYGO&&window.__PWSKYGO(x);
    if(x.a==='sit')return window.__DRV?window.__DRV.sitShip():say('ระบบขับเรือยังไม่พร้อม');if(x.a==='thr')return thr();
    if(x.a==='eng'){if(ENG.on){ENG.on=false;try{window.__SHSND.off()}catch(e){}mp18('shiprev');return say('ดับเครื่องเรือแล้ว')}if(!(bfOf(id)>0))return say('ในแท่นค่ายกลไม่มีหินวิญญาณ สตาร์ทไม่ติด เติมหินวิญญาณก่อน');ENG.on=true;ENG.rev=Math.floor(Date.now()/1000);try{window.__SHSND.ign()}catch(e){}mp18('shiprev');return say('สตาร์ทเครื่องเรือแล้ว กด D ขับ')}
    if(x.a==='rev'){if(!ENG.on)return say('ยังไม่ได้สตาร์ทเครื่องเรือ สตาร์ทก่อน');ENG.rev=Math.floor(Date.now()/1000);try{window.__SHSND.rev(3)}catch(e){}mp18('shiprev');return say('เร่งเครื่องอยู่กับที่ เครื่องคำรามดังไปทั่ว คนรอบเรือได้ยิน')}
    if(x.a==='fill')return bfFill(id);if(x.a==='stow'){if(S.voy77)return say('เรือกำลังเดินทางไกล เก็บเรือไม่ได้จนกว่าจะถึงที่หมาย');ENG.on=false;return stow()}if(x.a==='plan'){sd('pageturn',.6);return say('แผนผัง'+shortN(id)+' '+planTxt(t))}if(x.a==='go'){ENG.on=true;return travel(id)}
    if(x.a==='st')return say(d.n+' ความเร็ว '+Math.round(d.spd*100)+'% ของการเดิน ใช้หิน '+d.burn+' หินต่ำต่อวินาที ไปได้ถึงแผนที่ขั้น'+realmName(d.far)+' หินเหลือ '+priceTxt(bfOf(id)));
    if(!ENG.on)return say('ยังไม่ได้สตาร์ทเครื่องเรือ');if(!(bfOf(id)>0))return say('ในแท่นค่ายกลไม่มีหินวิญญาณ เติมหินวิญญาณก่อน');if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะฟาด ขับเรือไม่ได้');
    const z0=Z.find(z=>z.id===p.z);out();S.shp=null;clearShip();S.boat=id;S.fl=true;S.alt=0;S.med=false;walk=false;LEV18=0;flyFx(true);try{window.__SHSND&&window.__SHSND.start()}catch(e){}
    say('ขับ'+shortN(id)+'ขึ้นฟ้าแล้ว'+hintS('shipfly','ลูกศรบังคับทิศ กด X ลงจอด',''));try{save()}catch(e){}}});
  if(k==='rest'){if(S.hp>=mhp()&&S.qi>=mqi())return say('ห้องพักผ่อนเงียบสงบ เลือดและลมปราณเต็มอยู่แล้ว');if(!cdOk('rest',300))return;S.hp=mhp();S.qi=mqi();delete S.poison;S.fear=0;sd('cloth',.5);sd('wake',.5,1.2);mp18('rev');return say('นอนพักแล้ว เลือดและลมปราณเต็ม ใช้ได้อีกใน 5 นาที')}
  if(k==='med'||k==='gath')return say(RM[k].n+' กด Z นั่งสมาธิ ได้แต้มเพิ่ม '+Math.round(MEDB[k][t]*100)+'%');
  if(k==='ward'){if(!cdOk('ward',300))return;buff=Math.max(buff,Date.now()+90000);sd('ward',.8);sd('buff',.5,.3);mp18('kbuff');return say('เปิดค่ายกลแล้ว ลดความเสียหาย 50% นาน 90 วินาที ใช้ได้อีกใน 5 นาที')}
  if(k==='alch'){sd('boil',.5);sd('crackle',.35,.2);return craftMenu('herb',{n:'ห้องปรุงยาในเรือเหาะ'})}
  if(k==='forge'){sd('anvil',.5);return menu('ห้องหลอมศาสตราในเรือเหาะ',[{t:'หลอมยกระดับอุปกรณ์ที่สวมอยู่',a:'up'},{t:'สร้างศาสตราจากวัตถุดิบ',a:'cr'},{t:'ย้ายระดับหลอมจากชิ้นเก่าไปชิ้นใหม่ ใช้หินเคลื่อนย้ายความเข้ม 1 ก้อน',a:'xf'}],{ent:x=>{if(x.a==='xf'&&window.__XFER)return window.__XFER.xfer();if(x.a==='up'&&window.__ENH)return window.__ENH.menu({n:'ห้องหลอมศาสตราในเรือเหาะ'});return craftMenu(RECIPES.shipforge?'shipforge':'forge',{n:'ห้องหลอมศาสตราในเรือเหาะ'})}})}
  if(k==='spring'){if(!cdOk('spring',600))return;S.hp=mhp();S.qi=mqi();delete S.poison;if(!S.food||typeof S.food!=='object')S.food={};const until=Date.now()+600000;['rg','rq'].forEach(q=>{const e=S.food[q];S.food[q]={v:Math.max(e&&e.t>Date.now()?e.v:0,2),t:Math.max(e&&e.t>Date.now()?e.t:0,until)}});
   sd('spring',.7);sd('splash',.5,.3);sd('cast_heal',.6,.6);mp18('heal');return say('แช่บ่อน้ำวิญญาณแล้ว เลือดและลมปราณเต็ม ฟื้นต่ออีก 10 นาที')}
  if(k==='garden'){if(!cdOk('garden',1800))return;const L=(NP.g&&NP.g.length?NP.g:NP.m)||[];const got=[];itx('grdn',()=>{for(let i=0;i<2+Math.floor(Math.random()*3);i++){const h=L[Math.floor(Math.random()*L.length)];if(h&&I[h]){add(h,1);got.push(shortN(h))}}});sd('rustle',.6);sd('pickup',.5,.4);mp18('pick');try{save()}catch(e){}
   return say('ได้สมุนไพร '+(got.join(' ')||'ไม่มี')+' เก็บได้อีกในครึ่งชั่วโมง')}}
 /* ----- ปุ่ม Enter และ F ----- */
 window.__SHNEAR=()=>nearRoom();const nearRoom=()=>{const z=zoneAt(S.x,S.y);if(!z||!/^bd_sh/.test(z.id))return null;return W.find(w=>w.shr&&w.z===z.id&&dist(S,w)<=2)||null};
 const _en21=A.enter;A.enter=function(){try{if(!PEND&&mode==='play'){const z=zoneAt(S.x,S.y);
   const dw=z&&W.find(w=>w.shd&&w.z===z.id&&dist(S,w)<=1.5);
   if(dw){if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะมา ขึ้นลงเรือไม่ได้');if(trv)return say('เรือกำลังบินอยู่กลางฟ้า ยังลงไม่ได้');
    if(dw.shipIn){const R=IN(dw.shipIn);posAllow(2500);if(CAST.on)castCancel('ขึ้นเรือ');S.x=R.ex[0];S.y=R.ex[1]-1;S.f=0;S.med=false;walk=false;target=null;posNote();if(!drP(shipZ(dw.shipIn))){if(!sd('shipdoor',.75))sd('door',.6);sd('hullcreak',.4,.35);mp18('door')}/* รอบ 186 */
     return say('ขึ้นมาบนดาดฟ้า'+shortN(S.shp.id)+' มี '+DECK[dw.shipIn].length+' ชั้น'+hintS('shpin','กด M เลือกห้องหรือบันได',''))}
    if(dw.shipOut){const z9=z.id;out();if(!drP(z9)){if(!sd('shipdoorc',.75))sd('door',.6);mp18('door')}return say('ลงจากเรือแล้ว ยืนอยู่หน้าประตูเรือ')}}
   const r=nearRoom();if(r)return room(r.shr)}}catch(e){bugLog('เรือเหาะ',e.message)}return _en21.apply(this,arguments)};
 const _talk21=A.talk;A.talk=function(){const r=nearRoom();if(r)return room(r.shr);return _talk21.apply(this,arguments)};
 /* ----- นั่งสมาธิในห้องเงียบและค่ายกลรวมปราณ ----- */
 const medRoomS=()=>{const z=zoneAt(S.x,S.y);if(!z)return null;if(/^bd_shr/.test(z.id))return W.find(w=>w.shr&&w.z===z.id&&!w.shrback)||null;return nearRoom()};/* รอบที่ 76: นั่งตรงไหนในห้องก็ได้โบนัส */
 window.__MEDRB_S=()=>{try{if(!S.shp)return 0;const r=medRoomS(),t=tOf(S.shp.id);return r&&MEDB[r.shr]?(MEDB[r.shr][t]||0):0}catch(e){return 0}};
 const medShip183=()=>{if(!S.shp)return 0;const r=medRoomS(),t=tOf(S.shp.id);if(!r||!MEDB[r.shr])return 0;const b=+MEDB[r.shr][t]||0;return b>0?b:0};medReg183('ship',()=>{const r=medRoomS();return (r&&r.shr==='gath'?'ค่ายกลรวมปราณ':'ห้องเงียบ')+'บนเรือเหาะ'},medShip183);
 setInterval(()=>{try{if(!S.med||!S.shp)return;const b=medShip183();if(b>0)medAdd183(medBase()*b*spd,'ship')}catch(e){}},1000);
 /* ----- ดูแลสถานะ: เรือหายจากกระเป๋า ผู้เล่นค้างในเรือที่ไม่ได้จอด เสียงเรือที่จอดอยู่ ----- */
 let ambT=0;
 setInterval(()=>{try{const z=zoneAt(S.x,S.y),now=Date.now();
  if(S.shp&&(!I[S.shp.id]||!S.inv.some(a=>a&&a.id===S.shp.id))){const inS=z&&/^bd_sh/.test(z.id);S.shp=null;clearShip();if(inS)out();say('เรือเหาะไม่อยู่ในกระเป๋าแล้ว เรือที่จอดไว้หายไป')}
  if(z&&deckOf(z.id)&&!trv&&!(S.gst&&S.gst.t===deckOf(z.id).t)){const t=deckOf(z.id).t;if(!S.shp||tOf(S.shp.id)!==t){const q=window.__SHSAFE();posAllow(2500);if(q){S.x=q[0];S.y=q[1]}else{S.x=SP0[0];S.y=SP0[1]}posNote();say(q?'เรือไม่ได้จอดอยู่แล้ว พาลงมาที่ '+((zoneAt(S.x,S.y)||{}).n||'พื้น'):'เรือไม่ได้จอดอยู่ พาออกมาที่ลานเกิดหมู่บ้าน')}}
  if(S.shp&&Number.isFinite(S.shp.x))S.shpL={x:S.shp.x,y:S.shp.y,z:S.shp.z};/* รอบที่ 67: จำตำแหน่งเรือล่าสุด */
  if(S.shp&&!doorW)mkShip();
  if(now>ambT){ambT=now+4500+Math.random()*4000;if(S.shp&&doorW&&z&&z.id===S.shp.z&&!S.fl&&HOOK.sndAt){HOOK.sndAt(Math.random()<.65?'hullcreak':'creaktree',doorW.x,doorW.y-2,26,.5)}/* เรือที่จอดอยู่ลั่นเอี๊ยดเบาๆ ได้ยินเมื่อเดินอยู่ใกล้ */
   else if(z&&/^bd_sh/.test(z.id)&&!trv&&Math.random()<.5)sd(Math.random()<.6?'hullcreak':'creaktree',.15)}/* ข้างในเงียบ มีไม้ลั่นแผ่วๆ */
 }catch(e){bugLog('เรือเหาะ',e.message)}},1000);
 window.__SHIP={menu:menuOf,land,stow,deploy,clear:clearShip,mk:mkShip,fit:fitAt,room,IN,ROOMS,DECK,DPOS,deckOf,dkZ,dkN,deckTxt,planTxt,SZ,tOf,door:()=>doorW,pub:()=>{const p=S.shp;if(!p||!I[p.id]||!tOf(p.id)||!doorW||trv)return null;/* กำลังเดินทางไกล: เรือไม่อยู่ที่จุดจอดแล้ว คนอื่นเห็นว่าออกไป */return[tOf(p.id),p.x,p.y,String(p.z).slice(0,20),ENG.on?ENG.lv:0,ENG.rev|0]},thr};
 setTimeout(()=>{try{mkShip()}catch(e){}},500);mkShip();
 CHK.push(()=>{const o=[];for(let t=1;t<=4;t++){const z=Z.find(a=>a.id===shipZ(t));if(!z)o.push('เรือเหาะ: ไม่พบห้องภายในระดับ '+t);ROOMS[t].forEach(k=>{if(!W.some(w=>w.shr===k&&deckOf(w.z)&&deckOf(w.z).t===t))o.push('เรือเหาะ: ห้อง '+k+' ระดับ '+t+' หาย')})}
  if(S.shp&&(!I[S.shp.id]||!doorW))o.push('เรือเหาะ: เรือที่จอดข้อมูลผิด');if(W.filter(w=>w.shd&&w.shipIn).length>1)o.push('เรือเหาะ: ประตูเรือซ้ำ');return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-10',c:[C_SYS],h:'เรือเหาะวางบนพื้นแล้วเดินเข้าไปข้างในได้ มีห้องตามระดับเรือ',t:'ใช้เรือจากกระเป๋าเพื่อวางเรือลงบนพื้น เดินไปที่ประตูกด Enter เข้าเรือ ข้างในมีห้องต่างๆ ยิ่งเรือระดับสูงยิ่งมีห้องดี',x:[
  'ใช้เรือเหาะจากกระเป๋า เลือกวางเรือลงบนพื้น เรือจอดอยู่ข้างหน้า เดินไปที่ประตูขึ้นเรือแล้วกด Enter',
  'ข้างในเรือเงียบ ได้ยินลมข้างนอกแผ่วๆ กด M เลือกห้องแล้วเดินไป ถึงห้องแล้วกด Enter',
  'ทุกเรือ: ห้องบังคับเรือ (ขับออกบิน เดินทางไกลโดยนั่งในเรือ เติมหินวิญญาณ) และห้องพักผ่อน (เลือดและลมปราณเต็ม ทุก 5 นาที)',
  'เรือระดับกลาง: + ห้องบำเพ็ญเพียร (นั่งสมาธิได้แต้มเพิ่ม) และค่ายกลป้องกัน (ลดความเสียหาย 50% นาน 90 วินาที)',
  'เรือระดับสูง: + ห้องปรุงยา และค่ายกลรวมปราณ (นั่งสมาธิได้แต้มมาก)',
  'เรือระดับสูงสุด: + บ่อน้ำวิญญาณ แปลงสมุนไพรวิญญาณ (เก็บสมุนไพรทุกครึ่งชั่วโมง) และห้องหลอมศาสตรา',
  'คนที่ยืนอยู่ใกล้จะได้ยินเสียงการกระทำของเจ้าเป็นเสียงชุดใหม่เหมือนที่เจ้าได้ยินแล้ว เช่น เปิดกระเป๋า']})}catch(e){}
})()}catch(e){console.error('R21 เรือเหาะ',e);try{bugLog('รอบที่ 21','ระบบเรือเหาะไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001590]

//#region [game 001630] รอบที่ 27: บอกที่อยู่และการชนขอบตามสถานที่จริง | whereTxt edgeTxt locXY locTxt
/* ===== รอบที่ 27: บอกที่อยู่และการชนขอบตามสถานที่จริง ===== */
function whereTxt(){try{const z=zoneAt(S.x,S.y);if(S.boat&&S.fl&&I[S.boat])return 'อยู่บนดาดฟ้า'+shortN(S.boat)+' กำลังบินอยู่';if(!z)return '';if(/^bd_sh/.test(z.id))return 'อยู่บน'+z.n;if(z.id==='ps_in'||z.inn||/^bd_/.test(z.id))return 'อยู่ใน'+z.n;if(z.mw&&window.__MW){const t=window.__MW.where(S.x,S.y);if(t)return t}/* รอบ 206: ที่อยู่ในโลกปัจจุบัน ซอย ทางเท้า หน้าบ้านเลขที่ */return 'อยู่ที่ '+z.n}catch(e){return ''}}
function edgeTxt(f){try{const z=zoneAt(S.x,S.y),d=DN[f]||'';if(!z)return 'ไปต่อไม่ได้';if(/^bd_sh/.test(z.id))return 'ชนกราบเรือเหาะด้าน'+d+' ไปต่อไม่ได้';if(z.id==='ps_in')return 'ชนกำแพงสำนักด้าน'+d+' ไปต่อไม่ได้';{const pe=window.__PWEDGE&&window.__PWEDGE(z.id,d);if(pe)return pe}if(z.inn||/^bd_/.test(z.id))return 'ชนผนังห้องด้าน'+d+' ไปต่อไม่ได้';return 'สุดขอบ'+z.n+'ด้าน'+d+' ไปต่อไม่ได้'}catch(e){return 'ไปต่อไม่ได้'}}
/* ===== รอบที่ 24: พิกัดที่ผู้เล่นได้ยินเป็นพิกัดของแผนที่ที่ยืนอยู่ มุมตะวันตกเฉียงเหนือของแผนที่คือ x 1 y 1 (เข้าแผนที่ใหม่ก็เริ่มนับใหม่) ===== */
function locXY(x,y){try{const z=zoneAt(x,y);if(!z)return[x,y];return[Math.round(x-z.r[0]+1),Math.round(y-z.r[1]+1)]}catch(e){return[x,y]}}
function locTxt(x,y,short){const p=locXY(x,y);return short?p[0]+','+p[1]:'x '+p[0]+' y '+p[1]}

//#endregion [game 001630]

//#region [game 001640] รอบที่ 23 (10 พ.ย. 2569): เรือหลายชั้น บอกชื่อห้องเมื่อเดินถึง บันได ป้ายแผนผัง เก็บ…
/* ===== รอบที่ 23 (10 พ.ย. 2569): เรือหลายชั้น บอกชื่อห้องเมื่อเดินถึง บันได ป้ายแผนผัง เก็บเรือที่ประตู ผู้เล่นอื่นเห็นเรือที่จอดอยู่ ชนแล้วบอกว่าเป็นเรือของใคร (กฎหมวด 14) ===== */
try{(()=>{const SH=window.__SHIP;if(!SH||!SH.DECK)throw new Error('ไม่พบระบบเรือเหาะ');
 const sd=(k,g,at)=>{try{return HOOK.snd18&&HOOK.snd18(k,g,at)}catch(e){return false}};
 /* ----- เดินถึงห้อง บันได หรือป้าย บอกชื่อทันที ----- */
 let lastR=null,quietT=0;
 setInterval(()=>{try{const z=zoneAt(S.x,S.y),dk=z&&SH.deckOf(z.id);if(!dk||mode!=='play'){lastR=null;return}
  const w=W.find(q=>q.sh&&q.z===z.id&&(q.shr||q.shst||q.shplan)&&dist(S,q)<=1.5);if(!w){lastR=null;return}if(w===lastR||Date.now()<quietT)return;lastR=w;sd('tap',.3);
  if(w.shr)say('ถึง'+w.n.replace(/ \(กด.*$/,'')+' '+w.rmd+' กด Enter เพื่อใช้ห้องนี้');else if(w.shst)say('ถึง'+w.n.replace(/ \(ถึง.*$/,'')+' กด Enter เพื่อเดินบันได');else say('ถึงป้ายแผนผังเรือ กด Enter เพื่อฟังว่าห้องไหนอยู่ชั้นไหน')}catch(e){}},120);
 /* ----- บันได ป้ายแผนผัง และประตูเรือของผู้อื่น (Enter) ----- */
 const _en23=A.enter;A.enter=function(){try{if(!PEND&&mode==='play'){const z=zoneAt(S.x,S.y),dk=z&&SH.deckOf(z.id);
  if(dk){const st=W.find(q=>q.shst&&q.z===z.id&&dist(S,q)<=1.5);
   if(st){if(TB.on)return say('ทัณฑ์สายฟ้ากำลังจะมา เดินบันไดไม่ได้');const to=st.shst[1];posAllow(2000);if(CAST.on)castCancel('เดินบันได');S.x=st.go.x;S.y=st.go.y;S.f=4;S.med=false;walk=false;target=null;posNote();
    sd('st_stairs',.6);setTimeout(()=>sd('st_stairs',.55),280);setTimeout(()=>sd('hullcreak',.3),560);mp18('shstair');/* รอบ 186: คนรอบตัวได้ยินเสียงเดินบันไดเรือชุดเดียวกัน */lastR=W.find(q=>q.shst&&q.z===SH.dkZ(dk.t,to)&&q.shst[1]===dk.k)||null;quietT=Date.now()+1500;
    return say((to>dk.k?'ลงมาที่':'ขึ้นมาที่')+'ชั้น '+to+' '+SH.dkN(dk.t,to)+' '+SH.deckTxt(dk.t,to))}
   const pl=W.find(q=>q.shplan&&q.z===z.id&&dist(S,q)<=1.5);if(pl){sd('pageturn',.6);return say('แผนผัง'+shortN('s18_'+dk.t)+' มี '+SH.DECK[dk.t].length+' ชั้น '+SH.planTxt(dk.t)+' ชั้นที่เจ้ายืนอยู่คือชั้น '+dk.k+' '+SH.deckTxt(dk.t,dk.k))}}
  else if(z){const f=W.find(q=>q.shf&&q.z===z.id&&dist(S,q)<=1.5);if(f)return knock(f)}}}catch(e){bugLog('เรือเหาะ',e.message)}return _en23.apply(this,arguments)};
 function knock(f){sd('tap',.6);setTimeout(()=>sd('tap',.55),220);setTimeout(()=>sd('hullcreak',.35),500);say('นี่คือ'+f.fn+' ประตูปิดอยู่ ขึ้นได้เฉพาะเจ้าของเรือ')}
 /* ----- F ที่ประตูเรือของตัวเอง: ขึ้นเรือ เก็บเรือ ฟังแผนผัง ----- */
 const _talk23=A.talk;A.talk=function(){try{if(mode==='play'){const z=zoneAt(S.x,S.y),dw=SH.door();
  if(dw&&z&&z.id===dw.z&&dist(S,dw)<=1.5&&!npcNear()){const id=S.shp.id,t=SH.tOf(id);return menu(shortN(id)+'ของเจ้า',[{t:'ขึ้นเรือ',a:'in'},{t:'เก็บเรือเข้ากระเป๋า',a:'stow'},{t:'ฟังแผนผังเรือ',a:'plan'}],{ent:x=>{mode='play';mn=null;if(x.a==='in')return A.enter();if(x.a==='stow')return SH.stow();sd('pageturn',.6);say('แผนผัง'+shortN(id)+' มี '+SH.DECK[t].length+' ชั้น '+SH.planTxt(t))}})}
  const f=z&&W.find(q=>q.shf&&q.z===z.id&&dist(S,q)<=1.5);if(f)return knock(f)}}catch(e){bugLog('เรือเหาะ',e.message)}return _talk23.apply(this,arguments)};
 /* ----- เรือเหาะของผู้เล่นอื่นที่จอดอยู่ (อ่านจากข้อมูลตำแหน่งผู้เล่นที่มีอยู่แล้ว ไม่ต้องเพิ่มกฎฐานข้อมูล) ----- */
 const FS={L:[],sig:'',mine:'',seen:{}};
 const ovr=(a,b,m)=>a.x0-m<=b.x1&&b.x0-m<=a.x1&&a.y0-m<=b.y1&&b.y0-m<=a.y1;
 function clearF(){for(let i=W.length-1;i>=0;i--)if(W[i].shf)W.splice(i,1);for(let i=SOLID.length-1;i>=0;i--)if(SOLID[i].shf)SOLID.splice(i,1)}
 function mkF(){clearF();let c=0;const seen={};FS.L.forEach(o=>{if(c>=40)return;const sb=o.sb,t=sb[0],x=sb[1],y=sb[2],zid=sb[3];
   if(!(t>=1&&t<=4)||!Number.isInteger(t)||!Number.isInteger(x)||!Number.isInteger(y)||typeof zid!=='string')return;const z=Z.find(q=>q.id===zid);if(!z||z.inn||/^(bd_|ps_|pso_)/.test(zid))return;
   const zz=zoneAt(x,y);if(!zz||zz.id!==zid)return;const s=SH.SZ[t],nm=shortN('s18_'+t)+' ของ '+o.n;
   const dw={z:zid,n:'ประตู'+nm+' (เรือของผู้อื่น ขึ้นได้เฉพาะเจ้าของ)',x,y,shf:o.uid,fn:nm},sl=mkSolid(nm,dw,s[2],s[3],'S','shf_'+o.uid.slice(0,8));sl.shf=o.uid;
   if(![[sl.x0,sl.y0],[sl.x1,sl.y0],[sl.x0,sl.y1],[sl.x1,sl.y1],[x,y+1]].every(q=>{const a=zoneAt(q[0],q[1]);return a&&a.id===zid}))return;
   if(SOLID.some(b=>ovr(sl,b,1)))return;if(W.some(w=>w.z===zid&&!w.shf&&w.x>=sl.x0-1&&w.x<=sl.x1+1&&w.y>=sl.y0-1&&w.y<=sl.y1+1))return;
   dw.eng=sb[4]>0?Math.min(3,sb[4]|0):0;W.push(dw);SOLID.push(sl);c++;seen[o.uid]=1;FS.pos=FS.pos||{};FS.rev=FS.rev||{};FS.pos[o.uid]={x,y,z:zid,nm};{const rv=sb[5]|0,pr=FS.rev[o.uid];FS.rev[o.uid]=rv;if(pr!==undefined&&rv!==pr){window.__FREV=[o.uid,Date.now()];const zq=zoneAt(S.x,S.y);if(!window.__ENG2&&zq&&zq.id===zid&&HOOK.sndAt){HOOK.sndAt('firechg',x,y-2,45,.5);HOOK.sndAt('bellows',x,y-2,45,.7);setTimeout(()=>{try{HOOK.sndAt('bellows',x,y-2,45,.75);HOOK.sndAt('whoosh',x,y-2,45,.5)}catch(e){}},350);setTimeout(()=>{try{HOOK.sndAt('bellows',x,y-2,45,.6)}catch(e){}},750)}}}
   MS.forEach(m=>{if(m.z===zid&&m.x>=sl.x0-1&&m.x<=sl.x1+1&&m.y>=sl.y0-1&&m.y<=sl.y1+1){m.y=y+3;m.x=x;if(m.home)m.home=[m.x,m.y]}});
   const zp=zoneAt(S.x,S.y);if(zp&&zp.id===zid&&S.x>=sl.x0&&S.x<=sl.x1&&S.y>=sl.y0&&S.y<=sl.y1){try{posAllow(2000)}catch(e){}S.x=x;S.y=y+1;try{posNote()}catch(e){}}
   if(!FS.seen[o.uid]&&zp&&zp.id===zid&&Math.hypot(x-S.x,y-S.y)<=40){try{HOOK.sndAt&&HOOK.sndAt('thud_b',x,y-2,40,.5)}catch(e){}say(nm+' ลงจอดอยู่ใกล้ๆ ทาง'+solidDoorHint(sl))}});
  try{Object.keys(FS.seen).forEach(u=>{if(seen[u])return;const p=FS.pos&&FS.pos[u];if(!p||FS.L.some(o=>o.uid===u))return;const zq=zoneAt(S.x,S.y);if(zq&&zq.id===p.z&&Math.hypot(p.x-S.x,p.y-S.y)<=45){if(HOOK.sndAt&&!window.__ENG2){HOOK.sndAt('bellows',p.x,p.y-2,45,.6);HOOK.sndAt('whoosh',p.x,p.y-2,45,.7)}say(p.nm+' ออกไปจากตรงนี้แล้ว')}delete FS.pos[u];if(FS.rev)delete FS.rev[u]})}catch(e){}
  FS.seen=seen}
 const myS=()=>{const p=S.shp;return p?[p.id,p.x,p.y,p.z].join(','):''};
 setInterval(()=>{try{if(myS()!==FS.mine){FS.mine=myS();mkF()}}catch(e){}},2000);
 let busy=0;const scan=async()=>{if(busy)return;try{const V=HOOK.vc&&HOOK.vc();if(!V||!V.MP)return;const M=V.MP;if(!M.ready||M.failed||window.__MP_OFF||window.__DUP||!M.auth||!M.auth.currentUser||!M.rt)return;busy=1;
  const me=M.auth.currentUser.uid,snap=await (typeof HOOK.presAll258==='function'?HOOK.presAll258(M,25000):M.rt.get(M.rt.ref(M.rdb,'presence'))),n0=V.srvNow(),m={};
  snap.forEach(cs=>{cs.forEach(us=>{const v=us.val(),q=v&&v.sb,sb=Array.isArray(q)?q.slice(0,8):(q&&typeof q==='object'?[q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]]:null);/* รอบที่ 46: เก็บช่องสิทธิ์แขกและทิศหัวเรือด้วย */if(!v||us.key===me||!sb||typeof v.t!=='number'||v.t<n0-75000)return;const p=m[us.key];
   if(!p||p.t<v.t)m[us.key]={c:String(cs.key),uid:String(us.key),n:String(v.n||'ผู้ฝึกตน').replace(/[^฀-๿a-zA-Z0-9 ]/g,'').trim().slice(0,20)||'ผู้ฝึกตน',sb,hl:(()=>{const h=v.hl,a=Array.isArray(h)?h.slice(0,6):(h&&typeof h==='object'?[h[0],h[1],h[2],h[3],h[4],h[5]]:null);return a&&typeof a[0]==='string'&&a[0].charAt(0)==='#'?a:null})()/* รอบ 198: ข้อมูลเรือของเจ้าของ (สิทธิ์แขก ทิศหัวเรือ สถานะ) */,t:v.t}})});
  FS.L=Object.values(m);const sig=JSON.stringify(FS.L.map(o=>[o.uid,o.n,[o.sb[0],o.sb[1],o.sb[2],o.sb[3],o.sb[4]>0?1:0,o.sb[5]],o.c]));if(sig!==FS.sig){FS.sig=sig;mkF()}}catch(e){}finally{busy=0}};
 /* รอบ 258: เดิมดึงตำแหน่งทั้งเกมทุก 4 วินาที ตอนนี้ใช้ก้อนเดียวกับระบบผู้ติดตาม (HOOK.presAll258 รับของที่ดึงไว้ไม่เกิน 25 วินาที) ดูทุก 20 วินาที
    ย้ายแผนที่แล้วดูใน 1.5 วินาที อยู่โลกปัจจุบันทุก 60 วินาที ไม่ลดตอนจอดับเพราะผู้เล่นตาบอดเล่นทั้งที่จอดับ เสียงเรือขึ้นลงของคนที่อยู่ใกล้ยังมาทันทีทางข้อมูลตำแหน่งรอบตัวเหมือนเดิม (ทะเบียนบั๊ก B258-01) */
 let nx258s=0,zk258s='';setInterval(()=>{try{const now=Date.now(),z=zoneAt(S.x,S.y),zk=z?z.id:'';if(zk!==zk258s){zk258s=zk;nx258s=Math.min(nx258s,now+1500)}if(now<nx258s)return;const V=HOOK.vc&&HOOK.vc(),M=V&&V.MP;if(!M||!M.ready||M.failed)return;nx258s=now+(z&&z.mw?60000:20000);scan()}catch(e){}},1000);
 /* ----- เสียงเรือของผู้อื่นที่จอดอยู่ใกล้ ลั่นเอี๊ยดเบาๆ ----- */
 let ambF=0;setInterval(()=>{try{if(window.__ENG2)return;const now=Date.now();if(now<ambF||!HOOK.sndAt)return;ambF=now+5000+Math.random()*5000;const z=zoneAt(S.x,S.y);if(!z)return;
  const f=W.filter(q=>q.shf&&q.z===z.id).sort((a,b)=>dist(S,a)-dist(S,b))[0];if(f&&dist(S,f)<=26)HOOK.sndAt(Math.random()<.65?'hullcreak':'creaktree',f.x,f.y-2,26,.45)}catch(e){}},1000);
 window.__SHF={list:()=>FS.L.slice(),mk:mkF,set:L=>{FS.L=Array.isArray(L)?L:[];FS.sig='';mkF()},scan};
 /* ----- ตัวตรวจ ----- */
 CHK.push(()=>{const o=[];for(let t=1;t<=4;t++){const n=SH.DECK[t].length;for(let k=1;k<=n;k++){const zid=SH.dkZ(t,k),z=Z.find(a=>a.id===zid);if(!z){o.push('เรือเหาะ: ไม่พบชั้น '+k+' ของเรือระดับ '+t);continue}
   W.filter(w=>w.z===zid&&w.sh).forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==zid)o.push('เรือเหาะ: จุด '+w.n+' ตกนอกชั้น');if(w.lm)o.push('เรือเหาะ: ห้อง '+w.n+' ยังเป็นจุดสังเกต ล็อกเป้าไม่ได้');
    if(w.go){const g=zoneAt(w.go.x,w.go.y);if(!g||!SH.deckOf(g.id)||SH.deckOf(g.id).t!==t)o.push('เรือเหาะ: บันได '+w.n+' พาไปผิดที่')}});
   if(k<n&&!W.some(w=>w.z===zid&&w.shst&&w.shst[1]===k+1))o.push('เรือเหาะ: ชั้น '+k+' ระดับ '+t+' ไม่มีบันไดลง');if(k>1&&!W.some(w=>w.z===zid&&w.shst&&w.shst[1]===k-1))o.push('เรือเหาะ: ชั้น '+k+' ระดับ '+t+' ไม่มีบันไดขึ้น')}}
  const fs=SOLID.filter(b=>b.shf),fw=W.filter(w=>w.shf);if(fs.length!==fw.length)o.push('เรือผู้อื่น: ตัวเรือไม่ตรงประตู');fs.forEach(a=>SOLID.forEach(b=>{if(a!==b&&ovr(a,b,0))o.push('เรือผู้อื่น: ทับสิ่งก่อสร้าง '+b.n)}));return o});
 try{TIPS.push('เรือเหาะมีหลายชั้น เดินไปที่บันไดแล้วกด Enter เพื่อขึ้นลงชั้น เดินถึงห้องไหนเกมบอกชื่อห้องทันที ป้ายแผนผังบนดาดฟ้าบอกว่าห้องไหนอยู่ชั้นไหน','กด Enter ที่ประตูเรือของตัวเอง เลือกขึ้นเรือหรือเก็บเรือเข้ากระเป๋าได้ทันที')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-10',c:[C_SYS],h:'เรือเหาะหลายชั้น บอกชื่อห้อง เก็บเรือง่ายขึ้น และเห็นเรือของผู้อื่น',t:'ข้างในเรือแบ่งเป็นหลายชั้นต่อกันด้วยบันได ห้องล็อกเป้าในเมนู M ได้ ผู้เล่นอื่นเห็นเรือที่จอดอยู่ ชนแล้วบอกว่าเป็นเรือของใคร',x:[
  'เรือระดับต่ำมี 2 ชั้น ระดับกลาง 3 ชั้น ระดับสูง 3 ชั้น ระดับสูงสุด 4 ชั้น ชั้น 1 คือดาดฟ้า ประตูทางออกอยู่กลางด้านใต้ของดาดฟ้า',
  'เดินไปที่บันไดแล้วกด Enter เพื่อขึ้นหรือลงชั้น มีเสียงเดินบันไดไม้ เกมบอกว่ามาถึงชั้นไหนและชั้นนั้นมีห้องอะไรเรียงจากตะวันตกไปตะวันออก',
  'กด M ในเรือ เลือกห้องหรือบันไดเป็นเป้าแล้วเดินไปได้ เดินถึงห้องไหนเกมบอกชื่อห้องและรายละเอียดทันที',
  'ป้ายแผนผังเรือบนดาดฟ้า กด Enter ฟังว่าห้องไหนอยู่ชั้นไหน ฟังจากห้องบังคับเรือหรือเมนูเรือในกระเป๋าก็ได้',
  'เก็บเรือ: กด Enter ที่ประตูเรือแล้วเลือกเก็บเรือ หรือเลือกในห้องบังคับเรือ หรือใช้เรือจากกระเป๋า (ถ้าเรือจอดอยู่ ตัวเลือกแรกคือเก็บเรือ)',
  'เรือที่จอดอยู่ผู้เล่นอื่นที่ออนไลน์เห็นด้วย เดินชนแล้วเกมบอกว่าเป็นเรือของใครและประตูอยู่ทางไหน ได้ยินเสียงไม้ลั่นเมื่อเดินใกล้ ขึ้นเรือของคนอื่นไม่ได้']})}catch(e){}
})()}catch(e){console.error('R23 เรือหลายชั้น',e);try{bugLog('รอบที่ 23','ระบบเรือหลายชั้นไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001640]

//#region [game 001680] รอบที่ 28 (11 พ.ย. 2569): เครื่องเรือเหาะ (สตาร์ท เร่งเครื่อง คันเร่ง 3 ขั้น) พื้นเร…

/* ===== รอบที่ 28 (11 พ.ย. 2569): เครื่องเรือเหาะ (สตาร์ท เร่งเครื่อง คันเร่ง 3 ขั้น) พื้นเรือตามห้อง ตำหนักเทพของขั้นเทพแปลงกาย ===== */
try{(()=>{
 const sd=(k,g,at)=>{try{return HOOK.snd18&&HOOK.snd18(k,g,at)}catch(e){return false}},T=(ms,f)=>setTimeout(()=>{try{f()}catch(e){}},ms),F=v=>Math.round(v).toLocaleString('en-US');
 const AU=window.__AUDIO,SH=window.__SHIP,SS=window.__SHSND;
 try{if(AU&&AU.PLA&&AU.ACTREG){AU.PLA.shiprev=[['firechg',.45,0],['bellows',.6,.1],['bellows',.7,.45],['whoosh',.5,.5],['bellows',.6,.8]];AU.PLA.palthrow=[['swell',.5,0],['gong',.6,.25],['thud_b',.7,.45]];['shiprev','palthrow'].forEach(c=>{if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)})}}catch(e){}
 if(SS){SS.ign=()=>{sd('tick',.5);T(150,()=>sd('firechg',.6));T(500,()=>sd('swell',.5));T(900,()=>sd('bellows',.45));T(1300,()=>sd('portal',.35));T(1600,()=>sd('bellows',.3))};
  SS.off=()=>{sd('bellows',.3);T(300,()=>sd('fizzle',.5));T(600,()=>sd('hullcreak',.3))};
  SS.rev=lv=>{const g=[.4,.55,.75][(lv||2)-1];sd('firechg',g*.7);sd('bellows',g,.05);T(350,()=>{sd('bellows',g+.1);if(lv>=3)sd('whoosh',.5)});T(700,()=>sd('bellows',g));if(lv>=3)T(1000,()=>sd('bellows',g*.8));try{if(S.boat&&S.fl)mp18('shiprev')}catch(e){}}}
 /* เรือของผู้อื่นที่เครื่องติดอยู่: ได้ยินเสียงเครื่องเดินเบาที่ตัวเรือ */
 let fe=0;setInterval(()=>{try{if(window.__ENGLOOP)return;const now=Date.now();if(now<fe||!HOOK.sndAt)return;const z=zoneAt(S.x,S.y);if(!z)return;const f=W.filter(q=>q.shf&&q.eng>0&&q.z===z.id).sort((a,b)=>dist(S,a)-dist(S,b))[0];if(!f||dist(S,f)>30){fe=now+800;return}fe=now+[3000,2200,1500][f.eng-1];HOOK.sndAt('bellows',f.x,f.y-2,30,.3)}catch(e){}},300);
 /* พื้นเรือ: ระดับต่ำไม้ไผ่ ระดับกลางไม้ ระดับสูงหยกขาว ระดับสูงสุดหยกฝังทอง และพื้นเฉพาะห้อง */
 const RSF={garden:'shgr',alch:'sha',forge:'shf',spring:'shw',med:'shm',gath:'shm'},TSF=['in','shb','in','shj','shg4'];
 window.__SHSURF=(x,y,zid)=>{try{const dk=SH&&SH.deckOf(zid);if(!dk)return null;let best=null,bd=9;W.forEach(w=>{if(w.z===zid&&w.shr&&RSF[w.shr]){const d=Math.max(Math.abs(w.x-x),Math.abs(w.y-y));if(d<=2&&d<bd){bd=d;best=RSF[w.shr]}}});return best||TSF[dk.t]||'in'}catch(e){return null}};
 /* ----- ตำหนักเทพ (ขั้นเทพแปลงกาย) ----- */
 const cnt=id=>(S.inv.find(a=>a&&a.id===id)||{q:0}).q;
 function palNpc(n){const p=Math.max(0,Math.min(9,Math.floor(Number(S.pal)||0)));
  const info='ตำหนักเทพคือวังปราณที่ผู้ถึงขั้นเทพแปลงกายควบแน่นขึ้นจากกฎฟ้าดิน ลอยอยู่เบื้องหลังเจ้าของ มีได้สูงสุด 9 หลัง แต่ละหลังเพิ่มพลังโจมตี 8% ป้องกัน 5% และเมื่อใช้วิชาโจมตี ตำหนักทุกหลังจะถูกโยนเข้าทับศัตรูซ้ำอีกครั้ง ทุก 6 วินาที ยิ่งมีมากยิ่งแรง';
  if(S.step<40)return say(n.n.replace(/ \(.*$/,'')+': ต้องถึงขั้นเทพแปลงกายก่อน '+info);
  const N=p+1,fee=30000000*N,ex=Math.round(R[Math.min(S.step,R.length-1)][3]*.05*N);
  menu(n.n.replace(/ \(.*$/,'')+' มีตำหนักเทพ '+p+' จาก 9',[{t:p>=9?'ตำหนักเทพครบ 9 หลังแล้ว':'ควบแน่นหลังที่ '+N+' ใช้แก่นหลอมสวรรค์ขั้นเทพแปลงกาย '+N+' มี '+cnt('rc4')+' แต้มฝึกฝน '+F(ex)+' ค่าครู '+priceFull(fee),a:'up'},{t:'ฟังเรื่องตำหนักเทพ',a:'i'}],{ent:x=>{
   if(x.a==='i'){mode='play';mn=null;return say(info)}if(p>=9){mode='play';mn=null;return say('ตำหนักเทพครบ 9 หลังแล้ว')}
   if(cnt('rc4')<N){mode='play';mn=null;return say('แก่นหลอมสวรรค์ขั้นเทพแปลงกายไม่พอ มี '+cnt('rc4')+' ต้องใช้ '+N)}
   if(S.exp<ex){mode='play';mn=null;return say('แต้มฝึกฝนไม่พอ ต้องใช้ '+F(ex)+' มี '+F(S.exp))}
   payMenu(fee,'ค่าฝึกตำหนักเทพ',()=>{mode='play';mn=null;if(cnt('rc4')<N||S.exp<ex||Math.floor(Number(S.pal)||0)!==p){payBack(fee,'pal');return say('เงื่อนไขเปลี่ยนไป ยกเลิก คืนค่าครูแล้ว')}
    remN('rc4',N);xpg('palx,'+N+','+S.step,()=>{S.exp-=ex});S.pal=N;try{save()}catch(e){}sd('swell',.6);T(500,()=>sd('portal',.5));T(1100,()=>sd('gong',.8));T(1400,()=>sd('levelup',.6));mp18('capdone');
    say('ได้ตำหนักเทพหลังที่ '+N+palTxt()+' โจมตีรวม '+F(atk())+' ป้องกันรวม '+defn())},()=>{mode='play';mn=null},'pal,'+N)}})}
 const c=Z.find(z=>z.id==='c');if(c&&!W.some(w=>w.npc==='pal28'))pushNpc9({z:'c',n:'ผู้เฒ่าเฝ้าตำหนักเทพ ท่านเสวียน (ฝึกตำหนักเทพ ขั้นเทพแปลงกาย)',x:c.r[0]+130,y:c.r[1]+30,npc:'pal28'});
 NPCDO.pal28='ฝึกควบแน่นตำหนักเทพ สำหรับขั้นเทพแปลงกาย (กด Enter คุย)';VD.npc_pal28=.5;
 const _talk28=A.talk;A.talk=function(){const n=npcNear();if(n&&n.npc==='pal28')return palNpc(n);return _talk28.apply(this,arguments)};
 /* โยนตำหนักเทพ: หลังวิชาโจมตีของผู้เล่นโดนเป้า ตำหนักทุกหลังทับซ้ำ (ทุก 6 วินาที) */
 const _hm=hitMon;let palCd=0,inP=0;
 hitMon=function(m,k,mul){const d=_hm.apply(this,arguments);try{const p=palN(),now=Date.now();if(d>0&&p>0&&!inP&&now>=palCd&&(mul===undefined||mul>=1)&&m&&m.hp>0&&k&&!k.heal){inP=1;palCd=now+6000;let d2=0;try{d2=_hm(m,{m:1.2*p},1)}finally{inP=0}
   if(d2>0){sd('swell',.5);sd('gong',.65,.2);sd('thud_b',.8,.4);sd('bossimp',.5,.45);mp18('pal'+p);say('ตำหนักเทพ '+p+' หลังทับ'+MD[m.k].n+' เสียหายเพิ่ม '+F(d2))}}}catch(e){inP=0}return d};
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{if(S.pal!==undefined&&!(Number.isInteger(S.pal)&&S.pal>=0&&S.pal<=9)){S.pal=Math.max(0,Math.min(9,Math.floor(Number(S.pal)||0)));fx.push(['pal28','จำนวนตำหนักเทพผิดปกติ ปรับแล้ว'])}});
 CHK.push(()=>{const o=[];try{if(!W.some(w=>w.npc==='pal28'))o.push('ตำหนักเทพ: ไม่พบผู้เฒ่าเฝ้าตำหนัก');if(!Number.isFinite(atk())||!Number.isFinite(defn()))o.push('ตำหนักเทพ: ค่าพลังผิดปกติ');if(!window.__SHENG||!SH||!SH.thr)o.push('เรือเหาะ: ไม่พบระบบเครื่องเรือ');
   if(chatJoin('t','x',chatSplit('ก'.repeat(300),100)[0])!==null)o.push('แชท: ตัวต่อข้อความผิด');const P=chatSplit('ข'.repeat(250),100);let r=null;P.forEach(p=>{r=chatJoin('t','y',p)});if(r!=='ข'.repeat(250))o.push('แชท: ต่อข้อความยาวไม่ครบ')}catch(e){o.push('รอบที่ 28: '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-11',c:[C_SYS],h:'เครื่องเรือเหาะ พื้นเรือตามห้อง ตำหนักเทพ ผู้ติดตามล่าอสูรได้ทุกที่ และแชทยาวเป็นข้อความเดียว',t:'เรือต้องสตาร์ทก่อนขับ เร่งเครื่องได้ ขั้นเทพแปลงกายฝึกตำหนักเทพได้',x:[
  'เรือเหาะ: ห้องบังคับเรือมีสตาร์ทเครื่อง ดับเครื่อง เร่งเครื่องอยู่กับที่ และตั้งคันเร่ง 3 ขั้น ต้องสตาร์ทก่อนจึงขับออกบินได้ คันเร่งขั้นต่ำช้าแต่ประหยัดหิน ขั้นสูงเร็วและกินหินเต็มอัตรา ตอนบินใช้เรือจากกระเป๋าเพื่อตั้งคันเร่ง',
  'เสียงเครื่อง: สตาร์ท เดินเบา เร่งเครื่อง ดับเครื่อง คนที่อยู่ใกล้เรือได้ยินเสียงเครื่องเดินเบาและเสียงเร่งเครื่อง เมื่อเรือออกไปแล้วเสียงที่จุดจอดหายภายในไม่กี่วินาที',
  'พื้นเรือ: ระดับต่ำพื้นไม้ไผ่ ระดับกลางพื้นไม้ ระดับสูงพื้นหยกขาว ระดับสูงสุดพื้นหยกฝังทอง แปลงสมุนไพรเป็นพื้นหญ้า ห้องปรุงยาเป็นกระเบื้องหิน ห้องหลอมเป็นหินดำโรยกรวด ริมบ่อน้ำวิญญาณเป็นหินเปียก ห้องเงียบเป็นเสื่อฟาง เสียงเท้าเปลี่ยนตามพื้น',
  'ตำหนักเทพ: ขั้นเทพแปลงกายไปหาผู้เฒ่าเฝ้าตำหนักเทพในเมืองหลวง ฝึกได้สูงสุด 9 หลัง หลังละโจมตี +8% ป้องกัน +5% ใช้วิชาโจมตีแล้วตำหนักทุกหลังถูกโยนเข้าทับศัตรูซ้ำทุก 6 วินาที กด L ดูจำนวน',
  'ทารกวิญญาณหนีร่าง: ตอนร่างถูกทำลาย ทารกวิญญาณลอยออกจากร่าง เหาะหนีไปราว 10 ก้าว แล้วสร้างร่างใหม่ อสูรตีไม่ถึง 4 วินาที',
  'ผู้ติดตามสำนัก: แก้บั๊กสั่งล่าอสูรแล้วไม่ล่า ตอนนี้หาอสูรทั้งแผนที่ ไม่มีวิชาก็ใช้หมัดปราณ ติดทางก็กระโดดเข้าหา และล่าต่อแม้เจ้าสำนักไปแผนที่อื่น',
  'ผู้ติดตามคุยตามแบบแผน ไม่สุ่มคำพูดแล้ว ทักทายเมื่อเดินเข้าใกล้ และตอบ 7 เรื่อง ชื่อ ระดับ งานที่ทำ ที่อยู่ เจ้าสำนัก สำนัก อสูรแถวนี้',
  'แชท: ข้อความยาวแสดงเป็นข้อความเดียว ไม่แยกท่อน และข้อความบอกสถานที่ขึ้นเร็วขึ้น']})}catch(e){}
})()}catch(e){console.error('R28',e);try{bugLog('รอบที่ 28','ระบบใหม่ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001680]

//#region [game 001880] รอบที่ 53: เรือเหาะแยกลำ / Shift+P สัญญาณติดตามผู้เล่น ห้องในเรือเหาะทุกลำใช้พิกัดชุ…
try{(()=>{/* ===== รอบที่ 53: เรือเหาะแยกลำ / Shift+P สัญญาณติดตามผู้เล่น =====
 ห้องในเรือเหาะทุกลำใช้พิกัดชุดเดียวกัน (bd_sh) ข้อมูลตำแหน่งจึงส่งรหัสเรือ sh = uid เจ้าของเรือลำที่ยืนอยู่ คนอื่นจะเห็นและได้ยินเฉพาะคนที่ sh ตรงกัน
 Shift+P: เลือกผู้เล่นรอบตัว 1 คน มีเสียงติ๊ดดังจากทิศที่เขาอยู่ ยิ่งใกล้ยิ่งถี่ เปิด Shift+P อีกครั้งเลือก หยุดสัญญาณ สวนสมุนไพรย้ายไปอยู่ในเมนู F6 */
 const myUid=()=>{try{const V=HOOK.vc&&HOOK.vc();return V&&V.MP&&V.MP.auth&&V.MP.auth.currentUser?V.MP.auth.currentUser.uid:''}catch(e){return ''}};
 const mySh=()=>{try{const z=zoneAt(S.x,S.y);if(!z||!/^bd_sh/.test(z.id))return '';return String(S.gst&&S.gst.o?S.gst.o:myUid()).slice(0,40)}catch(e){return ''}};
 const SHV={n:0,hid:0,err:0};window.__SHV=SHV;
 {const op=window.__PEX;window.__PEX=pl=>{try{if(op)op(pl)}catch(e){}try{const h=mySh();if(h)pl.sh=h}catch(e){}}}
 if(window.__PTY){window.__PTY.vis=(v,z)=>{try{SHV.n++;const cz=zoneAt(S.x,S.y);if(!cz||cz.id!==z||!/^bd_sh/.test(z))return false;const h=mySh();if(!h||typeof v.sh!=='string'||v.sh!==h){SHV.hid++;return false}return true}catch(e){SHV.err++;return false}}}
 CHK.push(()=>{const o=[];try{if(!window.__PTY||typeof window.__PTY.vis!=='function')o.push('เรือเหาะ: ตัวกรองคนในเรือหาย');const z=zoneAt(S.x,S.y),h=mySh();if(z&&/^bd_sh/.test(z.id)&&HOOK.liveAll){const me=myUid();(HOOK.liveAll()||[]).forEach(v=>{if(v&&String(v.id).split('~')[0]!==me&&/^bd_sh/.test(String(v.z||''))&&v.sh!==h)o.push('เรือเหาะ: เห็นคนจากเรือลำอื่น')})}
   if(z&&/^bd_sh/.test(z.id)&&!h)o.push('เรือเหาะ: ไม่มีรหัสเรือที่ยืนอยู่')}catch(e){}return o});
 /* ---------- Shift+P ติดตามผู้เล่นด้วยสัญญาณเสียง ---------- */
 const TRK={uid:'',n:'',nx:0,lostT:0,said:0,arr:0,beeps:0,err:0,starts:0};window.__TRK=TRK;
 /* รอบที่ 63: ติดตามผู้ติดตามของผู้เล่นอื่นได้เหมือนผู้เล่น (ของตัวเองไม่อยู่ในรายการ) */
 const liveAny=()=>{try{return HOOK.liveAll?(HOOK.liveAll()||[]):(HOOK.vc().liveList()||[])}catch(e){return[]}};
 const plist=()=>{const me=myUid();return liveAny().filter(v=>v&&v.id&&v.id!==me&&String(v.id).split('~')[0]!==me&&Number.isFinite(v.x)&&Number.isFinite(v.y)).map(v=>Object.assign({d:Math.hypot(v.x-S.x,v.y-S.y)},v,v.npc?{n:(v.rk==='e'?'ผู้อาวุโส ':'ศิษย์ ')+String(v.n||'')+' ผู้ติดตามของ '+String(v.ow||'ผู้ฝึกตน')}:{})).sort((a,b)=>a.d-b.d)};
 const zn=id=>{const q=Z.find(a=>a.id===id);return q?q.n:'เขตอื่น'};
 const tick=(x,y,d,dl)=>{TRK.tries=(TRK.tries|0)+1;try{const p=HOOK.spAt?HOOK.spAt(x,y,Math.max(90,d+30)):null,pan=p?p.pan:0,g=Math.max(.3,.8-d/250);setTimeout(()=>{try{if(HOOK.envK&&HOOK.envK('tick',{g,pan,att:.002,rel:.12,bus:'skill'}))TRK.beeps++}catch(e){TRK.err++}},dl||0)}catch(e){TRK.err++}};
 function trkStop(q){if(!TRK.uid)return;const n=TRK.n;TRK.uid='';TRK.n='';TRK.pt=null;TRK.arr=0;TRK.lostT=0;if(!q){try{sfx('toggle')}catch(e){}say('หยุดติดตาม'+n+'แล้ว')}}
 function trkStart(v){TRK.pt=v.pt||null;TRK.uid=v.pt?'pt:'+v.n:v.id;TRK.n=String(v.n||'ผู้ฝึกตน').slice(0,60);TRK.nx=0;TRK.lostT=0;TRK.said=Date.now();TRK.arr=0;TRK.starts++;try{sfx('toggle')}catch(e){}
  say('ติดตาม'+TRK.n+' '+rel(v.x-S.x,v.y-S.y)+(v.z&&zoneAt(S.x,S.y)&&v.z!==zoneAt(S.x,S.y).id?' อยู่ใน'+zn(v.z):'')+hintS('trk1','เดินตามเสียงติ๊ด ยิ่งใกล้ยิ่งถี่',''))}
 TRK.start=v=>trkStart(v);/* รอบ 196: รายชื่อสหายส่งสัญญาณติดตามสหายที่อยู่ใกล้ */
 A.ptrack=function(){try{if(mode!=='play')return;const L=plist().slice(0,20),cz=zoneAt(S.x,S.y),it=[];if(TRK.uid)it.push({t:'หยุดสัญญาณติดตาม '+TRK.n,stop:1});
   try{(window.__TRKPTS?window.__TRKPTS():[]).forEach(q=>{const d=Math.hypot(q.x-S.x,q.y-S.y);it.push({t:q.n+' (เปิดอยู่)'+(TRK.uid==='pt:'+q.n?' (กำลังติดตาม)':'')+(cz&&q.z!==cz.id?' อยู่ใน'+zn(q.z):' '+rel(q.x-S.x,q.y-S.y)),v:Object.assign({d,pt:q},q)})})}catch(e){TRK.err++}
   L.forEach(v=>it.push({t:v.n+(v.id===TRK.uid?' (กำลังติดตาม)':'')+' '+rel(v.x-S.x,v.y-S.y)+(v.z&&cz&&v.z!==cz.id?' อยู่ใน'+zn(v.z):''),v}));
   if(!it.length)return say('ไม่มีใครให้ติดตาม');
   menu('ติดตามด้วยเสียง',it,{ent:x=>{mode='play';mn=null;if(x.stop)return trkStop();if(x.v)trkStart(x.v)}})}catch(e){TRK.err++}};
 setInterval(()=>{try{if(!TRK.uid)return;const now=Date.now();if(now<TRK.nx)return;let v=null;
   if(TRK.pt){const q=TRK.pt;let ok=false;try{ok=!q.ok||!!q.ok()}catch(e){}if(!ok){const n=TRK.n;trkStop(1);try{sfx('toggle')}catch(e){}say('สัญญาณติดตาม '+n+' หายไปแล้ว เพราะปิดแล้ว');return}
    const cz=zoneAt(S.x,S.y);if(cz&&q.z&&cz.id!==q.z){TRK.nx=now+3000;if(now-TRK.said>20000){TRK.said=now;say(q.n+' อยู่ใน'+zn(q.z)+' ไปที่นั่นก่อน แล้วสัญญาณจะบอกทิศ')}return}v={x:q.x,y:q.y,z:q.z}}
   else{try{v=liveAny().find(q=>q.id===TRK.uid)}catch(e){}}
   if(!v){if(!TRK.lostT){TRK.lostT=now;say('สัญญาณของ '+TRK.n+' ขาดหาย เขาอยู่ไกลเกินไปหรือออกจากเกม')}TRK.nx=now+1500;return}
   if(TRK.lostT){TRK.lostT=0;say('จับสัญญาณของ '+TRK.n+' ได้อีกครั้ง')}
   const d=Math.hypot(v.x-S.x,v.y-S.y),cz=zoneAt(S.x,S.y);
   if(d<=(TRK.pt?2.5:1.5)){if(!TRK.arr){TRK.arr=1;say(TRK.pt?'ถึง'+TRK.n+'แล้ว กด Enter':'ถึงตัว '+TRK.n+' แล้ว ยืนอยู่ข้างเจ้า')}}else if(d>4)TRK.arr=0;
   const iv=d<=2?400:d<=6?550:d<=15?800:d<=30?1100:d<=60?1500:2000;TRK.nx=now+iv;
   tick(v.x,v.y,d,0);if(d<=15)tick(v.x,v.y,d,110);if(d<=4)tick(v.x,v.y,d,220);
   if(now-TRK.said>20000&&!TRK.arr){TRK.said=now;say(TRK.n+' ห่าง '+Math.round(d)+' ก้าว '+rel(v.x-S.x,v.y-S.y)+(v.z&&cz&&v.z!==cz.id?' อยู่ใน'+zn(v.z):''))}}catch(e){TRK.err++}},60);
 KEYS['S+p']='ptrack';
 {let f=0;MAIN.forEach(m=>{if(m[1]==='S+KeyP'){m[0]='ติดตามผู้เล่นด้วยสัญญาณเสียง (Shift+P)';f=1}});if(!f)MAIN.push(['ติดตามผู้เล่นด้วยสัญญาณเสียง (Shift+P)','S+KeyP']);try{renderMob()}catch(e){}}
 try{for(let i=0;i<TIPS.length;i++)if(/Shift\+P เปิดสวนสมุนไพร/.test(TIPS[i]))TIPS[i]='สวนสมุนไพรอยู่ในเมนูตั้งค่า กด F6 แล้วเลือกสวนสมุนไพร ปลูกทิ้งไว้ ออฟไลน์ก็โตต่อ กด Shift+P เลือกผู้เล่นรอบตัวแล้วเดินตามเสียงติ๊ดไปหาเขา'}catch(e){}
 try{document.querySelectorAll('#pad button').forEach(b=>{if(b.textContent==='สวน'){b.onclick=()=>{if(mode==='input')return;try{A.garden()}catch(e){}render()}}})}catch(e){}
 {const b=document.createElement('button');b.tabIndex=-1;b.onmousedown=e=>e.preventDefault();b.textContent='ตามคน';b.setAttribute('aria-label','ปุ่ม ติดตามผู้เล่นด้วยสัญญาณเสียง');b.onclick=()=>{if(mode==='input')return;handle({code:'KeyP',shiftKey:true});render()};try{$('pad').appendChild(b)}catch(e){}}
 CHK.push(()=>{const o=[];if(KEYS['S+p']!=='ptrack'||typeof A.ptrack!=='function')o.push('Shift+P: ปุ่มติดตามผู้เล่นไม่พร้อม');if(typeof A.garden!=='function')o.push('สวนสมุนไพร: คำสั่งหาย');if(TRK.err>20)o.push('สัญญาณติดตาม: ผิดพลาด '+TRK.err+' ครั้ง');if(TRK.uid&&typeof TRK.uid!=='string')TRK.uid='';
   if(typeof HOOK.pvpUnits!=='function'||typeof HOOK.unitSend!=='function')o.push('สู้ผู้เล่น: ระบบหน่วยรบหาย');if(typeof A.radar!=='function')o.push('ปุ่ม A: เรดาร์หาย');try{if(window.__PET&&window.__PET.rad&&window.__PET.rad.err>10)o.push('ปุ่ม A: ผิดพลาด '+window.__PET.rad.err+' ครั้ง')}catch(e){}
   try{if(S.petRing!=null&&typeof S.petRing!=='string')delete S.petRing}catch(e){}return o});
})()}catch(e){console.error('R53',e);try{bugLog('รอบที่ 53','ระบบรอบ 53 ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001880]

//#region [game 001900] รอบที่ 54 (12 พ.ย. 2569): ถ้ำพำนักและคฤหาสน์ 5 แบบ ดินแดนลับ 5 แห่ง เส้นทางฝึกเพิ่มพ…




try{(()=>{/* ===== รอบที่ 54 (12 พ.ย. 2569): ถ้ำพำนักและคฤหาสน์ 5 แบบ ดินแดนลับ 5 แห่ง เส้นทางฝึกเพิ่มพลังหลังขั้นเต็ม กระเป๋าแบ่งหมวด สมุดภารกิจบนป้ายผู้ฝึกตน =====
 ค้นคว้านิยาย:
  คัมภีร์วิถีเซียน (凡人修仙传): ผู้ฝึกตนเช่าหรือสร้างถ้ำพำนัก (洞府) บนภูเขาที่มีชีพจรวิญญาณ (灵脉) ข้างในมีห้องเงียบ (静室) ห้องปรุงโอสถ (丹房) ห้องหลอมศาสตรา (器房)
   แปลงสมุนไพรวิญญาณ (药园) คอกเลี้ยงอสูร ค่ายกลรวมปราณ (聚灵阵) และค่ายกลพิทักษ์ (护山大阵) / ดินแดนลับ (秘境) เช่น ป่าต้องห้ามโลหิตแดง (血色禁地) เปิดเป็นช่วงเวลา
   เข้าได้เฉพาะผู้ฝึกตนตามขั้นที่กำหนด ข้างในมีอสูรเฝ้าและสมุนไพรหายาก หมดเวลาแล้วถูกผลักออก / หลอมกาย (炼体) ทำให้ร่างแข็งแกร่งขึ้นแยกจากขั้นพลัง
  ฝืนลิขิตฟ้า (仙逆): จิตสัมผัสวิญญาณ (神识) ฝึกให้แกร่งได้แยกจากขั้น ผู้ฝึกตนขั้นเดียวกันแต่จิตแกร่งกว่าย่อมชนะ / จารึกอักขระ (铭文) ลงบนศาสตราเพิ่มพลังของชิ้นนั้น
 กฎ: ทุกการกระทำมีเสียงจริง ผู้เล่นรอบตัวได้ยินเสียงชุดเดียวกับเจ้าของ (ใช้ fx54 ตัวเดียว เล่นเองและส่งรหัสให้คนอื่น) ไม่มีบัตร ไม่มีพรรค ทุกส่วนมีตัวตรวจ CHK
 ข้อมูลที่บันทึก: S.hm = {box:[], cd:{}, back:{x,y}} บ้านที่มีคือโฉนดในกระเป๋า / S.pg = {body,mind} / S.ins = {รหัสของ: ชั้นจารึก} / S.mjg = {k: รอบที่เปิด, got:[ลำดับจุดสมบัติ]} */
 const AU=window.__AUDIO||{},REG=AU.ACTREG,PLA=AU.PLA;
 const F=v=>Math.round(+v||0).toLocaleString('en-US'),cnt=id=>{const a=S.inv.find(q=>q&&q.id===id);return a?a.q:0};
 const ER={n:0,last:''};window.__R54=ER;const err=(w,e)=>{ER.n++;ER.last=w+': '+((e&&e.message)||e);try{bugLog('รอบที่ 54',ER.last)}catch(x){}};
 /* ---------- เสียง: ชุดเดียวกันทั้งเจ้าของและคนรอบตัว (กฎเหล็กหมวด 2) ---------- */
 const SND={hmin:[['door',.6,0],['tp_in',.4,.15]],hmout:[['door',.6,0],['tp_out',.35,.1]],hmrest:[['rustle',.5,0],['swell',.4,.3]],hmdoor:[['door',.65,0]],hmmed:[['qibolt',.35,0],['swell',.35,.25]],
  hmbox:[['rustle',.6,0],['thud_s',.45,.2]],hmharv:[['rustle',.65,0],['rustle',.5,.35]],hmalch:[['firechg',.5,0],['boil',.55,.3],['pour',.5,1.1]],hmbath:[['splash',.65,0],['pour',.5,.4],['swell',.35,.9]],
  hmbody:[['thud_m',.6,0],['thud_b',.6,.45],['swell',.5,.9],['levelup',.5,1.3]],hmmind:[['qibolt',.45,0],['swell',.5,.5],['gong',.45,1.1]],hmins:[['anvil',.55,0],['hammer',.55,.4],['ring',.6,.9]],
  hmfail:[['fizzle',.65,0],['thud_b',.5,.2]],hmvein:[['coins',.65,0],['swell',.4,.3]],hmward:[['buff',.6,0],['ring',.45,.3]],hmbuy:[['coins',.6,0],['gong',.45,.35]],hmlib:[['rustle',.55,0],['swell',.35,.4]],hmspar:[['thud_m',.6,0],['thud_s',.45,.12]],hmguest:[['door',.55,0],['ring',.5,.25],['swell',.35,.5]],
  hmpen:[['rustle',.45,0],['thud_s',.4,.2]],mjin:[['portal',.65,0],['whoosh',.5,.2]],mjout:[['whoosh',.55,0],['portal',.5,.15]],mjgot:[['rustle',.55,0],['ring',.5,.3]],mjopen:[['gong',1,0],['thunder',1,.1],['thud_b',.9,.35],['thunder',.95,1.2],['gong',1,1.7],['portal',.85,2.1]],mjwarn:[['gong',.85,0],['thunder',.7,.35]],mjcore:[['ring',.7,0],['levelup',.7,.3],['gong',.75,.8]],
  pgset:[['ring',.5,0],['levelup',.55,.25]],mjhold:[['qibolt',.55,0],['swell',.5,.3]],mjholdx:[['gong',.65,0],['swell',.6,.4],['qibolt',.5,.6]]};
 /* หมัดพายุสิบทิศ: ส่งเป็นชุดเดียว 10 ระลอก (เดิมรหัสวิชาซ้ำส่งได้ทุก 0.12 วินาที ระลอกห่าง 0.095 วินาที คนรอบตัวได้ยินไม่ครบ) */
 try{if(PLA)Object.keys(PLA).filter(c=>/^k[a-z]+$/.test(c)&&c.length<=9&&Array.isArray(PLA[c])).forEach(c=>{const L=[];for(let w=0;w<10;w++)PLA[c].forEach(a=>L.push([a[0],a[1],(+a[2]||0)+w*.095]));SND['x'+c]=L})}catch(e){err('ชุดเสียงรัว',e)}
 try{if(Array.isArray(REG)&&PLA)Object.keys(SND).forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('ลงทะเบียนเสียง',e)}
 const fx54=c=>{try{const L=SND[c];if(!L)return;L.forEach(a=>{try{snd18(a[0],a[1],a[2])}catch(x){}});mp18(c)}catch(e){err('เสียง',e)}};window.__FX54=fx54;
 /* รอบ 188: ใช้ยันต์ ได้ยินเสียงฉีกยันต์จริงก่อนยันต์ทำงาน (โล่ปราณ: ฉีกยันต์แล้วเกราะปราณกาง / ส่งกลับ: ฉีกยันต์) คนรอบตัวได้ยินชุดเดียวกัน ไม่มีชุดเสียงเสริมใช้เสียงเดิม */
 try{const tw=EXT188.sets.talis>0;SND.talw=tw?[['talis',.75,0],['ward',.6,.35]]:[['ward',.6,0]];SND.tale=tw?[['talis',.75,0]]:[['scroll',.6,0]];if(Array.isArray(REG)&&PLA)['talw','tale'].forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]});window.__TAL188=1}catch(e){err('เสียงยันต์รอบ 188',e)}
 const BR={until:0,base:'',n:0};window.__BURST10=()=>{BR.until=Date.now()+1100;BR.base='';BR.n++};
 {const om=HOOK.mpAct;if(typeof om==='function')HOOK.mpAct=function(code){try{if(Date.now()<BR.until&&typeof code==='string'&&/^k[a-z]+$/.test(code)){if(BR.base)return;BR.base=code;if(SND['x'+code])return om.call(this,'x'+code)}}catch(e){}return om.apply(this,arguments)}}
 /* ---------- ของใหม่ ---------- */
 const MAT={bblood:['แก่นโลหิตอสูร','วัตถุดิบหลอมกาย ได้จากอสูรทุกชนิด บอส และดินแดนลับ ใช้ที่ห้องหลอมกายในถ้ำพำนัก',4000],
  soulc:['ผลึกจิตวิญญาณ','วัตถุดิบฝึกจิตสัมผัสวิญญาณ ได้จากอสูร บอส และดินแดนลับ ใช้ที่หอฝึกจิตในคฤหาสน์',6000],
  rink:['หมึกอักขระวิญญาณ','หมึกจารึกอักขระลงบนอุปกรณ์ ได้จากอสูร บอส และดินแดนลับ ใช้ที่ห้องหลอมศาสตราในบ้าน หรือช่างหลอมศาสตรา',5000],
  mjpass:['ป้ายผ่านดินแดนลับ','ใช้เข้าดินแดนลับหนึ่งครั้ง ซื้อจากผู้เฝ้าประตูดินแดนลับ หรือได้จากบอส',2000]};
 Object.keys(MAT).forEach(k=>{I[k]={n:MAT[k][0],u:'m',p:MAT[k][2]};LV[k]=0;IDESC[k]=MAT[k][1]});
 /* รอบที่ 55: บ้านแต่ละระดับต่างกันจริง ยิ่งสูงยิ่งมีห้องมาก แปลงสมุนไพรและชีพจรวิญญาณเท่าระดับบ้าน (เก็บได้แปลงละครึ่งชั่วโมง ชีพจรละวันละครั้ง) สมุนไพรดีขึ้น ปรุงโอสถและสร้างศาสตราขั้นสูงได้ พื้นต่างกัน */
 const HT=[null,
  {n:'กระท่อมไม้ไผ่ริมลำธาร',p:30000,fl:'shb',fn:'พื้นไม้ไผ่สาน',d:'กระท่อมไม้ไผ่หลังเล็กของผู้ฝึกตนขั้นต้น ของพื้นฐานครบ แปลงสมุนไพรและชีพจรวิญญาณอย่างละ 1'},
  {n:'เรือนไม้สนบนเนินเขา',p:500000,fl:'in',fn:'พื้นไม้สนขัดเงา',d:'เรือนไม้สนหลายห้อง เพิ่มคอกพักอสูร ตาน้ำวิญญาณ แปลงสมุนไพรและชีพจรวิญญาณอย่างละ 2'},
  {n:'ถ้ำพำนักใต้ภูเขาวิญญาณ',p:8000000,fl:'m',fn:'พื้นหินภูเขาวิญญาณ',d:'ถ้ำพำนักในภูเขาที่มีชีพจรวิญญาณ เพิ่มค่ายกลรวมปราณ ห้องหลอมกาย แปลงสมุนไพรและชีพจรวิญญาณอย่างละ 3'},
  {n:'คฤหาสน์เซียนกลางหุบเมฆ',p:120000000,fl:'k',fn:'พื้นหินอ่อนขาว',d:'คฤหาสน์หลายเรือน เพิ่มห้องหลอมศาสตราที่สร้างอาวุธเกราะขั้นสูงได้ หอฝึกจิต หอคัมภีร์ ค่ายกลเคลื่อนย้าย แปลงสมุนไพรและชีพจรวิญญาณอย่างละ 4'},
  {n:'วังเซียนลอยฟ้า',p:1500000000,fl:'shj',fn:'พื้นหยกเซียน',d:'วังเซียนบนชีพจรวิญญาณใหญ่ เพิ่มแท่นค่ายกลพิทักษ์วัง ทุกห้องดีที่สุด ปรุงโอสถและสร้างศาสตราขั้นเทพแปลงกายได้ แปลงสมุนไพรและชีพจรวิญญาณอย่างละ 5'},
  /* รอบ 131: บ้านระดับ 6 ขายเฉพาะร้านหยกเซียน (ผู้พัฒนาเลือก แทนบ้านเดิมในที่เดิม ของในบ้านใช้ร่วมกันทุกระดับ) */
  {n:'คฤหาสน์เซียนนภาเก้าชั้น',fl:'shj',fn:'พื้นหยกเซียนเก้าสี',d:'คฤหาสน์เซียนเหนือนภาเก้าชั้น ทุกห้องของวังเซียนและดีกว่าทุกห้อง เพิ่มห้องทะลวงขั้น ลานประลองหุ่นไม้ และหอคัมภีร์เซียน แปลงสมุนไพรและชีพจรวิญญาณอย่างละ 7'}];
 const ROOMT=[null,['rest','med','box','alch'],['pen','spring'],['gath','body'],['forge','mind','lib','tpad'],['ward'],['trib','spar','scroll','guest']];
 const roomsOf=t=>{let L=[];for(let k=1;k<=t;k++)L=L.concat(ROOMT[k]);const gv=t===6?7:t;for(let i=1;i<=gv;i++)L.push('garden'+i);for(let i=1;i<=gv;i++)L.push('vein'+i);return L};
 for(let t=1;t<=6;t++)HT[t].rooms=roomsOf(t);
 const RMN={rest:['ห้องนอน','เตียงไม้หอมปูผ้าไหม นอนพักแล้วเลือดและลมปราณเต็ม บ้านยิ่งสูงยิ่งพักได้ถี่'],med:['ห้องเงียบนั่งสมาธิ','เบาะนั่งสมาธิกลางห้องเงียบ นั่งสมาธิตรงนี้ได้แต้มฝึกฝนเพิ่ม'],
  box:['หีบเก็บของ','หีบไม้แกะสลักผนึกค่ายกล ฝากและถอนของได้ บ้านยิ่งสูงยิ่งจุมาก'],garden:['แปลงสมุนไพรวิญญาณ','แปลงดินวิญญาณ เก็บสมุนไพรที่โตแล้วได้ทุกครึ่งชั่วโมง'],
  pen:['คอกพักอสูรเลี้ยง','คอกหญ้านุ่ม ฝากอสูรไว้ในคอกได้ แหวนจะว่างให้จับตัวใหม่ อสูรในคอกและในแหวนได้แต้มฝึกฝนเองระหว่างที่เจ้าอยู่ในบ้าน'],gath:['ค่ายกลรวมปราณ','ค่ายกลดึงปราณฟ้าดินมารวมกลางห้อง นั่งสมาธิตรงนี้ได้แต้มฝึกฝนมาก'],
  alch:['เตาปรุงโอสถ','เตาปรุงโอสถ บ้านยิ่งสูงยิ่งปรุงโอสถขั้นสูงได้และได้มากเม็ดขึ้น'],spring:['ตาน้ำวิญญาณ','บ่อน้ำวิญญาณใสเย็น แช่ตัวแล้วเลือดลมปราณเต็ม ขับพิษ และร่างแกร่งขึ้นชั่วคราว ทุก 30 นาที'],
  body:['ห้องหลอมกาย','บ่อโลหิตอสูรและหินทุบกาย หลอมร่างให้แข็งแกร่งเพิ่มเลือดและป้องกันถาวร'],forge:['ห้องหลอมศาสตรา','เตาหลอมไฟปราณ หลอมยกระดับ จารึกอักขระ และสร้างอาวุธเกราะขั้นสูงตามระดับบ้าน'],
  mind:['หอฝึกจิต','หอเงียบสำหรับฝึกจิตสัมผัสวิญญาณ เพิ่มพลังโจมตีและลมปราณถาวร'],lib:['หอคัมภีร์','ชั้นหนังสือคัมภีร์เก่า อ่านวันละครั้งได้แต้มฝึกฝน'],
  vein:['ชีพจรวิญญาณ','ชีพจรวิญญาณใต้บ้าน เก็บหินวิญญาณได้วันละครั้งต่อชีพจร'],ward:['แท่นค่ายกลพิทักษ์','เปิดค่ายกลพิทักษ์วัง ป้องกันเพิ่มมากนาน 30 นาที ทุก 1 ชั่วโมง'],
  tpad:['ค่ายกลเคลื่อนย้าย','ค่ายกลเคลื่อนย้ายประจำบ้าน ส่งตัวไปหมู่บ้าน เมืองหลวง หรือหน้าประตูดินแดนลับได้ทันที'],
  trib:['ห้องทะลวงขั้น','ห้องผนึกค่ายกลรับสายฟ้า กด B ทะลวงหรือรับทัณฑ์สายฟ้าในห้องนี้ สายฟ้าทุกสายแรงน้อยลง 30 เปอร์เซ็นต์'],spar:['ลานประลองหุ่นไม้','หุ่นไม้เหล็กไหลกลางลาน กด Enter ตีหุ่น ได้แต้มฝึกฝนเท่านั่งสมาธิในห้องเงียบของคฤหาสน์ ตีได้วินาทีละครั้ง'],
  guest:['ห้องรับรองแขก','ห้องรับรองหรูหรา เจ้าของกด Enter เชิญลูกทีมเข้าคฤหาสน์ได้พร้อมกัน 5 คน แขกนั่งสมาธิในห้องเงียบ ค่ายกลรวมปราณ และตีหุ่นในลานประลองได้ครึ่งหนึ่งของเจ้าของ'],
  scroll:['หอคัมภีร์เซียน','คัมภีร์เซียนนับพันม้วน เจ้าของคฤหาสน์ได้วิชาทุกวิชาแรงขึ้น 10 เปอร์เซ็นต์ตลอดเวลา และเรียนวิชาจากครูทุกคนจ่ายครึ่งราคา']};
 const rmBase=r=>String(r).replace(/\d+$/,''),rmNo=r=>+((/(\d+)$/.exec(r)||[])[1]||0);
 const rmName=r=>{const b=RMN[rmBase(r)];return b?b[0]+(rmNo(r)?' แปลงที่ '.replace('แปลง',rmBase(r)==='vein'?'สาย':'แปลง')+rmNo(r):''):r};
 const MEDB={med:[0,.5,.8,1.2,1.6,2,3],gath:[0,0,0,2,3,4,6]};
 for(let t=1;t<=6;t++){const id='hm_'+t;I[id]={n:'โฉนด'+HT[t].n,u:'home',p:HT[t].p};LV[id]=0;IDESC[id]=HT[t].d+' พื้น'+HT[t].fn.replace(/^พื้น/,'')+' ห้อง: '+[...new Set(HT[t].rooms.map(r=>RMN[rmBase(r)][0]))].join(' ')+' กด Enter ในกระเป๋าเพื่อกลับเข้าบ้าน'}
 const hmT=()=>{for(let t=6;t>=1;t--)if(cnt('hm_'+t)>0)return t;return 0};
 CHK.push(()=>{const o=[];try{['give','fly','quest','craft','party'].forEach(k=>{if(typeof A[k]!=='function')o.push('รอบ 157: คำสั่ง '+k+' หาย')})}catch(e){o.push('รอบ 157 ตัวตรวจพัง '+e.message)}return o});
 CHK.push(()=>{const o=[];try{const D=window.__T11&&window.__T11.DEST;if(!Array.isArray(D)||!D.length)o.push('รอบ 156: ค่ายกลคฤหาสน์ไม่พบรายการวงเวทย์');else D.forEach(d=>{if(d&&Number.isInteger(d.x)&&d.x>=29000)o.push('รอบ 156: รายการวาร์ปมีดินแดนใจกลาง '+d.t+' ผิดกฎหมวด 27');else if(d&&!(Number.isInteger(d.x)&&Number.isInteger(d.y)&&zoneAt(d.x,d.y)))o.push('รอบ 156: วงเวทย์ '+(d&&d.t)+' พิกัดไม่อยู่ในแผนที่')})}catch(e){o.push('รอบ 156 ตัวตรวจพัง '+e.message)}return o});
 const hmZ=t=>'bd_hm'+t,hmOf=zid=>{const m=/^bd_h[mr]([1-6])(?:_\d+)?$/.exec(String(zid||''));return m?+m[1]:0};window.__HMROOM=zid=>{const m=/^bd_hr([1-6])_(\d+)$/.exec(String(zid||''));return m&&HT[+m[1]]?rmBase(HT[+m[1]].rooms[+m[2]]||''):''};/* รอบที่ 56: bd_hr ห้องปิดของบ้าน */
 const PER=8,HIN=t=>{const rows=Math.ceil(HT[t].rooms.length/PER),w=10+PER*4,h=6+rows*4,X0=8600+(t-1)*90,Y0=8600;return{X0,Y0,w,h,rows,ex:[X0+(w>>1),Y0+h]}};
 for(let t=1;t<=6;t++){const R=HIN(t),zid=hmZ(t);if(!Z.some(z=>z.id===zid))Z.push({id:zid,n:HT[t].n+'ของเจ้า',r:[R.X0,R.Y0,R.X0+R.w,R.Y0+R.h],b:.3,safe:1,min:0,inn:1});
  /* รอบที่ 56: ห้องในบ้านเป็นห้องปิดจริง ในโถงมีประตูห้อง กด Enter แล้วเดินเข้าไปในห้อง ข้างในมีของประจำห้องและประตูออกกลับโถง (กฎหมวด 20) */
  const L=HT[t].rooms;L.forEach((r,i)=>{const row=Math.floor(i/PER),col=i%PER,dx=R.X0+5+col*4,dy=R.Y0+3+row*4,rz='bd_hr'+t+'_'+i,RX=12000+(t-1)*320+(i%8)*14,RY=12000+Math.floor(i/8)*12;
   if(!Z.some(z=>z.id===rz))Z.push({id:rz,n:rmName(r)+' ใน'+HT[t].n+'ของเจ้า',r:[RX,RY,RX+9,RY+7],b:.3,safe:1,min:0,inn:1});
   W.push({z:zid,n:'ประตู'+rmName(r)+' (กด Enter เข้าห้อง)',x:dx,y:dy,hmdoor:rz,hmr0:r,rmd:RMN[rmBase(r)][1],hm:1});
   W.push({z:rz,n:rmName(r)+' (กด Enter ใช้)',x:RX+4,y:RY+2,hmr:r,rmd:RMN[rmBase(r)][1],hm:1});
   W.push({z:rz,n:'ประตูออกจาก'+rmName(r)+' กลับโถงบ้าน (กด Enter)',x:RX+4,y:RY+7,hmback:[dx,dy+1],hm:1})});
  W.push({z:zid,n:'ประตูทางออก ออกจากบ้าน (ถึงแล้วกด Enter)',x:R.ex[0],y:R.ex[1],hmout:1,hm:1})}
 window.__HMSURF=zid=>{const t=hmOf(zid);return t?HT[t].fl:null};window.__HMSN=zid=>{const t=hmOf(zid);return t?HT[t].fn:''};
 const hm=()=>{if(!S.hm||typeof S.hm!=='object'||Array.isArray(S.hm))S.hm={};const h=S.hm;if(!Array.isArray(h.box))h.box=[];if(!h.cd||typeof h.cd!=='object')h.cd={};return h};
 const myHm=()=>{if(S.hwg)return 0;const z=zoneAt(S.x,S.y),t=z?hmOf(z.id):0;return t&&t===hmT()?t:0};/* รอบ 139: เป็นแขกบ้านคนอื่นในโลกใบเล็ก ไม่นับเป็นบ้านตัวเองแม้ระดับเท่ากัน */
 const nearRm=()=>{const z=zoneAt(S.x,S.y);if(!z||!hmOf(z.id))return null;return W.find(w=>w.hm&&w.z===z.id&&dist(S,w)<=2)||null};
 const busy=()=>{if(TB&&TB.on)return 'ทัณฑ์สายฟ้ากำลังจะฟาด ไปไหนไม่ได้';if(S.fl)return 'ลงถึงพื้นก่อน';try{if(inArena())return 'อยู่ในสนามประลอง ออกจากสนามก่อน'}catch(e){}if(S.hp<=0)return 'ยังฟื้นไม่เต็มตัว';
  const now=Date.now();if(MS.some(m=>!m.dead&&m.ag&&m.hp>0&&dist(S,m)<12&&zoneAt(m.x,m.y)===zoneAt(S.x,S.y)))return 'มีอสูรกำลังไล่ตามอยู่ หนีให้พ้นก่อน';if(S.mj&&mjIn())return 'อยู่ในดินแดนลับ ออกจากดินแดนลับก่อน';return ''};
 const tele=(x,y,f)=>{posAllow(3000);if(CAST&&CAST.on)try{castCancel()}catch(e){}S.x=x;S.y=y;S.alt=0;S.f=f==null?4:f;S.med=false;walk=false;target=null;auto=false;try{posNote()}catch(e){}};
 function goHome(){const t=hmT();if(!t)return say('ยังไม่มีบ้าน ซื้อโฉนดที่สำนักงานถ้ำพำนัก');if(myHm())return say('อยู่ในบ้านแล้ว');const e=busy();if(e)return say(e);
  const z=zoneAt(S.x,S.y);if(z&&!hmOf(z.id))hm().back={x:S.x,y:S.y};const R=HIN(t);if(!drP('bd_hm'+t,'t'))fx54('hmin');tele(R.ex[0],R.ex[1]-1,0);try{save()}catch(x){}
  say('เข้าสู่'+HT[t].n+'ของเจ้า '+HT[t].fn+' มี '+HT[t].rooms.length+' ห้อง'+hintS('homein','กด M เลือกห้องแล้วเดินไป',''))}
 function leaveHome(q){if(S.hgst){const g=S.hgst;delete S.hgst;try{window.__PTY.ctl(g.o,'V','o')}catch(e){}}const b=hm().back;let x=SP0[0],y=SP0[1];if(b&&Number.isFinite(b.x)&&Number.isFinite(b.y)){const z=zoneAt(b.x,b.y);if(z&&!hmOf(z.id)&&!/^mj/.test(z.id)&&!(window.__PWZ&&window.__PWZ(z.id))){x=b.x;y=b.y}}{const zq9=zoneAt(S.x,S.y),m9=zq9&&/^bd_h[mr](\d)/.exec(zq9.id);if(!drP('bd_hm'+(m9?m9[1]:hmT()),'u'))fx54('hmout')}tele(x,y);try{save()}catch(e){}if(!q)say('ออกจากบ้าน กลับมาที่ '+((zoneAt(S.x,S.y)||{}).n||''))}
 /* ---------- ห้องต่างๆ ---------- */
 const cdLeft=(k,ms)=>{const c=hm().cd,l=(c[k]||0)+ms-Date.now();return l>0?l:0},cdSet=k=>{hm().cd[k]=Date.now()},tm=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+' ชั่วโมง ':'')+(m?m+' นาที ':'')+(s%60)+' วินาที'};
 /* สมุนไพรตามระดับบ้าน [รหัส, จำนวนพื้นฐาน] บ้านระดับสูงได้ของทุกระดับที่ต่ำกว่าด้วย */
 const HERBT=[null,[['herb_sp',4],['mush_sp',4],['shoot',3],['dew',3]],[['jujube',3],['lingzhi',2],['bloodroot',2]],[['ginseng',2],['lotus',2],['ginseng2',1],['qiherb2',1]],[['lotus2',2],['ginseng3',1],['qiherb3',1]],[['lotus3',1],['bloodroot3',2],['ginseng3',2]]].map(L=>L&&L.filter(a=>I[a[0]]));
 /* สูตรโอสถ [ผลลัพธ์, จำนวน, วัตถุดิบ, บ้านขั้นต่ำ] บ้านสูงกว่าขั้นต่ำได้เม็ดเพิ่ม 50% ต่อระดับ */
 const RCP=[['pill_hp',2,[['herb_sp',3]],1],['pill_qi',2,[['mush_sp',3]],1],['pill_xp',1,[['jujube',2],['herb_sp',2]],1],
  ['pill_hp2',2,[['bloodroot',2],['herb_sp',2]],2],['pill_qi2',2,[['lingzhi',1],['mush_sp',3]],2],['pill_xp2',1,[['lingzhi',2],['jujube',2]],2],
  ['pill_hp3',2,[['lotus',1],['bloodroot',2]],3],['pill_qi3',2,[['qiherb2',1],['mush_sp',2]],3],['pill_xp3',1,[['ginseng2',1],['ginseng',1]],3],['pill_hp5',1,[['lotus',2],['ginseng',1]],3],['pill_xp5',1,[['ginseng2',2],['qiherb2',1]],3],
  ['pill_hp6',1,[['lotus2',1],['bloodroot3',1]],4],['pill_qi6',1,[['qiherb3',1],['qiherb2',1]],4],['pill_xp6',1,[['ginseng3',1],['ginseng2',1]],4],['pill_xp7',1,[['ginseng3',2],['lotus2',1]],4],
  ['pill_hp8',1,[['lotus3',1],['bloodroot3',1],['lotus2',1]],5],['pill_qi8',1,[['qiherb3',2],['lotus3',1]],5],['pill_xp8',1,[['ginseng3',2],['lotus3',1]],5],['pill_xp9',1,[['ginseng3',3],['lotus3',2],['bloodroot3',1]],5]
 ].filter(r=>I[r[0]]&&r[2].every(m=>I[m[0]]));
 const REST=[0,300000,240000,180000,120000,60000,30000],BOXC=[0,20,40,60,100,150,300],PENC=[0,0,3,5,8,12,20];HERBT[6]=HERBT[5];
 const boxCap=t=>BOXC[t]||20;
 const majT=()=>Math.min(4,Math.floor(S.step/10)),DBF=[3,10,25,50,90];/* ป้องกันแบบบวกตรงต่อหน่วย ตามขั้นใหญ่ (ค่าป้องกันรวมของเกมเล็ก เพิ่มเป็นเปอร์เซ็นต์อย่างเดียวแทบไม่ขึ้น) */
 function room(r){if(r==='pwgate')return pwGo();const t=myHm();const b=rmBase(r),no=rmNo(r),n=rmName(r);
  {const z=zoneAt(S.x,S.y),gt=(S.hgst&&z&&hmOf(z.id)===6)?6:(S.hwg&&z&&hmOf(z.id)===S.hwg.ht)?S.hwg.ht:0;/* รอบ 139: แขกบ้านในโลกใบเล็ก ทุกระดับบ้าน */if(gt){if(b==='med'||b==='gath')return say(n+' แขกกด Z นั่งสมาธิ ได้แต้มเพิ่ม '+Math.round((MEDB[b][gt]||0)*50)+'% ครึ่งหนึ่งของเจ้าของ');
    if(b==='spar'){const h=hm(),now=Date.now();if(now-(h.spT||0)<1000)return;h.spT=now;const g=Math.max(1,Math.round(medBase()*(MEDB.med[gt]||0)*.5*(typeof spd==='number'&&spd>0?spd:1)));xpg('hms,g,'+S.step+','+Math.round((MEDB.med[gt]||0)*1000),()=>{S.exp+=g});fx54('hmspar');h.spN=(h.spN||0)+1;if(h.spN%10===1)say('ตีหุ่นไม้ ได้แต้มฝึกฝน '+F(g)+' ต่อครั้ง ครึ่งหนึ่งของเจ้าของ');return}
    return say(n+' ใช้ได้เฉพาะเจ้าของบ้าน')}}if(!t)return say('ห้องนี้ไม่ใช่บ้านของเจ้า');
  if(b==='rest'){const l=cdLeft('rest',REST[t]);if(l)return say(n+' พักได้อีกใน '+tm(l));S.hp=mhp();S.qi=mqi();S.fear=0;cdSet('rest');fx54('hmrest');return say('นอนพักแล้ว เลือดและลมปราณเต็ม พักได้อีกใน '+tm(REST[t]))}
  if(b==='med'||b==='gath')return say(n+' กด Z นั่งสมาธิ ได้แต้มเพิ่ม '+Math.round((MEDB[b][t]||0)*100)+'%');
  if(b==='box')return boxMenu(t);
  if(b==='garden'){const k='garden'+no,l=cdLeft(k,1800000);if(l)return say(n+' สมุนไพรยังไม่โต เก็บได้อีกใน '+tm(l));const o=[];
   const got={};for(let k2=1;k2<=t;k2++)(HERBT[k2]||[]).forEach(a=>{if(k2<t-1&&Math.random()<.5)return;const q=a[1]+Math.floor(Math.random()*(t+1))+(k2===t?t:0);got[a[0]]=(got[a[0]]||0)+q});itx('hgrd,'+t,()=>Object.keys(got).forEach(id=>{add(id,got[id]);o.push(shortN(id)+' '+got[id])}));
   cdSet(k);fx54('hmharv');try{save()}catch(e){}return say('เก็บ'+n+' ได้ '+o.join(' '))}
  if(b==='vein'){const k='vein'+no,h=hm();if(!h.vd||typeof h.vd!=='object')h.vd={};if(h.vd[k]===dayKey())return say(n+' วันนี้เก็บแล้ว พรุ่งนี้มาเก็บใหม่');
   const v=Math.round(20000*Math.pow(2.2,Math.floor(S.step/5))*(.5+.25*t));h.vd[k]=dayKey();mny('hvein,'+S.step+','+t+','+no+','+h.vd[k],()=>{S.gold+=v*100});fx54('hmvein');try{save()}catch(e){}
   const left=HT[t].rooms.filter(q=>rmBase(q)==='vein'&&h.vd[q]!==dayKey()).length;return say('เก็บหินวิญญาณจาก'+n+' ได้ '+priceTxt(v)+(left?' เหลืออีก '+left+' สาย':' ครบทุกสายของวันนี้แล้ว'))}
  if(b==='pen')return penMenu(t);
  if(b==='alch')return alchMenu(t);
  if(b==='spring'){const l=cdLeft('spring',1800000);if(l)return say('ตาน้ำวิญญาณยังไม่เต็ม แช่ได้อีกใน '+tm(l));S.hp=mhp();S.qi=mqi();S.fear=0;try{if(S.poison)S.poison.until=0}catch(e){}const h=hm();h.sp=Date.now()+(600000+120000*t);h.spt=t;cdSet('spring');fx54('hmbath');try{save()}catch(e){}
   return say('แช่ตาน้ำวิญญาณแล้ว ป้องกันเพิ่ม '+F(DBF[majT()]*2*t)+' โจมตีเพิ่ม '+(5+2*t)+'% นาน '+(10+2*t)+' นาที โจมตีรวม '+F(atk()))}
  if(b==='body')return pgMenu('body');if(b==='mind')return pgMenu('mind');
  if(b==='forge'){const L=[{t:'หลอมยกระดับอุปกรณ์ที่สวมอยู่',a:'up'},{t:'จารึกอักขระลงบนอุปกรณ์ที่สวมอยู่',a:'ins'},{t:'ย้ายระดับหลอมจากชิ้นเก่าไปชิ้นใหม่ ใช้หินเคลื่อนย้ายความเข้ม 1 ก้อน',a:'xf'}];if(RECIPES['hm54_'+t]&&RECIPES['hm54_'+t].length)L.push({t:'สร้างอาวุธและเกราะ ได้ถึงขั้น'+ACT22[Math.min(4,t-1)]+' '+RECIPES['hm54_'+t].length+' สูตร',a:'cr'});try{if(t>=4)for(let k9=0;k9<=(t>=5?5:2);k9++){const R9=RECIPES['nlforge'+k9];if(R9&&R9.length)L.push({t:'สร้างอาวุธและชุดเกราะดินแดนใจกลางชั้นที่ '+(k9+1)+' '+R9.length+' สูตร',a:'nl'+k9})}}catch(e){}/* รอบ 122: บ้านคฤหาสน์สร้างของดินแดนใจกลางชั้น 1 ถึง 3 วังเซียนลอยฟ้าสร้างได้ครบถึงขั้นหลอมความว่างเปล่า */
   return menu(n,L,{ent:x=>{if(x.a==='xf'&&window.__XFER)return window.__XFER.xfer();if(x.a==='up'){if(window.__ENH&&window.__ENH.menu)return window.__ENH.menu({n:'ห้องหลอมศาสตราในบ้าน'});mode='play';return say('ระบบหลอมยังไม่พร้อม')}if(x.a==='cr')return craftMenu('hm54_'+t,{n:'ห้องหลอมศาสตราในบ้าน'});if(/^nl\d$/.test(x.a))return craftMenu('nlforge'+x.a.slice(2),{n:'ห้องหลอมศาสตราในบ้าน'});insMenu()}})}
  if(b==='lib'){if(hm().lib===dayKey())return say('วันนี้อ่านคัมภีร์แล้ว พรุ่งนี้มาอ่านใหม่');const g=Math.max(10,Math.round(R[S.step][3]*.04*t/5));hm().lib=dayKey();xpg('hml,'+t+','+S.step+','+dayKey(),()=>{S.exp+=g});fx54('hmlib');try{save()}catch(e){}return say('อ่านคัมภีร์แล้ว ได้แต้มฝึกฝน '+F(g))}
  if(b==='tpad')return tpadMenu();
  if(b==='guest')return HG.menu();
  if(b==='trib')return say(n+' กด B ทะลวงขั้นหรือรับทัณฑ์สายฟ้า สายฟ้าแรงน้อยลง 30%');
  if(b==='scroll')return scrollMenu(n);
  if(b==='spar'){const h=hm(),now=Date.now();if(now-(h.spT||0)<1000)return;h.spT=now;const g=Math.max(1,Math.round(medBase()*(MEDB.med[t]||0)*(typeof spd==='number'&&spd>0?spd:1)));xpg('hms,o,'+S.step+','+Math.round((MEDB.med[t]||0)*1000),()=>{S.exp+=g});fx54('hmspar');h.spN=(h.spN||0)+1;if(h.spN%10===1)say('ตีหุ่นไม้ ได้แต้มฝึกฝน '+F(g)+' ต่อครั้ง ตีได้วินาทีละครั้ง');return}
  if(b==='ward'){const l=cdLeft('ward',3600000);if(l)return say('ค่ายกลพิทักษ์ยังไม่เต็ม เปิดได้อีกใน '+tm(l));hm().wd=Date.now()+1800000;cdSet('ward');fx54('hmward');try{save()}catch(e){}return say('เปิดค่ายกลพิทักษ์วังแล้ว ป้องกันเพิ่ม 20% และอีก '+F(DBF[majT()]*5)+' นาน 30 นาที')}}
 /* ---------- รอบ 132: แขกคฤหาสน์เซียน (ผู้พัฒนาเลือก 5 คน ได้ครึ่งหนึ่งของเจ้าของ) ----------
   ใช้ช่องคำสั่งของระบบทีม (ctl ชนิด V) ไม่เพิ่มกฎฐานข้อมูล / เชิญได้เฉพาะลูกทีม / แขกเห็นเจ้าของ เจ้าของเห็นแขก (ตัวกรองที่ส่วนตัว privF ผ่าน window.__HGV) คนอื่นไม่เห็น
   S.hgst = {o รหัสเจ้าของ, n ชื่อ, t} ขณะเป็นแขก / HG.inv คำเชิญที่ได้รับ / HG.out คำเชิญที่ส่ง / HG.g แขกในคฤหาสน์ของเรา */
 const HG={inv:null,out:{},g:{},n:0,err:0,MAX:5};window.__HG132=HG;
 const PT=()=>window.__PTY,me9=()=>{try{const M=HOOK.vc().MP;return M&&M.auth&&M.auth.currentUser?M.auth.currentUser.uid:''}catch(e){return ''}};
 const mates=()=>{try{const p=PT()&&PT().P();const u=me9();return p?p.m.filter(a=>a&&a.u&&a.u!==u):[]}catch(e){return []}};
 const isMate=uid=>mates().some(a=>a.u===uid);
 const inMan=()=>{const z=zoneAt(S.x,S.y);return !!(z&&hmOf(z.id)===6)};
 HG.menu=()=>{if(myHm()!==6)return say('ห้องรับรองแขกใช้ได้เฉพาะเจ้าของคฤหาสน์');const M=mates(),now=Date.now(),gs=Object.keys(HG.g).filter(u=>now-HG.g[u].t<600000);
  const L=M.map(a=>({t:(HG.g[a.u]?'อยู่ในคฤหาสน์แล้ว ':HG.out[a.u]&&now-HG.out[a.u]<300000?'เชิญแล้ว รอตอบ ':'เชิญ ')+a.n,u:a.u,n:a.n}));
  if(!L.length)return say('ห้องรับรองแขก ยังไม่มีลูกทีม กด T ชวนก่อน');
  menu('ห้องรับรองแขก '+gs.length+' จาก '+HG.MAX+' คน เลือกลูกทีมที่จะเชิญ',L,{ent:x=>{mode='play';if(HG.g[x.u])return say(x.n+' อยู่ในคฤหาสน์แล้ว');if(gs.length>=HG.MAX)return say('แขกเต็ม 5 คนแล้ว');
   try{PT().ctl(x.u,'V','i');HG.out[x.u]=Date.now();fx54('hmguest');say('ส่งคำเชิญถึง '+x.n+' แล้ว เขากด F7 ตอบรับ')}catch(e){HG.err++;say('ส่งคำเชิญไม่สำเร็จ')}}})};
 window.__HGCTL=(from,fn,pl,age)=>{try{if(!isMate(from))return;
   if(pl==='i'){if(age>120000)return;HG.inv={from,n:fn,t:Date.now()};try{snd18('ring',.6)}catch(e){}return say(fn+' เชิญเจ้าเข้าคฤหาสน์เซียน กด F7 ตอบรับ',1)}
   if(pl==='a'){if(myHm()!==6&&hmT()!==6)return PT().ctl(from,'V','n');if(!(Date.now()-(HG.out[from]||0)<300000))return PT().ctl(from,'V','n');const now=Date.now(),gs=Object.keys(HG.g).filter(u=>now-HG.g[u].t<600000);if(gs.length>=HG.MAX)return PT().ctl(from,'V','f');
    delete HG.out[from];HG.g[from]={n:fn,t:now};fx54('hmguest');return say(fn+' เข้ามาในคฤหาสน์ของเจ้าแล้ว',1)}
   if(pl==='o'){delete HG.g[from];return say(fn+' ออกจากคฤหาสน์ของเจ้าแล้ว',1)}
   if(pl==='p'){if(HG.g[from])HG.g[from].t=Date.now();return}
   if(pl==='n'||pl==='f'||pl==='k'){if(S.hgst&&S.hgst.o===from){const m=pl==='f'?'แขกเต็มแล้ว':pl==='k'?'เจ้าของให้ออก':'คำเชิญหมดอายุ';hgOut(m)}return}}catch(e){HG.err++}};
 const hgAccept=()=>{if(window.__PWIN&&window.__PWIN())return say('อยู่ในโลกใบเล็ก ออกทางประตูมิติก่อน');const v=HG.inv;if(!v||!(Date.now()-v.t<300000))return say('ไม่มีคำเชิญเข้าคฤหาสน์ หรือคำเชิญหมดอายุแล้ว');if(!isMate(v.from))return say('ผู้เชิญไม่ได้อยู่ทีมเดียวกับเจ้าแล้ว');
  const e=busy();if(e)return say(e);if(myHm())return say('ออกจากบ้านของเจ้าก่อน');HG.inv=null;const z=zoneAt(S.x,S.y);if(z&&!hmOf(z.id))hm().back={x:S.x,y:S.y};
  S.hgst={o:v.from,n:String(v.n).slice(0,24),t:Date.now()};try{PT().ctl(v.from,'V','a')}catch(x){}const R=HIN(6);if(!drP('bd_hm6','t'))fx54('hmguest');tele(R.ex[0],R.ex[1]-1,0);try{save()}catch(x){}
  say('เข้าสู่คฤหาสน์เซียนของ '+S.hgst.n+' ในฐานะแขก')};
 const hgOut=m=>{const g=S.hgst;if(!g)return;delete S.hgst;try{PT().ctl(g.o,'V','o')}catch(e){}if(inMan()){leaveHome(1);say((m?m+' ':'')+'ออกจากคฤหาสน์ของ '+g.n+' แล้ว')}};
 HG.accept=hgAccept;HG.out9=hgOut;window.__HGACC=()=>!!(HG.inv&&Date.now()-HG.inv.t<300000)?HG.inv:null;window.__HGACCEPT=hgAccept;
 window.__HGV=(v,z)=>{try{if(hmOf(z)!==6)return false;const cz=zoneAt(S.x,S.y);if(!cz||hmOf(cz.id)!==6)return false;const id=String(v.id).split('~')[0];
   if(S.hgst)return id===S.hgst.o;if(hmT()===6){const g=HG.g[id];return !!(g&&Date.now()-g.t<600000)}return false}catch(e){return false}};
 const medHg183=()=>{const g=S.hgst;if(!g||!inMan()||!isMate(g.o))return 0;const z=zoneAt(S.x,S.y),rb=window.__HMROOM(z&&z.id);if(rb!=='med'&&rb!=='gath')return 0;const b=(+((MEDB[rb]||[])[6])||0)*.5;return b>0?b:0};medReg183('hg','แขกในคฤหาสน์เซียนของสหาย',medHg183);
 setInterval(()=>{try{const g=S.hgst;if(g){if(!inMan()){delete S.hgst;try{PT().ctl(g.o,'V','o')}catch(e){}return}if(!isMate(g.o))return hgOut('ไม่ได้อยู่ทีมเดียวกับเจ้าของแล้ว');if(Date.now()-(HG.pt||0)>60000){HG.pt=Date.now();try{PT().ctl(g.o,'V','p')}catch(e){}}
    if(S.med){const b=medHg183();if(b>0)medAdd183(medBase()*b*(typeof spd==='number'&&spd>0?spd:1),'hg')}}
   Object.keys(HG.g).forEach(u=>{if(!isMate(u)||Date.now()-HG.g[u].t>600000)delete HG.g[u]})}catch(e){HG.err++}},1000);

 /* ---------- รอบ 134: หอคัมภีร์เซียน เรียนวิชาในห้องได้เลย ครึ่งราคา (ผู้พัฒนาแจ้ง เข้าห้องแล้วเรียนวิชาไม่ได้) ----------
    รวมวิชาจากครูทุกคนในเกม (TC9) วิชาของสำนักต้องเป็นศิษย์สำนักนั้น วิชาของปรมาจารย์อาวุธยังเรียนที่ปรมาจารย์ (สอนตามอาวุธที่ถือ) */
 const scrollIds=()=>{const free={},need={};try{Object.keys(TC9).forEach(k=>{const T=TC9[k];if(!T||!Array.isArray(T.ids)||/^wsk91_/.test(k))return;T.ids.forEach(id=>{if(!SK[id]||!SKT[id])return;if(T.need){if(!free[id])(need[id]=need[id]||new Set()).add(T.need)}else{free[id]=1;delete need[id]}})})}catch(e){err('หอคัมภีร์เซียน',e)}
  return Object.keys(free).concat(Object.keys(need)).filter((id,i,A)=>A.indexOf(id)===i).map(id=>({id,need:free[id]?null:[...need[id]]})).sort((a,b)=>SKT[a.id].lv-SKT[b.id].lv)};
 function scrollMenu(n,keep){if(myHm()!==6)return say(n+' ใช้ได้เฉพาะเจ้าของคฤหาสน์');const L=scrollIds(),open=L.filter(x=>!S.known.includes(x.id)&&(!x.need||x.need.includes(S.sect))),ok=open.filter(x=>S.step>=SKT[x.id].lv);
  if(!open.length)return say(n+' เจ้าเรียนครบทุกวิชาแล้ว ทุกวิชาแรงขึ้น 10%');
  const info=typeof skInfo==='function'?skInfo:()=>'';const D=window.__HMDISC||(v=>v);
  const it=[{t:n+' เรียนวิชาได้ทุกวิชาของครูในเกม จ่ายครึ่งราคา วิชาทุกวิชาแรงขึ้น 10 เปอร์เซ็นต์ ยังไม่ได้เรียน '+open.length+' วิชา เรียนได้ตอนนี้ '+ok.length+' วิชา',info:1}].concat(open.map(x=>{const K=SKT[x.id],pr=D(K.pr);return{t:SK[x.id].n+' — '+info(x.id)+' ราคา '+priceFull(pr)+' (ลดครึ่งจาก '+priceFull(K.pr)+')'+(S.step<K.lv?' ต้องถึง '+realmName(K.lv):' เรียนได้')+(x.need?' วิชาของสำนักเจ้า':''),id:x.id}}));
  menu(n+' เลือกวิชา มี '+wallet9(),it,{ent:x=>{if(x.info)return say(x.t,1);const id=x.id,K=SKT[id];if(S.known.includes(id))return say('เรียนวิชานี้แล้ว');if(S.step<K.lv)return say('ต้องถึง '+realmName(K.lv)+' จึงเรียนได้');
   const ix=mn.i;payMenu(D(K.pr),'เรียน '+SK[id].n+' ที่หอคัมภีร์เซียน (ครึ่งราคา)',()=>{if(!S.known.includes(id))S.known.push(id);fx54('hmlib');try{save()}catch(e){}say('อ่านคัมภีร์เซียนจนเข้าใจ เรียน '+SK[id].n+' สำเร็จ กด S ติดตั้งที่ปุ่มตัวเลข')},()=>{scrollMenu(n,1);if(mn&&mn.items&&mn.items[ix]){mn.i=ix;say(mn.items[ix].t,1)}},'learn,'+id+','+(D(K.pr)<K.pr?1:0))}})}

 /* ---------- รอบ 134: โลกใบเล็ก (ร้านหยกเซียน 14,990 หยก อัประดับละ 990 หยก ระดับ 1 ถึง 9) ผู้พัฒนาเลือก:
    แรงกว่าคฤหาสน์ตั้งแต่ระดับ 1 / นั่งสมาธิตรงไหนก็ได้ในโลกใบเล็ก +700% ทุกระดับ +50% ระดับ 9 +1,100% / ชีพจรวิญญาณ 8 สาย สวน 8 แปลง ทุกระดับ +1 (ระดับ 9 = 16)
    กดทีเดียวเก็บครบ / สวนได้สมุนไพรแบบคฤหาสน์ และสมุนไพรประจำถิ่นดินแดนใจกลางตามขั้นของเจ้า (ระดับ 1-4 ครั้งละ 1 ต้น 5-8 ครั้งละ 2 ระดับ 9 ครั้งละ 3)
    สัตว์อสูรในแหวน ในคอก และศิษย์ ผู้อาวุโสในสำนัก ได้แต้มครึ่งหนึ่งของที่เจ้าได้ เมื่อเจ้านั่งสมาธิในโลกใบเล็ก (ไม่หักแต้มเจ้า) / แขก 5 คน ได้ครึ่งหนึ่งของเจ้าของ
    โซน bd_hmw (ลานกลาง) bd_hrw_i (ห้องปิด) ใช้ตัวกรองที่ส่วนตัวเดียวกับบ้าน (privF /^bd_h[mr]/) คนอื่นไม่เห็น ไม่ได้ยิน / ระดับมาจากบันทึกร้านบนเซิร์ฟเวอร์ (window.__PWLV) */
 const PWB=L=>9+.5*(Math.max(1,Math.min(9,L))-1)/* รอบ 141 ผู้พัฒนาสั่ง +200% (เดิม 7) */,PWN=L=>8+Math.max(1,Math.min(9,L))-1,PWV=L=>PWN(L)+4/* รอบ 141 ชีพจรเพิ่ม 4 สาย สวนเท่าเดิม */,PWLH=L=>1+Math.floor((Math.max(1,Math.min(9,L))-1)/4);
 const PW={inv:null,out:{},g:{},err:0,MAX:1e9,fed:0,ups:0,pt:0,PWB,PWN,PWV,PWLH};window.__PW134=PW;
 const pwLv=()=>{try{const v=window.__PWLV?+window.__PWLV():0;return v>=1&&v<=9?Math.floor(v):0}catch(e){return 0}};
 const PWZ='bd_hmw',PWF='bd_hmwf',pwZ=zid=>/^bd_h(mw|mwf|rw_\d+)$/.test(String(zid||''));window.__PWZ=pwZ;
 const inPW=()=>{const z=zoneAt(S.x,S.y);return !!(z&&pwZ(z.id))};window.__PWIN=inPW;
 const PWR=[['pvein','ลานชีพจรวิญญาณ','ชีพจรวิญญาณหลายสายมาบรรจบกลางลาน กด Enter เก็บหินวิญญาณจากทุกสายพร้อมกัน วันละครั้ง'],
  ['pgard','สวนสมุนไพรวิญญาณ','สวนสมุนไพรกว้างสุดตา กด Enter เก็บทุกแปลงพร้อมกัน ทุกครึ่งชั่วโมง ได้สมุนไพรแบบคฤหาสน์ และสมุนไพรประจำถิ่นดินแดนใจกลางตามขั้นของเจ้า'],
  ['pfield','ทุ่งเลี้ยงอสูร','ทุ่งหญ้าปราณ เมื่อเจ้านั่งสมาธิในโลกใบเล็ก สัตว์อสูรในแหวน ในคอก และศิษย์ ผู้อาวุโสในสำนัก ได้แต้มฝึกฝนเองครึ่งหนึ่งของที่เจ้าได้ กด Enter ฟังความพร้อมของทุกตัว'],
  ['pguest','เรือนรับรองแขก','เจ้าของกด Enter เชิญลูกทีมเข้าโลกใบเล็กได้พร้อมกัน 5 คน แขกนั่งสมาธิได้แต้มฝึกฝนเพิ่มครึ่งหนึ่งของเจ้าของ'],
  ['pcore','แกนโลกใบเล็ก','แกนกลางของโลก กด Enter ฟังระดับโลกและสิ่งที่ได้ ยกระดับได้ที่ร้านหยกเซียน กด F7']];
 const PWRN={};PWR.forEach(a=>PWRN[a[0]]=a);
 const PX0=9300,PY0=8600,PWW=30,PWH=14,PEX=[PX0+15,PY0+PWH];
 if(!Z.some(z=>z.id===PWZ))Z.push({id:PWZ,n:'กระท่อมไม้ไผ่กลางโลกใบเล็ก',r:[PX0,PY0,PX0+PWW,PY0+PWH],b:.3,safe:1,min:0,inn:1});
 PWR.forEach((a,i)=>{const dx=PX0+5+i*5,dy=PY0+3,rz='bd_hrw_'+i,RX=14400+i*14,RY=12000;
  if(!Z.some(z=>z.id===rz))Z.push({id:rz,n:a[1]+' ในโลกใบเล็กของเจ้า',r:[RX,RY,RX+9,RY+7],b:.3,safe:1,min:0,inn:1});
  W.push({z:PWZ,n:'ประตู'+a[1]+' (กด Enter เข้า)',x:dx,y:dy,pwdoor:rz,pwr0:a[0],rmd:a[2],pw:1});
  W.push({z:rz,n:a[1]+' (กด Enter ใช้)',x:RX+4,y:RY+2,pwr:a[0],rmd:a[2],pw:1});
  W.push({z:rz,n:'ประตูออกจาก'+a[1]+' กลับลานกลางโลกใบเล็ก (กด Enter)',x:RX+4,y:RY+7,pwback:[dx,dy+1],pw:1})});
 W.push({z:PWZ,n:'ประตูกระท่อม ออกไปทุ่งหญ้า (ถึงแล้วกด Enter)',x:PEX[0],y:PEX[1],pwhutout:1,pw:1});
 {const R6=HIN(6);W.push({z:hmZ(6),n:'ประตูมิติสู่โลกใบเล็ก (กด Enter)',x:R6.X0+17,y:R6.Y0+R6.h-2,hmr:'pwgate',rmd:'ประตูมิติในคฤหาสน์ พาเข้าโลกใบเล็กของเจ้า ต้องมีโลกใบเล็กจากร้านหยกเซียน',hm:1})}
 I.pw_1={n:'ประตูมิติโลกใบเล็ก',u:'home',p:0};LV.pw_1=0;IDESC.pw_1='ประตูมิติสู่โลกใบเล็กของเจ้า กด Enter ในกระเป๋าเข้าได้ทุกที่ที่ไม่ได้กำลังสู้ หรือเข้าทางประตูมิติในคฤหาสน์ ระดับ 1 ถึง 9 ยกระดับที่ร้านหยกเซียน F7 ของผูกกับบัญชี ขาย ทิ้ง ส่งต่อไม่ได้';
 /* เสียง: คนที่อยู่ในที่เดียวกัน (แขกกับเจ้าของ) ได้ยินเสียงเดียวกัน */
 Object.assign(SND,{pwin:[['portal',.65,0],['swell',.5,.25],['ring',.45,.6]],pwout:[['portal',.6,0],['whoosh',.5,.2]],pwvein:[['coins',.65,0],['swell',.45,.3],['coins',.55,.6]],
  pwharv:[['rustle',.6,0],['rustle',.5,.3],['ring',.4,.6]],pwguest:[['door',.5,0],['ring',.5,.25],['portal',.4,.5]],pwcore:[['gong',.5,0],['swell',.45,.4]]});
 try{if(Array.isArray(REG)&&PLA)['pwin','pwout','pwvein','pwharv','pwguest','pwcore'].forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('เสียงโลกใบเล็ก',e)}
 {const os=window.__HMSURF,on=window.__HMSN;window.__HMSURF=zid=>pwZ(zid)?'f':os(zid);window.__HMSN=zid=>pwZ(zid)?'พื้นหญ้าวิญญาณ':on(zid)}
 const pwBackOk=b=>{if(!b||!Number.isFinite(b.x)||!Number.isFinite(b.y))return false;const z=zoneAt(b.x,b.y);if(!z||pwZ(z.id)||/^mj/.test(z.id))return false;const h=hmOf(z.id);return !h||h===hmT()};
 function pwGo(){const L=pwLv();if(!L)return say('ยังไม่มีโลกใบเล็ก ซื้อได้ที่ร้านหยกเซียน กด F7');if(S.pwg)return say('เจ้าเป็นแขกในโลกใบเล็กของ '+S.pwg.n+' อยู่ ออกจากที่นี่ก่อน');if(S.hgst)return say('เจ้าเป็นแขกในคฤหาสน์ของ '+S.hgst.n+' ออกจากคฤหาสน์ก่อน');
  if(inPW())return say('อยู่ในโลกใบเล็กแล้ว');const e=busy();if(e)return say(e);const z=zoneAt(S.x,S.y);if(z&&!pwZ(z.id))S.pwb={x:S.x,y:S.y};if(!drP('bd_hmwf'))fx54('pwin');pwArrive();try{save()}catch(x){}
  say('เข้าสู่โลกใบเล็กของเจ้า ระดับ '+L+' นั่งสมาธิได้แต้มเพิ่ม '+Math.round(PWB(L)*100)+'%')}
 function pwLeave(q){if(S.pwg){const g=S.pwg;delete S.pwg;try{PT().ctl(g.o,'U','o')}catch(e){}}const b=S.pwb;let x=SP0[0],y=SP0[1];if(pwBackOk(b)){x=b.x;y=b.y}if(!drP('bd_hmwf'))fx54('pwout');tele(x,y);try{save()}catch(e){}if(!q)say('ออกจากโลกใบเล็ก กลับมาที่ '+((zoneAt(S.x,S.y)||{}).n||''))}
 const pwEnter=z=>{if(z.id===PWF&&Array.isArray(S.ground)&&S.ground.some(a=>a&&a.x===S.x&&a.y===S.y))return false;/* มีของตกให้เก็บก่อน */const near=W.filter(q=>q.pw&&q.z===z.id&&dist(S,q)<=((q.pwout||q.pwdoor||q.pwback)?1.5:2)).sort((a,b)=>dist(S,a)-dist(S,b));const w=near[0];if(!w)return false;
  if(w.pwout){pwLeave();return true}
  if(w.pwhut){if(!drP('bd_hmw'))fx54('pwhutin');tele(PEX[0],PEX[1]-1,0);say('เข้ากระท่อมไม้ไผ่แล้ว มี '+PWR.map(a=>a[1]).join(' '));return true}
  if(w.pwhutout){if(!drP('bd_hmw'))fx54('hmdoor');pwSize(curL()||1);tele(PHUT[0],PHUT[1]+2,4);say('ออกมาที่ทุ่งปราณหน้ากระท่อม');return true}
  if(w.pwspr){const l=cdLeft('pwspr',180000);if(l){say('ตาน้ำวิญญาณยังไม่เต็ม ดื่มได้อีกใน '+tm(l));return true}S.hp=mhp();S.qi=mqi();cdSet('pwspr');fx54('pwdrink');say('ดื่มน้ำวิญญาณ เย็นชื่นใจ เลือดและลมปราณเต็ม');return true}
  if(w.pwduel){pwDuelMenu();return true}
  if(w.pwact){try{if(window.__PWACTE)window.__PWACTE(w)}catch(e){PW.err++;err('ที่ให้ทำในโลกใบเล็ก',e)}return true}
  if(w.pwhouse){hwDoor(w);return true}
  if(w.pwlm){say(w.n+' '+w.pwlm);return true}
  if(w.pwdoor){const f=W.find(q=>q.z===w.pwdoor&&q.pwr);if(!f){say('ที่นี่ยังไม่พร้อม');return true}if(!drP(w.pwdoor))fx54('hmdoor');tele(f.x,f.y+3,0);const a=PWRN[w.pwr0];say('เข้าสู่'+a[1]+' '+a[2]);return true}
  if(w.pwback){if(!drP(z.id))fx54('hmdoor');tele(w.pwback[0],w.pwback[1],4);say('ออกมาที่ลานกลางโลกใบเล็ก');return true}
  pwRoom(w.pwr);return true};
 window.__PWENTER=z=>{try{return pwZ(z&&z.id)?pwEnter(z):false}catch(e){PW.err++;err('โลกใบเล็ก',e);return true}};
 const localHerbs=()=>{try{const N=window.__NL77,st=S.step|0;return ((N&&N.P)||[]).filter(p=>p&&p.uh&&I[p.uh]&&(+p.min||0)<=st).sort((a,b)=>(+b.min||0)-(+a.min||0)).slice(0,5).map(p=>p.uh)}catch(e){return []}};
 const pwUnits=()=>{const L=[];try{const P=PETAPI9,now=Date.now();if(P){P.pets().forEach(p=>{if(p&&!(p.dt>now))L.push({pet:1,o:p})});(Array.isArray(S.pen)?S.pen:[]).forEach(p=>{if(p&&P.ok(p.k)&&!(p.dt>now))L.push({pet:1,o:p})})}
   const U=window.__UNIT134;if(U)U.list().filter(u=>!u.pet).forEach(u=>L.push(u))}catch(e){PW.err++}return L};
 function pwRoom(r){const a=PWRN[r];if(!a)return;
  if(S.pwg){if(r==='pcore')return say(a[1]+' โลกใบเล็กของ '+S.pwg.n+' ระดับ '+S.pwg.L+' แขกนั่งสมาธิได้แต้มเพิ่ม '+Math.round(PWB(S.pwg.L)*50)+'%');return say(a[1]+' ใช้ได้เฉพาะเจ้าของโลกใบเล็ก')}
  const L=pwLv();if(!L)return say('ที่นี่ไม่ใช่โลกใบเล็กของเจ้า');
  if(r==='pvein'){const h=hm(),dk=dayKey();if(!h.pwv||typeof h.pwv!=='object'||h.pwv.d!==dk)h.pwv={d:dk,n:0};const n=PWV(L),left=n-(Math.floor(+h.pwv.n)||0);if(left<=0)return say(a[1]+' วันนี้เก็บครบ '+n+' สายแล้ว');
   const v1=Math.round(20000*Math.pow(2.2,Math.floor((S.step|0)/5))*2),v=v1*left;h.pwv.n=n;mny('pvein,'+(S.step|0)+','+left+','+dk,()=>{S.gold=(Number(S.gold)||0)+v*100});fx54('pwvein');try{save()}catch(e){}return say('เก็บหินวิญญาณ '+left+' สาย รวม '+priceTxt(v))}
  if(r==='pgard'){const l=cdLeft('pwgard',1800000);if(l)return say(a[1]+' สมุนไพรยังไม่โต เก็บได้อีกใน '+tm(l));const n=PWN(L),got={};
   for(let q=0;q<n;q++)for(let k2=1;k2<=6;k2++)(HERBT[k2]||[]).forEach(b=>{if(k2<5&&Math.random()<.5)return;const c=b[1]+Math.floor(Math.random()*7)+(k2===6?6:0);got[b[0]]=(got[b[0]]||0)+c});
   const lh=localHerbs(),lg={};for(let i=0;i<PWLH(L)&&lh.length;i++){const id=lh[Math.floor(Math.random()*lh.length)];lg[id]=(lg[id]||0)+1}
   itx('pwgr,'+L,()=>{Object.keys(got).forEach(id=>add(id,got[id]));Object.keys(lg).forEach(id=>add(id,lg[id]))});cdSet('pwgard');fx54('pwharv');try{save()}catch(e){}
   return say('เก็บสวนครบ '+n+' แปลง ได้ '+Object.keys(got).map(id=>shortN(id)+' '+got[id]).join(' ')+(Object.keys(lg).length?' สมุนไพรประจำถิ่น '+Object.keys(lg).map(id=>shortN(id)+' '+lg[id]).join(' '):'')+' เก็บได้อีกในครึ่งชั่วโมง')}
  if(r==='pfield'){if(!S.pwg&&pwLv()&&window.__PWROAMM)return window.__PWROAMM(a[1]);const U=pwUnits();if(!U.length)return say(a[1]+' ยังไม่มีสัตว์อสูรหรือคนในสำนัก');
   const T=window.__UNIT134;return menu(a[1]+' '+U.length+' ตัว ได้แต้มครึ่งหนึ่งของเจ้าเมื่อนั่งสมาธิที่นี่',U.map(u=>{const nd=Math.max(1,u.pet?PETAPI9.need(u.o):(T?T.need(u):1)),xp=u.pet?u.o.xp:(+u.o.xp84||0),lv=u.pet?u.o.rm:(T?T.lv(u):0);return{t:(u.pet?'สัตว์อสูร ':(u.o.r==='e'?'ผู้อาวุโส ':'ศิษย์ '))+u.o.n+' '+realmName(lv)+' ความพร้อม '+Math.min(100,Math.floor(xp/nd*100))+'%'}}),{ent:x=>say(x.t,1)})}
  if(r==='pguest')return pwGuestMenu();
  if(r==='pcore'){fx54('pwcore');return readL(a[1]+' ระดับ '+L,['นั่งสมาธิได้แต้มเพิ่ม '+Math.round(PWB(L)*100)+'%','ชีพจรวิญญาณ '+PWV(L)+' สาย สวนสมุนไพร '+PWN(L)+' แปลง','สมุนไพรประจำถิ่นครั้งละ '+PWLH(L)+' ต้น',L<9?'ระดับถัดไป แต้มเพิ่ม '+Math.round(PWB(L+1)*100)+'% ชีพจร '+PWV(L+1)+' สาย สวน '+PWN(L+1)+' แปลง'+(PWLH(L+1)>PWLH(L)?' สมุนไพรครั้งละ '+PWLH(L+1)+' ต้น':''):'ระดับสูงสุดแล้ว'].concat(L<9?['ยกระดับที่ร้านหยกเซียน กด F7 ราคา '+(window.__PRMPRICE?window.__PRMPRICE('pwu'+(L+1)):1490).toLocaleString('en-US')+' หยก']:[],pwFieldTxt(L).split(' / ')))}}
 /* นั่งสมาธิในโลกใบเล็ก: เจ้าของได้ PWB(L) แขกได้ครึ่งหนึ่งตามระดับของเจ้าของ สัตว์อสูรและคนในสำนักได้ครึ่งหนึ่งของที่เจ้าได้ทุก 5 วินาที */
 const medPw183=()=>{if(!inPW())return 0;if(S.pwg)return PWB(+S.pwg.L||1)*.5;const L=pwLv();return L?PWB(L):0};medReg183('pw',()=>S.pwg?'โลกใบเล็กของสหายที่เจ้าเป็นแขก':'โลกใบเล็กระดับ '+pwLv(),medPw183);
 MED183.why.pw=()=>inPW()&&!S.pwg&&!pwLv()?'อยู่ในโลกใบเล็ก แต่ยังไม่ได้โบนัสโลกใบเล็ก เพราะบัญชีนี้ยังไม่มีประตูมิติโลกใบเล็ก และไม่ได้เข้ามาเป็นแขก':'';
 let pwFeedT=0;
 setInterval(()=>{try{if(!S.med||!inPW())return;const sp=typeof spd==='number'&&spd>0?spd:1;
   if(S.pwg){const b=medPw183();medAdd183(medBase()*b*sp,'pw');return}
   const L=pwLv();if(!L)return;const b=medPw183();medAdd183(medBase()*b*sp,'pw');
   const now=Date.now();if(now-pwFeedT<5000)return;const dt=pwFeedT?Math.min(10000,now-pwFeedT):5000;pwFeedT=now;const g=Math.max(1,Math.floor(medBase()*(1+b)*sp*.5*dt/1000));
   const P=PETAPI9,T=window.__UNIT134,up=[];pwUnits().forEach(u=>{try{if(u.pet){if(P&&P.gain(u.o,g)){up.push(u.o.n+' เลื่อนระดับเป็น'+realmName(u.o.rm));if(P.mhp)u.o.hp=P.mhp(u.o)}}else if(T){const r=T.feed(u,g);if(r&&r.up)up.push((u.o.r==='e'?'ผู้อาวุโส ':'ศิษย์ ')+u.o.n+' เลื่อนขั้นเป็น'+realmName(T.lv(u)))}PW.fed++}catch(e){PW.err++}});
   if(up.length){PW.ups+=up.length;fx54('pgset');say(up.join(' และ ')+' จากปราณในโลกใบเล็ก');try{save()}catch(e){}}}catch(e){PW.err++}},1000);
 /* ---------- แขกโลกใบเล็ก (ช่องคำสั่งทีมชนิด U: iL เชิญพร้อมระดับ / a ตอบรับ / o ออก / p ยังอยู่ / n หมดอายุ / f เต็ม) ---------- */
 const pwGs=()=>{const now=Date.now();return Object.keys(PW.g).filter(u=>now-PW.g[u].t<600000)};
 function pwGuestMenu(){const L=pwLv();if(!L||S.pwg)return say('เรือนรับรองแขกใช้ได้เฉพาะเจ้าของโลกใบเล็ก');const M=mates(),now=Date.now(),gs=pwGs();
  const top=[{t:'สร้างป้ายผ่านโลกใบเล็ก 1 ใบ มอบหรือส่งให้ใครก็ได้ คนถือป้ายเข้าโลกใบเล็กของเจ้าได้ทุกเมื่อ แม้เจ้าไม่ออนไลน์ ไม่จำกัดจำนวนคน ป้ายไม่หมด',pass:1},{t:'ยกเลิกป้ายผ่านทุกใบที่เคยสร้าง ป้ายเก่าใช้ไม่ได้อีก คนที่อยู่ข้างในถูกพาออก',revoke:1}];
  menu('เรือนรับรองแขก '+gs.length+' คน'+(M.length?' เลือกลูกทีม หรือสร้างป้ายผ่าน':' สร้างป้ายผ่าน หรือกด T ชวนเข้าทีม'),top.concat(M.map(a=>({t:(PW.g[a.u]?'อยู่ในโลกใบเล็กแล้ว ':PW.out[a.u]&&now-PW.out[a.u]<300000?'เชิญแล้ว รอตอบ ':'เชิญลูกทีม ')+a.n,u:a.u,n:a.n}))),{ent:x=>{if(x.pass)return pwMakePass();if(x.revoke)return pwRevoke();mode='play';if(PW.g[x.u])return say(x.n+' อยู่ในโลกใบเล็กแล้ว');
   try{PT().ctl(x.u,'U','i'+L);PW.out[x.u]=Date.now();fx54('pwguest');say('ส่งคำเชิญถึง '+x.n+' แล้ว เขากด F7 ตอบรับ')}catch(e){PW.err++;say('ส่งคำเชิญไม่สำเร็จ')}}})}
 window.__PWCTL=(from,fn,pl,age)=>{try{if(!isMate(from)&&!(String(pl)==='o'||String(pl)==='p'))return;pl=String(pl||'');
   if(/^i[1-9]$/.test(pl)){if(age>120000)return;PW.inv={from,n:fn,L:+pl[1],t:Date.now()};try{snd18('ring',.6)}catch(e){}return say(fn+' เชิญเจ้าเข้าโลกใบเล็ก กด F7 ตอบรับ',1)}
   if(pl==='a'){if(!pwLv()||S.pwg)return PT().ctl(from,'U','n');if(!(Date.now()-(PW.out[from]||0)<300000))return PT().ctl(from,'U','n');if(pwGs().length>=PW.MAX)return PT().ctl(from,'U','f');delete PW.out[from];PW.g[from]={n:fn,t:Date.now()};fx54('pwguest');return say(fn+' เข้ามาในโลกใบเล็กของเจ้าแล้ว',1)}
   if(pl==='o'){if(PW.g[from]){delete PW.g[from];say(fn+' ออกจากโลกใบเล็กของเจ้าแล้ว',1)}return}
   if(pl==='p'){if(PW.g[from])PW.g[from].t=Date.now();else if(pwLv()&&!S.pwg&&pwGs().length<PW.MAX)PW.g[from]={n:fn,t:Date.now()};/* เจ้าของรีเฟรชแล้วแขกยังอยู่ */return}
   if(pl==='n'||pl==='f'){if(S.pwg&&S.pwg.o===from)pwOut(pl==='f'?'แขกเต็มแล้ว':'คำเชิญหมดอายุ')}}catch(e){PW.err++}};
 function pwAccept(){const v=PW.inv;if(!v||!(Date.now()-v.t<300000))return say('ไม่มีคำเชิญเข้าโลกใบเล็ก หรือคำเชิญหมดอายุแล้ว');if(!isMate(v.from))return say('ผู้เชิญไม่ได้อยู่ทีมเดียวกับเจ้าแล้ว');
  if(S.hgst)return say('เจ้าเป็นแขกในคฤหาสน์ของ '+S.hgst.n+' ออกจากคฤหาสน์ก่อน');if(S.pwg)return say('เจ้าเป็นแขกในโลกใบเล็กของ '+S.pwg.n+' อยู่แล้ว');if(inPW())return say('ออกจากโลกใบเล็กของเจ้าก่อน');if(myHm())return say('ออกจากบ้านของเจ้าก่อน');
  const e=busy();if(e)return say(e);PW.inv=null;const z=zoneAt(S.x,S.y);if(z&&!pwZ(z.id))S.pwb={x:S.x,y:S.y};
  S.pwg={o:v.from,n:String(v.n).slice(0,24),L:Math.max(1,Math.min(9,+v.L||1)),t:Date.now()};try{PT().ctl(v.from,'U','a')}catch(x){}if(!drP('bd_hmwf'))fx54('pwguest');pwArrive();try{save()}catch(x){}
  say('เข้าสู่โลกใบเล็กของ '+S.pwg.n+' ในฐานะแขก ระดับ '+S.pwg.L+' นั่งสมาธิได้แต้มเพิ่ม '+Math.round(PWB(S.pwg.L)*50)+'%')}
 function pwOut(m){const g=S.pwg;if(!g)return;if(inPW()){pwLeave(1);say((m?m+' ':'')+'ออกจากโลกใบเล็กของ '+g.n+' แล้ว')}else{delete S.pwg;try{PT().ctl(g.o,'U','o')}catch(e){}}}
 PW.accept=pwAccept;PW.out9=pwOut;PW.go=pwGo;PW.leave=pwLeave;PW.room=pwRoom;window.__PWACC=()=>PW.inv&&Date.now()-PW.inv.t<300000?PW.inv:null;
 {const ov=window.__HGV;window.__HGV=(v,z)=>{try{if(pwZ(z)){if(!inPW())return false;const id=String(v.id).split('~')[0],pg=typeof v.pg==='string'?v.pg:'';if(S.pwg)return id===S.pwg.o||(!!pg&&pg===S.pwg.o);if(pwLv()){const me=myUid();if(me&&pg===me)return true;const g=PW.g[id];return !!(g&&Date.now()-g.t<600000)}return false}}catch(e){return false}return ov?ov(v,z):false}}/* รอบ 136: แขกบอกเจ้าของผ่านช่อง pg ในตำแหน่งออนไลน์ แขกของเจ้าของเดียวกันเห็นกันเอง */
 setInterval(()=>{try{const g=S.pwg;if(g){if(!inPW()&&!S.hwg){delete S.pwg;try{PT().ctl(g.o,'U','o')}catch(e){}return}if(!g.pass&&!isMate(g.o))return pwOut('ไม่ได้อยู่ทีมเดียวกับเจ้าของแล้ว');if(Date.now()-(PW.pt||0)>60000){PW.pt=Date.now();try{PT().ctl(g.o,'U','p')}catch(e){}}}
   Object.keys(PW.g).forEach(u=>{if(!isMate(u)||Date.now()-PW.g[u].t>600000)delete PW.g[u]})}catch(e){PW.err++}},1000);
 /* ของในกระเป๋า: กด Enter ที่ประตูมิติเข้าโลกใบเล็ก / ห้ามใช้บ้านหรือคฤหาสน์คนอื่นจากในโลกใบเล็ก (กันที่กลับผิดที่) */
 {const ou=useItem;useItem=function(id){try{if(/^pwp_[0-9a-f]{10}_[0-9a-z]{1,4}$/.test(String(id))){mode='play';mn=null;if(!S.inv.some(a=>a&&a.id===id&&a.q>0))return say('ไม่มีป้ายนี้แล้ว');return pwPassGo(id)}if(id==='pw_1'){if(!S.inv.some(a=>a&&a.id==='pw_1'&&a.q>0))return say('ไม่มีประตูมิตินี้แล้ว');mode='play';mn=null;return inPW()&&!S.pwg?say('อยู่ในโลกใบเล็กแล้ว ออกทางประตูมิติ'):pwGo()}
   if(I[id]&&I[id].u==='home'&&inPW()){mode='play';mn=null;return say('อยู่ในโลกใบเล็ก ออกทางประตูมิติก่อน แล้วค่อยกลับบ้าน')}}catch(e){err('ใช้ของ',e)}return ou.apply(this,arguments)}}
 {const og=goHome;goHome=function(){if(inPW())return say('อยู่ในโลกใบเล็ก ออกทางประตูมิติก่อน แล้วค่อยกลับบ้าน');return og.apply(this,arguments)}}

 /* ---------- รอบ 135: โลกใบเล็กเป็นโลกจริง (ผู้พัฒนาสั่ง: มีสัตว์ให้ล่า ป่าไม้ สระน้ำ ทุ่งหญ้ากว้าง กระท่อม บรรยากาศของตัวเอง ปราณหนาแน่น)
    ผู้พัฒนาเลือก: อสูรอ่อนกว่าผู้ล่า / ล่าได้แต้ม หินวิญญาณ เหรียญ ของตก มากกว่าข้างนอก 1.5 เท่า / กว้าง 300 x 300 ก้าว ทุกระดับ +50 ก้าว ระดับ 9 กว้าง 700 ก้าว
    ทุ่ง bd_hmwf ขอบเขตขยายตามระดับ (ของแขกใช้ระดับเจ้าของ) ตะวันตกเป็นป่าวิญญาณ ตะวันออกเฉียงเหนือเป็นสระน้ำวิญญาณ มีลำธารไหลลงสระ กลางทุ่งมีกระท่อมไม้ไผ่ (ห้องเดิมทั้ง 5 อยู่ในกระท่อม)
    อสูรในโลกใบเล็กเกิดในเครื่องของผู้เล่นเอง (เหมือนอสูรทุกที่ในเกม) ชนิดเลือกจากอสูรในเกมที่ขั้นต่ำกว่าผู้ล่า 3 ถึง 10 ขั้น ทุ่งหญ้าตัวอ่อนกว่า ป่าตัวแรงกว่า */
 const PCX=21000,PCY=21000,PHUT=[PCX,PCY+10],PGATE=[PCX,PCY+25],PPOND={c:[PCX+70,PCY-40],r:14},PSPR=[PCX+70,PCY-22];
 const pwHalf=L=>150+25*(Math.max(1,Math.min(9,L))-1);PW.half=pwHalf;
 const curL=()=>S.pwg?Math.max(1,Math.min(9,+S.pwg.L||1)):pwLv();
 if(!Z.some(z=>z.id===PWF))Z.push({id:PWF,n:'ทุ่งปราณในโลกใบเล็ก',r:[PCX-150,PCY-150,PCX+150,PCY+150],b:.3,min:0});
 const FZ=()=>Z.find(z=>z.id===PWF);
 const pwSize=L=>{const z=FZ();if(!z)return;const h=pwHalf(L||1);z.r=[PCX-h,PCY-h,PCX+h,PCY+h]};
 const pwReg=(x,y)=>Math.hypot(x-PPOND.c[0],y-PPOND.c[1])<=45?'pond':x<PCX-50?'forest':'meadow';PW.reg=pwReg;
 W.push({z:PWF,n:'กระท่อมไม้ไผ่กลางทุ่ง (กด Enter เข้า)',x:PHUT[0],y:PHUT[1],pwhut:1,pw:1,rmd:'กระท่อมไม้ไผ่ ข้างในมีประตูลานชีพจร สวนสมุนไพร ทุ่งเลี้ยงอสูร เรือนรับรองแขก และแกนโลก'});
 W.push({z:PWF,n:'ประตูมิติ ออกจากโลกใบเล็ก (ถึงแล้วกด Enter)',x:PGATE[0],y:PGATE[1],pwout:1,pw:1});
 W.push({z:PWF,n:'ตาน้ำวิญญาณริมสระ (กด Enter ดื่ม)',x:PSPR[0],y:PSPR[1],pwspr:1,pw:1,rmd:'น้ำวิญญาณใสเย็น ดื่มแล้วเลือดและลมปราณเต็ม ทุก 3 นาที'});
 [['กลางทุ่งหญ้าปราณ',PCX+40,PCY+60,'ทุ่งหญ้าสูงถึงเข่า ลมพัดหญ้าเป็นระลอก มีอสูรตัวเล็กเดินหากิน'],['ชายป่าวิญญาณ',PCX-55,PCY,'ทางตะวันตกเป็นป่าวิญญาณ ต้นไม้ใหญ่หนาทึบ อสูรในป่าแรงกว่าในทุ่ง'],['ต้นน้ำลำธาร',PCX+40,PCY-140,'ลำธารใสไหลจากขอบโลกทางเหนือ ลงสู่สระน้ำวิญญาณ'],['ริมสระน้ำวิญญาณ',PCX+70,PCY-62,'สระน้ำกว้าง มีกบร้อง ลงไปลุยน้ำได้']].forEach(a=>W.push({z:PWF,n:a[0],x:a[1],y:a[2],pwlm:a[3],pw:1}));
 [['ต้นสนวิญญาณใหญ่',PCX-80,PCY-60],['ต้นสนวิญญาณใหญ่',PCX-110,PCY+30],['ต้นการบูรวิญญาณใหญ่',PCX-70,PCY+90],['ต้นสนพันปีใหญ่',PCX-130,PCY-110],['ต้นหลิวใหญ่ริมสระ',PCX+52,PCY-26]].forEach(a=>W.push({z:PWF,n:a[0],x:a[1],y:a[2],lm:1}));
 try{const AW=window.__ADDWATER;if(AW){AW({id:'pwpond',n:'สระน้ำวิญญาณ',t:'pond',c:PPOND.c.slice(),r:PPOND.r,mud:3,loop:'r_lp_lake_1',R:60,g:.42,frogs:1});
   AW({id:'pwbrook',n:'ลำธารวิญญาณ',t:'stream',w:1.2,mud:1.5,sand:[1],pts:[[PCX+40,PCY-148],[PCX+48,PCY-112],[PCX+57,PCY-80],[PCX+63,PCY-55]],loop:'r_lp_stream_1',R:50,g:.45});
   AW({id:'pwbrook2',n:'ลำธารวิญญาณ',t:'stream',w:1.2,mud:1.5,pts:[[PCX+82,PCY-29],[PCX+104,PCY+10],[PCX+128,PCY+58],[PCX+147,PCY+100]],loop:'r_lp_stream_1',R:50,g:.4})}}catch(e){err('น้ำในโลกใบเล็ก',e)}
 Object.assign(SND,{pwdrink:[['drink',.6,0],['splash',.4,.35],['swell',.35,.7]],pwhutin:[['door',.55,0],['rustle',.35,.15]]});
 try{if(Array.isArray(REG)&&PLA)['pwdrink','pwhutin'].forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('เสียงโลกใบเล็ก',e)}
 /* บรรยากาศ: เสียงพื้นหลังตามที่ยืน พื้นเท้า ดนตรี ห้องก้อง ขอบโลก */
 window.__PWBED=(zid,x,y)=>{if(zid!==PWF)return undefined;const r=pwReg(x,y);return r==='forest'?['r_lp_forestbirds_1',.15,0]:r==='pond'?['r_lp_riverbirds_1',.13,0]:['r_lp_morningbirds_1',.12,0]};
 window.__PWMUS=(zid,x,y)=>zid===PWF?(pwReg(x,y)==='forest'?'bamboo':'valley'):'';
 window.__PWENV=(zid,x,y)=>zid===PWF?(pwReg(x,y)==='forest'?'b':'re'):'';
 window.__PWEDGE=(zid,d)=>zid===PWF?'สุดขอบโลกใบเล็กด้าน'+d+' ม่านปราณขวางไว้ ยกระดับโลกใบเล็กเพื่อขยายพื้นที่':'';
 {const os=window.__HMSURF,on=window.__HMSN;
  window.__HMSURF=(zid,x,y)=>zid===PWF?(pwReg(x,y)==='forest'?'wd':'tg'):zid===PWZ?'shb':os(zid,x,y);
  window.__HMSN=(zid,x,y)=>zid===PWF?(pwReg(x,y)==='forest'?'ใบไม้และรากไม้ในป่าวิญญาณ':'หญ้าสูงในทุ่งปราณ'):zid===PWZ?'พื้นไม้ไผ่ในกระท่อม':on(zid,x,y)}
 /* อสูร: เลือกชนิดที่อ่อนกว่าผู้ล่า เกิดในเครื่องเราเอง จำนวนตามพื้นที่ */
 const pwRk=k=>{const m=MRM[k];if(m!=null)return m;const d=MD[k];return Math.max(0,((d&&d.lv)||1)-1)};
 const pwPool=()=>{const P=new Set();Z.forEach(z=>{if(z.mj||z.sw||/^bd_/.test(String(z.id)))return;/* รอบ 137: เฉพาะแผนที่ถาวร ทุกเครื่องได้ชุดเดียวกัน */if(Array.isArray(z.mons))z.mons.forEach(k=>{if(MD[k]&&!isBossK(k)&&!MD[k].boss)P.add(k)})});return [...P]};
 const pwKinds=st=>{const P=pwPool();let L=P.filter(k=>{const r=pwRk(k);return r>=st-10&&r<=st-3});if(L.length<2)L=P.filter(k=>pwRk(k)<Math.max(1,st)).sort((a,b)=>pwRk(b)-pwRk(a)||String(a).localeCompare(String(b))).slice(0,3);if(!L.length)L=P.sort((a,b)=>pwRk(a)-pwRk(b)||String(a).localeCompare(String(b))).slice(0,2);
  L.sort((a,b)=>pwRk(a)-pwRk(b)||String(a).localeCompare(String(b)));const h=Math.max(1,Math.ceil(L.length/2));return{all:L,meadow:L.slice(0,h),forest:L.length>1?L.slice(L.length-h):L}};PW.kinds=pwKinds;
 /* รอบ 137: ลานประลองกลางทุ่ง (ตะวันออกของกระท่อม) อสูรไม่เกิดและไม่เดินเข้า */
 const PAB=[PCX+18,PCY-2,PCX+38,PCY+18];PW.PAB=PAB;window.__PWPAB=PAB;
 const inPAB=(x,y,g)=>{g=g||0;return x>=PAB[0]-g&&x<=PAB[2]+g&&y>=PAB[1]-g&&y<=PAB[3]+g};PW.inPAB=inPAB;
 const pwBad=(x,y)=>Math.hypot(x-PHUT[0],y-PHUT[1])<28||Math.hypot(x-PGATE[0],y-PGATE[1])<28||Math.hypot(x-PSPR[0],y-PSPR[1])<10||Math.hypot(x-PPOND.c[0],y-PPOND.c[1])<PPOND.r+5||inPAB(x,y,8)||(window.__PWACTBAD?window.__PWACTBAD(x,y):false)||solidAt(x,y);
 const pwFree=(z)=>{for(let t=0;t<200;t++){const x=z.r[0]+3+Math.floor(Math.random()*(z.r[2]-z.r[0]-5)),y=z.r[1]+3+Math.floor(Math.random()*(z.r[3]-z.r[1]-5));if(!pwBad(x,y))return[x,y]}return null};
 /* รอบ 137: อสูรตัวเดียวกันทุกเครื่อง (ผู้พัฒนาเลือก) ตำแหน่งและชนิดของช่องที่ i คิดจากสุ่มแบบมีเมล็ด (เจ้าของโลก ระดับโลก ขั้นของเจ้าของบนเซิร์ฟเวอร์ pwpass s)
    เลือดและการตายใช้ระบบเลือดบอสร่วม (bossdmg) ทุกคนที่ตีได้รางวัลเต็ม ไม่มีข้อมูลเจ้าของ = อสูรในเครื่องตัวเองแบบเดิม */
 const h32=str=>{let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0};
 const rngOf=str=>{let a=h32(str)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};PW.rngOf=rngOf;
 const pwShared=()=>{try{if(!M9())return null;const o=S.pwg?S.pwg.o:myUid();if(!o)return null;const h=hOfC(o);const r=h&&PASS9.rec[h];
   if(!r||r.u!==o||!Number.isInteger(r.s))return null;const L=curL();if(!L)return null;return{key:h.slice(0,8),s:r.s,L}}catch(e){return null}};PW.shared=pwShared;
 const pwSlots=(z,sh)=>{const K=pwKinds(sh.s);if(!K.all.length)return[];const want=Math.min(200,Math.round((z.r[2]-z.r[0])*(z.r[3]-z.r[1])/1100)),out=[];
  for(let i=0;i<want;i++){const R=rngOf(sh.key+'|'+sh.L+'|'+i);let c=null;for(let t=0;t<200;t++){const x=z.r[0]+3+Math.floor(R()*(z.r[2]-z.r[0]-5)),y=z.r[1]+3+Math.floor(R()*(z.r[3]-z.r[1]-5));if(!pwBad(x,y)){c=[x,y];break}}if(!c)continue;
   const reg=pwReg(c[0],c[1]),KL=reg==='forest'?K.forest:K.meadow,k=KL[Math.floor(R()*KL.length)];if(!MD[k])continue;
   out.push({i,c,k,bid:('w'+sh.key+'_'+sh.L+'_'+sh.s+'_'+i+'_'+k).replace(/[^A-Za-z0-9_-]/g,'').slice(0,40)})}return out};PW.slots=pwSlots;
 const BSF=['myd','wd','shr','bsv','kb','sdie','_dd','_nb','lw','bornS','_kd','myT','myZ'];
 const pwReset=(m,sl)=>{BSF.forEach(f=>{delete m[f]});m.k=sl.k;m.home=sl.c.slice();m.bid=sl.bid;m.pws=1;m.pwsi=sl.i;m.pwoff=0;m.ag=0;m.hp=0;m.dead=Date.now()-3600000;if(m.ai)m.ai.st='dead';try{if(target===m)target=null}catch(e){}};
 const OFF=8.64e15;
 function pwPop(){const z=FZ(),L=curL();if(!z||!L)return 0;pwSize(L);const sh=pwShared();
  if(sh){const SL=pwSlots(z,sh);if(SL.length){const by={},used=new Set(),need=new Set(SL.map(a=>a.bid));MS.forEach(m=>{if(m&&m.pw&&!m.pwb&&m.bid)by[m.bid]=m});
    const spare=MS.filter(m=>m&&m.pw&&!m.pwb&&!(m.bid&&need.has(m.bid)));let si=0;
    SL.forEach(sl=>{let m=by[sl.bid];if(m){used.add(m);if(m.pwoff){m.pwoff=0;m.dead=Date.now()-3600000;m.hp=0;if(m.ai)m.ai.st='dead'}return}
     m=spare[si++];if(m)pwReset(m,sl);else{spawn(z,sl.k,sl.c[0],sl.c[1]);m=MS[MS.length-1];m.pw=1;m.pws=1;m.bid=sl.bid;m.pwsi=sl.i}used.add(m)});
    MS.forEach(m=>{if(m&&m.pw&&!m.pwb&&!used.has(m)&&!m.pwoff){m.pwoff=1;m.dead=OFF;m.hp=0;if(m.ai)m.ai.st='dead';try{if(target===m)target=null}catch(e){}}});
    PW.mode='shared';PW.sig=sh.key+'_'+sh.L+'_'+sh.s;PW.pop=MS.filter(m=>m&&m.pw&&!m.pwb&&!m.pwoff).length;return PW.pop}}
  PW.mode='local';PW.sig='local';MS.forEach(m=>{if(m&&m.pw&&!m.pwb&&m.pws){BSF.forEach(f=>{delete m[f]});delete m.bid;m.pws=0}});
  const K=pwKinds(S.step|0);if(!K.all.length)return 0;
  const want=Math.min(200,Math.round((z.r[2]-z.r[0])*(z.r[3]-z.r[1])/1100));let act=0;
  const tOK=m=>{try{const R=HOOK.aiTerr&&HOOK.aiTerr(m);return !Array.isArray(R)||R.some(r=>m.x>=r[0]&&m.x<=r[2]&&m.y>=r[1]&&m.y<=r[3])}catch(e){return true}};
  MS.forEach(m=>{if(!m||!m.pw||m.pwb)return;const inR=Array.isArray(m.home)&&zIn(z,m.home[0],m.home[1])&&(!!m.dead||tOK(m))/* รอบ 183: เขตเล็กลง ตัวที่ยังยืนอยู่นอกอาณาเขตใหม่ก็ย้ายเข้าด้วย */;
   if(act<want){act++;if(!inR){const c=pwFree(z);if(!c){m.pwoff=1;m.dead=OFF;m.hp=0;act--;return}m.home=c;if(HOOK.aiMove)HOOK.aiMove(m,c[0],c[1]);else{m.x=c[0];m.y=c[1]}}if(m.pwoff){m.pwoff=0;m.dead=Date.now()-3600000;m.hp=0}}
   else if(!m.pwoff){m.pwoff=1;m.dead=OFF;m.hp=0;if(m.ai)m.ai.st='dead'}});
  for(;act<want;act++){const c=pwFree(z);if(!c)break;const reg=pwReg(c[0],c[1]),KL=reg==='forest'?K.forest:K.meadow;spawn(z,KL[Math.floor(Math.random()*KL.length)],c[0],c[1]);const m=MS[MS.length-1];m.pw=1}
  MS.forEach(m=>{if(!m||!m.pw||m.pwb||m.pwoff)return;const reg=pwReg(m.home[0],m.home[1]),KL=reg==='forest'?K.forest:K.meadow;if(!KL.includes(m.k)){m.k=KL[Math.floor(Math.random()*KL.length)];if(!m.dead){m.hp=MD[m.k].hp;m.ag=0;try{if(HOOK.aiReset)HOOK.aiReset(m,'โลกใบเล็กเปลี่ยนชนิดอสูร')}catch(e){}}}});
  PW.pop=MS.filter(m=>m&&m.pw&&!m.pwb&&!m.pwoff).length;return PW.pop}
 PW.popf=pwPop;
 setInterval(()=>{try{const z=zoneAt(S.x,S.y);if(!z||z.id!==PWF)return;const sh=pwShared(),sg=sh?sh.key+'_'+sh.L+'_'+sh.s:'local';if(sg!==PW.sig)PW.popf()}catch(e){PW.err++}},3000);/* รอบ 137: ข้อมูลเจ้าของมาถึงหรือเปลี่ยน จัดอสูรใหม่ทันที */
 setInterval(()=>{try{const z=zoneAt(S.x,S.y);if(z&&pwZ(z.id))PW.popf();else{const f=FZ(),L=curL();if(f&&L&&!(z&&pwZ(z.id)))pwSize(L)}}catch(e){PW.err++}},30000);
 /* ล่าในโลกใบเล็ก: ได้เพิ่มอีกครึ่งหนึ่ง (รวมเป็น 1.5 เท่า) แต้ม หินวิญญาณ เหรียญ ของตก */
 /* รอบ 146 (ผู้บงการแจ้งว่าเดินไปตรงไหนก็มีแต่เหรียญทอง): เดิมของส่วนเพิ่มวางลงพื้นใต้เท้าเจ้า หลังจากตัวเก็บของอัตโนมัติ (autoLoot ใน kill) ทำงานไปแล้ว
    จึงค้างเป็นกองทุกครั้งที่มีอสูรตาย รวมถึงตัวที่สัตว์อสูรเดินเล่น ศิษย์ และผู้อาวุโสฆ่าที่ไหนก็ได้ในทุ่ง แก้: ส่วนเพิ่มเข้าตัวเจ้าโดยตรง จำนวนเท่าเดิม ไม่วางลงพื้นอีก */
 KILLH.push(m=>{if(!m||!m.pw||!MD[m.k])return;const d=MD[m.k],rr=a=>a[0]+Math.floor(Math.random()*(a[1]-a[0]+1)),okN=v=>Number.isFinite(v)&&v>0&&v<1e12;
  const bx=Math.max(1,Math.round((+d.xp||0)*.5));xpg('kpw,'+m.k,()=>{S.exp+=bx});let sh=0;if(d.sh)sh=rr(d.sh);if(d.lo)sh=100*(Array.isArray(d.lo)?rr(d.lo):d.lo);sh=Math.round(sh*.5);if(okN(sh))mny('pwkg,'+m.k,()=>{S.gold=(Number(S.gold)||0)+sh});
  const cr=COIN[m.k];if(cr){const c=Math.round(rr(cr)*.5);if(okN(c))mny('pwkc,'+m.k,()=>{S.coin=(Number(S.coin)||0)+c})}(d.it||[]).forEach(i=>{if(I[i]&&Math.random()<.5)add(i,1,'pwki,'+m.k)});PW.kb=(PW.kb|0)+1;PW.kx=(PW.kx|0)+bx});
 /* รอบ 146: ตัวซ่อม กองของที่ค้างบนพื้นในโลกใบเล็กจากเซฟเก่า (ไม่ใช่ของที่เจ้าทิ้งเอง) เก็บเข้าตัวให้ครั้งเดียว ตรวจของด้วย takeGround เดิม ของเสียทิ้งพร้อมบันทึกบั๊ก */
 const pwLeft=()=>Array.isArray(S.ground)?S.ground.filter(a=>{if(!a||a.mine||!Number.isFinite(a.x)||!Number.isFinite(a.y))return false;const z=zoneAt(a.x,a.y);return !!z&&pwZ(z.id)}):[];PW.gleft=pwLeft;
 const pwSweep=()=>{try{PW.gswT=Date.now();if(!(S.hp>0))return 0;const L=pwLeft();if(!L.length)return 0;const c0=Number(S.coin)||0,g0=Number(S.gold)||0,o=[];let n=0,it=0;
   HOOK.lq=(HOOK.lq|0)+1;try{L.forEach(a=>{const isIt=a.coin==null&&a.gold==null;if(takeGround(a,o)){n++;if(isIt)it++}})}finally{HOOK.lq=Math.max(0,(HOOK.lq|0)-1)}PW.gsw=(PW.gsw|0)+n;
   if(n){const dc=Math.round((Number(S.coin)||0)-c0),dg=Math.round((Number(S.gold)||0)-g0);say('เก็บของที่ตกบนพื้น '+n+' กองให้แล้ว'+(dc>0?' เหรียญทอง '+dc.toLocaleString('en-US'):'')+(dg>0?' หินต่ำ '+(dg/100).toFixed(2)+' ก้อน':'')+(it>0?' ของอื่น '+it+' กอง':''));try{save()}catch(e){}}return n}catch(e){PW.err++;return 0}};PW.gsweep=pwSweep;
 setInterval(pwSweep,5000);/* รอบ 148: ข่าวของรอบ 145 ถึง 147 ย้ายไปต่อท้ายข่าวรอบ 144 (ต้องเป็นข่าวล่าสุด และมีคู่มือ gd) */
 CHK.push(()=>{const o=[];try{const n=pwLeft().length;if(n&&Date.now()-(PW.gswT||0)>12000)o.push('โลกใบเล็ก: ของตกค้างบนพื้น '+n+' กอง ตัวเก็บไม่ทำงาน')}catch(e){o.push('โลกใบเล็ก: ตรวจของตกค้างไม่ได้ '+e.message)}return o});
 const pwArrive=()=>{const L=curL();pwSize(L||1);tele(PGATE[0],PGATE[1]-1,0);try{PW.popf()}catch(e){PW.err++}};PW.arrive=pwArrive;
 const pwFieldTxt=L=>'กว้าง '+(pwHalf(L)*2)+' ก้าว กระท่อมไม้ไผ่อยู่ทางเหนือของประตู 14 ก้าว / ในกระท่อมมีลานชีพจร สวนสมุนไพร ทุ่งเลี้ยงอสูร เรือนรับรองแขก และแกนโลก / ทางตะวันตกเป็นป่าวิญญาณ อสูรแรงกว่า มีสายแร่และต้นผลวิญญาณ / ทางตะวันออกเฉียงเหนือเป็นสระน้ำวิญญาณ มีตาน้ำให้ดื่ม / ทุ่งหญ้ามีอสูรที่อ่อนกว่าเจ้า ล่าได้มากกว่าข้างนอกครึ่งหนึ่ง / ทางตะวันออกของกระท่อมคือลานประลอง / บ่อแช่น้ำวิญญาณ อสูรไม่ตีคนในบ่อ และมีบ่อตกปลา / สู้ผู้เล่นได้ถ้าเปิดโหมดสู้ทั้งสองฝ่าย ตายแล้วฟื้นที่ประตูมิติ';

 /* ---------- รอบ 140 (ผู้พัฒนาสั่ง): ที่ให้ทำในโลกใบเล็ก บ่อแช่น้ำวิญญาณ บ่อตกปลา สายแร่ ต้นผลวิญญาณ
    ทุกคนในโลก (เจ้าของและแขก) ใช้ได้ เวลารอของแต่ละคนเก็บใน hm().cd ได้ 1.5 เท่าของข้างนอก เหมือนล่าอสูรในโลกนี้
    บ่อแช่: ยืนในบ่อฟื้นเลือดและลมปราณ 5% ต่อวินาที นั่งสมาธิในบ่อได้เพิ่มอีก 25% ของโบนัสโลก (แขกครึ่งหนึ่ง)
    ตกปลา: ต้องมีคันเบ็ด รอ 4 ถึง 8 วินาที ได้ปลาชุดเดียวกับข้างนอก (ปลาหายากออกบ่อยขึ้น 1.5 เท่า) บวกปลาเฉพาะโลกใบเล็ก 2 ชนิด ครึ่งหนึ่งได้ปลาเพิ่มอีกตัว
    สายแร่: ของเท่าสายแร่ดินแดนใจกลาง (OREY) x1.5 ตามขั้นใหญ่ของผู้ขุด รอ 20 นาทีต่อสาย / ต้นผลวิญญาณ: แต้มฝึกฝนเท่านั่งสมาธิธรรมดา 15 นาที x1.5 รอ 30 นาทีต่อต้น
    จำนวนสายแร่และต้นผลตามระดับโลก ระดับ 1-3 อย่างละ 3 / 4-6 อย่างละ 4 / 7-9 อย่างละ 5 ตำแหน่งอยู่ในเขตระดับ 1 ทั้งหมด
    ตำแหน่งมีที่สำรอง บ้านในโลกนั้นทับที่ไหน ย้ายไปที่ถัดไป (บ้านใหญ่สุด 19 x 11 ช่อง ที่สำรองห่างกันเกิน 30 ก้าว) อสูรไม่เกิดบนทุกจุดทุกที่สำรอง (ทุกเครื่องได้อสูรชุดเดียวกัน) ---------- */
 const PA={err:0,soakIn:false,cast:null,busy:0,sig:'',n:0,sx:0};PW.act=PA;
 const ASOAK={r:4,c:[[PCX+60,PCY+50],[PCX-20,PCY-60],[PCX+100,PCY+110]]},AFISH={r:6,c:[[PCX-30,PCY+60],[PCX+10,PCY-75],[PCX+95,PCY-110]]};
 const AVEIN=[[PCX-70,PCY-100],[PCX-100,PCY-20],[PCX-125,PCY+60],[PCX-85,PCY+125],[PCX-140,PCY-60],[PCX-60,PCY+40],[PCX-115,PCY-140]];
 const ATREE=[[PCX-65,PCY-30],[PCX-95,PCY+95],[PCX-140,PCY+10],[PCX-100,PCY-75],[PCX-75,PCY+60],[PCX-60,PCY-130],[PCX-130,PCY+130]];
 const nAct=L=>3+Math.floor((Math.max(1,Math.min(9,L||1))-1)/3);PA.nAct=nAct;
 Object.assign(PA,{ASOAK,AFISH,AVEIN,ATREE});
 window.__PWACTBAD=(x,y)=>{for(const c of ASOAK.c)if(Math.hypot(x-c[0],y-c[1])<ASOAK.r+6)return true;for(const c of AFISH.c)if(Math.hypot(x-c[0],y-c[1])<AFISH.r+6)return true;
  for(const c of AVEIN)if(Math.hypot(x-c[0],y-c[1])<6)return true;for(const c of ATREE)if(Math.hypot(x-c[0],y-c[1])<6)return true;return false};
 const WSOAK={id:'pwsoak',n:'บ่อแช่น้ำวิญญาณ',t:'pond',c:ASOAK.c[0].slice(),r:ASOAK.r,mud:1,loop:'r_lp_waterflow_1',R:25,g:.3},WFISH={id:'pwfishp',n:'บ่อตกปลาวิญญาณ',t:'pond',c:AFISH.c[0].slice(),r:AFISH.r,mud:2,loop:'r_lp_lake_1',R:35,g:.3,frogs:1};
 try{const AW=window.__ADDWATER;if(AW){AW(WSOAK);AW(WFISH)}}catch(e){err('บ่อในโลกใบเล็ก',e)}
 const wBB=f=>{const m=(f.mud||0)+1;f.bb=[f.c[0]-f.r-m,f.c[1]-f.r-m,f.c[0]+f.r+m,f.c[1]+f.r+m]};
 const hBox=()=>{try{return SOLID.find(q=>q&&q.pwh)||null}catch(e){return null}};
 const hHit=(b,x,y,m)=>!!b&&x>=b.x0-m&&x<=b.x1+m&&y>=b.y0-m&&y<=b.y1+m;
 const actLay=()=>{try{const L=curL()||1,b=hBox(),sg=L+'|'+(b?[b.x0,b.y0,b.x1,b.y1].join(','):'');if(sg===PA.sig)return;PA.sig=sg;
   for(let i=W.length-1;i>=0;i--)if(W[i].pwlay)W.splice(i,1);
   const pick=(A,r)=>A.c.find(c=>!hHit(b,c[0],c[1],r+4))||A.c[A.c.length-1];
   const sc=pick(ASOAK,ASOAK.r),fc=pick(AFISH,AFISH.r);WSOAK.c=sc.slice();wBB(WSOAK);WFISH.c=fc.slice();wBB(WFISH);
   W.push({z:PWF,n:'บ่อแช่น้ำวิญญาณ (เดินลงไปยืนในบ่อ)',x:sc[0],y:sc[1],pw:1,pwlay:1,pwact:'soak',rmd:'บ่อน้ำอุ่นวิญญาณ ยืนในบ่อเลือดและลมปราณฟื้นเร็ว นั่งสมาธิในบ่อ (กด Z) ได้แต้มฝึกฝนเพิ่ม ในบ่อเป็นเขตปลอดภัย อสูรไม่ตี'});
   W.push({z:PWF,n:'ริมบ่อตกปลาวิญญาณ (กด Enter ตกปลา)',x:fc[0],y:fc[1]+AFISH.r+1,pw:1,pwlay:1,pwact:'fish',rmd:'บ่อปลาน้ำใส มีปลาของโลกใบเล็กที่ข้างนอกไม่มี ต้องมีคันเบ็ด'});
   const n=nAct(L);let k=0;for(let i=0;i<AVEIN.length&&k<n;i++){const c=AVEIN[i];if(hHit(b,c[0],c[1],3))continue;k++;W.push({z:PWF,n:'สายแร่วิญญาณที่ '+k+' (กด Enter ขุด)',x:c[0],y:c[1],pw:1,pwlay:1,pwact:'ore',ai:i,rmd:'หินผาในป่ามีสายแร่ปราณแทรก ขุดได้แร่และหินวิญญาณ'})}
   k=0;for(let i=0;i<ATREE.length&&k<n;i++){const c=ATREE[i];if(hHit(b,c[0],c[1],3))continue;k++;W.push({z:PWF,n:'ต้นผลวิญญาณต้นที่ '+k+' (กด Enter เก็บผล)',x:c[0],y:c[1],pw:1,pwlay:1,pwact:'fruit',ai:i,rmd:'ต้นไม้ใหญ่ออกผลสีทองเรืองแสง กินแล้วได้แต้มฝึกฝน'})}
   PA.n++}catch(e){PA.err++}};PA.lay=actLay;actLay();
 setInterval(actLay,1000);
 /* ของใหม่: ปลาเฉพาะโลกใบเล็ก */
 I.pwfish1={n:'ปลาเกล็ดปราณ',u:'m'};I.pwfish2={n:'ปลาหยกวิญญาณ',u:'m'};LV.pwfish1=0;LV.pwfish2=0;SELLP.pwfish1=1500;SELLP.pwfish2=6000;
 MUSE.pwfish1=MUSE.pwfish2='ปลาที่มีเฉพาะในบ่อตกปลาของโลกใบเล็ก ขายได้ที่ผู้แลกเงิน';
 IDESC.pwfish1='ปลาเกล็ดปราณ เกล็ดเรืองแสงปราณจาง ตกได้เฉพาะบ่อตกปลาในโลกใบเล็ก ขายได้ที่ผู้แลกเงิน ชิ้นละ 1,500 เหรียญ';
 IDESC.pwfish2='ปลาหยกวิญญาณ ตัวใสดั่งหยก หายากมาก ตกได้เฉพาะบ่อตกปลาในโลกใบเล็ก ขายได้ที่ผู้แลกเงิน ชิ้นละ 6,000 เหรียญ';
 Object.assign(SND,{pwsoak:[['splash',.55,0],['swell',.4,.3]],pwsoakout:[['wade',.55,0],['wade',.4,.35]]/* รอบ 188: ก้าวขึ้นจากบ่อแช่ น้ำกระเซ็นจริง */,pwcast:[['swish',.45,0],['plop',.5,.45]],pwcatch:(EXT188.sets.fishflop>0?[['splash',.5,0],['fishflop',.6,.4],['pickup',.5,1.25]]:[['splash',.5,0],['pickup',.55,.35]])/* รอบ 188: ปลาดิ้นจริงหลังน้ำกระเซ็น */,
  pwmine:(EXT188.sets.mine>0?[['mine',.7,0],['mine',.65,.3],['mine',.7,.6],['mine',.65,.9],['mine',.75,1.2]]:[['impactMetal_light_000',.7,0],['impactMetal_light_001',.65,.3],['impactMetal_light_002',.7,.6],['impactMetal_light_003',.65,.9],['impactMetal_light_004',.75,1.2]])/* รอบ 188: ขุดสายแร่เป็นเสียงหินกระทบกันจริง ไม่มีชุดเสียงเสริมใช้เสียงเดิม */,pwfruit:[['rustle',.55,0],['pickup',.5,.35],['swell',.35,.6]]});
 try{if(Array.isArray(REG)&&PLA)['pwsoak','pwsoakout','pwcast','pwcatch','pwmine','pwfruit'].forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('เสียงที่ให้ทำในโลกใบเล็ก',e)}
 const cntI=id=>{try{return (S.inv.find(a=>a.id===id)||{q:0}).q|0}catch(e){return 0}};
 const FW=[['fish1',40],['fish2',28],['fish3',16],['fish4',9],['fish5',5],['fish6',2]];/* เท่ากับตาราง FISH ของคนตกปลาข้างนอก */
 const fishRoll=()=>{const st=S.step|0,L=FW.filter(a=>I[a[0]]).map((a,i)=>[a[0],a[1]*(i>=3?(1+st/8)*1.5:1)]).concat([['pwfish1',12],['pwfish2',3]]);let r=Math.random()*L.reduce((a,b)=>a+b[1],0);for(const a of L){r-=a[1];if(r<=0)return a[0]}return L[0][0]};PA.fishRoll=fishRoll;
 const inFld2=()=>{const z=zoneAt(S.x,S.y);return !!z&&z.id===PWF};
 const OREQ=[[['rock',2],['ore',2]],[['ore',3],['rock',2]],[['gold_ore',3]],[['gold_ore',5]],[['gold_ore',8]],[['gold_ore',12]]];/* เท่ากับสายแร่ดินแดนใจกลาง */
 const STT=[['sm',10],['sm',60],['sh',3],['sh',15],['sh',60],['sh',240]];/* เท่ากับหินวิญญาณจากสายแร่ดินแดนใจกลาง */
 const pwTier=()=>Math.max(0,Math.min(5,Math.floor((S.step|0)/10)));
 const actE=w=>{const k=w.pwact;
  if(k==='soak')return say('บ่อแช่น้ำวิญญาณ ยืนในบ่อ เลือดและลมปราณฟื้นวินาทีละ 5% นั่งสมาธิได้แต้มเพิ่มอีก '+soakPct()+'% อสูรไม่ตีคนในบ่อ');
  if(k==='fish'){if(PA.cast)return say('เบ็ดอยู่ในน้ำแล้ว รอสักครู่');if(cntI('rod')<1)return say('ต้องมีคันเบ็ดก่อน ซื้อที่ลุงตกปลา 10 หินต่ำ');
   const x0=S.x,y0=S.y;fx54('pwcast');say('ทิ้งเบ็ดลงบ่อตกปลาวิญญาณ รอปลากิน อย่าเดินห่างเกิน 6 ก้าว');
   PA.cast=setTimeout(()=>{PA.cast=null;try{if(!inFld2()||Math.hypot(S.x-x0,S.y-y0)>6)return say('เจ้าเดินห่างเกินไป เบ็ดหลุด ไม่ได้ปลา');const a=fishRoll();add(a,1,'fcat');let t='ได้ปลา '+I[a].n;
     if(Math.random()<.5){const b=fishRoll();add(b,1,'fcat');t+=' และติดมาอีกตัว '+I[b].n}fx54('pwcatch');try{save()}catch(e){}say(t+' จากบ่อตกปลาวิญญาณ')}catch(e){PA.err++}},4000+Math.floor(Math.random()*4001));return}
  if(k==='ore'){const ck='pwore'+w.ai,l=cdLeft(ck,1200000);if(l)return say(w.n.replace(/ \(.*$/,'')+' เพิ่งขุดไป ขุดได้อีกใน '+tm(l));if(PA.busy)return;PA.busy=1;const x0=S.x,y0=S.y;
   fx54('pwmine');say('เหวี่ยงจอบขุดสายแร่วิญญาณ');setTimeout(()=>{PA.busy=0;try{if(!inFld2()||Math.hypot(S.x-x0,S.y-y0)>3)return say('เจ้าเดินออกจากสายแร่ ขุดไม่เสร็จ');if(cdLeft(ck,1200000))return;cdSet(ck);
     const t=pwTier(),L=OREQ[t].map(a=>{if(!I[a[0]])return '';const q=Math.round((a[1]+Math.floor(Math.random()*2))*1.5);add(a[0],q,'poro,'+t);return I[a[0]].n+' '+q}).filter(Boolean);
     let x='';if(Math.random()<.35){const T2=STT[t],n=Math.max(1,Math.round(T2[1]*.45));mny('pore,'+t,()=>{S[T2[0]]=Math.max(0,Math.floor(Number(S[T2[0]])||0))+n});x=' และพบหินวิญญาณดิบ '+n+' '+(T2[0]==='sm'?'หินกลาง':'หินสูง')}
     try{save()}catch(e){}say('ขุดสายแร่วิญญาณได้ '+L.join(' ')+x)}catch(e){PA.err++}},1500);return}
  if(k==='fruit'){const ck='pwfru'+w.ai,l=cdLeft(ck,1800000);if(l)return say(w.n.replace(/ \(.*$/,'')+' ยังไม่ออกผล เก็บได้อีกใน '+tm(l));cdSet(ck);
   const v=Math.max(1,Math.round(medBase()*900*1.5));xpg('pwfx,'+S.step,()=>{S.exp+=v});fx54('pwfruit');try{save()}catch(e){}return say('เด็ดผลวิญญาณสีทองกินทันที หวานชุ่มคอ ได้แต้มฝึกฝน '+F(v))}
  say(w.n)};window.__PWACTE=actE;
 const soakPct=()=>{const L=curL()||1;return Math.round(PWB(L)*25*(S.pwg?.5:1))};
 const inSoak=()=>inFld2()&&Math.hypot(S.x-WSOAK.c[0],S.y-WSOAK.c[1])<=WSOAK.r;PA.inSoak=inSoak;PA.WSOAK=WSOAK;PWSAFE187=(zid,x,y)=>{try{return zid===PWF&&Number.isFinite(+x)&&Number.isFinite(+y)&&Math.hypot(x-WSOAK.c[0],y-WSOAK.c[1])<=WSOAK.r}catch(e){return false}};PA.safe187=PWSAFE187;/* รอบ 187: บ่อแช่เป็นเขตปลอดภัย safeAt9 เรียกตัวนี้ รัศมีเดียวกับ inSoak ตำแหน่งบ่อเดียวกับที่ได้ยินเสียงน้ำ */const medSoak183=()=>{if(!inSoak()||!(S.hp>0))return 0;return PWB(curL()||1)*.25*(S.pwg?.5:1)};medReg183('soak','บ่อแช่น้ำวิญญาณ',medSoak183);
 setInterval(()=>{try{const a=inSoak();if(a!==PA.soakIn){PA.soakIn=a;if(a){fx54('pwsoak');say('ลงแช่บ่อน้ำวิญญาณแล้ว เลือดและลมปราณฟื้นเร็ว นั่งสมาธิได้แต้มเพิ่มอีก '+soakPct()+'%')}else{try{if(inFld2()&&Math.hypot(S.x-WSOAK.c[0],S.y-WSOAK.c[1])<=WSOAK.r+4)fx54('pwsoakout')}catch(e){}say('ขึ้นจากบ่อแช่น้ำวิญญาณ พ้นเขตปลอดภัยแล้ว อสูรโจมตีเจ้าได้อีก')}}
   if(!a||!(S.hp>0))return;S.hp=Math.min(mhp(),S.hp+mhp()*.05);S.qi=Math.min(mqi(),S.qi+mqi()*.05);
   if(S.med){const sp=typeof spd==='number'&&spd>0?spd:1,g=medBase()*medSoak183()*sp;if(Number.isFinite(g)&&g>0){medAdd183(g,'soak');PA.sx+=g}}}catch(e){PA.err++}},1000);
 /* ---------- รอบ 141 (ผู้พัฒนาสั่ง): หีบของขวัญประจำวัน และราชันอสูรประจำโลก
    หีบ: ในกระท่อม เจ้าของรับวันละครั้ง (dayKey) หินวิญญาณเท่าชีพจร 2 สาย + ยาเร่งปราณ 1 ชม. 1 ยาคืนกำลัง 2 หินหลอมเสริมโชค 1 / ระดับ 5 ขึ้นไป + หินหลอมรักษาวัตถุดิบ 1 / ระดับ 9 + ยันต์คืนชีพ 1
    ราชันอสูร (รอบ 141 เพิ่ม: แต้มเท่านั่งสมาธิในโลก 1 ชั่วโมง เหรียญและของตกต้นแบบ x10 หยก 50 วันละครั้งต่อคน): ถ้ำในป่าตะวันตก 1 ตัวต่อวัน (วันไทยจากเวลาเซิร์ฟเวอร์) เฉพาะเมื่อมีข้อมูลเจ้าของ (อสูรร่วม) ชนิดคิดจากขั้นเจ้าของ ทุกเครื่องได้ตัวเดียวกัน bid = wb{h8}_{วัน}_{s}
    เลือดและการตายใช้ bossdmg เดิม ใครตีได้รางวัลเต็ม ตายแล้วซ่อนถึงพรุ่งนี้ (ดูบันทึกการตายบนเซิร์ฟเวอร์ ไม่เกิดซ้ำในวันเดียว) รางวัล: ของปกติ x1.5 + หินเท่าชีพจร 3 สาย + ยาเร่งปราณ 1 ชม. 1 หินเสริมโชค 1 ยาคืนกำลัง 2 สุ่มยันต์คืนชีพ 25% หินหลอมสวรรค์ 10% ---------- */
 const PB={err:0,bid:'',done:'',chk:0,ckT:0,seen:0,say:0};PW.boss=PB;
 const PBOSS=[PCX-135,PCY+95];PW.PBOSS=PBOSS;
 const PBOSS0=PBOSS.slice();PW.PBOSS0=PBOSS0;/* รอบ 145: ที่ตั้งเดิมของถ้ำ ใช้กันบ้านใหม่ไม่ให้ตั้งทับ */
 const LAIRW={z:PWF,n:'ถ้ำราชันอสูรประจำโลก',x:PBOSS[0],y:PBOSS[1]-3,pw:1,pwact:'lair',lm:'ถ้ำหินดำ กลิ่นอายอสูรรุนแรง ราชันอสูรประจำโลกออกมาวันละตัว'};W.push(LAIRW);PB.lairW=LAIRW;
 W.push({z:PWZ,n:'หีบของขวัญประจำวันของโลกใบเล็ก (กด Enter รับ)',x:PX0+10,y:PY0+9,pw:1,pwact:'gift'});
 const thDay=()=>{let n=Date.now();try{const vc=HOOK.vc&&HOOK.vc();if(vc&&vc.srvNow)n=vc.srvNow()}catch(e){}return Math.floor((n+7*3600000)/86400000)};PB.thDay=thDay;
 const veinV=()=>Math.round(20000*Math.pow(2.2,Math.floor((S.step|0)/5))*2);
 const gGive=(L,why)=>{const out=[];L.forEach(([id,q])=>{if(!(q>0))return;let ok=0;try{ok=typeof HOOK.pconGift==='function'?HOOK.pconGift(id,q,why):0}catch(e){PB.err++}if(ok&&I[id])out.push(I[id].n+' '+q)});return out};
 const giftOpen=()=>{if(S.pwg)return say('หีบของขวัญประจำวัน เจ้าของโลกใบเล็กเท่านั้นที่รับได้');const L=pwLv();if(!L)return say('ที่นี่ไม่ใช่โลกใบเล็กของเจ้า');const h=hm(),dk=dayKey();
   if(h.pwgift===dk)return say('วันนี้รับของขวัญประจำวันแล้ว พรุ่งนี้มารับใหม่');if(!window.__PCON)return say('ระบบของใช้ยังไม่พร้อม ลองใหม่อีกครั้ง');h.pwgift=dk;
   const v=veinV()*2,g=mny('pgift,'+(S.step|0)+','+dk,()=>{S.gold=(Number(S.gold)||0)+v*100;return gGive([['cx2a',1],['cpot',2],['cfg15',1],['cfgsafe',L>=5?1:0],['crev',L>=9?1:0]],'gift')});fx54('pwgift');try{save()}catch(e){}
   say('เปิดหีบของขวัญแล้ว ได้หินวิญญาณ '+priceTxt(v)+(g.length?' และ '+g.join(' '):''))};
 /* ราชันอสูร */
 /* รอบ 151 (ผู้บงการสั่ง): ราชันต้องเก่งกว่าบอสขั้นเดียวกับเจ้าของโลก ต้องระดมคนมาตี และได้ของเพียบ
    เดิม: ต้นแบบคืออสูรป่าตัวแรงสุดในช่วงต่ำกว่าเจ้าของ 3 ถึง 10 ขั้น x40 ความแรงขึ้นลงไม่สม่ำเสมอ (ขั้นละ 80 ถึง 2,500 ครั้งที่ต้องตี)
    ใหม่: ต้นแบบคือบอสโลกขั้นเดียวกับเจ้าของโลก (MRM สูงสุดที่ไม่เกินขั้นเจ้าของ บอสโลกขั้นเดียวกันต้องรวมตี้ 3 ถึง 4 คน ตีราว 600 ครั้งที่โจมตีพื้นฐาน)
    ราชัน: เลือด x10 ป้องกันเท่าบอสโลก (รอบ 152) โจมตี x1.5 ตีทุก 1.3 วินาที แต้มสังหารและหินวิญญาณ x10 เหรียญ x10 ของตกของบอสโลก x5 ทุกขั้นแรงเท่ากันเมื่อเทียบกับเจ้าของ ทุกเครื่องเลือกตัวเดียวกัน */
 const bossBase=st=>{try{const L=(Array.isArray(BOSSES)?BOSSES:[]).filter(k=>MD[k]&&!MD[k].pwboss&&typeof MRM==='object'&&Number.isFinite(MRM[k])&&MD[k].hp>0&&Number.isFinite(MD[k].atk));if(!L.length)return '';const s0=Math.max(0,st|0),le=L.filter(k=>MRM[k]<=s0),pool=le.length?le:L;
   const top=le.length?Math.max(...le.map(k=>MRM[k])):Math.min(...L.map(k=>MRM[k]));return pool.filter(k=>MRM[k]===top).sort((a,b)=>((/^nlb/.test(b)?1:0)-(/^nlb/.test(a)?1:0))||String(a).localeCompare(String(b)))[0]||''}catch(e){PB.err++;return ''}};PB.base=bossBase;
 const xN=(v,n)=>Array.isArray(v)?v.map(x=>Math.round((+x||0)*n)):(Number.isFinite(+v)&&+v>0?Math.round(+v*n):v);
 const bossKind=st=>{try{let b=bossBase(st);if(!b||!MD[b]){const K=pwKinds(st);if(!K.all.length)return '';b=K.forest[K.forest.length-1]}if(!MD[b])return '';const k='pwboss_'+b;
   if(!MD[k]){const d=MD[b],wb=!!(Array.isArray(BOSSES)&&BOSSES.includes(b));MD[k]=Object.assign({},d,{n:'ราชันอสูรแห่งโลกใบเล็ก ('+String(d.n).replace(/ \(.*$/,'').replace(/^บอส\s*/,'')+')',hp:Math.round(d.hp*(wb?10:40)),atk:Math.round((d.atk||1)*(wb?1.5:1.6)),def:Math.round((d.def||0)*(wb?1:1.5)),aspd:Math.min(d.aspd||2000,1333),xp:Math.round((+d.xp||0)*(wb?10:25)),boss:1,pwboss:1});if(d.lo!=null)MD[k].lo=xN(d.lo,wb?10:25);if(typeof MRM==='object'&&MRM[b]!=null)MRM[k]=MRM[b];
    try{const it=Array.isArray(d.it)?d.it:[],R=wb?5:10;MD[k].it=[].concat(...Array.from({length:R},()=>it));if(COIN[b])COIN[k]=[COIN[b][0]*10,COIN[b][1]*10];
     if(Array.isArray(BOSS_DROP[b]))BOSS_DROP[k]=BOSS_DROP[b].map(r=>Object.assign({},r,{q:Array.isArray(r.q)?[r.q[0]*R,r.q[1]*R]:[R*(r.q||1),R*(r.q||1)]}))}catch(e){PB.err++}
    try{const A=window.__AUDIO||{},MO=window.__MONR,MZ=window.__MSIZE,MT=window.__MSTEP,MV=window.__MVOX||A.MVOX,HR=A.HEAR;if(MO&&MO[b])MO[k]=MO[b];if(HR)HR[k]=Math.max(HR[b]||40,120);if(MV&&MV[b])MV[k]=Object.assign({},MV[b]);if(MZ)MZ[k]=(MZ[b]||[.8,.42]).slice();if(MT)MT[k]=MT[b]||'gstep';const SP=window.__MAI&&window.__MAI.MSPD;if(SP)SP[k]=Number.isFinite(SP[b])?SP[b]:266/* รอบ 281 (B281-04): ราชันเดินเร็วเท่าบอสต้นแบบ เดิมไม่มีค่าในตาราง จึงเดินช้าก้าวละครึ่งวินาที */}catch(e){PB.err++}}
   try{const C=window.__BC125,c=C&&C.L&&C.L[b];if(c&&MD[k]){const df=Math.round(c.def),ak=Math.round(c.atk*1.5);if(MD[k].def!==df)MD[k].def=df;if(MD[k].atk!==ak)MD[k].atk=ak;if(c.rng&&MD[k].rng!==c.rng)MD[k].rng=c.rng}}catch(e){PB.err++}/* รอบ 152: ป้องกันและโจมตีตามบอสโลกที่ปรับตามรอบ 125 (ไม่กดพลังผู้เล่น บอสเหนียวด้วยป้องกันของมันเอง) x1.5 ตามทุกครั้งที่ตัวปรับรอบ 125 คิดใหม่ */
   return k}catch(e){PB.err++;return ''}};PB.kind=bossKind;
 const bossM=()=>MS.find(m=>m&&m.pwb);
 /* รอบ 145 (ผู้บงการแจ้งว่าหาราชันอสูรไม่เจอ): บ้านหรือคฤหาสน์ที่ตั้งในโลกทับหรือติดถ้ำราชัน ตัวจัดอสูรซ่อนอสูรที่ถิ่นอยู่ในตัวบ้านทุก 30 วินาที ราชันจึงไม่ออกมาเลย
    แก้: ถ้าบ้านอยู่ใกล้ถ้ำไม่ถึง 30 ก้าว ย้ายถ้ำไปที่ว่างที่ใกล้ที่สุดในป่าตะวันตก ไล่หาเป็นวงสี่เหลี่ยมด้วยเลขจำนวนเต็มลำดับตายตัว
    ทุกเครื่องในโลกเดียวกันเห็นบ้านจากเซิร์ฟเวอร์ชุดเดียวกัน จึงได้ถ้ำที่เดียวกัน ย้ายบ้านออกแล้วถ้ำกลับที่เดิม */
 const BGAP=30;PB.gap=BGAP;
 const rDist=(x,y,q)=>Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.y0-y,0,y-q.y1));PB.rDist=rDist;
 const hRects=()=>SOLID.filter(q=>q&&q.pwh&&Number.isFinite(q.x0)&&Number.isFinite(q.y1));
 const hSig=H=>H.map(q=>[q.x0,q.y0,q.x1,q.y1].join(',')).join('|');PB.hSig=()=>hSig(hRects());
 const lairOk=(x,y,H)=>{const L1=pwHalf(1);if(x<PCX-L1+6||x>PCX+L1-6||y<PCY-L1+6||y>PCY+L1-6||x>=PCX-55)return false;
   if(H.some(q=>rDist(x,y,q)<BGAP))return false;if([...AVEIN,...ATREE,...ASOAK.c,...AFISH.c].some(c=>Math.hypot(c[0]-x,c[1]-y)<26))return false;
   if(Math.hypot(x-PPOND.c[0],y-PPOND.c[1])<PPOND.r+10)return false;if(Array.isArray(PAB)&&rDist(x,y,{x0:PAB[0],y0:PAB[1],x1:PAB[2],y1:PAB[3]})<15)return false;
   for(let a=-2;a<=2;a++)for(let b=-4;b<=2;b++){if(solidAt(x+a,y+b))return false;try{const ws=window.__AUDIO&&window.__AUDIO.waterSurf;if(ws&&ws(x+a,y+b))return false}catch(e){}}return true};PB.lairOk=lairOk;
 const bossPlace=()=>{try{const H=hRects(),sg=hSig(H);if(sg===PB.hsig)return;let p=PBOSS0;PB.noLair=0;
   if(!lairOk(p[0],p[1],H)){let f=null;for(let r=5;r<=150&&!f;r+=5)for(let d=-r;d<=r&&!f;d+=5){for(const [dx,dy] of [[d,-r],[r,d],[-d,r],[-r,-d]]){if(lairOk(PBOSS0[0]+dx,PBOSS0[1]+dy,H)){f=[PBOSS0[0]+dx,PBOSS0[1]+dy];break}}}
    if(f)p=f;else{PB.noLair=1;p=PBOSS0}}
   PB.hsig=sg;if(p[0]!==PBOSS[0]||p[1]!==PBOSS[1]){PBOSS[0]=p[0];PBOSS[1]=p[1];LAIRW.x=p[0];LAIRW.y=p[1]-3;PB.moved=(PB.moved|0)+1;
    const m=bossM();if(m){m.home=PBOSS.slice();if(m.pwoff||!(m.hp>0)||H.some(q=>rDist(m.x,m.y,q)<BGAP)){m.x=p[0];m.y=p[1]}}}}catch(e){PB.err++}};PB.place=bossPlace;
 const bossHide=m=>{if(!m)return;m.pwoff=1;m.dead=OFF;m.hp=0;if(m.ai)m.ai.st='dead';try{if(target===m)target=null}catch(e){}};
 /* รอบ 281 (B281-01 เรื่องค้างของรอบ 276): บันทึกว่าราชันถูกปราบแล้ว เขียนทันทีที่ล้ม
    เดิมรอตัวซิงก์บอส (ทุก 1 วินาที) มาเขียน แต่ตัวจัดราชันข้างล่าง (ทุก 2 วินาที) ซ่อนราชันก่อนได้ บันทึกจึงไม่ถึงเซิร์ฟเวอร์เป็นบางครั้ง: ราชันกลับมาให้ล้มซ้ำในวันเดียวกัน และหยก 50 ถูกปฏิเสธเพราะกฎต้องเห็นบันทึกนี้ก่อน
    คำสั่งลบตอนหลุดที่ผูกไว้ระหว่างตีต้องเลิกด้วย บันทึกอยู่ถึงสิ้นวัน เลิกซ้ำอีกครั้งหลัง 3 วินาที เผื่อการตีครั้งสุดท้ายเพิ่งผูกใหม่ */
 const killRec=async(bid,t,tr)=>{try{const M=M9(),u=myUid();if(!M||!u)throw new Error('ออฟไลน์');const r=M.rt.ref(M.rdb,'bossdmg/'+bid+'/'+u),off=()=>{try{const od=M.rt.onDisconnect(r);if(od&&typeof od.cancel==='function')od.cancel().catch(()=>{})}catch(e){PB.err++}};
   await M.rt.set(r,{d:9e8,t,v:2});off();setTimeout(off,3000);PB.rec=bid;PB.recN=(PB.recN|0)+1}catch(e){PB.recE=String((e&&e.message)||e).slice(0,80);if((tr|0)<20)setTimeout(()=>killRec(bid,t,(tr|0)+1),3000);else PB.recX=(PB.recX|0)+1}};PB.killRec=killRec;
 KILLH.push(m=>{if(!m||!m.pwb||!m.bid)return;let t=Date.now();try{const vc=HOOK.vc&&HOOK.vc();if(vc&&vc.srvNow)t=vc.srvNow()}catch(e){}killRec(m.bid,Math.round(t),0)});
 const bossTick=async()=>{try{bossPlace();const z=zoneAt(S.x,S.y),inF=!!z&&z.id===PWF,sh=inF?pwShared():null,m=bossM();
   if(!inF||!sh){if(m&&!m.pwoff)bossHide(m);PB.chk=0;PB.seen=0;PB.ckT=0;return}
   const k=bossKind(sh.s);if(!k){if(m)bossHide(m);return}const bid=('wb'+sh.key+'_'+thDay()+'_'+sh.s).slice(0,40);
   let b=m;if(!b){const f=FZ();if(!f)return;spawn(f,k,PBOSS[0],PBOSS[1]);b=MS[MS.length-1];b.pw=1;b.pws=1;b.pwb=1;b.bid=bid;b.home=PBOSS.slice();bossHide(b);PB.bid=bid;PB.chk=0}
   if(b.bid!==bid||b.k!==k||PB.bid!==bid){BSF.forEach(f=>{delete b[f]});b.k=k;b.bid=bid;b.home=PBOSS.slice();b.x=PBOSS[0];b.y=PBOSS[1];b.pws=1;b.pw=1;bossHide(b);PB.bid=bid;PB.chk=0;PB.seen=0}
   if(PB.done===bid){if(!b.pwoff||b.dead!==OFF)bossHide(b);return}
   if(PB.seen&&b.dead>1&&b.dead<OFF&&!(b.hp>0)){PB.done=bid;if(PB.doneT==null||PB.doneBid!==bid){PB.doneT=Date.now();PB.doneBy=b.sdie?'ผู้ฝึกตนคนอื่นในโลกนี้':'เจ้าและผู้ร่วมปราบ'}PB.doneBid=bid;setTimeout(()=>{try{if(PB.done===bid)bossHide(bossM())}catch(e){}},4000);return}
   if(b.hp>0&&!b.dead)PB.seen=1;
   if(PB.chk&&b.pwoff&&PB.done!==bid){b.pwoff=0;b.dead=Date.now()-3600000;b.hp=0;if(b.ai)b.ai.st='dead';b.home=PBOSS.slice();b.x=PBOSS[0];b.y=PBOSS[1];PB.fix=(PB.fix|0)+1}/* รอบ 145: ตัวซ่อม ราชันที่ยังไม่ถูกปราบแต่ถูกซ่อน ให้ออกมาใหม่ */
   const now=Date.now();if(now-PB.ckT<(PB.chk?15000:2000))return;PB.ckT=now;const M=M9();if(!M)return;
   const sn=await M.rt.get(M.rt.ref(M.rdb,'bossdmg/'+bid));const v=sn.val()||{};if(PB.bid!==bid)return;
   if(Object.keys(v).some(u=>v[u]&&+v[u].d>=8e8)){PB.done=bid;try{const ks=Object.keys(v).filter(u=>v[u]&&+v[u].d>=8e8),me=myUid();PB.doneBid=bid;PB.doneT=Math.min(...ks.map(u=>+v[u].t).filter(Number.isFinite))||null;PB.doneBy=ks.includes(me)?'เจ้า (ก่อนหน้านี้วันนี้)':'ผู้ฝึกตนคนอื่นในโลกนี้'}catch(e){PB.err++}bossHide(b);return}/* รอบ 150: จำเวลาและผู้ปราบจากบันทึกบนเซิร์ฟเวอร์ */
   if(!PB.chk){PB.chk=1;if(b.pwoff){b.pwoff=0;b.dead=Date.now()-3600000;b.hp=0;if(b.ai)b.ai.st='dead'}}}catch(e){PB.err++}};PB.tick=bossTick;
 setInterval(bossTick,2000);
 KILLH.push(m=>{try{if(!m||!m.pwb)return;PB.done=m.bid||PB.done;PB.doneT=Date.now();PB.doneBy='เจ้าและผู้ร่วมปราบ';const v=veinV()*3;mny('pboss,'+(S.step|0)+','+thDay(),()=>{S.gold=(Number(S.gold)||0)+v*100});const xe=Math.max(1,Math.round(medBase()*(1+PWB(curL()||1))*3600));xpg('pbx,'+(curL()||1)+','+S.step,()=>{S.exp+=xe});PB.xe=xe;
   {const bid=m.bid;setTimeout(async()=>{let j=0;try{if(window.__PRMBOSSJ)j=(await window.__PRMBOSSJ(bid))|0}catch(e){PB.err++}annKill(m,xe,v,g,j)},2500)}/* รอบ 147: รับหยกก่อน แล้วประกาศทั่วโลกพร้อมของที่ได้จริง */
   const g=itx('pboss,'+(S.step|0)+','+thDay(),()=>gGive([['cx2a',1],['cfg15',1],['cpot',2],['crev',Math.random()<.25?1:0],['cfgsure',Math.random()<.1?1:0]],'boss'));fx54('pwboss');try{save()}catch(e){}
   say('ปราบราชันอสูรแห่งโลกใบเล็กสำเร็จ ได้แต้มฝึกฝน '+F(xe)+' หินวิญญาณ '+priceTxt(v)+(g.length?' และ '+g.join(' '):'')+' ตัวใหม่มาพรุ่งนี้')}catch(e){PB.err++}});
 /* รอบ 147 (ผู้บงการสั่ง): ปราบราชันได้ ประกาศทั่วโลก และผู้ร่วมปราบทุกคนประกาศของที่ตัวเองได้ (ทุกเครื่องที่ตีได้รางวัลเต็มจึงประกาศของตัวเอง)
    รอบ 271 (B271-02 ผู้บงการแจ้ง 24 ธ.ค. 2569 02:15 ว่าดัง 3 ครั้ง): เดิมส่งได้ถึง 3 ข้อความต่อคนห่างกัน 2.1 วินาที ตอนนี้ข้อความเดียวต่อคน บอกใครปราบตัวไหนในโลกของใคร แล้วต่อด้วยของที่ได้เท่าที่พอในเพดานเดียว (หยก ของ หินวิญญาณ แต้ม ตามลำดับ) */
 const annKill=(m,xe,v,g,j)=>{try{if(typeof HOOK.wAnn!=='function')return;const me=String(S.pname||'ผู้ฝึกตน').slice(0,20),ow=S.pwg?String(S.pwg.n||'ผู้ฝึกตน').slice(0,24):me,
    bn=String((m&&MD[m.k]&&MD[m.k].n)||'').replace(/^[^(]*\(/,'').replace(/\)\s*$/,'').slice(0,30);
   const max=130-String(HOOK.ANNP||'').length;let t=(me+' ปราบราชันอสูร'+(bn?' '+bn:'')+' ในโลกของ '+ow).slice(0,max),first=1;
   [(j>0?'หยกเซียน '+j:'')].concat(Array.isArray(g)?g:[]).concat([(Number.isFinite(v)&&v>0?'หินวิญญาณ '+priceTxt(v):''),(Number.isFinite(xe)&&xe>0?'แต้มฝึกฝน '+F(xe):'')]).forEach(p=>{p=String(p||'').trim();if(!p)return;const a=(first?' ได้ ':' ')+p;if(t.length+a.length<=max){t+=a;first=0}});
   PB.ann=[t];HOOK.wAnn(t).then(ok=>{if(!ok)PB.annErr=(PB.annErr|0)+1}).catch(()=>{PB.annErr=(PB.annErr|0)+1})}catch(e){PB.err++}};PB.annKill=annKill;
 const lairTxt=()=>{const m=bossM(),sh=pwShared();if(!sh)return 'ถ้ำราชันอสูร ยังไม่มีข้อมูลเจ้าของโลก ราชันยังไม่ออกมา';if(PB.done&&PB.done===PB.bid){let w='';try{if(PB.doneBid===PB.done&&Number.isFinite(PB.doneT)&&PB.doneT>0)w=' เมื่อเวลา '+new Date(PB.doneT).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'})+' น.';if(PB.doneBid===PB.done&&PB.doneBy)w+=' โดย'+PB.doneBy}catch(e){w=''}return 'ถ้ำราชันอสูร ราชันอสูรวันนี้ถูกปราบแล้ว'+w+' ตัวใหม่ออกมาพรุ่งนี้'}
   if(m&&!m.pwoff&&m.hp>0)return 'ถ้ำราชันอสูร '+MD[m.k].n+' อยู่แถวนี้ เลือด '+Math.round(100*m.hp/MD[m.k].hp)+' เปอร์เซ็นต์ ทุกคนในโลกช่วยกันตีได้ ใครตีได้รางวัลเต็ม';return 'ถ้ำราชันอสูร ราชันกำลังจะออกมา'};PB.lairTxt=lairTxt;
 Object.assign(SND,{pwgift:[['ring',.5,0],['coins',.6,.25],['swell',.45,.55]],pwboss:[['gong',.7,0],['coins',.6,.4],['levelup',.6,.8]]});
 try{if(Array.isArray(REG)&&PLA)['pwgift','pwboss'].forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('เสียงหีบและราชันอสูร',e)}
 {const oE=window.__PWACTE;window.__PWACTE=w=>{if(w&&w.pwact==='gift')return giftOpen();if(w&&w.pwact==='lair')return say(lairTxt());return oE(w)}}
 window.__PWACTBAD0=window.__PWACTBAD;window.__PWACTBAD=(x,y)=>Math.hypot(x-PBOSS[0],y-PBOSS[1])<18||window.__PWACTBAD0(x,y);
 CHK.push(()=>{const o=[];try{if(PB.err)o.push('โลกใบเล็ก: ราชันอสูรผิดพลาด '+PB.err+' ครั้ง');if(PB.recX)o.push('โลกใบเล็ก: บันทึกว่าราชันถูกปราบส่งไม่ถึงเซิร์ฟเวอร์ '+PB.recX+' ครั้ง '+(PB.recE||''));['pwgift','pwboss'].forEach(c=>{if(!SND[c]||!REG.includes(c))o.push('โลกใบเล็ก: เสียง '+c+' ไม่ได้ลงทะเบียน')});
   if(MS.filter(m=>m&&m.pwb).length>1)o.push('โลกใบเล็ก: ราชันอสูรมากกว่าหนึ่งตัว');const z=FZ();if(z&&!zIn(z,PBOSS[0],PBOSS[1]))o.push('โลกใบเล็ก: ถ้ำราชันอยู่นอกทุ่ง');
   [...AVEIN,...ATREE,...ASOAK.c,...AFISH.c].forEach(c=>{if(Math.hypot(c[0]-PBOSS[0],c[1]-PBOSS[1])<25)o.push('โลกใบเล็ก: จุด '+c+' ใกล้ถ้ำราชันเกินไป')});
   {const H=hRects();if(PB.hsig===hSig(H)){if(PB.noLair)o.push('โลกใบเล็ก: บ้านในโลกบังทุกที่ หาที่ตั้งถ้ำราชันใหม่ไม่ได้');else if(H.some(q=>rDist(PBOSS[0],PBOSS[1],q)<BGAP))o.push('โลกใบเล็ก: ถ้ำราชันอยู่ใกล้บ้านในโลกเกินไป')}
    if(LAIRW.x!==PBOSS[0]||LAIRW.y!==PBOSS[1]-3)o.push('โลกใบเล็ก: ป้ายถ้ำราชันไม่ตรงที่ตั้งถ้ำ');if(!(window.__MPLM&&window.__MPLM(LAIRW))||!W.includes(LAIRW))o.push('โลกใบเล็ก: ถ้ำราชันไม่อยู่ในเมนู M');if(solidAt(PBOSS[0],PBOSS[1]))o.push('โลกใบเล็ก: ถ้ำราชันอยู่ในกำแพงอาคาร');
    const m=bossM();if(m&&Array.isArray(m.home)&&(m.home[0]!==PBOSS[0]||m.home[1]!==PBOSS[1]))o.push('โลกใบเล็ก: ราชันอสูรจำถิ่นผิดที่');if(m&&PB.chk&&m.pwoff&&PB.done!==PB.bid&&PB.bid===m.bid)o.push('โลกใบเล็ก: ราชันอสูรยังไม่ถูกปราบแต่ถูกซ่อน (ตัวซ่อมจะปล่อยออกมาใน 2 วินาที)')}
   if(typeof HOOK.wAnn!=='function'||typeof HOOK.ANNP!=='string')o.push('โลกใบเล็ก: ตัวประกาศปราบราชันทั่วโลกหาย');if(PB.doneBid===PB.done&&PB.doneT!=null&&!(PB.doneT>0))o.push('โลกใบเล็ก: เวลาปราบราชันผิด');{const bm=bossM();if(bm){const d=MD[bm.k];if(!d||!(d.hp>0)||!Number.isFinite(d.hp)||!Number.isFinite(d.atk)||!Number.isFinite(+d.xp))o.push('โลกใบเล็ก: ค่าราชันอสูรเสีย');if(Array.isArray(BOSSES)&&BOSSES.length&&!/^pwboss_/.test(bm.k))o.push('โลกใบเล็ก: ราชันใช้ชนิดผิด');try{const C=window.__BC125,b=String(bm.k).replace(/^pwboss_/,''),c=C&&C.L&&C.L[b];if(c&&d&&(d.def<Math.round(c.def)||d.atk<Math.round(c.atk*1.5)))o.push('โลกใบเล็ก: ราชันอ่อนกว่าบอสโลกขั้นเดียวกัน')}catch(e){}}}if((PB.annErr|0)>5)o.push('โลกใบเล็ก: ประกาศปราบราชันไม่สำเร็จ '+PB.annErr+' ครั้ง');}catch(e){o.push('โลกใบเล็ก: ตรวจราชันอสูรไม่ได้ '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const m=bossM();if(m&&(!Array.isArray(m.home)||m.home[0]!==PBOSS[0]||m.home[1]!==PBOSS[1])){m.home=PBOSS.slice();fx.push(['pwhome281','คืนถิ่นของราชันอสูรไปที่ถ้ำ'])}}catch(e){PB.err++}});/* รอบ 281 */
 CHK.push(()=>{const o=[];try{['pwsoak','pwcast','pwcatch','pwmine','pwfruit'].forEach(c=>{if(!SND[c]||!REG.includes(c))o.push('โลกใบเล็ก: เสียง '+c+' ไม่ได้ลงทะเบียน')});
   ['pwfish1','pwfish2'].forEach(id=>{if(!I[id]||!SELLP[id]||!IDESC[id])o.push('โลกใบเล็ก: ปลา '+id+' ไม่ครบ')});['rock','ore','gold_ore','rod','fish1','fish6'].forEach(id=>{if(!I[id])o.push('โลกใบเล็ก: ไม่มีของ '+id)});
   const h1=pwHalf(1);[...ASOAK.c,...AFISH.c,...AVEIN,...ATREE].forEach(c=>{if(Math.abs(c[0]-PCX)>h1-8||Math.abs(c[1]-PCY)>h1-8)o.push('โลกใบเล็ก: จุด '+c+' นอกเขตระดับ 1');
    if(Math.hypot(c[0]-PHUT[0],c[1]-PHUT[1])<28||Math.hypot(c[0]-PGATE[0],c[1]-PGATE[1])<28||Math.hypot(c[0]-PPOND.c[0],c[1]-PPOND.c[1])<PPOND.r+10)o.push('โลกใบเล็ก: จุด '+c+' ใกล้กระท่อม ประตู หรือสระเกินไป')});
   if(nAct(9)>AVEIN.length-2||nAct(9)>ATREE.length-2)o.push('โลกใบเล็ก: ที่สำรองสายแร่หรือต้นผลไม่พอ');if(!WATERS_OK())o.push('โลกใบเล็ก: บ่อแช่หรือบ่อตกปลาไม่ได้เป็นน้ำ');
   if(PA.err)o.push('โลกใบเล็ก: ที่ให้ทำผิดพลาด '+PA.err+' ครั้ง')}catch(e){o.push('โลกใบเล็ก: ตรวจที่ให้ทำไม่ได้ '+e.message)}return o});
 const WATERS_OK=()=>{try{const ws=window.__AUDIO&&window.__AUDIO.waterSurf;if(!ws)return true;return ws(WSOAK.c[0],WSOAK.c[1])==='water'&&ws(WFISH.c[0],WFISH.c[1])==='water'}catch(e){return false}};


 /* ---------- รอบ 136: ป้ายผ่านโลกใบเล็ก (ผู้พัฒนาสั่ง ไม่จำกัดจำนวนคน ใครมีป้ายเข้าได้ / เลือก เจ้าของสร้างป้ายแจก เข้าได้ตลอด ยกเลิกทั้งหมดได้)
    บนเซิร์ฟเวอร์ pwpass/{h} = {u เจ้าของ, n ชื่อ, r รุ่นป้าย, t} h = sha256(uid) 10 ตัวแรก / ระดับโลกจริงอ่านจาก premown/{uid}/pw ที่เขียนพร้อมการซื้อเท่านั้น ปลอมไม่ได้
    ป้าย = ของในกระเป๋า pwp_{h}_{r} ส่ง แลก ทิ้งได้ / ยกเลิก = r เพิ่ม 1 ป้ายเก่าทุกใบใช้ไม่ได้ / แขกที่เข้าด้วยป้ายไม่ต้องอยู่ทีมเดียวกัน ไม่จำกัดจำนวน */
 const PSR=/^pwp_([0-9a-f]{10})_([0-9a-z]{1,4})$/;const PASS9={rec:{},h:'',att:0,err:0};PW.pass=PASS9;
 const M9=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const myUid=()=>{try{const M=M9();return M?M.auth.currentUser.uid:''}catch(e){return ''}};
 const hOf=async u=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('pw|'+u));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,10)};
 const passDef=(id,n,dead)=>{if(!PSR.test(id))return;I[id]={n:dead?'ป้ายผ่านโลกใบเล็กที่ถูกยกเลิกแล้ว':'ป้ายผ่านโลกใบเล็ก'+(n?'ของ '+n:''),u:'home',p:0};LV[id]=0;IDESC[id]=dead?'เจ้าของยกเลิกป้ายรุ่นนี้แล้ว ใช้เข้าไม่ได้ ทิ้งได้':'กด Enter เข้าโลกใบเล็ก'+(n?'ของ '+n:'')+' ได้ทุกเมื่อที่ไม่ได้กำลังสู้ แม้เจ้าของไม่ออนไลน์ ป้ายไม่หมด ส่งหรือแลกให้คนอื่นได้'};
 try{(Array.isArray(S.inv)?S.inv:[]).forEach(a=>{if(a&&PSR.test(String(a.id))&&!I[a.id])passDef(a.id,'')})}catch(e){}
 {const oa=add;add=function(id,q){try{if(PSR.test(String(id))&&!I[id])passDef(id,'')}catch(e){}return oa.apply(this,arguments)}}
 const passSync=()=>{try{Object.keys(PASS9.rec).forEach(h=>{const v=PASS9.rec[h];passDef('pwp_'+h+'_'+(v.r|0).toString(36),v.n)});(Array.isArray(S.inv)?S.inv:[]).forEach(a=>{const m=a&&PSR.exec(String(a.id));if(!m)return;const v=PASS9.rec[m[1]];if(v&&(v.r|0).toString(36)!==m[2])passDef(a.id,v.n,1)})}catch(e){PASS9.err++}};
 setInterval(()=>{try{if(PASS9.att)return;const M=M9();if(!M)return;PASS9.att=1;hOf(M.auth.currentUser.uid).then(h=>{PASS9.h=h}).catch(()=>{});
   M.rt.onValue(M.rt.ref(M.rdb,'pwpass'),sn=>{const o={},all=(sn&&sn.val&&sn.val())||{};Object.keys(all).forEach(k=>{const v=all[k];if(/^[0-9a-f]{10}$/.test(k)&&v&&typeof v.u==='string'&&typeof v.n==='string'&&Number.isFinite(+v.r))o[k]={u:v.u,n:v.n.slice(0,24),r:Math.floor(+v.r),s:Number.isInteger(v.s)&&v.s>=0&&v.s<=100?v.s:null};if(Number.isFinite(+v.lx)&&Number.isFinite(+v.ly)&&typeof v.lz==='string'&&v.lz.length<=20){o[k].lx=+v.lx;o[k].ly=+v.ly;o[k].lz=v.lz}if(Number.isFinite(+v.hx)&&Number.isFinite(+v.hy)&&Number.isInteger(+v.ht)&&+v.ht>=1&&+v.ht<=6){o[k].hx=+v.hx;o[k].hy=+v.hy;o[k].ht=+v.ht}if(Number.isInteger(v.hc))o[k].hc=v.hc});PASS9.rec=o;PASS9.ld=1;passSync();try{if(PW.skySync)PW.skySync()}catch(e){}},e=>{PASS9.err++;PASS9.perm=/permission/i.test(String(e&&(e.code||e.message)||e));PASS9.att=0})}catch(e){PASS9.att=0}},5000);
 /* รอบ 137: บันทึกโลกใบเล็กบนเซิร์ฟเวอร์ (pwpass) มีขั้นของเจ้าของ s ใช้จัดอสูรร่วม อ่านรุ่นป้ายล่าสุดจากเซิร์ฟเวอร์ก่อนเขียนเสมอ ไม่ทำให้ป้ายที่ยกเลิกแล้วกลับมาใช้ได้
    กฎเก่าที่ยังไม่มีช่อง s: เขียนแบบไม่มี s แทน (ป้ายผ่านยังใช้ได้ อสูรเป็นแบบในเครื่อง) ลองใหม่ทุก 10 นาที */
 const HC={};const hOfC=u=>{if(!u)return '';if(HC[u])return HC[u];if(HC[u]!==0){HC[u]=0;hOf(u).then(h=>{HC[u]=h}).catch(()=>{delete HC[u]})}return ''};PW.hOfC=hOfC;/* รหัสโลกของแต่ละบัญชี คิดครั้งเดียว ตรงกับบัญชีเสมอ */
 /* รอบ 139: เขียนบันทึกโลกใบเล็กทั้งก้อน ต้องคงช่องเดิมไว้ครบ (ขั้น ที่ตั้งบนฟ้า บ้านในโลก) ไม่งั้นกฎปฏิเสธหรือของหาย */
 const carry=(cur,b)=>{if(cur){if(Number.isFinite(+cur.lx)&&Number.isFinite(+cur.ly)&&typeof cur.lz==='string'&&!('lx' in b)){b.lx=+cur.lx;b.ly=+cur.ly;b.lz=cur.lz}if(Number.isFinite(+cur.hx)&&Number.isFinite(+cur.hy)&&Number.isFinite(+cur.ht)&&!('hx' in b)&&!b.hout){b.hx=+cur.hx;b.hy=+cur.hy;b.ht=+cur.ht}if(Number.isInteger(cur.hc)&&!('hc' in b))b.hc=cur.hc}delete b.hout;return b};PW.carry=carry;
 const passPut=async(M,h,rAdd)=>{const u=M.auth.currentUser.uid,ref=M.rt.ref(M.rdb,'pwpass/'+h),cur=(await M.rt.get(ref)).val();const r=Math.max(0,cur&&Number.isFinite(+cur.r)?Math.floor(+cur.r):0)+(rAdd|0);
  const b=carry(cur,{u,n:String(S.pname||'ผู้ฝึกตน').slice(0,24),r,t:M.rt.serverTimestamp()}),st=Math.max(0,Math.min(100,S.step|0));/* รอบ 138-139: คงที่ตั้งบนฟ้าและบ้านไว้ */try{if('hx' in b&&hmT()>0)b.ht=hmT()}catch(e){}/* ยกระดับบ้านแล้วตัวบ้านในโลกใหญ่ขึ้นตาม */
  if(!PASS9.nos||Date.now()-PASS9.nos>600000){try{await M.rt.set(ref,Object.assign({s:st},b));PASS9.nos=0;PASS9.rec[h]=Object.assign({},b,{s:st});delete PASS9.rec[h].t;return r}catch(e){if(!/permission/i.test(String(e&&(e.code||e.message)||e)))throw e;PASS9.nos=Date.now()}}
  await M.rt.set(ref,b);PASS9.rec[h]=Object.assign({},b,{s:null});delete PASS9.rec[h].t;return r};PW.passPut=passPut;
 setInterval(()=>{try{const M=M9();if(!M||!pwLv()||PASS9.busy||!PASS9.ld)return;const hh=hOfC(M.auth.currentUser.uid);if(!hh)return;PASS9.h=hh;if(PASS9.own===0&&Date.now()-(PASS9.ownT||0)<600000)return;
   const v=PASS9.rec[PASS9.h],st=S.step|0,nm=String(S.pname||'ผู้ฝึกตน').slice(0,24);if(v&&v.n===nm&&!(Number.isFinite(+v.hx)&&+v.ht!==hmT())&&(v.s===st||(v.s==null&&PASS9.nos&&Date.now()-PASS9.nos<600000)))return;
   PASS9.busy=1;passPut(M,PASS9.h,0).then(()=>{PASS9.own=1}).catch(()=>{PASS9.own=0;PASS9.ownT=Date.now()}).finally(()=>{PASS9.busy=0})}catch(e){PASS9.busy=0}},20000);
 async function pwMakePass(){mode='play';const M=M9();if(!M)return say('ต้องออนไลน์จึงสร้างป้ายผ่านได้');if(!pwLv())return say('ต้องมีโลกใบเล็กก่อน');try{const u=M.auth.currentUser.uid,h=await hOf(u);PASS9.h=h;
   const lv=(await M.rt.get(M.rt.ref(M.rdb,'premown/'+u+'/pw'))).val();if(typeof lv!=='number')return say('ระดับโลกใบเล็กยังไม่อยู่บนเซิร์ฟเวอร์ ให้ผู้พัฒนาตั้งให้ก่อน');
   const r=await passPut(M,h,0);const id='pwp_'+h+'_'+r.toString(36);passDef(id,String(S.pname||''));add(id,1,'pwps');fx54('pwguest');try{save()}catch(e){}
   say('สร้างป้ายผ่าน 1 ใบแล้ว มอบให้ใครก็ได้'+hintS('pwtk','กด Shift Enter ที่ป้ายเพื่อมอบ',''))}catch(e){PW.err++;say(/permission/i.test(String(e&&(e.code||e.message)||e))?'เซิร์ฟเวอร์ยังไม่รับป้ายผ่าน ผู้พัฒนาต้องวางกฎฐานข้อมูลชุดใหม่ก่อน':'สร้างป้ายไม่สำเร็จ ลองใหม่')}}
 async function pwRevoke(){mode='play';const M=M9();if(!M)return say('ต้องออนไลน์จึงยกเลิกป้ายได้');try{const u=M.auth.currentUser.uid,h=await hOf(u);const cur=(await M.rt.get(M.rt.ref(M.rdb,'pwpass/'+h))).val();if(!cur)return say('ยังไม่เคยสร้างป้ายผ่าน');
   await passPut(M,h,1);passSync();fx54('pwout');say('ยกเลิกป้ายผ่านทุกใบแล้ว คนที่เข้าด้วยป้ายเก่าจะถูกพาออกใน 1 นาที')}catch(e){PW.err++;say('ยกเลิกไม่สำเร็จ ลองใหม่')}}
 async function pwPassGo(id){const m=PSR.exec(id);if(!m)return;const M=M9();if(!M)return say('ต้องออนไลน์จึงใช้ป้ายผ่านได้');if(S.pwg)return say('เจ้าอยู่ในโลกใบเล็กของ '+S.pwg.n+' แล้ว');if(S.hgst)return say('เจ้าเป็นแขกในคฤหาสน์ของ '+S.hgst.n+' ออกจากคฤหาสน์ก่อน');if(inPW())return say('ออกจากโลกใบเล็กที่อยู่ก่อน');if(myHm())return say('ออกจากบ้านของเจ้าก่อน');
  try{const v=(await M.rt.get(M.rt.ref(M.rdb,'pwpass/'+m[1]))).val();if(!v||typeof v.u!=='string')return say('ป้ายนี้ใช้ไม่ได้ ไม่พบโลกใบเล็กของป้ายนี้');if(Math.floor(+v.r||0).toString(36)!==m[2]){passDef(id,v.n,1);return say('ป้ายนี้ถูกเจ้าของยกเลิกแล้ว ใช้เข้าไม่ได้')}
   if(v.u===M.auth.currentUser.uid)return pwGo();const L=(await M.rt.get(M.rt.ref(M.rdb,'premown/'+v.u+'/pw'))).val();if(!(typeof L==='number'&&L>=1&&L<=9))return say('โลกใบเล็กของ '+v.n+' ยังไม่พร้อมรับแขก');
   const e=busy();if(e)return say(e);const z=zoneAt(S.x,S.y);if(z&&!pwZ(z.id))S.pwb={x:S.x,y:S.y};S.pwg={o:v.u,n:String(v.n).slice(0,24),L:Math.floor(L),t:Date.now(),pass:id};if(!drP('bd_hmwf'))fx54('pwin');pwArrive();try{save()}catch(x){}
   say('ใช้ป้ายผ่าน เข้าสู่โลกใบเล็กของ '+S.pwg.n+' ระดับ '+S.pwg.L+' นั่งสมาธิได้แต้มเพิ่ม '+Math.round(PWB(S.pwg.L)*50)+'%')}catch(e){PW.err++;say('ใช้ป้ายไม่สำเร็จ ลองใหม่')}}
 PW.makePass=pwMakePass;PW.revoke=pwRevoke;PW.passGo=pwPassGo;PW.hOf=hOf;PW.passDef=passDef;
 /* แขกด้วยป้าย: ตรวจทุกนาทีว่าป้ายยังไม่ถูกยกเลิก */
 setInterval(()=>{try{const g=S.pwg;if(!g||!g.pass||!inPW())return;const m=PSR.exec(g.pass);const v=m&&PASS9.rec[m[1]];if(v&&Math.floor(+v.r||0).toString(36)!==m[2])pwOut('เจ้าของยกเลิกป้ายผ่านแล้ว')}catch(e){PW.err++}},60000);
 /* ผู้พัฒนา: ตั้งระดับโลกใบเล็กบนเซิร์ฟเวอร์ตามบันทึกการซื้อ (สำหรับผู้ที่ซื้อก่อนรอบ 136) */
 window.__PWSYNC=async(uid,nm)=>{mode='play';const M=M9();if(!M)return say('ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');try{const L=(await M.rt.get(M.rt.ref(M.rdb,'premlog/'+uid))).val()||{};const its=new Set(Object.values(L).filter(x=>x&&typeof x.i==='string'&&+x.d<0).map(x=>x.i));
   if(!its.has('pworld'))return say(nm+' ยังไม่ได้ซื้อโลกใบเล็ก');let lv=1;for(let k=2;k<=9;k++)if(its.has('pwu'+k))lv++;await M.rt.set(M.rt.ref(M.rdb,'premown/'+uid+'/pw'),lv);say('[ผู้พัฒนา] ตั้งระดับโลกใบเล็กของ '+nm+' เป็น '+lv+' แล้ว')}catch(e){say('[ผู้พัฒนา] ตั้งไม่สำเร็จ '+String(e&&(e.code||e.message)||e).slice(0,40))}};
 window.__PW134T={pwGo:()=>pwGo(),pwLeave:q=>pwLeave(q),room:r=>pwRoom(r),inPW,pwLv,PWB,PWN,PWLH,localHerbs,pwUnits,PEX,PWZ};
 CHK.push(()=>{const o=[];try{if(PW.err>5)o.push('โลกใบเล็ก: ผิดพลาด '+PW.err+' ครั้ง');if(S.pwg&&!inPW()&&Date.now()-(S.pwg.t||0)>5000)o.push('โลกใบเล็ก: สถานะแขกค้างนอกโลกใบเล็ก')}catch(e){o.push('โลกใบเล็ก ตัวตรวจพัง '+e.message)}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!Z.some(z=>z.id===PWZ))is.push('โลกใบเล็ก: ไม่พบลานกลาง');PWR.forEach((a,i)=>{if(!Z.some(z=>z.id==='bd_hrw_'+i))is.push('โลกใบเล็ก: ไม่พบห้อง '+a[0]);if(!W.some(w=>w.pw&&w.pwr===a[0]))is.push('โลกใบเล็ก: ไม่มีจุดใช้ '+a[0]);if(!W.some(w=>w.pwdoor==='bd_hrw_'+i))is.push('โลกใบเล็ก: ไม่มีประตู '+a[0])});
   if(!W.some(w=>w.pwout&&w.z===PWF))is.push('โลกใบเล็ก: ไม่มีประตูมิติในทุ่ง');if(!W.some(w=>w.pwhut))is.push('โลกใบเล็ก: ไม่มีประตูกระท่อม');if(!W.some(w=>w.pwhutout))is.push('โลกใบเล็ก: ไม่มีประตูออกจากกระท่อม');if(!Z.some(z=>z.id===PWF))is.push('โลกใบเล็ก: ไม่มีทุ่ง');
   {const f=FZ();if(f){const r0=f.r.slice();pwSize(9);W.filter(w=>w.z===PWF).forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==PWF)is.push('โลกใบเล็ก: '+w.n+' ตกนอกทุ่ง')});Z.forEach(a=>{if(a.id===PWF)return;if(!(a.r[2]<f.r[0]||a.r[0]>f.r[2]||a.r[3]<f.r[1]||a.r[1]>f.r[3]))is.push('โลกใบเล็ก: ทุ่ง (ระดับ 9) ทับ '+a.id)});f.r=r0;pwSize(1);W.filter(w=>w.z===PWF).forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==PWF)is.push('โลกใบเล็ก: '+w.n+' ตกนอกทุ่งระดับ 1')});f.r=r0}}
   if(!pwKinds(S.step|0).all.length)is.push('โลกใบเล็ก: หาชนิดอสูรไม่ได้');for(let st=0;st<=99;st+=7){const K=pwKinds(st);if(K.all.some(k=>pwRk(k)>Math.max(0,st)))is.push('โลกใบเล็ก: ขั้น '+st+' มีอสูรแรงกว่าผู้ล่า')}if(!W.some(w=>w.hmr==='pwgate'&&w.z===hmZ(6)))is.push('โลกใบเล็ก: ไม่มีประตูมิติในคฤหาสน์');if(!I.pw_1)is.push('โลกใบเล็ก: ไม่มีของ pw_1');
   for(let L=1;L<=9;L++){if(!(PWB(L)>MEDB.gath[6]))is.push('โลกใบเล็ก: ระดับ '+L+' สมาธิไม่แรงกว่าคฤหาสน์');if(!(PWN(L)>7))is.push('โลกใบเล็ก: ระดับ '+L+' ชีพจรไม่มากกว่าคฤหาสน์');if(L>1&&!(PWB(L)>PWB(L-1)))is.push('โลกใบเล็ก: ระดับ '+L+' ไม่แรงขึ้น')}
   ['pwin','pwout','pwvein','pwharv','pwguest','pwcore'].forEach(c=>{if(!SND[c])is.push('โลกใบเล็ก: ไม่มีเสียง '+c)});
   const zs=Z.filter(z=>pwZ(z.id));Z.forEach(a=>{if(pwZ(a.id))return;zs.forEach(b=>{if(!(a.r[2]<b.r[0]||a.r[0]>b.r[2]||a.r[3]<b.r[1]||a.r[1]>b.r[3]))is.push('โลกใบเล็ก: โซน '+b.id+' ทับ '+a.id)})})}catch(e){is.push('โลกใบเล็ก ตัวตรวจพัง '+e.message)}});
 /* ---------- รอบ 137: ลานประลองกลางทุ่งในโลกใบเล็ก (ผู้พัฒนาเลือก: ท้าแล้วอีกฝ่ายต้องตอบรับ แพ้ไม่เสียอะไร ฟื้นข้างลาน นับสถิติชนะ)
    ข้อความผ่านช่อง pvp เดิม x = pwd|q ท้า |a รับ |n ปฏิเสธ |b ไม่ว่าง |c ยกเลิก |r ประกาศผล / สู้ได้เฉพาะคู่ที่ตอบรับกัน ทั้งคู่ยืนในลาน (__PWDQ) / รอบ 140: ที่อื่นในทุ่งใช้กฎสู้ผู้เล่นปกติ (ทั้งสองฝ่ายเปิดโหมดสู้) ในกระท่อมและรอบประตูมิติสู้ไม่ได้
    แพ้ = เลือดหมด ผู้ชนะได้ k:1 a:1 / หน่วยรบไม่ร่วม / ออกจากทุ่งหรือคู่หายไปเกิน 30 วินาที ยกเลิก / ประลองนานสุด 10 นาที ---------- */
 const PD={inv:{},req:{},on:null,err:0,inA:false};PW.duel=PD;
 const PSPOT=[PAB[0]-3,Math.round((PAB[1]+PAB[3])/2)];PW.PSPOT=PSPOT;const PGSAFE=9;PW.PGSAFE=PGSAFE;
 W.push({z:PWF,n:'ป้ายลานประลองกลางทุ่ง (กด Enter ท้าประลอง ตอบรับ ดูสถิติ)',x:PAB[0]-1,y:PSPOT[1],pwduel:1,pw:1});
 Object.assign(SND,{pwdreq:[['gong',.4,0],['swell',.3,.3]],pwdstart:[['gong',.6,0],['gong',.5,.45],['swell',.4,.8]],pwdwin:[['swell',.55,0],['gong',.55,.3],['gong',.45,.7]],pwdlose:[['rustle',.5,0],['swell',.3,.3]]});
 try{if(Array.isArray(REG)&&PLA)['pwdreq','pwdstart','pwdwin','pwdlose'].forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('เสียงลานประลอง',e)}
 const wOwn=()=>S.pwg?String(S.pwg.o||''):myUid();
 const inFld=()=>{const z=zoneAt(S.x,S.y);return !!z&&z.id===PWF};
 const nm20=t=>String(t||'ผู้ฝึกตน').replace(/\|/g,'').slice(0,20);
 const peers=()=>{try{const vc=HOOK.vc&&HOOK.vc(),L=vc&&vc.liveList?vc.liveList():[],me=myUid();return L.filter(v=>v&&v.id!==me&&String(v.id).indexOf('~')<0&&v.z===PWF)}catch(e){return[]}};
 const pdSend=(to,c,ex)=>{try{if(HOOK.pvpMsg)HOOK.pvpMsg(to,'pwd|'+c+'|'+(ex!=null?ex:wOwn()))}catch(e){PD.err++}};
 const pdStart=(p,n)=>{PD.on={p,n:nm20(n),t:Date.now(),seen:Date.now()};delete PD.inv[p];delete PD.req[p];fx54('pwdstart');say('เริ่มประลองกับ '+PD.on.n+' ทั้งสองคนต้องยืนในลาน แพ้ไม่เสียอะไร',1)};
 const pdEnd=(why,tell)=>{const o=PD.on;if(!o)return;PD.on=null;if(tell)pdSend(o.p,'c');if(why)say(why)};
 const stat=()=>'สถิติลานประลองของเจ้า ชนะ '+(S.pwdw|0)+' แพ้ '+(S.pwdl|0);
 PD.accept=p=>{const i=PD.inv[p];if(!i||Date.now()-i.t>60000){delete PD.inv[p];return say('คำท้านี้หมดเวลาแล้ว')}if(!inFld())return say('ต้องอยู่ในทุ่งของโลกใบเล็กเดียวกันจึงตอบรับได้');if(PD.on)return say('เจ้ากำลังประลองกับ '+PD.on.n+' อยู่');if(!peers().some(v=>v.id===p)){delete PD.inv[p];return say(i.n+' ไม่อยู่ในโลกนี้แล้ว')}pdSend(p,'a');pdStart(p,i.n)};
 PD.decline=p=>{const i=PD.inv[p];delete PD.inv[p];if(i){pdSend(p,'n');say('ปฏิเสธคำท้าของ '+i.n+' แล้ว')}};
 PD.challenge=v=>{if(!v||!v.id)return;if(!inFld())return say('ต้องอยู่ในทุ่งของโลกใบเล็ก');if(PD.on)return say('เจ้ากำลังประลองกับ '+PD.on.n+' อยู่');if(PD.inv[v.id])return PD.accept(v.id);
  PD.req[v.id]={n:nm20(v.n),t:Date.now()};pdSend(v.id,'q');fx54('pwdreq');say('ส่งคำท้าประลองถึง '+nm20(v.n)+' แล้ว รอตอบรับภายใน 1 นาที')};
 function pwDuelMenu(){const L=[];if(PD.on)L.push({t:'กำลังประลองกับ '+PD.on.n+' กด Enter เพื่อเลิกประลอง (ไม่นับแพ้)',a:'quit'});
  Object.keys(PD.inv).forEach(p=>{const i=PD.inv[p];L.push({t:'ตอบรับคำท้าประลองของ '+i.n,a:'acc',p},{t:'ปฏิเสธคำท้าของ '+i.n,a:'dec',p})});
  const P=peers();if(!PD.on)P.forEach(v=>{if(!PD.inv[v.id])L.push({t:'ท้าประลอง '+nm20(v.n)+(v.lv>=0?' '+realmName(v.lv):''),a:'ch',v})});
  if(!P.length)L.push({t:'ตอนนี้ไม่มีคนอื่นในโลกนี้ ชวนแขกเข้ามาหรือแจกป้ายผ่านก่อน',a:'none'});L.push({t:stat(),a:'st'});
  menu('ลานประลองกลางทุ่ง แพ้ไม่เสียอะไร',L,{ent:x=>{mode='play';if(x.a==='quit')return pdEnd('เลิกประลองแล้ว',1);if(x.a==='acc')return PD.accept(x.p);if(x.a==='dec')return PD.decline(x.p);if(x.a==='ch')return PD.challenge(x.v);say(x.t)}})}
 PW.duelMenu=()=>pwDuelMenu();
 window.__PWDI=()=>{try{if(!inFld())return[];return Object.keys(PD.inv).filter(p=>Date.now()-PD.inv[p].t<60000).map(p=>({t:'ตอบรับคำท้าประลองของ '+PD.inv[p].n+' ที่ลานประลองในโลกใบเล็ก',a:'pwdacc',p}))}catch(e){return[]}};
 window.__PWDQ=v=>{try{const z=zoneAt(S.x,S.y);if(!z||!pwZ(z.id))return null;if(z.id!==PWF)return 'x';/* กระท่อมและห้องในกระท่อม สู้ผู้เล่นไม่ได้ */
   const id=v&&String(v.id).split('~')[0],vx=v?+v.x:NaN,vy=v?+v.y:NaN;if(!Number.isFinite(vx)||!Number.isFinite(vy))return 'x';
   const ia=inPAB(S.x,S.y),va=inPAB(vx,vy);if(ia||va)return (PD.on&&id===PD.on.p&&ia&&va)?'':'x';/* ในลานประลอง สู้ได้เฉพาะคู่ที่ตอบรับกัน */
   if(Math.hypot(S.x-PGATE[0],S.y-PGATE[1])<=PGSAFE)return 'x';if(Math.hypot(vx-PGATE[0],vy-PGATE[1])<=PGSAFE)return 'safe';/* รอบ 140: รอบประตูมิติ (จุดฟื้น) เป็นเขตปลอดภัย */
   return null}catch(e){return 'x'}};/* รอบ 140 (ผู้พัฒนาสั่ง): ที่อื่นในทุ่ง null = ใช้กฎสู้ผู้เล่นปกติ ทั้งสองฝ่ายต้องเปิดโหมดสู้ ไม่นับคะแนน */
 /* รอบ 140 (ผู้พัฒนาสั่ง): ตายในโลกใบเล็ก (ถูกผู้เล่นหรืออสูรฆ่า) โทษเหมือนตายข้างนอก (ฟื้นเลือดปราณเต็ม) แต่ฟื้นที่หน้าประตูมิติในโลกใบเล็ก ไม่ออกจากโลก แขกยังเป็นแขกต่อ
    ตะขอนี้อยู่หลังตะขอรอดตาย (กายาอมตะ ทารกวิญญาณหนีร่าง) และก่อนตะขอฟื้นในดินแดนใจกลาง ระหว่างทัณฑ์สายฟ้าใช้ของเดิม */
 {const pwDie=m=>{try{if(TB.on)return false;const z=zoneAt(S.x,S.y);if(!z||!pwZ(z.id))return false;
   if(PD.on)pdEnd('',1);if(CAST.on)castCancel();posAllow();S.hp=mhp();S.qi=mqi();try{pwSize(curL()||1)}catch(e){}S.x=PGATE[0];S.y=PGATE[1]-1;S.med=false;S.alt=0;S.fl=false;S.fear=0;delete S.poison;
   auto=false;walk=false;target=null;mode='play';posNote();PW.dieN=(PW.dieN|0)+1;say(m+' ฟื้นที่หน้าประตูมิติในโลกใบเล็ก ยังอยู่ในโลกนี้');sfx('die');try{save()}catch(e){}return true}catch(e){PW.err++;return false}};pwDie.__pw=1;DIEH.push(pwDie)}/* รอบ 141: ติดป้าย __pw ให้ยันต์คืนชีพแทรกก่อน */
 window.__PWDMSG=(from,nm,x)=>{try{const a=String(x).split('|'),c=a[1],w=a[2]||'';nm=nm20(nm);
   if(c==='r'){if(inFld()&&a[2]&&a[3]){const tN=n=>{try{return HOOK.ttlN?HOOK.ttlN('',n):n}catch(e){return n}};say('ลานประลอง: '+tN(nm20(a[2]))+' ชนะ '+tN(nm20(a[3])))}return}
   if(c==='c'){delete PD.inv[from];delete PD.req[from];if(PD.on&&PD.on.p===from)pdEnd(nm+' เลิกประลองแล้ว',0);return}
   if(c==='n'){if(PD.req[from]){delete PD.req[from];say(nm+' ปฏิเสธคำท้าประลอง')}return}
   if(c==='b'){if(PD.req[from]){delete PD.req[from];say(nm+' กำลังประลองกับคนอื่นอยู่')}return}
   if(!inFld()||w!==wOwn())return pdSend(from,'c');
   if(c==='q'){if(PD.on&&PD.on.p!==from)return pdSend(from,'b');if(PD.req[from]){pdSend(from,'a');return pdStart(from,nm)}PD.inv[from]={n:nm,t:Date.now()};fx54('pwdreq');say(nm+' ท้าเจ้าประลอง กด F7 ตอบรับ ภายใน 1 นาที',1);return}
   if(c==='a'){const r=PD.req[from];if(!r||Date.now()-r.t>60000||PD.on)return pdSend(from,'c');return pdStart(from,nm)}}catch(e){PD.err++}};
 window.__PWDLOSE=(from,nm)=>{S.hp=mhp();S.qi=mqi();S.fear=0;delete S.poison;S.pwdl=(S.pwdl|0)+1;PD.on=null;tele(PSPOT[0],PSPOT[1],2);fx54('pwdlose');say('ลานประลอง: เจ้าพ่ายแพ้ให้ '+(()=>{try{return HOOK.ttlN?HOOK.ttlN(from,nm20(nm)):nm20(nm)}catch(e){return nm20(nm)}})()+' ไม่เสียอะไร '+stat(),1);try{save()}catch(e){}};
 window.__PWDWIN=(from,nm)=>{try{if(!PD.on||PD.on.p!==from)return false;S.pwdw=(S.pwdw|0)+1;PD.on=null;fx54('pwdwin');say('ลานประลอง: เจ้าชนะ '+(()=>{try{return HOOK.ttlN?HOOK.ttlN(from,nm20(nm)):nm20(nm)}catch(e){return nm20(nm)}})()+' '+stat(),1);const me=nm20(S.pname);peers().forEach(v=>{if(v.id!==from)pdSend(v.id,'r',me+'|'+nm20(nm))});try{save()}catch(e){}return true}catch(e){PD.err++;return false}};
 setInterval(()=>{try{const n=Date.now();Object.keys(PD.inv).forEach(p=>{if(n-PD.inv[p].t>60000)delete PD.inv[p]});Object.keys(PD.req).forEach(p=>{if(n-PD.req[p].t>60000){say(PD.req[p].n+' ไม่ได้ตอบรับคำท้า');delete PD.req[p]}});
   const f=inFld(),ia=f&&inPAB(S.x,S.y);if(ia!==PD.inA){PD.inA=ia;say(ia?'เข้าลานประลอง'+(PD.on?' คู่ประลอง '+PD.on.n:' ยังไม่มีคู่ประลอง'):'ออกจากลานประลอง')}
   if(PD.on){if(!f)return pdEnd('ออกจากทุ่งของโลกใบเล็ก การประลองยกเลิก',1);if(peers().some(v=>v.id===PD.on.p))PD.on.seen=n;else if(n-PD.on.seen>30000)return pdEnd('คู่ประลองไม่อยู่ในโลกนี้แล้ว การประลองยกเลิก',1);if(n-PD.on.t>600000)pdEnd('ประลองครบ 10 นาที ยังไม่มีผู้ชนะ การประลองยุติ',1)}}catch(e){PD.err++}},1000);
 {const os=window.__HMSURF,on=window.__HMSN;window.__HMSURF=(zid,x,y)=>zid===PWF&&inPAB(x,y)?'k':os(zid,x,y);window.__HMSN=(zid,x,y)=>zid===PWF&&inPAB(x,y)?'ลานหินประลองกลางทุ่ง':on(zid,x,y)}
 CHK.push(()=>{const o=[];try{if(PD.err>5)o.push('ลานประลองโลกใบเล็ก: ผิดพลาด '+PD.err+' ครั้ง');if(PD.on&&!inFld()&&Date.now()-PD.on.t>5000)o.push('ลานประลองโลกใบเล็ก: สถานะประลองค้างนอกทุ่ง');
   if(MS.some(m=>m&&m.pw&&!m.pwoff&&!m.dead&&inPAB(m.x,m.y)))o.push('ลานประลองโลกใบเล็ก: มีอสูรอยู่ในลาน');if(!Number.isInteger(S.pwdw|0)||(S.pwdw|0)<0||(S.pwdl|0)<0)o.push('ลานประลองโลกใบเล็ก: สถิติผิดรูป')}catch(e){o.push('ตัวตรวจลานประลองพัง '+e.message)}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const f=FZ();const r0=f.r.slice();pwSize(1);if(!(zIn(f,PAB[0],PAB[1])&&zIn(f,PAB[2],PAB[3])&&zIn(f,PSPOT[0],PSPOT[1])))is.push('ลานประลองโลกใบเล็ก: ลานตกนอกทุ่งระดับ 1');f.r=r0;
   if(Math.hypot(PSPOT[0]-PHUT[0],PSPOT[1]-PHUT[1])<5)is.push('ลานประลองโลกใบเล็ก: จุดฟื้นชนกระท่อม');if(PW.reg(PAB[0],PAB[1])!=='meadow'||PW.reg(PAB[2],PAB[3])!=='meadow')is.push('ลานประลองโลกใบเล็ก: ลานไม่อยู่ในทุ่งหญ้า');
   ['pwdreq','pwdstart','pwdwin','pwdlose'].forEach(c=>{if(!SND[c]||!PLA[c])is.push('ลานประลองโลกใบเล็ก: ไม่มีเสียง '+c)})}catch(e){is.push('ลานประลองโลกใบเล็ก ตัวตรวจพัง '+e.message)}});
 /* ---------- รอบ 138: โลกใบเล็กลอยบนฟ้า (ผู้พัฒนาเลือก: ตั้งได้เฉพาะบนฟ้า ครั้งแรกฟรี ย้าย 490 หยก ทุกคนบนพื้นและบนฟ้ารู้ได้ในระยะ 100 ก้าว
    เข้าทางที่ตั้งได้เฉพาะตอนอยู่ในเรือของตัวเอง (ห้องบังคับเรือ) เรืออยู่ห่างไม่เกิน 3 ก้าว / ตั้งที่ได้ตอนเหาะอยู่บนฟ้าหรืออยู่ในเรือ เจ้าของหรือคนที่มีป้ายผ่าน / ประตูมิติและป้ายผ่านยังใช้ได้ทุกที่)
    ที่ตั้งเก็บใน pwpass/{h} ช่อง lx ly lz กฎ: ตั้งครั้งแรกเขียนเองได้ ย้ายต้องมาพร้อมการซื้อ pwmove ครั้งนั้น และลบที่ตั้งทิ้งไม่ได้ ---------- */
 const SKY={said:{},near:{},hum:0,err:0};PW.sky=SKY;
 const hasLoc=v=>!!v&&Number.isFinite(+v.lx)&&Number.isFinite(+v.ly)&&typeof v.lz==='string'&&!!v.lz;
 const skyOk=z=>!!z&&!z.inn&&!/^(bd_|ps_)/.test(z.id)&&!z.mj&&!z.sw&&!/^(mj|sw|sr\d)/.test(z.id);
 const myAir=()=>{try{const z=zoneAt(S.x,S.y);if(!z)return null;if(/^bd_sh/.test(z.id)){const p=S.shp;if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&typeof p.z==='string'&&!S.gst)return{x:p.x,y:p.y,z:p.z,mode:'ship'};return null}
   if(!skyOk(z))return null;return{x:S.x,y:S.y,z:z.id,mode:S.fl?'fly':'ground'}}catch(e){return null}};/* เรือเหาะในเกมนี้ขับบนแผนที่ อยู่ในเรือ = ship / เหาะเอง = fly */PW.myAir=myAir;
 const dir8=(dx,dy)=>DN[Math.round(((Math.atan2(dx,-dy)*180/Math.PI)+360)%360/45)%8];
 const skyList=()=>{const o=[];Object.keys(PASS9.rec).forEach(h=>{const v=PASS9.rec[h];if(hasLoc(v)&&Z.some(z=>z.id===v.lz))o.push({h,v})});return o};
 const skyName=v=>v.u===myUid()?'โลกใบเล็กของเจ้า':'โลกใบเล็กของ '+v.n;
 const skySync=()=>{try{for(let i=W.length-1;i>=0;i--)if(W[i].pwsky)W.splice(i,1);skyList().forEach(({h,v})=>W.push({z:v.lz,n:skyName(v)+' ลอยอยู่บนฟ้า (เข้าได้เฉพาะตอนอยู่บนเรือ)',x:Math.round(+v.lx),y:Math.round(+v.ly),pwsky:h,sky:1}))}catch(e){SKY.err++}};PW.skySync=skySync;
 const skyAt=(p,r)=>{let b=null;skyList().forEach(o=>{const d=Math.hypot(+o.v.lx-p.x,+o.v.ly-p.y);if(d<=r&&(!b||d<b.d))b={h:o.h,v:o.v,d}});return b};
 window.__PWLOCT=()=>{try{const v=PASS9.rec[hOfC(myUid())];if(!hasLoc(v))return ' ยังไม่ได้ตั้งที่ลอยบนฟ้า ตั้งได้ตอนอยู่บนเรือ ใช้ประตูมิติในกระเป๋าหรือห้องบังคับเรือ ครั้งแรกฟรี';const z=Z.find(q=>q.id===v.lz);return ' ลอยอยู่บนฟ้าเหนือ '+(z?z.n:'')+' พิกัด '+Math.round(+v.lx)+','+Math.round(+v.ly)}catch(e){return ''}};
 const landBoat=()=>{try{if(S.fl)A.fly()}catch(e){SKY.err++}};
 async function skyGo(h){mode='play';const v=PASS9.rec[h];if(!v)return say('ไม่พบโลกใบเล็กนี้แล้ว');const me=myUid();if(!me)return say('ต้องออนไลน์จึงเข้าโลกใบเล็กได้');
  if(v.u===me){landBoat();return pwGo()}
  const it=(Array.isArray(S.inv)?S.inv:[]).find(a=>{const m=a&&PSR.exec(String(a.id));return m&&m[1]===h});if(!it)return say('ต้องมีป้ายผ่าน'+skyName(v).replace('โลกใบเล็ก','โลกใบเล็ก')+' จึงเข้าได้ ขอป้ายผ่านจากเจ้าของ');
  landBoat();return pwPassGo(it.id)}
 PW.skyGo=skyGo;
 const locPut=async(M,h,loc)=>{const u=M.auth.currentUser.uid,ref=M.rt.ref(M.rdb,'pwpass/'+h),cur=(await M.rt.get(ref)).val();if(hasLoc(cur))throw new Error('paid');
  const b=carry(cur,{u,n:String(S.pname||'ผู้ฝึกตน').slice(0,24),r:cur&&Number.isFinite(+cur.r)?Math.floor(+cur.r):0,t:M.rt.serverTimestamp(),lx:loc.x,ly:loc.y,lz:loc.z});const st=cur&&Number.isInteger(cur.s)?cur.s:Math.max(0,Math.min(100,S.step|0));
  try{await M.rt.set(ref,Object.assign({s:st},b))}catch(e){if(!/permission/i.test(String(e&&(e.code||e.message)||e)))throw e;await M.rt.set(ref,b)}PASS9.rec[h]=Object.assign({},PASS9.rec[h]||{},{u,n:b.n,r:b.r,lx:loc.x,ly:loc.y,lz:loc.z});skySync()};
 async function placeSky(){mode='play';const p=myAir();if(!p||!(p.mode==='fly'||p.mode==='ship'))return say('ตั้งโลกใบเล็กได้เฉพาะตอนอยู่บนฟ้าหรือในเรือ');
  const z=Z.find(q=>q.id===p.z);if(!skyOk(z))return say('เหนือที่นี่ตั้งโลกใบเล็กไม่ได้ ไปเหนือแผนที่กลางแจ้ง');const M=M9();if(!M)return say('ต้องออนไลน์จึงตั้งโลกใบเล็กได้');if(!pwLv())return say('ต้องมีโลกใบเล็กก่อน');
  try{const u=myUid(),h=await hOf(u),lv=(await M.rt.get(M.rt.ref(M.rdb,'premown/'+u+'/pw'))).val();if(typeof lv!=='number')return say('ระดับโลกใบเล็กยังไม่อยู่บนเซิร์ฟเวอร์ ให้ผู้พัฒนาตั้งให้ก่อน');
   const cur=(await M.rt.get(M.rt.ref(M.rdb,'pwpass/'+h))).val(),x=Math.round(p.x),y=Math.round(p.y),loc={x,y,z:z.id};
   if(hasLoc(cur)&&cur.lz===z.id&&Math.hypot(+cur.lx-x,+cur.ly-y)<3)return say('โลกใบเล็กของเจ้าลอยอยู่ตรงนี้แล้ว');
   if(!hasLoc(cur))return conf('ตั้งโลกใบเล็กของเจ้าให้ลอยบนฟ้าเหนือ '+z.n+' ตรงนี้ ครั้งแรกฟรี ผู้เล่นทุกคนในระยะ 100 ก้าวทั้งบนพื้นและบนฟ้าจะรู้ว่ามีโลกลอยอยู่ เข้าได้เฉพาะเจ้าและคนที่มีป้ายผ่าน และต้องอยู่บนเรือ',async()=>{mode='play';try{await locPut(M,h,loc);fx54('pwsky');try{save()}catch(e){}say('โลกใบเล็กลอยอยู่เหนือ '+z.n+' แล้ว ย้ายครั้งละ '+window.__PRMPRICE('pwmove')+' หยก')}catch(e){SKY.err++;say(/permission/i.test(String(e&&(e.code||e.message)||e))?'เซิร์ฟเวอร์ยังไม่รับที่ตั้งโลกใบเล็ก ผู้พัฒนาต้องวางกฎฐานข้อมูลชุดใหม่ก่อน':'ตั้งไม่สำเร็จ ลองใหม่')}});
   const oz=Z.find(q=>q.id===cur.lz);
   conf('ย้ายโลกใบเล็กมาลอยเหนือ '+z.n+' ตรงนี้ ใช้ '+window.__PRMPRICE('pwmove')+' หยก ที่เดิมลอยอยู่เหนือ '+(oz?oz.n:'')+' ป้ายผ่านทุกใบยังใช้ได้',async()=>{mode='play';
    const r=await window.__PRMBUYX('pwmove',async(M2,u2)=>{const c2=(await M2.rt.get(M2.rt.ref(M2.rdb,'pwpass/'+h))).val()||cur;const rec=carry(c2,{u:u2,n:String(S.pname||'ผู้ฝึกตน').slice(0,24),r:Number.isFinite(+c2.r)?Math.floor(+c2.r):0,t:M2.rt.serverTimestamp(),lx:x,ly:y,lz:z.id});if(Number.isInteger(c2.s))rec.s=c2.s;const ex={};ex['pwpass/'+h]=rec;return ex});
    if(!r.ok)return say(r.msg);PASS9.rec[h]=Object.assign({},PASS9.rec[h]||{},{lx:x,ly:y,lz:z.id});skySync();fx54('pwsky');say('ย้ายโลกใบเล็กมาลอยเหนือ '+z.n+' แล้ว หยกเหลือ '+Math.round(r.b).toLocaleString('en-US'))})}catch(e){SKY.err++;say('ตั้งไม่สำเร็จ ลองใหม่')}}
 PW.placeSky=placeSky;
 window.__PWSKYMI=()=>{try{const p=myAir();if(!p||p.mode!=='ship')return[];const L=[],b=skyAt(p,3);if(b)L.push({t:'เข้า'+skyName(b.v)+' ที่ลอยอยู่เหนือเรือ',a:'pwsky',h:b.h});if(pwLv()&&!S.pwg){const v=PASS9.rec[hOfC(myUid())];L.push({t:hasLoc(v)?'ย้ายโลกใบเล็กของเจ้ามาลอยเหนือเรือตรงนี้ '+window.__PRMPRICE('pwmove')+' หยก':'ตั้งโลกใบเล็กของเจ้าให้ลอยเหนือเรือตรงนี้ ครั้งแรกฟรี',a:'pwsky',set:1})}return L}catch(e){return[]}};
 window.__PWSKYGO=x=>{if(x&&x.set)return placeSky();if(x&&x.h)return skyGo(x.h)};
 {const ou=useItem;useItem=function(id){try{if(id==='pw_1'&&S.inv.some(a=>a&&a.id==='pw_1')){const p=myAir();if(p&&(p.mode==='fly'||p.mode==='ship')&&pwLv()&&!S.pwg){mode='play';mn=null;const v=PASS9.rec[hOfC(myUid())];
     return menu('ประตูมิติโลกใบเล็ก',[{t:'เข้าโลกใบเล็กของเจ้า',a:'go'},{t:hasLoc(v)?'ย้ายโลกใบเล็กมาลอยบนฟ้าตรงนี้ '+window.__PRMPRICE('pwmove')+' หยก':'ตั้งโลกใบเล็กให้ลอยบนฟ้าตรงนี้ ครั้งแรกฟรี',a:'set'}],{ent:x=>{mode='play';if(x.a==='set')return placeSky();landBoat();return pwGo()}})}}}catch(e){SKY.err++}return ou.apply(this,arguments)}}
 {const oe=A.enter;A.enter=function(){try{if(!PEND&&mode==='play'){const p=myAir();if(p&&p.mode==='fly'){const b=skyAt(p,3);if(b&&!W.some(w=>!w.pwsky&&w.z===p.z&&dist(S,w)<=2)){say(skyName(b.v)+' ลอยอยู่ตรงนี้ ขับเรือเข้าใกล้ 3 ก้าว แล้วเข้าที่ห้องบังคับเรือ');return}}}}catch(e){SKY.err++}return oe.apply(this,arguments)}}
 Object.assign(SND,{pwsky:[['portal',.5,0],['swell',.4,.35],['gong',.3,.8]]});try{if(Array.isArray(REG)&&PLA){if(!REG.includes('pwsky'))REG.push('pwsky');PLA.pwsky=SND.pwsky}}catch(e){err('เสียงโลกบนฟ้า',e)}
 setInterval(()=>{try{const p=myAir(),now=Date.now();if(!p)return;const L=skyList();
   L.forEach(({h,v})=>{const dx=+v.lx-p.x,dy=+v.ly-p.y,d=Math.hypot(dx,dy);
    if(d>130){delete SKY.said[h];delete SKY.near[h];return}if(d>100)return;const nm=skyName(v),up=p.mode==='ship'?'เหนือเรือ':'บนฟ้า';
    if(!SKY.said[h]){SKY.said[h]=now;say((d<3?'ตรงนี้':up+'ทาง'+dir8(dx,dy)+' ห่าง '+Math.round(d)+' ก้าว')+' มี'+nm+'ลอยอยู่'+(p.mode==='ship'?hintS('skyin','ขับเรือเข้าใกล้ 3 ก้าว แล้วเข้าที่ห้องบังคับเรือ',''):' เข้าได้เฉพาะตอนอยู่บนเรือ'))}
    if(d<=3&&p.mode==='ship'&&!SKY.near[h]){SKY.near[h]=now;say('เรืออยู่ใต้'+nm+'แล้ว เข้าได้ที่ห้องบังคับเรือ')}else if(d>6)delete SKY.near[h]});
   if(now-SKY.hum>8000){const b=skyAt(p,100);if(b){SKY.hum=now;const g=.06+.3*(1-b.d/100);let pan=0;try{if(p.mode!=='ship'&&HOOK.spAt){const q=HOOK.spAt(+b.v.lx,+b.v.ly,100);if(q)pan=q.pan}}catch(e){}let ok=false;try{ok=!!(HOOK.envK&&HOOK.envK('portal',{g,pan,att:.6,rel:1.5,bus:'amb'}))}catch(e){}if(!ok)try{snd18('portal',g)}catch(e){}}}}catch(e){SKY.err++}},2000);
 /* ---------- รอบ 138: สำนักส่วนตัวในโลกใบเล็ก (ผู้พัฒนาเลือก: เหมือนสำนักข้างนอก ใช้ป้ายย้ายสำนักใบละครั้ง)
    เจ้าของยืนในทุ่งของโลกตัวเอง ใช้ป้ายย้ายสำนักหรือตราก่อตั้ง / ห้ามทับกระท่อม ประตูมิติ ตาน้ำ สระ ลานประลอง / แขกในโลกนั้นเห็นอาคารสำนัก คนนอกโลกไม่เห็น */
 window.__PWOWNF=()=>{try{const z=zoneAt(S.x,S.y);return !!z&&z.id===PWF&&!!pwLv()&&!S.pwg}catch(e){return false}};
 window.__PWSITEX=(zid,R)=>{try{if(zid!==PWF)return '';const ov=(a0,b0,a1,b1)=>!(R.a1<a0||R.a0>a1||R.b1<b0||R.b0>b1);
   if(ov(PAB[0]-3,PAB[1]-3,PAB[2]+3,PAB[3]+3))return 'ทับลานประลอง ขยับออกไปอีก';if(ov(PHUT[0]-12,PHUT[1]-12,PHUT[0]+12,PHUT[1]+16))return 'ใกล้กระท่อมและประตูมิติเกินไป ขยับออกไปอีก';
   if(ov(PSPR[0]-6,PSPR[1]-6,PSPR[0]+6,PSPR[1]+6)||Math.hypot(Math.max(R.a0,Math.min(PPOND.c[0],R.a1))-PPOND.c[0],Math.max(R.b0,Math.min(PPOND.c[1],R.b1))-PPOND.c[1])<PPOND.r+4)return 'ใกล้สระน้ำวิญญาณเกินไป ขยับออกไปอีก';
   const f=FZ(),L1=pwHalf(1);if(R.a0<PCX-L1+2||R.a1>PCX+L1-2||R.b0<PCY-L1+2||R.b1>PCY+L1-2)return 'ต้องตั้งในเขตทุ่งระดับ 1 (ห่างกระท่อมไม่เกิน 145 ก้าว)';return ''}catch(e){return 'ตรวจที่ตั้งไม่สำเร็จ'}};
 {const op=pwPop;PW.popf=()=>{const n=op();try{MS.forEach(m=>{if(m&&m.pw&&!m.pwb&&!m.pwoff&&Array.isArray(m.home)&&solidAt(m.home[0],m.home[1])){m.pwoff=1;m.dead=OFF;m.hp=0;if(m.ai)m.ai.st='dead'}})}catch(e){}return n}}
 CHK.push(()=>{const o=[];try{if(SKY.err>5)o.push('โลกใบเล็กบนฟ้า: ผิดพลาด '+SKY.err+' ครั้ง');W.forEach(w=>{if(w.pwsky){const z=zoneAt(w.x,w.y);if(!z)o.push('โลกใบเล็กบนฟ้า: ที่ตั้งนอกแผนที่ '+w.n)}});
   const p=S.ps;if(p&&p.z===PWF&&!S.pwg&&inPW()&&!SOLID.some(q=>q.ps))o.push('สำนักในโลกใบเล็ก: ไม่มีอาคารสำนักในโลกของเจ้า');if(p&&p.z===PWF&&S.pwg&&SOLID.some(q=>q.ps))o.push('สำนักในโลกใบเล็ก: อาคารสำนักของเจ้าโผล่ในโลกของคนอื่น')}catch(e){o.push('ตัวตรวจโลกบนฟ้าพัง '+e.message)}return o});
 /* ---------- รอบ 139: บ้านหรือคฤหาสน์ในโลกใบเล็ก (ผู้พัฒนาเลือก: ตั้งครั้งแรกฟรี ย้ายจุดหรือย้ายออกครั้งละ 490 หยก โฉนดยังใช้ได้ปกติ เดินไปที่ประตูบ้านในโลกก็ได้
    คนที่อยู่ในโลกนั้นเห็นตัวบ้าน และเข้าเป็นแขกได้ ใช้ห้องเงียบ ค่ายกลรวมปราณ ลานประลอง ได้ครึ่งหนึ่ง)
    บนเซิร์ฟเวอร์ pwpass/{h} ช่อง hx hy (ประตูบ้าน) ht (ระดับบ้าน) hc (จำนวนครั้งที่ตั้งหรือย้าย) กฎ: hc เพิ่มทีละ 1 ครั้งแรกฟรี ครั้งต่อไปต้องมาพร้อมการซื้อ hmmove / ที่ตั้งเปลี่ยนต้องเพิ่ม hc ---------- */
 const HWS=t=>({w:7+2*t,h:5+t});PW.HWS=HWS;
 const hwRect=(x,y,t)=>{const q=HWS(t),x0=x-(q.w>>1);return{x0,x1:x0+q.w-1,y0:y-q.h,y1:y-1}};
 const hasHw=v=>!!v&&Number.isFinite(+v.hx)&&Number.isFinite(+v.hy)&&Number.isInteger(+v.ht)&&+v.ht>=1&&+v.ht<=6;
 const HWD={sig:'',err:0};PW.hw=HWD;
 const hwOwnerRec=()=>{const o=wOwn();if(!o)return null;const h=hOfC(o);return h&&PASS9.rec[h]?{o,h,v:PASS9.rec[h]}:null};
 const hwSync=()=>{try{const R=hwOwnerRec(),sg=R&&hasHw(R.v)?[R.o,R.v.hx,R.v.hy,R.v.ht,R.v.n].join('|'):'';if(sg===HWD.sig)return;HWD.sig=sg;
   for(let i=W.length-1;i>=0;i--)if(W[i].pwhouse)W.splice(i,1);for(let i=SOLID.length-1;i>=0;i--)if(SOLID[i].pwh)SOLID.splice(i,1);if(!sg)return;
   const v=R.v,t=+v.ht,me=R.o===myUid(),nm=(HT[t]?HT[t].n:'บ้าน')+(me?'ของเจ้า':'ของ '+v.n);const q=HWS(t);
   const dw={z:PWF,n:'ประตู'+nm+' (กด Enter เข้า)',x:Math.round(+v.hx),y:Math.round(+v.hy),pw:1,pwhouse:1,ow:R.o,ht:t,on:String(v.n||'').slice(0,24)};W.push(dw);const sl=mkSolid(nm,dw,q.w,q.h,'S','pwh_'+t);sl.pwh=1;SOLID.push(sl);
   MS.forEach(m=>{if(m&&m.pw&&!m.pwb&&!m.dead&&m.x>=sl.x0-1&&m.x<=sl.x1+1&&m.y>=sl.y0-1&&m.y<=sl.y1+1){m.pwoff=1;m.dead=OFF;m.hp=0;if(m.ai)m.ai.st='dead'}})}catch(e){HWD.err++}};PW.hwSync=hwSync;
 setInterval(hwSync,1000);
 const hwSite=(x,y,t)=>{const R=hwRect(x,y,t),L1=pwHalf(1),ov=(a0,b0,a1,b1)=>!(R.x1+2<a0||R.x0-2>a1||R.y1+2<b0||R.y0-2>b1);
  if(R.x0<PCX-L1+3||R.x1>PCX+L1-3||R.y0<PCY-L1+3||y+2>PCY+L1-3)return 'ต้องตั้งในเขตทุ่งระดับ 1 (ห่างกระท่อมไม่เกิน 145 ก้าว)';
  if(ov(PAB[0]-3,PAB[1]-3,PAB[2]+3,PAB[3]+3))return 'ทับลานประลอง ขยับออกไปอีก';if(ov(PHUT[0]-12,PHUT[1]-12,PHUT[0]+12,PHUT[1]+16))return 'ใกล้กระท่อมและประตูมิติเกินไป ขยับออกไปอีก';
  if(ov(PSPR[0]-6,PSPR[1]-6,PSPR[0]+6,PSPR[1]+6)||Math.hypot(Math.max(R.x0,Math.min(PPOND.c[0],R.x1))-PPOND.c[0],Math.max(R.y0,Math.min(PPOND.c[1],R.y1))-PPOND.c[1])<PPOND.r+5)return 'ใกล้สระน้ำวิญญาณเกินไป ขยับออกไปอีก';
  for(let a=R.x0-2;a<=R.x1+2;a++)for(let b=R.y0-2;b<=y+1;b++){const so=solidAt(a,b);if(so&&!so.pwh)return 'มี'+so.n+'อยู่ใกล้ ต้องมีที่ว่างรอบตัวบ้าน';const zq=zoneAt(a,b);if(!zq||zq.id!==PWF)return 'ใกล้ขอบโลกเกินไป';try{const ws=window.__AUDIO&&window.__AUDIO.waterSurf;if(ws&&ws(a,b))return 'มีน้ำอยู่ ตั้งบ้านบนน้ำไม่ได้'}catch(e){}}
  {const P0=PW.PBOSS0;if(Array.isArray(P0)&&Math.hypot(Math.max(R.x0-P0[0],0,P0[0]-R.x1),Math.max(R.y0-P0[1],0,P0[1]-(y+2)))<30)return 'ใกล้ถ้ำราชันอสูรประจำโลกเกินไป ขยับออกไปอีก'}/* รอบ 145 */
  const w=W.find(q=>q.z===PWF&&!q.pwhouse&&!q.lm&&q.x>=R.x0-2&&q.x<=R.x1+2&&q.y>=R.y0-2&&q.y<=y+2);if(w)return 'ใกล้ '+String(w.n).replace(/ \(.*$/,'').slice(0,30)+' เกินไป';return ''};PW.hwSite=hwSite;
 const hwPut=async(mod,paid)=>{const M=M9();if(!M)return{ok:false,msg:'ต้องออนไลน์'};const u=myUid(),h=await hOf(u);const lv=(await M.rt.get(M.rt.ref(M.rdb,'premown/'+u+'/pw'))).val();if(typeof lv!=='number')return{ok:false,msg:'ระดับโลกใบเล็กของเจ้ายังไม่อยู่บนเซิร์ฟเวอร์ ให้ผู้พัฒนาตั้งให้ที่ F8 กระเป๋าหยกผู้เล่น'};
  const build=async(M2,u2)=>{const c=(await M2.rt.get(M2.rt.ref(M2.rdb,'pwpass/'+h))).val();const hc=c&&Number.isInteger(c.hc)?c.hc:0;const b=carry(c,Object.assign({u:u2,n:String(S.pname||'ผู้ฝึกตน').slice(0,24),r:c&&Number.isFinite(+c.r)?Math.floor(+c.r):0,t:M2.rt.serverTimestamp(),hc:hc+1},mod));if(c&&Number.isInteger(c.s))b.s=c.s;else b.s=Math.max(0,Math.min(100,S.step|0));return{b,hc}};
  if(!paid){try{const{b,hc}=await build(M,u);if(hc>0)return{ok:false,msg:'paid'};try{await M.rt.set(M.rt.ref(M.rdb,'pwpass/'+h),b)}catch(e){if(!/permission/i.test(String(e&&(e.code||e.message)||e)))throw e;delete b.s;await M.rt.set(M.rt.ref(M.rdb,'pwpass/'+h),b)}PASS9.rec[h]=Object.assign({},PASS9.rec[h]||{},b);delete PASS9.rec[h].t;return{ok:true}}catch(e){return{ok:false,msg:/permission/i.test(String(e&&(e.code||e.message)||e))?'เซิร์ฟเวอร์ยังไม่รับบ้านในโลกใบเล็ก ผู้พัฒนาต้องวางกฎฐานข้อมูลชุดใหม่ก่อน':'ทำรายการไม่สำเร็จ ลองใหม่'}}}
  let nb=null;const r=await window.__PRMBUYX('hmmove',async(M2,u2)=>{const{b}=await build(M2,u2);nb=b;const ex={};ex['pwpass/'+h]=b;return ex});if(r.ok&&nb){PASS9.rec[h]=Object.assign({},PASS9.rec[h]||{},nb);if(mod.hout){delete PASS9.rec[h].hx;delete PASS9.rec[h].hy;delete PASS9.rec[h].ht}delete PASS9.rec[h].t}return r};
 async function hwPlace(){mode='play';mn=null;const t=hmT();if(!t)return say('ยังไม่มีบ้าน ซื้อโฉนดที่สำนักงานถ้ำพำนัก');if(!window.__PWOWNF())return say('ตั้งบ้านได้เฉพาะในทุ่งของโลกใบเล็กของเจ้าเอง');
  const x=S.x,y=S.y-1,e=hwSite(x,y,t);if(e)return say('ตั้งบ้านตรงนี้ไม่ได้ '+e);const own=PASS9.rec[hOfC(myUid())],paid=!!(own&&Number.isInteger(own.hc)&&own.hc>0),pr=window.__PRMPRICE('hmmove');
  conf((paid?'ย้าย':'ตั้ง')+HT[t].n+'ของเจ้ามาไว้ตรงหน้าเจ้าในโลกใบเล็ก ประตูบ้านอยู่ทางเหนือของเจ้า ตัวบ้านกว้าง '+HWS(t).w+' ยาว '+HWS(t).h+' ก้าว '+(paid?'ใช้ '+pr+' หยก':'ครั้งแรกฟรี')+' ของในบ้านอยู่ครบ โฉนดยังใช้ได้ คนในโลกนี้เห็นบ้านและเข้าเป็นแขกได้',async()=>{mode='play';
   const r=await hwPut({hx:x,hy:y,ht:t},paid);if(!r.ok){if(r.msg==='paid')return say('เคยตั้งบ้านในโลกแล้ว การย้ายต้องใช้ '+pr+' หยก ลองใหม่');return say(r.msg)}HWD.sig='\u0000';/* รอบ 141: บังคับคิดใหม่ (เดิมตั้งเป็นค่าว่าง ตรงกับสถานะไม่มีบ้าน ประตูเก่าค้าง) */hwSync();fx54('hmin');try{save()}catch(e){}say(HT[t].n+'ตั้งในโลกใบเล็กแล้ว ประตูอยู่ทางเหนือ 1 ก้าว'+(paid?' หยกเหลือ '+Math.round(r.b).toLocaleString('en-US'):''))})}
 async function hwOut(){mode='play';mn=null;const own=PASS9.rec[hOfC(myUid())];if(!hasHw(own))return say('บ้านของเจ้ายังไม่ได้อยู่ในโลกใบเล็ก');const pr=window.__PRMPRICE('hmmove');
  conf('ย้ายบ้านออกจากโลกใบเล็ก กลับไปเป็นบ้านแบบเดิม เข้าด้วยโฉนด ใช้ '+pr+' หยก',async()=>{mode='play';const r=await hwPut({hout:1},true);if(!r.ok)return say(r.msg);HWD.sig='\u0000';/* รอบ 141: บังคับคิดใหม่ (เดิมตั้งเป็นค่าว่าง ตรงกับสถานะไม่มีบ้าน ประตูเก่าค้าง) */hwSync();try{save()}catch(e){}say('ย้ายบ้านออกจากโลกใบเล็กแล้ว หยกเหลือ '+Math.round(r.b).toLocaleString('en-US'))})}
 PW.hwPlace=hwPlace;PW.hwOut=hwOut;
 const hwEnterOwn=(bx,by)=>{const t=hmT();if(!t)return say('ยังไม่มีบ้าน');const e=busy();if(e)return say(e);const h=hm();h.back={x:bx,y:by};h.bpw=1;const R=HIN(t);if(!drP('bd_hm'+t))fx54('hmin');tele(R.ex[0],R.ex[1]-1,0);try{save()}catch(x){}
  say('เข้าสู่'+HT[t].n+'ของเจ้า มี '+HT[t].rooms.length+' ห้อง'+hintS('homein','กด M เลือกห้องแล้วเดินไป',''))};
 function hwDoor(w){if(w.ow===myUid())return hwEnterOwn(w.x,w.y+1);const t=w.ht;if(!HT[t])return say('บ้านนี้ยังไม่พร้อม');const e=busy();if(e)return say(e);
  S.hwg={o:w.ow,n:w.on||'เจ้าของ',ht:t,t:Date.now(),dx:w.x,dy:w.y+1};const R=HIN(t);if(!drP('bd_hm'+t))fx54('hmguest');tele(R.ex[0],R.ex[1]-1,0);try{save()}catch(x){}
  say('เข้าสู่'+HT[t].n+'ของ '+S.hwg.n+' ในฐานะแขก')}
 {const ol=leaveHome;leaveHome=function(q){try{const g=S.hwg;if(g){delete S.hwg;if(!drP('bd_hm'+g.ht))fx54('hmout');tele(g.dx,g.dy,4);try{save()}catch(e){}if(!q)say('ออกจากบ้านของ '+g.n+' กลับมาที่หน้าบ้านในโลกใบเล็ก');return}
   const h=hm();if(h.bpw){h.bpw=0;const b=h.back,z=b&&Number.isFinite(b.x)?zoneAt(b.x,b.y):null;if(z&&z.id===PWF&&pwLv()&&!S.pwg){if(!drP('bd_hm'+hmT()))fx54('hmout');tele(b.x,b.y,4);try{save()}catch(e){}if(!q)say('ออกจากบ้าน กลับมาที่โลกใบเล็ก');return}}}catch(e){HWD.err++}return ol.apply(this,arguments)}}
 {const og=goHome;goHome=function(){try{const z=zoneAt(S.x,S.y);if(S.pwg&&z&&pwZ(z.id))return say('เจ้าเป็นแขกในโลกใบเล็กของ '+S.pwg.n+' ออกก่อนจึงใช้โฉนดได้');if(z&&z.id===PWF&&pwLv()&&!S.pwg)return hwEnterOwn(S.x,S.y);hm().bpw=0}catch(e){HWD.err++}return og.apply(this,arguments)}}
 window.__PWDEED=id=>{try{if(window.__PWOWNF&&window.__PWOWNF()&&hmT()){mode='play';mn=null;const own=PASS9.rec[hOfC(myUid())],pr=window.__PRMPRICE('hmmove'),paid=!!(own&&Number.isInteger(own.hc)&&own.hc>0);
     const L=[{t:'เข้าบ้านของเจ้า',a:'in'},{t:(hasHw(own)?'ย้ายบ้านมาตั้งตรงหน้าเจ้า ':'ตั้งบ้านในโลกใบเล็กตรงหน้าเจ้า ')+(paid?pr+' หยก':'ครั้งแรกฟรี'),a:'set'}];if(hasHw(own))L.push({t:'ย้ายบ้านออกจากโลกใบเล็ก '+pr+' หยก',a:'out'});
     menu('โฉนดบ้าน ในโลกใบเล็กของเจ้า',L,{ent:x=>{mode='play';if(x.a==='set')return hwPlace();if(x.a==='out')return hwOut();return hwEnterOwn(S.x,S.y)}});return true}}catch(e){HWD.err++}return false};/* เรียกจากตัวใช้โฉนดบ้าน */
 {const ov=window.__HGV;window.__HGV=(v,z)=>{try{const ht=hmOf(z);if(ht&&!pwZ(z)){const id=String(v.id).split('~')[0],pg=typeof v.pg==='string'?v.pg:'';const cz=zoneAt(S.x,S.y);
     if(S.hwg){if(!cz||hmOf(cz.id)!==S.hwg.ht||ht!==S.hwg.ht)return false;return id===S.hwg.o||(!!pg&&pg===S.hwg.o)}
     const me=myUid();if(me&&pg===me&&ht===hmT()&&cz&&hmOf(cz.id)===ht&&hasHw(PASS9.rec[hOfC(me)]))return true}}catch(e){HWD.err++}return ov?ov(v,z):false}}
 const medHwg183=()=>{const g=S.hwg;if(!g)return 0;const z=zoneAt(S.x,S.y);if(!z||hmOf(z.id)!==g.ht)return 0;const rb=window.__HMROOM(z.id);if(rb!=='med'&&rb!=='gath')return 0;const b=(+((MEDB[rb]||[])[g.ht])||0)*.5;return b>0?b:0};medReg183('hwg','แขกในบ้านที่ตั้งในโลกใบเล็ก',medHwg183);
 setInterval(()=>{try{const g=S.hwg;if(!g)return;const z=zoneAt(S.x,S.y);if(!z||hmOf(z.id)!==g.ht){delete S.hwg;return}
   if(S.med){const b=medHwg183();if(b>0)medAdd183(medBase()*b*(typeof spd==='number'&&spd>0?spd:1),'hwg')}}catch(e){HWD.err++}},1000);
 CHK.push(()=>{const o=[];try{if(HWD.err>5)o.push('บ้านในโลกใบเล็ก: ผิดพลาด '+HWD.err+' ครั้ง');const hs=SOLID.filter(q=>q.pwh),hw=W.filter(w=>w.pwhouse);if(hs.length!==hw.length||hs.length>1)o.push('บ้านในโลกใบเล็ก: อาคาร '+hs.length+' ประตู '+hw.length);
   hw.forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==PWF)o.push('บ้านในโลกใบเล็ก: ประตูตกนอกทุ่ง')});if(S.hwg&&!(zoneAt(S.x,S.y)&&hmOf(zoneAt(S.x,S.y).id)===S.hwg.ht)&&Date.now()-(S.hwg.t||0)>5000)o.push('บ้านในโลกใบเล็ก: สถานะแขกค้างนอกบ้าน')}catch(e){o.push('ตัวตรวจบ้านในโลกพัง '+e.message)}return o});
 /* ---------- รอบ 139: ปล่อยสัตว์อสูรทุกตัวเดินเล่นในโลกใบเล็ก (ผู้พัฒนาเลือก: ช่วยสู้อสูรป่า ได้แต้มเองทีละนิด แขกเห็นและได้ยิน)
    ปล่อยได้ทุกตัวในแหวนและในคอก ตัวที่เรียกออกมาอยู่กับเจ้าเหมือนเดิมหนึ่งตัว ออกไปข้างนอกก็ใช้ตัวเดียวตามปกติ
    รายชื่อบนเซิร์ฟเวอร์ pwpet/{h} = {L:'ชนิด|ชื่อ|ระดับ;...', t} ทุกเครื่องในโลกนั้นคิดตำแหน่งเดินเล่นเองจากเวลาเซิร์ฟเวอร์ ได้ตำแหน่งตรงกันโดยไม่ต้องส่งตำแหน่ง
    สู้อสูร: คิดในเครื่องเจ้าของ (ความเสียหายนับเป็นของเจ้าของ ส่งผ่านเลือดอสูรร่วม) / แต้มเอง: ทุกนาที 0.5% ของแต้มที่ต้องใช้เลื่อนระดับ ---------- */
 const RM9={L:[],k:'',sub:null,subH:'',w:[],err:0,last:{},xpT:0,figT:0,callT:{},put:'',putT:0};PW.roam=RM9;
 const roamOwn=()=>{try{const now=Date.now();if(!S.pwRoam)return[];const P=PETAPI9;if(!P)return[];const out=[];(P.pets()||[]).concat(Array.isArray(S.pen)?S.pen:[]).forEach(p=>{if(p&&p.id!==S.petOut&&MD[p.k]&&!(p.dt>now))out.push(p)});return out.slice(0,40)}catch(e){return[]}};
 const roamEnc=L=>L.map(p=>[p.k,String(p.n||'').replace(/[|;]/g,'').slice(0,20),p.rm|0].join('|')).join(';').slice(0,3800);
 const roamDec=s0=>String(s0||'').split(';').filter(Boolean).slice(0,40).map(x=>{const a=x.split('|');return{k:a[0],n:a[1]||'',rm:+a[2]||0}}).filter(p=>MD[p.k]);
 const statBad=(x,y)=>Math.hypot(x-PHUT[0],y-PHUT[1])<16||Math.hypot(x-PGATE[0],y-PGATE[1])<8||Math.hypot(x-PSPR[0],y-PSPR[1])<5||Math.hypot(x-PPOND.c[0],y-PPOND.c[1])<PPOND.r+3||inPAB(x,y,3);
 const RSEG=15000,L1H=pwHalf(1)-6;
 const roamWp=(h,j,n)=>{const A=rngOf(h+'|pa|'+j);let ax=PCX,ay=PCY+60;for(let t=0;t<40;t++){const x=PCX-L1H+Math.floor(A()*2*L1H),y=PCY-L1H+Math.floor(A()*2*L1H);if(!statBad(x,y)){ax=x;ay=y;break}}
   const R=rngOf(h+'|'+j+'|'+n);for(let t=0;t<6;t++){const x=Math.max(PCX-L1H,Math.min(PCX+L1H,ax-12+Math.floor(R()*25))),y=Math.max(PCY-L1H,Math.min(PCY+L1H,ay-12+Math.floor(R()*25)));if(!statBad(x,y))return[x,y]}return[ax,ay]};
 const roamPos=(h,j,t)=>{const n=Math.floor(t/RSEG),f=(t%RSEG)/RSEG,a=roamWp(h,j,n),b=roamWp(h,j,n+1);return[Math.round(a[0]+(b[0]-a[0])*f),Math.round(a[1]+(b[1]-a[1])*f)]};PW.roamPos=roamPos;
 const roamOwner=()=>{const o=wOwn();return o?{o,h:hOfC(o)}:null};
 window.__PWROAMM=title=>{const L=roamOwn(),all=(PETAPI9&&PETAPI9.pets?PETAPI9.pets():[]).length+(Array.isArray(S.pen)?S.pen.length:0);
  menu(title+' '+(S.pwRoam?'ปล่อยสัตว์อสูรเดินเล่นอยู่ '+L.length+' ตัว':'ยังไม่ได้ปล่อยสัตว์อสูร'),[{t:S.pwRoam?'เรียกสัตว์อสูรทุกตัวกลับ':'ปล่อยสัตว์อสูรทุกตัวให้เดินเล่นในโลกนี้ '+all+' ตัว',a:'t'},{t:'ตัวที่เดินเล่นช่วยสู้อสูรป่า และได้แต้มเองทุกนาทีทีละนิด',a:'i'},{t:'ดูความพร้อมของทุกตัว (ได้แต้มครึ่งหนึ่งเมื่อเจ้านั่งสมาธิในโลกนี้)',a:'u'}],
   {ent:x=>{mode='play';if(x.a==='i')return say(x.t);if(x.a==='u'){const U=pwUnits();if(!U.length)return say('ยังไม่มีสัตว์อสูรหรือคนในสำนัก');const T=window.__UNIT134;return menu('ความพร้อม '+U.length+' ตัว',U.map(u=>{const nd=Math.max(1,u.pet?PETAPI9.need(u.o):(T?T.need(u):1)),xp=u.pet?u.o.xp:(+u.o.xp84||0),lv=u.pet?u.o.rm:(T?T.lv(u):0);return{t:(u.pet?'สัตว์อสูร ':(u.o.r==='e'?'ผู้อาวุโส ':'ศิษย์ '))+u.o.n+' '+realmName(lv)+' ความพร้อม '+Math.min(100,Math.floor(xp/nd*100))+'%'}}),{ent:y=>say(y.t,1)})}
    S.pwRoam=S.pwRoam?0:1;try{save()}catch(e){}const n=roamOwn().length;fx54(S.pwRoam?'pwroam':'pwout');RM9.put='';say(S.pwRoam?(n?'ปล่อยสัตว์อสูร '+n+' ตัวออกเดินเล่นแล้ว':'ยังไม่มีสัตว์อสูรให้ปล่อย'):'เรียกสัตว์อสูรทุกตัวกลับแล้ว')}})};
 Object.assign(SND,{pwroam:[['rustle',.5,0],['swell',.35,.3]]});try{if(Array.isArray(REG)&&PLA){if(!REG.includes('pwroam'))REG.push('pwroam');PLA.pwroam=SND.pwroam}}catch(e){}
 /* เจ้าของ: ส่งรายชื่อขึ้นเซิร์ฟเวอร์เมื่อเปลี่ยน */
 setInterval(()=>{try{const M=M9();if(!M||!pwLv())return;const h=hOfC(myUid());if(!h||!PASS9.rec[h])return;const L=roamOwn(),enc=S.pwRoam?roamEnc(L):'',now=Date.now();if(enc===RM9.put&&now-RM9.putT<1800000)return;if(now-RM9.putT<5000)return;RM9.putT=now;
   const ref=M.rt.ref(M.rdb,'pwpet/'+h);(enc?M.rt.set(ref,{L:enc,t:M.rt.serverTimestamp()}):M.rt.remove(ref)).then(()=>{RM9.put=enc}).catch(()=>{RM9.err++})}catch(e){RM9.err++}},3000);
 /* ทุกเครื่องในโลก: ฟังรายชื่อของเจ้าของโลก */
 setInterval(()=>{try{const z=zoneAt(S.x,S.y),inF=!!z&&z.id===PWF,M=M9(),R=inF?roamOwner():null,h=R&&R.h;
   if(!inF||!M||!h){if(RM9.sub){try{RM9.sub()}catch(e){}RM9.sub=null;RM9.subH=''}RM9.L=[];roamDraw();return}
   if(R.o===myUid()){RM9.L=S.pwRoam?roamOwn().map(p=>({k:p.k,n:p.n,rm:p.rm,p})):[]}
   else if(RM9.subH!==h){if(RM9.sub){try{RM9.sub()}catch(e){}}RM9.subH=h;RM9.L=[];RM9.sub=M.rt.onValue(M.rt.ref(M.rdb,'pwpet/'+h),sn=>{try{const v=sn&&sn.val&&sn.val();RM9.L=v&&typeof v.L==='string'?roamDec(v.L):[]}catch(e){RM9.err++}},()=>{RM9.err++;RM9.sub=null;RM9.subH=''})}
   roamDraw()}catch(e){RM9.err++}},1000);
 function roamDraw(){const z=zoneAt(S.x,S.y),inF=!!z&&z.id===PWF;for(let i=W.length-1;i>=0;i--)if(W[i].pwpet&&(!inF||i>=0))W.splice(i,1);if(!inF||!RM9.L.length)return;
  const R=roamOwner();if(!R||!R.h)return;const t=(HOOK.vc&&HOOK.vc().srvNow)?HOOK.vc().srvNow():Date.now(),on=R.o===myUid()?'ของเจ้า':'ของ '+(((PASS9.rec[R.h]||{}).n)||'เจ้าของโลก'),now=Date.now();
  RM9.L.forEach((p,j)=>{const q=roamPos(R.h,j,t);W.push({z:PWF,n:'สัตว์อสูร '+p.n+' '+on+' เดินเล่นอยู่ '+realmName(p.rm),x:q[0],y:q[1],pwpet:1,lm:'สัตว์อสูร '+p.n+' '+on+' '+realmName(p.rm)+' เดินเล่นอยู่ข้างตัวเจ้า',pk:p.k});
   const d=Math.hypot(q[0]-S.x,q[1]-S.y),lk=RM9.last[j];if(d<=30&&PETAPI9){if(lk&&(lk[0]!==q[0]||lk[1]!==q[1]))PETAPI9.paw(p.k,q[0],q[1],.5);if(!(RM9.callT[j]>now)){RM9.callT[j]=now+20000+Math.floor(Math.random()*25000);if(lk)PETAPI9.snd(p.k,'call',q[0],q[1],.45)}
    if(MS.some(m=>m&&m.pw&&!m.pwb&&!m.pwoff&&!m.dead&&m.hp>0&&Math.hypot(m.x-q[0],m.y-q[1])<=4)&&!(RM9.callT['a'+j]>now)){RM9.callT['a'+j]=now+1500;PETAPI9.snd(p.k,'atk',q[0],q[1],.5)}}RM9.last[j]=q})}
 /* เจ้าของ: สัตว์อสูรที่เดินเล่นช่วยตีอสูรป่าใกล้ตัวมัน และได้แต้มเองทุกนาที */
 setInterval(()=>{try{if(!S.pwRoam||S.pwg||!PETAPI9)return;const now=Date.now();
   if(now-RM9.xpT>=60000){RM9.xpT=now;let up=0;roamOwn().forEach(p=>{const g=Math.max(1,Math.round(PETAPI9.need(p)*.005));if(PETAPI9.gain(p,g))up++});if(up){fx54('pwroam');say('สัตว์อสูรที่เดินเล่นในโลกใบเล็ก เลื่อนระดับ '+up+' ตัว')}}
   const z=zoneAt(S.x,S.y);if(!z||z.id!==PWF||!pwLv())return;const R=roamOwner();if(!R||R.o!==myUid()||!R.h)return;const t=HOOK.vc().srvNow(),L=roamOwn(),dead=[];
   L.forEach((p,j)=>{const q=roamPos(R.h,j,t);const m=MS.find(m=>m&&m.pw&&!m.pwb&&!m.pwoff&&!m.dead&&m.hp>0&&Math.hypot(m.x-q[0],m.y-q[1])<=4);/* รอบ 150: สัตว์อสูรที่ปล่อยเดินเล่นไม่ตีราชันอสูร (เดิมเดินผ่านถ้ำแล้วรุมฆ่าราชันตอนเจ้าไม่อยู่ เจ้าไม่รู้ตัว) ราชันต้องสู้กับผู้ฝึกตนจริง */if(!m)return;const dm=Math.max(1,Math.round(PETAPI9.atk(p)*100/(100+monDef(m))*(.9+Math.random()*.2)));m.hp-=dm;try{if(window.__SM199)window.__SM199.eng(m);BSH.note(m,dm)}catch(e){}m.ag=1;if(m.hp<=0&&!dead.includes(m))dead.push(m)});
   dead.forEach(m=>{try{ukill(m)}catch(e){RM9.err++}})}catch(e){RM9.err++}},1500);
 CHK.push(()=>{const o=[];try{if(RM9.err>8)o.push('สัตว์อสูรเดินเล่น: ผิดพลาด '+RM9.err+' ครั้ง');const n=W.filter(w=>w.pwpet).length;if(n>40)o.push('สัตว์อสูรเดินเล่น: เกิน 40 ตัว');W.filter(w=>w.pwpet).forEach(w=>{const q=zoneAt(w.x,w.y);if(!q||q.id!==PWF)o.push('สัตว์อสูรเดินเล่น: ตกนอกทุ่ง')});if(S.pwRoam!=null&&S.pwRoam!==0&&S.pwRoam!==1)o.push('สัตว์อสูรเดินเล่น: ค่าผิดรูป')}catch(e){o.push('ตัวตรวจสัตว์อสูรเดินเล่นพัง '+e.message)}return o});
 /* รอบ 137: ชื่อแผนที่บ้านของเจ้า ตอนเป็นแขกในคฤหาสน์หรือโลกใบเล็กของคนอื่น บอกว่าเป็นของใคร (nb = ชื่อไม่มีเจ้าของ ใช้บอกที่อยู่ของคนอื่น) */
 Z.forEach(z=>{if(!/^bd_h[mr]/.test(z.id)||typeof z.n!=='string'||!/ของเจ้า$/.test(z.n))return;const b=z.n.replace(/ของเจ้า$/,'');z.nb=b;try{Object.defineProperty(z,'n',{get(){const g=pwZ(z.id)?S.pwg:S.hgst;return b+(g&&g.n?'ของ '+g.n:'ของเจ้า')},set(){},enumerable:true,configurable:true})}catch(e){}});
 window.__HM54T={hmT:()=>hmT(),goHome:()=>goHome(),leaveHome:q=>leaveHome(q),room:r=>room(r),HT,boxCap,MEDB};/* รอบ 131: ตัวทดสอบ */
 for(let t=1;t<=6;t++){try{const src=(RECIPES.shipforge||[]).concat(RECIPES.tailorc||[]);const seen={};RECIPES['hm54_'+t]=src.filter(r=>r&&I[r.o]&&itemTier(r.o)<=t-1&&!seen[r.o]&&(seen[r.o]=1)).sort((a,b)=>(LV[a.o]||0)-(LV[b.o]||0))}catch(e){RECIPES['hm54_'+t]=[]}}
 function tpadMenu(){const tg=[['หมู่บ้านลำธารใส (ลานเกิด)',()=>[SP0[0],SP0[1]]],['เมืองหลวง หน้าสำนักงานถ้ำพำนัก',()=>{const w=W.find(q=>q.npc==='home54'&&q.z==='c');return w?[w.x,w.y+1]:null}],['หน้าประตูดินแดนลับในเมืองหลวง',()=>{const w=W.find(q=>q.npc==='mj54'&&q.z==='c');return w?[w.x,w.y+1]:null}]];if(S.ps&&Number.isInteger(S.ps.x)&&Number.isInteger(S.ps.y))tg.push(['หน้าประตูสำนัก'+(S.ps.name||'ของเจ้า')+' (สำนักของเจ้า)',()=>[S.ps.x,S.ps.y+1]]);/* รอบที่ 75 */
  /* รอบ 156: คฤหาสน์เซียน (บ้านระดับ 6) ไปได้ทุกวงเวทย์ของทวีปรอบนอกฟรี (แผนเติมเกมข้อ 3) ดินแดนใจกลางไปได้ด้วยเรือเหาะเท่านั้นตามกฎหมวด 27 จึงไม่อยู่ในรายการ */
  const ht6=(()=>{try{return hmOf((zoneAt(S.x,S.y)||{}).id)}catch(e){return 0}})();if(ht6>=6){try{const D=(window.__T11&&Array.isArray(window.__T11.DEST))?window.__T11.DEST:[];D.forEach(d=>{if(!d||d.id==='v'||d.id==='c'||!Number.isInteger(d.x)||!Number.isInteger(d.y)||d.x>=29000)return;tg.push(['วงเวทย์'+d.t+((d.min|0)>0?' ต้องถึง'+realmName(d.min|0):''),()=>((d.min|0)>S.step?null:[d.x,d.y])])})}catch(e){}}
  menu('ค่ายกลเคลื่อนย้าย'+(ht6>=6?'คฤหาสน์เซียน ไม่เสียหิน':'')+' เลือกปลายทาง',tg.map(a=>({t:a[0],f:a[1]})),{ent:x=>{mode='play';mn=null;const p=x.f();if(!p||!zoneAt(p[0],p[1]))return say(/ต้องถึง/.test(x.t)?'ขั้นพลังยังไม่ถึง ปลายทางนี้ยังไปไม่ได้':'ปลายทางนี้ยังไปไม่ได้');const z=zoneAt(p[0],p[1]);if((z.min||0)>S.step)return say('ขั้นพลังยังไม่ถึง'+z.n);fx54('mjin');tele(p[0],p[1]);try{save()}catch(e){}say('ถึง '+z.n+' แล้ว'+hintS('hmtp','ใช้โฉนดในกระเป๋ากลับบ้าน',''))}})}
 const QMAX=1e9,qOk=q=>Number.isInteger(q)&&q>=1&&q<=QMAX;
 function boxMenu(t){const h=hm(),L=[{t:'ฝากของจากกระเป๋า (หีบใส่ได้ '+boxCap(t)+' ชนิด ตอนนี้มี '+h.box.length+')',a:'in'}];h.box.forEach((b,i)=>{if(b&&I[b.id])L.push({t:'ถอน '+I[b.id].n+' จำนวน '+b.q,i})});
  menu('หีบเก็บของ',L,{ent:x=>{if(x.a==='in'){const S2=S.inv.filter(a=>a&&I[a.id]&&a.q>0&&I[a.id].u!=='home');if(!S2.length){mode='play';return say('กระเป๋าว่าง')}
    return menu('เลือกของที่จะฝาก',S2.map(a=>({t:I[a.id].n+' มี '+a.q,id:a.id})),{ent:y=>{const id=y.id,have=cnt(id);if(!h.box.some(b=>b.id===id)&&h.box.length>=boxCap(t)){mode='play';return say('หีบเต็มแล้ว')}
     ask('ฝาก '+shortN(id)+' กี่ชิ้น มี '+have+' พิมพ์จำนวน',v=>{mode='play';const q=Math.floor(numIn(v));if(!(q>=1&&q<=cnt(id)))return say('ยกเลิก หรือมีไม่พอ');if(!h.box.some(b=>b.id===id)&&h.box.length>=boxCap(t))return say('หีบเต็มแล้ว');
      const got=remN(id,q,'hbox,in,'+id);if(!(got>0))return say('ฝากไม่สำเร็จ');const b=h.box.find(b=>b.id===id);if(b)b.q+=got;else h.box.push({id,q:got});fx54('hmbox');try{save()}catch(e){}say('ฝาก '+shortN(id)+' '+got+' ชิ้นเข้าหีบแล้ว')},{num:1})}})}
   const b=h.box[x.i];if(!b||!I[b.id]){mode='play';return say('ของในหีบเปลี่ยนไป')}const id=b.id;
   ask('ถอน '+shortN(id)+' กี่ชิ้น ในหีบมี '+b.q+' พิมพ์จำนวน',v=>{mode='play';const q=Math.floor(numIn(v));const bb=h.box.find(c=>c.id===id);if(!bb||!(q>=1&&q<=bb.q))return say('ยกเลิก หรือในหีบมีไม่พอ');bb.q-=q;if(bb.q<=0)h.box.splice(h.box.indexOf(bb),1);add(id,q,'hbox,out,'+id);fx54('hmbox');try{save()}catch(e){}say('ถอน '+shortN(id)+' '+q+' ชิ้นเข้ากระเป๋าแล้ว')},{num:1})}})}
 function alchMenu(t){const L=RCP.filter(r=>r[3]<=t);menu('เตาปรุงโอสถ'+HT[t].n+' '+L.length+' สูตร',L.map(r=>{const q=Math.floor(r[1]*(1+.5*(t-r[3])));return{t:'ปรุง '+shortN(r[0])+' '+q+' เม็ด ใช้ '+r[2].map(m=>shortN(m[0])+' '+m[1]+' (มี '+cnt(m[0])+')').join(' '),r,q}}),{ent:x=>{const r=x.r;mode='play';mn=null;if(!r[2].every(m=>cnt(m[0])>=m[1]))return say('สมุนไพรไม่พอ');
  itx('alch,'+r[0]+','+x.q,()=>{r[2].forEach(m=>remN(m[0],m[1]));add(r[0],x.q)});fx54('hmalch');try{save()}catch(e){}say('ปรุงสำเร็จ ได้ '+shortN(r[0])+' '+x.q+' เม็ด')}})}
 /* คอกพักอสูร: ฝากอสูรไว้ (S.pen) แหวนว่างให้จับตัวใหม่ พากลับเข้าแหวนได้เมื่อแหวนมีที่ */
 const pen=()=>{if(!Array.isArray(S.pen))S.pen=[];return S.pen};
 function penMenu(t){const P=PETAPI9;if(!P)return say('ระบบสัตว์อสูรยังไม่พร้อม');const cp=PENC[t],L=[{t:'ฝากอสูรจากแหวนไว้ในคอก คอกมี '+pen().length+' จาก '+cp+' แหวนมี '+P.pets().length+' จาก '+P.cap(),a:'in'}];
  pen().forEach((p,i)=>L.push({t:'พา'+p.n+' '+realmName(p.rm)+' กลับเข้าแหวน',i}));
  menu(rmName('pen'),L,{ent:x=>{if(x.a==='in'){const R2=P.pets();if(!R2.length){mode='play';return say('ไม่มีอสูรในแหวน')}if(pen().length>=cp){mode='play';return say('คอกเต็มแล้ว บ้านระดับสูงกว่าจุได้มากกว่า')}
    return menu('เลือกอสูรที่จะฝากไว้ในคอก',R2.map(p=>({t:p.n+' '+realmName(p.rm)+(p.id===P.out()?' (ออกมาอยู่ข้างกาย จะเก็บเข้าแหวนก่อน)':''),id:p.id})),{ent:y=>{mode='play';mn=null;const p=P.pets().find(q=>q.id===y.id);if(!p)return say('ไม่พบอสูรตัวนี้แล้ว');if(pen().length>=cp)return say('คอกเต็มแล้ว');
     if(p.id===P.out())P.put();S.pets=S.pets.filter(q=>q.id!==p.id);pen().push(p);fx54('hmpen');try{save()}catch(e){}say('ฝาก'+p.n+'ไว้ในคอกแล้ว แหวนมีที่ว่าง '+(P.cap()-P.pets().length)+' ช่อง')}})}
   mode='play';mn=null;const p=pen()[x.i];if(!p)return say('ไม่พบอสูรตัวนี้แล้ว');if(P.pets().length>=P.cap())return say('แหวนเต็มแล้ว ฝากตัวอื่นไว้ในคอกก่อน');
   S.pen=pen().filter(q=>q!==p);S.pets.push(p);P.pets();fx54('hmpen');try{save()}catch(e){}say('พา'+p.n+'กลับเข้าแหวนแล้ว')}})}
 /* ---------- เส้นทางฝึกเพิ่มพลังหลังขั้นเต็ม ---------- */
 const pg=()=>{if(!S.pg||typeof S.pg!=='object'||Array.isArray(S.pg))S.pg={};['body','mind'].forEach(k=>{const v=Math.floor(+S.pg[k]||0);S.pg[k]=Math.max(0,Math.min(15,v))});return S.pg};
 const PGN={body:['หลอมกาย','เลือด +4% ป้องกัน +3% และป้องกันบวกตรงตามขั้นใหญ่ต่อชั้น','bblood'],mind:['จิตสัมผัสวิญญาณ','พลังโจมตี +3% ลมปราณ +3% ต่อชั้น','soulc']};
 const pgCap=()=>3*(Math.min(4,Math.floor(S.step/10))+1);
 const pgCost=L=>({m:L*2,fee:Math.round(500*Math.pow(L,3)*(1+Math.floor(S.step/10)))});
 function pgMenu(k){const v=pg()[k],cp=pgCap(),N=PGN[k];if(v>=15)return say(N[0]+' ถึงชั้นสูงสุด 15 แล้ว');if(v>=cp)return say(N[0]+' ชั้น '+v+' ถึงเพดานแล้ว ทะลวงขั้นใหญ่ก่อนจึงฝึกต่อได้');
  const L=v+1,c=pgCost(L);menu(N[0]+' ชั้น '+v+' ไปชั้น '+L+' ใช้'+I[N[2]].n+' '+c.m+' ชิ้น มี '+cnt(N[2])+' ค่าใช้จ่าย '+priceTxt(c.fee),[{t:'เริ่มฝึก',a:1},{t:'ยกเลิก'}],{ent:x=>{if(!x.a){mode='play';return say('ยกเลิก')}
   if(cnt(N[2])<c.m){mode='play';return say(I[N[2]].n+'ไม่พอ ต้องใช้ '+c.m+' มี '+cnt(N[2]))}
   payMenu(c.fee,N[0]+' ชั้น '+L,()=>{mode='play';mn=null;if(pg()[k]!==v||cnt(N[2])<c.m){payBack(c.fee,'pg');return say('ข้อมูลเปลี่ยนไป ยกเลิกแล้ว คืนค่าใช้จ่ายแล้ว')}
    remN(N[2],c.m);pg()[k]=L;try{save()}catch(e){}fx54(k==='body'?'hmbody':'hmmind');say(k==='body'?'หลอมกายสำเร็จชั้น '+L+' เลือดสูงสุด '+F(mhp())+' ป้องกันรวม '+defn():'จิตสัมผัสวิญญาณสำเร็จชั้น '+L+' โจมตีรวม '+F(atk())+' ลมปราณสูงสุด '+F(mqi()))},()=>{mode='play';mn=null},'pg,'+k+','+L+','+S.step)}})}
 const ins=()=>{if(!S.ins||typeof S.ins!=='object'||Array.isArray(S.ins))S.ins={};return S.ins};
 const insCap=id=>5+etier(id),insLv=id=>{const v=Math.floor(+ins()[id]||0);return I[id]?Math.max(0,Math.min(insCap(id),v)):0};
 function insMenu(){const SL=[['wpn','อาวุธ',S.wpn],['arm','เกราะ',S.arm]].concat(ACSK.map(k=>[k,ACSL[k],accOf(k)])).filter(a=>a[2]&&I[a[2]]);
  if(!SL.length){mode='play';return say('ยังไม่ได้สวมอุปกรณ์')}
  menu('จารึกอักขระ เลือกอุปกรณ์ที่สวมอยู่',SL.map(a=>({t:a[1]+': '+shortN(a[2])+' อักขระชั้น '+insLv(a[2])+' จาก '+insCap(a[2]),id:a[2]})),{ent:x=>{const id=x.id,v=insLv(id);if(v>=insCap(id)){mode='play';return say(shortN(id)+' จารึกเต็มแล้ว')}
   const L=v+1,need=L*2,fee=Math.round(800*L*L*Math.pow(3,etier(id))),ch=Math.max(30,100-(L-1)*9);
   menu('จารึกชั้น '+L+' ลงบน '+shortN(id)+' ใช้หมึก '+need+' มี '+cnt('rink')+' ค่าจารึก '+priceTxt(fee)+' โอกาส '+ch+'% พลาดเสียหมึกและค่าจารึก',[{t:'เริ่มจารึก',a:1},{t:'ยกเลิก'}],{ent:y=>{if(!y.a){mode='play';return say('ยกเลิก')}if(cnt('rink')<need){mode='play';return say('หมึกอักขระวิญญาณไม่พอ')}
    payMenu(fee,'ค่าจารึกอักขระ',()=>{mode='play';mn=null;if(insLv(id)!==v||cnt('rink')<need){payBack(fee,'ins');return say('ข้อมูลเปลี่ยนไป ยกเลิกแล้ว คืนค่าจารึกแล้ว')}remN('rink',need);
     if(Math.random()*100<ch){ins()[id]=L;try{save()}catch(e){}fx54('hmins');say('จารึกสำเร็จ '+shortN(id)+' อักขระชั้น '+L+' '+stTxt(id)+' โจมตีรวม '+F(atk())+' ป้องกันรวม '+defn())}
     else{try{save()}catch(e){}fx54('hmfail');say('อักขระแตกกระจาย จารึกล้มเหลว '+shortN(id)+' ยังเป็นชั้น '+v)}},()=>{mode='play';mn=null},'ins,'+id+','+L)}})}})}
 /* ค่าพลัง: จารึกคูณค่าของชิ้นนั้น หลอมกายและจิตสัมผัสคูณค่ารวม ชุดสมบูรณ์ 8 ช่องหลอมถึงเกณฑ์ได้โบนัสชุด */
 /* รอบที่ 55: ค่าต้องเพิ่มขึ้นจริงเมื่ออัป จารึกแต่ละชั้นเพิ่มอย่างน้อย 60% ของค่าขั้นต่ำต่อชั้นของการหลอม (ของเกรดต่ำ 4% แทบไม่ขึ้น)
    หลอมกาย ชุดสมบูรณ์ ตาน้ำวิญญาณ และค่ายกลพิทักษ์ บวกป้องกันแบบตรง (fdB) ตามขั้นใหญ่ ทุกค่าเข้าไปในการคำนวณความเสียหายจริง (atk() และ defn() ที่ใช้ตอนตีและตอนโดนตี) */
 {const oe=eStat;eStat=function(id,k,L){const v=oe.apply(this,arguments);try{const n=insLv(id);if(!n||!v)return v;const mn=(EMIN[k]&&EMIN[k][etier(id)])||0;return Math.round(v+n*Math.max(v*.04,mn*.6))}catch(e){return v}}}
 const setLv=()=>{try{const ids=[S.wpn,S.arm].concat(ACSK.map(k=>accOf(k)));if(ids.some(id=>!id||!I[id]))return 0;const m=Math.min(...ids.map(id=>enh(id)));return m>=25?5:m>=20?4:m>=15?3:m>=10?2:m>=5?1:0}catch(e){return 0}};
 const SETB=[0,.03,.06,.1,.15,.2];
 {const os=sectB;sectB=function(k){let v=os.apply(this,arguments);try{const p=pg(),now=Date.now(),h=S.hm||{};
   if(k==='hp')v*=1+.04*p.body;if(k==='def')v*=1+.03*p.body;if(k==='atk')v*=1+.03*p.mind;if(k==='qi')v*=1+.03*p.mind;
   const sb=SETB[setLv()];if(sb&&(k==='atk'||k==='def'))v*=1+sb;
   if(h.sp>now&&k==='atk')v*=1+(5+2*(h.spt||1))/100;if(h.wd>now&&k==='def')v*=1.2}catch(e){}return v}}
 {const of=fdB;fdB=function(k){let v=of.apply(this,arguments);try{if(k==='def'){const p=pg(),u=DBF[majT()],h=S.hm||{},now=Date.now();v+=Math.round(p.body*u*1.5+setLv()*u*3+(h.sp>now?u*2*(h.spt||1):0)+(h.wd>now?u*5:0))}}catch(e){}return v}}
 function pgInfo(){const p=pg(),sl=setLv();return 'หลอมกายชั้น '+p.body+' จาก 15 จิตสัมผัสวิญญาณชั้น '+p.mind+' จาก 15 ขั้นนี้ฝึกได้ถึงชั้น '+Math.min(15,pgCap())+' ชุดสมบูรณ์'+(sl?'ระดับ '+sl+' จาก 5 โจมตีและป้องกัน +'+Math.round(SETB[sl]*100)+'%':' ยังไม่มี')+setWhy()}
 /* รอบ 140 (ผู้พัฒนาสั่ง): บอกชิ้นที่ทำให้ชุดไม่ขึ้น ระดับชุดนับจากชิ้นที่หลอมต่ำสุด ไม่ใช่ขั้นของของ */
 function setWhy(){try{const SL=[['wpn','อาวุธ',S.wpn],['arm','เกราะ',S.arm]].concat(ACSK.map(k=>[k,ACSL[k],accOf(k)])),miss=SL.filter(a=>!a[2]||!I[a[2]]).map(a=>a[1]);
   if(miss.length)return ' ยังไม่ได้สวม '+miss.join(' ')+' ต้องสวมครบ 8 ช่องก่อน';const sl=setLv();if(sl>=5)return ' ระดับสูงสุดแล้ว';
   const low=SL.map(a=>({n:I[a[2]].n,e:enh(a[2]),c:ecap(a[2])})).sort((a,b)=>a.e-b.e)[0],need=(sl+1)*5,cap=SL.filter(a=>ecap(a[2])<need).map(a=>I[a[2]].n);
   return ' ระดับชุดนับจากชิ้นที่หลอมต่ำสุด ตอนนี้คือ '+low.n+' +'+low.e+' ต้องหลอมทุกชิ้นถึง +'+need+' จึงได้ระดับ '+(sl+1)+(cap.length?' แต่ '+cap.join(' ')+' หลอมได้สูงสุดแค่ +'+Math.min(...SL.map(a=>ecap(a[2])))+' ต้องเปลี่ยนเป็นของขั้นที่สูงกว่า':'')}catch(e){return ''}}
 window.__PG54={pg,pgInfo,insLv,setLv,pgCap,setWhy};
 /* ---------- อสูรในแหวนพักในคอก ---------- */
 setInterval(()=>{try{const t=myHm();if(!t||!HT[t].rooms.includes('pen'))return;const P=PETAPI9;if(!P)return;const now=Date.now();
  P.pets().forEach(p=>{if(p.id===P.out()||p.dt>now)return;const up=P.gain(p,Math.max(1,Math.round(P.need(p)*.002*t)));if(up){fx54('pgset');say(p.n+' พักในคอกจนเลื่อนระดับเป็น'+realmName(p.rm))}});
  pen().forEach(p=>{if(!p||!P.ok(p.k)||p.dt>now)return;const up=P.gain(p,Math.max(1,Math.round(P.need(p)*.004*t)));if(up){p.hp=P.mhp(p);fx54('pgset');say(p.n+' ในคอกเลื่อนระดับเป็น'+realmName(p.rm))}})}catch(e){err('คอกอสูร',e)}},10000);
 /* ---------- นั่งสมาธิในห้องเงียบและค่ายกลรวมปราณ ---------- */
 const medRm=()=>{const z=zoneAt(S.x,S.y);if(!z||!hmOf(z.id))return null;if(/^bd_hr/.test(z.id))return W.find(w=>w.hm&&w.z===z.id&&w.hmr)||null;return nearRm()};/* รอบที่ 76: นั่งตรงไหนในห้องเงียบหรือห้องค่ายกลรวมปราณก็ได้โบนัส (เดิมต้องอยู่ห่างแท่นไม่เกิน 2 ก้าว นั่งตรงประตูห้องจึงได้แค่ +30% ของพื้นที่) */
 window.__MEDRB_H=()=>{try{const t=myHm();if(!t)return 0;const r=medRm();return r&&MEDB[r.hmr]?(MEDB[r.hmr][t]||0):0}catch(e){return 0}};
 const medHome183=()=>{const t=myHm();if(!t)return 0;const r=medRm();if(!r||!MEDB[r.hmr])return 0;const b=+MEDB[r.hmr][t]||0;return b>0?b:0};medReg183('home',()=>{const r=medRm();return (r&&r.hmr==='gath'?'ค่ายกลรวมปราณ':'ห้องเงียบ')+'ในบ้านของเจ้า'},medHome183);
 setInterval(()=>{try{if(!S.med)return;const b=medHome183();if(b>0)medAdd183(medBase()*b*spd,'home')}catch(e){err('สมาธิในบ้าน',e)}},1000);
 /* ---------- สำนักงานถ้ำพำนัก (ซื้อบ้าน) ---------- */
 const cz=Z.find(z=>z.id==='c');
 const put=o=>{if(!W.some(w=>w.npc===o.npc&&w.z===o.z))pushNpc9(o)};
 put({z:'v',n:'สำนักงานถ้ำพำนักหมู่บ้าน ผู้ดูแลที่ดินซู',x:258,y:280,npc:'home54'});if(cz)put({z:'c',n:'สำนักงานถ้ำพำนักเมืองหลวง ท่านผู้ดูแลแดนพำนักเหยียน',x:cz.r[0]+130,y:cz.r[1]+30,npc:'home54'});
 if(cz)put({z:'c',n:'ผู้เฝ้าประตูดินแดนลับ เฒ่าจาง (ดินแดนลับเปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง)',x:cz.r[0]+145,y:cz.r[1]+30,npc:'mj54'});put({z:'v',n:'ผู้เฝ้าประตูดินแดนลับหมู่บ้าน ศิษย์เฝ้าประตูหลิน',x:290,y:280,npc:'mj54'});
 Object.assign(NPCDO,{home54:'ซื้อบ้านและถ้ำพำนัก ซื้อวัตถุดิบหลอมกาย ฝึกจิต และหมึกอักขระ (กด Enter คุย)',mj54:'พาเข้าดินแดนลับ ขายป้ายผ่านดินแดนลับ (กด Enter คุย)'});try{VD.npc_home54=.5;VD.npc_mj54=.5}catch(e){}
 function homeNpc(n){const t=hmT();menu(n.n,[{t:t?'เข้าบ้านของเจ้า '+HT[t].n:'ยังไม่มีบ้าน',a:'go'},{t:'ซื้อบ้านและถ้ำพำนัก 5 แบบ',a:'buy'},{t:'ซื้อวัตถุดิบหลอมกาย ฝึกจิต และหมึกอักขระ',a:'mat'},{t:'ฟังเส้นทางฝึกเพิ่มพลังของเจ้า',a:'pg'}],{ent:x=>{
  if(x.a==='go'){mode='play';mn=null;return goHome()}if(x.a==='pg'){mode='play';mn=null;return say(pgInfo())}
  if(x.a==='mat')return menu('วัตถุดิบ',['bblood','soulc','rink','mjpass'].map(id=>({t:I[id].n+' ชิ้นละ '+priceTxt(I[id].p)+' มี '+cnt(id),id})),{ent:y=>ask('ซื้อ'+I[y.id].n+'กี่ชิ้น พิมพ์จำนวนเท่าไรก็ได้',v=>{const q=Math.floor(numIn(v));if(!qOk(q)){mode='play';return say('ยกเลิก')}payMenu(I[y.id].p*q,I[y.id].n+' '+q+' ชิ้น',()=>{mode='play';mn=null;add(y.id,q);fx54('hmbuy');try{save()}catch(e){}say('ซื้อ'+I[y.id].n+' '+q+' ชิ้นแล้ว')},()=>{mode='play';mn=null},'shop,'+y.id+','+q)},{num:1})});
  menu('บ้านและถ้ำพำนัก',[1,2,3,4,5].map(k=>({t:HT[k].n+(cnt('hm_'+k)?' (มีแล้ว)':' ราคา '+priceTxt(HT[k].p))+' — '+HT[k].d+' ห้อง: '+HT[k].rooms.map(rmName).join(' '),k}))/* รอบที่ 62: ห้องมีเลขแปลงต่อท้าย (garden2 vein3) เดิมอ่าน RMN[r] ตรงๆ แล้วพัง เมนูซื้อบ้านเปิดไม่ขึ้น */,{ent:y=>{if(cnt('hm_'+y.k)){mode='play';return say('มี'+HT[y.k].n+'แล้ว')}
   payMenu(HT[y.k].p,'โฉนด'+HT[y.k].n,()=>{mode='play';mn=null;if(cnt('hm_'+y.k)){payBack(HT[y.k].p,'house');return say('มีบ้านหลังนี้แล้ว คืนเงินแล้ว')}add('hm_'+y.k,1);fx54('hmbuy');try{save()}catch(e){}say('ได้รับโฉนด'+HT[y.k].n+'แล้ว ใช้จากกระเป๋าเพื่อเข้าบ้าน')},()=>{mode='play';mn=null},'house,'+y.k)}})}})}
 /* ---------- ดินแดนลับ (รอบที่ 55: เปิดทุก 5 ชั่วโมง นาน 1 ชั่วโมง ประกาศเสียงดังสนั่น ข้างในสู้ผู้เล่นได้เสมอ ปิดไม่ได้ ตายแล้วกลับเข้าใหม่ได้ฟรีจนกว่าจะปิด
    แต่ละแห่งมี 5 ย่านให้สำรวจ (เข้าย่านครั้งแรกของรอบได้แต้ม) จุดสมบัติ 15 จุด และแก่นดินแดนกลางดินแดน ของแต่ละแห่งต่างกัน) ---------- */
 const MJ=[null,
  {n:'ป่าต้องห้ามโลหิตแดง',d:'ป่าดึกดำบรรพ์ดินสีแดงเลือด ผู้ฝึกตนขั้นหลอมรวมลมปราณแย่งชิงสมุนไพรหายากกัน',lo:0,hi:9,
   ar:[['ลานต้นไม้โลหิตยักษ์','ต้นไม้ยักษ์เปลือกแดงคล้ำ ยางไม้ไหลเหมือนเลือด'],['บึงโลหิตเดือด','บึงน้ำสีแดงเดือดปุดๆ ไอร้อนลอยขึ้นมา'],['หุบกระดูกอสูร','กองกระดูกอสูรโบราณสูงท่วมหัว'],['ทุ่งหญ้าเลือดมังกร','หญ้าสีแดงพลิ้วไหวตามลม กลิ่นสมุนไพรแรง'],['ถ้ำรังอสูรโลหิต','ปากถ้ำมืดมิด ได้ยินเสียงคำรามก้องออกมา']],
   sp:['ต้นโสมโลหิต','ซากอสูรโลหิต','ดอกบัวเลือด','รากหญ้าเลือดมังกร','หีบไม้ผุของศิษย์ที่ตาย'],u:['mju1','ผลโลหิตแดงพันปี'],loot:[['bblood',3],['herb',3],['pill',2]]},
  {n:'สุสานเซียนโบราณ',d:'สุสานใต้ดินของเซียนโบราณ ค่ายกลเก่ายังทำงาน ผู้ฝึกตนขั้นสร้างรากฐานเข้ามาขุดหาคัมภีร์และศาสตรา',lo:10,hi:19,
   ar:[['โถงทางเดินศิลาจารึก','ผนังศิลาจารึกอักขระโบราณเรืองแสงจางๆ'],['ห้องเก็บศพเซียน','โลงหยกเรียงราย ปราณเย็นยะเยือก'],['หอคัมภีร์ใต้ดิน','ชั้นหินวางม้วนคัมภีร์ที่เปื่อยครึ่งหนึ่ง'],['ห้องหลอมศาสตราร้าง','เตาหลอมดับไปนานแต่ยังมีเศษศิลาหลอม'],['ประตูค่ายกลชั้นใน','ประตูหินมีค่ายกลหมุนวน']],
   sp:['ม้วนคัมภีร์เก่า','ศิลาหลอมฝังผนัง','โลงหยกแตก','แท่นหมึกอักขระ','หีบหินผนึกค่ายกล'],u:['mju2','ม้วนคัมภีร์เซียนโบราณ'],loot:[['rink',3],['stone',3],['lk',1]]},
  {n:'หมู่เกาะทะเลดาราวุ่นวาย',d:'เกาะกลางทะเลดารา อสูรทะเลขึ้นฝั่ง ผู้ฝึกตนขั้นแก่นทองคำล่าแก่นอสูรและไข่มุก',lo:20,hi:29,
   ar:[['หาดทรายดารา','ทรายระยิบระยับเหมือนดาว คลื่นซัดเบาๆ'],['แนวปะการังวิญญาณ','ปะการังเรืองแสงโผล่พ้นน้ำตอนน้ำลง'],['ภูเขาไฟกลางเกาะ','ไอร้อนพวยพุ่ง กลิ่นกำมะถันแรง'],['ซากเรือเหาะอับปาง','เรือเหาะของผู้ฝึกตนที่พังคาหน้าผา'],['ถ้ำน้ำวนอสูรทะเล','น้ำวนดูดลงไปในถ้ำ ได้ยินเสียงอสูรทะเล']],
   sp:['หอยมุกดารา','ซากเรือเหาะ','ปะการังวิญญาณ','รังอสูรทะเล','หีบสมบัติโจรสลัดเซียน'],u:['mju3','ไข่มุกดาราทะเลลึก'],loot:[['soulc',3],['stone',3],['ch',1]]},
  {n:'แดนเทพโบราณที่ล่มสลาย',d:'ซากแผ่นดินของเทพโบราณ ปราณฟ้าดินปั่นป่วน ผู้ฝึกตนขั้นวิญญาณแรกเริ่มตามหาโลหิตเทพ',lo:30,hi:39,
   ar:[['ซากวิหารเทพ','เสาหินยักษ์หักโค่น ปราณศักดิ์สิทธิ์ยังหลงเหลือ'],['สนามรบเทพมาร','พื้นดินแตกระแหง เต็มไปด้วยอาวุธหักของเทพและมาร'],['ทะเลสาบโลหิตเทพ','ทะเลสาบสีทองแดง ปราณร้อนแรง'],['หน้าผาร่างเทพ','ร่างเทพยักษ์กลายเป็นหินพิงหน้าผา'],['ช่องว่างมิติแตก','อากาศบิดเบี้ยว มิติแตกเป็นเสี่ยง']],
   sp:['หยดโลหิตเทพ','อาวุธหักของเทพ','กระดูกเทพมาร','ศิลาวิหารเทพ','หีบเทพผนึก'],u:['mju4','เลือดเทพโบราณ'],loot:[['bblood',3],['soulc',3],['rc',1]]},
  {n:'เศษเสี้ยวโลกวิญญาณ',d:'เศษแผ่นดินที่หลุดจากโลกวิญญาณ ลอยอยู่ในความว่างเปล่า ผู้ฝึกตนขั้นเทพแปลงกายแย่งชิงผลึกปราณ',lo:40,hi:49,
   ar:[['เกาะลอยฟ้าแรก','เศษแผ่นดินลอยอยู่ ข้างล่างคือความว่างเปล่า'],['สวนสมุนไพรเซียน','สมุนไพรอายุหมื่นปีขึ้นเต็มแปลงที่ไร้เจ้าของ'],['พระราชวังที่ร้าง','วังเซียนครึ่งหลังหายไปในมิติ'],['ธารปราณโลกวิญญาณ','ลำธารปราณบริสุทธิ์ไหลกลางอากาศ'],['แท่นบูชาฟ้า','แท่นหินขาวสูงเสียดฟ้า สายฟ้าแลบรอบตัว']],
   sp:['ผลึกปราณโลกวิญญาณ','สมุนไพรหมื่นปี','แท่นหยกวิญญาณ','หีบวังเซียน','ธารปราณควบแน่น'],u:['mju5','ผลึกปราณโลกวิญญาณ'],loot:[['soulc',3],['rink',3],['rc',1],['lk',1]]}];
 const mjZ=t=>'mj'+t,mjOf=zid=>{const m=/^(?:mj([1-5])|bd_mr([1-5])_\d+)$/.exec(String(zid||''));return m?+(m[1]||m[2]):0};/* รอบที่ 56: bd_mr = ห้องปิดในดินแดนลับ */
 const MIN=t=>{const X0=9500+(t-1)*260,Y0=9500;return{X0,Y0,w:200,h:200,in:[X0+100,Y0+195]}};
 const AREAP=[[40,40],[160,40],[40,140],[160,140],[100,95]];/* ตำแหน่งย่านทั้ง 5 ในดินแดน (ย่านที่ 5 คือใจกลาง) */
 for(let t=1;t<=5;t++){const u=MJ[t].u,id=u[0];I[id]={n:u[1]+' (สมบัติประจำ'+MJ[t].n+')',u:'xp',v:Math.round(R[Math.min(R.length-1,t*10+5)][3]*.25),p:0};LV[id]=MJ[t].lo;IDESC[id]='สมบัติที่หาได้เฉพาะใน'+MJ[t].n+' กินแล้วเพิ่มแต้มฝึกฝนมาก ได้จากแก่นดินแดนและจุดสมบัติในดินแดนนี้'}
 const bossK=k=>{try{return BOSSES.includes(k)||!!BOSSREQ[k]}catch(e){return false}};
 const monFor=t=>{const lo=MJ[t].lo,hi=MJ[t].hi;let best=null;Object.keys(MD).forEach(k=>{if(bossK(k)||MRM[k]==null||!MD[k].hp)return;const r=MRM[k];if(r<lo||r>hi)return;if(!best||r>MRM[best])best=k});
  if(!best)Object.keys(MD).forEach(k=>{if(bossK(k)||MRM[k]==null||!MD[k].hp)return;if(MRM[k]<=hi&&(!best||MRM[k]>MRM[best]))best=k});return best};
 const MJRT=[['ห้องปรุงโอสถร้าง','เตาโอสถเย็นชืด ขวดโอสถตกกระจายเต็มพื้น',1],['หอคัมภีร์ลับ','ชั้นม้วนคัมภีร์และหมึกอักขระโบราณ',1],['ห้องหลอมศาสตราร้าง','ทั่งเหล็กและศิลาหลอมกองอยู่ เตายังอุ่น',1],['ห้องเก็บสมบัติลับ','หีบสมบัติเรียงราย ผนึกค่ายกลเก่าเพิ่งแตก',2],['ห้องค่ายกลวิญญาณ','ค่ายกลหมุนวนกลางห้อง ผลึกวิญญาณฝังพื้น',2],['ห้องบำเพ็ญของผู้ฝึกตนระดับสูง','เบาะหยกและของส่วนตัวของผู้ฝึกตนระดับสูงที่ดับสูญไป ของล้ำค่ามาก',3],['ห้องบรรทมของเซียนโบราณ','แท่นหยกที่เซียนโบราณนอนหลับใหล ปราณบริสุทธิ์ที่สุด สมบัติดีที่สุด',3]];
 const MJR=t=>MJRT.slice(0,2+t);
 const MJK={};
 for(let t=1;t<=5;t++){const R=MIN(t),zid=mjZ(t),k=monFor(t);MJK[t]=k;if(!Z.some(z=>z.id===zid))Z.push({id:zid,n:'ดินแดนลับ '+MJ[t].n,r:[R.X0,R.Y0,R.X0+R.w,R.Y0+R.h],b:.4,min:MJ[t].lo,mj:1});
  const z=Z.find(q=>q.id===zid);if(k&&!MS.some(m=>m.z===zid)){const used=new Set();for(let i=0,g=0;i<45&&g<2000;g++){const a=AREAP[i%5],x=R.X0+a[0]+Math.floor(Math.random()*30)-15,y=R.Y0+a[1]+Math.floor(Math.random()*30)-15,key=x+','+y;if(used.has(key))continue;used.add(key);spawn(z,k,x,y);i++}}/* ไม่ให้อสูรเกิดทับช่องเดียวกัน */
  W.push({z:zid,n:'ประตูมิติทางออก ออกจากดินแดนลับ (ถึงแล้วกด Enter)',x:R.in[0],y:R.in[1]+2,mjout:1});
  MJ[t].ar.forEach((ar,ai)=>{const p=AREAP[ai];W.push({z:zid,n:ar[0]+' ('+MJ[t].n+')',x:R.X0+p[0],y:R.Y0+p[1]-8,lm:ar[1],mja:ai});
   for(let j=0;j<3;j++){const sx=R.X0+p[0]+[-9,0,9][j],sy=R.Y0+p[1]+[4,9,4][j],nm=MJ[t].sp[(ai+j)%5];W.push({z:zid,n:'จุดสมบัติ '+nm+' ที่'+ar[0]+' (กด Enter เก็บ)',x:sx,y:sy,mjt:ai*3+j,lm:'จุดสมบัติ เก็บได้ครั้งเดียวต่อการเปิดหนึ่งรอบ'})}});
  W.push({z:zid,n:'แก่นดินแดนของ'+MJ[t].n+' ใจกลางดินแดน (กด Enter เก็บ ต้องปราบอสูรรอบแก่นให้หมดก่อน)',x:R.X0+100,y:R.Y0+118,mjt:15,lm:'แก่นปราณของดินแดน มีสมบัติประจำดินแดน'});
  W.push({z:zid,n:'ลานแก่นดินแดน ใจกลาง'+MJ[t].n+' (ยืนครอบครองรับปราณและของทุก 30 วินาที ใครยึดได้คนนั้นได้เปรียบ)',x:R.X0+100,y:R.Y0+110,mjc:1,lm:'ลานกลางดินแดนที่ปราณหนาแน่นที่สุด ผู้ที่ยืนครอบครองได้รับปราณและสมบัติต่อเนื่อง ผู้ฝึกตนอื่นจะมาแย่งชิง'});
  /* รอบที่ 56: ห้องปิดในดินแดนลับ ดินแดนยิ่งสูงยิ่งมีห้องมากและห้องดีขึ้น เดินถึงประตูกด Enter เข้าไปข้างใน มีอสูรเฝ้าและจุดสมบัติ 2 จุด (กฎหมวด 20) */
  MJR(t).forEach((rm,i)=>{const p=AREAP[i%5],side=i<5?1:-1,dx=R.X0+p[0]+16*side,dy=R.Y0+p[1]-3,rz='bd_mr'+t+'_'+i,RX=15000+(t-1)*140+i*18,RY=12000;
   if(!Z.some(q=>q.id===rz))Z.push({id:rz,n:rm[0]+' ใน'+MJ[t].n,r:[RX,RY,RX+14,RY+10],b:.5,min:MJ[t].lo,inn:1,mj:1});
   W.push({z:zid,n:'ประตู'+rm[0]+' (กด Enter เข้าห้อง)',x:dx,y:dy,mjdoor:rz,lm:rm[1]});
   W.push({z:rz,n:'ประตูออกจาก'+rm[0]+' (กด Enter)',x:RX+7,y:RY+10,mjback:[dx,dy+1]});
   for(let j=0;j<2;j++)W.push({z:rz,n:'จุดสมบัติใน'+rm[0]+' '+(j+1)+' (กด Enter เก็บ ต้องปราบอสูรในห้องให้หมด)',x:RX+4+j*6,y:RY+3,mjt:'r'+i+'_'+j,mjg2:rm[2],lm:rm[1]});
   const rzz=Z.find(q=>q.id===rz);if(MJK[t]&&rzz&&!MS.some(m=>m.z===rz)){const n=1+rm[2]+Math.floor(t/2);for(let k=0;k<n;k++)spawn(rzz,MJK[t],RX+2+k*2,RY+6)}})}
 /* เสียงบรรยากาศ เสียงเท้า และอาณาเขตอสูรของดินแดนลับ (ตัวตรวจบรรยากาศและ AI อสูรต้องผ่าน) */
 try{const SF={1:'b',2:'k',3:'sand',4:'m',5:'m'},BD={1:['r_lp_windwood_1',.14,0],2:['r_lp_graveyard_1',.1,0],3:['r_lp_sea_1',.1,0],4:['r_lp_techhum_1',.1,0],5:['r_lp_deephum_1',.13,0]},AB={1:'b',2:'m',3:'w',4:'m',5:'m'};
  const FS=AU.FSURF,ZB=AU.ZBED,AM=window.__AMBP,MA=HOOK.MAI;for(let t=1;t<=5;t++){const zid=mjZ(t),z=Z.find(q=>q.id===zid),R=MIN(t);if(t===2&&z)z.cave=1;
   if(FS&&!FS[zid])FS[zid]=FS[SF[t]]||FS.m;if(ZB&&!ZB[zid])ZB[zid]=BD[t];if(AM&&!AM[zid])AM[zid]=AM[AB[t]]||AM.v;
   if(MA&&MJK[t]){if(!MA.terr)MA.terr={};MA.terr[zid]={[MJK[t]]:[[R.X0+1,R.Y0+1,R.X0+R.w-1,R.Y0+R.h-1]]};Z.filter(q=>new RegExp('^bd_mr'+t+'_').test(q.id)).forEach(q=>{MA.terr[q.id]={[MJK[t]]:[[q.r[0]+1,q.r[1]+1,q.r[2]-1,q.r[3]-1]]}})}}}catch(e){err('บรรยากาศดินแดนลับ',e)}
 const HR=3600000,MJP=5,mjNow=()=>Date.now();/* ชุดแก้รอบ 199: ตัดตัวเลื่อนเวลาทดสอบออก (เดิมตั้งค่าจากคอนโซลของเบราว์เซอร์แล้วเปิดดินแดนลับนอกเวลาได้) ชุดทดสอบใช้กิจกรรมในตัวจำลองเซิร์ฟเวอร์แทน */
 /* รอบที่ 68: ผู้พัฒนาตั้งกิจกรรมเปิดดินแดนลับเพิ่มได้ (window.__EVT) เวลาเดิมทุก 5 ชั่วโมงยังเปิดตามปกติ */
 const mjEv=()=>{try{return window.__EVT&&window.__EVT.act?window.__EVT.act('mj'):null}catch(e){return null}};
 const mjIdx=()=>Math.floor(mjNow()/HR),mjDef=()=>mjIdx()%MJP===0,mjOpen=()=>mjDef()||!!mjEv(),mjRound=()=>{if(mjDef())return 'r'+Math.floor(mjIdx()/MJP);const e=mjEv();return e?'e'+e.e.id+'_'+e.s:'r'+Math.floor(mjIdx()/MJP)};
 const mjLeft=()=>{let l=mjDef()?HR-(mjNow()%HR):0;const e=mjEv();if(e)l=Math.max(l,e.end-window.__EVT.now());return l},mjNext=()=>{const i=mjIdx()%MJP;let n=(i===0?MJP:MJP-i)*HR-(mjNow()%HR);try{const x=window.__EVT&&window.__EVT.next('mj');if(x&&x.ms>0&&x.ms<n)n=x.ms}catch(e){}return n};
 const mjEvN=()=>{const e=mjEv();return e&&!mjDef()?' กิจกรรมพิเศษ'+(e.e.n?' '+e.e.n:''):''};
 const mjStat=()=>mjOpen()?'ดินแดนลับเปิดอยู่'+mjEvN()+' ปิดในอีก '+tm(mjLeft()):'ดินแดนลับปิดอยู่ เปิดครั้งต่อไปในอีก '+tm(mjNext())+'';
 window.__MJ54={open:mjOpen,stat:mjStat,next:mjNext,left:mjLeft};
 const mjIn=()=>{const z=zoneAt(S.x,S.y);return z?mjOf(z.id):0};
 const mjg=()=>{if(!S.mjg||typeof S.mjg!=='object'||S.mjg.k!==mjRound())S.mjg={k:mjRound(),got:{},paid:[],ar:{}};const g=S.mjg;if(!g.got||typeof g.got!=='object'||Array.isArray(g.got))g.got={};if(!Array.isArray(g.paid))g.paid=[];if(!g.ar||typeof g.ar!=='object')g.ar={};return g};
 function mjEnter(t){const m=MJ[t];if(!mjOpen())return say(mjStat());
  if(S.step<m.lo||S.step>m.hi)return say(m.n+' รับเฉพาะผู้ฝึกตน'+realmName(m.lo)+' ถึง'+realmName(m.hi));const e=busy();if(e)return say(e);
  const g=mjg(),paid=g.paid.includes(t);if(!paid){if(cnt('mjpass')<1)return say('ต้องมีป้ายผ่านดินแดนลับ 1 แผ่น ราคา '+priceTxt(I.mjpass.p));if(remN('mjpass',1,'mjin,'+t)<1)return say('ไม่มีป้ายผ่านดินแดนลับ');g.paid.push(t)}
  const z=zoneAt(S.x,S.y);S.mj={t,back:{x:S.x,y:S.y,z:z?z.id:''}};const R=MIN(t);if(!drP('mj'+t))fx54('mjin');tele(R.in[0],R.in[1],0);try{save()}catch(x){}
  say((paid?'กลับเข้า':'เข้าสู่')+'ดินแดนลับ '+m.n+' สู้กับผู้เล่นอื่นได้เสมอ อสูรเฝ้าคือ'+(MJK[t]&&MD[MJK[t]]?MD[MJK[t]].n:'อสูรโบราณ')+' ปิดในอีก '+tm(mjLeft())+hintS('mjin','กด M เลือกที่หมายแล้วเดินไป',''))}
 function mjLeave(why){const b=S.mj&&S.mj.back;let x=SP0[0],y=SP0[1];if(b&&Number.isFinite(b.x)){const z=zoneAt(b.x,b.y);if(z&&!mjOf(z.id)&&!hmOf(z.id)){x=b.x;y=b.y}}const t9=S.mj&&S.mj.t;delete S.mj;if(!drP('mj'+t9))fx54('mjout');tele(x,y);try{save()}catch(e){}say((why||'ออกจากดินแดนลับ')+' กลับมาที่ '+((zoneAt(S.x,S.y)||{}).n||''))}
 const lootOne=(t,kind,mul)=>{const o=[],a=(id,q)=>{q=Math.floor(q);if(I[id]&&q>0){add(id,q,'mjl,'+t);o.push(shortN(id)+' '+q)}},r=()=>Math.random();
  if(kind==='bblood'||kind==='soulc'||kind==='rink')a(kind,(3+2*t+Math.floor(r()*3))*mul);
  else if(kind==='herb'){const L=[].concat(...HERBT.slice(Math.max(1,t-1),Math.min(6,t+2)).map(x=>x||[]));const h=L[Math.floor(r()*L.length)];if(h)a(h[0],(3+t)*mul)}
  else if(kind==='pill'){const L=RCP.filter(q=>q[3]>=Math.max(1,t-1)&&q[3]<=Math.min(5,t+1));const p=L[Math.floor(r()*L.length)];if(p)a(p[0],(1+Math.floor(t/2))*mul)}
  else if(kind==='stone'){try{a(stoneId(ESK[Math.floor(r()*ESK.length)],t-1),(2+Math.floor(r()*3))*mul)}catch(e){}}
  else if(kind==='lk'){if(r()<.6)a('lk'+(t-1),mul)}else if(kind==='rc'){if(r()<.35*mul)a('rc'+(t-1),1)}else if(kind==='ch'){if(r()<.5)a('ch'+(t-1),mul)}
  return o};
 function mjTreasure(w){const t=mjIn(),g=mjg();if(!t)return;const k=String(w.mjt);if(g.got[k])return say('จุดนี้เก็บไปแล้วในรอบนี้ ดินแดนเปิดรอบหน้าจึงมีสมบัติใหม่');
  const core=w.mjt===15,room=!!w.mjg2,near=MS.some(m=>!m.dead&&m.hp>0&&m.z===w.z&&(room||dist(m,w)<(core?10:4)));if(near)return say(core?'อสูรเฝ้าแก่นดินแดนยังอยู่ในรัศมี 10 ก้าว ปราบให้หมดก่อน':room?'อสูรเฝ้าห้องยังอยู่ ปราบให้หมดทั้งห้องก่อน':'มีอสูรเฝ้าจุดสมบัตินี้อยู่ ปราบให้หมดก่อน');
  g.got[k]=1;let o=[];const P=MJ[t].loot;
  if(core){P.forEach(l=>{o=o.concat(lootOne(t,l[0],3))});o=o.concat(lootOne(t,'herb',3));add(MJ[t].u[0],2,'mjl,'+t);o.push(shortN(MJ[t].u[0])+' 2');try{add('ch'+(t-1),1,'mjl,'+t);o.push(shortN('ch'+(t-1))+' 1')}catch(e){}}
  else if(room){const gr=w.mjg2;P.forEach(l=>{o=o.concat(lootOne(t,l[0],gr+1))});o=o.concat(lootOne(t,'herb',gr));o=o.concat(lootOne(t,'pill',gr));if(gr>=3||Math.random()<.3*gr){add(MJ[t].u[0],gr>=3?2:1,'mjl,'+t);o.push(shortN(MJ[t].u[0])+' '+(gr>=3?2:1))}if(gr>=2)try{if(Math.random()<.5*gr){add('ch'+(t-1),1,'mjl,'+t);o.push(shortN('ch'+(t-1))+' 1')}}catch(e){}if(gr>=3&&Math.random()<.4)try{add('rc'+(t-1),1,'mjl,'+t);o.push(shortN('rc'+(t-1))+' 1')}catch(e){}}
  else{P.forEach(l=>{o=o.concat(lootOne(t,l[0],1))});o=o.concat(lootOne(t,'herb',1));if(Math.random()<.25){add(MJ[t].u[0],1,'mjl,'+t);o.push(shortN(MJ[t].u[0])+' 1')}}
  fx54(core?'mjcore':'mjgot');try{save()}catch(e){}const n=Object.keys(g.got).length;say((core?'เก็บแก่นดินแดนสำเร็จ ':'เก็บสมบัติ ')+'ได้ '+o.join(' ')+' เก็บแล้ว '+n+' จาก '+(16+MJR(t).length*2)+' จุด')}
 const bigBuy=(id,cap)=>ask('ซื้อ'+I[id].n+'กี่ชิ้น พิมพ์จำนวนเท่าไรก็ได้',v=>{const q=Math.floor(numIn(v));if(!qOk(q)){mode='play';return say('ยกเลิก')}payMenu(I[id].p*q,I[id].n+' '+q+' ชิ้น',()=>{mode='play';mn=null;add(id,q);fx54('hmbuy');try{save()}catch(e){}say('ได้'+I[id].n+' '+q+' ชิ้นแล้ว')},()=>{mode='play';mn=null},'shop,'+id+','+q)},{num:1});
 function mjNpc(n){menu(n.n+' '+mjStat(),[1,2,3,4,5].map(t=>({t:MJ[t].n+' ('+realmName(MJ[t].lo)+' ถึง'+realmName(MJ[t].hi)+') '+MJ[t].d+' ย่าน: '+MJ[t].ar.map(a=>a[0]).join(' ')+' สมบัติประจำดินแดน: '+MJ[t].u[1],tr:t})).concat([{t:'ซื้อป้ายผ่านดินแดนลับ แผ่นละ '+priceTxt(I.mjpass.p)+' มี '+cnt('mjpass'),buy:1},{t:'ฟังกติกาดินแดนลับ',rule:1}]),{ent:x=>{
  if(x.buy)return bigBuy('mjpass');if(x.rule)return readL('กติกาดินแดนลับ',[mjStat(),'เปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง มีเสียงประกาศทั้งเกม','ใช้ป้ายผ่าน 1 แผ่นต่อดินแดนต่อรอบ ตายแล้วกลับเข้าได้ฟรีจนกว่าจะปิด','ข้างในสู้กับผู้เล่นอื่นได้เสมอ','เข้าย่านใหม่ครั้งแรกได้แต้มสำรวจ จุดสมบัติเก็บได้จุดละครั้งต่อรอบ','แก่นดินแดนให้สมบัติมากที่สุด หมดเวลาถูกผลักออก']);
  mode='play';mn=null;mjEnter(x.tr)}})}/* รอบที่ 62: เดิมคีย์ t ซ้ำ ชื่อดินแดนลับกลายเป็นเลข 1 ถึง 5 */
 let mjWas=mjOpen(),mjWarn='';
 setTimeout(()=>{try{if(mjOpen())say('ประกาศ '+mjStat())}catch(e){}},9000);
 setInterval(()=>{try{const o=mjOpen();if(o&&!mjWas){fx54('mjopen');say('ประกาศ ดินแดนลับทั้ง 5 แห่งเปิดแล้ว'+mjEvN()+' นาน '+tm(mjLeft())+' ไปหาผู้เฝ้าประตูดินแดนลับ',1)}
  if(!o&&mjWas)say('ประกาศ ดินแดนลับปิดแล้ว เปิดอีกครั้งในอีก '+tm(mjNext()));mjWas=o;
  if(!o){const nx=mjNext(),key='o'+Math.round((Date.now()+nx)/60000)+(nx<=60000?'1':nx<=600000?'10':'');/* รอบที่ 68: คีย์เตือนผูกกับเวลาที่จะเปิด กิจกรรมกับรอบปกติไม่ทับกัน */if(nx<=600000&&mjWarn!==key){mjWarn=key;fx54('mjwarn');say('ประกาศ ดินแดนลับจะเปิดในอีก '+tm(nx),1)}}
  else{const l=mjLeft(),key=mjRound()+(l<=60000?'c1':l<=300000?'c5':'');if(l<=300000&&mjWarn!==key&&mjIn()){mjWarn=key;fx54('mjwarn');say('ดินแดนลับจะปิดในอีก '+tm(l),1)}}
  const t=mjIn();if(t&&mode==='play'){if(!o)mjLeave('หมดเวลา ดินแดนลับปิดลง ม่านค่ายกลผลักเจ้าออกมา');else if(S.step<MJ[t].lo||S.step>MJ[t].hi)mjLeave('ขั้นพลังไม่ตรงกับดินแดนลับนี้ ม่านค่ายกลผลักเจ้าออกมา');
   else{const g=mjg(),R=MIN(t);AREAP.forEach((p,ai)=>{if(g.ar[t+'_'+ai])return;if(Math.hypot(S.x-(R.X0+p[0]),S.y-(R.Y0+p[1]))<=14){g.ar[t+'_'+ai]=1;const xp=Math.max(10,Math.round(R2(S.step)*.01));xpg('mja,'+t+'_'+ai+','+S.step,()=>{S.exp+=xp});fx54('mjgot');say('ค้นพบ'+MJ[t].ar[ai][0]+' '+MJ[t].ar[ai][1]+' ได้แต้มสำรวจ '+F(xp))}})}}
  /* รอบที่ 56: ครอบครองลานแก่นดินแดน ยืนในรัศมี 14 ก้าว ทุก 30 วินาทีได้ปราณและสมบัติ ยิ่งยึดนานยิ่งได้มาก (สูงสุด 5 เท่า) ออกจากลานหรือตายแล้วนับใหม่ */
  {const t2=mjIn(),z2=zoneAt(S.x,S.y),R=t2?MIN(t2):null,inC=!!(t2&&z2&&z2.id===mjZ(t2)&&S.hp>0&&Math.hypot(S.x-(R.X0+100),S.y-(R.Y0+110))<=14&&mjOpen());const now=Date.now();
   if(inC){if(!HOLD.t0){HOLD.t0=now;HOLD.last=now;fx54('mjhold');say('เจ้ายึดลานแก่นดินแดนแล้ว ได้ปราณและสมบัติทุก 30 วินาที ยิ่งนานยิ่งได้มาก')}
    else if(now-HOLD.last>=30000){HOLD.last=now;const st=Math.min(5,1+Math.floor((now-HOLD.t0)/60000)),xp=Math.max(20,Math.round(R2(S.step)*.004*t2*st));xpg('mjh,'+t2+','+st+','+S.step,()=>{S.exp+=xp});const ids=['bblood','soulc','rink'],id=ids[Math.floor(Math.random()*3)],q=t2*st;add(id,q,'mjh,'+t2+','+st);fx54(st>=5?'mjholdx':'mjhold');try{save()}catch(e){}say('ยึดลานมา '+Math.floor((now-HOLD.t0)/60000)+' นาที พลังครอบครอง '+st+' เท่า ได้แต้มฝึกฝน '+F(xp)+' และ'+I[id].n+' '+q)}}
   else if(HOLD.t0){HOLD.t0=0;say('ออกจากลานแก่นดินแดนแล้ว การครอบครองเริ่มนับใหม่')}}
 }catch(e){err('ดินแดนลับ',e)}},2000);
 const HOLD={t0:0,last:0};
 const R2=st=>R[Math.max(0,Math.min(R.length-1,st))][3];
 /* ---------- วัตถุดิบตกจากอสูร ---------- */
 KILLH.push(m=>{try{if(!m||!MD[m.k])return;const z=zoneAt(m.x,m.y),inMj=z&&mjOf(z.id),b=bossK(m.k),ids=['bblood','soulc','rink'];
  if(b){itx('mjkb,'+m.k,()=>{ids.forEach(id=>add(id,3+Math.floor(Math.random()*4)));if(Math.random()<.5)add('mjpass',1)});return say('ได้รับ แก่นโลหิตอสูร ผลึกจิตวิญญาณ และหมึกอักขระวิญญาณจากบอส')}
  if(Math.random()<(inMj?.35:.035)){const id=ids[Math.floor(Math.random()*3)],q=inMj?1+Math.floor(Math.random()*inMj):1;add(id,q,'mjk,'+m.k+','+(inMj||0));say('ได้รับ '+I[id].n+' '+q+' ชิ้น')}}catch(e){err('ของตก',e)}});
 /* ---------- ปุ่ม Enter และคุย ---------- */
 const myEnter=()=>{const z=zoneAt(S.x,S.y);if(!z)return false;
  if(window.__PWZ&&window.__PWZ(z.id))return window.__PWENTER(z);/* รอบ 134 โลกใบเล็ก */
  if(hmOf(z.id)){const near=W.filter(q=>q.hm&&q.z===z.id&&dist(S,q)<=((q.hmout||q.hmdoor||q.hmback)?1.5:2)).sort((a,b)=>dist(S,a)-dist(S,b));const w=near[0];if(!w)return false;if(w.hmout){leaveHome();return true}
   if(w.hmdoor){const rz=Z.find(q=>q.id===w.hmdoor);if(!rz)return say('ห้องนี้ยังไม่พร้อม'),true;const f=W.find(q=>q.z===rz.id&&q.hmr);if(!drP(w.hmdoor))fx54('hmdoor');tele(f.x,f.y+3,0);say('เข้าสู่'+rmName(w.hmr0));return true}
   if(w.hmback){if(!drP(z.id))fx54('hmdoor');tele(w.hmback[0],w.hmback[1],4);say('ออกมาที่โถงบ้าน');return true}room(w.hmr);return true}
  if(mjOf(z.id)){const w=W.filter(q=>q.z===z.id&&(q.mjout||q.mjt!=null||q.mjdoor||q.mjback||q.mjc)&&dist(S,q)<=2).sort((a,b)=>dist(S,a)-dist(S,b))[0];if(!w)return false;if(w.mjout){mjLeave();return true}
   if(w.mjc){say(w.lm+' ยืนอยู่ในรัศมี 14 ก้าวรอบลานนี้เพื่อครอบครอง');return true}
   if(w.mjdoor){const rz=Z.find(q=>q.id===w.mjdoor);if(!rz){say('ห้องนี้ยังไม่พร้อม');return true}if(!drP(w.mjdoor))fx54('hmdoor');tele(rz.r[0]+7,rz.r[1]+8,0);const nm=MS.filter(m=>!m.dead&&m.hp>0&&m.z===rz.id).length;say('เข้าสู่'+rz.n+' '+(w.lm||'')+(nm?' มีอสูรเฝ้าห้อง '+nm+' ตัว':' ไม่มีอสูรเฝ้าแล้ว')+' จุดสมบัติ 2 จุด');return true}
   if(w.mjback){if(!drP(z.id))fx54('hmdoor');tele(w.mjback[0],w.mjback[1],4);say('ออกจากห้อง กลับสู่ดินแดนลับ');return true}mjTreasure(w);return true}return false};
 {const oe=A.enter;A.enter=function(){try{if(!PEND&&mode==='play'&&myEnter())return}catch(e){err('Enter',e)}return oe.apply(this,arguments)}}
 {const ot=A.talk;A.talk=function(){try{const n=npcNear();if(n&&n.npc==='home54')return homeNpc(n);if(n&&n.npc==='mj54')return mjNpc(n);if(mode==='play'&&myEnter())return}catch(e){err('คุย',e)}return ot.apply(this,arguments)}}
 /* ---------- โฉนดบ้าน ป้ายผู้ฝึกตน ---------- */
 {const ou=useItem;useItem=function(id){try{const d=I[id];if(d&&d.u==='home'&&id!=='pw_1'&&!/^pwp_/.test(String(id))){if(!S.inv.some(a=>a.id===id))return say('ไม่มีโฉนดนี้แล้ว');mode='play';mn=null;if(!myHm()&&window.__PWDEED&&window.__PWDEED(id))return;return myHm()?say('อยู่ในบ้านแล้ว ออกทางประตูทางออก'):goHome()}
   if(id==='badge'&&S.inv.some(a=>a.id==='badge'))return questLog()}catch(e){err('ใช้ของ',e)}return ou.apply(this,arguments)}}
 /* สมุดภารกิจ: รวมภารกิจทุกอย่างที่รับไว้ แยก ยังไม่เสร็จ / เสร็จแล้วรอส่ง / ส่งแล้ว */
 function qItems(){const todo=[],ready=[],done=[];
  try{const q=S.q||{};const t='ภารกิจผู้ใหญ่บ้านหลี่: ล่ากระต่ายเขาเดียว '+Math.min(3,q.k|0)+' จาก 3 ตัว';if(q.got)done.push(t+' ส่งแล้ว');else if((q.k|0)>=3)ready.push(t+' กลับไปคุยผู้ใหญ่บ้านหลี่');else todo.push(t)}catch(e){}
  try{const B=window.__BQ54;if(B&&B.BQ&&typeof B.BQ.get==='function'){const L=B.BQ.get().L||[];L.forEach(q=>{if(!q||!q.acc)return;const s='ภารกิจค่าหัว: '+B.tTxt(q);if(q.got)done.push(s+' ส่งแล้ว');else if(B.ready(q))ready.push(s+' กลับไปส่งที่กระดานภารกิจค่าหัว');else todo.push(s)})}}catch(e){err('สมุดภารกิจ ค่าหัว',e)}
  try{if(Array.isArray(S.rum)&&S.rumD===dayKey())S.rum.forEach(r=>{if(!r)return;const s='ข่าวลือประจำวัน: '+r.n+' '+r.p+' จาก '+r.g+' '+r.u;(r.done?done:todo).push(s+(r.done?' ได้รางวัลแล้ว':''))})}catch(e){}
  try{const p=S.ps;if(p&&Array.isArray(p.npcs)){const now=Date.now(),out=p.npcs.filter(a=>a&&a.m>0&&a.mo!==2);out.forEach(a=>{if(a.m>now)todo.push('งานสำนัก: '+a.n+' ออกเดินทาง กลับในอีก '+tm(a.m-now));else ready.push('งานสำนัก: '+a.n+' กลับมาแล้ว ไปรับผลที่หอภารกิจสำนัก')})}}catch(e){}
  return{todo,ready,done}}
 function questLog(){const Q=qItems(),L=[{t:'ภารกิจยังไม่เสร็จ '+Q.todo.length+' รายการ',g:'todo'},{t:'เสร็จแล้ว รอส่ง '+Q.ready.length+' รายการ',g:'ready'},{t:'ส่งแล้ว หรือได้รางวัลแล้ว '+Q.done.length+' รายการ',g:'done'},{t:'เส้นทางฝึกเพิ่มพลัง: '+pgInfo(),g:'pg'},{t:mjStat(),g:'pg'}];
  menu('ป้ายหยกประจำตัวผู้ฝึกตน สมุดภารกิจ',L,{ent:x=>{if(x.g==='pg')return say(x.t);const A2=Q[x.g];if(!A2.length)return say('ไม่มีภารกิจในหมวดนี้');menu(x.t,A2.map(t=>({t})),{ent:y=>say(y.t)})}})}
 A.quest=function(){try{if(mode!=='play')return;return questLog()}catch(e){err('ภารกิจ',e)}};window.__QLOG={qItems,questLog};
 /* ---------- รอบ 225 (13 ธ.ค. 2569) กระเป๋าแบบเดียวกันทุกโลก (กระเป๋ากลาง window.__BAGU) ----------
    ผู้บงการสั่ง "ทำกระเป๋าทุกโลกก่อน" ต่อจากคำสั่ง 02:21 (กระเป๋าแบบเกมต้นแบบ มีเสียงเปิดกระเป๋า จัดหมวด ใช้เมนูเดียวกันทุกโลกให้ง่าย ไม่ใช้ปุ่มเต็มไปหมด)
    แทนกระเป๋าแบ่งหมวดเดิมตรงนี้ (เดิมห่อ invItems invEnt invDel invMenu ทับกันและมีปุ่ม Tab แยก) แก้ที่ต้นฉบับ invMenu useAsk ตัวรับปุ่มเมนู ไม่ห่อทับ (ตัวสร้าง build225.py)
    ทุกโลกใช้ตัวเดียวกัน แต่ละโลกส่งข้อมูลรูปแบบเดียวกัน P: w รหัสโลก / t หัวกระเป๋า / empty / cats [[รหัส ชื่อหมวด]] / money(full) / all() [{id n t c}] / acts(x) [{t f u stay}]
     money(full) {t n pg L} pg = มีหน้าเงิน L ส่งมาเมื่อขอ full เท่านั้น / โลกผู้ฝึกตน PX อยู่ที่นี่ / โลกปัจจุบันและดาวเหรินเจียนอยู่ใน src/modern/systems/bodySystem.js (PVM PVR)
    หน้า 1 หน้าแรก: เงิน / ของที่ใช้บ่อย 10 อย่าง (นับต่อโลกใน S.bg225 เซฟเก่าไม่มีช่องนี้ สร้างตอนใช้ครั้งแรก) / ของทั้งหมด / หมวดที่มีของ / ค้นหาของในกระเป๋า (ของตั้งแต่ 5 อย่าง จับเฉพาะชื่อ)
    หน้า 2 ของในหมวด บรรทัดละชื่อกับจำนวน / หน้า 3 เมนูของชิ้นนั้น (ใช้ กิน สวม ฟังรายละเอียด ส่งให้ผู้เล่น ทิ้ง ตามชนิด) ของที่ทำได้อย่างเดียว Enter ทำเลย
    ปุ่มหลัก ลูกศรขึ้นลง Enter Esc (ย้อนทีละหน้า หน้าแรกปิด) บนโทรศัพท์มีปุ่มกลับ / ปุ่มลัดเดิม Tab Shift Tab หมวดถัดไป ก่อนหน้า ตัวอักษรกระโดดหา (PATCH 40) โลกผู้ฝึกตน Delete ทิ้ง Space ส่งให้ผู้เล่น
    ทำของเสร็จแล้วกลับหน้าหมวดเดิมที่ของชิ้นเดิมเงียบๆ (invMenu(id) ของเดิม) ได้ยินแค่ผลลัพธ์ / หน้ากระเป๋าทุกหน้ามีธง mn.bag (1 2 3) หัวขึ้นต้นด้วย กระเป๋า เสียงเปิด เลื่อน ปิด จึงเป็นเสียงกระเป๋า */
 const BGU={n:0,P:null,lv:0,g:null,cur:null,i2:0,q:'',err:0,last:'',use:0};
 const bErr=(w,e)=>{BGU.err++;BGU.last=w+' '+((e&&e.message)||e);try{bugLog('กระเป๋า',BGU.last)}catch(x){}};
 const BQN=5,bStr=t=>typeof t==='string'&&!!t.trim()&&!/undefined|NaN|\[object/.test(t),bNorm=t=>String(t==null?'':t).replace(/\s+/g,'').toLowerCase();
 const BUOK=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&!!o.u&&typeof o.u==='object'&&!Array.isArray(o.u);
 const BUKEY=/^(x|mw|rj):\S{1,60}$/,BUV=v=>Number.isInteger(v)&&v>0&&v<=1e6;
 const bUsed=(w,id)=>{try{const k=w+':'+id;if(!BUKEY.test(k))return;if(!BUOK(S.bg225))S.bg225={u:{}};const u=S.bg225.u;u[k]=Math.min(1e6,(BUV(u[k])?u[k]:0)+1);BGU.use++;
   const ks=Object.keys(u);if(ks.length>60)ks.sort((a,b)=>u[a]-u[b]).slice(0,ks.length-60).forEach(z=>{delete u[z]})}catch(e){bErr('นับของที่ใช้บ่อย',e)}};
 const bAll=P=>{let L=[];try{L=P.all();if(!Array.isArray(L))L=[]}catch(e){bErr('อ่านของ '+P.w,e);L=[]}return L.filter(x=>x&&typeof x.id==='string'&&bStr(x.t))};
 const bMoney=(P,full)=>{try{const m=P.money(full);return m&&bStr(m.t)?m:null}catch(e){bErr('อ่านเงิน '+P.w,e);return null}};/* full = ขอรายการในหน้าเงินด้วย (โลกผู้ฝึกตน) ตัวตรวจไม่ขอ จึงไม่ต้องสร้างคำอธิบายของทุกชิ้นทุก 4 วินาที */
 const bGrp=(P,g,all)=>{all=all||bAll(P);if(g.k==='all')return all;
  if(g.k==='fav'){const u=BUOK(S.bg225)?S.bg225.u:{},f=x=>BUV(u[P.w+':'+x.id])?u[P.w+':'+x.id]:0;return all.filter(x=>f(x)>0).sort((a,b)=>f(b)-f(a)).slice(0,10)}
  if(g.k==='q'){const n=bNorm(g.q);return n?all.filter(x=>bNorm(x.n||x.t).includes(n)):[]}
  if(g.k==='$'){const m=bMoney(P,1);if(!m)return [];const L=Array.isArray(m.L)?m.L.filter(x=>x&&typeof x.id==='string'&&bStr(x.t)):[];return L.length?L:[{t:m.t,ps:'m'}]}/* รอบ 250: โลกที่ไม่มีหน้าเงิน (โลกปัจจุบัน ดาวเหรินเจียน) ได้บรรทัดเงินบรรทัดเดียว ps = บรรทัดพิเศษ ไม่มี id จึงทิ้งหรือส่งให้ใครไม่ได้ */
  if(g.k==='find')return all.length>=BQN?[{t:'พิมพ์ชื่อของที่จะหา บางส่วนก็ได้ กด Enter',ps:'f'}]:[];
  return all.filter(x=>x.c===g.c)};
 const bName=(P,g)=>g.k==='all'?'ของทั้งหมด':g.k==='fav'?'ของที่ใช้บ่อย':g.k==='q'?'ผลค้นหา '+g.q:g.k==='find'?'ค้นหาของในกระเป๋า':g.k==='$'?((bMoney(P)||{}).n||'เงิน'):((P.cats.find(c=>c[0]===g.c)||[0,'ของอื่นๆ'])[1]);
 const bSame=(a,b)=>!!a&&!!b&&a.k===b.k&&a.c===b.c&&a.q===b.q;
 const bL1=P=>{const all=bAll(P),L=[],m=bMoney(P);if(m)L.push({t:m.t,a:'$'});
  const fav=bGrp(P,{k:'fav'},all);if(fav.length)L.push({t:'ของที่ใช้บ่อย '+fav.length+' อย่าง',a:'g',g:{k:'fav'}});
  if(all.length){L.push({t:'ของทั้งหมด '+all.length+' อย่าง',a:'g',g:{k:'all'}});P.cats.forEach(c=>{const n=all.filter(x=>x.c===c[0]).length;if(n)L.push({t:c[1]+' '+n+' อย่าง',a:'g',g:{k:'c',c:c[0]}})})}
  if(all.length>=BQN)L.push({t:'ค้นหาของในกระเป๋า พิมพ์ชื่อบางส่วน',a:'find'});return L};
 const bX=P=>!!P&&P.w==='x',bSnd=n=>{try{sfx(n||'bagmove')}catch(e){}};
 const bSet=(P,lv,t,items,i,o)=>{mode='menu';mn=Object.assign({t,items,i:Math.max(0,Math.min(i|0,items.length-1)),bag:lv},o||{});
  if(bX(P)){mn.bagX=1;mn.bk=()=>{const y=mn&&mn.items[mn.i];if(y&&y.id)invDel({id:y.id})}}/* Delete ทิ้งของ (ตัวรับปุ่มเรียก mn.bk เมื่อไม่มี mn.del เมนูโทรศัพท์จึงไม่ขึ้นแผงเลือกแบบเดิม) */
  BGU.P=P;BGU.lv=lv;try{setTimeout(renderMob,0)}catch(e){}};
 /* รอบ 250 (ผู้บงการสั่ง 19 ธ.ค. 2569 22:10): เอาหน้าแรกแบบเมนูหมวด (กด Esc แล้วเลือกหมวดด้วยลูกศร) ออก เพราะ Tab เรียกทีละหมวดอยู่แล้ว
    กด Esc ในรายการของ = ปิดกระเป๋า / ทุกอย่างที่เคยอยู่หน้าแรกเป็นจุดของปุ่ม Tab แทน เรียงแบบหน้าแรกเดิม: เงิน ของที่ใช้บ่อย ของทั้งหมด หมวดที่มีของ ค้นหาของในกระเป๋า
    บนโทรศัพท์ปุ่ม หมวดถัดไป หมวดก่อนหน้า แทนปุ่มกลับหน้าแรก (mn.mobX ตัววาดเมนูโทรศัพท์ใน ui-manager.js วาดให้) / หน้าเมนูของชิ้นนั้นกด Esc กลับรายการของเหมือนเดิม */
 const bStops=P=>bL1(P).map(x=>x.a==='$'?{k:'$'}:x.a==='find'?{k:'find'}:x.g).filter(g=>!!g&&typeof g.k==='string');
 const bHome=(P,how,snd,msg,d)=>{if((d|0)>3){bErr('หน้ากระเป๋าวนซ้ำ',P.w);if(mode==='menu'&&mn&&mn.bag){mode='play';mn=null}return say(P.empty,1)}
  if(bAll(P).length)return pg2(P,{k:'all'},null,how,snd,msg,(d|0)+1);if(bMoney(P))return pg2(P,{k:'$'},null,how,snd,msg,(d|0)+1);
  BGU.g=null;BGU.cur=null;if(mode==='menu'&&mn&&mn.bag){mode='play';mn=null}return say((msg?msg+' ':'')+P.empty,1)};/* ของทั้งหมด ถ้าไม่มีของแต่มีเงินไปหน้าเงิน ไม่มีอะไรเลยบอกว่าว่างแล้วปิด */
 const pg2=(P,g,keep,how,snd,msg,d)=>{const all=bAll(P),G=bGrp(P,g,all),nm=bName(P,g);
  if(!G.length){if(g.k==='q')return pg2(P,{k:'find'},null,'go','',(msg?msg+' ':'')+'ไม่พบ '+g.q+' ในกระเป๋า',(d|0)+1);
   return bHome(P,how,snd,how==='go'&&g.k!=='find'&&g.k!=='all'?(msg?msg+' ':'')+'ไม่มีของใน'+nm:msg,(d|0)+1)}
  const L=G.map(x=>({t:x.t,id:x.id,x}));let i=0;
  if(how!=='go'&&bSame(BGU.g,g))i=(mode==='menu'&&mn&&mn.bag===2)?mn.i:(BGU.i2|0);
  if(typeof keep==='string'){const j=L.findIndex(y=>y.id===keep);if(j>=0)i=j}
  BGU.g=g;BGU.cur=null;
  bSet(P,2,'กระเป๋า '+nm,L,i,{ent:y=>e2(P,y),mobX:[['หมวดถัดไป (เหมือนปุ่ม Tab)',()=>bTab(1)],['หมวดก่อนหน้า (เหมือนปุ่ม Shift Tab)',()=>bTab(-1)]]});
  const one=L.length===1&&!!L[0].x.ps,pre=msg?msg+' ':'';
  if(how==='go'){bSnd(snd);say(pre+nm+(one?' ':' '+L.length+' อย่าง ')+mn.items[mn.i].t,1)}else if(how==='back'){bSnd();say(pre+'กลับ'+nm+' '+mn.items[mn.i].t,1)}else if(msg)say(msg,1)};
 const e2=(P,y)=>{if(!y)return;const x=y.x||y;BGU.i2=mn?mn.i|0:0;
  if(x.ps==='m')return say(x.t,1);if(x.ps==='f')return bFind(P);
  if(bX(P)&&BGU.g&&BGU.g.k==='$'){BGU.cur=x;return invEnt({id:x.id})}/* เงินและหินวิญญาณ ทำงานแบบเดิม (แลกเหรียญ ดูดซับหิน เลือกจำนวน) */
  let A=[];try{A=(P.acts(x)||[]).filter(a=>a&&bStr(a.t)&&typeof a.f==='function')}catch(e){bErr('เมนูของ '+P.w,e)}
  if(!A.length)return say(x.t,1);if(A.length===1)return bRun(P,x,A[0]);return pg3(P,x,A)};
 const pg3=(P,x,A)=>{BGU.cur=x;bSet(P,3,'กระเป๋า '+x.t,A.map(a=>({t:a.t,id:x.id,a})),0,{ent:z=>{if(z&&z.a)bRun(P,x,z.a)},back:()=>pg2(P,BGU.g||{k:'all'},x.id,'back'),backT:'กลับรายการของ'});
  BGU.cur=x;bSnd();say(x.t+' เลือกสิ่งที่จะทำ '+A.length+' อย่าง '+A[0].t,1)};
 const bRun=(P,x,a)=>{try{BGU.cur=x;if(a.u)bUsed(P.w,x.id);if(bX(P))QTY.back={id:x.id,i:BGU.i2|0};a.f(x)}catch(e){bErr('ทำ '+String(a.t),e);return say('ทำไม่สำเร็จ ลองใหม่อีกครั้ง',1)}
  if(!a.stay&&!bX(P)&&mode==='menu'&&mn&&mn.bag)pg2(P,BGU.g||{k:'all'},x.id,'')};/* โลกผู้ฝึกตนกลับหน้าหมวดผ่าน invMenu(id) ของเดิม โลกอื่นกลับตรงนี้ เงียบๆ */
 const bFind=P=>{try{BGU.q='';ask('พิมพ์ชื่อของที่จะหาในกระเป๋า บางส่วนก็ได้ แล้วกด Enter',v=>{try{const q=String(v==null?'':v).trim().slice(0,40);BGU.q=q;
    if(!q)return pg2(P,{k:'find'},null,'go','','ยกเลิกการค้นหา');return pg2(P,{k:'q',q},null,'go')}catch(e){bErr('ค้นของในกระเป๋า',e)}},{ok:'ค้นหา'})}catch(e){bErr('ค้นของในกระเป๋า',e)}};
 const bTab=dir=>{const P=BGU.P;if(!P)return;const G=bStops(P);if(!G.length)return say(P.empty,1);/* รอบ 250: วนครบทุกจุดของหน้าแรกเดิม ผลค้นหานับเป็นจุดค้นหา */
  const c=BGU.g&&BGU.g.k==='q'?{k:'find'}:BGU.g;let k=c?G.findIndex(s=>bSame(s,c)):-1;
  k=k<0?(dir>0?0:G.length-1):(k+dir+G.length)%G.length;pg2(P,G[k],null,'go')};
 document.addEventListener('keydown',e=>{try{if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;if(!(mode==='menu'&&mn&&mn.bag))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;bTab(e.shiftKey?-1:1)}catch(x){bErr('ปุ่ม Tab ในกระเป๋า',x)}},true);
 /* ตัวตรวจข้อมูลที่แต่ละโลกส่งมา (ตัวตรวจ CHK ของโลกนี้ และกฎ b_bag225 ของโลกปัจจุบันเรียก) */
 const bOk=P=>{try{if(!P||!/^(x|mw|rj)$/.test(P.w)||!bStr(P.t)||!bStr(P.empty)||!Array.isArray(P.cats)||typeof P.all!=='function'||typeof P.acts!=='function'||typeof P.money!=='function')return false;
   const ks=P.cats.map(c=>c&&c[0]);if(new Set(ks).size!==ks.length||P.cats.some(c=>!Array.isArray(c)||!bStr(c[1])))return false;
   const L=P.all();if(!Array.isArray(L))return false;for(const x of L){if(!x||typeof x.id!=='string'||!x.id||!bStr(x.t)||ks.indexOf(x.c)<0)return false}
   for(const x of L.slice(0,12)){const A=P.acts(x);if(!Array.isArray(A)||A.some(a=>!a||!bStr(a.t)||typeof a.f!=='function'))return false}
   const m=P.money();if(m!=null&&(!bStr(m.t)||m.L!==undefined))return false;return true}catch(e){return false}};
 /* ---------- โลกผู้ฝึกตน ---------- */
 const XC=[[2,'อาวุธ'],[3,'ชุดเกราะและเครื่องประดับ'],[4,'โอสถ สมุนไพร และของกิน'],[5,'วัตถุดิบ'],[6,'คัมภีร์วิชา'],[7,'ของอื่นๆ เช่น ยันต์ หีบ เรือ โฉนด'],[8,'วิญญาณอุปกรณ์ หินล้างวิญญาณ และเศษหิน']];
 const xCat=id=>{if(id==='$a')return 3;if(id.indexOf('$sl')===0)return 8;const d=I[id];if(!d)return 7;const u=d.u;if(u==='slsh'||u==='slst')return 8;if(u==='eq')return 2;if(u==='arm'||u==='acc')return 3;if(u==='hp'||u==='qi'||u==='xp'||u==='fd')return 4;if(u==='m')return 5;if(u==='sk')return 6;return 7};
 const XV={fd:'กิน',acc:'สวมเครื่องประดับ',box:'เปิดหีบ',slsh:'หลอมเศษเป็นหินล้างวิญญาณ',arm:'สวมชุดเกราะ',eq:'ถืออาวุธนี้',ps:'ตั้งสำนักตรงนี้',psmv:'ย้ายสำนักมาตรงนี้',esc:'ใช้ยันต์',ward:'ใช้ยันต์',sk:'อ่านคัมภีร์เรียนวิชา'};
 const xMon=id=>id==='$c'||id==='$s'||STN23.some(q=>q[0]===id);
 const PX={w:'x',t:'กระเป๋า',empty:'กระเป๋าว่างเปล่า',cats:XC,
  money:full=>{let t='เงินและหินวิญญาณ เหรียญทอง '+S.coin+' เหรียญ หินวิญญาณ '+Math.floor(S.gold/100)+' ก้อน';STN23.forEach(s=>{const n=S[s[2]]||0;if(n>0)t+=' '+s[1]+' '+n+' ก้อน'});
   const m={t,n:'เงินและหินวิญญาณ',pg:1};if(full)m.L=invItems().filter(x=>x&&xMon(x.id));return m},
  all:()=>{const L=[];if(S.arm&&I[S.arm])L.push({id:'$a',n:I[S.arm].n,t:'สวมอยู่ '+I[S.arm].n,c:3});
   (Array.isArray(S.inv)?S.inv:[]).forEach(s=>{const d=s&&I[s.id];if(!d)return;L.push({id:s.id,n:d.n,t:d.n+' จำนวน '+s.q+(d.u==='eq'?' โจมตี +'+d.atk:''),c:xCat(s.id)})});
   try{slBag().forEach(o=>{if(slOk(o)){const t=slLine(o);L.push({id:'$sl'+o.u,n:t,t:t+(S.step<o.st?' ต้องถึง'+realmName(o.st):''),c:8})}})}catch(e){bErr('อ่านวิญญาณอุปกรณ์',e)}return L},
  acts:x=>{const id=x.id;if(id==='$a')return [{t:'ฟังรายละเอียด',f:()=>invEnt({id:'$a'})}];
   if(id.indexOf('$sl')===0)return [{t:'ฝังในอุปกรณ์ที่สวมอยู่',f:()=>slBagEnt(id)},{t:'ดูค่าและช่วงต่ำสุดสูงสุด',stay:1,f:()=>slBagLR('right',{id})},
    {t:'ล้างค่าใหม่ ใช้หินล้างวิญญาณ 1 ก้อน',f:()=>slBagLR('left',{id})},{t:'สลายวิญญาณ ได้เศษหินคืน',f:()=>slDisAsk(id)}];
   const d=I[id],s=Array.isArray(S.inv)&&S.inv.find(a=>a&&a.id===id);if(!d||!s)return [];const A=[],info=d.u==='m'||d.u==='slst'||d.u==='pf'||/^lk\d$/.test(id);
   if(!info)A.push({t:CONS(d)?verbOf(id)+(s.q>=2?' เลือกจำนวนได้':''):(XV[d.u]||'ใช้'),u:1,f:()=>useAsk(id)});
   A.push({t:'ฟังรายละเอียด',stay:1,f:()=>say(d.n+' จำนวน '+s.q+' '+descOf(id),1)});
   if(window.__XFG)A.push({t:'ส่งให้ผู้เล่นที่ยืนใกล้',f:()=>window.__XFG.bag({id})});A.push({t:'ทิ้ง',f:()=>invDel({id})});return A}};
 const bDir=P=>{BGU.n++;return bHome(P,'go','bagopen')};/* รอบ 231: กด I เจอรายการของทั้งหมดเลย / รอบ 250: ไม่มีหน้าแรกแล้ว Esc ปิดกระเป๋า */
 const bX1=keep=>{const P=PX;if(!keep)return bDir(P);if(BGU.P===P&&BGU.lv>=2&&BGU.g)return pg2(P,BGU.g,typeof keep==='string'?keep:(BGU.cur&&BGU.cur.id),'');
  return bHome(P,'')};
 window.__BAGU={v:225,BGU,PX,BQN,ok:bOk,L1:bL1,grp:bGrp,norm:bNorm,used:bUsed,tab:bTab,
  open:P=>{try{if(!P||typeof P.all!=='function')throw new Error('ข้อมูลกระเป๋าไม่ครบ');return bDir(P)}catch(e){bErr('เปิดกระเป๋า',e);throw e}},
  x:keep=>{try{return bX1(keep)}catch(e){bErr('กระเป๋าโลกผู้ฝึกตน',e);throw e}},
  xCat:c=>{try{BGU.P=PX;return pg2(PX,{k:'c',c},null,'go','bagopen')}catch(e){bErr('เปิดหมวด',e);return invMenu()}}};
 /* ---------- ตัวตรวจ ตัวซ่อม ตัวตรวจตอนเริ่ม ---------- */
 const BUBAD=()=>{const b=S.bg225;return b!==undefined&&(!BUOK(b)||Object.keys(b.u).length>60||Object.keys(b.u).some(k=>!BUKEY.test(k)||!BUV(b.u[k])))};
 CHK.push(()=>{const o=[];try{if(BGU.err)o.push('กระเป๋า: ผิดพลาด '+BGU.err+' ครั้ง '+BGU.last);if(typeof S!=='undefined'&&S&&BUBAD())o.push('กระเป๋า: ข้อมูลของที่ใช้บ่อยในเซฟเสีย');
   if(mode==='menu'&&mn&&mn.bag){if(!Array.isArray(mn.items)||!mn.items.length||mn.items.some(x=>!x||!bStr(x.t)))o.push('กระเป๋า: หน้ากระเป๋าว่างหรือมีบรรทัดเสีย');if(!BGU.P)o.push('กระเป๋า: ไม่รู้ว่าเป็นกระเป๋าของโลกไหน');
    if(mn.bag>=2&&!BGU.g)o.push('กระเป๋า: หน้าหมวดไม่รู้หมวด');if(mn.bag===3&&typeof mn.back!=='function')o.push('กระเป๋า: เมนูของชิ้นนั้นไม่มีทางย้อนกลับรายการของ');
    if(mn.bag===2&&mn.back)o.push('กระเป๋า: รายการของยังมีหน้าย้อนกลับ กด Esc ต้องปิดกระเป๋า (รอบ 250)');if(mn.bag===1)o.push('กระเป๋า: หน้าแรกแบบเมนูหมวดที่เอาออกแล้วกลับมาเปิด (รอบ 250)');
    if(mn.bag===2&&(!Array.isArray(mn.mobX)||mn.mobX.length!==2))o.push('กระเป๋า: รายการของไม่มีปุ่มหมวดถัดไปและก่อนหน้าบนโทรศัพท์ (รอบ 250)');if(!/^กระเป๋า/.test(String(mn.t)))o.push('กระเป๋า: หัวหน้ากระเป๋าไม่ขึ้นต้นด้วย กระเป๋า')}
   if(typeof S!=='undefined'&&S&&Array.isArray(S.inv)&&!bOk(PX))o.push('กระเป๋าโลกผู้ฝึกตน: ข้อมูลของไม่ครบหรือหมวดผิด');}catch(e){o.push('กระเป๋า: ตัวตรวจพัง '+e.message)}return o});/* ข่าว F5 และคู่มือละเอียดรอบ 225 อยู่ใน src/modern/systems/bodySystem.js (วางหลังเกมเริ่ม กฎ b_news225 b_guide225) */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(BGU.err){BGU.err=0;fx.push(['bag225','กระเป๋าเคยผิดพลาด ล้างตัวนับแล้ว '+BGU.last])}
   if(typeof S!=='undefined'&&S&&BUBAD()){if(!BUOK(S.bg225))S.bg225={u:{}};else{const u=S.bg225.u;Object.keys(u).forEach(k=>{if(!BUKEY.test(k)||!BUV(u[k]))delete u[k]});const ks=Object.keys(u);if(ks.length>60)ks.sort((a,b)=>u[a]-u[b]).slice(0,ks.length-60).forEach(k=>{delete u[k]})}fx.push(['bag225b','ซ่อมข้อมูลของที่ใช้บ่อยในเซฟ'])}
   if(mode==='menu'&&mn&&mn.bag&&(!Array.isArray(mn.items)||!mn.items.length||!BGU.P)){mode='play';mn=null;fx.push(['bag225c','ปิดหน้ากระเป๋าที่ว่างหรือไม่รู้โลก'])}
   if(mode==='menu'&&mn&&mn.bag===1){mode='play';mn=null;fx.push(['bag250a','ปิดหน้าแรกแบบเมนูหมวดที่เอาออกแล้ว'])}
   if(mode==='menu'&&mn&&mn.bag===2&&mn.back){delete mn.back;delete mn.backT;fx.push(['bag250b','เอาหน้าย้อนกลับของรายการของออก กด Esc ปิดกระเป๋า'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof invMenu!=='function'||!String(invMenu).includes('__BAGU'))is.push('กระเป๋า: invMenu ไม่ได้ใช้กระเป๋ากลาง');
   if(typeof useAsk!=='function'||!String(useAsk).includes('!mn.bag'))is.push('กระเป๋า: useAsk ยังดูแค่ชื่อหัวกระเป๋า');if(!bOk(PX))is.push('กระเป๋าโลกผู้ฝึกตน: ข้อมูลไม่ครบ');
   const L=bStops(PX);if(!L.length||L[0].k!=='$')is.push('กระเป๋า: จุดของปุ่ม Tab ไม่มีหน้าเงิน');if(String(bTab).indexOf('bStops')<0||/pg1|back:/.test(String(pg2)))is.push('กระเป๋า: ปุ่ม Tab ไม่วนครบทุกจุด หรือหน้าแรกแบบเมนูหมวดยังอยู่ (รอบ 250)');if(typeof invItems!=='function'||invItems().some(x=>x&&x.id==='$cat'))is.push('กระเป๋า: ตัวห่อแบ่งหมวดเดิมยังอยู่');
   if(window.__BAGC!==undefined)is.push('กระเป๋า: ตัวแปรกระเป๋าแบ่งหมวดเดิมยังอยู่')}catch(e){is.push('กระเป๋า: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 /* ---------- กันระดับหลอมลดลงโดยไม่มีเหตุ (บั๊กระดับหลอมลด) ----------
    ระดับหลอมเปลี่ยนได้แค่จากหลอมสำเร็จ ย้ายความเข้ม และขายของชิ้นสุดท้าย ตัวเฝ้านี้จำค่าสูงสุดที่เห็นในรอบเล่นนี้ ถ้าค่าลดลงโดยไม่มีการย้ายหรือขาย คืนค่าให้และจดบันทึกบั๊ก */
 const EG={seen:{},ins:{},pg:{},pet:{},fix:0};window.__ENHG=EG;
 /* รอบที่ 55: เฝ้าเพิ่ม ระดับจารึก ชั้นหลอมกาย ชั้นจิตสัมผัส และระดับสัตว์อสูร (ในแหวนและในคอก) ห้ามลดลงเอง ค่าเหล่านี้ไม่มีทางลดลงตามปกติ ยกเว้นย้ายความเข้ม (จารึกย้ายไปพร้อมกัน) และขายของชิ้นสุดท้าย */
 const ownId=id=>cnt(id)>0||S.wpn===id||S.arm===id||(S.acc&&Object.keys(S.acc).some(k=>S.acc[k]===id))||(S.hm&&Array.isArray(S.hm.box)&&S.hm.box.some(b=>b&&b.id===id));
 const allPets=()=>(Array.isArray(S.pets)?S.pets:[]).concat(Array.isArray(S.pen)?S.pen:[]).filter(p=>p&&typeof p.id==='string');
 const egSnap=()=>{try{const e=S.enh&&typeof S.enh==='object'?S.enh:{};Object.keys(e).forEach(id=>{const v=Math.floor(+e[id]||0);if(I[id]&&v>(EG.seen[id]||0))EG.seen[id]=v});
  const n=S.ins&&typeof S.ins==='object'?S.ins:{};Object.keys(n).forEach(id=>{const v=Math.floor(+n[id]||0);if(I[id]&&v>(EG.ins[id]||0))EG.ins[id]=v});
  const p=pg();['body','mind'].forEach(k=>{if(p[k]>(EG.pg[k]||0))EG.pg[k]=p[k]});allPets().forEach(q=>{if(Number.isInteger(q.rm)&&q.rm>(EG.pet[q.id]||0))EG.pet[q.id]=q.rm})}catch(x){}};egSnap();
 EG.xc=cnt('xfer22');
 const egLog=(w,t)=>{EG.fix++;try{bugLog(w,t+' คืนค่าให้แล้ว')}catch(x){}};
 setInterval(()=>{try{if(window.__DUP||window.__SAVE_LOCK)return;const xc=cnt('xfer22');if(xc<EG.xc||Date.now()-(window.__XFERT||0)<15000){EG.xc=xc;EG.seen={};EG.ins={};egSnap();return}EG.xc=xc;if(!S.enh||typeof S.enh!=='object'||Array.isArray(S.enh))S.enh={};
  Object.keys(EG.seen).forEach(id=>{const v=Math.floor(+S.enh[id]||0),w=EG.seen[id];if(I[id]&&w>v&&w<=ecap(id)){if(!ownId(id)){delete EG.seen[id];return}S.enh[id]=w;egLog('ระดับหลอม','ระดับหลอม '+id+' ลดจาก +'+w+' เป็น +'+v)}});
  Object.keys(EG.ins).forEach(id=>{const IN=ins(),v=Math.floor(+IN[id]||0),w=EG.ins[id];if(!I[id])return;if(!ownId(id)){delete EG.ins[id];delete IN[id];return}if(w>v&&w<=insCap(id)){IN[id]=w;egLog('จารึกอักขระ','ระดับจารึก '+id+' ลดจาก '+w+' เป็น '+v)}});
  const p=pg();['body','mind'].forEach(k=>{const w=EG.pg[k]||0;if(w>p[k]&&w<=15){p[k]=w;egLog('เส้นทางฝึก',k+' ลดจาก '+w)}});
  const P=allPets(),ids={};P.forEach(q=>{ids[q.id]=1;const w=EG.pet[q.id];if(Number.isInteger(w)&&Number.isInteger(q.rm)&&w>q.rm&&w<R.length){q.rm=w;egLog('สัตว์อสูร','ระดับ'+q.n+' ลดจาก '+w)}});Object.keys(EG.pet).forEach(id=>{if(!ids[id])delete EG.pet[id]});
  egSnap()}catch(x){err('เฝ้าค่าห้ามลด',x)}},3000);
 /* ---------- กลับตำแหน่งเดิมหลังรีเฟรช (บั๊กรีเฟรชแล้วกลับหมู่บ้าน) ----------
    ห้องในเรือเหาะ บ้าน และดินแดนลับ สร้างหลังโค้ดเริ่มเกม เดิมตอนโหลดเซฟหาโซนไม่เจอจึงย้ายไปลานเกิด ตอนนี้จำตำแหน่งไว้ (window.__BOOTP) แล้วพากลับเมื่อโซนพร้อม */
 const BT={n:0,ok:0,fail:0};window.__BOOTT=BT;
 const bootTry=()=>{const B=window.__BOOTP;if(!B)return true;BT.n++;const z=zoneAt(B.x,B.y);
  if(z){const mt=mjOf(z.id),ht=hmOf(z.id);let ok=true;if(mt&&(!mjOpen()||!S.mj||S.step<MJ[mt].lo||S.step>MJ[mt].hi))ok=false;if(ht&&ht!==hmT()&&!(ht===6&&S.hgst)&&!(S.hwg&&S.hwg.ht===ht))ok=false;if(window.__PWZ&&window.__PWZ(z.id)&&!(S.pwg||(Array.isArray(S.inv)&&S.inv.some(a=>a&&a.id==='pw_1'&&a.q>0))))ok=false;
   window.__BOOTP=null;if(ok){posAllow(3000);S.x=B.x;S.y=B.y;S.alt=B.alt||0;if(Number.isInteger(B.f))S.f=B.f;try{posNote()}catch(e){}BT.ok++;setTimeout(()=>{try{say('กลับมาที่เดิม '+(zoneAt(S.x,S.y)||{}).n)}catch(e){}},1200)}
   else{if(mt&&S.mj&&S.mj.back){const b=S.mj.back;delete S.mj;if(zoneAt(b.x,b.y)){posAllow(3000);S.x=b.x;S.y=b.y;try{posNote()}catch(e){}}}BT.fail++}try{save()}catch(e){}return true}
  if(Date.now()-B.t>30000){window.__BOOTP=null;BT.fail++;try{save()}catch(e){}return true}return false};
 if(!bootTry()){const iv=setInterval(()=>{try{if(bootTry())clearInterval(iv)}catch(e){clearInterval(iv)}},500)}
 /* ---------- คู่มือละเอียดทีละเรื่อง (U) รอบที่ 55: แต่ละเรื่องกด Enter เข้าไปฟังว่าไปยังไง ทำยังไง ทีละขั้น ---------- */
 const GD=()=>(window.__GDX||[]).concat([
  ['การเดินทางไปที่ต่างๆ',['กด M เปิดรายชื่อสถานที่และผู้คนในแผนที่ที่ยืนอยู่ เลื่อนลูกศรเลือก แล้วกด Enter เพื่อล็อกเป้า','กด Shift N เดินอัตโนมัติไปที่เป้าที่ล็อกไว้ เกมอ้อมสิ่งกีดขวางให้ ถึงแล้วเกมบอก','กด N ฟังว่าเป้าอยู่ทิศไหน กี่ก้าว กด R ฟังพิกัดและทิศที่หัน','เดินถึงขอบแผนที่หรือประตูแล้วกด Enter เพื่อเข้าแผนที่ใหม่หรือเข้าอาคาร','ไปไกลใช้เรือเหาะ หรือยันต์ส่งกลับเมือง และถ้ามีคฤหาสน์ขึ้นไปใช้ค่ายกลเคลื่อนย้ายในบ้าน']],
  ['บ้านและถ้ำพำนัก: ซื้อบ้าน',['ไปที่สำนักงานถ้ำพำนัก มีที่หมู่บ้านลำธารใส (ผู้ดูแลที่ดินซู) และเมืองหลวง (ท่านผู้ดูแลแดนพำนักเหยียน) กด M เลือกชื่อแล้ว Shift N เดินไป','ถึงแล้วกด Enter คุย เลือก ซื้อบ้านและถ้ำพำนัก 5 แบบ เลือกแบบที่ต้องการแล้วจ่ายด้วยหินวิญญาณระดับไหนก็ได้','ราคา กระท่อมไม้ไผ่ 30,000 หินต่ำ เรือนไม้สน 500,000 ถ้ำพำนัก 8 ล้าน คฤหาสน์เซียน 120 ล้าน วังเซียนลอยฟ้า 1,500 ล้าน','ได้โฉนดเข้ากระเป๋า มีได้หลายหลัง เวลาเข้าบ้านจะเข้าหลังที่ดีที่สุดเสมอ']],
  ['บ้านและถ้ำพำนัก: เข้าออกและห้องต่างๆ',['เปิดกระเป๋า (I) กด Tab ไปหมวดของอื่นๆ เลือกโฉนด กด Enter เพื่อกลับเข้าบ้านจากที่ไหนก็ได้ (ยกเว้นตอนสู้ ทัณฑ์สายฟ้า เหาะ หรือในดินแดนลับ)','ในบ้านเป็นโถงมีประตูห้องเรียงกัน กด M เลือกประตูห้อง แล้วเดินไป กด Enter เดินเข้าห้อง ในห้องเดินขึ้นไป 1 ก้าวกด Enter ใช้ ประตูออกจากห้องอยู่ข้างหลัง ประตูออกจากบ้านอยู่กลางด้านใต้ของโถง ออกแล้วกลับไปที่เดิมก่อนเข้าบ้าน','ห้องนอน เลือดและลมปราณเต็ม กระท่อมพักได้ทุก 5 นาที วังเซียนทุก 1 นาที','ห้องเงียบและค่ายกลรวมปราณ กด Z นั่งสมาธิข้างห้องได้แต้มเพิ่มตามระดับบ้าน','หีบเก็บของ ฝากถอนของได้ กระท่อมจุ 20 ชนิด วังเซียน 150 ชนิด','แปลงสมุนไพร บ้านระดับ 1 ถึง 5 มี 1 ถึง 5 แปลง เก็บได้แปลงละครั้งทุกครึ่งชั่วโมง บ้านยิ่งสูงสมุนไพรยิ่งหายาก','ชีพจรวิญญาณ มีเท่าระดับบ้าน เก็บหินวิญญาณได้สายละวันละครั้ง','เตาปรุงโอสถ บ้านยิ่งสูงยิ่งปรุงโอสถขั้นสูงได้และได้มากเม็ดขึ้น','คอกพักอสูร (เรือนไม้สนขึ้นไป) ฝากอสูรจากแหวนไว้ แหวนว่างให้จับตัวใหม่ อสูรในคอกโตเองตอนเจ้าอยู่บ้าน ร้องให้ได้ยินในบ้าน ออกจากบ้านแล้วกด Shift B เรียกจากคอกได้ทุกที่ เก็บแล้วกลับเข้าคอกเอง','ห้องหลอมศาสตรา (คฤหาสน์ขึ้นไป) หลอมยกระดับ จารึกอักขระ และสร้างอาวุธเกราะได้ถึงขั้นตามระดับบ้าน','ค่ายกลเคลื่อนย้าย (คฤหาสน์ขึ้นไป) ส่งไปหมู่บ้าน เมืองหลวง หรือหน้าประตูดินแดนลับ','แท่นค่ายกลพิทักษ์ (วังเซียน) ป้องกันเพิ่มมาก 30 นาที ทุกชั่วโมง']],
  ['ดินแดนลับ: เวลาเปิดและวิธีเข้า',['ดินแดนลับเปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง ตอนเปิดมีเสียงฆ้องและฟ้าร้องดังสนั่น และประกาศเตือนล่วงหน้า 10 นาทีกับ 1 นาที','ดูเวลาเปิดได้ที่ผู้เฝ้าประตูดินแดนลับ หรือป้ายหยกประจำตัวผู้ฝึกตนในกระเป๋า (หรือกด G)','ผู้เฝ้าประตูอยู่ในหมู่บ้าน (ศิษย์เฝ้าประตูหลิน) และเมืองหลวง (เฒ่าจาง) กด M เลือกชื่อแล้ว Shift N เดินไป กด Enter คุย','ซื้อป้ายผ่านดินแดนลับที่ผู้เฝ้าประตู หรือได้จากบอส ใช้ 1 แผ่นต่อดินแดนต่อรอบ','เลือกดินแดนตามขั้นใหญ่ของเจ้า หลอมรวมลมปราณ ป่าต้องห้ามโลหิตแดง สร้างรากฐาน สุสานเซียนโบราณ แก่นทองคำ หมู่เกาะทะเลดาราวุ่นวาย วิญญาณแรกเริ่ม แดนเทพโบราณที่ล่มสลาย เทพแปลงกาย เศษเสี้ยวโลกวิญญาณ']],
  ['ดินแดนลับ: ลานแก่นดินแดนและห้องปิด',['ลานแก่นดินแดนอยู่ใจกลางดินแดน กด M เลือก ลานแก่นดินแดน แล้วเดินไป ยืนอยู่ในรัศมี 14 ก้าว ทุก 30 วินาทีได้แต้มฝึกฝนและวัตถุดิบ ยึดนานขึ้นได้มากขึ้นถึง 5 เท่า','ผู้เล่นอื่นจะมาแย่งชิง ต้องสู้ป้องกันลานไว้ ออกจากลานหรือตายแล้วนับใหม่','ห้องปิดอยู่ตามย่าน กด M เลือก ประตูห้อง แล้วเดินไป กด Enter เดินเข้าห้อง','ในห้องมีอสูรเฝ้า ปราบให้หมดทั้งห้องก่อน แล้วเก็บจุดสมบัติ 2 จุด ประตูออกอยู่ข้างหลัง','ดินแดนยิ่งสูงยิ่งมีห้องมาก ป่าโลหิตแดง 3 ห้อง ถึงโลกวิญญาณ 7 ห้อง ห้องผู้ฝึกตนระดับสูงและห้องบรรทมเซียนให้ของดีที่สุด','ผู้เล่นอื่นตามเข้ามาสู้ในห้องได้']],
  ['ดินแดนลับ: ข้างในมีอะไร',['ข้างในสู้กับผู้เล่นอื่นได้เสมอ ปิดโหมดสู้ไม่ได้ ใครดีใครได้ และมีอสูรเฝ้าดินแดน','ตายแล้วฟื้นที่หมู่บ้าน กลับเข้าดินแดนเดิมได้ฟรีไม่เสียป้ายจนกว่าจะปิด','แต่ละดินแดนมี 5 ย่าน เข้าย่านครั้งแรกของรอบได้แต้มสำรวจ กด M เลือกชื่อย่าน','จุดสมบัติ 15 จุด ย่านละ 3 จุด ต้องปราบอสูรรอบจุดก่อน เก็บได้จุดละครั้งต่อรอบ','แก่นดินแดนอยู่ใจกลาง ต้องปราบอสูรในรัศมี 10 ก้าว ได้สมบัติประจำดินแดน 2 ชิ้นและหีบสมบัติลับ','ของแต่ละดินแดนต่างกัน ป่าโลหิตแดงเน้นแก่นโลหิตอสูรและสมุนไพร สุสานเซียนเน้นหมึกอักขระและศิลาหลอม ทะเลดาราเน้นผลึกจิตและหีบสมบัติ แดนเทพโบราณเน้นแก่นหลอมสวรรค์ โลกวิญญาณเน้นผลึกจิต หมึก และยันต์โชค','หมดเวลาจะถูกผลักออกมาที่เดิมก่อนเข้า หรือเดินไปประตูมิติทางออกทางใต้แล้วกด Enter']],
  ['หลอมยกระดับอุปกรณ์',['ไปที่ช่างหลอมศาสตรา หมู่บ้าน (ลุงเถี่ย) หรือเมืองหลวง (ปรมาจารย์โอวหยาง) หรือห้องหลอมศาสตราในคฤหาสน์ขึ้นไป','กด Enter เลือก หลอมยกระดับอุปกรณ์ที่สวมอยู่ เลือกชิ้น เกมบอกวัตถุดิบ ค่าหลอม และโอกาสสำเร็จ','แต่ละช่องใช้วัตถุดิบต่างกัน อาวุธใช้ศิลาหลอมศาสตรา เกราะใช้เกล็ดเหล็กหลอมเกราะ เป็นต้น ซื้อที่ช่างหลอม จำนวนเท่าไรก็ได้','ล้มเหลววัตถุดิบหาย แต่ระดับไม่ลด แปะยันต์ฟ้าประทานโชคเพิ่มโอกาส 15%','กด C ดูค่าพลังจริงของแต่ละชิ้น']],
  ['ย้ายความเข้มไปอุปกรณ์ชิ้นใหม่',['ซื้อหินเคลื่อนย้ายความเข้มที่ช่างหลอมศาสตรา จำนวนเท่าไรก็ได้','เลือก ย้ายความเข้ม เลือกชิ้นเก่า แล้วเลือกชิ้นใหม่ช่องเดียวกัน','ระดับหลอมและระดับจารึกอักขระย้ายไปชิ้นใหม่ทั้งหมด ชิ้นเก่ากลับเป็น +0 ถ้าชิ้นใหม่รับได้ต่ำกว่า ส่วนเกินหายไป']],
  ['จารึกอักขระ หลอมกาย จิตสัมผัส และชุดสมบูรณ์',['จารึกอักขระ ที่ห้องหลอมศาสตราในบ้าน ใช้หมึกอักขระวิญญาณ เพิ่มค่าพลังชิ้นนั้นทุกชั้น ล้มเหลวชั้นไม่ลด','หลอมกาย ที่ห้องหลอมกาย (ถ้ำพำนักขึ้นไป) ใช้แก่นโลหิตอสูร เพิ่มเลือด ป้องกันเป็นเปอร์เซ็นต์และป้องกันบวกตรง','จิตสัมผัสวิญญาณ ที่หอฝึกจิต (คฤหาสน์ขึ้นไป) ใช้ผลึกจิตวิญญาณ เพิ่มพลังโจมตีและลมปราณ','ขั้นใหญ่ละ 3 ชั้น สูงสุด 15 ชั้น ทะลวงขั้นใหญ่แล้วฝึกต่อได้','ชุดสมบูรณ์ สวมครบ 8 ช่องและหลอมทุกชิ้นถึง +5 +10 +15 +20 +25 ได้โบนัสโจมตีและป้องกัน','วัตถุดิบได้จากอสูร บอส ดินแดนลับ หรือซื้อที่สำนักงานถ้ำพำนัก จำนวนเท่าไรก็ได้','ดูระดับทั้งหมดได้ที่ป้ายหยกประจำตัวผู้ฝึกตน']],
  ['ชุดสมบูรณ์ คืออะไร ระดับนับอย่างไร',['ชุดสมบูรณ์ คือโบนัสที่ได้เมื่อสวมอุปกรณ์ครบ 8 ช่อง ได้แก่ อาวุธ เกราะ หมวก รองเท้า เข็มขัด กำไล แหวน และสร้อยคอ ขาดช่องไหนช่องหนึ่งไม่ได้โบนัสเลย','ระดับชุดสมบูรณ์มี 5 ระดับเท่านั้น ไม่ได้นับจากขั้นของของ เช่น ใส่ของขั้นหลอมความว่างเปล่าครบ ไม่ได้แปลว่าเป็นชุดระดับ 6 แต่นับจากระดับหลอม (เครื่องหมายบวก) ของชิ้นที่หลอมต่ำที่สุดใน 8 ชิ้น','ทุกชิ้นหลอมถึง +5 ได้ระดับ 1 โจมตีและป้องกันเพิ่ม 3% ถึง +10 ระดับ 2 เพิ่ม 6% ถึง +15 ระดับ 3 เพิ่ม 10% ถึง +20 ระดับ 4 เพิ่ม 15% ถึง +25 ระดับ 5 เพิ่ม 20% สูงสุด และได้ป้องกันบวกตรงเพิ่มตามระดับชุดและขั้นใหญ่ของเจ้า','ตัวอย่าง ใส่ของขั้นหลอมความว่างเปล่าครบ 8 ชิ้น 7 ชิ้นหลอมถึง +25 แต่แหวนหลอมแค่ +15 ชุดเป็นระดับ 3 เพราะนับชิ้นที่ต่ำที่สุด หลอมแหวนให้ถึง +25 ชุดจึงเป็นระดับ 5','ทำไมไม่มีระดับ 6 เพราะหลอมได้สูงสุด +25 ของขั้นหลอมความว่างเปล่าให้ค่าพลังพื้นฐานสูงกว่า แต่เพดานหลอมเท่ากับของเทพแปลงกาย คือ +25','เพดานหลอมตามขั้นของของ หลอมรวมลมปราณ +5 สร้างรากฐาน +10 แก่นทองคำ +15 วิญญาณแรกเริ่ม +20 เทพแปลงกายขึ้นไป +25 ถ้ามีชิ้นใดเป็นของขั้นต่ำ ชุดติดอยู่ที่เพดานของชิ้นนั้น เช่น ใส่แหวนแก่นทองคำ ชุดได้สูงสุดระดับ 3 ต้องเปลี่ยนแหวนเป็นขั้นที่สูงกว่า','ระดับหลอม (+) กับชั้นจารึกอักขระเป็นคนละอย่างกัน ชั้นจารึกไม่นับในชุดสมบูรณ์','ดูได้ที่ป้ายหยกประจำตัวผู้ฝึกตน (สมุดภารกิจ) หัวข้อเส้นทางฝึกเพิ่มพลัง เกมบอกระดับชุดตอนนี้ ชิ้นที่หลอมต่ำที่สุด และต้องหลอมถึงเท่าไรจึงขึ้นระดับถัดไป']],
  ['สัตว์อสูรเลี้ยง',['ซื้อแหวนเก็บอสูรที่ร้านแหวนเก็บอสูรในหมู่บ้านหรือเมืองหลวง','ตีอสูรที่ระดับต่ำกว่าเจ้าให้เลือดเหลือไม่เกิน 20% แล้วกด Shift C จับ','แหวนเก็บได้ 3 ตัว แหวนเต็มแล้วฝากตัวเก่าไว้ในคอกพักอสูรในบ้านเพื่อจับตัวใหม่','กด Shift B เมนูสัตว์อสูร เรียกออกมา อัปความแข็งแกร่ง ตั้งชื่อ','ทุกตัวในแหวนได้แต้มเมื่อเจ้าล้มอสูร และโตได้ถึงขั้นเท่าเจ้า ตัวใหญ่กด Shift E ขี่ Escape ลง']],
  ['ภารกิจและสมุดภารกิจ',['กระดานภารกิจค่าหัวในหมู่บ้าน (ผู้ดูแลเฉิน) และเมืองหลวง มีงานใหม่ทุกวัน รับได้พร้อมกัน 6 งาน','กด G หรือใช้ป้ายหยกประจำตัวผู้ฝึกตนในกระเป๋า ดูภารกิจที่ยังไม่เสร็จ เสร็จแล้วรอส่ง และส่งแล้ว','ทำเสร็จแล้วกลับไปส่งที่กระดานเพื่อรับรางวัล']],
  ['การซื้อของ',['คุยกับร้านค้าด้วย Enter เลือกของ ใส่จำนวนเท่าไรก็ได้ เมนูจ่ายเงินบอกว่าต้องใช้หินแต่ละระดับกี่ก้อน','จ่ายด้วยหินระดับสูงกว่าได้ ระบบทอนให้','ของที่ต้องถึงขั้นก่อนจะบอกในชื่อ','ขายของคืนได้ครึ่งราคาที่ช่างหลอมศาสตรา']],
  ['กระเป๋า',['กด I เปิดกระเป๋า ทุกโลกใช้กระเป๋าแบบเดียวกัน ทั้งโลกผู้ฝึกตน โลกปัจจุบัน และดาวเหรินเจียน ใช้แค่ลูกศรขึ้นลง Enter และ Esc','หน้าแรกของกระเป๋า มี เงิน ของที่ใช้บ่อย ของทั้งหมด หมวดที่มีของพร้อมจำนวน และค้นหาของในกระเป๋า (เมื่อมีของตั้งแต่ 5 อย่าง) กด Enter ที่หมวดเพื่อฟังของในหมวด','กด Enter ที่ของ เปิดเมนูของชิ้นนั้น เช่น ใช้ กิน ดื่ม สวม ฟังรายละเอียด ส่งให้ผู้เล่นที่ยืนใกล้ ทิ้ง ของที่ทำได้อย่างเดียว กด Enter แล้วทำเลย ทำเสร็จกลับมาที่ของชิ้นเดิม','กด Esc ย้อนกลับทีละหน้า หน้าแรกกด Esc หรือ I ปิดกระเป๋า บนโทรศัพท์มีปุ่มกลับ','ปุ่มลัดที่ใช้ได้ด้วย: Tab และ Shift Tab ไปหมวดถัดไปหรือก่อนหน้า กดตัวอักษรตัวแรกของชื่อเพื่อกระโดดไปหา โลกผู้ฝึกตน Delete ทิ้ง Space ส่งให้ผู้เล่นที่ยืนใกล้']]]);
 {const og=A.guide;A.guide=function(){const om=menu,mine={t:'คู่มือละเอียดทีละเรื่อง ไปยังไง ทำยังไง (ใหม่) กด Enter',g55:1};
   const open55=()=>{const L=GD();menu('คู่มือละเอียด เลือกเรื่อง',L.map(a=>({t:a[0],L:a[1]})),{ent:y=>menu(y.t,y.L.map((t,i)=>({t:(i+1)+'. '+t})),{ent:z=>say(z.t)})})};
   menu=function(t,items,o){menu=om;try{if(t==='คู่มือเกม'&&Array.isArray(items)){const oe=o&&o.ent;items=[mine].concat(items);o=Object.assign({},o||{},{ent:function(x){if(x&&x.g55)return open55();return oe?oe.apply(this,arguments):undefined}})}}catch(e){err('คู่มือ',e)}return om.call(this,t,items,o)};
   try{return og.apply(this,arguments)}finally{menu=om}}}
 /* ---------- ตัวตรวจ ---------- */
 CHK.push(()=>{const o=[];try{
  for(let t=6;t<=6;t++){if(!Z.some(z=>z.id===hmZ(t)))o.push('บ้าน: ไม่พบห้องภายใน '+t);if(!I['hm_'+t])o.push('บ้าน: โฉนด '+t+' หาย');HT[t].rooms.forEach(r=>{if(!W.some(w=>w.hm&&w.hmr===r&&hmOf(w.z)===t))o.push('บ้าน: ห้อง '+r+' ของบ้าน '+t+' หาย');if(!W.some(w=>w.hmdoor&&w.hmr0===r&&w.z===hmZ(t)))o.push('บ้าน: ประตูห้อง '+r+' ของบ้าน '+t+' หาย')})}/* รอบ 131 คฤหาสน์เซียน */
  for(let t=1;t<=5;t++){if(!Z.some(z=>z.id===hmZ(t)))o.push('บ้าน: ไม่พบห้องภายใน '+t);if(!I['hm_'+t])o.push('บ้าน: โฉนด '+t+' หาย');HT[t].rooms.forEach(r=>{if(!W.some(w=>w.hm&&w.hmr===r&&hmOf(w.z)===t))o.push('บ้าน: ห้อง '+r+' ของบ้าน '+t+' หาย');if(!W.some(w=>w.hmdoor&&w.hmr0===r&&w.z===hmZ(t)))o.push('บ้าน: ประตูห้อง '+r+' ของบ้าน '+t+' หาย')});
   if(!Z.some(z=>z.id===mjZ(t)))o.push('ดินแดนลับ '+t+': ไม่พบพื้นที่');if(!MJK[t])o.push('ดินแดนลับ '+t+': ไม่มีอสูรเฝ้า');if(W.filter(w=>w.z===mjZ(t)&&w.mjt!=null).length!==16)o.push('ดินแดนลับ '+t+': จุดสมบัติไม่ครบ 16');if(W.filter(w=>w.z===mjZ(t)&&w.mjdoor).length!==MJR(t).length)o.push('ดินแดนลับ '+t+': ประตูห้องไม่ครบ');MJR(t).forEach((r,i)=>{if(!Z.some(q=>q.id==='bd_mr'+t+'_'+i))o.push('ดินแดนลับ '+t+': ห้อง '+i+' หาย')});if(W.filter(w=>w.z===mjZ(t)&&w.mja!=null).length!==5)o.push('ดินแดนลับ '+t+': ย่านไม่ครบ 5');if(!I[MJ[t].u[0]])o.push('ดินแดนลับ '+t+': ไม่มีสมบัติประจำดินแดน');if(!RECIPES['hm54_'+t])o.push('บ้าน '+t+': ไม่มีสูตรห้องหลอมศาสตรา');if(HT[t].rooms.filter(r=>/^garden/.test(r)).length!==t||HT[t].rooms.filter(r=>/^vein/.test(r)).length!==t)o.push('บ้าน '+t+': จำนวนแปลงสมุนไพรหรือชีพจรไม่ตรงระดับ')}
  const nz=Z.filter(z=>hmOf(z.id)||mjOf(z.id));nz.forEach(a=>Z.forEach(b=>{if(a===b)return;if(a.r[0]<=b.r[2]&&b.r[0]<=a.r[2]&&a.r[1]<=b.r[3]&&b.r[1]<=a.r[3])o.push('โซนใหม่ '+a.id+' ทับ '+b.id)}));
  Object.keys(SND).forEach(c=>{if(!Array.isArray(REG)||!REG.includes(c)||!PLA||!PLA[c])o.push('เสียงรอบ 54: รหัส '+c+' ไม่มีเสียงฝั่งคนรอบตัว')});
  const p=pg();if(!(p.body>=0&&p.body<=15&&p.mind>=0&&p.mind<=15))o.push('เส้นทางฝึก: ค่าผิด');if(S.hm&&S.hm.box&&!Array.isArray(S.hm.box))o.push('หีบเก็บของ: ข้อมูลเสีย');
  if(S.hm&&Array.isArray(S.hm.box)&&S.hm.box.some(b=>!b||!I[b.id]||!(b.q>0)))o.push('หีบเก็บของ: มีของผิดปกติ');if(S.pen&&(!Array.isArray(S.pen)||S.pen.some(p=>!p||typeof p.id!=='string'||!(PETAPI9&&PETAPI9.ok(p.k)))))o.push('คอกอสูร: ข้อมูลผิด');if(Array.isArray(S.pen)&&Array.isArray(S.pets)&&S.pen.some(p=>p&&S.pets.some(q=>q&&q.id===p.id)))o.push('คอกอสูร: อสูรตัวเดียวอยู่ทั้งในคอกและในแหวน');
  if(!Number.isFinite(atk())||!Number.isFinite(mhp())||!Number.isFinite(defn())||!Number.isFinite(mqi()))o.push('ค่าพลังรวมรอบ 54 ผิดปกติ');
  if(ER.n>20)o.push('รอบ 54: ผิดพลาด '+ER.n+' ครั้ง ล่าสุด '+ER.last);if(window.__BOOTP&&Date.now()-window.__BOOTP.t>40000)o.push('กลับตำแหน่งเดิม: ค้าง');
  if(!['home54','mj54'].every(k=>W.some(w=>w.npc===k)))o.push('รอบ 54: ไม่พบผู้ดูแลบ้านหรือผู้เฝ้าประตู')}catch(e){o.push('ตัวตรวจรอบ 54: '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(S.hm&&Array.isArray(S.hm.box)){const n=S.hm.box.length;S.hm.box=S.hm.box.filter(b=>b&&I[b.id]&&Number.isFinite(b.q)&&b.q>0);S.hm.box.forEach(b=>{b.q=Math.floor(b.q)});if(S.hm.box.length!==n)fx.push(['hm54','หีบเก็บของมีของผิดปกติ ล้างแล้ว'])}
  if(S.ins&&typeof S.ins==='object')Object.keys(S.ins).forEach(id=>{const v=S.ins[id];if(!I[id]||!Number.isInteger(v)||v<0||v>insCap(id)){if(I[id]&&Number.isFinite(v))S.ins[id]=Math.max(0,Math.min(insCap(id),Math.floor(v)));else delete S.ins[id];fx.push(['ins54','ระดับจารึก '+id+' ผิดปกติ ปรับแล้ว'])}});
  if(S.pen!=null){if(!Array.isArray(S.pen)){S.pen=[];fx.push(['pen55','คอกอสูรข้อมูลเสีย ล้างแล้ว'])}else{const P=PETAPI9,n=S.pen.length,seen={};S.pen=S.pen.filter(p=>p&&typeof p.id==='string'&&!seen[p.id]&&(seen[p.id]=1)&&(!P||P.ok(p.k))&&!(Array.isArray(S.pets)&&S.pets.some(q=>q&&q.id===p.id)));S.pen.forEach(p=>{p.rm=Number.isInteger(p.rm)?Math.max(0,Math.min(R.length-1,p.rm)):0;p.xp=Number.isFinite(p.xp)&&p.xp>=0?Math.floor(p.xp):0;p.st=Number.isInteger(p.st)?p.st:0;p.dt=Number.isFinite(p.dt)?p.dt:0});if(S.pen.length!==n)fx.push(['pen55','คอกอสูรมีข้อมูลผิด ปรับแล้ว'])}}
  if(S.pg)pg()}catch(e){}});
 try{TIPS.unshift('ซื้อบ้านหรือถ้ำพำนักได้ที่สำนักงานถ้ำพำนัก มีห้องนอน ห้องนั่งสมาธิ หีบเก็บของ ยิ่งบ้านใหญ่ยิ่งมีห้องดี ใช้โฉนดในกระเป๋ากลับบ้านได้','ดินแดนลับเปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง มีเสียงประกาศดังสนั่น ไปหาผู้เฝ้าประตูดินแดนลับ ข้างในสู้กับผู้เล่นได้ มี 5 ย่าน จุดสมบัติ 15 จุด และแก่นดินแดน')}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_SYS],h:'บ้านและถ้ำพำนัก 5 แบบ ดินแดนลับ 5 แห่ง และเส้นทางฝึกเพิ่มพลังใหม่',t:'มีบ้านของตัวเอง เข้าดินแดนลับเก็บสมบัติ และฝึกหลอมกาย จิตสัมผัส จารึกอักขระ ให้แกร่งขึ้นแม้ขั้นเต็มแล้ว',x:[
  'บ้าน 5 แบบ: กระท่อมไม้ไผ่ริมลำธาร เรือนไม้สนบนเนินเขา ถ้ำพำนักใต้ภูเขาวิญญาณ คฤหาสน์เซียนกลางหุบเมฆ และวังเซียนลอยฟ้า ซื้อที่สำนักงานถ้ำพำนักในหมู่บ้านหรือเมืองหลวง',
  'ใช้โฉนดในกระเป๋าเพื่อกลับเข้าบ้านจากที่ไหนก็ได้ ข้างในมีห้องตามแบบบ้าน กด M เลือกห้องแล้วเดินไป ถึงแล้วกด Enter ออกทางประตูทางออกกลับไปที่เดิม',
  'ห้องในบ้าน: ห้องนอน ห้องเงียบนั่งสมาธิ หีบเก็บของ แปลงสมุนไพรวิญญาณ คอกพักอสูรเลี้ยง ค่ายกลรวมปราณ เตาปรุงโอสถ ตาน้ำวิญญาณ ห้องหลอมกาย ห้องหลอมศาสตรา หอฝึกจิต หอคัมภีร์ ชีพจรวิญญาณ และแท่นค่ายกลพิทักษ์',
  'คอกพักอสูร: อสูรในแหวนได้แต้มฝึกฝนเองระหว่างที่เจ้าอยู่ในบ้าน',
  'ดินแดนลับ 5 แห่ง: ป่าต้องห้ามโลหิตแดง สุสานเซียนโบราณ หมู่เกาะทะเลดาราวุ่นวาย แดนเทพโบราณที่ล่มสลาย และเศษเสี้ยวโลกวิญญาณ เปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง เข้าได้ตามขั้นใหญ่ ใช้ป้ายผ่านดินแดนลับ 1 แผ่นต่อรอบ',
  'เส้นทางฝึกเพิ่มพลัง: หลอมกาย 15 ชั้น เพิ่มเลือดและป้องกัน จิตสัมผัสวิญญาณ 15 ชั้น เพิ่มพลังโจมตีและลมปราณ จารึกอักขระลงบนอุปกรณ์ทุกชิ้น และชุดสมบูรณ์ สวมครบ 8 ช่องหลอมทุกชิ้นถึงเกณฑ์ ได้โบนัสชุด',
  'วัตถุดิบใหม่ แก่นโลหิตอสูร ผลึกจิตวิญญาณ หมึกอักขระวิญญาณ ได้จากอสูร บอส จุดสมบัติในดินแดนลับ หรือซื้อที่สำนักงานถ้ำพำนัก',
  'กระเป๋าแบ่งหมวดแล้ว เปิดกระเป๋ากด Tab เปลี่ยนหมวด Shift Tab ย้อนหมวด มีหมวดเงิน อาวุธ ชุดเกราะและเครื่องประดับ โอสถ วัตถุดิบ คัมภีร์ และของอื่นๆ',
  'ใช้ป้ายหยกประจำตัวผู้ฝึกตนในกระเป๋า หรือกด G ดูสมุดภารกิจ แยกภารกิจที่ยังไม่เสร็จ เสร็จแล้วรอส่ง และส่งแล้ว',
  'แก้บั๊ก สัตว์อสูรตัวที่สองและสามในแหวนไม่เลื่อนระดับ ตอนนี้ทุกตัวในแหวนได้แต้มและเลื่อนระดับตามเจ้าของ',
  'แก้บั๊ก ระดับหลอมอุปกรณ์ลดลงเอง และแก้รีเฟรชหน้าแล้วกลับไปหมู่บ้าน ตอนนี้อยู่ที่ไหนก็กลับมาที่นั่น อยู่ในเรือเหาะก็อยู่ในเรือ',
  'ไม่แจ้งชื่อผู้เล่นที่เดินเข้าใกล้หรือออกห่างอีกแล้ว กด P เช็กผู้เล่นรอบตัวเอง',
  'หมัดพายุสิบทิศ คนรอบตัวได้ยินเสียงฟาดครบทั้ง 10 ระลอก ทุกเสียงของสิ่งใหม่คนรอบตัวได้ยินเสียงเดียวกับเจ้า']})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_SYS],h:'บ้านแต่ละระดับต่างกันชัด ดินแดนลับสู้ผู้เล่นได้ เปิดทุก 5 ชั่วโมง คู่มือละเอียด และซื้อของได้ไม่จำกัดจำนวน',t:'บ้านยิ่งสูงยิ่งมีห้องและของดี ดินแดนลับมี 5 ย่าน 15 จุดสมบัติ และแก่นดินแดน คู่มือ U มีเรื่องละเอียดทีละเรื่อง',x:[
  'บ้านระดับ 1 ถึง 5 มีแปลงสมุนไพรและชีพจรวิญญาณ 1 ถึง 5 แปลง เก็บสมุนไพรได้แปลงละครึ่งชั่วโมง ชีพจรสายละวันละครั้ง บ้านยิ่งสูงสมุนไพรยิ่งหายาก',
  'เตาปรุงโอสถในบ้านสูงปรุงโอสถขั้นสูงได้และได้มากเม็ดขึ้น ห้องหลอมศาสตราในคฤหาสน์และวังเซียนสร้างอาวุธเกราะขั้นสูงได้ มีค่ายกลเคลื่อนย้าย',
  'พื้นบ้านแต่ละแบบเสียงเท้าต่างกัน ไม้ไผ่สาน ไม้สน หินภูเขา หินอ่อน และหยกเซียน',
  'คอกพักอสูร ฝากอสูรจากแหวนไว้ได้ แหวนว่างให้จับตัวใหม่ อสูรในคอกโตเองตอนเจ้าอยู่บ้าน',
  'ดินแดนลับเปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง ประกาศเสียงฆ้องและฟ้าร้องดังสนั่นทั้งเกม เตือนก่อนเปิด 10 นาทีและ 1 นาที ข้างในสู้กับผู้เล่นได้เสมอ ปิดไม่ได้ ตายแล้วกลับเข้าได้ฟรีจนกว่าจะปิด',
  'แต่ละดินแดนมี 5 ย่านให้สำรวจ จุดสมบัติ 15 จุด แก่นดินแดนกลางดินแดน และสมบัติประจำดินแดนของตัวเอง ของในแต่ละแห่งต่างกัน',
  'ซื้อวัตถุดิบหลอม หินเคลื่อนย้ายความเข้ม ป้ายผ่าน และของในร้านได้จำนวนเท่าไรก็ได้',
  'ย้ายความเข้มย้ายระดับหลอมและระดับจารึกอักขระไปชิ้นใหม่ทั้งหมด',
  'อัปแล้วแรงขึ้นจริง จารึกของเกรดต่ำเพิ่มมากขึ้น หลอมกาย ชุดสมบูรณ์ ตาน้ำวิญญาณ และค่ายกลพิทักษ์เพิ่มป้องกันแบบบวกตรง โดนตีเบาลงจริง',
  'กันบั๊ก ระดับจารึก หลอมกาย จิตสัมผัส และระดับสัตว์อสูร ห้ามลดลงเอง',
  'คู่มือ U มีหัวข้อใหม่ คู่มือละเอียดทีละเรื่อง บอกว่าไปยังไง ทำยังไง ทีละขั้น']})}catch(e){}
})()}catch(e){console.error('R54',e);try{bugLog('รอบที่ 54','ตั้งระบบใหม่ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001900]

//#region [game 001910] รอบที่ 56 (12 พ.ย. 2569): ห้องในเรือเหาะเป็นห้องปิดจริง (กฎหมวด 20) / เรียกอสูรจากคอ…

try{(()=>{/* ===== รอบที่ 56 (12 พ.ย. 2569): ห้องในเรือเหาะเป็นห้องปิดจริง (กฎหมวด 20) / เรียกอสูรจากคอกในบ้านได้ทุกที่ อสูรในคอกส่งเสียงอยู่ในบ้าน =====
   ห้องในเรือ: เดิมห้องเป็นจุดบนดาดฟ้าเหมือนลานโล่ง ตอนนี้จุดเดิมเป็นประตูห้อง กด Enter แล้วเดินเข้าไปในห้องปิด (โซน bd_shr) ข้างในมีของประจำห้องเหมือนเดิม และประตูออกกลับทางเดินเรือ
   โซน bd_shr ขึ้นต้นด้วย bd_sh จึงใช้ตัวกรองที่ส่วนตัวของเรือ เสียงพื้นเรือ การขับเรือ (D) และสิทธิ์แขกเดิมได้หมด */
 const AU=window.__AUDIO||{},REG=AU.ACTREG,PLA=AU.PLA;
 const ER={n:0,last:''};window.__R56=ER;const err=(w,e)=>{ER.n++;ER.last=w+': '+((e&&e.message)||e);try{bugLog('รอบที่ 56',ER.last)}catch(x){}};
 const SND={shrin:[['door',.65,0],['thud_s',.35,.2]],shrout:[['door',.6,0]]};
 try{if(Array.isArray(REG)&&PLA)Object.keys(SND).forEach(c=>{if(!REG.includes(c))REG.push(c);PLA[c]=SND[c]})}catch(e){err('ลงทะเบียนเสียง',e)}
 const fx=c=>{try{(SND[c]||[]).forEach(a=>{try{snd18(a[0],a[1],a[2])}catch(x){}});mp18(c)}catch(e){}};
 const tele=(x,y,f)=>{posAllow(3000);if(CAST&&CAST.on)try{castCancel()}catch(e){}S.x=x;S.y=y;S.alt=0;S.f=f==null?4:f;S.med=false;walk=false;target=null;auto=false;try{posNote()}catch(e){}};
 const SH=window.__SHIP,RM=window.__SHRM||{};
 const doors=W.filter(w=>w&&w.shr&&w.sh&&!w.shdoor&&/^bd_sh/.test(w.z)&&SH&&SH.deckOf&&SH.deckOf(w.z));
 doors.forEach((w,i)=>{const nm=(RM[w.shr]&&RM[w.shr].n)||'ห้อง',dk=SH.deckOf(w.z),rz='bd_shr'+i,RX=14000+(i%10)*14,RY=12000+Math.floor(i/10)*12,dz=Z.find(q=>q.id===w.z);
  if(!Z.some(q=>q.id===rz))Z.push({id:rz,n:nm+' ใน'+(dz?dz.n:'เรือเหาะ'),r:[RX,RY,RX+9,RY+7],b:.3,safe:1,min:0,inn:1,sht:dk.t});
  W.push({z:rz,n:nm+' (กด Enter ใช้)',x:RX+4,y:RY+2,shr:w.shr,rmd:w.rmd,sh:1});
  W.push({z:rz,n:'ประตูออกจาก'+nm+' กลับทางเดินเรือ (กด Enter)',x:RX+4,y:RY+7,shrback:[w.x,w.y+1],sh:1});
  w.shdoor=rz;w.n='ประตู'+nm+' (กด Enter เดินเข้าห้อง)'});
 const SHN={n:doors.length,in:0,out:0,kick:0};window.__SHR56=SHN;
 const shEnter=()=>{const z=zoneAt(S.x,S.y);if(!z||!/^bd_sh/.test(z.id))return false;
  const w=W.filter(q=>q.z===z.id&&(q.shdoor||q.shrback)&&dist(S,q)<=2).sort((a,b)=>dist(S,a)-dist(S,b))[0];if(!w)return false;
  if(w.shdoor){const f=W.find(q=>q.z===w.shdoor&&q.shr);if(!f)return false;if(!drP(w.shdoor))fx('shrin');tele(f.x,f.y+3,0);SHN.in++;const rz=Z.find(q=>q.id===w.shdoor);say('เข้าสู่'+(rz?rz.n:'ห้อง')+' '+(w.rmd||''));return true}
  if(w.shrback){if(!drP(z.id))fx('shrout');tele(w.shrback[0],w.shrback[1],4);SHN.out++;say('ออกมาที่ทางเดินเรือ '+((zoneAt(S.x,S.y)||{}).n||''));return true}return false};
 {const oe=A.enter;A.enter=function(){try{if(!PEND&&mode==='play'&&shEnter())return}catch(e){err('Enter เรือ',e)}return oe.apply(this,arguments)}}
 {const ot=A.talk;A.talk=function(){try{if(mode==='play'&&shEnter())return}catch(e){err('คุย เรือ',e)}return ot.apply(this,arguments)}}
 /* พื้นห้องใช้พื้นของจุดประตูเดิมบนดาดฟ้า เสียงเท้าเหมือนเดิม */
 {const os=window.__SHSURF;if(typeof os==='function')window.__SHSURF=function(x,y,id){try{if(/^bd_shr\d+$/.test(String(id))){const d=doors.find(w=>w.shdoor===id);if(d)return os(d.x,d.y,d.z)}}catch(e){}return os.apply(this,arguments)}}
 /* ตัวดูแล: อยู่ในห้องเรือแต่เรือไม่ได้จอดแล้ว (เก็บเรือหรือเรือหาย) พาออกมาที่ลานเกิด ไม่ค้างในห้อง */
 setInterval(()=>{try{const z=zoneAt(S.x,S.y);if(!z||!/^bd_shr\d+$/.test(z.id)||window.__SHTRV)return;const own=S.shp&&I[S.shp.id]&&SH.tOf(S.shp.id)===z.sht,gst=S.gst&&S.gst.t===z.sht;if(own||gst)return;
   SHN.kick++;const q=window.__SHSAFE?window.__SHSAFE():null;if(q)tele(q[0],q[1]);else tele(SP0[0],SP0[1]);say(q?'เรือไม่ได้จอดอยู่แล้ว พาลงมาที่ '+((zoneAt(S.x,S.y)||{}).n||'พื้น'):'เรือไม่ได้จอดอยู่แล้ว พาออกมาที่ลานเกิดหมู่บ้าน')}catch(e){err('ดูแลห้องเรือ',e)}},2000);
 /* ---------- อสูรในคอกที่บ้าน: เรียกออกมาได้ทุกที่ เก็บแล้วกลับเข้าคอก เสียงร้องอยู่ในบ้าน ---------- */
 const P=PETAPI9;
 const pen=()=>Array.isArray(S.pen)?S.pen:(S.pen=[]);
 {const op=A.pet;A.pet=function(){const om=menu;menu=function(t,items,o){menu=om;try{if(/^สัตว์อสูรเลี้ยง/.test(String(t))&&Array.isArray(items)&&pen().length&&P){const oe=o&&o.ent;
     items=items.concat(pen().map(p=>({t:'อยู่ในคอกที่บ้าน: '+p.n+' '+realmName(p.rm)+(p.dt>Date.now()?' บาดเจ็บอยู่':' กด Enter เรียกออกมาจากคอก'),pen56:p.id})));
     o=Object.assign({},o||{},{ent:function(x){if(x&&x.pen56){mode='play';mn=null;return callPen(x.pen56)}return oe?oe.apply(this,arguments):undefined}})}}catch(e){err('เมนูอสูร',e)}return om.call(this,t,items,o)};
   try{return op.apply(this,arguments)}finally{menu=om}}}
 function callPen(id){if(!P)return;const p=pen().find(q=>q&&q.id===id);if(!p)return say('ไม่พบอสูรตัวนี้ในคอกแล้ว');if(p.dt>Date.now())return say(p.n+' ยังบาดเจ็บอยู่ในคอก');
  if(S.petOut)P.put();S.pen=pen().filter(q=>q!==p);p.pen56=1;S.pets.push(p);P.pets();try{P.sum(p)}catch(e){err('เรียกจากคอก',e)}if(S.petOut!==p.id){delete p.pen56;S.pets=S.pets.filter(q=>q!==p);S.pen.push(p);return}
  say(p.n+' ออกจากคอกมาหาเจ้าแล้ว');try{save()}catch(e){}}
 setInterval(()=>{try{if(!Array.isArray(S.pets))return;const back=S.pets.filter(p=>p&&p.pen56&&p.id!==S.petOut);if(!back.length)return;back.forEach(p=>{delete p.pen56;S.pets=S.pets.filter(q=>q!==p);if(!pen().some(q=>q.id===p.id))pen().push(p)});say(back.map(p=>p.n).join(' และ ')+' กลับเข้าคอกที่บ้านแล้ว');try{save()}catch(e){}}catch(e){err('คืนคอก',e)}},1000);
 /* เสียงในคอก: ตอนเจ้าอยู่ในบ้าน อสูรในคอกร้องและหายใจ ได้ยินจากห้องคอก (ในโถงได้ยินจากประตูห้องคอก) */
 let penT=Date.now()+6000;
 setInterval(()=>{try{const now=Date.now();if(now<penT)return;penT=now+7000+Math.random()*8000;if(!P||!pen().length)return;const z=zoneAt(S.x,S.y);if(!z||!/^bd_h[mr][1-6]/.test(z.id))return;
   const f=W.find(w=>w.hm&&w.hmr==='pen'&&w.z===z.id),d=W.find(w=>w.hm&&w.hmr0==='pen'&&w.z===z.id),at=f||d;if(!at)return;const L=pen().filter(p=>p&&!(p.dt>now)&&P.ok(p.k));if(!L.length)return;
   const p=L[Math.floor(Math.random()*L.length)];P.fx(p,Math.random()<.7?'call':'br',at.x,at.y)}catch(e){err('เสียงคอก',e)}},1000);
 CHK.push(()=>{const o=[];try{if(!doors.length)o.push('ห้องเรือ: ไม่พบประตูห้อง');doors.forEach(w=>{if(!Z.some(q=>q.id===w.shdoor))o.push('ห้องเรือ: ห้อง '+w.shdoor+' หาย');if(!W.some(q=>q.z===w.shdoor&&q.shr===w.shr))o.push('ห้องเรือ: ของในห้อง '+w.shdoor+' หาย')});
  Object.keys(SND).forEach(c=>{if(!REG||!REG.includes(c)||!PLA||!PLA[c])o.push('เสียงรอบ 56: '+c+' ไม่มีเสียงฝั่งคนรอบตัว')});
  if(Array.isArray(S.pets)&&S.pets.some(p=>p&&p.pen56&&p.id!==S.petOut&&false))o.push('คอก: อสูรค้าง');
  Z.filter(q=>/^bd_shr\d+$/.test(q.id)).forEach(a=>Z.forEach(b=>{if(a!==b&&a.r[0]<=b.r[2]&&b.r[0]<=a.r[2]&&a.r[1]<=b.r[3]&&b.r[1]<=a.r[3])o.push('โซน '+a.id+' ทับ '+b.id)}));
  if(ER.n>20)o.push('รอบ 56: ผิดพลาด '+ER.n+' ครั้ง ล่าสุด '+ER.last)}catch(e){o.push('ตัวตรวจรอบ 56: '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-12',c:[C_SYS],h:'ดินแดนลับฆ่ากันได้ตลอด ใจกลางยึดครองได้ มีห้องปิดให้สำรวจ ห้องในบ้านและเรือเป็นห้องจริง',t:'ใครดีใครได้ อยากแข็งแกร่งต้องอัปเอง',x:[
  'ดินแดนลับฆ่ากันได้ตลอดเวลา ปิดโหมดสู้ไม่ได้ ใครดีใครได้ อยากชนะคนอื่นต้องอัปให้แกร่ง หาอุปกรณ์ หาชิ้นส่วนหลอม แล้วหลอม จารึก ฝึกกาย ฝึกจิต ยิ่งตั้งใจยิ่งต่างกันมาก',
  'ลานแก่นดินแดนกลางดินแดนลับ ยืนยึดครองไว้ ทุก 30 วินาทีได้ปราณและวัตถุดิบ ยิ่งยึดนานยิ่งได้มากถึง 5 เท่า คนอื่นต้องแย่งชิงด้วยการสู้',
  'ดินแดนลับมีห้องปิดให้เข้าไปสำรวจ ดินแดนยิ่งสูงยิ่งมีห้องมากและดีกว่า ตั้งแต่ห้องปรุงโอสถร้าง หอคัมภีร์ลับ ห้องเก็บสมบัติ ห้องบำเพ็ญของผู้ฝึกตนระดับสูง จนถึงห้องบรรทมของเซียนโบราณ แต่ละห้องมีอสูรเฝ้าและจุดสมบัติ 2 จุด',
  'ห้องในบ้านและห้องในเรือเหาะเป็นห้องปิดจริงแล้ว เดินถึงประตูห้องกด Enter แล้วเดินเข้าไปข้างใน เดินขึ้นไป 1 ก้าวกด Enter ใช้ห้อง ประตูออกอยู่ข้างหลัง',
  'แก้บั๊ก คนพลังรบสูงตายให้คนพลังรบต่ำ เดิมความเสียหายขั้นต่ำต่อครั้งไม่ดูพลังรบ ตอนนี้ผู้ที่พลังรบต่ำกว่าตีเบาลงตามสัดส่วนพลังรบ พลังรบครึ่งหนึ่งตีได้ 1 ใน 8 ไม่มีความเสียหายขั้นต่ำ ส่วนผู้ที่พลังรบสูงกว่ายังตีแรงเหมือนเดิม สัตว์อสูรและผู้ติดตามของคนพลังรบต่ำก็ตีเบาลงเช่นกัน',
  'ตรวจแล้ว สัตว์อสูรที่เรียกออกมาช่วยตีอสูรจริง ความเสียหายลดเลือดอสูรจริงและล้มอสูรได้เอง',
  'อสูรที่ฝากไว้ในคอกที่บ้านอยู่ในกรงในบ้าน ร้องและหายใจให้ได้ยินในบ้าน ออกจากบ้านแล้วกด Shift B เรียกออกมาจากคอกได้ทุกที่ เก็บแล้วกลับเข้าคอกเอง']})}catch(e){}
})()}catch(e){console.error('R56',e);try{bugLog('รอบที่ 56','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 001910]

//#region [game 002000] รอบที่ 76 (14 พ.ย. 2569) 1) แขกบนเรือกด X ลงจากเรือได้ทุกที่บนเรือ (ทุกชั้น ทุกห้อง)…
try{(()=>{/* ===== รอบที่ 76 (14 พ.ย. 2569) =====
   1) แขกบนเรือกด X ลงจากเรือได้ทุกที่บนเรือ (ทุกชั้น ทุกห้อง) ลงพื้นที่ยืนได้ใกล้เรือ
   2) ปุ่ม L เช็กข้อมูลตัวละคร: ถ้าส่วนไหนพัง ยังบอกส่วนที่เหลือได้ และจดบันทึกบั๊ก (เดิมพังส่วนเดียวแล้วเงียบทั้งหมด) */
 const R76={err:0,gout:0,lerr:0};window.__R76=R76;
 {const of=A.fly;A.fly=function(){try{const z=zoneAt(S.x,S.y);if(S.gst&&z&&/^bd_sh/.test(z.id)&&mode==='play'){if(typeof window.__GOUT==='function'){R76.gout++;return window.__GOUT('')}}}catch(e){R76.err++;try{bugLog('แขกลงเรือ',e.message)}catch(x){}}return of.apply(this,arguments)}}
 /* ปุ่ม L: ตัวกันพังของรอบ 76 ยุบเข้าฟังก์ชันต้นฉบับแล้วในรอบ 159 */
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_FIX],h:'แก้โบนัสนั่งสมาธิในห้องบ้านและเรือ แขกกด X ลงเรือได้ทุกที่',t:'นั่งตรงไหนในห้องเงียบหรือค่ายกลรวมปราณก็ได้โบนัสเต็ม เดิมได้แค่ +30%',x:['เดิมต้องนั่งห่างแท่นในห้องไม่เกิน 2 ก้าว ถ้านั่งตรงประตูห้องได้แค่ตัวคูณปราณพื้นที่ +30% ตอนนี้นั่งตรงไหนในห้องก็ได้โบนัสเต็มตามระดับบ้านและเรือ ทั้งเจ้าของและแขก','กด L บอกตัวคูณปราณรวมโบนัสห้องแล้ว เช่น ค่ายกลรวมปราณในวังเซียน +430%','แขกบนเรือของผู้อื่นกด X ลงจากเรือได้ทุกที่บนเรือ ลงพื้นใกล้เรือ','บางเครื่องกด L หรือปุ่มตัวอักษรแล้วเกมไม่ตอบ (แป้นพิมพ์บนจอหรือแป้นภาษาไทย) แก้แล้ว']})}catch(e){}
 CHK.push(()=>{const o=[];try{const kn=keyName({code:'',key:'ส',shiftKey:false});if(kn!=='l')o.push('ปุ่ม: แป้นไทยไม่แปลงเป็นปุ่มเกม '+kn);if(keyName({code:'KeyL',key:'l',shiftKey:false})!=='l')o.push('ปุ่ม: แปลงรหัสปุ่มผิด');if(R76.err>20)o.push('รอบที่ 76: ผิดพลาด '+R76.err+' ครั้ง')}catch(e){o.push('รอบที่ 76: ตัวตรวจพัง')}return o});
})()}catch(e){console.error('R76',e);try{bugLog('รอบที่ 76','ตั้งระบบไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002000]

//#region [game 002010] รอบที่ 77 (14 พ.ย. 2569): ดินแดนใจกลาง 60 สถานที่ (ทะเลดาวกระจาย 30 แห่ง ทวีปจูเชว่ …

/* ===== รอบที่ 77 (14 พ.ย. 2569): ดินแดนใจกลาง 60 สถานที่ (ทะเลดาวกระจาย 30 แห่ง ทวีปจูเชว่ 30 แห่ง) ไปถึงด้วยเรือเหาะเท่านั้น =====
 ศึกษาจากนิยาย (กฎหมวด 27 ทำให้สมจริง):
  คัมภีร์วิถีเซียน: ทะเลดาวกระจายกว้างจนไม่มีใครวาดแผนที่ครบ คนทั่วไปพูดถึงทะเลชั้นใน ส่วนทะเลชั้นนอกคือทะเลอสูร วังดาราปกครองทั้งทะเลจากเมืองดาวสวรรค์บนเกาะยักษ์กลางทะเล
   มีเกาะดาวชั้นนอก (เช่นเกาะดาวแกร่ง) ขึ้นตรงต่อเมืองดาวสวรรค์ นักล่าออกทะเลนอกล่าอสูรเอาแก่นอสูรไปขาย อสูรแบ่งขั้น 1 ถึง 3 ต่ำ 4 ถึง 6 กลาง (เทียบแก่นทองคำ) 7 ขึ้นไปสูง
   ทะเลนอกบินสูงไม่ได้เพราะอสูรนกลาดตระเวน เกาะส่วนใหญ่ถูกอสูรยึด (เกาะลิงทะเล เกาะปะการังแดง วานรพิทักษ์ทะเล เผ่าซวนหนีที่มีอสูรขั้นสิบ)
  ฝืนลิขิตฟ้า: ดาวจูเชว่เป็นดาวบำเพ็ญระดับหก มีแคว้นบำเพ็ญระดับ 1 ถึง 5 (แคว้นจ้าว แคว้นฉู่ระดับสี่ที่ทุกสำนักเคารพสำนักเมฆฟ้า) ภูเขาจูเชว่เป็นศูนย์ควบคุมดาว
   ทางเข้าสุสานจูเชว่อยู่ในภูเขา ทะเลมารเป็นแอ่งยักษ์ที่หมอกยินหนา ขอบนอกทรัพยากรน้อย อำนาจอยู่ชั้นกลาง มีสิบนครหลัก (เมืองกบฏมาร) และเขตดาวแตกกระจัดกระจาย
 ศึกษาจากเกมระดับโลก: Guild Wars 2 (จุดสำรวจ จุดชมวิว และรางวัลเมื่อสำรวจครบทั้งแผนที่) Black Desert (ทะเลใหญ่ ต้องเดินเรือ เจออสูรทะเล พายุ และเรือโจร ระหว่างทาง)
   Tale of Immortal (โลกแบ่งเขตตามขั้นพลัง มีวาสนาและเหตุการณ์สุ่มในเขต)
 ชาวดินแดนใจกลางเรียกโลกเดิมของผู้เล่นว่า ทวีปรอบนอก ในอนาคตดินแดนนี้จะปลดล็อกขั้นพลังที่สูงขึ้นมาก
 แต่ละสถานที่กว้าง 2000 x 2000 ก้าว อยู่ห่างกันกลางทะเลหรือกลางฟ้า เดินข้ามไม่ได้ ต้องขึ้นเรือเหาะไปเท่านั้น
 อสูรเกิดเฉพาะสถานที่ที่เจ้าอยู่ (หรือเรือของเจ้าจอดอยู่) เพื่อไม่ให้เครื่องหนัก (กฎหมวด 25) ออกไปเกิน 90 วินาทีอสูรของที่นั้นถูกเก็บ กลับมาเกิดใหม่เต็มจำนวน
 ค่าที่เก็บในเซฟ: S.nl77 {seen เคยเข้า, v จุดชมวิวที่ค้นพบ, q ภารกิจ, tr สมบัติที่ขุดแล้ว, ore เวลาขุดแร่ล่าสุด, done สำรวจครบ} และ S.voy77 การเดินทางไกลที่ยังไม่ถึง */
try{(()=>{
 const P=[{"id":"nl00","n":"เกาะหาดทรายเงิน","r":[42000,30000,43999,31999],"b":0.08,"min":0,"mk":"nlm00","bk":"nlb00","cnt":1200,"kit":"f","herb":150,"surf":"sand","amb":"lake","mus":"","intro":"เกาะเล็กชายขอบทะเลดาวชั้นใน หาดทรายขาวละเอียดเป็นประกายเงินยามแดดส่อง คลื่นซัดเบาๆ ไม่ขาดสาย หนูทรายหางเงินขุดรูอยู่ตามเนินทราย อสูรขั้นที่ 1 อ่อนแอที่สุดของทะเลดาว ผู้ฝึกตนหน้าใหม่จึงมาล่าแก่นอสูรที่นี่ก่อน","lm":[["เนินทรายเงิน",457,385,"เนินทรายสูงเท่าหลังคาบ้าน ทรายละเอียดจนเท้าจม ลมพัดทรายเป็นริ้วยาว",""],["โขดหินชมอรุณ",1483,561,"โขดหินดำยื่นลงทะเล ยามเช้าตะวันโผล่จากขอบฟ้าตรงหน้า นกทะเลร้องรับแสงแรก","dawn"],["ซากเรือประมงเก่า",706,1680,"เรือไม้เกยหาดผุพังครึ่งลำ มีรอยกัดของสัตว์ทะเลตามกราบเรือ",""]],"ore":[[822,320],[1195,869],[1400,1788],[1837,1161],[1617,586],[954,1331]],"tr":[["dig",1157,1512],["dig",1220,1229]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":1,"sea":1,"uh":"nlh00","ut":"nlt00","er":""},{"id":"nl01","n":"เกาะมะพร้าวลม","r":[39000,30000,40999,31999],"b":0.105,"min":1,"mk":"nlm01","bk":"nlb01","cnt":1200,"kit":"f","herb":150,"surf":"sand","amb":"open","mus":"","intro":"เกาะยาวที่มีต้นมะพร้าวเรียงรายตลอดแนวหาด ลมทะเลพัดทางมะพร้าวเสียดสีกันตลอดวัน ชาวประมงตากปลาไว้ริมหาด จิ้งจอกชายฝั่งขนแดงชอบมาขโมยปลาตากเป็นประจำ","lm":[["ดงมะพร้าวโน้มลม",461,339,"ต้นมะพร้าวนับร้อยเอนไปทางเดียวกันตามแรงลมทะเลหลายร้อยปี",""],["ลานตากปลา",1574,702,"ราวไม้ไผ่ยาวแขวนปลาตากเรียงเป็นแถว กลิ่นเค็มฉุนลอยไปทั้งหาด",""],["จุดชมตะวันขึ้นปลายแหลม",647,1551,"ปลายแหลมทรายยื่นออกไปในทะเล ยามเช้าได้ยินนกทะเลร้องรับตะวัน","dawn"]],"ore":[[285,301],[1763,1432],[722,206],[1475,660],[1696,739],[642,1090]],"tr":[["dig",1473,1434],["vine",560,693]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":1,"sea":1,"uh":"nlh01","ut":"nlt01","er":""},{"id":"nl02","n":"เกาะหมูป่าเปลือกหอย","r":[45000,30000,46999,31999],"b":0.13,"min":2,"mk":"nlm02","bk":"nlb02","cnt":1200,"kit":"b","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"เกาะป่าทึบกลางทะเลชั้นใน หมูป่าที่นี่หลังติดเปลือกหอยแข็งเพราะชอบนอนแช่น้ำทะเลตื้น ขุดหารากไม้จนพื้นป่าเป็นหลุมทั่วไป","lm":[["ปลักโคลนน้ำเค็ม",420,383,"แอ่งโคลนผสมน้ำทะเล มีรอยหมูป่านอนเกลือกเต็มไปหมด",""],["ต้นไทรรากห้อย",1520,707,"ต้นไทรเก่าแก่รากอากาศห้อยลงมาเป็นม่าน ใต้รากเย็นสบาย",""],["ลานเปลือกหอย",627,1592,"เปลือกหอยแตกกองเป็นลาน เหยียบแล้วดังกรอบแกรบ",""]],"ore":[[1415,1175],[910,1579],[189,1694],[1390,1757],[257,1015],[367,722]],"tr":[["vine",838,1180],["dig",1116,601]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":1,"sea":1,"uh":"nlh02","ut":"nlt02","er":""},{"id":"nl03","n":"เกาะงูทะเลหางเหลือง","r":[39000,33000,40999,34999],"b":0.155,"min":3,"mk":"nlm03","bk":"nlb03","cnt":1200,"kit":"b","herb":150,"surf":"mud","amb":"lake","mus":"b","intro":"เกาะป่าชายเลน รากโกงกางพันกันเป็นตาข่าย น้ำขึ้นท่วมถึงเข่า งูทะเลหางเหลืองว่ายลอดรากไม้ พิษของมันชาจนขยับไม่ได้ ชาวเกาะใช้ถุงพิษของมันปรุงยาชา","lm":[["ป่าโกงกางรากพัน",421,407,"รากโกงกางสูงเท่าเอวพันกันยุ่งเหยิง ต้องก้าวข้ามทีละราก",""],["ร่องน้ำลอดใต้ราก",1522,663,"ร่องน้ำแคบคดเคี้ยว เสียงน้ำไหลเอื่อยใต้รากไม้",""],["รังงูใต้ตอไม้",624,1552,"ตอไม้ผุมีคราบงูลอกทิ้งไว้หลายสิบผืน",""]],"ore":[[558,1812],[1448,652],[726,1304],[1085,250],[1275,679],[847,1325]],"tr":[["vine",752,466],["dig",1459,1285]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":1,"sea":1,"uh":"nlh03","ut":"nlt03","er":""},{"id":"nl04","n":"เกาะลิงทะเล","r":[45000,33000,46999,34999],"b":0.18,"min":4,"mk":"nlm04","bk":"nlb04","cnt":1200,"kit":"b","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"เกาะขนาดกลางมุมสงบของทะเลดาวชั้นใน ลิงทะเลขนเทาอาศัยเป็นฝูงใหญ่ ฤดูผสมพันธุ์ผู้ฝึกตนมาดักจับ บางปีเกิดพายุหมุนรอบยอดเขากลางเกาะ ปราณฟ้าดินถูกดูดหายไปทั้งแถบ","lm":[["ยอดเขาพายุหมุน",413,323,"ยอดเขาหินกลางเกาะ เมฆหมุนวนรอบยอดเหมือนถูกดึงเข้าไป",""],["ถ้ำลิงริมผา",1512,679,"ถ้ำตื้นมีเปลือกผลไม้และกระดูกปลากองอยู่ปากถ้ำ",""],["ต้นผลไม้วิญญาณ",727,1651,"ต้นไม้ผลสีแดงเรื่อ ลิงทะเลแย่งกันกินจนกิ่งหักหลายกิ่ง",""]],"ore":[[326,857],[1053,603],[317,1645],[1847,1126],[1859,1695],[750,803]],"tr":[["cave",1228,1270],["vine",1123,1206]],"pk":[["ยอดเขาพายุหมุน",1000,500,5,12]],"rg":"ทะเลดาวชั้นใน","g":1,"sea":1,"uh":"nlh04","ut":"nlt04","er":""},{"id":"nl05","n":"เกาะหมาป่าคลื่น","r":[36000,33000,37999,34999],"b":0.205,"min":5,"mk":"nlm05","bk":"nlb05","cnt":1200,"kit":"b","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะหินผาสูงชัน คลื่นกระแทกหน้าผาดังสนั่นทั้งวัน ละอองน้ำฟุ้งขึ้นมาถึงยอดผา หมาป่าคลื่นทะเลขนสีครามล่าเป็นฝูงตามแนวหิน","lm":[["หน้าผาคลื่นแตก",493,417,"หน้าผาตั้งฉากกับทะเล คลื่นแตกเป็นฟองขาวสูงหลายวา",""],["ซอกหินหมาป่า",1615,701,"ซอกหินลึกมีกลิ่นสาบหมาป่าและกระดูกปลาใหญ่",""],["ผาชมอรุณตะวันออก",643,1594,"ยอดผาหันไปทางตะวันออก นกทะเลบินร้องเมื่อแสงแรกโผล่","dawn"]],"ore":[[472,712],[1269,130],[1700,818],[792,450],[606,1024],[1292,1225]],"tr":[["cave",1269,1069],["dig",538,1271]],"pk":[["ยอดผาคลื่นแตก",1400,700,4,10]],"rg":"ทะเลดาวชั้นใน","g":2,"sea":1,"uh":"nlh05","ut":"nlt05","er":""},{"id":"nl06","n":"เกาะหมีหินปะการัง","r":[42000,36000,43999,37999],"b":0.23,"min":6,"mk":"nlm06","bk":"nlb06","cnt":1200,"kit":"w","herb":150,"surf":"k","amb":"lake","mus":"","intro":"เกาะปะการังยกตัวขึ้นจากทะเล พื้นเป็นหินปะการังพรุนคมเท้า หมีหินปะการังผิวติดเศษปะการังจนแข็งเหมือนเกราะ ฟันโดนแล้วเศษปะการังกระจาย","lm":[["ลานปะการังพรุน",349,373,"หินปะการังสีขาวเทาเป็นรูพรุนทั่วผืน น้ำทะเลซึมขึ้นตามรู",""],["สระน้ำในปะการัง",1539,668,"แอ่งน้ำทะเลใสในวงปะการัง ปลาเล็กติดค้างว่ายวน",""],["โพรงหมีใต้หิน",704,1696,"โพรงใต้หินปะการังใหญ่ มีรอยเล็บหมีลึกเป็นแนว",""]],"ore":[[1519,1694],[1649,896],[1842,1717],[553,900],[1810,319],[782,970]],"tr":[["dig",1480,1044],["cave",1444,726]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":2,"sea":1,"uh":"nlh06","ut":"nlt06","er":""},{"id":"nl07","n":"เกาะนกนางนวลเพลิง","r":[48000,33000,49999,34999],"b":0.255,"min":7,"mk":"nlm07","bk":"nlb07","cnt":1200,"kit":"w","herb":150,"surf":"sand","amb":"open","mus":"","intro":"เกาะเนินทรายแดง นกนางนวลเพลิงทำรังบนหน้าผาทราย ขนปลายปีกลุกเป็นไฟอ่อนๆ ยามบินโฉบปลาเหนือคลื่น ผิวน้ำรอบเกาะมีไอร้อนลอยเป็นริ้ว","lm":[["หน้าผาทรายแดง",341,327,"หน้าผาทรายสีแดงเรื่อเต็มไปด้วยรูรังนก",""],["หาดขนนกไหม้",1630,688,"ขนนกปลายไหม้ตกเกลื่อนหาด ทรายบางแห่งหลอมเป็นแก้ว",""],["แหลมชมตะวันแดง",648,1630,"ยามรุ่งสางตะวันทาแสงแดงทั่วทะเล นกทะเลร้องพร้อมกัน","dawn"]],"ore":[[739,820],[629,481],[1771,1181],[1333,409],[566,887],[1506,385]],"tr":[["dig",1277,941],["dig",1757,355]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":2,"sea":1,"uh":"nlh07","ut":"nlt07","er":""},{"id":"nl08","n":"เกาะหยกลึก","r":[33000,33000,34999,34999],"b":0.28,"min":8,"mk":"nlm08","bk":"nlb08","cnt":1200,"kit":"w","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"เกาะป่าลึกที่ผู้ฝึกตนใช้เป็นที่พักก่อนออกทะเลชั้นนอก สายแร่หยกฝังอยู่ใต้ดินทำให้หญ้ามีสีเขียวหยก เสือดาวหยกลึกพรางตัวเก่งจนเห็นแค่ตาวาว","lm":[["ลำธารหยก",422,308,"ลำธารใสไหลผ่านก้อนหยกดิบ ใต้น้ำเป็นสีเขียวทั้งสาย",""],["ป่าหญ้าสีหยก",1618,661,"หญ้าสูงสีเขียวหยกเป็นมันวาว ลมพัดแล้วเป็นคลื่นเงา",""],["ศิลาจารึกนักล่าอสูร",751,1599,"แผ่นหินสลักชื่อผู้ฝึกตนที่ออกทะเลชั้นนอกแล้วไม่กลับมา",""]],"ore":[[484,1021],[671,363],[1537,820],[1258,211],[1675,1216],[1233,328]],"tr":[["cave",1786,200],["vine",868,853]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":2,"sea":1,"uh":"nlh08","ut":"nlt08","er":""},{"id":"nl09","n":"เกาะเงาจันทร์","r":[33000,30000,34999,31999],"b":0.305,"min":9,"mk":"nlm09","bk":"nlb09","cnt":1200,"kit":"w","herb":150,"surf":"f","amb":"open","mus":"","intro":"เกาะทุ่งหญ้าสีเงิน กลางคืนแสงจันทร์สะท้อนหญ้าจนสว่างเหมือนกลางวัน จิ้งจอกเงาจันทร์ซ่อนตัวในเงาได้ราวกับหายไป ชาวทะเลดาวเชื่อว่าคืนจันทร์เต็มดวงมันจะออกมาเต้นรำ","lm":[["ทุ่งหญ้าสีเงิน",470,455,"หญ้าใบเรียวสีเงินสูงครึ่งแข้ง ไหวระริกตามลม",""],["หินรูปจันทร์เสี้ยว",1554,622,"หินโค้งเหมือนจันทร์เสี้ยวตั้งอยู่กลางทุ่ง",""],["บ่อน้ำสะท้อนจันทร์",684,1674,"บ่อน้ำนิ่งสนิท กลางคืนเห็นเงาจันทร์ชัดราวกระจก",""]],"ore":[[247,776],[495,664],[637,270],[187,406],[617,567],[1146,840]],"tr":[["dig",926,1388],["dig",1621,554]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":2,"sea":1,"uh":"nlh09","ut":"nlt09","er":""},{"id":"nl10","n":"เกาะสายฟ้าครึ้ม","r":[36000,36000,37999,37999],"b":0.33,"min":10,"mk":"nlm10","bk":"nlb10","cnt":1200,"kit":"m","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะที่เมฆดำปกคลุมแทบทั้งปี ฟ้าแลบแปลบปลาบตลอดเวลา ต้นไม้ทุกต้นมีรอยไหม้ เสือดาวอสนีคลื่นดูดซับสายฟ้าจนขนตั้งชัน แตะโดนแล้วชาไปทั้งแขน","lm":[["ต้นไม้ไหม้สายฟ้า",387,424,"ต้นไม้ใหญ่ถูกฟ้าผ่าจนดำทั้งต้น แต่ยังแตกใบอ่อนที่ปลายกิ่ง",""],["ลานหินแม่เหล็ก",1540,701,"หินสีดำดึงเหล็กได้ ดาบในมือสั่นเมื่อเดินผ่าน",""],["ผาฟ้าผ่าซ้ำ",698,1630,"ยอดผาที่ฟ้าผ่าลงซ้ำทุกวัน หินกลายเป็นแก้วสีม่วง",""]],"ore":[[614,901],[1198,285],[1074,1766],[256,366],[239,931],[784,1405]],"tr":[["cave",823,923],["dig",1072,1355]],"pk":[["ผาฟ้าผ่าซ้ำ",1500,1400,6,12]],"rg":"ทะเลดาวชั้นใน","g":3,"sea":1,"uh":"nlh10","ut":"nlt10","er":"thunder"},{"id":"nl11","n":"เกาะป่าชายเลนพิษ","r":[33000,36000,34999,37999],"b":0.355,"min":11,"mk":"nlm11","bk":"nlb11","cnt":1200,"kit":"m","herb":150,"surf":"mud","amb":"lake","mus":"b","intro":"เกาะป่าชายเลนผืนใหญ่ หมอกพิษสีเขียวจางลอยต่ำเหนือน้ำ ดอกไม้พิษบานตามรากไม้ งูพิษชายเลนเกล็ดดำซ่อนอยู่ใต้ใบไม้เน่า พกโอสถขับพิษให้พร้อม","lm":[["หมอกพิษเหนือน้ำ",466,328,"หมอกสีเขียวลอยต่ำ กลิ่นหวานเอียนชวนเวียนหัว",""],["ดอกไม้พิษม่วง",1598,700,"ดอกไม้สีม่วงเข้มบานตามรากโกงกาง เกสรเรืองแสงตอนกลางคืน",""],["เรือนร้างนักปรุงยา",729,1656,"กระท่อมไม้ยกพื้นร้าง มีหม้อยาแตกและขวดพิษวางเรียง",""]],"ore":[[1772,501],[577,1606],[621,1306],[1706,817],[1859,1539],[1515,1626]],"tr":[["vine",847,1605],["cave",878,916]],"pk":[],"rg":"ทะเลดาวชั้นใน","g":3,"sea":1,"uh":"nlh11","ut":"nlt11","er":""},{"id":"nl12","n":"หมู่เกาะลมหวน","r":[30000,30000,31999,31999],"b":0.38,"min":12,"mk":"nlm12","bk":"nlb12","cnt":1200,"kit":"m","herb":150,"surf":"w","amb":"high","mus":"w","intro":"หมู่เกาะหินเล็กๆ ต่อกันด้วยสันทรายยามน้ำลง ลมพัดหวนกลับไปมาไม่เคยหยุด หมาป่าลมหวนวิ่งไล่ตามลม เสียงหอนของมันก้องระหว่างเกาะ","lm":[["สันทรายเชื่อมเกาะ",448,437,"สันทรายแคบยาวโผล่ตอนน้ำลง เชื่อมเกาะหินเข้าหากัน",""],["หินร้องลม",1591,577,"หินมีรูทะลุหลายรู ลมผ่านแล้วเป็นเสียงหวีดเหมือนขลุ่ย",""],["จุดชมรุ่งสางหมู่เกาะ",667,1549,"ยอดเกาะกลางเห็นตะวันขึ้นจากทะเลระหว่างเกาะหิน","dawn"]],"ore":[[1145,1830],[1641,1078],[1268,1146],[122,1336],[418,432],[1313,1637]],"tr":[["dig",254,503],["cave",1218,662]],"pk":[["ยอดเกาะกลาง",900,900,5,12]],"rg":"ทะเลดาวชั้นใน","g":3,"sea":1,"uh":"nlh12","ut":"nlt12","er":"wind"},{"id":"nl13","n":"เกาะยอดหิมะน้ำแข็ง","r":[48000,30000,49999,31999],"b":0.405,"min":13,"mk":"nlm13","bk":"nlb13","cnt":1200,"kit":"m","herb":150,"surf":"หิมะ","amb":"high","mus":"w","intro":"เกาะทางเหนือสุดของทะเลชั้นใน ยอดเขาปกคลุมด้วยหิมะตลอดปีแม้อยู่กลางทะเล ทะเลรอบเกาะมีน้ำแข็งลอย หมีขาวหิมะทะเลขนหนาเท่าฝ่ามือ ทนความเย็นได้ไม่จำกัด","lm":[["ธารน้ำแข็งไหลลงทะเล",444,354,"ธารน้ำแข็งสีฟ้าใสค่อยๆ ไหลลงทะเลแตกเป็นก้อน",""],["ถ้ำน้ำแข็งเรืองแสง",1519,579,"ถ้ำน้ำแข็งที่แสงลอดผนังเป็นสีฟ้าเรือง",""],["ยอดหิมะชมรุ่ง",780,1646,"ยอดเขาหิมะ ยามรุ่งสางหิมะเป็นสีชมพูทอง นกร้องจากหน้าผาข้างล่าง","dawn"]],"ore":[[1555,1813],[1287,882],[553,501],[1282,1257],[345,973],[145,1298]],"tr":[["cave",1751,336],["dig",691,569]],"pk":[["ยอดหิมะชมรุ่ง",1000,600,7,14]],"rg":"ทะเลดาวชั้นใน","g":3,"sea":1,"uh":"nlh13","ut":"nlt13","er":"ice"},{"id":"nl14","n":"เกาะภูเขาไฟอ่อน","r":[30000,36000,31999,37999],"b":0.43,"min":14,"mk":"nlm14","bk":"nlb14","cnt":1200,"kit":"m","herb":150,"surf":"k","amb":"high","mus":"w","intro":"เกาะภูเขาไฟที่ยังมีควันจางๆ ลอยจากปล่อง พื้นหินดำยังอุ่น นกเพลิงปากภูเขาไฟทำรังในรอยแยกร้อน ผู้ฝึกตนธาตุไฟมาที่นี่เพื่ออาศัยไอร้อนฝึกวิชา","lm":[["ปล่องควันกำมะถัน",360,420,"ปล่องเล็กพ่นควันกลิ่นกำมะถันเป็นระยะ",""],["ทุ่งหินลาวาดำ",1499,716,"หินลาวาแข็งตัวเป็นลอนคลื่นสีดำมัน",""],["บ่อโคลนเดือด",688,1619,"บ่อโคลนร้อนผุดฟองดังปุดๆ ไม่หยุด",""]],"ore":[[198,347],[245,947],[1538,521],[1841,784],[497,708],[1767,1031]],"tr":[["cave",1265,860],["dig",1661,537]],"pk":[["ยอดภูเขาไฟอ่อน",1450,560,8,16]],"rg":"ทะเลดาวชั้นใน","g":3,"sea":1,"uh":"nlh14","ut":"nlt14","er":"fire"},{"id":"nl15","n":"เกาะวานรหินดำ","r":[30000,33000,31999,34999],"b":0.455,"min":15,"mk":"nlm15","bk":"nlb15","cnt":1200,"kit":"m","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะหินดำทั้งเกาะ แทบไม่มีต้นไม้ วานรหินดำผิวแข็งดั่งหินปีนป่ายหน้าผาเก่ง ทุบหินกินตะไคร่ เป็นด่านสุดท้ายของทะเลชั้นในก่อนเข้าเขตทะเลอสูร","lm":[["ผาหินดำทะมึน",462,427,"หน้าผาหินดำสูงชัน มีรอยมือวานรเป็นแนวขึ้นไป",""],["ลานหินแตก",1496,697,"ลานหินที่วานรทุบจนแตกเป็นเศษ",""],["ป้ายเตือนเขตทะเลอสูร",777,1561,"เสาหินสลักคำเตือนของวังดารา ห้ามผู้ต่ำกว่าแก่นทองคำผ่านไปทะเลชั้นนอก",""]],"ore":[[1647,875],[1840,421],[1738,124],[412,978],[1736,1645],[1784,955]],"tr":[["cave",863,1291],["dig",921,1112]],"pk":[["ยอดผาหินดำ",1200,800,6,13]],"rg":"ทะเลดาวชั้นใน","g":4,"sea":1,"uh":"nlh15","ut":"nlt15","er":""},{"id":"nl20","n":"เกาะปะการังแดง","r":[51000,33000,52999,34999],"b":0.58,"min":20,"mk":"nlm20","bk":"nlb20","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"lake","mus":"","intro":"เกาะปะการังแดงในทะเลอสูร อสูรขั้นห้ามาเพ่นพ่านเป็นประจำ นักล่าอสูรมักวางค่ายกลกักอสูรบนเกาะนี้แล้วรอเป็นวันๆ เพื่อเอาแก่นอสูรไปขายที่เมืองดาวสวรรค์","lm":[["ซากค่ายกลกักอสูร",464,323,"ธงค่ายกลขาดวิ่นปักเป็นวง ร่องรอยการต่อสู้ทั่วพื้น",""],["แนวปะการังแดงเพลิง",1587,572,"ปะการังสีแดงสดเหมือนเปลวไฟโผล่พ้นน้ำยามน้ำลง",""],["หินพักนักล่า",677,1698,"ก้อนหินแบนใหญ่ที่นักล่านั่งรอเหยื่อ มีรอยมีดขีดนับวัน",""]],"ore":[[496,386],[1328,1715],[1699,396],[1645,1108],[536,550],[1125,792]],"tr":[["dig",282,249],["cave",631,1284]],"pk":[],"rg":"ทะเลดาวชั้นนอก","g":5,"sea":1,"uh":"nlh20","ut":"nlt20","er":""},{"id":"nl21","n":"เกาะอสนีทะเลนอก","r":[51000,30000,52999,31999],"b":0.605,"min":21,"mk":"nlm21","bk":"nlb21","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะหินแหลมกลางทะเลนอก ฟ้าร้องคำรามแทบทุกชั่วยาม หมาป่าอสนีกระโดดข้ามโขดหินเร็วราวสายฟ้า ฝูงหนึ่งมีนับร้อย","lm":[["โขดหินแหลมเสียดฟ้า",398,338,"หินแหลมนับร้อยแท่งตั้งขึ้นจากทะเลเหมือนหอก",""],["แอ่งน้ำฝนฟ้าผ่า",1581,720,"แอ่งน้ำฝนที่ฟ้าผ่าลงจนน้ำเดือดเป็นฟอง",""],["ถ้ำลมทะลุ",646,1683,"ถ้ำที่ทะลุสองฝั่งเกาะ ลมพัดผ่านแรงจนยืนไม่อยู่",""]],"ore":[[177,1376],[309,805],[299,977],[1745,1631],[1554,1532],[931,588]],"tr":[["cave",1492,1735],["dig",1368,1660]],"pk":[["โขดหินแหลมสูงสุด",1300,900,6,12]],"rg":"ทะเลดาวชั้นนอก","g":5,"sea":1,"uh":"nlh21","ut":"nlt21","er":""},{"id":"nl22","n":"เกาะงูเจียวน้ำเค็ม","r":[45000,36000,46999,37999],"b":0.63,"min":22,"mk":"nlm22","bk":"nlb22","cnt":1200,"kit":"g","herb":150,"surf":"mud","amb":"lake","mus":"b","intro":"เกาะลากูนกลางทะเลนอก งูเจียวน้ำเค็มสายพันธุ์มังกรน้ำผู้ต่ำต้อยว่ายวนในลากูน ยามมันรวมฝูงคลื่นในลากูนจะสูงขึ้นทันที","lm":[["ลากูนน้ำนิ่ง",481,378,"ทะเลสาบน้ำเค็มในวงเกาะ น้ำเขียวใสเห็นเงาดำว่ายผ่าน",""],["เกล็ดงูเจียวเกยหาด",1609,600,"เกล็ดใหญ่เท่าโล่ตกอยู่ริมหาด เคลือบเมือกเหนียว",""],["ศาลเจ้ามังกรน้ำ",734,1601,"ศาลหินเล็กของชาวประมงโบราณ บูชามังกรน้ำให้ทะเลสงบ",""]],"ore":[[454,181],[639,410],[1603,234],[519,1158],[154,755],[1232,540]],"tr":[["vine",806,474],["dig",933,314]],"pk":[],"rg":"ทะเลดาวชั้นนอก","g":5,"sea":1,"uh":"nlh22","ut":"nlt22","er":"water"},{"id":"nl23","n":"เกาะหมีพายุคลั่ง","r":[48000,36000,49999,37999],"b":0.655,"min":23,"mk":"nlm23","bk":"nlb23","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะที่พายุพัดผ่านทุกวัน ต้นไม้เอนราบติดพื้น หมีพายุคลั่งเติบโตกลางพายุจนตัวใหญ่เท่าบ้าน เสียงคำรามของมันกลบเสียงฟ้าร้อง","lm":[["ต้นไม้นอนราบ",491,440,"ต้นไม้ทั้งป่าเอนราบไปทางเดียวกันเพราะพายุ",""],["ช่องเขาพายุผ่าน",1597,613,"ช่องเขาแคบที่ลมพายุอัดเข้ามาจนหวีดแหลม",""],["ซากเรือที่พายุพัดขึ้นบก",649,1591,"เรือเหาะเก่าค้างอยู่บนเนินสูง ห่างทะเลหลายร้อยวา",""]],"ore":[[1159,1814],[1408,1346],[734,209],[1295,216],[1506,706],[1719,1018]],"tr":[["cave",1535,1423],["dig",254,877]],"pk":[["เนินพายุ",1100,1300,6,13]],"rg":"ทะเลดาวชั้นนอก","g":5,"sea":1,"uh":"nlh23","ut":"nlt23","er":""},{"id":"nl24","n":"เกาะวานรพิทักษ์ทะเล","r":[51000,36000,52999,37999],"b":0.68,"min":24,"mk":"nlm24","bk":"nlb24","cnt":1200,"kit":"g","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"เกาะป่าดึกดำบรรพ์ที่อสูรทะเลยึดครอง ผู้ฝึกตนบินผ่านมาหลายวันหลายคืนแทบไม่เจอเกาะว่าง วานรพิทักษ์ทะเลตัวใหญ่ล่ำเฝ้าเกาะไม่ให้มนุษย์ขึ้นฝั่ง","lm":[["ต้นไม้บรรพกาล",478,440,"ต้นไม้ใหญ่สิบคนโอบ เปลือกมีรอยข่วนของวานร",""],["ลานประลองวานร",1489,660,"ลานดินโล่งที่วานรใช้ประลองกำลัง พื้นแน่นเหมือนหิน",""],["น้ำตกกลางป่า",706,1603,"น้ำตกสูงตกลงแอ่งหิน ละอองน้ำเป็นรุ้ง",""]],"ore":[[590,1829],[1708,1036],[1831,540],[1746,617],[479,1144],[931,1185]],"tr":[["vine",531,1646],["cave",529,276]],"pk":[["ยอดเขาวานรพิทักษ์",1000,700,7,14]],"rg":"ทะเลดาวชั้นนอก","g":5,"sea":1,"uh":"nlh24","ut":"nlt24","er":""},{"id":"nl25","n":"เกาะอินทรีปีกเหล็ก","r":[54000,30000,55999,31999],"b":0.705,"min":25,"mk":"nlm25","bk":"nlb25","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะผาสูงที่เป็นรังของอสูรนก ในทะเลนอกบินสูงนักไม่ได้เพราะอินทรีปีกเหล็กลาดตระเวนเหนือทะเล มันโฉบผู้ฝึกตนที่บินผ่านเป็นอาหาร","lm":[["รังอินทรียักษ์",460,402,"รังกิ่งไม้กว้างเท่าลานบ้านบนยอดผา",""],["ขนเหล็กร่วง",1607,661,"ขนนกแข็งเหมือนแผ่นเหล็กตกปักพื้น",""],["ผาชมอรุณรังนก",717,1582,"ยอดผาทางตะวันออก ยามเช้านกน้อยร้องรับแสงก่อนอินทรีตื่น","dawn"]],"ore":[[1643,1015],[901,1692],[1641,1411],[1107,899],[344,730],[883,1094]],"tr":[["cave",673,619],["dig",1757,554]],"pk":[["ผารังอินทรี",1200,600,8,15]],"rg":"ทะเลดาวชั้นนอก","g":6,"sea":1,"uh":"nlh25","ut":"nlt25","er":""},{"id":"nl26","n":"เกาะซวนหนี","r":[54000,36000,55999,37999],"b":0.73,"min":26,"mk":"nlm26","bk":"nlb26","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"เกาะของเผ่าซวนหนี บุตรมังกรที่ชอบควันไฟ เผ่าซวนหนีครองทะเลนอกได้เพราะมีอสูรขั้นสิบในเผ่า ซวนหนีหนุ่มขนเพลิงลาดตระเวนรอบเกาะ","lm":[["เตาควันบรรพบุรุษ",492,450,"กองหินเหมือนเตาธูปยักษ์ ควันขาวลอยขึ้นไม่ขาดสาย",""],["ลานหินร้อน",1486,642,"ลานหินที่ร้อนจนอากาศเหนือพื้นสั่นเป็นริ้ว",""],["ถ้ำหลับของซวนหนี",658,1564,"ถ้ำใหญ่มีรอยตัวนอนขดและกลิ่นควันไฟ",""]],"ore":[[361,126],[1863,1093],[911,957],[1870,1511],[823,1071],[610,1877]],"tr":[["cave",461,971],["dig",735,1076]],"pk":[["ยอดเตาควัน",1000,1200,8,16]],"rg":"ทะเลดาวชั้นนอก","g":6,"sea":1,"uh":"nlh26","ut":"nlt26","er":""},{"id":"nl27","n":"เกาะมรกตหมอกพิษ","r":[57000,36000,58999,37999],"b":0.755,"min":27,"mk":"nlm27","bk":"nlb27","cnt":1200,"kit":"g","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"เกาะป่ามรกตที่หมอกพิษไม่เคยจาง สมุนไพรหายากขึ้นตามโคนไม้ แต่ผู้ที่เก็บโดยไม่ระวังมักล้มลงไม่ตื่น","lm":[["ม่านหมอกมรกต",499,338,"หมอกเขียวหนาจนมองเห็นแค่ช่วงแขน",""],["ต้นไม้ร้องไห้",1594,623,"ต้นไม้ที่ยางสีเขียวไหลเป็นสายตลอดเวลา",""],["หลุมศพนักเก็บสมุนไพร",660,1597,"เนินดินหลายเนินปักป้ายไม้ไร้ชื่อ",""]],"ore":[[1674,1318],[1357,1834],[1521,1402],[741,1768],[392,1398],[1116,1632]],"tr":[["vine",1593,761],["dig",526,515]],"pk":[],"rg":"ทะเลดาวชั้นนอก","g":6,"sea":1,"uh":"nlh27","ut":"nlt27","er":""},{"id":"nl28","n":"เกาะเสือดาวดาวตก","r":[57000,33000,58999,34999],"b":0.78,"min":28,"mk":"nlm28","bk":"nlb28","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เกาะที่มีหลุมอุกกาบาตใหญ่กลางเกาะ เหล็กดาวตกกระจายทั่วพื้น เสือดาวดาวตกกินเหล็กดาวจนเกล็ดเรืองแสงยามค่ำ","lm":[["หลุมอุกกาบาต",354,317,"หลุมกว้างลึกกลางเกาะ ขอบหลุมเป็นหินหลอม",""],["เหล็กดาวตกเรืองแสง",1629,568,"ก้อนเหล็กสีเงินเรืองแสงจางๆ ฝังดิน",""],["เนินชมดาว",722,1623,"เนินสูงที่ผู้ฝึกตนมานั่งดูดาวตกทั้งคืน",""]],"ore":[[809,563],[357,241],[603,665],[1514,466],[1719,249],[1463,474]],"tr":[["cave",506,1164],["dig",1456,1718]],"pk":[["ขอบหลุมอุกกาบาต",1450,560,7,14]],"rg":"ทะเลดาวชั้นนอก","g":6,"sea":1,"uh":"nlh28","ut":"nlt28","er":""},{"id":"nl29","n":"เกาะเงาอสูรใต้สมุทร","r":[57000,30000,58999,31999],"b":0.805,"min":29,"mk":"nlm29","bk":"nlb29","cnt":1200,"kit":"g","herb":150,"surf":"mud","amb":"lake","mus":"","intro":"เกาะสุดขอบทะเลดาวที่แผนที่ทะเลยังวาดไม่ครบ ทะเลรอบเกาะดำสนิท เงาใต้น้ำใหญ่เท่าเกาะเคลื่อนผ่านเป็นครั้งคราว หมาป่าเงาใต้สมุทรขึ้นจากน้ำมาล่าตอนพลบค่ำ","lm":[["ทะเลดำสนิท",418,408,"น้ำทะเลดำจนมองไม่เห็นอะไรใต้ผิวน้ำ",""],["เสาหินโบราณจมน้ำ",1629,702,"เสาหินสลักลายโบราณโผล่พ้นน้ำครึ่งต้น",""],["ขอบแผนที่ทะเล",778,1602,"หมุดหินที่นักเดินเรือปักไว้ บอกว่าเลยจากนี้ไม่มีใครรู้",""]],"ore":[[306,1144],[1063,1076],[268,1540],[1617,1288],[1623,217],[944,1491]],"tr":[["cave",1786,1717],["dig",797,1743]],"pk":[],"rg":"ทะเลดาวชั้นนอก","g":6,"sea":1,"uh":"nlh29","ut":"nlt29","er":""},{"id":"nl16","n":"ป่าสนแคว้นจ้าว","r":[39000,39000,40999,40999],"b":0.48,"min":16,"mk":"nlm16","bk":"nlb16","cnt":1200,"kit":"m","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"ป่าสนทึบทางตะวันตกของแคว้นจ้าว แคว้นบำเพ็ญระดับต่ำบนทวีปจูเชว่ ชาวบ้านเล่าว่าเคยมีเด็กหนุ่มสามัญชนจากที่นี่บำเพ็ญจนสะเทือนทั้งดาว หมาป่าสนเขียวล่าเป็นฝูงตามทางเดินป่า","lm":[["ทางเดินป่าสน",468,390,"ทางดินแคบใต้ร่มสน ใบสนแห้งปูหนานุ่ม",""],["หินลับมีดคนตัดไม้",1633,661,"ก้อนหินใหญ่มีรอยลับมีดเป็นร่องลึก",""],["ลำธารใต้ป่าสน",738,1596,"ลำธารเย็นเฉียบไหลผ่านรากสน",""]],"ore":[[1687,691],[1159,1395],[240,897],[1047,572],[573,1422],[196,1830]],"tr":[["vine",425,1325],["dig",848,1637]],"pk":[],"rg":"ทวีปจูเชว่","g":4,"sea":0,"uh":"nlh16","ut":"nlt16","er":"wood"},{"id":"nl17","n":"หุบเขาเหิงเยว่","r":[48000,39000,49999,40999],"b":0.505,"min":17,"mk":"nlm17","bk":"nlb17","cnt":1200,"kit":"m","herb":150,"surf":"w","amb":"high","mus":"w","intro":"หุบเขาที่ตั้งของสำนักเล็กแห่งหนึ่งในแคว้นจ้าว ศิษย์สำนักรุ่นแล้วรุ่นเล่าเดินขึ้นบันไดหินนับพันขั้น ปัจจุบันสำนักร้าง เสือดาวยึดหุบเขาไว้","lm":[["บันไดหินพันขั้น",343,459,"บันไดหินแกะจากภูเขาไต่ขึ้นไปในหมอก",""],["ประตูสำนักร้าง",1568,683,"ประตูไม้ใหญ่ผุพังครึ่งบาน ป้ายชื่อสำนักเลือนหาย",""],["ลานฝึกกระบี่เก่า",635,1691,"ลานหินมีรอยกระบี่ฟันนับพันรอย",""]],"ore":[[1117,763],[1646,347],[1092,699],[1644,1653],[196,948],[1629,1417]],"tr":[["cave",1187,1005],["dig",730,850]],"pk":[["ยอดเขาเหิงเยว่",1000,600,6,13]],"rg":"ทวีปจูเชว่","g":4,"sea":0,"uh":"nlh17","ut":"nlt17","er":""},{"id":"nl18","n":"ทุ่งหญ้าแดงแคว้นจ้าว","r":[45000,39000,46999,40999],"b":0.53,"min":18,"mk":"nlm18","bk":"nlb18","cnt":1200,"kit":"m","herb":150,"surf":"f","amb":"open","mus":"","intro":"ทุ่งหญ้ากว้างสุดสายตา หญ้าเป็นสีแดงอมทองยามบ่าย ชาวนาแคว้นจ้าวเลี้ยงสัตว์ที่ชายทุ่ง แต่หมูป่าหญ้าแดงตัวใหญ่ทำลายไร่จนต้องจ้างผู้ฝึกตนมาไล่","lm":[["ทุ่งหญ้าแดงอมทอง",431,393,"หญ้าสูงถึงอกสีแดงอมทอง ลมพัดเป็นคลื่น",""],["บ่อน้ำกลางทุ่ง",1591,592,"บ่อน้ำเก่าก่อด้วยหิน มีถังไม้ผูกเชือก",""],["เนินชมรุ่งอรุณ",662,1541,"เนินกลางทุ่ง ยามเช้าหมอกลอยต่ำ นกร้องรับแสงทอง","dawn"]],"ore":[[1202,126],[1350,365],[1375,796],[1390,611],[510,1275],[647,1737]],"tr":[["dig",441,1032],["dig",427,889]],"pk":[],"rg":"ทวีปจูเชว่","g":4,"sea":0,"uh":"nlh18","ut":"nlt18","er":""},{"id":"nl19","n":"ภูเขาหมอกเหนือแคว้นฉู่","r":[36000,39000,37999,40999],"b":0.555,"min":19,"mk":"nlm19","bk":"nlb19","cnt":1200,"kit":"m","herb":150,"surf":"w","amb":"high","mus":"w","intro":"ภูเขาที่หมอกคลุมตลอดวัน เส้นทางการค้าระหว่างแคว้นจ้าวกับแคว้นฉู่ผ่านไหล่เขา วานรหมอกเขาซุ่มปล้นกองคาราวานเป็นประจำ","lm":[["ทางคาราวานไหล่เขา",444,457,"ทางหินแคบเลียบหน้าผา มีรอยล้อเกวียนลึก",""],["ศาลาพักคนเดินทาง",1586,563,"ศาลาไม้หลังคามุงจาก มีเตาไฟเก่า",""],["หน้าผาทะเลหมอก",652,1631,"ยืนบนผาเห็นทะเลหมอกขาวสุดตา",""]],"ore":[[1150,1810],[676,803],[1544,955],[612,717],[1313,363],[687,342]],"tr":[["cave",425,620],["dig",346,1494]],"pk":[["ยอดเขาหมอก",1450,560,7,14]],"rg":"ทวีปจูเชว่","g":4,"sea":0,"uh":"nlh19","ut":"nlt19","er":""},{"id":"nl30","n":"ป่าดึกดำบรรพ์แคว้นฉู่","r":[54000,39000,55999,40999],"b":0.83,"min":30,"mk":"nlm30","bk":"nlb30","cnt":1200,"kit":"g","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"ป่าดึกดำบรรพ์ในแคว้นฉู่ แคว้นบำเพ็ญระดับสี่ที่ทุกสำนักเคารพสำนักเมฆฟ้า ต้นไม้สูงจนบังฟ้า เสือดาวป่าดึกดำบรรพ์เป็นอสูรขั้นทารกวิญญาณ","lm":[["ต้นไม้บังฟ้า",424,372,"ต้นไม้สูงจนมองไม่เห็นยอด แสงลอดลงมาเป็นลำ",""],["ซากเรือนพักนักพรต",1531,689,"กระท่อมหินเก่ามีคัมภีร์เปื่อยยุ่ย",""],["น้ำตกม่านมรกต",747,1606,"น้ำตกกว้างเป็นม่านสีเขียวมรกต",""]],"ore":[[480,1196],[1745,1288],[1363,758],[728,866],[306,795],[1409,235]],"tr":[["vine",668,458],["cave",598,1463]],"pk":[],"rg":"ทวีปจูเชว่","g":7,"sea":0,"uh":"nlh30","ut":"nlt30","er":""},{"id":"nl31","n":"หุบเขากระบี่แตก","r":[39000,42000,40999,43999],"b":0.855,"min":31,"mk":"nlm31","bk":"nlb31","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"หุบเขาที่สนามรบโบราณทิ้งกระบี่หักไว้ทั่วพื้นนับหมื่นเล่ม ปราณกระบี่ยังหลงเหลือจนลมพัดแล้วเหมือนเสียงกระบี่ปะทะ หมาป่ากระบี่เหล็กขนแข็งเหมือนใบกระบี่","lm":[["ทุ่งกระบี่หัก",355,402,"กระบี่หักปักดินเต็มหุบเขา สนิมแดงกินครึ่งใบ",""],["กระบี่ปักหิน",1624,614,"กระบี่ใหญ่ปักทะลุก้อนหิน ไม่มีใครดึงออกได้",""],["ช่องลมกระบี่",710,1650,"ช่องเขาที่ลมผ่านแล้วดังเหมือนกระบี่กระทบกัน",""]],"ore":[[709,1535],[1260,1439],[424,148],[1462,1830],[1079,994],[691,1045]],"tr":[["cave",1455,291],["dig",1136,353]],"pk":[["ยอดเขากระบี่แตก",1000,900,7,14]],"rg":"ทวีปจูเชว่","g":7,"sea":0,"uh":"nlh31","ut":"nlt31","er":"metal"},{"id":"nl32","n":"บึงศพเจ็ดสิบลี้","r":[42000,42000,43999,43999],"b":0.88,"min":32,"mk":"nlm32","bk":"nlb32","cnt":1200,"kit":"g","herb":150,"surf":"mud","amb":"lake","mus":"b","intro":"บึงกว้างเจ็ดสิบลี้ที่สำนักศพเคยใช้ฝังศพหลอมเป็นหุ่น ไอยินลอยต่ำเหนือน้ำดำ งูบึงศพตัวซีดขาวว่ายอยู่ใต้น้ำนิ่ง","lm":[["น้ำดำนิ่ง",492,342,"น้ำบึงดำนิ่งไม่มีแม้ระลอก",""],["โลงศพลอยน้ำ",1610,659,"โลงไม้ผุลอยติดกอหญ้า ฝาเปิดว่างเปล่า",""],["เสาหินผนึกศพ",635,1659,"เสาหินมียันต์ผนึกซีดจาง",""]],"ore":[[586,1486],[414,1042],[795,1873],[176,605],[902,1854],[1724,1695]],"tr":[["vine",740,1637],["cave",1435,1432]],"pk":[],"rg":"ทวีปจูเชว่","g":7,"sea":0,"uh":"nlh32","ut":"nlt32","er":""},{"id":"nl33","n":"เทือกเขาเมฆฟ้า","r":[57000,39000,58999,40999],"b":0.905,"min":33,"mk":"nlm33","bk":"nlb33","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เทือกเขาที่ตั้งของสำนักเมฆฟ้าแห่งแคว้นฉู่ บนยอดเขามีรูปปั้นใหญ่ของผู้ฝึกตนผู้หนึ่งที่ทำให้แคว้นระดับห้ายังต้องเกรงใจ นกเมฆฟ้าบินเหนือทะเลเมฆ","lm":[["รูปปั้นบนยอดเขา",431,343,"รูปปั้นหินผู้ฝึกตนยืนมองไกล ทุกสำนักในแคว้นมาคารวะ",""],["ทะเลเมฆ",1603,720,"เมฆขาวเต็มหุบใต้เท้าเหมือนทะเล",""],["สะพานหินข้ามเหว",761,1593,"สะพานหินแคบพาดข้ามเหวลึก",""]],"ore":[[1439,395],[273,1723],[774,1330],[878,988],[356,751],[1253,746]],"tr":[["cave",1744,787],["dig",696,1112]],"pk":[["ยอดเขาเมฆฟ้า",1000,500,8,16]],"rg":"ทวีปจูเชว่","g":7,"sea":0,"uh":"nlh33","ut":"nlt33","er":""},{"id":"nl34","n":"ทะเลทรายเพลิงแดง","r":[54000,42000,55999,43999],"b":0.93,"min":34,"mk":"nlm34","bk":"nlb34","cnt":1200,"kit":"g","herb":150,"surf":"sand","amb":"open","mus":"","intro":"ทะเลทรายสีแดงร้อนระอุ ทรายร้อนจนไข่สุกได้ พายุทรายพัดมาไม่บอกล่วงหน้า เสือดาวทรายเพลิงซ่อนใต้ทรายแล้วพุ่งขึ้นงับ","lm":[["เนินทรายร้องเพลง",367,356,"เนินทรายที่ลมพัดแล้วดังหึ่งเหมือนคนร้องเพลง",""],["โอเอซิสต้นอินทผลัม",1597,620,"บ่อน้ำเล็กล้อมด้วยต้นอินทผลัม",""],["ซากกองคาราวาน",645,1643,"เกวียนฝังทรายครึ่งคัน กระดูกอูฐกระจัดกระจาย",""]],"ore":[[1641,1660],[1048,1426],[1307,1333],[1765,1499],[1167,1520],[1813,1314]],"tr":[["dig",515,902],["dig",1382,1513]],"pk":[],"rg":"ทวีปจูเชว่","g":7,"sea":0,"uh":"nlh34","ut":"nlt34","er":""},{"id":"nl35","n":"ทุ่งน้ำแข็งเหนือสุด","r":[30000,39000,31999,40999],"b":0.955,"min":35,"mk":"nlm35","bk":"nlb35","cnt":1200,"kit":"g","herb":150,"surf":"หิมะ","amb":"high","mus":"w","intro":"ทุ่งน้ำแข็งสุดขอบเหนือของทวีปจูเชว่ ลมหนาวบาดผิว หิมะไม่เคยละลาย หมีน้ำแข็งเหนือสุดล่าอยู่ใต้พายุหิมะ","lm":[["ทุ่งน้ำแข็งไร้ขอบ",403,412,"น้ำแข็งเรียบเป็นกระจกสุดสายตา",""],["ภูเขาน้ำแข็งเอียง",1591,684,"ภูเขาน้ำแข็งเอียงเหมือนจะล้ม",""],["ขอบฟ้ารุ่งสางเหนือสุด",738,1540,"ยามรุ่งสางแสงสีชมพูทองทาทั่วน้ำแข็ง นกหิมะร้องรับ","dawn"]],"ore":[[1076,1221],[1734,1872],[1830,273],[940,839],[1400,295],[1383,490]],"tr":[["cave",1770,756],["dig",399,620]],"pk":[["ภูเขาน้ำแข็งเอียง",1200,800,8,15]],"rg":"ทวีปจูเชว่","g":8,"sea":0,"uh":"nlh35","ut":"nlt35","er":""},{"id":"nl36","n":"ป่าไผ่ผีร้อง","r":[33000,39000,34999,40999],"b":0.98,"min":36,"mk":"nlm36","bk":"nlb36","cnt":1200,"kit":"g","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"ป่าไผ่ที่ลมพัดแล้วเหมือนเสียงคนร้องไห้ ชาวบ้านไม่กล้าเข้าตอนกลางคืน จิ้งจอกผีป่าไผ่หลอกล่อนักเดินทางให้หลงทาง","lm":[["ไผ่ร้องไห้",439,441,"ลำไผ่มีรูที่ลมผ่านแล้วเป็นเสียงสะอื้น",""],["ศาลเจ้าร้างกลางไผ่",1596,639,"ศาลเล็กไร้เทพ มีธูปเก่าปักกระถาง",""],["ทางวนไม่รู้จบ",722,1647,"ทางเดินที่วนกลับมาที่เดิมทั้งที่เดินตรงไป",""]],"ore":[[869,406],[1236,1055],[1484,903],[1736,1655],[869,1561],[1279,350]],"tr":[["vine",556,487],["dig",365,539]],"pk":[],"rg":"ทวีปจูเชว่","g":8,"sea":0,"uh":"nlh36","ut":"nlt36","er":""},{"id":"nl37","n":"หุบเขาวิญญาณหลอม","r":[30000,42000,31999,43999],"b":1.005,"min":37,"mk":"nlm37","bk":"nlb37","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"หุบเขาเก่าของสำนักหลอมวิญญาณ หนึ่งในหกสำนักแรกที่แตกออกเป็นแคว้นระดับห้า ไอวิญญาณยังวนอยู่เหนือหุบ หมาป่าที่นี่กินไอวิญญาณจนตาเรืองแสงฟ้า","lm":[["ธงหลอมวิญญาณ",457,395,"ธงดำปักรอบหุบ ลายผนึกยังเรืองแสง",""],["หม้อหลอมวิญญาณแตก",1560,624,"หม้อทองแดงยักษ์แตกครึ่ง ข้างในว่างเปล่า",""],["หุบเหวเสียงกระซิบ",650,1687,"ยืนริมเหวได้ยินเสียงกระซิบไม่รู้ที่มา",""]],"ore":[[1829,921],[194,684],[1797,137],[401,1667],[1660,1471],[266,181]],"tr":[["cave",1197,211],["dig",627,1559]],"pk":[["ยอดหุบวิญญาณ",1450,560,8,15]],"rg":"ทวีปจูเชว่","g":8,"sea":0,"uh":"nlh37","ut":"nlt37","er":""},{"id":"nl38","n":"ภูเขาทะลวงฟ้า","r":[33000,42000,34999,43999],"b":1.03,"min":38,"mk":"nlm38","bk":"nlb38","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"ภูเขาสูงที่ยอดแทงทะลุชั้นเมฆ ชาวจูเชว่เชื่อว่าเป็นเสาค้ำฟ้า วานรทะลวงฟ้าปีนขึ้นลงหน้าผาตั้งฉากได้คล่อง","lm":[["หน้าผาตั้งฉาก",486,355,"หน้าผาหินเรียบตั้งฉากสูงหลายร้อยวา",""],["ถ้ำลมหายใจภูเขา",1509,645,"ถ้ำที่ลมเข้าออกเป็นจังหวะเหมือนภูเขาหายใจ",""],["ลานยอดเหนือเมฆ",674,1647,"ลานหินเหนือชั้นเมฆ ฟ้าสีครามเข้ม",""]],"ore":[[1065,981],[1059,1190],[1367,1870],[1056,1583],[958,1720],[1606,760]],"tr":[["cave",1601,1633],["dig",1301,364]],"pk":[["ยอดทะลวงฟ้า",1450,560,9,17]],"rg":"ทวีปจูเชว่","g":8,"sea":0,"uh":"nlh38","ut":"nlt38","er":"earth"},{"id":"nl39","n":"ขอบนอกทะเลมาร","r":[36000,45000,37999,46999],"b":1.055,"min":39,"mk":"nlm39","bk":"nlb39","cnt":1200,"kit":"g","herb":150,"surf":"mud","amb":"lake","mus":"","intro":"ขอบนอกของทะเลมาร แอ่งยักษ์ที่หมอกยินหนาจนเสื้อผ้าเปียกชื้น ที่นี่ทรัพยากรน้อย ผู้ฝึกตนส่วนใหญ่ไปอยู่ชั้นกลาง งูยินทะเลมารเลื้อยในหมอก","lm":[["หมอกยินหนาทึบ",434,306,"หมอกเย็นชื้นติดผิว มองเห็นไม่ถึงสิบก้าว",""],["ทางลงแอ่งทะเลมาร",1504,615,"ทางลาดลงสู่ความมืด ยิ่งลงยิ่งหนาว",""],["เสาเขตแดนทะเลมาร",746,1553,"เสาหินดำบอกเขตแดน มีชื่อสิบนครทะเลมาร",""]],"ore":[[1194,1569],[1737,557],[1518,967],[122,1742],[1838,747],[1674,128]],"tr":[["vine",1284,810],["cave",1500,925]],"pk":[],"rg":"ทวีปจูเชว่","g":8,"sea":0,"uh":"nlh39","ut":"nlt39","er":""},{"id":"nl40","n":"หุบเหวหมอกยิน","r":[30000,45000,31999,46999],"b":1.08,"min":40,"mk":"nlm40","bk":"nlb40","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"หุบเหวชั้นกลางของทะเลมาร ยิ่งลึกไอยินยิ่งหนา ผู้มีอำนาจแห่งทะเลมารล้วนอยู่ชั้นนี้ หมาป่าหมอกยินลึกเป็นอสูรขั้นเทพแปลงกาย","lm":[["หน้าผาไร้ก้น",489,305,"หน้าผามองลงไปไม่เห็นก้นเหว",""],["สะพานโซ่เหล็ก",1552,700,"สะพานโซ่เหล็กพาดข้ามเหว ลมแกว่งไปมา",""],["ถ้ำพำนักร้างผู้อาวุโส",759,1656,"ถ้ำพำนักที่ค่ายกลป้องกันพังแล้ว",""]],"ore":[[1541,1582],[486,1568],[1227,1350],[510,1686],[475,1373],[1670,1091]],"tr":[["cave",1147,1079],["dig",356,1606]],"pk":[["ยอดผาหมอกยิน",1000,800,9,17]],"rg":"ทวีปจูเชว่","g":9,"sea":0,"uh":"nlh40","ut":"nlt40","er":"dark"},{"id":"nl41","n":"ซากเมืองโบราณทะเลมาร","r":[39000,45000,40999,46999],"b":1.105,"min":41,"mk":"nlm41","bk":"nlb41","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"open","mus":"w","intro":"ซากเมืองหนึ่งในสิบนครทะเลมารที่ถูกเผ่าเซียนถูกทอดทิ้งบุกทำลาย กำแพงพังทลาย หมีศิลายึดซากเมืองเป็นรัง","lm":[["ประตูเมืองพัง",482,311,"ประตูหินยักษ์พังครึ่งบาน มีรอยฝ่ามือใหญ่",""],["ตลาดร้าง",1524,583,"แผงร้านค้าหินเรียงรายว่างเปล่า",""],["หอคอยเอียง",656,1586,"หอคอยหินเอียงจะล้ม ยอดหอยังมีระฆัง",""]],"ore":[[485,1358],[399,1440],[1439,1316],[1404,337],[840,330],[477,1717]],"tr":[["cave",1634,1124],["dig",1567,1278]],"pk":[],"rg":"ทวีปจูเชว่","g":9,"sea":0,"uh":"nlh41","ut":"nlt41","er":""},{"id":"nl42","n":"ดาวแตกกระจัดกระจาย","r":[42000,45000,43999,46999],"b":1.13,"min":42,"mk":"nlm42","bk":"nlb42","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"เขตดาวแตกกระจัดกระจายในทะเลมาร หินดาวลอยกลางอากาศเป็นเกาะเล็กๆ ว่ากันว่ามีผู้ฝึกตนผู้หนึ่งหลับใหลอยู่ใต้นั้นเพื่อแลกกับผลึกดาวบำเพ็ญ","lm":[["หินดาวลอยฟ้า",377,317,"ก้อนหินใหญ่ลอยนิ่งกลางอากาศไม่ตก",""],["ผลึกดาวแตก",1528,623,"เศษผลึกสีครามเรืองแสงเกลื่อนพื้น",""],["หลุมหลับใหล",664,1561,"หลุมลึกมีค่ายกลผนึกแน่นหนา",""]],"ore":[[1389,938],[613,1621],[230,628],[781,1177],[1176,645],[298,1365]],"tr":[["cave",1179,682],["dig",798,391]],"pk":[["หินดาวลอยสูงสุด",1450,560,9,18]],"rg":"ทวีปจูเชว่","g":9,"sea":0,"uh":"nlh42","ut":"nlt42","er":""},{"id":"nl43","n":"เชิงเขาจูเชว่","r":[48000,42000,49999,43999],"b":1.155,"min":43,"mk":"nlm43","bk":"nlb43","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"เชิงเขาจูเชว่ ศูนย์กลางควบคุมดาวจูเชว่ที่จูเชว่รุ่นแรกสร้างไว้ ทางเข้าสุสานจูเชว่อยู่ในภูเขานี้ แต่ยังเข้าไม่ได้ในตอนนี้ สิงโตเพลิงเฝ้าทางขึ้นเขา","lm":[["ทางขึ้นเขาจูเชว่",375,367,"ทางหินแดงคดเคี้ยวขึ้นเขา มีด่านตรวจร้าง",""],["ผนึกทางเข้าสุสาน",1630,656,"ผนังหินมีค่ายกลผนึกใหญ่ ปราณร้อนแผ่ออกมา",""],["ลานเปลวไฟนิรันดร์",717,1582,"ลานหินที่มีเปลวไฟลุกไม่ดับ",""]],"ore":[[1309,184],[919,550],[1590,487],[1544,596],[410,532],[469,630]],"tr":[["cave",1254,758],["dig",471,753]],"pk":[["ไหล่เขาจูเชว่",1000,700,9,17]],"rg":"ทวีปจูเชว่","g":9,"sea":0,"uh":"nlh43","ut":"nlt43","er":""},{"id":"nl44","n":"ป่าเพลิงวิหคชาด","r":[51000,42000,52999,43999],"b":1.18,"min":44,"mk":"nlm44","bk":"nlb44","cnt":1200,"kit":"g","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"ป่าที่ต้นไม้ใบแดงเหมือนเปลวไฟทั้งปี ปราณไฟของเขาจูเชว่ไหลลงมาหล่อเลี้ยง วิหคชาดป่าเพลิงขนแดงสด บินแล้วทิ้งประกายไฟไว้กลางอากาศ","lm":[["ต้นไม้ใบเพลิง",412,334,"ใบไม้แดงสดเหมือนลุกไหม้แต่ไม่มีควัน",""],["ธารน้ำอุ่น",1627,683,"ลำธารน้ำอุ่นไหลผ่านป่าแดง ไอน้ำลอยบาง",""],["รังวิหคชาด",655,1603,"รังกิ่งไม้ไหม้ดำบนต้นไม้สูงสุด",""]],"ore":[[314,918],[500,1475],[1739,1769],[1550,988],[1657,411],[603,257]],"tr":[["vine",560,1175],["cave",342,523]],"pk":[],"rg":"ทวีปจูเชว่","g":9,"sea":0,"uh":"nlh44","ut":"nlt44","er":""},{"id":"nl45","n":"ทุ่งดาวตกเพลิงทอง","r":[57000,42000,58999,43999],"b":1.205,"min":45,"mk":"nlm45","bk":"nlb45","cnt":1200,"kit":"g","herb":150,"surf":"f","amb":"open","mus":"","intro":"ทุ่งกว้างที่ดาวตกลงบ่อยที่สุดในจูเชว่ หญ้าเป็นสีทองเพราะเศษดาว เสือดาวดาวตกทองวิ่งเร็วจนเห็นเป็นแสงทองพาดทุ่ง","lm":[["หลุมดาวตกใหม่",498,360,"หลุมที่ยังร้อนจากดาวตกเมื่อคืน",""],["หญ้าทองเศษดาว",1519,595,"หญ้าสีทองเรืองแสงจางๆ ยามค่ำ",""],["เนินชมรุ่งทุ่งทอง",780,1609,"เนินสูงกลางทุ่ง ยามเช้าทุ่งทองสะท้อนตะวัน นกร้องทั้งทุ่ง","dawn"]],"ore":[[485,840],[737,682],[558,861],[785,1243],[491,1266],[690,1018]],"tr":[["dig",795,1473],["dig",426,351]],"pk":[],"rg":"ทวีปจูเชว่","g":10,"sea":0,"uh":"nlh45","ut":"nlt45","er":""},{"id":"nl46","n":"หน้าผาสุสานจูเชว่","r":[45000,45000,46999,46999],"b":1.23,"min":46,"mk":"nlm46","bk":"nlb46","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"หน้าผาด้านหลังภูเขาจูเชว่ ใต้ผาคือสุสานจูเชว่ที่ถูกล้อมด้วยพลังผลึกดาวบำเพ็ญ ไม่มีทางเข้าออกนอกจากประตูบนเขา วานรผาสุสานเฝ้าอยู่ไม่ยอมให้ใครเข้าใกล้","lm":[["หน้าผาผนึก",469,424,"หน้าผามียันต์สลักนับหมื่นตัว",""],["รอยแยกปราณผลึกดาว",1587,666,"รอยแยกหินที่ปราณสีครามรั่วออกมา",""],["รูปสลักจูเชว่",718,1596,"รูปสลักนกเพลิงกางปีกกลางผา",""]],"ore":[[1481,950],[782,712],[520,1587],[1708,560],[763,1777],[440,224]],"tr":[["cave",612,412],["dig",758,1262]],"pk":[["ยอดผาสุสาน",1450,560,9,17]],"rg":"ทวีปจูเชว่","g":10,"sea":0,"uh":"nlh46","ut":"nlt46","er":""},{"id":"nl47","n":"ธารลาวาใต้พิภพ","r":[48000,45000,49999,46999],"b":1.255,"min":47,"mk":"nlm47","bk":"nlb47","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"ธารลาวาที่ไหลออกจากใต้พิภพของดาวจูเชว่ ความร้อนบิดอากาศจนภาพตรงหน้าสั่น สิงโตลาวาใต้พิภพว่ายในลาวาราวกับน้ำ","lm":[["ธารลาวาเรืองแดง",452,332,"ลาวาสีส้มแดงไหลช้าๆ เป็นสาย",""],["สะพานหินลอยลาวา",1489,718,"หินดำแข็งพาดข้ามธารลาวา",""],["ถ้ำผลึกไฟ",663,1616,"ถ้ำผนังผลึกแดงสะท้อนแสงลาวา",""]],"ore":[[192,281],[1405,819],[748,1683],[1262,130],[359,897],[1197,1157]],"tr":[["cave",1463,509],["dig",1081,327]],"pk":[["ปากปล่องพิภพ",1450,560,9,17]],"rg":"ทวีปจูเชว่","g":10,"sea":0,"uh":"nlh47","ut":"nlt47","er":""},{"id":"nl48","n":"ลานศิลาเทพโบราณ","r":[54000,45000,55999,46999],"b":1.28,"min":48,"mk":"nlm48","bk":"nlb48","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"open","mus":"","intro":"ลานศิลาขอบนอกของดินแดนเทพโบราณ ศิลาทุกก้อนสลักลายที่ไม่มีใครอ่านออก ปราณเทพโบราณกดทับจนหายใจหนัก หมีศิลาเทพโบราณนอนนิ่งเหมือนก้อนหินจนกว่าจะมีคนเข้าใกล้","lm":[["ศิลาจารึกเทพ",383,374,"ศิลาสูงสลักอักษรโบราณ อ่านแล้วตาพร่า",""],["รอยเท้ายักษ์",1530,583,"รอยเท้ายาวสิบวาบนลานหิน",""],["ประตูหินปิดตาย",722,1633,"ประตูหินใหญ่ที่ไม่มีช่องเปิด เป็นทางสู่ดินแดนเทพโบราณในอนาคต",""]],"ore":[[1273,403],[194,1762],[366,1035],[1087,1188],[657,471],[1833,1674]],"tr":[["cave",1064,662],["dig",1208,1384]],"pk":[],"rg":"ทวีปจูเชว่","g":10,"sea":0,"uh":"nlh48","ut":"nlt48","er":""},{"id":"nl49","n":"ยอดผาฟ้าเหนือเมฆ","r":[57000,45000,58999,46999],"b":1.3,"min":49,"mk":"nlm49","bk":"nlb49","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"high","mus":"w","intro":"ยอดผาสูงที่สุดของทวีปจูเชว่ อยู่เหนือเมฆทุกชั้น ฟ้ารอบตัวเป็นสีครามเข้มจนเห็นดาวกลางวัน ขีดสุดที่ผู้ฝึกตนขั้นเทพแปลงกายมาถึงได้ ชาวที่นี่บอกว่าเหนือขึ้นไปคือหนทางสู่ขั้นที่สูงกว่า","lm":[["ขอบผาเหนือเมฆ",360,406,"ยืนริมผามองลงไปเห็นเมฆเป็นทะเลขาว",""],["ดาวกลางวัน",1599,561,"ฟ้าครามเข้มจนเห็นดาวแม้ตอนเที่ยง",""],["ลานรับอสนี",689,1565,"ลานหินที่ถูกฟ้าผ่าจนเป็นแก้วทั้งลาน",""]],"ore":[[1263,624],[1185,1740],[505,1052],[1506,1749],[1267,1226],[798,1753]],"tr":[["cave",511,1391],["dig",1741,1025]],"pk":[["ยอดผาฟ้า",1450,560,9,18]],"rg":"ทวีปจูเชว่","g":10,"sea":0,"uh":"nlh49","ut":"nlt49","er":""},{"id":"nl50","n":"ทุ่งรอยร้าวนภา","r":[30000,48000,31999,49999],"b":1.3,"min":50,"mk":"nlm50","bk":"nlb50","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"open","mus":"w","intro":"ทุ่งหญ้าสีเทาขอบใต้ของทวีปจูเชว่ ฟ้าเหนือทุ่งมีรอยร้าวสีดำพาดยาวไปสุดสายตา ปราณความว่างเปล่ารั่วลงมาเป็นสายบางๆ เหมือนหมอก ที่นี่คือที่แรกที่ผู้ฝึกตนขั้นหลอมความว่างเปล่ามายืนได้โดยไม่ถูกปราณนี้กัดกร่อนร่าง","lm":[["รอยร้าวบนฟ้า",425,424,"รอยแยกสีดำบนฟ้า ขอบรอยสั่นไหวเหมือนผิวน้ำ ฟังดีๆ ได้ยินเสียงลมดูดเข้าไปข้างใน",""],["หญ้าสีเทาไร้เงา",1493,664,"หญ้าทั้งทุ่งเป็นสีเทาและไม่มีเงาแม้ตอนเที่ยง",""],["เนินชมรุ่งรอยแยก",740,1593,"ยามเช้าแสงตะวันลอดผ่านรอยแยกเป็นลำแสงสีม่วง นกร้องรับแสงแรก","dawn"]],"ore":[[1380,692],[1580,832],[1112,1094],[285,739],[948,1716],[1160,1091]],"tr":[["dig",1241,840],["cave",755,1457]],"pk":[],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh50","ut":"nlt50","er":""},{"id":"nl51","n":"ทะเลสาบสะท้อนมิติ","r":[33000,48000,34999,49999],"b":1.3,"min":51,"mk":"nlm51","bk":"nlb51","cnt":1200,"kit":"g","herb":150,"surf":"mud","amb":"lake","mus":"","intro":"ทะเลสาบน้ำนิ่งสนิทจนเป็นกระจก แต่ภาพที่สะท้อนไม่ตรงกับของจริง บางครั้งเห็นตัวเองยืนอยู่อีกที่หนึ่ง เพราะมิติตรงนี้ซ้อนกันสองชั้น งูเงามิติอาศัยอยู่ระหว่างสองชั้นนั้น","lm":[["ผิวน้ำกระจกมิติ",450,319,"ผิวน้ำเรียบไม่มีระลอก ภาพสะท้อนขยับช้ากว่าของจริงครึ่งจังหวะ",""],["เกาะกลางที่มีสองเกาะ",1494,596,"มองจากฝั่งเห็นเกาะกลางทะเลสาบสองเกาะ เดินไปถึงมีเพียงเกาะเดียว",""],["โคลนริมสาบเรืองแสง",669,1599,"โคลนริมน้ำมีแสงสีครามจางๆ ทุกที่ที่เหยียบ",""]],"ore":[[629,576],[941,1419],[1577,1230],[959,1215],[761,1279],[342,305]],"tr":[["dig",872,1325],["vine",773,1021]],"pk":[],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh51","ut":"nlt51","er":""},{"id":"nl52","n":"ป่าหินลอยฟ้า","r":[36000,48000,37999,49999],"b":1.3,"min":52,"mk":"nlm52","bk":"nlb52","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"ป่าที่หินก้อนใหญ่เท่าบ้านลอยค้างอยู่กลางอากาศ เพราะแรงดึงของแผ่นดินถูกรอยแยกนภาดูดไปครึ่งหนึ่ง รากไม้ห้อยลงจากหินลอยเป็นม่าน วานรหินลอยกระโดดข้ามหินก้อนหนึ่งไปอีกก้อนเหมือนเดินบนพื้น","lm":[["หินลอยเท่าภูเขา",423,422,"หินก้อนใหญ่ที่สุดลอยต่ำจนเกือบแตะยอดไม้ มีน้ำตกไหลลงจากขอบหิน",""],["ม่านรากไม้ห้อยฟ้า",1505,682,"รากไม้ยาวหลายสิบวาห้อยลงจากหินลอย แกว่งตามลม",""],["ลานหินที่ร่วงลงมา",726,1597,"ลานหินแตกกระจาย จุดที่หินลอยเคยร่วงลงมาตอนรอยแยกปิดชั่วคราว",""]],"ore":[[447,325],[889,166],[461,1127],[1871,379],[1723,1025],[1620,1548]],"tr":[["cave",1487,721],["vine",1147,1042]],"pk":[["หินลอยเท่าภูเขา",1450,560,9,18]],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh52","ut":"nlt52","er":""},{"id":"nl53","n":"หุบเขาใบมีดมิติ","r":[39000,48000,40999,49999],"b":1.3,"min":53,"mk":"nlm53","bk":"nlb53","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"หุบเขาแคบที่รอยแยกนภาต่ำลงมาจนแตะพื้น อากาศในหุบมีใบมีดมิติล่องลอยมองไม่เห็น ผู้ที่เดินไม่ระวังจะถูกเฉือนเป็นแผลยาวโดยไม่รู้ตัว เสือดาวใบมีดมิติเกิดและโตในหุบนี้ ร่างกายจึงแข็งเหมือนเหล็กที่ถูกขัดด้วยใบมีดทุกวัน","lm":[["ผนังหุบรอยเฉือน",412,456,"ผนังหินทั้งสองข้างมีรอยเฉือนเรียบกริบเหมือนถูกตัดด้วยกระบี่ยักษ์",""],["ซากผู้ฝึกตนที่ถูกเฉือน",1508,646,"ชุดคลุมขาดเป็นริ้วกองอยู่ข้างทาง เจ้าของไม่เหลือแม้กระดูก",""],["ทางเดินแคบใต้รอยแยก",751,1572,"ทางแคบที่ลมพัดแรง เสียงหวีดของใบมีดมิติดังเป็นระยะ",""]],"ore":[[1664,826],[1864,1784],[1089,1487],[918,405],[166,1536],[333,914]],"tr":[["cave",1180,1702],["dig",599,781]],"pk":[["สันหุบใบมีด",1400,600,9,17]],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh53","ut":"nlt53","er":""},{"id":"nl54","n":"ที่ราบเพลิงนอกฟ้า","r":[42000,48000,43999,49999],"b":1.3,"min":54,"mk":"nlm54","bk":"nlb54","cnt":1200,"kit":"g","herb":150,"surf":"f","amb":"open","mus":"","intro":"ที่ราบไหม้เกรียมที่ไฟจากนอกดาวไหลผ่านรอยแยกลงมา ไฟนี้ไม่ใช่ไฟของดาวจูเชว่ สีขาวและไม่มีควัน วิหคเพลิงนอกฟ้าเป็นลูกหลานวิหคชาดป่าเพลิงที่บินขึ้นไปกินไฟนอกฟ้าแล้วไม่ยอมกลับลงมาอีก","lm":[["หลุมเพลิงขาว",388,358,"หลุมกว้างที่ไฟสีขาวลุกอยู่ไม่ดับ ร้อนจนอากาศบิด",""],["ทุ่งเถ้าเงิน",1628,593,"เถ้าสีเงินละเอียดปลิวเป็นริ้วตามลม",""],["ขอบฟ้าเพลิงรุ่งอรุณ",688,1599,"ยามเช้าฟ้าทางตะวันออกเป็นสีขาวเพลิงก่อนตะวันขึ้น","dawn"]],"ore":[[199,1303],[247,413],[148,1369],[671,203],[1655,844],[365,1010]],"tr":[["dig",841,1423],["dig",1288,1782]],"pk":[],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh54","ut":"nlt54","er":""},{"id":"nl55","n":"ธารน้ำแข็งกาลเวลาหยุด","r":[45000,48000,46999,49999],"b":1.3,"min":55,"mk":"nlm55","bk":"nlb55","cnt":1200,"kit":"g","herb":150,"surf":"หิมะ","amb":"high","mus":"w","intro":"ธารน้ำแข็งที่หยุดไหลมาหมื่นปี ในน้ำแข็งมีปลา นก และผู้ฝึกตนถูกผนึกค้างท่าเดิม เพราะรอยแยกนภาเหนือธารนี้ดูดเวลาออกไปด้วย หมีน้ำแข็งความว่างหลับครั้งละร้อยปีแล้วตื่นขึ้นมาโดยไม่แก่ลงเลย","lm":[["ผู้ฝึกตนในน้ำแข็ง",479,413,"ร่างผู้ฝึกตนสวมชุดโบราณยืนค้างในก้อนน้ำแข็งใส มือยังถือกระบี่",""],["น้ำตกแข็งกลางอากาศ",1527,646,"น้ำตกที่แข็งค้างกลางทาง ละอองน้ำยังลอยนิ่งอยู่รอบสาย",""],["ถ้ำหมีหลับร้อยปี",736,1576,"ถ้ำน้ำแข็งลึกที่มีรอยหมียักษ์นอนกดพื้นจนเป็นแอ่ง",""]],"ore":[[1711,1063],[350,1293],[596,530],[459,422],[1817,548],[1479,1492]],"tr":[["cave",1380,1293],["dig",1046,1087]],"pk":[["สันธารน้ำแข็ง",1450,560,9,18]],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh55","ut":"nlt55","er":""},{"id":"nl56","n":"ทุ่งอสนีแตกฟ้า","r":[48000,48000,49999,49999],"b":1.3,"min":56,"mk":"nlm56","bk":"nlb56","cnt":1200,"kit":"g","herb":150,"surf":"w","amb":"open","mus":"w","intro":"ทุ่งที่ทัณฑ์สายฟ้าของผู้ฝึกตนขั้นหลอมความว่างเปล่านับพันคนเคยตกลงมา เศษสายฟ้ายังฝังอยู่ในดินและปะทุขึ้นมาเป็นระยะ กิเลนอสนีแตกฟ้ากินเศษทัณฑ์สายฟ้าเป็นอาหาร จึงไม่กลัวฟ้าผ่า ผู้ฝึกตนมักมารับทัณฑ์ที่นี่เพราะเชื่อว่าโชคดี","lm":[["หลุมทัณฑ์โบราณ",439,309,"หลุมแก้วหลอมเรียงกันเป็นร้อยหลุม จุดที่ทัณฑ์สายฟ้าเคยลง",""],["ดินเศษอสนี",1483,601,"ดินที่มีประกายฟ้าวิ่งผ่านใต้ผิว เหยียบแล้วขนลุก",""],["เสาหินรับฟ้า",686,1613,"เสาหินสูงที่ถูกฟ้าผ่าจนดำ ยอดเสายังมีไฟฟ้าวิ่งวน",""]],"ore":[[1137,557],[842,1126],[1229,1864],[1755,1646],[1052,1158],[1345,1831]],"tr":[["dig",1621,1738],["cave",1492,1494]],"pk":[],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh56","ut":"nlt56","er":""},{"id":"nl57","n":"ป่าใยดาวกลืนแสง","r":[51000,48000,52999,49999],"b":1.3,"min":57,"mk":"nlm57","bk":"nlb57","cnt":1200,"kit":"g","herb":150,"surf":"b","amb":"forest","mus":"b","intro":"ป่าทึบที่ใยแมงมุมขึงเต็มทุกต้นไม้จนแสงลอดลงมาไม่ได้ ใยแต่ละเส้นกลืนแสงดาวไว้ข้างใน กลางคืนป่าจึงเรืองแสงเหมือนท้องฟ้า แมงมุมใยดาวกลืนแสงเป็นสายเลือดที่สืบมาจากแมงมุมเงามืดไร้แสงของทวีปรอบนอก ที่ข้ามมาตามรอยแยกนภาเมื่อหลายพันปีก่อน","lm":[["ม่านใยดาว",455,440,"ใยแมงมุมขึงเป็นม่านกว้าง มีจุดแสงเหมือนดาวติดอยู่ทั่วผืน",""],["ต้นไม้ห่อใย",1497,580,"ต้นไม้ใหญ่ถูกใยห่อทั้งต้นเหมือนรังไหม",""],["ซากเหยื่อในรังใย",678,1670,"ห่อใยที่มีรูปร่างสัตว์อสูรขนาดใหญ่ แห้งจนเหลือแต่เปลือก",""]],"ore":[[1612,148],[548,1084],[1311,1879],[285,839],[1532,1865],[429,1312]],"tr":[["vine",1473,1585],["cave",1588,1335]],"pk":[],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh57","ut":"nlt57","er":""},{"id":"nl58","n":"ซากดาวแตกลอยฟ้า","r":[54000,48000,55999,49999],"b":1.3,"min":58,"mk":"nlm58","bk":"nlb58","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"ซากดาวบำเพ็ญดวงเล็กที่แตกแล้วลอยค้างอยู่เหนือรอยแยกนภา เศษดาวเป็นเกาะลอยนับร้อยก้อน มังกรเกล็ดดาวแตกเกิดจากไข่ที่ฟักในซากดาว เกล็ดของมันคือเศษผิวดาว ตำนานเล่าว่าพญามังกรตัวแรกกลืนแก่นของดาวดวงนี้จนดาวแตก","lm":[["แก่นดาวที่ถูกกลืน",463,323,"หลุมกลวงกลางซากดาว ขอบหลุมมีรอยฟันมังกรขนาดมหึมา",""],["เกาะเศษดาวลอย",1481,595,"เศษดาวลอยเรียงเป็นทางยาวเหมือนสะพาน",""],["รังไข่มังกรดาว",698,1633,"แอ่งหินที่มีเปลือกไข่มังกรแตกเกลื่อน เปลือกแข็งเหมือนเหล็ก",""]],"ore":[[317,411],[157,400],[534,1293],[1746,568],[1871,1517],[359,1324]],"tr":[["cave",1737,1401],["dig",285,1219]],"pk":[["ยอดซากดาว",1450,560,9,18]],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh58","ut":"nlt58","er":""},{"id":"nl59","n":"ประตูผนึกเขาจูเชว่","r":[57000,48000,58999,49999],"b":1.3,"min":59,"mk":"nlm59","bk":"nlb59","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"ด้านใต้สุดของภูเขาจูเชว่ ประตูหินสูงเสียดฟ้าที่จูเชว่รุ่นแรกผนึกไว้ เบื้องหลังประตูคือทางลงสุสานจูเชว่ ประตูนี้เปิดให้เฉพาะผู้ที่ผ่านทัณฑ์หลอมความว่างเปล่ามาแล้วเท่านั้น วิหคอัคนีเฝ้าผนึกบินวนรอบประตูมาตั้งแต่วันที่ประตูถูกปิด","lm":[["ประตูผนึกสุสาน",358,409,"ประตูหินดำสูงร้อยวา สลักยันต์ชาดนับแสนตัว ยันต์เรืองแสงทุกครั้งที่มีคนเข้าใกล้",""],["รูปสลักจูเชว่รุ่นแรก",1498,602,"รูปสลักชายชราถือพัดขนนกเพลิง ยืนเฝ้าประตูทางซ้าย",""],["ลานคุกเข่าผู้แสวงหา",758,1667,"ลานหินที่มีรอยเข่านับพันคู่ ผู้ที่มาขอเข้าสุสานแต่ไม่ได้เข้า",""]],"ore":[[293,659],[1755,728],[936,424],[1744,1510],[500,1660],[1747,676]],"tr":[["cave",1520,1597],["dig",1544,933]],"pk":[["ยอดประตูผนึก",1450,560,9,18]],"rg":"แดนรอยแยกนภา","g":10,"sea":0,"uh":"nlh59","ut":"nlt59","er":""},{"id":"nlc_hub","n":"เมืองดาวสวรรค์","r":[42000,33000,43999,34999],"b":0.12,"min":0,"city":1,"shops":["herb_3","smith_3","armor_3","talman_1"],"surf":"street","amb":"market","mus":"","intro":"เมืองที่ใหญ่ที่สุดของทะเลดาวกระจาย ตั้งอยู่บนเกาะยักษ์กลางทะเล ตึกรามเรียงเป็นชั้นจากตีนเขาถึงยอดเขา ไม่มีที่ว่างแม้แต่ช่องเดียว วังดาราปกครองทั้งทะเลดาวจากที่นี่ องครักษ์วังดาราอยู่ทุกหัวมุม เมืองจึงสงบ ผู้ฝึกตนจากทุกเกาะมาค้าขายแก่นอสูรที่นี่","lm":[["วังดารายอดเขา",690,752,"วังหินขาวบนยอดเขากลางเมือง ผู้ปกครองทะเลดาวพำนักอยู่ข้างบน",""],["ถนนชั้นที่สามสิบเก้า",1194,649,"ถนนหินขั้นบันไดเรียงบ้านพักให้เช่า เงียบสงบเหมาะเก็บตัวฝึก",""],["ท่าเรือเหาะดาวสวรรค์",924,1335,"ท่าหินยื่นลงทะเล เรือเหาะจากทุกเกาะจอดเรียงนับร้อยลำ",""],["ลานค่ายกลเคลื่อนย้ายร้าง",1485,1190,"ลานหินมีค่ายกลเคลื่อนย้ายสู่เกาะอสูรที่ถูกทำลายไปแล้ว",""],["หอสังเกตดาว",1114,1564,"หอคอยสูงที่นักพรตวังดาราขึ้นไปดูดาวทุกคืน",""]],"ore":[],"tr":[["dig",505,413]],"pk":[],"rg":"ทะเลดาวกระจาย","g":0,"sea":1,"hub":1,"gate":1},{"id":"nlc_stal","n":"เกาะดาวแกร่ง","r":[36000,30000,37999,31999],"b":0.12,"min":0,"city":1,"shops":["herb_1","smith_1","armor_1"],"surf":"street","amb":"market","mus":"","intro":"หนึ่งในยี่สิบสี่เกาะดาวชั้นนอกที่ขึ้นตรงต่อเมืองดาวสวรรค์ เจ้าเกาะได้ตำแหน่งจากการประลองร้อยปีของวังดารา ตลาดบนเกาะคึกคัก พ่อค้าเรือเหาะแวะเติมเสบียงก่อนข้ามทะเล","lm":[["ลานประลองร้อยปี",705,808,"ลานหินกลมกว้าง ใช้ประลองชิงตำแหน่งเจ้าเกาะทุกร้อยปี",""],["ตลาดท่าเรือ",1236,709,"แผงค้าเรียงริมท่า ขายแผนที่ทะเลและเสบียงเดินเรือ",""],["จวนเจ้าเกาะ",945,1313,"จวนหลังคากระเบื้องครามบนเนินสูงสุดของเกาะ",""]],"ore":[],"tr":[["dig",1115,340]],"pk":[],"rg":"ทะเลดาวกระจาย","g":0,"sea":1,"hub":0,"gate":0},{"id":"nlc_raft","n":"ตลาดเรือนแพพันลำ","r":[39000,36000,40999,37999],"b":0.12,"min":0,"city":1,"shops":["herb","gen"],"surf":"pier","amb":"lake","mus":"","intro":"ตลาดลอยน้ำที่ผูกเรือนแพนับพันหลังเข้าด้วยกันเป็นเมือง ทั้งเมืองเดินบนแผ่นไม้ คลื่นกระเพื่อมเรือนแพโยกเบาๆ ตลอดเวลา ชาวประมงและผู้ฝึกตนชั้นต่ำมาค้าขายที่นี่","lm":[["สะพานไม้เชื่อมแพ",691,784,"สะพานไม้แคบโยกไปมาเชื่อมเรือนแพหลังต่อหลัง",""],["ลานตลาดปลาเช้า",1227,687,"ยามเช้าชาวประมงเทปลาเต็มลาน เสียงต่อราคาดังทั่ว","dawn"],["เรือนแพผู้เฒ่าทะเล",953,1293,"เรือนแพเก่าที่สุดของตลาด ผู้เฒ่ารู้เรื่องทะเลทุกเกาะ",""]],"ore":[],"tr":[["dig",838,1023]],"pk":[],"rg":"ทะเลดาวกระจาย","g":0,"sea":1,"hub":0,"gate":0},{"id":"nlc_coral","n":"ด่านเกาะปะการังแดง","r":[54000,33000,55999,34999],"b":0.12,"min":0,"city":1,"shops":["herb_2","smith_2","armor_2"],"surf":"street","amb":"lake","mus":"","intro":"ด่านหน้าของนักล่าอสูรในทะเลนอก กำแพงหินสูงล้อมรอบกันอสูรบุก ทุกปีมีผู้ฝึกตนออกจากด่านนี้ไปล่าแก่นอสูรนับพัน แต่ไม่ใช่ทุกคนจะกลับมา","lm":[["กำแพงกันอสูร",701,843,"กำแพงหินหนาสามวา มีรอยเล็บอสูรเป็นทางยาว",""],["กระดานรายชื่อผู้ไม่กลับ",1251,672,"กระดานไม้ยาวเขียนชื่อนักล่าที่หายไปในทะเลนอก",""],["หอธงสัญญาณ",932,1258,"หอไม้สูงปักธงแดง ยกธงเมื่อเห็นฝูงอสูร",""]],"ore":[],"tr":[["dig",397,945]],"pk":[],"rg":"ทะเลดาวกระจาย","g":0,"sea":1,"hub":0,"gate":0},{"id":"nlc_zhao","n":"ท่าเรือแคว้นจ้าว","r":[42000,39000,43999,40999],"b":0.12,"min":0,"city":1,"shops":["herb_1","smith_1","armor_1"],"surf":"street","amb":"market","mus":"","intro":"เมืองท่าประตูสู่ทวีปจูเชว่ แคว้นจ้าวเป็นแคว้นบำเพ็ญระดับต่ำ ชาวเมืองเรียกผู้มาจากโลกเดิมว่าคนทวีปรอบนอก รูปปั้นผู้ฝึกตนคนหนึ่งที่เกิดในแคว้นนี้ตั้งอยู่กลางลานเมือง","lm":[["รูปปั้นกลางลานเมือง",644,777,"รูปปั้นหินชายหนุ่มผมขาว ชาวจ้าวเล่าว่าเขาเริ่มจากสามัญชนในหมู่บ้านเล็กๆ",""],["ท่าเรือเหาะแคว้นจ้าว",1261,719,"ท่าเรือเหาะริมทะเล เรือจากทะเลดาวมาจอดทุกวัน",""],["ตลาดสามัญชน",841,1306,"ตลาดที่คนธรรมดากับผู้ฝึกตนซื้อขายปะปนกัน",""]],"ore":[],"tr":[["dig",1452,1186]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":1},{"id":"nlc_chu","n":"นครแคว้นฉู่","r":[51000,39000,52999,40999],"b":0.12,"min":0,"city":1,"shops":["herb_3","armor_3"],"surf":"street","amb":"market","mus":"","intro":"นครหลวงแคว้นฉู่ แคว้นบำเพ็ญระดับสี่ที่อาณาเขตกว้างที่สุดในระดับเดียวกัน ทุกสำนักในแคว้นยอมรับสำนักเมฆฟ้าเป็นผู้นำ แม้ผู้มาจากแคว้นระดับห้ายังต้องสำรวมกิริยาเมื่ออยู่ที่นี่","lm":[["ประตูนครฉู่",742,819,"ประตูเมืองสามชั้นหลังคาเขียว",""],["หอคารวะสำนักเมฆฟ้า",1191,725,"หอที่ทุกสำนักส่งคนมาคารวะทุกปี",""],["ถนนบัณฑิต",949,1265,"ถนนที่บัณฑิตสามัญชนกับผู้ฝึกตนเดินปะปน",""]],"ore":[],"tr":[["dig",560,1082]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_houfen","n":"เมืองโหวเฟิน","r":[36000,42000,37999,43999],"b":0.12,"min":0,"city":1,"shops":["herb_2","smith_2"],"surf":"street","amb":"market","mus":"","intro":"เมืองของแคว้นบำเพ็ญระดับสามทางใต้ของทะเลมาร ค่ายกลเคลื่อนย้ายโบราณที่นี่เคยส่งผู้คนข้ามดาว เมืองจึงคุ้นกับคนแปลกหน้า","lm":[["ค่ายกลเคลื่อนย้ายโบราณ",708,826,"วงหินขนาดใหญ่ เส้นค่ายกลจางจนเกือบหาย",""],["ตลาดชายแดนทะเลมาร",1302,741,"ตลาดที่ขายของจากทะเลมาร ทั้งของดีและของต้องห้าม",""],["หอคอยเฝ้าทะเลมาร",889,1247,"หอคอยมองไปทางเหนือ เห็นหมอกยินลอยเป็นแนว",""]],"ore":[],"tr":[["dig",918,1015]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_capital","n":"นครหลวงจูเชว่","r":[45000,42000,46999,43999],"b":0.12,"min":0,"city":1,"shops":["herb_3","smith_3","armor_3"],"surf":"street","amb":"market","mus":"","intro":"นครหลวงของแคว้นจูเชว่ แคว้นบำเพ็ญระดับหกที่ปกครองทั้งดาว ตั้งอยู่ตีนเขาจูเชว่ ผู้ปกครองสูงสุดคือจูเชว่ผู้สืบทอดตำแหน่ง นครนี้ไม่ยอมให้มีแคว้นระดับหกอื่นบนดาวดวงนี้","lm":[["ประตูวิหคชาด",756,802,"ประตูเมืองสลักนกเพลิงกางปีก",""],["ลานจูเชว่",1197,708,"ลานกว้างหน้าวังที่ผู้คนมารอฟังคำประกาศ",""],["หอผลึกดาวบำเพ็ญ",846,1350,"หอที่เล่าเรื่องผลึกดาวบำเพ็ญซึ่งค้ำจุนดาวทั้งดวง",""]],"ore":[],"tr":[["dig",783,1269]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_devil","n":"เมืองกบฏมาร","r":[33000,45000,34999,46999],"b":0.12,"min":0,"city":1,"shops":["herb_3","dk_black"],"surf":"street","amb":"market","mus":"","intro":"หนึ่งในสิบนครหลักของทะเลมาร ใหญ่กว่าเมืองใดที่คนส่วนมากเคยเห็น อำนาจหลายฝ่ายปะปนกันจนไม่มีใครรู้สถานการณ์ที่แท้จริง ระวังตัวทุกฝีก้าว","lm":[["ประตูกบฏมาร",696,754,"ประตูดำสูงเสียดฟ้า มีหัวกะโหลกอสูรแขวนเรียง",""],["ตลาดมืดใต้ดิน",1264,754,"บันไดลงสู่ตลาดที่ไม่ถามที่มาของสินค้า",""],["ลานประลองเลือด",876,1248,"ลานที่ใครก็ท้าใครได้ ไม่มีกฎ",""]],"ore":[],"tr":[["dig",331,578]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_soul","n":"เมืองวิญญาณหลอม","r":[51000,45000,52999,46999],"b":0.12,"min":0,"city":1,"shops":["herb_3","talman_1"],"surf":"street","amb":"market","mus":"","intro":"เมืองของแคว้นระดับห้าที่สำนักหลอมวิญญาณก่อตั้ง หนึ่งในหกสำนักแรกที่มาพร้อมแคว้นจูเชว่ ชาวเมืองเก็บความเจ็บใจที่ถูกกดไว้ไม่ให้ขึ้นเป็นแคว้นระดับหก","lm":[["หอหลอมวิญญาณ",655,741,"หอดำเจ็ดชั้น ทุกชั้นมีหม้อหลอมใหญ่",""],["ศิลาบันทึกหกสำนัก",1231,696,"ศิลาสลักชื่อหกสำนักแรกของดาวจูเชว่",""],["สวนวิญญาณสงบ",913,1347,"สวนที่ผู้คนมาจุดธูปให้วิญญาณบรรพชน",""]],"ore":[],"tr":[["dig",1420,891]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_cloud","n":"สำนักเมฆฟ้า","r":[30000,51000,31999,52999],"b":0.12,"min":16,"city":1,"shops":["herb_1","smith_1"],"surf":"street","amb":"market","mus":"","intro":"สำนักสายกระบี่ธรรมะที่เก่าแก่ที่สุดของทวีปจูเชว่ ตั้งอยู่บนยอดเขาที่เมฆลอยผ่านตลอดปี แคว้นฉู่และแคว้นเล็กทุกแคว้นให้ความเคารพ ศิษย์ฝึกกระบี่ตั้งแต่ฟ้ายังไม่สาง รับผู้ฝึกตนจากแดนอื่นเป็นผู้รับเชิญถ้าผ่านภารกิจของสำนัก","lm":[["ลานฝึกกระบี่หมื่นเล่ม",620,760,"ลานหินกว้างที่ศิษย์นับร้อยร่ายกระบี่พร้อมกัน เสียงกระบี่ดังเป็นจังหวะเดียว",""],["หน้าผาชมเมฆ",1500,520,"ขอบผาที่เมฆไหลผ่านใต้เท้า",""],["ศาลาปรมาจารย์ผู้ก่อตั้ง",900,1400,"ศาลาไม้หอมเก็บกระบี่ของปรมาจารย์รุ่นแรก",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_pill","n":"หุบเขาโอสถพันปี","r":[33000,51000,34999,52999],"b":0.12,"min":18,"city":1,"shops":["herb_2","herb_3"],"surf":"street","amb":"market","mus":"","intro":"หุบเขาลับที่สำนักนักปรุงยาตั้งมาพันปี กลิ่นสมุนไพรลอยทั่วหุบ เตาโอสถนับร้อยไม่เคยดับไฟ ใครนำวัตถุดิบหายากมาให้ หุบเขานี้ตอบแทนด้วยโอสถชั้นดี","lm":[["ทุ่งสมุนไพรพันชนิด",700,600,"แปลงสมุนไพรขั้นบันไดไล่ระดับขึ้นไปตามไหล่เขา",""],["ธารน้ำค้างหยก",1350,800,"ลำธารใสที่นักปรุงยาตักน้ำไปต้มโอสถ",""],["เตาหลอมพันปี",950,1450,"เตาทองแดงสูงสามชั้นที่ไฟไม่เคยดับ",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_flame","n":"สำนักหลอมศาสตราอัคนีพิภพ","r":[36000,51000,37999,52999],"b":0.12,"min":22,"city":1,"shops":["smith_2","armor_2"],"surf":"street","amb":"market","mus":"","intro":"สำนักช่างหลอมที่ตั้งอยู่บนปากปล่องภูเขาไฟที่หลับใหล ไฟใต้พิภพถูกนำขึ้นมาใช้หลอมศาสตรา เสียงค้อนกระทบทั่งดังทั้งวันทั้งคืน ต้องการแร่และแก่นอสูรเสมอ","lm":[["ปากปล่องอัคนี",1000,600,"ปล่องภูเขาไฟที่ลาวาแดงส่องแสงขึ้นมาจากก้นลึก",""],["ทั่งยักษ์สามพันจิน",650,1200,"ทั่งเหล็กดำขนาดเท่าบ้าน ศาสตราขั้นสูงถูกตีบนทั่งนี้",""],["หอศาสตราในตำนาน",1450,1400,"หอที่แขวนศาสตราที่สำนักเคยหลอมได้ดีที่สุด",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_beast","n":"สำนักหมื่นอสูร","r":[39000,51000,40999,52999],"b":0.12,"min":26,"city":1,"shops":["herb_2","gen"],"surf":"street","amb":"market","mus":"","intro":"สำนักที่ศิษย์ผูกพันธะกับอสูร ฝูงอสูรเชื่องเดินปะปนกับคนทั่วสำนัก เสียงร้องของอสูรนับพันชนิดดังสลับกัน ศิษย์ที่นี่เข้าใจอสูรดีกว่าใคร ต้องการแก่นอสูรไปเลี้ยงอสูรของสำนัก","lm":[["คอกอสูรพันคอก",600,700,"คอกหินเรียงยาวไปสุดสายตา อสูรแต่ละคอกร้องไม่ซ้ำกัน",""],["บึงพักอสูรน้ำ",1400,650,"บึงกว้างที่อสูรน้ำว่ายวนอยู่",""],["ศิลาพันธะโบราณ",1000,1450,"ศิลาสลักอักษรพันธะ ใครยืนข้างศิลารู้สึกถึงจิตของอสูรรอบตัว",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_blood","n":"สำนักเลือดมารนิรันดร์","r":[42000,51000,43999,52999],"b":0.12,"min":30,"city":1,"shops":["herb_3","dk_black"],"surf":"street","amb":"market","mus":"","intro":"สำนักสายมารที่สำนักธรรมะทั้งหลายรังเกียจ ตั้งอยู่ในหุบเหวที่หมอกแดงไม่เคยจาง สำนักเมฆฟ้าเป็นศัตรูกันมาหลายพันปี ผู้รับเชิญของที่นี่จึงเป็นผู้รับเชิญของสำนักเมฆฟ้าไม่ได้ แต่ของตอบแทนของสำนักนี้มีค่ามาก","lm":[["สระเลือดหมื่นปี",900,700,"สระสีแดงข้นที่ปราณมารลอยขึ้นมาเป็นไอ",""],["หอกระดูกมาร",1450,950,"หอที่สร้างจากกระดูกอสูรยักษ์",""],["ประตูหุบเหวหมอกแดง",600,1400,"ประตูหินดำที่หมอกแดงไหลออกมาไม่ขาด",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_palace","n":"พระราชวังศักดิ์สิทธิ์จูเชว่","r":[45000,51000,46999,52999],"b":0.12,"min":28,"city":1,"shops":["herb_3","armor_3","smith_3"],"surf":"street","amb":"market","mus":"","intro":"พระราชวังของจูเชว่ผู้ปกครองดาวทั้งดวง ตั้งอยู่บนลานศิลาขาวลอยเหนือเมฆ มีขุนนางผู้ฝึกตน ทหารองครักษ์ และหอสมบัติของราชวงศ์ ผู้ที่สร้างชื่อกับสำนักใหญ่จะได้รับยศราชสำนักและเบี้ยหวัดประจำวัน","lm":[["ประตูวิหคทองคำ",700,700,"ประตูวังสูงสิบจั้งสลักวิหคทองกางปีก",""],["ท้องพระโรงจูเชว่",1100,1000,"ท้องพระโรงที่บัลลังก์วิหคชาดตั้งอยู่",""],["อุทยานหยกลอยฟ้า",1450,1400,"อุทยานที่หินหยกลอยอยู่กลางอากาศ",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nlc_holy","n":"แดนศักดิ์สิทธิ์ธารเทพ","r":[48000,51000,49999,52999],"b":0.12,"min":50,"city":1,"shops":["herb_3","gen"],"surf":"street","amb":"market","mus":"","intro":"แดนศักดิ์สิทธิ์ที่ธารน้ำจากฟ้าไหลลงมาไม่ขาดสาย ตำนานว่าเซียนองค์สุดท้ายที่เหาะขึ้นฟ้าจากดาวนี้ทิ้งธารนี้ไว้ ผู้พิทักษ์ธารเทพเฝ้าอยู่ ไม่มีใครกล้าก่อเรื่อง ผู้แสวงบุญอาบธารเทพเพื่อรับพร และถวายเครื่องบูชาที่แท่นบูชาเซียน","lm":[["ธารน้ำจากฟ้า",900,600,"สายน้ำใสที่ตกลงมาจากเมฆโดยไม่มีต้นน้ำ",""],["แท่นบูชาเซียนองค์สุดท้าย",1200,1000,"แท่นหยกขาวที่ผู้แสวงบุญมาคำนับ",""],["ต้นไม้เทพพันปี",600,1450,"ต้นไม้ใหญ่ที่ใบเปล่งแสงอ่อนตอนกลางคืน",""]],"ore":[],"tr":[["dig",1430,1250]],"pk":[],"rg":"ทวีปจูเชว่","g":0,"sea":0,"hub":0,"gate":0},{"id":"nl60","n":"ดินแดนปิดผนึกเทพมารโบราณ","r":[51000,51000,52999,52999],"b":1.3,"min":55,"mk":"nlm60","bk":"nlb60","cnt":1200,"kit":"g","herb":150,"surf":"k","amb":"high","mus":"w","intro":"แผ่นดินดำที่เหล่าเซียนผนึกเทพมารโบราณไว้เมื่อหมื่นปีก่อน ศิลาผนึกทั้งสี่ทิศอ่อนแรงลงทุกปี ปราณมารรั่วออกมา ทหารมารศิลาตื่นขึ้นเดินเต็มแดน เทพมารโบราณอยู่กลางแดน ต้องรวมทีมจึงจะต้านได้ ผู้ฝึกตนที่ช่วยเสริมศิลาผนึกได้รับรางวัลจากพระราชวังและสำนักใหญ่","lm":[["ศิลาผนึกทิศเหนือ",1000,400,"ศิลาสูงตระหง่าน อักษรผนึกบนศิลาเรืองแสงริบหรี่",""],["รอยแยกปราณมาร",1500,1300,"รอยแยกบนพื้นที่ไอดำพวยพุ่งขึ้นมา",""],["ซากค่ายเซียนโบราณ",500,1500,"ซากค่ายที่เหล่าเซียนตั้งไว้ตอนผนึกเทพมาร",""]],"ore":[[485,840],[737,682],[558,861],[785,1243],[491,1266],[690,1018]],"tr":[["dig",795,1473],["dig",426,351]],"pk":[],"rg":"ทวีปจูเชว่","g":10,"sea":0,"uh":"nlh55","ut":"nlt55","er":""}];
 const AU=window.__AUDIO||{},MAI=window.__MAI||{},S9=window.__SAFE9||{},SH=window.__SHIP;
 const snd=(k,g,at)=>{try{return !!(HOOK.snd18&&HOOK.snd18(k,g,at))}catch(e){return false}};
 const T=(ms,f)=>setTimeout(()=>{try{f()}catch(e){NL.err++}},ms);
 const F=v=>Math.round(v).toLocaleString('en-US');
 const NL={err:0,pop:{},last:{},busy:0,ev:0,tear:0,arr:0,popN:0,depN:0};window.__NL77=NL;
 const ov=(a,b)=>!(a[2]<b[0]||a[0]>b[2]||a[3]<b[1]||a[1]>b[3]);
 const err=(w,e)=>{NL.err++;try{bugLog('รอบที่ 77',w+': '+((e&&e.message)||e))}catch(x){}};
 /* ---------- ตรวจก่อนสร้าง: ห้ามทับโซนเดิม พิกัดต้องบวก ---------- */
 const IN=[{id:'nlh_hall',n:'หอการค้าสี่ธาตุ เมืองดาวสวรรค์',r:[29000,29000,29039,29019],surf:'hall'},{id:'nlh_auc',n:'ห้องประมูลชั้นบน หอการค้าสี่ธาตุ',r:[29100,29000,29129,29019],surf:'carpet'}];
 /* รอบ 82: อาคารในนครเป็นห้องปิดจริง (กฎหมวด 20) โรงเตี๊ยมทุกนคร หอโอสถ โรงหลอมศาสตรา โรงกลั่น สำนักยันต์ */
 const BLD82=[];['hub','stal','raft','coral','zhao','chu','houfen','capital','devil','soul'].forEach(c=>BLD82.push([c,'inn','nlinn','โรงเตี๊ยมริมท่า','inn','เตาต้มน้ำชาและโต๊ะไม้เรียงราย']));
 [['hub','nlcr_nlalch_sea'],['zhao','nlcr_nlalch_land']].forEach(a=>BLD82.push([a[0],'alch',a[1],'หอโอสถ','alch','เตาโอสถทองแดงและชั้นขวดยา']));[['raft',0],['stal',1],['coral',2],['chu',3],['capital',4],['devil',5]].forEach(a=>BLD82.push([a[0],'forge','nlcr_nlforge'+a[1],'โรงหลอมศาสตรา','forge','ทั่งเหล็กและเตาหลอมไฟลุกโชน']));
 BLD82.push(['soul','refine','nlrefine','โรงหลอมวิญญาณ','refine','เตาหลอมแก่นอสูรสีม่วง']);BLD82.push(['houfen','tal','nlcr_nltalc','สำนักยันต์','tal','โต๊ะเขียนยันต์และพู่กันวิญญาณ']);
 BLD82.forEach((b,i)=>{const X=29200+i*100;b.room='nlb_'+b[0]+'_'+b[1];b.r=[X,29000,X+39,29019];IN.push({id:b.room,n:b[3]+' '+((P.find(p=>p.id==='nlc_'+b[0])||{}).n||''),r:b.r.slice(),surf:b[4]})});window.__BLD82=BLD82;
 {const bad=[];P.concat(IN).forEach((p,i)=>{if(p.r.some(v=>!Number.isFinite(v)||v<0))bad.push(p.id+' พิกัด');Z.forEach(z=>{if(ov(p.r,z.r))bad.push(p.id+'/'+z.id)});P.concat(IN).forEach((q,j)=>{if(j>i&&ov(p.r,q.r))bad.push(p.id+'/'+q.id)})});
  if(bad.length){console.error('R77 ยกเลิกการสร้างดินแดนใจกลาง',bad);try{bugLog('รอบที่ 77','ยกเลิกการสร้างดินแดนใจกลาง '+bad.slice(0,5).join(' '))}catch(e){}return}}

 /* แก่นอสูรขั้นที่ 1 ถึง 10 (ตามนิยาย อสูรขั้นสูงขึ้นแก่นยิ่งหนาแน่น ใช้ปรุงยาชั้นสูง ขายให้ผู้แลกเงินหรือส่งภารกิจ) */
 try{for(let g=1;g<=10;g++){IDESC['nlcore'+g]='แก่นอสูรขั้นที่ '+g+' ปราณอสูรอัดแน่นเป็นเม็ดกลม ได้จากอสูรในดินแดนใจกลาง'+(g<=3?' อสูรขั้นต่ำ':g<=6?' อสูรขั้นกลาง เทียบผู้ฝึกตนแก่นทองคำ':' อสูรขั้นสูง')+' ขายให้ผู้แลกเงิน หรือส่งภารกิจที่กระดานภารกิจท่าเรือ';SELLP['nlcore'+g]=[0,20,60,200,700,2500,9000,30000,100000,350000,1200000][g]}}catch(e){err('แก่นอสูร',e)}
 try{const X=window.__NL77X||{};Object.keys(X.rng||{}).forEach(k=>{if(MD[k])MD[k].rng=X.rng[k]});Object.keys(X.mel||{}).forEach(k=>{if(MD[k])MD[k].el=X.mel[k];try{if(MAI.MEL)MAI.MEL[k]=X.mel[k]}catch(e){}});(X.fly||[]).forEach(k=>{if(MD[k])MD[k].fly=1})}catch(e){err('ธาตุอสูร',e)}
 const PM={};P.forEach(p=>PM[p.id]=p);NL.P=P;NL.PM=PM;
 const isNL=z=>!!(z&&z.nl77);const wildOf=id=>{const p=PM[id];return p&&!p.city?p:null};
 /* ---------- เสียง: ชุดเสียงเท้า เสียงบรรยากาศ และเสียงที่ผู้เล่นรอบตัวได้ยิน (กฎหมวด 18) ---------- */
 try{if(AU.FT){AU.FT.pier77=['footstep_wood_000','footstep_wood_001','footstep_wood_002','footstep_wood_003','footstep_wood_004'];AU.FT.street77=['footstep_concrete_000','footstep_concrete_001','footstep_concrete_002','footstep_concrete_003','footstep_concrete_004'];
   AU.FT.carpet77=['footstep_carpet_000','footstep_carpet_001','footstep_carpet_002','footstep_carpet_003','footstep_carpet_004'];AU.FT.hall77=['Footstep1','Footstep2','Footstep3','Footstep4','Footstep5','Footstep6','Footstep7','Footstep8','Footstep9','Footstep10']}
  if(AU.FSURF)Object.assign(AU.FSURF,{'พื้นไม้เรือนแพ':{set:'wood',r:1.02,g:.56,cr:1},'ถนนหินปูพื้น':{set:'stone',r:1,g:.55,rv:.1},'พื้นไม้โรงเตี๊ยม':{set:'wood',r:1.02,g:.56,cr:1},'พื้นปูนโรงหลอม':{set:'street77',r:1,g:.36,rv:.12},'พื้นไม้หอโอสถ':{set:'wood',r:1,g:.54,rv:.1},'พื้นปูนโรงกลั่น':{set:'street77',r:.98,g:.36,rv:.15},'พื้นไม้สำนักยันต์':{set:'wood',r:1,g:.54,cr:1},'พรมห้องประมูล':{set:'carpet77',r:1,g:.3,rv:.05},'พื้นไม้หอการค้า':{set:'wood',r:1,g:.54,rv:.1},'หิมะ':{set:'snow',r:1,g:.6}})/* รอบ 204: พื้นไม้ 5 แบบเดิมใช้ pier77 และ hall77 (เสียงเท้า Kenney ยาว 0.07 ถึง 0.2 วินาที ดังกว่าพื้นอื่น 6 ถึง 10 เดซิเบล) พื้นปูนและพรมเดิมดังกว่าพื้นอื่นราว 3 ถึง 4 เดซิเบล ชุด pier77 และ hall77 ยังเก็บไว้ ไม่ลบ */}catch(e){err('เสียงเท้า',e)}
 const SURFX={nl09:'tg',nl18:'tg',nl45:'tg',nl54:'tg',nl04:'wd',nl16:'wd',nl24:'wd',nl30:'wd',nl36:'dl',nl44:'dl'};/* รอบ 95: พื้นเฉพาะเขต พงหญ้าสูง พื้นป่า ใบไม้แห้งกรอบ */const SURF={pier:'ถนนหินปูพื้น',street:'ถนนหินปูพื้น',carpet:'พรมห้องประมูล',hall:'พื้นไม้หอการค้า',inn:'พื้นไม้โรงเตี๊ยม',forge:'พื้นปูนโรงหลอม',alch:'พื้นไม้หอโอสถ',refine:'พื้นปูนโรงกลั่น',tal:'พื้นไม้สำนักยันต์'};/* รอบ 82: นครทุกแห่งปูหินตามที่ผู้พัฒนาสั่ง */
 const FZ77=window.__FZ77=window.__FZ77||{};
 const AMB={lake:['r_lp_sea_1',.1,0],open:['r_lp_windopen_1',.1,0],forest:['r_lp_forestbirds_1',.12,0],high:['r_lp_windhigh_1',.13,0],market:['r_lp_cityxian_1',.1,0],river:['r_lp_waterflow_1',.1,0]};const AMBX=(()=>{const X={},put=(L,v)=>L.forEach(k=>{X[k]=v});put(['nl13','nl35','nl55'],['r_lp_windblow_1',.13,0]);put(['nl14','nl34','nl44','nl45','nl47','nl54'],['r_lp_campfire_1',.2,0]);put(['nl10','nl21','nl56'],['r_lp_storm_1',.12,0]);put(['nl32','nl36','nl39','nl40','nl46'],['r_lp_graveyard_1',.13,0]);put(['nl42','nl50','nl52','nl53','nl57','nl58','nl59'],['r_lp_deephum_1',.12,0]);put(['nl11','nl51'],['r_lp_lake_1',.09,0]);put(['nl05','nl23'],['r_lp_searough_1',.11,0]);put(['nl12','nl25'],['r_lp_seawindy_1',.11,0]);put(['nl00','nl20'],['r_lp_seaclose_1',.1,0]);put(['nl03','nl22','nl29','nl06'],['r_lp_seawave_1',.1,0]);put(['nlc_raft','nlc_coral'],['r_lp_seaamb_1',.09,0]);
  /* รอบ 108: สำนักใหญ่ พระราชวัง แดนศักดิ์สิทธิ์ และดินแดนปิดผนึก มีเสียงพื้นหลังของตัวเอง ไม่ใช่เสียงตลาดเมือง */put(['nlc_cloud'],['r_lp_windhigh_1',.12,0]);put(['nlc_pill'],['r_lp_brookbirds_1',.11,0]);put(['nlc_flame'],['r_lp_campfire_1',.2,0]);put(['nlc_beast'],['r_lp_forestbirds_1',.11,0]);put(['nlc_blood'],['r_lp_horror_1',.12,0]);put(['nlc_palace'],['r_lp_windhigh_1',.08,0]);put(['nlc_holy'],['r_lp_stream_1',.12,0]);put(['nl60'],['r_lp_deephum_1',.14,0]);return X})();
 const SCN8={nlc_cloud:[['practice',.3],['s8sw',.25],['s8sheath',.1],['s8chime',.15],['tbell',.1],['bird',.1]],nlc_pill:[['s8boil',.3],['bellows',.0],['s8pour',.2],['s8crack',.2],['s8potion',.15],['s8cork',.1],['bird',.12]],nlc_flame:[['s8anvil',.3],['s8ham',.3],['s8bel',.2],['s8fire',.15],['s8grind',.12],['s8hiss',.1]],
  nlc_beast:[['s8wolf',.18],['s8bear',.14],['s8cat',.14],['s8lion',.1],['s8boar',.1],['s8beast',.14],['s8drag',.05],['s8croc',.05],['s8wingb',.1],['s8small',.08]],nlc_blood:[['s8blood',.18],['s8dem',.15],['s8demb',.1],['s8drum',.12],['crow',.15],['s8zom',.08],['s8bat',.1],['s8hiss',.08]],
  nlc_palace:[['s8gong',.12],['tbell',.15],['s8talk',.2],['s8gate',.12],['s8chime',.12],['s8fan',.04],['horse',.05]],nlc_holy:[['s8belln',.2],['s8chime',.2],['bird',.2],['s8splash',.15],['tbell',.1]],nl60:[['s8golem',.2],['s8giant',.12],['s8dem',.12],['s8cold',.2],['s8thun',.08],['crow',.1]]};/* รอบ 95: บรรยากาศเฉพาะเขต เกาะและชายฝั่งใช้คลื่นทะเล เขตหิมะ เขตเพลิง เขตสายฟ้า เขตสุสาน เขตความว่าง มีเสียงของตัวเอง */
 const ACT={nlmine:(EXT188.sets.mine>0?[['mine',.7,0],['mine',.65,.3],['mine',.7,.6],['mine',.65,.9],['mine',.75,1.2]]:[['impactMetal_light_000',.7,0],['impactMetal_light_001',.65,.3],['impactMetal_light_002',.7,.6],['impactMetal_light_003',.65,.9],['impactMetal_light_004',.75,1.2]])/* รอบ 188 */,nldig:[['impactSoft_medium_000',.6,0],['impactSoft_medium_001',.55,.3],['impactSoft_medium_002',.6,.6],['impactSoft_medium_003',.55,.9],['impactSoft_medium_004',.65,1.2]],
  nlvine:[['hit_hack',.65,0],['hit_hack',.65,.4],['hit_hack',.7,.8]]/* รอบ 188: ฟันเถาวัลย์ สุ่มจากเสียงฟันฉับจริงทั้งชุด */,nlcave:[['r_doorheavy_1',.8,0]],nlchest:[['impactSoft_heavy_003',.7,0],['impactSoft_heavy_004',.6,.35],['chestopen',.65,.8]],
  nlqacc:[['ClothBelt1',.7,0]],nlqrwd:[['HandleSmallLeather1',.7,0],['coins',.45,.25]],nlinn:[['MetalPot1',.6,0],['MetalPot3',.6,.9]],nldisc:[['BookFlip1',.7,0]],nldawn:[['r_bird_dawn_1',.6,0],['r_bird_dawn_2',.5,1.1]],
  nlchart:[['r_mapunfold_1',.7,0]],nltear:[['throll',.6,0],['crackle',.7,.3],['portal',.6,.7],['blink',.75,1.2]],nltearx:[['throll',.6,0],['crackle',.65,.3],['fizzle',.6,.9]],
  nlwave:[['r_cast_water2_1',.8,0],['r_cast_water2_2',.7,.6]],nlquake:[['r_cast_earth2_1',.8,0],['r_cast_earth2_2',.7,.6]],nlram:[['impactPlate_medium_000',.8,0],['impactPlate_medium_002',.7,.3],['impactPlate_medium_004',.6,.6]],
  nlpir:[['r_hum_atk_1',.7,0],['r_hum_atk_3',.65,.5],['hit_mail',.7,.9],['r_hum_atk_2',.6,1.3],['hit_mail',.7,1.7],['r_sw_kick_1',.75,2.2],['r_hum_atk_4',.55,2.4],['r_sw_kick_2',.75,2.7],['splash',.6,3]],
  nlstorm:[['thunder',.6,0],['whoosh',.6,.4],['thunder',.5,1.4]],nlwreck:[['splash',.5,0],['impactPlate_medium_001',.45,.4],['impactPlate_medium_003',.4,.7],['chestclose',.5,1.1]],nlsurge:[['bossimp',.7,0],['gong',.55,.6],['bossimp',.6,1.2]]/* รอบ 188 */};
 try{if(AU.PLA&&AU.ACTREG)Object.keys(ACT).forEach(c=>{AU.PLA[c]=ACT[c];if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)})}catch(e){err('ลงทะเบียนเสียง',e)}
 /* ป้ายบอกหน้าที่ของเสียงจริงแต่ละไฟล์ที่ใช้ในรอบนี้ (คลังเสียงของผู้พัฒนา) */
 try{const LB={nlmine:'ขุดสายแร่ในดินแดนใจกลาง',nldig:'ขุดดินหาสมบัติซ่อน',nlvine:'ฟันเถาวัลย์ที่ปิดสมบัติซ่อน',nlcave:'ผลักประตูหินถ้ำพำนักโบราณ',nlchest:'ยกหีบสมบัติซ่อนขึ้นจากหลุม',nlqacc:'รับภารกิจ ผูกป้ายภารกิจไว้ที่เอว',nlqrwd:'ส่งภารกิจ รับรางวัลใส่ถุงหนัง',nlinn:'ทำอาหารในโรงเตี๊ยมเมืองท่า',
   nldisc:'ค้นพบจุดชมวิว จดลงบันทึกการสำรวจ',nldawn:'นกร้องยามเช้าที่จุดชมรุ่งอรุณ',nlchart:'กางแผนที่ทะเลเลือกปลายทาง',nlwave:'น้ำวนยักษ์ระหว่างเดินเรือ',nlquake:'ภูเขาไฟใต้ทะเลระเบิดระหว่างเดินเรือ',nlram:'อสูรชนเรือ ค่ายกลป้องกันเรือรับแรง',nlpir:'เรือโจรเซียนบุกขึ้นเรือ ตะโกน ฟันโดนเกราะ เตะโจรตกเรือ',nlwreck:'เกี่ยวหีบจากเศษเรืออับปาง',nlsurge:'สัตว์อสูรคลั่งพุ่งออกมารอบตัว',nltear:'ฉีกมิติย่นทาง',nltearx:'ฉีกมิติไม่ติด'};
  const U=window.__KNUSE=window.__KNUSE||[];Object.keys(ACT).forEach(c=>ACT[c].forEach(a=>{if(/[A-Z_]/.test(a[0]))U.push([a[0],LB[c]||c])}))}catch(e){err('ป้ายเสียง',e)}
 const fx=c=>{try{(ACT[c]||[]).forEach(a=>T(a[2]*1000,()=>snd(a[0],a[1])));mp18(c)}catch(e){NL.err++}};
 /* ป้ายบอกหน้าที่ของเสียงในคลังเสียง (ไฟล์ที่ระบบเรียกตรงจากโค้ด ไม่ผ่านตาราง เดิมคลังเสียงขึ้นว่าสำรอง) */
 try{const U=window.__KNUSE=window.__KNUSE||[];const L=(n,t)=>U.push([n,t]);
  [['r_engt1_1','เครื่องเรือเหาะระดับต่ำ เดินเครื่องต่อเนื่อง'],['r_engt2_1','เครื่องเรือเหาะระดับกลาง เดินเครื่องต่อเนื่อง'],['r_engt3_1','เครื่องเรือเหาะระดับสูง เดินเครื่องต่อเนื่อง'],['r_engt4_1','เครื่องเรือเหาะระดับสูงสุด เดินเครื่องต่อเนื่อง'],
   ['r_engst1_1','สตาร์ทเครื่องเรือเหาะระดับต่ำ'],['r_engst2_1','สตาร์ทเครื่องเรือเหาะระดับกลาง'],['r_engst3_1','สตาร์ทเครื่องเรือเหาะระดับสูง'],['r_engst4_1','สตาร์ทเครื่องเรือเหาะระดับสูงสุด'],['r_engoff_1','ดับเครื่องเรือเหาะ'],['r_engrev_1','เร่งเครื่องเรือเหาะลำใหญ่'],['r_engrev_2','เร่งเครื่องเรือเหาะลำเล็ก'],['r_englift_1','เรือเหาะออกตัว'],
   ['r_shipdoor_1','เปิดประตูขึ้นเรือเหาะ'],['r_shipdoorc_1','ปิดประตูลงจากเรือเหาะ'],['r_spring_1','แช่บ่อน้ำวิญญาณในเรือเหาะ'],['r_bossimp_1','บอสกระแทกพื้น และสัตว์อสูรคลั่งในดินแดนใจกลาง'],['r_bossimp_2','บอสกระแทกพื้น และสัตว์อสูรคลั่งในดินแดนใจกลาง'],
   ['r_levit_1','วิชาลอยตัว'],['r_blink_1','เคลื่อนย้ายพริบตา และฉีกมิติสำเร็จ'],['r_crackle_1','ไฟปะทุ และรอยฉีกมิติ'],['r_crackle_2','ไฟปะทุ และรอยฉีกมิติ'],['r_twirls_1','ลมหมุนเบา'],['r_twirls_2','ลมหมุนเบา'],['r_twirls_3','ลมหมุนเบา'],
   ['r_chestopen_1','เปิดหีบ วงล้อนำโชค และหีบสมบัติซ่อนในดินแดนใจกลาง'],['r_chestclose_1','ปิดหีบ'],['r_chestclose_2','ปิดหีบ'],['r_st_stairs_1','เดินบันไดในเรือเหาะ'],['r_st_stairs_2','เดินบันไดในเรือเหาะ'],['r_imp_air2_1','สายฟ้าและลมกระแทกแรง'],['r_imp_air2_2','สายฟ้าและลมกระแทกแรง'],
   ['r_lp_river_1','บรรยากาศลำธารในดินแดนใจกลาง'],['HandleSmallLeather2','แต้มสงครามสำนักเข้าถุง']].forEach(a=>L(a[0],a[1]))}catch(e){err('ป้ายเสียง',e)}
 /* ---------- สร้างโซน ---------- */
 const ARR=S9.ARR9||window.ARR9||(typeof ARR9!=='undefined'?ARR9:null);
 const arrOf=p=>[p.r[0]+12,p.r[1]+1000];NL.arrOf=arrOf;
 const ZL=[];
 P.forEach(p=>{const z={id:p.id,n:p.n,r:p.r.slice(),b:p.b,min:p.min,nl77:1};if(p.city)z.safe=1;else{z.mons=[p.mk];z.cnt=p.cnt;z.boss=[p.bk,p.r[0]+1000,p.r[1]+1000]}Z.push(z);ZL.push(z);
  try{if(S9.ZM9)S9.ZM9[p.id]=5}catch(e){}
  const a=arrOf(p);try{if(ARR)ARR.push({z:p.id,x:a[0],y:a[1]})}catch(e){}
  try{(window.__FA=window.__FA||{});if(p.mus)window.__FA[p.id]=p.mus}catch(e){}
  FZ77[p.id]=SURFX[p.id]||SURF[p.surf]||p.surf;
  try{if(AU.ZBED)AU.ZBED[p.id]=AMBX[p.id]||AMB[p.amb]||AMB.open}catch(e){}
  if(!p.city){try{NP[p.id]=(NP[p.kit]||NP.f).slice()}catch(e){}}
  try{const AP=window.__AMBP;if(AP&&!p.city)AP[p.id]=Object.assign({},AP[{forest:'ew1',high:'ew2',river:'rs'}[p.amb]||'re']||AP.re)}catch(e){}
  try{if(AU.SCN)AU.SCN[p.id]=SCN8[p.id]?SCN8[p.id].filter(e=>e[1]>0):p.city?(p.surf==='pier'?[['gull',.4],['splash',.25],['creak',.3],['talk',.25],['bell',.08]]:[['talk',.35],['coins',.2],['door',.15],['gull',.15],['bell',.1],['horse',.06]]):p.amb==='forest'?[['bird',.4],['leaves',.35],['creak',.25]]:p.amb==='high'?[['crow',.35],['wings',.25],['leaves',.15]]:p.sea?[['gull',.45],['splash',.2],['leaves',.2]]:[['bird',.4],['crow',.2],['leaves',.3]]}catch(e){}});
 IN.forEach(q=>{const z={id:q.id,n:q.n,r:q.r.slice(),b:.3,min:0,safe:1,inn:1,nl77:1};Z.push(z);ZL.push(z);FZ77[q.id]=SURF[q.surf];try{if(AU.ZBED)AU.ZBED[q.id]=['r_lp_market_1',.03,1200]}catch(e){}});
 /* ตารางโซนของดินแดนใจกลางสำหรับ zoneAt แบบเร็ว (ต้องเรียงติดกันท้าย Z) */
 try{ZL.i0=Z.indexOf(ZL[0]);ZL.x0=Math.min(...ZL.map(z=>z.r[0]));ZL.y0=Math.min(...ZL.map(z=>z.r[1]));if(ZL.i0>=0&&ZL.every((z,i)=>Z[ZL.i0+i]===z))window.__NLZ=ZL}catch(e){err('ตารางโซน',e)}
 /* อาณาเขตอสูร (เหมือน buildTerr ของระบบ AI): แบ่งตามแนวยาว ตัดแถบถิ่นบอสกว้าง 11 ช่องออก */
 const terr=z=>{try{if(!MAI.terr||!MAI.boss)return;const box=[z.r[0]+1,z.r[1]+1,z.r[2]-1,z.r[3]-1],bx=z.boss[1],by=z.boss[2];
   MAI.boss[z.id]=[Math.max(box[0],bx-7),Math.max(box[1],by-7),Math.min(box[2],bx+7),Math.min(box[3],by+7)];
   MAI.terr[z.id]={[z.mons[0]]:[[box[0],box[1],bx-12,box[3]],[bx+12,box[1],box[2],box[3]]]}}catch(e){err('อาณาเขต',e)}};
 ZL.forEach(z=>{if(z.mons)terr(z)});
 /* ---------- จุดต่างๆ ในแต่ละสถานที่ ---------- */
 const addW=o=>{if(W.some(a=>a.z===o.z&&a.n===o.n))return null;W.push(o);return o};
 const npc=o=>{try{if(typeof pushNpc9==='function'){pushNpc9(o);return o}}catch(e){}W.push(o);return o};
 const TN=['หลอมรวมลมปราณ','สร้างรากฐาน','แก่นทองคำ','วิญญาณแรกเริ่ม','เทพแปลงกาย'];
 const shopTxt={herb:'ร้านยาประจำท่า',herb_1:'ร้านโอสถระดับสร้างรากฐาน',herb_2:'ร้านโอสถระดับแก่นทองคำ',herb_3:'ร้านโอสถระดับวิญญาณแรกเริ่ม',smith_1:'ร้านศาสตราระดับสร้างรากฐาน',smith_2:'ร้านศาสตราระดับแก่นทองคำ',smith_3:'ร้านศาสตราระดับวิญญาณแรกเริ่ม',
  armor_1:'ร้านเกราะระดับสร้างรากฐาน',armor_2:'ร้านเกราะระดับแก่นทองคำ',armor_3:'ร้านเกราะระดับวิญญาณแรกเริ่ม',talman_1:'ร้านยันต์และคัมภีร์',gen:'ร้านของชำ',dk_black:'ร้านของต้องห้าม'};
 /* ร้านในดินแดนใจกลาง: ชนิดคน nls_ ตามด้วยรหัสร้าน เปิดรายการสินค้าเดียวกับร้านเดิม (shop9) แยกจากร้านเดิมที่ต้องมีที่เดียวในเมืองหลวง ตัวซ่อมของร้านเดิมจึงไม่ลบ */
 const shopNpc=(o,k)=>{try{if(!SH9[k]||typeof shop9!=='function')return null;const t='nls_'+k;if(!NPC7[t]){NPC7[t]=n=>shop9(n,k);VD['npc_'+t]=VD['npc_'+k]||.5;NPCDO[t]=(NPCDO[k]||'ซื้อสินค้า')}o.npc=t;return npc(o)}catch(e){err('ร้าน',e);return null}};
 const SN=['หลี่','จาง','หวัง','เฉิน','หลิว','หยาง','จ้าว','โจว','อู๋','สวี','ซุน','หม่า','จู','หู','กัว','เหอ','หลิน','ลั่ว','เกา','เจิ้ง'];
 const nm=(p,i)=>SN[(p.min*7+i*3+p.id.length)%SN.length];
 P.forEach(p=>{const a=arrOf(p),X=p.r[0],Y=p.r[1];
  const port=p.city?'เมืองท่า':'ท่าเรือ';
  npc({z:p.id,n:'นายท่า'+nm(p,0)+' ผู้ดูแล'+(/^ท่าเรือ/.test(p.n)?'':port)+p.n,x:a[0]+8,y:a[1]-6,npc:'nlport'});
  if(!p.city){npc({z:p.id,n:'กระดานภารกิจ'+p.n,x:a[0]+14,y:a[1]+6,npc:'nlquest'});
   const sh=p.min<10?'herb':p.min<20?'herb_1':p.min<30?'herb_2':'herb_3';shopNpc({z:p.id,n:shopTxt[sh]+' '+p.n+' เถ้าแก่'+nm(p,1),x:a[0]+20,y:a[1]-6},sh);
   addW({z:p.id,n:'ถิ่น'+MD[p.bk].n.replace(/ \(บอส\)$/,'')+' (บอสประจำถิ่น)',x:p.r[0]+1000,y:p.r[1]+1000});
   p.ore.forEach((o,i)=>addW({z:p.id,n:'สายแร่ที่ '+(i+1)+' '+p.n+' (กด Enter ขุดแร่)',x:X+o[0],y:Y+o[1],nlore:p.id+'_'+i}));
   for(let i=0;i<p.herb;i++)ND.push({z:p.id,id:(i%4===0&&I[p.uh])?p.uh:NP[p.id][i%NP[p.id].length],x:X+3+Math.floor(Math.random()*1993),y:Y+3+Math.floor(Math.random()*1993),dead:0});
   (p.pk||[]).forEach(k=>PEAKS.push({z:p.id,n:k[0],x:X+k[1],y:Y+k[2],h:k[3],r:k[4]}))}
  else{const cx=a[0]+40,cy=a[1];let i=0;
   npc({z:p.id,n:'ผู้แลกเงินและรับซื้อวัตถุดิบ '+p.n,x:cx,y:cy-8,npc:'trade'});npc({z:p.id,n:'หมอรักษา'+nm(p,2)+' '+p.n,x:cx+8,y:cy-8,npc:'healer'});npc({z:p.id,n:'โรงเตี๊ยมริมท่า '+p.n,x:cx+16,y:cy-8,npc:'nlinn'});
   p.shops.forEach(k=>{if(shopNpc({z:p.id,n:({herb:'ร้านโอสถ',smith:'ร้านศาสตรา',armor:'ร้านเกราะและเครื่องประดับ',talman:'ร้านยันต์และคัมภีร์',gen:'ร้านของชำ',dk:'ร้านของต้องห้าม'}[k.split('_')[0]]||shopTxt[k]||'ร้านค้า')+' '+p.n+(/^(herb|smith|armor|talman)/.test(k)?' (สินค้าทุกระดับของดินแดนใจกลาง)':''),x:cx+i*8,y:cy+8},k))i++});
   if(p.hub){addW({z:p.id,n:'ประตูหอการค้าสี่ธาตุ (ถึงแล้วกด Enter เข้า)',x:cx+30,y:cy,go:{x:29019,y:29017}})}}
  p.lm.forEach((l,i)=>addW({z:p.id,n:l[0],x:X+l[1],y:Y+l[2],lm:l[3],nllm:p.id+'_'+i}))});
 /* หอการค้าสี่ธาตุ (ห้องปิด กฎหมวด 20): ชั้นล่างพื้นไม้ ชั้นบนห้องประมูลปูพรม */
 {const hub=P.find(p=>p.hub),ha=arrOf(hub);
  addW({z:'nlh_hall',n:'ประตูออกสู่เมืองดาวสวรรค์ (ถึงแล้วกด Enter)',x:29019,y:29018,go:{x:ha[0]+70,y:ha[1]+1}});
  addW({z:'nlh_hall',n:'บันไดขึ้นห้องประมูลชั้นบน (ถึงแล้วกด Enter)',x:29036,y:29004,go:{x:29114,y:29016}});
  addW({z:'nlh_auc',n:'บันไดลงหอการค้าชั้นล่าง (ถึงแล้วกด Enter)',x:29114,y:29018,go:{x:29034,y:29004}});
  npc({z:'nlh_hall',n:'ผู้แลกเงินสมาคมพ่อค้าสี่ธาตุ',x:29008,y:29006,npc:'trade'});
  shopNpc({z:'nlh_hall',n:'แผงของแปลกจากทะเลนอก',x:29026,y:29006},'cap_exotic');
  npc({z:'nlh_hall',n:'นายท่าใหญ่สมาคมพ่อค้าสี่ธาตุ',x:29017,y:29010,npc:'nlport'});
  try{if(NPC7.auction)npc({z:'nlh_auc',n:'ผู้ดำเนินการประมูลหอการค้าสี่ธาตุ',x:29114,y:29006,npc:'auction'})}catch(e){}}
 /* ---------- อสูร: เกิดเฉพาะสถานที่ที่มีเจ้าอยู่ ---------- */
 const homeOK=(zid,x,y)=>{try{return !S9.homeOK9||S9.homeOK9(zid,x,y)}catch(e){return true}};
 const bossDead=k=>{try{return S.bd&&S.bd[k]&&Date.now()-S.bd[k]<BOSS_MS?S.bd[k]:0}catch(e){return 0}};
 function populate(zid){const z=Z.find(a=>a.id===zid),p=wildOf(zid);if(!z||!p||NL.pop[zid])return;let n=0;const k=z.mons[0],lx=z.boss[1],used=new Set(MS.filter(m=>m.z===zid).map(m=>m.x+','+m.y));used.add(z.boss[1]+','+z.boss[2]);
  for(let i=0;i<z.cnt;i++){for(let t=0;t<60;t++){const x=z.r[0]+8+Math.floor(Math.random()*(z.r[2]-z.r[0]-15)),y=z.r[1]+8+Math.floor(Math.random()*(z.r[3]-z.r[1]-15));if(Math.abs(x-lx)<=12||used.has(x+','+y))continue;if(homeOK(zid,x,y)){used.add(x+','+y);spawn(z,k,x,y);n++;break}}}
  if(!MS.some(m=>m.z===zid&&m.k===z.boss[0])){spawn(z,z.boss[0],z.boss[1],z.boss[2]);const m=MS[MS.length-1];const d=bossDead(z.boss[0]);if(d)m.dead=d}
  NL.pop[zid]=1;NL.last[zid]=Date.now();NL.popN++;return n}
 function depop(zid){const occ=MAI.occ;for(let i=MS.length-1;i>=0;i--){const m=MS[i];if(m.z!==zid)continue;try{if(occ){const kk=m.x+','+m.y;if(occ.get(kk)===m)occ.delete(kk)}}catch(e){}try{if(target===m)target=null}catch(e){}MS.splice(i,1)}delete NL.pop[zid];NL.depN++}
 NL.populate=populate;NL.depop=depop;
 const activeZ=()=>{const z=zoneAt(S.x,S.y);if(z&&wildOf(z.id))return z.id;try{if(z&&/^bd_sh/.test(z.id)&&S.shp&&wildOf(S.shp.z)&&!S.voy77)return S.shp.z}catch(e){}return ''};
 setInterval(()=>{try{const a=activeZ(),now=Date.now(),act=new Set();if(a)act.add(a);
   /* รอบ 104: ที่ที่ผู้ติดตามถูกสั่งไปล่าอสูร ต้องมีอสูรเกิดด้วยแม้เจ้าไม่อยู่ (เดิมอสูรเกิดเฉพาะที่เจ้าอยู่ ผู้ติดตามจึงไม่มีอะไรให้ล่า) เพิ่มได้ไม่เกิน 3 ที่ กันเครื่องหนัก */
   try{const FC=window.__FOCMD;if(FC&&typeof FC.FO==='function')FC.FO().forEach(o=>{if(o&&o.cmd&&o.cmd.m==='hunt'&&typeof o.z==='string'&&wildOf(o.z)&&act.size<4)act.add(o.z)})}catch(e){}
   NL.act=[...act];act.forEach(id=>{if(!NL.pop[id])populate(id);NL.last[id]=now});
   Object.keys(NL.pop).forEach(id=>{if(!act.has(id)&&now-(NL.last[id]||0)>90000)depop(id)})}catch(e){err('เกิดอสูร',e)}},1000);
 /* ---------- ข้อมูลในเซฟ ---------- */
 const st=()=>{let o=S.nl77;if(!o||typeof o!=='object'||Array.isArray(o))o=S.nl77={};['seen','v','q','tr','ore','done'].forEach(k=>{if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={}});return o};
 const sv=()=>{try{save()}catch(e){}};
 const R3=m=>R[Math.max(0,Math.min(R.length-1,m))][3];
 const giveSt=(t,mul)=>{const T2=[['sm',10],['sm',60],['sh',3],['sh',15],['sh',60],['sh',240]][Math.max(0,Math.min(5,t))];const n=Math.max(1,Math.round(T2[1]*mul));mny('gst,'+Math.max(0,Math.min(5,t))+','+mul,()=>{S[T2[0]]=(S[T2[0]]||0)+n});return n+' '+(T2[0]==='sm'?'หินกลาง':'หินสูง')};
 const gainXp=(v,w)=>{v=Math.max(0,Math.round(v));xpg('nlq,'+w,()=>{S.exp+=v});return F(v)};
 /* ---------- เข้าสถานที่ครั้งแรก จุดชมวิว และสมบัติซ่อน ---------- */
 let lastZ='';
 setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||!PM[z.id]){lastZ=z?z.id:'';return}const p=PM[z.id],o=st();
   if(z.id!==lastZ){lastZ=z.id;if(!o.seen[z.id]){o.seen[z.id]=1;sv();T(1200,()=>{if(zoneAt(S.x,S.y)===z)say(p.n+' '+p.rg+' '+p.intro)})}}
   const v=o.v[z.id]=o.v[z.id]||[];
   p.lm.forEach((l,i)=>{if(v.includes(i))return;const x=p.r[0]+l[1],y=p.r[1]+l[2];if(Math.hypot(x-S.x,y-S.y)>6)return;v.push(i);sv();fx(l[4]==='dawn'?'nldawn':'nldisc');
    say('ค้นพบ'+l[0]+' จุดชมวิว '+v.length+' จาก '+p.lm.length);chkDone(p)});
   const now=Date.now();if(now-(NL.hintT||0)>15000){const tr=(o.tr[z.id]=o.tr[z.id]||[]);p.tr.forEach((q,i)=>{if(tr.includes(i))return;const x=p.r[0]+q[1],y=p.r[1]+q[2],d=Math.hypot(x-S.x,y-S.y);if(d<=((S.step|0)>=50?40:14)&&d>1.5){/* รอบ 85: จิตสัมผัสขั้นหลอมความว่างเปล่ารู้สึกสมบัติได้ไกล 40 ก้าว */NL.hintT=now;say('มีปราณสมบัติทาง'+rel9(x-S.x,y-S.y)+' ราว '+Math.round(d)+' ก้าว')}})}}catch(e){err('สำรวจ',e)}},800);
 const rel9=(dx,dy)=>{try{if(typeof rel==='function')return rel(dx,dy)}catch(e){}const a=Math.atan2(dy,dx);const D=['ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ','เหนือ','ตะวันออกเฉียงเหนือ'];return D[(Math.round(a/(Math.PI/4))+8)%8]};
 const TRW=[[['pill_xp2',2],['herb_sp',3]],[['pill_xp4',2],['pill_xp5',1]],[['pill_xp6',2],['pill_hp6',2]],[['pill_xp8',1],['pill_hp8',2]],[['pill_xp9',1],['pill_hp9',2]],[['pill_xp9',2],['pill_hp9',3]]];/* รอบ 84: ระดับ 5 แดนรอยแยกนภา ได้สมุนไพรประจำถิ่นด้วย */
 function dig(p,i){const o=st(),tr=(o.tr[p.id]=o.tr[p.id]||[]);if(tr.includes(i))return say('ที่นี่ขุดสมบัติไปแล้ว');if(NL.busy)return;NL.busy=1;const q=p.tr[i],t=Math.min(5,Math.floor(p.min/10)),ty=q[0];
  const step=ty==='vine'?'nlvine':ty==='cave'?'nlcave':'nldig';fx(step);say(ty==='vine'?'ฟันเถาวัลย์ที่ปกคลุมพื้นดินออก':ty==='cave'?'ผลักประตูหินของถ้ำพำนักโบราณที่ซ่อนอยู่':'ขุดดินตรงที่ปราณสมบัติแรงที่สุด');
  T(ty==='cave'?1500:1300,()=>{fx('nlchest');T(1300,()=>{NL.busy=0;if(tr.includes(i))return;tr.push(i);const g=Math.max(1,p.g||1),L=itx('nldg,'+p.id+'.'+i+','+p.id,()=>{const L=TRW[t].map(a=>{if(I[a[0]]){add(a[0],a[1]);return I[a[0]].n+' '+a[1]}return ''}).filter(Boolean);add('nlcore'+g,2);L.push(I['nlcore'+g].n+' 2');if(t>=5&&I[p.uh]){add(p.uh,2);L.push(I[p.uh].n+' 2')}return L});const s=giveSt(t,1.5);snd('chestclose',.45,.6);sv();
    say('พบหีบสมบัติ ได้ '+L.join(' ')+' และ '+s+' สมบัติที่นี่ '+tr.length+' จาก '+p.tr.length);if(!p.city)chkDone(p)})})}
 const OREY=[[['rock',2],['ore',2]],[['ore',3],['rock',2]],[['gold_ore',3]],[['gold_ore',5]],[['gold_ore',8]],[['gold_ore',12]]];
 function mine(w){const o=st(),now=Date.now(),last=+o.ore[w.nlore]||0;if(now-last<1200000)return say('เพิ่งขุดไป ขุดได้อีกใน '+Math.ceil((1200000-(now-last))/60000)+' นาที');if(NL.busy)return;NL.busy=1;const p=PM[w.z],t=Math.min(5,Math.floor(p.min/10));
  fx('nlmine');say('เหวี่ยงจอบขุดสายแร่');T(1500,()=>{NL.busy=0;o.ore[w.nlore]=Date.now();const L=OREY[t].map(a=>{if(I[a[0]]){const q=a[1]+Math.floor(Math.random()*2);add(a[0],q,'nlmn,'+t);return I[a[0]].n+' '+q}return ''}).filter(Boolean);
   let x='';if(Math.random()<.35){x=' และพบหินวิญญาณดิบปนอยู่ ได้ '+giveSt(t,.3)}sv();say('ขุดสายแร่ได้ '+L.join(' ')+x)})}
 /* ---------- Enter: ขุดแร่ ขุดสมบัติ ---------- */
 {const oe=A.enter;A.enter=function(){try{if(!PEND&&mode==='play'&&S.hp>0){const z=zoneAt(S.x,S.y);if(z&&PM[z.id]){const p=PM[z.id];
   const w=W.find(q=>q.nlore&&q.z===z.id&&Math.hypot(q.x-S.x,q.y-S.y)<=1.6);if(w)return mine(w);
   const o=st(),tr=o.tr[z.id]||[];for(let i=0;i<p.tr.length;i++){if(tr.includes(i))continue;const q=p.tr[i];if(Math.hypot(p.r[0]+q[1]-S.x,p.r[1]+q[2]-S.y)<=1.6)return dig(p,i)}}}}catch(e){err('Enter',e)}return oe.apply(this,arguments)}}
 /* ---------- ภารกิจประจำถิ่น 4 อย่าง ---------- */
 const QN=[['ล่า','ล่า'],['ส่ง','ส่งแก่นอสูร'],['สำรวจ','สำรวจ'],['ปราบ','ปราบบอส']];
 const qOf=p=>{const o=st();return o.q[p.id]=o.q[p.id]||{a:[0,0,0,0],d:[0,0,0,0],k:0}};
 const qInfo=(p,i)=>{const q=qOf(p),g=p.g,mon=MD[p.mk].n,b=MD[p.bk].n.replace(/ \(บอส\)$/,'');
  if(i===0)return{t:'ล่า'+mon+' 25 ตัว',pr:Math.min(25,q.k|0)+' จาก 25',ok:(q.k|0)>=25};
  if(i===1){const h=cnt9('nlcore'+g);return{t:'ส่ง'+I['nlcore'+g].n+' 5 ก้อน ให้หอการค้า',pr:'มี '+h+' ก้อน',ok:h>=5}}
  if(i===2){const v=(st().v[p.id]||[]).length;return{t:'สำรวจจุดชมวิวทั้ง '+p.lm.length+' แห่งของ'+p.n,pr:v+' จาก '+p.lm.length,ok:v>=p.lm.length}}
  return{t:'ปราบ'+b+' บอสประจำถิ่น',pr:q.bk?'ปราบแล้ว':'ยังไม่ได้ปราบ',ok:!!q.bk}};
 const cnt9=id=>{try{return (S.inv.find(a=>a.id===id)||{q:0}).q|0}catch(e){return 0}};
 const QR=[[.25,1],[.2,.6],[.15,.6],[.4,2]];
 function questMenu(n){const p=PM[n.z];if(!p||p.city)return say('ที่นี่ไม่มีภารกิจ');const q=qOf(p);
  const it=[0,1,2,3].map(i=>{const f=qInfo(p,i);return{t:(q.d[i]?'สำเร็จแล้ว ':q.a[i]?(f.ok?'ทำครบแล้ว กด Enter รับรางวัล ':'กำลังทำ '):'ยังไม่รับ ')+f.t+(q.d[i]?'':' ('+f.pr+')'),i}});
  menu(n.n+' ภารกิจของ'+p.n,it,{ent:x=>{const i=x.i,f=qInfo(p,i);if(q.d[i]){mode='play';mn=null;return say('ภารกิจนี้สำเร็จไปแล้ว')}
   if(!q.a[i]){q.a[i]=1;if(i===0)q.k=0;fx('nlqacc');sv();mode='play';mn=null;return say('รับภารกิจ '+f.t+' แล้ว ป้ายภารกิจผูกไว้ที่เอว')}
   if(!f.ok){mode='play';mn=null;return say('ยังทำไม่ครบ '+f.t+' ตอนนี้ '+f.pr)}
   if(i===1&&!remN('nlcore'+p.g,5,'nlqs,'+p.id)){mode='play';mn=null;return say('แก่นอสูรไม่พอ')}
   q.d[i]=1;const xp=gainXp(R3(p.min)*QR[i][0],i+'_'+p.id+','+p.min),s=giveSt(Math.min(5,Math.floor(p.min/10)),QR[i][1]);fx('nlqrwd');sv();mode='play';mn=null;say('ส่งภารกิจ '+f.t+' สำเร็จ ได้แต้มฝึกฝน '+xp+' และ '+s);chkDone(p)}})}
 KILLH.push(m=>{try{const p=wildOf(m.z);if(!p)return;const q=qOf(p);if(m.k===p.mk&&q.a[0]&&!q.d[0]){q.k=(q.k|0)+1;if(q.k===25)say('ล่า'+MD[p.mk].n+' ครบ 25 ตัวแล้ว กลับไปส่งที่กระดานภารกิจ')}
   if(m.k===p.bk&&!q.bk){q.bk=1;if(q.a[3])say('ปราบบอสประจำถิ่น'+p.n+'แล้ว กลับไปส่งที่กระดานภารกิจ')}}catch(e){err('นับอสูร',e)}});
 function chkDone(p){try{if(p.city)return;const o=st();if(o.done[p.id])return;const q=qOf(p),v=(o.v[p.id]||[]).length,tr=(o.tr[p.id]||[]).length;
  if(q.d.every(Boolean)&&v>=p.lm.length&&tr>=p.tr.length){o.done[p.id]=1;const xp=gainXp(R3(p.min)*.5,'4_'+p.id+','+p.min),s=giveSt(Math.min(5,Math.floor(p.min/10)),3);add('nlcore'+p.g,3,'nlqd,'+p.id);fx('nlqrwd');sv();
   say('สำรวจ'+p.n+'ครบแล้ว ได้แต้มฝึกฝน '+xp+' '+s+' และ'+I['nlcore'+p.g].n+' 3 ก้อน')}}catch(e){err('สำรวจครบ',e)}}
 /* ---------- บันทึกการสำรวจ (Shift V) ---------- */
 const progTxt=p=>{const o=st(),v=(o.v[p.id]||[]).length,tr=(o.tr[p.id]||[]).length;if(p.city)return 'จุดชมวิว '+v+' จาก '+p.lm.length+' สมบัติ '+tr+' จาก '+p.tr.length;const q=qOf(p);return(o.done[p.id]?'สำรวจครบแล้ว ':'')+'จุดชมวิว '+v+' จาก '+p.lm.length+' สมบัติ '+tr+' จาก '+p.tr.length+' ภารกิจ '+q.d.filter(Boolean).length+' จาก 4'};
 function journal(){if(S.voy77)return voyMenu();const o=st(),seen=P.filter(p=>o.seen[p.id]);snd('pageturn',.6);
  if(!seen.length)return say('ยังไม่เคยไปดินแดนใจกลาง ขึ้นเรือเหาะแล้วเลือกเดินทางไกล');
  const done=P.filter(p=>!p.city&&o.done[p.id]).length;
  menu('บันทึกการสำรวจดินแดนใจกลาง เคยไป '+seen.length+' จาก '+P.length,[{t:'ตำนานดินแดนใจกลาง',lo:1},{t:'บันทึกอสูร เชื้อสาย ที่มา และตำนาน',bs:1},{t:'เนื้อเรื่องแดนรอยแยกนภา',sto:1},{t:'การชุบร่างกายธาตุของเจ้า',tp:1}].concat(seen.map(p=>({t:p.n+' '+p.rg+(p.city?' เมือง':' เหมาะกับ'+realmName(p.min))+(p.er&&NL.ERN?' ดินแดนธาตุ'+NL.ERN[p.er]:'')+' '+progTxt(p),p}))),{ent:x=>{if(x.lo){mode='play';mn=null;return NL.lore()}if(x.bs&&NL.bestiary){mode='play';mn=null;return NL.bestiary()}if(x.sto&&NL.story){mode='play';mn=null;return NL.story()}if(x.tp){mode='play';mn=null;return NL.temper()}snd('BookFlip1',.6);say(x.p.n+' '+x.p.intro)}})}
 A.nljour=journal;if(!KEYS['S+v'])KEYS['S+v']='nljour';if(!MAIN.some(m=>m[1]==='S+KeyV'))MAIN.push(['บันทึกการสำรวจดินแดนใจกลาง และฉีกมิติตอนเรือเดินทาง (Shift V)','S+KeyV']);
 /* ---------- คนในดินแดนใจกลาง ---------- */
 Object.assign(NPCDO,{nlport:'ฟังเรื่องสถานที่ ความคืบหน้าการสำรวจ และวิธีเดินทางด้วยเรือเหาะ',nlquest:'รับและส่งภารกิจประจำถิ่น',nlinn:'สั่งอาหารและพักฟื้น'});
 ['nlport','nlquest','nlinn'].forEach(k=>{VD['npc_'+k]=.5});
 NPC7.nlport=n=>{const p=PM[n.z]||P.find(q=>q.hub);menu(n.n,[{t:'ฟังเรื่องของ'+p.n,a:'i'},{t:'ของหายากประจำถิ่นและที่ใช้',a:'r'},{t:'ความคืบหน้าการสำรวจที่นี่',a:'p'},{t:'บันทึกการสำรวจทั้งดินแดน',a:'j'},{t:'วิธีเดินทางด้วยเรือเหาะ',a:'h'},{t:'ตำนานดินแดนใจกลาง และเหตุที่อสูรที่นี่เก่งกว่า',a:'l'},{t:'ดินแดนประจำธาตุ และการชุบร่างกายของเจ้า',a:'t'}].concat(p.city?[]:[{t:'ตำนานอสูรประจำถิ่นนี้',a:'b'}]),{ent:x=>{if(x.a==='b'){const LG=window.__LEG84||{};return say([p.mk,p.bk].filter(k=>LG[k]).map(k=>LG[k][0]+' ที่มา '+LG[k][1]+' ตำนาน '+LG[k][2]).join(' / '))}if(x.a==='l'){mode='play';mn=null;return NL.lore()}if(x.a==='t'){mode='play';mn=null;return NL.temper()}
   if(x.a==='i')return say(p.n+' '+p.rg+' '+p.intro);if(x.a==='r')return say(rareTxt(p));if(x.a==='p')return say(p.n+' '+progTxt(p));if(x.a==='j'){mode='play';mn=null;return journal()}
   readL('เดินทางในดินแดนใจกลาง',['ขึ้นเรือเหาะของตัวเอง หรือเป็นแขกบนเรือคนอื่น','เข้าห้องบังคับเรือ เลือกเดินทางไกล','เรือระดับสูงสุดใช้เวลาระหว่างสถานที่ราว 2 ถึง 5 นาที เรือระดับต่ำกว่าช้ากว่า','ข้ามทะเลกลับทวีปรอบนอก 5 ถึง 10 นาที','ระหว่างทางกด Shift V ฉีกมิติย่นทาง ครั้งละ 10 หินสุดยอด'])}})};
 NPC7.nlquest=n=>questMenu(n);
 NPC7.nlinn=n=>{const L=(typeof FOODS18!=='undefined'?FOODS18:[]).filter(id=>I[id]&&I[id].cp).map(id=>({t:'สั่ง'+I[id].n+' ราคา '+F(I[id].cp)+' เหรียญทอง',id}));L.push({t:'พักฟื้นในห้องพัก ฟื้นเลือดและลมปราณเต็ม ราคา 200 เหรียญทอง',rest:1});
  menu(n.n+' (มีเหรียญทอง '+F(Math.floor(+S.coin||0))+')',L,{ent:x=>{mode='play';mn=null;const c=x.rest?200:I[x.id].cp;if(Math.floor(+S.coin||0)<c)return say('เหรียญทองไม่พอ ต้องใช้ '+F(c));
   mny('inn,'+(x.rest?'rest':x.id),()=>{S.coin-=c});fx('nlinn');if(x.rest){S.hp=mhp();S.qi=mqi();sv();return say('พักในห้องพักโรงเตี๊ยม เลือดและลมปราณเต็มแล้ว')}T(1200,()=>{add(x.id,1,'inn,'+x.id);try{eatFood(x.id)}catch(e){}})}})};
 /* ---------- เรือเหาะ: เดินทางไกลข้ามทะเลและฉีกมิติ ----------
    เวลา (เรือระดับสูงสุด): ทวีปรอบนอกกับดินแดนใจกลาง 5 นาที ระหว่างสถานที่ในดินแดนใจกลาง 2 ถึง 5 นาทีตามระยะ เรือระดับสูง กลาง ต่ำ ช้าลงเป็น 6/5 8/5 และ 10/5 เท่า
    เผาหินวิญญาณในเรือตามเวลาเดินทางจริง (อัตรา burn ต่อวินาที) ฉีกมิติจ่าย 10 หินสุดยอดต่อครั้ง สุดยอด 4 ครั้งถึง สูง 7 กลาง 13 ต่ำ 25 โอกาสพลาด 0 10 25 40 เปอร์เซ็นต์ */
 const TMUL=[0,2,1.6,1.2,1],TEARN=[0,25,13,7,4],TEARF=[0,.4,.25,.1,0],TEARC=10000000;NL.TMUL=TMUL;NL.TEARN=TEARN;NL.TEARF=TEARF;
 const tierOf=id=>({s18_1:1,s18_2:2,s18_3:3,s18_4:4})[id]||0;
 const ctr=p=>[p.r[0]+1000,p.r[1]+1000];
 const tIn=(t,x,y,p)=>{const c=ctr(p),d=Math.hypot(c[0]-x,c[1]-y);return Math.round((120+Math.max(0,Math.min(1,(d-3000)/28000))*180)*TMUL[t])};
 const tOut=t=>Math.round(300*TMUL[t]);NL.tIn=tIn;NL.tOut=tOut;
 const tvT=v=>v>=60?Math.floor(v/60)+' นาที'+(v%60?' '+v%60+' วินาที':''):v+' วินาที';
 NL.inLand=z=>isNL(z);NL.chart=()=>fx('nlchart');
 NL.extra=(L,id)=>{try{const d=I[id],t=tierOf(id);if(!t)return L;const G=P.filter(p=>p.gate);return G.map(p=>({nl77:'in',t:'ข้ามทะเลไปดินแดนใจกลาง '+p.n+' ('+p.rg+') ใช้เวลา '+tvT(tOut(t))+' เผาหิน '+priceTxt(d.burn*tOut(t)),p,ts:tOut(t)})).concat(L)}catch(e){err('ปลายทางเรือ',e);return L}};
 NL.menu=(id,here)=>{const d=I[id],t=tierOf(id);if(!t)return say('เรือลำนี้เดินทางไกลไม่ได้');const sp=S.shp||{x:here.r[0],y:here.r[1]};fx('nlchart');
  const L=P.filter(p=>p.id!==here.id&&(p.min||0)<=d.far&&(p.min||0)<=S.step).map(p=>({p,ts:tIn(t,sp.x,sp.y,p)})).sort((a,b)=>a.ts-b.ts).map(e=>({t:e.p.n+' '+e.p.rg+(e.p.city?' เมือง':' เหมาะกับ'+realmName(e.p.min))+' ใช้เวลา '+tvT(e.ts)+' เผาหิน '+priceTxt(d.burn*e.ts),nl77:'in',p:e.p,ts:e.ts}));
  L.unshift({t:'กลับทวีปรอบนอก ใช้เวลา '+tvT(tOut(t))+' เผาหิน '+priceTxt(d.burn*tOut(t)),back:1});
  menu('เดินทางไกลด้วย'+shortN(id)+' หินในเรือ '+priceTxt(bfOf(id)),L,{ent:x=>{if(x.back){const O=((window.__T11&&window.__T11.DEST)||[]).filter(e=>{const z=zoneAt(e.x,e.y);return z&&z.id===e.id&&!isNL(z)&&(z.min||0)<=d.far&&(z.min||0)<=S.step});
     if(!O.length){mode='play';mn=null;return say('ไม่มีปลายทางในทวีปรอบนอกที่เรือลำนี้ไปได้')}return menu('กลับทวีปรอบนอก ใช้เวลา '+tvT(tOut(t)),O.map(e=>({t:e.t,e})),{ent:y=>{mode='play';mn=null;NL.go(id,{nl77:'out',e:y.e,ts:tOut(t)})}})}
    mode='play';mn=null;NL.go(id,x)}})};
 const destOf=x=>{if(x.nl77==='out')return{x:x.e.x,y:x.e.y,z:x.e.id,n:x.e.t};const a=arrOf(x.p);return{x:a[0]+20,y:a[1],z:x.p.id,n:x.p.n}};
 NL.go=(id,x)=>{try{const d=I[id],t=tierOf(id);if(!d||!t)return say('เรือลำนี้เดินทางไกลไม่ได้');if(S.voy77)return voyMenu();if(!S.shp||S.shp.id!==id)return say('ต้องวางเรือและอยู่ในเรือก่อน');
   const z=zoneAt(S.x,S.y);if(!z||!/^bd_sh/.test(z.id))return say('ต้องอยู่ในเรือของเจ้าก่อนจึงออกเดินทางไกลได้');
   const TS=Math.max(30,x.ts|0),need=d.burn*TS;if(bfOf(id)<need)return say('หินวิญญาณในเรือไม่พอ ต้องใช้ '+priceTxt(need)+' มี '+priceTxt(bfOf(id)));
   const to=destOf(x);bfSet(id,bfOf(id)-need);const now=Date.now();S.voy77={id,t,to,t0:now,end:now+TS*1000,tot:TS,fx:S.shp.x,fy:S.shp.y,k:x.nl77,nx:now+60000,ev:now+45000+Math.random()*30000,sea:(x.p&&x.p.sea)||((PM[(S.shp||{}).z]||{}).sea)?1:0};
   voyStart(1);say('เรือออกเดินทางไป '+to.n+' ใช้เวลา '+tvT(TS)+hintS('nlv','กด Shift V ฟังสถานะหรือฉีกมิติ',''));sv()}catch(e){err('ออกเดินทาง',e)}};
 const ENGo=()=>window.__SHENG||{};
 function voyStart(first){try{window.__SHTRVSET&&window.__SHTRVSET(1)}catch(e){}try{ENGo().on=true}catch(e){}try{window.__SHSND&&window.__SHSND.start()}catch(e){}if(first){snd('levit',.55,.4);mp18('shiprev')}}
 function arrive(){const v=S.voy77;if(!v)return;delete S.voy77;NL.arr++;const id=v.id,to=v.to;try{window.__SHTRVSET&&window.__SHTRVSET(0)}catch(e){}let ok=false;
  const tries=[[0,0],[6,0],[-6,0],[0,6],[0,-6],[10,5],[-10,5],[12,-8],[-12,-8],[16,0],[-16,0],[20,10],[24,-10]];for(let r=28;r<=90;r+=10)for(let k=0;k<12;k++){const a=k*Math.PI/6;tries.push([Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r)])}/* รอบ 83: หาที่จอดไกลขึ้นถึง 90 ก้าว เมื่อลานจอดมีเรือลำอื่นหรือคนขวาง */
  try{if(SH&&S.shp&&S.shp.id===id)for(const q of tries){if(SH.deploy(id,to.x+q[0],to.y+q[1],true)){ok=true;break}}}catch(e){err('จอดเรือ',e)}
  try{window.__SHSND&&window.__SHSND.land()}catch(e){}
  const z=zoneAt(S.x,S.y);if(ok){if(z&&SH.deckOf&&SH.deckOf(z.id))say('เรือลงจอดที่ '+to.n+' แล้ว');else say('เรือเหาะของเจ้าจอดที่ '+to.n+' แล้ว')}
  else{const inShip=!!(z&&(/^bd_sh/.test(z.id)||/^bd_shr\d+$/.test(z.id)));try{S.shp=null;if(SH&&SH.clear)SH.clear()}catch(e){}if(inShip){let q=null;try{q=window.__SHNEAR&&window.__SHNEAR(to.x,to.y,to.z)}catch(e){}const qz=q&&zoneAt(q[0],q[1]);if(!q||!qz||qz.id!==to.z){q=[to.x,to.y];for(const t of tries){const x=to.x+t[0],y=to.y+t[1],zz=zoneAt(x,y);if(zz&&zz.id===to.z&&!solidAt(x,y)&&!W.some(w=>w.npc&&w.z===zz.id&&w.x===x&&w.y===y)){q=[x,y];break}}}posAllow(3000);S.x=q[0];S.y=q[1];try{posNote()}catch(e){}}
   say('ถึง '+to.n+' แล้ว ไม่มีที่จอดเรือ เก็บเข้ากระเป๋าให้แล้ว')}
  sv();try{render()}catch(e){}}
 NL.arrive=arrive;
 /* เหตุการณ์ระหว่างทาง: ทะเลมีน้ำวน ภูเขาไฟใต้ทะเล อสูรทะเลชนเรือ เรือโจรเซียน เศษเรืออับปาง กลางฟ้ามีพายุ ไม่มีครั้งไหนทำให้ตาย */
 function voyEvent(v){const sea=v.sea,r=Math.random(),hurt=f=>{S.hp=Math.max(1,Math.floor(S.hp-mhp()*f))};let c,m;
  if(r<.18){c=sea?'nlwave':'nlstorm';v.end+=20000;m=sea?'น้ำวนยักษ์ก่อตัวกลางทะเลข้างหน้า คลื่นสูงซัดกราบเรือ เรือต้องอ้อมไกล ช้าลง 20 วินาที':'พายุฟ้าคะนองขวางทาง สายฟ้าแลบรอบเรือ เรือต้องลดเพดานบิน ช้าลง 20 วินาที'}
  else if(r<.34){c=sea?'nlquake':'nlstorm';v.end+=15000;m=sea?'ภูเขาไฟใต้ทะเลระเบิด น้ำเดือดพลุ่งขึ้นเป็นภูเขาน้ำ เรือต้องเลี่ยง ช้าลง 15 วินาที':'ลมกรรโชกปะทะหัวเรือ เรือต้องฝ่าลม ช้าลง 15 วินาที'}
  else if(r<.56){c='nlram';const w=v.t>=2;if(!w)hurt(.1);m=sea?'อสูรทะเลขนาดใหญ่พุ่งชนท้องเรือ':'อสูรนกตัวใหญ่โฉบชนกราบเรือ';m+=w?' ค่ายกลป้องกันเรือรับแรงไว้ได้ เรือสั่นแต่ไม่เป็นไร':' เรือลำนี้ไม่มีค่ายกลป้องกัน เจ้าล้มกระแทกพื้นเรือ เสียเลือด 10 เปอร์เซ็นต์'}
  else if(r<.78){c='nlpir';hurt(.12);const ck='nlm'+String(Math.min(59,S.step|0)).padStart(2,'0'),cc=COIN[ck]||[50,100],g=Math.max(20,Math.round((cc[0]+cc[1])*1.5));mny('pir,'+Math.min(59,S.step|0),()=>{S.coin=Math.floor(+S.coin||0)+g});m='เรือโจรเซียนเทียบกราบ โจรกระโดดขึ้นดาดฟ้าตะโกนลั่น ดาบฟันโดนเกราะของเจ้า เสียเลือด 12 เปอร์เซ็นต์ เจ้าเตะโจรตกเรือไปทีละคน ได้ถุงเงินที่โจรทำตก '+F(g)+' เหรียญทอง'}
  else{c='nlwreck';const s=giveSt(Math.min(5,Math.floor(S.step/10)),.2);m=(sea?'พบเศษเรืออับปางลอยน้ำ ':'พบซากเรือเหาะลอยค้างกลางเมฆ ')+'เกี่ยวหีบเล็กขึ้นมาได้ ข้างในมี '+s}
  fx(c);say(m)}
 setInterval(()=>{try{const v=S.voy77;if(!v)return;const now=Date.now();if(!Number.isFinite(v.end)||!I[v.id]){delete S.voy77;try{window.__SHTRVSET&&window.__SHTRVSET(0)}catch(e){}return}
   if(now>=v.end)return arrive();if(NL.busy)return;
   if(now>=v.ev&&v.end-now>40000){v.ev=now+50000+Math.random()*30000;if(Math.random()<.5)voyEvent(v)}
   if(now>=v.nx){v.nx=now+60000;say('เรือเหาะกำลังมุ่งหน้าไป '+v.to.n+' อีก '+tvT(Math.ceil((v.end-now)/1000))+' ถึง')}}catch(e){err('เดินทาง',e)}},1000);
 /* ฉีกมิติ */
 function voyMenu(){const v=S.voy77;if(!v)return say('ตอนนี้เรือไม่ได้เดินทางไกล');const now=Date.now(),left=Math.max(0,Math.ceil((v.end-now)/1000)),per=v.tot/TEARN[v.t],nT=Math.ceil(left/per);
  menu('เรือกำลังเดินทางไป '+v.to.n+' อีก '+tvT(left)+' ถึง',[{t:'ฟังสถานะการเดินทาง',a:'s'},{t:'ฉีกมิติย่นทาง ครั้งละ '+priceTxt(TEARC)+' ย่นได้ราว '+tvT(Math.round(per))+' โอกาสพลาด '+Math.round(TEARF[v.t]*100)+'%',a:'t'},].concat(['nltal1','nltal2'].filter(id=>cnt9(id)>0).map(id=>({t:'ใช้'+I[id].n+' มี '+cnt9(id)+' แผ่น',tal:id})),[{t:'ปิดเมนู',a:'x'}]),{ent:x=>{if(x.a==='x'){mode='play';mn=null;return say('ปิดเมนู')}if(x.tal){mode='play';mn=null;return useTal(x.tal)}
   if(x.a==='s')return say(shortN(v.id)+' ไป '+v.to.n+' อีก '+tvT(Math.max(0,Math.ceil((v.end-Date.now())/1000)))+' ถึง');tear()}})}
 function tear(){const v=S.voy77;if(!v)return;if(NL.busy)return say('กำลังฉีกมิติอยู่');const pv=mn;
  payMenu(TEARC,'ค่าฉีกมิติ',()=>{mode='play';mn=null;const w=S.voy77;if(!w)return;NL.busy=1;NL.tear++;const ok=Math.random()>=TEARF[w.t];fx(ok?'nltear':'nltearx');say('ฉีกมิติข้างหน้าแล้ว');
   T(1600,()=>{NL.busy=0;const u=S.voy77;if(!u)return;if(!ok)return say('ฉีกมิติไม่ติด เสียหินสุดยอดเปล่า โอกาสพลาด '+Math.round(TEARF[u.t]*100)+'%');
    u.end-=Math.round(u.tot/TEARN[u.t]*1000);const left=Math.ceil((u.end-Date.now())/1000);sv();if(left<=3){say('เรือพุ่งผ่านรอยฉีกมิติ โผล่เหนือ '+u.to.n);return T(800,arrive)}say('เรือพุ่งผ่านรอยฉีกมิติ ย่นทางไปได้ อีก '+tvT(left)+' ถึง '+u.to.n)})},()=>{if(mode==='menu'&&mn&&/^ชำระค่า/.test(mn.t))return;mode='play';mn=null},'tear')}
 function useTal(id){const u=S.voy77;if(!u)return say('ใช้ได้เฉพาะตอนเรือเดินทางไกล');if(!remN(id,1,'ntal,'+id))return say('ไม่มียันต์แผ่นนี้แล้ว');const pc=id==='nltal2'?.25:.1;u.end-=Math.round(u.tot*pc*1000);sv();const left=Math.ceil((u.end-Date.now())/1000);
  if(left<=3){say('ยันต์ทำงาน ลมปราณห่อเรือพุ่งไปข้างหน้า โผล่เหนือ '+u.to.n);return T(800,arrive)}say('ยันต์ทำงาน ย่นทางไป '+Math.round(pc*100)+'% อีก '+tvT(left)+' ถึง '+u.to.n)}
 NL.voyMenu=voyMenu;NL.tear=tear;NL.useTal=useTal;/* รอบ 236: ไม่เปิด voyEvent ออกหน้าต่างแล้ว (เรียกจากคอนโซลซ้ำๆ เพื่อเก็บเหรียญจากเหตุการณ์กลางทางได้) ใช้ภายในบล็อกนี้ที่เดียว */
 /* เดินทางค้างไว้ตอนปิดเกม: กลับเข้ามาแล้วเดินทางต่อ ถ้าเลยเวลาแล้วถึงทันที */
 T(3500,()=>{const v=S.voy77;if(!v)return;const z=zoneAt(S.x,S.y);if(!v.to||!Number.isFinite(v.end)||!S.shp||S.shp.id!==v.id||!z||!/^bd_sh/.test(z.id)){delete S.voy77;try{window.__SHTRVSET&&window.__SHTRVSET(0)}catch(e){}sv();return}
  voyStart(0);if(Date.now()>=v.end)T(1500,arrive);else say('เรือเหาะยังเดินทางต่อไป '+v.to.n+' อีก '+tvT(Math.ceil((v.end-Date.now())/1000))+' ถึง')});
 /* ระหว่างเดินทางไกล ขับเรือเองไม่ได้ */
 try{const D=window.__DRV;if(D&&typeof D.sitShip==='function'){const o=D.sitShip;D.sitShip=function(){if(S.voy77)return say('เรือกำลังเดินทางไกล นั่งหางเสือไม่ได้ กด Shift V');return o.apply(this,arguments)}}}catch(e){}
 /* ---------- เหตุการณ์ในสถานที่: สัตว์อสูรคลั่ง และปราณฟ้าดินพุ่ง ---------- */
 setInterval(()=>{try{if(mode!=='play'||S.voy77)return;const z=zoneAt(S.x,S.y),p=z&&wildOf(z.id);if(!p||!NL.pop[z.id])return;const now=Date.now();if(now<(NL.evT||0))return;NL.evT=now+480000+Math.random()*300000;if(Math.random()>.5)return;NL.ev++;
   if(Math.random()<.55){let n=0;for(let i=0;i<14&&n<10;i++){const a=Math.random()*Math.PI*2,r=9+Math.random()*8,x=Math.round(S.x+Math.cos(a)*r),y=Math.round(S.y+Math.sin(a)*r);const q=zoneAt(x,y);if(!q||q.id!==z.id||Math.abs(x-z.boss[1])<=12||!homeOK(z.id,x,y)||(x===S.x&&y===S.y)||MS.some(m=>m.x===x&&m.y===y&&!m.dead))continue;spawn(z,p.mk,x,y);n++}
    fx('nlsurge');say('สัตว์อสูรคลั่ง '+MD[p.mk].n+' '+n+' ตัวพุ่งออกมารอบตัวเจ้า')}
   else{const x=S.x,y=S.y;NL.vein={z:z.id,x,y,t:now+300000};snd('swell',.5);snd('cast_heal',.4,.4);say('ปราณพุ่งขึ้นตรงที่เจ้ายืน นั่งสมาธิตรงนี้ภายใน 5 นาที ได้แต้ม 2 เท่า')}}catch(e){err('เหตุการณ์',e)}},20000);
 const medVein183=()=>{const v=NL.vein;if(!v||Date.now()>v.t)return 0;const z=zoneAt(S.x,S.y);if(!z||z.id!==v.z||Math.hypot(S.x-v.x,S.y-v.y)>2)return 0;return 2*medZB183(z)};medReg183('vein','ปราณฟ้าดินพุ่งขึ้นจากใต้ดิน',medVein183);
 setInterval(()=>{try{const v=NL.vein;if(!v||!S.med)return;if(Date.now()>v.t){NL.vein=null;return}const b=medVein183();if(b)medAdd183(medBase()*b*spd,'vein')}catch(e){}},1000);
 /* รอบ 88 แก้บัค: ข่าวรอบ 77 เดิมเพิ่มหลังข่าวรอบ 78 ถึง 87 จึงได้เลขสูงสุด ประกาศล่าสุดตอนเข้าเกมค้างเป็นข่าวเก่า ย้ายมาไว้ก่อน */
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_MAP],h:'ดินแดนใจกลาง 60 สถานที่ ทะเลดาวกระจายและทวีปจูเชว่ ไปได้ด้วยเรือเหาะเท่านั้น',t:'ขั้นละหนึ่งที่ตั้งแต่หลอมรวมลมปราณถึงเทพแปลงกาย ชาวที่นั่นเรียกโลกของเราว่าทวีปรอบนอก',x:[
  'ดินแดนใจกลางมี 60 สถานที่ ทะเลดาวกระจาย 30 แห่ง (ทะเลชั้นใน ทะเลชั้นนอกที่อสูรยึดเกาะ และเมืองดาวสวรรค์ของวังดารา) และทวีปจูเชว่ 30 แห่ง (แคว้นจ้าว แคว้นฉู่ นครหลวงจูเชว่ ทะเลมาร เชิงเขาจูเชว่)',
  'แต่ละสถานที่กว้าง 2000 คูณ 2000 ก้าว ใหญ่กว่าแผนที่เดิม 16 เท่า อยู่ห่างกันกลางทะเลหรือกลางฟ้า เดินข้ามไม่ได้ ต้องขึ้นเรือเหาะไปเท่านั้น',
  'ข้ามทะเลจากทวีปรอบนอก เรือระดับสูงสุดใช้ 5 นาที ระดับสูง 6 นาที ระดับกลาง 8 นาที ระดับต่ำ 10 นาที ระหว่างสถานที่ในดินแดนใจกลาง เรือระดับสูงสุด 2 ถึง 5 นาทีตามระยะ เรือระดับต่ำกว่าช้าลงตามระดับ เรือเผาหินวิญญาณตามเวลาเดินทาง',
  'ฉีกมิติย่นทางระหว่างเดินทาง กด Shift V ครั้งละ 10 หินสุดยอด เรือระดับสูงสุดฉีก 4 ครั้งถึง ระดับสูง 7 ครั้ง ระดับกลาง 13 ครั้ง ระดับต่ำ 25 ครั้ง เรือระดับต่ำมีโอกาสฉีกไม่ติด 40 เปอร์เซ็นต์ ระดับกลาง 25 ระดับสูง 10 ระดับสูงสุดไม่พลาด',
  'ระหว่างทางอาจเจอน้ำวน ภูเขาไฟใต้ทะเล อสูรทะเลชนเรือ เรือโจรเซียน พายุ และเศษเรืออับปางที่มีของ เรือที่มีค่ายกลป้องกันรับแรงชนได้',
  'แต่ละสถานที่มีอสูรประจำถิ่นและบอสประจำถิ่น สมุนไพร สายแร่ให้ขุด สมบัติซ่อนให้ตามหา จุดชมวิว ท่าเรือมีนายท่า กระดานภารกิจ 4 อย่าง และร้านค้า เมืองมีโรงเตี๊ยม หมอ ผู้แลกเงิน ร้านค้า และหอการค้าสี่ธาตุกับห้องประมูลในเมืองดาวสวรรค์',
  'อสูรตกแก่นอสูรขั้นที่ 1 ถึง 10 ขายให้ผู้แลกเงินหรือส่งภารกิจได้ สำรวจครบทุกอย่างในสถานที่หนึ่งได้รางวัลสำรวจครบ กด Shift V ดูบันทึกการสำรวจ',
  'เหตุการณ์ในสถานที่ สัตว์อสูรคลั่งพุ่งออกมารอบตัว และปราณฟ้าดินพุ่งขึ้นใต้เท้าให้นั่งสมาธิได้ผลเพิ่ม']});
  NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_FIX],h:'เสียงได้แต้มสงครามสำนักไม่ซ้ำกับเสียงแชทแล้ว และเสียงสำรองทุกเสียงได้ใช้งาน',t:'เสียงทุกอย่างแยกกันชัด ผู้เล่นรอบตัวได้ยินเหมือนกัน',x:['เดิมเสียงได้แต้มสงครามสำนักใช้เสียงเดียวกับข้อความแชทเข้า ตอนนี้เป็นเสียงเหรียญตกลงถุงหนัง',
  'เสียงสำรองที่ยังไม่เคยใช้ นำมาใช้ครบทุกเสียง ทั้งเสียงเท้าบนพื้นไม้เรือนแพ ถนนหินเมืองท่า พรมห้องประมูล พื้นไม้หอการค้า และหิมะ เสียงขุดแร่ ขุดสมบัติ ฟันเถาวัลย์ ประตูถ้ำหิน เสียงรับและส่งภารกิจ โรงเตี๊ยม จุดชมวิวยามเช้า แผนที่ทะเล และเหตุการณ์กลางทะเล',
  'คลังเสียงของผู้พัฒนาบอกหน้าที่ของเสียงเครื่องเรือ ประตูเรือ บันไดเรือ และเสียงอื่นที่เดิมขึ้นว่าสำรองทั้งที่ใช้อยู่']})}catch(e){}
 /* ---------- รอบที่ 78: แต่ละที่ไม่เหมือนกัน ของหายากที่ทวีปรอบนอกไม่มี และซื้อไม่ได้ ----------
    ตามนิยาย ทะเลดาวกระจายและดาวจูเชว่ทรัพยากรต่างกันทุกเกาะทุกแคว้น ผู้ฝึกตนต้องออกเดินทางไปหาเอง
    1) สมุนไพรประจำถิ่น 50 ชนิด ขึ้นที่นั่นที่เดียว (หนึ่งในสี่ของสมุนไพรในแต่ละที่) ปรุงเป็นโอสถประจำถิ่นที่หอโอสถเมืองดาวสวรรค์ (ทะเลดาว) หรือท่าเรือแคว้นจ้าว (ทวีปจูเชว่)
    2) ของวิเศษ 50 ชนิด ตกจากบอสประจำถิ่นตัวนั้นตัวเดียว ใช้ตีศาสตราดินแดนใจกลาง 5 ระดับที่ช่างศาสตราคนละเมือง (เรือนแพ ดาวแกร่ง ปะการังแดง แคว้นฉู่ นครหลวงจูเชว่) หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร
    3) ช่างยันต์เมืองโหวเฟินเขียนยันต์ย่นทาง โรงหลอมเมืองวิญญาณหลอมหลอมแก่นอสูร 5 ก้อนเป็นขั้นสูงขึ้น 1 ก้อน
    4) ทุกเมืองมีผู้เฝ้าประตูดินแดนลับและประตูสงครามสำนัก เข้าจากดินแดนใจกลางได้เลย ออกมาแล้วกลับมาที่เดิม
    5) ตายในดินแดนใจกลาง ฟื้นที่ลานเกิดของเมืองที่ใกล้ที่สุดในแผ่นดินเดียวกัน เสียงตายและเสียงฟื้นเหมือนเดิมทุกอย่าง */
 const RARE={"items":{"nlh00":{"n":"สาหร่ายเงินหาดทราย","u":"m"},"nlt00":{"n":"เกล็ดหลังเงินจระเข้น้ำเค็ม","u":"m"},"nlpx00":{"n":"โอสถสาหร่ายเงินหาดทราย (เพิ่มแต้มฝึกฝน 300)","u":"xp","v":300,"lv":0},"nlh01":{"n":"น้ำมะพร้าววิญญาณ","u":"m"},"nlt01":{"n":"เขี้ยวลมทะเลหมาไน","u":"m"},"nlpx01":{"n":"โอสถน้ำมะพร้าววิญญาณ (เพิ่มแต้มฝึกฝน 450)","u":"xp","v":450,"lv":1},"nlh02":{"n":"หญ้าเปลือกหอยมุก","u":"m"},"nlt02":{"n":"งาปะการังพญาหมูป่า","u":"m"},"nlpx02":{"n":"โอสถหญ้าเปลือกหอยมุก (เพิ่มแต้มฝึกฝน 660)","u":"xp","v":660,"lv":2},"nlh03":{"n":"รากโกงกางหางเหลือง","u":"m"},"nlt03":{"n":"ถุงพิษลายคลื่นพญางูทะเล","u":"m"},"nlpx03":{"n":"โอสถรากโกงกางหางเหลือง (เพิ่มแต้มฝึกฝน 960)","u":"xp","v":960,"lv":3},"nlh04":{"n":"ผลไม้แดงลิงทะเล","u":"m"},"nlt04":{"n":"กำปั้นหินพญาลิงทะเล","u":"m"},"nlpx04":{"n":"โอสถผลไม้แดงลิงทะเล (เพิ่มแต้มฝึกฝน 1,440)","u":"xp","v":1440,"lv":4},"nlh05":{"n":"ตะไคร่คลื่นคราม","u":"m"},"nlt05":{"n":"กรงเล็บคลื่นซัดราชาหมาป่า","u":"m"},"nlpx05":{"n":"โอสถตะไคร่คลื่นคราม (เพิ่มแต้มฝึกฝน 2,100)","u":"xp","v":2100,"lv":5},"nlh06":{"n":"ปะการังโอสถขาว","u":"m"},"nlt06":{"n":"แผ่นหลังปะการังดำหมีเฒ่า","u":"m"},"nlpx06":{"n":"โอสถปะการังโอสถขาว (เพิ่มแต้มฝึกฝน 3,000)","u":"xp","v":3000,"lv":6},"nlh07":{"n":"ดอกเพลิงทะเลทราย","u":"m"},"nlt07":{"n":"ขนปีกเพลิงนกนางนวลราชา","u":"m"},"nlpx07":{"n":"โอสถดอกเพลิงทะเลทราย (เพิ่มแต้มฝึกฝน 4,350)","u":"xp","v":4350,"lv":7},"nlh08":{"n":"หญ้าหยกลึก","u":"m"},"nlt08":{"n":"แก่นไฟหยกเขียวราชสีห์","u":"m"},"nlpx08":{"n":"โอสถหญ้าหยกลึก (เพิ่มแต้มฝึกฝน 6,300)","u":"xp","v":6300,"lv":8},"nlh09":{"n":"ดอกจันทร์เงิน","u":"m"},"nlt09":{"n":"หางเงาจันทร์หมาจิ้งจอกเก้าเงา","u":"m"},"nlpx09":{"n":"โอสถดอกจันทร์เงิน (เพิ่มแต้มฝึกฝน 9,000)","u":"xp","v":9000,"lv":9},"nlh10":{"n":"เห็ดอสนีม่วง","u":"m"},"nlt10":{"n":"แผงคออสนีครึ้มฟ้า","u":"m"},"nlpx10":{"n":"โอสถเห็ดอสนีม่วง (เพิ่มแต้มฝึกฝน 13,500)","u":"xp","v":13500,"lv":10},"nlh11":{"n":"ดอกพิษชายเลนเรืองแสง","u":"m"},"nlt11":{"n":"ต่อมพิษสามหัวพญางู","u":"m"},"nlpx11":{"n":"โอสถดอกพิษชายเลนเรืองแสง (เพิ่มแต้มฝึกฝน 17,400)","u":"xp","v":17400,"lv":11},"nlh12":{"n":"หญ้าลมหวนพันปี","u":"m"},"nlt12":{"n":"กระดูกลมหวนพันปี","u":"m"},"nlpx12":{"n":"โอสถหญ้าลมหวนพันปี (เพิ่มแต้มฝึกฝน 21,900)","u":"xp","v":21900,"lv":12},"nlh13":{"n":"บัวหิมะทะเลเหนือ","u":"m"},"nlt13":{"n":"หัวใจน้ำแข็งหมีพันปี","u":"m"},"nlpx13":{"n":"โอสถบัวหิมะทะเลเหนือ (เพิ่มแต้มฝึกฝน 28,200)","u":"xp","v":28200,"lv":13},"nlh14":{"n":"กำมะถันวิญญาณ","u":"m"},"nlt14":{"n":"ลาวาผนึกราชสีห์ปล่องภูเขาไฟ","u":"m"},"nlpx14":{"n":"โอสถกำมะถันวิญญาณ (เพิ่มแต้มฝึกฝน 36,000)","u":"xp","v":36000,"lv":14},"nlh15":{"n":"ตะไคร่หินดำ","u":"m"},"nlt15":{"n":"แขนหินดำพญาวานรยักษ์","u":"m"},"nlpx15":{"n":"โอสถตะไคร่หินดำ (เพิ่มแต้มฝึกฝน 41,700)","u":"xp","v":41700,"lv":15},"nlh16":{"n":"ยางสนเขียวแคว้นจ้าว","u":"m"},"nlt16":{"n":"เขี้ยวป่าสนราชาหมาป่า","u":"m"},"nlpx16":{"n":"โอสถยางสนเขียวแคว้นจ้าว (เพิ่มแต้มฝึกฝน 48,300)","u":"xp","v":48300,"lv":16},"nlh17":{"n":"โสมหุบเหิงเยว่","u":"m"},"nlt17":{"n":"แผงคอประตูเขาเหิงเยว่","u":"m"},"nlpx17":{"n":"โอสถโสมหุบเหิงเยว่ (เพิ่มแต้มฝึกฝน 55,800)","u":"xp","v":55800,"lv":17},"nlh18":{"n":"หญ้าแดงอมทอง","u":"m"},"nlt18":{"n":"งาทุ่งแดงพญาหมูป่า","u":"m"},"nlpx18":{"n":"โอสถหญ้าแดงอมทอง (เพิ่มแต้มฝึกฝน 64,800)","u":"xp","v":64800,"lv":18},"nlh19":{"n":"เห็ดหมอกเขา","u":"m"},"nlt19":{"n":"กำปั้นหมอกพญาวานร","u":"m"},"nlpx19":{"n":"โอสถเห็ดหมอกเขา (เพิ่มแต้มฝึกฝน 75,000)","u":"xp","v":75000,"lv":19},"nlh20":{"n":"สาหร่ายปะการังแดงเพลิง","u":"m"},"nlt20":{"n":"แผงคอปะการังแดงขั้นหก","u":"m"},"nlpx20":{"n":"โอสถสาหร่ายปะการังแดงเพลิง (เพิ่มแต้มฝึกฝน 750,000)","u":"xp","v":750000,"lv":20},"nlh21":{"n":"ดอกอสนีทะเลนอก","u":"m"},"nlt21":{"n":"เขาอสนีราชาหมาป่าทะเลนอก","u":"m"},"nlpx21":{"n":"โอสถดอกอสนีทะเลนอก (เพิ่มแต้มฝึกฝน 915,300)","u":"xp","v":915300,"lv":21},"nlh22":{"n":"สาหร่ายลากูนงูเจียว","u":"m"},"nlt22":{"n":"เขาเดียวพญางูเจียว","u":"m"},"nlpx22":{"n":"โอสถสาหร่ายลากูนงูเจียว (เพิ่มแต้มฝึกฝน 1,116,900)","u":"xp","v":1116900,"lv":22},"nlh23":{"n":"หญ้าพายุคลั่ง","u":"m"},"nlt23":{"n":"อุ้งมือพายุหมีเกราะฟ้า","u":"m"},"nlpx23":{"n":"โอสถหญ้าพายุคลั่ง (เพิ่มแต้มฝึกฝน 1,362,900)","u":"xp","v":1362900,"lv":23},"nlh24":{"n":"ผลไม้บรรพกาลวานรพิทักษ์","u":"m"},"nlt24":{"n":"กำปั้นพิทักษ์สมุทรบรรพกาล","u":"m"},"nlpx24":{"n":"โอสถผลไม้บรรพกาลวานรพิทักษ์ (เพิ่มแต้มฝึกฝน 1,663,200)","u":"xp","v":1663200,"lv":24},"nlh25":{"n":"ขนนกเหล็กร่วงทอง","u":"m"},"nlt25":{"n":"ปีกเหล็กพญาอินทรี","u":"m"},"nlpx25":{"n":"โอสถขนนกเหล็กร่วงทอง (เพิ่มแต้มฝึกฝน 2,029,500)","u":"xp","v":2029500,"lv":25},"nlh26":{"n":"เถ้าควันซวนหนี","u":"m"},"nlt26":{"n":"แก่นควันซวนหนีขั้นสิบ","u":"m"},"nlpx26":{"n":"โอสถเถ้าควันซวนหนี (เพิ่มแต้มฝึกฝน 2,476,500)","u":"xp","v":2476500,"lv":26},"nlh27":{"n":"ยางไม้ร้องไห้มรกต","u":"m"},"nlt27":{"n":"ต่อมหมอกมรกตพันปี","u":"m"},"nlpx27":{"n":"โอสถยางไม้ร้องไห้มรกต (เพิ่มแต้มฝึกฝน 3,021,900)","u":"xp","v":3021900,"lv":27},"nlh28":{"n":"ตะไคร่เหล็กดาวตก","u":"m"},"nlt28":{"n":"แผงคอดาวตกขั้นเก้า","u":"m"},"nlpx28":{"n":"โอสถตะไคร่เหล็กดาวตก (เพิ่มแต้มฝึกฝน 3,687,600)","u":"xp","v":3687600,"lv":28},"nlh29":{"n":"สาหร่ายทะเลดำสนิท","u":"m"},"nlt29":{"n":"เขี้ยวเงาสมุทรราชาหมาป่า","u":"m"},"nlpx29":{"n":"โอสถสาหร่ายทะเลดำสนิท (เพิ่มแต้มฝึกฝน 4,500,000)","u":"xp","v":4500000,"lv":29},"nlh30":{"n":"กล้วยไม้ป่าดึกดำบรรพ์","u":"m"},"nlt30":{"n":"แผงคออสนีป่าโบราณ","u":"m"},"nlpx30":{"n":"โอสถกล้วยไม้ป่าดึกดำบรรพ์ (เพิ่มแต้มฝึกฝน 45,000,000)","u":"xp","v":45000000,"lv":30},"nlh31":{"n":"สนิมปราณกระบี่โบราณ","u":"m"},"nlt31":{"n":"ขนกระบี่เหล็กราชาหมาป่า","u":"m"},"nlpx31":{"n":"โอสถสนิมปราณกระบี่โบราณ (เพิ่มแต้มฝึกฝน 54,912,900)","u":"xp","v":54912900,"lv":31},"nlh32":{"n":"ดอกบัวบึงศพ","u":"m"},"nlt32":{"n":"กะโหลกพิษศพพญางู","u":"m"},"nlpx32":{"n":"โอสถดอกบัวบึงศพ (เพิ่มแต้มฝึกฝน 67,009,200)","u":"xp","v":67009200,"lv":32},"nlh33":{"n":"หญ้าทะเลเมฆ","u":"m"},"nlt33":{"n":"ขนปีกเมฆฟ้าวิหคเจ้าขุนเขา","u":"m"},"nlpx33":{"n":"โอสถหญ้าทะเลเมฆ (เพิ่มแต้มฝึกฝน 81,770,400)","u":"xp","v":81770400,"lv":33},"nlh34":{"n":"ผลอินทผลัมทรายเพลิง","u":"m"},"nlt34":{"n":"แผงคอทรายเพลิงอมตะ","u":"m"},"nlpx34":{"n":"โอสถผลอินทผลัมทรายเพลิง (เพิ่มแต้มฝึกฝน 99,783,300)","u":"xp","v":99783300,"lv":34},"nlh35":{"n":"บัวน้ำแข็งเหนือสุด","u":"m"},"nlt35":{"n":"หัวใจน้ำแข็งราชันเหนือสุด","u":"m"},"nlpx35":{"n":"โอสถบัวน้ำแข็งเหนือสุด (เพิ่มแต้มฝึกฝน 121,764,000)","u":"xp","v":121764000,"lv":35},"nlh36":{"n":"หน่อไผ่ผีร้อง","u":"m"},"nlt36":{"n":"หางผีเก้าหางป่าไผ่","u":"m"},"nlpx36":{"n":"โอสถหน่อไผ่ผีร้อง (เพิ่มแต้มฝึกฝน 148,586,700)","u":"xp","v":148586700,"lv":36},"nlh37":{"n":"ดอกไม้วิญญาณสงบ","u":"m"},"nlt37":{"n":"ดวงวิญญาณพันดวงของราชาหมาป่า","u":"m"},"nlpx37":{"n":"โอสถดอกไม้วิญญาณสงบ (เพิ่มแต้มฝึกฝน 181,318,200)","u":"xp","v":181318200,"lv":37},"nlh38":{"n":"มอสยอดทะลวงฟ้า","u":"m"},"nlt38":{"n":"แขนทุบฟ้าพญาวานร","u":"m"},"nlpx38":{"n":"โอสถมอสยอดทะลวงฟ้า (เพิ่มแต้มฝึกฝน 221,259,900)","u":"xp","v":221259900,"lv":38},"nlh39":{"n":"หญ้ายินทะเลมาร","u":"m"},"nlt39":{"n":"ต่อมยินเจ็ดหมอกพญางู","u":"m"},"nlpx39":{"n":"โอสถหญ้ายินทะเลมาร (เพิ่มแต้มฝึกฝน 270,000,000)","u":"xp","v":270000000,"lv":39},"nlh40":{"n":"เห็ดหมอกยินลึก","u":"m"},"nlt40":{"n":"เขี้ยวเงาหมอกยินลึก","u":"m"},"nlpx40":{"n":"โอสถเห็ดหมอกยินลึก (เพิ่มแต้มฝึกฝน 2,700,000,000)","u":"xp","v":2700000000,"lv":40},"nlh41":{"n":"รากไม้ซากนครโบราณ","u":"m"},"nlt41":{"n":"แผ่นหลังศิลาผู้เฝ้าซากเมือง","u":"m"},"nlpx41":{"n":"โอสถรากไม้ซากนครโบราณ (เพิ่มแต้มฝึกฝน 3,294,769,200)","u":"xp","v":3294769200,"lv":41},"nlh42":{"n":"ผลึกดาวแตกอ่อน","u":"m"},"nlt42":{"n":"ขนปีกอสนีเก้าปีก","u":"m"},"nlpx42":{"n":"โอสถผลึกดาวแตกอ่อน (เพิ่มแต้มฝึกฝน 4,020,557,400)","u":"xp","v":4020557400,"lv":42},"nlh43":{"n":"ดอกเพลิงเขาจูเชว่","u":"m"},"nlt43":{"n":"แก่นเพลิงผู้เฝ้าเขาจูเชว่","u":"m"},"nlpx43":{"n":"โอสถดอกเพลิงเขาจูเชว่ (เพิ่มแต้มฝึกฝน 4,906,225,500)","u":"xp","v":4906225500,"lv":43},"nlh44":{"n":"ใบไม้เพลิงวิหคชาด","u":"m"},"nlt44":{"n":"แผงคอพันเปลววิหคชาด","u":"m"},"nlpx44":{"n":"โอสถใบไม้เพลิงวิหคชาด (เพิ่มแต้มฝึกฝน 5,986,993,200)","u":"xp","v":5986993200,"lv":44},"nlh45":{"n":"หญ้าทองเศษดาว","u":"m"},"nlt45":{"n":"แผงคอดาวตกเพลิงทอง","u":"m"},"nlpx45":{"n":"โอสถหญ้าทองเศษดาว (เพิ่มแต้มฝึกฝน 7,305,837,600)","u":"xp","v":7305837600,"lv":45},"nlh46":{"n":"มอสปราณผลึกดาว","u":"m"},"nlt46":{"n":"หมัดผนึกวานรเฝ้าสุสาน","u":"m"},"nlpx46":{"n":"โอสถมอสปราณผลึกดาว (เพิ่มแต้มฝึกฝน 8,915,203,500)","u":"xp","v":8915203500,"lv":46},"nlh47":{"n":"ดอกไม้ลาวาพิภพ","u":"m"},"nlt47":{"n":"แก่นลาวาพิภพอมตะ","u":"m"},"nlpx47":{"n":"โอสถดอกไม้ลาวาพิภพ (เพิ่มแต้มฝึกฝน 10,879,088,700)","u":"xp","v":10879088700,"lv":47},"nlh48":{"n":"ตะไคร่ศิลาเทพ","u":"m"},"nlt48":{"n":"ศิลาหัวใจหมีเทพผู้หลับใหล","u":"m"},"nlpx48":{"n":"โอสถตะไคร่ศิลาเทพ (เพิ่มแต้มฝึกฝน 13,275,588,000)","u":"xp","v":13275588000,"lv":48},"nlh49":{"n":"ดอกอสนีเหนือเมฆ","u":"m"},"nlt49":{"n":"แผงคออสนีเหนือเมฆอมตะ","u":"m"},"nlpx49":{"n":"โอสถดอกอสนีเหนือเมฆ (เพิ่มแต้มฝึกฝน 16,200,000,000)","u":"xp","v":16200000000,"lv":49},"nlh50":{"n":"หญ้ารอยร้าวนภา","u":"m"},"nlt50":{"n":"เขี้ยวกลืนความว่างราชาหมาป่า","u":"m"},"nlpx50":{"n":"โอสถหญ้ารอยร้าวนภา (เพิ่มแต้มฝึกฝน 162,000,000,000)","u":"xp","v":162000000000,"lv":50},"nlh51":{"n":"บัวเงามิติ","u":"m"},"nlt51":{"n":"เกล็ดสะท้อนมิติพญางู","u":"m"},"nlpx51":{"n":"โอสถบัวเงามิติ (เพิ่มแต้มฝึกฝน 197,686,159,500)","u":"xp","v":197686159500,"lv":51},"nlh52":{"n":"มอสหินลอยฟ้า","u":"m"},"nlt52":{"n":"กำปั้นแบกเขาพญาวานร","u":"m"},"nlpx52":{"n":"โอสถมอสหินลอยฟ้า (เพิ่มแต้มฝึกฝน 241,233,442,500)","u":"xp","v":241233442500,"lv":52},"nlh53":{"n":"ดอกเหล็กใบมีดมิติ","u":"m"},"nlt53":{"n":"แผงคอใบมีดความว่างราชสีห์","u":"m"},"nlpx53":{"n":"โอสถดอกเหล็กใบมีดมิติ (เพิ่มแต้มฝึกฝน 294,373,536,000)","u":"xp","v":294373536000,"lv":53},"nlh54":{"n":"เถ้าเพลิงนอกฟ้า","u":"m"},"nlt54":{"n":"ขนปีกเพลิงนอกฟ้า","u":"m"},"nlpx54":{"n":"โอสถเถ้าเพลิงนอกฟ้า (เพิ่มแต้มฝึกฝน 359,219,591,400)","u":"xp","v":359219591400,"lv":54},"nlh55":{"n":"ดอกน้ำแข็งกาลหยุด","u":"m"},"nlt55":{"n":"หัวใจกาลเวลาหยุดหมีเฒ่า","u":"m"},"nlpx55":{"n":"โอสถดอกน้ำแข็งกาลหยุด (เพิ่มแต้มฝึกฝน 438,350,256,300)","u":"xp","v":438350256300,"lv":55},"nlh56":{"n":"หญ้าเศษอสนีทัณฑ์","u":"m"},"nlt56":{"n":"เขากิเลนอสนีพันสาย","u":"m"},"nlpx56":{"n":"โอสถหญ้าเศษอสนีทัณฑ์ (เพิ่มแต้มฝึกฝน 534,912,214,200)","u":"xp","v":534912214200,"lv":56},"nlh57":{"n":"ไหมใยดาวกลืนแสง","u":"m"},"nlt57":{"n":"ต่อมใยความว่างราชินีแมงมุม","u":"m"},"nlpx57":{"n":"โอสถไหมใยดาวกลืนแสง (เพิ่มแต้มฝึกฝน 652,745,317,200)","u":"xp","v":652745317200,"lv":57},"nlh58":{"n":"ตะไคร่ผิวดาวแตก","u":"m"},"nlt58":{"n":"เกล็ดแก่นดาวพญามังกร","u":"m"},"nlpx58":{"n":"โอสถตะไคร่ผิวดาวแตก (เพิ่มแต้มฝึกฝน 796,535,277,600)","u":"xp","v":796535277600,"lv":58},"nlh59":{"n":"ดอกชาดหน้าประตูผนึก","u":"m"},"nlt59":{"n":"ลูกแก้วเพลิงชาดผู้เฝ้าประตู","u":"m"},"nlpx59":{"n":"โอสถดอกชาดหน้าประตูผนึก (เพิ่มแต้มฝึกฝน 972,000,000,000)","u":"xp","v":972000000000,"lv":59},"nlw0a":{"n":"กระบี่หอยมุกทะเลใน (ศาสตราดินแดนใจกลาง)","u":"eq","atk":126,"lv":4},"nla0a":{"n":"ชุดเกล็ดเงินทะเลใน (ป้องกัน +57)","u":"arm","def":57,"lv":4},"nlw0b":{"n":"กระบี่คลื่นครามทะเลดาว (ศาสตราดินแดนใจกลางขั้นสูง)","u":"eq","atk":379,"lv":8},"nla0b":{"n":"ชุดปะการังดำทะเลดาว (ป้องกัน +213)","u":"arm","def":213,"lv":8},"nlw1a":{"n":"กระบี่หยกลึกดาวแกร่ง (ศาสตราดินแดนใจกลาง)","u":"eq","atk":690,"lv":14},"nla1a":{"n":"ชุดเกราะลมหวนดาวแกร่ง (ป้องกัน +388)","u":"arm","def":388,"lv":14},"nlw1b":{"n":"กระบี่อสนีครึ้มฟ้าดาวแกร่ง (ศาสตราดินแดนใจกลางขั้นสูง)","u":"eq","atk":1000,"lv":18},"nla1b":{"n":"ชุดเกราะหินดำดาวแกร่ง (ป้องกัน +419)","u":"arm","def":419,"lv":18},"nlw2a":{"n":"กระบี่ปะการังแดงเพลิง (ศาสตราดินแดนใจกลาง)","u":"eq","atk":8050,"lv":24},"nla2a":{"n":"ชุดเกราะพายุคลั่งทะเลนอก (ป้องกัน +690)","u":"arm","def":690,"lv":24},"nlw2b":{"n":"กระบี่ควันซวนหนีทะเลนอก (ศาสตราดินแดนใจกลางขั้นสูง)","u":"eq","atk":17825,"lv":28},"nla2b":{"n":"ชุดเกราะเงาสมุทรทะเลนอก (ป้องกัน +874)","u":"arm","def":874,"lv":28},"nlw3a":{"n":"กระบี่อสนีป่าโบราณแคว้นฉู่ (ศาสตราดินแดนใจกลาง)","u":"eq","atk":184000,"lv":34},"nla3a":{"n":"ชุดเกราะกระบี่เหล็กแคว้นฉู่ (ป้องกัน +1,150)","u":"arm","def":1150,"lv":34},"nlw3b":{"n":"กระบี่เมฆฟ้าแคว้นฉู่ (ศาสตราดินแดนใจกลางขั้นสูง)","u":"eq","atk":368000,"lv":38},"nla3b":{"n":"ชุดเกราะวิญญาณพันดวงแคว้นฉู่ (ป้องกัน +1,380)","u":"arm","def":1380,"lv":38},"nlw4a":{"n":"กระบี่เพลิงจูเชว่ (ศาสตราดินแดนใจกลาง)","u":"eq","atk":5750000,"lv":44},"nla4a":{"n":"ชุดเกราะศิลาซากนคร (ป้องกัน +2,012)","u":"arm","def":2012,"lv":44},"nlw4b":{"n":"กระบี่อสนีเหนือเมฆจูเชว่ (ศาสตราดินแดนใจกลางขั้นสูง)","u":"eq","atk":11500000,"lv":48},"nla4b":{"n":"ชุดเกราะผนึกสุสานจูเชว่ (ป้องกัน +2,400)","u":"arm","def":2400,"lv":48},"nlw5a":{"n":"กระบี่รอยร้าวนภา (ศาสตราดินแดนใจกลาง)","u":"eq","atk":158439000,"lv":54},"nla5a":{"n":"ชุดเกราะเงามิติ (ป้องกัน +3,360)","u":"arm","def":3360,"lv":54},"nlw5b":{"n":"กระบี่ใบมีดความว่าง (ศาสตราดินแดนใจกลางขั้นสูง)","u":"eq","atk":276484000,"lv":58},"nla5b":{"n":"ชุดเกราะผิวดาวแตก (ป้องกัน +4,032)","u":"arm","def":4032,"lv":58},"nltal1":{"n":"ยันต์ย่นทางทะเลดาวขั้นต่ำ (ย่นทางเดินทางไกล 10%)","u":"m"},"nltal2":{"n":"ยันต์ย่นทางทะเลดาวขั้นสูง (ย่นทางเดินทางไกล 25%)","u":"m"},"sr1a":{"n":"หญ้าโลหิตแดนต้องห้าม (ของจากแดนต้องห้ามสีเลือด)","u":"xp","v":420,"lv":5},"sr1b":{"n":"ผลเหลืองหยกสร้างฐาน (ของจากแดนต้องห้ามสีเลือด)","u":"xp","v":1260,"lv":5},"sr1c":{"n":"บัวโลหิตพันปี (ของจากแดนต้องห้ามสีเลือด)","u":"xp","v":3150,"lv":5},"sr1x":{"n":"แก่นราชันอสูรสีเลือด (ของจากแดนต้องห้ามสีเลือด)","u":"xp","v":7000,"lv":5},"sr2a":{"n":"ตะไคร่มารดำ (ของจากหุบเขามารร่วง)","u":"xp","v":8340,"lv":15},"sr2b":{"n":"ศิลามารตกสวรรค์ (ของจากหุบเขามารร่วง)","u":"xp","v":25020,"lv":15},"sr2c":{"n":"โลหิตมารโบราณ (ของจากหุบเขามารร่วง)","u":"xp","v":62550,"lv":15},"sr2x":{"n":"เขามารร่วงฟ้า (ของจากหุบเขามารร่วง)","u":"xp","v":139000,"lv":15},"sr3a":{"n":"ผลึกน้ำแข็งเหมันต์ (ของจากตำหนักซวีเทียน)","u":"xp","v":405900,"lv":25},"sr3b":{"n":"เพลิงเย็นซวีเทียน (ของจากตำหนักซวีเทียน)","u":"xp","v":1217700,"lv":25},"sr3c":{"n":"หยดน้ำทิพย์กระถางซวีเทียน (ของจากตำหนักซวีเทียน)","u":"xp","v":3044250,"lv":25},"sr3x":{"n":"เศษกระถางซวีเทียน (ของจากตำหนักซวีเทียน)","u":"xp","v":6765000,"lv":25},"sr4a":{"n":"หญ้าผนึกคุนอู๋ (ของจากภูเขาคุนอู๋)","u":"xp","v":24352800,"lv":35},"sr4b":{"n":"เหล็กเทพคุนอู๋ (ของจากภูเขาคุนอู๋)","u":"xp","v":73058400,"lv":35},"sr4c":{"n":"ผลึกผนึกเทพมาร (ของจากภูเขาคุนอู๋)","u":"xp","v":182646000,"lv":35},"sr4x":{"n":"ดวงจิตมารผนึก (ของจากภูเขาคุนอู๋)","u":"xp","v":405880000,"lv":35},"sr5a":{"n":"เศษเกราะเทพ (ของจากสมรภูมิเทพมารโบราณ)","u":"xp","v":1461167520,"lv":45},"sr5b":{"n":"โลหิตเทพแห้ง (ของจากสมรภูมิเทพมารโบราณ)","u":"xp","v":4383502560,"lv":45},"sr5c":{"n":"หัวใจเทพโบราณ (ของจากสมรภูมิเทพมารโบราณ)","u":"xp","v":10958756400,"lv":45},"sr5x":{"n":"ตราเทพโบราณ (ของจากสมรภูมิเทพมารโบราณ)","u":"xp","v":24352792000,"lv":45},"sr6a":{"n":"ขนวิหคชาดร่วงในสุสาน (ของจากสุสานจูเชว่)","u":"xp","v":130549063440,"lv":57},"sr6b":{"n":"ศิลาชาดผนึกโลง (ของจากสุสานจูเชว่)","u":"xp","v":391647190320,"lv":57},"sr6c":{"n":"เศษผลึกดาวบำเพ็ญ (ของจากสุสานจูเชว่)","u":"xp","v":979117975800,"lv":57},"sr6x":{"n":"ตราวิหคชาดรุ่นแรก (ของจากสุสานจูเชว่)","u":"xp","v":2175817724000,"lv":57},"nlp_nlm00":{"n":"ขนหนูทรายหางเงิน","u":"m"},"nlp_nlb00":{"n":"หนังจระเข้น้ำเค็มหลังเงิน","u":"m"},"nlp_nlm01":{"n":"หางจิ้งจอกชายฝั่งขนแดง","u":"m"},"nlp_nlb01":{"n":"เขี้ยวหมาไนทะเลหัวหน้าฝูง","u":"m"},"nlp_nlm02":{"n":"งาหมูป่าเปลือกหอย","u":"m"},"nlp_nlb02":{"n":"งาของพญาหมูป่างาปะการัง","u":"m"},"nlp_nlm03":{"n":"เกล็ดงูทะเลหางเหลือง","u":"m"},"nlp_nlb03":{"n":"เกล็ดพญางูทะเลลายคลื่น","u":"m"},"nlp_nlm04":{"n":"กระดูกลิงทะเลขนเทา","u":"m"},"nlp_nlb04":{"n":"กระดูกพญาลิงทะเลแขนยาว","u":"m"},"nlp_nlm05":{"n":"เขี้ยวหมาป่าคลื่นทะเล","u":"m"},"nlp_nlb05":{"n":"เขี้ยวราชาหมาป่าคลื่นทะเล","u":"m"},"nlp_nlm06":{"n":"อุ้งเท้าหมีหินปะการัง","u":"m"},"nlp_nlb06":{"n":"อุ้งเท้าหมีเฒ่าปะการังดำ","u":"m"},"nlp_nlm07":{"n":"ขนปีกนกนางนวลเพลิง","u":"m"},"nlp_nlb07":{"n":"ขนปีกนกนางนวลราชาเพลิงทะเล","u":"m"},"nlp_nlm08":{"n":"หนังเสือดาวหยกลึก","u":"m"},"nlp_nlb08":{"n":"แผงคอราชสีห์หยกลึกพ่นไฟ","u":"m"},"nlp_nlm09":{"n":"หางจิ้งจอกเงาจันทร์","u":"m"},"nlp_nlb09":{"n":"เขี้ยวหมาจิ้งจอกเก้าเงาจันทร์","u":"m"},"nlp_nlm10":{"n":"หนังเสือดาวอสนีคลื่น","u":"m"},"nlp_nlb10":{"n":"แผงคอราชสีห์อสนีครึ้มฟ้า","u":"m"},"nlp_nlm11":{"n":"เกล็ดของงูพิษชายเลนเกล็ดดำ","u":"m"},"nlp_nlb11":{"n":"เกล็ดพญางูพิษชายเลนสามหัว","u":"m"},"nlp_nlm12":{"n":"เขี้ยวหมาป่าลมหวน","u":"m"},"nlp_nlb12":{"n":"เขี้ยวราชาหมาป่าลมหวนพันปี","u":"m"},"nlp_nlm13":{"n":"อุ้งเท้าหมีขาวหิมะทะเล","u":"m"},"nlp_nlb13":{"n":"อุ้งเท้าหมีน้ำแข็งพันปีเกาะเหนือ","u":"m"},"nlp_nlm14":{"n":"ขนปีกนกเพลิงปากภูเขาไฟ","u":"m"},"nlp_nlb14":{"n":"แผงคอราชสีห์เพลิงปล่องภูเขาไฟ","u":"m"},"nlp_nlm15":{"n":"กระดูกวานรหินดำ","u":"m"},"nlp_nlb15":{"n":"กระดูกพญาวานรหินดำร่างยักษ์","u":"m"},"nlp_nlm20":{"n":"หนังเสือดาวเกล็ดปะการัง","u":"m"},"nlp_nlb20":{"n":"แผงคอราชสีห์ปะการังแดงขั้นหก","u":"m"},"nlp_nlm21":{"n":"เขี้ยวหมาป่าอสนีทะเลนอก","u":"m"},"nlp_nlb21":{"n":"เขี้ยวราชาหมาป่าอสนีทะเลนอก","u":"m"},"nlp_nlm22":{"n":"เกล็ดงูเจียวน้ำเค็ม","u":"m"},"nlp_nlb22":{"n":"เกล็ดพญางูเจียวเขาเดียว","u":"m"},"nlp_nlm23":{"n":"อุ้งเท้าหมีพายุคลั่ง","u":"m"},"nlp_nlb23":{"n":"อุ้งเท้าหมีพายุคลั่งเกราะฟ้า","u":"m"},"nlp_nlm24":{"n":"กระดูกวานรพิทักษ์ทะเล","u":"m"},"nlp_nlb24":{"n":"กระดูกวานรพิทักษ์ทะเลบรรพกาล","u":"m"},"nlp_nlm25":{"n":"ขนปีกอินทรีปีกเหล็กทะเลนอก","u":"m"},"nlp_nlb25":{"n":"ขนปีกพญาอินทรีปีกเหล็กลาดตระเวน","u":"m"},"nlp_nlm26":{"n":"แผงคอซวนหนีหนุ่มขนเพลิง","u":"m"},"nlp_nlb26":{"n":"แผงคอซวนหนีขั้นสิบเจ้าทะเลนอก","u":"m"},"nlp_nlm27":{"n":"เกล็ดงูมรกตหมอกพิษ","u":"m"},"nlp_nlb27":{"n":"เกล็ดพญางูมรกตหมอกพิษพันปี","u":"m"},"nlp_nlm28":{"n":"หนังเสือดาวดาวตก","u":"m"},"nlp_nlb28":{"n":"แผงคอราชสีห์ดาวตกขั้นเก้า","u":"m"},"nlp_nlm29":{"n":"เขี้ยวหมาป่าเงาใต้สมุทร","u":"m"},"nlp_nlb29":{"n":"เขี้ยวราชาหมาป่าเงาใต้สมุทร","u":"m"},"nlp_nlm16":{"n":"เขี้ยวหมาป่าสนเขียว","u":"m"},"nlp_nlb16":{"n":"เขี้ยวราชาหมาป่าสนพันปี","u":"m"},"nlp_nlm17":{"n":"หนังเสือดาวหุบเหิงเยว่","u":"m"},"nlp_nlb17":{"n":"แผงคอราชสีห์ประตูเหิงเยว่","u":"m"},"nlp_nlm18":{"n":"งาหมูป่าหญ้าแดง","u":"m"},"nlp_nlb18":{"n":"งาพญาหมูป่าทุ่งแดง","u":"m"},"nlp_nlm19":{"n":"กระดูกวานรหมอกเขา","u":"m"},"nlp_nlb19":{"n":"กระดูกพญาวานรหมอกพันปี","u":"m"},"nlp_nlm30":{"n":"หนังเสือดาวป่าดึกดำบรรพ์","u":"m"},"nlp_nlb30":{"n":"แผงคอราชสีห์อสนีป่าโบราณ","u":"m"},"nlp_nlm31":{"n":"เขี้ยวหมาป่ากระบี่เหล็ก","u":"m"},"nlp_nlb31":{"n":"เขี้ยวราชาหมาป่ากระบี่เหล็ก","u":"m"},"nlp_nlm32":{"n":"เกล็ดงูบึงศพ","u":"m"},"nlp_nlb32":{"n":"เกล็ดพญางูบึงศพหัวกะโหลก","u":"m"},"nlp_nlm33":{"n":"ขนปีกนกเมฆฟ้า","u":"m"},"nlp_nlb33":{"n":"ขนปีกวิหคเมฆฟ้าเจ้าขุนเขา","u":"m"},"nlp_nlm34":{"n":"หนังเสือดาวทรายเพลิง","u":"m"},"nlp_nlb34":{"n":"แผงคอราชสีห์ทรายเพลิงอมตะ","u":"m"},"nlp_nlm35":{"n":"อุ้งเท้าหมีน้ำแข็งเหนือสุด","u":"m"},"nlp_nlb35":{"n":"อุ้งเท้าหมีน้ำแข็งราชันเหนือสุด","u":"m"},"nlp_nlm36":{"n":"หางจิ้งจอกผีป่าไผ่","u":"m"},"nlp_nlb36":{"n":"เขี้ยวจิ้งจอกผีเก้าหางป่าไผ่","u":"m"},"nlp_nlm37":{"n":"เศษวิญญาณของหมาป่าวิญญาณหลอม","u":"m"},"nlp_nlb37":{"n":"เศษวิญญาณของราชาหมาป่าวิญญาณพันดวง","u":"m"},"nlp_nlm38":{"n":"กระดูกวานรทะลวงฟ้า","u":"m"},"nlp_nlb38":{"n":"กระดูกพญาวานรทะลวงฟ้า","u":"m"},"nlp_nlm39":{"n":"เกล็ดงูยินทะเลมาร","u":"m"},"nlp_nlb39":{"n":"เกล็ดพญางูยินเจ็ดหมอก","u":"m"},"nlp_nlm40":{"n":"เขี้ยวหมาป่าหมอกยินลึก","u":"m"},"nlp_nlb40":{"n":"เขี้ยวราชาหมาป่าหมอกยินลึก","u":"m"},"nlp_nlm41":{"n":"อุ้งเท้าหมีศิลาซากเมือง","u":"m"},"nlp_nlb41":{"n":"อุ้งเท้าหมีศิลาผู้เฝ้าซากเมือง","u":"m"},"nlp_nlm42":{"n":"ขนปีกนกอสนีดาวแตก","u":"m"},"nlp_nlb42":{"n":"ขนปีกวิหคอสนีดาวแตกเก้าปีก","u":"m"},"nlp_nlm43":{"n":"แผงคอสิงโตเพลิงเชิงเขา","u":"m"},"nlp_nlb43":{"n":"แผงคอราชสีห์เพลิงผู้เฝ้าเขาจูเชว่","u":"m"},"nlp_nlm44":{"n":"ขนปีกวิหคชาดป่าเพลิง","u":"m"},"nlp_nlb44":{"n":"ขนปีกราชสีห์วิหคชาดพันเปลว","u":"m"},"nlp_nlm45":{"n":"หนังเสือดาวดาวตกทอง","u":"m"},"nlp_nlm60":{"n": "เศษศิลามารใต้ผนึก", "u": "m"},"nlp_nlb45":{"n":"แผงคอราชสีห์ดาวตกเพลิงทอง","u":"m"},"nlp_nlb60":{"n": "เขาเทพมารโบราณใต้ผนึก", "u": "m"},"nlp_nlm46":{"n":"กระดูกวานรผาสุสาน","u":"m"},"nlp_nlb46":{"n":"กระดูกวานรเฝ้าสุสานจูเชว่","u":"m"},"nlp_nlm47":{"n":"แผงคอสิงโตลาวาใต้พิภพ","u":"m"},"nlp_nlb47":{"n":"แผงคอราชสีห์ลาวาพิภพอมตะ","u":"m"},"nlp_nlm48":{"n":"อุ้งเท้าหมีศิลาเทพโบราณ","u":"m"},"nlp_nlb48":{"n":"อุ้งเท้าหมีศิลาเทพผู้หลับใหล","u":"m"},"nlp_nlm49":{"n":"ขนปีกวิหคอสนีเหนือเมฆ","u":"m"},"nlp_nlb49":{"n":"แผงคอราชสีห์อสนีเหนือเมฆอมตะ","u":"m"},"nlp_nlm50":{"n":"เขี้ยวหมาป่ากลืนความว่าง","u":"m"},"nlp_nlb50":{"n":"เขี้ยวราชาหมาป่าเงาความว่าง","u":"m"},"nlp_nlm51":{"n":"เกล็ดงูเงามิติสองร่าง","u":"m"},"nlp_nlb51":{"n":"เกล็ดพญางูมิติสะท้อนคู่","u":"m"},"nlp_nlm52":{"n":"กระดูกวานรหินลอย","u":"m"},"nlp_nlb52":{"n":"กระดูกพญาวานรแบกเขาลอย","u":"m"},"nlp_nlm53":{"n":"หนังเสือดาวใบมีดมิติ","u":"m"},"nlp_nlb53":{"n":"แผงคอราชสีห์ใบมีดความว่าง","u":"m"},"nlp_nlm54":{"n":"ขนปีกวิหคเพลิงนอกฟ้า","u":"m"},"nlp_nlb54":{"n":"ขนปีกวิหคเพลิงร่วงจากนภา","u":"m"},"nlp_nlm55":{"n":"อุ้งเท้าหมีน้ำแข็งความว่าง","u":"m"},"nlp_nlb55":{"n":"อุ้งเท้าหมีเฒ่าผนึกกาลเวลา","u":"m"},"nlp_nlm56":{"n":"เขากิเลนอสนีแตกฟ้า","u":"m"},"nlp_nlb56":{"n":"เขากิเลนเฒ่าอสนีพันสาย","u":"m"},"nlp_nlm57":{"n":"ต่อมพิษแมงมุมใยดาวกลืนแสง","u":"m"},"nlp_nlb57":{"n":"ต่อมพิษราชินีแมงมุมใยความว่าง","u":"m"},"nlp_nlm58":{"n":"เกล็ดของมังกรเกล็ดดาวแตก","u":"m"},"nlp_nlb58":{"n":"เกล็ดพญามังกรกลืนดาวแตก","u":"m"},"nlp_nlm59":{"n":"ขนปีกวิหคอัคนีเฝ้าผนึก","u":"m"},"nlp_nlb59":{"n":"เกล็ดมังกรชาดผู้เฝ้าประตูสุสาน","u":"m"},"nlp_sr1am":{"n":"เกล็ดงูพิษลายเลือด","u":"m"},"nlp_sr1bm":{"n":"เขี้ยวหมาป่าโลหิต","u":"m"},"nlp_sr1bb":{"n":"เหล็กในแมงป่องโลหิตยักษ์","u":"m"},"nlp_sr1cm":{"n":"เขี้ยวราชาหมาป่าโลหิตต้องห้าม","u":"m"},"nlp_sr1cb":{"n":"แผงคอราชันอสูรสีเลือด","u":"m"},"nlp_sr2am":{"n":"เศษวิญญาณภูตมารเงา","u":"m"},"nlp_sr2bm":{"n":"เขี้ยวหมาป่ามารตกสวรรค์","u":"m"},"nlp_sr2bb":{"n":"อุ้งเท้าผู้คุมหุบมารร่วง","u":"m"},"nlp_sr2cm":{"n":"งาอสูรมารเขาเหล็ก","u":"m"},"nlp_sr2cb":{"n":"เศษร่างมารโบราณที่ร่วงลงมา","u":"m"},"nlp_sr3am":{"n":"เศษวิญญาณน้ำแข็งเหมันต์","u":"m"},"nlp_sr3bm":{"n":"เกล็ดงูน้ำแข็งเพลิงเย็น","u":"m"},"nlp_sr3bb":{"n":"หนังอสูรเฝ้าประตูเพลิงเย็น","u":"m"},"nlp_sr3cm":{"n":"เศษหุ่นศิลาเฝ้าตำหนัก","u":"m"},"nlp_sr3cb":{"n":"เศษวิญญาณจิตเซียนเฝ้ากระถางซวีเทียน","u":"m"},"nlp_sr4am":{"n":"หนังอสูรสายฟ้าผนึก","u":"m"},"nlp_sr4bm":{"n":"เศษภูตศิลาคุนอู๋","u":"m"},"nlp_sr4bb":{"n":"เศษศิลาผู้พิทักษ์ผนึกคุนอู๋","u":"m"},"nlp_sr4cm":{"n":"ขนปีกวิหคอัสนีภูผา","u":"m"},"nlp_sr4cb":{"n":"เศษวิญญาณดวงจิตมารใต้ผนึกคุนอู๋","u":"m"},"nlp_sr5am":{"n":"เศษวิญญาณทหารเทพโบราณ","u":"m"},"nlp_sr5bm":{"n":"งาอสูรเพลิงสมรภูมิ","u":"m"},"nlp_sr5bb":{"n":"เศษวิญญาณแม่ทัพเทพโบราณ","u":"m"},"nlp_sr5cm":{"n":"ขนปีกวิหคเพลิงซากศพ","u":"m"},"nlp_sr5cb":{"n":"เศษร่างเทพโบราณที่ยังไม่ตาย","u":"m"},"nlp_sr6am":{"n":"เศษทหารศิลาเฝ้าสุสาน","u":"m"},"nlp_sr6bm":{"n":"เศษวิญญาณวิหคชาดเฝ้าโลง","u":"m"},"nlp_sr6bb":{"n":"เศษวิญญาณขุนพลจูเชว่รุ่นแรก","u":"m"},"nlp_sr6cm":{"n":"เกล็ดมังกรศิลาชาดเฝ้าแท่น","u":"m"},"nlp_sr6cb":{"n":"เศษร่างวิญญาณจูเชว่รุ่นแรก","u":"m"}},"desc":{"nlh00":"สาหร่ายเงินหาดทราย สมุนไพรที่ขึ้นเฉพาะที่เกาะหาดทรายเงิน (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถสาหร่ายเงินหาดทราย ที่หอโอสถเมืองดาวสวรรค์","nlt00":"เกล็ดหลังเงินจระเข้น้ำเค็ม ของวิเศษที่ได้จากจระเข้น้ำเค็มหลังเงิน บอสประจำถิ่นเกาะหาดทรายเงิน เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่หอยมุกทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx00":"โอสถที่ปรุงจากสาหร่ายเงินหาดทรายของเกาะหาดทรายเงินกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 300","nlh01":"น้ำมะพร้าววิญญาณ สมุนไพรที่ขึ้นเฉพาะที่เกาะมะพร้าวลม (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถน้ำมะพร้าววิญญาณ ที่หอโอสถเมืองดาวสวรรค์","nlt01":"เขี้ยวลมทะเลหมาไน ของวิเศษที่ได้จากหมาไนทะเลหัวหน้าฝูง บอสประจำถิ่นเกาะมะพร้าวลม เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกล็ดเงินทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx01":"โอสถที่ปรุงจากน้ำมะพร้าววิญญาณของเกาะมะพร้าวลมกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 450","nlh02":"หญ้าเปลือกหอยมุก สมุนไพรที่ขึ้นเฉพาะที่เกาะหมูป่าเปลือกหอย (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าเปลือกหอยมุก ที่หอโอสถเมืองดาวสวรรค์","nlt02":"งาปะการังพญาหมูป่า ของวิเศษที่ได้จากพญาหมูป่างาปะการัง บอสประจำถิ่นเกาะหมูป่าเปลือกหอย เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่หอยมุกทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx02":"โอสถที่ปรุงจากหญ้าเปลือกหอยมุกของเกาะหมูป่าเปลือกหอยกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 660","nlh03":"รากโกงกางหางเหลือง สมุนไพรที่ขึ้นเฉพาะที่เกาะงูทะเลหางเหลือง (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถรากโกงกางหางเหลือง ที่หอโอสถเมืองดาวสวรรค์","nlt03":"ถุงพิษลายคลื่นพญางูทะเล ของวิเศษที่ได้จากพญางูทะเลลายคลื่น บอสประจำถิ่นเกาะงูทะเลหางเหลือง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกล็ดเงินทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx03":"โอสถที่ปรุงจากรากโกงกางหางเหลืองของเกาะงูทะเลหางเหลืองกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 960","nlh04":"ผลไม้แดงลิงทะเล สมุนไพรที่ขึ้นเฉพาะที่เกาะลิงทะเล (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถผลไม้แดงลิงทะเล ที่หอโอสถเมืองดาวสวรรค์","nlt04":"กำปั้นหินพญาลิงทะเล ของวิเศษที่ได้จากพญาลิงทะเลแขนยาว บอสประจำถิ่นเกาะลิงทะเล เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่หอยมุกทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx04":"โอสถที่ปรุงจากผลไม้แดงลิงทะเลของเกาะลิงทะเลกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 1,440","nlh05":"ตะไคร่คลื่นคราม สมุนไพรที่ขึ้นเฉพาะที่เกาะหมาป่าคลื่น (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถตะไคร่คลื่นคราม ที่หอโอสถเมืองดาวสวรรค์","nlt05":"กรงเล็บคลื่นซัดราชาหมาป่า ของวิเศษที่ได้จากราชาหมาป่าคลื่นทะเล บอสประจำถิ่นเกาะหมาป่าคลื่น เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกล็ดเงินทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx05":"โอสถที่ปรุงจากตะไคร่คลื่นครามของเกาะหมาป่าคลื่นกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 2,100","nlh06":"ปะการังโอสถขาว สมุนไพรที่ขึ้นเฉพาะที่เกาะหมีหินปะการัง (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถปะการังโอสถขาว ที่หอโอสถเมืองดาวสวรรค์","nlt06":"แผ่นหลังปะการังดำหมีเฒ่า ของวิเศษที่ได้จากหมีเฒ่าปะการังดำ บอสประจำถิ่นเกาะหมีหินปะการัง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่คลื่นครามทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx06":"โอสถที่ปรุงจากปะการังโอสถขาวของเกาะหมีหินปะการังกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 3,000","nlh07":"ดอกเพลิงทะเลทราย สมุนไพรที่ขึ้นเฉพาะที่เกาะนกนางนวลเพลิง (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกเพลิงทะเลทราย ที่หอโอสถเมืองดาวสวรรค์","nlt07":"ขนปีกเพลิงนกนางนวลราชา ของวิเศษที่ได้จากนกนางนวลราชาเพลิงทะเล บอสประจำถิ่นเกาะนกนางนวลเพลิง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดปะการังดำทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx07":"โอสถที่ปรุงจากดอกเพลิงทะเลทรายของเกาะนกนางนวลเพลิงกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 4,350","nlh08":"หญ้าหยกลึก สมุนไพรที่ขึ้นเฉพาะที่เกาะหยกลึก (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าหยกลึก ที่หอโอสถเมืองดาวสวรรค์","nlt08":"แก่นไฟหยกเขียวราชสีห์ ของวิเศษที่ได้จากราชสีห์หยกลึกพ่นไฟ บอสประจำถิ่นเกาะหยกลึก เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่คลื่นครามทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx08":"โอสถที่ปรุงจากหญ้าหยกลึกของเกาะหยกลึกกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 6,300","nlh09":"ดอกจันทร์เงิน สมุนไพรที่ขึ้นเฉพาะที่เกาะเงาจันทร์ (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกจันทร์เงิน ที่หอโอสถเมืองดาวสวรรค์","nlt09":"หางเงาจันทร์หมาจิ้งจอกเก้าเงา ของวิเศษที่ได้จากหมาจิ้งจอกเก้าเงาจันทร์ บอสประจำถิ่นเกาะเงาจันทร์ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดปะการังดำทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ","nlpx09":"โอสถที่ปรุงจากดอกจันทร์เงินของเกาะเงาจันทร์กับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 9,000","nlh10":"เห็ดอสนีม่วง สมุนไพรที่ขึ้นเฉพาะที่เกาะสายฟ้าครึ้ม (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถเห็ดอสนีม่วง ที่หอโอสถเมืองดาวสวรรค์","nlt10":"แผงคออสนีครึ้มฟ้า ของวิเศษที่ได้จากราชสีห์อสนีครึ้มฟ้า บอสประจำถิ่นเกาะสายฟ้าครึ้ม เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่หยกลึกดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx10":"โอสถที่ปรุงจากเห็ดอสนีม่วงของเกาะสายฟ้าครึ้มกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 13,500","nlh11":"ดอกพิษชายเลนเรืองแสง สมุนไพรที่ขึ้นเฉพาะที่เกาะป่าชายเลนพิษ (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกพิษชายเลนเรืองแสง ที่หอโอสถเมืองดาวสวรรค์","nlt11":"ต่อมพิษสามหัวพญางู ของวิเศษที่ได้จากพญางูพิษชายเลนสามหัว บอสประจำถิ่นเกาะป่าชายเลนพิษ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะลมหวนดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx11":"โอสถที่ปรุงจากดอกพิษชายเลนเรืองแสงของเกาะป่าชายเลนพิษกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 17,400","nlh12":"หญ้าลมหวนพันปี สมุนไพรที่ขึ้นเฉพาะที่หมู่เกาะลมหวน (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าลมหวนพันปี ที่หอโอสถเมืองดาวสวรรค์","nlt12":"กระดูกลมหวนพันปี ของวิเศษที่ได้จากราชาหมาป่าลมหวนพันปี บอสประจำถิ่นหมู่เกาะลมหวน เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่หยกลึกดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx12":"โอสถที่ปรุงจากหญ้าลมหวนพันปีของหมู่เกาะลมหวนกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 21,900","nlh13":"บัวหิมะทะเลเหนือ สมุนไพรที่ขึ้นเฉพาะที่เกาะยอดหิมะน้ำแข็ง (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถบัวหิมะทะเลเหนือ ที่หอโอสถเมืองดาวสวรรค์","nlt13":"หัวใจน้ำแข็งหมีพันปี ของวิเศษที่ได้จากหมีน้ำแข็งพันปีเกาะเหนือ บอสประจำถิ่นเกาะยอดหิมะน้ำแข็ง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะลมหวนดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx13":"โอสถที่ปรุงจากบัวหิมะทะเลเหนือของเกาะยอดหิมะน้ำแข็งกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 28,200","nlh14":"กำมะถันวิญญาณ สมุนไพรที่ขึ้นเฉพาะที่เกาะภูเขาไฟอ่อน (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถกำมะถันวิญญาณ ที่หอโอสถเมืองดาวสวรรค์","nlt14":"ลาวาผนึกราชสีห์ปล่องภูเขาไฟ ของวิเศษที่ได้จากราชสีห์เพลิงปล่องภูเขาไฟ บอสประจำถิ่นเกาะภูเขาไฟอ่อน เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่หยกลึกดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx14":"โอสถที่ปรุงจากกำมะถันวิญญาณของเกาะภูเขาไฟอ่อนกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 36,000","nlh15":"ตะไคร่หินดำ สมุนไพรที่ขึ้นเฉพาะที่เกาะวานรหินดำ (ทะเลดาวชั้นใน) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถตะไคร่หินดำ ที่หอโอสถเมืองดาวสวรรค์","nlt15":"แขนหินดำพญาวานรยักษ์ ของวิเศษที่ได้จากพญาวานรหินดำร่างยักษ์ บอสประจำถิ่นเกาะวานรหินดำ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะลมหวนดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx15":"โอสถที่ปรุงจากตะไคร่หินดำของเกาะวานรหินดำกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 41,700","nlh16":"ยางสนเขียวแคว้นจ้าว สมุนไพรที่ขึ้นเฉพาะที่ป่าสนแคว้นจ้าว (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถยางสนเขียวแคว้นจ้าว ที่หอโอสถท่าเรือแคว้นจ้าว","nlt16":"เขี้ยวป่าสนราชาหมาป่า ของวิเศษที่ได้จากราชาหมาป่าสนพันปี บอสประจำถิ่นป่าสนแคว้นจ้าว เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีครึ้มฟ้าดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx16":"โอสถที่ปรุงจากยางสนเขียวแคว้นจ้าวของป่าสนแคว้นจ้าวกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 48,300","nlh17":"โสมหุบเหิงเยว่ สมุนไพรที่ขึ้นเฉพาะที่หุบเขาเหิงเยว่ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถโสมหุบเหิงเยว่ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt17":"แผงคอประตูเขาเหิงเยว่ ของวิเศษที่ได้จากราชสีห์ประตูเหิงเยว่ บอสประจำถิ่นหุบเขาเหิงเยว่ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะหินดำดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx17":"โอสถที่ปรุงจากโสมหุบเหิงเยว่ของหุบเขาเหิงเยว่กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 55,800","nlh18":"หญ้าแดงอมทอง สมุนไพรที่ขึ้นเฉพาะที่ทุ่งหญ้าแดงแคว้นจ้าว (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าแดงอมทอง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt18":"งาทุ่งแดงพญาหมูป่า ของวิเศษที่ได้จากพญาหมูป่าทุ่งแดง บอสประจำถิ่นทุ่งหญ้าแดงแคว้นจ้าว เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีครึ้มฟ้าดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx18":"โอสถที่ปรุงจากหญ้าแดงอมทองของทุ่งหญ้าแดงแคว้นจ้าวกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 64,800","nlh19":"เห็ดหมอกเขา สมุนไพรที่ขึ้นเฉพาะที่ภูเขาหมอกเหนือแคว้นฉู่ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถเห็ดหมอกเขา ที่หอโอสถท่าเรือแคว้นจ้าว","nlt19":"กำปั้นหมอกพญาวานร ของวิเศษที่ได้จากพญาวานรหมอกพันปี บอสประจำถิ่นภูเขาหมอกเหนือแคว้นฉู่ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะหินดำดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง","nlpx19":"โอสถที่ปรุงจากเห็ดหมอกเขาของภูเขาหมอกเหนือแคว้นฉู่กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 75,000","nlh20":"สาหร่ายปะการังแดงเพลิง สมุนไพรที่ขึ้นเฉพาะที่เกาะปะการังแดง (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถสาหร่ายปะการังแดงเพลิง ที่หอโอสถเมืองดาวสวรรค์","nlt20":"แผงคอปะการังแดงขั้นหก ของวิเศษที่ได้จากราชสีห์ปะการังแดงขั้นหก บอสประจำถิ่นเกาะปะการังแดง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ปะการังแดงเพลิง ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx20":"โอสถที่ปรุงจากสาหร่ายปะการังแดงเพลิงของเกาะปะการังแดงกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 750,000","nlh21":"ดอกอสนีทะเลนอก สมุนไพรที่ขึ้นเฉพาะที่เกาะอสนีทะเลนอก (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกอสนีทะเลนอก ที่หอโอสถเมืองดาวสวรรค์","nlt21":"เขาอสนีราชาหมาป่าทะเลนอก ของวิเศษที่ได้จากราชาหมาป่าอสนีทะเลนอก บอสประจำถิ่นเกาะอสนีทะเลนอก เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะพายุคลั่งทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx21":"โอสถที่ปรุงจากดอกอสนีทะเลนอกของเกาะอสนีทะเลนอกกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 915,300","nlh22":"สาหร่ายลากูนงูเจียว สมุนไพรที่ขึ้นเฉพาะที่เกาะงูเจียวน้ำเค็ม (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถสาหร่ายลากูนงูเจียว ที่หอโอสถเมืองดาวสวรรค์","nlt22":"เขาเดียวพญางูเจียว ของวิเศษที่ได้จากพญางูเจียวเขาเดียว บอสประจำถิ่นเกาะงูเจียวน้ำเค็ม เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ปะการังแดงเพลิง ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx22":"โอสถที่ปรุงจากสาหร่ายลากูนงูเจียวของเกาะงูเจียวน้ำเค็มกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 1,116,900","nlh23":"หญ้าพายุคลั่ง สมุนไพรที่ขึ้นเฉพาะที่เกาะหมีพายุคลั่ง (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าพายุคลั่ง ที่หอโอสถเมืองดาวสวรรค์","nlt23":"อุ้งมือพายุหมีเกราะฟ้า ของวิเศษที่ได้จากหมีพายุคลั่งเกราะฟ้า บอสประจำถิ่นเกาะหมีพายุคลั่ง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะพายุคลั่งทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx23":"โอสถที่ปรุงจากหญ้าพายุคลั่งของเกาะหมีพายุคลั่งกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 1,362,900","nlh24":"ผลไม้บรรพกาลวานรพิทักษ์ สมุนไพรที่ขึ้นเฉพาะที่เกาะวานรพิทักษ์ทะเล (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถผลไม้บรรพกาลวานรพิทักษ์ ที่หอโอสถเมืองดาวสวรรค์","nlt24":"กำปั้นพิทักษ์สมุทรบรรพกาล ของวิเศษที่ได้จากวานรพิทักษ์ทะเลบรรพกาล บอสประจำถิ่นเกาะวานรพิทักษ์ทะเล เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ปะการังแดงเพลิง ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx24":"โอสถที่ปรุงจากผลไม้บรรพกาลวานรพิทักษ์ของเกาะวานรพิทักษ์ทะเลกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 1,663,200","nlh25":"ขนนกเหล็กร่วงทอง สมุนไพรที่ขึ้นเฉพาะที่เกาะอินทรีปีกเหล็ก (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถขนนกเหล็กร่วงทอง ที่หอโอสถเมืองดาวสวรรค์","nlt25":"ปีกเหล็กพญาอินทรี ของวิเศษที่ได้จากพญาอินทรีปีกเหล็กลาดตระเวน บอสประจำถิ่นเกาะอินทรีปีกเหล็ก เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะพายุคลั่งทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx25":"โอสถที่ปรุงจากขนนกเหล็กร่วงทองของเกาะอินทรีปีกเหล็กกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 2,029,500","nlh26":"เถ้าควันซวนหนี สมุนไพรที่ขึ้นเฉพาะที่เกาะซวนหนี (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถเถ้าควันซวนหนี ที่หอโอสถเมืองดาวสวรรค์","nlt26":"แก่นควันซวนหนีขั้นสิบ ของวิเศษที่ได้จากซวนหนีขั้นสิบเจ้าทะเลนอก บอสประจำถิ่นเกาะซวนหนี เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ควันซวนหนีทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx26":"โอสถที่ปรุงจากเถ้าควันซวนหนีของเกาะซวนหนีกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 2,476,500","nlh27":"ยางไม้ร้องไห้มรกต สมุนไพรที่ขึ้นเฉพาะที่เกาะมรกตหมอกพิษ (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถยางไม้ร้องไห้มรกต ที่หอโอสถเมืองดาวสวรรค์","nlt27":"ต่อมหมอกมรกตพันปี ของวิเศษที่ได้จากพญางูมรกตหมอกพิษพันปี บอสประจำถิ่นเกาะมรกตหมอกพิษ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะเงาสมุทรทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx27":"โอสถที่ปรุงจากยางไม้ร้องไห้มรกตของเกาะมรกตหมอกพิษกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 3,021,900","nlh28":"ตะไคร่เหล็กดาวตก สมุนไพรที่ขึ้นเฉพาะที่เกาะเสือดาวดาวตก (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถตะไคร่เหล็กดาวตก ที่หอโอสถเมืองดาวสวรรค์","nlt28":"แผงคอดาวตกขั้นเก้า ของวิเศษที่ได้จากราชสีห์ดาวตกขั้นเก้า บอสประจำถิ่นเกาะเสือดาวดาวตก เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ควันซวนหนีทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx28":"โอสถที่ปรุงจากตะไคร่เหล็กดาวตกของเกาะเสือดาวดาวตกกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 3,687,600","nlh29":"สาหร่ายทะเลดำสนิท สมุนไพรที่ขึ้นเฉพาะที่เกาะเงาอสูรใต้สมุทร (ทะเลดาวชั้นนอก) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถสาหร่ายทะเลดำสนิท ที่หอโอสถเมืองดาวสวรรค์","nlt29":"เขี้ยวเงาสมุทรราชาหมาป่า ของวิเศษที่ได้จากราชาหมาป่าเงาใต้สมุทร บอสประจำถิ่นเกาะเงาอสูรใต้สมุทร เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะเงาสมุทรทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง","nlpx29":"โอสถที่ปรุงจากสาหร่ายทะเลดำสนิทของเกาะเงาอสูรใต้สมุทรกับแก่นอสูร ปรุงได้ที่หอโอสถเมืองดาวสวรรค์เท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 4,500,000","nlh30":"กล้วยไม้ป่าดึกดำบรรพ์ สมุนไพรที่ขึ้นเฉพาะที่ป่าดึกดำบรรพ์แคว้นฉู่ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถกล้วยไม้ป่าดึกดำบรรพ์ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt30":"แผงคออสนีป่าโบราณ ของวิเศษที่ได้จากราชสีห์อสนีป่าโบราณ บอสประจำถิ่นป่าดึกดำบรรพ์แคว้นฉู่ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีป่าโบราณแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx30":"โอสถที่ปรุงจากกล้วยไม้ป่าดึกดำบรรพ์ของป่าดึกดำบรรพ์แคว้นฉู่กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 45,000,000","nlh31":"สนิมปราณกระบี่โบราณ สมุนไพรที่ขึ้นเฉพาะที่หุบเขากระบี่แตก (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถสนิมปราณกระบี่โบราณ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt31":"ขนกระบี่เหล็กราชาหมาป่า ของวิเศษที่ได้จากราชาหมาป่ากระบี่เหล็ก บอสประจำถิ่นหุบเขากระบี่แตก เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะกระบี่เหล็กแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx31":"โอสถที่ปรุงจากสนิมปราณกระบี่โบราณของหุบเขากระบี่แตกกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 54,912,900","nlh32":"ดอกบัวบึงศพ สมุนไพรที่ขึ้นเฉพาะที่บึงศพเจ็ดสิบลี้ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกบัวบึงศพ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt32":"กะโหลกพิษศพพญางู ของวิเศษที่ได้จากพญางูบึงศพหัวกะโหลก บอสประจำถิ่นบึงศพเจ็ดสิบลี้ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีป่าโบราณแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx32":"โอสถที่ปรุงจากดอกบัวบึงศพของบึงศพเจ็ดสิบลี้กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 67,009,200","nlh33":"หญ้าทะเลเมฆ สมุนไพรที่ขึ้นเฉพาะที่เทือกเขาเมฆฟ้า (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าทะเลเมฆ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt33":"ขนปีกเมฆฟ้าวิหคเจ้าขุนเขา ของวิเศษที่ได้จากวิหคเมฆฟ้าเจ้าขุนเขา บอสประจำถิ่นเทือกเขาเมฆฟ้า เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะกระบี่เหล็กแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx33":"โอสถที่ปรุงจากหญ้าทะเลเมฆของเทือกเขาเมฆฟ้ากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 81,770,400","nlh34":"ผลอินทผลัมทรายเพลิง สมุนไพรที่ขึ้นเฉพาะที่ทะเลทรายเพลิงแดง (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถผลอินทผลัมทรายเพลิง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt34":"แผงคอทรายเพลิงอมตะ ของวิเศษที่ได้จากราชสีห์ทรายเพลิงอมตะ บอสประจำถิ่นทะเลทรายเพลิงแดง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีป่าโบราณแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx34":"โอสถที่ปรุงจากผลอินทผลัมทรายเพลิงของทะเลทรายเพลิงแดงกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 99,783,300","nlh35":"บัวน้ำแข็งเหนือสุด สมุนไพรที่ขึ้นเฉพาะที่ทุ่งน้ำแข็งเหนือสุด (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถบัวน้ำแข็งเหนือสุด ที่หอโอสถท่าเรือแคว้นจ้าว","nlt35":"หัวใจน้ำแข็งราชันเหนือสุด ของวิเศษที่ได้จากหมีน้ำแข็งราชันเหนือสุด บอสประจำถิ่นทุ่งน้ำแข็งเหนือสุด เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะกระบี่เหล็กแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx35":"โอสถที่ปรุงจากบัวน้ำแข็งเหนือสุดของทุ่งน้ำแข็งเหนือสุดกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 121,764,000","nlh36":"หน่อไผ่ผีร้อง สมุนไพรที่ขึ้นเฉพาะที่ป่าไผ่ผีร้อง (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหน่อไผ่ผีร้อง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt36":"หางผีเก้าหางป่าไผ่ ของวิเศษที่ได้จากจิ้งจอกผีเก้าหางป่าไผ่ บอสประจำถิ่นป่าไผ่ผีร้อง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่เมฆฟ้าแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx36":"โอสถที่ปรุงจากหน่อไผ่ผีร้องของป่าไผ่ผีร้องกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 148,586,700","nlh37":"ดอกไม้วิญญาณสงบ สมุนไพรที่ขึ้นเฉพาะที่หุบเขาวิญญาณหลอม (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกไม้วิญญาณสงบ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt37":"ดวงวิญญาณพันดวงของราชาหมาป่า ของวิเศษที่ได้จากราชาหมาป่าวิญญาณพันดวง บอสประจำถิ่นหุบเขาวิญญาณหลอม เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะวิญญาณพันดวงแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx37":"โอสถที่ปรุงจากดอกไม้วิญญาณสงบของหุบเขาวิญญาณหลอมกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 181,318,200","nlh38":"มอสยอดทะลวงฟ้า สมุนไพรที่ขึ้นเฉพาะที่ภูเขาทะลวงฟ้า (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถมอสยอดทะลวงฟ้า ที่หอโอสถท่าเรือแคว้นจ้าว","nlt38":"แขนทุบฟ้าพญาวานร ของวิเศษที่ได้จากพญาวานรทะลวงฟ้า บอสประจำถิ่นภูเขาทะลวงฟ้า เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่เมฆฟ้าแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx38":"โอสถที่ปรุงจากมอสยอดทะลวงฟ้าของภูเขาทะลวงฟ้ากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 221,259,900","nlh39":"หญ้ายินทะเลมาร สมุนไพรที่ขึ้นเฉพาะที่ขอบนอกทะเลมาร (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้ายินทะเลมาร ที่หอโอสถท่าเรือแคว้นจ้าว","nlt39":"ต่อมยินเจ็ดหมอกพญางู ของวิเศษที่ได้จากพญางูยินเจ็ดหมอก บอสประจำถิ่นขอบนอกทะเลมาร เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะวิญญาณพันดวงแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่","nlpx39":"โอสถที่ปรุงจากหญ้ายินทะเลมารของขอบนอกทะเลมารกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 270,000,000","nlh40":"เห็ดหมอกยินลึก สมุนไพรที่ขึ้นเฉพาะที่หุบเหวหมอกยิน (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถเห็ดหมอกยินลึก ที่หอโอสถท่าเรือแคว้นจ้าว","nlt40":"เขี้ยวเงาหมอกยินลึก ของวิเศษที่ได้จากราชาหมาป่าหมอกยินลึก บอสประจำถิ่นหุบเหวหมอกยิน เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่เพลิงจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx40":"โอสถที่ปรุงจากเห็ดหมอกยินลึกของหุบเหวหมอกยินกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 2,700,000,000","nlh41":"รากไม้ซากนครโบราณ สมุนไพรที่ขึ้นเฉพาะที่ซากเมืองโบราณทะเลมาร (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถรากไม้ซากนครโบราณ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt41":"แผ่นหลังศิลาผู้เฝ้าซากเมือง ของวิเศษที่ได้จากหมีศิลาผู้เฝ้าซากเมือง บอสประจำถิ่นซากเมืองโบราณทะเลมาร เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะศิลาซากนคร ที่ช่างศาสตรานครหลวงจูเชว่","nlpx41":"โอสถที่ปรุงจากรากไม้ซากนครโบราณของซากเมืองโบราณทะเลมารกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 3,294,769,200","nlh42":"ผลึกดาวแตกอ่อน สมุนไพรที่ขึ้นเฉพาะที่ดาวแตกกระจัดกระจาย (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถผลึกดาวแตกอ่อน ที่หอโอสถท่าเรือแคว้นจ้าว","nlt42":"ขนปีกอสนีเก้าปีก ของวิเศษที่ได้จากวิหคอสนีดาวแตกเก้าปีก บอสประจำถิ่นดาวแตกกระจัดกระจาย เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่เพลิงจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx42":"โอสถที่ปรุงจากผลึกดาวแตกอ่อนของดาวแตกกระจัดกระจายกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 4,020,557,400","nlh43":"ดอกเพลิงเขาจูเชว่ สมุนไพรที่ขึ้นเฉพาะที่เชิงเขาจูเชว่ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกเพลิงเขาจูเชว่ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt43":"แก่นเพลิงผู้เฝ้าเขาจูเชว่ ของวิเศษที่ได้จากราชสีห์เพลิงผู้เฝ้าเขาจูเชว่ บอสประจำถิ่นเชิงเขาจูเชว่ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะศิลาซากนคร ที่ช่างศาสตรานครหลวงจูเชว่","nlpx43":"โอสถที่ปรุงจากดอกเพลิงเขาจูเชว่ของเชิงเขาจูเชว่กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 4,906,225,500","nlh44":"ใบไม้เพลิงวิหคชาด สมุนไพรที่ขึ้นเฉพาะที่ป่าเพลิงวิหคชาด (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถใบไม้เพลิงวิหคชาด ที่หอโอสถท่าเรือแคว้นจ้าว","nlt44":"แผงคอพันเปลววิหคชาด ของวิเศษที่ได้จากราชสีห์วิหคชาดพันเปลว บอสประจำถิ่นป่าเพลิงวิหคชาด เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่เพลิงจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx44":"โอสถที่ปรุงจากใบไม้เพลิงวิหคชาดของป่าเพลิงวิหคชาดกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 5,986,993,200","nlh45":"หญ้าทองเศษดาว สมุนไพรที่ขึ้นเฉพาะที่ทุ่งดาวตกเพลิงทอง (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าทองเศษดาว ที่หอโอสถท่าเรือแคว้นจ้าว","nlt45":"แผงคอดาวตกเพลิงทอง ของวิเศษที่ได้จากราชสีห์ดาวตกเพลิงทอง บอสประจำถิ่นทุ่งดาวตกเพลิงทอง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะศิลาซากนคร ที่ช่างศาสตรานครหลวงจูเชว่","nlpx45":"โอสถที่ปรุงจากหญ้าทองเศษดาวของทุ่งดาวตกเพลิงทองกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 7,305,837,600","nlh46":"มอสปราณผลึกดาว สมุนไพรที่ขึ้นเฉพาะที่หน้าผาสุสานจูเชว่ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถมอสปราณผลึกดาว ที่หอโอสถท่าเรือแคว้นจ้าว","nlt46":"หมัดผนึกวานรเฝ้าสุสาน ของวิเศษที่ได้จากวานรเฝ้าสุสานจูเชว่ บอสประจำถิ่นหน้าผาสุสานจูเชว่ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีเหนือเมฆจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx46":"โอสถที่ปรุงจากมอสปราณผลึกดาวของหน้าผาสุสานจูเชว่กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 8,915,203,500","nlh47":"ดอกไม้ลาวาพิภพ สมุนไพรที่ขึ้นเฉพาะที่ธารลาวาใต้พิภพ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกไม้ลาวาพิภพ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt47":"แก่นลาวาพิภพอมตะ ของวิเศษที่ได้จากราชสีห์ลาวาพิภพอมตะ บอสประจำถิ่นธารลาวาใต้พิภพ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะผนึกสุสานจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx47":"โอสถที่ปรุงจากดอกไม้ลาวาพิภพของธารลาวาใต้พิภพกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 10,879,088,700","nlh48":"ตะไคร่ศิลาเทพ สมุนไพรที่ขึ้นเฉพาะที่ลานศิลาเทพโบราณ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถตะไคร่ศิลาเทพ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt48":"ศิลาหัวใจหมีเทพผู้หลับใหล ของวิเศษที่ได้จากหมีศิลาเทพผู้หลับใหล บอสประจำถิ่นลานศิลาเทพโบราณ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่อสนีเหนือเมฆจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx48":"โอสถที่ปรุงจากตะไคร่ศิลาเทพของลานศิลาเทพโบราณกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 13,275,588,000","nlh49":"ดอกอสนีเหนือเมฆ สมุนไพรที่ขึ้นเฉพาะที่ยอดผาฟ้าเหนือเมฆ (ทวีปจูเชว่) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกอสนีเหนือเมฆ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt49":"แผงคออสนีเหนือเมฆอมตะ ของวิเศษที่ได้จากราชสีห์อสนีเหนือเมฆอมตะ บอสประจำถิ่นยอดผาฟ้าเหนือเมฆ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะผนึกสุสานจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่","nlpx49":"โอสถที่ปรุงจากดอกอสนีเหนือเมฆของยอดผาฟ้าเหนือเมฆกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 16,200,000,000","nlh50":"หญ้ารอยร้าวนภา สมุนไพรที่ขึ้นเฉพาะที่ทุ่งรอยร้าวนภา (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้ารอยร้าวนภา ที่หอโอสถท่าเรือแคว้นจ้าว","nlt50":"เขี้ยวกลืนความว่างราชาหมาป่า ของวิเศษที่ได้จากราชาหมาป่าเงาความว่าง บอสประจำถิ่นทุ่งรอยร้าวนภา เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่รอยร้าวนภา ที่ช่างศาสตราเมืองกบฏมาร","nlpx50":"โอสถที่ปรุงจากหญ้ารอยร้าวนภาของทุ่งรอยร้าวนภากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 162,000,000,000","nlh51":"บัวเงามิติ สมุนไพรที่ขึ้นเฉพาะที่ทะเลสาบสะท้อนมิติ (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถบัวเงามิติ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt51":"เกล็ดสะท้อนมิติพญางู ของวิเศษที่ได้จากพญางูมิติสะท้อนคู่ บอสประจำถิ่นทะเลสาบสะท้อนมิติ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะเงามิติ ที่ช่างศาสตราเมืองกบฏมาร","nlpx51":"โอสถที่ปรุงจากบัวเงามิติของทะเลสาบสะท้อนมิติกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 197,686,159,500","nlh52":"มอสหินลอยฟ้า สมุนไพรที่ขึ้นเฉพาะที่ป่าหินลอยฟ้า (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถมอสหินลอยฟ้า ที่หอโอสถท่าเรือแคว้นจ้าว","nlt52":"กำปั้นแบกเขาพญาวานร ของวิเศษที่ได้จากพญาวานรแบกเขาลอย บอสประจำถิ่นป่าหินลอยฟ้า เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่รอยร้าวนภา ที่ช่างศาสตราเมืองกบฏมาร","nlpx52":"โอสถที่ปรุงจากมอสหินลอยฟ้าของป่าหินลอยฟ้ากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 241,233,442,500","nlh53":"ดอกเหล็กใบมีดมิติ สมุนไพรที่ขึ้นเฉพาะที่หุบเขาใบมีดมิติ (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกเหล็กใบมีดมิติ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt53":"แผงคอใบมีดความว่างราชสีห์ ของวิเศษที่ได้จากราชสีห์ใบมีดความว่าง บอสประจำถิ่นหุบเขาใบมีดมิติ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะเงามิติ ที่ช่างศาสตราเมืองกบฏมาร","nlpx53":"โอสถที่ปรุงจากดอกเหล็กใบมีดมิติของหุบเขาใบมีดมิติกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 294,373,536,000","nlh54":"เถ้าเพลิงนอกฟ้า สมุนไพรที่ขึ้นเฉพาะที่ที่ราบเพลิงนอกฟ้า (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถเถ้าเพลิงนอกฟ้า ที่หอโอสถท่าเรือแคว้นจ้าว","nlt54":"ขนปีกเพลิงนอกฟ้า ของวิเศษที่ได้จากวิหคเพลิงร่วงจากนภา บอสประจำถิ่นที่ราบเพลิงนอกฟ้า เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่รอยร้าวนภา ที่ช่างศาสตราเมืองกบฏมาร","nlpx54":"โอสถที่ปรุงจากเถ้าเพลิงนอกฟ้าของที่ราบเพลิงนอกฟ้ากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 359,219,591,400","nlh55":"ดอกน้ำแข็งกาลหยุด สมุนไพรที่ขึ้นเฉพาะที่ธารน้ำแข็งกาลเวลาหยุด (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกน้ำแข็งกาลหยุด ที่หอโอสถท่าเรือแคว้นจ้าว","nlt55":"หัวใจกาลเวลาหยุดหมีเฒ่า ของวิเศษที่ได้จากหมีเฒ่าผนึกกาลเวลา บอสประจำถิ่นธารน้ำแข็งกาลเวลาหยุด เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะเงามิติ ที่ช่างศาสตราเมืองกบฏมาร","nlpx55":"โอสถที่ปรุงจากดอกน้ำแข็งกาลหยุดของธารน้ำแข็งกาลเวลาหยุดกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 438,350,256,300","nlh56":"หญ้าเศษอสนีทัณฑ์ สมุนไพรที่ขึ้นเฉพาะที่ทุ่งอสนีแตกฟ้า (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถหญ้าเศษอสนีทัณฑ์ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt56":"เขากิเลนอสนีพันสาย ของวิเศษที่ได้จากกิเลนเฒ่าอสนีพันสาย บอสประจำถิ่นทุ่งอสนีแตกฟ้า เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ใบมีดความว่าง ที่ช่างศาสตราเมืองกบฏมาร","nlpx56":"โอสถที่ปรุงจากหญ้าเศษอสนีทัณฑ์ของทุ่งอสนีแตกฟ้ากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 534,912,214,200","nlh57":"ไหมใยดาวกลืนแสง สมุนไพรที่ขึ้นเฉพาะที่ป่าใยดาวกลืนแสง (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถไหมใยดาวกลืนแสง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt57":"ต่อมใยความว่างราชินีแมงมุม ของวิเศษที่ได้จากราชินีแมงมุมใยความว่าง บอสประจำถิ่นป่าใยดาวกลืนแสง เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะผิวดาวแตก ที่ช่างศาสตราเมืองกบฏมาร","nlpx57":"โอสถที่ปรุงจากไหมใยดาวกลืนแสงของป่าใยดาวกลืนแสงกับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 652,745,317,200","nlh58":"ตะไคร่ผิวดาวแตก สมุนไพรที่ขึ้นเฉพาะที่ซากดาวแตกลอยฟ้า (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถตะไคร่ผิวดาวแตก ที่หอโอสถท่าเรือแคว้นจ้าว","nlt58":"เกล็ดแก่นดาวพญามังกร ของวิเศษที่ได้จากพญามังกรกลืนดาวแตก บอสประจำถิ่นซากดาวแตกลอยฟ้า เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีกระบี่ใบมีดความว่าง ที่ช่างศาสตราเมืองกบฏมาร","nlpx58":"โอสถที่ปรุงจากตะไคร่ผิวดาวแตกของซากดาวแตกลอยฟ้ากับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 796,535,277,600","nlh59":"ดอกชาดหน้าประตูผนึก สมุนไพรที่ขึ้นเฉพาะที่ประตูผนึกเขาจูเชว่ (แดนรอยแยกนภา) ทวีปรอบนอกไม่มี ร้านไหนก็ไม่ขาย ต้องไปเก็บเองที่นั่น ใช้ปรุงโอสถดอกชาดหน้าประตูผนึก ที่หอโอสถท่าเรือแคว้นจ้าว","nlt59":"ลูกแก้วเพลิงชาดผู้เฝ้าประตู ของวิเศษที่ได้จากมังกรชาดผู้เฝ้าประตูสุสาน บอสประจำถิ่นประตูผนึกเขาจูเชว่ เท่านั้น ทวีปรอบนอกไม่มี ซื้อไม่ได้ ใช้ตีชุดเกราะผิวดาวแตก ที่ช่างศาสตราเมืองกบฏมาร","nlpx59":"โอสถที่ปรุงจากดอกชาดหน้าประตูผนึกของประตูผนึกเขาจูเชว่กับแก่นอสูร ปรุงได้ที่หอโอสถท่าเรือแคว้นจ้าวเท่านั้น ร้านไหนก็ไม่ขาย กินแล้วได้แต้มฝึกฝน 972,000,000,000","nlw0a":"กระบี่หอยมุกทะเลใน ตีได้ที่ช่างศาสตราตลาดเรือนแพพันลำเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla0a":"ชุดเกล็ดเงินทะเลใน ตีได้ที่ช่างศาสตราตลาดเรือนแพพันลำเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw0b":"กระบี่คลื่นครามทะเลดาว ตีได้ที่ช่างศาสตราตลาดเรือนแพพันลำเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla0b":"ชุดปะการังดำทะเลดาว ตีได้ที่ช่างศาสตราตลาดเรือนแพพันลำเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw1a":"กระบี่หยกลึกดาวแกร่ง ตีได้ที่ช่างศาสตราเกาะดาวแกร่งเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla1a":"ชุดเกราะลมหวนดาวแกร่ง ตีได้ที่ช่างศาสตราเกาะดาวแกร่งเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw1b":"กระบี่อสนีครึ้มฟ้าดาวแกร่ง ตีได้ที่ช่างศาสตราเกาะดาวแกร่งเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla1b":"ชุดเกราะหินดำดาวแกร่ง ตีได้ที่ช่างศาสตราเกาะดาวแกร่งเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw2a":"กระบี่ปะการังแดงเพลิง ตีได้ที่ช่างศาสตราด่านเกาะปะการังแดงเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla2a":"ชุดเกราะพายุคลั่งทะเลนอก ตีได้ที่ช่างศาสตราด่านเกาะปะการังแดงเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw2b":"กระบี่ควันซวนหนีทะเลนอก ตีได้ที่ช่างศาสตราด่านเกาะปะการังแดงเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla2b":"ชุดเกราะเงาสมุทรทะเลนอก ตีได้ที่ช่างศาสตราด่านเกาะปะการังแดงเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw3a":"กระบี่อสนีป่าโบราณแคว้นฉู่ ตีได้ที่ช่างศาสตรานครแคว้นฉู่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla3a":"ชุดเกราะกระบี่เหล็กแคว้นฉู่ ตีได้ที่ช่างศาสตรานครแคว้นฉู่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw3b":"กระบี่เมฆฟ้าแคว้นฉู่ ตีได้ที่ช่างศาสตรานครแคว้นฉู่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla3b":"ชุดเกราะวิญญาณพันดวงแคว้นฉู่ ตีได้ที่ช่างศาสตรานครแคว้นฉู่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw4a":"กระบี่เพลิงจูเชว่ ตีได้ที่ช่างศาสตรานครหลวงจูเชว่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla4a":"ชุดเกราะศิลาซากนคร ตีได้ที่ช่างศาสตรานครหลวงจูเชว่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw4b":"กระบี่อสนีเหนือเมฆจูเชว่ ตีได้ที่ช่างศาสตรานครหลวงจูเชว่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla4b":"ชุดเกราะผนึกสุสานจูเชว่ ตีได้ที่ช่างศาสตรานครหลวงจูเชว่เท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw5a":"กระบี่รอยร้าวนภา ตีได้ที่ช่างศาสตราเมืองกบฏมารเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla5a":"ชุดเกราะเงามิติ ตีได้ที่ช่างศาสตราเมืองกบฏมารเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nlw5b":"กระบี่ใบมีดความว่าง ตีได้ที่ช่างศาสตราเมืองกบฏมารเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nla5b":"ชุดเกราะผิวดาวแตก ตีได้ที่ช่างศาสตราเมืองกบฏมารเท่านั้น จากของวิเศษของบอสประจำถิ่นดินแดนใจกลาง ซื้อไม่ได้ แรงกว่าของในทวีปรอบนอกขั้นเดียวกัน","nltal1":"ยันต์ที่ช่างยันต์เมืองโหวเฟินเขียนจากหญ้าลมหวนและตะไคร่คลื่น ระหว่างเรือเดินทางไกลกด Shift V เลือกใช้ยันต์ ย่นทางไป 10 เปอร์เซ็นต์ของการเดินทาง ไม่มีขายที่ไหน","nltal2":"ยันต์ขั้นสูงที่ช่างยันต์เมืองโหวเฟินเขียนจากเถ้าควันซวนหนีและมอสยอดทะลวงฟ้า ระหว่างเรือเดินทางไกลกด Shift V เลือกใช้ยันต์ ย่นทางไป 25 เปอร์เซ็นต์ ไม่มีขายที่ไหน","sr1a":"สมุนไพรที่ขึ้นเฉพาะในแดนต้องห้ามสีเลือด ศิษย์สำนักแคว้นเยว่เสี่ยงตายเข้ามาเก็บเพื่อปรุงยาสร้างฐาน หาได้เฉพาะในแดนต้องห้ามสีเลือด แดนนอก กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr1b":"ผลไม้วิญญาณที่ช่วยทะลวงสู่ขั้นสร้างฐาน ทั้งแดนกลางมีไม่กี่ต้น หาได้เฉพาะในแดนต้องห้ามสีเลือด แดนกลาง กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr1c":"บัวโลหิตกลางสระใจกลางแดน ห้าร้อยปีออกดอกครั้งเดียว หาได้เฉพาะในแดนต้องห้ามสีเลือด แดนใน กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr1x":"แก่นอสูรของราชันอสูรสีเลือด ปราณโลหิตหนาแน่นยิ่ง หาได้เฉพาะในแดนต้องห้ามสีเลือด บอสดินแดนลับ กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr2a":"ตะไคร่ที่ขึ้นบนหินซึ่งเปื้อนไอมาร ใช้เป็นยาเสริมจิต หาได้เฉพาะในหุบเขามารร่วง แดนนอก กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr2b":"ศิลาที่หลุดจากร่างมารตอนร่วงลงหุบ หาได้เฉพาะในหุบเขามารร่วง แดนกลาง กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr2c":"หยดโลหิตของมารโบราณที่ยังไม่แห้ง พลังมหาศาล หาได้เฉพาะในหุบเขามารร่วง แดนใน กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr2x":"เขาของมารโบราณ ของล้ำค่าที่สุดในหุบ หาได้เฉพาะในหุบเขามารร่วง บอสดินแดนลับ กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr3a":"ผลึกน้ำแข็งที่ไม่ละลายในตำหนักซวีเทียน กลางทะเลดาวกระจาย หาได้เฉพาะในตำหนักซวีเทียน แดนนอก กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr3b":"เปลวไฟเย็นที่เก็บในขวดหยกได้ ใช้หลอมศาสตรา หาได้เฉพาะในตำหนักซวีเทียน แดนกลาง กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr3c":"น้ำทิพย์ที่ซึมจากกระถางซวีเทียน ผู้ฝึกตนทั้งทะเลดาวแย่งชิง หาได้เฉพาะในตำหนักซวีเทียน แดนใน กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr3x":"เศษสมบัติวิเศษโบราณจากกระถางซวีเทียน หาได้เฉพาะในตำหนักซวีเทียน บอสดินแดนลับ กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr4a":"หญ้าที่ขึ้นรอบผนึกบนภูเขาคุนอู๋ ดูดปราณผนึกไว้ หาได้เฉพาะในภูเขาคุนอู๋ แดนนอก กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr4b":"เหล็กในตำนานจากภูเขาคุนอู๋ หลอมศาสตราได้ทุกชนิด หาได้เฉพาะในภูเขาคุนอู๋ แดนกลาง กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr4c":"ผลึกที่หลุดจากผนึกโบราณ หาได้เฉพาะในภูเขาคุนอู๋ แดนใน กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr4x":"ดวงจิตมารที่ถูกผนึกในผลึก ของต้องห้ามที่ล้ำค่าที่สุด หาได้เฉพาะในภูเขาคุนอู๋ บอสดินแดนลับ กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr5a":"เศษเกราะของทหารเทพที่ตายในสมรภูมิโบราณ หาได้เฉพาะในสมรภูมิเทพมารโบราณ แดนนอก กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr5b":"โลหิตเทพที่แห้งกรังบนสมรภูมิ ยังมีพลังเทพหลงเหลือ หาได้เฉพาะในสมรภูมิเทพมารโบราณ แดนกลาง กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr5c":"หัวใจของเทพที่ยังเต้นอยู่ใต้ซากสมรภูมิ หาได้เฉพาะในสมรภูมิเทพมารโบราณ แดนใน กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr5x":"ตราประจำตัวของเทพโบราณ ของที่ดีที่สุดในดินแดนลับทั้งหมด หาได้เฉพาะในสมรภูมิเทพมารโบราณ บอสดินแดนลับ กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr6a":"ขนวิหคชาดที่ร่วงอยู่ตามระเบียงสุสานจูเชว่ ยังอุ่นด้วยไฟชาดหมื่นปี หาได้เฉพาะในสุสานจูเชว่ แดนนอก กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr6b":"ศิลาชาดที่หลุดจากผนึกรอบโลงศิลา มีพลังผนึกของจูเชว่รุ่นแรก หาได้เฉพาะในสุสานจูเชว่ แดนกลาง กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr6c":"เศษผลึกดาวบำเพ็ญที่ร่วงจากแท่นกลางสุสาน แก่นที่ค้ำจุนดาวจูเชว่ทั้งดวง หาได้เฉพาะในสุสานจูเชว่ แดนใน กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","sr6x":"ตราประจำตัวจูเชว่รุ่นแรก ผู้ที่ได้ตรานี้ไปคือผู้ที่ร่างวิญญาณยอมรับ หาได้เฉพาะในสุสานจูเชว่ บอสดินแดนลับ กินแล้วเพิ่มแต้มฝึกฝน ซื้อไม่ได้ ขายได้ราคาสูง","nlp_nlm00":"ขนหนูทรายหางเงิน ชิ้นส่วนที่ได้จากหนูทรายหางเงินเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb00":"หนังจระเข้น้ำเค็มหลังเงิน ชิ้นส่วนที่ได้จากจระเข้น้ำเค็มหลังเงินเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm01":"หางจิ้งจอกชายฝั่งขนแดง ชิ้นส่วนที่ได้จากจิ้งจอกชายฝั่งขนแดงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb01":"เขี้ยวหมาไนทะเลหัวหน้าฝูง ชิ้นส่วนที่ได้จากหมาไนทะเลหัวหน้าฝูงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm02":"งาหมูป่าเปลือกหอย ชิ้นส่วนที่ได้จากหมูป่าเปลือกหอยเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb02":"งาของพญาหมูป่างาปะการัง ชิ้นส่วนที่ได้จากพญาหมูป่างาปะการังเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm03":"เกล็ดงูทะเลหางเหลือง ชิ้นส่วนที่ได้จากงูทะเลหางเหลืองเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb03":"เกล็ดพญางูทะเลลายคลื่น ชิ้นส่วนที่ได้จากพญางูทะเลลายคลื่นเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm04":"กระดูกลิงทะเลขนเทา ชิ้นส่วนที่ได้จากลิงทะเลขนเทาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb04":"กระดูกพญาลิงทะเลแขนยาว ชิ้นส่วนที่ได้จากพญาลิงทะเลแขนยาวเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm05":"เขี้ยวหมาป่าคลื่นทะเล ชิ้นส่วนที่ได้จากหมาป่าคลื่นทะเลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb05":"เขี้ยวราชาหมาป่าคลื่นทะเล ชิ้นส่วนที่ได้จากราชาหมาป่าคลื่นทะเลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm06":"อุ้งเท้าหมีหินปะการัง ชิ้นส่วนที่ได้จากหมีหินปะการังเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb06":"อุ้งเท้าหมีเฒ่าปะการังดำ ชิ้นส่วนที่ได้จากหมีเฒ่าปะการังดำเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm07":"ขนปีกนกนางนวลเพลิง ชิ้นส่วนที่ได้จากนกนางนวลเพลิงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb07":"ขนปีกนกนางนวลราชาเพลิงทะเล ชิ้นส่วนที่ได้จากนกนางนวลราชาเพลิงทะเลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm08":"หนังเสือดาวหยกลึก ชิ้นส่วนที่ได้จากเสือดาวหยกลึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb08":"แผงคอราชสีห์หยกลึกพ่นไฟ ชิ้นส่วนที่ได้จากราชสีห์หยกลึกพ่นไฟเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm09":"หางจิ้งจอกเงาจันทร์ ชิ้นส่วนที่ได้จากจิ้งจอกเงาจันทร์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb09":"เขี้ยวหมาจิ้งจอกเก้าเงาจันทร์ ชิ้นส่วนที่ได้จากหมาจิ้งจอกเก้าเงาจันทร์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm10":"หนังเสือดาวอสนีคลื่น ชิ้นส่วนที่ได้จากเสือดาวอสนีคลื่นเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb10":"แผงคอราชสีห์อสนีครึ้มฟ้า ชิ้นส่วนที่ได้จากราชสีห์อสนีครึ้มฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm11":"เกล็ดของงูพิษชายเลนเกล็ดดำ ชิ้นส่วนที่ได้จากงูพิษชายเลนเกล็ดดำเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb11":"เกล็ดพญางูพิษชายเลนสามหัว ชิ้นส่วนที่ได้จากพญางูพิษชายเลนสามหัวเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm12":"เขี้ยวหมาป่าลมหวน ชิ้นส่วนที่ได้จากหมาป่าลมหวนเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb12":"เขี้ยวราชาหมาป่าลมหวนพันปี ชิ้นส่วนที่ได้จากราชาหมาป่าลมหวนพันปีเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm13":"อุ้งเท้าหมีขาวหิมะทะเล ชิ้นส่วนที่ได้จากหมีขาวหิมะทะเลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb13":"อุ้งเท้าหมีน้ำแข็งพันปีเกาะเหนือ ชิ้นส่วนที่ได้จากหมีน้ำแข็งพันปีเกาะเหนือเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm14":"ขนปีกนกเพลิงปากภูเขาไฟ ชิ้นส่วนที่ได้จากนกเพลิงปากภูเขาไฟเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb14":"แผงคอราชสีห์เพลิงปล่องภูเขาไฟ ชิ้นส่วนที่ได้จากราชสีห์เพลิงปล่องภูเขาไฟเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm15":"กระดูกวานรหินดำ ชิ้นส่วนที่ได้จากวานรหินดำเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb15":"กระดูกพญาวานรหินดำร่างยักษ์ ชิ้นส่วนที่ได้จากพญาวานรหินดำร่างยักษ์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm20":"หนังเสือดาวเกล็ดปะการัง ชิ้นส่วนที่ได้จากเสือดาวเกล็ดปะการังเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb20":"แผงคอราชสีห์ปะการังแดงขั้นหก ชิ้นส่วนที่ได้จากราชสีห์ปะการังแดงขั้นหกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm21":"เขี้ยวหมาป่าอสนีทะเลนอก ชิ้นส่วนที่ได้จากหมาป่าอสนีทะเลนอกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb21":"เขี้ยวราชาหมาป่าอสนีทะเลนอก ชิ้นส่วนที่ได้จากราชาหมาป่าอสนีทะเลนอกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm22":"เกล็ดงูเจียวน้ำเค็ม ชิ้นส่วนที่ได้จากงูเจียวน้ำเค็มเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb22":"เกล็ดพญางูเจียวเขาเดียว ชิ้นส่วนที่ได้จากพญางูเจียวเขาเดียวเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm23":"อุ้งเท้าหมีพายุคลั่ง ชิ้นส่วนที่ได้จากหมีพายุคลั่งเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb23":"อุ้งเท้าหมีพายุคลั่งเกราะฟ้า ชิ้นส่วนที่ได้จากหมีพายุคลั่งเกราะฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm24":"กระดูกวานรพิทักษ์ทะเล ชิ้นส่วนที่ได้จากวานรพิทักษ์ทะเลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb24":"กระดูกวานรพิทักษ์ทะเลบรรพกาล ชิ้นส่วนที่ได้จากวานรพิทักษ์ทะเลบรรพกาลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm25":"ขนปีกอินทรีปีกเหล็กทะเลนอก ชิ้นส่วนที่ได้จากอินทรีปีกเหล็กทะเลนอกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb25":"ขนปีกพญาอินทรีปีกเหล็กลาดตระเวน ชิ้นส่วนที่ได้จากพญาอินทรีปีกเหล็กลาดตระเวนเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm26":"แผงคอซวนหนีหนุ่มขนเพลิง ชิ้นส่วนที่ได้จากซวนหนีหนุ่มขนเพลิงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb26":"แผงคอซวนหนีขั้นสิบเจ้าทะเลนอก ชิ้นส่วนที่ได้จากซวนหนีขั้นสิบเจ้าทะเลนอกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm27":"เกล็ดงูมรกตหมอกพิษ ชิ้นส่วนที่ได้จากงูมรกตหมอกพิษเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb27":"เกล็ดพญางูมรกตหมอกพิษพันปี ชิ้นส่วนที่ได้จากพญางูมรกตหมอกพิษพันปีเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm28":"หนังเสือดาวดาวตก ชิ้นส่วนที่ได้จากเสือดาวดาวตกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb28":"แผงคอราชสีห์ดาวตกขั้นเก้า ชิ้นส่วนที่ได้จากราชสีห์ดาวตกขั้นเก้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm29":"เขี้ยวหมาป่าเงาใต้สมุทร ชิ้นส่วนที่ได้จากหมาป่าเงาใต้สมุทรเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb29":"เขี้ยวราชาหมาป่าเงาใต้สมุทร ชิ้นส่วนที่ได้จากราชาหมาป่าเงาใต้สมุทรเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm16":"เขี้ยวหมาป่าสนเขียว ชิ้นส่วนที่ได้จากหมาป่าสนเขียวเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb16":"เขี้ยวราชาหมาป่าสนพันปี ชิ้นส่วนที่ได้จากราชาหมาป่าสนพันปีเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm17":"หนังเสือดาวหุบเหิงเยว่ ชิ้นส่วนที่ได้จากเสือดาวหุบเหิงเยว่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb17":"แผงคอราชสีห์ประตูเหิงเยว่ ชิ้นส่วนที่ได้จากราชสีห์ประตูเหิงเยว่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm18":"งาหมูป่าหญ้าแดง ชิ้นส่วนที่ได้จากหมูป่าหญ้าแดงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb18":"งาพญาหมูป่าทุ่งแดง ชิ้นส่วนที่ได้จากพญาหมูป่าทุ่งแดงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm19":"กระดูกวานรหมอกเขา ชิ้นส่วนที่ได้จากวานรหมอกเขาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb19":"กระดูกพญาวานรหมอกพันปี ชิ้นส่วนที่ได้จากพญาวานรหมอกพันปีเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm30":"หนังเสือดาวป่าดึกดำบรรพ์ ชิ้นส่วนที่ได้จากเสือดาวป่าดึกดำบรรพ์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb30":"แผงคอราชสีห์อสนีป่าโบราณ ชิ้นส่วนที่ได้จากราชสีห์อสนีป่าโบราณเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm31":"เขี้ยวหมาป่ากระบี่เหล็ก ชิ้นส่วนที่ได้จากหมาป่ากระบี่เหล็กเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb31":"เขี้ยวราชาหมาป่ากระบี่เหล็ก ชิ้นส่วนที่ได้จากราชาหมาป่ากระบี่เหล็กเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm32":"เกล็ดงูบึงศพ ชิ้นส่วนที่ได้จากงูบึงศพเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb32":"เกล็ดพญางูบึงศพหัวกะโหลก ชิ้นส่วนที่ได้จากพญางูบึงศพหัวกะโหลกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm33":"ขนปีกนกเมฆฟ้า ชิ้นส่วนที่ได้จากนกเมฆฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb33":"ขนปีกวิหคเมฆฟ้าเจ้าขุนเขา ชิ้นส่วนที่ได้จากวิหคเมฆฟ้าเจ้าขุนเขาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm34":"หนังเสือดาวทรายเพลิง ชิ้นส่วนที่ได้จากเสือดาวทรายเพลิงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb34":"แผงคอราชสีห์ทรายเพลิงอมตะ ชิ้นส่วนที่ได้จากราชสีห์ทรายเพลิงอมตะเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm35":"อุ้งเท้าหมีน้ำแข็งเหนือสุด ชิ้นส่วนที่ได้จากหมีน้ำแข็งเหนือสุดเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb35":"อุ้งเท้าหมีน้ำแข็งราชันเหนือสุด ชิ้นส่วนที่ได้จากหมีน้ำแข็งราชันเหนือสุดเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm36":"หางจิ้งจอกผีป่าไผ่ ชิ้นส่วนที่ได้จากจิ้งจอกผีป่าไผ่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb36":"เขี้ยวจิ้งจอกผีเก้าหางป่าไผ่ ชิ้นส่วนที่ได้จากจิ้งจอกผีเก้าหางป่าไผ่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm37":"เศษวิญญาณของหมาป่าวิญญาณหลอม ชิ้นส่วนที่ได้จากหมาป่าวิญญาณหลอมเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb37":"เศษวิญญาณของราชาหมาป่าวิญญาณพันดวง ชิ้นส่วนที่ได้จากราชาหมาป่าวิญญาณพันดวงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm38":"กระดูกวานรทะลวงฟ้า ชิ้นส่วนที่ได้จากวานรทะลวงฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb38":"กระดูกพญาวานรทะลวงฟ้า ชิ้นส่วนที่ได้จากพญาวานรทะลวงฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm39":"เกล็ดงูยินทะเลมาร ชิ้นส่วนที่ได้จากงูยินทะเลมารเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb39":"เกล็ดพญางูยินเจ็ดหมอก ชิ้นส่วนที่ได้จากพญางูยินเจ็ดหมอกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm40":"เขี้ยวหมาป่าหมอกยินลึก ชิ้นส่วนที่ได้จากหมาป่าหมอกยินลึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb40":"เขี้ยวราชาหมาป่าหมอกยินลึก ชิ้นส่วนที่ได้จากราชาหมาป่าหมอกยินลึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm41":"อุ้งเท้าหมีศิลาซากเมือง ชิ้นส่วนที่ได้จากหมีศิลาซากเมืองเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb41":"อุ้งเท้าหมีศิลาผู้เฝ้าซากเมือง ชิ้นส่วนที่ได้จากหมีศิลาผู้เฝ้าซากเมืองเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm42":"ขนปีกนกอสนีดาวแตก ชิ้นส่วนที่ได้จากนกอสนีดาวแตกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb42":"ขนปีกวิหคอสนีดาวแตกเก้าปีก ชิ้นส่วนที่ได้จากวิหคอสนีดาวแตกเก้าปีกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm43":"แผงคอสิงโตเพลิงเชิงเขา ชิ้นส่วนที่ได้จากสิงโตเพลิงเชิงเขาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb43":"แผงคอราชสีห์เพลิงผู้เฝ้าเขาจูเชว่ ชิ้นส่วนที่ได้จากราชสีห์เพลิงผู้เฝ้าเขาจูเชว่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm44":"ขนปีกวิหคชาดป่าเพลิง ชิ้นส่วนที่ได้จากวิหคชาดป่าเพลิงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb44":"ขนปีกราชสีห์วิหคชาดพันเปลว ชิ้นส่วนที่ได้จากราชสีห์วิหคชาดพันเปลวเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm45":"หนังเสือดาวดาวตกทอง ชิ้นส่วนที่ได้จากเสือดาวดาวตกทองเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm60":"เศษศิลามารใต้ผนึก ชิ้นส่วนที่ได้จากทหารมารศิลาใต้ผนึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb45":"แผงคอราชสีห์ดาวตกเพลิงทอง ชิ้นส่วนที่ได้จากราชสีห์ดาวตกเพลิงทองเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb60":"เขาเทพมารโบราณใต้ผนึก ชิ้นส่วนที่ได้จากเทพมารโบราณใต้ผนึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm46":"กระดูกวานรผาสุสาน ชิ้นส่วนที่ได้จากวานรผาสุสานเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb46":"กระดูกวานรเฝ้าสุสานจูเชว่ ชิ้นส่วนที่ได้จากวานรเฝ้าสุสานจูเชว่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm47":"แผงคอสิงโตลาวาใต้พิภพ ชิ้นส่วนที่ได้จากสิงโตลาวาใต้พิภพเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb47":"แผงคอราชสีห์ลาวาพิภพอมตะ ชิ้นส่วนที่ได้จากราชสีห์ลาวาพิภพอมตะเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm48":"อุ้งเท้าหมีศิลาเทพโบราณ ชิ้นส่วนที่ได้จากหมีศิลาเทพโบราณเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb48":"อุ้งเท้าหมีศิลาเทพผู้หลับใหล ชิ้นส่วนที่ได้จากหมีศิลาเทพผู้หลับใหลเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm49":"ขนปีกวิหคอสนีเหนือเมฆ ชิ้นส่วนที่ได้จากวิหคอสนีเหนือเมฆเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb49":"แผงคอราชสีห์อสนีเหนือเมฆอมตะ ชิ้นส่วนที่ได้จากราชสีห์อสนีเหนือเมฆอมตะเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm50":"เขี้ยวหมาป่ากลืนความว่าง ชิ้นส่วนที่ได้จากหมาป่ากลืนความว่างเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb50":"เขี้ยวราชาหมาป่าเงาความว่าง ชิ้นส่วนที่ได้จากราชาหมาป่าเงาความว่างเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm51":"เกล็ดงูเงามิติสองร่าง ชิ้นส่วนที่ได้จากงูเงามิติสองร่างเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb51":"เกล็ดพญางูมิติสะท้อนคู่ ชิ้นส่วนที่ได้จากพญางูมิติสะท้อนคู่เท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm52":"กระดูกวานรหินลอย ชิ้นส่วนที่ได้จากวานรหินลอยเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb52":"กระดูกพญาวานรแบกเขาลอย ชิ้นส่วนที่ได้จากพญาวานรแบกเขาลอยเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm53":"หนังเสือดาวใบมีดมิติ ชิ้นส่วนที่ได้จากเสือดาวใบมีดมิติเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb53":"แผงคอราชสีห์ใบมีดความว่าง ชิ้นส่วนที่ได้จากราชสีห์ใบมีดความว่างเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm54":"ขนปีกวิหคเพลิงนอกฟ้า ชิ้นส่วนที่ได้จากวิหคเพลิงนอกฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb54":"ขนปีกวิหคเพลิงร่วงจากนภา ชิ้นส่วนที่ได้จากวิหคเพลิงร่วงจากนภาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm55":"อุ้งเท้าหมีน้ำแข็งความว่าง ชิ้นส่วนที่ได้จากหมีน้ำแข็งความว่างเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb55":"อุ้งเท้าหมีเฒ่าผนึกกาลเวลา ชิ้นส่วนที่ได้จากหมีเฒ่าผนึกกาลเวลาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm56":"เขากิเลนอสนีแตกฟ้า ชิ้นส่วนที่ได้จากกิเลนอสนีแตกฟ้าเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb56":"เขากิเลนเฒ่าอสนีพันสาย ชิ้นส่วนที่ได้จากกิเลนเฒ่าอสนีพันสายเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm57":"ต่อมพิษแมงมุมใยดาวกลืนแสง ชิ้นส่วนที่ได้จากแมงมุมใยดาวกลืนแสงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb57":"ต่อมพิษราชินีแมงมุมใยความว่าง ชิ้นส่วนที่ได้จากราชินีแมงมุมใยความว่างเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm58":"เกล็ดของมังกรเกล็ดดาวแตก ชิ้นส่วนที่ได้จากมังกรเกล็ดดาวแตกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb58":"เกล็ดพญามังกรกลืนดาวแตก ชิ้นส่วนที่ได้จากพญามังกรกลืนดาวแตกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlm59":"ขนปีกวิหคอัคนีเฝ้าผนึก ชิ้นส่วนที่ได้จากวิหคอัคนีเฝ้าผนึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_nlb59":"เกล็ดมังกรชาดผู้เฝ้าประตูสุสาน ชิ้นส่วนที่ได้จากมังกรชาดผู้เฝ้าประตูสุสานเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr1am":"เกล็ดงูพิษลายเลือด ชิ้นส่วนที่ได้จากงูพิษลายเลือดเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr1bm":"เขี้ยวหมาป่าโลหิต ชิ้นส่วนที่ได้จากหมาป่าโลหิตเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr1bb":"เหล็กในแมงป่องโลหิตยักษ์ ชิ้นส่วนที่ได้จากแมงป่องโลหิตยักษ์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr1cm":"เขี้ยวราชาหมาป่าโลหิตต้องห้าม ชิ้นส่วนที่ได้จากราชาหมาป่าโลหิตต้องห้ามเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr1cb":"แผงคอราชันอสูรสีเลือด ชิ้นส่วนที่ได้จากราชันอสูรสีเลือดเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr2am":"เศษวิญญาณภูตมารเงา ชิ้นส่วนที่ได้จากภูตมารเงาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr2bm":"เขี้ยวหมาป่ามารตกสวรรค์ ชิ้นส่วนที่ได้จากหมาป่ามารตกสวรรค์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr2bb":"อุ้งเท้าผู้คุมหุบมารร่วง ชิ้นส่วนที่ได้จากผู้คุมหุบมารร่วงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr2cm":"งาอสูรมารเขาเหล็ก ชิ้นส่วนที่ได้จากอสูรมารเขาเหล็กเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr2cb":"เศษร่างมารโบราณที่ร่วงลงมา ชิ้นส่วนที่ได้จากร่างมารโบราณที่ร่วงลงมาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr3am":"เศษวิญญาณน้ำแข็งเหมันต์ ชิ้นส่วนที่ได้จากวิญญาณน้ำแข็งเหมันต์เท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr3bm":"เกล็ดงูน้ำแข็งเพลิงเย็น ชิ้นส่วนที่ได้จากงูน้ำแข็งเพลิงเย็นเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr3bb":"หนังอสูรเฝ้าประตูเพลิงเย็น ชิ้นส่วนที่ได้จากอสูรเฝ้าประตูเพลิงเย็นเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr3cm":"เศษหุ่นศิลาเฝ้าตำหนัก ชิ้นส่วนที่ได้จากหุ่นศิลาเฝ้าตำหนักเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr3cb":"เศษวิญญาณจิตเซียนเฝ้ากระถางซวีเทียน ชิ้นส่วนที่ได้จากจิตเซียนเฝ้ากระถางซวีเทียนเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr4am":"หนังอสูรสายฟ้าผนึก ชิ้นส่วนที่ได้จากอสูรสายฟ้าผนึกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr4bm":"เศษภูตศิลาคุนอู๋ ชิ้นส่วนที่ได้จากภูตศิลาคุนอู๋เท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr4bb":"เศษศิลาผู้พิทักษ์ผนึกคุนอู๋ ชิ้นส่วนที่ได้จากผู้พิทักษ์ผนึกคุนอู๋เท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr4cm":"ขนปีกวิหคอัสนีภูผา ชิ้นส่วนที่ได้จากวิหคอัสนีภูผาเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr4cb":"เศษวิญญาณดวงจิตมารใต้ผนึกคุนอู๋ ชิ้นส่วนที่ได้จากดวงจิตมารใต้ผนึกคุนอู๋เท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr5am":"เศษวิญญาณทหารเทพโบราณ ชิ้นส่วนที่ได้จากทหารวิญญาณเทพโบราณเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr5bm":"งาอสูรเพลิงสมรภูมิ ชิ้นส่วนที่ได้จากอสูรเพลิงสมรภูมิเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr5bb":"เศษวิญญาณแม่ทัพเทพโบราณ ชิ้นส่วนที่ได้จากแม่ทัพวิญญาณเทพโบราณเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr5cm":"ขนปีกวิหคเพลิงซากศพ ชิ้นส่วนที่ได้จากวิหคเพลิงซากศพเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr5cb":"เศษร่างเทพโบราณที่ยังไม่ตาย ชิ้นส่วนที่ได้จากร่างเทพโบราณที่ยังไม่ตายเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr6am":"เศษทหารศิลาเฝ้าสุสาน ชิ้นส่วนที่ได้จากทหารศิลาเฝ้าสุสานเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr6bm":"เศษวิญญาณวิหคชาดเฝ้าโลง ชิ้นส่วนที่ได้จากวิหคชาดวิญญาณเฝ้าโลงเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr6bb":"เศษวิญญาณขุนพลจูเชว่รุ่นแรก ชิ้นส่วนที่ได้จากขุนพลวิญญาณจูเชว่รุ่นแรกเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr6cm":"เกล็ดมังกรศิลาชาดเฝ้าแท่น ชิ้นส่วนที่ได้จากมังกรศิลาชาดเฝ้าแท่นเท่านั้น อสูรชนิดอื่นไม่มี","nlp_sr6cb":"เศษร่างวิญญาณจูเชว่รุ่นแรก ชิ้นส่วนที่ได้จากร่างวิญญาณจูเชว่รุ่นแรกเท่านั้น อสูรชนิดอื่นไม่มี"},"muse":{"nlh00":"ใช้ปรุงโอสถสาหร่ายเงินหาดทราย ที่หอโอสถเมืองดาวสวรรค์","nlt00":"ใช้ตีกระบี่หอยมุกทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh01":"ใช้ปรุงโอสถน้ำมะพร้าววิญญาณ ที่หอโอสถเมืองดาวสวรรค์","nlt01":"ใช้ตีชุดเกล็ดเงินทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh02":"ใช้ปรุงโอสถหญ้าเปลือกหอยมุก ที่หอโอสถเมืองดาวสวรรค์","nlt02":"ใช้ตีกระบี่หอยมุกทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh03":"ใช้ปรุงโอสถรากโกงกางหางเหลือง ที่หอโอสถเมืองดาวสวรรค์","nlt03":"ใช้ตีชุดเกล็ดเงินทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh04":"ใช้ปรุงโอสถผลไม้แดงลิงทะเล ที่หอโอสถเมืองดาวสวรรค์","nlt04":"ใช้ตีกระบี่หอยมุกทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh05":"ใช้ปรุงโอสถตะไคร่คลื่นคราม ที่หอโอสถเมืองดาวสวรรค์","nlt05":"ใช้ตีชุดเกล็ดเงินทะเลใน ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh06":"ใช้ปรุงโอสถปะการังโอสถขาว ที่หอโอสถเมืองดาวสวรรค์","nlt06":"ใช้ตีกระบี่คลื่นครามทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh07":"ใช้ปรุงโอสถดอกเพลิงทะเลทราย ที่หอโอสถเมืองดาวสวรรค์","nlt07":"ใช้ตีชุดปะการังดำทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh08":"ใช้ปรุงโอสถหญ้าหยกลึก ที่หอโอสถเมืองดาวสวรรค์","nlt08":"ใช้ตีกระบี่คลื่นครามทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh09":"ใช้ปรุงโอสถดอกจันทร์เงิน ที่หอโอสถเมืองดาวสวรรค์","nlt09":"ใช้ตีชุดปะการังดำทะเลดาว ที่ช่างศาสตราตลาดเรือนแพพันลำ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh10":"ใช้ปรุงโอสถเห็ดอสนีม่วง ที่หอโอสถเมืองดาวสวรรค์","nlt10":"ใช้ตีกระบี่หยกลึกดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh11":"ใช้ปรุงโอสถดอกพิษชายเลนเรืองแสง ที่หอโอสถเมืองดาวสวรรค์","nlt11":"ใช้ตีชุดเกราะลมหวนดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh12":"ใช้ปรุงโอสถหญ้าลมหวนพันปี ที่หอโอสถเมืองดาวสวรรค์","nlt12":"ใช้ตีกระบี่หยกลึกดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh13":"ใช้ปรุงโอสถบัวหิมะทะเลเหนือ ที่หอโอสถเมืองดาวสวรรค์","nlt13":"ใช้ตีชุดเกราะลมหวนดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh14":"ใช้ปรุงโอสถกำมะถันวิญญาณ ที่หอโอสถเมืองดาวสวรรค์","nlt14":"ใช้ตีกระบี่หยกลึกดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh15":"ใช้ปรุงโอสถตะไคร่หินดำ ที่หอโอสถเมืองดาวสวรรค์","nlt15":"ใช้ตีชุดเกราะลมหวนดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh16":"ใช้ปรุงโอสถยางสนเขียวแคว้นจ้าว ที่หอโอสถท่าเรือแคว้นจ้าว","nlt16":"ใช้ตีกระบี่อสนีครึ้มฟ้าดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh17":"ใช้ปรุงโอสถโสมหุบเหิงเยว่ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt17":"ใช้ตีชุดเกราะหินดำดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh18":"ใช้ปรุงโอสถหญ้าแดงอมทอง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt18":"ใช้ตีกระบี่อสนีครึ้มฟ้าดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh19":"ใช้ปรุงโอสถเห็ดหมอกเขา ที่หอโอสถท่าเรือแคว้นจ้าว","nlt19":"ใช้ตีชุดเกราะหินดำดาวแกร่ง ที่ช่างศาสตราเกาะดาวแกร่ง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh20":"ใช้ปรุงโอสถสาหร่ายปะการังแดงเพลิง ที่หอโอสถเมืองดาวสวรรค์","nlt20":"ใช้ตีกระบี่ปะการังแดงเพลิง ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh21":"ใช้ปรุงโอสถดอกอสนีทะเลนอก ที่หอโอสถเมืองดาวสวรรค์","nlt21":"ใช้ตีชุดเกราะพายุคลั่งทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh22":"ใช้ปรุงโอสถสาหร่ายลากูนงูเจียว ที่หอโอสถเมืองดาวสวรรค์","nlt22":"ใช้ตีกระบี่ปะการังแดงเพลิง ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh23":"ใช้ปรุงโอสถหญ้าพายุคลั่ง ที่หอโอสถเมืองดาวสวรรค์","nlt23":"ใช้ตีชุดเกราะพายุคลั่งทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh24":"ใช้ปรุงโอสถผลไม้บรรพกาลวานรพิทักษ์ ที่หอโอสถเมืองดาวสวรรค์","nlt24":"ใช้ตีกระบี่ปะการังแดงเพลิง ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh25":"ใช้ปรุงโอสถขนนกเหล็กร่วงทอง ที่หอโอสถเมืองดาวสวรรค์","nlt25":"ใช้ตีชุดเกราะพายุคลั่งทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh26":"ใช้ปรุงโอสถเถ้าควันซวนหนี ที่หอโอสถเมืองดาวสวรรค์","nlt26":"ใช้ตีกระบี่ควันซวนหนีทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh27":"ใช้ปรุงโอสถยางไม้ร้องไห้มรกต ที่หอโอสถเมืองดาวสวรรค์","nlt27":"ใช้ตีชุดเกราะเงาสมุทรทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh28":"ใช้ปรุงโอสถตะไคร่เหล็กดาวตก ที่หอโอสถเมืองดาวสวรรค์","nlt28":"ใช้ตีกระบี่ควันซวนหนีทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh29":"ใช้ปรุงโอสถสาหร่ายทะเลดำสนิท ที่หอโอสถเมืองดาวสวรรค์","nlt29":"ใช้ตีชุดเกราะเงาสมุทรทะเลนอก ที่ช่างศาสตราด่านเกาะปะการังแดง หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh30":"ใช้ปรุงโอสถกล้วยไม้ป่าดึกดำบรรพ์ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt30":"ใช้ตีกระบี่อสนีป่าโบราณแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh31":"ใช้ปรุงโอสถสนิมปราณกระบี่โบราณ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt31":"ใช้ตีชุดเกราะกระบี่เหล็กแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh32":"ใช้ปรุงโอสถดอกบัวบึงศพ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt32":"ใช้ตีกระบี่อสนีป่าโบราณแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh33":"ใช้ปรุงโอสถหญ้าทะเลเมฆ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt33":"ใช้ตีชุดเกราะกระบี่เหล็กแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh34":"ใช้ปรุงโอสถผลอินทผลัมทรายเพลิง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt34":"ใช้ตีกระบี่อสนีป่าโบราณแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh35":"ใช้ปรุงโอสถบัวน้ำแข็งเหนือสุด ที่หอโอสถท่าเรือแคว้นจ้าว","nlt35":"ใช้ตีชุดเกราะกระบี่เหล็กแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh36":"ใช้ปรุงโอสถหน่อไผ่ผีร้อง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt36":"ใช้ตีกระบี่เมฆฟ้าแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh37":"ใช้ปรุงโอสถดอกไม้วิญญาณสงบ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt37":"ใช้ตีชุดเกราะวิญญาณพันดวงแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh38":"ใช้ปรุงโอสถมอสยอดทะลวงฟ้า ที่หอโอสถท่าเรือแคว้นจ้าว","nlt38":"ใช้ตีกระบี่เมฆฟ้าแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh39":"ใช้ปรุงโอสถหญ้ายินทะเลมาร ที่หอโอสถท่าเรือแคว้นจ้าว","nlt39":"ใช้ตีชุดเกราะวิญญาณพันดวงแคว้นฉู่ ที่ช่างศาสตรานครแคว้นฉู่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh40":"ใช้ปรุงโอสถเห็ดหมอกยินลึก ที่หอโอสถท่าเรือแคว้นจ้าว","nlt40":"ใช้ตีกระบี่เพลิงจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh41":"ใช้ปรุงโอสถรากไม้ซากนครโบราณ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt41":"ใช้ตีชุดเกราะศิลาซากนคร ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh42":"ใช้ปรุงโอสถผลึกดาวแตกอ่อน ที่หอโอสถท่าเรือแคว้นจ้าว","nlt42":"ใช้ตีกระบี่เพลิงจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh43":"ใช้ปรุงโอสถดอกเพลิงเขาจูเชว่ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt43":"ใช้ตีชุดเกราะศิลาซากนคร ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh44":"ใช้ปรุงโอสถใบไม้เพลิงวิหคชาด ที่หอโอสถท่าเรือแคว้นจ้าว","nlt44":"ใช้ตีกระบี่เพลิงจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh45":"ใช้ปรุงโอสถหญ้าทองเศษดาว ที่หอโอสถท่าเรือแคว้นจ้าว","nlt45":"ใช้ตีชุดเกราะศิลาซากนคร ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh46":"ใช้ปรุงโอสถมอสปราณผลึกดาว ที่หอโอสถท่าเรือแคว้นจ้าว","nlt46":"ใช้ตีกระบี่อสนีเหนือเมฆจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh47":"ใช้ปรุงโอสถดอกไม้ลาวาพิภพ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt47":"ใช้ตีชุดเกราะผนึกสุสานจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh48":"ใช้ปรุงโอสถตะไคร่ศิลาเทพ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt48":"ใช้ตีกระบี่อสนีเหนือเมฆจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh49":"ใช้ปรุงโอสถดอกอสนีเหนือเมฆ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt49":"ใช้ตีชุดเกราะผนึกสุสานจูเชว่ ที่ช่างศาสตรานครหลวงจูเชว่ หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh50":"ใช้ปรุงโอสถหญ้ารอยร้าวนภา ที่หอโอสถท่าเรือแคว้นจ้าว","nlt50":"ใช้ตีกระบี่รอยร้าวนภา ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh51":"ใช้ปรุงโอสถบัวเงามิติ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt51":"ใช้ตีชุดเกราะเงามิติ ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh52":"ใช้ปรุงโอสถมอสหินลอยฟ้า ที่หอโอสถท่าเรือแคว้นจ้าว","nlt52":"ใช้ตีกระบี่รอยร้าวนภา ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh53":"ใช้ปรุงโอสถดอกเหล็กใบมีดมิติ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt53":"ใช้ตีชุดเกราะเงามิติ ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh54":"ใช้ปรุงโอสถเถ้าเพลิงนอกฟ้า ที่หอโอสถท่าเรือแคว้นจ้าว","nlt54":"ใช้ตีกระบี่รอยร้าวนภา ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh55":"ใช้ปรุงโอสถดอกน้ำแข็งกาลหยุด ที่หอโอสถท่าเรือแคว้นจ้าว","nlt55":"ใช้ตีชุดเกราะเงามิติ ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh56":"ใช้ปรุงโอสถหญ้าเศษอสนีทัณฑ์ ที่หอโอสถท่าเรือแคว้นจ้าว","nlt56":"ใช้ตีกระบี่ใบมีดความว่าง ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh57":"ใช้ปรุงโอสถไหมใยดาวกลืนแสง ที่หอโอสถท่าเรือแคว้นจ้าว","nlt57":"ใช้ตีชุดเกราะผิวดาวแตก ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh58":"ใช้ปรุงโอสถตะไคร่ผิวดาวแตก ที่หอโอสถท่าเรือแคว้นจ้าว","nlt58":"ใช้ตีกระบี่ใบมีดความว่าง ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nlh59":"ใช้ปรุงโอสถดอกชาดหน้าประตูผนึก ที่หอโอสถท่าเรือแคว้นจ้าว","nlt59":"ใช้ตีชุดเกราะผิวดาวแตก ที่ช่างศาสตราเมืองกบฏมาร หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร","nltal1":"ใช้ระหว่างเรือเดินทางไกล กด Shift V","nltal2":"ใช้ระหว่างเรือเดินทางไกล กด Shift V","sr1a":"กินเพิ่มแต้มฝึกฝน","sr1b":"กินเพิ่มแต้มฝึกฝน","sr1c":"กินเพิ่มแต้มฝึกฝน","sr1x":"กินเพิ่มแต้มฝึกฝน","sr2a":"กินเพิ่มแต้มฝึกฝน","sr2b":"กินเพิ่มแต้มฝึกฝน","sr2c":"กินเพิ่มแต้มฝึกฝน","sr2x":"กินเพิ่มแต้มฝึกฝน","sr3a":"กินเพิ่มแต้มฝึกฝน","sr3b":"กินเพิ่มแต้มฝึกฝน","sr3c":"กินเพิ่มแต้มฝึกฝน","sr3x":"กินเพิ่มแต้มฝึกฝน","sr4a":"กินเพิ่มแต้มฝึกฝน","sr4b":"กินเพิ่มแต้มฝึกฝน","sr4c":"กินเพิ่มแต้มฝึกฝน","sr4x":"กินเพิ่มแต้มฝึกฝน","sr5a":"กินเพิ่มแต้มฝึกฝน","sr5b":"กินเพิ่มแต้มฝึกฝน","sr5c":"กินเพิ่มแต้มฝึกฝน","sr5x":"กินเพิ่มแต้มฝึกฝน","sr6a":"กินเพิ่มแต้มฝึกฝน","sr6b":"กินเพิ่มแต้มฝึกฝน","sr6c":"กินเพิ่มแต้มฝึกฝน","sr6x":"กินเพิ่มแต้มฝึกฝน","nlp_nlm00":"ขายให้ร้านรับซื้อของได้","nlp_nlb00":"ขายให้ร้านรับซื้อของได้","nlp_nlm01":"ขายให้ร้านรับซื้อของได้","nlp_nlb01":"ขายให้ร้านรับซื้อของได้","nlp_nlm02":"ขายให้ร้านรับซื้อของได้","nlp_nlb02":"ขายให้ร้านรับซื้อของได้","nlp_nlm03":"ขายให้ร้านรับซื้อของได้","nlp_nlb03":"ขายให้ร้านรับซื้อของได้","nlp_nlm04":"ขายให้ร้านรับซื้อของได้","nlp_nlb04":"ขายให้ร้านรับซื้อของได้","nlp_nlm05":"ขายให้ร้านรับซื้อของได้","nlp_nlb05":"ขายให้ร้านรับซื้อของได้","nlp_nlm06":"ขายให้ร้านรับซื้อของได้","nlp_nlb06":"ขายให้ร้านรับซื้อของได้","nlp_nlm07":"ขายให้ร้านรับซื้อของได้","nlp_nlb07":"ขายให้ร้านรับซื้อของได้","nlp_nlm08":"ขายให้ร้านรับซื้อของได้","nlp_nlb08":"ขายให้ร้านรับซื้อของได้","nlp_nlm09":"ขายให้ร้านรับซื้อของได้","nlp_nlb09":"ขายให้ร้านรับซื้อของได้","nlp_nlm10":"ขายให้ร้านรับซื้อของได้","nlp_nlb10":"ขายให้ร้านรับซื้อของได้","nlp_nlm11":"ขายให้ร้านรับซื้อของได้","nlp_nlb11":"ขายให้ร้านรับซื้อของได้","nlp_nlm12":"ขายให้ร้านรับซื้อของได้","nlp_nlb12":"ขายให้ร้านรับซื้อของได้","nlp_nlm13":"ขายให้ร้านรับซื้อของได้","nlp_nlb13":"ขายให้ร้านรับซื้อของได้","nlp_nlm14":"ขายให้ร้านรับซื้อของได้","nlp_nlb14":"ขายให้ร้านรับซื้อของได้","nlp_nlm15":"ขายให้ร้านรับซื้อของได้","nlp_nlb15":"ขายให้ร้านรับซื้อของได้","nlp_nlm20":"ขายให้ร้านรับซื้อของได้","nlp_nlb20":"ขายให้ร้านรับซื้อของได้","nlp_nlm21":"ขายให้ร้านรับซื้อของได้","nlp_nlb21":"ขายให้ร้านรับซื้อของได้","nlp_nlm22":"ขายให้ร้านรับซื้อของได้","nlp_nlb22":"ขายให้ร้านรับซื้อของได้","nlp_nlm23":"ขายให้ร้านรับซื้อของได้","nlp_nlb23":"ขายให้ร้านรับซื้อของได้","nlp_nlm24":"ขายให้ร้านรับซื้อของได้","nlp_nlb24":"ขายให้ร้านรับซื้อของได้","nlp_nlm25":"ขายให้ร้านรับซื้อของได้","nlp_nlb25":"ขายให้ร้านรับซื้อของได้","nlp_nlm26":"ขายให้ร้านรับซื้อของได้","nlp_nlb26":"ขายให้ร้านรับซื้อของได้","nlp_nlm27":"ขายให้ร้านรับซื้อของได้","nlp_nlb27":"ขายให้ร้านรับซื้อของได้","nlp_nlm28":"ขายให้ร้านรับซื้อของได้","nlp_nlb28":"ขายให้ร้านรับซื้อของได้","nlp_nlm29":"ขายให้ร้านรับซื้อของได้","nlp_nlb29":"ขายให้ร้านรับซื้อของได้","nlp_nlm16":"ขายให้ร้านรับซื้อของได้","nlp_nlb16":"ขายให้ร้านรับซื้อของได้","nlp_nlm17":"ขายให้ร้านรับซื้อของได้","nlp_nlb17":"ขายให้ร้านรับซื้อของได้","nlp_nlm18":"ขายให้ร้านรับซื้อของได้","nlp_nlb18":"ขายให้ร้านรับซื้อของได้","nlp_nlm19":"ขายให้ร้านรับซื้อของได้","nlp_nlb19":"ขายให้ร้านรับซื้อของได้","nlp_nlm30":"ขายให้ร้านรับซื้อของได้","nlp_nlb30":"ขายให้ร้านรับซื้อของได้","nlp_nlm31":"ขายให้ร้านรับซื้อของได้","nlp_nlb31":"ขายให้ร้านรับซื้อของได้","nlp_nlm32":"ขายให้ร้านรับซื้อของได้","nlp_nlb32":"ขายให้ร้านรับซื้อของได้","nlp_nlm33":"ขายให้ร้านรับซื้อของได้","nlp_nlb33":"ขายให้ร้านรับซื้อของได้","nlp_nlm34":"ขายให้ร้านรับซื้อของได้","nlp_nlb34":"ขายให้ร้านรับซื้อของได้","nlp_nlm35":"ขายให้ร้านรับซื้อของได้","nlp_nlb35":"ขายให้ร้านรับซื้อของได้","nlp_nlm36":"ขายให้ร้านรับซื้อของได้","nlp_nlb36":"ขายให้ร้านรับซื้อของได้","nlp_nlm37":"ขายให้ร้านรับซื้อของได้","nlp_nlb37":"ขายให้ร้านรับซื้อของได้","nlp_nlm38":"ขายให้ร้านรับซื้อของได้","nlp_nlb38":"ขายให้ร้านรับซื้อของได้","nlp_nlm39":"ขายให้ร้านรับซื้อของได้","nlp_nlb39":"ขายให้ร้านรับซื้อของได้","nlp_nlm40":"ขายให้ร้านรับซื้อของได้","nlp_nlb40":"ขายให้ร้านรับซื้อของได้","nlp_nlm41":"ขายให้ร้านรับซื้อของได้","nlp_nlb41":"ขายให้ร้านรับซื้อของได้","nlp_nlm42":"ขายให้ร้านรับซื้อของได้","nlp_nlb42":"ขายให้ร้านรับซื้อของได้","nlp_nlm43":"ขายให้ร้านรับซื้อของได้","nlp_nlb43":"ขายให้ร้านรับซื้อของได้","nlp_nlm44":"ขายให้ร้านรับซื้อของได้","nlp_nlb44":"ขายให้ร้านรับซื้อของได้","nlp_nlm45":"ขายให้ร้านรับซื้อของได้","nlp_nlm60":"ขายให้ร้านรับซื้อของได้","nlp_nlb45":"ขายให้ร้านรับซื้อของได้","nlp_nlb60":"ขายให้ร้านรับซื้อของได้","nlp_nlm46":"ขายให้ร้านรับซื้อของได้","nlp_nlb46":"ขายให้ร้านรับซื้อของได้","nlp_nlm47":"ขายให้ร้านรับซื้อของได้","nlp_nlb47":"ขายให้ร้านรับซื้อของได้","nlp_nlm48":"ขายให้ร้านรับซื้อของได้","nlp_nlb48":"ขายให้ร้านรับซื้อของได้","nlp_nlm49":"ขายให้ร้านรับซื้อของได้","nlp_nlb49":"ขายให้ร้านรับซื้อของได้","nlp_nlm50":"ขายให้ร้านรับซื้อของได้","nlp_nlb50":"ขายให้ร้านรับซื้อของได้","nlp_nlm51":"ขายให้ร้านรับซื้อของได้","nlp_nlb51":"ขายให้ร้านรับซื้อของได้","nlp_nlm52":"ขายให้ร้านรับซื้อของได้","nlp_nlb52":"ขายให้ร้านรับซื้อของได้","nlp_nlm53":"ขายให้ร้านรับซื้อของได้","nlp_nlb53":"ขายให้ร้านรับซื้อของได้","nlp_nlm54":"ขายให้ร้านรับซื้อของได้","nlp_nlb54":"ขายให้ร้านรับซื้อของได้","nlp_nlm55":"ขายให้ร้านรับซื้อของได้","nlp_nlb55":"ขายให้ร้านรับซื้อของได้","nlp_nlm56":"ขายให้ร้านรับซื้อของได้","nlp_nlb56":"ขายให้ร้านรับซื้อของได้","nlp_nlm57":"ขายให้ร้านรับซื้อของได้","nlp_nlb57":"ขายให้ร้านรับซื้อของได้","nlp_nlm58":"ขายให้ร้านรับซื้อของได้","nlp_nlb58":"ขายให้ร้านรับซื้อของได้","nlp_nlm59":"ขายให้ร้านรับซื้อของได้","nlp_nlb59":"ขายให้ร้านรับซื้อของได้","nlp_sr1am":"ขายให้ร้านรับซื้อของได้","nlp_sr1bm":"ขายให้ร้านรับซื้อของได้","nlp_sr1bb":"ขายให้ร้านรับซื้อของได้","nlp_sr1cm":"ขายให้ร้านรับซื้อของได้","nlp_sr1cb":"ขายให้ร้านรับซื้อของได้","nlp_sr2am":"ขายให้ร้านรับซื้อของได้","nlp_sr2bm":"ขายให้ร้านรับซื้อของได้","nlp_sr2bb":"ขายให้ร้านรับซื้อของได้","nlp_sr2cm":"ขายให้ร้านรับซื้อของได้","nlp_sr2cb":"ขายให้ร้านรับซื้อของได้","nlp_sr3am":"ขายให้ร้านรับซื้อของได้","nlp_sr3bm":"ขายให้ร้านรับซื้อของได้","nlp_sr3bb":"ขายให้ร้านรับซื้อของได้","nlp_sr3cm":"ขายให้ร้านรับซื้อของได้","nlp_sr3cb":"ขายให้ร้านรับซื้อของได้","nlp_sr4am":"ขายให้ร้านรับซื้อของได้","nlp_sr4bm":"ขายให้ร้านรับซื้อของได้","nlp_sr4bb":"ขายให้ร้านรับซื้อของได้","nlp_sr4cm":"ขายให้ร้านรับซื้อของได้","nlp_sr4cb":"ขายให้ร้านรับซื้อของได้","nlp_sr5am":"ขายให้ร้านรับซื้อของได้","nlp_sr5bm":"ขายให้ร้านรับซื้อของได้","nlp_sr5bb":"ขายให้ร้านรับซื้อของได้","nlp_sr5cm":"ขายให้ร้านรับซื้อของได้","nlp_sr5cb":"ขายให้ร้านรับซื้อของได้","nlp_sr6am":"ขายให้ร้านรับซื้อของได้","nlp_sr6bm":"ขายให้ร้านรับซื้อของได้","nlp_sr6bb":"ขายให้ร้านรับซื้อของได้","nlp_sr6cm":"ขายให้ร้านรับซื้อของได้","nlp_sr6cb":"ขายให้ร้านรับซื้อของได้"},"sellp":{"nlh00":5,"nlt00":50,"nlh01":5,"nlt01":60,"nlh02":5,"nlt02":90,"nlh03":5,"nlt03":120,"nlh04":10,"nlt04":164,"nlh05":14,"nlt05":225,"nlh06":20,"nlt06":256,"nlh07":35,"nlt07":290,"nlh08":59,"nlt08":330,"nlh09":101,"nlt09":450,"nlh10":172,"nlt10":614,"nlh11":230,"nlt11":838,"nlh12":308,"nlt12":1143,"nlh13":366,"nlt13":1559,"nlh14":435,"nlt14":2127,"nlh15":554,"nlt15":2901,"nlh16":706,"nlt16":3958,"nlh17":900,"nlt17":5400,"nlh18":1039,"nlt18":3000,"nlh19":1200,"nlt19":7500,"nlh20":1875,"nlt20":10177,"nlh21":2312,"nlt21":13809,"nlh22":2850,"nlt22":18737,"nlh23":2695,"nlt23":25425,"nlh24":2550,"nlt24":34500,"nlh25":4350,"nlt25":37694,"nlh26":4778,"nlt26":41184,"nlh27":5250,"nlt27":45000,"nlh28":6450,"nlt28":60000,"nlh29":19224,"nlt29":101749,"nlh30":57300,"nlt30":172549,"nlh31":65858,"nlt31":292612,"nlh32":75694,"nlt32":496219,"nlh33":87000,"nlt33":841500,"nlh34":100008,"nlt34":966509,"nlh35":114961,"nlt35":1110090,"nlh36":132150,"nlt36":1275000,"nlh37":246700,"nlt37":1934085,"nlh38":460544,"nlt38":2933870,"nlh39":859752,"nlt39":4450473,"nlh40":1605000,"nlt40":6751052,"nlh41":1844866,"nlt41":10240869,"nlh42":2120580,"nlt42":15534673,"nlh43":2437500,"nlt43":23565000,"nlh44":2800695,"nlt44":27079715,"nlh45":3218007,"nlt45":31118653,"nlh46":3697500,"nlt46":35760000,"nlh47":4289100,"nlt47":41481600,"nlh48":4975356,"nlt48":48118656,"nlh49":5771413,"nlt49":55817641,"nlh50":6694839,"nlt50":64748463,"nlh51":7766013,"nlt51":75108218,"nlh52":9008575,"nlt52":87125532,"nlh53":10449947,"nlt53":101065618,"nlh54":12121939,"nlt54":117236117,"nlh55":14061449,"nlt55":135993895,"nlh56":16311281,"nlt56":157752918,"nlh57":18921086,"nlt57":182993385,"nlh58":21948460,"nlt58":212272327,"nlh59":25460214,"nlt59":246235899,"sr1a":300,"sr1b":900,"sr1c":2250,"sr1x":4500,"sr2a":3868,"sr2b":11605,"sr2c":29012,"sr2x":58023,"sr3a":50258,"sr3b":150775,"sr3c":376936,"sr3x":753873,"sr4a":1480120,"sr4b":4440359,"sr4c":11100897,"sr4x":22201794,"sr5a":41491537,"sr5b":124474611,"sr5c":311186528,"sr5x":622373055,"sr6a":243991181,"sr6b":731973542,"sr6c":1829933854,"sr6x":3659867709,"nlp_nlm00":1500,"nlp_nlb00":440,"nlp_nlm01":1500,"nlp_nlb01":440,"nlp_nlm02":1500,"nlp_nlb02":440,"nlp_nlm03":1500,"nlp_nlb03":440,"nlp_nlm04":1500,"nlp_nlb04":440,"nlp_nlm05":1500,"nlp_nlb05":648,"nlp_nlm06":1500,"nlp_nlb06":648,"nlp_nlm07":1500,"nlp_nlb07":648,"nlp_nlm08":1500,"nlp_nlb08":2730,"nlp_nlm09":1500,"nlp_nlb09":2730,"nlp_nlm10":1500,"nlp_nlb10":2730,"nlp_nlm11":1500,"nlp_nlb11":2730,"nlp_nlm12":3500,"nlp_nlb12":2730,"nlp_nlm13":3500,"nlp_nlb13":2730,"nlp_nlm14":5000,"nlp_nlb14":2730,"nlp_nlm15":5000,"nlp_nlb15":2730,"nlp_nlm20":21500,"nlp_nlb20":10,"nlp_nlm21":21500,"nlp_nlb21":10,"nlp_nlm22":24000,"nlp_nlb22":10,"nlp_nlm23":24000,"nlp_nlb23":10,"nlp_nlm24":22030,"nlp_nlb24":162700,"nlp_nlm25":39500,"nlp_nlb25":162700,"nlp_nlm26":39500,"nlp_nlb26":162700,"nlp_nlm27":42048,"nlp_nlb27":200630,"nlp_nlm28":57000,"nlp_nlb28":339000,"nlp_nlm29":57000,"nlp_nlb29":339000,"nlp_nlm16":5000,"nlp_nlb16":2730,"nlp_nlm17":30,"nlp_nlb17":10,"nlp_nlm18":30,"nlp_nlb18":39000,"nlp_nlm19":10,"nlp_nlb19":10,"nlp_nlm30":20000,"nlp_nlb30":339000,"nlp_nlm31":20000,"nlp_nlb31":339000,"nlp_nlm32":20000,"nlp_nlb32":339000,"nlp_nlm33":22000,"nlp_nlb33":162700,"nlp_nlm34":22000,"nlp_nlb34":162700,"nlp_nlm35":22000,"nlp_nlb35":162700,"nlp_nlm36":57000,"nlp_nlb36":330000,"nlp_nlm37":57000,"nlp_nlb37":330000,"nlp_nlm38":57000,"nlp_nlb38":330000,"nlp_nlm39":57000,"nlp_nlb39":330000,"nlp_nlm40":24000,"nlp_nlb40":330000,"nlp_nlm41":24000,"nlp_nlb41":330000,"nlp_nlm42":24000,"nlp_nlb42":330000,"nlp_nlm43":42018,"nlp_nlb43":200600,"nlp_nlm44":42018,"nlp_nlb44":200600,"nlp_nlm45":42018,"nlp_nlm60":42018,"nlp_nlb45":200600,"nlp_nlb60":200600,"nlp_nlm46":72000,"nlp_nlb46":31800,"nlp_nlm47":72000,"nlp_nlb47":31800,"nlp_nlm48":72000,"nlp_nlb48":31800,"nlp_nlm49":72000,"nlp_nlb49":31800,"nlp_nlm50":72000,"nlp_nlb50":31800,"nlp_nlm51":72000,"nlp_nlb51":31800,"nlp_nlm52":72000,"nlp_nlb52":31800,"nlp_nlm53":72000,"nlp_nlb53":31800,"nlp_nlm54":72000,"nlp_nlb54":31800,"nlp_nlm55":72000,"nlp_nlb55":31800,"nlp_nlm56":72000,"nlp_nlb56":31800,"nlp_nlm57":72000,"nlp_nlb57":31800,"nlp_nlm58":72000,"nlp_nlb58":31800,"nlp_nlm59":72000,"nlp_nlb59":31800,"nlp_sr1am":1500,"nlp_sr1bm":1500,"nlp_sr1bb":648,"nlp_sr1cm":1500,"nlp_sr1cb":648,"nlp_sr2am":5000,"nlp_sr2bm":5000,"nlp_sr2bb":2730,"nlp_sr2cm":5000,"nlp_sr2cb":2730,"nlp_sr3am":39500,"nlp_sr3bm":39500,"nlp_sr3bb":162700,"nlp_sr3cm":39500,"nlp_sr3cb":162700,"nlp_sr4am":22000,"nlp_sr4bm":22000,"nlp_sr4bb":162700,"nlp_sr4cm":22000,"nlp_sr4cb":162700,"nlp_sr5am":42018,"nlp_sr5bm":42018,"nlp_sr5bb":200600,"nlp_sr5cm":42018,"nlp_sr5cb":200600,"nlp_sr6am":72000,"nlp_sr6bm":72000,"nlp_sr6bb":31800,"nlp_sr6cm":72000,"nlp_sr6cb":31800},"recipes":{"nlalch_sea":[{"o":"nlpx00","m":{"nlh00":6,"nlcore1":2}},{"o":"nlpx01","m":{"nlh01":6,"nlcore1":2}},{"o":"nlpx02","m":{"nlh02":6,"nlcore1":2}},{"o":"nlpx03","m":{"nlh03":6,"nlcore1":2}},{"o":"nlpx04","m":{"nlh04":6,"nlcore1":2}},{"o":"nlpx05","m":{"nlh05":6,"nlcore2":2}},{"o":"nlpx06","m":{"nlh06":6,"nlcore2":2}},{"o":"nlpx07","m":{"nlh07":6,"nlcore2":2}},{"o":"nlpx08","m":{"nlh08":6,"nlcore2":2}},{"o":"nlpx09","m":{"nlh09":6,"nlcore2":2}},{"o":"nlpx10","m":{"nlh10":6,"nlcore3":2}},{"o":"nlpx11","m":{"nlh11":6,"nlcore3":2}},{"o":"nlpx12","m":{"nlh12":6,"nlcore3":2}},{"o":"nlpx13","m":{"nlh13":6,"nlcore3":2}},{"o":"nlpx14","m":{"nlh14":6,"nlcore3":2}},{"o":"nlpx15","m":{"nlh15":6,"nlcore4":2}},{"o":"nlpx20","m":{"nlh20":6,"nlcore5":2}},{"o":"nlpx21","m":{"nlh21":6,"nlcore5":2}},{"o":"nlpx22","m":{"nlh22":6,"nlcore5":2}},{"o":"nlpx23","m":{"nlh23":6,"nlcore5":2}},{"o":"nlpx24","m":{"nlh24":6,"nlcore5":2}},{"o":"nlpx25","m":{"nlh25":6,"nlcore6":2}},{"o":"nlpx26","m":{"nlh26":6,"nlcore6":2}},{"o":"nlpx27","m":{"nlh27":6,"nlcore6":2}},{"o":"nlpx28","m":{"nlh28":6,"nlcore6":2}},{"o":"nlpx29","m":{"nlh29":6,"nlcore6":2}}],"nlalch_land":[{"o":"nlpx16","m":{"nlh16":6,"nlcore4":2}},{"o":"nlpx17","m":{"nlh17":6,"nlcore4":2}},{"o":"nlpx18","m":{"nlh18":6,"nlcore4":2}},{"o":"nlpx19","m":{"nlh19":6,"nlcore4":2}},{"o":"nlpx30","m":{"nlh30":6,"nlcore7":2}},{"o":"nlpx31","m":{"nlh31":6,"nlcore7":2}},{"o":"nlpx32","m":{"nlh32":6,"nlcore7":2}},{"o":"nlpx33","m":{"nlh33":6,"nlcore7":2}},{"o":"nlpx34","m":{"nlh34":6,"nlcore7":2}},{"o":"nlpx35","m":{"nlh35":6,"nlcore8":2}},{"o":"nlpx36","m":{"nlh36":6,"nlcore8":2}},{"o":"nlpx37","m":{"nlh37":6,"nlcore8":2}},{"o":"nlpx38","m":{"nlh38":6,"nlcore8":2}},{"o":"nlpx39","m":{"nlh39":6,"nlcore8":2}},{"o":"nlpx40","m":{"nlh40":6,"nlcore9":2}},{"o":"nlpx41","m":{"nlh41":6,"nlcore9":2}},{"o":"nlpx42","m":{"nlh42":6,"nlcore9":2}},{"o":"nlpx43","m":{"nlh43":6,"nlcore9":2}},{"o":"nlpx44","m":{"nlh44":6,"nlcore9":2}},{"o":"nlpx45","m":{"nlh45":6,"nlcore10":2}},{"o":"nlpx46","m":{"nlh46":6,"nlcore10":2}},{"o":"nlpx47","m":{"nlh47":6,"nlcore10":2}},{"o":"nlpx48","m":{"nlh48":6,"nlcore10":2}},{"o":"nlpx49","m":{"nlh49":6,"nlcore10":2}},{"o":"nlpx50","m":{"nlh50":6,"nlcore10":2}},{"o":"nlpx51","m":{"nlh51":6,"nlcore10":2}},{"o":"nlpx52","m":{"nlh52":6,"nlcore10":2}},{"o":"nlpx53","m":{"nlh53":6,"nlcore10":2}},{"o":"nlpx54","m":{"nlh54":6,"nlcore10":2}},{"o":"nlpx55","m":{"nlh55":6,"nlcore10":2}},{"o":"nlpx56","m":{"nlh56":6,"nlcore10":2}},{"o":"nlpx57","m":{"nlh57":6,"nlcore10":2}},{"o":"nlpx58","m":{"nlh58":6,"nlcore10":2}},{"o":"nlpx59","m":{"nlh59":6,"nlcore10":2}}],"nlforge0":[{"o":"nlw0a","m":{"nlt00":1,"nlt02":1,"nlt04":1,"nlcore1":8}},{"o":"nla0a","m":{"nlt01":1,"nlt03":1,"nlt05":1,"nlcore1":8}},{"o":"nlw0b","m":{"nlw0a":1,"nlt06":1,"nlt08":1,"nlcore2":8}},{"o":"nla0b","m":{"nla0a":1,"nlt07":1,"nlt09":1,"nlcore2":8}}],"nlforge1":[{"o":"nlw1a","m":{"nlt10":1,"nlt12":1,"nlt14":1,"nlcore3":8}},{"o":"nla1a","m":{"nlt11":1,"nlt13":1,"nlt15":1,"nlcore3":8}},{"o":"nlw1b","m":{"nlw1a":1,"nlt16":1,"nlt18":1,"nlcore4":8}},{"o":"nla1b","m":{"nla1a":1,"nlt17":1,"nlt19":1,"nlcore4":8}}],"nlforge2":[{"o":"nlw2a","m":{"nlt20":1,"nlt22":1,"nlt24":1,"nlcore5":8}},{"o":"nla2a","m":{"nlt21":1,"nlt23":1,"nlt25":1,"nlcore5":8}},{"o":"nlw2b","m":{"nlw2a":1,"nlt26":1,"nlt28":1,"nlcore6":8}},{"o":"nla2b","m":{"nla2a":1,"nlt27":1,"nlt29":1,"nlcore6":8}}],"nlforge3":[{"o":"nlw3a","m":{"nlt30":1,"nlt32":1,"nlt34":1,"nlcore7":8}},{"o":"nla3a","m":{"nlt31":1,"nlt33":1,"nlt35":1,"nlcore7":8}},{"o":"nlw3b","m":{"nlw3a":1,"nlt36":1,"nlt38":1,"nlcore8":8}},{"o":"nla3b","m":{"nla3a":1,"nlt37":1,"nlt39":1,"nlcore8":8}}],"nlforge4":[{"o":"nlw4a","m":{"nlt40":1,"nlt42":1,"nlt44":1,"nlcore9":8}},{"o":"nla4a","m":{"nlt41":1,"nlt43":1,"nlt45":1,"nlcore9":8}},{"o":"nlw4b","m":{"nlw4a":1,"nlt46":1,"nlt48":1,"nlcore10":8}},{"o":"nla4b","m":{"nla4a":1,"nlt47":1,"nlt49":1,"nlcore10":8}}],"nlforge5":[{"o":"nlw5a","m":{"nlt50":1,"nlt52":1,"nlt54":1,"nlcore10":8}},{"o":"nla5a","m":{"nlt51":1,"nlt53":1,"nlt55":1,"nlcore10":8}},{"o":"nlw5b","m":{"nlw5a":1,"nlt56":1,"nlt58":1,"nlcore10":8}},{"o":"nla5b","m":{"nla5a":1,"nlt57":1,"nlt59":1,"nlcore10":8}}],"nltalc":[{"o":"nltal1","m":{"nlh05":2,"nlh12":2,"nlcore2":3}},{"o":"nltal2","m":{"nlh26":2,"nlh38":2,"nlcore6":3}}]},"craft":{"nlc_raft":"nlforge0","nlc_stal":"nlforge1","nlc_coral":"nlforge2","nlc_chu":"nlforge3","nlc_capital":"nlforge4","nlc_devil":"nlforge5","nlc_hub":"nlalch_sea","nlc_zhao":"nlalch_land","nlc_houfen":"nltalc"}};
 try{Object.assign(IDESC,RARE.desc);Object.assign(MUSE,RARE.muse);Object.assign(SELLP,RARE.sellp);Object.keys(RARE.recipes).forEach(k=>{RECIPES[k]=RARE.recipes[k]})}catch(e){err('ของหายาก',e)}
 const TRP=[['sm',8],['sm',60],['sh',3],['sh',15],['sh',60],['sh',240]],STN={sm:'หินกลาง',sh:'หินสูง'};
 const CRN={nlalch_sea:'หอโอสถวังดารา ปรุงโอสถจากสมุนไพรประจำถิ่นทะเลดาวกระจาย',nlalch_land:'หอโอสถแคว้นจ้าว ปรุงโอสถจากสมุนไพรประจำถิ่นทวีปจูเชว่',nltalc:'ช่างยันต์เมืองโหวเฟิน เขียนยันต์ย่นทาง',
  nlforge0:'ช่างศาสตราเรือนแพ ตีศาสตราจากของวิเศษทะเลชั้นใน',nlforge1:'ช่างศาสตราเกาะดาวแกร่ง ตีศาสตราจากของวิเศษขั้นสร้างรากฐาน',nlforge2:'ช่างศาสตราด่านปะการังแดง ตีศาสตราจากของวิเศษทะเลชั้นนอก',nlforge3:'ช่างศาสตราแคว้นฉู่ ตีศาสตราจากของวิเศษขั้นวิญญาณแรกเริ่ม',nlforge4:'ช่างศาสตรานครหลวงจูเชว่ ตีศาสตราจากของวิเศษขั้นเทพแปลงกาย',nlforge5:'ช่างศาสตราเมืองกบฏมาร ตีศาสตราจากของวิเศษขั้นหลอมความว่างเปล่าของแดนรอยแยกนภา'};
 const SPEC={nlc_hub:'หอโอสถวังดาราปรุงโอสถจากสมุนไพรประจำถิ่นทุกเกาะในทะเลดาวกระจาย หอการค้าสี่ธาตุมีห้องประมูลชั้นบน',nlc_zhao:'หอโอสถแคว้นจ้าวปรุงโอสถจากสมุนไพรประจำถิ่นทวีปจูเชว่',nlc_raft:'ช่างศาสตราเรือนแพตีศาสตราจากของวิเศษของบอสทะเลชั้นใน',
  nlc_stal:'ช่างศาสตราเกาะดาวแกร่งตีศาสตราขั้นสร้างรากฐาน',nlc_coral:'ช่างศาสตราด่านปะการังแดงตีศาสตราขั้นแก่นทองคำจากบอสทะเลชั้นนอก',nlc_chu:'ช่างศาสตราแคว้นฉู่ตีศาสตราขั้นวิญญาณแรกเริ่ม',nlc_capital:'ช่างศาสตรานครหลวงจูเชว่ตีศาสตราขั้นเทพแปลงกาย',
  nlc_houfen:'ช่างยันต์เขียนยันต์ย่นทางสำหรับเรือเหาะ',nlc_devil:'ร้านรับซื้อของวิเศษจากบอสประจำถิ่น จ่ายเป็นหินวิญญาณ และช่างศาสตราตีศาสตราขั้นหลอมความว่างเปล่าจากของวิเศษแดนรอยแยกนภา',nlc_soul:'โรงหลอมวิญญาณหลอมแก่นอสูรขั้นต่ำเป็นขั้นสูง'};
 const useOf=id=>{const L=[];Object.keys(RECIPES).forEach(k=>{if(!CRN[k])return;(RECIPES[k]||[]).forEach(r=>{if(r.m&&r.m[id])L.push(I[r.o].n.replace(/ \(.*$/,'')+' ที่'+CRN[k].split(' ')[0])})});return L};
 const rareTxt=p=>{if(p.city)return p.n+' '+(SPEC[p.id]||'');const h=I[p.uh],t=I[p.ut];if(!h||!t)return p.n;const u=useOf(p.ut);
  return 'ของหายากประจำ'+p.n+' ทวีปรอบนอกไม่มีและซื้อไม่ได้ สมุนไพรประจำถิ่น '+h.n+' ขึ้นเฉพาะที่นี่ ใช้ปรุง'+(useOf(p.uh)[0]||'โอสถ')+' ของวิเศษ '+t.n+' ตกจาก'+MD[p.bk].n.replace(/ \(บอส\)$/,'')+'ตัวเดียว ใช้ตี'+(u.join(' และ')||'ศาสตรา')+' หรือขายให้ร้านรับซื้อของวิเศษเมืองกบฏมาร'};
 /* ช่างในเมือง */
 Object.keys(RARE.craft).forEach(cid=>{const p=PM[cid],key=RARE.craft[cid];if(!p||!RECIPES[key])return;const t='nlcr_'+key;NPC7[t]=n=>craftMenu(key,n);VD['npc_'+t]=.5;NPCDO[t]=CRN[key];
  const a=arrOf(p);npc({z:cid,n:CRN[key]+' '+p.n,x:a[0]+40,y:a[1]+16,npc:t})});
 NPC7.nlrefine=n=>{const L=[];for(let g=1;g<=9;g++)L.push({t:'หลอมแก่นอสูรขั้นที่ '+g+' 5 ก้อน เป็นแก่นอสูรขั้นที่ '+(g+1)+' 1 ก้อน (มี '+cnt9('nlcore'+g)+' ก้อน)',g});
  menu(n.n,L,{ent:x=>{if(cnt9('nlcore'+x.g)<5)return say('แก่นอสูรขั้นที่ '+x.g+' ไม่พอ ต้องใช้ 5 ก้อน มี '+cnt9('nlcore'+x.g));if(!itx('nlrf,'+x.g,()=>{if(!remN('nlcore'+x.g,5))return 0;add('nlcore'+(x.g+1),1);return 1}))return say('แก่นอสูรไม่พอ');sv();say('สร้าง แก่นอสูรขั้นที่ '+(x.g+1)+' สำเร็จ เหลือแก่นอสูรขั้นที่ '+x.g+' '+cnt9('nlcore'+x.g)+' ก้อน')}})};
 NPC7.nlbuy=n=>{const L=[];for(let m=0;m<60;m++){const id='nlt'+String(m).padStart(2,'0');const q=cnt9(id);if(q>0){const pr=TRP[Math.floor(m/10)];L.push({t:'ขาย'+I[id].n+' 1 ชิ้น ได้ '+pr[1]+' '+STN[pr[0]]+' (มี '+q+' ชิ้น)',id,pr})}}
  if(!L.length){mode='play';mn=null;return say(n.n+' รับซื้อของวิเศษจากบอสประจำถิ่น เจ้ายังไม่มี')}
  menu(n.n,L,{ent:x=>{if(!remN(x.id,1,'strp,'+x.id))return say('ไม่มีชิ้นนี้แล้ว');mny('strp,'+x.id,()=>{S[x.pr[0]]=(S[x.pr[0]]||0)+x.pr[1]});sv();say('ขายแล้ว '+I[x.id].n+' ได้ '+x.pr[1]+' '+STN[x.pr[0]]+' เหลือ '+cnt9(x.id)+' ชิ้น')}})};
 Object.assign(NPCDO,{nlrefine:'หลอมแก่นอสูร 5 ก้อนเป็นขั้นสูงขึ้น 1 ก้อน',nlbuy:'รับซื้อของวิเศษจากบอสประจำถิ่น จ่ายเป็นหินวิญญาณ'});VD.npc_nlrefine=.5;VD.npc_nlbuy=.5;
 {const so=PM.nlc_soul,de=PM.nlc_devil;if(so){const a=arrOf(so);npc({z:so.id,n:'โรงหลอมวิญญาณ เตาหลอมแก่นอสูรเมืองวิญญาณหลอม',x:a[0]+48,y:a[1]+16,npc:'nlrefine'})}if(de){const a=arrOf(de);npc({z:de.id,n:'ร้านรับซื้อของวิเศษ ตลาดมืดเมืองกบฏมาร',x:a[0]+48,y:a[1]+16,npc:'nlbuy'})}}
 /* ประตูดินแดนลับและสงครามสำนักในทุกเมือง (เข้าได้จากดินแดนใจกลางเลย ออกมากลับมาที่เดิม) */
 P.filter(p=>p.city).forEach(p=>{const a=arrOf(p);npc({z:p.id,n:'ผู้เฝ้าประตูดินแดนลับ '+p.n+' (ดินแดนลับเปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง)',x:a[0]+56,y:a[1]+16,npc:'mj54'});
  npc({z:p.id,n:'ผู้เฝ้าประตูสงครามสำนัก '+p.n+' (เปิดทุกวัน 20 นาฬิกา)',x:a[0]+64,y:a[1]+16,npc:'sw63'})});
 /* ตายในดินแดนใจกลาง: ฟื้นที่ลานเกิดของเมืองที่ใกล้ที่สุดในแผ่นดินเดียวกัน (ทะเลดาวกับทะเลดาว ทวีปจูเชว่กับทวีปจูเชว่) ทำเหมือน die เดิมทุกอย่าง ข้อความมีคำว่า ฟื้นที่ลานเกิด จึงมีเสียงฟื้นเดิม sfx die ส่งเสียงตายให้คนรอบตัวเหมือนเดิม */
 const homeCity=(x,y)=>{const z=zoneAt(x,y);if(!z||!z.nl77)return null;if(z.inn&&PM.nlc_hub)return PM.nlc_hub;const sea=y<39000,C=P.filter(p=>p.city&&!!p.sea===sea);let b=null,bd=1e18;C.forEach(p=>{const c=ctr(p),d=Math.hypot(c[0]-x,c[1]-y);if(d<bd){bd=d;b=p}});return b};NL.homeCity=homeCity;
 DIEH.push(m=>{try{if(TB.on)return false;const p=homeCity(S.x,S.y);if(!p)return false;const a=arrOf(p),sp=[a[0]+30,a[1]];
   if(CAST.on)castCancel();posAllow();S.hp=mhp();S.qi=mqi();S.x=sp[0];S.y=sp[1];S.med=false;S.alt=0;S.fl=false;S.fear=0;auto=false;walk=false;target=null;mode='play';posNote();window.__RSP9=Date.now();say(m+' ฟื้นที่ลานเกิด'+p.n+' '+p.rg);sfx('die');return true}catch(e){err('ฟื้นในดินแดนใจกลาง',e);return false}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'ดินแดนใจกลาง แต่ละที่มีของหายากของตัวเอง ทวีปรอบนอกไม่มีและซื้อไม่ได้',t:'สมุนไพรประจำถิ่น 50 ชนิด ของวิเศษจากบอส 50 ชนิด ศาสตราดินแดนใจกลาง 5 ระดับ โอสถประจำถิ่น ยันต์ย่นทาง',x:[
  'ทุกเกาะทุกแคว้นมีสมุนไพรประจำถิ่นที่ขึ้นที่นั่นที่เดียว ปรุงเป็นโอสถประจำถิ่นที่หอโอสถวังดาราเมืองดาวสวรรค์ (ทะเลดาวกระจาย) และหอโอสถท่าเรือแคว้นจ้าว (ทวีปจูเชว่) ใช้สมุนไพร 6 ต้นกับแก่นอสูร 2 ก้อน',
  'บอสประจำถิ่นทุกตัวตกของวิเศษของตัวเอง ใช้ตีศาสตราดินแดนใจกลาง ระดับละกระบี่และเกราะ 2 ขั้น แรงกว่าของทวีปรอบนอกขั้นเดียวกัน ตีได้ที่ช่างศาสตราคนละเมือง ตลาดเรือนแพพันลำ เกาะดาวแกร่ง ด่านเกาะปะการังแดง นครแคว้นฉู่ และนครหลวงจูเชว่',
  'ช่างยันต์เมืองโหวเฟินเขียนยันต์ย่นทางทะเลดาว ใช้ระหว่างเรือเดินทางไกล กด Shift V ย่นทาง 10 หรือ 25 เปอร์เซ็นต์',
  'โรงหลอมเมืองวิญญาณหลอมหลอมแก่นอสูร 5 ก้อนเป็นขั้นสูงขึ้น 1 ก้อน ร้านรับซื้อของวิเศษเมืองกบฏมารจ่ายเป็นหินวิญญาณ',
  'นายท่าทุกที่บอกของหายากประจำถิ่นและที่ใช้ เลือก ของหายากประจำถิ่นและที่ใช้',
  'ทุกเมืองในดินแดนใจกลางมีผู้เฝ้าประตูดินแดนลับและประตูสงครามสำนัก เข้าได้จากดินแดนใจกลางเลย ออกมาแล้วกลับมาที่เมืองเดิม',
  'ตายในดินแดนใจกลาง ฟื้นที่ลานเกิดของเมืองที่ใกล้ที่สุดในแผ่นดินเดียวกัน เสียงตายและเสียงฟื้นเหมือนเดิม']})}catch(e){}

 /* ---------- รอบที่ 79 (14 พ.ย.): อสูรเก่งกว่าทวีปรอบนอก 3 เท่า ดินแดนประจำธาตุ 9 ธาตุ ชุบร่างกาย ตำนาน เสียงอสูรประสม ----------
    ศึกษา: ฝืนลิขิตฟ้า ดาวจูเชว่เป็นดาวฝึกตนชั้นสูง ปราณฟ้าดินหนาแน่นกว่าดาวชั้นต่ำมาก อสูรขั้นเดียวกันจึงแกร่งกว่า
    คัมภีร์วิถีเซียน ทะเลดาวกระจายไม่มีสำนักใหญ่คุ้มครอง อสูรทะเลกินแก่นอสูรกันเองตั้งแต่เกิด ดุร้ายกว่าอสูรแคว้นเยว่ขั้นเดียวกัน
    ทั้งสองเรื่องมีการชุบร่างด้วยพลังธาตุ (อัสนี ไฟ น้ำแข็ง) ต้องทนเจ็บ ร่างกายแกร่งขึ้นถาวร
    เกมระดับโลก: Tale of Immortal (ภูมิภาคชั้นสูงอสูรเก่งกว่าและมีธาตุประจำพื้นที่) Black Desert (พื้นที่สูงต้องเตรียมค่าต้านก่อนเข้า)
    ผล: อสูรเลือดและพลังโจมตี 3 เท่า แต้มฝึกฝน 3 เท่า เงิน 2 เท่า (เงินไม่ให้เฟ้อ) ชุบร่างกายในดินแดนธาตุทุก 30 วินาที เจ็บตัวทุกครั้ง ขึ้นขั้นต้องใช้สมุนไพรประจำถิ่น 1 ต้น
    ค่าที่ได้ เซฟใน S.tp77 { ธาตุ: {l ขั้น 0-100, p ความคืบหน้า} } */
 const ERN={metal:'ทอง',wood:'ไม้',water:'น้ำ',fire:'ไฟ',earth:'ดิน',thunder:'อัสนี',wind:'ลม',ice:'น้ำแข็ง',dark:'ความมืด',poison:'พิษ'};NL.ERN=ERN;
 const EL9=['metal','wood','water','fire','earth','thunder','wind','ice','dark'];
 const EST={metal:{atk:.25},fire:{atk:.15,qi:.1},wood:{hp:.25},water:{qi:.25},earth:{def:.25},thunder:{atk:.2,def:.05},wind:{atk:.1,hp:.15},ice:{def:.15,hp:.1},dark:{atk:.1,qi:.15}};/* เปอร์เซ็นต์ต่อขั้น */
 const EAL=.02,ERS=.3,TMAX=100,TICK=30000,STN9={atk:'พลังโจมตี',hp:'เลือด',def:'ป้องกัน',qi:'ปราณ'};
 const ERZ={};P.forEach(p=>{if(p.er)ERZ[p.er]=p});
 const need=l=>2+Math.floor(l/10);/* จำนวนครั้งที่ต้องชุบต่อขั้น ขั้นสูงช้าลง */
 const TP=()=>{let o=S.tp77;if(!o||typeof o!=='object'||Array.isArray(o))o=S.tp77={};EL9.forEach(e=>{let q=o[e];if(!q||typeof q!=='object')q=o[e]={l:0,p:0};q.l=Math.max(0,Math.min(TMAX,Math.floor(+q.l||0)));q.p=Math.max(0,Math.floor(+q.p||0));if(q.p>=need(q.l))q.p=need(q.l)-1});return o};
 const lvOf=e=>{try{const q=S.tp77&&S.tp77[e];return q?Math.max(0,Math.min(TMAX,Math.floor(+q.l||0))):0}catch(x){return 0}};
 const bonus=k=>{let b=0;EL9.forEach(e=>{const l=lvOf(e);if(l)b+=l*((EST[e][k]||0)+EAL)});return b};NL.tpBonus=bonus;
 {const os=sectB;sectB=function(k){let v=os.apply(this,arguments);try{if(k==='atk'||k==='hp'||k==='def'||k==='qi'){const b=bonus(k);if(b>0)v*=1+b/100}}catch(e){}return v}}
 /* ต้านธาตุ: อสูรธาตุนั้นตีเจ้าเบาลง ขั้นละ 0.3% เจ้าตีอสูรธาตุนั้นแรงขึ้น ขั้นละ 0.3% */
 const elOf=m=>{const d=MD[m&&m.k]||{};/* รอบ 83: ธาตุที่กำลังใช้ตีอยู่ (อสูรสองธาตุสลายทุก 4 วินาที ตรงกับเสียง) */return(d.el2&&Math.floor(Date.now()/4000)%2)?d.el2:(d.el||'')};
 const rsOf=m=>{const e=elOf(m);return e&&ERN[e]?lvOf(e)*ERS/100:0};
 {const oh=hard36;hard36=function(m){const r=oh.apply(this,arguments);try{const f=rsOf(m);if(f>0&&Number.isFinite(r))return Math.max(1,Math.round(r*(1-f)))}catch(e){}return r}}
 window.__TPO=m=>{try{return 1+rsOf(m)}catch(e){return 1}};
 /* อสูรสองธาตุ: บอสทุกตัวและอสูรในดินแดนธาตุมีธาตุรอง พลังธาตุสลับทุก 4 วินาที (ทุกเครื่องเห็นช่วงเดียวกันเพราะใช้นาฬิกา) */
 try{const X=window.__NL77X||{};Object.keys(X.el2||{}).forEach(k=>{if(MD[k])MD[k].el2=X.el2[k]})}catch(e){err('ธาตุรอง',e)}
 T(1500,()=>{const of=HOOK.monFx;if(typeof of!=='function'||of._nl79)return;const f=function(kind,m,o){try{const d=m&&MD[m.k];if(d&&d.el2&&Math.floor(Date.now()/4000)%2){o=Object.assign({},o||{});if(!o.el)o.el=d.el2}}catch(e){}return of.call(this,kind,m,o)};f._nl79=1;HOOK.monFx=f});
 /* เสียงอสูรประสม: เสียงหลักดัดตามขนาดตัว (ขั้นสูงและบอสตัวใหญ่ เสียงทุ้มลง) ซ้อนเสียงสัตว์ใหญ่อีกชั้นที่ทุ้มกว่า */
 const MIX={rab:'boar',fox:'wolf',boar:'bear',pboar:'ape',snake:'bsnake',bsnake:'lion',wolf:'bear',king:'lion',bear:'ape',leo:'lion',ape:'bear',phx:'lion',lion:'ape'};
 const mixVox=()=>{const M=window.__MVOX;if(!M)return false;Object.keys(GV).forEach(k=>{if(!/^nl[mb]\d\d$/.test(k))return;const v=M[k],b=GV[k].b,mb=M[MIX[b]];if(!v||!mb||v.nx)return;const m=MRM[k]|0,bs=!!GV[k].base;
   let f=1.06-m*.005;if(bs)f*=.84;f*=1+((m*37)%9-4)*.012;v.nl=1;v.r=Math.max(.5,Math.min(1.35,Math.round((M[b]?M[b].r:1)*f*100)/100));v.mr=Math.max(.45,Math.round(v.r*.78*100)/100);v.mg=bs?.6:.45;
   v.mx={};['call','atk','hurt','die'].forEach(t=>{if(mb[t])v.mx[t]=mb[t]})});return true};
 {let n=0;const f=()=>{if(!mixVox()&&++n<40)T(500,f)};f()}
 /* ---------- ดินแดนประจำธาตุ: เสียงพลังธาตุตลอดเวลา และการชุบร่างกาย ---------- */
 const EAMB={thunder:[['thunder',.55],['shockbolt',.3]],wind:[['whoosh',.45],['cast_air2',.3]],ice:[['coldwind',.45],['iceshat',.25]],fire:[['crackle',.45],['firechg',.3]],wood:[['leaves',.45],['r_hit_hack_1',.18]],
  water:[['imp_water2',.35],['splash',.35]],metal:[['hit_slash',.3],['swish',.3]],earth:[['r_cast_earth2_1',.35],['imp_earth2',.3]],dark:[['swell',.4],['qibolt',.2]]};
 const EIMP={metal:'hit_slash',wood:'leaves',water:'imp_water2',fire:'imp_fire2',earth:'imp_earth2',thunder:'shockbolt',wind:'imp_air2',ice:'iceshat',dark:'swell'};
 try{const LB={};EL9.forEach(e=>{const c='nltp'+e.slice(0,2);ACT[c]=[[EIMP[e],.75,0],['levelup',.45,.45]];LB[c]='ชุบร่างกายธาตุ'+ERN[e]+'ขึ้นขั้น';if(AU.PLA&&AU.ACTREG){AU.PLA[c]=ACT[c];if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}})}catch(e){err('เสียงชุบร่าง',e)}
 const erHere=()=>{try{if(S.voy77)return null;const z=zoneAt(S.x,S.y);const p=z&&PM[z.id];return p&&p.er?p:null}catch(e){return null}};
 let ambT=0;
 setInterval(()=>{try{if(mode!=='play'&&mode!=='menu')return;const p=erHere();if(!p)return;const now=Date.now();if(now<ambT)return;const L=EAMB[p.er];if(!L)return;
   const a=L[Math.floor(Math.random()*L.length)];snd(a[0],a[1]);ambT=now+5000+Math.floor(Math.random()*7000)}catch(e){NL.err++}},1000);
 let lastIn='',tmT=0,weakT=0,herbT=0;
 const temperTick=()=>{const p=erHere();if(!p){lastIn='';return}const e=p.er,o=TP(),q=o[e],nm='ดินแดนธาตุ'+ERN[e];
  if(lastIn!==p.id){lastIn=p.id;tmT=Date.now()+TICK;say(p.n+' '+nm+' ชุบร่างธาตุ'+ERN[e]+'ทุก 30 วินาที เจ็บตัวทุกครั้ง ขั้น '+q.l+' จาก '+TMAX);return}
  if(Date.now()<tmT)return;tmT=Date.now()+TICK;
  if(!(S.hp>0)||TB&&TB.on)return;if(q.l>=TMAX)return;
  const mh=mhp();if(S.hp<mh*.3){if(Date.now()>weakT){weakT=Date.now()+120000;say('เลือดต่ำกว่า 30% หยุดชุบร่างชั่วคราว ฟื้นเลือดก่อน')}return}
  const dm=Math.floor(mh*Math.max(.02,.06-q.l*.0004));if(!godOn())S.hp=Math.max(Math.floor(mh*.25),S.hp-dm);
  if(q.p+1>=need(q.l)){if(cnt9(p.uh)<1){q.p=need(q.l)-1;sv();if(Date.now()>herbT){herbT=Date.now()+120000;say('ชุบร่างธาตุ'+ERN[e]+'เต็มขั้นแล้ว ใช้'+((I[p.uh]&&I[p.uh].n)||'สมุนไพรประจำถิ่น')+' 1 ต้นจึงขึ้นขั้น')}return}
   if(!remN(p.uh,1,'tmpr,'+p.uh))return;q.l++;q.p=0;sv();fx('nltp'+e.slice(0,2));const s=EST[e];
   say('ชุบร่างธาตุ'+ERN[e]+'ขึ้นเป็นขั้น '+q.l+' จาก '+TMAX+' '+Object.keys(s).map(k=>STN9[k]+' +'+(Math.round(q.l*(s[k]+EAL)*100)/100)+'%').join(' '));return}
  q.p++;sv()};
 setInterval(()=>{try{temperTick()}catch(e){err('ชุบร่าง',e)}},1000);
 NL.tick79=temperTick;
 NL.temper=()=>{const o=TP();const L=EL9.map(e=>{const q=o[e],p=ERZ[e],s=EST[e];return{t:'ธาตุ'+ERN[e]+' ขั้น '+q.l+' จาก '+TMAX+' '+Object.keys(s).map(k=>STN9[k]+' +'+(Math.round(q.l*s[k]*100)/100)+'%').join(' ')+' ต้านอสูรธาตุนี้ '+(Math.round(q.l*ERS*10)/10)+'%'+(p?' ชุบได้ที่'+p.n+' เหมาะกับ'+realmName(p.min):''),e}});
  const all=Math.round(EL9.reduce((a,e)=>a+o[e].l,0)*EAL*100)/100;
  L.unshift({t:'ชุบร่างกายทุกธาตุรวม ค่าทุกค่าเพิ่ม +'+all+'% ดูวิธีชุบร่าง',h:1});
  menu('ดินแดนประจำธาตุ 9 แห่ง',L,{ent:x=>{if(x.h)return readL('วิธีชุบร่างกาย',['ดินแดนธาตุมี 9 แห่ง ทอง ไม้ น้ำ ไฟ ดิน อัสนี ลม น้ำแข็ง ความมืด','ยืนในดินแดนธาตุ ร่างกายถูกชุบทุก 30 วินาที เสียเลือดครั้งละ 2 ถึง 6% ไม่ตาย','เลือดต่ำกว่า 30% หยุดชุบ','ขั้นละ 2 ถึง 12 ครั้ง ขึ้นขั้นใช้สมุนไพรประจำถิ่น 1 ต้น ธาตุละ 100 ขั้น','ทุกขั้นเพิ่มค่าหลักของธาตุ และต้านอสูรธาตุนั้น ติดตัวถาวร']);
   const q=o[x.e],p=ERZ[x.e];say('ธาตุ'+ERN[x.e]+' ขั้น '+q.l+' ชุบอีก '+(q.l>=TMAX?0:need(q.l)-q.p)+' ครั้งขึ้นขั้น'+(p?' ชุบได้ที่'+p.n+' ใช้'+((I[p.uh]&&I[p.uh].n)||'สมุนไพรประจำถิ่น'):''))}})};
 /* ---------- ตำนาน ---------- */
 const LORE=[['ชื่อแผ่นดิน','ชาวที่นี่เรียกแผ่นดินของตนว่าดินแดนใจกลาง แบ่งเป็นทะเลดาวกระจายทางเหนือ เกาะนับพันกลางทะเล และทวีปจูเชว่ทางใต้ ที่ตั้งของแคว้นจ้าว แคว้นฉู่ และนครหลวงจูเชว่ ส่วนแผ่นดินที่พวกเจ้าจากมา พวกเขาเรียกว่าทวีปรอบนอก'],
  ['ตำนานวิหคชาดจูเชว่','ยุคเทพโบราณ วิหคชาดจูเชว่ผู้คุมไฟใต้ฟ้าสิ้นใจกลางฟ้าดิน ร่างตกลงมากลายเป็นทวีปจูเชว่ โลหิตกลายเป็นธารลาวาใต้พิภพ ปราณวิหคที่ไม่ดับทำให้ปราณฟ้าดินที่นี่หนาแน่นกว่าทวีปรอบนอกหลายเท่า สุสานจูเชว่ที่หน้าผาเชิงเขายังปิดตาย ไม่มีใครเข้าถึงก้นสุสาน'],
  ['ตำนานทะเลดาวกระจาย','สงครามเทพโบราณทำให้ดวงดาวแตก เศษดาวร่วงลงทะเลกลายเป็นเกาะนับพัน แต่ละเกาะมีปราณดาวต่างกัน สมุนไพรและแร่จึงไม่ซ้ำกันเลย ทะเลดาวไม่มีสำนักใหญ่คุ้มครอง ผู้ฝึกตนอิสระแย่งชิงกันเอง ใครแกร่งคนนั้นได้'],
  ['ตำนานม่านฟ้ากั้น','หลังสงครามเทพ ผู้ฝึกตนบรรพกาลกางม่านฟ้ากั้นทวีปรอบนอกไว้ เพื่อให้ปุถุชนรอดพ้นจากปราณรุนแรง ปราณในทวีปรอบนอกจึงเบาบาง วันหนึ่งเมื่อม่านฟ้าสลาย ขั้นพลังที่สูงกว่าเดิมจะเปิดให้ผู้ที่ผ่านดินแดนใจกลาง'],
  ['ตำนานขนเก้าธาตุ','ตอนวิหคชาดสิ้นใจ ขนเก้าเส้นปลิวไปตกเก้าที่ กลายเป็นดินแดนประจำธาตุ ทอง ไม้ น้ำ ไฟ ดิน อัสนี ลม น้ำแข็ง และความมืด ปราณธาตุดิบไหลอยู่ตลอดเวลา ผู้ที่ทนความเจ็บได้จะชุบร่างกายจนแกร่งขึ้นถาวร'],
  ['เหตุที่อสูรที่นี่เก่งกว่า','ปราณที่นี่หนาแน่นกว่าทวีปรอบนอกราว 3 เท่า อสูรกินปราณเข้มข้นและกินแก่นอสูรกันเองตั้งแต่เกิด กระดูก เนื้อ และแก่นอสูรจึงแน่นกว่า อสูรขั้นเดียวกันจึงมีเลือดและพลังโจมตีราว 3 เท่าของทวีปรอบนอก บอสทุกตัวและอสูรในดินแดนธาตุมีสองธาตุ ทดแทนกันด้วยแต้มฝึกฝน 3 เท่า และเงิน 2 เท่า'],
  ['ที่ยังปิดอยู่','ลานศิลาเทพผู้หลับใหล และขั้นพลังที่สูงกว่าหลอมความว่างเปล่า ยังไม่เปิด เล่าลือกันว่าจะเปิดเมื่อม่านฟ้ากั้นสลาย ส่วนสุสานจูเชว่และขั้นหลอมความว่างเปล่าเปิดแล้ว']];
 NL.loreList=LORE; NL.lore=()=>{snd('pageturn',.6);menu('ตำนานดินแดนใจกลาง',LORE.map(a=>({t:a[0],d:a[1]})),{ent:x=>{snd('BookFlip1',.6);say(x.t+' '+x.d)}})};
 /* ตัวตรวจ */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{EL9.forEach(e=>{if(!ERZ[e])is.push('ดินแดนธาตุ: ไม่มีที่ของธาตุ'+e);else{const p=ERZ[e];if(!I[p.uh])is.push('ดินแดนธาตุ: ไม่มีสมุนไพร '+p.id);if(!MD[p.mk]||MD[p.mk].el!==e)is.push('ดินแดนธาตุ: อสูร '+p.mk+' ธาตุไม่ตรง')}if(!ACT['nltp'+e.slice(0,2)])is.push('ดินแดนธาตุ: ไม่มีเสียงชุบร่าง '+e)});
   if(!(window.__MVOX&&window.__MVOX.nlm00&&window.__MVOX.nlm00.nl))is.push('เสียงอสูรดินแดนใจกลาง: ยังไม่ได้ประสมเสียง')}catch(e){is.push('ดินแดนธาตุ: ตัวตรวจพัง')}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'อสูรดินแดนใจกลางเก่งกว่าทวีปรอบนอก 3 เท่า ดินแดนประจำธาตุ 9 แห่ง ชุบร่างกายได้ถาวร',b:[
  'อสูรดินแดนใจกลางมีเลือดและพลังโจมตีราว 3 เท่าของอสูรขั้นเดียวกันในทวีปรอบนอก เพราะปราณหนาแน่นกว่าและกินแก่นอสูรกันเองตั้งแต่เกิด ได้แต้มฝึกฝน 3 เท่า เงิน 2 เท่า บอสทุกตัวมีสองธาตุ',
  'ดินแดนประจำธาตุ 9 แห่ง ทอง ไม้ น้ำ ไฟ ดิน อัสนี ลม น้ำแข็ง ความมืด มีเสียงพลังธาตุตลอดเวลา อยู่ในนั้นร่างกายถูกชุบทุก 30 วินาที เจ็บตัวทุกครั้ง ขึ้นขั้นใช้สมุนไพรประจำถิ่น ธาตุละ 100 ขั้น เพิ่มค่าถาวรและต้านอสูรธาตุนั้น',
  'ดูได้ที่นายท่าทุกที่ หรือ Shift V เลือก การชุบร่างกายธาตุของเจ้า และ ตำนานดินแดนใจกลาง','เสียงอสูรดินแดนใจกลางประสมสองชั้น ตัวใหญ่เสียงทุ้ม ตัวเล็กเสียงแหลม']})}catch(e){err('ข่าว 79',e)}
 try{TIPS.push('ดินแดนประจำธาตุ 9 แห่งในดินแดนใจกลาง ยืนอยู่ในนั้นเพื่อชุบร่างกาย ต้องพกสมุนไพรประจำถิ่นของที่นั้นไว้ขึ้นขั้น')}catch(e){}

 /* ---------- รอบที่ 80 (14 พ.ย.) ส่วนที่ 1: เรือแล่นจริง และห้ามลงเรือขณะแล่น ----------
    เดิมระหว่างเดินทาง พิกัดเรือไม่ขยับ ถึงเวลาแล้วค่อยย้ายไปปลายทางทีเดียว ตอนนี้พิกัดเรือเคลื่อนจากต้นทางไปปลายทางทุกวินาทีตามเวลาที่เหลือ
    (ฉีกมิติหรือใช้ยันต์ย่นทาง เรือจะพุ่งข้ามระยะนั้นไปจริง) กด R บนเรือบอกพิกัดเรือ ทิศที่มุ่งไป ระยะและเวลาที่เหลือ
    ทางลงเรือทุกทางปิดตอนเรือแล่น: ประตู (เดิม) ยันต์ส่งกลับ ขี่กระบี่ วาร์ป และตัวกันสุดท้าย ถ้าหลุดออกจากเรือด้วยทางใดก็ตาม (ยกเว้นตาย) พากลับขึ้นเรือ */
 const SHM=()=>{const v=S.voy77;if(v&&S.shp&&v.to&&Number.isFinite(v.end)){const fx=Number.isFinite(v.fx)?v.fx:S.shp.x,fy=Number.isFinite(v.fy)?v.fy:S.shp.y;return{fx,fy,tx:v.to.x,ty:v.to.y,t0:v.t0,end:v.end,tot:v.tot*1000,n:v.to.n}}
   const m=window.__SHMOV;if(m&&window.__SHTRV)return{fx:m.fx,fy:m.fy,tx:m.tx,ty:m.ty,t0:m.t0,end:m.end,tot:m.end-m.t0,n:m.n};return null};
 const moving=()=>!!(S.voy77||window.__SHTRV||(S.gst&&window.__GSTMOV&&window.__GSTMOV()));window.__SHMOVING=moving;
 const shipAt=()=>{const m=SHM();if(!m)return null;const now=Date.now(),f=Math.max(0,Math.min(1,1-(m.end-now)/Math.max(1,m.tot)));return{x:Math.round(m.fx+(m.tx-m.fx)*f),y:Math.round(m.fy+(m.ty-m.fy)*f),f,m,left:Math.max(0,Math.ceil((m.end-now)/1000))}};NL.shipAt=shipAt;
 const DIR8=['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'];
 const dirTo=(dx,dy)=>DIR8[(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8];
 const tvS=v=>v>=60?Math.floor(v/60)+' นาที'+(v%60?' '+v%60+' วินาที':''):v+' วินาที';
 const onShipZ=()=>{const z=zoneAt(S.x,S.y);return!!(z&&/^bd_sh/.test(z.id))};
 const overTxt=(x,y,m)=>{const z=zoneAt(x,y);if(z&&!/^bd_/.test(z.id))return'เหนือ'+z.n;if(x>=29000||y>=29000)return'เหนือทะเลเปิดของดินแดนใจกลาง';if(m&&m.tx<29000&&m.ty<29000&&m.fx<29000&&m.fy<29000)return'เหนือผืนป่าและภูเขาระหว่างเขตของทวีปรอบนอก';return'เหนือทะเลเมฆระหว่างทวีปรอบนอกกับดินแดนใจกลาง'};
 window.__SHPOS=()=>{if(onShipZ()&&S.gst&&window.__GSTMOV&&window.__GSTMOV()){const b=window.__GSTSB();return'เรือที่เจ้าโดยสารกำลังแล่น พิกัดเรือ '+locTxt(+b[1],+b[2])+' '+overTxt(+b[1],+b[2])+' ลงเรือไม่ได้จนกว่าเรือจอด'}if(!onShipZ()||!S.shp)return'';const a=shipAt();
  if(a){const d=Math.round(Math.hypot(a.m.tx-a.x,a.m.ty-a.y));return'เจ้าอยู่บนเรือที่กำลังแล่น พิกัดเรือ '+locTxt(a.x,a.y)+' '+overTxt(a.x,a.y,a.m)+' มุ่งหน้าไปทาง'+dirTo(a.m.tx-a.x,a.m.ty-a.y)+' สู่ '+a.m.n+' อีก '+d.toLocaleString('en-US')+' ช่อง ราว '+tvS(a.left)+' ถึง เดินมาแล้ว '+Math.round(a.f*100)+' เปอร์เซ็นต์'}
  const z=Z.find(q=>q.id===S.shp.z);return'เจ้าอยู่บนเรือ เรือจอดอยู่ที่พิกัด '+locTxt(S.shp.x,S.shp.y)+(z?' ใน'+z.n:'')+' ตรงนี้บนเรือคือพิกัด '+locTxt(S.x,S.y)};
 /* ทุกวินาที: บันทึกพิกัดเรือที่แล่นอยู่ลงข้อมูลเดินทาง (เซฟไปด้วย) ประกาศเมื่อผ่านสถานที่ใหม่ */
 let lastOver='';
 setInterval(()=>{try{const a=shipAt();if(!a){lastOver='';return}if(S.voy77){S.voy77.px=a.x;S.voy77.py=a.y}const o=overTxt(a.x,a.y,a.m);if(o!==lastOver){if(lastOver&&onShipZ())say('เรือแล่น'+o+' มุ่งหน้าไปทาง'+dirTo(a.m.tx-a.x,a.m.ty-a.y));lastOver=o}}catch(e){NL.err++}},1000);
 /* ปิดขี่กระบี่ (X) บนเรือที่แล่น */
 try{const of=A.fly;if(typeof of==='function')A.fly=function(){if(moving()&&onShipZ())return say('เรือกำลังแล่นอยู่กลางฟ้า รอเรือจอดก่อน');return of.apply(this,arguments)}}catch(e){err('กันขี่กระบี่',e)}
 /* ตัวกันสุดท้าย: หลุดออกจากเรือตอนแล่น (ไม่ใช่เพราะตาย) พากลับตำแหน่งเดิมบนเรือ */
 let shipIn=null,dieT=0;try{DIEH.push(()=>{dieT=Date.now()})}catch(e){}
 setInterval(()=>{try{if(!moving()){shipIn=null;return}const z=zoneAt(S.x,S.y),inS=!!(z&&/^bd_sh/.test(z.id));
   if(inS){shipIn={x:S.x,y:S.y};return}
   if(shipIn&&S.hp>0&&Date.now()-dieT>15000&&(S.shp||S.gst)){NL.kickBack=(NL.kickBack||0)+1;posAllow(2000);S.x=shipIn.x;S.y=shipIn.y;posNote();try{render()}catch(e){}say('เรือกำลังแล่นอยู่กลางฟ้า ลงจากเรือไม่ได้ รอเรือจอดก่อน')}else shipIn=null}catch(e){NL.err++}},200);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(typeof window.__SHPOS!=='function')is.push('เรือแล่น: ไม่มีตัวบอกพิกัดเรือ');const v=S.voy77;if(v&&!shipAt())is.push('เรือแล่น: คำนวณพิกัดเรือไม่ได้')}catch(e){is.push('เรือแล่น: ตัวตรวจพัง')}});
 /* ---------- รอบที่ 80 ส่วนที่ 2: อาวุธ 13 ชนิด เสียงของแต่ละชนิด (ฟัน สวม ถอด เก็บจากพื้น เหยียบ) ผู้เล่นอื่นได้ยินชุดเดียวกัน ----------
    นิยายทั้งสองเรื่อง ผู้ฝึกตนใช้ศาสตราหลายแบบ กระบี่ ดาบ ทวน ง้าว ค้อน พัด แส้ ขลุ่ย ระฆัง กระจกวิเศษ เป็นต้น
    ค่าพลังเท่ากันทุกชนิดในขั้นเดียวกัน (ไม่มีชนิดไหนเสียเปรียบ) ต่างกันที่เสียง ท่วงท่า และแหล่งที่ซื้อหรือสร้าง */
 const WKN=[['sword','กระบี่','sw'],['saber','ดาบ','sa'],['spear','ทวน','sp'],['halb','ง้าว','ha'],['staff','กระบอง','st'],['hammer','ค้อน','hm'],['axe','ขวาน','ax'],['fan','พัด','fa'],['whip','แส้','wh'],['claw','กรงเล็บ','cl'],['flute','ขลุ่ย','fl'],['bell','ระฆัง','be'],['mirror','กระจก','mi']];
 const WKC={},WKT={};WKN.forEach(a=>{WKC[a[0]]=a[2];WKT[a[0]]=a[1]});NL.WKT=WKT;
 const WRX=[['saber',/ดาบ/],['spear',/ทวน|หอก/],['halb',/ง้าว/],['staff',/กระบอง|ไม้เท้า|ไม้พลอง/],['hammer',/ค้อน/],['axe',/ขวาน/],['fan',/พัด/],['whip',/แส้/],['claw',/กรงเล็บ/],['flute',/ขลุ่ย/],['bell',/ระฆัง/],['mirror',/กระจก/]];
 const kindOf=id=>{const d=I[id];if(!d)return'sword';if(d.wk&&WKC[d.wk])return d.wk;const n=d.n||'';for(const a of WRX)if(a[1].test(n))return a[0];return'sword'};window.__WKOF=kindOf;NL.kindOf=kindOf;
 const WS={sword:{s:[['unsheathe',.8,0],['ring',.2,.03]],e:[['unsheathe',.7,0]],u:[['sheathe',.7,0]],p:[['MetalClick',.6,0],['DrawKnife2',.35,.08]],t:[['MetalLatch',.5,0]]},
  saber:{s:[['sw_sword',.85,0],['KnifeSlice1',.4,.05]],e:[['DrawKnife1',.7,0]],u:[['sheathe',.65,0]],p:[['MetalLatch',.6,0]],t:[['MetalClick',.5,0]]},
  spear:{s:[['whoosh',.8,0],['swish',.45,.06]],e:[['sw_staff',.5,0],['MetalClick',.3,.15]],u:[['BeltHandle1',.6,0]],p:[['impactPlate_light_001',.6,0]],t:[['impactPlate_light_003',.45,0]]},
  halb:{s:[['twirl',.7,0],['whoosh',.55,.12]],e:[['eq_mail',.65,0]],u:[['MetalLatch',.6,0]],p:[['impactPlate_medium_002',.55,0]],t:[['impactGeneric_light_001',.5,0]]},
  staff:{s:[['sw_staff',.85,0]],e:[['tap',.6,0]],u:[['tap',.5,0]],p:[['thud_s',.6,0]],t:[['thud_s',.45,0]]},
  hammer:{s:[['whoosh',.95,0],['thud_m',.3,.18]],e:[['thud_m',.6,0]],u:[['thud_m',.5,0]],p:[['thud_b',.6,0]],t:[['thud_b',.5,0]]},
  axe:{s:[['Chop',.8,0],['swish',.35,.04]],e:[['eq_leather',.65,0]],u:[['BeltHandle2',.6,0]],p:[['impactGeneric_light_002',.6,0]],t:[['impactGeneric_light_000',.45,0]]},
  fan:{s:[['rustle',.7,0],['cast_air',.3,.05]],e:[['Cloth1',.65,0]],u:[['Cloth2',.6,0]],p:[['Cloth3',.6,0]],t:[['Cloth4',.45,0]]},
  whip:{s:[['swish',.8,0],['hit_leather',.5,.1]],e:[['BeltHandle1',.6,0]],u:[['BeltHandle2',.55,0]],p:[['ClothBelt2',.6,0]],t:[['hit_leather',.4,0]]},
  claw:{s:[['KnifeSlice2',.8,0],['swish',.4,.05]],e:[['eq_cloth',.6,0]],u:[['MetalClick',.55,0]],p:[['KnifeSlice1',.5,0]],t:[['MetalClick',.45,0]]},
  flute:{s:[['whistle',.7,0],['swish',.3,.05]],e:[['tap',.55,0]],u:[['tap',.45,0]],p:[['tap',.55,0]],t:[['tap',.4,0]]},
  bell:{s:[['ring',.7,0],['whoosh',.35,.05]],e:[['ring',.4,0]],u:[['ring',.3,0]],p:[['MetalPot1',.55,0]],t:[['MetalPot2',.45,0]]},
  mirror:{s:[['blink',.7,0],['ward',.4,.1]],e:[['ward',.45,0]],u:[['tap',.5,0]],p:[['iceshat',.3,0]],t:[['iceshat',.25,0]]}};
 const STEPX={wkart:[['eq_mail',.45,0]],wkcot:[['HandleCoins1',.45,0]],wkitt:[['DropLeather',.4,0]]};
 const ACTA=(c,seq,lb)=>{try{ACT[c]=seq;if(AU.PLA&&AU.ACTREG){AU.PLA[c]=seq;if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}if(window.__KNUSE)seq.forEach(a=>{window.__KNUSE[a[0]]=window.__KNUSE[a[0]]||lb})}catch(e){err('เสียงอาวุธ',e)}};
 const WTN={s:'ฟัน',e:'สวม',u:'ถอด',p:'เก็บจากพื้น',t:'เหยียบ'};
 WKN.forEach(a=>Object.keys(WTN).forEach(t=>ACTA('wk'+a[2]+t,WS[a[0]][t],'อาวุธ'+a[1]+' '+WTN[t])));Object.keys(STEPX).forEach(c=>ACTA(c,STEPX[c],'เหยียบของบนพื้น'));
 let hitT=0;window.__WKHIT=()=>{try{if(!S.wpn||!I[S.wpn])return false;const now=Date.now();if(now-hitT<120)return true;hitT=now;fx('wk'+WKC[kindOf(S.wpn)]+'s');return true}catch(e){return false}};
 window.__WKEQ=(id,t)=>{try{if(id&&I[id])fx('wk'+WKC[kindOf(id)]+(t==='eq'?'e':'u'))}catch(e){}};
 try{const ot=takeGround;takeGround=function(a){const id=a&&a.id;const r=ot.apply(this,arguments);try{if(r!==false&&id&&I[id]&&I[id].u==='eq')fx('wk'+WKC[kindOf(id)]+'p')}catch(e){}return r}}catch(e){err('เสียงเก็บอาวุธ',e)}
 {let lx=null,ly=null;setInterval(()=>{try{if(S.x===lx&&S.y===ly)return;lx=S.x;ly=S.y;if(!Array.isArray(S.ground))return;const g=S.ground.find(q=>q&&q.x===S.x&&q.y===S.y);if(!g)return;
   if(g.id&&I[g.id]&&I[g.id].u==='eq')fx('wk'+WKC[kindOf(g.id)]+'t');else if(g.id&&I[g.id]&&I[g.id].u==='arm')fx('wkart');else if(g.coin!=null||g.gold!=null)fx('wkcot');else fx('wkitt')}catch(e){NL.err++}},150)}
 /* อาวุธหลากชนิดของดินแดนใจกลาง: หลอมได้ทุกชนิด (ใช้วัตถุดิบเดียวกับกระบี่ขั้นนั้น) */
 const FKEY=['nlforge0','nlforge1','nlforge2','nlforge3','nlforge4','nlforge5'];/* รอบ 84: ระดับ 5 ขั้นหลอมความว่างเปล่า หลอมที่เมืองกบฏมาร */
 const cpI=(src,id,nm,extra)=>{I[id]=Object.assign({},I[src],{n:nm},extra||{});LV[id]=LV[src];if(IDESC[src])IDESC[id]=IDESC[src];if(MUSE[src])MUSE[id]=MUSE[src];if(SELLP[src])SELLP[id]=SELLP[src]};
 try{for(let t=0;t<6;t++){const R=RECIPES[FKEY[t]];if(!R)continue;const ra=R.find(r=>r.o==='nlw'+t+'a'),rb=R.find(r=>r.o==='nlw'+t+'b');if(I['nlw'+t+'a'])I['nlw'+t+'a'].wk='sword';if(I['nlw'+t+'b'])I['nlw'+t+'b'].wk='sword';
   WKN.slice(1).forEach(a=>{const ia='nlw'+t+'a'+a[2],ib='nlw'+t+'b'+a[2];
    cpI('nlw'+t+'a',ia,I['nlw'+t+'a'].n.replace(/^กระบี่/,a[1]),{wk:a[0]});cpI('nlw'+t+'b',ib,I['nlw'+t+'b'].n.replace(/^กระบี่/,a[1]),{wk:a[0]});
    if(ra&&!R.some(r=>r.o===ia))R.push({o:ia,m:Object.assign({},ra.m)});
    if(rb&&!R.some(r=>r.o===ib)){const m={};Object.keys(rb.m).forEach(k=>{m[k==='nlw'+t+'a'?ia:k]=rb.m[k]});R.push({o:ib,m})}})}}catch(e){err('อาวุธหลากชนิด',e)}
 /* ของขายในดินแดนใจกลาง (ทวีปรอบนอกไม่มี): ศาสตราร้านค้า 13 ชนิด เกราะร้านค้า เครื่องประดับ 6 ช่อง โอสถฟื้นเลือดและปราณ แก่นอสูร (แพง) */
 const TLV=[4,14,24,34,44,54],TNM=['ทะเลใน','ดาวแกร่ง','ทะเลนอก','แคว้นฉู่','จูเชว่','รอยแยกนภา'];
 /* รอบ 84: เครื่องประดับทวีปรอบนอกมีถึงเทพแปลงกาย ระดับหลอมความว่างเปล่าคิดจากระดับเทพแปลงกาย (โจมตี x16 ป้องกัน x1.6 ราคา x15 เท่ากับอัตราที่ขึ้นจากวิญญาณแรกเริ่มเป็นเทพแปลงกาย) */
 const ac5=sl=>{const o=I['ac_'+sl+4];if(!o)return null;const r={p:Math.round(o.p*15)};if(o.atk)r.atk=Math.round(o.atk*16);if(o.def)r.def=Math.round(o.def*1.6);return r};
 const BUY={};
 try{for(let t=0;t<6;t++){const A=I['nlw'+t+'a'],B=I['nla'+t+'a'];if(!A||!B)continue;
   WKN.forEach(a=>{const id='nlws'+t+a[2];I[id]={n:a[1]+'ร้านค้า'+TNM[t]+' (ศาสตราดินแดนใจกลาง โจมตี +'+Math.round(A.atk*.75).toLocaleString('en-US')+')',u:'eq',atk:Math.round(A.atk*.75),p:[6000,180000,1800000,60000000,900000000,14000000000][t],wk:a[0]};LV[id]=TLV[t];
    IDESC[id]='ศาสตราร้านค้าของดินแดนใจกลาง ชนิด'+a[1]+' แรงกว่าศาสตราทวีปรอบนอกขั้นเดียวกัน แต่เบากว่าศาสตราที่หลอมจากสมบัติประจำถิ่น';SELLP[id]=Math.round(I[id].p/200)});
   const ar='nlas'+t,rl=Math.floor(TLV[t]/10)*10;let bd=0;Object.keys(I).forEach(k=>{const d=I[k];if(d&&d.u==='arm'&&!/^nlas/.test(k)&&(LV[k]||0)<rl&&d.def>bd)bd=d.def});const adf=Math.min(B.def,Math.max(Math.round(B.def*.75),bd+Math.ceil(bd*.03)+1));I[ar]={n:'ชุดเกราะร้านค้า'+TNM[t]+' (ป้องกัน +'+adf.toLocaleString('en-US')+')',u:'arm',def:adf,p:[5000,150000,1500000,50000000,800000000,12000000000][t]};LV[ar]=TLV[t];IDESC[ar]='เกราะร้านค้าของดินแดนใจกลาง ทนกว่าเกราะทวีปรอบนอกขั้นเดียวกัน';SELLP[ar]=Math.round(I[ar].p/200);
   ACSK.forEach(sl=>{const o=t===5?ac5(sl):I['ac_'+sl+t];if(!o)return;const id='nlac'+sl+t,ix='nlacx'+sl+t,st=(f)=>{const r={};['atk','def','hp'].forEach(k=>{if(o[k])r[k]=Math.round(o[k]*f)});return r};
    const s1=st(1.3),s2=st(1.7),tx=s=>Object.keys(s).map(k=>({atk:'โจมตี',def:'ป้องกัน',hp:'เลือด'})[k]+' +'+s[k].toLocaleString('en-US')).join(' ');
    I[id]=Object.assign({n:ACSL[sl]+'ทะเลดาวแห่ง'+TNM[t]+' ('+tx(s1)+')',u:'acc',slot:sl,p:o.p*3},s1);LV[id]=(t===5?53:(LV['ac_'+sl+t]||TLV[t]))+1;IDESC[id]=ACSL[sl]+'ของดินแดนใจกลาง แรงกว่าของทวีปรอบนอกขั้นเดียวกันราว 30 เปอร์เซ็นต์ สวมได้หนึ่งชิ้นต่อช่อง หลอมยกระดับที่ช่างหลอมศาสตราได้';SELLP[id]=Math.round(o.p*3/200);
    I[ix]=Object.assign({n:ACSL[sl]+'วิหคชาดแห่ง'+TNM[t]+' ('+tx(s2)+')',u:'acc',slot:sl},s2);LV[ix]=LV[id];IDESC[ix]=ACSL[sl]+'ชั้นสูงของดินแดนใจกลาง ซื้อไม่ได้ ต้องหลอมจากสมบัติประจำถิ่นที่โรงหลอม แรงกว่าของทวีปรอบนอกราว 70 เปอร์เซ็นต์';
    const R=RECIPES[FKEY[t]];if(R&&!R.some(r=>r.o===ix)){const b=t*10,si=ACSK.indexOf(sl);R.push({o:ix,m:{[id]:1,['nlt'+String(b+si).padStart(2,'0')]:2,['nlcore'+Math.min(10,2*t+1)]:6}})}});
   const hp='nlhp'+t,qi='nlqp'+t;I[hp]={n:'โอสถโลหิตวิหคชาดแห่ง'+TNM[t]+' (ฟื้นเลือด '+[12000,120000,1200000,18000000,60000000,1600000000][t].toLocaleString('en-US')+')',u:'hp',v:[12000,120000,1200000,18000000,60000000,1600000000][t],p:[450,7500,120000,1350000,4500000,36000000][t]};LV[hp]=TLV[t];IDESC[hp]='โอสถของดินแดนใจกลาง ปรุงจากสมุนไพรที่ปราณหนาแน่น ฟื้นเลือดมากกว่าโอสถทวีปรอบนอกขั้นเดียวกัน';
   I[qi]={n:'โอสถปราณทะเลดาวแห่ง'+TNM[t]+' (ฟื้นปราณ '+[6000,18000,270000,4500000,15000000,400000000][t].toLocaleString('en-US')+')',u:'qi',v:[6000,18000,270000,4500000,15000000,400000000][t],p:[600,9000,150000,1800000,6000000,48000000][t]};LV[qi]=TLV[t];IDESC[qi]='โอสถของดินแดนใจกลาง ฟื้นปราณมากกว่าโอสถทวีปรอบนอกขั้นเดียวกัน'}
  for(let g=1;g<=10;g++){const id='nlcore'+g;if(I[id])I[id].p=[0,3000,12000,60000,300000,1500000,8000000,40000000,200000000,1000000000,5000000000][g]}}catch(e){err('ของร้านแดนใหม่',e)}
 /* ร้านแต่ละนครขายชนิดต่างกัน: ศาสตรา 4 ชนิด เครื่องประดับ 3 ช่อง ต่อนคร หมุนเวียนกันจนครบทุกชนิด */
 const CITIES=P.filter(p=>p.city);NL.CITIES=CITIES;
 /* รอบ 88 แก้บัค: เดิมหมุน 4 ชนิดต่อนคร แต่มีร้านศาสตราแค่ 6 นคร แส้ กรงเล็บ ขลุ่ย จึงไม่มีร้านศาสตราขาย (กรงเล็บไม่มีขายที่ไหนเลย) ชนิดที่ไม่มีร้านใดขาย เติมให้ร้านศาสตรานครแรกๆ นครละหนึ่งชนิด */
 const ckinds=ci=>{const L=[0,1,2,3].map(j=>WKN[(ci*4+j)%13]);try{const sc=CITIES.map((p,i)=>i).filter(i=>W.some(w=>w&&w.z===CITIES[i].id&&/^nls_smith/.test(w.npc||'')));if(sc.includes(ci)){const cov=new Set();sc.forEach(i=>[0,1,2,3].forEach(j=>cov.add((i*4+j)%13)));WKN.map((a,i)=>i).filter(i=>!cov.has(i)).forEach((m,n)=>{if(sc[n%sc.length]===ci)L.push(WKN[m])})}}catch(e){}return L};const cslots=ci=>[0,1,2].map(j=>ACSK[(ci*2+j)%6]);
 const tierList=f=>{const o=[];for(let t=0;t<6;t++)f(t).forEach(id=>{if(I[id])o.push(id)});return o};
 const goods=(ci,k)=>{if(/^herb/.test(k))return tierList(t=>['nlhp'+t,'nlqp'+t]);if(/^smith/.test(k))return tierList(t=>ckinds(ci).map(a=>'nlws'+t+a[2]));if(/^armor/.test(k))return tierList(t=>['nlas'+t].concat(cslots(ci).map(s=>'nlac'+s+t)));
   if(/^dk_|^cap_/.test(k))return['nlcore1','nlcore2','nlcore3','nlcore4','nlcore5','nlcore6','nlcore7','nlcore8'].concat(tierList(t=>ACSK.map(s=>'nlac'+s+t)));return tierList(t=>['nlhp'+t,'nlqp'+t,'nlws'+t+ckinds(ci)[0][2]])};
 const nlKey=(z,k)=>{const ci=CITIES.findIndex(p=>p.id===z);if(ci<0)return null;const key='nlx_'+z+'_'+k;if(!SH9[key]){const L=goods(ci,k);if(!L.length)return null;SH9[key]={tier:4,list:L,lab:'ทุกระดับของดินแดนใจกลาง'}}return key};
 try{Object.keys(NPC7).filter(t=>/^nls_/.test(t)).forEach(t=>{const k=t.slice(4);if(!SH9[k])return;NPC7[t]=n=>{const z=n.z||((zoneAt(n.x,n.y)||{}).id),key=nlKey(z,k);if(!key)return shop9(n,k);const ci=CITIES.findIndex(p=>p.id===z);
   menu(n.n,[{t:'สินค้าของดินแดนใจกลาง ทวีปรอบนอกไม่มี '+SH9[key].list.length+' รายการ',a:'n'},{t:'สินค้าจากทวีปรอบนอกที่พ่อค้านำมาขาย',a:'o'},{t:'ร้านนี้ขายอะไรต่างจากนครอื่น',a:'i'}],{ent:x=>{if(x.a==='n')return shop9(n,key);if(x.a==='o')return shop9(n,k);
    say(/^smith/.test(k)?'ร้านศาสตราของนครนี้ขาย '+ckinds(ci).map(a=>a[1]).join(' ')+' ชนิดอื่นหาได้ที่นครอื่น หรือหลอมที่โรงหลอมศาสตรา':/^armor/.test(k)?'ร้านนี้ขายเกราะ และ'+cslots(ci).map(s=>ACSL[s]).join(' ')+' ช่องอื่นหาได้ที่นครอื่น':/^herb/.test(k)?'ร้านนี้ขายโอสถของดินแดนใจกลาง ฟื้นเลือดและปราณได้มากกว่าโอสถทวีปรอบนอก':'ร้านนี้ขายของหายากที่ทวีปรอบนอกไม่มี ราคาแพงตามความหายาก สมบัติประจำถิ่นซื้อไม่ได้ ต้องล่าจากบอสเอง')}})}})}catch(e){err('ร้านแดนใหม่',e)}
 NL.goods=goods;NL.nlKey=nlKey;
 /* ---------- รอบที่ 80 ส่วนที่ 3: ช่างหลอมศาสตรา (หลอม ย้ายความเข้ม ขายคืน) ทุกนคร ชาวนครมีชีวิต นครละ 80 คน คู่มือดินแดนใจกลาง ---------- */
 const used=new Set();W.forEach(w=>{if(w&&w.z&&/^nlc_/.test(w.z))used.add(w.x+','+w.y)});
 /* รอบ 277 (B277-07): หาที่ว่างใกล้จุดที่อยากวาง เดินเฉพาะช่องขอบของแต่ละวงตามลำดับเดิม และข้ามช่องนอกกรอบของเมืองก่อนถาม zoneAt (ช่องนอกกรอบไม่มีทางเป็นเมืองนั้น) ผลเหมือนเดิมทุกช่อง
    เดิมจุดที่ตกนอกเมืองไล่ถามทุกเขตของโลก 6,241 ช่องต่อจุด หน้าเกมค้างตอนเปิดเกมราว 20 วินาทีบนเครื่องทดสอบ */
 let q277=0;const freeNear=(z,x,y)=>{const B=Z.filter(a=>a&&a.id===z);if(!B.some(a=>x+39>=a.r[0]&&x-39<=a.r[2]&&y+39>=a.r[1]&&y-39<=a.r[3]))return null;
  for(let r=0;r<40;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy+=(Math.abs(dx)===r||!r)?1:2*r){const X=x+dx,Y=y+dy;if(!B.some(a=>zIn(a,X,Y)))continue;const k=X+','+Y;if(used.has(k)||used.has((X+1)+','+Y)||used.has((X-1)+','+Y)||used.has(X+','+(Y+1))||used.has(X+','+(Y-1)))continue;q277++;const q=zoneAt(X,Y);if(!q||q.id!==z)continue;used.add(k);return[X,Y]}return null};
 CITIES.forEach(p=>{if(W.some(w=>w.z===p.id&&w.npc==='forge22'))return;const a=arrOf(p),q=freeNear(p.id,a[0]+40,a[1]+30);if(q)npc({z:p.id,n:'ช่างหลอมศาสตรา'+p.n+' (หลอมยกระดับ ย้ายความเข้ม ขายคืนของ)',x:q[0],y:q[1],npc:'forge22'})});
 /* ชาวนคร: เดินไปมาตามหน้าที่ของตัวเอง เดินมาทักทายเมื่อเจ้าเข้าใกล้ แล้วกลับไปทำงานต่อ ตำแหน่งคิดจากเวลาและรหัสคน ทุกเครื่องเห็นตรงกัน */
 const FOLK=[['นักเล่าตำนาน','lore'],['ยามประจำนคร','guard'],['ชาวประมงดาว','fish'],['พ่อค้าเร่','trader'],['ผู้ฝึกตนอิสระ','rogue'],['นักพรตชรา','elder'],['คนส่งสาร','courier'],['หมอเร่','doctor'],['ช่างซ่อมเรือเหาะ','shipw'],['นักสำรวจ','explorer'],['เด็กรับใช้โรงเตี๊ยม','inn'],['คนงานเหมืองวิญญาณ','miner'],['นักล่าสมบัติ','hunter'],['บัณฑิตหอคัมภีร์','scholar'],['แม่ค้าดอกไม้วิญญาณ','flower'],['ศิษย์สำนักพเนจร','disciple']];
 const FN=['หลิว','จาง','หวัง','หลี่','เฉิน','จ้าว','โจว','อู๋','เจิ้ง','ซุน','หม่า','จู','หู','กัว','เหอ','หลิน','ลั่ว','ซ่ง','เถียน','ฟาง','ไป๋','ซู','เย่','หาน','ถัง','เซียว','หยาง','กู้','ฉิน','เว่ย'];
 const GN=['เทียนหยาง','ชิงเฟิง','เสวี่ยหลิง','อวิ๋นไห่','หมิงเยว่','จื่อเฉิน','หลานซิน','เฟยหลง','ซิ่วอิง','ฉางเกอ','ปิงเหอ','จิ้งหยวน','ไห่ถัง','อวี้หลาน','ซือหมิง','เหวินจิ้ง','หรงเอ๋อ','เจิ้นไห่','ซินเหยียน','ป๋ออวี้','เสี่ยวหู่','หลิงหลง','ต้าซาน','ชุนเถา','เฉียนคุน','ม่อซวง','จิ่วเกอ','ฉีหลิน','หงเหลียน','ซานซาน','เยว่หัว','เทียนซิน','ฉิงเอ๋อ','อันผิง','ไท่ซาน','หนิงเซียง','ฉือเยี่ยน','เฟิงอี้','ซือเสวียน','หมิงจู'];const FNU=new Set();
 const FTASK={lore:'เล่าตำนานให้ผู้คนฟังที่ลานกลางนคร',guard:'เดินตรวจถนน',fish:'ซ่อมแหริมท่า',trader:'จัดของบนแผงเร่',rogue:'นั่งปรับลมปราณใต้ต้นไม้',elder:'เดินช้าๆ ไปจุดธูปที่ศาลเจ้า',courier:'วิ่งส่งสารไปทั่วนคร',doctor:'เดินดูอาการผู้บาดเจ็บ',shipw:'ตรวจรอยร้าวท้องเรือที่ลานจอด',explorer:'กางแผนที่ทะเลดาว',inn:'ยกน้ำชาไปส่งแขก',miner:'แบกแร่วิญญาณไปหอการค้า',hunter:'ขัดพลั่วกับมีด',scholar:'อ่านคัมภีร์เดินไปมา',flower:'จัดช่อดอกไม้วิญญาณ',disciple:'ซ้อมกระบวนท่าเบาๆ'};
 const hsh=(a,b)=>{let h=2166136261^a;h=Math.imul(h^b,16777619);h^=h>>>13;h=Math.imul(h,1274126177);return(h>>>0)/4294967296};
 const FOLKS=[];
 /* รอบ 104: ชาวเมืองของสำนักใหญ่ พระราชวัง และแดนศักดิ์สิทธิ์ มีอาชีพตามสถานที่ ไม่ซ้ำกับนครทั่วไป (ใช้บทบาทเดิมที่ระบบรู้จัก) */
 const SECTF=[['ศิษย์ฝ่ายนอก','disciple'],['ศิษย์ฝ่ายใน','disciple'],['ศิษย์รับใช้','inn'],['ผู้ดูแลหอ','scholar'],['ศิษย์เฝ้าประตู','guard'],['ผู้อาวุโสพเนจร','elder'],['แขกผู้มาเยือน','rogue'],['พ่อค้าประจำสำนัก','trader'],['ศิษย์ส่งสาร','courier'],['ศิษย์ดูแลสวนสมุนไพร','flower'],['ศิษย์นักเล่าประวัติสำนัก','lore'],['หมอประจำสำนัก','doctor']];
 const FOLKC={nlc_cloud:SECTF,nlc_pill:SECTF,nlc_flame:SECTF,nlc_beast:SECTF,nlc_blood:SECTF,nlc_palace:[['องครักษ์วัง','guard'],['ขันที','inn'],['นางกำนัล','flower'],['ขุนนางฝ่ายบุ๋น','scholar'],['ขุนนางฝ่ายบู๊','guard'],['ราชเลขา','courier'],['หมอหลวง','doctor'],['แขกเมือง','rogue'],['พ่อค้าหลวง','trader'],['นักพรตหลวง','elder'],['ผู้เล่าพงศาวดาร','lore']],nlc_holy:[['ผู้แสวงบุญ','rogue'],['นักพรตเฝ้าธาร','elder'],['ผู้ป่วยมารับพร','doctor'],['นักบวชหญิง','flower'],['ผู้เล่าตำนานเซียน','lore'],['ศิษย์เฝ้าแท่นบูชา','guard'],['พ่อค้าธูปเทียน','trader'],['ผู้แสวงบุญชรา','elder']]};
 CITIES.forEach((p,ci)=>{const have=W.filter(w=>w.z===p.id&&w.npc).length-(window.__BLD82||[]).filter(b=>'nlc_'+b[0]===p.id).length;const a=arrOf(p);let need=Math.max(0,80-have),k=0;
  while(need>0&&k<200){const r=hsh(ci,k*3),r2=hsh(ci,k*3+1),r3=hsh(ci,k*3+2);k++;const ang=r*Math.PI*2,rad=40+r2*90;/* รอบ 83: เว้นลานจอดเรือรัศมี 30 ก้าวรอบจุดเทียบท่า ไม่ให้ชาวนครขวางเรือจอด */const q=freeNear(p.id,Math.round(a[0]+Math.cos(ang)*rad),Math.round(a[1]+Math.sin(ang)*rad));if(!q)continue;
   const FL=FOLKC[p.id]||FOLK,f=FL[(ci*5+k)%FL.length];let nm='';const s0=Math.floor(r3*FN.length*GN.length);for(let j=0;j<FN.length*GN.length;j++){const q=(s0+j*37)%(FN.length*GN.length),c=FN[q%FN.length]+GN[Math.floor(q/FN.length)];if(!FNU.has(c)){FNU.add(c);nm=c;break}}if(!nm){/* รอบ 100: เมืองเพิ่มเป็น 17 แห่ง ชื่อชุดเดิมหมด ใช้ชื่อเดิมต่อท้ายคำเรียกให้ไม่ซ้ำ */for(const sf of [' ผู้น้อง',' ผู้พี่',' ผู้เฒ่า',' ผู้มาใหม่']){for(let j=0;j<FN.length*GN.length&&!nm;j++){const q=(s0+j*37)%(FN.length*GN.length),c=FN[q%FN.length]+GN[Math.floor(q/FN.length)]+sf;if(!FNU.has(c)){FNU.add(c);nm=c}}if(nm)break}}if(!nm)continue;const o=npc({z:p.id,n:f[0]+' '+nm,x:q[0],y:q[1],npc:'nlf'+FOLKS.filter(q=>q.z===p.id).length,fk:1,ax:a[0],ay:a[1],role:f[1],hx:q[0],hy:q[1],fid:ci*1000+k});FOLKS.push(o);need--}});
 window.__PL277=q277;/* จำนวนครั้งที่ถามเขตตอนวางผู้คน ใช้เฝ้าว่าการเปิดเกมไม่กลับไปช้าเหมือนเดิม */(window.__R5DGH=window.__R5DGH||[]).push(is=>{if(!(window.__PL277>0&&window.__PL277<=100000))is.push('เปิดเกม: การวางผู้คนถามเขตมากผิดปกติ '+window.__PL277+' ครั้ง')});
 NL.FOLKS=FOLKS;const FTY=[...new Set(FOLKS.map(o=>o.npc))];try{FTY.forEach(t=>{NPCDO[t]='ชาวนคร เดินไปมาทำงานของตัวเอง เดินมาทักทาย กด Enter คุย';VD['npc_'+t]=VD['npc_'+t]||.5})}catch(e){}
 const SLOT=40000,WR=14;
 const folkPos=(o,now)=>{const i=Math.floor(now/SLOT),ph=(now%SLOT)/SLOT,wp=j=>{const a=hsh(o.fid,j)*Math.PI*2,r=hsh(o.fid,j+7777)*WR;return[o.hx+Math.round(Math.cos(a)*r),o.hy+Math.round(Math.sin(a)*r)]};const A=wp(i),B=wp(i+1);const f=Math.min(1,ph*2);return[Math.round(A[0]+(B[0]-A[0])*f),Math.round(A[1]+(B[1]-A[1])*f)]};
 let OCC=new Set();const okCell=(o,x,y)=>{const q=zoneAt(x,y);if(!q||q.id!==o.z)return false;if(o.ax!=null&&Math.hypot(x-o.ax,y-o.ay)<32)return false;if(x===S.x&&y===S.y)return false;if(OCC.has(x+','+y))return false;OCC.delete(o.x+','+o.y);OCC.add(x+','+y);return true};
 let greet=null;const gT={};const fstep=o=>{try{/* รอบ 82: เสียงเท้าชาวนครใช้พื้นตรงที่เขายืน ชุดเดียวกับเท้าผู้เล่น */const sf=window.__SURF&&window.__SURF.at(o.x,o.y),fs=AU.FSURF&&AU.FSURF[sf],L=fs&&AU.FT&&AU.FT[fs.set];const nm=L&&L.length?L[Math.floor(Math.random()*L.length)]:'st_stone';if(!(window.__KNPOS&&window.__KNPOS(nm,.6*((fs&&fs.g)||.55),o.x,o.y,12)))snd(nm,.12)}catch(e){}};
 setInterval(()=>{try{if(mode!=='play'&&mode!=='menu')return;const z=zoneAt(S.x,S.y);if(!z||!/^nlc_/.test(z.id))return;const now=Date.now();OCC=new Set();W.forEach(w=>{if(w&&w.z===z.id)OCC.add(w.x+','+w.y)});
   FOLKS.forEach(o=>{if(o.z!==z.id)return;const d=Math.hypot(o.x-S.x,o.y-S.y);
    if(greet&&greet.o===o){if(now>greet.end){greet=null;return}const dx=Math.sign(S.x-o.x),dy=Math.sign(S.y-o.y);if(d>1.6){const nx=o.x+dx,ny=o.y+dy;if(okCell(o,nx,ny)){o.x=nx;o.y=ny;if(d<12)fstep(o)}}
      else if(!greet.said){greet.said=1;say(o.n+' เดินมาหาเจ้า '+((typeof NL.greet100==='function'&&NL.greet100(o))||folkGreet(o)));greet.end=now+4000}return}
    if(!greet&&d<7&&!(gT[o.fid]>now)&&hsh(o.fid,Math.floor(now/1000))<.02){greet={o,end:now+25000};gT[o.fid]=now+900000;return}
    const t=folkPos(o,now);if(t[0]===o.x&&t[1]===o.y)return;const far=Math.max(Math.abs(t[0]-o.x),Math.abs(t[1]-o.y));let nx,ny;if(far<=1||far>20){nx=t[0];ny=t[1]}else{nx=o.x+Math.sign(t[0]-o.x);ny=o.y+Math.sign(t[1]-o.y)}if(okCell(o,nx,ny)){o.x=nx;o.y=ny;if(d<12)fstep(o)}})}catch(e){NL.err++}},700);
 const near=(z,re)=>W.filter(w=>w.z===z&&w.npc&&re.test(w.npc)).map(w=>({w,d:Math.hypot(w.x-S.x,w.y-S.y)})).sort((a,b)=>a.d-b.d);
 const dirW=w=>{const dx=w.x-S.x,dy=w.y-S.y;return(['เหนือ','ตะวันออกเฉียงเหนือ','ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ'])[(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8]};
 function folkGreet(o){const p=PM[o.z]||{};const L={lore:'สหายผู้มาจากทวีปรอบนอก อยากฟังตำนานวิหคชาดไหม กด Enter คุยกับข้า',guard:'ยินดีต้อนรับสู่'+p.n+' หลงทางถามข้าได้ ข้ารู้ว่าร้านไหนอยู่ทางไหน',fish:'ทะเลดาววันนี้คลื่นแรง ระวังอสูรทะเลด้วย พวกมันแกร่งกว่าที่บ้านเจ้าสามเท่า',trader:'นครนี้ขายศาสตราไม่เหมือนนครอื่น อยากรู้ว่าที่ไหนขายอะไร ถามข้าได้',rogue:'ดินแดนประจำธาตุชุบร่างได้ แต่เจ็บนะ เตรียมสมุนไพรไปด้วย',elder:'ปราณที่นี่หนา จงฝึกอย่างระวัง',courier:'ประตูดินแดนลับและสงครามสำนักอยู่ในนครนี้ ข้าบอกเวลาเปิดให้ได้',doctor:'เจ้าดูเหนื่อยนะ ระวังอสูรที่นี่ด้วย',shipw:'ฉีกมิติย่นทางได้ แต่เรือชั้นต่ำต้องฉีกหลายครั้ง',explorer:'เจ้าสำรวจดินแดนใจกลางไปกี่ที่แล้ว ข้าจดไว้ให้ได้',inn:'โรงเตี๊ยมอยู่ไม่ไกล เชิญพักได้',miner:'สายแร่วิญญาณขุดได้ทุก 20 นาที',hunter:'สมบัติซ่อนมีที่ละสองจุด ขุด ฟันเถาวัลย์ หรือเข้าถ้ำ',scholar:'อสูรที่นี่กินแก่นอสูรกันเองตั้งแต่เกิด จึงแกร่งกว่า',flower:'ดอกไม้วิญญาณไหมจ๊ะ หอมนัก',disciple:'สงครามสำนักเปิดสองทุ่มตรง เข้าจากนครนี้ได้เลย'};return L[o.role]||'สวัสดีสหาย'}
 const folkJob=n=>{try{const o=n,p=PM[o.z]||{};const nm=o.n;if(greet&&greet.o===o)greet=null;snd('talk',.4);
  const say2=t=>say(nm+' '+t);
  if(o.role==='lore'){const L=NL.loreList||[];return menu(nm+' เล่าตำนาน',L.map(a=>({t:a[0],d:a[1]})).concat([{t:'ไว้วันหลัง',x:1}]),{ent:x=>{if(x.x){mode='play';mn=null;return say2('ไว้พบกันใหม่สหาย')}say(x.t+' '+x.d)}})}
  if(o.role==='guard'){const L=W.filter(w=>w.z===o.z&&w.npc&&!/^nlf\d+$/.test(w.npc)).map(w=>({w,d:Math.hypot(w.x-S.x,w.y-S.y)})).sort((a,b)=>a.d-b.d).slice(0,40);
   return menu(nm+' บอกทางในนคร '+p.n+' '+L.length+' ที่',L.map(e=>({t:e.w.n+' ทาง'+dirW(e.w)+' '+Math.round(e.d)+' ก้าว',w:e.w})),{ent:x=>{mode='play';mn=null;say(x.w.n+' อยู่ทาง'+dirW(x.w)+' '+Math.round(Math.hypot(x.w.x-S.x,x.w.y-S.y))+' ก้าว')}})}
  if(o.role==='trader'){return menu(nm+' เล่าว่านครไหนขายอะไร',CITIES.map((c,ci)=>({t:c.n+': ศาสตรา '+[0,1,2,3].map(j=>NL.WKT[['sword','saber','spear','halb','staff','hammer','axe','fan','whip','claw','flute','bell','mirror'][(ci*4+j)%13]]).join(' ')+' เครื่องประดับ '+[0,1,2].map(j=>ACSL[ACSK[(ci*2+j)%6]]).join(' ')})),{ent:x=>say(x.t)})}
  if(o.role==='explorer'){const st=S.nl77||{},seen=Object.keys(st.seen||{}).length;return say2('เจ้าเคยไป '+seen+' จาก '+Object.keys(PM).length+' สถานที่ของดินแดนใจกลาง กด Shift V ดูบันทึกการสำรวจ ที่ที่ยังไม่เคยไปเลือกได้จากนายท่าเรือ')}
  if(o.role==='courier'){/* รอบ 108: บอกเฉพาะประตูที่มีจริงในนครนี้ */const hz=(o.hm7&&o.hm7.hz)||o.hz||o.z,g1=W.find(w=>(w.hz||w.z)===hz&&w.npc&&/ผู้เฝ้าประตูดินแดนลับ/.test(w.n)),g2=W.find(w=>(w.hz||w.z)===hz&&w.npc&&/ผู้เฝ้าประตูสงครามสำนัก/.test(w.n));const al=(re)=>{const w=W.find(q=>q.npc&&re.test(q.n)&&PM[q.z]&&PM[q.z].city);return w?PM[w.z].n:''};
   return say2((g1?'ประตูดินแดนลับอยู่ในนครนี้ ทาง'+dirW(g1)+' '+(()=>{try{return window.__MJ54.stat()}catch(e){return 'เปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง'}})()+' ':'นครนี้ไม่มีประตูดินแดนลับ'+(al(/ผู้เฝ้าประตูดินแดนลับ/)?' ใกล้สุดที่'+al(/ผู้เฝ้าประตูดินแดนลับ/)+' ':' '))+(g2?'ประตูสงครามสำนักอยู่ในนครนี้ ทาง'+dirW(g2)+' เปิดสองทุ่มตรงหนึ่งชั่วโมง':'นครนี้ไม่มีประตูสงครามสำนัก'+(al(/ผู้เฝ้าประตูสงครามสำนัก/)?' มีที่'+al(/ผู้เฝ้าประตูสงครามสำนัก/):'')))}
  if(o.role==='rogue'){return NL.temper()}
  if(o.role==='scholar'){const L=NL.loreList||[];const a=L.find(q=>/เก่งกว่า/.test(q[0]));return say2(a?a[1]:'ปราณที่นี่หนาแน่นกว่าทวีปรอบนอกราวสามเท่า')}
  if(o.role==='shipw'){return say2('เรือยอดเยี่ยมข้ามทะเลสู่ทวีปรอบนอก 5 นาที เรือชั้นรองช้ากว่า ฉีกมิติก้อนละ 10 หินสุดยอด ยันต์ย่นทางซื้อหลอมได้ที่เมืองโหวเฟิน เรือแล่นอยู่ลงเรือไม่ได้ กด R บนเรือฟังพิกัดเรือ')}
  if(o.role==='miner'){return say2('ทุกสถานที่ป่าเขามีสายแร่วิญญาณหกจุด กด Enter ขุด ขุดซ้ำได้ทุก 20 นาที ได้แก่นอสูรตามขั้นของที่นั้น'+(()=>{const w=W.find(q=>q.npc==='nlrefine'&&PM[(q.hz||q.z)]);return w?' '+String(w.n).replace(/ \(.*\)$/,'')+' ที่'+PM[w.hz||w.z].n+' รวมห้าก้อนเป็นขั้นถัดไป':''})())}
  if(o.role==='hunter'){return say2('สมบัติซ่อนมีที่ละสองจุด บางจุดต้องขุด บางจุดต้องฟันเถาวัลย์ บางจุดเป็นถ้ำพำนัก สมบัติประจำถิ่นของบอสซื้อไม่ได้ ต้องล่าเอง'+(()=>{const w=W.find(q=>q.npc==='nlbuy'&&PM[(q.hz||q.z)]);return w?' คนรับซื้ออยู่ที่'+PM[w.hz||w.z].n+' ให้หินวิญญาณ':''})())}
  if(o.role==='doctor'){return say2('เลือดเจ้าตอนนี้ '+Math.floor(S.hp).toLocaleString('en-US')+' จาก '+Math.floor(mhp()).toLocaleString('en-US')+' โอสถโลหิตวิหคชาดขายที่ร้านโอสถของดินแดนนี้ ฟื้นมากกว่าโอสถทวีปรอบนอก')}
  if(o.role==='inn'){const e=W.filter(w=>w.z===o.z&&w.bld==='inn').map(w=>({w,d:Math.hypot(w.x-S.x,w.y-S.y)}))[0];return say2(e?'โรงเตี๊ยมอยู่ทาง'+dirW(e.w)+' '+Math.round(e.d)+' ก้าว พักฟื้นเลือดและปราณได้':'นครนี้ไม่มีโรงเตี๊ยม ไปพักที่เมืองดาวสวรรค์ได้')}
  if(o.role==='fish'){return say2('ระหว่างแล่นเรือมีคลื่น แผ่นดินไหว พายุ เรือชน โจรสลัด และซากเรือ อย่างหลังมีของให้เก็บ อย่ากลัวเลย ไม่ทำให้ตาย')}
  if(o.role==='elder'){return say2('ผู้ที่มาจากทวีปรอบนอก จงชุบร่างกายในดินแดนประจำธาตุให้ครบเก้าธาตุ แล้วร่างกายจะแกร่งพอรับปราณที่นี่')}
  if(o.role==='flower'){return say2('ดอกไม้วิญญาณไม่ได้ขายหรอก ข้าปลูกไว้ให้นครสวยงาม ขอให้เจ้าโชคดี')}
  if(o.role==='disciple'){return say2('ข้าฝึกเพื่อสงครามสำนัก ฆ่าอสูรได้แต้ม ฆ่าคนไม่ได้แต้ม ทีมชั้นเดียวกันได้เต็มทุกคน')}
  return say2(folkGreet(o))}catch(e){err('ชาวนคร',e);say('ชาวนครยิ้มให้เจ้า')}};
 const folkTalk=n=>{try{if(typeof NL.talk100==='function')return NL.talk100(n,folkJob)}catch(e){err('ชาวนคร',e)}return folkJob(n)};/* รอบ 104: บทพูดใหม่ ท่าทีตามขั้นพลัง ข่าวลือ ทวีปรอบนอก ส่วนความรู้เฉพาะงานเดิมอยู่ในข้อขอความรู้ */
 FTY.forEach(t=>{NPC7[t]=folkTalk});
 /* คู่มือดินแดนใจกลาง (กด U หรือเมนูคู่มือ) */
 try{GUIDE.nl80=()=>[
  {t:'1 ไปอย่างไร: ขึ้นเรือเหาะของเจ้า นั่งหางเสือ เลือกเดินทางไกล เลือกดินแดนใจกลาง เรือยอดเยี่ยม 5 นาที รองลงมา 6 8 10 นาที ไปได้ด้วยเรือเท่านั้น วาร์ปไม่ได้'},
  {t:'2 ระหว่างเดินทาง: เรือแล่นจริง กด R บนเรือฟังพิกัด ทิศ และเวลาที่เหลือ ลงเรือไม่ได้จนกว่าเรือจอด Shift V ฟังสถานะ ฉีกมิติย่นทาง (ก้อนละ 10 หินสุดยอด) หรือใช้ยันต์ย่นทาง'},
  {t:'3 เหตุการณ์ระหว่างแล่น: คลื่น แผ่นดินไหว พายุ เรือชน โจรสลัด ซากเรือ ไม่ทำให้ตาย โจรสลัดและซากเรือมีของ'},
  {t:'4 นคร 10 แห่ง: แต่ละนครมีร้านขายของต่างกัน ร้านศาสตรา 4 ถึง 5 ชนิด ร้านเกราะกับเครื่องประดับ 3 ช่อง ร้านโอสถ ตลาดมืด ช่างหลอมศาสตรา ประตูดินแดนลับ ประตูสงครามสำนัก นายท่าเรือ และชาวนครนครละ 80 คน ถามยามเรื่องทางได้'},
  {t:'5 สถานที่ป่าเขา 50 แห่ง ขั้นละหนึ่งที่: อสูรเก่งกว่าทวีปรอบนอก 3 เท่า แต้มฝึกฝน 3 เท่า มีบอสประจำถิ่น สมุนไพรประจำถิ่น สายแร่ 6 จุด สมบัติซ่อน 2 จุด จุดชมวิว และภารกิจ 4 อย่าง คุยกับนายท่าเรือของที่นั้น'},
  {t:'6 ของหายาก: สมุนไพรประจำถิ่นขึ้นที่เดียว สมบัติบอสซื้อไม่ได้ เอาไปหลอมศาสตรา 13 ชนิด เกราะ และเครื่องประดับวิหคชาดที่โรงหลอม 5 นคร ปรุงยาที่โรงปรุง คนรับซื้อสมบัติที่เมืองกบฏมาร โรงกลั่นแก่นอสูรที่เมืองวิญญาณหลอม'},
  {t:'7 ดินแดนประจำธาตุ 9 แห่ง: ยืนในนั้นร่างกายถูกชุบทุก 30 วินาที ขึ้นขั้นใช้สมุนไพรประจำถิ่น 1 ต้น ธาตุละ 100 ขั้น ค่าติดตัวถาวร ดูได้ที่นายท่าหรือ Shift V'},
  {t:'8 ตาย: ฟื้นที่นครใกล้สุดบนแผ่นดินเดียวกัน ทะเลกับทวีปแยกกัน'},
  {t:'9 กลับทวีปรอบนอก: ขึ้นเรือ เลือกเดินทางไกล เลือกกลับทวีปรอบนอก'},
  {t:'10 ตำนาน: วิหคชาดจูเชว่ ทะเลดาวกระจาย ม่านฟ้ากั้น ขนเก้าธาตุ ฟังได้จากนายท่าเรือ นักเล่าตำนานในนคร หรือ Shift V'}]}catch(e){err('คู่มือ',e)}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{CITIES.forEach(p=>{const n=W.filter(w=>((w.hm7&&w.hm7.hz)||w.z)===p.id&&w.npc).length;/* รอบ 107: นับตามบ้านของแต่ละคน คนที่ออกไปล่าอสูรนอกเมืองยังเป็นชาวนครนี้ */if(n<80)is.push('ชาวนคร: '+p.n+' มีคน '+n+' ไม่ถึง 80');if(!W.some(w=>w.z===p.id&&w.npc==='forge22'))is.push('ช่างหลอม: ไม่มีที่ '+p.n)});
   FOLKS.forEach(o=>{const q=zoneAt(o.x,o.y);if(!q||q.id!==o.z)is.push('ชาวนคร: '+o.n+' หลุดเขต')});if(typeof GUIDE.nl80!=='function')is.push('คู่มือดินแดนใจกลาง: หาย');
   for(let t=0;t<5;t++)['saber','mirror'].forEach(k=>{if(!I['nlw'+t+'a'+WKC[k]])is.push('อาวุธหลากชนิด: ไม่มี '+k+t)})}catch(e){is.push('รอบ 80: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'เรือแล่นจริง อาวุธ 13 ชนิด ของแดนใหม่ทุกร้าน ชาวนครนครละ 80 คน คู่มือดินแดนใจกลาง',b:[
  'เรือเดินทางแล่นจริง พิกัดเรือเปลี่ยนตลอดทาง กด R บนเรือฟังพิกัด ทิศ และเวลาที่เหลือ เรือแล่นอยู่ลงเรือไม่ได้ทุกทาง',
  'อาวุธ 13 ชนิด กระบี่ ดาบ ทวน ง้าว กระบอง ค้อน ขวาน พัด แส้ กรงเล็บ ขลุ่ย ระฆัง กระจก แต่ละชนิดมีเสียงฟัน สวม ถอด เก็บ และเหยียบของตัวเอง คนรอบตัวได้ยินเสียงเดียวกัน',
  'ร้านในดินแดนใจกลางขายของแดนใหม่ที่ทวีปรอบนอกไม่มี ศาสตรา เกราะ เครื่องประดับ 6 ช่อง โอสถ และแก่นอสูร แต่ละนครขายชนิดต่างกัน ยังมีของทวีปรอบนอกบางส่วน',
  'เครื่องประดับวิหคชาดชั้นสูงหลอมที่โรงหลอม ซื้อไม่ได้ ช่างหลอมศาสตราอยู่ทุกนคร หลอม ย้ายความเข้ม ขายคืน ห้องหลอมในบ้านและในเรือย้ายความเข้มได้แล้ว',
  'ชาวนครนครละ 80 คน เดินไปทำงานของตัวเอง เดินมาทักทาย คุยแล้วได้ความรู้ ยามบอกทาง พ่อค้าบอกว่านครไหนขายอะไร',
  'คู่มือดินแดนใจกลาง กด U เลือก ดินแดนใจกลาง']})}catch(e){err('ข่าว 80',e)}
 /* ---------- รอบที่ 81 (14 พ.ย.): ปิดงานค้างรอบ 80 ----------
    1) ค่าชุบร่างกาย S.tp77 อยู่ในตัวเลือกเซฟข้ามเครื่อง (ค่าที่ไม่ลด) ตัวนับของมีค่าของสำรอง และการคืนเฉพาะค่าที่ลดลงใน F8 (แก้ในตัวเลือกเซฟเดิม) + ตัวเฝ้าห้ามลดระหว่างเล่น
    2) แขกบนเรือรู้ว่าเรือแล่น (เจ้าของส่งเรือเป็นแบบกำลังบิน F: ทางช่อง sb) ลงเรือไม่ได้ กด R ฟังพิกัดเรือ ขึ้นเรือที่กำลังแล่นไม่ได้
    3) ผู้เล่นอื่นในเขตที่เรือแล่นผ่านได้ยินเรือบินผ่าน (ระบบเรือบิน F: เดิม)
    4) เดินทางไกลแบบเดิมในทวีปรอบนอก รีเฟรชกลางทางแล้วเดินทางต่อ (S.trv80)
    5) ชาวนครเดินตามเวลาเดียวกันทุกเครื่อง เสียงเท้าบอกทิศ (window.__KNPOS)
    6) ร้านศาสตราทวีปรอบนอกมีอาวุธหลายชนิด */
 /* 2-3 ส่งเรือที่กำลังแล่น */
 T(800,()=>{try{const SH=window.__SHIP;if(!SH||typeof SH.pub!=='function'||SH.pub._r81)return;const op=SH.pub;const f=function(){if(moving()&&S.shp&&!S.gst){const a=shipAt();if(a){const z=zoneAt(a.x,a.y),zi=z&&!z.inn&&!/^(bd_|ps_)/.test(z.id)?z.id:'sky';const t=SH.tOf?SH.tOf(S.shp.id):1;return[t||1,a.x,a.y,('F:'+zi).slice(0,20),3,999]}}return op.apply(this,arguments)};f._r81=1;SH.pub=f}catch(e){err('ส่งเรือแล่น',e)}});
 /* 4 เดินทางไกลแบบเดิมต่อหลังรีเฟรช */
 T(4500,()=>{try{const v=S.trv80;if(!v||S.voy77)return;if(!v.e||!I[v.id]||!S.shp||S.shp.id!==v.id||!Number.isFinite(v.end)){delete S.trv80;return}const now=Date.now(),left=Math.max(1500,v.end-now);
   window.__SHMOV={fx:Number.isFinite(v.fx)?v.fx:S.shp.x,fy:Number.isFinite(v.fy)?v.fy:S.shp.y,tx:v.e.x,ty:v.e.y,t0:v.t0,end:now+left,n:v.e.t};
   if(window.__SHRES&&window.__SHRES(v.id,v.e,left)){NL.res81=(NL.res81||0)+1;say('เรือเหาะเดินทางต่อไปยัง '+v.e.t+' อีก '+tvS(Math.ceil(left/1000))+' ถึง')}else delete S.trv80}catch(e){err('เดินทางต่อ',e)}});
 /* 1 ตัวเฝ้าค่าชุบร่างกายห้ามลดระหว่างเล่น */
 {const MX={};setInterval(()=>{try{const o=S.tp77;if(!o||typeof o!=='object')return;let fix=0;Object.keys(o).forEach(e=>{const q=o[e];if(!q||typeof q!=='object')return;const l=Math.floor(+q.l||0);if(MX[e]!=null&&l<MX[e]){q.l=MX[e];fix++}else MX[e]=Math.max(MX[e]||0,l)});
   if(fix){try{bugLog('ชุบร่างกาย','ขั้นชุบร่างกายลดลงเอง คืนค่าแล้ว',JSON.stringify(MX))}catch(e){}sv()}}catch(e){NL.err++}},2000)}
 /* 6 ร้านศาสตราทวีปรอบนอก: เพิ่มอาวุธชนิดอื่นที่ค่าเท่ากัน ร้านละ 3 ชนิด หมุนเวียนจนครบ */
 try{const keys=Object.keys(SH9).filter(k=>/smith/.test(k)&&!/^nlx_/.test(k)&&SH9[k]&&Array.isArray(SH9[k].list));let si=0;
  keys.forEach(k=>{const L=SH9[k].list,add=[];const kinds=[0,1,2].map(j=>WKN[2+((si*3+j)%11)]);si++;
   L.forEach(id=>{const d=I[id];if(!d||d.u!=='eq'||/_k[a-z]{2}$/.test(id))return;const base=kindOf(id);kinds.forEach(a=>{if(a[0]===base)return;const nid=id+'_k'+a[2];if(!I[nid]){const bw=WKT[base]||'',nm=bw&&d.n.startsWith(bw)?a[1]+d.n.slice(bw.length):a[1]+d.n;/* รอบ 288 (B288-01): เปลี่ยนคำบอกชนิดของต้นแบบทุกชนิด เดิมเปลี่ยนเฉพาะกระบี่กับดาบ ต้นแบบที่เป็นพัดหรือทวนจึงได้ชื่อ แส้พัดอัสนีทองคำ ระฆังทวนวิญญาณทลายสวรรค์ */I[nid]=Object.assign({},d,{n:nm,wk:a[0]});if(LV[id]!=null)LV[nid]=LV[id];if(IDESC[id]){const o9=String(IDESC[id]);IDESC[nid]=bw&&o9.includes(bw)?((o9.match(/ซื้อที่ร้าน[^ ]*?(?=หรือ| |$)/)||[''])[0]||'ศาสตราจากร้านศาสตราทวีปรอบนอก'):o9}/* คำอธิบายที่พูดถึงอาวุธต้นแบบ เก็บเฉพาะที่บอกว่าซื้อที่ร้านไหน (สูตรตีเองและโรงประมูลเป็นของต้นแบบเท่านั้น) */if(SELLP[id])SELLP[nid]=SELLP[id];if(MUSE[id])MUSE[nid]=MUSE[id]}if(!L.includes(nid)&&!add.includes(nid))add.push(nid)})});
   L.push(...add);try{if(typeof SHOP!=='undefined'&&Array.isArray(SHOP[k]))add.forEach(id=>{if(!SHOP[k].includes(id))SHOP[k].push(id)})}catch(e){}})}catch(e){err('อาวุธทวีปรอบนอก',e)}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!(window.__SHIP&&window.__SHIP.pub&&window.__SHIP.pub._r81))is.push('รอบ 81: ตัวส่งเรือแล่นไม่ทำงาน');if(typeof window.__SHRES!=='function')is.push('รอบ 81: ตัวเดินทางต่อหาย');if(typeof window.__GSTMOV!=='function')is.push('รอบ 81: แขกไม่รู้ว่าเรือแล่น');
   if(!Object.keys(I).some(k=>/_ksp$/.test(k)))is.push('รอบ 81: ร้านทวีปรอบนอกไม่มีอาวุธหลายชนิด')}catch(e){is.push('รอบ 81: ตัวตรวจพัง')}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'แขกบนเรือ เรือแล่นผ่าน เดินทางต่อหลังรีเฟรช ร้านศาสตราทวีปรอบนอกมีหลายชนิด',b:[
  'แขกบนเรือรู้ว่าเรือกำลังแล่น ลงเรือไม่ได้ กด R ฟังพิกัดเรือ เรือที่กำลังแล่นขึ้นไม่ได้',
  'ผู้เล่นในเขตที่เรือแล่นผ่านได้ยินเรือบินผ่าน',
  'เดินทางไกลด้วยเรือในทวีปรอบนอก รีเฟรชกลางทางแล้วเรือเดินทางต่อ',
  'ร้านศาสตราทวีปรอบนอกมีทวน ง้าว กระบอง ค้อน ขวาน พัด แส้ กรงเล็บ ขลุ่ย ระฆัง กระจก ค่าเท่ากับกระบี่ขั้นเดียวกัน แต่ละร้านขายชนิดต่างกัน',
  'ชาวนครเดินตรงกันทุกเครื่อง เสียงเท้าบอกทิศ','ขั้นชุบร่างกายธาตุกันหายเมื่อเปลี่ยนเครื่อง']})}catch(e){err('ข่าว 81',e)}
 /* ---------- รอบที่ 82 (14 พ.ย.) ส่วนที่ 1: พื้นนคร อาคารเป็นห้องปิด ชื่อพื้นตรงพื้นจริง ผลพิเศษอาวุธ 13 ชนิด ----------
    พื้นนครทุกแห่งเป็นถนนหินปูพื้น (เสียงหินชุดเดียวกับลานหินของทวีปรอบนอก) ข้างในอาคารเป็นพื้นของอาคารนั้น
    อาวุธทุกชนิดพลังโจมตีเท่ากันในขั้นเดียวกัน ต่างกันที่ทักษะประจำอาวุธ (ผลพิเศษ) ที่ทำงานจริงตอนตี ตามแนวของนิยาย
    (กระบี่คมเร็ว ดาบหนัก ทวนแทงทะลุ ง้าวกวาด กระบองทุบมึน ค้อนทุบเกราะ ขวานเลือดไหล พัดลมปราณ แส้ฟาดซ้ำ กรงเล็บฉีกเร็ว ขลุ่ยเสียงลดพลัง ระฆังคุ้มกาย กระจกสะท้อน) */
 /* ชื่อพื้นในดินแดนใจกลาง: ใช้ชื่อพื้นของที่นี่เอง ไม่ใช่ชื่อพื้นของทวีปรอบนอก */
 const NLSN={f:'หญ้าป่า',b:'ใบไม้และรากไม้',w:'ทางกรวด',k:'พื้นหิน',m:'ทางกรวดหิน',g:'ทางหญ้า',mud:'โคลน',sand:'ทราย',stone:'ลานหิน'};
 window.__NLSN=(sf,z)=>{try{if(!z||!(z.nl77||z.sr82))return'';if(typeof sf==='string'&&/[฀-๿]/.test(sf))return sf;return NLSN[sf]||''}catch(e){return''}};
 /* อาคาร: ย้ายคนประจำอาคารเข้าห้องปิด ประตูอยู่ตรงที่เดิม */
 try{(window.__BLD82||[]).forEach(b=>{const city='nlc_'+b[0],w=W.find(q=>q.z===city&&q.npc===b[2]);if(!w){err('อาคาร',new Error('ไม่พบ '+b[2]+' ใน '+city));return}
   const R=b.r,c=PM[city]||{},rn=b[3]+' '+(c.n||''),ox=w.x,oy=w.y;w.z=b.room;w.x=R[0]+20;w.y=R[1]+6;
   addW({z:city,n:'ประตู'+rn+' (ถึงแล้วกด Enter เข้าไปข้างใน)',x:ox,y:oy,go:{x:R[0]+20,y:R[1]+16},bld:b[1]});
   addW({z:b.room,n:'ประตูออกสู่'+(c.n||'นคร')+' (ถึงแล้วกด Enter)',x:R[0]+20,y:R[1]+18,go:{x:ox,y:oy+1}});
   addW({z:b.room,n:b[5]+' ใน'+rn,x:R[0]+8,y:R[1]+4,lm:b[5]+' ของ'+rn})})}catch(e){err('อาคาร',e)}
 /* ผลพิเศษอาวุธ */
 const WEF={sword:['อาวุธคมสองด้าน เบา ยาว ปลายแหลม เน้นความเร็วและความแม่นยำ ผู้ฝึกตนนิยมที่สุด','เพลงกระบี่ปลายคม','โอกาส 15 เปอร์เซ็นต์ ฟันเข้าจุดตาย ความเสียหายเพิ่ม 80 เปอร์เซ็นต์'],
  saber:['อาวุธคมด้านเดียว สันหนา ฟันหนักหน่วง','ดาบผ่าศิลา','โอกาส 20 เปอร์เซ็นต์ ฟันหนักเพิ่มอีก 60 เปอร์เซ็นต์'+hvTxt('saber')],
  spear:['อาวุธด้ามยาว ปลายเป็นหัวหอก แทงไกลกว่าอาวุธสั้น','ทวนทะลวงแถว','ทุกครั้งที่แทง ปลายทวนทะลุไปโดนอสูรตัวที่อยู่ถัดไปในระยะ 2 ก้าว 50 เปอร์เซ็นต์'],
  halb:['อาวุธด้ามยาว ใบมีดกว้างคล้ายจันทร์เสี้ยว กวาดเป็นวง','ง้าวกวาดพันทัพ','ใบง้าวกวาดเป็นวงทุกครั้งที่ฟัน'+hvTxt('halb')],
  staff:['อาวุธไม้หรือเหล็กกลมยาว ไม่มีคม ทุบให้สะเทือน','กระบองสะท้านวิญญาณ','โอกาส 12 เปอร์เซ็นต์ ทุบจนอสูรมึน 1.5 วินาที (บอส 0.5 วินาที) อสูรที่มึนโจมตีไม่ได้'+hvTxt('staff')],
  hammer:['อาวุธหัวหนัก ทุบทะลวงเกราะ','ค้อนทลายเกราะ','ทุกครั้งที่ทุบ เกราะอสูรแตก 5 วินาที ระหว่างนั้นอสูรตัวนั้นโดนตีแรงขึ้น 15 เปอร์เซ็นต์'+hvTxt('hammer')],
  axe:['อาวุธใบหนัก ฟันลึกเป็นแผลใหญ่','ขวานโลหิตไหล','ทุกครั้งที่ฟัน แผลเลือดไหล 3 วินาที เสียเลือดวินาทีละ 12 เปอร์เซ็นต์ของแรงฟันนั้น'+hvTxt('axe')],
  fan:['พัดศาสตรา กางเป็นใบมีด หุบเป็นกระบอง โบกเป็นลมปราณ','พัดลมปราณคืน','ทุกครั้งที่ตี ดึงปราณกลับคืน 1.5 เปอร์เซ็นต์ของปราณสูงสุด'],
  whip:['อาวุธอ่อน ยาว ฟาดได้ไกล หวดเร็ว','แส้ฟาดสองจังหวะ','โอกาส 25 เปอร์เซ็นต์ ฟาดซ้ำทันทีอีก 60 เปอร์เซ็นต์'],
  claw:['อาวุธสวมมือ เล็บเหล็กแหลมคม ใช้ระยะประชิด','กรงเล็บฉีกเร็ว','โอกาส 30 เปอร์เซ็นต์ ฉีกซ้ำเร็วอีก 45 เปอร์เซ็นต์'],
  flute:['ขลุ่ยศาสตรา ตีได้ เป่าได้ เสียงขลุ่ยรบกวนลมปราณของศัตรู','เสียงขลุ่ยสะกดพลัง','ทุกครั้งที่ตี อสูรตัวนั้นอ่อนแรงลง 5 วินาที ตีเจ้าเบาลง 15 เปอร์เซ็นต์'],
  bell:['ระฆังศาสตรา ฟาดด้วยตัวระฆัง เสียงระฆังคุ้มกาย','ระฆังคุ้มวิญญาณ','ตลอดเวลาที่ถืออยู่ โดนอสูรตีเบาลง 10 เปอร์เซ็นต์'],
  mirror:['กระจกวิเศษ ใช้แสงเป็นอาวุธ และสะท้อนพลังศัตรู','กระจกสะท้อนพลัง','ตลอดเวลาที่ถืออยู่ อสูรที่ตีเจ้าโดนสะท้อนกลับ 15 เปอร์เซ็นต์ของแรงที่ตี']};
 NL.WEF=WEF;
 const WFX={sword:[['ring',.45,0]],saber:[['thud_m',.45,0]],spear:[['swish',.45,0]],halb:[['twirl',.45,0]],staff:[['thud_s',.5,0]],hammer:[['thud_b',.45,0]],axe:[['Chop',.4,0]],fan:[['cast_air',.35,0]],whip:[['hit_leather',.45,0]],claw:[['KnifeSlice1',.45,0]],flute:[['whistle',.4,0]],bell:[['ring',.3,0]],mirror:[['blink',.4,0]]};
 Object.keys(WFX).forEach(k=>ACTA('wf'+WKC[k],WFX[k],'ทักษะอาวุธ'+WKT[k]));
 const wfT={};const wfx=k=>{const now=Date.now();if(now-(wfT[k]||0)<250)return;wfT[k]=now;fx('wf'+WKC[k])};
 const XS={n:0,ok:0};NL.WXS=XS;
 const xhit=(m,k,f)=>{try{if(!m||m.dead||!(m.hp>0))return 0;const d=hitMon(m,k,f);if(d>0)XS.n++;return d}catch(e){return 0}};
 const killIf=m=>{try{if(m&&!m.dead&&m.hp<=0)kill(m)}catch(e){}};
 const BLD=new Set();
 window.__WFX=(t,d,k)=>{if(!S.wpn||!I[S.wpn]||!t||!(d>0))return;const kd=kindOf(S.wpn),now=Date.now(),r=Math.random();XS.ok++;if(HVW[kd])XS.hok=(XS.hok|0)+1;
  if(kd==='sword'){if(r<.15){xhit(t,k,.8);wfx(kd)}}
  else if(kd==='saber'){if(r<.2){xhit(t,k,.6);wfx(kd)}}
  else if(kd==='spear'){const o=MS.filter(q=>q!==t&&!q.dead&&q.hp>0&&q.z===t.z&&Math.hypot(q.x-t.x,q.y-t.y)<=2).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))[0];if(o){xhit(o,k,.5);killIf(o);wfx(kd)}}
  else if(kd==='staff'){if(r<.12&&t.hp>0){t.stun=now+(bossK9(t.k)?500:1500);wfx(kd)}}
  else if(kd==='hammer'){t.brk=now+5000;if(r<.3)wfx(kd)}
  else if(kd==='axe'){t.bl={end:now+3000,d:Math.max(1,Math.round(d*.12)),nx:now+1000};BLD.add(t);if(r<.3)wfx(kd)}
  else if(kd==='fan'){try{const mq=mqi();S.qi=Math.min(mq,(+S.qi||0)+mq*.015)}catch(e){}if(r<.25)wfx(kd)}
  else if(kd==='whip'){if(r<.25){xhit(t,k,.6);wfx(kd)}}
  else if(kd==='claw'){if(r<.3){xhit(t,k,.45);wfx(kd)}}
  else if(kd==='flute'){t.wk=now+5000;if(r<.3)wfx(kd)}
  /* รอบ 158: อาวุธหนัก แรงกระแทกรอบตัวเจ้า โดนอสูรที่ใกล้ที่สุดก่อน */
  const hv=HVW[kd];if(hv){const R=hvRad(hv),L=MS.filter(q=>q!==t&&!q.dead&&q.hp>0&&q.z===t.z&&Math.hypot(q.x-S.x,q.y-S.y)<=R).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y)).slice(0,hv.n);
   L.forEach(q=>{xhit(q,k,hv.p);killIf(q)});XS.hv=(XS.hv||0)+1;if(L.length){XS.hvn=(XS.hvn||0)+L.length;wfx(kd)}}};
 const bossK9=k=>{try{return BOSSES.includes(k)||!!BOSSREQ[k]}catch(e){return false}};
 /* รอบ 158: ตัวตรวจอาวุธหนัก (ทุก 4 วินาที) */
 CHK.push(()=>{const o=[];try{Object.keys(HVW).forEach(k=>{const h=HVW[k];if(!WEF[k])o.push('อาวุธหนัก: ชนิด '+k+' ไม่มีในตารางอาวุธ');if(!(h.a>1&&h.a<=2&&h.r>1&&h.r<=2&&h.b>0&&h.f>=0&&h.p>0&&h.p<=1&&Number.isInteger(h.n)&&h.n>=1&&h.n<=12))o.push('อาวุธหนัก: ค่าของ '+k+' ผิด')});
   const h=hvW(),r=effRng({basic:1});if(!(Number.isFinite(r)&&r>=1.5&&r<=45*2))o.push('อาวุธหนัก: ระยะตีพื้นฐานผิดปกติ');if(h&&!(hvRad(h)>0&&hvRad(h)<=60))o.push('อาวุธหนัก: รัศมีแรงกระแทกผิดปกติ');if(!Number.isFinite(gearAtk()))o.push('อาวุธหนัก: พลังโจมตีอาวุธคำนวณผิด');
   if((XS.hok|0)>20&&h&&!XS.hv)/* รอบ 255 (B255-04): นับเฉพาะครั้งที่ตีด้วยอาวุธหนัก เดิมนับทุกอาวุธ ถืออาวุธเบาตีมาก่อนแล้วเปลี่ยนเป็นอาวุธหนักจึงแจ้งผิด */o.push('อาวุธหนัก: ถืออาวุธหนักตีไปหลายครั้งแต่แรงกระแทกไม่ทำงาน')}catch(e){o.push('อาวุธหนัก: ตัวตรวจพัง '+e.message)}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{[['ค้อนทดสอบ','hammer'],['ขวานทดสอบ','axe'],['ง้าวทดสอบ','halb'],['กระบองทดสอบ','staff'],['ดาบทดสอบ','saber']].forEach(([n,k])=>{let w='sword';for(const a of WRX)if(a[1].test(n)){w=a[0];break}if(w!==k||!HVW[w])is.push('อาวุธหนัก: แยกชนิด '+n+' ผิด')});if(!/อาวุธหนัก/.test(WEF.hammer[2]))is.push('อาวุธหนัก: คำอธิบายค้อนไม่บอกผลอาวุธหนัก')}catch(e){is.push('อาวุธหนัก: ตัวตรวจตอนเริ่มพัง '+e.message)}});
 setInterval(()=>{try{const now=Date.now();BLD.forEach(m=>{const b=m.bl;if(!b||m.dead||!(m.hp>0)||now>b.end){if(m.bl)delete m.bl;BLD.delete(m);return}if(now<b.nx)return;b.nx+=1000;m.hp-=b.d;try{if(m.sbid||m.pws||BOSSREQ[m.k]||BOSSES.includes(m.k))BSH.note(m,b.d)}catch(e){}XS.n++;/* รอบ 199: เลือดไหลนับเป็นความเสียหายของเรา (เดิมบอสก็ไม่นับ เลือดบอสในเครื่องคนอื่นจึงไม่ลดตาม) */if(m.hp<=0){BLD.delete(m);delete m.bl;killIf(m)}})}catch(e){NL.err++}},250);
 {const ot=window.__TPO;window.__TPO=m=>{let v=1;try{v=ot?ot(m):1;if(m&&m.brk>Date.now())v*=1.15}catch(e){}return v}}
 {const oh=hard36;hard36=function(m){let r=oh.apply(this,arguments);try{if(Number.isFinite(r)&&r>0){const now=Date.now(),kd=S.wpn&&I[S.wpn]?kindOf(S.wpn):'';if(m&&m.wk>now)r*=.85;if(kd==='bell')r*=.9;r=Math.max(1,Math.round(r));
   if(kd==='mirror'&&m&&!m.dead&&m.hp>0&&!m.pv){const A0=Math.max(1,atk());xhit(m,{m:1,n:'กระจกสะท้อน'},Math.max(.01,r*.15/A0));if(m.hp<=0)setTimeout(()=>killIf(m),0);wfx('mirror')}}}catch(e){}return r}}
 /* คำอธิบายอาวุธทุกชิ้นให้ตรงชนิด */
 const wdesc=()=>{let n=0;Object.keys(I).forEach(id=>{const d=I[id];if(!d||d.u!=='eq')return;const kd=kindOf(id),e=WEF[kd];if(!e)return;const old=IDESC[id]&&!/^ศาสตราชนิด/.test(String(IDESC[id]))?String(IDESC[id]):'';
  const keep=old&&!(kd!=='sword'&&/กระบี่/.test(old))&&!(kd!=='saber'&&/ดาบ/.test(old))?' '+old:'';IDESC[id]='ศาสตราชนิด'+WKT[kd]+': '+e[0]+' ทักษะประจำอาวุธ '+e[1]+': '+e[2]+' พลังโจมตี +'+(+d.atk||0).toLocaleString('en-US')+keep;n++});return n};
 NL.wdesc=wdesc;T(2500,()=>{try{NL.wdn=wdesc()}catch(e){err('คำอธิบายอาวุธ',e)}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{(window.__BLD82||[]).forEach(b=>{if(!W.some(w=>w.z===b.room&&w.npc===b[2]))is.push('อาคาร: '+b.room+' ไม่มีคนประจำ');if(!W.some(w=>w.z==='nlc_'+b[0]&&w.go&&w.bld===b[1]))is.push('อาคาร: '+b.room+' ไม่มีประตู')});
   Object.keys(WFX).forEach(k=>{if(!ACT['wf'+WKC[k]])is.push('ทักษะอาวุธ: ไม่มีเสียง '+k)});if(typeof window.__WFX!=='function')is.push('ทักษะอาวุธ: ไม่ทำงาน')}catch(e){is.push('รอบ 82: ตัวตรวจพัง '+e.message)}});
 /* ---------- รอบที่ 82 ส่วนที่ 2: ดินแดนลับโบราณ 5 แห่ง (คัมภีร์วิถีเซียน) ----------
    แดนต้องห้ามสีเลือด (สนามทดสอบของสำนักแคว้นเยว่ เก็บสมุนไพรยาสร้างฐาน) หุบเขามารร่วง (ที่มารโบราณร่วงลงมา) ตำหนักซวีเทียน (ทะเลดาวกระจาย กระถางซวีเทียนและเพลิงเย็น)
    ภูเขาคุนอู๋ (ผนึกมารโบราณ) สมรภูมิเทพมารโบราณ แต่ละแห่งมี 3 แดน แดนนอก อสูร 1.5 เท่า แดนกลาง 2.5 เท่า บอส 3 เท่า แดนใน 4 เท่า บอส 5 เท่าของมาตรฐานขั้นเดียวกัน
    บอสโลกภายนอก 1 เท่า บอสดินแดนใจกลาง 3 เท่า ฉะนั้นบอสแดนในเก่งกว่าทุกบอสข้างนอก ของในแดนลึกแพงกว่า หายากกว่า ซื้อไม่ได้
    เปิดพร้อมดินแดนลับเดิม (window.__MJ54.open) ฆ่ากันได้ตลอดเหมือนดินแดนลับ (กฎหมวด 21) ปิดแล้วถูกส่งออก ประตูอยู่ข้างประตูดินแดนลับทุกแห่ง */
 const SRN=[[1,'แดนต้องห้ามสีเลือด',0,9,'ดินแดงชุ่มโลหิต','mud',['ป่าหญ้าโลหิต','บึงโลหิตต้องห้าม','ศาลาสำนักเยว่ร้าง']],[2,'หุบเขามารร่วง',10,19,'หินดำไอมาร','stone',['หน้าผามารร่วง','ธารน้ำดำ','ซากวิหารมาร']],
  [3,'ตำหนักซวีเทียน',20,29,'พื้นน้ำแข็งตำหนักซวีเทียน','snow',['ลานน้ำแข็งหน้าตำหนัก','ระเบียงเพลิงเย็น','หอเก็บสมบัติร้าง']],[4,'ภูเขาคุนอู๋',30,39,'หินภูเขาคุนอู๋','gravel',['เชิงเขาคุนอู๋','ศิลาจารึกผนึก','ถ้ำผนึกมาร']],[5,'สมรภูมิเทพมารโบราณ',40,49,'ทรายเถ้าสมรภูมิ','sand',['ทุ่งซากศพเทพ','ธงศึกที่ขาดวิ่น','แท่นบัญชาการเทพ']],
  [6,'สุสานจูเชว่',50,59,'พื้นศิลาชาดสุสานจูเชว่','stone',['ระเบียงวิหคชาด','ห้องโลงศิลา','แท่นผลึกดาวบำเพ็ญ']]];/* รอบ 85: สุสานจูเชว่ เข้าได้ทางประตูผนึกเขาจูเชว่ (nl59) เฉพาะผู้ผ่านทัณฑ์หลอมความว่างเปล่า เปิดตลอด ไม่ขึ้นกับรอบดินแดนลับ */
 const TNM9={a:'แดนนอก',b:'แดนกลาง',c:'แดนใน'},TSZ={a:400,b:300,c:200},TOF={a:0,b:450,c:800},TCNT={a:50,b:35,c:20};
 const SRZ={};NL.SRZ=SRZ;
 try{if(AU.FSURF)SRN.forEach(r=>{AU.FSURF[r[4]]={set:r[5],r:1,g:.58}})}catch(e){}
 SRN.forEach(r=>{const t=r[0],X0=12000+(t-1)*1500,Y0=15000;['a','b','c'].forEach(tr=>{const s=TSZ[tr],x=X0+TOF[tr],id='sr'+t+tr;
   if(Z.some(z=>z.id!==id&&!(z.r[2]<x||z.r[0]>x+s||z.r[3]<Y0||z.r[1]>Y0+s))){err('ดินแดนลับโบราณ',new Error('พื้นที่ทับ '+id));return}
   const z={id,n:t===6?r[1]+' '+r[6]['abc'.indexOf(tr)]:'ดินแดนลับ'+r[1]+' '+TNM9[tr],r:[x,Y0,x+s,Y0+s],b:.4,min:r[2],sr82:t,tier:tr};if(!Z.some(q=>q.id===id))Z.push(z);SRZ[id]=z;
   FZ77[id]=r[4];try{if(AU.ZBED)AU.ZBED[id]=({1:['r_lp_windwood_1',.11,0],2:['r_lp_deephum_1',.11,0],3:['r_lp_windblow_1',.12,0],5:['r_lp_graveyard_1',.12,0],6:['r_lp_graveyard_1',.1,0]})[t]||(tr==='c'?['r_lp_windhigh_1',.12,0]:['r_lp_windforest_1',.1,0])}catch(e){}
   try{if(AU.SCN)AU.SCN[id]=t===3?[['coldwind',.35],['iceshat',.2],['crow',.15]]:t===5?[['crackle',.3],['gong',.1],['crow',.3]]:[['crow',.35],['wings',.25],['leaves',.2]]}catch(e){}
   try{const AP=window.__AMBP;if(AP)AP[id]=Object.assign({},AP.ew2||AP.re||{})}catch(e){}});});
 const zr=id=>SRZ[id]&&SRZ[id].r;const LEGOK6=id=>(window.__STO84||[]).some(c=>c[0]===id);
 SRN.forEach(r=>{const t=r[0],A=zr('sr'+t+'a'),B=zr('sr'+t+'b'),C=zr('sr'+t+'c');if(!A||!B||!C)return;
  const put=(z,o)=>{W.push(Object.assign({z},o))};
  const ea=[A[0]+200,A[1]+380],eb=[B[0]+150,B[1]+285],ec=[C[0]+100,C[1]+190];SRZ['sr'+t+'a'].ent=ea;SRZ['sr'+t+'b'].ent=eb;SRZ['sr'+t+'c'].ent=ec;
  put('sr'+t+'a',{n:'ประตูมิติทางออก ออกจากดินแดนลับ'+r[1]+' (ถึงแล้วกด Enter)',x:ea[0],y:ea[1]+3,sr82:'out'});
  put('sr'+t+'a',{n:'ประตูสู่'+r[1]+' แดนกลาง อันตรายกว่า (ถึงแล้วกด Enter)',x:A[0]+200,y:A[1]+20,sr82:'go',to:'sr'+t+'b'});
  put('sr'+t+'b',{n:'ประตูกลับแดนนอก (ถึงแล้วกด Enter)',x:eb[0],y:eb[1]+3,sr82:'go',to:'sr'+t+'a',bk:1});
  put('sr'+t+'b',{n:'ประตูสู่'+r[1]+' แดนใน อันตรายที่สุด (ถึงแล้วกด Enter)',x:B[0]+150,y:B[1]+15,sr82:'go',to:'sr'+t+'c'});
  put('sr'+t+'c',{n:'ประตูกลับแดนกลาง (ถึงแล้วกด Enter)',x:ec[0],y:ec[1]+3,sr82:'go',to:'sr'+t+'b',bk:1});
  [['a',A,6],['b',B,4],['c',C,3]].forEach(([tr,R,n])=>{const w=R[2]-R[0];r[6].forEach((an,ai)=>{if(tr==='c'&&ai>0)return;const ax=R[0]+Math.round(w*(ai+1)/4),ay=R[1]+Math.round(w*.45);
    put('sr'+t+tr,{n:an+' ('+r[1]+' '+TNM9[tr]+')',x:ax,y:ay-6,sr82:'lm'});});
   for(let i=0;i<n;i++){const x=R[0]+Math.round(w*(i+1)/(n+1)),y=R[1]+Math.round(w*.62)+(i%2)*8;put('sr'+t+tr,{n:'จุดสมบัติ '+(I['sr'+t+tr]?I['sr'+t+tr].n.split(' (')[0]:'สมบัติ')+' '+TNM9[tr]+' จุดที่ '+(i+1)+' (กด Enter เก็บ)',x,y,sr82:'tre',tr,ti:i})}});
  put('sr'+t+'c',{n:'แก่นแดนใน'+r[1]+' (กด Enter เก็บ ต้องปราบบอสแดนในในรอบนี้ก่อน)',x:C[0]+100,y:C[1]+60,sr82:'core'})});
 const srOpen=()=>{try{return!!(window.__MJ54&&window.__MJ54.open())}catch(e){return false}};NL.srOpen=srOpen;
 const srRound=()=>Math.floor(Date.now()/3600000);
 const srOf=id=>{const m=/^sr([1-6])([abc])$/.exec(String(id||''));return m?{t:+m[1],tr:m[2]}:null};NL.srOf=srOf;
 const srS=()=>{let o=S.sr82;if(!o||typeof o!=='object')o=S.sr82={};if(o.k!==srRound()){o.k=srRound();o.got={};o.bk={}}if(!o.got||typeof o.got!=='object')o.got={};if(!o.bk||typeof o.bk!=='object')o.bk={};return o};
 ACTA('srin',[['portal',.7,0],['whoosh',.4,.3]],'เข้าดินแดนลับโบราณ');ACTA('srgo',[['portal',.6,0],['r_doorheavy_1',.45,.25]],'ผ่านประตูแดนในดินแดนลับโบราณ');ACTA('srtre',[['impactSoft_heavy_003',.6,0],['chestopen',.6,.4]],'เก็บสมบัติดินแดนลับโบราณ');ACTA('srcore',[['gong',.5,0],['chestopen',.7,.5],['levelup',.4,1]],'เก็บแก่นแดนใน');
 const srTele=(x,y)=>{posAllow(3000);S.x=x;S.y=y;posNote();try{render()}catch(e){}};
 const srLeave=why=>{const o=srS(),b=o.back;let x=SP0[0],y=SP0[1];if(b&&Number.isFinite(b.x)){const z=zoneAt(b.x,b.y);if(z&&!srOf(z.id)){x=b.x;y=b.y}}{const zs9=zoneAt(S.x,S.y),a9=zs9&&srOf(zs9.id);if(!drP(a9?'sr'+a9.t+'a':''))fx('srin')}srTele(x,y);delete o.back;sv();say((why||'ออกจากดินแดนลับแล้ว')+' กลับมาที่ '+((zoneAt(x,y)||{}).n||'ลานเกิด'))};
 const enterSr=t=>{const r=SRN[t-1],z=SRZ['sr'+t+'a'];if(!z||!z.ent)return say('ดินแดนลับนี้ยังไม่พร้อม');if(t===6&&!((S.step|0)>=50))return say('ประตูผนึกไม่เปิดให้ ต้องผ่านทัณฑ์หลอมความว่างเปล่าก่อน');if(t!==6&&!srOpen())return say('ดินแดนลับโบราณยังไม่เปิด '+(window.__MJ54?window.__MJ54.stat():''));
  if(S.voy77||window.__SHTRV)return say('เรือกำลังแล่น เข้าดินแดนลับไม่ได้');const o=srS();o.back={x:S.x,y:S.y};if(!drP('sr'+t+'a'))fx('srin');srTele(z.ent[0],z.ent[1]);sv();
  if(t===6){try{st().seen.sr6a=1}catch(e){}return say('เข้าสู่สุสานจูเชว่ ระเบียงวิหคชาด อสูรที่นี่แรงกว่าดินแดนลับทุกแห่ง')}say('เข้าสู่'+r[1]+' แดนนอก'+(S.step<r[2]?' ระวัง ขั้นพลังของเจ้ายังต่ำ':'')+' ฆ่ากันได้ตลอดเวลา')};
 NPC7.sr82=n=>{const op=srOpen();menu('ดินแดนลับโบราณ 5 แห่ง '+(op?'เปิดอยู่':'ปิดอยู่ '+((window.__MJ54&&window.__MJ54.stat())||'')),SRN.filter(r=>r[0]<=5).map(r=>({t:r[1]+' เหมาะกับ'+realmName(r[2])+' ถึง'+realmName(r[3])+' แดนนอก แดนกลาง แดนใน'+(op?'':' (ยังไม่เปิด)'),t9:r[0]})).concat([{t:'ดินแดนลับโบราณคืออะไร',h:1}]),{ent:x=>{mode='play';mn=null;
   if(x.h)return readL('ดินแดนลับโบราณ',['เปิดพร้อมดินแดนลับ มีแดนนอก แดนกลาง แดนใน ยิ่งลึกอสูรยิ่งแกร่ง','แดนกลางและแดนในมีบอสที่เก่งกว่าบอสทุกตัวข้างนอก','ของที่ได้ซื้อไม่ได้ ขายได้ราคาสูง กินเพิ่มแต้มฝึกฝนมาก','ฆ่ากันได้ตลอดเวลา ปิดแล้วทุกคนถูกส่งออก']);enterSr(x.t9)}})};
 try{NPCDO.sr82='ประตูดินแดนลับโบราณ 5 แห่ง';VD.npc_sr82=VD.npc_sr82||.5}catch(e){}
 try{W.filter(w=>w.npc==='mj54').forEach(g=>{if(W.some(q=>q.z===g.z&&q.npc==='sr82'))return;let p=null;for(const d of [[3,0],[-3,0],[0,3],[3,3],[-3,3],[0,-3]]){const x=g.x+d[0],y=g.y+d[1],q=zoneAt(x,y);if(q&&q.id===g.z&&!W.some(o=>o.z===g.z&&Math.abs(o.x-x)<=1&&Math.abs(o.y-y)<=1)){p=[x,y];break}}
   if(p)W.push({z:g.z,n:'ประตูดินแดนลับโบราณ 5 แห่ง (แดนต้องห้ามสีเลือด หุบเขามารร่วง ตำหนักซวีเทียน ภูเขาคุนอู๋ สมรภูมิเทพมาร)',x:p[0],y:p[1],npc:'sr82'})})}catch(e){err('ประตูดินแดนลับโบราณ',e)}
 /* Enter ที่ประตูและจุดสมบัติ */
 const srNear=()=>{const z=zoneAt(S.x,S.y);if(!z||!srOf(z.id))return null;return W.filter(w=>w.z===z.id&&w.sr82&&w.sr82!=='lm'&&Math.hypot(w.x-S.x,w.y-S.y)<=1.6).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0]||null};
 const srEnter=w=>{const z=zoneAt(S.x,S.y),a=srOf(z.id),r=SRN[a.t-1],o=srS();
  if(w.sr82==='out')return srLeave('ออกจาก'+r[1]+'แล้ว');
  if(w.sr82==='go'){const q=SRZ[w.to];if(!q)return;if(!drD(z.id,w.to))fx('srgo');const e=w.bk?(W.find(v=>v.z===w.to&&v.sr82==='go'&&v.to===z.id)||{x:q.ent[0],y:q.ent[1]}):{x:q.ent[0],y:q.ent[1]-1};srTele(e.x,w.bk?e.y+1:e.y);try{if(/^sr6/.test(w.to))st().seen[w.to]=1}catch(x){}sv();return say('เข้าสู่'+q.n+(w.bk?'':' อสูรเก่งขึ้นอีก ระวังให้ดี'))}
  if(w.sr82==='tre'){const key=z.id+'_'+w.ti;if(o.got[key])return say('จุดนี้เก็บไปแล้วในรอบนี้ รอดินแดนเปิดรอบหน้า');const near=MS.filter(m=>m.z===z.id&&!m.dead&&m.hp>0&&Math.hypot(m.x-S.x,m.y-S.y)<=4).length;if(near)return say('มีอสูร '+near+' ตัวเฝ้าจุดสมบัติอยู่ ปราบก่อนจึงเก็บได้');
   o.got[key]=1;const id='sr'+a.t+w.tr,q=w.tr==='a'?1:w.tr==='b'?1:2;const g=Math.min(10,2*a.t-1+(w.tr==='c'?2:w.tr==='b'?1:0));itx('srt,'+a.t+','+w.tr,()=>{add(id,q);if(Math.random()<.5)add('nlcore'+g,1)});sv();fx('srtre');return say('เก็บได้ '+(I[id]?I[id].n:id)+' '+q+' ชิ้น'+(I['nlcore'+g]?' อาจได้'+I['nlcore'+g].n+'ด้วย':''))}
  if(w.sr82==='core'){const key=z.id+'_core';if(o.got[key])return say('แก่นแดนในถูกเก็บไปแล้วในรอบนี้');if(!o.bk['sr'+a.t+'cb'])return say('ต้องปราบบอสแดนใน'+r[1]+'ในรอบนี้ก่อน');o.got[key]=1;itx('src,'+a.t,()=>{add('sr'+a.t+'c',3);add('sr'+a.t+'x',1)});sv();fx('srcore');return say('เก็บแก่นแดนในได้ '+I['sr'+a.t+'c'].n+' 3 ชิ้น และ '+I['sr'+a.t+'x'].n+' 1 ชิ้น')}};
 {const oe=A.enter;A.enter=function(){try{const w=srNear();if(w)return srEnter(w)}catch(e){err('ดินแดนลับโบราณ',e)}return oe.apply(this,arguments)}}
 try{KILLH.push(m=>{try{if(m&&/^sr[1-6][bc]b$/.test(m.k)){srS().bk[m.k]=1;sv()}}catch(e){}})}catch(e){}
 /* เกิดอสูรเฉพาะแดนที่มีคน ปิดดินแดนแล้วส่งออก */
 const srPop=zid=>{const z=SRZ[zid],a=srOf(zid);if(!z||!a||NL.pop[zid])return;const k='sr'+a.t+a.tr+'m',bk='sr'+a.t+a.tr+'b',R=z.r,used=new Set(MS.filter(m=>m.z===zid).map(m=>m.x+','+m.y));W.forEach(w=>{if(w.z===zid)used.add(w.x+','+w.y)});
  if(MD[k])for(let i=0;i<TCNT[a.tr];i++)for(let g=0;g<40;g++){const x=R[0]+6+Math.floor(Math.random()*(R[2]-R[0]-12)),y=R[1]+6+Math.floor(Math.random()*(R[3]-R[1]-30));if(used.has(x+','+y)||(z.ent&&Math.hypot(x-z.ent[0],y-z.ent[1])<12))continue;used.add(x+','+y);spawn(z,k,x,y);break}
  if(MD[bk]&&!MS.some(m=>m.z===zid&&m.k===bk)){spawn(z,bk,R[0]+Math.round((R[2]-R[0])/2),R[1]+Math.round((R[3]-R[1])*.3));try{const d=bossDead(bk);if(d)MS[MS.length-1].dead=d}catch(e){}}
  try{if(MAI.terr){const t9=MAI.terr[zid]=MAI.terr[zid]||{};t9[k]=[[R[0]+1,R[1]+1,R[2]-1,R[3]-1]]}if(MAI.boss&&MD[bk]){const bx=R[0]+Math.round((R[2]-R[0])/2),by=R[1]+Math.round((R[3]-R[1])*.3);MAI.boss[zid]=[bx-8,by-8,bx+8,by+8]}}catch(e){err('อาณาเขตดินแดนลับโบราณ',e)}
  NL.pop[zid]=1;NL.last[zid]=Date.now()};NL.srPop=srPop;
 setInterval(()=>{try{const z=zoneAt(S.x,S.y),a=z&&srOf(z.id),now=Date.now();if(a){if(a.t!==6&&!srOpen()&&!(window.__SRTEST))return srLeave('ดินแดนลับปิดแล้ว ถูกส่งออกมา');if(!NL.pop[z.id])srPop(z.id);NL.last[z.id]=now}
   Object.keys(SRZ).forEach(id=>{if(NL.pop[id]&&(!a||id!==z.id)&&now-(NL.last[id]||0)>90000)NL.depop(id)})}catch(e){err('ดินแดนลับโบราณ',e)}},1000);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{SRN.forEach(r=>['a','b','c'].forEach(tr=>{const id='sr'+r[0]+tr;if(r[0]===6&&!LEGOK6(id))is.push('สุสานจูเชว่: ไม่มีเนื้อเรื่อง '+id);if(!SRZ[id])is.push('ดินแดนลับโบราณ: ไม่มีเขต '+id);if(!MD['sr'+r[0]+tr+'m'])is.push('ดินแดนลับโบราณ: ไม่มีอสูร '+id);if(tr!=='a'&&!MD['sr'+r[0]+tr+'b'])is.push('ดินแดนลับโบราณ: ไม่มีบอส '+id);if(!I['sr'+r[0]+tr])is.push('ดินแดนลับโบราณ: ไม่มีของ '+id)}));
   if(W.filter(w=>w.npc==='sr82').length<W.filter(w=>w.npc==='mj54').length)is.push('ดินแดนลับโบราณ: ประตูไม่ครบทุกที่ที่มีประตูดินแดนลับ')}catch(e){is.push('ดินแดนลับโบราณ: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'ดินแดนลับโบราณ 5 แห่ง อาคารมีห้อง พื้นนครหินปู ทักษะประจำอาวุธ',b:[
  'ดินแดนลับโบราณ 5 แห่ง แดนต้องห้ามสีเลือด หุบเขามารร่วง ตำหนักซวีเทียน ภูเขาคุนอู๋ สมรภูมิเทพมารโบราณ เปิดพร้อมดินแดนลับ ประตูอยู่ข้างประตูดินแดนลับทุกแห่ง',
  'แต่ละแห่งมีแดนนอก แดนกลาง แดนใน ยิ่งลึกยิ่งอันตราย บอสแดนในเก่งกว่าบอสทุกตัวข้างนอก ของที่ได้ซื้อไม่ได้ กินเพิ่มแต้มฝึกฝนมาก ฆ่ากันได้ตลอดเวลา',
  'ในดินแดนลับทุกแห่งกด M เลือกย่าน จุดสมบัติ ใจกลาง หรือประตู แล้ว Shift N เดินนำทางได้ Shift P ติดตามผู้เล่นได้',
  'โรงเตี๊ยม หอโอสถ โรงหลอม โรงกลั่น สำนักยันต์ในดินแดนใจกลาง เป็นห้องปิด เดินถึงประตูกด Enter เข้าไป ข้างในมีคนประจำ','พื้นนครทุกแห่งเป็นถนนหินปูพื้น เสียงเท้าชาวนครตรงกับพื้นที่ยืน',
  'อาวุธ 13 ชนิดมีทักษะประจำอาวุธที่ทำงานจริง พลังเท่ากัน ดูได้ในคำอธิบายอาวุธ']})}catch(e){err('ข่าว 82',e)}
 /* ---------- รอบที่ 83 (14 พ.ย.): ขั้นใหญ่ที่ 6 หลอมความว่างเปล่า ทัณฑ์สายฟ้าทุกขั้นย่อย ----------
    คัมภีร์วิถีเซียน: ต่อจากเทพแปลงกายคือหลอมความว่างเปล่า ผู้ฝึกตนต้องผ่านทัณฑ์ฟ้าที่หนักขึ้นเรื่อยๆ ยิ่งร่างกายแกร่งฟ้ายิ่งลงทัณฑ์แรงให้สมกับความแกร่งนั้น
    ทุกขั้นย่อย (ขั้น 50 ถึง 59 ในตาราง) ต้องรับทัณฑ์ 12 สาย วันละหนึ่งรอบ ผ่านแล้วขึ้นหนึ่งขั้นย่อย วันนั้นท้าต่อไม่ได้ ล้มเหลวเลือดเหลือ 1 ไม่ตาย เสียแต้มฝึกฝนที่ใช้รอบนั้น วันต่อไปท้ารอบเดิมใหม่
    ความแรงสายฟ้า = พื้นฐานตามขั้นย่อย x (1 + 0.06 ต่อขั้นย่อยที่ผ่านมา) x (1 + 0.0015 ต่อขั้นชุบร่างกายรวม) x (พลังโจมตีเทียบมาตรฐานขั้น ยกกำลัง 0.3 ไม่เกิน 2 เท่า) x (1 - ต้านอัสนีจากชุบร่างธาตุอัสนี)
    แต้มที่ต้องใช้ขั้นละ 10 เท่าของเทพแปลงกาย ไม่ให้เลื่อนเร็ว */
 for(let s=49;s<=58;s++){if(TRIB[s])continue;const i=s-49;TRIB[s]={n:'ทัณฑ์หลอมความว่างเปล่า ขั้นที่ '+(i+1),b:12,lo:Math.round((.2+.008*i)*1000)/1000,hi:Math.round((.72+.012*i)*1000)/1000,col:'ม่วงดำแลบเงิน',r:99,gw:1400+100*i,ga:500+40*i,r83:1}}
 const tpTot=()=>{let n=0;try{const o=S.tp77||{};Object.keys(o).forEach(e=>{const q=o[e];if(q)n+=Math.max(0,Math.min(100,Math.floor(+q.l||0)))})}catch(e){}return n};
 const tribF=s=>{const i=Math.max(0,s-49);let f=(1+.06*i)*(1+.0015*tpTot());try{const std=(R[s]||R[R.length-1])[0];f*=Math.min(2,Math.max(1,Math.pow(Math.max(1,atk())/Math.max(1,std),.3)))}catch(e){}const thr=Math.min(.3,lvOf('thunder')*ERS/100);return{f,thr,k:f*(1-thr)}};NL.tribF=tribF;
 try{const oa=tribAsk;tribAsk=function(T){try{if(T&&T.r83){if(S.trb83===dayKey())return say('วันนี้ผ่านทัณฑ์สายฟ้าไปแล้วหนึ่งรอบ รอบต่อไปพรุ่งนี้');
   const q=tribF(S.step),T2=Object.assign({},T,{lo:Math.min(.9,Math.round(T.lo*q.k*1000)/1000),hi:Math.min(.95,Math.round(T.hi*q.k*1000)/1000)});
   say(T.n+' 12 สาย ความแรง '+Math.round(q.f*100)+'%'+(q.thr>0?' ธาตุอัสนีต้านไว้ '+Math.round(q.thr*100)+'%':' ชุบร่างธาตุอัสนีช่วยต้านได้'));return oa.call(this,T2)}}catch(e){err('ทัณฑ์หลอมความว่างเปล่า',e)}return oa.apply(this,arguments)}}catch(e){err('ทัณฑ์หลอมความว่างเปล่า',e)}
 /* เสียงอสูรแข็งแกร่งรวมพลัง: บอสดังขึ้น บอสดินแดนใจกลางและดินแดนลับโบราณดังมาก */
 window.__CHGX=m=>{try{const k=m&&m.k;if(!k)return .6;if(/^(sr\d[bc]b|nlb\d\d)$/.test(k))return 1.7;if(BOSSES.includes(k)||BOSSREQ[k])return 1.2;if((MRM[k]||0)>=30)return .9}catch(e){}return .6};
 try{GUIDE.nl80&&(()=>{const og=GUIDE.nl80;GUIDE.nl80=()=>og().concat([{t:'11 ขั้นถัดไป หลอมความว่างเปล่า: ถึงเทพแปลงกายขั้นสูงสุดแล้วกด B รับทัณฑ์สายฟ้า 12 สาย ผ่านแล้วขึ้นหนึ่งขั้นย่อย วันละรอบเดียว ล้มเหลวไม่ตาย เลือดเหลือ 1 เสียแต้มรอบนั้น วันต่อไปท้ารอบเดิมใหม่ ยิ่งแกร่งสายฟ้ายิ่งแรง ชุบร่างธาตุอัสนีช่วยต้าน'}])})()}catch(e){}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(R.length<60)is.push('หลอมความว่างเปล่า: ตารางขั้นไม่ครบ 60');if(REALM_N.length<6)is.push('หลอมความว่างเปล่า: ไม่มีชื่อขั้นใหญ่');for(let s=49;s<=58;s++){if(!TRIB[s]||TRIB[s].b!==12)is.push('หลอมความว่างเปล่า: ทัณฑ์ขั้น '+s+' ไม่ใช่ 12 สาย')}
   for(let s=50;s<60;s++){if(!(R[s][0]>R[s-1][0]&&R[s][1]>R[s-1][1]&&R[s][3]>R[s-1][3]))is.push('หลอมความว่างเปล่า: ค่าขั้น '+s+' ไม่สูงขึ้น')}if(/undefined/.test(realmName(55)))is.push('หลอมความว่างเปล่า: ชื่อขั้นผิด')}catch(e){is.push('รอบ 83: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'ขั้นใหญ่ใหม่ หลอมความว่างเปล่า ทัณฑ์สายฟ้าทุกขั้นย่อย',b:[
  'ต่อจากเทพแปลงกายคือหลอมความว่างเปล่า 10 ขั้นย่อย ทุกขั้นย่อยต้องรับทัณฑ์สายฟ้า 12 สาย วันละหนึ่งรอบ ผ่านแล้วขึ้นหนึ่งขั้นย่อย',
  'ล้มเหลวไม่ตาย เลือดเหลือ 1 เสียแต้มฝึกฝนที่ใช้รอบนั้น วันต่อไปท้ารอบเดิมใหม่ แต้มที่ต้องใช้สูงกว่าเทพแปลงกาย 10 เท่า',
  'ยิ่งผ่านมาหลายขั้น ชุบร่างกายมาก หรือพลังโจมตีสูงกว่ามาตรฐาน สายฟ้ายิ่งแรงให้สมกับความแกร่ง ชุบร่างธาตุอัสนีช่วยต้านสายฟ้าได้สูงสุด 30 เปอร์เซ็นต์',
  'ต้านธาตุจากชุบร่างกายใช้กับธาตุที่อสูรกำลังตีอยู่จริง อสูรสองธาตุสลับธาตุทุก 4 วินาที','เสียงบอสรวมพลังดังขึ้น บอสดินแดนใจกลางและดินแดนลับโบราณดังมาก']})}catch(e){err('ข่าว 83',e)}
 /* ---------- รอบที่ 84 (14 พ.ย.): แดนรอยแยกนภา ขั้นหลอมความว่างเปล่า 10 แห่ง / ตำนานอสูรทุกตัว / ใช้แต้มฝึกฝน / สัตว์อสูร ศิษย์ ผู้อาวุโส รับทัณฑ์ / การต่อสู้ขั้นหลอมความว่างเปล่าสะเทือนฟ้าดิน ----------
    ศึกษา: คัมภีร์วิถีเซียน ขั้นหลอมความว่างเปล่าเริ่มเข้าใจมิติ ต่อสู้กันทีฟ้าดินสั่น มิติแตกร้าว ผู้ฝึกตนเลี้ยงอสูรและศิษย์ ถ่ายทอดพลังให้ได้ แต่ทุกขั้นใหญ่ต้องผ่านทัณฑ์ของตนเอง
    ฝืนลิขิตฟ้า: สุสานจูเชว่อยู่ในภูเขาจูเชว่ ผลึกดาวบำเพ็ญค้ำจุนดาว มิติมีรอยแยกและใบมีดมิติ
    ค่าที่เก็บในเซฟ: S.bst84 บันทึกอสูร {ชนิด: 1 เคยพบ 2 เคยล้ม} S.skm84 ขั้นฝึกวิชา {วิชา: ขั้น} S.trx84 ทัณฑ์ของสัตว์อสูรหรือผู้ติดตามที่กำลังรับ (ปิดเกมกลางทัณฑ์ = ล้มเหลว)
     สัตว์อสูร: p.tf84 วันที่ล้มเหลว p.td84 วันที่ผ่านทัณฑ์หลอมความว่างเปล่า p.hold84 ระงับรับทัณฑ์เอง
     ศิษย์และผู้อาวุโส: n.st84 ขั้นของตัวเอง n.xp84 แต้มฝึกฝน n.tf84 n.td84 n.hold84 */
 {
 const LEG=window.__LEG84||{},STO=window.__STO84||[];
 const err84=(w,e)=>err('รอบ 84 '+w,e);
 /* เรือเหาะระดับสูงสุดไปถึงแดนรอยแยกนภาได้ */
 try{if(I.s18_4&&I.s18_4.far<59)I.s18_4.far=59}catch(e){err84('เรือ',e)}
 const mNm=k=>String((MD[k]&&MD[k].n)||k).replace(/ \((บอส|บอสดินแดนลับ)\)$/,'');
 const BS=()=>{let o=S.bst84;if(!o||typeof o!=='object'||Array.isArray(o))o=S.bst84={};Object.keys(o).forEach(k=>{if(!LEG[k]||!(o[k]===1||o[k]===2))delete o[k]});return o};
 const legTxt=k=>{const l=LEG[k];return l?l[0]+' ที่มา '+l[1]+' ตำนาน '+l[2]:''};/* เชื้อสายขึ้นต้นด้วยชื่ออสูรอยู่แล้ว */
 const regOf=k=>{const m=/^nl[mb](\d\d)$/.exec(k);if(m){const p=PM['nl'+m[1]];return p?p.n+' '+p.rg:''}const s=/^sr(\d)/.exec(k);if(s){try{const z=Z.find(q=>q.sr82===+s[1]);return z?String(z.n).replace(/ แดน.*$/,''):'ดินแดนลับโบราณ'}catch(e){}return 'ดินแดนลับโบราณ'}return ''};
 /* ---------- บันทึกอสูร: พบครั้งแรกบอกเชื้อสาย ฟังตำนานเต็มในบันทึก ---------- */
 setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||!(z.nl77||z.sr82))return;const o=BS();
   for(const m of MS){if(m.dead||m.z!==z.id||!LEG[m.k]||o[m.k])continue;if(Math.hypot(m.x-S.x,m.y-S.y)>18)continue;o[m.k]=1;sv();snd('BookFlip1',.5);say('พบอสูรชนิดใหม่ '+LEG[m.k][0]+' จดลงบันทึกอสูรแล้ว');break}}catch(e){err84('บันทึกอสูร',e)}},2000);
 KILLH.push(m=>{try{if(m&&LEG[m.k]){const o=BS();if(o[m.k]!==2){o[m.k]=2;sv()}}}catch(e){}});
 NL.bestiary=()=>{const o=BS(),ks=Object.keys(LEG).filter(k=>o[k]);snd('pageturn',.6);
  if(!ks.length)return say('บันทึกอสูรว่าง เข้าใกล้อสูรในดินแดนใจกลางหรือดินแดนลับโบราณ 18 ก้าวเพื่อจด');
  menu('บันทึกอสูร พบแล้ว '+ks.length+' จาก '+Object.keys(LEG).length+' ชนิด',ks.map(k=>({t:mNm(k)+(o[k]===2?' เคยล้มได้':' เคยพบ')+' '+regOf(k),k})),{ent:x=>{snd('BookFlip1',.6);say(legTxt(x.k))}})};
 NL.story=()=>{const s=st();snd('pageturn',.6);const L=STO.map((c,i)=>{const p=PM[c[0]]||Z.find(z=>z.id===c[0]),ok=!!s.seen[c[0]];return{t:ok?c[1]:((/^(บทนำ|บทที่ \d+)/.exec(c[1])||[c[1]])[0])+' ยังไม่ปลดล็อก ต้องไปถึง'+(p?p.n:''),c,ok}});
  menu('เนื้อเรื่อง ปลดล็อกแล้ว '+L.filter(a=>a.ok).length+' จาก '+L.length+' บท',L,{ent:x=>{if(!x.ok)return say(x.t);snd('BookFlip1',.6);say(x.c[1]+' '+x.c[2])}})};
 /* ---------- การต่อสู้ขั้นหลอมความว่างเปล่า: แผ่นดินสั่น มิติฉีกดังแควก สายฟ้าแตกกระจาย ยิ่งขั้นสูงยิ่งแรงและได้ยินไกล ---------- */
 /* รอบ 86: ผู้พัฒนาแจ้งว่าเสียงตึงๆ โป้งๆ ดังตลอดเวลาน่ารำคาญ เปลี่ยนเป็นเสียงลม สายฟ้า มิติฉีกดังแควก และเสียงคำราม ไม่มีเสียงกระแทกพื้นแล้ว ดังทุก 3.5 วินาที (เดิม 1.6) */
 const VQ={vq84a:[['whoosh',.42,0],['r_crackle_1',.48,.1],['r_thunder_1',.3,.3]],
  vq84b:[['r_coldwind_1',.42,0],['r_crackle_1',.52,.05],['r_crackle_2',.48,.2],['r_thunder_1',.42,.3],['shockbolt',.32,.45]],
  vq84c:[['r_coldwind_1',.48,.05],['r_crackle_1',.58,.1],['r_crackle_2',.52,.25],['r_crackle_1',.48,.4],['r_thunder_2',.55,.35],['shockbolt',.42,.55]],
  trb84:[['r_thunder_1',.8,0],['shockbolt',.6,.1],['r_crackle_1',.6,.3]]};
 const VQR={vq84a:110,vq84b:160,vq84c:230,trb84:180};
 try{Object.keys(VQ).forEach(c=>{ACT[c]=VQ[c];if(AU.PLA&&AU.ACTREG){AU.PLA[c]=VQ[c];if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}if(AU.PLR)AU.PLR[c]=VQR[c];if(AU.PLW)AU.PLW[c]=1.6})}catch(e){err84('เสียงสะเทือน',e)}
 const VS={t:0,say:0,n:0};NL.vq84=VS;
 const vqLv=m=>{const a=S.step|0,b=m&&MRM[m.k]!=null?MRM[m.k]|0:0;return Math.max(a>=50?a:0,b>=50?b:0)};
 const vq=m=>{VS.off=(VS.off|0)+1;return false;/* รอบ 124: ปิดชั้นเสียงปะทะนี้ทั้งหมด เดิมเล่นเสียงแตกแปลบ (ซี่ๆ) สายฟ้า และลมเย็นกลางหัวทุก 3.5 วินาที ทุกครั้งที่มีการตีอสูรตัวใดก็ได้ แม้ผู้ติดตามตีอยู่แผนที่อื่น ไม่มีทิศ ไม่มีระยะ ไม่บอกอะไร เสียงตีจริงของแต่ละฝ่ายยังดังตามตำแหน่งเหมือนเดิม */const v=vqLv(m);if(v<50)return false;const now=Date.now();if(now<VS.t)return false;VS.t=now+3500;VS.n++;const c=v>=57?'vq84c':v>=54?'vq84b':'vq84a';fx(c);try{if(m&&v>=54&&!m.dead&&m.hp>0&&Number.isFinite(m.x)&&Number.isFinite(m.y)){const MV=window.__MVOX||{},mv=MV[m.k],cn=mv&&mv.call;if(cn&&typeof window.__KNPOS==='function'&&window.__KNPOS(cn,.42,m.x,m.y,30))VS.roar=(VS.roar|0)+1}}catch(e){}/* เสียงคำรามของอสูรตัวนั้นเอง รอบ 121: เดิมเล่นกลางหัวผู้เล่น (ไม่มีทิศ ไม่มีระยะ) ทุก 3.5 วินาที จึงได้ยินเสียงงูหรือสัตว์อื่นติดตัวตลอดการต่อสู้ และเลือกเสียงจาก GV.b (มังกรได้เสียงราชสีห์) ตอนนี้ใช้เสียงร้องประจำตัวของอสูรตัวนั้นจาก MVOX (ตรงกับเสียงร้องปกติของมัน) ดังจากตำแหน่งของมันตามทิศและระยะ ไม่ร้องตอนตายแล้ว และไม่มีเสียงสัตว์ตอนสู้ผู้เล่น */
  if(now>VS.say){VS.say=now+60000;say(c==='vq84c'?'ทุกการปะทะสะเทือนฟ้าดิน แผ่นดินแยก มิติรอบตัวฉีกขาดเป็นริ้ว เศษสายฟ้าแตกกระจายทั่ว':c==='vq84b'?'การปะทะของผู้หลอมความว่างเปล่า แผ่นดินสั่น มิติฉีกเป็นรอย สายฟ้าแลบรอบตัว':'แรงปะทะขั้นหลอมความว่างเปล่า แผ่นดินสั่นสะเทือน มิติรอบตัวแตกร้าว')}return true};
 NL.vq=vq;
 try{const oh=hitMon;hitMon=function(m){const d=oh.apply(this,arguments);try{if(d>0)vq(m)}catch(e){}return d}}catch(e){err84('สะเทือนตอนตี',e)}
 try{const oh=hard36;hard36=function(m){const r=oh.apply(this,arguments);try{if(r>0)vq(m)}catch(e){}return r}}catch(e){err84('สะเทือนตอนโดน',e)}
 T(1200,()=>{try{const op=HOOK.pvpHit;if(typeof op==='function'&&!op._r84){const f=function(){const r=op.apply(this,arguments);try{vq(null)}catch(e){}return r};f._r84=1;HOOK.pvpHit=f}}catch(e){err84('สะเทือนสู้ผู้เล่น',e)}});
 /* ---------- ทัณฑ์ขั้นหลอมความว่างเปล่า: ได้ยินไปทั้งดินแดน ใกล้ดังสนั่น ไกลเป็นเสียงฟ้าคำรามก้องทั่วแผนที่ ---------- */
 const isVT=v=>!!(v&&/หลอมความว่างเปล่า/.test(String(v.k||v.n||'')));
 const farRumble=(x,y,own,r)=>{VS.far=(VS.far|0)+1;const d=Math.hypot(S.x-x,S.y-y);if(own||d<=(r||99)+10){VQ.vq84c.forEach(a=>T(a[2]*1000+120,()=>snd(a[0],Math.min(1.2,a[1]*1.1))));return}
  const g=Math.max(.14,.6*(1-Math.min(1,d/40000)));snd('r_thunder_1',g);T(480,()=>snd('r_crackle_1',g*.55))};
 T(1000,()=>{try{const ob=HOOK.tribBolt;if(typeof ob!=='function'||ob._r84)return;const f=function(x,y,fr,own,r){const res=ob.apply(this,arguments);try{
    let vt=false;if(own)vt=!!(TB.on&&TB.T&&TB.T.r83);else{const L=(HOOK.tribRemote&&HOOK.tribRemote())||[];vt=L.some(v=>Math.abs(v.x-x)<=1&&Math.abs(v.y-y)<=1&&isVT(v))}
    if(vt)farRumble(x,y,own,r)}catch(e){NL.err++}return res};f._r84=1;HOOK.tribBolt=f}catch(e){err84('ทัณฑ์ดังทั่วดินแดน',e)}});
 /* ---------- ใช้แต้มฝึกฝน (Shift X) ---------- */
 const ex=()=>Math.max(0,Math.floor(+S.exp||0));
 const pay=(c,w)=>{if(!(c>0)||ex()<c)return false;xpg('pay,'+w+','+Math.floor(c),()=>{S.exp=ex()-Math.floor(c)});return true};/* w = ใช้ทำอะไร sk,ขั้นฝึก,ขั้นพลัง  tp,ขั้นชุบ,ขั้นพลัง  gv,ขั้นของผู้รับ */
 /* 1) ฝึกวิชาให้แรงขึ้น: ขั้นละ +5% สูงสุด 10 ขั้น เพดานขั้นฝึกตามขั้นพลัง (1 + ขั้นพลัง/6) ไม่ให้ฝึกเต็มตอนขั้นต่ำด้วยแต้มถูก */
 const SKM=()=>{let o=S.skm84;if(!o||typeof o!=='object'||Array.isArray(o))o=S.skm84={};Object.keys(o).forEach(k=>{const v=Math.floor(+o[k]||0);if(!SK[k]||v<=0)delete o[k];else o[k]=Math.min(10,v)});return o};
 const skCap=()=>Math.min(10,1+Math.floor((S.step|0)/6));
 const skCost=lv=>Math.max(10,Math.ceil(R[Math.min(R.length-1,S.step|0)][3]*.02*(lv+1)));
 const skOK=id=>{const k=SK[id];return !!(k&&!k.sp&&!k.passive&&!k.buff&&!k.heal)};
 const skLv=id=>{const v=S.skm84&&S.skm84[id];return v>0?Math.min(10,v|0):0};
 NL.skLv=skLv;window.__SKM84=skLv;
 T(0,()=>{try{const os=strike;if(os._r84)return;const f=function(id,k){try{const lv=skLv(id);if(lv>0&&k&&skOK(id)){const a=Array.prototype.slice.call(arguments);a[1]=Object.assign({},k,{m:(Number(k.m)||1)*(1+.05*lv)});return os.apply(this,a)}}catch(e){NL.err++}return os.apply(this,arguments)};f._r84=1;strike=f}catch(e){err84('ฝึกวิชา',e)}});
 const skMenu=()=>{const o=SKM(),L=(S.known||[]).filter(skOK).map(id=>{const lv=skLv(id),cap=skCap();return{t:SK[id].n.replace(/ \[.*$/,'')+' ขั้นฝึก '+lv+' จาก 10 แรงขึ้น '+(lv*5)+'%'+(lv>=10?' เต็มแล้ว':lv>=cap?' ถึงเพดานของขั้นพลังนี้แล้ว':' ขั้นต่อไปใช้แต้มฝึกฝน '+F(skCost(lv))),id}});
  if(!L.length)return say('ยังไม่มีวิชาโจมตีที่เรียนแล้ว');
  menu('ฝึกวิชาให้แรงขึ้น มีแต้มฝึกฝน '+F(ex()),L,{ent:x=>{const lv=skLv(x.id),cap=skCap();if(lv>=10)return say('วิชานี้ฝึกเต็ม 10 ขั้นแล้ว');if(lv>=cap)return say('ขั้นพลังตอนนี้ฝึกได้ถึงขั้น '+cap+' เลื่อนขั้นพลังก่อน');
   const c=skCost(lv);if(!pay(c,'sk,'+lv+','+S.step))return say('แต้มฝึกฝนไม่พอ ต้องใช้ '+F(c)+' มี '+F(ex()));o[x.id]=lv+1;sv();snd('swell',.5);snd('levelup',.45);mp18('kbuff');
   say('ฝึก'+SK[x.id].n.replace(/ \[.*$/,'')+'เป็นขั้น '+(lv+1)+' แรงขึ้น '+((lv+1)*5)+'% ใช้ '+F(c)+' เหลือ '+F(ex()));mode='play';mn=null;T(50,skMenu)}})};
 /* 2) เร่งชุบร่างกาย: ต้องยืนอยู่ในดินแดนธาตุ ยังเจ็บตัวและยังต้องใช้สมุนไพรประจำถิ่นเหมือนเดิม ครั้งละไม่ถี่กว่า 2.5 วินาที */
 let tpCd=0;const tpCost=l=>Math.max(5,Math.ceil(R[Math.min(R.length-1,S.step|0)][3]*.004*(1+l/25)));
 const tpFast=()=>{const p=erHere();if(!p)return say('เร่งชุบร่างได้เฉพาะในดินแดนธาตุ'+hintS('elw','กด Shift V ดูว่าอยู่ที่ไหน',''));
  if(lastIn!==p.id)return say('เพิ่งเข้ามาในดินแดนธาตุ รอสักครู่');const e=p.er,q=TP()[e];if(q.l>=TMAX)return say('ชุบร่างธาตุ'+ERN[e]+'เต็ม '+TMAX+' ขั้นแล้ว');
  if(Date.now()<tpCd)return say('ร่างกายยังรับปราณธาตุรอบก่อนไม่หมด รอสักครู่');if(TB&&TB.on)return say('กำลังรับทัณฑ์สายฟ้าอยู่');if(!(S.hp>=mhp()*.3))return say('เลือดต่ำกว่า 30% ฟื้นเลือดก่อน');
  if(q.p+1>=need(q.l)&&cnt9(p.uh)<1)return say('รอบนี้จะขึ้นขั้น ต้องใช้'+((I[p.uh]&&I[p.uh].n)||'สมุนไพรประจำถิ่น')+' 1 ต้น ยังไม่มี');
  const c=tpCost(q.l);if(!pay(c,'tp,'+q.l+','+S.step))return say('แต้มฝึกฝนไม่พอ เร่งชุบร่างครั้งนี้ใช้ '+F(c)+' มี '+F(ex()));const l0=q.l,p0=q.p;tpCd=Date.now()+2500;tmT=0;temperTick();
  if(q.l===l0&&q.p===p0){xpg('payb,tp,'+c,()=>{S.exp=ex()+c});return say('เร่งชุบร่างไม่สำเร็จ คืนแต้มฝึกฝนให้แล้ว')}sv();if(q.l===l0)say('ชุบร่างธาตุ'+ERN[e]+' ใช้แต้ม '+F(c)+' อีก '+(need(q.l)-q.p)+' ครั้งขึ้นขั้น '+(q.l+1))};
 /* 3) ความพร้อมรับทัณฑ์และทัณฑ์ของสัตว์อสูร ศิษย์ ผู้อาวุโส */
 const PA=()=>PETAPI9;
 const pets=()=>{try{return PA()?PA().pets():[]}catch(e){return[]}};
 const pNeed=p=>{try{return PA().need(p)}catch(e){return R[p.rm][3]*3}};
 const nps=()=>{try{const p=S.ps;return p&&Array.isArray(p.npcs)?p.npcs.filter(n=>n&&n.n):[]}catch(e){return[]}};
 const nBase=n=>Math.max(0,Math.min((S.step|0)-(n.r==='e'?2:5),(S.step|0)-1));
 const nNorm=n=>{const b=nBase(n);if(!Number.isInteger(n.st84)||n.st84<b)n.st84=b;n.st84=Math.max(0,Math.min(n.st84,Math.max(0,(S.step|0)-1),R.length-1));n.xp84=Number.isFinite(n.xp84)&&n.xp84>0?Math.floor(n.xp84):0;return n};
 window.__NPCST84=n=>{try{return nNorm(n).st84}catch(e){return nBase(n)}};
 const nNeed=n=>R[Math.min(R.length-1,nNorm(n).st84)][3]*3;
 const roleN=n=>n.r==='e'?'ผู้อาวุโส':'ศิษย์';
 const U={/* หน่วยรวม สัตว์อสูรกับคนในสำนัก */
  lv:u=>u.pet?u.o.rm:nNorm(u.o).st84,xp:u=>u.pet?u.o.xp:u.o.xp84,need:u=>u.pet?pNeed(u.o):nNeed(u.o),cap:u=>u.pet?Math.min(S.step|0,R.length-1):Math.max(0,(S.step|0)-1),
  nm:u=>u.pet?'สัตว์อสูร '+u.o.n:roleN(u.o)+' '+u.o.n,id:u=>(u.pet?'p:':'n:')+(u.pet?u.o.id:u.o.n)};
 const units=()=>pets().map(o=>({pet:1,o})).concat(nps().map(o=>({pet:0,o})));
 const gated=u=>{const l=U.lv(u);return !!TRIB[l]&&l<U.cap(u)};
 const ready=u=>Math.max(0,Math.min(100,Math.floor(U.xp(u)/Math.max(1,U.need(u))*100)));
 const setXp=(u,v)=>{v=Math.max(0,Math.floor(v));if(u.pet)u.o.xp=v;else u.o.xp84=v};
 /* ถ่ายปราณ: แต้มฝึกฝนของเจ้าไปเป็นแต้มของเขาเท่ากัน เลื่อนขั้นเองจนถึงขั้นที่ต้องรับทัณฑ์ */
 const lvUp=u=>{let up=0;if(u.pet)return 0;const n=u.o;while(n.xp84>=nNeed(n)&&n.st84<U.cap(u)&&!TRIB[n.st84]){n.xp84-=nNeed(n);n.st84++;up++}if(up&&n.hp!=null)n.hp=1e18;return up};
 const give=(u,a)=>{a=Math.floor(a);if(!(a>0))return 0;if(!pay(a,'gv,'+U.lv(u)))return -1;let up=0;if(u.pet){try{up=PA().gain(u.o,a)|0}catch(e){}}else{u.o.xp84=Math.floor(+u.o.xp84||0)+a;/* รอบ 86: เดิมใช้ |0 แต้มเกิน 2 พันล้านกลายเป็นติดลบ */up=lvUp(u)}sv();return up};
 const room=u=>Math.max(0,U.need(u)-U.xp(u));
 window.__UNIT134={list:()=>units(),need:u=>U.need(u),lv:u=>U.lv(u),feed:(u,a)=>{a=Math.min(Math.floor(a),room(u));if(!(a>0))return null;let up=0;if(u.pet){try{up=PA().gain(u.o,a)|0}catch(e){}}else{u.o.xp84=Math.floor(+u.o.xp84||0)+a;up=lvUp(u)}return{a,up}}};/* รอบ 134 โลกใบเล็ก ไม่หักแต้มเจ้า *//* ถ่ายได้ไม่เกินที่ขาดของขั้นนี้ (ถึงขั้นสูงสุดหรือขั้นทัณฑ์ แต้มเต็มแล้วถ่ายเพิ่มไม่ได้) */
 const giveMenu=u=>{const r=room(u);if(!(r>0))return say(U.nm(u)+(U.lv(u)>=U.cap(u)?' ถึงขั้นสูงสุดที่ตามเจ้าได้แล้ว':' พร้อมแล้ว รอรับทัณฑ์'));
  /* รอบ 89 แก้: เดิมเป็นเปอร์เซ็นต์ของที่ยังขาด ถ่ายซ้ำแล้วความพร้อมขึ้นน้อยลงเรื่อยๆ (10 9 8 7) ผู้เล่นงงว่าจะพร้อมทันได้อย่างไร
     ตอนนี้เป็นเปอร์เซ็นต์ของแต้มทั้งขั้น กดครั้งไหนความพร้อมก็ขึ้นเท่าที่เลือก */
  const nd=Math.max(1,U.need(u));
  const L=[.1,.25,.5].map(f=>{const a=Math.min(ex(),r,Math.ceil(nd*f));return{t:'เพิ่มความพร้อม '+Math.round(f*100)+'% ใช้ '+F(a)+' แต้ม ความพร้อมจะเป็น '+Math.min(100,Math.floor((U.xp(u)+a)/nd*100))+'%',a}}).concat([{t:'เติมจนพร้อม 100% ใช้ '+F(Math.min(ex(),r))+' แต้ม'+(ex()<r?' (แต้มเจ้าไม่พอ ความพร้อมจะเป็น '+Math.min(100,Math.floor((U.xp(u)+ex())/nd*100))+'%)':''),a:Math.min(ex(),r)}]).filter((x,i,A)=>x.a>0&&A.findIndex(y=>y.a===x.a)===i);
  if(!L.length)return say('เจ้าไม่มีแต้มฝึกฝนเหลือให้ถ่าย');
  menu('ถ่ายปราณให้'+U.nm(u)+' ความพร้อม '+ready(u)+'% ขาด '+F(r)+' แต้ม เจ้ามี '+F(ex()),L,{ent:x=>{const up=give(u,x.a);if(up<0)return say('แต้มฝึกฝนไม่พอ');mode='play';mn=null;snd('swell',.55);snd('r_imp_heal_1',.5,.2);mp18('kqi');
   say('ถ่ายปราณ '+F(x.a)+' แต้มให้'+U.nm(u)+(up>0?' เลื่อนขั้นเป็น'+realmName(U.lv(u)):'')+' ความพร้อม '+ready(u)+'%'+(gated(u)?' ต้องรับ'+TRIB[U.lv(u)].n+'ก่อน':'')+' เจ้าเหลือ '+F(ex()))}})};
 /* ทัณฑ์ของสัตว์อสูรและผู้ติดตาม (รอบ 87 ทำใหม่ให้เหมือนทัณฑ์ของผู้เล่น ผู้พัฒนาสั่ง):
    ต้องอยู่ที่โล่งแจ้งนอกเขตปลอดภัยและนอกอาคาร เลือดเต็มอย่างน้อย 90% อสูรอื่นห่างอย่างน้อย 15 ก้าว
    เตรียมตัว 5 นาที (TR_PREP เท่าผู้เล่น) เมฆรวม (TR_CLOUD) แต่ละสายรวมพลัง 10 วินาที (TR_CHARGE) เว้น 2.2 วินาที (TR_GAP)
    สายละ lo ถึง hi ของเลือดสูงสุด เหมือนทัณฑ์ผู้เล่น ความพร้อมไม่เต็ม สายฟ้าแรงขึ้นสูงสุด 80%
    เจ้าของช่วยได้: ตอนสายฟ้ารวมพลัง ใช้วิชาโจมตีสู้สายฟ้า ลดความแรงสายนั้นครั้งละ 15% สูงสุด 60% (TR_FIGHT_CAP เท่าผู้เล่น) / ใช้วิชารักษา ฟื้นเลือดให้เขา 25%
    เจ้าของต้องยืนอยู่ไม่เกิน 6 ก้าวจากจุดรับทัณฑ์ ขยับออกตอนเตรียมตัว = ยกเลิก (รอ 30 นาที) ขยับออกตอนสายฟ้าลง = เขาหนีทัณฑ์ = ล้มเหลว
    ความพร้อมเต็ม 100% เขาเริ่มเตรียมรับทัณฑ์เองเมื่อเงื่อนไขครบ ยังไม่เต็มต้องให้เจ้าอนุญาต */
 const TX={on:0,u:null,ph:'',i:-1,n:0,x:0,y:0,z:'',T:null,t1:0,rem:0,help:0,heal:0,ann:{},rd:100,hp0:0};NL.tx84=TX;
 const posOf=u=>{try{if(u.pet){const o=window.__PET&&window.__PET.o;if(o&&S.petOut===u.o.id&&!o.hid)return{x:o.x,y:o.y,z:o.z}}else{const w=W.find(q=>q.npc==='psfol'&&q.fo&&String(q.n).indexOf(' '+u.o.n+' ')>=0);if(w)return{x:w.x,y:w.y,z:w.z}}}catch(e){}return null};
 const uMx=u=>{try{return u.pet?Math.max(1,PA().mhp(u.o)):Math.max(1,window.__FOSTAT(u.o).mx)}catch(e){return 1}};
 const uHp=u=>{try{return u.pet?Math.max(0,+u.o.hp||0):Math.max(0,window.__FOSTAT(u.o).hp)}catch(e){return 0}};
 const setHp=(u,v)=>{v=Math.max(0,Math.min(uMx(u),Math.round(v)));u.o.hp=v};
 const placeOK=p=>{const z=p&&zoneAt(p.x,p.y);if(!z)return 'ไม่อยู่ในที่ที่รับทัณฑ์ได้';if(z.inn)return 'อยู่ในอาคาร';if(z.safe)return 'อยู่ในเขตปลอดภัย';try{if(noFightAt())return 'เจ้ายืนอยู่ในเขตห้ามต่อสู้'}catch(e){}return ''};
 const day=()=>dayKey();
 const why=u=>{const o=u.o;if(!gated(u))return 'ยังไม่ถึงขั้นที่ต้องรับทัณฑ์';if(o.tf84===day())return 'วันนี้ล้มเหลวต่อทัณฑ์ไปแล้ว ต้องรอวันพรุ่งนี้';if(U.lv(u)>=49&&o.td84===day())return 'วันนี้เพิ่งผ่านทัณฑ์หลอมความว่างเปล่า ต้องรอวันพรุ่งนี้';
  if((+o.tc84||0)>Date.now())return 'เพิ่งยกเลิกการเตรียมรับทัณฑ์ รออีกประมาณ '+Math.ceil(((+o.tc84)-Date.now())/60000)+' นาที';if(TX.on)return 'มีทัณฑ์ของผู้อื่นในสำนักกำลังดำเนินอยู่';if(TB&&TB.on)return 'เจ้ากำลังรับทัณฑ์อยู่';if(S.voy77)return 'เรือกำลังเดินทางไกล';
  if(u.pet){if(S.petOut!==o.id)return 'ต้องเรียกออกมาจากแหวนก่อน'}else{if(o.m>0)return 'กำลังออกภารกิจ';if(o.dt>Date.now())return 'ยังไม่ฟื้นจากบาดเจ็บ'}
  const p=posOf(u);if(!p)return u.pet?'ต้องเรียกออกมายืนข้างกายก่อน':'ต้องพาตามมาข้างกายก่อน';const w=placeOK(p);if(w)return w+' ต้องออกไปที่โล่งแจ้งนอกเขตปลอดภัยเหมือนผู้เล่น';
  if(uHp(u)<uMx(u)*.9)return 'เลือดยังไม่เต็ม ต้องเต็มอย่างน้อย 90 เปอร์เซ็นต์';if(MS.some(m=>!m.dead&&m.k!=='rab'&&Math.hypot(m.x-p.x,m.y-p.y)<=15))return 'มีอสูรอยู่ใกล้เกินไป ต้องห่างอสูรอย่างน้อย 15 ก้าว';return ''};
 const fName=u=>U.nm(u);
 const txSay=t=>{try{say(t)}catch(e){}};
 const txStart=(u,perm)=>{const w=why(u);if(w)return say(fName(u)+' รับทัณฑ์ไม่ได้ '+w);const p=posOf(u),l=U.lv(u),T0=TRIB[l];
  Object.assign(TX,{on:1,u,ph:'prep',i:-1,n:T0.b,x:p.x,y:p.y,z:p.z,T:T0,t1:Date.now()+TR_PREP,rem:0,help:0,heal:0,rd:ready(u),perm:perm?1:0,ox:S.x,oy:S.y});S.trx84={id:U.id(u),d:day(),l};sv();
  txSay((perm?'เจ้าอนุญาตให้':'ความพร้อมเต็ม ')+fName(u)+' เตรียมรับ'+T0.n+' '+T0.b+' สาย อีก 5 นาทีเมฆทัณฑ์จะรวม เขาต้องอยู่ตรงนี้ เจ้าต้องยืนอยู่ไม่เกิน 6 ก้าว ขยับออกไปตอนนี้ทัณฑ์ถูกยกเลิก สายฟ้าไม่ต้องรวมพลัง ฟาดต่อกันทุก 4 วินาที เขาปล่อยพลังสู้สายฟ้าและโคจรปราณรักษาตัวเองได้เอง ระหว่างรอแต่ละสาย ใช้วิชาโจมตีสู้สายฟ้าช่วยเขาได้อีก ลดความแรงสูงสุด 60 เปอร์เซ็นต์ ใช้วิชารักษาฟื้นเลือดให้เขาได้'+(TX.rd<100?' ความพร้อม '+TX.rd+'% สายฟ้าจะแรงกว่าปกติ':''))};
 const pin84=u=>{try{if(!u)return;if(u.pet){const o=window.__PET&&window.__PET.o;if(o&&S.petOut===u.o.id&&!o.hid){o.x=TX.x;o.y=TX.y}}else{const w=W.find(q=>q.npc==='psfol'&&q.fo&&String(q.n).indexOf(' '+u.o.n+' ')>=0);if(w){w.x=TX.x;w.y=TX.y}}}catch(e){}};/* รอบ 96: ผู้รับทัณฑ์ (สัตว์อสูร ผู้อาวุโส ศิษย์) ถูกตรึงไว้ที่จุดรับทัณฑ์ เดินเองไม่ได้ ทัณฑ์จึงไม่ถูกยกเลิกเพราะเขาขยับ */
 const txCancel=(why2,cd)=>{const u=TX.u;TX.on=0;delete S.trx84;if(u&&cd)u.o.tc84=Date.now()+TR_CD;sv();txSay(fName(u)+' '+why2)};
 const txEnd=ok=>{const u=TX.u,o=u.o,l=U.lv(u),need0=U.need(u);TX.on=0;delete S.trx84;
  if(ok){if(u.pet){o.rm=Math.min(R.length-1,l+1);o.xp=Math.max(0,o.xp-need0)}else{o.st84=Math.min(R.length-1,l+1);o.xp84=Math.max(0,o.xp84-need0)}if(l>=49)o.td84=day();try{setHp(u,uMx(u))}catch(e){}
   sv();snd('levelup',.6);snd('swell',.55,.3);mp18('plvup');txSay(fName(u)+' ผ่าน'+TX.T.n+'ครบ '+TX.n+' สาย ร่างถูกสายฟ้าหลอมใหม่ ก้าวสู่'+realmName(U.lv(u)));try{lvUp(u)}catch(e){}return}
  if(l>=49)setXp(u,U.xp(u)-need0);else setXp(u,U.xp(u)*.2);o.tf84=day();o.hp=1;sv();try{if(u.pet)snd('thud_b',.7);else{const AU=window.__AUDIO;if(AU&&AU.seqPlay)uqRun(()=>AU.seqPlay(o.sx==='f'?'fdie':'die',1))}}catch(e){}/* รอบ 230: ผู้อาวุโสหรือศิษย์ล้มเหลวต่อทัณฑ์ ร้องตามเพศของเขา สัตว์อสูรร่างล้ม (เดิมเล่นเสียงตายของเจ้าและส่งรหัสตายของเจ้าให้คนรอบตัว คนรอบตัวนึกว่าเจ้าตาย) */
  txSay(fName(u)+' ล้มเหลวต่อ'+TX.T.n+' ที่สายที่ '+(TX.i+1)+' ร่างแหลกแต่ไม่ตาย '+(l>=49?'แต้มที่ใช้รอบนี้หายไป':'แต้มฝึกฝนหาย 80 เปอร์เซ็นต์')+' ความพร้อมเหลือ '+ready(u)+'% วันนี้รับซ้ำไม่ได้')};
 /* ความแรงแต่ละสาย: ไล่จาก lo ไป hi เหมือนผู้เล่น */
 const bolt=i=>{const T0=TX.T,n=Math.max(1,TX.n-1);return T0.lo+(T0.hi-T0.lo)*(i/n)};
 const txStrike=()=>{const u=TX.u,f=bolt(TX.i),rdm=1+.8*(1-TX.rd/100),red=(u.pet?Math.min(.3,(u.o.st|0)*.015):.1)+(TX.rd>=100?TX172.rdR:0),dmg=f*uMx(u)*(1-Math.min(TR_FIGHT_CAP,TX.help))*rdm*(1-red);
  try{HOOK.tribBolt&&HOOK.tribBolt(TX.x,TX.y,f,0,Math.round(TX.T.r/3))}catch(e){}fx('trb84');if(TX.T.r83)farRumble(TX.x,TX.y,0,Math.round(TX.T.r/3));
  const h=uHp(u)-dmg;setHp(u,h);const pct=Math.max(0,Math.round(h/uMx(u)*100));
  txSay('สายฟ้าสายที่ '+(TX.i+1)+' จาก '+TX.n+' ฟาดลงที่'+fName(u)+(TX.help>0?' สู้ไว้ '+Math.round(Math.min(TR_FIGHT_CAP,TX.help)*100)+'%':'')+(h>0?' เลือดเหลือ '+pct+'%':'')+(h>0&&TX.i+1<TX.n?' สายต่อไปฟาดในอีก '+Math.round(TR_GAP/1000)+' วินาที':''));
  if(!(h>0))return txEnd(false);if(TX.i+1>=TX.n)return txEnd(true);TX.ph='after';TX.t1=Date.now()+TR_GAP;TX.help=.3;TX.sh=0;TX.sfS=0};
 /* รอบ 172 (ผู้บงการ: ศิษย์รับทัณฑ์ไม่ได้ ตายตลอด ให้ช่วยตัวเอง สู้สายฟ้าเอง รักษาตัวเองได้): เดิมสายฟ้ารวมทั้งทัณฑ์ 117 ถึง 416 เปอร์เซ็นต์ของเลือด ไม่มีเจ้าของช่วยตายแน่
    ตอนนี้ระหว่างรอแต่ละสาย ผู้รับทัณฑ์ปล่อยพลังสู้สายฟ้าเองทุก 1.3 วินาที ลดความแรง 10 เปอร์เซ็นต์ต่อครั้ง (รวมกับที่เจ้าช่วย ไม่เกินเพดานเดิม 60) / โคจรปราณรักษาตัวเองสายละครั้ง ศิษย์และสัตว์อสูร 12 ผู้อาวุโส 18 เปอร์เซ็นต์
    ความพร้อมเต็ม 100 ต้านทานเพิ่ม 15 เปอร์เซ็นต์ / ความพร้อมเต็มรับเองได้ผ่านทุกขั้น (จำลองแล้ว เลือดต่ำสุดราว 27 เปอร์เซ็นต์ที่ขั้นสูงสุด) ความพร้อมไม่เต็มยังล้มเหลวได้ */
 const TX172={sfI:1300,sfA:.1,hD:.12,hE:.18,rdR:.15,n:0,h:0,err:0};NL.tx172=TX172;
 const txSelf=now=>{try{if(!TX.on||!(TX.ph==='cloud'||TX.ph==='after'))return;const u=TX.u;if(!u||!(uHp(u)>0))return;
   if(now>=(TX.sft||0)){TX.sft=now+TX172.sfI;const b=TX.help;TX.help=Math.min(TR_FIGHT_CAP,TX.help+TX172.sfA);if(TX.help>b){TX172.n++;TX.sfS=(TX.sfS|0)+1;try{fx('trb84')}catch(e){}if(TX.sfS===1)txSay(fName(u)+' ปล่อยพลังสู้สายฟ้าเอง ต้านทานสวรรค์')}}
   if(!TX.sh&&TX.t1-now<=TR_GAP*.5){TX.sh=1;const mx=uMx(u),hp0=uHp(u);if(hp0<mx){const hl=(!u.pet&&u.o.r==='e')?TX172.hE:TX172.hD;setHp(u,hp0+mx*hl);TX172.h++;txSay(fName(u)+' โคจรปราณรักษาตัวเอง เลือด '+Math.round(uHp(u)/mx*100)+'%')}}}catch(e){TX172.err++}};
 /* เจ้าของช่วย: วิชาโจมตีตอนรวมพลัง / วิชารักษาตอนไหนก็ได้หลังเมฆรวม */
 const near=()=>Math.hypot(S.x-TX.x,S.y-TX.y)<=6;
 NL.txHelp=k=>{try{if(!TX.on||!near()||!k)return;if(k.heal){if(TX.ph==='prep')return;const u=TX.u;setHp(u,uHp(u)+uMx(u)*.25);TX.heal++;return txSay('เจ้าถ่ายปราณรักษา'+fName(u)+' เลือด '+Math.round(uHp(u)/uMx(u)*100)+'%')}
   if((TX.ph==='cloud'||TX.ph==='after'||TX.ph==='charge')&&!k.buff&&!k.sp){const b=TX.help;TX.help=Math.min(TR_FIGHT_CAP,TX.help+.15);if(TX.help>b)txSay('เจ้าใช้วิชาสู้สายฟ้าแทน'+fName(TX.u)+' ลดความแรงสายถัดไปแล้ว '+Math.round(TX.help*100)+'%')}}catch(e){}};
 T(0,()=>{try{const ou=useSlot;if(ou._r87)return;const f=function(i){const id=S.slots&&S.slots[i],k=id&&SK[id],r=ou.apply(this,arguments);try{if(r&&k)NL.txHelp(k)}catch(e){}return r};f._r87=1;useSlot=f}catch(e){err84('ช่วยรับทัณฑ์',e)}});
 setInterval(()=>{try{const now=Date.now();
   if(TX.on){const u=TX.u;pin84(u);const p=posOf(u);
    if(TX.ph==='prep'){/* รอบ 98: เขารับทัณฑ์เอง เจ้าของเดินไปไหนก็ได้ ทัณฑ์ไม่ถูกยกเลิก */
     if(!p){TX.miss=TX.miss||now;if(now-TX.miss<3000)return}else TX.miss=0;
     if(!p||Math.hypot(p.x-TX.x,p.y-TX.y)>6)return txCancel('การเตรียมรับทัณฑ์ถูกยกเลิก เพราะเขาออกจากจุดรับทัณฑ์ ไม่เสียแต้ม ต้องรอ 30 นาทีจึงเริ่มใหม่ได้',1);
     const left=Math.ceil((TX.t1-now)/1000),RM=[240,180,120,60,30,10];while(TX.rem<RM.length&&left<=RM[TX.rem]){if(left>0)txSay('อีก '+(left>=60?Math.round(left/60)+' นาที':left+' วินาที')+' เมฆทัณฑ์จะรวมเหนือ'+fName(u));TX.rem++}
     if(now>=TX.t1){TX.ph='cloud';TX.t1=now+TR_CLOUD;TX.help=.3;TX.sh=0;TX.sfS=0;TX.sft=0;fx('trb84');txSay('เมฆดำรวมตัวเหนือ'+fName(u)+' ฟ้ามืดลง ทัณฑ์เริ่มแล้ว ห้ามพาเขาหนี')}return}
    if(!p){TX.miss=TX.miss||now;if(now-TX.miss<3000)return;TX.i=Math.max(0,TX.i);return txEnd(false)}TX.miss=0;/* รอบ 172: หาตำแหน่งไม่เจอชั่วครู่ (จุดในโลกถูกสร้างใหม่) ไม่นับว่าหนีทัณฑ์ ต้องหายเกิน 3 วินาที */
    if(Math.hypot(p.x-TX.x,p.y-TX.y)>6){TX.i=Math.max(0,TX.i);return txEnd(false)}
    txSelf(now);
    if(TX.ph==='cloud'&&now>=TX.t1){TX.i++;txStrike();return}/* รอบ 161: ไม่มีช่วงรวมพลัง สายฟ้าฟาดทันที */
    if(TX.ph==='charge'){txStrike();return}
    if(TX.ph==='after'&&now>=TX.t1){TX.i++;txStrike()}return}
   if(mode!=='play'||!(S.hp>0))return;units().forEach(u=>{if(!gated(u)||ready(u)<100||u.o.hold84)return;const w=why(u),k=U.id(u);if(!w&&!TX.on)return txStart(u,0);
    if(w&&now>(TX.ann[k]||0)){TX.ann[k]=now+1800000;txSay(fName(u)+' ความพร้อมเต็ม 100% พร้อมรับ'+TRIB[U.lv(u)].n+' แต่ตอนนี้'+w)}})}catch(e){err84('ทัณฑ์ผู้ติดตาม',e)}},500);
 /* ปิดเกมหรือหลุดกลางทัณฑ์: ตอนเตรียมตัว = ยกเลิก ไม่เสียอะไร / หลังเมฆรวม = ล้มเหลว (เหมือนผู้เล่น) */
 T(4000,()=>{try{const x=S.trx84;if(!x||typeof x!=='object')return;delete S.trx84;const u=units().find(q=>U.id(q)===x.id);if(!u){sv();return}const l=U.lv(u);if(l!==x.l){sv();return}
   if(x.ph!=='go'){sv();return say(U.nm(u)+' ยกเลิกการเตรียมรับทัณฑ์ที่ค้างอยู่ ไม่เสียแต้ม')}
   const n0=U.need(u);if(l>=49)setXp(u,U.xp(u)-n0);else setXp(u,U.xp(u)*.2);u.o.tf84=x.d;sv();say(U.nm(u)+' ล้มเหลวต่อทัณฑ์เพราะเจ้าออกจากเกมกลางคัน แต้มลดลง')}catch(e){err84('ทัณฑ์ค้าง',e)}});
 setInterval(()=>{try{if(TX.on&&TX.ph!=='prep'&&S.trx84&&S.trx84.ph!=='go'){S.trx84.ph='go';sv()}}catch(e){}},1000);
 const trbMenu=()=>{if(TX.on&&TX.ph==='prep')return menu(fName(TX.u)+' กำลังเตรียมรับทัณฑ์',[{t:'ยกเลิกการเตรียมรับทัณฑ์ (รอ 30 นาทีจึงเริ่มใหม่ได้)',a:'c'},{t:'ให้เตรียมต่อ',a:'k'}],{ent:y=>{mode='play';mn=null;if(y.a==='c')txCancel('ยกเลิกการเตรียมรับทัณฑ์แล้ว ไม่เสียแต้ม',1)}});
  const L=units().filter(gated).map(u=>({t:U.nm(u)+' '+realmName(U.lv(u))+' ความพร้อม '+ready(u)+'% ต้องรับ'+TRIB[U.lv(u)].n+(u.o.hold84?' ระงับรับเองไว้':''),u}));
  if(!L.length)return say('ยังไม่มีใครถึงขั้นต้องรับทัณฑ์ ถ่ายปราณให้ก่อน');
  menu('ความพร้อมรับทัณฑ์',L,{ent:x=>{const u=x.u,r=ready(u);
   menu(U.nm(u)+' ความพร้อม '+r+'%',[{t:r>=100?'ให้เริ่มเตรียมรับทัณฑ์ตอนนี้':'อนุญาตให้รับทัณฑ์ทั้งที่ยังไม่พร้อม สายฟ้าจะแรงกว่าปกติ',a:'go'},{t:u.o.hold84?'ยกเลิกการระงับ ให้รับทัณฑ์เองเมื่อพร้อม':'ระงับไม่ให้รับทัณฑ์เองเมื่อพร้อม',a:'hold'},{t:'ถ่ายปราณเพิ่มความพร้อม',a:'give'}],{ent:y=>{mode='play';mn=null;
    if(y.a==='hold'){u.o.hold84=u.o.hold84?0:1;sv();return say(U.nm(u)+(u.o.hold84?' จะไม่รับทัณฑ์เองจนกว่าเจ้าจะสั่ง':' จะรับทัณฑ์เองเมื่อความพร้อมเต็ม'))}
    if(y.a==='give')return giveMenu(u);if(r<10)return say('ความพร้อมต่ำกว่า 10% ถ่ายปราณเพิ่มก่อน');
    if(r<100)return conf('อนุญาตให้'+U.nm(u)+'รับทัณฑ์ทั้งที่ความพร้อมแค่ '+r+'% สายฟ้าแต่ละสายจะแรงขึ้น '+Math.round(.8*(100-r))+'% ถ้าล้มเหลวแต้มของเขาหาย ไม่ตาย แต่วันนี้รับซ้ำไม่ได้',()=>txStart(u,1));txStart(u,0)}})}})};
 const unitMenu=pet=>{const L=units().filter(u=>!!u.pet===pet).map(u=>({t:U.nm(u)+' '+realmName(U.lv(u))+' ความพร้อม '+ready(u)+'%'+(gated(u)?' ต้องรับทัณฑ์':'')+(U.lv(u)>=U.cap(u)?' ถึงขั้นสูงสุดแล้ว':''),u}));
  if(!L.length)return say(pet?'เจ้ายังไม่มีสัตว์อสูร จับได้ด้วยแหวนเก็บอสูร':'สำนักของเจ้ายังไม่มีผู้อาวุโสหรือศิษย์ที่ตั้งชื่อแล้ว');menu(pet?'ถ่ายปราณให้สัตว์อสูรของเจ้า':'ถ่ายปราณให้ผู้อาวุโสและศิษย์',L,{ent:x=>{mode='play';mn=null;giveMenu(x.u)}})};
 const help84='เลื่อนขั้นด้วยปุ่ม B / ฝึกวิชาโจมตี แรงขึ้นขั้นละ 5% สูงสุด 10 ขั้น / เร่งชุบร่างกายในดินแดนธาตุ ยังเจ็บตัวและใช้สมุนไพรเหมือนเดิม / ถ่ายปราณให้สัตว์อสูร ขึ้นได้ถึงขั้นเท่าเจ้า / ถ่ายปราณให้ผู้อาวุโสและศิษย์ ขึ้นได้ถึงต่ำกว่าเจ้าหนึ่งขั้น / ทุกคนต้องรับทัณฑ์สายฟ้าที่ขั้นเดียวกับผู้เล่น / ความพร้อมถึง 100% เตรียมรับทัณฑ์เอง ยังไม่ถึงต้องให้เจ้าอนุญาต สายฟ้าจะแรงขึ้น / รับทัณฑ์ที่โล่งแจ้งนอกเขตปลอดภัย เลือดเต็ม ห่างอสูร 15 ก้าว เตรียมตัว 5 นาที / เจ้ายืนห่างไม่เกิน 6 ก้าว ใช้วิชาโจมตีสู้สายฟ้าช่วยได้ ลดความแรงสูงสุด 60% / ใช้วิชารักษาฟื้นเลือดให้เขาได้ / ล้มเหลวไม่ตาย แต้มหาย รับซ้ำวันถัดไป';
 const xpMenu=()=>{menu('ใช้แต้มฝึกฝน มีอยู่ '+F(ex())+' '+realmName(S.step),[{t:'ฝึกวิชาให้แรงขึ้น',a:'sk'},{t:'เร่งชุบร่างกาย (ต้องอยู่ในดินแดนธาตุ)',a:'tp'},{t:'ถ่ายปราณให้สัตว์อสูรของเจ้า',a:'pet'},{t:'ถ่ายปราณให้ผู้อาวุโสและศิษย์',a:'npc'},{t:'ความพร้อมรับทัณฑ์ และอนุญาตให้รับทัณฑ์',a:'trb'},{t:'แบ่งแต้มจากการล่าให้ผู้อาวุโสและศิษย์ที่ตามอยู่ '+(S.fsh90?'เปิด':'ปิด'),a:'fsh'},{t:'คู่มือ วิธีใช้แต้มฝึกฝน ถ่ายปราณ และการรับทัณฑ์ของสัตว์อสูรและผู้ติดตาม',a:'h'}],
  {ent:x=>{if(x.a==='h'){if(window.__GOPEN&&window.__GOPEN.fol89)return window.__GOPEN.fol89();return readL('วิธีใช้แต้มฝึกฝน',help84)}mode='play';mn=null;if(x.a==='sk')return skMenu();if(x.a==='tp')return tpFast();if(x.a==='pet')return unitMenu(true);if(x.a==='npc')return unitMenu(false);if(x.a==='trb')return trbMenu();if(x.a==='fsh'&&window.__FSH90)return window.__FSH90()}})};
 NL.u84={units,U,lvUp,posOf,room,gated};
 A.xp84=xpMenu;NL.xpMenu=xpMenu;if(!KEYS['S+x'])KEYS['S+x']='xp84';if(!MAIN.some(m=>m[1]==='S+KeyX'))MAIN.push(['ใช้แต้มฝึกฝน ฝึกวิชา เร่งชุบร่าง ถ่ายปราณให้สัตว์อสูรและผู้ติดตาม (Shift X)','S+KeyX']);
 window.__PTRB84=p=>{try{return !!TRIB[p.rm]}catch(e){return false}};
 /* ---------- คู่มือ ข่าว ตัวตรวจ ---------- */
 try{GUIDE.nl80&&(()=>{const og=GUIDE.nl80;GUIDE.nl80=()=>og().concat([{t:'12 แดนรอยแยกนภา: 10 สถานที่ขั้นหลอมความว่างเปล่า ขั้นละหนึ่งที่ ไปด้วยเรือเหาะระดับสูงสุด อสูรแรงกว่ามาตรฐานสามเท่า แต่ละที่มีบอส สมุนไพร และสมบัติประจำถิ่น ไปถึงแต่ละที่ปลดล็อกเนื้อเรื่องหนึ่งบท กด Shift V'},
   {t:'13 บันทึกอสูร: อสูรทุกตัวในดินแดนใจกลางและดินแดนลับโบราณมีเชื้อสาย ที่มา และตำนาน เข้าใกล้ครั้งแรกจดลงบันทึก กด Shift V เลือกบันทึกอสูร'},{t:'14 ใช้แต้มฝึกฝน กด Shift X: '+help84}])})()}catch(e){}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{for(let m=50;m<60;m++){const id='nl'+m;if(!PM[id])is.push('แดนรอยแยกนภา: ไม่มี '+id);if(!LEG['nlm'+m]||!LEG['nlb'+m])is.push('ตำนาน: ไม่มีของขั้น '+m)}
   Object.keys(MD).filter(k=>/^(nl[mb]\d\d|sr\d[abc][mb])$/.test(k)).forEach(k=>{if(!LEG[k])is.push('ตำนาน: อสูร '+k+' ไม่มีตำนาน')});if(!(I.s18_4&&I.s18_4.far>=59))is.push('เรือระดับสูงสุดไปแดนรอยแยกนภาไม่ได้');
   if(!I.nlw5a||!I.nla5b||!RECIPES.nlforge5)is.push('ศาสตราระดับหลอมความว่างเปล่าหาย');if(STO.length<14)is.push('เนื้อเรื่องดินแดนใจกลางไม่ครบ');if(typeof window.__PTRB84!=='function'||typeof window.__NPCST84!=='function')is.push('ทัณฑ์ผู้ติดตาม: ตัวเชื่อมหาย')}catch(e){is.push('รอบ 84: ตัวตรวจพัง '+e.message)}});
 CHK.push(()=>{const o=[];try{const s=S.skm84;if(s&&typeof s==='object')Object.keys(s).forEach(k=>{if(!SK[k]||!(s[k]>=1&&s[k]<=10))o.push('ฝึกวิชา: ค่าผิด '+k)});if(TX.on&&!TX.u)o.push('ทัณฑ์ผู้ติดตาม: ไม่มีผู้รับ')}catch(e){o.push('รอบ 84 '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'แดนรอยแยกนภา ขั้นหลอมความว่างเปล่า ตำนานอสูร ใช้แต้มฝึกฝน ผู้ติดตามรับทัณฑ์',b:[
  'แดนรอยแยกนภา 10 สถานที่ใหม่ทางใต้สุดของทวีปจูเชว่ ขั้นหลอมความว่างเปล่าขั้นละหนึ่งที่ ไปด้วยเรือเหาะระดับสูงสุด อสูรแรงกว่ามาตรฐานสามเท่า มีบอส สมุนไพร และสมบัติประจำถิ่นทุกที่ ศาสตราระดับใหม่ตีที่เมืองกบฏมาร',
  'อสูรทุกตัวในดินแดนใจกลางและดินแดนลับโบราณมีเชื้อสาย ที่มา และตำนาน เข้าใกล้ครั้งแรกจดลงบันทึกอสูร เนื้อเรื่องแดนรอยแยกนภาปลดล็อกทีละบทเมื่อไปถึง กด Shift V',
  'กด Shift X ใช้แต้มฝึกฝน ฝึกวิชาโจมตีให้แรงขึ้น เร่งชุบร่างกาย ถ่ายปราณให้สัตว์อสูร ผู้อาวุโส และศิษย์',
  'สัตว์อสูร ผู้อาวุโส และศิษย์ ต้องรับทัณฑ์สายฟ้าที่ขั้นเดียวกับผู้เล่น ความพร้อมเต็มรับเองได้ ยังไม่พร้อมต้องให้เจ้าอนุญาต',
  'การต่อสู้ขั้นหลอมความว่างเปล่าสะเทือนฟ้าดิน แผ่นดินสั่น มิติฉีกเสียงดังแควก เศษสายฟ้าแตกกระจาย ยิ่งขั้นสูงยิ่งแรงและได้ยินไกล ทัณฑ์ขั้นนี้ได้ยินไปทั่วดินแดน']})}catch(e){err84('ข่าว',e)}
 }
 /* ---------- รอบที่ 85 (14 พ.ย.): ความสามารถขั้นหลอมความว่างเปล่า ฉีกมิติเดินทางเอง จิตสัมผัสกว้างขึ้น วิชาชุดใหม่ สุสานจูเชว่ ----------
    คัมภีร์วิถีเซียน: ผู้หลอมความว่างเปล่าฉีกมิติเดินทางได้ แต่ใช้ปราณมหาศาล ฟื้นช้า ในรอยแยกมีรอยร้าวและใบมีดมิติ ประมาทแล้วร่างแหลกได้ เดินทางไกลข้ามแดนต้องไปเป็นกลุ่มช่วยกันค้ำรอยแยก
    ฝืนลิขิตฟ้า: สุสานจูเชว่ในภูเขาจูเชว่ จูเชว่รุ่นแรกผูกดวงจิตกับผลึกดาวบำเพ็ญ
    ฉีกมิติ (Shift T): ไปได้เฉพาะที่เคยไป ใช้แต้มฝึกฝน หินสูง และปราณ 60 เปอร์เซ็นต์ ยืนนิ่งรวมพลัง 20 ถึง 60 วินาที หลังฉีก 10 นาทีปราณฟื้นช้าเหลือหนึ่งในสี่
     ใกล้ (แดนเดียวกัน) ใบมีดมิติ 6% / กลาง (ข้ามแดนในดินแดนใจกลาง) 15% / ไกลมาก (ข้ามทวีป) ต้องมีพลังโจมตีรวมถึง 1,000 ล้าน (รอบ 86 ผู้พัฒนาสั่ง) แข็งแกร่งพอไปคนเดียวได้แต่อันตราย อ่อนกว่านั้นต้องร่วมพลังกับผู้หลอมความว่างเปล่าคนอื่นที่ยืนใกล้ ยิ่งพลังรวมสูงยิ่งปลอดภัย 35% ที่ 1,000 ล้าน ลดลงถึง 6% คนร่วมฉีกช่วยลดคนละ 2%
     ใบมีดมิติฉีกเลือด 25 ถึง 80 เปอร์เซ็นต์ (ชุบร่างธาตุทองต้านได้ถึง 30%) เลือดไม่พอร่างขาดตาย
    ค่าที่เก็บในเซฟ: S.vz85 ที่ที่เคยไป (ทวีปรอบนอก) S.vt85q เวลาที่ปราณกลับมาฟื้นปกติ */
 {
 const err85=(w,e)=>err('รอบ 85 '+w,e);
 /* ---------- วิชาหลอมความว่างเปล่า 6 วิชา (ครูอยู่ทุ่งรอยร้าวนภา) ---------- */
 const VSK=[['void_palm','ฝ่ามือฉีกมิติ',50,400000000,{c:12000000,cd:6,rng:15,m:45},'ฝ่ามือเดียวฉีกมิติตรงหน้าเป็นรอย แรงกระแทกผ่านรอยแยกเข้าถึงตัวศัตรู ตีเดี่ยวระยะไกล แรงกว่ากระบี่เทพแปลงกายหนึ่งเท่าครึ่ง'],
  ['void_step','ก้าวข้ามมิติ',51,500000000,{c:6000000,cd:10,sp:'blink',len:30,rng:0},'ก้าวผ่านรอยแยกมิติไปข้างหน้าไกลสุด 30 ก้าว ผ่านสิ่งกีดขวางได้ ไกลกว่าเคลื่อนย้ายพริบตาของทารกวิญญาณ'],
  ['void_sword','กระบี่ตัดความว่างพันลี้',53,700000000,{c:18000000,cd:14,rng:16,m:27,aoe:14,ct:3},'รวมพลังสามวินาที กระบี่ตัดผ่านความว่างเปล่า ฟันทุกเป้าในวงกว้างรอบเป้าหลัก'],
  ['void_seal','ผนึกมิติกักขัง',55,900000000,{c:20000000,cd:120,sp:'domain',r:20,st:6,dur:14,rng:0},'ผนึกมิติรอบตัว 20 ก้าว อสูรในเขตขยับไม่ได้ 6 วินาที อาณาเขตอยู่ 14 วินาที'],
  ['void_thunder','ฉีกฟ้าแยกดิน',57,1500000000,{c:30000000,cd:20,rng:16,m:65},'ฉีกฟ้าเป็นรอยแยกในพริบตา ไม่ต้องรวมพลัง อัสนีจากความว่างเปล่าฟาดเป้าเดียว แรงที่สุดในเกม'],
  ['void_body','กายาความว่างเปล่า',58,1200000000,{c:25000000,cd:240,buff:1,dur:150},'ร่างกายครึ่งหนึ่งอยู่ในความว่างเปล่า ลดความเสียหายที่ได้รับ 50 เปอร์เซ็นต์ นาน 150 วินาที']];
 VSK.forEach(v=>{try{if(!SK[v[0]])sk7(v[0],v[1],v[2],v[3],v[4]);SK[v[0]].n=v[1]+' [หลอมความว่างเปล่า]';SKT[v[0]].tier='หลอมความว่างเปล่า';SKD[v[0]]=v[5]}catch(e){err85('วิชา',e)}});
 try{TC9.void85={tier:5,ids:VSK.map(v=>v[0]).filter(id=>SK[id]&&SKT[id])};NPC7.void85=n=>teach9(n,'void85');NPCDO.void85='สอนวิชาขั้นหลอมความว่างเปล่า 6 วิชา';VD.npc_void85=.5;
  const p=PM.nl50;if(p){const a=arrOf(p);npc({z:p.id,n:'ผู้เฒ่าเฝ้ารอยร้าว ครูวิชาขั้นหลอมความว่างเปล่า',x:a[0]+46,y:a[1]+8,npc:'void85'})}}catch(e){err85('ครูวิชา',e)}
 /* ---------- ประตูสุสานจูเชว่ ที่ประตูผนึกเขาจูเชว่ ---------- */
 try{NPCDO.zq85='เข้าสุสานจูเชว่ (เฉพาะผู้ผ่านทัณฑ์หลอมความว่างเปล่า)';VD.npc_zq85=.5;const p=PM.nl59;
  if(p){const l=p.lm&&p.lm[0],x=l?p.r[0]+l[1]+3:arrOf(p)[0]+60,y=l?p.r[1]+l[2]:arrOf(p)[1];npc({z:p.id,n:'ผู้เฝ้าประตูผนึก ทางเข้าสุสานจูเชว่',x,y,npc:'zq85'})}
  NPC7.zq85=n=>menu(n.n,[{t:'ขอเข้าสุสานจูเชว่',a:'in'},{t:'ฟังเรื่องสุสานจูเชว่',a:'h'}],{ent:x=>{mode='play';mn=null;if(x.a==='h')return readL('สุสานจูเชว่',['สุสานของจูเชว่รุ่นแรก ผู้ก่อตั้งแคว้นจูเชว่','มีสามชั้น ระเบียงวิหคชาด ห้องโลงศิลา และแท่นผลึกดาวบำเพ็ญ','อสูรแรงกว่ามาตรฐาน 3 เท่า 5 เท่า และ 8 เท่าตามชั้น','บอสชั้นกลาง 6 เท่า บอสชั้นใน 10 เท่า ต้องรวมทีม','เข้าได้เฉพาะผู้ผ่านทัณฑ์หลอมความว่างเปล่า ข้างในฆ่ากันได้','ของสมบัติเกิดใหม่ทุกชั่วโมง']);
   if(!((S.step|0)>=50))return say('เจ้ายังไม่ผ่านทัณฑ์หลอมความว่างเปล่า เข้าไม่ได้');enterSr(6)}})}catch(e){err85('ประตูสุสาน',e)}
 /* ---------- จิตสัมผัส: ขั้นหลอมความว่างเปล่ากด A รับรู้ไกล 60 ถึง 96 ก้าว บอสในแผนที่เดียวกันไกล 250 ก้าว ผู้เล่นรอบตัว และจุดสมบัติไกล 40 ก้าว ---------- */
 const senseR=()=>(S.step|0)>=50?60+((S.step|0)-50)*4:0;NL.senseR=senseR;
 /* รอบ 87 แก้บัค: เดิมแทนที่ปุ่ม A ทั้งหมด ทำให้กด Shift S เปลี่ยนหมวดไม่ได้ ค้างที่หมวดผู้คนแล้วบอกว่าไม่มีอสูร ตอนนี้ใช้ปุ่ม A เดิมทุกอย่าง (หมวดผู้คนและร้านค้า สัตว์อสูรของผู้เล่นอื่น สัตว์อสูรของเจ้า) แค่ขยายรัศมี */
 window.__SENSE85=()=>senseR();
 /* ---------- ฉีกมิติเดินทางเอง (Shift T) ---------- */
 const VTA={vt85c:[['crackle',.55,0],['swell',.45,.15],['crackle',.5,.4]],vt85o:[['crackle',.7,0],['crackle',.65,.12],['portal',.75,.25],['blink',.7,.6],['whoosh',.55,.7]],vt85x:[['hit_slash',.85,0],['crackle',.75,.05],['hit_slash',.8,.18],['crackle',.7,.25],['thud_b',.7,.3]]};
 const VTL={vt85c:'รวมพลังฉีกมิติ ขอบรอยแยกสั่นดังแควก',vt85o:'รอยแยกมิติเปิด ก้าวเข้ามิติ',vt85x:'ใบมีดมิติฉีกร่างกลางรอยแยก'};
 try{Object.keys(VTA).forEach(c=>{ACT[c]=VTA[c];if(AU.PLA&&AU.ACTREG){AU.PLA[c]=VTA[c];if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}if(AU.PLR)AU.PLR[c]=70});const U=window.__KNUSE=window.__KNUSE||[];Object.keys(VTL).forEach(c=>U.push([c,VTL[c]]))}catch(e){err85('เสียงฉีกมิติ',e)}
 const VZ=()=>{let o=S.vz85;if(!o||typeof o!=='object'||Array.isArray(o))o=S.vz85={};return o};
 let vzL='';setInterval(()=>{try{const z=zoneAt(S.x,S.y);if(!z||z.id===vzL)return;vzL=z.id;if(z.nl77||z.inn||srOf(z.id))return;const o=VZ();if(!o[z.id]){o[z.id]=1;sv()}}catch(e){}},2000);
 const landOf=(x,y)=>{const z=zoneAt(x,y);if(!z)return'';if(!z.nl77)return'outer';const row=Math.floor((y-30000)/3000);return row<=2?'sea':row<=5?'zq':'rift'};
 const LN={outer:'ทวีปรอบนอก',sea:'ทะเลดาวกระจาย',zq:'ทวีปจูเชว่',rift:'แดนรอยแยกนภา'};
 const K={near:{xp:.005,sh:20,w:20,bl:.06,n:'ใกล้ แดนเดียวกัน'},mid:{xp:.012,sh:60,w:35,bl:.15,n:'ข้ามแดนในดินแดนใจกลาง'},far:{xp:.03,sh:200,w:60,bl:.35,n:'ไกลมาก ข้ามทวีป'}};const PTH=1e9;/* พลังโจมตีรวมขั้นต่ำข้ามทวีป */
 const kindOf=d=>{const a=landOf(S.x,S.y),b=landOf(d.x,d.y);if((a==='outer')!==(b==='outer'))return'far';return a===b?'near':'mid'};
 const xpC=k=>Math.ceil(R[Math.min(R.length-1,S.step|0)][3]*K[k].xp);
 const dests=()=>{const L=[],here=zoneAt(S.x,S.y),s=st();P.forEach(p=>{if(!s.seen[p.id]||(p.min||0)>(S.step|0)||(here&&here.id===p.id))return;const a=arrOf(p);L.push({t:p.n+' '+p.rg,x:a[0]+20,y:a[1],id:p.id})});
  try{const D=(window.__T11&&window.__T11.DEST)||[],o=VZ();D.forEach(d=>{if(!o[d.id]||(d.min||0)>(S.step|0)||(here&&here.id===d.id))return;const q=zoneAt(d.x,d.y);if(!q||q.id!==d.id)return;L.push({t:d.t+' ทวีปรอบนอก',x:d.x,y:d.y,id:d.id})})}catch(e){}return L};
 const VT={on:0,t1:0,d:null,k:'',x:0,y:0,z:'',nx:0,g:1,n:0,blade:0,die:0};NL.vt85=VT;
 /* ผู้ร่วมฉีก: ผู้เล่นขั้น 50 ขึ้นไปห่างไม่เกิน 6 ก้าวที่กำลังรวมพลังฉีกมิติ (ได้ยินเสียงรหัส vt85c ภายใน 12 วินาที) พลังของผู้ร่วมคิดจากพลังโจมตีพื้นฐานของขั้นเขา (ไม่รู้อุปกรณ์ของเขา คิดต่ำไว้ก่อน) */
 const grpP=()=>{const r={n:1,p:Math.max(0,+atk()||0)};try{const vc=HOOK.vc&&HOOK.vc(),SP=window.__SPAS,now=Date.now(),z=(zoneAt(S.x,S.y)||{}).id;if(!vc)return r;vc.liveList().forEach(v=>{if(!(v.lv>=50)||v.z!==z||Math.hypot(v.x-S.x,v.y-S.y)>6)return;const o=SP&&SP.others&&SP.others[v.id];if(o&&o.lc&&now-(o.lc.vt85c||0)<12000){r.n++;r.p+=R[Math.min(R.length-1,v.lv|0)][0]}})}catch(e){}return r};const grp=()=>grpP().n;NL.vtGrp=grpP;
 const blade=(k,G)=>{if(k!=='far')return K[k].bl;const r=Math.max(1e-9,G.p/PTH);return Math.max(.06,Math.min(.35,.35/Math.pow(r,1.5))-.02*(G.n-1))};NL.vtBlade=blade;
 const why=()=>{if(!((S.step|0)>=50))return 'ต้องถึงขั้นหลอมความว่างเปล่าก่อนจึงฉีกมิติเดินทางเองได้';if(TB&&TB.on)return 'กำลังรับทัณฑ์สายฟ้า';if(S.voy77||window.__SHTRV)return 'เรือกำลังแล่น';const z=zoneAt(S.x,S.y);if(!z)return 'ตำแหน่งผิดปกติ';
  if(z.inn||/^bd_|^ps_/.test(z.id))return 'ฉีกมิติในอาคารหรือในเรือไม่ได้ ออกไปที่โล่งก่อน';if(srOf(z.id))return 'มิติในดินแดนลับและสุสานถูกผนึกไว้ ฉีกออกไม่ได้ ต้องเดินออกทางประตู';if(S.fl||S.alt>0)return 'ต้องยืนบนพื้นก่อน';
  if(MS.some(m=>!m.dead&&m.ag&&m.z===z.id&&dist(S,m)<=12))return 'มีอสูรไล่ตีอยู่ใกล้ รวมสมาธิฉีกมิติไม่ได้';return ''};
 const tearMenu=()=>{const w=why();if(w)return say(w);if(VT.on)return say('กำลังรวมพลังฉีกมิติอยู่ อีก '+Math.ceil((VT.t1-Date.now())/1000)+' วินาที');const L=dests();if(!L.length)return say('ยังไม่มีที่ที่เคยไปให้ฉีกมิติไป');
  const G=grpP();L.forEach(d=>{const k=kindOf(d),c=K[k];d.k=k;d.t=d.t+' '+c.n+' ใช้แต้มฝึกฝน '+F(xpC(k))+' หินวิญญาณ '+priceFull(c.sh*10000)+' ปราณ 60% รวมพลัง '+c.w+' วินาที '+(k==='far'?(G.p>=PTH?'พลังรวม '+F(Math.round(G.p))+' ไปได้ โอกาสเจอใบมีดมิติ '+Math.round(blade(k,G)*100)+'%':'ต้องมีพลังโจมตีรวม 1,000 ล้าน ตอนนี้ '+F(Math.round(G.p))+' ต้องร่วมพลังกับคนอื่น'):'โอกาสเจอใบมีดมิติ '+Math.round(c.bl*100)+'%')});
  L.sort((a,b)=>['near','mid','far'].indexOf(a.k)-['near','mid','far'].indexOf(b.k));
  menu('ฉีกมิติเดินทาง ปราณ '+Math.round(S.qi/mqi()*100)+'% พลังโจมตี '+F(Math.round(+atk()||0)),L,{ent:d=>{mode='play';mn=null;const k=d.k,c=K[k],xp=xpC(k);
   if(k==='far'){const G=grpP();if(G.p<PTH)return say('ไกลข้ามทวีป พลังโจมตีรวมต้องถึง 1,000 ล้าน ตอนนี้ '+F(Math.round(G.p))+(G.n>1?' จาก '+G.n+' คน':'')+' ให้คนอื่นยืนห่างไม่เกิน 6 ก้าวแล้วฉีกพร้อมกัน')}
   conf('ฉีกมิติไป'+d.t.split(' ')[0]+' '+c.n+' ใช้แต้มฝึกฝน '+F(xp)+' หินวิญญาณ '+priceFull(c.sh*10000)+' และปราณ 60 เปอร์เซ็นต์ ยืนนิ่ง '+c.w+' วินาที ขยับแล้วรอยแยกปิด ปราณที่ใช้ไปเสียเปล่า หลังฉีก 10 นาทีปราณฟื้นช้าลงเหลือหนึ่งในสี่ '+(k==='far'?'เสี่ยงใบมีดมิติ '+Math.round(blade(k,grpP())*100)+'% ยิ่งพลังรวมสูงยิ่งปลอดภัย':'เสี่ยงใบมีดมิติ '+Math.round(c.bl*100)+'%')+' ใบมีดมิติฉีกเลือด 25 ถึง 80 เปอร์เซ็นต์ เลือดไม่พอร่างขาดตาย',()=>vtPay(d,k))}})};
 /* รอบ 86 แก้บัค: เดิมเช็กหินด้วย S.sh|0 คนที่มีหินสูงเกิน 2 พันล้านก้อนกลายเป็นติดลบ และจ่ายได้แค่หินสูง แก้ให้จ่ายผ่านเมนูชำระเงินของเกม เลือกหินระดับไหนก็ได้หรือรวมหลายระดับ มีทอน */
 const chk=(k)=>{const w=why();if(w)return w;const xp=xpC(k);if(!(S.qi>=mqi()*.6))return 'ปราณไม่พอ ฉีกมิติต้องใช้ปราณ 60 เปอร์เซ็นต์ ตอนนี้ '+Math.round(S.qi/mqi()*100)+'%';if((+S.exp||0)<xp)return 'แต้มฝึกฝนไม่พอ ต้องใช้ '+F(xp);if(k==='far'&&grpP().p<PTH)return 'พลังโจมตีรวมยังไม่ถึง 1,000 ล้าน';return ''};
 const vtPay=(d,k)=>{const w=chk(k);if(w)return say(w);payMenu(K[k].sh*10000,'ฉีกมิติไป'+d.t.split(' ')[0],()=>vtStart(d,k,1),()=>{if(mode==='menu'){mode='play';mn=null}},'vt,'+k)};
 const vtStart=(d,k,paid)=>{const w=chk(k);if(w){if(paid)payBack(K[k].sh*10000,'vt');return say(w+(paid?' คืนหินวิญญาณให้แล้ว':''))}const c=K[k],xp=xpC(k);
  xpg('vtx,'+k+','+S.step,()=>{S.exp=Math.floor(+S.exp-xp)});S.qi=Math.max(0,S.qi-mqi()*.6);S.vt85q=Date.now()+600000;sv();const z=zoneAt(S.x,S.y);
  Object.assign(VT,{on:1,t1:Date.now()+c.w*1000,d,k,x:S.x,y:S.y,z:z.id,nx:0,g:1});VT.n++;fx('vt85c');
  say('ฉีกมิติไป'+d.t.split(' ')[0]+' ยืนนิ่ง '+c.w+' วินาที'+(k==='far'?' ผู้ร่วมฉีกต้องยืนใกล้':''))};
 const vtCancel=m=>{VT.on=0;sv();snd('fizzle',.5);say(m+' รอยแยกปิดลง แต้มและหินที่จ่ายไม่คืน')};
 const vtGo=()=>{const d=VT.d,k=VT.k;VT.on=0;const G=grpP();if(k==='far'&&G.p<PTH)return vtCancel('พลังรวมไม่พอค้ำรอยแยกข้ามทวีป ผู้ร่วมฉีกไม่อยู่ครบ');const g=G.n;VT.g=g;
  const ch=blade(k,G),now=Date.now();let msg='';
  if(Math.random()<ch){VT.blade++;fx('vt85x');const rs=Math.min(.3,lvOf('metal')*ERS/100),dm=Math.round(mhp()*(.25+Math.random()*.55)*(1-rs));
   if(!godOn()&&S.hp<=dm){VT.die++;sv();return die('ใบมีดมิติฉีกร่างเจ้าขาดกลางรอยแยก')}if(!godOn())S.hp=Math.max(1,S.hp-dm);msg=' กลางรอยแยกเจอใบมีดมิติ ฉีกร่างเสียเลือด '+F(dm)+(rs>0?' ชุบร่างธาตุทองต้านไว้ '+Math.round(rs*100)+'%':'')}
  posAllow(3000);S.x=d.x;S.y=d.y;S.med=false;posNote();try{render()}catch(e){}fx('vt85o');sv();
  say('ถึง'+(((zoneAt(S.x,S.y)||{}).n)||d.t)+msg+(k==='far'&&g>1?' พร้อมผู้ร่วมฉีก '+(g-1)+' คน':'')+' ปราณฟื้นช้าไปอีก 10 นาที')};
 setInterval(()=>{try{if(!VT.on)return;const now=Date.now();if(S.x!==VT.x||S.y!==VT.y)return vtCancel('ขยับตัวระหว่างรวมพลัง');if(!(S.hp>0))return vtCancel('บาดเจ็บหนัก');if(TB&&TB.on)return vtCancel('ทัณฑ์สายฟ้าเริ่ม');
   if(now>=VT.nx){VT.nx=now+4000;fx('vt85c')}if(now>=VT.t1)vtGo()}catch(e){err85('ฉีกมิติ',e);VT.on=0}},500);
 /* ปราณฟื้นช้าหลังฉีกมิติ: การฟื้นตามธรรมชาติเหลือหนึ่งในสี่ (โอสถฟื้นปราณยังได้เต็ม) */
 let lq=null;setInterval(()=>{try{const now=Date.now();if(!(S.vt85q>now)){lq=null;return}if(lq!=null&&S.qi>lq){const d=S.qi-lq;if(d<mqi()*.05)S.qi=lq+d*.25}lq=S.qi}catch(e){}},500);
 A.vt85=tearMenu;NL.tearMenu=tearMenu;NL.vtPay=vtPay;/* รอบ 236: ไม่เปิด vtStart ออกหน้าต่างแล้ว (เรียกจากคอนโซลโดยอ้างว่าจ่ายแล้ว จะได้เงินคืนฟรีทุกครั้งที่เงื่อนไขไม่ผ่าน) ใช้ภายในบล็อกนี้ที่เดียวผ่าน vtPay */if(!KEYS['S+t'])KEYS['S+t']='vt85';if(!MAIN.some(m=>m[1]==='S+KeyT'))MAIN.push(['ฉีกมิติเดินทางไปที่ที่เคยไป ขั้นหลอมความว่างเปล่า (Shift T)','S+KeyT']);
 /* ---------- คู่มือ ข่าว ตัวตรวจ ---------- */
 try{GUIDE.nl80&&(()=>{const og=GUIDE.nl80;GUIDE.nl80=()=>og().concat([{t:'15 ฉีกมิติเดินทาง กด Shift T: ขั้นหลอมความว่างเปล่าไปที่ที่เคยไปได้เอง ใช้แต้มฝึกฝน หินวิญญาณ และปราณ 60 เปอร์เซ็นต์ ยืนนิ่งรวมพลัง 20 ถึง 60 วินาที หลังฉีกปราณฟื้นช้า 10 นาที เสี่ยงใบมีดมิติ ข้ามทวีปต้องมีพลังโจมตีรวม 1,000 ล้าน แข็งแกร่งพอไปคนเดียวได้แต่อันตราย อ่อนกว่านั้นต้องร่วมพลังกับผู้หลอมความว่างเปล่าคนอื่น ยิ่งพลังรวมสูงยิ่งปลอดภัย'},
   {t:'16 จิตสัมผัส: ขั้นหลอมความว่างเปล่า ปุ่ม A ทุกหมวดรับรู้ได้ไกล 60 ก้าวขึ้นไป ขั้นละ 4 ก้าว (ขั้นอื่น 39 ก้าว) กด Shift S เปลี่ยนหมวดเหมือนเดิม และรู้สึกถึงสมบัติซ่อนไกล 40 ก้าว'},{t:'17 วิชาหลอมความว่างเปล่า 6 วิชา เรียนที่ผู้เฒ่าเฝ้ารอยร้าว ทุ่งรอยร้าวนภา'},
   {t:'18 สุสานจูเชว่: คุยกับผู้เฝ้าประตูผนึกที่ประตูผนึกเขาจูเชว่ เข้าได้เมื่อผ่านทัณฑ์หลอมความว่างเปล่า สามชั้น ระเบียงวิหคชาด ห้องโลงศิลา แท่นผลึกดาวบำเพ็ญ อสูรแรงกว่าดินแดนลับทุกแห่ง เนื้อเรื่องต่อจากแดนรอยแยกนภา'}])})()}catch(e){}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{VSK.forEach(v=>{if(!SK[v[0]]||!SKT[v[0]]||!SKD[v[0]])is.push('วิชาหลอมความว่างเปล่า: ไม่มี '+v[0])});if(!TC9.void85||TC9.void85.ids.length!==VSK.length)is.push('วิชาหลอมความว่างเปล่า: ครูสอนไม่ครบ');
   if(!W.some(w=>w.npc==='void85'))is.push('วิชาหลอมความว่างเปล่า: ไม่มีครู');if(!W.some(w=>w.npc==='zq85'&&w.z==='nl59'))is.push('สุสานจูเชว่: ไม่มีผู้เฝ้าประตู');['sr6a','sr6b','sr6c'].forEach(id=>{if(!Z.some(z=>z.id===id))is.push('สุสานจูเชว่: ไม่มีชั้น '+id)});
   if(KEYS['S+t']!=='vt85')is.push('ฉีกมิติ: ปุ่ม Shift T ชนกับปุ่มอื่น')}catch(e){is.push('รอบ 85: ตัวตรวจพัง '+e.message)}});
 CHK.push(()=>{const o=[];try{if(VT.on&&!VT.d)o.push('ฉีกมิติ: ไม่มีปลายทาง');if(S.vz85&&typeof S.vz85!=='object')o.push('ฉีกมิติ: ข้อมูลที่เคยไปเสีย')}catch(e){o.push('รอบ 85 '+e.message)}return o});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'ฉีกมิติเดินทาง จิตสัมผัส วิชาหลอมความว่างเปล่า สุสานจูเชว่',b:[
  'ขั้นหลอมความว่างเปล่ากด Shift T ฉีกมิติไปที่ที่เคยไปเองได้ ใช้แต้มฝึกฝน หินวิญญาณ และปราณ 60 เปอร์เซ็นต์ ยืนนิ่งรวมพลัง หลังฉีกปราณฟื้นช้า 10 นาที เสี่ยงใบมีดมิติฉีกร่าง ข้ามทวีปต้องมีพลังโจมตีรวม 1,000 ล้าน คนเดียวหรือร่วมพลังกันก็ได้',
  'จิตสัมผัสขั้นหลอมความว่างเปล่ากว้างขึ้น ปุ่ม A ทุกหมวดรับรู้ได้ไกลขึ้น รู้สึกถึงสมบัติซ่อนไกลขึ้น',
  'วิชาหลอมความว่างเปล่า 6 วิชา เรียนที่ผู้เฒ่าเฝ้ารอยร้าว ทุ่งรอยร้าวนภา',
  'สุสานจูเชว่เปิดแล้วที่ประตูผนึกเขาจูเชว่ สามชั้น อสูรเฝ้าสุสานแรงที่สุดในเกม เนื้อเรื่องต่ออีกสามบท']})}catch(e){err85('ข่าว',e)}
 }
 /* ---------- รอบที่ 87 (14 พ.ย. 23:04): ผู้พัฒนาสั่ง ----------
    1 ทัณฑ์ของสัตว์อสูรและผู้ติดตามทำเหมือนผู้เล่น (อยู่ใน r84) เจ้าของช่วยสู้สายฟ้าและรักษาได้
    2 เสียงหายใจของสัตว์อสูรเลี้ยงเอาออก ย้ายมาเป็นเสียงหายใจหอบของผู้เล่นตอนใกล้ตาย (เลือดต่ำกว่า 20%) คนรอบตัวได้ยินเหมือนกัน (กฎหมวด 18)
    3 ปุ่ม A ใช้ของเดิม ขยายรัศมีอย่างเดียว (r85) 4 อสูรตกชิ้นส่วนของตัวเอง (gen.py nlp_) 5 สงครามสำนัก แต้ม 10 20 50 100 อสูรชั้นละ 55 ตัว
    ตัวตรวจกันพลาดซ้ำ: คำว่านิยายในข้อความผู้เล่น / ของตกเป็นชิ้นส่วนอสูรอื่น / อสูรแปลกปลอมในสงครามสำนัก */
 {
 const err87=(w,e)=>err('รอบ 87 '+w,e);
 const ND={nd87:[['breath',.6,0]]};
 try{Object.keys(ND).forEach(c=>{ACT[c]=ND[c];if(AU.PLA&&AU.ACTREG){AU.PLA[c]=ND[c];if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}if(AU.PLR)AU.PLR[c]=30});const U=window.__KNUSE=window.__KNUSE||[];U.push(['nd87','หายใจหอบตอนใกล้ตาย'])}catch(e){err87('เสียงหายใจ',e)}
 const NDS={n:0};NL.nd87=NDS;
 setInterval(()=>{try{if(!(S.hp>0)||!(mode==='play'||mode==='menu'))return;const r=S.hp/Math.max(1,mhp());if(r>=.2)return;NDS.n++;fx('nd87')}catch(e){}},2600);
 const PARTS=['king_core','lion_core','phx_down','leo_scale','king_fang','hide','leo_fang','venom','phx_feather','lion_ember','snake_gall','king_blood','scale','ape_bone','wolf_fur','snake_fang','bsnake_pearl','lion_mane','sw_lion','tusk','gold_tusk','bear_crystal','ape_sinew','wpn_hi'];
 const vis=()=>{const L=[];try{Object.keys(SKD).forEach(k=>L.push(SKD[k]));Object.keys(IDESC).forEach(k=>L.push(IDESC[k]));NEWS.forEach(n=>{L.push(n.h||'',n.t||'');(n.b||n.x||[]).forEach(x=>L.push(String(x)))});Object.values(window.__LEG84||{}).forEach(a=>a.forEach(x=>L.push(x)));(window.__STO84||[]).forEach(c=>L.push(c[1],c[2]));if(typeof GUIDE.nl80==='function')GUIDE.nl80().forEach(g=>L.push(g.t||''))}catch(e){}return L};
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   const bad=vis().filter(t=>/นิยาย|คัมภีร์วิถีเซียน/.test(String(t)));if(bad.length)is.push('ข้อความผู้เล่นมีคำว่านิยาย '+bad.length+' ที่ เช่น '+String(bad[0]).slice(0,40));
   Object.keys(BOSS_DROP).filter(k=>/^(nl[mb]\d\d|sr\d[abc][mb])$/.test(k)).forEach(k=>{const d=BOSS_DROP[k]||[];if(d.some(e=>PARTS.includes(e.id)))is.push('ของตก: '+k+' ตกชิ้นส่วนอสูรอื่น');if(!d.some(e=>e.id==='nlp_'+k&&I[e.id]))is.push('ของตก: '+k+' ไม่มีชิ้นส่วนของตัวเอง')});
   MS.filter(m=>/^sw\d$/.test(m.z)).forEach(m=>{if(/^(nl|sr)\d|^nl[mb]/.test(m.k))is.push('สงครามสำนัก: มีอสูรแปลกปลอม '+m.k)});
   if(!ACT.nd87)is.push('เสียงหายใจใกล้ตาย: ไม่มีรหัสเสียง');if(typeof window.__SENSE85!=='function')is.push('จิตสัมผัส: ตัวขยายรัศมีหาย')}catch(e){is.push('รอบ 87: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-14',c:[C_ITEM],h:'ทัณฑ์สัตว์อสูรเหมือนผู้เล่น อสูรตกของของตัวเอง สงครามสำนักแต้มเพิ่ม',b:[
  'สัตว์อสูร ผู้อาวุโส และศิษย์ รับทัณฑ์เหมือนผู้เล่น ต้องอยู่ที่โล่งแจ้งนอกเขตปลอดภัย เลือดเต็ม ห่างอสูร 15 ก้าว เตรียมตัว 5 นาที เจ้าต้องยืนอยู่ใกล้ไม่เกิน 6 ก้าว ระหว่างสายฟ้ารวมพลังใช้วิชาโจมตีสู้สายฟ้าช่วยเขาได้ ลดความแรงสูงสุด 60 เปอร์เซ็นต์ ใช้วิชารักษาฟื้นเลือดให้เขาได้',
  'สัตว์อสูรเลี้ยงไม่มีเสียงหายใจแล้ว เหลือเสียงร้องประจำตัว ผู้เล่นที่เลือดต่ำกว่า 20 เปอร์เซ็นต์จะมีเสียงหายใจหอบ คนรอบตัวได้ยิน',
  'อสูรและบอสในดินแดนใจกลาง ดินแดนลับโบราณ และสุสานจูเชว่ ตกชิ้นส่วนของตัวเอง ไม่ตกชิ้นส่วนของอสูรชนิดอื่นแล้ว',
  'สงครามสำนัก อสูรชั้นละ 55 ตัว ฆ่าได้ตัวละ 10 20 50 100 แต้มตามชั้น']})}catch(e){err87('ข่าว',e)}
 }
 /* ---------- รอบที่ 88 (15 พ.ย. 00:01): ผู้พัฒนาสั่ง ----------
    1 คู่มือศาสตรา: สร้างอาวุธทุกชนิดต้องไปหาอะไร และความต่างของอาวุธทุกชิ้น (เปิดจากคู่มือเกม ปุ่ม U)
      ทุกบรรทัดคำนวณจากข้อมูลจริงของเกมตอนเปิด (สูตร RECIPES ร้าน SH9/SHOP ร้านดินแดนใจกลาง ของตก BOSS_DROP/MD.it ที่อยู่อสูร Z.mons/NL.P/MS)
      จึงตรงกับของจริงเสมอ แม้เพิ่มของใหม่ภายหลัง ไม่เขียนตัวเลขเอง
    2 แต้มสงครามสำนักชั้นที่ 1 = 10 ผู้พัฒนายืนยันแล้ว
    3 แก้บัค: ประกาศล่าสุดตอนเข้าเกมค้างเป็นข่าวเก่าของรอบ 77 (ย้ายข่าวรอบ 77 ไปก่อน __R78__ ใน r77.js) */
 {
 const err88=(w,e)=>err('รอบ 88 '+w,e);
 const F8=v=>Math.floor(+v||0).toLocaleString('en-US');
 const HN=['','กระท่อมไม้ไผ่ริมลำธาร','เรือนไม้สนบนเนินเขา','ถ้ำพำนักใต้ภูเขาวิญญาณ','คฤหาสน์เซียนกลางหุบเมฆ','วังเซียนลอยฟ้า'];
 const zn8=id=>{try{const z=Z.find(q=>q&&q.id===id);if(z&&z.n)return z.n;const p=(NL.P||[]).find(q=>q&&q.id===id);return p&&p.n||''}catch(e){return''}};
 const isW=id=>!!I[id]&&I[id].u==='eq'&&+I[id].atk>0;
 const kindOf=id=>{try{return NL.kindOf(id)}catch(e){return'sword'}};
 const WKT=()=>NL.WKT||{},WEF=()=>NL.WEF||{};
 const KO=['sword','saber','spear','halb','staff','hammer','axe','fan','whip','claw','flute','bell','mirror'];
 const have=id=>{try{return(S.inv||[]).filter(a=>a&&a.id===id).reduce((s,a)=>s+(+a.q||0),0)}catch(e){return 0}};
 const npcName=w=>{const z=/^nlb_/.test(w.z||'')?'':zn8(w.z);return w.n+(z&&w.n.indexOf(z)<0?' ('+z+')':'')};
 let IX=null,IXT=0;
 const build=()=>{if(IX&&Date.now()-IXT<60000)return IX;
  const craft={},shop={},drop={},usedBy={};
  Object.keys(RECIPES).forEach(st=>{const L=RECIPES[st];if(!Array.isArray(L))return;L.forEach(r=>{if(!r||!I[r.o]||!r.m||typeof r.m!=='object')return;(craft[r.o]=craft[r.o]||[]).push({st,m:r.m})})});
  const addS=(id,w)=>{if(!I[id])return;const a=shop[id]=shop[id]||[];if(!a.includes(w))a.push(w)};
  const npcAt=k=>{const o=[];W.forEach(w=>{if(w&&w.npc===k&&w.n){const t=npcName(w);if(!o.includes(t))o.push(t)}});return o};
  /* ร้านทวีปรอบนอก: ร้านที่มีใน SH9 ใช้รายการ SH9 (ร้านจริงขายตามนี้) ร้านที่ไม่มีใน SH9 ใช้ SHOP */
  Object.keys(SH9).forEach(k=>{const T=SH9[k];if(!T||!Array.isArray(T.list)||/^nlx_/.test(k))return;const ws=npcAt(k);T.list.forEach(id=>ws.forEach(w=>addS(id,w)))});
  Object.keys(SHOP).forEach(k=>{if(SH9[k])return;const L=SHOP[k];if(!Array.isArray(L))return;const ws=npcAt(k);L.forEach(id=>ws.forEach(w=>addS(id,w)))});
  /* ร้านดินแดนใจกลาง: แต่ละนครขายต่างกัน ถามรายการจากตัวจัดร้านของรอบ 80 */
  W.forEach(w=>{try{if(!w||!w.n||!/^nls_/.test(w.npc||'')||!/^nlc_/.test(w.z||''))return;const key=NL.nlKey&&NL.nlKey(w.z,w.npc.slice(4));if(!key||!SH9[key]||!Array.isArray(SH9[key].list))return;SH9[key].list.forEach(id=>addS(id,w.n))}catch(e){}});
  Object.keys(MD).forEach(k=>{const d=MD[k];if(!d||!d.n)return;(BOSS_DROP[k]||[]).forEach(x=>{if(x&&x.id&&I[x.id])(drop[x.id]=drop[x.id]||[]).push({k,p:x.p})});
   (Array.isArray(d.it)?d.it:[]).forEach(id=>{if(I[id]&&!(drop[id]||[]).some(q=>q.k===k))(drop[id]=drop[id]||[]).push({k,p:null})})});
  Object.keys(craft).forEach(o=>{if(!isW(o))return;craft[o].forEach(c=>Object.keys(c.m).forEach(m=>{const a=usedBy[m]=usedBy[m]||[];if(!a.includes(o))a.push(o)}))});
  const wp=Object.keys(I).filter(isW);
  IX={craft,shop,drop,usedBy,wp,loc:{}};IXT=Date.now();return IX};
 const locOf=k=>{const X=build();if(X.loc[k])return X.loc[k];const a=[];try{Z.forEach(z=>{if(z&&Array.isArray(z.mons)&&z.mons.includes(k)&&z.n&&!a.includes(z.n))a.push(z.n)});(NL.P||[]).forEach(p=>{if(p&&(p.mk===k||p.bk===k)&&p.n&&!a.includes(p.n))a.push(p.n)});MS.forEach(m=>{if(m&&m.k===k){const n=zn8(m.z);if(n&&!a.includes(n))a.push(n)}})}catch(e){}return X.loc[k]=a};
 const isBoss=k=>{try{return BOSSES.includes(k)||!!(typeof BOSSREQ!=='undefined'&&BOSSREQ[k])||/^nlb|^sr\d[abc]b/.test(k)}catch(e){return false}};
 const pctT=p=>p==null?'':+p>=1?' ตกทุกครั้ง':' โอกาส '+Math.max(1,Math.round(+p*100))+' เปอร์เซ็นต์';
 const stNames=st=>{if(st==='shipforge')return['ห้องหลอมศาสตราในเรือเหาะระดับสูงสุดของเจ้า'];if(/^hm54_\d$/.test(st))return[];const o=[];W.forEach(w=>{if(w&&w.n&&(w.npc===st||w.npc==='nlcr_'+st)){const t=npcName(w);if(!o.includes(t))o.push(t)}});return o};
 const homeT=id=>{const X=build();let t=9;(X.craft[id]||[]).forEach(c=>{const m=/^hm54_(\d)$/.exec(c.st);if(m)t=Math.min(t,+m[1])});return t>5?0:Math.max(4,t)};/* ห้องหลอมในบ้านมีตั้งแต่บ้านระดับ 4 */
 const whereCraft=id=>{const X=build(),o=[];(X.craft[id]||[]).forEach(c=>stNames(c.st).forEach(n=>{if(!o.includes(n))o.push(n)}));const h=homeT(id);if(h)o.push('ห้องหลอมศาสตราในบ้านของเจ้า ตั้งแต่'+HN[h]+'ขึ้นไป');return o};
 /* วัตถุดิบหาได้ที่ไหน */
 const srcOf=(id,deep)=>{const X=build(),o=[];const dr=(X.drop[id]||[]).slice().sort((a,b)=>(isBoss(a.k)-isBoss(b.k))||((MRM[a.k]||0)-(MRM[b.k]||0)));
  dr.slice(0,4).forEach(q=>{const L=locOf(q.k);o.push('ตกจาก'+(isBoss(q.k)&&!/บอส/.test(MD[q.k].n)?'บอส ':'')+MD[q.k].n+pctT(q.p)+(L.length?' อยู่ที่'+L.slice(0,2).join(' และ'):''))});
  if(dr.length>4)o.push('และอสูรอื่นอีก '+(dr.length-4)+' ชนิด');
  const sh=X.shop[id]||[];if(sh.length)o.push('ซื้อได้ที่'+sh.slice(0,3).join(' / ')+(sh.length>3?' และอีก '+(sh.length-3)+' ร้าน':'')+(I[id].p?' ราคา '+priceFull(I[id].p):''));
  if(!deep&&X.craft[id]){const w=whereCraft(id);if(w.length)o.push('สร้างได้ที่'+w.slice(0,2).join(' / ')+(w.length>2?' และอีก '+(w.length-2)+' ที่':''))}
  if(/^sp_/.test(id))o.push('แลกด้วยแต้มคุณูปการที่ร้านคุณูปการของสำนักนั้น เฉพาะศิษย์ของสำนักนั้น');
  if(id==='sw_wood')o.push('ผู้ฝึกตนใหม่ทุกคนได้ตั้งแต่เริ่มเกม');
  if(I[id]&&I[id].prm)o.push('ซื้อได้ในร้านหยกเซียน กด F7 เลือก ชุดเกราะและกระบี่ร้านหยก แรงขึ้นเองตามขั้นของเจ้า');/* รอบ 160 */
  return o};
 const reqT=id=>LV[id]?'ต้องถึง'+realmName(LV[id])+' ก่อนจึงใช้ได้':'ใช้ได้ตั้งแต่เริ่มฝึกตน';
 const kName=k=>WKT()[k]||'กระบี่';
 const wLine=id=>{const d=I[id],h=have(id);return d.n+' โจมตี +'+F8(d.atk)+' '+(LV[id]?'ต้องถึง'+realmName(LV[id]):'ใช้ได้ทันที')+(build().craft[id]?' สร้างได้':'')+(S.wpn===id?' ถืออยู่':h?' มีแล้ว '+h+' ชิ้น':'')};
 const BACK=t=>({t:t||'กลับ',back:1});
 let open;
 const detail=(id,back)=>{const X=build(),d=I[id],k=kindOf(id),e=WEF()[k]||['','',''];const same=X.wp.filter(q=>kindOf(q)===k).sort((a,b)=>(+I[b].atk||0)-(+I[a].atk||0));
  const L=[{t:d.n},{t:'ชนิด'+kName(k)+': '+e[0]},{t:'ทักษะประจำอาวุธ '+e[1]+': '+e[2]},{t:'พลังโจมตี +'+F8(d.atk)+' แรงเป็นอันดับ '+(same.indexOf(id)+1)+' จาก '+same.length+' ชิ้นของชนิด'+kName(k)},{t:reqT(id)}];
  const rc=X.craft[id]||[],seen={};
  rc.forEach(c=>{const sig=JSON.stringify(c.m);if(seen[sig])return;seen[sig]=1;const w=[];rc.filter(q=>JSON.stringify(q.m)===sig).forEach(q=>stNames(q.st).forEach(n=>{if(!w.includes(n))w.push(n)}));
   const hh=rc.filter(q=>JSON.stringify(q.m)===sig).some(q=>/^hm54_/.test(q.st))&&homeT(id);if(hh)w.push('ห้องหลอมศาสตราในบ้านของเจ้า ตั้งแต่'+HN[hh]+'ขึ้นไป');if(!w.length)return;
   const ok=Object.keys(c.m).every(m=>have(m)>=c.m[m]);
   L.push({t:'สร้างได้ที่ '+w.join(' / ')+(ok?' ตอนนี้วัตถุดิบครบแล้ว':' ใช้วัตถุดิบ '+Object.keys(c.m).length+' อย่าง ดูบรรทัดถัดไป')});
   Object.keys(c.m).forEach(m=>{if(!I[m])return;const s=srcOf(m,1);L.push({t:'วัตถุดิบ '+I[m].n+' ต้องใช้ '+F8(c.m[m])+' มีอยู่ '+F8(have(m))+(s.length?' หาได้: '+s.join(' / '):''),m})})});
  const s2=srcOf(id,1);if(s2.length)L.push({t:'หาศาสตรานี้ได้อีกทาง: '+s2.join(' / ')});
  if(!rc.length&&!s2.length)L.push({t:'ศาสตรานี้ไม่มีขายและสร้างไม่ได้'});
  L.push({t:'หลอมยกระดับ จารึก และย้ายความเข้มได้ที่ช่างหลอมศาสตรา ห้องหลอมในบ้าน และห้องหลอมในเรือเหาะ'});
  L.push(BACK());
  menu('ศาสตรา '+d.n,L,{ent:x=>{if(x.back)return back();if(x.m)return matMenu(x.m,()=>detail(id,back));say(x.t,1)}})};
 const matMenu=(m,back)=>{const X=build(),s=srcOf(m,0),u=(X.usedBy[m]||[]).slice().sort((a,b)=>(+I[a].atk||0)-(+I[b].atk||0));
  const L=[{t:I[m].n+' มีอยู่ '+F8(have(m))}].concat((s.length?s:['ไม่มีที่หา']).map(t=>({t:'หาได้: '+t})));
  L.push({t:'ใช้สร้างศาสตรา '+u.length+' ชิ้น กด Enter ที่ชื่อศาสตราเพื่อดูรายละเอียด'});u.forEach(id=>L.push({t:wLine(id),id}));L.push(BACK());
  menu('วัตถุดิบ '+I[m].n,L,{ent:x=>{if(x.back)return back();if(x.id)return detail(x.id,()=>matMenu(m,back));say(x.t,1)}})};
 const listMenu=(title,ids,back)=>{const L=ids.slice().sort((a,b)=>(+I[a].atk||0)-(+I[b].atk||0)).map(id=>({t:wLine(id),id}));if(!L.length)return say(title+' ยังไม่มีศาสตรา');L.push(BACK());
  menu(title+' '+(L.length-1)+' ชิ้น เรียงจากเบาไปแรง',L,{ent:x=>{if(x.back)return back();detail(x.id,()=>listMenu(title,ids,back))}})};
 const kindMenu=(onlyCraft)=>{const X=build();const L=KO.map(k=>{const ids=X.wp.filter(id=>kindOf(id)===k&&(!onlyCraft||X.craft[id]));return{t:kName(k)+' '+ids.length+' ชิ้น'+(onlyCraft?'':' สร้างได้ '+ids.filter(id=>X.craft[id]).length+' ชิ้น'),k,ids}}).filter(x=>x.ids.length);L.push(BACK());
  menu(onlyCraft?'ศาสตราที่สร้างได้ เลือกชนิด':'ศาสตราทั้งหมด เลือกชนิด',L,{ent:x=>{if(x.back)return open();listMenu((onlyCraft?'ศาสตราที่สร้างได้ ชนิด':'ศาสตราชนิด')+kName(x.k),x.ids,()=>kindMenu(onlyCraft))}})};
 const kindsDiff=()=>{const X=build();return KO.map(k=>{const e=WEF()[k];if(!e)return null;const n=X.wp.filter(id=>kindOf(id)===k).length;return{t:kName(k)+': '+e[0]+' ทักษะประจำอาวุธ '+e[1]+': '+e[2]+' ในเกมมี '+n+' ชิ้น'}}).filter(Boolean)};
 const rules=()=>{const X=build(),nc=X.wp.filter(id=>X.craft[id]).length,ns=X.wp.filter(id=>(X.shop[id]||[]).length).length,nd=X.wp.filter(id=>(X.drop[id]||[]).length).length;
  return[{t:'ศาสตรามี 13 ชนิด กระบี่ ดาบ ทวน ง้าว กระบอง ค้อน ขวาน พัด แส้ กรงเล็บ ขลุ่ย ระฆัง กระจก แต่ละชนิดมีทักษะประจำอาวุธที่ทำงานจริงตอนตี ดูหัวข้อความต่างของอาวุธ 13 ชนิด'},
   {t:'ทั้งเกมมีศาสตรา '+X.wp.length+' ชิ้น สร้างได้ '+nc+' ชิ้น มีขายในร้าน '+ns+' ชิ้น ได้จากอสูรและบอส '+nd+' ชิ้น'},
   {t:'ความแรงของศาสตราดูที่พลังโจมตี ศาสตราขั้นสูงต้องถึงขั้นพลังที่บอกไว้ก่อนจึงใช้ได้'},
   {t:'สร้างศาสตรา: เก็บวัตถุดิบให้ครบ ไปหาช่างหรือร้านที่สร้างได้ เลือกสร้างของ วัตถุดิบถูกหักแล้วได้ศาสตราเข้ากระเป๋า'},
   {t:'วัตถุดิบส่วนใหญ่ได้จากอสูรและบอส ของที่อสูรตกเข้ากระเป๋าเอง อสูรแต่ละชนิดตกของของตัวเอง บางอย่างซื้อได้ที่ร้าน'},
   {t:'ศาสตราดินแดนใจกลางตีที่ช่างศาสตราในโรงหลอมศาสตราของนครในดินแดนใจกลาง ใช้สมบัติของบอสประจำถิ่นและแก่นอสูร แต่ละนครตีศาสตราคนละระดับ'},
   {t:'ห้องหลอมศาสตราในบ้านมีตั้งแต่'+HN[4]+' ห้องหลอมในเรือเหาะมีในเรือระดับสูงสุด'},
   {t:'หลอมยกระดับ จารึก และย้ายความเข้มได้ที่ช่างหลอมศาสตรา ห้องหลอมในบ้าน และห้องหลอมในเรือเหาะ ได้ศาสตราใหม่แล้วย้ายความเข้มจากชิ้นเก่ามาได้'},
   {t:'ในคู่มือนี้ เลือกศาสตราแล้วกด Enter ฟังว่าสร้างที่ไหน ต้องหาวัตถุดิบอะไร จากอสูรตัวไหน อยู่ที่ไหน และตอนนี้เจ้ามีกี่ชิ้น กด Enter ที่วัตถุดิบเพื่อดูที่หาทั้งหมด'}]};
 const flat=(t,L,back)=>{L=L.concat([BACK()]);menu(t,L,{ent:x=>{if(x.back)return back();say(x.t,1)}})};
 open=()=>{try{build()}catch(e){err88('สร้างคู่มือ',e);return say('คู่มือศาสตรายังไม่พร้อม ลองใหม่อีกครั้ง')}
  const X=build();
  menu('คู่มือศาสตรา',[{t:'หลักการสร้างและเลือกศาสตรา',a:'r'},{t:'ความต่างของอาวุธ 13 ชนิด',a:'k'},{t:'ศาสตราที่สร้างได้ แยกตามชนิด ต้องหาอะไรบ้าง',a:'c'},{t:'ศาสตราทั้งหมด แยกตามชนิด',a:'w'},{t:'ศาสตราที่เจ้าใช้ได้ตอนนี้ เรียงจากแรงสุด',a:'u'},{t:'วัตถุดิบสร้างศาสตราทั้งหมด หาได้ที่ไหน',a:'m'},BACK('กลับคู่มือเกม')],{ent:x=>{try{
   if(x.back)return A.guide();if(x.a==='r')return flat('หลักการสร้างและเลือกศาสตรา',rules(),open);if(x.a==='k')return flat('ความต่างของอาวุธ 13 ชนิด',kindsDiff(),open);
   if(x.a==='c')return kindMenu(true);if(x.a==='w')return kindMenu(false);
   if(x.a==='u'){const ids=X.wp.filter(id=>(LV[id]||0)<=S.step).sort((a,b)=>(+I[b].atk||0)-(+I[a].atk||0)).slice(0,30);const L=ids.map(id=>({t:wLine(id),id}));L.push(BACK());return menu('ศาสตราที่ใช้ได้ตอนนี้ '+ids.length+' ชิ้น',L,{ent:y=>{if(y.back)return open();detail(y.id,()=>open())}})}
   if(x.a==='m'){const ms=Object.keys(X.usedBy).filter(m=>I[m]).sort((a,b)=>I[a].n.localeCompare(I[b].n,'th'));const mb=()=>{const L=ms.map(m=>({t:I[m].n+' ใช้สร้าง '+X.usedBy[m].length+' ชิ้น มีอยู่ '+F8(have(m)),m}));L.push(BACK());menu('วัตถุดิบสร้างศาสตรา '+ms.length+' อย่าง',L,{ent:y=>{if(y.back)return open();matMenu(y.m,mb)}})};return mb()}
  }catch(e){err88('คู่มือศาสตรา',e);say('คู่มือศาสตราผิดพลาด ลองใหม่อีกครั้ง')}}})};
 window.__WG88=()=>{try{open()}catch(e){err88('เปิดคู่มือ',e)}};NL.wg88={build,srcOf,detail,rules,kindsDiff,whereCraft};
 try{GUIDE.wpn88=()=>rules().concat(kindsDiff())}catch(e){err88('คู่มือ',e)}
 /* ตัวตรวจ: ศาสตราทุกชิ้นต้องมีที่มา วัตถุดิบทุกอย่างต้องมีที่หา คู่มือห้ามมีบรรทัดเสีย */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{IX=null;const X=build();
   X.wp.forEach(id=>{if(!X.craft[id]&&!srcOf(id,1).length)is.push('คู่มือศาสตรา: '+I[id].n+' ไม่มีที่มา');if(X.craft[id]&&!whereCraft(id).length)is.push('คู่มือศาสตรา: '+I[id].n+' ไม่มีที่สร้าง')});
   Object.keys(X.usedBy).forEach(m=>{if(!I[m])return is.push('คู่มือศาสตรา: วัตถุดิบ '+m+' ไม่มีในเกม');if(!srcOf(m,0).length)is.push('คู่มือศาสตรา: '+I[m].n+' ไม่มีที่หา')});
   const L=rules().concat(kindsDiff()).map(x=>x.t);X.wp.slice(0,400).forEach(id=>{L.push(wLine(id));srcOf(id,1).forEach(t=>L.push(t))});Object.keys(X.usedBy).forEach(m=>srcOf(m,0).forEach(t=>L.push(t)));
   const bad=L.filter(t=>typeof t!=='string'||!t.trim()||/undefined|NaN|\[object|นิยาย/.test(t));if(bad.length)is.push('คู่มือศาสตรา: บรรทัดเสีย '+bad.length+' เช่น '+String(bad[0]).slice(0,60));
   if(kindsDiff().length!==13)is.push('คู่มือศาสตรา: ความต่างของอาวุธไม่ครบ 13 ชนิด');
   const nl=NEWS.reduce((a,b)=>b.id>a.id?b:a),md=NEWS.reduce((a,b)=>String(b.d)>a?String(b.d):a,'');if(String(nl.d)!==md)is.push('ประกาศล่าสุดไม่ใช่ข่าวรอบล่าสุด: '+String(nl.h||'').slice(0,40))}catch(e){is.push('รอบ 88: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_ITEM],h:'คู่มือศาสตรา สร้างอาวุธทุกชนิดต้องหาอะไร ความต่างของอาวุธทุกชิ้น',b:[
  'กด U เปิดคู่มือเกม เลือกคู่มือศาสตรา ดูหลักการสร้างศาสตรา ความต่างของอาวุธ 13 ชนิด ศาสตราที่สร้างได้แยกตามชนิด ศาสตราทั้งหมด ศาสตราที่ใช้ได้ตอนนี้ และวัตถุดิบทั้งหมด',
  'เลือกศาสตราแล้วฟังได้ว่าสร้างที่ช่างคนไหน ต้องใช้วัตถุดิบอะไรเท่าไร ตอนนี้มีกี่ชิ้น วัตถุดิบตกจากอสูรตัวไหน อยู่ที่ไหน หรือซื้อที่ร้านไหน',
  'สัตว์อสูร ผู้อาวุโส และศิษย์ รับทัณฑ์แบบเดียวกับผู้เล่น อยู่กลางแจ้ง เตรียมตัว 5 นาที เจ้าช่วยสู้สายฟ้าและรักษาได้',
  'ใกล้ตายมีเสียงหายใจหอบ คนรอบตัวได้ยิน สัตว์อสูรเลี้ยงไม่มีเสียงหายใจแล้ว',
  'อสูรและบอสตกชิ้นส่วนของตัวเอง สงครามสำนักแต้มตัวละ 10 20 50 100 ตามชั้น อสูรชั้นละ 55 ตัว',
  'แก้บัค: ปุ่ม A จิตสัมผัสกด Shift S เปลี่ยนหมวดได้แล้ว และประกาศล่าสุดตอนเข้าเกมเดิมค้างเป็นข่าวเก่า แก้ให้ขึ้นข่าวล่าสุดแล้ว']})}catch(e){err88('ข่าว',e)}
 }
 /* ---------- รอบที่ 89 (15 พ.ย. 00:47-00:48): ผู้พัฒนาสั่ง ----------
    1 ถ่ายปราณให้สัตว์อสูรและผู้ติดตาม ความพร้อมขึ้น 10 8 10 8 แล้วจะพร้อมทันได้อย่างไร
      สาเหตุ: ตัวเลือกเดิมเป็นเปอร์เซ็นต์ของ "ที่ยังขาด" ถ่ายซ้ำแล้วได้น้อยลงเรื่อยๆ ไม่มีวันถึง 100 ถ้ากดแบบเดิม (แก้ใน r84 giveMenu)
    2 ต่อไปเพิ่มอะไรต้องมีคู่มือ (ผู้พัฒนาต้องไปอ่านหาเอง) :
      คู่มือของใหม่ทุกอย่าง สร้างจาก NEWS อัตโนมัติ ของใหม่ทุกชิ้นที่มีข่าวจะมีคู่มือเสมอ
      และระบบที่ซับซ้อนมีคู่มือเฉพาะเรื่อง ข่าวรอบใหม่ต้องผูกคู่มือ (ช่อง gd) ตัวตรวจ DGH ฟ้องถ้าไม่มี */
 {
 const err89=(w,e)=>err('รอบ 89 '+w,e);
 const GO=window.__GOPEN=window.__GOPEN||{};
 const BACKG=()=>({t:'กลับคู่มือเกม',back:1});
 const flat89=(t,L)=>{L=L.filter(x=>x&&typeof x.t==='string'&&x.t.trim()).concat([BACKG()]);menu(t,L,{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})};
 /* คู่มือสัตว์อสูร ผู้อาวุโส ศิษย์ ทุกบรรทัดตรงกับระบบใน r84 (ค่า 3 เท่า 10% 6 ก้าว 15 ก้าว 90% 5 นาที 30 นาที 15% 60% 25% 80%) */
 const trbNames=()=>{try{const ks=Object.keys(TRIB).map(Number).filter(Number.isFinite).sort((a,b)=>a-b),lo=ks.filter(k=>k<50),hi=ks.filter(k=>k>=50);return lo.map(k=>realmName(k)).join(' / ')+(hi.length?' และหลอมความว่างเปล่าทุกขั้น':'')}catch(e){return''}};
 const folLines=()=>[
  {t:'1 กด Shift X เปิดเมนูใช้แต้มฝึกฝน เลือกถ่ายปราณให้สัตว์อสูรของเจ้า หรือถ่ายปราณให้ผู้อาวุโสและศิษย์ แต้มฝึกฝนของเจ้าไปเป็นแต้มของเขาเท่ากัน'},
  {t:'2 สัตว์อสูรขึ้นได้ถึงขั้นเท่าเจ้า ผู้อาวุโสและศิษย์ขึ้นได้ถึงต่ำกว่าเจ้าหนึ่งขั้น ผู้อาวุโสไม่ต่ำกว่าเจ้าสองขั้นและศิษย์ไม่ต่ำกว่าเจ้าห้าขั้นเสมอ'},
  {t:'3 แต้มที่ต้องใช้ต่อขั้นของสัตว์อสูร ผู้อาวุโส และศิษย์ เป็น 3 เท่าของแต้มที่เจ้าใช้เลื่อนขั้นเดียวกัน'},
  {t:'4 สัตว์อสูรที่เรียกออกมาอยู่กับเจ้าได้แต้มครึ่งหนึ่งของอสูรที่ล้ม โดยแบ่งจากแต้มที่เจ้าได้ สัตว์อสูรตัวอื่นในแหวนได้ครึ่งหนึ่งโดยไม่แบ่งจากเจ้า ผู้อาวุโสและศิษย์ได้แต้มจากการถ่ายปราณของเจ้า'},
  {t:'5 ความพร้อม คือแต้มที่สะสมในขั้นนั้นเทียบกับแต้มที่ต้องใช้ทั้งขั้น ถ่ายปราณแต่ละครั้งเลือกเพิ่มความพร้อม 10 25 หรือ 50 เปอร์เซ็นต์ หรือเติมจนพร้อม 100 เปอร์เซ็นต์ เมนูบอกก่อนว่ากดแล้วความพร้อมจะเป็นเท่าไร'},
  {t:'6 ขั้นที่ไม่ต้องรับทัณฑ์ แต้มเต็มแล้วเลื่อนขั้นเองทันที ความพร้อมเริ่มนับใหม่ที่ขั้นถัดไป ตัวเลขความพร้อมจึงลดลงหลังเลื่อนขั้น ไม่ใช่แต้มหาย'},
  {t:'7 ขั้นที่ต้องรับทัณฑ์สายฟ้าก่อนขึ้นต่อ เหมือนผู้เล่น: '+trbNames()},
  {t:'8 ถึงขั้นทัณฑ์และความพร้อมเต็ม 100 เปอร์เซ็นต์ เขาเริ่มเตรียมรับทัณฑ์เองเมื่อเงื่อนไขครบ ไม่อยากให้รับเอง กด Shift X เลือกความพร้อมรับทัณฑ์ แล้วเลือกระงับ'},
  {t:'9 ความพร้อมยังไม่เต็มแต่ถึง 10 เปอร์เซ็นต์ เจ้าอนุญาตให้รับได้ที่ Shift X ความพร้อมรับทัณฑ์ ยิ่งความพร้อมน้อยสายฟ้ายิ่งแรง ระบบบอกก่อนยืนยันว่าแรงขึ้นกี่เปอร์เซ็นต์'},
  {t:'10 เงื่อนไขรับทัณฑ์เหมือนผู้เล่น: สัตว์อสูรต้องเรียกออกมายืนข้างกาย ผู้อาวุโสหรือศิษย์ต้องพาตามมาข้างกาย อยู่ที่โล่งแจ้ง ไม่อยู่ในอาคาร เขตปลอดภัย หรือเขตห้ามต่อสู้ เลือดอย่างน้อย 90 เปอร์เซ็นต์ อสูรอื่นห่างอย่างน้อย 15 ก้าว เรือไม่ได้กำลังเดินทางไกล และเจ้าไม่ได้กำลังรับทัณฑ์เอง'},
  {t:'11 เตรียมตัว 5 นาที เจ้าต้องยืนห่างไม่เกิน 6 ก้าว ถ้าเจ้าหรือเขาขยับออกไปเกิน 6 ก้าว การเตรียมถูกยกเลิก ไม่เสียแต้ม แต่ต้องรอ 30 นาทีจึงเริ่มใหม่ได้ ยกเลิกเองได้ที่ Shift X ความพร้อมรับทัณฑ์'},
  {t:'12 เมฆทัณฑ์รวมแล้วสายฟ้าลงทีละสาย แต่ละสายรวมพลัง 10 วินาที มีเสียงเตือนก่อนฟาด 3 วินาที จำนวนสายเท่าทัณฑ์ของผู้เล่นขั้นเดียวกัน สายท้ายแรงที่สุด'},
  {t:'13 เจ้าช่วยเขาได้: ตอนสายฟ้ารวมพลัง ใช้วิชาโจมตีสู้สายฟ้า ลดความแรงสายนั้นครั้งละ 15 เปอร์เซ็นต์ สูงสุด 60 เปอร์เซ็นต์ หลังเตรียมตัวเสร็จ ใช้วิชารักษาฟื้นเลือดให้เขาครั้งละ 25 เปอร์เซ็นต์'},
  {t:'14 หลังเตรียมตัวเสร็จ ถ้าเจ้าหรือเขาขยับออกไป หรือเจ้าออกจากเกม ถือว่าหนีทัณฑ์ ล้มเหลว ออกจากเกมตอนยังเตรียมตัว ยกเลิกไม่เสียอะไร'},
  {t:'15 ผ่านทัณฑ์: ขึ้นขั้นถัดไป เลือดเต็ม ล้มเหลว: ไม่ตาย เลือดเหลือ 1 วันนั้นรับซ้ำไม่ได้ ตั้งแต่'+realmName(49)+'ขึ้นไปแต้มที่ใช้รอบนั้นหาย ขั้นต่ำกว่านั้นแต้มหาย 80 เปอร์เซ็นต์ ผ่านทัณฑ์ตั้งแต่'+realmName(49)+'ขึ้นไปแล้ว ต้องรอวันถัดไปจึงรับรอบต่อไปได้'}];
 GO.fol89=()=>{try{flat89('คู่มือสัตว์อสูร ผู้อาวุโส ศิษย์ ถ่ายปราณ ความพร้อม และรับทัณฑ์',folLines())}catch(e){err89('คู่มือผู้ติดตาม',e)}};
 try{GUIDE.fol89=folLines}catch(e){}
 /* คู่มือของใหม่ทุกอย่าง: สร้างจากข่าวทุกข่าว เรียงจากใหม่สุด อ่านรายละเอียดทีละบรรทัด */
 const newsL=()=>NEWS.filter(n=>n&&(n.h||n.t)).slice().sort((a,b)=>b.id-a.id);
 const newsLines=n=>(n.b||n.x||[]).map(String).filter(t=>t.trim());
 const newOne=n=>{const L=[{t:'วันที่ '+n.d+' '+(n.h||n.t)}].concat(newsLines(n).map((t,i)=>({t:(i+1)+' '+t})));if(n.gd&&GO[n.gd])L.push({t:'เปิดคู่มือละเอียดของเรื่องนี้',gd:n.gd});L.push({t:'กลับรายการของใหม่',back:1});
  menu('ของใหม่ '+(n.h||n.t).slice(0,40),L,{ent:x=>{if(x.back)return GO.new89();if(x.gd)return GO[x.gd]();say(x.t,1)}})};
 GO.new89=()=>{try{const L=newsL().map(n=>({t:'วันที่ '+n.d+' '+(n.h||n.t)+(newsLines(n).length?' อ่านได้ '+newsLines(n).length+' บรรทัด':''),n}));L.push(BACKG());
  menu('คู่มือของใหม่ทุกอย่าง เรียงจากใหม่สุด',L,{ent:x=>{if(x.back)return A.guide();newOne(x.n)}})}catch(e){err89('คู่มือของใหม่',e)}};
 try{GUIDE.new89=()=>newsL().slice(0,30).map(n=>({t:'วันที่ '+n.d+' '+(n.h||n.t)}))}catch(e){}
 if(window.__WG88)GO.wpn88=window.__WG88;
 /* ข่าวรอบ 88 ผูกคู่มือศาสตรา */
 try{NEWS.forEach(n=>{if(n&&/^คู่มือศาสตรา/.test(n.h||''))n.gd='wpn88'})}catch(e){}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   NEWS.filter(n=>n&&String(n.d)>='2026-11-14').forEach(n=>{if(!newsLines(n).length)is.push('คู่มือของใหม่: ข่าว '+n.id+' ไม่มีรายละเอียดให้อ่าน')});
   const g=NEWS.filter(n=>n&&n.id>=138);g.forEach(n=>{if(!n.gd||typeof GO[n.gd]!=='function')is.push('คู่มือของใหม่: ข่าว '+n.id+' '+String(n.h||'').slice(0,30)+' ไม่มีคู่มือละเอียด')});
   const bad=folLines().map(x=>x.t).filter(t=>!t||/undefined|NaN|นิยาย/.test(t));if(bad.length)is.push('คู่มือผู้ติดตาม: บรรทัดเสีย '+bad.length);
   if(!trbNames())is.push('คู่มือผู้ติดตาม: ไม่มีรายชื่อขั้นทัณฑ์')}catch(e){is.push('รอบ 89: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_ITEM],gd:'fol89',h:'ถ่ายปราณเพิ่มความพร้อมได้ตรงตัว คู่มือสัตว์อสูรและผู้ติดตาม คู่มือของใหม่ทุกอย่าง',b:[
  'ถ่ายปราณให้สัตว์อสูร ผู้อาวุโส และศิษย์ เลือกเพิ่มความพร้อม 10 25 หรือ 50 เปอร์เซ็นต์ของทั้งขั้น หรือเติมจนพร้อม 100 เปอร์เซ็นต์ เมนูบอกก่อนว่าความพร้อมจะเป็นเท่าไร',
  'กด U เปิดคู่มือเกม มีคู่มือสัตว์อสูร ผู้อาวุโส ศิษย์ อธิบายการถ่ายปราณ ความพร้อม และการรับทัณฑ์ทุกขั้นตอน หรือกด Shift X แล้วเลือกคู่มือ',
  'กด U เลือกคู่มือของใหม่ทุกอย่าง อ่านของใหม่ทุกเรื่องเรียงจากใหม่สุด ต่อไปเพิ่มอะไรใหม่จะมีคู่มือที่นี่ทุกครั้ง',
  'แก้บัค: ถ่ายปราณแบบเดิมคิดเป็นเปอร์เซ็นต์ของแต้มที่ยังขาด ถ่ายซ้ำแล้วความพร้อมขึ้นน้อยลงเรื่อยๆ ตอนนี้ขึ้นเท่าที่เลือกทุกครั้ง']})}catch(e){err89('ข่าว',e)}
 }
 /* ---------- รอบที่ 90 (15 พ.ย. 01:48): ผู้พัฒนาสั่ง ----------
    เจ้าสำนักเปิดสิทธิ์ (สวิตช์เดียวทุกคน S.fsh90) ให้ผู้อาวุโสและศิษย์ที่ตามอยู่ได้แต้มจากอสูรที่ล้ม เลื่อนขั้นเองได้
    แบ่งแบบ "รวมกันได้ครึ่งเดียว" (ผู้พัฒนาเลือก): เจ้าได้ครึ่ง อีกครึ่งหารเท่ากันระหว่างสัตว์อสูรที่เรียกออกมาและผู้ติดตามที่ตามอยู่
    ส่วนของสัตว์อสูรคิดในตัวเดิม (หักครึ่งจากเจ้า) รอบนี้ดึงส่วนเกินคืนจากสัตว์อสูรแบ่งให้ผู้ติดตาม ไม่หักเจ้าเพิ่ม
    ไม่มีสัตว์อสูรออกมา: หักครึ่งจากเจ้าแบ่งให้ผู้ติดตาม ผู้ติดตามที่เต็มขั้นหรือรอรับทัณฑ์ไม่ได้ส่วนแบ่ง (ไม่หักเจ้า) */
 {
 const err90=(w,e)=>err('รอบ 90 '+w,e);
 const ST={n:0,g:0};NL.fsh90=ST;
 window.__FSH90=()=>{S.fsh90=S.fsh90?0:1;try{save()}catch(e){}say(S.fsh90?'แบ่งแต้มจากการล่าแล้ว เจ้าได้ครึ่งหนึ่ง อีกครึ่งหารให้ผู้ที่ตามอยู่':'เลิกแบ่งแต้มแล้ว')};
 let snap=null;
 const outPet=()=>{try{const id=S.petOut;return id&&(S.pets||[]).find(p=>p&&p.id===id)||null}catch(e){return null}};
 try{KILLH.unshift(m=>{try{const p=outPet();snap=p?{id:p.id,xp:+p.xp||0,rm:p.rm}:null}catch(e){snap=null}})}catch(e){err90('ก่อนแบ่งแต้ม',e)}
 const fols=m=>{const X=NL.u84;if(!X)return[];return X.units().filter(u=>{if(u.pet)return false;const o=u.o;if(o.m>0||o.dt>Date.now())return false;const p=X.posOf(u);if(!p)return false;const z=zoneAt(S.x,S.y);if(!z||p.z!==z.id)return false;return X.room(u)>0})};
 try{KILLH.push(m=>{try{if(!S.fsh90||!m||!MD[m.k])return;const h=Math.floor((MD[m.k].xp||0)/2);if(!(h>0))return;const L=fols(m);if(!L.length)return;const X=NL.u84;
   let pool=0;const p=outPet();
   if(p&&snap&&snap.id===p.id&&(p.rm!==snap.rm||(+p.xp||0)!==snap.xp)){/* สัตว์อสูรได้ครึ่งเต็มไปแล้ว ดึงส่วนเกินคืนตามสัดส่วน ไม่ให้เกินแต้มที่มันมีในขั้นนี้ */
     const back=Math.min(Math.floor(h*L.length/(L.length+1)),Math.max(0,Math.floor(+p.xp||0)));if(back>0){p.xp=Math.floor(+p.xp||0)-back;pool=back}}
   else{pool=Math.min(h,Math.max(0,Math.floor(+S.exp||0)));xpg('kfol,'+m.k,()=>{S.exp=Math.max(0,Math.floor(+S.exp||0)-pool)})}
   if(!(pool>0))return;const each=Math.floor(pool/L.length);let used=0;const ups=[];
   L.forEach(u=>{const a=Math.min(each,X.room(u));if(!(a>0))return;u.o.xp84=Math.floor(+u.o.xp84||0)+a;used+=a;const l0=X.U.lv(u);try{X.lvUp(u)}catch(e){}if(X.U.lv(u)!==l0)ups.push(u)});
   const left=pool-used;if(left>0)xpg('kfor,'+m.k,()=>{S.exp=Math.floor(+S.exp||0)+left});/* ส่วนที่แบ่งไม่ได้ (เต็มขั้น เศษ) คืนเจ้า */
   ST.n++;ST.g+=used;
   if(ups.length){try{snd('swell',.5)}catch(e){}say(ups.map(u=>X.U.nm(u)+' เลื่อนขั้นเป็น'+realmName(X.U.lv(u))).join(' และ ')+' จากแต้มการล่าที่เจ้าแบ่งให้')}}catch(e){err90('แบ่งแต้ม',e)}})}catch(e){err90('ตัวแบ่งแต้ม',e)}
 /* คู่มือ: เพิ่มบรรทัดในคู่มือผู้ติดตาม */
 try{const og=GUIDE.fol89;if(typeof og==='function'){const nf=()=>og().concat([{t:'16 สิทธิ์แบ่งแต้มจากการล่า กด Shift X เลือกแบ่งแต้มจากการล่าให้ผู้อาวุโสและศิษย์ เปิดครั้งเดียวได้ทุกคน เปิดแล้วเจ้าได้แต้มครึ่งหนึ่งของอสูรที่ล้ม อีกครึ่งหนึ่งหารเท่ากันให้ผู้อาวุโสและศิษย์ที่ตามเจ้าอยู่ในเขตเดียวกันและสัตว์อสูรที่เรียกออกมา ผู้ที่เต็มขั้นหรือรอรับทัณฑ์ไม่ได้ส่วนแบ่ง ส่วนที่เหลือคืนเจ้า เลือกปิดได้ตลอด'}]);GUIDE.fol89=nf;
   const GO=window.__GOPEN||{};GO.fol89=()=>{try{const L=nf().concat([{t:'กลับคู่มือเกม',back:1}]);menu('คู่มือสัตว์อสูร ผู้อาวุโส ศิษย์ ถ่ายปราณ ความพร้อม และรับทัณฑ์',L,{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){err90('คู่มือ',e)}}}}catch(e){err90('คู่มือ',e)}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!NL.u84||typeof NL.u84.lvUp!=='function')is.push('แบ่งแต้มผู้ติดตาม: ไม่มีตัวเลื่อนขั้น');if(typeof window.__FSH90!=='function')is.push('แบ่งแต้มผู้ติดตาม: ไม่มีสวิตช์');if(!GUIDE.fol89().some(x=>/สิทธิ์แบ่งแต้ม/.test(x.t)))is.push('แบ่งแต้มผู้ติดตาม: ไม่มีคู่มือ')}catch(e){is.push('รอบ 90: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_ITEM],gd:'fol89',h:'เปิดสิทธิ์แบ่งแต้มจากการล่าให้ผู้อาวุโสและศิษย์',b:[
  'กด Shift X เลือกแบ่งแต้มจากการล่าให้ผู้อาวุโสและศิษย์ เปิดครั้งเดียวได้ทุกคน',
  'เปิดแล้ว ล้มอสูรตัวหนึ่ง เจ้าได้แต้มครึ่งหนึ่ง อีกครึ่งหนึ่งหารเท่ากันให้ผู้อาวุโสและศิษย์ที่ตามเจ้าอยู่ในเขตเดียวกันและสัตว์อสูรที่เรียกออกมา พวกเขาเลื่อนขั้นเองได้',
  'ผู้ที่เต็มขั้นหรือรอรับทัณฑ์ไม่ได้ส่วนแบ่ง ส่วนที่เหลือคืนเจ้า ปิดสิทธิ์ได้ตลอดที่ Shift X']})}catch(e){err90('ข่าว',e)}
 }
 /* ---------- รอบที่ 91 (15 พ.ย. 01:52-01:54): ผู้พัฒนาสั่ง ----------
    1 วิชาศาสตรา 13 ชนิด ชนิดละ 6 วิชา (ขั้นใหญ่ละหนึ่ง) ใครถืออาวุธชนิดไหนเรียนได้เฉพาะวิชาของชนิดนั้น และใช้ได้เฉพาะตอนถือชนิดนั้น (ผู้พัฒนาเลือก: เรียนและใช้ต้องถือ)
      วิชาเดิมทั้งหมดใช้ได้ทุกอาวุธเหมือนเดิม (ผู้พัฒนาเลือก) / วิชาแต่ละชนิดมีท่าที่เข้ากับอาวุธนั้น และมีเสียงของอาวุธนั้นเอง ทั้งตอนปล่อยและตอนโดน คนรอบตัวได้ยินชุดเดียวกัน
      ค่าพลังเทียบวิชามาตรฐานของขั้นเดียวกัน (ห้ามเวอร์): เดี่ยวเทียบ sw_qi sw_cloud sw_aurum sw_nascent sw_deity18 void_palm กลุ่มเทียบ rockfall earth_quake fire_lotus frost_nascent thunder_deity18 void_sword
    2 วิชาทุกวิชาตีได้ทั้งผู้เล่นฝ่ายตรงข้ามและอสูร คำอธิบายบอกชัด (ผู้พัฒนาเลือก)
    3 วิชากลุ่ม: รัศมีวงโจมตีเท่าระยะวิชา และโดนทุกเป้ารอบตัวผู้ใช้ (ผู้พัฒนาเลือก) แก้ใน apply77 (ตัวคิดวิชา ผู้เล่นศัตรู ผู้ติดตาม) และตั้ง aoe = rng ทุกวิชากลุ่ม
    4 ทุกอย่างต้องมีคำอธิบายและคู่มือ */
 {
 const err91=(w,e)=>err('รอบ 91 '+w,e);
 const KC={sword:'sw',saber:'sa',spear:'sp',halb:'ha',staff:'st',hammer:'hm',axe:'ax',fan:'fa',whip:'wh',claw:'cl',flute:'fl',bell:'be',mirror:'mi'};
 const KO=Object.keys(KC);
 const KT=k=>(NL.WKT&&NL.WKT[k])||k;window.__WKTN91=KT;
 const held=()=>{try{return S.wpn&&I[S.wpn]?NL.kindOf(S.wpn):''}catch(e){return''}};
 /* ขั้นใหญ่ 6 ขั้น: lv ที่เรียนได้ ราคา (หินต่ำ) แบบเดี่ยว S [m c cd rng] แบบกลุ่ม A [m c cd rng] เทียบวิชามาตรฐานของขั้นนั้น */
 const TT=[{lv:4,pr:900,S:[2.2,36,2.4,6],A:[1.8,70,6,6]},{lv:12,pr:20000,S:[4,240,3.6,6],A:[3,560,10,8]},{lv:22,pr:300000,S:[6.2,3000,4,8],A:[3.4,3200,8,8]},
  {lv:32,pr:3000000,S:[12,80000,4.5,10],A:[6.5,60000,9,11]},{lv:42,pr:25000000,S:[28,1500000,6,15],A:[15,3000000,16,15]},{lv:52,pr:500000000,S:[42,12000000,6,15],A:[25,18000000,14,15]}];
 const TF=['ปราณใส','ภูผา','ทองคำ','วิญญาณ','เทพ','ความว่างเปล่า'];
 /* ท่าประจำชนิด: g = 'S' เดี่ยว หรือ 'A' กลุ่ม mm ตัวคูณพลัง cm ตัวคูณเวลารอ rf ระยะ (ฟังก์ชันของระยะมาตรฐานและขั้น) x ค่าพิเศษ ชื่อท่า คำอธิบาย */
 const KS={
  sword:{g:'S',mm:1,cm:1,rf:(r)=>r,n:'เพลงกระบี่',d:'แทงปลายกระบี่ที่หุ้มปราณเข้าจุดตายของเป้าเดียว เร็วและแม่นยำ'},
  saber:{g:'S',mm:1.3,cm:1.4,rf:(r)=>Math.min(r,4.5),n:'ดาบผ่า',d:'ยกดาบสันหนาฟันผ่าลงเป้าเดียว อาวุธหนักจึงแรงกว่าวิชาเดี่ยวทั่วไปชัดเจนและฟันได้ไกลกว่าเดิม แต่ใช้ซ้ำช้ากว่า'},
  spear:{g:'S',mm:.95,cm:1,rf:(r)=>Math.min(15,r+2),n:'ทวนทะลวง',d:'พุ่งทวนแทงตรงใส่เป้าเดียว ด้ามยาวจึงแทงได้ไกลกว่ากระบี่'},
  halb:{g:'A',mm:1.25,cm:.8,rf:(r,t)=>Math.min(r,4+t*1.4),n:'ง้าวกวาด',d:'หมุนง้าวกวาดเป็นวงรอบตัว ใบง้าวโดนทุกเป้าที่อยู่ในรัศมี อาวุธหนักด้ามยาวจึงกวาดได้กว้างและแรง'},
  staff:{g:'S',mm:1,cm:1,rf:(r)=>Math.min(r,5.5),x:{stun:1},n:'กระบองสะท้าน',d:'ทุบกระบองใส่เป้าเดียวจนสะเทือนถึงวิญญาณ เป้าที่โดนมึนขยับไม่ได้ 1 วินาที'},
  hammer:{g:'A',mm:1.35,cm:1.1,rf:(r,t)=>Math.min(r,4+t*1.2),n:'ค้อนทลาย',d:'ทุบค้อนลงพื้น แรงสะเทือนกระแทกทุกเป้ารอบตัว อาวุธที่หนักที่สุดจึงแรงที่สุดในวิชากลุ่ม และรัศมีกว้างขึ้นทุกขั้นใหญ่'},
  axe:{g:'S',mm:1.3,cm:1.25,rf:(r)=>Math.min(r,4.5),n:'ขวานจาม',d:'เหวี่ยงขวานใบหนักจามลงเป้าเดียว แผลลึก อาวุธหนักจึงแรงกว่าวิชาเดี่ยวทั่วไปชัดเจนและจามได้ไกลกว่าเดิม'},
  fan:{g:'A',mm:.95,cm:1,rf:(r)=>r,n:'พัดวายุ',d:'โบกพัดปล่อยพายุใบมีดลมพัดใส่ทุกเป้ารอบตัว'},
  whip:{g:'S',mm:.9,cm:.8,rf:(r)=>Math.min(15,r+1),n:'แส้อสรพิษ',d:'หวดแส้ยาวเหมือนงูฉกใส่เป้าเดียวจากระยะไกล ใช้ซ้ำได้เร็วกว่าวิชาเดี่ยวทั่วไป'},
  claw:{g:'S',mm:1,cm:.9,rf:(r)=>2,x:{multi:3,mt:1},n:'กรงเล็บฉีก',d:'พุ่งเข้าประชิดฉีกกรงเล็บรัวสามครั้งติดกันใส่เป้าเดียว'},
  flute:{g:'A',mm:.9,cm:1,rf:(r)=>r,n:'ขลุ่ยสะกด',d:'เป่าขลุ่ยปล่อยคลื่นเสียงรบกวนลมปราณใส่ทุกเป้ารอบตัว'},
  bell:{g:'A',mm:.95,cm:1,rf:(r,t)=>Math.min(r,4+t),n:'ระฆังคำราม',d:'ตีระฆังศาสตราปล่อยคลื่นเสียงคำรามใส่ทุกเป้ารอบตัว'},
  mirror:{g:'S',mm:.95,cm:1,rf:(r)=>Math.min(15,r+3),n:'กระจกแสง',d:'ส่องกระจกวิเศษยิงลำแสงใส่เป้าเดียว ไกลที่สุดในบรรดาวิชาศาสตรา'}};
 const R2=v=>Math.round(v*10)/10;
 const IDS={};
 try{KO.forEach(k=>{const D=KS[k];IDS[k]=[];TT.forEach((T,t)=>{const id='wsk_'+KC[k]+t,b=D.g==='S'?T.S:T.A;let m=R2(b[0]*D.mm);const o={c:Math.round(b[1]*D.mm),cd:R2(b[2]*D.cm),rng:R2(Math.max(1.5,D.rf(b[3],t))),wk:k};
    if(D.x&&D.x.multi){o.multi=D.x.multi;o.mt=D.x.mt;m=R2(b[0]*D.mm/D.x.multi*1.08)}if(D.x&&D.x.stun)o.stun=D.x.stun;if(D.g==='A')o.aoe=o.rng;o.m=m;
    SK[id]=Object.assign({n:D.n+TF[t]+' [วิชา'+KT(k)+' '+MAJOR[t]+']'},o);SKT[id]={lv:T.lv,pr:T.pr,tier:MAJOR[t]};
    SKD[id]='วิชาของผู้ถือ'+KT(k)+' ต้องถือ'+KT(k)+'จึงเรียนและใช้ได้ เปลี่ยนไปถืออาวุธชนิดอื่นแล้วใช้ไม่ได้จนกว่าจะถือ'+KT(k)+'กลับมา '+D.d+' ตีได้ทั้งอสูรและผู้เล่นฝ่ายตรงข้าม เรียนได้ที่ปรมาจารย์วิชาศาสตรา มีเสียงปล่อยวิชาและเสียงโดนเป้าของ'+KT(k)+'เอง';
    IDS[k].push(id)})})}catch(e){err91('สร้างวิชา',e)}
 /* ครูสอน: แสดงเฉพาะวิชาของอาวุธที่ถืออยู่ */
 try{KO.forEach(k=>{TC9['wsk91_'+k]={tier:null,ids:IDS[k].slice()}});
  const teach=n=>{const k=held();if(!k)return say('ถืออาวุธก่อน ข้าสอนวิชาของอาวุธที่เจ้าถืออยู่');
   say('เจ้าถือ'+KT(k)+' ข้าสอนวิชา'+KT(k)+'ได้ 6 วิชา');teach9(n,'wsk91_'+k)};
  [['v','ปรมาจารย์วิชาศาสตราหมู่บ้าน เฒ่าซือหม่า สอนวิชาตามอาวุธที่ถือ','forge22v'],['c','ปรมาจารย์วิชาศาสตราเมืองหลวง ท่านเยว่ไห่ สอนวิชาตามอาวุธที่ถือ','forge22'],['nlc_hub','ปรมาจารย์วิชาศาสตราดาวสวรรค์ ท่านเฉียนซิง สอนวิชาตามอาวุธที่ถือ','nls_smith_3']].forEach((a,i)=>{const t='wskt91'+'abc'[i];NPC7[t]=teach;NPCDO[t]='สอนวิชาศาสตราตามอาวุธที่ถืออยู่ 13 ชนิด ชนิดละ 6 วิชา';try{VD['npc_'+t]=.5}catch(e){}
   if(W.some(w=>w.npc===t))return;const ref=W.find(w=>w.z===a[0]&&w.npc===a[2]);if(!ref)return;let p=null;try{if(typeof spot9==='function')p=spot9(a[0],ref.x+4,ref.y+2)}catch(e){}if(!p)p=[ref.x+3,ref.y+2];
   npc({z:a[0],n:a[1],x:p[0],y:p[1],npc:t})})}catch(e){err91('ครูวิชา',e)}
 /* ต้องถืออาวุธชนิดนั้นจึงใช้ได้: ระยะเป็นศูนย์ (ระบบออโต้ไม่เลือก) และกดใช้แล้วบอกเหตุ */
 let wT=0;const warn=k=>{const now=Date.now();if(now-wT<4000)return;wT=now;say(SK[k]?(SK[k].n+' ใช้ได้เฉพาะตอนถือ'+KT(SK[k].wk)+' ตอนนี้'+(held()?'เจ้าถือ'+KT(held()):'เจ้าไม่ได้ถืออาวุธ')):'ใช้วิชานี้ไม่ได้')};
 let G91=0;const bad=k=>!G91&&!!(k&&k.wk&&held()!==k.wk);
 try{const ort=rngTxt;rngTxt=function(){G91=1;try{return ort.apply(this,arguments)}finally{G91=0}}}catch(e){err91('ระยะในคำอธิบาย',e)}
 try{const oe=effRng;effRng=function(k){if(bad(k))return 0;return oe.apply(this,arguments)}}catch(e){err91('ระยะวิชา',e)}
 try{const os=strike;strike=function(id,k,quiet){if(bad(k||SK[id])){if(!quiet)warn(id);return 0}return os.apply(this,arguments)}}catch(e){err91('ตัวใช้วิชา',e)}
 T(0,()=>{try{const ou=useSlot;if(ou._r91)return;const f=function(i,quiet){const id=S.slots&&S.slots[i],k=id&&SK[id];if(bad(k)){warn(id);return 0}return ou.apply(this,arguments)};f._r91=1;useSlot=f}catch(e){err91('ปุ่มวิชา',e)}});
 /* เสียง: ปล่อยวิชา = เสียงฟันของอาวุธชนิดนั้น + ลมปราณ / โดนเป้า = เสียงทักษะประจำอาวุธชนิดนั้น ส่งให้คนรอบตัวด้วย fx */
 try{KO.forEach(k=>{const c='ws'+KC[k]+'r',base=ACT['wk'+KC[k]+'s'];if(!base)return;const seq=base.map(a=>a.slice()).concat([['whoosh',.45,.06]]);ACT[c]=seq;if(AU.PLA&&AU.ACTREG){AU.PLA[c]=seq;if(!AU.ACTREG.includes(c))AU.ACTREG.push(c)}if(AU.PLR)AU.PLR[c]=24;const U=window.__KNUSE=window.__KNUSE||[];if(Array.isArray(U))U.push([c,'ปล่อยวิชา'+KT(k)])})}catch(e){err91('เสียงวิชา',e)}
 const SF={n:0};NL.wsk91={IDS,SF,held,bad};
 T(0,()=>{try{const oh=HOOK.skFx;if(!oh||oh._r91)return;const f=function(ph,id,k,o){k=k||SK[id];if(k&&k.wk&&KC[k.wk]&&(ph==='cast'||ph==='hit'||ph==='air')){SF.n++;try{fx(ph==='hit'?'wf'+KC[k.wk]:ph==='air'?'wk'+KC[k.wk]+'s':'ws'+KC[k.wk]+'r')}catch(e){}return}return oh.apply(this,arguments)};f._r91=1;HOOK.skFx=f}catch(e){err91('เสียงวิชา',e)}});
 /* วิชากลุ่มทุกวิชา: รัศมีเท่าระยะวิชา คำอธิบายบอกว่าโดนรอบตัว */
 const fixAoe=()=>{let n=0;Object.keys(SK).forEach(id=>{const k=SK[id];if(!k||!k.aoe||!(+k.rng>0))return;if(k.aoe!==k.rng){k.aoe=k.rng;n++}
   const d=SKD[id];if(typeof d==='string')SKD[id]=d.replace(/ ?ยิงได้ไกล \d+(\.\d+)? ก้าว/g,'').replace(/รอบเป้าหมายเป็นวงกว้าง/g,'ทุกตัวในรัศมีรอบตัว').replace(/รอบเป้าหมาย/g,'ในรัศมีรอบตัว').replace(/ในวงกว้างรอบเป้าหลัก/g,'ในรัศมีรอบตัว').replace(/ในวงเล็ก/g,'ในรัศมีรอบตัว').replace(/รอบเป้าหลัก/g,'รอบตัว').replace(/เป็นวงกว้าง/g,'เป็นวงรอบตัว').replace(/เป็นวง(?!รอบตัว|กว้าง)/g,'เป็นวงรอบตัว')});return n};
 try{fixAoe()}catch(e){err91('รัศมีวิชา',e)}T(0,()=>{try{fixAoe()}catch(e){}});T(3000,()=>{try{fixAoe()}catch(e){}});
 /* คู่มือ */
 const GO=window.__GOPEN=window.__GOPEN||{};
 const gLines=()=>{const L=[{t:'1 ศาสตรามี 13 ชนิด แต่ละชนิดมีวิชาของตัวเอง 6 วิชา ขั้นใหญ่ละหนึ่งวิชา ตั้งแต่'+MAJOR[0]+'ถึง'+MAJOR[5]},
   {t:'2 ถืออาวุธชนิดไหน เรียนได้เฉพาะวิชาของชนิดนั้น ไปหาปรมาจารย์วิชาศาสตราที่หมู่บ้าน เมืองหลวง หรือเมืองดาวสวรรค์ ปรมาจารย์สอนตามอาวุธที่เจ้าถืออยู่'},
   {t:'3 วิชาศาสตราใช้ได้เฉพาะตอนถืออาวุธชนิดนั้น เปลี่ยนอาวุธแล้ววิชาที่ไม่ตรงชนิดใช้ไม่ได้ ระบบออโต้ก็ไม่เลือก ถือกลับมาแล้วใช้ได้เหมือนเดิม วิชาเดิมที่ไม่ใช่วิชาศาสตราใช้ได้ทุกอาวุธ'},
   {t:'4 วิชาทุกวิชาตีได้ทั้งอสูรและผู้เล่นฝ่ายตรงข้าม ตามโหมดสู้ที่ตั้งไว้'},
   {t:'5 วิชากลุ่มทุกวิชา โดนทุกเป้าในรัศมีรอบตัวเจ้า รัศมีเท่าระยะของวิชา ระยะและรัศมีเพิ่มตามขั้นพลัง ดูตัวเลขตอนนี้ได้ในรายละเอียดวิชา'},
   {t:'6 วิชาศาสตรามีเสียงของอาวุธนั้นเอง ทั้งตอนปล่อยวิชาและตอนโดนเป้า คนรอบตัวได้ยินเสียงเดียวกัน'}];
  KO.forEach(k=>{const D=KS[k];L.push({t:KT(k)+': '+D.d+' วิชา '+IDS[k].map(id=>SK[id].n+' ต้องถึง'+realmName(SKT[id].lv)+' ราคา '+priceFull(SKT[id].pr)).join(' / ')})});return L};
 GO.wsk91=()=>{try{const L=gLines().concat([{t:'กลับคู่มือเกม',back:1}]);menu('คู่มือวิชาศาสตรา 13 ชนิด',L,{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){err91('คู่มือ',e)}};
 try{GUIDE.wsk91=gLines}catch(e){}
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{
   KO.forEach(k=>{if(!IDS[k]||IDS[k].length!==6)is.push('วิชาศาสตรา: '+k+' ไม่ครบ 6 วิชา');(IDS[k]||[]).forEach(id=>{const s=SK[id];if(!s||!SKT[id]||!SKD[id]||!/ต้องถือ/.test(SKD[id]))is.push('วิชาศาสตรา: '+id+' ข้อมูลไม่ครบ');if(s&&!(s.rng>=1.5&&s.rng<=15))is.push('วิชาศาสตรา: '+id+' ระยะผิด');if(s&&s.aoe&&s.aoe!==s.rng)is.push('วิชาศาสตรา: '+id+' รัศมีไม่เท่าระยะ')});
    if(!ACT['ws'+KC[k]+'r'])is.push('วิชาศาสตรา: ไม่มีเสียงปล่อยวิชา'+k);if(!ACT['wf'+KC[k]])is.push('วิชาศาสตรา: ไม่มีเสียงโดนเป้า'+k)});
   ['wskt91a','wskt91b','wskt91c'].forEach(t=>{if(!W.some(w=>w.npc===t))is.push('วิชาศาสตรา: ไม่มีครู '+t)});
   Object.keys(SK).forEach(id=>{const k=SK[id];if(k&&k.aoe&&+k.rng>0&&k.aoe!==k.rng)is.push('วิชากลุ่ม: '+id+' รัศมีไม่เท่าระยะ');if(k&&k.aoe&&/รอบเป้า|วงเล็ก/.test(SKD[id]||''))is.push('วิชากลุ่ม: '+id+' คำอธิบายยังบอกรอบเป้า')});
   const n=new Set();Object.keys(SK).forEach(id=>{const t=SK[id]&&SK[id].n;if(t&&/^wsk_/.test(id)){if(n.has(t))is.push('วิชาศาสตรา: ชื่อซ้ำ '+t);n.add(t)}})}catch(e){is.push('รอบ 91: ตัวตรวจพัง '+e.message)}});
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_ITEM],gd:'wsk91',h:'วิชาศาสตรา 13 ชนิด เรียนและใช้ตามอาวุธที่ถือ วิชากลุ่มโดนทุกเป้ารอบตัว',b:[
  'ศาสตรา 13 ชนิด ชนิดละ 6 วิชา ขั้นใหญ่ละหนึ่งวิชา ถืออาวุธชนิดไหนเรียนได้เฉพาะวิชาของชนิดนั้น ที่ปรมาจารย์วิชาศาสตราในหมู่บ้าน เมืองหลวง และเมืองดาวสวรรค์',
  'วิชาศาสตราใช้ได้เฉพาะตอนถืออาวุธชนิดนั้น วิชาเดิมใช้ได้ทุกอาวุธเหมือนเดิม',
  'วิชาศาสตรามีเสียงของอาวุธนั้นเอง ทั้งตอนปล่อยและตอนโดนเป้า คนรอบตัวได้ยินเสียงเดียวกัน',
  'วิชาทุกวิชาตีได้ทั้งอสูรและผู้เล่นฝ่ายตรงข้าม คำอธิบายวิชาบอกไว้ทุกวิชา',
  'วิชากลุ่มทุกวิชา รัศมีเท่าระยะของวิชา โดนทุกเป้ารอบตัว ไม่ใช่ตีไกลแต่วงเล็ก',
  'กด U เลือกคู่มือวิชาศาสตรา ดูวิชาทั้ง 78 วิชา ต้องถึงขั้นไหน ราคาเท่าไร']})}catch(e){err91('ข่าว',e)}
 /* รอบ 95 (15 พฤศจิกายน 2569): คู่มือเสียงชุดใหม่ และข่าว (ต่อท้ายข่าวทั้งหมด เลขข่าวเดิมไม่เลื่อน) */
 const snd95L=()=>[{"t": "แชทแต่ละช่องมีเสียงของตัวเอง ไม่ซ้ำกันแม้แต่เสียงเดียว ฟังเสียงก็รู้ว่าเป็นช่องไหน"}, {"t": "ส่งข้อความแชทโลก เสียงป๊อปสั้น ส่งข้อความแชทแผนที่ เสียงติ๊งแหลมใส ส่งข้อความส่วนตัว เสียงกังวานสั้น"}, {"t": "มีข้อความแชทโลกเข้า เสียงระฆังหลายใบยาวราว 2 วินาที มีข้อความแชทแผนที่เข้า เสียงระฆังสั้นครั้งเดียว มีข้อความส่วนตัวเข้า เสียงกังวานยาวแบบเวทมนตร์"}, {"t": "เสียงเข้าเกมดังตอนได้ยินคำต้อนรับ เสียงออกเกมดังตอนกด F10 ออกจากระบบ ทั้งสองเสียงเป็นเสียงใหม่ที่ฝังอยู่ในไฟล์เกม ไม่ต้องมีไฟล์ join และ leave ในโฟลเดอร์ sounds อีกแล้ว"}, {"t": "ของเข้ากระเป๋า เก็บของ เก็บสมุนไพร ได้ปลา เก็บเกี่ยวสวน เป็นเสียงติ๊งยืนยันสั้นๆ เสียงใหม่ ส่วนได้ของหายากและได้รับของขวัญเป็นเสียงระฆังชัยชนะ"}, {"t": "จ่ายเงินซื้อของเป็นเสียงเหรียญกระทบกัน ขายของได้เงินเป็นเสียงหยิบจับเหรียญ รับเงินก้อนเป็นเสียงเหรียญทอง"}, {"t": "อสูรที่ได้เสียงของตัวเอง: หมาป่ากระดูก ราชากระดูก ทหารและแม่ทัพวิญญาณ ใช้เสียงซากศพ ภูตมารและอสูรมารหัวเราะเสียงแหลม จอมมารและบอสมารหัวเราะเสียงทุ้ม มังกรทุกตัวใช้เสียงมังกรคำราม หุ่นศิลาและภูตศิลาใช้เสียงอสูรยักษ์กับเสียงหินเดิน"}, {"t": "อสูรที่เปลี่ยนเสียง: ราชสีห์ใช้เสียงสิงโตและสัตว์ร้ายคำรามจริง เสือดาวใช้เสียงแมวป่าใหญ่คราง ราชาหมาป่าหอนคำราม สัตว์ร้ายหายใจเป็นเสียงสัตว์จริงแทนเสียงคนหอบ"}, {"t": "เสียงตอนอสูรอยู่เฉยๆ: กระต่ายเคี้ยวหญ้า หมูป่าดื่มน้ำ หมีครางหิว อสูรโลหิตในแดนต้องห้ามสีเลือดดูดเลือด"}, {"t": "บอสราชสีห์ มังกร จอมมาร และราชากระดูก เดินแล้วมีเสียงฝีเท้าอสูรยักษ์ หุ่นศิลาเดินมีเสียงหินกระแทกพื้น อสูรอื่นยังใช้เสียงเท้าตามพื้นที่มันเหยียบเหมือนเดิม"}, {"t": "บรรยากาศใหม่ 12 แบบ: หมู่บ้านมีสายลมผ่านต้นไม้ ริมลำธารและหุบเขาโอสถมีเสียงน้ำกับนก ป่ามีลมกับนก ป่าไผ่มีลมในป่า เกาะและชายฝั่งมีคลื่นทะเล เขตหิมะมีลมพัดแรง เขตเพลิงมีไฟปะทุ เขตสายฟ้ามีพายุฝนฟ้าคะนอง สุสานและทุ่งกระดูกมีลมสุสาน สำนักมารและเขตความว่างมีลมทุ้มลึก"}, {"t": "พื้นใหม่ 3 แบบ: ป่าชื้นงูเขียวเป็นพงหญ้าสูง ป่าหมูป่า ป่าวานร และป่าเงาไร้แสงเป็นพื้นป่ามีกิ่งไม้ ชายป่ากระต่ายใต้เป็นใบไม้แห้งกรอบ เกาะและป่าในดินแดนใจกลางบางแห่งก็เปลี่ยนตาม"}, {"t": "เสียงที่เปลี่ยนเป็นของใหม่คุณภาพสูง: ฟันกระบี่ 6 แบบ กระบี่ปะทะ 5 แบบ ชักกระบี่เสียงยาว 3 แบบ เปิดประตูไม้เอี๊ยด ปิดประตู ฟ้าร้อง 2 แบบ และเพิ่มเสียงหมัด เสียงไฟ เสียงลม เสียงเคลื่อนย้าย"}, {"t": "ดื่มน้ำค้างวิญญาณมีเสียงจิบน้ำแล้วถอนใจ กินโอสถมีเสียงพลังฟื้น ปรุงโอสถมีเสียงรินน้ำและเสียงโอสถสำเร็จ ลานประลองมีเสียงกลองศึก"}, {"t": "รอบ 96: กางเกราะปราณแล้วมีเสียงพลังครางต่อเนื่องจนเกราะหมดเวลา ใช้วิชาโดนบอสและอสูรตัวใหญ่มีเสียงเหล็กปะทะเหล็กหนักซ้อน"}, {"t": "รอบ 96: เรือเหาะระดับสูงสุดใช้เสียงเครื่องชุดใหม่ เรือเหาะระดับกลางใช้เสียงเดิมของระดับสูงสุด เกาะแต่ละกลุ่มมีเสียงทะเลต่างกัน 5 แบบ เมืองมีเสียงม้าร้องและเสียงกีบม้า สถานพยาบาลมีเสียงคนไอ โรงเตี๊ยมมีเสียงเคาะประตู"}, {"t": "รอบ 96: สัตว์อสูร ผู้อาวุโส และศิษย์ ที่กำลังรับทัณฑ์สายฟ้าจะยืนอยู่กับที่ ไม่เดินเองจนทัณฑ์ถูกยกเลิกอีก บอสที่ถึงเวลาเกิดแต่ไม่มีช่องว่างจะเกิดที่จุดเกิดภายใน 1 นาที การอัปเกรดทุกอย่างส่งขึ้นเซิร์ฟเวอร์ภายใน 2 วินาที"}, {"t": "ผู้พัฒนาฟังทุกเสียงได้ที่ F8 คลังเสียงจริง ชื่อผู้ให้เสียงและใบอนุญาตอยู่ในนั้นครบ เสียงชุดใหม่มาจาก Mixkit และ Pixabay"}];
 GO.snd95=()=>{try{const L=snd95L().concat([{t:'กลับคู่มือเกม',back:1}]);menu('คู่มือเสียงชุดใหม่',L,{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){try{bugLog('คู่มือเสียงชุดใหม่',e.message)}catch(x){}}};
 try{GUIDE.snd95=snd95L}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_SYS],gd:'snd95',h:'เสียงชุดใหม่ 126 เสียง แชทแต่ละช่องเสียงไม่ซ้ำกัน',b:snd95L().map(x=>x.t)})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_SYS],gd:'snd95',h:'แก้บั๊กและปรับเสียง รอบ 96 และ 97',b:["ทัณฑ์สายฟ้าของสัตว์อสูร ผู้อาวุโส และศิษย์ เดิมถูกยกเลิกเองเพราะเขาเดินออกจากจุดรับทัณฑ์ ตอนนี้เขายืนอยู่กับที่จนทัณฑ์จบ", "บอสที่ถึงเวลาเกิดแต่รอบจุดเกิดไม่มีช่องว่าง เดิมค้างไม่เกิด ตอนนี้เกิดที่จุดเกิดภายใน 1 นาที", "เสียงส่งข้อความแชทเดิมดังซ้อนสองครั้ง แก้ให้ดังครั้งเดียว", "การอัปเกรดวิชา ระดับหลอม จารึก และหลอมกาย ส่งเซฟขึ้นเซิร์ฟเวอร์ภายใน 2 วินาที เล่นเครื่องอื่นข้อมูลตามไปเร็วขึ้น", "กางเกราะปราณมีเสียงพลังครางต่อเนื่องจนเกราะหมดเวลา", "ใช้วิชาโดนบอสและอสูรตัวใหญ่ มีเสียงเหล็กปะทะเหล็กหนัก", "รวมพลังวิชาสายฟ้า เปลี่ยนจากเสียงไฟฟ้าแตกเปรี๊ยะเป็นเสียงฟ้าคำรามก่อนผ่า", "ทัณฑ์สวรรค์ใช้เสียงฟ้าผ่าแรงชุดใหม่ 3 แบบ", "เครื่องเรือเหาะระดับสูงสุด เสียงเดินเครื่องเป็นเสียงยาวเรียบ ไม่เร่งขึ้นลงเอง เสียงสตาร์ทสั้นลง เรือเหาะระดับกลางใช้เสียงเดิมของระดับสูงสุด", "เสียงเอฟเฟกต์วิชา เสียงอสูร และเสียงผู้เล่นอื่น ดังขึ้นราวร้อยละ 20", "เกาะแต่ละกลุ่มมีเสียงทะเลต่างกัน เมืองมีเสียงม้า สถานพยาบาลมีเสียงคนไอ โรงเตี๊ยมมีเสียงเคาะประตู"]})}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-15',c:[C_SYS],gd:'snd95',h:'ผู้ติดตามรับทัณฑ์เอง เสียงบอสดังสนั่น เสียงเมืองใหม่ รอบ 98',b:["สัตว์อสูร ผู้อาวุโส และศิษย์ รับทัณฑ์สายฟ้าเองได้ เจ้าของเดินไปไหนก็ได้ ทัณฑ์ไม่ถูกยกเลิก และเขาป้องกันสายฟ้าเองได้ร้อยละ 30 ทุกสาย เจ้าของยังช่วยเพิ่มได้ถึงร้อยละ 60", "บอสและอสูรตัวใหญ่ เสียงคำราม ร้องเจ็บ และเสียงวิชากระทบร่าง ดังสนั่นขึ้นมาก", "เมืองหลวงและนครต่างๆ ใช้เสียงเมืองจีนและตลาดจีนจริง มีเสียงม้าบ่อยขึ้น มีฝูงชนเดิน ระฆังวัด และงานเทศกาล", "ทุ่งกระต่ายมีเสียงนกยามเช้าและนกป่า ป่าเงาไร้แสงมีบรรยากาศน่าขนลุก ลานประลองชนะแล้วมีเสียงแตร"]})}catch(e){}
 }
 /* ---------- รอบที่ 93 (15 พ.ย. 03:05): บอทสมัครบัญชีรัวๆ ขึ้นออนไลน์พร้อมกันเป็นร้อย ชื่อเดียวกันต่อท้ายด้วยเลข ----------
    ผู้พัฒนาเลือก: เครื่องมือ F8 ดูรายชื่อออนไลน์แยกกลุ่มชื่อซ้ำ แบนทั้งกลุ่ม + กฎฐานข้อมูลช่อง ban
    ban/{uid} = {n,t} เขียนได้เฉพาะผู้พัฒนา ทุกเครื่องอ่านแล้วซ่อนบัญชีที่ถูกแบนจากรายชื่อออนไลน์ คนรอบตัว และประกาศเข้าออก
    บัญชีที่ถูกแบน: เครื่องของเขาหยุดส่งตำแหน่งและสถานะออนไลน์ (window.__MP_OFF) กฎฐานข้อมูลชุดใหม่ปฏิเสธการเขียนของบัญชีที่ถูกแบน */
 {
 const err93=(w,e)=>err('รอบ 93 '+w,e);
 const GM='S8JVZuZeDTMN9pjXIbksw93gT5h1';
 const BAN=window.__BAN93=window.__BAN93||{};const BS={sub:0,err:0,perm:0,n:0,last:''};NL.ban93=BS;
 const MPx=()=>{try{const vc=HOOK.vc&&HOOK.vc(),M=vc&&vc.MP;return M&&M.ready&&M.rt&&M.rdb&&M.auth&&M.auth.currentUser?M:null}catch(e){return null}};
 const now=()=>{try{const vc=HOOK.vc&&HOOK.vc();if(vc&&vc.srvNow)return vc.srvNow()}catch(e){}return Date.now()};
 const gm=()=>{try{const M=MPx();return typeof isGM==='function'&&isGM()&&!!M&&M.auth.currentUser.uid===GM}catch(e){return false}};
 let selfOff=0;
 setInterval(()=>{try{const M=MPx();if(!M)return;const me=M.auth.currentUser.uid;
   if(!BS.sub){BS.sub=1;M.rt.onValue(M.rt.ref(M.rdb,'ban'),sn=>{try{Object.keys(BAN).forEach(k=>delete BAN[k]);const v=sn.val()||{};Object.keys(v).forEach(k=>{if(k!==GM)BAN[k]=1});BS.n=Object.keys(BAN).length}catch(e){BS.err++}},e=>{BS.err++;BS.last=String(e&&(e.code||e.message)||e).slice(0,80);if(/permission/i.test(BS.last))BS.perm=1;BS.sub=0})}
   if(BAN[me]&&!selfOff){selfOff=1;window.__MP_OFF=true;try{M.rt.remove(M.rt.ref(M.rdb,'online/'+me)).catch(()=>{})}catch(e){}say('บัญชีนี้ถูกระงับการเล่นออนไลน์ เล่นออฟไลน์ได้ ติดต่อผู้พัฒนาถ้าคิดว่าผิดพลาด')}}catch(e){BS.err++}},4000);
 /* กลุ่มชื่อ: ตัดเลขและเครื่องหมายท้ายชื่อออก ชื่อ ทดสอบ1 ทดสอบ27 อยู่กลุ่มเดียวกัน */
 const base=n=>String(n||'').replace(/[\s\d_\-.#]+$/,'').trim()||String(n||'');
 const roster=()=>{const O=window.__ONL93;const cur=O&&O.cur||{};return Object.keys(cur).map(id=>({id,n:String(cur[id].n||'')}))};
 const groups=()=>{const G={};roster().forEach(r=>{const b=base(r.n);(G[b]=G[b]||[]).push(r)});return Object.keys(G).map(b=>({b,L:G[b]})).sort((a,b)=>b.L.length-a.L.length)};
 const doBan=(L,done)=>{const M=MPx();if(!M)return say('ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');const me=M.auth.currentUser.uid;const gm9=typeof isGM==='function'&&isGM(),AI9=typeof window.__ADMIDS==='function'?window.__ADMIDS():[];const T=L.filter(r=>r.id!==me&&r.id!==GM&&(gm9||!AI9.includes(r.id)));/* รอบ 144: ผู้ดูแลแบนผู้ดูแลด้วยกันไม่ได้ */if(!T.length)return say('ไม่มีบัญชีที่แบนได้ในกลุ่มนี้');
  const chunks=[];for(let i=0;i<T.length;i+=100)chunks.push(T.slice(i,i+100));let ok=0,bad=0;
  const next=()=>{const c=chunks.shift();if(!c){say('แบนแล้ว '+ok+' บัญชี'+(bad?' ไม่สำเร็จ '+bad+' บัญชี ตรวจว่าเผยแพร่กฎฐานข้อมูลชุดใหม่ที่มีช่อง ban แล้ว':' ชื่อหายจากรายชื่อออนไลน์ของทุกเครื่องแล้ว'));if(done)done();return}
   const up={};c.forEach(r=>{up['ban/'+r.id]=Object.assign({n:r.n.slice(0,24),t:now()},gm9?{}:{by:me});/* รอบ 144: ผู้ดูแลต้องระบุตัวเอง (ผู้พัฒนาไม่ใส่ กฎเก่ายังใช้ได้) */up['online/'+r.id]=null});
   M.rt.update(M.rt.ref(M.rdb),up).then(()=>{ok+=c.length;c.forEach(r=>BAN[r.id]=1);next()}).catch(e=>{bad+=c.length;BS.last=String(e&&(e.code||e.message)||e).slice(0,80);next()})};next()};
 const unBan=(id,done)=>{const M=MPx();if(!M)return say('ยังเชื่อมต่อเซิร์ฟเวอร์ไม่เสร็จ');M.rt.remove(M.rt.ref(M.rdb,'ban/'+id)).then(()=>{delete BAN[id];say('ยกเลิกแบนแล้ว');if(done)done()}).catch(e=>say('ยกเลิกแบนไม่สำเร็จ '+String(e&&(e.code||e.message)||e).slice(0,60)))};
 const banMenu=()=>{if(!gm())return say('เฉพาะผู้พัฒนา');const G=groups();
  const L=[{t:'ออนไลน์ตอนนี้ '+roster().length+' บัญชี แยกเป็น '+G.length+' กลุ่มชื่อ บัญชีที่แบนไว้ '+BS.n+' บัญชี'+(BS.perm?' ฐานข้อมูลยังไม่อนุญาตช่อง ban ต้องเผยแพร่กฎชุดใหม่':''),a:'i'}]
   .concat(G.slice(0,60).map(g=>({t:'กลุ่ม '+g.b+' ออนไลน์ '+g.L.length+' บัญชี'+(g.L.length>=5?' น่าจะเป็นบอท':''),g})))
   .concat([{t:'บัญชีที่แบนไว้ ยกเลิกแบนได้',a:'u'},{t:'กลับ',back:1}]);
  menu('ผู้เล่นออนไลน์และบอท',L,{ent:x=>{if(x.back){mode='play';mn=null;return}if(x.a==='i')return say(x.t,1);
   if(x.a==='u'){const ids=Object.keys(BAN);if(!ids.length)return say('ยังไม่มีบัญชีที่แบนไว้');return menu('บัญชีที่แบนไว้ '+ids.length+' บัญชี',ids.slice(0,100).map(id=>({t:'ยกเลิกแบน '+id.slice(0,8),id})).concat([{t:'กลับ',back:1}]),{ent:y=>{if(y.back)return banMenu();conf('ยกเลิกแบนบัญชี '+y.id.slice(0,8)+' ใช่ไหม',()=>unBan(y.id,banMenu))}})}
   const g=x.g;menu('กลุ่ม '+g.b+' '+g.L.length+' บัญชี',[{t:'แบนทั้งกลุ่ม '+g.L.length+' บัญชี ชื่อหายจากรายชื่อออนไลน์ทันที',a:'all'},{t:'ดูรายชื่อและแบนทีละบัญชี',a:'one'},{t:'กลับ',back:1}],{ent:y=>{if(y.back)return banMenu();
    if(y.a==='all')return conf('แบนทั้งกลุ่ม '+g.b+' '+g.L.length+' บัญชี ใช่ไหม บัญชีเหล่านี้จะเล่นออนไลน์ แชท และส่งข้อความไม่ได้',()=>doBan(g.L,banMenu));
    menu('รายชื่อกลุ่ม '+g.b,g.L.slice(0,100).map(r=>({t:r.n+' รหัส '+r.id.slice(0,8),r})).concat([{t:'กลับ',back:1}]),{ent:z=>{if(z.back)return banMenu();conf('แบน '+z.r.n+' ใช่ไหม',()=>doBan([z.r],banMenu))}})}})}})};
 try{GMREG.push({t:'ผู้เล่นออนไลน์และบอท ดูกลุ่มชื่อซ้ำ แบนทั้งกลุ่มหรือทีละบัญชี',a:'ban93',f:banMenu})}catch(e){err93('เมนูผู้พัฒนา',e)}
 NL.ban93f={groups,base,doBan,banMenu,roster};
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{if(!window.__ONL93)is.push('แบนบอท: ไม่เห็นรายชื่อออนไลน์');if(!GMREG.some(g=>g&&g.a==='ban93'))is.push('แบนบอท: ไม่มีเมนูผู้พัฒนา');if(base('ทดสอบ27')!=='ทดสอบ'||base('abc_12')!=='abc')is.push('แบนบอท: ตัวแยกกลุ่มชื่อผิด')}catch(e){is.push('รอบ 93: ตัวตรวจพัง '+e.message)}});
 }

 /* ---------- ตัวตรวจ ---------- */
 CHK.push(()=>{const o=[];try{
  P.forEach(p=>{const z=Z.find(a=>a.id===p.id);if(!z)return o.push('ดินแดนใจกลาง: ไม่พบสถานที่ '+p.id);if(z.r[2]-z.r[0]<1999||z.r[3]-z.r[1]<1999)o.push('ดินแดนใจกลาง: '+p.n+' เล็กกว่า 2000');
   const ms=MS.filter(m=>m.z===p.id&&!m.duel);/* รอบ 255 (B255-02): คู่ประลองในเมืองไม่ใช่อสูร */if(p.city){if(ms.length)o.push('ดินแดนใจกลาง: มีอสูรในเมือง '+p.n);return}
   if(NL.pop[p.id]){const L=ms.filter(m=>m.k===p.mk);if(L.length<z.cnt*.9)o.push('ดินแดนใจกลาง: อสูรใน'+p.n+' เหลือน้อยผิดปกติ '+L.length);if(!ms.some(m=>m.k===p.bk))o.push('ดินแดนใจกลาง: ไม่พบบอสประจำถิ่น'+p.n);if(ms.some(m=>m.k!==p.mk&&m.k!==p.bk))o.push('ดินแดนใจกลาง: อสูรปนชนิดใน'+p.n)}
   else if(ms.length&&Date.now()-(NL.last[p.id]||0)>120000)o.push('ดินแดนใจกลาง: อสูรค้างใน'+p.n+'ที่ไม่มีคนอยู่');
   if(MAI.terr&&!MAI.terr[p.id])o.push('ดินแดนใจกลาง: '+p.n+' ไม่มีอาณาเขตอสูร');
   if(!W.some(w=>w.z===p.id&&w.npc==='nlport'))o.push('ดินแดนใจกลาง: '+p.n+' ไม่มีนายท่า')});
  if(((window.__T11&&window.__T11.DEST)||[]).some(d=>PM[d.id]))o.push('ดินแดนใจกลาง: มีสถานที่หลุดเข้ารายการวาร์ป');
  const v=S.voy77;if(v&&(!Number.isFinite(v.end)||!v.to))o.push('ดินแดนใจกลาง: ข้อมูลการเดินทางเสีย');
  if(NL.err>30)o.push('รอบที่ 77: ผิดพลาด '+NL.err+' ครั้ง')}catch(e){o.push('รอบที่ 77: ตัวตรวจพัง '+e.message)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx2=>{try{Object.keys(NL.pop).forEach(id=>{const z=Z.find(a=>a.id===id),p=wildOf(id);if(!z||!p)return;const n=MS.filter(m=>m.z===id&&m.k===p.mk).length;
   if(n<z.cnt*.9){delete NL.pop[id];depop(id);populate(id);fx2.push(['nl77','อสูรใน'+p.n+'หายไป เกิดใหม่แล้ว'])}})}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{P.forEach(p=>{if(p.city)return;const r=R[p.min],Pw=window.__MPOW||1;[p.mk,p.bk].forEach(k=>{const d=MD[k];if(!d||!MRM[k]&&MRM[k]!==0||!COIN[k]||!BOSS_DROP[k])return is.push('ดินแดนใจกลาง: อสูร '+k+' ข้อมูลไม่ครบ');
   const kh=d.hp/Pw/r[0],dh=r[1]*Pw/(d.atk0||d.atk);/* รอบ 79: เก่งกว่าทวีปรอบนอก 3 เท่า เกณฑ์เดิม (ฟัน 5 ถึง 18 ครั้ง ถูกตีล้ม 3 ถึง 9 ครั้ง) คูณ 3 */if(k===p.mk){if(!(kh>=15&&kh<=54))is.push('สมดุล '+p.n+': ฟัน '+kh.toFixed(1)+' ครั้ง (ควร 15 ถึง 54)');if(!(dh>=1&&dh<=3))is.push('สมดุล '+p.n+': อสูรตีล้มใน '+dh.toFixed(1)+' ครั้ง (ควร 1 ถึง 3)')}
   else{if(!(kh>=180&&kh<=450))is.push('สมดุลบอส '+p.n+': เลือด '+kh.toFixed(0)+' เท่า (ควร 180 ถึง 450)');if(!(dh>=.8))is.push('สมดุลบอส '+p.n+': ตีล้มเร็วเกิน')}});if(MRM[p.mk]!==p.min)is.push('ดินแดนใจกลาง: '+p.n+' ขั้นที่รับเข้าไม่ตรงระดับอสูร')})}catch(e){is.push('ดินแดนใจกลาง: ตัวตรวจพัง')}});
 try{TIPS.push('ดินแดนใจกลาง 60 สถานที่ ไปได้ด้วยเรือเหาะเท่านั้น เข้าห้องบังคับเรือ เลือกเดินทางไกล แล้วเลือกข้ามทะเลไปดินแดนใจกลาง','Shift V เปิดบันทึกการสำรวจดินแดนใจกลาง ระหว่างเรือเดินทางไกลกด Shift V ฉีกมิติย่นทาง','ในดินแดนใจกลาง เดินเข้าใกล้สายแร่แล้วกด Enter ขุดแร่ รู้สึกถึงปราณสมบัติเมื่อไรให้เดินตามทิศที่บอกแล้วกด Enter ขุด')}catch(e){}
})()}catch(e){console.error('R77',e);try{bugLog('รอบที่ 77','ตั้งระบบดินแดนใจกลางไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002010]

//#region [game 002030] รอบ 100 (16 พฤศจิกายน 2569): สำนักใหญ่ทวีปจูเชว่ พระราชวังศักดิ์สิทธิ์ แดนศักดิ์สิทธ…
/* ===== รอบ 100 (16 พฤศจิกายน 2569): สำนักใหญ่ทวีปจูเชว่ พระราชวังศักดิ์สิทธิ์ แดนศักดิ์สิทธิ์ และดินแดนปิดผนึก =====
 ศึกษาจากนิยายแนวบำเพ็ญเพียร: ลำดับชั้นในสำนักคือ เจ้าสำนัก ผู้อาวุโส ศิษย์แกนกลาง ศิษย์ใน ศิษย์นอก คนจากแดนอื่นที่ไม่ได้เป็นศิษย์ เข้าสำนักได้ในฐานะผู้รับเชิญ (客卿)
  ผู้รับเชิญมีลำดับของตัวเอง ผู้รับเชิญขึ้นทะเบียน (记名) ผู้รับเชิญ ผู้รับเชิญชั้นใน ผู้อาวุโสรับเชิญ (客卿长老) ผู้อาวุโสรับเชิญหัวหน้า (首席) ผู้อาวุโสสูงสุดรับเชิญ (太上)
  ตำแหน่งได้จากผลงาน (แต้มคุณูปการ) และต้องมีขั้นพลังถึงด้วย ยิ่งสูงยิ่งเข้าคลังสมบัติชั้นในได้ ได้ทรัพยากรมากขึ้น
  ราชสำนักแบ่งยศขุนนางห้าชั้นแบบโบราณ หนาน จื่อ ป๋อ โหว กง และอ๋องสูงสุด ยศสูงต้องมีทั้งชื่อเสียง ขั้นพลัง และผลงานปกป้องแผ่นดิน (เสริมศิลาผนึก)
  ฉายา (称号) ได้จากการกระทำซ้ำจนเป็นที่รู้จัก แต่ละฉายาให้ผลจริงติดตัวตลอด แสดงต่อท้ายชื่อในรายชื่อผู้เล่นและแชทได้
  สำนักธรรมะกับสำนักมารเป็นศัตรูกัน (สำนักเมฆฟ้ากับสำนักเลือดมาร เป็นผู้รับเชิญพร้อมกันไม่ได้)
 ทุกสถานที่ไปถึงด้วยเรือเหาะ (แถวใต้สุดของทวีปจูเชว่ พิกัด y 51000 ถึง 52999)
 ค่าที่เก็บในเซฟ: S.cs100 {j ผู้รับเชิญ, rep ชื่อเสียง, pt แต้มสำนัก, td ภารกิจวันนี้, md นั่งสมาธิวันนี้, hs เบี้ยหวัดสำนักวันนี้, pp แต้มราชสำนัก, st เบี้ยหวัดยศวันนี้, sp อาบธารวันนี้, al บูชาวันนี้, sl เสริมศิลาวันนี้, c ตัวนับผลงาน, dsp สิ่งที่แสดงกับชื่อ}
 เซฟเก่าไม่มีค่าใหม่ ระบบสร้างค่าเริ่มต้นให้เอง ไม่มีบัตรใดๆ */
try{(()=>{
 const NL=window.__NL77;if(!NL||!NL.PM){console.error('R100 ไม่พบดินแดนใจกลาง');return}
 const F=v=>Math.round(+v||0).toLocaleString('en-US');
 const CSE={err:0,built:0};
 const err=(w,e)=>{CSE.err++;try{bugLog('รอบ 100',w+': '+((e&&e.message)||e))}catch(x){}};
 const has=id=>!!I[id];
 const cnt=id=>{const a=S.inv.find(q=>q.id===id);return a?a.q:0};
 const sv=()=>{try{save()}catch(e){}};
 const R3=()=>{try{const r=R[Math.max(0,Math.min(R.length-1,S.step|0))];return Math.max(0,+r[3]||0)}catch(e){return 0}};
 const pad=n=>String(Math.max(0,Math.min(59,n|0))).padStart(2,'0');
 const tierG=()=>{const s=S.step|0;return s<10?2:s<16?3:s<20?4:s<25?5:s<30?6:s<35?7:s<40?8:s<45?9:10};
 const RN=s=>{try{return realmName(s)}catch(e){return 'ขั้น '+s}};
 const lvCan=id=>{try{return typeof lvOk==='function'?lvOk(id,1):true}catch(e){return true}};
 /* ----- ตำแหน่งผู้รับเชิญ 7 ขั้น [ชื่อเสียง, ชื่อ, ขั้นพลังขั้นต่ำ] ----- */
 const RK=[[0,'ผู้มาเยือน',0],[200,'ผู้รับเชิญขึ้นทะเบียน',0],[1000,'ผู้รับเชิญ',0],[3000,'ผู้รับเชิญชั้นใน',20],[8000,'ผู้อาวุโสรับเชิญ',30],[20000,'ผู้อาวุโสรับเชิญหัวหน้า',40],[50000,'ผู้อาวุโสสูงสุดรับเชิญ',50],[1e15,'บรรพชนผู้รับเชิญ',0]];
 /* รอบ 102: สำนักเคารพฝีมือ ผู้รับเชิญที่ขั้นพลังใกล้หรือเกินเจ้าสำนัก ได้ตำแหน่งตามขั้นพลังทันทีโดยไม่ต้องรอชื่อเสียง ถึงขั้นผู้อาวุโสของสำนัก (เจ้าสำนักลบ 8) ได้ผู้อาวุโสรับเชิญ ใกล้เจ้าสำนัก (ลบ 4) ได้ผู้อาวุโสรับเชิญหัวหน้า เท่าเจ้าสำนักได้ผู้อาวุโสสูงสุดรับเชิญ เกินเจ้าสำนักได้บรรพชนผู้รับเชิญ (ตำแหน่งที่ 7 ได้จากขั้นพลังเท่านั้น) */
 const DISC=[0,0,0,0,5,10,15,25];/* ส่วนลดคลังสมบัติสำนัก (ร้อยละ) */
 const RKPAY=[null,null,null,null,[60,2],[120,4],[240,8],[600,20]];/* เบี้ยหวัดสำนักรายวัน [หินกลาง, หินสูง] */
 /* ----- ยศราชสำนัก [ชื่อเสียงรวม, ชื่อ, ขั้นพลังขั้นต่ำ, เสริมศิลาผนึกรวม] ----- */
 const TT=[[0,'',0,0],[1000,'ผู้มีเกียรติแห่งจูเชว่',0,0],[4000,'ขุนนางชั้นหนาน',0,0],[10000,'ขุนนางชั้นจื่อ',20,0],[25000,'ขุนนางชั้นป๋อ',30,0],[50000,'ท่านโหวแห่งจูเชว่',40,0],[100000,'ท่านกงแห่งจูเชว่',45,20],[200000,'อ๋องผู้พิทักษ์ดาว',50,100]];
 /* ----- ฉายา [รหัส, ชื่อ, ตัวนับ, จำนวน, ผล] ได้แล้วติดตัวตลอด ----- */
 const EP=[['tn','ผู้ผ่านร้อยภารกิจ','tn',100,'รางวัลภารกิจสำนักทุกอย่างเพิ่มร้อยละ 5'],['md','ผู้บำเพ็ญไม่ขาดวัน','md',60,'นั่งสมาธิที่สำนักใหญ่ได้แต้มฝึกฝนเพิ่มร้อยละ 20'],
  ['sp','ผู้แสวงบุญธารเทพ','sp',30,'อาบธารเทพได้แต้มฝึกฝนเพิ่มร้อยละ 50'],['al','ผู้มีบุญแห่งแท่นเซียน','al',30,'ถวายเครื่องบูชาได้ชื่อเสียง 45 แทน 30'],
  ['tr','ผู้ภักดีต่อราชสำนัก','tr',50,'ถวายบรรณาการได้แต้มราชสำนักเพิ่มร้อยละ 20'],['sl','ผู้พิทักษ์ผนึก','sl',50,'เสริมศิลาผนึกได้แต้มราชสำนัก 22 แทน 15'],
  ['g4','ผู้รับเชิญสี่สำนัก','g4',1,'เป็นผู้รับเชิญชั้นในขึ้นไปพร้อมกัน 4 สำนัก รางวัลภารกิจสำนักทุกอย่างเพิ่มอีกร้อยละ 5']];
 const EPM={};EP.forEach(e=>EPM[e[0]]=e);
 /* ----- สำนักใหญ่ห้าสำนัก ----- */
 const CS=[
  {id:'cloud',z:'nlc_cloud',ms:57,n:'สำนักเมฆฟ้า',hd:'เจ้าสำนักเมฆฟ้า ปรมาจารย์อวิ๋นเซียว',foe:'blood',med:'ลานฝึกกระบี่ยามรุ่งอรุณ',sp:'part',wk:['sw','sa','sp'],ac:['ring','wrist'],mat:['m_blackiron','m_silver','m_ironsand'],out:['pill_xp9','wpn_n4','sc_flysword'],rare:['king_core'],
   lore:['สำนักเมฆฟ้าก่อตั้งเมื่อสามหมื่นปีก่อน ปรมาจารย์รุ่นแรกตัดเมฆด้วยกระบี่เดียวจนยอดเขานี้ไม่มีเมฆบังอีกเลย','ศิษย์เมฆฟ้าถือคติ กระบี่มีไว้ปกป้อง ไม่ใช่ไว้ข่มเหง แคว้นเล็กทั้งหลายจึงไว้ใจ','สำนักเลือดมารเคยบุกยอดเขานี้สามครั้ง ทุกครั้งพ่ายกลับไป ความแค้นจึงไม่เคยจาง','คลังสมบัติของเมฆฟ้าเด่นเรื่องกระบี่ ดาบ และทวน ของสายต่อสู้ระยะประชิด']},
  {id:'pill',z:'nlc_pill',ms:54,n:'หุบเขาโอสถพันปี',hd:'เจ้าหุบเขาโอสถ ผู้เฒ่าเหยาเซิง',foe:'',med:'ห้องสมาธิกลิ่นโอสถ',sp:'herb',wk:['fl'],ac:['neck'],mat:['m_jade','m_silk','herb_sp','mush_sp'],out:['pill_xp8','pill_xp9','pill_hp9','pill_qi8','pet_pill'],rare:['bsnake_pearl'],px:1,
   lore:['หุบเขาโอสถไม่สู้กับใคร แต่ทุกสำนักเกรงใจ เพราะโอสถชั้นดีของทั้งทวีปมาจากที่นี่','นักปรุงยาที่นี่เชื่อว่าสมุนไพรทุกต้นมีจิต ต้องเก็บด้วยใจเคารพ','ผู้ที่นำสมุนไพรประจำถิ่นหายากมาให้ หุบเขาจะจดชื่อไว้ในทะเบียนผู้มีบุญคุณ','คลังสมบัติของหุบเขาเด่นเรื่องโอสถทุกระดับ รวมโอสถหญ้าประจำถิ่นที่เพิ่มแต้มฝึกฝนมหาศาล']},
  {id:'flame',z:'nlc_flame',ms:55,n:'สำนักหลอมศาสตราอัคนีพิภพ',hd:'เจ้าสำนักอัคนีพิภพ ช่างใหญ่หลัวเหยียน',foe:'',med:'ห้องสมาธิข้างปล่องอัคนี',sp:'ore',wk:['hm','ax','st','ha'],ac:['head','feet','belt'],arm:1,mat:['gold_ore','ore','m_ironsand','m_blackiron','m_silver'],out:['arm_n4','wpn_n4'],rare:['lion_core','king_core'],
   lore:['ไฟใต้พิภพของสำนักนี้ร้อนพอหลอมแร่ทองคำให้เหลวได้ในชั่วลมหายใจ','ช่างใหญ่ทุกรุ่นต้องหลอมศาสตราหนึ่งเล่มด้วยมือตัวเองก่อนรับตำแหน่ง','ศาสตราที่ดีที่สุดของสำนักแขวนอยู่ในหอศาสตรา ไม่มีใครได้แตะนอกจากเจ้าสำนัก','คลังสมบัติของอัคนีพิภพเด่นเรื่องค้อน ขวาน ไม้เท้า ง้าว ชุดเกราะ และวัตถุดิบหลอม']},
  {id:'beast',z:'nlc_beast',ms:56,n:'สำนักหมื่นอสูร',hd:'เจ้าสำนักหมื่นอสูร นางพญาหลิงหู',foe:'',med:'ลานสมาธิข้างศิลาพันธะ',sp:'core',wk:['cl','wh'],ac:['neck','wrist'],mat:['pet_pill','ring_beast','ring_beast2','ring_beast3','ring_beast4'],out:['pill_hp9'],rare:['lion_core','bsnake_pearl'],core:1,
   lore:['ศิษย์หมื่นอสูรไม่จับอสูรมาขัง แต่ผูกพันธะด้วยใจ อสูรจึงยอมอยู่ด้วย','แก่นอสูรที่ผู้ฝึกตนนำมาให้ ใช้เลี้ยงลูกอสูรที่พ่อแม่ถูกล่าไป','นางพญาหลิงหูพูดภาษาอสูรได้นับร้อยชนิด','คลังสมบัติของหมื่นอสูรเด่นเรื่องแหวนเก็บอสูร โอสถเลี้ยงอสูร แก่นอสูรทุกขั้น กรงเล็บ และแส้']},
  {id:'blood',z:'nlc_blood',ms:58,n:'สำนักเลือดมารนิรันดร์',hd:'เจ้าสำนักเลือดมาร มารเฒ่าเซวี่ยอิง',foe:'cloud',med:'ห้องสมาธิริมสระเลือด',sp:'boss',wk:['mi','be'],ac:['ring','neck'],mat:['m_shadowsilk','m_bonepowder','m_nightpearl','m_voidink'],out:['pill_xp9'],rare:['lion_core','king_core','bsnake_pearl'],
   lore:['สำนักเลือดมารเชื่อว่าความแข็งแกร่งคือความจริงเดียว ใครแข็งแกร่งคนนั้นถูก','ที่นี่ไม่ถามว่าผู้รับเชิญมาจากไหน ถามแค่ว่านำอะไรมาให้','สำนักเมฆฟ้าคือศัตรู ผู้รับเชิญของเมฆฟ้าห้ามเข้าทะเบียนที่นี่','คลังสมบัติของเลือดมารเด่นเรื่องวัตถุดิบต้องห้าม แก่นวิญญาณบอส และศาสตราสายลี้ลับ']}];
 const CSM={};CS.forEach(c=>CSM[c.id]=c);
 /* ----- ข้อมูลในเซฟ ----- */
 const num=(v,mx)=>Number.isFinite(+v)&&+v>0?Math.min(mx||1e12,Math.floor(+v)):0;
 const ds=v=>typeof v==='string'?v.slice(0,12):'';
 const obj=(o,k)=>{if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={};return o[k]};
 const norm=()=>{let o=S.cs100;if(!o||typeof o!=='object'||Array.isArray(o))o=S.cs100={};
  ['j','rep','pt','td','md','hs','c'].forEach(k=>obj(o,k));
  CS.forEach(c=>{o.j[c.id]=o.j[c.id]===1?1:0;o.rep[c.id]=num(o.rep[c.id],1e9);o.pt[c.id]=num(o.pt[c.id],1e9);o.md[c.id]=ds(o.md[c.id]);o.hs[c.id]=ds(o.hs[c.id]);
   const t=o.td[c.id];if(!t||typeof t!=='object'||typeof t.d!=='string'||!Array.isArray(t.L)||!Array.isArray(t.done)||t.L.length>5||t.L.some(q=>!q||typeof q.id!=='string'||!has(q.id)||!(Number.isInteger(q.q)&&q.q>0&&q.q<1000)||!(Number.isInteger(q.r)&&q.r>0&&q.r<1000)))o.td[c.id]=null;
   else t.done=t.done.filter((x,i,a)=>Number.isInteger(x)&&x>=0&&x<t.L.length&&a.indexOf(x)===i)});
  ['j','rep','pt','td','md','hs'].forEach(k=>Object.keys(o[k]).forEach(id=>{if(!CSM[id])delete o[k][id]}));
  if(o.j.cloud&&o.j.blood)o.j.blood=0;/* ศัตรูกัน เป็นได้ทางเดียว เก็บสำนักธรรมะไว้ */
  o.pp=num(o.pp,1e9);['st','sp','al','au'].forEach(k=>{o[k]=ds(o[k])});
  if(!o.sl||typeof o.sl!=='object'||Array.isArray(o.sl)||typeof o.sl.d!=='string'||!Array.isArray(o.sl.i))o.sl={d:'',i:[]};else o.sl.i=o.sl.i.filter((x,i,a)=>Number.isInteger(x)&&x>=0&&x<4&&a.indexOf(x)===i);
  ['tn','md','sp','al','tr','sl','g4'].forEach(k=>{o.c[k]=num(o.c[k],1e7)});Object.keys(o.c).forEach(k=>{if(!['tn','md','sp','al','tr','sl','g4'].includes(k))delete o.c[k]});
  const d=obj(o,'dsp');d.t=d.t===0?0:1;d.s=(d.s===''||CSM[d.s])?d.s:'auto';d.e=(d.e===''||EPM[d.e])?d.e:'auto';Object.keys(d).forEach(k=>{if(!['t','s','e'].includes(k))delete d[k]});
  return o};
 CSE.norm=norm;
 const step=()=>S.step|0;
 const rankOf=r=>{let i=0;RK.forEach((a,k)=>{if(r>=a[0]&&step()>=a[2])i=k});return i};
 const powRk=c=>{const s=step(),m=c.ms|0;return s>m?7:s>=m?6:s>=m-4?5:s>=m-8?4:0};/* ตำแหน่งจากขั้นพลังเทียบเจ้าสำนัก */
 const rk=c=>{const o=norm(),a=rankOf(o.rep[c.id]);return o.j[c.id]?Math.max(a,powRk(c)):a};
 const sumRep=()=>{const o=norm();return CS.reduce((a,c)=>a+o.rep[c.id],0)};
 const titleOf=()=>{const s=sumRep(),o=norm();let i=0;TT.forEach((a,k)=>{if(s>=a[0]&&step()>=a[2]&&o.c.sl>=a[3])i=k});return i};
 const guests=()=>{const o=norm();return CS.filter(c=>o.j[c.id])};
 const epHas=k=>{const e=EPM[k],o=norm();if(!e)return false;if(k==='g4'){const n=CS.filter(c=>o.j[c.id]&&rk(c)>=3).length;if(n>=4&&!o.c.g4)o.c.g4=1;return o.c.g4>=1}return o.c[e[2]]>=e[3]};
 const epList=()=>EP.filter(e=>epHas(e[0]));
 const bump=k=>{const o=norm();o.c[k]=Math.min(1e7,(o.c[k]||0)+1);const e=EP.find(x=>x[2]===k);if(e&&o.c[k]===e[3])say('ได้รับฉายา '+e[1]+' ผล '+e[4])};
 const taskMul=c=>1+.1*rk(c)+(epHas('tn')?.05:0)+(epHas('g4')?.05:0);
 /* ----- ข้อความที่แสดงกับชื่อ (รายชื่อผู้เล่นและแชท) ----- */
 const titleStr=()=>{try{const o=norm(),d=o.dsp,P=[];const t=titleOf();if(d.t&&t)P.push('ยศ'+TT[t][1]);
   let sc=null;if(d.s==='auto'){let b=0;CS.forEach(c=>{const k=rk(c);if(o.j[c.id]&&k>b){b=k;sc=c}})}else if(d.s&&CSM[d.s]&&o.j[d.s]&&rk(CSM[d.s])>0)sc=CSM[d.s];
   if(sc)P.push(RK[rk(sc)][1]+sc.n);
   let ep=null;if(d.e==='auto'){const L=epList();if(L.length)ep=L[L.length-1]}else if(d.e&&epHas(d.e))ep=EPM[d.e];if(ep)P.push('ฉายา'+ep[1]);
   if(S.title&&typeof S.title==='string')P.push('ฉายา'+S.title.slice(0,20));return P.join(' ').slice(0,90)}catch(e){return ''}};
 CSE.tt=titleStr;window.__CS100=CSE;
 /* ----- ภารกิจประจำวัน (3 ข้อ ผู้รับเชิญชั้นในได้ 4 ข้อ ผู้อาวุโสรับเชิญหัวหน้าขึ้นไปได้ 5 ข้อ) ----- */
 const nTask=c=>{const k=rk(c);return 3+(k>=3?1:0)+(k>=5?1:0)};
 const mkTasks=c=>{const s=step(),g=tierG(),L=[],push=(id,q,r)=>{if(has(id)&&!L.some(x=>x.id===id))L.push({id,q,r})};
  push('nlcore'+g,5,50);push('nlp_nlm'+pad(Math.max(0,s-2)),8,50);
  if(c.sp==='herb')push('nlh'+pad(Math.max(0,s-3)),3,60);else if(c.sp==='ore')push('gold_ore',10,60);else if(c.sp==='boss')push('nlp_nlb'+pad(Math.max(0,s-3)),1,90);else if(c.sp==='core')push('nlcore'+Math.max(1,g-1),10,60);else push('nlp_nlm'+pad(Math.max(0,s-4)),10,60);
  push('nlp_nlb'+pad(Math.max(0,s-5)),1,80);push('nlh'+pad(Math.max(0,s-6)),4,70);push('nlcore'+Math.max(1,g-2),12,60);push('nlp_nlm'+pad(Math.max(0,s-6)),15,60);
  return L.slice(0,nTask(c))};
 const tasksOf=c=>{const o=norm(),d=dayKey();let t=o.td[c.id];if(!t||t.d!==d){t=o.td[c.id]={d,L:mkTasks(c),done:[]}}else if(t.L.length<nTask(c)){const M=mkTasks(c);M.forEach(q=>{if(t.L.length<nTask(c)&&!t.L.some(x=>x.id===q.id))t.L.push(q)})}return t};
 const rwXp=f=>Math.max(1,Math.round(R3()*f));
 const gainRep=(c,n)=>{const o=norm(),b=rk(c);o.rep[c.id]=Math.min(1e9,o.rep[c.id]+n);o.pt[c.id]=Math.min(1e9,o.pt[c.id]+n);const a=rk(c);return a>b?' เลื่อนเป็น'+RK[a][1]+'ของ'+c.n+'แล้ว':''};
 /* ----- คลังสมบัติสำนัก: หมวด ระดับ ราคา ----- */
 const WB=[0,60,120,250,500,1000];/* ราคาฐานต่อระดับ 1 ถึง 5 ของศาสตราดินแดนใจกลาง */
 const tierRk=t=>Math.max(1,Math.min(5,t));/* ของระดับ t ต้องมีตำแหน่ง t ขึ้นไป */
 const zonesOfTier=t=>(NL.P||[]).filter(p=>!p.city&&Math.max(0,Math.min(5,Math.floor((p.min-4)/10)))===t).map(p=>p.id.replace(/^nl/,'')).filter(x=>/^\d\d$/.test(x));
 const stock=c=>{const C={pill:[],wpn:[],arm:[],acc:[],mat:[],rare:[]},add9=(cat,id,cost,r)=>{if(has(id)&&!C[cat].some(a=>a[0]===id))C[cat].push([id,Math.max(1,Math.round(cost)),Math.max(1,Math.min(6,r))])};
  for(let t=1;t<=5;t++){add9('pill','nlhp'+t,[0,8,15,30,60,120][t],tierRk(t));add9('pill','nlqp'+t,[0,8,15,30,60,120][t],tierRk(t));
   c.wk.forEach(w=>add9('wpn','nlws'+t+w,WB[t],tierRk(t)));c.ac.forEach(a=>add9('acc','nlac'+a+t,WB[t]*.7,tierRk(t)));if(c.arm)add9('arm','nlas'+t,WB[t]*.8,tierRk(t));
   if(c.px)zonesOfTier(t).slice(0,3).forEach(z=>add9('pill','nlpx'+z,[0,30,60,120,240,480][t],tierRk(t)))}
  if(c.core)for(let g=1;g<=10;g++)add9('mat','nlcore'+g,5*g,g<=4?1:g<=7?2:3);
  c.mat.forEach(m=>add9('mat',m,/^ring_beast/.test(m)?[40,80,150,300][Math.max(0,+(m.slice(-1))-1)||0]||40:m==='pet_pill'?5:m==='gold_ore'||m==='ore'?8:/^(herb_sp|mush_sp)$/.test(m)?3:60,1));
  c.out.forEach(m=>add9(/^pill/.test(m)?'pill':/^arm/.test(m)?'arm':/^(wpn|sc)/.test(m)?'wpn':'mat',m,/pill_xp9/.test(m)?100:/pill_xp8/.test(m)?40:/^pill/.test(m)?25:200,/pill_xp8|pill_hp9|pill_qi8|pet_pill/.test(m)?1:2));
  c.rare.forEach(m=>add9('rare',m,m==='king_core'?600:900,3));add9('rare','ps_move',1500,3);add9('rare','m_voidink',160,2);add9('rare','m_nightpearl',140,2);
  return C};
 const CATN={pill:'โอสถ',wpn:'ศาสตรา',arm:'ชุดเกราะ',acc:'เครื่องประดับ',mat:'วัตถุดิบและของใช้',rare:'ของหายาก'};
 /* ----- เมนู ----- */
 const close=()=>{mode='play';mn=null};
 const needGuest=c=>{if(!norm().j[c.id]){say('เจ้ายังไม่ได้เป็นผู้รับเชิญของ'+c.n+' ไปคุยกับ'+c.hd+'ก่อน');return true}return false};
 const benefitLines=()=>{const L=[];
  L.push('ตำแหน่งผู้รับเชิญในสำนักใหญ่มี 8 ขั้น 7 ขั้นแรกได้จากชื่อเสียงของสำนักนั้นและต้องมีขั้นพลังถึง ขั้นสุดท้ายบรรพชนผู้รับเชิญได้จากขั้นพลังเกินเจ้าสำนักเท่านั้น');
  RK.forEach((a,k)=>{if(!k)return;const b=[];if(k===7){L.push('ตำแหน่งที่ 7 บรรพชนผู้รับเชิญ ได้เมื่อขั้นพลังเกินเจ้าสำนัก สำนักยกย่องเหมือนบรรพชนของสำนัก ได้ รางวัลภารกิจเพิ่มร้อยละ 70 ภารกิจวันละ 5 ข้อ ลดราคาคลังสมบัติร้อยละ 25 เบี้ยหวัดวันละ หินกลาง 600 หินสูง 20 และแลกของทุกชิ้นในคลังได้');return}b.push('รางวัลภารกิจเพิ่มร้อยละ '+(k*10));b.push('นั่งสมาธิได้แต้มฝึกฝน '+((2+k*.5).toFixed(1))+' ส่วนร้อยของขั้น');if(k>=3)b.push('ภารกิจวันละ '+(3+(k>=3?1:0)+(k>=5?1:0))+' ข้อ');if(DISC[k])b.push('ลดราคาคลังสมบัติร้อยละ '+DISC[k]);if(RKPAY[k])b.push('เบี้ยหวัดสำนักวันละ หินกลาง '+RKPAY[k][0]+' หินสูง '+RKPAY[k][1]);b.push('แลกของระดับ '+Math.min(5,k)+' ลงมาได้');
   L.push('ตำแหน่งที่ '+k+' '+a[1]+' ต้องมีชื่อเสียง '+F(a[0])+(a[2]?' และขั้นพลัง'+RN(a[2]):'')+' ได้ '+b.join(' '))});
  L.push('สำนักเคารพฝีมือ ผู้รับเชิญที่ขั้นพลังสูงได้ตำแหน่งทันทีโดยไม่ต้องรอชื่อเสียง ขั้นพลังถึงระดับผู้อาวุโสของสำนัก (ต่ำกว่าเจ้าสำนัก 8 ขั้น) ได้ผู้อาวุโสรับเชิญ ต่ำกว่าเจ้าสำนักไม่เกิน 4 ขั้น ได้ผู้อาวุโสรับเชิญหัวหน้า เท่าเจ้าสำนัก ได้ผู้อาวุโสสูงสุดรับเชิญ เกินเจ้าสำนัก ได้บรรพชนผู้รับเชิญ');
  CS.forEach(c=>L.push(c.hd+' อยู่ขั้น'+RN(c.ms)));
  L.push('ยศราชสำนักมี 7 ขั้น ได้จากชื่อเสียงรวมทุกสำนัก ยศขุนนางห้าชั้นตามแบบโบราณคือ หนาน จื่อ ป๋อ โหว กง และสูงสุดคืออ๋อง');
  TT.forEach((a,k)=>{if(!k)return;L.push('ยศที่ '+k+' '+a[1]+' ต้องมีชื่อเสียงรวม '+F(a[0])+(a[2]?' ขั้นพลัง'+RN(a[2]):'')+(a[3]?' และเสริมศิลาผนึกรวม '+a[3]+' ครั้ง':'')+' ได้เบี้ยหวัดวันละ หินกลาง '+(30*k)+' หินสูง '+k+' ลดราคาหอสมบัติราชวงศ์ร้อยละ '+(3*k)+' แลกของหอสมบัติระดับ '+Math.min(5,k)+' ลงมาได้')});
  L.push('ฉายาได้จากการทำสิ่งเดิมซ้ำจนเป็นที่รู้จัก ได้แล้วติดตัวตลอดไป ผลทำงานทันทีไม่ว่าจะแสดงหรือไม่');
  EP.forEach(e=>L.push('ฉายา '+e[1]+' '+(e[0]==='g4'?'':'ทำครบ '+e[3]+' ครั้ง ')+'ผล '+e[4]));
  L.push('ตำแหน่ง ยศ และฉายา แสดงต่อท้ายชื่อของเจ้าในรายชื่อผู้เล่นออนไลน์ (Shift F1) และในแชทโลกกับแชทแผนที่ เลือกได้ว่าจะแสดงอะไรที่ขุนนางทะเบียนยศในพระราชวัง');
  return L};
 const benefitMenu=back=>menu('ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง',benefitLines().map(t=>({t})).concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return back?back():close();say(x.t)}});
 function headMenu(n){const c=CSM[n.cs];if(!c)return say('ไม่พบสำนัก');const o=norm(),r=o.rep[c.id],k=rk(c),it=[];
  const pw=powRk(c);it.push({t:(o.j[c.id]&&pw>=7?c.hd+' ลุกจากที่นั่งคำนับเจ้า ฝีมือของท่านเหนือกว่าข้าแล้ว สำนักนี้ยกท่านเป็นบรรพชนผู้รับเชิญ':o.j[c.id]&&pw>=6?c.hd+' คำนับเจ้าอย่างคนเสมอกัน':c.hd+' กล่าว ยินดีต้อนรับสู่'+c.n)+' (เจ้าสำนักอยู่ขั้น'+RN(c.ms)+' เจ้าอยู่ขั้น'+RN(step())+')',i:1});
  const nx=k<6?RK[k+1]:null;it.push({t:'สถานะของเจ้า '+(o.j[c.id]?'ผู้รับเชิญ ':'ยังไม่ใช่ผู้รับเชิญ ')+'ตำแหน่ง '+RK[k][1]+' ชื่อเสียง '+F(r)+' แต้มสำนัก '+F(o.pt[c.id])+(nx?' ตำแหน่งต่อไป '+nx[1]+' ต้องมีชื่อเสียง '+F(nx[0])+(nx[2]?' และขั้นพลัง'+RN(nx[2]):''):'')+(k<7?' ถ้าขั้นพลังเกินเจ้าสำนัก (เกินขั้น'+RN(c.ms)+') จะได้บรรพชนผู้รับเชิญทันที':' เป็นตำแหน่งสูงสุดแล้ว')+(o.j[c.id]&&powRk(c)>rankOf(r)?' ตำแหน่งนี้ได้จากขั้นพลัง':''),i:1});
  if(!o.j[c.id])it.push({t:'ขอเป็นผู้รับเชิญของ'+c.n+(c.foe?' (เป็นผู้รับเชิญของ'+CSM[c.foe].n+'พร้อมกันไม่ได้)':''),jn:1});
  else{if(RKPAY[k])it.push({t:'รับเบี้ยหวัดตำแหน่ง'+RK[k][1]+' หินกลาง '+RKPAY[k][0]+' หินสูง '+RKPAY[k][1]+(o.hs[c.id]===dayKey()?' (วันนี้รับแล้ว)':''),pay:1});
   it.push({t:'ขอสละตำแหน่งผู้รับเชิญ (ชื่อเสียงและแต้มที่สะสมไว้ยังอยู่ กลับมาสมัครใหม่ได้)',lv:1})}
  it.push({t:'ขอประลองฝีมือกับ'+c.hd+' (ไม่เอาชีวิต)',sp:1},{t:'ท้าศึกเดิมพันเงินกับเจ้าสำนัก',bt:1});/* รอบ 111: เจ้าสำนักประลองได้เหมือนผู้คนทั่วไป ใช้กฎเดียวกัน */
  it.push({t:'ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง',bf:1},{t:'ฟังว่าผู้รับเชิญทำอะไรได้บ้างที่นี่',hp:1},{t:'ปิด',cl:1});
  menu(c.n,it,{ent:x=>{if(x.cl)return close();if(x.i)return say(x.t);if(x.sp||x.bt)return typeof duel106==='function'?(x.sp?duel106(n):betMenu106(n)):say('ตอนนี้ยังประลองไม่ได้');if(x.bf)return benefitMenu(()=>headMenu(n));
   if(x.hp)return readL('ผู้รับเชิญทำอะไรได้บ้าง',['รับภารกิจที่หอภารกิจวันละ 3 ถึง 5 ข้อตามตำแหน่ง ได้ชื่อเสียงและแต้มสำนัก','แลกแต้มที่คลังสมบัติสำนัก โอสถ ศาสตรา เกราะ เครื่องประดับ วัตถุดิบ ของหายาก','นั่งสมาธิที่'+c.med+'ได้วันละครั้ง','ผู้อาวุโสรับเชิญขึ้นไปรับเบี้ยหวัดได้ทุกวัน','อ่านเรื่องของสำนักที่หอคัมภีร์','ชื่อเสียงจากทุกสำนักรวมกันได้ยศที่พระราชวังศักดิ์สิทธิ์จูเชว่']);
   const q=norm();
   if(x.pay){const k2=rk(c),p=RKPAY[k2];if(!q.j[c.id]||!p)return say('ตำแหน่งนี้ยังไม่มีเบี้ยหวัด');if(q.hs[c.id]===dayKey())return say('วันนี้รับเบี้ยหวัดของ'+c.n+'แล้ว');q.hs[c.id]=dayKey();mny('rkp,'+k2+','+c.id+','+q.hs[c.id],()=>{S.sm=(S.sm||0)+p[0];S.sh=(S.sh||0)+p[1]});sv();sfx('buy');say('รับเบี้ยหวัด'+RK[k2][1]+' หินกลาง '+p[0]+' หินสูง '+p[1]);return close()}
   if(x.jn){if(q.j[c.id])return say('เจ้าเป็นผู้รับเชิญอยู่แล้ว');if(c.foe&&q.j[c.foe])return say(c.hd+' เจ้าเป็นผู้รับเชิญของ'+CSM[c.foe].n+'อยู่ ต้องสละที่นั่นก่อน');
    return conf('ยืนยันเป็นผู้รับเชิญของ'+c.n,()=>{const q2=norm();if(q2.j[c.id])return;if(c.foe&&q2.j[c.foe])return say('ต้องสละตำแหน่งที่'+CSM[c.foe].n+'ก่อน');q2.j[c.id]=1;sv();sfx('levelup');say('เป็นผู้รับเชิญของ'+c.n+'แล้ว รับภารกิจได้ที่หอภารกิจ');close()})}
   if(x.lv)return conf('ยืนยันสละตำแหน่งผู้รับเชิญของ'+c.n,()=>{norm().j[c.id]=0;sv();say('สละตำแหน่งผู้รับเชิญของ'+c.n+'แล้ว');close()})}})}
 function taskMenu(n){const c=CSM[n.cs];if(!c||needGuest(c))return;const t=tasksOf(c),mul=taskMul(c);
  const it=t.L.map((q,i)=>({t:(t.done.includes(i)?'ส่งแล้ว ':'')+'ภารกิจที่ '+(i+1)+' นำ'+I[q.id].n+' '+q.q+' ชิ้นมาส่ง (มี '+cnt(q.id)+') รางวัล ชื่อเสียงและแต้ม '+Math.round(q.r*mul)+' แต้มฝึกฝน และหินกลาง',i}));
  if(!it.length)it.push({t:'วันนี้ยังไม่มีภารกิจที่เหมาะกับขั้นพลังของเจ้า',x:1});it.push({t:'ปิด',cl:1});
  menu('หอภารกิจ'+c.n+' ส่งแล้ว '+t.done.length+' จาก '+t.L.length+' รางวัลคูณ '+mul.toFixed(2),it,{ent:x=>{if(x.cl)return close();if(x.x)return say(x.t);
   const t2=tasksOf(c),q=t2.L[x.i];if(!q)return say('ภารกิจนี้หมดอายุแล้ว เปิดหอภารกิจใหม่');if(t2.done.includes(x.i))return say('ส่งภารกิจนี้ไปแล้ววันนี้');
   if(cnt(q.id)<q.q)return say('ของไม่พอ ต้องมี'+I[q.id].n+' '+q.q+' ชิ้น ตอนนี้มี '+cnt(q.id));
   const m=taskMul(c),r=Math.round(q.r*m);remN(q.id,q.q,'csts,'+q.id+','+q.q);t2.done.push(x.i);const up=gainRep(c,r),xp=rwXp(.01*m),sm=Math.round((10+step())*m);xpg('csx,'+Math.round(m*1000)+','+step(),()=>{S.exp+=xp});mny('cst,'+step()+','+Math.round(m*1000),()=>{S.sm=(S.sm||0)+sm});bump('tn');sv();sfx('buy');
   say('ส่งภารกิจแล้ว ได้ชื่อเสียงและแต้มสำนัก '+r+' แต้มฝึกฝน '+F(xp)+' หินกลาง '+sm+up);close()}})}
 const costOf=(c,a)=>Math.max(1,Math.round(a[1]*(100-DISC[rk(c)])/100));
 function shopMenu(n){const c=CSM[n.cs];if(!c||needGuest(c))return;const C=stock(c),o=norm(),k=rk(c);
  const it=Object.keys(C).filter(t=>C[t].length).map(t=>({t:'หมวด'+CATN[t]+' '+C[t].length+' อย่าง',cat:t}));it.push({t:'ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง',bf:1},{t:'ปิด',cl:1});
  menu('คลังสมบัติ'+c.n+' แต้มสำนัก '+F(o.pt[c.id])+(DISC[k]?' ลดราคาร้อยละ '+DISC[k]:''),it,{ent:x=>{if(x.cl)return close();if(x.bf)return benefitMenu(()=>shopMenu(n));catMenu(n,c,x.cat)}})}
 function catMenu(n,c,cat){const C=stock(c),L=C[cat]||[],k=rk(c);
  const it=L.map(a=>{const lv=(typeof LV!=='undefined'&&LV[a[0]])||0;return{t:I[a[0]].n+' ราคา '+F(costOf(c,a))+' แต้มสำนัก'+(a[2]>k?' ต้องเป็น'+RK[a[2]][1]+'ขึ้นไป':'')+(lv>step()?' (ต้องถึง'+RN(lv)+')':''),a}});it.push({t:'กลับ',bk:1});
  menu('หมวด'+CATN[cat]+' '+c.n+' มีแต้มสำนัก '+F(norm().pt[c.id]),it,{ent:x=>{if(x.bk)return shopMenu(n);const a=x.a,q=norm(),cost=costOf(c,a);
   if(rk(c)<a[2])return say('ต้องเป็น'+RK[a[2]][1]+'ของ'+c.n+'ก่อน');if(q.pt[c.id]<cost)return say('แต้มสำนักไม่พอ ต้องมี '+F(cost)+' มี '+F(q.pt[c.id]));
   if(a[0]==='ps_move'&&!S.ps)return say('ป้ายย้ายสำนักใช้ได้เฉพาะคนที่มีสำนักส่วนตัว');if(a[0]==='ps_move'&&cnt('ps_move')>0)return say('เจ้ามีป้ายย้ายสำนักอยู่แล้ว');if(!lvCan(a[0]))return;
   conf('แลก'+I[a[0]].n+' 1 ชิ้น ด้วยแต้มสำนัก '+F(cost),()=>{const q2=norm(),c2=costOf(c,a);if(q2.pt[c.id]<c2||rk(c)<a[2])return say('แต้มหรือตำแหน่งไม่พอ');q2.pt[c.id]-=c2;add(a[0],1,'cctb,'+c.id+','+a[0]);sv();sfx('buy');say('ได้รับ'+I[a[0]].n+'แล้ว แต้มสำนักเหลือ '+F(q2.pt[c.id]));close()})}})}
 function medMenu(n){const c=CSM[n.cs];if(!c||needGuest(c))return;const o=norm(),d=dayKey();if(o.md[c.id]===d)return say('วันนี้เจ้านั่งสมาธิที่'+c.med+'แล้ว พรุ่งนี้มาใหม่');
  const k=rk(c),f=(.02+k*.005)*(epHas('md')?1.2:1),xp=rwXp(f);
  conf('นั่งสมาธิที่'+c.med+' วันละครั้ง ได้แต้มฝึกฝน '+F(xp)+' (ตำแหน่งสูงขึ้นได้มากขึ้น)',()=>{const q=norm();if(q.md[c.id]===dayKey())return say('วันนี้นั่งสมาธิแล้ว');q.md[c.id]=dayKey();xpg('cmd,'+Math.round(f*100000)+','+step()+','+q.md[c.id]+','+c.id,()=>{S.exp+=xp});bump('md');sv();sfx('levelup');say('นั่งสมาธิที่'+c.med+'แล้ว ได้แต้มฝึกฝน '+F(xp));close()})}
 function libMenu(n){const c=CSM[n.cs];if(!c)return say('ไม่พบสำนัก');menu('หอคัมภีร์'+c.n,c.lore.map(t=>({t})).concat([{t:'ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง',bf:1},{t:'ปิด',cl:1}]),{ent:x=>{if(x.cl)return close();if(x.bf)return benefitMenu(()=>libMenu(n));say(x.t)}})}
 /* ----- พระราชวังศักดิ์สิทธิ์ ----- */
 const pstock=()=>{const C={pill:[],arm:[],acc:[],rare:[]},a9=(cat,id,cost,t)=>{if(has(id)&&!C[cat].some(a=>a[0]===id))C[cat].push([id,Math.max(1,Math.round(cost)),t])};
  for(let t=2;t<=5;t++){['head','neck','ring','wrist','belt','feet'].forEach(s=>a9('acc','nlac'+s+t,[0,0,20,40,80,160][t],t-1));a9('arm','nlas'+t,[0,0,25,50,100,200][t],t-1);a9('pill','nlhp'+t,[0,0,4,8,15,30][t],t-1);a9('pill','nlqp'+t,[0,0,4,8,15,30][t],t-1);
   zonesOfTier(t).slice(-2).forEach(z=>a9('pill','nlpx'+z,[0,0,15,30,60,120][t],t-1))}
  a9('pill','pill_xp9',40,1);a9('pill','pill_hp9',20,1);a9('rare','king_core',200,2);a9('rare','lion_core',300,3);a9('rare','bsnake_pearl',300,3);a9('rare','m_voidink',30,1);a9('rare','m_nightpearl',25,1);a9('rare','ps_move',500,2);return C};
 const pcost=a=>Math.max(1,Math.round(a[1]*(100-3*titleOf())/100));
 const TRIB=[['nlcore8',3,4],['nlcore9',3,10],['nlcore10',3,25],['nlp_nlb60',1,40],['nlp_nlm60',10,12]];
 function dspMenu(){const o=norm(),d=o.dsp;
  const it=[{t:'ตอนนี้แสดงกับชื่อว่า '+(titleStr()||'ไม่มี'),i:1},{t:(d.t?'ปิด':'เปิด')+'การแสดงยศราชสำนัก',tg:1},{t:'เลือกตำแหน่งสำนักที่แสดง (ตอนนี้ '+(d.s==='auto'?'อัตโนมัติ ตำแหน่งสูงสุด':d.s?CSM[d.s].n:'ไม่แสดง')+')',ss:1},{t:'เลือกฉายาที่แสดง (ตอนนี้ '+(d.e==='auto'?'อัตโนมัติ':d.e?EPM[d.e][1]:'ไม่แสดง')+')',se:1},{t:'กลับ',bk:1}];
  menu('ตั้งค่าสิ่งที่แสดงกับชื่อ',it,{ent:x=>{const q=norm().dsp;if(x.i)return say(x.t);if(x.bk)return palReg();
   if(x.tg){q.t=q.t?0:1;sv();return dspMenu()}
   if(x.ss)return menu('ตำแหน่งสำนักที่แสดง',[{t:'อัตโนมัติ แสดงตำแหน่งที่สูงที่สุด',v:'auto'},{t:'ไม่แสดง',v:''}].concat(guests().map(c=>({t:RK[rk(c)][1]+c.n,v:c.id}))),{ent:y=>{norm().dsp.s=y.v;sv();dspMenu()}});
   if(x.se){const L=epList();return menu('ฉายาที่แสดง มีแล้ว '+L.length+' ฉายา',[{t:'อัตโนมัติ แสดงฉายาที่ได้ล่าสุด',v:'auto'},{t:'ไม่แสดง',v:''}].concat(L.map(e=>({t:e[1]+' ผล '+e[4],v:e[0]}))),{ent:y=>{norm().dsp.e=y.v;sv();dspMenu()}})}}})}
 function palReg(n){const o=norm(),t=titleOf(),s=sumRep(),d=dayKey(),it=[],nx=TT[t+1];
  it.push({t:'ขุนนางทะเบียนยศกล่าว ชื่อเสียงรวมจากสำนักใหญ่ทุกสำนักของเจ้า '+F(s)+' ยศ '+(TT[t][1]||'ยังไม่มียศ')+(nx?' ยศถัดไป '+nx[1]+' ต้องมีชื่อเสียงรวม '+F(nx[0])+(nx[2]?' ขั้นพลัง'+RN(nx[2]):'')+(nx[3]?' และเสริมศิลาผนึกรวม '+nx[3]+' ครั้ง (ตอนนี้ '+o.c.sl+')':''):' เป็นยศสูงสุดแล้ว'),i:1});
  it.push({t:t?'รับเบี้ยหวัดยศประจำวัน หินกลาง '+(30*t)+' หินสูง '+t+(o.st===d?' (วันนี้รับแล้ว)':''):'ต้องมียศก่อนจึงรับเบี้ยหวัดได้',st:1},{t:'แต้มราชสำนักของเจ้า '+F(o.pp)+' ได้จากถวายบรรณาการและเสริมศิลาผนึก',i:1});
  it.push({t:'ตั้งค่าตำแหน่ง ยศ และฉายาที่แสดงกับชื่อ',ds:1},{t:'ดูฉายาของเจ้า มี '+epList().length+' จาก '+EP.length+' ฉายา',ep:1},{t:'ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง',bf:1},{t:'ปิด',cl:1});
  menu('ทะเบียนยศราชสำนัก',it,{ent:x=>{if(x.cl)return close();if(x.i)return say(x.t);if(x.ds)return dspMenu();if(x.bf)return benefitMenu(()=>palReg(n));
   if(x.ep){const q=norm();return menu('ฉายาทั้งหมด',EP.map(e=>({t:(epHas(e[0])?'ได้แล้ว ':'ยังไม่ได้ ')+e[1]+(e[0]==='g4'?'':' ทำแล้ว '+q.c[e[2]]+' จาก '+e[3])+' ผล '+e[4]})).concat([{t:'กลับ',bk:1}]),{ent:y=>{if(y.bk)return palReg(n);say(y.t)}})}
   const q=norm(),t2=titleOf();if(!t2)return say('ยังไม่มียศ สร้างชื่อเสียงกับสำนักใหญ่ก่อน');if(q.st===dayKey())return say('วันนี้รับเบี้ยหวัดแล้ว');
   q.st=dayKey();mny('ttp,'+t2+','+q.st,()=>{S.sm=(S.sm||0)+30*t2;S.sh=(S.sh||0)+t2});sv();sfx('buy');say('รับเบี้ยหวัดยศ'+TT[t2][1]+' หินกลาง '+(30*t2)+' หินสูง '+t2);close()}})}
 const PCAT={pill:'โอสถ',arm:'ชุดเกราะ',acc:'เครื่องประดับ',rare:'ของหายาก'};
 function palTreas(n){const C=pstock(),o=norm(),t=titleOf();const it=Object.keys(C).filter(k=>C[k].length).map(k=>({t:'หมวด'+PCAT[k]+' '+C[k].length+' อย่าง',cat:k}));it.push({t:'ปิด',cl:1});
  menu('หอสมบัติราชวงศ์ แต้มราชสำนัก '+F(o.pp)+' ยศ '+(TT[t][1]||'ยังไม่มียศ')+(t?' ลดราคาร้อยละ '+3*t:''),it,{ent:x=>{if(x.cl)return close();palCat(n,x.cat)}})}
 function palCat(n,cat){const L=pstock()[cat]||[],t=titleOf();
  const it=L.map(a=>{const lv=(typeof LV!=='undefined'&&LV[a[0]])||0;return{t:I[a[0]].n+' ราคา '+F(pcost(a))+' แต้มราชสำนัก'+(a[2]>t?' ต้องมียศ'+TT[a[2]][1]+'ขึ้นไป':'')+(lv>step()?' (ต้องถึง'+RN(lv)+')':''),a}});it.push({t:'กลับ',bk:1});
  menu('หมวด'+PCAT[cat]+' หอสมบัติราชวงศ์ มีแต้มราชสำนัก '+F(norm().pp),it,{ent:x=>{if(x.bk)return palTreas(n);const a=x.a,q=norm(),cost=pcost(a);if(titleOf()<a[2])return say('ต้องมียศ'+TT[a[2]][1]+'ขึ้นไป');if(q.pp<cost)return say('แต้มราชสำนักไม่พอ ต้องมี '+F(cost)+' มี '+F(q.pp));
   if(a[0]==='ps_move'&&!S.ps)return say('ป้ายย้ายสำนักใช้ได้เฉพาะคนที่มีสำนักส่วนตัว');if(a[0]==='ps_move'&&cnt('ps_move')>0)return say('เจ้ามีป้ายย้ายสำนักอยู่แล้ว');if(!lvCan(a[0]))return;
   conf('แลก'+I[a[0]].n+' ด้วยแต้มราชสำนัก '+F(cost),()=>{const q2=norm(),c2=pcost(a);if(q2.pp<c2||titleOf()<a[2])return say('แต้มหรือยศไม่พอ');q2.pp-=c2;add(a[0],1,'pctb,'+a[0]);sv();sfx('buy');say('ได้รับ'+I[a[0]].n+' แต้มราชสำนักเหลือ '+F(q2.pp));close()})}})}
 function palTrib(n){const mul=epHas('tr')?1.2:1,it=TRIB.filter(a=>has(a[0])).map(a=>({t:'ถวาย'+I[a[0]].n+' '+a[1]+' ชิ้น ได้แต้มราชสำนัก '+Math.round(a[2]*mul)+' (มี '+cnt(a[0])+')',a}));it.push({t:'ปิด',cl:1});
  menu('ลานถวายบรรณาการ',it,{ent:x=>{if(x.cl)return close();const a=x.a;if(cnt(a[0])<a[1])return say('ของไม่พอ ต้องมี'+I[a[0]].n+' '+a[1]+' ชิ้น');remN(a[0],a[1],'ptrb,'+a[0]+','+a[1]);const q=norm(),g=Math.round(a[2]*(epHas('tr')?1.2:1));q.pp=Math.min(1e9,q.pp+g);bump('tr');sv();sfx('buy');say('ถวายบรรณาการแล้ว ได้แต้มราชสำนัก '+g+' รวม '+F(q.pp))}})}
 /* ----- แดนศักดิ์สิทธิ์ ----- */
 function spring(n){const o=norm();if(o.sp===dayKey())return say('วันนี้เจ้าอาบธารเทพแล้ว ธารเทพให้พรวันละครั้ง');const xp=rwXp(.03*(epHas('sp')?1.5:1));
  conf('อาบธารเทพ ฟื้นเลือดและปราณเต็ม ได้แต้มฝึกฝน '+F(xp)+' วันละครั้ง',()=>{const q=norm();if(q.sp===dayKey())return;q.sp=dayKey();try{S.hp=mhp();S.qi=mqi()}catch(e){}xpg('csp,'+(epHas('sp')?1:0)+','+step()+','+q.sp,()=>{S.exp+=xp});bump('sp');sv();sfx('levelup');say('น้ำจากฟ้าไหลผ่านร่าง เลือดและปราณเต็ม ได้แต้มฝึกฝน '+F(xp));close()})}
 const herbsHave=()=>S.inv.filter(a=>/^nlh\d\d$/.test(a.id)&&I[a.id]&&a.q>0);
 function altar(n){const o=norm();if(o.al===dayKey())return say('วันนี้เจ้าถวายเครื่องบูชาแล้ว');const L=herbsHave(),g=epHas('al')?45:30;if(!L.length)return say('ต้องใช้สมุนไพรประจำถิ่นของดินแดนใจกลาง 2 ชิ้น เจ้ายังไม่มี');
  menu('แท่นบูชาเซียน ถวายสมุนไพรประจำถิ่น 2 ชิ้น วันละครั้ง',L.map(a=>({t:I[a.id].n+' มี '+a.q,id:a.id})).concat([{t:'ปิด',cl:1}]),{ent:x=>{if(x.cl)return close();if(cnt(x.id)<2)return say('ต้องมีอย่างน้อย 2 ชิ้น');
   const q=norm();if(q.al===dayKey())return say('วันนี้ถวายแล้ว');remN(x.id,2,'altr,'+x.id+','+dayKey());q.al=dayKey();const G=guests(),g2=epHas('al')?45:30;G.forEach(c=>gainRep(c,g2));bump('al');sv();sfx('open');say('ถวาย'+I[x.id].n+'แล้ว'+(G.length?' ได้ชื่อเสียง '+g2+' กับ'+G.map(c=>c.n).join(' '):' ได้บุญ'));close()}})}
 /* ----- ดินแดนปิดผนึก: ศิลาผนึก 4 ทิศ ----- */
 const SLN=['ศิลาผนึกทิศเหนือ','ศิลาผนึกทิศตะวันออก','ศิลาผนึกทิศใต้','ศิลาผนึกทิศตะวันตก'];
 function seal(n){const o=norm(),d=dayKey();if(o.sl.d!==d)o.sl={d,i:[]};const i=n.si|0;if(o.sl.i.includes(i))return say(SLN[i]+' เจ้าเสริมแล้ววันนี้ เสริมแล้ว '+o.sl.i.length+' จาก 4 ศิลา');
  if(!has('nlcore10'))return say('ศิลาผนึกยังรับแก่นอสูรไม่ได้');if(cnt('nlcore10')<2)return say('ต้องใช้'+I.nlcore10.n+' 2 ชิ้น ถ่ายปราณเข้าศิลาผนึก มี '+cnt('nlcore10'));const pg=epHas('sl')?22:15;
  conf('ใช้'+I.nlcore10.n+' 2 ชิ้น เสริม'+SLN[i]+' ได้แต้มราชสำนัก '+pg+' ชื่อเสียง 20 กับทุกสำนักที่เป็นผู้รับเชิญ และหินสูง 2',()=>{const q=norm();if(q.sl.d!==dayKey())q.sl={d:dayKey(),i:[]};if(q.sl.i.includes(i)||cnt('nlcore10')<2)return;
   remN('nlcore10',2,'seal,'+q.sl.d);q.sl.i.push(i);q.pp=Math.min(1e9,q.pp+(epHas('sl')?22:15));guests().forEach(c=>gainRep(c,20));mny('seal,'+q.sl.d,()=>{S.sh=(S.sh||0)+2});bump('sl');sv();sfx('levelup');say('เสริม'+SLN[i]+'แล้ว วันนี้ '+q.sl.i.length+' จาก 4 ศิลา รวมทั้งหมด '+q.c.sl+' ครั้ง');close()})}
 /* ----- ร้านโอสถประจำถิ่นในแผนที่ป่า: ขายโอสถดินแดนใจกลางที่ตรงกับระดับของถิ่น (เดิมขายโอสถทวีปรอบนอกซึ่งใช้ไม่ได้จริงในขั้นสูง) ----- */
 const MJ=(typeof MAJOR!=='undefined'&&Array.isArray(MAJOR))?MAJOR:['หลอมรวมลมปราณ','สร้างรากฐาน','แก่นทองคำ','วิญญาณแรกเริ่ม','เทพแปลงกาย','หลอมความว่างเปล่า'];
 const wildShop=p=>{const tz=Math.max(0,Math.min(5,Math.floor((p.min-4)/10))),L=[];[tz,tz-1].forEach(t=>{if(t>=0)['nlhp'+t,'nlqp'+t].forEach(id=>{if(has(id))L.push(id)})});return{key:'nlz_'+p.id,tier:Math.max(0,Math.min(5,Math.floor(p.min/10))),list:L}};
 function fixWild(){let n=0;try{if(typeof SH9==='undefined'||typeof shop9!=='function')return 0;(NL.P||[]).forEach(p=>{if(p.city)return;const w=wildShop(p);if(w.list.length<2)return;
   if(!SH9[w.key])SH9[w.key]={tier:w.tier,list:w.list,lab:'ประจำถิ่น ระดับ'+MJ[w.tier]};const t='nls_'+w.key;if(!NPC7[t]){NPC7[t]=x=>shop9(x,w.key);try{VD['npc_'+t]=.5;NPCDO[t]='ซื้อโอสถประจำถิ่น'}catch(e){}}
   W.forEach(q=>{if(q.z===p.id&&typeof q.npc==='string'&&/^nls_herb/.test(q.npc)){q.npc=t;q.n='ร้านโอสถประจำถิ่น'+p.n+' (สินค้าระดับ'+MJ[w.tier]+')';n++}})})}catch(e){err('ร้านประจำถิ่น',e)}return n}
 const wildBad=()=>{const o=[];try{(NL.P||[]).forEach(p=>{if(p.city)return;const w=wildShop(p);if(w.list.length<2)return;if(W.some(q=>q.z===p.id&&typeof q.npc==='string'&&/^nls_herb/.test(q.npc)))o.push(p.n);if(!W.some(q=>q.z===p.id&&q.npc==='nls_'+w.key))o.push(p.n+' ไม่มีร้านโอสถ')})}catch(e){o.push('ตรวจไม่สำเร็จ')}return o};
 /* ----- วาง NPC ----- */
 const PT=(z,i,dy)=>{const p=NL.PM[z];return [p.r[0]+100+i*10,p.r[1]+1000+(dy||-24)]};
 const put=(o)=>{if(W.some(w=>w.z===o.z&&w.n===o.n))return;try{if(typeof pushNpc9==='function'){pushNpc9(o);return}}catch(e){}W.push(o)};
 function build(){let n=mkRooms();
  CS.forEach(c=>{if(!NL.PM[c.z])return;[['cshead',c.hd+' (เป็นผู้รับเชิญ ดูตำแหน่ง รับเบี้ยหวัด)'],['cstask','หอภารกิจ'+c.n+' (ภารกิจประจำวัน)'],['csshop','คลังสมบัติ'+c.n+' (แลกของด้วยแต้มสำนัก)'],['csmed',c.med+' (นั่งสมาธิวันละครั้ง)'],['cslib','หอคัมภีร์'+c.n+' (เรื่องของสำนัก)']].forEach((a,i)=>{if(W.some(w=>(w.hz||w.z)===c.z&&w.npc===a[0]))return;const R0=rmOf(c.z,a[0]);const p=R0?[R0.X+14,R0.Y+5]:PT(c.z,i);put({z:R0?R0.id:c.z,hz:c.z,n:a[1],x:p[0],y:p[1],npc:a[0],cs:c.id,cs100:1});n++})});
  if(NL.PM.nlc_palace)(mkRooms(),[['palreg','ขุนนางทะเบียนยศราชสำนัก (ดูยศ รับเบี้ยหวัด เลือกสิ่งที่แสดงกับชื่อ)'],['paltreas','หอสมบัติราชวงศ์ (แลกของด้วยแต้มราชสำนัก)'],['paltrib','ลานถวายบรรณาการ (ถวายแก่นอสูรรับแต้มราชสำนัก)']]).forEach((a,i)=>{if(W.some(w=>(w.hz||w.z)==='nlc_palace'&&w.npc===a[0]))return;const R0=rmOf('nlc_palace',a[0]);const p=R0?[R0.X+20,R0.Y+5]:PT('nlc_palace',i);put({z:R0?R0.id:'nlc_palace',hz:'nlc_palace',n:a[1],x:p[0],y:p[1],npc:a[0],cs100:1});n++});
  if(NL.PM.nlc_holy)[['hlspring','ธารเทพ (อาบรับพรวันละครั้ง)'],['hlaltar','แท่นบูชาเซียนองค์สุดท้าย (ถวายสมุนไพรวันละครั้ง)']].forEach((a,i)=>{const p=PT('nlc_holy',i);if(!W.some(w=>w.z==='nlc_holy'&&w.npc===a[0])){put({z:'nlc_holy',n:a[1],x:p[0],y:p[1],npc:a[0],cs100:1});n++}});
  const sp=NL.PM.nl60;if(sp){const X=sp.r[0],Y=sp.r[1],P4=[[1000,300],[1700,1000],[1000,1700],[300,1000]];P4.forEach((q,i)=>{if(!W.some(w=>w.z==='nl60'&&w.npc==='csseal'+i&&w.si===i)){put({z:'nl60',n:SLN[i]+' (เสริมผนึกวันละครั้ง)',x:X+q[0],y:Y+q[1],npc:'csseal'+i,si:i,cs100:1});n++}/* รอบ 154: ชนิดคนแยกตามทิศ csseal0-3 กฎหมวด 7 ห้ามชนิดเดียวกันซ้ำในเขต */})}
  CSE.built+=n;return n}

 /* ----- รอบ 103: ผู้ยิ่งใหญ่ประจำสถานที่ ขั้นหลอมความว่างเปล่า (ดินแดนใจกลางแข็งแกร่งกว่าทวีปรอบนอกมาก) ----- */
 const GR=[{k:'palking',z:'nlc_palace',i:3,n:'จูเชว่ผู้ปกครองดาว บนบัลลังก์วิหคชาด (เข้าเฝ้า)',ms:61,
   lore:['จูเชว่ผู้ปกครองดาวก้าวพ้นหลอมความว่างเปล่าไปถึงขั้นรวมกายาแล้ว แข็งแกร่งที่สุดบนดาวดวงนี้ ผู้ฝึกตนที่ไปถึงขั้นนั้นบนดาวนี้มีไม่ถึงมือเดียว','แคว้นจูเชว่เป็นแคว้นบำเพ็ญระดับหก ไม่ยอมให้มีแคว้นระดับหกอื่นบนดาวนี้ สำนักใหญ่ทั้งห้าจึงสวามิภักดิ์','องครักษ์ในวังทุกคนอยู่ขั้นเทพแปลงกายขึ้นไป ขุนนางชั้นกงขึ้นไปต้องเป็นผู้ฝึกตนขั้นหลอมความว่างเปล่า','ผู้มียศท่านโหวขึ้นไปเข้าเฝ้ารับพระราชทานพรได้วันละครั้ง']},
  {k:'hlguard',z:'nlc_holy',i:2,n:'ผู้พิทักษ์ธารเทพ ผู้เฒ่าชิงหยวน (ฟังเรื่องแดนศักดิ์สิทธิ์)',ms:60,
   lore:['ผู้เฒ่าชิงหยวนอยู่ขั้นรวมกายาขั้นต้น เหนือหลอมความว่างเปล่า เฝ้าธารเทพมาหลายพันปี ใครก่อเหตุในแดนนี้ไม่มีโอกาสได้ออกไป','ธารเทพไหลมาจากรอยที่เซียนองค์สุดท้ายเหาะผ่านฟ้า ปราณในน้ำบริสุทธิ์จนชำระร่างผู้ฝึกตนขั้นสูงได้','แดนนี้เปิดให้เฉพาะผู้ถึงขั้นหลอมความว่างเปล่า เพราะปราณที่นี่หนาเกินกว่าผู้ขั้นต่ำจะรับไหว','อาบธารวันละครั้งที่ธารเทพ ถวายสมุนไพรประจำถิ่นที่แท่นบูชา ได้ชื่อเสียงกับทุกสำนักที่เป็นผู้รับเชิญ']},
  {k:'slcamp',z:'nl60',i:0,n:'ค่ายผู้เฝ้าผนึก แม่ทัพเฝ้าผนึกหลี่ซวน (ฟังเรื่องผนึก)',ms:57,
   lore:['แม่ทัพหลี่ซวนอยู่ขั้นหลอมความว่างเปล่าขั้น 8 นำทัพเฝ้าผนึกตามคำสั่งพระราชวัง','เทพมารโบราณใต้ผนึกแข็งแกร่งเท่าผู้ฝึกตนขั้นหลอมความว่างเปล่า ถูกผนึกไว้หมื่นปี ทหารมารศิลาที่ตื่นขึ้นก็อยู่ขั้นหลอมความว่างเปล่าเช่นกัน','ศิลาผนึกอยู่สี่ทิศรอบเทพมาร ใช้แก่นอสูรขั้นที่ 10 สองชิ้นถ่ายปราณเข้าศิลาได้วันละครั้งต่อศิลา','ผู้เสริมผนึกได้แต้มราชสำนัก ชื่อเสียงกับทุกสำนัก และหินสูง เสริมรวม 20 ครั้งปลดยศท่านกง 100 ครั้งปลดยศอ๋อง']}];
 const GRM={};GR.forEach(g=>GRM[g.k]=g);
 function grMenu(n){const g=GRM[n.npc];if(!g)return say('ไม่พบผู้นี้');const o=norm(),it=[{t:g.n.replace(/ \(.*\)$/,'')+' อยู่ขั้น'+RNX(g.ms)+' เจ้าอยู่ขั้น'+RN(step()),i:1}].concat(g.lore.map(t=>({t,i:1})));
  if(g.k==='palking'){const t=titleOf();it.push({t:t>=5?'เข้าเฝ้ารับพระราชทานพร วันละครั้ง ได้แต้มฝึกฝนและหินสูง 5'+(o.au===dayKey()?' (วันนี้เข้าเฝ้าแล้ว)':''):'ต้องมียศท่านโหวขึ้นไปจึงเข้าเฝ้ารับพระราชทานพรได้ ตอนนี้ยศ '+(TT[t][1]||'ยังไม่มียศ'),au:1})}
  if(g.k==='slcamp'){const d=o.sl.d===dayKey()?o.sl.i.length:0;it.push({t:'วันนี้เจ้าเสริมศิลาผนึกแล้ว '+d+' จาก 4 ศิลา เสริมรวมทั้งหมด '+o.c.sl+' ครั้ง',i:1})}
  it.push({t:'ขอประลองฝีมือ (ไม่เอาชีวิต)',sp:1},{t:'ท้าศึกเดิมพันเงิน',bt:1},{t:'ปิด',cl:1});/* รอบ 111: ผู้ยิ่งใหญ่ประลองได้ ผู้ปกครองดาวรับคำท้าเฉพาะผู้มียศท่านโหวขึ้นไป */
  menu(g.n.replace(/ \(.*\)$/,''),it,{ent:x=>{if(x.cl)return close();if(x.i)return say(x.t);
   if(x.sp||x.bt){if(g.k==='palking'&&titleOf()<5)return say('ผู้มียศต่ำกว่าท่านโหวขอประลองกับผู้ปกครองดาวไม่ได้');return typeof duel106==='function'?(x.sp?duel106(n):betMenu106(n)):say('ตอนนี้ยังประลองไม่ได้')}
   if(x.au){const q=norm(),t=titleOf();if(t<5)return say('ต้องมียศท่านโหวขึ้นไป');if(q.au===dayKey())return say('วันนี้เจ้าเข้าเฝ้าแล้ว');q.au=dayKey();const xp=rwXp(.04);xpg('audx,'+step()+','+q.au,()=>{S.exp+=xp});mny('aud,'+q.au,()=>{S.sh=(S.sh||0)+5});sv();sfx('levelup');say('จูเชว่ผู้ปกครองดาวพระราชทานพร ได้แต้มฝึกฝน '+F(xp)+' และหินสูง 5');return close()}}})}
 GR.forEach(g=>{NPC7[g.k]=grMenu;try{NPCDO[g.k]='ฟังเรื่องของสถานที่และผู้ยิ่งใหญ่ที่นี่';if(VD['npc_'+g.k]==null)VD['npc_'+g.k]=.5}catch(e){}});
 const build2=()=>{let n=buildLords();GR.forEach(g=>{if(!NL.PM[g.z])return;if(!W.some(w=>(w.hz||w.z)===g.z&&w.npc===g.k)){const R0=rmOf(g.z,g.k);const p=R0?[R0.X+20,R0.Y+4]:PT(g.z,g.i,g.z==='nl60'?-40:-24);put({z:R0?R0.id:g.z,hz:g.z,n:g.n,x:p[0],y:p[1],npc:g.k,cs100:1});n++}});return n+buildEld()};
 /* ----- รอบ 103: คู่มือทุกระบบใหม่ (เมนูคู่มือ กด U) ----- */
 const GDN=[
  ['สำนักใหญ่ทวีปจูเชว่: ไปยังไงและเป็นผู้รับเชิญ',['สำนักใหญ่ 5 สำนักอยู่แถวใต้สุดของทวีปจูเชว่ ในดินแดนใจกลาง ไปได้ด้วยเรือเหาะเท่านั้น วางเรือ เข้าห้องบังคับ แล้วเลือกเดินทางไกลไปที่สำนัก','สำนักเมฆฟ้า ขั้น 16 ขึ้นไป หุบเขาโอสถพันปี ขั้น 18 สำนักหลอมศาสตราอัคนีพิภพ ขั้น 22 สำนักหมื่นอสูร ขั้น 26 สำนักเลือดมารนิรันดร์ ขั้น 30','ถึงสำนักแล้วกด M เลือกเจ้าสำนัก แล้ว Shift N เดินไป กด Enter คุย เลือก ขอเป็นผู้รับเชิญ แล้วกด Enter ยืนยัน','เป็นผู้รับเชิญได้หลายสำนักพร้อมกัน ไม่ต้องออกจากสำนักเดิมในทวีปรอบนอก ยกเว้นสำนักเมฆฟ้ากับสำนักเลือดมารเป็นศัตรูกัน เป็นได้ฝั่งเดียว','เจ้าสำนักทุกคนอยู่ขั้นหลอมความว่างเปล่า เมฆฟ้า ขั้น 8 หุบเขาโอสถ ขั้น 5 อัคนีพิภพ ขั้น 6 หมื่นอสูร ขั้น 7 เลือดมาร ขั้น 9']],
  ['สำนักใหญ่: ตำแหน่งผู้รับเชิญ 8 ขั้น',['ตำแหน่งได้จากชื่อเสียงของสำนักนั้น และต้องมีขั้นพลังถึง','ผู้มาเยือน ผู้รับเชิญขึ้นทะเบียน ชื่อเสียง 200 ผู้รับเชิญ 1,000 ผู้รับเชิญชั้นใน 3,000 ต้องถึงแก่นทองคำ ผู้อาวุโสรับเชิญ 8,000 ต้องถึงวิญญาณแรกเริ่ม ผู้อาวุโสรับเชิญหัวหน้า 20,000 ต้องถึงเทพแปลงกาย ผู้อาวุโสสูงสุดรับเชิญ 50,000 ต้องถึงหลอมความว่างเปล่า','ตำแหน่งสูงขึ้น รางวัลภารกิจเพิ่มขั้นละร้อยละ 10 นั่งสมาธิได้มากขึ้น แลกของระดับสูงขึ้น','ผู้รับเชิญชั้นในได้ภารกิจวันละ 4 ข้อ ผู้อาวุโสรับเชิญหัวหน้าขึ้นไปได้ 5 ข้อ','ผู้อาวุโสรับเชิญขึ้นไปลดราคาคลังสมบัติร้อยละ 5 ถึง 25 และรับเบี้ยหวัดสำนักได้ทุกวันที่เจ้าสำนัก','ดูตำแหน่งของตัวเองและขั้นต่อไปได้ที่เจ้าสำนัก หรือเมนู ตำแหน่ง ยศ และฉายาทำอะไรได้บ้าง']],
  ['สำนักใหญ่: สำนักเคารพฝีมือ และบรรพชนผู้รับเชิญ',['ผู้รับเชิญที่ขั้นพลังสูงได้ตำแหน่งทันทีโดยไม่ต้องรอชื่อเสียง เทียบกับขั้นของเจ้าสำนัก','ต่ำกว่าเจ้าสำนักไม่เกิน 8 ขั้น ได้ผู้อาวุโสรับเชิญ ไม่เกิน 4 ขั้น ได้ผู้อาวุโสรับเชิญหัวหน้า เท่าเจ้าสำนัก ได้ผู้อาวุโสสูงสุดรับเชิญ','ขั้นพลังเกินเจ้าสำนัก ได้บรรพชนผู้รับเชิญ เจ้าสำนักลุกขึ้นคำนับ รางวัลภารกิจเพิ่มร้อยละ 70 ภารกิจวันละ 5 ข้อ ลดราคาคลังสมบัติร้อยละ 25 เบี้ยหวัดวันละหินกลาง 600 หินสูง 20 แลกของทุกชิ้นได้','ต้องเป็นผู้รับเชิญของสำนักนั้นก่อน ตำแหน่งจากขั้นพลังจึงมีผล ระบบใช้ตำแหน่งที่สูงกว่าระหว่างชื่อเสียงกับขั้นพลังเสมอ']],
  ['สำนักใหญ่: หอภารกิจ นั่งสมาธิ และหอคัมภีร์',['หอภารกิจมีภารกิจใหม่ทุกวัน 3 ถึง 5 ข้อตามตำแหน่ง แต่ละข้อให้นำของมาส่ง เช่นแก่นอสูร ชิ้นส่วนอสูร สมุนไพรประจำถิ่น แร่ทองวิญญาณ ชิ้นส่วนบอส ของที่ต้องใช้ปรับตามขั้นพลังของเจ้า','กด Enter ที่ภารกิจที่ของครบ ได้ชื่อเสียง แต้มสำนัก แต้มฝึกฝน และหินกลาง ส่งซ้ำในวันเดียวกันไม่ได้','ลานนั่งสมาธิของแต่ละสำนักนั่งได้วันละครั้ง ได้แต้มฝึกฝนตามตำแหน่ง','หอคัมภีร์เล่าประวัติและความถนัดของสำนัก']],
  ['สำนักใหญ่: คลังสมบัติสำนัก',['คลังสมบัติแบ่งหมวด โอสถ ศาสตรา ชุดเกราะ เครื่องประดับ วัตถุดิบและของใช้ ของหายาก จ่ายด้วยแต้มสำนักของสำนักนั้น','เมฆฟ้าถนัดกระบี่ ดาบ ทวน หุบเขาโอสถถนัดโอสถทุกระดับและโอสถหญ้าประจำถิ่น อัคนีพิภพถนัดค้อน ขวาน ไม้เท้า ง้าว ชุดเกราะ หมื่นอสูรถนัดแหวนเก็บอสูรและแก่นอสูร เลือดมารถนัดของต้องห้ามและแก่นวิญญาณบอส','ของระดับ 1 ถึง 5 ต้องมีตำแหน่งถึงระดับนั้น และต้องมีขั้นพลังถึงตามที่ของชิ้นนั้นบอกไว้','ของหายากมีป้ายย้ายสำนักและวัตถุดิบที่ใช้อัปเกรดสำนักส่วนตัว']],
  ['พระราชวังศักดิ์สิทธิ์จูเชว่: ยศ เบี้ยหวัด และการเข้าเฝ้า',['พระราชวังอยู่แถวใต้สุดของทวีปจูเชว่ ขั้น 28 ขึ้นไป ไปด้วยเรือเหาะ','ชื่อเสียงรวมจากทุกสำนักใหญ่ทำให้ได้ยศ 7 ขั้น ผู้มีเกียรติแห่งจูเชว่ 1,000 ขุนนางชั้นหนาน 4,000 ขุนนางชั้นจื่อ 10,000 ขุนนางชั้นป๋อ 25,000 ท่านโหว 50,000 ท่านกง 100,000 อ๋องผู้พิทักษ์ดาว 200,000 ยศสูงต้องมีขั้นพลังถึงด้วย ท่านกงต้องเสริมศิลาผนึก 20 ครั้ง อ๋องต้อง 100 ครั้ง','ขุนนางทะเบียนยศให้เบี้ยหวัดทุกวัน หินกลาง 30 ถึง 210 หินสูง 1 ถึง 7 ตามยศ','ลานถวายบรรณาการรับแก่นอสูรขั้น 8 ถึง 10 และชิ้นส่วนอสูรดินแดนปิดผนึก ให้แต้มราชสำนัก','หอสมบัติราชวงศ์แลกเครื่องประดับ ชุดเกราะ โอสถ และของหายาก ด้วยแต้มราชสำนัก ยศสูงลดราคาขั้นละร้อยละ 3','ผู้มียศท่านโหวขึ้นไปเข้าเฝ้าจูเชว่ผู้ปกครองดาวรับพระราชทานพรได้วันละครั้ง']],
  ['ฉายา: ได้อย่างไรและให้ผลอะไร',['ฉายาได้จากการทำสิ่งเดิมซ้ำจนครบ ได้แล้วติดตัวตลอด ผลทำงานทันที','ผู้ผ่านร้อยภารกิจ ส่งภารกิจครบ 100 ครั้ง รางวัลภารกิจเพิ่มร้อยละ 5','ผู้บำเพ็ญไม่ขาดวัน นั่งสมาธิที่สำนักใหญ่ 60 ครั้ง แต้มฝึกฝนจากสมาธิเพิ่มร้อยละ 20','ผู้แสวงบุญธารเทพ อาบธารเทพ 30 ครั้ง แต้มฝึกฝนจากธารเพิ่มร้อยละ 50','ผู้มีบุญแห่งแท่นเซียน ถวายเครื่องบูชา 30 ครั้ง ได้ชื่อเสียง 45 แทน 30','ผู้ภักดีต่อราชสำนัก ถวายบรรณาการ 50 ครั้ง แต้มราชสำนักเพิ่มร้อยละ 20','ผู้พิทักษ์ผนึก เสริมศิลาผนึก 50 ครั้ง แต้มราชสำนัก 22 แทน 15','ผู้รับเชิญสี่สำนัก เป็นผู้รับเชิญชั้นในขึ้นไปพร้อมกัน 4 สำนัก รางวัลภารกิจเพิ่มอีกร้อยละ 5','ดูฉายาที่มีและความคืบหน้าได้ที่ขุนนางทะเบียนยศ']],
  ['ตำแหน่ง ยศ และฉายาที่แสดงกับชื่อ',['ยศ ตำแหน่งสำนัก และฉายา แสดงต่อท้ายชื่อเจ้าในรายชื่อผู้เล่นออนไลน์ กด Shift F1 และในแชทโลกกับแชทแผนที่','ตั้งค่าที่ขุนนางทะเบียนยศในพระราชวัง เลือก ตั้งค่าตำแหน่ง ยศ และฉายาที่แสดงกับชื่อ','เปิดหรือปิดการแสดงยศได้ เลือกสำนักที่จะแสดงตำแหน่งได้ หรือให้แสดงตำแหน่งสูงสุดอัตโนมัติ เลือกฉายาได้ หรือไม่แสดง']],
  ['แดนศักดิ์สิทธิ์ธารเทพ',['แดนศักดิ์สิทธิ์อยู่แถวใต้สุดของทวีปจูเชว่ ต้องถึงขั้นหลอมความว่างเปล่า ไปด้วยเรือเหาะ','ผู้พิทักษ์ธารเทพอยู่ขั้นรวมกายา เหนือหลอมความว่างเปล่า','ธารเทพ อาบได้วันละครั้ง เลือดและปราณเต็ม ได้แต้มฝึกฝน','แท่นบูชาเซียนองค์สุดท้าย ถวายสมุนไพรประจำถิ่นของดินแดนใจกลาง 2 ชิ้น วันละครั้ง ได้ชื่อเสียงกับทุกสำนักที่เป็นผู้รับเชิญ']],
  ['ดินแดนปิดผนึกเทพมารโบราณ',['ดินแดนปิดผนึกอยู่มุมใต้สุดทางตะวันออกของทวีปจูเชว่ ต้องถึงหลอมความว่างเปล่าขั้น 6 ไปด้วยเรือเหาะ','ทหารมารศิลาใต้ผนึกเต็มแดน อยู่ขั้นหลอมความว่างเปล่า เทพมารโบราณเป็นบอสกลางแดน ต้องรวมทีม','ค่ายผู้เฝ้าผนึกอยู่ใกล้ท่าเรือ คุยกับแม่ทัพหลี่ซวนเพื่อฟังเรื่องผนึกและดูว่าวันนี้เสริมไปกี่ศิลา','ศิลาผนึก 4 ทิศ อยู่ห่างกลางแดน 700 ก้าว กด M เลือกศิลา แล้ว Shift N เดินไป กด Enter ใช้แก่นอสูรขั้นที่ 10 สองชิ้น เสริมได้วันละครั้งต่อศิลา','เสริมผนึกได้แต้มราชสำนัก ชื่อเสียง 20 กับทุกสำนักที่เป็นผู้รับเชิญ และหินสูง 2 เสริมรวมนับไว้ใช้ปลดยศท่านกงและอ๋อง']],
  ['ป้ายย้ายสำนัก: ย้ายสำนักส่วนตัว',['ป้ายย้ายสำนักใช้ย้ายสำนักส่วนตัวไปตั้งที่ไหนก็ได้ ทั้งทวีปรอบนอกและดินแดนใจกลาง','ซื้อที่กระดานสำนักในสำนักของเจ้า หรือผู้ดูแลทะเบียนก่อตั้งสำนักในเมืองตลาดมืด ค่าธรรมเนียม 2 ถึง 12 ล้านหินต่ำตามระดับสำนัก หรือแลกที่คลังสมบัติสำนักใหญ่และหอสมบัติราชวงศ์','ไปยืนบนที่โล่งนอกเขตปลอดภัยตรงที่อยากตั้ง เปิดกระเป๋า เลือกป้ายย้ายสำนัก กด Enter แล้วยืนยัน ประตูใหม่อยู่ด้านเหนือของเจ้า','ต้องมีที่ว่างรอบอาคาร 5 ช่อง ห้ามใกล้อาคาร ผู้คน น้ำ หรือถิ่นบอส ย้ายแล้วระดับสำนัก NPC คลัง แปลงสมุนไพรตามมาครบ']],
  ['ที่แลกเงินและร้านในดินแดนใจกลาง',['ทุกเมืองและหมู่บ้านมีผู้แลกเงิน แลกเหรียญทองกับหินวิญญาณต่ำ กลาง สูง สุดยอด ได้ทั้งขึ้นและลง','ในดินแดนใจกลาง คุยกับผู้แลกเงินและรับซื้อวัตถุดิบ ข้อแรกคือแลกเงินตรา ที่ถนนพ่อค้าตะวันออกมีโต๊ะแลกเงินริมทางเฒ่าจาง','ร้านในเมืองดินแดนใจกลางขายของทุกระดับ แต่ละชิ้นบอกขั้นพลังที่ต้องถึง','ร้านโอสถประจำถิ่นในแผนที่ป่า ขายโอสถของดินแดนใจกลางตรงกับระดับของถิ่นนั้น']],
  ['ห้องในสำนักใหญ่และพระราชวัง',['เจ้าสำนัก ผู้อาวุโส หอภารกิจ คลังสมบัติ และหอคัมภีร์ อยู่ในห้องจริง ต้องเดินเข้าประตู','ในสำนักใหญ่กด M เลือก ประตูโถงใหญ่ ประตูหอภารกิจ ประตูคลังสมบัติ หรือประตูหอคัมภีร์ แล้ว Shift N เดินไป ถึงแล้วกด Enter เข้าห้อง เกมบอกรายละเอียดของห้องตอนเข้า','ในห้องกด M เลือกคนที่อยากคุย ประตูทางออกอยู่ด้านล่างกลางห้อง กด Enter ที่ประตูเพื่อออก','พระราชวังมีท้องพระโรง หอทะเบียนยศ และหอสมบัติราชวงศ์เป็นห้อง แดนศักดิ์สิทธิ์มีศาลาผู้พิทักษ์ธารเทพ ลานนั่งสมาธิ ลานถวายบรรณาการ ธารเทพ และแท่นบูชาอยู่กลางแจ้ง']],
  ['ชาวเมืองและท่าทีตามขั้นพลัง',['ชาวเมืองและผู้อาวุโสทุกคนมีขั้นพลังของตัวเอง คุยแล้วเขาบอกขั้นของเขาเทียบกับเจ้า','ถ้าเจ้าสูงกว่ามาก คนธรรมดาจะคุกเข่าเรียกท่านเซียน ผู้ฝึกตนจะเรียกท่านผู้อาวุโส ถ้าใกล้กันจะเรียกสหาย ถ้าเจ้าต่ำกว่าจะเรียกผู้น้อย และถ้าต่ำกว่ามากเขาจะดูแคลน','คุยแล้วเลือกถามได้ว่ากำลังทำอะไร ขอความรู้เรื่องงานของเขา ข่าวลือในดินแดนใจกลาง ความเห็นเรื่องทวีปรอบนอก เรื่องของสถานที่นั้น และใครแข็งแกร่งที่สุดที่นี่','ทุกเมืองมีผู้คุมนคร ผู้แข็งแกร่งที่สุดของเมือง และทุกวันมีผู้ฝึกตนระดับสูงแวะมาเยือน 3 คน บางคนอยู่ขั้นรวมกายาซึ่งเหนือหลอมความว่างเปล่า','คำพูดเปลี่ยนไปตามคนและตามเวลา ข่าวลือเปลี่ยนทุกวัน','ผู้อาวุโสในโถงใหญ่ของสำนักปฏิบัติต่อเจ้าตามตำแหน่ง ผู้รับเชิญที่ตำแหน่งสูงจะได้รับการคำนับ']],
  ['ผู้ติดตามล่าอสูรเองแม้เจ้าไม่อยู่',['คุยกับผู้ติดตาม เลือกสั่งงาน ล่าอสูรในแผนที่นั้น หรือส่งไปแผนที่อื่นแล้วเลือกล่าอสูร','ในดินแดนใจกลาง อสูรเกิดในแผนที่ที่ผู้ติดตามไปล่าด้วยแม้เจ้าไม่อยู่ ได้สูงสุด 3 แผนที่พร้อมกัน ของและแต้มฝึกฝนเป็นของเจ้า','ตอนปิดเกม ผู้ติดตามที่ล่าอสูรอยู่ยังล่าต่อ เข้าเกมใหม่แล้วเกมบอกว่าได้ของอะไรบ้าง คิดสูงสุด 12 ชั่วโมง ได้ครึ่งหนึ่งของตอนออนไลน์','ผู้ติดตามที่ขั้นพลังต่ำกว่าอสูรเกิน 3 ขั้น สู้ไม่ไหว ไม่ได้ของ ควรส่งไปแผนที่ที่เหมาะกับขั้นของเขา']],
  ['ปุ่ม L และปุ่ม C: ข้อมูลตัวละครและพลังรวม',['กด L ฟังชื่อ ขั้นพลัง ยศและตำแหน่ง พลังรวม เลือด แต้มฝึกฝน โจมตี ป้องกัน ลมปราณ กดได้แม้เปิดเมนูอยู่ เมนูไม่ปิด','กด C เปิดเมนูอุปกรณ์ หัวเมนูบอกพลังรวม โจมตีรวม ป้องกันรวม เลือดสูงสุด และลมปราณสูงสุด','พลังรวมคิดจาก โจมตี บวกป้องกันสองเท่า บวกเลือดสูงสุดหารสิบ บวกลมปราณสูงสุดหารยี่สิบ','กดปุ่มเมนูอื่นระหว่างเปิดเมนู เช่นเปิดแผนที่อยู่แล้วกด C เกมเปิดเมนูอุปกรณ์ให้ทันที กดปุ่มเดิมซ้ำเพื่อปิด']],
  ['อันดับความแข็งแกร่งของผู้คน และชีวิตของผู้คนในดินแดนใจกลาง',['กด Shift F6 หรือกด F6 แล้วเลือก อันดับความแข็งแกร่งของผู้คน บนโทรศัพท์อยู่ในหมวดเสียง คู่มือ และระบบ และมีปุ่มสัมผัส อันดับ NPC','หัวเมนูบอกจำนวนผู้คนทั้งหมด พลังรวมของเจ้า และอันดับที่เจ้าเทียบได้ เลือก อันดับรวม 1 ถึง 100 แยกตามสถานที่ ผู้ที่ทะลวงขั้นในเจ็ดวันนี้ หรือผู้ที่อยู่ใกล้เจ้า','กด Enter ที่ชื่อ ฟังขั้นพลัง พลังรวม ฐานะ ทะลวงขั้นล่าสุดเมื่อไร และเขากำลังทำอะไร ถ้าอยู่ใกล้ไม่เกิน 8 ก้าว ขอประลองหรือท้าศึกเดิมพันได้เลย','ผู้คนใช้ตารางขั้นพลังเดียวกับผู้เล่น พลังรวมคิดสูตรเดียวกับปุ่ม L ทุกคนเลื่อนขั้นได้ ขั้นต่ำทะลวงง่าย ขั้นสูงทะลวงยาก ใครซื้อโอสถก่อนปิดด่าน โอกาสสำเร็จสูงขึ้น','ทะลวงล้มเหลวแล้วบาดเจ็บ มีเงินซื้อโอสถรักษาหายในสองวัน คนยากจนพักฟื้นเจ็ดวัน คนขยันออกล่าอสูร เก็บสมุนไพร แล้วขายที่ตลาดจนร่ำรวย คนขี้เกียจเงินร่อยหรอลง','ลำดับชั้นไม่พัง ผู้อาวุโสสำนักขึ้นได้ไม่เกินเจ้าสำนักลบหนึ่ง ชาวเมืองไม่เกินผู้คุมนครลบสอง คนธรรมดาไม่เกินขั้น 12 เจ้าสำนัก ผู้คุมนคร จูเชว่ ผู้พิทักษ์ธารเทพ แม่ทัพเฝ้าผนึก และผู้มาเยือน อยู่ปลายขั้นมานาน ขั้นคงที่','ทุกเครื่องเห็นขั้นพลังของคนคนเดียวกันตรงกัน เพราะชีวิตของผู้คนคิดจากวันของโลก','อยู่ในนครที่มีคนทะลวงขั้นสำเร็จวันนี้ เจ้าจะได้ยินข่าวลือ']],
  ['ประลองฝีมือและศึกเดิมพันกับผู้คน',['คุยกับใครก็ได้ในดินแดนใจกลาง เลือก ขอประลองฝีมือ หรือ ท้าศึกเดิมพันเงิน หรือเลือกจากเมนูอันดับเมื่ออยู่ใกล้','ประลองไม่เอาชีวิต ใช้ลมปราณหนึ่งในสิบ เลือดต้องเกินครึ่ง วันละ 10 ครั้ง ต่อคนวันละครั้ง ผลคิดจากโจมตี ป้องกัน เลือด และวิชาที่เจ้าเรียนจริง เหมือนลานประลอง','คนที่ขั้นสูงกว่าเจ้าเกิน 15 ขั้นไม่ลดตัวมาประลอง คนที่ขั้นต่ำกว่าเจ้าเกิน 15 ขั้นไม่กล้า คนธรรมดาที่ไม่รู้วิชาไม่ประลอง คนที่บาดเจ็บขอพักก่อน','ชนะคนที่ขั้นไม่ต่ำกว่าเจ้าเกิน 4 ขั้นได้แต้มฝึกฝน ชนะคนที่อ่อนกว่ามากไม่ได้อะไร แพ้แล้วเลือดลดตามที่ถูกตีแต่ไม่ตาย','ศึกเดิมพัน เลือกเดิมพันร้อยละ 1 5 หรือ 10 ของเงินที่น้อยกว่าระหว่างเจ้ากับเขา ชนะได้เงินเขา แพ้เสียเงินให้เขา คนยากจนไม่มีเงินพอเดิมพัน']],
  ['ตั้งค่าเสียงแจ้งเตือน ปิดเสียงทีละอย่าง',['กด F6 แล้วเลือก ตั้งค่าเสียงแจ้งเตือน กด Enter ที่แต่ละอย่างเพื่อปิดหรือเปิดเสียง','มี 14 อย่าง เสียงแชทโลกเข้า แชทแผนที่เข้า ข้อความส่วนตัวเข้า เสียงตอนส่งแชท ของหายากและของขวัญ แจ้งเตือนทั่วไป บอส หัวใจเต้นตอนเลือดน้อย เลื่อนขั้นและความสำเร็จ ฆ้องและแตรกิจกรรม เก็บของซื้อขาย เกราะแตกและทะลวงล้มเหลว อินเทอร์เน็ตหลุด และเข้าออกเกม','ปิดแล้วแค่เสียงประกอบเงียบ ข้อความยังขึ้นในบันทึกและยังอ่านออกเสียงตามหมวดเสียงอ่านเหมือนเดิม ข้อความเตือนเลือดน้อยอ่านเสมอ','มีปุ่มเปิดทุกอย่างและปิดทุกอย่าง ค่าที่ตั้งบันทึกในเซฟ เข้าเกมใหม่ยังอยู่']],
  ['ชีวิตประจำวัน นิสัย และอุปกรณ์ของผู้คน',['ผู้คนทุกคนมีตัวควบคุมการกระทำของตัวเอง ทำตามตารางชีวิตตามเวลาจริง ดึกนอน เช้าทำงานหรือฝึกวิชา เที่ยงไปตลาด เย็นนั่งโรงเตี๊ยมหรือกลับบ้าน คนขี้เกียจตื่นสายและนั่งโรงเตี๊ยมนาน คนบาดเจ็บพักฟื้น บางคนปิดด่านเตรียมทะลวงขั้น','ผู้ฝึกตนที่ขยันเดินออกประตูเมืองไปล่าอสูรในป่าที่เหมาะกับขั้นของตัวเอง เจ้าเจอเขาในป่าได้และคุยได้ ถึงเวลาก็กลับเข้าเมืองไปขายของที่ตลาด','ในเมืองที่เจ้าอยู่ เจ้าได้ยินและเห็นผู้คนเดินจริงทีละก้าว เดินหลบอาคาร ไม่ยืนทับกัน คนในเมืองอื่นอยู่ตรงที่ควรอยู่ตามเวลาเมื่อเจ้าไปถึง','นิสัย ขยันหรือขี้เกียจ ช่างคุยหรือเงียบขรึม ใจดีหรือถือตัว ใจร้อนหรือใจเย็น ชอบเรียนรู้วิชาใหม่หรือยึดวิชาเดิม คนชอบเรียนรู้เรียนวิชาได้มากกว่า คนใจร้อนแพ้แล้วไม่ยอม','อุปกรณ์ระดับ 1 ถึง 6 ซื้อได้ตามขั้น หลอมได้ถึง +20 หลอมสูงเสี่ยงล้มเหลวและอาจตกระดับ ใช้เงินที่หามาเอง พรสวรรค์คูณพลังและช่วยทะลวงขั้น ดูได้ในเมนูอันดับเมื่อกด Enter ที่ชื่อ']],
  ['ประลองแบบต่อสู้จริง และเขตปลอดภัยแบบใหม่',['ขอประลองแล้ว คู่ประลองปรากฏห่างเจ้า 2 ก้าว เดินเข้าหาและฟันด้วยการตีปกติ และใช้วิชาที่เขาเรียนไว้ทุก 2 ถึง 5 วินาที บอกชื่อวิชาและความเสียหายทุกครั้ง','เจ้าใช้ทักษะ ปุ่มตัวเลข และการตีของเจ้าเองตามปกติ เขาเป็นเป้าหมายให้อัตโนมัติ','เขามีลมปราณจำกัด ใช้วิชาบ่อยลมปราณหมด บางคนเรียนวิชารักษาและฟื้นเลือดตอนเลือดเหลือน้อย','เลือดฝ่ายใดเหลือไม่ถึงหนึ่งในสิบ แพ้ทันทีและไม่มีใครตาย เกิน 3 นาทีตัดสินจากเลือดที่เหลือ เดินออกห่างเกิน 15 ก้าวถือว่าแพ้','เขตปลอดภัยเหลือเฉพาะจุดเกิดตอนเข้าแผนที่ ขอบแผนที่หน้าประตู และรอบจุดที่วงเวทย์ ประตู ห้อง หรือเรือพามาถึง ในรัศมี 9 ก้าว ประลองที่จุดเกิดไม่ได้ ที่อื่นรวมทั้งในเมืองสู้กันได้ โหมดต่อสู้กับผู้เล่นเปิดปิดได้เหมือนเดิม']],
  ['ผู้คนตอบแชท และคำแนะนำจากของจริง',['แชทแผนที่ ผู้คนที่อยู่ใกล้ในระยะ 30 ก้าวตอบ เรียกชื่อใคร คนนั้นตอบ คำตอบเห็นเฉพาะเจ้า','แชทโลก ผู้เล่นทุกคนถามอะไร ผู้คนในดินแดนใจกลางตอบตรงคำถาม ทุกเครื่องเห็นคำตอบเดียวกัน คำถามมีคนตอบเสมอ ทักทายบางครั้งก็ตอบ ข้อความที่ไม่ได้ถามอะไรและไม่ได้เรียกชื่อ ไม่มีใครตอบ','ถามสถานที่ เช่น สำนักหมื่นอสูรอยู่ที่ไหน เขาบอกว่าอยู่ที่ไหน เป็นที่แบบไหน ต้องถึงขั้นอะไร และไปยังไง บอกขั้นของตัวเอง เช่น ข้าขั้นแก่นทองคำ 3 ไปล่าที่ไหนดี เขาบอกป่าที่เหมาะกับขั้นนั้นจริง','ถามได้ เช่น สวัสดี ที่ไหนน่าล่าอสูร ร้านอยู่ไหน ใครเก่งที่สุด มีข่าวอะไร กี่โมงแล้ว ขั้นเท่าไร ชื่ออะไร สมาคมการค้าอยู่ไหน ใครอยากประลอง หรือคำหยาบ','คนช่างคุยตอบบ่อยและยาว คนเงียบขรึมตอบสั้น คนใจร้อนเจอคำหยาบแล้วท้าประลอง คนใจดีบอกให้ใจเย็น สรรพนามตามขั้นพลังเทียบกัน','คุยกับชาวเมืองแล้วเลือก ถามว่าแถวนี้มีที่ไหนแนะนำบ้าง ทุกที่ที่เขาบอกมีอยู่จริง พร้อมทิศและระยะทาง']],
  ['สมาคมพ่อค้าสี่ธาตุ ค้าขายข้ามเมือง',['สมัครที่ผู้ดูแลหอทะเบียน ในหอการค้าสี่ธาตุ เมืองดาวสวรรค์ ค่าสมัคร 50,000 เหรียญทอง','ทุกนครในดินแดนใจกลางมีจุดค้าขายของสมาคม เลือกซื้อสินค้า ขายสินค้าที่บรรทุกมา หรือฟังราคาวันนี้','แต่ละเมืองผลิตสินค้าสองอย่างขายถูก และต้องการสินค้าสองอย่างรับซื้อแพง ราคาขยับทุกวัน ซื้อมากในวันเดียวราคาซื้อขึ้น ขายมากราคาขายลง','ตำแหน่ง สมาชิกฝึกหัด บรรทุก 20 ภาษี 10% / พ่อค้าสมาคม แต้ม 800 บรรทุก 40 ภาษี 8% / พ่อค้าชั้นเงิน 3,000 บรรทุก 80 ภาษี 6% / พ่อค้าชั้นทอง 9,000 บรรทุก 150 ภาษี 4% / ผู้อาวุโสสมาคม 25,000 บรรทุก 300 ภาษี 2%','แต้มได้จากการขายที่ได้กำไร และสัญญาส่งของวันละหนึ่งสัญญาที่หอทะเบียน ทำครบได้เงินรางวัลและแต้ม 100','กด Shift I ฟังตำแหน่ง สินค้าที่บรรทุก และสัญญา บนโทรศัพท์มีปุ่ม สมาคมค้า']],
  ['สมาคมเรือเหาะโดยสาร และการเดินทางด้วยเรือ',['ทุกนครในดินแดนใจกลางมีท่าเรือสมาคมเรือเหาะโดยสาร กด M เลือกท่าเรือ แล้ว Shift N เดินไป กด Enter คุย','กองเรือ 300 ลำแล่นตามตารางเวลาของโลก เรือแต่ละลำมีเส้นทางประจำ 4 ท่า จอดท่าละ 300 วินาที เมนูท่าเรือบอกเรือที่จอดอยู่ ไปที่ไหน ออกในกี่วินาที ใช้เวลากี่นาที ที่ว่าง และค่าโดยสาร','เรือ 4 ชั้น ชั้นสาม จุ 60 คน ชั้นสอง 120 ชั้นหนึ่ง 250 และเรือเหาะหลวง 400 คน ชั้นสูงเร็วกว่าแต่แพงกว่า','ขึ้นเรือแล้วอยู่ในห้องโดยสาร คุยกับผู้โดยสารคนอื่นได้ แชทแผนที่แล้วผู้โดยสารตอบ บนเรือห้ามประลอง ลงก่อนเรือออกได้ที่ประตูห้องโดยสารและได้เงินคืน เรือออกแล้วลงไม่ได้จนถึงปลายทาง ถ้าออกจากห้องด้วยวิธีอื่น ตั๋วถูกยกเลิก','ปิดเกมระหว่างทาง เข้าใหม่เรือยังแล่นต่อ ถ้าถึงแล้วลงที่ท่าเรือปลายทางทันที','สมัครสมาคมเรือที่ท่าเรือ ค่าสมัคร 20,000 เหรียญทอง ลดร้อยละ 20 เดินทาง 10 เที่ยวเป็นนักเดินเรือ ลด 25 / 30 เที่ยวนายเรือ ลด 30 / 80 เที่ยวผู้อาวุโสสมาคมเรือ ลด 35','กด Shift Q ฟังตั๋ว เวลาเรือออก และเวลาถึง บนโทรศัพท์มีปุ่ม เรือโดยสาร','อยู่ในนครได้ยินเสียงเรือมาเทียบท่าและออกจากท่าจากทิศของท่าเรือ ใกล้ดัง ไกลเบา']],
  ['เสียงของสำนักใหญ่และสถานที่สำคัญ',['สำนักหมื่นอสูร อสูรร้องรอบสำนัก หมาป่า หมี เสือ สิงโต หมูป่า มังกร และนกบินผ่าน','สำนักหลอมศาสตราอัคนีพิภพ ไฟปะทุ ค้อนกระทบทั่ง เป่าเตาหลอม ลับคม','หุบเขาโอสถพันปี ลำธารและนก หม้อยาเดือด รินน้ำยา เปิดจุกขวด','สำนักเมฆฟ้า ลมยอดเขา เสียงฝึกกระบี่ ระฆังลม ระฆังวัด','สำนักเลือดมารนิรันดร์ บรรยากาศน่าขนลุก กลองศึก เสียงอสูรมาร ค้างคาว กา','พระราชวัง ฆ้อง ระฆัง ประตูวัง ขุนนางคุยกัน แตรพิธี แดนศักดิ์สิทธิ์ ธารน้ำ ระฆังลม นก ดินแดนปิดผนึก เสียงทุ้มต่ำ ฝีเท้ายักษ์ศิลา ลมหนาว','ห้องในสำนักได้ยินเสียงของสำนักเบาลงผ่านผนัง']],
  ['ขบวนผู้ยิ่งใหญ่ ผู้คุ้มกัน และพาหนะ',['ผู้ยิ่งใหญ่เดินทางมาเยือนนครและสำนักใหญ่ในดินแดนใจกลางเป็นขบวนจริง ตามตารางเวลาของโลก ทุกเครื่องเห็นขบวนเดียวกันเวลาเดียวกัน แต่ละที่มีขบวนราวชั่วโมงละครั้ง','ราชทูตหลวงแห่งพระราชวังจูเชว่ มาด้วยเรือเหาะธงหลวง จอดใกล้ประตู แล้วนั่งเกี้ยวหามแปดคนเข้าเมือง มีผู้ประกาศราชสำนักนำหน้า องครักษ์หลวง 8 คน','ท่านโหวนั่งรถใหญ่เทียมสัตว์วิเศษสองตัว หมอกทองบังรอบตัวรถ มีผู้ตีกลองนำขบวน องครักษ์ 6 คน','คณะเดินทางของสำนักใหญ่ ผู้อาวุโสสองคน ศิษย์ห้าคน ม้าวิญญาณสามตัว รถหนึ่งคัน สำนักที่เป็นศัตรูกันไม่ไปเยือนกัน','ผู้ปกครองนครขี่อาชาวิญญาณออกตรวจตลาด มีทหารรักษาเมือง 6 คนคุ้มกัน เป็นตัวผู้ปกครองจริง ตรวจเสร็จกลับที่พำนัก','ผู้คุ้มกันขั้นลดหลั่นจากนาย คนแรกต่ำกว่านาย 3 ขั้น คนท้ายต่ำกว่า 12 ขั้น ศิษย์ในคณะสำนักต่ำกว่าผู้นำ 12 ถึง 20 ขั้น','ม้าเร็วนำข่าวมาก่อนหนึ่งนาที ขบวนเข้าเมืองสี่นาที หยุดพักหกนาที แล้วออกจากเมืองสี่นาที ได้ยินกลอง ฆ้อง ฝีเท้าม้า และเสียงเรือเหาะจากตำแหน่งจริงของขบวน ใกล้ดัง ไกลเบา ได้ยินไกลกว่าคนทั่วไป','ขบวนผ่านใกล้ ชาวเมืองหยุดหลีกทาง คนธรรมดาคุกเข่า ผู้ฝึกตนประสานมือคารวะ ขบวนพ้นไปแล้วทำต่อตามเดิม','ธรรมเนียม ราชทูตหลวงชั้นสูง ผู้ปกครองถิ่นและเจ้าสำนักรับด้วยตนเอง แขกชั้นรองเป็นฝ่ายไปคารวะผู้ปกครองถิ่น ที่สำนักใหญ่ผู้อาวุโสรับแทน','กด M เลือกคนในขบวน แล้ว Shift N เดินไป กด Enter คุย ขอพบหรือขอประลองได้ตอนขบวนหยุดพัก ตอนขบวนเคลื่อนผู้คุ้มกันล้อมไว้','กด Shift W ฟังขบวนที่อยู่ที่นี่ และตารางขบวนทุกที่ในสองชั่วโมงข้างหน้า บนโทรศัพท์มีปุ่ม ขบวนผู้ยิ่งใหญ่']],
  ['ประลองกับเจ้าสำนักและผู้ยิ่งใหญ่',['เจ้าสำนักใหญ่ทั้งห้า ผู้ปกครองดาว ผู้พิทักษ์ธารเทพ แม่ทัพเฝ้าผนึก และผู้ปกครองนคร ขอประลองฝีมือหรือท้าศึกเดิมพันเงินได้แล้ว ไม่เอาชีวิต','ใช้กฎเดียวกับผู้คนทั่วไป ขั้นต่ำกว่าเกิน 15 ขั้นเขาไม่รับประลอง วันละครั้งต่อคน วันละ 10 ครั้ง เลือดต้องเกินครึ่ง','ผู้ปกครองดาวรับคำท้าเฉพาะผู้มียศท่านโหวขึ้นไป','ผู้ยิ่งใหญ่ทุกคนใช้พลังรวมจริง ขั้น อุปกรณ์ ระดับหลอม และวิชาที่เรียนไว้ แข็งแกร่งมาก']],
  ['เปลี่ยนเครื่องเล่น คอมพิวเตอร์ โทรศัพท์ และเบราว์เซอร์',['เครื่องที่เข้าเกมล่าสุดเป็นเจ้าของเซฟ เข้าเกมที่เครื่องใหม่หรือแท็บใหม่แล้ว เครื่องเก่าหยุดเกมเองภายในราว 15 วินาที ขึ้นหน้าบอกเหตุผล ไม่มีการเล่นต่อแบบไม่ถูกบันทึก','ถ้าจะกลับไปเล่นเครื่องเก่า กด Enter หรือแตะปุ่ม เล่นที่เครื่องนี้ บนหน้าหยุดเกม เกมโหลดเซฟล่าสุดให้ และอีกเครื่องจะหยุดแทน','เล่นเครื่องเดียว รีเฟรชหน้า หรือเน็ตหลุดแป๊บเดียวแล้วต่อกลับ ไม่ถูกหยุดเกม','เน็ตหลุด เกมเชื่อมต่อใหม่ให้เองทันที ถ้าหลุดนานเกิน 20 วินาที เกมตัดออกไว้ก่อน พอเน็ตกลับมาเกมพากลับเข้าเกมเอง หรือกด Enter เข้าเกมใหม่เองก็ได้','ถ้าเน็ตยังต่ออยู่แต่ส่งเซฟไม่สำเร็จนานเกิน 5 นาที เกมตัดออกไว้ก่อนเหมือนกัน กด Enter เข้าเกมใหม่ ทั้งสองแบบความคืบหน้าไม่หาย นับเฉพาะเวลาที่เปิดหน้าเกมอยู่ สลับแอปไปแล้วกลับมาไม่ถูกตัดออกทันที','ก่อนเปลี่ยนเครื่อง รอสัก 30 วินาทีหลังทำอะไรสำคัญ หรือออกจากระบบด้วย F10 เกมส่งเซฟล่าสุดให้ก่อนออก','ถ้าเซฟขึ้นเซิร์ฟเวอร์ไม่สำเร็จเกิน 2 นาที เกมเตือนครั้งเดียวพร้อมรหัสปัญหา แล้วส่งใหม่ให้เอง ตอนนั้นอย่าเพิ่งเปลี่ยนเครื่อง ส่งได้แล้วเกมบอกว่าสำเร็จ','ประวัติข้อความแชทและข้อความระบบเก็บอยู่ในเครื่องที่เล่น เปลี่ยนเครื่องแล้วประวัติข้อความเริ่มใหม่ ส่วนของ ความคืบหน้า และตำแหน่งตามไปครบ','เปิดเกมตอนเซิร์ฟเวอร์ไม่ตอบ เกมลองเชื่อมต่อใหม่ให้เองจนเข้าได้ ระหว่างนั้นกดเข้าสู่ระบบเองก็ได้','เน็ตหลุด เกมไม่ส่งเซฟ ต่อเน็ตได้แล้วส่งใหม่เอง เครื่องที่หลุดเน็ตไปนานส่งทับเซฟของเครื่องอื่นไม่ได้']]];
 try{const X=window.__GDX=Array.isArray(window.__GDX)?window.__GDX:[];GDN.forEach(g=>{if(!X.some(a=>a&&a[0]===g[0]))X.push(g)})}catch(e){err('คู่มือ',e)}
 /* ===== รอบ 104: ห้องจริง ผู้อาวุโสของสำนัก และบทพูดที่มีชีวิต (ท่าทีตามขั้นพลังเทียบกัน) =====
  ศึกษาจากนิยาย: อาคารสำคัญเป็นห้องที่ต้องเดินเข้าประตู โถงใหญ่ของสำนักมีเจ้าสำนักกับผู้อาวุโสนั่งประจำ หอคัมภีร์ หอภารกิจ คลังสมบัติเป็นอาคารแยก
  พระราชวังมีท้องพระโรง หอทะเบียน และหอสมบัติ ผู้ต่ำกว่าคำนับผู้สูงกว่า คนธรรมดาคุกเข่าต่อเซียน ผู้สูงกว่ามองผู้น้อยด้วยหางตา ผู้เสมอกันเรียกสหาย */
 const RMX0=30000,RMY0=60000;let RMI=0;const ROOMS=[];
 const RMD={hall:'โถงใหญ่ เสาหินสลักลายเมฆเรียงสองข้าง ปลายโถงมีที่นั่งของเจ้าสำนัก ผู้อาวุโสนั่งเรียงลงมาตามลำดับ',task:'หอภารกิจ ผนังเต็มไปด้วยป้ายไม้แขวนภารกิจ ศิษย์ประจำหอจดชื่อผู้รับภารกิจลงทะเบียน',tres:'คลังสมบัติ ประตูหินหนาสลักยันต์ผนึก ชั้นวางเรียงสูงถึงเพดาน ของแต่ละชั้นเปิดให้ตามตำแหน่ง',lib:'หอคัมภีร์ ชั้นหนังสือไม้หอมเรียงเป็นแถว กลิ่นหมึกเก่าและกระดาษไผ่ เงียบจนได้ยินเสียงพลิกหน้า',
  throne:'ท้องพระโรงจูเชว่ พื้นศิลาขาวเรียบเป็นกระจก บัลลังก์วิหคชาดตั้งบนแท่นเก้าขั้น องครักษ์ยืนเรียงสองฝั่งไม่ขยับ',reg:'หอทะเบียนยศ โต๊ะขุนนางเรียงเป็นแถว ม้วนทะเบียนยศกองสูง ตราประทับหยกวางบนโต๊ะทุกตัว',ptres:'หอสมบัติราชวงศ์ ประตูทองสามชั้น ทหารเฝ้าทุกชั้น ข้างในเป็นตู้หยกเก็บของพระราชทาน',
  pav:'ศาลาผู้พิทักษ์ธารเทพ ศาลาไม้ไผ่หลังเล็กริมธาร ได้ยินเสียงน้ำไหลตลอดเวลา ปราณบริสุทธิ์จนหายใจแล้วโล่ง'};
 const RMS=[];CS.forEach(c=>{RMS.push({hz:c.z,k:'hall',n:'โถงใหญ่'+c.n,t:['cshead','cselder']},{hz:c.z,k:'task',n:'หอภารกิจ'+c.n,t:['cstask']},{hz:c.z,k:'tres',n:'คลังสมบัติ'+c.n,t:['csshop']},{hz:c.z,k:'lib',n:'หอคัมภีร์'+c.n,t:['cslib']})});
 RMS.push({hz:'nlc_palace',k:'throne',n:'ท้องพระโรงจูเชว่',t:['palking']},{hz:'nlc_palace',k:'reg',n:'หอทะเบียนยศราชสำนัก',t:['palreg']},{hz:'nlc_palace',k:'ptres',n:'หอสมบัติราชวงศ์',t:['paltreas']},{hz:'nlc_holy',k:'pav',n:'ศาลาผู้พิทักษ์ธารเทพ',t:['hlguard']});
 const ovl=(a,b)=>!(a[2]<b[0]||a[0]>b[2]||a[3]<b[1]||a[1]>b[3]);
 const rmOf=(hz,t)=>ROOMS.find(r=>r.hz===hz&&r.t.includes(t));
 function mkRooms(){let n=0;const per={};RMS.forEach((d,i)=>{const id='csr_'+d.hz+'_'+d.k,j=per[d.hz]=(per[d.hz]||0)+1;let R0=ROOMS.find(r=>r.id===id);
   if(!R0){const X=RMX0+(i%20)*60,Y=RMY0+Math.floor(i/20)*40,r=[X,Y,X+39,Y+19];if(Z.some(z=>z.id!==id&&z.r&&ovl(z.r,r)))return;R0=Object.assign({},d,{id,r,X,Y});ROOMS.push(R0)}
   if(!Z.some(z=>z.id===id)){Z.push({id,n:d.n,r:R0.r.slice(),b:.3,min:0,safe:1,inn:1,rm100:1,hz:d.hz,desc:RMD[d.k]||''});n++;try{const FZ=window.__FZ77;if(FZ&&FZ.nlh_hall!=null)FZ[id]=FZ.nlh_hall}catch(e){}try{const ZB=window.__AUDIO&&window.__AUDIO.ZBED;if(ZB&&ZB.nlh_hall)ZB[id]=(/^nlc_(cloud|pill|flame|beast|blood|palace|holy)$/.test(d.hz)&&ZB[d.hz])?[ZB[d.hz][0],ZB[d.hz][1]*.5,1200]:ZB.nlh_hall}catch(e){}}
   const p=NL.PM[d.hz];if(!p)return;const dx=p.r[0]+40+(j-1)*14,dy=p.r[1]+840,X=R0.X,Y=R0.Y;
   let dw=W.find(w=>w.rd104===id);if(!dw){dw={z:d.hz,n:'ประตู'+d.n+' (ถึงแล้วกด Enter เข้า)',x:dx,y:dy,go:{x:X+20,y:Y+17},rd104:id,cs100:1};W.push(dw);n++}
   if(!W.some(w=>w.rx104===id)){const ew={z:id,n:'ประตูทางออก'+d.n+' (ถึงแล้วกด Enter ออก)',x:X+20,y:Y+19,rx104:id,cs100:1};Object.defineProperty(ew,'go',{enumerable:true,configurable:true,get(){return{x:dw.x,y:dw.y+1}},set(v){}});W.push(ew);n++}
   try{if(typeof mkSolid==='function'&&typeof SOLID!=='undefined'&&!SOLID.some(s=>s.rm100===id)){const sl=mkSolid(d.n,dw,9,6,'S',id);sl.rm100=id;SOLID.push(sl)}}catch(e){}});return n}
 const ELD=[['ผู้อาวุโสฝ่ายใน',3],['ผู้อาวุโสฝ่ายนอก',7]];const ELN={cloud:['เหลียงอวิ๋นเฟิง','ซูชิงเหอ'],pill:['เหยาหมิงเซียง','ไป๋จื่อหลาน'],flame:['หลัวทีฮั่ว','เถียนต้าจู้'],beast:['หลิงเสวี่ยหู','หม่าเฟยอิง'],blood:['เซวี่ยหลงซา','ม่อเย่ฉาง']};
 /* ----- เครื่องบทพูด ----- */
 const hs=(a,b)=>{let h=2166136261^(a|0);h=Math.imul(h^(b|0),16777619);h^=h>>>13;h=Math.imul(h,1274126177);return(h>>>0)/4294967296};
 const strH=s=>{let h=0;s=String(s||'');for(let i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))|0;return h};
 const pick=(L,seed)=>L[Math.floor(hs(seed,Math.floor(Date.now()/600000))*L.length)%L.length];
 const MORT=['fish','trader','inn','flower','courier','miner','shipw'];
 const CBASE={nlc_hub:22,nlc_stal:15,nlc_raft:10,nlc_coral:26,nlc_zhao:16,nlc_chu:32,nlc_houfen:26,nlc_capital:42,nlc_devil:36,nlc_soul:38,nlc_cloud:40,nlc_pill:36,nlc_flame:38,nlc_beast:40,nlc_blood:44,nlc_palace:48,nlc_holy:52};
 /* ----- รอบ 106: ผู้คนในดินแดนใจกลางใช้กฎเดียวกับผู้เล่น -----
  ขั้นพลังใช้ตาราง R เดียวกับผู้เล่น พลังรวมคิดสูตรเดียวกับปุ่ม L (โจมตี + ป้องกันคูณ 2 + เลือดสูงสุดหาร 10 + ลมปราณสูงสุดหาร 20)
  ทุกคนมีเงินของตัวเอง หาเงินตามงาน ใช้จ่ายค่าครองชีพ ซื้อโอสถช่วยทะลวงขั้น ทะลวงล้มเหลวแล้วบาดเจ็บ คนยากจนไม่มีเงินซื้อโอสถรักษาต้องพักนานกว่า
  ผลชีวิตคิดจากวันของโลกแบบกำหนดแน่นอน ทุกเครื่องเห็นขั้นพลังของคนคนเดียวกันตรงกันโดยไม่ต้องส่งข้อมูลหาเซิร์ฟเวอร์
  ผู้ยิ่งใหญ่ประจำสถานที่ (เจ้าสำนัก ผู้คุมนคร จูเชว่ ผู้พิทักษ์ธารเทพ แม่ทัพเฝ้าผนึก ผู้มาเยือน) อยู่ปลายขั้นมานาน ขั้นถัดไปต้องใช้เวลาหลายร้อยปี ขั้นจึงคงที่
  ผู้อาวุโสสำนักขึ้นได้ไม่เกินเจ้าสำนักลบหนึ่ง ชาวเมืองขึ้นได้ไม่เกินผู้คุมนครลบสอง คนธรรมดาขึ้นได้ไม่เกินขั้น 12 ลำดับชั้นของโลกไม่พัง */
 const LD0=Math.floor(Date.UTC(2026,10,1)/864e5);
 const dN=()=>Math.max(0,Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)-LD0);
 const isEld=o=>!!o&&(o.npc==='cselder'||o.npc==='cseldero');/* รอบ 154: ผู้อาวุโสฝ่ายใน cselder ฝ่ายนอก cseldero (กฎหมวด 7) ตรรกะทุกที่ใช้ตัวนี้ */
 const grows=o=>!!o&&(isEld(o)||/^nlf\d/.test(String(o.npc||'')));
 const headSt=z=>{const c=CS.find(q=>q.z===z);if(c)return c.ms;if(z==='nlc_palace')return 61;if(z==='nlc_holy')return 60;const L=CLORD[z];return L?L[2]:45};
 const capOf=(o,b)=>{const z=(o.hm7&&o.hm7.hz)||o.hz||o.z;if(isEld(o)){const c=CSM[o.cs];return Math.max(b,(c?c.ms:headSt(z))-1)}
  if(MORT.includes(o.role))return Math.max(b,Math.min(b+4,12));if(o.role==='guard')return Math.max(b,Math.min(b+6,headSt(z)-1));return Math.max(b,Math.min(b+8,headSt(z)-2,58))};
 const RAT=st=>{st=Math.max(0,st|0);if(st<R.length)return R[st];const k=Math.pow(1.6,st-R.length+1);return R[R.length-1].map(v=>v*k)};
 const nStat=(st,eq)=>{const r=RAT(st),q=eq>0&&Number.isFinite(eq)?eq:1;return{atk:r[0]*q,mhp:r[1]*q,mqi:r[2]*q,def:(5+st*3)*q,bm:1+Math.min(2,st/30)}};/* วิชาที่ผู้ฝึกตนขั้นนั้นมักเรียนได้ ตัวคูณขึ้นช้าๆ ถึงสามเท่าที่ขั้น 60 เท่ากับเพดานของผู้เล่น */
 const nPow=(st,eq)=>{const s=nStat(st,eq);return POW123(s.atk,s.def,s.mhp,s.mqi)};
 const myPow=()=>POW123(atk(),defn(),mhp(),mqi());
 const RINC={fish:30,trader:60,inn:45,flower:25,courier:20,miner:40,shipw:40,guard:50,elder:70,hunter:55,explorer:50,lore:25,disciple:35,rogue:30};
 const aInc=(o,st)=>(RINC[o.role]||(isEld(o)?120:40))*Math.pow(1+st,1.5);
 const pillP=st=>270*Math.pow(1+st,1.5),healP=st=>45*Math.pow(1+st,1.5);
 const atp=st=>st<10?.2:st<20?.08:st<30?.04:st<40?.02:st<50?.01:.005;
 /* รอบ 107: อุปกรณ์และการหลอมแบบเดียวกับผู้เล่น gt = ระดับอุปกรณ์ที่ใส่ (1 อุปกรณ์พื้นฐาน ถึง 6 ระดับสูงสุดของดินแดนใจกลาง ใส่ได้ตามขั้น) rf = ระดับหลอม 0 ถึง 20 หลอมยิ่งสูงยิ่งเสี่ยงล้มเหลว
  พรสวรรค์ (รากปราณ) ต่างกันทุกคน คูณพลัง 0.8 ถึง 1.2 และช่วยการทะลวงขั้น ผู้นำของดินแดนใส่อุปกรณ์สูงสุดและหลอมสูงมาก จึงแข็งแกร่งกว่าผู้เล่นที่ขั้นใกล้กัน */
 const tCap=st=>st<4?1:Math.min(6,2+Math.floor((st-4)/10)),gearC=(t,st)=>pillP(st)*1.5*(1+t),refC=(r,st)=>pillP(st)*.4*(1+r);
 const eqF=(gt,rf,ta)=>(1+.22*gt)*(1+.1*rf)*(.8+.4*ta);
 const LRF={palking:20,hlguard:20,slcamp:15,cshead:17,citylord:12,visit104:14};
 const LIFE=new Map();
 function stBase(o){if(Number.isInteger(o.st0))return o.st0;let s;if(o.npc==='cshead'&&CSM[o.cs])s=CSM[o.cs].ms;else if(GRM[o.npc])s=GRM[o.npc].ms;else if(Number.isInteger(o.st))s=o.st;else{const b=CBASE[o.z]!=null?CBASE[o.z]:20,h=hs(strH(o.n),7);
   if(MORT.includes(o.role))s=Math.floor(h*8);else if(o.role==='guard')s=b+2+Math.floor(h*6);else if(o.role==='elder')s=b+6+Math.floor(h*8);else s=b-8+Math.floor(h*14);s=Math.max(0,Math.min(58,s))}
  try{Object.defineProperty(o,'st0',{value:s,writable:true,configurable:true,enumerable:true})}catch(e){}return s}
 function life(o){const b=stBase(o),k=String(o.n||''),d=dN(),key=strH(k);let L=LIFE.get(k);if(L&&L.d===d&&L.b===b)return L;
  const gw=grows(o),cap=gw?capOf(o,b):b,tr=hs(key,31),dil=!gw?1.6:tr<.25?.3:tr>.75?1.6:1,p5=[hs(key,41),hs(key,43),hs(key,47),hs(key,53),gw?hs(key,59):Math.max(.7,hs(key,59))],mort=MORT.includes(o.role);let st=b,inj=0,g=aInc(o,b)*(gw?4+tr*16:60+tr*100),up=-1,ups=0,fl=0,lf=-1;
  let gt=gw?Math.min(tCap(b),mort?1:1+Math.floor(tr*2)):Math.min(6,tCap(b)+1),rf=gw?(mort?0:Math.floor(tr*4)):(LRF[o.npc]!=null?LRF[o.npc]+Math.floor(hs(key,61)*3):10);
  let uL=gw?0:(LRF[o.npc]!=null?30+Math.floor(hs(key,67)*11):Math.round(15+tr*15)),ul=-1;/* รอบ 122: ฝึกเสริมกาย (เหมือนผู้เล่นหลอมกาย หลอมจิต ชุบร่างกาย อัปสงครามสำนัก) 0 ถึง 40 ขั้น ขั้นละ +6% ทุกค่า ผู้คนเก็บเงินแล้วซื้อเองหลังอุปกรณ์และระดับหลอมเต็ม ผู้นำของดินแดนฝึกมาแล้ว 30 ถึง 40 ขั้น เต็มที่แข็งแกร่งราวผู้เล่นที่อัปทุกอย่างเต็มในขั้นเดียวกัน */
  const spend=i=>{const res=pillP(st)*2;if(!gw||g<=res)return;if(gt<(mort?1:tCap(st))){const c=gearC(gt,st);if(g-res>=c){g-=c;gt++}}else if(rf<(mort?3:20)){const c=refC(rf,st);if(g-res>=c){g-=c;if(hs(key,i*13+5)<Math.max(.15,1-rf*.045))rf++;else if(rf>8&&hs(key,i*17+7)<.3)rf--}}else if(!mort&&uL<40){const c=pillP(st)*.8*(1+uL);if(g-res>=c){g-=c;uL++;ul=i}}};
  for(let i=Math.max(1,d-3650);i<=d;i++){const a=aInc(o,st);g+=a*dil*(.6+hs(key,i*3+1)*.8)-a*.5;if(!(g>0))g=0;
   if(inj>0){inj--;const hp=healP(st);if(inj>0&&g>=hp){g-=hp;inj=0}continue}
   if(st>=cap||hs(key,i*7+2)>=atp(st)*(dil<1?.5:1)){spend(i);continue}
   let ps=Math.max(.08,.62-st*.008)+(p5[4]-.5)*.2;const pp=pillP(st);if(g>=pp){g-=pp;ps+=.18}
   if(hs(key,i*11+3)<ps){st++;up=i;ups++}else{fl++;lf=i;inj=g>=healP(st)?2:7}}
  L={d,b,st,cap,inj,g:Math.round(g),up,ups,fl,lf,tr,dil,p5,gt,rf,uL,ul,eq:eqF(gt,rf,p5[4])*(1+.06*uL)};LIFE.set(k,L);if(LIFE.size>4000)LIFE.delete(LIFE.keys().next().value);return L}
 function stOf(o){const b=stBase(o);if(!grows(o))return(o.st=b);try{o.st=life(o).st}catch(e){o.st=b}return o.st}
 const attOf=(st,mort)=>{const r=step()-st;if(mort&&step()>=10&&r>=8)return 'awe';return r>=15?'awe':r>=5?'resp':r>-5?'peer':r>-15?'sen':'arr'};
 const GRT={awe:['{n}รีบคุกเข่าคำนับ ข้าน้อยคารวะท่านเซียน มีสิ่งใดให้ข้าน้อยรับใช้','{n}ก้มศีรษะต่ำจนแทบจรดพื้น ปราณของท่านกดทับจนข้าน้อยหายใจไม่ทั่วท้อง ท่านเซียนโปรดเมตตา','{n}ถอยไปครึ่งก้าวแล้วคำนับลึก ท่านผู้อาวุโสมาถึงที่นี่ เป็นวาสนาของข้าน้อยแท้ๆ'],
  resp:['{n}ประสานมือคำนับ ผู้น้อยคารวะท่านผู้อาวุโส','{n}ยืดตัวตรงแล้วคำนับ ท่านผู้อาวุโสมีธุระอันใด ผู้น้อยยินดีช่วย','{n}ยิ้มอย่างนอบน้อม ปราณของท่านลึกล้ำนัก ผู้น้อยขอคารวะ'],
  peer:['{n}ประสานมือ สหาย ยินดีที่ได้พบ','{n}พยักหน้าทักทาย ขั้นพลังเราใกล้กัน ไว้ประลองกันสักวันเถิดสหาย','{n}ยิ้มให้ สหายผู้ฝึกตน วันนี้ปราณฟ้าดินดีนัก'],
  sen:['{n}พยักหน้าเล็กน้อย สหายน้อย มีธุระอะไรกับข้า','{n}มองเจ้าตั้งแต่หัวจรดเท้า ฝีมือยังอ่อน แต่ดูมีแวว ว่ามาเถิด','{n}ไม่หันมาเต็มตัว ผู้น้อยเอ๋ย พูดสั้นๆ ข้ามีงานต้องทำ'],
  arr:['{n}เหลือบมองเจ้าแวบเดียว ผู้ฝึกตนขั้นนี้ก็กล้ามาทักข้า ว่ามาเร็วๆ','{n}แผ่ปราณออกมานิดเดียวจนเจ้ารู้สึกหนักอึ้ง เจ้าหนู รู้จักที่ต่ำที่สูงบ้างไหม','{n}หัวเราะเบาๆ คนจากทวีปรอบนอกขั้นนี้ อยู่ที่นี่ระวังตัวให้ดี']};
 const OUTER={low:['ทวีปรอบนอกหรือ ปราณที่นั่นเบาบาง คนที่นั่นฝึกร้อยปีได้เท่าคนที่นี่ฝึกสิบปี','ทุกปีมีคนจากทวีปรอบนอกข้ามทะเลมา ส่วนมากกลับไปไม่ถึงครึ่ง ทะเลดาวไม่ปรานีใคร','ได้ยินว่าทวีปรอบนอกมีสำนักแค่สามสำนัก ที่นี่แค่สำนักเล็กๆ ก็มีเป็นร้อย'],
  mid:['ได้ยินว่าทวีปรอบนอกมีหมู่บ้านลำธารใส ผู้ฝึกตนหน้าใหม่เริ่มจากล่ากระต่ายที่นั่น จริงไหมสหาย','เมืองหลวงเมฆาครามของทวีปรอบนอก ว่ากันว่ามีหอการค้าหมื่นสมบัติใหญ่โต แต่คงเทียบเมืองดาวสวรรค์ไม่ได้','เมืองตลาดมืดของทวีปรอบนอกมีผู้ดูแลทะเบียนก่อตั้งสำนัก คนที่มาจากที่นั่นหลายคนมีสำนักของตัวเอง'],
  high:['ท่านมาจากทวีปรอบนอกแต่ฝึกถึงขั้นนี้ ผู้คนในดินแดนใจกลางคงต้องเล่าขานกันไปอีกนาน','ผู้ฝึกตนจากทวีปรอบนอกที่แข็งแกร่งเท่าท่าน ข้าน้อยเคยได้ยินแต่ในตำนาน','ทวีปรอบนอกคงภูมิใจในตัวท่านมาก ปราณเบาบางยังฝึกได้ถึงขั้นนี้']};
 const RUM=['ว่ากันว่าเหนือขั้นหลอมความว่างเปล่ายังมีขั้นที่สูงกว่า ประตูอยู่ในแดนรอยแยกนภา แต่ยังไม่มีใครผ่านไปได้','ศิลาผนึกทั้งสี่ทิศของเทพมารโบราณอ่อนแรงลงทุกปี พระราชวังจึงประกาศให้รางวัลผู้ช่วยเสริมผนึก','จูเชว่ผู้ปกครองดาวไม่ยอมให้มีแคว้นระดับหกอื่นบนดาวนี้ สำนักใหญ่ทั้งห้าจึงสวามิภักดิ์',
  'สำนักเมฆฟ้ากับสำนักเลือดมารเกลียดกันมาหลายพันปี ผู้รับเชิญของฝ่ายหนึ่งเข้าอีกฝ่ายไม่ได้','หุบเขาโอสถพันปีไม่เคยสู้กับใคร แต่ใครทำร้ายหุบเขา ทั้งทวีปจะไม่มีโอสถใช้','สุสานจูเชว่อยู่หลังประตูผนึกเขาจูเชว่ ผู้ที่ผ่านทัณฑ์หลอมความว่างเปล่าเท่านั้นเข้าได้',
  'ดินแดนลับเปิดทุก 5 ชั่วโมง ครั้งละ 1 ชั่วโมง ผู้เฝ้าประตูอยู่ในทุกนคร','สงครามสำนักเปิดตอนสองทุ่มตรง ฆ่าอสูรได้แต้ม ฆ่าคนไม่ได้แต้ม','ทะเลดาวชั้นนอกบินสูงไม่ได้ อสูรนกลาดตระเวนอยู่เต็มฟ้า ต้องแล่นเรือไปอย่างเดียว',
  'ธารเทพไหลมาจากรอยที่เซียนองค์สุดท้ายเหาะผ่านฟ้า ผู้พิทักษ์ธารเทพเฝ้าอยู่มาหลายพันปี','สำนักหมื่นอสูรเลี้ยงลูกอสูรที่พ่อแม่ถูกล่า นำแก่นอสูรไปให้ เขายินดีรับเสมอ','ผู้ฝึกตนที่ฝีมือเกินเจ้าสำนัก สำนักจะยกย่องเป็นบรรพชนผู้รับเชิญ เจ้าสำนักต้องลุกคำนับ',
  'เมืองกบฏมารรับซื้อสมบัติประจำถิ่นของบอส ให้หินวิญญาณดี','ทัณฑ์สายฟ้าของผู้ฝึกตนขั้นสูงฟาดจนฟ้าคำรามไปทั้งแคว้น เมื่อคืนข้าเห็นฟ้าแลบทางเทือกเขาเมฆฟ้า','วังดาราปกครองทะเลดาวจากเมืองดาวสวรรค์ เกาะดาวชั้นนอกทุกเกาะขึ้นตรงต่อวัง'];
 const JOBL={lore:['ข้าเล่าตำนานให้คนฟังที่ลานกลางนครทุกเย็น','วันนี้ข้าจะเล่าเรื่องวิหคชาดกับเซียนองค์สุดท้าย'],guard:['ข้าเดินตรวจถนนตั้งแต่ฟ้ายังไม่สาง','เมื่อคืนมีคนก่อเรื่องที่ตลาด ข้าต้องเฝ้าเข้มขึ้น','หน้าที่ข้าคือดูแลความสงบ ใครก่อเหตุ ข้าจับส่งจวน'],
  fish:['ข้าซ่อมแหอยู่ ทะเลดาววันนี้คลื่นแรง','ปลาวิญญาณขึ้นเยอะช่วงเช้า ขายดีที่ตลาด'],trader:['ข้าจัดของบนแผงเร่ ของดีมาจากทุกนคร','ช่วงนี้แก่นอสูรราคาขึ้น คนแห่ไปเสริมศิลาผนึกกันหมด'],rogue:['ข้านั่งปรับลมปราณ ไม่สังกัดสำนักใด อิสระดี','ข้าเพิ่งกลับจากป่า บาดเจ็บนิดหน่อย'],
  elder:['ข้าเดินไปจุดธูปที่ศาลเจ้าทุกวัน','ข้าแก่แล้ว ฝึกมาสามร้อยปี ยังไม่กล้าแตะขั้นถัดไป'],courier:['ข้าวิ่งส่งสารทั่วนคร วันละหลายสิบฉบับ','จดหมายจากพระราชวังมาถึงเมื่อเช้า ทุกสำนักต้องส่งคนไปเสริมผนึก'],doctor:['ข้าดูอาการผู้บาดเจ็บจากป่า','แผลจากอสูรที่นี่ลึกกว่าทวีปรอบนอกมาก ต้องใช้โอสถของที่นี่'],
  shipw:['ข้าตรวจรอยร้าวท้องเรือที่ลานจอด','เรือจากทวีปรอบนอกมาถึงมักบอบช้ำ ข้าซ่อมให้ทุกลำ'],explorer:['ข้ากางแผนที่ทะเลดาว ยังมีเกาะที่ไม่มีใครวาดครบ','ข้าเพิ่งไปถึงแดนรอยแยกนภา ฟ้าที่นั่นแตกเป็นเสี่ยง'],inn:['ข้ายกน้ำชาไปส่งแขก วันนี้แขกเยอะ','แขกโต๊ะมุมคุยกันเรื่องดินแดนปิดผนึกทั้งคืน'],
  miner:['ข้าแบกแร่วิญญาณไปหอการค้า','สายแร่ในป่าเขาขุดซ้ำได้ทุกยี่สิบนาที'],hunter:['ข้าขัดพลั่วกับมีด เตรียมออกล่าสมบัติ','สมบัติซ่อนบางจุดต้องฟันเถาวัลย์ก่อน'],scholar:['ข้าอ่านคัมภีร์ เดินไปมาไม่ได้หยุด','คัมภีร์โบราณบอกว่าดาวดวงนี้มีผลึกดาวบำเพ็ญค้ำจุนอยู่'],
  flower:['ข้าจัดช่อดอกไม้วิญญาณ ปลูกไว้ให้นครสวยงาม','ดอกไม้วิญญาณบานตอนปราณฟ้าดินหนา'],disciple:['ข้าซ้อมกระบวนท่าเบาๆ ไม่อยากให้อาจารย์ผิดหวัง','ข้าเตรียมตัวสำหรับสงครามสำนัก']};
 const nm0=o=>String(o.n||'').replace(/ \(.*\)$/,'');
 function talk100(o,job){const p=NL.PM[o.hz||o.z]||{},st=stOf(o),mort=MORT.includes(o.role),at=attOf(st,mort),seed=strH(o.n),N=nm0(o);try{snd18('talk',.4)}catch(e){}
  const ol=at==='awe'||at==='resp'?OUTER.high:at==='peer'?OUTER.mid:OUTER.low;
  const it=[{t:pick(GRT[at],seed).replace('{n}',N+' '),i:1},{t:N+' อยู่ขั้น'+RNX(st)+' เจ้าอยู่ขั้น'+RN(step())+(mort&&st<10?' เขาเป็นคนธรรมดาที่เพิ่งเริ่มฝึก':''),i:1},
   {t:'ถามว่ากำลังทำอะไรอยู่',jb:1},{t:'ขอความรู้หรือให้ช่วยเรื่องงานของเขา',hp:1},{t:'ถามข่าวลือในดินแดนใจกลาง',ru:1},{t:'ถามว่าเขาคิดอย่างไรกับทวีปรอบนอก',ou:1},{t:'ถามเรื่อง'+(p.n||'ที่นี่'),ct:1},{t:'ถามว่าแถวนี้มีที่ไหนแนะนำบ้าง',rc:1},{t:'ถามว่าใครแข็งแกร่งที่สุดที่นี่',sg:1},{t:'ขอประลองฝีมือ (ไม่เอาชีวิต)',sp:1},{t:'ท้าศึกเดิมพันเงิน',bt:1},{t:'ลาก่อน',cl:1}];try{it.splice(2,0,{t:lifeLine(o),i:1})}catch(e){}if(o.lead)it.unshift({t:o.lead,i:1});
  menu(N,it,{ent:x=>{if(x.cl){close();return say(at==='awe'?N+' คำนับส่ง ข้าน้อยขอส่งท่านเซียน':at==='arr'?N+' โบกมือไล่ ไปเถิด':N+' ประสานมือลา ไว้พบกันใหม่')}
   if(x.i)return say(x.t);if(x.jb){let t='';try{t=lifeDo(o)}catch(e){}return say(N+' '+(t||pick((JOBL[o.role]||JOBL.rogue).filter(l=>!/บาดเจ็บ/.test(l)),seed+1)))}/* รอบ 109: ตอบตามสภาพจริงเท่านั้น ไม่ใช้ประโยคตายตัวที่อาจขัดกับความจริง */if(x.sp)return duel106(o);if(x.bt)return betMenu106(o);if(x.rc){let t='';try{t=recText(o)}catch(e){t='ข้าไม่แน่ใจเหมือนกัน'}return say(N+' '+t)}
   if(x.hp){if(at==='arr')say(N+' ถอนหายใจ ก็ได้ ข้าบอกครั้งเดียว');return job?job(o):say(N+' ไม่มีอะไรจะบอก')}
   if(x.ru)return say(N+' '+(at==='arr'?'ผู้น้อยอยากรู้หรือ ':at==='awe'?'ข้าน้อยได้ยินมาว่า ':'ได้ยินมาว่า ')+pick(RUM,seed+2+Math.floor(Date.now()/86400000)));
   if(x.ou)return say(N+' '+pick(ol,seed+3));if(x.sg)return say(N+' '+(at==='arr'?'ผู้น้อยถามเรื่องนี้ทำไม ก็ได้ ':'')+'คนที่แข็งแกร่งที่สุดที่นี่คือ '+NL.strong100(o.hz||o.z));
   if(x.ct){const lm=(p.lm||[]).map(l=>l[0]);return say(N+' '+(p.intro||'ที่นี่คือดินแดนใจกลาง')+(lm.length?' ที่ควรไปดูคือ '+lm.join(' '):''))}}})}
 /* ----- รอบ 105: ผู้คุมนคร ผู้มาเยือนระดับสูง และขั้นที่เหนือหลอมความว่างเปล่า (รวมกายา ตามลำดับขั้นในนิยาย 炼虚 แล้ว 合体) ----- */
 const RNX=s=>s>59?'รวมกายา ขั้น '+(s-59)+' เหนือขั้นที่ผู้ฝึกตนทั่วไปไปถึง':RN(s);
 const CLORD={nlc_raft:['ผู้คุมตลาดเรือนแพ','เฒ่าเจียงหลิว',30],nlc_stal:['ผู้คุมเกาะดาวแกร่ง','ซิงเหยียน',38],nlc_hub:['ผู้ว่าการวังดาราประจำเมือง','ซิงหลัว',52],nlc_coral:['แม่ทัพด่านปะการังแดง','หลิวไห่เฟิง',45],
  nlc_zhao:['เจ้าเมืองท่าแคว้นจ้าว','จ้าวอวิ๋นหมิง',35],nlc_chu:['เจ้าแคว้นฉู่','ฉู่เทียนเหอ',50],nlc_houfen:['เจ้าเมืองโหวเฟิน','โหวเฟิงเยว่',46],nlc_capital:['ผู้รักษานครหลวง','จูเชว่หลง',57],nlc_devil:['หัวหน้ากบฏมาร','ม่อเทียนเซี่ย',55],
  nlc_soul:['ผู้คุมเมืองวิญญาณหลอม','หลิงหุนจื่อ',54],nlc_holy:['นักพรตใหญ่แห่งธารเทพ','ชิงซวี',58]};
 const VIS=[['ผู้อาวุโสพเนจร','ไป๋อู๋เหิน'],['นักพรตไร้นาม','เฒ่าเมฆขาว'],['ผู้แสวงหามรรคา','ฮั่วเทียนหลิง'],['ศิษย์พี่ใหญ่วังดารา','ซิงอวี่'],['ผู้อาวุโสจากแคว้นแดนไกล','ม่อชิงซาน'],['บรรพชนสำนักที่ล่มสลาย','เยี่ยกู่'],['นักล่าอสูรทะเลนอก','ไห่หลาง']];
 const visDay=()=>{const d=dayKey(),h=strH(d),C=Object.keys(CLORD).concat(CS.map(c=>c.z)).filter(z=>NL.PM[z]);const L=[];for(let i=0;i<3;i++){const v=VIS[Math.floor(hs(h,i)*VIS.length)%VIS.length];if(L.some(x=>x.v===v))continue;L.push({v,z:C[Math.floor(hs(h,i+10)*C.length)%C.length],st:55+Math.floor(hs(h,i+20)*5)})}return{d,L}};
 let VSIG='';
 function buildLords(){let n=0;Object.keys(CLORD).forEach((z,i)=>{if(!NL.PM[z]||W.some(w=>w.npc==='citylord'&&w.z===z))return;const L=CLORD[z],p=PT(z,9,-60);put({z,n:L[0]+' '+L[1]+' (ผู้แข็งแกร่งที่สุดของที่นี่)',x:p[0],y:p[1],npc:'citylord',st:L[2],role:'elder',cs100:1});n++});
  const V=visDay();if(V.d!==VSIG){for(let i=W.length-1;i>=0;i--)if(W[i].vis104)W.splice(i,1);V.L.forEach((x,i)=>{const p=PT(x.z,11+i,-70);put({z:x.z,n:x.v[0]+' '+x.v[1]+' (ผู้มาเยือน)',x:p[0],y:p[1],npc:'visit104',st:x.st,role:'elder',vis104:1,cs100:1});n++});VSIG=V.d}return n}
 const strongest=z=>{const L=W.filter(w=>(w.hz||w.z)===z&&Number.isInteger(w.st)).concat(W.filter(w=>w.z===z&&/^nlf/.test(w.npc||'')).map(w=>Object.assign(w,{st:stOf(w)}))).sort((a,b)=>b.st-a.st);return L[0]||null};
 NL.strong100=z=>{const b=strongest(z),v=W.filter(w=>w.vis104&&w.z===z);return b?(nm0(b)+' ขั้น'+RNX(b.st)+(v.length?' วันนี้มีผู้มาเยือน '+v.map(w=>nm0(w)+' ขั้น'+RNX(w.st)).join(' '):'')):'ไม่รู้เหมือนกัน'};
 const lordTalk=n=>{const o=Object.assign({},n);talk100(o,()=>say(nm0(n)+' '+(n.vis104?'ข้าเดินทางผ่านมา ฟังว่าแถบนี้มีเรื่องน่าสนใจ อีกไม่นานก็ไปแล้ว':'ที่นี่อยู่ในความดูแลของข้า ใครก่อเรื่อง ข้าจัดการเอง')))};
 NPC7.citylord=lordTalk;NPC7.visit104=lordTalk;try{NPCDO.citylord='ผู้แข็งแกร่งที่สุดของเมือง';NPCDO.visit104='ผู้ฝึกตนระดับสูงที่แวะมาเยือน';VD.npc_citylord=.5;VD.npc_visit104=.5}catch(e){}
 setInterval(()=>{try{if(visDay().d!==VSIG)buildLords()}catch(e){}},60000);
 NL.talk100=talk100;
 NL.greet100=o=>{try{const st=stOf(o),at=attOf(st,MORT.includes(o.role));return pick(GRT[at],strH(o.n)).replace('{n}','')}catch(e){return 'สวัสดี'}};
 function elderMenu(n){const c=CSM[n.cs];if(!c)return say('ไม่พบสำนัก');const k=norm().j[c.id]?rk(c):-1,N=nm0(n),o=Object.assign({},n,{role:'elder'});
  const lead=k>=6?N+' ลุกขึ้นคำนับ ท่านเป็นถึง'+RK[k][1]+' ผู้อาวุโสผู้นี้ไม่กล้ารับคำนับของท่าน':k>=4?N+' ประสานมือ ท่าน'+RK[k][1]+' เรานับเป็นคนกันเอง':k>=1?N+' พยักหน้า ผู้รับเชิญของสำนัก ทำงานให้สำนักดีๆ แล้วตำแหน่งจะตามมา':'';
  o.lead=lead;talk100(o,()=>say(N+' '+pick(c.lore,strH(n.n))))}
 NPC7.cselder=elderMenu;NPC7.cseldero=elderMenu;try{NPCDO.cselder='ผู้อาวุโสฝ่ายในของสำนัก คุยฟังเรื่องสำนัก';NPCDO.cseldero='ผู้อาวุโสฝ่ายนอกของสำนัก คุยฟังเรื่องสำนัก';VD.npc_cselder=.5;VD.npc_cseldero=.5}catch(e){}
 const buildEld=()=>{let n=0;CS.forEach(c=>{const R0=rmOf(c.z,'cselder');ELD.forEach((e,i)=>{const nmE=e[0]+' '+ELN[c.id][i]+' '+c.n;if(W.some(w=>w.n===nmE))return;const zz=R0?R0.id:c.z,p=R0?[R0.X+26+i*6,R0.Y+5]:PT(c.z,6+i);
    W.push({z:zz,hz:c.z,n:nmE,x:p[0],y:p[1],npc:i?'cseldero':'cselder',cs:c.id,st:Math.max(0,c.ms-e[1]),cs100:1});n++})});return n};
 let RMLAST='';setInterval(()=>{try{if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z||!z.rm100){RMLAST='';return}if(z.id===RMLAST)return;RMLAST=z.id;say('เข้าสู่'+z.n+' '+(z.desc||''))}catch(e){}},1000);
 Object.assign(NPC7,{cshead:headMenu,cstask:taskMenu,csshop:shopMenu,csmed:medMenu,cslib:libMenu,palreg:palReg,paltreas:palTreas,paltrib:palTrib,hlspring:spring,hlaltar:altar,csseal0:seal,csseal1:seal,csseal2:seal,csseal3:seal});
 try{Object.assign(NPCDO,{cshead:'เป็นผู้รับเชิญของสำนัก ดูตำแหน่ง รับเบี้ยหวัด',cstask:'รับและส่งภารกิจประจำวันของสำนัก',csshop:'แลกของด้วยแต้มสำนัก',csmed:'นั่งสมาธิรับแต้มฝึกฝนวันละครั้ง',cslib:'อ่านเรื่องของสำนัก',palreg:'ดูยศ รับเบี้ยหวัด เลือกสิ่งที่แสดงกับชื่อ',paltreas:'แลกของด้วยแต้มราชสำนัก',paltrib:'ถวายแก่นอสูรรับแต้มราชสำนัก',hlspring:'อาบธารเทพ ฟื้นเลือดปราณ รับพร',hlaltar:'ถวายสมุนไพรรับชื่อเสียง',csseal0:'เสริมศิลาผนึก',csseal1:'เสริมศิลาผนึก',csseal2:'เสริมศิลาผนึก',csseal3:'เสริมศิลาผนึก'})}catch(e){}
 try{['cshead','cstask','csshop','csmed','cslib','palreg','paltreas','paltrib','hlspring','hlaltar','csseal0','csseal1','csseal2','csseal3','cseldero'].forEach(k=>{if(VD['npc_'+k]==null)VD['npc_'+k]=.5})}catch(e){}
 norm();build();build2();fixWild();
 const NPCT=['cshead','cstask','csshop','csmed','cslib'];
 const missing=()=>{const o=[];CS.forEach(c=>{if(!NL.PM[c.z]){o.push('ไม่มีสถานที่ '+c.n);return}NPCT.forEach(k=>{if(!W.some(w=>(w.hz||w.z)===c.z&&w.npc===k&&w.cs===c.id))o.push(c.n+' ขาด '+k)});if(W.filter(w=>isEld(w)&&w.cs===c.id).length<2)o.push(c.n+' ขาดผู้อาวุโส');if(W.filter(w=>w.npc==='cselder'&&w.cs===c.id).length>1)o.push(c.n+' ผู้อาวุโสชนิดคนซ้ำกัน')});
  ['palreg','paltreas','paltrib'].forEach(k=>{if(!W.some(w=>(w.hz||w.z)==='nlc_palace'&&w.npc===k))o.push('พระราชวังขาด '+k)});['hlspring','hlaltar'].forEach(k=>{if(!W.some(w=>(w.hz||w.z)==='nlc_holy'&&w.npc===k))o.push('แดนศักดิ์สิทธิ์ขาด '+k)});
  for(let i=0;i<4;i++)if(!W.some(w=>w.z==='nl60'&&w.npc==='csseal'+i&&w.si===i))o.push('ดินแดนปิดผนึกขาด '+SLN[i]);if(W.some(w=>w.npc==='csseal'))o.push('ศิลาผนึกยังใช้ชนิดคนเดิมซ้ำกัน');GR.forEach(g=>{if(NL.PM[g.z]&&!W.some(w=>(w.hz||w.z)===g.z&&w.npc===g.k))o.push('ขาด '+g.n)});Object.keys(CLORD).forEach(z=>{if(NL.PM[z]&&!W.some(w=>w.npc==='citylord'&&w.z===z))o.push('ไม่มีผู้คุมนคร '+z)});if(W.filter(w=>w.vis104).length>3)o.push('ผู้มาเยือนเกิน 3 คน');W.forEach(w=>{if((w.npc==='citylord'||w.vis104||isEld(w))&&!(Number.isInteger(w.st)&&w.st>=0&&w.st<=62))o.push('ขั้นพลัง NPC ผิด '+w.n)});RMS.forEach(d=>{const id='csr_'+d.hz+'_'+d.k;if(!Z.some(z=>z.id===id))o.push('ไม่มีห้อง '+d.n);else{if(!W.some(w=>w.rd104===id))o.push('ไม่มีประตูเข้า '+d.n);if(!W.some(w=>w.rx104===id))o.push('ไม่มีประตูออก '+d.n)}});
  W.forEach(w=>{if(w.cs100){const z=zoneAt(w.x,w.y);if(!z||z.id!==w.z)o.push('จุด '+w.n+' อยู่นอกเขตของตัวเอง')}});return o};
 const badSave=()=>{const o=[],c=S.cs100;if(!c||typeof c!=='object')return ['ไม่มีข้อมูล'];CS.forEach(s=>{['rep','pt'].forEach(k=>{const v=c[k]&&c[k][s.id];if(!(Number.isFinite(v)&&v>=0))o.push(k+' '+s.id+' ผิด')});if(!(c.j&&(c.j[s.id]===0||c.j[s.id]===1)))o.push('j '+s.id+' ผิด')});
  if(c.j&&c.j.cloud&&c.j.blood)o.push('เป็นผู้รับเชิญของสำนักที่เป็นศัตรูกันพร้อมกัน');if(!(Number.isFinite(c.pp)&&c.pp>=0))o.push('แต้มราชสำนักผิด');
  if(!c.c||['tn','md','sp','al','tr','sl','g4'].some(k=>!(Number.isFinite(c.c[k])&&c.c[k]>=0)))o.push('ตัวนับฉายาผิด');if(!c.dsp||!(c.dsp.t===0||c.dsp.t===1))o.push('ค่าที่แสดงกับชื่อผิด');return o};
 CHK.push(()=>{const o=[];try{const m=missing();if(m.length)o.push('สำนักใหญ่: '+m.slice(0,3).join(' '));const b=badSave();if(b.length)o.push('สำนักใหญ่ เซฟ: '+b.slice(0,3).join(' '));const w=wildBad();if(w.length)o.push('ร้านโอสถประจำถิ่น: '+w.slice(0,3).join(' '));
   const t=titleStr();if(typeof t!=='string'||/undefined|NaN/.test(t))o.push('ข้อความต่อท้ายชื่อผิด')}catch(e){o.push('สำนักใหญ่: ตรวจไม่สำเร็จ '+e)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(badSave().length){norm();fx.push(['cs100s','ซ่อมข้อมูลสำนักใหญ่ในเซฟ'])}if(missing().length){W.forEach(w=>{if(w.cs100){const z=zoneAt(w.x,w.y);if(!z||z.id!==w.z)w.dead100=1}});for(let i=W.length-1;i>=0;i--)if(W[i].dead100)W.splice(i,1);const n=build()+build2();if(n)fx.push(['cs100w','คืน NPC สำนักใหญ่ '+n+' คน'])}
   try{const X=window.__GDX;if(!Array.isArray(X)||GDN.some(g=>!X.some(a=>a&&a[0]===g[0]))){const Y=window.__GDX=Array.isArray(X)?X:[];GDN.forEach(g=>{if(!Y.some(a=>a&&a[0]===g[0]))Y.push(g)});fx.push(['cs100g','คืนหัวข้อคู่มือสำนักใหญ่'])}}catch(e){}
   if(wildBad().length){const n=fixWild();if(n)fx.push(['cs100z','คืนร้านโอสถประจำถิ่น '+n+' ร้าน'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{missing().forEach(t=>is.push('สำนักใหญ่: '+t));if(!MD.nlm60||!MD.nlb60)is.push('ดินแดนปิดผนึก: ไม่มีข้อมูลอสูร');
   CS.forEach(c=>{const C=stock(c),n=Object.keys(C).reduce((a,k)=>a+C[k].length,0);if(n<25)is.push('สำนักใหญ่: คลัง'+c.n+' มีของ '+n+' อย่าง น้อยเกินไป');Object.keys(C).forEach(k=>C[k].forEach(a=>{if(!(a[1]>0)||a[2]<1||a[2]>=RK.length)is.push('สำนักใหญ่: ราคาหรือตำแหน่งผิด '+a[0])}))});
   const P=pstock(),pn=Object.keys(P).reduce((a,k)=>a+P[k].length,0);if(pn<25)is.push('หอสมบัติราชวงศ์มีของ '+pn+' อย่าง น้อยเกินไป');Object.keys(P).forEach(k=>P[k].forEach(a=>{if(a[2]<1||a[2]>=TT.length)is.push('หอสมบัติราชวงศ์: ยศที่ต้องการผิด '+a[0])}));
   wildBad().forEach(t=>is.push('ร้านโอสถประจำถิ่น: '+t));GDN.forEach(g=>{if(!Array.isArray(window.__GDX)||!window.__GDX.some(a=>a&&a[0]===g[0]))is.push('คู่มือ: ไม่มีหัวข้อ '+g[0]);if(!g[1].length||g[1].some(t=>typeof t!=='string'||!t))is.push('คู่มือ: หัวข้อว่าง '+g[0])});CS.forEach(c=>{if(!(c.ms>=50&&c.ms<=59))is.push('สำนักใหญ่: ขั้นเจ้าสำนักผิด '+c.n)});['nlcore9','nlcore10'].forEach(k=>{if(!has(k))is.push('สำนักใหญ่: ไม่มีไอเทม '+k)});const p=NL.PM.nl60;if(p&&(p.r[2]-p.r[0]<400||p.r[3]-p.r[1]<400))is.push('ดินแดนปิดผนึก: เล็กกว่ากฎ')}catch(e){is.push('สำนักใหญ่: ตรวจตอนเริ่มไม่สำเร็จ '+e)}});
 /* ----- รอบ 106: ชีวิตประจำวัน ฐานะ อันดับ และการประลองกับผู้คนในดินแดนใจกลาง ----- */
 const F106=v=>Math.round(+v||0).toLocaleString('en-US');
 const NPD=()=>{let o=S.np106;if(!o||typeof o!=='object'||Array.isArray(o))o=S.np106={};const k=dayKey();if(o.d!==k){o.d=k;o.n=0;o.f={}}
  o.n=Number.isFinite(o.n)&&o.n>=0?Math.min(99,o.n|0):0;if(!o.f||typeof o.f!=='object'||Array.isArray(o.f))o.f={};o.w=Number.isFinite(o.w)&&o.w>=0?o.w|0:0;o.l=Number.isFinite(o.l)&&o.l>=0?o.l|0:0;
  if(!o.g||typeof o.g!=='object'||Array.isArray(o.g))o.g={};Object.keys(o.g).forEach(q=>{if(!Number.isFinite(o.g[q]))delete o.g[q]});const ks=Object.keys(o.g);if(ks.length>300)ks.slice(0,ks.length-300).forEach(q=>delete o.g[q]);return o};
 const npBad=()=>{const o=S.np106;if(o==null)return false;return typeof o!=='object'||Array.isArray(o)||!(Number.isFinite(o.n)&&o.n>=0)||!(Number.isFinite(o.w)&&o.w>=0)||!(Number.isFinite(o.l)&&o.l>=0)||!o.f||typeof o.f!=='object'||!o.g||typeof o.g!=='object'||Object.keys(o.g).some(q=>!Number.isFinite(o.g[q]))};
 const nGold=o=>{const v=NPD().g[String(o.n)];return Math.max(0,Math.round(life(o).g-(Number.isFinite(v)?v:0)))};
 const wealthOf=o=>{const L=life(o),a=aInc(o,L.st),g=nGold(o);return g<a?'ยากจน':g<10*a?'พอมีพอกิน':g<40*a?'มีฐานะ':'ร่ำรวย'};
 const agoT=n=>n<=0?'วันนี้':n===1?'เมื่อวาน':n+' วันก่อน';
 function lifeDo(o){const st=stOf(o);try{const t=NL.pr111?NL.pr111.doing(o):'';if(t)return t}catch(e){}if(grows(o)&&o.ac&&o.ac.st==='away'&&o.ac.tz&&NL.PM[o.ac.tz]){const hm=NL.PM[(o.hm7&&o.hm7.hz)||o.z];return 'ข้านั่งเรือโดยสารมาค้าขายที่'+NL.PM[o.ac.tz].n+' บ่ายสี่โมงจะนั่งเรือกลับ'+(hm?hm.n:'บ้าน')}if(grows(o)&&o.ac&&o.ac.st==='tripgo')return 'ข้ากำลังไปท่าเรือ จะนั่งเรือไปค้าขายต่างเมือง';if(grows(o)&&o.ac&&o.ac.st==='out'&&o.ac.wz)return 'ข้าออกมาล่าอสูรที่'+((NL.PM[o.ac.wz]||{}).n||'ป่านี้')+' ได้แก่นอสูรแล้วจะเอาไปขายที่ตลาด';if(!grows(o))return 'ข้าอยู่ขั้น'+RNX(st)+' มานานแล้ว ขั้นถัดไปต้องใช้เวลาอีกหลายร้อยปี วันๆ ดูแลที่นี่และฝึกตนเงียบๆ';
  const L=life(o),hr=new Date().getHours(),mort=MORT.includes(o.role),w=wealthOf(o);
  if(L.inj>0)return 'ข้าบาดเจ็บจากการทะลวงขั้นล้มเหลว '+(w==='ยากจน'?'ไม่มีเงินซื้อโอสถรักษา ต้องพักฟื้นเองอีก '+L.inj+' วัน':'กินโอสถรักษาอยู่ อีกไม่นานก็หาย');
  if(L.dil<1)return hr<12?'ข้ายังไม่อยากลุกจากเตียง งานการเอาไว้ก่อน':'ข้านั่งดื่มชาเล่นหมากรุกทั้งวัน เงินก็ร่อยหรอลงทุกที';
  if(L.st<L.cap&&hs(strH(o.n),dN()*5+hr)<.12)return 'ข้ากำลังเตรียมปิดด่านทะลวงขั้น เก็บเงินซื้อโอสถไว้แล้ว ขอให้ฟ้าเป็นใจ';
  if(mort)return hr<6?'ข้าตื่นก่อนไก่ขันเตรียมของไปทำงาน':hr<17?((JOBL[o.role]||[]).filter(l=>!/บาดเจ็บ|เพิ่งกลับ/.test(l))[Math.abs(strH(o.n))%Math.max(1,(JOBL[o.role]||[]).length)]||'ข้าทำงานหาเงินอยู่ พอว่างก็ฝึกลมหายใจตามที่ผู้ฝึกตนสอน'):hr<21?'ข้าเลิกงานแล้ว ไปซื้อกับข้าวที่ตลาด':'ข้าพักผ่อนอยู่บ้าน';
  return hr<6?'ข้านั่งสมาธิบ่มเพาะปราณตั้งแต่ฟ้ายังไม่สาง':hr<11?'ข้าเพิ่งกลับจากล่าอสูรและเก็บสมุนไพรที่ป่านอกนคร เดี๋ยวจะเอาไปขายที่ตลาด':hr<14?'ข้าอยู่ที่ตลาด ขายของที่หามาได้แล้วซื้อโอสถ':hr<18?'ข้าฝึกกระบวนท่าและวิชาให้คล่องมือ':hr<22?'ข้านั่งฟังข่าวที่โรงเตี๊ยม':'ข้าปิดประตูนั่งสมาธิ'}
 const P5T=p=>[(p[1]>.66?'ช่างพูดช่างคุย':p[1]<.33?'เงียบขรึม':''),(p[2]>.66?'ใจดีมีน้ำใจ':p[2]<.33?'ถือตัว':''),(p[3]>.66?'ใจร้อน':p[3]<.33?'ใจเย็น':''),(p[0]>.66?'ชอบเรียนรู้วิชาใหม่':p[0]<.33?'ยึดวิชาเดิม':'')].filter(Boolean).join(' ');
 function lifeLine(o){const st=stOf(o),L=life(o),d=dN(),p=L.p5||[];let t=nm0(o)+' ขั้น'+RNX(st)+' พลังรวม '+F106(nPow(st,L.eq))+' อุปกรณ์ระดับ '+L.gt+' หลอม +'+L.rf+' ฝึกเสริมกาย '+(L.uL|0)+' ขั้น'+' พรสวรรค์'+(p[4]>.8?'สูงมาก':p[4]>.6?'ดี':p[4]>.35?'ปานกลาง':'ต่ำ')+' นิสัย'+(L.dil>1?'ขยัน':L.dil<1?'ขี้เกียจ':'ทั่วไป')+(P5T(p)?' '+P5T(p):'')+' ฐานะ'+wealthOf(o)+(grows(o)&&o.ac?' ตอนนี้'+actLine(o):'');
  if(grows(o)){if(L.up>=0)t+=' ทะลวงขั้นล่าสุด'+agoT(d-L.up);if(L.inj>0)t+=' ตอนนี้บาดเจ็บ';else if(st>=L.cap)t+=' ขั้นนี้สูงสุดที่ไปได้ในที่นี้แล้ว'}else t+=' อยู่ขั้นนี้มานาน';return t}
 let DB106=0;
 const SPN=()=>{let bm=1;(S.known||[]).forEach(id=>{const k=SK[id];if(k&&!k.passive&&!k.heal&&!k.buff&&k.m>bm)bm=k.m});return Math.min(bm,3)};
 function why106(o){const N=nm0(o),st=stOf(o),at=attOf(st,MORT.includes(o.role)),P=NPD(),k=String(o.n),L=life(o);
  if(DB106)return 'การประลองครั้งก่อนยังไม่จบ';try{const r=NL.pr111?NL.pr111.why(o):'';if(r)return r}catch(e){}try{const zq=zoneAt(S.x,S.y);if(zq&&zq.sg108)return 'บนเรือโดยสารห้ามประลอง รอลงเรือก่อน'}catch(e){}try{if(window.__SAFE9&&window.__SAFE9.safeAt9(S.x,S.y))return (typeof PWSAFE187==='function'&&PWSAFE187((zoneAt(S.x,S.y)||{}).id,S.x,S.y)===true)?'ในบ่อแช่น้ำวิญญาณเป็นเขตปลอดภัย ห้ามต่อสู้ ขึ้นจากบ่อก่อน':'ตรงนี้เป็นจุดเกิดของผู้ที่เพิ่งเข้าแผนที่ ห้ามต่อสู้ เดินออกไปให้พ้นจุดเกิดก่อน'}catch(e){}if(!(S.hp>0))return 'เจ้ายังฟื้นไม่ได้ ประลองไม่ได้';
  if(MORT.includes(o.role)&&st<10)return N+' โบกมือ ข้าเป็นแค่คนหาเลี้ยงชีพ วิชาต่อสู้ไม่พอจะประลองกับใคร';
  if(at==='awe')return N+' รีบคุกเข่า ข้าน้อยไม่บังอาจประลองกับท่าน ขั้นพลังของท่านสูงกว่าข้าน้อยมากนัก';
  if(at==='arr')return N+' หัวเราะ ขั้นนี้อยากประลองกับข้า กลับไปฝึกอีกร้อยปีเถิด (ขั้นต่างกันเกิน 15 ขั้น เขาไม่รับประลอง)';
  if(L.inj>0)return N+' ยังบาดเจ็บอยู่ ขอพักฟื้นก่อน หายแล้วค่อยประลองกัน';if(P.f[k])return 'วันนี้เจ้าประลองกับ '+N+' ไปแล้ว พรุ่งนี้ค่อยมาใหม่';
  if(P.n>=10)return 'วันนี้เจ้าประลองครบ 10 ครั้งแล้ว ร่างกายต้องพักฟื้น พรุ่งนี้ค่อยมาใหม่';if(S.hp<mhp()*.5)return 'เลือดต้องเกินครึ่งจึงประลองได้';
  const cost=Math.round(mqi()*.1);if(S.qi<cost)return 'ลมปราณไม่พอ ต้องใช้ '+F106(cost);return ''}
 /* ----- รอบ 107: ประลองเป็นการต่อสู้จริง -----
  ผู้ประลองปรากฏเป็นคู่ต่อสู้จริงข้างตัวเจ้า ค่าพลังเท่ากับพลังรวมของเขา (ขั้น อุปกรณ์ ระดับหลอม พรสวรรค์) เจ้าใช้ทักษะและการตีของเจ้าเองตามปกติ
  เขาเดินเข้าหา ฟันด้วยการตีปกติตามระบบอสูร และใช้วิชาที่เขาเรียนไว้ (ปรับตามขั้นและนิสัย) มีลมปราณจำกัด รักษาตัวเองได้ถ้าเรียนวิชารักษา
  พลังใกล้กันสู้นาน พลังห่างกันจบเร็ว เลือดฝ่ายใดเหลือไม่ถึงหนึ่งในสิบ การประลองจบทันที ไม่มีใครตาย เกิน 3 นาทีตัดสินจากเลือดที่เหลือ หนีออกเกิน 15 ก้าวถือว่าแพ้ */
 const DLK='dl106';const DL={m:null,iv:0};
 /* รอบ 255 (B255-01): คู่ประลองเป็นคนไม่ใช่อสูร ลงทะเบียนเสียงคน (ชักอาวุธ ฟันกระบี่ กระทบตัว หายใจ) ขนาดตัวคน และความเร็วเดินคน ไว้ในตารางเสียงและตารางเดิน ก่อนเกิดตัว */
 const dlReg=()=>{try{const A=window.__AUDIO;if(A&&A.MVOX&&!A.MVOX[DLK])A.MVOX[DLK]={call:'unsheathe',atk:'sw_sword',hurt:'hit_leather',die:'thud_b',br:'breath',r:1,g:.8};const Z=window.__MSIZE;if(Z&&!Z[DLK])Z[DLK]=[1,.2];const M=window.__MAI;if(M&&M.MSPD&&!(M.MSPD[DLK]>0))M.MSPD[DLK]=300}catch(e){}};
 const nSkills=(o,st)=>{const L=life(o),O=L.p5?L.p5[0]:.5,all=Object.keys(SK).filter(id=>{const k=SK[id];return k&&!k.passive&&!k.buff&&!k.heal&&Number.isFinite(k.m)}).sort((a,b)=>SK[a].m-SK[b].m);
  const n=Math.max(1,Math.min(all.length,1+Math.floor(st/6)+(O>.7?1:O<.3?-1:0)));const att=all.slice(0,n).slice(-3),hl=Object.keys(SK).find(id=>SK[id]&&SK[id].heal&&!SK[id].passive);return{att,heal:st>=10&&hl&&O>.25?hl:null}};
 function dlEnd(win,why){const m=DL.m;if(!m)return;const D=m.duel;DL.m=null;clearInterval(DL.iv);DL.iv=0;DB106=0;
  try{m.dead=Date.now();const i=MS.indexOf(m);if(i>=0)MS.splice(i,1)}catch(e){}try{delete MD[DLK];delete MRM[DLK]}catch(e){}try{if(target===m)target=null}catch(e){}
  const P=NPD(),N=D.N,amt=D.amt,k=D.k,sec=Math.round((Date.now()-D.t0)/1000);
  if(win){P.w++;let t='เจ้าชนะ '+N+' ในการประลอง '+sec+' วินาที'+(why?' '+why:'');if(amt){mny('duel,w,'+amt,()=>{S.coin=Math.floor(+S.coin||0)+amt});P.g[k]=(P.g[k]||0)+amt;t+=' ได้เงินเดิมพัน '+F106(amt)+' เหรียญทอง'}
   if(D.st>=step()-4){const xp=Math.round(RAT(Math.min(R.length-1,D.st))[3]*.03);if(xp>0){xpg('dux,'+Math.min(R.length-1,D.st)+','+step(),()=>{S.exp+=xp});t+=' ได้แต้มฝึกฝน '+F106(xp)}}else t+=' ฝีมือเขาต่ำกว่าเจ้ามาก เจ้าไม่ได้เรียนรู้อะไรเพิ่ม';
   const A0=D.p5[2],N0=D.p5[3];try{sfx('capwin')}catch(e){}say(t+' '+N+(N0>.7?' กำหมัดแน่น ครั้งหน้าข้าไม่แพ้แน่':A0>.6?' ประสานมือยอมรับ ฝีมือท่านยอดเยี่ยมจริง':' ถอนหายใจ ยอมรับความพ่ายแพ้'))}
  else{P.l++;let t='เจ้าแพ้ '+N+' ในการประลอง '+sec+' วินาที'+(why?' '+why:'');if(amt){mny('duel,l,'+amt,()=>{S.coin=Math.max(0,Math.floor(+S.coin||0)-amt)});P.g[k]=(P.g[k]||0)-amt;t+=' เสียเงินเดิมพัน '+F106(amt)+' เหรียญทอง'}
   try{sfx('caplose')}catch(e){}say(t+' '+N+' เจ้าเหลือเลือด '+F106(S.hp))}
  try{save()}catch(e){}}
 /* รอบ 119: ประลองตามพลังรวมจริงทั้งสองฝ่าย เดิมความเสียหายของผู้เล่นคูณวิชา อุปกรณ์ และผลพิเศษอาวุธ แต่เลือดของผู้คนคิดจากตารางขั้นเท่านั้น ผู้เล่นพลังสามพันล้านจึงชนะผู้คนพลังหมื่นล้านในสองท่า
    ตอนนี้ความเสียหายที่ผู้คนรับได้ต่อวินาทีจำกัดตามอัตราส่วนพลังรวม (พลังเท่ากันราวร้อยละ 6 ต่อวินาที ผู้เล่นแข็งกว่าสามเท่าราวร้อยละ 18) และความเสียหายที่ผู้เล่นได้รับอย่างน้อยตามอัตราส่วนเดียวกัน ใครพลังรวมสูงกว่าชนะจริง */
 function dlClamp(m){const D=m&&m.duel;if(!D||!MD[DLK])return;const now=Date.now(),rate=MD[DLK].hp*Math.min(.35,.06/Math.max(1e-6,D.rr));D.bud=Math.min(rate*2.5,D.bud+rate*Math.max(0,now-D.bt)/1000);D.bt=now;if(!Number.isFinite(D.hp0))D.hp0=m.hp;
  const fl=D.hp0-D.bud;if(m.hp<fl){m.hp=Math.max(1,fl)}D.bud=Math.max(0,D.bud-(D.hp0-m.hp));D.hp0=m.hp}
 function dlTick(){const m=DL.m;if(!m)return;const D=m.duel,now=Date.now();try{dlClamp(m);
   const z=zoneAt(S.x,S.y);if(!(S.hp>0))return dlEnd(false,'เจ้าหมดสติ');if(!z||z.id!==m.z||Math.hypot(S.x-m.x,S.y-m.y)>15)return dlEnd(false,'เพราะเจ้าออกจากลานประลอง');
   if(D.lose)return dlEnd(false,'');if(m.hp<=MD[DLK].hp*.1)return dlEnd(true,'');if(now-D.t0>180000){const a=m.hp/MD[DLK].hp,b=S.hp/mhp();return dlEnd(b>a,'หมดเวลา ตัดสินจากเลือดที่เหลือ')}
   D.qi=Math.min(D.mq,D.qi+D.mq*.01*.3);if(now<D.nx)return;D.nx=now+2200+Math.random()*2600;const d=Math.hypot(S.x-m.x,S.y-m.y);
   if(D.sk.heal&&m.hp<MD[DLK].hp*.35&&D.qi>=D.mq*.15&&now-(D.ht||0)>12000){D.qi-=D.mq*.15;D.ht=now;const h=Math.round(MD[DLK].hp*.12);m.hp=Math.min(MD[DLK].hp,m.hp+h);try{sfx('cast')}catch(e){}return say(D.N+' ใช้'+SK[D.sk.heal].n+' ฟื้นเลือด '+F106(h))}
   const L=D.sk.att.filter(id=>(SK[id].rng||1.5)>=d&&D.qi>=D.mq*.05);if(!L.length)return;const id=L[Math.floor(Math.random()*L.length)],k=SK[id];D.qi-=D.mq*.05;
   let dm=Math.max(1,Math.round(MD[DLK].atk*k.m*(.8+Math.random()*.4)*100/(100+defn())));dm=hard36(m,dm,1);if(!godOn())S.hp-=dm;medCut183();try{sfx('cast')}catch(e){}
   say(D.N+' ใช้'+k.n+' ใส่เจ้า เสียเลือด '+F106(dm)+' เหลือ '+F106(S.hp));if(D.lose)return dlEnd(false,'')}catch(e){try{bugLog('รอบ 107','ประลองผิดพลาด '+e)}catch(x){}dlEnd(false,'การประลองถูกยุติ')}}
 function duel106(o,amt){const N=nm0(o),st=stOf(o),P=NPD(),k=String(o.n),L=life(o),why=why106(o);if(why)return say(why);if(DL.m)return say('การประลองครั้งก่อนยังไม่จบ');
  const cost=Math.round(mqi()*.1);
  if(amt){amt=Math.floor(+amt||0);if(!(amt>=1))return say('เงินเดิมพันไม่ถูกต้อง');if(Math.floor(+S.coin||0)<amt)return say('เจ้ามีเหรียญทองไม่พอเดิมพัน');if(nGold(o)<amt)return say(N+' ส่ายหน้า เงินข้าไม่พอเดิมพันขนาดนั้น')}
  const z=zoneAt(S.x,S.y);if(!z)return say('ที่นี่ประลองไม่ได้');let px=null,py=null;for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[3,0],[0,3]]){const x=S.x+dx,y=S.y+dy;if(x<0||y<0)continue;const q=zoneAt(x,y);if(q&&q.id===z.id&&!solidAt(x,y)){px=x;py=y;break}}
  if(px==null)return say('ที่ตรงนี้แคบเกินไป ถอยออกไปที่โล่งก่อนแล้วค่อยประลอง');
  const ns=nStat(st,L.eq),sk=nSkills(o,st);MD[DLK]={n:N,lv:st+1,hp:Math.max(1,Math.round(ns.mhp*(L.inj>0?.6:1))),atk:Math.max(1,Math.round(ns.atk)),def:Math.round(ns.def),aspd:1500,xp:0,it:[],duel:1};MRM[DLK]=st;dlReg();
  S.qi-=cost;P.n++;P.f[k]=1;DB106=1;mode='play';mn=null;try{sfx('caparena')}catch(e){}
  try{spawn(z,DLK,px,py)}catch(e){DB106=0;return say('เริ่มประลองไม่สำเร็จ')}const m=MS[MS.length-1];m.tmp=1;m.ag=1;m.duel={N,k,st,amt:amt||0,t0:Date.now(),nx:Date.now()+2500,rr:Math.max(1e-6,nPow(st,L.eq))/Math.max(1,myPow()),hp0:m.hp,bud:0,bt:Date.now(),mq:Math.max(1,ns.mqi),qi:ns.mqi,sk,p5:L.p5||[.5,.5,.5,.5,.5],lose:0};
  DL.m=m;try{target=m}catch(e){}DL.iv=setInterval(dlTick,300);
  say('เริ่มสู้กับ '+N+(amt?' เดิมพัน '+F106(amt)+' เหรียญทอง':'')+' เลือดเหลือไม่ถึงหนึ่งในสิบแพ้ ออกห่างเกิน 15 ก้าวแพ้')}
 window.__DL106={clamp:m=>{try{dlClamp(m)}catch(e){}},end:m=>{if(m&&DL.m===m)dlEnd(true,'')},on:()=>!!DL.m,lose:m=>{if(m&&m.duel)m.duel.lose=1}};
 /* ----- รอบ 107: ตัวควบคุมการกระทำของผู้คนแต่ละคน (เดินจริง ไปทำงานจริง ออกนอกเมืองจริง) -----
  ทุกคนมีตารางชีวิตตามเวลาจริงและนิสัย (ข้อมูลการใช้เวลาของคนจริง: นอนราว 8 ถึง 9 ชั่วโมง ทำงานราว 8 ชั่วโมงสำหรับคนทำงานเต็มเวลา พักผ่อนและพบปะราว 5 ชั่วโมง คนขยันทำงานหนักกว่าและรวยกว่า)
  ช่วงเวลาที่ต้องทำอะไร ตัวควบคุมเลือกที่หมาย: บ้าน ตลาด โรงเตี๊ยม ลานฝึก หรือออกจากเมืองไปล่าอสูรในป่าระดับที่เหมาะกับขั้นของตัวเอง
  ผู้คนในนครที่เจ้าอยู่ และผู้คนที่ออกล่าในป่าที่เจ้าอยู่ เดินทีละก้าวจริงหลบอาคาร คนในที่อื่นคิดตำแหน่งตามตาราง พอเจ้าไปถึงก็อยู่ตรงที่ควรอยู่ */
 const ACT_N={yield:'หลีกทางให้ขบวนผู้ยิ่งใหญ่',tripgo:'เดินไปท่าเรือเพื่อนั่งเรือไปต่างเมือง',away:'นั่งเรือไปค้าขายต่างเมือง',tripback:'นั่งเรือกลับบ้าน',home:'อยู่บ้าน',sleep:'นอนหลับ',market:'ซื้อขายที่ตลาด',inn:'นั่งที่โรงเตี๊ยม',train:'ฝึกวิชาที่ลานฝึก',out:'ออกล่าอสูรนอกเมือง',back:'กลับเข้าเมือง',work:'ทำงาน',sec:'ปิดด่านฝึกตน',rest:'พักฟื้นอาการบาดเจ็บ'};
 const homeOf=w=>{if(!w.hm7)try{Object.defineProperty(w,'hm7',{value:{x:w.x,y:w.y,z:w.z,hz:w.hz||w.z},writable:true,configurable:true,enumerable:false})}catch(e){w.hm7={x:w.x,y:w.y,z:w.z,hz:w.hz||w.z}}return w.hm7};
 const spotC={};
 function spots(hz){const c=spotC[hz];if(c&&c.n===W.length)return c;const p=NL.PM[hz];if(!p)return null;const inZ=w=>(w.hz||w.z)===hz&&w.z===hz;
  const mk=W.filter(w=>inZ(w)&&/^(trade|nlbuy|nls_|mj54|sw63|forge22)/.test(String(w.npc||''))),inn=W.filter(w=>inZ(w)&&w.npc==='nlinn'),gate=W.filter(w=>w.z===hz&&w.go&&(()=>{const q=zoneAt(w.go.x,w.go.y);return q&&q.id!==hz&&!q.inn})());
  const r=p.r,cx=Math.round((r[0]+r[2])/2),cy=Math.round((r[1]+r[3])/2);
  return spotC[hz]={n:W.length,mk:mk.length?mk:[{x:cx,y:cy}],inn:inn.length?inn:[{x:cx+6,y:cy+4}],gate:gate.length?gate:[{x:r[0]+3,y:cy}],tr:{x:cx-10,y:cy-8}}}
 const wildFor=st=>{let b=null;NL.P.forEach(p=>{if(p.city||!Z.some(z=>z.id===p.id))return;if(p.min<=st&&(!b||p.min>b.min))b=p});return b};
 const TRIPR=['trader','rogue','explorer','courier','hunter','scholar','doctor'];
 function trip7(w){const L=life(w);if(!TRIPR.includes(w.role)||L.inj>0||L.dil<1)return '';const H=Math.abs(strH(w.n));if(hs(H,dN()*3+11)>=.12)return '';const h=homeOf(w).hz,C=(()=>{try{return SGP}catch(e){return []}})().filter(c=>c!==h&&NL.PM[c]);return C.length?C[(H+dN())%C.length]:''}
 function plan7(w,hr){const L=life(w),mort=MORT.includes(w.role),C=L.dil,P=L.p5||[.5,.5,.5,.5,.5];
  {const tz=hr>=9&&hr<17?trip7(w):'';if(tz){if(w.ac)w.ac.tz2=tz;return hr<10?'tripgo':hr<16?'away':'tripback'}}
  if(L.inj>0)return hr<22&&hr>=8&&L.g>healP(L.st)?'market':'rest';if(hr>=23||hr<5)return 'sleep';if(hr<6)return C>1?'train':'sleep';
  if(L.st<L.cap&&hs(strH(w.n),dN()*5+hr)<.08)return 'sec';
  if(C<1){/* คนขี้เกียจ ตื่นสาย นั่งโรงเตี๊ยม */return hr<11?'sleep':hr<18?'inn':hr<21?'market':'home'}
  const hunt=!mort&&L.st>=6&&wildFor(L.st);
  if(hr<11)return hunt&&hs(strH(w.n),dN())<.55+(C>1?.25:0)?'out':(mort?'work':'train');
  if(hr<13)return 'market';if(hr<17)return hunt&&C>1&&hs(strH(w.n),dN()+7)<.5?'out':(mort?'work':'train');if(hr<20)return P[1]>.5?'inn':'market';return 'home'}
 function dest7(w,a){const h=homeOf(w),Sp=spots(h.hz),H=strH(w.n);if(!Sp)return{x:h.x,y:h.y,z:h.z};const pk=L=>L[Math.abs(H)%L.length],jit=(o,r)=>({x:Math.max(0,o.x+((H>>3)%(2*r+1)+(2*r+1))%(2*r+1)-r),y:Math.max(0,o.y+((H>>7)%(2*r+1)+(2*r+1))%(2*r+1)-r),z:h.hz});
  const dock=c=>{try{const d=cen8(c);return{x:Math.round(d.x),y:Math.round(d.y)+1}}catch(e){return pk(Sp.gate)}};if(a==='tripgo'||a==='tripback')return Object.assign(dock(h.hz),{z:h.hz});
  if(a==='away'){const tz=w.ac&&w.ac.tz2,S2=tz&&spots(tz);if(S2)return{x:S2.mk[Math.abs(H)%S2.mk.length].x+((H>>4)%5)-2,y:S2.mk[Math.abs(H)%S2.mk.length].y+((H>>8)%5)-2,z:tz}}
  if(a==='market')return jit(pk(Sp.mk),3);if(a==='inn')return jit(pk(Sp.inn),2);if(a==='train')return jit(Sp.tr,5);if(a==='out'||a==='back')return Object.assign({},pk(Sp.gate),{z:h.hz});return{x:h.x,y:h.y,z:h.z}}
 const OCC=new Set();const okXY=(z,x,y)=>{if(!(x>=0&&y>=0)||OCC.has(z+':'+x+','+y))return false;const q=zoneAt(x,y);return !!q&&q.id===z&&!solidAt(x,y)};
 const mv7=(w,z,x,y)=>{OCC.delete(w.z+':'+w.x+','+w.y);w.z=z;w.x=x;w.y=y;OCC.add(z+':'+x+','+y)};/* ไม่ให้ยืนทับช่องเดียวกับใคร */
 const free7=(z,x,y)=>{for(let r=0;r<=4;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(okXY(z,x+dx,y+dy))return[x+dx,y+dy]}return null};
 function step7(w,tx,ty){const dx=Math.sign(tx-w.x),dy=Math.sign(ty-w.y);if(!dx&&!dy)return 0;for(const[a,b]of[[dx,dy],[dx,0],[0,dy],[dy,dx],[-dy,-dx]]){if(!a&&!b)continue;const x=w.x+a,y=w.y+b;if(okXY(w.z,x,y)){mv7(w,w.z,x,y);return 1}}return -1}
 const AC7={on:0,n:0,err:0,stuck:0};
 function goWild(w){const L=life(w),p=wildFor(L.st);if(!p)return false;const r=p.r,H=Math.abs(strH(w.n));const x=r[0]+20+H%Math.max(1,r[2]-r[0]-40),y=r[1]+20+(H>>5)%Math.max(1,r[3]-r[1]-40);const f=free7(p.id,x,y);if(!f)return false;mv7(w,p.id,f[0],f[1]);w.ac.wz=p.id;return true}
 function goHome(w){const h=homeOf(w),Sp=spots(h.hz),g=Sp?Sp.gate[Math.abs(strH(w.n))%Sp.gate.length]:h;const f=free7(h.hz,g.x,g.y)||free7(h.hz,h.x,h.y);if(f)mv7(w,h.hz,f[0],f[1]);else mv7(w,h.z,h.x,h.y);w.ac.wz=''}
 function tick7(w,hr,live){if(!grows(w))return;stBase(w);const h=homeOf(w);let a=w.ac;if(!a)a=w.ac={st:'home',since:Date.now(),bk:0,wz:''};const want=plan7(w,hr);
  /* รอบ 111: ขบวนผู้ยิ่งใหญ่ผ่านใกล้ หยุดหลีกทาง คนธรรมดาคุกเข่า ผู้ฝึกตนประสานมือ ขบวนพ้นไปแล้วทำต่อตามเดิม */
  {let pq='';try{pq=live&&NL.pr111?NL.pr111.near(w):''}catch(e){}if(pq){if(a.st!=='yield'){a.st='yield';a.since=Date.now();a.bk=0}a.yn=pq;return}if(a.st==='yield'){a.st=want;a.since=Date.now();a.yn=''}}
  /* รอบ 109: เดินทางด้วยเรือโดยสาร ไปท่าเรือที่บ้าน ขึ้นเรือ ไปเดินตลาดเมืองปลายทาง แล้วนั่งเรือกลับ คนเดิมทั้งไปและกลับ */
  if(a.tz&&want!=='away'){const f=(()=>{try{const d=cen8(h.hz);return free7(h.hz,Math.round(d.x),Math.round(d.y)+1)}catch(e){return null}})()||free7(h.hz,h.x,h.y);if(f)mv7(w,h.hz,f[0],f[1]);else mv7(w,h.z,h.x,h.y);a.tz='';a.st=want;a.since=Date.now();return}
  if(want==='away'){const tz=a.tz2;if(!tz||!NL.PM[tz]){a.st='home';return}if(a.wz){a.wz=''}if(w.z!==tz){let d;try{d=cen8(tz)}catch(e){const r=NL.PM[tz].r;d={x:r[0]+12,y:r[1]+1000}}const f=free7(tz,Math.round(d.x),Math.round(d.y)+1);if(!f)return;mv7(w,tz,f[0],f[1]);a.tz=tz;a.st='away';a.since=Date.now();return}a.tz=tz;a.st='away';const t2=dest7(w,'away');if(live){step7(w,t2.x,t2.y)}else if(okXY(tz,t2.x,t2.y))mv7(w,tz,t2.x,t2.y);return}
  if(want==='tripgo'&&a.wz){goHome(w)}
  if(want!=='out'&&a.wz){/* ถึงเวลากลับ คนที่อยู่ป่ากลับเข้าประตูเมือง */goHome(w);a.st='back';a.since=Date.now()}
  if(want==='out'&&a.wz){if(live&&Math.random()<.25){const nx=w.x+(Math.random()<.5?-1:1),ny=w.y+(Math.random()<.5?-1:1);if(okXY(w.z,nx,ny))mv7(w,w.z,nx,ny)}return}
  if(a.st!==want&&a.st!=='back'){a.st=want;a.since=Date.now();a.bk=0}const t=dest7(w,a.st==='back'?'market':a.st);
  if(!live){if(a.st==='out'){if(goWild(w))return}if(!(w.z===h.hz&&w.x===t.x&&w.y===t.y)){OCC.delete(w.z+':'+w.x+','+w.y);const f=free7(h.hz,t.x,t.y)||free7(h.hz,h.x,h.y);if(f)mv7(w,h.hz,f[0],f[1]);else mv7(w,h.z,h.x,h.y)}if(a.st==='back')a.st='market';return}
  const r=step7(w,t.x,t.y);if(r===0){if(a.st==='out')goWild(w);else if(a.st==='back')a.st='market';a.bk=0}else if(r<0){a.bk++;if(a.bk>12){/* ติดซอยนาน เปลี่ยนไปทำอย่างอื่นที่บ้าน */const f=free7(h.z,h.x,h.y);if(f)mv7(w,h.z,f[0],f[1]);a.st='home';a.bk=0;AC7.stuck++}}else a.bk=0}
 let AC7Z='';
 setInterval(()=>{try{if(!W.length)return;AC7.on=1;const hr=new Date().getHours(),z=zoneAt(S.x,S.y),zid=z?(z.hz||z.id):'';const enter=zid!==AC7Z;AC7Z=zid;let n=0;OCC.clear();W.forEach(w=>{if(w.npc)OCC.add(w.z+':'+w.x+','+w.y)});
   W.forEach(w=>{if(!grows(w)||isEld(w))return;const h=homeOf(w),live=(h.hz===zid&&w.z===h.hz&&!enter)||(w.ac&&w.ac.wz&&w.ac.wz===(z&&z.id)&&!enter)||(w.ac&&w.ac.tz&&w.ac.tz===zid&&!enter);if(!live&&!enter&&(Date.now()-((w.ac&&w.ac.lt)||0))<60000)return;if(w.ac)w.ac.lt=Date.now();tick7(w,hr,live);n++});AC7.n=n}catch(e){AC7.err++;if(AC7.err<3)try{bugLog('รอบ 107','ตัวควบคุมผู้คนผิดพลาด '+e)}catch(x){}}},700);
 function actLine(w){if(!grows(w))return '';const a=w.ac,st=a?a.st:'home';return (ACT_N[st]||'อยู่ในเมือง')+(a&&a.wz&&NL.PM[a.wz]?' ที่'+NL.PM[a.wz].n:'')}
 const act7Bad=()=>{const o=[];let n=0;for(const w of W){if(n>=4)break;if(!grows(w)||!w.ac)continue;if(!(Number.isFinite(w.x)&&Number.isFinite(w.y))||w.x<0||w.y<0){o.push(nm0(w)+' พิกัดผิด');n++;continue}const q=zoneAt(w.x,w.y);if(!q||q.id!==w.z){o.push(nm0(w)+' อยู่นอกเขตของตัวเอง');n++;continue}
   if(!ACT_N[w.ac.st]){o.push(nm0(w)+' สถานะการกระทำผิด '+w.ac.st);n++;continue}if(w.ac.wz&&!NL.PM[w.ac.wz]){o.push(nm0(w)+' ไปป่าที่ไม่มีอยู่');n++}else if(w.ac.tz&&!NL.PM[w.ac.tz]){o.push(nm0(w)+' นั่งเรือไปเมืองที่ไม่มีอยู่');n++}}return o};
 function betMenu106(o){const why=why106(o);if(why)return say(why);const N=nm0(o),b=Math.min(nGold(o),Math.floor(+S.coin||0)),A0=[...new Set([.01,.05,.1].map(f=>Math.floor(b*f)))].filter(v=>v>=1);
  if(!A0.length)return say(Math.floor(+S.coin||0)<1?'เจ้าไม่มีเหรียญทองเดิมพัน':N+' ส่ายหน้า ตอนนี้ข้าไม่มีเงินพอจะเดิมพัน');
  menu('ศึกเดิมพันกับ '+N+' เลือกจำนวนเงิน แพ้เสียเท่าที่เดิมพัน',A0.map(v=>({t:'เดิมพัน '+F106(v)+' เหรียญทอง',v})).concat([{t:'ไม่เดิมพันแล้ว',x:1}]),{ent:x=>{if(x.x){mode='play';mn=null;return say('ยกเลิกศึกเดิมพัน')}duel106(o,x.v)}})}
 const ptName=z=>z==='ps'?'สำนักของเจ้า':((NL.PM[z]&&NL.PM[z].n)||z);
 function rankAll(){const L=[],seen=new Set();W.forEach(w=>{const z=(w.hm7&&w.hm7.hz)||w.hz||w.z;if(!NL.PM[z]||w.npc==='sgpass'||w.pr111||w.npc==='pr111v')return;let st=null;
   if(w.npc==='cshead'){const c=CSM[w.cs]||CS.find(q=>q.z===z);if(c)st=c.ms}else if(GRM[w.npc])st=GRM[w.npc].ms;else if(Number.isInteger(w.st)||/^nlf\d/.test(String(w.npc||'')))st=stOf(w);
   if(!Number.isInteger(st))return;const n=nm0(w),key=n+'|'+z;if(seen.has(key))return;seen.add(key);L.push({w,z,st,p:nPow(st,life(w).eq),n})});
  try{const p=S.ps;if(p&&Array.isArray(p.npcs)&&typeof window.__NPCST84==='function')p.npcs.forEach(q=>{if(q&&q.n){const st=Math.max(0,window.__NPCST84(q)|0);L.push({w:null,z:'ps',st,p:(()=>{try{const v=window.__FOPOW?window.__FOPOW(q):NaN;return Number.isFinite(v)&&v>0?v:nPow(st,1.5)}catch(e){return nPow(st,1.5)}})(),n:String(q.n)})/* รอบ 172: พลังรวมศิษย์ของเจ้าสูตรเดียวกับข้อมูลศิษย์ */}})}catch(e){}
  L.sort((a,b)=>b.p-a.p||(a.n<b.n?-1:1));return L}
 const rowT=(e,i)=>{let t='อันดับ '+(i+1)+' '+e.n+' แห่ง'+ptName(e.z)+' ขั้น'+RNX(e.st)+' พลังรวม '+F106(e.p);if(e.w&&grows(e.w)){const L=life(e.w);if(L.inj>0)t+=' บาดเจ็บอยู่';else if(L.up>=0&&dN()-L.up<=7)t+=' เพิ่งทะลวงขั้น'}return t};
 const nearOf=e=>{if(!e.w)return false;const z=zoneAt(S.x,S.y);return !!z&&z.id===e.w.z&&dist(S,e.w)<=8};
 function detail106(e,back){if(!e.w){try{if(window.__FOINFO&&window.__FOINFO(e.n,back))return}catch(x){}return say(e.n+' ศิษย์สำนักของเจ้า ขั้น'+RNX(e.st)+' พลังรวม '+F106(e.p))}const o=e.w,it=[{t:lifeLine(o),i:1},{t:nm0(o)+' บอกว่า '+lifeDo(o),i:1}];
  if(nearOf(e))it.push({t:'ขอประลองฝีมือ (ไม่เอาชีวิต)',sp:1},{t:'ท้าศึกเดิมพันเงิน',bt:1});else it.push({t:'เขาอยู่ไกล ต้องเดินไปหาก่อนจึงประลองได้ ('+ptName(e.z)+')',i:1});
  it.push({t:'กลับไปรายชื่อ',bk:1},{t:'ปิดเมนู',x:1});menu(e.n,it,{ent:x=>{if(x.x){mode='play';mn=null;return say('ปิดเมนู')}if(x.bk)return back();if(x.i)return say(x.t);if(x.sp)return duel106(o);if(x.bt)return betMenu106(o)}})}
 function list106(title,L,back){if(!L.length)return say('ไม่มีรายชื่อ');const show=()=>menu(title,L.slice(0,100).map((e,i)=>({t:rowT(e,e.ri!=null?e.ri:i),e})).concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return back();if(x.e)detail106(x.e,show)}});show()}
 A.npcrank=function(){let L;try{L=rankAll()}catch(e){try{bugLog('รอบ 106','จัดอันดับไม่สำเร็จ '+e)}catch(x){}return say('จัดอันดับไม่สำเร็จ ลองใหม่อีกครั้ง')}L.forEach((e,i)=>e.ri=i);
  const mp=myPow(),mi=L.filter(e=>e.p>mp).length+1,top=L[0];try{snd18('talk',.3)}catch(e){}
  menu('อันดับความแข็งแกร่ง '+L.length+' คน เจ้าเทียบได้อันดับที่ '+mi,
   [{t:'อันดับรวม 1 ถึง 100',v:'all'},{t:'ดูอันดับแยกตามสถานที่',v:'city'},{t:'ผู้ที่ทะลวงขั้นสำเร็จในเจ็ดวันนี้',v:'up'},{t:'ผู้ที่อยู่ใกล้เจ้าตอนนี้ ท้าประลองได้',v:'near'},{t:'กฎของผู้คนในดินแดนใจกลาง',v:'rule'},{t:'ปิดเมนู',x:1}],
   {ent:x=>{if(x.x){mode='play';mn=null;return say('ปิดเมนูอันดับ')}const bk=()=>A.npcrank();
    if(x.v==='all')return list106('อันดับรวม 1 ถึง 100',L,bk);
    if(x.v==='up'){const d=dN(),U=L.filter(e=>e.w&&grows(e.w)&&(q=>q.up>=0&&d-q.up<=7)(life(e.w)));return U.length?list106('ผู้ที่ทะลวงขั้นในเจ็ดวันนี้ '+U.length+' คน',U,bk):say('เจ็ดวันนี้ยังไม่มีใครทะลวงขั้นสำเร็จ')}
    if(x.v==='near'){const U=L.filter(nearOf);return U.length?list106('ผู้ที่อยู่ใกล้เจ้า '+U.length+' คน',U,bk):say('ไม่มีผู้ฝึกตนอยู่ใกล้เจ้าในระยะ 8 ก้าว')}
    if(x.v==='rule')return menu('กฎของผู้คนในดินแดนใจกลาง',RULE106.map(t=>({t,i:1})).concat([{t:'กลับ',bk:1}]),{ent:y=>{if(y.bk)return bk();say(y.t)}});
    if(x.v==='city'){const Zs=[...new Set(L.map(e=>e.z))];const pick=()=>menu('เลือกสถานที่',Zs.map(z=>({t:ptName(z)+' '+L.filter(e=>e.z===z).length+' คน',z})).concat([{t:'กลับ',bk:1}]),{ent:y=>{if(y.bk)return bk();const U=L.filter(e=>e.z===y.z);list106('อันดับใน'+ptName(y.z)+' '+U.length+' คน',U,pick)}});return pick()}}})};
 const RULE106=['ผู้คนในดินแดนใจกลางใช้ตารางขั้นพลังเดียวกับผู้เล่น พลังรวมคิดสูตรเดียวกับปุ่ม L คือ โจมตี บวกป้องกันคูณสอง บวกเลือดสูงสุดหารสิบ บวกลมปราณสูงสุดหารยี่สิบ',
  'ทุกคนมีเงินของตัวเอง คนขยันออกล่าอสูร เก็บสมุนไพร ทำงาน แล้วนำของไปขายที่ตลาด คนขี้เกียจรายได้น้อย เงินร่อยหรอลงเรื่อยๆ',
  'ทุกคนเลื่อนขั้นได้เหมือนผู้เล่น ขั้นต่ำทะลวงง่าย ขั้นสูงทะลวงยาก ใครมีเงินซื้อโอสถก่อนปิดด่าน โอกาสสำเร็จสูงขึ้น',
  'ทะลวงล้มเหลวแล้วบาดเจ็บ มีเงินซื้อโอสถรักษาหายในสองวัน คนยากจนต้องพักฟื้นเองเจ็ดวัน ระหว่างบาดเจ็บไม่รับประลอง',
  'ลำดับชั้นของโลกไม่เปลี่ยน ผู้อาวุโสสำนักขึ้นได้ไม่เกินเจ้าสำนัก ชาวเมืองขึ้นได้ไม่เกินผู้คุมนคร คนธรรมดาที่ไม่ได้ฝึกตนจริงจังขึ้นได้ไม่เกินขั้น 12',
  'เจ้าสำนัก ผู้คุมนคร จูเชว่ ผู้พิทักษ์ธารเทพ แม่ทัพเฝ้าผนึก และผู้มาเยือน อยู่ปลายขั้นมานาน ขั้นถัดไปต้องใช้เวลาหลายร้อยปี',
  'ขอประลองฝีมือหรือท้าศึกเดิมพันได้เมื่ออยู่ใกล้ ไม่เกิน 8 ก้าว ใช้ลมปราณหนึ่งในสิบ เลือดต้องเกินครึ่ง วันละ 10 ครั้ง ต่อคนวันละครั้ง ไม่เอาชีวิตใคร',
  'คนที่ขั้นสูงกว่าเจ้าเกิน 15 ขั้นไม่ลดตัวมาประลอง คนที่ขั้นต่ำกว่าเจ้าเกิน 15 ขั้นไม่กล้าประลองกับเจ้า ชนะคนที่ขั้นไม่ต่ำกว่าเจ้าเกิน 4 ขั้นได้แต้มฝึกฝน',
  'ใครทะลวงขั้นสำเร็จ ผู้คนในนครนั้นเล่าขานกัน เจ้าจะได้ยินข่าวเมื่ออยู่ในนครนั้น'];
 const ANN106=new Set();
 function annUp106(){if(mode!=='play')return;const z=zoneAt(S.x,S.y);if(!z)return;const zz=z.hz||z.id;if(!NL.PM[zz])return;const d=dN();
  const w=W.find(q=>(q.hz||q.z)===zz&&grows(q)&&!ANN106.has(d+'|'+q.n)&&(()=>{const L=LIFE.get(String(q.n));return !!L&&L.d===d&&L.up===d})());if(!w)return;ANN106.add(d+'|'+w.n);
  say(nm0(w)+' ทะลวงสู่ขั้น'+RNX(w.st)+' สำเร็จวันนี้')}
 const lifeAll=()=>{let n=0;W.forEach(w=>{if(grows(w)){const o=w.st;stOf(w);if(w.st!==o)n++}});return n};
 /* รอบ 278: คำนวณครั้งแรกใครมาก่อนก็ได้ ตัวจับเวลา 3 วินาทีหรือตัวซ่อมรอบแรก ไม่นับเป็นการซ่อม (รอบ 277 ทำให้เปิดเกมเร็วขึ้น ตัวซ่อมจึงมาก่อนและจดว่าซ่อมทุกครั้งที่เปิดเกม 11 เครื่อง) */
 let LF1=0;const life1=()=>{if(LF1)return;LF1=1;try{lifeAll()}catch(e){try{bugLog('รอบ 106','คำนวณชีวิตผู้คนไม่สำเร็จ '+e)}catch(x){}}};setTimeout(life1,3000);
 setInterval(()=>{try{lifeAll();annUp106()}catch(e){}},60000);
 const lifeBad=()=>{const o=[];let n=0;W.forEach(w=>{if(!grows(w)||n>=4)return;const L=life(w);if(!Number.isInteger(w.st)||w.st<0||w.st>62){o.push('ขั้นพลังผิด '+nm0(w));n++}else if(w.st>L.cap){o.push(nm0(w)+' ขั้นเกินเพดาน');n++}else if(!(L.g>=0)){o.push(nm0(w)+' เงินผิด');n++}
   else if(isEld(w)){const c=CSM[w.cs];if(c&&w.st>=c.ms){o.push(nm0(w)+' ขั้นเท่าหรือเกินเจ้าสำนัก');n++}}});return o};
 KEYS['S+F6']='npcrank';if(!MAIN.some(m=>m[1]==='S+F6'))MAIN.push(['อันดับความแข็งแกร่งของผู้คน NPC (Shift+F6)','S+F6']);
 try{const pd=document.getElementById('pad');if(pd&&!pd.querySelector('[data-code="S+F6"]')){const e=document.createElement('button');e.tabIndex=-1;e.onmousedown=ev=>ev.preventDefault();e.textContent='อันดับ NPC';e.setAttribute('aria-label','ปุ่ม อันดับความแข็งแกร่งของผู้คน NPC ท้าประลองได้');e.setAttribute('data-code','S+F6');e.onclick=()=>{if(mode==='input')return;handle({code:'F6',shiftKey:true});render()};pd.appendChild(e)}}catch(e){}
 CHK.push(()=>{const o=[];try{if(npBad())o.push('ประลองผู้คน: ค่าในเซฟผิด');lifeBad().forEach(t=>o.push('ชีวิตผู้คน: '+t));act7Bad().forEach(t=>o.push('ตัวควบคุมผู้คน: '+t));if(DL.m&&(!MS.includes(DL.m)||!MD[DLK]))o.push('ประลอง: คู่ประลองหายระหว่างประลอง');if(KEYS['S+F6']!=='npcrank'||typeof A.npcrank!=='function')o.push('อันดับผู้คน: ปุ่ม Shift F6 ไม่พร้อม');
   if(!document.querySelector('#pad [data-code="S+F6"]'))o.push('อันดับผู้คน: ไม่มีปุ่มสัมผัส');}catch(e){o.push('ชีวิตผู้คน: ตรวจไม่สำเร็จ '+e)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(npBad()){NPD();fx.push(['np106','ซ่อมข้อมูลประลองผู้คนในเซฟ'])}if(DL.m&&(!MS.includes(DL.m)||!MD[DLK])){DL.m=null;clearInterval(DL.iv);DL.iv=0;DB106=0;fx.push(['dl107','ยุติการประลองที่ค้าง'])}if(act7Bad().length){W.forEach(w=>{if(grows(w)&&w.ac){const h=homeOf(w);const q=zoneAt(w.x,w.y);if(!(Number.isFinite(w.x)&&Number.isFinite(w.y))||!q||q.id!==w.z||!ACT_N[w.ac.st]||(w.ac.wz&&!NL.PM[w.ac.wz])||(w.ac.tz&&!NL.PM[w.ac.tz])){w.z=h.z;w.x=h.x;w.y=h.y;w.ac={st:'home',since:Date.now(),bk:0,wz:''};OCC.clear()}}});fx.push(['ac107','ส่งผู้คนที่หลงทางกลับบ้าน'])}if(!LF1)life1();if(lifeBad().length){LIFE.clear();lifeAll();fx.push(['life106','คำนวณขั้นพลังผู้คนใหม่'])}
   if(KEYS['S+F6']!=='npcrank'){KEYS['S+F6']='npcrank';fx.push(['key106','คืนปุ่ม Shift F6'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const L=rankAll();if(L.length<500)is.push('อันดับผู้คน: มีเพียง '+L.length+' คน น้อยเกินไป');if(L.some(e=>!Number.isFinite(e.p)||e.p<=0))is.push('อันดับผู้คน: พลังรวมผิด');
   lifeBad().forEach(t=>is.push('ชีวิตผู้คน: '+t));if(!Number.isFinite(myPow()))is.push('อันดับผู้คน: พลังรวมของเจ้าผิด');[0,30,59,61].forEach(s=>{if(!(nPow(s)>0))is.push('อันดับผู้คน: พลังขั้น '+s+' ผิด')})}catch(e){is.push('อันดับผู้คน: ตรวจไม่สำเร็จ '+e)}});
 NL.ac107={tick:(w,hr,l)=>tick7(w,hr,l),trip:w=>trip7(w)};NL.life106={life:o=>life(o),rank:()=>rankAll().length,pow:nPow,dN};
 /* ----- รอบ 108: ผู้คนตอบแชทและแนะนำจากของจริง -----
  ทุกคำตอบสร้างจากข้อมูลในเกมตอนนั้นเท่านั้น สถานที่ ร้าน ผู้คน ป่า และระยะทางที่บอก มีอยู่จริงทั้งหมด ห้ามพูดถึงสิ่งที่ไม่มี
  แชทแผนที่: คนที่อยู่ในแผนที่เดียวกันใกล้เจ้าตอบ ถ้าเรียกชื่อ คนนั้นตอบ แชทโลก: คนช่างคุยจากที่ต่างๆ ตอบบ้างเป็นครั้งคราว
  คนช่างคุยตอบบ่อยและยาว คนเงียบขรึมตอบสั้นหรือไม่ตอบ คนใจร้อนเจอคำหยาบแล้วโต้กลับ ท่าทีและสรรพนามเป็นไปตามขั้นพลังเทียบกัน ข้อความนี้เห็นเฉพาะเจ้า */
 const DIR8=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<2&&Math.abs(dy)<2)return 'ตรงนี้';const n=dy<-Math.abs(dx)/2?'เหนือ':dy>Math.abs(dx)/2?'ใต้':'',e=dx>Math.abs(dy)/2?'ตะวันออก':dx<-Math.abs(dy)/2?'ตะวันตก':'';return 'ทาง'+(n&&e?n+'ค่อน'+e:n||e)+' '+Math.round(Math.hypot(dx,dy))+' ก้าว'};
 const realOf=(zid,re)=>W.filter(w=>w.z===zid&&w.npc&&re.test(String(w.n||'')+' '+String(w.npc||''))).map(w=>({w,d:Math.hypot(w.x-S.x,w.y-S.y)})).sort((a,b)=>a.d-b.d);
 const huntFor=s=>{const L=NL.P.filter(p=>!p.city&&Z.some(z=>z.id===p.id)&&p.min<=s).sort((a,b)=>b.min-a.min);return L.slice(0,2)};
 function recText(o){const z=zoneAt(S.x,S.y),zid=z?z.id:'',out=[],me=step();
  const H=huntFor(me);if(H.length)out.push('ถ้าจะล่าอสูรให้คุ้มกับขั้นของเจ้า ลองไป'+H.map(p=>p.n).join(' หรือ ')+' ไปด้วยเรือเหาะ ขึ้นเรือแล้วเลือกเดินทางไกล');
  const sh=realOf(zid,/ร้าน|โอสถ|ศาสตรา|เกราะ|nls_|trade|แลกเงิน/)[0];if(sh)out.push(nm0(sh.w)+' อยู่'+DIR8(S,sh.w));
  const inn=realOf(zid,/โรงเตี๊ยม|nlinn/)[0];if(inn)out.push('พักฟื้นได้ที่'+nm0(inn.w)+' '+DIR8(S,inn.w));
  const tg=realOf(zid,/tgpost|tgreg/)[0];if(tg)out.push('ถ้าอยากค้าขายข้ามเมือง ไปที่'+nm0(tg.w)+' '+DIR8(S,tg.w));
  const lm=W.filter(w=>w.z===zid&&w.lm).map(w=>({w,d:Math.hypot(w.x-S.x,w.y-S.y)})).sort((a,b)=>a.d-b.d)[0];if(lm)out.push('ที่น่าแวะดูคือ'+nm0(lm.w)+' '+DIR8(S,lm.w));
  return out.length?out.join(' '):'ข้าเองก็ไม่รู้จักที่ไหนแถวนี้มากนัก ลองถามยามประจำนครดู เขารู้ทางทุกซอก'}
 const CH8={n:0,err:0,last:0,q:0};
 const INT8=[['ins',/โง่|ควาย|กาก|ห่วย|เฮงซวย|สวะ|ไอ้สัตว์|ไร้ประโยชน์|อ่อนหัด/],['thx',/ขอบคุณ|ขอบใจ|thank/i],['greet',/สวัสดี|หวัดดี|ดีจ้า|ดีครับ|ดีค่ะ|ทักทาย|hello|\bhi\b/i],['rec',/ที่ไหน|แนะนำ|ไปไหนดี|ควรไป|ล่าที่|เก็บเลเวล|อัพที่|ฟาร์ม/],['guild',/สมาคม|หอการค้า|ค้าขาย/],['trade',/ขาย|ซื้อ|ราคา|เท่าไร|เท่าไหร่|ร้าน/],['strong',/ใครเก่ง|แข็งแกร่ง|อันดับ|เก่งสุด|โหดสุด/],['duel',/ประลอง|ท้าสู้|สู้กัน|pvp/i],['realm',/ขั้น|ทะลวง|ระดับพลัง/],['news',/ข่าว|มีอะไรใหม่|ลือ/],['time',/กี่โมง|เวลาเท่าไร/],['help',/ช่วยด้วย|ยังไง|อย่างไร|ทำไง|วิธี/],['who',/ใครอยู่|ชื่ออะไร|เป็นใคร/]];
 const ADR8={awe:'ท่านเซียน',resp:'ท่านผู้อาวุโส',peer:'สหาย',sen:'สหายน้อย',arr:'เจ้าหนู'};
 function reply8(o,intent,msg){const st=stOf(o),L=life(o),p=L.p5||[.5,.5,.5,.5,.5],at=attOf(st,MORT.includes(o.role)),A0=ADR8[at],me=step(),N=nm0(o),hz=o.hm7?o.hm7.hz:(o.hz||o.z);
  const T={greet:()=>p[1]>.6?'สวัสดี'+A0+' วันนี้ปราณฟ้าดินดี ไปไหนมาหรือ':p[1]<.33?'อืม':'สวัสดี'+A0,
   thx:()=>p[2]>.5?'ไม่เป็นไร'+A0+' ช่วยกันได้ก็ช่วย':'อืม',
   ins:()=>p[3]>.6||p[2]<.33?(why106(o)?'ปากดีนักนะ ระวังคำพูดไว้':'ปากดีนักนะ ถ้าแน่จริงมาหาข้า อยู่'+DIR8(S,o)+' แล้วขอประลองกันตรงๆ'):'ใจเย็นๆ '+A0+' คำพูดแบบนี้ไม่ช่วยให้ใครแข็งแกร่งขึ้น',
   rec:()=>recText(o),
   guild:()=>{const g=W.find(w=>w.npc==='tgreg');return g?'สมาคมพ่อค้าสี่ธาตุรับสมาชิกที่'+((NL.PM[g.hz]||{}).n||'เมืองดาวสวรรค์')+' ในหอการค้าสี่ธาตุ สมาชิกซื้อของเมืองหนึ่งไปขายอีกเมืองได้กำไร ทุกนครมีจุดค้าขายของสมาคม':'ข้าไม่รู้เรื่องสมาคมเลย'},
   trade:()=>{const z=zoneAt(S.x,S.y),sh=realOf(z?z.id:'',/ร้าน|nls_|แลกเงิน|tgpost/).slice(0,2);return sh.length?sh.map(e=>nm0(e.w)+' '+DIR8(S,e.w)).join(' และ '):'แถวนี้ไม่มีร้านค้า'},
   strong:()=>{try{return 'ที่'+((NL.PM[hz]||{}).n||'นี่')+' คนที่แข็งแกร่งที่สุดคือ '+NL.strong100(hz)}catch(e){return 'ข้าไม่รู้หรอก'}},
   duel:()=>{const w=why106(o);return w?'ตอนนี้ยังประลองกันไม่ได้ '+w:'ได้สิ ข้าอยู่'+DIR8(S,o)+' เดินมาหาแล้วคุยกับข้า เลือกขอประลองฝีมือ'},
   realm:()=>'ข้าอยู่ขั้น'+RNX(st)+' เจ้าอยู่ขั้น'+RN(me)+(L.up>=0&&dN()-L.up<=3?' ข้าเพิ่งทะลวงขั้นได้ไม่กี่วันนี้เอง':L.inj>0?' ข้าเพิ่งทะลวงล้มเหลว ยังบาดเจ็บอยู่':''),
   news:()=>{const d=dN(),u=W.find(w=>(w.hm7?w.hm7.hz:w.z)===hz&&grows(w)&&(q=>q&&q.d===d&&q.up===d)(LIFE.get(String(w.n))));return u?'วันนี้ '+nm0(u)+' ทะลวงสู่ขั้น'+RNX(u.st)+' สำเร็จ ทั้งเมืองพูดถึงกัน':'ได้ยินมาว่า '+pick(RUM,strH(o.n)+d)},
   time:()=>'ตอนนี้ '+new Date().getHours()+' นาฬิกา ข้า'+(actLine(o)||'อยู่ในเมือง'),
   help:()=>'กด U ฟังคู่มือทีละเรื่อง ถ้าหาทางไม่เจอ กด M เลือกที่ที่จะไปแล้วกด Shift N เดินไป',
   who:()=>'ข้า'+N+' ขั้น'+RNX(st)+(P5T(p)?' คนเขาว่าข้า'+P5T(p):''),
   where:()=>{const z=placeIn(msg);return z?placeAns(z):recText(o)},ship:()=>'ท่าเรือสมาคมเรือเหาะมีทุกนครในดินแดนใจกลาง'+(()=>{const z=zoneAt(S.x,S.y),d=z&&W.find(w=>w.npc==='sgdock'&&w.z===z.id);return d?' ท่าเรือของที่นี่อยู่'+DIR8(S,d):''})()+' กด Enter ที่ท่าเรือดูเรือที่จอดอยู่',
   chat:()=>lifeDo(o)};
  let t=(T[intent]||T.chat)();if(p[1]<.33&&t.length>90)t=t.split(' ').slice(0,12).join(' ');return t}
 function pickResp(kind,msg,zid){const cand=W.filter(w=>{if(kind==='map'){if(w.z!==zid||Math.hypot(w.x-S.x,w.y-S.y)>30)return false}else if(!NL.PM[(w.hm7&&w.hm7.hz)||w.hz||w.z])return false;return grows(w)||Number.isInteger(w.st)});
  if(!cand.length)return null;const named=cand.find(w=>msg.includes(nm0(w).split(' ').pop())||msg.includes(nm0(w)));if(named)return{w:named,named:1};
  const L=cand.filter(w=>{const p=life(w).p5||[];return kind==='map'||p[1]>.6});if(!L.length)return null;let best=null,bv=-1;L.forEach(w=>{const v=(life(w).p5||[.5,.5])[1]+Math.random()*.6;if(v>bv){bv=v;best=w}});return best?{w:best}:null}
 window.__NPCCHAT108=(kind,text,zid)=>{try{const msg=String(text||'').slice(0,200);if(!msg||(kind!=='map'&&kind!=='world'))return;if(HOOK.insp&&HOOK.insp.can(String(S.pname||'').slice(0,20),msg))return;/* รอบ 272: ผู้ตรวจระบบตอบแล้ว */const now=Date.now();if(now-CH8.last<3000)return;
   const it=(placeIn(msg)&&/ที่ไหน|อยู่ไหน|ไปยังไง|ไปทางไหน|ไปไง|คืออะไร|เป็นยังไง/.test(msg))?'where':(INTW.find(x=>x[1].test(msg))||[])[0]||'chat',r=pickResp(kind,msg,zid);if(!r)return;if(it==='chat'&&!r.named)return;/* ไม่เข้าใจและไม่ได้เรียกชื่อ ไม่ตอบ ไม่พูดลอยๆ */const pr=r.named||kind==='map'?1:.45;if(Math.random()>pr)return;
   CH8.last=now;CH8.q++;const o=r.w,dl=1200+Math.random()*2600+Math.min(3000,msg.length*30);
   setTimeout(()=>{CH8.q--;try{const t=reply8(o,r.named&&it==='chat'?'greet':it,msg);if(!t||/undefined|NaN|\[object/.test(t)){CH8.err++;return}
     const line='[ผู้คน] '+nm0(o)+' (ขั้น'+RNX(stOf(o))+'): '+t;CH8.n++;if(typeof window.__CHATIN108==='function')window.__CHATIN108('npc',line);else say(line)}catch(e){CH8.err++;try{bugLog('รอบ 108','ผู้คนตอบแชทผิดพลาด '+e)}catch(x){}}},dl)}catch(e){CH8.err++}};
 /* ----- รอบ 108: สมาคมพ่อค้าสี่ธาตุ (หอการค้า) -----
  ศึกษาจากการค้าจริง: กำไรมาจากส่วนต่างราคาระหว่างเมือง เมืองที่ผลิตของได้ขายถูก เมืองที่ขาดของรับซื้อแพง ราคาขยับทุกวัน
  ซื้อมากในเมืองเดียวราคาซื้อสูงขึ้น ขายมากราคาขายตกลง (อุปสงค์อุปทาน) สมาคมเก็บภาษีจากการขาย ตำแหน่งสูงภาษีต่ำ บรรทุกได้มาก
  สมัครที่หอการค้าสี่ธาตุ เมืองดาวสวรรค์ ทุกนครในดินแดนใจกลางมีจุดค้าขายของสมาคม ของติดตัวไปกับเจ้า เดินทางด้วยเรือเหาะ */
 const TGG=[['salt','เกลือวิญญาณทะเลดาว',800],['tea','ใบชาวิญญาณ',1500],['wood','ไม้กฤษณาหมื่นปี',2500],['wine','สุราดอกท้อพันปี',3000],['silk','ผ้าไหมเมฆา',4000],['hide','หนังอสูรฟอกแล้ว',5000],['iron','แร่เหล็กดารา',6000],['ink','หมึกยันต์ชาดวิญญาณ',9000],['jade','หยกขาวแกะสลัก',12000],['pearl','ไข่มุกทะเลลึก',20000]];
 const TGM={};TGG.forEach(g=>TGM[g[0]]=g);
 const TGC={nlc_hub:[['pearl','salt'],['jade','silk']],nlc_stal:[['salt','iron'],['wine','tea']],nlc_raft:[['salt','pearl'],['wood','wine']],nlc_coral:[['hide','pearl'],['wine','ink']],nlc_zhao:[['tea','wood'],['salt','pearl']],nlc_chu:[['silk','tea'],['iron','hide']],nlc_houfen:[['ink','wine'],['salt','jade']],nlc_capital:[['jade','silk'],['pearl','hide']],nlc_devil:[['hide','wine'],['ink','silk']],nlc_soul:[['iron','jade'],['tea','wood']],nlc_cloud:[['tea','ink'],['iron','hide']],nlc_pill:[['tea','wood'],['jade','pearl']],nlc_flame:[['iron','jade'],['wood','hide']],nlc_beast:[['hide','wood'],['salt','pearl']],nlc_blood:[['ink','hide'],['wine','silk']],nlc_palace:[['silk','jade'],['pearl','wine']],nlc_holy:[['tea','wine'],['ink','jade']]};
 const TGR=[['สมาชิกฝึกหัด',0,20,.10],['พ่อค้าสมาคม',800,40,.08],['พ่อค้าชั้นเงิน',3000,80,.06],['พ่อค้าชั้นทอง',9000,150,.04],['ผู้อาวุโสสมาคม',25000,300,.02]];
 const TGFEE=50000;
 const TGN=()=>{let o=S.tg108;if(!o||typeof o!=='object'||Array.isArray(o))o=S.tg108={};o.j=o.j===1?1:0;o.tp=Number.isFinite(o.tp)&&o.tp>=0?Math.floor(o.tp):0;o.pf=Number.isFinite(o.pf)?Math.round(o.pf):0;
  if(!o.cg||typeof o.cg!=='object'||Array.isArray(o.cg))o.cg={};Object.keys(o.cg).forEach(k=>{const v=o.cg[k];if(!TGM[k]||!Array.isArray(v)||!(Number.isInteger(v[0])&&v[0]>0)||!Number.isFinite(v[1])||v[1]<0)delete o.cg[k]});
  const d=dayKey();if(o.d!==d){o.d=d;o.v={};o.ct=null}if(!o.v||typeof o.v!=='object'||Array.isArray(o.v))o.v={};Object.keys(o.v).forEach(k=>{if(!Number.isFinite(o.v[k]))delete o.v[k]});
  if(o.ct&&!(o.ct&&TGM[o.ct.g]&&TGC[o.ct.c]&&Number.isInteger(o.ct.n)&&o.ct.n>0&&Number.isInteger(o.ct.h)&&o.ct.h>=0))o.ct=null;return o};
 const tgBad=()=>{const o=S.tg108;if(o==null)return false;if(typeof o!=='object'||Array.isArray(o)||!(o.j===0||o.j===1)||!(Number.isFinite(o.tp)&&o.tp>=0))return true;if(o.cg&&Object.keys(o.cg).some(k=>!TGM[k]||!Array.isArray(o.cg[k])||!(o.cg[k][0]>0)))return true;return load8()>cap8()+0};
 const rk8=()=>{const tp=TGN().tp;let r=0;TGR.forEach((x,i)=>{if(tp>=x[1])r=i});return r};
 const cap8=()=>TGR[rk8()][2],load8=()=>{const c=(S.tg108&&S.tg108.cg)||{};return Object.keys(c).reduce((a,k)=>a+((c[k]&&c[k][0])|0),0)};
 const dayI=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
 function price8(c,g,side){const G=TGM[g],C=TGC[c];if(!G||!C)return 0;const f=C[0].includes(g)?.6:C[1].includes(g)?1.55:1,flu=.85+.3*hs(strH(c+g),dayI()),v=(TGN().v[c+'|'+g]||0);
  const base=G[2]*f*flu;return Math.max(1,Math.round(side==='buy'?base*(1+Math.max(0,v)*.01):base*Math.max(.5,1-Math.max(0,-v)*.01)))}
 const cityOf8=()=>{const z=zoneAt(S.x,S.y);if(!z)return '';const id=z.hz||z.id;return TGC[id]?id:''};
 function tgPost(n){const o=TGN(),c=n.hz||n.z,C=NL.PM[c];if(!TGC[c])return say('จุดค้าขายนี้ยังไม่เปิด');if(!o.j)return say(nm0(n)+' ที่นี่รับเฉพาะสมาชิกสมาคมพ่อค้าสี่ธาตุ สมัครที่เมืองดาวสวรรค์ '+F106(TGFEE)+' เหรียญทอง');
  const it=[{t:'ตำแหน่ง '+TGR[rk8()][0]+' แต้มสมาคม '+F106(o.tp)+' บรรทุก '+load8()+' จาก '+cap8()+' หน่วย ภาษีการขาย '+Math.round(TGR[rk8()][3]*100)+' เปอร์เซ็นต์',i:1},{t:'ซื้อสินค้าของเมืองนี้',b:1},{t:'ขายสินค้าที่บรรทุกมา',s:1},{t:'ฟังราคาวันนี้ของ'+(C?C.n:'ที่นี่'),p:1},{t:'ปิด',x:1}];
  menu(nm0(n)+' จุดค้าขายสมาคมพ่อค้าสี่ธาตุ '+(C?C.n:''),it,{ent:x=>{if(x.x){mode='play';mn=null;return say('ปิดจุดค้าขาย')}if(x.i)return say(x.t);
   if(x.p)return say('ราคาวันนี้ที่'+(C?C.n:'')+' '+TGG.map(g=>g[1]+' ซื้อ '+F106(price8(c,g[0],'buy'))+' ขาย '+F106(price8(c,g[0],'sell'))).join(' / ')+' ของที่เมืองนี้ผลิตคือ '+TGC[c][0].map(k=>TGM[k][1]).join(' และ ')+' ของที่เมืองนี้ต้องการคือ '+TGC[c][1].map(k=>TGM[k][1]).join(' และ '));
   if(x.b)return buy8(n,c);if(x.s)return sell8(n,c)}})}
 function buy8(n,c){const L=TGG.filter(g=>TGC[c][0].includes(g[0])||TGC[c][1].includes(g[0])===false);menu('ซื้อสินค้า บรรทุกได้อีก '+(cap8()-load8())+' หน่วย',L.map(g=>({t:g[1]+' หน่วยละ '+F106(price8(c,g[0],'buy'))+' เหรียญทอง'+(TGC[c][0].includes(g[0])?' (ของเมืองนี้ ราคาถูก)':''),g:g[0]})).concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return tgPost(n);
   const room=cap8()-load8();if(room<=0)return say('บรรทุกเต็มแล้ว ขายของก่อน');const pr=price8(c,x.g,'buy'),mx=Math.min(room,Math.floor(Math.floor(+S.coin||0)/pr));if(mx<1)return say('เหรียญทองไม่พอ หน่วยละ '+F106(pr));
   const q=[1,5,10,mx].filter((v,i,a)=>v>=1&&v<=mx&&a.indexOf(v)===i);menu('ซื้อ'+TGM[x.g][1]+' กี่หน่วย หน่วยละ '+F106(pr),q.map(v=>({t:v+' หน่วย รวม '+F106(v*pr)+' เหรียญทอง',v})).concat([{t:'กลับ',bk:1}]),{ent:y=>{if(y.bk)return buy8(n,c);const o=TGN(),p2=price8(c,x.g,'buy'),v=Math.min(y.v,cap8()-load8()),cost=v*p2;if(v<1||Math.floor(+S.coin||0)<cost)return say('ซื้อไม่ได้ เงินหรือที่บรรทุกไม่พอ');
     mny('tgb,'+c+','+x.g+','+v+','+p2,()=>{S.coin=Math.floor(+S.coin||0)-cost});const e=o.cg[x.g]||[0,0];o.cg[x.g]=[e[0]+v,Math.round((e[0]*e[1]+cost)/(e[0]+v))];o.v[c+'|'+x.g]=(o.v[c+'|'+x.g]||0)+v;try{sfx('buy')}catch(e){}try{save()}catch(e){}say('ซื้อ'+TGM[x.g][1]+' '+v+' หน่วย จ่าย '+F106(cost)+' เหรียญทอง บรรทุก '+load8()+' จาก '+cap8());buy8(n,c)}})}})}
 function sell8(n,c){const o=TGN(),K=Object.keys(o.cg);if(!K.length)return say('เจ้ายังไม่ได้บรรทุกสินค้า');menu('ขายสินค้า ภาษีสมาคม '+Math.round(TGR[rk8()][3]*100)+' เปอร์เซ็นต์',K.map(k=>{const pr=price8(c,k,'sell'),e=o.cg[k];return{t:TGM[k][1]+' มี '+e[0]+' หน่วย ทุนเฉลี่ย '+F106(e[1])+' ที่นี่รับซื้อ '+F106(pr)+(pr>e[1]?' กำไร':' ขาดทุน'),k}}).concat([{t:'กลับ',bk:1}]),{ent:x=>{if(x.bk)return tgPost(n);
   const o=TGN(),e=o.cg[x.k];if(!e)return sell8(n,c);const pr=price8(c,x.k,'sell'),v=e[0],gross=v*pr,tax=Math.round(gross*TGR[rk8()][3]),net=gross-tax,pf=net-v*e[1];mny('tgs,'+c+','+x.k+','+v+','+pr+','+rk8(),()=>{S.coin=Math.floor(+S.coin||0)+net});delete o.cg[x.k];o.v[c+'|'+x.k]=(o.v[c+'|'+x.k]||0)-v;o.pf+=pf;
   let gain=pf>0?Math.max(1,Math.round(v*TGM[x.k][2]/1000*(pf/Math.max(1,v*e[1])+.2))):0;let ct='';if(o.ct&&!o.ct.done&&o.ct.g===x.k&&o.ct.c===c){o.ct.h+=v;if(o.ct.h>=o.ct.n){o.ct.done=1;const rw=Math.round(o.ct.n*TGM[x.k][2]*.5);mny('tgc,'+x.k+','+o.ct.n+','+o.d,()=>{S.coin+=rw});gain+=100;ct=' ทำสัญญาส่งของสำเร็จ ได้รางวัล '+F106(rw)+' เหรียญทอง และแต้มสมาคม 100'}}
   const r0=rk8();o.tp+=gain;const r1=rk8();try{sfx('coinpour')}catch(e){}try{save()}catch(e){}say('ขาย'+TGM[x.k][1]+' '+v+' หน่วย ได้ '+F106(net)+' เหรียญทอง หลังหักภาษี'+(pf>=0?' กำไร ':' ขาดทุน ')+F106(Math.abs(pf))+(gain?' แต้มสมาคม '+gain:'')+ct+(r1>r0?' เลื่อนตำแหน่งเป็น'+TGR[r1][0]+' บรรทุกได้ '+TGR[r1][2]+' หน่วย':''));sell8(n,c)}})}
 function tgReg(n){const o=TGN(),N=nm0(n);const mem=W.filter(w=>w.role==='trader'&&grows(w)).map(w=>({w,g:nGold(w)})).sort((a,b)=>b.g-a.g).slice(0,5);
  const it=o.j?[{t:'ตำแหน่ง '+TGR[rk8()][0]+' แต้ม '+F106(o.tp)+' กำไรสะสม '+F106(o.pf)+' เหรียญทอง',i:1},{t:'รับสัญญาส่งของประจำวัน',c:1},{t:'ฟังลำดับตำแหน่งและสิทธิ์',r:1},{t:'ฟังรายชื่อพ่อค้าคนสำคัญในสมาคม',m:1},{t:'ปิด',x:1}]
   :[{t:N+' บอกว่า สมาคมพ่อค้าสี่ธาตุรับผู้ฝึกตนทุกขั้นที่มาถึงดินแดนใจกลาง ค่าสมัคร '+F106(TGFEE)+' เหรียญทอง สมาชิกซื้อขายที่จุดค้าขายของสมาคมได้ทุกนคร',i:1},{t:'สมัครเป็นสมาชิก จ่าย '+F106(TGFEE)+' เหรียญทอง',j:1},{t:'ฟังลำดับตำแหน่งและสิทธิ์',r:1},{t:'ปิด',x:1}];
  menu(N+' หอทะเบียนสมาคมพ่อค้าสี่ธาตุ',it,{ent:x=>{if(x.x){mode='play';mn=null;return say('ปิดหอทะเบียน')}if(x.i)return say(x.t);
   if(x.r)return say(TGR.map((r,i)=>r[0]+' แต้ม '+F106(r[1])+' บรรทุก '+r[2]+' หน่วย ภาษี '+Math.round(r[3]*100)+' เปอร์เซ็นต์').join(' / ')+' แต้มได้จากการขายได้กำไรและทำสัญญาส่งของ');
   if(x.m)return say(mem.length?'พ่อค้าคนสำคัญ '+mem.map(e=>nm0(e.w)+' แห่ง'+((NL.PM[(e.w.hm7&&e.w.hm7.hz)||e.w.z]||{}).n||'')+' ฐานะ'+wealthOf(e.w)).join(' / '):'ยังไม่มีรายชื่อ');
   if(x.j){const o=TGN();if(o.j)return say('เจ้าเป็นสมาชิกอยู่แล้ว');if(Math.floor(+S.coin||0)<TGFEE)return say('เหรียญทองไม่พอ ค่าสมัคร '+F106(TGFEE));mny('tgj',()=>{S.coin-=TGFEE});o.j=1;try{sfx('capdone')}catch(e){}try{save()}catch(e){}say('เป็นสมาชิกสมาคมพ่อค้าสี่ธาตุแล้ว ตำแหน่ง'+TGR[0][0]+' บรรทุกได้ '+TGR[0][2]+' หน่วย');return tgReg(n)}
   if(x.c){const o=TGN();if(o.ct)return say(o.ct.done?'วันนี้ทำสัญญาเสร็จแล้ว พรุ่งนี้มาใหม่':'สัญญาวันนี้ ขาย'+TGM[o.ct.g][1]+' ที่'+NL.PM[o.ct.c].n+' ให้ครบ '+o.ct.n+' หน่วย ขายแล้ว '+o.ct.h+' หน่วย');
    const Cs=Object.keys(TGC).filter(c=>NL.PM[c]),h=strH(dayKey()+S.pname),c=Cs[Math.abs(h)%Cs.length],g=TGC[c][1][Math.abs(h>>4)%2],nn=Math.min(cap8(),5+rk8()*5);o.ct={g,c,n:nn,h:0};try{save()}catch(e){}return say('สัญญาวันนี้ ขาย'+TGM[g][1]+' '+nn+' หน่วยที่'+NL.PM[c].n+' ซื้อถูกที่'+Object.keys(TGC).filter(q=>TGC[q][0].includes(g)&&NL.PM[q]).map(q=>NL.PM[q].n).join(' หรือ '))}}})}
 function buildTG(){let n=0;Object.keys(TGC).forEach((c,i)=>{const p=NL.PM[c];if(!p||W.some(w=>w.npc==='tgpost'&&w.z===c))return;const pt=PT(c,13,-80);put({z:c,n:'จุดค้าขายสมาคมพ่อค้าสี่ธาตุ '+p.n+' (ซื้อขายสินค้าข้ามเมือง)',x:pt[0],y:pt[1],npc:'tgpost',cs100:1});n++});
  const hz=Z.find(z=>z.id==='nlh_hall');if(hz&&!W.some(w=>w.npc==='tgreg')){const x=hz.r[0]+8,y=hz.r[1]+5;put({z:'nlh_hall',hz:'nlc_hub',n:'ผู้ดูแลหอทะเบียนสมาคมพ่อค้าสี่ธาตุ (สมัครสมาชิก รับสัญญาส่งของ)',x,y,npc:'tgreg',cs100:1});n++}return n}
 NPC7.tgpost=tgPost;NPC7.tgreg=tgReg;try{NPCDO.tgpost='จุดค้าขายของสมาคมพ่อค้าสี่ธาตุ';NPCDO.tgreg='หอทะเบียนสมาคมพ่อค้าสี่ธาตุ';VD.npc_tgpost=.5;VD.npc_tgreg=.5}catch(e){}
 A.tgstat=function(){const o=TGN();if(!o.j)return say('ยังไม่ได้เป็นสมาชิกสมาคมพ่อค้าสี่ธาตุ สมัครที่เมืองดาวสวรรค์');const K=Object.keys(o.cg);
  say('สมาคมพ่อค้าสี่ธาตุ ตำแหน่ง'+TGR[rk8()][0]+' แต้ม '+F106(o.tp)+' บรรทุก '+load8()+' จาก '+cap8()+(K.length?' สินค้า '+K.map(k=>TGM[k][1]+' '+o.cg[k][0]+' หน่วย').join(' '):' ยังไม่มีสินค้า')+(o.ct&&!o.ct.done?' สัญญาวันนี้ ขาย'+TGM[o.ct.g][1]+' ที่'+NL.PM[o.ct.c].n+' '+o.ct.h+' จาก '+o.ct.n:''))};
 const tgMiss=()=>{const o=[];Object.keys(TGC).forEach(c=>{if(NL.PM[c]&&!W.some(w=>w.npc==='tgpost'&&w.z===c))o.push('ไม่มีจุดค้าขายที่ '+c)});if(!W.some(w=>w.npc==='tgreg'))o.push('ไม่มีหอทะเบียน');TGG.forEach(g=>Object.keys(TGC).forEach(c=>{const p=price8(c,g[0],'buy');if(!(p>0&&Number.isFinite(p)))o.push('ราคาผิด '+g[0]+' '+c)}));return o.slice(0,5)};

 try{buildTG()}catch(e){try{bugLog('รอบ 108','ตั้งสมาคมพ่อค้าไม่สำเร็จ '+e)}catch(x){}}
 {const kk=['S+g','S+i','S+q','S+w','S+z'].find(k=>!KEYS[k]);if(kk){KEYS[kk]='tgstat';const code='S+Key'+kk.slice(2).toUpperCase();if(!MAIN.some(m=>m[1]===code))MAIN.push(['สมาคมพ่อค้าสี่ธาตุ สินค้าที่บรรทุกและสัญญา (Shift+'+kk.slice(2).toUpperCase()+')',code]);
   try{const pd=document.getElementById('pad');if(pd&&!pd.querySelector('[data-code="'+code+'"]')){const e=document.createElement('button');e.tabIndex=-1;e.onmousedown=ev=>ev.preventDefault();e.textContent='สมาคมค้า';e.setAttribute('aria-label','ปุ่ม สมาคมพ่อค้าสี่ธาตุ ฟังตำแหน่ง สินค้าที่บรรทุก และสัญญาส่งของ');e.setAttribute('data-code',code);e.onclick=()=>{if(mode==='input')return;handle({code:'Key'+kk.slice(2).toUpperCase(),shiftKey:true});render()};pd.appendChild(e)}}catch(e){}}
  window.__TG108K=kk||''}
 CHK.push(()=>{const o=[];try{if(tgBad())o.push('สมาคมพ่อค้า: ค่าในเซฟผิด');tgMiss().forEach(t=>o.push('สมาคมพ่อค้า: '+t));if(!window.__TG108K||KEYS[window.__TG108K]!=='tgstat')o.push('สมาคมพ่อค้า: ปุ่มลัดไม่พร้อม');
   if(typeof window.__NPCCHAT108!=='function')o.push('ผู้คนตอบแชท: ไม่พบตัวตอบ');if(CH8.err>3)o.push('ผู้คนตอบแชท: ผิดพลาด '+CH8.err+' ครั้ง');if(CH8.q<0||CH8.q>20)o.push('ผู้คนตอบแชท: คิวผิด '+CH8.q)}catch(e){o.push('สมาคมพ่อค้า: ตรวจไม่สำเร็จ '+e)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(tgBad()){const o=TGN();while(load8()>cap8()){const k=Object.keys(o.cg)[0];if(!k)break;delete o.cg[k]}fx.push(['tg108','ซ่อมข้อมูลสมาคมพ่อค้าในเซฟ'])}if(tgMiss().length){const n=buildTG();if(n)fx.push(['tg108b','คืนจุดค้าขายสมาคม '+n+' จุด'])}if(CH8.q<0||CH8.q>20){CH8.q=0;fx.push(['ch108','ล้างคิวตอบแชท'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{tgMiss().forEach(t=>is.push('สมาคมพ่อค้า: '+t));const z=zoneAt(S.x,S.y);['rec','trade','news','realm','who','strong','greet','ins','duel','time','guild','help','chat'].forEach(k=>{const w=W.find(q=>grows(q));if(w){const t=reply8(w,k,'');if(!t||/undefined|NaN|\[object|นิยาย/.test(t))is.push('ผู้คนตอบแชท: คำตอบ '+k+' ผิด')}})}catch(e){is.push('ผู้คนตอบแชท: ตรวจไม่สำเร็จ '+e)}});
 /* ----- รอบ 108: สมาคมเรือเหาะโดยสาร -----
  กองเรือ 300 ลำ แล่นตามตารางเวลาของโลก (ทุกเครื่องเห็นเรือลำเดียวกันอยู่ที่เดียวกัน) เรือแต่ละลำมีเส้นทางประจำ 4 ท่า วนไปเรื่อยๆ จอดท่าละ 300 วินาที
  เรือ 4 ชั้น จุผู้โดยสาร 60 120 250 และ 400 คน ชั้นสูงเร็วกว่าและแพงกว่า มีผู้โดยสารชาวบ้านอยู่ด้วยเสมอ แต่ที่นั่งเหลือพอรับทุกคน
  ทุกนครในดินแดนใจกลางมีท่าเรือของสมาคม ได้ยินเสียงเรือมาเทียบท่าและออกจากท่าจริงตามตาราง ขึ้นเรือแล้วอยู่ในห้องโดยสาร คุยกับผู้โดยสารคนอื่นได้ ถึงที่หมายแล้วลงที่ท่าเรือปลายทาง
  ปิดเกมกลางทาง เข้าใหม่เรือยังแล่นต่อ ถ้าถึงแล้วลงที่ปลายทางทันที ลงเรือได้ก่อนเรือออกและได้เงินคืน หลังเรือออกลงไม่ได้ */
 const SGP=Object.keys(TGC).filter(c=>NL.PM[c]);
 const SGT=[['เรือเหาะชั้นสาม',60,1.0,1],['เรือเหาะชั้นสอง',120,.85,1.6],['เรือเหาะชั้นหนึ่ง',250,.72,2.4],['เรือเหาะหลวง',400,.6,3.5]];
 const SGN=['วิหคชาด','เมฆา','ดารา','คลื่นฟ้า','ลมทิพย์','มังกรเมฆ','จันทร์เสี้ยว','อรุณ','สายรุ้ง','หยกฟ้า','พายุเงิน','กระเรียน','วาฬฟ้า','บัวสวรรค์','ดาวเหนือ'];
 const SGR=[['ผู้โดยสาร',0,0],['สมาชิกสมาคมเรือ',0,.2],['นักเดินเรือ',10,.25],['นายเรือ',30,.3],['ผู้อาวุโสสมาคมเรือ',80,.35]];
 const SGFEE=20000,SGDW=300,SGN0=300;
 const cen8=c=>{const d=W.find(w=>w.npc==='sgdock'&&w.z===c);if(d)return{x:d.x,y:d.y};const r=NL.PM[c].r;return{x:(r[0]+r[2])/2,y:(r[1]+r[3])/2}};
 const legS=(a,b,t)=>{const p=NL.PM[a].r,q=NL.PM[b].r,d=Math.hypot((p[0]+p[2]-q[0]-q[2])/2,(p[1]+p[3]-q[1]-q[3])/2);return Math.round(Math.max(60,Math.min(240,60+d/300))*SGT[t][2])};
 const FLEET=[];(()=>{const n=SGP.length;if(n<2)return;for(let i=0;i<SGN0;i++){const h=Math.abs(strH('sg'+i)),t=i%4,st=h%n,sp=1+((h>>4)%(n-1)),L=n>=4?4:n,route=[];for(let k=0;k<L;k++){const c=SGP[(st+k*sp)%n];if(!route.includes(c))route.push(c)}if(route.length<2)continue;
   const legs=route.map((c,k)=>legS(c,route[(k+1)%route.length],t)),per=legs.reduce((a,b)=>a+b+SGDW,0);FLEET.push({i,t,n:'เรือ'+SGN[i%SGN.length]+' ลำที่ '+(Math.floor(i/SGN.length)+1),route,legs,per,off:(h>>9)%per})}})();
 function shipAt(s,T){let ph=((T+s.off)%s.per+s.per)%s.per;const cyc=Math.floor((T+s.off)/s.per);for(let k=0;k<s.route.length;k++){if(ph<SGDW)return{dock:s.route[k],next:s.route[(k+1)%s.route.length],dep:SGDW-ph,leg:s.legs[k],cyc,k};ph-=SGDW;if(ph<s.legs[k])return{sail:1,from:s.route[k],to:s.route[(k+1)%s.route.length],arr:s.legs[k]-ph,cyc,k};ph-=s.legs[k]}return{sail:1,from:s.route[0],to:s.route[1],arr:1,cyc,k:0}}
 const nowS=()=>Math.floor(Date.now()/1000);
 const seats8=(s,a)=>{const cap=SGT[s.t][1];return Math.max(Math.ceil(cap*.2),cap-Math.floor(cap*(.3+.5*hs(s.i,a.cyc*7+a.k))))};
 const SGN8=()=>{let o=S.sg108;if(!o||typeof o!=='object'||Array.isArray(o))o=S.sg108={};o.j=o.j===1?1:0;o.n=Number.isInteger(o.n)&&o.n>=0?o.n:0;
  if(o.tk&&!(typeof o.tk==='object'&&Number.isInteger(o.tk.i)&&FLEET.some(s=>s.i===o.tk.i)&&NL.PM[o.tk.from]&&NL.PM[o.tk.to]&&Number.isFinite(o.tk.dep)&&Number.isFinite(o.tk.arr)&&o.tk.arr>=o.tk.dep&&Number.isFinite(o.tk.f)&&o.tk.f>=0))o.tk=null;if(!o.tk)o.tk=null;return o};
 const sgBad=()=>{const o=S.sg108;if(o==null)return false;if(typeof o!=='object'||Array.isArray(o)||!(o.j===0||o.j===1)||!(Number.isInteger(o.n)&&o.n>=0))return true;if(o.tk&&!(Number.isInteger(o.tk.i)&&NL.PM[o.tk.from]&&NL.PM[o.tk.to]&&o.tk.arr>=o.tk.dep))return true;return false};
 const srk8=()=>{const o=SGN8();if(!o.j)return 0;let r=1;SGR.forEach((x,i)=>{if(i>=1&&o.n>=x[1])r=i});return r};
 const fare8=(a,b,t)=>{const p=cen8(a),q=cen8(b),d=Math.hypot(p.x-q.x,p.y-q.y);return Math.max(1,Math.round((300+d/20)*SGT[t][3]*(1-SGR[srk8()][2])))};
 const CAB=[];/* รอบ 116: เสียงในห้องโดยสาร เดิมใช้ลูปเสียงฮัมเบามากและตัดเสียงแหลมจนแทบไม่ได้ยิน ผู้เล่นบอกว่าเข้าไปในเรือแล้วไม่มีเสียง ตอนนี้ใช้เสียงเครื่องเรือเหาะจริงตามชั้นเรือ ดังพอได้ยินชัด และมีเสียงลำเรือลั่นเป็นครั้งคราว ตั้งซ้ำทุกรอบตรวจ ถ้าระบบเสียงพร้อมทีหลัง */
 const cabSnd8=(id,i)=>{try{const AU=window.__AUDIO;if(!AU)return false;const t=Math.max(1,Math.min(4,i+1));if(AU.ZBED)AU.ZBED[id]=['r_engt'+t+'_1',.24,3200];if(AU.SCN)AU.SCN[id]=[['hullcreak',.45]];return !!AU.ZBED}catch(e){return false}};
 function mkCabins(){let n=0;SGT.forEach((t,i)=>{const id='sgcab'+i;if(Z.some(z=>z.id===id))return;const X=33000+i*60,Y=64000,r=[X,Y,X+39,Y+19];if(Z.some(z=>z.r&&ovl(z.r,r)))return;
   Z.push({id,n:'ห้องโดยสาร'+t[0],r,b:.3,min:0,safe:1,inn:1,rm100:1,sg108:1,desc:'ห้องโดยสารของ'+t[0]+' ม้านั่งไม้เรียงเป็นแถว หน้าต่างกลมมองเห็นเมฆลอยผ่าน ได้ยินเสียงเครื่องเรือครางอยู่ใต้พื้น'});
   try{const FZ=window.__FZ77;if(FZ&&FZ.nlh_hall!=null)FZ[id]=FZ.nlh_hall}catch(e){}cabSnd8(id,i);
   if(!W.some(w=>w.npc==='sgdoor'&&w.z===id))W.push({z:id,n:'ประตูห้องโดยสาร (ลงเรือได้เฉพาะตอนเรือยังจอด)',x:X+20,y:Y+18,npc:'sgdoor',cs100:1});n++});return n}
 function buildSG(){let n=mkCabins();SGP.forEach(c=>{if(W.some(w=>w.npc==='sgdock'&&w.z===c))return;const pt=PT(c,15,-100);put({z:c,n:'ท่าเรือสมาคมเรือเหาะโดยสาร '+NL.PM[c].n+' (ซื้อตั๋ว ขึ้นเรือ)',x:pt[0],y:pt[1],npc:'sgdock',cs100:1});n++});return n}
 const cabOf=t=>Z.find(z=>z.id==='sgcab'+t);
 const PAXN=['พ่อค้าเร่','นักพรตพเนจร','ศิษย์สำนักพเนจร','หมอเร่','นักล่าสมบัติ','บัณฑิตเดินทาง','คนส่งสาร','ผู้แสวงบุญ'],PAXR=['trader','elder','disciple','doctor','hunter','scholar','courier','rogue'],PFN=['หลิว','จาง','หวัง','หลี่','เฉิน','จ้าว','โจว','อู๋','ซุน','หม่า','ไป๋','ซู'],PGN=['เทียนหลง','ชิงอวี่','หมิงเยว่','อวิ๋นเฟย','เสวี่ยหลาน','จื่อหาน','เฟิงอี้','ซิ่วอิง'];
 function paxIn(tk){const z=cabOf(FLEET.find(s=>s.i===tk.i).t);if(!z||W.some(w=>w.npc==='sgpass'&&w.z===z.id))return;const b=CBASE[tk.from]!=null?CBASE[tk.from]:30;for(let k=0;k<5;k++){const h=Math.abs(strH(tk.i+'|'+tk.dep+'|'+k)),j=h%PAXN.length;
   const used=W.filter(q=>q.npc==='sgpass').map(q=>q.n);let nm='',tr=0;do{const h2=Math.abs(strH(tk.dep+'#'+k+'#'+tr));nm=PAXN[j]+' '+PFN[h2%PFN.length]+PGN[(h2>>5)%PGN.length]+' (ผู้โดยสาร)';tr++}while(used.includes(nm)&&tr<20);
   W.push({z:z.id,n:nm,x:z.r[0]+4+k*7,y:z.r[1]+4+(k%2)*5,npc:'sgpass',role:PAXR[j],st:Math.max(0,Math.min(58,b-6+(h>>9)%12)),pz:tk.from})}}
 function paxOut(){for(let i=W.length-1;i>=0;i--)if(W[i].npc==='sgpass')W.splice(i,1)}
 NPC7.sgpass=n=>talk100(n,()=>say(nm0(n)+' '+['ข้าจะไปค้าขายที่ปลายทาง ได้ยินว่าที่นั่นราคาดี','ข้านั่งเรือลำนี้ทุกเดือน ลูกเรือใจดี','ข้าไม่ชอบขึ้นเรือเลย แต่เดินไปไกลเกิน','ข้ากำลังจะไปเยี่ยมญาติ','เรือชั้นนี้นั่งสบายกว่าที่คิด'][Math.abs(strH(n.n))%5]));
 NPC7.sgdoor=n=>{const o=SGN8(),tk=o.tk;if(!tk)return say('ประตูห้องโดยสาร เจ้าไม่มีตั๋ว');if(Date.now()>=tk.dep)return say('เรือออกแล้ว ลงไม่ได้จนกว่าจะถึง'+NL.PM[tk.to].n+' อีก '+Math.max(1,Math.ceil((tk.arr-Date.now())/1000))+' วินาที');
  menu('ลงจากเรือแล้ว ได้ค่าโดยสารคืน '+F106(tk.f)+' เหรียญทอง',[{t:'ลงเรือ',y:1},{t:'อยู่บนเรือต่อ',x:1}],{ent:x=>{mode='play';mn=null;if(!x.y)return say('อยู่บนเรือต่อ');const o=SGN8(),t2=o.tk;if(!t2||Date.now()>=t2.dep)return say('เรือออกแล้ว ลงไม่ได้');mny('sgr,'+t2.f,()=>{S.coin=Math.floor(+S.coin||0)+t2.f});o.tk=null;{const zc9=zoneAt(S.x,S.y);if(zc9&&/^sgcab/.test(zc9.id))drP(zc9.id)}land8(t2.from,'ลงจากเรือ ได้เงินคืน '+F106(t2.f)+' เหรียญทอง')}})};
 function land8(c,msg){const p=cen8(c);let x=Math.round(p.x),y=Math.round(p.y)+2;const q=zoneAt(x,y);if(!q||q.id!==c){const r=NL.PM[c].r;x=r[0]+12;y=r[1]+1000}try{if(typeof posAllow==='function')posAllow()}catch(e){}S.x=x;S.y=y;S.fl=0;try{S.alt=0}catch(e){}paxOut();try{save()}catch(e){}const pn=NL.PM[c].n;say(msg+' ตอนนี้อยู่ที่'+(/^ท่าเรือ/.test(pn)?pn:'ท่าเรือ'+pn))}
 function sgDock(n){const c=n.z,o=SGN8(),T=nowS(),N=nm0(n);if(o.tk)return say('เจ้ามีตั๋วเรืออยู่แล้ว');
  const L=FLEET.map(s=>({s,a:shipAt(s,T)})).filter(e=>e.a.dock===c&&e.a.dep>8).sort((a,b)=>a.a.dep-b.a.dep).slice(0,12);
  const it=[{t:'ตำแหน่ง '+SGR[srk8()][0]+(o.j?' ส่วนลดร้อยละ '+Math.round(SGR[srk8()][2]*100)+' เดินทางแล้ว '+o.n+' เที่ยว':' ยังไม่ได้เป็นสมาชิก สมัครแล้วลดค่าโดยสาร'),i:1}]
   .concat(L.length?L.map(e=>({t:e.s.n+' '+SGT[e.s.t][0]+' ไป'+NL.PM[e.a.next].n+' ออกในอีก '+e.a.dep+' วินาที ใช้เวลาเดินทาง '+Math.ceil(e.a.leg/60)+' นาที ที่ว่าง '+seats8(e.s,e.a)+' ที่ ค่าโดยสาร '+F106(fare8(c,e.a.next,e.s.t))+' เหรียญทอง',e})):[{t:'ตอนนี้ไม่มีเรือจอดอยู่ รอสักครู่ เรือลำถัดไปจะมาถึงเร็วๆ นี้',i:1}])
   .concat([{t:'ฟังเรือที่กำลังจะมาถึงท่านี้',nx:1}],o.j?[]:[{t:'สมัครสมาคมเรือเหาะ ค่าสมัคร '+F106(SGFEE)+' เหรียญทอง',j:1}],[{t:'ฟังลำดับตำแหน่งในสมาคมเรือ',r:1},{t:'ปิด',x:1}]);
  menu(N,it,{ent:x=>{if(x.x){mode='play';mn=null;return say('ปิดท่าเรือ')}if(x.i)return say(x.t);
   if(x.r)return say(SGR.slice(1).map(r=>r[0]+' เดินทาง '+r[1]+' เที่ยว ลด '+Math.round(r[2]*100)+' เปอร์เซ็นต์').join(' / '));
   if(x.nx){const U=FLEET.map(s=>({s,a:shipAt(s,T)})).filter(e=>e.a.sail&&e.a.to===c).sort((a,b)=>a.a.arr-b.a.arr).slice(0,5);return say(U.length?'เรือที่กำลังจะมาถึง '+U.map(e=>e.s.n+' จาก'+NL.PM[e.a.from].n+' อีก '+e.a.arr+' วินาที').join(' / '):'ยังไม่มีเรือกำลังมา')}
   if(x.j){const o=SGN8();if(o.j)return say('เจ้าเป็นสมาชิกแล้ว');if(Math.floor(+S.coin||0)<SGFEE)return say('เหรียญทองไม่พอ ค่าสมัคร '+F106(SGFEE));mny('sgj',()=>{S.coin-=SGFEE});o.j=1;try{save()}catch(e){}try{sfx('capdone')}catch(e){}say('เป็นสมาชิกสมาคมเรือเหาะแล้ว ลดค่าโดยสารร้อยละ 20');return sgDock(n)}
   if(x.e)return board8(n,x.e.s)}})}
 function board8(n,s){const c=n.z,o=SGN8(),T=nowS(),a=shipAt(s,T);if(o.tk)return say('เจ้ามีตั๋วเรืออยู่แล้ว');if(a.dock!==c||a.dep<=5)return say(s.n+' ออกจากท่าไปแล้ว');const f=fare8(c,a.next,s.t);if(Math.floor(+S.coin||0)<f)return say('เหรียญทองไม่พอ ค่าโดยสาร '+F106(f));
  const z=cabOf(s.t);if(!z)return say('ห้องโดยสารยังไม่พร้อม');mny('sgt,'+f,()=>{S.coin=Math.floor(+S.coin||0)-f});const now=Date.now();o.tk={i:s.i,from:c,to:a.next,dep:now+a.dep*1000,arr:now+(a.dep+a.leg)*1000,f,ann:0,dp:0};
  try{if(typeof posAllow==='function')posAllow()}catch(e){}S.x=z.r[0]+20;S.y=z.r[1]+10;S.fl=0;mode='play';mn=null;paxIn(o.tk);try{save()}catch(e){}if(!drP('sgcab'+s.t)){try{const SP=window.__SPOT8;if(SP)SP('shipdoor',S.x,S.y,.5,20)}catch(e){}}
  say('จ่าย '+F106(f)+' ขึ้น'+s.n+' แล้ว ห้องโดยสาร'+SGT[s.t][0]+' ออกในอีก '+a.dep+' วินาที ถึง'+NL.PM[a.next].n+'ราว '+Math.ceil((a.dep+a.leg)/60)+' นาที')}
 const SGS={err:0,lastSnd:0,lastSay:0,prev:{},land:0};
 setInterval(()=>{try{const o=S.sg108;try{const AU=window.__AUDIO;if(AU&&AU.ZBED)for(let i=0;i<SGT.length;i++){const id='sgcab'+i;if(!AU.ZBED[id]||/techhum/.test(AU.ZBED[id][0]))cabSnd8(id,i)}}catch(e){}if(!o||!o.tk)return;const tk=o.tk,now=Date.now(),z=zoneAt(S.x,S.y),inC=!!z&&/^sgcab/.test(z.id);
   /* รอบ 119: เสียงในเรือตามสถานะจริง จอดอยู่ เครื่องเดินเบา / ออกจากท่า ฆ้อง ติดเครื่อง เร่งเครื่อง ยกตัว / แล่น เครื่องดังเต็มที่ / ใกล้ถึง ลดเครื่อง / ถึง ดับเครื่อง ประตูเปิด แล้วจึงลงเรือ */
   try{const AU=window.__AUDIO,ci=z&&/^sgcab(\d)$/.exec(z.id),SP=window.__SPOT8;if(AU&&AU.ZBED&&ci){const t=Math.max(1,Math.min(4,(+ci[1])+1)),g=now<tk.dep?.07:now>=tk.arr-12000?.11:.26;AU.ZBED[z.id]=['r_engt'+t+'_1',g,now<tk.dep?1600:3200]}
    if(SP&&!tk.dp&&!tk.w1&&tk.dep-now<=20000){tk.w1=1;SP('bellnote',S.x,S.y-6,.4,40);say('อีก 20 วินาทีเรือออก ลงได้ที่ประตูห้องโดยสาร')}
    if(SP&&tk.dp&&!tk.rv&&now>=tk.dep+3500){tk.rv=1;SP('engrev',S.x,S.y+4,.5,30);setTimeout(()=>{try{SP('englift',S.x,S.y+4,.5,30)}catch(e){}},1800);say('เครื่องเรือเร่งเต็มกำลัง เรือยกตัวขึ้นจากท่า')}
    if(SP&&tk.dp&&!tk.sl&&now>=tk.arr-12000){tk.sl=1;SP('engrev',S.x,S.y+4,.4,30);say('เรือชะลอความเร็ว ลดระดับลงหาท่าเรือ'+NL.PM[tk.to].n)}}catch(e){}
   if(!inC){o.tk=null;paxOut();try{save()}catch(e){}return say('เจ้าออกจากเรือ'+(now<tk.dep?'ก่อนเรือออก':'ระหว่างทาง')+' ตั๋วถูกยกเลิก')}
   if(!W.some(w=>w.npc==='sgpass'))paxIn(tk);
   if(!tk.dp&&now>=tk.dep){tk.dp=1;try{const SP=window.__SPOT8;if(SP){SP('gong',S.x,S.y-6,.35,40);setTimeout(()=>{try{SP('engst1',S.x,S.y+4,.45,30)}catch(e){}},900)}}catch(e){}say('เรือออกจากท่า'+NL.PM[tk.from].n+' ไป'+NL.PM[tk.to].n+' อีกราว '+Math.ceil((tk.arr-now)/1000)+' วินาที')}
   if(tk.dp&&now-(tk.ann||0)>45000&&now<tk.arr-5000){tk.ann=now;try{const SP=window.__SPOT8;if(SP)SP(Math.random()<.5?'hullcreak':'engt1',S.x,S.y+4,.35,30)}catch(e){}say('เรือกำลังแล่น อีก '+Math.ceil((tk.arr-now)/1000)+' วินาทีถึง'+NL.PM[tk.to].n)}
   if(now>=tk.arr&&!tk.ld){tk.ld=now;try{const SP=window.__SPOT8;if(SP){SP('engoff',S.x,S.y+4,.5,30);setTimeout(()=>{try{if(!drP((zoneAt(S.x,S.y)||{}).id,'o'))SP('shipdoor',S.x,S.y+6,.45,20)}catch(e){}},2000)}}catch(e){}say('เรือเทียบท่า'+NL.PM[tk.to].n+'แล้ว ดับเครื่อง ประตูกำลังเปิด')}
   if(tk.ld&&now-tk.ld>=3500){o.tk=null;o.n++;SGS.land++;{const zc9=zoneAt(S.x,S.y);if(zc9&&/^sgcab/.test(zc9.id))drP(zc9.id,'c')}land8(tk.to,'ลงจากเรือเรียบร้อย')}}catch(e){SGS.err++;if(SGS.err<3)try{bugLog('รอบ 108','เดินทางด้วยเรือโดยสารผิดพลาด '+e)}catch(x){}}},1000);
 /* เสียงเรือมาเทียบท่าและออกจากท่า ได้ยินเมื่ออยู่ในนครที่มีท่าเรือ ดังจากตำแหน่งท่าเรือจริง ไกลก็ได้ยินเบาลง */
 setInterval(()=>{try{if(mode==='input')return;const z=zoneAt(S.x,S.y);if(!z)return;const c=z.hz||z.id;if(!SGP.includes(c)||z.inn){SGS.prev={};return}const T=nowS(),cur={};FLEET.forEach(s=>{const a=shipAt(s,T);if(a.dock===c)cur[s.i]=s});
   const pv=SGS.prev[c];SGS.prev={[c]:cur};if(!pv)return;const arr=Object.keys(cur).filter(i=>!pv[i]).map(i=>cur[i]),dep=Object.keys(pv).filter(i=>!cur[i]).map(i=>pv[i]),now=Date.now(),d=cen8(c),SP=window.__SPOT8;if(!SP)return;
   if((arr.length||dep.length)&&now-SGS.lastSnd>12000){SGS.lastSnd=now;if(arr.length){SP('englift',d.x,d.y,.5,160);setTimeout(()=>{try{SP('engoff',d.x,d.y,.5,160);SP('shipdoor',d.x,d.y,.35,60)}catch(e){}},1600)}else{SP('gong',d.x,d.y,.4,180);setTimeout(()=>{try{SP('engst2',d.x,d.y,.5,160)}catch(e){}},1200)}
    if(now-SGS.lastSay>90000&&Math.hypot(d.x-S.x,d.y-S.y)<250){SGS.lastSay=now;const s=arr[0]||dep[0];say(arr.length?s.n+' '+SGT[s.t][0]+' มาเทียบท่าเรือสมาคม ทาง'+DIR8(S,d).replace(/^ทาง/,''):s.n+' ออกจากท่าเรือสมาคมแล้ว')}}}catch(e){SGS.err++}},2000);
 const sgMiss=()=>{const o=[];SGP.forEach(c=>{if(!W.some(w=>w.npc==='sgdock'&&w.z===c))o.push('ไม่มีท่าเรือที่ '+c)});SGT.forEach((t,i)=>{if(!cabOf(i))o.push('ไม่มีห้องโดยสาร '+i)});if(FLEET.length<SGN0*.9)o.push('กองเรือมีเพียง '+FLEET.length+' ลำ');
  const T=nowS();SGP.forEach(c=>{if(!FLEET.some(s=>s.route.includes(c)))o.push('ไม่มีเรือแวะ '+c)});FLEET.slice(0,20).forEach(s=>{const a=shipAt(s,T);if(!(a.dock||a.sail)||!NL.PM[a.dock||a.to])o.push('ตารางเรือผิด '+s.i)});return o.slice(0,5)};
 A.sgstat=function(){const o=SGN8(),tk=o.tk;if(tk){const s=FLEET.find(q=>q.i===tk.i),now=Date.now();return say('เจ้าอยู่บน'+(s?s.n:'เรือ')+' จาก'+NL.PM[tk.from].n+' ไป'+NL.PM[tk.to].n+(now<tk.dep?' ออกในอีก '+Math.ceil((tk.dep-now)/1000)+' วินาที':now<tk.arr?' ถึงในอีก '+Math.max(0,Math.ceil((tk.arr-now)/1000))+' วินาที':' เรือเทียบท่าแล้ว'))}
  say('สมาคมเรือเหาะ ตำแหน่ง '+SGR[srk8()][0]+' เดินทางแล้ว '+o.n+' เที่ยว ซื้อตั๋วที่ท่าเรือสมาคม')};
 NPC7.sgdock=sgDock;try{NPCDO.sgdock='ท่าเรือสมาคมเรือเหาะโดยสาร';NPCDO.sgdoor='ประตูห้องโดยสาร';NPCDO.sgpass='ผู้โดยสาร';VD.npc_sgdock=.5;VD.npc_sgdoor=.4;VD.npc_sgpass=.4}catch(e){}

 try{buildSG()}catch(e){try{bugLog('รอบ 108','ตั้งสมาคมเรือไม่สำเร็จ '+e)}catch(x){}}
 {const kk=['S+q','S+w','S+z','S+g'].find(k=>!KEYS[k]);if(kk){KEYS[kk]='sgstat';const L=kk.slice(2).toUpperCase(),code='S+Key'+L;if(!MAIN.some(m=>m[1]===code))MAIN.push(['สมาคมเรือเหาะ ตั๋วและการเดินทาง (Shift+'+L+')',code]);
   try{const pd=document.getElementById('pad');if(pd&&!pd.querySelector('[data-code="'+code+'"]')){const e=document.createElement('button');e.tabIndex=-1;e.onmousedown=ev=>ev.preventDefault();e.textContent='เรือโดยสาร';e.setAttribute('aria-label','ปุ่ม สมาคมเรือเหาะ ฟังตั๋ว เวลาเรือออก และเวลาถึง');e.setAttribute('data-code',code);e.onclick=()=>{if(mode==='input')return;handle({code:'Key'+L,shiftKey:true});render()};pd.appendChild(e)}}catch(e){}}
  window.__SG108K=kk||''}
 CHK.push(()=>{const o=[];try{if(sgBad())o.push('สมาคมเรือ: ค่าในเซฟผิด');try{const AU=window.__AUDIO,BZ=HOOK.bedOfZ;if(AU&&AU.ZBED)SGT.forEach((t,i)=>{const id='sgcab'+i,b=AU.ZBED[id];if(!b||!/^r_engt/.test(b[0]))o.push('สมาคมเรือ: ห้องโดยสาร'+t[0]+'ไม่มีเสียงเครื่องเรือ');else{const z=Z.find(q=>q.id===id),p=z&&typeof BZ==='function'?BZ(z):null;if(z&&(!p||p[0]!=='r_engt'+(i+1)+'_1'))o.push('สมาคมเรือ: ห้องโดยสาร'+t[0]+'เล่นเสียงอื่นแทนเสียงเครื่องเรือ ('+((p&&p[0])||'ไม่มีเสียง')+')')}});if(typeof BZ!=='function')o.push('สมาคมเรือ: ตรวจเสียงที่เล่นจริงในห้องโดยสารไม่ได้')}catch(e){}/* รอบ 194: เดิมตรวจแค่ตาราง ZBED ลูปรอบ 189 ทับเสียงจริงแล้วตัวตรวจไม่รู้ */sgMiss().forEach(t=>o.push('สมาคมเรือ: '+t));if(!window.__SG108K||KEYS[window.__SG108K]!=='sgstat')o.push('สมาคมเรือ: ปุ่มลัดไม่พร้อม');if(typeof window.__SPOT8!=='function')o.push('สมาคมเรือ: ไม่พบตัวเล่นเสียงตามตำแหน่ง');
   const tk=S.sg108&&S.sg108.tk;if(tk&&Date.now()>tk.arr+120000)o.push('สมาคมเรือ: ตั๋วค้างเกินเวลาถึง');const AU=window.__AUDIO;if(AU&&AU.SCN)['nlc_cloud','nlc_pill','nlc_flame','nlc_beast','nlc_blood','nlc_palace','nlc_holy'].forEach(z=>{const L=AU.SCN[z];if(!L||L.some(e=>e[0]==='talk'&&e[1]>=.35))o.push('เสียงสำนัก: '+z+' ยังใช้เสียงตลาดเมือง')})}catch(e){o.push('สมาคมเรือ: ตรวจไม่สำเร็จ '+e)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(sgBad()){const o=S.sg108;if(!o||typeof o!=='object'||Array.isArray(o))S.sg108={};SGN8();fx.push(['sg108','ซ่อมข้อมูลสมาคมเรือในเซฟ'])}if(sgMiss().length){const n=buildSG();if(n)fx.push(['sg108b','คืนท่าเรือและห้องโดยสาร '+n+' จุด'])}
   const tk=S.sg108&&S.sg108.tk;if(tk&&Date.now()>tk.arr+120000){S.sg108.tk=null;land8(tk.to,'ระบบพาเจ้าลงเรือที่ค้าง');fx.push(['sg108c','พาลงจากเรือที่ค้าง'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{sgMiss().forEach(t=>is.push('สมาคมเรือ: '+t));const T=nowS();let bad=0;FLEET.forEach(s=>{const a=shipAt(s,T);if(!(Number.isFinite(a.dep||a.arr)))bad++});if(bad)is.push('สมาคมเรือ: ตารางเรือผิด '+bad+' ลำ');
   ['nlc_cloud','nlc_pill','nlc_flame','nlc_beast','nlc_blood','nlc_palace','nlc_holy','nl60'].forEach(z=>{const AU=window.__AUDIO;if(AU&&AU.ZBED&&AU.ZBED[z]&&/cityxian/.test(AU.ZBED[z][0]))is.push('เสียงสำนัก: '+z+' ยังใช้ลูปตลาดเมือง')})}catch(e){is.push('สมาคมเรือ: ตรวจไม่สำเร็จ '+e)}});
 /* ----- รอบ 109: ผู้คนตอบแชทโลกของผู้เล่นทุกคน ตรงกับสิ่งที่ผู้เล่นพูด (ผู้บงการสั่ง: ห้ามมั่วซั่ว) -----
  ตอบเฉพาะเมื่อเข้าใจว่าผู้เล่นถามหรือพูดเรื่องอะไร หรือเมื่อเรียกชื่อ NPC คนนั้น ไม่เข้าใจไม่ตอบ ไม่พูดลอยๆ
  ทุกคำตอบสร้างจากข้อมูลจริงของเกม (สถานที่ ขั้นที่ต้องการ อสูร ท่าเรือ ร้าน อันดับ ข่าวทะลวงขั้นวันนี้)
  ทุกเครื่องเห็นคำตอบเดียวกัน: เลือกคนตอบ ตัดสินว่าจะตอบไหม และเลือกถ้อยคำ จากข้อความ ชื่อผู้ส่ง และเวลาของเซิร์ฟเวอร์ ไม่ใช้การสุ่มของแต่ละเครื่อง */
 const pv=(L,H)=>L[(H>>>0)%L.length];
 const RBIG=(()=>{const M=[];for(let s=0;s<60;s++){const w=String(RN(s)).split(' ')[0];if(w&&!M.some(m=>m[0]===w))M.push([w,s])}return M})();
 function realmIn(t){const m=RBIG.filter(b=>t.includes(b[0])).sort((a,b)=>b[0].length-a[0].length)[0],n=(/(?:ขั้น|เลเวล|lv\.?|level)\s*(\d{1,2})/i.exec(t)||[])[1];
  if(m){const k=n?Math.max(1,Math.min(10,+n)):1;return Math.min(59,m[1]+k-1)}if(n&&+n>=1&&+n<=60)return +n-1;return null}
 const GENP=/^(เมือง|นคร|สำนัก|ท่าเรือ|เกาะ|ด่าน|ตลาด|ป่า|หุบเขา|หุบเหว|แดน|ดินแดน|พระราชวัง|ทะเล|ทุ่ง|ลาน|ภูเขา|เขา|ถ้ำ|หมู่บ้าน)/;
 function placeIn(t){let best=null,bl=0;Z.forEach(z=>{if(!z||!z.n||z.inn||/^(bd_|ps_|sgcab|csr_)/.test(z.id))return;const full=String(z.n),key=full.replace(GENP,'').trim();
   const hit=t.includes(full)?full.length:(key.length>=3&&t.includes(key)?key.length:0);if(hit>bl){bl=hit;best=z}});return best}
 function placeAns(z){const p=NL.PM[z.id];if(p){const mk=p.mk&&MD[p.mk]?MD[p.mk].n:'',dk=W.some(w=>w.npc==='sgdock'&&w.z===z.id);
   const kd=CS.some(c=>c.z===z.id)?'เป็นสำนักใหญ่ รับผู้ฝึกตนจากที่อื่นเป็นผู้รับเชิญ':z.id==='nlc_palace'?'เป็นพระราชวังของจูเชว่ผู้ปกครองดาว':z.id==='nlc_holy'?'เป็นแดนศักดิ์สิทธิ์':'เป็นนคร';
   return p.n+' อยู่ในดินแดนใจกลาง '+(p.city?kd+(dk?' มีท่าเรือสมาคมเรือเหาะ ขึ้นเรือโดยสารจากนครอื่นไปได้':''):'เป็นที่ล่าอสูร'+(mk?' อสูรที่นั่นคือ'+mk:''))+(p.min>0?' ต้องถึงขั้น'+RN(p.min)+' ขึ้นไป':'')+' ไปด้วยเรือเหาะ ขึ้นเรือแล้วเลือกเดินทางไกล'}
  return z.n+' อยู่ในทวีปรอบนอก'+(z.min>0?' ต้องถึงขั้น'+RN(z.min)+' ขึ้นไป':'')+(z.safe?' เป็นเขตเมือง':' เป็นที่ล่าอสูร')+' ถ้าอยู่ทวีปรอบนอก ไปทางวงเวทย์เคลื่อนย้ายหรือเดินตามทาง ถ้าอยู่ดินแดนใจกลาง ต้องนั่งเรือเหาะของตัวเองเลือกกลับทวีปรอบนอกก่อน'}
 const INTW=[['ship',/เรือโดยสาร|ขึ้นเรือ|ท่าเรือ|นั่งเรือ|ตั๋วเรือ/]].concat(INT8);
 function replyW(o,it,t,from,H){const st=stOf(o),L=life(o),p=L.p5||[.5,.5,.5,.5,.5],N=nm0(o),home=(o.hm7&&o.hm7.hz)||o.hz||o.z,hn=(NL.PM[home]||{}).n||'',you='ท่าน'+(from||'สหาย');
  if(it==='where'){const z=placeIn(t);return z?placeAns(z):''}
  if(it==='rec'){const s=realmIn(t);if(s==null){const L0=NL.P.filter(q=>!q.city&&Z.some(z=>z.id===q.id)).sort((a,b)=>a.min-b.min).slice(0,2);return you+' อยู่ขั้นไหนบอกข้าก่อน ข้าจะบอกที่ล่าอสูรที่เหมาะให้ ถ้าเพิ่งข้ามทะเลมาถึงดินแดนใจกลาง ที่เริ่มได้คือ'+L0.map(q=>q.n+' (ขั้น'+RN(q.min)+')').join(' และ ')}
   const Hh=huntFor(s);return Hh.length?you+' อยู่ขั้น'+RN(s)+' ลองไป'+Hh.map(q=>q.n+' อสูร'+(MD[q.mk]?MD[q.mk].n:'')).join(' หรือ ')+' ไปด้วยเรือเหาะ':'ขั้น'+RN(s)+' ยังข้ามทะเลมาดินแดนใจกลางไม่ได้ ล่าอสูรในทวีปรอบนอกก่อน'}
  if(it==='ship')return 'ท่าเรือสมาคมเรือเหาะโดยสารมีทุกนครในดินแดนใจกลาง '+SGP.length+' นคร กองเรือ '+FLEET.length+' ลำ เรือจอดท่าละ 300 วินาที ไปที่ท่าเรือแล้วกด Enter ดูเรือที่จอดอยู่ กด Shift Q ฟังตั๋วของตัวเอง';
  if(it==='guild'){const g=W.find(w=>w.npc==='tgreg');return g?'สมาคมพ่อค้าสี่ธาตุรับสมาชิกที่หอการค้าสี่ธาตุ '+((NL.PM[g.hz]||{}).n||'')+' ทุกนครมีจุดค้าขายของสมาคม ซื้อของเมืองที่ผลิตไปขายเมืองที่ต้องการ':''}
  if(it==='trade'){const sh=W.filter(w=>w.z===home&&w.npc&&/ร้าน|แลกเงิน/.test(String(w.n))).slice(0,2);return sh.length?'ที่'+hn+'ที่ข้าอยู่ มี'+sh.map(w=>nm0(w)).join(' และ ')+' ทุกนครในดินแดนใจกลางมีร้านโอสถ ร้านศาสตรา และผู้แลกเงิน':''}
  if(it==='strong'){const R0=rankAll(),top=R0[0];return top?'ผู้ที่แข็งแกร่งที่สุดในดินแดนใจกลางคือ '+top.n+' ขั้น'+RNX(top.st)+' ที่'+hn+'คือ '+NL.strong100(home)+' กด Shift F6 ดูอันดับทั้งหมด':''}
  if(it==='duel'){const w=L.inj>0?'ข้ายังบาดเจ็บอยู่':'';return w?w+' ไว้หายแล้วค่อยว่ากัน':'ถ้า'+you+'อยากประลองกับข้า มาหาข้าที่'+hn+' เดินมาคุยกับข้าแล้วเลือกขอประลองฝีมือ ข้าอยู่ขั้น'+RNX(st)}
  if(it==='realm')return 'ข้าอยู่ขั้น'+RNX(st)+(L.up>=0&&dN()-L.up<=3?' เพิ่งทะลวงขั้นได้ไม่กี่วันนี้':'')+(realmIn(t)!=null?' '+you+'อยู่ขั้น'+RN(realmIn(t)):'');
  if(it==='news'){const d=dN(),u=W.find(w=>grows(w)&&(q=>q&&q.d===d&&q.up===d)(LIFE.get(String(w.n))));return u?'วันนี้ '+nm0(u)+' แห่ง'+((NL.PM[(u.hm7&&u.hm7.hz)||u.z]||{}).n||'')+' ทะลวงสู่ขั้น'+RNX(u.st)+' สำเร็จ':'ได้ยินมาว่า '+pv(RUM,H)}
  if(it==='time')return 'ตอนนี้ '+new Date().getHours()+' นาฬิกา';
  if(it==='greet')return pv(p[1]>.6?['สวัสดี'+you+' วันนี้ปราณฟ้าดินดี','สวัสดี'+you+' ไปล่าอสูรที่ไหนมาหรือ']:['สวัสดี'+you],H);
  if(it==='thx')return p[2]>.5?'ยินดี'+you:'อืม';
  if(it==='ins')return p[3]>.6||p[2]<.33?'ปาก'+you+'ดีนัก ถ้าแน่จริงมาหาข้าที่'+hn:'ใจเย็นๆ '+you+' พูดแบบนี้ไม่มีใครอยากช่วย';
  if(it==='help')return 'กด U ฟังคู่มือทีละเรื่อง ถามในแชทได้เลยว่าอยากรู้เรื่องอะไร เช่น ที่ล่าอสูร ท่าเรือ สมาคมการค้า';
  if(it==='who')return 'ข้า'+N+' แห่ง'+hn+' ขั้น'+RNX(st);
  if(it==='named')return 'เรียกข้าหรือ'+you+' มีอะไรให้ช่วยก็ถามมาเลย ข้าอยู่ที่'+hn;
  return ''}
 HOOK.npcAns=(k,x)=>{try{if(k==='zone'){const z=Z.find(q=>q&&String(q.id)===String(x));return z?placeAns(z):''}const o=W.find(w=>grows(w)&&NL.PM[(w.hm7&&w.hm7.hz)||w.z]);return o?String(replyW(o,k,String(x||''),'',1)).replace(/ท่านสหาย ?/g,''):''}catch(e){return ''}};/* รอบ 272: คำตอบเรื่องสถานที่ ที่ล่า เรือ สมาคม และอันดับ ให้ผู้ตรวจระบบใช้ตัวเดียวกัน */
 const CHW={n:0,seen:new Set(),last:0,err:0};
 window.__NPCW108=(from,text,t,own)=>{try{const msg=String(text||'').slice(0,200),fr=String(from||'').slice(0,20);if(!msg||!Number.isFinite(t))return;const key=t+'|'+fr+'|'+msg;if(CHW.seen.has(key))return;CHW.seen.add(key);if(CHW.seen.size>300)CHW.seen.clear();if(HOOK.insp&&HOOK.insp.world(fr,msg))return;/* รอบ 272: ผู้ตรวจระบบตอบเรื่องในเกมก่อน ผู้คนตอบเฉพาะเรื่องที่เหลือ */
   const H=strH(key);let it=placeIn(msg)&&/ที่ไหน|อยู่ไหน|ไปยังไง|ไปทางไหน|ไปไง|คืออะไร|เป็นยังไง|ขั้นเท่าไร/.test(msg)?'where':(INTW.find(x=>x[1].test(msg))||[])[0]||'';
   const pool=W.filter(w=>grows(w)&&NL.PM[(w.hm7&&w.hm7.hz)||w.z]&&!MORT.includes(w.role)).sort((a,b)=>a.n<b.n?-1:1);if(!pool.length)return;
   const named=pool.find(w=>{const n=nm0(w),g=n.split(' ').pop();return g.length>=3&&msg.includes(g)});if(!it&&named)it='named';if(!it||it==='chat')return;
   const pr=named?1:({where:1,rec:1,ship:1,guild:1,trade:1,strong:1,news:1,time:1,realm:1,help:1,who:1,duel:.7,greet:.6,thx:.5,ins:.35})[it]||0;if(((H>>>3)%1000)/1000>=pr)return;/* คำถามมีคนตอบเสมอ ทักทายตอบบ้าง */
   const talk=pool.filter(w=>(life(w).p5||[])[1]>.55),o=named||(talk.length?talk:pool)[(H>>>0)%(talk.length||pool.length)];
   const out=replyW(o,it,msg,fr,H);if(!out||/undefined|NaN|\[object|นิยาย/.test(out)){if(out)CHW.err++;return}
   setTimeout(()=>{try{const line='[ผู้คน] '+nm0(o)+' (ขั้น'+RNX(stOf(o))+'): '+out;CHW.n++;if(typeof window.__CHATIN108==='function')window.__CHATIN108('npc',line);else say(line)}catch(e){CHW.err++}},1800+((H>>>5)%2500))}catch(e){CHW.err++;if(CHW.err<3)try{bugLog('รอบ 109','ผู้คนตอบแชทโลกผิดพลาด '+e)}catch(x){}}};
 CHK.push(()=>{const o=[];try{if(typeof window.__NPCW108!=='function')o.push('ผู้คนตอบแชทโลก: ไม่พบตัวตอบ');if(CHW.err>3)o.push('ผู้คนตอบแชทโลก: ผิดพลาด '+CHW.err+' ครั้ง')}catch(e){}return o});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const w=W.find(q=>grows(q));if(!w)return;[['where','สำนักหมื่นอสูรอยู่ที่ไหน'],['rec','ข้าขั้นแก่นทองคำ 3 ไปล่าอสูรที่ไหนดี'],['rec','ไปล่าที่ไหนดี'],['ship','ขึ้นเรือที่ไหน'],['guild','สมาคมการค้าอยู่ไหน'],['strong','ใครเก่งที่สุด'],['news','มีข่าวอะไร'],['who','เจ้าชื่ออะไร'],['named','เฮ้']].forEach(([k,m])=>{const t=replyW(w,k,m,'ทดสอบ',1);if(!t||/undefined|NaN|\[object|นิยาย/.test(t))is.push('ผู้คนตอบแชทโลก: คำตอบ '+k+' ผิด')});if(!placeIn('สำนักหมื่นอสูรอยู่ที่ไหน'))is.push('ผู้คนตอบแชทโลก: หาสถานที่จากข้อความไม่ได้')}catch(e){is.push('ผู้คนตอบแชทโลก: ตรวจไม่สำเร็จ '+e)}});
 /* ----- รอบ 122: ผู้คนในนครคุยกันเองในหมวด ผู้คน เฉพาะเรื่องที่เกิดขึ้นจริงกับเขา (ทะลวงวันนี้ บาดเจ็บ ฝึกเสริมกายวันนี้ ระดับหลอม สิ่งที่กำลังทำตอนนี้ ขั้นตัน)
    คิดจากชีวิตของเขา (life) และเวลาโลก ทุกเครื่องในนครเดียวกันเห็นบทสนทนาเดียวกัน ทุก 4 นาที ไม่อ่านออกเสียง ไม่มีเสียงเตือน ฟังย้อนหลังได้ที่หมวด ผู้คน (กดจุดหรือจุลภาคเปลี่ยนหมวด) */
 const ACH122={k:-1,n:0,err:0,skip:0};NL.ach122=ACH122;
 const post122=(o,t)=>{const line='[ผู้คน] '+nm0(o)+' (ขั้น'+RNX(stOf(o))+'): '+t;if(/undefined|NaN|\[object|นิยาย/.test(line)){ACH122.err++;return false}ACH122.n++;try{if(typeof window.__CHATIN108==='function')window.__CHATIN108('npc',line,true)}catch(e){ACH122.err++}return true};
 const cand122=(zid,k,o)=>{const pool=W.filter(w=>w.z===zid&&grows(w)&&!MORT.includes(w.role)).sort((a,b)=>a.n<b.n?-1:1);if(pool.length<2)return null;
   const h=strH(zid+'#'+k+'#'+o)>>>0,h2=strH(o+'@'+k+'@'+zid)>>>0,i=h%pool.length;let j=h2%pool.length;if(j===i)j=(i+1)%pool.length;const A=pool[i],B=pool[j],LA=life(A),LB=life(B),d=dN(),T=[];
   if(LA.up===d)T.push(['up','วันนี้ข้าทะลวงถึงขั้น'+RNX(stOf(A))+' แล้ว',stOf(B)>stOf(A)?'ยินดีด้วย ข้าผ่านขั้นนั้นมาแล้ว เส้นทางข้างหน้ายังอีกยาว':stOf(B)===stOf(A)?'ยินดีด้วย ตอนนี้เราอยู่ขั้นเดียวกันแล้ว':'ยินดีด้วย ข้ายังอยู่ขั้น'+RNX(stOf(B))+' คงต้องเร่งฝึกบ้างแล้ว']);
   if(LA.inj>0)T.push(['inj','ข้าทะลวงพลาด ยังบาดเจ็บอยู่ ต้องพักอีก '+LA.inj+' วัน','รักษาตัวให้ดี หอโอสถในนครมีโอสถรักษาขาย']);
   if(LA.ul===d&&LA.uL>0)T.push(['ul','วันนี้ข้าฝึกเสริมกายถึงขั้นที่ '+LA.uL+' แล้ว',LB.uL>LA.uL?'ข้าฝึกถึงขั้นที่ '+LB.uL+' แล้ว อย่าเพิ่งพอใจ':'ทุ่มเทจริง ของข้ายังแค่ขั้นที่ '+(LB.uL|0)]);
   if(LA.rf>0)T.push(['rf','อาวุธของข้าหลอมถึง +'+LA.rf+' แล้ว',LB.rf>LA.rf?'ของข้า +'+LB.rf+' ไว้ข้าบอกเคล็ดให้':LB.rf===LA.rf?'ของข้าก็ +'+LB.rf+' เท่ากันพอดี':LB.rf>0?'ของข้าเพิ่ง +'+LB.rf+' ยังต้องหาศิลาหลอมอีกมาก':'ของข้ายังไม่เคยหลอมเลย ศิลาหลอมแพงเหลือเกิน']);
   const IA122=/^(market|inn|train|out|back|tripgo|away|tripback|work|sec|rest)$/;if(A.ac&&IA122.test(A.ac.st)&&ACT_N[A.ac.st])T.push(['ac','ตอนนี้ข้า'+actLine(A),B.ac&&IA122.test(B.ac.st)&&ACT_N[B.ac.st]&&B.ac.st!==A.ac.st?'ส่วนข้า'+actLine(B):B.ac&&B.ac.st===A.ac.st?'ข้าก็เหมือนกัน':'ขอให้ราบรื่น ข้าขอตัวไปทำธุระก่อน']);
   if(LA.ups>0&&LA.up>=0&&LA.up!==d&&d-LA.up<=30)T.push(['ups','ข้าทะลวงขั้นล่าสุดเมื่อ '+(d-LA.up)+' วันก่อน ตอนนี้อยู่ขั้น'+RNX(stOf(A)),((LB.ups|0)>0?'ข้าทะลวงมาแล้ว '+(LB.ups|0)+' ครั้ง ตอนนี้อยู่ขั้น'+RNX(stOf(B)):'ข้ายังอยู่ขั้น'+RNX(stOf(B))+' มานานแล้ว ยังหาจังหวะทะลวงไม่ได้')]);
   if(LA.gt>1)T.push(['gt','อุปกรณ์ที่ข้าใส่อยู่ตอนนี้ระดับ '+LA.gt+' แล้ว',LB.gt>LA.gt?'ของข้าระดับ '+LB.gt+' เก็บเงินอีกหน่อยก็ซื้อได้':LB.gt===LA.gt?'ของข้าก็ระดับ '+LB.gt+' เหมือนกัน':'ของข้ายังระดับ '+LB.gt+' อยู่เลย']);
   if(stOf(A)>=LA.cap)T.push(['cap','ขั้นของข้าตันแล้ว ปราณที่นี่ไม่พอให้ทะลวงต่อ','ไปฝึกที่ถิ่นที่ปราณแรงกว่านี้สิ']);
   if(!T.length)return null;const MJ=T.filter(x=>!/^(rf|gt)$/.test(x[0])),TT=MJ.length&&((h>>>9)%10)<7?MJ:T;const t=TT[(h>>>13)%TT.length];return{A,B,t:[t[1],t[2]],key:A.n+'|'+t[0]}};
 const talk122=(zid,k,dep)=>{const prev=new Set();if(!dep)for(let q=1;q<=3;q++){const c=talk122(zid,k-q,1);if(c)prev.add(c.key)}
   for(let o=0;o<6;o++){const c=cand122(zid,k,o);if(c&&!prev.has(c.key))return c}return null};
 NL.talk122=talk122;
 setInterval(()=>{try{const z=zoneAt(S.x,S.y);if(!z||!/^nlc_/.test(z.id))return;let now=Date.now();try{const V=HOOK.vc&&HOOK.vc();if(V&&V.srvNow)now=V.srvNow()}catch(e){}const k=Math.floor(now/240000);if(k===ACH122.k)return;ACH122.k=k;
   const c=talk122(z.id,k);if(!c){ACH122.skip++;return}if(post122(c.A,c.t[0]))setTimeout(()=>{try{post122(c.B,c.t[1])}catch(e){ACH122.err++}},3500)}catch(e){ACH122.err++}},20000);
 CHK.push(()=>ACH122.err>3?['ผู้คนคุยกัน: ผิดพลาด '+ACH122.err+' ครั้ง']:[]);
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{let n=0;['nlc_hub','nlc_capital','nlc_devil'].forEach(zid=>{for(let k=0;k<40;k++){const c=talk122(zid,k);if(!c)continue;n++;[c.t[0],c.t[1]].forEach(t=>{if(!t||/undefined|NaN|\[object/.test(t))is.push('ผู้คนคุยกัน: ข้อความเสีย '+t)})}});if(!n)is.push('ผู้คนคุยกัน: ไม่มีบทสนทนาเลย');
   const w=W.find(q=>grows(q));if(w){const L=life(w);if(!(L.uL>=0&&L.uL<=40))is.push('ผู้คนฝึกเสริมกาย: ค่าผิด '+L.uL)}}catch(e){is.push('ผู้คนคุยกัน: ตัวตรวจพัง '+e.message)}});
 /* ----- รอบ 111 (16 พฤศจิกายน 2569): ขบวนของผู้ยิ่งใหญ่ ผู้คุ้มกัน พาหนะ และธรรมเนียมการต้อนรับ -----
  ศึกษาจากนิยายแนวบำเพ็ญเพียร (บันทึกไว้ใน rules/world-lore-and-npc.md หมวดขบวนผู้ยิ่งใหญ่):
   ผู้สูงศักดิ์เดินทางด้วยรถใหญ่เทียมสัตว์วิเศษสองตัว มีหมอกทองบังตัวรถ มีกลองนำขบวน กลองหยุดเมื่อเจ้าถิ่นทักทาย ผู้คุ้มกันขั้นต่ำกว่านายมาก
   ราชทูตของราชสำนักมาด้วยเรือใหญ่ ธงหลวงตั้งเด่นบนยอดเรือ ผู้ปกครองถิ่นต้องรับราชทูตชั้นสูงด้วยตนเอง แขกชั้นรองให้ผู้อาวุโสหรือผู้ใต้บังคับบัญชารับแทน
   สำนักออกเดินทางเป็นคณะ ผู้อาวุโสสองคน ศิษย์ห้าคน ม้าสามตัว รถหนึ่งคัน ออกจากประตูสำนัก
   ขบวนหยุดแล้วมีเสียงประกาศดังจากหัวขบวน ชาวเมืองออกมามุงดู คนธรรมดาคุกเข่าหลบทาง ผู้ฝึกตนหลีกทางประสานมือ
  ตารางเวลาของโลกช่วงละ 30 นาที ทุกเครื่องเห็นขบวนเดียวกันเวลาเดียวกัน เข้าเมือง 4 นาที หยุดพัก 6 นาที ออกจากเมือง 4 นาที ม้าเร็วนำข่าวมาก่อน 1 นาที
  ผู้คุ้มกันขั้นลดหลั่นจากนาย เฉลี่ยต่ำกว่านายราว 7 ขั้น ทุกคนในขบวนคุยได้และขอประลองได้ตอนขบวนหยุดพัก
  สร้างตัวคนในขบวนเฉพาะสถานที่ที่ผู้เล่นอยู่ ออกจากที่นั้นหรือขบวนจบ คนในขบวนหายไปและเจ้าเมืองที่ออกตรวจกลับที่นั่งเดิม ไม่เก็บค่าในเซฟ */
 const PR11={SL:1800000,EN:240000,ST:360000,LV:240000,PRE:60000};PR11.DUR=PR11.EN+PR11.ST+PR11.LV;
 const PRS={cur:null,err:0,n:0,ann:{},akey:'',skip:{},tk:0,ph:'',ys:new Set(),last:null,end:0};
 const SUR11=['หลี่','หวัง','จาง','หลิว','เฉิน','หยาง','จ้าว','โจว','อู๋','ซุน','หม่า','จู','หู','กัว','เหอ','เกา','หลิน','ลั่ว','เจิ้ง','เหลียง','ซ่ง','ถัง','ฮั่น','เฝิง','ตง','เซียว','เฉา','หยวน','สวี','ลู่','ไป๋','ฉิน'];
 const GIV11=['เทียนหมิง','อวิ๋นเฟิง','ชิงหลง','เหว่ยหราน','จื่อเฉิน','หมิงเยว่','ซวนอี้','เฟิงหลิง','ฮ่าวหราน','อี้ฟาน','จิ้งเหยา','ฉางเกอ','มู่หราน','เสวียนจี','หลิงซวี','เจิ้นหยวน','ซิ่วอิง','ไห่หนิง','ปิงเหอ','ฉือเยี่ยน','อวี่เฉิง','เหวินเทา','ซูหลาน','จิ่วเซียว','เป่ยเฉิน','ชิวสุ่ย','หยุนเซิง','ฉีเฟิง','หานซง','เล่อเทียน'];
 const PRK={env:{ride:'นั่งเกี้ยวหามแปดคน',veh:'เรือเหาะธงหลวง',vd:'เรือเหาะธงหลวงจอดอยู่ใกล้ประตู ธงหลวงตั้งเด่นบนยอดเรือ รอรับราชทูตกลับ',esc:'องครักษ์หลวง',ne:8,her:'ผู้ประกาศราชสำนัก',cry:'ผู้ประกาศราชสำนักร้องก้อง หลีกทาง ราชทูตหลวงแห่งพระราชวังจูเชว่มาถึง',R:150},
  mq:{ride:'นั่งในรถใหญ่เทียมสัตว์วิเศษ หมอกทองบังรอบตัวรถ',veh:'สัตว์วิเศษสองตัวที่ลากรถของท่านโหว',vd:'สัตว์วิเศษสองตัวตัวใหญ่ลากรถของท่านโหว หมอกทองบังตัวรถไว้ทั้งคัน',esc:'องครักษ์จวนโหว',ne:6,her:'ผู้ตีกลองนำขบวน',cry:'ผู้ตีกลองนำขบวนร้อง หลีกทาง ขบวนท่านโหวผ่าน',R:120},
  sect:{ride:'นั่งในรถม้าของคณะ',veh:'ม้าวิญญาณสามตัวที่ลากรถของคณะ',vd:'ม้าวิญญาณสามตัวลากรถหนึ่งคันของคณะเดินทาง',esc:'ศิษย์',ne:5,her:'',cry:'ศิษย์หัวขบวนร้องบอก ขอทางให้คณะเดินทางของสำนักด้วย',R:100},
  pat:{ride:'ขี่อาชาวิญญาณ',veh:'',vd:'',esc:'ทหารรักษาเมือง',ne:6,her:'',cry:'ทหารรักษาเมืองร้องก้อง หลีกทาง ท่านออกตรวจตลาด',R:100}};
 const OF11=[[0,1],[0,-1],[-1,1],[-1,-1],[1,1],[1,-1],[-2,1],[-2,-1],[-3,0]];
 const DN11=['ทิศเหนือ','ตะวันออกเฉียงเหนือ','ทิศตะวันออก','ตะวันออกเฉียงใต้','ทิศใต้','ตะวันตกเฉียงใต้','ทิศตะวันตก','ตะวันตกเฉียงเหนือ'];
 const dir11=(dx,dy)=>DN11[((Math.round(Math.atan2(dx,-dy)/(Math.PI/4))%8)+8)%8];
 const isDest11=z=>!!z&&!!NL.PM[z]&&Z.some(q=>q.id===z)&&(!!CLORD[z]||CS.some(c=>c.z===z));
 const dests11=()=>Object.keys(CLORD).concat(CS.map(c=>c.z)).filter(isDest11);
 const cl11=s=>Math.max(0,Math.min(58,Math.round(+s||0)));
 const hm11=t=>{const d=new Date(t);return d.getHours()+' นาฬิกา '+String(d.getMinutes()).padStart(2,'0')+' นาที'};
 function prPlan(zid,slot){try{const cs=CS.find(c=>c.z===zid),city=!!CLORD[zid];if(!city&&!cs)return null;const h=strH(zid+'#pr111#'+slot);if(hs(h,1)>=(city?.45:.3))return null;
   const t0=slot*PR11.SL+Math.floor(hs(h,2)*12)*60000,r=hs(h,3),dev=zid==='nlc_devil';
   let k=cs?(r<.45?'env':r<.75?'sect':'mq'):dev?(r<.6?'pat':'sect'):(r<.2?'env':r<.45?'mq':r<.75?'sect':'pat');let src=null;
   if(k==='sect'){const L=CS.filter(c=>c.z!==zid&&NL.PM[c.z]&&!(cs&&(cs.foe===c.id||c.foe===cs.id))&&!(dev&&c.id!=='blood')&&!(zid==='nlc_holy'&&c.id==='blood'));if(L.length)src=L[Math.floor(hs(h,4)*L.length)%L.length];else k=dev||city?'pat':'mq'}
   if(k==='pat'&&!city)k='mq';
   const D=PRK[k],used=new Set(),nmA=i=>SUR11[Math.floor(hs(h,10+i*2)*SUR11.length)%SUR11.length]+GIV11[Math.floor(hs(h,11+i*2)*GIV11.length)%GIV11.length],
    uniq=i=>{let n=nmA(i),j=0;while(used.has(n)&&j<30){n=nmA(i+50+j);j++}used.add(n);return n};
   let L,lt,ln;if(k==='env'){L=50+Math.floor(hs(h,5)*6);ln=uniq(0);lt='ราชทูตหลวง '+ln}else if(k==='mq'){L=44+Math.floor(hs(h,5)*8);ln=uniq(0);lt='ท่านโหว '+ln}
   else if(k==='sect'){L=cl11(src.ms-2-Math.floor(hs(h,5)*3));ln=uniq(0);lt='ผู้อาวุโสใหญ่'+src.n+' '+ln}else{const C=CLORD[zid];L=C[2];ln=C[1];used.add(ln);lt=C[0]+' '+C[1]}
   const M=[];if(k==='pat')M.push({r:'lead',lord:1,st:L,f:0,s:0});else M.push({r:'lead',n:lt+' ('+D.ride+')',st:L,f:0,s:0,role:'elder'});
   if(k==='sect')M.push({r:'eld',n:'ผู้อาวุโส'+src.n+' '+uniq(1)+' (คณะเดินทางของ'+src.n+')',st:cl11(L-2-Math.floor(hs(h,6)*3)),f:-1,s:0,role:'elder'});
   if(D.her)M.push({r:'her',n:D.her+' '+uniq(2)+' (นำขบวนของ'+lt+')',st:cl11(L-10),f:4,s:0,role:'guard'});
   if(D.veh)M.push({r:'veh',n:D.veh+(k==='env'?'ของ'+lt:'')+' ('+(k==='env'?'จอดรอ':'พาหนะของขบวน')+')',f:k==='env'?null:1,s:0});
   for(let i=0;i<D.ne;i++){const st=k==='sect'?cl11(L-12-Math.round(i*8/Math.max(1,D.ne-1))):cl11(L-3-Math.round(i*9/Math.max(1,D.ne-1)));
    M.push({r:'esc',n:(k==='sect'?'ศิษย์'+src.n:D.esc)+' '+uniq(3+i)+' ('+(k==='sect'?'คณะเดินทางของ'+src.n:'ผู้คุ้มกัน'+lt)+')',st,f:OF11[i][0],s:OF11[i][1],role:k==='sect'?'disciple':'guard'})}
   return{k,zid,slot,t0,L,lt,ln,src:src?src.id:'',M,h,key:zid+'#'+slot}}catch(e){PRS.err++;return null}}
 function prNow(zid,now){const s=Math.floor(now/PR11.SL);for(const sl of[s,s+1]){const p=prPlan(zid,sl);if(!p)continue;const t=now-p.t0;if(t<-PR11.PRE||t>=PR11.DUR)continue;
   const ph=t<0?'pre':t<PR11.EN?'in':t<PR11.EN+PR11.ST?'stay':'out',f=ph==='in'?t/PR11.EN:ph==='out'?(t-PR11.EN-PR11.ST)/PR11.LV:ph==='stay'?1:0;return{p,ph,f,t,key:p.key}}return null}
 const seat11=lw=>{if(!lw.pr0)try{Object.defineProperty(lw,'pr0',{value:{x:lw.x,y:lw.y},writable:true,configurable:true,enumerable:false})}catch(e){lw.pr0={x:lw.x,y:lw.y}}return lw.pr0};
 const inZ11=(z,x,y)=>{const q=zoneAt(x,y);return !!q&&q.id===z};
 function prPts(p){const zid=p.zid,Sp=spots(zid),r=NL.PM[zid].r,mid={x:Math.round((r[0]+r[2])/2),y:Math.round((r[1]+r[3])/2)};if(!Sp)return null;const lw=W.find(w=>w.npc==='citylord'&&w.z===zid);
  if(p.k==='pat'){if(!lw)return null;const s0=seat11(lw),m=Sp.mk[Math.abs(p.h)%Sp.mk.length];let B={x:m.x,y:m.y+2};if(!inZ11(zid,B.x,B.y))B={x:m.x,y:m.y};return{A:{x:s0.x,y:s0.y},B,gate:'ที่พำนักของ'+nm0(lw),dest:'ตลาด',lw}}
  const GR11=Sp.gate.filter(q=>q.n),dk=W.find(w=>w.npc==='sgdock'&&w.z===zid),g=(p.k==='env'&&dk)?dk:GR11.length?GR11[Math.abs(p.h)%GR11.length]:dk||Sp.gate[0],cs=CS.find(c=>c.z===zid);let B=null,dest='';/* ราชทูตมาด้วยเรือเหาะ ลงที่ท่าเรือเหาะ ขบวนอื่นเข้าทางประตูจริง ถ้าไม่มีประตูเข้าทางท่าเรือเหาะ */
  if(cs){const R0=rmOf(zid,'cshead'),dw=R0&&W.find(w=>w.rd104===R0.id);if(dw){B={x:dw.x,y:dw.y+3};if(!inZ11(zid,B.x,B.y))B={x:dw.x,y:dw.y}}dest='หน้าตำหนักเจ้าสำนัก'}
  else if(lw){B={x:lw.x,y:lw.y+3};if(!inZ11(zid,B.x,B.y))B={x:lw.x,y:lw.y};dest='ที่พำนักของ'+nm0(lw)}
  if(!B){B=mid;dest='กลาง'+NL.PM[zid].n}const A={x:g.x,y:g.y};if(!inZ11(zid,A.x,A.y)||!inZ11(zid,B.x,B.y))return null;return{A,B,gate:g.npc==='sgdock'?'ท่าเรือเหาะ':g.n?nm0(g):'ขอบเมืองด้าน'+dir11(g.x-mid.x,g.y-mid.y).replace('ทิศ',''),dest,lw:lw||null}}
 const lp11=(q,pt)=>{const A=pt.A,B=pt.B,f=Math.max(0,Math.min(1,q.f));if(q.ph==='in')return{x:A.x+(B.x-A.x)*f,y:A.y+(B.y-A.y)*f};if(q.ph==='out')return{x:B.x+(A.x-B.x)*f,y:B.y+(A.y-B.y)*f};return q.ph==='stay'?{x:B.x,y:B.y}:{x:A.x,y:A.y}};
 const u11=(q,pt)=>{let dx=pt.B.x-pt.A.x,dy=pt.B.y-pt.A.y;if(q.ph==='out'){dx=-dx;dy=-dy}if(Math.abs(dx)>=Math.abs(dy))return[Math.sign(dx)||1,0];return[0,Math.sign(dy)||1]};
 const tg11=(P,u,m)=>{const v=[-u[1],u[0]];return{x:Math.max(0,Math.round(P.x+m.f*u[0]+m.s*v[0])),y:Math.max(0,Math.round(P.y+m.f*u[1]+m.s*v[1]))}};
 const homeZ11=p=>p.k==='sect'?(CSM[p.src]||{}).z:p.k==='pat'?p.zid:NL.PM.nlc_palace&&p.k==='env'?'nlc_palace':'nlc_capital';
 const lordT11=zid=>{const C=CLORD[zid];return C?C[0]+' '+C[1]:''};
 function prSpawn(q,pt){const p=q.p,D=PRK[p.k],E=[],P=lp11(q,pt),u=u11(q,pt),hz=homeZ11(p),nEsc=p.M.filter(m=>m.r==='esc').length,lead='ขบวนของ'+p.lt+' ขั้น'+RNX(p.L)+' '+D.ride+' มีผู้คุ้มกัน '+nEsc+' คน';
  for(const m of p.M){if(m.lord){E.push({m,w:pt.lw,lord:1});continue}let n=m.n;if(W.some(w=>w.n===n))n=n.replace(' (',' คนที่ '+(E.length+1)+' (');
   const t=m.f==null?{x:pt.A.x+2,y:pt.A.y+2}:tg11(P,u,m),f=free7(p.zid,t.x,t.y);if(!f){if(m.r==='lead')break;continue}
   const o={z:p.zid,n,x:f[0],y:f[1],npc:m.r==='veh'?'pr111v':'pr111',pr111:p.key,r111:m.r};
   if(m.r==='veh')o.desc111=D.vd;else{o.st=m.st;o.role=m.role||'guard';o.lead=m.r==='lead'?lead:m.r==='eld'?'ผู้อาวุโสในคณะเดินทางของ'+p.lt:m.r==='her'?'ผู้นำขบวนของ'+p.lt:'ผู้คุ้มกันในขบวนของ'+p.lt}
   if(hz&&NL.PM[hz])try{Object.defineProperty(o,'hm7',{value:{x:o.x,y:o.y,z:hz,hz},writable:true,configurable:true,enumerable:false})}catch(e){}
   OCC.add(o.z+':'+o.x+','+o.y);W.push(o);E.push({m,w:o})}
  if(!E.some(e=>e.m.r==='lead')){E.forEach(e=>{if(!e.lord)rm11(e.w)});PRS.skip[p.key]=1;return false}
  PRS.cur={key:p.key,p,pt,E};PRS.ys=new Set();PRS.n++;return true}
 const rm11=w=>{OCC.delete(w.z+':'+w.x+','+w.y);const i=W.indexOf(w);if(i>=0)W.splice(i,1)};
 function prDespawn(){const c=PRS.cur;if(!c)return;PRS.cur=null;PRS.ph='';c.E.forEach(e=>{if(e.lord){const w=e.w,s=w.pr0;if(s&&(w.x!==s.x||w.y!==s.y)&&W.includes(w)){const f=okXY(w.z,s.x,s.y)?[s.x,s.y]:free7(w.z,s.x,s.y);if(f)mv7(w,w.z,f[0],f[1])}}else rm11(e.w)})}
 const curT11=q=>{const p=q.p;return(p.k==='pat'?p.lt+' ออกตรวจตลาด':p.k==='sect'?'คณะเดินทางของ'+(CSM[p.src]||{}).n+' นำโดย'+p.lt:'ขบวนของ'+p.lt)};
 const kindT11=p=>p.k==='env'?'ราชทูตหลวง '+p.ln+' ขั้น'+RNX(p.L)+' มาด้วยเรือเหาะธงหลวง':p.k==='mq'?'ท่านโหว '+p.ln+' ขั้น'+RNX(p.L)+' มาด้วยรถเทียมสัตว์วิเศษ':p.k==='sect'?'คณะเดินทางของ'+(CSM[p.src]||{}).n+' นำโดย'+p.lt+' ขั้น'+RNX(p.L):p.lt+' ออกตรวจตลาด';
 function prot11(p){const cs=CS.find(c=>c.z===p.zid),lt=lordT11(p.zid);if(p.k==='pat')return p.lt+' หยุดตรวจตลาด ถามราคาสินค้าและดูตาชั่งของพ่อค้า พ่อค้าพากันคำนับ';
  if(p.k==='env')return cs?'ราชทูตลงจากเกี้ยว เข้าไปพบ'+cs.hd+'ในตำหนัก ราชทูตชั้นสูงเช่นนี้เจ้าสำนักต้องรับด้วยตนเองตามข้อตกลงระหว่างราชสำนักกับสำนักใหญ่ กลองหยุดตีทันที':lt+' ก้าวออกมาคำนับรับราชทูตหลวงด้วยตนเอง ราชทูตชั้นสูงผู้ปกครองถิ่นต้องรับเอง กลองหยุดตีทันทีที่ทักทายกัน';
  if(cs)return 'ศิษย์เฝ้าตำหนักเข้าไปแจ้ง ผู้อาวุโสของ'+cs.n+'เป็นผู้รับแขก แขกชั้นนี้ไม่ถึงกับต้องให้เจ้าสำนักออกมาเอง';
  return (p.k==='mq'?'ท่านโหวลงจากรถ':p.lt+' ลงจากรถ')+' เข้าไปคารวะ'+(lt||'ผู้ปกครองถิ่น')+' แขกชั้นนี้เป็นฝ่ายไปคารวะผู้ปกครองถิ่นเอง'+(p.k==='mq'?' กลองหยุดตี':'')}
 const SP11=(k,x,y,g,R)=>{try{const f=window.__SPOT8;return f?f(k,x,y,g,R):false}catch(e){return false}};
 function prTick(){if(!W.length)return;PRS.tk++;const z=zoneAt(S.x,S.y),zid=z?(z.hz||z.id):'',now=Date.now(),inSt=!!z&&z.id===zid;
  const q=zid&&isDest11(zid)?prNow(zid,now):null,c=PRS.cur;
  if(c&&(!q||q.key!==c.key||q.ph==='pre')){const ended=c.p.zid===zid&&(!q||q.key!==c.key)&&now>=c.p.t0+PR11.DUR;prDespawn();if(!ended&&PRS.akey===c.key){PRS.ann.start=0;PRS.ann.nrin=0;PRS.ann.nrout=0}
   if(ended&&inSt&&!PRS.ann[c.key+':end']){PRS.ann[c.key+':end']=1;if(c.p.k==='env')SP11('englift',c.pt.A.x,c.pt.A.y,.6,PRK.env.R);say(c.p.k==='pat'?c.p.lt+' กลับถึงที่พำนักแล้ว':c.p.k==='env'?'เรือเหาะธงหลวงของ'+c.p.lt+' ออกไปแล้ว':curT11({p:c.p})+' ออกจาก'+NL.PM[c.p.zid].n+'ไปแล้ว')}}
  if(!q){PRS.ph='';return}
  if(PRS.akey!==q.key){PRS.akey=q.key;PRS.ann={}}
  const p=q.p,D=PRK[p.k];
  if(q.ph==='pre'){PRS.ph='pre';if(inSt&&!PRS.ann.pre){const pt=prPts(p);if(pt){PRS.ann.pre=1;say(p.k==='pat'?'อีกราวหนึ่งนาที '+p.lt+' จะออกมาตรวจตลาด':'อีกราวหนึ่งนาที '+kindT11(p)+' จะเข้ามาทาง'+pt.gate)}}return}
  if(!PRS.cur){if(PRS.skip[q.key])return;const pt=prPts(p);if(!pt){PRS.skip[q.key]=1;return}if(!prSpawn(q,pt))return}
  const cur=PRS.cur,pt=cur.pt,P=lp11(q,pt),u=u11(q,pt),prev=PRS.ph;PRS.ph=q.ph;
  cur.E.forEach(e=>{const m=e.m,w=e.w;if(m.f==null||!W.includes(w)||w.z!==p.zid)return;const t=tg11(P,u,m),d=Math.max(Math.abs(w.x-t.x),Math.abs(w.y-t.y));if(!d)return;
   if(d>6){const f=free7(p.zid,t.x,t.y);if(f)mv7(w,w.z,f[0],f[1])}else step7(w,t.x,t.y)});
  if(!inSt)return;const L=cur.E.find(e=>e.m.r==='lead');if(!L)return;const lw=L.w,dd=Math.round(Math.hypot(lw.x-S.x,lw.y-S.y)),dt=dir11(lw.x-S.x,lw.y-S.y),R=D.R;
  if(!PRS.ann.start){PRS.ann.start=1;const E2=p.M.filter(m=>m.r==='esc'),mn=Math.min(...E2.map(m=>m.st)),mx=Math.max(...E2.map(m=>m.st)),fresh=q.ph==='in'&&q.t<15000;
   if(fresh){if(p.k==='env')SP11('englift',pt.A.x,pt.A.y,.6,R);SP11('gong',lw.x,lw.y,.6,R)}
   say((fresh?D.cry+' ':'')+curT11(q)+' ขั้น'+RNX(p.L)+' ผู้คุ้มกัน '+E2.length+' คน'+(q.ph==='in'?' มุ่งหน้าไป'+pt.dest:q.ph==='stay'?' พักอยู่ที่'+pt.dest:' กลับออกไปทาง'+pt.gate)+' ห่างเจ้า '+dd+' ก้าว ทาง'+dt)}
  if(q.ph==='stay'&&prev==='in'&&!PRS.ann.arr){PRS.ann.arr=1;SP11(p.k==='env'?'fanfare':'gong',lw.x,lw.y,.55,R);say(curT11(q)+' ถึง'+pt.dest+'แล้ว พักราวหกนาที ขอพบหรือขอประลองได้')}
  if(q.ph==='out'&&prev==='stay'&&!PRS.ann.out){PRS.ann.out=1;SP11('gong',lw.x,lw.y,.55,R);say(curT11(q)+' ออกเดินทางกลับ มุ่งหน้าไป'+pt.gate)}
  if((q.ph==='in'||q.ph==='out')&&dd<=8&&!PRS.ann['nr'+q.ph]){PRS.ann['nr'+q.ph]=1;const ny=PRS.ys.size;say(curT11(q)+' ผ่านข้างเจ้า ห่าง '+dd+' ก้าว ทาง'+dt)}
  if(q.ph==='in'||q.ph==='out'){const T=PRS.tk;if((p.k==='env'||p.k==='mq')&&T%6===0)SP11('wardrum',lw.x,lw.y,.55,R);if(p.k!=='env'&&T%5===1)SP11('horse',lw.x+u[0],lw.y+u[1],.45,R);if(p.k==='env'&&T%4===2)SP11('gstep',lw.x,lw.y,.35,Math.min(R,60))}}
 setInterval(()=>{try{prTick()}catch(e){PRS.err++;if(PRS.err<3)try{bugLog('รอบ 111','ขบวนผู้ยิ่งใหญ่ผิดพลาด '+e)}catch(x){}}},500);
 NL.pr111={
  near(w){const c=PRS.cur;if(!c||(PRS.ph!=='in'&&PRS.ph!=='out')||w.pr111||w.z!==c.p.zid)return '';const L=c.E.find(e=>e.m.r==='lead');if(!L||!W.includes(L.w))return '';if(Math.hypot(w.x-L.w.x,w.y-L.w.y)>6)return '';PRS.ys.add(String(w.n));return curT11({p:c.p})},
  doing(o){const c=PRS.cur;if(o.pr111){if(!c||o.pr111!==c.key)return 'ข้าเดินทางมากับขบวน';const p=c.p,ph=PRS.ph==='stay'?'ตอนนี้ขบวนหยุดพักที่'+c.pt.dest:PRS.ph==='out'?'ตอนนี้ขบวนกำลังกลับออกไป':'ตอนนี้ขบวนกำลังมุ่งหน้าไป'+c.pt.dest,
    why=p.k==='env'?'ตามพระบัญชาของผู้ปกครองดาว มาพบ'+(CS.find(s=>s.z===p.zid)?'เจ้าสำนัก':lordT11(p.zid)||'ผู้ปกครองถิ่น'):p.k==='mq'?'มาเยือน'+(lordT11(p.zid)||'ที่นี่')+'ตามคำเชิญ':'มาเยี่ยมเยือนและแลกเปลี่ยนวิชา';
    if(o.r111==='lead')return 'ข้า'+why+' '+ph;if(o.r111==='eld')return 'ข้าเดินทางมากับ'+p.lt+' '+why+' '+ph;if(o.r111==='her')return 'ข้าเดินนำขบวนของ'+p.lt+' ร้องบอกให้ผู้คนหลีกทาง '+ph;return 'ข้าคุ้มกัน'+p.lt+' ไม่ให้ใครเข้าใกล้ตอนขบวนเคลื่อน '+ph}
   if(c&&c.p.k==='pat'&&c.pt.lw===o)return PRS.ph==='stay'?'ข้าออกมาตรวจตลาด ดูราคาสินค้าและตาชั่งของพ่อค้า อีกไม่นานจะกลับที่พำนัก':'ข้าขี่อาชาวิญญาณออกตรวจตลาด ทหารรักษาเมืองคุ้มกันอยู่รอบตัว';
   if(o.ac&&o.ac.st==='yield'&&o.ac.yn)return MORT.includes(o.role)?'ข้าคุกเข่าหลบข้างทาง '+o.ac.yn+' กำลังผ่าน':'ข้าหลีกทางประสานมือคารวะ '+o.ac.yn+' กำลังผ่าน';return ''},
  why(o){const c=PRS.cur;if(o.pr111){if(!c||o.pr111!==c.key||!W.includes(o))return 'ขบวนออกไปแล้ว';if(PRS.ph!=='stay')return 'ขบวนกำลังเคลื่อน ผู้คุ้มกันล้อมไว้ไม่ให้ใครเข้าใกล้ รอขบวนหยุดพักที่'+c.pt.dest+'ก่อนจึงขอประลองได้';return ''}
   if(c&&c.p.k==='pat'&&c.pt.lw===o&&PRS.ph!=='stay')return nm0(o)+' กำลังขี่อาชาวิญญาณตรวจเมือง ทหารรักษาเมืองขวางไว้ รอท่านหยุดที่ตลาดก่อนจึงขอประลองได้';return ''},
  now:()=>PRS.cur?{key:PRS.cur.key,ph:PRS.ph,k:PRS.cur.p.k,n:PRS.cur.E.length}:null,plan:prPlan,at:prNow,S:PRS,C:PR11,dests:dests11};
 NPC7.pr111=n=>talk100(n,()=>say(nm0(n)+' '+(NL.pr111.doing(n)||'ข้าเดินทางมากับขบวน')));NPC7.pr111v=n=>say(n.desc111||'พาหนะของขบวน');
 try{NPCDO.pr111='คนในขบวนของผู้ยิ่งใหญ่';NPCDO.pr111v='พาหนะของขบวนผู้ยิ่งใหญ่';VD.npc_pr111=.5;VD.npc_pr111v=.4}catch(e){}
 A.prstat=function(){const now=Date.now(),z=zoneAt(S.x,S.y),zid=z?(z.hz||z.id):'',cq=isDest11(zid)?prNow(zid,now):null,it=[];
  it.push({t:cq?(cq.ph==='pre'?'อีกไม่ถึงนาที '+kindT11(cq.p)+' จะมาถึงที่นี่':'ตอนนี้ '+curT11(cq)+(cq.ph==='in'?' กำลังมุ่งหน้าไปหยุดพัก':cq.ph==='stay'?' หยุดพักอยู่ ขอพบหรือขอประลองได้':' กำลังกลับออกไป')):'ตอนนี้ที่'+((NL.PM[zid]||{}).n||'นี่')+'ไม่มีขบวนของผู้ยิ่งใหญ่',i:1});
  const L=[],s0=Math.floor(now/PR11.SL);dests11().forEach(d=>{for(let s=s0;s<=s0+4;s++){const p=prPlan(d,s);if(p&&p.t0+PR11.DUR>now&&p.t0<now+7200000)L.push(p)}});L.sort((a,b)=>a.t0-b.t0);
  L.slice(0,40).forEach(p=>it.push({t:(p.t0<=now?'กำลังอยู่ที่'+NL.PM[p.zid].n+' ':hm11(p.t0)+' ที่'+NL.PM[p.zid].n+' ')+kindT11(p),i:1}));
  it.push({t:'ธรรมเนียมเวลาผู้ยิ่งใหญ่มาเยือน ราชทูตหลวงชั้นสูงผู้ปกครองถิ่นและเจ้าสำนักต้องรับด้วยตนเอง แขกชั้นรองเป็นฝ่ายไปคารวะผู้ปกครองถิ่น หรือให้ผู้อาวุโสรับแทน ขบวนเคลื่อนอยู่ผู้คุ้มกันล้อมไว้ ขอพบหรือขอประลองได้ตอนขบวนหยุดพัก',i:1},{t:'ปิด',cl:1});
  menu('ขบวนผู้ยิ่งใหญ่',it,{ent:x=>{if(x.cl){mode='play';mn=null;return say('ปิดเมนู')}say(x.t)}})};
 {const kk=['S+j','S+y','S+u','S+r','S+g','S+w','S+z'].find(k=>!KEYS[k]);if(kk){KEYS[kk]='prstat';const L=kk.slice(2).toUpperCase(),code='S+Key'+L;if(!MAIN.some(m=>m[1]===code))MAIN.push(['ขบวนผู้ยิ่งใหญ่ ตอนนี้และที่กำลังจะมา (Shift+'+L+')',code]);
   try{const pd=document.getElementById('pad');if(pd&&!pd.querySelector('[data-code="'+code+'"]')){const e=document.createElement('button');e.tabIndex=-1;e.onmousedown=ev=>ev.preventDefault();e.textContent='ขบวนผู้ยิ่งใหญ่';e.setAttribute('aria-label','ปุ่ม ขบวนผู้ยิ่งใหญ่ ฟังว่าใครมาเยือนเมืองไหน เวลาเท่าไร');e.setAttribute('data-code',code);e.onclick=()=>{if(mode==='input')return;handle({code:'Key'+L,shiftKey:true});render()};pd.appendChild(e)}}catch(e){}}
  window.__PR111K=kk||''}
 const prBad=()=>{const o=[],c=PRS.cur,now=Date.now();const st=W.filter(w=>w.pr111||w.npc==='pr111v');if(!c&&st.length)o.push('มีคนในขบวนค้างอยู่ '+st.length+' คน');
  if(c){if(now>c.p.t0+PR11.DUR+5000)o.push('ขบวนหมดเวลาแล้วยังไม่ออก');c.E.forEach(e=>{const w=e.w;if(!W.includes(w))return;if(!(w.x>=0&&w.y>=0)||!inZ11(c.p.zid,w.x,w.y))o.push(nm0(w)+' อยู่นอกเขต')});if(st.some(w=>w.pr111&&w.pr111!==c.key))o.push('มีคนจากขบวนเก่าค้างอยู่')}
  W.forEach(w=>{if(w.npc==='citylord'&&w.pr0&&!(c&&c.p.k==='pat'&&c.pt.lw===w)&&Math.max(Math.abs(w.x-w.pr0.x),Math.abs(w.y-w.pr0.y))>4)o.push(nm0(w)+' ไม่กลับที่พำนัก')});return o.slice(0,5)};
 CHK.push(()=>{const o=[];try{if(PRS.err)o.push('ขบวนผู้ยิ่งใหญ่: ผิดพลาด '+PRS.err+' ครั้ง');prBad().forEach(t=>o.push('ขบวนผู้ยิ่งใหญ่: '+t));if(!window.__PR111K||KEYS[window.__PR111K]!=='prstat'||typeof A.prstat!=='function')o.push('ขบวนผู้ยิ่งใหญ่: ปุ่มลัดไม่พร้อม');
   if(window.__PR111K&&!document.querySelector('#pad [data-code="S+Key'+window.__PR111K.slice(2).toUpperCase()+'"]'))o.push('ขบวนผู้ยิ่งใหญ่: ไม่มีปุ่มบนแผงสัมผัส');if(!ACT_N.yield)o.push('ขบวนผู้ยิ่งใหญ่: ไม่มีสถานะหลีกทาง')}catch(e){o.push('ขบวนผู้ยิ่งใหญ่: ตรวจไม่สำเร็จ '+e)}return o});
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(prBad().length){const c=PRS.cur;if(c&&Date.now()>c.p.t0+PR11.DUR)prDespawn();for(let i=W.length-1;i>=0;i--){const w=W[i];if((w.pr111||w.npc==='pr111v')&&!(PRS.cur&&w.pr111===PRS.cur.key))rm11(w)}
    W.forEach(w=>{if(w.npc==='citylord'&&w.pr0&&!(PRS.cur&&PRS.cur.p.k==='pat'&&PRS.cur.pt.lw===w)){const s=w.pr0;if(Math.max(Math.abs(w.x-s.x),Math.abs(w.y-s.y))>4){const f=free7(w.z,s.x,s.y);if(f)mv7(w,w.z,f[0],f[1])}}});fx.push(['pr111','จัดขบวนผู้ยิ่งใหญ่ที่ค้างให้เรียบร้อย'])}
   if(window.__PR111K&&KEYS[window.__PR111K]!=='prstat'){KEYS[window.__PR111K]='prstat';fx.push(['pr111k','คืนปุ่มขบวนผู้ยิ่งใหญ่'])}}catch(e){}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{try{const D=dests11();if(D.length<10)is.push('ขบวนผู้ยิ่งใหญ่: สถานที่รับขบวนมีแค่ '+D.length);const s0=Math.floor(Date.now()/PR11.SL);let n=0;
   D.forEach(z=>{for(let s=s0;s<s0+6;s++){const p=prPlan(z,s);if(!p)continue;n++;if(!PRK[p.k])is.push('ขบวนผู้ยิ่งใหญ่: ชนิดขบวนผิด '+p.k);if(!p.M.length||p.M[0].r!=='lead')is.push('ขบวนผู้ยิ่งใหญ่: ไม่มีผู้นำขบวนที่'+z);
    p.M.forEach(m=>{if(m.r!=='veh'&&!(Number.isInteger(m.st)&&m.st>=0&&m.st<=61))is.push('ขบวนผู้ยิ่งใหญ่: ขั้นพลังผิด '+(m.n||p.lt));if(!m.lord&&!m.n)is.push('ขบวนผู้ยิ่งใหญ่: คนในขบวนไม่มีชื่อ')});
    const N=p.M.filter(m=>m.n).map(m=>m.n);if(new Set(N).size!==N.length)is.push('ขบวนผู้ยิ่งใหญ่: ชื่อซ้ำในขบวนที่'+z);if(p.k==='sect'&&!CSM[p.src])is.push('ขบวนผู้ยิ่งใหญ่: ไม่พบสำนักต้นทาง');
    if(/นิยาย/.test(JSON.stringify(p.M)+p.lt))is.push('ขบวนผู้ยิ่งใหญ่: มีคำต้องห้าม');if(s===s0&&!prPts(p))is.push('ขบวนผู้ยิ่งใหญ่: หาเส้นทางที่'+NL.PM[z].n+'ไม่ได้')}});
   if(!n)is.push('ขบวนผู้ยิ่งใหญ่: ไม่มีขบวนในสามชั่วโมงข้างหน้า')}catch(e){is.push('ขบวนผู้ยิ่งใหญ่: ตรวจไม่สำเร็จ '+e)}});
 CSE.tasksOf=c=>tasksOf(CSM[c]);CSE.CS=CS;CSE.stock=c=>stock(CSM[c]);CSE.pstock=pstock;
})()}catch(e){console.error('R100',e);try{bugLog('รอบ 100','ตั้งสำนักใหญ่ไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002030]

//#region [game 002320] รอบ 186 (28 พ.ย. 2569 ผู้บงการสั่ง "ประตูก็ไม่มีเสียงปิดมีแต่เสียงเปิด ให้แต่ละที่เส… | drP drD drO
/* ===== รอบ 186 (28 พ.ย. 2569 ผู้บงการสั่ง "ประตูก็ไม่มีเสียงปิดมีแต่เสียงเปิด ให้แต่ละที่เสียงเปิดเสียงปิดไม่เหมือนกัน แต่ละที่ต้องเป็นเสียงของตัวเอง ย้ำไว้ในกฎ" เลือกข้อ ก ทุกห้องไม่ซ้ำ)
   กฎเสียงประตู (ห้ามละเมิด): 1) ประตูทุกบานมีทั้งเสียงเปิดและเสียงปิด 2) ทุกสถานที่ ทุกห้อง มีเสียงเปิดและเสียงปิดของตัวเอง ไม่ซ้ำกับที่ไหนเลย และเสียงเปิดกับเสียงปิดไม่เหมือนกัน
   3) ผ่านประตูหนึ่งครั้ง ทั้งเข้าและออก = เสียงเปิดแล้วตามด้วยเสียงปิด เหมือนประตูจริง 4) คนรอบตัวทั้งสองฝั่งประตูได้ยินชุดเดียวกับเจ้าของ (รหัส dz ประจำสถานที่ ส่งครั้งเดียวต่อการผ่าน)
   5) ผสมจากเสียงบันทึกจริงเท่านั้น ตัดช่วงเสียงได้ ไม่ดัดเสียง ไม่สังเคราะห์ 6) สถานที่ของประตู = โซนที่อยู่ด้านในของประตู (ห้องในโถง โถงในโลก) 7) ประตูใหม่ทุกบานต้องเรียก drP(รหัสสถานที่) หรือ drD(โซนต้นทาง,โซนปลายทาง) เท่านั้น
   ตัวตรวจ CHK ฟ้องถ้าประตูไหนไม่มีคู่เสียง เสียงซ้ำ เปิดเหมือนปิด ไฟล์เสียงหาย หรือรหัสคนรอบตัวผิด
   วัสดุตามสถานที่: ไม้ ไม้ไผ่ ไม้บานใหญ่ เหล็ก หิน หยก เรือเหาะ ประตูมิติ ชั้นเสียงแต่ละวัสดุมีจำนวนตัวเลือกเป็นจำนวนเฉพาะสัมพัทธ์กัน แต่ละที่ได้ชุดที่ต่างกันทุกชั้นจากห้องข้างๆ */
function drP(id,v){try{return !!(window.__DR186&&window.__DR186.pass(id,v))}catch(e){return false}}
function drD(a,b,v){try{return !!(window.__DR186&&window.__DR186.door(a,b,v))}catch(e){return false}}
function drO(a,b){try{return window.__DR186?window.__DR186.of(a,b):null}catch(e){return null}}
/* รอบ 200: เขตของดาวเหรินเจียนประกาศตรงนี้ ก่อนตัวจัดเสียงประตูประจำสถานที่ของรอบ 186 เพื่อให้โรงน้ำชาสมาคมมีเสียงประตูของตัวเอง รหัส zrj_tea เรียงท้ายสุดของกลุ่มประตูไม้ จึงไม่เลื่อนเสียงประตูของสถานที่เดิม ระบบของดาวอยู่ในบล็อกรอบ 200 ท้ายไฟล์ */
try{if(!Z.some(z=>z.id==='rj1'))Z.push({id:'rj1',n:'เมืองหลินเจียง ดาวเหรินเจียน',r:[8000,40000,8600,40600],b:0,safe:1,min:0,rj:1});if(!Z.some(z=>z.id==='zrj_tea'))Z.push({id:'zrj_tea',n:'ภายในโรงน้ำชาสมาคมเมืองหลินเจียง',r:[8000,41500,8040,41524],b:0,safe:1,min:0,inn:1,rj:1})}catch(e){console.error('R200Z',e)}
try{if(!Z.some(z=>z.id==='mw1'))Z.push({id:'mw1',n:'ย่านรื่นรมย์ กรุงเทพมหานคร โลกปัจจุบัน',r:[12000,40000,12600,40600],b:0,safe:1,min:0,mw:1})}catch(e){console.error('R206Z',e)}/* รอบ 206: เขตของโลกปัจจุบัน ระบบของโลกอยู่ในบล็อกรอบ 206 ท้ายไฟล์ (src/modern) */

//#endregion [game 002320]

//#region [game 002350] รอบ 187 (28 พ.ย. 2569 ผู้บงการสั่ง "ตรงบ่อน้ำนั่งสมาธิในโลกใบเล็ก ไม่ให้สัตว์อสูรมาต…
/* ===== รอบ 187 (28 พ.ย. 2569 ผู้บงการสั่ง "ตรงบ่อน้ำนั่งสมาธิในโลกใบเล็ก ไม่ให้สัตว์อสูรมาตีได้" เลือกข้อ ก บ่อเป็นเขตปลอดภัยแบบเดียวกับจุดเกิด)
   ด่านเดียว safeAt9: บ่อแช่น้ำวิญญาณ (WSOAK รัศมีเดียวกับ inSoak) อสูรทุกตัวรวมราชันอสูรไม่ไล่ไม่ตี (think ผ่าน playerSafeFrom) ตัวที่ไล่อยู่เลิกไล่กลับถิ่น
   ผลตามเขตปลอดภัยเดิม: ใช้วิชาโจมตีไม่ได้ (noFightAt) สัตว์อสูรที่เรียกออกไม่สู้ (foPetFight) ผู้เล่นตีกันไม่ได้ทั้งสองทาง (pvpWhyNot0 และฝั่งรับ) รับทัณฑ์สายฟ้าไม่ได้
   ด่านสุดท้ายใน monAttack และท่าไม้ตายบอส: คนอยู่ในเขตปลอดภัย ไม่มีความเสียหาย นับ MAI.safeHit (ต้องเป็นศูนย์ ถ้าไม่ใช่ แปลว่าตัวคิดอสูรมีทางหลุด)
   ตัวเฝ้าเสียงสังเคราะห์ (กฎข้อ 2 ผู้บงการย้ำ): นับการเรียกตัวสร้างคลื่นเสียงทุกครั้ง (window.__SYN187) ต้องเป็นศูนย์ */
try{(()=>{
 const PWF='bd_hmwf',PWo=()=>window.__PW134||null,PAo=()=>{const P=PWo();return P&&P.act||null};
 const L=['บ่อแช่น้ำวิญญาณในทุ่งโลกใบเล็กเป็นเขตปลอดภัยแล้ว เดินลงไปยืนในบ่อ อสูรทุกตัวไม่ไล่และไม่โจมตีเจ้า ทั้งอสูรที่ตีระยะประชิด อสูรที่ยิงพลังธาตุจากไกล อสูรที่บินได้ และราชันอสูรประจำโลก',
  'อสูรที่ไล่ตามเจ้ามา พอเจ้าลงบ่อจะเลิกไล่และกลับถิ่นของมัน ถ้าเจ้าขึ้นจากบ่อแล้วมีอสูรอยู่ใกล้ มันไล่และโจมตีได้อีกตามปกติ',
  'นั่งสมาธิในบ่อ (กด Z) ได้ต่อเนื่อง ไม่ถูกอสูรตีจนสมาธิหลุดอีก แต้มฝึกฝนเพิ่มจากบ่อแช่ และการฟื้นเลือดกับลมปราณวินาทีละ 5 เปอร์เซ็นต์ ยังได้เหมือนเดิม',
  'ในบ่อใช้วิชาโจมตีไม่ได้ เหมือนจุดเกิดตอนเข้าแผนที่ กดวิชาโจมตีจะเป็นการฝึกท่า ไม่มีผู้ใดบาดเจ็บ ส่วนวิชารักษา เกราะปราณ และขี่กระบี่ยังใช้ได้',
  'สัตว์อสูรที่เจ้าเรียกออกมาไม่สู้ระหว่างเจ้าอยู่ในบ่อ ส่วนสัตว์อสูรที่ปล่อยเดินเล่นในโลกใบเล็ก ยังช่วยสู้อสูรป่าที่เดินผ่านเองเหมือนเดิม',
  'ผู้เล่นตีกันในบ่อไม่ได้ ทั้งตีคนที่อยู่ในบ่อและตีออกมาจากในบ่อ แม้ทั้งสองฝ่ายเปิดโหมดสู้ ลานประลองกลางทุ่งยังประลองได้ตามเดิม',
  'รับทัณฑ์สายฟ้าในบ่อไม่ได้ ต้องขึ้นจากบ่อไปที่โล่งก่อน',
  'ลงบ่อเมื่อไร เกมบอกว่าในบ่อเป็นเขตปลอดภัย พร้อมเสียงน้ำกระเซ็นที่คนรอบตัวได้ยินด้วย ขึ้นจากบ่อ เกมบอกว่าพ้นเขตปลอดภัยแล้ว อสูรโจมตีได้อีก',
  'บ่อแช่อยู่ในทุ่งหญ้าปราณของโลกใบเล็ก ออกจากกระท่อมมาที่ทุ่ง กด M เลือก บ่อแช่น้ำวิญญาณ แล้วเดินลงไปยืนในบ่อ ส่วนห้องในกระท่อมและห้องเงียบในบ้านที่มีเบาะนั่งสมาธิ เป็นห้องปิด อสูรเข้าไม่ถึงอยู่แล้ว'];
 const GL=()=>L.map(t=>({t}));
 try{GUIDE.r187=GL}catch(e){}
 try{(window.__GOPEN=window.__GOPEN||{}).r187=()=>{try{menu('คู่มือรอบ 187 บ่อแช่น้ำวิญญาณเป็นเขตปลอดภัย',GL().concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){}}}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-11-28',c:[C_MAP,C_FIX],gd:'r187',h:'บ่อแช่น้ำวิญญาณในโลกใบเล็กเป็นเขตปลอดภัย อสูรไม่ไล่ไม่ตี นั่งสมาธิในบ่อไม่หลุดอีก รอบ 187',b:L.slice()})}catch(e){}
 const TT='บ่อแช่น้ำวิญญาณในโลกใบเล็กเป็นเขตปลอดภัย อสูรไม่ตี รอบ 187';
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L.slice()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{if(put())fx.push(['gd187','ใส่เรื่องรอบ 187 ในคู่มือละเอียดคืน'])}catch(e){}});
 const SY=()=>window.__SYN187||{osc:0,on:0,last:''};
 /* ตัวตรวจ: ส่วนเรขาคณิตของบ่อคิดเมื่อตำแหน่งบ่อเปลี่ยน ส่วนสถานะขณะเล่นตรวจทุกรอบ (เบามาก) */
 const GC={k:'',v:[]};
 const geo=P=>{const k=P.c[0]+','+P.c[1]+','+P.r;if(GC.k===k)return GC.v;const o=[],cx=P.c[0],cy=P.c[1],r=P.r;let inBad=0,outBad=0;
  if(!safeAt9(cx,cy))o.push('บ่อแช่เขตปลอดภัย: กลางบ่อไม่เป็นเขตปลอดภัย');
  for(let dx=-r-3;dx<=r+3;dx++)for(let dy=-r-3;dy<=r+3;dy++){const x=cx+dx,y=cy+dy,d=Math.hypot(dx,dy),v=PWSAFE187(PWF,x,y)===true;if(d<=r&&!v)inBad++;if(d>r&&v)outBad++}
  if(inBad)o.push('บ่อแช่เขตปลอดภัย: ช่องในบ่อที่ไม่ปลอดภัย '+inBad+' ช่อง');if(outBad)o.push('บ่อแช่เขตปลอดภัย: ช่องนอกบ่อที่ปลอดภัยผิด '+outBad+' ช่อง');
  if(PWSAFE187('v',cx,cy)===true)o.push('บ่อแช่เขตปลอดภัย: นอกโลกใบเล็กปลอดภัยผิด');GC.k=k;GC.v=o;return o};
 const chk=()=>{const o=[];try{
  if(typeof PWSAFE187!=='function')o.push('บ่อแช่เขตปลอดภัย: ไม่มีตัวเช็กบ่อในโลกใบเล็ก');
  else{const PA=PAo(),P=PA&&PA.WSOAK;if(!P||!Array.isArray(P.c)||!(P.r>0))o.push('บ่อแช่เขตปลอดภัย: ไม่พบตำแหน่งบ่อ');
   else{if(Z.some(z=>z&&z.id===PWF))geo(P).forEach(m=>o.push(m));
    try{if(PA.inSoak&&PA.inSoak()&&!gateSafe())o.push('บ่อแช่เขตปลอดภัย: ยืนในบ่อแต่ไม่เป็นเขตปลอดภัย')}catch(e){o.push('บ่อแช่เขตปลอดภัย: ตรวจที่ยืนพัง '+e.message)}}}
  const M=HOOK.MAI;if(M&&(M.safeHit|0)>0)o.push('เขตปลอดภัย: อสูรพยายามโจมตีคนในเขตปลอดภัย '+(M.safeHit|0)+' ครั้ง (กันไว้แล้ว ต้องตรวจตัวคิดอสูร)');
  const Y=SY();if(!Y.on)o.push('เสียงสังเคราะห์: ตัวเฝ้าไม่ทำงาน');if((Y.osc|0)>0)o.push('เสียงสังเคราะห์: มีโค้ดสร้างคลื่นเสียง '+(Y.osc|0)+' ครั้ง ('+Y.last+') ผิดกฎข้อ 2 ห้ามเด็ดขาด');
  if(DAILY_ANN.length>9000)o.push('รอบ 187: ประกาศประจำวันยาวเกินไป');
  if(!/บ่อแช่น้ำวิญญาณในโลกใบเล็ก/.test(TIPS.join('|')))o.push('รอบ 187: คำแนะนำเขตปลอดภัยไม่มีบ่อแช่');
  const n=NEWS.find(x=>x&&x.gd==='r187'),p=NEWS.find(x=>x&&x.gd==='r186');if(!n)o.push('รอบ 187: ไม่มีข่าว');else if(p&&n.id<=p.id)o.push('รอบ 187: ข่าวรอบ 187 ไม่ได้อยู่หลังข่าวรอบ 186');
  if(!window.__GOPEN||typeof window.__GOPEN.r187!=='function')o.push('รอบ 187: ไม่มีคู่มือละเอียด')}catch(e){o.push('รอบ 187 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 187 ตัวตรวจพัง '+e.message]}});
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));
  try{const PA=PAo();if(PA&&Array.isArray(PA.ASOAK&&PA.ASOAK.c)&&typeof PWSAFE187==='function'){const P=PA.WSOAK;if(!PA.ASOAK.c.some(c=>c[0]===P.c[0]&&c[1]===P.c[1]))is.push('บ่อแช่เขตปลอดภัย: บ่อไม่อยู่ในที่ตั้งที่กำหนด');
   if(P.r!==PA.ASOAK.r)is.push('บ่อแช่เขตปลอดภัย: รัศมีเขตปลอดภัยไม่ตรงกับรัศมีบ่อ')}}catch(e){is.push('รอบ 187 ตัวตรวจลึกพัง '+e.message)}});
 window.__R187={chk,put,GC};
})()}catch(e){console.error('R187',e);try{bugLog('รอบ 187','บ่อแช่เขตปลอดภัยไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002350]

//#region [game 002430] รอบ 198 (4 ธ.ค. 2569 ผู้บงการสั่ง "อนุญาตให้ขับเรือ อนุญาตให้ทำอะไรในเรือ แล้วทำไม่ไ…

/* ===== รอบ 198 (4 ธ.ค. 2569 ผู้บงการสั่ง "อนุญาตให้ขับเรือ อนุญาตให้ทำอะไรในเรือ แล้วทำไม่ได้ แล้วก็ตรวจสอบอีกด้วย ห้ามมีบั๊กทุกชนิด ไปเช็คพวกเกมระดับโลก" และ "ไม่ต้องสร้างกฎใหม่ ก็มันเคยวางกฎไว้อยู่แล้ว ตอนนี้มันแค่ขับไม่ได้")
   อาการ: เจ้าของเรือเปิดสิทธิ์แขกในเมนู T แล้ว (ขับเรือ และห้องต่างๆ) แขกกด D ยังได้ยินว่า เจ้าของเรือยังไม่อนุญาตให้แขกขับเรือ ห้องในเรือก็บอกว่ายังไม่อนุญาต
   ต้นเหตุ: ตัวคุมการส่งตำแหน่งรอบ 123 (ฟังก์ชัน prsSan) ตัดช่อง sb เหลือ 6 ช่องตามกฎ sb (ช่อง 0 ถึง 5) ทุกครั้ง แต่ระบบสิทธิ์แขก (รอบ 46) เก็บสิทธิ์แขกไว้ที่ sb ช่อง 6 และทิศหัวเรือที่ช่อง 7
   ข้อมูลจึงไม่เคยถึงเครื่องแขก ตัวอ่านสิทธิ์ของแขก (ownSb ownMask) ได้ 0 เสมอ
   ผลข้างเคียงที่พบเพิ่มระหว่างตรวจ: เครื่องเจ้าของเห็นหางเสือของแขกได้เฉพาะตอนยืนชั้นเดียวกับแขกและเปิดหน้าเกมอยู่ / ระหว่างแขกขับ ปุ่มลูกศร Space และ D ของเจ้าของถูกยึด เจ้าของเดินไม่ได้
   / แขกนั่งแล้วหัวเรือหันไปทิศเหนือเอง / เรือชนแล้วพูดซ้ำทุกก้าว / ขับไม่ได้ไม่บอกเหตุผล / ข้อความขึ้นเรือบอกว่าห้องใช้ได้เฉพาะเจ้าของ / เจ้าของดับเครื่องแล้วหางเสือของแขกติดเครื่องใหม่เอง
   แก้โดยไม่วางกฎใหม่ (ผู้บงการสั่ง): เจ้าของส่งข้อมูลเรือในช่องหางเสือ hl ของตัวเองที่กฎเดิมรับอยู่แล้ว เครื่องเจ้าของฟังช่องตำแหน่งภายในเรือโดยตรง แขกฟังบันทึกของเจ้าของโดยตรง
   รายละเอียดอยู่ในโมดูลขับเรือ (ค้นคำ รอบ 198) แก้ที่ต้นฉบับ: ตัวคุมการส่งตำแหน่ง สแกนรายชื่อเรือ โมดูลขับเรือ ระบบสิทธิ์แขก ข้อความขึ้นเรือ __PTY ขี่สัตว์อสูร ประกาศประจำวัน
   ไม่มีช่องใหม่ในฐานข้อมูล ไม่มีค่าใหม่ในเซฟ ไม่มีปุ่มใหม่ (D R M เดิม) ไม่มีเสียงใหม่ (เสียงผ้าไหว rustle และรหัสการกระทำ up เดิม)
   บล็อกนี้: ตัวตรวจ CHK ตัวซ่อม __R5FXH ตัวตรวจตอนเริ่ม __R5DGH ข่าว F5 คู่มือ U คำแนะนำ ===== */
try{(()=>{
 const Q=window.__R198={err:0,last:'',fix:0,hlBadT:0};
 const er=(w,e)=>{Q.err++;Q.last=w+': '+String(e&&(e.message||e)).slice(0,90);try{bugLog('รอบ 198',Q.last)}catch(x){}};
 const H=()=>window.__HELM198||null,DV=()=>window.__DRV||null;
 const TT='เรือเหาะ: แขกขับเรือและใช้ห้องตามสิทธิ์ที่เจ้าของให้ รอบ 198';
 const tOf=id=>{try{return Math.max(1,Math.min(4,window.__SHIP.tOf(id)||1))}catch(e){return 1}};
 const myU=()=>{try{const m=HOOK.vc().MP;return m&&m.auth&&m.auth.currentUser?m.auth.currentUser.uid:''}catch(e){return ''}};
 const onl=()=>{try{const M=HOOK.vc().MP;return !!(M&&M.ready&&!M.failed&&M.rt&&!window.__MP_OFF&&!window.__DUP&&myU())}catch(e){return false}};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const own=()=>!!(S.shp&&I[S.shp.id]);
 const chk=()=>{const o=[];try{
   const h=H(),d=DV();if(!h||!d){o.push('รอบ 198: ระบบหางเสือแขกไม่พร้อม');return o}
   /* ข้อมูลที่แขกต้องได้รับต้องผ่านตัวคุมการส่งตำแหน่งได้ครบทุกช่อง (บั๊กเดิม: sb ช่อง 6 และ 7 ถูกตัดทิ้ง) */
   if(typeof window.__PRSSAN!=='function')o.push('แขกขับเรือ: ตรวจตัวคุมการส่งตำแหน่งไม่ได้');
   else{const t0=['#'+'U'.repeat(28),255,7,127+128*3,1+16*5,999999999],r=window.__PRSSAN({n:'x',x:1,y:1,t:1,hl:t0},true);if(!same(r.hl,t0))o.push('แขกขับเรือ: ข้อมูลเรือของเจ้าของถูกตัดหรือเปลี่ยนก่อนส่ง แขกจะไม่ได้รับสิทธิ์');
    const g0=['U'.repeat(28),1,0,7,5,999999999],r2=window.__PRSSAN({n:'x',x:1,y:1,t:1,hl:g0},true);if(!same(r2.hl,g0))o.push('แขกขับเรือ: คำสั่งหางเสือของแขกถูกตัดหรือเปลี่ยนก่อนส่ง')}
   /* เจ้าของ: ข้อมูลเรือต้องอยู่ในตำแหน่งที่ส่งจริง และสิทธิ์ตรงกับเมนู T */
   if(own()&&!(d.on&&d.mode==='rem')){const st=h.ownStatus();if(!st)o.push('แขกขับเรือ: สร้างข้อมูลเรือของเจ้าไม่ได้');
    else{const pl={},s0=d.pxS,t0=d.pxT;try{window.__PEX(pl)}catch(e){}d.pxS=s0;d.pxT=t0;if(!same(pl.hl,st))o.push('แขกขับเรือ: ข้อมูลเรือของเจ้าไม่ได้อยู่ในตำแหน่งที่ส่ง แขกจะไม่ได้รับสิทธิ์');
     const s2=h.stOf(st);if(!s2||s2.m!==((window.__GMASK?window.__GMASK():0)&255))o.push('แขกขับเรือ: สิทธิ์แขกที่ส่งไม่ตรงกับที่ตั้งไว้ในเมนู T');
     if(s2&&s2.h!==((((S.shp.h|0)%8)+8)%8))o.push('แขกขับเรือ: ทิศหัวเรือที่ส่งไม่ตรงกับเรือจริง')}}
   /* เจ้าของออนไลน์และวางเรืออยู่: ต้องฟังหางเสือจากทุกช่องภายในเรือของตัวเอง (ไม่ขึ้นกับว่ายืนตรงไหน) */
   if(own()&&onl()&&Date.now()-h.HLS.errT>30000){const want=h.hlCells(tOf(S.shp.id)).join(',');if(h.HLS.k!==want){if(!Q.hlBadT)Q.hlBadT=Date.now();else if(Date.now()-Q.hlBadT>6000)o.push('แขกขับเรือ: เครื่องนี้ไม่ได้ฟังหางเสือจากแขกบนเรือ')}else Q.hlBadT=0}else Q.hlBadT=0;
   if(h.HLS.err&&Date.now()-h.HLS.errT<600000)o.push('แขกขับเรือ: ฟังหางเสือจากแขกบนเรือไม่สำเร็จ '+h.HLS.err+' ครั้ง');
   if(h.OW.err&&Date.now()-h.OW.errT<600000)o.push('แขกขับเรือ: ฟังข้อมูลเรือของเจ้าของไม่สำเร็จ '+h.OW.err+' ครั้ง');
   {const P=window.__PRS123;if(P&&P.noHlUntil>Date.now())o.push('แขกขับเรือ: กฎฐานข้อมูลบนเซิร์ฟเวอร์ไม่รับช่องหางเสือ hl แขกจึงขับเรือไม่ได้ ('+P.noHl+' ครั้ง)')}
   if(h.G.gf&&Date.now()-h.G.gf.t<600000)o.push('แขกขับเรือ: นั่งหางเสือแล้วขับไม่ได้ '+h.G.gf.why);
   if(S.gst&&h.G.ukT&&Date.now()-h.G.ukT>20000)o.push('เรือเหาะ: ไม่ได้รับข้อมูลสิทธิ์แขกจากเจ้าของเรือนานเกิน 20 วินาที เจ้าของอาจยังใช้เกมรุ่นเก่า');
   if(d.rem&&(!own()||d.mode!=='ship'))o.push('แขกขับเรือ: สถานะแขกขับค้างผิดรูป');
   if(d.mode==='rem'&&!S.gst)o.push('แขกขับเรือ: นั่งหางเสือเรือของผู้อื่นค้างทั้งที่ไม่ได้อยู่บนเรือ');
   if(h.HS.err>3)o.push('แขกขับเรือ: ตัวรับหางเสือผิดพลาด '+h.HS.err+' ครั้ง '+h.HS.last);
   const n2=NEWS.find(x=>x&&x.gd==='r198'),p2=NEWS.find(x=>x&&x.gd==='r197');if(!n2)o.push('รอบ 198: ไม่มีข่าว');else if(p2&&n2.id<=p2.id)o.push('รอบ 198: ข่าวรอบ 198 ไม่ได้อยู่หลังข่าวรอบ 197');
   if(!window.__GOPEN||typeof window.__GOPEN.r198!=='function')o.push('รอบ 198: ไม่มีคู่มือละเอียด');
   if(Array.isArray(window.__GDX)&&!window.__GDX.some(x=>x&&x[0]===TT))o.push('รอบ 198: ไม่มีหัวข้อในคู่มือ U');
   if(DAILY_ANN.length>9000)o.push('รอบ 198: ประกาศประจำวันยาวเกินไป');
   if(Q.err>5)o.push('รอบ 198: ผิดพลาด '+Q.err+' ครั้ง '+Q.last);
  }catch(e){o.push('รอบ 198 ตัวตรวจพัง '+e.message)}return o};
 CHK.push(()=>{try{return chk()}catch(e){return['รอบ 198 ตัวตรวจพัง '+e.message]}});
 /* ---------- ข่าว คู่มือ ---------- */
 const L=()=>['แก้แล้ว เจ้าของเรือเหาะเปิดสิทธิ์ให้แขกขับเรือและใช้ห้องในเมนู T แล้ว แต่แขกยังได้ยินว่าเจ้าของยังไม่อนุญาต ขับเรือและใช้ห้องไม่ได้ ต้นเหตุคือข้อมูลสิทธิ์ไม่เคยถึงเครื่องของแขก ตอนนี้ถึงแล้ว',
  'แขกบนเรือกด D ตรงไหนบนเรือก็ได้ เพื่อนั่งหางเสือ เกมบอกเมื่อเรือตอบรับ แล้วขับได้เหมือนเจ้าของ ลูกศรขึ้นค้างเร่ง ลงเบรกหรือถอย ซ้ายขวาหันทิศ เลข 1 ถึง 5 จำกัดเกียร์ R ฟังตำแหน่งเรือ M ฟังสิ่งรอบเรือ D ลุก บนโทรศัพท์แตะลูกศรขึ้นครั้งเดียวเรือเร่งค้างให้',
  'แขกที่ขับได้ยินเหมือนคนขับ เกียร์ขึ้นลง เรือหยุดนิ่ง เรือชนหรือติดขอบ และเรือข้ามเขต เสียงเครื่องเรือดังตามรอบเครื่องจริง คนนอกเรือได้ยินเรือแล่นเหมือนเดิม',
  'เจ้าของเรืออยู่ที่ไหนก็ได้ บนดาดฟ้า ในห้อง หรือลงไปยืนนอกเรือ เรือก็แล่นตามแขกบังคับ ระหว่างนั้นเจ้าของเดิน คุย หรือใช้ห้องได้ตามปกติ ปุ่มของเจ้าของไม่ถูกยึด เจ้าของเข้าไปในเรือแล้วกด D เมื่อไร ก็นั่งหางเสือขับเองแทนแขกทันที',
  'เรือแล่นด้วยเครื่องของเจ้าของเรือ เจ้าของจึงต้องออนไลน์และเปิดหน้าเกมไว้ ถ้าเจ้าของพักหน้าจอหรือสลับไปแอปอื่น แขกได้ยินเหตุผลทันทีและลุกจากหางเสือ ไม่ต้องรอเปล่า',
  'ถ้าขับไม่ได้ เกมบอกเหตุผลตรงๆ เช่น เจ้าของยังไม่อนุญาต หินวิญญาณในแท่นค่ายกลหมด เจ้าของนั่งหางเสืออยู่เอง แขกอีกคนขับอยู่ เรือกำลังเดินทาง หรือเจ้าของดับเครื่อง และเจ้าของได้ยินเมื่อแขกอยากขับตอนที่ยังไม่อนุญาตหรือหินวิญญาณหมด',
  'ห้องในเรือ ห้องพักผ่อน ห้องสมาธิ ค่ายกลป้องกัน ห้องปรุงยา ห้องหลอมศาสตรา บ่อน้ำวิญญาณ และแปลงสมุนไพร แขกใช้ได้ทันทีเมื่อเจ้าของอนุญาต ตอนขึ้นเรือเกมบอกว่าเจ้าของอนุญาตอะไรบ้าง และบอกทันทีเมื่อเจ้าของเปลี่ยนสิทธิ์ระหว่างอยู่บนเรือ',
  'แขกที่ขับเรือได้ต้องถือกุญแจเรือหรืออยู่ทีมเดียวกับเจ้าของ ขับได้ทีละคน แขกนั่งหรือลุกจากหางเสือ คนบนเรือได้ยินเสียง'];
 try{GUIDE.r198=()=>L().map(t=>({t}))}catch(e){}
 const openG=()=>{try{menu('คู่มือรอบ 198 แขกขับเรือเหาะและใช้ห้องในเรือ',L().map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{ent:x=>{if(x.back)return A.guide();say(x.t,1)}})}catch(e){er('คู่มือรอบ 198',e)}};
 try{(window.__GOPEN=window.__GOPEN||{}).r198=openG}catch(e){}
 try{NEWS.push({id:Math.max(...NEWS.map(n=>n.id))+1,d:'2026-12-04',c:[C_SYS],gd:'r198',h:'แก้แล้ว แขกบนเรือเหาะขับเรือและใช้ห้องได้ตามที่เจ้าของอนุญาต รอบ 198',b:L()})}catch(e){er('ข่าวรอบ 198',e)}
 const put=()=>{try{const G=window.__GDX;if(!Array.isArray(G)||G.some(x=>x&&x[0]===TT))return 0;G.unshift([TT,L()]);return 1}catch(e){return 0}};put();setTimeout(put,4000);
 try{TIPS.push('แขกบนเรือเหาะกด D นั่งหางเสือขับเรือได้ เมื่อเจ้าของอนุญาตในเมนู T เลือก สิทธิ์ของแขกบนเรือ เจ้าของเรือต้องออนไลน์และเปิดหน้าเกมไว้ เรือจึงแล่นได้')}catch(e){}
 /* ---------- ตัวซ่อม (watchdog ทุก 3 วินาที) ---------- */
 (window.__R5FXH=window.__R5FXH||[]).push(fx=>{try{const h=H(),d=DV();if(!h||!d)return;
   if(d.rem&&(!own()||d.mode!=='ship')){d.rem=0;d.on=false;d.mode='';d.v=0;d.keys={};Q.fix++;fx.push(['helm198a','สถานะแขกขับเรือค้าง ล้างแล้ว'])}
   if(d.mode==='rem'&&!S.gst){d.on=false;d.mode='';d.hl=null;d.keys={};d.ack=0;Q.fix++;try{HOOK.vc().MP.lastW=0}catch(e){}fx.push(['helm198b','นั่งหางเสือเรือของผู้อื่นค้าง ลุกให้แล้ว'])}
   if(own()&&onl()&&Date.now()-h.HLS.errT>30000&&h.HLS.k!==h.hlCells(tOf(S.shp.id)).join(',')){h.hlTick();Q.fix++;fx.push(['helm198c','เปิดตัวฟังหางเสือจากแขกบนเรือใหม่'])}
   if(!S.gst&&h.OW.k){h.owTick();Q.fix++;fx.push(['helm198d','เลิกฟังเรือของผู้อื่นที่ลงมาแล้ว'])}
   if(!window.__GOPEN||typeof window.__GOPEN.r198!=='function'){(window.__GOPEN=window.__GOPEN||{}).r198=openG;fx.push(['go198','ใส่คู่มือละเอียดรอบ 198 คืน'])}
   if(put())fx.push(['gd198','ใส่เรื่องรอบ 198 ในคู่มือละเอียดคืน'])}catch(e){er('ตัวซ่อม',e)}});
 /* ---------- ตัวตรวจตอนเริ่ม: ทุกข้อของ CHK + ช่องที่ฟังครอบภายในเรือทุกระดับ + แยกห้องของแต่ละระดับถูก + อ่านข้อมูลเรือถูก + ข้อความไม่มีคำเสีย ---------- */
 (window.__R5DGH=window.__R5DGH||[]).push(is=>{chk().forEach(m=>is.push(m));try{const h=H();if(!h)return;
   for(let t=1;t<=4;t++){const C=h.hlCells(t);if(!C.length)is.push('แขกขับเรือ: ไม่พบช่องตำแหน่งภายในเรือระดับ '+t);
    const IN=window.__SHIP.IN(t),c0=Math.floor(IN.cx/40)+'_'+Math.floor(IN.Y0/40);if(!C.includes(c0))is.push('แขกขับเรือ: ช่องดาดฟ้าเรือระดับ '+t+' ไม่อยู่ในรายการฟัง');
    Z.forEach(z=>{if(!z||!/^bd_sh/.test(String(z.id)))return;const dk=window.__SHIP.deckOf(z.id),tt=dk?dk.t:(z.sht|0);if(!tt)return;if(h.inMine(z.id,t)!==(tt===t))is.push('แขกขับเรือ: แยกห้อง '+z.id+' ของเรือระดับ '+t+' ผิด');
     if(tt===t&&Array.isArray(z.r)){const c=Math.floor(z.r[0]/40)+'_'+Math.floor(z.r[1]/40);if(!C.includes(c))is.push('แขกขับเรือ: ช่องของ '+z.id+' ไม่อยู่ในรายการฟัง')}})}
   const st=h.stOf(['#ABC',255,3,127+128*2,1+16*4,123]);if(!st||st.u!=='ABC'||st.m!==255||st.h!==3||st.f!==383||st.c!==1||st.g!==4||st.s!==123)is.push('แขกขับเรือ: อ่านข้อมูลเรือของเจ้าของผิด');
   if(h.stOf(['UABC',1,0,0,5,1]))is.push('แขกขับเรือ: เอาคำสั่งหางเสือของแขกไปอ่านเป็นข้อมูลเรือ');
   h.RC.concat(h.BKM).forEach(x=>{if(typeof x!=='string'||/undefined|NaN|\[object|ผู้พัฒนา|ผู้ดูแลเกม/.test(x))is.push('แขกขับเรือ: ข้อความเสีย '+String(x).slice(0,40))});
   if(typeof window.__GPTXT!=='function'||!/ขับเรือ/.test(window.__GPTXT(1))||!/ยังไม่อนุญาต/.test(window.__GPTXT(0))||!/ทุกห้อง/.test(window.__GPTXT(255)))is.push('เรือเหาะ: ข้อความสิทธิ์แขกเสีย');
   if(!window.__PTY||typeof window.__PTY.mine!=='function')is.push('แขกขับเรือ: ตรวจกุญแจและทีมของแขกไม่ได้');
   L().forEach(x=>{if(typeof x!=='string'||!x||/undefined|NaN|\[object|ผู้พัฒนา|ผู้ดูแลเกม/.test(x))is.push('รอบ 198: ข้อความคู่มือเสีย')});
  }catch(e){is.push('รอบ 198 ตัวตรวจตอนเริ่มพัง '+e.message)}});
 window.__R198C={chk,L,TT};
})()}catch(e){console.error('R198',e);try{bugLog('รอบ 198','ระบบแขกขับเรือเหาะไม่สำเร็จ: '+e)}catch(x){}}

//#endregion [game 002430]
