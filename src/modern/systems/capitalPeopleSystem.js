/* ===== รอบ 379 โลกปัจจุบัน ไฟล์ src/modern/systems/capitalPeopleSystem.js คนในเมืองหลวง (งาน ช ของแผน docs/rules/capital-r380.md ผู้บงการสั่ง 1 ม.ค. 2570 15:15)
   ข้อตกลงกับแชตอื่น docs/rules/capital-people-r379.md   เสียงและคิวพูดใช้ของ peopleSystem.js ทั้งหมด (กฎเหล็กข้อ 58)
   1 คนใหม่ 50 คน (ท้ายตาราง CIT ตั้งแต่ c49) อยู่เฉพาะเมืองหลวง ทุกช่วง 30 นาทีของเวลาเซิร์ฟเวอร์แบ่งคนลงสิบย่าน คนหนึ่งอยู่ย่านเดียว แล้วคิดทั้งแผนล่วงหน้า: ไปที่ไหน ถึงเมื่อไร รอคิวนานเท่าไร ถูกเรียกช่องไหน เสร็จเมื่อไร
     ทุกเครื่องคิดเองได้ค่าเดียวกัน ไม่ส่งข้อมูลเพิ่ม คนเดินตามเส้นทางที่เดินได้จริง ตำแหน่งคิดจากเวลา
   2 สถานที่ได้จากชุดอาคาร (MW.kits ช่อง act role hr win) กับจุดกดที่มี w.kid ของหลังนั้น จุดแรกคือเคาน์เตอร์ ไม่มีชุดอาคารก็ไม่มีคน ไม่พัง
   3 พูดเฉพาะเรื่องที่ทำอยู่จริง: รอคิวนาน ใกล้ถึง ถึงคิว บอกธุระที่เคาน์เตอร์ ขอบคุณ คุยกันตอนรอ ทักกัน พนักงานตอบเป็นเสียงของตำแหน่งนั้น ผู้ประกาศเรียกหมายเลข
   ไม่มีช่องเซฟใหม่ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่พบแกนโลกปัจจุบัน');
 const PP=()=>MW.sys.people,FIRST=48,SB=1800000,SPD=2.1,PS={err:0,ev:0,say:0,miss:0,call:0,vis:0,np:{},tT:0,nT:0,pause:0},bad=(w,e)=>{PS.err++;MW.er('cpeople',w,e)};
 const srv=()=>{try{const v=+MW.sys.time.sNow();if(Number.isFinite(v)&&v>1e12)return v}catch(e){}return Date.now()},hrAt=t=>{try{return MW.sys.time.parts(t).h}catch(e){return 12}};
 const hs=(a,b)=>{let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x7f4a7c15,0xc2b2ae35);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return (h^h>>>15)>>>0},sh=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h};
 /* สิ่งที่มาทำ ลำดับเดียวกับ ACT ใน tools/voice/corpus379.js (คนหนึ่งมีเสียงเรื่องของ 11 ที่ คิดด้วยสูตรเดียวกับตอนเขียนบท) */
 const AK=['bank','gold','office','land','dlt','post','police','hosp','dent','pharm','mall','food','rest','cafe','cine','kara','phone','cloth','school','uni','lib','train','market','stall','park','sport','music','temple','garage','ware','tower','bus','taxi','sale','home'];
 const QA=new Set(['bank','office','land','dlt','post','hosp']),CT=new Set(['bank','gold','office','land','dlt','post','police','hosp','dent','pharm','mall','food','rest','cafe','cine','kara','phone','cloth','lib','train','market','stall','garage','bus','sale']);
 const ROLE={bank:'teller',gold:'gold',office:'officer',land:'lando',dlt:'dlto',post:'posto',police:'police',hosp:'nurse',dent:'dentist',pharm:'pharm',mall:'cashier',food:'cook',rest:'cook',cine:'cinema',phone:'cashier',cloth:'cashier',lib:'librarian',train:'teacher',garage:'mech',ware:'foreman',sale:'sales'};
 const STF={teller:['teller1','teller2','teller3'],gold:['gold1'],officer:['officer1','officer2'],lando:['lando1'],dlto:['dlto1'],posto:['posto1'],police:['police1','police2'],guard:['guard1','guard2'],nurse:['nurse1','nurse2'],doctor:['doctor1','doctor2'],dentist:['dentist1'],pharm:['pharm1'],cashier:['cashier1','cashier2','cashier3'],cook:['cook1','cook2'],cinema:['cinema1'],librarian:['librarian1'],teacher:['teacher1'],mech:['mech1'],sales:['sales1','sales2'],foreman:['foreman1']};
 /* ย่านไหนมีอะไร กับจำนวนคนต่อย่าน (รวม 50) ใช้แบ่งคนเท่านั้น ของจริงที่ไปได้ดูจากอาคารที่วางแล้ว */
 const DT={mwc1:[4,['bus','taxi','ware','garage']],mwc2:[8,['bank','gold','tower','cafe']],mwc3:[7,['mall','food','cine','kara','phone','cloth']],mwc4:[8,['office','land','dlt','post','police']],mwc5:[7,['hosp','dent','pharm']],mwc6:[4,['school','uni','lib','train']],mwc7:[5,['market','stall','rest','food']],mwc8:[3,['park','sport','music','temple']],mwc9:[2,['home','sale']],mwc10:[2,['home','sale']]},DK=Object.keys(DT);
 const alias={};/* ชุดทดสอบให้แผนที่อื่นทำตัวเป็นย่านของเมืองหลวงได้ */const dOf=z=>DT[z]?z:alias[z]||'';
 const capN=()=>{const P=PP();return P&&P.CIT?Math.max(0,P.CIT.length-FIRST):0},actsOf=ix=>{const o=['home'];for(let j=0;o.length<11;j++){const a=AK[(ix*11+j*3)%AK.length];if(o.indexOf(a)<0)o.push(a)}return o};
 const has=p=>{try{const I=PP().VX.idx;return !!(I&&I.people[p])}catch(e){return false}};
 /* ---------- สถานที่ของย่าน: หลังที่มีช่อง act เรียงตามรหัส จำไว้จนจำนวนจุดในแผนที่เปลี่ยน ---------- */
 const PC={};
 const places=z=>{const n=typeof W!=='undefined'&&Array.isArray(W)?W.length:0,c=PC[z],now=Date.now();if(c&&now-c.t<(c.n===n?60000:4000))return c.a;const M=new Map();try{for(const w of W)if(w&&w.kid&&!w.pp&&w.z===z){const o=M.get(w.kid);if(o)o.push(w);else M.set(w.kid,[w])}}catch(e){bad('หาอาคาร',e)}
   const K=MW.kits||{},kg=q=>K instanceof Map?K.get(q):K[q],HL=(()=>{try{const f=MW.sys.capital&&MW.sys.capital.houses;return f?f(z)||[]:[]}catch(e){return []}})(),KO={};HL.forEach(h=>{if(h&&h.kid)KO[h.kid]=h});const a=[];
   [...M.keys()].sort().forEach(id=>{const L=M.get(id),h=KO[id],k=kg(h&&h.k||L[0].kit||L[0].kk||'')||null,act=k&&k.act||L[0].act||'';if(!act||AK.indexOf(act)<0)return;a.push({id,act,role:k&&k.role||L[0].role||ROLE[act]||'',hr:k&&k.hr||null,win:Math.max(1,Math.min(12,k&&k.win||(QA.has(act)?2:1))),x:L[0].x,y:L[0].y,n:h&&h.n||L[0].hn||'',pts:L.length,cells:null})});
   const same=c&&c.a.length===a.length&&a.every((p,i)=>p.id===c.a[i].id&&p.x===c.a[i].x&&p.y===c.a[i].y);PC[z]={t:now,n,a:same?c.a:a};if(!same)delete PLC[z];return PC[z].a};
 const openAt=(p,t)=>{if(!p.hr)return true;const h=hrAt(t);return p.hr[0]<=p.hr[1]?h>=p.hr[0]&&h<p.hr[1]:h>=p.hr[0]||h<p.hr[1]};
 /* ---------- แบ่งคนลงย่านของช่วงที่ b ---------- */
 const ASC={};
 const assign=b=>{if(ASC[b])return ASC[b];const N=capN(),o={},used=new Set(),L=[...Array(N).keys()].sort((x,y)=>hs(b,x)-hs(b,y)||x-y);DK.forEach(d=>{o[d]=[]});
   for(let pass=0;pass<2;pass++)DK.forEach(d=>{for(const i of L){if(o[d].length>=DT[d][0])break;if(used.has(i))continue;if(pass===0&&actsOf(i).filter(a=>DT[d][1].indexOf(a)>=0).length<1)continue;used.add(i);o[d].push(i)}});
   Object.keys(ASC).forEach(k=>{if(Math.abs(k-b)>2)delete ASC[k]});return ASC[b]=o};
 /* ---------- แผนของย่าน: จำลองตามลำดับเวลาจริง (เหตุการณ์ ออกเดิน กับ ถึงแล้ว) คนถึงก่อนได้คิวก่อน คืน {P:{ลำดับคน:[ช่วง]},Q:{หลัง:[คิว]}} ช่วง = {k walk wait serve stay, t0,t1,act,pl หลัง,no หมายเลข,slot ช่อง} ---------- */
 const PLC={};
 const sim=(z,b)=>{const c=PLC[z]=PLC[z]||{};if(c[b])return c[b];const d=dOf(z),A=places(z),o={P:{},Q:{},b};if(!d||!A.length)return o;const T0=b*SB,END=T0+SB,H=[],h0=hrAt(T0),late=h0>=22||h0<5,who=assign(b)[d].filter((i,n)=>!late||n%5<2),slotT={},noC={};
   const put=e=>{let k=H.length;while(k>0&&(H[k-1].t>e.t||H[k-1].t===e.t&&H[k-1].i>e.i))k--;H.splice(k,0,e)};
   who.forEach(i=>{const s=sh(z+'|'+b+'|'+i),p=A[hs(s,1)%A.length],sg=hs(s,2)%2?1:-1;o.P[i]=[];put({go:1,t:T0+(hs(s,3)%150)*1000,i,s,n:0,x:p.x+sg*(22+hs(s,4)%14),y:p.y+9+hs(s,5)%5,last:''})});let guard=0;
   while(H.length&&guard++<2000){const e=H.shift(),i=e.i,s=e.s,G=o.P[i];
     if(e.go){const R=actsOf(i);if(e.t>END-200000){G.push({k:'walk',t0:e.t,t1:Math.max(END,e.t+1000),a:[e.x,e.y],b:[e.x+(hs(s,7)%2?40:-40),e.y+6],act:'home',to:1});continue}
       const L=A.filter(p=>R.indexOf(p.act)>=0&&p.id!==e.last&&openAt(p,e.t+60000)&&(!QA.has(p.act)||e.t<END-480000)),hot=L.slice().sort((x,y)=>hs(b,sh(x.id))-hs(b,sh(y.id)))[0],p=L.length?(hs(s,20+e.n)%5<3?hot:L[hs(s,40+e.n)%L.length]):null;
       if(!p){const nx=e.x+(hs(s,60+e.n)%41)-20,ny=e.y+(hs(s,80+e.n)%13)-6,w=Math.max(8000,Math.hypot(nx-e.x,ny-e.y)*1.25/SPD*1000);G.push({k:'walk',t0:e.t,t1:e.t+w,a:[e.x,e.y],b:[nx,ny],act:'walk'},{k:'stay',t0:e.t+w,t1:e.t+w+40000,a:[nx,ny],act:'walk'});put({go:1,t:e.t+w+40000,i,s,n:e.n+1,x:nx,y:ny,last:''});continue}
       const w=Math.max(4000,(Math.abs(p.x-e.x)+Math.abs(p.y-e.y))*1.08/SPD*1000);G.push({k:'walk',t0:e.t,t1:e.t+w,a:[e.x,e.y],b:[p.x,p.y],w:1,act:p.act,to:1,pl:p.id});put({t:e.t+w,i,s,n:e.n,p,last:p.id});continue}
     const p=e.p,g=hs(s,100+e.n);
     if(CT.has(p.act)){const F=slotT[p.id]=slotT[p.id]||Array(p.win).fill(0),q=o.Q[p.id]=o.Q[p.id]||[],sl=F.indexOf(Math.min(...F)),tC=Math.max(e.t+(QA.has(p.act)?9000:2500),F[sl]+6000),dur=(QA.has(p.act)?55:28)*1000+(g%(QA.has(p.act)?50:30))*1000,tE=tC+dur;F[sl]=tE;noC[p.id]=(noC[p.id]|0)+1;const no=(noC[p.id]*2-1-1)%200+1;
       q.push({i,no,tIn:e.t,tCall:tC,slot:sl+1,tEnd:tE});G.push({k:'wait',t0:e.t,t1:tC,pl:p.id,act:p.act,no,wi:q.length},{k:'serve',t0:tC,t1:tE,pl:p.id,act:p.act,no,slot:sl+1});const st=35000+(g>>>8)%40000;if(p.act==='food'||p.act==='rest'||p.act==='cafe'||p.act==='lib'||p.act==='train'){G.push({k:'stay',t0:tE,t1:tE+st*2,pl:p.id,act:p.act,wi:q.length});put({go:1,t:tE+st*2,i,s,n:e.n+1,x:p.x,y:p.y,last:p.id,from:1})}else put({go:1,t:tE,i,s,n:e.n+1,x:p.x,y:p.y,last:p.id})}
     else{const st=70000+g%110000;noC[p.id]=(noC[p.id]|0)+1;G.push({k:'stay',t0:e.t,t1:e.t+st,pl:p.id,act:p.act,wi:noC[p.id]});put({go:1,t:e.t+st,i,s,n:e.n+1,x:p.x,y:p.y,last:p.id})}}
   Object.keys(c).forEach(k=>{if(Math.abs(k-b)>1)delete c[k]});return c[b]=o};
 /* ---------- ช่องที่ยืนได้และเส้นทาง ---------- */
 const free1=(x,y,fx,fy,z)=>{try{const q=zoneAt(x,y);if(!q||q.id!==z)return false;if(typeof solidAt==='function'&&solidAt(x,y))return false;const b=MW.blk(x,y,fx,fy);if(!b)return true;let k='';try{k=String(MWbk()||'')}catch(e){}return /car_(moving|parked)/.test(k)}catch(e){return false}},MWbk=()=>MW.bumpK?MW.bumpK():'';
 const N8=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
 /* ที่ยืนรอของหลัง: ช่องที่เดินถึงจากหน้าเคาน์เตอร์ ห่าง 2 ถึง 8 ช่อง ไม่ชิดจุดกดอื่น ช่องแรกคือหน้าเคาน์เตอร์ */
 const cells=(p,z)=>{if(p.cells&&Date.now()-p.ct<300000)return p.cells;let s=null;for(const d of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[2,0],[-2,0],[0,-2]])if(free1(p.x+d[0],p.y+d[1],p.x+d[0],p.y+d[1],z)){s=[p.x+d[0],p.y+d[1]];break}if(!s){p.cells=[];p.ct=Date.now();return p.cells}
   const Q=[s],V=new Set([s.join()]),o=[];for(let h=0;h<Q.length&&Q.length<260;h++){const [x,y]=Q[h];for(let k=0;k<4;k++){const nx=x+N8[k][0],ny=y+N8[k][1],q=nx+','+ny;if(V.has(q)||Math.abs(nx-p.x)>9||Math.abs(ny-p.y)>9)continue;V.add(q);if(free1(nx,ny,x,y,z))Q.push([nx,ny])}const r=Math.hypot(x-p.x,y-p.y);if(r>=2.2&&r<=8.5)o.push([x,y])}
   o.sort((a,b)=>hs(a[0]*7+a[1],p.x)-hs(b[0]*7+b[1],p.x));const near=(a,L)=>L.some(q=>Math.hypot(q[0]-a[0],q[1]-a[1])<1.9),G=[];for(const a of o){if(G.length>=14)break;if(!near(a,G)&&!W.some(w=>w&&w.npc&&!w.pp&&w.z===z&&Math.hypot(w.x-a[0],w.y-a[1])<1.6))G.push(a)}p.cells=[s].concat(G);p.ct=Date.now();return p.cells};
 const RT=new Map(),RQ=[];let RJ=null;/* เส้นทางที่หาแล้ว คิวที่รอหา งานที่กำลังหา */
 const rkey=(a,b)=>a[0]+','+a[1]+'>'+b[0]+','+b[1];
 const route=(a,b,z)=>{a=[Math.round(a[0]),Math.round(a[1])];b=[Math.round(b[0]),Math.round(b[1])];const k=rkey(a,b),r=RT.get(k);if(r!==undefined)return r;if(!(RJ&&RJ.k===k)&&!RQ.some(q=>q.k===k)&&RQ.length<24)RQ.push({k,a,b,z});return undefined};
 const snap=(c,z)=>{for(let r=0;r<=6;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))===r&&free1(c[0]+dx,c[1]+dy,c[0]+dx,c[1]+dy,z))return [c[0]+dx,c[1]+dy];return null};
 const rstep=n=>{if(!RJ){const q=RQ.shift();if(!q)return;const a=snap(q.a,q.z),b=snap(q.b,q.z);if(!a||!b){RT.set(q.k,null);PS.np[q.k]=1;return}RJ=Object.assign(q,{a,b,O:[[0,a[0],a[1]]],G:new Map([[a.join(),0]]),F:new Map(),n:0})}
   const J=RJ,[bx,by]=J.b,hq=(x,y)=>{const dx=Math.abs(x-bx),dy=Math.abs(y-by);return Math.max(dx,dy)+.41*Math.min(dx,dy)},pop=()=>{const O=J.O,t=O[0],l=O.pop();if(O.length){O[0]=l;let i=0;for(;;){let m=i,c=2*i+1;if(c<O.length&&O[c][0]<O[m][0])m=c;if(c+1<O.length&&O[c+1][0]<O[m][0])m=c+1;if(m===i)break;[O[i],O[m]]=[O[m],O[i]];i=m}}return t},push=v=>{const O=J.O;O.push(v);let i=O.length-1;while(i){const p=(i-1)>>1;if(O[p][0]<=O[i][0])break;[O[i],O[p]]=[O[p],O[i]];i=p}};
   while(n-->0){if(!J.O.length||J.n++>26000){RT.set(J.k,null);PS.np[J.k]=1;RJ=null;return}const [,x,y]=pop(),k0=x+','+y,g=J.G.get(k0);if(x===bx&&y===by){const P=[[x,y]];let k=k0;while(J.F.has(k)){k=J.F.get(k);P.push(k.split(',').map(Number))}P.reverse();if(RT.size>160)RT.delete(RT.keys().next().value);RT.set(J.k,P);RJ=null;return}
     for(let d=0;d<8;d++){const nx=x+N8[d][0],ny=y+N8[d][1],q=nx+','+ny,ng=g+(d<4?1:1.414);if(J.G.has(q)&&J.G.get(q)<=ng)continue;if(!free1(nx,ny,x,y,J.z))continue;if(d>3&&(!free1(nx,y,x,y,J.z)||!free1(x,ny,x,y,J.z)))continue;J.G.set(q,ng);J.F.set(q,k0);push([ng+hq(nx,ny)*1.02,nx,ny])}}};
 /* จุดปลายของช่วง: ที่ยืนรอ หน้าเคาน์เตอร์ หรือพิกัดตรง */
 const spot=(z,g,w)=>{const p=places(z).find(q=>q.id===g.pl);if(!p)return null;const C=cells(p,z);if(!C.length)return null;return w==='serve'?C[g.slot>1&&C.length>g.slot?g.slot-1:0]:C[1+((g.wi|0)%Math.max(1,C.length-1))]||C[0]};
 const at=(z,G,t)=>{let k=-1;for(let i=0;i<G.length;i++)if(t>=G[i].t0&&t<G[i].t1){k=i;break}if(k<0)return null;const g=G[k],nx=G[k+1],pv=G[k-1];
   if(g.k!=='walk'){let c=g.pl?spot(z,g,g.k):g.a;if(!c)return null;if(g.k==='serve'&&t<g.t0+4000){const w=pv&&pv.k==='wait'&&spot(z,pv,'wait');if(w){const f=Math.min(1,(t-g.t0)/Math.max(800,Math.hypot(c[0]-w[0],c[1]-w[1])/SPD*1000));c=[w[0]+(c[0]-w[0])*f,w[1]+(c[1]-w[1])*f]}}return {g,x:c[0],y:c[1]}}
   const A=pv&&pv.pl?spot(z,pv,pv.k):g.a,B=g.w&&nx&&nx.pl?spot(z,nx,nx.k):g.b;if(!A||!B)return null;const r=route(A,B,z);if(r===undefined)return {g,wait:1,x:A[0],y:A[1]};if(!r)return {g,np:1,x:A[0],y:A[1]};const f=(t-g.t0)/(g.t1-g.t0)*(r.length-1),i=Math.min(r.length-1,Math.floor(f)),j=Math.min(r.length-1,i+1),u=f-i;return {g,x:r[i][0]+(r[j][0]-r[i][0])*u,y:r[i][1]+(r[j][1]-r[i][1])*u}};
 /* ---------- พูด ---------- */
 const staff=(kid,role)=>{const L=(STF[role]||[]).filter(has);return L.length?L[sh(String(kid))%L.length]:''};
 const line=(p,t,k)=>{try{return p?PP().line(p,t,k):null}catch(e){return null}};
 const sayAt=(o,ob,x,y,opt)=>{if(!o){PS.miss++;return false}PS.say++;return PP().sayQ(o,x||0,y||0,Object.assign({ob:ob||null},opt||{}))};
 const say=(kid,role,tag,o)=>{try{o=o||{};const p=staff(kid,role),P=PP(),tg=tag==='hi'?'sf.hi.'+P.band():'sf.'+tag,l=line(p,tg,kid+'|'+Math.floor(srv()/20000));if(!l){if(o.own&&o.t)MW.tell(o.t);PS.miss++;return false}return sayAt(l,null,o.x,o.y,{own:o.own?1:0,ms:o.ms||(o.own?250:0),no:o.own?()=>MW.tell(o.t||l.t):null})}catch(e){bad('เสียงพนักงาน',e);return false}};
 const qCall=(kid,no,slot,x,y,o)=>{try{o=o||{};no=Math.round(no);slot=Math.round(slot);const a=line('qann1','qn.'+no,kid),b=line('qann1','qs.'+slot,kid);if(!a||!b){PS.miss++;return false}PS.call++;const own=o.own?1:0,t='ขอเชิญหมายเลข '+no+' ที่ช่อง '+slot;PP().want(b);return sayAt(a,null,x,y,{own,no:own?()=>MW.tell(t):null,done:d=>{if(d)sayAt(b,null,x,y,{own,ms:Math.round(d*1000)+150})}})/* ช่องต่อหลังหมายเลขเริ่มดังจริง ไม่หมดเวลาก่อน */}catch(e){bad('เรียกคิว',e);return false}};
 const queue=(kid,t)=>{try{t=Number.isFinite(t)?t:srv();const z=MW.zid,b=Math.floor(t/SB),q=sim(z,b).Q[kid]||[],P=PP();return q.filter(e=>t>=e.tIn&&t<e.tEnd&&has(P.CIT[FIRST+e.i][0])).map(e=>({p:P.CIT[FIRST+e.i][0],n:P.nameOf(P.CIT[FIRST+e.i]),no:e.no,tIn:e.tIn,tCall:e.tCall,slot:e.slot,tEnd:e.tEnd}))}catch(e){bad('อ่านคิว',e);return []}};
 const lastNo=(kid,t)=>{t=Number.isFinite(t)?t:srv();const q=sim(MW.zid,Math.floor(t/SB)).Q[kid]||[];let n=0;q.forEach(e=>{if(e.tIn<=t)n=e.no});return n};
 /* ---------- คนที่อยู่ใกล้ผู้เล่น: ใช้กล่องคนของ peopleSystem (E) จึงคุยด้วย Enter และพิมพ์ถามได้เหมือนชาวเมืองเดิม ---------- */
 const SEE=64,near=(x,y,R)=>Math.hypot(S.x-x,S.y-y)<=R,DN={};
 const once=(k,now)=>{if(DN[k])return false;DN[k]=now;return true};
 const speak=(z,i,e,a,t,now)=>{const P=PP(),p=e.p,g=a.g,key=p+'|'+g.t0,dt=t-g.t0,pl=g.pl&&places(z).find(q=>q.id===g.pl),me=(tag,o)=>sayAt(line(p,tag,key),e,0,0,o);if(!near(e.x,e.y,38))return;
   if(g.k==='wait'){const lf=g.t1-t;if(g.t1-g.t0>40000&&dt>8000&&dt<12000&&once(key+'l',now))me('qu.long');else if(g.t1-g.t0>60000&&lf<16000&&lf>11000&&once(key+'s',now))me('qu.soon');
     const o=Object.keys(P.E).map(k=>P.E[k]).find(q=>q!==e&&q.ext&&q.sg&&q.sg.k==='wait'&&q.sg.pl===g.pl&&q.sg.t0<g.t0);if(o&&dt>18000&&dt<22000&&lf>24000&&once(key+'c',now)){const wx=hs(sh(key),3)%2?P.wxS():'';if(wx){me('wx.'+wx);sayAt(line(o.p,'wr.'+wx,key),o,0,0,{ms:2600})}else if(hs(sh(key),4)%2){me('cv.a');sayAt(line(o.p,'cv.r',key),o,0,0,{ms:2600})}else{me('cb.a');sayAt(line(o.p,'cb.r',key),o,0,0,{ms:2600})}PS.ev++}}
   else if(g.k==='serve'&&pl){if(dt<3000&&once(key+'q',now)){if(QA.has(g.act)){qCall(pl.id,g.no,g.slot,pl.x,pl.y);me('qu.me',{ms:3200})}else say(pl.id,pl.role,'hi',{x:pl.x,y:pl.y})}
     if(dt>6500&&dt<10000&&once(key+'b',now)){me('ct.'+g.act);say(pl.id,pl.role,QA.has(g.act)?(hs(sh(key),5)%2?'doc':'wait'):'wait',{x:pl.x,y:pl.y,ms:2600});PS.ev++}
     if(g.t1-t<7000&&g.t1-t>3500&&once(key+'e',now)){say(pl.id,pl.role,'ok',{x:pl.x,y:pl.y});me('ty',{ms:2400})}}
   else if(g.k==='stay'&&dt>12000&&dt<16000&&once(key+'g',now)){const o=Object.keys(P.E).map(k=>P.E[k]).find(q=>q!==e&&q.ext&&q.sg&&q.sg.k==='stay'&&q.sg.pl===g.pl&&Math.hypot(q.x-e.x,q.y-e.y)<12);if(o){me('cb.a');sayAt(line(o.p,'cb.r',key),o,0,0,{ms:2600});PS.ev++}}};
 /* ---------- คิวที่เซิร์ฟเวอร์เดิน (queueSystem.js งาน ค): MW.q.rows(หลัง) มีเมื่อไร คนในคิวคือคนชุดนั้น แผนในเครื่องของหลังนั้นหลบให้ ไม่มีสองคิวซ้อนกัน ---------- */
 const rows=kid=>{try{const f=MW.q&&MW.q.rows,L=f?f(kid):null;return Array.isArray(L)?L:null}catch(e){return null}};
 const whoI=(kid,h)=>{const z=MW.zid,d=dOf(z),A=assign(Math.floor(srv()/SB)),L=[];DK.forEach(k=>{if(k!==d)A[k].forEach(i=>{if(has(PP().CIT[FIRST+i][0]))L.push(i)})});return L.length?L[(hs(sh(String(kid)),Math.floor((+h||0)/L.length))+(+h||0))%L.length]:-1};
 const who=(kid,h)=>{try{const i=whoI(kid,h),c=i<0?null:PP().CIT[FIRST+i];return c?{p:c[0],n:PP().nameOf(c)}:null}catch(e){return null}};
 const SQ={};/* คนในคิวของเซิร์ฟเวอร์ที่เห็นอยู่: กุญแจ -> {c ช่องที่ยืน, r เส้นทาง, f เดินถึงไหน} */
 const srvTick=(z,now,dt,seen)=>{const P=PP(),hide={};for(const p of places(z)){if(!QA.has(p.act)||!near(p.x,p.y,SEE))continue;const R=rows(p.id);if(!R)continue;hide[p.id]=1;const C=cells(p,z);if(!C.length)continue;const used=new Set();R.slice(0,16).forEach((q,n)=>{const i=whoI(p.id,q.h);if(i<0||used.has(i))return;used.add(i);const c=P.CIT[FIRST+i],k='cap|'+c[0]+'|'+p.id+'|'+q.no,w=q.w|0,to=w?C[w>1&&C.length>w?w-1:0]:C[1+(q.no|0)%Math.max(1,C.length-1)]||C[0];seen[k]=1;let e=P.E[k],m=SQ[k];
    if(!e){if(!P.man(c[0]))return;const a=w?to:C[C.length-1];e=P.E[k]={v:k,c:FIRST+i,p:c[0],z,x:a[0],y:a[1],i:0,A:[],act:p.act,tag:'st.'+p.act,car:'',w:null,go:null,ext:1,sq:1,t0:now,lag:0};P.wPut(e);m=SQ[k]={to:null,w:0}}if(!m)m=SQ[k]={to:null,w:0};e.t0=now;if(e.talkT>now||e.hold>now)return;
    if(!m.to||m.to[0]!==to[0]||m.to[1]!==to[1]){const r=route([e.x,e.y],to,z);if(r){m.to=to;m.r=r;m.f=0}else if(r===null){m.to=to;m.r=[to];m.f=0}}if(m.r&&m.f<m.r.length-1){m.f=Math.min(m.r.length-1,m.f+dt*SPD);const a=Math.floor(m.f),b=Math.min(m.r.length-1,a+1),u=m.f-a;e.x=m.r[a][0]+(m.r[b][0]-m.r[a][0])*u;e.y=m.r[a][1]+(m.r[b][1]-m.r[a][1])*u}P.fol(e);
    const key=k+'|',me=(t,o)=>sayAt(line(c[0],t,key),e,0,0,o);if(!near(e.x,e.y,38))return;if(w&&!m.w){m.w=now;me('qu.me',{ms:3400})}if(m.w&&now-m.w>7500&&!m.b){m.b=1;me('ct.'+p.act);say(p.id,p.role,hs(sh(key),5)%2?'doc':'wait',{x:p.x,y:p.y,ms:2600});PS.ev++}if(!w&&!m.l&&n>2&&now-(m.t=m.t||now)>9000){m.l=1;me('qu.long')}})}
   for(const k in SQ)if(!seen[k])delete SQ[k];return hide};
 const drop=k=>{const P=PP(),e=P.E[k];if(!e)return;P.wDel(e);delete P.E[k]};
 const tick=now=>{const P=PP();if(!P||!P.wPut||PS.pause)return;const z=MW.zid,on=MW.inMw&&!!dOf(z);if(!on){Object.keys(P.E).forEach(k=>{if(P.E[k].ext)drop(k)});return}
   const t=srv(),b=Math.floor(t/SB),pl=sim(z,b),seen={},dt=Math.min(.5,(now-(PS.dT||now))/1000);PS.dT=now;rstep(260);let vis=0;const hide=srvTick(z,now,dt,seen);
   for(const i in pl.P){const c=P.CIT[FIRST+ +i];if(!c)continue;const p=c[0],k='cap|'+p;if(!has(p))continue;let e=P.E[k];const held=e&&(e.talkT>now||e.hold>now),tt=t-(e&&e.lag||0);if(held){e.lag=(e.lag||0)+(now-(e.hT||now));e.hT=now;seen[k]=1;e.t0=now;continue}if(e){e.hT=0;if(e.lag)e.lag=Math.max(0,e.lag-(now-(e.lT||now))*.6);e.lT=now}
     const a=at(z,pl.P[i],tt);if(!a||a.np||a.wait||!near(a.x,a.y,SEE)||a.g.pl&&a.g.k!=='walk'&&hide[a.g.pl]){if(e)drop(k);continue}vis++;seen[k]=1;if(!e){if(!P.man(p))continue;e=P.E[k]={v:k,c:FIRST+ +i,p,z,x:a.x,y:a.y,i:0,A:[],act:a.g.act,tag:'',car:'',w:null,go:null,ext:1,t0:now,lag:0};P.wPut(e)}
     e.t0=now;e.x=a.x;e.y=a.y;e.sg=a.g;e.act=a.g.act;e.tag=(a.g.k==='walk'&&a.g.to?'to.':'st.')+a.g.act;P.fol(e)}
   Object.keys(P.E).forEach(k=>{if(P.E[k].ext&&!seen[k])drop(k)});PS.vis=vis;
   if(now-PS.nT>=900){PS.nT=now;for(const k in P.E){const e=P.E[k];if(e.ext&&!e.sq&&e.sg)speak(z,e.c-FIRST,e,{g:e.sg},t-(e.lag||0),now)}for(const q in DN)if(now-DN[q]>400000)delete DN[q]}};
 /* ---------- ตัวตรวจ ---------- */
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{const P=PP(),N=capN();T(N>=50,'คนของเมืองหลวงไม่ครบ 50 คน มี '+N);T(DK.reduce((s,d)=>s+DT[d][0],0)===50,'จำนวนคนต่อย่านรวมไม่เท่า 50');const A=assign(1000),u=[];DK.forEach(d=>u.push(...A[d]));T(new Set(u).size===u.length,'คนเดียวอยู่สองย่าน');T(u.length===Math.min(N,50),'แบ่งคนลงย่านไม่ครบ '+u.length);
   T(AK.length===35&&Object.keys(ROLE).every(a=>AK.indexOf(a)>=0&&STF[ROLE[a]]),'ตารางที่กับพนักงานไม่ตรงกัน');T(!P.resAll||P.cities().every(c=>P.resAll(c).every(i=>i<FIRST)),'คนของเมืองหลวงไปอยู่เมืองเก่า')}catch(e){F.push('ตัวตรวจคนเมืองหลวงพัง '+e.message)}return F};
 /* แผนถูกรูป: เวลาต่อเนื่องไม่ย้อน คิวไม่ทับช่องกัน */
 const planBad=(z,b)=>{const o=sim(z,b),F=[];for(const i in o.P){let t=0;o.P[i].forEach(g=>{if(!(g.t1>g.t0)||g.t0<t-1)F.push('เวลาย้อน '+i);t=g.t1})}for(const k in o.Q){const S9={};o.Q[k].forEach(q=>{if(q.tCall<q.tIn)F.push('เรียกก่อนมา '+k);if((S9[q.slot]||0)>q.tCall)F.push('ช่องเดียวสองคน '+k);S9[q.slot]=q.tEnd})}return F};
 const eOk=()=>{const P=PP();return !P||!P.E||Object.keys(P.E).every(k=>{const e=P.E[k];return !e.ext||Number.isFinite(e.x)&&Number.isFinite(e.y)&&Date.now()-e.t0<20000||document.hidden||PS.pause})};
 MW.reg('cpeople',{PS,AK,QA,DT,STF,ROLE,alias,FIRST,SB,dOf,places,cells,assign,sim,at,queue,lastNo,who,rows,staff,say,qCall,route,rstep,RT,RQ,actsOf,selfT,planBad,has,tick:now=>{try{if(now-PS.tT<100)return;PS.tT=now;tick(now)}catch(e){bad('ลูปคนเมืองหลวง',e)}},
   zchg:()=>{RQ.length=0;RJ=null},leave:()=>{RQ.length=0;RJ=null},dgh:is=>{selfT().forEach(t=>is.push('คนเมืองหลวง: '+t));if(PS.err>3)is.push('คนเมืองหลวง: ผิดพลาด '+PS.err+' ครั้ง')}});
 MW.rule('cp_t','ตารางคนเมืองหลวงครบ คนหนึ่งอยู่ย่านเดียว และไม่ไปปนเมืองเก่า',()=>!selfT().length,null,{sys:'cpeople',s:1});
 MW.rule('cp_e','คนเมืองหลวงที่เห็นอยู่เดินตามแผน ไม่ค้าง',eOk,()=>{const P=PP();Object.keys(P.E).forEach(k=>{if(P.E[k].ext)drop(k)})},{sys:'cpeople',g:3000});
 MW.rule('cp_q','คิวของคนเมืองหลวงไม่ซ้อนช่องและเวลาไม่ย้อน',()=>{const z=MW.zid;return !MW.inMw||!dOf(z)||!planBad(z,Math.floor(srv()/SB)).length},()=>{delete PLC[MW.zid]},{sys:'cpeople',g:5000});
})()}catch(e){try{window.__MW.er('cpeople','โหลดไฟล์',e)}catch(x){}}
