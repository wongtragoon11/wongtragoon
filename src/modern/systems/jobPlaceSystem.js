/* ===== รอบ 384 ไฟล์ src/modern/systems/jobPlaceSystem.js ที่ทำงานของทุกเมือง (กฎเหล็กข้อ 60 ผู้บงการสั่ง 1 ม.ค. 2570 14:57 เมืองใหม่ทุกเมืองต้องหาเงินได้เหมือนเมืองเก่าทุกอย่าง)
   เดิมงานเดินสาย งานสวน ไม้กั้น รถรับซื้อของเก่า เก็บขยะ และส่งอาหาร ผูกกับผังของย่านรื่นรมย์ (mw1) ไฟล์นี้หาจุดของงานเหล่านั้นจากผังจริงของทุกเมืองเอง เมืองใหม่ รวมเมืองที่สร้างด้วยปุ่ม จึงมีงานครบทันทีที่ถนนเสร็จ ไม่ต้องเขียนเพิ่ม
   เมือง = เขตในทะเบียน CARZ ของตัวสร้างเมือง (districtSystem.js) ที่มีถนน ย่านรื่นรมย์ใช้ตารางเดิมของตัวเองใน careerSystem.js กับ jobSystem.js ไฟล์นี้ไม่ยุ่ง
   ที่หาให้ต่อเมือง (ค้นจากช่องมาถึงของเขต เอาเฉพาะช่องที่เดินไปถึงจริง ไม่ใช่ช่องทางรถ ห่างจุดกด Enter อื่นอย่างน้อย 6 ก้าว)
     gate หน้าบ้านและหน้าอาคาร  chk จุดตรวจ  tree ต้นไม้ (เมืองที่ไม่มีต้นไม้ใช้กระถางต้นไม้หน้าอาคาร)  leaf กองใบไม้บนทางเดิน  spt ช่องที่ขยะตกได้
     pts จุดรับงาน 5 จุดใกล้ช่องมาถึง: บอร์ดงานของชุมชน ป้ายงานริมทาง ไม้กั้นทางเข้าชุมชน รถรับซื้อของเก่า จุดตั้งแผงเครื่องดื่ม (ชนิดจุดเดียวกับของย่านรื่นรมย์ ตัวรับเดิมของสองระบบงาน) เมืองที่มีจุดชนิดนั้นอยู่แล้วไม่เพิ่มซ้ำ
   คิดทีละนิด ไม่เกิน BGT มิลลิวินาทีต่อรอบลูป หน้าเกมไม่ค้าง (กฎเหล็กข้อ 46) ผู้เล่นขอก่อนคิดเสร็จจึงคิดต่อให้จบทันที ผังเปลี่ยน (สร้างหรือลบของ) คิดใหม่เอง ไม่มีช่องเซฟ ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const Wd=()=>MW.sys.world,DT=()=>MW.sys.dist;
 const GAP=6,BGT=4,MIN={gate:14,chk:7,tree:8,leaf:8},MAXG=220,KEEP=12;/* ห่างจุดกด Enter อื่น / งบเวลาต่อรอบลูป / จำนวนจุดขั้นต่ำของแต่ละงาน (มากสุดที่งานใช้บวก 2) / หน้าอาคารมากสุดต่อเมือง / จำได้กี่เมือง */
 const PTN={mwcrv:'บอร์ดประกาศรับสมัครงานของชุมชน (กด Enter)',mwpark:'ป้ายรับคนเก็บขยะและงานริมทาง (กด Enter)',mwcrg:'จุดยืนประจำไม้กั้นทางเข้าชุมชน (กด Enter)',mwcrt:'รถรับซื้อของเก่า จอดริมทางเท้า (กด Enter)',mwcrk:'จุดตั้งแผงขายเครื่องดื่มเย็นริมทาง (กด Enter)'},PTK=Object.keys(PTN),TMP={mwcrx:1,mwdel:1,mwlit:1};
 const C={tm:0,err:0,T:new Map(),g:null,gid:'',n:0,sl:0,max:0,ck:0,bz:0};
 const bad=(w,e)=>{C.err++;MW.er('jz',w,e)};
 const zOf=id=>{try{const D=DT();return id&&id!=='mw1'&&D&&D.CARZ&&D.CARZ[id]&&D.hasRd(id)?D.zmOf(id):null}catch(e){return null}};
 const city=id=>id==='mw1'||!!zOf(id);
 const sig=z=>z.sum+':'+z.NW+':'+z.PT.length;
 const zsn=z=>String(z.n).replace(/ โลกปัจจุบัน$/,'').replace(/ (กรุงเทพมหานคร|จังหวัดพระนครศรีอยุธยา)$/,'');
 /* คำของงานในเมืองอื่น: ตารางงานเดิมเขียนไว้สำหรับหมู่บ้านและสวนของย่านรื่นรมย์ ที่อื่นพูดว่าชุมชนและริมทาง */
 const ZTR=[[/ที่ป้ายหน้าสวน/g,'ที่ป้ายงานริมทาง'],[/งานอื่นในสวน/g,'งานอื่นริมทาง'],[/หน้าทางเข้าสวนสาธารณะ/g,'ริมทาง'],[/ออกจากสวน/g,'ออกจากเขตงาน'],[/บนทางเดินในสวน/g,'บนทางเท้า'],[/ในสวน/g,'ริมทาง'],[/หน้าสวน/g,'ป้ายงานริมทาง'],[/ป้อมยามหมู่บ้าน/g,'บอร์ดงานชุมชน'],[/ไม้กั้นป้อมยาม/g,'ไม้กั้นทางเข้าชุมชน'],[/ที่ป้อมยาม/g,'ที่บอร์ดงานชุมชน'],[/ ข้างป้อมยาม/g,''],[/ลูกบ้าน/g,'คนในชุมชน'],[/หมู่บ้าน/g,'ชุมชน'],[/ต้นไม้ใหญ่ริมทาง/g,'ต้นไม้ริมทาง'],[/อาชีพในย่านรื่นรมย์/g,'อาชีพในเมืองนี้']];
 const txt=s=>{if(MW.in1||typeof s!=='string')return s;for(const r of ZTR)s=s.replace(r[0],r[1]);return s};
 /* ชื่ออาคารจากประโยคชนของพื้นที่ เช่น ชนผนังตึกแถว ห้องนี้ปิดอยู่ = ตึกแถว */
 const bName=a=>{const s=String(a&&a.bt||'').split(' ')[0];if(!/^ชน/.test(s))return '';const r=s.slice(2).replace(/^(ประตูรั้ว|รั้วข้าง|รั้วหน้า|รั้ว|ผนัง|กำแพง|ประตู|ตู้|ฐาน|เสา)/,'').replace(/^(กระจก|อาคาร(?=.)|สำนักงาน(?=ร้าน))/,'');return r.length<3||/^(ที่ดิน|ขอบ|ราว|เกาะกลาง|แผงกั้น|เคาน์เตอร์|โต๊ะ|ชั้นวาง|สิ่งกีดขวาง)/.test(r)?'':r};
 const fAll=(D,x,y,zs)=>{let t=String(D.where(x,y)||'').replace(/^อยู่(ที่|ใน)/,'');if(t.endsWith(' '+zs))t=t.slice(0,-zs.length-1);return t.trim()};
 const hash=()=>{const M=new Map();return {add:(x,y)=>{const k=(x>>3)*4096+(y>>3),L=M.get(k);if(L)L.push(x,y);else M.set(k,[x,y])},near:(x,y,r)=>{const n=Math.ceil(r/8),a=x>>3,b=y>>3;for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++){const L=M.get(i*4096+j);if(L)for(let q=0;q<L.length;q+=2)if(Math.hypot(L[q]-x,L[q+1]-y)<r)return true}return false}}};
 function* build(z){const W0=Wd(),D=DT(),T=W0.T,WK=W0.WK,NW=z.NW,NH=z.NH,N=NW*NH,G=z.G,A=z.A,AR=z.AR,zs=zsn(z),s0=sig(z);
  const FR=new Uint8Array(32);[T.SIDE,T.PLAZA,T.PATH,T.GRAVEL].forEach(k=>{FR[k]=1});
  const ln=AR.map(a=>a&&a.lane?1:0),nz=AR.map(a=>a&&(a.paid||/ชานชาลา|ทางรถไฟ/.test(a.n||''))?1:0),near=hash();/* ชานชาลาไม่ใช่ที่ทำงาน */for(const w of W)if(w&&w.npc&&w.z===z.id&&!w.jz&&!TMP[w.npc]&&!w.fo)near.add(w.x-z.X0,w.y-z.Y0);yield;
  /* ช่องที่เดินถึงจากช่องมาถึง เรียงจากใกล้ไปไกล */
  /* เริ่มจากหน้าร้านสะดวกซื้อของเมือง (คนหางานดูป้ายแถวร้าน) ไม่มีร้านใช้ช่องมาถึง */
  const seen=new Uint8Array(N),Q=new Int32Array(N);let h=0,t=0,s=z.arr?z.arr[1]*NW+z.arr[0]:-1;if(s>=0)try{const q=D.brP(z.X0+z.arr[0],z.Y0+z.arr[1],'s',350,311);if(q&&MW.zone(q[0],q[1]).id===z.id){const c=(q[1]-z.Y0)*NW+q[0]-z.X0;if(WK[G[c]])s=c}}catch(e){}
  if(!(s>=0&&WK[G[s]])){s=-1;for(let i=0;i<N;i++)if(FR[G[i]]||G[i]===T.ROAD){s=i;break}}
  if(s>=0){seen[s]=1;Q[t++]=s}
  while(h<t){const c=Q[h++],x=c%NW;let n=c-NW;if(n>=0&&!seen[n]&&WK[G[n]]){seen[n]=1;Q[t++]=n}n=c+NW;if(n<N&&!seen[n]&&WK[G[n]]){seen[n]=1;Q[t++]=n}if(x>0){n=c-1;if(!seen[n]&&WK[G[n]]){seen[n]=1;Q[t++]=n}}if(x<NW-1){n=c+1;if(!seen[n]&&WK[G[n]]){seen[n]=1;Q[t++]=n}}if((h&1023)===0)yield}
  /* ช่องทางเท้าและลาน: เมืองที่ยังไม่มีทางเท้าพอ (เพิ่งสร้าง) ใช้สนามหญ้าริมถนนแทน */
  let L=[];const scan=function*(ok){L=[];for(let i=0;i<t;i++){const c=Q[i];if(!ln[A[c]]&&!nz[A[c]]&&ok(c))L.push(c);if((i&2047)===2047)yield}};yield* scan(c=>FR[G[c]]===1);
  if(L.length<1200)yield* scan(c=>FR[G[c]]===1||(G[c]===T.GRASS&&[c-1,c+1,c-NW,c+NW,c-2,c+2,c-2*NW,c+2*NW].some(q=>q>=0&&q<N&&G[q]===T.ROAD)));
  const X=c=>c%NW,Y=c=>(c-c%NW)/NW,free=c=>!near.near(X(c),Y(c),GAP),an=c=>{const a=AR[A[c]];return a&&a.n?a.n:'ทางเดิน'};
  /* หน้าบ้านและหน้าอาคาร: ประตูรั้วก่อน แล้วจึงผนังอาคารกับรั้วบ้าน อาคารใหญ่หลังเดียว (วัด ร้าน สถานี) ไม่เกิน 3 จุด */
  const gs=hash(),gate=[],nm=AR.map(bName),bn={},big=nm.map(n=>n&&!/^(บ้าน|ตึกแถว|ทาวน์|ห้อง)/.test(n)?1:0),house=AR.map(a=>!!a&&/^(fence_house|gate_house)$/.test(a.bk||''));
  for(const ps of [0,1]){for(let i=0;i<L.length&&gate.length<MAXG;i++){const c=L[i];if((i&511)===511)yield;let b=-1;for(const q of [c-1,c+1,c-NW,c+NW]){if(q<0||q>=N)continue;const k=G[q];if(WK[k])continue;if(ps===0?k===T.GATE:(k===T.BLDG||house[A[q]])){if(nm[A[q]]&&!(big[A[q]]&&(bn[nm[A[q]]]||0)>=3)){b=A[q];break}}}
    if(b<0||gs.near(X(c),Y(c),8)||!free(c))continue;gs.add(X(c),Y(c));bn[nm[b]]=(bn[nm[b]]||0)+1;const w=fAll(D,z.X0+X(c),z.Y0+Y(c),zs),m=/^(.*?) หน้า(.+)$/.exec(w);gate.push({c,lab:m?m[2]+' '+m[1]:'',b:nm[b],a:an(c)})}yield}
  {const cn={};gate.forEach(g=>{if(g.lab)return;const k=g.b+'|'+g.a;cn[k]=(cn[k]||0)+1;g.i=cn[k]});gate.forEach(g=>{if(!g.lab)g.lab=g.b+(cn[g.b+'|'+g.a]>1?(/^(บ้าน|ตึกแถว|ทาวน์|ห้อง)/.test(g.b)?' หลังที่ ':' จุดที่ ')+g.i:'')+(g.a.includes(g.b)?'':' '+g.a)})}
  const sp=function*(gap,mx,ok,lim){const H=hash(),o=[],per={};for(let i=0;i<L.length&&o.length<mx;i++){if((i&511)===511)yield;const c=L[i];if(ok&&!ok(c))continue;if(lim&&(per[A[c]]||0)>=lim)continue;if(H.near(X(c),Y(c),gap)||!free(c))continue;H.add(X(c),Y(c));per[A[c]]=(per[A[c]]||0)+1;o.push(c)}return o};
  const num=(o,f)=>{const cn={},k0={};o.forEach(c=>{const k=an(c);cn[k]=(cn[k]||0)+1});return o.map(c=>{const k=an(c);k0[k]=(k0[k]||0)+1;return {c,lab:f(k,cn[k]>1?k0[k]:0)}})};
  if(gate.length<MIN.gate)num((yield* sp(10,40,c=>!gs.near(X(c),Y(c),8))),(k,i)=>'จุดนัดรับของ '+k+(i?' จุดที่ '+i:'')).forEach(g=>{g.np=1;gate.push(g)});
  let ck=yield* sp(50,40,null,4);if(ck.length<MIN.chk)ck=yield* sp(18,40,null,12);const chk=num(ck,(k,i)=>k+(i?' จุดที่ '+i:''));
  /* ต้นไม้ในผัง: กลุ่มช่องต้นไม้ที่ติดกันเป็นหนึ่งต้น ยืนข้างต้นไม้ได้ */
  const tree=[],tv=new Uint8Array(N);for(let i=0;i<N&&tree.length<60;i++){if((i&8191)===8191)yield;if(G[i]!==T.TREE||tv[i])continue;const S1=[i];tv[i]=1;let st=-1;for(let q=0;q<S1.length&&q<40;q++){const c=S1[q];for(const n of [c-1,c+1,c-NW,c+NW]){if(n<0||n>=N)continue;if(G[n]===T.TREE){if(!tv[n]){tv[n]=1;S1.push(n)}}else if(st<0&&seen[n]&&G[n]!==T.ROAD&&!ln[A[n]]&&free(n))st=n}}if(st>=0)tree.push({c:st,np:1,lab:'ต้นไม้ต้นที่ '+(tree.length+1)+' '+an(st)})}
  if(tree.length<MIN.tree)for(const g of gate){if(tree.length>=40)break;tree.push({c:g.c,np:1,lab:'กระถางต้นไม้'+(g.np?' ':'หน้า')+g.lab})}
  let lf=yield* sp(12,80,c=>G[c]===T.PATH);if(lf.length<MIN.leaf)lf=yield* sp(14,80);const leaf=lf.map(c=>({c,lab:''}));
  /* จุดรับงาน: ใกล้ช่องมาถึงที่สุดก่อน ห่างกันเอง 9 ก้าว ไม้กั้นกับรถรับซื้อของเก่าต้องอยู่ริมถนน */
  const has=new Set();for(const w of W)if(w&&w.npc&&w.z===z.id&&!w.jz&&PTN[w.npc])has.add(w.npc);const ps=hash(),pts=[],rd=c=>{const x=X(c),y=Y(c);for(let d=1;d<=4;d++)for(const q of [[x-d,y],[x+d,y],[x,y-d],[x,y+d]])if(q[0]>=0&&q[1]>=0&&q[0]<NW&&q[1]<NH&&G[q[1]*NW+q[0]]===T.ROAD)return true;return false};
  for(const k of PTK){if(has.has(k))continue;const rs=k==='mwcrg'||k==='mwcrt';let f=-1;for(const need of rs?[1,0]:[0]){for(let i=0;i<L.length;i++){if((i&511)===511)yield;const c=L[i],x=X(c),y=Y(c);if(x<3||y<3||x>NW-4||y>NH-4||ps.near(x,y,9)||near.near(x,y,GAP+1)||(need&&!rd(c)))continue;let o=0;for(const q of [c-1,c+1,c-NW,c+NW])if(WK[G[q]])o++;if(o<3)continue;f=c;break}if(f>=0)break}
   if(f>=0){ps.add(X(f),Y(f));pts.push({npc:k,c:f})}}
  const st=Math.max(1,Math.floor(L.length/6000)),spt=new Int32Array(Math.ceil(L.length/st));for(let i=0,j=0;i<L.length;i+=st)spt[j++]=L[i];
  const P=(o,x)=>o.filter(g=>!ps.near(X(g.c),Y(g.c),GAP)).map(g=>Object.assign({x:z.X0+X(g.c),y:z.Y0+Y(g.c),lab:String(g.lab).replace(/\s+/g,' ').trim()},g.np?{np:1}:{},x||{}));
  return {id:z.id,s:s0,gate:P(gate),chk:P(chk),tree:P(tree),leaf:P(leaf),spt,NW,X0:z.X0,Y0:z.Y0,reach:t,pts:pts.map(p=>({z:z.id,n:PTN[p.npc],x:z.X0+X(p.c),y:z.Y0+Y(p.c),npc:p.npc,mw:1,fk:1,obj:1,jz:1}))}}
 const clearPts=id=>{for(let i=W.length-1;i>=0;i--)if(W[i]&&W[i].jz===1&&(!id||W[i].z===id)){const w=W[i];W.splice(i,1);try{if(goal===w){goal=null;walk=false}}catch(e){}}};
 const putPts=R=>{let f=0;R.pts.forEach(w=>{if(!W.includes(w)){W.push(w);f++}});return f};
 const fin=R=>{clearPts(R.id);C.T.delete(R.id);C.T.set(R.id,R);putPts(R);C.n++;if(C.T.size>KEEP){const k=C.T.keys().next().value;if(k!==R.id){clearPts(k);C.T.delete(k)}}return R};
 const step=ms=>{if(!C.g)return null;const t0=performance.now();try{for(;;){const r=C.g.next();if(r.done){C.g=null;C.max=Math.max(C.max,performance.now()-t0);return fin(r.value)}if(performance.now()-t0>=ms)break}}catch(e){C.g=null;bad('หาที่ทำงานของเมือง',e)}C.sl++;C.max=Math.max(C.max,ms<1e5?performance.now()-t0:0);return null};
 const fresh=(id,z)=>{const R=C.T.get(id);return !!R&&R.s===sig(z)};
 /* ผลของเมืองนี้ ยังไม่เสร็จคิดให้จบตอนนี้ */
 const of=id=>{const z=zOf(id);if(!z)return null;if(fresh(id,z))return C.T.get(id);if(C.bz)return C.T.get(id)||null;C.bz=1;try{if(!C.g||C.gid!==id||C.gs!==sig(z)){C.g=build(z);C.gid=id;C.gs=sig(z)}for(let i=0;i<4&&C.g;i++)step(1e6)}finally{C.bz=0}return C.T.get(id)||null};
 const walkOk=(x,y)=>{try{const D=DT();return MW.zone(x,y)&&MW.zone(x,y).id==='mw1'?!!Wd().WK[Wd().tileAt(x,y)]:!!D&&D.walkAt(x,y)}catch(e){return false}};
 const clearOf=(zid,x,y,r)=>!W.some(w=>w&&w.npc&&w.z===zid&&Math.abs(w.x-x)<r&&Math.abs(w.y-y)<r&&Math.hypot(w.x-x,w.y-y)<r);
 const cands=(id,src)=>{const R=of(id);return R&&R[src]?R[src].filter(a=>walkOk(a.x,a.y)).map(a=>Object.assign({},a)):[]};
 /* ขยะหนึ่งชิ้น: ช่องทางเท้าหรือลานใกล้ผู้เล่น */
 const litAt=(id,ok)=>{const R=of(id);if(!R||!R.spt.length)return null;for(let i=0;i<400;i++){const c=R.spt[Math.floor(Math.random()*R.spt.length)],x=R.X0+c%R.NW,y=R.Y0+Math.floor(c/R.NW);if(walkOk(x,y)&&ok(x,y))return [x,y]}return null};
 /* ร้านสะดวกซื้อของเมืองนี้ที่ใกล้ที่สุด (จุดหน้าประตู) ไม่มีคืนว่าง */
 const store=id=>{try{const W0=Wd(),p=W0.bp(S.x,S.y,'s',350,313),q=p&&MW.zone(p[0],p[1]);return q&&q.id===id?p:null}catch(e){return null}};
 const lowOf=R=>Object.keys(MIN).filter(k=>R[k].length<MIN[k]).concat(PTK.filter(k=>!W.some(w=>w&&w.npc===k&&w.z===R.id)));
 /* เมืองที่ถูกลบหรือผังเปลี่ยนตอนเราไม่อยู่ เก็บจุดรับงานของมันออกทันที ไม่รอตัวซ่อม กลับไปเมื่อไรคิดใหม่จากผังใหม่ */
 const live=k=>{const z=zOf(k);return !!z&&fresh(k,z)},prune=()=>{const id=MW.inMw?MW.zid:'';for(const k of [...C.T.keys()])if(!zOf(k)||(k!==id&&!live(k))){clearPts(k);C.T.delete(k)}};
 const run=now=>{if(now-(C.pr||0)>500){C.pr=now;prune()}const id=MW.zid,z=MW.inMw?zOf(id):null;if(!z){if(C.g&&!C.bz)C.g=null;return}if(C.g&&C.gid!==id)C.g=null;if(!C.g&&now-C.ck>3000){C.ck=now;if(!fresh(id,z)){C.g=build(z);C.gid=id;C.gs=sig(z);if(!C.tm)C.tm=setTimeout(pump,20)}}};
 /* คิดทีละ BGT มิลลิวินาที เว้นช่วงให้หน้าเกมทำงานอื่น กำลังเดินอยู่คิดเฉพาะจังหวะที่เพิ่งก้าวเสร็จ ไม่แย่งเวลากับก้าวต่อไป */
 const quiet=()=>{const k=S.x+','+S.y,t=Date.now();if(k!==C.pk){C.pk=k;C.pt=t;return true}return t-C.pt>400};
 const pump=()=>{C.tm=0;try{if(C.g&&!C.bz&&quiet())step(BGT);if(C.g)C.tm=setTimeout(pump,25)}catch(e){bad('คิดทีละนิด',e)}};
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};T(bName({bt:'ชนผนังตึกแถว ห้องนี้ปิดอยู่'})==='ตึกแถว'&&bName({bt:'ชนรั้วบ้าน เป็นบ้าน'})==='บ้าน'&&bName({bt:'ชนรั้วที่ดิน แปลงนี้'})===''&&bName({bt:'ชนกำแพงวัดมหาธาตุ ทาง'})==='วัดมหาธาตุ'&&bName(null)==='','ตัวอ่านชื่ออาคารผิด');
  T(PTK.length===5&&PTK.every(k=>/\(กด Enter\)$/.test(PTN[k])&&!MW.txtBad(PTN[k])),'จุดรับงานของเมืองไม่ครบ');const H=hash();H.add(10,10);T(H.near(12,12,6)&&!H.near(20,20,6)&&H.near(4,10,7),'ตัวถามระยะผิด');return F};
 MW.reg('jz',{C,MIN,PTN,city,zOf,of,txt,bName,cands,litAt,store,walkOk,clearOf,lowOf,build,selfT,run,step,sig,BGT,
  tick:now=>{try{run(now)}catch(e){bad('ลูป',e)}},
  dgh:is=>{try{selfT().forEach(w=>is.push('โลกปัจจุบัน ที่ทำงานของเมือง: '+w))}catch(e){is.push('โลกปัจจุบัน ที่ทำงานของเมือง: ตัวตรวจตอนเริ่มพัง '+e.message)}}});
 const R=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'jz'},o||{}));
 R('jz_all384','กฎเหล็กข้อ 60: เมืองที่ยืนอยู่มีที่ทำงานครบทุกอย่างเหมือนเมืองเดิม (หน้าอาคาร จุดตรวจ ต้นไม้ ใบไม้ จุดรับงาน 5 จุด)',()=>{const z=MW.inMw?zOf(MW.zid):null;if(!z||C.g||!fresh(z.id,z))return true;return lowOf(C.T.get(z.id)).length===0},()=>{C.T.delete(MW.zid);C.ck=0},{g:6000});
 R('jz_pts384','จุดรับงานที่หาให้อยู่ในโลก อยู่บนช่องที่เดินได้ ไม่มีของเมืองที่เลิกจำ',()=>W.every(w=>!w||w.jz!==1||(C.T.has(w.z)&&C.T.get(w.z).pts.includes(w)&&(!live(w.z)||walkOk(w.x,w.y))))&&[...C.T.values()].every(R=>!live(R.id)||R.pts.every(w=>W.includes(w))),()=>{clearPts();[...C.T.keys()].forEach(k=>{if(!zOf(k))C.T.delete(k)});C.T.forEach(putPts);C.T.forEach((R,k)=>{if(!R.pts.every(w=>walkOk(w.x,w.y))){clearPts(k);C.T.delete(k)}});C.ck=0},{g:2000});
 R('jz_err384','ตัวหาที่ทำงานของเมืองไม่ผิดพลาด และไม่ทำหน้าเกมค้าง',()=>C.err===0,null);
})()}catch(e){console.error('R384 jz',e);try{bugLog('รอบ 384','ที่ทำงานของทุกเมืองตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('jz','ตั้งไฟล์',e)}catch(x){}}
