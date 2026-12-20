/* ===== รอบ 257 ไฟล์ src/modern/systems/farmSystem.js สวนผักชุมชนบนเกาะเมืองอยุธยา (ผู้บงการสั่ง 20 ธ.ค. 2569 17:18 ถึง 17:23 "เอาของจากเกมต้นแบบที่จับต้องได้มาเยอะๆ ให้คุ้ม" และ "เอาโค้ดมาด้วย")
   แนวทางจากเกมต้นแบบรอบ 235: ไร่ผักที่ต้องดูแลเอง บัวรดน้ำที่มีน้ำจำกัดต้องเติม ปุ๋ยสองชนิด ใบสั่งซื้อผลผลิตประจำวัน และแผงรับซื้อ
   ทีมผู้สร้างเกมต้นแบบอนุญาตให้ใช้โค้ดแล้ว (ผู้บงการแจ้ง 17:23) แต่ส่วนที่คำนวณผลของเกมต้นแบบอยู่บนเครื่องแม่ข่ายของเขา โค้ดหน้าจอของเขาใช้กับเกมเราตรงๆ ไม่ได้ จึงเขียนบนระบบเดิมของโลกปัจจุบันทั้งหมด
   ผังและจุดอยู่ในตัวสร้างเมือง (districtSystem.js ตาราง ISLE.FARM) ข้อมูลจริงและแหล่งอยู่ใน docs/rules/modern-world-add-r257.md
   1 แปลงผักคนละ 10 แปลง (ของใครของมัน ไม่เสียค่าเช่า) ผัก 9 ชนิด เมล็ด 1 ซองหยอดได้ 3 แปลง
   2 ผักโตตามวันของนาฬิกาโลกปัจจุบัน (1 ชั่วโมงจริง = 1 วัน) ผักไม่ตาย รดน้ำนับได้ทุก 3 วัน รดครบได้ผลผลิตเต็ม ไม่รดเลยได้ครึ่งเดียว ปุ๋ยสองชนิดใส่ได้อย่างละครั้งต่อการปลูก
   3 บัวรดน้ำ 8 ลิตร เติมเต็มรดได้ 2 แปลง เติมน้ำได้ฟรีที่ก๊อกน้ำในสวน
   4 แผงรับซื้อผักในตลาดเจ้าพรหม จ่ายเท่าราคาต่ำสุดของช่วงราคาตลาดค้าส่ง ใบสั่งซื้อจากร้านอาหารวันละ 3 ใบ จ่ายเพิ่มร้อยละ 30
   ช่องเซฟใหม่ (ค่าเริ่มต้น 0 เซฟเก่าใช้ได้): fp0 ถึง fp9 ft0 ถึง ft9 fw0 ถึง fw9 fcn fod fom fhv fkg fen
   รอบ 259 (ผู้บงการสั่ง 20 ธ.ค. 2569 19:59 "ทำไมไม่ให้มันทำได้ทุกเมือง"): สวนผักชุมชนครบ 4 ย่าน (เกาะเมือง รื่นรมย์ แสงตะวัน สถานีรถไฟอยุธยา) แห่งละ 10 แปลง แปลงของแต่ละแห่งแยกกัน
   ช่องเซฟเพิ่ม fp10 ถึง fp39 ft10 ถึง ft39 fw10 ถึง fw39 (สวนที่ g ใช้ช่อง g x 10 ถึง g x 10 + 9 เกาะเมืองคงช่องเดิม) บัว ใบสั่งซื้อ และยอดสะสมใช้ร่วมกันทุกแห่ง
   ผังทุกแห่งคัดลอกจากผังเกาะเมือง (W1.FLAY ใน worldSystem.js) แผงเมล็ดพันธุ์และแผงรับซื้อของสวนใหม่อยู่ข้างทางเข้าสวน ของเกาะเมืองยังอยู่ในตลาดเจ้าพรหม ===== */
