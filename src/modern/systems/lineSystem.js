/* ===== รอบ 390 ไฟล์ src/modern/systems/lineSystem.js รถไฟสามสายที่ต่อถึงทุกแผนที่ของโลกปัจจุบัน (กฎเหล็กข้อ 65)
   ผู้บงการสั่ง 2 ม.ค. 2570 00:58 "รถไฟฟ้ายังไม่เชื่อมต่อทุกแผนที่เลย แล้วก็รถไฟความเร็วด้วย แล้วก็รถไฟรางด้วย" และ 01:00 "รถไฟฟ้ามันก๊อบวางได้อยู่แล้ว ก๊อปวางไปเลย แล้วก็สร้างทางเชื่อมต่อ ... ห้ามมีข้อผิดพลาดใดๆ"
   สถานี: แผนที่ละหนึ่งแห่ง อยู่ใต้ดิน ผังเดียวกันทุกแห่ง (คัดจากสถานีรถไฟฟ้ารอบ 238 กับสถานีรถไฟกลางรอบ 241) บันไดลงอยู่บนทางเท้าของแผนที่นั้น
     รายชื่อสถานีคิดจากตารางแผนที่ที่รถขับได้ (dist.CARZ) เมืองใหม่ที่เพิ่มในโค้ดหรือที่ผู้บงการสร้างด้วย F6 จึงได้สถานีและรางต่อถึงเอง ไม่ต้องเขียนเพิ่ม (ตัวตรวจ ln_all ฟ้องเมื่อมีแผนที่ไหนไม่มีสถานี)
   สาย: E รถไฟฟ้า กับ R รถไฟราง จอดทุกแผนที่   H รถไฟความเร็วสูง จอดเมืองละหนึ่งแห่งแบบของจริง ไม่จอดทางหลวงและไม่จอดทุกย่านของเมืองหลวง
   ขบวนวิ่งไปกลับตลอดสายตามเวลาเซิร์ฟเวอร์ ทุกเครื่องเห็นขบวนเดียวกันที่จุดเดียวกัน (at) ตู้ของแต่ละขบวนเป็นเขตของตัวเอง คนขบวนเดียวกันจึงเจอกัน
   ลำดับแบบของจริง (กฎเหล็กข้อ 62 และ 63 ห้ามวาร์ป): เดินลงบันไดทีละขั้น เดินผ่านประตูกั้น ไปชานชาลา ขบวนวิ่งเข้ามาจอด ประตูเปิดจึงขึ้นได้ เดินไปนั่งเบาะเอง (ไม่กดอะไร ตัวละครเดินไปนั่งเบาะว่างเอง) รถค่อยๆ ออกตัว จอดทุกสถานี ลงสถานีไหนก็ได้ตอนประตูเปิด เดินออกประตูกั้นแล้วจ่ายตามจำนวนสถานี
     ย้ายเขตมีสองที่เท่านั้นคือประตูจริง (กฎเหล็กข้อ 52 ข้อย่อยสาม): บันไดจากถนน กับประตูตู้โดยสาร ผ่านตัวย้ายตัวเดียว (go) ไม่มีทางไปโผล่ปลายทางโดยไม่ได้นั่งไป
   ค่าโดยสาร: รถไฟฟ้า 17 ถึง 47 บาท (ช่วงราคาของรถไฟฟ้าในกรุงเทพฯ ใน docs/reports/round238-plan.md) รถไฟราง 5 ถึง 20 บาท (ชั้น 3) ความเร็วสูงเริ่ม 80 บาท (ค่าเริ่มต้นที่ ครม. อนุมัติ 11 ก.ค. 2560 ของสายกรุงเทพฯ นครราชสีมา) ไม่มีบัตร ไม่มีของใหม่ในกระเป๋า เงินไม่พอเจ้าหน้าที่ให้ออก จึงไม่มีทางตัน
   เสียง: ไม่มีไฟล์ใหม่ ใช้เสียงบันทึกจริงชุดเดิมของรถไฟฟ้า (ตัวเล่น evTick ของ trainSystem.js ถาม evs ของไฟล์นี้) กับของรถไฟทางไกล (railSystem.js) ความเร็วสูงเป็นรถไฟไฟฟ้าจึงใช้ชุดรถไฟฟ้า
   ไม่มีช่องเซฟใหม่: ใช้ rn rsp (เที่ยวและค่าโดยสารรถไฟฟ้า) กับ ln lsp (รถไฟ) เดิม ออกจากเกมตอนอยู่ในตู้ กลับมาก็ยังอยู่ในตู้ขบวนเดิม ลงได้ที่สถานีถัดไป ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist,W1=MW.sys.world,TN=MW.sys.train,RA=MW.sys.rail,CP=MW.sys.capital;if(!DS||!DS.LNZ||!W1||!TN||!RA||!CP)throw new Error('ไม่มีตัวสร้างเมือง รถไฟ หรือแกนเมืองหลวง');
 const T=W1.T,WK=W1.WK,BX=66000;
 const Q={err:0,n:0,go:0,gin:0,gout:0,pay:0,free:0,brd:0,off:0,sig:'',sT:0,tT:0,sg:0,hn:{},op:{},cE:0,ck:0,nw:0};
 const bad=(w,e)=>{Q.err++;MW.er('line',w,e)},tell=(t,i)=>MW.tell(t,i),srv=()=>TN.srv(),secT=n=>TN.secTxt(n),AUS=()=>MW.sys.audio,AUD=()=>window.__AUDIO,ST=()=>MW.sys.state&&MW.sys.state.ST,LF=()=>MW.sys.life;
 const fx=(g,dl)=>{try{const A9=AUS();return A9&&A9.fx?!!A9.fx(g,dl||0):false}catch(e){return false}};
 /* ---------- สาย: D วินาทีที่จอด R วินาทีที่วิ่งหนึ่งช่วง K จำนวนขบวน dst ระยะหนึ่งช่วง (เมตร) pf เลขชานชาลาแรก S รหัสแผนที่ของสถานีตามลำดับ ---------- */
 const LN={E:{k:'E',n:'รถไฟฟ้าสายมหานคร',s:'รถไฟฟ้า',D:22,R:38,K:16,dst:600,pf:1,S:[],fare:n=>Math.min(47,15+2*n)},R:{k:'R',n:'รถไฟรางสายชานเมือง',s:'รถไฟราง',D:26,R:54,K:12,dst:900,pf:3,S:[],fare:n=>Math.min(20,4+n)},H:{k:'H',n:'รถไฟความเร็วสูง',s:'รถไฟความเร็วสูง',D:30,R:60,K:4,dst:4000,pf:5,S:[],fare:n=>Math.min(535,40+40*n)}},LK9=['E','R','H'];
 const O0=2,O1=4;/* ประตูเปิดหลังจอด 2 วินาที ปิดก่อนออก 4 วินาที */
 const ORD=['mwc10','mwc6','mwc7','mwc9','mwc5','mwc8','mwc2','mwc4','mwc3','mwc1','mww5','mww4','mww3','mww2','mww1','mw1','mw2','mw3','mw4'],HST=['mwc1','mw1','mw2','mw3'];/* ลำดับตามทางจริง ผืนที่อยู่ติดกันอยู่ติดกันในสาย แผนที่ที่ไม่อยู่ในนี้ต่อท้ายเองเรียงตามรหัส */
 const NM={mw1:'รื่นรมย์',mw2:'แสงตะวัน',mw3:'อยุธยา',mw4:'เกาะเมือง'};
 const zRow=id=>Z.find(z=>z&&z.id===id)||null;
 const nm=id=>{if(NM[id])return NM[id];const m=/^mww(\d)$/.exec(id);if(m)return 'ทางหลวง '+m[1];const c=CP.ZI&&CP.ZI[id];if(c)return String(c.sn).replace(/^ย่าน/,'');const z=zRow(id),n=z?String(z.n).replace(/ โลกปัจจุบัน$/,'').trim():'';return n&&!MW.txtBad(n)?n.slice(0,24):'เมืองใหม่'};
 const cities=()=>['mw1'].concat(Object.keys(DS.CARZ||{}).filter(id=>DS.CARZ[id]&&DS.ZM[id])),isNew=id=>ORD.indexOf(id)<0;
 const listOf=()=>{const C=cities(),a=ORD.filter(id=>C.includes(id)),b=C.filter(isNew).sort();return{E:a.concat(b),R:a.concat(b),H:HST.filter(id=>C.includes(id)).concat(b.filter(id=>!/ทางหลวง/.test(nm(id))))}};
 /* ---------- เวลาเดินรถ ---------- */
 const sm=t=>t*t*(3-2*t),dsm=t=>6*t*(1-t),cyc=L=>2*(L.S.length-1)*(L.D+L.R),pos=(L,k,ms)=>{const C=cyc(L);return ((ms/1000+k*C/L.K)%C+C)%C};
 /* ขบวน k ของสาย L: i สถานีที่จอดหรือเพิ่งออก nx สถานีต่อไป dir ทิศ (1 ไปท้ายสาย -1 กลับต้นสาย) dock จอดอยู่ open ประตูเปิด left วินาทีที่เหลือของช่วง v ความเร็ว s ระยะจากสถานีที่ออก */
 const at=(L,k,ms)=>{const n=L.S.length;if(n<2)return null;const sl=L.D+L.R,M=2*(n-1),t=pos(L,k,ms),j=Math.min(M-1,Math.floor(t/sl)),u=t-j*sl,i=j<n?j:M-j,dir=j<n-1?1:-1,o={k,j,i,nx:i+dir,dir,u,dock:0,open:0,left:0,v:0,s:0};
  if(u<L.D){o.dock=1;o.open=u>=O0&&u<L.D-O1?1:0;o.left=L.D-u}else{const q=(u-L.D)/L.R;o.u=u-L.D;o.left=L.R-o.u;o.v=L.dst*dsm(q)/L.R;o.s=L.dst*sm(q)}return o};
 const inSide=(L,q)=>q.nx===0||q.nx===L.S.length-1?-q.dir:q.dir;/* สถานีปลายสายเข้าจอดรางขากลับเลย คนรอขึ้นที่เดียว */
 const docked=(L,i,dir,ms)=>{for(let k=0;k<L.K;k++){const q=at(L,k,ms);if(q&&q.dock&&q.i===i&&q.dir===dir)return q}return null};
 const wait=(L,i,dir,ms)=>{const n=L.S.length,C=cyc(L),b=(dir>0?i:2*(n-1)-i)*(L.D+L.R)+O0;let m=1e9;for(let k=0;k<L.K;k++){const w=((b-pos(L,k,ms))%C+C)%C;if(w<m)m=w}return Math.max(1,Math.ceil(m))};
 const dirs=(L,i)=>i===0?[1]:i===L.S.length-1?[-1]:[1,-1],term=(L,dir)=>nm(L.S[dir>0?L.S.length-1:0]),pfN=(L,dir)=>L.pf+(dir>0?0:1),legs=(L,a,b)=>Math.abs(a-b);
 /* ---------- ผังสถานี (ทุกแห่งผังเดียวกัน) ---------- */
 const SZ=new Map(),CZ={},NW=126,SX=[2,13],HX=[14,58],GX=[59,60],PX=[61,124],CX=[118,124],FX=[2,117],DA=[40,80],DB=[50,90],MID=60,HLF=40;
 const rowB=p=>11+11*p,platR=(z,k,dir)=>{const b=rowB(z.ls.indexOf(k));return dir>0?b+3:b+6},trkR=(z,k,dir)=>{const b=rowB(z.ls.indexOf(k));return dir>0?b+1:b+8},dorX=(dir,dn)=>(dir>0?DA:DB)[dn===2?1:0];
 const newZ=(id,n,X0,Y0,w,h,fz,o)=>Object.assign({id,n,X0,Y0,NW:w,NH:h,fz,bed:null,G:new Uint8Array(w*h),A:new Uint8Array(w*h),AR:[null],AK:{},PT:[],sum:0,walk:0,arr:null,DIR:null,QQ:null,out:0,dk:'w'},o);
 const mkS=(zid,slot,ls)=>{const sn='สถานี'+nm(zid),h=rowB(ls.length)+1,z=newZ('mwls'+zid,sn+' โลกปัจจุบัน',30000+slot*200,BX,NW,h,'m6rs_hall',{ln:1,zid,sn,ls});z.G.fill(T.WALL);
  DS.area(z,'w',{bk:'store_wall',bt:'ชนผนังสถานี'});DS.area(z,'st',{n:'บันไดลงสถานี',sf:'m6sta_stair'});DS.area(z,'hl',{n:'โถงสถานี',sf:'m6sta_hall'});DS.area(z,'gt',{n:'ประตูกั้น',sf:'m6sta_hall',gt:1});DS.area(z,'pd',{n:'โถงในประตูกั้น',sf:'m6sta_hall',paid:1});DS.area(z,'co',{n:'ทางเดินไปชานชาลา',sf:'m6sta_hall',paid:1});
  DS.R(z,SX[0],4,SX[1],6,T.PATH,'st');DS.R(z,HX[0],2,HX[1],9,T.FLOOR,'hl');DS.R(z,GX[0],5,GX[1],6,T.FLOOR,'gt');DS.R(z,PX[0],2,PX[1],9,T.FLOOR,'pd');DS.R(z,CX[0],10,CX[1],h-3,T.FLOOR,'co');
  ls.forEach((k,p)=>{const L=LN[k],b=rowB(p);DS.area(z,'p'+k,{n:'ชานชาลา'+L.s,sf:k==='R'?'m6rs_plat':'m6sta_plat',paid:1,pl:k});DS.area(z,'t'+k,{bk:'median',bt:'ชนขอบชานชาลา ข้างล่างเป็นราง'});DS.R(z,FX[0],b,FX[1],b+2,T.POOLW,'t'+k);DS.R(z,FX[0],b+3,FX[1],b+6,T.PLAZA,'p'+k);DS.R(z,FX[0],b+7,FX[1],b+9,T.POOLW,'t'+k)});
  DS.seal(z);z.arr=[3,5];return z};
 /* จุดในสถานี ชื่อปลายทางเปลี่ยนเมื่อสายยาวขึ้น จึงสร้างใหม่ได้โดยไม่แตะผัง */
 const ptsOf=z=>{z.PT=[];const P=(n,l,t,ty,ex)=>DS.pt(z,n,l,t,ty,ex);
  P('บันไดขึ้นถนน (กด Enter ออกจากสถานี)',2,5,'mwlnx');P('ป้ายสายรถ เลือกที่หมายแล้วพาไป (กด Enter)',24,3,'mwlns');P('ม้านั่งในโถง',34,3,'mwlnt');P('ม้านั่งริมโถง',46,8,'mwlnt');P('ประตูกั้น เดินผ่านได้เลย จ่ายตอนออก',58,5);P('ป้ายสายรถในประตูกั้น (กด Enter)',72,3,'mwlns');
  z.ls.forEach(k=>{const L=LN[k],i=L.S.indexOf(z.zid);if(i<0||L.S.length<2)return;const b=rowB(z.ls.indexOf(k));P('ม้านั่งชานชาลา'+L.s,104,b+4,'mwlnt');
   dirs(L,i).forEach(d=>[1,2].forEach(dn=>P('ชานชาลา '+pfN(L,d)+' ประตู '+dn+' '+L.s+'ไป'+term(L,d),dorX(d,dn),platR(z,k,d),'mwlnb',{lk:k,dr:d,dn})))});return z.PT};
 /* ตู้โดยสาร: หนึ่งเขตต่อหนึ่งขบวน ทางเดินสามแถว เบาะเจ็ดที่ริมผนัง ประตูสองบาน */
 const SEAT=[3,6,11,14,18,25,28],DOR=[8,22];
 const mkC=(k,i,slot)=>{const L=LN[k],z=newZ('mwlc'+k.toLowerCase()+i,'ตู้โดยสาร'+L.s+' โลกปัจจุบัน',30000+slot*40,BX+500,32,7,'m6rs_coach',{ln:2,lk:k,tr:i,cabin:1});z.G.fill(T.WALL);DS.area(z,'w',{bk:'cab_wall',bt:'ชนผนังตู้โดยสาร'});DS.area(z,'c',{n:'ในตู้'+L.s,sf:'m6rs_coach'});DS.R(z,2,2,29,4,T.FLOOR,'c');DS.seal(z);z.arr=[DOR[0],3];
  SEAT.forEach((x,a)=>DS.pt(z,'เบาะที่ '+(a+1),x,2,'mwlnt',{cs:1}));DOR.forEach((x,a)=>DS.pt(z,'ประตูรถ '+(a+1)+' (กด Enter ลงรถ)',x,4,'mwlnd',{dn:a+1}));return z};
 {let s=0;LK9.forEach(k=>{CZ[k]=[];for(let i=0;i<LN[k].K;i++){const z=mkC(k,i,s++);CZ[k].push(z)}})}
 /* ---------- ลงทะเบียนเขตกับเกม ---------- */
 const all=()=>[...SZ.values()].concat(CZ.E,CZ.R,CZ.H);
 /* รอบ 397 (B397-03): แถวเขตของไฟล์นี้ติดป้าย own 'line' ตัวซ่อมกลาง KP295 จึงไม่จำ (เดิมจำไว้ตอนเปิดเกมแล้วใส่สถานีของแผนที่ที่ถูกลบคืนทุก 6 วินาที) แถวที่ไม่มีสถานีจริงแล้วถือว่าค้าง ถอดออก */
 const ghost=()=>{const L=new Set(all().map(z=>z.id));return Z.filter(q=>q&&(q.own==='line'||/^mwls/.test(q.id))&&!L.has(q.id))};
 const zPut=()=>{let f=0;ghost().forEach(q=>{const i=Z.indexOf(q);if(i>=0){q.gone=1;Z.splice(i,1);f++}});all().forEach(z=>{if(DS.LNZ.get(z.id)!==z){DS.LNZ.set(z.id,z);DS.ZM[z.id]=z;f++}const r=[z.X0,z.Y0,z.X0+z.NW-1,z.Y0+z.NH-1],q=zRow(z.id);if(!q){const o=z.zr||(z.zr={id:z.id});delete o.gone;Object.assign(o,{n:z.n,r,b:0,safe:1,min:0,mw:1,own:'line'},z.cabin?{cabin:1}:null);Z.push(o);f++}/* B390-08: ใส่ก้อนเดิมกลับ ตัวกวาดข้อมูลของรอบ 201 จำก้อนไว้ สร้างก้อนใหม่แล้วมันฟ้องว่าเขตหายตลอดไป */else if(q.n!==z.n||q.mw!==1||q.safe!==1||q.own!=='line'||!Array.isArray(q.r)||q.r.some((v,i)=>v!==r[i])){q.n=z.n;q.mw=1;q.safe=1;q.b=0;q.min=0;q.r=r;q.own='line';f++}});if(f)try{ZIX.ok=0}catch(e){}return f};
 const zOk=()=>all().every(z=>{const q=zRow(z.id);return DS.LNZ.get(z.id)===z&&DS.ZM[z.id]===z&&!!q&&q.mw===1&&q.safe===1&&q.own==='line'&&q.r[0]===z.X0&&q.r[1]===z.Y0})&&!ghost().length;
 const auPut=()=>{let f=0;try{const U=AUD(),F9=window.__FZ77=window.__FZ77||{};all().forEach(z=>{const b=z.ln===2?'mwt1':'mwr1';if(F9[z.id]!==z.fz){F9[z.id]=z.fz;f++}if(typeof MKZ!=='undefined'&&MKZ[z.id]!==b){MKZ[z.id]=b;f++}if(U&&U.ZBED&&U.ZBED[b]&&U.ZBED[z.id]!==U.ZBED[b]){U.ZBED[z.id]=U.ZBED[b];f++}if(U&&U.SCN&&!Array.isArray(U.SCN[z.id])){U.SCN[z.id]=[];f++}})}catch(e){bad('เสียงประจำสถานี',e)}return f};
 const auOk=()=>{try{const U=AUD(),F9=window.__FZ77||{};return all().every(z=>F9[z.id]===z.fz&&(!U||!U.ZBED||!U.ZBED.mwr1||U.ZBED[z.id]===U.ZBED[z.ln===2?'mwt1':'mwr1']))}catch(e){return false}};
 const ptPut=()=>{let f=0;all().forEach(z=>z.PT.forEach(w=>{if(!W.includes(w)){W.push(w);f++}}));UPT.forEach(w=>{if(!W.includes(w)){W.push(w);f++}});return f},ptOk=()=>all().every(z=>z.PT.every(w=>W.includes(w)))&&[...UPT.values()].every(w=>W.includes(w));
 const wipe=z=>{drop(z.PT);SZ.delete(z.zid);DS.LNZ.delete(z.id);delete DS.ZM[z.id];const i=Z.findIndex(q=>q.id===z.id);if(i>=0){Z[i].gone=1;Z.splice(i,1)}try{ZIX.ok=0}catch(e){}try{const U=AUD();delete (window.__FZ77||{})[z.id];if(typeof MKZ!=='undefined')delete MKZ[z.id];if(U&&U.ZBED)delete U.ZBED[z.id];if(U&&U.SCN)delete U.SCN[z.id]}catch(e){}};
 const drop=L=>L.forEach(w=>{const i=W.indexOf(w);if(i>=0)W.splice(i,1)});
 /* ---------- บันไดลงสถานีบนทางเท้า: ผืนเดิมใช้ตาราง แผนที่ใหม่หาทางเท้าใกล้กลางแผนที่เอง ไม่ชิดจุดกดอื่น ---------- */
 const UPT=new Map(),USE={};
 const SPOT={mw1:[236,287],mw2:[352,287],mw3:[343,302],mw4:[399,301]};
 const capSpot=o=>o.k==='c'?[o.cx-38,281]:o.k==='t'?[462,279]:[336,279];
 const gapOk=(id,x,y,g)=>!W.some(w=>w&&w.z===id&&w.npc&&w.npc!=='mwlnu'&&Math.max(Math.abs(w.x-x),Math.abs(w.y-y))<g);
 const find=(id,c,Rm)=>{const z=DS.ZM[id];if(!z)return null;const G9=z.G,ok=(l,t,k)=>{if(l<3||t<3||l>=z.NW-3||t>=z.NH-3)return false;const g=G9[t*z.NW+l];return k?g===T.SIDE:!!WK[g]&&g!==T.ROAD&&g!==T.CROSS};
  for(const k of [1,0])for(let r=0;r<=Rm;r++)for(let a=-r;a<=r;a++)for(const q of r?[[a,-r],[a,r],[-r,a],[r,a]]:[[0,0]]){const l=c[0]+q[0],t=c[1]+q[1];if(ok(l,t,k)&&gapOk(id,z.X0+l,z.Y0+t,4))return [z.X0+l,z.Y0+t]}return null};
 const upAt=id=>{const c=CP.ZI&&CP.ZI[id];if(c){const p=capSpot(c);return [c.X0+p[0],c.Y0+p[1]]}const p=SPOT[id];if(id==='mw1')return [W1.X0+p[0],W1.Y0+p[1]];const z=DS.ZM[id];if(p)return [z.X0+p[0],z.Y0+p[1]];return find(id,[z.NW>>1,z.NH>>1],Math.min(300,z.NW>>1))||[z.X0+(z.NW>>1),z.Y0+(z.NH>>1)]};
 const upPut=()=>{const ids=LN.E.S;[...UPT.keys()].forEach(id=>{if(!ids.includes(id)){drop([UPT.get(id)]);UPT.delete(id)}});ids.forEach(id=>{const n='บันไดลงสถานี'+nm(id)+' '+SZ.get(id).ls.map(k=>LN[k].s).join(' ')+' (กด Enter ลงบันได)';let w=UPT.get(id);if(!w){const p=upAt(id);w={z:id,n,x:p[0],y:p[1],mw:1,npc:'mwlnu',fk:1,obj:1};UPT.set(id,w)}w.n=n})};
 /* ---------- ปรับรายชื่อสถานีให้ตรงกับแผนที่ที่มีจริง ---------- */
 const sigOf=o=>LK9.map(k=>o[k].join(',')).join('|')+'|'+o.E.map(nm).join(',');
 const slotOf=id=>{const i=ORD.indexOf(id);if(i>=0)return i;let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;let s=40+h%200;while([...SZ.values()].some(z=>z.zid!==id&&z.X0===30000+s*200))s++;return s};
 const sync=()=>{const o=listOf(),g=sigOf(o);if(g===Q.sig)return 0;LK9.forEach(k=>{LN[k].S=o[k]});
  [...SZ.keys()].forEach(id=>{if(!o.E.includes(id)){const z=SZ.get(id),me=DS.here()===z;wipe(z);if(me){const w=UPT.get('mw1');if(w)go(w.x,w.y);tell('สถานีนี้ปิดแล้ว พากลับมาที่รื่นรมย์')}}});
  o.E.forEach(id=>{const ls=LK9.filter(k=>o[k].includes(id));let z=SZ.get(id);if(z&&(z.ls.join()!==ls.join()||z.sn!=='สถานี'+nm(id))){wipe(z);z=null}if(!z){z=mkS(id,slotOf(id),ls);SZ.set(id,z)}else drop(z.PT);ptsOf(z)});
  upPut();zPut();auPut();ptPut();Q.sig=g;Q.sy=(Q.sy|0)+1;return 1};
 /* ตัวย้ายเขตตัวเดียวของไฟล์นี้: ใช้ได้เฉพาะประตูจริง (บันไดจากถนน และประตูตู้โดยสารตอนประตูเปิด) */
 const go=(x,y)=>{Q.go++;return DS.mvTo(x,y)};
 const near=w=>!!w&&Math.max(Math.abs(S.x-w.x),Math.abs(S.y-w.y))<=2,sOf=id=>{const z=SZ.get(id);return z||null};
 /* ---------- ค่าโดยสาร: จดตอนผ่านประตูกั้นเข้า บวกเมื่อลงรถ จ่ายตอนเดินออกประตูกั้น ---------- */
 const PAY={on:0,due:0,leg:null,rn:0,ln:0},SK='ipo_ln390';
 const keep=()=>{try{sessionStorage.setItem(SK,JSON.stringify({t:Date.now(),on:PAY.on,due:PAY.due,leg:PAY.leg,rn:PAY.rn,ln:PAY.ln}))}catch(e){}},load=()=>{try{const d=JSON.parse(sessionStorage.getItem(SK)||'null');if(d&&Date.now()-d.t<7200000&&Number.isFinite(d.due)&&d.due>=0&&d.due<5000){PAY.on=d.on?1:0;PAY.due=Math.round(d.due);PAY.leg=d.leg&&LN[d.leg.k]&&typeof d.leg.z==='string'?{k:d.leg.k,z:d.leg.z}:null;PAY.rn=d.rn|0;PAY.ln=d.ln|0}}catch(e){}};
 const gateIn=()=>{Object.assign(PAY,{on:1,due:0,leg:null,rn:0,ln:0});Q.gin++;keep();fx('mwrtap');fx('mwrgate',.35);tell('ผ่านประตูกั้นแล้ว จ่ายตอนออก')};
 const gateOut=()=>{const free=!!(HOOK.jdPass&&HOOK.jdPass('trv')),due=PAY.on?PAY.due:LN.E.fare(1),r=PAY.rn,l=PAY.ln;Object.assign(PAY,{on:0,due:0,leg:null,rn:0,ln:0});Q.gout++;keep();fx('mwrgate');
  if(free)return tell('สิทธิ์เดินทางฟรี ออกจากประตูกั้นแล้ว');if(!due)return tell('ออกจากประตูกั้นแล้ว ไม่ได้นั่งรถจึงไม่คิดเงิน');
  let ok=false;try{const s=ST();ok=!!(s&&s.has()&&s.tx(d=>{if(!(d.cash>=due))return false;s.why('mln,'+due);d.cash-=due;const a=(o,v)=>Math.min(1e12,(Number.isInteger(o)?o:0)+v);d.rn=Math.min(1e9,a(d.rn,r));d.ln=Math.min(1e9,a(d.ln,l));if(l&&!r)d.lsp=a(d.lsp,due);else d.rsp=a(d.rsp,due)},true))}catch(e){bad('จ่ายค่าโดยสาร',e)}
  if(ok){Q.pay++;try{const A9=AUS();if(A9&&A9.cash)A9.cash(due,0)}catch(e){}return tell('จ่ายค่าโดยสาร '+due+' บาท ออกจากประตูกั้นแล้ว')}Q.free++;tell('เงินสดไม่พอ '+due+' บาท เจ้าหน้าที่ให้ออก')};
 /* เดินข้ามประตูกั้นเมื่อไร รู้จากพื้นที่ที่ยืนก่อนและหลังก้าว (ย้ายเขตหรือโหลดเกมใหม่ไม่นับเป็นการผ่านประตู) */
 const SD={z:'',p:-1};
 const side=()=>{const z=DS.here();if(!z||z.ln!==1){SD.z='';SD.p=-1;return}const a=DS.arAt(S.x,S.y);if(!a||a.gt)return;const p=a.paid===1?1:0;if(SD.z===z.id&&SD.p>=0&&SD.p!==p){SD.p=p;return p?gateIn():gateOut()}SD.z=z.id;SD.p=p};
 /* ---------- บันได ป้าย ประตูรถ ---------- */
 const enter=w=>{try{const z=w&&sOf(w.z);if(!z)return tell('สถานีนี้ยังไม่เปิด',1);const b=TN.busy();if(b)return tell(b,1);USE[w.z]=[w.x,w.y];if(!go(z.X0+3,z.Y0+5))return tell('ลงบันไดไม่ได้ ลองใหม่',1);Q.n++;tell(z.sn+' เดินลงบันไดไปทางตะวันออก'+MW.hint('lnst','กด Tab หาป้ายสายรถ','แตะปุ่ม รอบตัว หาป้ายสายรถ'),1)}catch(e){bad('ลงบันไดสถานี',e)}};
 const leave=()=>{try{const z=DS.here();if(!z||z.ln!==1)return;const w=UPT.get(z.zid),p=USE[z.zid]||(w?[w.x,w.y]:null);if(!p)return tell('ทางออกยังไม่เปิด',1);if(!go(p[0],p[1]))return tell('ขึ้นบันไดไม่ได้ ลองใหม่',1);tell('ขึ้นมาบนถนนแล้ว '+nm(z.zid),1)}catch(e){bad('ขึ้นบันไดสถานี',e)}};
 const AS={on:0,w:null,t:0,x:0,y:0},TRIP={z:'',k:'',d:0};
 const taken=w=>{try{const O=AUD().SPA.others,n=Date.now();return Object.keys(O).some(k=>{const o=O[k];return !!o&&!o.ab&&n-(o.seenT||0)<20000&&o.x===w.x&&o.y===w.y})}catch(e){return false}};
 const board=w=>{try{const z=DS.here(),L=w&&LN[w.lk];if(!z||z.ln!==1||!L)return;const i=L.S.indexOf(z.zid),ms=srv(),q=docked(L,i,w.dr,ms);if(i<0)return;if(!q||!q.open)return tell(q&&q.u<O0?'ประตูกำลังเปิด':(q?'ประตูปิดแล้ว คันถัดไป':'รถยังไม่มา ')+'อีก '+secT(wait(L,i,w.dr,ms)),1);
   const c=CZ[L.k][q.k],x=c.X0+DOR[w.dn===2?1:0],ak=AN.k;AN.k=L.k+q.k+':'+q.j+'d';if(!go(x,c.Y0+3)){AN.k=ak;return tell('ขึ้นรถไม่ได้ ลองใหม่',1)}if(!PAY.on){PAY.on=1;PAY.due=0}PAY.leg={k:L.k,z:z.zid};keep();Q.brd++;Object.assign(AS,{on:1,w:null,t:Date.now()+2500,x:S.x,y:S.y});
   tell('ขึ้นรถแล้ว สถานีต่อไป '+nm(L.S[q.nx]),1)}catch(e){bad('ขึ้นรถ',e)}};
 const myT=()=>{const z=DS.here();if(!z||z.ln!==2)return null;const L=LN[z.lk],q=at(L,z.tr,srv());return q?{z,L,q}:null};
 const getOff=w=>{try{const m=myT();if(!m)return;const {L,q}=m;if(!q.open)return tell((q.dock?(q.u<O0?'ประตูกำลังเปิด':'ประตูปิดแล้ว สถานีต่อไป '+nm(L.S[q.nx])):'รถวิ่งอยู่ ถึง'+nm(L.S[q.nx])+'อีก '+secT(q.left)),1);
   const id=L.S[q.i],z=sOf(id);if(!z)return;if(!go(z.X0+dorX(q.dir,w&&w.dn),z.Y0+platR(z,L.k,q.dir)))return tell('ลงรถไม่ได้ ลองใหม่',1);
   const a=PAY.leg&&PAY.leg.k===L.k?L.S.indexOf(PAY.leg.z):-1,n=a<0?1:legs(L,a,q.i);if(n>0){PAY.due=Math.min(5000,(PAY.on?PAY.due:0)+L.fare(n));if(L.k==='E')PAY.rn++;else PAY.ln++}PAY.on=1;PAY.leg=null;keep();AS.on=0;Q.off++;SD.z=z.id;SD.p=1;const hit=TRIP.z===id;if(hit)TRIP.z='';
   tell('ลงที่'+nm(id)+(hit?' ที่หมายของคุณ':'')+' ค่าโดยสาร '+PAY.due+' บาท',1)}catch(e){bad('ลงรถ',e)}};
 const seat=w=>{try{const L9=LF();if(!L9)return;if(L9.L.sit)return L9.sitEnd(1);if(w&&w.cs&&taken(w))return tell('เบาะนี้มีคนนั่งแล้ว',1);if(!near(w))return tell('เดินไปที่เบาะก่อน',1);AS.on=0;try{walk=false;goal=null}catch(e){}if(S.x!==w.x||S.y!==w.y){posAllow();S.x=w.x;S.y=w.y;posNote();try{if(HOOK.mpAct)HOOK.mpAct('mwtp')}catch(e){}}/* ก้าวสุดท้ายเข้าเบาะ ไม่เกินสองช่อง คนอื่นจึงรู้ว่าเบาะนี้มีคนนั่ง */MW.sys.seat.sitHere(w.cs?'เบาะ':'ม้านั่ง')/* รอบ 392 (กฎเหล็กข้อ 64): ทุกที่นั่งผ่าน seatSystem.js */}catch(e){bad('นั่งเบาะ',e)}};
 /* ที่นั่งใกล้ตัวที่สุดในหนึ่งก้าว ว่างก่อน ปุ่ม Z ของ lifeSystem.js ถามที่นี่ */
 const zT=(k,m)=>{try{return isMob?m:k}catch(e){return k}},seatAt=()=>{const z=DS.here();if(!z||!z.ln)return null;const D=w=>Math.max(Math.abs(w.x-S.x),Math.abs(w.y-S.y));return z.PT.filter(w=>w.npc==='mwlnt'&&D(w)<=1).sort((a,b)=>(a.cs&&taken(a)?9:0)-(b.cs&&taken(b)?9:0)||Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0]||null};
 /* ขึ้นรถแล้วไม่กดอะไร ตัวละครเดินไปนั่งเบาะว่างที่ใกล้สุดเอง (กฎเหล็กข้อ 62) กดเดินเองเมื่อไรเลิกทันที */
 const auto=now=>{if(!AS.on)return;const z=DS.here();if(!z||z.ln!==2){AS.on=0;return}if(!AS.w){if(S.x!==AS.x||S.y!==AS.y){AS.on=0;return}if(now<AS.t)return;const L=z.PT.filter(w=>w.cs&&!taken(w)).sort((a,b)=>Math.abs(a.x-S.x)-Math.abs(b.x-S.x));if(!L.length){AS.on=0;return}AS.w=L[0];AS.t=now+9000;try{goal=AS.w;walk=true}catch(e){AS.on=0}return}
  if(near(AS.w)&&!walk){const w=AS.w;AS.on=0;const L9=LF();if(L9&&!L9.L.sit)seat(w);return}if(now>AS.t||(!walk&&goal!==AS.w))AS.on=0};
 /* ---------- ป้ายสายรถ ---------- */
 const nextL=z=>{const ms=srv(),o=[];z.ls.forEach(k=>{const L=LN[k],i=L.S.indexOf(z.zid);if(i<0||L.S.length<2)return;dirs(L,i).forEach(d=>{const q=docked(L,i,d,ms);o.push(L.s+'ไป'+term(L,d)+' ชานชาลา '+pfN(L,d)+(q&&q.open?' จอดอยู่ ขึ้นได้':' อีก '+secT(wait(L,i,d,ms))))})});return o};
 const WT=20;/* วินาทีที่ใช้เดินจากป้ายไปถึงชานชาลา รถที่จะออกก่อนนั้นไม่นับ */
 const plansOf=(from,to)=>{const ms=srv()+WT*1000,o=[];LK9.forEach(k=>{const L=LN[k],i=L.S.indexOf(from),j=L.S.indexOf(to);if(i<0||j<0||i===j)return;const d=j>i?1:-1,n=legs(L,i,j),q=docked(L,i,d,ms),w=WT+(q&&q.open?0:wait(L,i,d,ms));o.push({k,d,n,w,t:w+n*(L.D+L.R),f:L.fare(n)})});return o.sort((a,b)=>a.t-b.t)};
 const planT=p=>LN[p.k].s+' '+p.n+' สถานี ราว '+Math.max(1,Math.round(p.t/60))+' นาที '+p.f+' บาท';
 const lead=(z,p,to)=>{const w=z.PT.filter(a=>a.npc==='mwlnb'&&a.lk===p.k&&a.dr===p.d).sort((a,b)=>Math.abs(a.x-S.x)-Math.abs(b.x-S.x))[0];if(!w)return tell('ยังไม่มีรถไปที่นั่น',1);Object.assign(TRIP,{z:to,k:p.k,d:p.d});try{goal=w;walk=true}catch(e){}tell('พาไปชานชาลา '+pfN(LN[p.k],p.d)+' ประตูเปิดแล้วกด Enter ขึ้นรถ',1)};
 const pickM=()=>{const z=DS.here();if(!z||z.ln!==1)return;menu('ไปสถานีไหน',LN.E.S.filter(id=>id!==z.zid).map(id=>({t:nm(id),z:id})),{mw:'lnpick',ent:x=>{if(x)lineM(z,x.z)}})};
 const lineM=(z,to)=>{const P=plansOf(z.zid,to);if(!P.length)return tell('ยังไม่มีรถไปที่นั่น',1);menu('ไป'+nm(to)+' ขึ้นสายไหน',P.map(p=>({t:planT(p),p})).concat([{t:'เลือกสถานีใหม่',bk:1}]),{mw:'lnpick2',ent:x=>{if(!x)return;if(x.bk)return pickM();mode='play';mn=null;if(DS.here()===z)lead(z,x.p,to)}})};
 const HOW=['เลือกที่หมายที่ป้ายสายรถ เกมพาเดินไปชานชาลา','เดินผ่านประตูกั้นได้เลย จ่ายตอนออก','รถจอด ประตูเปิดแล้ว กด Enter ขึ้นรถ','ไม่กดอะไร ตัวคุณเดินไปนั่งเอง เดินเองก็ได้','กด R ฟังสถานีต่อไป','ถึงแล้วเดินไปประตูรถ กด Enter ลง','เปลี่ยนสายได้ในประตูกั้น จ่ายครั้งเดียวตอนออก'];
 const FARES=()=>['รถไฟฟ้า '+LN.E.fare(1)+' ถึง 47 บาท ตามจำนวนสถานี','รถไฟราง '+LN.R.fare(1)+' ถึง 20 บาท','รถไฟความเร็วสูง เริ่ม '+LN.H.fare(1)+' บาท สถานีละ 40 บาท','รถไฟฟ้าและรถไฟรางจอดทุกแผนที่ '+LN.E.S.length+' สถานี','ความเร็วสูงจอด '+LN.H.S.map(nm).join(' ')];
 const sign=()=>{try{const z=DS.here();if(!z||z.ln!==1)return;const bk=()=>sign();menu('ป้ายสายรถ',[{t:'ไปสถานีไหน เลือกแล้วพาไป',a:'to'},{t:'รถที่กำลังมา',a:'nx'},{t:'ค่าโดยสารและสถานีที่จอด',a:'fr'},{t:'วิธีนั่งรถไฟ',a:'how'},{t:'ปิดเมนู',a:'x'}],{mw:'lnsign',ent:x=>{if(!x)return;if(x.a==='to')return pickM();if(x.a==='nx')return MW.read('รถที่กำลังมา',nextL(z),'lnread',bk);if(x.a==='fr')return MW.read('ค่าโดยสาร',FARES(),'lnread',bk);if(x.a==='how')return MW.read('วิธีนั่งรถไฟ',HOW,'lnread',bk);mode='play';mn=null;tell('ปิดเมนู')}})}catch(e){bad('ป้ายสายรถ',e)}};
 /* ---------- คำบอกระหว่างทาง ---------- */
 const wh=z=>{try{if(z.ln!==2)return '';const L=LN[z.lk],q=at(L,z.tr,srv());if(!q)return '';return L.s+'ไป'+term(L,q.dir)+(q.dock?' จอดที่'+nm(L.S[q.i]):' ถึง'+nm(L.S[q.nx])+'อีก '+secT(q.left))}catch(e){return ''}};
 const AN={k:'',p:''};
 const say9=()=>{const z=DS.here();if(!z||!z.ln){AN.k='';AN.p='';return}const ms=srv();
  if(z.ln===2){const L=LN[z.lk],q=at(L,z.tr,ms);if(!q)return;if(q.dock&&q.u<O0)return;const k=L.k+z.tr+':'+q.j+(q.dock?'d':'r');if(k===AN.k)return;const first=!AN.k;AN.k=k;if(first&&q.dock&&!q.open)return;const id=L.S[q.dock?q.i:q.nx],me=TRIP.z===id?' ที่หมายของคุณ':'';if(q.dock)tell('ถึง'+nm(id)+'แล้ว'+me+(q.open?' ประตูเปิด':''));else tell('สถานีต่อไป '+nm(id)+me);return}
  const a=DS.arAt(S.x,S.y),L=a&&a.pl?LN[a.pl]:null;if(!L){AN.p='';return}const i=L.S.indexOf(z.zid),o=[];for(const d of dirs(L,i)){if(TRIP.z&&TRIP.k===L.k&&TRIP.d!==d)continue;/* เลือกที่หมายไว้แล้ว ไม่บอกรถที่ไปคนละทาง */const q=docked(L,i,d,ms);if(q&&q.u>=O0)o.push([q.k+':'+q.j,d])}const k=o.map(x=>x[0]).join('|');if(k===AN.p)return;const old=AN.p.split('|');AN.p=k;o.filter(x=>!old.includes(x[0])).forEach(x=>{const q=docked(L,i,x[1],ms);if(q&&q.open)tell('รถไป'+term(L,x[1])+'จอดแล้ว ชานชาลา '+pfN(L,x[1]))})};
 /* ---------- เสียง: รายการเหตุการณ์ของรถไฟฟ้าและความเร็วสูงให้ตัวเล่นของ trainSystem.js (เข้าสถานี ออกจากสถานี ประตูปิด) ---------- */
 const HARR=11.9,HSND=['mwharr','mwhlvo','mwhin'],hsNeed=()=>{const z=box();return z&&MW.inMw&&(z.ln===1?z.ls.includes('H'):z.lk==='H')?HSND:[]};
 const NRM={E:'รถไฟฟ้า',H:'ความเร็วสูง'},ER=150,GP=1.3,SGIN=.2;
 const box=()=>{const z=DS.here();return z&&z.ln?z:null};
 const earG=(z,L,x,row)=>{const c=S.x-z.X0,t=S.y-z.Y0,n=Math.max(x-HLF,Math.min(x+HLF,c)),dx=n-c,dy=row-t,d=Math.hypot(dx,dy),a=DS.arAt(S.x,S.y),own=!!a&&a.pl===L.k;return{d,dx,dy,lp:own?0:2600,g:d<ER?Math.pow(1-d/ER,GP)*(own?1:.4):0}};/* อยู่คนละชานชาลาหรือในโถง เสียงเบาและทึบเพราะมีผนังกั้น */
 const evs=()=>{const z=box();if(!z)return null;const ms=srv();const o=[],A=TN.ARRS,D0=TN.DCLS,EG=TN.EG,id=(a,t,k)=>'n'+a+Math.round(t/1000)+k;
  if(z.ln===2){const L=LN[z.lk];if(!NRM[L.k])return o;const q=at(L,z.tr,ms);if(!q)return o;if(L.k!=='H'&&!q.dock&&q.u<TN.LVID)o.push({id:id('i',ms-q.u*1000,L.k),r:'lvi',t:q.u,g:EG.lvi,dx:0,dy:0,lp:0});if(q.dock){const c=q.u-(L.D-O1)+D0;if(c>=0&&c<5.1)o.push({id:id('c',ms-c*1000,L.k),r:'dcl',t:c,g:EG.dcl,dx:0,dy:0,lp:0})}return o}
  z.ls.forEach(lk=>{if(!NRM[lk])return;const L=LN[lk],i=L.S.indexOf(z.zid);if(i<0)return;for(let k=0;k<L.K;k++){const q=at(L,k,ms);if(!q)continue;const put=(a,r,t,x,sd)=>{const e=earG(z,L,x,trkR(z,lk,sd));if(e.g>.004)o.push({id:id(a,ms-t*1000,lk+k),r,t,g:EG[r]*e.g,dx:e.dx,dy:e.dy,lp:e.lp})};
    const H=lk==='H',A1=H?HARR:A;/* รอบ 397: ความเร็วสูงใช้เสียงบันทึกของรถไฟความเร็วสูงเอง ไฟล์เข้าจอดหยุดสนิทที่วินาที HARR */
    if(q.dock){if(q.i!==i)continue;if(q.u<TN.DCLS&&A1+q.u<(H?12.2:16))put('a',H?'harr':'arr',A1+q.u,MID,q.dir);const c=q.u-(L.D-O1)+D0;if(c>=0&&c<5.1)put('d','dcl',c,MID,q.dir)}
    else if(q.nx===i&&q.left<=A1)put('a',H?'harr':'arr',A1-q.left,MID-q.dir*(L.dst-q.s),inSide(L,q));else if(q.i===i&&q.s<ER+HLF&&(!H||q.u<5.3))put('l',H?'hlvo':'lvo',q.u,MID+q.dir*q.s,q.dir)}});
  return o.sort((a,b)=>b.g-a.g).slice(0,4)};
 const bed=(id,F,g,pan,lp)=>{try{const U=AUD();if(!F||!(g>.003)||!U.KN.url[F]){HOOK.bedSet(id,null,0);return 0}if(!U.KN.buf[F]){if(U.knWant)U.knWant(F,1);return 0}HOOK.bedSet(id,F,g,pan||0,lp||20000,1,.4);return g}catch(e){return 0}};
 const off=()=>{if(!(Q.sg>0))return;try{HOOK.bedSet('mwln1',null,0);HOOK.bedSet('mwln2',null,0)}catch(e){}Q.sg=0};
 const panO=(dx,dy)=>{const q=Math.hypot(dx,dy);if(!(q>.5))return 0;const a=DX[S.f],b=DY[S.f],l=Math.hypot(a,b)||1,p=(dx*-(b/l)+dy*(a/l))/q*.8*Math.min(1,q/6);return Number.isFinite(p)?Math.max(-.8,Math.min(.8,p)):0};
 const clk=(g,pan,t,lp)=>{try{if(g>.02&&HOOK.envK(RA.SND.clk,{g:Math.min(1,g),pan,at:Math.max(0,t),att:.003,rel:.15,bus:'amb',lp:lp||0}))Q.ck++}catch(e){}};
 const snd=now=>{try{if(now-Q.sT<200)return;Q.sT=now;if(typeof HOOK==='undefined'||typeof HOOK.bedSet!=='function')return;const z=box();if(!z||!MW.inMw||typeof ambOn==='undefined'||!ambOn||document.hidden){Q.cE=0;return off()}const U=AUD();if(!U||!U.KN)return off();
   const ms=srv(),M=U.med?U.med():1,R=LN.R,t0=Math.max(now,Q.cE),t1=now+600;Q.cE=t1;TN.preload(U);
   if(z.ln===1?z.ls.includes('R'):z.lk==='R')['clk','rol','inn','hrl'].forEach(k=>{const F=RA.SND[k];if(U.KN.url[F]&&!U.KN.buf[F])U.knWant(F,1)});
   if(z.ln===2){const L=LN[z.lk],q=at(L,z.tr,ms);if(!q)return off();
    if(L.k==='H'){const F=TN.fileOf('hin');Q.sg=q.dock?0:bed('mwln1',F,.34*Math.min(1,q.v/40)*M,0,20000);if(q.dock)bed('mwln1',null,0);bed('mwln2',null,0);return}/* รอบ 397: เสียงในตู้ของรถไฟความเร็วสูงเอง ดังขึ้นตามความเร็ว */
    if(L.k!=='R'){const fi=q.dock?0:Math.max(0,Math.min(1,(q.u-TN.LVID+5.5)/4.5));Q.sg=bed('mwln1',TN.fileOf('in'),SGIN*Math.min(1,q.v/8)*fi*M,0,20000);bed('mwln2',null,0);return}
    const v=Math.min(1,q.v/20);Q.sg=bed('mwln1',RA.SND.inn,.3*v*M,0,5000)+bed('mwln2',RA.SND.rol,.32*v*M,0,1400);
    if(!q.dock&&q.v>.8&&t1>t0){const a0=at(L,z.tr,ms+t0-now),a1=at(L,z.tr,ms+t1-now);if(a0&&a1&&a0.j===a1.j&&a1.s>a0.s)RA.CAX.forEach(a=>{for(let j=Math.floor((a0.s-a)/RA.JL)+1;j*RA.JL+a<=a1.s;j++)clk(.45*M/(1+Math.abs(a-(S.x-z.X0-2)*.7)/8),0,(t0-now+(j*RA.JL+a-a0.s)/(a1.s-a0.s)*(t1-t0))/1000,2500)})}
    horn('c'+z.tr+':'+q.j,!q.dock&&q.u<1.5,()=>HOOK.envK(RA.SND.hrl,{g:.28*M,bus:'amb',att:.005,rel:.3,lp:1800}));return}
   bed('mwln1',null,0);if(!z.ls.includes('R')){bed('mwln2',null,0);return off()}
   const i=R.S.indexOf(z.zid);let b=null;for(let k=0;k<R.K;k++){const q=at(R,k,ms);if(!q||q.dock)continue;let x,sd;if(q.nx===i){x=MID-q.dir*(R.dst-q.s);sd=inSide(R,q)}else if(q.i===i){x=MID+q.dir*q.s;sd=q.dir}else continue;const e=earG(z,R,x,trkR(z,'R',sd)),g=e.g*Math.min(1,q.v/8);if(!b||g>b.g)b={g,e,q,x,sd,k};
    if(q.i===i)horn('s'+k+':'+q.j,q.u<1.5,()=>HOOK.sndAt(RA.SND.hrl,z.X0+Math.round(x),z.Y0+trkR(z,'R',sd),260,.7))}
   Q.sg=b?bed('mwln2',RA.SND.rol,.7*b.g*M,panO(b.e.dx,b.e.dy),b.e.lp||20000):(bed('mwln2',null,0),0);
   if(b&&b.e.d<60&&b.q.v>.8&&t1>t0){const a0=at(R,b.k,ms+t0-now),a1=at(R,b.k,ms+t1-now);if(a0&&a1&&a0.j===a1.j&&!a0.dock&&!a1.dock){const X=q=>q.nx===i?MID-q.dir*(R.dst-q.s):MID+q.dir*q.s;RA.crossings(X(a0)+b.q.dir*HLF,X(a1)+b.q.dir*HLF,b.q.dir).forEach(c=>{const dx=c[0]-(S.x-z.X0),dy=trkR(z,'R',b.sd)-(S.y-z.Y0),d=Math.hypot(dx,dy);if(d<60)clk(RA.ckG(d,b.q.v)*M*(b.e.lp?.4:1),panO(dx,dy),(t0-now+c[1]*(t1-t0))/1000,b.e.lp)})}}}catch(e){bad('เสียงรถไฟ',e)}};
 const horn=(k,on,f)=>{if(!on||Q.hn[k])return;const n=Object.keys(Q.hn);if(n.length>40)n.slice(0,20).forEach(a=>{delete Q.hn[a]});Q.hn[k]=1;setTimeout(()=>{delete Q.hn[k]},20000);try{f()}catch(e){}};
 /* ประตูตู้เปิด: รถไฟฟ้ากับความเร็วสูง ได้ยินจากประตูที่ใกล้ตัวสุด */
 const doors=ms=>{const z=box();if(!z)return;const one=(L,k,near9)=>{const q=at(L,k,ms);if(!q)return;const a=L.k+k,o=q.open?1:0,p=Q.op[a];Q.op[a]=o;if(p===undefined||p===o||!o)return;try{near9(q)}catch(e){}};
  if(z.ln===2){if(NRM[z.lk])one(LN[z.lk],z.tr,()=>fx(TN.SND.dop));return}z.ls.forEach(lk=>{if(!NRM[lk])return;const L=LN[lk],i=L.S.indexOf(z.zid);for(let k=0;k<L.K;k++)one(L,k,q=>{if(q.i!==i)return;const x=z.X0+dorX(q.dir,Math.abs(S.x-z.X0-dorX(q.dir,1))<=Math.abs(S.x-z.X0-dorX(q.dir,2))?1:2),y=z.Y0+platR(z,lk,q.dir);if(Math.hypot(S.x-x,S.y-y)<=60)AUS().fxAt(TN.SND.dop,x,y,60,.6)})})};
 const step=()=>{try{side()}catch(e){bad('ประตูกั้น',e)}};step.ear=0;
 const stepS=()=>{if(Q.sg>0){Q.sT=0;snd(Date.now())}};
 const stepPut=()=>{let f=0;const L=HOOK.stepAu=Array.isArray(HOOK.stepAu)?HOOK.stepAu:[];[step,stepS].forEach(a=>{if(!L.includes(a)){L.push(a);f++}});return f},stepOk=()=>Array.isArray(HOOK.stepAu)&&HOOK.stepAu.includes(step)&&HOOK.stepAu.includes(stepS);
 /* ---------- ชุดอาคารทางลงสถานี ให้ผู้บงการวางเพิ่มเองด้วย F6 วางชุดอาคาร (กฎเหล็กข้อ 54) ลงแล้วไปสถานีของแผนที่นั้น ---------- */
 MW.kit('kstn',{n:'ทางลงสถานีรถไฟ',cat:'ขนส่ง',M:['WWWWWWW','WfffffW','WfffffW','WWfffWW'],L:{W:['BLDG','ชนผนัง{n}','store_wall'],f:['FLOOR','{n}','m8til',{ind:1}]},P:[[3,1,'บันได{n} (กด Enter ลงบันได)','mwlnu']]});
 /* ---------- คู่มือและข่าว ---------- */
 const H390='รอบ 390: รถไฟฟ้า รถไฟความเร็วสูง และรถไฟราง ไปได้ทุกแผนที่',TT390='รถไฟไปทุกแผนที่';
 const GD390=['ทุกแผนที่ของโลกปัจจุบันมีสถานีรถไฟใต้ดิน กด M หมวดการเดินทาง เลือก บันไดลงสถานี','ลงบันไดแล้วกด Enter ที่ป้ายสายรถ เลือกที่หมาย เกมพาเดินไปชานชาลาให้','รถไฟฟ้าและรถไฟรางจอดทุกแผนที่ รถไฟความเร็วสูงจอดเมืองละหนึ่งแห่ง ถึงไวกว่า','เดินผ่านประตูกั้นได้เลย ไม่ต้องซื้อตั๋วก่อน จ่ายเงินสดตอนเดินออก','รถมาจอดจริง ประตูเปิดแล้วกด Enter ขึ้นรถ ไม่กดอะไร ตัวคุณเดินไปนั่งเบาะว่างเอง','นั่งและลุกเองใช้ปุ่มนั่งลงหรือลุกขึ้น คอมพิวเตอร์กด Z','กด R ฟังว่ารถไปไหนและอีกกี่วินาทีถึงสถานีต่อไป','รถจอดทุกสถานีของสาย ลงสถานีไหนก็ได้ตอนประตูเปิด เดินไปประตูรถแล้วกด Enter','เปลี่ยนสายได้โดยไม่ต้องออกจากประตูกั้น จ่ายรวมครั้งเดียว','รถไฟฟ้า 17 ถึง 47 บาท รถไฟราง 5 ถึง 20 บาท ความเร็วสูงเริ่ม 80 บาท','ไม่ได้นั่งรถแล้วเดินออกมา ไม่คิดเงิน','ออกจากเกมตอนอยู่บนรถ กลับมาก็ยังอยู่บนรถ ลงได้ที่สถานีถัดไป','งานขนของและส่งพัสดุด้วยรถยนต์ ข้ามแผนที่ได้เพิ่มแผนที่ละหนึ่งเท่า เช่น 400 800 1,200 บาท'];
 const NB390=['ทุกแผนที่ในโลกปัจจุบันมีสถานีรถไฟแล้ว รวมเมืองหลวงทั้ง 10 ย่าน ทางหลวง และเมืองใหม่ กด M หมวดการเดินทาง เลือก บันไดลงสถานี','ที่ป้ายสายรถ เลือกที่หมายแล้วเกมพาเดินไปชานชาลา รถมาจอดจริง ขึ้นไปนั่ง แล้วลงสถานีไหนก็ได้','รถไฟฟ้า 17 ถึง 47 บาท รถไฟราง 5 ถึง 20 บาท รถไฟความเร็วสูงเริ่ม 80 บาท จ่ายตอนเดินออกประตูกั้น','งานส่งของไปไกลได้เงินมากขึ้น ข้ามหนึ่งแผนที่ได้เพิ่มหนึ่งเท่า งาน 400 บาทเป็น 800 แล้วเป็น 1,200 1,600 และ 2,000 บาท'];
 const gOpen=()=>{try{menu('คู่มือ '+TT390,GD390.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'guide390',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}if(x)tell(x.t,1)}})}catch(e){bad('คู่มือรถไฟ',e)}};
 const nPut=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.length)return 0;if(NEWS.some(n=>n&&n.gd==='r390'))return 0;newsFix();NEWS.push({id:Math.max(0,...NEWS.filter(n=>n&&Number.isFinite(n.id)).map(n=>n.id))+10,d:'2027-01-02',c:[C_MAP],gd:'r390',h:H390,b:NB390.slice()});newsFix();return 1}catch(e){bad('ข่าวรอบ 390',e);return 0}};
 const gPut=()=>{let f=0;try{const O=window.__GOPEN=window.__GOPEN||{};if(O.r390!==gOpen){O.r390=gOpen;f++}const G=window.__GDX;if(Array.isArray(G)){const e=G.find(x=>x&&x[0]===TT390);if(!e){G.push([TT390,GD390.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD390.length){e[1]=GD390.slice();f++}}}catch(e){}return f};
 const gOk=()=>{try{const G=window.__GDX;return !!window.__GOPEN&&window.__GOPEN.r390===gOpen&&(!Array.isArray(G)||G.some(x=>x&&x[0]===TT390))}catch(e){return false}};
 /* ---------- จุดกด Enter และข้อทดสอบตัวเอง ---------- */
 const HND={mwlnu:enter,mwlnx:leave,mwlns:sign,mwlnb:board,mwlnd:getOff,mwlnt:()=>tell(LF()&&LF().L.sit?zT('กด Z ลุก','แตะปุ่ม นั่งลงหรือลุกขึ้น'):zT('กด Z นั่ง','แตะปุ่ม นั่งลงหรือลุกขึ้น'),1)/* กฎเหล็กข้อ 64: นั่งลุกใช้ปุ่ม Z ปุ่มเดียว Enter แค่บอก */},DO={mwlnu:'ลงบันไดไปสถานีรถไฟ',mwlnx:'ขึ้นบันไดไปถนน',mwlns:'เลือกที่หมายและฟังเวลารถ',mwlnb:'ขึ้นรถเมื่อประตูเปิด',mwlnd:'ลงรถเมื่อประตูเปิด',mwlnt:'ฟังวิธีนั่ง'};
 const ALLT=()=>[H390,TT390,...NB390,...GD390,...HOW,...FARES(),...LN.E.S.map(nm),...Object.values(DO)];
 const missing=()=>cities().filter(id=>!LN.E.S.includes(id)||!LN.R.S.includes(id)||!SZ.get(id)||!UPT.get(id));
 const upBad=()=>{const o=[];UPT.forEach((w,id)=>{const c=CP.zones&&CP.zones.get&&CP.zones.get(id);if(c&&!c.g)return;const t=id==='mw1'?W1.tileL(w.x-W1.X0,w.y-W1.Y0):(z=>z?z.G[(w.y-z.Y0)*z.NW+w.x-z.X0]:-1)(DS.ZM[id]);if(!WK[t]||t===T.ROAD||t===T.CROSS)o.push(id)});return o};
 const selfT=()=>{const F=[],C=(c,w)=>{if(!c)F.push(w)};try{const m=missing();C(!m.length,'แผนที่ไม่มีสถานี '+m.join(' '));C(!upBad().length,'บันไดลงสถานีไม่อยู่บนที่เดินได้ '+upBad().join(' '));C(['mwlnu','mwlnx','mwlns','mwlnb','mwlnd','mwlnt'].every(k=>MW.one381&&MW.one381[k]===1),'คนแน่นแล้วกดประตูรถไม่ถึงในครั้งเดียว');
   LK9.forEach(k=>{const L=LN[k];C(L.S.length>=2,L.n+'มีสถานีไม่ถึง 2');if(L.S.length<2)return;const C9=cyc(L);let pv=null;for(let t=0;t<C9*1000;t+=1000){const q=at(L,0,t);if(!q||!Number.isFinite(q.s)||q.i<0||q.i>=L.S.length||q.nx<0||q.nx>=L.S.length||(pv&&q.i!==pv.i&&q.i!==pv.nx)){F.push(L.n+' ตำแหน่งขบวนกระโดดที่วินาที '+t/1000);break}pv=q}
    L.S.forEach((id,i)=>dirs(L,i).forEach(d=>{const w=wait(L,i,d,0);if(!(w>0&&w<=C9/L.K+1))F.push(L.n+' รอรถที่'+nm(id)+'นานผิด '+w)}));C(L.fare(1)>0&&L.fare(40)<=535&&L.fare(3)>=L.fare(2),'ค่าโดยสาร'+L.n+'ผิด')});
   const R0=q=>q[0]+'-'+q[2]+'x'+q[1]+'-'+q[3];all().forEach(z=>{const q=zRow(z.id);Z.forEach(b=>{if(b.id===z.id||!Array.isArray(b.r)||!q)return;if(!(b.r[2]<q.r[0]||b.r[0]>q.r[2]||b.r[3]<q.r[1]||b.r[1]>q.r[3]))F.push('เขต '+z.id+' ทับ '+b.id+' '+R0(b.r))});z.PT.forEach(w=>{if(!WK[z.G[(w.y-z.Y0)*z.NW+w.x-z.X0]])F.push('จุดไม่อยู่บนที่เดินได้ '+w.n)})});
   SZ.forEach(z=>{const r=DS.bfs(z,z.arr[1]*z.NW+z.arr[0],()=>false,0);if(r.seen!==z.walk)F.push(z.sn+' มีที่เดินไม่ถึง')});
   C(MW.npcOk(HND,DO),'จุดของสถานีไม่ได้ลงทะเบียน');ALLT().forEach(t=>{if(MW.txtBad(t))F.push('ข้อความเสีย '+String(t).slice(0,30))})}catch(e){F.push('ตัวตรวจพัง '+e.message)}return F};
 const tick=now=>{try{if(now-Q.tT>=2000){Q.tT=now;sync()}if(!MW.inMw)return;side();auto(now);say9();doors(srv());if(!EAR.on)snd(now)}catch(e){bad('ลูปรถไฟ',e)}};
 MW.reg('line',{LN,LK9,ORD,HST,CZ,SZ,UPT,USE,PAY,TRIP,AS,AN,Q,O0,O1,SEAT,DOR,MID,HLF,nm,cities,listOf,sync,at,docked,wait,dirs,term,pfN,platR,dorX,evs,snd,wh,goDown:enter,goUp:leave/* ชื่อ enter กับ leave เป็นช่องของแกนกลาง ห้ามใช้ */,board,getOff,seat,seatAt,sign,pickM,lineM,plansOf,planT,hsNeed,HSND,lead,nextL,side,missing,upBad,find,selfT,zPut,zOk,auPut,auOk,ptPut,ptOk,gateIn,gateOut,HOW,FARES,GD390,ALLT,HND,DO,cyc,
  init:()=>{MW.npcPut(HND,DO);stepPut();load()},start:()=>{sync();gPut();(MW.SNDQ=Array.isArray(MW.SNDQ)?MW.SNDQ:[]).push(hsNeed);setTimeout(()=>{gPut();nPut();auPut()},3500)},tick,ear:now=>snd(now),leave:()=>{off();AS.on=0},dgh:is=>{selfT().slice(0,8).forEach(w=>is.push('โลกปัจจุบัน รถไฟทุกแผนที่: '+w))}});
 const G9=(i,w,o,f,x)=>MW.rule(i,w,o,f,Object.assign({sys:'line'},x||{}));
 G9('ln_all','ทุกแผนที่ที่รถขับได้มีสถานีรถไฟ (กฎเหล็กข้อ 65)',()=>!MW.started||!missing().length,()=>{Q.sig='';sync()},{g:5000});
 G9('ln_zone','สถานีและตู้โดยสารอยู่ในตารางเขตครบ',()=>!MW.started||zOk(),()=>{zPut()},{g:1500});
 G9('ln_pt','บันไดลงสถานี ป้าย ประตูรถ และเบาะอยู่ครบ',()=>!MW.started||ptOk(),()=>{ptPut()},{g:1500});
 G9('ln_up','บันไดลงสถานีอยู่บนทางเท้าหรือที่เดินได้',()=>!MW.started||!upBad().length,()=>{upBad().forEach(id=>{const p=find(id,[300,300],280),w=UPT.get(id);if(p&&w){w.x=p[0];w.y=p[1]}})},{g:3000});
 G9('ln_npc','จุดของสถานีกด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 G9('ln_au','สถานีและตู้โดยสารมีเสียงบรรยากาศและพื้น',()=>!MW.started||auOk(),()=>{auPut()},{g:6000});
 G9('ln_step','ประตูกั้นรู้ทุกก้าวที่เดินผ่าน',stepOk,()=>{stepPut()});
 G9('ln_pay','ค่าโดยสารที่จดไว้ถูกต้อง',()=>Number.isInteger(PAY.due)&&PAY.due>=0&&PAY.due<=5000,()=>{PAY.due=0;keep()});
 G9('ln_hs','เสียงจริงของรถไฟความเร็วสูงครบ 3 ไฟล์',()=>{const U=AUD();return !MW.started||Array.isArray(MW.SNDQ)&&MW.SNDQ.includes(hsNeed)&&(!U||!U.KN||!U.KN.url.r_mwrarr_1||HSND.every(g=>!!U.KN.url['r_'+g+'_1']))},()=>{const Q9=MW.SNDQ=Array.isArray(MW.SNDQ)?MW.SNDQ:[];if(!Q9.includes(hsNeed))Q9.push(hsNeed)},{g:2500});
 G9('ln_snd','เสียงรถไฟไม่ค้างเมื่อออกจากสถานี',()=>!(Q.sg>0)||!!box()||!!EAR.on,()=>{off()},{g:2500,e:1});
 G9('ln_guide','คู่มือรถไฟเปิดได้',gOk,()=>{gPut()});
 G9('ln_news','ข่าวรอบ 390 มีหนึ่งข่าว',()=>{try{return NEWS.filter(n=>n&&n.gd==='r390').length===1}catch(e){return true}},()=>{nPut()},{g:8000});
})()}catch(e){console.error('R390 line',e);try{bugLog('รอบ 390','รถไฟทุกแผนที่ตั้งไม่สำเร็จ '+e);if(window.__MW)window.__MW.er('line','ตั้งไฟล์',e)}catch(x){}}