try{(()=>{const MW=window.__MW;if(!MW)throw new Error('ไม่มีแกนกลางโลกปัจจุบัน');
 const DS=MW.sys.dist,IS=DS&&DS.ISLE,FG=IS&&IS.FARM;if(!IS||!DS.ZM||!DS.ZM.mw4||!FG)throw new Error('ไม่มีผังสวนผักบนเกาะเมือง');
 const Z4=DS.ZM.mw4,CPP=IS.CPP||[];
 const W1=MW.sys.world;if(!W1||!W1.FARM1||!DS.FARM2||!DS.FARM3||!DS.ZM.mw2||!DS.ZM.mw3)throw new Error('ไม่มีผังสวนผักครบทุกย่าน');
 /* รอบ 259: สวนทุกแห่ง g ลำดับสวน (เลขนี้กำหนดช่องเซฟ ห้ามสลับ) n ชื่อ loc ที่ตั้ง sw ที่ตั้งแผงเมล็ดพันธุ์และแผงรับซื้อของสวนนั้น X0 Y0 มุมของเขต */
 const GDN=[[FG,'mw4','สวนผักชุมชนเกาะเมือง','ฝั่งใต้ของถนนโรจนะ บนเกาะเมืองอยุธยา','ในตลาดเจ้าพรหม'],[W1.FARM1,'mw1'],[DS.FARM2,'mw2'],[DS.FARM3,'mw3']].map((a,g)=>{const F=a[0],n=a[2]||F.n,z=a[1]==='mw1'?W1:DS.ZM[a[1]];
  return {g,F,z:a[1],n,loc:a[3]||F.loc,sw:a[4]||'ข้างทางเข้า'+n,X0:z.X0,Y0:z.Y0}});
 const STM=()=>MW.sys.state&&MW.sys.state.ST,EC=()=>MW.sys.econ,AUS=()=>MW.sys.audio,MKS=()=>MW.sys.market;
 const FL={err:0,lk:0,buy:0,sell:0,pl:0,wt:0,fz:0,hv:0,cl:0,ord:0,fill:0,deny:0,x:0,tT:0,nw:0,ms:-1,pre:[]};
 const bad=(w,e)=>{FL.err++;MW.er('farm',w,e)};
 const tell=(t,i)=>MW.tell(t,i);
 const srv=()=>{try{const v=+MW.sys.time.sNow();if(Number.isFinite(v)&&v>1e12)return v}catch(e){}return Date.now()};
 const ST=()=>{const s=STM();return s&&s.has()?s:null};
 const fx=(g,dl)=>{try{const A9=AUS();return A9&&A9.fx?A9.fx(g,dl||0):false}catch(e){return false}};
 const cashTxt=()=>{try{const t=EC().cashTxt();return t?' เหลือ'+t:''}catch(e){return ''}};
 const busy=()=>{try{const C9=MW.sys.car;if(C9&&C9.on&&C9.on())return 'คุณนั่งอยู่ในรถยนต์ ลงจากรถก่อน';const B9=MW.sys.bike;if(B9&&B9.on&&B9.on())return 'คุณขี่รถมอเตอร์ไซค์อยู่ จอดและลงจากรถก่อน';const R9=MW.sys.rail;if(R9&&R9.on&&R9.on())return 'คุณนั่งรถไฟอยู่'}catch(e){}return ''};
 const locked=()=>{if(Date.now()<FL.lk){tell('รอสักครู่ ขั้นตอนก่อนหน้ายังไม่เสร็จ',1);return true}return false};
 const shut=()=>{try{mode='play';mn=null}catch(e){}};
 /* ---------- ข้อมูล (แหล่งอยู่ใน docs/rules/modern-world-add-r257.md) ----------
    ผัก: รหัสย่อ ชื่อ วันเก็บเกี่ยวนับจากวันหยอดเมล็ด ผลผลิตเต็มต่อแปลง (กิโลกรัม ค่าตั้งของเกม แปลงละราว 2 ตารางเมตร) ราคารับซื้อต่อกิโลกรัม (บาท) */
 const NP=10,MOIST=3,PKT=3,SEEDP=35,OPCT=30,NG=GDN.length,NS=NG*NP;/* รอบ 259: NS จำนวนแปลงทั้งหมดของผู้เล่นหนึ่งคน */
 const CR=[['mg','ผักบุ้งจีน',25,3,20],['cs','กวางตุ้ง',30,3,16],['lt','ผักกาดหอม',30,2,45],['so','ต้นหอม',30,3,40],['kl','คะน้า',45,3,10],
  ['co','ผักชี',45,2,60],['cu','แตงกวา',50,4,25],['yb','ถั่วฝักยาว',50,3,20],['cb','กะหล่ำปลี',60,5,10]].map((a,i)=>({i,k:a[0],n:a[1],d:a[2],y:a[3],p:a[4],s:'zgs'+a[0],o:'zgp'+a[0]}));
 const FZ=[{b:1,id:'zgfw',n:'ปุ๋ยมูลไส้เดือน',p:59,u:4,pc:15},{b:2,id:'zgfc',n:'ปุ๋ยเคมีสูตร 16-16-16',p:109,u:10,pc:25}];
 const CAN={id:'zgcan',n:'บัวรดน้ำพลาสติก 8 ลิตร',p:95,cap:2};
 const AG={n:'แผงเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำ',o:6,c:17,who:'แม่ค้า',pol:'ค่ะ'},BY={n:'แผงรับซื้อผักจากสวน',o:5,c:12,who:'พ่อค้า',pol:'ครับ'};
 const SHOPS=['ร้านข้าวแกง','ร้านก๋วยเตี๋ยว','ร้านอาหารตามสั่ง','ร้านส้มตำ','ร้านสลัด'];
 const ITEMS=()=>{const o={};CR.forEach(c=>{o[c.s]={n:'เมล็ดพันธุ์'+c.n,u:'ชุดหยอด',mx:30};o[c.o]={n:c.n+'จากสวน',u:'กิโลกรัม',mx:60}});FZ.forEach(f=>{o[f.id]={n:f.n,u:'ส่วน',mx:40}});o[CAN.id]={n:CAN.n,u:'ใบ',mx:1};return o};
 const MINE=Object.keys(ITEMS());
 /* ลงทะเบียนของในกระเป๋าของร่าง (ชื่อ ลักษณนาม จำนวนสูงสุด) ตัวซ่อมเรียกซ้ำได้ */
 const regItems=()=>{let f=0;try{const s=STM();if(!s||!s.MWI)return 0;const o=ITEMS();MINE.forEach(k=>{const a=s.MWI[k],b=o[k];if(!a||a.n!==b.n||a.u!==b.u||a.mx!==b.mx){s.MWI[k]=b;f++}})}catch(e){bad('ลงทะเบียนของในกระเป๋า',e)}return f};
 const itemsOk=()=>{try{const s=STM();if(!s||!s.MWI)return false;const o=ITEMS();return MINE.every(k=>{const a=s.MWI[k];return !!a&&a.n===o[k].n&&a.u===o[k].u&&a.mx===o[k].mx})}catch(e){return false}};
 try{const s=STM();if(s&&s.MWI)FL.pre=MINE.filter(k=>!!s.MWI[k])}catch(e){}/* รหัสที่มีอยู่ก่อนแล้วคือรหัสชน ตัวตรวจฟ้อง */
 regItems();
 /* ---------- แปลงผัก: fpN = ชนิดผัก (1 ถึง 9 ศูนย์คือว่าง) + 16 x ปุ๋ย (บิต) + 64 x ครั้งที่รดน้ำ / ftN เวลาหยอดเมล็ด / fwN เวลารดน้ำครั้งล่าสุดที่นับ (เวลาเซิร์ฟเวอร์) ---------- */
 const DAYR=()=>{let r=24;try{const t=MW.sys.time;if(t&&+t.RATE>0)r=+t.RATE}catch(e){}return 86400000/r};/* เวลาจริงต่อหนึ่งวันของนาฬิกาโลกปัจจุบัน */
 const num=k=>{try{const s=ST();const v=s?s.get(k):0;return Number.isFinite(v)?v:0}catch(e){return 0}};
 const cOf=v=>CR[(v&15)-1]||null,fOf=v=>(v>>4)&3,wOf=v=>v>>6,pk=(i,f,w)=>(i+1)+16*f+64*w;
 const needOf=c=>Math.ceil(c.d/MOIST);
 const yOf=(c,f,w)=>Math.max(1,Math.round(c.y*(.5+.5*Math.min(1,w/needOf(c)))*(1+(f&1?FZ[0].pc/100:0)+(f&2?FZ[1].pc/100:0))));
 const plot=(k,now)=>{const v=num('fp'+k),c=cOf(v);if(!c)return null;const D=DAYR(),t0=num('ft'+k),wl=num('fw'+k),age=Math.max(0,(now-t0)/D),need=needOf(c),w=Math.min(wOf(v),need),f=fOf(v);
  return {k,c,v,t0,wl,age,left:Math.max(0,c.d-age),ready:age>=c.d,need,w,f,moist:wl>0?Math.max(0,wl+MOIST*D-now)/D:0,yld:yOf(c,f,w)}};
 const stage=p=>{if(p.ready)return 'พร้อมเก็บผลผลิต';const r=p.age/p.c.d;return r<.1?'เพิ่งหยอดเมล็ด รอต้นงอก':r<.4?'เป็นต้นกล้า':r<.8?'กำลังโต':'ใกล้เก็บผลผลิต'};
 const dTxt=d=>{if(!(d>0))return '0 ชั่วโมง';if(d>=1){const n=Math.floor(d),h=Math.floor((d-n)*24);return n+' วัน'+(h?' '+h+' ชั่วโมง':'')}return Math.max(1,Math.ceil(d*24))+' ชั่วโมง'};
 const fzTxt=f=>FZ.filter(z=>f&z.b).map(z=>z.n).join(' และ ');
 const pLine=(k,now)=>{const p=plot(k,now);if(!p)return 'แปลงที่ '+(k%NP+1)+' ว่าง';
  return 'แปลงที่ '+(k%NP+1)+' '+p.c.n+' อายุ '+Math.floor(p.age)+' วัน '+stage(p)+(p.ready?' ได้ราว '+p.yld+' กิโลกรัม':' อีก '+dTxt(p.left)+' เก็บได้')+' รดน้ำแล้ว '+p.w+' จาก '+p.need+' ครั้ง'+(p.f?' ใส่'+fzTxt(p.f)+'แล้ว':' ยังไม่ใส่ปุ๋ย')};
 /* รอบ 259: สถานะแปลงของสวนที่ g ทุกแปลง แล้วสรุปสวนแห่งอื่นที่มีผักของผู้เล่น */
 const allTxt=g=>{const d=GDN[g]||GDN[0],now=srv(),L=[],r=[];for(let k=0;k<NP;k++){const s=d.g*NP+k;L.push(pLine(s,now));const p=plot(s,now);if(p&&p.ready)r.push(k+1)}
  const o=GDN.filter(x=>x!==d).map(x=>{let n=0,m=0;for(let k=0;k<NP;k++){const p=plot(x.g*NP+k,now);if(p){n++;if(p.ready)m++}}return n?x.n+' ปลูกอยู่ '+n+' แปลง'+(m?' พร้อมเก็บผลผลิต '+m+' แปลง':''):''}).filter(t=>!!t);
  return 'แปลงผักของคุณใน'+d.n+' '+L.join(' / ')+(r.length?' / แปลงที่พร้อมเก็บผลผลิต '+r.join(' '):'')+' / '+(o.length?'สวนแห่งอื่น '+o.join(' / '):'สวนแห่งอื่นยังไม่มีผักของคุณ')};
 const bagOf=()=>{const s=ST();return (s&&s.get('bag'))||{}};
 const hasCan=()=>(bagOf()[CAN.id]|0)>0;
 const canTxt=()=>hasCan()?'น้ำในบัวพอรดอีก '+num('fcn')+' แปลง':'คุณยังไม่มีบัวรดน้ำ';
 const HOW=['สวนผักชุมชนมี '+NG+' แห่ง ทุกคนได้แปลงผักของตัวเองแห่งละ '+NP+' แปลง ไม่เสียค่าเช่า ผักของแต่ละแห่งแยกกัน ดูแลแปลงของสวนไหนต้องไปที่สวนนั้น'].concat(GDN.map(d=>d.n+' อยู่'+d.loc),[
  'ซื้อเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำที่'+AG.n+' มีข้างทางเข้าสวนผักทุกแห่ง ยกเว้นสวนบนเกาะเมืองอยุธยาที่แผงอยู่ในตลาดเจ้าพรหม เมล็ด 1 ซองราคา '+SEEDP+' บาท หยอดได้ '+PKT+' แปลง',
  'ยืนที่แปลงแล้วกด Enter หยอดเมล็ด ผักโตตามวันของนาฬิกาโลกปัจจุบัน 1 วันเท่ากับ 1 ชั่วโมงตามเวลาจริง ผักในสวนนี้ไม่ตาย',
  'เติมน้ำใส่บัวที่ก๊อกน้ำในสวน บัว 1 ใบรดได้ 2 แปลง รดแล้วดินชุ่มอยู่ '+MOIST+' วัน รดครบทุกรอบได้ผลผลิตเต็ม ไม่รดเลยได้ครึ่งเดียว',
  FZ.map(z=>z.n+' ถุงละ 1 กิโลกรัม ราคา '+z.p+' บาท ใส่ได้ '+z.u+' แปลง เพิ่มผลผลิตร้อยละ '+z.pc).join(' / ')+' ใส่ได้อย่างละครั้งต่อการปลูก',
  'ผักโตเต็มที่แล้วกด Enter ที่แปลงเพื่อเก็บผลผลิต แล้วนำไปขายที่'+BY.n+' ซึ่งตั้งอยู่ใกล้'+AG.n+'ทุกแห่ง เปิด '+BY.o+' ถึง '+BY.c+' นาฬิกา']);
 const CTXT=()=>'ผักที่ปลูกได้ '+CR.map(c=>c.n+' '+c.d+' วัน ผลผลิตเต็มราว '+c.y+' กิโลกรัม รับซื้อกิโลกรัมละ '+c.p+' บาท').join(' / ');
 /* ---------- ที่ตั้ง ---------- */
 /* รอบ 259: จุดของสวนทุกแห่ง (จุดของย่านรื่นรมย์อยู่ในรายการจุดของ worldSystem.js ย่านอื่นอยู่ในรายการของตัวสร้างเมือง) เขตที่ยืนอยู่ดูจากตำแหน่งจริงทุกครั้ง */
 const FNPC={mwfpl:1,mwftp:1,mwfsg:1,mwfag:1,mwfby:1};
 const FPT=(()=>{try{return DS.PTL.concat(W1.PT||[]).filter(w=>!!w&&!!FNPC[w.npc])}catch(e){return []}})();
 const zid=()=>{try{const z=MW.zone(S.x,S.y);return z&&z.id?z.id:''}catch(e){return ''}};
 const gHere=()=>{try{if(!MW.inMw)return null;const id=zid();return GDN.find(d=>d.z===id)||null}catch(e){return null}};
 const gOfS=k=>GDN[Math.floor(k/NP)]||null;
 const SW=()=>{const d=gHere();return d?d.sw:'ข้างทางเข้าสวนผักชุมชน หรือในตลาดเจ้าพรหมบนเกาะเมืองอยุธยา'};
 const ptOf=(npc,sk)=>FPT.find(q=>q.npc===npc&&(sk==null||q.sk===sk))||null;
 const near=npc=>{const d=gHere();if(!d)return null;let b=null,bd=1e9;FPT.forEach(q=>{if(q.npc!==npc||q.z!==d.z)return;const m=Math.hypot(S.x-q.x,S.y-q.y);if(m<bd){bd=m;b=q}});return b};
 const at=(w,r)=>{try{if(!w||!MW.inMw||zid()!==w.z)return false;return Math.hypot(S.x-w.x,S.y-w.y)<=(r||2.6)}catch(e){return false}};
 const walkAny=w=>{try{if(w.z===W1.ZID){const l=w.x-W1.X0,t=w.y-W1.Y0;return l>=0&&t>=0&&l<W1.N&&t<W1.N&&!!W1.WK[W1.G[t*W1.N+l]]}return DS.walkAt(w.x,w.y)}catch(e){return false}};
 const MWS={fgpl:()=>ptOf('mwfpl',FL.ms),fgcl:()=>ptOf('mwfpl',FL.ms),fgag:()=>near('mwfag'),fgby:()=>near('mwfby')};
 const menuNear=()=>{try{const f=MWS[mn.mw];return !f||at(f(),5)}catch(e){return true}};
 const sndNeed=()=>{try{const d=gHere();if(!d)return [];const g=d.F.G,X=S.x-d.X0,Y=S.y-d.Y0,o=[];
   if(X>=g[0]-25&&X<=g[2]+25&&Y>=g[1]-25&&Y<=g[3]+25)o.push('mwwater','mwtapf','mwsack','mwbag','mwmkcut','mwleaf');
   if(Math.hypot(X-d.F.AG[0],Y-d.F.AG[1])<=35||Math.hypot(X-d.F.BY[0],Y-d.F.BY[1])<=35)o.push('mwbag','mwsack','mwbill','mwcoin');return o}catch(e){return []}};
 /* ---------- ธุรกรรม: ทุกอย่างผ่าน ST.tx ทำไม่สำเร็จ = เหมือนไม่เคยกด ---------- */
 const bagRoom=(st,bg,id,add,mx)=>{const M=MKS(),KM=Math.min((M&&M.KMAX)||60,st.BN||60),have=bg[id]|0;if(have+add>mx)return 'max';if(!(id in bg)&&Object.keys(bg).length>=KM)return 'kinds';return ''};
 const take=(d,id,n)=>{const q=(d.bag[id]|0)-n;if(q<0)return false;if(q===0)delete d.bag[id];else d.bag[id]=q;return true};
 const plant=(k,i)=>{try{const c=CR[i],st=ST(),now=srv();if(!c||!st||!(k>=0&&k<NS))return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1)+' ของ'+gOfS(k).n+'ก่อน กด Tab หาแปลงผัก',1);return false}
   if(plot(k,now)){FL.deny++;tell('แปลงที่ '+(k%NP+1)+' มีผักอยู่แล้ว',1);return false}if((bagOf()[c.s]|0)<1){FL.deny++;tell('คุณไม่มีเมล็ดพันธุ์'+c.n+' ซื้อได้ที่'+AG.n+SW(),1);return false}
   if(!st.tx(d=>{if(!take(d,c.s,1))return false;if((d['fp'+k]|0)!==0)return false;d['fp'+k]=pk(i,0,0);d['ft'+k]=now;d['fw'+k]=0},true)){tell('หยอดเมล็ดไม่สำเร็จ เมล็ดยังอยู่ในกระเป๋า ลองใหม่อีกครั้ง',1);return false}
   FL.pl++;FL.lk=Date.now()+1300;fx('mwbag',0);
   tell('คุณฉีกซองแบ่งเมล็ด'+c.n+'หยอดลงแปลงที่ '+(k%NP+1)+' แล้วกลบดิน เก็บผลผลิตได้เมื่ออายุ '+c.d+' วัน หรือราว '+Math.round(c.d*DAYR()/3600000)+' ชั่วโมงตามเวลาจริง เหลือเมล็ดพอหยอดอีก '+(bagOf()[c.s]|0)+' แปลง อย่าลืมรดน้ำ '+canTxt(),1);return true}catch(e){bad('หยอดเมล็ด',e);return false}};
 const water=k=>{try{const st=ST(),now=srv(),p=plot(k,now);if(!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1)+' ของ'+gOfS(k).n+'ก่อน',1);return false}
   if(p.ready){FL.deny++;tell(p.c.n+'โตเต็มที่แล้ว ไม่ต้องรดน้ำ เก็บผลผลิตได้เลย',1);return false}
   if(p.moist>0){FL.deny++;tell('ดินในแปลงที่ '+(k%NP+1)+' ยังชุ่มอยู่ รดน้ำครั้งต่อไปได้ในอีก '+dTxt(p.moist)+' น้ำในบัวยังอยู่ครบ',1);return false}
   if(!hasCan()){FL.deny++;tell('คุณยังไม่มีบัวรดน้ำ ซื้อได้ที่'+AG.n+SW(),1);return false}
   if(num('fcn')<1){FL.deny++;tell('บัวรดน้ำว่างแล้ว เดินไปเติมน้ำที่ก๊อกน้ำในสวน กด Tab หาก๊อกน้ำ',1);return false}
   if(!st.tx(d=>{if(!((d.fcn|0)>=1)||(d.bag[CAN.id]|0)<1)return false;const v=d['fp'+k]|0,c=cOf(v);if(!c)return false;d.fcn-=1;d['fp'+k]=pk(c.i,fOf(v),Math.min(wOf(v)+1,needOf(c)));d['fw'+k]=now})){tell('รดน้ำไม่สำเร็จ ลองใหม่อีกครั้ง',1);return false}
   FL.wt++;FL.lk=Date.now()+1300;fx('mwwater',0);const q=plot(k,now);
   tell('คุณรดน้ำ'+p.c.n+'ในแปลงที่ '+(k%NP+1)+' จนดินชุ่ม รดแล้ว '+(q?q.w:p.w+1)+' จาก '+p.need+' ครั้ง ดินชุ่มอยู่ '+MOIST+' วัน '+canTxt(),1);return true}catch(e){bad('รดน้ำ',e);return false}};
 const fert=(k,b)=>{try{const z=FZ.find(q=>q.b===b),st=ST(),now=srv(),p=plot(k,now);if(!z||!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1)+' ของ'+gOfS(k).n+'ก่อน',1);return false}
   if(p.ready){FL.deny++;tell(p.c.n+'โตเต็มที่แล้ว ใส่ปุ๋ยตอนนี้ไม่ได้ผล เก็บผลผลิตได้เลย',1);return false}if(p.f&b){FL.deny++;tell('แปลงที่ '+(k%NP+1)+' ใส่'+z.n+'ไปแล้วในรอบนี้',1);return false}
   if((bagOf()[z.id]|0)<1){FL.deny++;tell('คุณไม่มี'+z.n+' ซื้อได้ที่'+AG.n+SW(),1);return false}
   if(!st.tx(d=>{const v=d['fp'+k]|0,c=cOf(v);if(!c||(fOf(v)&b))return false;if(!take(d,z.id,1))return false;d['fp'+k]=pk(c.i,fOf(v)|b,wOf(v))},true)){tell('ใส่ปุ๋ยไม่สำเร็จ ปุ๋ยยังอยู่ในกระเป๋า ลองใหม่อีกครั้ง',1);return false}
   FL.fz++;FL.lk=Date.now()+1200;fx('mwsack',0);const q=plot(k,now);
   tell('คุณโรย'+z.n+'รอบโคน'+p.c.n+'ในแปลงที่ '+(k%NP+1)+' ผลผลิตเพิ่มร้อยละ '+z.pc+' ตอนนี้คาดว่าได้ราว '+(q?q.yld:p.yld)+' กิโลกรัม เหลือปุ๋ยพอใส่อีก '+(bagOf()[z.id]|0)+' แปลง',1);return true}catch(e){bad('ใส่ปุ๋ย',e);return false}};
 const harvest=k=>{try{const st=ST(),now=srv(),p=plot(k,now);if(!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1)+' ของ'+gOfS(k).n+'ก่อน',1);return false}
   if(!p.ready){FL.deny++;tell(p.c.n+'ยังไม่โตเต็มที่ อีก '+dTxt(p.left)+' เก็บผลผลิตได้',1);return false}
   const bg=bagOf(),why=bagRoom(st,bg,p.c.o,p.yld,ITEMS()[p.c.o].mx);if(why){FL.deny++;tell(why==='max'?'ในกระเป๋ามี'+p.c.n+'อยู่ '+(bg[p.c.o]|0)+' กิโลกรัม ใส่ได้ไม่เกิน '+ITEMS()[p.c.o].mx+' กิโลกรัม ขายที่'+BY.n+'ก่อนแล้วค่อยเก็บ':'กระเป๋าของคุณใส่ของได้ไม่เกินจำนวนชนิดที่กำหนด ตอนนี้ครบแล้ว ขายหรือใช้ของเดิมให้หมดสักชนิดก่อน',1);return false}
   const n=p.yld;if(!st.tx(d=>{const v=d['fp'+k]|0,c=cOf(v);if(!c||c.i!==p.c.i)return false;d.bag[c.o]=(d.bag[c.o]|0)+n;d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0;d.fhv=Math.min(1e9,(d.fhv|0)+1);d.fkg=Math.min(1e9,(d.fkg|0)+n)},true)){tell('เก็บผลผลิตไม่สำเร็จ ผักยังอยู่ในแปลง ลองใหม่อีกครั้ง',1);return false}
   FL.hv++;FL.lk=Date.now()+1600;fx('mwmkcut',0);fx('mwbag',.9);
   tell('คุณตัด'+p.c.n+'ในแปลงที่ '+(k%NP+1)+' ได้ '+n+' กิโลกรัม ใส่ถุงเข้ากระเป๋าแล้ว ในกระเป๋ามี'+p.c.n+' '+(bagOf()[p.c.o]|0)+' กิโลกรัม แปลงนี้ว่างแล้ว หยอดเมล็ดใหม่ได้',1);return true}catch(e){bad('เก็บผลผลิต',e);return false}};
 const clear=k=>{try{const st=ST(),now=srv(),p=plot(k,now);if(!st||!p)return false;if(!at(ptOf('mwfpl',k))){FL.deny++;tell('ต้องยืนที่แปลงที่ '+(k%NP+1)+' ของ'+gOfS(k).n+'ก่อน',1);return false}
   if(!st.tx(d=>{if(!cOf(d['fp'+k]|0))return false;d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0},true)){tell('ถอนไม่สำเร็จ ผักยังอยู่ในแปลง',1);return false}
   FL.cl++;FL.lk=Date.now()+1000;fx('mwleaf',0);tell('คุณถอน'+p.c.n+'ในแปลงที่ '+(k%NP+1)+' ทิ้งแล้ว แปลงว่าง หยอดเมล็ดใหม่ได้',1);return true}catch(e){bad('ถอนผัก',e);return false}};
 const fill=()=>{try{const st=ST();if(!st)return false;if(!at(near('mwftp'))){FL.deny++;tell('ต้องยืนที่ก๊อกน้ำในสวนผักก่อน กด Tab หาก๊อกน้ำ',1);return false}
   if(!hasCan()){FL.deny++;tell('คุณยังไม่มีบัวรดน้ำ ซื้อได้ที่'+AG.n+SW()+' เปิด '+AG.o+' ถึง '+AG.c+' นาฬิกา',1);return false}
   if(num('fcn')>=CAN.cap){FL.deny++;tell('บัวรดน้ำเต็มอยู่แล้ว รดได้ '+CAN.cap+' แปลง',1);return false}
   if(!st.tx(d=>{if((d.bag[CAN.id]|0)<1)return false;d.fcn=CAN.cap})){tell('เติมน้ำไม่สำเร็จ ลองใหม่อีกครั้ง',1);return false}
   FL.fill++;FL.lk=Date.now()+1500;fx('mwtapf',0);tell('คุณเปิดก๊อกเติมน้ำจนเต็มบัว รดได้ '+CAN.cap+' แปลง',1);return true}catch(e){bad('เติมน้ำ',e);return false}};
 /* ---------- แผงเมล็ดพันธุ์และแผงรับซื้อ (เกาะเมืองอยู่ในตลาดเจ้าพรหม สวนอื่นอยู่ข้างทางเข้าสวน รอบ 259) เวลาเปิดปิดตามนาฬิกาของโลกปัจจุบัน ใช้ตัวอ่านเวลาเดียวกับตลาดนัด ---------- */
 const isOpen=s=>{try{const M=MKS();return !M||!M.tNow||M.isOpen(s,M.tNow())}catch(e){return true}};
 const shutTxt=s=>{try{const M=MKS(),p=M.tNow();return s.n+'ยังไม่เปิด '+M.hrTxt(s)+' '+M.nowTxt(p)+' '+M.waitTxt(s.o,p)}catch(e){return s.n+'ยังไม่เปิด'}};
 const AGL=()=>CR.map(c=>({id:c.s,bn:'เมล็ดพันธุ์'+c.n+' 1 ซอง',t:'เมล็ดพันธุ์'+c.n+' ซองละ '+SEEDP+' บาท หยอดได้ '+PKT+' แปลง เก็บผลผลิตได้เมื่ออายุ '+c.d+' วัน',p:SEEDP,add:PKT,snd:'mwbag'}))
  .concat(FZ.map(z=>({id:z.id,bn:z.n+' 1 ถุง',t:z.n+' ถุงละ 1 กิโลกรัม '+z.p+' บาท ใส่ได้ '+z.u+' แปลง เพิ่มผลผลิตร้อยละ '+z.pc,p:z.p,add:z.u,snd:'mwsack'})))
  .concat([{id:CAN.id,bn:CAN.n+' 1 ใบ',t:CAN.n+' ใบละ '+CAN.p+' บาท เติมน้ำเต็มรดได้ '+CAN.cap+' แปลง',p:CAN.p,add:1,snd:'mwbag'}]);
 const buy=id=>{try{const x=AGL().find(q=>q.id===id),st=ST(),E=EC(),mx=ITEMS()[id]&&ITEMS()[id].mx;if(!x||!st||!E||!mx)return false;
   if(!at(near('mwfag'))){FL.deny++;tell('ต้องยืนที่'+AG.n+'ก่อนจึงซื้อได้ กด Tab หาแผง',1);return false}
   if(!isOpen(AG)){FL.deny++;shut();tell(shutTxt(AG)+' ปิดเมนู',1);return false}
   const now=Date.now();if(now<FL.lk){tell(AG.who+'กำลังทอนเงินและหยิบของให้อยู่ รอสักครู่แล้วค่อยซื้อเพิ่ม',1);return false}
   const bg=bagOf(),name=ITEMS()[id].n;if(id===CAN.id&&(bg[id]|0)>=1){FL.deny++;tell('คุณมี'+CAN.n+'อยู่แล้ว ใช้ได้ไม่ต้องซื้อเพิ่ม',1);return false}
   const why=bagRoom(st,bg,id,x.add,mx);if(why){FL.deny++;tell(why==='max'?'คุณมี'+name+'ได้ไม่เกิน '+mx+' '+ITEMS()[id].u+' ตอนนี้มี '+(bg[id]|0)+' '+ITEMS()[id].u+' ใช้ก่อนแล้วค่อยซื้อเพิ่ม':'กระเป๋าของคุณใส่ของได้ไม่เกินจำนวนชนิดที่กำหนด ตอนนี้ครบแล้ว ขายหรือใช้ของเดิมให้หมดสักชนิดก่อน',1);return false}
   const cash=E.cash();if(cash===null||cash<x.p){FL.deny++;tell('เงินสดไม่พอ ราคา '+x.p+' บาท คุณมี'+(E.cashTxt()||'เงินสด 0 บาท')+' ขาดอีก '+(x.p-(cash||0))+' บาท',1);return false}
   if(!st.tx(d=>{if(!(d.cash>=x.p))return false;d.cash-=x.p;d.bag[id]=(d.bag[id]|0)+x.add},true)){tell('ซื้อไม่สำเร็จ เงินยังไม่ถูกหัก ลองใหม่อีกครั้ง',1);return false}
   FL.buy++;let t=0;try{const A9=AUS();t=A9&&A9.cash?+A9.cash(x.p,0)||0:0}catch(e){}fx(x.snd,t+.2);FL.lk=now+Math.min(3900,Math.round(t*1000)+900);
   tell('คุณซื้อ'+x.bn+' จ่ายเงินสด '+x.p+' บาท '+AG.who+'ใส่ถุงยื่นให้ กล่าวว่า ขอบคุณ'+AG.pol+' ในกระเป๋ามี'+name+' '+(bagOf()[id]|0)+' '+ITEMS()[id].u+cashTxt()+(id===CAN.id?' บัวยังว่าง เติมน้ำได้ที่ก๊อกน้ำในสวนผัก':''),1);return true}catch(e){bad('ซื้อของที่แผงเมล็ดพันธุ์',e);return false}};
 /* ใบสั่งซื้อประจำวัน: สุ่มจากวันที่ของนาฬิกาโลกปัจจุบัน ทุกคนเห็นใบเดียวกันในวันเดียวกัน ส่งแล้วจดในบิต fom ของวัน fod */
 const dayKey=()=>{try{const p=MW.sys.time.parts();if(p&&p.y>2000&&p.mo>=1&&p.d>=1)return p.y*10000+p.mo*100+p.d}catch(e){}return 0};
 const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 const orders=day=>{const r=rng((day|0)*7919+257),L=[],used=[];for(let n=0;n<3;n++){let i=Math.floor(r()*CR.length);while(used.includes(i))i=(i+1)%CR.length;used.push(i);const c=CR[i];L.push({n,c,q:2+Math.floor(r()*4),sh:SHOPS[Math.floor(r()*SHOPS.length)],pp:Math.ceil(c.p*(100+OPCT)/100)})}return L};
 const doneMask=day=>num('fod')===day?(num('fom')&7):0;
 const oLine=(o,done,have)=>'ใบที่ '+(o.n+1)+' '+o.sh+'สั่ง'+o.c.n+' '+o.q+' กิโลกรัม จ่ายกิโลกรัมละ '+o.pp+' บาท รวม '+(o.q*o.pp)+' บาท'+(done?' ส่งแล้ว':' คุณมี '+have+' กิโลกรัม');
 const deliver=n=>{try{const st=ST(),day=dayKey();if(!st||!day)return false;const o=orders(day)[n];if(!o)return false;
   if(!at(near('mwfby'))){FL.deny++;tell('ต้องยืนที่'+BY.n+'ก่อน กด Tab หาแผง',1);return false}if(!isOpen(BY)){FL.deny++;shut();tell(shutTxt(BY)+' ปิดเมนู',1);return false}
   if(locked())return false;if(doneMask(day)&(1<<n)){FL.deny++;tell('ใบที่ '+(n+1)+' ส่งไปแล้ววันนี้ ใบสั่งซื้อชุดใหม่มาพรุ่งนี้',1);return false}
   const have=bagOf()[o.c.o]|0;if(have<o.q){FL.deny++;tell('ใบที่ '+(n+1)+' ต้องการ'+o.c.n+' '+o.q+' กิโลกรัม คุณมี '+have+' กิโลกรัม ขาดอีก '+(o.q-have)+' กิโลกรัม',1);return false}
   const pay=o.q*o.pp;if(!st.tx(d=>{const m=(d.fod===day?(d.fom|0):0);if(m&(1<<n))return false;if(!take(d,o.c.o,o.q))return false;d.cash+=pay;d.fod=day;d.fom=m|(1<<n);d.fen=Math.min(1e12,(d.fen|0)+pay)},true)){tell('ส่งของไม่สำเร็จ ผักยังอยู่ในกระเป๋า ลองใหม่อีกครั้ง',1);return false}
   FL.ord++;let t=0;try{const A9=AUS();fx('mwbag',0);t=A9&&A9.cash?+A9.cash(pay,.6)||0:0}catch(e){}FL.lk=Date.now()+Math.min(3900,Math.round(t*1000)+1200);shut();
   tell('คุณส่ง'+o.c.n+' '+o.q+' กิโลกรัมตามใบสั่งของ'+o.sh+' '+BY.who+'นับเงินให้ '+pay+' บาท'+cashTxt()+' กด Enter อีกครั้งเพื่อส่งใบอื่นหรือขายผัก',1);return true}catch(e){bad('ส่งใบสั่งซื้อ',e);return false}};
 const sellL=()=>{const bg=bagOf();return CR.filter(c=>(bg[c.o]|0)>0).map(c=>({c,q:bg[c.o]|0,v:(bg[c.o]|0)*c.p}))};
 const sell=i=>{try{const st=ST();if(!st)return false;if(!at(near('mwfby'))){FL.deny++;tell('ต้องยืนที่'+BY.n+'ก่อน กด Tab หาแผง',1);return false}if(!isOpen(BY)){FL.deny++;shut();tell(shutTxt(BY)+' ปิดเมนู',1);return false}
   if(locked())return false;const L=sellL().filter(x=>i<0||x.c.i===i);if(!L.length){FL.deny++;tell('คุณไม่มีผักจากสวนในกระเป๋า',1);return false}
   const pay=L.reduce((a,x)=>a+x.v,0),kg=L.reduce((a,x)=>a+x.q,0);
   if(!st.tx(d=>{for(const x of L){if((d.bag[x.c.o]|0)!==x.q)return false;delete d.bag[x.c.o]}d.cash+=pay;d.fen=Math.min(1e12,(d.fen|0)+pay)},true)){tell('ขายไม่สำเร็จ ผักยังอยู่ในกระเป๋า ลองใหม่อีกครั้ง',1);return false}
   FL.sell++;let t=0;try{const A9=AUS();fx('mwbag',0);t=A9&&A9.cash?+A9.cash(pay,.6)||0:0}catch(e){}FL.lk=Date.now()+Math.min(3900,Math.round(t*1000)+1200);shut();
   tell('คุณยก'+L.map(x=>x.c.n+' '+x.q+' กิโลกรัม').join(' ')+' ให้'+BY.who+'ชั่งน้ำหนัก รวม '+kg+' กิโลกรัม ได้เงิน '+pay+' บาท'+cashTxt(),1);return true}catch(e){bad('ขายผัก',e);return false}};
 /* ---------- เมนู ---------- */
 const plotM=w=>{try{const k=w?w.sk:-1;if(!(k>=0&&k<NS))return;const b=busy();if(b)return tell(b,1);if(!ST())return tell('สวนผักยังใช้ไม่ได้ตอนนี้ ลองใหม่อีกครั้ง',1);
   const now=srv(),p=plot(k,now),bg=bagOf(),it=[];FL.ms=k;
   if(!p){CR.forEach(c=>{const n=bg[c.s]|0;if(n>0)it.push({t:'หยอดเมล็ด'+c.n+' มีเมล็ดพอหยอด '+n+' แปลง เก็บผลผลิตได้เมื่ออายุ '+c.d+' วัน',a:'pl',i:c.i})});
    if(!it.length)it.push({t:'คุณยังไม่มีเมล็ดพันธุ์ ซื้อได้ที่'+AG.n+SW(),a:'no'})}
   else{if(p.ready)it.push({t:'เก็บผลผลิต'+p.c.n+' ได้ '+p.yld+' กิโลกรัม',a:'hv'});
    else{it.push({t:p.moist>0?'ดินยังชุ่มอยู่ รดน้ำครั้งต่อไปได้ในอีก '+dTxt(p.moist):'รดน้ำ '+canTxt(),a:'wt'});FZ.forEach(z=>{if(!(p.f&z.b))it.push({t:'ใส่'+z.n+' มีพอใส่ '+(bg[z.id]|0)+' แปลง เพิ่มผลผลิตร้อยละ '+z.pc,a:'fz',b:z.b})})}
    it.push({t:'ถอน'+p.c.n+'ทิ้งเพื่อปลูกใหม่ ไม่ได้ผลผลิตและไม่ได้เมล็ดคืน',a:'cl'})}
   it.push({t:'ฟังสถานะทุกแปลงของคุณ',a:'all'},{t:'ฟังวิธีปลูกผัก',a:'how'},{t:'ปิดเมนู',a:'x'});
   menu(p?pLine(k,now):'แปลงผักแปลงที่ '+(k%NP+1)+' ว่างอยู่ เลือกเมล็ดที่จะหยอด',it,{mw:'fgpl',ent:x=>{if(!x)return;
    if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='all')return tell(allTxt(Math.floor(k/NP)),1);if(x.a==='how')return tell(HOW.join(' / '),1);if(x.a==='no')return tell(x.t,1);
    if(locked())return;if(x.a==='cl')return clearM(k);shut();if(x.a==='pl')return plant(k,x.i);if(x.a==='wt')return water(k);if(x.a==='fz')return fert(k,x.b);if(x.a==='hv')return harvest(k)}})}catch(e){bad('เมนูแปลงผัก',e)}};
 const clearM=k=>{try{const p=plot(k,srv());if(!p)return;menu('ยืนยันถอน'+p.c.n+'ในแปลงที่ '+(k%NP+1)+' ทิ้ง ผักทั้งแปลงจะหายไป ไม่ได้ผลผลิตและไม่ได้เมล็ดคืน',[{t:'ยกเลิก ไม่ถอน',a:'n'},{t:'ยืนยัน ถอนทิ้ง',a:'y'}],
   {mw:'fgcl',ent:x=>{if(!x)return;shut();if(x.a==='y')return clear(k);tell('ยกเลิก ผักยังอยู่ในแปลง',1)}})}catch(e){bad('เมนูยืนยันถอนผัก',e)}};
 const tapM=()=>{const b=busy();if(b)return tell(b,1);if(locked())return;fill()};
 const signM=()=>{try{const d=gHere();menu('ป้าย'+(d?d.n+' '+d.loc:'สวนผักชุมชน'),HOW.concat([CTXT()]).map(t=>({t})).concat([{t:'ปิดเมนู',a:'x'}]),{mw:'fgsg',ent:x=>{if(!x)return;if(x.a==='x'){shut();return tell('ปิดเมนู',1)}tell(x.t,1)}})}catch(e){bad('ป้ายสวนผัก',e)}};
 const agM=()=>{try{const b=busy();if(b)return tell(b,1);if(!isOpen(AG)){FL.deny++;return tell(shutTxt(AG),1)}
   menu(AG.n+' '+AG.who+'ถามว่า รับอะไรดี'+AG.pol,AGL().map(x=>({t:x.t,id:x.id})).concat([{t:'ฟังวิธีปลูกผัก',a:'how'},{t:'ปิดเมนู',a:'x'}]),{mw:'fgag',ent:x=>{if(!x)return;
    if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='how')return tell(HOW.join(' / '),1);buy(x.id)}})}catch(e){bad('เมนูแผงเมล็ดพันธุ์',e)}};
 const byM=()=>{try{const b=busy();if(b)return tell(b,1);if(!isOpen(BY)){FL.deny++;return tell(shutTxt(BY),1)}
   const day=dayKey(),m=doneMask(day),bg=bagOf(),it=[];if(day)orders(day).forEach(o=>it.push({t:oLine(o,m&(1<<o.n),bg[o.c.o]|0),a:'or',n:o.n}));
   const L=sellL();L.forEach(x=>it.push({t:'ขาย'+x.c.n+'ทั้งหมด '+x.q+' กิโลกรัม กิโลกรัมละ '+x.c.p+' บาท ได้ '+x.v+' บาท',a:'s',i:x.c.i}));
   if(L.length>1)it.push({t:'ขายผักทุกชนิดในกระเป๋า รวม '+L.reduce((a,x)=>a+x.v,0)+' บาท',a:'s',i:-1});if(!L.length)it.push({t:'คุณยังไม่มีผักจากสวนในกระเป๋า',a:'no'});
   it.push({t:'ฟังราคารับซื้อทั้งหมด',a:'pr'},{t:'ปิดเมนู',a:'x'});
   menu(BY.n+' '+BY.who+'บอกว่า วันนี้มีใบสั่งซื้อจากร้านอาหาร 3 ใบ รับซื้อผักทุกชนิดในสวนชุมชน'+BY.pol,it,{mw:'fgby',ent:x=>{if(!x)return;
    if(x.a==='x'){shut();return tell('ปิดเมนู',1)}if(x.a==='pr')return tell('ราคารับซื้อต่อกิโลกรัม '+CR.map(c=>c.n+' '+c.p+' บาท').join(' / ')+' ใบสั่งซื้อจ่ายเพิ่มร้อยละ '+OPCT,1);if(x.a==='no')return tell(x.t,1);
    if(x.a==='or')return deliver(x.n);if(x.a==='s')return sell(x.i)}})}catch(e){bad('เมนูแผงรับซื้อผัก',e)}};
 const mTick=()=>{try{if(mode==='menu'&&!!mn&&!!MWS[mn.mw]&&!menuNear()){FL.x++;shut();tell('คุณเดินห่างออกมาแล้ว ปิดเมนู',1)}}catch(e){bad('ปิดเมนูของสวนผัก',e)}};
 /* ---------- ข่าว F5 และคู่มือ U ---------- */
 const H257='รอบ 257: สวนผักชุมชนบนเกาะเมืองอยุธยา ปลูกผักเองแล้วขายได้';
 const NB257=['สวนผักชุมชนให้เช่าเปิดแล้ว อยู่ฝั่งใต้ของถนนโรจนะบนเกาะเมืองอยุธยา ทุกคนได้แปลงผักของตัวเอง 10 แปลง ไม่เสียค่าเช่า','ผักให้เลือกปลูก 9 ชนิด '+CR.map(c=>c.n+' '+c.d+' วัน').join(' '),
  'ซื้อเมล็ดพันธุ์ ปุ๋ยสองชนิด และบัวรดน้ำได้ที่'+AG.n+'ในตลาดเจ้าพรหม เปิด '+AG.o+' ถึง '+AG.c+' นาฬิกา','เติมน้ำใส่บัวที่ก๊อกน้ำในสวน รดน้ำครบได้ผลผลิตเต็ม ใส่ปุ๋ยได้ผลผลิตเพิ่ม ผักในสวนนี้ไม่ตาย',
  BY.n+'ในตลาดเจ้าพรหมรับซื้อผักทุกชนิด เปิด '+BY.o+' ถึง '+BY.c+' นาฬิกา มีใบสั่งซื้อจากร้านอาหารวันละ 3 ใบ จ่ายเพิ่มร้อยละ '+OPCT,'กด Tab หาแปลงผัก ก๊อกน้ำ ป้าย และแผง แล้วกด Enter','ประกาศโดย รักษ์ขนม'];
 /* รอบ 259: ข่าวของรอบ 259 อยู่เหนือข่าวรอบ 257 คู่มือ U ใช้หัวข้อเดิมของรอบ 257 (เปลี่ยนชื่อเป็นสวนผักชุมชนทุกย่าน เนื้อหามาจาก HOW ที่มีที่ตั้งครบทุกแห่ง) */
 const H259='รอบ 259: สวนผักชุมชนมีครบทุกย่านแล้ว 4 แห่ง';
 const NB259=['สวนผักชุมชนเปิดเพิ่มอีก 3 แห่ง รวมเป็น 4 แห่ง ครบทุกย่านของโลกปัจจุบัน'].concat(GDN.slice(1).map(d=>d.n+' อยู่'+d.loc),['ทุกคนได้แปลงผักของตัวเองแห่งละ '+NP+' แปลง รวม '+NS+' แปลง ผักของแต่ละแห่งแยกกัน',
  'สวนใหม่ทุกแห่งมีก๊อกน้ำ ป้าย '+AG.n+' และ'+BY.n+'อยู่ข้างทางเข้าสวน ส่วนสวนบนเกาะเมืองอยุธยา แผงยังอยู่ในตลาดเจ้าพรหมเหมือนเดิม','ใบสั่งซื้อประจำวันวันละ 3 ใบใช้ร่วมกันทุกสวน ส่งที่แผงรับซื้อแห่งไหนก็ได้','ประกาศโดย รักษ์ขนม']);
 const TT257='สวนผักชุมชนทุกย่าน รอบ 257 และ 259',GD257=HOW.concat([CTXT(),'ใบสั่งซื้อประจำวัน: '+BY.n+'มีใบสั่งซื้อจากร้านอาหารวันละ 3 ใบ ส่งครบตามจำนวนได้เงินเพิ่มร้อยละ '+OPCT+' ใบชุดใหม่มาทุกวันตามนาฬิกาของโลกปัจจุบัน']);
 const oldR=(n,r)=>{const m=/^r(\d{3})/.exec(String(n&&n.gd||''));return !!m&&+m[1]<r};
 const NWS=[[257,H257,NB257],[259,H259,NB259]];/* รอบ 259: ตัววางข่าวเดิมของรอบ 257 รับเลขรอบเป็นพารามิเตอร์ ใช้ร่วมกันสองรอบ */
 const nPut1=(r,h,b)=>{const gd='r'+r,o=NEWS.find(n=>n&&n.gd===gd),mx=Math.max(0,...NEWS.map(n=>n&&n!==o&&Number.isFinite(n.id)&&(oldR(n,r)||!/^r2\d\d/.test(String(n.gd||'')))?n.id:0));
  if(o){if(o.id<=mx){o.id=mx+10;return 1}return 0}NEWS.push({id:mx+10,d:'2026-12-20',c:[C_MAP,C_ITEM],gd,h,b:b.slice()});return 1};
 const nPut=()=>{try{if(!MW.started||typeof NEWS==='undefined'||!Array.isArray(NEWS)||!NEWS.some(n=>n&&n.gd==='r243'))return 0;return NWS.reduce((f,a)=>f+nPut1(a[0],a[1],a[2]),0)}catch(e){bad('ข่าวรอบ 257 และ 259',e);return 0}};
 const newsOk1=r=>{const n=NEWS.find(x=>x&&x.gd==='r'+r);return !!n&&!NEWS.some(x=>x&&x!==n&&(oldR(x,r)||!/^r2\d\d/.test(String(x.gd||'')))&&Number.isFinite(x.id)&&x.id>=n.id)};
 const newsOk=()=>{if(typeof NEWS==='undefined'||!Array.isArray(NEWS))return false;return NWS.every(a=>newsOk1(a[0]))};
 const gOpen=()=>{try{menu('คู่มือ '+TT257,GD257.map(t=>({t})).concat([{t:'กลับคู่มือเกม',back:1}]),{mw:'fgguide',ent:x=>{if(x&&x.back){try{if(typeof A!=='undefined'&&A.guide)return A.guide()}catch(e){}return}say(x?x.t:'',1)}})}catch(e){bad('คู่มือรอบ 257',e)}};
 const gPut=()=>{let f=0;try{const G0=window.__GOPEN=window.__GOPEN||{};if(G0.r257!==gOpen){G0.r257=gOpen;f++}if(G0.r259!==gOpen){G0.r259=gOpen;f++}/* รอบ 259: ข่าวทุกข่าวต้องมีคู่มือละเอียดตามรหัส gd (B259-01) */}catch(e){}
  try{const GX=window.__GDX;if(Array.isArray(GX)){const e=GX.find(x=>x&&x[0]===TT257);if(!e){GX.push([TT257,GD257.slice()]);f++}else if(!Array.isArray(e[1])||e[1].length!==GD257.length){e[1]=GD257.slice();f++}}}catch(e){}return f};
 /* ---------- จุดที่กด Enter ได้ ตัวตรวจ และตัวซ่อม ---------- */
 const HND={mwfpl:plotM,mwftp:tapM,mwfsg:signM,mwfag:agM,mwfby:byM};
 const DO={mwfpl:'ดูแลแปลงผักของคุณ',mwftp:'เติมน้ำใส่บัวรดน้ำ',mwfsg:'ฟังป้ายสวนผักชุมชน',mwfag:'ซื้อเมล็ดพันธุ์ ปุ๋ย และบัวรดน้ำ',mwfby:'ขายผักและส่งของตามใบสั่งซื้อ'};
 const plotsOk=()=>{try{const s=ST();if(!s)return true;const now=srv()+120000;for(let k=0;k<NS;k++){const v=num('fp'+k),t=num('ft'+k),w=num('fw'+k);
   if(v===0){if(t!==0||w!==0)return false;continue}const c=cOf(v);if(!c||(v&15)>CR.length||wOf(v)>needOf(c))return false;if(!(t>1e12&&t<=now))return false;if(w!==0&&!(w>=t&&w<=now))return false}
   const cn=num('fcn');if(cn<0||cn>CAN.cap||(cn>0&&!hasCan()))return false;return true}catch(e){return false}};
 /* ซ่อม: ชนิดผักเสียล้างแปลงนั้น / เวลาหยอดเมล็ดล้ำอนาคตเริ่มนับจากตอนนี้ (ไม่ล้างผักของผู้เล่น) / เวลารดน้ำเสียนับเป็นยังไม่รด / น้ำในบัวเกินหรือไม่มีบัว ปรับให้ถูก */
 const fixPlots=()=>{try{const s=ST();if(!s)return;const now=srv();s.tx(d=>{for(let k=0;k<NS;k++){const v=d['fp'+k]|0,c=cOf(v);
    if(v===0||!c||(v&15)>CR.length){d['fp'+k]=0;d['ft'+k]=0;d['fw'+k]=0;continue}if(wOf(v)>needOf(c))d['fp'+k]=pk(c.i,fOf(v),needOf(c));
    if(!(d['ft'+k]>1e12&&d['ft'+k]<=now+120000))d['ft'+k]=now;const w=d['fw'+k];if(w!==0&&!(w>=d['ft'+k]&&w<=now+120000))d['fw'+k]=0}
   if(!((d.bag||{})[CAN.id]>0))d.fcn=0;else d.fcn=Math.max(0,Math.min(CAN.cap,d.fcn|0))},true)}catch(e){bad('ซ่อมข้อมูลแปลงผัก',e)}};
 const ALLT=()=>HOW.concat([CTXT(),H257,TT257,H259],NB257,NB259,GD257,AGL().map(x=>x.t),Object.values(DO),GDN.map(d=>allTxt(d.g)),orders(20261220).map(o=>oLine(o,0,0)),orders(20261221).map(o=>oLine(o,1,0)));
 const selfT=()=>{const F=[],T=(c,w)=>{if(!c)F.push(w)};try{
   {const B=GDN.filter(d=>!(d.F.ok===1&&!d.F.bad));T(!B.length,'ผังสวนผักลงไม่ได้ '+B.map(d=>d.n+' '+(d.F.bad||'')).join(' '))}
   const ids=CR.map(c=>c.s).concat(CR.map(c=>c.o),FZ.map(z=>z.id),[CAN.id]);T(new Set(ids).size===ids.length&&ids.length===MINE.length&&ids.every(k=>/^zg[a-z0-9]{2,8}$/.test(k)),'รหัสของสวนผักซ้ำหรือผิดรูป');
   T(FL.pre.length===0,'รหัสของสวนผักชนกับของเดิม '+FL.pre.join(' '));
   try{const G9=MW.sys.goods,M9=MKS();T(!ids.some(k=>!!(G9&&G9.CAT&&G9.CAT[k])||!!(M9&&M9.ITM&&M9.ITM[k])),'รหัสของสวนผักชนกับตารางสินค้าหรือตลาด')}catch(e){F.push('ตรวจรหัสชนไม่ได้')}
   T(CR.length===9&&CR.every(c=>!!c.n&&Number.isInteger(c.d)&&c.d>=20&&c.d<=90&&Number.isInteger(c.y)&&c.y>=1&&c.y<=10&&Number.isInteger(c.p)&&c.p>0&&yOf(c,0,0)>=1&&yOf(c,3,needOf(c))>=c.y),'ตารางผักผิด');
   T(new Set(CR.map(c=>c.n)).size===CR.length&&new Set(CR.map(c=>c.k)).size===CR.length,'ชื่อหรือรหัสผักซ้ำ');
   T(itemsOk(),'ของของสวนผักยังไม่ลงทะเบียนในกระเป๋า');
   const s=STM();T(!!s&&!!s.SCH&&['fcn','fod','fom','fhv','fkg','fen'].concat([...Array(NS)].flatMap((v,k)=>['fp'+k,'ft'+k,'fw'+k])).every(k=>!!s.SCH[k]),'ช่องเซฟของสวนผักไม่อยู่ในทะเบียนสถานะ');
   T(pk(8,3,needOf(CR[8]))<=4095&&needOf(CR[8])<=63,'ช่องแปลงผักเก็บค่าไม่พอ');
   const P=FPT.filter(w=>w.npc==='mwfpl');T(P.length===NS&&P.every(w=>walkAny(w))&&new Set(P.map(w=>w.sk)).size===NS&&P.every(w=>w.sk>=0&&w.sk<NS&&w.z===gOfS(w.sk).z),'แปลงผักไม่ครบหรือไม่อยู่บนช่องที่เดินได้');
   T(FPT.length===NS+4*NG&&GDN.every(d=>['mwftp','mwfsg','mwfag','mwfby'].every(n=>FPT.filter(w=>w.npc===n&&w.z===d.z&&walkAny(w)).length===1)),'ก๊อกน้ำ ป้าย หรือแผงของสวนผักไม่ครบทุกแห่งหรือไม่อยู่บนช่องที่เดินได้');
   /* รอบ 259: จุดของสวนอยู่ในกรอบสวนของตัวเอง (ยกเว้นแผงของเกาะเมืองที่อยู่ในตลาดเจ้าพรหม) ไม่มีจุดของระบบอื่นอยู่ในกรอบสวน จุดของสวนห่างกันพอ */
   const inG=(w,d)=>{const g=d.F.G,l=w.x-d.X0,t=w.y-d.Y0;return l>=g[0]&&l<=g[2]&&t>=g[1]&&t<=g[3]};
   T(FPT.every(w=>{const d=w.npc==='mwfpl'?gOfS(w.sk):GDN.find(x=>x.z===w.z);return !!d&&((d.g===0&&(w.npc==='mwfag'||w.npc==='mwfby'))||inG(w,d))}),'จุดของสวนผักอยู่นอกกรอบสวน');
   T(GDN.every(d=>(d.z===W1.ZID?W1.PT:DS.PTL).every(w=>!!FNPC[w.npc]||w.z!==d.z||!inG(w,d))),'มีจุดของระบบอื่นอยู่ในกรอบสวนผัก');
   T(GDN.every(d=>{const L=FPT.filter(w=>w.z===d.z);return L.every((a,i)=>L.every((b,j)=>i>=j||Math.hypot(a.x-b.x,a.y-b.y)>=4))}),'จุดของสวนผักอยู่ชิดกันเกินไป');
   T([FG.AG,FG.BY].every(a=>CPP.every(b=>Math.hypot(a[0]-b[1],a[1]-b[2])>=6))&&Math.hypot(FG.AG[0]-FG.BY[0],FG.AG[1]-FG.BY[1])>=6,'แผงใหม่อยู่ชิดแผงเดิมในตลาดเจ้าพรหมเกินไป');
   T(GDN.every(d=>d.F.P.every((a,i)=>d.F.P.every((b,j)=>i>=j||Math.hypot(a[0]-b[0],a[1]-b[1])>=6))),'แปลงผักอยู่ชิดกันเกินไป');
   T([AG,BY].every(x=>Number.isInteger(x.o)&&Number.isInteger(x.c)&&x.o>=0&&x.o<x.c&&x.c<=18),'เวลาเปิดปิดของแผงผิด');
   T([20261220,20261221,20270101].every(d=>{const L=orders(d);return L.length===3&&new Set(L.map(o=>o.c.i)).size===3&&L.every(o=>o.q>=2&&o.q<=5&&o.pp>o.c.p)})&&orders(20261220).map(o=>o.c.i).join()===orders(20261220).map(o=>o.c.i).join(),'ใบสั่งซื้อประจำวันผิด');
   T(ALLT().every(t=>!MW.txtBad(t)),'มีข้อความเสีย');T(ALLT().every(t=>!/ในเกม|ของจริง|โลกจริง|โลกความจริง/.test(t)),'ข้อความของสวนผักเอ่ยถึงของจริงหรือคำว่าในเกม');
   T(MW.npcOk(HND,DO),'จุดของสวนผักไม่ได้ลงทะเบียน')}catch(e){F.push('ตัวตรวจพัง '+e.message)}return F};
 MW.reg('farm',{GDN,NG,NS,FPT,FNPC,zid,gHere,gOfS,SW,near,walkAny,H259,NB259,NWS,FL,CR,FZ,CAN,AG,BY,NP,MOIST,PKT,SEEDP,OPCT,ITEMS,MINE,regItems,itemsOk,DAYR,cOf,fOf,wOf,pk,needOf,yOf,plot,stage,pLine,allTxt,dTxt,canTxt,
  plant,water,fert,harvest,clear,fill,buy,AGL,dayKey,orders,doneMask,deliver,sellL,sell,plotM,clearM,tapM,signM,agM,byM,mTick,menuNear,sndNeed,plotsOk,fixPlots,
  H257,NB257,TT257,GD257,nPut,newsOk,gOpen,gPut,HND,DO,selfT,ALLT,HOW,
  init:()=>{regItems();MW.npcPut(HND,DO);gPut()},
  tick:now=>{try{if(MW.inMw)mTick();if(now-FL.tT>=2000){FL.tT=now;gPut();if(MW.started){nPut();if(newsOk())FL.nw=1}}}catch(e){bad('ลูปสวนผัก',e)}},
  dgh:is=>{selfT().forEach(m=>is.push('สวนผักชุมชน: '+m))}});
 const R9=(id,w,ok,fix,o)=>MW.rule(id,w,ok,fix,Object.assign({sys:'farm'},o||{}));
 R9('fg_npc','แปลงผัก ก๊อกน้ำ ป้าย และแผงของสวนผักกด Enter ได้',()=>MW.npcOk(HND,DO),()=>{MW.npcPut(HND,DO)});
 R9('fg_item','ของของสวนผักลงทะเบียนในกระเป๋าครบ',()=>itemsOk(),()=>{regItems()});
 R9('fg_plot','ข้อมูลแปลงผักและน้ำในบัวถูกต้อง',()=>plotsOk(),()=>{fixPlots()});
 R9('fg_menu','เมนูของสวนผักไม่ค้างเปิดเมื่อเดินห่าง',()=>!(mode==='menu'&&!!mn&&!!MWS[mn.mw])||menuNear(),()=>{shut()},{g:1500});
 R9('fg_news','ข่าวรอบ 257 และ 259 กับคู่มือของสวนผักอยู่ครบและเรียงถูกลำดับ',()=>!MW.started||!FL.nw||(newsOk()&&!!window.__GOPEN&&window.__GOPEN.r257===gOpen&&window.__GOPEN.r259===gOpen),()=>{nPut();gPut()});
 R9('fg_self','ตาราง ผัง จุด และข้อความของสวนผักถูกต้อง',()=>selfT().length===0,null,{s:1});
})()}catch(e){console.error('R257 farm',e);try{bugLog('รอบ 257','ระบบสวนผักบนเกาะเมืองตั้งไม่สำเร็จ '+e)}catch(x){}}
